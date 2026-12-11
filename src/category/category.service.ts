import { accessibleBy } from '@casl/prisma';
import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { ScopeGuardService } from '../casl/scope-guard.service';
import { UserPayload } from '../common/classes/user-payload.class';
import { PaginationService } from '../pagination/pagination.service';
import { PrismaService } from '../prisma/prisma.service';
import { selectCategory } from './category.select';
import { CreateCategoryDto } from './dto/create-category.dto';
import { FindManyCategoryDto } from './dto/find-many-category.dto';
import { PaginateCategoryDto } from './dto/paginate-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';

@Injectable()
export class CategoryService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly pagination: PaginationService,
    private readonly scopeGuard: ScopeGuardService,
  ) {}

  findAll(
    { ability }: UserPayload,
    findManyDto: FindManyCategoryDto,
    paginationDto: PaginateCategoryDto,
  ) {
    const where: Prisma.CategoryWhereInput = {
      AND: [accessibleBy(ability).Category, findManyDto],
    };

    return this.pagination.paginate(
      'Category',
      selectCategory,
      where,
      paginationDto,
    );
  }

  findOne({ ability }: UserPayload, id: string) {
    return this.prisma.category.findFirstOrThrow({
      select: selectCategory,
      where: { id, AND: [accessibleBy(ability).Category] },
    });
  }

  create({ ability }: UserPayload, createDto: CreateCategoryDto) {
    this.scopeGuard.assertCanInBusiness(
      ability,
      'create',
      'Category',
      createDto.businessId,
    );

    return this.prisma.category.create({
      select: selectCategory,
      data: createDto,
    });
  }

  async update(
    { ability }: UserPayload,
    id: string,
    updateDto: UpdateCategoryDto,
  ) {
    const resource = await this.prisma.category.findFirst({
      select: { id: true },
      where: { id, AND: [accessibleBy(ability, 'update').Category] },
    });

    if (!resource) throw new NotFoundException('Kategori tidak ditemukan');

    return this.prisma.category.update({
      select: selectCategory,
      data: updateDto,
      where: { id },
    });
  }

  async remove({ ability }: UserPayload, id: string) {
    const resource = await this.prisma.category.findFirst({
      select: selectCategory,
      where: { id, AND: [accessibleBy(ability, 'delete').Category] },
    });

    if (!resource) throw new NotFoundException('Kategori tidak ditemukan');

    await this.prisma.category.delete({ where: { id } });

    return resource;
  }
}
