import { Optional } from '@nestjs/common';
import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, MinLength } from 'class-validator';

export class UpdateWorkspaceRequestDto {
  @ApiProperty({ example: 'New Workspace Name' })
  @IsOptional()
  @MinLength(3, { message: 'Name must be at least 3 characters' })
  name?: string;
}
