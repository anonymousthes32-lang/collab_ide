import { Router } from 'express';
import { ProjectRole } from '@prisma/client';
import { prisma } from '../config/prisma.js';
import { requireAuth } from '../middleware/auth.js';
import { requireProjectAccess } from '../middleware/projectAccess.js';
import { normalizeFilePath, hashSha256, randomToken } from '../utils/security.js';
import { writeAuditLog } from '../services/audit.js';

const MAX_FILE_SIZE = 1_000_000;
const MAX_FILES_PER_PROJECT = 500;

export const projectsRouter = Router();
projectsRouter.use(requireAuth);

projectsRouter.get('/', async (req, res) => {
  const userId = (req as any).user.id as string;

  const memberships = await prisma.projectMember.findMany({
    where: { userId },
    include: { project: true },
    orderBy: { project: { createdAt: 'desc' } }
  });

  res.json(
    memberships.map((membership) => ({
      id: membership.project.id,
      name: membership.project.name,
      createdAt: membership.project.createdAt,
      role: membership.role
    }))
  );
});

projectsRouter.post('/', async (req, res) => {
  const userId = (req as any).user.id as string;
  const { name } = req.body as { name?: string };
  if (!name?.trim()) return res.status(400).json({ error: 'Name is required' });

  const project = await prisma.project.create({
    data: {
      name,
      ownerId: userId,
      members: {
        create: [{ userId, role: 'owner' }]
      }
    }
  });

  await writeAuditLog(userId, project.id, 'project.create', { projectName: project.name });
  res.status(201).json(project);
});

projectsRouter.get('/:id', requireProjectAccess('viewer'), async (req, res) => {
  const userId = (req as any).user.id as string;
  const membership = await prisma.projectMember.findUnique({
    where: { projectId_userId: { projectId: req.params.id, userId } },
    include: { project: true }
  });

  if (!membership) return res.status(404).json({ error: 'Project not found' });
  res.json({ id: membership.project.id, name: membership.project.name, role: membership.role, createdAt: membership.project.createdAt });
});

projectsRouter.delete('/:id', requireProjectAccess('owner'), async (req, res) => {
  await prisma.project.delete({ where: { id: req.params.id } });
  res.status(204).send();
});

projectsRouter.get('/:id/files', requireProjectAccess('viewer'), async (req, res) => {
  const files = await prisma.file.findMany({ where: { projectId: req.params.id }, orderBy: { path: 'asc' } });
  res.json(files);
});

projectsRouter.post('/:id/files', requireProjectAccess('editor'), async (req, res) => {
  const { path, content = '' } = req.body as { path?: string; content?: string };
  if (!path) return res.status(400).json({ error: 'Path required' });
  if (content.length > MAX_FILE_SIZE) return res.status(413).json({ error: 'File too large' });

  const count = await prisma.file.count({ where: { projectId: req.params.id } });
  if (count >= MAX_FILES_PER_PROJECT) return res.status(400).json({ error: 'File limit reached' });

  const file = await prisma.file.create({
    data: { projectId: req.params.id, path: normalizeFilePath(path), content }
  });

  await writeAuditLog((req as any).user.id, req.params.id, 'file.create', { fileId: file.id, path: file.path });
  res.status(201).json(file);
});

projectsRouter.post('/:id/share', requireProjectAccess('owner'), async (req, res) => {
  const { role = 'viewer', expiresInHours = 24 } = req.body as { role?: ProjectRole; expiresInHours?: number };
  const token = randomToken(32);

  const session = await prisma.session.create({
    data: {
      projectId: req.params.id,
      tokenHash: hashSha256(token),
      role,
      expiresAt: new Date(Date.now() + expiresInHours * 3600_000)
    }
  });

  res.status(201).json({ id: session.id, token, expiresAt: session.expiresAt });
});

projectsRouter.get('/:id/sessions', requireProjectAccess('owner'), async (req, res) => {
  const sessions = await prisma.session.findMany({ where: { projectId: req.params.id }, orderBy: { expiresAt: 'desc' } });
  res.json(sessions);
});
