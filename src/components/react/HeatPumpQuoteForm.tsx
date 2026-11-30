import { useState, useEffect, useRef } from 'react';
import {
  trackAnfrageStart,
  trackAnfrageStep,
  trackAnfrageSubmit,
  getConsentPrefs,
} from '../../lib/analytics';
import { getAttribution } from '../../lib/attribution';
import { LEAD_WERTE } from '../../lib/constants';
import { FORM_VERSION, CONSENT_VERSION } from '../../lib/aroundhome/shared';
import { FORM_QUESTIONS } from '../../lib/aroundhome/questions';
import { optionIcon } from '../../lib/form-option-icons';
import { isValidPhone } from '../../lib/phone';
import AroundhomeConsent from './AroundhomeConsent';
import Icon from './Icon';
import { readPrefillPlz } from '../../lib/plz-prefill';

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

// Fragen und Antworten kommen aus aroundhome/questions.ts – dieselbe Quelle
// prüft der Server, und von dort stammt auch das Aroundhome-Mapping.
const OPTION_STEPS: StepMeta[] = FORM_QUESTIONS.waermepumpe.map((q) => ({
  field: q.field as keyof FormData,
  label: q.label,
  question: q.question,
  options: q.choices.map(({ value, label }) => ({ value, label })),
  columns: q.columns,
}));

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
    if (!isValidPhone(data.phone)) {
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

const ArrowRightIcon = () => <Icon name="arrow" className="h-4 w-4" strokeWidth={2.5} />;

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
    <div className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-zinc-600 pt-6 border-t border-zinc-200">
      <div className="flex items-center gap-1.5">
        <span className="text-signal"><CheckTrustIcon /></span>
        Kostenlos
      </div>
      <div className="flex items-center gap-1.5">
        <span className="text-signal"><CheckTrustIcon /></span>
        Unverbindlich
      </div>
      <div className="flex items-center gap-1.5">
        <span className="text-signal"><ShieldIcon /></span>
        Ohne Registrierung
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
          className="-ml-2 flex items-center gap-1 rounded-lg px-2 py-1.5 text-sm font-medium text-zinc-600 transition-colors hover:bg-mint hover:text-brand"
          aria-label="Zurück"
        >
          <ChevronLeftIcon />
          Zurück
        </button>
        <span className="hidden sm:inline-block rounded-md bg-mint px-2 py-0.5 text-xs font-semibold uppercase tracking-wider text-brand">
          Wärmepumpe
        </span>
        <span className="text-xs sm:text-sm font-medium text-zinc-600 tabular-nums">
          Schritt {currentStep} von {TOTAL_STEPS}
        </span>
      </div>
      <div
        className="w-full h-2 bg-mint-strong rounded-full overflow-hidden"
        role="progressbar"
        aria-valuenow={currentStep}
        aria-valuemin={1}
        aria-valuemax={TOTAL_STEPS}
        aria-label={`Schritt ${currentStep} von ${TOTAL_STEPS}`}
      >
        <div
          className="h-full bg-brand rounded-full transition-all duration-500 ease-out"
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
}

interface StepLabelProps {
  step: number;
  children: React.ReactNode;
}

/** Schritt-Kennung im Hero-Stil: grüner Kreis mit weißer Zahl, daneben das Thema. */
function StepLabel({ step, children }: StepLabelProps) {
  return (
    <p className="mb-3 flex items-center gap-2.5 text-sm font-semibold text-ink">
      <span
        aria-hidden="true"
        className="flex size-7 shrink-0 items-center justify-center rounded-full bg-brand text-sm font-bold text-white tabular-nums"
      >
        {step}
      </span>
      {children}
    </p>
  );
}

interface OptionCardProps {
  label: string;
  icon?: string;
  twoColumns: boolean;
  isSelected: boolean;
  onSelect: () => void;
}

