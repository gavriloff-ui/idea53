import { prisma } from '@/lib/prisma';
import { formatPrice } from '@/data/catalog';
import { updateProduct } from '@/app/admin/actions';
export const dynamic = 'force-dynamic';
export default async function AdminProductsPage() {
  const products = await prisma.product.findMany({ orderBy: { createdAt: 'asc' }, include: { room: true, series: true } }).catch(() => []);
  return <div><div className="adminHead"><div><p className="eyebrow">Каталог</p><h1>Товары</h1></div><span className="adminCount">{products.length} шт.</span></div><p className="adminHint">Цена и публикация сразу применяются на сайте. Состав и 3D-модели меняются через импорт каталога.</p><section className="adminPanel">{products.length === 0 ? <p className="adminEmpty">Товаров нет. Запустите <code>npm run db:seed</code>.</p> : <div className="editList">{products.map(product => <form action={updateProduct} className="editRow" key={product.id}><input type="hidden" name="id" value={product.id} /><div><b>{product.name}</b><small>{product.room.name} · {product.series?.name || '—'} · {product.slug}</small></div><label>Цена, ₽<input name="price" type="number" min="0" defaultValue={product.price} /></label><label className="checkLabel"><input name="published" type="checkbox" defaultChecked={product.published} /> Опубликован</label><span className="editPrice">{formatPrice(product.price)}</span><button className="button buttonDark">Сохранить</button></form>)}</div>}</section></div>;
}
