/**
 * PV-Ertragsrechner: Annahmen und Rechenweg.
 *
 * 1. Ertrag  = Anlagengröße × Ertrag je kWp in der Region × Faktor für Dach und Himmelsrichtung
 * 2. Nutzung = ein ganzes Jahr, Stunde für Stunde: Was erzeugt das Dach, was braucht das Haus?
 * 3. Euro    = selbst genutzter Strom × Strompreis, der Rest × Einspeisevergütung
 *
 * Der Jahresertrag kommt immer aus Schritt 1 und damit aus den Quellen. Schritt 2 verteilt ihn nur
 * auf die Stunden. Verbrauchsmuster und Wetter sind so eingestellt, dass die Ergebnisse zu den
 * Messungen und Simulationen der HTW Berlin passen (siehe tests/pv-ertrag.test.ts).
 */

export type Dachart = 'flachdach' | 'flach' | 'normal' | 'steil';
export type Richtung = 'sued' | 'suedost-suedwest' | 'ost' | 'west' | 'ost-west' | 'nord';
export type Ladetage = '1-2' | '3-4';

export interface PvEingaben {
  plz: string;
  haushaltKwh: number;
  dachart: Dachart;
  /** Beim Flachdach ohne Bedeutung, dort richtet man die Module selbst aus. */
  richtung: Richtung;
  eAuto: { kmProJahr: number; ladetage: Ladetage } | null;
  waermepumpe: boolean;
  speicher: boolean;
  /** Anlagengröße in kWp */
  kwp: number;
  /** Strompreis in € je kWh */
  strompreis: number;
}

export interface Posten {
  verbrauchKwh: number;
  solarKwh: number;
  ersparnis: number;
}

export interface PvErgebnis {
  ertragKwh: number;
  ertragJeKwp: number;
  speicherKwh: number;
  haushalt: Posten;
  eAuto: Posten | null;
  waermepumpe: Posten | null;
  /** Summe der gesparten Stromkosten, ohne Einspeisevergütung */
  ersparnis: number;
  verbrauchKwh: number;
  solarKwh: number;
  einspeisungKwh: number;
  verguetung: number;
}

// ── Annahmen ──────────────────────────────────────────────────────────────────

export const PV_ANNAHMEN = {
  /** Süddach mit guter Neigung, Durchschnitt Deutschland (Verbraucherzentrale, 16.11.2026) */
  ertragJeKwp: 1025,
  /** Haushaltsstrom, wie auf /photovoltaik/kosten (BDEW) */
  strompreis: 0.373,
  /** Wärmepumpenstrom: Mitte zwischen Wärmepumpentarif (27,3 Cent) und Haushaltsstrom */
  strompreisWaermepumpe: 0.3,
  /** Anlagen bis 20 kWp mit Start 2027 oder 2028, EU-Zustimmung offen */
  einspeiseverguetung: 0.07,
  /** Pauschale für ein Einfamilienhaus */
  waermepumpeKwh: 6000,
  /** Mitte zwischen Kleinwagen und Mittelklasse, mit Ladeverlusten (ADAC-Test, HTW Berlin) */
  eAutoKwhJe100Km: 20,
  kwp: 10,
  laufendeKosten: 300,
} as const;

/** Tag, an dem Preise und Quellen zuletzt geprüft wurden */
export const PV_STAND = '31.12.2026';

/** Ertrag gegenüber einem Süddach mit 35 Grad. Mittelwerte aus mehreren Quellen, gerundet. */
const DACH_FAKTOR: Record<Exclude<Dachart, 'flachdach'>, Record<Richtung, number>> = {
  flach: { sued: 0.95, 'suedost-suedwest': 0.92, ost: 0.85, west: 0.85, 'ost-west': 0.85, nord: 0.75 },
  normal: { sued: 1, 'suedost-suedwest': 0.95, ost: 0.8, west: 0.8, 'ost-west': 0.8, nord: 0.55 },
  steil: { sued: 0.98, 'suedost-suedwest': 0.9, ost: 0.73, west: 0.73, 'ost-west': 0.73, nord: 0.4 },
};

