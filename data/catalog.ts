export type Room = 'kitchen' | 'living' | 'bedroom' | 'wardrobe';
export type Product = { slug: string; name: string; room: Room; category: string; series: string; description: string; price: number; modules: number; image: string; badge?: string; dimensions: string };

export const rooms: Record<Room, { name: string; intro: string; image: string }> = {
  kitchen: { name: 'Кухня', intro: 'Модульные кухни для пространства любого размера.', image: '/images/banners/hero-4.jpg' },
  living: { name: 'Гостиная', intro: 'Системы хранения и мебель для уютной общей зоны.', image: '/images/banners/hero-3.jpg' },
  bedroom: { name: 'Спальня', intro: 'Продуманные системы хранения для спокойного интерьера.', image: '/images/banners/hero-5.jpg' },
  wardrobe: { name: 'Гардероб', intro: 'Гибкое наполнение, которое растёт вместе с вашими задачами.', image: '/images/banners/hero-2.jpg' },
};

export const products: Product[] = [
  { slug:'kuhnya-liniya', name:'Кухня Линия', room:'kitchen', category:'Кухонный гарнитур', series:'Фью', description:'Лаконичная модульная кухня с фасадами МДФ.', price:89000, modules:12, image:'/images/banners/hero-4.jpg', badge:'Новинка', dimensions:'2400 × 600 × 2200 мм' },
  { slug:'kuhnya-forma', name:'Кухня Форма', room:'kitchen', category:'Кухонный гарнитур', series:'Арфайд', description:'Угловая композиция со столешницей под камень.', price:124000, modules:18, image:'/images/banners/hero-4.jpg', dimensions:'3000 × 1800 × 2200 мм' },
  { slug:'kuhnya-arko', name:'Кухня Арко', room:'kitchen', category:'Кухонный гарнитур', series:'Фью', description:'Минималистичные фасады без ручек и удобные пеналы.', price:76000, modules:9, image:'/images/banners/hero-4.jpg', badge:'Хит', dimensions:'2100 × 600 × 2200 мм' },
  { slug:'gostinaya-ritm', name:'Гостиная Ритм', room:'living', category:'Модульная стенка', series:'Ритм', description:'Композиция для ТВ-зоны с закрытым и открытым хранением.', price:64800, modules:7, image:'/images/banners/hero-3.jpg', dimensions:'2800 × 420 × 2100 мм' },
  { slug:'gostinaya-line', name:'Гостиная Лайн', room:'living', category:'Стеллаж', series:'Лайн', description:'Воздушная система хранения для книг и декора.', price:42900, modules:6, image:'/images/banners/hero-1.jpg', dimensions:'2000 × 400 × 2200 мм' },
  { slug:'spalnya-nova', name:'Спальня Нова', room:'bedroom', category:'Система хранения', series:'Нова', description:'Шкафы и комоды в единой спокойной палитре.', price:73500, modules:8, image:'/images/banners/hero-5.jpg', badge:'Новинка', dimensions:'2400 × 560 × 2200 мм' },
  { slug:'spalnya-sono', name:'Спальня Соно', room:'bedroom', category:'Комод', series:'Соно', description:'Вместительный комод с мягкими доводчиками.', price:28900, modules:3, image:'/images/banners/hero-3.jpg', dimensions:'1200 × 450 × 820 мм' },
  { slug:'garderob-kub', name:'Гардеробная Куб', room:'wardrobe', category:'Гардеробная система', series:'Сет', description:'Открытая система хранения из шести секций.', price:54000, modules:8, image:'/images/banners/hero-2.jpg', badge:'Новинка', dimensions:'2400 × 500 × 2400 мм' },
  { slug:'garderob-vol', name:'Гардеробная Вол', room:'wardrobe', category:'Гардеробная система', series:'Сет', description:'Система с зеркальными фасадами и подсветкой.', price:68000, modules:10, image:'/images/banners/hero-1.jpg', dimensions:'3000 × 600 × 2400 мм' },
];
export type Solution = { slug: string; room: Room; name: string; price: number; image: string; description: string };
export type Banner = { title: string; subtitle: string; image: string; href: string };
export const banners: Banner[] = [
  { title:'Мебель, которую вы|собираете сами', subtitle:'Готовые решения и свобода проектирования', image:'/images/banners/hero-1.jpg', href:'/catalog' },
  { title:'Кухня под|ваш ритм', subtitle:'Модули, фасады и столешницы в одной палитре', image:'/images/banners/hero-4.jpg', href:'/catalog/kitchen' },
  { title:'Гардеробная,|в которой всё на месте', subtitle:'Гибкое наполнение для любого пространства', image:'/images/banners/hero-2.jpg', href:'/catalog/wardrobe' },
];
export const solutions: Solution[] = [
  { slug:'kuhnya-dlya-studii', room:'kitchen' as Room, name:'Кухня для студии', price:118000, image:'/images/banners/hero-4.jpg', description:'Линейная кухня с пеналом, местом для техники и зоной хранения.' },
  { slug:'gostinaya-u-okna', room:'living' as Room, name:'Гостиная у окна', price:75900, image:'/images/banners/hero-1.jpg', description:'ТВ-зона и стеллажи, собранные в единую композицию.' },
  { slug:'garderobnaya-v-nishe', room:'wardrobe' as Room, name:'Гардеробная в нише', price:86400, image:'/images/banners/hero-2.jpg', description:'Система хранения для ниши с гибкой компоновкой полок и штанг.' },
];
export const formatPrice = (price: number) => `${price.toLocaleString('ru-RU')} ₽`;
