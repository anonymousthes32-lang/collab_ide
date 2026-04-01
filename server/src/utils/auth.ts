import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

const JWT_TTL = '7d';

export interface JwtPayload {
  userId: string;
  email: string;
}

export const hashPassword = (password: string): Promise<string> => bcrypt.hash(password, 12);
export const verifyPassword = (password: string, hash: string): Promise<boolean> => bcrypt.compare(password, hash);

export const signJwt = (payload: JwtPayload): string => jwt.sign(payload, env.jwtSecret, { expiresIn: JWT_TTL });

export const verifyJwt = (token: string): JwtPayload => jwt.verify(token, env.jwtSecret) as JwtPayload;
