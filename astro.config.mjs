// @ts-check
import { defineConfig, envField } from 'astro/config';
import vue from '@astrojs/vue';
import vercel from '@astrojs/vercel';
import tailwindcss from '@tailwindcss/vite';

// Адрес сайта для canonical, hreflang, sitemap и разметки.
// 1) SITE_URL — если задан (например, https://dezbio.uz после подключения домена);
// 2) иначе основной адрес проекта на Vercel (Vercel передаёт его при сборке);
// 3) иначе dezbio.vercel.app.
const SITE =
  process.env.SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : 'https://dezbio.vercel.app');

export default defineConfig({
  site: SITE,
  output: 'static', // страницы собираются в HTML; /api/lead работает на сервере (prerender = false)
  adapter: vercel(), // хостинг Vercel: страницы статические, /api/lead — serverless-функция
  integrations: [vue()], // sitemap.xml и robots.txt собираются в src/pages
  i18n: {
    locales: ['ru', 'uz'],
    defaultLocale: 'ru',
    routing: { prefixDefaultLocale: true, redirectToDefaultLocale: false },
  },
  // Корень сайта — постоянный (301) редирект на русскую версию
  redirects: { '/': { status: 301, destination: '/ru/' } },
  env: {
    schema: {
      TELEGRAM_BOT_TOKEN: envField.string({ context: 'server', access: 'secret', optional: true }),
      TELEGRAM_CHAT_ID: envField.string({ context: 'server', access: 'secret', optional: true }),
    },
  },
  vite: { plugins: [tailwindcss()] },
});
