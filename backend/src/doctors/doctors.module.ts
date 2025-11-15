import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DoctorService } from './doctors.service';
import { Doctor } from '../entities/doctor.entity';
import { UsersModule } from '../users/users.module';
import { DoctorController } from './doctors.controller';
import { LoggerModule } from '../common/logger/logger.module';
import { QueueModule } from '../queues/queues.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Doctor]),
    forwardRef(() => UsersModule),
    forwardRef(() => QueueModule),
    LoggerModule,
  ],
  providers: [DoctorService],
  controllers: [DoctorController],
  exports: [DoctorService],
})
export class DoctorModule {}
