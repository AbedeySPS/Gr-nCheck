import { useState, useEffect, useRef } from 'react';
import {
  trackAnfrageStart,
  trackAnfrageStep,
  trackAnfrageSubmit,
  getConsentPrefs,
} from '../../lib/analytics';
import { getAttribution } from '../../lib/attribution';
import { LEAD_WERTE } from '../../lib/constants';

// ── Types ─────────────────────────────────────────────────────────────────────

interface FormData {
  currentHeating: string | null;
  houseType: string | null;
  buildingYear: string | null;
  heatedArea: string | null;
  hotWater: string | null;
  heatingSystem: string | null;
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

const TOTAL_STEPS = 12;
const OPTION_STEP_COUNT = 8;

const OPTION_STEPS: StepMeta[] = [
  {
    field: 'currentHeating',
    label: 'Aktuelle Heizung',
    question: 'Welche Heizung nutzen Sie aktuell?',
    options: [
      { value: 'gas', label: 'Gas' },
      { value: 'oel', label: 'Öl' },
      { value: 'strom', label: 'Strom' },
      { value: 'fernwaerme', label: 'Fernwärme' },
      { value: 'sonstiges', label: 'Sonstiges' },
    ],
    columns: 2,
  },
  {
    field: 'houseType',
    label: 'Hausart',
    question: 'Welche Hausart haben Sie?',
    options: [
      { value: 'einfamilienhaus', label: 'Einfamilienhaus' },
      { value: 'doppelhaus', label: 'Doppelhaus' },
      { value: 'reihenhaus', label: 'Reihenhaus' },
      { value: 'mehrfamilienhaus', label: 'Mehrfamilienhaus' },
    ],
    columns: 2,
  },
  {
    field: 'buildingYear',
    label: 'Baujahr',
    question: 'Wann wurde Ihr Gebäude gebaut?',
    options: [
      { value: 'vor-1970', label: 'Vor 1970' },
      { value: '1970-1990', label: '1970 – 1990' },
      { value: '1990-2010', label: '1990 – 2010' },
      { value: 'nach-2010', label: 'Nach 2010' },
    ],
    columns: 2,
  },
  {
    field: 'heatedArea',
    label: 'Beheizungsfläche',
    question: 'Wie groß ist die zu beheizende Fläche?',
    options: [
      { value: 'unter-100', label: 'Unter 100 m²' },
      { value: '100-150', label: '100 – 150 m²' },
      { value: '150-200', label: '150 – 200 m²' },
      { value: 'ueber-200', label: 'Über 200 m²' },
    ],
    columns: 2,
  },
  {
    field: 'hotWater',
    label: 'Warmwasser',
    question: 'Soll Warmwasser mit erzeugt werden?',
    options: [
      { value: 'ja', label: 'Ja' },
      { value: 'nein', label: 'Nein' },
    ],
    columns: 2,
  },
  {
    field: 'heatingSystem',
    label: 'Heizsystem',
    question: 'Wie wird aktuell geheizt?',
    options: [
      { value: 'heizkoerper', label: 'Heizkörper' },
      { value: 'fussbodenheizung', label: 'Fußbodenheizung' },
      { value: 'beides', label: 'Beides' },
    ],
    columns: 1,
  },
  {
    field: 'installationTime',
    label: 'Zeitplan',
    question: 'Wann soll die Wärmepumpe installiert werden?',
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
  currentHeating: null,
  houseType: null,
  buildingYear: null,
  heatedArea: null,
  hotWater: null,
  heatingSystem: null,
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

  if (step >= 1 && step <= OPTION_STEP_COUNT) {
    const meta = OPTION_STEPS[step - 1];
    if (data[meta.field] === null) {
      errs[meta.field] = 'Bitte wählen Sie eine Option aus.';
    }
  }

  if (step === 9) {
    if (!/^\d{5}$/.test(data.plz)) {
      errs.plz = 'Bitte geben Sie eine gültige 5-stellige Postleitzahl ein.';
    }
  }

  if (step === 10) {
    if (!data.salutation) errs.salutation = 'Bitte wählen Sie eine Anrede.';
    if (!data.firstName.trim()) errs.firstName = 'Bitte geben Sie Ihren Vornamen ein.';
    if (!data.lastName.trim()) errs.lastName = 'Bitte geben Sie Ihren Nachnamen ein.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
      errs.email = 'Bitte geben Sie eine gültige E-Mail-Adresse ein.';
    }
  }

  if (step === 11) {
    if (data.phone.replace(/\D/g, '').length < 7) {
      errs.phone = 'Bitte geben Sie eine gültige Telefonnummer ein.';
    }
  }

  if (step === 12) {
    if (!data.street.trim()) errs.street = 'Bitte geben Sie Ihre Straße und Hausnummer ein.';
    if (!data.city.trim()) errs.city = 'Bitte geben Sie Ihren Ort ein.';
    if (!data.privacyAccepted) {
      errs.privacyAccepted = 'Bitte akzeptieren Sie die Datenschutzerklärung.';
    }
  }

  return errs;
}

// ── Icons ─────────────────────────────────────────────────────────────────────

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

// ── Sub-Components ────────────────────────────────────────────────────────────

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
  const progress = (currentStep / TOTAL_STEPS) * 100;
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
          Wärmepumpe
        </span>
        <span className="text-xs text-zinc-500 tabular-nums">
          Schritt {currentStep} von {TOTAL_STEPS}
        </span>
      </div>
      <div
        className="w-full h-1.5 bg-zinc-100 rounded-full overflow-hidden"
        role="progressbar"
        aria-valuenow={currentStep}
        aria-valuemin={1}
        aria-valuemax={TOTAL_STEPS}
        aria-label={`Schritt ${currentStep} von ${TOTAL_STEPS}`}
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

const KATEGORIE = 'waermepumpe' as const;

/** Schritt-Namen für die GA4-Trichteranalyse. 1–8 kommen aus OPTION_STEPS. */
const KONTAKT_SCHRITTE: Record<number, string> = {
  9: 'plz',
  10: 'kontakt',
  11: 'telefon',
  12: 'adresse',
};

function schrittName(step: number): string {
  return OPTION_STEPS[step - 1]?.field ?? KONTAKT_SCHRITTE[step] ?? `schritt-${step}`;
}

export default function HeatPumpQuoteForm() {
  const [currentStep, setCurrentStep] = useState(1);
  const [showSuccess, setShowSuccess] = useState(false);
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
    if (showSuccess) return;
    if (currentStep <= maxSchritt.current) return;
    maxSchritt.current = currentStep;
    trackAnfrageStep(KATEGORIE, currentStep, schrittName(currentStep));
  }, [showSuccess, currentStep]);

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
    const errs = validateStep(12, formData);
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }
    setIsSubmitting(true);
    setSubmitError(false);
    const consent = getConsentPrefs();
    try {
      const res = await fetch('/api/anfrage-waermepumpe', {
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
    // Das GA4-Lead-Event kommt serverseitig aus /api/anfrage-waermepumpe.
    trackAnfrageSubmit(KATEGORIE, referenceNumber, LEAD_WERTE[KATEGORIE]);
    setShowSuccess(true);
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

  const isOptionStep = currentStep >= 1 && currentStep <= OPTION_STEP_COUNT;
  const stepMeta = isOptionStep ? OPTION_STEPS[currentStep - 1] : null;

  // ── Success ──────────────────────────────────────────────────────────────────
  if (showSuccess) {
    return (
      <div className="max-w-2xl mx-auto animate-fade-in-up">
        <div className="bg-white rounded-[2.5rem] shadow-[0_24px_80px_-16px_rgba(0,0,0,0.1)] overflow-hidden">
          <div className="px-8 py-10">
            <SuccessScreen referenceNumber={referenceNumber} />
          </div>
        </div>
      </div>
    );
  }

  // ── Form ─────────────────────────────────────────────────────────────────────
  return (
    <div className="max-w-2xl mx-auto w-full animate-fade-in-up">
      <div className="bg-white rounded-[2.5rem] shadow-[0_24px_80px_-16px_rgba(0,0,0,0.1)] overflow-hidden">

        {/* Progress Header */}
        <div className="px-8 pt-8">
          <ProgressHeader currentStep={currentStep} onBack={handleBack} />
        </div>

        {/* Step Content */}
        <div className="mx-5 mb-5 bg-gradient-to-b from-emerald-50/60 to-white/80 rounded-2xl px-6 py-8">
          <div key={currentStep} className="animate-fade-in-up">

            {/* Steps 1–8: Option Cards */}
            {isOptionStep && stepMeta && (
              <div>
                <p className="text-xs font-semibold text-emerald-600 uppercase tracking-widest mb-2">
                  {stepMeta.label}
                </p>
                <h2 className="text-xl md:text-2xl font-bold tracking-tight text-zinc-900 mb-6">
                  {stepMeta.question}
                </h2>
                <div className={`grid gap-3 ${stepMeta.columns === 2 ? 'grid-cols-2' : 'grid-cols-1'}`}>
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

            {/* Step 9: PLZ */}
            {currentStep === 9 && (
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

            {/* Step 10: Kontaktdaten */}
            {currentStep === 10 && (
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

            {/* Step 11: Telefon */}
            {currentStep === 11 && (
              <div>
                <p className="text-xs font-semibold text-emerald-600 uppercase tracking-widest mb-2">
                  Telefon
                </p>
                <h2 className="text-xl md:text-2xl font-bold tracking-tight text-zinc-900 mb-6">
                  Ihre Telefonnummer
                </h2>
                <div>
                  <p className="text-sm font-medium text-zinc-700 mb-1.5">Telefonnummer</p>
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

            {/* Step 12: Adresse + Datenschutz */}
            {currentStep === 12 && (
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
                        <span className="text-white"><CheckSmallIcon /></span>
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
                      gelesen und stimme der Verarbeitung meiner Daten zu.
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

                {/* Hinweistext */}
                <p className="text-xs text-zinc-500 text-center mt-4 leading-relaxed">
                  Mit dem Absenden des Formulars erklären Sie sich damit einverstanden, dass
                  Ihre Angaben zur Bearbeitung Ihrer Anfrage sowie zur Vermittlung an passende
                  Partnerunternehmen verwendet und weitergeleitet werden.
                </p>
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
