import { useState } from 'react';
import solarIcon from '../../assets/icon-solar-2-zinc.webp?url';
import heatPumpIcon from '../../assets/icon-heatpump-2-zinc.webp?url';
import solarIconGreen from '../../assets/icon-solar-2-emerald.webp?url';
import heatPumpIconGreen from '../../assets/icon-heatpump-2-emerald.webp?url';
import energyIcon from '../../assets/icon-energy-3-zinc.webp?url';
import energyIconGreen from '../../assets/icon-energy-3-emerald.webp?url';

type CategoryId = 'solar' | 'waermepumpe' | 'energieberatung';

interface Category {
  id: CategoryId;
  label: string;
  sub: string;
  href: string;
  icon: React.ReactNode;
  /**
   * Wert für die DLV `kategorie` in GTM. Weicht bei Solar bewusst von `id` ab,
   * damit über alle Events hinweg dieselben drei Kategorienamen auftauchen
   * (siehe AnfrageKategorie in src/lib/analytics.ts).
   */
  kategorie: 'photovoltaik' | 'waermepumpe' | 'energieberatung';
}

const SunIcon = () => (
  <span className="relative h-9 w-9">
    <img src={solarIcon} alt="" className="absolute inset-0 h-9 w-9 object-contain transition-opacity duration-150 group-hover:opacity-0" />
    <img src={solarIconGreen} alt="" className="absolute inset-0 h-9 w-9 object-contain opacity-0 transition-opacity duration-150 group-hover:opacity-100" />
  </span>
);

const HeatIcon = () => (
  <span className="relative h-9 w-9">
    <img src={heatPumpIcon} alt="" className="absolute inset-0 h-9 w-9 object-contain transition-opacity duration-150 group-hover:opacity-0" />
    <img src={heatPumpIconGreen} alt="" className="absolute inset-0 h-9 w-9 object-contain opacity-0 transition-opacity duration-150 group-hover:opacity-100" />
  </span>
);

const LeafIcon = () => (
  <span className="relative h-9 w-9">
    <img src={energyIcon} alt="" className="absolute inset-0 h-9 w-9 object-contain transition-opacity duration-150 group-hover:opacity-0" />
    <img src={energyIconGreen} alt="" className="absolute inset-0 h-9 w-9 object-contain opacity-0 transition-opacity duration-150 group-hover:opacity-100" />
  </span>
);

const categories: Category[] = [
  { id: 'solar', kategorie: 'photovoltaik', label: 'Solaranlage', sub: 'PV-Anlage & Batteriespeicher', href: '/anfrage-photovoltaik', icon: <SunIcon /> },
  { id: 'waermepumpe', kategorie: 'waermepumpe', label: 'Wärmepumpe', sub: 'Luft-Wasser & Erdwärme', href: '/anfrage-waermepumpe', icon: <HeatIcon /> },
  { id: 'energieberatung', kategorie: 'energieberatung', label: 'Energieberatung', sub: 'Sanierung & Förderberatung', href: '/anfrage-energieberatung', icon: <LeafIcon /> },
];

type Step = 'category' | 'plz' | 'success';

