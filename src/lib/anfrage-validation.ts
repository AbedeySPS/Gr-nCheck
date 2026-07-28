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

/** JSON-Antwort mit korrektem Content-Type. */
export function json(daten: unknown, status: number): Response {
  return new Response(JSON.stringify(daten), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}
