import { normalizePhone } from './phone';
// Serverseitige Validierung für die drei Anfrage-Endpunkte.
//
// Die Endpunkte unter /api/anfrage-* sind öffentlich erreichbar. Ohne Prüfung
// landet jeder beliebige Payload in der Datenbank. Bewusst handgeschrieben statt
// zod: das Projekt hat keine Validierungs-Bibliothek als Abhängigkeit, und die
// Regeln sind dieselben wie in den Formularen (validateStep in den *QuoteForm.tsx).

/** Schutz vor aufgeblähten Payloads. Kein Formularfeld wird auch nur annähernd so lang. */
const MAX_LAENGE = 200;

/** Identisch zur Client-Validierung in den *QuoteForm.tsx. */
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PLZ_REGEX = /^\d{5}$/;

/** Kontaktfelder, die alle drei Formulare gleichermaßen liefern. */
const KONTAKT_FELDER = [
  'plz',
  'salutation',
  'firstName',
  'lastName',
  'email',
  'phone',
  'street',
  'city',
] as const;

export interface AnfrageDaten {
  referenceNumber: string;
  plz: string;
  salutation: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  street: string;
  city: string;
  /** Durch die Validierung garantiert `true` — ohne Einwilligung wird nicht gespeichert. */
  privacyAccepted: true;
  /** Die kategorie-spezifischen Felder, getrimmt, unter ihrem Client-Namen. */
  kategorie: Record<string, string>;
}

export type ValidierungsErgebnis =
  | { ok: true; daten: AnfrageDaten }
  | { ok: false; fehler: string[] };

/**
 * Prüft einen eingehenden Anfrage-Payload.
 *
 * @param body            Das geparste JSON aus dem Request.
 * @param kategorieFelder Die Client-Feldnamen der kategorie-spezifischen Schritte,
 *                        z.B. ['roofType', 'roofMaterial', ...] für Photovoltaik.
 */
export function validateAnfrage(
  body: unknown,
  kategorieFelder: readonly string[],
): ValidierungsErgebnis {
  const fehler: string[] = [];

  if (typeof body !== 'object' || body === null || Array.isArray(body)) {
    return { ok: false, fehler: ['Payload muss ein Objekt sein.'] };
  }

  const roh = body as Record<string, unknown>;

  // Liest ein Pflicht-Textfeld: muss ein nicht-leerer String in vernünftiger Länge sein.
  function text(feld: string): string {
    const wert = roh[feld];
    if (typeof wert !== 'string' || wert.trim() === '') {
      fehler.push(`${feld} fehlt.`);
      return '';
    }
    if (wert.length > MAX_LAENGE) {
      fehler.push(`${feld} ist zu lang (max. ${MAX_LAENGE} Zeichen).`);
      return '';
    }
    return wert.trim();
  }

  const referenceNumber = text('referenceNumber');

  const kontakt = {} as Record<(typeof KONTAKT_FELDER)[number], string>;
  for (const feld of KONTAKT_FELDER) {
    kontakt[feld] = text(feld);
  }

  const kategorie: Record<string, string> = {};
  for (const feld of kategorieFelder) {
    kategorie[feld] = text(feld);
  }

  if (kontakt.plz && !PLZ_REGEX.test(kontakt.plz)) {
    fehler.push('plz muss aus genau 5 Ziffern bestehen.');
  }
  if (kontakt.email && !EMAIL_REGEX.test(kontakt.email)) {
    fehler.push('email ist keine gültige E-Mail-Adresse.');
  }
  if (!['Herr', 'Frau', 'Divers'].includes(kontakt.salutation)) fehler.push('Ungültige Anrede.');
  try { normalizePhone(kontakt.phone); } catch { fehler.push('Bitte geben Sie eine gültige Telefonnummer ein.'); }
  // Ohne dokumentierte Einwilligung darf die Anfrage die Datenbank nicht erreichen (DSGVO).
  if (roh.privacyAccepted !== true) {
    fehler.push('privacyAccepted muss true sein.');
  }

  if (fehler.length > 0) {
    return { ok: false, fehler };
  }

  return {
    ok: true,
    daten: {
      referenceNumber,
      ...kontakt,
      privacyAccepted: true,
      kategorie,
    },
  };
}

// ── Tracking-Metadaten ────────────────────────────────────────────────────────
// Bewusst getrennt von validateAnfrage: Diese Felder sind immer optional und
// dürfen eine Anfrage NIE ablehnen. Ein fehlendes gclid ist kein Fehler des
// Nutzers, und ein Lead darf niemals an Tracking-Daten scheitern.

/**
 * Attributionsspalten — Namen identisch mit der Migration 20260818172851_attribution.sql,
 * damit das Ergebnis direkt in den Supabase-Insert gespreizt werden kann.
 *
 * ga_session_id gehört bewusst NICHT dazu: Der Wert wird nur gebraucht, um das
 * serverseitige generate_lead-Event der laufenden GA4-Sitzung zuzuordnen, und
 * hat keine Spalte. Er kommt separat als TrackingMeta.gaSessionId zurück.
 */
const ATTRIBUTION_FELDER = [
  'gclid',
  'gbraid',
  'wbraid',
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_term',
  'utm_content',
  'landing_page',
  'referrer',
  'ga_client_id',
] as const;

/** URLs dürfen länger sein als Formularfelder, aber nicht unbegrenzt. */
const MAX_LAENGE_URL = 500;

export type AttributionDaten = Partial<
  Record<(typeof ATTRIBUTION_FELDER)[number], string>
>;

export interface TrackingMeta {
  /** Direkt für den Supabase-Insert verwendbar — enthält nur echte Spalten. */
  attribution: AttributionDaten;
  /** Nur für das serverseitige GA4-Event, wird nicht gespeichert. */
  gaSessionId?: string;
  consent: { analytics: boolean; marketing: boolean };
}

/**
 * Liest Attribution und Consent-Status aus dem Anfrage-Payload.
 * Alles Unbrauchbare wird stillschweigend verworfen.
 */
export function extractTrackingMeta(body: unknown): TrackingMeta {
  const leer: TrackingMeta = {
    attribution: {},
    consent: { analytics: false, marketing: false },
  };

  if (typeof body !== 'object' || body === null || Array.isArray(body)) return leer;
  const roh = body as Record<string, unknown>;

  function optionalerText(feld: string): string | undefined {
    const wert = roh[feld];
    if (typeof wert !== 'string' || wert.trim() === '') return undefined;
    return wert.trim().slice(0, MAX_LAENGE_URL);
  }

  const attribution: AttributionDaten = {};
  for (const feld of ATTRIBUTION_FELDER) {
    const wert = optionalerText(feld);
    if (wert !== undefined) attribution[feld] = wert;
  }

  return {
    attribution,
    gaSessionId: optionalerText('ga_session_id'),
    consent: {
      analytics: roh.analyticsConsent === true,
      marketing: roh.marketingConsent === true,
    },
  };
}

/** JSON-Antwort mit korrektem Content-Type. */
export function json(daten: unknown, status: number): Response {
  return new Response(JSON.stringify(daten), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}
