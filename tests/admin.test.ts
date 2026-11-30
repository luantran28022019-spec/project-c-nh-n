import { describe, expect, it } from 'vitest';
import { DatabaseSync } from 'node:sqlite';
import { initSchema } from '@/lib/db';
import { seedDatabase } from '@/lib/seed';
import { createOrder } from '@/lib/orders';
import {
  createProductWithVariants,
  getAdminStats,
  listAllOrders,
  updateOrderStatus,
  updateProductWithVariants,
} from '@/lib/admin';

function createSeededDb(): DatabaseSync {
  const db = new DatabaseSync(':memory:');
  db.exec('PRAGMA foreign_keys = ON;');
  initSchema(db);
  seedDatabase(db);
  return db;
}

function getCustomerId(db: DatabaseSync): number {
  const user = db
    .prepare("SELECT id FROM users WHERE role = 'CUSTOMER' LIMIT 1")
    .get() as { id: number } | undefined;
  if (!user) throw new Error('Seeded customer not found');
  return user.id;
}

describe('admin module', () => {
  it('test_admin_stats_excludes_cancelled_orders_from_revenue', () => {
    const db = createSeededDb();
    const userId = getCustomerId(db);

    const variants = db
      .prepare('SELECT id, price, stock FROM product_variants WHERE stock >= 5 LIMIT 2')
      .all() as Array<{ id: number; price: number; stock: number }>;
    expect(variants.length).toBe(2);

    const [v1, v2] = variants;

    const completedOrder = createOrder(db, userId, {
      customerName: 'Trần Minh Tuấn',
      customerPhone: '0901112223',
      shippingAddress: '10 Lê Lợi, Quận 1, TP. HCM',
      paymentMethod: 'VIETQR',
      markPaid: true,
      items: [{ variantId: v1.id, quantity: 1 }],
    });

    const cancelledOrder = createOrder(db, userId, {
      customerName: 'Lê Thu Hà',
      customerPhone: '0904445556',
      shippingAddress: '20 Hai Bà Trưng, Hà Nội',
      paymentMethod: 'COD',
      items: [{ variantId: v2.id, quantity: 2 }],
    });

    updateOrderStatus(db, completedOrder.id, 'COMPLETED', 'PAID');
    updateOrderStatus(db, cancelledOrder.id, 'CANCELLED');

    const stats = getAdminStats(db);
    expect(stats.totalRevenue).toBe(completedOrder.total_amount);
    expect(stats.pendingOrders).toBe(0);
    expect(stats.totalActiveProducts).toBeGreaterThan(0);
    expect(stats.lowStockVariants).toBeGreaterThanOrEqual(0);
  });

  it('test_update_order_status_persists', () => {
    const db = createSeededDb();
    const userId = getCustomerId(db);

    const variant = db
      .prepare('SELECT id FROM product_variants WHERE stock >= 2 LIMIT 1')
      .get() as { id: number };

    const order = createOrder(db, userId, {
      customerName: 'Phạm Quốc Bảo',
      customerPhone: '0912345678',
      shippingAddress: '99 Cầu Giấy, Hà Nội',
      paymentMethod: 'COD',
      items: [{ variantId: variant.id, quantity: 1 }],
    });

    const updated = updateOrderStatus(db, order.id, 'SHIPPING', 'PAID');
    expect(updated).not.toBeNull();
    expect(updated?.order_status).toBe('SHIPPING');
    expect(updated?.payment_status).toBe('PAID');

    const allOrders = listAllOrders(db, 'SHIPPING');
    const found = allOrders.find((o) => o.id === order.id);
    expect(found).toBeDefined();
    expect(found?.order_status).toBe('SHIPPING');
    expect(found?.payment_status).toBe('PAID');
  });

  it('test_create_and_update_product_with_variants', () => {
    const db = createSeededDb();

    const created = createProductWithVariants(db, {
      name: 'Orca Test Phone X',
      brand: 'OrcaTech',
      category: 'PHONE',
      description: 'Điện thoại thử nghiệm cho kiểm thử admin',
      specs: { 'Màn hình': '6.7 inch OLED', Chip: 'Orca X1' },
      basePrice: 18990000,
      originalPrice: 20990000,
      imageUrl: '/images/orca-test.png',
      isFeatured: true,
      variants: [
        {
          color: 'Đen Titan',
          storage: '256GB',
          ram: '12GB',
          price: 18990000,
          stock: 10,
        },
        {
          color: 'Bạc Băng',
          storage: '512GB',
          ram: '12GB',
          price: 21990000,
          stock: 3,
        },
      ],
    });

    expect(created.id).toBeGreaterThan(0);
    expect(created.name).toBe('Orca Test Phone X');
    expect(created.variants).toHaveLength(2);
    expect(created.is_active).toBe(1);

    const updated = updateProductWithVariants(db, created.id, {
      basePrice: 17990000,
      isActive: false,
      variants: [
        {
          id: created.variants[0].id,
          sku: created.variants[0].sku,
          color: 'Đen Titan',
          storage: '256GB',
          ram: '12GB',
          price: 17990000,
          stock: 25,
        },
        {
          id: created.variants[1].id,
          sku: created.variants[1].sku,
          color: 'Bạc Băng',
          storage: '512GB',
          ram: '12GB',
          price: 20990000,
          stock: 8,
        },
      ],
    });

    expect(updated).not.toBeNull();
    expect(updated?.base_price).toBe(17990000);
    expect(updated?.is_active).toBe(0);
    expect(updated?.variants).toHaveLength(2);
    expect(updated?.variants[0].stock).toBe(25);
    expect(updated?.variants[1].stock).toBe(8);
  });
});
