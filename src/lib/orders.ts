import crypto from 'node:crypto';
import type { DatabaseSync } from 'node:sqlite';
import type {
  Order,
  OrderItem,
  PaymentMethod,
  PaymentStatus,
  UserRole,
} from './types';

export type OrderWithItems = Order & { items: OrderItem[] };

export interface CreateOrderInput {
  customerName: string;
  customerPhone: string;
  shippingAddress: string;
  note?: string;
  paymentMethod: PaymentMethod;
  markPaid?: boolean;
  items: Array<{ variantId: number; quantity: number }>;
}

export class OrderValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'OrderValidationError';
  }
}

interface VariantJoinRow {
  variant_id: number;
  product_id: number;
  product_name: string;
  is_active: number;
  color: string;
  storage: string;
  ram: string;
  price: number;
  stock: number;
}

function generateOrderCode(db: DatabaseSync): string {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const datePart = `${yyyy}${mm}${dd}`;

  for (let attempt = 0; attempt < 10; attempt++) {
    const suffix = crypto.randomBytes(2).toString('hex').toUpperCase();
    const code = `ORCA-${datePart}-${suffix}`;
    const existing = db
      .prepare('SELECT id FROM orders WHERE order_code = ?')
      .get(code) as { id: number } | undefined;
    if (!existing) {
      return code;
    }
  }

  throw new Error('Không thể tạo mã đơn hàng duy nhất');
}

