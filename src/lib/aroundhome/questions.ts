// Die Fragen der drei Anfrageformulare – eine Quelle für Formular und Server.
//
// Browserfähig, keine Zugangsdaten. Die Formulare zeigen diese Fragen, der
// Server prüft eingehende Werte dagegen und baut daraus die Aroundhome-Antworten.
//
// Werte (`value`) sind interne, lesbare Schlüssel. Sie landen unverändert in
// den bestehenden Supabase-Spalten. Die Aroundhome-UUIDs stehen nur hier im
// Mapping und gehen nie als Formularwert durch den Browser.
//
// Regeln für das Mapping:
// - `aroundhome` an der Frage = Frage-UUID aus dem Produktkatalog (catalog.json).
// - `aroundhome` an der Antwort = Antwort-UUID genau dieser Frage.
// - Fehlt eine der beiden, bleibt die Angabe intern und wird nicht übertragen.
//   Aroundhome-Fragen sind laut API optional ("nicht übermitteln, wenn nicht
//   beantwortet"); erfundene Zuordnungen wären schlimmer als keine.
// - Mehrere interne Antworten dürfen auf dieselbe Aroundhome-Antwort zeigen
//   (z. B. Doppelhaus und Reihenhaus → "Doppelhaus / Reihenhaus").

import type { Category } from './shared';

export interface FormChoice {
  value: string;
  label: string;
  /** Antwort-UUID im Aroundhome-Katalog; fehlt = wird nicht übertragen. */
  aroundhome?: string;
}

export interface FormQuestion {
  field: string;
  /** Kurzlabel über der Frage (Eyebrow) und Schrittname im Tracking-Kontext. */
  label: string;
  question: string;
  columns: 1 | 2;
  /** Frage-UUID im Aroundhome-Katalog; fehlt = Frage ist rein intern. */
  aroundhome?: string;
  choices: FormChoice[];
}

