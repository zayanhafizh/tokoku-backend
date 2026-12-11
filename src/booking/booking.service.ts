import { accessibleBy } from '@casl/prisma';
import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { BookingStatus, DepositStatus, Prisma } from '@prisma/client';
import { DateTime } from 'luxon';
import { ScopeGuardService } from '../casl/scope-guard.service';
import { UserPayload } from '../common/classes/user-payload.class';
import { PaginationService } from '../pagination/pagination.service';
import { PrismaService } from '../prisma/prisma.service';
import { getBookingEnabledStore } from './booking-feature.util';
import { selectBooking } from './booking.select';
import { CreateBookingDto } from './dto/create-booking.dto';
import { FindManyBookingDto } from './dto/find-many-booking.dto';
import { PaginateBookingDto } from './dto/paginate-booking.dto';
import { UpdateBookingStatusDto } from './dto/update-booking-status.dto';
import { UpdateBookingDto } from './dto/update-booking.dto';

const activeBookingStatuses: BookingStatus[] = [
  BookingStatus.PENDING,
  BookingStatus.CONFIRMED,
  BookingStatus.CHECKED_IN,
];

const reschedulableStatuses: BookingStatus[] = [
  BookingStatus.PENDING,
  BookingStatus.CONFIRMED,
];

const allowedStatusTransitions: Record<BookingStatus, BookingStatus[]> = {
  [BookingStatus.PENDING]: [BookingStatus.CONFIRMED, BookingStatus.CANCELLED],
  [BookingStatus.CONFIRMED]: [
    BookingStatus.CHECKED_IN,
    BookingStatus.CANCELLED,
    BookingStatus.NO_SHOW,
  ],
  [BookingStatus.CHECKED_IN]: [BookingStatus.COMPLETED],
  [BookingStatus.COMPLETED]: [],
  [BookingStatus.CANCELLED]: [],
  [BookingStatus.NO_SHOW]: [],
};

type BookingResourceForSlot = {
  id: string;
  capacity: number;
  provider: {
    isActive: boolean;
    listProviderSchedule: {
      dayOfWeek: number;
      startTime: string;
      endTime: string;
    }[];
  } | null;
};

