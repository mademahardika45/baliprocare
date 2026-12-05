# Bali Property Care — website (Phase 1)

Marketing and lead-generation site for https://balicare.pro. Built with Astro 7 + Tailwind CSS 4.

## Run locally

```bash
npm install
npm run dev        # http://localhost:4321
npm run build      # production build into dist/
node dist/server/entry.mjs   # run the production build (serves pages + form API)
```

If `npm install` fails with `EACCES` on `~/.npm`, either fix the cache once with
`sudo chown -R $(id -u):$(id -g) ~/.npm` or install with `npm install --cache /tmp/npm-cache`.

## Settings

Copy `.env.example` to `.env`. Contact details are config values, not hard-coded:
`WHATSAPP_NUMBER`, `SITE_URL`, `INSTAGRAM_URL`, `CONTACT_EMAIL` (empty until the business email exists),
`GA4_ID` and `META_PIXEL_ID` (tracking and the cookie notice only switch on when these are set).

## Where things live

| What | Where |
| --- | --- |
| Services, packages, prices, one-off jobs, FAQ, areas (English + prices/photos) | `src/content/*.json` (edit here; a CMS can use these files later) |
| Indonesian and Russian text for the same content | `src/content/i18n/id.json`, `ru.json` (same ids; only translated fields) |
| Photos | `src/assets/photos/` — replace a file with a real photo **using the same name** |
| Alt text for photos (English) | `src/lib/photos.ts`; Indonesian/Russian in `src/content/i18n/alts.json` |
| Colours, fonts, buttons, glass styles | `src/styles/global.css` |
| Navigation, button, footer and shared text in EN / ID / RU | `src/i18n/ui.ts` |
| Page text (one file per page, all three languages side by side) | `src/views/*.astro` |
| Form and error messages | `src/i18n/messages.ts` |
| Quote form options (and their ID/RU labels) | `src/lib/quote-options.ts` |

## Leads (quote and contact forms)

Submissions are saved in `data/` (ignored by git — it holds personal data):

- `data/leads.csv` / `data/leads.json` — one column per answer, plus a `status` column
  (New, Contacted, Survey booked, Quote sent, Won, Lost)
- `data/messages.csv` — contact form messages
- `data/uploads/<lead id>/` — property photos
- `data/outbox/` — the confirmation email for the visitor and the team notification.
  These are written as text files for now; real sending (email + WhatsApp) is connected when hosting is decided.

Spam protection: hidden honeypot field plus a minimum fill time. No captcha.

## Tracking events

Sent to `dataLayer` (and GA4 / Meta Pixel after cookie consent): `quote_cta`, `quote_started`, `quote_submitted`,
`whatsapp_click` (with the page it was clicked from), `package_selected`, `contact_submitted`.

## Languages

The site has three languages: English at `/`, Indonesian at `/id/`, Russian at `/ru/`.
All pages come from `src/pages/[...path].astro`, which renders the page files in `src/views/`.

- **Switcher:** EN / ID / RU in the top bar and the footer. A visitor's choice is remembered in the browser (`localStorage` key `bpc-lang`).
- **Automatic detection:** on the first visit to an English URL, a small script in `Layout.astro` reads the browser language
  and sends Indonesian or Russian visitors to `/id/` or `/ru/`. Anyone who picked a language with the switcher is never redirected again,
  and links that already contain `/id/` or `/ru/` are always respected.
- **SEO:** every page has `hreflang` links to its other versions, a localized title and description, and the sitemap lists all three.
- **Adding or changing text:** edit the matching block (`en`, `id`, `ru`) inside the page file in `src/views/`, or the shared text in `src/i18n/ui.ts`.
- **Adding a language later:** add it to `locales` in `src/i18n/index.ts` and `astro.config.mjs`, then add a block for it everywhere `pick(...)` is used.
- Leads store the language in the team notification text; the CSV columns did not change.
- The 404 page is English only. Privacy and Terms in Indonesian and Russian say that the English version prevails.

## Placeholders to replace before launch

Marked with a yellow **TBD** / **Placeholder** label on the site: business email, business hours, duty contact,
policy answers (supplies, payment, contract, start time), founder story and photo, team photos, testimonials,
before/after photos, sample service agreement, legal name in the Privacy Policy and Terms.
