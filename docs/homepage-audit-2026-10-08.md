# GrünCheck homepage audit — 8 October 2026

Implementation integrity: **Fail.** The typography, palette and Astro/React split form a recognizable system, but the homepage contradicts documented product truth, contains a reproducible calculator failure, and drifts from its own design rules. Fix these before promoting the page.

Scope: local homepage (`src/pages/index.astro`), its shared header/footer, cookie settings and embedded calculator. This is an implementation audit, not a replacement visual concept. Existing uncommitted work was included as found and left untouched. The deployed website and submitted leads were not tested.

## Health score

| Dimension | Score | Main finding |
| --- | ---: | --- |
| Accessibility | 2/4 | Unnamed consent switches, insufficient contrast and incomplete calculator semantics |
| Performance | 3/4 | Optimized main photographs, but unnecessarily large icon assets and full-size CSS backgrounds |
| Responsive design | 1/4 | Clipped headline and service badges; result amounts overflow their mobile cards |
| Theming | 3/4 | Consistent Tailwind palette; actions and elevation drift from documented rules |
| Implementation integrity | 1/4 | Invented social proof, contradictory claims and a calculator transition race |
| **Total** | **10/20** | **Acceptable — significant work needed** |

Scores describe the inspected scope, not WCAG certification or a field-performance score. Dark mode is not an established product requirement and its absence is not counted as a defect.

**16 findings: 1 P0, 7 P1, 8 P2, 0 P3.** The most urgent fixes are the calculator race, clipped headline, fabricated proof, accessibility failures and contradictory funding information.

## Evidence and limits

- Inspected rendered Chrome desktop and a 390 × 774 CSS-pixel mobile viewport; examined native accessibility trees, cookie settings, service cards and calculator results.
- Reproduced the double-click failure and recovered through Back to confirm the missing answer caused the absent result.
- `npm run check` passed: zero errors/warnings, one deprecated `FormEvent` hint. `npm run build` passed. Build output also reports plugin deprecations and a local Node 26 / deployment Node 24 mismatch; these did not block the build.
- Inspected production HTML, CSS and bundles. Contrast calculations use emitted OKLCH tokens converted to linear sRGB with the WCAG luminance formula; this is not a complete automated contrast scan.
- Ran Impeccable's detector once over the homepage and relevant shared components. It reported two findings: `animate-bounce` in Hero and a 24px wordmark outside the documented typography ramp. The bounce is relevant to motion handling. The wordmark advisory is a false positive in context: DESIGN.md explicitly documents a 24px wordmark, so it is not counted.
- Performance conclusions concern implementation and generated asset sizes. No Lighthouse score, network-throttled benchmark, real-user Core Web Vitals, full 200% text-scaling pass, or screen-reader session was performed. No external API submission was made.

## Detailed findings

### F01 — P0: rapid selection can prevent calculator completion

**Location:** `src/components/react/SavingsCalculator.tsx:429` and `:544`. **Category:** Implementation integrity.

Both selection handlers schedule an unguarded 150ms timer with a functional step increment. Double-clicking “3.500 kWh” at PV step 1 moved directly to step 3, bypassing roof area. Selecting building type and “8 kWp” then left the final question on screen without a result. The result guard requires the missing roof value. Back can recover the journey, but there is no explanation of the failure. The same timer pattern exists in the heat-pump path; that branch was source-inspected, not separately reproduced.

**Fix:** lock a transition after the first activation, cancel outstanding timers on navigation/unmount, and advance from the captured current step once. Validate completeness before presenting results. Verify rapid clicks, repeated keyboard activation and Back during the delay. **Command:** `$impeccable harden`.

### F02 — P1: fabricated proof is presented as actual performance

**Location:** `src/components/astro/Stats.astro:2`; `src/components/react/FAQ.tsx:18`; `src/lib/constants.ts:124`; `PRODUCT.md:71`. **Category:** Implementation integrity.

The rendered page advertises “53+” verified providers, “1.284” successful comparisons and “4,8★” based on “312 Bewertungen.” PRODUCT.md explicitly identifies the network, comparisons and ratings as unsupported or invented. The FAQ also describes verification and a provider database that the product documentation says do not exist. Visitors are encouraged to submit contact information on the strength of false evidence.

**Fix:** remove the unsupported statistics and verification assertions, or clearly identify actual targets as targets. Replace proof only with substantiated capabilities, such as the contact-free calculator and transparent assumptions. Establish current operational facts before rewriting promises. **Command:** `$impeccable clarify`.

### F03 — P1: the main headline merges into a clipped word

