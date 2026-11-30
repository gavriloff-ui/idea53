import Link from 'next/link';
import { requireUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { formatPrice } from '@/data/catalog';
import { statusLabels } from '@/lib/orders';
import { logoutAction } from '@/app/auth-actions';
export const dynamic = 'force-dynamic';
export const metadata = { title: 'Личный кабинет' };
export default async function AccountPage() {
  const user = await requireUser();
  const [orders, projects] = await Promise.all([
    prisma.order.findMany({ where: { userId: user.id }, orderBy: { createdAt: 'desc' }, take: 20 }).catch(() => []),
    prisma.savedProject.findMany({ where: { userId: user.id }, orderBy: { updatedAt: 'desc' }, take: 20 }).catch(() => []),
  ]);
  return <main className="accountPage"><div className="accountHead"><div><p className="eyebrow">Личный кабинет</p><h1>Здравствуйте,<br /><i>{user.name || user.email}</i></h1></div><form action={logoutAction}><button className="textLink">Выйти</button></form></div><div className="accountStats"><div><b>{orders.length}</b><span>заказов</span></div><div><b>{projects.length}</b><span>сохранённых проектов</span></div><div><b>{user.role === 'ADMIN' ? 'Админ' : 'Покупатель'}</b><span>тип аккаунта</span></div></div>{user.role === 'ADMIN' && <Link href="/admin" className="button buttonDark">Перейти в админку →</Link>}<section className="accountOrders"><div className="catalogTitle"><h2>Мои заказы</h2><span>{orders.length ? 'История заказов' : 'Пока нет заказов'}</span></div>{orders.length === 0 ? <div className="accountEmpty"><p>Соберите первую композицию — она появится здесь вместе со статусом заказа.</p><Link href="/catalog" className="button buttonDark">Выбрать мебель →</Link></div> : <div className="ordersTable">{orders.map(order => <Link href={`/order/${order.id}`} className="orderRow" key={order.id}><span>{order.number}</span><span>{order.createdAt.toLocaleDateString('ru-RU')}</span><span className={`statusBadge status-${order.status}`}>{statusLabels[order.status]}</span><b>{formatPrice(order.total)}</b></Link>)}</div>}</section><section className="accountOrders"><div className="catalogTitle"><h2>Сохранённые проекты</h2><span>{projects.length ? 'Из конструктора' : 'Пока нет проектов'}</span></div>{projects.length === 0 ? <div className="accountEmpty"><p>Соберите конфигурацию в 3D-конструкторе и нажмите «Сохранить» — проект появится здесь.</p><Link href="/constructor" className="button buttonDark">Открыть конструктор →</Link></div> : <div className="ordersTable">{projects.map(project => <div className="orderRow projectRow" key={project.id}><span>{project.name}</span><span>{project.updatedAt.toLocaleDateString('ru-RU')}</span><span>{(project.config as { items?: unknown[] })?.items?.length || 0} модулей</span><b>{formatPrice(project.total)}</b></div>)}</div>}</section></main>;
}
