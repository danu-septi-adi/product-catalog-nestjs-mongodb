import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  OnModuleInit,
  UnauthorizedException,
} from '@nestjs/common';
import { createHmac, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import { ProductsService } from '../products/products.service.js';

export type UserRole = 'super_admin' | 'team_admin' | 'seller' | 'buyer';

export const PLATFORMS = [
  { key: 'marketfront', label: 'Marketfront (Next.js :3000)' },
  { key: 'command_dashboard', label: 'Command Dashboard (React :5173)' },
  { key: 'wordpress', label: 'Company Profile (WordPress :8082)' },
  { key: 'catalog_api', label: 'Catalog API (NestJS :8201)' },
  { key: 'analytics_api', label: 'AI Analytics (FastAPI :8404)' },
  { key: 'search_api', label: 'Search API (Go Gin :8503)' },
] as const;

export const VALID_PLATFORM_KEYS = new Set<string>([
  '*',
  ...PLATFORMS.map((p) => p.key),
]);

export interface UserRecord {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  allowedPlatforms: string[];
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
  allowedPlatforms: string[];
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
    // 1. Super Global Admin (full access across every platform & RBAC settings)
    this.seedDemoUser({
      id: 'user-super-admin',
      name: 'Super Admin Compastian',
      email: 'superadmin@compastian.com',
      role: 'super_admin',
      allowedPlatforms: ['*'],
      city: 'Surabaya',
      whatsapp: '6281234567890',
      storeId: 'store-official',
      storeName: 'Compastian Official',
    });
    // 2. Team Compastian Group Member (configurable per-platform access)
    this.seedDemoUser({
      id: 'user-team-admin',
      name: 'Team Ops Compastian',
      email: 'team@compastian.com',
      role: 'team_admin',
      allowedPlatforms: ['marketfront', 'command_dashboard', 'catalog_api', 'analytics_api'],
      city: 'Surabaya',
      whatsapp: '6281234567890',
    });
    // 3. Marketplace Demo Buyer & Sellers
    this.seedDemoUser({
      id: 'user-buyer-demo',
      name: 'Budi Santoso',
      email: 'buyer@compastian.com',
      role: 'buyer',
      allowedPlatforms: ['marketfront'],
      city: 'Surabaya',
      whatsapp: '6281299990001',
    });
    this.seedDemoUser({
      id: 'user-seller-official',
      name: 'Compastian Official',
      email: 'seller@compastian.com',
      role: 'seller',
      allowedPlatforms: ['marketfront'],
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
      allowedPlatforms: ['marketfront'],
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
      JSON.stringify({
        sub: user.id,
        email: user.email,
        role: user.role,
        exp: Date.now() + TOKEN_TTL_MS,
      }),
    ).toString('base64url');
    const sig = createHmac('sha256', TOKEN_SECRET).update(payload).digest('base64url');
    return `${payload}.${sig}`;
  }

  private toPublic(u: UserRecord): PublicUser {
    const { passwordHash: _p, salt: _s, ...pub } = u;
    return pub;
  }

  private sanitizePlatforms(platforms?: string[]): string[] {
    if (!Array.isArray(platforms)) return ['marketfront'];
    const cleaned = Array.from(
      new Set(platforms.map((p) => String(p).trim()).filter((p) => VALID_PLATFORM_KEYS.has(p))),
    );
    return cleaned.length > 0 ? cleaned : ['marketfront'];
  }

  isPlatformAllowed(user: PublicUser | UserRecord, platform?: string): boolean {
    if (!platform) return true;
    if (user.role === 'super_admin' || user.allowedPlatforms.includes('*')) return true;
    return user.allowedPlatforms.includes(platform);
  }

  isTeamCompastian(user: PublicUser): boolean {
    return user.role === 'super_admin' || user.role === 'team_admin';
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
    role: 'buyer' | 'seller';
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
      allowedPlatforms: ['marketfront'],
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

  login(emailRaw: string, password: string, platform?: string) {
    const email = emailRaw.toLowerCase().trim();
    const record = this.users.find((u) => u.email === email);
    if (!record || !this.verifyPassword(password, record.passwordHash, record.salt)) {
      throw new UnauthorizedException('Email atau password salah');
    }
    if (platform && !this.isPlatformAllowed(record, platform)) {
      throw new ForbiddenException(
        `Akun ini tidak memiliki izin akses ke platform '${platform}'. Hubungi Super Global Admin Compastian Group.`,
      );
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

  requireSuperAdmin(authHeader?: string): PublicUser {
    const user = this.verifyToken(authHeader);
    if (user.role !== 'super_admin') {
      throw new ForbiddenException('Hanya Super Global Admin Compastian Group yang dapat mengelola akses & tim');
    }
    return user;
  }

  listUsers(): PublicUser[] {
    return this.users.map((u) => this.toPublic(u));
  }

  createTeamUser(input: {
    name: string;
    email: string;
    password: string;
    role: 'team_admin' | 'super_admin';
    allowedPlatforms: string[];
    city: string;
    whatsapp: string;
  }): PublicUser {
    const email = input.email.toLowerCase();
    if (!email.includes('@') || email.length < 5) {
      throw new BadRequestException('Email tidak valid');
    }
    if (input.password.length < 6) {
      throw new BadRequestException('Password minimal 6 karakter');
    }
    if (this.users.some((u) => u.email === email)) {
      throw new ConflictException('Email sudah terdaftar');
    }
    const { hash, salt } = this.hashPassword(input.password);
    const record: UserRecord = {
      id: `team-${Date.now()}-${randomBytes(3).toString('hex')}`,
      name: input.name,
      email,
      role: input.role,
      allowedPlatforms: input.role === 'super_admin' ? ['*'] : this.sanitizePlatforms(input.allowedPlatforms),
      city: input.city || 'Surabaya',
      whatsapp: input.whatsapp || '6281234567890',
      passwordHash: hash,
      salt,
      createdAt: new Date().toISOString(),
    };
    this.users.push(record);
    return this.toPublic(record);
  }

  updateUserAccess(
    actorId: string,
    targetId: string,
    patch: { role?: UserRole; allowedPlatforms?: string[] },
  ): PublicUser {
    const target = this.users.find((u) => u.id === targetId);
    if (!target) throw new NotFoundException('Akun tidak ditemukan');
    if (target.id === actorId && patch.role && patch.role !== 'super_admin') {
      throw new BadRequestException('Super Admin tidak dapat menurunkan perannya sendiri');
    }
    if (patch.role) {
      target.role = patch.role;
    }
    if (target.role === 'super_admin') {
      target.allowedPlatforms = ['*'];
    } else if (patch.allowedPlatforms) {
      target.allowedPlatforms = this.sanitizePlatforms(patch.allowedPlatforms);
    }
    return this.toPublic(target);
  }

  deleteUser(actorId: string, targetId: string) {
    if (actorId === targetId) {
      throw new BadRequestException('Tidak dapat menghapus akun sendiri');
    }
    const idx = this.users.findIndex((u) => u.id === targetId);
    if (idx === -1) throw new NotFoundException('Akun tidak ditemukan');
    const [removed] = this.users.splice(idx, 1);
    return { status: 'deleted', email: removed.email };
  }
}
