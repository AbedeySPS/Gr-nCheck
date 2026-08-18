import { useState, useEffect, useRef } from 'react';
import {
  trackAnfrageStart,
  trackAnfrageStep,
  trackAnfrageSubmit,
  getConsentPrefs,
} from '../../lib/analytics';
import { getAttribution } from '../../lib/attribution';
import { LEAD_WERTE } from '../../lib/constants';
import solarIcon from '../../assets/icon-solar-2-emerald.webp?url';
import heatPumpIcon from '../../assets/icon-heatpump-2-emerald.webp?url';
import energyIcon from '../../assets/icon-energy-3-emerald.webp?url';

// ── Types ─────────────────────────────────────────────────────────────────────

type Screen = 'category' | 'form' | 'success';

interface FormData {
  roofType: string | null;
  roofMaterial: string | null;
  roofDirection: string | null;
  roofArea: string | null;
  annualConsumption: string | null;
  storage: string | null;
  electricCar: string | null;
  installationTime: string | null;
  ownHome: string | null;
  plz: string;
  salutation: string | null;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  street: string;
  city: string;
  privacyAccepted: boolean;
}

interface StepOption {
  value: string;
  label: string;
}

interface StepMeta {
  field: keyof FormData;
  label: string;
  question: string;
  options: StepOption[];
  columns: 1 | 2;
}

// ── Step Data ─────────────────────────────────────────────────────────────────

const OPTION_STEPS: StepMeta[] = [
  {
    field: 'roofType',
    label: 'Dachtyp',
    question: 'Welche Dachart haben Sie?',
    options: [
      { value: 'satteldach', label: 'Satteldach' },
      { value: 'flachdach', label: 'Flachdach' },
      { value: 'pultdach', label: 'Pultdach' },
      { value: 'walmdach', label: 'Walmdach' },
      { value: 'sonstiges', label: 'Sonstiges' },
    ],
    columns: 2,
  },
  {
    field: 'roofMaterial',
    label: 'Dacheindeckung',
    question: 'Womit ist Ihr Dach gedeckt?',
    options: [
      { value: 'ziegel', label: 'Ziegel' },
      { value: 'bitumen', label: 'Bitumen' },
      { value: 'blech', label: 'Blech / Metall' },
      { value: 'asbest', label: 'Asbest / Faserzement' },
      { value: 'sonstiges', label: 'Sonstiges' },
    ],
    columns: 2,
  },
  {
    field: 'roofDirection',
    label: 'Ausrichtung',
    question: 'In welche Richtung zeigt Ihr Dach?',
    options: [
      { value: 'sued', label: 'Süd' },
      { value: 'ost-west', label: 'Ost / West' },
      { value: 'nord', label: 'Nord' },
      { value: 'unbekannt', label: 'Unbekannt' },
    ],
    columns: 2,
  },
  {
    field: 'roofArea',
    label: 'Dachfläche',
    question: 'Wie groß ist die verfügbare Dachfläche?',
    options: [
      { value: 'unter-30', label: 'Unter 30 m²' },
      { value: '30-60', label: '30 – 60 m²' },
      { value: 'ueber-60', label: 'Über 60 m²' },
      { value: 'unsicher', label: 'Bin unsicher' },
    ],
    columns: 2,
  },
  {
    field: 'annualConsumption',
    label: 'Jahresverbrauch',
    question: 'Wie hoch ist Ihr jährlicher Stromverbrauch?',
    options: [
      { value: 'unter-3000', label: 'Unter 3.000 kWh' },
      { value: '3000-5000', label: '3.000 – 5.000 kWh' },
      { value: '5000-8000', label: '5.000 – 8.000 kWh' },
      { value: 'ueber-8000', label: 'Über 8.000 kWh' },
    ],
    columns: 2,
  },
  {
    field: 'storage',
    label: 'Batteriespeicher',
    question: 'Möchten Sie einen Stromspeicher?',
    options: [
      { value: 'ja', label: 'Ja, mit Speicher' },
      { value: 'nein', label: 'Nein, ohne Speicher' },
      { value: 'beratung', label: 'Beratung gewünscht' },
    ],
    columns: 1,
  },
  {
    field: 'electricCar',
    label: 'Elektroauto',
    question: 'Besitzen Sie ein Elektroauto?',
    options: [
      { value: 'ja', label: 'Ja, vorhanden' },
      { value: 'nein', label: 'Nein' },
      { value: 'geplant', label: 'Geplant' },
    ],
    columns: 1,
  },
  {
    field: 'installationTime',
    label: 'Zeitplan',
    question: 'Wann soll die Anlage installiert werden?',
    options: [
      { value: 'sofort', label: 'So bald wie möglich' },
      { value: '3-6-monate', label: 'In 3 – 6 Monaten' },
      { value: '6-12-monate', label: 'In 6 – 12 Monaten' },
      { value: 'nur-info', label: 'Nur Informationen' },
    ],
    columns: 2,
  },
  {
    field: 'ownHome',
    label: 'Eigentum',
    question: 'Ist es Ihr Eigenheim?',
    options: [
      { value: 'ja', label: 'Ja, Eigentümer' },
      { value: 'nein', label: 'Nein, Mieter' },
    ],
    columns: 2,
  },
];

