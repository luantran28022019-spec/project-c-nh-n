# Orca Electronics Store Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build **Orca**, a complete full-stack electronics e-commerce demo web application (Điện thoại, Laptop, MacBook) with customer accounts, shopping cart, simulated checkout (COD & VietQR), order tracking, and an admin management dashboard.

**Architecture:** Single Next.js App Router (TypeScript) application using Tailwind CSS for UI and Node.js built-in `node:sqlite` (`DatabaseSync`) for persistent local SQLite storage with automatic schema initialization and seeding. Authentication uses salted `scrypt` password hashes and HMAC-SHA256 signed HTTP-only session cookies.

**Tech Stack:** Next.js (App Router, TypeScript), Tailwind CSS, `node:sqlite` (`DatabaseSync`), `lucide-react`, Vitest.

**Spec:** [2026-11-30-orca-electronics-store-design.md](file:///d:/vibecode/docs/superpowers/specs/2026-11-30-orca-electronics-store-design.md)

## Global Constraints

- Runs on Windows with Node.js v26.13.0 and npm 11.20.0.
- Single-command local startup (`npm run dev` / `npm run build`) with zero external database servers required.
- Auto-initializes and seeds SQLite database when empty.
- All customer-facing and admin UI copy in Vietnamese; prices formatted in VND (e.g., `24.990.000 ₫`).
- Store brand name is **Orca**.

## Review Focus

- **Insufficient stock / concurrent checkout:** Submitting an order when requested quantity exceeds `product_variants.stock` must fail atomically without decrementing any variant stock or creating a partial order.
- **Unauthenticated checkout & `/admin` access:** Calling `POST /api/orders` without a valid session must return `401`; calling `/api/admin/*` with a `CUSTOMER` session must return `403`.
- **Tampered session cookie:** Modifying the signed session cookie payload or signature must be rejected cleanly and treated as unauthenticated.
- **Order tracking privacy:** `GET /api/orders/track` must require both `order_code` and matching `phone` so strangers cannot enumerate orders by code alone.
- **Cancelled orders in admin revenue:** `getAdminStats()` must exclude `CANCELLED` orders from total revenue.

---

### Task 1: Project Scaffolding, SQLite Database & Seed Data

**Files:**
- Create: `package.json`, `tsconfig.json`, `next.config.ts`, `vitest.config.ts`, `src/app/layout.tsx`, `src/app/globals.css`
- Create: `src/lib/types.ts`
- Create: `src/lib/db.ts`
- Create: `src/lib/seed.ts`
- Create: `public/images/products/*.svg` (clean local product category/device SVG illustrations)
- Test: `tests/db.test.ts`

**Interfaces:**
- Produces:
  - `src/lib/types.ts`: `UserRole`, `ProductCategory`, `PaymentMethod`, `PaymentStatus`, `OrderStatus`, `User`, `Product`, `ProductVariant`, `Order`, `OrderItem`
  - `src/lib/db.ts`: `getDb(): DatabaseSync`, `initSchema(db: DatabaseSync): void`
  - `src/lib/seed.ts`: `seedDatabase(db: DatabaseSync): void`

- [ ] **Step 1: Scaffold Next.js project and install dependencies**
  - Initialize Next.js (TypeScript, Tailwind CSS, App Router, `src/` directory) without overwriting `docs/` or `.agents/`.
  - Install `lucide-react` and dev dependencies `vitest`, `@vitejs/plugin-react`.
  - Configure `vitest.config.ts` with `@/*` path alias to `./src/*`.

- [ ] **Step 2: Write the failing test for database schema & seeding**
  - In `tests/db.test.ts`:
    - `test_init_schema_and_seed_creates_products_and_demo_users`: creates an in-memory `DatabaseSync(':memory:')`, calls `initSchema(db)` and `seedDatabase(db)`, asserts `products` count >= 12 (covering `PHONE`, `LAPTOP`, `MACBOOK`), `product_variants` count >= 24, and both `customer@orca.vn` (`CUSTOMER`) and `admin@orca.vn` (`ADMIN`) exist.
    - `test_seed_is_idempotent`: calling `seedDatabase(db)` twice does not duplicate rows or throw.

- [ ] **Step 3: Run test to verify it fails**
  - Run: `npx vitest run tests/db.test.ts`
  - Expected: FAIL (`Cannot find module '../src/lib/db'`)

- [ ] **Step 4: Implement `src/lib/types.ts`, `src/lib/db.ts`, `src/lib/seed.ts`, and local SVG assets**
  - Define shared TypeScript types in `src/lib/types.ts`.
  - Implement `getDb()` (singleton opening `data/orca.db`, enabling `PRAGMA foreign_keys = ON`, calling `initSchema` + `seedDatabase`) and `initSchema(db)` in `src/lib/db.ts`.
  - Implement `seedDatabase(db)` in `src/lib/seed.ts` with 12–15 realistic products (iPhone, Samsung, Xiaomi, ASUS, Dell, Lenovo, MacBook Air/Pro), variants, specs JSON, and demo users (`customer@orca.vn` / `123456`, `admin@orca.vn` / `admin123`).
  - Generate clean SVG product images under `public/images/products/`.

- [ ] **Step 5: Run test to verify it passes**
  - Run: `npx vitest run tests/db.test.ts`
  - Expected: PASS (all assertions green)

- [ ] **Step 6: Commit**
  - Commit scaffolding, DB layer, seed data, and tests.

---

### Task 2: Authentication, Session Cookies & Role Guards

**Files:**
- Create: `src/lib/auth.ts`
- Create: `src/app/api/auth/register/route.ts`
- Create: `src/app/api/auth/login/route.ts`
- Create: `src/app/api/auth/logout/route.ts`
- Create: `src/app/api/auth/me/route.ts`
- Create: `src/app/login/page.tsx`
- Create: `src/app/register/page.tsx`
- Test: `tests/auth.test.ts`

**Interfaces:**
- Consumes: `getDb()` from `src/lib/db.ts`, `User`, `UserRole` from `src/lib/types.ts`
- Produces:
  - `src/lib/auth.ts`: `hashPassword(password: string): string`, `verifyPassword(password: string, stored: string): boolean`, `signSessionToken(payload: SessionPayload): string`, `verifySessionToken(token: string): SessionPayload | null`, `getSessionUser(): Promise<Omit<User, 'password_hash'> | null>`

- [ ] **Step 1: Write the failing tests for auth & session security**
  - In `tests/auth.test.ts`:
    - `test_hash_and_verify_password`: verifies matching password returns `true`, wrong password returns `false`.
    - `test_sign_and_verify_session_token_rejects_tampering`: verifies valid token decodes `userId` and `role`, and a modified character in payload or signature returns `null`.
    - `test_register_and_login_flow`: registers a new customer in an in-memory DB, verifies duplicate email throws/rejects, and login returns user without `password_hash`.

- [ ] **Step 2: Run test to verify it fails**
  - Run: `npx vitest run tests/auth.test.ts`
  - Expected: FAIL

- [ ] **Step 3: Implement `src/lib/auth.ts` and `/api/auth/*` routes**
  - Use Node `crypto.scryptSync` + `timingSafeEqual` for passwords and HMAC-SHA256 for session cookies (`orca_session`, `httpOnly`, `sameSite: 'lax'`).
  - Implement `register`, `login`, `logout`, and `me` route handlers with Vietnamese error messages.

- [ ] **Step 4: Build `/login` and `/register` pages**
  - Clean Orca-branded auth forms, redirect support (`?redirect=/checkout`), and one-click demo credential fill buttons (`Khách hàng demo`, `Admin demo`) on `/login`.

- [ ] **Step 5: Run tests to verify they pass**
  - Run: `npx vitest run tests/auth.test.ts`
  - Expected: PASS

- [ ] **Step 6: Commit**
  - Commit auth module, API routes, and login/register pages.

---

### Task 3: Product Catalog, Filtering, Search & Product Detail

**Files:**
- Create: `src/lib/format.ts`
- Create: `src/lib/products.ts`
- Create: `src/app/api/products/route.ts`
- Create: `src/app/api/products/[slug]/route.ts`
- Create: `src/components/Navbar.tsx`
- Create: `src/components/Footer.tsx`
- Create: `src/components/ProductCard.tsx`
- Create: `src/components/ProductDetailClient.tsx`
- Create: `src/app/page.tsx`
- Create: `src/app/category/[type]/page.tsx`
- Create: `src/app/products/[slug]/page.tsx`
- Test: `tests/products.test.ts`

**Interfaces:**
- Consumes: `getDb()` from `src/lib/db.ts`, `Product`, `ProductVariant`, `ProductCategory` from `src/lib/types.ts`
- Produces:
  - `src/lib/format.ts`: `formatVND(amount: number): string`
  - `src/lib/products.ts`: `listProducts(db, filters): ProductWithVariants[]`, `getProductBySlug(db, slug): ProductWithVariants | null`

- [ ] **Step 1: Write the failing tests for product queries & VND formatting**
  - In `tests/products.test.ts`:
    - `test_format_vnd`: `formatVND(24990000)` formats cleanly with `₫`.
    - `test_list_products_filters_by_category_brand_price_and_search`: verifies filtering by `category: 'MACBOOK'`, `brand`, `minPrice`/`maxPrice`, `search`, and `sort: 'price_asc' | 'price_desc'`.
    - `test_get_product_by_slug_returns_variants_and_specs`: verifies variants array and parsed specs are returned, and unknown slug returns `null`.

- [ ] **Step 2: Run test to verify it fails**
  - Run: `npx vitest run tests/products.test.ts`
  - Expected: FAIL

- [ ] **Step 3: Implement `src/lib/format.ts`, `src/lib/products.ts`, and `/api/products/*`**
  - Implement parameterized SQLite queries in `src/lib/products.ts` and expose `GET /api/products` and `GET /api/products/[slug]`.

- [ ] **Step 4: Build Storefront UI (`Navbar`, `Footer`, `ProductCard`, Home, Category, Product Detail)**
  - Implement responsive `Navbar` (Orca logo, search bar, category links, `/track`, cart badge, user account dropdown) and `Footer`.
  - Implement `/` Home page (Hero banner, category cards, featured products, interactive filter/sort product grid) and `/category/[type]`.
  - Implement `/products/[slug]` with `ProductDetailClient` (interactive color & RAM/SSD variant selector updating price, SKU, and stock live; specs table; Add to Cart & Buy Now).

- [ ] **Step 5: Run tests to verify they pass**
  - Run: `npx vitest run tests/products.test.ts`
  - Expected: PASS

- [ ] **Step 6: Commit**
  - Commit product catalog, API, and storefront pages.

---

### Task 4: Shopping Cart, Checkout & Order Tracking

**Files:**
- Create: `src/context/CartContext.tsx`
- Modify: `src/app/layout.tsx` (wrap with `CartProvider` and `Navbar`/`Footer`)
- Create: `src/lib/orders.ts`
- Create: `src/app/api/orders/route.ts`
- Create: `src/app/api/orders/[code]/route.ts`
- Create: `src/app/api/orders/track/route.ts`
- Create: `src/app/cart/page.tsx`
- Create: `src/app/checkout/page.tsx`
- Create: `src/app/orders/page.tsx`
- Create: `src/app/orders/[code]/page.tsx`
- Create: `src/app/track/page.tsx`
- Test: `tests/orders.test.ts`

**Interfaces:**
- Consumes: `getDb()` from `src/lib/db.ts`, `getSessionUser()` from `src/lib/auth.ts`, `formatVND()` from `src/lib/format.ts`
- Produces:
  - `src/context/CartContext.tsx`: `CartProvider`, `useCart()` (`items`, `addItem`, `updateQuantity`, `removeItem`, `clearCart`, `totalAmount`, `totalItems`)
  - `src/lib/orders.ts`: `createOrder(db, userId, input): OrderWithItems`, `listUserOrders(db, userId): OrderWithItems[]`, `getOrderByCode(db, code, requester): OrderWithItems | null`, `trackOrder(db, code, phone): OrderWithItems | null`

- [ ] **Step 1: Write the failing tests for atomic order creation & tracking**
  - In `tests/orders.test.ts`:
    - `test_create_order_decrements_stock_and_calculates_total`: places an order with 2 items, verifies `order_code` starts with `ORCA-`, `total_amount` matches sum of `unit_price * quantity`, and `product_variants.stock` is decremented.
    - `test_create_order_fails_atomically_on_insufficient_stock`: requests quantity > stock for second item; asserts error is thrown and first item's stock remains unchanged.
    - `test_track_order_requires_matching_phone`: returns order when `order_code` + `phone` match, returns `null` when phone mismatches.

- [ ] **Step 2: Run test to verify it fails**
  - Run: `npx vitest run tests/orders.test.ts`
  - Expected: FAIL

- [ ] **Step 3: Implement `src/lib/orders.ts`, `/api/orders/*`, and `CartContext`**
  - Wrap `createOrder` in SQLite `BEGIN IMMEDIATE` / `COMMIT` / `ROLLBACK` transaction.
  - Enforce authentication in `POST /api/orders`, `GET /api/orders`, and `GET /api/orders/[code]` (owner or `ADMIN`).

- [ ] **Step 4: Build `/cart`, `/checkout`, `/orders`, `/orders/[code]`, and `/track` pages**
  - `/cart`: item list, quantity controls, summary, checkout button.
  - `/checkout`: redirects guests to `/login?redirect=/checkout`, pre-fills user profile, supports `COD` and `VIETQR` (simulated QR transfer modal/panel with "Tôi đã chuyển khoản" button).
  - `/orders`, `/orders/[code]`: customer order history and visual status stepper.
  - `/track`: public order lookup form by order code + phone.

- [ ] **Step 5: Run tests to verify they pass**
  - Run: `npx vitest run tests/orders.test.ts`
  - Expected: PASS

- [ ] **Step 6: Commit**
  - Commit cart, checkout, and order tracking features.

---

### Task 5: Admin Dashboard (Orders & Products Management) & Final Verification

**Files:**
- Create: `src/lib/admin.ts`
- Create: `src/app/api/admin/stats/route.ts`
- Create: `src/app/api/admin/orders/route.ts`
- Create: `src/app/api/admin/orders/[id]/route.ts`
- Create: `src/app/api/admin/products/route.ts`
- Create: `src/app/api/admin/products/[id]/route.ts`
- Create: `src/app/admin/page.tsx`
- Test: `tests/admin.test.ts`

**Interfaces:**
- Consumes: `getDb()` from `src/lib/db.ts`, `getSessionUser()` from `src/lib/auth.ts`
- Produces:
  - `src/lib/admin.ts`: `getAdminStats(db)`, `listAllOrders(db, status?)`, `updateOrderStatus(db, orderId, orderStatus, paymentStatus?)`, `createProduct(db, input)`, `updateProduct(db, id, input)`

- [ ] **Step 1: Write the failing tests for admin stats, order updates & product CRUD**
  - In `tests/admin.test.ts`:
    - `test_admin_stats_excludes_cancelled_orders_from_revenue`: creates a `COMPLETED` order and a `CANCELLED` order; verifies `totalRevenue` only counts non-cancelled orders.
    - `test_update_order_status_persists`: updates order to `SHIPPING` and `PAID`, verifies updated fields.
    - `test_create_and_update_product_with_variants`: creates a new product with variants, updates stock and `is_active`, verifies persistence.

- [ ] **Step 2: Run test to verify it fails**
  - Run: `npx vitest run tests/admin.test.ts`
  - Expected: FAIL

- [ ] **Step 3: Implement `src/lib/admin.ts` and `/api/admin/*` routes (all guarded with `role === 'ADMIN'`)**
  - Return `401` if unauthenticated, `403` if `role !== 'ADMIN'`.

- [ ] **Step 4: Build `/admin` dashboard page**
  - Summary KPI cards (Doanh thu, Đơn chờ duyệt, Tổng sản phẩm, Sắp hết hàng).
  - Orders tab: filter by status, inspect items, update `order_status` & `payment_status`.
  - Products tab: list products, add/edit modal (name, brand, category, base/original price, specs, variants & stock), toggle active/inactive.

- [ ] **Step 5: Run full test suite and production build check**
  - Run: `npx vitest run`
  - Expected: ALL PASS
  - Run: `npm run build`
  - Expected: Build succeeds with 0 TypeScript or Next.js errors.

- [ ] **Step 6: Commit**
  - Commit admin dashboard, tests, and final verified build.
