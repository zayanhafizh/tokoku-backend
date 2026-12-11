import { Subjects } from '@casl/prisma';
import {
  Booking,
  BookingResource,
  Business,
  Category,
  Customer,
  Payment,
  Permission,
  Product,
  ProviderSchedule,
  Role,
  Sale,
  SaleItem,
  ServiceProvider,
  Stock,
  StockMovement,
  Store,
  StoreMember,
  User,
} from '@prisma/client';

export type PrismaRawSubject = {
  Booking: Booking;
  BookingResource: BookingResource;
  Business: Business;
  Category: Category;
  Customer: Customer;
  Payment: Payment;
  Permission: Permission;
  Product: Product;
  ProviderSchedule: ProviderSchedule;
  Role: Role;
  Sale: Sale;
  SaleItem: SaleItem;
  ServiceProvider: ServiceProvider;
  Stock: Stock;
  StockMovement: StockMovement;
  Store: Store;
  StoreMember: StoreMember;
  User: User;
};

export type PrismaSubject = Subjects<PrismaRawSubject>;

export type SubjectName = keyof PrismaRawSubject;

export const grantableSubjectNames = [
  'Booking',
  'BookingResource',
  'Business',
  'Category',
  'Customer',
  'Payment',
  'Permission',
  'Product',
  'ProviderSchedule',
  'Role',
  'Sale',
  'SaleItem',
  'ServiceProvider',
  'Stock',
  'StockMovement',
  'Store',
  'StoreMember',
] as const satisfies readonly SubjectName[];

export type GrantableSubjectName = (typeof grantableSubjectNames)[number];
