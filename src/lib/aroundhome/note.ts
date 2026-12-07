// Notizfeld (`inquiry.note`) für Aroundhome. Laut Mail vom 30.11.2026 braucht
// jeder Lead: Quelle (z. B. Meta, TikTok, Direct, Display), telefonische
// Vorqualifizierung ja/nein und, falls ja, das Datum des Calls als dd.mm.yyyy.

/** Attributionsspalten der Anfrage-Tabellen (Migration 20260818172851_attribution.sql). */
export interface LeadAttribution {
  gclid?: string | null;
  gbraid?: string | null;
  wbraid?: string | null;
  utm_source?: string | null;
  utm_medium?: string | null;
  referrer?: string | null;
}

const has = (v: string | null | undefined): v is string =>
  typeof v === 'string' && v.trim() !== '';

const META = /^(meta|facebook|fb|instagram|ig|messenger|threads)$/;
const SEARCH = /(^|\.)(google|bing|duckduckgo|ecosia|yahoo|qwant|startpage)\./;
const META_HOST = /(^|\.)(facebook|instagram|fb|threads)\.(com|me|net)$/;

function host(url: string): string | null {
  try {
    return new URL(url).hostname.toLowerCase();
  } catch {
    return null;
  }
}

/** Leitet die Lead-Quelle aus UTM-Parametern, Klick-IDs und Referrer ab. */
export function leadSource(a: LeadAttribution): string {
  const source = has(a.utm_source) ? a.utm_source.trim().toLowerCase() : '';
  const medium = has(a.utm_medium) ? a.utm_medium.trim().toLowerCase() : '';
  if (META.test(source)) return 'Meta';
  if (source === 'tiktok') return 'TikTok';
  if (/display|banner/.test(medium)) return 'Display';
  if (has(a.gclid) || has(a.gbraid) || has(a.wbraid)) return 'Google Ads';
  if (source === 'google' && /cpc|ppc|paid/.test(medium)) return 'Google Ads';
  if (source) return a.utm_source!.trim().slice(0, 50);
  const ref = has(a.referrer) ? host(a.referrer) : null;
  if (ref) {
    if (META_HOST.test(ref)) return 'Meta';
    if (/(^|\.)tiktok\.com$/.test(ref)) return 'TikTok';
    if (SEARCH.test(ref + '.')) return 'SEO';
    return 'Referral';
  }
  return 'Direct';
}

/** dd.mm.yyyy in deutscher Zeit. */
export function germanDate(date: Date): string {
  return new Intl.DateTimeFormat('de-DE', {
    timeZone: 'Europe/Berlin',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(date);
}

/**
 * Baut den Notiztext. `preQualifiedAt` ist das Datum eines telefonischen
 * Vorqualifizierungs-Calls; GrünCheck führt diese Calls derzeit nicht, daher
 * ist der Standard „nein“.
 */
export function buildNote(a: LeadAttribution, preQualifiedAt: Date | null = null): string {
  const lines = [
    `Quelle: ${leadSource(a)}`,
    `Telefonische Vorqualifizierung: ${preQualifiedAt ? 'ja' : 'nein'}`,
  ];
  if (preQualifiedAt) lines.push(`Datum des Calls: ${germanDate(preQualifiedAt)}`);
  return lines.join('\n');
}
