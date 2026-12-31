// ─────────────────────────────────────────────────────────────────────────────
// GrünCheck — Besucheranalyse mit PostHog (Statistiken und Heatmaps)
//
// Einzige Ausnahme von der Regel „alle Tags über GTM“: So hängt der Start direkt
// an der Einwilligung, und die Maskierung liegt geprüft im eigenen Code.
//
// DATENSCHUTZ, bitte nicht lockern (steht so in /datenschutz, Abschnitt 13):
// - Geladen wird erst nach Einwilligung in Analyse-Cookies (hasPosthogConsent).
// - Ohne PUBLIC_POSTHOG_KEY passiert nichts. Der Schlüssel steht nur in der
//   Vercel-Umgebung „Production“, damit Vorschauen die Zahlen nicht verfälschen.
// - Aufzeichnungen einzelner Besuche sind AUS (Entscheidung vom 31.12.2026), Banner
//   und Datenschutzerklärung sagen das zu. Einschalten nur mit neuen Texten und
//   höherer CONSENT_VERSION. Die Maskierung unten bleibt als Sicherung bestehen.
// - Eingabefelder sind immer unkenntlich. In Bereichen mit [data-eingaben]
//   (Anfrageformulare, Einsparrechner) auch alle Texte außer den Überschriften.
// - Kein Personenprofil, keine Wiedererkennung beim nächsten Besuch
//   (sessionStorage), keine Klick-IDs aus Anzeigen (gclid usw.).
// ─────────────────────────────────────────────────────────────────────────────

import type { PostHog } from 'posthog-js';
import { hasPosthogConsent } from './analytics';

const KEY = import.meta.env.PUBLIC_POSTHOG_KEY;
const HOST = 'https://eu.i.posthog.com';

/** Bereiche, in denen Antworten von Besuchern als Text erscheinen. */
const EINGABEN = '[data-eingaben]';
/** Diese Überschriften bleiben lesbar, sonst ist der Schritt nicht erkennbar. */
const LESBAR = 'h1, h2';

let client: PostHog | null = null;
let laedt = false;
let erlaubt = false;

/** Ersetzt jeden sichtbaren Buchstaben, die Textlänge bleibt für das Layout. */
export function maskiere(text: string, element?: HTMLElement | null): string {
  return element?.closest(LESBAR) ? text : text.replace(/\S/g, '*');
}

const KLICK_IDS = /([?&](?:gclid|gclsrc|dclid|gbraid|wbraid|fbclid|msclkid)=)[^&#]*/gi;

/**
 * Die Aufzeichnung löst Sprunglinks („#fragen“) zur vollen Adresse auf, samt
 * Klick-ID aus der Anzeige. PostHog maskiert die nur in der Seitenadresse.
 */
export function maskiereAttribut(_name: string, wert: string): string {
  return wert.includes('=') ? wert.replace(KLICK_IDS, '$1*') : wert;
}

/** Dasselbe für Ereignisse, etwa in der Angabe zur vorherigen Seite ($referrer). */
export function bereinige<T>(wert: T): T {
  if (typeof wert === 'string') return maskiereAttribut('', wert) as T;
  if (Array.isArray(wert)) return wert.map(bereinige) as T;
  if (wert && typeof wert === 'object' && Object.getPrototypeOf(wert) === Object.prototype) {
    return Object.fromEntries(
      Object.entries(wert).map(([name, inhalt]) => [maskiereAttribut('', name), bereinige(inhalt)]),
    ) as T;
  }
  return wert;
}

/**
 * Heatmap-Punkte zählen zur Seite, nicht zur genauen Adresse. PostHog sammelt im
 * Gratis-Tarif nur für bis zu drei exakte Adressen, Besucher aus Anzeigen kommen
 * aber mit Zusatz („?gclid=…“) und würden sonst verworfen.
 */
export function ohneAdresszusatz(punkte: Record<string, unknown[]>): Record<string, unknown[]> {
  const jeSeite: Record<string, unknown[]> = {};
  for (const [adresse, liste] of Object.entries(punkte)) {
    const seite = adresse.replace(/[?#].*$/, '');
    jeSeite[seite] = [...(jeSeite[seite] ?? []), ...liste];
  }
  return jeSeite;
}

/** Löscht alles, was PostHog im Browser abgelegt hat. */
function loescheSpeicher(): void {
  for (const speicher of [localStorage, sessionStorage]) {
    for (const name of Object.keys(speicher)) {
      if (name.startsWith('ph_') || name.startsWith('__ph_')) speicher.removeItem(name);
    }
  }
}

async function starte(): Promise<void> {
  if (client) {
    // Erneute Zustimmung auf derselben Seite, nach einem Widerruf.
    client.set_config({ disable_persistence: false });
    return;
  }
  if (laedt || !KEY) return;
  laedt = true;

  const { default: posthog } = await import('posthog-js');
  // Während des Ladens kann die Einwilligung schon widerrufen worden sein.
  laedt = false;
  if (!erlaubt) return;

  client = posthog;
  posthog.init(KEY, {
    api_host: HOST,
    ui_host: 'https://eu.posthog.com',
    defaults: '2026-08-30',

    person_profiles: 'never',
    persistence: 'sessionStorage',
    mask_personal_data_properties: true,
    custom_personal_data_properties: ['gclsrc', 'dclid', 'gbraid', 'wbraid'],

    capture_heatmaps: true,
    autocapture: { css_selector_ignorelist: [EINGABEN, '.ph-no-autocapture'] },
    rageclick: { css_selector_ignorelist: [EINGABEN, '.ph-no-rageclick'] },
    capture_dead_clicks: false,
    capture_exceptions: false,
    capture_performance: false,
    enable_recording_console_log: false,
    disable_surveys: true,
    disable_conversations: true,
    advanced_disable_feature_flags: true,

    disable_session_recording: true,
    session_recording: {
      maskAllInputs: true,
      maskTextSelector: EINGABEN,
      maskTextFn: maskiere,
      maskAttributeFn: maskiereAttribut,
      recordHeaders: false,
      recordBody: false,
      captureJsonLd: false,
    },

    // Letzte Sperre: Nach einem Widerruf verlässt kein Ereignis den Browser, und
    // Aufzeichnungen ($snapshot) nie, auch wenn sie in PostHog eingeschaltet sind.
    before_send: (ereignis) => {
      if (!erlaubt || !ereignis || ereignis.event === '$snapshot') return null;
      if (ereignis.event === '$$heatmap' && ereignis.properties.$heatmap_data) {
        ereignis.properties.$heatmap_data = ohneAdresszusatz(ereignis.properties.$heatmap_data);
      }
      return bereinige(ereignis);
    },
  });
}

function stoppe(): void {
  client?.set_config({ disable_persistence: true });
  loescheSpeicher();
}

/** Gleicht PostHog mit der gespeicherten Einwilligung ab. */
export function syncPosthog(): void {
  const jetzt = hasPosthogConsent();
  if (jetzt === erlaubt) return;
  erlaubt = jetzt;
  if (erlaubt) void starte();
  else stoppe();
}
