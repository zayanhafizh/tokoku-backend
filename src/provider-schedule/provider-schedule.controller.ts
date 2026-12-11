import {
  Body,
  Controller,
  Delete,
  Get,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { UserPayload } from '../common/classes/user-payload.class';
import { Id } from '../common/decorators/param-decorator/id.decorator';
import { User } from '../common/decorators/param-decorator/user.decorator';
import { Rule } from '../common/decorators/set-metadata/rule.decorator';
import { CreateProviderScheduleDto } from './dto/create-provider-schedule.dto';
import { FindManyProviderScheduleDto } from './dto/find-many-provider-schedule.dto';
import { PaginateProviderScheduleDto } from './dto/paginate-provider-schedule.dto';
import { UpdateProviderScheduleDto } from './dto/update-provider-schedule.dto';
import { ProviderScheduleService } from './provider-schedule.service';

@Controller({
  version: ['1'],
  path: 'provider-schedule',
})
export class ProviderScheduleController {
  constructor(
    private readonly providerScheduleService: ProviderScheduleService,
  ) {}

  @Get()
  @Rule('read', 'ProviderSchedule')
  findAll(
    @User() user: UserPayload,
    @Query() findManyDto: FindManyProviderScheduleDto,
    @Query() paginationDto: PaginateProviderScheduleDto,
  ) {
    return this.providerScheduleService.findAll(
      user,
      findManyDto,
      paginationDto,
    );
  }

  @Get(':id')
  @Rule('read', 'ProviderSchedule')
  findOne(@User() user: UserPayload, @Id() id: string) {
    return this.providerScheduleService.findOne(user, id);
  }

  @Post()
  @Rule('create', 'ProviderSchedule')
  create(
    @User() user: UserPayload,
    @Body() createDto: CreateProviderScheduleDto,
  ) {
    return this.providerScheduleService.create(user, createDto);
  }

  @Patch(':id')
  @Rule('update', 'ProviderSchedule')
  update(
    @User() user: UserPayload,
    @Id() id: string,
    @Body() updateDto: UpdateProviderScheduleDto,
  ) {
    return this.providerScheduleService.update(user, id, updateDto);
  }

  @Delete(':id')
  @Rule('delete', 'ProviderSchedule')
  remove(@User() user: UserPayload, @Id() id: string) {
    return this.providerScheduleService.remove(user, id);
  }
}
