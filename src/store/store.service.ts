import { accessibleBy } from '@casl/prisma';
import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { AuthContextService } from '../auth/auth-context.service';
import { ScopeGuardService } from '../casl/scope-guard.service';
import { UserPayload } from '../common/classes/user-payload.class';
import { PaginationService } from '../pagination/pagination.service';
import { PrismaService } from '../prisma/prisma.service';
import { CreateStoreDto } from './dto/create-store.dto';
import { FindManyStoreDto } from './dto/find-many-store.dto';
import { PaginateStoreDto } from './dto/paginate-store.dto';
import { UpdateStoreDto } from './dto/update-store.dto';
import { selectStore } from './store.select';

@Injectable()
export class StoreService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly pagination: PaginationService,
    private readonly scopeGuard: ScopeGuardService,
    private readonly authContext: AuthContextService,
  ) {}

  findAll(
    { ability }: UserPayload,
    findManyDto: FindManyStoreDto,
    paginationDto: PaginateStoreDto,
  ) {
    const where: Prisma.StoreWhereInput = {
      AND: [accessibleBy(ability).Store, findManyDto],
    };

    return this.pagination.paginate('Store', selectStore, where, paginationDto);
  }

  findOne({ ability }: UserPayload, id: string) {
    return this.prisma.store.findFirstOrThrow({
      select: selectStore,
      where: { id, AND: [accessibleBy(ability).Store] },
    });
  }

  async create({ ability }: UserPayload, createDto: CreateStoreDto) {
    this.scopeGuard.assertCanInBusiness(
      ability,
      'create',
      'Store',
      createDto.businessId,
    );

    const business = await this.prisma.business.findUnique({
      select: { ownerId: true },
      where: { id: createDto.businessId },
    });

    if (!business) throw new NotFoundException('Usaha tidak ditemukan');

    const store = await this.prisma.store.create({
      select: selectStore,
      data: createDto,
    });

    await this.authContext.invalidate([business.ownerId]);

    return store;
  }

  async update(
    { ability }: UserPayload,
    id: string,
    updateDto: UpdateStoreDto,
  ) {
    const resource = await this.prisma.store.findFirst({
      select: { id: true, isActive: true },
      where: { id, AND: [accessibleBy(ability, 'update').Store] },
    });

    if (!resource) throw new NotFoundException('Cabang tidak ditemukan');

    const store = await this.prisma.store.update({
      select: selectStore,
      data: updateDto,
      where: { id },
    });

    if (
      updateDto.isActive !== undefined &&
      updateDto.isActive !== resource.isActive
    )
      await this.authContext.invalidateStoreMembers(id);

    return store;
  }

  async remove({ ability }: UserPayload, id: string) {
    const resource = await this.prisma.store.findFirst({
      select: {
        ...selectStore,
        _count: {
          select: {
            listStoreMember: true,
            listStock: true,
            listSale: true,
            listServiceProvider: true,
            listBookingResource: true,
            listBooking: true,
          },
        },
      },
      where: { id, AND: [accessibleBy(ability, 'delete').Store] },
    });

    if (!resource) throw new NotFoundException('Cabang tidak ditemukan');

    const isUsed = Object.values(resource._count).some((count) => count > 0);

    if (isUsed)
      throw new BadRequestException(
        'Cabang sudah memiliki data transaksi atau anggota. Nonaktifkan cabang sebagai gantinya.',
      );

    await this.authContext.invalidateStoreMembers(id);

    await this.prisma.store.delete({ where: { id } });

    return resource;
  }
}
