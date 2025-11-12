import { ApiProperty } from '@nestjs/swagger';
import { IsDateString, IsOptional, IsString } from 'class-validator';

export class CreatePatientDto {
  @ApiProperty({ description: 'National ID or clinic-specific ID', required: false })
  @IsOptional()
  @IsString()
  nationalId?: string;

  @ApiProperty({ description: 'Patient gender', example: 'Male', required: false })
  @IsOptional()
  @IsString()
  gender?: string;

  @ApiProperty({ description: 'Patient date of birth', example: '1985-07-10', required: false })
  @IsOptional()
  @IsDateString()
  dateOfBirth?: string;

  @ApiProperty({ description: 'Address or village of the patient', required: false })
  @IsOptional()
  @IsString()
  address?: string;

  @ApiProperty({ description: 'Emergency contact phone number', required: false })
  @IsOptional()
  @IsString()
  emergencyContact?: string;
}
