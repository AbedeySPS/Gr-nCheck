import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import type { APIContext } from 'astro';

const mocks = vi.hoisted(() => ({ config: vi.fn(), candidates: vi.fn(), dispatch: vi.fn() }));
vi.mock('../src/lib/aroundhome/server-config', () => ({ serverConfig: mocks.config }));
vi.mock('../src/lib/aroundhome/store', () => ({
  deliveryStore: {},
  dispatchCandidates: mocks.candidates,
}));
vi.mock('../src/lib/aroundhome/dispatch', () => ({ dispatchLead: mocks.dispatch }));
import { GET } from '../src/pages/api/aroundhome-dispatch';
import { readConfig } from '../src/lib/aroundhome/client';

beforeEach(() => {
  vi.clearAllMocks();
  vi.stubEnv('CRON_SECRET', 'isolated-test-secret');
  mocks.config.mockReturnValue(
    readConfig({
      AROUNDHOME_PARTNER_ID: '123',
      AROUNDHOME_ENABLED: 'true',
      AROUNDHOME_TEST_MODE: 'false',
      AROUNDHOME_CONTRACT_CONFIRMED: 'true',
      AROUNDHOME_LIVE_APPROVED: 'true',
    }),
  );
  mocks.candidates.mockImplementation(async (category) => [`${category}-1`, `${category}-2`]);
  mocks.dispatch.mockResolvedValue('submitted');
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

async function get(authorization: string | null = 'Bearer isolated-test-secret') {
  const headers: Record<string, string> = authorization === null ? {} : { authorization };
  return GET({
    request: new Request('https://example.test/api/aroundhome-dispatch', { headers }),
  } as APIContext);
}

it.each([null, 'Bearer wrong', 'isolated-test-secret'])(
  'rejects unauthorized cron access (%s)',
  async (authorization) => {
    expect((await get(authorization)).status).toBe(401);
    expect(mocks.config).not.toHaveBeenCalled();
    expect(mocks.candidates).not.toHaveBeenCalled();
    expect(mocks.dispatch).not.toHaveBeenCalled();
  },
);
it('requires a configured secret, including when no authorization is supplied', async () => {
  vi.stubEnv('CRON_SECRET', '');
  expect((await get(null)).status).toBe(401);
});
it.each([
  { enabled: false },
  { testMode: true },
  { liveApproved: false },
  { contractConfirmed: false },
])('does not claim normal leads when a release gate is closed (%j)', async (gate) => {
  mocks.config.mockReturnValue({ ...mocks.config(), ...gate });
  const response = await get();
  expect(await response.json()).toEqual({ ok: true, disabled: true });
  expect(mocks.candidates).not.toHaveBeenCalled();
  expect(mocks.dispatch).not.toHaveBeenCalled();
});
it('dispatches bounded candidates fairly across all three products', async () => {
  expect((await get()).status).toBe(200);
  expect(mocks.dispatch.mock.calls.map((call) => call[1])).toEqual([
    'photovoltaik-1',
    'waermepumpe-1',
    'energieberatung-1',
    'photovoltaik-2',
    'waermepumpe-2',
    'energieberatung-2',
  ]);
});
it('stops the batch immediately on an authentication rejection', async () => {
  mocks.dispatch.mockResolvedValue('auth');
  const response = await get();
  expect(await response.json()).toEqual({ ok: true, counts: { auth: 1 }, halted: true });
  expect(mocks.dispatch).toHaveBeenCalledTimes(1);
});
it('stops starting requests at its deadline', async () => {
  let now = 0;
  vi.spyOn(Date, 'now').mockImplementation(() => now);
  mocks.dispatch.mockImplementation(async () => {
    now = 21000;
    return 'submitted';
  });
  expect(await (await get()).json()).toEqual({
    ok: true,
    counts: { submitted: 1 },
    remaining: true,
  });
  expect(mocks.dispatch).toHaveBeenCalledTimes(1);
});
it('reports database failures without leaking their response', async () => {
  mocks.candidates.mockRejectedValue(new Error('private provider/contact details'));
  const response = await get();
  expect(response.status).toBe(503);
  expect(await response.json()).toEqual({ error: 'Dispatch unavailable' });
  expect(mocks.dispatch).not.toHaveBeenCalled();
});
