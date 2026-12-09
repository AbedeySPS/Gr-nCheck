import { SITE } from "../constants";
import {
  CONSENT_TEXT,
  CONSENT_VERSION,
  supportedFormVersion,
  PRODUCTS,
  UUID,
  UUID32,
  questions,
  type Category,
  type ProductId,
} from "./shared";
import { FORM_QUESTIONS, FIXED_ANSWERS } from "./questions";
import type { AnfrageDaten } from "../anfrage-validation";
import { normalizePhone } from "../phone";
import { buildNote, type LeadAttribution } from "./note";

export { normalizePhone };

/**
 * Die API-Doku nennt "DE" (Tabelle) und "de" (Beispiele). Produktiv gilt "DE";
 * "de" ist nur für explizite Testleads über das Operator-Skript zulässig.
 */
export type CountryCode = "DE" | "de";

export interface AnswerSet {
  /** Aroundhome-Frage-UUID → genau eine Antwort-UUID. */
  questions: Record<string, string[]>;
}
export interface InquiryPayload {
  inquiry: {
    partner_id: number;
    product: { id: ProductId };
    contact: {
      email: string;
      first_name: string;
      last_name: string;
      zip_code: string;
      phone: string;
      /** Laut API optional; wird weggelassen, wenn leer (nur Operator-Testleads). */
      address?: string;
      city?: string;
      country_code: CountryCode;
    };
    questions: Record<string, string[]>;
    tracking: {
      subid: string;
      origin_url: string;
      cross_selling: false;
      door_to_door: false;
    };
    /** Notizfeld: Quelle und telefonische Vorqualifizierung (siehe note.ts). */
    note: string;
    language_code: "de";
  };
}
export interface IntegrationInput {
  formVersion: string;
  submissionKey: string;
  answers: AnswerSet;
  consent: boolean;
}
/**
 * Prüft Formularversion, Einwilligung und jede Formularantwort gegen
 * FORM_QUESTIONS und baut daraus die Aroundhome-Antworten. Wirft mit einer
 * nutzerlesbaren Meldung, wenn etwas nicht passt.
 */
