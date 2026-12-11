import { UserPayload } from '../../src/common/classes/user-payload.class';
import { AppAbility } from './../../src/casl/types/ability.type';

declare module 'express-serve-static-core' {
  interface Request {
    user?: UserPayload;
    ability?: AppAbility;
  }
}
