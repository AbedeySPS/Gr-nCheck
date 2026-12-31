import type { AnfrageKategorie } from './analytics';
import { ANFRAGE_HREFS } from './constants';

export interface Quelle {
  name: string;
  /** Was aus dieser Quelle stammt */
  fuer: string;
  href: string;
}

export interface Link {
  href: string;
  titel: string;
  text: string;
}

export interface Karte {
  titel: string;
  text: string;
  /** Große Zahl über dem Titel */
  wert?: string;
  /** Startwerte der Zahl, siehe src/scripts/pv-animationen.ts */
  von?: string;
  /** Rundung unterwegs, Standard 100 */
  schritt?: number;
  /** Wird beim Erscheinen kurz größer statt hochzuzählen */
  springt?: boolean;
  /** Kleine Zeile am Ende der Karte: „Passt gut für …“ */
  passt?: string;
}

export interface Punkt {
  titel: string;
  text: string;
}

/** Datum der letzten inhaltlichen Prüfung. Nur zusammen mit den Texten ändern. */
export const GEPRUEFT = { iso: '2026-12-30', text: '30. Dezember 2026', kurz: '30.12.2026' } as const;

export const BEREICHE: Record<
  AnfrageKategorie,
  { label: string; href: string; anfrage: string; button: string; fragen: string; fragenText: string }
> = {
  photovoltaik: {
    label: 'Photovoltaik',
    href: '/photovoltaik',
    anfrage: ANFRAGE_HREFS.photovoltaik,
    button: 'Kosten für mein Dach erfahren',
    fragen: 'Fachbetrieb fragen',
    fragenText: 'Fachbetriebe aus Ihrer Region sagen Ihnen, was auf Ihrem Dach möglich ist.',
  },
  waermepumpe: {
    label: 'Wärmepumpe',
    href: '/waermepumpe',
    anfrage: ANFRAGE_HREFS.waermepumpe,
    button: 'Kosten für mein Haus erfahren',
    fragen: 'Fachbetrieb fragen',
    fragenText: 'Fachbetriebe aus Ihrer Region sagen Ihnen, welche Wärmepumpe zu Ihrem Haus passt.',
  },
  energieberatung: {
    label: 'Energieberatung',
    href: '/energieberatung',
    anfrage: ANFRAGE_HREFS.energieberatung,
    button: 'Energieberater finden',
    fragen: 'Berater fragen',
    fragenText: 'Energieberater aus Ihrer Region sagen Ihnen, was sich bei Ihrem Haus anbietet.',
  },
};

/** Zahl und Einheit bleiben in einer Zeile: „28.000 €“, „30 %“, „3,5 kWh“ */
export const nb = (text: string): string =>
  text.replace(/(\d) (€|%|°C|kWh|kWp|kW|kg|m²|m\b|cm|Cent|Euro|Jahre|Jahren|Grad|dB|Watt|Volt)/g, '$1\u00A0$2').replace(/E-Auto/g, 'E\u2011Auto');
