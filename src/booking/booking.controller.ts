import { Body, Controller, Get, Patch, Post, Query } from '@nestjs/common';
import { UserPayload } from '../common/classes/user-payload.class';
import { Id } from '../common/decorators/param-decorator/id.decorator';
import { User } from '../common/decorators/param-decorator/user.decorator';
import { Rule } from '../common/decorators/set-metadata/rule.decorator';
import { BookingService } from './booking.service';
import { CreateBookingDto } from './dto/create-booking.dto';
import { FindManyBookingDto } from './dto/find-many-booking.dto';
import { PaginateBookingDto } from './dto/paginate-booking.dto';
import { UpdateBookingStatusDto } from './dto/update-booking-status.dto';
import { UpdateBookingDto } from './dto/update-booking.dto';

@Controller({
  version: ['1'],
  path: 'booking',
})
export class BookingController {
  constructor(private readonly bookingService: BookingService) {}

  @Get()
  @Rule('read', 'Booking')
  findAll(
    @User() user: UserPayload,
    @Query() findManyDto: FindManyBookingDto,
    @Query() paginationDto: PaginateBookingDto,
  ) {
    return this.bookingService.findAll(user, findManyDto, paginationDto);
  }

  @Get(':id')
  @Rule('read', 'Booking')
  findOne(@User() user: UserPayload, @Id() id: string) {
    return this.bookingService.findOne(user, id);
  }

  @Post()
  @Rule('create', 'Booking')
  create(@User() user: UserPayload, @Body() createDto: CreateBookingDto) {
    return this.bookingService.create(user, createDto);
  }

  @Patch(':id')
  @Rule('update', 'Booking')
  update(
    @User() user: UserPayload,
    @Id() id: string,
    @Body() updateDto: UpdateBookingDto,
  ) {
    return this.bookingService.update(user, id, updateDto);
  }

  @Patch(':id/status')
  @Rule('update', 'Booking')
  updateStatus(
    @User() user: UserPayload,
    @Id() id: string,
    @Body() updateStatusDto: UpdateBookingStatusDto,
  ) {
    return this.bookingService.updateStatus(user, id, updateStatusDto);
  }
}
