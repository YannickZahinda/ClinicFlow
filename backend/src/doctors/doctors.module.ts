import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DoctorService } from './doctors.service';
import { Doctor } from 'src/entities/doctor.entity';
import { UsersModule } from '../users/users.module';
import { DoctorController } from './doctors.controller';
import { LoggerModule } from 'src/common/logger/logger.module';
import { QueueModule } from 'src/queues/queues.module';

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
