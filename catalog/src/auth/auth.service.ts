import {
  BadRequestException,
  ConflictException,
  Injectable,
  OnModuleInit,
  UnauthorizedException,
} from '@nestjs/common';
import { createHmac, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import { ProductsService } from '../products/products.service.js';

export type UserRole = 'buyer' | 'seller';

export interface UserRecord {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  city: string;
  whatsapp: string;
  storeId?: string;
  storeName?: string;
  passwordHash: string;
  salt: string;
  createdAt: string;
}

export interface PublicUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  city: string;
  whatsapp: string;
  storeId?: string;
  storeName?: string;
  createdAt: string;
}

const TOKEN_SECRET = process.env.AUTH_SECRET || randomBytes(32).toString('hex');
const TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1000;

@Injectable()
export class AuthService implements OnModuleInit {
  private users: UserRecord[] = [];

  constructor(private readonly productsService: ProductsService) {}

  onModuleInit() {
    // Seed 3 convenient demo accounts (password: demo1234)
    this.seedDemoUser({
      id: 'user-buyer-demo',
      name: 'Budi Santoso',
      email: 'buyer@compastian.com',
      role: 'buyer',
      city: 'Surabaya',
      whatsapp: '6281299990001',
    });
    this.seedDemoUser({
      id: 'user-seller-official',
      name: 'Compastian Official',
      email: 'seller@compastian.com',
      role: 'seller',
      city: 'Surabaya',
      whatsapp: '6281234567890',
      storeId: 'store-official',
      storeName: 'Compastian Official',
    });
    this.seedDemoUser({
      id: 'user-seller-nusantara',
      name: 'Raka Pratama',
      email: 'raka@nusantara.id',
      role: 'seller',
      city: 'Bandung',
      whatsapp: '6281200000002',
      storeId: 'store-nusantara-web',
      storeName: 'Nusantara Web Studio',
    });
  }

  private hashPassword(password: string, salt?: string): { hash: string; salt: string } {
    const useSalt = salt || randomBytes(16).toString('hex');
    const hash = scryptSync(password, useSalt, 64).toString('hex');
    return { hash, salt: useSalt };
  }

  private verifyPassword(password: string, hash: string, salt: string): boolean {
    const derived = scryptSync(password, salt, 64);
    const stored = Buffer.from(hash, 'hex');
    if (derived.length !== stored.length) return false;
    return timingSafeEqual(derived, stored);
  }

  private signToken(user: PublicUser): string {
    const payload = Buffer.from(
      JSON.stringify({ sub: user.id, email: user.email, role: user.role, exp: Date.now() + TOKEN_TTL_MS }),
    ).toString('base64url');
    const sig = createHmac('sha256', TOKEN_SECRET).update(payload).digest('base64url');
    return `${payload}.${sig}`;
  }

  private toPublic(u: UserRecord): PublicUser {
    const { passwordHash: _p, salt: _s, ...pub } = u;
    return pub;
  }

  private seedDemoUser(data: Omit<UserRecord, 'passwordHash' | 'salt' | 'createdAt'>) {
    if (this.users.some((u) => u.email === data.email)) return;
    const { hash, salt } = this.hashPassword('demo1234');
    this.users.push({
      ...data,
      passwordHash: hash,
      salt,
      createdAt: new Date().toISOString(),
    });
  }

  async register(input: {
    name: string;
    email: string;
    password: string;
    role: UserRole;
    city: string;
    whatsapp: string;
    storeName?: string;
    storeCategory?: string;
    storeTagline?: string;
  }) {
    const email = input.email.toLowerCase();
    if (!email.includes('@') || email.length < 5) {
      throw new BadRequestException('Email tidak valid');
    }
    if (input.password.length < 6) {
      throw new BadRequestException('Password minimal 6 karakter');
    }
    if (this.users.some((u) => u.email === email)) {
      throw new ConflictException('Email sudah terdaftar. Silakan masuk.');
    }

    let storeId: string | undefined;
    let storeName: string | undefined;
    if (input.role === 'seller') {
      const sName = (input.storeName || `${input.name} Store`).slice(0, 80);
      const createdStore = await this.productsService.createStore({
        name: sName,
        owner: input.name,
        category: input.storeCategory || 'Umum',
        city: input.city || 'Indonesia',
        tagline: input.storeTagline || `Toko resmi milik ${input.name}.`,
        whatsapp: input.whatsapp || '6281234567890',
      });
      storeId = createdStore.id;
      storeName = createdStore.name;
    }

    const { hash, salt } = this.hashPassword(input.password);
    const record: UserRecord = {
      id: `user-${Date.now()}-${randomBytes(3).toString('hex')}`,
      name: input.name,
      email,
      role: input.role,
      city: input.city || 'Indonesia',
      whatsapp: input.whatsapp || '6281234567890',
      storeId,
      storeName,
      passwordHash: hash,
      salt,
      createdAt: new Date().toISOString(),
    };
    this.users.push(record);

    const user = this.toPublic(record);
    return { token: this.signToken(user), user };
  }

  login(emailRaw: string, password: string) {
    const email = emailRaw.toLowerCase().trim();
    const record = this.users.find((u) => u.email === email);
    if (!record || !this.verifyPassword(password, record.passwordHash, record.salt)) {
      throw new UnauthorizedException('Email atau password salah');
    }
    const user = this.toPublic(record);
    return { token: this.signToken(user), user };
  }

  verifyToken(authHeader?: string): PublicUser {
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new UnauthorizedException('Token autentikasi tidak ditemukan');
    }
    const token = authHeader.slice(7).trim();
    const parts = token.split('.');
    if (parts.length !== 2) throw new UnauthorizedException('Token tidak valid');

    const [payload, sig] = parts;
    const expectedSig = createHmac('sha256', TOKEN_SECRET).update(payload).digest('base64url');
    const a = Buffer.from(sig);
    const b = Buffer.from(expectedSig);
    if (a.length !== b.length || !timingSafeEqual(a, b)) {
      throw new UnauthorizedException('Tanda tangan token tidak valid');
    }

    let decoded: { sub?: string; exp?: number };
    try {
      decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    } catch {
      throw new UnauthorizedException('Payload token rusak');
    }
    if (!decoded.exp || decoded.exp < Date.now()) {
      throw new UnauthorizedException('Sesi telah berakhir, silakan login ulang');
    }
    const record = this.users.find((u) => u.id === decoded.sub);
    if (!record) throw new UnauthorizedException('Akun tidak ditemukan');
    return this.toPublic(record);
  }
}
