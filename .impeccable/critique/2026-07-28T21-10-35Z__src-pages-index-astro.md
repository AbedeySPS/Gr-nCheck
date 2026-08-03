---
target: the complete homepage
total_score: 19
max_score: 40
na_heuristics: 
p0_count: 3
p1_count: 4
timestamp: 2026-07-28T21-10-35Z
slug: src-pages-index-astro
---
Method: dual-agent (A: aa7bb58f4ca925f5a · B: a4edd1a2c4c8f4101)

Target: the complete homepage — `src/pages/index.astro` and every component it composes. Mode: **Persuade** — but a Persuade surface for a product whose entire differentiator is *not* behaving like a lead funnel.

## Design Health Score

| # | Heuristic | Score | Key Issue |
|---|-----------|-------|-----------|
| 1 | Visibility of System Status | 2 | Calculator step dots are genuinely good; nothing anywhere tells the user that a category card opens a **9-step form**. `client:visible` cards look clickable before they hydrate. |
| 2 | Match System / Real World | 2 | Fluent Sie-form German, then `Services.astro:44` breaks to **du** ("aus deiner Region"). kWp, Eigenverbrauch, Einspeisung and JAZ drive the result panel with no definition anywhere near the calculator. |
| 3 | User Control and Freedom | 2 | "Neu berechnen" (`SavingsCalculator.tsx:450`) calls `onBack()` — it ejects to the PV/WP chooser instead of step 1. The label lies. 150ms auto-advance commits a mis-tap instantly. |
| 4 | Consistency and Standards | 1 | Four labels for one destination; `CTA_HREFS.pv='/anfrage'` vs `heatpump='/anfrage-waermepumpe'`; "60 %" on screen vs "30%" in `constants.ts` for the same benefit; DESIGN.md broken by the page it was written to describe. |
| 5 | Error Prevention | 2 | Option-card-only input prevents typos — but two calculator questions silently discard the user's answer, an error he can never detect. |
| 6 | Recognition Rather Than Recall | 2 | Sublabels ("2.500 kWh / 2 Personen", "≈ mittleres Haus") are the best thing in the repo. Then the result CTA makes him re-select the category he just spent four steps establishing. |
| 7 | Flexibility and Efficiency | 2 | No deep-link into a category form from the result, no way to resume a calculation, and `#rechner` is linked from **nowhere on the site** — `NAV_ITEMS` has no Rechner entry. |
| 8 | Aesthetic and Minimalist Design | 2 | Two full-bleed green bands, the largest type on the page is a non-heading `<p>`, bullet points at `text-2xl` outweigh section descriptions at `text-base`, three near-duplicate 560px service blocks, and a KPI band carrying no information the user asked for. |
| 9 | Error Recovery | 2 | The calculator disclaimer is genuinely good. There is no error state anywhere else, and `SavingsCalculator.tsx:457` fails silently back to the step UI. |
| 10 | Help and Documentation | 2 | Strong, correctly-placed FAQ — and zero inline help inside the calculator, which hides the published parameters PRODUCT.md names as one of the only *provable* assets. |
| **Total** | | **19/40** | **Poor — major UX overhaul required** |

All ten heuristics apply. #7 and #10 are not `n/a` here: the homepage embeds a functional four-step calculator (an efficiency surface) and an on-page FAQ over BEG/BAFA/iSFP jargon (a help surface).

19/40 is below the 20–32 band most real interfaces land in, and correctly so. The page ships fabricated proof on a live commercial German site, a dead widget carrying a forbidden delivery promise, and a body that renders invisible without JavaScript.

## Design Specificity Verdict

**Not specific. A generic solar/heat-pump lead portal could ship this composition unchanged — and worse, five of the nine sections actively argue the opposite thesis from PRODUCT.md.**

**LLM assessment.** The scroll is the canonical German Vergleichsportal template, item for item: fixed header with a green CTA → full-viewport hero with photo + category widget → "In 3 Schritten" → dark KPI band with a star rating → three zig-zag category blocks → FAQ → green CTA band → four-column dark footer. Aroundhome, DAA and Selfmade Energy run this same skeleton. The Stats band is not merely category-default — it is the *signature move of the anti-reference*, reproduced faithfully and filled with invented numbers.

