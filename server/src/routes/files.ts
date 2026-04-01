import { Router } from 'express';
import { prisma } from '../config/prisma.js';
import { requireAuth } from '../middleware/auth.js';
import { createSnapshotIfNeeded } from '../services/snapshot.js';
import { writeAuditLog } from '../services/audit.js';

const MAX_FILE_SIZE = 1_000_000;

export const filesRouter = Router();
filesRouter.use(requireAuth);

filesRouter.put('/:id', async (req, res) => {
  const { content } = req.body as { content?: string };
  if (typeof content !== 'string') return res.status(400).json({ error: 'Missing content' });
  if (content.length > MAX_FILE_SIZE) return res.status(413).json({ error: 'File too large' });

  const file = await prisma.file.update({ where: { id: req.params.id }, data: { content } });
  await createSnapshotIfNeeded(file.id, content);
  await writeAuditLog((req as any).user.id, file.projectId, 'file.update', { fileId: file.id });

  res.json(file);
});

filesRouter.delete('/:id', async (req, res) => {
  const file = await prisma.file.delete({ where: { id: req.params.id } });
  await writeAuditLog((req as any).user.id, file.projectId, 'file.delete', { fileId: file.id });
  res.status(204).send();
});

filesRouter.post('/:id/snapshot', async (req, res) => {
  const file = await prisma.file.findUnique({ where: { id: req.params.id } });
  if (!file) return res.status(404).json({ error: 'Not found' });

  const snapshot = await createSnapshotIfNeeded(file.id, file.content);
  res.status(snapshot ? 201 : 200).json(snapshot ?? { skipped: true });
});

filesRouter.get('/:id/snapshots', async (req, res) => {
  const snapshots = await prisma.snapshot.findMany({ where: { fileId: req.params.id }, orderBy: { createdAt: 'desc' } });
  res.json(snapshots);
});
