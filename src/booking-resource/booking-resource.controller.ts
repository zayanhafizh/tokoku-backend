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
import { CreateBookingResourceDto } from './dto/create-booking-resource.dto';
import { FindManyBookingResourceDto } from './dto/find-many-booking-resource.dto';
import { PaginateBookingResourceDto } from './dto/paginate-booking-resource.dto';
import { UpdateBookingResourceDto } from './dto/update-booking-resource.dto';
import { BookingResourceService } from './booking-resource.service';

@Controller({
  version: ['1'],
  path: 'booking-resource',
})
export class BookingResourceController {
  constructor(
    private readonly bookingResourceService: BookingResourceService,
  ) {}

  @Get()
  @Rule('read', 'BookingResource')
  findAll(
    @User() user: UserPayload,
    @Query() findManyDto: FindManyBookingResourceDto,
    @Query() paginationDto: PaginateBookingResourceDto,
  ) {
    return this.bookingResourceService.findAll(
      user,
      findManyDto,
      paginationDto,
    );
  }

  @Get(':id')
  @Rule('read', 'BookingResource')
  findOne(@User() user: UserPayload, @Id() id: string) {
    return this.bookingResourceService.findOne(user, id);
  }

  @Post()
  @Rule('create', 'BookingResource')
  create(
    @User() user: UserPayload,
    @Body() createDto: CreateBookingResourceDto,
  ) {
    return this.bookingResourceService.create(user, createDto);
  }

  @Patch(':id')
  @Rule('update', 'BookingResource')
  update(
    @User() user: UserPayload,
    @Id() id: string,
    @Body() updateDto: UpdateBookingResourceDto,
  ) {
    return this.bookingResourceService.update(user, id, updateDto);
  }

  @Delete(':id')
  @Rule('delete', 'BookingResource')
  remove(@User() user: UserPayload, @Id() id: string) {
    return this.bookingResourceService.remove(user, id);
  }
}
