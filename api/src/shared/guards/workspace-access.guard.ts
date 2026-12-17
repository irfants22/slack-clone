import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { WorkspaceRole } from 'src/generated/prisma/client';
import { PrismaService } from 'src/infrastructure/prisma/prisma.service';
import { WORKSPACE_ROLES_KEY } from '../decorators/workspace-roles.decorator';
import { ACTIVE_MEMBER } from '../constants/member.constant';

@Injectable()
export class WorkspaceAccessGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    private prismaService: PrismaService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest();
    const userId = req.user?.userId;
    const workspaceId = req.params.workspaceId as string;

    if (!userId || !workspaceId) {
      throw new ForbiddenException('Missing user or workspace context');
    }

    const member = await this.prismaService.workspaceMember.findFirst({
      where: { workspaceId, userId, ...ACTIVE_MEMBER },
    });

    if (!member) {
      throw new NotFoundException(
        'Workspace not found, or the user is not a member of the workspace',
      );
    }

    const allowedRoles = this.reflector.getAllAndOverride<WorkspaceRole[]>(
      WORKSPACE_ROLES_KEY,
      [context.getHandler(), context.getClass()],
    );

    if (allowedRoles?.length && !allowedRoles.includes(member.role)) {
      throw new ForbiddenException(
        'You do not have permission to perform this action in this workspace',
      );
    }

    req.workspaceMember = member;
    return true;
  }
}
