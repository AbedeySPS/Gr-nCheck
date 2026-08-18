// ── Kundendaten ──
export const SITE = {
  name: 'GrünCheck',
  tagline: 'Erneuerbare Energie vergleichen & sparen',
  industry: 'Vergleichsportal für Solaranlagen, Wärmepumpen und Energieberatung',
  city: 'Deutschland',
  url: 'https://www.xn--grncheck-75a.de',
  email: 'info@gruencheck.de',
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
      'Vergleichen Sie geprüfte Solaranlagen-Anbieter in Ihrer Region. Von der Planung über die Installation bis zur Wartung — wir helfen Ihnen, den richtigen Partner für Ihre Photovoltaikanlage zu finden.',
    benefits: [
      'Bis zu 30% Stromkosten sparen',
      'Staatliche Förderung nutzen',
      'Überschuss ins Netz einspeisen',
      'Kombination mit Batteriespeicher',
    ],
    stats: { value: '23', unit: 'geprüfte Anbieter', suffix: '+' },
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
    stats: { value: '18', unit: 'geprüfte Anbieter', suffix: '+' },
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
    stats: { value: '12', unit: 'geprüfte Berater', suffix: '+' },
    color: 'emerald',
  },
] as const;

// ── Stats ──
export const STATS = [
  { value: '53', suffix: '+', label: 'Geprüfte Anbieter' },
  { value: '1.284', suffix: '', label: 'Erfolgreiche Vergleiche' },
  { value: '4,8', suffix: '★', label: 'Kundenbewertung' },
  { value: '100', suffix: '%', label: 'Kostenlos & unverbindlich' },
] as const;

// ── FAQ ──
export const FAQ_ITEMS = [
  {
    question: 'Wie funktioniert GrünCheck?',
    answer:
      'GrünCheck ist ein kostenloses Vergleichsportal: Sie wählen die gewünschte Kategorie (Solar, Wärmepumpe oder Energieberatung), geben Ihre Postleitzahl ein und erhalten innerhalb kurzer Zeit passende, geprüfte Anbieter aus Ihrer Region.',
  },
  {
    question: 'Was kostet der Vergleich auf GrünCheck?',
    answer:
      'Unser Service ist für Verbraucher vollständig kostenlos und unverbindlich. Sie zahlen nichts für den Vergleich und sind zu nichts verpflichtet. Die Finanzierung erfolgt durch Provisionen der Anbieter, wenn ein Vertrag zustande kommt.',
  },
  {
    question: 'Wie werden die Anbieter auf GrünCheck geprüft?',
    answer:
      'Wir prüfen jeden Anbieter sorgfältig: Gewerbeschein, Fachbetrieb-Zertifizierungen, Bewertungen, Versicherungsschutz und Referenzprojekte. Nur geprüfte Betriebe werden in unserer Datenbank gelistet.',
  },
  {
    question: 'Welche Regionen werden abgedeckt?',
    answer:
      'GrünCheck arbeitet deutschlandweit mit geprüften Fachbetrieben und Energieberatern. Geben Sie einfach Ihre Postleitzahl ein, damit wir passende Anbieter in Ihrer Region finden.',
  },
  {
    question: 'Wie hoch ist die staatliche Förderung für Wärmepumpen?',
    answer:
      'Über das Bundesförderungsprogramm für effiziente Gebäude (BEG) erhalten Sie bis zu 70% der Investitionskosten gefördert. Die genaue Höhe hängt von Ihrer Einkommenssituation, dem Gebäudetyp und der Art der Wärmepumpe ab. Unsere Anbieter beraten Sie kostenfrei.',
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
    title: 'Kategorie wählen',
    description: 'Solaranlage, Wärmepumpe oder Energieberatung — wählen Sie, was Sie interessiert.',
  },
  {
    number: '02',
    title: 'PLZ eingeben',
    description: 'Geben Sie Ihre Postleitzahl ein, damit wir Anbieter in Ihrer Nähe finden.',
  },
  {
    number: '03',
    title: 'Angebote vergleichen',
    description: 'Erhalten Sie passende, geprüfte Anbieter und holen Sie sich kostenlose Angebote.',
  },
] as const;
