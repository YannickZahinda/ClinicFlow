import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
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
      // Compute next position
      const lastEntry = await this.queueRepo.find({
        order: { position: 'DESC' },
        take: 1,
      });
      const nextPosition = lastEntry.length ? lastEntry[0].position + 1 : 1;

      // Estimate waiting time (simple example: 15 min per patient)
      const estimatedWaitingTime = new Date();
      estimatedWaitingTime.setMinutes(
        estimatedWaitingTime.getMinutes() + nextPosition * 15,
      );

      const queueEntry = this.queueRepo.create({
        visit,
        position: nextPosition,
        triageLevel: visit.triageLevel,
        estimatedWaitingTime,
      });

      const savedEntry = await this.queueRepo.save(queueEntry);
      this.logger.log(
        `Patient added to queue (Visit ID: ${visit.id}, Position: ${nextPosition})`,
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

  //Get full queue, ordered by position
  async getQueue(): Promise<Queue[]> {
    return this.queueRepo.find({ order: { position: 'ASC' } });
  }

  async getNextPatient(): Promise<Queue | null> {
    return this.queueRepo.findOne({ order: { position: 'ASC' } });
  }
}
