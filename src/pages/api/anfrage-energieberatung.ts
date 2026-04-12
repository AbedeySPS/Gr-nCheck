import type { APIRoute } from 'astro';
import { supabase } from '../../lib/supabase';

export const POST: APIRoute = async ({ request }) => {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return new Response(JSON.stringify({ error: 'Ungültiges JSON.' }), { status: 400 });
  }

  const data = body as Record<string, unknown>;

  const { error } = await supabase.from('energieberatung_anfragen').insert({
    referenz_nummer:    data.referenceNumber,
    gebaeudetyp:        data.buildingType,
    baujahr:            data.buildingYear,
    sanierungsstatus:   data.renovationStatus,
    beratungsziel:      data.consultingGoal,
    foerderberatung:    data.subsidyConsulting,
    eigenheim:          data.ownHome,
    plz:                data.plz,
    anrede:             data.salutation,
    vorname:            data.firstName,
    nachname:           data.lastName,
    email:              data.email,
    telefon:            data.phone,
    strasse:            data.street,
    ort:                data.city,
  });

  if (error) {
    console.error('Supabase energieberatung_anfragen error:', error);
    return new Response(JSON.stringify({ error: 'Datenbankfehler.' }), { status: 500 });
  }

  return new Response(JSON.stringify({ ok: true }), { status: 200 });
};
