// Telefonnummer-Normalisierung – gemeinsam für Formular (Browser) und Server.
// Nationale DE-Nummern werden zu +49, 0049 zu +; eine vorhandene internationale
// Vorwahl bleibt erhalten. Ergebnis im E.164-Format.

export function normalizePhone(raw: string): string {
  if (!/^\+?[\d\s()/.-]+$/.test(raw)) throw new Error('Invalid phone');
  const stripped = raw.replace(/[\s()/.-]/g, '');
  const international = stripped.startsWith('00') ? '+' + stripped.slice(2) : stripped;
  const phone = international.startsWith('+')
    ? international
    : '+49' + international.replace(/^0/, '');
  if (!/^\+[1-9]\d{6,14}$/.test(phone)) throw new Error('Invalid phone');
  return phone;
}

export function isValidPhone(raw: string): boolean {
  try {
    normalizePhone(raw);
    return true;
  } catch {
    return false;
  }
}
