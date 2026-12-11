import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { AppAbility } from '../../../casl/types/ability.type';
import { Request } from '../../classes/request.class';

export const Ability = createParamDecorator(
  (data: unknown, ctx: ExecutionContext): AppAbility => {
    const request: Request = ctx.switchToHttp().getRequest();
    return request.user.ability;
  },
);
