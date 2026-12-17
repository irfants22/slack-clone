import { SetMetadata } from '@nestjs/common';

export const WORKSPACE_ADMIN_OVERRIDE_KEY = 'workspace_admin_override';

export const WorkspaceAdminOverride = () => {
  return SetMetadata(WORKSPACE_ADMIN_OVERRIDE_KEY, true);
};
