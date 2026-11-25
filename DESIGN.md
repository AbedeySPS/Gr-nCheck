---
name: GrünCheck
description: Ruhiges, warm-sachliches Vergleichsportal-System — Grün als Prüfsiegel, Graphit als Struktur, Leinen als Ruhe.
colors:
  solargruen: "oklch(59.6% 0.145 163.225)"
  solargruen-tief: "oklch(50.8% 0.118 165.612)"
  solargruen-tiefer: "oklch(43.2% 0.095 166.913)"
  solargruen-signal: "oklch(69.6% 0.17 162.48)"
  solargruen-kante: "oklch(95% 0.052 163.051)"
  solargruen-schleier: "oklch(97.9% 0.021 166.113)"
  bernstein: "oklch(66.6% 0.179 58.318)"
  bernstein-kante: "oklch(96.2% 0.059 95.617)"
  bernstein-schleier: "oklch(98.7% 0.022 95.277)"
  himmel: "oklch(58.8% 0.158 241.966)"
  himmel-kante: "oklch(95.1% 0.026 236.824)"
  himmel-schleier: "oklch(97.7% 0.013 236.62)"
  graphit-950: "oklch(14.1% 0.005 285.823)"
  graphit-900: "oklch(21% 0.006 285.885)"
  graphit-700: "oklch(37% 0.013 285.805)"
  graphit-500: "oklch(55.2% 0.016 285.938)"
  graphit-400: "oklch(70.5% 0.015 286.067)"
  graphit-200: "oklch(92% 0.004 286.32)"
  graphit-100: "oklch(96.7% 0.001 286.375)"
  leinen: "oklch(98.5% 0 0)"
  papier: "#ffffff"
  warnrot: "oklch(63.7% 0.237 25.331)"
  warnrot-kante: "oklch(80.8% 0.114 19.571)"
typography:
  display:
    fontFamily: "'Outfit Variable', Outfit, system-ui, sans-serif"
    fontSize: "clamp(3rem, 6vw, 4.5rem)"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "-0.025em"
  headline:
    fontFamily: "'Outfit Variable', Outfit, system-ui, sans-serif"
    fontSize: "clamp(2.25rem, 4.5vw, 3.6rem)"
    fontWeight: 700
    lineHeight: 1.08
    letterSpacing: "-0.025em"
  title:
    fontFamily: "'Outfit Variable', Outfit, system-ui, sans-serif"
    fontSize: "clamp(1.875rem, 3vw, 2.25rem)"
    fontWeight: 700
    lineHeight: 1.15
    letterSpacing: "-0.025em"
  subtitle:
    fontFamily: "'Outfit Variable', Outfit, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 700
    lineHeight: 1.4
    letterSpacing: "normal"
  body:
    fontFamily: "'Outfit Variable', Outfit, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.625
    letterSpacing: "normal"
  body-small:
    fontFamily: "'Outfit Variable', Outfit, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.625
    letterSpacing: "normal"
  label:
    fontFamily: "'Outfit Variable', Outfit, system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 600
    lineHeight: 1
    letterSpacing: "0.1em"
  mono:
    fontFamily: "'JetBrains Mono', 'Fira Code', ui-monospace, monospace"
    fontSize: "0.875rem"
    fontWeight: 700
    lineHeight: 1.25
    letterSpacing: "0.05em"
