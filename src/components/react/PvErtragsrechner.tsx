import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from 'react';
import { pushDataLayer, DL_EVENTS } from '../../lib/analytics';
import { ANFRAGE_HREFS } from '../../lib/constants';
import { merkePlzAusRechner } from '../../lib/plz-prefill';
import { Q } from '../../lib/quellen';
import {
  berechnePv,
  istPlz,
  PV_ANNAHMEN,
  PV_STAND,
  type Dachart,
  type Ladetage,
  type Posten,
  type Richtung,
} from '../../lib/pvErtrag';
import Icon from './Icon';

interface Antworten {
  verbrauch: number | null;
  dachart: Dachart | null;
  richtung: Richtung | null;
  plz: string;
  eAuto: boolean | null;
  km: number | null;
  ladetage: Ladetage | null;
  waermepumpe: boolean | null;
  speicher: boolean | null;
}

type Schritt = 'verbrauch' | 'dach' | 'richtung' | 'plz' | 'eauto' | 'fahren' | 'waermepumpe' | 'speicher';

interface Option<T> {
  wert: T;
  titel: string;
  info?: string;
  bild?: ReactNode;
}

const LEER: Antworten = {
  verbrauch: null,
  dachart: null,
  richtung: null,
  plz: '',
  eAuto: null,
  km: null,
  ladetage: null,
  waermepumpe: null,
  speicher: null,
};

/** Frage und kurzer Satz, warum wir das wissen möchten */
const FRAGEN: Record<Schritt, { frage: string; warum: string }> = {
  verbrauch: {
    frage: 'Wie viel Strom verbrauchen Sie im Jahr?',
    warum: 'Je mehr Strom Sie brauchen, desto mehr davon können Sie vom eigenen Dach nehmen statt ihn zu kaufen.',
  },
  dach: {
    frage: 'Wie steil ist Ihr Dach?',
    warum: 'Die Neigung bestimmt, in welchem Winkel die Sonne auf die Module trifft. Eine grobe Schätzung reicht.',
  },
  richtung: {
    frage: 'In welche Richtung zeigt Ihr Dach?',
    warum: 'Nach Süden kommt am meisten Sonne an. Osten und Westen liefern etwas weniger. Liegt Ihr Dach dazwischen, nehmen Sie die Richtung, die am nächsten kommt.',
  },
  plz: {
    frage: 'Wo steht Ihr Haus?',
    warum: 'In Bayern scheint die Sonne kräftiger als an der Küste. Mit der Postleitzahl passt der Ertrag zu Ihrer Region.',
  },
  eauto: {
    frage: 'Haben Sie ein E-Auto oder planen Sie eins?',
    warum: 'Zu Hause geladen braucht ein E-Auto viel Strom. Ein Teil davon kann vom eigenen Dach kommen.',
  },
  fahren: {
    frage: 'Wie viel fahren und laden Sie?',
    warum: 'Die Kilometer zeigen, wie viel Strom das Auto braucht. Wer öfter kleine Mengen lädt, erwischt mehr Sonne.',
  },
  waermepumpe: {
    frage: 'Haben Sie eine Wärmepumpe oder planen Sie eine?',
    warum: `Sie heizt mit Strom. Wir rechnen mit ${zahl(PV_ANNAHMEN.waermepumpeKwh)} kWh im Jahr, einem üblichen Wert für ein Einfamilienhaus.`,
  },
  speicher: {
    frage: 'Mit oder ohne Stromspeicher?',
    warum: 'Ein Speicher hebt den Strom vom Mittag für den Abend auf. So kaufen Sie weniger Strom dazu.',
  },
};

const PERSONEN: Option<number>[] = [
  { wert: 1700, titel: '1.700 kWh', info: '1 Person' },
  { wert: 2500, titel: '2.500 kWh', info: '2 Personen' },
  { wert: 3300, titel: '3.300 kWh', info: '3 Personen' },
  { wert: 4000, titel: '4.000 kWh', info: '4 Personen' },
  { wert: 5000, titel: '5.000 kWh', info: '5 Personen' },
];

const DACHARTEN: Option<Dachart>[] = [
  { wert: 'flachdach', titel: 'Flachdach', info: 'Module werden leicht aufgestellt', bild: <HausBild winkel={0} /> },
  { wert: 'flach', titel: 'Flacheres Dach', info: 'etwa 15 Grad', bild: <HausBild winkel={15} /> },
  { wert: 'normal', titel: 'Normales Dach', info: 'etwa 35 Grad', bild: <HausBild winkel={35} /> },
  { wert: 'steil', titel: 'Sehr steiles Dach', info: 'etwa 50 Grad', bild: <HausBild winkel={50} /> },
];

const RICHTUNGEN: Option<Richtung>[] = [
  { wert: 'sued', titel: 'Süden', bild: <Kompass aktiv="S" /> },
  { wert: 'nord', titel: 'Norden', bild: <Kompass aktiv="N" /> },
  { wert: 'ost', titel: 'Osten', bild: <Kompass aktiv="O" /> },
  { wert: 'west', titel: 'Westen', bild: <Kompass aktiv="W" /> },
];

