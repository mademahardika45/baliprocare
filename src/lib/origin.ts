// Origin check for the form APIs.
//
// Astro's built-in `checkOrigin` compares the request Origin with the URL Node sees. Behind a reverse proxy
// (Cloudflare + Caddy) Node sees http://balicare.pro while browsers send Origin: https://balicare.pro,
// so every real submission was rejected with 403. We turn the built-in check off (astro.config.mjs) and
// check the Origin host ourselves instead: it does not depend on proxy headers.
import { site } from '../config';

function allowedHosts() {
  const host = new URL(site.url).hostname.replace(/^www\./, '');
  return new Set([host, `www.${host}`, 'localhost', '127.0.0.1']);
}

/** Browsers send an Origin on form POSTs. Allow our own hosts; allow a missing Origin (non-browser clients). */
export function originAllowed(request: Request): boolean {
  const origin = request.headers.get('origin');
  if (!origin) return true;
  try {
    return allowedHosts().has(new URL(origin).hostname);
  } catch {
    return false;
  }
}

export const forbidden = (wantsJson: boolean) =>
  wantsJson
    ? Response.json({ ok: false, error: 'Request not allowed.' }, { status: 403 })
    : new Response('Request not allowed.', { status: 403 });