Three moments are authored for this product, and only three:

1. `index.astro:83` — "Ohne Eintragung von Nummer oder Mail". Nine words that could not be lifted onto a competitor's site.
2. The calculator itself — a working estimator on the homepage with recognition-based option cards.
3. `SavingsCalculator.tsx:219-232` — a disclaimer that names its own assumptions, and a result label that flips to "Mögliche Mehrkosten pro Jahr" when a heat pump loses money.

Everything else is the category. And the page cannot decide what it is: section 2 says "rechnen bevor Sie irgendetwas hergeben," while sections 1, 4, 5, 6 and 8 say "we have a big vetted network, request offers now." **Eight buttons route to `/anfrage`. Zero navigation entries point to the Rechner** — `index.astro:65` declares `id="rechner"` and nothing on the site links to it. The differentiator is present but unnavigable; the thing being differentiated *against* owns the nav, the header CTA, the KPI band and every section CTA.

**Deterministic scan.** `detect.mjs` returned **12 findings** (exit 2 on the component directories, exit 0 on `index.astro` and `BaseLayout.astro`):

- `gray-on-color` ×9 — all in `SolarQuoteForm` / `HeatPumpQuoteForm` / `EnergyConsultingQuoteForm`, which the homepage does not import. **False positives for this target**, and the framing is inverted anyway: `zinc-900` on `emerald-50` computes to ~15:1.
- `bounce-easing` — `Hero.astro:70`, Tailwind `animate-bounce` on the scroll chevron. Right location, wrong reason: the real defect is that it is an **infinite** animation with no `prefers-reduced-motion` guard.
- `codex-grid-background` — `CTASection.astro:8`. Partially wrong: the code is a *dot* field (`radial-gradient(circle, white 1px …)` at 32px), not the hairline line-grid the rule describes. The "decorative tiled background" observation still stands; the classification doesn't.
- `design-system-font-size` — `Header.astro:20`, `text-[24px]`. **Confirmed, not a false positive**: DESIGN.md's ramp is 72/57.6/36/18/16/14/12px; 24px is genuinely absent.

The detector's clean bill on `index.astro` is a **coverage gap, not a pass**. Its ruleset does not cover contrast, landmark naming, focus management, or no-JS degradation — where the page's actual failures are. The static sweep found six citable issues in `index.astro` alone, and the most severe defect on the page originates in the file the detector also called clean (`BaseLayout.astro:88-101`).

**Visual overlays: none.** No browser automation is exposed in this session and neither Playwright nor Puppeteer is installed. **No script was injected and no user-visible overlay exists.** Assessment B substituted rendered-HTML evidence from a local dev server instead (heading outline, image/alt/landmark inventory, hydration strategies, JSON-LD, computed contrast from the actual rendered oklch tokens).

## Overall Impression

There is a real product buried in here, and the page is actively hiding it.

The Einsparrechner is the only thing GrünCheck has that Aroundhome doesn't, and it is genuinely well built — one question per screen, recognition instead of recall, an honest disclaimer, and a result panel willing to tell you a heat pump would cost you money. That last detail is the product's stated principle #2 compiled into code, and no lead portal on the market does it.

Then the page wraps that instrument in the exact costume of the thing it's differentiating against: an invented 4,8★ rating with 312 nonexistent reviews, a "geprüft" claim repeated five times over a vetting process that isn't practiced, and eight buttons all funnelling to the same contact form. The visitor PRODUCT.md describes — a 58-year-old in Franken who came here specifically to avoid five sales calls — reaches the Stats band and his portal-radar fires. Everything after that reads as confirmation.

**The single biggest opportunity: delete the borrowed proof and let the calculator be the homepage.** The published calculation parameters, the free-and-non-binding promise, and "der Rechner funktioniert ohne Kontaktdaten" are the only provable assets there are. They are also, as it happens, a better argument than the fake ones.

## What's Working

