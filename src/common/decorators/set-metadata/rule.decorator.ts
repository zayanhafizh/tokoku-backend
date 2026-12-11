import { SetMetadata } from '@nestjs/common';
import { Action } from '../../../casl/types/action.type';
import { PrismaSubject } from '../../../casl/types/subject.type';
import {
  FindUniqueWhereInput,
  SelectInputField,
} from '../../types/prisma-generic.type';

export type TCaslSubjectName = Extract<PrismaSubject, string>;

export type TRuleMetadata<M extends TCaslSubjectName> = {
  action: Action;
  subject: TCaslSubjectName;
  field?: SelectInputField<M>;
  subjectKey?: FindUniqueWhereInput<M>;
};

export function Rule<M extends TCaslSubjectName>(
  action: Action,
  subject: M,
): ReturnType<typeof SetMetadata>;

export function Rule<M extends TCaslSubjectName>(
  action: Action,
  subject: M,
  field: SelectInputField<M>,
): ReturnType<typeof SetMetadata>;

export function Rule<M extends TCaslSubjectName>(
  action: Action,
  subject: M,
  subjectKey: FindUniqueWhereInput<M>,
): ReturnType<typeof SetMetadata>;

export function Rule<M extends TCaslSubjectName>(
  action: Action,
  subject: M,
  field: SelectInputField<M>,
  subjectKey: FindUniqueWhereInput<M>,
): ReturnType<typeof SetMetadata>;

export function Rule<M extends TCaslSubjectName>(
  action: Action,
  subject: M,
  fieldOrSubjectKey?: SelectInputField<M> | FindUniqueWhereInput<M>,
  subjectKey?: FindUniqueWhereInput<M>,
): ReturnType<typeof SetMetadata> {
  const ruleMetadata: TRuleMetadata<M> = { action, subject };
  if (fieldOrSubjectKey) {
    if (typeof fieldOrSubjectKey === 'string') {
      ruleMetadata.field = fieldOrSubjectKey;
      if (subjectKey) ruleMetadata.subjectKey = subjectKey;
    } else {
      ruleMetadata.subjectKey = fieldOrSubjectKey;
    }
  }
  return SetMetadata('rule', ruleMetadata);
}
