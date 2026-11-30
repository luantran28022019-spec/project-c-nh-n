import { describe, expect, it } from 'vitest';
import { DatabaseSync } from 'node:sqlite';
import { initSchema } from '@/lib/db';
import { seedDatabase } from '@/lib/seed';
import {
  createOrder,
  getOrderByCode,
  listUserOrders,
  trackOrder,
} from '@/lib/orders';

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

describe('orders module', () => {
  it('test_create_order_decrements_stock_and_calculates_total', () => {
    const db = createSeededDb();
    const userId = getCustomerId(db);

    const variants = db
      .prepare('SELECT id, price, stock FROM product_variants WHERE stock >= 5 LIMIT 2')
      .all() as Array<{ id: number; price: number; stock: number }>;
    expect(variants.length).toBe(2);

    const [v1, v2] = variants;
    const qty1 = 2;
    const qty2 = 1;
    const expectedTotal = v1.price * qty1 + v2.price * qty2;

    const order = createOrder(db, userId, {
      customerName: 'Nguyễn Văn An',
      customerPhone: '0901234567',
      shippingAddress: '123 Nguyễn Huệ, Quận 1, TP. HCM',
      note: 'Giao giờ hành chính',
      paymentMethod: 'COD',
      items: [
        { variantId: v1.id, quantity: qty1 },
        { variantId: v2.id, quantity: qty2 },
      ],
    });

    expect(order.order_code.startsWith('ORCA-')).toBe(true);
    expect(order.total_amount).toBe(expectedTotal);
    expect(order.payment_method).toBe('COD');
    expect(order.payment_status).toBe('UNPAID');
    expect(order.order_status).toBe('PENDING');
    expect(order.items).toHaveLength(2);

    const persistedItems = db
      .prepare('SELECT * FROM order_items WHERE order_id = ?')
      .all(order.id);
    expect(persistedItems).toHaveLength(2);

    const updatedV1 = db
      .prepare('SELECT stock FROM product_variants WHERE id = ?')
      .get(v1.id) as { stock: number };
    const updatedV2 = db
      .prepare('SELECT stock FROM product_variants WHERE id = ?')
      .get(v2.id) as { stock: number };

    expect(updatedV1.stock).toBe(v1.stock - qty1);
    expect(updatedV2.stock).toBe(v2.stock - qty2);

    // Also verify listUserOrders and getOrderByCode
    const userOrders = listUserOrders(db, userId);
    expect(userOrders.some((o) => o.order_code === order.order_code)).toBe(true);

    const fetched = getOrderByCode(db, order.order_code, {
      id: userId,
      role: 'CUSTOMER',
    });
    expect(fetched?.order_code).toBe(order.order_code);
    expect(fetched?.items).toHaveLength(2);
  });

  it('test_create_order_fails_atomically_on_insufficient_stock', () => {
    const db = createSeededDb();
    const userId = getCustomerId(db);

    const variants = db
      .prepare('SELECT id, stock FROM product_variants WHERE stock >= 2 LIMIT 2')
      .all() as Array<{ id: number; stock: number }>;
    expect(variants.length).toBe(2);

    const [v1, v2] = variants;
    const beforeOrdersCount = (
      db.prepare('SELECT COUNT(*) as cnt FROM orders').get() as { cnt: number }
    ).cnt;

    expect(() =>
      createOrder(db, userId, {
        customerName: 'Nguyễn Văn An',
        customerPhone: '0901234567',
        shippingAddress: '123 Nguyễn Huệ, Quận 1, TP. HCM',
        paymentMethod: 'COD',
        items: [
          { variantId: v1.id, quantity: 1 },
          { variantId: v2.id, quantity: 9999 },
        ],
      }),
    ).toThrow();

    const afterV1 = db
      .prepare('SELECT stock FROM product_variants WHERE id = ?')
      .get(v1.id) as { stock: number };
    const afterOrdersCount = (
      db.prepare('SELECT COUNT(*) as cnt FROM orders').get() as { cnt: number }
    ).cnt;

    expect(afterV1.stock).toBe(v1.stock);
    expect(afterOrdersCount).toBe(beforeOrdersCount);
  });

  it('test_track_order_requires_matching_phone', () => {
    const db = createSeededDb();
    const userId = getCustomerId(db);

    const variant = db
      .prepare('SELECT id FROM product_variants WHERE stock >= 1 LIMIT 1')
      .get() as { id: number };

    const order = createOrder(db, userId, {
      customerName: 'Lê Thị C',
      customerPhone: '0987654321',
      shippingAddress: '789 Trần Hưng Đạo, Hà Nội',
      paymentMethod: 'VIETQR',
      markPaid: true,
      items: [{ variantId: variant.id, quantity: 1 }],
    });

    expect(order.payment_status).toBe('PAID');

    const tracked = trackOrder(db, order.order_code, '0987654321');
    expect(tracked).not.toBeNull();
    expect(tracked?.order_code).toBe(order.order_code);
    expect(tracked?.items).toHaveLength(1);

    const wrongPhone = trackOrder(db, order.order_code, '0999999999');
    expect(wrongPhone).toBeNull();
  });
});