const SOLAR: FormQuestion[] = [
  {
    field: 'roofType',
    label: 'Dachtyp',
    question: 'Welche Dachart haben Sie?',
    columns: 2,
    aroundhome: 'feb36d3079b90135e9883ca82a146178',
    choices: [
      { value: 'satteldach', label: 'Satteldach', aroundhome: '0b85f83079ba0135ce533ca82a128a24' },
      { value: 'flachdach', label: 'Flachdach', aroundhome: '18cf9d8079ba0135e9893ca82a146178' },
      { value: 'pultdach', label: 'Pultdach', aroundhome: '111516a079ba0135ce543ca82a128a24' },
      { value: 'walmdach', label: 'Walmdach', aroundhome: '44a1f9c00841013ae83d1ab74394affc' },
      { value: 'sonstiges', label: 'Sonstiges', aroundhome: '20f9f0f079ba0135e98a3ca82a146178' },
    ],
  },
  {
    field: 'roofMaterial',
    label: 'Dacheindeckung',
    question: 'Womit ist Ihr Dach gedeckt?',
    columns: 2,
    aroundhome: '684ecc50e72601356fdf3ca82a146178',
    choices: [
      // Aroundhome unterscheidet lose und befestigte Ziegel – daher zwei Optionen.
      { value: 'ziegel', label: 'Ziegel, lose verlegt', aroundhome: 'c1c1b930e72601356fe03ca82a146178' },
      { value: 'ziegel-vermoertelt', label: 'Ziegel, vermörtelt', aroundhome: '4b3fb410896e013916c2621d2efa80e7' },
      { value: 'bitumen', label: 'Bitumen', aroundhome: '3ad8f2f0631d0136b5953ca82a146178' },
      { value: 'blech', label: 'Blech / Metall', aroundhome: 'e54c30a0e72601356bc43ca82a128a24' },
      { value: 'asbest', label: 'Asbest / Faserzement', aroundhome: 'cc0be2405c08013644f13ca82a146178' },
      { value: 'sonstiges', label: 'Sonstiges', aroundhome: '072ac760e72701356fe13ca82a146178' },
    ],
  },
  {
    // Keine Aroundhome-Frage zur Ausrichtung – bleibt intern.
    field: 'roofDirection',
    label: 'Ausrichtung',
    question: 'In welche Richtung zeigt Ihr Dach?',
    columns: 2,
    choices: [
      { value: 'sued', label: 'Süd' },
      { value: 'ost-west', label: 'Ost / West' },
      { value: 'nord', label: 'Nord' },
      { value: 'unbekannt', label: 'Unbekannt' },
    ],
  },
  {
    // Aroundhome erwartet eine Zahl oder Maße als Freitext. Spannen werden nicht
    // in Zahlen umgedeutet; nur "unsicher" hat eine exakte Entsprechung.
    field: 'roofArea',
    label: 'Dachfläche',
    question: 'Wie groß ist die verfügbare Dachfläche?',
    columns: 2,
    aroundhome: '3f4b73c0b8af012d2fdb38ac6f7d89ab',
    choices: [
      { value: 'unter-30', label: 'Unter 30 m²' },
      { value: '30-60', label: '30 – 60 m²' },
      { value: 'ueber-60', label: 'Über 60 m²' },
      { value: 'unsicher', label: 'Bin unsicher', aroundhome: '3f5c0c50b8af012d2fde38ac6f7d89ab' },
    ],
  },
  {
    field: 'annualConsumption',
    label: 'Jahresverbrauch',
    question: 'Wie hoch ist Ihr jährlicher Stromverbrauch?',
    columns: 2,
    aroundhome: 'd55f2da03491013572723ca82a146178',
    choices: [
      { value: 'bis-3000', label: 'Bis 3.000 kWh', aroundhome: 'dd8008c03491013572733ca82a146178' },
      { value: '3001-4000', label: '3.001 – 4.000 kWh', aroundhome: 'dffa18a03491013572743ca82a146178' },
      { value: '4001-6000', label: '4.001 – 6.000 kWh', aroundhome: '54815470d69501391031227839047262' },
      { value: 'ueber-6000', label: 'Über 6.000 kWh', aroundhome: 'e27df0d03491013572753ca82a146178' },
    ],
  },
  {
    field: 'storage',
    label: 'Batteriespeicher',
    question: 'Möchten Sie einen Stromspeicher?',
    columns: 1,
    aroundhome: '52fc79f0abc401373c863ca82a128a24',
    choices: [
      { value: 'ja', label: 'Ja, mit Speicher', aroundhome: '7a193cc0abc4013705073ca82a146178' },
      { value: 'nein', label: 'Nein, ohne Speicher', aroundhome: '7d63b200abc4013705083ca82a146178' },
      { value: 'beratung', label: 'Weiß noch nicht, Beratung gewünscht', aroundhome: '880396b0abc401373c873ca82a128a24' },
    ],
  },
  {
    // Keine Aroundhome-Frage zum Elektroauto – bleibt intern.
    field: 'electricCar',
    label: 'Elektroauto',
    question: 'Besitzen Sie ein Elektroauto?',
    columns: 1,
    choices: [
      { value: 'ja', label: 'Ja, vorhanden' },
      { value: 'nein', label: 'Nein' },
      { value: 'geplant', label: 'Geplant' },
    ],
  },
  {
    field: 'installationTime',
    label: 'Zeitplan',
    question: 'Wann soll die Anlage installiert werden?',
    columns: 2,
    aroundhome: '3f6413e0b8af012d2fdf38ac6f7d89ab',
    choices: [
      { value: 'sofort', label: 'So bald wie möglich', aroundhome: '403619d0b8af012d2ff238ac6f7d89ab' },
      { value: '1-3-monate', label: 'In 1 – 3 Monaten', aroundhome: '7585a1700842013ae83e1ab74394affc' },
      { value: '4-6-monate', label: 'In 4 – 6 Monaten', aroundhome: '7bd613800842013a78f7669d3f7783d0' },
      { value: 'ueber-6-monate', label: 'In mehr als 6 Monaten', aroundhome: '82cb20600842013a89fb362219053693' },
    ],
  },
  {
    field: 'ownHome',
    label: 'Eigentum',
    question: 'Sind Sie Eigentümer der Immobilie?',
    columns: 2,
    aroundhome: '0b3655a072c201346c7344a8421949bc',
    choices: [
      { value: 'ja', label: 'Ja, Eigentümer', aroundhome: '3c646b3072c401346c7444a8421949bc' },
      { value: 'nein', label: 'Nein, Mieter', aroundhome: '3e83b73072c401346c7544a8421949bc' },
    ],
  },
];

