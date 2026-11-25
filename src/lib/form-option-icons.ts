// Icons für die Antwortkarten der drei Anfrageformulare.
//
// Original-SVGs aus den GrünCheck-Icon-Sets v2 (09.10.2026) unter public/icons/.
// Zuordnung über die internen Antwortwerte aus aroundhome/questions.ts, nicht
// über Labels – so überstehen die Icons Textänderungen. Antworten ohne
// passendes Motiv bleiben bewusst ohne Icon.

import type { Category } from './aroundhome/shared';

const ICONS: Record<Category, Record<string, Record<string, string>>> = {
  photovoltaik: {
    roofType: {
      satteldach: 'dach-satteldach',
      flachdach: 'dach-flachdach',
      pultdach: 'dach-pultdach',
      walmdach: 'dach-walmdach',
      sonstiges: 'antwort-unklar',
    },
    roofMaterial: {
      ziegel: 'deckung-ziegel',
      'ziegel-vermoertelt': 'deckung-ziegel',
      bitumen: 'deckung-bitumen',
      blech: 'deckung-blech',
      asbest: 'deckung-faserzement',
      sonstiges: 'antwort-unklar',
    },
    annualConsumption: {
      'bis-3000': 'strom-bis-3000',
      '3001-4000': 'strom-3001-bis-4000',
      '4001-6000': 'strom-4001-bis-6000',
      'ueber-6000': 'strom-ueber-6000',
    },
    storage: {
      ja: 'antwort-ja',
      nein: 'antwort-nein',
      beratung: 'antwort-unklar',
    },
    installationTime: {
      sofort: 'zeit-sofort',
      '1-3-monate': 'zeit-1-bis-3-monate',
      '4-6-monate': 'zeit-4-bis-6-monate',
      'ueber-6-monate': 'zeit-ueber-6-monate',
    },
    ownHome: {
      ja: 'antwort-ja',
      nein: 'antwort-nein',
    },
  },
  waermepumpe: {
    currentHeating: {
      gas: 'erdgas',
      oel: 'heizoel',
      strom: 'strom',
      sonstiges: 'antwort-unklar',
    },
    houseType: {
      einfamilienhaus: 'haus-einfamilien',
      doppelhaus: 'haus-doppel-reihenhaus',
      reihenhaus: 'haus-doppel-reihenhaus',
      mehrfamilienhaus: 'haus-mehrfamilien',
    },
    buildingYear: {
      'vor-1978': 'baujahr-aelter',
      '1978-1994': 'baujahr-aelter',
      '1995-2001': 'baujahr-mittel',
      '2002-2024': 'baujahr-neuer',
      neubau: 'neubau-im-bau',
    },
    heatedArea: {
      'bis-100': 'heizflaeche-bis-100',
      '101-140': 'heizflaeche-101-bis-140',
      '141-180': 'heizflaeche-141-bis-180',
      '181-250': 'heizflaeche-181-bis-250',
      '251-400': 'heizflaeche-251-bis-400',
      'ueber-400': 'heizflaeche-ueber-400',
    },
    hotWater: {
      ja: 'antwort-ja',
      nein: 'antwort-nein',
    },
    heatingSystem: {
      heizkoerper: 'abgabe-heizkoerper',
      fussbodenheizung: 'abgabe-fussbodenheizung',
      beides: 'abgabe-heizkoerper-fussbodenheizung',
    },
    installationTime: {
      sofort: 'zeit-sofort',
      '1-3-monate': 'zeit-1-bis-3-monate',
      '4-6-monate': 'zeit-4-bis-6-monate',
      '7-12-monate': 'zeit-7-bis-12-monate',
      'ueber-12-monate': 'zeit-ueber-12-monate',
    },
    ownHome: {
      ja: 'antwort-ja',
      nein: 'antwort-nein',
    },
  },
  energieberatung: {
    buildingType: {
      einfamilienhaus: 'haus-einfamilien',
      mehrfamilienhaus: 'haus-mehrfamilien',
      gewerbeobjekt: 'gebaeude-firma',
    },
    buildingYear: {
      'vor-1995': 'baujahr-aelter',
      '1995-2013': 'baujahr-mittel',
      'nach-2014': 'baujahr-neuer',
    },
    subsidyConsulting: {
      ja: 'antwort-ja',
      nein: 'antwort-nein',
    },
    ownHome: {
      ja: 'antwort-ja',
      nein: 'antwort-nein',
    },
  },
};

/** Ordnername unter public/icons/ je Kategorie. */
const FOLDER: Record<Category, string> = {
  photovoltaik: 'solar',
  waermepumpe: 'waermepumpe',
  energieberatung: 'energieberatung',
};

export function optionIcon(
  category: Category,
  field: string,
  value: string,
): string | undefined {
  const motif = ICONS[category][field]?.[value];
  return motif ? `/icons/${FOLDER[category]}/icon-v2-${motif}.svg` : undefined;
}
