import { PureAbility } from '@casl/ability';
import { PrismaQuery } from '@casl/prisma';
import { Action } from './action.type';
import { PrismaSubject } from './subject.type';

export type AppAbility = PureAbility<
  [Action, 'all' | PrismaSubject],
  PrismaQuery
>;
