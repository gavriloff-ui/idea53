'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCart } from './CartProvider';
const links = [{href:'/catalog',label:'Каталог'}, {href:'/solutions',label:'Готовые решения'}, {href:'/constructor',label:'Конструктор'}];
type HeaderUser = { name: string | null; email: string; role: string } | null;
export function Header({ user }: { user: HeaderUser }) {
  const path = usePathname();
  const { count } = useCart();
  return <header className="header"><Link href="/" className="brand"><b>И</b>ДЕЯ <span>мебель · готовые решения</span></Link><nav>{links.map(link => <Link className={path.startsWith(link.href) ? 'active' : ''} href={link.href} key={link.href}>{link.label}</Link>)}{user && user.role !== 'CUSTOMER' && <Link className={path.startsWith('/admin') ? 'active' : ''} href="/admin">Админка</Link>}</nav><div className="headerActions">{user ? <Link href="/account" className="accountLink">{user.name || 'Кабинет'}</Link> : <Link href="/login" className="accountLink">Войти</Link>}<Link href="/cart" className="cartLink">Корзина <span>{count}</span></Link></div></header>;
}
