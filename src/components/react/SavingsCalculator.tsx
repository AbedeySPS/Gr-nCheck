import { useEffect, useState, type ReactNode } from 'react';
import { pushDataLayer, DL_EVENTS } from '../../lib/analytics';
import Icon from './Icon';
import {
  PV_STEPS,
  HEAT_PUMP_STEPS,
  CONSUMPTION_OPTIONS,
  CTA_HREFS,
  calculatePv,
  calculateHeatPump,
  formatEuro,
  formatNumber,
  type StepOption,
  type PvResults,
  type HeatPumpResults,
} from '../../lib/calculatorConfig';

// ── Types ─────────────────────────────────────────────────────────────────────

type CalculatorView = 'selector' | 'pv' | 'heatpump';
type SelectorLayout = 'grid' | 'stacked';

interface SavingsCalculatorProps {
  showHeader?: boolean;
  selectorLayout?: SelectorLayout;
}

interface PvState {
  consumption: string | null;
  roofArea: string | null;
  buildingType: string | null;
  systemSize: string | null;
}

interface HeatPumpState {
  heatingType: string | null;
  consumption: string | null;
  buildingType: string | null;
  heatingDistribution: string | null;
}

// ── Icons ─────────────────────────────────────────────────────────────────────

const CheckIcon = () => <Icon name="check" className="h-3 w-3" strokeWidth={3} />;

const ArrowRightIcon = () => <Icon name="arrow" className="h-4 w-4" strokeWidth={2.5} />;

const ChevronLeftIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M15 18l-6-6 6-6" />
  </svg>
);

const RefreshIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
    <path d="M3 3v5h5" />
  </svg>
);

// ── Sub-Components ────────────────────────────────────────────────────────────

