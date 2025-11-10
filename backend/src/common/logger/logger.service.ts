import { Injectable, LoggerService } from '@nestjs/common';
import { createLogger, format, transports } from 'winston';
import 'winston-daily-rotate-file';
import * as clc from 'cli-color';
import { LogContext } from './logger.interface';

const logLevels = {
  error: 0,
  warn: 1,
  info: 2,
  debug: 3,
  verbose: 4,
};

@Injectable()
export class ClinicLogger implements LoggerService {
  private logger: any;

  constructor(serviceName: string = 'App') {
    const consoleFormat = format.combine(
      format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
      format.errors({ stack: true }),
      format.printf((info: any) => {
        const { timestamp, level, message, correlationId, stack, ...meta } = info;
        const context = (info.context || meta.context) as LogContext | undefined;
        if (meta.context) delete (meta as any).context;

        const colorizedLevel = this.colorizeLevel(level);
        const service = context?.service || serviceName;
        const corrId = correlationId ? `[${clc.cyan(correlationId)}]` : '';

        let logMessage = `${clc.yellow(timestamp)} ${colorizedLevel} ${clc.green(`[${service}]`)}${corrId}: ${message}`;

        if (stack && level === 'error') logMessage += `\n${clc.red(stack)}`;
        if (Object.keys(meta).length > 0)
          logMessage += `\n${clc.blue('Metadata:')} ${JSON.stringify(meta, null, 2)}`;

        return logMessage;
      }),
    );

    const fileFormat = format.combine(
      format.timestamp(),
      format.errors({ stack: true }),
      format.json(),
    );

    this.logger = createLogger({
      levels: logLevels,
      level: process.env.LOG_LEVEL || 'info',
      defaultMeta: { service: serviceName },
      transports: [
        new transports.Console({ format: consoleFormat }),
        new transports.DailyRotateFile({
          level: 'error',
          filename: 'logs/error-%DATE%.log',
          datePattern: 'YYYY-MM-DD',
          zippedArchive: true,
          maxSize: '20m',
          maxFiles: '14d',
          format: fileFormat,
        }),
        new transports.DailyRotateFile({
          filename: 'logs/combined-%DATE%.log',
          datePattern: 'YYYY-MM-DD',
          zippedArchive: true,
          maxSize: '20m',
          maxFiles: '14d',
          format: fileFormat,
        }),
      ],
    });
  }

  private colorizeLevel(level: string): string {
    switch (level) {
      case 'error': return clc.red(level.toUpperCase().padEnd(7));
      case 'warn': return clc.yellow(level.toUpperCase().padEnd(7));
      case 'info': return clc.blue(level.toUpperCase().padEnd(7));
      case 'debug': return clc.magenta(level.toUpperCase().padEnd(7));
      case 'verbose': return clc.cyan(level.toUpperCase().padEnd(7));
      default: return level.toUpperCase().padEnd(7);
    }
  }

  log(message: string, context?: LogContext | string) {
    this.logger.info(message, this.normalizeContext(context));
  }

  error(message: string, trace?: string, context?: LogContext | string) {
    this.logger.error(message, { ...this.normalizeContext(context), stack: trace });
  }

  warn(message: string, context?: LogContext | string) {
    this.logger.warn(message, this.normalizeContext(context));
  }

  debug(message: string, context?: LogContext | string) {
    this.logger.debug(message, this.normalizeContext(context));
  }

  verbose(message: string, context?: LogContext | string) {
    this.logger.verbose(message, this.normalizeContext(context));
  }

  httpLog(method: string, url: string, statusCode: number, responseTime: number, context?: LogContext) {
    this.logger.info(`${method} ${url}`, {
      ...context,
      http: {
        method,
        url,
        statusCode,
        responseTime: `${responseTime}ms`,
      },
    });
  }

  private normalizeContext(context?: LogContext | string): LogContext {
    return typeof context === 'string' ? { context } : context || {};
  }
}
