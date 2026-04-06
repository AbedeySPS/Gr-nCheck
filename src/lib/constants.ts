// ── Kundendaten ──
export const SITE = {
  name: 'GrünCheck',
  industry: 'Vergleichsportal für Solarnlagen-, Wärmepumpen und Energieberater anbieter',
  city: 'Nürnberg',
  url: 'https://www.example.de', // TODO: Anpassen
  email: 'info@example.de',       // TODO: Anpassen
  phone: '+49-XXX-XXXXXXX',       // TODO: Anpassen
} as const;

// ── Navigation ──
export const NAV_ITEMS = [
  { label: 'Leistungen', href: '#leistungen' },
  { label: 'Über uns', href: '#ueber-uns' },
  { label: 'Kontakt', href: '#kontakt' },
] as const;
