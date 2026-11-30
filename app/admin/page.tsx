import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { formatPrice } from '@/data/catalog';
import { statusLabels } from '@/lib/orders';
export const dynamic = 'force-dynamic';
export default async function AdminDashboard() {
  const [orders, newOrders, customers, products, revenue, recent] = await Promise.all([
    prisma.order.count().catch(() => 0),
    prisma.order.count({ where: { status: 'NEW' } }).catch(() => 0),
    prisma.user.count({ where: { role: 'CUSTOMER' } }).catch(() => 0),
    prisma.product.count().catch(() => 0),
    prisma.order.aggregate({ where: { status: { not: 'CANCELLED' } }, _sum: { total: true } }).catch(() => ({ _sum: { total: 0 } })),
    prisma.order.findMany({ orderBy: { createdAt: 'desc' }, take: 6 }).catch(() => []),
  ]);
  return <div><div className="adminHead"><div><p className="eyebrow">Обзор</p><h1>Добрый день</h1></div><Link className="button buttonDark" href="/admin/orders">Все заказы →</Link></div><div className="adminStats"><div><span>Заказы</span><b>{orders}</b><small>{newOrders} новых</small></div><div><span>Выручка</span><b>{formatPrice(revenue._sum.total || 0)}</b><small>без отменённых</small></div><div><span>Покупатели</span><b>{customers}</b><small>зарегистрированных</small></div><div><span>Товары</span><b>{products}</b><small>в каталоге</small></div></div><section className="adminPanel"><div className="adminPanelHead"><h2>Последние заказы</h2><Link href="/admin/orders">Смотреть все →</Link></div>{recent.length === 0 ? <p className="adminEmpty">Заказов ещё нет. Оформите тестовый заказ на сайте.</p> : <div className="adminTable">{recent.map(order => <Link className="adminRow" href={`/admin/orders/${order.id}`} key={order.id}><b>{order.number}</b><span>{order.customerName}</span><span>{order.createdAt.toLocaleDateString('ru-RU')}</span><span className={`statusBadge status-${order.status}`}>{statusLabels[order.status]}</span><strong>{formatPrice(order.total)}</strong></Link>)}</div>}</section></div>;
}
