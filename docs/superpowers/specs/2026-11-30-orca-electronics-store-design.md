# Orca Electronics Store — Design Specification

**Date:** 2026-11-30  
**Store Name:** Orca  
**Status:** Draft (pending user approval)

---

## 1. Intent & Why

Build **Orca**, a complete demo/capstone e-commerce web application for selling electronics (**Điện thoại**, **Laptop**, **MacBook**). The goal is to deliver a realistic, end-to-end online shopping and store management experience running locally with persistent data—covering product discovery, variant selection, customer authentication, shopping cart, simulated checkout, order tracking, and an admin dashboard.

---

## 2. Goals, Non-Goals, and Anti-Goals

### Goals
- **Complete customer shopping flow:** Browse by category, search, filter (brand, price range, sort), inspect product details and technical specs, select hardware variants (color, RAM/SSD), manage cart, authenticate, and place orders.
- **Customer accounts:** Registration, login/logout, profile auto-fill at checkout, and personal order history (`/orders`).
- **Simulated payments:** Support **COD** (Cash on Delivery) and **VietQR** (simulated bank transfer QR with confirmation step).
- **Order tracking:** Customers can view their own orders and look up order status by order code + phone number.
- **Admin management (`/admin`):** Role-protected dashboard for store admins to view summary metrics, update order/payment statuses, and create/edit/delete products and variant stock.
- **Persistent local database:** All products, variants, users, and orders are stored in SQLite so state survives page reloads and server restarts.

### Non-Goals
- Real payment gateway integration (VNPay, MoMo, Stripe) or live bank webhook verification.
- Real email/SMS OTP verification or password-reset email delivery.
- Third-party shipping carrier API integration (GHN, GHTK).
- Production cloud deployment, multi-storefront tenancy, or CDN image hosting.

### Anti-Goals
- Storing orders/products solely in browser `localStorage` (breaks persistence across browsers and lacks real backend APIs).
- Requiring external database servers (PostgreSQL/MySQL/Docker) that complicate local single-command startup.
- Broken placeholder images or unauthenticated access to `/admin`.

---

## 3. Constraints

- **Environment:** Windows local machine with Node.js v26.13.0 and npm 11.20.0.
- **Startup:** Must run cleanly with a single local dev/start workflow (`npm run dev` / `npm run build`) and automatically initialize/seed the SQLite database if empty.
- **Language & Formatting:** All customer-facing and admin UI copy in Vietnamese; prices formatted in VND (e.g., `24.990.000 ₫`).
- **Brand:** Store name is **Orca**.

---

## 4. Approaches Considered

1. **Next.js (App Router) + Tailwind CSS + SQLite *(Selected)***
   - *How it works:* Unified TypeScript full-stack app where UI pages and backend API routes/Server Actions live together, backed by a local SQLite database file.
   - *Trade-offs:* Single project, single command to run, real database persistence, easy to evolve into production. Slightly heavier initial dev compilation than Vite.
2. **React (Vite) + Express API + SQLite**
   - *How it works:* Separate `client/` and `server/` apps communicating via REST.
   - *Trade-offs:* Clear frontend/backend separation, but requires managing two processes and duplicating/sharing API types manually.
3. **React (Vite) + Tailwind CSS + `localStorage`**
   - *How it works:* Pure frontend with browser storage.
   - *Trade-offs:* Fastest to prototype, but no real backend/API or cross-browser persistence.

**Decision:** Approach 1 was selected by the user for its single-project simplicity combined with real full-stack persistence.

---

## 5. System Design

### 5.1 Tech Stack
- **Framework:** Next.js (App Router, TypeScript)
- **Styling:** Tailwind CSS
- **Database:** Local SQLite file (`prisma/dev.db` or `data/orca.db`)
- **Auth:** Email + password with salted password hashing (`bcryptjs` or Node `crypto.scryptSync`) and HTTP-only HMAC-signed session cookies.

