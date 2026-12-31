// @vitest-environment happy-dom
import { beforeEach, describe, expect, it } from 'vitest';
import { CONSENT_VERSION, hasPosthogConsent, needsNewConsent } from '../src/lib/analytics';
import { bereinige, maskiere, maskiereAttribut, ohneAdresszusatz } from '../src/lib/posthog';

const speichere = (analytics: boolean, version?: number) =>
  localStorage.setItem(
    'gruencheck_cookie_consent',
    JSON.stringify({ state: 'custom', prefs: { necessary: true, analytics, marketing: false }, version }),
  );

describe('Einwilligung für PostHog', () => {
  beforeEach(() => localStorage.clear());

  it('ist ohne Entscheidung nicht erteilt', () => {
    expect(hasPosthogConsent()).toBe(false);
    expect(needsNewConsent()).toBe(false);
  });

  it('gilt nicht für Zustimmungen aus der Zeit vor PostHog, der Banner fragt neu', () => {
    speichere(true);
    expect(hasPosthogConsent()).toBe(false);
    expect(needsNewConsent()).toBe(true);
  });

  it('gilt für Zustimmungen zum aktuellen Text', () => {
    speichere(true, CONSENT_VERSION);
    expect(hasPosthogConsent()).toBe(true);
    expect(needsNewConsent()).toBe(false);
  });

  it('fragt nach einer Ablehnung nicht erneut', () => {
    speichere(false);
    expect(hasPosthogConsent()).toBe(false);
    expect(needsNewConsent()).toBe(false);
  });

  it('bleibt bei beschädigtem Speicher aus', () => {
    localStorage.setItem('gruencheck_cookie_consent', '{kaputt');
    expect(hasPosthogConsent()).toBe(false);
  });
});

describe('Maskierung in Aufzeichnungen', () => {
  it('macht Texte in Eingabebereichen unkenntlich, Überschriften nicht', () => {
    document.body.innerHTML = '<div data-eingaben><h2>Ihre Postleitzahl</h2><p>90425 Nürnberg</p></div>';
    expect(maskiere('90425 Nürnberg', document.querySelector('p'))).toBe('***** ********');
    expect(maskiere('Ihre Postleitzahl', document.querySelector('h2'))).toBe('Ihre Postleitzahl');
    expect(maskiere('ohne Element')).toBe('**** *******');
  });

  it('entfernt Klick-IDs aus allen Angaben eines Ereignisses', () => {
    const zeit = new Date(0);
    expect(
      bereinige({ zeit, properties: { $referrer: 'https://x.de/?gbraid=abc', karte: { 'https://x.de/?gclid=abc': [1] } } }),
    ).toEqual({ zeit, properties: { $referrer: 'https://x.de/?gbraid=*', karte: { 'https://x.de/?gclid=*': [1] } } });
  });

  it('entfernt Klick-IDs aus Links', () => {
    expect(maskiereAttribut('href', 'https://x.de/?gclid=abc&utm_source=google#k')).toBe(
      'https://x.de/?gclid=*&utm_source=google#k',
    );
  });
});

describe('Heatmap', () => {
  it('zählt Besucher mit Anzeigen-Zusatz oder Sprungmarke zur selben Seite', () => {
    expect(
      ohneAdresszusatz({
        'https://x.de/kosten': [1],
        'https://x.de/kosten?gclid=abc&utm_source=google': [2, 3],
        'https://x.de/kosten#fragen': [4],
        'https://x.de/': [5],
      }),
    ).toEqual({ 'https://x.de/kosten': [1, 2, 3, 4], 'https://x.de/': [5] });
  });
});