const initialFormData: FormData = {
  roofType: null,
  roofMaterial: null,
  roofDirection: null,
  roofArea: null,
  annualConsumption: null,
  storage: null,
  electricCar: null,
  installationTime: null,
  ownHome: null,
  plz: '',
  salutation: null,
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  street: '',
  city: '',
  privacyAccepted: false,
};

// ── Validation ────────────────────────────────────────────────────────────────

function validateStep(
  step: number,
  data: FormData
): Partial<Record<keyof FormData, string>> {
  const errs: Partial<Record<keyof FormData, string>> = {};

  if (step >= 1 && step <= 9) {
    const meta = OPTION_STEPS[step - 1];
    if (data[meta.field] === null) {
      errs[meta.field] = 'Bitte wählen Sie eine Option aus.';
    }
  }

  if (step === 10) {
    if (!/^\d{5}$/.test(data.plz)) {
      errs.plz = 'Bitte geben Sie eine gültige 5-stellige Postleitzahl ein.';
    }
  }

  if (step === 11) {
    if (!data.salutation) errs.salutation = 'Bitte wählen Sie eine Anrede.';
    if (!data.firstName.trim()) errs.firstName = 'Bitte geben Sie Ihren Vornamen ein.';
    if (!data.lastName.trim()) errs.lastName = 'Bitte geben Sie Ihren Nachnamen ein.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
      errs.email = 'Bitte geben Sie eine gültige E-Mail-Adresse ein.';
    }
  }

  if (step === 12) {
    if (data.phone.replace(/\D/g, '').length < 7) {
      errs.phone = 'Bitte geben Sie eine gültige Telefonnummer ein.';
    }
  }

  if (step === 13) {
    if (!data.street.trim()) errs.street = 'Bitte geben Sie Ihre Straße und Hausnummer ein.';
    if (!data.city.trim()) errs.city = 'Bitte geben Sie Ihren Ort ein.';
    if (!data.privacyAccepted) {
      errs.privacyAccepted = 'Bitte akzeptieren Sie die Datenschutzerklärung.';
    }
  }

  return errs;
}

// ── Icons ─────────────────────────────────────────────────────────────────────

const SunIcon = () => (
  <img src={solarIcon} alt="" className="h-8 w-8 object-contain" />
);

const HeatIcon = () => (
  <img src={heatPumpIcon} alt="" className="h-8 w-8 object-contain" />
);

const LeafIcon = () => (
  <img src={energyIcon} alt="" className="h-8 w-8 object-contain" />
);

const CheckSmallIcon = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20 6 9 17l-5-5" />
  </svg>
);

const CheckLargeIcon = () => (
  <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20 6 9 17l-5-5" />
  </svg>
);

const ChevronLeftIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M15 18l-6-6 6-6" />
  </svg>
);

const ArrowRightIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M5 12h14M12 5l7 7-7 7" />
  </svg>
);

const ShieldIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
  </svg>
);

const CheckTrustIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20 6 9 17l-5-5" />
  </svg>
);

const SpinnerIcon = () => (
  <svg className="animate-spin" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 12a9 9 0 1 1-6.219-8.56" />
  </svg>
);

const WarningIcon = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10" />
    <path d="M12 8v4M12 16h.01" />
  </svg>
);

// ── Sub-Components ─────────────────────────────────────────────────────────────

