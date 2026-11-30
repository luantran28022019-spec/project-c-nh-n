import { describe, expect, it } from 'vitest';
import { DatabaseSync } from 'node:sqlite';
import { initSchema } from '@/lib/db';
import { seedDatabase } from '@/lib/seed';

describe('SQLite schema & seed', () => {
  it('test_init_schema_and_seed_creates_products_and_demo_users', () => {
    const db = new DatabaseSync(':memory:');
    db.exec('PRAGMA foreign_keys = ON;');

    initSchema(db);
    seedDatabase(db);

    const productCountRow = db
      .prepare('SELECT COUNT(*) AS count FROM products')
      .get() as { count: number };
    expect(productCountRow.count).toBeGreaterThanOrEqual(12);

    const categories = db
      .prepare('SELECT DISTINCT category FROM products')
      .all() as { category: string }[];
    const categorySet = new Set(categories.map((c) => c.category));
    expect(categorySet.has('PHONE')).toBe(true);
    expect(categorySet.has('LAPTOP')).toBe(true);
    expect(categorySet.has('MACBOOK')).toBe(true);

    const variantCountRow = db
      .prepare('SELECT COUNT(*) AS count FROM product_variants')
      .get() as { count: number };
    expect(variantCountRow.count).toBeGreaterThanOrEqual(24);

    const customer = db
      .prepare('SELECT email, role, password_hash FROM users WHERE email = ?')
      .get('customer@orca.vn') as
      | { email: string; role: string; password_hash: string }
      | undefined;
    expect(customer).toBeDefined();
    expect(customer?.role).toBe('CUSTOMER');
    expect(customer?.password_hash).toContain(':');

    const admin = db
      .prepare('SELECT email, role, password_hash FROM users WHERE email = ?')
      .get('admin@orca.vn') as
      | { email: string; role: string; password_hash: string }
      | undefined;
    expect(admin).toBeDefined();
    expect(admin?.role).toBe('ADMIN');
    expect(admin?.password_hash).toContain(':');

    db.close();
  });

  it('test_seed_is_idempotent', () => {
    const db = new DatabaseSync(':memory:');
    db.exec('PRAGMA foreign_keys = ON;');

    initSchema(db);
    seedDatabase(db);
    const firstProducts = (
      db.prepare('SELECT COUNT(*) AS count FROM products').get() as {
        count: number;
      }
    ).count;
    const firstVariants = (
      db.prepare('SELECT COUNT(*) AS count FROM product_variants').get() as {
        count: number;
      }
    ).count;
    const firstUsers = (
      db.prepare('SELECT COUNT(*) AS count FROM users').get() as {
        count: number;
      }
    ).count;

    // Second call should not throw or duplicate rows
    expect(() => seedDatabase(db)).not.toThrow();

    const secondProducts = (
      db.prepare('SELECT COUNT(*) AS count FROM products').get() as {
        count: number;
      }
    ).count;
    const secondVariants = (
      db.prepare('SELECT COUNT(*) AS count FROM product_variants').get() as {
        count: number;
      }
    ).count;
    const secondUsers = (
      db.prepare('SELECT COUNT(*) AS count FROM users').get() as {
        count: number;
      }
    ).count;

    expect(secondProducts).toBe(firstProducts);
    expect(secondVariants).toBe(firstVariants);
    expect(secondUsers).toBe(firstUsers);

    db.close();
  });
});
