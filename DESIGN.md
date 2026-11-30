---
name: GrünCheck
description: Kräftig, freundlich, handfest — sattes Grün als Fläche, harte versetzte Schatten als Markenzeichen, Orange als Handlungsakzent. Design v12 (2026-10-25).
colors:
  brand: "#07794a"
  brand-deep: "#05603a"
  signal: "#2ebf70"
  sun: "#fb8a21"
  sun-deep: "#d9700f"
  mint: "#ebf8f2"
  mint-strong: "#d6efe2"
  ink: "#141414"
  night: "#0c0b0d"
  text-body: "oklch(44.2% 0.017 285.786)"
  text-muted: "oklch(55.2% 0.016 285.938)"
  footer-text: "oklch(70.5% 0.015 286.067)"
  edge: "oklch(92% 0.004 286.32)"
  edge-input: "oklch(87.1% 0.006 286.286)"
  papier: "#ffffff"
  warnrot: "oklch(57.7% 0.245 27.325)"
typography:
  display:
    fontFamily: "'Inter Variable', Inter, system-ui, sans-serif"
    fontSize: "clamp(3.75rem, 8vw, 6rem)"
    fontWeight: 800
    lineHeight: 1
    letterSpacing: "-0.025em"
  headline:
    fontFamily: "'Inter Variable', Inter, system-ui, sans-serif"
    fontSize: "clamp(2.5rem, 5vw, 3.6rem)"
    fontWeight: 800
    lineHeight: 1.08
    letterSpacing: "-0.025em"
  title:
    fontFamily: "'Inter Variable', Inter, system-ui, sans-serif"
    fontSize: "clamp(1.875rem, 3.5vw, 2.75rem)"
    fontWeight: 800
    lineHeight: 1.15
    letterSpacing: "-0.025em"
  subtitle:
    fontFamily: "'Inter Variable', Inter, system-ui, sans-serif"
    fontSize: "1.375rem"
    fontWeight: 700
    lineHeight: 1.3
    letterSpacing: "-0.015em"
  body:
    fontFamily: "'Inter Variable', Inter, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 400
    lineHeight: 1.625
    letterSpacing: "normal"
  body-small:
    fontFamily: "'Inter Variable', Inter, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.6
    letterSpacing: "normal"
  label:
    fontFamily: "'Inter Variable', Inter, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "0.18em"
  mono:
    fontFamily: "'JetBrains Mono', 'Fira Code', ui-monospace, monospace"
    fontSize: "1.25rem"
    fontWeight: 700
    lineHeight: 1.25
    letterSpacing: "0.05em"
rounded:
  sm: "0.5rem"
  md: "0.75rem"
  lg: "1.25rem"
  xl: "1.5rem"
  2xl: "1.75rem"
  full: "9999px"
spacing:
  xs: "0.5rem"
  sm: "0.75rem"
  md: "1rem"
  lg: "1.5rem"
  xl: "2.5rem"
  section: "6rem"
  gutter: "1.5rem"
  container: "80rem"
