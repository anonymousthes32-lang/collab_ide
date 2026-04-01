import rateLimit from 'express-rate-limit';

export const globalRateLimit = rateLimit({ windowMs: 60_000, limit: 120 });
export const authRateLimit = rateLimit({ windowMs: 15 * 60_000, limit: 10, standardHeaders: true });
export const shareTokenRateLimit = rateLimit({ windowMs: 15 * 60_000, limit: 30, standardHeaders: true });
