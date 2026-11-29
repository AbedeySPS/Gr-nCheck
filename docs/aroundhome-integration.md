# Aroundhome API v2 – GrünCheck

Stand: 29. November 2026. **Implementiert, Liveversand gesperrt. Drei externe Testleads (30, 586, 817) am 29.11.2026 von der API angenommen; keine Produktionsleads gesendet.**

**25.11.2026: Zurück zu den kurzen Formularen.** Die am 09.10. auf den vollständigen Aroundhome-Katalog erweiterten Formulare (Solar 16 Fragen, freiwillige Zusatzangaben) wurden zurückgenommen. Alle drei Formulare stellen wieder die ursprünglichen GrünCheck-Fragen (Solar 9, Wärmepumpe 8, Energieberatung 6). Laut API sind nur Kontaktdaten Pflicht; Produktfragen werden „nicht übermittelt, wenn nicht beantwortet“. Wo eine alte Antwortstufe nicht eindeutig zu Aroundhome passte, wurden die Antwortoptionen auf die Katalogstufen umgestellt – die Fragen selbst blieben.

## Architektur

Die bestehenden drei Astro-POST-Routen verwenden denselben Lead-Prozess. Die bestehenden Supabase-Tabellen bleiben die einzige Quelle für Kontaktdaten. Formularangaben liegen als lesbare Werte (z. B. `satteldach`) in den ursprünglichen Spalten, das daraus abgeleitete API-Antwortmapping in `aroundhome_answers`. Eine Spalte für freiwillige Zusatzangaben gibt es nicht mehr. Keine Kopie der Kontaktdaten in einer Queue.

Ablauf: begrenztes JSON einlesen → Kontakt/Optionen/Consent-Version prüfen → idempotent speichern → optional GA4 bei Neuanlage → optional serverseitiger Erstversuch → HTTP 200 als Bestätigung des Eingangs bei GrünCheck. Eine Aroundhome-Ablehnung ändert den erfolgreichen internen Eingang nicht.

- Browserfähige Definitionen: `src/lib/aroundhome/shared.ts`, `catalog.json`; keine Zugangsdaten.
- Fragen, Antworten und deren Aroundhome-UUIDs – eine Quelle für Formular und Server: `src/lib/aroundhome/questions.ts`.
- Prüfung der Formularwerte und Payload-Aufbau: `mapping.ts`.
- HTTP-Client mit injizierbarem fetch: `client.ts`.
- Reservierung/Versand/Ergebnispersistierung: `dispatch.ts`, Supabase-Adapter `store.ts`.
- Neue additive Migration: `supabase/migrations/20261125204454_aroundhome.sql`.
- Täglicher Cron: `GET /api/aroundhome-dispatch`, `0 3 * * *` (03:00 UTC, ca. 04:00 MEZ/05:00 MESZ). Hobby-Ausführung kann innerhalb der Stunde erfolgen.
- Höchstens zehn fällige Vorgänge je Produkt werden fair abwechselnd verarbeitet. Nach 20 Sekunden keine neue Übermittlung beginnen; 60 Sekunden Function-Limit und zehn Sekunden HTTP-Timeout lassen Zeit für Abschluss/Persistierung.

