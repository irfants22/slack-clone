import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from 'src/infrastructure/prisma/prisma.service';
import { WorkspaceMemberDto } from './dtos/workspace-member.dto';
import { CreateWorkspaceMemberRequestDto } from './dtos/create-workspace-member-request.dto';
import { WorkspaceMemberMapper } from './mappers/workspace-member.mapper';
import { generateUniqueUsername } from './helpers/generate-unique-username';
import { Prisma, WorkspaceMember } from 'src/generated/prisma/client';
import {
  WorkspaceMemberUpdateInput,
  WorkspaceMemberWhereInput,
} from 'src/generated/prisma/models';
import { GetWorkspaceMembersQueryDto } from './dtos/get-workspace-members-query.dto';
import { ApiResponseDto } from 'src/shared/dtos/api-response.dto';
import { UpdateWorkspaceMemberProfileRequest } from './dtos/update-workspace-member-profile-request.dto';
import { UpdateWorkspaceMemberRoleRequest } from './dtos/update-workspace-member-role-request.dto';
import { ACTIVE_MEMBER } from 'src/shared/constants/member.constant';

@Injectable()
export class WorkspaceMemberService {
  constructor(private prismaService: PrismaService) {}

  async createWorkspaceMember(
    workspaceId: string,
    dto: CreateWorkspaceMemberRequestDto,
  ): Promise<WorkspaceMemberDto> {
    const user = await this.prismaService.user.findUnique({
      where: { email: dto.email },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    try {
      return await this.prismaService.$transaction(async (trx) => {
        const existingMember = await trx.workspaceMember.findUnique({
          where: { workspaceId_userId: { workspaceId, userId: user.id } },
        });

        if (existingMember && existingMember.removedAt === null) {
          throw new ConflictException(
            'User is already a member of this workspace',
          );
        }

        const username = await generateUniqueUsername(
          trx,
          workspaceId,
          user.name,
        );

        const member = existingMember
          ? await trx.workspaceMember.update({
              where: { id: existingMember.id },
              data: { removedAt: null, role: 'member' },
            })
          : await trx.workspaceMember.create({
              data: {
                userId: user.id,
                workspaceId,
                username,
                role: 'member',
              },
            });

        const defaultChannel = await trx.conversation.findFirst({
          where: {
            workspaceId,
            name: 'general',
            type: 'channel',
            isDefault: true,
          },
        });

        if (defaultChannel) {
          await trx.conversationMember.upsert({
            where: {
              conversationId_memberId: {
                conversationId: defaultChannel.id,
                memberId: member.id,
              },
            },
            create: {
              conversationId: defaultChannel.id,
              memberId: member.id,
              role: 'member',
            },
            update: {},
          });
        }

        return WorkspaceMemberMapper.toWorkspaceMemberResponse(member, user);
      });
    } catch (e) {
      if (
        e instanceof Prisma.PrismaClientKnownRequestError &&
        e.code === 'P2002'
      ) {
        throw new ConflictException('Data conflict, please try again');
      }
      throw e;
    }
  }

  async getWorkspaceMembers(
    workspaceId: string,
    query: GetWorkspaceMembersQueryDto,
  ): Promise<ApiResponseDto<WorkspaceMemberDto[]>> {
    const { search, limit = 20, cursor } = query;

    const where: WorkspaceMemberWhereInput = {
      workspaceId,
      ...(search && {
        username: { contains: search, mode: 'insensitive' },
      }),
      ...ACTIVE_MEMBER,
    };

    const members = await this.prismaService.workspaceMember.findMany({
      where,
      include: { user: true },
      orderBy: [{ username: 'asc' }, { id: 'asc' }],
      take: limit + 1,
      ...(cursor && { cursor: { id: cursor }, skip: 1 }),
    });

    const hasMore = members.length > limit;
    const items = hasMore ? members.slice(0, limit) : members;
    const nextCursor = hasMore ? items[items.length - 1].id : null;

    return {
      data: items.map((m) =>
        WorkspaceMemberMapper.toWorkspaceMemberResponse(m, m.user),
      ),
      meta: { hasMore, nextCursor },
    };
  }

  async getWorkspaceMemberProfile(
    member: WorkspaceMember,
  ): Promise<WorkspaceMemberDto> {
    const user = await this.prismaService.user.findUnique({
      where: { id: member.userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return WorkspaceMemberMapper.toWorkspaceMemberResponse(member, user);
  }

  async updateWorkspaceMemberProfile(
    member: WorkspaceMember,
    dto: UpdateWorkspaceMemberProfileRequest,
  ): Promise<WorkspaceMemberDto> {
    const data: WorkspaceMemberUpdateInput = {};

    if (dto.username !== undefined && dto.username !== null) {
      data.username = dto.username;
    }
    if (dto.avatarUrl !== undefined) {
      data.avatarUrl = dto.avatarUrl;
    }

    if (Object.keys(data).length === 0) {
      throw new BadRequestException(
        'At least one field must be provided to update',
      );
    }

    try {
      const updatedMember = await this.prismaService.workspaceMember.update({
        where: { id: member.id },
        data,
        include: { user: true },
      });

      return WorkspaceMemberMapper.toWorkspaceMemberResponse(
        updatedMember,
        updatedMember.user,
      );
    } catch (e) {
      if (
        e instanceof Prisma.PrismaClientKnownRequestError &&
        e.code === 'P2002'
      ) {
        throw new ConflictException('Username is already in use');
      }
      throw e;
    }
  }

  async leaveWorkspace(member: WorkspaceMember): Promise<void> {
    if (member.role === 'owner') {
      throw new ForbiddenException(
        'The owner cannot leave the workspace before transferring ownership',
      );
    }

    try {
      await this.prismaService.$transaction(async (trx) => {
        await trx.workspaceMember.update({
          where: { id: member.id, ...ACTIVE_MEMBER },
          data: { removedAt: new Date() },
        });

        await trx.conversationMember.deleteMany({
          where: { memberId: member.id, conversation: { type: 'channel' } },
        });
      });
    } catch (e) {
      if (
        e instanceof Prisma.PrismaClientKnownRequestError &&
        e.code === 'P2025'
      ) {
        throw new NotFoundException(
          'The user is not a member of the workspace',
        );
      }
      throw e;
    }
  }

  async updateWorkspaceMemberRole(
    requester: WorkspaceMember,
    memberId: string,
    dto: UpdateWorkspaceMemberRoleRequest,
  ): Promise<WorkspaceMemberDto> {
    const member = await this.prismaService.workspaceMember.findFirst({
      where: {
        id: memberId,
        workspaceId: requester.workspaceId,
        ...ACTIVE_MEMBER,
      },
    });

    if (!member) {
      throw new NotFoundException('The user is not a member of the workspace');
    }
    if (member.role === 'owner') {
      throw new ForbiddenException('The owner role cannot be changed');
    }

    try {
      const updatedMember = await this.prismaService.workspaceMember.update({
        where: { id: memberId },
        data: { role: dto.role },
        include: { user: true },
      });

      return WorkspaceMemberMapper.toWorkspaceMemberResponse(
        updatedMember,
        updatedMember.user,
      );
    } catch (e) {
      if (
        e instanceof Prisma.PrismaClientKnownRequestError &&
        e.code === 'P2025'
      ) {
        throw new NotFoundException(
          'The user is not a member of the workspace',
        );
      }
      throw e;
    }
  }

  async deleteWorkspaceMember(
    requester: WorkspaceMember,
    memberId: string,
  ): Promise<void> {
    const member = await this.prismaService.workspaceMember.findFirst({
      where: { id: memberId, workspaceId: requester.workspaceId },
    });

    if (!member) {
      throw new NotFoundException('The user is not a member of the workspace');
    }
    if (member.role === 'owner') {
      throw new ForbiddenException('Unable to remove the owner');
    }
    if (requester.role === 'admin' && member.role === 'admin') {
      throw new ForbiddenException('Only the owner can remove an admin');
    }

    try {
      await this.prismaService.$transaction(async (trx) => {
        await trx.workspaceMember.update({
          where: { id: memberId },
          data: { removedAt: new Date() },
        });

        await trx.conversationMember.deleteMany({
          where: { memberId, conversation: { type: 'channel' } },
        });
      });
    } catch (e) {
      if (
        e instanceof Prisma.PrismaClientKnownRequestError &&
        e.code === 'P2025'
      ) {
        throw new NotFoundException(
          'The user is not a member of the workspace',
        );
      }
      throw e;
    }
  }
}
