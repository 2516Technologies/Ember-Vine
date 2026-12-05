import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import type { CartItem, Product } from '@/lib/types';
import { useToast } from '@/components/Toast';

const KEY = 'embervine.cart.v1';

interface CartState {
  items: CartItem[];
  count: number;
  subtotal: number;
  isOpen: boolean;
  add: (product: Pick<Product, 'sku' | 'name' | 'price_usd' | 'image_path'>, quantity?: number) => void;
  setQuantity: (sku: string, quantity: number) => void;
  remove: (sku: string) => void;
  clear: () => void;
  openDrawer: () => void;
  closeDrawer: () => void;
}

const CartContext = createContext<CartState | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const { push } = useToast();
  const [items, setItems] = useState<CartItem[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          setItems(
            parsed.filter(
              (i: CartItem) =>
                typeof i?.sku === 'string' &&
                typeof i?.name === 'string' &&
                Number.isFinite(i?.price) &&
                Number.isInteger(i?.quantity) &&
                i.quantity > 0
            )
          );
        }
      }
    } catch {
      // ignore corrupted cart
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(items));
    } catch {
      // ignore quota errors
    }
  }, [items, hydrated]);

  const add = useCallback(
    (product: Pick<Product, 'sku' | 'name' | 'price_usd' | 'image_path'>, quantity = 1) => {
      setItems((prev) => {
        const found = prev.find((i) => i.sku === product.sku);
        if (found) {
          return prev.map((i) => (i.sku === product.sku ? { ...i, quantity: i.quantity + quantity } : i));
        }
        return [
          ...prev,
          {
            sku: product.sku,
            name: product.name,
            price: Number(product.price_usd),
            image_path: product.image_path,
            quantity,
          },
        ];
      });
      setIsOpen(true);
      push(`${product.name} added to cart`, 'success');
    },
    [push]
  );

  const setQuantity = useCallback((sku: string, quantity: number) => {
    setItems((prev) =>
      quantity <= 0
        ? prev.filter((i) => i.sku !== sku)
        : prev.map((i) => (i.sku === sku ? { ...i, quantity } : i))
    );
  }, []);

  const remove = useCallback((sku: string) => {
    setItems((prev) => prev.filter((i) => i.sku !== sku));
  }, []);

  const clear = useCallback(() => setItems([]), []);
  const openDrawer = useCallback(() => setIsOpen(true), []);
  const closeDrawer = useCallback(() => setIsOpen(false), []);

  const count = useMemo(() => items.reduce((n, i) => n + i.quantity, 0), [items]);
  const subtotal = useMemo(() => items.reduce((s, i) => s + i.quantity * i.price, 0), [items]);

  const value: CartState = { items, count, subtotal, isOpen, add, setQuantity, remove, clear, openDrawer, closeDrawer };
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartState {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside CartProvider');
  return ctx;
}