const HEAT_PUMP: FormQuestion[] = [
  {
    field: 'currentHeating',
    label: 'Aktuelle Heizung',
    question: 'Welche Heizung nutzen Sie aktuell?',
    columns: 2,
    aroundhome: '9dc541f006f9013567c93ca82a146178',
    choices: [
      // Der Katalog listet Erd- und Flüssiggas getrennt, daher "Erdgas" statt "Gas".
      { value: 'gas', label: 'Erdgas', aroundhome: '792b071010ad01367b533ca82a128a24' },
      { value: 'oel', label: 'Heizöl', aroundhome: 'a728fc4006f901354ef73ca82a128a24' },
      { value: 'strom', label: 'Strom', aroundhome: 'a9375a8006f901354ef83ca82a128a24' },
      // Fernwärme fehlt im Katalog; "Sonstiges" ist dort die zutreffende Antwort.
      { value: 'fernwaerme', label: 'Fernwärme', aroundhome: 'ac17cc2006f901354ef93ca82a128a24' },
      { value: 'sonstiges', label: 'Sonstiges', aroundhome: 'ac17cc2006f901354ef93ca82a128a24' },
    ],
  },
  {
    field: 'houseType',
    label: 'Hausart',
    question: 'Welche Hausart haben Sie?',
    columns: 2,
    aroundhome: 'b812a300de7b013a3756020f478813a2',
    choices: [
      { value: 'einfamilienhaus', label: 'Einfamilienhaus', aroundhome: '0f16a5f0de7c013a8b357e05eb95479e' },
      { value: 'doppelhaus', label: 'Doppelhaus', aroundhome: '13002830de7c013a375b020f478813a2' },
      { value: 'reihenhaus', label: 'Reihenhaus', aroundhome: '13002830de7c013a375b020f478813a2' },
      { value: 'mehrfamilienhaus', label: 'Mehrfamilienhaus', aroundhome: '1496f1c0de7c013adced326f6eb74d75' },
    ],
  },
  {
    field: 'buildingYear',
    label: 'Baujahr',
    question: 'Wann wurde Ihr Gebäude gebaut?',
    columns: 2,
    aroundhome: 'aa6edb3079e10135e9d13ca82a146178',
    choices: [
      { value: 'vor-1978', label: 'Vor 1978', aroundhome: 'b0ca717079e1013548643ca82a128a24' },
      { value: '1978-1994', label: '1978 – 1994', aroundhome: 'b63cfdf079e1013548653ca82a128a24' },
      { value: '1995-2001', label: '1995 – 2001', aroundhome: 'b9e7d6d079e1013548663ca82a128a24' },
      { value: '2002-2024', label: '2002 – 2024', aroundhome: '2c84be8025f7013675b33ca82a146178' },
      { value: 'neubau', label: 'Neubau', aroundhome: 'dead679079e10135e9d33ca82a146178' },
    ],
  },
  {
    field: 'heatedArea',
    label: 'Beheizungsfläche',
    question: 'Wie groß ist die zu beheizende Fläche?',
    columns: 2,
    aroundhome: 'e15aa41006f901354f053ca82a128a24',
    choices: [
      { value: 'bis-100', label: 'Bis 100 m²', aroundhome: 'e48fa28006f9013567d13ca82a146178' },
      { value: '101-140', label: '101 – 140 m²', aroundhome: 'cdfeb940b4e4013aec333eac1d33c6f3' },
      { value: '141-180', label: '141 – 180 m²', aroundhome: 'd3d2b950b4e4013aec343eac1d33c6f3' },
      { value: '181-250', label: '181 – 250 m²', aroundhome: 'd82def80b4e4013aed100a29f9404f70' },
      { value: '251-400', label: '251 – 400 m²', aroundhome: 'deb9fed0b4e4013aed110a29f9404f70' },
      { value: 'ueber-400', label: 'Über 400 m²', aroundhome: '90032f007ac40135eb323ca82a146178' },
    ],
  },
  {
    // Aroundhome fragt nach der heutigen Warmwassererzeugung, nicht nach dem
    // Wunsch für die neue Anlage – keine Entsprechung, bleibt intern.
    field: 'hotWater',
    label: 'Warmwasser',
    question: 'Soll Warmwasser mit erzeugt werden?',
    columns: 2,
    choices: [
      { value: 'ja', label: 'Ja' },
      { value: 'nein', label: 'Nein' },
    ],
  },
  {
    field: 'heatingSystem',
    label: 'Heizsystem',
    question: 'Wie wird aktuell geheizt?',
    columns: 1,
    aroundhome: '0548d39006fa01354f093ca82a128a24',
    choices: [
      { value: 'heizkoerper', label: 'Heizkörper', aroundhome: '0b0ff35006fa013567d93ca82a146178' },
      { value: 'fussbodenheizung', label: 'Fußbodenheizung', aroundhome: '0e6dde0006fa01354f0a3ca82a128a24' },
      { value: 'beides', label: 'Beides', aroundhome: '11457fa006fa01354f0b3ca82a128a24' },
    ],
  },
  {
    field: 'installationTime',
    label: 'Zeitplan',
    question: 'Wann soll die Wärmepumpe installiert werden?',
    columns: 2,
    aroundhome: '686c127006fa013567e43ca82a146178',
    choices: [
      { value: 'sofort', label: 'So bald wie möglich', aroundhome: 'c2895a50e92d0139b8de4e211779ad82' },
      { value: '1-3-monate', label: 'In 1 – 3 Monaten', aroundhome: 'e0713530b7510135fe493ca82a128a24' },
      { value: '4-6-monate', label: 'In 4 – 6 Monaten', aroundhome: 'e472a950b7510135fe4a3ca82a128a24' },
      { value: '7-12-monate', label: 'In 7 – 12 Monaten', aroundhome: 'cadad070e92d013955da06ae4b627523' },
      { value: 'ueber-12-monate', label: 'Später als 12 Monate', aroundhome: 'd2d52530e92d0139b8df4e211779ad82' },
    ],
  },
  {
    field: 'ownHome',
    label: 'Eigentum',
    question: 'Sind Sie Eigentümer der Immobilie?',
    columns: 2,
    aroundhome: '4e55bf5006fa01354f133ca82a128a24',
    choices: [
      { value: 'ja', label: 'Ja, Eigentümer', aroundhome: '510aca4006fa01354f143ca82a128a24' },
      { value: 'nein', label: 'Nein, Mieter', aroundhome: '528f58e006fa013567df3ca82a146178' },
    ],
  },
];

