// ─────────────────────────────────────────────────────────────────────────────
// GrünCheck — Einsparrechner Konfiguration
// Rechenparameter, Schritt-Definitionen und Optionen für die Wärmepumpe.
// Der PV-Rechner steht in pvErtrag.ts.
// ─────────────────────────────────────────────────────────────────────────────

import { ANFRAGE_HREFS } from './constants';

// ── Rechenparameter ───────────────────────────────────────────────────────────

/** Wärmepumpe Rechenparameter */
export const HEAT_PUMP_PARAMS = {
  /** Heizölpreis in €/Liter */
  oilPrice: 1.30,
  /** Heizwert Heizöl in kWh/Liter */
  oilCalorificValue: 10,
  /** Wirkungsgrad Ölkessel */
  boilerEfficiencyOil: 0.88,
  /** Gaspreis in €/kWh */
  gasPrice: 0.12,
  /** Wirkungsgrad Gasheizung */
  boilerEfficiencyGas: 0.90,
  /** Strompreis für Wärmepumpe in €/kWh */
  electricityPrice: 0.26,
  /** JAZ (Jahresarbeitszahl) je nach Wärmeübertragung */
  jazByDistribution: {
    heizkoerper: 3.0,
    fussbodenheizung: 3.8,
    beides: 3.4,
  },
} as const;

// ── Typen ─────────────────────────────────────────────────────────────────────

export interface StepOption {
  value: string;
  label: string;
  subLabel?: string;
}

export interface StepDefinition {
  id: number;
  question: string;
  subTitle: string;
  field: string;
  options: StepOption[];
  columns: 2 | 3 | 4;
}

// ── Wärmepumpe Schritt-Definitionen ───────────────────────────────────────────

export const HEAT_PUMP_STEPS: StepDefinition[] = [
  {
    id: 1,
    question: 'Wie heizen Sie aktuell?',
    subTitle: 'Wählen Sie Ihre derzeitige Heizungsart.',
    field: 'heatingType',
    columns: 2,
    options: [
      { value: 'oel', label: 'Öl', subLabel: 'Ölheizung' },
      { value: 'gas', label: 'Gas', subLabel: 'Gasheizung' },
    ],
  },
  {
    id: 2,
    question: 'Wie hoch ist Ihr Verbrauch?',
    subTitle: 'Wählen Sie Ihren ungefähren Jahresverbrauch.',
    field: 'consumption',
    columns: 2,
    // Dynamisch je nach heatingType — wird in Komponente überschrieben
    options: [], // Placeholder, wird zur Laufzeit gesetzt
  },
  {
    id: 3,
    question: 'Welchen Gebäudetyp bewohnen Sie?',
    subTitle: 'Diese Angabe hilft später bei der Einordnung Ihrer Anfrage.',
    field: 'buildingType',
    columns: 2,
    options: [
      { value: 'einfamilienhaus', label: 'Einfamilienhaus', subLabel: 'Freistehend' },
      { value: 'doppelhaus', label: 'Doppelhaushälfte', subLabel: 'Geteilte Wand' },
      { value: 'reihenhaus', label: 'Reihenhaus', subLabel: 'Eingereiht' },
      { value: 'mehrfamilienhaus', label: 'Mehrfamilienhaus', subLabel: 'Mehrere Einheiten' },
    ],
  },
  {
    id: 4,
    question: 'Welche Wärmeübertragung nutzen Sie?',
    subTitle: 'Die Art der Heizflächen beeinflusst die Effizienz.',
    field: 'heatingDistribution',
    columns: 2,
    options: [
      { value: 'heizkoerper', label: 'Heizkörper', subLabel: 'Klassische Radiatoren' },
      { value: 'fussbodenheizung', label: 'Fußbodenheizung', subLabel: 'Flächenheizung' },
      { value: 'beides', label: 'Beides', subLabel: 'Kombination' },
    ],
  },
];

/** Verbrauchsoptionen je Heizungsart für Schritt 2 */
export const CONSUMPTION_OPTIONS: Record<string, StepOption[]> = {
  oel: [
    { value: '1500', label: '1.500 Liter', subLabel: '≈ kleines Haus' },
    { value: '2000', label: '2.000 Liter', subLabel: '≈ mittleres Haus' },
    { value: '2500', label: '2.500 Liter', subLabel: '≈ großes Haus' },
    { value: '3000', label: '3.000 Liter', subLabel: '≈ sehr großes Haus' },
  ],
  gas: [
    { value: '10000', label: '10.000 kWh', subLabel: '≈ kleines Haus' },
    { value: '15000', label: '15.000 kWh', subLabel: '≈ mittleres Haus' },
    { value: '20000', label: '20.000 kWh', subLabel: '≈ großes Haus' },
    { value: '25000', label: '25.000 kWh', subLabel: '≈ sehr großes Haus' },
  ],
};

// ── CTA-Konfiguration ─────────────────────────────────────────────────────────

/** Wohin "Jetzt Angebot erhalten" verlinkt */
export const CTA_HREFS = {
  pv: ANFRAGE_HREFS.photovoltaik,
  heatpump: ANFRAGE_HREFS.waermepumpe,
} as const;

// ── Rechenlogik ───────────────────────────────────────────────────────────────

export interface HeatPumpInputs {
  heatingType: 'oel' | 'gas';
  consumption: number;         // Liter (Öl) oder kWh (Gas)
  buildingType: string;
  heatingDistribution: 'heizkoerper' | 'fussbodenheizung' | 'beides';
}

export interface HeatPumpResults {
  currentCost: number;       // €/Jahr
  newCost: number;           // €/Jahr
  annualSavings: number;     // €/Jahr
  savings10: number;         // €
  savings20: number;         // €
  heatDemand: number;        // kWh/Jahr
  heatPumpElectricity: number; // kWh/Jahr
}

export function calculateHeatPump(inputs: HeatPumpInputs): HeatPumpResults {
  const p = HEAT_PUMP_PARAMS;
  const jaz = p.jazByDistribution[inputs.heatingDistribution];

  let currentCost: number;
  let heatEnergy: number; // kWh Wärmebedarf

  if (inputs.heatingType === 'oel') {
    currentCost = inputs.consumption * p.oilPrice;
    heatEnergy = inputs.consumption * p.oilCalorificValue * p.boilerEfficiencyOil;
  } else {
    currentCost = inputs.consumption * p.gasPrice;
    heatEnergy = inputs.consumption * p.boilerEfficiencyGas;
  }

  const heatPumpElectricity = heatEnergy / jaz;
  const newCost = heatPumpElectricity * p.electricityPrice;
  const annualSavings = currentCost - newCost;

  return {
    currentCost: Math.round(currentCost),
    newCost: Math.round(newCost),
    annualSavings: Math.round(annualSavings),
    savings10: Math.round(annualSavings * 10),
    savings20: Math.round(annualSavings * 20),
    heatDemand: Math.round(heatEnergy),
    heatPumpElectricity: Math.round(heatPumpElectricity),
  };
}

/** Formatiert eine Zahl als Eurobetrag */
export function formatEuro(value: number): string {
  return new Intl.NumberFormat('de-DE', {
    style: 'currency',
    currency: 'EUR',
    maximumFractionDigits: 0,
  }).format(value);
}

/** Formatiert eine Zahl mit Tausenderpunkt */
export function formatNumber(value: number, unit = ''): string {
  return new Intl.NumberFormat('de-DE').format(value) + (unit ? ` ${unit}` : '');
}
