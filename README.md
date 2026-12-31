# Compastian Group — Product Catalog API (NestJS + MongoDB)

**[English](./README.md) · [Bahasa Indonesia](./README.id.md)**

![NestJS](https://img.shields.io/badge/NestJS-TypeScript-E0234E?logo=nestjs&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-7-47A248?logo=mongodb&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-Multi--Stage-2496ED?logo=docker&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-green)

Product & Services Catalog microservice for the **Compastian Group** ecosystem — powering the Next.js Marketfront (`customer-portal-nextjs-ts`) with **auto-seeded products and services**, idempotent MongoDB upsert, **Global RBAC & Auto-Role Chat**, and a **built-in Obsidian Glass API Console (`http://localhost:8201/`)**.

---

## Screenshots (Built-in API Console • `http://localhost:8201/`)

| Desktop (`1440×900`) | Laptop (`1024×768`) |
| :---: | :---: |
| ![Desktop](./docs/screenshots/desktop.jpg) | ![Laptop](./docs/screenshots/laptop.jpg) |
| **Tablet (`768×1024`)** | **Mobile (`390×844` • `☰` Burger • `0px` Overflow)** |
| ![Tablet](./docs/screenshots/tablet.jpg) | ![Mobile](./docs/screenshots/mobile.jpg) |

---

## Business Process & Data Flow

```mermaid
flowchart TD
    Start(["Service Boot (:8201)"]) --> Connect{"Connect MongoDB<br/>(catalog_db)"}
    Connect -->|"Success"| Upsert["Idempotent Upsert<br/>11 Seed Items ($setOnInsert)"]
    Connect -->|"Unavailable"| Mem["In-Memory Seed Fallback<br/>(11 Items Ready)"]
    Upsert --> API["REST API<br/>/api/v1/products & /categories"]
    Mem --> API
    API --> Market["Next.js Marketfront (:3000)"]
    API --> Dash["React AI Command (:5173)"]
    API --> BI["FastAPI Analytics (:8404)"]
```

### System Data Handling Workflow

```mermaid
sequenceDiagram
    participant Boot as NestJS Startup
    participant Svc as ProductsService
    participant Mongo as MongoDB (catalog_db)
    participant Mem as In-Memory Seed Store
    participant Client as Marketfront / Dashboard

    Boot->>Svc: onModuleInit()
    Svc->>Mongo: Connect (timeout 2.5s)
    alt MongoDB Available
        loop Each of 11 Seed Items
            Svc->>Mongo: updateOne({ slug }, { $setOnInsert: item }, { upsert: true })
        end
        Mongo-->>Svc: Storage = "mongodb" (Idempotent)
    else MongoDB Unavailable
        Svc->>Mem: Clone SEED_PRODUCTS (11 items)
        Mem-->>Svc: Storage = "memory-fallback"
    end

    Client->>Svc: GET /api/v1/products?q=...&category=...
    alt Storage = mongodb
        Svc->>Mongo: find(filter).sort({ featured: -1, name: 1 }).lean()
        Mongo-->>Svc: Product Records
    else Storage = memory-fallback
        Svc->>Mem: Filter by category, name, summary, techStack
        Mem-->>Svc: Product Records
    end
    Svc-->>Client: 200 OK { storage, count, data[] }

    Client->>Svc: POST /api/v1/products (or DELETE /:slug)
    Svc->>Mongo: Persist / Delete (or update Memory Store)
    Svc-->>Client: Updated Record / 404 NotFoundException
```

---

## Features

- **10 Multi-Vendor Stores & 200 Auto-Seeded Products (`catalog/src/products/stores.seed.ts`):**
  - **1 Official Store (`Compastian Official`):** 5 free open-source apps (`D-Slim`, `TVKu`, `Ketuk2x`, `MyNotes`, `Automation Builder`) + 6 core services + 9 official offerings (**20 items**).
  - **9 Simulated Merchant Stores:** Nusantara Web Studio, Karya Mobile Labs, AutoBot Indonesia, KasirKita POS, Kreatif UI Kit, Moment Digital, Akademia Digital, DataBijak Analytics, Solusi IT Nusantara (**20 items each = 200 total**).
  - **REST Endpoints:** `GET/POST /api/v1/stores`, `GET/POST /api/v1/products` (supports `?storeId=`), `GET/POST /api/v1/chats` (real **2-way Buyer ↔ Seller** negotiation persistence accepting `sender: 'buyer' | 'seller'`).
- **Input & Security Validation (`v0.2.1`):**
  - Strict URL protocol whitelist (`http://` / `https://` only) rejecting `javascript:` / `data:` URLs with `HTTP 400`.
  - HTML tag stripping (`<` / `>`), length caps, digits-only WhatsApp sanitization, and numeric price bounds (`0..1_000_000_000`) on `POST /stores`, `POST /products`, and `POST /chats`.
- **Buyer & Seller Authentication (`v0.2.2`):**
  - `POST /api/v1/auth/register` (`role: 'buyer' | 'seller'`, **auto-creates store** for sellers), `POST /api/v1/auth/login`, `GET /api/v1/auth/me`.
  - Uses Node built-in `crypto.scryptSync` + per-user salt + `timingSafeEqual` + signed HMAC-SHA256 tokens.
  - **Pre-seeded Demo Accounts (password: `demo1234`):**
    - Buyer: `buyer@compastian.com`
    - Seller Official (`Compastian Official`): `seller@compastian.com`
    - Seller Mitra (`Nusantara Web Studio`): `raka@nusantara.id`
- **11 Core Featured Items (`catalog/src/products/seed.data.ts`):**
  - **5 Free / Open-Source Apps:** `D-Slim`, `TVKu`, `Ketuk2x`, `MyNotes & FX Radar`, `Automation Builder Studio`.
  - **6 Custom Services (`Layanan & Jasa`):** Website & Landing Page, Enterprise Web/ERP/CRM, Mobile Android/Expo, Telegram Bot & Automation, Desktop App, and Digital Event Invitation.
- **Idempotent MongoDB Seeding:** Uses `updateOne(..., { $setOnInsert: item }, { upsert: true })` on startup so missing items are seeded automatically without duplicates.
- **Graceful Fallback:** Automatically switches to `memory-fallback` when MongoDB is unavailable during lightweight local dev.
- **REST Endpoints (Port `8201`):**
  - `GET /api/v1/products` (supports `?q=` search & `?category=` filter)
  - `GET /api/v1/products/:slug`
  - `GET /api/v1/categories`
  - `POST /api/v1/products`
  - `DELETE /api/v1/products/:slug`
  - `GET /health`

---

## Setup Tutorial

### Option A — With Docker (Recommended)

**Prerequisites:** Docker Desktop / Docker Engine + Compose v2.

```bash
# 1. Clone repo
git clone https://github.com/danu-septi-adi/product-catalog-nestjs-mongodb.git
cd product-catalog-nestjs-mongodb

# 2. Create shared ecosystem network (once)
docker network create compastian_mesh

# 3. Build and start Catalog API (connects to mongodb:27017 on compastian_mesh)
docker compose up -d --build

# 4. Verify live MongoDB connection & 11 seeded items
curl http://localhost:8201/api/v1/products
```

### Option B — Without Docker (Local Node.js)

**Prerequisites:** Node.js `20+` (MongoDB optional — automatically uses `memory-fallback` when offline).

```bash
# 1. Clone & install dependencies
git clone https://github.com/danu-septi-adi/product-catalog-nestjs-mongodb.git
cd product-catalog-nestjs-mongodb/catalog
npm install

# 2. Development mode (hot reload)
npm run start:dev

# 3. Production build & run
npm run build
npm run start:prod
```

Verify: `http://localhost:8201/api/v1/products` (returns `storage: "mongodb"` or `"memory-fallback"`).

## License

Released under the **[MIT License](./LICENSE)** © 2026 **Danu Septi Adi (Compastian Group)**.