const ENERGY_CONSULTING: FormQuestion[] = [
  {
    field: 'buildingType',
    label: 'Gebäudeart',
    question: 'Um welche Gebäudeart handelt es sich?',
    columns: 1,
    aroundhome: 'ffae2720d3c6013c307e4ea32dcb0014',
    choices: [
      { value: 'einfamilienhaus', label: 'Einfamilienhaus', aroundhome: '0d55a190d3c7013caac50a9c77abc38f' },
      { value: 'mehrfamilienhaus', label: 'Mehrfamilienhaus', aroundhome: '17414c00d3c7013caac60a9c77abc38f' },
      { value: 'gewerbeobjekt', label: 'Gewerbeobjekt', aroundhome: 'f752794003fa013e134112c912d23c45' },
    ],
  },
  {
    // Wortlaut wie im Katalog; ob 2014 selbst zu "Nach 2014" zählt, ist offen.
    field: 'buildingYear',
    label: 'Baujahr',
    question: 'Wann wurde das Gebäude gebaut?',
    columns: 1,
    aroundhome: '89a369d0d3c7013caac90a9c77abc38f',
    choices: [
      { value: 'vor-1995', label: 'Vor 1995', aroundhome: '91733860d3c7013caaca0a9c77abc38f' },
      { value: '1995-2013', label: '1995 – 2013', aroundhome: '9a52bf10d3c7013c66f5267544773787' },
      { value: 'nach-2014', label: 'Nach 2014', aroundhome: 'a4f10aa0d3c7013caacb0a9c77abc38f' },
    ],
  },
  {
    field: 'renovationStatus',
    label: 'Sanierungsstatus',
    question: 'Wie ist der Sanierungsstatus?',
    columns: 1,
    choices: [
      { value: 'unsaniert', label: 'Unsaniert' },
      { value: 'teilweise', label: 'Teilweise saniert' },
      { value: 'vollstaendig', label: 'Vollständig saniert' },
    ],
  },
  {
    field: 'consultingGoal',
    label: 'Beratungsziel',
    question: 'Was ist Ihr Beratungsziel?',
    columns: 2,
    choices: [
      { value: 'energie-sparen', label: 'Energie sparen' },
      { value: 'foerderungen', label: 'Förderungen prüfen' },
      { value: 'sanierungsplan', label: 'Sanierungsplan' },
      { value: 'heizsystem', label: 'Heizsystem wechseln' },
    ],
  },
  {
    field: 'subsidyConsulting',
    label: 'Förderberatung',
    question: 'Möchten Sie eine Förderberatung?',
    columns: 2,
    choices: [
      { value: 'ja', label: 'Ja' },
      { value: 'nein', label: 'Nein' },
    ],
  },
  {
    field: 'ownHome',
    label: 'Eigentum',
    question: 'Sind Sie Eigentümer?',
    columns: 2,
    aroundhome: '7bea55e091c2013c984d2eaa1b5f41a4',
    choices: [
      { value: 'ja', label: 'Ja, Eigentümer', aroundhome: 'c3deae8091c2013c8ec5763b1c91c681' },
      { value: 'nein', label: 'Nein, Mieter', aroundhome: 'c687318091c2013c1bb75eb2aa4cadac' },
    ],
  },
];

export const FORM_QUESTIONS: Record<Category, readonly FormQuestion[]> = {
  photovoltaik: SOLAR,
  waermepumpe: HEAT_PUMP,
  energieberatung: ENERGY_CONSULTING,
};

/**
 * Antworten, die sich aus dem Formular selbst ergeben, nicht aus einer Eingabe.
 * Das Wärmepumpen-Formular fragt nicht "Womit möchten Sie künftig heizen?" –
 * die Antwort ist durch die Formularwahl bereits "Wärmepumpe".
 */
export const FIXED_ANSWERS: Record<Category, Record<string, string>> = {
  photovoltaik: {},
  waermepumpe: {
    b700de9006f9013567cb3ca82a146178: 'e6cf7950b32c013598023ca82a146178',
  },
  energieberatung: {},
};
