import Link from 'next/link';
import { notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { formatPrice } from '@/data/catalog';
import { deliveryLabels, paymentLabels, statusLabels, statusOrder } from '@/lib/orders';
import { updateOrderStatus } from '@/app/admin/actions';
export const dynamic = 'force-dynamic';
export default async function AdminOrderPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ saved?: string }> }) {
  const { id } = await params;
  const { saved } = await searchParams;
  const order = await prisma.order.findUnique({ where: { id }, include: { items: true, user: { select: { email: true, name: true } } } }).catch(() => null);
  if (!order) notFound();
  const delivery = order.delivery as { method: string; city?: string | null; address?: string | null; price?: number };
  return <div><div className="adminHead"><div><p className="eyebrow">Заказ</p><h1>{order.number}</h1>{saved === '1' && <p className="formOk">Статус обновлён</p>}</div><Link className="button buttonSecondary" href="/admin/orders">← К заказам</Link></div><div className="adminOrderGrid"><section className="adminPanel"><div className="adminPanelHead"><h2>Состав</h2><span>{order.items.length} позиций</span></div>{order.items.map(item => <div className="adminLine" key={item.id}><span>{item.name} × {item.quantity}</span><b>{formatPrice(item.unitPrice * item.quantity)}</b></div>)}<div className="summaryTotal"><span>Итого</span><b>{formatPrice(order.total)}</b></div><form action={updateOrderStatus} className="statusForm"><input type="hidden" name="id" value={order.id} /><label>Статус<select name="status" defaultValue={order.status}>{statusOrder.map(s => <option value={s} key={s}>{statusLabels[s]}</option>)}<option value="CANCELLED">Отменён</option></select></label><button className="button buttonDark">Сохранить статус</button></form></section><aside className="adminPanel"><h2>Покупатель</h2><div className="adminInfo"><div><span>Имя</span><b>{order.customerName}</b></div><div><span>Телефон</span><b>{order.phone}</b></div><div><span>E-mail</span><b>{order.email}</b></div>{order.user && <div><span>Аккаунт</span><b>{order.user.email}</b></div>}<div><span>Получение</span><b>{deliveryLabels[delivery.method] || delivery.method}</b></div>{delivery.address && <div><span>Адрес</span><b>{delivery.city}, {delivery.address}</b></div>}<div><span>Оплата</span><b>{paymentLabels[order.payment] || order.payment}</b></div><div><span>Комментарий</span><b>{order.comment || '—'}</b></div></div><Link className="textLink" href={`/order/${order.id}`}>Открыть страницу заказа →</Link></aside></div></div>;
}