rounded:
  sm: "0.5rem"
  md: "0.75rem"
  lg: "1rem"
  xl: "1.75rem"
  2xl: "2rem"
  3xl: "2.5rem"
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
    backgroundColor: "{colors.solargruen}"
    textColor: "{colors.papier}"
    typography: "{typography.body-small}"
    rounded: "{rounded.md}"
    padding: "0.75rem 1.5rem"
  button-primary-hover:
    backgroundColor: "{colors.solargruen-tief}"
    textColor: "{colors.papier}"
  button-commit:
    backgroundColor: "{colors.solargruen-tief}"
    textColor: "{colors.papier}"
    typography: "{typography.body-small}"
    rounded: "{rounded.md}"
    padding: "0.875rem 1.5rem"
    width: "100%"
  button-commit-hover:
    backgroundColor: "{colors.solargruen-tiefer}"
    textColor: "{colors.papier}"
  button-on-dark:
    backgroundColor: "{colors.papier}"
    textColor: "{colors.solargruen-tief}"
    typography: "{typography.body-small}"
    rounded: "{rounded.md}"
    padding: "1rem 2rem"
  button-on-dark-hover:
    backgroundColor: "{colors.solargruen-schleier}"
    textColor: "{colors.solargruen-tief}"
  button-quiet:
    backgroundColor: "{colors.papier}"
    textColor: "{colors.graphit-700}"
    typography: "{typography.body-small}"
    rounded: "{rounded.md}"
    padding: "0.75rem 1.25rem"
  option-card:
    backgroundColor: "{colors.papier}"
    textColor: "{colors.graphit-700}"
    typography: "{typography.body-small}"
    rounded: "{rounded.lg}"
    padding: "1rem 1.25rem"
  option-card-selected:
    backgroundColor: "{colors.solargruen-schleier}"
    textColor: "{colors.graphit-900}"
    rounded: "{rounded.lg}"
    padding: "1rem 1.25rem"
  input-field:
    backgroundColor: "{colors.leinen}"
    textColor: "{colors.graphit-900}"
    typography: "{typography.body-small}"
    rounded: "{rounded.md}"
    padding: "0.75rem 1rem"
  input-field-focus:
    backgroundColor: "{colors.papier}"
    textColor: "{colors.graphit-900}"
    rounded: "{rounded.md}"
  card-floating:
    backgroundColor: "{colors.papier}"
    textColor: "{colors.graphit-900}"
    rounded: "{rounded.2xl}"
    padding: "1.5rem"
  eyebrow-label:
    backgroundColor: "transparent"
    textColor: "{colors.solargruen}"
    typography: "{typography.label}"
    padding: "0"
---

# Design System: GrünCheck

## Overview

**Creative North Star: "Das Prüfsiegel"**

GrünCheck sieht aus wie ein geprüftes Dokument, nicht wie ein Verkaufsprospekt. Die Seite arbeitet mit einer fast leeren Fläche — Papierweiß und Leinen im Wechsel, Graphit für alles Geschriebene — und setzt Grün wie einen Stempel: sparsam, an genau den Stellen, an denen etwas bestätigt, ausgewählt, abgeschlossen oder freigegeben wird. Ein Häkchen, ein ausgewählter Zustand, ein Fortschrittsbalken, ein Absenden-Button. Wo nichts bestätigt wird, ist auch kein Grün.

Die Haltung ist ruhig und zugleich warm. Ruhig heißt: keine Rabatt-Badges, keine Countdowns, keine Ausrufezeichen, keine visuelle Dringlichkeit — die Anti-Referenz sind die lauten Lead-Portale, gegen die sich das Produkt bewusst stellt. Warm heißt: großzügige Radien, echte Fotografie von Häusern und Menschen statt Stock-Abstraktion, weiche große Schatten wie diffuses Tageslicht — die zweite Anti-Referenz ist die kalte Konzern-Ästhetik der großen Energieversorger. Das System sitzt bewusst zwischen beidem: strukturell nüchtern, im Ton freundlich.

Die Dichte ist niedrig und bleibt es. Sektionen atmen mit 6rem Innenabstand, Fließtext bricht bei 46–52 Zeichen, Auswahlflächen sind so groß, dass der Daumen sie ohne Zielen trifft. Das ist keine Zierde: die Kernstrecken sind zwei- bis dreizehnstufige Formulare, die auf dem Sofa am Handy ausgefüllt werden, oft von Menschen jenseits der 45. Bedienbarkeit ist hier das ästhetische Argument.

**Key Characteristics:**
- Grün ausschließlich als Bestätigungsfarbe — nie als Dekoration
- Papierweiß/Leinen im Sektionswechsel, dunkle Bänder nur als Zäsur
- Kanten tragen die Struktur, Schatten sind schwebenden Ebenen vorbehalten
- Radien wachsen mit der Fläche: 0.5rem am Nav-Link, 2.5rem an der Formularkarte
- Eine Schriftfamilie (Outfit) über das gesamte System, Hierarchie nur über Größe und Gewicht
- Auswahl passiert flächig — ganze Karten, keine 16px-Radiobuttons

## Colors

Eine einzige Handlungsfarbe auf einer neutralen Graphit-Skala, ergänzt um zwei stumme Kategoriefarben, die nie handeln dürfen.

