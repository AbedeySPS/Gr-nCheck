**Die bestehende Anwendung erfasst Leads über drei React-Funnels und speichert sie in Supabase. Eine automatische Übergabe an Aroundhome oder andere Lead-Partner ist im Repository nicht implementiert.** Nach erfolgreicher Speicherung wird optional eine GA4-Conversion gemeldet.

Ich habe ausschließlich lesend gearbeitet. Es wurden keine Dateien verändert, keine Formulare abgesendet und keine Datenbankmigrationen ausgeführt. `git status` und `git diff` sind unverändert leer. Die Aussagen zum Datenbankschema beziehen sich auf die vorhandenen SQL-Migrationen; den tatsächlichen Stand der produktiven Supabase-Datenbank und externe Dashboard-Konfigurationen habe ich nicht geprüft.

**A. Architekturübersicht**

Die Versionen aus `package-lock.json` sind:

| Bereich | Tatsächlicher Stand |
|---|---|
| Framework | Astro **7.2.9** |
| Interaktive Oberfläche | React **19.2.4**, eingebunden als Astro Islands |
| Styling | Tailwind CSS **4.2.2**, über das Vite-Plugin |
| Sprache | TypeScript **5.9.3**, `astro/tsconfigs/strict` |
| Deployment | Vercel-Adapter **11.0.8** |
| Datenbankzugriff | `@supabase/supabase-js` **2.103.0**, serverseitig |
| Backend | Drei eigene Astro-API-Routen im selben Projekt |

Belege: [package.json](/Users/kassabdu/Gr-nCheck/package.json), [astro.config.mjs](/Users/kassabdu/Gr-nCheck/astro.config.mjs), [tsconfig.json](/Users/kassabdu/Gr-nCheck/tsconfig.json).

In `astro.config.mjs` steht `output: 'server'`. Startseite und die drei Produktseiten setzen zusätzlich `export const prerender = true`. Anfrage-, Rechner- und Rechtsseiten setzen kein explizites Prerendering.

Die Struktur folgt den Projektvorgaben:

- `src/pages/`: Seiten und API-Endpunkte.
- `src/components/astro/`: überwiegend statische Darstellung.
- `src/components/react/`: Formular-Wizards, Navigation, Rechner und Cookie-Banner.
- `src/lib/`: Validierung, Speicherung, Tracking und Konfiguration.
- `supabase/migrations/`: Datenbankschema.

**Der Haupt-Funnel liegt unter `/anfrage` und den drei produktspezifischen Anfrage-Routen.**

| URL | Seiten-Datei | Eingebundene Komponente |
|---|---|---|
| `/anfrage` | [anfrage.astro](/Users/kassabdu/Gr-nCheck/src/pages/anfrage.astro) | `SolarQuoteForm`, standardmäßig Kategorieauswahl |
| `/anfrage-photovoltaik` | [anfrage-photovoltaik.astro](/Users/kassabdu/Gr-nCheck/src/pages/anfrage-photovoltaik.astro) | `SolarQuoteForm initialScreen="form"` |
| `/anfrage-waermepumpe` | [anfrage-waermepumpe.astro](/Users/kassabdu/Gr-nCheck/src/pages/anfrage-waermepumpe.astro) | `HeatPumpQuoteForm` |
| `/anfrage-energieberatung` | [anfrage-energieberatung.astro](/Users/kassabdu/Gr-nCheck/src/pages/anfrage-energieberatung.astro) | `EnergyConsultingQuoteForm` |

Alle vier verwenden tatsächlich **`client:load`**.

Die Schrittsteuerung befindet sich vollständig in den jeweiligen Formular-Komponenten, nicht in separaten Dateien pro Schritt:

| Komponente | Fachfragen | Kontaktschritte | Gesamt |
|---|---:|---:|---:|
| `SolarQuoteForm` | 9 | 4 | 13 |
| `HeatPumpQuoteForm` | 8 | 4 | 12 |
| `EnergyConsultingQuoteForm` | 6 | 4 | 10 |

Gemeinsame Funktionsnamen und Strukturen:

- `OPTION_STEPS`: Fragen, Feldnamen und auswählbare Antwortwerte.
- `initialFormData` und `FormData`: Formularzustand.
- `currentStep`: aktuelle Schrittnummer.
- `validateStep()`: Validierung des jeweiligen Schritts.
- `handleOptionSelect()`: Auswahl speichern und nach 150 ms weiterschalten.
- `handleNext()` / `handleBack()`: Navigation.
- `handleSubmit()`: POST an den jeweiligen Backend-Endpunkt.
- `schrittName()` / `KONTAKT_SCHRITTE`: Namen für Funnel-Tracking.
- `SuccessScreen`: Bestätigung nach erfolgreicher API-Antwort.

`ProviderSearch` im Hero verlinkt aktuell direkt auf die drei Anfrageformulare. Seine weiteren PLZ-/Erfolgszustände sind verbliebene UI-Logik: Die sichtbare Kategorieauswahl setzt weder `selected` noch den Schritt `plz`. Es gibt dort **keine echte Anbietersuche und keinen Lead-Insert**. Beleg: [ProviderSearch.tsx](/Users/kassabdu/Gr-nCheck/src/components/react/ProviderSearch.tsx).

Der Einsparrechner ist ein eigener, rein clientseitiger Vorlauf. Er speichert keinen Lead und überträgt seine Antworten nicht in das anschließend verlinkte Anfrageformular.

**Environment Variables**

Dokumentiert sind genau diese Variablen:

| Variable | Nutzung | Verhalten bei fehlendem Wert |
|---|---|---|
| `SUPABASE_URL` | Datenbankverbindung | Fehler beim Laden des Supabase-Moduls |
| `SUPABASE_SERVICE_ROLE_KEY` | privilegierter serverseitiger Zugriff | Fehler beim Laden des Supabase-Moduls |
| `GA4_MEASUREMENT_ID` | serverseitige Conversion | GA4-Meldung entfällt |
| `GA4_API_SECRET` | serverseitige Conversion | GA4-Meldung entfällt |

