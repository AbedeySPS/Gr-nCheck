// ─────────────────────────────────────────────────────────────────────────────
// GrünCheck — GA4 Measurement Protocol (serverseitig)
//
// Meldet den Lead direkt von unserem Server an GA4. 20–40 % der Nutzer blocken
// clientseitiges Tracking; bei Seitenaufrufen ist das verschmerzbar, bei Leads
// nicht — diese Zahl steuert die Google-Ads-Gebote.
//
// `generate_lead` wird AUSSCHLIESSLICH hier gesendet. Clientseitig löst
// `anfrage_submit` nur den Google-Ads-Conversion-Tag aus. Kein Event existiert
// in beiden Pfaden — doppelt gesendete Conversions sind der häufigste Fehler
// in hybriden Setups.
// ─────────────────────────────────────────────────────────────────────────────

import { LEAD_WAEHRUNG } from './constants';

const ENDPOINT = 'https://www.google-analytics.com/mp/collect';

// Zugriff über process.env, damit die Werte zur Laufzeit gelesen werden und
// nicht als Literale im Build-Artefakt landen — siehe ausführliche Begründung
// in src/lib/supabase.ts. Der DEV-Fallback fällt aus dem Produktions-Build.
const MEASUREMENT_ID =
  process.env.GA4_MEASUREMENT_ID ??
  (import.meta.env.DEV ? import.meta.env.GA4_MEASUREMENT_ID : undefined);

const API_SECRET =
  process.env.GA4_API_SECRET ??
  (import.meta.env.DEV ? import.meta.env.GA4_API_SECRET : undefined);

export interface LeadEvent {
  kategorie: string;
  /** Referenznummer (GC-XXXXX) — dient GA4 und Ads als Dedup-Schlüssel. */
  referenz: string;
  wert: number;
  /** GA4-Client-ID aus dem _ga-Cookie des Browsers. */
  gaClientId?: string;
  /** GA4-Session-ID aus dem _ga_<Stream>-Cookie. */
  gaSessionId?: string;
  /** Hat der Nutzer Analyse-Cookies akzeptiert? Ohne Zustimmung wird nichts gesendet. */
  analyticsConsent: boolean;
  /** Hat der Nutzer Marketing-Cookies akzeptiert? Steuert die Consent-Felder im Payload. */
  marketingConsent: boolean;
}

/**
 * Erzeugt eine GA4-kompatible Client-ID.
 *
 * Nur als Notnagel: Der Nutzer hat zugestimmt, aber es existiert kein
 * _ga-Cookie, weil gtag.js von einem Adblocker verhindert wurde. Der Lead
 * wäre sonst gar nicht messbar. Die ID wird zusammen mit dem Lead in Supabase
 * abgelegt, damit die GA4-Sitzung später der DB-Zeile zuzuordnen ist.
 *
 * Der so gemeldete Lead bildet eine eigene GA4-Sitzung ohne Kampagnenbezug —
 * die Zuordnung liefert in diesem Fall die Attribution in der Datenbank.
 */
export function generateClientId(): string {
  const zufall = Math.floor(Math.random() * 9_000_000_000) + 1_000_000_000;
  return `${zufall}.${Math.floor(Date.now() / 1000)}`;
}

/**
 * Sendet `generate_lead` an GA4.
 *
 * Wirft nie und blockiert nie: Ein Tracking-Fehler darf die Antwort an den
 * Nutzer weder verzögern noch scheitern lassen. Der Lead liegt zu diesem
 * Zeitpunkt bereits in Supabase.
 *
 * @returns true, wenn ein Request abgesetzt wurde.
 */
export async function sendGenerateLead(event: LeadEvent): Promise<boolean> {
  // Ohne Analytics-Einwilligung wird nichts an Google gesendet. Der Lead ist
  // in Supabase erfasst — die entstehende Lücke in GA4 ist bewusst und
  // rechtlich sauber. Googles Modellierung gleicht sie teilweise aus.
  if (!event.analyticsConsent) return false;

  if (!MEASUREMENT_ID || !API_SECRET) {
    if (import.meta.env.DEV) {
      console.warn(
        '[GA4 MP] GA4_MEASUREMENT_ID oder GA4_API_SECRET fehlt — Lead wird nicht an GA4 gemeldet.',
      );
    }
    return false;
  }

  const params: Record<string, string | number> = {
    // Ohne engagement_time_msec ordnet GA4 das Event keiner Sitzung zu.
    engagement_time_msec: 1,
    currency: LEAD_WAEHRUNG,
    value: event.wert,
    transaction_id: event.referenz,
    kategorie: event.kategorie,
  };

  // Ohne session_id landet der Lead in einer eigenen Sitzung und die
  // Kampagnen-Zuordnung des Besuchs geht verloren.
  if (event.gaSessionId) params.session_id = event.gaSessionId;

  const payload = {
    client_id: event.gaClientId ?? generateClientId(),
    events: [{ name: 'generate_lead', params }],
    consent: {
      ad_user_data: event.marketingConsent ? 'GRANTED' : 'DENIED',
      ad_personalization: event.marketingConsent ? 'GRANTED' : 'DENIED',
    },
  };

  const url =
    `${ENDPOINT}?measurement_id=${encodeURIComponent(MEASUREMENT_ID)}` +
    `&api_secret=${encodeURIComponent(API_SECRET)}`;

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      // Deckel auf die Antwortzeit: Die API-Route wartet auf diesen Request,
      // damit Vercel die Function nicht vorzeitig einfriert. GA4 antwortet
      // normalerweise in unter 100 ms.
      signal: AbortSignal.timeout(2000),
    });
    if (!res.ok) {
      console.error('[GA4 MP] Unerwarteter Status:', res.status);
      return false;
    }
    return true;
  } catch (fehler) {
    console.error('[GA4 MP] Senden fehlgeschlagen:', fehler);
    return false;
  }
}
