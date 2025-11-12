import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Visit } from 'src/entities/visits.entity';
import { VisitsService } from './visits.service';
import { VisitsController } from './visits.controller';
import { PatientsModule } from '../patients/patients.module';
import { UsersModule } from '../users/users.module';
import { Patient } from 'src/entities/patient.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Visit, Patient]),
    forwardRef(() => PatientsModule),
    forwardRef(() => UsersModule),
  ],
  controllers: [VisitsController],
  providers: [VisitsService],
  exports: [VisitsService],
})
export class VisitsModule {}