Belege: [.env.example](/Users/kassabdu/Gr-nCheck/.env.example), [src/env.d.ts](/Users/kassabdu/Gr-nCheck/src/env.d.ts), [supabase.ts](/Users/kassabdu/Gr-nCheck/src/lib/supabase.ts:15).

Die Module lesen zuerst `process.env`. Nur im Entwicklungsmodus folgt ein Fallback auf `import.meta.env`. Keine der vier Variablen hat ein `PUBLIC_`-Präfix.

`.gitignore` ignoriert `.env*` mit Ausnahme von `.env.example`. Im untersuchten Arbeitsverzeichnis liegt nur diese Vorlage. Die tatsächlichen Vercel-Werte sind daraus nicht ersichtlich. Die GTM-ID `GTM-W8LL2JF2` steht fest im Layout; Aroundhome-Variablen existieren bislang nicht.

**B. Lead-Datenfluss Schritt für Schritt**

Der Ablauf ist für alle drei Produkte gleich; API-Route, Kategorie und Feldmapping unterscheiden sich.

```text
React-Wizard
    ↓ handleSubmit(): JSON-POST
Astro-API-Route
    ↓ validateAnfrage() + extractTrackingMeta()
anfrageSpeichern()
    ↓ Supabase-Insert
Produktspezifische Lead-Tabelle
    ↓ optional: sendGenerateLead() → Google Analytics
HTTP 200 { ok: true }
    ↓ trackAnfrageSubmit() → GTM-dataLayer
Erfolgsansicht mit GC-Referenz
```

1. **Formular öffnen.** Die React-Komponente initialisiert alle Antworten im lokalen State. Eine Referenznummer `GC-XXXXX` wird mit `Math.random()` erzeugt und bleibt während dieser Komponenteninstanz gleich.

2. **Fragen beantworten.** Auswahlantworten schalten automatisch weiter. Kontaktschritte verwenden `handleNext()` und `validateStep()`. Zwischenstände werden weder in Supabase noch in Browser-Storage gespeichert.

3. **Absenden.** `handleSubmit()` validiert den letzten Schritt und setzt `isSubmitting = true`. Der Button wird deaktiviert.

4. **Payload aufbauen.** Übertragen werden:
   - sämtliche Felder aus `formData`;
   - `referenceNumber`;
   - die Daten aus `getAttribution()`;
   - `analyticsConsent` und `marketingConsent` aus `getConsentPrefs()`.

5. **Produktspezifische Route aufrufen.**

| Produkt | POST-Endpunkt | Zieltabelle |
|---|---|---|
| Photovoltaik | `/api/anfrage-solar` | `public.solar_anfragen` |
| Wärmepumpe | `/api/anfrage-waermepumpe` | `public.waermepumpen_anfragen` |
| Energieberatung | `/api/anfrage-energieberatung` | `public.energieberatung_anfragen` |

Belege: [anfrage-solar.ts](/Users/kassabdu/Gr-nCheck/src/pages/api/anfrage-solar.ts), [anfrage-waermepumpe.ts](/Users/kassabdu/Gr-nCheck/src/pages/api/anfrage-waermepumpe.ts), [anfrage-energieberatung.ts](/Users/kassabdu/Gr-nCheck/src/pages/api/anfrage-energieberatung.ts).

6. **Serverseitig validieren.** `validateAnfrage(body, KATEGORIE_FELDER)` prüft:
   - Payload ist ein Objekt;
   - Referenz, Kontakt- und Produktfelder sind nicht leere Strings;
   - höchstens 200 Zeichen pro Pflicht-Textfeld;
   - PLZ besteht aus fünf Ziffern;
   - E-Mail entspricht dem vorhandenen Regex;
   - `privacyAccepted === true`.

   Ungültiges JSON oder ungültige Eingaben ergeben HTTP 400. Antwortwerte werden serverseitig **nicht gegen die Auswahloptionen geprüft**.

7. **Tracking separat auslesen.** `extractTrackingMeta()` übernimmt nur bekannte Trackingfelder. Unbrauchbare Werte werden verworfen, Texte auf 500 Zeichen begrenzt. Tracking darf die Anfrage nicht ablehnen. Bei Analytics-Zustimmung und fehlender GA-Client-ID wird `generateClientId()` verwendet.

8. **Felder auf Datenbankspalten abbilden.** Beispielsweise `firstName → vorname`, `roofType → dachtyp` und `privacyAccepted → datenschutz_akzeptiert`. Die vollständige Zuordnung folgt in D.

9. **Lead speichern.** `anfrageSpeichern()` führt aus:

   ```ts
   supabase.from(tabelle).insert({ ...attribution, ...kernZeile })
   ```

   Bei `PGRST204` oder `42703` erfolgt genau ein zweiter Insert ohne Attribution. Andere zurückgegebene Datenbankfehler führen zu HTTP 500.

   Die Funktion liefert nur `{ ok, attributionVerworfen }`, **keine gespeicherte Zeile und keine UUID**. Beleg: [anfrage-speichern.ts](/Users/kassabdu/Gr-nCheck/src/lib/anfrage-speichern.ts:39).

10. **Conversion melden.** Erst nach erfolgreichem Insert wartet die Route auf `sendGenerateLead()`. Die Funktion hat ein Zwei-Sekunden-Timeout. Fehlende Zustimmung, fehlende Konfiguration oder ein fehlgeschlagener GA4-Request verhindern die erfolgreiche Lead-Antwort nicht.

11. **Erfolg bestätigen.** Die Route antwortet mit HTTP 200 und `{ ok: true }`. Das Frontend prüft lediglich `res.ok`, pusht `anfrage_submit` in den GTM-dataLayer und zeigt die Erfolgsansicht.

