import { Test, TestingModule } from '@nestjs/testing';
import { UsersService } from './users.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { User } from 'src/entities/user.entity';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';

describe('UsersService', () => {
  let service: UsersService;
  let repo: Repository<User>;

  const mockUser = { id: 'abc1', email: 'test@mail.com', password: 'hashed' } as User;

  const mockRepo = {
    find: jest.fn(),
    findOneBy: jest.fn(),
    findOne: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        {
          provide: getRepositoryToken(User),
          useValue: mockRepo,
        },
      ],
    }).compile();

    service = module.get<UsersService>(UsersService);
    repo = module.get<Repository<User>>(getRepositoryToken(User));
  });

  afterEach(() => jest.clearAllMocks());

  it('should create a user with hashed password', async () => {
    jest.spyOn(service, 'findByEmail').mockResolvedValue(null);
    jest.spyOn(bcrypt, 'hash').mockResolvedValue('hashed-pass' as never);
    mockRepo.create.mockReturnValue(mockUser);
    mockRepo.save.mockResolvedValue(mockUser);

    const result = await service.create({
      email: 'new@mail.com',
      password: 'plain',
      firstName: 'John',
      lastName: 'Doe',
      phone: '123',
      role: 'PATIENT',
    } as any);

    expect(bcrypt.hash).toHaveBeenCalled();
    expect(result.password).toBeUndefined();
  });

  it('should throw if email already exists', async () => {
    jest.spyOn(service, 'findByEmail').mockResolvedValue(mockUser);

    await expect(
      service.create({
        email: 'test@mail.com',
        password: '123',
      } as any),
    ).rejects.toThrow('Email already in use');
  });

  it('should update user password if provided', async () => {
    mockRepo.findOneBy.mockResolvedValue(mockUser);
    jest.spyOn(bcrypt, 'hash').mockResolvedValue('new-hash' as never);
    mockRepo.findOneBy.mockResolvedValue({ ...mockUser, password: 'new-hash' });

    const result = await service.update('1', { password: 'new' });
    expect(bcrypt.hash).toHaveBeenCalled();
    expect(result.password).toBeUndefined();
  });

  it('should throw NotFoundException when deleting non-existent user', async () => {
    mockRepo.delete.mockResolvedValue({ affected: 0 });
    await expect(service.remove('99')).rejects.toThrow('User with ID 99 not found');
  });
});
