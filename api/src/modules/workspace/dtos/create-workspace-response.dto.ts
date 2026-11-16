import { ApiProperty } from '@nestjs/swagger';
import { WorkspaceDto } from './workspace.dto';

class WorkspaceMember {
  @ApiProperty({ example: '0192f3a4-7c1e-7b2a-9d3e-5f6a7b8c9d0e' })
  id!: string;

  @ApiProperty({ example: 'user-jhon-doe' })
  username?: string | null;

  @ApiProperty({ example: 'owner', enum: ['owner', 'admin', 'member'] })
  role!: string;
}

class DefaultChannel {
  @ApiProperty({ example: '0192f3a4-7c1e-7b2a-9d3e-5f6a7b8c9d0e' })
  id!: string;

  @ApiProperty({ example: 'My Workspace' })
  name?: string | null;

  @ApiProperty({ example: 'channel', enum: ['channel', 'dm', 'dm_group'] })
  type!: string;
}

export class CreateWorkspaceResponseDto {
  @ApiProperty({ type: () => WorkspaceDto })
  workspace!: WorkspaceDto;

  @ApiProperty({ type: () => WorkspaceMember })
  member!: WorkspaceMember;

  @ApiProperty({ type: () => DefaultChannel })
  defaultChannel!: DefaultChannel;
}