12. **Bei Fehlern erneut senden.** Das Frontend setzt `submitError`, behält die Eingaben im React-State und bietet „Erneut senden“. Ein Neuladen der Seite verwirft diese Eingaben.

**Der technische Ablauf endet derzeit bei Speicherung und Conversion-Tracking. Eine anschließende Partnerübergabe existiert nicht.**

**C. Datenbankschema der relevanten Tabellen**

Verwendet wird **Supabase mit PostgreSQL**, angesprochen über den Supabase-JavaScript-Client und dessen Tabellen-API.

Schemaquellen:

- [20260728093955_anfragen.sql](/Users/kassabdu/Gr-nCheck/supabase/migrations/20260728093955_anfragen.sql)
- [20260818172851_attribution.sql](/Users/kassabdu/Gr-nCheck/supabase/migrations/20260818172851_attribution.sql)

Es gibt drei eigenständige Lead-Tabellen. Eine gemeinsame `leads`-Tabelle, Partner-Tabelle oder Zuordnungstabelle ist in den Migrationen nicht vorhanden.

**Gemeinsame Spalten aller drei Tabellen**

| Spalte | Typ | Vorgabe / Bedeutung |
|---|---|---|
| `id` | `uuid` | Primary Key, Default `gen_random_uuid()` |
| `created_at` | `timestamptz` | NOT NULL, Default `now()` |
| `referenz_nummer` | `text` | NOT NULL, **nicht UNIQUE** |
| `plz` | `text` | NOT NULL, CHECK auf fünf Ziffern |
| `anrede` | `text` | NOT NULL |
| `vorname` | `text` | NOT NULL |
| `nachname` | `text` | NOT NULL |
| `email` | `text` | NOT NULL, CHECK auf E-Mail-Muster |
| `telefon` | `text` | NOT NULL |
| `strasse` | `text` | NOT NULL; Straße und Hausnummer gemeinsam |
| `ort` | `text` | NOT NULL |
| `datenschutz_akzeptiert` | `boolean` | NOT NULL, CHECK erzwingt `true` |
| `status` | `text` | NOT NULL, Default `neu`, eingeschränkte Werte |

Zulässige Statuswerte:

```text
neu | kontaktiert | vermittelt | abgelehnt
```

Die API schreibt `status` nicht explizit; neue Leads erhalten den Datenbank-Default `neu`. Es gibt im Anwendungscode **keine Status-Update-Funktion**. Die Migration beschreibt die Pflege über das Supabase-Dashboard.

**Produktspezifische Spalten — jeweils `text NOT NULL`**

| Tabelle | Zusätzliche Spalten |
|---|---|
| `solar_anfragen` | `dachtyp`, `dacheindeckung`, `ausrichtung`, `dachflaeche`, `jahresverbrauch`, `batteriespeicher`, `elektroauto`, `zeitplan`, `eigenheim` |
| `waermepumpen_anfragen` | `aktuelle_heizung`, `hausart`, `baujahr`, `beheizungsflaeche`, `warmwasser`, `heizsystem`, `zeitplan`, `eigenheim` |
| `energieberatung_anfragen` | `gebaeudetyp`, `baujahr`, `sanierungsstatus`, `beratungsziel`, `foerderberatung`, `eigenheim` |

Die Antwortwerte sind in SQL-Kommentaren dokumentiert, aber nicht durch ENUMs oder Werte-CHECKs abgesichert.

**Attributionsspalten — in allen drei Tabellen `text`, nullable**

```text
gclid
gbraid
wbraid
utm_source
utm_medium
utm_campaign
utm_term
utm_content
landing_page
referrer
ga_client_id
```

`ga_session_id`, `analyticsConsent` und `marketingConsent` werden **nicht gespeichert**.

**Indizes und Zugriffsschutz**

Jede Tabelle besitzt Indizes auf:

- `created_at DESC`;
- `referenz_nummer`, nicht eindeutig;
- `(utm_campaign, created_at DESC)`, partiell bei vorhandener Kampagne;
- `gclid`, partiell bei vorhandener Klick-ID.

Row Level Security ist aktiviert, ohne Policies in den Migrationen. Der serverseitige Service-Role-Key umgeht RLS. Im Frontend ist kein Supabase-Client eingebunden.

**Nicht vorhanden:** Fehlerhistorie, Zustellstatus, Partner-ID, externe Lead-ID, Zustellversuche, Consent-Version, `updated_at`, Statushistorie oder Fremdschlüssel zwischen Leads und Partnern.

**D. Funnel-Fragen und interne Feldnamen**

Die folgenden Tabellen zeigen die tatsächlich im Formular auswählbaren Werte. Sie sind keine serverseitig erzwungenen Wertelisten.

**Photovoltaik — Schritte 1–9**

Quelle: [SolarQuoteForm.tsx](/Users/kassabdu/Gr-nCheck/src/components/react/SolarQuoteForm.tsx:54), `OPTION_STEPS`.

