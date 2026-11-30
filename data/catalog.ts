export type Room = 'kitchen' | 'living' | 'bedroom' | 'wardrobe';
export type Product = { slug: string; name: string; room: Room; category: string; series: string; description: string; price: number; modules: number; image: string; badge?: string; dimensions: string };

export const rooms: Record<Room, { name: string; intro: string; image: string }> = {
  kitchen: { name: 'Кухня', intro: 'Модульные кухни для пространства любого размера.', image: 'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=1200&q=85' },
  living: { name: 'Гостиная', intro: 'Системы хранения и мебель для уютной общей зоны.', image: 'https://images.unsplash.com/photo-1618220179428-22790b461013?auto=format&fit=crop&w=1200&q=85' },
  bedroom: { name: 'Спальня', intro: 'Продуманные системы хранения для спокойного интерьера.', image: 'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1200&q=85' },
  wardrobe: { name: 'Гардероб', intro: 'Гибкое наполнение, которое растёт вместе с вашими задачами.', image: 'https://images.unsplash.com/photo-1558997519-83ea9252edf8?auto=format&fit=crop&w=1200&q=85' },
};

export const products: Product[] = [
  { slug:'kuhnya-liniya', name:'Кухня Линия', room:'kitchen', category:'Кухонный гарнитур', series:'Фью', description:'Лаконичная модульная кухня с фасадами МДФ.', price:89000, modules:12, image:'https://images.unsplash.com/photo-1556912172-45b7abe8b7e1?auto=format&fit=crop&w=900&q=85', badge:'Новинка', dimensions:'2400 × 600 × 2200 мм' },
  { slug:'kuhnya-forma', name:'Кухня Форма', room:'kitchen', category:'Кухонный гарнитур', series:'Арфайд', description:'Угловая композиция со столешницей под камень.', price:124000, modules:18, image:'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=900&q=85', dimensions:'3000 × 1800 × 2200 мм' },
  { slug:'kuhnya-arko', name:'Кухня Арко', room:'kitchen', category:'Кухонный гарнитур', series:'Фью', description:'Минималистичные фасады без ручек и удобные пеналы.', price:76000, modules:9, image:'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=900&q=85', badge:'Хит', dimensions:'2100 × 600 × 2200 мм' },
  { slug:'gostinaya-ritm', name:'Гостиная Ритм', room:'living', category:'Модульная стенка', series:'Ритм', description:'Композиция для ТВ-зоны с закрытым и открытым хранением.', price:64800, modules:7, image:'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=900&q=85', dimensions:'2800 × 420 × 2100 мм' },
  { slug:'gostinaya-line', name:'Гостиная Лайн', room:'living', category:'Стеллаж', series:'Лайн', description:'Воздушная система хранения для книг и декора.', price:42900, modules:6, image:'https://images.unsplash.com/photo-1618220179428-22790b461013?auto=format&fit=crop&w=900&q=85', dimensions:'2000 × 400 × 2200 мм' },
  { slug:'spalnya-nova', name:'Спальня Нова', room:'bedroom', category:'Система хранения', series:'Нова', description:'Шкафы и комоды в единой спокойной палитре.', price:73500, modules:8, image:'https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&w=900&q=85', badge:'Новинка', dimensions:'2400 × 560 × 2200 мм' },
  { slug:'spalnya-sono', name:'Спальня Соно', room:'bedroom', category:'Комод', series:'Соно', description:'Вместительный комод с мягкими доводчиками.', price:28900, modules:3, image:'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=900&q=85', dimensions:'1200 × 450 × 820 мм' },
  { slug:'garderob-kub', name:'Гардеробная Куб', room:'wardrobe', category:'Гардеробная система', series:'Сет', description:'Открытая система хранения из шести секций.', price:54000, modules:8, image:'https://images.unsplash.com/photo-1558997519-83ea9252edf8?auto=format&fit=crop&w=900&q=85', badge:'Новинка', dimensions:'2400 × 500 × 2400 мм' },
  { slug:'garderob-vol', name:'Гардеробная Вол', room:'wardrobe', category:'Гардеробная система', series:'Сет', description:'Система с зеркальными фасадами и подсветкой.', price:68000, modules:10, image:'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=900&q=85', dimensions:'3000 × 600 × 2400 мм' },
];
export const solutions = [
  { slug:'kuhnya-dlya-studii', room:'kitchen' as Room, name:'Кухня для студии', price:118000, image:'https://images.unsplash.com/photo-1556912167-f556f1f39fdf?auto=format&fit=crop&w=1200&q=85', description:'Линейная кухня с пеналом, местом для техники и зоной хранения.' },
  { slug:'gostinaya-u-okna', room:'living' as Room, name:'Гостиная у окна', price:75900, image:'https://images.unsplash.com/photo-1600210491892-03d54c0aaf87?auto=format&fit=crop&w=1200&q=85', description:'ТВ-зона и стеллажи, собранные в единую композицию.' },
  { slug:'garderobnaya-v-nishe', room:'wardrobe' as Room, name:'Гардеробная в нише', price:86400, image:'https://images.unsplash.com/photo-1595514535415-dae8fd1e385a?auto=format&fit=crop&w=1200&q=85', description:'Система хранения для ниши с гибкой компоновкой полок и штанг.' },
];
export const formatPrice = (price: number) => `${price.toLocaleString('ru-RU')} ₽`;
