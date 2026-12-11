import { Request } from './../classes/request.class';
import {
  TCaslSubjectName,
  TRuleMetadata,
} from '../decorators/set-metadata/rule.decorator';

import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';

@Injectable()
export class RuleGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const rule = this.reflector.getAllAndOverride<
      TRuleMetadata<TCaslSubjectName>
    >('rule', [context.getHandler(), context.getClass()]);
    if (!rule) {
      return true;
    }
    const { action, subject, field } = rule;

    const {
      user: { ability },
    }: Request = context.switchToHttp().getRequest();

    return ability.can(action, subject, field);
  }
}
