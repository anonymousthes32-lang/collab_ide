import { NextFunction, Request, Response } from 'express';
import { verifyJwt } from '../utils/auth.js';

export const requireAuth = (req: Request, res: Response, next: NextFunction): void => {
  try {
    const token = req.cookies?.auth_token;
    if (!token) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const payload = verifyJwt(token);
    (req as Request & { user?: { id: string; email: string } }).user = {
      id: payload.userId,
      email: payload.email
    };

    next();
  } catch {
    res.status(401).json({ error: 'Invalid token' });
  }
};
