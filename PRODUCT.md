# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

**Primär: Eigenheimbesitzer in Deutschland** — Privatpersonen mit Ein- oder Zweifamilienhaus (Formulare decken zusätzlich Doppelhaushälfte, Reihenhaus, Mehrfamilienhaus ab), die über eine Photovoltaikanlage, eine Wärmepumpe oder eine energetische Sanierung nachdenken.

Situation: Der Besucher ist in der Orientierungsphase, nicht in der Kaufphase. Er will zuerst wissen, ob sich die Investition für sein Haus überhaupt rechnet, und fürchtet dabei die typische Folge einer Anfrage bei großen Portalen — Anrufe von mehreren Vertrieblern. Sein Job: eine belastbare Größenordnung der Einsparung bekommen und danach selbst entscheiden, ob er Kontakt aufnimmt.

Zweite Zielgruppe (Fachbetriebe/Partnergewinnung) ist derzeit **nicht** bestätigt; es gibt keine Anbieter-Onboarding-Strecke im Produkt.

## Product Purpose

GrünCheck ist ein kostenloses, deutschlandweites Vergleichsportal für drei Kategorien: **Photovoltaik, Wärmepumpen und Energieberatung**. Es hat zwei Funktionen:

1. **Rechnen** — der Einsparrechner (`/rechner`, eingebettet auf der Startseite) schätzt aus vier Auswahlschritten den jährlichen Vorteil einer PV-Anlage bzw. einer Wärmepumpe. Ohne Eingabe von Name, E-Mail oder Telefonnummer.
2. **Anfragen** — drei mehrstufige Formulare (`/anfrage-photovoltaik`, `/anfrage-waermepumpe`, `/anfrage-energieberatung`) nehmen Gebäude- und Kontaktdaten auf und speichern sie in Supabase.

Erfolg heißt heute: qualifizierte Anfragen, die zu einer Vermittlung führen. Finanzierung laut FAQ über Provisionen der Anbieter bei Vertragsabschluss — der Vergleich ist für Verbraucher kostenlos und unverbindlich.

## Positioning

Vier Punkte, bestätigt als Abgrenzung gegenüber großen Portalen (Aroundhome, DAA, Selfmade Energy):

- **Rechnen vor Kontakt.** Der Einsparrechner liefert Zahlen, bevor der Nutzer irgendetwas preisgibt. Kontaktdaten stehen bewusst am Ende der Anfragestrecke, nicht am Anfang.
- **Wenige, geprüfte Kontakte** statt Anruf-Flut von fünf Anbietern.
- **Regional & persönlich.** Kleiner Betreiber aus Nürnberg, persönlicher Kontakt statt Callcenter.
- **Drei Kategorien gebündelt** an einer Stelle statt getrennter Portale.

Diese vier sind die eigentliche Produkt-These. Jede künftige Arbeit, die Kontaktdaten nach vorne zieht oder den Rechner hinter ein Formular stellt, arbeitet gegen sie.

## Operating Context

