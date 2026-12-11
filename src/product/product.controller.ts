import {
  Body,
  Controller,
  Delete,
  Get,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { UserPayload } from '../common/classes/user-payload.class';
import { Id } from '../common/decorators/param-decorator/id.decorator';
import { User } from '../common/decorators/param-decorator/user.decorator';
import { Rule } from '../common/decorators/set-metadata/rule.decorator';
import { CreateProductDto } from './dto/create-product.dto';
import { FindManyProductDto } from './dto/find-many-product.dto';
import { PaginateProductDto } from './dto/paginate-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { ProductService } from './product.service';

@Controller({
  version: ['1'],
  path: 'product',
})
export class ProductController {
  constructor(private readonly productService: ProductService) {}

  @Get()
  @Rule('read', 'Product')
  findAll(
    @User() user: UserPayload,
    @Query() findManyDto: FindManyProductDto,
    @Query() paginationDto: PaginateProductDto,
  ) {
    return this.productService.findAll(user, findManyDto, paginationDto);
  }

  @Get(':id')
  @Rule('read', 'Product')
  findOne(@User() user: UserPayload, @Id() id: string) {
    return this.productService.findOne(user, id);
  }

  @Post()
  @Rule('create', 'Product')
  create(@User() user: UserPayload, @Body() createDto: CreateProductDto) {
    return this.productService.create(user, createDto);
  }

  @Patch(':id')
  @Rule('update', 'Product')
  update(
    @User() user: UserPayload,
    @Id() id: string,
    @Body() updateDto: UpdateProductDto,
  ) {
    return this.productService.update(user, id, updateDto);
  }

  @Delete(':id')
  @Rule('delete', 'Product')
  remove(@User() user: UserPayload, @Id() id: string) {
    return this.productService.remove(user, id);
  }
}
