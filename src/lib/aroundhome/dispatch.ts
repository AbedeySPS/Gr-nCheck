import { buildPayload, eligible, type CountryCode, type StoredLead } from './mapping';
import { CONSENT_TEXT, CONSENT_VERSION, type Category } from './shared';
import { canSend, sendInquiry, type AroundhomeConfig, type DeliveryResult } from './client';
export interface ClaimedLead extends StoredLead {
  aroundhome_attempt_token: string;
}
export interface DeliveryStore {
  claim(category: Category, id: string, test: boolean): Promise<ClaimedLead | null>;
  start(category: Category, lead: ClaimedLead, test: boolean): Promise<boolean>;
  finish(category: Category, lead: ClaimedLead, result: DeliveryResult): Promise<boolean>;
}
export interface DispatchOptions {
  store: DeliveryStore;
  config: AroundhomeConfig;
  mode?: 'live' | 'test';
  /** Nur im Testmodus wirksam; Liveleads senden immer "DE". */
  countryCode?: CountryCode;
  fetcher?: typeof fetch;
}
export async function dispatchLead(
  category: Category,
  id: string,
  options: DispatchOptions,
): Promise<string> {
  const { store, config, fetcher } = options,
    mode = options.mode ?? 'live';
  if (!canSend(config, mode)) return 'disabled';
  let lead: ClaimedLead | null;
  try {
    lead = await store.claim(category, id, mode === 'test');
  } catch {
    return 'claim_failed';
  }
  if (!lead) return 'not_claimed';
  let result: DeliveryResult;
  if (!eligible(lead)) result = { kind: 'failed', reason: 'preflight_ineligible' };
  else {
    let payload;
    try {
      payload = buildPayload(
        category,
        lead,
        config.partnerId,
        mode === 'test' ? (options.countryCode ?? 'DE') : 'DE',
      );
    } catch {
      result = { kind: 'failed', reason: 'invalid_payload' };
    }
    if (payload) {
      try {
        if (!(await store.start(category, lead, mode === 'test'))) return 'not_started';
      } catch {
        return 'start_failed';
      } // Unknown DB commit: don't start HTTP, let claim recovery handle it.
      result = await sendInquiry(payload, config, mode, fetcher);
    }
  }
  // Retry persistence only, never the external request. A lost DB acknowledgement after
  // success is safe: finish() accepts an identical submitted UUID with the same token.
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      if (await store.finish(category, lead, result!)) return result!.kind;
    } catch {
      /* next DB-only attempt */
    }
  }
  console.error(
    JSON.stringify({
      event: 'aroundhome_result_persist_failed',
      category,
      leadId: id,
      outcome: result!.kind,
    }),
  );
  // Stop the current batch on a known auth rejection even if the global halt
  // cannot be persisted. Other invocations still require an operational stop.
  return result!.kind === 'auth' ? 'auth' : 'result_persist_failed';
}
export const EVIDENCE = { version: CONSENT_VERSION, text: CONSENT_TEXT };
