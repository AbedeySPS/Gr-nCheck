// ─────────────────────────────────────────────────────────────────────────────
// GrünCheck — Google Analytics 4 Utility
//
// AKTIVIERUNG: PUBLIC_GA_MEASUREMENT_ID in .env eintragen (Format: G-XXXXXXXXXX)
// Solange die ID leer ist, lädt kein Script und wird nichts gesendet.
// ─────────────────────────────────────────────────────────────────────────────

const GA_ID: string = import.meta.env.PUBLIC_GA_MEASUREMENT_ID ?? '';
const CONSENT_KEY = 'gruencheck_cookie_consent';

// ── Consent prüfen ────────────────────────────────────────────────────────────

/**
 * Gibt true zurück, wenn:
 * - Eine gültige Measurement ID konfiguriert ist, UND
 * - Der Nutzer Analytics-Cookies explizit akzeptiert hat.
 */
export function isAnalyticsAllowed(): boolean {
  if (!GA_ID) return false;
  try {
    const saved = localStorage.getItem(CONSENT_KEY);
    if (!saved) return false;
    return JSON.parse(saved)?.prefs?.analytics === true;
  } catch {
    return false;
  }
}

// ── Initialisierung ───────────────────────────────────────────────────────────

let initialized = false;

/**
 * Lädt das GA4-Script dynamisch ins DOM.
 * Verhindert doppelte Initialisierung und doppelte Script-Einbindung.
 * Ohne gültige ID oder Consent passiert nichts.
 */
export function initializeAnalytics(): void {
  if (!isAnalyticsAllowed() || initialized) return;
  initialized = true;

  // dataLayer & gtag stub initialisieren.
  // Ein bereits vorhandenes window.gtag (Consent-Mode-Stub aus dem BaseLayout)
  // wird NICHT überschrieben — sonst gingen die Consent-Defaults verloren.
  (window as any).dataLayer = (window as any).dataLayer ?? [];
  if (typeof (window as any).gtag !== 'function') {
    (window as any).gtag = function gtag(..._args: unknown[]) {
      (window as any).dataLayer.push(arguments);
    };
  }
  const gtag = (window as any).gtag as (...args: unknown[]) => void;

  gtag('js', new Date());
  gtag('config', GA_ID, {
    anonymize_ip: true,        // IP-Anonymisierung (DSGVO)
    send_page_view: false,     // Manuelles page_view-Tracking — kein Auto-Fire
  });

  // GA4-Script-Tag dynamisch einfügen
  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
  document.head.appendChild(script);
}

// ── Tracking-Funktionen ───────────────────────────────────────────────────────

/**
 * Sendet einen page_view Event.
 * Ohne ID oder Consent: stiller No-Op.
 */
export function trackPageView(path?: string): void {
  if (!isAnalyticsAllowed()) return;
  initializeAnalytics();
  (window as any).gtag?.('event', 'page_view', {
    page_path: path ?? window.location.pathname,
  });
}

/**
 * Sendet ein benutzerdefiniertes Event.
 * WICHTIG: Keine personenbezogenen Daten (Name, E-Mail, Telefon, PLZ) übergeben.
 * Ohne ID oder Consent: stiller No-Op.
 */
export function trackEvent(
  name: string,
  params?: Record<string, string | number | boolean>
): void {
  if (!isAnalyticsAllowed()) return;
  initializeAnalytics();
  (window as any).gtag?.('event', name, params ?? {});
}

// ── Vordefinierte Event-Namen ─────────────────────────────────────────────────
// Für konsistente Benennung in allen Komponenten

export const GA_EVENTS = {
  FORM_START: 'form_start',
  FORM_SUBMIT: 'form_submit',
  CALCULATOR_START: 'calculator_start',
  CALCULATOR_COMPLETE: 'calculator_complete',
  CTA_CLICK: 'cta_click',
} as const;

// ── GTM dataLayer ─────────────────────────────────────────────────────────────
// Unabhängig von GA4/PUBLIC_GA_MEASUREMENT_ID — der GTM-Container ist immer
// geladen und entscheidet selbst (Consent Mode), welche Tags feuern dürfen.
// WICHTIG: Keine personenbezogenen Daten (Name, E-Mail, Telefon, PLZ) pushen.

/** Pusht ein Event als sauberes Objekt in den GTM-dataLayer. */
export function pushDataLayer(
  event: string,
  params?: Record<string, string | number | boolean>
): void {
  if (typeof window === 'undefined') return;
  (window as any).dataLayer = (window as any).dataLayer ?? [];
  (window as any).dataLayer.push({ event, ...params });
}

/** Event-Namen für GTM-Trigger (Custom Event). */
export const DL_EVENTS = {
  ANFRAGE_START: 'anfrage_start',
  ANFRAGE_SUBMIT: 'anfrage_submit',
} as const;

/** Anfrage-Kategorien — identisch mit der DLV `kategorie` in GTM. */
export type AnfrageKategorie = 'photovoltaik' | 'waermepumpe' | 'energieberatung';

// ── Consent Mode v2 ───────────────────────────────────────────────────────────

export interface ConsentPrefs {
  analytics: boolean;
  marketing: boolean;
}

/**
 * Meldet die Consent-Entscheidung an GTM/Google Ads.
 * Der Default (alles "denied") wird im BaseLayout vor dem GTM-Snippet gesetzt.
 */
export function updateConsentMode(prefs: ConsentPrefs): void {
  if (typeof window === 'undefined') return;
  (window as any).dataLayer = (window as any).dataLayer ?? [];
  (window as any).gtag?.('consent', 'update', {
    analytics_storage: prefs.analytics ? 'granted' : 'denied',
    ad_storage: prefs.marketing ? 'granted' : 'denied',
    ad_user_data: prefs.marketing ? 'granted' : 'denied',
    ad_personalization: prefs.marketing ? 'granted' : 'denied',
  });
}

/**
 * Liest die gespeicherten Consent-Präferenzen.
 * Fehlende Felder gelten als "denied" — deckt auch Bestandsbesucher ab,
 * die noch keine Marketing-Kategorie gespeichert haben.
 */
export function getConsentPrefs(): ConsentPrefs {
  try {
    const saved = localStorage.getItem(CONSENT_KEY);
    if (!saved) return { analytics: false, marketing: false };
    const prefs = JSON.parse(saved)?.prefs;
    return {
      analytics: prefs?.analytics === true,
      marketing: prefs?.marketing === true,
    };
  } catch {
    return { analytics: false, marketing: false };
  }
}