/** Flachdach: Module leicht aufgestellt, Mitte zwischen Süd (95 %) und Ost-West (85 %) */
const FLACHDACH_FAKTOR = 0.9;

const NEIGUNG: Record<Dachart, number> = { flachdach: 12, flach: 15, normal: 35, steil: 50 };

/** Abweichung von Süden in Grad, nach Westen positiv */
const AZIMUT: Record<Richtung, number[]> = {
  sued: [0],
  'suedost-suedwest': [-45, 45],
  ost: [-90],
  west: [90],
  'ost-west': [-90, 90],
  nord: [180],
};

export function dachFaktor(dachart: Dachart, richtung: Richtung): number {
  return dachart === 'flachdach' ? FLACHDACH_FAKTOR : DACH_FAKTOR[dachart][richtung];
}

// ── Region ────────────────────────────────────────────────────────────────────

/** kWh je kWp und Jahr, Süddach mit 35 Grad (co2online, 07.05.2026, auf Basis von PVGIS) */
const ERTRAG_LAND = {
  BW: 1123, BY: 1123, RP: 1100, SL: 1089, HE: 1079, ST: 1074, SN: 1067, BE: 1055,
  BB: 1052, TH: 1041, NW: 1035, MV: 1022, NI: 1017, HB: 991, HH: 985, SH: 983,
} as const;

type Land = keyof typeof ERTRAG_LAND;

const LAND_MITTEL =
  Object.values(ERTRAG_LAND).reduce((summe, wert) => summe + wert, 0) / Object.keys(ERTRAG_LAND).length;

/**
 * Bundesland nach den ersten zwei Ziffern der Postleitzahl. An Landesgrenzen ist das nicht immer
 * genau, die Nachbarwerte liegen aber dicht beieinander.
 */
const LEITREGIONEN: [von: number, bis: number, land: Land][] = [
  [1, 2, 'SN'], [3, 3, 'BB'], [4, 4, 'SN'], [6, 6, 'ST'], [7, 7, 'TH'], [8, 9, 'SN'],
  [10, 13, 'BE'], [14, 16, 'BB'], [17, 19, 'MV'], [20, 20, 'HH'], [21, 21, 'NI'], [22, 22, 'HH'],
  [23, 25, 'SH'], [26, 27, 'NI'], [28, 28, 'HB'], [29, 31, 'NI'], [32, 33, 'NW'], [34, 36, 'HE'],
  [37, 38, 'NI'], [39, 39, 'ST'], [40, 42, 'NW'], [44, 48, 'NW'], [49, 49, 'NI'], [50, 53, 'NW'],
  [54, 56, 'RP'], [57, 59, 'NW'], [60, 61, 'HE'], [63, 65, 'HE'], [66, 66, 'SL'], [67, 67, 'RP'],
  [68, 79, 'BW'], [80, 87, 'BY'], [88, 89, 'BW'], [90, 97, 'BY'], [98, 99, 'TH'],
];

function landAusPlz(plz: string): Land | null {
  if (!/^\d{5}$/.test(plz)) return null;
  const leitregion = Number(plz.slice(0, 2));
  return LEITREGIONEN.find(([von, bis]) => leitregion >= von && leitregion <= bis)?.[2] ?? null;
}

export const istPlz = (plz: string): boolean => landAusPlz(plz) !== null;

/** Bundesweiter Mittelwert, nach oben oder unten angepasst an das Bundesland */
export function ertragRegion(plz: string): number {
  const land = landAusPlz(plz);
  return PV_ANNAHMEN.ertragJeKwp * (land ? ERTRAG_LAND[land] / LAND_MITTEL : 1);
}

// ── Ein Jahr, Stunde für Stunde ───────────────────────────────────────────────

