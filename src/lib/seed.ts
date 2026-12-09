import crypto from 'node:crypto';
import type { DatabaseSync } from 'node:sqlite';
import type { ProductCategory, UserRole } from './types';

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

interface SeedVariant {
  sku: string;
  color: string;
  storage: string;
  ram: string;
  price: number;
  stock: number;
  image_url: string;
}

function buildVariantMatrix(
  skuPrefix: string,
  imageUrl: string,
  configs: Array<{ code: string; ram: string; storage: string; price: number }>,
  colors: Array<{ code: string; color: string; stock: number }>,
): SeedVariant[] {
  const variants: SeedVariant[] = [];
  for (const cfg of configs) {
    for (const clr of colors) {
      variants.push({
        sku: `${skuPrefix}-${cfg.code}-${clr.code}`,
        color: clr.color,
        storage: cfg.storage,
        ram: cfg.ram,
        price: cfg.price,
        stock: clr.stock,
        image_url: imageUrl,
      });
    }
  }
  return variants;
}

interface SeedProduct {
  slug: string;
  name: string;
  brand: string;
  category: ProductCategory;
  description: string;
  specs: Record<string, string>;
  base_price: number;
  original_price: number;
  image_url: string;
  is_featured: number;
  variants: SeedVariant[];
}

const DEMO_USERS: Array<{
  name: string;
  email: string;
  password: string;
  phone: string;
  address: string;
  role: UserRole;
}> = [
  {
    name: 'Nguyễn Minh Anh',
    email: 'customer@orca.vn',
    password: '123456',
    phone: '0901234567',
    address: '123 Nguyễn Huệ, Phường Bến Nghé, Quận 1, TP. Hồ Chí Minh',
    role: 'CUSTOMER',
  },
  {
    name: 'Quản trị viên Orca',
    email: 'admin@orca.vn',
    password: 'admin123',
    phone: '0909998888',
    address: 'Tầng 12, Tòa nhà Orca, Quận 3, TP. Hồ Chí Minh',
    role: 'ADMIN',
  },
];

