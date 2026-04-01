import { ProjectRole } from '@prisma/client';

const roleOrder: ProjectRole[] = ['viewer', 'editor', 'admin', 'owner'];

export const hasRequiredRole = (actual: ProjectRole, required: ProjectRole): boolean => {
  return roleOrder.indexOf(actual) >= roleOrder.indexOf(required);
};