components:
  button-primary:
    backgroundColor: "{colors.brand}"
    textColor: "{colors.papier}"
    typography: "{typography.body-small}"
    rounded: "{rounded.sm}"
    padding: "0.875rem 1.5rem"
  button-primary-hover:
    backgroundColor: "{colors.brand-deep}"
    textColor: "{colors.papier}"
  button-flat:
    backgroundColor: "{colors.brand}"
    textColor: "{colors.papier}"
    typography: "{typography.body-small}"
    rounded: "{rounded.sm}"
    padding: "0.875rem 1.5rem"
  button-sun:
    backgroundColor: "{colors.sun}"
    textColor: "{colors.papier}"
    typography: "{typography.subtitle}"
    rounded: "{rounded.md}"
    padding: "1rem 2rem"
  button-on-dark:
    backgroundColor: "{colors.papier}"
    textColor: "{colors.brand}"
    typography: "{typography.body-small}"
    rounded: "{rounded.sm}"
    padding: "1rem 2rem"
  card-offset:
    backgroundColor: "{colors.papier}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: "1.5rem 2rem"
  card-offset-lg:
    backgroundColor: "{colors.papier}"
    textColor: "{colors.ink}"
    rounded: "{rounded.xl}"
    padding: "1.5rem 1.75rem"
  option-tile:
    backgroundColor: "{colors.papier}"
    textColor: "{colors.ink}"
    typography: "{typography.body-small}"
    rounded: "{rounded.md}"
    padding: "0.875rem 1rem"
  option-tile-selected:
    backgroundColor: "{colors.mint}"
    textColor: "{colors.brand}"
    rounded: "{rounded.md}"
    padding: "0.875rem 1rem"
  input-field:
    backgroundColor: "{colors.papier}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.md}"
    padding: "0.5rem 1.25rem 0.625rem"
  icon-tile:
    backgroundColor: "{colors.mint}"
    textColor: "{colors.brand}"
    rounded: "{rounded.md}"
    padding: "0.75rem"
  tag:
    backgroundColor: "{colors.sun}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "0.375rem"
    padding: "0.125rem 0.5rem"
  eyebrow-label:
    backgroundColor: "transparent"
    textColor: "{colors.brand}"
    typography: "{typography.label}"
    padding: "0"
---

# Design System: GrünCheck (v12)

Stand 2026-11-30. Ersetzt das frühere System „Das Prüfsiegel“ (Outfit, weiche Schatten, Grün nur als Bestätigung). Vorlage: Design-Export „gesamtseite-laptop-v12“ vom 2026-10-25 (PDF, liegt nur lokal, nicht im Repo). Technische Quelle der Wahrheit sind die Tokens und Utilities in [src/styles/global.css](src/styles/global.css).

## Overview

**Creative North Star: "Der Handwerkerstempel"**

GrünCheck sieht aus wie ein solider Betrieb aus der Region, nicht wie ein Konzernportal und nicht wie ein Prospekt. Großflächiges, sattes Grün trägt die Seite; weiße Karten liegen darauf und werfen einen **harten, versetzten Schatten in Akzentgrün** — wie ein aufgedrückter Stempel. Orange ist der Funke: Es unterstreicht die wichtigsten Wörter und sitzt als Versatz-Schatten unter jedem Button, der etwas auslöst.

Die Haltung ist direkt und freundlich. Direkt heißt: große, fette Headlines, die die Frage des Besuchers beantworten („Kostenlos Angebote von Fachbetrieben aus Ihrer Region erhalten.“), und eine Schnellanfrage schon im Hero. Freundlich heißt: echte Fotos von Häusern und Menschen, runde Ecken, viel Luft. Dringlichkeitsmuster (Countdowns, „nur heute“) gibt es weiterhin nicht.

Die Dichte bleibt niedrig, Touch-Ziele groß: Die Kernstrecken sind mehrstufige Formulare, die am Handy ausgefüllt werden.

**Key Characteristics:**
- Grün ist **Fläche** (Hero, Rechner, Direkt-Anfrage, Abschluss) — nicht mehr nur Bestätigung
- Harter Versatz-Schatten statt weicher Drop-Shadows: Karten in Akzentgrün, Buttons in Orange
- Orange Unterstreichung (`mark-sun`) für 1–3 Schlüsselwörter pro Seite
- Eine Schriftfamilie (Inter), Hierarchie über Größe und Gewicht (700/800)
- Linien-Icons im 24er-Raster auf Mint-Kacheln
- Auswahl passiert flächig — ganze Kacheln, kein nackter Radiobutton

## Colors

Zwei Grüns, ein Orange, Mint als helle Fläche, dazu Neutrale.

