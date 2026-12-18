import { ApiProperty } from '@nestjs/swagger';
import { ConversationDto } from 'src/modules/conversation/dtos/conversation.dto';
import { WorkspaceMemberDto } from 'src/modules/workspace-member/dtos/workspace-member.dto';

export class ConversationMemberDto {
  @ApiProperty({ example: '0192f3a4-7c1e-7b2a-9d3e-5f6a7b8c9d0e' })
  id!: string;

  @ApiProperty({ example: 'member' })
  role!: string;

  @ApiProperty({ example: '2026-12-12T08:00:00.000Z' })
  joinedAt!: Date;

  @ApiProperty({ example: '2026-12-12T08:00:00.000Z' })
  updatedAt!: Date;

  @ApiProperty({ type: () => ConversationDto })
  conversation?: ConversationDto;

  @ApiProperty({ type: () => WorkspaceMemberDto })
  member?: WorkspaceMemberDto;
}
