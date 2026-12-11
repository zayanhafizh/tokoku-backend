import { Module } from '@nestjs/common';
import { StoreMemberController } from './store-member.controller';
import { StoreMemberService } from './store-member.service';

@Module({
  controllers: [StoreMemberController],
  providers: [StoreMemberService],
})
export class StoreMemberModule {}
