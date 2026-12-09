import { describe, it, expect } from 'vitest';
import { existsSync } from 'node:fs';
import { validateAnfrage } from '../src/lib/anfrage-validation';
import {
  validateIntegration,
  buildPayload,
  validatePayload,
  eligible,
  integrationColumns,
  normalizePhone,
} from '../src/lib/aroundhome/mapping';
import {
  PRODUCTS,
  questions,
  question,
  FORM_VERSION,
  CONSENT_VERSION,
  type Category,
} from '../src/lib/aroundhome/shared';
import { FORM_QUESTIONS, FIXED_ANSWERS } from '../src/lib/aroundhome/questions';
import { COLUMNS } from '../src/lib/aroundhome/fields';
import { optionIcon } from '../src/lib/form-option-icons';
import { form, stored } from './fixtures';

const CATEGORIES = Object.keys(PRODUCTS) as Category[];

function mapped(category: Category, body = form(category)) {
  const validation = validateAnfrage(body, Object.keys(COLUMNS[category]));
  if (!validation.ok) throw new Error('Fixture invalid');
  return validateIntegration(body, category, validation.daten);
}

describe('Verified product catalogs', () => {
  it.each([
    [30, 16, 71],
    [586, 15, 69],
    [817, 6, 20],
  ] as const)('product %i preserves all actionable rows', (id, count, answers) => {
    const catalog = questions(id);
    expect(catalog).toHaveLength(count);
    expect(catalog.flatMap((q) => q.answers)).toHaveLength(answers);
    expect(new Set(catalog.map((q) => q.id)).size).toBe(count);
    for (const q of catalog) {
      expect(q.id).toMatch(/^[a-f0-9]{32}$/);
      for (const a of q.answers) expect(a.id).toMatch(/^[a-f0-9]{32}$/);
    }
  });
});

describe('Form questions', () => {
  it.each(CATEGORIES)('%s asks exactly the stored database fields, in order', (category) => {
    expect(FORM_QUESTIONS[category].map((q) => q.field)).toEqual(Object.keys(COLUMNS[category]));
  });

  it.each(CATEGORIES)('%s maps every answer UUID to the right catalog question', (category) => {
    const product = PRODUCTS[category].id;
    for (const q of FORM_QUESTIONS[category]) {
      expect(new Set(q.choices.map((c) => c.value)).size).toBe(q.choices.length);
      const mappedChoices = q.choices.filter((c) => c.aroundhome);
      if (!q.aroundhome) {
        expect(mappedChoices).toEqual([]);
        continue;
      }
      const catalogQuestion = question(product, q.aroundhome);
      for (const c of mappedChoices)
        expect(catalogQuestion.answers.map((a) => a.id)).toContain(c.aroundhome);
    }
    for (const [q, a] of Object.entries(FIXED_ANSWERS[category]))
      expect(question(product, q).answers.map((x) => x.id)).toContain(a);
  });

  it.each(CATEGORIES)('%s icons point to existing SVG files', (category) => {
    for (const q of FORM_QUESTIONS[category])
      for (const c of q.choices) {
        const icon = optionIcon(category, q.field, c.value);
        if (icon) expect(existsSync(new URL('../public' + icon, import.meta.url))).toBe(true);
      }
  });

  it('keeps the questions short: 9 solar, 8 heat pump, 6 energy consulting', () => {
    expect(FORM_QUESTIONS.photovoltaik).toHaveLength(9);
    expect(FORM_QUESTIONS.waermepumpe).toHaveLength(8);
    expect(FORM_QUESTIONS.energieberatung).toHaveLength(6);
  });
});

