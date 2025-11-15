import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsEmail, IsNotEmpty, MinLength, IsOptional, ValidateNested } from 'class-validator';
import { CreateDoctorDto } from '../../doctors/dto/create-doctor.dto';
import { UserRole } from '../../entities/user.entity';
import { CreatePatientDto } from '../../patients/dto/create-patient.dto';

export class CreateUserDto {
  @IsEmail()
  email: string;

  @IsNotEmpty()
  firstName: string;

  @IsNotEmpty()
  lastName: string;

  @IsOptional()
  phone?: string;

  @MinLength(6)
  password: string;

  @IsOptional()
  role?: UserRole;

  @ApiProperty({ type: CreatePatientDto, required: false })
  @IsOptional()
  @ValidateNested()
  @Type(() => CreatePatientDto)
  patient?: CreatePatientDto;

  @ApiProperty({ type: CreateDoctorDto, required: false })
  @IsOptional()
  @ValidateNested()
  @Type(() => CreateDoctorDto)
  doctor?: CreatePatientDto;
}
