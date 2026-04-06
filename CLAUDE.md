# GrünCheck — Projekt-Dokumentation

## Kundendaten
- **Firma:** GrünCheck
- **Branche:** Vergleichsportal für Solarnlagen-, Wärmepumpen und Energieberater anbieter
- **Stadt:** Nürnberg
- **Ansprechpartner:** [TODO]
- **Website-URL:** [TODO]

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

---

## Seiten
| Seite | Datei | Status |
|---|---|---|
| Startseite | `src/pages/index.astro` | [ ] In Arbeit |
| Impressum | `src/pages/impressum.astro` | [ ] TODO |
| Datenschutz | `src/pages/datenschutz.astro` | [ ] TODO |

---

## Notizen
<!-- Hier Projekt-spezifische Notizen ergänzen -->