function TrustFooter() {
  return (
    <div className="flex flex-wrap justify-center gap-6 text-xs text-zinc-500 pt-6 border-t border-zinc-100">
      <div className="flex items-center gap-1.5">
        <span className="text-emerald-500"><CheckTrustIcon /></span>
        Kostenlos
      </div>
      <div className="flex items-center gap-1.5">
        <span className="text-emerald-500"><CheckTrustIcon /></span>
        Unverbindlich
      </div>
      <div className="flex items-center gap-1.5">
        <span className="text-emerald-500"><ShieldIcon /></span>
        Geprüfte Partner
      </div>
    </div>
  );
}

function ProgressHeader({
  currentStep,
  onBack,
}: {
  currentStep: number;
  onBack: () => void;
}) {
  const progress = (currentStep / 13) * 100;
  return (
    <div className="flex flex-col gap-3 pb-6">
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBack}
          className="flex items-center gap-1 text-xs text-zinc-500 hover:text-zinc-600 transition-colors"
          aria-label="Zurück"
        >
          <ChevronLeftIcon />
          Zurück
        </button>
        <span className="text-xs font-semibold text-emerald-600 uppercase tracking-widest">
          Photovoltaik
        </span>
        <span className="text-xs text-zinc-500 tabular-nums">
          Schritt {currentStep} von 13
        </span>
      </div>
      <div
        className="w-full h-1.5 bg-zinc-100 rounded-full overflow-hidden"
        role="progressbar"
        aria-valuenow={currentStep}
        aria-valuemin={1}
        aria-valuemax={13}
        aria-label={`Schritt ${currentStep} von 13`}
      >
        <div
          className="h-full bg-emerald-500 rounded-full transition-all duration-500 ease-out"
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
}

function OptionCard({
  label,
  isSelected,
  onSelect,
}: {
  label: string;
  isSelected: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className={`w-full text-left px-5 py-4 rounded-2xl border-2 font-medium text-sm transition-all duration-150 active:scale-[0.98] ${
        isSelected
          ? 'border-emerald-500 bg-emerald-50 text-zinc-900'
          : 'border-zinc-100 bg-white text-zinc-700 hover:border-emerald-200 hover:bg-emerald-50/40'
      }`}
    >
      <div className="flex items-center justify-between gap-3">
        <span>{label}</span>
        {isSelected && (
          <span className="w-5 h-5 rounded-full bg-emerald-500 flex items-center justify-center text-white shrink-0">
            <CheckSmallIcon />
          </span>
        )}
      </div>
    </button>
  );
}

function TextInput({
  id,
  label,
  value,
  onChange,
  error,
  type = 'text',
  placeholder,
  autoFocus,
  inputMode,
  maxLength,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  error?: string;
  type?: string;
  placeholder?: string;
  autoFocus?: boolean;
  inputMode?: React.HTMLAttributes<HTMLInputElement>['inputMode'];
  maxLength?: number;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium text-zinc-700">
        {label}
      </label>
      <input
        id={id}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        autoFocus={autoFocus}
        inputMode={inputMode}
        maxLength={maxLength}
        className={`w-full px-4 py-3 rounded-xl border-2 text-zinc-900 text-sm placeholder-zinc-400 bg-zinc-50 focus:outline-none focus:bg-white transition-all ${
          error
            ? 'border-red-300 focus:border-red-400'
            : 'border-zinc-100 focus:border-emerald-400'
        }`}
      />
      {error && (
        <p className="text-xs text-red-500 flex items-center gap-1 mt-0.5">
          <span><WarningIcon /></span>
          {error}
        </p>
      )}
    </div>
  );
}

