import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { BasePaginationDto } from '../common/dtos/base-pagination.dto';
import { PaginatedResponse } from './../common/classes/paginated-response.class';
import {
  FindManyWhereInput,
  SelectInput,
} from './../common/types/prisma-generic.type';
import { PrismaService } from './../prisma/prisma.service';

@Injectable()
export class PaginationService {
  constructor(private prisma: PrismaService) {}

  async paginate<M extends Prisma.ModelName>(
    model: M,
    select: SelectInput<M>,
    where: FindManyWhereInput<M>,
    paginationDto: BasePaginationDto<M>,
  ) {
    const uncapitalizedModel =
      model.charAt(0).toLocaleLowerCase() + model.slice(1);

    const modelClient = this.prisma[uncapitalizedModel];

    const {
      page,
      perPage,
      prismaOrderByParam: orderBy,
      prismaSkipParam: skip,
      prismaTakeParam: take,
    } = paginationDto;

    const totalQuery = modelClient.count({
      where,
    });

    const resultQuery = modelClient.findMany({
      select,
      where,
      orderBy,
      skip,
      take,
    });

    const [totalResultCount, result] = await this.prisma.$transaction([
      totalQuery,
      resultQuery,
    ]);

    const resultCount = result.length;

    const totalPageCount = Math.max(Math.ceil(totalResultCount / perPage), 1);
    const showingFrom = resultCount > 0 ? skip + 1 : null;
    const showingTo = resultCount > 0 ? skip + resultCount : null;
    const hasPrev = page > 1 && page <= totalPageCount;
    const hasNext = page < totalPageCount;

    // TODO: typing berdasar hasil query prisma
    const response = new PaginatedResponse<
      Array<Prisma.PromiseReturnType<typeof resultQuery>>
    >();

    response.data = result;
    response.pageMeta = {
      page,
      perPage,
      hasPrev,
      hasNext,
      totalPageCount,
      showingFrom,
      showingTo,
      resultCount,
      totalResultCount,
    };

    return response;
  }
}
