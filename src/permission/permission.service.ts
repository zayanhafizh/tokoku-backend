import { accessibleBy } from '@casl/prisma';
import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { AuthContextService } from '../auth/auth-context.service';
import { ScopeGuardService } from '../casl/scope-guard.service';
import { UserPayload } from '../common/classes/user-payload.class';
import { PaginationService } from '../pagination/pagination.service';
import { PrismaService } from '../prisma/prisma.service';
import { assertCustomRole } from '../role/role.service';
import { CreatePermissionDto } from './dto/create-permission.dto';
import { FindManyPermissionDto } from './dto/find-many-permission.dto';
import { PaginatePermissionDto } from './dto/paginate-permission.dto';
import { UpdatePermissionDto } from './dto/update-permission.dto';
import { selectPermission } from './permission.select';

@Injectable()
export class PermissionService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly pagination: PaginationService,
    private readonly scopeGuard: ScopeGuardService,
    private readonly authContext: AuthContextService,
  ) {}

  findAll(
    { ability }: UserPayload,
    findManyDto: FindManyPermissionDto,
    paginationDto: PaginatePermissionDto,
  ) {
    const where: Prisma.PermissionWhereInput = {
      AND: [accessibleBy(ability).Permission, findManyDto],
    };

    return this.pagination.paginate(
      'Permission',
      selectPermission,
      where,
      paginationDto,
    );
  }

  findOne({ ability }: UserPayload, id: string) {
    return this.prisma.permission.findFirstOrThrow({
      select: selectPermission,
      where: { id, AND: [accessibleBy(ability).Permission] },
    });
  }

  async create({ ability }: UserPayload, createDto: CreatePermissionDto) {
    const role = await this.prisma.role.findUnique({
      select: { businessId: true, type: true },
      where: { id: createDto.roleId },
    });

    if (!role) throw new NotFoundException('Role tidak ditemukan');

    assertCustomRole(role.type);

    if (!role.businessId) throw new NotFoundException('Role tidak ditemukan');

    this.scopeGuard.assertCanInBusiness(
      ability,
      'create',
      'Permission',
      role.businessId,
    );

    const permission = await this.prisma.permission.create({
      select: selectPermission,
      data: createDto,
    });

    await this.authContext.invalidateRoleMembers(createDto.roleId);

    return permission;
  }

  async update(
    { ability }: UserPayload,
    id: string,
    updateDto: UpdatePermissionDto,
  ) {
    const resource = await this.prisma.permission.findFirst({
      select: { id: true, roleId: true, role: { select: { type: true } } },
      where: { id, AND: [accessibleBy(ability, 'update').Permission] },
    });

    if (!resource) throw new NotFoundException('Permission tidak ditemukan');

    assertCustomRole(resource.role.type);

    const permission = await this.prisma.permission.update({
      select: selectPermission,
      data: updateDto,
      where: { id },
    });

    await this.authContext.invalidateRoleMembers(resource.roleId);

    return permission;
  }

  async remove({ ability }: UserPayload, id: string) {
    const resource = await this.prisma.permission.findFirst({
      select: selectPermission,
      where: { id, AND: [accessibleBy(ability, 'delete').Permission] },
    });

    if (!resource) throw new NotFoundException('Permission tidak ditemukan');

    assertCustomRole(resource.role.type);

    await this.prisma.permission.delete({ where: { id } });

    await this.authContext.invalidateRoleMembers(resource.roleId);

    return resource;
  }
}