export default function ProviderSearch() {
  const [step, setStep] = useState<Step>('category');
  const [selected, setSelected] = useState<CategoryId | null>(null);
  const [plz, setPlz] = useState('');
  const [loading, setLoading] = useState(false);

  const handleBack = () => {
    setStep('category');
    setPlz('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected || plz.length < 5) return;
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setStep('success');
    }, 1400);
  };

  const selectedCategory = categories.find(c => c.id === selected);

  return (
    <div className="bg-white rounded-[2rem] border border-zinc-100 shadow-[0_24px_60px_-16px_rgba(0,0,0,0.1)] p-5 sm:p-6">
      {step === 'category' && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {categories.map((cat) => (
              <a
                key={cat.id}
                href={cat.href}
                data-kategorie-wahl={cat.kategorie}
                data-kategorie-quelle="hero-suche"
                className="flex min-h-36 flex-col justify-between gap-4 p-4 rounded-2xl border-2 border-zinc-100 bg-zinc-50 hover:border-emerald-300 hover:bg-emerald-50 text-left transition-all duration-150 group active:scale-[0.99]"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="w-14 h-14 rounded-2xl bg-white border border-zinc-200 flex items-center justify-center text-zinc-500 group-hover:border-emerald-300 group-hover:text-emerald-600 transition-colors shrink-0">
                    {cat.icon}
                  </div>
                  <svg className="w-4 h-4 text-zinc-300 group-hover:text-emerald-500 shrink-0 transition-colors mt-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M5 12h14M12 5l7 7-7 7" />
                  </svg>
                </div>
                <div className="min-w-0 pt-1">
                  <div className="text-sm font-semibold text-zinc-800 group-hover:text-zinc-900">{cat.label}</div>
                  <div className="text-xs leading-snug text-zinc-500 mt-1 min-h-[2rem]">{cat.sub}</div>
                </div>
              </a>
            ))}
          </div>
        </>
      )}

      {step === 'plz' && selectedCategory && (
        <>
          <button
            onClick={handleBack}
            className="flex items-center gap-1.5 text-xs text-zinc-500 hover:text-zinc-600 transition-colors mb-5"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M19 12H5M12 19l-7-7 7-7" />
            </svg>
            Zurück
          </button>

          <div className="flex items-center gap-3 mb-6 p-3.5 bg-emerald-50 rounded-xl border border-emerald-100">
            <div className="w-9 h-9 rounded-lg bg-emerald-100 flex items-center justify-center text-emerald-600 shrink-0">
              {selectedCategory.icon}
            </div>
            <div>
              <div className="text-sm font-semibold text-zinc-800">{selectedCategory.label}</div>
              <div className="text-xs text-zinc-500">{selectedCategory.sub}</div>
            </div>
            <div className="ml-auto w-5 h-5 bg-emerald-500 rounded-full flex items-center justify-center shrink-0">
              <svg className="w-3 h-3 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20 6 9 17l-5-5" />
              </svg>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div>
              <label htmlFor="plz-input" className="block text-sm font-medium text-zinc-700 mb-1.5">
                Ihre Postleitzahl
              </label>
              <input
                id="plz-input"
                type="text"
                inputMode="numeric"
                pattern="[0-9]{5}"
                maxLength={5}
                placeholder="z.B. 90402"
                value={plz}
                onChange={(e) => setPlz(e.target.value.replace(/\D/g, ''))}
                className="w-full px-4 py-3 rounded-xl border-2 border-zinc-100 bg-zinc-50 text-zinc-900 placeholder-zinc-400 text-sm focus:outline-none focus:border-emerald-400 focus:bg-white transition-all"
                autoFocus
                required
              />
              <p className="text-xs text-zinc-500 mt-1.5">
                Wir suchen Anbieter in einem Umkreis von 50 km.
              </p>
            </div>

            <button
              type="submit"
              disabled={plz.length < 5 || loading}
              className="w-full bg-emerald-700 text-white py-3.5 px-6 rounded-xl font-semibold text-sm hover:bg-emerald-800 active:scale-[0.98] transition-all disabled:opacity-40 disabled:cursor-not-allowed disabled:scale-100 flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21 12a9 9 0 1 1-6.219-8.56" />
                  </svg>
                  Anbieter werden gesucht…
                </>
              ) : (
                <>
                  Anbieter jetzt finden
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M5 12h14M12 5l7 7-7 7" />
                  </svg>
                </>
              )}
            </button>
          </form>

          <p className="text-center text-xs text-zinc-500 mt-4">
            Kostenlos · Unverbindlich · Keine Weitergabe an Dritte
          </p>
        </>
      )}

      {step === 'success' && (
        <div className="text-center py-4">
          <div className="w-16 h-16 bg-emerald-50 border border-emerald-100 rounded-2xl flex items-center justify-center mx-auto mb-5">
            <svg className="w-8 h-8 text-emerald-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M20 6 9 17l-5-5" />
            </svg>
          </div>
          <h3 className="text-lg font-bold text-zinc-900 mb-2">Anfrage eingegangen!</h3>
          <p className="text-sm text-zinc-500 leading-relaxed max-w-[28ch] mx-auto">
            Wir melden uns innerhalb von 24 Stunden mit passenden Anbietern für Ihre Region.
          </p>
          <button
            onClick={() => { setStep('category'); setSelected(null); setPlz(''); }}
            className="mt-6 text-sm text-emerald-600 hover:text-emerald-700 font-medium transition-colors"
          >
            Weitere Kategorie anfragen
          </button>
        </div>
      )}
    </div>
  );
}