**Location:** `src/components/astro/Hero.astro:45`. **Category:** Responsive design / Accessibility.

Production HTML contains `</span><span>` with no spaces between “Photovoltaik”, “Wärmepumpe”, “Energieberatung” and “deutschlandweit”. The resulting string runs beyond the column, and the hero's `overflow-hidden` clips it. This was visible on both desktop and mobile; the accessibility heading name also concatenates the terms. The primary statement is unreadable. **Standard:** WCAG 1.4.10, Reflow.

**Fix:** add explicit text separators or intentional block-level lines with spaces in accessible text, and make the grid/text shrink correctly. Verify the complete heading at 320px, 390px and desktop. **Command:** `$impeccable adapt`.

### F04 — P1: funding information disagrees across the same page

**Location:** `src/components/astro/Services.astro:58`, `:90`; `src/components/react/FAQ.tsx:32`, `:42`; `src/lib/constants.ts:136`, `:146`. **Category:** Implementation integrity.

The heat-pump cards state 80%, while FAQ and FAQ JSON-LD state 70%. As checked for this audit, [KfW's current page](https://www.kfw.de/inlandsfoerderung/Heizungsf%C3%B6rderung/) states up to 80% of eligible costs following changes on 21 July 2026. Therefore the FAQ is outdated; changing the headline back to 70% would not resolve this correctly.

The energy-consulting benefit card states “Fördermittel bis 80% möglich”, while its FAQ and shared service data state 50%. For the stated residential energy-advice program, the [official funding database](https://www.foerderdatenbank.de/FDB/Content/DE/Foerderprogramm/Bund/BMWi/energieberatung-fuer-wohngebaude.html) specifies 50% of eligible advice fees, capped at €650 for one/two-family homes and €850 for homes with at least three units. If the card means a different renovation subsidy, it does not name it.

**Fix:** use one verified data source for visible copy and schemas; distinguish eligible costs from total investment, name the program and conditions, and display a review date. Avoid replacing percentages from memory. **Command:** `$impeccable clarify`.

### F05 — P1: repeated small text and primary buttons fail contrast

**Location:** `src/styles/global.css:86`; `src/components/astro/Hero.astro:58`; `src/components/astro/Stats.astro:17`; `src/components/astro/Services.astro:114`; `src/components/react/SavingsCalculator.tsx:218`. **Category:** Accessibility / Theming.

White text on `emerald-600` measures approximately **3.67:1**, below 4.5:1 for the 14px primary button text. Small green labels on white have the same problem. `amber-600` on white is approximately **3.19:1**, and its light tinted backgrounds do not fix the small service links. `sky-600` on white is approximately **4.02:1**. The stats' `zinc-500` descriptions on `zinc-900` are approximately **3.67:1**. These reduce readability, especially for the broad age range in PRODUCT.md. Large green headline text is not flagged under the normal-text threshold. **Standard:** WCAG 1.4.3, Contrast (Minimum).

**Fix:** adopt accessible foreground/background pairs. `emerald-700` with white is approximately **5.37:1** and already matches the documented action rule. Darken small category text and lighten dark-band descriptions. **Command:** `$impeccable harden`.

### F06 — P1: cookie switches have no accessible names

**Location:** `src/components/react/CookieBanner.tsx:30`, `:210`, `:221`. **Category:** Accessibility.

The shared switch exposes a role and checked state but no label or `aria-labelledby`. Chrome's accessibility tree presents both controls as unnamed “wechseln off”; users cannot tell analytics from marketing. Surrounding paragraphs are not programmatic labels. **Standard:** WCAG 4.1.2, Name, Role, Value.

**Fix:** connect each switch to its visible label with a unique ID; preserve checked state and keyboard activation. **Command:** `$impeccable harden`.

### F07 — P1: calculator interaction semantics and focus are incomplete

**Location:** `src/components/react/SavingsCalculator.tsx:123`, `:477`, `:596`, `:655`. **Category:** Accessibility.

Selector cards are focusable `div role="button"` elements containing another button. The accessibility tree exposes nested buttons, and keyboard users encounter duplicate activation stops. Space activation does not prevent default page scrolling. Option cards expose no `aria-pressed` or radio checked state, so retained selections are communicated through styling alone. Each step replaces the active options without moving focus to the question or announcing progress; after replacement Chrome reported focus at document level.

**Fix:** use one native control per selector card; use radio-group semantics or an appropriate announced selection state for options. Move focus to the new question/result heading and expose concise step context. **Standards:** WCAG 4.1.2 and 2.4.3. **Command:** `$impeccable harden`.

### F08 — P1: result values overflow their mobile cards

**Location:** `src/components/react/SavingsCalculator.tsx:276` and `:374`. **Category:** Responsive design.

Result highlights always use three columns, with 20px padding and 24px bold amounts. At 390px, the reproduced “11.891 €” and “23.782 €” extend beyond their inner card space and nearly meet across the gap. These are the calculator's principal outputs, so cramped formatting directly interferes with interpreting the result. **Standard:** WCAG 1.4.10.

**Fix:** use one column on narrow screens, introducing three columns only when values and labels fit. Preserve readable amount size and test long/negative heat-pump outputs. **Command:** `$impeccable adapt`.

### F09 — P2: service badges are clipped by their containers

**Location:** `src/components/astro/Services.astro:143` and `:152`. **Category:** Responsive design.

Every badge has `min-w-[330px]`. At 390px, the outer 24px page padding and 32px card padding leave only 278px of content width. The badge extends past the card and is clipped by `overflow-hidden`; the mobile render confirms its right edge is missing. Narrower screens can also cut the label.

**Fix:** remove the mobile minimum width, constrain the badge to available width and allow label wrapping; introduce any minimum only at a breakpoint that supports it. **Command:** `$impeccable adapt`.

### F10 — P2: the privacy reassurance contradicts the current request flow

**Location:** `src/components/astro/Hero.astro:31`; `src/components/react/SolarQuoteForm.tsx:1051`; `src/pages/datenschutz.astro:57`. **Category:** Implementation integrity.

The hero promises unconditionally “Keine Weitergabe an Dritte.” The current working tree includes optional consent to transmit contact/object information to Aroundhome and onward to suitable contractors. No transmission was tested, and this does not assert the integration is deployed or active. The displayed promise nevertheless disagrees with the available local flow and privacy text.

**Fix:** explain the consent condition where the reassurance appears, consistent with the reviewed form wording. Confirm current operating policy before changing factual promises. **Command:** `$impeccable clarify`.

### F11 — P2: reduced-motion handling covers only scroll reveals

**Location:** `src/styles/global.css:35`, `:75`; `src/components/astro/Hero.astro:71`; `src/components/react/FAQ.tsx:69`. **Category:** Accessibility.

The media query stops `.reveal` motion, but the indefinitely bouncing hero arrow, fade-up animations used by calculator transitions and consent, FAQ transitions and smooth scrolling remain enabled. Visitors requesting reduced motion still receive repeated or translated movement. The detector independently flagged the bounce. Continuous decorative animation also merits review against WCAG 2.2.2; a complete conformance evaluation was not performed.

**Fix:** keep a static arrow, present step/consent changes without translation under reduced motion, and disable smooth scrolling for that preference. Preserve state feedback rather than globally reducing everything to 0.01ms. **Command:** `$impeccable animate`.

### F12 — P2: small icons and CSS backgrounds incur avoidable image cost

**Location:** `src/components/react/ProviderSearch.tsx:28`; `src/components/react/SavingsCalculator.tsx:44`; `src/components/astro/Services.astro:6`, `:145`. **Category:** Performance.

The hero ships six separate raster icons, including alternate hover colors, at approximately 25–36KB each for 36px display. Calculator icons are approximately 29/36KB at 44px display and lack lazy loading. Service background files total **525,632 bytes (~513KiB)** and use CSS backgrounds without responsive source selection or native lazy loading. No network-timing claim is inferred from these sizes.

**Fix:** preserve the existing artwork but export it near its actual display resolution, avoid loading alternate colors unnecessarily, and deliver background photos through responsive image layers with below-fold lazy loading. The production React client is ~57KB gzip; the calculator itself is ~5.3KB gzip, so a blanket framework rewrite is not justified by this evidence. **Command:** `$impeccable optimize`.

### F13 — P2: the footer contact link has no destination

**Location:** `src/components/astro/Footer.astro:13`. **Category:** Implementation integrity.

“Kontakt” links to `#kontakt`, but the homepage has no element with that ID; the production HTML's IDs confirm it. Visitors seeking help get no useful navigation.

**Fix:** link to the actual contact surface or existing email action; make shared footer anchors work on other routes too. **Command:** `$impeccable harden`.

### F14 — P2: implementation drifts from documented design rules

**Location:** `src/styles/global.css:93`; `src/components/astro/Services.astro:143`, `:145`, `:228`; `src/components/astro/CTASection.astro:8`; `src/components/react/MobileNav.tsx:20`; `src/components/react/CookieBanner.tsx:37`. **Category:** Theming / Implementation integrity.

DESIGN.md requires `emerald-700` actions, category colors for identification only, shadows for floating surfaces only and ≥44px touch targets. The implementation has `emerald-600` primary buttons, amber/sky service action links, shadows on in-flow service panels and a 36×36px menu button / 40×24px cookie switches. AGENTS.md also forbids inline styles, but Services and CTA use them. The menu and switches miss the project's 44px target; their sizes alone are not presented as automatic WCAG 2.5.8 violations, whose minimum/spacing rules differ.

**Fix:** enforce shared action, elevation and touch-target tokens, provide sufficient hit areas and move inline presentation into the approved styling system. Do not rewrite DESIGN.md merely to hide the discrepancies. **Command:** `$impeccable polish`.

### F15 — P2: stored-consent failures can break the banner

**Location:** `src/components/react/CookieBanner.tsx:57`, `:89`. **Category:** Implementation integrity.

Initial hydration parses stored JSON without a try/catch or schema validation; saving assumes localStorage is writable. Corrupt consent data or unavailable storage can throw, preventing the normal banner initialization or completion of the user's choice. This is a source-confirmed error path, not a reproduced storage-failure test. Other consent reads already use guards, so handling is inconsistent.

**Fix:** guard read/parse/write, validate supported states/preferences, and provide a functional in-memory fallback that respects the current choice. **Command:** `$impeccable harden`.

### F16 — P2: content visibility depends on reveal JavaScript succeeding

**Location:** `src/styles/global.css:55`; `src/layouts/BaseLayout.astro:146`. **Category:** Implementation integrity.

`.reveal` defaults to opacity zero. Important static content, stats, service links and the calculator wrapper become visible only when the IntersectionObserver script adds a class. With JavaScript disabled or that initialization failing, ordinary-motion visitors get invisible content; links may remain keyboard-focusable despite being invisible. Reduced-motion CSS avoids this, but the default path does not. This is source-confirmed, not a no-JavaScript browser run.

**Fix:** keep content visible by default and opt into reveal behavior only after successful initialization, with a no-script fallback. **Command:** `$impeccable harden`.

## Recurring patterns

- Product facts are duplicated in local service data, shared constants and the FAQ component. The duplicated percentages already disagree; the solar service claims 60% while shared service data says 30%.
- Calculator updates replace controls without an interaction/focus contract, and transitions accept repeated activations.
- Small text reuses decorative category colors; mobile layouts reuse desktop minimum widths and column counts.
- Source documentation is useful but partly stale: PRODUCT.md describes no partner handoff and a consent-gated analytics setup, while current code includes optional Aroundhome fields and an unconditional GTM loader. These are context discrepancies, not proof of illegal tracking. Container behavior and actual data collection were outside scope. The documents were not repaired as a side effect of this audit.

## Practices to retain

- Static content uses Astro; navigation, FAQ, calculator and consent use React islands with explicit hydration directives.
- Main photographs use Astro Picture with AVIF/WebP alternatives, widths and sizes. Hero loading is eager with high priority, appropriate for an above-fold image; the family photograph is lazy-loaded.
- Production homepage has exactly one H1, German language metadata, a concise title/description, canonical URL and structured data. Sitemap generation succeeds.
- Category CTAs are real links and remain usable before hydration. The FAQ exposes expanded state and hides closed answers from the accessibility tree.
- The calculator delivers results without contact data and marks its output as an indicative estimate with assumptions and limitations.
- Consent offers a necessary-only choice and can be reopened from the footer. The initial Google consent defaults precede GTM.
- The project has a restrained palette and consistent typography. Most transitions use opacity/transform; no layout-read/write loop or broad `will-change` use was found in the inspected components.

## Recommended action order

1. **P0 — `$impeccable harden`:** fix the transition race; confirm complete PV and heat-pump journeys under rapid activation.
2. **P1 — `$impeccable clarify`:** remove invented proof, reconcile funding claims and qualify the privacy assurance against actual operations.
3. **P1 — `$impeccable harden`:** fix contrast, switch names, calculator control semantics and focus; repair consent error handling, footer routing and reveal fallbacks.
4. **P1/P2 — `$impeccable adapt`:** repair the headline, result columns and service badge sizing on narrow screens.
5. **P2 — `$impeccable animate`:** complete reduced-motion alternatives.
6. **P2 — `$impeccable optimize`:** right-size icons and make below-fold service imagery responsive and lazy-loaded.
7. **P2 — `$impeccable polish`:** finish action/elevation/touch-target consistency and verify the repaired surfaces together.

You can ask me to run these one at a time, all at once, or in any order you prefer. Re-run `$impeccable audit` after fixes to see your score improve.
