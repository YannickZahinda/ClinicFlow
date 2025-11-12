import { Entity, PrimaryGeneratedColumn, ManyToOne, Column, CreateDateColumn } from 'typeorm';
import { Patient } from './patient.entity';
// import { Doctor } from './doctor.entity';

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
  @PrimaryGeneratedColumn('uuid')
  id: string;

//   @ManyToOne(() => Patient, patient => patient.visits, { eager: true })
//   patient: Patient;

//   @ManyToOne(() => Doctor, doctor => doctor.visits, { eager: true, nullable: true })
//   doctor?: Doctor;

  @Column({ type: 'enum', enum: VisitStatus, default: VisitStatus.WAITING })
  status: VisitStatus;

  @Column({ type: 'enum', enum: TriageLevel, default: TriageLevel.NORMAL })
  triageLevel: TriageLevel;

  @Column({ type: 'timestamptz', default: () => 'CURRENT_TIMESTAMP' })
  checkInTime: Date;

  @Column({ type: 'integer', nullable: true })
  estimatedWaitTime: number;
}
