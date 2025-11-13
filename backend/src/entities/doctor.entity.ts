import {
  Entity,
  PrimaryGeneratedColumn,
  OneToOne,
  JoinColumn,
  Column,
  OneToMany,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { User } from './user.entity';
import { Visit } from './visits.entity';
import { ApiProperty } from '@nestjs/swagger';

@Entity('doctors')
export class Doctor {
  @ApiProperty({ description: 'Doctor ID (UUID)' })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({ type: () => User })
  @OneToOne(() => User, (user) => user.doctor, { eager: true })
  @JoinColumn()
  user: User;

  @ApiProperty({
    description: 'Average consultation time in minutes',
    default: 15,
  })
  @Column({ type: 'int', default: 15 })
  avgConsultationTime: number;

  @ApiProperty({
    description: 'Doctor specialty (e.g., Cardiologist)',
    example: 'Cardiologist',
  })
  @Column({ nullable: true })
  specialty?: string;

  @ApiProperty({ description: 'Years of experience', example: 5 })
  @Column({ type: 'int', nullable: true })
  yearsOfExperience?: number;

  @ApiProperty({ description: 'Doctor phone number', example: '+250788123456' })
  @Column({ nullable: true })
  phoneNumber?: string;

  @ApiProperty({ description: 'Doctor address', example: 'Kigali, Rwanda' })
  @Column({ nullable: true })
  address?: string;


  //to avoid swagger circular reference
  @ApiProperty({
    type: () => [Visit],
    description: 'List of visits assigned to this doctor',
    required: false,
  })
  @OneToMany(() => Visit, (visit) => visit.doctor)
  visits: Visit[];

  @ApiProperty({ description: 'Creation date' })
  @CreateDateColumn()
  createdAt: Date;

  @ApiProperty({ description: 'Last update date' })
  @UpdateDateColumn()
  updatedAt: Date;
}
