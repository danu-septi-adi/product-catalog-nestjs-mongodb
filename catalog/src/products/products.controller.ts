import { Body, Controller, Delete, Get, Param, Post, Query } from '@nestjs/common';
import { ProductsService } from './products.service.js';
import type { ProductRecord } from './product.schema.js';

@Controller('api/v1')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Get('stores')
  async listStores() {
    const data = await this.productsService.getStores();
    return {
      storage: this.productsService.getStorageMode(),
      count: data.length,
      data,
    };
  }

  @Post('stores')
  async createStore(@Body() body: { name: string; owner: string; category?: string; city?: string; tagline?: string; whatsapp?: string }) {
    const created = await this.productsService.createStore(body);
    return { status: 'created', data: created };
  }

  @Get('products')
  async listProducts(
    @Query('q') q?: string,
    @Query('category') category?: string,
    @Query('storeId') storeId?: string,
  ) {
    const data = await this.productsService.findAll({ q, category, storeId });
    return {
      storage: this.productsService.getStorageMode(),
      count: data.length,
      data,
    };
  }

  @Get('products/:slug')
  async getProduct(@Param('slug') slug: string) {
    return this.productsService.findBySlug(slug);
  }

  @Get('categories')
  async listCategories() {
    return {
      data: await this.productsService.getCategories(),
    };
  }

  @Post('products')
  async createProduct(@Body() body: ProductRecord) {
    const created = await this.productsService.create(body);
    return { status: 'created', data: created };
  }

  @Delete('products/:slug')
  async deleteProduct(@Param('slug') slug: string) {
    return this.productsService.remove(slug);
  }

  @Get('chats')
  listChats(@Query('threadId') threadId?: string) {
    const data = this.productsService.getChats(threadId);
    return { count: data.length, data };
  }

  @Post('chats')
  sendChat(
    @Body()
    body: {
      threadId: string;
      storeId: string;
      productSlug: string;
      productName: string;
      senderName: string;
      text: string;
    },
  ) {
    const messages = this.productsService.sendChat(body);
    return { status: 'sent', data: messages };
  }
}
