import { ui } from './ui';

export const locales = ['en', 'id', 'ru'] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = 'en';

export const isLocale = (v?: string | null): v is Locale => !!v && (locales as readonly string[]).includes(v);
export const getLang = (v?: string | null): Locale => (isLocale(v) ? v : defaultLocale);
export const useT = (v?: string | null) => ui[getLang(v)];

export const ogLocale: Record<Locale, string> = { en: 'en_US', id: 'id_ID', ru: 'ru_RU' };
export const sitemapLocales: Record<Locale, string> = { en: 'en-US', id: 'id-ID', ru: 'ru-RU' };

/** Pick the copy block for the current language: pick(lang, { en: {...}, id: {...}, ru: {...} }). */
export function pick<T>(lang: string | null | undefined, copy: Record<Locale, T>): T {
  return copy[getLang(lang)];
}

/** '/quote?package=x' -> '/ru/quote?package=x'. The default language (English) has no prefix. */
export function localePath(lang: string | null | undefined, path: string): string {
  const l = getLang(lang);
  if (l === defaultLocale || /^(https?:|mailto:|tel:|#)/.test(path)) return path;
  const cut = path.search(/[?#]/);
  const pathname = cut === -1 ? path : path.slice(0, cut);
  const suffix = cut === -1 ? '' : path.slice(cut);
  return `/${l}${pathname === '/' ? '/' : pathname}${suffix}`;
}

/** '/ru/about/' -> '/about/' */
export function stripLocale(pathname: string): string {
  const m = pathname.match(/^\/(id|ru)(?=\/|$)/);
  return m ? pathname.slice(m[0].length) || '/' : pathname;
}

/** The same page in another language. */
export function switchPath(pathname: string, target: Locale): string {
  return localePath(target, stripLocale(pathname));
}

export function fill(text: string, values: Record<string, string>): string {
  return text.replace(/\{(\w+)\}/g, (_, k) => values[k] ?? '');
}