const TAGE = 365;
const MONATSTAGE = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
/** Sonneneinstrahlung auf den Boden je Monat in kWh/m², gerundet auf den Durchschnitt in Deutschland */
const STRAHLUNG_MONAT = [22, 40, 80, 125, 155, 165, 162, 138, 95, 55, 26, 17];
/** Anteil der Wärmepumpe am Heizstrom je Monat, Warmwasser läuft das ganze Jahr */
const HEIZANTEIL_MONAT = [0.2, 0.17, 0.135, 0.075, 0.025, 0, 0, 0, 0.015, 0.07, 0.13, 0.18];
const WARMWASSER_ANTEIL = 0.18;

const HAUSHALT_STUNDE = [
  2.4, 2.1, 2, 2, 2.1, 2.6, 4, 5, 4.8, 4.5, 4.4, 5, 5.6, 5, 4.4, 4.2, 4.5, 5.6, 6.6, 6.9, 6.2, 5.2, 4.1, 3.1,
];
const HAUSHALT_SUMME = HAUSHALT_STUNDE.reduce((a, b) => a + b, 0);

const monatVonTag = MONATSTAGE.flatMap((tage, monat) => Array<number>(tage).fill(monat));
const rad = (grad: number) => (grad * Math.PI) / 180;

/** Immer dieselbe Zahlenfolge, damit gleiche Eingaben das gleiche Ergebnis liefern */
function zufall(start: number): () => number {
  let s = start;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}

/** Verlauf der Erzeugung über 8.760 Stunden, Summe = 1 */
function erzeugungsProfil(neigung: number, azimute: number[]): Float64Array {
  const profil = new Float64Array(TAGE * 24);
  const wuerfel = zufall(4711);
  const breite = rad(51);
  const beta = rad(neigung);
  let summe = 0;

  for (let tag = 0; tag < TAGE; tag++) {
    const monat = monatVonTag[tag];
    const wetter = 0.25 + 1.5 * wuerfel();
    const deklination = rad(23.45 * Math.sin((2 * Math.PI * (284 + tag + 1)) / 365));
    const sonne = Array.from({ length: 24 }, (_, h) => {
      const winkel = rad(15 * (h + 0.5 - 12.75));
      return {
        winkel,
        hoehe:
          Math.sin(breite) * Math.sin(deklination) + Math.cos(breite) * Math.cos(deklination) * Math.cos(winkel),
      };
    });
    const hoehenSumme = sonne.reduce((a, s) => a + Math.max(0, s.hoehe), 0);
    const global = Math.min((STRAHLUNG_MONAT[monat] / MONATSTAGE[monat]) * wetter, 1.367 * hoehenSumme * 0.75);
    const klarheit = global / (1.367 * hoehenSumme);
    const diffusAnteil = Math.min(0.98, Math.max(0.2, 1.2 - 1.45 * klarheit));

    for (let h = 0; h < 24; h++) {
      const { winkel, hoehe } = sonne[h];
      if (hoehe <= 0.02) continue;
      const waagerecht = (global * hoehe) / hoehenSumme;
      let flaeche = 0;
      for (const grad of azimute) {
        const gamma = rad(grad);
        const einfall =
          Math.sin(deklination) * Math.sin(breite) * Math.cos(beta) -
          Math.sin(deklination) * Math.cos(breite) * Math.sin(beta) * Math.cos(gamma) +
          Math.cos(deklination) * Math.cos(breite) * Math.cos(beta) * Math.cos(winkel) +
          Math.cos(deklination) * Math.sin(breite) * Math.sin(beta) * Math.cos(gamma) * Math.cos(winkel) +
          Math.cos(deklination) * Math.sin(beta) * Math.sin(gamma) * Math.sin(winkel);
        flaeche +=
          waagerecht *
          ((1 - diffusAnteil) * Math.min(6, Math.max(0, einfall) / hoehe) +
            (diffusAnteil * (1 + Math.cos(beta))) / 2 +
            0.1 * (1 - Math.cos(beta)));
      }
      const wert = (flaeche / azimute.length) * (0.6 + 0.8 * wuerfel());
      profil[tag * 24 + h] = wert;
      summe += wert;
    }
  }
  return profil.map((wert) => wert / summe);
}

