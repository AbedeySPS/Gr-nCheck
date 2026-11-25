# Wärmepumpenformular: Icons v2

Stand: 09.10.2026. Quelle: `2026-10-09-gruencheck-waermepumpe-icons-v2-uebersicht.html`.

Alle 35 unterschiedlichen SVG-Motive wurden unverändert nach `public/icons/waermepumpe/` übernommen. `src/lib/form-option-icons.ts` ordnet sie seit 25.11.2026 den Antworten des kurzen Formulars über die internen Antwortwerte zu; nicht mehr gefragte Antworten haben keine Verwendung. Die HTML-Übersicht dient als Motivquelle; Fragefolge, Antworttexte, API-Werte und Formularlogik bleiben erhalten.

Die Auswahlkarten zeigen die Original-Icons mit 48 × 48 Pixeln links, den Antworttext in der Mitte und das native Radiofeld rechts, entsprechend dem Solarformular. Die Icons sind dekorativ (`alt=""`, `aria-hidden="true"`); der Antworttext bleibt die zugängliche Beschriftung. Feste Bildabmessungen vermeiden Layoutsprünge, `loading="lazy"` verzögert das Laden außerhalb des sichtbaren Bereichs.

## Zuordnung

| Frage | Motive |
| --- | --- |
| Aktuelle Heizung | Erdgas, Heizöl, Wärmepumpe, Holz/Pellets, Flüssiggas, Strom, Sonstiges, Erstinstallation/Neubau |
| Gebäude | Ein-/Zweifamilienhaus, Doppel-/Reihenhaus, Mehrfamilienhaus, Eigentumswohnung, Gewerbe |
| Baujahr | Älteres, mittleres und neueres Baujahr; Objekt im Bau |
| Energetische Sanierung | Ja und Nein mit den gelieferten Antwortsymbolen |
| Beheizte Fläche | Alle sechs Größenbereiche von bis 100 m² bis über 400 m² |
| Wärmeabgabe | Heizkörper, Fußbodenheizung, Kombination, Sonstiges |
| Warmwasser | Zentral, separat, Solarthermie, Weiß nicht/Sonstiges |
| Einbauzeitpunkt | Sofort, 1–3, 4–6, 7–12 und über 12 Monate |
| Eigentum/Entscheidungsberechtigung | Ja und Nein |

Das ältere Baujahrmotiv gilt sowohl für „vor 1978“ als auch „1978–1994“. Das mittlere Motiv gilt für „1995–2001“, das neuere für „2002–2024“ und „Ab 2025, bereits fertiggestellt“. Das Baumaschinenmotiv gilt für „Neubau“ und „Erstinstallation / Neubau“. Das neuere Baujahrmotiv für fertiggestellte Gebäude ab 2025 verändert die gesonderte API-Behandlung dieser Antwort nicht.

Die Frage nach der zukünftigen Heizungsart aus der Vorlage wird nicht zusätzlich eingebaut: Diese Route ist bereits für Wärmepumpen bestimmt. Die Frage nach der gewünschten Wärmepumpenart bleibt bestehen.

## Fehlende Motive

Die Vorlage enthält keine spezifischen Motive für „Luftwärmepumpe“, „Erdwärmepumpe“, „Beides interessant“ und „Eine Sanierung ist zeitnah geplant“. Diese vier Antworten bleiben ohne Icon. Alle gelieferten Motive werden an passenden Antworten verwendet.

## Prüfung

- Alle SVGs sind bytegetreu aus der Quelle übernommen, als XML geprüft und über den lokalen Server erreichbar.
- Typprüfung und Production-Build erfolgreich; alle neun vorhandenen Wärmepumpen-Formulartests bestanden.
- Mechanischer Design-Scan ohne Befunde; Desktop und mobile Ansicht bei 390 Pixeln Breite im Browser geprüft.
