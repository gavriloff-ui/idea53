'use server';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { getSessionUser } from '@/lib/auth';
import { getProduct, getSolution } from '@/lib/catalog';
import { DELIVERY_PRICE } from '@/lib/orders';
import { configPrice } from '@/lib/pricing';

export type CheckoutState = { error?: string };
const configSchema = z.object({
  room: z.object({ w: z.number().int().min(500).max(10000), d: z.number().int().min(500).max(10000), h: z.number().int().min(1000).max(5000) }),
  modules: z.array(z.object({ id: z.string().max(120), name: z.string().max(240), cat: z.string().max(30), w: z.number().int().min(1).max(10000), h: z.number().int().min(1).max(5000), d: z.number().int().min(1).max(5000), color: z.string().max(160).optional(), x: z.number().optional(), y: z.number().optional(), z: z.number().optional() })).min(1).max(120),
});
const cartItem = z.object({ kind: z.enum(['product', 'solution', 'config']), slug: z.string().min(1), qty: z.number().int().min(1).max(20), config: z.unknown().optional() });
const schema = z.object({
  customerName: z.string().trim().min(2, 'Укажите имя').max(100),
  phone: z.string().trim().min(10, 'Укажите телефон').max(30),
  email: z.string().email('Укажите корректный e-mail'),
  method: z.enum(['pickup', 'delivery']),
  city: z.string().trim().max(100).optional(),
  address: z.string().trim().max(300).optional(),
  comment: z.string().trim().max(1000).optional(),
  payment: z.enum(['invoice', 'cash']),
  items: z.string().min(2),
}).refine(v => v.method !== 'delivery' || (v.city && v.address), { message: 'Для доставки укажите город и адрес', path: ['address'] });

async function nextNumber() {
  const year = new Date().getFullYear();
  const count = await prisma.order.count();
  for (let i = 1; i <= 30; i++) {
    const number = `IDEA-${year}-${String(count + i).padStart(4, '0')}`;
    if (!(await prisma.order.findUnique({ where: { number } }))) return number;
  }
  throw new Error('Не удалось создать номер заказа');
}

export async function createOrderAction(_: CheckoutState, formData: FormData): Promise<CheckoutState> {
  const parsed = schema.safeParse({ customerName: formData.get('customerName'), phone: formData.get('phone'), email: formData.get('email'), method: formData.get('method'), city: formData.get('city') || undefined, address: formData.get('address') || undefined, comment: formData.get('comment') || undefined, payment: formData.get('payment'), items: formData.get('items') });
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  let input: unknown;
  try { input = JSON.parse(parsed.data.items); } catch { return { error: 'Некорректный состав корзины' }; }
  const itemsParsed = z.array(cartItem).min(1).max(50).safeParse(input);
  if (!itemsParsed.success) return { error: 'Проверьте состав корзины' };

  const resolved: { name: string; unitPrice: number; quantity: number; config?: unknown }[] = [];
  for (const item of itemsParsed.data) {
    if (item.kind === 'config') {
      const parsedConfig = configSchema.safeParse(item.config);
      if (!parsedConfig.success) return { error: 'Некорректная конфигурация в корзине' };
      resolved.push({ name: `Конфигурация ${parsedConfig.data.room.w}×${parsedConfig.data.room.d}`, unitPrice: configPrice(parsedConfig.data.modules), quantity: item.qty, config: parsedConfig.data });
      continue;
    }
    const source = item.kind === 'product' ? await getProduct(item.slug) : await getSolution(item.slug);
    if (!source) return { error: 'Один из товаров больше недоступен' };
    resolved.push({ name: source.name, unitPrice: source.price, quantity: item.qty });
  }
  const subtotal = resolved.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);
  const deliveryPrice = parsed.data.method === 'delivery' ? DELIVERY_PRICE : 0;
  const user = await getSessionUser();
  let orderId: string;
  try {
    const order = await prisma.order.create({ data: {
      number: await nextNumber(), customerName: parsed.data.customerName, phone: parsed.data.phone, email: parsed.data.email.toLowerCase(), comment: parsed.data.comment, payment: parsed.data.payment, status: 'NEW', total: subtotal + deliveryPrice, userId: user?.id,
      delivery: { method: parsed.data.method, city: parsed.data.city || null, address: parsed.data.address || null, price: deliveryPrice },
      items: { create: resolved.map(i => ({ name: i.name, unitPrice: i.unitPrice, quantity: i.quantity, config: i.config ? i.config as object : undefined })) },
    } });
    orderId = order.id;
  } catch (error) {
    console.error(error);
    return { error: 'Не удалось оформить заказ. Попробуйте позже или свяжитесь с нами.' };
  }
  redirect(`/order/${orderId}?new=1`);
}
