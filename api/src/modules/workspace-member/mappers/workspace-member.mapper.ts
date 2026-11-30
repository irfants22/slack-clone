import { User, WorkspaceMember } from 'src/generated/prisma/client';
import { WorkspaceMemberDto } from '../dtos/workspace-member.dto';
import { UserMapper } from 'src/modules/user/mappers/user.mapper';

export class WorkspaceMemberMapper {
  public static toWorkspaceMemberResponse(
    member: WorkspaceMember,
    user: User,
  ): WorkspaceMemberDto {
    return {
      id: member.id,
      workspaceId: member.workspaceId,
      username: member.username,
      avatarUrl: member.avatarUrl,
      role: member.role,
      user: UserMapper.toUserResponse(user),
      joinedAt: member.joinedAt,
      updatedAt: member.updatedAt,
    };
  }
}