1. **The option-card mechanic with sublabels** — `SavingsCalculator.tsx:114-152` with `calculatorConfig.ts:71-74,171-181`. "2.500 kWh / 2 Personen"; "2.000 Liter / ≈ mittleres Haus". This solves the exact constraint PRODUCT.md names — the user doesn't have his consumption figures to hand — by converting an unanswerable number into a recognition task he can complete from the sofa. Full-card targets, one question per screen, back on every step. It is the only component authored for the real person rather than the category.

2. **The disclaimer, and the negative case** — `SavingsCalculator.tsx:219-232`. It names its own assumptions (Energiepreise, Wirkungsgrade, Jahresarbeitszahlen) *and* the variables that break them (Vorlauftemperatur, Dämmstandard, Nutzerverhalten). Then `getSavingsDisplay` flips the label to "Mögliche Mehrkosten pro Jahr" when the heat pump loses money — voluntarily surfacing a result that costs a conversion.

3. **The FAQ block** — `index.astro:127-158`. The 40/60 sticky split is the page's one genuinely asymmetric, confident layout, and the content gets BEG, BAFA, iSFP and the dena-Expertenliste factually right while defining iSFP for someone who has never heard of it. It reads as written by someone who knows the domain. (One answer is a liability — see P0 below.)

## Priority Issues

### [P0] Fabricated social proof on a live, indexable commercial site

**What.** `Stats.astro:3-6` — "53+ geprüfte Anbieter", "1.284 erfolgreiche Vergleiche", "4,8★ auf Basis von 312 Bewertungen". Plus the category counts at `Services.astro:49,75,101` (23+/18+/12+), the word "geprüft" at `Hero.astro:52` and `CTASection.astro:35`, and the vetting process described in the present tense at `FAQ.tsx:20-23` (Gewerbeschein, Zertifizierungen, Versicherungsschutz, Referenzprojekte). PRODUCT.md confirms **none of it exists**.

**Why it matters.** This is a live German commercial site claiming 312 nonexistent reviews and a vetting process it does not run — squarely §5 UWG irreführende geschäftliche Handlung, and §5a requires disclosing how consumer reviews are verified. That is the standard Abmahnung fact pattern. Beyond the legal exposure it is strategically self-defeating: the audience arrived *because* it distrusts portals, and this band is the portal tell. Telling detail — the JSON-LD at `BaseLayout.astro:29-45` and `index.astro:16-50` conspicuously omits `AggregateRating`. The schema knows the number can't be substantiated. The page shows it anyway.

**Fix.** Delete the Stats section from `index.astro:122`. Replace it with a band carrying the four provable things: the published calculation parameters (0,34 €/kWh, 950 kWh/kWp, 0,0778 €/kWh Einspeisevergütung, JAZ 3,0–3,8), "kostenlos & unverbindlich", "Rechner ohne Kontaktdaten", "Betreiber aus Nürnberg, kein Callcenter". Strip "geprüft" everywhere until a process exists. Rewrite `FAQ.tsx:20-23` to describe what is actually checked today.

**Suggested command:** `/impeccable clarify` for the copy and claims, then `/impeccable shape` for what replaces the band.

### [P0] Every category-specific CTA discards the category

**What.** `Header.astro:40`, `HowItWorks.astro:88`, `Services.astro:196` and `:241` (×3 each), `CTASection.astro:50`, and `calculatorConfig.ts:188` (`CTA_HREFS.pv`) all point at `/anfrage`, which renders the chooser "Was möchten Sie anfragen?". Clicking **"Wärmepumpen-Anbieter finden"** asks you which category you want. Finishing four PV calculator steps asks you which category you want. The heat-pump twin gets it right (`/anfrage-waermepumpe`); PV does not.

**Why it matters.** The highest-intent click on the page is answered with a question the user already answered. It is the single largest avoidable drop-off, and it makes the site feel like it wasn't listening — the exact charge the product levels at its competitors.

**Fix.** `CTA_HREFS.pv → '/anfrage-photovoltaik'`. In `Services.astro`, derive the href from `service.id`. Keep `/anfrage` only for the header and CTA band, where no category has been established.

**Suggested command:** `/impeccable harden`

### [P0] The homepage body is invisible without JavaScript

