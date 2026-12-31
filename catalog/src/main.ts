import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.enableCors({
    origin: [
      'http://localhost:3000',
      'http://127.0.0.1:3000',
      'http://localhost:5173',
      'http://localhost:8082',
    ],
    credentials: true,
  });
  const port = Number(process.env.PORT ?? 8201);
  await app.listen(port);
  console.log(`Compastian Catalog API listening on http://localhost:${port}`);
}
await bootstrap();