| Schritt / Frage | Formularfeld → DB-Spalte | Antwortwerte mit Anzeigetext |
|---|---|---|
| 1. Welche Dachart haben Sie? | `roofType` → `dachtyp` | `satteldach` = Satteldach; `flachdach` = Flachdach; `pultdach` = Pultdach; `walmdach` = Walmdach; `sonstiges` = Sonstiges |
| 2. Womit ist Ihr Dach gedeckt? | `roofMaterial` → `dacheindeckung` | `ziegel` = Ziegel; `bitumen` = Bitumen; `blech` = Blech / Metall; `asbest` = Asbest / Faserzement; `sonstiges` = Sonstiges |
| 3. In welche Richtung zeigt Ihr Dach? | `roofDirection` → `ausrichtung` | `sued` = Süd; `ost-west` = Ost / West; `nord` = Nord; `unbekannt` = Unbekannt |
| 4. Wie groß ist die verfügbare Dachfläche? | `roofArea` → `dachflaeche` | `unter-30` = Unter 30 m²; `30-60` = 30–60 m²; `ueber-60` = Über 60 m²; `unsicher` = Bin unsicher |
| 5. Wie hoch ist Ihr jährlicher Stromverbrauch? | `annualConsumption` → `jahresverbrauch` | `unter-3000` = Unter 3.000 kWh; `3000-5000` = 3.000–5.000 kWh; `5000-8000` = 5.000–8.000 kWh; `ueber-8000` = Über 8.000 kWh |
| 6. Möchten Sie einen Stromspeicher? | `storage` → `batteriespeicher` | `ja` = Ja, mit Speicher; `nein` = Nein, ohne Speicher; `beratung` = Beratung gewünscht |
| 7. Besitzen Sie ein Elektroauto? | `electricCar` → `elektroauto` | `ja` = Ja, vorhanden; `nein` = Nein; `geplant` = Geplant |
| 8. Wann soll die Anlage installiert werden? | `installationTime` → `zeitplan` | `sofort` = So bald wie möglich; `3-6-monate` = In 3–6 Monaten; `6-12-monate` = In 6–12 Monaten; `nur-info` = Nur Informationen |
| 9. Ist es Ihr Eigenheim? | `ownHome` → `eigenheim` | `ja` = Ja, Eigentümer; `nein` = Nein, Mieter |

**Heizung/Wärmepumpe — Schritte 1–8**

Es gibt einen Wärmepumpen-Funnel, keinen separaten allgemeinen Heizungs-Funnel.

Quelle: [HeatPumpQuoteForm.tsx](/Users/kassabdu/Gr-nCheck/src/components/react/HeatPumpQuoteForm.tsx:51), `OPTION_STEPS`.

| Schritt / Frage | Formularfeld → DB-Spalte | Antwortwerte mit Anzeigetext |
|---|---|---|
| 1. Welche Heizung nutzen Sie aktuell? | `currentHeating` → `aktuelle_heizung` | `gas` = Gas; `oel` = Öl; `strom` = Strom; `fernwaerme` = Fernwärme; `sonstiges` = Sonstiges |
| 2. Welche Hausart haben Sie? | `houseType` → `hausart` | `einfamilienhaus` = Einfamilienhaus; `doppelhaus` = Doppelhaus; `reihenhaus` = Reihenhaus; `mehrfamilienhaus` = Mehrfamilienhaus |
| 3. Wann wurde Ihr Gebäude gebaut? | `buildingYear` → `baujahr` | `vor-1970` = Vor 1970; `1970-1990` = 1970–1990; `1990-2010` = 1990–2010; `nach-2010` = Nach 2010 |
| 4. Wie groß ist die zu beheizende Fläche? | `heatedArea` → `beheizungsflaeche` | `unter-100` = Unter 100 m²; `100-150` = 100–150 m²; `150-200` = 150–200 m²; `ueber-200` = Über 200 m² |
| 5. Soll Warmwasser mit erzeugt werden? | `hotWater` → `warmwasser` | `ja` = Ja; `nein` = Nein |
| 6. Wie wird aktuell geheizt? | `heatingSystem` → `heizsystem` | `heizkoerper` = Heizkörper; `fussbodenheizung` = Fußbodenheizung; `beides` = Beides |
| 7. Wann soll die Wärmepumpe installiert werden? | `installationTime` → `zeitplan` | `sofort` = So bald wie möglich; `3-6-monate` = In 3–6 Monaten; `6-12-monate` = In 6–12 Monaten; `nur-info` = Nur Informationen |
| 8. Ist es Ihr Eigenheim? | `ownHome` → `eigenheim` | `ja` = Ja, Eigentümer; `nein` = Nein, Mieter |

**Energieberatung — Schritte 1–6**

Quelle: [EnergyConsultingQuoteForm.tsx](/Users/kassabdu/Gr-nCheck/src/components/react/EnergyConsultingQuoteForm.tsx:49), `OPTION_STEPS`.

| Schritt / Frage | Formularfeld → DB-Spalte | Antwortwerte mit Anzeigetext |
|---|---|---|
| 1. Um welche Gebäudeart handelt es sich? | `buildingType` → `gebaeudetyp` | `einfamilienhaus` = Einfamilienhaus; `mehrfamilienhaus` = Mehrfamilienhaus; `gewerbeobjekt` = Gewerbeobjekt |
| 2. Wann wurde das Gebäude gebaut? | `buildingYear` → `baujahr` | `vor-1970` = Vor 1970; `1970-1990` = 1970–1990; `1990-2010` = 1990–2010; `nach-2010` = Nach 2010 |
| 3. Wie ist der Sanierungsstatus? | `renovationStatus` → `sanierungsstatus` | `unsaniert` = Unsaniert; `teilweise` = Teilweise saniert; `vollstaendig` = Vollständig saniert |
| 4. Was ist Ihr Beratungsziel? | `consultingGoal` → `beratungsziel` | `energie-sparen` = Energie sparen; `foerderungen` = Förderungen prüfen; `sanierungsplan` = Sanierungsplan; `heizsystem` = Heizsystem wechseln |
| 5. Möchten Sie eine Förderberatung? | `subsidyConsulting` → `foerderberatung` | `ja` = Ja; `nein` = Nein |
| 6. Sind Sie Eigentümer? | `ownHome` → `eigenheim` | `ja` = Ja, Eigentümer; `nein` = Nein, Mieter |

**Gemeinsame Kontaktschritte**

