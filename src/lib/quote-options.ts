// Options for the quote form. Shared by the form (client) and the API (server),
// so stored values stay consistent for Phase 2 (staff app / client records).
export type Option = { value: string; label: string };

export const locations: Option[] = [
  { value: 'uluwatu', label: 'Uluwatu' },
  { value: 'canggu', label: 'Canggu' },
  { value: 'tabanan', label: 'Tabanan / Pererenan' },
  { value: 'other', label: 'Other (type area)' },
];
export const propertyTypes: Option[] = [
  { value: 'villa', label: 'Villa' },
  { value: 'house', label: 'House' },
  { value: 'apartment', label: 'Apartment' },
  { value: 'guesthouse', label: 'Guesthouse' },
  { value: 'commercial', label: 'Commercial' },
];
export const bedrooms: Option[] = ['1', '2', '3', '4', '5+'].map((b) => ({ value: b, label: b }));
export const pool: Option[] = [
  { value: 'yes', label: 'Yes' },
  { value: 'no', label: 'No' },
];
export const gardenSizes: Option[] = [
  { value: 'none', label: 'None' },
  { value: 'small', label: 'Small' },
  { value: 'medium', label: 'Medium' },
  { value: 'large', label: 'Large' },
];
export const services: Option[] = [
  { value: 'housekeeping', label: 'Housekeeping' },
  { value: 'pool-care', label: 'Pool' },
  { value: 'garden-landscape', label: 'Garden' },
  { value: 'property-maintenance', label: 'Maintenance' },
  { value: 'not-sure', label: 'Not sure' },
];
export const packages: Option[] = [
  { value: 'care-basic', label: 'Care Basic' },
  { value: 'care-plus', label: 'Care Plus' },
  { value: 'rental-ready', label: 'Rental Ready' },
  { value: 'custom', label: 'Custom' },
  { value: 'not-sure', label: 'Not sure' },
];
export const residency: Option[] = [
  { value: 'full-time', label: 'Full time' },
  { value: 'part-year', label: 'Part of the year' },
  { value: 'rental', label: 'Rental property' },
  { value: 'not-in-bali', label: 'Not in Bali' },
];
export const frequency: Option[] = [
  { value: 'daily', label: 'Daily' },
  { value: '2-3-week', label: '2–3 times a week' },
  { value: 'weekly', label: 'Weekly' },
  { value: 'one-off', label: 'One-off' },
  { value: 'not-sure', label: 'Not sure' },
];
export const heardFrom: Option[] = [
  { value: 'instagram', label: 'Instagram' },
  { value: 'google', label: 'Google' },
  { value: 'referral', label: 'Referral' },
  { value: 'other', label: 'Other' },
];

export const LEAD_STATUSES = ['New', 'Contacted', 'Survey booked', 'Quote sent', 'Won', 'Lost'] as const;

export const MAX_PHOTOS = 5;
export const MAX_PHOTO_BYTES = 10 * 1024 * 1024;

export const labelOf = (list: Option[], value: string) => list.find((o) => o.value === value)?.label ?? value;

// Translated labels (stored values stay English-keyed so leads stay consistent).
const labelsTr: Record<'id' | 'ru', Record<string, string>> = {
  id: {
    other_location: 'Lainnya (tulis area)', villa: 'Villa', house: 'Rumah', apartment: 'Apartemen', guesthouse: 'Guesthouse',
    commercial: 'Komersial', yes: 'Ya', no: 'Tidak', none: 'Tidak ada', small: 'Kecil', medium: 'Sedang', large: 'Besar',
    housekeeping: 'Housekeeping', 'pool-care': 'Kolam', 'garden-landscape': 'Taman', 'property-maintenance': 'Perawatan properti',
    'not-sure': 'Belum yakin', 'care-basic': 'Care Basic', 'care-plus': 'Care Plus', 'rental-ready': 'Rental Ready', custom: 'Khusus',
    'full-time': 'Sepanjang tahun', 'part-year': 'Sebagian tahun', rental: 'Properti sewa', 'not-in-bali': 'Tidak di Bali',
    daily: 'Setiap hari', '2-3-week': '2–3 kali seminggu', weekly: 'Mingguan', 'one-off': 'Sekali saja',
    instagram: 'Instagram', google: 'Google', referral: 'Rekomendasi', other: 'Lainnya',
  },
  ru: {
    other_location: 'Другое (укажите район)', villa: 'Вилла', house: 'Дом', apartment: 'Апартаменты', guesthouse: 'Гестхаус',
    commercial: 'Коммерческая', yes: 'Да', no: 'Нет', none: 'Нет', small: 'Небольшой', medium: 'Средний', large: 'Большой',
    housekeeping: 'Уборка', 'pool-care': 'Бассейн', 'garden-landscape': 'Сад', 'property-maintenance': 'Обслуживание объекта',
    'not-sure': 'Пока не знаю', 'care-basic': 'Care Basic', 'care-plus': 'Care Plus', 'rental-ready': 'Rental Ready', custom: 'Индивидуальный',
    'full-time': 'Круглый год', 'part-year': 'Часть года', rental: 'Объект для аренды', 'not-in-bali': 'Не на Бали',
    daily: 'Каждый день', '2-3-week': '2–3 раза в неделю', weekly: 'Раз в неделю', 'one-off': 'Разово',
    instagram: 'Instagram', google: 'Google', referral: 'Рекомендация', other: 'Другое',
  },
};

/** Option list with labels in the visitor's language (falls back to the English label). */
export function localized(list: Option[], lang?: string | null): Option[] {
  if (lang !== 'id' && lang !== 'ru') return list;
  const t = labelsTr[lang];
  return list.map((o) => {
    const key = list === locations && o.value === 'other' ? 'other_location' : o.value;
    return { value: o.value, label: t[key] ?? o.label };
  });
}
