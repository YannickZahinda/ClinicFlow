import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { Patient } from './patient.entity';
import { User } from './user.entity';

export enum VisitStatus {
  WAITING = 'waiting',
  IN_CONSULTATION = 'in_consultation',
  COMPLETED = 'completed',
  MISSED = 'missed',
}

export enum TriageLevel {
  CRITICAL = 'critical',
  URGENT = 'urgent',
  NORMAL = 'normal',
}

@Entity('visits')
export class Visit {
  @ApiProperty({ description: 'Unique identifier for the visit' })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({ description: 'Patient linked to this visit' })
  @ManyToOne(() => Patient, { eager: true, nullable: false })
  patient: Patient;

  @ApiProperty({ description: 'Receptionist who registered the visit' })
  @ManyToOne(() => User, { eager: true, nullable: false })
  receptionist: User;

  @ApiProperty({ enum: VisitStatus, default: VisitStatus.WAITING })
  @Column({ type: 'enum', enum: VisitStatus, default: VisitStatus.WAITING })
  status: VisitStatus;

  @ApiProperty({ enum: TriageLevel, default: TriageLevel.NORMAL })
  @Column({ type: 'enum', enum: TriageLevel, default: TriageLevel.NORMAL })
  triageLevel: TriageLevel;

  @ApiProperty({ description: 'Scheduled time of the visit', required: false })
  @Column({ type: 'timestamp', nullable: true })
  scheduledAt?: Date;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
