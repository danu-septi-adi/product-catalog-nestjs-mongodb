import { BadRequestException, Body, Controller, Delete, ForbiddenException, Get, Headers, Param, Post, Query } from '@nestjs/common';
import { ProductsService } from './products.service.js';
import { AuthService } from '../auth/auth.service.js';
import type { ProductRecord } from './product.schema.js';

const cleanText = (v: unknown, max = 300): string =>
  typeof v === 'string'
    ? v.replace(/[<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, max)
    : '';

const cleanWa = (v: unknown): string => {
  const digits = typeof v === 'string' ? v.replace(/\D/g, '').slice(0, 16) : '';
  return digits.length >= 8 ? digits : '6281234567890';
};

const isSafeUrl = (v: unknown): boolean => {
  if (!v || typeof v !== 'string') return true;
  const s = v.trim();
  return s === '' || s.startsWith('https://') || s.startsWith('http://') || s.startsWith('/');
};

@Controller('api/v1')
export class ProductsController {
  constructor(
    private readonly productsService: ProductsService,
    private readonly authService: AuthService,
  ) {}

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
  async createStore(@Body() body: { name?: string; owner?: string; category?: string; city?: string; tagline?: string; whatsapp?: string }) {
    const name = cleanText(body?.name, 80);
    const owner = cleanText(body?.owner, 80);
    if (!name || !owner) {
      throw new BadRequestException('name and owner are required');
    }
    const created = await this.productsService.createStore({
      name,
      owner,
      category: cleanText(body?.category, 60) || 'Umum',
      city: cleanText(body?.city, 60) || 'Indonesia',
      tagline: cleanText(body?.tagline, 200),
      whatsapp: cleanWa(body?.whatsapp),
    });
    return { status: 'created', data: created };
  }

  @Get('products')
  async listProducts(
    @Query('q') q?: string,
    @Query('category') category?: string,
    @Query('storeId') storeId?: string,
  ) {
    const data = await this.productsService.findAll({ q: cleanText(q, 100), category: cleanText(category, 60), storeId: cleanText(storeId, 80) });
    return {
      storage: this.productsService.getStorageMode(),
      count: data.length,
      data,
    };
  }

  @Get('products/:slug')
  async getProduct(@Param('slug') slug: string) {
    return this.productsService.findBySlug(cleanText(slug, 120));
  }

  @Get('categories')
  async listCategories() {
    return {
      data: await this.productsService.getCategories(),
    };
  }

  @Post('products')
  async createProduct(@Body() body: ProductRecord, @Headers('authorization') authHeader?: string) {
    const user = this.authService.verifyToken(authHeader);
    if (user.role !== 'seller' || !user.storeId) {
      throw new ForbiddenException('Hanya akun Penjual (Seller) yang dapat mengelola produk toko');
    }
    const requestedStore = cleanText(body?.storeId, 80);
    if (requestedStore && requestedStore !== user.storeId) {
      throw new ForbiddenException('Anda hanya dapat menambahkan produk ke toko Anda sendiri');
    }
    const name = cleanText(body?.name, 120);
    const summary = cleanText(body?.summary, 400);
    if (!name || !summary) {
      throw new BadRequestException('name and summary are required');
    }
    const price = Number(body?.price ?? 0);
    if (!Number.isFinite(price) || price < 0 || price > 1_000_000_000) {
      throw new BadRequestException('price must be between 0 and 1,000,000,000');
    }
    if (!isSafeUrl(body?.externalUrl) || !isSafeUrl(body?.image)) {
      throw new BadRequestException('invalid URL protocol (only http/https or relative path allowed)');
    }
    const created = await this.productsService.create({
      ...body,
      name,
      summary,
      description: cleanText(body?.description || summary, 1000),
      price,
      category: cleanText(body?.category, 60) || 'Layanan & Jasa',
      storeId: user.storeId,
      storeName: user.storeName || user.name,
    });
    return { status: 'created', data: created };
  }

  @Delete('products/:slug')
  async deleteProduct(@Param('slug') slug: string, @Headers('authorization') authHeader?: string) {
    const user = this.authService.verifyToken(authHeader);
    if (user.role !== 'seller' || !user.storeId) {
      throw new ForbiddenException('Hanya akun Penjual (Seller) yang dapat menghapus produk toko');
    }
    const cleanSlug = cleanText(slug, 120);
    const existing = await this.productsService.findBySlug(cleanSlug);
    const ownerStoreId = existing.storeId || 'store-official';
    if (ownerStoreId !== user.storeId) {
      throw new ForbiddenException('Anda hanya dapat menghapus produk di toko Anda sendiri');
    }
    return this.productsService.remove(cleanSlug);
  }

  @Get('chats')
  listChats(@Query('threadId') threadId?: string) {
    const data = this.productsService.getChats(cleanText(threadId, 160) || undefined);
    return { count: data.length, data };
  }

  @Post('chats')
  sendChat(
    @Body()
    body: {
      threadId?: string;
      storeId?: string;
      productSlug?: string;
      productName?: string;
      sender?: 'buyer' | 'seller';
      senderName?: string;
      text?: string;
    },
  ) {
    const threadId = cleanText(body?.threadId, 160);
    const text = cleanText(body?.text, 1000);
    if (!threadId || !text) {
      throw new BadRequestException('threadId and text are required');
    }
    const sender: 'buyer' | 'seller' = body?.sender === 'seller' ? 'seller' : 'buyer';
    const messages = this.productsService.sendChat({
      threadId,
      storeId: cleanText(body?.storeId, 80) || 'store-official',
      productSlug: cleanText(body?.productSlug, 120),
      productName: cleanText(body?.productName, 140) || 'Produk',
      sender,
      senderName: cleanText(body?.senderName, 60) || (sender === 'seller' ? 'Penjual' : 'Pembeli'),
      text,
    });
    return { status: 'sent', data: messages };
  }
}
