import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToOne,
  JoinColumn,
} from 'typeorm';
import { User } from './user.entity';
import { ApiHideProperty, ApiProperty } from '@nestjs/swagger';

@Entity('patients')
export class Patient {
  @ApiProperty({ description: 'Unique identifier for the patient' })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiHideProperty()
  @OneToOne(() => User, { eager: true, onDelete: 'CASCADE', lazy: true })
  @JoinColumn()
  user: User;

  @ApiProperty({ description: 'National ID or clinic-specific ID', required: false })
  @Column({ nullable: true })
  nationalId?: string;

  @ApiProperty({ description: 'Patient gender', example: 'Male' })
  @Column({ nullable: true })
  gender?: string;

  @ApiProperty({ description: 'Patient date of birth', example: '1985-07-10' })
  @Column({ type: 'date', nullable: true })
  dateOfBirth?: string;

  @ApiProperty({ description: 'Address or village of the patient', required: false })
  @Column({ nullable: true })
  address?: string;

  @ApiProperty({ description: 'Emergency contact phone number', required: false })
  @Column({ nullable: true })
  emergencyContact?: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
