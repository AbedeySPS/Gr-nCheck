// PLZ-Vorbelegung der Anfrageformulare.
//
// Die Startseite legt die eingegebene PLZ vor der Weiterleitung in den
// sessionStorage. Die Formulare lesen sie beim Mounten genau einmal aus und
// entfernen den Schlüssel danach, damit ein späterer Besuch leer startet.

export const PLZ_PREFILL_KEY = 'gruencheck_plz';

/**
 * Liest eine gültige 5-stellige PLZ aus dem sessionStorage und entfernt den
 * Schlüssel. Gibt `null` zurück, wenn nichts (Gültiges) hinterlegt ist oder
 * sessionStorage nicht verfügbar ist (SSR, privater Modus, blockierter Speicher).
 */
export function readPrefillPlz(): string | null {
  try {
    if (typeof window === 'undefined' || !window.sessionStorage) return null;
    const value = window.sessionStorage.getItem(PLZ_PREFILL_KEY);
    if (value === null) return null;
    window.sessionStorage.removeItem(PLZ_PREFILL_KEY);
    return /^\d{5}$/.test(value) ? value : null;
  } catch {
    return null;
  }
}

const PLZ_AUS_RECHNER_KEY = 'gruencheck_plz_rechner';

/**
 * Übergabe vom Einsparrechner: Die Postleitzahl ist schon bekannt. Das Formular lässt den eigenen
 * Schritt dafür weg und zeigt sie erst bei der Adresse.
 */
export function merkePlzAusRechner(plz: string): void {
  try {
    window.sessionStorage.setItem(PLZ_PREFILL_KEY, plz);
    window.sessionStorage.setItem(PLZ_AUS_RECHNER_KEY, '1');
  } catch {
    // Ohne Speicherzugriff fragt das Formular wie gewohnt nach der Postleitzahl
  }
}

/** Kommt der Besucher aus dem Rechner? Liest den Vermerk genau einmal. */
export function readKommtAusRechner(): boolean {
  try {
    const ja = window.sessionStorage.getItem(PLZ_AUS_RECHNER_KEY) === '1';
    window.sessionStorage.removeItem(PLZ_AUS_RECHNER_KEY);
    return ja;
  } catch {
    return false;
  }
}
