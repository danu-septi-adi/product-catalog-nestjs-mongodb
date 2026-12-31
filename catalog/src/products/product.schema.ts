import mongoose, { Schema, type Document } from 'mongoose';

export interface ProductRecord {
  slug: string;
  sku: string;
  name: string;
  category: string;
  price: number;
  currency: string;
  isFree: boolean;
  stock: number;
  rating: number;
  badge: string;
  summary: string;
  description: string;
  techStack: string[];
  image: string;
  externalUrl: string;
  featured: boolean;
  storeId?: string;
  storeName?: string;
  isOfficial?: boolean;
}

export interface ProductDocument extends ProductRecord, Document {}

export const ProductSchema = new Schema<ProductDocument>(
  {
    slug: { type: String, required: true, unique: true, index: true },
    sku: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    category: { type: String, required: true, index: true },
    price: { type: Number, required: true, default: 0 },
    currency: { type: String, required: true, default: 'IDR' },
    isFree: { type: Boolean, required: true, default: false },
    stock: { type: Number, required: true, default: 999 },
    rating: { type: Number, required: true, default: 4.9 },
    badge: { type: String, default: '' },
    summary: { type: String, required: true },
    description: { type: String, required: true },
    techStack: { type: [String], default: [] },
    image: { type: String, required: true },
    externalUrl: { type: String, default: '' },
    featured: { type: Boolean, default: false },
    storeId: { type: String, default: 'store-official', index: true },
    storeName: { type: String, default: 'Compastian Official' },
    isOfficial: { type: Boolean, default: false },
  },
  { timestamps: true, versionKey: false },
);

// High-value compound & text indexes for fast filtering, sorting & search on large catalogs
ProductSchema.index({ storeId: 1, featured: -1, rating: -1 });
ProductSchema.index({ category: 1, price: 1, rating: -1 });
ProductSchema.index({ isOfficial: -1, featured: -1, name: 1 });
ProductSchema.index({ name: 'text', summary: 'text', category: 'text' });

export const ProductModel =
  mongoose.models.Product || mongoose.model<ProductDocument>('Product', ProductSchema);
