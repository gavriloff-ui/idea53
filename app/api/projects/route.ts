import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getSessionUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { configPrice } from '@/lib/pricing';
const moduleSchema = z.object({ cat: z.string(), w: z.number(), h: z.number(), d: z.number() }).passthrough();
const schema = z.object({ name: z.string().trim().min(1).max(120).default('Моя конфигурация'), room: z.object({ w: z.number(), d: z.number(), h: z.number() }).passthrough().default({ w: 3000, d: 2700, h: 2400 }), items: z.array(moduleSchema).min(1).max(200), createdAt: z.string().optional() });
export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: 'Требуется вход' }, { status: 401 });
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'Некорректный проект' }, { status: 400 });
  const total = configPrice(parsed.data.items);
  const project = await prisma.savedProject.create({ data: { name: parsed.data.name, room: JSON.parse(JSON.stringify(parsed.data.room)), config: JSON.parse(JSON.stringify({ items: parsed.data.items, createdAt: parsed.data.createdAt || new Date().toISOString() })), total, userId: user.id } });
  return NextResponse.json({ id: project.id });
}
