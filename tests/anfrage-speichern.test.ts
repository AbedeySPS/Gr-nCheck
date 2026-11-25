import { beforeEach, it, expect, vi } from 'vitest';
const mocks = vi.hoisted(() => ({ from: vi.fn() }));
vi.mock('../src/lib/supabase', () => ({ supabase: { from: mocks.from } }));
import { anfrageSpeichern } from '../src/lib/anfrage-speichern';
const key = '11111111-1111-4111-8111-111111111111';
const row = {
  submission_key: key,
  submission_hash: 'same',
  aroundhome_consent: true,
  aroundhome_consent_text: 'evidence',
};
function query(result: unknown) {
  const builder = {
    insert: vi.fn(),
    select: vi.fn(),
    eq: vi.fn(),
    abortSignal: vi.fn(),
    single: vi.fn(),
  };
  for (const method of ['insert', 'select', 'eq', 'abortSignal'] as const)
    builder[method].mockReturnValue(builder);
  builder.single.mockResolvedValue(result);
  return builder;
}
beforeEach(() => {
  vi.clearAllMocks();
  vi.spyOn(console, 'error').mockImplementation(() => {});
  vi.spyOn(console, 'warn').mockImplementation(() => {});
});
it('returns the generated database UUID', async () => {
  mocks.from.mockReturnValue(query({ data: { id: key }, error: null }));
  expect(await anfrageSpeichern('solar_anfragen', row, {})).toMatchObject({
    ok: true,
    id: key,
    neu: true,
  });
});
it('same key/hash is a successful replay, changed data is a conflict', async () => {
  for (const hash of ['same', 'different']) {
    mocks.from
      .mockReturnValueOnce(query({ error: { code: '23505' } }))
      .mockReturnValueOnce(query({ data: { id: key, submission_hash: hash }, error: null }));
    const result = await anfrageSpeichern('solar_anfragen', row, {});
    expect(result.ok).toBe(hash === 'same');
    expect(result.neu).toBe(false);
    expect(result.konflikt).toBe(hash !== 'same');
  }
});
it('schema fallback removes only attribution, retaining evidence and integration fields', async () => {
  const first = query({ error: { code: 'PGRST204' } }),
    second = query({ data: { id: key }, error: null });
  mocks.from.mockReturnValueOnce(first).mockReturnValueOnce(second);
  const result = await anfrageSpeichern('solar_anfragen', row, { utm_source: 'campaign' });
  expect(result.attributionVerworfen).toBe(true);
  expect(second.insert).toHaveBeenCalledWith(row);
});
it('missing integration columns are not dropped to report success', async () => {
  mocks.from.mockReturnValue(query({ error: { code: 'PGRST204' } }));
  expect((await anfrageSpeichern('solar_anfragen', row, { utm_source: 'campaign' })).ok).toBe(
    false,
  );
});
it('non-schema errors never retry and logs exclude raw errors/PII', async () => {
  mocks.from.mockReturnValue(query({ error: { code: '23514', details: 'customer@example.org' } }));
  expect((await anfrageSpeichern('solar_anfragen', row, {})).ok).toBe(false);
  expect(mocks.from).toHaveBeenCalledTimes(1);
  expect(JSON.stringify(vi.mocked(console.error).mock.calls)).not.toContain('customer@example.org');
});