describe('Mapping', () => {
  it.each(CATEGORIES)('%s maps contact, product and stable origin', (category) => {
    const payload = buildPayload(category, stored(category), 123);
    expect(payload.inquiry.product.id).toBe(PRODUCTS[category].id);
    expect(payload.inquiry.contact).toEqual({
      email: 'test@aroundhome.de',
      first_name: 'Max',
      last_name: 'Mustermann',
      zip_code: '90425',
      phone: '+491701234567',
      address: 'Teststraße 5',
      city: 'Nürnberg',
      country_code: 'DE',
    });
    expect(payload.inquiry.tracking.origin_url).toBe('https://grüncheck.de');
    // Aroundhome-Berater sollen keine Punycode-Domain sehen.
    expect(JSON.stringify(payload)).not.toContain('xn--');
    expect(payload.inquiry.note).toBe('Quelle: Direct\nTelefonische Vorqualifizierung: nein');
    expect(payload.inquiry).not.toHaveProperty('projekt_id');
    expect(payload.inquiry).not.toHaveProperty('texts');
    expect(payload.inquiry.contact).not.toHaveProperty('gender');
  });

  it.each([
    [{ utm_source: ' Instagram ' }, 'Meta'],
    [{ utm_source: 'tt' }, 'TikTok'],
    [{ utm_source: 'google', utm_medium: 'display' }, 'Display'],
    [{ wbraid: 'private-click-id' }, 'Google Ads'],
    [{ referrer: 'https://l.facebook.com/path?private=1' }, 'Meta'],
    [{ referrer: 'https://grüncheck.de/anfrage' }, 'Direct'],
    [{ referrer: 'https://facebook.com.example.org/private' }, 'Verweis'],
    [{ utm_source: 'private@example.org' }, 'Sonstige Kampagne'],
  ] as const)('sends a channel label for %o', (attribution, label) => {
    const lead = { ...stored('photovoltaik'), ...attribution, telefon_vorqualifiziert_am: '2026-11-30' };
    expect(buildPayload('photovoltaik', lead, 123).inquiry.note).toBe(
      `Quelle: ${label}\nTelefonische Vorqualifizierung: ja\nDatum des Anrufs: 30.11.2026`,
    );
  });

  it('omits empty street and city instead of sending blanks', () => {
    const payload = buildPayload(
      'photovoltaik',
      { ...stored('photovoltaik'), strasse: '', ort: ' ' },
      123,
      'de',
    );
    expect(payload.inquiry.contact).not.toHaveProperty('address');
    expect(payload.inquiry.contact).not.toHaveProperty('city');
    expect(payload.inquiry.contact.country_code).toBe('de');
  });

  it('maps solar answers by internal value and keeps internal-only questions out', () => {
    const body = form('photovoltaik');
    Object.assign(body, {
      roofType: 'walmdach',
      roofMaterial: 'ziegel-vermoertelt',
      roofDirection: 'sued',
      roofArea: '30-60',
      annualConsumption: '4001-6000',
      storage: 'beratung',
      electricCar: 'geplant',
      installationTime: '1-3-monate',
      ownHome: 'nein',
    });
    expect(mapped('photovoltaik', body).answers.questions).toEqual({
      feb36d3079b90135e9883ca82a146178: ['44a1f9c00841013ae83d1ab74394affc'],
      '684ecc50e72601356fdf3ca82a146178': ['4b3fb410896e013916c2621d2efa80e7'],
      d55f2da03491013572723ca82a146178: ['54815470d69501391031227839047262'],
      '52fc79f0abc401373c863ca82a128a24': ['880396b0abc401373c873ca82a128a24'],
      '3f6413e0b8af012d2fdf38ac6f7d89ab': ['7585a1700842013ae83e1ab74394affc'],
      '0b3655a072c201346c7344a8421949bc': ['3e83b73072c401346c7544a8421949bc'],
    });
  });

  it('sends "Weiß nicht genau" for an unknown roof area but never turns a range into a number', () => {
    const body = form('photovoltaik');
    body.roofArea = 'unsicher';
    expect(mapped('photovoltaik', body).answers.questions['3f4b73c0b8af012d2fdb38ac6f7d89ab']).toEqual([
      '3f5c0c50b8af012d2fde38ac6f7d89ab',
    ]);
    body.roofArea = 'ueber-60';
    expect(mapped('photovoltaik', body).answers.questions).not.toHaveProperty(
      '3f4b73c0b8af012d2fdb38ac6f7d89ab',
    );
  });

  it('adds the fixed future heat-pump answer and keeps the hot-water wish internal', () => {
    const result = mapped('waermepumpe');
    expect(result.answers.questions['b700de9006f9013567cb3ca82a146178']).toEqual([
      'e6cf7950b32c013598023ca82a146178',
    ]);
    expect(result.answers.questions).not.toHaveProperty('b77656d0b4e5013a79b326236c224e67');
    expect(Object.keys(result.answers.questions)).toHaveLength(8);
  });

  it('maps several internal answers onto one catalog answer where the catalog groups them', () => {
    const body = form('waermepumpe');
    body.houseType = 'reihenhaus';
    body.currentHeating = 'fernwaerme';
    const q = mapped('waermepumpe', body).answers.questions;
    expect(q['b812a300de7b013a3756020f478813a2']).toEqual(['13002830de7c013a375b020f478813a2']);
    expect(q['9dc541f006f9013567c93ca82a146178']).toEqual(['ac17cc2006f901354ef93ca82a128a24']);
  });

  it('energy consulting sends building, year and owner only', () => {
    expect(Object.keys(mapped('energieberatung').answers.questions).sort()).toEqual(
      [
        'ffae2720d3c6013c307e4ea32dcb0014',
        '89a369d0d3c7013caac90a9c77abc38f',
        '7bea55e091c2013c984d2eaa1b5f41a4',
      ].sort(),
    );
  });

  it('rejects unknown values, raw UUIDs as values and stale form versions', () => {
    const body = form('photovoltaik');
    body.roofType = 'reetdach';
    expect(() => mapped('photovoltaik', body)).toThrow('Ungültiger Formularwert.');
    body.roofType = '0b85f83079ba0135ce533ca82a128a24';
    expect(() => mapped('photovoltaik', body)).toThrow('Ungültiger Formularwert.');
    body.roofType = 'satteldach';
    body.installationTime = 'nur-info';
    expect(() => mapped('photovoltaik', body)).toThrow('Ungültiger Formularwert.');
    body.installationTime = 'sofort';
    body.formVersion = 'aroundhome-solar-2026-10-09-v2';
    expect(() => mapped('photovoltaik', body)).toThrow('Bitte laden Sie das Formular neu.');
  });

  it.each(['email', 'firstName', 'lastName', 'phone', 'plz'])('requires %s', (key) => {
    const body = form('photovoltaik');
    delete body[key];
    expect(validateAnfrage(body, Object.keys(COLUMNS.photovoltaik)).ok).toBe(false);
  });

  it('rejects free text, mismatched IDs and multiple answers in the outbound payload', () => {
    const payload = buildPayload('photovoltaik', stored('photovoltaik'), 123);
    expect(() =>
      validatePayload({ ...payload, inquiry: { ...payload.inquiry, texts: {} } } as never),
    ).toThrow();
    payload.inquiry.questions['feb36d3079b90135e9883ca82a146178'] = [
      '0b85f83079ba0135ce533ca82a128a24',
      '111516a079ba0135ce543ca82a128a24',
    ];
    expect(() => validatePayload(payload)).toThrow();
    payload.inquiry.questions['feb36d3079b90135e9883ca82a146178'] = [
      'e6cf7950b32c013598023ca82a146178',
    ];
    expect(() => validatePayload(payload)).toThrow();
  });

  it.each([
    ['0170 1234567', '+491701234567'],
    ['0049 1701234567', '+491701234567'],
    ['+49 (170) 1234567', '+491701234567'],
    ['1701234567', '+491701234567'],
  ])('normalizes %s', (raw, expected) => expect(normalizePhone(raw)).toBe(expected));
  it('rejects invalid phone', () => expect(() => normalizePhone('call me')).toThrow());
});