**What.** `.reveal` sets `opacity: 0` at `global.css:61-66` and is cleared only by the inline IntersectionObserver at `BaseLayout.astro:88-101`. **22 elements carry it**: the Einsparrechner copy, all three Services blocks, Stats, the FAQ header, the CTA band. There are zero `<noscript>` fallbacks. Only `prefers-reduced-motion` users are exempt (`global.css:77-83`). Any script failure, CSP change, or JS-less client sees a hero and then nothing.

**Why it matters.** This is a live soft launch with SEO as the acquisition channel. It is an availability bug on the entire page body, not a progressive-enhancement nicety.

**Fix.** Invert the default: `.reveal { opacity: 1 }`, and have a blocking inline script stamp `<html class="js">` before paint, with the offset applied only under `.js .reveal`. Content is visible by default and animates only when the machinery is proven present.

**Suggested command:** `/impeccable harden`

### [P1] A dead widget shipping a promise the business has explicitly not made

**What.** `ProviderSearch.tsx:100-197` is unreachable — `setStep` is only ever called with `'category'` (lines 55, 191) and `'success'` (line 65, inside `handleSubmit`, which is bound only in the unreachable `plz` branch). Nothing ever sets `'plz'`. The dead `success` branch at line 188 reads: *"Wir melden uns innerhalb von 24 Stunden mit passenden Anbietern für Ihre Region."* Meanwhile `constants.ts:127-128` (HowItWorks step 2, "PLZ eingeben") and `FAQ.tsx:12` both still describe the PLZ flow as how the product works.

**Why it matters.** Users are told a flow that doesn't exist, and a delivery promise PRODUCT.md explicitly forbids while lead follow-up is undecided sits one view-source away in a public bundle. The page documents a feature it removed.

**Fix.** Delete lines 46-70 and 100-197, drop `useState`, and convert the component to `.astro` — it is three anchors and needs neither React nor `client:idle`. Rewrite `STEPS[1]` and FAQ answer 1 to describe the flow that actually ships.

**Suggested command:** `/impeccable distill`

### [P1] Two of four calculator questions change nothing

**What.** `calculatePv` (`calculatorConfig.ts:211-233`) reads only `systemSize` and `consumption`. `roofArea` and `buildingType` are collected and discarded. `calculateHeatPump` ignores `buildingType`. Heat-pump step 3's own subtitle concedes the purpose: *"Diese Angabe hilft später bei der Einordnung Ihrer Anfrage"* (`:144`).

**Why it matters.** It doubles the length of the calculator for the audience least willing to fill things in, and it quietly breaks product principle #1 — the user is being profiled while he believes he is calculating, inside the one surface that is supposed to demand nothing. A stress tester finds it in one comparison: 30 m² and 100 m² produce identical results.

**Fix.** Either make `roofArea` constrain the selectable `systemSize` (≈1 kWp per 5 m², the honest relationship) and cut `buildingType` — or ship a two-step PV calculator. **"Zwei Fragen, dann Ihre Zahl"** is a far stronger differentiator than four questions for the same output.

**Suggested command:** `/impeccable distill`

### [P1] Green is the decoration, not the seal — and the colours that may not act, act

**What.** DESIGN.md caps green at ~10% of a resting page and reserves it for confirmation. The page runs a full `bg-emerald-700` band (`index.astro:65` — the tallest section on the page), a full `bg-emerald-600` CTA band (`CTASection.astro:4`), three emerald words in the H1, plus emerald eyebrows, buttons, icon tiles and checkmarks. Nothing in either band is confirmed. Simultaneously the Ein-Stimmen-Regel breaks the other way: `Services.astro:242` renders the action link in **amber-600 / sky-600**, and `:187` renders the confirmation checkmarks — the motif DESIGN.md calls the second Markenzeichen — in **amber-300 / sky-300**.

Also broken, verified: two Papier bands abutting (`Services.astro:130` → `index.astro:127`), two dark Zäsuren in a row (`CTASection` `bg-emerald-600` → `Footer` `bg-zinc-950`), the Augenbrauen-Regel missing on four of nine sections, and four three-equal-card grids against DESIGN.md's two sanctioned exceptions.

**Why it matters.** "Das Prüfsiegel" is the visual argument for "we are not a lead portal." It is not being made. The page reads as a loud green portal — the stated anti-reference — while the one colour that should mean "confirmed" has been handed to two colours that were forbidden from acting.