@Injectable()
export class BookingService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly pagination: PaginationService,
    private readonly scopeGuard: ScopeGuardService,
    private readonly config: ConfigService,
  ) {}

  findAll(
    { ability }: UserPayload,
    findManyDto: FindManyBookingDto,
    paginationDto: PaginateBookingDto,
  ) {
    const where: Prisma.BookingWhereInput = {
      AND: [accessibleBy(ability).Booking, findManyDto],
    };

    return this.pagination.paginate(
      'Booking',
      selectBooking,
      where,
      paginationDto,
    );
  }

  findOne({ ability }: UserPayload, id: string) {
    return this.prisma.booking.findFirstOrThrow({
      select: selectBooking,
      where: { id, AND: [accessibleBy(ability).Booking] },
    });
  }

  private getResourceForSlot(
    tx: Prisma.TransactionClient,
    bookingResourceId: string,
    storeId: string,
  ) {
    return tx.bookingResource.findFirst({
      select: {
        id: true,
        capacity: true,
        isActive: true,
        durationOverride: true,
        product: { select: { durationMinutes: true } },
        provider: {
          select: {
            isActive: true,
            listProviderSchedule: {
              select: { dayOfWeek: true, startTime: true, endTime: true },
            },
          },
        },
      },
      where: { id: bookingResourceId, storeId },
    });
  }

  private ensureWithinProviderSchedule(
    provider: BookingResourceForSlot['provider'],
    startAt: Date,
    endAt: Date,
  ) {
    if (!provider) return;

    if (!provider.isActive)
      throw new BadRequestException('Penyedia jasa sedang tidak aktif');

    const zone = this.config.get<string>('app.timezone');
    const start = DateTime.fromJSDate(startAt).setZone(zone);
    const end = DateTime.fromJSDate(endAt).setZone(zone);

    if (!start.hasSame(end, 'day'))
      throw new BadRequestException(
        'Booking penyedia jasa harus selesai di hari yang sama',
      );

    // luxon: weekday 1 = Senin ... 7 = Minggu, sedangkan day_of_week 0 = Minggu
    const dayOfWeek = start.weekday % 7;
    const startTime = start.toFormat('HH:mm');
    const endTime = end.toFormat('HH:mm');

    const isCovered = provider.listProviderSchedule.some(
      (schedule) =>
        schedule.dayOfWeek === dayOfWeek &&
        schedule.startTime <= startTime &&
        schedule.endTime >= endTime,
    );

    if (!isCovered)
      throw new BadRequestException(
        'Waktu booking di luar jadwal penyedia jasa',
      );
  }

  private async ensureCapacity(
    tx: Prisma.TransactionClient,
    resource: BookingResourceForSlot,
    startAt: Date,
    endAt: Date,
    excludeId?: string,
  ) {
    const overlapping = await tx.booking.count({
      where: {
        bookingResourceId: resource.id,
        status: { in: activeBookingStatuses },
        startAt: { lt: endAt },
        endAt: { gt: startAt },
        ...(excludeId && { id: { not: excludeId } }),
      },
    });

    if (overlapping >= resource.capacity)
      throw new BadRequestException(
        'Slot pada waktu tersebut sudah penuh untuk resource ini',
      );
  }

  private resolveEndAt(
    startAt: Date,
    endAt: string | undefined,
    durationMinutes: number | null,
  ) {
    if (endAt) return new Date(endAt);

    if (!durationMinutes)
      throw new BadRequestException(
        'endAt wajib diisi karena resource/produk tidak memiliki durasi',
      );

    return DateTime.fromJSDate(startAt)
      .plus({ minutes: durationMinutes })
      .toJSDate();
  }

  async create(
    { id: userId, ability }: UserPayload,
    { endAt: rawEndAt, ...createDto }: CreateBookingDto,
  ) {
    this.scopeGuard.assertCanInStore(
      ability,
      'create',
      'Booking',
      createDto.storeId,
    );

    return this.prisma.$persistentTransaction(async (tx) => {
      const store = await getBookingEnabledStore(tx, createDto.storeId);

      if (!store.isActive) throw new BadRequestException('Cabang tidak aktif');

      const customer = await tx.customer.findFirst({
        select: { id: true },
        where: { id: createDto.customerId, businessId: store.businessId },
      });

      if (!customer)
        throw new BadRequestException(
          'Pelanggan tidak ditemukan pada usaha ini',
        );

      const resource = await this.getResourceForSlot(
        tx,
        createDto.bookingResourceId,
        createDto.storeId,
      );

      if (!resource || !resource.isActive)
        throw new BadRequestException(
          'Resource booking tidak ditemukan atau tidak aktif',
        );

      const startAt = new Date(createDto.startAt);
      const endAt = this.resolveEndAt(
        startAt,
        rawEndAt,
        resource.durationOverride ?? resource.product.durationMinutes,
      );

      if (endAt <= startAt)
        throw new BadRequestException('endAt harus setelah startAt');

      this.ensureWithinProviderSchedule(resource.provider, startAt, endAt);
      await this.ensureCapacity(tx, resource, startAt, endAt);

      const depositAmount = createDto.depositAmount ?? 0;

      return tx.booking.create({
        select: selectBooking,
        data: {
          ...createDto,
          startAt,
          endAt,
          createdById: userId,
          depositAmount,
          depositStatus:
            createDto.depositStatus ??
            (depositAmount > 0 ? DepositStatus.PENDING : DepositStatus.NONE),
        },
      });
    });
  }

  async update(
    { ability }: UserPayload,
    id: string,
    updateDto: UpdateBookingDto,
  ) {
    return this.prisma.$persistentTransaction(async (tx) => {
      const resource = await tx.booking.findFirst({
        select: {
          storeId: true,
          bookingResourceId: true,
          startAt: true,
          endAt: true,
          status: true,
        },
        where: { id, AND: [accessibleBy(ability, 'update').Booking] },
      });

      if (!resource) throw new NotFoundException('Booking tidak ditemukan');

      const isRescheduled = !!(updateDto.startAt || updateDto.endAt);

      if (isRescheduled) {
        if (!reschedulableStatuses.includes(resource.status))
          throw new BadRequestException(
            `Booking berstatus ${resource.status} tidak dapat dijadwalkan ulang`,
          );

        const startAt = updateDto.startAt
          ? new Date(updateDto.startAt)
          : resource.startAt;
        const endAt = updateDto.endAt
          ? new Date(updateDto.endAt)
          : resource.endAt;

        if (endAt <= startAt)
          throw new BadRequestException('endAt harus setelah startAt');

        const bookingResource = await this.getResourceForSlot(
          tx,
          resource.bookingResourceId,
          resource.storeId,
        );

        this.ensureWithinProviderSchedule(
          bookingResource.provider,
          startAt,
          endAt,
        );
        await this.ensureCapacity(tx, bookingResource, startAt, endAt, id);
      }

      return tx.booking.update({
        select: selectBooking,
        data: updateDto,
        where: { id },
      });
    });
  }

  async updateStatus(
    { ability }: UserPayload,
    id: string,
    { status }: UpdateBookingStatusDto,
  ) {
    const resource = await this.prisma.booking.findFirst({
      select: { status: true },
      where: { id, AND: [accessibleBy(ability, 'update').Booking] },
    });

    if (!resource) throw new NotFoundException('Booking tidak ditemukan');

    if (!allowedStatusTransitions[resource.status].includes(status))
      throw new BadRequestException(
        `Status booking tidak dapat diubah dari ${resource.status} ke ${status}`,
      );

    return this.prisma.booking.update({
      select: selectBooking,
      data: { status },
      where: { id },
    });
  }
}
