import { SetMetadata } from '@nestjs/common';
import { ConversationType } from 'src/generated/prisma/client';

export const CONVERSATION_TYPES_KEY = 'conversation_types';

export const ConversationTypes = (...types: ConversationType[]) => {
  return SetMetadata(CONVERSATION_TYPES_KEY, types);
};
