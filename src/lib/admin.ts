import crypto from 'node:crypto';
import type { DatabaseSync, SQLInputValue } from 'node:sqlite';
import type { OrderWithItems } from './orders';
import type { ProductWithVariants } from './products';
import type {
  Order,
  OrderItem,
  OrderStatus,
  PaymentStatus,
  Product,
  ProductCategory,
  ProductVariant,
} from './types';

export interface AdminStats {
  totalRevenue: number;
  pendingOrders: number;
  totalActiveProducts: number;
  lowStockVariants: number;
}

export interface AdminVariantInput {
  id?: number;
  sku?: string;
  color: string;
  storage: string;
  ram: string;
  price: number;
  stock: number;
  imageUrl?: string;
}

export interface AdminProductInput {
  name: string;
  slug?: string;
  brand: string;
  category: ProductCategory;
  description: string;
  specs?: Record<string, string>;
  basePrice: number;
  originalPrice?: number;
  imageUrl?: string;
  isFeatured?: boolean;
  isActive?: boolean;
  variants: AdminVariantInput[];
}

export class AdminValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'AdminValidationError';
  }
}

const VALID_ORDER_STATUSES: ReadonlySet<OrderStatus> = new Set([
  'PENDING',
  'PROCESSING',
  'SHIPPING',
  'COMPLETED',
  'CANCELLED',
]);

const VALID_PAYMENT_STATUSES: ReadonlySet<PaymentStatus> = new Set([
  'UNPAID',
  'PAID',
]);

const VALID_CATEGORIES: ReadonlySet<ProductCategory> = new Set([
  'PHONE',
  'LAPTOP',
  'MACBOOK',
]);

function slugify(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'orca-product';
}

function generateUniqueSlug(db: DatabaseSync, base: string): string {
  const root = slugify(base);
  const existing = db
    .prepare('SELECT id FROM products WHERE slug = ?')
    .get(root) as { id: number } | undefined;
  if (!existing) return root;

  for (let i = 2; i < 100; i++) {
    const candidate = `${root}-${i}`;
    const row = db
      .prepare('SELECT id FROM products WHERE slug = ?')
      .get(candidate) as { id: number } | undefined;
    if (!row) return candidate;
  }

  return `${root}-${crypto.randomBytes(2).toString('hex')}`;
}

function generateSku(slug: string, variant: AdminVariantInput): string {
  const prefix = slug.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8) || 'ORCA';
  const suffix = crypto.randomBytes(3).toString('hex').toUpperCase();
  const storagePart = variant.storage.replace(/[^A-Za-z0-9]/g, '').toUpperCase().slice(0, 6);
  return `${prefix}-${storagePart || 'STD'}-${suffix}`;
}

function parseSpecs(specsJson: string): Record<string, string> {
  try {
    const parsed = JSON.parse(specsJson) as unknown;
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return parsed as Record<string, string>;
    }
    return {};
  } catch {
    return {};
  }
}

function getProductWithVariantsById(
  db: DatabaseSync,
  productId: number,
): ProductWithVariants | null {
  const product = db
    .prepare('SELECT * FROM products WHERE id = ?')
    .get(productId) as Product | undefined;

  if (!product) return null;

  const variants = (
    db
      .prepare('SELECT * FROM product_variants WHERE product_id = ? ORDER BY price ASC, id ASC')
      .all(productId) as unknown as ProductVariant[]
  ).map((v) => ({ ...v }));

  return {
    ...product,
    specs: parseSpecs(product.specs_json),
    variants,
  };
}

function attachOrderItems(db: DatabaseSync, orders: Order[]): OrderWithItems[] {
  if (orders.length === 0) return [];
  const selectItems = db.prepare(
    'SELECT * FROM order_items WHERE order_id = ? ORDER BY id ASC',
  );
  return orders.map((order) => ({
    ...order,
    items: (selectItems.all(order.id) as unknown as OrderItem[]).map((item) => ({
      ...item,
    })),
  }));
}

export function getAdminStats(db: DatabaseSync): AdminStats {
  const revenueRow = db
    .prepare(
      "SELECT COALESCE(SUM(total_amount), 0) AS total FROM orders WHERE order_status != 'CANCELLED'",
    )
    .get() as { total: number };

  const pendingRow = db
    .prepare(
      "SELECT COUNT(*) AS cnt FROM orders WHERE order_status = 'PENDING'",
    )
    .get() as { cnt: number };

  const activeProductsRow = db
    .prepare('SELECT COUNT(*) AS cnt FROM products WHERE is_active = 1')
    .get() as { cnt: number };

  const lowStockRow = db
    .prepare(
      `SELECT COUNT(*) AS cnt
       FROM product_variants pv
       JOIN products p ON p.id = pv.product_id
       WHERE p.is_active = 1 AND pv.stock <= 5`,
    )
    .get() as { cnt: number };

  return {
    totalRevenue: Number(revenueRow.total ?? 0),
    pendingOrders: Number(pendingRow.cnt ?? 0),
    totalActiveProducts: Number(activeProductsRow.cnt ?? 0),
    lowStockVariants: Number(lowStockRow.cnt ?? 0),
  };
}

