import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { products, rooms, solutions } from '../data/catalog';
const prisma = new PrismaClient();
async function main() {
  const adminEmail = process.env.ADMIN_EMAIL;
  const adminPassword = process.env.ADMIN_PASSWORD;
  if (adminEmail && adminPassword) {
    const adminHash = await bcrypt.hash(adminPassword, 10);
    await prisma.user.upsert({ where: { email: adminEmail }, update: { role: 'ADMIN', passwordHash: adminHash }, create: { email: adminEmail, name: 'Администратор', passwordHash: adminHash, role: 'ADMIN' } });
  }
  if (await prisma.banner.count() === 0) {
    await prisma.banner.createMany({ data: [
      { title: 'Мебель, которую вы|собираете сами', subtitle: 'Готовые решения и свобода проектирования', image: '/images/banners/hero-1.jpg', href: '/catalog', sort: 0 },
      { title: 'Кухня под|ваш ритм', subtitle: 'Модули, фасады и столешницы в одной палитре', image: '/images/banners/hero-4.jpg', href: '/catalog/kitchen', sort: 1 },
      { title: 'Гардеробная,|в которой всё на месте', subtitle: 'Гибкое наполнение для любого пространства', image: '/images/banners/hero-2.jpg', href: '/catalog/wardrobe', sort: 2 },
    ] });
  } for (const [slug, room] of Object.entries(rooms)) await prisma.roomType.upsert({where:{slug},update:{name:room.name},create:{slug,name:room.name}}); for (const product of products) { const room=await prisma.roomType.findUniqueOrThrow({where:{slug:product.room}}); const category=await prisma.category.upsert({where:{slug:product.category.toLowerCase().replaceAll(' ','-')},update:{},create:{slug:product.category.toLowerCase().replaceAll(' ','-'),name:product.category}}); const series=await prisma.series.upsert({where:{slug:product.series.toLowerCase()},update:{},create:{slug:product.series.toLowerCase(),name:product.series}}); await prisma.product.upsert({where:{slug:product.slug},update:{name:product.name,price:product.price,published:true},create:{slug:product.slug,name:product.name,description:product.description,price:product.price,images:[product.image],dimensions:{value:product.dimensions},published:true,roomId:room.id,categoryId:category.id,seriesId:series.id}}); } for(const solution of solutions){const room=await prisma.roomType.findUniqueOrThrow({where:{slug:solution.room}});await prisma.solution.upsert({where:{slug:solution.slug},update:{published:true},create:{slug:solution.slug,name:solution.name,description:solution.description,price:solution.price,images:[solution.image],published:true,roomId:room.id}})} }
main().finally(()=>prisma.$disconnect());