const KILOMETER: Option<number>[] = [
  { wert: 5000, titel: '5.000 km' },
  { wert: 10000, titel: '10.000 km' },
  { wert: 15000, titel: '15.000 km' },
  { wert: 20000, titel: '20.000 km' },
];

const LADETAGE: Option<Ladetage>[] = [
  { wert: '1-2', titel: '1 bis 2 Tage', info: 'pro Woche' },
  { wert: '3-4', titel: '3 bis 4 Tage', info: 'pro Woche' },
];

const ANLAGEN = [6, 8, 10, 12, 15];

const RICHTUNG_TEXT: Record<Richtung, string> = {
  sued: 'nach Süden',
  ost: 'nach Osten',
  west: 'nach Westen',
  nord: 'nach Norden',
};

function zahl(n: number): string {
  return Math.round(n).toLocaleString('de-DE', { useGrouping: 'always' } as Intl.NumberFormatOptions);
}
const aufZehn = (n: number) => Math.round(n / 10) * 10;
const euro = (n: number) => `${zahl(aufZehn(n))}\u00a0€`;
const kwh = (n: number) => `${zahl(aufZehn(n))}\u00a0kWh`;
const nurZiffern = (text: string, laenge: number) => text.replace(/\D/g, '').slice(0, laenge);

// ── Kleine Bilder ─────────────────────────────────────────────────────────────

/** Haus von schräg vorn, die gemeinte Dachseite ist orange. Der Winkel des Dachs stimmt genau. */
function HausBild({ winkel }: { winkel: number }) {
  const h = Math.round(28 * Math.tan((winkel * Math.PI) / 180) * 10) / 10;
  /** Punkt auf der linken Wand: u = 0 vorn, 1 hinten */
  const wand = (u: number, y: number) => `${84 - 60 * u} ${y - 12 * u}`;
  const fenster = (u: number) => `M${wand(u, 77)}L${wand(u + 0.22, 77)}L${wand(u + 0.22, 92)}L${wand(u, 92)}Z`;
  return (
    <svg viewBox="17 17 130 98" className="w-full max-w-60 stroke-ink" fill="none" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
      <path className="fill-mint-strong" d={`M${wand(0, 66)}L${wand(1, 66)}L${wand(1, 112)}L${wand(0, 112)}Z`} />
      <path className="fill-white" d={`M84 112V66L112 ${66 - h}L140 66V112Z`} />
      <path className="fill-white" d={`${fenster(0.17)}${fenster(0.6)}M91 77H107V92H91Z`} />
      <path d={`M99 77V92M${wand(0.28, 77)}L${wand(0.28, 92)}M${wand(0.71, 77)}L${wand(0.71, 92)}`} strokeWidth="1.5" />
      <path className="fill-brand" d="M117 112V84H131V112Z" />
      <circle className="fill-white" cx="121" cy="99" r="1.4" stroke="none" />
      {winkel === 0 ? (
        <path className="fill-sun" d="M82 66L22 54L82 54L142 66Z" strokeWidth="3" />
      ) : (
        <>
          <path className="fill-sun" d={`M81 ${66 + (3 * h) / 28}L112 ${66 - h}L52 ${54 - h}L21 ${54 + (3 * h) / 28}Z`} strokeWidth="3" />
          <path d={`M112 ${66 - h}L143 ${66 + (3 * h) / 28}`} strokeWidth="4" />
        </>
      )}
    </svg>
  );
}

const HIMMEL = [
  { name: 'N', grad: 0, x: 70, y: 13 },
  { name: 'O', grad: 90, x: 127, y: 70 },
  { name: 'S', grad: 180, x: 70, y: 127 },
  { name: 'W', grad: 270, x: 13, y: 70 },
] as const;

/** Kompassrose mit Teilstrichen alle 15 Grad, die gemeinte Richtung ist orange */
function Kompass({ aktiv }: { aktiv: (typeof HIMMEL)[number]['name'] }) {
  return (
    <svg viewBox="0 0 140 140" className="w-full max-w-44" aria-hidden="true">
      <circle cx="70" cy="70" r="46" className="fill-white stroke-ink" strokeWidth="2.5" />
      {Array.from({ length: 24 }, (_, i) => (
        <path key={i} d={i % 6 === 0 ? 'M70 24V32' : 'M70 24V29'} transform={`rotate(${i * 15} 70 70)`} className="stroke-ink" strokeWidth={i % 6 === 0 ? 2.5 : 1.2} />
      ))}
      {[45, 135, 225, 315].map((grad) => (
        <path key={grad} d="M70 48L74.5 65.5L70 70L65.5 65.5Z" transform={`rotate(${grad} 70 70)`} className="fill-zinc-300" />
      ))}
      {HIMMEL.map(({ name, grad, x, y }) => {
        const an = name === aktiv;
        return (
          <g key={name}>
            <g transform={`rotate(${grad} 70 70)`}>
              <path d={an ? 'M70 27L79 61L70 70Z' : 'M70 34L77 63L70 70Z'} className={an ? 'fill-sun-deep' : 'fill-zinc-500'} />
              <path d={an ? 'M70 27L61 61L70 70Z' : 'M70 34L63 63L70 70Z'} className={an ? 'fill-sun' : 'fill-zinc-300'} />
            </g>
            {an && <circle cx={x} cy={y} r="12.5" className="fill-sun" />}
            <text x={x} y={y} textAnchor="middle" dominantBaseline="central" className="fill-ink text-[17px] font-extrabold">
              {name}
            </text>
          </g>
        );
      })}
      <circle cx="70" cy="70" r="3.5" className="fill-ink" />
    </svg>
  );
}

