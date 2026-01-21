import * as dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

export interface IEnvironmentConfig {
  baseUrl: string;
  apiUrl: string;
  timeout: number;
  retries: number;
  workers: number;
  headless: boolean;
  slowMo: number;
  logLevel: 'debug' | 'info' | 'warn' | 'error';
}

class EnvironmentManager {
  private config: IEnvironmentConfig;

  constructor() {
    this.config = {
      baseUrl: process.env.BASE_URL || 'https://practicesoftwaretesting.com',
      apiUrl: process.env.API_URL || 'https://api.practicesoftwaretesting.com',
      timeout: parseInt(process.env.TIMEOUT || '30000', 10),
      retries: parseInt(process.env.RETRIES || '2', 10),
      workers: parseInt(process.env.WORKERS || '4', 10),
      headless: process.env.HEADLESS !== 'false',
      slowMo: parseInt(process.env.SLOW_MO || '0', 10),
      logLevel: (process.env.LOG_LEVEL as IEnvironmentConfig['logLevel']) || 'info',
    };
  }

  public getConfig(): IEnvironmentConfig {
    return this.config;
  }

  public get baseUrl(): string {
    return this.config.baseUrl;
  }

  public get apiUrl(): string {
    return this.config.apiUrl;
  }

  public get timeout(): number {
    return this.config.timeout;
  }

  public get retries(): number {
    return this.config.retries;
  }

  public get workers(): number {
    return this.config.workers;
  }

  public get headless(): boolean {
    return this.config.headless;
  }

  public get slowMo(): number {
    return this.config.slowMo;
  }

  public get logLevel(): 'debug' | 'info' | 'warn' | 'error' {
    return this.config.logLevel;
  }
}

export const env = new EnvironmentManager();
