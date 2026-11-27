// Общие данные сайта, не зависящие от языка.
// TODO перед запуском: заменить примеры (цены, цифры, отзывы, имена) на реальные и поставить draft: false.

export const site = {
  name: 'Dezbio',
  url: 'https://dezbio.uz',
  /** Пока true — у блоков с примерами виден жёлтый значок «пример». */
  draft: true,
  phones: [
    { display: '+998 78 113-87-87', tel: '+998781138787' },
    { display: '+998 97 757-20-10', tel: '+998977572010' },
  ],
  telegram: 'https://t.me/Biocleann', // TODO: новый аккаунт Dezbio
  instagram: 'https://instagram.com/bioclean.uz', // TODO: новый аккаунт Dezbio
  email: 'Uzbioclean@gmail.com',
  since: 2017,
};

/** Ключи услуг: используются в калькуляторе, карточках и форме. */
export type ServiceKey = 'insect' | 'rat' | 'dis' | 'odor';
export type ObjectKey = 'flat' | 'house' | 'office' | 'food' | 'store';

/** Цены — ПРИМЕР. База включает baseArea м², дальше — цена за каждый м². */
export const pricing = {
  baseArea: 40,
  minArea: 20,
  maxArea: 300,
  base: { insect: 350_000, rat: 400_000, dis: 400_000, odor: 300_000 } as Record<ServiceKey, number>,
  perM2: { insect: 3_000, rat: 3_000, dis: 3_500, odor: 2_500 } as Record<ServiceKey, number>,
  objectFactor: { flat: 1, house: 1.15, office: 1.1, food: 1.3, store: 1.2 } as Record<ObjectKey, number>,
};

export function estimate(svc: ServiceKey, obj: ObjectKey, area: number): number {
  const raw = (pricing.base[svc] + Math.max(0, area - pricing.baseArea) * pricing.perM2[svc]) * pricing.objectFactor[obj];
  return Math.round(raw / 10_000) * 10_000;
}

export const serviceImages: Record<ServiceKey, string> = {
  insect: '/images/svc-insect.webp',
  rat: '/images/svc-rat.webp',
  dis: '/images/svc-dis.webp',
  odor: '/images/svc-odor.webp',
};

export const pestImages = [
  '/images/cut-roach.webp', '/images/cut-bedbug.webp', '/images/cut-ant.webp', '/images/cut-flea.webp', '/images/cut-mosquito.webp',
  '/images/cut-rat.webp', '/images/cut-scorpion.webp', '/images/cut-moth.webp', '/images/cut-mold.webp',
];

export const teamImages = ['/images/bc-work-3.webp', '/images/bc-work-8.webp', '/images/bc-work-4.webp', '/images/bc-work-7.webp'];

export const clients = ['IT Park', 'Uzkabel', 'Artel', 'Anor Bank', 'Ipoteka Bank', 'Davr Bank', 'EVOS', 'Wok'];
