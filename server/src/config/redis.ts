import Redis from 'ioredis';
import { env } from './env';
import { logger } from './logger';

class RedisService {
  private client: Redis | null = null;
  private isConnected = false;
  private memoryCache = new Map<string, { val: string; expiry: number }>();

  constructor() {
    this.init();
  }

  private init() {
    try {
      this.client = new Redis(env.REDIS_URL, {
        maxRetriesPerRequest: 1,
        retryStrategy(times) {
          if (times > 3) {
            return null; // Stop retrying after 3 attempts, fall back to memory cache
          }
          return Math.min(times * 100, 2000);
        },
        lazyConnect: true,
      });

      this.client.connect().then(() => {
        this.isConnected = true;
        logger.info('⚡ Redis connected successfully');
      }).catch((err) => {
        this.isConnected = false;
        logger.warn(`⚠️ Redis connection failed (${err.message}). Using in-memory fallback cache.`);
      });

      this.client.on('error', (err) => {
        this.isConnected = false;
      });

      this.client.on('connect', () => {
        this.isConnected = true;
        logger.info('⚡ Redis connected');
      });
    } catch (error: any) {
      this.isConnected = false;
      logger.warn(`⚠️ Redis initialization error (${error.message}). Using in-memory fallback cache.`);
    }
  }

  async get(key: string): Promise<string | null> {
    if (this.isConnected && this.client) {
      try {
        return await this.client.get(key);
      } catch {
        // fallback to memory
      }
    }
    const item = this.memoryCache.get(key);
    if (!item) return null;
    if (item.expiry > 0 && Date.now() > item.expiry) {
      this.memoryCache.delete(key);
      return null;
    }
    return item.val;
  }

  async set(key: string, value: string, mode?: string, duration?: number): Promise<'OK' | null> {
    if (this.isConnected && this.client) {
      try {
        if (mode === 'EX' && duration) {
          return await this.client.set(key, value, 'EX', duration);
        }
        return await this.client.set(key, value);
      } catch {
        // fallback
      }
    }
    const expiry = (mode === 'EX' && duration) ? Date.now() + duration * 1000 : 0;
    this.memoryCache.set(key, { val: value, expiry });
    return 'OK';
  }

  async del(key: string): Promise<number> {
    if (this.isConnected && this.client) {
      try {
        return await this.client.del(key);
      } catch {
        // fallback
      }
    }
    return this.memoryCache.delete(key) ? 1 : 0;
  }

  async flushall(): Promise<'OK'> {
    if (this.isConnected && this.client) {
      try {
        await this.client.flushall();
      } catch {}
    }
    this.memoryCache.clear();
    return 'OK';
  }

  getClient(): Redis | null {
    return this.client;
  }

  isReady(): boolean {
    return this.isConnected;
  }
}

export const redis = new RedisService();
