import { Conversation } from 'src/generated/prisma/client';
import { ConversationDto } from '../dtos/conversation.dto';
import { WorkspaceMapper } from 'src/modules/workspace/mappers/workspace.mapper';

export default class ConversationMapper {
  public static toConversationResponse(
    conversation: Conversation,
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
    };
  }
}