// ── Bausteine ─────────────────────────────────────────────────────────────────

function Auswahl<T extends string | number | boolean>({
  optionen,
  gewaehlt,
  onWahl,
  label,
  dreispaltig = false,
  gross = false,
}: {
  optionen: Option<T>[];
  gewaehlt: T | null;
  onWahl: (wert: T) => void;
  label: string;
  dreispaltig?: boolean;
  /** Beschriftung unter dem Bild besonders groß */
  gross?: boolean;
}) {
  return (
    <div role="group" aria-label={label} className={`grid grid-cols-2 gap-3 ${dreispaltig ? 'sm:grid-cols-3' : ''}`}>
      {optionen.map((option) => {
        const aktiv = gewaehlt === option.wert;
        return (
          <button
            key={String(option.wert)}
            type="button"
            aria-pressed={aktiv}
            onClick={() => onWahl(option.wert)}
            className={`flex min-h-16 w-full min-w-0 max-sm:last:odd:col-span-2 flex-col rounded-xl border-2 transition-[background-color,border-color,transform] duration-150 active:scale-[0.98] ${option.bild ? 'items-center px-2.5 py-4 text-center sm:px-4' : 'items-start justify-center p-4 text-left'} ${
              aktiv ? 'border-brand bg-mint' : 'border-zinc-200 bg-white hover:border-brand/50 hover:bg-mint/50'
            }`}
          >
            {option.bild && <span className="mb-3 flex w-full justify-center">{option.bild}</span>}
            <span className={`leading-tight ${gross ? 'text-2xl font-extrabold' : option.bild ? 'text-lg font-extrabold sm:text-xl' : 'text-base font-semibold'} ${aktiv ? 'text-brand' : 'text-ink'}`}>{option.titel}</span>
            {option.info && <span className="mt-1 text-sm leading-snug text-zinc-600">{option.info}</span>}
          </button>
        );
      })}
    </div>
  );
}

function Feld({
  label,
  einheit,
  wert,
  onWert,
  hinweis,
  fehler,
  autoComplete = 'off',
  platzhalter,
}: {
  label: string;
  einheit?: string;
  wert: string;
  onWert: (wert: string) => void;
  hinweis?: string;
  fehler?: string | null;
  autoComplete?: string;
  platzhalter?: string;
}) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-base font-semibold text-ink">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          type="text"
          inputMode="numeric"
          autoComplete={autoComplete}
          value={wert}
          placeholder={platzhalter}
          onChange={(e) => onWert(e.target.value)}
          aria-invalid={fehler ? true : undefined}
          aria-describedby={fehler || hinweis ? `${id}-info` : undefined}
          className={`h-14 w-full rounded-xl border-2 bg-white px-4 text-lg font-semibold tabular-nums text-ink placeholder:font-normal placeholder:text-zinc-500 focus:outline-none focus:ring-4 ${einheit ? 'pr-24' : ''} ${
            fehler ? 'border-red-500 focus:ring-red-500/15' : 'border-zinc-200 focus:border-brand focus:ring-brand/15'
          }`}
        />
        {einheit && (
          <span className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-base text-zinc-600">{einheit}</span>
        )}
      </div>
      {(fehler || hinweis) && (
        <p id={`${id}-info`} role={fehler ? 'alert' : undefined} className={`mt-2 text-sm ${fehler ? 'text-red-700' : 'text-zinc-600'}`}>
          {fehler ?? hinweis}
        </p>
      )}
    </div>
  );
}

function WeiterKnopf({ children = 'Weiter' }: { children?: ReactNode }) {
  return (
    <button type="submit" className="btn-primary mt-6 w-full sm:w-auto">
      {children}
      <Icon name="arrow" className="h-4 w-4" strokeWidth={2.5} />
    </button>
  );
}

