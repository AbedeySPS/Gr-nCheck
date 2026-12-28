/// <reference types="astro/client" />

interface ImportMetaEnv {
  readonly AROUNDHOME_API_URL?: string;
  readonly AROUNDHOME_PARTNER_ID?: string;
  readonly AROUNDHOME_ENABLED?: string;
  readonly AROUNDHOME_TEST_MODE?: string;
  readonly AROUNDHOME_CONTRACT_CONFIRMED?: string;
  readonly AROUNDHOME_LIVE_APPROVED?: string;
  readonly AROUNDHOME_TIMEOUT_MS?: string;
  /** Supabase-Projekt-URL, z.B. https://xxxxx.supabase.co. Nur serverseitig. */
  readonly SUPABASE_URL: string;
  /**
   * Supabase Service-Role-Key. Umgeht Row Level Security vollständig —
   * ausschließlich in src/pages/api/* verwenden, niemals im Client-Bundle.
   */
  readonly SUPABASE_SERVICE_ROLE_KEY: string;
  /**
   * GA4-Measurement-ID (Format G-XXXXXXX) für das serverseitige Measurement
   * Protocol. Bewusst OHNE PUBLIC_-Präfix: Clientseitig wird GA4 allein über
   * den GTM-Container geladen, dort steht die ID als Konstante.
   */
  readonly GA4_MEASUREMENT_ID?: string;
  /**
   * GA4 Measurement Protocol API Secret.
   * GA4 → Verwaltung → Datenstreams → Measurement Protocol.
   * Geheim halten — nur serverseitig verwenden.
   */
  readonly GA4_API_SECRET?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

interface Window {
  /**
   * Öffnet den Cookie-Banner erneut, damit die Einwilligung widerrufen oder
   * geändert werden kann (DSGVO-Anforderung). Registriert von CookieBanner.tsx,
   * ausgelöst über [data-consent-open] in AnalyticsInit.astro.
   */
  gruencheckOpenConsent?: () => void;
  /** Lädt GTM einmalig. Erst nach Einwilligung aufrufen. Definiert im BaseLayout. */
  gruencheckLoadGtm?: () => void;
  /** true, sobald GTM auf dieser Seite geladen wurde. */
  gruencheckGtmLoaded?: boolean;
  /** Consent-Mode-Stub aus dem BaseLayout. */
  gtag?: (...args: unknown[]) => void;
  dataLayer?: unknown[];
}