### Primary
- **Solargrün** (`{colors.solargruen}`, Tailwind `emerald-600`): Die Marken- und Bestätigungsfarbe. Marken-Wortmarke („Grün" in GrünCheck), Augenbrauen-Labels, Icon-Akzente, sekundäre Textlinks, `btn-primary`-Fläche.
- **Solargrün Tief** (`{colors.solargruen-tief}`, `emerald-700`): Die Farbe der Zusage. Jeder Absende-, Weiter- und Haupt-CTA-Button im Formular, Header-CTA, das CTA-Band der Startseite. Dunkler als die Markenfarbe, weil sie auf Weiß Text tragen muss.
- **Solargrün Tiefer** (`{colors.solargruen-tiefer}`, `emerald-800`): Ausschließlich Hover-Zustand von Solargrün Tief.
- **Solargrün Signal** (`{colors.solargruen-signal}`, `emerald-500`): Bewegliche und quittierende Elemente — Fortschrittsbalken, Häkchen-Punkte, die Kante einer ausgewählten Option, Vertrauens-Häkchen im Hero.
- **Solargrün Kante** (`{colors.solargruen-kante}`, `emerald-100`) und **Solargrün Schleier** (`{colors.solargruen-schleier}`, `emerald-50`): Das Paar für getönte Flächen — Schleier füllt, Kante umrandet. Ausgewählte Optionen, Icon-Kacheln, Hinweisfelder, Erfolgs-Panels.

### Secondary
Die Kategorie-Signalfarben. Sie identifizieren, sie handeln nicht.

- **Bernstein** (`{colors.bernstein}`, `amber-600`) mit Kante/Schleier (`amber-100` / `amber-50`): Photovoltaik. Kategorielabel, Icon, Infokarten auf `/photovoltaik`.
- **Himmel** (`{colors.himmel}`, `sky-600`) mit Kante/Schleier (`sky-100` / `sky-50`): Wärmepumpe. Dieselbe Rolle, plus die zarte Sektionstönung `sky-50/40` im Zickzack der Services.

Energieberatung trägt bewusst kein eigenes Sekundär: sie läuft in Solargrün.

### Neutral
- **Graphit 950** (`{colors.graphit-950}`, `zinc-950`): Footer-Fläche und die kräftigste Überschriftfarbe (Hero-H1), außerdem der Überlagerungsschleier über Foto-Panels (62 % Deckung).
- **Graphit 900** (`{colors.graphit-900}`, `zinc-900`): Sektionsüberschriften, Wortmarke „Check", das dunkle Kennzahlen-Band.
- **Graphit 700** (`{colors.graphit-700}`, `zinc-700`): Fließtext in Aufzählungen, Formularlabels, Optionstext im Ruhezustand.
- **Graphit 500** (`{colors.graphit-500}`, `zinc-500`): Sekundär- und Erklärtext, Navigationslinks im Ruhezustand. Der meistgenutzte Textton der Seite.
- **Graphit 400** (`{colors.graphit-400}`, `zinc-400`): Platzhalter in Eingabefeldern, Scroll-Hinweis.
- **Graphit 200** (`{colors.graphit-200}`, `zinc-200`): sichtbare Trennkanten, Verbindungslinien im Ablaufdiagramm.
- **Graphit 100** (`{colors.graphit-100}`, `zinc-100`): die Standardkante. Kartenränder, Haarlinien, Formularfeldrahmen im Ruhezustand, Fortschrittsspur.
- **Leinen** (`{colors.leinen}`, `zinc-50`): die zweite Flächenfarbe — gefüllte Eingabefelder, alternierende Sektionen auf den Kategorieseiten, Icon-Kacheln im Ablauf.
- **Papier** (`{colors.papier}`, `#fff`): die Grundfläche und die Farbe jeder schwebenden Karte.

### Feedback
- **Warnrot** (`{colors.warnrot}`, `red-500`) für Fehlertext, **Warnrot Kante** (`{colors.warnrot-kante}`, `red-300`) für die Feldkante im Fehlerzustand. Es gibt bewusst keine rote Fläche — der Fehler färbt die Kante und die Zeile darunter, nie den Hintergrund.

### Named Rules

**Die Ein-Stimmen-Regel.** Grün ist die einzige Farbe, die handeln darf. Jede klickbare Zusage ist grün; Bernstein und Himmel markieren ausschließlich, worüber gerade gesprochen wird. Ein bernsteinfarbener Button existiert in diesem System nicht.

**Die Siegel-Regel.** Grün wird gesetzt, nicht verteilt. Es erscheint dort, wo etwas bestätigt wird — Häkchen, ausgewählter Zustand, Fortschritt, Absenden, Erfolg. Auf einer ruhenden Inhaltsseite bleibt der Grünanteil unter etwa 10 % der Fläche.

**Die Paar-Regel.** Getönte Flächen kommen immer als Paar: Schleier (`-50`) als Füllung, Kante (`-100`) als Rand. Eine getönte Fläche ohne ihre Kante wirkt in diesem System unfertig.

## Typography

**Display / Body Font:** Outfit Variable (Fallback `system-ui`, `-apple-system`, `sans-serif`) — eine einzige geometrische Grotesk für das gesamte System.
**Mono Font:** JetBrains Mono / Fira Code (Fallback `ui-monospace`) — nur für maschinelle Kennungen, praktisch ausschließlich die Referenznummer `GC-XXXXX`.

**Character:** Outfit ist geometrisch, offen und beinahe kreisrund im `o` und `e` — freundlich, ohne verspielt zu werden, und in großen Graden auffällig ruhig. Die gesamte Persönlichkeit entsteht aus Größensprüngen und Gewicht, nie aus einem zweiten Schriftschnitt. Enge Laufweite (`-0.025em`) ab 1.875rem hält die großen Grade zusammen; darunter bleibt die Laufweite normal.

### Hierarchy
- **Display** (700, `clamp(3rem, 6vw, 4.5rem)`, 1.0): Ein einzelnes Wort als Sektionsmarke, aktuell nur „Einsparrechner" auf grünem Grund. Sparsamste Rolle im System.
- **Headline** (700, `clamp(2.25rem, 4.5vw, 3.6rem)`, 1.08): Die H1 jeder Seite. Bricht bei 16–18 Zeichen (`max-w-[16ch]`), mit `text-balance` gegen Waisenzeilen.
- **Title** (700, `clamp(1.875rem, 3vw, 2.25rem)`, 1.15): Sektionsüberschriften (H2), auf 20 Zeichen Breite begrenzt.
- **Subtitle** (700, 1.125rem, 1.4): Kartenüberschriften, Schritt-Titel, Akkordeon-Kopfzeilen (H3).
- **Body** (400, 1rem, 1.625): Einleitungs- und Erklärabsätze, 46–52 Zeichen breit.
- **Body Small** (400, 0.875rem, 1.625): Der eigentliche Arbeitstext der Seite — Vorteilslisten, Formularhilfen, FAQ-Antworten, Fußzeile. Bis 60 Zeichen breit.
- **Label** (600, 0.75rem, Versalien, `0.1em`): Die Augenbraue über jeder Sektion und jedem Formularschritt, in Solargrün. Außerdem Schrittzähler und Mikro-Hinweise (dann in Graphit 500).
- **Mono** (700, 0.875rem, `0.05em`): Referenznummern. Nirgends sonst.

### Named Rules

**Die Augenbrauen-Regel.** Keine Sektion und kein Formularschritt beginnt mit einer nackten Überschrift. Darüber steht immer ein Label in Solargrün, Versalien, `tracking-widest` — es sagt, wo man ist, bevor die Überschrift sagt, worum es geht.

**Die Zeilenlängen-Regel.** Jeder Textblock bekommt eine `ch`-Grenze, keine `px`-Grenze: 46–52ch für Fließtext, ≤60ch für Sekundärtext, 16–20ch für Überschriften. Ein Absatz ohne `max-w-[…ch]` ist ein Fehler, kein Stil.

**Die Ein-Familien-Regel.** Es gibt keinen zweiten Schriftschnitt für Akzente. Wer Betonung braucht, nimmt Gewicht (600/700), Größe oder Solargrün — nicht eine andere Schrift.

## Layout

Ein einziger zentrierter Container von 80rem (`max-w-7xl`) mit 1.5rem Außenabstand trägt die gesamte Seite, vom Header bis zum Footer. Es gibt kein zweites Rastersystem.

Der vertikale Rhythmus ist streng: Sektionen der Startseite atmen mit 6rem oben und unten (`py-24`), Kategorieseiten mit 5rem (`py-20`). Innerhalb einer Sektion gilt eine feste Treppe — 0.75rem zwischen verwandten Zeilen, 1rem–1.5rem zwischen Karten, 2.5rem–4rem zwischen Kopf und Inhalt.

Die Seite arbeitet fast durchgehend zweispaltig und asymmetrisch, nie in drei gleichen Kacheln nebeneinander. Wiederkehrende Aufteilungen: `48fr / 52fr` im Hero (Bild links, Entscheidung rechts), `40fr / 60fr` in der FAQ (klebender Kopf links, Akkordeon rechts), `0.95fr / 1.05fr` im Rechner. Die Service-Sektionen laufen im Zickzack: gerade Indizes Inhalt links, ungerade drehen die Reihenfolge per `order-2`. Nur der Ablauf („In 3 Schritten") und das Kennzahlenband stehen dreispaltig bzw. vierspaltig — dort ist Gleichrangigkeit die Aussage.

**Responsives Verhalten.** Mobile-First mit Tailwind-Standardhaltepunkten (sm 40rem, md 48rem, lg 64rem, xl 80rem). Der Umbruch von einspaltig auf zweispaltig passiert fast immer bei `lg`, nicht bei `md` — die Inhaltsspalten brauchen Breite. Die Navigation wechselt bei `lg` von Vollmenü auf ein Panel-Menü. Der Hero ist auf jedem Gerät `min-h-[100dvh]` mit 4rem Kopfabstand für den fixierten Header. Formularkarten bleiben bei `max-w-2xl` zentriert und wachsen nie in die volle Breite.

**Bewegung.** Einblendungen laufen über `.reveal` (0.6s, `cubic-bezier(0.16, 1, 0.3, 1)`, 18px Versatz) mit gestaffelten Verzögerungen in 0.12s-Schritten. Zustandswechsel sind schnell (150ms), Akkordeons mittel (300ms `grid-template-rows`), Fortschritt langsam (500ms). Nichts bewegt sich ohne Auslöser.

### Named Rules

**Die Wechselband-Regel.** Sektionen wechseln zwischen Papier und Leinen (bzw. `sky-50/40` in den Services). Dunkle Bänder — Graphit 900 für Kennzahlen, Solargrün für das CTA, Graphit 950 für den Footer — sind Zäsuren und stehen nie zwei hintereinander.

**Die Anti-Drilling-Regel.** Drei gleich große Karten nebeneinander sind die Ausnahme, nicht das Layoutmittel. Wo Inhalte ungleich wichtig sind, zeigt das Raster das auch (`48fr/52fr`, `40fr/60fr`).

**Die Reduced-Motion-Regel.** Jede Einblendung liegt hinter `@media (prefers-reduced-motion: reduce)` und endet dort im Endzustand. Eine Animation, die diesen Schutz nicht hat, gehört nicht ins System.

## Elevation & Depth

Ein Hybrid mit klarer Rollenteilung: **Kanten tragen, Schatten schweben.** Die Struktur der Seite entsteht fast vollständig aus 1px- und 2px-Kanten in Graphit 100/200 und aus Flächenwechseln zwischen Papier und Leinen. Karten im Fluss der Seite — Servicekarten, Vorteilskacheln, Ablaufkacheln — haben grundsätzlich keinen Schatten.

Schatten sind Elementen vorbehalten, die tatsächlich über der Seite liegen: dem Suchwidget im Hero, der Formularkarte, dem Mobilmenü, dem Cookie-Banner, den freigestellten Fotopanels. Diese Schatten sind weit und sehr weich (bis 80px Unschärfe bei niedriger Deckung) — kein harter Schlagschatten, sondern diffuses Tageslicht.

### Shadow Vocabulary
- **Schwebende Karte** (`box-shadow: 0 24px 80px -16px rgba(0,0,0,0.1)`): Formularkarte, Rechnerkarte — die zentralen Arbeitsflächen.
- **Schwebendes Widget** (`0 24px 60px -16px rgba(0,0,0,0.1)`): das Anbieter-Suchwidget im Hero.
- **Menü** (`0 20px 40px -10px rgba(0,0,0,0.12)`): das mobile Navigationspanel.
- **Banner** (`0 24px 80px -16px rgba(0,0,0,0.18)`): der Cookie-Banner, minimal kräftiger, weil er alles überlagert.
- **Bildpanel** (`0 24px 80px -28px rgba(0,0,0,0.45)`): Fotoflächen mit Rundung — dunkler und enger, damit das Bild vom Grund abhebt.
- **Button auf Dunkel** (`0 8px 24px rgba(0,0,0,0.15)`): der weiße CTA auf grünem Band; der einzige Button mit Schatten.
- **Auswahl-Halo** (`0 0 0 4px rgba(16,185,129,0.08)`): kein Schatten im eigentlichen Sinn, sondern ein grüner Hauch um die ausgewählte Rechner-Option.
- **Akzent-Kachel** (`0 8px 24px -4px rgba(16,185,129,0.35)`): das hervorgehobene Ergebnisfeld im Einsparrechner — der einzige eingefärbte Schatten des Systems.

### Named Rules

**Die Schwebe-Regel.** Ein Schatten behauptet, dass ein Element über der Seite liegt. Liegt es nicht darüber, bekommt es eine Kante. Schatten als bloße Hervorhebung gibt es nicht.

**Die Weichheits-Regel.** Schatten sind immer weit und weich (Unschärfe ≥ 20px, Deckung ≤ 0.18 auf Hell) und immer mit negativem Spread. Ein harter, enger Schatten wirkt in diesem System sofort fremd.

## Shapes

Die Formsprache ist durchgehend rund, und der Radius wächst mit der Fläche — das ist die verlässlichste Konstante des Systems. Kleine Interaktionsflächen bleiben knapp gerundet (0.5rem am Navigationslink), Buttons und Eingabefelder mittel (0.75rem), Auswahlkarten und Icon-Kacheln deutlich (1rem), Bildflächen und schwebende Container großzügig (1.75rem–2rem), die zentrale Formularkarte am stärksten (2.5rem). Vollrund (`9999px`) ist reserviert für Statusobjekte: Fortschrittsspur, Häkchen-Punkte, Zähler-Pillen.

Kanten sind Teil der Form, nicht nur der Farbe: interaktive Flächen tragen 2px (`border-2`), rein strukturelle Trennungen 1px. Der Unterschied ist bewusst spürbar — 2px signalisiert „hier passiert etwas", 1px „hier endet etwas".

Icons sind durchgehend Strich-Icons auf einem 24er-Raster mit runden Enden und Ecken; die Strichstärke liegt je nach Rolle zwischen 1.75 (dekorativ) und 3.5 (Vorteils-Häkchen in großen Kacheln). Das Bestätigungshäkchen `M20 6 9 17l-5-5` ist das am häufigsten wiederholte Formmotiv der Seite und faktisch das zweite Markenzeichen neben dem Logo.

### Named Rules

**Die Radien-Treppe.** Der Radius folgt der Fläche: 0.5 → 0.75 → 1 → 1.75 → 2 → 2.5rem. Eine kleine Fläche mit großem Radius (oder umgekehrt) bricht die Treppe und wirkt wie ein Fremdkörper.

**Die Zwei-Pixel-Regel.** Was man anfassen kann, hat 2px Kante. Was nur trennt, hat 1px.

## Components

### Buttons
- **Shape:** mittel gerundet (0.75rem), inline-flex mit 0.5rem Abstand zum Icon; Pfeil-Icon rechts bei vorwärtsführenden Aktionen.
- **Primary** (`btn-primary`, Utility in [global.css](src/styles/global.css)): Solargrün-Fläche, weißer Text, 0.875rem/600, Innenabstand `0.75rem 1.5rem`. Der Standard-CTA im Seiteninhalt.
- **Commit** (Formular- und Widget-Aktion): Solargrün Tief, volle Breite, 0.875rem Innenabstand vertikal, 0.875rem/600. Jede Aktion, die etwas absendet oder einen Schritt abschließt. Deaktiviert: 40 % Deckung, `cursor-not-allowed`, kein Skalieren.
- **On Dark** (`btn-on-dark`): weiße Fläche, Solargrün-Tief-Text, größerer Innenabstand (`1rem 2rem`), 700, plus Schatten „Button auf Dunkel". Ausschließlich auf dem grünen CTA-Band.
- **Quiet / Tertiär:** transparente Fläche, Graphit-500-Text, Hover zu Graphit 700 auf Leinen. Für Ablehnen, Zurück, Abbrechen.
- **Hover / Active:** Farbe geht eine Stufe tiefer (600→700, 700→800), Fläche sinkt auf `scale(0.98)`, beides in 150ms. Das Einsinken ist systemweit und gilt auch für Karten (`0.99`).

### Cards / Containers
- **Corner Style:** 2rem für schwebende Container und Servicekarten, 2.5rem für die Formularkarte, 1rem für Kacheln im Inneren.
- **Background:** Papier für schwebende Karten; Schleier-Töne (`-50`) für thematische Karten, immer mit ihrer Kante.
- **Shadow Strategy:** siehe Elevation — nur schwebende Container tragen Schatten, Inhaltskarten nie.
- **Border:** 1px Graphit 100 im Ruhezustand; interaktive Karten 2px und wechseln bei Hover auf `emerald-200` mit Schleier-Füllung.
- **Internal Padding:** 1.25rem–1.5rem in kompakten Karten, 2rem–2.5rem in Sektionskarten.

### Inputs / Fields
- **Style:** gefüllt statt umrandet-leer — Leinen-Fläche, 2px Graphit-100-Kante, 0.75rem Radius, `0.75rem 1rem` Innenabstand, Platzhalter in Graphit 400. Label darüber in 0.875rem/500 Graphit 700.
- **Focus:** die Fläche wird weiß, die Kante wechselt auf `emerald-400` — das Feld „öffnet" sich. Kein Ring, kein Glow.
- **Error:** Kante auf Warnrot Kante, darunter eine 0.75rem-Zeile in Warnrot mit Warn-Icon. Die Feldfläche bleibt neutral.
- **Numerische Felder** setzen `inputMode="numeric"` und begrenzen die Länge (PLZ: 5) — auf dem Handy erscheint direkt der Ziffernblock.

### Option Cards (Signature)
Die zentrale Auswahlmechanik in Rechner und Formularen — statt Radiobuttons wird die ganze Fläche zur Schaltfläche.
- **Ruhezustand:** Papier, 2px Graphit 100, Text Graphit 700, linksbündig, 1rem Radius, mindestens 1rem/1.25rem Innenabstand.
- **Hover:** Kante `emerald-200`, Fläche Schleier bei 30–40 % Deckung.
- **Ausgewählt:** Kante Solargrün Signal, Fläche Solargrün Schleier, Text Graphit 900, plus ein 20px-Häkchenkreis in Solargrün Signal rechts. Im Rechner zusätzlich der Auswahl-Halo.
- Optionen tragen häufig ein zweites, kleineres Sublabel (Graphit 500, im ausgewählten Zustand Solargrün) — die Einordnung („≈ mittleres Haus") steht direkt am Wert.
- Anfrageformulare: gelieferte SVG-Icons v2 links neben dem Label (32 px mobil, 48 px ab `sm`). Icons sind dekorativ; Optionen ohne passendes Motiv bleiben ohne Icon. Zuordnung: `src/lib/form-option-icons.ts`, Quellen: [docs/solar-icons.md](docs/solar-icons.md), [docs/heat-pump-icons.md](docs/heat-pump-icons.md).

### Navigation
- **Header:** fixiert, 4rem hoch, Papier bei 95 % mit `backdrop-blur-md` und einer Haarlinie in Graphit 100/80. Wortmarke links (Logo 36px + „Grün" in Solargrün, „Check" in Graphit 900), Links mittig in 0.875rem/500 Graphit 500, CTA rechts in Solargrün Tief.
- **Link-Zustände:** Ruhe Graphit 500 → Hover Graphit 900 auf Leinen-Fläche mit 0.5rem Radius, 150ms.
- **Mobil:** ab unter `lg` ein Hamburger-Button; das Panel öffnet als schwebende Karte (16rem breit, 1rem Radius, Menü-Schatten) unterhalb des Headers, mit dem Haupt-CTA als abgetrennter letzter Eintrag.
- **Footer:** Graphit 950, vierspaltig (`2fr 1fr 1fr 1fr`), Links in Graphit 400 mit Hover auf `emerald-400` — der einzige Ort, an dem ein helleres Grün auf Dunkel eingesetzt wird.

### Progress (Signature)
Der Schrittzähler der Anfragestrecken: eine Zeile aus Zurück-Link (links), Kategorielabel in Solargrün-Versalien (mittig) und „Schritt X von Y" in `tabular-nums` (rechts), darüber eine 6px-Spur in Graphit 100 mit vollrunder Solargrün-Signal-Füllung, die in 500ms nachzieht. Der Rechner nutzt dieselbe Logik als Punkt-Kette mit `ring-4 ring-emerald-100` am aktiven Schritt.

### FAQ Accordion
Zeilen getrennt durch Graphit-100-Haarlinien, Frage in 0.875rem/600 Graphit 800, rechts ein 28px-Kreis mit Plus-Icon. Geöffnet: der Kreis füllt sich mit Solargrün und dreht 45° zum Kreuz; die Antwort fährt über `grid-template-rows: 0fr → 1fr` in 300ms auf, der Text folgt mit 100ms Verzögerung in der Deckung.

## Do's and Don'ts

### Do:
- **Do** jede Aktion in Solargrün Tief (`emerald-700`) setzen und den Hover eine Stufe tiefer (`emerald-800`) — das ist die einzige Buttonfarbe für Zusagen im gesamten System.
- **Do** Auswahl flächig bauen: ganze Karte klickbar, 2px Kante, Häkchenkreis im ausgewählten Zustand. Radiobuttons und Checkboxen im Systemlook gibt es nur dort, wo Mehrfachauswahl fachlich zwingend ist.
- **Do** getönte Flächen immer als Paar setzen (`-50` Füllung + `-100` Kante).
- **Do** jedem Textblock eine `ch`-Grenze geben (46–52ch Fließtext, ≤60ch Sekundärtext).
- **Do** jede Sektion mit einem Solargrün-Versallabel eröffnen, dann die Überschrift.
- **Do** neue Sektionen in den Wechsel Papier/Leinen einfügen und dunkle Bänder als Zäsur einzeln stehen lassen.
- **Do** Touch-Ziele großzügig halten (≥ 44px Höhe, in Formularen faktisch 56px) — die Strecken werden am Handy ausgefüllt.
- **Do** Bewegung hinter `prefers-reduced-motion` absichern und im Endzustand enden lassen.

### Don't:
- **Don't** Bernstein oder Himmel auf Buttons, Links oder Fortschritt einsetzen. Kategoriefarben identifizieren, sie handeln nie.
- **Don't** Karten im Seitenfluss Schatten geben. Schatten heißt „schwebt über der Seite" — alles andere bekommt eine Kante.
- **Don't** harte, enge Schatten verwenden (Unschärfe < 20px, Deckung > 0.18 auf Hell).
- **Don't** eine zweite Schriftfamilie einführen. Betonung entsteht über Gewicht, Größe oder Solargrün.
- **Don't** drei gleich große Karten nebeneinander als Standardlayout nehmen; asymmetrische Zweispalter sind die Norm.
- **Don't** Fokusindikatoren entfernen. `focus:outline-none` ist nur zulässig, wenn ein sichtbarer Ersatz danebensteht — bei Eingabefeldern der Wechsel auf weiße Fläche mit `emerald-400`-Kante.
- **Don't** Dringlichkeitsmuster bauen: Countdowns, „nur noch heute"-Badges, blinkende Hinweise, rote Alarmflächen. Sie widersprechen dem North Star direkt.
- **Don't** Komponenten entwerfen, die Belege voraussetzen, die es nicht gibt — Sternebewertungs-Widgets, Testimonial-Karussells, Partnerlogo-Wände, Zähler mit „Vergleiche heute". Ohne echte Daten erzeugen sie erfundene Beweise (siehe [PRODUCT.md](PRODUCT.md), „Evidence on Hand").
- **Don't** neue Farben außerhalb dieser Palette einführen. Der Astro-Starter brachte ein `ContactForm.tsx` mit `blue-500` und `gray-300` mit; es war nie eingebunden und wurde am 2026-08-18 entfernt — Starter-Reste sind kein Präzedenzfall.
