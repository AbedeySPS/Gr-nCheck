import {
  FORM_VERSION,
  CONSENT_VERSION,
  CONSENT_TEXT,
  type Category,
} from '../src/lib/aroundhome/shared';
import { FORM_QUESTIONS } from '../src/lib/aroundhome/questions';
import { COLUMNS } from '../src/lib/aroundhome/fields';
import { validateAnfrage } from '../src/lib/anfrage-validation';
import {
  validateIntegration,
  integrationColumns,
  type StoredLead,
} from '../src/lib/aroundhome/mapping';
export const ID = '11111111-1111-4111-8111-111111111111';
export const TOKEN = '22222222-2222-4222-8222-222222222222';
export function form(category: Category): Record<string, unknown> {
  const values: Record<string, unknown> = {
    referenceNumber: 'GC-TEST',
    plz: '90425',
    salutation: 'Herr',
    firstName: 'Max',
    lastName: 'Mustermann',
    email: 'test@aroundhome.de',
    phone: '01701234567',
    street: 'Teststraße 5',
    city: 'Nürnberg',
    privacyAccepted: true,
    formVersion: FORM_VERSION,
    submissionKey: ID,
    aroundhomeConsentAccepted: true,
    aroundhomeConsentVersion: CONSENT_VERSION,
  };
  // Erste Antwort jeder Frage.
  for (const q of FORM_QUESTIONS[category]) values[q.field] = q.choices[0].value;
  return values;
}
export function stored(category: Category): StoredLead {
  const body = form(category),
    v = validateAnfrage(body, Object.keys(COLUMNS[category]));
  if (!v.ok) throw new Error('Invalid fixture');
  const integration = validateIntegration(body, category, v.daten);
  return {
    ...integrationColumns(integration),
    id: ID,
    created_at: new Date(Date.now() - 1000).toISOString(),
    status: 'neu',
    recipient: 'aroundhome',
    form_version: FORM_VERSION,
    aroundhome_consent: true,
    aroundhome_consent_at: new Date().toISOString(),
    aroundhome_consent_text: CONSENT_TEXT,
    aroundhome_consent_version: CONSENT_VERSION,
    aroundhome_revoked_at: null,
    aroundhome_status: 'pending',
    aroundhome_uuid: null,
    aroundhome_attempts: 0,
    aroundhome_answers: integration.answers,
    email: 'test@aroundhome.de',
    vorname: 'Max',
    nachname: 'Mustermann',
    plz: '90425',
    telefon: '01701234567',
    strasse: 'Teststraße 5',
    ort: 'Nürnberg',
  };
}
