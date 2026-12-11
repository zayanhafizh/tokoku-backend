import { subject as asSubject } from '@casl/ability';
import { ForbiddenException, Injectable } from '@nestjs/common';
import {
  buildBusinessScopeProbe,
  buildStoreScopeProbe,
  BusinessScopedSubject,
  StoreChildSubject,
  StoreScopedSubject,
} from './scope/scope-conditions';
import { AppAbility } from './types/ability.type';
import { Action } from './types/action.type';

@Injectable()
export class ScopeGuardService {
  assertCanInStore(
    ability: AppAbility,
    action: Action,
    subject: StoreScopedSubject | StoreChildSubject,
    storeId: string,
  ) {
    const probe = asSubject(subject, buildStoreScopeProbe(subject, storeId));

    if (!ability.can(action, probe as any))
      throw new ForbiddenException(
        `Tidak diizinkan melakukan ${action} ${subject} pada cabang ini.`,
      );
  }

  assertCanInBusiness(
    ability: AppAbility,
    action: Action,
    subject: BusinessScopedSubject | 'Store' | 'Permission',
    businessId: string,
  ) {
    const probe = asSubject(
      subject,
      buildBusinessScopeProbe(subject, businessId),
    );

    if (!ability.can(action, probe as any))
      throw new ForbiddenException(
        `Tidak diizinkan melakukan ${action} ${subject} pada usaha ini.`,
      );
  }
}
