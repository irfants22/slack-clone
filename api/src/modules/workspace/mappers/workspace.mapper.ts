import {
  Conversation,
  Workspace,
  WorkspaceMember,
} from 'src/generated/prisma/client';
import { CreateWorkspaceResponseDto } from '../dtos/create-workspace-response.dto';
import { WorkspaceDto } from '../dtos/workspace.dto';

export class WorkspaceMapper {
  public static toCreateWorkspaceResponse(
    workspace: Workspace,
    member: WorkspaceMember,
    channel: Conversation,
  ): CreateWorkspaceResponseDto {
    return {
      workspace: {
        id: workspace.id,
        name: workspace.name,
        ownerId: workspace.ownerId,
        createdAt: workspace.createdAt,
      },
      member: {
        id: member.id,
        username: member.username || null,
        role: member.role,
      },
      defaultChannel: {
        id: channel.id,
        name: channel.name,
        type: channel.type,
      },
    };
  }

  public static toWorkspaceListResponse(
    workspaces: Workspace[],
  ): WorkspaceDto[] {
    const workspaceList = workspaces.map((workspace): WorkspaceDto => {
      return {
        id: workspace.id,
        name: workspace.name,
        ownerId: workspace.ownerId,
        createdAt: workspace.createdAt,
      };
    });
    return workspaceList;
  }

  public static toWorkspaceDetailResponse(
    workspace: Workspace,
    totalMembers: number,
    totalConversations: number,
  ): WorkspaceDto {
    return {
      id: workspace.id,
      name: workspace.name,
      ownerId: workspace.ownerId,
      createdAt: workspace.createdAt,
      updatedAt: workspace.updatedAt,
      _count: {
        members: totalMembers,
        conversations: totalConversations,
      },
    };
  }

  public static toWorkspaceResponse(workspace: Workspace): WorkspaceDto {
    return {
      id: workspace.id,
      name: workspace.name,
      ownerId: workspace.ownerId,
      createdAt: workspace.createdAt,
      updatedAt: workspace.updatedAt,
    };
  }
}
