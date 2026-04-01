import { prisma } from '../config/prisma.js';
import { hashSha256 } from '../utils/security.js';

export const createSnapshotIfNeeded = async (fileId: string, content: string) => {
  const merkleHash = hashSha256(content);
  const latest = await prisma.snapshot.findFirst({ where: { fileId }, orderBy: { createdAt: 'desc' } });
  if (latest?.merkleHash === merkleHash) return null;

  const snapshot = await prisma.snapshot.create({ data: { fileId, content, merkleHash } });

  const snapshots = await prisma.snapshot.findMany({ where: { fileId }, orderBy: { createdAt: 'desc' } });
  if (snapshots.length > 100) {
    const idsToDelete = snapshots.slice(100).map((snap) => snap.id);
    await prisma.snapshot.deleteMany({ where: { id: { in: idsToDelete } } });
  }

  return snapshot;
};
