<script setup lang="ts">
import { ref, computed, onMounted, onBeforeUnmount } from 'vue';
import type { Dict } from '../../i18n';

const props = defineProps<{
  t: Dict['form'];
  lang: string;
  variant: 'quick' | 'full';
  contact: { display: string; tel: string };
  defaultProblem?: string; // на странице вредителя он выбран заранее
}>();

const name = ref('');
const phone = ref('');
const problem = ref(props.defaultProblem && props.t.problems.includes(props.defaultProblem) ? props.defaultProblem : props.t.problems[0]);
const summary = ref('');
const state = ref<'idle' | 'sending' | 'done' | 'error'>('idle');
const phoneInvalid = ref(false);
const phoneEl = ref<HTMLInputElement | null>(null);

const digits = (v: string) => v.replace(/\D/g, '').replace(/^998/, '').slice(0, 9);
const format = (d: string) =>
  '+998' + (d.length ? ' ' + d.slice(0, 2) : '') + (d.length > 2 ? ' ' + d.slice(2, 5) : '') +
  (d.length > 5 ? '-' + d.slice(5, 7) : '') + (d.length > 7 ? '-' + d.slice(7, 9) : '');
const onPhone = (e: Event) => { phone.value = format(digits((e.target as HTMLInputElement).value)); phoneInvalid.value = false; };
const onFocus = () => { if (!phone.value) phone.value = '+998 '; };
const onBlur = () => { if (!digits(phone.value)) phone.value = ''; };
const valid = computed(() => digits(phone.value).length === 9);

// калькулятор и сетка вредителей подставляют данные в полную форму
const onPrefill = (e: Event) => {
  const d = (e as CustomEvent<{ summary?: string; problem?: string }>).detail;
  if (d.summary) summary.value = d.summary;
  if (d.problem && props.t.problems.includes(d.problem)) problem.value = d.problem;
};
onMounted(() => {
  if (props.variant !== 'full') return;
  addEventListener('dezbio:prefill', onPrefill);
  const last = (window as any).__dezbioPrefill;
  if (last) onPrefill(new CustomEvent('dezbio:prefill', { detail: last }));
});
onBeforeUnmount(() => removeEventListener('dezbio:prefill', onPrefill));

// Метки рекламы (utm_*) запоминаем при первом заходе, чтобы видеть в Telegram, откуда пришла заявка
const UTM_KEY = 'dezbio:utm';
const readUtm = (): string => {
  const q = new URLSearchParams(location.search);
  const fresh = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term']
    .map((k) => (q.get(k) ? `${k.slice(4)}=${q.get(k)}` : '')).filter(Boolean).join(' · ');
  try {
    if (fresh) sessionStorage.setItem(UTM_KEY, fresh);
    return fresh || sessionStorage.getItem(UTM_KEY) || '';
  } catch { return fresh; }
};
onMounted(readUtm);

async function submit() {
  if (!valid.value) { phoneInvalid.value = true; phoneEl.value?.focus(); return; }
  state.value = 'sending';
  try {
    const res = await fetch('/api/lead', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: name.value.trim(), phone: phone.value, lang: props.lang, source: props.variant,
        problem: props.variant === 'full' ? problem.value : (props.defaultProblem ?? ''), summary: summary.value,
        page: location.pathname, utm: readUtm(),
      }),
    });
    state.value = res.ok ? 'done' : 'error';
    // цель «заявка» для Метрики и Google Analytics (если подключены)
    if (res.ok) try { const w = window as any; if (w.ym && w.__ym) w.ym(w.__ym, 'reachGoal', 'lead'); w.gtag?.('event', 'generate_lead', { form: props.variant }); } catch {}
  } catch { state.value = 'error'; }
}
</script>

<template>
  <div v-if="state === 'done'" class="rounded-2xl border border-accent/30 bg-accent/5 p-6" role="status">
    <p class="font-display text-4xl font-extrabold uppercase leading-none text-accent">{{ t.okTitle }}</p>
    <p class="mt-3 text-muted">{{ t.okText }} <a class="font-semibold text-ink underline" :href="`tel:${contact.tel}`">{{ contact.display }}</a></p>
  </div>

  <form v-else class="grid gap-3" novalidate @submit.prevent="submit">
    <p v-if="summary" class="rounded-xl border border-accent/30 bg-accent/5 px-4 py-3 text-[15px]">{{ summary }}</p>

    <label v-if="variant === 'full'" class="grid gap-1.5 text-sm text-muted">
      {{ t.name }}
      <input v-model="name" class="min-h-[52px] rounded-xl border border-line bg-white px-4 text-base text-ink outline-none focus:border-accent" autocomplete="name" />
    </label>

    <label class="grid gap-1.5 text-sm text-muted">
      <span :class="variant === 'quick' ? 'sr-only' : ''">{{ t.phone }}</span>
      <input ref="phoneEl" :value="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="+998 __ ___-__-__"
        :aria-invalid="phoneInvalid" aria-describedby="phone-err"
        class="min-h-[52px] rounded-xl border bg-white px-4 text-base text-ink outline-none focus:border-accent"
        :class="phoneInvalid ? 'border-red-500' : 'border-line'"
        @input="onPhone" @focus="onFocus" @blur="onBlur" />
      <span v-if="phoneInvalid" id="phone-err" class="text-[13px] text-red-600">{{ t.phoneError }}</span>
    </label>

    <label v-if="variant === 'full'" class="grid gap-1.5 text-sm text-muted">
      {{ t.problem }}
      <select v-model="problem" class="min-h-[52px] rounded-xl border border-line bg-white px-4 text-base text-ink outline-none focus:border-accent">
        <option v-for="p in t.problems" :key="p">{{ p }}</option>
      </select>
    </label>

    <button class="btn-primary mt-1 w-full" type="submit" :disabled="state === 'sending'">
      {{ state === 'sending' ? t.sending : variant === 'quick' ? t.quickSubmit : t.submit }}
    </button>
    <p v-if="state === 'error'" class="text-[14px] text-red-600" role="alert">{{ t.serverError }}<a class="font-semibold underline" :href="`tel:${contact.tel}`">{{ contact.display }}</a></p>
    <p class="text-[12px] leading-snug text-muted">{{ t.consent }}</p>
  </form>
</template>
