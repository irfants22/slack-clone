import { ApiProperty } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

export class GetWorkspaceMembersQueryDto {
  @IsOptional()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MaxLength(50, {
    message: 'The maximum length for a search keyword is 50 characters',
  })
  search?: string;

  @ApiProperty({ example: 20 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1, { message: 'The minimum limit is 1' })
  @Max(100, { message: 'The maximum limit is 100' })
  limit?: number = 20;

  @IsOptional()
  @IsUUID()
  cursor?: string;
}
