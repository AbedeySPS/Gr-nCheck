// ─────────────────────────────────────────────────────────────────────────────
// GrünCheck — Tracking-Schicht
//
// EINE Tag-Ebene: Der GTM-Container (GTM-W8LL2JF2) ist die einzige Quelle für
// Google-Tags im Browser (Ausnahme außerhalb von Google: src/lib/posthog.ts). Diese Datei pusht ausschließlich in den dataLayer —
// sie lädt selbst KEIN gtag.js. Ein zweites Google-Tag neben GTM würde zu
// doppelten Sitzungen und doppelt gezählten Events führen.
//
// Consent wird nicht hier gefiltert, sondern pro Tag in GTM
// (consentSettings → analytics_storage / ad_storage). dataLayer-Pushes sind
// reine JS-Objekte ohne Speicherzugriff und dürfen immer laufen.
// ─────────────────────────────────────────────────────────────────────────────

const CONSENT_KEY = 'gruencheck_cookie_consent';

/**
 * Stand des Einwilligungstextes, wird mit jeder Entscheidung gespeichert.
 * 2 = Text nennt PostHog mit Statistiken, aber ohne Aufzeichnungen (Dezember 2026).
 * Ältere Zustimmungen gelten weiter für Google, aber nicht für PostHog.
 * Erhöhen, sobald ein Analysedienst oder die Aufzeichnung von Besuchen dazukommt.
 */
export const CONSENT_VERSION = 2;

// ── GTM dataLayer ─────────────────────────────────────────────────────────────
// WICHTIG: Keine personenbezogenen Daten (Name, E-Mail, Telefon, Straße, PLZ)
// pushen. Verstößt gegen die Google-Nutzungsbedingungen und die DSGVO.

/** Pusht ein Event als sauberes Objekt in den GTM-dataLayer. */
export function pushDataLayer(
  event: string,
  params?: Record<string, string | number | boolean>
): void {
  if (typeof window === 'undefined') return;
  (window as any).dataLayer = (window as any).dataLayer ?? [];
  (window as any).dataLayer.push({ event, ...params });
}

/**
 * Event-Namen für GTM-Trigger (Custom Event).
 * Jeder Name hat in GTM genau einen Trigger — siehe Container-Dokumentation.
 *
 * ANFRAGE_SUBMIT feuert bewusst NUR den Google-Ads-Conversion-Tag.
 * Das GA4-Lead-Event (`generate_lead`) wird serverseitig aus den API-Routes
 * gesendet (src/lib/ga4-measurement-protocol.ts), damit es nicht doppelt zählt
 * und von Adblockern nicht verloren geht.
 */
export const DL_EVENTS = {
  CTA_CLICK: 'cta_click',
  KATEGORIE_GEWAEHLT: 'kategorie_gewaehlt',
  ANFRAGE_START: 'anfrage_start',
  ANFRAGE_STEP: 'anfrage_step',
  ANFRAGE_SUBMIT: 'anfrage_submit',
  RECHNER_START: 'rechner_start',
  RECHNER_COMPLETE: 'rechner_complete',
  KONTAKT_KLICK: 'kontakt_klick',
} as const;

/** Anfrage-Kategorien — identisch mit der DLV `kategorie` in GTM. */
export type AnfrageKategorie = 'photovoltaik' | 'waermepumpe' | 'energieberatung';

/** Rechner-Typen — identisch mit der DLV `rechner_typ` in GTM. */
export type RechnerTyp = 'pv' | 'heatpump';

// ── Convenience-Helfer für die Anfrage-Funnel ────────────────────────────────
// Alle drei Wizards nutzen dieselben Signaturen, damit die GTM-Trigger und
// die GA4-Berichte über alle Kategorien hinweg identisch aufgebaut sind.

/** Erste Interaktion im Wizard. */
export function trackAnfrageStart(kategorie: AnfrageKategorie): void {
  pushDataLayer(DL_EVENTS.ANFRAGE_START, {
    kategorie,
    einstieg: window.location.pathname,
  });
}

/**
 * Jeder Schrittwechsel im Wizard. Bei 10–13 Schritten ist die Abbruchrate
 * pro Schritt die aussagekräftigste Kennzahl des gesamten Setups.
 */
export function trackAnfrageStep(
  kategorie: AnfrageKategorie,
  schritt: number,
  schrittName: string
): void {
  pushDataLayer(DL_EVENTS.ANFRAGE_STEP, {
    kategorie,
    schritt,
    schritt_name: schrittName,
  });
}

/** Erfolgreich abgesendete Anfrage (erst nach HTTP 2xx aufrufen). */
export function trackAnfrageSubmit(
  kategorie: AnfrageKategorie,
  referenz: string,
  wert: number
): void {
  pushDataLayer(DL_EVENTS.ANFRAGE_SUBMIT, {
    kategorie,
    referenz,
    wert,
    einstieg: window.location.pathname,
  });
}

// ── Consent Mode v2 ───────────────────────────────────────────────────────────

export interface ConsentPrefs {
  analytics: boolean;
  marketing: boolean;
}

/**
 * Meldet die Consent-Entscheidung an GTM/Google Ads.
 * Der Default (alles "denied") wird im BaseLayout vor dem GTM-Snippet gesetzt;
 * die Signal-Zuordnung hier muss mit dem dortigen Replay identisch bleiben.
 *
 * Wird synchron im Klick-Handler des Cookie-Banners aufgerufen, damit die
 * Zustimmung innerhalb des wait_for_update-Fensters (500 ms) ankommt.
 */
export function updateConsentMode(prefs: ConsentPrefs): void {
  if (typeof window === 'undefined') return;
  (window as any).dataLayer = (window as any).dataLayer ?? [];
  (window as any).gtag?.('consent', 'update', {
    analytics_storage: prefs.analytics ? 'granted' : 'denied',
    ad_storage: prefs.marketing ? 'granted' : 'denied',
    ad_user_data: prefs.marketing ? 'granted' : 'denied',
    ad_personalization: prefs.marketing ? 'granted' : 'denied',
    personalization_storage: prefs.marketing ? 'granted' : 'denied',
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

/** PostHog darf nur laufen, wenn der Einwilligungstext es schon genannt hat. */
export function hasPosthogConsent(): boolean {
  return getConsentPrefs().analytics && !needsNewConsent();
}

/**
 * Hat jemand der Analyse zugestimmt, bevor PostHog im Text stand? Dann fragt der
 * Banner einmal neu. Wer abgelehnt hat, wird nicht noch einmal gefragt.
 */
export function needsNewConsent(): boolean {
  if (!getConsentPrefs().analytics) return false;
  try {
    const version = JSON.parse(localStorage.getItem(CONSENT_KEY) ?? 'null')?.version;
    return !(typeof version === 'number' && version >= CONSENT_VERSION);
  } catch {
    return true;
  }
}
