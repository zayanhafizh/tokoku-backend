import { Global, Module } from '@nestjs/common';
import { CaslAbilityFactory } from './casl-ability.factory';
import { ScopeGuardService } from './scope-guard.service';

@Global()
@Module({
  providers: [CaslAbilityFactory, ScopeGuardService],
  exports: [CaslAbilityFactory, ScopeGuardService],
})
export class CaslModule {}
