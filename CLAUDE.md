# GrünCheck — Projekt-Dokumentation

## Kundendaten
- **Firma:** GrünCheck
- **Branche:** Vergleichsportal für Solaranlagen-, Wärmepumpen- und Energieberatungs-Anbieter
- **Stadt:** Nürnberg
- **Ansprechpartner:** [TODO]
- **Website-URL:** `https://www.xn--grncheck-75a.de` (Punycode für `grüncheck.de`) —
  identisch mit `site` in `astro.config.mjs` und `url` in `src/lib/constants.ts`

---

## Tech-Stack
- **Framework:** Astro (mit SSR-Fähigkeit)
- **UI-Komponenten:** React (via Astro Islands)
- **Styling:** Tailwind CSS v4
- **Hosting:** Vercel (kostenlos)
- **Sprache:** TypeScript (strict)

---

## Entwicklungsregeln

### Architektur
- Statische Elemente → `.astro` Dateien (Header, Footer, Hero, Cards)
- Interaktive Elemente → `.tsx` React-Komponenten (Formulare, Navigation, Widgets)
- React-Komponenten brauchen IMMER eine `client:` Directive in der .astro-Datei
- Standard-Directive: `client:visible` (lädt JS erst beim Scrollen)
- Nur `client:load` für Elemente die sofort interaktiv sein müssen (Navigation, Cookie-Banner)

### Ordnerstruktur
```
src/
├── components/
│   ├── astro/        → Statische Komponenten (.astro)
│   └── react/        → Interaktive Komponenten (.tsx)
├── layouts/
│   └── BaseLayout.astro → HTML-Grundgerüst + Meta-Tags
├── pages/            → Jede Datei = eine URL-Route
├── styles/
│   └── global.css    → Tailwind + Custom CSS
└── lib/
    └── constants.ts  → Kundendaten, Navigation, Config
```

### Coding-Standards
- Mobile-First: Erst Mobile-Styles, dann `md:` und `lg:` Breakpoints
- Semantisches HTML: `header`, `nav`, `main`, `section`, `article`, `footer`
- Bilder: WebP-Format, `alt`-Tags, lazy loading
- Keine inline Styles — nur Tailwind-Klassen
- TypeScript strict für alle .ts und .tsx Dateien
- Komponenten-Props immer mit Interface definieren

### SEO (bei jeder Seite beachten)
- Einzigartiger `<title>` pro Seite (max. 60 Zeichen, Keyword vorne)
- `<meta description>` pro Seite (max. 160 Zeichen)
- Genau eine `<h1>` pro Seite mit Haupt-Keyword
- Strukturierte Daten (JSON-LD) für LocalBusiness im BaseLayout
- Sitemap.xml und robots.txt aktiv (Astro-Integration)
- Bilder: WebP, alt-Tags mit Keywords, lazy loading

### GEO (Generative Engine Optimization)
- Überschriften als Fragen formulieren die Nutzer stellen
- Erste 200 Wörter beantworten die Hauptfrage direkt
- Inhalte in eigenständige, extrahierbare Blöcke strukturieren
- KI-Crawler (ChatGPT-User, PerplexityBot) NICHT blockieren
- FAQ-Section mit echten Kundenfragen
- Regelmäßig aktualisieren (Datum anzeigen)

### Dynamische Features
- Kontaktformular: React + `client:visible`
- Mobile Navigation: React + `client:load`
- Terminbuchung: Calendly/Cal.com Embed oder externer Link
- Google Maps: iframe-Embed (kostenlos) oder JS API (React)
- Cookie-Banner: React + `client:load`

---

## Befehle
| Befehl | Was er tut |
|---|---|
| `npm run dev` | Dev-Server starten (localhost:4321) |
| `npm run build` | Production-Build |
| `npm run preview` | Build lokal testen |
| `npm run check` | Typprüfung (`astro check`) — `npm run build` prüft **keine** Typen |

---

## Seiten
Alle Seiten sind live. Offene Punkte betreffen Inhalte, nicht die Existenz der
Seiten — siehe lokale `TODO.md`.

