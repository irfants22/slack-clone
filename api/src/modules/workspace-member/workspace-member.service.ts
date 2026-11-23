import {
  BadRequestException,
  ConflictException,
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
import { formatNameToUsername } from 'src/shared/utils/username.util';
import { UpdateWorkspaceMemberRoleRequest } from './dtos/update-workspace-member-role-request.dto';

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

        if (existingMember) {
          throw new ConflictException(
            'User is already a member of this workspace',
          );
        }

        const username = await generateUniqueUsername(
          trx,
          workspaceId,
          user.name,
        );

        const member = await trx.workspaceMember.create({
          data: {
            userId: user.id,
            workspaceId,
            username,
            role: 'member',
          },
        });

        const defaultChannel = await trx.conversation.findFirst({
          where: { workspaceId, name: 'general', type: 'channel' },
        });

        if (defaultChannel) {
          await trx.conversationMember.create({
            data: {
              conversationId: defaultChannel.id,
              memberId: member.id,
              role: 'member',
            },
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

  async updateWorkspaceMemberRole(
    requester: WorkspaceMember,
    memberId: string,
    dto: UpdateWorkspaceMemberRoleRequest,
  ): Promise<WorkspaceMemberDto> {
    const member = await this.prismaService.workspaceMember.findFirst({
      where: { id: memberId, workspaceId: requester.workspaceId },
    });

    if (!member) {
      throw new NotFoundException('The user is not a member of the workspace');
    }

    const updatedMember = await this.prismaService.workspaceMember.update({
      where: { id: memberId },
      data: { role: dto.role },
      include: { user: true },
    });

    return WorkspaceMemberMapper.toWorkspaceMemberResponse(
      updatedMember,
      updatedMember.user,
    );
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
}
