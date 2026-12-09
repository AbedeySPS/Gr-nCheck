import { describe, it, expect } from 'vitest';
import { buildNote, germanDate, leadSource } from '../src/lib/aroundhome/note';
import { buildPayload } from '../src/lib/aroundhome/mapping';
import { stored } from './fixtures';

describe('Aroundhome note source', () => {
  it.each([
    [{}, 'Direct'],
    [{ utm_source: 'facebook', utm_medium: 'paid_social' }, 'Meta'],
    [{ utm_source: 'Instagram' }, 'Meta'],
    [{ utm_source: 'meta' }, 'Meta'],
    [{ utm_source: 'tiktok' }, 'TikTok'],
    [{ utm_source: 'gdn', utm_medium: 'display' }, 'Display'],
    [{ gclid: 'abc' }, 'Google Ads'],
    [{ utm_source: 'google', utm_medium: 'cpc' }, 'Google Ads'],
    [{ utm_source: 'newsletter' }, 'Newsletter'],
    [{ referrer: 'https://www.google.de/' }, 'SEO'],
    [{ referrer: 'https://l.facebook.com/l.php' }, 'Meta'],
    [{ referrer: 'https://www.tiktok.com/@x' }, 'TikTok'],
    [{ referrer: 'https://example.org/blog' }, 'Verweis'],
    [{ referrer: 'not a url', utm_source: '  ' }, 'Unbekannt'],
  ])('%j → %s', (attribution, expected) => {
    expect(leadSource(attribution)).toBe(expected);
  });
});

describe('Aroundhome note text', () => {
  it('defaults to no phone pre-qualification', () => {
    expect(buildNote({})).toBe('Quelle: Direct\nTelefonische Vorqualifizierung: nein');
  });

  it('adds the call date as dd.mm.yyyy in German time when pre-qualified', () => {
    // 23:30 UTC on 6 Dec is already 7 Dec in Berlin.
    const call = new Date('2026-12-06T23:30:00Z');
    expect(germanDate(call)).toBe('07.12.2026');
    expect(buildNote({ utm_source: 'tiktok' }, call)).toBe(
      'Quelle: TikTok\nTelefonische Vorqualifizierung: ja\nDatum des Anrufs: 07.12.2026',
    );
  });

  it('is sent in every payload, from the stored attribution columns', () => {
    expect(buildPayload('photovoltaik', stored('photovoltaik'), 123).inquiry.note).toBe(
      'Quelle: Direct\nTelefonische Vorqualifizierung: nein',
    );
    const lead = { ...stored('waermepumpe'), utm_source: 'facebook', utm_medium: 'cpc' };
    expect(buildPayload('waermepumpe', lead, 123).inquiry.note).toBe(
      'Quelle: Meta\nTelefonische Vorqualifizierung: nein',
    );
  });
});
