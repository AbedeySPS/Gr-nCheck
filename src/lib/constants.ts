// ── Kundendaten ──
export const SITE = {
  name: 'GrünCheck',
  tagline: 'Erneuerbare Energie vergleichen & sparen',
  industry: 'Vergleichsportal für Solaranlagen, Wärmepumpen und Energieberatung',
  city: 'Deutschland',
  url: 'https://www.xn--grncheck-75a.de',
  email: 'info@grüncheck.de',
} as const;

// ── Navigation ──
export const NAV_ITEMS = [
  { label: 'Photovoltaik', href: '/photovoltaik' },
  { label: 'Wärmepumpen', href: '/waermepumpe' },
  { label: 'Energieberatung', href: '/energieberatung' },
  { label: 'So funktioniert\'s', href: '/#wie-es-funktioniert' },
] as const;

// ── Anfrage-Routen ──
// Eine Kategorie = eine Absende-URL. `uebersicht` ist reine Kategorie-Auswahl
// und wird nie abgesendet — wichtig für eindeutige Conversion-Zuordnung in GTM.
export const ANFRAGE_HREFS = {
  uebersicht: '/anfrage',
  photovoltaik: '/anfrage-photovoltaik',
  waermepumpe: '/anfrage-waermepumpe',
  energieberatung: '/anfrage-energieberatung',
} as const;

/** Service-ID (siehe SERVICES) → passende Anfrage-URL */
export const SERVICE_ANFRAGE_HREFS: Record<string, string> = {
  solar: ANFRAGE_HREFS.photovoltaik,
  waermepumpe: ANFRAGE_HREFS.waermepumpe,
  energieberatung: ANFRAGE_HREFS.energieberatung,
};

// ── Lead-Werte ──
// Geschätzter Wert einer Anfrage in Euro. Wird als `value` an GA4 und als
// Conversion-Wert an Google Ads übergeben — ohne diese Zahlen kann Smart
// Bidding nicht auf Wert optimieren, sondern nur auf Conversion-Menge.
//
// TODO: An die tatsächliche Marge pro vermitteltem Lead anpassen.
export const LEAD_WERTE = {
  photovoltaik: 60,
  waermepumpe: 50,
  energieberatung: 25,
} as const;

/** Währung für alle Conversion-Werte (ISO 4217). */
export const LEAD_WAEHRUNG = 'EUR';

// ── Services ──
export const SERVICES = [
  {
    id: 'solar',
    slug: 'solaranlagen',
    title: 'Solaranlagen',
    subtitle: 'Photovoltaik & Batteriespeicher',
    description:
      'Vergleichen Sie Solaranlagen-Anbieter in Ihrer Region. Von der Planung über die Installation bis zur Wartung — wir helfen Ihnen, den richtigen Partner für Ihre Photovoltaikanlage zu finden.',
    benefits: [
      'Bis zu 30% Stromkosten sparen',
      'Staatliche Förderung nutzen',
      'Überschuss ins Netz einspeisen',
      'Kombination mit Batteriespeicher',
    ],
    color: 'amber',
  },
  {
    id: 'waermepumpe',
    slug: 'waermepumpen',
    title: 'Wärmepumpen',
    subtitle: 'Luft-Wasser & Erdwärme',
    description:
      'Finden Sie den passenden Wärmepumpen-Fachbetrieb in Ihrer Region. Ob Luft-Wasser-, Sole-Wasser- oder Luft-Luft-Wärmepumpe — wir vergleichen Angebote deutschlandweit transparent und kostenlos.',
    benefits: [
      'Bis zu 75% der Wärme kostenlos',
      'Bis zu 70% Förderung (BEG)',
      'Unabhängig von Gaspreisen',
      'Kühlfunktion im Sommer',
    ],
    color: 'blue',
  },
  {
    id: 'energieberatung',
    slug: 'energieberatung',
    title: 'Energieberatung',
    subtitle: 'Sanierung & Förderberatung',
    description:
      'Erfahrene Energieberater zeigen Ihnen, wo Ihr Gebäude Energie verliert und welche Maßnahmen sich lohnen. Professionelle Beratung für Sanierung, Förderanträge und Effizienzsteigerung.',
    benefits: [
      'Bis zu 50% Zuschuss möglich',
      'Unabhängige Beratung',
      'Individueller Sanierungsfahrplan',
      'dena-gelistete Energieeffizienz-Experten',
    ],
    color: 'emerald',
  },
] as const;

// ── Nachvollziehbare Vorteile ──
export const TRUST_BENEFITS = [
  { title: 'Kostenlos', description: 'Keine Gebühren für Ihren Vergleich bei GrünCheck.' },
  { title: 'Unverbindlich', description: 'Ihr Vergleich verpflichtet Sie zu keinem Vertragsabschluss.' },
  { title: 'Rechnen ohne Kontaktdaten', description: 'Der Einsparrechner braucht weder Name, E-Mail noch Telefonnummer.' },
  { title: 'Ohne Registrierung', description: 'Rechner und Vergleich sind ohne Nutzerkonto verfügbar.' },
] as const;