| Sichtbarer Schritt | PV / WP / EB | Formularfeld → DB-Spalte | Eingabe |
|---|---|---|---|
| Ihre Postleitzahl | 10 / 9 / 7 | `plz` → `plz` | Fünf Ziffern |
| Ihre Kontaktdaten: Anrede | 11 / 10 / 8 | `salutation` → `anrede` | `Herr`, `Frau`, `Divers` |
| Ihre Kontaktdaten: Vorname | 11 / 10 / 8 | `firstName` → `vorname` | Pflicht-Freitext |
| Ihre Kontaktdaten: Nachname | 11 / 10 / 8 | `lastName` → `nachname` | Pflicht-Freitext |
| Ihre Kontaktdaten: E-Mail-Adresse | 11 / 10 / 8 | `email` → `email` | Pflicht-E-Mail |
| Ihre Telefonnummer | 12 / 11 / 9 | `phone` → `telefon` | Freitext; clientseitig mindestens sieben Ziffern |
| Ihre Adresse: Straße und Hausnummer | 13 / 12 / 10 | `street` → `strasse` | Gemeinsamer Pflicht-Freitext |
| Ihre Adresse: Ort | 13 / 12 / 10 | `city` → `ort` | Pflicht-Freitext |
| Datenschutzerklärung akzeptieren | 13 / 12 / 10 | `privacyAccepted` → `datenschutz_akzeptiert` | Boolean, muss `true` sein |

Zusätzlich automatisch: `referenceNumber → referenz_nummer`.

**Weitere Fragen im Einsparrechner**

Diese gehören nicht zum gespeicherten Lead. Quelle: [calculatorConfig.ts](/Users/kassabdu/Gr-nCheck/src/lib/calculatorConfig.ts), `PV_STEPS`, `HEAT_PUMP_STEPS` und `CONSUMPTION_OPTIONS`.

| Produkt / Frage | Internes Feld | Antwortwerte |
|---|---|---|
| PV: Wie hoch ist Ihr jährlicher Stromverbrauch? | `consumption` | `1500`, `2500`, `3500`, `4500` — kWh |
| PV: Wie groß ist Ihre verfügbare Dachfläche? | `roofArea` | `30`, `50`, `70`, `100` — m² |
| PV: Welchen Gebäudetyp bewohnen Sie? | `buildingType` | `einfamilienhaus`, `doppelhaus`, `reihenhaus`, `mehrfamilienhaus` |
| PV: Welche Anlagengröße bevorzugen Sie? | `systemSize` | `4`, `6`, `8`, `10` — kWp |
| WP: Wie heizen Sie aktuell? | `heatingType` | `oel`, `gas` |
| WP: Wie hoch ist Ihr Verbrauch? | `consumption` | Öl: `1500`, `2000`, `2500`, `3000` Liter; Gas: `10000`, `15000`, `20000`, `25000` kWh |
| WP: Welchen Gebäudetyp bewohnen Sie? | `buildingType` | `einfamilienhaus`, `doppelhaus`, `reihenhaus`, `mehrfamilienhaus` |
| WP: Welche Wärmeübertragung nutzen Sie? | `heatingDistribution` | `heizkoerper`, `fussbodenheizung`, `beides` |

Für Energieberatung existiert kein Einsparrechner.

**E. Bestehende externe Integrationen**

| Integration | Implementierung | Rolle |
|---|---|---|
| Supabase | `src/lib/supabase.ts`, `anfrage-speichern.ts` | Speicherung der vollständigen Leads |
| GA4 Measurement Protocol | `src/lib/ga4-measurement-protocol.ts` | serverseitige Conversion-Meldung |
| Google Tag Manager | `src/layouts/BaseLayout.astro` | lädt den Container `GTM-W8LL2JF2` |
| Google Ads | `anfrage_submit` im dataLayer | laut Codekommentaren Conversion-Tag im GTM |
| Vercel Analytics | `<Analytics />` im BaseLayout | Seitenanalyse |
| Vercel Speed Insights | `<SpeedInsights />` im BaseLayout | Performance-Messung |

**Nicht im Repository vorhanden:**

- Aroundhome-Anbindung oder anderer Lead-Partner-Client;
- Webhook zur Lead-Weiterleitung;
- eingehender Partner-Status-Webhook;
- Supabase Edge Functions;
- eigener separater Backend-Service;
- Queue, Worker oder geplanter Zustelljob;
- Partnerzuordnung oder Mehrfachweiterleitung.

Die vorhandenen Backend-Endpunkte sind Astro-Routen, die über den Vercel-Adapter serverseitig ausgeführt werden.

**Vollständiger Ablauf der vorhandenen externen Conversion-Meldung**

Nach erfolgreichem Datenbank-Insert ruft jede API-Route `sendGenerateLead()` auf. Bei `analyticsConsent !== true` oder fehlender GA4-Konfiguration endet die Funktion ohne Versand.

Ansonsten sendet sie einen JSON-POST an:

```text
https://www.google-analytics.com/mp/collect
```

Die URL enthält `measurement_id` und `api_secret`. Der Payload enthält:

| Feld | Wert |
|---|---|
| `client_id` | Browser-GA-ID oder erzeugte Ersatz-ID |
| Eventname | `generate_lead` |
| `engagement_time_msec` | `1` |
| `currency` | `EUR` |
| `value` | PV `60`, WP `50`, EB `25` |
| `transaction_id` | `GC-XXXXX` |
| `kategorie` | `photovoltaik`, `waermepumpe`, `energieberatung` |
| `session_id` | falls vorhanden |
| `consent.ad_user_data` | abhängig von Marketing-Zustimmung |
| `consent.ad_personalization` | abhängig von Marketing-Zustimmung |

Kontaktdaten und fachliche Antworten werden in diesem GA4-Payload nicht übertragen.

Die API wartet auf den Request; nach spätestens zwei Sekunden greift dessen Timeout. Das boolesche Ergebnis wird von den API-Routen nicht ausgewertet oder gespeichert. Danach folgt HTTP 200.

Erst anschließend pusht das Frontend über `trackAnfrageSubmit()`:

```text
event: anfrage_submit
kategorie
referenz
wert
einstieg: aktueller URL-Pfad
```

