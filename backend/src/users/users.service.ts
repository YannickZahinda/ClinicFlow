import {
  Injectable,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User, UserRole } from '../entities/user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { ClinicLogger } from 'src/common/logger/logger.service';
import { PatientsService } from 'src/patients/patients.service';
import { DoctorService } from 'src/doctors/doctors.service';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
    private readonly patientsService: PatientsService,
    private readonly doctorService: DoctorService,
    private logger: ClinicLogger,
  ) {}

  async findAll(): Promise<User[]> {
    return this.userRepo.find();
  }

  async findOne(id: string): Promise<User | null> {
    return this.userRepo.findOneBy({ id });
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.userRepo.findOne({ where: { email } });
  }

  async create(createUserDto: CreateUserDto): Promise<User> {
    try {
      const { email, firstName, lastName, password, phone, role } =
        createUserDto;

      const existing = await this.findByEmail(email);
      if (existing) {
        this.logger.warn(
          `Attempted to create user with existing email: ${email}`,
        );
        throw new ConflictException('Email already in use');
      }

      const saltRounds = parseInt(process.env.BCRYPT_SALT_ROUNDS || '10', 10);
      const hashed = await bcrypt.hash(password, saltRounds);

      const user = this.userRepo.create({
        email,
        firstName,
        lastName,
        phone,
        password: hashed,
        role: role ?? UserRole.PATIENT,
      });

      const saved = await this.userRepo.save(user);

      this.logger.log(`User created successfully: ${email}`);

      // ✅ Automatically create related profile depending on role
      switch (saved.role) {
        case UserRole.PATIENT:
          await this.patientsService.createForUser(
            saved,
            createUserDto.patient,
          );
          this.logger.log(`Patient profile created for user: ${email}`);
          break;

        case UserRole.DOCTOR:
          try {
            await this.doctorService.createForUser(saved, createUserDto.doctor);
            this.logger.log(`Doctor profile created for user: ${email}`);
          } catch (error) {
            this.logger.error(
              `Failed to create doctor profile for user: ${email} - ${error.message}`,
              error.stack,
            );
          }
          break;

        case UserRole.NURSE:
        case UserRole.RECEPTIONIST:
        case UserRole.ADMIN:
          this.logger.log(
            `No related profile creation required for role: ${saved.role}`,
          );
          break;

        default:
          this.logger.warn(`Unknown role "${saved.role}" for user: ${email}`);
      }

      const { password: _p, ...safe } = saved as any;
      return safe as User;
    } catch (error) {
      this.logger.error('Failed to create user', error.stack);
      throw error;
    }
  }

  async update(id: string, updateUserDto: UpdateUserDto): Promise<User> {
    try {
      const user = await this.userRepo.findOneBy({ id });
      if (!user) {
        this.logger.warn(`User with ID ${id} not found`, {
          context: 'UsersService.update',
        });
        throw new NotFoundException(`User with ID ${id} not found`);
      }

      if (updateUserDto.email && updateUserDto.email !== user.email) {
        const existing = await this.findByEmail(updateUserDto.email);
        if (existing) {
          this.logger.warn(`Email already in use: ${updateUserDto.email}`, {
            context: 'UsersService.update',
          });
          throw new ConflictException('Email already in use');
        }
      }

      const attrsToUpdate: Partial<User> = { ...updateUserDto };

      if (updateUserDto.password) {
        const saltRounds = parseInt(process.env.BCRYPT_SALT_ROUNDS || '10', 10);
        attrsToUpdate.password = await bcrypt.hash(
          updateUserDto.password,
          saltRounds,
        );
      }

      await this.userRepo.update(id, attrsToUpdate);

      const updated = await this.userRepo.findOneBy({ id });
      const { password, ...safe } = updated as any;

      this.logger.log(`User updated successfully: ID ${id}`, {
        context: 'UsersService.update',
      });

      return safe as User;
    } catch (error) {
      this.logger.error(`Failed to update user ID ${id}`, error.stack, {
        context: 'UsersService.update',
      });
      throw error;
    }
  }

  async remove(id: string): Promise<void> {
    const result = await this.userRepo.delete(id);
    if (result.affected === 0) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }
  }
}
