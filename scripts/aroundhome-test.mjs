// Explicit, operator-only test command. No automated test ever imports this file.
import { readFile } from 'node:fs/promises';
import { createServer, loadEnv } from 'vite';
import { createClient } from '@supabase/supabase-js';

const args = process.argv.slice(2);
const fixtureArg = args.find((a) => a.startsWith('--fixture='));
if (!fixtureArg)
  throw new Error(
    'Usage: npm run aroundhome:test -- --fixture=/absolute/path/test-lead.json [--country=DE|de] [--send]',
  );
const countryArg = args.find((a) => a.startsWith('--country='));
const countryCode = countryArg ? countryArg.slice('--country='.length) : 'DE';
if (countryCode !== 'DE' && countryCode !== 'de') throw new Error('--country must be DE or de');
for (const [key, value] of Object.entries(loadEnv('development', process.cwd(), '')))
  if (process.env[key] === undefined) process.env[key] = value;
const vite = await createServer({
  configFile: false,
  server: { middlewareMode: true },
  appType: 'custom',
});
try {
  const shared = await vite.ssrLoadModule('/src/lib/aroundhome/shared.ts');
  const mapping = await vite.ssrLoadModule('/src/lib/aroundhome/mapping.ts');
  const client = await vite.ssrLoadModule('/src/lib/aroundhome/client.ts');
  const fixture = JSON.parse(await readFile(fixtureArg.slice('--fixture='.length), 'utf8'));
  const category = fixture.category;
  if (!Object.hasOwn(shared.PRODUCTS, category)) throw new Error('Unknown product category');
  if (fixture.lead.email !== 'test@aroundhome.de')
    throw new Error('Only test@aroundhome.de is allowed');
  const config = client.readConfig();
  const lead = {
    ...fixture.lead,
    id: crypto.randomUUID(),
    created_at: new Date().toISOString(),
    status: 'neu',
    recipient: 'aroundhome',
    form_version: shared.FORM_VERSION,
    aroundhome_consent: true,
    aroundhome_consent_at: new Date().toISOString(),
    aroundhome_consent_version: shared.CONSENT_VERSION,
    aroundhome_consent_text: shared.CONSENT_TEXT,
    aroundhome_revoked_at: null,
    aroundhome_status: 'pending',
    aroundhome_uuid: null,
    aroundhome_attempts: 0,
  };
  const payload = mapping.buildPayload(category, lead, config.partnerId, countryCode);
  if (!args.includes('--send')) {
    console.log(
      JSON.stringify({ valid: true, dryRun: true, product: payload.inquiry.product.id, countryCode }),
    );
  } else {
    if (!client.canSend(config, 'test'))
      throw new Error('Test integration/configuration not released');
    if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY)
      throw new Error('Supabase configuration missing');
    const database = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);
    // Use the same durable protocol as normal leads, but never occupy a pilot slot.
    const table = shared.PRODUCTS[category].table;
    const columns =
      category === 'photovoltaik'
        ? [
            'dachtyp',
            'dacheindeckung',
            'ausrichtung',
            'dachflaeche',
            'jahresverbrauch',
            'batteriespeicher',
            'elektroauto',
            'zeitplan',
            'eigenheim',
          ]
        : category === 'waermepumpe'
          ? [
              'aktuelle_heizung',
              'hausart',
              'baujahr',
              'beheizungsflaeche',
              'warmwasser',
              'heizsystem',
              'zeitplan',
              'eigenheim',
            ]
          : [
              'gebaeudetyp',
              'baujahr',
              'sanierungsstatus',
              'beratungsziel',
              'foerderberatung',
              'eigenheim',
            ];
    const row = {
      ...lead,
      ...Object.fromEntries(columns.map((c) => [c, 'API-Test'])),
      referenz_nummer: 'GC-API-TEST',
      anrede: 'Divers',
      datenschutz_akzeptiert: true,
      aroundhome_is_test: true,
    };
    const inserted = await database.from(table).insert(row);
    if (inserted.error) throw new Error('Test lead could not be persisted');
    const dispatch = await vite.ssrLoadModule('/src/lib/aroundhome/dispatch.ts');
    const store = await vite.ssrLoadModule('/src/lib/aroundhome/store.ts');
    const outcome = await dispatch.dispatchLead(category, lead.id, {
      store: store.deliveryStore,
      config,
      mode: 'test',
      countryCode,
    });
    console.log(
      JSON.stringify({ leadId: lead.id, product: payload.inquiry.product.id, countryCode, outcome }),
    );
    if (outcome !== 'submitted') process.exitCode = 1;
  }
} finally {
  await vite.close();
}
