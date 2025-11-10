import { DynamicModule, Global, Module } from '@nestjs/common';
import { ClinicLogger} from './logger.service';

export interface LoggerModuleOptions {
  serviceName: string;
}

@Global()
@Module({})
export class LoggerModule {
  static forRoot(options: LoggerModuleOptions): DynamicModule {
    return {
      module: LoggerModule,
      providers: [
        {
          provide: ClinicLogger,
          useValue: new ClinicLogger(options.serviceName),
        },
      ],
      exports: [ClinicLogger],
    };
  }
}
