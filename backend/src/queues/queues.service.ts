import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, FindOperator, In } from 'typeorm';
import { Queue } from 'src/entities/queue.entity';
import { Visit } from 'src/entities/visits.entity';
import { ClinicLogger } from 'src/common/logger/logger.service';

@Injectable()
export class QueueService {
  constructor(
    @InjectRepository(Queue)
    private readonly queueRepo: Repository<Queue>,
    private logger: ClinicLogger,
  ) {}

  async addToQueue(visit: Visit): Promise<Queue> {
    try {
      if (!visit.doctor) {
        this.logger.warn(
          `Visit has no doctor assigned (Visit ID: ${visit.id})`,
        );
        throw new BadRequestException('Visit must have a doctor assigned');
      }

      const doctor = visit.doctor;

      // Get the last queue entry for this doctor
      const lastEntryForDoctor = await this.queueRepo.find({
        where: { visit: { doctor } },
        order: { position: 'DESC' },
        take: 1,
        relations: ['visit', 'visit.patient'],
      });

      const nextPosition = lastEntryForDoctor.length
        ? lastEntryForDoctor[0].position + 1
        : 1;

      // Calculate estimated waiting time based on doctor's average consultation time
      const now = new Date();
      const estimatedWaitingTime = new Date(
        now.getTime() + nextPosition * doctor.avgConsultationTime * 60 * 1000, // ms
      );

      const queueEntry = this.queueRepo.create({
        visit,
        position: nextPosition,
        triageLevel: visit.triageLevel,
        estimatedWaitingTime,
      });

      const savedEntry = await this.queueRepo.save(queueEntry);

      this.logger.log(
        `Patient added to queue (Visit ID: ${visit.id}, Doctor ID: ${doctor.id}, Position: ${nextPosition})`,
      );

      return savedEntry;
    } catch (error) {
      this.logger.error(
        `Failed to add visit to queue (Visit ID: ${visit.id}): ${error.message}`,
        error.stack,
      );
      throw new InternalServerErrorException('Failed to add visit to queue');
    }
  }

  async countQueueForDoctor(doctorId: string): Promise<number> {
    return this.queueRepo.count({
      where: { visit: { doctor: { id: doctorId } } },
      relations: ['visit'],
    });
  }

  async getQueue(): Promise<Queue[]> {
    return this.queueRepo.find({
      relations: [
        'visit',
        'visit.patient',
        'visit.patient.user',
        'visit.doctor', 
        'visit.doctor.user',
      ],
      order: { position: 'ASC' },
    });
  }

  async getNextPatient(): Promise<Queue | null> {
    return this.queueRepo.findOne({ order: { position: 'ASC' } });
  }
}
