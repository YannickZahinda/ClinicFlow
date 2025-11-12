import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TriageLevel, Visit, VisitStatus } from 'src/entities/visits.entity';
import { CreateVisitDto } from './dto/create-visit.dto';
import { PatientsService } from '../patients/patients.service';
import { User } from 'src/entities/user.entity';

@Injectable()
export class VisitsService {
  constructor(
    @InjectRepository(Visit)
    private readonly visitRepo: Repository<Visit>,
    private readonly patientsService: PatientsService,
  ) {}

  async createForPatient(patientId: string, dto: CreateVisitDto, receptionist: User): Promise<Visit> {
    const patient = await this.patientsService.findOne(patientId);
    if (!patient) throw new NotFoundException('Patient not found');

    const visit = this.visitRepo.create({
      patient,
      receptionist,
      triageLevel: dto.triageLevel ?? TriageLevel.NORMAL,
      status: VisitStatus.WAITING,
      scheduledAt: dto.scheduledAt,
    });

    return this.visitRepo.save(visit);
  }

  async findAll(): Promise<Visit[]> {
    return this.visitRepo.find({ order: { createdAt: 'DESC' } });
  }
}
