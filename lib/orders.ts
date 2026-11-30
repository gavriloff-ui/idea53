import type { OrderStatus } from '@prisma/client';
export const statusLabels: Record<OrderStatus, string> = { NEW: 'Новый', CONFIRMED: 'Подтверждён', IN_PRODUCTION: 'В производстве', READY: 'Готов к выдаче', SHIPPED: 'Отправлен', COMPLETED: 'Выполнен', CANCELLED: 'Отменён' };
export const statusOrder: OrderStatus[] = ['NEW', 'CONFIRMED', 'IN_PRODUCTION', 'READY', 'SHIPPED', 'COMPLETED'];
export const paymentLabels: Record<string, string> = { invoice: 'Счёт на оплату', cash: 'При получении' };
export const deliveryLabels: Record<string, string> = { pickup: 'Самовывоз', delivery: 'Доставка' };
export const DELIVERY_PRICE = 4900;
