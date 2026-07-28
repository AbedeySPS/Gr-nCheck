import type { APIRoute } from 'astro';
import { supabase } from '../../lib/supabase';
import { validateAnfrage, json } from '../../lib/anfrage-validation';

/** Kategorie-spezifische Felder aus HeatPumpQuoteForm.tsx (Schritte 1-8). */
const KATEGORIE_FELDER = [
  'currentHeating',
  'houseType',
  'buildingYear',
  'heatedArea',
  'hotWater',
  'heatingSystem',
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

  const { error } = await supabase.from('waermepumpen_anfragen').insert({
    referenz_nummer:        kontakt.referenceNumber,
    aktuelle_heizung:       kategorie.currentHeating,
    hausart:                kategorie.houseType,
    baujahr:                kategorie.buildingYear,
    beheizungsflaeche:      kategorie.heatedArea,
    warmwasser:             kategorie.hotWater,
    heizsystem:             kategorie.heatingSystem,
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
    console.error('Supabase waermepumpen_anfragen error:', error);
    return json({ error: 'Datenbankfehler.' }, 500);
  }

  return json({ ok: true }, 200);
};
