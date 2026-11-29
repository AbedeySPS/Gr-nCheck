---
target: Critique the web page — GrünCheck Startseite
total_score: 22
max_score: 32
na_heuristics: 7,9
p0_count: 0
p1_count: 3
target_identity: "file:/Users/kassabdu/Gr-nCheck/src/pages/index.astro"
target_fingerprint: "sha256:db32b157fb0da914d61427e7d223c510b8b3eca964f6eb8f21c0531d8e469279"
target_path: /Users/kassabdu/Gr-nCheck/src/pages/index.astro
timestamp: 2026-10-08T21-32-47Z
slug: src-pages-index-astro
---
Method: dual-agent (A: /root/design_review · B: /root/evidence_review)

**GrünCheck wirkt aufgeräumt, aber die Startseite verliert derzeit an Verständlichkeit und Glaubwürdigkeit.** Der größte Hebel liegt in einer lesbaren Hauptüberschrift, belegbaren Aussagen und einem früher sichtbaren Einsparrechner.

Geprüft: lokale Startseite, Desktop sowie Mobilansicht mit 390 × 774 Pixeln. Keine Website-Änderungen und keine Anfrage abgesendet.

**Gestalterische Eigenständigkeit**

Hausfoto, Grün und große Auswahlkarten passen zur Branche. Die Seite könnte jedoch ebenso zu einem anderen Energie-Vermittlungsportal gehören. GrünChecks stärkster Unterschied — erst rechnen, dann Kontaktdaten angeben — prägt den Einstieg kaum. Das große grüne Rechnerband und die vollständig grünen Ablaufkarten wirken kräftiger als die in DESIGN.md vorgesehene ruhige Gestaltung.

**UX-Bewertung: 22/32 — akzeptabel, mit deutlichem Verbesserungsbedarf.** Die Bewertung ist eine qualitative Einschätzung, keine gemessene Conversion-Rate.

| Kriterium | Punkte | Befund |
|---|---:|---|
| Systemstatus | 3/4 | Rechner zeigt Schritt 1/4 und Fortschritt. |
| Verständliche Sprache und Erwartungen | 2/4 | „Vergleichen“ führt zunächst zu einer Anfrage. |
| Kontrolle und Rückwege | 3/4 | Zurück und Neustart vorhanden; Rechnerzustand nicht gespeichert. |
| Konsistenz | 1/4 | Widersprüche bei Förderung, Datenschutzversprechen und Ansprache. |
| Fehlervermeidung | 3/4 | Beschriftete Auswahloptionen begrenzen Eingabefehler. |
| Wiedererkennen statt Erinnern | 3/4 | Kategorien verständlich; Rechner im Hauptmenü fehlt. |
| Effizienz für erfahrene Nutzer | n/a | Für diese Marketingseite nicht entscheidend. |
| Ästhetik und Reduktion | 2/4 | Überschrift abgeschnitten; große, wiederholte Inhaltsflächen. |
| Fehlerbehebung | n/a | Kein aktiver Fehlerpfad geprüft; keine Anfrage abgesendet. |
| Hilfe | 2/4 | FAQ und E-Mail vorhanden, Ablauf bleibt unklar. |

**Was funktioniert**

- Drei große, beschriftete Kategorieflächen erleichtern den Einstieg.
- Der Rechner startet tatsächlich ohne Kontaktdaten und bietet verständliche Auswahlmöglichkeiten.
- Schrift, Weißraum und Bildsprache bilden eine gute Grundlage; notwendige Cookies lassen sich separat wählen.

**Die fünf wichtigsten Probleme**

1. **[P1] Die Hauptüberschrift wird abgeschnitten.** Die Begriffe erscheinen als „PhotovoltaikWärmepumpeEnergieberatung“. Auf Mobil misst der Textinhalt 955px bei 342px verfügbarer Breite. Auch auf Desktop ist das Problem sichtbar. Dadurch geht die zentrale Aussage verloren. **Änderung:** echte Wortabstände und bewusste Zeilenumbrüche; anschließend Desktop und 390px prüfen. [Hero.astro](/Users/kassabdu/Gr-nCheck/src/components/astro/Hero.astro:45). Passender Befehl: `$impeccable typeset`.

2. **[P1] Vertrauenssignale sind unbelegt oder zu absolut.** „53+“, „1.284“ und „4,8★ auf Basis von 312 Bewertungen“ stehen sichtbar auf der Seite; PRODUCT.md bezeichnet diese Nachweise ausdrücklich als erfunden beziehungsweise unbelegt. „Keine Weitergabe an Dritte“ widerspricht außerdem der optionalen Aroundhome-Einwilligung in den aktuellen Formularen. **Änderung:** unbelegte Zahlen entfernen und reale Vorteile zeigen; Datenschutzversprechen auf „Weitergabe nur mit Ihrer separaten Einwilligung“ präzisieren. [Stats.astro](/Users/kassabdu/Gr-nCheck/src/components/astro/Stats.astro:3). Passender Befehl: `$impeccable clarify`.

