import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Visit } from 'src/entities/visits.entity';
import { VisitsService } from './visits.service';
import { VisitsController } from './visits.controller';
import { PatientsModule } from '../patients/patients.module';
import { UsersModule } from '../users/users.module';
import { Patient } from '../entities/patient.entity';
import { QueueModule } from '../queues/queues.module';
import { LoggerModule } from '../common/logger/logger.module';
import { DoctorModule } from '../doctors/doctors.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Visit, Patient]),
    forwardRef(() => PatientsModule),
    forwardRef(() => UsersModule),
    forwardRef(() => QueueModule),
    LoggerModule,
    forwardRef(() => DoctorModule)
  ],
  controllers: [VisitsController],
  providers: [VisitsService],
  exports: [VisitsService],
})
export class VisitsModule {}
