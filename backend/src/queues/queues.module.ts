import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Queue } from 'src/entities/queue.entity';
import { QueueService } from './queues.service';
import { QueueController } from './queues.controller';
import { VisitsModule } from '../visits/visits.module';
import { LoggerModule } from 'src/common/logger/logger.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Queue]),
    forwardRef(() => VisitsModule),
    LoggerModule,
  ],
  controllers: [QueueController],
  providers: [QueueService],
  exports: [QueueService],
})
export class QueueModule {}