describe('Consent and eligibility', () => {
  it('stores an internal lead without Aroundhome consent', () => {
    const body = form('photovoltaik');
    body.aroundhomeConsentAccepted = false;
    body.aroundhomeConsentVersion = null;
    expect(integrationColumns(mapped('photovoltaik', body))).toMatchObject({
      recipient: 'internal',
      aroundhome_status: null,
      aroundhome_consent_at: null,
      aroundhome_consent_text: null,
    });
  });
  it('queues a consented lead as pending', () => {
    expect(integrationColumns(mapped('photovoltaik'))).toMatchObject({
      recipient: 'aroundhome',
      aroundhome_status: 'pending',
      form_version: FORM_VERSION,
    });
  });
  it('rejects wrong consent version and non-boolean consent', () => {
    const body = form('photovoltaik');
    body.aroundhomeConsentVersion = 'old';
    expect(() => mapped('photovoltaik', body)).toThrow();
    body.aroundhomeConsentVersion = CONSENT_VERSION;
    body.aroundhomeConsentAccepted = 'true';
    expect(() => mapped('photovoltaik', body)).toThrow();
  });
  it('allows exactly 14 days but no future/expired lead', () => {
    const now = Date.now(),
      lead = stored('photovoltaik');
    lead.created_at = new Date(now - 14 * 86400000).toISOString();
    lead.aroundhome_consent_at = lead.created_at;
    expect(eligible(lead, now)).toBe(true);
    expect(eligible(lead, now + 1)).toBe(false);
    lead.created_at = new Date(now + 1000).toISOString();
    expect(eligible(lead, now)).toBe(false);
  });
  it.each([
    { aroundhome_consent: false },
    { aroundhome_revoked_at: new Date().toISOString() },
    { recipient: 'other' },
    { status: 'vermittelt' },
    { aroundhome_uuid: 'a'.repeat(32) },
    { aroundhome_attempts: 3 },
    { aroundhome_consent_version: 'old' },
    { aroundhome_consent_text: 'edited' },
    { form_version: 'old' },
  ])('blocks ineligible lead %j', (change) =>
    expect(eligible({ ...stored('photovoltaik'), ...change })).toBe(false),
  );
});
