import { Router } from 'express';
import { prisma } from '../config/prisma.js';
import { isProd } from '../config/env.js';
import { authRateLimit } from '../middleware/rateLimit.js';
import { hashPassword, signJwt, verifyPassword } from '../utils/auth.js';
import { requireAuth } from '../middleware/auth.js';

export const authRouter = Router();

authRouter.use(authRateLimit);

authRouter.post('/register', async (req, res) => {
  const { email, password, name } = req.body as { email?: string; password?: string; name?: string };
  if (!email || !password || !name) return res.status(400).json({ error: 'Missing fields' });

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) return res.status(409).json({ error: 'Email in use' });

  const user = await prisma.user.create({ data: { email, name, passwordHash: await hashPassword(password) } });
  const token = signJwt({ userId: user.id, email: user.email });

  res.cookie('auth_token', token, { httpOnly: true, sameSite: 'strict', secure: isProd, maxAge: 7 * 24 * 3600_000 });
  return res.status(201).json({ id: user.id, email: user.email, name: user.name });
});

authRouter.post('/login', async (req, res) => {
  const { email, password } = req.body as { email?: string; password?: string };
  if (!email || !password) return res.status(400).json({ error: 'Missing fields' });

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || !(await verifyPassword(password, user.passwordHash))) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }

  const token = signJwt({ userId: user.id, email: user.email });
  res.cookie('auth_token', token, { httpOnly: true, sameSite: 'strict', secure: isProd, maxAge: 7 * 24 * 3600_000 });
  return res.json({ id: user.id, email: user.email, name: user.name });
});

authRouter.post('/logout', requireAuth, (_req, res) => {
  res.clearCookie('auth_token', { httpOnly: true, sameSite: 'strict', secure: isProd });
  return res.status(204).send();
});

authRouter.get('/me', requireAuth, async (req, res) => {
  const userId = (req as typeof req & { user: { id: string } }).user.id;
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { id: true, email: true, name: true } });
  return res.json(user);
});
