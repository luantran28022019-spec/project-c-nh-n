'use client';

import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Banknote,
  Box,
  ChevronDown,
  ChevronUp,
  Clock,
  Eye,
  EyeOff,
  ImagePlus,
  Package,
  Pencil,
  Plus,
  ShoppingBag,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import type { AdminStats, AdminVariantInput } from '@/lib/admin';
import { formatVND } from '@/lib/format';
import type { OrderWithItems } from '@/lib/orders';
import type { ProductWithVariants } from '@/lib/products';
import type { OrderStatus, PaymentStatus, ProductCategory } from '@/lib/types';
import {
  formatDateTimeVN,
  getPaymentMethodLabel,
  getPaymentStatusMeta,
  ORDER_STATUS_META,
} from '@/components/OrderDetailView';

interface AdminDashboardClientProps {
  initialStats: AdminStats;
  initialOrders: OrderWithItems[];
  initialProducts: ProductWithVariants[];
}

type ActiveTab = 'orders' | 'products';

const ORDER_STATUS_OPTIONS: Array<{ value: OrderStatus; label: string }> = [
  { value: 'PENDING', label: 'Chờ xác nhận' },
  { value: 'PROCESSING', label: 'Đang xử lý' },
  { value: 'SHIPPING', label: 'Đang giao' },
  { value: 'COMPLETED', label: 'Hoàn thành' },
  { value: 'CANCELLED', label: 'Đã hủy' },
];

const PAYMENT_STATUS_OPTIONS: Array<{ value: PaymentStatus; label: string }> = [
  { value: 'UNPAID', label: 'Chưa thanh toán' },
  { value: 'PAID', label: 'Đã thanh toán' },
];

const CATEGORY_OPTIONS: Array<{ value: ProductCategory; label: string }> = [
  { value: 'PHONE', label: 'Điện thoại' },
  { value: 'LAPTOP', label: 'Laptop' },
  { value: 'MACBOOK', label: 'MacBook' },
];

interface SpecRow {
  key: string;
  value: string;
}

interface ProductFormState {
  id: number | null;
  name: string;
  brand: string;
  category: ProductCategory;
  basePrice: string;
  originalPrice: string;
  imageUrl: string;
  description: string;
  isFeatured: boolean;
  isActive: boolean;
  specs: SpecRow[];
  variants: AdminVariantInput[];
}

function emptyProductForm(): ProductFormState {
  return {
    id: null,
    name: '',
    brand: '',
    category: 'PHONE',
    basePrice: '',
    originalPrice: '',
    imageUrl: '',
    description: '',
    isFeatured: false,
    isActive: true,
    specs: [{ key: 'Màn hình', value: '' }],
    variants: [
      {
        color: 'Đen',
        storage: '256GB',
        ram: '8GB',
        price: 0,
        stock: 10,
      },
    ],
  };
}

function productToForm(product: ProductWithVariants): ProductFormState {
  const specEntries = Object.entries(product.specs ?? {});
  return {
    id: product.id,
    name: product.name,
    brand: product.brand,
    category: product.category,
    basePrice: String(product.base_price),
    originalPrice: String(product.original_price),
    imageUrl: product.image_url,
    description: product.description,
    isFeatured: product.is_featured === 1,
    isActive: product.is_active === 1,
    specs:
      specEntries.length > 0
        ? specEntries.map(([key, value]) => ({ key, value }))
        : [{ key: '', value: '' }],
    variants:
      product.variants.length > 0
        ? product.variants.map((v) => ({
            id: v.id,
            sku: v.sku,
            color: v.color,
            storage: v.storage,
            ram: v.ram,
            price: v.price,
            stock: v.stock,
            imageUrl: v.image_url,
          }))
        : [
            {
              color: 'Đen',
              storage: '256GB',
              ram: '8GB',
              price: product.base_price,
              stock: 0,
            },
          ],
  };
}