Laut Kommentaren soll dieses Event ausschließlich die Google-Ads-Conversion auslösen. **Die tatsächlichen Tags, Trigger und Consent-Einstellungen des externen GTM-Containers sind nicht im Repository enthalten.**

Belege: [ga4-measurement-protocol.ts](/Users/kassabdu/Gr-nCheck/src/lib/ga4-measurement-protocol.ts:69), [analytics.ts](/Users/kassabdu/Gr-nCheck/src/lib/analytics.ts:85), [constants.ts](/Users/kassabdu/Gr-nCheck/src/lib/constants.ts:42).

**Routing und mehrere Partner**

`ANFRAGE_HREFS`, `SERVICE_ANFRAGE_HREFS`, die Hero-Kategorielinks und `CTA_HREFS` routen lediglich zu Formularseiten. Es gibt keine Auswahl eines Partners anhand von PLZ, Produkt, Eigentum oder anderen Antworten.

Jeder Submit erzeugt einen Insert in genau einer Produkttabelle. Keine Funktion verteilt diesen Lead an mehrere Partner. Anbieterzahlen und „geprüfte Partner“ in der Oberfläche sind keine technische Partnerdatenbank; `PRODUCT.md` bezeichnet die Kennzahlen ausdrücklich als Platzhalter.

**F. Consent-/Tracking-Implementierung**

**Erfasste personenbezogene Angaben**

Alle drei Lead-Funnels erfassen verpflichtend:

- Anrede, Vorname, Nachname;
- E-Mail-Adresse und Telefonnummer;
- PLZ, Ort, Straße mit Hausnummer;
- produktbezogene Gebäude-, Verbrauchs- und Eigentumsangaben;
- Formular-Einwilligung.

Hinzu kommen Referenznummer und optional Attributions-/GA-Kennungen. IP-Adresse, User-Agent, Geburtsdatum, Einkommen, separate Hausnummer und Telefonnummer-Ländercode werden durch die Lead-API nicht als eigene Felder gespeichert.

**Formular-Einwilligung**

In allen drei Komponenten ist `privacyAccepted` zunächst `false`. Die Checkbox im letzten Schritt enthält:

> „gelesen und stimme der Verarbeitung meiner Daten zur Angebotserstellung zu.“

Sie verweist auf `/datenschutz`. `validateStep()` und `validateAnfrage()` verlangen Zustimmung; die Datenbank erzwingt `datenschutz_akzeptiert = true`.

Wärmepumpe und Energieberatung zeigen zusätzlich unter dem Absende-Button einen Hinweis zur Verwendung und Weiterleitung an passende Partnerunternehmen. Dieser zusätzliche Hinweis fehlt im Solarformular.

Die [Datenschutzerklärung](/Users/kassabdu/Gr-nCheck/src/pages/datenschutz.astro:55), Abschnitt 4, und die [AGB](/Users/kassabdu/Gr-nCheck/src/pages/agb.astro:29) beschreiben allgemein eine Weitergabe an Partner und deren weitere Vermittlung.

**Gespeichert wird nur das Boolean.** Es gibt keine separate Consent-Zeit, Textversion, Textkopie, benannten Empfänger oder Historie. `created_at` ist der Speicherzeitpunkt des Leads. Aroundhome wird in diesen Einwilligungstexten nicht genannt.

**Cookie-/Tracking-Einwilligung**

[CookieBanner.tsx](/Users/kassabdu/Gr-nCheck/src/components/react/CookieBanner.tsx:89) speichert unter `localStorage['gruencheck_cookie_consent']`:

```ts
{
  state: 'accepted' | 'rejected' | 'custom',
  prefs: {
    necessary: true,
    analytics: boolean,
    marketing: boolean
  }
}
```

Kein Zeitstempel, keine Versionsnummer und kein Ablaufdatum.

`saveConsent()` aktualisiert Google Consent Mode und löst `gruencheck:consent-updated` aus. Footer und Rechtsseiten können den Banner über `window.gruencheckOpenConsent` erneut öffnen.

Im BaseLayout werden Analyse-/Werbesignale zunächst auf `denied` gesetzt. Vor dem Laden des GTM-Containers wird eine vorhandene Entscheidung aus localStorage wieder eingespielt. Der GTM-Container selbst wird unabhängig von Zustimmung eingebunden. Der Cookie-Banner verwendet tatsächlich **`client:idle`**.

Die beiden Tracking-Booleans werden mit dem Lead-Request übertragen und für GA4 verarbeitet, aber nicht in den Lead-Tabellen gespeichert. Vercel Analytics und Speed Insights werden im Layout ohne eigenen Consent-Zweig eingebunden.

**Attribution und interne IDs**

Quelle: [attribution.ts](/Users/kassabdu/Gr-nCheck/src/lib/attribution.ts:91), initialisiert durch [AnalyticsInit.astro](/Users/kassabdu/Gr-nCheck/src/components/astro/AnalyticsInit.astro).

| Information | Herkunft / Verarbeitung | Speicherung |
|---|---|---|
| UTM Source | URL-Parameter `utm_source` | sessionStorage → DB `utm_source` |
| UTM Medium | URL-Parameter `utm_medium` | sessionStorage → DB `utm_medium` |
| UTM Campaign | URL-Parameter `utm_campaign` | sessionStorage → DB `utm_campaign` |
| UTM Term / Content | gleichnamige URL-Parameter | sessionStorage → gleichnamige DB-Spalten |
| Google-Klick-IDs | `gclid`, `gbraid`, `wbraid` | sessionStorage → gleichnamige DB-Spalten |
| Landingpage | `pathname + search`, ohne Origin | sessionStorage → DB `landing_page` |
| Referrer | `document.referrer` | sessionStorage → DB `referrer` |
| GA-Client-ID | `_ga`-Cookie beim Absenden | DB `ga_client_id` |
| GA-Session-ID | erstes passendes `_ga_*`-Cookie | nur Request/GA4, keine DB-Spalte |
| sichtbare Referenz | clientseitiges `referenceNumber` | DB `referenz_nummer`, Erfolgsansicht, Tracking |
| interne Datenbank-ID | PostgreSQL `gen_random_uuid()` | DB `id`; nicht an Frontend zurückgegeben |

