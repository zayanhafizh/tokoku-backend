import { accessibleBy } from '@casl/prisma';
import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { ScopeGuardService } from '../casl/scope-guard.service';
import { UserPayload } from '../common/classes/user-payload.class';
import { PaginationService } from '../pagination/pagination.service';
import { PrismaService } from '../prisma/prisma.service';
import { selectCustomer } from './customer.select';
import { CreateCustomerDto } from './dto/create-customer.dto';
import { FindManyCustomerDto } from './dto/find-many-customer.dto';
import { PaginateCustomerDto } from './dto/paginate-customer.dto';
import { UpdateCustomerDto } from './dto/update-customer.dto';

@Injectable()
export class CustomerService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly pagination: PaginationService,
    private readonly scopeGuard: ScopeGuardService,
  ) {}

  findAll(
    { ability }: UserPayload,
    findManyDto: FindManyCustomerDto,
    paginationDto: PaginateCustomerDto,
  ) {
    const where: Prisma.CustomerWhereInput = {
      AND: [accessibleBy(ability).Customer, findManyDto],
    };

    return this.pagination.paginate(
      'Customer',
      selectCustomer,
      where,
      paginationDto,
    );
  }

  findOne({ ability }: UserPayload, id: string) {
    return this.prisma.customer.findFirstOrThrow({
      select: selectCustomer,
      where: { id, AND: [accessibleBy(ability).Customer] },
    });
  }

  create({ ability }: UserPayload, createDto: CreateCustomerDto) {
    this.scopeGuard.assertCanInBusiness(
      ability,
      'create',
      'Customer',
      createDto.businessId,
    );

    return this.prisma.customer.create({
      select: selectCustomer,
      data: createDto,
    });
  }

  async update(
    { ability }: UserPayload,
    id: string,
    updateDto: UpdateCustomerDto,
  ) {
    const resource = await this.prisma.customer.findFirst({
      select: { id: true },
      where: { id, AND: [accessibleBy(ability, 'update').Customer] },
    });

    if (!resource) throw new NotFoundException('Pelanggan tidak ditemukan');

    return this.prisma.customer.update({
      select: selectCustomer,
      data: updateDto,
      where: { id },
    });
  }

  async remove({ ability }: UserPayload, id: string) {
    const resource = await this.prisma.customer.findFirst({
      select: selectCustomer,
      where: { id, AND: [accessibleBy(ability, 'delete').Customer] },
    });

    if (!resource) throw new NotFoundException('Pelanggan tidak ditemukan');

    if (resource._count.listSale > 0 || resource._count.listBooking > 0)
      throw new BadRequestException(
        'Pelanggan sudah memiliki transaksi atau booking dan tidak dapat dihapus',
      );

    await this.prisma.customer.delete({ where: { id } });

    return resource;
  }
}
