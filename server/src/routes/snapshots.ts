import { Router } from 'express';
import { prisma } from '../config/prisma.js';
import { requireAuth } from '../middleware/auth.js';
import { writeAuditLog } from '../services/audit.js';

export const snapshotsRouter = Router();
snapshotsRouter.use(requireAuth);

snapshotsRouter.post('/:id/restore', async (req, res) => {
  const snapshot = await prisma.snapshot.findUnique({ where: { id: req.params.id }, include: { file: true } });
  if (!snapshot) return res.status(404).json({ error: 'Snapshot not found' });

  const file = await prisma.file.update({ where: { id: snapshot.fileId }, data: { content: snapshot.content } });
  await writeAuditLog((req as any).user.id, file.projectId, 'snapshot.restore', { snapshotId: snapshot.id, fileId: file.id });

  res.json(file);
});
