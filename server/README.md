# Kinglet Furniture & Interior — Enterprise Backend API (`/server`)

Production-ready Node.js, Express, MySQL 8+, and Prisma ORM backend powering **Kinglet Bangladesh Ltd** (`https://www.kingletbd.com`).

---

## 1. Architecture & Modules

```text
server/
  src/
    app.js                       # Express app, Helmet, CORS, Gzip, Rate Limiters, OpenAPI docs
    db/prisma.js                 # Prisma Client singleton
    docs/openapi.js              # OpenAPI 3.0 spec & interactive Swagger UI (/api/docs)
    middleware/
      auth.js                    # JWT verify, optionalAuth, requireRole, requirePermission (RBAC)
      errorHandler.js            # Centralized error & 404 handling
      rateLimiter.js             # Multi-tier DDoS & brute-force rate limiting
    routes/                      # REST endpoints under /api/v1/*
    services/
      pricing.service.js         # Centralized coupon eligibility & non-stacking discount engine
      orderInventory.service.js  # Atomic checkout, idempotency, state machine & stock transactions
      payment.service.js         # SSLCommerz, bKash/Nagad, COD advance & webhook verification
      courier.service.js         # Steadfast Courier adapter
      imageProcessor.service.js  # Sharp WebP multi-size image optimization + magic-byte checks
      seo.service.js             # Sitemap, Google Merchant Feed, 301/302 Redirects
      settings.service.js        # Database-driven CMS, EMI & site configuration
      notification.service.js    # Admin & customer alerts, SMS & Email adapters
    utils/
      cache.js                   # In-memory TTL & prefix-invalidated cache
      logger.js                  # Structured JSON audit & error file logger (server/logs/)
  prisma/
    schema.prisma                # Normalized MySQL 8+ schema
    seed.js                      # Role, Permission, Shipping, Product & Admin seeder
  tests/                         # Automated integration, concurrency & security suites
```

---

## 2. Quick Start & Database Setup

```bash
cd server
npm install
cp .env.example .env
# Edit .env with your MySQL 8 DATABASE_URL and cryptographic JWT_SECRET

npx prisma generate
npx prisma db push        # Sync schema to MySQL 8
npm run db:seed           # Seed RBAC roles, permissions, categories, products & admin user
npm run dev               # Start API server on http://localhost:5000 (development watch mode)
npm start                 # Production mode
```

### Default Super Admin Account (Created by Seed)
* **Phone:** `+8801676900442`
* **Password:** `KingletAdmin@2026`
*(Change immediately in production via `/admin` or Customer Profile -> Change Password)*

---

## 3. API & Interactive Swagger Documentation
Once running, open:
* **Interactive Swagger UI:** `http://localhost:5000/api/docs`
* **OpenAPI 3.0 JSON:** `http://localhost:5000/api/openapi.json`
* **System Health Check:** `http://localhost:5000/health`
* **Architecture Audit:** `http://localhost:5000/api/v1/system/architecture`

---

## 4. Running Automated Tests

Ensure MySQL and the server (`npm run dev` or `npm start`) are running, then execute:

```bash
cd server
node tests/backend.test.js
node tests/inventory-order.test.js
node tests/cart-checkout-payment.test.js
node tests/customer-business.test.js
node tests/image-management.test.js
node tests/seo-management.test.js
node tests/security-hardening.test.js
node tests/verify-all-admin-endpoints.js
node tests/enterprise-edge-cases.test.js
```

---

## 5. Database Backup & Restore

```bash
# Run snapshot backup (retains 30 days)
node ../scripts/backup-restore.js backup

# Export full JSON archive via Admin API
GET /api/v1/admin/backup/export (Requires SUPER_ADMIN Bearer Token)
```