const SEED_PRODUCTS: SeedProduct[] = [
  {
    slug: 'iphone-16-pro-max',
    name: 'iPhone 16 Pro Max',
    brand: 'Apple',
    category: 'PHONE',
    description:
      'Flagship cao cấp nhất của Apple với khung Titan Cấp 5 siêu bền, chip A18 Pro mạnh mẽ, nút Điều Khiển Camera mới và màn hình Super Retina XDR 6.9 inch.',
    specs: {
      'Màn hình': '6.9 inch Super Retina XDR OLED, 120Hz ProMotion',
      'Chip xử lý': 'Apple A18 Pro (3nm)',
      'Camera sau': '48MP Chính + 48MP Ultra Wide + 12MP Tele 5x',
      'Camera trước': '12MP TrueDepth',
      'Pin & Sạc': '4.685 mAh, sạc nhanh 25W MagSafe / USB-C',
      'Hệ điều hành': 'iOS 18',
    },
    base_price: 33990000,
    original_price: 34990000,
    image_url: '/images/products/iphone-16-pro-max.jpg',
    is_featured: 1,
    variants: buildVariantMatrix(
      'IP16PM',
      '/images/products/iphone-16-pro-max.jpg',
      [
        { code: '256', ram: '8GB', storage: '256GB', price: 33990000 },
        { code: '512', ram: '8GB', storage: '512GB', price: 39990000 },
        { code: '1TB', ram: '8GB', storage: '1TB', price: 45990000 },
      ],
      [
        { code: 'TI', color: 'Titan Sa Mạc', stock: 18 },
        { code: 'TN', color: 'Titan Tự Nhiên', stock: 12 },
        { code: 'BL', color: 'Titan Đen', stock: 8 },
      ],
    ),
  },
  {
    slug: 'iphone-16',
    name: 'iPhone 16',
    brand: 'Apple',
    category: 'PHONE',
    description:
      'iPhone 16 sở hữu chip A18 thế hệ mới, nút Tác Vụ đa năng, Điều Khiển Camera thông minh cùng cụm camera kép xếp dọc hỗ trợ quay video không gian.',
    specs: {
      'Màn hình': '6.1 inch Super Retina XDR OLED, 60Hz',
      'Chip xử lý': 'Apple A18 (3nm)',
      'Camera sau': '48MP Fusion + 12MP Ultra Wide',
      'Camera trước': '12MP TrueDepth',
      'Pin & Sạc': '3.561 mAh, USB-C, MagSafe 25W',
      'Hệ điều hành': 'iOS 18',
    },
    base_price: 21990000,
    original_price: 22990000,
    image_url: '/images/products/iphone-16.jpg',
    is_featured: 1,
    variants: buildVariantMatrix(
      'IP16',
      '/images/products/iphone-16.jpg',
      [
        { code: '128', ram: '8GB', storage: '128GB', price: 21990000 },
        { code: '256', ram: '8GB', storage: '256GB', price: 24990000 },
      ],
      [
        { code: 'ULT', color: 'Xanh Lưu Ly', stock: 25 },
        { code: 'PNK', color: 'Hồng', stock: 14 },
        { code: 'BLK', color: 'Đen', stock: 20 },
      ],
    ),
  },
  {
    slug: 'samsung-galaxy-s24-ultra',
    name: 'Samsung Galaxy S24 Ultra',
    brand: 'Samsung',
    category: 'PHONE',
    description:
      'Siêu phẩm Galaxy AI tích hợp bút S Pen, khung viền Titan bền bỉ, màn hình phẳng Dynamic AMOLED 2X chống chói và hệ thống camera zoom quang học 5x 200MP.',
    specs: {
      'Màn hình': '6.8 inch Dynamic AMOLED 2X QHD+, 120Hz',
      'Chip xử lý': 'Snapdragon 8 Gen 3 for Galaxy',
      'Camera sau': '200MP + 50MP Tele 5x + 10MP Tele 3x + 12MP Ultra Wide',
      'Camera trước': '12MP',
      'Pin & Sạc': '5.000 mAh, sạc nhanh 45W',
      'Tính năng nổi bật': 'Bút S Pen tích hợp, Galaxy AI tiếng Việt',
    },
    base_price: 27990000,
    original_price: 33990000,
    image_url: '/images/products/samsung-s24-ultra.jpg',
    is_featured: 1,
    variants: buildVariantMatrix(
      'SS-S24U',
      '/images/products/samsung-s24-ultra.jpg',
      [
        { code: '256', ram: '12GB', storage: '256GB', price: 27990000 },
        { code: '512', ram: '12GB', storage: '512GB', price: 31490000 },
        { code: '1TB', ram: '12GB', storage: '1TB', price: 37490000 },
      ],
      [
        { code: 'GRY', color: 'Xám Titan', stock: 15 },
        { code: 'BLK', color: 'Đen Titan', stock: 9 },
        { code: 'VLT', color: 'Tím Titan', stock: 6 },
      ],
    ),
  },
  {
    slug: 'samsung-galaxy-z-flip6',
    name: 'Samsung Galaxy Z Flip6',
    brand: 'Samsung',
    category: 'PHONE',
    description:
      'Điện thoại gập vỏ sò thời thượng nhỏ gọn trong lòng bàn tay, bản lề Flex siêu bền, camera 50MP sắc nét cùng màn hình phụ FlexWindow thông minh.',
    specs: {
      'Màn hình chính': '6.7 inch Dynamic AMOLED 2X, 120Hz',
      'Màn hình phụ': '3.4 inch Super AMOLED FlexWindow',
      'Chip xử lý': 'Snapdragon 8 Gen 3 for Galaxy',
      'Camera sau': '50MP Chính + 12MP Ultra Wide',
      'Pin & Sạc': '4.000 mAh, sạc nhanh 25W',
      'Kháng nước': 'IP48',
    },
    base_price: 22990000,
    original_price: 28990000,
    image_url: '/images/products/samsung-z-flip6.jpg',
    is_featured: 0,
    variants: buildVariantMatrix(
      'SS-ZF6',
      '/images/products/samsung-z-flip6.jpg',
      [
        { code: '256', ram: '12GB', storage: '256GB', price: 22990000 },
        { code: '512', ram: '12GB', storage: '512GB', price: 25990000 },
      ],
      [
        { code: 'BLU', color: 'Xanh Maya', stock: 11 },
        { code: 'SLV', color: 'Xám Bạc', stock: 7 },
      ],
    ),
  },
  {
    slug: 'xiaomi-14-ultra',
    name: 'Xiaomi 14 Ultra',
    brand: 'Xiaomi',
    category: 'PHONE',
    description:
      'Tuyệt tác nhiếp ảnh di động hợp tác cùng Leica, ống kính Summilux khẩu độ biến thiên, cảm biến 1 inch thế hệ mới và sạc siêu nhanh HyperCharge 90W.',
    specs: {
      'Màn hình': '6.73 inch LTPO AMOLED WQHD+, 120Hz',
      'Chip xử lý': 'Snapdragon 8 Gen 3',
      'Camera sau': 'Bộ 4 camera Leica 50MP (cảm biến chính 1 inch)',
      'Camera trước': '32MP',
      'Pin & Sạc': '5.000 mAh, sạc nhanh 90W / không dây 80W',
      'Hệ điều hành': 'Xiaomi HyperOS',
    },
    base_price: 27990000,
    original_price: 32990000,
    image_url: '/images/products/xiaomi-14-ultra.jpg',
    is_featured: 0,
    variants: buildVariantMatrix(
      'XM-14U',
      '/images/products/xiaomi-14-ultra.jpg',
      [{ code: '512', ram: '16GB', storage: '512GB', price: 27990000 }],
      [
        { code: 'BLK', color: 'Đen Da Thực Vật', stock: 10 },
        { code: 'WHT', color: 'Trắng', stock: 5 },
      ],
    ),
  },
  {
    slug: 'asus-zenbook-14-oled',
    name: 'ASUS Zenbook 14 OLED UX3405',
    brand: 'ASUS',
    category: 'LAPTOP',
    description:
      'Ultrabook siêu mỏng nhẹ chỉ 1.2 kg với màn hình ASUS Lumina OLED 3K 120Hz rực rỡ, vi xử lý Intel Core Ultra tích hợp NPU AI và thời lượng pin cả ngày.',
    specs: {
      'CPU': 'Intel Core Ultra 7 155H (16 nhân, AI Boost NPU)',
      'Màn hình': '14 inch 3K (2880 x 1800) OLED 120Hz, 100% DCI-P3',
      'Đồ họa': 'Intel Arc Graphics',
      'Pin': '75Wh, hỗ trợ sạc USB-C 65W',
      'Trọng lượng': '1.2 kg',
      'Cổng kết nối': '2x Thunderbolt 4, USB-A, HDMI 2.1',
    },
    base_price: 28490000,
    original_price: 31990000,
    image_url: '/images/products/asus-zenbook-14.png',
    is_featured: 1,
    variants: buildVariantMatrix(
      'AS-ZB14',
      '/images/products/asus-zenbook-14.png',
      [
        { code: '16-512', ram: '16GB', storage: '512GB SSD', price: 28490000 },
        { code: '32-1TB', ram: '32GB', storage: '1TB SSD', price: 33490000 },
      ],
      [
        { code: 'BLU', color: 'Xanh Ponder', stock: 14 },
        { code: 'SLV', color: 'Bạc Sương Mù', stock: 8 },
      ],
    ),
  },
  {
    slug: 'asus-rog-zephyrus-g16',
    name: 'ASUS ROG Zephyrus G16 OLED',
    brand: 'ASUS',
    category: 'LAPTOP',
    description:
      'Laptop gaming & sáng tạo nội dung cao cấp trong thân máy nhôm CNC siêu mỏng, trang bị màn hình ROG Nebula OLED 240Hz và GPU GeForce RTX 4070.',
    specs: {
      'CPU': 'Intel Core Ultra 9 185H',
      'GPU': 'NVIDIA GeForce RTX 4070 8GB GDDR6',
      'Màn hình': '16 inch 2.5K OLED 240Hz, G-Sync',
      'Pin': '90Wh',
      'Trọng lượng': '1.85 kg',
      'Âm thanh': '6 loa Dolby Atmos',
    },
    base_price: 54990000,
    original_price: 59990000,
    image_url: '/images/products/asus-rog-g16.jpg',
    is_featured: 0,
    variants: buildVariantMatrix(
      'AS-G16',
      '/images/products/asus-rog-g16.jpg',
      [
        { code: '32-1TB', ram: '32GB', storage: '1TB SSD', price: 54990000 },
        { code: '32-2TB', ram: '32GB', storage: '2TB SSD', price: 58990000 },
      ],
      [
        { code: 'GRY', color: 'Xám Eclipse', stock: 6 },
        { code: 'WHT', color: 'Trắng Bạch Kim', stock: 4 },
      ],
    ),
  },
  {
    slug: 'dell-xps-13-9340',
    name: 'Dell XPS 13 9340',
    brand: 'Dell',
    category: 'LAPTOP',
    description:
      'Thiết kế tương lai tối giản với bàn phím tràn viền, hàng phím chức năng cảm ứng và bàn di chuột kính liền mạch, hiệu năng cao trong thân máy 13 inch gọn nhẹ.',
    specs: {
      'CPU': 'Intel Core Ultra 7 155H',
      'Màn hình': '13.4 inch FHD+ IPS 120Hz / 3K+ OLED Touch',
      'Đồ họa': 'Intel Arc Graphics',
      'Pin': '55Wh',
      'Trọng lượng': '1.19 kg',
      'Chất liệu': 'Nhôm nguyên khối CNC & Kính Gorilla Glass 3',
    },
    base_price: 38990000,
    original_price: 42990000,
    image_url: '/images/products/dell-xps-13.jpg',
    is_featured: 1,
    variants: buildVariantMatrix(
      'DL-XPS13',
      '/images/products/dell-xps-13.jpg',
      [
        { code: '16-512', ram: '16GB', storage: '512GB SSD', price: 38990000 },
        { code: '32-1TB', ram: '32GB', storage: '1TB SSD', price: 45990000 },
      ],
      [
        { code: 'SLV', color: 'Bạc Platinum', stock: 10 },
        { code: 'GRP', color: 'Xám Graphite', stock: 5 },
      ],
    ),
  },
  {
    slug: 'lenovo-thinkpad-x1-carbon-gen-12',
    name: 'Lenovo ThinkPad X1 Carbon Gen 12',
    brand: 'Lenovo',
    category: 'LAPTOP',
    description:
      'Chuẩn mực laptop doanh nhân siêu bền đạt chuẩn quân đội MIL-STD-810H, vỏ sợi carbon siêu nhẹ 1.09 kg, bàn phím ThinkPad huyền thoại và bảo mật vân tay.',
    specs: {
      'CPU': 'Intel Core Ultra 7 155U / 155H',
      'Màn hình': '14 inch WUXGA IPS chống chói / 2.8K OLED',
      'Độ bền': 'Chuẩn quân đội MIL-STD-810H',
      'Pin': '57Wh, Rapid Charge',
      'Trọng lượng': '1.09 kg',
      'Cổng kết nối': '2x Thunderbolt 4, 2x USB-A, HDMI 2.1',
    },
    base_price: 41990000,
    original_price: 45990000,
    image_url: '/images/products/lenovo-x1-carbon.png',
    is_featured: 0,
    variants: buildVariantMatrix(
      'LN-X1C12',
      '/images/products/lenovo-x1-carbon.png',
      [
        { code: '16-512', ram: '16GB', storage: '512GB SSD', price: 41990000 },
        { code: '32-1TB', ram: '32GB', storage: '1TB SSD', price: 48990000 },
      ],
      [{ code: 'BLK', color: 'Đen Carbon', stock: 9 }],
    ),
  },
  {
    slug: 'ipad-pro-m4-13',
    name: 'iPad Pro M4 13 inch',
    brand: 'Apple',
    category: 'TABLET',
    description:
      'Máy tính bảng mỏng nhất lịch sử Apple chỉ 5.1 mm, sở hữu màn hình Ultra Retina XDR Tandem OLED 120Hz ProMotion đỉnh cao cùng sức mạnh đột phá từ chip Apple M4.',
    specs: {
      'Chip xử lý': 'Apple M4 (9-core / 10-core CPU, 10-core GPU)',
      'Màn hình': '13 inch Ultra Retina XDR Tandem OLED, 120Hz ProMotion',
      'Camera': '12MP Wide, LiDAR Scanner, Center Stage 12MP ngang',
      'Pin': 'Lên đến 10 giờ lướt web Wi-Fi',
      'Trọng lượng': '579 g (mỏng 5.1 mm)',
      'Phụ kiện hỗ trợ': 'Apple Pencil Pro, Magic Keyboard cho iPad Pro M4',
    },
    base_price: 35990000,
    original_price: 37990000,
    image_url: '/images/products/ipad-pro-m4-13.jpg',
    is_featured: 1,
    variants: buildVariantMatrix(
      'IPADPM413',
      '/images/products/ipad-pro-m4-13.jpg',
      [
        { code: '8-256', ram: '8GB', storage: '256GB', price: 35990000 },
        { code: '8-512', ram: '8GB', storage: '512GB', price: 41990000 },
        { code: '16-1TB', ram: '16GB', storage: '1TB', price: 53990000 },
      ],
      [
        { code: 'BLK', color: 'Đen Không Gian', stock: 16 },
        { code: 'SLV', color: 'Bạc', stock: 12 },
      ],
    ),
  },
  {
    slug: 'ipad-air-m2-11',
    name: 'iPad Air M2 11 inch',
    brand: 'Apple',
    category: 'TABLET',
    description:
      'Cân bằng hoàn hảo giữa hiệu năng chip Apple M2 mạnh mẽ và thiết kế mỏng nhẹ di động, màn hình Liquid Retina 11 inch sắc nét, hỗ trợ Apple Pencil Pro.',
    specs: {
      'Chip xử lý': 'Apple M2 (8-core CPU, 9-core GPU)',
      'Màn hình': '11 inch Liquid Retina, True Tone, dải màu rộng P3',
      'Camera': '12MP sau & 12MP trước đặt cạnh ngang',
      'Pin': 'Lên đến 10 giờ sử dụng liên tục',
      'Trọng lượng': '462 g',
      'Hệ điều hành': 'iPadOS 18',
    },
    base_price: 16490000,
    original_price: 17490000,
    image_url: '/images/products/ipad-air-m2-11.jpg',
    is_featured: 0,
    variants: buildVariantMatrix(
      'IPADAIRM211',
      '/images/products/ipad-air-m2-11.jpg',
      [
        { code: '8-128', ram: '8GB', storage: '128GB', price: 16490000 },
        { code: '8-256', ram: '8GB', storage: '256GB', price: 19290000 },
      ],
      [
        { code: 'BLU', color: 'Xanh Dương', stock: 18 },
        { code: 'GRY', color: 'Xám Không Gian', stock: 14 },
        { code: 'STL', color: 'Ánh Sao', stock: 11 },
      ],
    ),
  },
  {
    slug: 'samsung-galaxy-tab-s10-ultra',
    name: 'Samsung Galaxy Tab S10 Ultra',
    brand: 'Samsung',
    category: 'TABLET',
    description:
      'Tablet màn hình khổng lồ 14.6 inch Dynamic AMOLED 2X chống phản chiếu, tích hợp Galaxy AI chuyên sâu, kèm bút S Pen siêu nhạy và chuẩn kháng nước IP68.',
    specs: {
      'Chip xử lý': 'MediaTek Dimensity 9300+',
      'Màn hình': '14.6 inch Dynamic AMOLED 2X, 120Hz, chống chói',
      'Bút cảm ứng': 'S Pen đi kèm trong hộp, độ trễ 2.8 ms',
      'Pin': '11.200 mAh, sạc nhanh 45W',
      'Độ bền': 'Khung Armor Aluminum, kháng nước bụi IP68',
      'Hệ điều hành': 'Android 14 / One UI với Galaxy AI & Samsung DeX',
    },
    base_price: 29990000,
    original_price: 33990000,
    image_url: '/images/products/samsung-tab-s10-ultra.jpg',
    is_featured: 1,
    variants: buildVariantMatrix(
      'TABS10U',
      '/images/products/samsung-tab-s10-ultra.jpg',
      [
        { code: '12-256', ram: '12GB', storage: '256GB', price: 29990000 },
        { code: '12-512', ram: '12GB', storage: '512GB', price: 33990000 },
      ],
      [
        { code: 'GRY', color: 'Xám Moonstone', stock: 10 },
        { code: 'SLV', color: 'Bạc Platinum', stock: 7 },
      ],
    ),
  },
  {
    slug: 'xiaomi-pad-7-pro',
    name: 'Xiaomi Pad 7 Pro',
    brand: 'Xiaomi',
    category: 'TABLET',
    description:
      'Màn hình 11.2 inch độ phân giải 3.2K tần số quét 144Hz siêu mượt, chip Snapdragon 8s Gen 3, 4 loa Dolby Atmos và sạc nhanh HyperCharge 67W trong thân nhôm nguyên khối.',
    specs: {
      'Chip xử lý': 'Snapdragon 8s Gen 3 (4nm)',
      'Màn hình': '11.2 inch 3.2K LCD 144Hz, Dolby Vision, 800 nits',
      'Âm thanh': 'Hệ thống 4 loa nổi Dolby Atmos',
      'Pin': '8.850 mAh, sạc nhanh 67W',
      'Trọng lượng': '500 g (mỏng 6.18 mm)',
      'Hệ điều hành': 'Xiaomi HyperOS 2',
    },
    base_price: 12490000,
    original_price: 13990000,
    image_url: '/images/products/xiaomi-pad-7-pro.jpg',
    is_featured: 0,
    variants: buildVariantMatrix(
      'XMPAD7P',
      '/images/products/xiaomi-pad-7-pro.jpg',
      [
        { code: '8-256', ram: '8GB', storage: '256GB', price: 12490000 },
        { code: '12-512', ram: '12GB', storage: '512GB', price: 14990000 },
      ],
      [
        { code: 'GRY', color: 'Xám Graphite', stock: 15 },
        { code: 'GRN', color: 'Xanh Lá', stock: 9 },
        { code: 'BLU', color: 'Xanh Dương', stock: 11 },
      ],
    ),
  },
];

