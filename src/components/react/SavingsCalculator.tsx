import { useState } from 'react';
import { trackEvent, GA_EVENTS } from '../../lib/analytics';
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

const SunIcon = () => (
  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
  </svg>
);

const HeatIcon = () => (
  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
    <path d="M8 2v4M12 2v6M16 2v4" />
    <path d="M8 10c-2 2-3 4.5-3 7a7 7 0 0 0 14 0c0-2.5-1-5-3-7" />
  </svg>
);

const CheckIcon = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20 6 9 17l-5-5" />
  </svg>
);

const ArrowRightIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M5 12h14M12 5l7 7-7 7" />
  </svg>
);

const ChevronLeftIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M15 18l-6-6 6-6" />
  </svg>
);

const RefreshIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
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
                  ? 'bg-emerald-600 text-white'
                  : isActive
                  ? 'bg-emerald-600 text-white ring-4 ring-emerald-100'
                  : 'bg-zinc-100 text-zinc-400'
              }`}
            >
              {isCompleted ? <CheckIcon /> : step}
            </div>
            {step < total && (
              <div
                className={`h-0.5 w-8 transition-all duration-300 ${
                  isCompleted ? 'bg-emerald-500' : 'bg-zinc-100'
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
      className={`w-full text-left p-4 md:p-5 rounded-2xl border-2 transition-all duration-150 active:scale-[0.98] group ${
        isSelected
          ? 'border-emerald-500 bg-emerald-50 shadow-[0_0_0_4px_rgba(16,185,129,0.08)]'
          : 'border-zinc-100 bg-white hover:border-emerald-200 hover:bg-emerald-50/30'
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className={`font-semibold text-sm md:text-base leading-tight ${isSelected ? 'text-zinc-900' : 'text-zinc-800'}`}>
            {option.label}
          </p>
          {option.subLabel && (
            <p className={`text-xs mt-1 ${isSelected ? 'text-emerald-600' : 'text-zinc-400'}`}>
              {option.subLabel}
            </p>
          )}
        </div>
        <div className={`mt-0.5 w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-all ${
          isSelected ? 'bg-emerald-500 border-emerald-500 text-white' : 'border-zinc-200 group-hover:border-emerald-300'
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
    <div className="flex flex-col gap-1 p-4 bg-zinc-50 rounded-xl border border-zinc-100">
      <span className="text-xs text-zinc-400 font-medium">{label}</span>
      <span className="text-base font-bold text-zinc-800">{value}</span>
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
    <div className={`flex flex-col items-center gap-1 p-5 rounded-2xl text-center ${
      accent
        ? 'bg-emerald-600 text-white shadow-[0_8px_24px_-4px_rgba(16,185,129,0.35)]'
        : 'bg-emerald-50 border border-emerald-100'
    }`}>
      <span className={`text-xs font-semibold uppercase tracking-widest ${accent ? 'text-emerald-100' : 'text-emerald-600'}`}>
        {label}
      </span>
      <span className={`text-2xl font-bold tracking-tight ${accent ? 'text-white' : 'text-emerald-700'}`}>
        {value}
      </span>
    </div>
  );
}

function CalculatorDisclaimer() {
  return (
    <p className="mt-5 text-xs leading-relaxed text-zinc-400">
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
        <p className="text-xs font-semibold text-emerald-600 uppercase tracking-widest mb-2">
          Ihr Ergebnis
        </p>
        <h2 className="text-2xl md:text-3xl font-bold text-zinc-900 tracking-tight mb-2">
          Ihr Einsparpotenzial
        </h2>
        <p className="text-sm text-zinc-500">{subtitle}</p>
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

      <div className="grid grid-cols-3 gap-3 mb-8">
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

      <div className="flex flex-col sm:flex-row gap-3">
        <button
          type="button"
          onClick={onReset}
          className="flex-1 flex items-center justify-center gap-2 px-5 py-3 rounded-xl border-2 border-zinc-200 text-zinc-700 text-sm font-semibold hover:border-zinc-300 hover:bg-zinc-50 transition-all active:scale-[0.98]"
        >
          <RefreshIcon />
          Neu berechnen
        </button>
        <a
          href={CTA_HREFS.pv}
          onClick={() => trackEvent(GA_EVENTS.CTA_CLICK, { destination: CTA_HREFS.pv, source: 'calculator_pv' })}
          className="flex-1 flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-emerald-600 text-white text-sm font-bold hover:bg-emerald-700 transition-all active:scale-[0.98]"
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
        <p className="text-xs font-semibold text-emerald-600 uppercase tracking-widest mb-2">
          Ihr Ergebnis
        </p>
        <h2 className="text-2xl md:text-3xl font-bold text-zinc-900 tracking-tight mb-2">
          Ihr Einsparpotenzial
        </h2>
        <p className="text-sm text-zinc-500">{subtitle}</p>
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

      <div className="grid grid-cols-3 gap-3 mb-8">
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

      <div className="flex flex-col sm:flex-row gap-3">
        <button
          type="button"
          onClick={onReset}
          className="flex-1 flex items-center justify-center gap-2 px-5 py-3 rounded-xl border-2 border-zinc-200 text-zinc-700 text-sm font-semibold hover:border-zinc-300 hover:bg-zinc-50 transition-all active:scale-[0.98]"
        >
          <RefreshIcon />
          Neu berechnen
        </button>
        <a
          href={CTA_HREFS.heatpump}
          onClick={() => trackEvent(GA_EVENTS.CTA_CLICK, { destination: CTA_HREFS.heatpump, source: 'calculator_heatpump' })}
          className="flex-1 flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-emerald-600 text-white text-sm font-bold hover:bg-emerald-700 transition-all active:scale-[0.98]"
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
        trackEvent(GA_EVENTS.CALCULATOR_COMPLETE, { calculator_type: 'pv' });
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
          className="flex items-center gap-1 text-xs text-zinc-400 hover:text-zinc-600 transition-colors"
        >
          <ChevronLeftIcon />
          Zurück
        </button>
        <span className="text-xs font-semibold text-emerald-600 uppercase tracking-widest">
          Photovoltaik
        </span>
        <span className="text-xs text-zinc-400 tabular-nums w-16 text-right">
          {step} / {TOTAL}
        </span>
      </div>

      <ProgressIndicator total={TOTAL} current={step} />

      <div key={step} className="animate-fade-in-up">
        <h2 className="text-xl md:text-2xl font-bold tracking-tight text-zinc-900 mb-2 text-center">
          {stepDef.question}
        </h2>
        <p className="text-sm text-zinc-500 text-center mb-7">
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
        trackEvent(GA_EVENTS.CALCULATOR_COMPLETE, { calculator_type: 'heatpump' });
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
          className="flex items-center gap-1 text-xs text-zinc-400 hover:text-zinc-600 transition-colors"
        >
          <ChevronLeftIcon />
          Zurück
        </button>
        <span className="text-xs font-semibold text-emerald-600 uppercase tracking-widest">
          Wärmepumpe
        </span>
        <span className="text-xs text-zinc-400 tabular-nums w-16 text-right">
          {step} / {TOTAL}
        </span>
      </div>

      <ProgressIndicator total={TOTAL} current={step} />

      <div key={step} className="animate-fade-in-up">
        <h2 className="text-xl md:text-2xl font-bold tracking-tight text-zinc-900 mb-2 text-center">
          {stepDef.question}
        </h2>
        <p className="text-sm text-zinc-500 text-center mb-7">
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
  title,
  description,
  buttonLabel,
  onSelect,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  buttonLabel: string;
  onSelect: () => void;
}) {
  return (
    <div
      className="bg-white rounded-[2rem] border-2 border-zinc-100 p-8 flex flex-col gap-5 hover:border-emerald-200 hover:shadow-[0_8px_32px_-8px_rgba(16,185,129,0.12)] transition-all duration-200 cursor-pointer group active:scale-[0.99]"
      onClick={onSelect}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onSelect()}
    >
      <div className="w-14 h-14 rounded-2xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600 group-hover:bg-emerald-100 transition-colors">
        {icon}
      </div>
      <div>
        <h3 className="text-lg font-bold text-zinc-900 mb-2">{title}</h3>
        <p className="text-sm text-zinc-500 leading-relaxed">{description}</p>
      </div>
      <button
        type="button"
        className="mt-auto w-full bg-emerald-700 text-white py-3 px-5 rounded-xl text-sm font-bold hover:bg-emerald-800 active:scale-[0.98] transition-all flex items-center justify-center gap-2"
        onClick={(e) => { e.stopPropagation(); onSelect(); }}
      >
        {buttonLabel}
        <ArrowRightIcon />
      </button>
    </div>
  );
}

