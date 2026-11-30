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
