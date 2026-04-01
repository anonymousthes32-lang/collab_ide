import crypto from 'node:crypto';
import path from 'node:path';

export const hashSha256 = (value: string): string => crypto.createHash('sha256').update(value).digest('hex');

export const randomToken = (bytes = 32): string => crypto.randomBytes(bytes).toString('hex');

export const normalizeFilePath = (filePath: string): string => {
  const normalized = path.posix.normalize(filePath).replace(/^\/+/, '');
  if (normalized.includes('..')) throw new Error('Path traversal detected');
  return normalized;
};
