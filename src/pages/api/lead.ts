import type { APIRoute } from 'astro';
import { TELEGRAM_BOT_TOKEN as ENV_TOKEN, TELEGRAM_CHAT_ID as ENV_CHAT } from 'astro:env/server';
import { telegram } from '../../config/telegram.js';

// Переменные окружения (если заданы на хостинге) важнее значений из src/config/telegram.js
const TELEGRAM_BOT_TOKEN = ENV_TOKEN || telegram.botToken;
// В переменной окружения можно перечислить несколько id через запятую
const CHAT_IDS: string[] = ENV_CHAT ? ENV_CHAT.split(',').map((x) => x.trim()).filter(Boolean) : telegram.chatIds;

// Этот маршрут выполняется на сервере (на Vercel — serverless-функция), а не собирается в HTML.
export const prerender = false;

const esc = (s: unknown) => String(s ?? '').replace(/[<>&]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;' })[c]!).slice(0, 500);

export const POST: APIRoute = async ({ request }) => {
  let data: Record<string, unknown>;
  try { data = await request.json(); } catch { return new Response('Bad request', { status: 400 }); }

  const digits = String(data.phone ?? '').replace(/\D/g, '');
  if (digits.length !== 12 || !digits.startsWith('998')) return new Response('Invalid phone', { status: 422 });

  if (!TELEGRAM_BOT_TOKEN || !CHAT_IDS.length) {
    console.warn('[lead] TELEGRAM_BOT_TOKEN / TELEGRAM_CHAT_ID не заданы — заявка не отправлена', data);
    return new Response('Telegram is not configured', { status: 503 });
  }

  const text = [
    '🟢 <b>Новая заявка с сайта Dezbio</b>',
    `📞 <b>${esc(data.phone)}</b>`,
    data.name ? `👤 ${esc(data.name)}` : '',
    data.problem ? `🪳 ${esc(data.problem)}` : '',
    data.summary ? `🧮 ${esc(data.summary)}` : '',
    `🌐 ${esc(data.lang)} · форма: ${data.source === 'quick' ? 'первый экран' : 'основная'}`,
    data.page ? `📄 страница: ${esc(data.page)}` : '',
    data.utm ? `📣 реклама: ${esc(data.utm)}` : '',
  ].filter(Boolean).join('\n');

  // Рассылаем всем получателям; заявка считается отправленной, если дошла хотя бы до одного
  const results = await Promise.all(CHAT_IDS.map(async (chat_id) => {
    try {
      const r = await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chat_id, text, parse_mode: 'HTML', disable_web_page_preview: true }),
      });
      if (!r.ok) console.warn(`[lead] чат ${chat_id}: ${r.status} ${await r.text()}`);
      return r.ok;
    } catch (e) {
      console.warn(`[lead] чат ${chat_id}:`, e);
      return false;
    }
  }));
  return results.some(Boolean)
    ? new Response(JSON.stringify({ ok: true, delivered: results.filter(Boolean).length }), { headers: { 'Content-Type': 'application/json' } })
    : new Response('Telegram error', { status: 502 });
};
