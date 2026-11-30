'use client';
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { ConfigPayload } from '@/lib/pricing';

export type CartItem = { key: string; kind: 'product' | 'solution' | 'config'; slug: string; name: string; price: number; image: string; qty: number; config?: ConfigPayload };
type CartContextValue = { items: CartItem[]; count: number; total: number; add: (item: Omit<CartItem, 'key' | 'qty'>) => void; remove: (key: string) => void; setQty: (key: string, qty: number) => void; clear: () => void; ready: boolean };
const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [ready, setReady] = useState(false);
  useEffect(() => { try { const raw = localStorage.getItem('idea_cart'); if (raw) setItems(JSON.parse(raw)); } catch {} setReady(true); }, []);
  useEffect(() => { if (ready) localStorage.setItem('idea_cart', JSON.stringify(items)); }, [items, ready]);
  const value = useMemo<CartContextValue>(() => ({
    items,
    count: items.reduce((s, i) => s + i.qty, 0),
    total: items.reduce((s, i) => s + i.price * i.qty, 0),
    add: (item) => setItems(prev => { const key = `${item.kind}:${item.slug}`; const found = prev.find(i => i.key === key); return found ? prev.map(i => i.key === key ? { ...i, qty: i.qty + 1 } : i) : [...prev, { ...item, key, qty: 1 }]; }),
    remove: (key) => setItems(prev => prev.filter(i => i.key !== key)),
    setQty: (key, qty) => setItems(prev => qty < 1 ? prev.filter(i => i.key !== key) : prev.map(i => i.key === key ? { ...i, qty } : i)),
    clear: () => setItems([]),
    ready,
  }), [items, ready]);
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() { const ctx = useContext(CartContext); if (!ctx) throw new Error('useCart must be used inside CartProvider'); return ctx; }
