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
import { CreateServiceProviderDto } from './dto/create-service-provider.dto';
import { FindManyServiceProviderDto } from './dto/find-many-service-provider.dto';
import { PaginateServiceProviderDto } from './dto/paginate-service-provider.dto';
import { UpdateServiceProviderDto } from './dto/update-service-provider.dto';
import { ServiceProviderService } from './service-provider.service';

@Controller({
  version: ['1'],
  path: 'service-provider',
})
export class ServiceProviderController {
  constructor(
    private readonly serviceProviderService: ServiceProviderService,
  ) {}

  @Get()
  @Rule('read', 'ServiceProvider')
  findAll(
    @User() user: UserPayload,
    @Query() findManyDto: FindManyServiceProviderDto,
    @Query() paginationDto: PaginateServiceProviderDto,
  ) {
    return this.serviceProviderService.findAll(
      user,
      findManyDto,
      paginationDto,
    );
  }

  @Get(':id')
  @Rule('read', 'ServiceProvider')
  findOne(@User() user: UserPayload, @Id() id: string) {
    return this.serviceProviderService.findOne(user, id);
  }

  @Post()
  @Rule('create', 'ServiceProvider')
  create(
    @User() user: UserPayload,
    @Body() createDto: CreateServiceProviderDto,
  ) {
    return this.serviceProviderService.create(user, createDto);
  }

  @Patch(':id')
  @Rule('update', 'ServiceProvider')
  update(
    @User() user: UserPayload,
    @Id() id: string,
    @Body() updateDto: UpdateServiceProviderDto,
  ) {
    return this.serviceProviderService.update(user, id, updateDto);
  }

  @Delete(':id')
  @Rule('delete', 'ServiceProvider')
  remove(@User() user: UserPayload, @Id() id: string) {
    return this.serviceProviderService.remove(user, id);
  }
}
