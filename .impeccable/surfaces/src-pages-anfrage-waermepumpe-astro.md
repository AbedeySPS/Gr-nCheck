---
version: 1
slug: "src-pages-anfrage-waermepumpe-astro"
primary_target: "src/pages/anfrage-waermepumpe.astro"
related_targets: ["src/components/react/HeatPumpQuoteForm.tsx","src/lib/aroundhome/heat-pump-questions.ts"]
---

# Wärmepumpen-Anfrage

Mode: Operate. Scope: /anfrage-waermepumpe and its questionnaire and API mapping.
Audience: German property owners researching a heat pump, frequently on mobile and without technical documents at hand. Sie voice; short questions; preserve German catalog meanings. Contact details come after project questions. Aroundhome permission remains separate and optional.

## Direction contract

THESIS: One decision per screen, following Aroundhome's heat-pump questionnaire, with the API PDF supplying answer IDs and the building-age and renovation branch.

OWN-WORLD: Extend GrünCheck's Outfit type, zinc surfaces, emerald selection cards and actions, native radio inputs, generous touch targets and rounded form container. Preserve the existing site identity.

STORY: Describe current heating, preferred heat pump, building and age, conditional renovation, heated area, heat distribution, current hot water, timing and decision authority; then postcode, name/email, telephone, address and review. Unsupported uncertainty never becomes a fabricated API answer.

FIRST VIEWPORT: Compact page title above a centered 42rem form; back control and live step count, progress, one large question, readable answer cards, explicit Weiter action, and cost/unbinding statements. Mobile is one column. The signature interaction is a building-year change that removes irrelevant renovation data and updates the remaining steps.

FORM: User-pinned Aroundhome sequence adapted to the existing GrünCheck form system. No visual-world roll or replacement. Existing radio-card interaction is confirmed by Weiter; no timed auto-advance.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

## Mapping decisions

- Product 586; future heating fixed to Wärmepumpe by this route.
- PDF exact IDs/ranges retained; current hot water replaces the old future yes/no question.
- Legacy warmwasser column receives nicht-abgefragt in heat-pump v2 only; legacy forms remain accepted.
- Renovation shown for pre-1978 and 1978–1994 buildings, removed for newer buildings.
- Heat-pump type and renovation remain optional; unknown hot water uses the documented answer. Omitted options carry no made-up IDs.
- Completed buildings from 2025 onward carry the existing explicit mapping gap and stay in internal review; never mapped to Neubau or 2002–2024.
- No partner test lead, live dispatch, deployment, legal wording change, or fabricated proof claims requested by this task.
