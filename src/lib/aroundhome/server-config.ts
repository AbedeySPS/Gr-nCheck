import { readConfig } from './client';
// DEV fallback follows the existing Supabase pattern; production secrets are runtime-only.
export function serverConfig() {
  return readConfig({
    AROUNDHOME_API_URL:
      process.env.AROUNDHOME_API_URL ??
      (import.meta.env.DEV ? import.meta.env.AROUNDHOME_API_URL : undefined),
    AROUNDHOME_PARTNER_ID:
      process.env.AROUNDHOME_PARTNER_ID ??
      (import.meta.env.DEV ? import.meta.env.AROUNDHOME_PARTNER_ID : undefined),
    AROUNDHOME_ENABLED:
      process.env.AROUNDHOME_ENABLED ??
      (import.meta.env.DEV ? import.meta.env.AROUNDHOME_ENABLED : undefined),
    AROUNDHOME_TEST_MODE:
      process.env.AROUNDHOME_TEST_MODE ??
      (import.meta.env.DEV ? import.meta.env.AROUNDHOME_TEST_MODE : undefined),
    AROUNDHOME_CONTRACT_CONFIRMED:
      process.env.AROUNDHOME_CONTRACT_CONFIRMED ??
      (import.meta.env.DEV ? import.meta.env.AROUNDHOME_CONTRACT_CONFIRMED : undefined),
    AROUNDHOME_LIVE_APPROVED:
      process.env.AROUNDHOME_LIVE_APPROVED ??
      (import.meta.env.DEV ? import.meta.env.AROUNDHOME_LIVE_APPROVED : undefined),
    AROUNDHOME_TIMEOUT_MS:
      process.env.AROUNDHOME_TIMEOUT_MS ??
      (import.meta.env.DEV ? import.meta.env.AROUNDHOME_TIMEOUT_MS : undefined),
  });
}
