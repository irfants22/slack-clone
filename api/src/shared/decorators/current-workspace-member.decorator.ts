import { createParamDecorator, ExecutionContext } from '@nestjs/common';

export const CurrentWorkspaceMember = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext) => {
    const req = ctx.switchToHttp().getRequest();
    return req.workspaceMember;
  },
);
