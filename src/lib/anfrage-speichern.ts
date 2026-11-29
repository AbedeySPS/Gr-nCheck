import { supabase } from './supabase';
import type { AttributionDaten } from './anfrage-validation';

export interface SpeicherErgebnis {
  ok: boolean;
  attributionVerworfen: boolean;
  id?: string;
  neu?: boolean;
  konflikt?: boolean;
}
/** Idempotent insert; only attribution may be discarded when its schema is absent. */
export async function anfrageSpeichern(
  tabelle: string,
  kernZeile: Record<string, unknown>,
  attribution: AttributionDaten,
): Promise<SpeicherErgebnis> {
  async function insert(
    zeile: Record<string, unknown>,
    fallback: boolean,
  ): Promise<SpeicherErgebnis> {
    try {
      const { data, error } = await supabase
        .from(tabelle)
        .insert(zeile)
        .select('id')
        .abortSignal(AbortSignal.timeout(5000))
        .single();
      if (!error && data)
        return { ok: true, id: String(data.id), neu: true, attributionVerworfen: fallback };
      if (error?.code === '23505' && kernZeile.submission_key) {
        const existing = await supabase
          .from(tabelle)
          .select('id,submission_hash')
          .eq('submission_key', kernZeile.submission_key)
          .abortSignal(AbortSignal.timeout(5000))
          .single();
        if (!existing.error && existing.data) {
          const identical = existing.data.submission_hash === kernZeile.submission_hash;
          return {
            ok: identical,
            konflikt: !identical,
            id: identical ? String(existing.data.id) : undefined,
            neu: false,
            attributionVerworfen: fallback,
          };
        }
      }
      if (
        !fallback &&
        Object.values(attribution).some((v) => v !== undefined) &&
        error &&
        ['PGRST204', '42703'].includes(error.code)
      ) {
        console.warn(
          JSON.stringify({
            event: 'lead_attribution_schema_missing',
            table: tabelle,
            code: error.code,
          }),
        );
        return insert(kernZeile, true);
      }
      console.error(
        JSON.stringify({
          event: 'lead_store_failed',
          table: tabelle,
          code: error?.code ?? 'missing_result',
        }),
      );
    } catch {
      console.error(
        JSON.stringify({ event: 'lead_store_failed', table: tabelle, code: 'transport_error' }),
      );
    }
    return { ok: false, attributionVerworfen: fallback };
  }
  return insert({ ...attribution, ...kernZeile }, false);
}
