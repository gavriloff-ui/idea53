import Link from 'next/link';
import { notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { formatPrice } from '@/data/catalog';
import { deliveryLabels, paymentLabels, statusLabels, statusOrder } from '@/lib/orders';
import { ClearCart } from '@/components/ClearCart';
export const dynamic = 'force-dynamic';
export const metadata = { title: 'Заказ' };
export default async function OrderPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ new?: string }> }) {
  const { id } = await params;
  const { new: isNew } = await searchParams;
  const order = await prisma.order.findUnique({ where: { id }, include: { items: true } }).catch(() => null);
  if (!order) notFound();
  const delivery = order.delivery as { method: string; city?: string | null; address?: string | null; price?: number };
  const current = statusOrder.indexOf(order.status);
  return <main className="orderPage">{isNew === '1' && <ClearCart />}<div className="orderThanks"><p className="eyebrow">Заказ {order.number}</p><h1>Спасибо,<br /><i>{order.customerName}!</i></h1><p>Мы получили заказ и свяжемся с вами по телефону {order.phone} для подтверждения.</p></div><div className="orderStatus"><span>Статус</span><b className={`statusBadge status-${order.status}`}>{statusLabels[order.status]}</b></div><div className="orderTrack">{statusOrder.map((status, index) => <div className={index <= current ? 'done' : ''} key={status}><i>{index + 1}</i><span>{statusLabels[status]}</span></div>)}</div><div className="orderGrid"><section className="orderItems"><h2>Состав заказа</h2>{order.items.map(item => <div className="orderLine" key={item.id}><span>{item.name} × {item.quantity}</span><b>{formatPrice(item.unitPrice * item.quantity)}</b></div>)}<div className="summaryTotal"><span>Итого</span><b>{formatPrice(order.total)}</b></div></section><aside className="orderInfo"><h2>Доставка и оплата</h2><div><span>Получение</span><b>{deliveryLabels[delivery.method] || delivery.method}</b></div>{delivery.address && <div><span>Адрес</span><b>{delivery.city}, {delivery.address}</b></div>}<div><span>Оплата</span><b>{paymentLabels[order.payment] || order.payment}</b></div><div><span>Дата</span><b>{order.createdAt.toLocaleDateString('ru-RU')}</b></div></aside></div><Link href="/catalog" className="button buttonSecondary">Продолжить покупки</Link></main>;
}
