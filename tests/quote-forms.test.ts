// @vitest-environment happy-dom
import { beforeEach, afterEach, describe, it, expect, vi } from 'vitest';
import { act, createElement, type ComponentType } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import SolarQuoteForm from '../src/components/react/SolarQuoteForm';
import HeatPumpQuoteForm from '../src/components/react/HeatPumpQuoteForm';
import EnergyConsultingQuoteForm from '../src/components/react/EnergyConsultingQuoteForm';
import { FORM_VERSION, CONSENT_VERSION, type Category } from '../src/lib/aroundhome/shared';
import { FORM_QUESTIONS } from '../src/lib/aroundhome/questions';
import { validateAnfrage } from '../src/lib/anfrage-validation';
import { validateIntegration } from '../src/lib/aroundhome/mapping';
import { COLUMNS } from '../src/lib/aroundhome/fields';

vi.mock('../src/lib/analytics', () => ({
  trackAnfrageStart: vi.fn(),
  trackAnfrageStep: vi.fn(),
  trackAnfrageSubmit: vi.fn(),
  getConsentPrefs: () => ({ analytics: false, marketing: false }),
}));
vi.mock('../src/lib/attribution', () => ({ getAttribution: () => ({}) }));

const FORMS: [Category, ComponentType<Record<string, unknown>>, Record<string, unknown>, string][] = [
  ['photovoltaik', SolarQuoteForm, { initialScreen: 'form' }, '/api/anfrage-solar'],
  ['waermepumpe', HeatPumpQuoteForm, {}, '/api/anfrage-waermepumpe'],
  ['energieberatung', EnergyConsultingQuoteForm, {}, '/api/anfrage-energieberatung'],
];

let root: Root;
let host: HTMLDivElement;
const fetcher = vi.fn<typeof fetch>();

async function mount(Form: ComponentType<Record<string, unknown>>, props: Record<string, unknown>) {
  host = document.createElement('div');
  document.body.append(host);
  root = createRoot(host);
  await act(async () => root.render(createElement(Form, props)));
}
beforeEach(() => {
  vi.clearAllMocks();
  Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
  vi.stubGlobal('fetch', fetcher);
  fetcher.mockResolvedValue(new Response(JSON.stringify({ ok: true }), { status: 200 }));
});
afterEach(async () => {
  await act(async () => root.unmount());
  host.remove();
  vi.unstubAllGlobals();
});

const heading = () => host.querySelector('h2')?.textContent?.trim();
function button(text: string, exact = false): HTMLButtonElement {
  const found = [...host.querySelectorAll('button')].find((b) => {
    const content = b.textContent?.trim() ?? '';
    return exact ? content === text : content.includes(text);
  });
  if (!found) throw new Error(`Missing button "${text}"`);
  return found;
}
async function click(node: HTMLElement) {
  await act(async () => node.click());
}
/** Optionskarten springen nach 150 ms zum nächsten Schritt. */
async function settle() {
  await act(async () => new Promise((resolve) => setTimeout(resolve, 200)));
}
async function fill(id: string, value: string) {
  const input = host.querySelector<HTMLInputElement>(`#${id}`);
  if (!input) throw new Error(`Missing input ${id}`);
  await act(async () => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(input, value);
    input.dispatchEvent(new Event('input', { bubbles: true }));
  });
}
async function answerAll(category: Category, pick: (i: number) => number = () => 0) {
  const asked: string[] = [];
  for (const [i, q] of FORM_QUESTIONS[category].entries()) {
    asked.push(heading()!);
    await click(button(q.choices[pick(i) % q.choices.length].label, true));
    await settle();
  }
  return asked;
}
async function contacts(phone = '0170 1234567') {
  await fill('plz', '01067');
  await click(button('Weiter'));
  await click(button('Frau'));
  await fill('firstName', 'Erika');
  await fill('lastName', 'Musterfrau');
  await fill('email', 'erika@example.test');
  await click(button('Weiter'));
  await fill('phone', phone);
  await click(button('Weiter'));
  await fill('street', 'Teststraße 5');
  await fill('city', 'Dresden');
  await click(host.querySelector<HTMLInputElement>('input[aria-label="Datenschutzerklärung akzeptieren"]')!);
}
const consentBox = () =>
  [...host.querySelectorAll<HTMLInputElement>('input[type="checkbox"]')].find(
    (box) => box.getAttribute('aria-label') === null,
  )!;
