import { IsEnum } from 'class-validator';

export enum ValidatedRole {
  ADMIN = 'admin',
  MEMBER = 'member',
}

export class UpdateWorkspaceMemberRoleRequest {
  @IsEnum(ValidatedRole, { message: 'Role must be either admin or member' })
  role!: ValidatedRole;
}
