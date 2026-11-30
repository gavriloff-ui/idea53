import { rooms } from '@/data/catalog';
import { getProducts } from '@/lib/catalog';
import { ProductCard } from '@/components/ProductCard';
export const dynamic = 'force-dynamic';
export default async function CatalogPage() { const products = await getProducts(); return <main className="catalogPage"><section className="pageIntro"><p className="eyebrow">Коллекции ИДЕЯ</p><h1>Каталог <i>мебели</i></h1><p>Выбирайте готовое решение или собирайте композицию из модулей под своё пространство.</p></section><div className="catalogFilters"><span>Помещение</span>{Object.entries(rooms).map(([key, room]) => <a href={`/catalog/${key}`} key={key}>{room.name}</a>)}</div><section className="section catalogContent"><div className="catalogTitle"><h2>Все товары</h2><span>{products.length} позиций</span></div><div className="productGrid">{products.map(p => <ProductCard product={p} key={p.slug} />)}</div></section></main>; }
