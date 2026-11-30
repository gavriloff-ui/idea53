'use client';
import Image from 'next/image';
import Link from 'next/link';
import { formatPrice } from '@/data/catalog';
import { useCart } from '@/components/CartProvider';
export default function CartPage() {
  const { items, total, setQty, remove } = useCart();
  if (!items.length) return <main className="emptyPage"><p className="eyebrow">Корзина</p><h1>Ваша корзина<br /><i>пока пуста</i></h1><p>Добавьте готовое решение, товар из каталога или свою конфигурацию из конструктора.</p><Link href="/catalog" className="button buttonDark">Перейти в каталог →</Link></main>;
  return <main className="cartPage"><div className="pageIntro smallIntro"><p className="eyebrow">Заказ</p><h1>Ваша <i>корзина</i></h1></div><div className="cartLayout"><section className="cartItems">{items.map(item => <article className="cartItem" key={item.key}><div className="cartImage"><Image src={item.image} alt={item.name} width={220} height={160} /></div><div className="cartItemBody"><small>{item.kind === 'product' ? 'Товар' : item.kind === 'config' ? `Конфигурация · ${item.config?.modules.length || 0} модулей` : 'Готовое решение'}</small><h2>{item.name}</h2><div className="cartItemBottom"><div className="qtyControl"><button onClick={() => setQty(item.key, item.qty - 1)}>−</button><span>{item.qty}</span><button onClick={() => setQty(item.key, item.qty + 1)}>+</button></div><b>{formatPrice(item.price * item.qty)}</b></div></div><button className="removeItem" onClick={() => remove(item.key)} aria-label="Удалить">✕</button></article>)}</section><aside className="cartSummary"><h2>Итого</h2><div><span>Товары</span><b>{formatPrice(total)}</b></div><div><span>Доставка</span><span>рассчитаем при оформлении</span></div><div className="summaryTotal"><span>К оплате</span><b>{formatPrice(total)}</b></div><Link href="/checkout" className="button buttonDark wide">Перейти к оформлению →</Link><Link href="/catalog" className="textLink cartContinue">Продолжить покупки</Link></aside></div></main>;
}