function VerbrauchFrage({ wert, onFertig }: { wert: number | null; onFertig: (kwh: number) => void }) {
  const eigener = wert !== null && !PERSONEN.some((p) => p.wert === wert);
  const [einheit, setEinheit] = useState<'kWh' | '€'>('kWh');
  const [text, setText] = useState(eigener ? String(wert) : '');
  const [fehler, setFehler] = useState<string | null>(null);

  function pruefen() {
    const eingabe = Number(text);
    const kwhWert = einheit === 'kWh' ? eingabe : Math.round(eingabe / PV_ANNAHMEN.strompreis);
    if (kwhWert < 500 || kwhWert > 20000) {
      setFehler(
        einheit === 'kWh'
          ? 'Bitte geben Sie einen Wert zwischen 500 und 20.000 kWh ein.'
          : 'Bitte geben Sie Ihre Stromkosten für ein ganzes Jahr ein, zwischen 190 und 7.400 €.'
      );
      return;
    }
    onFertig(kwhWert);
  }

  return (
    <>
      <Auswahl optionen={PERSONEN} gewaehlt={wert} onWahl={onFertig} label="Stromverbrauch nach Personen im Haushalt" dreispaltig />
      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          pruefen();
        }}
        className="mt-6 border-t border-zinc-200 pt-6"
      >
        <div className="mb-4 flex gap-2" role="group" aria-label="Eigene Angabe in">
          {(['kWh', '€'] as const).map((e) => (
            <button
              key={e}
              type="button"
              aria-pressed={einheit === e}
              onClick={() => {
                setEinheit(e);
                setFehler(null);
              }}
              className={`min-h-11 rounded-lg border-2 px-4 text-base font-semibold transition-colors ${
                einheit === e ? 'border-brand bg-mint text-brand' : 'border-zinc-200 text-zinc-700 hover:border-brand/50'
              }`}
            >
              {e === 'kWh' ? 'in kWh' : 'in Euro'}
            </button>
          ))}
        </div>
        <Feld
          label={einheit === 'kWh' ? 'Oder Ihr eigener Wert' : 'Oder Ihre Stromkosten'}
          einheit={`${einheit} im Jahr`}
          wert={text}
          onWert={(t) => {
            setText(nurZiffern(t, 5));
            setFehler(null);
          }}
          hinweis={"Steht auf Ihrer letzten Stromrechnung. E\u2011Auto und Wärmepumpe bitte nicht mitzählen, danach fragen wir gleich."}
          fehler={fehler}
        />
        <WeiterKnopf />
      </form>
    </>
  );
}

function PlzFrage({ wert, onFertig }: { wert: string; onFertig: (plz: string) => void }) {
  const [plz, setPlz] = useState(wert);
  const [fehler, setFehler] = useState<string | null>(null);
  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        if (istPlz(plz)) onFertig(plz);
        else setFehler('Bitte geben Sie eine gültige Postleitzahl mit 5 Ziffern ein.');
      }}
    >
      <Feld
        label="Postleitzahl"
        wert={plz}
        platzhalter="z. B. 90402"
        autoComplete="postal-code"
        onWert={(t) => {
          setPlz(nurZiffern(t, 5));
          setFehler(null);
        }}
        hinweis="Nur für die Berechnung. Name oder Telefonnummer brauchen wir hier nicht."
        fehler={fehler}
      />
      <WeiterKnopf />
    </form>
  );
}

function FahrenFrage({
  km,
  ladetage,
  onFertig,
}: {
  km: number | null;
  ladetage: Ladetage | null;
  onFertig: (km: number, ladetage: Ladetage) => void;
}) {
  const vorgabe = KILOMETER.some((k) => k.wert === km);
  const [auswahl, setAuswahl] = useState<number | null>(vorgabe ? km : null);
  const [text, setText] = useState(km !== null && !vorgabe ? String(km) : '');
  const [tage, setTage] = useState<Ladetage | null>(ladetage);
  const [fehler, setFehler] = useState<string | null>(null);
  const kilometer = text ? Number(text) : auswahl;

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        if (kilometer === null) setFehler('Bitte wählen Sie Ihre Kilometer im Jahr aus oder tragen Sie sie ein.');
        else if (kilometer < 500 || kilometer > 60000) setFehler('Bitte geben Sie einen Wert zwischen 500 und 60.000 km ein.');
        else if (tage === null) setFehler('Bitte wählen Sie noch aus, wie oft Sie laden.');
        else onFertig(kilometer, tage);
      }}
    >
      <h3 className="mb-3 text-base font-semibold text-ink">Kilometer im Jahr</h3>
      <Auswahl
        optionen={KILOMETER}
        gewaehlt={text ? null : auswahl}
        label="Kilometer im Jahr"
        onWahl={(wert) => {
          setAuswahl(wert);
          setText('');
          setFehler(null);
        }}
      />
      <div className="mt-4">
        <Feld
          label="Oder Ihr eigener Wert"
          einheit="km im Jahr"
          wert={text}
          onWert={(t) => {
            setText(nurZiffern(t, 5));
            setFehler(null);
          }}
        />
      </div>
      <h3 className="mt-8 mb-3 text-base font-semibold text-ink">So oft laden Sie zu Hause</h3>
      <Auswahl
        optionen={LADETAGE}
        gewaehlt={tage}
        label="Ladetage pro Woche"
        onWahl={(wert) => {
          setTage(wert);
          setFehler(null);
        }}
      />
      {fehler && (
        <p role="alert" className="mt-4 text-sm text-red-700">
          {fehler}
        </p>
      )}
      <WeiterKnopf />
    </form>
  );
}

// ── Ergebnis ──────────────────────────────────────────────────────────────────

