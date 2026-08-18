// Schreibt eine Anfrage nach Supabase — mit einem Rückfallweg, falls die
// Attributionsspalten fehlen.
//
// Hintergrund: Die drei API-Routen schreiben Kampagnendaten (gclid, utm_*,
// ga_client_id) in dieselbe Zeile wie den Lead. Fehlt eine dieser Spalten in
// der Datenbank — weil eine Migration noch nicht angewendet wurde —, lehnt
// PostgREST den kompletten Insert ab. Der Lead wäre verloren, und zwar
// ausgerechnet in den wertvollen Fällen: Direktbesuche ohne Einwilligung
// liefern gar keine Attribution und liefen weiter durch, Kampagnen-Traffic
// nicht. Genau so ist es nach dem Deployment von 8f7772b passiert.
//
// Der Lead wiegt schwerer als seine Herkunft. Deshalb: bei genau diesem
// Fehlerbild ein zweiter Versuch ohne die Zusatzfelder. Jeder andere Fehler
// bleibt ein Fehler — ein stiller Fallback für Constraint-Verletzungen würde
// echte Datenprobleme verschleiern.

import { supabase } from './supabase';
import type { AttributionDaten } from './anfrage-validation';

/**
 * Fehlercodes, die „diese Spalte gibt es nicht" bedeuten.
 * `PGRST204` kommt aus dem Schema-Cache von PostgREST, `42703` ist der
 * Postgres-Code `undefined_column`. Nur bei diesen beiden wird zurückgefallen.
 */
const SCHEMA_FEHLER_CODES = new Set(['PGRST204', '42703']);

export interface SpeicherErgebnis {
  /** false = die Zeile konnte auch ohne Attribution nicht geschrieben werden. */
  ok: boolean;
  /** true = der Lead liegt in der DB, aber ohne seine Kampagnendaten. */
  attributionVerworfen: boolean;
}

/**
 * @param tabelle      Zieltabelle, z.B. 'solar_anfragen'.
 * @param kernZeile    Lead-Daten, die niemals verworfen werden dürfen.
 * @param attribution  Kampagnendaten — im Notfall entbehrlich.
 */
export async function anfrageSpeichern(
  tabelle: string,
  kernZeile: Record<string, unknown>,
  attribution: AttributionDaten,
): Promise<SpeicherErgebnis> {
  const { error } = await supabase
    .from(tabelle)
    .insert({ ...attribution, ...kernZeile });

  if (!error) {
    return { ok: true, attributionVerworfen: false };
  }

  if (!SCHEMA_FEHLER_CODES.has(error.code)) {
    console.error(`Supabase ${tabelle} error:`, error);
    return { ok: false, attributionVerworfen: false };
  }

  // Die verworfenen Werte hier vollständig protokollieren: Damit lässt sich die
  // Kampagnenzuordnung später aus den Vercel-Logs nachtragen. Kein Personenbezug —
  // die Kontaktdaten stehen bewusst nicht in dieser Zeile.
  console.error(
    `Supabase ${tabelle}: Attributionsspalten fehlen (${error.code}) — Lead wird ohne sie gespeichert. ` +
      `Migration prüfen. referenz_nummer=${String(kernZeile.referenz_nummer)} ` +
      `verworfen=${JSON.stringify(attribution)}`,
  );

  const { error: zweiterVersuch } = await supabase.from(tabelle).insert(kernZeile);

  if (zweiterVersuch) {
    console.error(`Supabase ${tabelle} error (ohne Attribution):`, zweiterVersuch);
    return { ok: false, attributionVerworfen: true };
  }

  return { ok: true, attributionVerworfen: true };
}
