import { Conversation } from 'src/generated/prisma/client';
import { ConversationDto } from '../dtos/conversation.dto';

export default class ConversationMapper {
  public static toConversationResponse(
    conversation: Conversation,
    totalMembers: number = 0,
  ): ConversationDto {
    return {
      id: conversation.id,
      name: conversation.name,
      topic: conversation.topic,
      description: conversation.description,
      type: conversation.type,
      isPrivate: conversation.isPrivate,
      isDefault: conversation.isDefault,
      dmKey: conversation.dmKey,
      createdAt: conversation.createdAt,
      updatedAt: conversation.updatedAt,
      ...(totalMembers > 0 ? { _count: { members: totalMembers } } : {}),
    };
  }
}
