import { useId, useRef, useState } from 'react';
import Icon from './Icon';
import { ANFRAGE_HREFS } from '../../lib/constants';
import { DL_EVENTS, pushDataLayer, type AnfrageKategorie } from '../../lib/analytics';
import { CATEGORY_ICONS } from '../../lib/icons';
import { PLZ_PREFILL_KEY } from '../../lib/plz-prefill';

/**
 * Schnellanfrage: Kategorie + PLZ → passendes Anfrageformular.
 *
 * PLZ ist Pflicht (Spezifikation Handy-Funktionen): Fehlerhinweis erst nach
 * Verlassen des Felds, bei gültiger PLZ ein grünes Häkchen, beim Absenden
 * ohne gültige PLZ springt der Fokus ins Feld.
 *
 * Sendet selbst KEINE Daten. Die PLZ wird nur in sessionStorage abgelegt,
 * damit das Formular sie vorbelegen kann (nicht in URL oder dataLayer,
 * siehe Hinweis in src/lib/analytics.ts). Einwilligungen holt erst das
 * Formular ein.
 *
 * Varianten (Design v12):
 * - `hero`: weiße Karte, nummerierte Schritte, Kacheln mit Icon oben
 * - `solar`: wie `hero`, aber fest auf eine Kategorie (Landingpages, Standard Photovoltaik)
 * - `schmal`: nur PLZ und Button in einer Zeile, fest auf eine Kategorie (Ratgeberseiten)
 * - `band`: auf Grün, Kacheln quer mit Radio-Punkt, oranger Absende-Button
 * - `card`: kompakte Karte mit Themen-Auswahlliste
 */


type Variant = 'hero' | 'solar' | 'schmal' | 'band' | 'card';

interface Props {
  variant?: Variant;
  /** Wert für `quelle` im dataLayer-Event kategorie_gewaehlt */
  quelle: string;
  /** Eigener Text für den Absende-Button, sonst gilt SUBMIT_LABEL */
  buttonText?: string;
  /** Feste Kategorie der Varianten `solar` und `schmal` */
  bereich?: AnfrageKategorie;
}

interface Option {
  id: AnfrageKategorie;
  label: string;
  heroLabel: string;
  href: string;
}

const OPTIONS: Option[] = [
  { id: 'photovoltaik', label: 'Photovoltaik', heroLabel: 'Solar\u00ADanlage', href: ANFRAGE_HREFS.photovoltaik },
  { id: 'waermepumpe', label: 'Wärmepumpe', heroLabel: 'Wärme\u00ADpumpe', href: ANFRAGE_HREFS.waermepumpe },
  { id: 'energieberatung', label: 'Energieberatung', heroLabel: 'Energie\u00ADberatung', href: ANFRAGE_HREFS.energieberatung },
];

const PLZ_PATTERN = /^\d{5}$/;
const PLZ_ERROR = 'Bitte 5-stellige PLZ eingeben.';

const SUBMIT_LABEL: Record<Variant, string> = {
  hero: 'Kostenlos Angebote anfordern',
  solar: 'Kosten für mein Dach erfahren',
  schmal: 'Fachbetrieb fragen',
  band: 'Anfrage stellen',
  card: 'Anfrage stellen',
};

function StepBadge({ n }: { n: number }) {
  return (
    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand text-xs font-bold text-white" aria-hidden="true">
      {n}
    </span>
  );
}

