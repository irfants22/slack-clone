import { createParamDecorator, ExecutionContext } from '@nestjs/common';

export const CurrentConversationMember = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext) => {
    const req = ctx.switchToHttp().getRequest();
    return req.conversationMember;
  },
);