// ── Main Component ────────────────────────────────────────────────────────────

export default function SavingsCalculator({
  showHeader = true,
  selectorLayout = 'grid',
}: SavingsCalculatorProps) {
  const [view, setView] = useState<CalculatorView>('selector');
  const isStackedSelector = selectorLayout === 'stacked';

  return (
    <div className={`max-w-2xl w-full ${isStackedSelector ? 'h-full' : 'mx-auto'}`}>

      {/* Selector */}
      {view === 'selector' && (
        <div key="selector" className={`animate-fade-in-up ${isStackedSelector ? 'h-full' : ''}`}>
          {showHeader && (
            <div className="text-center mb-10">
              <p className="text-xs font-semibold text-emerald-600 uppercase tracking-widest mb-3">
                Einsparrechner
              </p>
              <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-zinc-900 mb-4">
                Welche Lösung möchten<br className="hidden sm:block" /> Sie berechnen?
              </h1>
              <p className="text-zinc-500 text-base max-w-[44ch] mx-auto">
                Wählen Sie die passende Technologie, um Ihr individuelles
                Einsparpotenzial zu ermitteln.
              </p>
            </div>
          )}
          <div className={`grid grid-cols-1 gap-5 ${isStackedSelector ? 'h-full grid-rows-2' : 'md:grid-cols-2'}`}>
            <SelectorCard
              icon={<SunIcon />}
              title="Photovoltaik"
              description="Ermitteln Sie, wie viel Stromkosten Sie mit einer PV-Anlage einsparen können."
              buttonLabel="PV berechnen"
              onSelect={() => { trackEvent(GA_EVENTS.CALCULATOR_START, { calculator_type: 'pv' }); setView('pv'); }}
            />
            <SelectorCard
              icon={<HeatIcon />}
              title="Wärmepumpe"
              description="Berechnen Sie Ihr Einsparpotenzial beim Umstieg auf eine Wärmepumpe."
              buttonLabel="Wärmepumpe berechnen"
              onSelect={() => { trackEvent(GA_EVENTS.CALCULATOR_START, { calculator_type: 'heatpump' }); setView('heatpump'); }}
            />
          </div>
        </div>
      )}

      {/* PV Calculator Card */}
      {view === 'pv' && (
        <div key="pv" className="animate-fade-in-up">
          <div className="bg-white rounded-[2.5rem] shadow-[0_24px_80px_-16px_rgba(0,0,0,0.1)] overflow-hidden">
            <div className="p-8 md:p-10">
              <PvCalculator onBack={() => setView('selector')} />
            </div>
          </div>
        </div>
      )}

      {/* Heat Pump Calculator Card */}
      {view === 'heatpump' && (
        <div key="heatpump" className="animate-fade-in-up">
          <div className="bg-white rounded-[2.5rem] shadow-[0_24px_80px_-16px_rgba(0,0,0,0.1)] overflow-hidden">
            <div className="p-8 md:p-10">
              <HeatPumpCalculator onBack={() => setView('selector')} />
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
