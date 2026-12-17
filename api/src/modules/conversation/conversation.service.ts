import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from 'src/infrastructure/prisma/prisma.service';
import { ConversationDto } from './dtos/conversation.dto';
import {
  Conversation,
  ConversationMember,
  Prisma,
  WorkspaceMember,
} from 'src/generated/prisma/client';
import ConversationMapper from './mappers/conversation.mapper';
import { CreateChannelRequestDto } from './dtos/create-channel-request.dto';
import { GetChannelsQueryDto } from './dtos/get-channels-query.dto';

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
    query: GetChannelsQueryDto,
    workspaceMember: WorkspaceMember,
  ): Promise<ConversationDto[]> {
    const { search, joined } = query;

    const isMine = { members: { some: { memberId: workspaceMember.id } } };

    const channels = await this.prismaService.conversation.findMany({
      where: {
        type: 'channel',
        workspaceId: workspaceMember.workspaceId,
        ...(search ? { name: { contains: search, mode: 'insensitive' } } : {}),
        ...(joined ? isMine : { OR: [{ isPrivate: false }, isMine] }),
      },
      orderBy: [{ isDefault: 'desc' }, { name: 'asc' }],
      include: {
        _count: { select: { members: true } },
        members: { where: { memberId: workspaceMember.id }, take: 1 },
      },
    });

    return channels.map((ch) => ({
      ...ConversationMapper.toConversationResponse(ch, ch._count.members),
      isMember: ch.members.length > 0,
    }));
  }

  async getChannel(
    conversation: Conversation,
    membership: ConversationMember | null,
  ): Promise<ConversationDto> {
    const totalMembers = await this.prismaService.conversationMember.count({
      where: { conversationId: conversation.id },
    });

    return {
      ...ConversationMapper.toConversationResponse(conversation, totalMembers),
      isMember: membership !== null,
    };
  }
}
