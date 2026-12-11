import { Request } from '../../classes/request.class';
import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { UserPayload } from '../../classes/user-payload.class';

export const User = createParamDecorator(
  (data: unknown, ctx: ExecutionContext): UserPayload => {
    const rawRequest: Request = ctx.switchToHttp().getRequest();
    return rawRequest.user;
  },
);
