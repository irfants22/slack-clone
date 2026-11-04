import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class SessionDto {
  @ApiProperty({ example: '0192f3a4-7c1e-7b2a-9d3e-5f6a7b8c9d0e' })
  id!: String;

  @ApiProperty({ example: '0192f3a4-7c1e-7b2a-9d3e-5f6a7b8c9d0e' })
  userId!: String;

  @ApiProperty({ example: '2026-12-12T08:00:00.000Z' })
  expiresAt!: Date;

  @ApiPropertyOptional({
    type: String,
    format: 'date-time',
    nullable: true,
    example: '2026-12-12T08:00:00.000Z',
  })
  revokedAt?: Date | null;

  @ApiProperty({ example: '2026-12-12T08:00:00.000Z' })
  createdAt!: Date;
}

export class SessionListDto extends SessionDto {
  @ApiProperty({ example: true })
  isCurrent!: boolean;
}
