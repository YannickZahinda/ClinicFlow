import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString, IsNumber } from 'class-validator';

export class CreateDoctorDto {
  @ApiProperty({ example: 'Cardiologist' })
  @IsString()
  specialty: string;

  @ApiProperty({ example: 5, required: false })
  @IsOptional()
  @IsNumber()
  yearsOfExperience?: number;

  @ApiProperty({ example: '+250788123456', required: false })
  @IsOptional()
  @IsString()
  phoneNumber?: string;

  @ApiProperty({ example: 'Kigali, Rwanda', required: false })
  @IsOptional()
  @IsString()
  address?: string;
}
