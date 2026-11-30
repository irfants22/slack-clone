import { SetMetadata } from '@nestjs/common';
import { WorkspaceRole } from 'src/generated/prisma/client';

export const WORKSPACE_ROLES_KEY = 'workspace_roles';

export const WorkspaceRoles = (...roles: WorkspaceRole[]) => {
  return SetMetadata(WORKSPACE_ROLES_KEY, roles);
};
