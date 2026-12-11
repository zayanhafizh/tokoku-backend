import { accessibleBy } from '@casl/prisma';
import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { getBookingEnabledStore } from '../booking/booking-feature.util';
import { ScopeGuardService } from '../casl/scope-guard.service';
import { UserPayload } from '../common/classes/user-payload.class';
import { PaginationService } from '../pagination/pagination.service';
import { PrismaService } from '../prisma/prisma.service';
import { CreateServiceProviderDto } from './dto/create-service-provider.dto';
import { FindManyServiceProviderDto } from './dto/find-many-service-provider.dto';
import { PaginateServiceProviderDto } from './dto/paginate-service-provider.dto';
import { UpdateServiceProviderDto } from './dto/update-service-provider.dto';
import { selectServiceProvider } from './service-provider.select';

@Injectable()
export class ServiceProviderService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly pagination: PaginationService,
    private readonly scopeGuard: ScopeGuardService,
  ) {}

  findAll(
    { ability }: UserPayload,
    findManyDto: FindManyServiceProviderDto,
    paginationDto: PaginateServiceProviderDto,
  ) {
    const where: Prisma.ServiceProviderWhereInput = {
      AND: [accessibleBy(ability).ServiceProvider, findManyDto],
    };

    return this.pagination.paginate(
      'ServiceProvider',
      selectServiceProvider,
      where,
      paginationDto,
    );
  }

  findOne({ ability }: UserPayload, id: string) {
    return this.prisma.serviceProvider.findFirstOrThrow({
      select: selectServiceProvider,
      where: { id, AND: [accessibleBy(ability).ServiceProvider] },
    });
  }

  async create(
    { ability }: UserPayload,
    { storeId, userId, email, ...createDto }: CreateServiceProviderDto,
  ) {
    this.scopeGuard.assertCanInStore(
      ability,
      'create',
      'ServiceProvider',
      storeId,
    );

    await getBookingEnabledStore(this.prisma, storeId);

    const user = await this.prisma.user.findFirst({
      select: { id: true },
      where: userId ? { id: userId } : { email },
    });

    if (!user)
      throw new NotFoundException(
        'User tidak ditemukan. Pastikan user sudah mendaftar.',
      );

    return this.prisma.serviceProvider.create({
      select: selectServiceProvider,
      data: { ...createDto, storeId, userId: user.id },
    });
  }

  async update(
    { ability }: UserPayload,
    id: string,
    updateDto: UpdateServiceProviderDto,
  ) {
    const resource = await this.prisma.serviceProvider.findFirst({
      select: { id: true },
      where: { id, AND: [accessibleBy(ability, 'update').ServiceProvider] },
    });

    if (!resource) throw new NotFoundException('Penyedia jasa tidak ditemukan');

    return this.prisma.serviceProvider.update({
      select: selectServiceProvider,
      data: updateDto,
      where: { id },
    });
  }

  async remove({ ability }: UserPayload, id: string) {
    const resource = await this.prisma.serviceProvider.findFirst({
      select: {
        ...selectServiceProvider,
        _count: { select: { listBookingResource: true } },
      },
      where: { id, AND: [accessibleBy(ability, 'delete').ServiceProvider] },
    });

    if (!resource) throw new NotFoundException('Penyedia jasa tidak ditemukan');

    if (resource._count.listBookingResource > 0)
      throw new BadRequestException(
        'Penyedia jasa masih terhubung ke resource booking. Nonaktifkan sebagai gantinya.',
      );

    await this.prisma.serviceProvider.delete({ where: { id } });

    return resource;
  }
}
