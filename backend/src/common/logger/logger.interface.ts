export interface LogContext {
  service?: string;
  correlationId?: string;
  userId?: string;
  [key: string]: any;
}
