# Compastian Group — Product Catalog & Global RBAC API (NestJS + MongoDB)

**[English](./README.md) · [Bahasa Indonesia](./README.id.md)**

Service backend utama untuk katalog produk multi-toko (10 toko, 200 produk seed), autentikasi lintas-platform (`super_admin`, `team_admin`, `seller`, `buyer`), isolasi kepemilikan toko, chat auto-role, dan web console bawaan di `http://localhost:8201/`.

## Tampilan API Console (4 Viewport • `overflow=0px`)

| Desktop (`1440×900`) | Laptop (`1024×768`) |
| :---: | :---: |
| ![Desktop](./docs/screenshots/desktop.jpg) | ![Laptop](./docs/screenshots/laptop.jpg) |
| **Tablet (`768×1024`)** | **Mobile (`390×844` • Menu Burger)** |
| ![Tablet](./docs/screenshots/tablet.jpg) | ![Mobile](./docs/screenshots/mobile.jpg) |

## Fitur Utama

- **Index MongoDB & Pagination Server:** Index gabungan untuk `storeId`, `category`, `price`, `rating`, dan text search, plus query `?page=&limit=` di `GET /api/v1/products`.
- **Auth Aman (`scrypt` + HMAC-SHA256):** Password di-hash menggunakan `crypto.scryptSync` dengan salt acak per akun dan verifikasi `timingSafeEqual`.
- **Isolasi Toko (`HTTP 403`):** `POST /api/v1/products` dan `DELETE /api/v1/products/:slug` wajib membawa token seller dan hanya berlaku untuk toko miliknya sendiri.
- **Chat Auto-Role:** `POST /api/v1/chats` wajib login (`HTTP 401` bila anonim); server menentukan peran `buyer` atau `seller` dari pemilik produk.
- **Global RBAC (`/api/v1/admin/*`):** Super Global Admin dapat menambah anggota tim dan mengatur `allowedPlatforms` per akun.
- **Branded Console UI (`GET /`):** Menampilkan logo resmi dari `/brand/*`, status storage (`mongodb` / `memory-fallback`), jumlah toko/produk, dan menu burger mobile.

## Cara Menjalankan

### Opsi A — Dengan Docker
```bash
git clone https://github.com/danu-septi-adi/product-catalog-nestjs-mongodb.git
cd product-catalog-nestjs-mongodb
docker network create compastian_mesh
docker compose up -d --build
```

### Opsi B — Tanpa Docker (Node.js 20+)
```bash
git clone https://github.com/danu-septi-adi/product-catalog-nestjs-mongodb.git
cd product-catalog-nestjs-mongodb/catalog
npm install
npm run build
npm run start:prod
```

## Akun Demo (Password: `demo1234`)
- Super Global Admin: `superadmin@compastian.com` (`*`)
- Team Ops: `team@compastian.com` (`marketfront`, `command_dashboard`, `catalog_api`, `analytics_api`)
- Seller Official: `seller@compastian.com` (`store-official`)
- Seller Mitra: `raka@nusantara.id` (`store-nusantara-web`)
- Buyer Demo: `buyer@compastian.com`

## Lisensi
MIT License © 2026 **Danu Septi Adi (Compastian Group)**.
