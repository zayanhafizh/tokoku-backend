import { accessibleBy } from '@casl/prisma';
import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma, RoleType } from '@prisma/client';
import { AuthContextService } from '../auth/auth-context.service';
import { UserPayload } from '../common/classes/user-payload.class';
import { PaginationService } from '../pagination/pagination.service';
import { PrismaService } from '../prisma/prisma.service';
import { OWNER_ROLE_NAME, ownerRolePermissions } from '../role/system-role';
import { selectBusiness } from './business.select';
import { CreateBusinessDto } from './dto/create-business.dto';
import { FindManyBusinessDto } from './dto/find-many-business.dto';
import { PaginateBusinessDto } from './dto/paginate-business.dto';
import { UpdateBusinessDto } from './dto/update-business.dto';

@Injectable()
export class BusinessService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly pagination: PaginationService,
    private readonly authContext: AuthContextService,
  ) {}

  findAll(
    { ability }: UserPayload,
    findManyDto: FindManyBusinessDto,
    paginationDto: PaginateBusinessDto,
  ) {
    const where: Prisma.BusinessWhereInput = {
      AND: [accessibleBy(ability).Business, findManyDto],
    };

    return this.pagination.paginate(
      'Business',
      selectBusiness,
      where,
      paginationDto,
    );
  }

  findOne({ ability }: UserPayload, id: string) {
    return this.prisma.business.findFirstOrThrow({
      select: selectBusiness,
      where: { id, AND: [accessibleBy(ability).Business] },
    });
  }

  async create(user: UserPayload, createDto: CreateBusinessDto) {
    const business = await this.prisma.business.create({
      select: selectBusiness,
      data: {
        ...createDto,
        ownerId: user.id,
        listRole: {
          create: {
            name: OWNER_ROLE_NAME,
            type: RoleType.OWNER,
            listPermission: { create: ownerRolePermissions },
          },
        },
      },
    });

    await this.authContext.invalidate([user.id]);

    return business;
  }

  async update(
    { ability }: UserPayload,
    id: string,
    updateDto: UpdateBusinessDto,
  ) {
    const resource = await this.prisma.business.findFirst({
      select: { id: true },
      where: { id, AND: [accessibleBy(ability, 'update').Business] },
    });

    if (!resource) throw new NotFoundException('Usaha tidak ditemukan');

    return this.prisma.business.update({
      select: selectBusiness,
      data: updateDto,
      where: { id },
    });
  }

  async remove(user: UserPayload, id: string) {
    const resource = await this.prisma.business.findFirst({
      select: {
        ...selectBusiness,
        _count: {
          select: {
            listStore: true,
            listProduct: true,
            listCustomer: true,
            listRole: { where: { type: { not: RoleType.OWNER } } },
          },
        },
      },
      where: { id, AND: [accessibleBy(user.ability, 'delete').Business] },
    });

    if (!resource) throw new NotFoundException('Usaha tidak ditemukan');

    if (resource.ownerId !== user.id && user.ability.cannot('manage', 'all'))
      throw new ForbiddenException('Hanya pemilik yang dapat menghapus usaha');

    const isUsed = Object.values(resource._count).some((count) => count > 0);

    if (isUsed)
      throw new BadRequestException(
        'Usaha masih memiliki cabang, produk, pelanggan, atau role dan tidak dapat dihapus',
      );

    await this.prisma.$transaction([
      this.prisma.category.deleteMany({ where: { businessId: id } }),
      this.prisma.role.deleteMany({
        where: { businessId: id, type: RoleType.OWNER },
      }),
      this.prisma.business.delete({ where: { id } }),
    ]);

    await this.authContext.invalidate([user.id, resource.ownerId]);

    return resource;
  }
}
