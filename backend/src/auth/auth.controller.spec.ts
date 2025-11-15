import { Test, TestingModule } from '@nestjs/testing';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { UsersService } from '../users/users.service';
import { UnauthorizedException } from '@nestjs/common';
import { UserRole } from '../entities/user.entity';

const mockAuthService = {
  validateUser: jest.fn(),
  login: jest.fn(),
};

const mockUsersService = {
  create: jest.fn(),
};

describe('AuthController', () => {
  let controller: AuthController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [
        { provide: AuthService, useValue: mockAuthService },
        { provide: UsersService, useValue: mockUsersService },
      ],
    }).compile();

    controller = module.get<AuthController>(AuthController);
  });

  describe('login', () => {
    it('should return access_token on valid credentials', async () => {
      const loginDto = { email: 'test@clinic.com', password: '123456' };
      const user = { id: '1', email: 'test@clinic.com', role: 'admin' };
      mockAuthService.validateUser.mockResolvedValue(user);
      mockAuthService.login.mockReturnValue({ access_token: 'jwt123' });

      const result = await controller.login(loginDto);
      expect(result).toEqual({ access_token: 'jwt123' });
    });

    it('should throw UnauthorizedException on invalid credentials', async () => {
      mockAuthService.validateUser.mockResolvedValue(null);
      const loginDto = { email: 'wrong@clinic.com', password: 'wrong' };

      await expect(controller.login(loginDto)).rejects.toThrow(UnauthorizedException);
    });
  });

  describe('register', () => {
    it('should register and return access_token', async () => {
      const createDto = {
        email: 'new@clinic.com',
        password: '123456',
        firstName: 'Jane',
        lastName: 'Doe',
        phone: '0780000000',
        role: UserRole.PATIENT,
      };
      const newUser = { id: '2', ...createDto };
      mockUsersService.create.mockResolvedValue(newUser);
      mockAuthService.login.mockReturnValue({ access_token: 'jwt456' });

      const result = await controller.register(createDto);
      expect(result).toEqual({ access_token: 'jwt456' });
    });
  });
});