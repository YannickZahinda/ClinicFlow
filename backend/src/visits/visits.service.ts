import { BadRequestException, HttpException, Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TriageLevel, Visit, VisitStatus } from 'src/entities/visits.entity';
import { CreateVisitDto } from './dto/create-visit.dto';
import { PatientsService } from '../patients/patients.service';
import { User } from 'src/entities/user.entity';
import { QueueService } from 'src/queues/queues.service';
import { ClinicLogger } from 'src/common/logger/logger.service';
import { Doctor } from 'src/entities/doctor.entity';
import { DoctorService } from 'src/doctors/doctors.service';

@Injectable()
export class VisitsService {
  constructor(
    @InjectRepository(Visit)
    private readonly visitRepo: Repository<Visit>,
    private readonly patientsService: PatientsService,
    private readonly queueService: QueueService,
    private readonly doctorService: DoctorService,
    private logger: ClinicLogger
  ) {}

  async createForPatient(
  patientId: string,
  dto: CreateVisitDto,
  receptionist: User,
  doctor?: Doctor
): Promise<Visit> {
  try {
    const patient = await this.patientsService.findOne(patientId);
    if (!patient) {
      this.logger.warn(`Patient not found: ${patientId}`);
      throw new NotFoundException('Patient not found');
    }

    if(!doctor) {
      const availableDoctor = await this.doctorService.findDoctorWithShortestQueue();
      if(!availableDoctor) {
        this.logger.error('No available doctor found');
        throw new BadRequestException('NO doctor available for the visit')
      }
      doctor = availableDoctor;
    }

    const visit = this.visitRepo.create({
      patient,
      receptionist,
      triageLevel: dto.triageLevel ?? TriageLevel.NORMAL,
      status: VisitStatus.WAITING,
      scheduledAt: dto.scheduledAt,
      doctor,
    });

    const savedVisit = await this.visitRepo.save(visit);

    // Automatically add the visit to the queue
    try {
      await this.queueService.addToQueue(savedVisit);
      this.logger.log(
        `Visit added to queue successfully (Visit ID: ${savedVisit.id})`,
      );
    } catch (queueError) {
      this.logger.error(
        `Failed to add visit to queue (Visit ID: ${savedVisit.id}): ${queueError.message}`,
        queueError.stack,
      );
    }

    this.logger.log(`Visit created successfully (Visit ID: ${savedVisit.id})`);

    return savedVisit;
  } catch (error) {
    this.logger.error(
      `Failed to create visit for patient ${patientId}: ${error.message}`,
      error.stack,
    );
    throw error instanceof HttpException
      ? error
      : new InternalServerErrorException('Failed to create visit');
  }
}


  async findAll(): Promise<Visit[]> {
    return this.visitRepo.find({ 
      relations: [
        'patient',
        'patient.user',
        'doctor',
        'doctor.user',
        'receptionist',
      ],
      order: { createdAt: 'DESC' } 
    });
  }

  async findOne(id: string) {
    return this.visitRepo.findOneBy({id})
  }
}
