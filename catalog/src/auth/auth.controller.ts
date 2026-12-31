import { BadRequestException, Body, Controller, Get, Headers, Post } from '@nestjs/common';
import { AuthService, type UserRole } from './auth.service.js';

const cleanText = (v: unknown, max = 120): string =>
  typeof v === 'string' ? v.replace(/[<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, max) : '';

const cleanWa = (v: unknown): string => {
  const digits = typeof v === 'string' ? v.replace(/\D/g, '').slice(0, 16) : '';
  return digits.length >= 8 ? digits : '6281234567890';
};

@Controller('api/v1/auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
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
    const role: UserRole = body?.role === 'seller' ? 'seller' : 'buyer';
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

  @Post('login')
  login(@Body() body: { email?: string; password?: string }) {
    const email = cleanText(body?.email, 120);
    const password = typeof body?.password === 'string' ? body.password.slice(0, 128) : '';
    if (!email || !password) {
      throw new BadRequestException('Email dan password wajib diisi');
    }
    return { status: 'ok', ...this.authService.login(email, password) };
  }

  @Get('me')
  me(@Headers('authorization') authHeader?: string) {
    return { user: this.authService.verifyToken(authHeader) };
  }
}