function PostenZeile({ titel, posten, preis }: { titel: string; posten: Posten; preis: string }) {
  const anteil = Math.round((posten.solarKwh / posten.verbrauchKwh) * 100);
  return (
    <li className="border-b border-zinc-200 py-4">
      <div className="flex items-baseline justify-between gap-4">
        <span className="text-base font-semibold text-ink">{titel}</span>
        <span className="shrink-0 text-lg font-bold tabular-nums text-brand">{euro(posten.ersparnis)}</span>
      </div>
      <svg className="mt-2 h-2.5 w-full" viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden="true">
        <rect width="100" height="10" className="fill-mint-strong" />
        <rect width={anteil} height="10" className="fill-brand" />
      </svg>
      <p className="mt-2 text-sm leading-snug text-zinc-600">
        {kwh(posten.solarKwh)} von {kwh(posten.verbrauchKwh)} kommen vom Dach ({anteil}&nbsp;%), gerechnet mit {preis} je&nbsp;kWh
      </p>
    </li>
  );
}

function Ergebnis({ antworten, onNeu }: { antworten: Antworten; onNeu: () => void }) {
  const [kwp, setKwp] = useState<number>(PV_ANNAHMEN.kwp);
  const [speicher, setSpeicher] = useState(antworten.speicher === true);
  const [preisText, setPreisText] = useState('37,3');
  const titel = useRef<HTMLHeadingElement>(null);
  useEffect(() => titel.current?.focus({ preventScroll: true }), []);

  const preisEingabe = Number(preisText.replace(',', '.'));
  const preisGueltig = preisEingabe >= 15 && preisEingabe <= 80;
  const strompreis = preisGueltig ? preisEingabe / 100 : PV_ANNAHMEN.strompreis;

  const dachart = antworten.dachart ?? 'normal';
  const richtung = antworten.richtung ?? 'sued';
  const ergebnis = useMemo(
    () =>
      berechnePv({
        plz: antworten.plz,
        haushaltKwh: antworten.verbrauch ?? 3300,
        dachart,
        richtung,
        eAuto:
          antworten.eAuto && antworten.km && antworten.ladetage
            ? { kmProJahr: antworten.km, ladetage: antworten.ladetage }
            : null,
        waermepumpe: antworten.waermepumpe === true,
        speicher,
        kwp,
        strompreis,
      }),
    [antworten, dachart, richtung, speicher, kwp, strompreis]
  );

  const posten = [ergebnis.haushalt, ergebnis.eAuto, ergebnis.waermepumpe].filter((p): p is Posten => p !== null);
  // Aus den gerundeten Zeilen, damit die Summe zur Liste passt
  const summe = posten.reduce((a, p) => a + aufZehn(p.ersparnis), 0);
  const cent = (preis: number) => `${(preis * 100).toLocaleString('de-DE', { maximumFractionDigits: 1 })} Cent`;
  const dachText = dachart === 'flachdach' ? 'Flachdach' : `Dach ${RICHTUNG_TEXT[richtung]}`;

  return (
    <div className="animate-fade-in-up">
      <h2 ref={titel} tabIndex={-1} className="text-2xl font-extrabold tracking-tight text-ink outline-none md:text-3xl">
        So viel Stromkosten könnten Sie im Jahr sparen
      </h2>
      <p className="mt-2 text-base text-zinc-600">
        Beispiel für eine Anlage mit {kwp}&nbsp;kWp{speicher ? ` und ${ergebnis.speicherKwh} kWh Speicher` : ' ohne Speicher'}, {dachText}
      </p>

      <div className="mt-6 mr-2 rounded-xl bg-brand p-6 text-white shadow-[6px_6px_0_var(--color-sun)]" aria-live="polite">
        <p className="text-base font-semibold text-mint">Zusammen</p>
        <p className="mt-1 text-4xl font-extrabold tracking-tight tabular-nums md:text-5xl">rund {zahl(summe)}&nbsp;€</p>
        <p className="mt-2 text-base text-mint">weniger Stromkosten im Jahr als ohne Solaranlage</p>
      </div>

      <h3 className="mt-8 text-lg font-bold text-ink">So setzt sich die Ersparnis zusammen</h3>
      <ul>
        <PostenZeile titel="Strom im Haushalt" posten={ergebnis.haushalt} preis={cent(strompreis)} />
        {ergebnis.eAuto && <PostenZeile titel="Strom für das E-Auto" posten={ergebnis.eAuto} preis={cent(strompreis)} />}
        {ergebnis.waermepumpe && (
          <PostenZeile
            titel="Strom für die Wärmepumpe"
            posten={ergebnis.waermepumpe}
            preis={cent(Math.min(strompreis, PV_ANNAHMEN.strompreisWaermepumpe))}
          />
        )}
      </ul>

      <div className="mt-6 rounded-xl bg-mint p-5">
        <h3 className="text-base font-bold text-ink">Dazu kommt Geld für Strom, den Sie abgeben</h3>
        <p className="mt-1 text-base leading-relaxed text-zinc-700">
          Etwa {kwh(ergebnis.einspeisungKwh)} brauchen Sie nicht selbst. Dafür sind 7&nbsp;Cent je kWh vorgesehen, das wären rund{' '}
          <strong className="font-semibold text-ink">{euro(ergebnis.verguetung)} im Jahr</strong>. Die Zustimmung der EU dazu steht noch aus.
        </p>
      </div>

      <dl className="mt-6 grid grid-cols-2 gap-3">
        <div className="rounded-xl border border-zinc-200 p-4">
          <dt className="text-sm text-zinc-600">Strom vom Dach im Jahr</dt>
          <dd className="mt-1 text-lg font-bold tabular-nums text-ink">{kwh(ergebnis.ertragKwh)}</dd>
        </div>
        <div className="rounded-xl border border-zinc-200 p-4">
          <dt className="text-sm text-zinc-600">Anteil an Ihrem Verbrauch</dt>
          <dd className="mt-1 text-lg font-bold tabular-nums text-ink">
            {Math.round((ergebnis.solarKwh / ergebnis.verbrauchKwh) * 100)}&nbsp;%
          </dd>
        </div>
      </dl>

      {richtung === 'nord' && dachart !== 'flachdach' && (
        <p className="mt-6 rounded-xl border-l-[6px] border-sun bg-white p-4 text-base leading-relaxed text-zinc-700 ring-1 ring-zinc-200">
          Auf einer Nordseite entsteht deutlich weniger Strom. Oft lohnt sich der Blick auf eine andere Dachseite, die Garage oder den Carport.
        </p>
      )}

      <h3 className="mt-10 text-lg font-bold text-ink">Was wäre, wenn?</h3>
      <div className="mt-4 space-y-5">
        <div>
          <p className="mb-2 text-base text-zinc-700">Größe der Anlage in kWp</p>
          <div className="grid grid-cols-5 gap-2" role="group" aria-label="Größe der Anlage in kWp">
            {ANLAGEN.map((groesse) => (
              <button
                key={groesse}
                type="button"
                aria-pressed={kwp === groesse}
                onClick={() => setKwp(groesse)}
                className={`min-h-12 rounded-lg border-2 text-base font-semibold tabular-nums transition-colors ${
                  kwp === groesse ? 'border-brand bg-mint text-brand' : 'border-zinc-200 text-zinc-700 hover:border-brand/50'
                }`}
              >
                {groesse}
              </button>
            ))}
          </div>
          <p className="mt-2 text-sm text-zinc-600">
            kWp steht für die Leistung der Module. {kwp}&nbsp;kWp sind etwa {Math.round(kwp / 0.44)} Module und brauchen rund {Math.round(kwp * 5)}&nbsp;m² Dachfläche.
          </p>
        </div>
        <div>
          <p className="mb-2 text-base text-zinc-700">Stromspeicher</p>
          <div className="grid grid-cols-2 gap-2" role="group" aria-label="Stromspeicher">
            {[true, false].map((mit) => (
              <button
                key={String(mit)}
                type="button"
                aria-pressed={speicher === mit}
                onClick={() => setSpeicher(mit)}
                className={`min-h-12 rounded-lg border-2 text-base font-semibold transition-colors ${
                  speicher === mit ? 'border-brand bg-mint text-brand' : 'border-zinc-200 text-zinc-700 hover:border-brand/50'
                }`}
              >
                {mit ? 'mit Speicher' : 'ohne Speicher'}
              </button>
            ))}
          </div>
        </div>
        <Feld
          label="Ihr Strompreis"
          einheit="Cent je kWh"
          wert={preisText}
          onWert={(t) => setPreisText(t.replace(/[^\d.,]/g, '').slice(0, 5))}
          hinweis="37,3 Cent sind der Durchschnitt für Haushalte im Jahr 2026."
          fehler={preisGueltig ? null : 'Bitte geben Sie einen Preis zwischen 15 und 80 Cent ein. Bis dahin rechnen wir mit 37,3 Cent.'}
        />
      </div>

      <div className="mt-10 flex flex-col gap-4 sm:flex-row">
        <a
          href={ANFRAGE_HREFS.photovoltaik}
          data-cta-quelle="rechner-pv"
          className="btn-primary mr-1 flex-1"
          onClick={() => merkePlzAusRechner(antworten.plz)}
        >
          Angebot für mein Dach anfragen
          <Icon name="arrow" className="h-4 w-4" strokeWidth={2.5} />
        </a>
        <button
          type="button"
          onClick={onNeu}
          className="rounded-lg border-2 border-brand bg-white px-6 py-3 text-base font-semibold text-brand transition-colors hover:bg-mint"
        >
          Neu berechnen
        </button>
      </div>

      <Rechenweg ertragJeKwp={ergebnis.ertragJeKwp} />
    </div>
  );
}

function QuellenLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a className="underline" target="_blank" rel="noopener" href={href}>
      {children}
    </a>
  );
}

function Rechenweg({ ertragJeKwp }: { ertragJeKwp: number }) {
  return (
    <>
      <p className="mt-8 text-sm leading-relaxed text-zinc-600">
        Das Ergebnis ist ein Richtwert und keine Zusage. Nicht abgezogen sind die Kosten der Anlage und etwa {PV_ANNAHMEN.laufendeKosten}&nbsp;€
        im Jahr für Wartung, Versicherung und Zähler. Was eine Anlage kostet, steht unter{' '}
        <a href="/photovoltaik/kosten" className="font-semibold text-brand underline">
          Kosten &amp; Preise
        </a>
        .
      </p>
      <details className="group mt-4 rounded-xl border border-zinc-200 p-4">
        <summary className="cursor-pointer text-base font-semibold text-ink">So rechnen wir</summary>
        <div className="mt-4 space-y-3 text-sm leading-relaxed text-zinc-700">
          <p>
            <strong className="font-semibold text-ink">Strom vom Dach:</strong> Ein gutes Süddach liefert in Deutschland im Schnitt{' '}
            {zahl(PV_ANNAHMEN.ertragJeKwp)}&nbsp;kWh je kWp im Jahr (<QuellenLink href={Q.vzRechner}>Verbraucherzentrale</QuellenLink>). Das passen wir
            an Ihr Bundesland an (<QuellenLink href={Q.co2Ertrag}>co2online</QuellenLink>) und an Neigung und Himmelsrichtung. Dafür nehmen wir
            gerundete Mittelwerte aus vier Quellen (<QuellenLink href={Q.vzRatgeberPv}>Verbraucherzentrale</QuellenLink>,{' '}
            <QuellenLink href={Q.isePv}>Fraunhofer ISE</QuellenLink>, <QuellenLink href={Q.adacAusrichtung}>ADAC</QuellenLink>,{' '}
            <QuellenLink href={Q.leitfadenPv}>Leitfaden Photovoltaik</QuellenLink>). Bei Ihnen sind das rund {zahl(aufZehn(ertragJeKwp))}&nbsp;kWh je kWp,
            ohne Schatten.
          </p>
          <p>
            <strong className="font-semibold text-ink">Was Sie davon selbst nutzen:</strong> Wir gehen ein ganzes Jahr Stunde für Stunde durch und
            vergleichen, wann die Sonne scheint und wann Strom gebraucht wird. Abgeglichen haben wir das mit Messungen der HTW Berlin
            (<QuellenLink href={Q.htwSpeicher}>110 Haushalte mit Speicher</QuellenLink>, <QuellenLink href={Q.htwEAuto}>730 mit E-Auto</QuellenLink>).
            Der Speicher hat etwa 1&nbsp;kWh je kWp, bei wenig Verbrauch weniger (<QuellenLink href={Q.adacPvGroesse}>ADAC</QuellenLink>).
          </p>
          <p>
            <strong className="font-semibold text-ink">Verbrauch:</strong> Haushalt nach Personen (
            <QuellenLink href={Q.adacRechner}>ADAC</QuellenLink>). E-Auto mit {PV_ANNAHMEN.eAutoKwhJe100Km}&nbsp;kWh auf 100&nbsp;km, die Mitte
            zwischen Kleinwagen und Mittelklasse (<QuellenLink href={Q.adacRechner}>ADAC</QuellenLink>), komplett zu Hause geladen.
            Wärmepumpe pauschal mit {zahl(PV_ANNAHMEN.waermepumpeKwh)}&nbsp;kWh.
          </p>
          <p>
            <strong className="font-semibold text-ink">Preise:</strong> Haushaltsstrom {`${(PV_ANNAHMEN.strompreis * 100).toLocaleString('de-DE')}`}&nbsp;Cent
            (<QuellenLink href={Q.bdewStrom}>BDEW</QuellenLink>). Strom für die Wärmepumpe {PV_ANNAHMEN.strompreisWaermepumpe * 100}&nbsp;Cent, weil dafür oft ein
            günstigerer Tarif gilt. Vergütung 7&nbsp;Cent für Anlagen bis 20&nbsp;kWp mit Start 2027
            (<QuellenLink href={Q.vzEeg}>Verbraucherzentrale</QuellenLink>).
          </p>
          <p>Stand: {PV_STAND}</p>
        </div>
      </details>
    </>
  );
}

