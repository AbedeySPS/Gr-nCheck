/// <reference types="astro/client" />

interface ImportMetaEnv {
  /** Supabase-Projekt-URL, z.B. https://xxxxx.supabase.co. Nur serverseitig. */
  readonly SUPABASE_URL: string;
  /**
   * Supabase Service-Role-Key. Umgeht Row Level Security vollständig —
   * ausschließlich in src/pages/api/* verwenden, niemals im Client-Bundle.
   */
  readonly SUPABASE_SERVICE_ROLE_KEY: string;
  /** Google-Analytics-Measurement-ID. Optional; ohne Wert werden keine Events gesendet. */
  readonly PUBLIC_GA_MEASUREMENT_ID?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
