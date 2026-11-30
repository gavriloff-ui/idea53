'use client';
import { useState } from 'react';
import { useCart } from './CartProvider';
type Item = { kind: 'product' | 'solution'; slug: string; name: string; price: number; image: string };
export function AddToCartButton({ item, label = 'Добавить в корзину' }: { item: Item; label?: string }) {
  const { add } = useCart();
  const [added, setAdded] = useState(false);
  return <button className={`button buttonDark wide ${added ? 'addedButton' : ''}`} onClick={() => { add(item); setAdded(true); setTimeout(() => setAdded(false), 1800); }}>{added ? 'Добавлено ✓' : label}</button>;
}
