# SaaS Platform

Multi-tenant B2B менеджер проєктів і задач. Один користувач може працювати в
кількох організаціях з різними ролями, а дані організацій ізольовані одна від
одної.

**Демо:** https://saas-platform-272d.onrender.com

Сервер на безкоштовному тарифі, тому після простою перше відкриття може
тривати близько хвилини.

![Проєкти](docs/screenshots/projects.png)

![Задачі](docs/screenshots/tasks.png)

## Можливості

- Реєстрація і вхід, перемикання між організаціями
- Ролі `OWNER`, `ADMIN`, `MEMBER`, `VIEWER` з перевіркою прав на сервері
- Запрошення в організацію за посиланням або листом
- Проєкти з архівом, задачі з виконавцями, пріоритетами й термінами
- Пошук, фільтри, сортування і пагінація, стан яких зберігається в URL
- Передача власності та видалення організації

## Технології

- **Клієнт:** React 19, TypeScript, Vite, Redux Toolkit і RTK Query, React
  Router, Chakra UI, React Hook Form, Zod
- **Сервер:** Node.js, Express 5, TypeScript, MongoDB, Mongoose, Zod
- **Тести:** Vitest, Supertest, mongodb-memory-server

## Цікаві рішення

- **Ізоляція даних.** Плагін Mongoose блокує запити до проєктів і задач без
  `organizationId`, тому забутий фільтр дає помилку, а не витік даних.
- **Сесії.** Access-токен зберігається лише в пам'яті, а refresh-токен у
  `httpOnly` cookie з ротацією. У базі зберігається тільки його хеш.
- **Одночасні запити.** Кілька відповідей 401 чекають на одне оновлення токена.
- **Власник.** Зміни ролей і вихід виконуються в транзакціях, тому організація
  не може лишитися без власника.

## Локальний запуск

Потрібні Node.js 20.11+ і MongoDB з replica set (для транзакцій): безкоштовний
кластер [MongoDB Atlas](https://cloud.mongodb.com) або Docker.

```bash
npm install
cp server/.env.example server/.env
```

Якщо npm 11+ попередить про `allowScripts`, виконай
`npm install-scripts approve esbuild`.

Заповни `server/.env`:

- `MONGO_URI`: рядок з Atlas з назвою бази `saas_platform` перед `?`. Для Docker
  запусти `docker compose up -d` і вкажи
  `mongodb://localhost:27017/saas_platform?directConnection=true`
- `JWT_ACCESS_SECRET`: випадковий рядок від 32 символів, наприклад з
  `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`
- `BREVO_API_KEY` і `MAIL_FROM`: необов'язкові. Без них запрошення не
  надсилаються листом, а посилання показується в інтерфейсі

```bash
npm run dev          # API на http://localhost:4000
npm run dev:client   # клієнт на http://localhost:5173
```

`npm run seed` заповнює базу тестовими даними. **Він видаляє всі наявні дані**,
тому не запускай його з адресою production-бази.

## Перевірка

```bash
npm test
npm run typecheck
npm run build
```

## Деплой

У production сервер віддає і API, і зібраний клієнт з одного домену. Файл
`render.yaml` описує сервіс для [Render](https://render.com): створи Blueprint з
цього репозиторію і введи `MONGO_URI`.
