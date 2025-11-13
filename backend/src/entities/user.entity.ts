import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  BeforeInsert,
  OneToOne,
} from 'typeorm';
import { Exclude } from 'class-transformer';
import { v4 as uuidv4 } from 'uuid';
import { ApiHideProperty, ApiProperty } from '@nestjs/swagger';
import { Patient } from './patient.entity';
import { Doctor } from './doctor.entity';

export enum UserRole {
  ADMIN = 'admin',
  DOCTOR = 'doctor',
  NURSE = 'nurse',
  RECEPTIONIST = 'receptionist',
  PATIENT = 'patient',
}

@Entity('users')
export class User {
  @ApiProperty({
    example: '8c5b4449-9c73-4f9f-9823-cbf664e8b3bc',
    description: 'Unique user ID (UUID)',
  })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({ example: 'yann@test.com', description: 'User email address' })
  @Column({ unique: true })
  email: string;

  @ApiProperty({ example: 'Yann', description: 'User first name' })
  @Column()
  firstName: string;

  @ApiProperty({ example: 'Zahinda', description: 'User last name' })
  @Column()
  lastName: string;

  @ApiProperty({
    example: '+250788123456',
    required: false,
    description: 'User phone number',
  })
  @Column({ nullable: true })
  phone: string;

  @ApiProperty({
    enum: UserRole,
    default: UserRole.PATIENT,
    description: 'User role in the system',
  })
  @Column({ type: 'enum', enum: UserRole, default: UserRole.PATIENT })
  role: UserRole;

  @Exclude()
  @Column()
  password: string;

  @ApiHideProperty()
  @Column({ default: true })
  isActive: boolean;

  @ApiProperty({ description: 'Date of creation' })
  @CreateDateColumn()
  createdAt: Date;

  @ApiProperty({ description: 'Last update date' })
  @UpdateDateColumn()
  updatedAt: Date;

  @BeforeInsert()
  generateUUID() {
    if (!this.id) {
      this.id = uuidv4();
    }
  }

  @OneToOne(() => Patient, (patient) => patient.user, {
    cascade: true,
  })
  patient: Patient;

  @OneToOne(() => Doctor, (doctor) => doctor.user, {nullable: true})
  @ApiProperty({ type: () => Doctor, required: false })
  doctor: Doctor;
}
