# Compastian Group — Product Catalog API (NestJS + MongoDB)

![NestJS](https://img.shields.io/badge/NestJS-TypeScript-E0234E?logo=nestjs&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-7-47A248?logo=mongodb&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-Multi--Stage-2496ED?logo=docker&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-green)

Product & Services Catalog microservice for the **Compastian Group** ecosystem — powering the Next.js Marketfront (`customer-portal-nextjs-ts`) with **auto-seeded products and services**, idempotent MongoDB upsert, and graceful in-memory fallback.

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

---

## Features

- **11 Auto-Seeded Catalog Items (`catalog/src/products/seed.data.ts`):**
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

## Quick Start (Docker)

```bash
# Ensure shared network exists (once)
docker network create compastian_mesh

# Build and start Catalog API (connects to mongodb:27017 on compastian_mesh)
docker compose up -d --build
```

Verify:

```bash
curl http://localhost:8201/api/v1/products
```

## Local Development

```bash
cd catalog
npm install
npm run start:dev
```

## License

Released under the **[MIT License](./LICENSE)** © 2026 **Danu Septi Adi (Compastian Group)**.