const submit = () => click(button('Kostenlose Angebote erhalten'));
function sentBody(call = 0): Record<string, unknown> {
  return JSON.parse(String(fetcher.mock.calls[call][1]!.body));
}

describe.each(FORMS)('%s form', (category, Form, props, endpoint) => {
  it('asks exactly the short question list and sends a payload the server accepts', async () => {
    await mount(Form, props);
    const asked = await answerAll(category, (i) => i + 1);
    expect(asked).toEqual(FORM_QUESTIONS[category].map((q) => q.question));
    await contacts();
    expect(consentBox().checked).toBe(false);
    await submit();

    expect(fetcher).toHaveBeenCalledTimes(1);
    expect(fetcher.mock.calls[0][0]).toBe(endpoint);
    const body = sentBody();
    expect(body).toMatchObject({
      formVersion: FORM_VERSION,
      aroundhomeConsentAccepted: false,
      aroundhomeConsentVersion: null,
      plz: '01067',
    });
    expect(body).not.toHaveProperty('aroundhomeAnswers');
    const validation = validateAnfrage(body, Object.keys(COLUMNS[category]));
    expect(validation.ok).toBe(true);
    if (!validation.ok) return;
    const integration = validateIntegration(body, category, validation.daten);
    expect(integration.consent).toBe(false);
    expect(Object.keys(integration.answers.questions).length).toBeGreaterThan(0);
    expect(heading()).toBe('Vielen Dank für Ihre Anfrage!');
  });
});

describe('shared submit behaviour (solar form)', () => {
  it('sends the explicit Aroundhome consent with its version', async () => {
    await mount(SolarQuoteForm, { initialScreen: 'form' });
    await answerAll('photovoltaik');
    await contacts();
    await click(consentBox());
    await submit();
    expect(sentBody()).toMatchObject({
      aroundhomeConsentAccepted: true,
      aroundhomeConsentVersion: CONSENT_VERSION,
    });
  });

  it('rejects a phone number the server would reject', async () => {
    await mount(SolarQuoteForm, { initialScreen: 'form' });
    await answerAll('photovoltaik');
    await fill('plz', '90402');
    await click(button('Weiter'));
    await click(button('Herr'));
    await fill('firstName', 'Max');
    await fill('lastName', 'Mustermann');
    await fill('email', 'max@example.test');
    await click(button('Weiter'));
    await fill('phone', 'ruf mich an');
    await click(button('Weiter'));
    expect(host.textContent).toContain('Bitte geben Sie eine gültige Telefonnummer ein.');
    expect(host.querySelector('#street')).toBeNull();
  });

  it('shows the server message and retries with the same submission key', async () => {
    fetcher.mockResolvedValueOnce(
      new Response(JSON.stringify({ error: 'Bitte laden Sie das Formular neu.' }), { status: 400 }),
    );
    await mount(SolarQuoteForm, { initialScreen: 'form' });
    await answerAll('photovoltaik');
    await contacts();
    await submit();
    expect(host.textContent).toContain('Bitte laden Sie das Formular neu.');
    await click(button('Erneut senden'));
    expect(fetcher).toHaveBeenCalledTimes(2);
    expect(sentBody(1).submissionKey).toBe(sentBody(0).submissionKey);
    expect(sentBody(0).submissionKey).toMatch(/^[0-9a-f-]{36}$/);
    expect(heading()).toBe('Vielen Dank für Ihre Anfrage!');
  });

  it('a double click sends only one request', async () => {
    let release!: (r: Response) => void;
    fetcher.mockReturnValueOnce(new Promise<Response>((resolve) => (release = resolve)));
    await mount(SolarQuoteForm, { initialScreen: 'form' });
    await answerAll('photovoltaik');
    await contacts();
    const send = button('Kostenlose Angebote erhalten');
    await act(async () => {
      send.click();
      send.click();
    });
    expect(fetcher).toHaveBeenCalledTimes(1);
    await act(async () => release(new Response(JSON.stringify({ ok: true }), { status: 200 })));
  });
});