**Fix.** Put the Einsparrechner on Leinen (`zinc-50`) with the calculator card as the only floating white surface; keep exactly one green band (the CTA); recolour all Services action links to `emerald-600` and all confirmation checkmarks to `emerald-500`.

**Suggested command:** `/impeccable colorize`

### [P1] The mobile hero shows a photo instead of the product

**What.** `Hero.astro:12` places the image column first in source order. On a 375×667 phone the first screen below the fixed header is a **352px stock photo plus three words**; the H1 at `:44` begins around y≈510 — below the fold on every phone under ~800px. The scroll hint that would rescue the visitor (`:68`) is pinned to `bottom-6` of a section that grows to ~1100px on mobile, i.e. ~450px below the fold itself.

Compounding it: the three trust points (Kostenlos / Unverbindlich / Keine Weitergabe an Dritte) sit under the *photo*, in the opposite column from the offer they qualify — ~700px of separation on desktop. That is the page's most load-bearing reassurance, placed where it reassures nothing.

**Why it matters.** PRODUCT.md says the audience is "häufig mobil" and in the orientation phase. Their first screen currently answers no question.

**Fix.** `order-2 lg:order-1` on the image column; reduce the mobile image to `h-56`; move the three trust points directly beneath the ProviderSearch widget where they qualify the actual ask.

**Suggested command:** `/impeccable adapt`

### [P2] Accessibility cluster: contrast, focus, touch targets, reduced motion

**Contrast** (computed from the rendered Tailwind v4 oklch tokens):

| Ratio | Pair | Location |
|---|---|---|
| 1.48:1 | `zinc-300` arrow on white | `ProviderSearch.tsx:86` — the affordance arrow on the top-3 CTA cards |
| 2.63:1 | `zinc-400` plus/minus glyph on white | `FAQ.tsx:72` — the accordion's only open/closed indicator |
| 2.86:1 | `emerald-200` on `emerald-600` | `CTASection.astro:56` ("Kein Account erforderlich", 12px) |
| 3.08:1 | `amber-600` on `amber-50` | `Services.astro:242` |
| 3.23:1 | `emerald-100` on `emerald-600` | `CTASection.astro:27,32` — the closing argument |
| 3.67:1 | `zinc-500` on `zinc-900` | `Stats.astro:17` — "auf Basis von 312 Bewertungen", the least readable text on the page |
| 3.67:1 | `emerald-600` on white | every section eyebrow, 12px |
| 3.77:1 | `sky-600` on `sky-50` | `Services.astro:242` |

**Focus.** `grep "focus-visible\|focus:ring" src/` returns nothing on the homepage; `global.css` has no `:focus-visible` rule. Every button and link falls back to the UA default ring — untuned for the `zinc-900` / `zinc-950` / `emerald-700` surfaces. The one place a focus style *was* authored, `ProviderSearch.tsx:141`, strips the outline and replaces it with a colour-only border change.

**Touch targets.** Hamburger 36×36 (`MobileNav.tsx:21`) — the sole mobile nav control. "Zurück" buttons ~16px tall (`SavingsCalculator.tsx:482,606`, `CookieBanner.tsx:145`). Footer legal links ~20px (`Footer.astro:59-95`) — including Impressum and Datenschutz, which German law requires to be reachable. DESIGN.md sets 44px.

**Nested interactive controls.** `SavingsCalculator.tsx:655-677`: a `div role="button" tabIndex={0}` containing a real `<button>`. Two tab stops for one action, the accessible name computes to the entire card paragraph, and the Space branch omits `preventDefault()` so activating scrolls the page. This is the homepage's calculator entry point.

**Reduced motion.** `global.css:77-83` guards `.reveal` only. Unguarded: `.animate-fade-in-up*` (every calculator step transition, the cookie banner), the infinite `.animate-pulse-dot`, the infinite `animate-bounce` at `Hero.astro:70`, and `scroll-behavior: smooth` applied unconditionally at `global.css:10-12` on a page with in-page anchors.

