import { accessibleBy } from '@casl/prisma';
import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma, ProductType } from '@prisma/client';
import { ScopeGuardService } from '../casl/scope-guard.service';
import { UserPayload } from '../common/classes/user-payload.class';
import { PaginationService } from '../pagination/pagination.service';
import { PrismaService } from '../prisma/prisma.service';
import { CreateProductDto } from './dto/create-product.dto';
import { FindManyProductDto } from './dto/find-many-product.dto';
import { PaginateProductDto } from './dto/paginate-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { selectProduct } from './product.select';

@Injectable()
export class ProductService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly pagination: PaginationService,
    private readonly scopeGuard: ScopeGuardService,
  ) {}

  findAll(
    { ability }: UserPayload,
    findManyDto: FindManyProductDto,
    paginationDto: PaginateProductDto,
  ) {
    const where: Prisma.ProductWhereInput = {
      deletedAt: null,
      AND: [accessibleBy(ability).Product, findManyDto],
    };

    return this.pagination.paginate(
      'Product',
      selectProduct,
      where,
      paginationDto,
    );
  }

  findOne({ ability }: UserPayload, id: string) {
    return this.prisma.product.findFirstOrThrow({
      select: selectProduct,
      where: { id, deletedAt: null, AND: [accessibleBy(ability).Product] },
    });
  }

  private async ensureCategoryInBusiness(
    businessId: string,
    categoryId?: string | null,
  ) {
    if (!categoryId) return;

    const category = await this.prisma.category.findFirst({
      select: { id: true },
      where: { id: categoryId, businessId },
    });

    if (!category)
      throw new BadRequestException('Kategori tidak ditemukan pada usaha ini');
  }

  private ensureValidAttributes(type: ProductType, trackStock: boolean) {
    if (trackStock && type !== ProductType.GOODS)
      throw new BadRequestException(
        'Pelacakan stok hanya berlaku untuk produk bertipe GOODS',
      );
  }

  private async ensureUniqueSku(
    businessId: string,
    sku: string,
    excludeId?: string,
  ) {
    const existing = await this.prisma.product.findFirst({
      select: { id: true, deletedAt: true },
      where: {
        businessId,
        sku,
        ...(excludeId && { id: { not: excludeId } }),
      },
    });

    if (existing)
      throw new BadRequestException(
        existing.deletedAt
          ? `SKU ${sku} pernah dipakai produk yang sudah dihapus`
          : `SKU ${sku} sudah dipakai`,
      );
  }

  async create({ ability }: UserPayload, createDto: CreateProductDto) {
    this.scopeGuard.assertCanInBusiness(
      ability,
      'create',
      'Product',
      createDto.businessId,
    );

    this.ensureValidAttributes(createDto.type, createDto.trackStock ?? false);

    await this.ensureCategoryInBusiness(
      createDto.businessId,
      createDto.categoryId,
    );

    await this.ensureUniqueSku(createDto.businessId, createDto.sku);

    return this.prisma.product.create({
      select: selectProduct,
      data: createDto,
    });
  }

  async update(
    { ability }: UserPayload,
    id: string,
    updateDto: UpdateProductDto,
  ) {
    const resource = await this.prisma.product.findFirst({
      select: { id: true, businessId: true, type: true, trackStock: true },
      where: {
        id,
        deletedAt: null,
        AND: [accessibleBy(ability, 'update').Product],
      },
    });

    if (!resource) throw new NotFoundException('Produk tidak ditemukan');

    this.ensureValidAttributes(
      updateDto.type ?? resource.type,
      updateDto.trackStock ?? resource.trackStock,
    );

    await this.ensureCategoryInBusiness(
      resource.businessId,
      updateDto.categoryId,
    );

    if (updateDto.sku)
      await this.ensureUniqueSku(resource.businessId, updateDto.sku, id);

    return this.prisma.product.update({
      select: selectProduct,
      data: updateDto,
      where: { id },
    });
  }

  async remove({ ability }: UserPayload, id: string) {
    const resource = await this.prisma.product.findFirst({
      select: selectProduct,
      where: {
        id,
        deletedAt: null,
        AND: [accessibleBy(ability, 'delete').Product],
      },
    });

    if (!resource) throw new NotFoundException('Produk tidak ditemukan');

    await this.prisma.product.update({
      data: { deletedAt: new Date() },
      where: { id },
    });

    return resource;
  }
}
