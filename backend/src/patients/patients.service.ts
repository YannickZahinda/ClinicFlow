import {
  ConflictException,
  HttpException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Patient } from '../entities/patient.entity';
import { UpdatePatientDto } from './dto/update-patient.dto';
import { User } from '../entities/user.entity';
import { CreatePatientDto } from './dto/create-patient.dto';
import { ClinicLogger } from 'src/common/logger/logger.service';

@Injectable()
export class PatientsService {
  constructor(
    @InjectRepository(Patient)
    private readonly patientRepo: Repository<Patient>,
    private readonly logger: ClinicLogger
  ) {}

 async createForUser(
  user: User,
  dto?: Partial<CreatePatientDto>,
): Promise<Patient> {
  try {
    const existing = await this.patientRepo.findOne({ where: { user } });
    if (existing) {
      this.logger.warn(
        `Attempted to create duplicate patient profile for User ID: ${user.id}`,
      );
      throw new ConflictException('Patient profile already exists');
    }

    const patient = this.patientRepo.create({
      user,
      nationalId: dto?.nationalId,
      gender: dto?.gender,
      dateOfBirth: dto?.dateOfBirth,
      address: dto?.address,
      emergencyContact: dto?.emergencyContact,
    });

    const savedPatient = await this.patientRepo.save(patient);

    this.logger.log(
      `Patient profile created successfully for User ID: ${user.id} (Patient ID: ${savedPatient.id})`,
    );

    return savedPatient;
  } catch (error) {
    this.logger.error(
      `Failed to create patient profile for User ID: ${user.id}: ${error.message}`,
      error.stack,
    );
    throw error instanceof HttpException
      ? error
      : new InternalServerErrorException('Failed to create patient profile');
  }
}


  findAll(): Promise<Patient[]> {
    return this.patientRepo.find({ relations: ['user'] });
  }

  async findOne(id: string): Promise<Patient> {
    const patient = await this.patientRepo.findOne({
      where: { id },
      relations: ['user'],
    });
    if (!patient)
      throw new NotFoundException(`Patient with ID ${id} not found`);
    return patient;
  }

  async update(id: string, dto: UpdatePatientDto): Promise<Patient> {
    const patient = await this.findOne(id);
    Object.assign(patient, dto);
    return this.patientRepo.save(patient);
  }

  async remove(id: string): Promise<void> {
    const patient = await this.findOne(id);
    await this.patientRepo.remove(patient);
  }
}
