import { prisma } from '@/lib/prisma';
import { formatPrice } from '@/data/catalog';
import { updateSolution } from '@/app/admin/actions';
export const dynamic = 'force-dynamic';
export default async function AdminSolutionsPage() {
  const solutions = await prisma.solution.findMany({ orderBy: { name: 'asc' }, include: { room: true } }).catch(() => []);
  return <div><div className="adminHead"><div><p className="eyebrow">Витрина</p><h1>Готовые решения</h1></div><span className="adminCount">{solutions.length} шт.</span></div><p className="adminHint">Управление ценой и публикацией комплектов. Редактор состава появится на следующем этапе.</p><section className="adminPanel">{solutions.length === 0 ? <p className="adminEmpty">Решений нет. Запустите <code>npm run db:seed</code>.</p> : <div className="editList">{solutions.map(solution => <form action={updateSolution} className="editRow" key={solution.id}><input type="hidden" name="id" value={solution.id} /><div><b>{solution.name}</b><small>{solution.room.name} · {solution.slug}</small></div><label>Цена, ₽<input name="price" type="number" min="0" defaultValue={solution.price} /></label><label className="checkLabel"><input name="published" type="checkbox" defaultChecked={solution.published} /> Опубликовано</label><span className="editPrice">{formatPrice(solution.price)}</span><button className="button buttonDark">Сохранить</button></form>)}</div>}</section></div>;
}
