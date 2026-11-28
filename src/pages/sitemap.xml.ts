import type { APIRoute } from 'astro';
import { pests, pestUrl } from '../data/pests';

// Карта сайта для Google и Яндекса: каждая страница со ссылками на свою пару на другом языке
export const GET: APIRoute = ({ site }) => {
  const abs = (p: string) => new URL(p, site).href;
  const today = new Date().toISOString().slice(0, 10);
  const pairs: { ru: string; uz: string; priority: string }[] = [
    { ru: '/ru/', uz: '/uz/', priority: '1.0' },
    ...pests.map((p) => ({ ru: pestUrl('ru', p), uz: pestUrl('uz', p), priority: '0.8' })),
  ];
  const urls = pairs.flatMap((pair) =>
    (['ru', 'uz'] as const).map((lang) => `  <url>
    <loc>${abs(pair[lang])}</loc>
    <lastmod>${today}</lastmod>
    <priority>${pair.priority}</priority>
    <xhtml:link rel="alternate" hreflang="ru" href="${abs(pair.ru)}"/>
    <xhtml:link rel="alternate" hreflang="uz" href="${abs(pair.uz)}"/>
    <xhtml:link rel="alternate" hreflang="x-default" href="${abs(pair.ru)}"/>
  </url>`));
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.join('\n')}
</urlset>
`,
    { headers: { 'Content-Type': 'application/xml; charset=utf-8' } },
  );
};