function ProgressIndicator({ total, current }: { total: number; current: number }) {
  return (
    <div className="flex items-center justify-center gap-0 mb-8">
      {Array.from({ length: total }, (_, i) => {
        const step = i + 1;
        const isCompleted = step < current;
        const isActive = step === current;
        return (
          <div key={step} className="flex items-center">
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-300 ${
                isCompleted
                  ? 'bg-brand text-white'
                  : isActive
                  ? 'bg-brand text-white ring-4 ring-mint-strong'
                  : 'bg-zinc-100 text-zinc-500'
              }`}
            >
              {isCompleted ? <CheckIcon /> : step}
            </div>
            {step < total && (
              <div
                className={`h-0.5 w-8 transition-all duration-300 ${
                  isCompleted ? 'bg-signal' : 'bg-zinc-200'
                }`}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}

function OptionCard({
  option,
  isSelected,
  onSelect,
}: {
  option: StepOption;
  isSelected: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={isSelected}
      className={`group h-full w-full rounded-xl border-2 p-4 text-left transition-colors duration-150 active:scale-[0.98] md:p-5 ${
        isSelected
          ? 'border-brand bg-mint text-brand'
          : 'border-zinc-200 bg-white hover:border-brand/50 hover:bg-mint/50'
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className={`text-sm font-semibold leading-tight md:text-base ${isSelected ? 'text-brand' : 'text-ink'}`}>
            {option.label}
          </p>
          {option.subLabel && (
            <p className={`mt-1 text-xs ${isSelected ? 'text-brand/80' : 'text-zinc-500'}`}>
              {option.subLabel}
            </p>
          )}
        </div>
        <div className={`mt-0.5 w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-all ${
          isSelected ? 'border-brand bg-brand text-white' : 'border-zinc-300 group-hover:border-brand/60'
        }`}>
          {isSelected && <CheckIcon />}
        </div>
      </div>
    </button>
  );
}

function OptionGrid({
  options,
  selectedValue,
  onSelect,
  columns = 2,
}: {
  options: StepOption[];
  selectedValue: string | null;
  onSelect: (value: string) => void;
  columns?: 2 | 3 | 4;
}) {
  const colClass = columns === 4
    ? 'grid-cols-2 md:grid-cols-4'
    : columns === 3
    ? 'grid-cols-1 md:grid-cols-3'
    : 'grid-cols-2';

  return (
    <div className={`grid gap-3 ${colClass}`}>
      {options.map((opt) => (
        <OptionCard
          key={opt.value}
          option={opt}
          isSelected={selectedValue === opt.value}
          onSelect={() => onSelect(opt.value)}
        />
      ))}
    </div>
  );
}

function ResultMetric({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-1 rounded-xl border border-zinc-200 bg-white p-4">
      <span className="text-xs font-medium text-zinc-500">{label}</span>
      <span className="text-base font-bold text-ink tabular-nums">{value}</span>
    </div>
  );
}

function ResultHighlight({
  label,
  value,
  accent = false,
}: {
  label: string;
  value: string;
  accent?: boolean;
}) {
  return (
    <div className={`flex flex-col items-center justify-center gap-1 rounded-xl p-5 text-center ${
      accent
        ? 'bg-brand text-white shadow-[5px_5px_0_var(--color-sun)]'
        : 'border border-mint-strong bg-mint'
    }`}>
      <span className={`text-xs font-semibold uppercase tracking-wider ${accent ? 'text-mint' : 'text-brand'}`}>
        {label}
      </span>
      <span className={`text-2xl font-extrabold tracking-tight tabular-nums ${accent ? 'text-white' : 'text-brand'}`}>
        {value}
      </span>
    </div>
  );
}

function CalculatorDisclaimer() {
  return (
    <p className="mt-5 text-xs leading-relaxed text-zinc-500">
      Unverbindlicher Richtwert zur Orientierung. Die Berechnung basiert auf pauschalen Annahmen zu Energiepreisen, Wirkungsgraden und Jahresarbeitszahlen. Tatsächliche Werte können je nach Gebäudezustand, Vorlauftemperatur, Dämmstandard, Nutzerverhalten, Tarif und Anlagenplanung abweichen.
    </p>
  );
}

function getSavingsDisplay(value: number, positiveLabel: string, negativeLabel: string) {
  return {
    label: value >= 0 ? positiveLabel : negativeLabel,
    value: formatEuro(Math.abs(value)),
  };
}

// ── PV Results Panel ──────────────────────────────────────────────────────────

function PvResultsPanel({
  results,
  subtitle,
  onReset,
}: {
  results: PvResults;
  subtitle: string;
  onReset: () => void;
}) {
  return (
    <div className="animate-fade-in-up">
      <div className="text-center mb-8">
        <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-brand">
          Ihr Ergebnis
        </p>
        <h2 className="mb-2 text-2xl font-extrabold tracking-tight text-ink md:text-3xl">
          Ihr Einsparpotenzial
        </h2>
        <p className="text-sm text-zinc-600">{subtitle}</p>
      </div>

      <div className="grid grid-cols-2 gap-3 mb-6">
        <ResultMetric
          label="Kosten ohne PV / Jahr"
          value={formatEuro(results.costWithoutPv)}
        />
        <ResultMetric
          label="PV-Erzeugung / Jahr"
          value={formatNumber(results.annualGeneration, 'kWh')}
        />
        <ResultMetric
          label="Eigenverbrauch"
          value={formatNumber(results.selfConsumption, 'kWh')}
        />
        <ResultMetric
          label="Einspeisung"
          value={formatNumber(results.feedIn, 'kWh')}
        />
      </div>

      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <ResultHighlight
          label="Vorteil / Jahr"
          value={formatEuro(results.annualBenefit)}
          accent
        />
        <ResultHighlight
          label="Über 10 Jahre"
          value={formatEuro(results.benefit10)}
        />
        <ResultHighlight
          label="Über 20 Jahre"
          value={formatEuro(results.benefit20)}
        />
      </div>

      <div className="flex flex-col gap-4 sm:flex-row">
        <button
          type="button"
          onClick={onReset}
          className="flex flex-1 items-center justify-center gap-2 rounded-lg border-2 border-brand bg-white px-6 py-3 text-base font-semibold leading-5 text-brand transition-colors hover:bg-mint active:scale-[0.98]"
        >
          <RefreshIcon />
          Neu berechnen
        </button>
        <a
          href={CTA_HREFS.pv}
          data-cta-quelle="rechner-pv"
          className="btn-primary flex-1"
        >
          Jetzt Angebot erhalten
          <ArrowRightIcon />
        </a>
      </div>

      <CalculatorDisclaimer />
    </div>
  );
}

// ── Heat Pump Results Panel ───────────────────────────────────────────────────

function HeatPumpResultsPanel({
  results,
  subtitle,
  onReset,
}: {
  results: HeatPumpResults;
  subtitle: string;
  onReset: () => void;
}) {
  const annualDisplay = getSavingsDisplay(
    results.annualSavings,
    'Ersparnis pro Jahr',
    'Mögliche Mehrkosten pro Jahr'
  );
  const tenYearDisplay = getSavingsDisplay(
    results.savings10,
    'Ersparnis über 10 Jahre',
    'Mögliche Mehrkosten über 10 Jahre'
  );
  const twentyYearDisplay = getSavingsDisplay(
    results.savings20,
    'Ersparnis über 20 Jahre',
    'Mögliche Mehrkosten über 20 Jahre'
  );

  return (
    <div className="animate-fade-in-up">
      <div className="text-center mb-8">
        <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-brand">
          Ihr Ergebnis
        </p>
        <h2 className="mb-2 text-2xl font-extrabold tracking-tight text-ink md:text-3xl">
          Ihr Einsparpotenzial
        </h2>
        <p className="text-sm text-zinc-600">{subtitle}</p>
      </div>

      <div className="grid grid-cols-2 gap-3 mb-6">
        <ResultMetric
          label="Aktuelle Heizkosten / Jahr"
          value={formatEuro(results.currentCost)}
        />
        <ResultMetric
          label="Neue Heizkosten / Jahr"
          value={formatEuro(results.newCost)}
        />
        <ResultMetric
          label="Wärmebedarf / Jahr"
          value={formatNumber(results.heatDemand, 'kWh')}
        />
        <ResultMetric
          label="Wärmepumpenstrom / Jahr"
          value={formatNumber(results.heatPumpElectricity, 'kWh')}
        />
      </div>

      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <ResultHighlight
          label={annualDisplay.label}
          value={annualDisplay.value}
          accent
        />
        <ResultHighlight
          label={tenYearDisplay.label}
          value={tenYearDisplay.value}
        />
        <ResultHighlight
          label={twentyYearDisplay.label}
          value={twentyYearDisplay.value}
        />
      </div>

      <div className="flex flex-col gap-4 sm:flex-row">
        <button
          type="button"
          onClick={onReset}
          className="flex flex-1 items-center justify-center gap-2 rounded-lg border-2 border-brand bg-white px-6 py-3 text-base font-semibold leading-5 text-brand transition-colors hover:bg-mint active:scale-[0.98]"
        >
          <RefreshIcon />
          Neu berechnen
        </button>
        <a
          href={CTA_HREFS.heatpump}
          data-cta-quelle="rechner-waermepumpe"
          className="btn-primary flex-1"
        >
          Jetzt Angebot erhalten
          <ArrowRightIcon />
        </a>
      </div>

      <CalculatorDisclaimer />
    </div>
  );
}

// ── PV Calculator ─────────────────────────────────────────────────────────────

function PvCalculator({ onBack }: { onBack: () => void }) {
  const [step, setStep] = useState(1);
  const [data, setData] = useState<PvState>({
    consumption: null,
    roofArea: null,
    buildingType: null,
    systemSize: null,
  });
  const [showResults, setShowResults] = useState(false);

  const TOTAL = PV_STEPS.length;
  const stepDef = PV_STEPS[step - 1];

  function handleSelect(field: keyof PvState, value: string) {
    const updated = { ...data, [field]: value };
    setData(updated);
    setTimeout(() => {
      if (step < TOTAL) {
        setStep((p) => p + 1);
      } else {
        pushDataLayer(DL_EVENTS.RECHNER_COMPLETE, { rechner_typ: 'pv' });
        setShowResults(true);
      }
    }, 150);
  }

  function handleBack() {
    if (step === 1) {
      onBack();
    } else {
      setStep((p) => p - 1);
    }
  }

  function handleReset() {
    setData({ consumption: null, roofArea: null, buildingType: null, systemSize: null });
    setStep(1);
    setShowResults(false);
    onBack();
  }

  if (showResults && data.consumption && data.roofArea && data.buildingType && data.systemSize) {
    const results = calculatePv({
      consumption: Number(data.consumption),
      roofArea: Number(data.roofArea),
      buildingType: data.buildingType,
      systemSize: Number(data.systemSize),
    });
    const systemLabel = `${data.systemSize} kWp`;
    const consumptionLabel = `${Number(data.consumption).toLocaleString('de-DE')} kWh Jahresverbrauch`;
    return (
      <PvResultsPanel
        results={results}
        subtitle={`Basierend auf einer ${systemLabel}-Anlage bei ${consumptionLabel}`}
        onReset={handleReset}
      />
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <button
          type="button"
          onClick={handleBack}
          className="flex items-center gap-1 text-xs font-medium text-zinc-500 transition-colors hover:text-brand"
        >
          <ChevronLeftIcon />
          Zurück
        </button>
        <span className="text-xs font-semibold uppercase tracking-widest text-brand">
          Photovoltaik
        </span>
        <span className="text-xs text-zinc-500 tabular-nums w-16 text-right">
          {step} / {TOTAL}
        </span>
      </div>

      <ProgressIndicator total={TOTAL} current={step} />

      <div key={step} className="animate-fade-in-up">
        <h2 className="mb-2 text-center text-xl font-extrabold tracking-tight text-ink md:text-2xl">
          {stepDef.question}
        </h2>
        <p className="mb-7 text-center text-sm text-zinc-600">
          {stepDef.subTitle}
        </p>
        <OptionGrid
          options={stepDef.options}
          selectedValue={data[stepDef.field as keyof PvState]}
          onSelect={(val) => handleSelect(stepDef.field as keyof PvState, val)}
          columns={stepDef.columns}
        />
      </div>
    </div>
  );
}

// ── Heat Pump Calculator ──────────────────────────────────────────────────────

function HeatPumpCalculator({ onBack }: { onBack: () => void }) {
  const [step, setStep] = useState(1);
  const [data, setData] = useState<HeatPumpState>({
    heatingType: null,
    consumption: null,
    buildingType: null,
    heatingDistribution: null,
  });
  const [showResults, setShowResults] = useState(false);

  const TOTAL = HEAT_PUMP_STEPS.length;

  // Step 2 options are dynamic based on heating type
  function getStepDef(s: number) {
    const def = { ...HEAT_PUMP_STEPS[s - 1] };
    if (s === 2 && data.heatingType) {
      def.options = CONSUMPTION_OPTIONS[data.heatingType] ?? def.options;
      def.subTitle =
        data.heatingType === 'oel'
          ? 'Wählen Sie Ihren ungefähren Jahresverbrauch in Litern.'
          : 'Wählen Sie Ihren ungefähren Jahresverbrauch in kWh.';
    }
    return def;
  }

  const stepDef = getStepDef(step);

  function handleSelect(field: keyof HeatPumpState, value: string) {
    const updated = { ...data, [field]: value };
    // Reset consumption when heating type changes
    if (field === 'heatingType' && value !== data.heatingType) {
      updated.consumption = null;
    }
    setData(updated);
    setTimeout(() => {
      if (step < TOTAL) {
        setStep((p) => p + 1);
      } else {
        pushDataLayer(DL_EVENTS.RECHNER_COMPLETE, { rechner_typ: 'heatpump' });
        setShowResults(true);
      }
    }, 150);
  }

  function handleStepBack() {
    if (step === 1) {
      onBack();
    } else {
      setStep((p) => p - 1);
    }
  }

  function handleReset() {
    setData({ heatingType: null, consumption: null, buildingType: null, heatingDistribution: null });
    setStep(1);
    setShowResults(false);
    onBack();
  }

  if (
    showResults &&
    data.heatingType &&
    data.consumption &&
    data.buildingType &&
    data.heatingDistribution
  ) {
    const results = calculateHeatPump({
      heatingType: data.heatingType as 'oel' | 'gas',
      consumption: Number(data.consumption),
      buildingType: data.buildingType,
      heatingDistribution: data.heatingDistribution as 'heizkoerper' | 'fussbodenheizung' | 'beides',
    });
    const fromLabel = data.heatingType === 'oel' ? 'Öl' : 'Gas';
    return (
      <HeatPumpResultsPanel
        results={results}
        subtitle={`Umstieg von ${fromLabel} auf Wärmepumpe`}
        onReset={handleReset}
      />
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <button
          type="button"
          onClick={handleStepBack}
          className="flex items-center gap-1 text-xs font-medium text-zinc-500 transition-colors hover:text-brand"
        >
          <ChevronLeftIcon />
          Zurück
        </button>
        <span className="text-xs font-semibold uppercase tracking-widest text-brand">
          Wärmepumpe
        </span>
        <span className="text-xs text-zinc-500 tabular-nums w-16 text-right">
          {step} / {TOTAL}
        </span>
      </div>

      <ProgressIndicator total={TOTAL} current={step} />

      <div key={step} className="animate-fade-in-up">
        <h2 className="mb-2 text-center text-xl font-extrabold tracking-tight text-ink md:text-2xl">
          {stepDef.question}
        </h2>
        <p className="mb-7 text-center text-sm text-zinc-600">
          {stepDef.subTitle}
        </p>
        <OptionGrid
          options={stepDef.options}
          selectedValue={data[stepDef.field as keyof HeatPumpState]}
          onSelect={(val) => handleSelect(stepDef.field as keyof HeatPumpState, val)}
          columns={stepDef.columns}
        />
      </div>
    </div>
  );
}

// ── Selector Screen ───────────────────────────────────────────────────────────

function SelectorCard({
  icon,
  tag,
  title,
  description,
  buttonLabel,
  onSelect,
}: {
  icon: ReactNode;
  tag: string;
  title: string;
  description: string;
  buttonLabel: string;
  onSelect: () => void;
}) {
  return (
    <div
      className="card-offset group flex h-full cursor-pointer flex-col gap-5 p-6 transition-transform duration-200 active:scale-[0.99] sm:flex-row sm:gap-6 md:p-8"
      onClick={onSelect}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onSelect()}
    >
      <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-mint text-brand transition-colors group-hover:bg-mint-strong">
        {icon}
      </div>
      <div className="flex flex-1 flex-col">
        <span className="self-start rounded-md bg-sun px-2 py-0.5 text-xs font-semibold text-ink">
          {tag}
        </span>
        <h3 className="mt-2 text-xl font-extrabold tracking-tight text-ink md:text-2xl">{title}</h3>
        <p className="mt-2 text-base leading-relaxed text-zinc-600">{description}</p>
        <button
          type="button"
          className="btn-primary mt-6 self-start"
          onClick={(e) => { e.stopPropagation(); onSelect(); }}
        >
          {buttonLabel}
          <ArrowRightIcon />
        </button>
      </div>
    </div>
  );
}

// ── Main Component ────────────────────────────────────────────────────────────

type CalculatorType = Exclude<CalculatorView, 'selector'>;

/** Query-Parameter `?rechner=` → Rechner-Ansicht (Links von der Startseite). */
function viewFromQuery(param: string | null): CalculatorType | null {
  if (param === 'pv') return 'pv';
  if (param === 'waermepumpe') return 'heatpump';
  return null;
}

export default function SavingsCalculator({
  showHeader = true,
  selectorLayout = 'grid',
}: SavingsCalculatorProps) {
  const [view, setView] = useState<CalculatorView>('selector');
  const isStackedSelector = selectorLayout === 'stacked';

  function startCalculator(type: CalculatorType) {
    pushDataLayer(DL_EVENTS.RECHNER_START, { rechner_typ: type });
    setView(type);
  }

  // Direkteinstieg über /rechner?rechner=pv bzw. ?rechner=waermepumpe.
  // Erst nach dem Mounten lesen, damit Server- und Client-Markup beim
  // Hydrieren übereinstimmen.
  useEffect(() => {
    const target = viewFromQuery(new URLSearchParams(window.location.search).get('rechner'));
    if (target) startCalculator(target);
  }, []);

  const calculatorWrapperClass = `animate-fade-in-up ${isStackedSelector ? '' : 'mx-auto max-w-2xl'}`;

  return (
    <div className={`w-full ${isStackedSelector ? 'h-full max-w-2xl' : 'mx-auto max-w-5xl'}`}>

      {/* Selector */}
      {view === 'selector' && (
        <div key="selector" className={`animate-fade-in-up ${isStackedSelector ? 'h-full' : ''}`}>
          {showHeader && (
            <div className="mb-10 text-center">
              <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-brand">
                Einsparrechner
              </p>
              <h1 className="mb-4 text-3xl font-extrabold tracking-tight text-ink md:text-4xl">
                Welche Lösung möchten<br className="hidden sm:block" /> Sie berechnen?
              </h1>
              <p className="mx-auto max-w-[44ch] text-base text-zinc-600">
                Wählen Sie die passende Technologie, um Ihr individuelles
                Einsparpotenzial zu ermitteln.
              </p>
            </div>
          )}
          <div className={`grid grid-cols-1 gap-8 ${isStackedSelector ? 'h-full grid-rows-2' : 'lg:grid-cols-2'}`}>
            <SelectorCard
              icon={<Icon name="solar" className="h-8 w-8" />}
              tag="Photovoltaik"
              title="Wie viel Stromkosten spare ich mir?"
              description="Ermitteln Sie, wie viel Stromkosten Sie mit einer PV-Anlage einsparen können."
              buttonLabel="Solar-Einsparrechner"
              onSelect={() => startCalculator('pv')}
            />
            <SelectorCard
              icon={<Icon name="heatpump" className="h-8 w-8" />}
              tag="Wärmepumpe"
              title="Wie viel Heizkosten spare ich mir?"
              description="Berechnen Sie Ihr Einsparpotenzial beim Umstieg auf eine Wärmepumpe."
              buttonLabel="Wärmepumpe-Einsparrechner"
              onSelect={() => startCalculator('heatpump')}
            />
          </div>
        </div>
      )}

      {/* PV Calculator Card */}
      {view === 'pv' && (
        <div key="pv" className={calculatorWrapperClass}>
          <div className="card-offset-lg p-6 sm:p-8 md:p-10">
            <PvCalculator onBack={() => setView('selector')} />
          </div>
        </div>
      )}

      {/* Heat Pump Calculator Card */}
      {view === 'heatpump' && (
        <div key="heatpump" className={calculatorWrapperClass}>
          <div className="card-offset-lg p-6 sm:p-8 md:p-10">
            <HeatPumpCalculator onBack={() => setView('selector')} />
          </div>
        </div>
      )}

    </div>
  );
}
