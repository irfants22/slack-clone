import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import {
  ConversationRole,
  ConversationType,
} from 'src/generated/prisma/client';
import { PrismaService } from 'src/infrastructure/prisma/prisma.service';
import { CONVERSATION_TYPES_KEY } from '../decorators/conversation-types.decorator';
import { ALLOW_NON_MEMBER_KEY } from '../decorators/allow-non-member.decorator';
import { CONVERSATION_ROLES_KEY } from '../decorators/conversation-roles.decorator';
import { WORKSPACE_ADMIN_OVERRIDE_KEY } from '../decorators/workspace-admin-override.decorator';

@Injectable()
export class ConversationAccessGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    private prismaService: PrismaService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest();
    const workspaceMember = req.workspaceMember;
    const conversationId = req.params.conversationId as string;

    const conversation = await this.prismaService.conversation.findFirst({
      where: { id: conversationId, workspaceId: workspaceMember.workspaceId },
      include: {
        members: { where: { memberId: workspaceMember.id }, take: 1 },
      },
    });

    if (!conversation) throw new NotFoundException('Conversation not found');

    const membership = conversation.members[0] ?? null;

    const read = <T>(key: string) =>
      this.reflector.getAllAndOverride<T>(key, [
        context.getHandler(),
        context.getClass(),
      ]);

    const allowedTypes = read<ConversationType[]>(CONVERSATION_TYPES_KEY);
    if (allowedTypes?.length && !allowedTypes.includes(conversation.type)) {
      throw new NotFoundException('Conversation not found');
    }

    const isPublicChannel =
      conversation.type === 'channel' && !conversation.isPrivate;
    const allowNonMember = read<boolean>(ALLOW_NON_MEMBER_KEY);

    const workspaceAdminOverride =
      read<boolean>(WORKSPACE_ADMIN_OVERRIDE_KEY) === true &&
      isPublicChannel &&
      (workspaceMember.role === 'owner' || workspaceMember.role === 'admin');

    if (
      !membership &&
      !workspaceAdminOverride &&
      !(allowNonMember && isPublicChannel)
    ) {
      throw new NotFoundException('Conversation not found');
    }

    const allowedRoles = read<ConversationRole[]>(CONVERSATION_ROLES_KEY);
    if (
      allowedRoles?.length &&
      !workspaceAdminOverride &&
      (!membership || !allowedRoles.includes(membership.role))
    ) {
      throw new ForbiddenException(
        'You do not have permission to perform this action',
      );
    }

    req.conversation = conversation;
    req.conversationMember = membership;
    return true;
  }
}
