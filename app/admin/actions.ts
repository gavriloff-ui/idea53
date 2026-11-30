'use server';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { OrderStatus } from '@prisma/client';
import { requireAdmin } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function updateOrderStatus(formData: FormData) {
  await requireAdmin();
  const id = formData.get('id')?.toString();
  const parsed = z.nativeEnum(OrderStatus).safeParse(formData.get('status'));
  if (!id || !parsed.success) return;
  await prisma.order.update({ where: { id }, data: { status: parsed.data } });
  revalidatePath('/admin/orders');
  revalidatePath(`/admin/orders/${id}`);
  revalidatePath(`/order/${id}`);
  revalidatePath('/account');
  redirect(`/admin/orders/${id}?saved=1`);
}

export async function updateProduct(formData: FormData) {
  await requireAdmin();
  const parsed = z.object({ id: z.string().min(1), price: z.coerce.number().int().min(0).max(100_000_000), published: z.coerce.boolean() }).safeParse({ id: formData.get('id'), price: formData.get('price'), published: formData.get('published') === 'on' });
  if (!parsed.success) return;
  const product = await prisma.product.update({ where: { id: parsed.data.id }, data: { price: parsed.data.price, published: parsed.data.published } });
  revalidatePath('/admin/products'); revalidatePath('/catalog'); revalidatePath(`/catalog/${product.roomId}`); revalidatePath('/'); revalidatePath(`/product/${product.slug}`);
}

export async function updateSolution(formData: FormData) {
  await requireAdmin();
  const parsed = z.object({ id: z.string().min(1), price: z.coerce.number().int().min(0).max(100_000_000), published: z.coerce.boolean() }).safeParse({ id: formData.get('id'), price: formData.get('price'), published: formData.get('published') === 'on' });
  if (!parsed.success) return;
  const solution = await prisma.solution.update({ where: { id: parsed.data.id }, data: { price: parsed.data.price, published: parsed.data.published } });
  revalidatePath('/admin/solutions'); revalidatePath('/solutions'); revalidatePath(`/solutions/${solution.slug}`); revalidatePath('/');
}

export async function saveBanner(formData: FormData) {
  await requireAdmin();
  const parsed = z.object({ id: z.string().optional(), title: z.string().trim().min(2).max(160), subtitle: z.string().trim().max(240).optional(), startsAt: z.string().optional(), endsAt: z.string().optional(), image: z.string().trim().refine(v => v.startsWith('/') || /^https?:\/\//.test(v), 'Укажите URL или путь к изображению'), href: z.string().trim().max(300).optional(), sort: z.coerce.number().int().min(0).max(999), active: z.coerce.boolean() }).safeParse({ id: formData.get('id') || undefined, title: formData.get('title'), subtitle: formData.get('subtitle') || undefined, image: formData.get('image'), href: formData.get('href') || undefined, sort: formData.get('sort') || 0, active: formData.get('active') === 'on', startsAt: formData.get('startsAt') || undefined, endsAt: formData.get('endsAt') || undefined });
  if (!parsed.success) return;
  const data = { title: parsed.data.title, subtitle: parsed.data.subtitle || null, image: parsed.data.image, href: parsed.data.href || null, sort: parsed.data.sort, active: parsed.data.active, startsAt: parsed.data.startsAt ? new Date(parsed.data.startsAt) : null, endsAt: parsed.data.endsAt ? new Date(parsed.data.endsAt) : null };
  if (parsed.data.id) await prisma.banner.update({ where: { id: parsed.data.id }, data });
  else await prisma.banner.create({ data });
  revalidatePath('/admin/banners'); revalidatePath('/');
}

export async function deleteBanner(formData: FormData) {
  await requireAdmin();
  const id = formData.get('id')?.toString();
  if (id) await prisma.banner.delete({ where: { id } });
  revalidatePath('/admin/banners'); revalidatePath('/');
}
