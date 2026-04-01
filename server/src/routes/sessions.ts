import { Router } from 'express';
import { ProjectRole } from '@prisma/client';
import { prisma } from '../config/prisma.js';
import { requireAuth } from '../middleware/auth.js';
import { shareTokenRateLimit } from '../middleware/rateLimit.js';
import { hashSha256, randomToken } from '../utils/security.js';

export const sessionsRouter = Router();

sessionsRouter.post('/projects/:projectId', requireAuth, async (req, res) => {
  const { role = 'viewer', expiresInHours = 24 } = req.body as { role?: ProjectRole; expiresInHours?: number };
  const token = randomToken(32);

  const session = await prisma.session.create({
    data: {
      projectId: req.params.projectId,
      tokenHash: hashSha256(token),
      role,
      expiresAt: new Date(Date.now() + expiresInHours * 3600_000)
    }
  });

  res.status(201).json({ id: session.id, token, expiresAt: session.expiresAt });
});

sessionsRouter.get('/:token', shareTokenRateLimit, async (req, res) => {
  const tokenHash = hashSha256(req.params.token);
  const session = await prisma.session.findFirst({ where: { tokenHash, revoked: false, expiresAt: { gt: new Date() } } });
  if (!session) return res.status(404).json({ error: 'Invalid or expired token' });
  res.json(session);
});

sessionsRouter.post('/:id/revoke', requireAuth, async (req, res) => {
  await prisma.session.update({ where: { id: req.params.id }, data: { revoked: true } });
  res.status(204).send();
});
