/** Adressen der Quellen für die Unterseiten (alle geprüft am 28. bis 30.12.2026). */
const VZ = 'https://www.verbraucherzentrale.de/wissen/energie';
const VZE = 'https://verbraucherzentrale-energieberatung.de';
const ADAC = 'https://www.adac.de/rund-ums-haus/energie';
const CO2 = 'https://www.co2online.de';

export const Q = {
  // Förderung
  kfw458: 'https://www.kfw.de/PDF/Download-Center/F%C3%B6rderprogramme-(Inlandsf%C3%B6rderung)/PDF-Dokumente/6000005131_M_458.pdf',
  kfw2027: 'https://energieberatung-nds.de/aktuelles/kfw-458-ab-2027-heizungstausch/',
  co2Bafa: `${CO2}/foerdermittel/bafa-foerderung/`,
  carmenEbw: 'https://www.carmen-ev.de/2026/12/23/neue-bundesfoerderung-fuer-energieberatung-ab-2027/',
  carmenSteuer: 'https://www.carmen-ev.de/2026/12/28/steuerbonus-fuer-energetische-sanierung-sinkt-ab-2027/',
  vzNrwFoerderung: 'https://www.verbraucherzentrale.nrw/wissen/energie/foerderprogramme/foerderung-fuers-eigenheim-energieeffizient-sicher-barrierefrei-43745',
  nrwProgres: 'https://www.bra.nrw.de/system/files/media/document/file/2026_foerderuebersicht_progres_nrw-klimaschutztechnik.pdf',
  nergie: 'https://www.n-ergie.de/privatkunden/beratung/foerderprogramme/co2-minderungsprogramm',
  foerderdatenbank: 'https://www.foerderdatenbank.de/',

  // Energieberatung und Sanierung
  adacBerater: `${ADAC}/energieberater-fuer-zuhause-finden/`,
  adacSanierung: `${ADAC}/spartipps/energetische-sanierung/`,
  co2Beratung: `${CO2}/modernisieren-und-bauen/sanierung-modernisierung/energieberatung/`,
  co2Sanierung: `${CO2}/modernisieren-und-bauen/sanierung-modernisierung/`,
  vzIsfp: `${VZ}/energetische-sanierung/individueller-sanierungsfahrplan-isfp-modernisieren-mit-koepfchen-59828`,
  heizlast: 'https://www.energie-fachberater.de/heizung-lueftung/heizung/heizlast-was-ist-das-eigentlich-und-wie-wird-sie-berechnet.php',
  vaillantHeizlast: 'https://www.vaillant.de/ratgeber/heizungstipps/heizlastberechnung/',

  // Wärmepumpe
  adacWp: `${ADAC}/versorgung/waermepumpe-funktion-kosten-foerderung/`,
  adacAltbau: `${ADAC}/versorgung/waermepumpe-im-altbau/`,
  adacJaz: `${ADAC}/versorgung/jahresarbeitszahl-waermepumpe/`,
  adacGesetz: `${ADAC}/versorgung/heizungsgesetz/`,
  vzWp: `${VZ}/heizen-und-warmwasser/waermepumpe-alles-was-sie-wissen-muessen-5439`,
  vzAufstellung: `${VZ}/heizen-und-warmwasser/betrieb-und-aufstellung-was-ist-beim-einbau-einer-waermepumpe-wichtig-113970`,
  vzLuft: `${VZE}/erneuerbare-energien/waermepumpen/luft-wasser-waermepumpen/`,
  vzWpPv: `${VZE}/erneuerbare-energien/waermepumpen/solarstrom-fuer-waermepumpen/`,
  vzAngebote: `${VZE}/angebote-fuer-eine-waermepumpe-viele-fragen/`,
  vzRlp: 'https://www.verbraucherzentrale-rlp.de/pressemitteilungen/waermepumpenangebote-im-check-grosse-preisunterschiede-und-versteckte-kosten-bleiben-123787',
  vzRlpHeft: 'https://www.verbraucherzentrale-rlp.de/sites/default/files/2026-02/250428_bhp_vz_waermepumpen_26.pdf',
  vzMaschen: 'https://www.verbraucherzentrale.nrw/wissen/energie/erneuerbare-energien/verkaufsmaschen-bei-solaranlagen-und-waermepumpen-erkennen-122643',
  vzWpStrom: `${VZ}/preise-tarife-anbieterwechsel/waermepumpenstrom-so-heizen-sie-guenstiger-mit-der-waermepumpe-13750`,
  finanztipFragen: 'https://www.finanztip.de/daily/web/waermepumpe-geplant-diese-fragen-sollte-dein-anbieter-beantworten-koennen/',
  co2Angebote: `${CO2}/modernisieren-und-bauen/waermepumpe/planung-angebote-fuer-waermepumpen/`,
  ise: 'https://www.ise.fraunhofer.de/content/dam/ise/de/documents/presseinformationen/2025/3025_ISE_PI_Waermepumpen-heizen-auch-im-Altbau-klimafreundlich.pdf',
  iseBericht: 'https://www.ise.fraunhofer.de/content/dam/ise/de/documents/projekte/WP-QS_Schlussbericht.pdf',
  iseBestand: 'https://blog.innovation4e.de/2021/02/17/waermepumpen-im-bestand-folge-2-koennen-sie-ueberhaupt-ausreichend-hohe-heizkreistemperaturen-liefern/',
  iwuWp: 'https://www.iwu.de/fileadmin/publikationen/energie/2023_Swiderek-EtAl_Waermepumpen_fuer_bestehende_Wohngebaeude.pdf',
  iwuBestand: 'https://www.iwu.de/fileadmin/publikationen/vortrag/2019-05-15_IWU_Diefenbach_Vortrag-Erhebung-Wohngeb%C3%A4udebestand.pdf',
  verivoxHeizen: 'https://www.verivox.de/strom-gas/nachrichten/start-in-die-heizsaison-heizoelkosten-steigen-um-70-prozent-heizen-mit-waermepumpe-wird-guenstiger-1121740/',
  heizoel: 'https://www.heizoel24.de/heizoelpreise',
  boschFunktion: 'https://www.bosch-homecomfort.com/de/de/wohngebaeude/wissen/heizungsratgeber/waermepumpe/waermepumpe-funktion/',
  boschHeizung: 'https://www.bosch-homecomfort.com/de/de/wohngebaeude/wissen/heizungsratgeber/waermepumpe/waermepumpenheizung/',
  boschInverter: 'https://www.bosch-homecomfort.com/de/de/wohngebaeude/wissen/heizungsratgeber/waermepumpe/inverter-waermepumpe/',
  buderusVerdichter: 'https://www.buderus.de/de/heiztechnik-verstehen/lexikon/verdichter-13088',
  enbwLebensdauer: 'https://www.enbw.com/blog/wohnen/modernisieren-und-bauen/lebensdauer-einer-waermepumpe-wie-lange-haelt-sie-enbw/',
  ahLebensdauer: 'https://www.aroundhome.de/heizung/waermepumpe/wie-lange-haelt-eine-waermepumpe-lebensdauer-haltbarkeit-und-tipps/',
  ahWpPv: 'https://www.aroundhome.de/heizung/waermepumpe/mit-photovoltaik/',
  bwpKaeltemittel: 'https://www.waermepumpe.de/normen-technik/kaeltemittel/',
  vaillantEinbau: 'https://www.vaillant.de/ratgeber/technologie-verstehen/waermepumpe/installation/',
  heizspiegel: `${CO2}/co2online/Multimedia/Publikationen/HeizspiegelFlyer_2025_web.pdf`,
  agb: 'https://www.aroundhome.de/agb/',

  // Photovoltaik
  vzPlanung: `${VZ}/erneuerbare-energien/photovoltaik-was-bei-der-planung-einer-solaranlage-wichtig-ist-5574`,
  vzSpeicher: `${VZ}/erneuerbare-energien/lohnen-sich-batteriespeicher-fuer-photovoltaikanlagen-24589`,
  vzRegister: `${VZ}/erneuerbare-energien/marktstammdatenregister-das-muessen-sie-bei-solaranlage-und-co-wissen-33124`,
  asbest: 'https://www.lra-mue.de/fileadmin/user_upload/umwelt_klimaschutz_und_energie/abfallwirtschaft/merkblaetter/asbest_photovoltaik.pdf',
  adacPvVoraussetzung: `${ADAC}/solar/photovoltaik-anlage-voraussetzung/`,
  adacWechselrichter: `${ADAC}/wechselrichter/`,
  adacModule: `${ADAC}/versorgung/solarmodule-vergleich-leistungen/`,
  adacAusrichtung: `${ADAC}/versorgung/solaranlage-ausrichtung/`,
  adacZaehler: `${ADAC}/versorgung/solaranlage-zweirichtungszaehler/`,
  ahModule: 'https://www.aroundhome.de/solaranlage/solarmodule/vergleich/',
  enbwZelle: 'https://www.enbw.com/blog/energiewende/was-passiert-eigentlich-in-der-solarzelle/',
  enbwWinter: 'https://www.enbw.com/blog/energiewende/solarenergie/was-bringt-eine-photovoltaik-anlage-im-winter/',
  co2Pv: `${CO2}/modernisieren-und-bauen/photovoltaik/was-ist-photovoltaik-faq/`,
  co2Dach: `${CO2}/modernisieren-und-bauen/photovoltaik/dach-ausrichtung-neigung-alternativen/`,
} as const;
