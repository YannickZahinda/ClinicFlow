export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone: string;
  role: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Patient {
  id: string;
  userId: string;
  nationalId: string;
  gender: string;
  dateOfBirth: string;
  address: string;
  emergencyContact: string;
  user?: User;
  createdAt: string;
  updatedAt: string;
}

export interface Doctor {
  id: string;
  userId: string;
  specialty: string;
  yearsOfExperience: number;
  phoneNumber: string;
  avgConsultationTime: number;
  address: string;
  user?: User;
  createdAt: string;
  updatedAt: string;
}

export interface Visit {
  id: string;
  patientId: string;
  doctorId?: string;
  triageLevel: "normal" | "urgent" | "critical";
  status: "waiting" | "in-consultation" | "completed" | "missed";
  scheduledAt: string;
  patient?: Patient;
  doctor?: Doctor;
  createdAt: string;
  updatedAt: string;
}

export interface CreateVisitPayload {
  triageLevel: string;
  scheduledAt: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}


export interface QueueItem {
  id: string;
  position: number;
  triageLevel: string;
  estimatedWaitingTime: string;
  createdAt: string;
  updatedAt: string;
  visit: {
    id: string;
    status: string;
    triageLevel: string;
    scheduledAt: string;
    createdAt: string;
    updatedAt: string;
    patient: {
      id: string;
      nationalId: string;
      gender: string;
      dateOfBirth: string;
      address: string;
      emergencyContact: string;
      createdAt: string;
      updatedAt: string;
      user: {
        id: string;
        email: string;
        firstName: string;
        lastName: string;
        phone: string;
        role: string;
        isActive: boolean;
        createdAt: string;
        updatedAt: string;
      };
    };
    doctor: { 
      id: string;
      avgConsultationTime: number;
      specialty: string;
      yearsOfExperience: number;
      phoneNumber: string;
      address: string;
      createdAt: string;
      updatedAt: string;
      user: {
        id: string;
        email: string;
        firstName: string;
        lastName: string;
        phone: string;
        role: string;
        isActive: boolean;
        createdAt: string;
        updatedAt: string;
      };
    };
    receptionist?: { 
      id: string;
      email: string;
      firstName: string;
      lastName: string;
      phone: string;
      role: string;
      isActive: boolean;
      createdAt: string;
      updatedAt: string;
    };
  };
}