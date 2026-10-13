import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class RegisterResponseDto {
  @ApiProperty({ example: '0192f3a4-7c1e-7b2a-9d3e-5f6a7b8c9d0e' })
  id!: string;

  @ApiProperty({ example: 'Jhon Doe' })
  name!: string;

  @ApiProperty({ example: 'jhondoe@mail.com', format: 'email' })
  email!: string;

  @ApiPropertyOptional({ type: String, nullable: true, example: 'offline' })
  status?: string | null;

  @ApiPropertyOptional({
    type: String,
    format: 'date-time',
    nullable: true,
    example: '2026-12-12T08:00:00.000Z',
  })
  lastActiveAt?: Date | null;

  @ApiProperty({ example: '2026-12-12T08:00:00.000Z' })
  createdAt!: Date;

  @ApiProperty({ example: '2026-12-12T08:00:00.000Z' })
  updatedAt!: Date;
}
