import {
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Doctor } from 'src/entities/doctor.entity';
import { User } from '../entities/user.entity';
import { ClinicLogger } from '../common/logger/logger.service';
import { CreateDoctorDto } from './dto/create-doctor.dto';
import { QueueService } from 'src/queues/queues.service';

@Injectable()
export class DoctorService {
  constructor(
    @InjectRepository(Doctor)
    private readonly doctorRepo: Repository<Doctor>,
    private readonly queueService: QueueService,
    private readonly logger: ClinicLogger,
  ) {}

  async createForUser(
    user: User,
    dto?: Partial<CreateDoctorDto>,
  ): Promise<Doctor> {
    try {
      // Check if the doctor profile already exists
      const existing = await this.doctorRepo.findOne({ where: { user } });
      if (existing) {
        this.logger.warn(
          `Doctor profile already exists for user: ${user.email}`,
        );
        return existing;
      }

      // Create new doctor entity
      const doctor = this.doctorRepo.create({
        user,
        specialty: dto?.specialty ?? 'General Practitioner',
        yearsOfExperience: dto?.yearsOfExperience ?? 0,
        phoneNumber: dto?.phoneNumber,
        address: dto?.address,
      });

      const saved = await this.doctorRepo.save(doctor);
      this.logger.log(`Doctor profile created for user: ${user.email}`);

      return saved;
    } catch (error) {
      this.logger.error(
        `Failed to create doctor for user ${user.email}: ${error.message}`,
        error.stack,
      );
      throw new InternalServerErrorException('Failed to create doctor profile');
    }
  }

  async findDoctorWithShortestQueue(): Promise<Doctor | null> {
    try {
      // Fetch all doctors
      const doctors = await this.doctorRepo.find({ relations: ['visits'] });
      if (!doctors.length) return null;

      // Sort doctors by number of queued visits
      const sorted = await Promise.all(
        doctors.map(async (doctor) => {
          const queueCount = await this.queueService.countQueueForDoctor(
            doctor.id,
          );
          return { doctor, queueCount };
        }),
      );

      sorted.sort((a, b) => a.queueCount - b.queueCount);
      return sorted[0].doctor;
    } catch (error) {
      this.logger.error(
        `Failed to find doctor with shortest queue: ${error.message}`,
      );
      return null;
    }
  }

  async findAll(): Promise<Doctor[]> {
    try {
      return await this.doctorRepo.find({ relations: ['user'] });
    } catch (error) {
      this.logger.error(
        `Failed to fetch doctors: ${error.message}`,
        error.stack,
      );
      throw new InternalServerErrorException('Failed to fetch doctors');
    }
  }

  async findOne(id: string): Promise<Doctor> {
    try {
      const doctor = await this.doctorRepo.findOne({
        where: { id },
        relations: ['user'],
      });
      if (!doctor) throw new NotFoundException('Doctor not found');
      return doctor;
    } catch (error) {
      this.logger.error(
        `Failed to find doctor ${id}: ${error.message}`,
        error.stack,
      );
      throw error instanceof NotFoundException
        ? error
        : new InternalServerErrorException('Failed to find doctor');
    }
  }
}