**ARIA.** `aria-controls` appears **nowhere in the codebase**. `FAQ.tsx:49-52` and `MobileNav.tsx:17-22` both set `aria-expanded` but neither panel has an `id`. **7 of 9 `<section>` elements have no accessible name**, so they are not navigable regions. There is no skip link.

**Why it matters.** PRODUCT.md explicitly asks for generous text sizes and contrast for a 45+ audience, and BFSG relevance is recorded as an open question, not a settled "no."

**Suggested command:** `/impeccable audit`

## Persona Red Flags

**Jordan (confused first-timer)**
- `Hero.astro:44-49`: three green nouns with no separators, then "deutschlandweit vergleichen." He cannot tell whether GrünCheck *sells* solar panels or *compares* sellers. It is announced as one run-on inline string.
- Taps "Solaranlage" (`ProviderSearch.tsx:41`) expecting a list of providers; lands on `/anfrage-photovoltaik` opening with "Welche Dachart haben Sie?" — options including *Pultdach* and *Walmdach*. Nothing warned him it was a form, or that it runs nine steps.
- `constants.ts:132` promises "Erhalten Sie passende, geprüfte Anbieter" — no screen in the product ever displays a provider, so he never learns what he was supposed to receive.
- Result panel shows "Einspeisung 6.650 kWh" and "Eigenverbrauch 2.850 kWh" with no definition of either, and no link from the calculator to the FAQ that could explain them.

**Casey (distracted mobile user)**
- First screen at 375×667: 64px header + 352px photo + ~90px trust list. She never sees the H1.
- The scroll hint is pinned to the bottom of a ~1100px section — invisible precisely when she needs the cue.
- At 600ms the cookie banner (`CookieBanner.tsx:60,88`) covers the lower viewport with three stacked buttons — roughly a third of what she can see, on top of the photo.
- 36px hamburger and ~20px footer links: she cannot reach Impressum without pinch-zooming.
- Tap a calculator option slightly off-centre and the 150ms auto-advance commits it before she can correct.

**Riley (deliberate stress tester)**
- Disables JS: hero renders, everything below is permanently `opacity: 0`. Half the homepage is gone.
- Views source: `<script src="http://localhost:8400/live.js">` at `BaseLayout.astro:102-104` — an HTTP localhost asset in the working tree of an HTTPS site.
- Hunts the 312 reviews: no reviews page, no link, and the JSON-LD pointedly omits `AggregateRating` while the page displays the star.
- Greps the bundle, finds the unreachable `ProviderSearch.tsx:179-197` promising contact "innerhalb von 24 Stunden."
- Runs PV twice — identical consumption and system size, 30 m² vs 100 m² roof: **identical results**.
- Notes `Services.astro:37` claims 60% while `constants.ts:29` says 30% for the same benefit, and that `Footer.astro:13` links to a `#kontakt` that exists nowhere in `src/`.

**Bernd, 58, Eigenheimbesitzer aus Franken — orientation phase, call-flood-averse** (derived from PRODUCT.md)
- He is here specifically to avoid five sales calls. `index.astro:83` — "Ohne Eintragung von Nummer oder Mail" — is exactly right, and it would be the third thing he sees if the mobile hero didn't bury it.
- Then `Stats.astro:3-6`: 1.284 Vergleiche, 312 Bewertungen. Portal-radar fires. This looks like the sites that called him.
- Every button on the page leads to a contact funnel. Nothing says "erst rechnen," and `NAV_ITEMS` gives the Rechner no entry at all.
- He completes the PV calculation and the primary button reads "Jetzt Angebot erhalten" — the phrase that, in his experience, means the phone starts ringing. The only alternative, "Neu berechnen," throws his answers away.
- With reading glasses, the one honest paragraph on the page — the disclaimer at `SavingsCalculator.tsx:221` — is 12px `zinc-500` running the full card width with no `ch` limit. The hardest thing on the page to read.
- `FAQ.tsx:20-23` tells him providers are vetted for Gewerbeschein, Zertifizierungen, Versicherungsschutz and Referenzprojekte. That is the only thing he is actually buying, and PRODUCT.md says it isn't happening.

## Minor Observations