export function listAllOrders(
  db: DatabaseSync,
  statusFilter?: OrderStatus,
): OrderWithItems[] {
  if (statusFilter && !VALID_ORDER_STATUSES.has(statusFilter)) {
    throw new AdminValidationError('Trạng thái đơn hàng không hợp lệ');
  }

  const orders = statusFilter
    ? (db
        .prepare(
          'SELECT * FROM orders WHERE order_status = ? ORDER BY created_at DESC, id DESC',
        )
        .all(statusFilter) as unknown as Order[])
    : (db
        .prepare('SELECT * FROM orders ORDER BY created_at DESC, id DESC')
        .all() as unknown as Order[]);

  return attachOrderItems(db, orders);
}

export function updateOrderStatus(
  db: DatabaseSync,
  orderId: number,
  orderStatus: OrderStatus,
  paymentStatus?: PaymentStatus,
): OrderWithItems | null {
  if (!VALID_ORDER_STATUSES.has(orderStatus)) {
    throw new AdminValidationError('Trạng thái đơn hàng không hợp lệ');
  }
  if (paymentStatus !== undefined && !VALID_PAYMENT_STATUSES.has(paymentStatus)) {
    throw new AdminValidationError('Trạng thái thanh toán không hợp lệ');
  }

  const existing = db
    .prepare('SELECT * FROM orders WHERE id = ?')
    .get(orderId) as Order | undefined;

  if (!existing) {
    return null;
  }

  if (paymentStatus !== undefined) {
    db.prepare(
      'UPDATE orders SET order_status = ?, payment_status = ? WHERE id = ?',
    ).run(orderStatus, paymentStatus, orderId);
  } else {
    db.prepare('UPDATE orders SET order_status = ? WHERE id = ?').run(
      orderStatus,
      orderId,
    );
  }

  const updated = db
    .prepare('SELECT * FROM orders WHERE id = ?')
    .get(orderId) as unknown as Order;
  const items = db
    .prepare('SELECT * FROM order_items WHERE order_id = ? ORDER BY id ASC')
    .all(orderId) as unknown as OrderItem[];

  return {
    ...updated,
    items,
  };
}

function validateVariants(variants: AdminVariantInput[]): void {
  if (!Array.isArray(variants) || variants.length === 0) {
    throw new AdminValidationError('Sản phẩm phải có ít nhất 1 phiên bản');
  }
  for (const v of variants) {
    if (!v.color?.trim() || !v.storage?.trim() || !v.ram?.trim()) {
      throw new AdminValidationError(
        'Mỗi phiên bản phải có đầy đủ màu sắc, dung lượng và RAM',
      );
    }
    if (!Number.isFinite(v.price) || v.price <= 0) {
      throw new AdminValidationError('Giá phiên bản phải lớn hơn 0');
    }
    if (!Number.isInteger(v.stock) || v.stock < 0) {
      throw new AdminValidationError('Tồn kho phiên bản không hợp lệ');
    }
  }
}

