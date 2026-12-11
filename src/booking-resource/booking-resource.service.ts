import { accessibleBy } from '@casl/prisma';
import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { BookingResourceType, Prisma, ProductType } from '@prisma/client';
import { getBookingEnabledStore } from '../booking/booking-feature.util';
import { ScopeGuardService } from '../casl/scope-guard.service';
import { UserPayload } from '../common/classes/user-payload.class';
import { PaginationService } from '../pagination/pagination.service';
import { PrismaService } from '../prisma/prisma.service';
import { selectBookingResource } from './booking-resource.select';
import { CreateBookingResourceDto } from './dto/create-booking-resource.dto';
import { FindManyBookingResourceDto } from './dto/find-many-booking-resource.dto';
import { PaginateBookingResourceDto } from './dto/paginate-booking-resource.dto';
import { UpdateBookingResourceDto } from './dto/update-booking-resource.dto';

type ResourceRelations = {
  storeId: string;
  businessId: string;
  productId: string;
  providerId?: string | null;
  type: BookingResourceType;
};

@Injectable()
export class BookingResourceService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly pagination: PaginationService,
    private readonly scopeGuard: ScopeGuardService,
  ) {}

  findAll(
    { ability }: UserPayload,
    findManyDto: FindManyBookingResourceDto,
    paginationDto: PaginateBookingResourceDto,
  ) {
    const where: Prisma.BookingResourceWhereInput = {
      AND: [accessibleBy(ability).BookingResource, findManyDto],
    };

    return this.pagination.paginate(
      'BookingResource',
      selectBookingResource,
      where,
      paginationDto,
    );
  }

  findOne({ ability }: UserPayload, id: string) {
    return this.prisma.bookingResource.findFirstOrThrow({
      select: selectBookingResource,
      where: { id, AND: [accessibleBy(ability).BookingResource] },
    });
  }

  private async ensureValidRelations({
    storeId,
    businessId,
    productId,
    providerId,
    type,
  }: ResourceRelations) {
    const product = await this.prisma.product.findFirst({
      select: { type: true },
      where: { id: productId, businessId, deletedAt: null },
    });

    if (!product)
      throw new BadRequestException('Produk tidak ditemukan pada usaha ini');

    if (product.type === ProductType.GOODS)
      throw new BadRequestException(
        'Resource booking harus terhubung ke produk SERVICE atau RENTAL',
      );

    if (type === BookingResourceType.PERSON && !providerId)
      throw new BadRequestException(
        'Resource bertipe PERSON wajib memiliki penyedia jasa',
      );

    if (!providerId) return;

    const provider = await this.prisma.serviceProvider.findFirst({
      select: { id: true },
      where: { id: providerId, storeId },
    });

    if (!provider)
      throw new BadRequestException(
        'Penyedia jasa tidak ditemukan pada cabang ini',
      );
  }

  async create({ ability }: UserPayload, createDto: CreateBookingResourceDto) {
    this.scopeGuard.assertCanInStore(
      ability,
      'create',
      'BookingResource',
      createDto.storeId,
    );

    const store = await getBookingEnabledStore(this.prisma, createDto.storeId);

    await this.ensureValidRelations({
      ...createDto,
      businessId: store.businessId,
    });

    return this.prisma.bookingResource.create({
      select: selectBookingResource,
      data: createDto,
    });
  }

  async update(
    { ability }: UserPayload,
    id: string,
    updateDto: UpdateBookingResourceDto,
  ) {
    const resource = await this.prisma.bookingResource.findFirst({
      select: {
        storeId: true,
        productId: true,
        providerId: true,
        type: true,
        store: { select: { businessId: true } },
      },
      where: { id, AND: [accessibleBy(ability, 'update').BookingResource] },
    });

    if (!resource)
      throw new NotFoundException('Resource booking tidak ditemukan');

    await this.ensureValidRelations({
      storeId: resource.storeId,
      businessId: resource.store.businessId,
      productId: updateDto.productId ?? resource.productId,
      providerId:
        updateDto.providerId !== undefined
          ? updateDto.providerId
          : resource.providerId,
      type: updateDto.type ?? resource.type,
    });

    return this.prisma.bookingResource.update({
      select: selectBookingResource,
      data: updateDto,
      where: { id },
    });
  }

  async remove({ ability }: UserPayload, id: string) {
    const resource = await this.prisma.bookingResource.findFirst({
      select: {
        ...selectBookingResource,
        _count: { select: { listBooking: true } },
      },
      where: { id, AND: [accessibleBy(ability, 'delete').BookingResource] },
    });

    if (!resource)
      throw new NotFoundException('Resource booking tidak ditemukan');

    if (resource._count.listBooking > 0)
      throw new BadRequestException(
        'Resource sudah memiliki booking. Nonaktifkan sebagai gantinya.',
      );

    await this.prisma.bookingResource.delete({ where: { id } });

    return resource;
  }
}
