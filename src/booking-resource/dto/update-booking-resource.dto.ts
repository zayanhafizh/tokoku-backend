import { OmitType, PartialType } from '@nestjs/mapped-types';
import { CreateBookingResourceDto } from './create-booking-resource.dto';

export class UpdateBookingResourceDto extends PartialType(
  OmitType(CreateBookingResourceDto, ['storeId'] as const),
) {}