export function seedDatabase(db: DatabaseSync): void {
  const userCountRow = db
    .prepare('SELECT COUNT(*) AS count FROM users')
    .get() as { count: number };

  const productCountRow = db
    .prepare('SELECT COUNT(*) AS count FROM products')
    .get() as { count: number };

  if (userCountRow.count > 0 && productCountRow.count > 0) {
    return;
  }

  db.exec('BEGIN;');
  try {
    if (userCountRow.count === 0) {
      const insertUser = db.prepare(`
        INSERT INTO users (name, email, password_hash, phone, address, role)
        VALUES (?, ?, ?, ?, ?, ?)
      `);
      for (const user of DEMO_USERS) {
        insertUser.run(
          user.name,
          user.email,
          hashPassword(user.password),
          user.phone,
          user.address,
          user.role,
        );
      }
    }

    if (productCountRow.count === 0) {
      const insertProduct = db.prepare(`
        INSERT INTO products (
          slug, name, brand, category, description, specs_json,
          base_price, original_price, image_url, is_featured, is_active
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
      `);

      const insertVariant = db.prepare(`
        INSERT INTO product_variants (
          product_id, sku, color, storage, ram, price, stock, image_url
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `);

      for (const product of SEED_PRODUCTS) {
        const res = insertProduct.run(
          product.slug,
          product.name,
          product.brand,
          product.category,
          product.description,
          JSON.stringify(product.specs),
          product.base_price,
          product.original_price,
          product.image_url,
          product.is_featured,
        );
        const productId = Number(res.lastInsertRowid);

        for (const variant of product.variants) {
          insertVariant.run(
            productId,
            variant.sku,
            variant.color,
            variant.storage,
            variant.ram,
            variant.price,
            variant.stock,
            variant.image_url,
          );
        }
      }
    }

    db.exec('COMMIT;');
  } catch (error) {
    db.exec('ROLLBACK;');
    throw error;
  }
}
