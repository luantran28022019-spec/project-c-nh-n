export type UserRole = 'CUSTOMER' | 'ADMIN';

export type ProductCategory = 'PHONE' | 'LAPTOP' | 'MACBOOK';

export type PaymentMethod = 'COD' | 'VIETQR';

export type PaymentStatus = 'UNPAID' | 'PAID';

export type OrderStatus =
  | 'PENDING'
  | 'PROCESSING'
  | 'SHIPPING'
  | 'COMPLETED'
  | 'CANCELLED';

export interface User {
  id: number;
  name: string;
  email: string;
  password_hash: string;
  phone: string;
  address: string;
  role: UserRole;
  created_at: string;
}

export type PublicUser = Omit<User, 'password_hash'>;

export interface Product {
  id: number;
  slug: string;
  name: string;
  brand: string;
  category: ProductCategory;
  description: string;
  specs_json: string;
  base_price: number;
  original_price: number;
  image_url: string;
  is_featured: number;
  is_active: number;
  created_at: string;
}

export interface ProductVariant {
  id: number;
  product_id: number;
  sku: string;
  color: string;
  storage: string;
  ram: string;
  price: number;
  stock: number;
  image_url: string;
}

export interface Order {
  id: number;
  order_code: string;
  user_id: number;
  customer_name: string;
  customer_phone: string;
  shipping_address: string;
  note: string;
  payment_method: PaymentMethod;
  payment_status: PaymentStatus;
  order_status: OrderStatus;
  total_amount: number;
  created_at: string;
}

export interface OrderItem {
  id: number;
  order_id: number;
  product_id: number;
  variant_id: number;
  product_name: string;
  variant_label: string;
  unit_price: number;
  quantity: number;
}