function CategoryCard({
  icon,
  title,
  description,
  available,
  onSelect,
  href,
  kategorie,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  available: boolean;
  onSelect?: () => void;
  href?: string;
  /**
   * Markiert die Karte als Kategorie-Auswahl. Die Klick-Delegation in
   * AnalyticsInit.astro macht daraus ein `kategorie_gewaehlt`-Event statt
   * eines generischen `cta_click` — so zählt ein Klick nur einmal.
   */
  kategorie?: string;
}) {
  const className = `relative rounded-[2rem] border-2 p-8 flex flex-col gap-5 transition-all duration-200 ${
    available
      ? 'border-zinc-100 bg-white hover:border-emerald-200 hover:shadow-[0_8px_32px_-8px_rgba(16,185,129,0.15)] cursor-pointer active:scale-[0.99]'
      : 'border-zinc-100 bg-zinc-50/80 opacity-60'
  }`;

  const content = (
    <>
      {!available && (
        <span className="absolute top-4 right-4 bg-zinc-100 text-zinc-500 text-xs font-semibold px-2.5 py-1 rounded-full">
          Demnächst
        </span>
      )}
      <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600">
        {icon}
      </div>
      <div>
        <h3 className="text-lg font-bold text-zinc-900 mb-1.5">{title}</h3>
        <p className="text-sm text-zinc-500 leading-relaxed">{description}</p>
      </div>
      {available && (
        <div className="mt-auto pt-1">
          <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-600">
            Jetzt anfragen
            <ArrowRightIcon />
          </span>
        </div>
      )}
    </>
  );

  if (available && href) {
    return (
      <a
        href={href}
        className={className}
        aria-label={`${title} anfragen`}
        data-kategorie-wahl={kategorie}
        data-kategorie-quelle="anfrage-uebersicht"
      >
        {content}
      </a>
    );
  }

  return (
    <div
      className={className}
      onClick={available ? onSelect : undefined}
      role={available ? 'button' : undefined}
      tabIndex={available ? 0 : undefined}
      onKeyDown={
        available
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') onSelect?.();
            }
          : undefined
      }
      aria-label={available ? `${title} anfragen` : `${title} — Demnächst verfügbar`}
    >
      {content}
    </div>
  );
}

function SuccessScreen({ referenceNumber }: { referenceNumber: string }) {
  return (
    <div className="text-center py-10 px-4 animate-fade-in-up">
      <div className="w-20 h-20 bg-emerald-50 border border-emerald-100 rounded-[1.5rem] flex items-center justify-center mx-auto mb-6 text-emerald-600">
        <CheckLargeIcon />
      </div>
      <h2 className="text-2xl md:text-3xl font-bold text-zinc-900 tracking-tight mb-3">
        Vielen Dank für Ihre Anfrage!
      </h2>
      <p className="text-zinc-500 text-sm leading-relaxed max-w-[38ch] mx-auto mb-8">
        Ihre Anfrage wurde erfolgreich übermittelt. Wir melden uns zeitnah mit
        passenden Angeboten von geprüften Anbietern.
      </p>
      <div className="inline-flex items-center gap-3 bg-zinc-50 border border-zinc-200 rounded-xl px-5 py-3 mb-8">
        <span className="text-xs text-zinc-500">Ihre Referenznummer:</span>
        <span className="text-sm font-bold text-zinc-900 font-mono tracking-wider">
          {referenceNumber}
        </span>
      </div>
      <a
        href="/"
        className="block w-full max-w-xs mx-auto bg-zinc-900 text-white py-4 rounded-xl text-sm font-bold hover:bg-zinc-800 active:scale-[0.98] transition-all text-center"
      >
        Zurück zur Startseite
      </a>
    </div>
  );
}

// ── Main Component ────────────────────────────────────────────────────────────

interface SolarQuoteFormProps {
  initialScreen?: 'category' | 'form';
}

const KATEGORIE = 'photovoltaik' as const;

/** Schritt-Namen für die GA4-Trichteranalyse. 1–9 kommen aus OPTION_STEPS. */
const KONTAKT_SCHRITTE: Record<number, string> = {
  10: 'plz',
  11: 'kontakt',
  12: 'telefon',
  13: 'adresse',
};

function schrittName(step: number): string {
  return OPTION_STEPS[step - 1]?.field ?? KONTAKT_SCHRITTE[step] ?? `schritt-${step}`;
}