| Seite | Datei | Status |
|---|---|---|
| Startseite | `src/pages/index.astro` | ✅ live |
| Photovoltaik | `src/pages/photovoltaik.astro` | ✅ live |
| Photovoltaik: Kosten & Preise | `src/pages/photovoltaik/kosten.astro` | ✅ live |
| Photovoltaik: Angebote finden | `src/pages/photovoltaik/angebote.astro` | ✅ live |
| Photovoltaik: So funktioniert's | `src/pages/photovoltaik/funktion/index.astro` | 🟡 Entwurf |
| … Solarmodule | `src/pages/photovoltaik/funktion/solarmodule.astro` | 🟡 Entwurf |
| … Wechselrichter | `src/pages/photovoltaik/funktion/wechselrichter.astro` | 🟡 Entwurf |
| … Stromspeicher | `src/pages/photovoltaik/funktion/stromspeicher.astro` | 🟡 Entwurf |
| … Dach | `src/pages/photovoltaik/funktion/dach.astro` | 🟡 Entwurf |
| Wärmepumpe | `src/pages/waermepumpe.astro` | ✅ live |
| Wärmepumpe: Kosten & Preise | `src/pages/waermepumpe/kosten.astro` | ✅ live |
| Wärmepumpe: Angebote finden | `src/pages/waermepumpe/angebote.astro` | ✅ live |
| Wärmepumpe: So funktioniert's | `src/pages/waermepumpe/funktion/index.astro` | 🟡 Entwurf |
| … Luft-Wasser-Wärmepumpe | `src/pages/waermepumpe/funktion/luft-wasser-waermepumpe.astro` | 🟡 Entwurf |
| … Kompressor | `src/pages/waermepumpe/funktion/kompressor.astro` | 🟡 Entwurf |
| … Stromverbrauch | `src/pages/waermepumpe/funktion/stromverbrauch.astro` | 🟡 Entwurf |
| … Altbau | `src/pages/waermepumpe/funktion/altbau.astro` | 🟡 Entwurf |
| … Mit Photovoltaik | `src/pages/waermepumpe/funktion/photovoltaik.astro` | 🟡 Entwurf |
| Energieberatung | `src/pages/energieberatung.astro` | ✅ live |
| Energieberatung: Vorteile | `src/pages/energieberatung/vorteile.astro` | 🟡 Entwurf |
| Energieberatung: Förderungen | `src/pages/energieberatung/foerderung.astro` | 🟡 Entwurf |
| Energieberatung: So funktioniert's | `src/pages/energieberatung/funktion/index.astro` | 🟡 Entwurf |
| … Sanierungsfahrplan | `src/pages/energieberatung/funktion/sanierungsfahrplan.astro` | 🟡 Entwurf |
| Photovoltaik: Einsparrechner | `src/pages/photovoltaik/rechner.astro` | 🟡 Entwurf |
| Einsparrechner | `src/pages/rechner.astro` | ✅ live |
| Anfrage (Auswahl) | `src/pages/anfrage.astro` | ✅ live |
| Anfrage Photovoltaik | `src/pages/anfrage-photovoltaik.astro` | ✅ live |
| Anfrage Wärmepumpe | `src/pages/anfrage-waermepumpe.astro` | ✅ live |
| Anfrage Energieberatung | `src/pages/anfrage-energieberatung.astro` | ✅ live |
| Impressum | `src/pages/impressum.astro` | ✅ live |
| Datenschutz | `src/pages/datenschutz.astro` | ✅ live |
| Cookie-Richtlinien | `src/pages/cookies.astro` | ✅ live |
| AGB | `src/pages/agb.astro` | ✅ live |

### API-Routen (SSR)
| Route | Datei |
|---|---|
| `POST /api/anfrage-solar` | `src/pages/api/anfrage-solar.ts` |
| `POST /api/anfrage-waermepumpe` | `src/pages/api/anfrage-waermepumpe.ts` |
| `POST /api/anfrage-energieberatung` | `src/pages/api/anfrage-energieberatung.ts` |

---

## Notizen
<!-- Hier Projekt-spezifische Notizen ergänzen -->
- **Sicherheits-Updates laufen automatisch** (`.github/`): `security-autopatch.yml`
  führt täglich `npm audit fix` aus, prüft check/test/build und mergt den PR;
  Reste, die nur per Major-Update gingen, landen als Issue. Dependabot-PRs
  (Patch/Minor) mergt `dependabot-automerge.yml` nach grüner Prüfung.
  Abschalten des Auto-Merge: Repo-Variable `AUTOPATCH_AUTOMERGE=false`.
- `overrides` in `package.json`: `tar` (über @vercel/nft → node-pre-gyp),
  `css-what` und `domutils` (beide über astro → svgo → css-select) sind auf gepatchte Versionen
  gezwungen, weil die Elternpakete noch alte Bereiche verlangen. Entfernen,
  sobald die Eltern nachziehen.
- **PostHog** (Statistiken, Heatmaps, bewusst keine Aufzeichnungen): `src/lib/posthog.ts`, EU-Server, lädt nur
  mit Einwilligung und nur mit `PUBLIC_POSTHOG_KEY` (in Vercel nur „Production“).
  Bereiche, in denen Antworten von Besuchern als Text erscheinen, brauchen
  `data-eingaben`. Kommt ein weiterer Analysedienst dazu: Texte ergänzen und
  `CONSENT_VERSION` in `src/lib/analytics.ts` erhöhen.
