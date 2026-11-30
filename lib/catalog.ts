import 'server-only';
import { prisma } from './prisma';
import { banners as fallbackBanners, products as fallbackProducts, solutions as fallbackSolutions, type Banner, type Product, type Room, type Solution } from '@/data/catalog';

type ProductRow = {
  slug: string; name: string; description: string; price: number; images: unknown; dimensions: unknown;
  room: { slug: string }; category: { name: string } | null; series: { name: string } | null; _count: { modules: number };
};
type SolutionRow = { slug: string; name: string; description: string; price: number; images: unknown; room: { slug: string } };

function firstImage(value: unknown): string { return Array.isArray(value) && typeof value[0] === 'string' ? value[0] : ''; }
function dims(value: unknown): string { return value && typeof value === 'object' && 'value' in value && typeof (value as { value: unknown }).value === 'string' ? (value as { value: string }).value : '—'; }
function mapProduct(row: ProductRow): Product {
  const fb = fallbackProducts.find(p => p.slug === row.slug);
  return { slug: row.slug, name: row.name, room: row.room.slug as Room, category: row.category?.name || fb?.category || 'Модульная мебель', series: row.series?.name || fb?.series || 'ИДЕЯ', description: row.description, price: row.price, modules: row._count.modules || fb?.modules || 0, image: firstImage(row.images) || fb?.image || '', badge: fb?.badge, dimensions: dims(row.dimensions) !== '—' ? dims(row.dimensions) : (fb?.dimensions || '—') };
}
function mapSolution(row: SolutionRow): Solution {
  const fb = fallbackSolutions.find(s => s.slug === row.slug);
  return { slug: row.slug, name: row.name, room: row.room.slug as Room, description: row.description, price: row.price, image: firstImage(row.images) || fb?.image || '' };
}

export async function getProducts(room?: Room): Promise<Product[]> {
  try {
    const rows = await prisma.product.findMany({ where: { published: true, ...(room ? { room: { slug: room } } : {}) }, include: { room: true, category: true, series: true, _count: { select: { modules: true } } }, orderBy: { createdAt: 'asc' } });
    return rows.map(mapProduct);
  } catch { return room ? fallbackProducts.filter(p => p.room === room) : fallbackProducts; }
}
export async function getProduct(slug: string): Promise<Product | null> {
  try {
    const row = await prisma.product.findUnique({ where: { slug }, include: { room: true, category: true, series: true, _count: { select: { modules: true } } } });
    if (row) return row.published ? mapProduct(row) : null;
  } catch {}
  return fallbackProducts.find(p => p.slug === slug) || null;
}
export async function getSolutions(room?: Room): Promise<Solution[]> {
  try {
    const rows = await prisma.solution.findMany({ where: { published: true, ...(room ? { room: { slug: room } } : {}) }, include: { room: true }, orderBy: { name: 'asc' } });
    return rows.map(mapSolution);
  } catch { return room ? fallbackSolutions.filter(s => s.room === room) : fallbackSolutions; }
}
export async function getSolution(slug: string): Promise<Solution | null> {
  try {
    const row = await prisma.solution.findUnique({ where: { slug }, include: { room: true } });
    if (row) return row.published ? mapSolution(row) : null;
  } catch {}
  return fallbackSolutions.find(s => s.slug === slug) || null;
}
export async function getBanners(): Promise<Banner[]> {
  try {
    const now = new Date();
    const rows = await prisma.banner.findMany({ where: { active: true, AND: [{ OR: [{ startsAt: null }, { startsAt: { lte: now } }] }, { OR: [{ endsAt: null }, { endsAt: { gte: now } }] }] }, orderBy: { sort: 'asc' } });
    return rows.map(b => ({ title: b.title, subtitle: b.subtitle || '', image: b.image, href: b.href || '/catalog' }));
  } catch { return fallbackBanners; }
}
