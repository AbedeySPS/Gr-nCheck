import { COLUMNS } from './fields';
import { createHash } from 'node:crypto';
import type { APIRoute } from 'astro';
import { validateAnfrage, extractTrackingMeta, json } from '../anfrage-validation';
import { anfrageSpeichern } from '../anfrage-speichern';
import { LEAD_WERTE } from '../constants';
import { generateClientId, sendGenerateLead } from '../ga4-measurement-protocol';
import { validateIntegration, integrationColumns } from './mapping';
import { PRODUCTS, type Category } from './shared';
import { dispatchLead } from './dispatch';
import { deliveryStore } from './store';
import { serverConfig } from './server-config';
function canonical(value: unknown): string {
  if (Array.isArray(value)) return '[' + value.map(canonical).join(',') + ']';
  if (value && typeof value === 'object')
    return (
      '{' +
      Object.entries(value)
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([k, v]) => JSON.stringify(k) + ':' + canonical(v))
        .join(',') +
      '}'
    );
  return JSON.stringify(value);
}
export function submissionHash(value: unknown): string {
  return createHash('sha256').update(canonical(value)).digest('hex');
}
async function bodyJson(request: Request): Promise<unknown> {
  if (!request.headers.get('content-type')?.toLowerCase().startsWith('application/json'))
    throw new Error('invalid_json');
  const reader = request.body?.getReader();
  if (!reader) throw new Error('invalid_json');
  let text = '',
    size = 0;
  const decoder = new TextDecoder();
  while (true) {
    const part = await reader.read();
    if (part.done) break;
    size += part.value.length;
    if (size > 32768) {
      await reader.cancel();
      throw new Error('body_too_large');
    }
    text += decoder.decode(part.value, { stream: true });
  }
  return JSON.parse(text + decoder.decode());
}
export function leadRoute(category: Category): APIRoute {
  return async ({ request }) => {
    let body: unknown;
    try {
      body = await bodyJson(request);
    } catch {
      return json({ error: 'Ungültiges JSON oder Anfrage zu groß.' }, 400);
    }
    const validated = validateAnfrage(body, Object.keys(COLUMNS[category]));
    if (!validated.ok) return json({ error: 'Ungültige Eingabe.', details: validated.fehler }, 400);
    const raw = body as Record<string, unknown>;
    let integration;
    try {
      integration = validateIntegration(raw, category, validated.daten);
    } catch (error) {
      return json(
        { error: error instanceof Error ? error.message : 'Ungültige Eingabe.' },
        400,
      );
    }
    const { kategorie, ...contact } = validated.daten;
    const meta = extractTrackingMeta(body);
    const gaClientId =
      meta.attribution.ga_client_id ?? (meta.consent.analytics ? generateClientId() : undefined);
    const receivedAt = new Date();
    const row = {
      created_at: receivedAt.toISOString(),
      referenz_nummer: contact.referenceNumber,
      ...Object.fromEntries(
        Object.entries(COLUMNS[category]).map(([key, column]) => [column, kategorie[key]]),
      ),
      plz: contact.plz,
      anrede: contact.salutation,
      vorname: contact.firstName,
      nachname: contact.lastName,
      email: contact.email,
      telefon: contact.phone,
      strasse: contact.street,
      ort: contact.city,
      datenschutz_akzeptiert: contact.privacyAccepted,
      ...integrationColumns(integration, receivedAt),
      submission_hash: submissionHash({
        lead: validated.daten,
        answers: integration.answers,
        consent: integration.consent,
        version: raw.aroundhomeConsentVersion ?? null,
      }),
    };
    const saved = await anfrageSpeichern(PRODUCTS[category].table, row, {
      ...meta.attribution,
      ga_client_id: gaClientId,
    });
    if (!saved.ok || !saved.id)
      return json(
        {
          error: saved.konflikt
            ? 'Diese Anfrage wurde bereits mit anderen Angaben abgesendet. Bitte laden Sie das Formular neu.'
            : 'Datenbankfehler.',
        },
        saved.konflikt ? 409 : 500,
      );
    if (saved.neu)
      await sendGenerateLead({
        kategorie: category,
        referenz: contact.referenceNumber,
        wert: LEAD_WERTE[category],
        gaClientId,
        gaSessionId: meta.gaSessionId,
        analyticsConsent: meta.consent.analytics,
        marketingConsent: meta.consent.marketing,
      });
    // A saved lead remains a successful internal submission regardless of partner delivery.
    if (integration.consent) {
      try {
        await dispatchLead(category, saved.id, { store: deliveryStore, config: serverConfig() });
      } catch {
        console.error(
          JSON.stringify({ event: 'aroundhome_dispatch_failed', category, leadId: saved.id }),
        );
      }
    }
    return json({ ok: true }, 200);
  };
}
