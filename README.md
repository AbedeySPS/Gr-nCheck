# GrünCheck

Vergleichsportal für Solaranlagen, Wärmepumpen und Energieberatung.
Astro mit React Islands, Tailwind CSS v4, TypeScript, Supabase, Hosting auf Vercel.

## Einrichten

Benötigt Node.js ab 22.12.

```sh
npm install
cp .env.example .env   # Werte eintragen, .env wird nicht eingecheckt
npm run dev            # http://localhost:4321
```

## Befehle

| Befehl | Zweck |
| --- | --- |
| `npm run dev` | Dev-Server |
| `npm run build` | Production-Build (prüft keine Typen) |
| `npm run check` | Typprüfung |
| `npm test` | Tests |

## Weitere Dokumentation

- [CLAUDE.md](CLAUDE.md): Entwicklungsregeln
- [PRODUCT.md](PRODUCT.md) und [DESIGN.md](DESIGN.md): Produkt und Gestaltung
- [docs/aroundhome-integration.md](docs/aroundhome-integration.md): Lead-Weiterleitung
