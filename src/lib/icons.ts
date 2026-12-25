// Linien-Icons im Stil des v12-Designs (24er-Raster, 2px Strich, runde Enden).
// Als SVG-Innenleben hinterlegt, damit .astro (set:html) und React
// (dangerouslySetInnerHTML) dieselben Formen nutzen. Inhalt ist statisch.

export const ICONS = {
  /** Drei Solarmodule hintereinander mit Stromspeicher */
  solar:
    '<path stroke-width="1.4" d="M8 0.8L15.2 2.8L15.2 10.55M14.5 16.61L13.4 16.3M8 3.44L8 0.8M4.8 4L12 6L12 20L10.2 19.5M4.8 6.64L4.8 4M1.6 7.2L8.8 9.2L8.8 23.2L1.6 21.2L1.6 7.2"/><path stroke-width=".85" d="M11.6 1.8L11.6 4.44M13.4 6.97L15.2 7.47M13.4 11.63L14.5 11.94M8.4 5L8.4 7.64M10.2 10.17L12 10.67M10.2 14.83L12 15.33M5.2 8.2L5.2 22.2M1.6 11.87L8.8 13.87M1.6 16.53L8.8 18.53"/><rect stroke-width="1.4" x="15.5" y="11.5" width="7" height="11.5" rx="1.2"/><path stroke-width="1.4" d="M18 10.2h2"/><path fill="#fa8a23" stroke="#fa8a23" stroke-width=".5" d="M19.6 13.85L17.3 17.85H19L18.4 20.65L20.7 16.65H19Z"/>',
  /** Wärmepumpe (Außengerät mit Ventilator) */
  heatpump:
    '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9.5" cy="12" r="4"/><path d="M9.5 12V8.5M9.5 12l3 1.7M9.5 12l-3 1.7"/><path d="M16.5 9H19M16.5 12H19M16.5 15H19"/><path d="M6 19v1.5M18 19v1.5"/>',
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
  /** Formular mit Haken und Zeilen */
  form:
    '<rect x="4.5" y="4" width="15" height="17.5" rx="2.5"/><path d="M9 2.5h6v3H9z"/><path d="m7.8 11 1.2 1.2 2-2.2M13.5 11h3M7.8 16.5 9 17.7l2-2.2M13.5 16.5h3"/>',
  /** Brief mit Fahrtlinien (wird verschickt) */
  send:
    '<rect x="8" y="5.5" width="14.5" height="13" rx="2"/><path d="m8.6 7 6.65 5.5L21.9 7"/><path d="M2.5 8.5H5M1 12h4M2.5 15.5H5"/>',
  /** Handwerker mit Schutzhelm */
  craftsman:
    '<path d="M6.5 8.5a5.5 5.5 0 0 1 11 0"/><path d="M4.8 8.5h14.4M10.3 3.3v2.7M13.7 3.3v2.7"/><path d="M7.8 8.5v1.7a4.2 4.2 0 0 0 8.4 0V8.5"/><path d="M4 21.5v-1a4.5 4.5 0 0 1 4.5-4.5h7a4.5 4.5 0 0 1 4.5 4.5v1"/><path d="M9 16v5.5M15 16v5.5M9 19h6"/>',
} as const;

export type IconName = keyof typeof ICONS;

/** Kategorie-ID der Anfrage-Strecke → Icon */
export const CATEGORY_ICONS = {
  photovoltaik: 'solar',
  waermepumpe: 'heatpump',
  energieberatung: 'consulting',
} as const satisfies Record<string, IconName>;