// ── Ablauf ────────────────────────────────────────────────────────────────────

export default function PvErtragsrechner() {
  const [antworten, setAntworten] = useState<Antworten>(LEER);
  const [index, setIndex] = useState(0);
  const [fertig, setFertig] = useState(false);
  const oben = useRef<HTMLDivElement>(null);
  const frage = useRef<HTMLHeadingElement>(null);
  const ersterAufruf = useRef(true);
  const gestartet = useRef(false);

  const schritte: Schritt[] = [
    'verbrauch',
    'dach',
    ...(antworten.dachart === 'flachdach' ? [] : (['richtung'] as const)),
    'plz',
    'eauto',
    ...(antworten.eAuto ? (['fahren'] as const) : []),
    'waermepumpe',
    'speicher',
  ];
  const schritt = schritte[index];

  // Nach jedem Schritt zum Anfang der Karte und den Fokus auf die neue Frage
  useEffect(() => {
    if (ersterAufruf.current) {
      ersterAufruf.current = false;
      return;
    }
    frage.current?.focus({ preventScroll: true });
    const abstand = oben.current?.getBoundingClientRect().top ?? 0;
    // Am Handy rückt die Karte nach oben, damit die Bilder ganz zu sehen sind
    const zuTief = window.innerWidth < 1024 && abstand > 140;
    if (abstand < 80 || zuTief) oben.current?.scrollIntoView({ block: 'start', behavior: 'instant' });
  }, [index, fertig]);

  function antwort(neu: Partial<Antworten>) {
    if (!gestartet.current) {
      gestartet.current = true;
      pushDataLayer(DL_EVENTS.RECHNER_START, { rechner_typ: 'pv' });
    }
    setAntworten((alt) => ({ ...alt, ...neu }));
    if (schritt === 'speicher') {
      pushDataLayer(DL_EVENTS.RECHNER_COMPLETE, { rechner_typ: 'pv' });
      setFertig(true);
    } else {
      setIndex((i) => i + 1);
    }
  }


  if (fertig) {
    return (
      <div ref={oben} className="scroll-mt-24 md:scroll-mt-28">
        <Ergebnis
          antworten={antworten}
          onNeu={() => {
            setAntworten(LEER);
            setIndex(0);
            setFertig(false);
          }}
        />
      </div>
    );
  }

  const { frage: fragetext, warum } = FRAGEN[schritt];

  return (
    <div ref={oben} className="scroll-mt-24 md:scroll-mt-28">
      <div className="mb-3 flex min-h-11 items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => setIndex((i) => i - 1)}
          disabled={index === 0}
          className="-ml-2 flex disabled:invisible min-h-11 items-center gap-1.5 rounded-lg px-2 text-base font-medium text-zinc-600 transition-colors hover:text-brand"
        >
          <Icon name="arrow" className="h-4 w-4 rotate-180" strokeWidth={2.5} />
          Zurück
        </button>
        <span className="text-sm tabular-nums text-zinc-600">
          Frage {index + 1} von {schritte.length}
        </span>
      </div>
      <svg className="mb-8 h-2 w-full overflow-hidden rounded-full" viewBox="0 0 100 8" preserveAspectRatio="none" aria-hidden="true">
        <rect width="100" height="8" className="fill-mint-strong" />
        <rect width={((index + 1) / schritte.length) * 100} height="8" className="fill-brand" />
      </svg>

      {index === 0 && (
        <p className="mb-8 rounded-xl bg-mint p-4 text-base leading-relaxed text-zinc-700">
          <strong className="font-semibold text-ink">Kurz vorab:</strong> Wie viel Strom ein Dach liefert, ist je nach Region und Haus
          verschieden. Deshalb stellen wir ein paar Fragen und sagen jedes Mal dazu, wofür wir die Antwort brauchen. Am Ende steht ein
          Richtwert für Ihr Haus.
        </p>
      )}

      <div key={schritt}>
        <h2 ref={frage} tabIndex={-1} className="text-2xl font-extrabold tracking-tight text-ink outline-none md:text-3xl">
          {fragetext}
        </h2>
        <p className="mt-2 mb-6 max-w-[56ch] text-base leading-relaxed text-zinc-600">{warum}</p>

        {schritt === 'verbrauch' && (
          <VerbrauchFrage wert={antworten.verbrauch} onFertig={(verbrauch) => antwort({ verbrauch })} />
        )}
        {schritt === 'dach' && (
          <Auswahl optionen={DACHARTEN} gewaehlt={antworten.dachart} onWahl={(dachart) => antwort({ dachart })} label={fragetext} />
        )}
        {schritt === 'richtung' && (
          <Auswahl optionen={RICHTUNGEN} gewaehlt={antworten.richtung} onWahl={(richtung) => antwort({ richtung })} label={fragetext} gross />
        )}
        {schritt === 'plz' && <PlzFrage wert={antworten.plz} onFertig={(plz) => antwort({ plz })} />}
        {schritt === 'eauto' && (
          <Auswahl
            optionen={[
              { wert: true, titel: 'Ja', info: 'vorhanden oder geplant' },
              { wert: false, titel: 'Nein', info: 'kein E-Auto' },
            ]}
            gewaehlt={antworten.eAuto}
            onWahl={(eAuto) => antwort({ eAuto })}
            label={fragetext}
          />
        )}
        {schritt === 'fahren' && (
          <FahrenFrage km={antworten.km} ladetage={antworten.ladetage} onFertig={(km, ladetage) => antwort({ km, ladetage })} />
        )}
        {schritt === 'waermepumpe' && (
          <Auswahl
            optionen={[
              { wert: true, titel: 'Ja', info: 'vorhanden oder geplant' },
              { wert: false, titel: 'Nein', info: 'andere Heizung' },
            ]}
            gewaehlt={antworten.waermepumpe}
            onWahl={(waermepumpe) => antwort({ waermepumpe })}
            label={fragetext}
          />
        )}
        {schritt === 'speicher' && (
          <Auswahl
            optionen={[
              { wert: true, titel: 'Mit Speicher', info: 'mehr eigener Strom, auch abends' },
              { wert: false, titel: 'Ohne Speicher', info: 'günstiger in der Anschaffung' },
            ]}
            gewaehlt={antworten.speicher}
            onWahl={(speicher) => antwort({ speicher })}
            label={fragetext}
          />
        )}
      </div>
    </div>
  );
}