3. **[P1] Der beschriebene Ablauf passt nicht zum tatsächlichen Einstieg.** „Kategorie wählen → PLZ eingeben → Angebote vergleichen“ suggeriert eine direkte Ergebnisliste. Die Kategorieflächen führen stattdessen in umfangreichere Anfrageformulare. **Änderung:** tatsächliche Gebäudefragen, Kontaktschritt und bestätigten weiteren Ablauf erklären; CTA etwa „Anfrage starten“. [HowItWorks.astro](/Users/kassabdu/Gr-nCheck/src/components/astro/HowItWorks.astro:15). Passender Befehl: `$impeccable clarify`.

4. **[P2] Mobil kommen Bild und Zusicherungen vor Nutzen und Handlung.** Im ersten Bildschirm dominieren Hausfoto und drei Vertrauenszeilen; die Kategorieauswahl ist noch nicht sichtbar. Vor dem Rechner stehen erneut drei hohe Zusicherungskarten. **Änderung:** Nutzen und „Einsparung berechnen“ vor das Foto setzen, Rechner im Menü verlinken und seine Zusicherungen kompakt darstellen. [Rechnerabschnitt](/Users/kassabdu/Gr-nCheck/src/pages/index.astro:80). Passende Befehle: `$impeccable adapt`, `$impeccable layout`.

5. **[P2] Förderangaben widersprechen sich.** Wärmepumpen stehen mit 80% im Serviceabschnitt und 70% im FAQ; Energieberatung mit 80% beziehungsweise 50%. Wichtig: Die aktuell abgerufene KfW-Seite nennt bis zu 80% der **förderfähigen Kosten** — 80% ist deshalb nicht pauschal falsch. Für die Energieberatung nennt der BAFA-Förderkompass 50% des förderfähigen Beratungshonorars. **Änderung:** Angaben zentral pflegen, Förderprogramme unterscheiden und Bedingungen, Quelle und Aktualisierungsdatum nennen. [Services.astro](/Users/kassabdu/Gr-nCheck/src/components/astro/Services.astro:58), [KfW 458](https://www.kfw.de/inlandsfoerderung/Privatpersonen/Bestehende-Immobilie/F%C3%B6rderprodukte/Heizungsf%C3%B6rderung-f%C3%BCr-Privatpersonen-Wohngeb%C3%A4ude-%28458%29/), [BAFA-Förderkompass](https://www.bafa.de/SharedDocs/Downloads/DE/Bundesamt/foerderkompass.pdf?__blob=publicationFile&v=8). Passender Befehl: `$impeccable clarify`.

**Nutzerperspektive und Informationslast**

Zwei von acht Prüfpunkten fallen durch: ein klarer Hauptfokus und die mobile visuelle Hierarchie. Die Informationslast ist damit moderat. Im geprüften Rechner gibt es höchstens vier Auswahlmöglichkeiten je Entscheidung.

- **Erstbesucher:** erwarten einen Vergleich und landen in einer Anfrage; iSFP und BAFA brauchen früh eine Erklärung.
- **Skeptische Nutzer:** stolpern über unbelegte Bewertungen und widersprüchliche Aussagen.
- **Mobile Nutzer:** müssen vor der ersten Handlung scrollen; nach einem Neuladen startet der Rechner laut Quellcode wieder von vorn.

Die Seite beginnt mit einem attraktiven Zukunftsbild. Der Rechner kann anschließend Sicherheit geben. Abgeschnittene Aussagen und unklare Versprechen unterbrechen diesen Weg. Diese emotionale Wirkung ist eine Einschätzung; Abbrüche wurden nicht gemessen.

**Kleinere Beobachtungen und Scan**

Die langen Serviceabschnitte wiederholen Vorteile und CTAs. „Aus deiner Region“ bricht die Sie-Ansprache. „Einsparerfolg“ sollte als Schätzung bezeichnet werden. Rechner-Auswahlkarten enthalten verschachtelte Bedienelemente; Tastatur- und Screenreader-Verhalten verdienen eine eigene Prüfung.

Der CLI-Scan über die Startseite und 14 eingebundene Dateien liefert **zwei Hinweise**: dauerhaft springender Scrollpfeil in Hero.astro:71 sowie eine 24px-Wortmarke außerhalb der dokumentierten Schriftgrößen in Header.astro:20. Der Schriftgrößenhinweis kann eine bewusste Logo-Ausnahme sein.

Der Browserdetektor meldet **30 Desktop- und 31 Mobilbefunde**. Diese sind keine 31 unabhängigen UX-Probleme: Hoverbilder, noch nicht eingeblendete Scrollinhalte und verschachtelte Vorteilskarten erzeugen mehrere Stilhinweise. Relevante zusätzliche Signale sind Textüberlauf und möglicher schwacher Kontrast kleiner grüner Schrift; der geschätzte Kontrast von 3,2:1 muss wegen des Verlaufs separat geprüft werden. Ein vom Overlay selbst verursachter Befund wurde ausgeschlossen.

**Fragen für die nächste Änderung**

1. Was hat Vorrang: **Vertrauen und Aussagen**, **mobile Nutzerführung** oder **visuelle Hierarchie**?
2. Welchen Umfang wünschen Sie: **die drei P1-Probleme** oder **alle fünf priorisierten Probleme**?
