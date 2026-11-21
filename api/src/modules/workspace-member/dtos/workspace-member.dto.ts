import { ApiProperty } from '@nestjs/swagger';
import { UserDto } from 'src/modules/user/dtos/user.dto';

export class WorkspaceMemberDto {
  @ApiProperty({ example: '0192f3a4-7c1e-7b2a-9d3e-5f6a7b8c9d0e' })
  id!: String;

  @ApiProperty({ example: '0192f3a4-7c1e-7b2a-9d3e-5f6a7b8c9d0e' })
  workspaceId!: string;

  @ApiProperty({ example: 'user-jhondoe' })
  username?: string | null;

  @ApiProperty({ example: 'https://www.avatar-url.com/' })
  avatarUrl?: string | null;

  @ApiProperty({ example: 'member' })
  role!: string;

  @ApiProperty({ type: () => UserDto })
  user!: UserDto;

  @ApiProperty({ example: '2026-12-12T08:00:00.000Z' })
  joinedAt!: Date;

  @ApiProperty({ example: '2026-12-12T08:00:00.000Z' })
  updatedAt!: Date;
}
