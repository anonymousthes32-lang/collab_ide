import Redis from 'ioredis';
import { env } from './env.js';

export const redis = new Redis(env.redisUrl);
export const pubClient = new Redis(env.redisUrl);
export const subClient = new Redis(env.redisUrl);
