import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsOptional, IsUUID } from 'class-validator';
import { VisitStatus, TriageLevel } from '../../entities/visits.entity';

export class CreateVisitDto {
  @ApiProperty({ description: 'Triage level of the visit', enum: TriageLevel, required: false })
  @IsEnum(TriageLevel)
  @IsOptional()
  triageLevel?: TriageLevel;

  @ApiProperty({ description: 'Optional scheduled time for visit', required: false })
  @IsOptional()
  scheduledAt?: Date;
}
