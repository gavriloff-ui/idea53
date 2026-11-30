# ИДЕЯ — модульная мебель

Сайт для каталога, 3D-проектирования и продажи модульной мебели.

## Возможности

- главная с управляемой каруселью баннеров;
- каталог по помещениям: кухня, гостиная, спальня, гардероб;
- страницы товаров и готовых решений;
- корзина с товарами, комплектами и конфигурациями из 3D-конструктора;
- оформление заказа, номер заказа и отслеживание статуса;
- регистрация, вход и личный кабинет с заказами и сохранёнными проектами;
- 3D-конструктор с размерами комнаты, модулями, фасадами и сметой;
- админ-панель: обзор, заказы, товары, готовые решения, баннеры;
- PostgreSQL + Prisma, роли `CUSTOMER`, `MANAGER`, `ADMIN`.

## Стек

Next.js 15, React 19, TypeScript, Prisma, PostgreSQL (Neon), Three.js, Zod, bcrypt, JWT-сессии.

## Локальный запуск

Нужны два терминала.

```bash
cp .env.example .env
npm install
npm run db:dev      # локальный PostgreSQL на 127.0.0.1:5433
```

Во втором терминале:

```bash
npm run db:push
npm run db:seed
npm run dev
```

Сайт: http://localhost:3000  
Админка: http://localhost:3000/admin  
Администратор создаётся из `ADMIN_EMAIL` и `ADMIN_PASSWORD` в `.env`.

Для локального режима в `.env` можно использовать:

```env
DATABASE_URL="postgresql://postgres:postgres@127.0.0.1:5433/postgres"
DIRECT_URL="postgresql://postgres:postgres@127.0.0.1:5433/postgres"
```

## Продакшен

1. Создайте базу в Neon.
2. Укажите `DATABASE_URL` (pooled) и `DIRECT_URL` (direct) в переменных окружения.
3. Примените миграции:

```bash
npx prisma migrate deploy
npm run db:seed
```

4. Задеплойте репозиторий на Vercel. Build command: `npm run build`.

Для Vercel добавьте переменные:

- `DATABASE_URL`
- `DIRECT_URL`
- `AUTH_SECRET`
- `NEXT_PUBLIC_SITE_URL`
- `ADMIN_EMAIL`
- `ADMIN_PASSWORD`

## Тесты

```bash
npm run build
npm run start
npx playwright install chromium
npm run test:e2e
```

Дополнительные сценарии:

```bash
node tests/config-order-e2e.mjs
node tests/project-save-e2e.mjs
```

Они проверяют заказ конфигурации из конструктора и сохранение проекта в кабинет.

## Структура

- `app/` — страницы, серверные действия и API.
- `components/` — клиентские компоненты: корзина, карусель, формы, конструктор.
- `lib/` — Prisma, авторизация, каталог, цены, статусы.
- `prisma/` — схема, миграции и seed.
- `public/planner/` — действующий 3D-конструктор.
- `public/images/` — баннеры и изображения.
- `design-source/` — исходные HTML-прототипы.
- `scripts/` — конвертер `.b3d` и локальная база.

## Что дальше

- загрузка фото товаров из админки;
- визуальный редактор состава готовых решений;
- открытие готового решения в конструкторе;
- онлайн-оплата (ЮKassa / CloudPayments);
- интеграция с 1С и складским учётом.

Подробный план: [PLAN.md](PLAN.md).
