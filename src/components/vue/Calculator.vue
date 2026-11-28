<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue';
import { pricing, estimate, type ServiceKey, type ObjectKey } from '../../data/site';
import type { Dict } from '../../i18n';

const props = defineProps<{
  t: Dict['calc'];
  services: Record<ServiceKey, string>;
  sum: string;
  summaryLabel: string;
  problemBySvc: Record<ServiceKey, string>;
  unit: string;
}>();

const obj = ref<ObjectKey>('flat');
const svc = ref<ServiceKey>('insect');
const area = ref(60);
const price = computed(() => estimate(svc.value, obj.value, area.value));
const fmt = (n: number) => n.toLocaleString('ru-RU').replace(/ /g, ' ');

// плавный счётчик цены
const shown = ref(price.value);
watch(price, (to) => {
  const from = shown.value, t0 = performance.now();
  const step = (now: number) => {
    const k = Math.min(1, (now - t0) / 450);
    shown.value = Math.round((from + (to - from) * (1 - (1 - k) ** 3)) / 1000) * 1000;
    if (k < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
});

// «Рассчитать» на карточке услуги выбирает услугу здесь
onMounted(() => addEventListener('dezbio:service', (e) => { svc.value = (e as CustomEvent<ServiceKey>).detail; }));

function order() {
  const summary = `${props.summaryLabel}: ${props.t.objects[obj.value]} · ${props.services[svc.value]} · ${area.value} ${props.unit} · ≈ ${fmt(price.value)} ${props.sum}`;
  const detail = { summary, problem: props.problemBySvc[svc.value] };
  (window as any).__dezbioPrefill = detail; // форма может загрузиться позже — она прочитает это значение
  dispatchEvent(new CustomEvent('dezbio:prefill', { detail }));
}
const objKeys = Object.keys(props.t.objects) as ObjectKey[];
const svcKeys = Object.keys(props.services) as ServiceKey[];
const fill = computed(() => ((area.value - pricing.minArea) / (pricing.maxArea - pricing.minArea)) * 100 + '%');
</script>

<template>
  <div class="grid gap-4 lg:grid-cols-[1.2fr_1fr_1fr]">
    <div class="rounded-2xl bg-white p-6">
      <p id="c-obj" class="mb-3 text-[13px] font-semibold uppercase tracking-wider text-muted">{{ t.objLabel }}</p>
      <div class="flex flex-wrap gap-2" role="group" aria-labelledby="c-obj">
        <button v-for="k in objKeys" :key="k" type="button" :aria-pressed="obj === k" @click="obj = k"
          class="min-h-11 rounded-lg border px-4 text-[15px] transition"
          :class="obj === k ? 'border-brand bg-brand text-white' : 'border-line bg-white hover:border-ink'">{{ t.objects[k] }}</button>
      </div>
      <p id="c-svc" class="mb-3 mt-6 text-[13px] font-semibold uppercase tracking-wider text-muted">{{ t.svcLabel }}</p>
      <div class="flex flex-wrap gap-2" role="group" aria-labelledby="c-svc">
        <button v-for="k in svcKeys" :key="k" type="button" :aria-pressed="svc === k" @click="svc = k"
          class="min-h-11 rounded-lg border px-4 text-[15px] transition"
          :class="svc === k ? 'border-brand bg-brand text-white' : 'border-line bg-white hover:border-ink'">{{ services[k] }}</button>
      </div>
    </div>

    <div class="flex flex-col rounded-2xl bg-white p-6">
      <label for="c-area" class="text-[13px] font-semibold uppercase tracking-wider text-muted">{{ t.areaLabel }}</label>
      <div class="my-3 flex items-center gap-3">
        <button type="button" class="h-11 w-11 rounded-lg border border-line text-xl" :aria-label="`−5 ${unit}`" @click="area = Math.max(pricing.minArea, area - 5)">−</button>
        <p class="font-display text-6xl font-extrabold leading-none">{{ area }}<span class="ml-1 font-sans text-lg font-medium text-muted">{{ unit }}</span></p>
        <button type="button" class="h-11 w-11 rounded-lg border border-line text-xl" :aria-label="`+5 ${unit}`" @click="area = Math.min(pricing.maxArea, area + 5)">+</button>
      </div>
      <input id="c-area" v-model.number="area" type="range" :min="pricing.minArea" :max="pricing.maxArea" step="5"
        class="calc-range w-full" :style="{ '--fill': fill }" />
      <div class="mt-1 flex justify-between text-[13px] text-muted"><span>{{ pricing.minArea }} {{ unit }}</span><span>{{ pricing.maxArea }} {{ unit }}</span></div>
      <p class="mt-auto pt-4 text-[13px] text-muted">{{ pricing.baseArea }} {{ t.included }}</p>
    </div>

    <div class="flex flex-col justify-between gap-5 rounded-2xl bg-white p-6 ring-2 ring-olive/60">
      <div>
        <p class="text-[13px] font-semibold uppercase tracking-wider text-muted">{{ t.totalLabel }}</p>
        <p class="mt-2 font-display text-[clamp(56px,6vw,84px)] font-extrabold leading-[.9] text-ink" aria-live="polite">{{ fmt(shown) }}<span class="ml-2 font-sans text-xl font-semibold text-muted">{{ sum }}</span></p>
        <ul class="mt-4 grid gap-1.5 text-[15px] text-muted">
          <li v-for="i in t.includes" :key="i" class="flex gap-2"><span class="text-accent">✓</span>{{ i }}</li>
        </ul>
      </div>
      <a href="#contact" class="btn-primary w-full" @click="order">{{ t.cta }}</a>
    </div>
  </div>
</template>

<style scoped>
.calc-range { -webkit-appearance: none; appearance: none; height: 6px; border-radius: 6px; background: linear-gradient(90deg, #4a751a var(--fill), #e3e8de var(--fill)); }
.calc-range::-webkit-slider-thumb { -webkit-appearance: none; width: 26px; height: 26px; border-radius: 50%; background: #fff; border: 2px solid #4a751a; box-shadow: 0 2px 8px rgba(0,0,0,.15); cursor: grab; }
.calc-range::-moz-range-thumb { width: 24px; height: 24px; border-radius: 50%; background: #fff; border: 2px solid #4a751a; cursor: grab; }
</style>