- **`BaseLayout.astro:102-104` carries an uncommitted `http://localhost:8400/live.js` script tag** (an `/impeccable live` leftover — the `M` in git status). It ships in the layout used by every page. It must not reach a commit or a deploy.
- `Services.astro:44` uses **du-form** ("aus deiner Region") inside a Sie-form page.
- `Services.astro:31,37` claim "Bis zu 60 % Stromkosten sparen"; `constants.ts:29` says 30% for the same service. The rendered figure is double the stored one, with nothing behind either.
- `index.astro:69`: the largest type on the entire homepage is a `<p>` at `text-7xl` reading "Einsparrechner" — a product name — sitting above the actual `<h2>` at `text-4xl`. Semantic and visual hierarchy both inverted.
- `index.astro:65` uses `px-4` while every other section uses `px-6`. The gutter breaks for one section.
- `index.astro:100-116`: `items-stretch` pairs the calculator against a 460px stock photo. When `view` flips from `selector` to `pv` the left card collapses while the photo holds — a visible layout jump at the most important click on the page.
- `Services.astro:234`: benefit bullets set at `text-2xl font-bold`, larger than the section description at `text-base`. `min-h-[560px]` forced on all three cards leaves the Energieberatung card mostly air.
- `Footer.astro:40`: the wordmark renders "Grün" and "Check" both `text-white`, dropping the emerald "Grün" that DESIGN.md names as brand-carrying. `Header.astro:21` gets it right.
- `index.astro:57` `noSuffix` yields the homepage title "Solaranlagen, Wärmepumpen & Energieberatung Deutschland" — **the brand name is absent from the most valuable SERP entry**. No `og:image` is passed either, so every share renders as a bare text card.
- Structured data disagrees with the page: `Service` #2's `serviceType` is "Luft-Wasser & Erdwärme" (`constants.ts:41`) while the visible label is "Wärmepumpe" (`Services.astro:55`). `Organization.priceRange` is the prose string "Kostenlos" where schema.org expects a symbolic range.
- **FAQ content exists twice** — `constants.ts:80-117` feeds the JSON-LD, `FAQ.tsx:8-44` feeds the render. Identical today; one edit desynchronises Google's rich result from the page. Service metadata exists three times and is *already* out of sync.
- `BaseLayout.astro:85-86` renders `<Analytics />` and `<SpeedInsights />` **unconditionally**, outside the consent gate that correctly wraps GA4. "Nur notwendige" does not touch them.
- React 19 SSR emits 8 `<link rel="preload" as="image">` for all ProviderSearch icons — including 4 hover-state duplicates invisible until hover — in the `<body>`, competing with the LCP hero fetch. Tailwind ships as a 67KB inline `<style>` block.
- `calculatorConfig.ts:17` defines `selfConsumptionRateWithStorage: 0.60` and never uses it — results silently assume no battery while `Services.astro:40` sells "Kombination mit Batteriespeicher." `:112` labels 8 kWp "Empfohlen" with no basis in anything the user answered, since the roof area that would justify it is discarded.
- `assets/` carries thirteen abandoned icon variants (`schritt-2-icon-sitegreen{,-bold,-matched,-normalized,-sharp,-sharp-bold}.webp` and the step-3 equivalents). The iteration history is in the shipped tree.

## Questions to Consider

1. Delete the Stats band, the 23+/18+/12+ counters and every instance of "geprüft." What is left to sell? If the honest answer is "the calculator," why is the calculator section 2 of 9 instead of *the page*?
2. Eight buttons route to `/anfrage`, and `NAV_ITEMS` doesn't mention the Einsparrechner at all — `#rechner` is linked from nowhere on the site. Which product does your own navigation think you are?
3. `calculatePv` never reads `roofArea` or `buildingType`. Are those two steps there for the user, or are they there so the answers are already in state when he reaches the Anfrage-Formular?
4. DESIGN.md was written to describe this page, and this page breaks eight of its ten named rules. Is DESIGN.md a description, an aspiration, or an artifact nobody has the authority to enforce?
5. A 58-year-old who came here specifically to avoid sales calls finishes your calculator and the primary button says "Jetzt Angebot erhalten." What is the second button he needs — and why doesn't it exist?