Cron-Sicherheit und tägliche Hobby-Grenze: [Vercel Cron](https://vercel.com/docs/cron-jobs/manage-cron-jobs), [Tarifgrenzen](https://vercel.com/docs/cron-jobs/usage-and-pricing).

## Endpoint, Konfiguration und Sperren

`POST https://coop-partners.aroundhome.de/api/v2/inquiries`, `Content-Type: application/json`, Root-Feld `inquiry`. Redirects werden abgelehnt. Nur dieser Endpoint ist erlaubt, damit keine personenbezogenen Daten durch Fehlkonfiguration an einen anderen Host gehen.

| Variable | Standard / Verwendung |
|---|---|
| `AROUNDHOME_API_URL` | dokumentierter Endpoint |
| `AROUNDHOME_PARTNER_ID` | leer; positive ganze Triple-A-Projekt-ID erforderlich |
| `AROUNDHOME_ENABLED` | `false`; Hauptschalter |
| `AROUNDHOME_TEST_MODE` | `true`; normale Formularleads werden niemals in diesem Modus gesendet |
| `AROUNDHOME_CONTRACT_CONFIRMED` | `false`; erst nach Klärung der unten genannten Anbieter- und Rechtsfragen |
| `AROUNDHOME_LIVE_APPROVED` | `false`; zusätzliche ausdrückliche Produktionsfreigabe |
| `AROUNDHOME_TIMEOUT_MS` | `10000`; zulässig 100–10000 |
| `CRON_SECRET` | leer; zufälliges Secret mit mindestens 32 Zeichen; nur unser Cron |
| `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` | bestehende Server-Konfiguration |

Secrets zur Laufzeit über `process.env`, lokal DEV-Fallback wie bei Supabase; keine `PUBLIC_`-Variablen. Die Freigabe wird nicht durch ein Deployment, eine Checkbox oder eine API-Testantwort automatisch erteilt.

### Widersprüche in der Dokumentation – vor externen Tests klären

1. API-PDF, physische Seiten 2 und 5 sowie Swagger: `partner_id`; Pflichtfeldliste auf Seite 3: `projekt_id`. Der Client verwendet das belegte JSON-Feld `partner_id` mit der Triple-A-Projekt-ID. Kein zweites Feld wird erfunden.
2. Swagger Seite 9 verweist auf `bearer`, enthält aber keine `securityDefinitions`, Header-Spezifikation oder Token-Beschaffung. Beispiele nutzen nur JSON und `partner_id`. Der Client erfindet keinen Authorization-Header. `CRON_SECRET` ist ausdrücklich **keine** Aroundhome-Authentifizierung. Verlangt Aroundhome zusätzlich Authentifizierung, muss der Client nach verbindlicher Spezifikation erweitert werden; Freigabe bleibt bis dahin gesperrt.
   **Stand 29.11.2026:** Die drei Testleads wurden ohne Authorization-Header mit HTTP-Erfolg und Inquiry-UUID angenommen. Ein Token ist für den Endpoint derzeit offenbar nicht nötig; schriftliche Bestätigung durch Aroundhome steht aus.
3. Tabelle Seite 3 nennt `DE`, Beispiele verwenden `de`. Liveleads senden `DE`. Das Operator-Skript kann mit `--country=de` die Variante aus den Beispielen senden; die Testleads vom 29.11.2026 liefen mit `de` und wurden angenommen. `DE` ist extern noch nicht getestet. Schriftliche Bestätigung einholen.
4. Es ist keine Idempotenzgarantie für `tracking.subid` dokumentiert. Sub-ID ist ausschließlich Zuordnung, kein behaupteter Idempotency-Key.
5. Produkt-PDFs listen Fragen/Antworten, aber keine vollständige Pflichtfragen-, Bedingungs- oder Mehrfachauswahl-Spezifikation. Trennzeilen im Heizungs-PDF werden nicht als Fragen gesendet. Das kurze Formular sendet weder Mehrfachauswahl noch Freitext (`texts` entfällt).
6. Der curl-Beispieltext „Eigentümer“ unter einer Finanzierungsantwort ist fachlich widersprüchlich. Dieses Beispiel wird nicht als Freitextberechtigung verwendet.

## Feldmapping und Formularänderungen

| GrünCheck | Aroundhome |
|---|---|
| `email` | `contact.email` |
| `firstName` / `vorname` | `contact.first_name` |
| `lastName` / `nachname` | `contact.last_name` |
| `plz` | `contact.zip_code`, fünf Ziffern |
| `phone` / `telefon` | `contact.phone`, normalisiert: nationale DE-Nummern zu `+49`, `0049` zu `+49`; vorhandene internationale Vorwahl bleibt erhalten |
| `street` / `strasse`, `city` / `ort` | `contact.address`, `contact.city` |
| interne PostgreSQL-UUID | `tracking.subid` |
| serverseitige kanonische Formular-URL | `tracking.origin_url`, keine unkontrollierte Browser-URL |
| Deutschland / Deutsch | `contact.country_code=DE`, `language_code=de` |
| keine entsprechende Herkunft | `cross_selling=false`, `door_to_door=false` |

`gender`, `partner_name`, beliebige Notizen und nicht katalogisierte interne Angaben werden nicht gesendet. Die sichtbare `GC-…`-Referenz bleibt für Nutzer und GA4 erhalten.

### Grundsatz

`src/lib/aroundhome/questions.ts` definiert je Formular die Fragen und Antwortoptionen. Jede Option hat einen internen Wert (gespeichert in der bisherigen Spalte) und optional eine Antwort-UUID. Der Server nimmt nur dort definierte Werte an (sonst HTTP 400) und überträgt eine Frage nur, wenn Frage **und** gewählte Antwort eine Katalog-UUID haben. Rein interne Fragen und nicht eindeutig zuordenbare Antworten werden nicht gesendet – nie geraten. Ein Test prüft, dass jede UUID zur richtigen Katalogfrage gehört.

Die Browser-Formulare senden nur interne Werte; UUIDs, Projekt-ID und Weiterleitungsstatus kommen nie aus dem Browser.

### Solar (30) – 9 Fragen

| Frage | Übertragen | Anpassung gegenüber dem alten Formular |
|---|---|---|
| Dachart | ja, Dachform | – |
| Dacheindeckung | ja, Dachdeckungstyp | „Ziegel“ aufgeteilt in „lose verlegt“ / „vermörtelt“ (Katalog unterscheidet) |
| Ausrichtung | nein, intern | – |
| Dachfläche | nur „Bin unsicher“ → „Weiß nicht genau“ | Spannen (unter 30 / 30–60 / über 60 m²) bleiben intern; der Katalog erwartet eine Zahl oder Maße als Freitext |
| Stromverbrauch | ja | Stufen auf Katalog umgestellt: bis 3.000 / 3.001–4.000 / 4.001–6.000 / über 6.000 kWh |
| Stromspeicher | ja | „Beratung gewünscht“ → „Weiß noch nicht, Beratung gewünscht“ (= Katalog „Weiß nicht“) |
| Elektroauto | nein, intern | – |
| Zeitplan | ja | Katalogstufen: so bald wie möglich / 1–3 / 4–6 / mehr als 6 Monate; „Nur Informationen“ entfällt |
| Eigentum | ja, Eigentümer/Entscheider | Frage lautet „Sind Sie Eigentümer der Immobilie?“ |

### Heizung / Wärmepumpe (586) – 8 Fragen

| Frage | Übertragen | Anpassung |
|---|---|---|
| Aktuelle Heizung | ja | „Gas“ heißt „Erdgas“ (Katalog trennt Flüssiggas); Fernwärme → Katalog „Sonstiges“ |
| Hausart | ja | Doppelhaus und Reihenhaus → „Doppelhaus / Reihenhaus“ |
| Baujahr | ja | Katalogstufen: vor 1978 / 1978–1994 / 1995–2001 / 2002–2024 / Neubau |
| Beheizte Fläche | ja | Katalogstufen: bis 100 / 101–140 / 141–180 / 181–250 / 251–400 / über 400 m² |
| Warmwasser mit erzeugen? | nein, intern | Katalog fragt nach der heutigen Erzeugung, nicht nach dem Wunsch |
| Heizsystem | ja | – |
| Zeitplan | ja | Katalogstufen: so bald wie möglich / 1–3 / 4–6 / 7–12 / später als 12 Monate |
| Eigentum | ja | Frage lautet „Sind Sie Eigentümer der Immobilie?“ |

Zusätzlich fest: „Womit möchten Sie in Zukunft heizen?“ `b700de9006f9013567cb3ca82a146178` → Wärmepumpe `e6cf7950b32c013598023ca82a146178`. Wärmepumpenart, Sanierungsstand und heutige Warmwassererzeugung werden nicht mehr gefragt.

### Energieberatung (817) – 6 Fragen

| Frage | Übertragen | Anpassung |
|---|---|---|
| Gebäudeart | ja | – |
| Baujahr | ja | Katalogstufen und -wortlaut: vor 1995 / 1995–2013 / nach 2014 |
| Sanierungsstatus | nein, intern | – |
| Beratungsziel | nein, intern | – |
| Förderberatung | nein, intern | – |
| Eigentum | ja | – |

Wohnnutzung, geplante Maßnahmen und die Folgefrage „unter 20.000 €“ werden nicht mehr gefragt.

### Bestandsdaten und API-Kompatibilität

Historische Spalten und Werte bleiben unverändert. Bestandsleads aus dem Live-System haben die alten Stufen (z. B. Baujahr `vor-1970`); neue Leads die Werte aus `questions.ts`. Keine Spalte hat eine Wertebeschränkung, daher ist keine Migration nötig. Die Formulare liefern `formVersion` (`aroundhome-2026-11-25-v3`), `submissionKey` (UUID), `aroundhomeConsentAccepted` (Boolean) und bei Zustimmung `aroundhomeConsentVersion`. Die Zwischenstände v1/v2 vom Oktober wurden nie ausgerollt und werden nicht mehr angenommen.

Ein fehlender/veralteter Formularstand wird mit HTTP 400 und Hinweis zum Neuladen beantwortet. Gleicher `submissionKey` mit gleichem fachlichen Hash liefert wieder HTTP 200 ohne neuen Insert oder zweite serverseitige GA4-Conversion. Abweichende Angaben unter demselben Schlüssel ergeben HTTP 409. Hashes schließen Consent ein, jedoch keine neuen Serverzeitstempel oder wechselnde Attribution. Browser halten den Schlüssel für Wiederholungen derselben Formularinstanz stabil.

Diese Idempotenz betrifft denselben Anfragevorgang. Neue unabhängige Formularvorgänge haben neue Schlüssel; Aroundhome kann diese fachlich als Dublette ablehnen. Ein Reload ist kein Mechanismus zur Wiederholung eines unklaren Partner-Requests.

## Consent, Exklusivität und Widerruf

**Rechtstexte sind Entwürfe zur rechtlichen und Aroundhome-Prüfung. Keine Aussage, dass rechtliche Eignung bereits bestätigt ist.** Empfängeridentität, Weitervermittlung, Kontaktumfang, Links und Nachweis-/Aufbewahrungsfristen mit dem Anbieter und rechtlicher Beratung abstimmen. Diese Prüfung ist Teil von `AROUNDHOME_CONTRACT_CONFIRMED`.

- Aroundhome-Checkbox ist freiwillig und nie vorausgewählt; Cookie-Einwilligungen ersetzen sie nicht.
- Ohne Zustimmung: `recipient=internal`, kein Versandstatus, kein externer Aufruf.
- Mit Zustimmung: Empfänger exklusiv Aroundhome, Boolean, Server-Empfangszeit, Textversion und Textkopie persistent. Bei Codeänderung am Text Version ändern; ältere Zustimmungen werden nicht stillschweigend für den neuen Wortlaut verwendet.
- SQL-Trigger schützt bereits gespeicherte Nachweise und exklusive Empfängerbindung auch bei Dashboard-Updates; einem bestehenden Lead kann nachträglich keine Aroundhome-Einwilligung hinzugefügt werden. Außerhalb dieses Systems darf ein reservierter Lead ebenfalls keinem anderen Vermittler weitergegeben werden.
- Alter wird anhand `created_at` unmittelbar vor jedem Versuch geprüft: maximal 14 Tage. Keine nachträgliche Einwilligung für Altbestände.
- Widerruf nach Identitäts-/Anfrageprüfung im Dashboard durch Setzen von `aroundhome_revoked_at=now()` auf dem richtigen Lead dokumentieren. Pending/Retry wird gesperrt, Start prüft erneut. Dieses Timestamp kann nicht wieder entfernt werden.
- Kein öffentlicher, ungeschützter Widerrufsendpoint. E-Mail-Kontakt `info@grüncheck.de` ist in Formular und Datenschutz genannt. Vorgänge regelmäßig prüfen, bevor Versand freigegeben wird.
- Hat HTTP bereits begonnen, kann ein Widerruf den bereits übertragenen Request nicht rückgängig machen. Aroundhome informieren und dortige Bearbeitung/Löschung abstimmen; keine automatische Datenlöschungszusage.

## Zustellung und Fehler

Bearbeitungsstatus `neu | kontaktiert | vermittelt | abgelehnt` bleibt separat. Aroundhome-Status: `pending`, `processing`, `submitted`, `rejected`, `retry_pending`, `failed`.

Claim und Start laufen unter PostgreSQL-Zeilensperren, ein Versuchstoken gehört eindeutig zum Lead. Der HTTP-Start wird vor dem Aufruf persistent markiert. Zwei Worker können nicht denselben Vorgang starten. Ein abgelaufener Claim ohne Start wird nach fünf Minuten neu beansprucht; ein abgelaufener **gestarteter** Request wird zur manuellen Klärung auf `failed` gesetzt.

| Ergebnis | Behandlung |
|---|---|
| 200 + 32-stellige Inquiry-UUID | `submitted`, UUID und Zeitpunkt speichern |
| 200 ohne gültige UUID / unerwartetes 2xx | `failed`, unklarer Ausgang, keine Neuübermittlung |
| 400 / 415 | `failed`, technische Korrektur prüfen, kein automatischer Retry |
| 401 / 403 | `failed`, global `aroundhome_control.halted=true` |
| 422 | `rejected`, kein automatischer Retry |
| Aroundhome-Code 1 | ungültiger Request |
| Code 2 | Spam / ungültige Telefonnummer |
| Code 3 | fehlender Kontakt / nicht unterstütztes Land |
| Code 4 | kein passender Partner |
| Code 5 | Kunde existiert bereits; nicht als bestätigter Erfolg behandeln |
| Code 6 | E-Mail gesperrt |
| Explizites HTTP 500 ohne fachlichen Fehlercode | `retry_pending`: frühestens +1 Tag, danach +2 Tage; maximal drei HTTP-Versuche |
| Timeout / Transportabbruch / unbekannter Status | `failed`, Ausgang unklar, manuelle Klärung |

Fachliche Codes haben Vorrang vor einer technischen Retry-Einstufung. 500-Retries folgen ausschließlich der ausdrücklichen Wiederholungsaufforderung in der API-Dokumentation. Response-Prosa und vollständige Payloads werden nie geloggt oder als Fehlertext gespeichert. Bereinigte Fehlergründe enthalten nur festgelegte technische Kategorien, Status und Codes.

Scheitert Ergebnispersistierung nach bekanntem Resultat, wird nur dieselbe DB-Aktualisierung bis zu dreimal wiederholt, niemals HTTP. Bleibt sie erfolglos, enthält der Log interne Lead-ID und Ergebnisart; `processing` wird bei späterer Bereinigung gesperrt. Bekannten Erfolg nach Aroundhome-Klärung mit der tatsächlichen UUID über das **noch aktuelle** Versuchstoken persistieren. Einen unklaren Ausgang niemals einfach auf `pending` zurücksetzen. Eine durch Stale-Bereinigung bereits gesperrte Zeile muss nach manueller Anbieterprüfung kontrolliert korrigiert werden; der Dispatcher erledigt das nicht automatisch.

Ein bekannter Authentifizierungsfehler stoppt auch bei fehlgeschlagener Ergebnisspeicherung den aktuellen Cron-Batch. Kann der globale Halt wegen einer DB-Störung nicht gespeichert werden, muss der Betrieb den Hauptschalter deaktivieren; eine dauerhafte Sperre anderer Function-Aufrufe kann ohne verfügbare Persistenz nicht garantiert werden.

## Pilotsteuerung und Betrieb

`aroundhome_control` enthält keine Kontaktdaten, nur globalen Halt, Zählregel und Limit (maximal 100). `pilot_count_mode` ist anfangs NULL: selbst bei gesetzten Produktions-Flags beginnt kein echter HTTP-Versand.

Nach der späteren Betriebsentscheidung sind vorbereitet:

- `attempted`: ein erstmalig gestarteter echter Lead belegt einen Platz dauerhaft; Retries desselben Leads belegen keinen zweiten Platz.
- `accepted`: angenommene und laufende/unklare Leads reservieren Plätze; eindeutig abgelehnte Anfragen geben ihren Platz frei. So können parallele Starts oder unklare Antworten die 100er-Grenze nicht überschreiten.
- Explizite Testleads sind separat markiert und verbrauchen keine Pilotplätze.

Regel/Limit nur nach Entscheidung setzen. Beispiel **erst nach entsprechender Freigabe**:

```sql
update public.aroundhome_control
set pilot_count_mode = 'attempted', pilot_limit = 100
where id = 1;
```

Bei vollem/nicht freigegebenem Pilot bleibt der Vorgang `pending`. Nach 14 Tagen wird er unabhängig vom Limit ausgeschlossen. Zum globalen Stopp `AROUNDHOME_ENABLED=false` konfigurieren oder `halted=true` setzen. Auth-Halt erst nach Korrektur und bewusster Prüfung zurücksetzen; niemals automatisch.

Betriebsprüfung: pending/retry nach Fälligkeit, stale processing, failed mit unklarem Ausgang, Auth-Halt und Pilotbelegung täglich ansehen. Vercel Cron hat keine garantierte Zustellung/automatische Fehlerwiederholung; beim nächsten Lauf werden weiterhin fällige Vorgänge erneut geprüft. Fehlenden Cron-Lauf über Vercel-Logs prüfen. Keine PII für Monitoring exportieren.

## Tests und externe Testleads

```sh
npm ci
npm test
npm run test:db
npm run check
npm run build
```

Vitest prüft Mapping, alle Produktkataloge, Consent, Eingabegrenzen, HTTP-/Fehlercodes, APIs, Speicherfallback, Idempotenz und gemockten Versand. `@electric-sql/pglite` ist ausschließlich eine Entwicklungsabhängigkeit: Migrationen und PostgreSQL-Funktionen werden lokal in einer isolierten PostgreSQL-Engine geprüft, ohne produktive Supabase-Verbindung. Parallele Claim-Aufrufe werden an dieselbe Engine gestellt; unabhängige Netzwerk-Sessions und Vercel-Scheduling sind damit nicht simuliert. Beim Staging-Deployment zusätzlich zwei parallele Aufrufe gegen eine separate Supabase-Testdatenbank prüfen.

Ein separates Operator-Kommando validiert eine selbst bereitgestellte JSON-Fixture. Enthalten sein müssen `category` und `lead` mit Kontaktspalten `vorname`, `nachname`, `email=test@aroundhome.de`, `plz`, `telefon`, `strasse`, `ort` sowie `aroundhome_answers={questions}`. Beispiel-UUIDs im folgenden Anhang verwenden. Keine echten Kundendaten für Testleads. Eine Musterstruktur liegt in `docs/aroundhome-test-fixture.example.json`; Telefon und Adresse müssen ausdrücklich vom Operator gewählt werden. Straße und Ort sind laut API optional: Leere Werte (`""`) werden in der Datenbank gespeichert, aber nicht an Aroundhome übertragen. Formularleads haben immer Straße und Ort.

```sh
# Nur Payload validieren; keine API und keine Datenbankschreiboperation:
npm run aroundhome:test -- --fixture=/absolute/path/test-lead.json

# Ausschließlich nach API-/Rechtstextklärung, Einrichtung und ausdrücklicher Testfreigabe:
npm run aroundhome:test -- --fixture=/absolute/path/test-lead.json --send

# Ländercode wie in den API-Beispielen (Standard: DE; nur für Testleads wirksam):
npm run aroundhome:test -- --fixture=/absolute/path/test-lead.json --country=de --send
```

Externe Testvoraussetzungen: gültige Projekt-ID, `ENABLED=true`, `TEST_MODE=true`, `CONTRACT_CONFIRMED=true`, Supabase samt Migration. Das Kommando speichert den Testlead und nutzt denselben Claim-/Start-/Finish-Prozess. Jeder Aufruf mit `--send` erstellt einen neuen Testvorgang; nicht blind wiederholen. Inquiry-UUID im Dashboard prüfen und von Aroundhome bestätigen lassen. Je einen bestätigten Test für 30, 586, 817; Tests schalten keinen Livebetrieb frei.

### Gesendete Testleads

29.11.2026, offizielle Testdaten aus der API-Dokumentation: Max Mustermann, `test@aroundhome.de`, Telefon `123456789` (normalisiert gesendet als `+49123456789`), PLZ 12161, `country_code=de`, ohne Straße und Ort. Antworten: jeweils erste Option jeder Formularfrage.

| Produkt | Interne Lead-ID | Aroundhome-Inquiry-UUID | Ergebnis |
|---|---|---|---|
| Solar (30) | `ae0ab2b4-1e02-435e-8f33-7691e4be3f22` | `1513c196a5014fa69c8ad0d075b50191` | `submitted` |
| Heizung (586) | `282047c8-13cd-417b-8df5-4a62c5eb8ba0` | `d22fbe2665e74268b7dce7ac778dc215` | `submitted` |
| Energieberatung (817) | `a8bfd2ec-9ba5-40b1-a088-d9f3b00cec79` | `4537c35bf53948579a72f2c545bb1b02` | `submitted` |

Alle drei sind in Supabase als `aroundhome_is_test=true` markiert und belegen keinen Pilotplatz. Sichtprüfung im Aroundhome-Dashboard und Bestätigung durch Aroundhome stehen aus.

## Deployment

1. Migrationen in einer separaten Testumgebung prüfen, danach vor dem Anwendungscode produktiv anwenden. Keine automatische Anwendung auf eine verbundene Produktionsdatenbank.
2. Anwendung und Cron mit `ENABLED=false`, `TEST_MODE=true`, `CONTRACT_CONFIRMED=false`, `LIVE_APPROVED=false` ausrollen. PostgREST-Schema-Cache ggf. aktualisieren. Fehlende Integration-Spalten dürfen nicht durch Fallback entfernt werden.
3. Servervariablen auf Vercel setzen; 60 Sekunden Function-Limit kontrollieren. Browserbundle auf fehlende private Konfiguration prüfen. Neue Katalogwerte sind öffentlich und unkritisch.
4. Anbieterfragen, Empfängeridentität, Consent-Wortlaut, Widerrufsbetrieb und Aufbewahrung verbindlich klären; Freigabe dokumentieren.
5. API einrichten und erst nach ausdrücklicher Testfreigabe drei externe Testleads senden/bestätigen lassen.
6. Pilotzählregel wie später vereinbart konfigurieren, ausdrückliche Produktionsfreigabe dokumentieren, danach `TEST_MODE=false` und `LIVE_APPROVED=true` setzen.
7. Bei Störungen Hauptschalter/globalen Halt setzen. Migration und gespeicherte Consent-Nachweise erhalten; Versand nicht durch destruktiven Schema-Rollback reparieren.

## Validierungsstand und offene Abhängigkeiten

- Kurzformulare vom 25.11.2026: 130 Tests in neun Dateien, Typprüfung ohne Fehler, Warnungen oder Hinweise, Production-Build erfolgreich. Ein Interaktionstest klickt alle drei Formulare vollständig durch und schickt den erzeugten Request durch dieselbe Prüfung wie der Server; weitere Tests decken Einwilligung, Telefonprüfung, Fehlermeldung mit Wiederholung unter gleichem Submission-Key und Doppelklick ab. HTTP, Datenbank und Tracking sind gemockt; keine echten Leads versendet. Eine visuelle Prüfung im Browser (Desktop/Mobil) steht aus.
- Prüfstand vom 08.10.2026: Das Operator-Kommando validierte Fixtures für 30, 586 und 817 erfolgreich im Dry-Run ohne API-Aufruf oder Datenbankschreibzugriff. Die Browser-Assets enthielten keine privaten Supabase-/Aroundhome-Konfigurationsvariablen, die erzeugte Vercel-Function hatte `maxDuration=60`.
- Migration am 25.11.2026 auf dem produktiven Supabase-Projekt GruenCheck angewendet (Version 20261125204454; vorher Fehlerkorrektur in `aroundhome_claim`: fehlendes `where id=$1` hätte alle Zeilen reserviert). Vercel-Umgebungsvariablen sind nicht geprüft.
- Mit Aroundhome schriftlich bestätigen lassen: kein Token nötig und `DE`/`de` (beides technisch durch die Testleads vom 29.11. gestützt, siehe oben). Weiter klären: ob die gekürzten Fragen für die Qualifizierung reichen (v. a. Energieberatung ohne Maßnahmen), ob Dachflächen-Spannen als Freitext gesendet werden dürfen, ob ein Baujahr 2014 zu „Nach 2014“ zählt, mögliche Idempotenz/Abgleichmöglichkeiten.
- Pilotzählung bleibt bewusst bis nach Einrichtung offen. Kein Liveversand ohne definierte Regel.
- Rechtstexte und Nachweis-/Aufbewahrungsprozess sind zu prüfen; ältere Leads bleiben intern.
- `npm audit` meldete acht bereits im ursprünglichen Lockfile vorhandene Dependency-Befunde (ein moderater, sieben hohe). Sie wurden nicht durch die Integration eingeführt oder mit ungeprüften Framework-Upgrades behoben.

## Vollständiger UUID-Katalog mit Quellenbelegen

Die folgenden Tabellen geben alle tatsächlichen Frage-/Antwortzeilen wieder, einschließlich aktuell nicht im Formular angebotener Heizungsarten. Reine Überschrift-/Trennzeilen ohne Antworten sind ausgeschlossen. `catalog.json` enthält identische IDs und physische PDF-Seitennummern. Nicht alle Katalogfragen sind Pflichtfelder. Das Mapping versendet nur tatsächlich erfasste passende Angaben.

### Produkt 30 – 1_inquiry_api_solaranlagen.pdf

SHA-256 der Originaldatei: `68863aced888446ad1d5def29999797985a4cb37bc39011347e370965e630cfe`.

**[EIGNUNG DACH] Wie groß ist Ihre nutzbare Dachfläche? (Adresse erfragen für Berechnung mit Dachflächen Tool)** — Frage `3f4b73c0b8af012d2fdb38ac6f7d89ab`, PDF-Seite 1.

| Antwort | UUID | PDF-Seite |
|---|---|---|
| Länge x Breite (in Meter): | `3f526740b8af012d2fdc38ac6f7d89ab` | 1 |
| Dachfläche in Quadratmeteranzahl (Alternativ): | `3f573740b8af012d2fdd38ac6f7d89ab` | 1 |
| Weiß nicht genau | `3f5c0c50b8af012d2fde38ac6f7d89ab` | 1 |

**[EIGNUNG DACH] Leistung in kWp:** — Frage `3ec7ea70b8af012d2fb638ac6f7d89ab`, PDF-Seite 1.

| Antwort | UUID | PDF-Seite |
|---|---|---|
| Bis 3 kWp | `3ec9ed30b8af012d2fb738ac6f7d89ab` | 1 |
| 3 bis 4 kWp | `8facd8a077520130be6c00188bf91b36` | 1 |
| 4 bis 7 kWp | `3ed4dfb0b8af012d2fb938ac6f7d89ab` | 1 |
| 7 bis 13 kWp | `3ed61820b8af012d2fba38ac6f7d89ab` | 1 |
| 13 bis 20 kWp | `3ed755e0b8af012d2fbb38ac6f7d89ab` | 1 |
| 20 bis 30 kWp | `3ed8a490b8af012d2fbc38ac6f7d89ab` | 1 |
| 30 bis 100 kWp | `3eda0630b8af012d2fbd38ac6f7d89ab` | 1 |
| Über 100 kWp | `3edb72d0b8af012d2fbe38ac6f7d89ab` | 1 |

**[EIGNUNG DACH] Wo möchten Sie die Photovoltaik installieren?** — Frage `a3800cb00840013a89f8362219053693`, PDF-Seite 1.

| Antwort | UUID | PDF-Seite |
|---|---|---|
| Ein-/Zweifamilienhaus | `bf47a3800840013a89f9362219053693` | 1 |
| Mehrfamilienhaus | `c27167300840013a89fa362219053693` | 1 |
| Firmengebäude | `c7f917900840013ae83b1ab74394affc` | 1 |
| Freilandfläche | `ced352600840013ae83c1ab74394affc` | 1 |
| Sonstiges | `d1dbf8100840013a78f6669d3f7783d0` | 1 |

**[EIGNUNG DACH] Um welchen Gebäudetyp* handelt es sich?** — Frage `4a0aecd01664013be627328828ddc05b`, PDF-Seite 1.

| Antwort | UUID | PDF-Seite |
|---|---|---|
| Freistehendes Haus | `7408d0d01664013be628328828ddc05b` | 2 |
| Doppelhaushälfte | `773a3d501664013be629328828ddc05b` | 2 |
| Reihenmittelhaus | `8067f4f01664013be62a328828ddc05b` | 2 |
| Reihenendhaus | `8464b6c01664013b523a66db3246e55f` | 2 |

**[EIGNUNG DACH] Um welchen Gebäudetyp handelt es sich?** — Frage `db989cb01664013be62e328828ddc05b`, PDF-Seite 2.

| Antwort | UUID | PDF-Seite |
|---|---|---|
| Freistehende Garage | `ec9aa2d01664013bd35a4e7f8ffd3b5f` | 2 |
| Garage am Haus | `ef34f8401664013be62f328828ddc05b` | 2 |
| Gartenhaus | `f187f9901664013b523c66db3246e55f` | 2 |
| Stall | `f3c997c01664013bd35b4e7f8ffd3b5f` | 2 |
| Sonstiges | `f69190101664013bd35c4e7f8ffd3b5f` | 2 |

**[EIGNUNG DACH] Wie alt ist Ihr Dach?** — Frage `77a7d5c0799a01398fde3628c8dfbfe7`, PDF-Seite 2.

| Antwort | UUID | PDF-Seite |
|---|---|---|
| Unter 30 Jahre | `8d06e630799a0139c39022f6e5ebf9c5` | 2 |
| 30-70 Jahre | `92056430799a013917c36239fec03ad9` | 2 |
| Über 70 Jahre | `97c66fb0799a0139dd677eb8737aa054` | 2 |

**[EIGNUNG DACH] Welche Dachform hat Ihr Haus?** — Frage `feb36d3079b90135e9883ca82a146178`, PDF-Seite 2.

| Antwort | UUID | PDF-Seite |
|---|---|---|
| Satteldach | `0b85f83079ba0135ce533ca82a128a24` | 2 |
| Pultdach | `111516a079ba0135ce543ca82a128a24` | 2 |
| Flachdach | `18cf9d8079ba0135e9893ca82a146178` | 2 |
| Walmdach | `44a1f9c00841013ae83d1ab74394affc` | 2 |
| Sonstiges | `20f9f0f079ba0135e98a3ca82a146178` | 2 |

**[EIGNUNG DACH] Womit ist ihr Dach gedeckt? (Dachdeckungstyp)** — Frage `684ecc50e72601356fdf3ca82a146178`, PDF-Seite 2.

| Antwort | UUID | PDF-Seite |
|---|---|---|
| Unbefestigte Dachziegel / Dachpfannen | `c1c1b930e72601356fe03ca82a146178` | 2 |
| Befestigte Dachziegel / Dachpfannen (zb. vermörtelt) | `4b3fb410896e013916c2621d2efa80e7` | 2 |
| Bitumen / Teerpappe | `3ad8f2f0631d0136b5953ca82a146178` | 2 |
| Blechdach / Metalldach | `e54c30a0e72601356bc43ca82a128a24` | 2 |
| Naturschiefer | `020ad720e72701356bc83ca82a128a24` | 2 |
| Asbest / Faserzementwolle / Eternit / Welleternit / Kunstschiefer | `cc0be2405c08013644f13ca82a146178` | 3 |
| Sonstiges | `072ac760e72701356fe13ca82a146178` | 3 |

**[EIGNUNG DACH] Haben Sie bereits eine Bestandsanlage?** — Frage `517f3980e72801356fe33ca82a146178`, PDF-Seite 3.

| Antwort | UUID | PDF-Seite |
|---|---|---|
| Ja, wird aber vor der Neuinstallation selbst demontiert. | `5cffb2f0e72801356bd03ca82a128a24` | 3 |
| Ja, soll mit der neuen kombiniert werden. | `e802d4a01b1f013b524066db3246e55f` | 3 |
| Ja, soll aber nicht mit der neuen Anlage kombiniert werden. | `2200da203cde013bad001205644bcef7` | 3 |
| Nein | `0d3311701b20013b524166db3246e55f` | 3 |

**[EIGNUNG KUNDE] Handelt es sich bei dem Interessenten um den Eigentümer/Entscheider?** — Frage `0b3655a072c201346c7344a8421949bc`, PDF-Seite 3.

| Antwort | UUID | PDF-Seite |
|---|---|---|
| Ja | `3c646b3072c401346c7444a8421949bc` | 3 |
| Ja, Eigentümergemeinschaft | `e2df15602bc9013d2fa47e19ec7cbc2e` | 3 |
| Nein | `3e83b73072c401346c7544a8421949bc` | 3 |

**[EIGNUNG KUNDE] Sind Sie alleiniger Eigentümer der Immobilie?** — Frage `ac388df01664013be62c328828ddc05b`, PDF-Seite 3.

| Antwort | UUID | PDF-Seite |
|---|---|---|
| Ja | `b5a88a101664013be62d328828ddc05b` | 3 |
| Nein, Eigentümergemeinschaft | `b83d6d201664013b523b66db3246e55f` | 3 |

**[EIGNUNG KUNDE] Bewohnt der Interessent die Immobilie selbst?** — Frage `afa15ad0fe970135b37a3ca82a146178`, PDF-Seite 3.

| Antwort | UUID | PDF-Seite |
|---|---|---|
| Ja | `b7880cb0fe970135b37b3ca82a146178` | 3 |
| Nein | `bad52c40fe970135b37c3ca82a146178` | 3 |

**[EIGNUNG KUNDE] Wann soll die Photovoltaik installiert werden?** — Frage `3f6413e0b8af012d2fdf38ac6f7d89ab`, PDF-Seite 3.

| Antwort | UUID | PDF-Seite |
|---|---|---|
| So schnell wie möglich | `403619d0b8af012d2ff238ac6f7d89ab` | 3 |
| 1-3 Monate | `7585a1700842013ae83e1ab74394affc` | 3 |
| 4-6 Monate | `7bd613800842013a78f7669d3f7783d0` | 3 |
| Mehr als 6 Monate | `82cb20600842013a89fb362219053693` | 3 |

**[EIGNUNG KUNDE] Welche Finanzierung kommt für Sie in Frage?** — Frage `49a93f6037c50134332644a842192646`, PDF-Seite 3.

| Antwort | UUID | PDF-Seite |
|---|---|---|
| Mieten | `502fd41037c50134f08944a8421949bc` | 4 |
| Kaufen | `523d8f8037c50134f08a44a8421949bc` | 4 |
| Beides Interessant | `56ae194037c50134f08b44a8421949bc` | 4 |
| Weiß nicht | `1ce229a0741e013420d644a8421949bc` | 4 |

**[EIGNUNG KUNDE] Wie hoch ist Ihr jährlicher Stromverbrauch?** — Frage `d55f2da03491013572723ca82a146178`, PDF-Seite 4.

| Antwort | UUID | PDF-Seite |
|---|---|---|
| Bis 3.000 kWh / Abschlag unter 80€ monatlich bzw. 1000€ jährlich | `dd8008c03491013572733ca82a146178` | 4 |
| Unter 3.000 kWh ABER zeitnah steigender Stromverbrauch zu erwarten (z.B. Anschaffung E-Auto, Wärmepumpe o.Ä.) | `8fabef70d69401399262367435b68e30` | 4 |
| 3.001 - 4.000 kWh / Abschlag zwischen 80€ - 120€ monatlich bzw. 1.000€ - 1.400€ jährlich | `dffa18a03491013572743ca82a146178` | 4 |
| 4.001 - 6.000 kWh / Abschlag zwischen 121€ - 165€ monatlich bzw. 1.401€ - 2.000€ jährlich | `54815470d69501391031227839047262` | 4 |
| Über 6.000 kWh / Abschlag über 165€ monatlich bzw. 2.001€ jährlich | `e27df0d03491013572753ca82a146178` | 4 |
| [nur MFH/Gewerbe] bis 20.000 kWh - z.B. kleines Büro | `cd50d46043a0013ee2ed0e4a0b882dab` | 4 |
| [nur MFH/Gewerbe] 20.001 - 100.000 kWh - z.B. Gastronomie | `d30754f043a0013ee308729c13186d82` | 4 |
| [nur MFH/Gewerbe] 100.001 - 300.000 kWh - z.B. Werkstatt | `d8a1cd6043a0013e50382efbd9a98b17` | 4 |
| [nur MFH/Gewerbe] über 300.001 kWh - z.B. Produktion | `dc946be043a0013ee2ed0e4a0b882dab` | 4 |

**[EIGNUNG KUNDE] Möchten Sie Ihre Photovoltaik Anlage durch einen Stromspeicher ergänzen?** — Frage `52fc79f0abc401373c863ca82a128a24`, PDF-Seite 4.

| Antwort | UUID | PDF-Seite |
|---|---|---|
| Ja | `7a193cc0abc4013705073ca82a146178` | 4 |
| Nein | `7d63b200abc4013705083ca82a146178` | 4 |
| Weiß nicht | `880396b0abc401373c873ca82a128a24` | 4 |

### Produkt 586 – 2_inquiry_api_heizung_MQ.pdf

SHA-256 der Originaldatei: `2dc8bdec12128d55f15241a660a8166ae8ac0dce7d76a402e8281d290eb4d92b`.

**Wann wären Sie bereit die neue Heizung einbauen zu lassen?** — Frage `686c127006fa013567e43ca82a146178`, PDF-Seite 1.

| Antwort | UUID | PDF-Seite |
|---|---|---|
| Sofort | `c2895a50e92d0139b8de4e211779ad82` | 1 |
| 1 bis 3 Monate | `e0713530b7510135fe493ca82a128a24` | 1 |
| 4 bis 6 Monate | `e472a950b7510135fe4a3ca82a128a24` | 1 |
| 7 bis 12 Monate | `cadad070e92d013955da06ae4b627523` | 1 |
| Später als 12 Monate | `d2d52530e92d0139b8df4e211779ad82` | 1 |

**Handelt es sich bei dem Interessenten um den Eigentümer/Entscheider?** — Frage `4e55bf5006fa01354f133ca82a128a24`, PDF-Seite 1.

| Antwort | UUID | PDF-Seite |
|---|---|---|
| Ja | `510aca4006fa01354f143ca82a128a24` | 1 |
| Nein | `528f58e006fa013567df3ca82a146178` | 1 |

**Womit möchten Sie in Zukunft heizen?** — Frage `b700de9006f9013567cb3ca82a146178`, PDF-Seite 1.

| Antwort | UUID | PDF-Seite |
|---|---|---|
| Wärmepumpe | `e6cf7950b32c013598023ca82a146178` | 1 |
| Holz/Pellets | `e2e112a0b32c0135f8603ca82a128a24` | 1 |
| Erdgas | `a4b9954010ad0136f6193ca82a146178` | 1 |
| Heizöl | `b69ccb6058ae0135b3ea3ca82a128a24` | 1 |
| Strom | `bd7b20d058ae0135b3eb3ca82a128a24` | 1 |

**Womit heizen Sie aktuell?** — Frage `9dc541f006f9013567c93ca82a146178`, PDF-Seite 1.

| Antwort | UUID | PDF-Seite |
|---|---|---|
| Holz/Pellets | `46bc6ae0b32c013598003ca82a146178` | 1 |
| Wärmepumpe | `4dcd41a0b32c013598013ca82a146178` | 1 |
| Erdgas | `792b071010ad01367b533ca82a128a24` | 1 |
| Flüssiggas | `87a5311010ad0136f6183ca82a146178` | 1 |
| Heizöl | `a728fc4006f901354ef73ca82a128a24` | 1 |
| Strom | `a9375a8006f901354ef83ca82a128a24` | 1 |
| Sonstiges | `ac17cc2006f901354ef93ca82a128a24` | 2 |
| Erstinstallation/ Neubauprojekt | `4b7b5c8076bf013a46433a569657e271` | 2 |

**Wie groß ist die zu beheizende Fläche?** — Frage `e15aa41006f901354f053ca82a128a24`, PDF-Seite 2.

| Antwort | UUID | PDF-Seite |
|---|---|---|
| Bis 100 m² | `e48fa28006f9013567d13ca82a146178` | 2 |
| 101 - 140 m² | `cdfeb940b4e4013aec333eac1d33c6f3` | 2 |
| 141 - 180 m² | `d3d2b950b4e4013aec343eac1d33c6f3` | 2 |
| 181 - 250 m² | `d82def80b4e4013aed100a29f9404f70` | 2 |
| 251 - 400 m² | `deb9fed0b4e4013aed110a29f9404f70` | 2 |
| Mehr als 400 m² | `90032f007ac40135eb323ca82a146178` | 2 |

**Wie werden die Räume derzeit beheizt?** — Frage `0548d39006fa01354f093ca82a128a24`, PDF-Seite 2.

| Antwort | UUID | PDF-Seite |
|---|---|---|
| Heizkörper | `0b0ff35006fa013567d93ca82a146178` | 2 |
| Fußbodenheizung | `0e6dde0006fa01354f0a3ca82a128a24` | 2 |
| Heizkörper & Fußbodenheizung | `11457fa006fa01354f0b3ca82a128a24` | 2 |
| Sonstiges | `26571730b4e5013a79b226236c224e67` | 2 |

**Wie wird aktuell bei Ihnen Warmwasser erzeugt?** — Frage `b77656d0b4e5013a79b326236c224e67`, PDF-Seite 2.

| Antwort | UUID | PDF-Seite |
|---|---|---|
| Zentral über Heizung | `c6fb5260b4e5013aec353eac1d33c6f3` | 2 |
| Separat (z.B. Durchlauferhitzer oder Boiler) | `cc3661d0b4e5013aed120a29f9404f70` | 2 |
| Solarthermie | `cf2cf2f0b4e5013aec363eac1d33c6f3` | 2 |
| Weiß nicht/ Sonstiges | `d519f770b4e5013ade6a4a96cf4698d2` | 2 |

**Welches Baujahr hat das Gebäude?** — Frage `aa6edb3079e10135e9d13ca82a146178`, PDF-Seite 2.

| Antwort | UUID | PDF-Seite |
|---|---|---|
| vor 1978 | `b0ca717079e1013548643ca82a128a24` | 2 |
| 1978 - 1994 | `b63cfdf079e1013548653ca82a128a24` | 2 |
| 1995 - 2001 | `b9e7d6d079e1013548663ca82a128a24` | 2 |
| 2002 - 2024 | `2c84be8025f7013675b33ca82a146178` | 2 |
| Neubau | `dead679079e10135e9d33ca82a146178` | 2 |

**Um welchen Gebäudetyp handelt es sich?** — Frage `b812a300de7b013a3756020f478813a2`, PDF-Seite 2.

| Antwort | UUID | PDF-Seite |
|---|---|---|
| Einfamilienhaus / Zweifamilienhaus | `0f16a5f0de7c013a8b357e05eb95479e` | 2 |
| Doppelhaus / Reihenhaus | `13002830de7c013a375b020f478813a2` | 2 |
| Mehrfamilienhaus | `1496f1c0de7c013adced326f6eb74d75` | 3 |
| Eigentumswohnung | `16057c40de7c013a9ac976b00eea55b5` | 3 |
| Gewerbe | `1903a8e0de7c013adcee326f6eb74d75` | 3 |

**[Wärmepumpe] Für welche Art von Wärmepumpe interessieren Sie sich?** — Frage `1123ac10b4ea013a79b426236c224e67`, PDF-Seite 3.

| Antwort | UUID | PDF-Seite |
|---|---|---|
| Luftwärmepumpe | `1d366cf0b4ea013ade6b4a96cf4698d2` | 3 |
| Erdwärmepumpe | `20357200b4ea013aec373eac1d33c6f3` | 3 |
| Beides interessant | `2438c7f0b4ea013aed140a29f9404f70` | 3 |

**[Wärmepumpe & Gebäudebaujahr vor 1995] Wann wurde Ihr Gebäude zuletzt energetisch saniert oder ist eine Sanierung geplant? (insbesondere Außenwanddämmung / Dachdämmung)** — Frage `e7756f40b4ea013a79b726236c224e67`, PDF-Seite 3.

| Antwort | UUID | PDF-Seite |
|---|---|---|
| Energetische Sanierung in den letzten 30 Jahren | `111103b0b4eb013ade714a96cf4698d2` | 3 |
| KEINE energetische Sanierung in den letzten 30 Jahren | `284d4350b4eb013aec3a3eac1d33c6f3` | 3 |
| Energetische Sanierung zeitnah geplant | `33619a90b4eb013ade724a96cf4698d2` | 3 |

**[Pellet/Holz] Haben Sie etwa 5 m² Platz im Keller oder im Außenbereich des Hauses, um Pellets zu lagern?** — Frage `d8bc5b10b4eb013aec3b3eac1d33c6f3`, PDF-Seite 3.

| Antwort | UUID | PDF-Seite |
|---|---|---|
| Ja | `e7e16e10b4eb013aed1b0a29f9404f70` | 3 |
| Nein, nicht möglich | `ebbde170b4eb013ade734a96cf4698d2` | 3 |
| Weiß nicht/ Beraten Sie mich | `f489b9f0b4eb013aec3c3eac1d33c6f3` | 3 |

**[Erdgas] Ist bei Ihnen ein Erdgas-Anschluss verfügbar?** — Frage `e0baeb1010ad0136f61c3ca82a146178`, PDF-Seite 4.

| Antwort | UUID | PDF-Seite |
|---|---|---|
| Gasanschluss im Haus | `70c5f840e92d0139cfda6a736ca7c81f` | 4 |
| Gasanschluss in der Straße | `756c19a0e92d013955d806ae4b627523` | 4 |
| Kein Gasanschluss an Haus/ Straße | `7bd946e0e92d013955d906ae4b627523` | 4 |
| Weiß nicht/ noch nicht geprüft | `8037e480e92d01397fb21e5f2946414a` | 4 |
| Gasanschluss im Haus | `d7c3f3700e3b013a78fd669d3f7783d0` | 4 |
| Gasanschluss in der Straße | `dd0f34d00e3b013ab72f726b108c030e` | 4 |
| Kein Gasanschluss an Haus/ Straße | `e17dfe700e3b013a78fe669d3f7783d0` | 4 |
| Weiß nicht/ noch nicht geprüft | `e57cb2a00e3b013a8a01362219053693` | 4 |

**[Strom] Wie viele Räume wollen Sie beheizen?** — Frage `91906a30b4ec013ade754a96cf4698d2`, PDF-Seite 4.

| Antwort | UUID | PDF-Seite |
|---|---|---|
| Weiß noch nicht | `1402a4b0c86f013a10c106575adf814a` | 4 |
| 1 | `a79dd8f0b4ec013ade764a96cf4698d2` | 4 |
| 2 bis 3 | `ac610e00b4ec013a79ba26236c224e67` | 4 |
| Gesamtes Haus / Wohnung | `b67d1ae0b4ec013a79bb26236c224e67` | 4 |

**[Strom] Welche Art der Elektroheizung wünschen Sie?** — Frage `73616210b4ed013ade7a4a96cf4698d2`, PDF-Seite 4.

| Antwort | UUID | PDF-Seite |
|---|---|---|
| Elektroheizung / Infrarotheizung | `7f8fb940b4ed013a79c426236c224e67` | 4 |
| Elektrische Fußbodenheizung | `86b0d080b4ed013aec3e3eac1d33c6f3` | 4 |
| Durchlauferhitzer | `8d7d0250b4ed013ade7b4a96cf4698d2` | 4 |
| Weiß nicht / Beratung erwünscht | `9ab8d060b4ed013ade7c4a96cf4698d2` | 4 |

### Produkt 817 – 5_inquiry_api_energieberatung.pdf

SHA-256 der Originaldatei: `86035c9caf49b7289e522f55b4395b32e689486b5baf0abd8dd6b23e47fb39fd`.

**Um welches Gebäude handelt es sich?** — Frage `ffae2720d3c6013c307e4ea32dcb0014`, PDF-Seite 1.

| Antwort | UUID | PDF-Seite |
|---|---|---|
| Einfamilienhaus | `0d55a190d3c7013caac50a9c77abc38f` | 1 |
| Zweifamilienhaus | `12261a60d3c7013c66f0267544773787` | 1 |
| Mehrfamilienhaus | `17414c00d3c7013caac60a9c77abc38f` | 1 |
| Gewerbe | `f752794003fa013e134112c912d23c45` | 1 |

**Wird das Gebäude überwiegend als Wohngebäude genutzt?** — Frage `44871200d3c7013c307f4ea32dcb0014`, PDF-Seite 1.

| Antwort | UUID | PDF-Seite |
|---|---|---|
| Ja | `6fa4e120d3c7013c66f3267544773787` | 1 |
| Nein | `72e64cb0d3c7013caac80a9c77abc38f` | 1 |

**Wann wurde das Gebäude gebaut?** — Frage `89a369d0d3c7013caac90a9c77abc38f`, PDF-Seite 1.

| Antwort | UUID | PDF-Seite |
|---|---|---|
| Vor 1995 | `91733860d3c7013caaca0a9c77abc38f` | 1 |
| 1995-2013 | `9a52bf10d3c7013c66f5267544773787` | 1 |
| Nach 2014 | `a4f10aa0d3c7013caacb0a9c77abc38f` | 1 |

**Welche der folgenden Maßnahmen planen Sie in nächster Zeit?** — Frage `ab4b15605c81013da285069c85cd560a`, PDF-Seite 1.

| Antwort | UUID | PDF-Seite |
|---|---|---|
| (unter 15 Fenster) Austausch von Fenstern (ca.10.000€) | `b89ee4405c81013d57a34292939f9465` | 1 |
| (Mehr als 15 Fenster) Austausch von Fenstern (ca. 20.000€) | `bdc8c4e05c81013da286069c85cd560a` | 1 |
| Einbau neuer Dachfenster oder Haustüren (ca. 10.000€) | `ce304b405c81013d2f0e7254d1943ee2` | 1 |
| Dachsanierung (z.B. Neueindeckung) (>20.000€) | `d697c7805c81013d9a1d12c74f189f51` | 1 |
| Fassadendämmung (>20.000€) | `d812d7f05c81013db7d93e7bd17be337` | 1 |
| Solaranlage / Heizung | `c455ddd09884013ed59a6ed4bc53613c` | 1 |
| Keine Maßnahmen | `3f8a3d506775013d2e097e65554ce3f8` | 2 |

**[Kunde unter 20.000€] Haben Sie dennoch Interesse an einer professionellen Energieberatung?** — Frage `e3aa16905c81013d9a1e12c74f189f51`, PDF-Seite 2.

| Antwort | UUID | PDF-Seite |
|---|---|---|
| Ja | `ef82bd205c81013d57a54292939f9465` | 2 |
| Nein | `f24862b05c81013da287069c85cd560a` | 2 |

**Handelt es sich bei dem Interessenten um den Eigentümer/Entscheider?** — Frage `7bea55e091c2013c984d2eaa1b5f41a4`, PDF-Seite 2.

| Antwort | UUID | PDF-Seite |
|---|---|---|
| Ja | `c3deae8091c2013c8ec5763b1c91c681` | 2 |
| Nein | `c687318091c2013c1bb75eb2aa4cadac` | 2 |
