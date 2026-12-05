import type { APIRoute } from 'astro';
import * as O from '../../lib/quote-options';
import { newId, saveRecord, saveUploads, queueNotification } from '../../lib/leads';
import { site } from '../../config';
import { originAllowed, forbidden } from '../../lib/origin';
import { getLang, localePath } from '../../i18n';
import { msgs } from '../../i18n/messages';

export const prerender = false;

const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
const inList = (list: O.Option[], v: string) => list.some((o) => o.value === v);

export const POST: APIRoute = async ({ request, redirect }) => {
  const wantsJson = (request.headers.get('accept') ?? '').includes('application/json');
  // The language of the page the form was sent from (hidden field); decides messages and where we redirect.
  let lang = getLang('en');
  const THANK_YOU = () => localePath(lang, '/quote/thank-you');
  const done = () => (wantsJson ? Response.json({ ok: true, redirect: THANK_YOU() }) : redirect(THANK_YOU(), 303));
  const fail = (status: number, error: string, errors: Record<string, string> = {}) =>
    wantsJson ? Response.json({ ok: false, error, errors }, { status }) : redirect(localePath(lang, '/quote?error=1'), 303);

  if (!originAllowed(request)) return forbidden(wantsJson);

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return fail(400, msgs('en').unreadable);
  }
  const get = (k: string) => String(form.get(k) ?? '').trim();
  lang = getLang(get('lang'));
  const m = msgs(lang);

  // Spam protection: hidden honeypot field and a minimum fill time. Bots get a fake success.
  const started = Number(get('started'));
  if (get('company_website') || (started && Date.now() - started < 3000)) return done();

  const lead = {
    name: get('name'),
    whatsapp: get('whatsapp'),
    email: get('email'),
    location: get('location'),
    location_other: get('location_other'),
    property_type: get('property_type'),
    bedrooms: get('bedrooms'),
    pool: get('pool'),
    garden_size: get('garden_size'),
    services: form.getAll('services').map(String).filter((s) => inList(O.services, s)),
    package: get('package'),
    residency: get('residency'),
    frequency: get('frequency'),
    start_date: get('start_date'),
    notes: get('notes').slice(0, 3000),
    heard_from: get('heard_from'),
    consent: get('consent') === 'yes',
  };

  const errors: Record<string, string> = {};
  if (lead.name.length < 2) errors.name = m.name;
  if (lead.whatsapp.replace(/\D/g, '').length < 8) errors.whatsapp = m.whatsapp;
  if (!isEmail(lead.email)) errors.email = m.email;
  if (!inList(O.locations, lead.location)) errors.location = m.location;
  if (lead.location === 'other' && !lead.location_other) errors.location_other = m.location_other;
  if (!inList(O.propertyTypes, lead.property_type)) errors.property_type = m.property_type;
  if (!inList(O.bedrooms, lead.bedrooms)) errors.bedrooms = m.bedrooms;
  if (!inList(O.pool, lead.pool)) errors.pool = m.pool;
  if (lead.garden_size && !inList(O.gardenSizes, lead.garden_size)) errors.garden_size = m.garden_size;
  if (!lead.services.length) errors.services = m.services;
  if (lead.package && !inList(O.packages, lead.package)) errors.package = m.package;
  if (!inList(O.residency, lead.residency)) errors.residency = m.residency;
  if (lead.frequency && !inList(O.frequency, lead.frequency)) errors.frequency = m.frequency;
  if (lead.start_date && !/^\d{4}-\d{2}-\d{2}$/.test(lead.start_date)) errors.start_date = m.start_date;
  if (lead.heard_from && !inList(O.heardFrom, lead.heard_from)) errors.heard_from = m.heard_from;
  if (!lead.consent) errors.consent = m.consent;

  const files = form.getAll('photos').filter((f): f is File => f instanceof File && f.size > 0);
  if (files.length > O.MAX_PHOTOS) errors.photos = m.photosMax.replace('{n}', String(O.MAX_PHOTOS));
  else if (files.some((f) => !f.type.startsWith('image/'))) errors.photos = m.photosType;
  else if (files.some((f) => f.size > O.MAX_PHOTO_BYTES)) errors.photos = m.photosSize;

  if (Object.keys(errors).length) return fail(422, m.fixFields, errors);

  const id = newId('Q');
  const createdAt = new Date().toISOString();
  try {
    const photos = await saveUploads(id, files);
    // One column per answer, so Phase 2 can reuse the data for pricing and scheduling.
    await saveRecord('leads', {
      id,
      created_at: createdAt,
      status: 'New',
      name: lead.name,
      whatsapp: lead.whatsapp,
      email: lead.email,
      location: lead.location,
      location_other: lead.location_other,
      property_type: lead.property_type,
      bedrooms: lead.bedrooms,
      pool: lead.pool,
      garden_size: lead.garden_size,
      services: lead.services.join('|'),
      package: lead.package,
      residency: lead.residency,
      frequency: lead.frequency,
      start_date: lead.start_date,
      notes: lead.notes,
      heard_from: lead.heard_from,
      photos: photos.join('|'),
      consent: 'yes',
      source_page: request.headers.get('referer') ?? '',
    });

    const summary = [
      `New quote request ${id}`,
      `Language: ${lang}`,
      `Name: ${lead.name}`,
      `WhatsApp: ${lead.whatsapp}`,
      `Email: ${lead.email}`,
      `Location: ${O.labelOf(O.locations, lead.location)}${lead.location_other ? ` (${lead.location_other})` : ''}`,
      `Property: ${O.labelOf(O.propertyTypes, lead.property_type)}, ${lead.bedrooms} bedroom(s), pool: ${lead.pool}, garden: ${lead.garden_size || '-'}`,
      `Services: ${lead.services.map((s) => O.labelOf(O.services, s)).join(', ')}`,
      `Package: ${lead.package ? O.labelOf(O.packages, lead.package) : '-'}`,
      `Lives at property: ${O.labelOf(O.residency, lead.residency)}`,
      `Frequency: ${lead.frequency ? O.labelOf(O.frequency, lead.frequency) : '-'}`,
      `Start date: ${lead.start_date || '-'}`,
      `Heard from: ${lead.heard_from || '-'}`,
      `Photos: ${photos.length}`,
      `Notes: ${lead.notes || '-'}`,
    ].join('\n');

    await queueNotification(id, 'team', `TO: team (email + WhatsApp ${site.whatsappDisplay})\n\n${summary}`);
    await queueNotification(
      id,
      'visitor',
      `TO: ${lead.email}\nSUBJECT: We've received your request\n\nHi ${lead.name.split(' ')[0]},\n\nThank you, we've received your request. We'll reply on WhatsApp within 24 hours.\n\nWhat you sent us:\n${summary.split('\n').slice(4).join('\n')}\n\n${site.name}\n${site.tagline}`,
    );
  } catch (err) {
    console.error('[quote] failed to save lead', err);
    return fail(500, m.serverQuote);
  }

  return done();
};
