import { it, expect, vi } from 'vitest';
import { API_URL, readConfig, sendInquiry, canSend } from '../src/lib/aroundhome/client';
import { buildPayload } from '../src/lib/aroundhome/mapping';
import { stored } from './fixtures';
export const config = readConfig({
  AROUNDHOME_PARTNER_ID: '123',
  AROUNDHOME_ENABLED: 'true',
  AROUNDHOME_TEST_MODE: 'false',
  AROUNDHOME_CONTRACT_CONFIRMED: 'true',
  AROUNDHOME_LIVE_APPROVED: 'true',
});
it('defaults to disabled/test mode and rejects configuration redirects', () => {
  expect(canSend(readConfig({}), 'live')).toBe(false);
  expect(readConfig({}).testMode).toBe(true);
  expect(() => readConfig({ AROUNDHOME_API_URL: 'https://attacker.invalid' })).toThrow();
});
it('uses only documented JSON transport and no invented authorization', async () => {
  const fetcher = vi
    .fn<typeof fetch>()
    .mockResolvedValue(new Response(JSON.stringify({ uuid: 'a'.repeat(32) }), { status: 200 }));
  expect(
    await sendInquiry(
      buildPayload('photovoltaik', stored('photovoltaik'), 123),
      config,
      'live',
      fetcher,
    ),
  ).toEqual({ kind: 'submitted', uuid: 'a'.repeat(32), httpStatus: 200 });
  expect(fetcher.mock.calls[0][0]).toBe(API_URL);
  expect(fetcher.mock.calls[0][1]?.headers).toEqual({ 'Content-Type': 'application/json' });
  expect(fetcher.mock.calls[0][1]?.redirect).toBe('error');
});
it.each([
  [400, 'failed'],
  [401, 'auth'],
  [403, 'auth'],
  [415, 'failed'],
  [422, 'rejected'],
  [500, 'retry'],
  [201, 'ambiguous'],
  [429, 'ambiguous'],
  [502, 'ambiguous'],
])('classifies HTTP %i', async (status, kind) => {
  const fetcher = vi
    .fn<typeof fetch>()
    .mockResolvedValue(new Response('{}', { status: Number(status) }));
  expect(
    (
      await sendInquiry(
        buildPayload('photovoltaik', stored('photovoltaik'), 123),
        config,
        'live',
        fetcher,
      )
    ).kind,
  ).toBe(kind);
});
it.each([1, 2, 3, 4, 5, 6])('never retries extended code %i', async (code) => {
  const fetcher = vi
    .fn<typeof fetch>()
    .mockResolvedValue(
      new Response(JSON.stringify({ code, error: 'secret@example.org' }), { status: 500 }),
    );
  const result = await sendInquiry(
    buildPayload('photovoltaik', stored('photovoltaik'), 123),
    config,
    'live',
    fetcher,
  );
  expect(result.kind).toBe('rejected');
  expect(JSON.stringify(result)).not.toContain('secret@example.org');
});
it.each(['{}', 'not JSON', '{"uuid":"bad"}'])('quarantines invalid success %s', async (body) => {
  const fetcher = vi.fn<typeof fetch>().mockResolvedValue(new Response(body));
  expect(
    (
      await sendInquiry(
        buildPayload('photovoltaik', stored('photovoltaik'), 123),
        config,
        'live',
        fetcher,
      )
    ).kind,
  ).toBe('ambiguous');
});
it('blocks normal leads in test mode, disabled gates, and real email in explicit test mode', async () => {
  const payload = buildPayload('photovoltaik', stored('photovoltaik'), 123),
    fetcher = vi.fn<typeof fetch>();
  await sendInquiry(payload, { ...config, testMode: true }, 'live', fetcher);
  await sendInquiry(payload, { ...config, enabled: false }, 'test', fetcher);
  payload.inquiry.contact.email = 'actual@example.org';
  await sendInquiry(payload, { ...config, testMode: true }, 'test', fetcher);
  expect(fetcher).not.toHaveBeenCalled();
});
it('classifies transport error and timeout as ambiguous, without retry', async () => {
  const fetcher = vi
    .fn<typeof fetch>()
    .mockImplementation(
      (_url, init) =>
        new Promise((_resolve, reject) =>
          init?.signal?.addEventListener('abort', () => reject(new Error('timeout'))),
        ),
    );
  const result = await sendInquiry(
    buildPayload('photovoltaik', stored('photovoltaik'), 123),
    { ...config, timeoutMs: 100 },
    'live',
    fetcher,
  );
  expect(result.kind).toBe('ambiguous');
  expect(fetcher).toHaveBeenCalledTimes(1);
});
