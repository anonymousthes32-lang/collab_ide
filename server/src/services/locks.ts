import { redis } from '../config/redis.js';

export const acquireLock = async (key: string, ttlMs: number): Promise<boolean> => {
  const result = await redis.set(`lock:${key}`, '1', 'PX', ttlMs, 'NX');
  return result === 'OK';
};

export const renewLock = async (key: string, ttlMs: number): Promise<boolean> => {
  const result = await redis.pexpire(`lock:${key}`, ttlMs);
  return result === 1;
};

export const releaseLock = async (key: string): Promise<void> => {
  await redis.del(`lock:${key}`);
};