function attachItemsToOrders(
  db: DatabaseSync,
  orders: Order[],
): OrderWithItems[] {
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

export function createOrder(
  db: DatabaseSync,
  userId: number,
  input: CreateOrderInput,
): OrderWithItems {
  const customerName = input.customerName?.trim() ?? '';
  const customerPhone = input.customerPhone?.trim() ?? '';
  const shippingAddress = input.shippingAddress?.trim() ?? '';
  const note = input.note?.trim() ?? '';

  if (!customerName) {
    throw new OrderValidationError('Vui lòng nhập họ tên người nhận');
  }
  if (!customerPhone) {
    throw new OrderValidationError('Vui lòng nhập số điện thoại');
  }
  if (!shippingAddress) {
    throw new OrderValidationError('Vui lòng nhập địa chỉ giao hàng');
  }
  if (input.paymentMethod !== 'COD' && input.paymentMethod !== 'VIETQR') {
    throw new OrderValidationError('Phương thức thanh toán không hợp lệ');
  }
  if (!Array.isArray(input.items) || input.items.length === 0) {
    throw new OrderValidationError('Giỏ hàng trống, không thể đặt hàng');
  }

  // Merge duplicate variantId entries while preserving order
  const mergedItems = new Map<number, number>();
  for (const item of input.items) {
    if (
      !Number.isInteger(item.variantId) ||
      item.variantId <= 0 ||
      !Number.isInteger(item.quantity) ||
      item.quantity <= 0
    ) {
      throw new OrderValidationError('Số lượng hoặc phiên bản sản phẩm không hợp lệ');
    }
    mergedItems.set(
      item.variantId,
      (mergedItems.get(item.variantId) ?? 0) + item.quantity,
    );
  }

  db.exec('BEGIN IMMEDIATE');
  try {
    const selectVariant = db.prepare(`
      SELECT
        pv.id AS variant_id,
        pv.product_id,
        p.name AS product_name,
        p.is_active,
        pv.color,
        pv.storage,
        pv.ram,
        pv.price,
        pv.stock
      FROM product_variants pv
      JOIN products p ON p.id = pv.product_id
      WHERE pv.id = ?
    `);

    const resolvedItems: Array<{
      productId: number;
      variantId: number;
      productName: string;
      variantLabel: string;
      unitPrice: number;
      quantity: number;
    }> = [];

    let totalAmount = 0;

    for (const [variantId, quantity] of mergedItems.entries()) {
      const row = selectVariant.get(variantId) as VariantJoinRow | undefined;
      if (!row || row.is_active !== 1) {
        throw new OrderValidationError(
          'Sản phẩm không tồn tại hoặc đã ngừng kinh doanh',
        );
      }
      if (row.stock < quantity) {
        throw new OrderValidationError(
          `Sản phẩm "${row.product_name}" (${row.color}) chỉ còn ${row.stock} sản phẩm trong kho`,
        );
      }

      const variantLabel = `${row.ram} / ${row.storage} - ${row.color}`;
      totalAmount += row.price * quantity;
      resolvedItems.push({
        productId: row.product_id,
        variantId: row.variant_id,
        productName: row.product_name,
        variantLabel,
        unitPrice: row.price,
        quantity,
      });
    }

    const orderCode = generateOrderCode(db);
    const paymentStatus: PaymentStatus =
      input.paymentMethod === 'VIETQR' && input.markPaid ? 'PAID' : 'UNPAID';

    const insertOrderResult = db
      .prepare(
        `INSERT INTO orders (
          order_code,
          user_id,
          customer_name,
          customer_phone,
          shipping_address,
          note,
          payment_method,
          payment_status,
          order_status,
          total_amount
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'PENDING', ?)`,
      )
      .run(
        orderCode,
        userId,
        customerName,
        customerPhone,
        shippingAddress,
        note,
        input.paymentMethod,
        paymentStatus,
        totalAmount,
      );

    const orderId = Number(insertOrderResult.lastInsertRowid);

    const insertOrderItem = db.prepare(`
      INSERT INTO order_items (
        order_id,
        product_id,
        variant_id,
        product_name,
        variant_label,
        unit_price,
        quantity
      ) VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

    const decrementStock = db.prepare(
      'UPDATE product_variants SET stock = stock - ? WHERE id = ? AND stock >= ?',
    );

    for (const item of resolvedItems) {
      const stockUpdate = decrementStock.run(
        item.quantity,
        item.variantId,
        item.quantity,
      );
      if (stockUpdate.changes === 0) {
        throw new OrderValidationError(
          `Không đủ tồn kho cho sản phẩm "${item.productName}"`,
        );
      }

      insertOrderItem.run(
        orderId,
        item.productId,
        item.variantId,
        item.productName,
        item.variantLabel,
        item.unitPrice,
        item.quantity,
      );
    }

    db.exec('COMMIT');

    const createdOrder = db
      .prepare('SELECT * FROM orders WHERE id = ?')
      .get(orderId) as unknown as Order;
    const createdItems = db
      .prepare('SELECT * FROM order_items WHERE order_id = ? ORDER BY id ASC')
      .all(orderId) as unknown as OrderItem[];

    return {
      ...createdOrder,
      items: createdItems,
    };
  } catch (err) {
    try {
      db.exec('ROLLBACK');
    } catch {
      // Ignore rollback errors if transaction is already closed
    }
    throw err;
  }
}

export function listUserOrders(
  db: DatabaseSync,
  userId: number,
): OrderWithItems[] {
  const orders = db
    .prepare(
      'SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC, id DESC',
    )
    .all(userId) as unknown as Order[];

  return attachItemsToOrders(db, orders);
}

export function getOrderByCode(
  db: DatabaseSync,
  orderCode: string,
  requester: { id: number; role: UserRole },
): OrderWithItems | null {
  const normalizedCode = orderCode.trim().toUpperCase();
  if (!normalizedCode) return null;

  const order = db
    .prepare('SELECT * FROM orders WHERE upper(order_code) = ?')
    .get(normalizedCode) as Order | undefined;

  if (!order) return null;
  if (requester.role !== 'ADMIN' && order.user_id !== requester.id) {
    return null;
  }

  const items = db
    .prepare('SELECT * FROM order_items WHERE order_id = ? ORDER BY id ASC')
    .all(order.id) as unknown as OrderItem[];

  return {
    ...order,
    items: items.map((item) => ({ ...item })),
  };
}

export function trackOrder(
  db: DatabaseSync,
  orderCode: string,
  phone: string,
): OrderWithItems | null {
  const normalizedCode = orderCode.trim().toUpperCase();
  const normalizedPhone = phone.replace(/\s+/g, '');

  if (!normalizedCode || !normalizedPhone) {
    return null;
  }

  const order = db
    .prepare('SELECT * FROM orders WHERE upper(order_code) = ?')
    .get(normalizedCode) as Order | undefined;

  if (!order) return null;

  const orderPhone = order.customer_phone.replace(/\s+/g, '');
  if (orderPhone !== normalizedPhone) {
    return null;
  }

  const items = db
    .prepare('SELECT * FROM order_items WHERE order_id = ? ORDER BY id ASC')
    .all(order.id) as unknown as OrderItem[];

  return {
    ...order,
    items: items.map((item) => ({ ...item })),
  };
}
