// Notizfeld (`inquiry.note`) für Aroundhome. Laut Mail vom 30.11.2026 braucht
// jeder Lead: Quelle (z. B. Meta, TikTok, Direct, Display), telefonische
// Vorqualifizierung ja/nein und, falls ja, das Datum des Calls als dd.mm.yyyy.

import { SITE } from '../constants';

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
const OWN_HOST = new URL(SITE.displayUrl).hostname;

/** Leitet die Lead-Quelle aus UTM-Parametern, Klick-IDs und Referrer ab. */
export function leadSource(a: LeadAttribution): string {
  const source = has(a.utm_source) ? a.utm_source.trim().toLowerCase() : '';
  const medium = has(a.utm_medium) ? a.utm_medium.trim().toLowerCase() : '';
  if (source === 'display' || /display|banner/.test(medium)) return 'Display';
  if (META.test(source)) return 'Meta';
  if (source === 'tiktok' || source === 'tt') return 'TikTok';
  if (has(a.gclid) || has(a.gbraid) || has(a.wbraid)) return 'Google Ads';
  if (source === 'google' && /cpc|ppc|paid/.test(medium)) return 'Google Ads';
  if (source === 'google') return 'Google';
  if (source === 'bing') return 'Bing';
  if (source === 'newsletter') return 'Newsletter';
  if (source === 'direct') return 'Direct';
  if (source) return 'Sonstige Kampagne';

  const referrer = a.referrer?.trim();
  if (!referrer) return 'Direct';
  const ref = URL.parse(referrer);
  if (!ref || !['http:', 'https:'].includes(ref.protocol)) return 'Unbekannt';
  const host = ref.hostname;
  if (host.replace(/^www\./, '') === OWN_HOST) return 'Direct';
  if (META_HOST.test(host)) return 'Meta';
  if (/(^|\.)tiktok\.com$/.test(host)) return 'TikTok';
  if (SEARCH.test(host + '.')) return 'SEO';
  return 'Verweis';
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

/** Das Gesprächsdatum ist nur bei dokumentierter Vorqualifizierung gesetzt. */
export function buildNote(a: LeadAttribution, preQualifiedAt: Date | null = null): string {
  const lines = [
    `Quelle: ${leadSource(a)}`,
    `Telefonische Vorqualifizierung: ${preQualifiedAt ? 'ja' : 'nein'}`,
  ];
  if (preQualifiedAt) lines.push(`Datum des Anrufs: ${germanDate(preQualifiedAt)}`);
  return lines.join('\n');
}
