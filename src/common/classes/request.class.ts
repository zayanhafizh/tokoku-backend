import { IncomingMessage } from 'http';
import { AppAbility } from '../../casl/types/ability.type';
import { UserPayload } from './user-payload.class';

export class Request extends IncomingMessage {
  user: UserPayload;
  ability: AppAbility;
}
