import { Entity, PrimaryGeneratedColumn, ManyToOne, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { Visit, TriageLevel } from './visits.entity';

@Entity('queue')
export class Queue {
  @ApiProperty({ description: 'Unique identifier for the queue entry' })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({ description: 'The visit linked to this queue entry' })
  @ManyToOne(() => Visit, { eager: true, nullable: false })
  visit: Visit;

  @ApiProperty({ description: 'Position of the visit in the queue', example: 1 })
  @Column({ type: 'int' })
  position: number;

  @ApiProperty({ description: 'Triage level of the patient', enum: TriageLevel })
  @Column({ type: 'enum', enum: TriageLevel, default: TriageLevel.NORMAL })
  triageLevel: TriageLevel;

  @ApiProperty({ description: 'Estimated waiting time for this visit', required: false })
  @Column({ type: 'timestamp', nullable: true })
  estimatedWaitingTime?: Date;

  @ApiProperty({ description: 'Queue entry creation date' })
  @CreateDateColumn()
  createdAt: Date;

  @ApiProperty({ description: 'Queue entry last update date' })
  @UpdateDateColumn()
  updatedAt: Date;
}
