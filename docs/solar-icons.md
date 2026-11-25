# Solarformular: Icon-Zuordnung und fehlende Motive

Stand: 09.10.2026. Quelle: `2026-10-09-gruencheck-icons-v2-uebersicht.html`.

Alle 28 unterschiedlichen SVG-Motive wurden unverändert nach `public/icons/solar/` übernommen. Die Zuordnung erfolgt in `src/lib/form-option-icons.ts`, seit 25.11.2026 über die internen Antwortwerte des kurzen Formulars; die Optionen und die Formularlogik bleiben bestehen.

## Noch benötigte Motive

Für diese Optionen enthält die HTML-Datei kein passendes Motiv. Sie bleiben bis zur Ergänzung ohne Icon:

| Frage | Optionen ohne passendes Motiv |
| --- | --- |
| Haustyp | Freistehendes Haus; Doppelhaushälfte; Reihenmittelhaus; Reihenendhaus |
| Nebengebäude | Freistehende Garage; Garage am Haus; Gartenhaus; Stall |
| Dachalter | Unter 30 Jahre; 30-70 Jahre; Über 70 Jahre |
| Dacheindeckung | Naturschiefer |
| Dachfläche | Fläche in Quadratmetern angeben; Länge und Breite in Metern angeben |
| Anlagenleistung | Bis 3 kWp; 3 bis 4 kWp; 4 bis 7 kWp; 7 bis 13 kWp; 13 bis 20 kWp; 20 bis 30 kWp; 30 bis 100 kWp; Über 100 kWp |
| Bestandsanlage | Ja, ich lasse sie vor der Neuinstallation demontieren |
| Kaufen oder mieten | Mieten; Kaufen; Beides kommt infrage |
| Stromverbrauch | Unter 3.000 kWh, künftig höherer Verbrauch; bis 20.000 kWh; 20.001–100.000 kWh; 100.001–300.000 kWh; über 300.001 kWh |

Die vier großen Verbrauchsbereiche erscheinen bei Mehrfamilienhäusern und Firmengebäuden. Für „Unter 3.000 kWh, künftig höherer Verbrauch“ fehlt ebenfalls ein eigenes Motiv; der normale Niedrigverbrauch wird nicht als Ersatz verwendet.

Bei den beiden Ziegelvarianten wird das gemeinsame Ziegelmotiv verwendet. Ein separates Motiv für fest befestigte Ziegel ist optional. „Nein, Eigentümergemeinschaft“ in der Frage nach Alleineigentum erhält das Gemeinschaftsmotiv, weil es die tatsächliche Eigentumssituation beschreibt.

## Vorhandene, derzeit nicht verwendete Motive

Die Motive `flaeche-unter-20`, `flaeche-20-bis-100` und `flaeche-ueber-100` sind gespeichert, werden aber nicht zugeordnet: Das aktuelle Formular bietet exakte Quadratmeter, Länge × Breite und „Weiß ich nicht genau“ an. Für die ersten beiden Eingabearten werden eigene Motive benötigt.

## Eingebaute Zuordnung

Die folgenden Bezeichnungen entsprechen dem Antwortkatalog; einzelne Texte werden im Formular verständlicher formuliert.

