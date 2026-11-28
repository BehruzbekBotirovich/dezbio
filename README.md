# Dezbio — сайт

Лендинг службы дезинфекции Dezbio (Ташкент). Русский и узбекский, калькулятор стоимости, заявки в Telegram.

**Стек:** Astro 7 · Vue 3 (интерактивные «острова») · Tailwind CSS 4 · Vercel.

## Запуск

Нужен Node.js 22+.

```bash
npm install
npm run dev        # http://localhost:4321  →  /ru и /uz
npm run build      # сборка в dist/
```

## Заявки в Telegram

1. Создайте бота у [@BotFather](https://t.me/BotFather) и получите токен.
2. Добавьте бота в чат или группу менеджеров и узнайте `chat_id` (например, через @userinfobot или `getUpdates`).
3. Скопируйте `.env.example` в `.env` и вставьте оба значения — для локальной разработки.
4. На хостинге задайте те же секреты (см. «Выкладка»).

Без этих переменных форма показывает ошибку и предлагает позвонить — заявки не теряются молча.
Маршрут: `src/pages/api/lead.ts` (работает на сервере, токен не попадает в браузер).

## Выкладка на Vercel

Проект подключён к Vercel через GitHub: каждый `git push` в `main` выкладывает сайт автоматически.

1. В Vercel → Project → Settings → Build and Deployment: Framework Preset — **Astro**, Build Command — `npm run build`, Output Directory — оставить пустым (адаптер `@astrojs/vercel` сам кладёт результат в `.vercel/output`).
2. Vercel → Project → Settings → Environment Variables: добавьте `TELEGRAM_BOT_TOKEN` и `TELEGRAM_CHAT_ID`, затем сделайте Redeploy.
3. Домен: Vercel → Project → Settings → Domains. После подключения поменяйте `site` в `astro.config.mjs` и `url` в `src/data/site.ts`.

## Страницы вредителей (для рекламы)

Для каждого вредителя есть отдельная страница на двух языках — на неё удобно вести рекламу:

| Вредитель | RU | UZ |
|---|---|---|
| Тараканы | `/ru/tarakany/` | `/uz/tarakanlar/` |
| Клопы | `/ru/klopy/` | `/uz/qandalalar/` |
| Муравьи | `/ru/muravi/` | `/uz/chumolilar/` |
| Блохи | `/ru/blohi/` | `/uz/burgalar/` |
| Комары | `/ru/komary/` | `/uz/chivinlar/` |
| Грызуны | `/ru/gryzuny/` | `/uz/kemiruvchilar/` |
| Скорпионы | `/ru/skorpiony/` | `/uz/chayonlar/` |
| Моль | `/ru/mol/` | `/uz/kuya/` |
| Плесень | `/ru/plesen/` | `/uz/mogor/` |

Тексты — `src/data/pests.ts`, шаблон — `src/components/PestPage.astro`.

**Метки рекламы.** Добавляйте к ссылке utm-метки, например
`https://dezbio.uz/ru/klopy/?utm_source=instagram&utm_campaign=klopy_noyabr` —
в заявке в Telegram будет видно страницу и рекламу: `📄 страница: /ru/klopy/` и `📣 реклама: source=instagram · campaign=klopy_noyabr`.

## SEO: что уже сделано и что сделать вам

**В коде (работает автоматически):**
- адрес сайта для canonical, hreflang и карты сайта берётся из Vercel (`dezbio.vercel.app`). Когда подключите свой домен — добавьте в Vercel переменную `SITE_URL=https://ваш-домен` и сделайте Redeploy;
- `/sitemap.xml` — все 20 страниц с парами RU↔UZ, `/robots.txt` — ссылка на карту сайта;
- `/` → `/ru/` постоянным редиректом 301, своя страница 404;
- у каждой страницы свой заголовок, описание и картинка для соцсетей 1200×630 (`public/og/*.jpg`; если поменяете заголовки страниц — картинки нужно перегенерировать);
- разметка schema.org: организация (часы 24/7, телефоны, районы), услуги, вопросы-ответы, хлебные крошки;
- иконки для браузера и телефона, `site.webmanifest`.

**Что сделать вам (по 5–10 минут):**
1. **Google Search Console** (search.google.com/search-console) → добавить сайт → способ «HTML-тег» → значение `content` вставить в `src/data/site.ts` → `verification.google`, запушить, нажать «Подтвердить». Затем «Файлы Sitemap» → `sitemap.xml`.
2. **Яндекс Вебмастер** (webmaster.yandex.ru) → то же самое, «Метатег» → `verification.yandex`. Там же «Индексирование → Файлы Sitemap».
3. **Google Business Profile** и **Яндекс Бизнес** — карточка компании на картах: адрес, телефон, часы 24/7, фото, ссылка на сайт. Для запросов «дезинфекция рядом» это важнее всего остального.
4. **2GIS** — добавить или обновить карточку компании (в Ташкенте ей пользуются очень многие).
5. **Аналитика:** номер счётчика Яндекс Метрики и/или ID Google Analytics 4 — в `src/data/site.ts` → `analytics`. Заявки с формы автоматически отправляются как цель `lead` (Метрика) и событие `generate_lead` (GA4) — удобно для настройки рекламы.
6. **Перед запуском рекламы:** заменить примеры (цены, отзывы, цифры) на реальные и поставить `draft: false`. Выдуманные отзывы на живом сайте вредят доверию и могут нарушать правила рекламных площадок.

## Где что менять

| Что | Файл |
|---|---|
| Тексты на русском | `src/i18n/ru.ts` |
| Тексты на узбекском | `src/i18n/uz.ts` |
| Телефоны, соцсети, цены, формула калькулятора | `src/data/site.ts` |
| Цвета и шрифты бренда | `src/styles/global.css` (блок `@theme`) |
| Картинки | `public/images/` |
| Шапка, мобильное меню, нижняя панель | `src/components/Header.astro` |
| Первый экран | `src/components/Hero.astro` |
| Остальные блоки | `src/components/Sections.astro` |
| Калькулятор / форма | `src/components/vue/Calculator.vue`, `LeadForm.vue` |

## Перед запуском (TODO)

- [ ] Заменить примеры на реальные данные: цены и формулу (`site.ts`), цифры «о компании», отзывы, имена команды (`ru.ts`/`uz.ts`). Затем `draft: false` в `site.ts` — пропадут жёлтые значки «пример».
- [ ] Новые Telegram и Instagram Dezbio (`site.ts`).
- [ ] Сканы лицензии и сертификатов → блок «Документы» (сейчас заглушки).
- [ ] Узбекские тексты проверить носителю языка.
- [ ] Реальный домен в `astro.config.mjs` и `site.ts`.
