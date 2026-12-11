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
import { CreateProviderScheduleDto } from './dto/create-provider-schedule.dto';
import { FindManyProviderScheduleDto } from './dto/find-many-provider-schedule.dto';
import { PaginateProviderScheduleDto } from './dto/paginate-provider-schedule.dto';
import { UpdateProviderScheduleDto } from './dto/update-provider-schedule.dto';
import { selectProviderSchedule } from './provider-schedule.select';

type ScheduleSlot = {
  providerId: string;
  dayOfWeek: number;
  startTime: string;
  endTime: string;
};

@Injectable()
export class ProviderScheduleService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly pagination: PaginationService,
    private readonly scopeGuard: ScopeGuardService,
  ) {}

  findAll(
    { ability }: UserPayload,
    findManyDto: FindManyProviderScheduleDto,
    paginationDto: PaginateProviderScheduleDto,
  ) {
    const where: Prisma.ProviderScheduleWhereInput = {
      AND: [accessibleBy(ability).ProviderSchedule, findManyDto],
    };

    return this.pagination.paginate(
      'ProviderSchedule',
      selectProviderSchedule,
      where,
      paginationDto,
    );
  }

  findOne({ ability }: UserPayload, id: string) {
    return this.prisma.providerSchedule.findFirstOrThrow({
      select: selectProviderSchedule,
      where: { id, AND: [accessibleBy(ability).ProviderSchedule] },
    });
  }

  // format HH:mm berpanjang tetap sehingga bisa dibandingkan sebagai string
  private async ensureValidSlot(slot: ScheduleSlot, excludeId?: string) {
    if (slot.startTime >= slot.endTime)
      throw new BadRequestException('startTime harus lebih awal dari endTime');

    const overlap = await this.prisma.providerSchedule.findFirst({
      select: { id: true, startTime: true, endTime: true },
      where: {
        providerId: slot.providerId,
        dayOfWeek: slot.dayOfWeek,
        startTime: { lt: slot.endTime },
        endTime: { gt: slot.startTime },
        ...(excludeId && { id: { not: excludeId } }),
      },
    });

    if (overlap)
      throw new BadRequestException(
        `Jadwal bentrok dengan ${overlap.startTime}-${overlap.endTime}`,
      );
  }

  async create({ ability }: UserPayload, createDto: CreateProviderScheduleDto) {
    const provider = await this.prisma.serviceProvider.findUnique({
      select: { storeId: true },
      where: { id: createDto.providerId },
    });

    if (!provider) throw new NotFoundException('Penyedia jasa tidak ditemukan');

    this.scopeGuard.assertCanInStore(
      ability,
      'create',
      'ProviderSchedule',
      provider.storeId,
    );

    await this.ensureValidSlot(createDto);

    return this.prisma.providerSchedule.create({
      select: selectProviderSchedule,
      data: createDto,
    });
  }

  async update(
    { ability }: UserPayload,
    id: string,
    updateDto: UpdateProviderScheduleDto,
  ) {
    const resource = await this.prisma.providerSchedule.findFirst({
      select: {
        providerId: true,
        dayOfWeek: true,
        startTime: true,
        endTime: true,
      },
      where: { id, AND: [accessibleBy(ability, 'update').ProviderSchedule] },
    });

    if (!resource) throw new NotFoundException('Jadwal tidak ditemukan');

    await this.ensureValidSlot({ ...resource, ...updateDto }, id);

    return this.prisma.providerSchedule.update({
      select: selectProviderSchedule,
      data: updateDto,
      where: { id },
    });
  }

  async remove({ ability }: UserPayload, id: string) {
    const resource = await this.prisma.providerSchedule.findFirst({
      select: selectProviderSchedule,
      where: { id, AND: [accessibleBy(ability, 'delete').ProviderSchedule] },
    });

    if (!resource) throw new NotFoundException('Jadwal tidak ditemukan');

    await this.prisma.providerSchedule.delete({ where: { id } });

    return resource;
  }
}
