// Business details live here (values come from .env, with safe defaults).
// Pages read from this file instead of hard-coding contact details.
import {
  SITE_URL,
  WHATSAPP_NUMBER,
  INSTAGRAM_URL,
  CONTACT_EMAIL,
  GA4_ID,
  GTM_ID,
  META_PIXEL_ID,
  SHOW_CLIENT_LOGIN,
} from 'astro:env/client';
import { getLang, useT } from './i18n';

export const site = {
  name: 'Bali Property Care',
  tagline: 'Your property in good hands.',
  url: SITE_URL,
  whatsappNumber: WHATSAPP_NUMBER, // international format, no "+"
  whatsappDisplay: '+62 818 469 579',
  instagramUrl: INSTAGRAM_URL,
  instagramHandle: '@balipropertycare_',
  email: CONTACT_EMAIL,
  hours: '7am – 10pm',
  timezone: 'Bali time (WITA)',
  areas: ['Uluwatu', 'Canggu', 'Tabanan'],
  gtmId: GTM_ID || null,
  ga4Id: GA4_ID ?? null,
  metaPixelId: META_PIXEL_ID ?? null,
  showClientLogin: SHOW_CLIENT_LOGIN,
  usdRate: 17900, // from the price list (Assumptions sheet); update before launch
};

// Default WhatsApp opening message, in the visitor's language.
export function waLink(message?: string, lang?: string | null) {
  const text = message ?? useT(lang).waMessage;
  return `https://wa.me/${site.whatsappNumber}?text=${encodeURIComponent(text)}`;
}

const numberLocale = { en: 'en-US', id: 'id-ID', ru: 'ru-RU' } as const;

export function rp(n: number, lang?: string | null) {
  return 'Rp ' + n.toLocaleString(numberLocale[getLang(lang)]);
}

export function usd(n: number, lang?: string | null) {
  const v = Math.round(n / site.usdRate).toLocaleString(numberLocale[getLang(lang)]);
  return getLang(lang) === 'ru' ? `≈ $${v}` : `≈ US$${v}`;
}
