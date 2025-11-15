import { Test, TestingModule } from '@nestjs/testing';
import { AuthService } from './auth.service';
import { UsersService } from '../users/users.service';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';

const mockUser = {
  id: '1',
  email: 'test@clinic.com',
  password: 'hashedpass',
  firstName: 'John',
  lastName: 'Doe',
  role: 'admin',
};

const mockUsersService = {
  findByEmail: jest.fn(),
};

const mockJwtService = {
  sign: jest.fn(),
};

describe('AuthService', () => {
  let service: AuthService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: UsersService, useValue: mockUsersService },
        { provide: JwtService, useValue: mockJwtService },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('validateUser', () => {
    it('should return user without password if valid', async () => {
      mockUsersService.findByEmail.mockResolvedValue(mockUser);
      jest.spyOn(bcrypt, 'compare').mockResolvedValue(true as never);

      const result = await service.validateUser('test@clinic.com', 'pass');
      expect(result).toEqual({
        id: '1',
        email: 'test@clinic.com',
        firstName: 'John',
        lastName: 'Doe',
        role: 'admin',
      });
    });

    it('should return null if password is invalid', async () => {
      mockUsersService.findByEmail.mockResolvedValue(mockUser);
      jest.spyOn(bcrypt, 'compare').mockResolvedValue(false as never);

      const result = await service.validateUser('test@clinic.com', 'wrongpass');
      expect(result).toBeNull();
    });

    it('should return null if user not found', async () => {
      mockUsersService.findByEmail.mockResolvedValue(null);

      const result = await service.validateUser('notfound@clinic.com', 'pass');
      expect(result).toBeNull();
    });
  });

  describe('login', () => {
    it('should return access_token', async () => {
      mockJwtService.sign.mockReturnValue('jwt-token-123');

      const result = await service.login(mockUser as any);

      expect(result).toEqual({ access_token: 'jwt-token-123' });
      expect(mockJwtService.sign).toHaveBeenCalledWith({
        email: 'test@clinic.com',
        sub: '1',
        role: 'admin',
        firstName: 'John',
        lastName: 'Doe',
      });
    });
  });
});