| Frage | Option | SVG-Datei |
| --- | --- | --- |
| Installationsort | Ein-/Zweifamilienhaus | `icon-v2-haus-einfamilien.svg` |
| Installationsort | Mehrfamilienhaus | `icon-v2-haus-mehrfamilien.svg` |
| Installationsort | Firmengebäude | `icon-v2-gebaeude-firma.svg` |
| Installationsort | Freilandfläche | `icon-v2-freiflaeche.svg` |
| Installationsort | Sonstiges | `icon-v2-antwort-unklar.svg` |
| Nebengebäude | Sonstiges | `icon-v2-antwort-unklar.svg` |
| Selbst bewohnt | Ja | `icon-v2-antwort-ja.svg` |
| Selbst bewohnt | Nein | `icon-v2-antwort-nein.svg` |
| Eigentum / Entscheidungsberechtigung | Ja | `icon-v2-antwort-ja.svg` |
| Eigentum / Entscheidungsberechtigung | Ja, Eigentümergemeinschaft | `icon-v2-eigentuemergemeinschaft.svg` |
| Eigentum / Entscheidungsberechtigung | Nein | `icon-v2-antwort-nein.svg` |
| Alleineigentum | Ja | `icon-v2-antwort-ja.svg` |
| Alleineigentum | Nein, Eigentümergemeinschaft | `icon-v2-eigentuemergemeinschaft.svg` |
| Dachform | Satteldach | `icon-v2-dach-satteldach.svg` |
| Dachform | Pultdach | `icon-v2-dach-pultdach.svg` |
| Dachform | Flachdach | `icon-v2-dach-flachdach.svg` |
| Dachform | Walmdach | `icon-v2-dach-walmdach.svg` |
| Dachform | Sonstiges | `icon-v2-antwort-unklar.svg` |
| Dacheindeckung | Unbefestigte Dachziegel / Dachpfannen | `icon-v2-deckung-ziegel.svg` |
| Dacheindeckung | Befestigte Dachziegel / Dachpfannen (zb. vermörtelt) | `icon-v2-deckung-ziegel.svg` |
| Dacheindeckung | Bitumen / Teerpappe | `icon-v2-deckung-bitumen.svg` |
| Dacheindeckung | Blechdach / Metalldach | `icon-v2-deckung-blech.svg` |
| Dacheindeckung | Asbest / Faserzementwolle / Eternit / Welleternit / Kunstschiefer | `icon-v2-deckung-faserzement.svg` |
| Dacheindeckung | Sonstiges | `icon-v2-antwort-unklar.svg` |
| Dachfläche | Weiß ich nicht genau | `icon-v2-antwort-unklar.svg` |
| Bestandsanlage | Ja, soll mit der neuen kombiniert werden. | `icon-v2-verbindung-kombination.svg` |
| Bestandsanlage | Ja, soll aber nicht mit der neuen Anlage kombiniert werden. | `icon-v2-antwort-ja.svg` |
| Bestandsanlage | Nein | `icon-v2-antwort-nein.svg` |
| Batteriespeicher | Ja | `icon-v2-antwort-ja.svg` |
| Batteriespeicher | Nein | `icon-v2-antwort-nein.svg` |
| Batteriespeicher | Weiß nicht | `icon-v2-antwort-unklar.svg` |
| Kaufen oder mieten | Weiß nicht | `icon-v2-antwort-unklar.svg` |
| Stromverbrauch | Bis 3.000 kWh / Abschlag unter 80€ monatlich bzw. 1000€ jährlich | `icon-v2-strom-bis-3000.svg` |
| Stromverbrauch | 3.001 - 4.000 kWh / Abschlag zwischen 80€ - 120€ monatlich bzw. 1.000€ - 1.400€ jährlich | `icon-v2-strom-3001-bis-4000.svg` |
| Stromverbrauch | 4.001 - 6.000 kWh / Abschlag zwischen 121€ - 165€ monatlich bzw. 1.401€ - 2.000€ jährlich | `icon-v2-strom-4001-bis-6000.svg` |
| Stromverbrauch | Über 6.000 kWh / Abschlag über 165€ monatlich bzw. 2.001€ jährlich | `icon-v2-strom-ueber-6000.svg` |
| Installationszeit | So schnell wie möglich | `icon-v2-zeit-sofort.svg` |
| Installationszeit | 1-3 Monate | `icon-v2-zeit-1-bis-3-monate.svg` |
| Installationszeit | 4-6 Monate | `icon-v2-zeit-4-bis-6-monate.svg` |
| Installationszeit | Mehr als 6 Monate | `icon-v2-zeit-ueber-6-monate.svg` |