/** Haushalt mit Grundlast und Spitzen, im Winter etwas mehr. Summe = 1 */
function haushaltsProfil(): Float64Array {
  const profil = new Float64Array(TAGE * 24);
  const wuerfel = zufall(815);
  let summe = 0;
  for (let i = 0; i < profil.length; i++) {
    const jahreszeit = 1 + 0.12 * Math.cos((2 * Math.PI * (Math.floor(i / 24) - 15)) / 365);
    const spitze = 0.35 + 2.6 * wuerfel() ** 3;
    profil[i] = (HAUSHALT_STUNDE[i % 24] / HAUSHALT_SUMME) * jahreszeit * spitze;
    summe += profil[i];
  }
  return profil.map((wert) => wert / summe);
}

/** Wärmepumpe: heizt nach Jahreszeit, macht das ganze Jahr warmes Wasser. Summe = 1 */
function waermepumpenProfil(): Float64Array {
  const profil = new Float64Array(TAGE * 24);
  for (let tag = 0; tag < TAGE; tag++) {
    const monat = monatVonTag[tag];
    const heizen = ((1 - WARMWASSER_ANTEIL) * HEIZANTEIL_MONAT[monat]) / MONATSTAGE[monat];
    const wasser = WARMWASSER_ANTEIL / TAGE;
    for (let h = 0; h < 24; h++) {
      const nacht = h < 5 || h >= 22;
      profil[tag * 24 + h] = (heizen * (nacht ? 0.75 : 1.103)) / 24 + (h === 12 || h === 5 ? wasser / 2 : 0);
    }
  }
  const summe = profil.reduce((a, b) => a + b, 0);
  return profil.map((wert) => wert / summe);
}

/** An welchen Wochentagen geladen wird, im Wechsel über zwei Wochen (1,5 bzw. 3,5 Tage je Woche) */
const LADEPLAN: Record<Ladetage, number[]> = {
  '1-2': [5, 9, 12],
  '3-4': [1, 3, 5, 8, 10, 12, 13],
};
const LADELEISTUNG = 5;

function eAutoProfil(kwhJahr: number, ladetage: Ladetage): Float64Array {
  const profil = new Float64Array(TAGE * 24);
  const plan = LADEPLAN[ladetage];
  const termine: number[] = [];
  for (let tag = 0; tag < TAGE; tag++) if (plan.includes(tag % 14)) termine.push(tag);
  const jeLadung = kwhJahr / termine.length;
  termine.forEach((tag, nr) => {
    // Zwei von drei Ladungen beginnen am Vormittag, die dritte nach Feierabend
    let stunde = tag * 24 + (nr % 3 === 2 ? 17 : 10);
    for (let rest = jeLadung; rest > 0; stunde++) {
      const menge = Math.min(rest, LADELEISTUNG);
      profil[stunde % profil.length] += menge;
      rest -= menge;
    }
  });
  return profil;
}

/** Übliche Speichergröße: 1 kWh je kWp, höchstens 1,5 kWh je 1.000 kWh Verbrauch, mindestens 5 kWh */
export function speicherGroesse(kwp: number, verbrauchKwh: number): number {
  return Math.round(Math.max(5, Math.min(kwp, (verbrauchKwh / 1000) * 1.5)));
}

const SPEICHER_WIRKUNGSGRAD = 0.9;

// Abgleich: Mit diesen drei Werten trifft die Rechnung die Messwerte der HTW Berlin. Ohne sie käme
// zu viel Solarstrom heraus, weil Wolken und kurze Lastspitzen in Stundenwerten untergehen.
const GLEICHZEITIG = 0.82;
const SPEICHER_NUTZBAR = 0.8;
const SPEICHER_DECKT = 0.85;

