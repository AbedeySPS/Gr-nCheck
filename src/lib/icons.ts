// Linien-Icons im Stil des v12-Designs (24er-Raster, 2px Strich, runde Enden).
// Als SVG-Innenleben hinterlegt, damit .astro (set:html) und React
// (dangerouslySetInnerHTML) dieselben Formen nutzen. Inhalt ist statisch.

export const ICONS = {
  /** Solarmodul mit Sonne */
  solar:
    '<circle cx="7.5" cy="5" r="1.8"/><path d="M7.5 1.2v.6M3.7 5h.6M10.7 5h.6M4.8 2.3l.4.4M10.2 2.3l-.4.4"/><path d="M6 10.5h14l-2 9H4z"/><path d="M5 15h14M10.7 10.5l-1.4 9M15.3 10.5l-1.4 9"/>',
  /** Wärmepumpe (Außengerät mit Ventilator) */
  heatpump:
    '<rect x="3" y="4" width="18" height="13.5" rx="2.5"/><circle cx="12" cy="10.75" r="4"/><path d="M12 8.75v4M10 10.75h4"/><path d="M7 17.5v2.5M17 17.5v2.5"/>',
  /** Haus mit Haken (Energieberatung) */
  consulting:
    '<path d="M3.5 11 12 4l8.5 7"/><path d="M5.5 9.5V20h13V9.5"/><path d="m9 14.5 2.2 2.2L15.5 12"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  lock: '<rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8.5 10.5V7.5a3.5 3.5 0 0 1 7 0v3"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  chart: '<path d="M4 4v16h16"/><path d="m7.5 15 3.5-4 3 2.5L19 8"/>',
  leaf: '<path d="M5 19c0-8 5-13.5 15-14.5C19.5 14 14 19 6 19.5"/><path d="M5 19 14 10"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  close: '<path d="M18 6 6 18M6 6l12 12"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3.5 6.5 8.5 6.5 8.5-6.5"/>',
} as const;

export type IconName = keyof typeof ICONS;

/** Kategorie-ID der Anfrage-Strecke → Icon */
export const CATEGORY_ICONS = {
  photovoltaik: 'solar',
  waermepumpe: 'heatpump',
  energieberatung: 'consulting',
} as const satisfies Record<string, IconName>;
