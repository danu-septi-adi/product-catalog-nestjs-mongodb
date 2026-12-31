import { Injectable, Logger, NotFoundException, type OnModuleInit } from '@nestjs/common';
import mongoose from 'mongoose';
import { ProductModel, type ProductRecord } from './product.schema.js';
import { SEED_PRODUCTS } from './seed.data.js';

@Injectable()
export class ProductsService implements OnModuleInit {
  private readonly logger = new Logger(ProductsService.name);
  private useMongo = false;
  private memoryStore: ProductRecord[] = SEED_PRODUCTS.map((p) => ({ ...p }));

  async onModuleInit(): Promise<void> {
    const uri =
      process.env.MONGODB_URI ||
      'mongodb://compastian:compastian_dev_mongo@localhost:27017/catalog_db?authSource=admin';
    try {
      await mongoose.connect(uri, { serverSelectionTimeoutMS: 2500 });
      this.useMongo = true;
      for (const item of SEED_PRODUCTS) {
        await ProductModel.updateOne(
          { slug: item.slug },
          { $setOnInsert: item },
          { upsert: true },
        );
      }
      const count = await ProductModel.countDocuments();
      this.logger.log(`Connected to MongoDB catalog_db (${count} products ready)`);
    } catch (err) {
      this.useMongo = false;
      this.logger.warn(
        `MongoDB unavailable (${(err as Error).message}); running with in-memory seed fallback.`,
      );
    }
  }

  getStorageMode(): 'mongodb' | 'memory-fallback' {
    return this.useMongo ? 'mongodb' : 'memory-fallback';
  }

  async findAll(query?: { q?: string; category?: string }): Promise<ProductRecord[]> {
    const q = query?.q?.trim().toLowerCase();
    const category = query?.category?.trim();

    let items: ProductRecord[];
    if (this.useMongo) {
      const filter: Record<string, unknown> = {};
      if (category && category !== 'All') filter.category = category;
      if (q) {
        filter.$or = [
          { name: { $regex: q, $options: 'i' } },
          { summary: { $regex: q, $options: 'i' } },
          { category: { $regex: q, $options: 'i' } },
        ];
      }
      items = (await ProductModel.find(filter).sort({ featured: -1, name: 1 }).lean()) as unknown as ProductRecord[];
    } else {
      items = this.memoryStore.filter((p) => {
        const matchCat = !category || category === 'All' || p.category === category;
        const matchQ =
          !q ||
          p.name.toLowerCase().includes(q) ||
          p.summary.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.techStack.some((t) => t.toLowerCase().includes(q));
        return matchCat && matchQ;
      });
    }
    return items;
  }

  async findBySlug(slug: string): Promise<ProductRecord> {
    const item = this.useMongo
      ? ((await ProductModel.findOne({ slug }).lean()) as unknown as ProductRecord | null)
      : this.memoryStore.find((p) => p.slug === slug) ?? null;
    if (!item) throw new NotFoundException(`Product '${slug}' not found`);
    return item;
  }

  async getCategories(): Promise<{ name: string; count: number }[]> {
    const all = await this.findAll();
    const counts = new Map<string, number>();
    for (const p of all) {
      counts.set(p.category, (counts.get(p.category) ?? 0) + 1);
    }
    return Array.from(counts.entries()).map(([name, count]) => ({ name, count }));
  }

  async create(payload: ProductRecord): Promise<ProductRecord> {
    if (this.useMongo) {
      const created = await ProductModel.create(payload);
      return created.toObject() as unknown as ProductRecord;
    }
    this.memoryStore.push(payload);
    return payload;
  }

  async remove(slug: string): Promise<{ deleted: boolean; slug: string }> {
    if (this.useMongo) {
      const res = await ProductModel.deleteOne({ slug });
      return { deleted: res.deletedCount > 0, slug };
    }
    const idx = this.memoryStore.findIndex((p) => p.slug === slug);
    if (idx === -1) throw new NotFoundException(`Product '${slug}' not found`);
    this.memoryStore.splice(idx, 1);
    return { deleted: true, slug };
  }
}
