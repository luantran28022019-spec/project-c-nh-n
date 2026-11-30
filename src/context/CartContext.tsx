'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';

export interface CartItem {
  productId: number;
  variantId: number;
  slug: string;
  name: string;
  variantLabel: string;
  price: number;
  imageUrl: string;
  quantity: number;
  stock: number;
}

interface RawStoredCartItem {
  productId?: number;
  variantId?: number;
  slug?: string;
  name?: string;
  variantLabel?: string;
  color?: string;
  storage?: string;
  ram?: string;
  price?: number;
  imageUrl?: string;
  quantity?: number;
  stock?: number;
}

interface CartContextValue {
  items: CartItem[];
  totalCount: number;
  subtotal: number;
  hydrated: boolean;
  addItem: (item: CartItem) => void;
  updateQuantity: (variantId: number, quantity: number) => void;
  removeItem: (variantId: number) => void;
  clearCart: () => void;
}

const CART_STORAGE_KEY = 'orca_cart';

const CartContext = createContext<CartContextValue | undefined>(undefined);

function normalizeCartItem(raw: RawStoredCartItem): CartItem | null {
  const variantId = Number(raw.variantId);
  const productId = Number(raw.productId);
  const price = Number(raw.price);
  const stock = Number(raw.stock);
  const quantity = Number(raw.quantity);

  if (
    !Number.isFinite(variantId) ||
    variantId <= 0 ||
    !Number.isFinite(price) ||
    !Number.isFinite(quantity) ||
    quantity <= 0
  ) {
    return null;
  }

  const fallbackLabel = [raw.ram, raw.storage, raw.color]
    .filter((part): part is string => Boolean(part && part.trim()))
    .join(' / ');

  return {
    productId: Number.isFinite(productId) ? productId : 0,
    variantId,
    slug: String(raw.slug ?? ''),
    name: String(raw.name ?? 'Sản phẩm'),
    variantLabel: String(raw.variantLabel || fallbackLabel || 'Mặc định'),
    price,
    imageUrl: String(raw.imageUrl ?? ''),
    stock: Number.isFinite(stock) && stock > 0 ? stock : 99,
    quantity: Math.min(
      Math.max(1, Math.floor(quantity)),
      Number.isFinite(stock) && stock > 0 ? stock : 99,
    ),
  };
}

function readCartFromStorage(): CartItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map((entry) => normalizeCartItem(entry as RawStoredCartItem))
      .filter((item): item is CartItem => item !== null);
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const isInternalWriteRef = useRef(false);

  const persistCart = useCallback((nextItems: CartItem[]) => {
    if (typeof window === 'undefined') return;
    isInternalWriteRef.current = true;
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(nextItems));
      window.dispatchEvent(new Event('orca:cart-updated'));
    } finally {
      isInternalWriteRef.current = false;
    }
  }, []);

  useEffect(() => {
    setItems(readCartFromStorage());
    setHydrated(true);

    const handleExternalSync = () => {
      if (isInternalWriteRef.current) return;
      setItems(readCartFromStorage());
    };

    window.addEventListener('orca:cart-updated', handleExternalSync);
    window.addEventListener('orca:add-to-cart', handleExternalSync);
    window.addEventListener('storage', handleExternalSync);

    return () => {
      window.removeEventListener('orca:cart-updated', handleExternalSync);
      window.removeEventListener('orca:add-to-cart', handleExternalSync);
      window.removeEventListener('storage', handleExternalSync);
    };
  }, []);

  const addItem = useCallback(
    (newItem: CartItem) => {
      setItems((prev) => {
        const existingIdx = prev.findIndex(
          (i) => i.variantId === newItem.variantId,
        );
        let next: CartItem[];
        if (existingIdx >= 0) {
          next = prev.map((item, idx) =>
            idx === existingIdx
              ? {
                  ...item,
                  ...newItem,
                  quantity: Math.min(
                    newItem.stock,
                    item.quantity + newItem.quantity,
                  ),
                }
              : item,
          );
        } else {
          next = [
            ...prev,
            {
              ...newItem,
              quantity: Math.min(newItem.stock, Math.max(1, newItem.quantity)),
            },
          ];
        }
        persistCart(next);
        return next;
      });
    },
    [persistCart],
  );

  const updateQuantity = useCallback(
    (variantId: number, quantity: number) => {
      setItems((prev) => {
        const next =
          quantity <= 0
            ? prev.filter((item) => item.variantId !== variantId)
            : prev.map((item) =>
                item.variantId === variantId
                  ? {
                      ...item,
                      quantity: Math.min(item.stock, Math.max(1, quantity)),
                    }
                  : item,
              );
        persistCart(next);
        return next;
      });
    },
    [persistCart],
  );

  const removeItem = useCallback(
    (variantId: number) => {
      setItems((prev) => {
        const next = prev.filter((item) => item.variantId !== variantId);
        persistCart(next);
        return next;
      });
    },
    [persistCart],
  );

  const clearCart = useCallback(() => {
    setItems([]);
    persistCart([]);
  }, [persistCart]);

  const totalCount = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items],
  );

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [items],
  );

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      totalCount,
      subtotal,
      hydrated,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
    }),
    [
      items,
      totalCount,
      subtotal,
      hydrated,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
    ],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart phải được sử dụng bên trong CartProvider');
  }
  return ctx;
}
