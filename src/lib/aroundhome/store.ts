import { supabase } from '../supabase';
import { PRODUCTS, type Category } from './shared';
import { EVIDENCE, type ClaimedLead, type DeliveryStore } from './dispatch';
import type { DeliveryResult } from './client';

async function rpc(name: string, params: Record<string, unknown>): Promise<unknown> {
  const { data, error } = await supabase.rpc(name, params).abortSignal(AbortSignal.timeout(5000));
  if (error) throw new Error('Aroundhome database operation failed');
  return data;
}
export const deliveryStore: DeliveryStore = {
  async claim(category, id, test) {
    return (await rpc('aroundhome_claim', {
      p_table: PRODUCTS[category].table,
      p_id: id,
      p_test: test,
    })) as ClaimedLead | null;
  },
  async start(category, lead, test) {
    return (
      (await rpc('aroundhome_start', {
        p_table: PRODUCTS[category].table,
        p_id: lead.id,
        p_token: lead.aroundhome_attempt_token,
        p_consent_version: EVIDENCE.version,
        p_consent_text: EVIDENCE.text,
        p_form_version: lead.form_version,
        p_test: test,
      })) === true
    );
  },
  async finish(category: Category, lead: ClaimedLead, result: DeliveryResult) {
    return (
      (await rpc('aroundhome_finish', {
        p_table: PRODUCTS[category].table,
        p_id: lead.id,
        p_token: lead.aroundhome_attempt_token,
        p_kind: result.kind,
        p_reason: 'reason' in result ? result.reason : null,
        p_uuid: result.kind === 'submitted' ? result.uuid : null,
        p_http: result.httpStatus ?? null,
        p_code: 'code' in result ? (result.code ?? null) : null,
      })) === true
    );
  },
};
export async function dispatchCandidates(category: Category): Promise<string[]> {
  const { data, error } = await supabase
    .from(PRODUCTS[category].table)
    .select('id')
    .in('aroundhome_status', ['pending', 'retry_pending', 'processing'])
    .eq('aroundhome_is_test', false)
    .or(
      `aroundhome_status.eq.pending,and(aroundhome_status.eq.retry_pending,aroundhome_next_attempt_at.lte.${new Date().toISOString()}),and(aroundhome_status.eq.processing,aroundhome_claimed_at.lt.${new Date(Date.now() - 300000).toISOString()})`,
    )
    .order('created_at', { ascending: true })
    .limit(10)
    .abortSignal(AbortSignal.timeout(5000));
  if (error) throw new Error('Aroundhome candidate query failed');
  return (data ?? []).map((row) => String(row.id));
}
