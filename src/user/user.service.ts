import { accessibleBy } from '@casl/prisma';
import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma, RoleType } from '@prisma/client';
import { compare, hash } from 'bcryptjs';
import { AuthContextService } from '../auth/auth-context.service';
import { PASSWORD_SALT_ROUNDS } from '../auth/auth.service';
import { UserPayload } from '../common/classes/user-payload.class';
import { PaginationService } from '../pagination/pagination.service';
import { PrismaService } from '../prisma/prisma.service';
import { AdminUpdateUserDto } from './dto/admin-update-user.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import { CreateUserDto } from './dto/create-user.dto';
import { FindManyUserDto } from './dto/find-many-user.dto';
import { PaginateUserDto } from './dto/paginate-user.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import {
  selectManagedUser,
  selectUser,
  selectUserProfile,
} from './user.select';

@Injectable()
export class UserService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly pagination: PaginationService,
    private readonly authContext: AuthContextService,
  ) {}

  findMe({ id, ability }: UserPayload) {
    return this.prisma.user.findFirstOrThrow({
      select: selectUserProfile,
      where: { id, AND: [accessibleBy(ability).User] },
    });
  }

  async updateMe({ id, ability }: UserPayload, updateDto: UpdateUserDto) {
    await this.prisma.user.findFirstOrThrow({
      select: { id: true },
      where: { id, AND: [accessibleBy(ability, 'update').User] },
    });

    const user = await this.prisma.user.update({
      select: selectUser,
      data: updateDto,
      where: { id },
    });

    await this.authContext.invalidate([id]);

    return user;
  }

  async changePassword(
    { id }: UserPayload,
    { currentPassword, newPassword }: ChangePasswordDto,
  ) {
    const user = await this.prisma.user.findUniqueOrThrow({
      select: { passwordHash: true },
      where: { id },
    });

    if (!(await compare(currentPassword, user.passwordHash)))
      throw new BadRequestException('Password lama salah');

    return this.prisma.user.update({
      select: selectUser,
      data: { passwordHash: await hash(newPassword, PASSWORD_SALT_ROUNDS) },
      where: { id },
    });
  }

  findAll(
    { search, hasSystemRole, ...findManyDto }: FindManyUserDto,
    paginationDto: PaginateUserDto,
  ) {
    const where: Prisma.UserWhereInput = { AND: [findManyDto] };

    if (hasSystemRole !== undefined)
      where.systemRoleId = hasSystemRole ? { not: null } : null;

    if (search)
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
      ];

    return this.pagination.paginate(
      'User',
      selectManagedUser,
      where,
      paginationDto,
    );
  }

  async findOne(id: string) {
    const user = await this.prisma.user.findUnique({
      select: selectManagedUser,
      where: { id },
    });

    if (!user) throw new NotFoundException('User tidak ditemukan');

    return user;
  }

  private async assertEmailAvailable(email: string, exceptId?: string) {
    const existing = await this.prisma.user.findUnique({
      select: { id: true },
      where: { email },
    });

    if (existing && existing.id !== exceptId)
      throw new BadRequestException('Email sudah terdaftar');
  }

  private async assertSystemRole(systemRoleId?: string | null) {
    if (!systemRoleId) return;

    const role = await this.prisma.role.findUnique({
      select: { type: true },
      where: { id: systemRoleId },
    });

    if (role?.type !== RoleType.SUPER_ADMIN)
      throw new BadRequestException('Peran sistem tidak ditemukan');
  }

  async create({ password, ...createDto }: CreateUserDto) {
    await this.assertEmailAvailable(createDto.email);
    await this.assertSystemRole(createDto.systemRoleId);

    return this.prisma.user.create({
      select: selectManagedUser,
      data: {
        ...createDto,
        passwordHash: await hash(password, PASSWORD_SALT_ROUNDS),
      },
    });
  }

  async update(
    currentUser: UserPayload,
    id: string,
    updateDto: AdminUpdateUserDto,
  ) {
    const existing = await this.findOne(id);

    if (
      id === currentUser.id &&
      (updateDto.isActive === false ||
        (updateDto.systemRoleId !== undefined &&
          updateDto.systemRoleId !== existing.systemRoleId))
    )
      throw new BadRequestException(
        'Anda tidak dapat menonaktifkan atau mengubah peran sistem akun sendiri',
      );

    if (updateDto.email) await this.assertEmailAvailable(updateDto.email, id);

    await this.assertSystemRole(updateDto.systemRoleId);

    const user = await this.prisma.user.update({
      select: selectManagedUser,
      data: updateDto,
      where: { id },
    });

    await this.authContext.invalidate([id]);

    return user;
  }

  async resetPassword(id: string, { newPassword }: ResetPasswordDto) {
    await this.findOne(id);

    return this.prisma.user.update({
      select: selectManagedUser,
      data: { passwordHash: await hash(newPassword, PASSWORD_SALT_ROUNDS) },
      where: { id },
    });
  }

  async remove(currentUser: UserPayload, id: string) {
    if (id === currentUser.id)
      throw new BadRequestException('Anda tidak dapat menghapus akun sendiri');

    const user = await this.findOne(id);

    if (Object.values(user._count).some((count) => count > 0))
      throw new BadRequestException(
        'User sudah memiliki usaha, keanggotaan cabang, atau riwayat transaksi. Nonaktifkan saja akunnya.',
      );

    await this.prisma.user.delete({ where: { id } });
    await this.authContext.invalidate([id]);

    return user;
  }
}
