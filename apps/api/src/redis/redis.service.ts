import { Injectable, Logger, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';

@Injectable()
export class RedisService implements OnModuleDestroy {
  private readonly logger = new Logger(RedisService.name);
  private readonly client: Redis;
  private isAvailable = false;

  constructor(private readonly configService: ConfigService) {
    const redisUrl = this.configService.get<string>(
      'REDIS_URL',
      'redis://localhost:6379/0',
    );

    this.client = new Redis(redisUrl, {
      lazyConnect: true,
      maxRetriesPerRequest: 1,
      enableOfflineQueue: false,
      retryStrategy: (attempt) => (attempt > 3 ? null : Math.min(attempt * 200, 1000)),
    });

    this.client.on('ready', () => {
      this.isAvailable = true;
    });

    this.client.on('error', () => {
      this.isAvailable = false;
    });

    this.client.on('end', () => {
      this.isAvailable = false;
    });
  }

  private async ensureConnected(): Promise<boolean> {
    if (this.isAvailable) {
      return true;
    }
    try {
      if (this.client.status === 'wait') {
        await this.client.connect();
      }
      this.isAvailable = this.client.status === 'ready';
      return this.isAvailable;
    } catch {
      this.isAvailable = false;
      return false;
    }
  }

  async setUserTokenVersion(userId: string, version: number): Promise<void> {
    if (!(await this.ensureConnected())) {
      return;
    }
    try {
      await this.client.set(`auth:user:${userId}:tokenVersion`, String(version), 'EX', 86400 * 7);
    } catch (error: unknown) {
      this.logger.warn(`Redis setUserTokenVersion skipped: ${String(error)}`);
    }
  }

  async getUserTokenVersion(userId: string): Promise<number | null> {
    if (!(await this.ensureConnected())) {
      return null;
    }
    try {
      const value = await this.client.get(`auth:user:${userId}:tokenVersion`);
      return value !== null ? Number(value) : null;
    } catch {
      return null;
    }
  }

  async markSessionRevoked(sessionId: string, ttlSeconds: number): Promise<void> {
    if (!(await this.ensureConnected()) || ttlSeconds <= 0) {
      return;
    }
    try {
      await this.client.set(`auth:revoked:${sessionId}`, '1', 'EX', ttlSeconds);
    } catch (error: unknown) {
      this.logger.warn(`Redis markSessionRevoked skipped: ${String(error)}`);
    }
  }

  async isSessionRevoked(sessionId: string): Promise<boolean> {
    if (!(await this.ensureConnected())) {
      return false;
    }
    try {
      const value = await this.client.get(`auth:revoked:${sessionId}`);
      return value === '1';
    } catch {
      return false;
    }
  }

  async onModuleDestroy(): Promise<void> {
    try {
      if (this.client.status !== 'end' && this.client.status !== 'wait') {
        await this.client.quit();
      } else {
        this.client.disconnect();
      }
    } catch {
      this.client.disconnect();
    }
  }
}
