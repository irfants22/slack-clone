import {
  Conversation,
  Workspace,
  WorkspaceMember,
} from 'src/generated/prisma/client';
import { CreateWorkspaceResponseDto } from '../dtos/create-workspace-response.dto';

export class WorkspaceMapper {
  public static toWorkspaceResponse(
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
}
