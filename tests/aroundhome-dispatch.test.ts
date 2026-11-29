import { it, expect, vi } from 'vitest';
import { readConfig } from '../src/lib/aroundhome/client';
import { dispatchLead, type DeliveryStore } from '../src/lib/aroundhome/dispatch';
import { stored, TOKEN } from './fixtures';
const config = readConfig({
  AROUNDHOME_PARTNER_ID: '123',
  AROUNDHOME_ENABLED: 'true',
  AROUNDHOME_TEST_MODE: 'false',
  AROUNDHOME_CONTRACT_CONFIRMED: 'true',
  AROUNDHOME_LIVE_APPROVED: 'true',
});
function memoryStore(): DeliveryStore {
  let claimed = false;
  return {
    claim: vi.fn(async () => {
      if (claimed) return null;
      claimed = true;
      return { ...stored('photovoltaik'), aroundhome_attempt_token: TOKEN };
    }),
    start: vi.fn(async () => true),
    finish: vi.fn(async () => true),
  };
}
it('allows only one sender when first attempts overlap', async () => {
  const store = memoryStore(),
    fetcher = vi
      .fn<typeof fetch>()
      .mockResolvedValue(new Response(JSON.stringify({ uuid: 'a'.repeat(32) })));
  const outcomes = await Promise.all([
    dispatchLead('photovoltaik', stored('photovoltaik').id, { store, config, fetcher }),
    dispatchLead('photovoltaik', stored('photovoltaik').id, { store, config, fetcher }),
  ]);
  expect(outcomes.sort()).toEqual(['not_claimed', 'submitted']);
  expect(fetcher).toHaveBeenCalledTimes(1);
});
it('retries result persistence after success without re-sending HTTP', async () => {
  const store = memoryStore();
  store.finish = vi.fn().mockRejectedValueOnce(new Error('DB')).mockResolvedValue(true);
  const fetcher = vi
    .fn<typeof fetch>()
    .mockResolvedValue(new Response(JSON.stringify({ uuid: 'a'.repeat(32) })));
  expect(
    await dispatchLead('photovoltaik', stored('photovoltaik').id, { store, config, fetcher }),
  ).toBe('submitted');
  expect(store.finish).toHaveBeenCalledTimes(2);
  expect(fetcher).toHaveBeenCalledTimes(1);
});
it('does not send after failed start/revocation or invalid consent snapshot', async () => {
  const store = memoryStore(),
    fetcher = vi.fn<typeof fetch>();
  store.start = vi.fn(async () => false);
  expect(
    await dispatchLead('photovoltaik', stored('photovoltaik').id, { store, config, fetcher }),
  ).toBe('not_started');
  expect(fetcher).not.toHaveBeenCalled();
  const other = memoryStore();
  other.claim = vi.fn(async () => ({
    ...stored('photovoltaik'),
    aroundhome_consent: false,
    aroundhome_attempt_token: TOKEN,
  }));
  expect(
    await dispatchLead('photovoltaik', stored('photovoltaik').id, {
      store: other,
      config,
      fetcher,
    }),
  ).toBe('failed');
  expect(other.start).not.toHaveBeenCalled();
  expect(fetcher).not.toHaveBeenCalled();
});
it('disabled integration does not even claim a lead', async () => {
  const store = memoryStore();
  expect(
    await dispatchLead('photovoltaik', stored('photovoltaik').id, {
      store,
      config: { ...config, enabled: false },
    }),
  ).toBe('disabled');
  expect(store.claim).not.toHaveBeenCalled();
});
it('leaves unresolved persistence for manual recovery', async () => {
  const store = memoryStore();
  store.finish = vi.fn(async () => false);
  const fetcher = vi
    .fn<typeof fetch>()
    .mockResolvedValue(new Response(JSON.stringify({ uuid: 'a'.repeat(32) })));
  const log = vi.spyOn(console, 'error').mockImplementation(() => {});
  expect(
    await dispatchLead('photovoltaik', stored('photovoltaik').id, { store, config, fetcher }),
  ).toBe('result_persist_failed');
  expect(fetcher).toHaveBeenCalledTimes(1);
  expect(store.finish).toHaveBeenCalledTimes(3);
  expect(log).toHaveBeenCalledTimes(1);
});
it('still stops a batch on auth errors when database persistence fails', async () => {
  const store = memoryStore();
  store.finish = vi.fn(async () => false);
  const fetcher = vi.fn<typeof fetch>().mockResolvedValue(new Response('{}', { status: 401 }));
  vi.spyOn(console, 'error').mockImplementation(() => {});
  expect(
    await dispatchLead('photovoltaik', stored('photovoltaik').id, { store, config, fetcher }),
  ).toBe('auth');
  expect(fetcher).toHaveBeenCalledTimes(1);
  expect(store.finish).toHaveBeenCalledTimes(3);
});
it('sends lowercase country code only for explicit test leads', async () => {
  const sentCountry = async (mode: 'live' | 'test') => {
    const fetcher = vi
      .fn<typeof fetch>()
      .mockResolvedValue(new Response(JSON.stringify({ uuid: 'a'.repeat(32) })));
    const modeConfig =
      mode === 'test'
        ? readConfig({
            AROUNDHOME_PARTNER_ID: '123',
            AROUNDHOME_ENABLED: 'true',
            AROUNDHOME_TEST_MODE: 'true',
            AROUNDHOME_CONTRACT_CONFIRMED: 'true',
          })
        : config;
    await dispatchLead('photovoltaik', stored('photovoltaik').id, {
      store: memoryStore(),
      config: modeConfig,
      fetcher,
      mode,
      countryCode: 'de',
    });
    const body = JSON.parse(String(fetcher.mock.calls[0][1]?.body));
    return body.inquiry.contact.country_code;
  };
  expect(await sentCountry('test')).toBe('de');
  expect(await sentCountry('live')).toBe('DE');
});
