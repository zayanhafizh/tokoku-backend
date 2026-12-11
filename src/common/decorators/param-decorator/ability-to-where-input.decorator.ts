import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { Request } from '../../classes/request.class';
import { Action } from '../../../casl/types/action.type';
import { accessibleBy, WhereInput } from '@casl/prisma';
import { TCaslSubjectName } from '../set-metadata/rule.decorator';

/**
 * Param decorator for parsing casl ability to PrismaWhereInput.
 * If user don't have ability to access action and subject, this function
 * will throw `ForbiddenError` exception. Set `throwIfNotAccssible` to `false` if
 * you don't want throw exception, then function will return `undefined`
 *
 * @date 1/20/2024 - 11:03:43 PM
 */
export const AbilityToWhereInput = <M extends TCaslSubjectName>(
  action: Action,
  subject: M,
  throwIfNotAccessible = true,
): ParameterDecorator =>
  createParamDecorator(
    (data: unknown, ctx: ExecutionContext): WhereInput<M> | undefined => {
      const request: Request = ctx.switchToHttp().getRequest();

      try {
        return accessibleBy(request.user.ability, action)[subject];
      } catch (error) {
        if (throwIfNotAccessible) throw error;

        return undefined;
      }
    },
  )();