`captureAttribution()` läuft sofort und unabhängig von Cookie-Consent. Es speichert unter `sessionStorage['gruencheck_attribution']`.

Ohne neue Kampagnenparameter bleibt die vorhandene Zuordnung erhalten. Sobald auf einer Seite mindestens ein neuer Kampagnenparameter vorkommt, wird die gespeicherte Attribution vollständig ersetzt — einschließlich Landingpage und Referrer. Daher ist `landing_page` nach einer solchen Überschreibung nicht zwingend die allererste Seite des Tabs. `referrer` wird nicht auf externe Domains gefiltert.

`getAttribution()` liest GA-Cookies ohne eigene Consent-Prüfung. Der serverseitige **Versand** an GA4 ist durch Analytics-Zustimmung geschützt; eine vorhandene, mitgesendete `ga_client_id` wird dagegen nicht aufgrund fehlender Zustimmung aus dem DB-Insert entfernt.

Weitere dataLayer-Events sind `cta_click`, `kategorie_gewaehlt`, `anfrage_start`, `anfrage_step`, `rechner_start`, `rechner_complete` und `kontakt_klick`. Funnel-Schritte werden über `maxSchritt` nur beim erstmaligen Erreichen gemeldet. Kontaktfelder werden von diesen Trackingfunktionen nicht gepusht.

**G. Relevante Dateien für die Aroundhome-Integration**

Diese Zuordnung beschreibt voraussichtliche Eingriffspunkte in der vorhandenen Architektur. Ein konkretes Aroundhome-Payload kann daraus noch nicht abgeleitet werden; dessen Vertrag liegt im Repository nicht vor.

| Bestehende Datei | Voraussichtlicher Bezug |
|---|---|
| `src/pages/api/anfrage-solar.ts` | Übergabe eines bereits validierten und gespeicherten PV-Leads |
| `src/pages/api/anfrage-waermepumpe.ts` | entsprechender Übergabepunkt für Wärmepumpe |
| `src/pages/api/anfrage-energieberatung.ts` | entsprechender Übergabepunkt, sofern Energieberatung Teil der Anbindung ist |
| `src/lib/anfrage-speichern.ts` | aktuell keine UUID-Rückgabe und keine Speicherung eines Übergabeergebnisses |
| `src/lib/anfrage-validation.ts` | zusätzliche erforderliche Felder oder Prüfung bestehender Antwortwerte |
| `supabase/migrations/` | neue Migration für tatsächlich benötigte externe IDs, Übergabe-/Fehlerdaten oder Consent-Nachweise |
| `.env.example` | Dokumentation der benötigten Aroundhome-Konfiguration |
| `src/env.d.ts` | Typen der neuen Environment Variables |
| die drei `*QuoteForm.tsx` | nur bei zusätzlichen Fragen, Consent-Angaben oder geändertem Erfolgsverhalten |
| `src/pages/datenschutz.astro` | bestehende Beschreibung der Empfänger und Weitergabe |
| `src/pages/agb.astro` | bestehende Beschreibung der Vermittlung |
| `src/lib/analytics.ts`, `ga4-measurement-protocol.ts` | falls die Definition „erfolgreicher Lead“ durch Partnerannahme verändert wird |

Ein serverseitiger API-Client samt Feldmapping könnte entsprechend der vorhandenen Ordnerstruktur beispielsweise in **`src/lib/aroundhome.ts`** liegen. Diese Datei existiert noch nicht; der Name ist ein möglicher neuer Dateipfad.

Ein neuer Endpunkt unter `src/pages/api/` wäre nur dann ein konkreter Eingriffspunkt, wenn die vereinbarte Integration einen Callback benötigt. Ein solcher Callback ist heute nicht vorhanden.

`astro.config.mjs`, Layout und Anfrage-Seiten benötigen für einen rein serverseitigen Aufruf innerhalb der bestehenden POST-Routen voraussichtlich keine grundlegende Architekturänderung. Zugangsdaten müssten zusätzlich in den tatsächlich genutzten Vercel-Umgebungen gesetzt werden.

**H. Technische Risiken und Besonderheiten**

**1. Aktuelle IDs bieten keine Duplicate Protection.**  
`referenz_nummer` ist laut Migration bewusst nicht eindeutig. Jeder erneute POST erzeugt eine neue UUID. Es gibt weder Idempotency-Key noch Prüfung auf bestehende Referenz, E-Mail oder Telefon. Der deaktivierte Submit-Button ist lediglich ein UI-Schutz.

Wenn der Insert gelingt, aber die Antwort beim Browser nicht ankommt, kann „Erneut senden“ einen zweiten Lead erzeugen. Die GC-Referenz bleibt dabei innerhalb derselben Komponenteninstanz gleich.

**2. Die UUID fehlt am vorhandenen Übergabepunkt.**  
`anfrageSpeichern()` führt kein `.select()` aus. Die Route kennt nach erfolgreicher Speicherung weiterhin nur die clientseitige Referenz. Das betrifft eine spätere eindeutige Zuordnung zwischen DB-Zeile, externem Lead und Statusmeldung.

**3. Fachstatus und Zustellstatus sind bislang nicht getrennt abbildbar.**  
`neu`, `kontaktiert`, `vermittelt` und `abgelehnt` beschreiben Bearbeitung. Es existiert kein gespeicherter Zustand für externe Übergabe, Timeout, Wiederholung oder Partnerantwort. Es gibt auch keine Statushistorie.

