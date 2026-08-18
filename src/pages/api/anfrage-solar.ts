import type { APIRoute } from 'astro';
import { supabase } from '../../lib/supabase';
import { validateAnfrage, extractTrackingMeta, json } from '../../lib/anfrage-validation';
import { LEAD_WERTE } from '../../lib/constants';
import { sendGenerateLead, generateClientId } from '../../lib/ga4-measurement-protocol';

const KATEGORIE = 'photovoltaik' as const;

/** Kategorie-spezifische Felder aus SolarQuoteForm.tsx (Schritte 1-9). */
const KATEGORIE_FELDER = [
  'roofType',
  'roofMaterial',
  'roofDirection',
  'roofArea',
  'annualConsumption',
  'storage',
  'electricCar',
  'installationTime',
  'ownHome',
] as const;

export const POST: APIRoute = async ({ request }) => {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return json({ error: 'Ungültiges JSON.' }, 400);
  }

  const ergebnis = validateAnfrage(body, KATEGORIE_FELDER);
  if (!ergebnis.ok) {
    return json({ error: 'Ungültige Eingabe.', details: ergebnis.fehler }, 400);
  }

  const { kategorie, ...kontakt } = ergebnis.daten;

  // Attribution und Consent sind immer optional und dürfen die Anfrage nie
  // ablehnen — ein Lead scheitert niemals an Tracking-Daten.
  const meta = extractTrackingMeta(body);

  // Hat der Nutzer zugestimmt, aber GA wurde geblockt, fehlt die Client-ID.
  // Dann eine erzeugen, damit der Lead überhaupt in GA4 ankommt.
  const gaClientId =
    meta.attribution.ga_client_id ??
    (meta.consent.analytics ? generateClientId() : undefined);

  const { error } = await supabase.from('solar_anfragen').insert({
    ...meta.attribution,
    ga_client_id:           gaClientId,
    referenz_nummer:        kontakt.referenceNumber,
    dachtyp:                kategorie.roofType,
    dacheindeckung:         kategorie.roofMaterial,
    ausrichtung:            kategorie.roofDirection,
    dachflaeche:            kategorie.roofArea,
    jahresverbrauch:        kategorie.annualConsumption,
    batteriespeicher:       kategorie.storage,
    elektroauto:            kategorie.electricCar,
    zeitplan:               kategorie.installationTime,
    eigenheim:              kategorie.ownHome,
    plz:                    kontakt.plz,
    anrede:                 kontakt.salutation,
    vorname:                kontakt.firstName,
    nachname:               kontakt.lastName,
    email:                  kontakt.email,
    telefon:                kontakt.phone,
    strasse:                kontakt.street,
    ort:                    kontakt.city,
    datenschutz_akzeptiert: kontakt.privacyAccepted,
  });

  if (error) {
    console.error('Supabase solar_anfragen error:', error);
    return json({ error: 'Datenbankfehler.' }, 500);
  }

  // Der Lead liegt jetzt sicher in der Datenbank. Erst danach an GA4 melden.
  //
  // Bewusst mit await: Vercel darf die Function einfrieren, sobald die Antwort
  // raus ist — ein offener Promise würde dann verworfen und der Lead in GA4
  // fehlen. Genau das soll die serverseitige Messung ja verhindern.
  // sendGenerateLead hat ein eigenes 2-Sekunden-Timeout und wirft nie.
  await sendGenerateLead({
    kategorie:        KATEGORIE,
    referenz:         kontakt.referenceNumber,
    wert:             LEAD_WERTE[KATEGORIE],
    gaClientId,
    gaSessionId:      meta.gaSessionId,
    analyticsConsent: meta.consent.analytics,
    marketingConsent: meta.consent.marketing,
  });

  return json({ ok: true }, 200);
};
