import {
  BusinessType,
  PermissionAction,
  PricingUnit,
  ProductType,
  StockMovementType,
} from '@prisma/client';
import { hash } from 'bcryptjs';
import { minimarketCatalog } from './data/minimarket-catalog';
import { prisma } from './db';

export const DEMO_PASSWORD = 'password123';

const DEMO_BUSINESS_NAME = 'Tokoku Demo';

const LEGACY_DEMO_SKUS = ['KOPI-001', 'TEH-001', 'JASA-POTONG'];

const cashierPermissions: { resource: string; action: PermissionAction }[] = [
  { resource: 'Category', action: PermissionAction.READ },
  { resource: 'Product', action: PermissionAction.READ },
  { resource: 'Customer', action: PermissionAction.READ },
  { resource: 'Customer', action: PermissionAction.CREATE },
  { resource: 'Stock', action: PermissionAction.READ },
  { resource: 'Sale', action: PermissionAction.READ },
  { resource: 'Sale', action: PermissionAction.CREATE },
  { resource: 'SaleItem', action: PermissionAction.READ },
  { resource: 'Payment', action: PermissionAction.READ },
  { resource: 'Payment', action: PermissionAction.CREATE },
];

async function upsertUser(name: string, email: string, passwordHash: string) {
  return prisma.user.upsert({
    where: { email },
    update: {},
    create: { name, email, passwordHash },
  });
}

const costPriceOf = (price: number) => Math.round((price * 0.82) / 100) * 100;

// Angka semu yang stabil per SKU dan cabang, agar seeder bisa dijalankan ulang
// dengan hasil yang sama tanpa bergantung pada Math.random.
function stableNumber(seed: string) {
  let value = 0;

  for (const char of seed)
    value = (value * 31 + char.charCodeAt(0)) % 1_000_003;

  return value;
}

function initialStock(sku: string, storeId: string, price: number) {
  const seed = stableNumber(`${sku}:${storeId}`);
  const minQuantity = price >= 50000 ? 3 : price >= 15000 ? 6 : 12;

  if (seed % 11 === 0) return { quantity: seed % minQuantity, minQuantity };

  const maxQuantity = price >= 50000 ? 15 : price >= 15000 ? 40 : 120;

  return {
    quantity: minQuantity + (seed % (maxQuantity - minQuantity + 1)),
    minQuantity,
  };
}

export async function seedDemo() {
  const passwordHash = await hash(DEMO_PASSWORD, 10);

  const owner = await upsertUser(
    'Pemilik Demo',
    'owner@tokoku.test',
    passwordHash,
  );
  const cashier = await upsertUser(
    'Kasir Demo',
    'kasir@tokoku.test',
    passwordHash,
  );

  const existingBusiness = await prisma.business.findFirst({
    where: { ownerId: owner.id, name: DEMO_BUSINESS_NAME },
  });

  const businessData = {
    businessType: BusinessType.RETAIL,
    enableStock: true,
    enableBooking: false,
  };

  const business = existingBusiness
    ? await prisma.business.update({
        where: { id: existingBusiness.id },
        data: businessData,
      })
    : await prisma.business.create({
        data: { ownerId: owner.id, name: DEMO_BUSINESS_NAME, ...businessData },
      });

  let stores = await prisma.store.findMany({
    where: { businessId: business.id, isActive: true },
    orderBy: { createdAt: 'asc' },
  });

  if (stores.length === 0)
    stores = [
      await prisma.store.create({
        data: {
          businessId: business.id,
          name: 'Cabang Utama',
          address: 'Jl. Contoh No. 1',
          phone: '081200000000',
        },
      }),
    ];

  const cashierRole = await prisma.role.upsert({
    where: { businessId_name: { businessId: business.id, name: 'Kasir' } },
    update: {},
    create: { businessId: business.id, name: 'Kasir' },
  });

  await prisma.permission.createMany({
    data: cashierPermissions.map((permission) => ({
      ...permission,
      roleId: cashierRole.id,
    })),
    skipDuplicates: true,
  });

  await prisma.storeMember.upsert({
    where: { userId_storeId: { userId: cashier.id, storeId: stores[0].id } },
    update: { roleId: cashierRole.id },
    create: {
      userId: cashier.id,
      storeId: stores[0].id,
      roleId: cashierRole.id,
    },
  });

  await prisma.product.updateMany({
    where: {
      businessId: business.id,
      sku: { in: LEGACY_DEMO_SKUS },
      deletedAt: null,
      listSaleItem: { none: {} },
    },
    data: { deletedAt: new Date() },
  });

  for (const category of minimarketCatalog) {
    const { id: categoryId } = await prisma.category.upsert({
      where: {
        businessId_name: { businessId: business.id, name: category.name },
      },
      update: {},
      create: { businessId: business.id, name: category.name },
    });

    for (const [index, [name, unit, price]] of category.items.entries()) {
      const sku = `${category.code}-${String(index + 1).padStart(3, '0')}`;

      const product = await prisma.product.upsert({
        where: { businessId_sku: { businessId: business.id, sku } },
        update: {},
        create: {
          businessId: business.id,
          categoryId,
          sku,
          name,
          type: ProductType.GOODS,
          pricingUnit: PricingUnit.PER_ITEM,
          price,
          costPrice: costPriceOf(price),
          unit,
          trackStock: true,
        },
      });

      for (const store of stores) {
        const existingStock = await prisma.stock.findUnique({
          select: { id: true },
          where: {
            storeId_productId: { storeId: store.id, productId: product.id },
          },
        });

        if (existingStock) continue;

        const { quantity, minQuantity } = initialStock(sku, store.id, price);

        await prisma.stock.create({
          data: {
            storeId: store.id,
            productId: product.id,
            quantity,
            minQuantity,
            ...(quantity > 0 && {
              listStockMovement: {
                create: {
                  type: StockMovementType.IN,
                  quantity,
                  createdById: owner.id,
                  note: 'Stok awal (seeder)',
                },
              },
            }),
          },
        });
      }
    }
  }

  await prisma.customer.upsert({
    where: { id: '00000000-0000-0000-0000-000000000001' },
    update: {},
    create: {
      id: '00000000-0000-0000-0000-000000000001',
      businessId: business.id,
      name: 'Pelanggan Umum',
    },
  });
}