**4. Es gibt keinen allgemeinen Retry-/Queue-Mechanismus.**

| Mechanismus | Vorhandener Stand |
|---|---|
| Manueller Formular-Retry | Ja, „Erneut senden“ |
| DB-Fallback | Ein zweiter Insert ohne Attribution bei `PGRST204` / `42703` |
| Automatischer Netzwerk-Retry | Nicht implementiert |
| Backoff / Queue / Worker | Nicht vorhanden |
| GA4-Retry | Nicht vorhanden |
| Lead-Deduplizierung | Nicht vorhanden |
| Tracking-Deduplizierung | Referenz wird mitgesendet; keine eigene serverseitige Sperre |

Die Übergabe der Referenz als GA4-`transaction_id` beweist keine wirksame Lead-Deduplizierung und verhindert keine doppelten DB-Inserts.

**5. Fehler werden nicht dauerhaft als Lead-Daten gespeichert.**  
Datenbank- und GA4-Fehler gehen an `console.error`; clientseitige Fehler zusätzlich in den Browser-State. Es gibt keine Fehlertabelle oder Fehlerfelder. Beim Attributions-Fallback werden Referenz und verworfene Trackingdaten protokolliert. Die API ignoriert `attributionVerworfen`.

**6. Auswahlwerte und Telefon werden serverseitig nur eingeschränkt geprüft.**  
Die Produktfelder dürfen beliebige nicht leere Strings bis 200 Zeichen enthalten. Auch Anrede, Telefonformat und GC-Referenzformat sind nicht auf die UI-Werte beschränkt.

Die sichtbare Vorwahl **`+49` wird nicht an `phone` angehängt**. Gespeichert wird der eingegebene Text, lediglich serverseitig getrimmt. Straße und Hausnummer werden ebenfalls nicht getrennt. Für ein externes Mapping sind diese tatsächlichen Datenformen maßgeblich.

**7. Mehrere fachliche Angaben sind Spannen oder fehlen ganz.**  
Dachfläche, Verbrauch, Baujahr und beheizte Fläche sind Kategorien statt exakter Zahlen. Im WP-Funnel fehlen beispielsweise gewünschter Wärmepumpentyp und Heizungsverbrauch; Energieberatung hat keinen Zeitplan. Ein PV-Gebäudetyp existiert im Rechner, aber nicht im PV-Lead. Rechnerangaben stehen für die Weiterleitung nicht automatisch zur Verfügung.

Ob davon etwas für Aroundhome erforderlich ist, lässt sich ohne die konkrete API-Spezifikation nicht feststellen.

**8. Externe Requests laufen im Lebenszyklus einer Serverless-Anfrage.**  
Der vorhandene GA4-Aufruf wird bewusst vor der HTTP-Antwort abgewartet. Ein zusätzlicher ungewarteter Partner-Request hätte in diesem Muster keine zugesicherte Fertigstellung nach der Antwort. GA4 besitzt einen expliziten Timeout; Browser-Submit und Lead-Insert haben im Anwendungscode keinen eigenen solchen Timeout.

**9. Consent ist technisch nur begrenzt nachweisbar.**  
Der gespeicherte Boolean dokumentiert keine bestimmte Textversion oder bestimmten Partner. Die aktuellen Formulare unterscheiden sich zudem beim zusätzlichen Weitergabehinweis. Das sind konkrete Grenzen des gespeicherten Nachweises; aus dem Repository allein folgt keine Aussage über die rechtliche Eignung für Aroundhome.

**10. Tracking und Logs können verknüpfbare Daten enthalten.**  
Landingpage und Referrer werden einschließlich vorhandener Query-Daten übernommen, ohne gezielte Bereinigung. Der Fallback protokolliert diese Attribution vollständig zusammen mit der Referenz. Die Aussage im Codekommentar „Kein Personenbezug“ ist deshalb technisch nicht pauschal abgesichert.

**11. Öffentliche API-Routen besitzen keinen zusätzlichen Missbrauchsschutz im Anwendungscode.**  
Es gibt keine erkennbare Rate-Limit-, CAPTCHA-, Honeypot-, Origin- oder Auth-Prüfung. Die 200-Zeichen-Grenze betrifft einzelne Pflichtfelder, nicht die Gesamtgröße des JSON-Requests. Ein später angeschlossener Partner würde auch die serverseitig akzeptierten, nicht auf UI-Werte begrenzten Eingaben erreichen.

**12. Repository-Dokumentation und Implementierung weichen teilweise ab.**  
`PRODUCT.md` nennt Astro 6; der Lockfile enthält Astro 7.2.9. Die Projektvorgaben nennen `client:visible` für Formulare und `client:load` für den Cookie-Banner; tatsächlich stehen dort `client:load` beziehungsweise `client:idle`. Für die Integration ist der ausgeführte Code maßgeblich.

**13. Relevante Tests fehlen.**  
Im Repository gibt es keine Testdateien, Test-Runner-Konfiguration, `test`-Scripts oder CI-Workflows für Lead-Erfassung, Speicherung, Consent, Attribution oder Partnerübergabe.

Vorhanden sind `npm run check` für Astro-/Typprüfung und `npm run build` für den Produktionsbuild. Beide ersetzen keine Ablauf- oder Integrationstests. Ich habe sie bei dieser rein lesenden Untersuchung nicht ausgeführt.

**14. Externe Betriebszustände bleiben offen.**  
Aus den Dateien lässt sich nicht verifizieren, ob beide SQL-Migrationen produktiv angewendet sind, welche GTM-Tags tatsächlich aktiv sind oder ob außerhalb des Repositorys Supabase-Webhooks konfiguriert wurden. Für den Implementierungs-Prompt fehlen außerdem Aroundhome-Endpunkt, Authentifizierung, Produkt-/Antwortcodes, Pflichtfelder, Consent-Anforderungen und die genaue Bedeutung einer erfolgreichen Partnerannahme.
