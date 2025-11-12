// src/patients/patients.controller.ts
import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Patch,
  Delete,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { PatientsService } from './patients.service';
import { CreatePatientDto } from './dto/create-patient.dto';
import { UpdatePatientDto } from './dto/update-patient.dto';
import { Patient } from 'src/entities/patient.entity';
import { UsersService } from 'src/users/users.service';
import { UserRole } from 'src/entities/user.entity';

@ApiTags('Patients')
@Controller('patients')
export class PatientsController {
  constructor(
    private readonly patientsService: PatientsService,
    private readonly usersService: UsersService,
  ) {}

//   @Post()
//   @ApiOperation({ summary: 'Register a new patient (creates linked user)' })
//   @ApiResponse({ status: 201, type: Patient })
//   async create(@Body() dto: CreatePatientDto): Promise<Patient> {
//     //Create user with role = PATIENT
//     const user = await this.usersService.create({
//       ...dto,
//       role: UserRole.PATIENT,
//     });

//     //Create linked patient profile
//     return this.patientsService.createForUser(user);
//   }

  @Get()
  @ApiOperation({ summary: 'List all patients' })
  @ApiResponse({ status: 200, type: [Patient] })
  findAll(): Promise<Patient[]> {
    return this.patientsService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get patient details by ID' })
  @ApiResponse({ status: 200, type: Patient })
  findOne(@Param('id') id: string): Promise<Patient> {
    return this.patientsService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update patient information' })
  @ApiResponse({ status: 200, type: Patient })
  update(
    @Param('id') id: string,
    @Body() dto: UpdatePatientDto,
  ): Promise<Patient> {
    return this.patientsService.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a patient' })
  @ApiResponse({ status: 204 })
  remove(@Param('id') id: string): Promise<void> {
    return this.patientsService.remove(id);
  }
}