export default function SolarQuoteForm({ initialScreen = 'category' }: SolarQuoteFormProps) {
  const [screen, setScreen] = useState<Screen>(initialScreen);
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState<FormData>(initialFormData);
  const [errors, setErrors] = useState<Partial<Record<keyof FormData, string>>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(false);
  const [referenceNumber] = useState<string>(() => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    return (
      'GC-' +
      Array.from({ length: 5 }, () =>
        chars[Math.floor(Math.random() * chars.length)]
      ).join('')
    );
  });

  // Trichter-Messung: meldet jeden Schritt genau einmal, und zwar beim ersten
  // Erreichen. Zurückspringen feuert bewusst nicht erneut — sonst wären die
  // Schrittzahlen nicht mehr monoton und die Abbruchquote pro Schritt unbrauchbar.
  const maxSchritt = useRef(0);
  useEffect(() => {
    if (screen !== 'form') return;
    if (currentStep <= maxSchritt.current) return;
    maxSchritt.current = currentStep;
    trackAnfrageStep(KATEGORIE, currentStep, schrittName(currentStep));
  }, [screen, currentStep]);

  function handleBack() {
    setErrors({});
    if (currentStep === 1) {
      window.location.href = '/anfrage';
    } else {
      setCurrentStep((prev) => prev - 1);
    }
  }

  function handleNext() {
    const errs = validateStep(currentStep, formData);
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }
    setErrors({});
    setCurrentStep((prev) => prev + 1);
  }

  async function handleSubmit() {
    const errs = validateStep(13, formData);
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }
    setIsSubmitting(true);
    setSubmitError(false);
    const consent = getConsentPrefs();
    try {
      const res = await fetch('/api/anfrage-solar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          referenceNumber: referenceNumber,
          // Kampagnen-Zuordnung und Consent-Status für die serverseitige
          // GA4-Meldung. Alles optional — eine fehlende Angabe darf die
          // Anfrage nie blockieren.
          ...getAttribution(),
          analyticsConsent: consent.analytics,
          marketingConsent: consent.marketing,
        }),
      });
      if (!res.ok) throw new Error('Server error');
    } catch (e) {
      // Kein Wechsel zum Erfolgs-Screen: sonst geht die Anfrage unbemerkt verloren.
      // Die Eingaben bleiben im State, der Button dient als "Erneut senden".
      console.error(e);
      setSubmitError(true);
      setIsSubmitting(false);
      return;
    }
    setIsSubmitting(false);
    // Löst in GTM ausschließlich den Google-Ads-Conversion-Tag aus.
    // Das GA4-Lead-Event kommt serverseitig aus /api/anfrage-solar.
    trackAnfrageSubmit(KATEGORIE, referenceNumber, LEAD_WERTE[KATEGORIE]);
    setScreen('success');
  }

  function handleOptionSelect(field: keyof FormData, value: string) {
    if (currentStep === 1) {
      trackAnfrageStart(KATEGORIE);
    }
    setFormData((prev) => ({ ...prev, [field]: value }));
    setErrors({});
    setTimeout(() => {
      setCurrentStep((prev) => prev + 1);
    }, 150);
  }

  function update(field: keyof FormData) {
    return (e: React.ChangeEvent<HTMLInputElement>) => {
      setFormData((prev) => ({ ...prev, [field]: e.target.value }));
      if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
    };
  }

  // ── Category Screen ──────────────────────────────────────────────────────────
  if (screen === 'category') {
    return (
      <div key="category" className="animate-fade-in-up max-w-4xl mx-auto">
        <div className="text-center mb-10">
          <p className="text-xs font-semibold text-emerald-600 uppercase tracking-widest mb-3">
            Kostenlose Anfrage
          </p>
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-zinc-900 mb-4">
            Was möchten Sie anfragen?
          </h1>
          <p className="text-zinc-500 text-base max-w-[44ch] mx-auto">
            Wählen Sie eine Kategorie und erhalten Sie kostenlose Angebote von
            geprüften Anbietern in Ihrer Region.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <CategoryCard
            icon={<SunIcon />}
            title="Photovoltaik"
            description="Solaranlage mit oder ohne Batteriespeicher — jetzt Angebote vergleichen."
            available
            href="/anfrage-photovoltaik"
            kategorie="photovoltaik"
          />
          <CategoryCard
            icon={<HeatIcon />}
            title="Wärmepumpe"
            description="Luft-Wasser oder Erdwärme — für Neubau und Sanierung."
            available
            href="/anfrage-waermepumpe"
            kategorie="waermepumpe"
          />
          <CategoryCard
            icon={<LeafIcon />}
            title="Energieberatung"
            description="Sanierungsfahrplan, Förderberatung und Effizienzanalyse."
            available
            href="/anfrage-energieberatung"
            kategorie="energieberatung"
          />
        </div>
        <div className="flex justify-center gap-6 mt-10 text-xs text-zinc-500">
          <div className="flex items-center gap-1.5">
            <span className="text-emerald-500"><CheckTrustIcon /></span>
            Kostenlos
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-emerald-500"><CheckTrustIcon /></span>
            Unverbindlich
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-emerald-500"><ShieldIcon /></span>
            Geprüfte Partner
          </div>
        </div>
      </div>
    );
  }

  // ── Success Screen ───────────────────────────────────────────────────────────
  if (screen === 'success') {
    return (
      <div key="success" className="max-w-2xl mx-auto">
        <div className="bg-white rounded-[2.5rem] shadow-[0_24px_80px_-16px_rgba(0,0,0,0.1)] overflow-hidden">
          <div className="px-8 py-10">
            <SuccessScreen referenceNumber={referenceNumber} />
          </div>
        </div>
      </div>
    );
  }

  // ── Form Screen ──────────────────────────────────────────────────────────────
  const isOptionStep = currentStep >= 1 && currentStep <= 9;
  const stepMeta = isOptionStep ? OPTION_STEPS[currentStep - 1] : null;

  return (
    <div key="form" className="max-w-2xl mx-auto w-full animate-fade-in-up">
      <div className="bg-white rounded-[2.5rem] shadow-[0_24px_80px_-16px_rgba(0,0,0,0.1)] overflow-hidden">

        {/* Progress Header */}
        <div className="px-8 pt-8">
          <ProgressHeader currentStep={currentStep} onBack={handleBack} />
        </div>

        {/* Step Content */}
        <div className="mx-5 mb-5 bg-gradient-to-b from-emerald-50/60 to-white/80 rounded-2xl px-6 py-8">
          <div key={currentStep} className="animate-fade-in-up">

            {/* Steps 1–9: Option Cards */}
            {isOptionStep && stepMeta && (
              <div>
                <p className="text-xs font-semibold text-emerald-600 uppercase tracking-widest mb-2">
                  {stepMeta.label}
                </p>
                <h2 className="text-xl md:text-2xl font-bold tracking-tight text-zinc-900 mb-6">
                  {stepMeta.question}
                </h2>
                <div
                  className={`grid gap-3 ${
                    stepMeta.columns === 2 ? 'grid-cols-2' : 'grid-cols-1'
                  }`}
                >
                  {stepMeta.options.map((opt) => (
                    <OptionCard
                      key={opt.value}
                      label={opt.label}
                      isSelected={formData[stepMeta.field] === opt.value}
                      onSelect={() => handleOptionSelect(stepMeta.field, opt.value)}
                    />
                  ))}
                </div>
                {errors[stepMeta.field] && (
                  <p className="text-xs text-red-500 flex items-center gap-1 mt-3">
                    <WarningIcon />
                    {errors[stepMeta.field]}
                  </p>
                )}
              </div>
            )}

            {/* Step 10: PLZ */}
            {currentStep === 10 && (
              <div>
                <p className="text-xs font-semibold text-emerald-600 uppercase tracking-widest mb-2">
                  Standort
                </p>
                <h2 className="text-xl md:text-2xl font-bold tracking-tight text-zinc-900 mb-6">
                  Ihre Postleitzahl
                </h2>
                <TextInput
                  id="plz"
                  label="Postleitzahl"
                  value={formData.plz}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      plz: e.target.value.replace(/\D/g, '').slice(0, 5),
                    }))
                  }
                  error={errors.plz}
                  placeholder="z.B. 90402"
                  inputMode="numeric"
                  maxLength={5}
                  autoFocus
                />
                <p className="text-xs text-zinc-500 mt-2">
                  Wir suchen Anbieter in einem Umkreis von 50 km.
                </p>
                <button
                  type="button"
                  onClick={handleNext}
                  className="mt-6 w-full bg-emerald-700 text-white py-3.5 rounded-xl font-semibold text-sm hover:bg-emerald-800 active:scale-[0.98] transition-all flex items-center justify-center gap-2"
                >
                  Weiter
                  <ArrowRightIcon />
                </button>
              </div>
            )}

            {/* Step 11: Kontaktdaten */}
            {currentStep === 11 && (
              <div>
                <p className="text-xs font-semibold text-emerald-600 uppercase tracking-widest mb-2">
                  Kontakt
                </p>
                <h2 className="text-xl md:text-2xl font-bold tracking-tight text-zinc-900 mb-6">
                  Ihre Kontaktdaten
                </h2>

                {/* Anrede */}
                <div className="mb-4">
                  <p className="text-sm font-medium text-zinc-700 mb-2">Anrede</p>
                  <div className="flex flex-wrap gap-2">
                    {['Herr', 'Frau', 'Divers'].map((sal) => (
                      <button
                        key={sal}
                        type="button"
                        onClick={() => {
                          setFormData((prev) => ({ ...prev, salutation: sal }));
                          if (errors.salutation)
                            setErrors((prev) => ({ ...prev, salutation: undefined }));
                        }}
                        className={`px-4 py-2 rounded-xl border-2 text-sm font-medium transition-all duration-150 ${
                          formData.salutation === sal
                            ? 'border-emerald-500 bg-emerald-50 text-zinc-900'
                            : 'border-zinc-100 bg-white text-zinc-600 hover:border-emerald-200'
                        }`}
                      >
                        {sal}
                      </button>
                    ))}
                  </div>
                  {errors.salutation && (
                    <p className="text-xs text-red-500 flex items-center gap-1 mt-1.5">
                      <WarningIcon />
                      {errors.salutation}
                    </p>
                  )}
                </div>

                <div className="flex flex-col gap-4">
                  <div className="grid grid-cols-2 gap-3">
                    <TextInput
                      id="firstName"
                      label="Vorname"
                      value={formData.firstName}
                      onChange={update('firstName')}
                      error={errors.firstName}
                      placeholder="Max"
                      autoFocus
                    />
                    <TextInput
                      id="lastName"
                      label="Nachname"
                      value={formData.lastName}
                      onChange={update('lastName')}
                      error={errors.lastName}
                      placeholder="Mustermann"
                    />
                  </div>
                  <TextInput
                    id="email"
                    label="E-Mail-Adresse"
                    value={formData.email}
                    onChange={update('email')}
                    error={errors.email}
                    type="email"
                    placeholder="max@beispiel.de"
                    inputMode="email"
                  />
                </div>

                <button
                  type="button"
                  onClick={handleNext}
                  className="mt-6 w-full bg-emerald-700 text-white py-3.5 rounded-xl font-semibold text-sm hover:bg-emerald-800 active:scale-[0.98] transition-all flex items-center justify-center gap-2"
                >
                  Weiter
                  <ArrowRightIcon />
                </button>
              </div>
            )}

            {/* Step 12: Telefon */}
            {currentStep === 12 && (
              <div>
                <p className="text-xs font-semibold text-emerald-600 uppercase tracking-widest mb-2">
                  Telefon
                </p>
                <h2 className="text-xl md:text-2xl font-bold tracking-tight text-zinc-900 mb-6">
                  Ihre Telefonnummer
                </h2>
                <div>
                  <p className="text-sm font-medium text-zinc-700 mb-1.5">
                    Telefonnummer
                  </p>
                  <div className="flex gap-2">
                    <div className="flex items-center px-4 py-3 rounded-xl border-2 border-zinc-100 bg-zinc-50 text-zinc-500 text-sm font-medium shrink-0 select-none">
                      +49
                    </div>
                    <div className="flex-1">
                      <input
                        id="phone"
                        type="tel"
                        inputMode="tel"
                        value={formData.phone}
                        onChange={(e) => {
                          setFormData((prev) => ({ ...prev, phone: e.target.value }));
                          if (errors.phone)
                            setErrors((prev) => ({ ...prev, phone: undefined }));
                        }}
                        placeholder="151 12345678"
                        autoFocus
                        className={`w-full px-4 py-3 rounded-xl border-2 text-zinc-900 text-sm placeholder-zinc-400 bg-zinc-50 focus:outline-none focus:bg-white transition-all ${
                          errors.phone
                            ? 'border-red-300 focus:border-red-400'
                            : 'border-zinc-100 focus:border-emerald-400'
                        }`}
                      />
                    </div>
                  </div>
                  {errors.phone && (
                    <p className="text-xs text-red-500 flex items-center gap-1 mt-1.5">
                      <WarningIcon />
                      {errors.phone}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={handleNext}
                  className="mt-6 w-full bg-emerald-700 text-white py-3.5 rounded-xl font-semibold text-sm hover:bg-emerald-800 active:scale-[0.98] transition-all flex items-center justify-center gap-2"
                >
                  Weiter
                  <ArrowRightIcon />
                </button>
              </div>
            )}

            {/* Step 13: Adresse + Datenschutz */}
            {currentStep === 13 && (
              <div>
                <p className="text-xs font-semibold text-emerald-600 uppercase tracking-widest mb-2">
                  Adresse
                </p>
                <h2 className="text-xl md:text-2xl font-bold tracking-tight text-zinc-900 mb-6">
                  Ihre Adresse
                </h2>
                <div className="flex flex-col gap-4 mb-6">
                  <TextInput
                    id="street"
                    label="Straße und Hausnummer"
                    value={formData.street}
                    onChange={update('street')}
                    error={errors.street}
                    placeholder="Musterstraße 42"
                    autoFocus
                  />
                  <TextInput
                    id="city"
                    label="Ort"
                    value={formData.city}
                    onChange={update('city')}
                    error={errors.city}
                    placeholder="Berlin"
                  />
                </div>

                {/* Datenschutz */}
                <div className="mb-6">
                  <label className="flex items-start gap-3 cursor-pointer group">
                    <div
                      className={`mt-0.5 w-5 h-5 rounded border-2 flex items-center justify-center shrink-0 transition-all ${
                        formData.privacyAccepted
                          ? 'bg-emerald-600 border-emerald-600'
                          : 'border-zinc-300 bg-white group-hover:border-emerald-300'
                      }`}
                    >
                      {formData.privacyAccepted && (
                        <span className="text-white">
                          <CheckSmallIcon />
                        </span>
                      )}
                    </div>
                    <input
                      type="checkbox"
                      className="sr-only"
                      checked={formData.privacyAccepted}
                      onChange={(e) => {
                        setFormData((prev) => ({
                          ...prev,
                          privacyAccepted: e.target.checked,
                        }));
                        if (errors.privacyAccepted)
                          setErrors((prev) => ({ ...prev, privacyAccepted: undefined }));
                      }}
                      aria-label="Datenschutzerklärung akzeptieren"
                    />
                    <span className="text-xs text-zinc-500 leading-relaxed">
                      Ich habe die{' '}
                      <a
                        href="/datenschutz"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-emerald-600 hover:text-emerald-700 underline underline-offset-2"
                        onClick={(e) => e.stopPropagation()}
                      >
                        Datenschutzerklärung
                      </a>{' '}
                      gelesen und stimme der Verarbeitung meiner Daten zur
                      Angebotserstellung zu.
                    </span>
                  </label>
                  {errors.privacyAccepted && (
                    <p className="text-xs text-red-500 flex items-center gap-1 mt-2">
                      <WarningIcon />
                      {errors.privacyAccepted}
                    </p>
                  )}
                </div>

                {submitError && (
                  <div className="rounded-xl border-2 border-red-200 bg-red-50 px-4 py-3" role="alert">
                    <p className="text-sm font-bold text-red-900 flex items-center gap-2">
                      <WarningIcon />
                      Ihre Anfrage konnte nicht gesendet werden
                    </p>
                    <p className="text-xs text-red-800 leading-relaxed mt-1.5">
                      Ihre Eingaben sind gespeichert — bitte versuchen Sie es erneut.
                      Falls es weiterhin nicht klappt, erreichen Sie uns direkt unter{' '}
                      <a
                        href="mailto:info@gruencheck.de"
                        className="font-semibold underline underline-offset-2"
                      >
                        info@gruencheck.de
                      </a>
                      .
                    </p>
                  </div>
                )}

                <button
                  type="button"
                  onClick={handleSubmit}
                  disabled={isSubmitting}
                  className="w-full bg-emerald-700 text-white py-4 rounded-xl font-bold text-sm hover:bg-emerald-800 active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:scale-100 flex items-center justify-center gap-2"
                >
                  {isSubmitting ? (
                    <>
                      <SpinnerIcon />
                      Anfrage wird gesendet…
                    </>
                  ) : (
                    <>
                      {submitError ? 'Erneut senden' : 'Kostenlose Angebote erhalten'}
                      <ArrowRightIcon />
                    </>
                  )}
                </button>
              </div>
            )}

          </div>
        </div>

        {/* Trust Footer */}
        <div className="px-8 pb-8">
          <TrustFooter />
        </div>

      </div>
    </div>
  );
}
