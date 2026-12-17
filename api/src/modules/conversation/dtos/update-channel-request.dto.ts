import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsBoolean, IsOptional, MinLength } from 'class-validator';

const trim = ({ value }) => (typeof value === 'string' ? value.trim() : value);

export class UpdateChannelRequestDto {
  @ApiProperty({ example: 'My Finance' })
  @IsOptional()
  @MinLength(3, { message: 'Name must be at least 3 characters' })
  @Transform(trim)
  name?: string;

  @ApiProperty({ example: 'Economics' })
  @IsOptional()
  @MinLength(3, { message: 'Topic must be at least 3 characters' })
  @Transform(trim)
  topic?: string;

  @ApiProperty({ example: 'Talking about finances' })
  @IsOptional()
  @MinLength(3, { message: 'Description must be at least 3 characters' })
  @Transform(trim)
  description?: string;

  @ApiProperty({ example: false })
  @IsOptional()
  @Transform(({ value }) =>
    value === 'true' ? true : value === 'false' ? false : value,
  )
  @IsBoolean()
  isPrivate?: boolean;
}