### Primary
- **Brand** (`#07794a`, Tailwind `brand`): Die Markenfläche. Hero-, Rechner-, Direkt-Anfrage- und Abschluss-Band, Button-Fläche (`btn-primary`, `btn-flat`), Icons, Nummernkreise, Eyebrow-Labels, Links. Auf Brand steht Text immer weiß.
- **Brand Deep** (`#05603a`, `brand-deep`): Ausschließlich Hover von Brand.
- **Signal** (`#2ebf70`, `signal`): Der Versatz-Schatten unter Karten und Bildern, Rahmen der Vorteils-Zeilen, Wortmarke „Check“ und Links auf Dunkel (Footer). Nie als Textfarbe auf Weiß für Fließtext (Kontrast zu schwach).

### Accent
- **Sun** (`#fb8a21`, `sun`): Unterstreichung (`mark-sun`), Versatz-Schatten unter Buttons, Haupt-Absenden auf grüner Fläche (`btn-sun`), Tags/Badges, Haken auf Grün, ausgewählte Kachel auf Grün, Fokus-Outline (`:focus-visible`).
- **Sun Deep** (`#d9700f`, `sun-deep`): Der untere Schatten von `btn-sun`.

### Surfaces
- **Mint** (`#ebf8f2`, `mint`): Helle Sektionsfläche (Lösungen, Anfrage-Seiten, Rechner), Icon-Kacheln, ausgewählte Optionen, Hover in Menüs.
- **Mint Strong** (`#d6efe2`, `mint-strong`): Fortschrittsspur, Eyebrow-Labels auf Grün.
- **Papier** (`#fff`): Grundfläche und jede Karte.
- **Night** (`#0c0b0d`, `night`): Footer.

### Neutral
- **Ink** (`#141414`, `ink`): Überschriften, Optionstext, Wortmarke „Grün“.
- **zinc-600 / zinc-700**: Fließtext. **zinc-500**: Sekundärtext, Labels in Feldern. **zinc-400**: Footer-Links, Platzhalter. **zinc-200 / zinc-300**: Kanten von Kacheln, Feldern, FAQ-Trennlinien.

### Feedback
- **Rot** (`red-600`) für Fehlertext unter Feldern, Kante des Feldes im Fehlerzustand. Keine roten Flächen.

### Named Rules

**Die Zwei-Grün-Regel.** Brand ist Fläche und Handlung, Signal ist Schatten und Kante. Brand wirft nie einen Signal-farbenen Text, Signal trägt nie weißen Text.

**Die Orange-Regel.** Orange markiert, was zählt oder was auslöst — Unterstreichung, Button-Schatten, Haupt-Absenden auf Grün. Keine orangen Flächen außer `btn-sun` und Tags.

**Die Wechselband-Regel.** Sektionen wechseln zwischen Brand, Weiß und Mint. Zwei Brand-Bänder hintereinander nur, wenn eine Welle oder ein Bild sie trennt (Lösungen → Direkt anfragen).

## Typography

**Font:** Inter Variable (`@fontsource-variable/inter`, Fallback `system-ui`). **Mono:** JetBrains Mono / Fira Code — nur für die Referenznummer `GC-XXXXX`.

### Hierarchy
- **Display** (800, bis 6rem, 1.0): Ein einzelnes Wort als Sektionsmarke — „Einsparrechner“ (Startseite, `/rechner`).
- **Headline** (800, bis 3.6rem, 1.08): Die H1. Auf Brand weiß, mit `mark-sun` auf Schlüsselwörtern, `text-balance`.
- **Title** (800, bis 2.75rem): Sektions-H2, als Frage oder Nutzenaussage formuliert (GEO).
- **Subtitle** (700, 1.25–1.375rem): Karten-H3, Schritt-Titel, FAQ-Fragen.
- **Body** (400, 1.125rem): Einleitungen, Vorteilslisten, FAQ-Antworten. ≤ 58ch.
- **Body Small** (400, 1rem): Kartentext, Footer, Hinweise.
- **Label** (700, 0.875rem, Versalien, `tracking-[0.18em]`, Brand): Eyebrow über Sektionen („FAQ“).

### Named Rules

**Die Unterstreichungs-Regel.** `mark-sun` (Balken 0.15em auf der Grundlinie, Unterlängen laufen darüber) nur in Headline/Display, höchstens drei Wörter pro Seite.

