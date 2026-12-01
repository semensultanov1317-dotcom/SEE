# Особиста панель замовлень

Сайт зберігає замовлення в Supabase. Сторінка `/admin.html` показує статистику, контакти та статуси; доступ захищений паролем, підписаною HttpOnly cookie і Cloudflare Turnstile. Замовлення більше не надсилаються в Telegram автоматично. Telegram залишається способом зв’язатися з покупцем.

## Одноразове налаштування

1. Створи проєкт у Supabase. У **SQL Editor** виконай файл `supabase/schema.sql` з цього репозиторію.
2. У Cloudflare Turnstile створи віджет для домену сайту. Дозволь домен production і Vercel Preview, якщо хочеш перевіряти preview-версії.
3. У Vercel → **Project → Settings → Environment Variables** додай наведені нижче значення для Production і Preview. Секрети вводь лише у Vercel, не в HTML і не в чат.

| Назва | Значення |
| --- | --- |
| `SUPABASE_URL` | Project URL із Supabase → Project Settings → API |
| `SUPABASE_SERVICE_ROLE_KEY` | Secret/service_role key Supabase; серверний секрет, ніколи не публікуй |
| `ADMIN_PASSWORD` | Унікальний пароль не коротший за 16 символів |
| `ADMIN_SESSION_SECRET` | Випадковий секрет щонайменше 32 байти |
| `TURNSTILE_SITE_KEY` | Публічний site key віджета Turnstile |
| `TURNSTILE_SECRET_KEY` | Secret key цього Turnstile віджета |

Для генерації секрету сесії локально можна виконати `node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"`. Не додавай отримане значення до репозиторію.

4. Перезапусти deployment після додавання змінних середовища. Відкрий `https://ТВОЙ-ДОМЕН/admin.html`, введи пароль і переглядай замовлення.

## Статистика відвідувань

У Vercel → **Analytics** натисни **Enable** і опублікуй новий deployment. Аналітика показує відвідування сайту; кількість замовлень та виручка показані в адмін-панелі.

## Важливо

- Замовлення фіксується тільки після успішного запису до бази. Перевірка Turnstile потрібна і в браузері, і на сервері.
- Service role key обходить RLS, тому він використовується тільки серверними функціями Vercel. Ніколи не вставляй його в HTML або клієнтський JavaScript.
- Наявність і ціни наразі задані у `api/orders.js` (`lib/server.js`); зміни їх там і в каталозі `index.html`, якщо асортимент зміниться.
- Сума «Виручка» рахує лише замовлення зі статусом «Виконано».
