import { Allow, IsUUID } from 'class-validator';
import { AppAbility } from '../../casl/types/ability.type';

export class UserPayload {
  @IsUUID('all', {
    message: 'UUID tidak valid',
  })
  id?: string;

  @Allow()
  name?: string;

  @Allow()
  email?: string;

  @Allow()
  ability?: AppAbility;
}
