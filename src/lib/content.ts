// Content collections in the visitor's language.
// English lives in src/content/*.json; Indonesian and Russian are overlays in src/content/i18n/*.json
// that replace only the translated fields (names, texts, FAQs). Prices, photos and map data stay shared.
import { getCollection, type CollectionEntry } from 'astro:content';
import { getLang, type Locale } from '../i18n';
import idOverlay from '../content/i18n/id.json';
import ruOverlay from '../content/i18n/ru.json';

type Overlay = Record<string, Record<string, any>>;
const overlays: Record<Locale, Overlay | null> = { en: null, id: idOverlay as Overlay, ru: ruOverlay as Overlay };

function merge<T extends { id: string; data: any }>(kind: string, lang: string | null | undefined, entries: T[]): T[] {
  const ov = overlays[getLang(lang)]?.[kind];
  if (!ov) return entries;
  return entries.map((e) => {
    const t = ov[e.id];
    if (!t) return e;
    const data = { ...e.data, ...t };
    if (t.report) data.report = { ...e.data.report, ...t.report };
    // a translated attention note must not leak the English one, and vice versa
    if (e.data.report?.attention && !t.report?.attention && t.report) delete data.report.attention;
    return { ...e, data } as T;
  });
}

const byOrder = <T extends { data: { order: number } }>(a: T, b: T) => a.data.order - b.data.order;

export async function getServices(lang?: string | null) {
  return merge('services', lang, (await getCollection('services')).sort(byOrder));
}
export async function getPackages(lang?: string | null) {
  return merge('packages', lang, (await getCollection('packages')).sort(byOrder));
}
export async function getJobs(lang?: string | null) {
  return merge('jobs', lang, (await getCollection('jobs')).sort(byOrder));
}
export async function getAreas(lang?: string | null) {
  return merge('areas', lang, (await getCollection('areas')).sort(byOrder));
}
export async function getFaqs(lang?: string | null) {
  const base = (await getCollection('faqs')).sort(byOrder);
  const topicOf = Object.fromEntries(base.map((f) => [f.id, f.data.topic]));
  return merge('faqs', lang, base).map((f) => ({ ...f, topicKey: topicOf[f.id] as string }));
}

export type ServiceEntry = CollectionEntry<'services'>;
export type PackageEntry = CollectionEntry<'packages'>;
