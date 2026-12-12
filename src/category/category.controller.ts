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
import { CreateCategoryDto } from './dto/create-category.dto';
import { FindManyCategoryDto } from './dto/find-many-category.dto';
import { PaginateCategoryDto } from './dto/paginate-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { UpdateCategoryProductDto } from './dto/update-category-product.dto';
import { CategoryService } from './category.service';

@Controller({
  version: ['1'],
  path: 'category',
})
export class CategoryController {
  constructor(private readonly categoryService: CategoryService) {}

  @Get()
  @Rule('read', 'Category')
  findAll(
    @User() user: UserPayload,
    @Query() findManyDto: FindManyCategoryDto,
    @Query() paginationDto: PaginateCategoryDto,
  ) {
    return this.categoryService.findAll(user, findManyDto, paginationDto);
  }

  @Get(':id')
  @Rule('read', 'Category')
  findOne(@User() user: UserPayload, @Id() id: string) {
    return this.categoryService.findOne(user, id);
  }

  @Post()
  @Rule('create', 'Category')
  create(@User() user: UserPayload, @Body() createDto: CreateCategoryDto) {
    return this.categoryService.create(user, createDto);
  }

  @Patch(':id')
  @Rule('update', 'Category')
  update(
    @User() user: UserPayload,
    @Id() id: string,
    @Body() updateDto: UpdateCategoryDto,
  ) {
    return this.categoryService.update(user, id, updateDto);
  }

  @Patch(':id/product')
  @Rule('update', 'Product')
  updateProducts(
    @User() user: UserPayload,
    @Id() id: string,
    @Body() updateDto: UpdateCategoryProductDto,
  ) {
    return this.categoryService.updateProducts(user, id, updateDto);
  }

  @Delete(':id')
  @Rule('delete', 'Category')
  remove(@User() user: UserPayload, @Id() id: string) {
    return this.categoryService.remove(user, id);
  }
}
