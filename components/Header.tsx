'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
const links = [{href:'/catalog',label:'Каталог'}, {href:'/solutions',label:'Готовые решения'}, {href:'/constructor',label:'Конструктор'}];
export function Header() { const path = usePathname(); return <header className="header"><Link href="/" className="brand"><b>И</b>ДЕЯ <span>мебель · готовые решения</span></Link><nav>{links.map(link => <Link className={path.startsWith(link.href) ? 'active' : ''} href={link.href} key={link.href}>{link.label}</Link>)}</nav><div className="headerActions"><Link href="/account" className="accountLink">Кабинет</Link><Link href="/cart" className="cartLink">Корзина <span>0</span></Link></div></header>; }
