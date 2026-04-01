import { ProjectRole, User } from '@prisma/client';

export interface AuthUser {
  id: string;
  email: string;
}

export interface RequestWithUser extends Request {
  user?: AuthUser;
  projectRole?: ProjectRole;
}
