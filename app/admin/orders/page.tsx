import Link from 'next/link';
import { OrderStatus } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { formatPrice } from '@/data/catalog';
import { statusLabels, statusOrder } from '@/lib/orders';
export const dynamic = 'force-dynamic';
export default async function AdminOrdersPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const { status } = await searchParams;
  const filter = status && (statusOrder as string[]).includes(status) ? status as OrderStatus : undefined;
  const orders = await prisma.order.findMany({ where: filter ? { status: filter } : {}, orderBy: { createdAt: 'desc' }, include: { _count: { select: { items: true } } } }).catch(() => []);
  return <div><div className="adminHead"><div><p className="eyebrow">Продажи</p><h1>Заказы</h1></div><span className="adminCount">{orders.length} шт.</span></div><div className="adminFilters"><Link className={!filter ? 'active' : ''} href="/admin/orders">Все</Link>{(['NEW','CONFIRMED','IN_PRODUCTION','READY','SHIPPED','COMPLETED','CANCELLED'] as OrderStatus[]).map(s => <Link className={filter === s ? 'active' : ''} href={`/admin/orders?status=${s}`} key={s}>{statusLabels[s]}</Link>)}</div><section className="adminPanel">{orders.length === 0 ? <p className="adminEmpty">Заказов с таким статусом нет.</p> : <div className="adminTable">{orders.map(order => <Link className="adminRow" href={`/admin/orders/${order.id}`} key={order.id}><b>{order.number}</b><span>{order.customerName}<small>{order.phone}</small></span><span>{order.createdAt.toLocaleDateString('ru-RU')}</span><span>{order._count.items} поз.</span><span className={`statusBadge status-${order.status}`}>{statusLabels[order.status]}</span><strong>{formatPrice(order.total)}</strong></Link>)}</div>}</section></div>;
}
