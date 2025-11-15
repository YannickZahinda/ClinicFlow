import { Test, TestingModule } from '@nestjs/testing';
import { UsersService } from './users.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { User, UserRole } from '../entities/user.entity';
import { PatientsService } from '../patients/patients.service';
import { DoctorService } from '../doctors/doctors.service';
import { ClinicLogger } from '../common/logger/logger.service';
import * as bcrypt from 'bcrypt';

const mockUser = {
  id: '1',
  email: 'test@clinic.com',
  password: 'hashed',
  firstName: 'John',
  lastName: 'Doe',
  role: 'admin',
};

const mockRepository = {
  create: jest.fn(),
  save: jest.fn(),
  findOne: jest.fn(),
  find: jest.fn(),
  remove: jest.fn(),
};

const mockPatientsService = {
  create: jest.fn(),
  findByEmail: jest.fn(),
  createForUser: jest.fn(), // ← Add this method
};

const mockDoctorService = {
  create: jest.fn(),
  createForUser: jest.fn(), // ← Add this method
};

const mockClinicLogger = {
  log: jest.fn(),
  error: jest.fn(),
  warn: jest.fn(),
  debug: jest.fn(),
  verbose: jest.fn(),
};

describe('UsersService', () => {
  let service: UsersService;

  beforeEach(async () => {
    // Clear all mocks before each test
    jest.clearAllMocks();

    // Ensure mock functions are defined
    mockPatientsService.createForUser = jest.fn();
    mockDoctorService.createForUser = jest.fn();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        { provide: getRepositoryToken(User), useValue: mockRepository },
        { provide: PatientsService, useValue: mockPatientsService },
        { provide: DoctorService, useValue: mockDoctorService },
        { provide: ClinicLogger, useValue: mockClinicLogger },
      ],
    }).compile();

    service = module.get<UsersService>(UsersService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create a user with hashed password', async () => {
      const dto = {
        email: 'new@clinic.com',
        password: 'plain',
        firstName: 'Jane',
        lastName: 'Doe',
        phone: '0780000000',
        role: UserRole.PATIENT,
        patient: {
          nationalId: '1234567890123456',
          gender: 'female',
          dateOfBirth: '1990-01-01',
          address: '123 Main St',
          emergencyContact: '0780000001',
        },
      };

      const hashedPassword = 'hashed123';
      const savedUser = { id: '2', ...dto, password: hashedPassword };

      // Mock findByEmail to return null (email doesn't exist)
      mockRepository.findOne.mockResolvedValue(null);

      // Mock bcrypt hash
      jest.spyOn(bcrypt, 'hash').mockResolvedValue(hashedPassword as never);

      // Mock repository create and save
      mockRepository.create.mockReturnValue({
        ...dto,
        password: hashedPassword,
      });
      mockRepository.save.mockResolvedValue(savedUser);

      // Mock patient service createForUser (since role is PATIENT)
      mockPatientsService.createForUser.mockResolvedValue({
        id: 'patient-1',
        userId: '2',
      });

      const result = await service.create(dto);

      expect(result.password).toBeUndefined(); // Password should be removed from response
      expect(result.email).toBe(dto.email);
      expect(mockRepository.save).toHaveBeenCalled();
      expect(mockPatientsService.createForUser).toHaveBeenCalledWith(
        savedUser,
        dto.patient,
      );
    });

    it('should throw ConflictException if email exists', async () => {
      mockRepository.findOne.mockResolvedValue(mockUser);

      await expect(
        service.create({
          email: 'test@clinic.com',
          password: '123',
          firstName: 'X',
          lastName: 'Y',
          phone: '0780000000',
          role: UserRole.PATIENT,
        }),
      ).rejects.toThrow('Email already in use');
    });

    it('should create a doctor user and call doctorService.createForUser', async () => {
      const dto = {
        email: 'doctor@clinic.com',
        password: 'plain',
        firstName: 'Dr',
        lastName: 'Smith',
        phone: '0780000001',
        role: UserRole.DOCTOR,
        doctor: {
          specialty: 'Cardiology',
          yearsOfExperience: 10,
          phoneNumber: '0780000002',
          address: '456 Medical Ave',
        },
      };

      const hashedPassword = 'hashed456';
      const savedUser = { id: '3', ...dto, password: hashedPassword };

      mockRepository.findOne.mockResolvedValue(null);
      jest.spyOn(bcrypt, 'hash').mockResolvedValue(hashedPassword as never);
      mockRepository.create.mockReturnValue({
        ...dto,
        password: hashedPassword,
      });
      mockRepository.save.mockResolvedValue(savedUser);
      mockDoctorService.createForUser.mockResolvedValue({
        id: 'doctor-1',
        userId: '3',
      });

      const result = await service.create(dto);

      expect(result.password).toBeUndefined();
      expect(result.email).toBe(dto.email);
      expect(mockDoctorService.createForUser).toHaveBeenCalledWith(
        savedUser,
        dto.doctor,
      );
    });
  });

  describe('findByEmail', () => {
    it('should return user when found', async () => {
      mockRepository.findOne.mockResolvedValue(mockUser);

      const result = await service.findByEmail('test@clinic.com');

      expect(result).toEqual(mockUser);
      expect(mockRepository.findOne).toHaveBeenCalledWith({
        where: { email: 'test@clinic.com' },
      });
    });

    it('should return null when user not found', async () => {
      mockRepository.findOne.mockResolvedValue(null);

      const result = await service.findByEmail('notfound@clinic.com');

      expect(result).toBeNull();
    });
  });
});
