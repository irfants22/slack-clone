import { SetMetadata } from '@nestjs/common';
import { ConversationRole } from 'src/generated/prisma/client';

export const CONVERSATION_ROLES_KEY = 'conversation_roles';

export const ConversationRoles = (...roles: ConversationRole[]) => {
  return SetMetadata(CONVERSATION_ROLES_KEY, roles);
};
