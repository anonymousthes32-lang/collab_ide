import { ProjectRole } from '@prisma/client';
import { NextFunction, Request, Response } from 'express';
import { prisma } from '../config/prisma.js';
import { hasRequiredRole } from '../utils/roles.js';

export const requireProjectAccess = (requiredRole: ProjectRole) => {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const userId = (req as Request & { user?: { id: string } }).user?.id;
    const projectId = req.params.id ?? req.params.projectId;

    if (!userId || !projectId) {
      res.status(400).json({ error: 'Missing auth context' });
      return;
    }

    const membership = await prisma.projectMember.findUnique({
      where: { projectId_userId: { projectId, userId } }
    });

    if (!membership || !hasRequiredRole(membership.role, requiredRole)) {
      res.status(403).json({ error: 'Forbidden' });
      return;
    }

    (req as Request & { projectRole?: ProjectRole }).projectRole = membership.role;
    next();
  };
};
