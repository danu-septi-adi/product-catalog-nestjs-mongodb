import { Controller, Get, Header, Param, Res } from '@nestjs/common';
import { existsSync } from 'node:fs';
import { join, resolve } from 'node:path';
import type { Response } from 'express';

const BRAND_DIR = resolve(process.cwd(), 'public', 'brand');
const ALLOWED_BRAND_FILES = new Set([
  'logo-cg-dark-bg.png',
  'favicon-512.png',
  'favicon.ico',
  'apple-touch-icon.png',
  'og-image.jpg',
]);

const CONSOLE_HTML = `<!doctype html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Compastian Catalog &amp; RBAC API — Console (NestJS)</title>
  <meta name="description" content="API Console untuk Compastian Product Catalog, Multi-Store, Auto-Role Chat &amp; Global RBAC (NestJS + MongoDB)." />
  <meta name="geo.region" content="ID-JI" /><meta name="geo.placename" content="Surabaya" /><meta name="theme-color" content="#07090D" />
  <link rel="icon" href="/brand/favicon.ico" sizes="any" />
  <link rel="icon" type="image/png" sizes="512x512" href="/brand/favicon-512.png" />
  <link rel="apple-touch-icon" sizes="180x180" href="/brand/apple-touch-icon.png" />
  <meta property="og:title" content="Compastian Catalog &amp; RBAC API Console" />
  <meta property="og:image" content="/brand/og-image.jpg" />
  <style>
    :root{--bg:#07090d;--ink:#f3f4f6;--muted:#9ca3af;--pri:#ff6a1a;--sec:#ffb020;--ok:#10b981;}
    *{box-sizing:border-box}
    body{margin:0;min-height:100vh;font-family:'Segoe UI',system-ui,sans-serif;background:#07090d;background-image:radial-gradient(900px 550px at 88% -8%,rgba(255,106,26,.15),transparent 62%);color:var(--ink)}
    .shell{max-width:1180px;margin:0 auto;padding:18px 16px 48px}
    .glass{background:linear-gradient(155deg,rgba(255,255,255,.065),rgba(255,255,255,.018));backdrop-filter:blur(20px);border:1px solid rgba(255,255,255,.12);border-radius:20px}
    .status{display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap;margin-bottom:10px}
    .pill{display:inline-flex;align-items:center;gap:6px;padding:4px 10px;border-radius:999px;font-size:11px;font-family:ui-monospace,Consolas,monospace;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.14);color:#cbd5e1}
    .dot{width:7px;height:7px;border-radius:50%;background:var(--ok)}
    header{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 20px;border-radius:999px;margin-bottom:24px;flex-wrap:wrap}
    .brand{display:flex;align-items:center;gap:10px;text-decoration:none;color:#fff;font-weight:800;font-size:14.5px;letter-spacing:.05em}
    .brand img{height:32px;width:auto}
    nav{display:flex;gap:12px;flex-wrap:nowrap;align-items:center}
    nav a{color:#cbd5e1;text-decoration:none;font-size:13px;font-weight:500;white-space:nowrap} nav a:hover{color:var(--pri)}
    .burger{display:none;align-items:center;justify-content:center;width:38px;height:38px;border-radius:999px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.16);color:#fff;cursor:pointer;font-size:17px;flex-shrink:0}
    header.open nav{display:flex;flex-direction:column;align-items:stretch;width:100%;padding-top:12px;margin-top:8px;border-top:1px solid rgba(255,255,255,.1)}
    .btn{background:linear-gradient(180deg,#ff7a2f,#e8590c);color:#fff;border-radius:999px;padding:7px 14px;font-size:12.5px;font-weight:600;text-decoration:none;text-align:center}
    .kpis{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px;margin:20px 0}
    .card{padding:20px} .val{font-size:26px;font-weight:800;margin-top:6px}
    .mono{font-family:ui-monospace,Consolas,monospace} .muted{color:var(--muted);font-size:13px}
    .wrap{overflow:auto;max-height:360px;border:1px solid rgba(255,255,255,.08);border-radius:12px;background:rgba(7,9,13,.45)}
    table{width:100%;border-collapse:collapse;font-size:12.5px}
    th,td{text-align:left;padding:10px 12px;border-bottom:1px solid rgba(255,255,255,.07)}
    th{position:sticky;top:0;background:#0d111a;color:var(--sec);font-family:ui-monospace,Consolas,monospace;font-size:10.5px;text-transform:uppercase}
    .m{padding:2px 7px;border-radius:6px;font-size:10.5px;font-weight:700;font-family:ui-monospace,Consolas,monospace}
    .g{background:rgba(16,185,129,.15);color:#6ee7b7}.p{background:rgba(255,106,26,.2);color:#fdba74}.d{background:rgba(244,63,94,.18);color:#fda4af}
    @media(max-width:960px){nav{display:none}.burger{display:inline-flex}}
    @media(max-width:860px){.kpis{grid-template-columns:repeat(2,minmax(0,1fr))}}
    @media(max-width:520px){.kpis{grid-template-columns:1fr} header{border-radius:18px}}
  </style>
</head>
<body>
  <div class="shell">
    <div class="status">
      <span class="pill"><span class="dot"></span>NestJS Catalog Online</span>
      <span class="pill" id="s-store">storage: ...</span>
    </div>
    <header class="glass">
      <a class="brand" href="/"><img src="/brand/logo-cg-dark-bg.png" alt="Compastian Group" />COMPASTIAN <span style="font-weight:400;color:#9ca3af">CATALOG API</span></a>
      <button type="button" class="burger" aria-label="Buka menu" aria-expanded="false" onclick="const h=this.closest('header');const o=h.classList.toggle('open');this.setAttribute('aria-expanded',o);this.textContent=o?'✕':'☰';">☰</button>
      <nav>
        <a href="http://localhost:3000/" target="_blank">Marketfront ↗</a>
        <a href="http://localhost:5173/" target="_blank">Command ↗</a>
        <a href="http://127.0.0.1:8404/" target="_blank">AI Console ↗</a>
        <a href="http://localhost:8503/" target="_blank">Search DSL ↗</a>
        <a href="http://localhost:8701/" target="_blank">Reporting .NET ↗</a>
        <a class="btn" href="/api/v1/products?page=1&limit=10">JSON Preview</a>
      </nav>
    </header>
    <div class="mono" style="font-size:11px;color:#ff6a1a;letter-spacing:.14em">NESTJS • MONGODB • GLOBAL RBAC • AUTO-ROLE CHAT</div>
    <h1 style="margin:6px 0 8px;font-size:clamp(1.6rem,3.4vw,2.3rem)">Product Catalog &amp; Global Auth API</h1>
    <p class="muted" style="margin:0">Single source of truth untuk 10+ toko, 200+ produk terindeks, akun Buyer/Seller/Team Compastian, dan chat terverifikasi otomatis.</p>
    <div class="kpis">
      <div class="glass card"><div class="mono muted" style="font-size:11px">TOTAL TOKO</div><div class="val" id="k-stores">-</div></div>
      <div class="glass card"><div class="mono muted" style="font-size:11px">TOTAL PRODUK</div><div class="val" id="k-prods">-</div></div>
      <div class="glass card"><div class="mono muted" style="font-size:11px">STORAGE</div><div class="val" id="k-store" style="font-size:20px">-</div></div>
      <div class="glass card"><div class="mono muted" style="font-size:11px">SECURITY</div><div class="val" style="font-size:20px;color:#6ee7b7">RBAC + 403</div></div>
    </div>
    <section class="glass card">
      <h2 style="margin:0 0 12px;font-size:16.5px">Daftar Endpoint Utama</h2>
      <div class="wrap"><table>
        <thead><tr><th>Method</th><th>Endpoint</th><th>Deskripsi</th><th>Auth</th></tr></thead>
        <tbody>
          <tr><td><span class="m g">GET</span></td><td class="mono">/api/v1/stores</td><td>Daftar toko official &amp; mitra</td><td>Public</td></tr>
          <tr><td><span class="m g">GET</span></td><td class="mono">/api/v1/products?page=1&amp;limit=12</td><td>Katalog paginated + filter/search + index</td><td>Public</td></tr>
          <tr><td><span class="m p">POST</span></td><td class="mono">/api/v1/products</td><td>Tambah produk (terkunci ke toko sendiri)</td><td>Seller Bearer</td></tr>
          <tr><td><span class="m d">DELETE</span></td><td class="mono">/api/v1/products/:slug</td><td>Hapus produk (hanya milik sendiri / 403)</td><td>Seller Bearer</td></tr>
          <tr><td><span class="m p">POST</span></td><td class="mono">/api/v1/auth/register</td><td>Daftar Buyer / Seller (otomatis buka toko)</td><td>Public</td></tr>
          <tr><td><span class="m p">POST</span></td><td class="mono">/api/v1/auth/login</td><td>Login lintas-platform (scrypt + HMAC token)</td><td>Public</td></tr>
          <tr><td><span class="m g">GET</span></td><td class="mono">/api/v1/admin/users</td><td>Kelola tim &amp; izin akses platform</td><td>Super Admin</td></tr>
          <tr><td><span class="m p">POST</span></td><td class="mono">/api/v1/chats</td><td>Chat 2 arah terverifikasi (auto-role server)</td><td>Logged-in</td></tr>
        </tbody>
      </table></div>
    </section>
  </div>
  <script>
    Promise.all([
      fetch('/api/v1/stores').then(r=>r.json()).then(d=>{document.getElementById('k-stores').textContent=d.count;}).catch(()=>{}),
      fetch('/api/v1/products?page=1&limit=1').then(r=>r.json()).then(d=>{
        document.getElementById('k-prods').textContent=d.total ?? d.count;
        document.getElementById('k-store').textContent=d.storage;
        document.getElementById('s-store').textContent='storage: '+d.storage;
      }).catch(()=>{})
    ]);
  </script>
</body>
</html>`;

@Controller()
export class AppController {
  @Get()
  @Header('Content-Type', 'text/html; charset=utf-8')
  getConsole(): string {
    return CONSOLE_HTML;
  }

  @Get('brand/:file')
  getBrandAsset(@Param('file') file: string, @Res() res: Response) {
    if (!ALLOWED_BRAND_FILES.has(file)) {
      res.status(404).json({ error: 'Brand asset not found' });
      return;
    }
    const fp = join(BRAND_DIR, file);
    if (!existsSync(fp)) {
      res.status(404).json({ error: 'File missing' });
      return;
    }
    res.sendFile(fp);
  }
}
