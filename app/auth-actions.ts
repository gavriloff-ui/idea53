'use server';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { createSession, destroySession, hashPassword, verifyPassword } from '@/lib/auth';

export type AuthState = { error?: string };
const email = z.string().email('Введите корректный e-mail').max(160);
const password = z.string().min(8, 'Пароль должен быть не короче 8 символов').max(100);

export async function registerAction(_: AuthState, formData: FormData): Promise<AuthState> {
  const parsed = z.object({ name: z.string().trim().min(2, 'Укажите имя').max(80), email, password }).safeParse({
    name: formData.get('name'), email: formData.get('email'), password: formData.get('password'),
  });
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const exists = await prisma.user.findUnique({ where: { email: parsed.data.email.toLowerCase() } });
  if (exists) return { error: 'Пользователь с таким e-mail уже зарегистрирован' };
  const user = await prisma.user.create({
    data: { name: parsed.data.name, email: parsed.data.email.toLowerCase(), passwordHash: await hashPassword(parsed.data.password) },
  });
  await createSession(user.id);
  redirect('/account');
}

export async function loginAction(_: AuthState, formData: FormData): Promise<AuthState> {
  const parsed = z.object({ email, password, next: z.string().optional() }).safeParse({
    email: formData.get('email'), password: formData.get('password'), next: formData.get('next')?.toString(),
  });
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const user = await prisma.user.findUnique({ where: { email: parsed.data.email.toLowerCase() } });
  if (!user?.passwordHash || !(await verifyPassword(parsed.data.password, user.passwordHash))) {
    return { error: 'Неверный e-mail или пароль' };
  }
  await createSession(user.id);
  const next = parsed.data.next?.startsWith('/') ? parsed.data.next : '/account';
  redirect(next);
}

export async function logoutAction() {
  await destroySession();
  redirect('/');
}
