import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/infrastructure/prisma/prisma.service';
import { CreateWorkspaceRequestDto } from './dtos/create-workspace-request.dto';
import { CreateWorkspaceResponseDto } from './dtos/create-workspace-response.dto';
import { WorkspaceMapper } from './mappers/workspace.mapper';
import { WorkspaceDto } from './dtos/workspace.dto';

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
          username: this.formatNameToUsername(user.name),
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
      where: { ownerId: userId },
    });

    return WorkspaceMapper.toWorkspaceListResponse(workspaces);
  }

  private formatNameToUsername(name: string): string {
    const slug = name
      .toLowerCase()
      .trim()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z\s]/g, '')
      .trim()
      .replace(/\s+/g, '-');
    return slug ? `user-${slug}` : 'user';
  }
}
