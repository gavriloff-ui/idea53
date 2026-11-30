import { notFound } from 'next/navigation';
import { rooms, type Room } from '@/data/catalog';
import { getProducts } from '@/lib/catalog';
import { ProductCard } from '@/components/ProductCard';
export const dynamic = 'force-dynamic';
export default async function RoomPage({ params }: { params: Promise<{ room: string }> }) { const { room: key } = await params; if (!(key in rooms)) notFound(); const room = rooms[key as Room]; const list = await getProducts(key as Room); return <main className="catalogPage"><section className="roomIntro"><div><p className="eyebrow">Коллекция ИДЕЯ</p><h1>{room.name} <i>мечты</i></h1><p>{room.intro}</p></div></section><div className="catalogFilters"><span>Разделы</span><a href="/catalog">Все товары</a><a className="selected" href={`/catalog/${key}`}>{room.name}</a></div><section className="section catalogContent"><div className="catalogTitle"><h2>Готовые композиции</h2><span>{list.length} позиций</span></div><div className="productGrid">{list.map(p => <ProductCard product={p} key={p.slug} />)}</div></section></main>; }