**Die Ein-Familien-Regel.** Betonung über Gewicht, Größe, Brand oder `mark-sun` — nie über eine zweite Schrift.

## Layout

Ein Container `max-w-7xl` mit `px-6` (1.5rem) trägt die Seite; der Ablauf-Block („In 3 Schritten“) sitzt schmaler in `max-w-5xl`. Sektionen: `py-20 md:py-24` (Startseiten-Höhepunkte bis `py-28`).

Typische Raster: Hero `1.25fr / 1fr` (Text + Schnellanfrage links, Hochformat-Bild rechts), Rechner `0.68fr / 1fr`, FAQ `0.75fr / 1.25fr` (klebender Kopf links), Abschluss `1.3fr / 1fr`. Drei gleich breite Karten sind erlaubt, wo Gleichrang die Aussage ist (Schritte, Lösungen, Kategorie-Auswahl).

**Responsives Verhalten.** Mobile-First, Umbruch auf mehrspaltig meist bei `lg`. Das Hero-Bild entfällt unter `lg`, damit die Schnellanfrage im ersten Bildschirm bleibt. Header wechselt unter `lg` auf das Panel-Menü.

**Übergänge.** Zwischen Mint-Lösungen und Brand-Direktanfrage läuft eine SVG-Welle; Karten ragen in die Welle hinein. Der Ablauf-Block startet auf einem grün getönten Foto-Band, die Karten überlappen den Übergang zu Weiß.

**Bewegung** (Spezifikation Handy-Funktionen): alles unter 300 ms, Kurve `ease-snappy` = `cubic-bezier(0.23, 1, 0.32, 1)`, nie ease-in. `.reveal` blendet einmalig ein (12px, 350ms, gestaffelt 80ms), nicht im Hero, nicht bei Formularen. Buttons: Antippen `scale(0.97)` in 120ms; Hover nur auf Geräten mit Maus (hebt 2px, Schatten wächst). Hero-Unterstreichungen zeichnen sich beim Laden nacheinander (`mark-draw`, 400ms, 100ms versetzt). Alles hinter `prefers-reduced-motion`.

**Wisch-Karussell (Handy).** „In 3 Schritten“ und Einsparrechner-Karten: CSS-Scroll-Snap, Karten ca. 80–84 % breit, nächste Karte ragt heraus; darunter Punkte (aktiv = weißer Balken) und „Wischen für mehr ➜“, das nach dem ersten Wischen verschwindet. Kein Autoplay, Pfeiltasten wechseln die Karte. Ab `md` normales Raster. Logik: `src/scripts/carousel.ts`, Steuerung: `CarouselControls.astro`.

## Elevation & Depth

**Harte Schatten, keine Unschärfe.** Tiefe entsteht ausschließlich durch versetzte Vollton-Schatten — das wichtigste Markenmerkmal von v12.

### Shadow Vocabulary
- **Karte** (`card-offset`): `8px 8px 0 signal` — Schritte, Rechner-Karten, Lösungen, Inhaltskarten.
- **Große Karte** (`card-offset-lg`): `8px 8px 0 signal`, ab `md` `14px 14px 0 signal` — Hero-Schnellanfrage, Formularkarte, Abschluss-Karte.
- **Bild**: `14px 14px 0 signal` (Hero, Vorteile), `10px` (Rechner-Familie).
- **Button** (`btn-primary`, `btn-on-dark`): `5px 5px 0 sun`. Hover `6px`, Active `2px` mit Versatz.
- **Orange-Button** (`btn-sun`): `0 5px 0 sun-deep` — nur nach unten.
- **Liste auf Grün**: `5px 5px 0 signal` plus 6px oranger linker Rand (Rechner-Vorteile).
- **Kachel auf Grün** (Direkt-Anfrage): `6px 6px 0 sun`.

### Named Rules

**Die Stempel-Regel.** Ein Schatten ist immer hart (Blur 0), immer nach rechts unten versetzt, immer Signal (Karten/Bilder) oder Sun (Buttons). Weiche Drop-Shadows, Glows und Gradients-als-Tiefe gehören nicht mehr ins System.