export default function AdminDashboardClient({
  initialStats,
  initialOrders,
  initialProducts,
}: AdminDashboardClientProps) {
  const [activeTab, setActiveTab] = useState<ActiveTab>('orders');
  const [stats, setStats] = useState<AdminStats>(initialStats);
  const [orders, setOrders] = useState<OrderWithItems[]>(initialOrders);
  const [products, setProducts] = useState<ProductWithVariants[]>(initialProducts);

  const [statusFilter, setStatusFilter] = useState<OrderStatus | 'ALL'>('ALL');
  const [expandedOrderIds, setExpandedOrderIds] = useState<Record<number, boolean>>({});
  const [updatingOrderId, setUpdatingOrderId] = useState<number | null>(null);
  const [togglingProductId, setTogglingProductId] = useState<number | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [formState, setFormState] = useState<ProductFormState>(emptyProductForm);
  const [savingProduct, setSavingProduct] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  useEffect(() => {
    if (!modalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setModalOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [modalOpen]);

  async function refreshStats() {
    const res = await fetch('/api/admin/stats', { cache: 'no-store' });
    if (res.ok) {
      const data = (await res.json()) as AdminStats;
      setStats(data);
    }
  }

  async function refreshOrders(filter: OrderStatus | 'ALL' = statusFilter) {
    const query = filter === 'ALL' ? '' : `?status=${filter}`;
    const res = await fetch(`/api/admin/orders${query}`, { cache: 'no-store' });
    if (res.ok) {
      const data = (await res.json()) as { orders: OrderWithItems[] };
      setOrders(data.orders);
    }
  }

  async function refreshProducts() {
    const res = await fetch('/api/admin/products', { cache: 'no-store' });
    if (res.ok) {
      const data = (await res.json()) as { products: ProductWithVariants[] };
      setProducts(data.products);
    }
  }

  async function handleFilterChange(nextFilter: OrderStatus | 'ALL') {
    setStatusFilter(nextFilter);
    await refreshOrders(nextFilter);
  }

  async function handleOrderUpdate(
    orderId: number,
    orderStatus: OrderStatus,
    paymentStatus: PaymentStatus,
  ) {
    setUpdatingOrderId(orderId);
    setFeedback(null);
    try {
      const res = await fetch(`/api/admin/orders/${orderId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderStatus, paymentStatus }),
      });
      const data = (await res.json()) as {
        order?: OrderWithItems;
        error?: string;
      };
      if (!res.ok) {
        setFeedback({
          type: 'error',
          message: data.error ?? 'Không thể cập nhật đơn hàng',
        });
        return;
      }
      await Promise.all([refreshOrders(), refreshStats()]);
      setFeedback({
        type: 'success',
        message: `Đã cập nhật đơn hàng ${data.order?.order_code ?? ''}`,
      });
    } catch {
      setFeedback({
        type: 'error',
        message: 'Lỗi kết nối khi cập nhật đơn hàng',
      });
    } finally {
      setUpdatingOrderId(null);
    }
  }

  async function handleToggleProductActive(product: ProductWithVariants) {
    setTogglingProductId(product.id);
    setFeedback(null);
    try {
      const nextActive = product.is_active !== 1;
      const res = await fetch(`/api/admin/products/${product.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive: nextActive }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setFeedback({
          type: 'error',
          message: data.error ?? 'Không thể thay đổi trạng thái sản phẩm',
        });
        return;
      }
      await Promise.all([refreshProducts(), refreshStats()]);
      setFeedback({
        type: 'success',
        message: nextActive
          ? `Đã hiển thị sản phẩm "${product.name}"`
          : `Đã ẩn sản phẩm "${product.name}"`,
      });
    } catch {
      setFeedback({
        type: 'error',
        message: 'Lỗi kết nối khi cập nhật sản phẩm',
      });
    } finally {
      setTogglingProductId(null);
    }
  }

  function openCreateModal() {
    setFormState(emptyProductForm());
    setUploadError(null);
    setModalOpen(true);
  }

  function openEditModal(product: ProductWithVariants) {
    setFormState(productToForm(product));
    setUploadError(null);
    setModalOpen(true);
  }

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setUploadingImage(true);
    setUploadError(null);
    try {
      const formData = new FormData();
      formData.append('file', file);

      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        body: formData,
      });
      const data = (await res.json()) as { imageUrl?: string; error?: string };
      if (!res.ok || !data.imageUrl) {
        setUploadError(data.error ?? 'Không thể tải ảnh lên');
        return;
      }

      const uploadedUrl = data.imageUrl;
      setFormState((prev) => ({
        ...prev,
        imageUrl: uploadedUrl,
        variants: prev.variants.map((v) =>
          !v.imageUrl || v.imageUrl === prev.imageUrl
            ? { ...v, imageUrl: uploadedUrl }
            : v,
        ),
      }));
    } catch {
      setUploadError('Lỗi kết nối khi tải ảnh lên');
    } finally {
      setUploadingImage(false);
    }
  }

  async function handleSaveProduct(e: React.FormEvent) {
    e.preventDefault();
    setSavingProduct(true);
    setFeedback(null);

    const specsRecord: Record<string, string> = {};
    for (const row of formState.specs) {
      const k = row.key.trim();
      const v = row.value.trim();
      if (k && v) {
        specsRecord[k] = v;
      }
    }

    const payload = {
      name: formState.name.trim(),
      brand: formState.brand.trim(),
      category: formState.category,
      basePrice: Number(formState.basePrice),
      originalPrice: Number(formState.originalPrice || formState.basePrice),
      imageUrl: formState.imageUrl.trim(),
      description: formState.description.trim(),
      isFeatured: formState.isFeatured,
      isActive: formState.isActive,
      specs: specsRecord,
      variants: formState.variants.map((v) => ({
        id: v.id,
        sku: v.sku,
        color: v.color.trim(),
        storage: v.storage.trim(),
        ram: v.ram.trim(),
        price: Number(v.price),
        stock: Number(v.stock),
        imageUrl: v.imageUrl,
      })),
    };

    try {
      const isEdit = formState.id !== null;
      const url = isEdit
        ? `/api/admin/products/${formState.id}`
        : '/api/admin/products';
      const method = isEdit ? 'PATCH' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setFeedback({
          type: 'error',
          message: data.error ?? 'Không thể lưu sản phẩm',
        });
        return;
      }

      setModalOpen(false);
      await Promise.all([refreshProducts(), refreshStats()]);
      setFeedback({
        type: 'success',
        message: isEdit
          ? 'Đã cập nhật sản phẩm thành công'
          : 'Đã thêm sản phẩm mới thành công',
      });
    } catch {
      setFeedback({
        type: 'error',
        message: 'Lỗi kết nối khi lưu sản phẩm',
      });
    } finally {
      setSavingProduct(false);
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A] sm:text-3xl">
            Quản trị cửa hàng Orca
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Theo dõi doanh thu, xử lý đơn hàng và quản lý danh mục sản phẩm
          </p>
        </div>
      </div>

      {/* 4 KPI Cards */}
      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-slate-500">
              Tổng doanh thu
            </span>
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50 text-[#0284C7]">
              <Banknote className="h-5 w-5" aria-hidden="true" />
            </span>
          </div>
          <p className="font-display mt-3 text-2xl font-bold text-[#0F172A] tabular-nums">
            {formatVND(stats.totalRevenue)}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Không tính các đơn đã hủy
          </p>
        </div>

        <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-slate-500">
              Đơn chờ xác nhận
            </span>
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
              <Clock className="h-5 w-5" aria-hidden="true" />
            </span>
          </div>
          <p className="font-display mt-3 text-2xl font-bold text-[#0F172A] tabular-nums">
            {stats.pendingOrders}
          </p>
          <p className="mt-1 text-xs text-slate-500">Cần kiểm tra &amp; xử lý</p>
        </div>

        <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-slate-500">
              Sản phẩm đang bán
            </span>
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <ShoppingBag className="h-5 w-5" aria-hidden="true" />
            </span>
          </div>
          <p className="font-display mt-3 text-2xl font-bold text-[#0F172A] tabular-nums">
            {stats.totalActiveProducts}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Hiển thị trên gian hàng
          </p>
        </div>

        <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-slate-500">
              Biến thể sắp hết hàng
            </span>
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
              <AlertTriangle className="h-5 w-5" aria-hidden="true" />
            </span>
          </div>
          <p className="font-display mt-3 text-2xl font-bold text-[#0F172A] tabular-nums">
            {stats.lowStockVariants}
          </p>
          <p className="mt-1 text-xs text-slate-500">Tồn kho ≤ 5 sản phẩm</p>
        </div>
      </div>

      {feedback && (
        <div
          className={`mb-6 flex items-center justify-between rounded-xl border px-4 py-3 text-sm font-medium ${
            feedback.type === 'success'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
              : 'border-rose-200 bg-rose-50 text-rose-800'
          }`}
        >
          <span>{feedback.message}</span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="ml-4 text-current opacity-70 hover:opacity-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Tabs */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-3">
        <div className="flex gap-2 rounded-full border border-slate-200 bg-white p-1 shadow-2xs">
          <button
            type="button"
            onClick={() => setActiveTab('orders')}
            className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition ${
              activeTab === 'orders'
                ? 'bg-[#0F172A] text-white shadow-2xs'
                : 'text-slate-600 hover:bg-slate-100 hover:text-[#0F172A]'
            }`}
          >
            <Package className="h-4 w-4" aria-hidden="true" />
            Đơn hàng ({orders.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('products')}
            className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition ${
              activeTab === 'products'
                ? 'bg-[#0F172A] text-white shadow-2xs'
                : 'text-slate-600 hover:bg-slate-100 hover:text-[#0F172A]'
            }`}
          >
            <Box className="h-4 w-4" aria-hidden="true" />
            Sản phẩm ({products.length})
          </button>
        </div>

        {activeTab === 'products' && (
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-full bg-[#0284C7] px-5 py-2 text-sm font-bold text-white shadow-xs transition hover:bg-[#0369A1]"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Thêm sản phẩm
          </button>
        )}
      </div>

      {/* Orders Tab */}
      {activeTab === 'orders' && (
        <div>
          <div className="mb-5 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => handleFilterChange('ALL')}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                statusFilter === 'ALL'
                  ? 'border-[#0284C7] bg-[#0284C7] text-white'
                  : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
              }`}
            >
              Tất cả
            </button>
            {ORDER_STATUS_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => handleFilterChange(opt.value)}
                className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                  statusFilter === opt.value
                    ? 'border-[#0284C7] bg-[#0284C7] text-white'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {orders.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-10 text-center text-sm text-slate-600">
              Không có đơn hàng nào phù hợp với bộ lọc hiện tại.
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => {
                const statusMeta = ORDER_STATUS_META[order.order_status];
                const paymentMeta = getPaymentStatusMeta(order.payment_status);
                const isExpanded = Boolean(expandedOrderIds[order.id]);
                const isUpdating = updatingOrderId === order.id;

                return (
                  <div
                    key={order.id}
                    className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div>
                        <div className="flex flex-wrap items-center gap-2.5">
                          <span className="font-mono text-base font-bold text-[#0F172A]">
                            {order.order_code}
                          </span>
                          <span
                            className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${statusMeta.badgeClass}`}
                          >
                            {statusMeta.label}
                          </span>
                          <span
                            className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${paymentMeta.badgeClass}`}
                          >
                            {paymentMeta.label}
                          </span>
                        </div>
                        <p className="mt-1.5 text-sm text-slate-700">
                          <span className="font-semibold">
                            {order.customer_name}
                          </span>{' '}
                          • {order.customer_phone}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-500">
                          {order.shipping_address}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          {formatDateTimeVN(order.created_at)} •{' '}
                          {getPaymentMethodLabel(order.payment_method)}
                        </p>
                      </div>

                      <div className="flex flex-col items-end gap-2">
                        <span className="text-lg font-bold text-[#0284C7]">
                          {formatVND(order.total_amount)}
                        </span>

                        <div className="flex flex-wrap items-center gap-2">
                          <select
                            aria-label={`Trạng thái đơn ${order.order_code}`}
                            disabled={isUpdating}
                            value={order.order_status}
                            onChange={(e) =>
                              handleOrderUpdate(
                                order.id,
                                e.target.value as OrderStatus,
                                order.payment_status,
                              )
                            }
                            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800 focus:border-[#0284C7] focus:outline-none"
                          >
                            {ORDER_STATUS_OPTIONS.map((opt) => (
                              <option key={opt.value} value={opt.value}>
                                {opt.label}
                              </option>
                            ))}
                          </select>

                          <select
                            aria-label={`Thanh toán đơn ${order.order_code}`}
                            disabled={isUpdating}
                            value={order.payment_status}
                            onChange={(e) =>
                              handleOrderUpdate(
                                order.id,
                                order.order_status,
                                e.target.value as PaymentStatus,
                              )
                            }
                            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800 focus:border-[#0284C7] focus:outline-none"
                          >
                            {PAYMENT_STATUS_OPTIONS.map((opt) => (
                              <option key={opt.value} value={opt.value}>
                                {opt.label}
                              </option>
                            ))}
                          </select>

                          <button
                            type="button"
                            onClick={() =>
                              setExpandedOrderIds((prev) => ({
                                ...prev,
                                [order.id]: !prev[order.id],
                              }))
                            }
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                          >
                            {order.items.length} sản phẩm
                            {isExpanded ? (
                              <ChevronUp className="h-3.5 w-3.5" />
                            ) : (
                              <ChevronDown className="h-3.5 w-3.5" />
                            )}
                          </button>
                        </div>
                      </div>
                    </div>

                    {isExpanded && (
                      <div className="mt-4 border-t border-slate-100 pt-3">
                        {order.note && (
                          <p className="mb-2 text-xs text-slate-600">
                            <span className="font-semibold">Ghi chú:</span>{' '}
                            {order.note}
                          </p>
                        )}
                        <div className="divide-y divide-slate-100">
                          {order.items.map((item) => (
                            <div
                              key={item.id}
                              className="flex items-center justify-between py-2 text-sm"
                            >
                              <div>
                                <p className="font-medium text-[#0F172A]">
                                  {item.product_name}
                                </p>
                                <p className="text-xs text-slate-500">
                                  {item.variant_label} • SL: {item.quantity}
                                </p>
                              </div>
                              <span className="font-semibold text-slate-800">
                                {formatVND(item.unit_price * item.quantity)}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Products Tab */}
      {activeTab === 'products' && (
        <div className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-[#F5F5F7] text-xs font-bold uppercase tracking-wider text-slate-600">
                <tr>
                  <th className="px-4 py-3.5">Sản phẩm</th>
                  <th className="px-4 py-3.5">Danh mục</th>
                  <th className="px-4 py-3.5">Giá cơ bản</th>
                  <th className="px-4 py-3.5">Tổng tồn kho</th>
                  <th className="px-4 py-3.5">Trạng thái</th>
                  <th className="px-4 py-3.5 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {products.map((product) => {
                  const totalStock = product.variants.reduce(
                    (sum, v) => sum + v.stock,
                    0,
                  );
                  const isActive = product.is_active === 1;
                  const isToggling = togglingProductId === product.id;

                  return (
                    <tr key={product.id} className="transition hover:bg-slate-50/70">
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-[#F5F5F7] p-1">
                            <img
                              src={product.image_url}
                              alt={product.name}
                              className="h-full w-full object-contain"
                            />
                          </div>
                          <div>
                            <p className="font-bold text-[#0F172A]">
                              {product.name}
                            </p>
                            <p className="text-xs text-slate-500">
                              {product.brand} • {product.variants.length} phiên bản
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-slate-700">
                        {CATEGORY_OPTIONS.find(
                          (c) => c.value === product.category,
                        )?.label ?? product.category}
                      </td>
                      <td className="px-4 py-3.5 font-bold text-[#0284C7] tabular-nums">
                        {formatVND(product.base_price)}
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`font-bold tabular-nums ${
                            totalStock <= 5
                              ? 'text-rose-600'
                              : 'text-slate-800'
                          }`}
                        >
                          {totalStock}
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                            isActive
                              ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                              : 'border-slate-200 bg-slate-100 text-slate-600'
                          }`}
                        >
                          {isActive ? 'Đang bán' : 'Đã ẩn'}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => openEditModal(product)}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:border-[#0284C7] hover:text-[#0284C7]"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                            Sửa
                          </button>
                          <button
                            type="button"
                            disabled={isToggling}
                            onClick={() => handleToggleProductActive(product)}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:border-slate-300 hover:bg-slate-50"
                          >
                            {isActive ? (
                              <>
                                <EyeOff className="h-3.5 w-3.5" />
                                Ẩn
                              </>
                            ) : (
                              <>
                                <Eye className="h-3.5 w-3.5" />
                                Hiện
                              </>
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Create / Edit Product Modal */}
      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="admin-product-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
        >
          <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl sm:p-7">
            <div className="mb-5 flex items-center justify-between border-b border-slate-200 pb-3.5">
              <h2
                id="admin-product-modal-title"
                className="font-display text-lg font-bold text-[#0F172A]"
              >
                {formState.id !== null
                  ? 'Chỉnh sửa sản phẩm'
                  : 'Thêm sản phẩm mới'}
              </h2>
              <button
                type="button"
                aria-label="Đóng hộp thoại"
                onClick={() => setModalOpen(false)}
                className="rounded-full p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-[#0F172A]"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="space-y-5">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Tên sản phẩm *
                  </label>
                  <input
                    required
                    type="text"
                    value={formState.name}
                    onChange={(e) =>
                      setFormState((s) => ({ ...s, name: e.target.value }))
                    }
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-[#0284C7] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Thương hiệu *
                  </label>
                  <input
                    required
                    type="text"
                    value={formState.brand}
                    onChange={(e) =>
                      setFormState((s) => ({ ...s, brand: e.target.value }))
                    }
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-[#0284C7] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Danh mục *
                  </label>
                  <select
                    value={formState.category}
                    onChange={(e) =>
                      setFormState((s) => ({
                        ...s,
                        category: e.target.value as ProductCategory,
                      }))
                    }
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-[#0284C7] focus:outline-none"
                  >
                    {CATEGORY_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Hình ảnh sản phẩm
                  </label>
                  <div className="flex flex-wrap items-center gap-4 rounded-xl border border-dashed border-slate-300 bg-slate-50/70 p-3">
                    <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-white">
                      {formState.imageUrl ? (
                        <img
                          src={formState.imageUrl}
                          alt={formState.name || 'Xem trước ảnh sản phẩm'}
                          className="h-full w-full object-contain p-1"
                        />
                      ) : (
                        <ImagePlus className="h-7 w-7 text-slate-400" />
                      )}
                    </div>

                    <div className="flex flex-1 flex-col gap-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <label
                          className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#0F172A] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-slate-800 ${
                            uploadingImage ? 'pointer-events-none opacity-60' : ''
                          }`}
                        >
                          <Upload className="h-3.5 w-3.5" />
                          {uploadingImage
                            ? 'Đang tải ảnh lên...'
                            : formState.imageUrl
                              ? 'Đổi ảnh khác'
                              : 'Chọn ảnh từ máy'}
                          <input
                            type="file"
                            accept="image/png,image/jpeg,image/webp,image/gif"
                            onChange={handleImageUpload}
                            disabled={uploadingImage}
                            className="sr-only"
                          />
                        </label>

                        {formState.imageUrl && (
                          <button
                            type="button"
                            onClick={() =>
                              setFormState((s) => ({
                                ...s,
                                imageUrl: '',
                                variants: s.variants.map((v) =>
                                  v.imageUrl === s.imageUrl
                                    ? { ...v, imageUrl: '' }
                                    : v,
                                ),
                              }))
                            }
                            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100"
                          >
                            Xóa ảnh
                          </button>
                        )}
                      </div>
                      <p className="text-xs text-slate-500">
                        Hỗ trợ PNG, JPG, WEBP, GIF (tối đa 5MB).
                      </p>
                      {uploadError && (
                        <p className="text-xs font-medium text-rose-600">
                          {uploadError}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Giá bán (VNĐ) *
                  </label>
                  <input
                    required
                    min={1000}
                    type="number"
                    value={formState.basePrice}
                    onChange={(e) =>
                      setFormState((s) => ({ ...s, basePrice: e.target.value }))
                    }
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-[#0284C7] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Giá niêm yết (VNĐ)
                  </label>
                  <input
                    min={1000}
                    type="number"
                    value={formState.originalPrice}
                    onChange={(e) =>
                      setFormState((s) => ({
                        ...s,
                        originalPrice: e.target.value,
                      }))
                    }
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-[#0284C7] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Mô tả sản phẩm
                </label>
                <textarea
                  rows={2}
                  value={formState.description}
                  onChange={(e) =>
                    setFormState((s) => ({ ...s, description: e.target.value }))
                  }
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-[#0284C7] focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap gap-6">
                <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-700">
                  <input
                    type="checkbox"
                    checked={formState.isFeatured}
                    onChange={(e) =>
                      setFormState((s) => ({
                        ...s,
                        isFeatured: e.target.checked,
                      }))
                    }
                    className="h-4 w-4 rounded border-slate-300 text-[#0284C7]"
                  />
                  Sản phẩm nổi bật
                </label>
                <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-700">
                  <input
                    type="checkbox"
                    checked={formState.isActive}
                    onChange={(e) =>
                      setFormState((s) => ({
                        ...s,
                        isActive: e.target.checked,
                      }))
                    }
                    className="h-4 w-4 rounded border-slate-300 text-[#0284C7]"
                  />
                  Đang mở bán
                </label>
              </div>

              {/* Specs */}
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase text-slate-600">
                    Thông số kỹ thuật
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setFormState((s) => ({
                        ...s,
                        specs: [...s.specs, { key: '', value: '' }],
                      }))
                    }
                    className="text-xs font-semibold text-[#0284C7] hover:underline"
                  >
                    + Thêm thông số
                  </button>
                </div>
                <div className="space-y-2">
                  {formState.specs.map((spec, idx) => (
                    <div key={idx} className="flex gap-2">
                      <input
                        type="text"
                        placeholder="Tên thông số (VD: Chip)"
                        value={spec.key}
                        onChange={(e) =>
                          setFormState((s) => ({
                            ...s,
                            specs: s.specs.map((item, i) =>
                              i === idx
                                ? { ...item, key: e.target.value }
                                : item,
                            ),
                          }))
                        }
                        className="w-1/3 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                      />
                      <input
                        type="text"
                        placeholder="Giá trị (VD: Apple M4)"
                        value={spec.value}
                        onChange={(e) =>
                          setFormState((s) => ({
                            ...s,
                            specs: s.specs.map((item, i) =>
                              i === idx
                                ? { ...item, value: e.target.value }
                                : item,
                            ),
                          }))
                        }
                        className="flex-1 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                      />
                      {formState.specs.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            setFormState((s) => ({
                              ...s,
                              specs: s.specs.filter((_, i) => i !== idx),
                            }))
                          }
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Variants */}
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase text-slate-600">
                    Phiên bản (Màu sắc / Dung lượng / RAM / Giá / Tồn kho) *
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setFormState((s) => ({
                        ...s,
                        variants: [
                          ...s.variants,
                          {
                            color: '',
                            storage: '256GB',
                            ram: '8GB',
                            price: Number(s.basePrice) || 0,
                            stock: 5,
                          },
                        ],
                      }))
                    }
                    className="text-xs font-semibold text-[#0284C7] hover:underline"
                  >
                    + Thêm phiên bản
                  </button>
                </div>
                <div className="space-y-2.5">
                  {formState.variants.map((variant, idx) => (
                    <div
                      key={idx}
                      className="grid grid-cols-2 gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3 sm:grid-cols-6"
                    >
                      <input
                        required
                        type="text"
                        placeholder="Màu sắc"
                        value={variant.color}
                        onChange={(e) =>
                          setFormState((s) => ({
                            ...s,
                            variants: s.variants.map((v, i) =>
                              i === idx ? { ...v, color: e.target.value } : v,
                            ),
                          }))
                        }
                        className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                      />
                      <input
                        required
                        type="text"
                        placeholder="Dung lượng"
                        value={variant.storage}
                        onChange={(e) =>
                          setFormState((s) => ({
                            ...s,
                            variants: s.variants.map((v, i) =>
                              i === idx
                                ? { ...v, storage: e.target.value }
                                : v,
                            ),
                          }))
                        }
                        className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                      />
                      <input
                        required
                        type="text"
                        placeholder="RAM"
                        value={variant.ram}
                        onChange={(e) =>
                          setFormState((s) => ({
                            ...s,
                            variants: s.variants.map((v, i) =>
                              i === idx ? { ...v, ram: e.target.value } : v,
                            ),
                          }))
                        }
                        className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                      />
                      <input
                        required
                        min={1000}
                        type="number"
                        placeholder="Giá"
                        value={variant.price}
                        onChange={(e) =>
                          setFormState((s) => ({
                            ...s,
                            variants: s.variants.map((v, i) =>
                              i === idx
                                ? { ...v, price: Number(e.target.value) }
                                : v,
                            ),
                          }))
                        }
                        className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                      />
                      <input
                        required
                        min={0}
                        type="number"
                        placeholder="Tồn kho"
                        value={variant.stock}
                        onChange={(e) =>
                          setFormState((s) => ({
                            ...s,
                            variants: s.variants.map((v, i) =>
                              i === idx
                                ? { ...v, stock: Number(e.target.value) }
                                : v,
                            ),
                          }))
                        }
                        className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                      />
                      <div className="flex items-center justify-end">
                        {formState.variants.length > 1 && !variant.id && (
                          <button
                            type="button"
                            onClick={() =>
                              setFormState((s) => ({
                                ...s,
                                variants: s.variants.filter(
                                  (_, i) => i !== idx,
                                ),
                              }))
                            }
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-3 border-t border-slate-200 pt-4">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={savingProduct || uploadingImage}
                  className="rounded-xl bg-[#0284C7] px-5 py-2 text-sm font-semibold text-white hover:bg-[#0369A1] disabled:opacity-60"
                >
                  {savingProduct
                    ? 'Đang lưu...'
                    : uploadingImage
                      ? 'Đang tải ảnh...'
                      : 'Lưu sản phẩm'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
