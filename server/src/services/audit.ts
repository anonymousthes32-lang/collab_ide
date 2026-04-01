import { prisma } from '../config/prisma.js';

export const writeAuditLog = async (
  userId: string,
  projectId: string,
  action: string,
  metadata?: Record<string, unknown>
): Promise<void> => {
  await prisma.auditLog.create({ data: { userId, projectId, action, metadata } });
};