export function validateIntegration(
  body: Record<string, unknown>,
  category: Category,
  core: AnfrageDaten,
): IntegrationInput {
  if (!supportedFormVersion(body.formVersion))
    throw new Error("Bitte laden Sie das Formular neu.");
  if (typeof body.submissionKey !== "string" || !UUID.test(body.submissionKey))
    throw new Error("Ungültiger Anfrage-Schlüssel.");
  if (typeof body.aroundhomeConsentAccepted !== "boolean")
    throw new Error("Aroundhome-Einwilligung fehlt.");
  const consent = body.aroundhomeConsentAccepted;
  if (consent && body.aroundhomeConsentVersion !== CONSENT_VERSION)
    throw new Error("Bitte prüfen Sie die aktuelle Aroundhome-Einwilligung.");
  const answers: AnswerSet = { questions: {} };
  for (const q of FORM_QUESTIONS[category]) {
    const choice = q.choices.find((c) => c.value === core.kategorie[q.field]);
    if (!choice) throw new Error("Ungültiger Formularwert.");
    if (q.aroundhome && choice.aroundhome)
      answers.questions[q.aroundhome] = [choice.aroundhome];
  }
  for (const [questionId, answerId] of Object.entries(FIXED_ANSWERS[category]))
    answers.questions[questionId] = [answerId];
  return {
    formVersion: body.formVersion as string,
    submissionKey: body.submissionKey.toLowerCase(),
    consent,
    answers,
  };
}
export function integrationColumns(
  input: IntegrationInput,
  now = new Date(),
): Record<string, unknown> {
  return {
    submission_key: input.submissionKey,
    form_version: input.formVersion,
    aroundhome_answers: input.answers,
    aroundhome_consent: input.consent,
    aroundhome_consent_at: input.consent ? now.toISOString() : null,
    aroundhome_consent_version: input.consent ? CONSENT_VERSION : null,
    aroundhome_consent_text: input.consent ? CONSENT_TEXT : null,
    recipient: input.consent ? "aroundhome" : "internal",
    aroundhome_status: input.consent ? "pending" : null,
  };
}
export interface StoredLead extends LeadAttribution {
  id: string;
  created_at: string;
  status: string;
  recipient: string;
  form_version: string;
  aroundhome_consent: boolean;
  aroundhome_consent_at: string | null;
  aroundhome_consent_version: string | null;
  aroundhome_consent_text: string | null;
  aroundhome_revoked_at: string | null;
  aroundhome_answers: AnswerSet;
  aroundhome_status: string | null;
  aroundhome_uuid: string | null;
  aroundhome_attempts: number;
  email: string;
  vorname: string;
  nachname: string;
  plz: string;
  telefon: string;
  strasse: string;
  ort: string;
  telefon_vorqualifiziert_am?: string | null;
}
export function eligible(lead: StoredLead, now = Date.now()): boolean {
  const created = Date.parse(lead.created_at),
    consentAt = Date.parse(lead.aroundhome_consent_at ?? "");
  return (
    lead.aroundhome_consent === true &&
    lead.aroundhome_consent_version === CONSENT_VERSION &&
    lead.aroundhome_consent_text === CONSENT_TEXT &&
    Number.isFinite(consentAt) &&
    consentAt >= created - 1000 &&
    consentAt <= now &&
    !lead.aroundhome_revoked_at &&
    lead.recipient === "aroundhome" &&
    lead.status !== "vermittelt" &&
    supportedFormVersion(lead.form_version) &&
    Number.isFinite(created) &&
    now >= created &&
    now - created <= 14 * 86400000 &&
    !lead.aroundhome_uuid &&
    lead.aroundhome_attempts < 3
  );
}
export function buildPayload(
  category: Category,
  lead: StoredLead,
  partnerId: number,
  countryCode: CountryCode = "DE",
): InquiryPayload {
  const payload: InquiryPayload = {
    inquiry: {
      partner_id: partnerId,
      product: { id: PRODUCTS[category].id },
      contact: {
        email: lead.email,
        first_name: lead.vorname,
        last_name: lead.nachname,
        zip_code: lead.plz,
        phone: normalizePhone(lead.telefon),
        ...(lead.strasse.trim() ? { address: lead.strasse } : {}),
        ...(lead.ort.trim() ? { city: lead.ort } : {}),
        country_code: countryCode,
      },
      questions: lead.aroundhome_answers.questions,
      tracking: {
        subid: lead.id,
        // Aroundhome zeigt die URL den Kundenberatern als Herkunftsportal und
        // möchte die lesbare Domain statt Punycode (Mail vom 30.11.2026).
        origin_url: SITE.displayUrl,
        cross_selling: false,
        door_to_door: false,
      },
      // Supabase liefert DATE ohne Uhrzeit. Mit UTC-Mitternacht bleibt der
      // Kalendertag auch bei der Formatierung in Europe/Berlin erhalten.
      note: buildNote(
        lead,
        lead.telefon_vorqualifiziert_am
          ? new Date(`${lead.telefon_vorqualifiziert_am}T00:00:00Z`)
          : null,
      ),
      language_code: "de",
    },
  };
  validatePayload(payload);
  return payload;
}
export function validatePayload(payload: InquiryPayload): void {
  const i = payload.inquiry;
  if (
    !Number.isSafeInteger(i.partner_id) ||
    i.partner_id <= 0 ||
    ![30, 586, 817].includes(i.product.id)
  )
    throw new Error("Invalid product/partner");
  const c = i.contact;
  if (
    ![c.first_name, c.last_name, c.email, c.zip_code, c.phone].every(
      (v) => typeof v === "string" && v.trim() !== "" && v.length <= 200,
    ) ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c.email) ||
    !/^\d{5}$/.test(c.zip_code) ||
    !/^\+[1-9]\d{6,14}$/.test(c.phone) ||
    (c.country_code !== "DE" && c.country_code !== "de") ||
    i.language_code !== "de" ||
    i.tracking.origin_url !== SITE.displayUrl ||
    !UUID.test(i.tracking.subid) ||
    typeof i.note !== "string" ||
    !i.note.startsWith("Quelle: ") ||
    i.note.length > 1000
  )
    throw new Error("Invalid contact/tracking");
  if (
    !i.questions ||
    typeof i.questions !== "object" ||
    Array.isArray(i.questions) ||
    "texts" in i
  )
    throw new Error("Invalid answers");
  for (const [id, values] of Object.entries(i.questions)) {
    const q = questions(i.product.id).find((q) => q.id === id);
    if (
      !UUID32.test(id) ||
      !q ||
      !Array.isArray(values) ||
      values.length !== 1 ||
      !q.answers.some((a) => a.id === values[0])
    )
      throw new Error("Invalid catalog mapping");
  }
}