export default function QuickRequest({ variant = 'hero', quelle, buttonText, bereich = 'photovoltaik' }: Props) {
  const uid = useId();
  const [kategorie, setKategorie] = useState<AnfrageKategorie | ''>(variant === 'card' ? '' : bereich);
  const [plz, setPlz] = useState('');
  const [topicError, setTopicError] = useState<string | null>(null);
  const [plzError, setPlzError] = useState<string | null>(null);
  const plzRef = useRef<HTMLInputElement>(null);
  const plzValid = PLZ_PATTERN.test(plz);

  const onSubmit = (e: { preventDefault: () => void }) => {
    e.preventDefault();
    const option = OPTIONS.find((o) => o.id === kategorie);
    if (!option) {
      setTopicError('Bitte wählen Sie ein Thema aus.');
      return;
    }
    setTopicError(null);
    if (!plzValid) {
      setPlzError(PLZ_ERROR);
      plzRef.current?.focus();
      return;
    }
    setPlzError(null);
    pushDataLayer(DL_EVENTS.KATEGORIE_GEWAEHLT, { kategorie: option.id, quelle });
    try {
      window.sessionStorage.setItem(PLZ_PREFILL_KEY, plz);
    } catch {
      // sessionStorage gesperrt (privater Modus) — PLZ wird dann im Formular erfragt.
    }
    window.location.href = option.href;
  };

  const plzInputProps = {
    ref: plzRef,
    id: `${uid}-plz`,
    // Bewusst ohne `name`: wird das Formular abgeschickt, bevor React geladen ist,
    // darf die PLZ nicht als Parameter in der URL landen.
    type: 'text',
    inputMode: 'numeric' as const,
    autoComplete: 'postal-code',
    maxLength: 5,
    required: true,
    value: plz,
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
      const next = e.target.value.replace(/\D/g, '').slice(0, 5);
      setPlz(next);
      // Fehler verschwindet, sobald die Eingabe stimmt — neu angezeigt wird er erst beim Verlassen.
      if (plzError && PLZ_PATTERN.test(next)) setPlzError(null);
    },
    onBlur: () => setPlzError(plz && !PLZ_PATTERN.test(plz) ? PLZ_ERROR : null),
    'aria-invalid': plzError ? true : undefined,
    'aria-describedby': plzError ? `${uid}-plz-error` : undefined,
  };

  /** Grünes Häkchen rechts im Feld, sobald die PLZ gültig ist */
  const plzCheck = plzValid && (
    <span className="pointer-events-none absolute right-3 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full bg-signal text-white">
      <Icon name="check" className="h-4 w-4" strokeWidth={3} />
      <span className="sr-only">PLZ gültig</span>
    </span>
  );

  const errorTone = variant === 'band' ? 'text-white' : 'text-red-600';
  const errorNode = (topicError || plzError) && (
    <p
      id={plzError ? `${uid}-plz-error` : `${uid}-error`}
      role="alert"
      className={`mt-3 text-sm font-medium ${errorTone}`}
    >
      {topicError ?? plzError}
    </p>
  );

  // ── Hero ──────────────────────────────────────────────────────────────────
  if (variant === 'hero' || variant === 'solar') {
    const solar = variant === 'solar';
    return (
      <form action={solar ? ANFRAGE_HREFS[bereich] : '/anfrage'} method="get" onSubmit={onSubmit} noValidate className="card-offset-lg p-4 shadow-[8px_8px_0_var(--color-sun)]! sm:p-6 md:shadow-[14px_14px_0_var(--color-sun)]! lg:p-7" aria-label="Schnellanfrage">
        {!solar && (
          <fieldset>
            <legend className="mb-3 flex items-center gap-2.5 text-base font-semibold text-ink">
              <StepBadge n={1} /> Was suchen Sie?
            </legend>
            <div className="grid grid-cols-3 gap-2 sm:gap-3">
              {OPTIONS.map((o) => {
                const checked = kategorie === o.id;
                return (
                  <label
                    key={o.id}
                    className={`flex min-w-0 cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border-[1.5px] px-1 py-3.5 text-center transition-colors duration-150 ease-snappy sm:px-3 sm:py-4 ${
                      checked ? 'border-brand bg-mint text-brand' : 'border-zinc-200 bg-white text-ink hover:border-brand/60'
                    } has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-sun`}
                  >
                    <input
                      type="radio"
                      name={`${uid}-kategorie`}
                      value={o.id}
                      checked={checked}
                      onChange={() => setKategorie(o.id)}
                      className="sr-only"
                    />
                    <Icon name={CATEGORY_ICONS[o.id]} className="h-7 w-7 shrink-0 text-brand" />
                    <span className="max-w-full text-sm font-bold leading-tight sm:text-[1.05rem]">
                      {o.heroLabel}
                    </span>
                  </label>
                );
              })}
            </div>
          </fieldset>
        )}

        <div className={solar ? undefined : 'mt-6'}>
          <label htmlFor={`${uid}-plz`} className="mb-3 flex items-center gap-2.5 text-base font-semibold text-ink">
            {!solar && <StepBadge n={2} />} Wo steht Ihr Haus?
          </label>
          <div className={`grid grid-cols-1 gap-3 sm:gap-4 ${solar ? 'sm:grid-cols-[9.5rem_1fr]' : 'sm:grid-cols-[1fr_2fr]'}`}>
            <div className="relative">
              <input
                {...plzInputProps}
                placeholder="PLZ"
                className={`h-14 w-full rounded-xl border-[1.5px] px-4 pr-11 text-lg text-ink placeholder:text-zinc-400 focus:outline-none focus:ring-3 ${
                  plzError ? 'border-red-500 focus:ring-red-500/15' : 'border-zinc-200 focus:border-brand focus:ring-brand/15'
                }`}
              />
              {plzCheck}
            </div>
            <button type="submit" className="btn-primary h-14 px-4! text-base shadow-[5px_5px_0_var(--color-signal)]! hover:shadow-[6px_6px_0_var(--color-signal)]! sm:text-lg">
              {buttonText ?? SUBMIT_LABEL[variant]}
              <Icon name="arrow" className={solar ? 'hidden h-5 w-5 sm:block' : 'h-5 w-5'} strokeWidth={2.5} />
            </button>
          </div>
          {errorNode}
        </div>

        <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-1.5 text-[0.95rem] text-zinc-700" aria-label="Vorteile">
          {['Kostenlos', 'Unverbindlich', 'Dauert ca. 3 Minuten'].map((t) => (
            <li key={t} className="flex items-center gap-1.5">
              <Icon name="check" className="h-4 w-4 text-brand" strokeWidth={3} />
              {t}
            </li>
          ))}
        </ul>
        <p className="mt-2 text-sm text-zinc-500">
          Wir vermitteln Ihre Anfrage an Partnerbetriebe. Mehr dazu im{' '}
          <a href="/datenschutz" className="underline underline-offset-2 hover:text-brand">Datenschutz</a>.
        </p>
      </form>
    );
  }

  // ── Schmal ────────────────────────────────────────────────────────────────
  if (variant === 'schmal') {
    return (
      <form action={ANFRAGE_HREFS[bereich]} method="get" onSubmit={onSubmit} noValidate aria-label={buttonText ?? SUBMIT_LABEL.schmal}>
        <div className="grid grid-cols-[7.5rem_minmax(0,1fr)] gap-3">
          <div className="relative">
            <label htmlFor={`${uid}-plz`} className="sr-only">Ihre Postleitzahl</label>
            <input
              {...plzInputProps}
              placeholder="Ihre PLZ"
              className={`h-13 w-full rounded-xl border-[1.5px] bg-white px-3.5 text-base text-ink placeholder:text-zinc-500 focus:outline-none focus:ring-3 ${plzValid ? 'pr-11' : ''} ${
                plzError ? 'border-red-500 focus:ring-red-500/15' : 'border-zinc-300 focus:border-brand focus:ring-brand/15'
              }`}
            />
            {plzCheck}
          </div>
          <button type="submit" className="btn-primary h-13 px-3! py-0! text-base">
            {buttonText ?? SUBMIT_LABEL.schmal}
          </button>
        </div>
        {errorNode}
        <p className="mt-4 text-sm text-zinc-600">
          Wir vermitteln Ihre Anfrage an Partnerbetriebe. Mehr dazu im{' '}
          <a href="/datenschutz" className="underline underline-offset-2 hover:text-brand">Datenschutz</a>.
        </p>
      </form>
    );
  }

  // ── Band (auf grüner Fläche) ──────────────────────────────────────────────
  if (variant === 'band') {
    return (
      <form action="/anfrage" method="get" onSubmit={onSubmit} noValidate aria-label="Direkt anfragen">
        <fieldset>
          <legend className="sr-only">Thema wählen</legend>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3 md:gap-6">
            {OPTIONS.map((o) => {
              const checked = kategorie === o.id;
              return (
                <label
                  key={o.id}
                  className={`flex cursor-pointer items-center gap-4 rounded-2xl border-[3px] bg-white px-4 py-4 transition-[border-color,box-shadow] duration-150 ease-snappy md:py-5 ${
                    checked
                      ? 'border-sun shadow-[6px_6px_0_var(--color-sun)]'
                      : 'border-white shadow-[6px_6px_0_var(--color-sun)] hover:border-sun/50'
                  } has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-white`}
                >
                  <input
                    type="radio"
                    name={`${uid}-kategorie`}
                    value={o.id}
                    checked={checked}
                    onChange={() => setKategorie(o.id)}
                    className="sr-only"
                  />
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-mint text-brand">
                    <Icon name={CATEGORY_ICONS[o.id]} className="h-7 w-7" />
                  </span>
                  <span className="flex-1 text-lg font-bold text-ink">{o.label}</span>
                  <span
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 ${checked ? 'border-sun' : 'border-zinc-300'}`}
                    aria-hidden="true"
                  >
                    {checked && <span className="h-3 w-3 rounded-full bg-sun" />}
                  </span>
                </label>
              );
            })}
          </div>
        </fieldset>

        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-[1fr_auto] md:gap-6">
          <label htmlFor={`${uid}-plz`} className={`field-box relative pr-12 shadow-[6px_6px_0_var(--color-sun)]! ${plzError ? 'border-red-500!' : ''}`}>
            <span className="block text-xs font-medium text-zinc-500">Wo?</span>
            <input
              {...plzInputProps}
              placeholder="Ihre PLZ"
              className="w-full bg-transparent text-lg text-ink placeholder:text-zinc-500 focus:outline-none"
            />
            {plzCheck}
          </label>
          <button type="submit" className="btn-band md:min-w-[17rem]">
            {SUBMIT_LABEL.band}
            <Icon name="arrow" className="h-6 w-6" strokeWidth={2.5} />
          </button>
        </div>
        {errorNode}
        <p className="mt-5 text-sm text-white">
          Hier wird noch nichts gesendet. Erst im nächsten Schritt geben Sie Ihre Daten ein und entscheiden selbst über die Weitergabe an Partner. Details in der{' '}
          <a href="/datenschutz" className="underline underline-offset-2 hover:text-white">Datenschutzerklärung</a>.
        </p>
      </form>
    );
  }

  // ── Card ──────────────────────────────────────────────────────────────────
  return (
    <form action="/anfrage" method="get" onSubmit={onSubmit} noValidate aria-label="Ihre Anfrage" className="space-y-4">
      <label htmlFor={`${uid}-thema`} className="field-box">
        <span className="block text-xs font-medium text-zinc-500">Was interessiert Sie?</span>
        <select
          id={`${uid}-thema`}
          value={kategorie}
          onChange={(e) => setKategorie(e.target.value as AnfrageKategorie | '')}
          aria-invalid={topicError ? true : undefined}
          className="w-full cursor-pointer appearance-none bg-transparent text-lg text-ink focus:outline-none"
        >
          <option value="">Thema auswählen ▾</option>
          {OPTIONS.map((o) => (
            <option key={o.id} value={o.id}>{o.label}</option>
          ))}
        </select>
      </label>
      <label htmlFor={`${uid}-plz`} className={`field-box relative pr-12 ${plzError ? 'border-red-500!' : ''}`}>
        <span className="block text-xs font-medium text-zinc-500">Wo?</span>
        <input
          {...plzInputProps}
          placeholder="Ihre PLZ"
          className="w-full bg-transparent text-lg text-ink placeholder:text-zinc-500 focus:outline-none"
        />
        {plzCheck}
      </label>
      <button type="submit" className="btn-sun w-full">
        {SUBMIT_LABEL.card}
        <Icon name="arrow" className="h-6 w-6" strokeWidth={2.5} />
      </button>
      {errorNode}
    </form>
  );
}
