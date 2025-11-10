import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { ClinicLogger } from './logger.service';

@Injectable()
export class LoggerMiddleware implements NestMiddleware {
  constructor(private readonly logger: ClinicLogger) {}

  use(req: Request, res: Response, next: NextFunction) {
    const start = Date.now();
    const { method, originalUrl, ip } = req;

    const correlationId =
      (req.headers['x-correlation-id'] as string) ||
      `corr-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;

    req.headers['x-correlation-id'] = correlationId;

    const context = {
      correlationId,
      ip,
      userAgent: req.get('user-agent'),
    };

    this.logger.debug(`Incoming request: ${method} ${originalUrl}`, context);

    res.on('finish', () => {
      const responseTime = Date.now() - start;
      const { statusCode } = res;

      this.logger.httpLog(method, originalUrl, statusCode, responseTime, {
        correlationId,
        ip,
        userAgent: req.get('user-agent'),
        userId: (req as any).user?.userId,
      });
    });

    next();
  }
}
