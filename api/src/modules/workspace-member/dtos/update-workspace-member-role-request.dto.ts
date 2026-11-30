import { ApiProperty } from '@nestjs/swagger';
import { IsEnum } from 'class-validator';

export enum ValidatedRole {
  ADMIN = 'admin',
  MEMBER = 'member',
}

export class UpdateWorkspaceMemberRoleRequest {
  @ApiProperty({ example: 'admin' })
  @IsEnum(ValidatedRole, { message: 'Role must be either admin or member' })
  role!: ValidatedRole;
}
