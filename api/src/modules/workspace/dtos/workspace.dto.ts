import { ApiProperty } from '@nestjs/swagger';

export class WorkspaceDto {
  @ApiProperty({ example: '0192f3a4-7c1e-7b2a-9d3e-5f6a7b8c9d0e' })
  id!: string;

  @ApiProperty({ example: 'My Workspace' })
  name!: string;

  @ApiProperty({ example: '0192f3a4-7c1e-7b2a-9d3e-5f6a7b8c9d0e' })
  ownerId!: string;

  @ApiProperty({ example: '2026-12-12T08:00:00.000Z' })
  createdAt!: Date;
}
