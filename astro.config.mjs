// @ts-check
import { defineConfig, envField } from 'astro/config';
import vue from '@astrojs/vue';
import sitemap from '@astrojs/sitemap';
import cloudflare from '@astrojs/cloudflare';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: 'https://dezbio.uz', // TODO: заменить на реальный домен
  output: 'static', // страницы собираются в HTML; /api/lead работает на сервере (prerender = false)
  adapter: cloudflare({ imageService: 'passthrough' }), // картинки уже оптимизированы (webp)
  integrations: [
    vue(),
    sitemap({ i18n: { defaultLocale: 'ru', locales: { ru: 'ru-RU', uz: 'uz-UZ' } } }),
  ],
  i18n: {
    locales: ['ru', 'uz'],
    defaultLocale: 'ru',
    routing: { prefixDefaultLocale: true, redirectToDefaultLocale: true },
  },
  env: {
    schema: {
      TELEGRAM_BOT_TOKEN: envField.string({ context: 'server', access: 'secret', optional: true }),
      TELEGRAM_CHAT_ID: envField.string({ context: 'server', access: 'secret', optional: true }),
    },
  },
  vite: { plugins: [tailwindcss()] },
});
