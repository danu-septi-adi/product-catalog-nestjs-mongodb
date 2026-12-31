import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Headers,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { AuthService, PLATFORMS, type UserRole } from './auth.service.js';

const cleanText = (v: unknown, max = 120): string =>
  typeof v === 'string' ? v.replace(/[<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, max) : '';

const cleanWa = (v: unknown): string => {
  const digits = typeof v === 'string' ? v.replace(/\D/g, '').slice(0, 16) : '';
  return digits.length >= 8 ? digits : '6281234567890';
};

const VALID_ROLES = new Set<UserRole>(['super_admin', 'team_admin', 'seller', 'buyer']);

@Controller('api/v1')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('auth/register')
  async register(
    @Body()
    body: {
      name?: string;
      email?: string;
      password?: string;
      role?: string;
      city?: string;
      whatsapp?: string;
      storeName?: string;
      storeCategory?: string;
      storeTagline?: string;
    },
  ) {
    const name = cleanText(body?.name, 80);
    const email = cleanText(body?.email, 120);
    const password = typeof body?.password === 'string' ? body.password.slice(0, 128) : '';
    // Public registration only allows buyer or seller (NEVER team_admin/super_admin!)
    const role: 'buyer' | 'seller' = body?.role === 'seller' ? 'seller' : 'buyer';
    if (!name || !email || !password) {
      throw new BadRequestException('Nama, email, dan password wajib diisi');
    }
    const result = await this.authService.register({
      name,
      email,
      password,
      role,
      city: cleanText(body?.city, 60) || 'Indonesia',
      whatsapp: cleanWa(body?.whatsapp),
      storeName: cleanText(body?.storeName, 80) || undefined,
      storeCategory: cleanText(body?.storeCategory, 60) || undefined,
      storeTagline: cleanText(body?.storeTagline, 200) || undefined,
    });
    return { status: 'registered', ...result };
  }

  @Post('auth/login')
  login(@Body() body: { email?: string; password?: string; platform?: string }) {
    const email = cleanText(body?.email, 120);
    const password = typeof body?.password === 'string' ? body.password.slice(0, 128) : '';
    const platform = cleanText(body?.platform, 40) || undefined;
    if (!email || !password) {
      throw new BadRequestException('Email dan password wajib diisi');
    }
    return { status: 'ok', ...this.authService.login(email, password, platform) };
  }

  @Get('auth/me')
  me(@Headers('authorization') authHeader?: string) {
    return { user: this.authService.verifyToken(authHeader) };
  }

  // ---- Super Global Admin Only Endpoints ----

  @Get('admin/platforms')
  listPlatforms() {
    return { data: PLATFORMS };
  }

  @Get('admin/users')
  listUsers(@Headers('authorization') authHeader?: string) {
    this.authService.requireSuperAdmin(authHeader);
    const data = this.authService.listUsers();
    return { count: data.length, data };
  }

  @Post('admin/users')
  createTeamUser(
    @Headers('authorization') authHeader: string | undefined,
    @Body()
    body: {
      name?: string;
      email?: string;
      password?: string;
      role?: string;
      allowedPlatforms?: string[];
      city?: string;
      whatsapp?: string;
    },
  ) {
    this.authService.requireSuperAdmin(authHeader);
    const name = cleanText(body?.name, 80);
    const email = cleanText(body?.email, 120);
    const password = typeof body?.password === 'string' ? body.password.slice(0, 128) : '';
    if (!name || !email || !password) {
      throw new BadRequestException('Nama, email, dan password wajib diisi');
    }
    const role: 'team_admin' | 'super_admin' =
      body?.role === 'super_admin' ? 'super_admin' : 'team_admin';
    const user = this.authService.createTeamUser({
      name,
      email,
      password,
      role,
      allowedPlatforms: Array.isArray(body?.allowedPlatforms) ? body.allowedPlatforms : ['marketfront'],
      city: cleanText(body?.city, 60) || 'Surabaya',
      whatsapp: cleanWa(body?.whatsapp),
    });
    return { status: 'created', user };
  }

  @Patch('admin/users/:id/access')
  updateAccess(
    @Headers('authorization') authHeader: string | undefined,
    @Param('id') id: string,
    @Body() body: { role?: string; allowedPlatforms?: string[] },
  ) {
    const actor = this.authService.requireSuperAdmin(authHeader);
    const role =
      body?.role && VALID_ROLES.has(body.role as UserRole) ? (body.role as UserRole) : undefined;
    const user = this.authService.updateUserAccess(actor.id, cleanText(id, 80), {
      role,
      allowedPlatforms: body?.allowedPlatforms,
    });
    return { status: 'updated', user };
  }

  @Delete('admin/users/:id')
  deleteUser(@Headers('authorization') authHeader: string | undefined, @Param('id') id: string) {
    const actor = this.authService.requireSuperAdmin(authHeader);
    return this.authService.deleteUser(actor.id, cleanText(id, 80));
  }
}