### 5.2 Data Model
- **`users`**: `id`, `name`, `email` (unique), `password_hash`, `phone`, `address`, `role` (`CUSTOMER` | `ADMIN`), `created_at`
- **`products`**: `id`, `slug` (unique), `name`, `brand`, `category` (`PHONE` | `LAPTOP` | `MACBOOK`), `description`, `specs_json` (key-value technical specs), `base_price`, `original_price`, `image_url`, `is_featured`, `is_active`, `created_at`
- **`product_variants`**: `id`, `product_id`, `sku` (unique), `color`, `storage`, `ram`, `price`, `stock`, `image_url`
- **`orders`**: `id`, `order_code` (unique, e.g., `ORCA-YYYYMMDD-XXXX`), `user_id` (FK to `users`), `customer_name`, `customer_phone`, `shipping_address`, `note`, `payment_method` (`COD` | `VIETQR`), `payment_status` (`UNPAID` | `PAID`), `order_status` (`PENDING` | `PROCESSING` | `SHIPPING` | `COMPLETED` | `CANCELLED`), `total_amount`, `created_at`
- **`order_items`**: `id`, `order_id`, `product_id`, `variant_id`, `product_name`, `variant_label`, `unit_price`, `quantity`

### 5.3 Authentication & Access Control
- **Guest users** can browse, search, filter products, view details, and add items to their cart (persisted in client storage until checkout).
- **Checkout & Personal Orders** require an authenticated user. Unauthenticated users clicking Checkout are redirected to `/login?redirect=/checkout` while preserving their cart.
- **Admin routes (`/admin` and `/api/admin/*`)** require `role === 'ADMIN'`.
- **Seeded Demo Accounts** (displayed on `/login` for easy testing):
  - Customer demo account (`customer@orca.vn`)
  - Admin demo account (`admin@orca.vn`)

### 5.4 Pages & Core Flows
1. **Home & Catalog (`/` and `/category/[type]`):**
   - Sticky header with **Orca** branding, search bar, category links (`Điện thoại`, `Laptop`, `MacBook`), order lookup link (`/track`), cart badge/drawer, and user account menu.
   - Hero banner featuring flagship devices, quick category cards, featured products, and filterable product grid (category, brand, price range, sort by price/featured).
2. **Product Detail (`/products/[slug]`):**
   - Product image, variant selectors (color, RAM/SSD) that dynamically update price, SKU, and available stock, technical specifications table, and **Thêm vào giỏ** / **Mua ngay** actions.
3. **Auth (`/login`, `/register`):**
   - Email/password forms with validation and one-click "Điền tài khoản demo" helpers.
4. **Cart & Checkout (`/cart`, `/checkout`):**
   - Cart management (increment, decrement, remove, stock validation).
   - Checkout pre-fills customer name, phone, and address from the logged-in user profile; supports `COD` or `VIETQR` (displays simulated QR transfer card with order code & amount, plus a confirmation button to mark simulated payment as paid).
   - Submitting an order atomically validates stock, decrements `product_variants.stock`, creates the `orders` and `order_items` records, clears the cart, and redirects to `/orders/[order_code]`.
5. **Customer Orders & Tracking (`/orders`, `/orders/[order_code]`, `/track`):**
   - `/orders`: Lists all orders belonging to the logged-in customer.
   - `/orders/[order_code]`: Shows status stepper (`Chờ xác nhận` → `Đang xử lý` → `Đang giao` → `Hoàn thành`), item breakdown, and payment status.
   - `/track`: Lookup form by `order_code` + `phone` for quick status checking.
6. **Admin Dashboard (`/admin`):**
   - Summary KPIs: Total revenue (excluding cancelled orders), pending order count, total active products, low-stock variants.
   - **Quản lý đơn hàng:** Filterable table of all orders, expandable/modal order details, dropdown/buttons to transition `order_status` and `payment_status`.
   - **Quản lý sản phẩm:** Table of products with Create / Edit / Soft-delete (toggle active) capabilities, including variant pricing and stock editing.

### 5.5 Seed Data & Visuals
- Seeded with 12–15 realistic products across **Điện thoại** (iPhone, Samsung, Xiaomi), **Laptop** (ASUS, Dell, Lenovo), and **MacBook** (MacBook Air & Pro M-series), each with 2–4 variants and realistic Vietnamese specs.
- Product visuals use clean local SVG/static assets bundled in `public/` so all images load reliably offline without external URL breakage.
- Aesthetic: Clean, high-contrast tech retail palette—crisp white/slate backgrounds, Orca deep navy/black (`#0F172A`) primary, ocean cyan (`#0284C7`) accent.

---

## 6. What's Left to the Builder

- Exact choice of SQLite driver/ORM compatible with Node.js v26 on Windows (e.g., `node:sqlite`, `better-sqlite3`, or `prisma`), verified during setup.
- Exact UI component structure, icon library (e.g., `lucide-react`), and responsive layout breakpoints.
- Exact copy and product specifications for the 12–15 seeded items.
