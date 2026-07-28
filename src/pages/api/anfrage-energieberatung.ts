import type { APIRoute } from 'astro';
import { supabase } from '../../lib/supabase';
import { validateAnfrage, json } from '../../lib/anfrage-validation';

/** Kategorie-spezifische Felder aus EnergyConsultingQuoteForm.tsx (Schritte 1-6). */
const KATEGORIE_FELDER = [
  'buildingType',
  'buildingYear',
  'renovationStatus',
  'consultingGoal',
  'subsidyConsulting',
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

  const { error } = await supabase.from('energieberatung_anfragen').insert({
    referenz_nummer:        kontakt.referenceNumber,
    gebaeudetyp:            kategorie.buildingType,
    baujahr:                kategorie.buildingYear,
    sanierungsstatus:       kategorie.renovationStatus,
    beratungsziel:          kategorie.consultingGoal,
    foerderberatung:        kategorie.subsidyConsulting,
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
    console.error('Supabase energieberatung_anfragen error:', error);
    return json({ error: 'Datenbankfehler.' }, 500);
  }

  return json({ ok: true }, 200);
};
