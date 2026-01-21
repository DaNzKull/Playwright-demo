import winston from 'winston';
import { env } from './environment';
import * as fs from 'fs';
import * as path from 'path';

const logsDir = path.resolve(__dirname, '../../logs');
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir, { recursive: true });
}

const logFormat = winston.format.combine(
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  winston.format.errors({ stack: true }),
  winston.format.splat(),
  winston.format.printf(({ timestamp, level, message, ...meta }) => {
    let msg = `${timestamp} [${level.toUpperCase()}]: ${message}`;
    if (Object.keys(meta).length > 0) {
      msg += ` ${JSON.stringify(meta, null, 2)}`;
    }
    return msg;
  })
);

export const logger = winston.createLogger({
  level: env.logLevel,
  format: logFormat,
  transports: [
    new winston.transports.Console({
      format: winston.format.combine(winston.format.colorize(), logFormat),
    }),
    new winston.transports.File({ filename: path.join(logsDir, 'error.log'), level: 'error' }),
    new winston.transports.File({ filename: path.join(logsDir, 'combined.log') }),
  ],
});

export class TestLogger {
  private testName: string;

  constructor(testName: string) {
    this.testName = testName;
  }

  info(message: string, meta?: object): void {
    logger.info(`[${this.testName}] ${message}`, meta);
  }

  warn(message: string, meta?: object): void {
    logger.warn(`[${this.testName}] ${message}`, meta);
  }

  error(message: string, meta?: object): void {
    logger.error(`[${this.testName}] ${message}`, meta);
  }

  debug(message: string, meta?: object): void {
    logger.debug(`[${this.testName}] ${message}`, meta);
  }

  step(stepName: string, meta?: object): void {
    logger.info(`[${this.testName}] STEP: ${stepName}`, meta);
  }
}
