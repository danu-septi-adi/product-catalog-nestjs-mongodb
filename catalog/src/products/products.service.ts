import { Injectable, Logger, NotFoundException, type OnModuleInit } from '@nestjs/common';
import mongoose from 'mongoose';
import { ProductModel, type ProductRecord } from './product.schema.js';
import { SEED_STORES, buildAll200Products, type StoreRecord } from './stores.seed.js';

export interface ChatMessageRecord {
  id: string;
  threadId: string;
  storeId: string;
  productSlug: string;
  productName: string;
  sender: 'buyer' | 'seller';
  senderName: string;
  text: string;
  createdAt: string;
}

@Injectable()
export class ProductsService implements OnModuleInit {
  private readonly logger = new Logger(ProductsService.name);
  private useMongo = false;
  private stores: StoreRecord[] = SEED_STORES.map((s) => ({ ...s }));
  private memoryStore: ProductRecord[] = buildAll200Products();
  private chats: ChatMessageRecord[] = [];

  async onModuleInit(): Promise<void> {
    const uri =
      process.env.MONGODB_URI ||
      'mongodb://compastian:compastian_dev_mongo@localhost:27017/catalog_db?authSource=admin';
    try {
      await mongoose.connect(uri, { serverSelectionTimeoutMS: 2000 });
      this.useMongo = true;
      for (const item of this.memoryStore) {
        await ProductModel.updateOne(
          { slug: item.slug },
          { $setOnInsert: item },
          { upsert: true },
        );
      }
      const count = await ProductModel.countDocuments();
      this.logger.log(`Connected to MongoDB catalog_db (${count} products across ${this.stores.length} stores)`);
    } catch (err) {
      this.useMongo = false;
      this.logger.warn(
        `MongoDB unavailable (${(err as Error).message}); running with in-memory fallback (${this.memoryStore.length} products, ${this.stores.length} stores).`,
      );
    }
  }

  getStorageMode(): 'mongodb' | 'memory-fallback' {
    return this.useMongo ? 'mongodb' : 'memory-fallback';
  }

  async getStores(): Promise<StoreRecord[]> {
    const all = await this.findAll();
    const counts = new Map<string, number>();
    for (const p of all) {
      const sid = p.storeId || 'store-official';
      counts.set(sid, (counts.get(sid) ?? 0) + 1);
    }
    return this.stores.map((s) => ({ ...s, productCount: counts.get(s.id) ?? 0 }));
  }

  async createStore(payload: Partial<StoreRecord> & { name: string; owner: string }): Promise<StoreRecord> {
    const slug = payload.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    const id = `store-${slug}-${Date.now().toString(36).slice(-4)}`;
    const store: StoreRecord = {
      id,
      slug,
      name: payload.name.trim(),
      owner: payload.owner.trim(),
      category: payload.category?.trim() || 'Umum',
      city: payload.city?.trim() || 'Indonesia',
      isOfficial: false,
      verified: false,
      rating: 5.0,
      accentColor: payload.accentColor || '#38BDF8',
      tagline: payload.tagline?.trim() || `Toko baru oleh ${payload.owner}.`,
      whatsapp: payload.whatsapp?.trim() || '6281234567890',
      productCount: 0,
    };
    this.stores.push(store);
    return store;
  }

  async findAll(query?: { q?: string; category?: string; storeId?: string }): Promise<ProductRecord[]> {
    const q = query?.q?.trim().toLowerCase();
    const category = query?.category?.trim();
    const storeId = query?.storeId?.trim();

    let items: ProductRecord[];
    if (this.useMongo) {
      const filter: Record<string, unknown> = {};
      if (category && category !== 'All') filter.category = category;
      if (storeId && storeId !== 'all') filter.storeId = storeId;
      if (q) {
        filter.$or = [
          { name: { $regex: q, $options: 'i' } },
          { summary: { $regex: q, $options: 'i' } },
          { category: { $regex: q, $options: 'i' } },
          { storeName: { $regex: q, $options: 'i' } },
        ];
      }
      items = (await ProductModel.find(filter).sort({ isOfficial: -1, featured: -1, name: 1 }).lean()) as unknown as ProductRecord[];
    } else {
      items = this.memoryStore.filter((p) => {
        const matchCat = !category || category === 'All' || p.category === category;
        const matchStore = !storeId || storeId === 'all' || (p.storeId || 'store-official') === storeId;
        const matchQ =
          !q ||
          p.name.toLowerCase().includes(q) ||
          p.summary.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          (p.storeName || '').toLowerCase().includes(q) ||
          p.techStack.some((t) => t.toLowerCase().includes(q));
        return matchCat && matchStore && matchQ;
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
    const store = this.stores.find((s) => s.id === (payload.storeId || 'store-official'));
    const normalized: ProductRecord = {
      ...payload,
      storeId: store?.id || payload.storeId || 'store-official',
      storeName: store?.name || payload.storeName || 'Compastian Official',
      isOfficial: store?.isOfficial ?? false,
      currency: payload.currency || 'IDR',
      isFree: payload.price === 0,
      image: payload.image || '/brand/posts/classic-project-web.webp',
      rating: payload.rating || 5.0,
      stock: payload.stock ?? 10,
    };
    if (this.useMongo) {
      const created = await ProductModel.create(normalized);
      return created.toObject() as unknown as ProductRecord;
    }
    this.memoryStore.unshift(normalized);
    return normalized;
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

  getChats(threadId?: string): ChatMessageRecord[] {
    if (!threadId) return this.chats.slice(-200);
    return this.chats.filter((c) => c.threadId === threadId);
  }

  sendChat(input: {
    threadId: string;
    storeId: string;
    productSlug: string;
    productName: string;
    senderName: string;
    text: string;
  }): ChatMessageRecord[] {
    const now = new Date().toISOString();
    const userMsg: ChatMessageRecord = {
      id: `m-${Date.now()}-u`,
      ...input,
      sender: 'buyer',
      createdAt: now,
    };
    this.chats.push(userMsg);

    const store = this.stores.find((s) => s.id === input.storeId);
    const replyText = `Halo ${input.senderName}! Terima kasih sudah menghubungi ${store?.name || 'Compastian Official'} untuk "${input.productName}". Pesan Anda sudah kami terima. (Mode demo: negosiasi & kesepakatan akhir bisa dilanjutkan lewat WhatsApp/Email sebelum pembayaran otomatis Midtrans aktif.)`;
    const sellerMsg: ChatMessageRecord = {
      id: `m-${Date.now()}-s`,
      threadId: input.threadId,
      storeId: input.storeId,
      productSlug: input.productSlug,
      productName: input.productName,
      sender: 'seller',
      senderName: store?.name || 'Compastian Official',
      text: replyText,
      createdAt: new Date(Date.now() + 200).toISOString(),
    };
    this.chats.push(sellerMsg);
    if (this.chats.length > 1000) this.chats = this.chats.slice(-1000);
    return [userMsg, sellerMsg];
  }
}