export function createProductWithVariants(
  db: DatabaseSync,
  input: AdminProductInput,
): ProductWithVariants {
  const name = input.name?.trim() ?? '';
  const brand = input.brand?.trim() ?? '';
  const description = input.description?.trim() ?? '';

  if (!name) {
    throw new AdminValidationError('Vui lòng nhập tên sản phẩm');
  }
  if (!brand) {
    throw new AdminValidationError('Vui lòng nhập thương hiệu');
  }
  if (!VALID_CATEGORIES.has(input.category)) {
    throw new AdminValidationError('Danh mục sản phẩm không hợp lệ');
  }
  if (!Number.isFinite(input.basePrice) || input.basePrice <= 0) {
    throw new AdminValidationError('Giá bán cơ bản phải lớn hơn 0');
  }

  validateVariants(input.variants);

  const originalPrice =
    input.originalPrice && input.originalPrice >= input.basePrice
      ? Math.round(input.originalPrice)
      : Math.round(input.basePrice);
  const basePrice = Math.round(input.basePrice);
  const imageUrl =
    input.imageUrl?.trim() || '/images/products/placeholder.svg';
  const specsJson = JSON.stringify(input.specs ?? {});
  const isFeatured = input.isFeatured ? 1 : 0;
  const isActive = input.isActive === false ? 0 : 1;

  db.exec('BEGIN IMMEDIATE');
  try {
    const slug = input.slug?.trim()
      ? generateUniqueSlug(db, input.slug.trim())
      : generateUniqueSlug(db, name);

    const productRes = db
      .prepare(
        `INSERT INTO products (
          slug, name, brand, category, description, specs_json,
          base_price, original_price, image_url, is_featured, is_active
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .run(
        slug,
        name,
        brand,
        input.category,
        description || name,
        specsJson,
        basePrice,
        originalPrice,
        imageUrl,
        isFeatured,
        isActive,
      );

    const productId = Number(productRes.lastInsertRowid);

    const insertVariant = db.prepare(
      `INSERT INTO product_variants (
        product_id, sku, color, storage, ram, price, stock, image_url
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    );

    for (const variant of input.variants) {
      const sku = variant.sku?.trim() || generateSku(slug, variant);
      insertVariant.run(
        productId,
        sku,
        variant.color.trim(),
        variant.storage.trim(),
        variant.ram.trim(),
        Math.round(variant.price),
        variant.stock,
        variant.imageUrl?.trim() || imageUrl,
      );
    }

    db.exec('COMMIT');

    const created = getProductWithVariantsById(db, productId);
    if (!created) {
      throw new Error('Không thể tải sản phẩm vừa tạo');
    }
    return created;
  } catch (err) {
    try {
      db.exec('ROLLBACK');
    } catch {
      // Ignore rollback errors
    }
    throw err;
  }
}

export function updateProductWithVariants(
  db: DatabaseSync,
  productId: number,
  input: Partial<AdminProductInput> & { isActive?: boolean },
): ProductWithVariants | null {
  const existing = db
    .prepare('SELECT * FROM products WHERE id = ?')
    .get(productId) as Product | undefined;

  if (!existing) {
    return null;
  }

  if (input.category !== undefined && !VALID_CATEGORIES.has(input.category)) {
    throw new AdminValidationError('Danh mục sản phẩm không hợp lệ');
  }
  if (
    input.basePrice !== undefined &&
    (!Number.isFinite(input.basePrice) || input.basePrice <= 0)
  ) {
    throw new AdminValidationError('Giá bán cơ bản phải lớn hơn 0');
  }
  if (input.variants !== undefined) {
    validateVariants(input.variants);
  }

  db.exec('BEGIN IMMEDIATE');
  try {
    const sets: string[] = [];
    const params: SQLInputValue[] = [];

    if (input.name !== undefined) {
      const trimmed = input.name.trim();
      if (!trimmed) throw new AdminValidationError('Tên sản phẩm không được trống');
      sets.push('name = ?');
      params.push(trimmed);
    }
    if (input.brand !== undefined) {
      const trimmed = input.brand.trim();
      if (!trimmed) throw new AdminValidationError('Thương hiệu không được trống');
      sets.push('brand = ?');
      params.push(trimmed);
    }
    if (input.category !== undefined) {
      sets.push('category = ?');
      params.push(input.category);
    }
    if (input.description !== undefined) {
      sets.push('description = ?');
      params.push(input.description.trim());
    }
    if (input.specs !== undefined) {
      sets.push('specs_json = ?');
      params.push(JSON.stringify(input.specs));
    }
    if (input.basePrice !== undefined) {
      sets.push('base_price = ?');
      params.push(Math.round(input.basePrice));
    }
    if (input.originalPrice !== undefined) {
      sets.push('original_price = ?');
      params.push(Math.round(input.originalPrice));
    }
    if (input.imageUrl !== undefined) {
      sets.push('image_url = ?');
      params.push(input.imageUrl.trim() || existing.image_url);
    }
    if (input.isFeatured !== undefined) {
      sets.push('is_featured = ?');
      params.push(input.isFeatured ? 1 : 0);
    }
    if (input.isActive !== undefined) {
      sets.push('is_active = ?');
      params.push(input.isActive ? 1 : 0);
    }

    if (sets.length > 0) {
      params.push(productId);
      db.prepare(`UPDATE products SET ${sets.join(', ')} WHERE id = ?`).run(
        ...params,
      );
    }

    if (input.variants !== undefined) {
      const updateVariantStmt = db.prepare(
        `UPDATE product_variants
         SET color = ?, storage = ?, ram = ?, price = ?, stock = ?, image_url = ?
         WHERE id = ? AND product_id = ?`,
      );
      const insertVariantStmt = db.prepare(
        `INSERT INTO product_variants (
          product_id, sku, color, storage, ram, price, stock, image_url
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      );

      const fallbackImage = input.imageUrl?.trim() || existing.image_url;

      for (const variant of input.variants) {
        if (variant.id) {
          const res = updateVariantStmt.run(
            variant.color.trim(),
            variant.storage.trim(),
            variant.ram.trim(),
            Math.round(variant.price),
            variant.stock,
            variant.imageUrl?.trim() || fallbackImage,
            variant.id,
            productId,
          );
          if (res.changes === 0) {
            const sku = variant.sku?.trim() || generateSku(existing.slug, variant);
            insertVariantStmt.run(
              productId,
              sku,
              variant.color.trim(),
              variant.storage.trim(),
              variant.ram.trim(),
              Math.round(variant.price),
              variant.stock,
              variant.imageUrl?.trim() || fallbackImage,
            );
          }
        } else {
          const sku = variant.sku?.trim() || generateSku(existing.slug, variant);
          insertVariantStmt.run(
            productId,
            sku,
            variant.color.trim(),
            variant.storage.trim(),
            variant.ram.trim(),
            Math.round(variant.price),
            variant.stock,
            variant.imageUrl?.trim() || fallbackImage,
          );
        }
      }
    }

    db.exec('COMMIT');

    return getProductWithVariantsById(db, productId);
  } catch (err) {
    try {
      db.exec('ROLLBACK');
    } catch {
      // Ignore rollback errors
    }
    throw err;
  }
}
