// Browser-safe catalog and consent definitions. No credentials here.
import catalog from "./catalog.json";

export type ProductId = 30 | 586 | 817;
export type Category = "photovoltaik" | "waermepumpe" | "energieberatung";
export interface Answer {
  id: string;
  label: string;
  page: number;
}
export interface Question {
  id: string;
  label: string;
  page: number;
  answers: Answer[];
}
/** Kurzes Formular mit den ursprünglichen GrünCheck-Fragen (siehe questions.ts). */
export const FORM_VERSION = "aroundhome-2026-11-25-v3";
export function supportedFormVersion(version: unknown): boolean {
  return version === FORM_VERSION;
}
export const CONSENT_VERSION = "aroundhome-2026-12-02-v3";
// DRAFT: must be reviewed legally and by Aroundhome before external tests/live activation.
export const CONSENT_TEXT =
  "Ich willige freiwillig ein, dass GrünCheck meine Kontakt- und Objektangaben zur Vermittlung passender Angebote an Aroundhome (be Around) weitergibt. Dazu gehören die Quelle meiner Anfrage und die Angabe, ob und an welchem Tag GrünCheck meine Anfrage telefonisch vorqualifiziert hat. Aroundhome darf mich dazu telefonisch und per E-Mail kontaktieren und meine Anfrage an geeignete Fachunternehmen zur Angebotserstellung vermitteln. Ich kann diese Einwilligung jederzeit mit Wirkung für die Zukunft über info@grüncheck.de widerrufen. Ohne diese Einwilligung wird meine Anfrage ausschließlich bei GrünCheck bearbeitet.";
export const UUID32 = /^[a-f0-9]{32}$/i;
export const UUID =
  /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;
export const PRODUCTS: Record<
  Category,
  { id: ProductId; table: string; route: string }
> = {
  photovoltaik: {
    id: 30,
    table: "solar_anfragen",
    route: "/anfrage-photovoltaik",
  },
  waermepumpe: {
    id: 586,
    table: "waermepumpen_anfragen",
    route: "/anfrage-waermepumpe",
  },
  energieberatung: {
    id: 817,
    table: "energieberatung_anfragen",
    route: "/anfrage-energieberatung",
  },
};
export function questions(product: ProductId): Question[] {
  return catalog[String(product) as keyof typeof catalog];
}
export function question(product: ProductId, id: string): Question {
  const found = questions(product).find((q) => q.id === id);
  if (!found) throw new Error("Unknown catalog question");
  return found;
}
