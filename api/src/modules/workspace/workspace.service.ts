import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from 'src/infrastructure/prisma/prisma.service';
import { CreateWorkspaceRequestDto } from './dtos/create-workspace-request.dto';
import { CreateWorkspaceResponseDto } from './dtos/create-workspace-response.dto';
import { WorkspaceMapper } from './mappers/workspace.mapper';
import { WorkspaceDto } from './dtos/workspace.dto';
import { UpdateWorkspaceRequestDto } from './dtos/update-workspace-request.dto';
import { formatNameToUsername } from 'src/shared/utils/username.util';
import { ACTIVE_MEMBER } from 'src/shared/constants/member.constant';

@Injectable()
export class WorkspaceService {
  constructor(private prismaService: PrismaService) {}

  async createWorkspace(
    userId: string,
    dto: CreateWorkspaceRequestDto,
  ): Promise<CreateWorkspaceResponseDto> {
    const user = await this.prismaService.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return await this.prismaService.$transaction(async (trx) => {
      const workspace = await trx.workspace.create({
        data: { name: dto.name, ownerId: userId },
      });

      const member = await trx.workspaceMember.create({
        data: {
          workspaceId: workspace.id,
          userId: userId,
          username: formatNameToUsername(user.name),
          role: 'owner',
        },
      });

      const channel = await trx.conversation.create({
        data: {
          workspaceId: workspace.id,
          name: 'general',
          type: 'channel',
          isPrivate: false,
          createdBy: member.id,
        },
      });

      await trx.conversationMember.create({
        data: {
          conversationId: channel.id,
          memberId: member.id,
          role: 'admin',
        },
      });

      return WorkspaceMapper.toCreateWorkspaceResponse(
        workspace,
        member,
        channel,
      );
    });
  }

  async getWorkspaces(userId: string): Promise<WorkspaceDto[]> {
    const workspaces = await this.prismaService.workspace.findMany({
      where: { members: { some: { userId } } },
    });

    return WorkspaceMapper.toWorkspaceListResponse(workspaces);
  }

  async getWorkspace(
    userId: string,
    workspaceId: string,
  ): Promise<WorkspaceDto> {
    const workspace = await this.prismaService.workspace.findFirst({
      where: { id: workspaceId, members: { some: { userId } } },
      include: {
        _count: {
          select: {
            members: { where: { ...ACTIVE_MEMBER } },
            conversations: {
              where: {
                type: 'channel',
                OR: [
                  { isPrivate: false },
                  { members: { some: { member: { userId } } } },
                ],
              },
            },
          },
        },
      },
    });

    if (!workspace) {
      throw new NotFoundException('Workspace not found');
    }

    return WorkspaceMapper.toWorkspaceDetailResponse(
      workspace,
      workspace._count.members,
      workspace._count.conversations,
    );
  }

  async updateWorkspaceName(
    userId: string,
    workspaceId: string,
    dto: UpdateWorkspaceRequestDto,
  ): Promise<WorkspaceDto> {
    const membership = await this.prismaService.workspaceMember.findUnique({
      where: { workspaceId_userId: { workspaceId, userId }, ...ACTIVE_MEMBER },
    });

    if (!membership) {
      throw new NotFoundException('Workspace not found');
    }

    if (membership.role !== 'owner' && membership.role !== 'admin') {
      throw new ForbiddenException(
        'Only an owner or admin can modify the workspace',
      );
    }

    const workspace = await this.prismaService.workspace.update({
      data: { name: dto.name },
      where: { id: workspaceId },
    });

    return WorkspaceMapper.toWorkspaceResponse(workspace);
  }

  async deleteWorkspace(userId: string, workspaceId: string): Promise<void> {
    const membership = await this.prismaService.workspaceMember.findUnique({
      where: { workspaceId_userId: { workspaceId, userId }, ...ACTIVE_MEMBER },
    });

    if (!membership) {
      throw new NotFoundException('Workspace not found');
    }

    if (membership.role !== 'owner') {
      throw new ForbiddenException('Only the owner can delete the workspace');
    }

    return await this.prismaService.$transaction(async (trx) => {
      await trx.conversation.deleteMany({
        where: { workspaceId: workspaceId },
      });
      await trx.workspace.delete({ where: { id: workspaceId } });
    });
  }
}