**Die Platz-Regel.** Der Versatz braucht Raum: Container mit `card-offset-lg` brauchen mindestens 1rem Abstand zum rechten Rand.

## Shapes

Radien: Buttons 0.5rem, Felder/Kacheln/Icon-Kacheln 0.75rem, Karten 1.25rem, große Karten und Bilder 1.5rem, Hero-Bild 1.75rem. Vollrund für Nummernkreise, Radio-Punkte, FAQ-Schalter.

Kanten: Optionskacheln und Felder 1.5px (`border-[1.5px]`), Vorteils-Zeilen 2px Signal, Kachel auf Grün 3px (ausgewählt Sun).

Icons: eigene Linien-Icons in [src/lib/icons.ts](src/lib/icons.ts) (24er-Raster, 2px Strich, runde Enden): `solar`, `heatpump`, `consulting`, `check`, `arrow`, `lock`, `clock`, `chart`, `leaf`, `plus`, `menu`, `close`, `mail`. Eingebunden über [Icon.astro](src/components/astro/Icon.astro) bzw. [Icon.tsx](src/components/react/Icon.tsx). Das Logo ist das `leaf`-Icon plus Wortmarke „Grün“ (Ink) „Check“ (Brand) — [Logo.astro](src/components/astro/Logo.astro).

## Components

### Buttons
- **Primary** (`btn-primary`): Brand, weiß, 1rem/600, Pfeil rechts, orangener Versatz-Schatten. Standard-CTA überall.
- **Flat** (`btn-flat`): Brand ohne Schatten — sekundäre Buttons in Karten („Mehr zur Photovoltaik“).
- **Sun** (`btn-sun`): Orange, weiß, 1.25rem/700 — das Absenden auf grüner Fläche („Anfrage stellen“).
- **On Dark** (`btn-on-dark`): Weiß mit Brand-Text und orangem Versatz — Haupt-CTA im grünen Hero der Kategorieseiten.
- **Outline**: `border-brand text-brand` — Ablehnen im Cookie-Banner (gleich hoch und gleich gewichtet wie Akzeptieren), „Neu berechnen“.

### Schnellanfrage (Signature)
[QuickRequest.tsx](src/components/react/QuickRequest.tsx), drei Varianten: `hero` (nummerierte Schritte „1 Was suchen Sie?“ / „2 Wo steht Ihr Haus?“, Kacheln mit Icon oben), `band` (Kacheln quer mit Radio-Punkt auf Grün, Feld „Wo?“ + `btn-sun`), `card` (Themen-Auswahlliste + PLZ + `btn-sun`). Sendet keine Daten; leitet ins Formular und legt die PLZ in `sessionStorage` (`gruencheck_plz`, siehe [plz-prefill.ts](src/lib/plz-prefill.ts)) — nie in URL oder dataLayer.

### Cards
- `card-offset` / `card-offset-lg` (siehe Elevation). Inhalt: optionale Icon-Kachel (Mint/Brand), optionaler Tag (Sun-Pille), H3, Text, Button.
- Lösungs-Karte: Bild oben mit weißem Chip (Icon + Kategorie) links oben und weißer Headline über dunklem Verlauf unten; darunter „Ihre Vorteile“ (Brand), Checkliste, `btn-flat`.

### Option Tiles
- **Ruhe:** Weiß, 1.5px `zinc-200`, Text Ink. **Hover:** Kante Brand (60 %). **Ausgewählt:** Kante Brand, Fläche Mint, Text Brand.
- Auf Grün: weiße Kachel mit orangem Versatz, ausgewählt mit 3px Sun-Kante und gefülltem Radio-Punkt.
- Anfrageformulare: gelieferte SVG-Icons v2 links neben dem Label. Zuordnung: `src/lib/form-option-icons.ts`. (Offen: Die SVGs unter `public/icons/` tragen noch die alten Farben `#007a55`/`#d0fae5`/`#e17100`.)