export function berechnePv(e: PvEingaben): PvErgebnis {
  const ertragJeKwp = ertragRegion(e.plz) * dachFaktor(e.dachart, e.richtung);
  const ertragKwh = ertragJeKwp * e.kwp;
  const eAutoKwh = e.eAuto ? (e.eAuto.kmProJahr / 100) * PV_ANNAHMEN.eAutoKwhJe100Km : 0;
  const waermepumpeKwh = e.waermepumpe ? PV_ANNAHMEN.waermepumpeKwh : 0;
  const verbrauchKwh = e.haushaltKwh + eAutoKwh + waermepumpeKwh;
  const speicherKwh = e.speicher ? speicherGroesse(e.kwp, verbrauchKwh) : 0;
  const nutzbar = speicherKwh * SPEICHER_NUTZBAR;

  const erzeugung = erzeugungsProfil(
    NEIGUNG[e.dachart],
    e.dachart === 'flachdach' ? [-90, 0, 90] : AZIMUT[e.richtung]
  );
  // Erst das Haus, dann die Wärmepumpe, dann das Auto, zuletzt der Speicher
  const lasten = [
    { profil: haushaltsProfil(), kwh: e.haushaltKwh },
    { profil: waermepumpenProfil(), kwh: waermepumpeKwh },
    // Steht schon in kWh, weil die Ladedauer von der Menge je Ladung abhängt
    { profil: eAutoProfil(eAutoKwh, e.eAuto?.ladetage ?? '1-2'), kwh: 1 },
  ];

  const solar = [0, 0, 0];
  let fuellstand = 0;
  let einspeisungKwh = 0;

  for (let i = 0; i < erzeugung.length; i++) {
    let rest = erzeugung[i] * ertragKwh;
    const offen = lasten.map((last, nr) => {
      const bedarf = last.profil[i] * last.kwh;
      const direkt = Math.min(rest, bedarf * GLEICHZEITIG);
      solar[nr] += direkt;
      rest -= direkt;
      return bedarf - direkt;
    });

    const laden = Math.min(rest, nutzbar * 0.5, (nutzbar - fuellstand) / SPEICHER_WIRKUNGSGRAD);
    fuellstand += laden * SPEICHER_WIRKUNGSGRAD;
    einspeisungKwh += rest - laden;

    let abgabe = Math.min(fuellstand, nutzbar * 0.5);
    offen.forEach((bedarf, nr) => {
      const menge = Math.min(abgabe, bedarf * SPEICHER_DECKT);
      solar[nr] += menge;
      abgabe -= menge;
      fuellstand -= menge;
    });
  }

  const posten = (verbrauch: number, solarKwh: number, preis: number): Posten => ({
    verbrauchKwh: verbrauch,
    solarKwh,
    ersparnis: solarKwh * preis,
  });
  const haushalt = posten(e.haushaltKwh, solar[0], e.strompreis);
  const waermepumpe = e.waermepumpe
    ? posten(waermepumpeKwh, solar[1], Math.min(e.strompreis, PV_ANNAHMEN.strompreisWaermepumpe))
    : null;
  const eAuto = e.eAuto ? posten(eAutoKwh, solar[2], e.strompreis) : null;

  return {
    ertragKwh,
    ertragJeKwp,
    speicherKwh,
    haushalt,
    eAuto,
    waermepumpe,
    ersparnis: haushalt.ersparnis + (eAuto?.ersparnis ?? 0) + (waermepumpe?.ersparnis ?? 0),
    verbrauchKwh,
    solarKwh: solar[0] + solar[1] + solar[2],
    einspeisungKwh,
    verguetung: einspeisungKwh * PV_ANNAHMEN.einspeiseverguetung,
  };
}
