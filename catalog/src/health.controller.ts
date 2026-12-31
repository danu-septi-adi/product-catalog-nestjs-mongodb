import { Controller, Get } from '@nestjs/common';
import { ProductsService } from './products/products.service.js';

@Controller('health')
export class HealthController {
  constructor(private readonly products: ProductsService) {}

  @Get('live')
  live() {
    return { status: 'ok', service: 'catalog-service' };
  }

  @Get('ready')
  ready() {
    return {
      status: 'ready',
      service: 'catalog-service',
      storage: this.products.getStorageMode(),
    };
  }
}
