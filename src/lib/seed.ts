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
    image_url: '/images/products/iphone-16-pro-max.svg',
    is_featured: 1,
    variants: [
      {
        sku: 'IP16PM-256-TI',
        color: 'Titan Sa Mạc',
        storage: '256GB',
        ram: '8GB',
        price: 33990000,
        stock: 18,
        image_url: '/images/products/iphone-16-pro-max.svg',
      },
      {
        sku: 'IP16PM-512-TN',
        color: 'Titan Tự Nhiên',
        storage: '512GB',
        ram: '8GB',
        price: 39990000,
        stock: 12,
        image_url: '/images/products/iphone-16-pro-max.svg',
      },
      {
        sku: 'IP16PM-1TB-BL',
        color: 'Titan Đen',
        storage: '1TB',
        ram: '8GB',
        price: 45990000,
        stock: 6,
        image_url: '/images/products/iphone-16-pro-max.svg',
      },
    ],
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
    image_url: '/images/products/iphone-16.svg',
    is_featured: 1,
    variants: [
      {
        sku: 'IP16-128-ULT',
        color: 'Xanh Lưu Ly',
        storage: '128GB',
        ram: '8GB',
        price: 21990000,
        stock: 25,
        image_url: '/images/products/iphone-16.svg',
      },
      {
        sku: 'IP16-256-PNK',
        color: 'Hồng',
        storage: '256GB',
        ram: '8GB',
        price: 24990000,
        stock: 14,
        image_url: '/images/products/iphone-16.svg',
      },
      {
        sku: 'IP16-256-BLK',
        color: 'Đen',
        storage: '256GB',
        ram: '8GB',
        price: 24990000,
        stock: 20,
        image_url: '/images/products/iphone-16.svg',
      },
    ],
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
    image_url: '/images/products/samsung-s24-ultra.svg',
    is_featured: 1,
    variants: [
      {
        sku: 'SS-S24U-256-GRY',
        color: 'Xám Titan',
        storage: '256GB',
        ram: '12GB',
        price: 27990000,
        stock: 15,
        image_url: '/images/products/samsung-s24-ultra.svg',
      },
      {
        sku: 'SS-S24U-512-BLK',
        color: 'Đen Titan',
        storage: '512GB',
        ram: '12GB',
        price: 31490000,
        stock: 9,
        image_url: '/images/products/samsung-s24-ultra.svg',
      },
      {
        sku: 'SS-S24U-1TB-VLT',
        color: 'Tím Titan',
        storage: '1TB',
        ram: '12GB',
        price: 37490000,
        stock: 4,
        image_url: '/images/products/samsung-s24-ultra.svg',
      },
    ],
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
    image_url: '/images/products/samsung-z-flip6.svg',
    is_featured: 0,
    variants: [
      {
        sku: 'SS-ZF6-256-BLU',
        color: 'Xanh Maya',
        storage: '256GB',
        ram: '12GB',
        price: 22990000,
        stock: 11,
        image_url: '/images/products/samsung-z-flip6.svg',
      },
      {
        sku: 'SS-ZF6-512-SLV',
        color: 'Xám Bạc',
        storage: '512GB',
        ram: '12GB',
        price: 25990000,
        stock: 7,
        image_url: '/images/products/samsung-z-flip6.svg',
      },
    ],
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
    image_url: '/images/products/xiaomi-14-ultra.svg',
    is_featured: 0,
    variants: [
      {
        sku: 'XM-14U-512-BLK',
        color: 'Đen Da Thực Vật',
        storage: '512GB',
        ram: '16GB',
        price: 27990000,
        stock: 10,
        image_url: '/images/products/xiaomi-14-ultra.svg',
      },
      {
        sku: 'XM-14U-512-WHT',
        color: 'Trắng',
        storage: '512GB',
        ram: '16GB',
        price: 27990000,
        stock: 5,
        image_url: '/images/products/xiaomi-14-ultra.svg',
      },
    ],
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
    image_url: '/images/products/asus-zenbook-14.svg',
    is_featured: 1,
    variants: [
      {
        sku: 'AS-ZB14-16-512-BLU',
        color: 'Xanh Ponder',
        storage: '512GB SSD',
        ram: '16GB',
        price: 28490000,
        stock: 14,
        image_url: '/images/products/asus-zenbook-14.svg',
      },
      {
        sku: 'AS-ZB14-32-1TB-SLV',
        color: 'Bạc Sương Mù',
        storage: '1TB SSD',
        ram: '32GB',
        price: 33490000,
        stock: 8,
        image_url: '/images/products/asus-zenbook-14.svg',
      },
    ],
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
    image_url: '/images/products/asus-rog-g16.svg',
    is_featured: 0,
    variants: [
      {
        sku: 'AS-G16-32-1TB-GRY',
        color: 'Xám Eclipse',
        storage: '1TB SSD',
        ram: '32GB',
        price: 54990000,
        stock: 6,
        image_url: '/images/products/asus-rog-g16.svg',
      },
      {
        sku: 'AS-G16-32-2TB-WHT',
        color: 'Trắng Bạch Kim',
        storage: '2TB SSD',
        ram: '32GB',
        price: 58990000,
        stock: 3,
        image_url: '/images/products/asus-rog-g16.svg',
      },
    ],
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
    image_url: '/images/products/dell-xps-13.svg',
    is_featured: 1,
    variants: [
      {
        sku: 'DL-XPS13-16-512-SLV',
        color: 'Bạc Platinum',
        storage: '512GB SSD',
        ram: '16GB',
        price: 38990000,
        stock: 10,
        image_url: '/images/products/dell-xps-13.svg',
      },
      {
        sku: 'DL-XPS13-32-1TB-GRP',
        color: 'Xám Graphite',
        storage: '1TB SSD',
        ram: '32GB',
        price: 45990000,
        stock: 5,
        image_url: '/images/products/dell-xps-13.svg',
      },
    ],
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
    image_url: '/images/products/lenovo-x1-carbon.svg',
    is_featured: 0,
    variants: [
      {
        sku: 'LN-X1C12-16-512-BLK',
        color: 'Đen Carbon',
        storage: '512GB SSD',
        ram: '16GB',
        price: 41990000,
        stock: 9,
        image_url: '/images/products/lenovo-x1-carbon.svg',
      },
      {
        sku: 'LN-X1C12-32-1TB-BLK',
        color: 'Đen Carbon',
        storage: '1TB SSD',
        ram: '32GB',
        price: 48990000,
        stock: 4,
        image_url: '/images/products/lenovo-x1-carbon.svg',
      },
    ],
  },
  {
    slug: 'macbook-air-13-m3',
    name: 'MacBook Air 13 inch M3',
    brand: 'Apple',
    category: 'MACBOOK',
    description:
      'Siêu mỏng nhẹ không quạt tản nhiệt, chip Apple M3 8 nhân CPU mạnh mẽ, hỗ trợ xuất 2 màn hình rời khi gập máy và thời lượng pin lên đến 18 giờ.',
    specs: {
      'Chip xử lý': 'Apple M3 (8-core CPU, 8-core / 10-core GPU)',
      'Màn hình': '13.6 inch Liquid Retina, 500 nits, True Tone',
      'Pin': 'Lên đến 18 giờ xem phim',
      'Trọng lượng': '1.24 kg',
      'Cổng kết nối': 'MagSafe 3, 2x Thunderbolt / USB 4, Jack 3.5mm',
      'Hệ điều hành': 'macOS Sequoia',
    },
    base_price: 26490000,
    original_price: 27990000,
    image_url: '/images/products/macbook-air-13-m3.svg',
    is_featured: 1,
    variants: [
      {
        sku: 'MBA13M3-16-256-MDN',
        color: 'Đêm Xanh Thẳm',
        storage: '256GB SSD',
        ram: '16GB',
        price: 26490000,
        stock: 22,
        image_url: '/images/products/macbook-air-13-m3.svg',
      },
      {
        sku: 'MBA13M3-16-512-STL',
        color: 'Ánh Sao',
        storage: '512GB SSD',
        ram: '16GB',
        price: 31490000,
        stock: 15,
        image_url: '/images/products/macbook-air-13-m3.svg',
      },
      {
        sku: 'MBA13M3-24-512-SLV',
        color: 'Bạc',
        storage: '512GB SSD',
        ram: '24GB',
        price: 36490000,
        stock: 7,
        image_url: '/images/products/macbook-air-13-m3.svg',
      },
    ],
  },
  {
    slug: 'macbook-air-15-m3',
    name: 'MacBook Air 15 inch M3',
    brand: 'Apple',
    category: 'MACBOOK',
    description:
      'Không gian hiển thị rộng rãi 15.3 inch Liquid Retina kết hợp hệ thống âm thanh 6 loa sống động nhưng vẫn giữ độ mỏng ấn tượng chỉ 11.5 mm.',
    specs: {
      'Chip xử lý': 'Apple M3 (8-core CPU, 10-core GPU)',
      'Màn hình': '15.3 inch Liquid Retina, 500 nits',
      'Âm thanh': 'Hệ thống 6 loa với loa trầm khử lực',
      'Pin': 'Lên đến 18 giờ',
      'Trọng lượng': '1.51 kg',
      'Hệ điều hành': 'macOS Sequoia',
    },
    base_price: 31990000,
    original_price: 32990000,
    image_url: '/images/products/macbook-air-15-m3.svg',
    is_featured: 0,
    variants: [
      {
        sku: 'MBA15M3-16-256-GRY',
        color: 'Xám Không Gian',
        storage: '256GB SSD',
        ram: '16GB',
        price: 31990000,
        stock: 12,
        image_url: '/images/products/macbook-air-15-m3.svg',
      },
      {
        sku: 'MBA15M3-16-512-MDN',
        color: 'Đêm Xanh Thẳm',
        storage: '512GB SSD',
        ram: '16GB',
        price: 36990000,
        stock: 9,
        image_url: '/images/products/macbook-air-15-m3.svg',
      },
    ],
  },
  {
    slug: 'macbook-pro-14-m4',
    name: 'MacBook Pro 14 inch M4',
    brand: 'Apple',
    category: 'MACBOOK',
    description:
      'Sức mạnh đột phá từ chip Apple M4 mới nhất, màn hình Liquid Retina XDR 120Hz ProMotion độ sáng HDR 1600 nits và thời lượng pin kỷ lục lên tới 24 giờ.',
    specs: {
      'Chip xử lý': 'Apple M4 (10-core CPU, 10-core GPU)',
      'Màn hình': '14.2 inch Liquid Retina XDR, 120Hz ProMotion',
      'Pin': 'Lên đến 24 giờ',
      'Trọng lượng': '1.55 kg',
      'Cổng kết nối': '3x Thunderbolt 4, HDMI, Khe thẻ SDXC, MagSafe 3',
      'Hệ điều hành': 'macOS Sequoia',
    },
    base_price: 39990000,
    original_price: 41990000,
    image_url: '/images/products/macbook-pro-14-m4.svg',
    is_featured: 1,
    variants: [
      {
        sku: 'MBP14M4-16-512-BLK',
        color: 'Đen Không Gian',
        storage: '512GB SSD',
        ram: '16GB',
        price: 39990000,
        stock: 14,
        image_url: '/images/products/macbook-pro-14-m4.svg',
      },
      {
        sku: 'MBP14M4-24-1TB-SLV',
        color: 'Bạc',
        storage: '1TB SSD',
        ram: '24GB',
        price: 49990000,
        stock: 6,
        image_url: '/images/products/macbook-pro-14-m4.svg',
      },
    ],
  },
  {
    slug: 'macbook-pro-16-m4-pro',
    name: 'MacBook Pro 16 inch M4 Pro',
    brand: 'Apple',
    category: 'MACBOOK',
    description:
      'Cỗ máy trạm di động đỉnh cao cho lập trình viên, dựng phim 4K/8K và AI với chip M4 Pro 14 nhân, băng thông bộ nhớ 273 GB/s và cổng Thunderbolt 5.',
    specs: {
      'Chip xử lý': 'Apple M4 Pro (14-core CPU, 20-core GPU)',
      'Màn hình': '16.2 inch Liquid Retina XDR, 120Hz ProMotion',
      'Pin': 'Lên đến 24 giờ',
      'Trọng lượng': '2.14 kg',
      'Cổng kết nối': '3x Thunderbolt 5, HDMI, Khe thẻ SDXC, MagSafe 3',
      'Hệ điều hành': 'macOS Sequoia',
    },
    base_price: 64990000,
    original_price: 66990000,
    image_url: '/images/products/macbook-pro-16-m4.svg',
    is_featured: 0,
    variants: [
      {
        sku: 'MBP16M4P-24-512-BLK',
        color: 'Đen Không Gian',
        storage: '512GB SSD',
        ram: '24GB',
        price: 64990000,
        stock: 5,
        image_url: '/images/products/macbook-pro-16-m4.svg',
      },
      {
        sku: 'MBP16M4P-48-1TB-SLV',
        color: 'Bạc',
        storage: '1TB SSD',
        ram: '48GB',
        price: 79990000,
        stock: 3,
        image_url: '/images/products/macbook-pro-16-m4.svg',
      },
    ],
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
