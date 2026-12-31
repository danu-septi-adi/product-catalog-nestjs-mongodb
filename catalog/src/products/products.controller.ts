import { Body, Controller, Delete, Get, Param, Post, Query } from '@nestjs/common';
import { ProductsService } from './products.service.js';
import type { ProductRecord } from './product.schema.js';

@Controller('api/v1')
export class ProductsController {
  constructor(private readonly products: ProductsService) {}

  @Get('products')
  async list(@Query('q') q?: string, @Query('category') category?: string) {
    const data = await this.products.findAll({ q, category });
    return {
      total: data.length,
      storage: this.products.getStorageMode(),
      data,
    };
  }

  @Get('products/:slug')
  async detail(@Param('slug') slug: string) {
    return {
      storage: this.products.getStorageMode(),
      data: await this.products.findBySlug(slug),
    };
  }

  @Get('categories')
  async categories() {
    return {
      storage: this.products.getStorageMode(),
      data: await this.products.getCategories(),
    };
  }

  @Post('products')
  async create(@Body() payload: ProductRecord) {
    return {
      storage: this.products.getStorageMode(),
      data: await this.products.create(payload),
    };
  }

  @Delete('products/:slug')
  async remove(@Param('slug') slug: string) {
    return this.products.remove(slug);
  }
}