export const DATA_SHARING_NOTICE = 'Weitergabe nur mit Ihrer separaten Einwilligung';

// ── FAQ ──
export const FAQ_ITEMS = [
  {
    question: 'Wie funktioniert GrünCheck?',
    answer:
      'Wählen Sie Photovoltaik, Wärmepumpe oder Energieberatung. Für Ihren Vergleich beantworten Sie im mehrstufigen Formular zunächst Fragen zu Ihrem Gebäude und Bedarf. Danach geben Sie Ihre Postleitzahl, Ihren Namen, Ihre E-Mail-Adresse und Telefonnummer an. Nach dem Absenden bestätigt GrünCheck den Eingang Ihrer Angaben mit einer Referenznummer. Eine Weitergabe an Aroundhome zur Vermittlung erfolgt nur mit Ihrer separaten, freiwilligen Einwilligung. Ohne diese bleiben Ihre Angaben bei GrünCheck.',
  },
  {
    question: 'Was kostet der Vergleich auf GrünCheck?',
    answer:
      'Unser Service ist für Verbraucher vollständig kostenlos und unverbindlich. Sie zahlen nichts für den Vergleich und sind zu nichts verpflichtet. Die Finanzierung erfolgt durch Provisionen der Anbieter, wenn ein Vertrag zustande kommt.',
  },
  {
    question: 'Kann ich den Einsparrechner ohne Kontaktdaten nutzen?',
    answer:
      'Ja. Der Einsparrechner für Photovoltaik und Wärmepumpen funktioniert ohne Name, E-Mail-Adresse oder Telefonnummer. Sie erhalten einen unverbindlichen Richtwert auf Basis pauschaler Rechenannahmen. Erst wenn Sie einen Vergleich starten möchten, benötigen wir Ihre Kontaktdaten.',
  },
  {
    question: 'Werden meine Angaben für den Vergleich weitergegeben?',
    answer:
      'Eine Weitergabe an Aroundhome zur Vermittlung erfolgt nur mit Ihrer separaten Einwilligung im Formular. Diese Einwilligung ist freiwillig. Ohne sie bleiben Ihre Angaben ausschließlich bei GrünCheck. Empfänger, Zweck und Widerrufsmöglichkeiten sind im Formular und in der Datenschutzerklärung beschrieben.',
  },
  {
    question: 'Welche Regionen werden abgedeckt?',
    answer:
      'Sie können aus ganz Deutschland einen Vergleich starten. Geben Sie im Formular die Postleitzahl Ihres Vorhabens an.',
  },
  {
    question: 'Wie hoch ist die staatliche Förderung für Wärmepumpen?',
    answer:
      'Über die KfW-Heizungsförderung (Programm 458) erhalten Sie bis zu 70% der förderfähigen Kosten als Zuschuss. Selbstnutzende Eigentümer mit einem zu versteuernden Haushaltseinkommen bis 30.000 € (mit minderjährigem Kind bis 40.000 €) erhalten bis zu 80%. Die Grundförderung beträgt 30%, zusätzliche Boni gibt es nur für selbst genutzten Wohnraum. Bei einem Einfamilienhaus werden Kosten bis 28.000 € berücksichtigt. Stand: November 2026.',
  },
  {
    question: 'Lohnt sich eine Solaranlage in Deutschland?',
    answer:
      'Ja — Photovoltaik lohnt sich in vielen Regionen Deutschlands. Entscheidend sind Dachausrichtung, Verschattung, Stromverbrauch und Eigenverbrauchsanteil. Eine typische 10-kWp-Anlage amortisiert sich häufig innerhalb weniger Jahre und liefert danach langfristig günstigen Strom.',
  },
  {
    question: 'Was ist ein individueller Sanierungsfahrplan (iSFP)?',
    answer:
      'Der iSFP ist ein staatlich geförderter Beratungsbericht, der Ihnen Schritt für Schritt zeigt, wie Sie Ihr Gebäude energetisch sanieren können. Die Energieberatung mit iSFP kann über das BAFA mit 50% Zuschuss bis zu den geltenden Höchstbeträgen gefördert werden, wenn sie durch einen Energieeffizienz-Experten aus der dena-Expertenliste erfolgt.',
  },
] as const;

// ── How it works steps ──
export const STEPS = [
  {
    number: '01',
    title: 'Gebäude und Bedarf beschreiben',
    description: 'Je nach Kategorie beantworten Sie Fragen zu Dach und Stromverbrauch, Heizung und Wohnfläche oder Sanierungszustand und Beratungsziel.',
  },
  {
    number: '02',
    title: 'Standort und Kontakt angeben',
    description: 'Danach geben Sie Ihre Postleitzahl, Ihren Namen, Ihre E-Mail-Adresse und Telefonnummer an.',
  },
  {
    number: '03',
    title: 'Vergleich starten',
    description: 'Lesen Sie die Datenschutzhinweise und senden Sie Ihre Angaben für den kostenlosen und unverbindlichen Vergleich an GrünCheck.',
  },
] as const;
