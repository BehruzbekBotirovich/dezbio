import ru from './ru';
import uz from './uz';
import type { Dict } from './ru';

export const locales = ['ru', 'uz'] as const;
export type Locale = (typeof locales)[number];
const dicts: Record<Locale, Dict> = { ru, uz };
export const useT = (lang: Locale): Dict => dicts[lang];
export type { Dict };
