import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsersModule } from './users/users.module';
import { LoggerModule } from './common/logger/logger.module';
import { ClinicLogger } from './common/logger/logger.service';
import { LoggerMiddleware } from './common/logger/logger.middleware';
import { AuthModule } from './auth/auth.module';
import { PatientsModule } from './patients/patients.module';
import { VisitsModule } from './visits/visits.module';
import { QueueModule } from './queues/queues.module';
import { DoctorService } from './doctors/doctors.service';
import { DoctorController } from './doctors/doctors.controller';
import { DoctorModule } from './doctors/doctors.module';

@Module({
  imports: [
    LoggerModule.forRoot({ serviceName: 'ClinicFlow-API'}),
    ConfigModule.forRoot({ isGlobal: true, envFilePath: '.env' }),
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.POSTGRES_HOST,
      port: parseInt(process.env.POSTGRES_PORT || '5432', 10),
      username: process.env.POSTGRES_USER,
      password: process.env.POSTGRES_PASSWORD,
      database: process.env.POSTGRES_DB,
      autoLoadEntities: true,
      synchronize: true,
    }),
    PatientsModule,
    UsersModule,
    AuthModule,
    VisitsModule,
    QueueModule,
    DoctorModule
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule implements NestModule {
  constructor(private readonly logger: ClinicLogger) {}

  configure(consumer: MiddlewareConsumer) {
    consumer.apply(LoggerMiddleware).forRoutes('*');
    this.logger.log('LoggerMiddleware initialized successfully');
  }
}
