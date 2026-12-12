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
import { CreateStoreMemberDto } from './dto/create-store-member.dto';
import { FindManyStoreMemberDto } from './dto/find-many-store-member.dto';
import { PaginateStoreMemberDto } from './dto/paginate-store-member.dto';
import { UpdateStoreMemberDto } from './dto/update-store-member.dto';
import { selectStoreMember } from './store-member.select';

@Injectable()
export class StoreMemberService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly pagination: PaginationService,
    private readonly scopeGuard: ScopeGuardService,
    private readonly authContext: AuthContextService,
  ) {}

  findAll(
    { ability }: UserPayload,
    findManyDto: FindManyStoreMemberDto,
    paginationDto: PaginateStoreMemberDto,
  ) {
    const where: Prisma.StoreMemberWhereInput = {
      AND: [accessibleBy(ability).StoreMember, findManyDto],
    };

    return this.pagination.paginate(
      'StoreMember',
      selectStoreMember,
      where,
      paginationDto,
    );
  }

  findOne({ ability }: UserPayload, id: string) {
    return this.prisma.storeMember.findFirstOrThrow({
      select: selectStoreMember,
      where: { id, AND: [accessibleBy(ability).StoreMember] },
    });
  }

  private async ensureRoleInStoreBusiness(storeId: string, roleId: string) {
    const [store, role] = await Promise.all([
      this.prisma.store.findUnique({
        select: { businessId: true },
        where: { id: storeId },
      }),
      this.prisma.role.findUnique({
        select: { businessId: true, type: true },
        where: { id: roleId },
      }),
    ]);

    if (!store) throw new NotFoundException('Cabang tidak ditemukan');

    if (!role || role.businessId !== store.businessId)
      throw new BadRequestException('Role tidak ditemukan pada usaha ini');

    if (role.type !== RoleType.CUSTOM)
      throw new BadRequestException(
        'Peran sistem tidak dapat diberikan ke anggota cabang',
      );
  }

  async create(
    { ability }: UserPayload,
    { storeId, roleId, userId, email }: CreateStoreMemberDto,
  ) {
    this.scopeGuard.assertCanInStore(ability, 'create', 'StoreMember', storeId);

    await this.ensureRoleInStoreBusiness(storeId, roleId);

    const user = await this.prisma.user.findFirst({
      select: { id: true, isActive: true },
      where: userId ? { id: userId } : { email },
    });

    if (!user)
      throw new NotFoundException(
        'User tidak ditemukan. Pastikan user sudah mendaftar.',
      );

    if (!user.isActive) throw new BadRequestException('User tidak aktif');

    const member = await this.prisma.storeMember.create({
      select: selectStoreMember,
      data: { storeId, roleId, userId: user.id },
    });

    await this.authContext.invalidate([user.id]);

    return member;
  }

  async update(
    { ability }: UserPayload,
    id: string,
    { roleId }: UpdateStoreMemberDto,
  ) {
    const resource = await this.prisma.storeMember.findFirst({
      select: { id: true, storeId: true, userId: true },
      where: { id, AND: [accessibleBy(ability, 'update').StoreMember] },
    });

    if (!resource)
      throw new NotFoundException('Anggota cabang tidak ditemukan');

    await this.ensureRoleInStoreBusiness(resource.storeId, roleId);

    const member = await this.prisma.storeMember.update({
      select: selectStoreMember,
      data: { roleId },
      where: { id },
    });

    await this.authContext.invalidate([resource.userId]);

    return member;
  }

  async remove({ ability }: UserPayload, id: string) {
    const resource = await this.prisma.storeMember.findFirst({
      select: selectStoreMember,
      where: { id, AND: [accessibleBy(ability, 'delete').StoreMember] },
    });

    if (!resource)
      throw new NotFoundException('Anggota cabang tidak ditemukan');

    await this.prisma.storeMember.delete({ where: { id } });

    await this.authContext.invalidate([resource.userId]);

    return resource;
  }
}
