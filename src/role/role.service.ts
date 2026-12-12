import { accessibleBy } from '@casl/prisma';
import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma, RoleType } from '@prisma/client';
import { AuthContextService } from '../auth/auth-context.service';
import { ScopeGuardService } from '../casl/scope-guard.service';
import { UserPayload } from '../common/classes/user-payload.class';
import { PaginationService } from '../pagination/pagination.service';
import { PrismaService } from '../prisma/prisma.service';
import { CreateRoleDto } from './dto/create-role.dto';
import { FindManyRoleDto } from './dto/find-many-role.dto';
import { PaginateRoleDto } from './dto/paginate-role.dto';
import { UpdateRoleDto } from './dto/update-role.dto';
import { selectRole } from './role.select';

export function assertCustomRole(type: RoleType) {
  if (type !== RoleType.CUSTOM)
    throw new BadRequestException(
      'Peran sistem dikelola otomatis dan tidak dapat diubah',
    );
}

@Injectable()
export class RoleService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly pagination: PaginationService,
    private readonly scopeGuard: ScopeGuardService,
    private readonly authContext: AuthContextService,
  ) {}

  findAll(
    { ability }: UserPayload,
    { search, ...findManyDto }: FindManyRoleDto,
    paginationDto: PaginateRoleDto,
  ) {
    const where: Prisma.RoleWhereInput = {
      AND: [accessibleBy(ability).Role, findManyDto],
    };

    if (search)
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { business: { name: { contains: search, mode: 'insensitive' } } },
      ];

    return this.pagination.paginate('Role', selectRole, where, paginationDto);
  }

  findOne({ ability }: UserPayload, id: string) {
    return this.prisma.role.findFirstOrThrow({
      select: selectRole,
      where: { id, AND: [accessibleBy(ability).Role] },
    });
  }

  async create(
    { ability }: UserPayload,
    { permissions = [], ...createDto }: CreateRoleDto,
  ) {
    this.scopeGuard.assertCanInBusiness(
      ability,
      'create',
      'Role',
      createDto.businessId,
    );

    if (permissions.length > 0)
      this.scopeGuard.assertCanInBusiness(
        ability,
        'create',
        'Permission',
        createDto.businessId,
      );

    const uniquePermissions = [
      ...new Map(
        permissions.map((permission) => [
          `${permission.resource}:${permission.action}`,
          permission,
        ]),
      ).values(),
    ];

    return this.prisma.role.create({
      select: selectRole,
      data: {
        ...createDto,
        listPermission: { create: uniquePermissions },
      },
    });
  }

  async update({ ability }: UserPayload, id: string, updateDto: UpdateRoleDto) {
    const resource = await this.prisma.role.findFirst({
      select: { id: true, type: true },
      where: { id, AND: [accessibleBy(ability, 'update').Role] },
    });

    if (!resource) throw new NotFoundException('Role tidak ditemukan');

    assertCustomRole(resource.type);

    return this.prisma.role.update({
      select: selectRole,
      data: updateDto,
      where: { id },
    });
  }

  async remove({ ability }: UserPayload, id: string) {
    const resource = await this.prisma.role.findFirst({
      select: selectRole,
      where: { id, AND: [accessibleBy(ability, 'delete').Role] },
    });

    if (!resource) throw new NotFoundException('Role tidak ditemukan');

    assertCustomRole(resource.type);

    if (resource._count.listStoreMember > 0)
      throw new BadRequestException(
        'Role masih dipakai oleh anggota cabang dan tidak dapat dihapus',
      );

    await this.prisma.role.delete({ where: { id } });

    await this.authContext.invalidateRoleMembers(id);

    return resource;
  }
}
