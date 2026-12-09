// ─────────────────────────────────────────────────────────────────────────────
// GrünCheck — Kampagnen-Attribution
//
// Erfasst gclid und UTM-Parameter beim Einstieg und hält sie über die Sitzung
// fest. Nötig, weil der Nutzer auf /photovoltaik landet, aber erst auf
// /anfrage-photovoltaik absendet — ohne Persistenz ginge die Kampagne verloren.
//
// Die Werte werden mit der Anfrage an den Server geschickt und dort in die
// Supabase-Zeile geschrieben. Damit steht die Zuordnung in der eigenen
// Datenbank — unabhängig von Googles Aufbewahrungsfristen und die Grundlage
// für einen späteren Offline-Conversion-Import.
//
// DATENSCHUTZ: sessionStorage ist sitzungsgebunden und dient unmittelbar der
// vom Nutzer selbst angestoßenen Anfrage. Es wird kein Cookie gesetzt und
// nichts über die Sitzung hinaus gespeichert.
// ─────────────────────────────────────────────────────────────────────────────

const STORAGE_KEY = 'gruencheck_attribution';

/** Klick-IDs und Kampagnenparameter, die aus der URL gelesen werden. */
const URL_PARAMS = [
  'gclid',
  'gbraid',
  'wbraid',
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_term',
  'utm_content',
] as const;

export interface Attribution {
  gclid?: string;
  gbraid?: string;
  wbraid?: string;
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_term?: string;
  utm_content?: string;
  /** Erste Seite dieser Sitzung, inkl. Query-String. */
  landing_page?: string;
  /** Externer Verweis auf die erste Seite dieser Sitzung. */
  referrer?: string;
  /** GA4-Client-ID aus dem _ga-Cookie. Nur vorhanden mit Analytics-Consent. */
  ga_client_id?: string;
  /** GA4-Session-ID aus dem _ga_<Stream>-Cookie. */
  ga_session_id?: string;
}

function readCookie(name: string): string | undefined {
  const match = document.cookie.match(new RegExp('(?:^|; )' + name + '=([^;]*)'));
  return match ? decodeURIComponent(match[1]) : undefined;
}

/**
 * GA4-Client-ID aus dem _ga-Cookie.
 * Format: `GA1.1.1234567890.1700000000` → `1234567890.1700000000`
 *
 * Muss exakt der Browser-ID entsprechen. Eine erfundene ID würde die Sitzung
 * in GA4 zerreißen und die Attribution des Leads wertlos machen.
 */
export function getGaClientId(): string | undefined {
  const raw = readCookie('_ga');
  if (!raw) return undefined;
  const parts = raw.split('.');
  return parts.length >= 4 ? parts.slice(-2).join('.') : undefined;
}

/**
 * GA4-Session-ID aus dem _ga_<MessStream>-Cookie.
 * Format: `GS1.1.1700000000.1.1.1700000100.0.0.0` → `1700000000`
 *
 * Der Stream-Teil des Cookie-Namens ist unbekannt, bis die GA4-Property steht —
 * deshalb wird nach Präfix gesucht statt nach exaktem Namen.
 */
export function getGaSessionId(): string | undefined {
  const match = document.cookie.match(/(?:^|; )_ga_[A-Z0-9]+=([^;]*)/);
  if (!match) return undefined;
  const parts = decodeURIComponent(match[1]).split('.');
  return parts.length >= 3 ? parts[2] : undefined;
}

/**
 * Liest Kampagnenparameter aus der URL und legt sie in der Sitzung ab.
 * Auf jeder Seite aufrufen (siehe AnalyticsInit.astro).
 *
 * Ein neuer Anzeigenklick überschreibt die bisherige Zuordnung — entspricht
 * dem Last-Non-Direct-Click-Modell, das auch GA4 und Google Ads verwenden.
 */
export function captureAttribution(): void {
  if (typeof window === 'undefined') return;

  try {
    const params = new URLSearchParams(window.location.search);
    const fresh: Attribution = {};
    for (const key of URL_PARAMS) {
      const value = params.get(key);
      if (value) fresh[key] = value.slice(0, 500);
    }
    if (!fresh.utm_source) {
      if (params.get('fbclid')) fresh.utm_source = 'meta';
      else if (params.get('ttclid')) fresh.utm_source = 'tiktok';
    }

    const hasCampaign = Object.keys(fresh).length > 0;
    const stored = sessionStorage.getItem(STORAGE_KEY);

    // Ohne neue Kampagnenparameter nur den allerersten Einstieg festhalten.
    if (!hasCampaign && stored) return;

    fresh.landing_page = window.location.pathname + window.location.search;
    fresh.referrer = document.referrer || undefined;

    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
  } catch {
    // sessionStorage kann im Privatmodus werfen — Tracking darf nie stören.
  }
}

/**
 * Gibt die gespeicherte Attribution zurück, ergänzt um die GA-Cookie-Werte.
 *
 * Die Cookies werden bewusst erst hier gelesen, nicht beim Einstieg: Sie
 * entstehen erst, wenn der Nutzer Analytics-Cookies akzeptiert hat — also
 * womöglich lange nach dem ersten Seitenaufruf.
 */
export function getAttribution(): Attribution {
  if (typeof window === 'undefined') return {};

  let stored: Attribution = {};
  try {
    stored = JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? '{}');
  } catch {
    stored = {};
  }

  return {
    ...stored,
    ga_client_id: getGaClientId(),
    ga_session_id: getGaSessionId(),
  };
}
