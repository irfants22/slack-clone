import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from 'src/infrastructure/prisma/prisma.service';
import { ConversationDto } from './dtos/conversation.dto';
import {
  Conversation,
  Prisma,
  WorkspaceMember,
} from 'src/generated/prisma/client';
import ConversationMapper from './mappers/conversation.mapper';
import { CreateChannelRequestDto } from './dtos/create-channel-request.dto';

@Injectable()
export class ConversationService {
  constructor(private prismaService: PrismaService) {}

  async createChannel(
    dto: CreateChannelRequestDto,
    workspaceMember: WorkspaceMember,
  ): Promise<ConversationDto> {
    try {
      const channel = await this.prismaService.conversation.create({
        data: {
          name: dto.name,
          topic: dto.topic,
          description: dto.description,
          type: 'channel',
          isPrivate: dto.isPrivate,
          workspaceId: workspaceMember.workspaceId,
          createdBy: workspaceMember.id,
          members: { create: { memberId: workspaceMember.id, role: 'admin' } },
        },
      });

      return ConversationMapper.toConversationResponse(channel);
    } catch (e) {
      if (
        e instanceof Prisma.PrismaClientKnownRequestError &&
        e.code === 'P2002'
      ) {
        throw new ConflictException('Channel name is already in use');
      }
      throw e;
    }
  }

  async getChannels(
    workspaceMember: WorkspaceMember,
  ): Promise<ConversationDto[]> {
    const channels = await this.prismaService.conversation.findMany({
      where: {
        members: { some: { memberId: workspaceMember.id } },
      },
    });

    return channels.map((ch) => ConversationMapper.toConversationResponse(ch));
  }

  async getChannel(
    conversationId: string,
    workspaceMember: WorkspaceMember,
  ): Promise<ConversationDto> {
    const channel = await this.prismaService.conversation.findFirst({
      where: {
        id: conversationId,
        type: 'channel',
        members: { some: { memberId: workspaceMember.id } },
      },
    });

    if (!channel) {
      throw new NotFoundException('Conversation not found');
    }

    return ConversationMapper.toConversationResponse(channel);
  }
}