### Inputs / Fields
- **Feld mit Label im Rahmen** (`field-box`): kleines Label oben („Wo?“), Eingabe darunter, 1.5px Kante, Fokus Brand + Ring `brand/15`.
- **Standardfeld:** `rounded-xl`, 1.5px `zinc-300`, `text-base` (kein iOS-Zoom), Fokus Brand + Ring.
- PLZ: `inputMode="numeric"`, `maxLength=5`, nur Ziffern.

### Progress
Formularkopf: Zurück-Link (links), Kategorie als Mint-Pille, „Schritt X von Y“ (rechts); Spur Mint Strong mit Brand-Füllung. Schritt-Kennung: Brand-Kreis mit weißer Zahl + Thema.

### Navigation
- **Header:** fixiert, weiß, 3.5rem (Handy) / 4rem (ab `lg`), dünner Schatten ab dem ersten Scroll. Logo links, drei Links (Photovoltaik, Wärmepumpen, Energieberatung) in `zinc-600`, aktiv Brand/600. CTA „Jetzt prüfen“ auf allen Breiten (Handy kompakt, ohne Versatz-Schatten); auf der Startseite scrollt er weich zum Hero-Formular bzw. zu „Direkt anfragen“, wenn man schon darunter ist (`data-cta-scroll`).
- **Mobil:** Hamburger (44px). Menü gleitet von rechts ein (250ms), Hintergrund abgedunkelt, Seite dahinter scrollt nicht. Einträge: drei Leistungen, Trennlinie, So funktioniert's / FAQ / Kontakt, unten CTA volle Breite. Schließen per Kreuz, Tippen daneben, Wischen nach rechts oder Escape.
- **Footer:** Night, ab `lg` vierspaltig (`1.4fr 1fr 1fr 1fr`), auf dem Handy Leistungen und Unternehmen nebeneinander: Marke + Kurztext + E-Mail (Signal), Leistungen, Unternehmen, Rechtliches (inkl. Cookie-Einstellungen). Links `zinc-400`, Hover Signal.

### FAQ Accordion
Frage 1.125–1.25rem/600 Ink, rechts ein 44px-Kreis mit Plus; geöffnet Signal-Fläche, 45° zum Kreuz gedreht. Antwort 1.125rem `zinc-600`, Öffnen über `grid-template-rows` (200ms). Links daneben: Label „FAQ“, große H2, „Frage stellen →“.

## Do's and Don'ts

### Do:
- **Do** Karten und Bilder mit hartem Signal-Versatz setzen, Buttons mit Sun-Versatz.
- **Do** große Flächen zwischen Brand, Weiß und Mint wechseln lassen.
- **Do** Schlüsselwörter der H1 mit `mark-sun` unterstreichen — sparsam.
- **Do** Icons aus `src/lib/icons.ts` verwenden und neue dort ergänzen, statt Bilddateien einzubinden.
- **Do** Touch-Ziele ≥ 44px halten; Formularfelder `text-base` oder größer.
- **Do** Ablehnen und Akzeptieren im Cookie-Banner gleich gewichten.

### Don't:
- **Don't** weiche Drop-Shadows, Glows, Blur-Schatten oder Verlaufsflächen als Tiefe einsetzen.
- **Don't** Signal als Fließtextfarbe auf Weiß oder Orange-Text auf Brand verwenden (Kontrast).
- **Don't** die alten Kategoriefarben (Bernstein, Himmel) oder rohe `emerald-*`-Klassen wieder einführen — immer die Tokens.
- **Don't** eine zweite Schriftfamilie einführen.
- **Don't** Dringlichkeitsmuster bauen (Countdowns, „nur heute“, blinkende Hinweise).
- **Don't** Belege erfinden (Sternebewertungen, Testimonials, Partnerlogos, Zähler) — siehe [PRODUCT.md](PRODUCT.md).
- **Don't** konkrete Zusagen zum Lead-Nachgang formulieren, solange dieser nicht entschieden ist (PRODUCT.md, „Operating Context“).
