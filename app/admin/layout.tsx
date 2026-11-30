import Link from 'next/link';
import { requireAdmin } from '@/lib/auth';
import { logoutAction } from '@/app/auth-actions';
export const dynamic = 'force-dynamic';
const nav = [
  { href: '/admin', label: 'Обзор' },
  { href: '/admin/orders', label: 'Заказы' },
  { href: '/admin/products', label: 'Товары' },
  { href: '/admin/solutions', label: 'Готовые решения' },
  { href: '/admin/banners', label: 'Баннеры' },
];
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireAdmin();
  return <div className="adminShell"><aside className="adminSidebar"><div className="adminBrand">ИДЕЯ<span>панель управления</span></div><nav>{nav.map(item => <Link href={item.href} key={item.href}>{item.label}</Link>)}</nav><div className="adminUser"><b>{user.name || user.email}</b><span>{user.role}</span><form action={logoutAction}><button>Выйти</button></form></div><Link className="adminBack" href="/">← На сайт</Link></aside><section className="adminMain">{children}</section></div>;
}
