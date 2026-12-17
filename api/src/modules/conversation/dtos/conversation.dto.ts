import { ApiProperty } from '@nestjs/swagger';
import { WorkspaceMemberDto } from 'src/modules/workspace-member/dtos/workspace-member.dto';
import { WorkspaceDto } from 'src/modules/workspace/dtos/workspace.dto';

class Count {
  @ApiProperty({ example: 10 })
  members!: number;
}

export class ConversationDto {
  @ApiProperty({ example: '0192f3a4-7c1e-7b2a-9d3e-5f6a7b8c9d0e' })
  id!: string;

  @ApiProperty({ example: 'My Finance' })
  name?: string | null;

  @ApiProperty({ example: 'Economics' })
  topic?: string | null;

  @ApiProperty({ example: 'Talking about finances' })
  description?: string | null;

  @ApiProperty({ example: 'channel' })
  type!: string;

  @ApiProperty({ example: false })
  isPrivate!: boolean;

  @ApiProperty({ example: false })
  isDefault!: boolean;

  @ApiProperty({ example: '0192f3a47c1e-5f6a7b8c9d0e' })
  dmKey?: string | null;

  @ApiProperty({ type: () => WorkspaceDto })
  workspace?: WorkspaceDto | null;

  @ApiProperty({ type: () => WorkspaceMemberDto })
  creator?: WorkspaceMemberDto | null;

  @ApiProperty({ example: '2026-12-12T08:00:00.000Z' })
  createdAt!: Date;

  @ApiProperty({ example: '2026-12-12T08:00:00.000Z' })
  updatedAt!: Date;

  @ApiProperty({ type: () => Count })
  _count?: Count;

  @ApiProperty({ example: true })
  isMember?: boolean;
}
