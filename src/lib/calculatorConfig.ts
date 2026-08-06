// ─────────────────────────────────────────────────────────────────────────────
// GrünCheck — Einsparrechner Konfiguration
// Alle Rechenparameter, Schritt-Definitionen und Optionen zentral hier pflegen.
// ─────────────────────────────────────────────────────────────────────────────

import { ANFRAGE_HREFS } from './constants';

// ── Rechenparameter ───────────────────────────────────────────────────────────

/** Photovoltaik Rechenparameter */
export const PV_PARAMS = {
  /** Strompreis in €/kWh */
  electricityPrice: 0.34,
  /** PV-Ertrag in kWh pro kWp pro Jahr (konservativer Deutschland-Durchschnitt) */
  pvYieldPerKwp: 950,
  /** Eigenverbrauchsquote (ohne Batteriespeicher) */
  selfConsumptionRate: 0.30,
  /** Eigenverbrauchsquote (mit Batteriespeicher) */
  selfConsumptionRateWithStorage: 0.60,
  /** Einspeisevergütung in €/kWh */
  feedInTariff: 0.0778,
} as const;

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

// ── PV Schritt-Definitionen ───────────────────────────────────────────────────

export const PV_STEPS: StepDefinition[] = [
  {
    id: 1,
    question: 'Wie hoch ist Ihr jährlicher Stromverbrauch?',
    subTitle: 'Wählen Sie den Wert, der Ihrem Haushalt am nächsten kommt.',
    field: 'consumption',
    columns: 2,
    options: [
      { value: '1500', label: '1.500 kWh', subLabel: '1 Person' },
      { value: '2500', label: '2.500 kWh', subLabel: '2 Personen' },
      { value: '3500', label: '3.500 kWh', subLabel: '3–4 Personen' },
      { value: '4500', label: '4.500 kWh', subLabel: '5+ Personen' },
    ],
  },
  {
    id: 2,
    question: 'Wie groß ist Ihre verfügbare Dachfläche?',
    subTitle: 'Schätzen Sie die nutzbare Fläche Ihres Daches.',
    field: 'roofArea',
    columns: 2,
    options: [
      { value: '30', label: '30 m²', subLabel: 'Kleines Dach' },
      { value: '50', label: '50 m²', subLabel: 'Mittleres Dach' },
      { value: '70', label: '70 m²', subLabel: 'Großes Dach' },
      { value: '100', label: '100 m²', subLabel: 'Sehr großes Dach' },
    ],
  },
  {
    id: 3,
    question: 'Welchen Gebäudetyp bewohnen Sie?',
    subTitle: 'Der Gebäudetyp beeinflusst Ihre Dachnutzung.',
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
    question: 'Welche Anlagengröße bevorzugen Sie?',
    subTitle: 'Wählen Sie die gewünschte Leistung Ihrer PV-Anlage.',
    field: 'systemSize',
    columns: 2,
    options: [
      { value: '4', label: '4 kWp', subLabel: 'Kompaktanlage' },
      { value: '6', label: '6 kWp', subLabel: 'Standard' },
      { value: '8', label: '8 kWp', subLabel: 'Empfohlen' },
      { value: '10', label: '10 kWp', subLabel: 'Maximale Leistung' },
    ],
  },
];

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

export interface PvInputs {
  consumption: number;    // kWh/Jahr
  roofArea: number;       // m²
  buildingType: string;
  systemSize: number;     // kWp
}

export interface PvResults {
  costWithoutPv: number;      // €/Jahr
  annualGeneration: number;   // kWh/Jahr
  selfConsumption: number;    // kWh/Jahr
  feedIn: number;             // kWh/Jahr
  annualBenefit: number;      // €/Jahr
  benefit10: number;          // €
  benefit20: number;          // €
}

export function calculatePv(inputs: PvInputs): PvResults {
  const p = PV_PARAMS;
  const annualGeneration = inputs.systemSize * p.pvYieldPerKwp;
  const selfConsumption = Math.min(
    annualGeneration * p.selfConsumptionRate,
    inputs.consumption
  );
  const feedIn = annualGeneration - selfConsumption;
  const costWithoutPv = inputs.consumption * p.electricityPrice;
  const savedCost = selfConsumption * p.electricityPrice;
  const feedInRevenue = feedIn * p.feedInTariff;
  const annualBenefit = savedCost + feedInRevenue;

  return {
    costWithoutPv: Math.round(costWithoutPv),
    annualGeneration: Math.round(annualGeneration),
    selfConsumption: Math.round(selfConsumption),
    feedIn: Math.round(feedIn),
    annualBenefit: Math.round(annualBenefit),
    benefit10: Math.round(annualBenefit * 10),
    benefit20: Math.round(annualBenefit * 20),
  };
}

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
