import { beforeAll, beforeEach, afterAll, it, expect } from 'vitest';
import { PGlite } from '@electric-sql/pglite';
import { readFile } from 'node:fs/promises';
import {
  CONSENT_TEXT,
  CONSENT_VERSION,
  FORM_VERSION,
  PRODUCTS,
  type Category,
} from '../src/lib/aroundhome/shared';
import { COLUMNS } from '../src/lib/aroundhome/fields';
import { form, stored, ID } from './fixtures';
let db: PGlite;
beforeAll(async () => {
  db = new PGlite();
  await db.exec('create role anon; create role authenticated; create role service_role bypassrls;');
  for (const file of [
    '20260728093955_anfragen.sql',
    '20260818172851_attribution.sql',
    '20261125204454_aroundhome.sql',
    '20261202000000_telefon_vorqualifiziert_am.sql',
  ])
    await db.exec(
      await readFile(new URL('../supabase/migrations/' + file, import.meta.url), 'utf8'),
    );
});
afterAll(async () => {
  await db.close();
});
beforeEach(async () => {
  await db.exec(
    "truncate solar_anfragen,waermepumpen_anfragen,energieberatung_anfragen; update aroundhome_control set halted=false,pilot_count_mode='attempted',pilot_limit=100;",
  );
});
async function insert(category: Category = 'photovoltaik', patch: Record<string, unknown> = {}) {
  const body = form(category),
    lead = stored(category),
    row: Record<string, unknown> = {
      ...lead,
      ...Object.fromEntries(
        Object.entries(COLUMNS[category]).map(([key, column]) => [column, body[key]]),
      ),
      referenz_nummer: 'GC-TEST',
      anrede: 'Herr',
      datenschutz_akzeptiert: true,
      submission_key: ID,
      submission_hash: 'hash',
      ...patch,
    };
  const keys = Object.keys(row);
  await db.query(
    `insert into ${PRODUCTS[category].table} (${keys.join(',')}) values (${keys.map((_, i) => '$' + (i + 1)).join(',')})`,
    Object.values(row),
  );
  return String(row.id);
}
async function claim(table = 'solar_anfragen', id = ID, test = false) {
  const result = await db.query<{ lead: Record<string, unknown> | null }>(
    'select aroundhome_claim($1,$2,$3) as lead',
    [table, id, test],
  );
  return result.rows[0].lead;
}
async function start(lead: Record<string, unknown>, table = 'solar_anfragen', test = false) {
  const r = await db.query<{ started: boolean }>(
    'select aroundhome_start($1,$2,$3,$4,$5,$6,$7) as started',
    [
      table,
      lead.id,
      lead.aroundhome_attempt_token,
      CONSENT_VERSION,
      CONSENT_TEXT,
      FORM_VERSION,
      test,
    ],
  );
  return r.rows[0].started;
}
async function finish(
  lead: Record<string, unknown>,
  kind: string,
  reason: string | null = null,
  uuid: string | null = null,
  http: number | null = null,
  code: number | null = null,
) {
  const r = await db.query<{ finished: boolean }>(
    'select aroundhome_finish($1,$2,$3,$4,$5,$6,$7,$8) as finished',
    ['solar_anfragen', lead.id, lead.aroundhome_attempt_token, kind, reason, uuid, http, code],
  );
  return r.rows[0].finished;
}
async function row() {
  return (await db.query<Record<string, unknown>>('select * from solar_anfragen where id=$1', [ID]))
    .rows[0];
}
it.each(Object.keys(PRODUCTS) as Category[])('%s supplies the recorded call date to dispatch', async (category) => {
  const id = await insert(category, { telefon_vorqualifiziert_am: '2026-11-30' });
  expect(await claim(PRODUCTS[category].table, id)).toMatchObject({ telefon_vorqualifiziert_am: '2026-11-30' });
});
it('migration preserves business status and legacy rows have no implicit consent', async () => {
  await insert('photovoltaik', {
    aroundhome_consent: false,
    aroundhome_consent_at: null,
    aroundhome_consent_text: null,
    aroundhome_consent_version: null,
    aroundhome_status: null,
    recipient: 'internal',
  });
  expect(await claim()).toBeNull();
  expect((await row()).status).toBe('neu');
});
it('cannot add retrospective consent to a legacy inquiry through dashboard updates', async () => {
  await insert('photovoltaik', {
    submission_key: null, submission_hash: null, form_version: null,
    aroundhome_consent: false, aroundhome_consent_at: null,
    aroundhome_consent_text: null, aroundhome_consent_version: null,
    aroundhome_status: null, recipient: 'internal',
  });
  await expect(db.query(
    `update solar_anfragen set aroundhome_consent=true,aroundhome_consent_at=now(),
      aroundhome_consent_text=$1,aroundhome_consent_version=$2,form_version=$3,
      recipient='aroundhome',aroundhome_status='pending' where id=$4`,
    [CONSENT_TEXT, CONSENT_VERSION, FORM_VERSION, ID],
  )).rejects.toThrow('Consent cannot be added');
  expect((await row()).aroundhome_consent).toBe(false);
  expect(await claim()).toBeNull();
});
it('parallel claim invocations produce one persisted attempt token', async () => {
  await insert();
  const results = await Promise.all([claim(), claim()]);
  expect(results.filter(Boolean)).toHaveLength(1);
  expect((await row()).aroundhome_status).toBe('processing');
});
it('claiming one lead leaves every other row untouched', async () => {
  const other = '33333333-3333-4333-8333-333333333333';
  await insert();
  await insert('photovoltaik', {
    id: other,
    submission_key: '44444444-4444-4444-8444-444444444444',
  });
  await insert('photovoltaik', {
    id: '55555555-5555-4555-8555-555555555555',
    submission_key: '66666666-6666-4666-8666-666666666666',
    recipient: 'internal',
    aroundhome_consent: false,
    aroundhome_consent_at: null,
    aroundhome_consent_version: null,
    aroundhome_consent_text: null,
    aroundhome_status: null,
  });
  expect(await claim()).not.toBeNull();
  const rows = await db.query<{ id: string; aroundhome_status: string | null; aroundhome_attempt_token: string | null }>(
    'select id, aroundhome_status, aroundhome_attempt_token from solar_anfragen order by id',
  );
  expect(rows.rows.map((r) => [r.id, r.aroundhome_status, Boolean(r.aroundhome_attempt_token)])).toEqual([
    [ID, 'processing', true],
    [other, 'pending', false],
    ['55555555-5555-4555-8555-555555555555', null, false],
  ]);
});
it('unique submission key prevents duplicate lead rows', async () => {
  await insert();
  await expect(
    insert('photovoltaik', { id: '33333333-3333-4333-8333-333333333333' }),
  ).rejects.toThrow();
  expect(
    (await db.query<{ count: number }>('select count(*)::int as count from solar_anfragen')).rows[0]
      .count,
  ).toBe(1);
});
it('start rechecks withdrawal after a claim', async () => {
  await insert();
  const lead = (await claim())!;
  await db.query('update solar_anfragen set aroundhome_revoked_at=now() where id=$1', [ID]);
  expect(await start(lead)).toBe(false);
  expect((await row()).aroundhome_attempts).toBe(0);
});
it('submitted UUID and consent evidence cannot be changed', async () => {
  await insert();
  const lead = (await claim())!;
  expect(await start(lead)).toBe(true);
  expect(await finish(lead, 'submitted', null, 'a'.repeat(32), 200)).toBe(true);
  expect(await finish(lead, 'submitted', null, 'a'.repeat(32), 200)).toBe(true);
  expect(await claim()).toBeNull();
  await expect(db.exec('update solar_anfragen set aroundhome_uuid=null')).rejects.toThrow();
  await expect(
    db.exec("update solar_anfragen set aroundhome_consent_text='changed'"),
  ).rejects.toThrow();
  await expect(db.exec("update solar_anfragen set recipient='other'")).rejects.toThrow();
});
it('safe HTTP 500 retries follow daily backoff and stop after three attempts', async () => {
  await insert();
  for (let attempt = 1; attempt <= 3; attempt++) {
    const lead = (await claim())!;
    expect(await start(lead)).toBe(true);
    expect(await finish(lead, 'retry', 'server_error', null, 500)).toBe(true);
    const saved = await row();
    expect(saved.aroundhome_attempts).toBe(attempt);
    if (attempt < 3) {
      expect(saved.aroundhome_status).toBe('retry_pending');
      expect(await claim()).toBeNull();
      expect(Date.parse(String(saved.aroundhome_next_attempt_at))).toBeGreaterThan(
        Date.now() + attempt * 86400000 - 5000,
      );
      await db.exec(
        "update solar_anfragen set aroundhome_next_attempt_at=now()-interval '1 second'",
      );
    } else expect(saved.aroundhome_status).toBe('failed');
  }
  expect(await claim()).toBeNull();
});
it('quarantines a started stale request but recovers an unstarted claim', async () => {
  await insert();
  let lead = (await claim())!;
  await db.exec("update solar_anfragen set aroundhome_claimed_at=now()-interval '6 minutes'");
  lead = (await claim())!;
  expect(lead).not.toBeNull();
  expect(await start(lead)).toBe(true);
  await db.exec("update solar_anfragen set aroundhome_claimed_at=now()-interval '6 minutes'");
  expect(await claim()).toBeNull();
  expect((await row()).aroundhome_error).toBe('stale_request_outcome_unknown');
});
it('authentication rejection halts all subsequent dispatches', async () => {
  await insert();
  const lead = (await claim())!;
  await start(lead);
  await finish(lead, 'auth', 'authentication_rejected', null, 401);
  await insert('waermepumpe');
  expect(await claim('waermepumpen_anfragen')).toBeNull();
});
it('no pilot rule means no production HTTP start', async () => {
  await insert();
  await db.exec('update aroundhome_control set pilot_count_mode=null');
  const lead = (await claim())!;
  expect(await start(lead)).toBe(false);
  expect((await row()).aroundhome_started_at).toBeNull();
});
it('pilot reservations serialize across all categories and retries retain their slot', async () => {
  await db.exec('update aroundhome_control set pilot_limit=1');
  await insert();
  await insert('waermepumpe');
  const solar = (await claim())!,
    heat = (await claim('waermepumpen_anfragen'))!;
  expect(await start(solar)).toBe(true);
  expect(await start(heat, 'waermepumpen_anfragen')).toBe(false);
  await finish(solar, 'retry', 'server_error', null, 500);
  await db.exec("update solar_anfragen set aroundhome_next_attempt_at=now()-interval '1 second'");
  expect(await start((await claim())!)).toBe(true);
});
it.each(['attempted', 'accepted'])('pilot %s counting handles explicit rejection', async (mode) => {
  await db.query('update aroundhome_control set pilot_count_mode=$1,pilot_limit=1', [mode]);
  await insert();
  let solar = (await claim())!;
  await start(solar);
  await finish(solar, 'rejected', 'no_partner', null, 422, 4);
  await insert('waermepumpe');
  const heat = (await claim('waermepumpen_anfragen'))!;
  expect(await start(heat, 'waermepumpen_anfragen')).toBe(mode === 'accepted');
});
it('test fixtures require the test email and never consume pilot quota', async () => {
  await insert('photovoltaik', { aroundhome_is_test: true });
  expect(await claim()).toBeNull();
  const lead = (await claim('solar_anfragen', ID, true))!;
  expect(await start(lead, 'solar_anfragen', true)).toBe(true);
  expect((await row()).aroundhome_pilot_reserved).toBe(false);
});
it('expired leads are permanently excluded', async () => {
  await insert('photovoltaik', { created_at: new Date(Date.now() - 15 * 86400000).toISOString() });
  expect(await claim()).toBeNull();
  expect((await row()).aroundhome_status).toBe('failed');
});
it.each(['anon', 'authenticated'])('%s role cannot execute dispatch RPCs', async (role) => {
  await db.exec(`set role ${role}`);
  try {
    await expect(
      db.query('select aroundhome_claim($1,$2,false)', ['solar_anfragen', ID]),
    ).rejects.toThrow();
  } finally {
    await db.exec('reset role');
  }
});
it('service role can claim, start and finish through the invoker RPCs under RLS', async () => {
  await insert();
  await db.exec('set role service_role');
  try {
    const lead = (await claim())!;
    expect(lead).not.toBeNull();
    expect(await start(lead)).toBe(true);
    expect(await finish(lead, 'submitted', null, 'a'.repeat(32), 200)).toBe(true);
    expect((await row()).aroundhome_status).toBe('submitted');
  } finally { await db.exec('reset role'); }
});
