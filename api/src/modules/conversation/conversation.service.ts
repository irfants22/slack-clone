import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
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
import { UpdateChannelRequestDto } from './dtos/update-channel-request.dto';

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

  async updateChannel(
    conversation: Conversation,
    membership: ConversationMember | null,
    dto: UpdateChannelRequestDto,
  ): Promise<ConversationDto> {
    const { name, topic, description, isPrivate } = dto;

    if (
      [name, topic, description, isPrivate].every((val) => val === undefined)
    ) {
      throw new BadRequestException(
        'At least one field must be provided to update',
      );
    }

    if (
      isPrivate !== undefined &&
      isPrivate !== conversation.isPrivate &&
      membership?.role !== 'admin'
    ) {
      throw new ForbiddenException(
        'Only a channel admin can change channel privacy',
      );
    }

    if (conversation.isDefault && isPrivate === true) {
      throw new BadRequestException(
        'The default channel cannot be made private',
      );
    }

    try {
      const channel = await this.prismaService.conversation.update({
        where: { id: conversation.id },
        data: { name, topic, description, isPrivate },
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

  async joinChannel(
    conversation: Conversation,
    membership: ConversationMember | null,
    workspaceMember: WorkspaceMember,
  ): Promise<ConversationDto> {
    if (membership !== null) {
      throw new ConflictException('You have joined this channel');
    }

    await this.prismaService.conversationMember.upsert({
      where: {
        conversationId_memberId: {
          conversationId: conversation.id,
          memberId: workspaceMember.id,
        },
      },
      create: {
        conversationId: conversation.id,
        memberId: workspaceMember.id,
        role: 'member',
      },
      update: {},
    });

    const totalMembers = await this.prismaService.conversationMember.count({
      where: { conversationId: conversation.id },
    });

    return ConversationMapper.toConversationResponse(
      conversation,
      totalMembers,
    );
  }

  async leaveChannel(
    conversation: Conversation,
    membership: ConversationMember | null,
  ): Promise<void> {
    if (membership === null) {
      throw new ForbiddenException('You are not a member of this channel');
    }

    await this.prismaService.$transaction(async (trx) => {
      await trx.$queryRaw`
      SELECT id FROM conversations WHERE id = ${conversation.id} FOR UPDATE
      `;

      if (membership.role === 'admin') {
        const totalAdmin = await trx.conversationMember.count({
          where: { conversationId: conversation.id, role: 'admin' },
        });

        if (totalAdmin === 1) {
          throw new BadRequestException(
            'A channel requires at least 1 admin. Promote another member before leaving',
          );
        }
      }

      await trx.conversationMember.deleteMany({
        where: { id: membership.id },
      });
    });
  }
}
