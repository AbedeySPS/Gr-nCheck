import { UUID32 } from './shared';
import { validatePayload, type InquiryPayload } from './mapping';
export const API_URL = 'https://coop-partners.aroundhome.de/api/v2/inquiries';
export interface AroundhomeConfig {
  url: string;
  partnerId: number;
  enabled: boolean;
  testMode: boolean;
  contractConfirmed: boolean;
  liveApproved: boolean;
  timeoutMs: number;
}
export type DeliveryResult =
  | { kind: 'submitted'; uuid: string; httpStatus: 200 }
  | {
      kind: 'rejected' | 'failed' | 'retry' | 'ambiguous' | 'auth';
      reason: string;
      httpStatus?: number;
      code?: number;
    };
export function readConfig(
  env: Record<string, string | undefined> = process.env,
): AroundhomeConfig {
  const config = {
    url: env.AROUNDHOME_API_URL ?? API_URL,
    partnerId: Number(env.AROUNDHOME_PARTNER_ID),
    enabled: env.AROUNDHOME_ENABLED === 'true',
    testMode: env.AROUNDHOME_TEST_MODE !== 'false',
    contractConfirmed: env.AROUNDHOME_CONTRACT_CONFIRMED === 'true',
    liveApproved: env.AROUNDHOME_LIVE_APPROVED === 'true',
    timeoutMs: Number(env.AROUNDHOME_TIMEOUT_MS ?? 10000),
  };
  // Do not send customer data/secrets to an arbitrary URL or follow redirects.
  if (
    config.url !== API_URL ||
    !Number.isInteger(config.timeoutMs) ||
    config.timeoutMs < 100 ||
    config.timeoutMs > 10000
  )
    throw new Error('Invalid Aroundhome configuration');
  return config;
}
export function canSend(config: AroundhomeConfig, mode: 'live' | 'test'): boolean {
  return (
    config.enabled &&
    config.contractConfirmed &&
    Number.isSafeInteger(config.partnerId) &&
    config.partnerId > 0 &&
    (mode === 'test' ? config.testMode : !config.testMode && config.liveApproved)
  );
}
export async function sendInquiry(
  payload: InquiryPayload,
  config: AroundhomeConfig,
  mode: 'live' | 'test',
  fetcher: typeof fetch = fetch,
): Promise<DeliveryResult> {
  if (!canSend(config, mode)) return { kind: 'failed', reason: 'configuration_not_released' };
  if (mode === 'test' && payload.inquiry.contact.email !== 'test@aroundhome.de')
    return { kind: 'failed', reason: 'invalid_test_email' };
  try {
    validatePayload(payload);
  } catch {
    return { kind: 'failed', reason: 'invalid_payload' };
  }
  try {
    const response = await fetcher(config.url, {
      method: 'POST',
      redirect: 'error',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(config.timeoutMs),
    });
    // Only read bounded bodies; error prose can contain submitted PII and is never persisted.
    let body: Record<string, unknown> = {};
    try {
      const reader = response.body?.getReader();
      if (reader) {
        const chunks: Uint8Array[] = [];
        let length = 0;
        while (true) {
          const next = await reader.read();
          if (next.done) break;
          length += next.value.length;
          if (length > 16384) {
            await reader.cancel();
            break;
          }
          chunks.push(next.value);
        }
        if (length <= 16384) {
          const data = new Uint8Array(length);
          let offset = 0;
          for (const chunk of chunks) {
            data.set(chunk, offset);
            offset += chunk.length;
          }
          const parsed: unknown = JSON.parse(new TextDecoder().decode(data));
          if (parsed && typeof parsed === 'object' && !Array.isArray(parsed))
            body = parsed as Record<string, unknown>;
        }
      }
    } catch {
      /* The HTTP classification is still available. */
    }
    const httpStatus = response.status;
    const code =
      typeof body.code === 'number' &&
      Number.isInteger(body.code) &&
      body.code >= 1 &&
      body.code <= 6
        ? body.code
        : undefined;
    if (httpStatus === 401 || httpStatus === 403)
      return { kind: 'auth', reason: 'authentication_rejected', httpStatus, code };
    if (code !== undefined)
      return {
        kind: 'rejected',
        reason: [
          'invalid_request',
          'spam_or_invalid_phone',
          'missing_contact_or_country',
          'no_partner',
          'duplicate',
          'email_blacklisted',
        ][code - 1],
        httpStatus,
        code,
      };
    if (httpStatus === 200)
      return typeof body.uuid === 'string' && UUID32.test(body.uuid)
        ? { kind: 'submitted', uuid: body.uuid.toLowerCase(), httpStatus: 200 }
        : { kind: 'ambiguous', reason: 'invalid_success_response', httpStatus };
    if (httpStatus === 500) return { kind: 'retry', reason: 'server_error', httpStatus };
    if (httpStatus === 422) return { kind: 'rejected', reason: 'business_rejection', httpStatus };
    if (httpStatus === 400 || httpStatus === 415)
      return { kind: 'failed', reason: 'request_rejected', httpStatus };
    return { kind: 'ambiguous', reason: 'undocumented_response', httpStatus };
  } catch {
    return { kind: 'ambiguous', reason: 'transport_outcome_unknown' };
  }
}