function OptionCard({
  label,
  icon,
  twoColumns,
  isSelected,
  onSelect,
}: OptionCardProps) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className={`w-full text-left px-4 py-4 sm:px-5 rounded-xl border-2 font-semibold text-sm sm:text-base transition-colors duration-150 active:scale-[0.98] ${
        isSelected
          ? 'border-brand bg-mint text-brand'
          : 'border-zinc-200 bg-white text-ink hover:border-brand'
      }`}
    >
      <div className="flex items-center justify-between gap-3">
        <span className={icon && twoColumns ? 'flex min-w-0 flex-col items-start gap-2 sm:flex-row sm:items-center sm:gap-3' : 'flex min-w-0 items-center gap-3'}>
          {icon && (
            <img src={icon} alt="" aria-hidden="true" width={48} height={48} loading="lazy" className="size-8 shrink-0 sm:size-12" />
          )}
          <span>{label}</span>
        </span>
        {isSelected && (
          <span className="w-6 h-6 rounded-full bg-brand flex items-center justify-center text-white shrink-0">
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
      <label htmlFor={id} className="text-sm font-semibold text-ink">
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
        className={`w-full px-4 py-3 rounded-xl border-[1.5px] bg-white text-ink text-base placeholder-zinc-400 focus:outline-none focus:ring-4 transition-[border-color,box-shadow] ${
          error
            ? 'border-red-400 focus:border-red-500 focus:ring-red-500/15'
            : 'border-zinc-300 focus:border-brand focus:ring-brand/15'
        }`}
      />
      {error && (
        <p className="text-sm font-medium text-red-600 flex items-center gap-1.5 mt-0.5">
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
      <div className="w-20 h-20 bg-mint rounded-2xl flex items-center justify-center mx-auto mb-6 text-brand">
        <CheckLargeIcon />
      </div>
      <h2 className="text-2xl md:text-3xl font-extrabold text-ink tracking-tight mb-3">
        Vielen Dank für Ihre Anfrage!
      </h2>
      <p className="text-zinc-600 text-base leading-relaxed max-w-[40ch] mx-auto mb-8">
        Ihre Anfrage ist bei GrünCheck eingegangen. Sie werden zeitnah zu
        Ihrem Vorhaben kontaktiert.
      </p>
      <div className="inline-flex flex-col sm:flex-row items-center gap-1 sm:gap-3 bg-mint border-2 border-dashed border-brand/30 rounded-xl px-6 py-4 mb-8">
        <span className="text-sm text-zinc-600">Ihre Referenznummer:</span>
        <span className="text-lg font-bold text-brand font-mono tracking-wider">
          {referenceNumber}
        </span>
      </div>
      <a
        href="/"
        className="btn-primary w-full sm:w-auto"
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
  const [submitErrorMessage, setSubmitErrorMessage] = useState('');
  const [aroundhomeConsent, setAroundhomeConsent] = useState(false);
  // Ein Schlüssel pro Formularinstanz: "Erneut senden" nach einem Fehler
  // erzeugt serverseitig keinen zweiten Lead.
  const submissionKey = useRef<string | undefined>(undefined);
  const submissionBusy = useRef(false);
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

  // PLZ-Vorbelegung von der Startseite. Bewusst erst nach dem Mounten und nicht
  // im initialen State, sonst weicht das Client-Markup vom SSR-Markup ab.
  useEffect(() => {
    const plz = readPrefillPlz();
    if (plz) setFormData((prev) => (prev.plz ? prev : { ...prev, plz }));
  }, []);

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
    if (submissionBusy.current) return;
    const errs = validateStep(12, formData);
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }
    submissionBusy.current = true;
    submissionKey.current ??= crypto.randomUUID();
    setIsSubmitting(true);
    setSubmitError(false);
    const consent = getConsentPrefs();
    try {
      const res = await fetch('/api/anfrage-waermepumpe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          formVersion: FORM_VERSION,
          submissionKey: submissionKey.current,
          aroundhomeConsentAccepted: aroundhomeConsent,
          aroundhomeConsentVersion: aroundhomeConsent ? CONSENT_VERSION : null,
          referenceNumber: referenceNumber,
          // Kampagnen-Zuordnung und Consent-Status für die serverseitige
          // GA4-Meldung. Alles optional — eine fehlende Angabe darf die
          // Anfrage nie blockieren.
          ...getAttribution(),
          analyticsConsent: consent.analytics,
          marketingConsent: consent.marketing,
        }),
      });
      if (!res.ok) {
        const response = await res.json().catch(() => ({}));
        throw new Error(typeof response.error === 'string' ? response.error : '');
      }
    } catch (e) {
      // Kein Wechsel zum Erfolgs-Screen: sonst geht die Anfrage unbemerkt verloren.
      // Die Eingaben bleiben im State, der Button dient als "Erneut senden".
      setSubmitErrorMessage(e instanceof Error ? e.message : '');
      setSubmitError(true);
      submissionBusy.current = false;
      setIsSubmitting(false);
      return;
    }
    submissionBusy.current = false;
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
        <div className="card-offset-lg">
          <div className="px-6 py-8 md:px-10 md:py-10">
            <SuccessScreen referenceNumber={referenceNumber} />
          </div>
        </div>
      </div>
    );
  }

  // ── Form ─────────────────────────────────────────────────────────────────────
  return (
    <div className="max-w-2xl mx-auto w-full animate-fade-in-up">
      <div className="card-offset-lg">

        {/* Progress Header */}
        <div className="px-6 pt-6 md:px-10 md:pt-8">
          <ProgressHeader currentStep={currentStep} onBack={handleBack} />
        </div>

        {/* Step Content */}
        <div className="px-6 pb-8 md:px-10 md:pb-10">
          <div key={currentStep} className="animate-fade-in-up">

            {/* Steps 1–8: Option Cards */}
            {isOptionStep && stepMeta && (
              <div>
                <StepLabel step={currentStep}>{stepMeta.label}</StepLabel>
                <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-ink mb-6">
                  {stepMeta.question}
                </h2>
                <div className={`grid gap-3 ${stepMeta.columns === 2 ? 'grid-cols-2' : 'grid-cols-1'}`}>
                  {stepMeta.options.map((opt) => (
                    <OptionCard
                      key={opt.value}
                      label={opt.label}
                      icon={optionIcon('waermepumpe', stepMeta.field, opt.value)}
                      twoColumns={stepMeta.columns === 2}
                      isSelected={formData[stepMeta.field] === opt.value}
                      onSelect={() => handleOptionSelect(stepMeta.field, opt.value)}
                    />
                  ))}
                </div>
                {errors[stepMeta.field] && (
                  <p className="text-sm font-medium text-red-600 flex items-center gap-1.5 mt-3">
                    <WarningIcon />
                    {errors[stepMeta.field]}
                  </p>
                )}
              </div>
            )}

            {/* Step 9: PLZ */}
            {currentStep === 9 && (
              <div>
                <StepLabel step={currentStep}>Standort</StepLabel>
                <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-ink mb-6">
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
                <p className="text-sm text-zinc-600 mt-2">
                  Wir suchen Anbieter in einem Umkreis von 50 km.
                </p>
                <button
                  type="button"
                  onClick={handleNext}
                  className="btn-primary mt-8 w-full"
                >
                  Weiter
                  <ArrowRightIcon />
                </button>
              </div>
            )}

            {/* Step 10: Kontaktdaten */}
            {currentStep === 10 && (
              <div>
                <StepLabel step={currentStep}>Kontakt</StepLabel>
                <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-ink mb-6">
                  Ihre Kontaktdaten
                </h2>

                {/* Anrede */}
                <div className="mb-4">
                  <p className="text-sm font-semibold text-ink mb-2">Anrede</p>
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
                        className={`min-w-20 px-5 py-2.5 rounded-xl border-2 text-base font-semibold transition-colors duration-150 ${
                          formData.salutation === sal
                            ? 'border-brand bg-mint text-brand'
                            : 'border-zinc-200 bg-white text-ink hover:border-brand'
                        }`}
                      >
                        {sal}
                      </button>
                    ))}
                  </div>
                  {errors.salutation && (
                    <p className="text-sm font-medium text-red-600 flex items-center gap-1.5 mt-1.5">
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
                  className="btn-primary mt-8 w-full"
                >
                  Weiter
                  <ArrowRightIcon />
                </button>
              </div>
            )}

            {/* Step 11: Telefon */}
            {currentStep === 11 && (
              <div>
                <StepLabel step={currentStep}>Telefon</StepLabel>
                <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-ink mb-6">
                  Ihre Telefonnummer
                </h2>
                <div>
                  <label htmlFor="phone" className="block text-sm font-semibold text-ink mb-1.5">
                    Telefonnummer
                  </label>
                  <div className="flex gap-2">
                    <div className="flex items-center px-4 py-3 rounded-xl border-[1.5px] border-mint-strong bg-mint text-brand text-base font-semibold shrink-0 select-none">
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
                        className={`w-full px-4 py-3 rounded-xl border-[1.5px] bg-white text-ink text-base placeholder-zinc-400 focus:outline-none focus:ring-4 transition-[border-color,box-shadow] ${
                          errors.phone
                            ? 'border-red-400 focus:border-red-500 focus:ring-red-500/15'
                            : 'border-zinc-300 focus:border-brand focus:ring-brand/15'
                        }`}
                      />
                    </div>
                  </div>
                  {errors.phone && (
                    <p className="text-sm font-medium text-red-600 flex items-center gap-1.5 mt-1.5">
                      <WarningIcon />
                      {errors.phone}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={handleNext}
                  className="btn-primary mt-8 w-full"
                >
                  Weiter
                  <ArrowRightIcon />
                </button>
              </div>
            )}

            {/* Step 12: Adresse + Datenschutz */}
            {currentStep === 12 && (
              <div>
                <StepLabel step={currentStep}>Adresse</StepLabel>
                <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-ink mb-6">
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

                {/* Aroundhome-Einwilligung (freiwillig, nicht vorausgewählt) */}
                <AroundhomeConsent checked={aroundhomeConsent} onChange={setAroundhomeConsent} />

                {/* Datenschutz */}
                <div className="mb-6">
                  <label className="flex items-start gap-3 cursor-pointer group">
                    <div
                      className={`mt-0.5 w-5 h-5 rounded border-2 flex items-center justify-center shrink-0 transition-all group-has-[input:focus-visible]:ring-2 group-has-[input:focus-visible]:ring-brand group-has-[input:focus-visible]:ring-offset-2 ${
                        formData.privacyAccepted
                          ? 'bg-brand border-brand'
                          : 'border-zinc-300 bg-white group-hover:border-brand'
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
                    <span className="text-sm text-zinc-600 leading-relaxed">
                      Ich habe die{' '}
                      <a
                        href="/datenschutz"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-medium text-brand hover:text-brand-deep underline underline-offset-2"
                        onClick={(e) => e.stopPropagation()}
                      >
                        Datenschutzerklärung
                      </a>{' '}
                      gelesen und stimme der Verarbeitung meiner Daten zu.
                    </span>
                  </label>
                  {errors.privacyAccepted && (
                    <p className="text-sm font-medium text-red-600 flex items-center gap-1.5 mt-2">
                      <WarningIcon />
                      {errors.privacyAccepted}
                    </p>
                  )}
                </div>

                {submitError && (
                  <div className="mb-4 rounded-xl border-2 border-red-200 bg-red-50 px-4 py-3" role="alert">
                    <p className="text-sm font-bold text-red-900 flex items-center gap-2">
                      <WarningIcon />
                      {submitErrorMessage || 'Ihre Anfrage konnte nicht gesendet werden'}
                    </p>
                    <p className="text-sm text-red-800 leading-relaxed mt-1.5">
                      Ihre Eingaben sind gespeichert — bitte versuchen Sie es erneut.
                      Falls es weiterhin nicht klappt, erreichen Sie uns direkt unter{' '}
                      <a
                        href="mailto:info@xn--grncheck-75a.de"
                        className="font-semibold underline underline-offset-2"
                      >
                        info@grüncheck.de
                      </a>
                      .
                    </p>
                  </div>
                )}

                <button
                  type="button"
                  onClick={handleSubmit}
                  disabled={isSubmitting}
                  className="btn-primary w-full"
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
        <div className="px-6 pb-8 md:px-10">
          <TrustFooter />
        </div>

      </div>
    </div>
  );
}