- **Sprache:** durchgehend Deutsch, Sie-Ansprache. Markt und Rechtsraum: Deutschland.
- **Nutzungsszene:** Recherche zu Hause, häufig mobil, oft mehrfach über Tage verteilt. Der Nutzer hat seine Verbrauchswerte selten zur Hand — deshalb arbeiten Rechner und Formulare mit Auswahl-Optionen und Spannen statt mit Freitext-Zahlen.
- **Fachlicher Kontext, den Inhalte korrekt treffen müssen:** BEG-Förderung für Wärmepumpen, BAFA-Zuschuss für Energieberatung, individueller Sanierungsfahrplan (iSFP), dena-Expertenliste, Einspeisevergütung, Eigenverbrauchsquote, JAZ/Jahresarbeitszahl, kWp.
- **Lead-Nachgang:** **offen (nicht entschieden).** Anfragen liegen aktuell nur in Supabase (`solar_anfragen`, `waermepumpen_anfragen`, `energieberatung_anfragen`, Statusfeld `neu | kontaktiert | vermittelt | abgelehnt`). Ob GrünCheck selbst zurückruft, automatisch an Partner weiterleitet oder Leads abgibt, ist nicht festgelegt. Solange das offen ist, darf keine Oberfläche ein konkretes Versprechen dazu machen („Sie erhalten innerhalb von 24 Stunden drei Angebote" o.ä.).

## Capabilities and Constraints

**Vorhanden**
- Kategorieseiten `/photovoltaik`, `/waermepumpe`, `/energieberatung`; Startseite mit Hero, Rechner, Ablauf, Stats, Services, FAQ, CTA.
- Einsparrechner mit dokumentierten Rechenparametern in [src/lib/calculatorConfig.ts](src/lib/calculatorConfig.ts) (Strompreis 0,34 €/kWh, PV-Ertrag 950 kWh/kWp, Einspeisevergütung 0,0778 €/kWh, JAZ 3,0–3,8 u.a.).
- Drei Anfrage-Formulare (8–9 Kategorie-Schritte + Kontaktschritt), clientseitig und serverseitig validiert ([src/lib/anfrage-validation.ts](src/lib/anfrage-validation.ts)), Referenznummer im Format `GC-XXXXX`.
- Rechtsseiten: Impressum, Datenschutz, AGB, Cookies. Cookie-Banner mit Consent-Gate für GA4 ([src/lib/analytics.ts](src/lib/analytics.ts)); ohne Einwilligung lädt kein Analytics-Script.
- SEO-Basis: JSON-LD (Organization, Service, FAQPage), Sitemap, robots.txt, kanonische URLs. KI-Crawler sind nicht blockiert.

**Nicht vorhanden**
- Keine Anbieterdatenbank, kein Anbieterprofil, kein echter Matching-/Suchmechanismus. `ProviderSearch` ist eine Routing-Komponente (Kategorie + PLZ → Anfrageformular), keine Suche.
- Kein Nutzerkonto, kein Login, kein Anbieter-Backend. Bearbeitung erfolgt im Supabase-Dashboard.
- Keine Terminbuchung, keine Angebotsanzeige, kein Preisvergleich im engeren Sinn.

**Technische Rahmenbedingungen**
- Astro 6 mit `output: 'server'`, React-Islands, Tailwind v4, TypeScript strict, Deployment auf Vercel. Domain `https://www.xn--grncheck-75a.de` (grüncheck.de). Details und Coding-Regeln in [CLAUDE.md](CLAUDE.md).
- Supabase-Zugangsdaten werden zur Laufzeit gelesen, nicht beim Build.

**Status:** Live, aber nicht beworben (Soft-Launch, indexierbar). Reale Besucher können die Seite also sehen — das begrenzt, wie frei mit unbelegten Angaben umgegangen werden darf.

## Brand Commitments

- **Name:** GrünCheck. **Tagline im Code:** „Erneuerbare Energie vergleichen & sparen".
- **Logo:** [public/images/gruencheck-logo.png](public/images/gruencheck-logo.png) / `.webp`, Favicons in [public/](public/).
- **Ansprache:** Sie-Form, Deutsch, sachlich.
- Weitere Identitätsvorgaben (Farbwelt, Typografie, Bildsprache) wurden **nicht** als verbindlich erklärt. Was im Code steht, ist Ist-Zustand, keine Marken-Festlegung.

## Evidence on Hand

**Bestätigt: Es gibt heute keinerlei belegbare Leistungsnachweise.** Alle Zahlen auf der Seite sind Platzhalter:

- „53+ geprüfte Anbieter" sowie die Kategoriewerte 23+/18+/12+ in [src/lib/constants.ts](src/lib/constants.ts) — **kein reales Partnernetz dahinter.**
- „1.284 erfolgreiche Vergleiche" — **erfunden.**
- „4,8★ Kundenbewertung" — **keine Bewertungen vorhanden.**
- FAQ-Aussage zum Prüfverfahren (Gewerbeschein, Zertifizierungen, Versicherungsschutz, Referenzprojekte) beschreibt einen Prozess, der **noch nicht praktiziert wird.**

Daraus folgt für jede künftige Arbeit:
- Diese Zahlen dürfen nicht als Belege behandelt, wiederverwendet, hochgerechnet oder um weitere erfundene Kennzahlen (Testimonials, Fallstudien, Presse, Kundenlogos, Bewertungssterne) ergänzt werden.
- Es gibt **keine** echten Kundenstimmen, Referenzprojekte, Partnerlogos oder Auszeichnungen. Wer welche einbaut, erfindet sie.
- Belastbar ist stattdessen: die Transparenz der Rechenparameter, die Nachvollziehbarkeit der Förderfakten (BEG/BAFA/iSFP), die Kostenfreiheit und Unverbindlichkeit, und dass der Rechner ohne Kontaktdaten funktioniert. **Offene Entscheidung:** ob die Platzhalter-Kennzahlen entfernt, ersetzt oder als Zielwerte kenntlich gemacht werden — solange sie live stehen, sind sie irreführend.

## Product Principles

1. **Wert vor Kontaktdaten.** Der Nutzer bekommt sein Ergebnis, bevor er etwas hergibt. Jede Anfrage nach Kontaktdaten muss sich vorher verdient haben.
2. **Nur behaupten, was belegbar ist.** Bei fehlendem Beleg wird die Aussage weggelassen oder als Schätzung/Rechenmodell gekennzeichnet — nicht ausgeschmückt.
3. **Fachlich korrekt, aber laienverständlich.** Förderhöhen, JAZ und kWp müssen stimmen und trotzdem für jemanden ohne Vorwissen lesbar sein. Fachbegriffe werden eingeführt, nicht vorausgesetzt.
4. **Ruhe statt Druck.** Kein künstlicher Zeitdruck, keine Verknappung, keine Anruf-Erwartung, die der Betrieb nicht einlösen kann — das ist genau das Verhalten, von dem sich GrünCheck abgrenzt.
5. **Keine Versprechen über unentschiedene Prozesse.** Solange der Lead-Nachgang offen ist, bleibt die Kommunikation dazu ehrlich unbestimmt.

## Accessibility & Inclusion

Verbindliche Anforderung **noch nicht geklärt** (offene Entscheidung — BFSG-Relevanz für das Portal wurde nicht bewertet).

Faktische Anforderungen aus der Nutzung, unabhängig von der Compliance-Frage: mobile Bedienbarkeit, lange mehrstufige Formulare mit klarer Tastatur- und Fehlerführung, und eine Zielgruppe mit breitem Altersspektrum (Eigenheimbesitzer, häufig 45+), für die Textgrößen und Kontraste großzügig ausfallen sollten.
