# System Design Document (design.md)

## 1. Overview

The Smart Health System is a full‑stack medical workflow platform built using **NestJS (backend)**, **React + TypeScript with Vite (frontend)**, and **PostgreSQL** as the primary database. The system manages user authentication, role‑based access, doctor dashboards, patient visits, queues, and real‑time clinical workflows.

---

## 2. High‑Level Architecture

```
+-------------------+          +----------------------+          +---------------------+
|   React Frontend  | <------> |     NestJS API       | <------> |   PostgreSQL DB     |
|  (Vite + TS)      |  HTTPS   | Modules / Services   |   ORM    |   TypeORM Entities  |
+-------------------+          +----------------------+          +---------------------+
        |                                     |                           |
        |                                     |                           |
        +--- Auth Context / Hooks ------------+                           |
```

### Key Components

* **Frontend (React + Tailwind + shadcn/ui)**

  * Auth context using JWT
  * Protected routes
  * Role‑based dashboards
  * Doctor dashboard displays visits and queue stats
  * Receptionist dashboard display doctors, queues, patients, manage patients(ex: add or register patient), visits...
  * Admin dashboard display all patients, all doctors, all visits,...

* **Backend (NestJS)**

  * JWT authentication (Access tokens)
  * Modules: Users, Patients, Visits, Queue, Doctors, Auth
  * Automatic visit → queue insertion
  * Interceptors for response formatting
  * Filters for global error handling
  * Middleware for request tracking
  * **Winston logger** for structured logging

* **Database (PostgreSQL + TypeORM)**

  * Relational schema
  * Visit, Queue, Patient, User, Doctor tables

---

## 3. Data Flow (Visit Creation & Queue Management)

### Step‑by‑Step

1. A **receptionist** submits a new visit with a `patientId`.
2. Backend creates a `Visit` entity and links:

   * `patient`
   * `receptionist`
   * optional `doctor`
3. After `Visit` is persisted, the system **automatically adds the visit to the queue**.
4. A `Queue` record is created with:

   * Visit reference
   * Position number (incremental)
   * Triage level
   * Automatically computed `estimatedWaitingTime`
5. Queue is used by doctors to identify waiting patients.

---

## 4. Important Backend Behaviors

### 4.1 JWT Authentication

* Login returns an `access_token` stored in localStorage
* All protected routes require `Authorization: Bearer <token>`
* AuthGuard decodes token and attaches the user to the request

### 4.2 Interceptors

* Used for formatting consistent API responses
* Used for logging request duration

### 4.3 Filters

* Global exception filter converts thrown exceptions into consistent JSON error responses

### 4.4 Logger (Winston)

* All modules use Winston for structured logging
* HTTP logs include method, URL, status, execution time
* Error logs include stack traces

---

## 5. Key Entities

### **Visit Entity**

```ts
@Entity('visits')
export class Visit {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Patient, { eager: true, nullable: false })
  patient: Patient;

  @ManyToOne(() => User, { eager: false, nullable: false })
  receptionist: User;

  @Column({ type: 'enum', enum: VisitStatus, default: VisitStatus.WAITING })
  status: VisitStatus;

  @Column({ type: 'enum', enum: TriageLevel, default: TriageLevel.NORMAL })
  triageLevel: TriageLevel;

  @Column({ type: 'timestamp', nullable: true })
  scheduledAt?: Date;

  @ManyToOne(() => Doctor, (doctor) => doctor.visits, { nullable: false })
  doctor?: Doctor;

  @CreateDateColumn() createdAt: Date;
  @UpdateDateColumn() updatedAt: Date;
}
```

---

### **Queue Entity**

```ts
@Entity('queue')
export class Queue {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Visit, { eager: true, nullable: false })
  visit: Visit;

  @Column({ type: 'int' })
  position: number;

  @Column({ type: 'enum', enum: TriageLevel, default: TriageLevel.NORMAL })
  triageLevel: TriageLevel;

  @Column({ type: 'timestamp', nullable: true })
  estimatedWaitingTime?: Date;

  @CreateDateColumn() createdAt: Date;
  @UpdateDateColumn() updatedAt: Date;
}
```

---

## 6. Queue Automation Logic

When a new visit is created:

1. Backend counts the current queue length
2. Assigns the new visit: `position = existingQueueCount + 1`
3. Computes `estimatedWaitingTime` (optional)
4. Saves entry in the `queue` table

This automation ensures:

* No manual queue management required
* Real‑time priority tracking (triage)
* Doctors see up‑to‑date waiting patients

---

## 7. Frontend Architecture

* **State Management:** Custom hooks (`useAuth`, `useUser`, etc.)
* **UI Framework:** shadcn/ui + TailwindCSS
* **Protected Routing:** React Router with AuthProvider
* **Dashboards:** Components tailored per role (doctor, receptionist, admin)
* **Queue & Visits:** Fetched via authenticated API calls

---

## 8. Conclusion

This design describes a production‑ready medical workflow platform with:

* Typed PostgreSQL schema
* Automated queueing logic
* Real‑time dashboards
* Secure JWT authentication
* Logging, interceptors, error filters
* Clean React UI based on Tailwind and shadcn

More diagrams (ERD, Sequence Diagram, Deployment) can be added anytime upon request.
