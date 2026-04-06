import { useState } from 'react';

type CategoryId = 'solar' | 'waermepumpe' | 'energieberatung';

interface Category {
  id: CategoryId;
  label: string;
  sub: string;
  icon: React.ReactNode;
}

const SunIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
  </svg>
);

const HeatIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
    <path d="M8 2v4M12 2v6M16 2v4" />
    <path d="M8 10c-2 2-3 4.5-3 7a7 7 0 0 0 14 0c0-2.5-1-5-3-7" />
  </svg>
);

const LeafIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
    <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10z" />
    <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
  </svg>
);

const categories: Category[] = [
  { id: 'solar', label: 'Solaranlage', sub: 'PV-Anlage & Batteriespeicher', icon: <SunIcon /> },
  { id: 'waermepumpe', label: 'Wärmepumpe', sub: 'Luft-Wasser & Erdwärme', icon: <HeatIcon /> },
  { id: 'energieberatung', label: 'Energieberatung', sub: 'Sanierung & Förderberatung', icon: <LeafIcon /> },
];

type Step = 'category' | 'plz' | 'success';

export default function ProviderSearch() {
  const [step, setStep] = useState<Step>('category');
  const [selected, setSelected] = useState<CategoryId | null>(null);
  const [plz, setPlz] = useState('');
  const [loading, setLoading] = useState(false);

  const handleCategorySelect = (id: CategoryId) => {
    setSelected(id);
    setStep('plz');
  };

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
    <div className="bg-white rounded-[2rem] border border-zinc-100 shadow-[0_24px_60px_-16px_rgba(0,0,0,0.1)] p-8">
      {step === 'category' && (
        <>
          <p className="text-xs font-semibold text-zinc-400 uppercase tracking-widest mb-5">
            Was suchen Sie?
          </p>
          <div className="flex flex-col gap-3">
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleCategorySelect(cat.id)}
                className="flex items-center gap-4 p-4 rounded-2xl border-2 border-zinc-100 bg-zinc-50 hover:border-emerald-300 hover:bg-emerald-50 text-left transition-all duration-150 group active:scale-[0.99]"
              >
                <div className="w-10 h-10 rounded-xl bg-white border border-zinc-200 flex items-center justify-center text-zinc-500 group-hover:border-emerald-300 group-hover:text-emerald-600 transition-colors shrink-0">
                  {cat.icon}
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-zinc-800 group-hover:text-zinc-900">{cat.label}</div>
                  <div className="text-xs text-zinc-400 mt-0.5">{cat.sub}</div>
                </div>
                <svg className="ml-auto w-4 h-4 text-zinc-300 group-hover:text-emerald-500 shrink-0 transition-colors" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M5 12h14M12 5l7 7-7 7" />
                </svg>
              </button>
            ))}
          </div>
          <p className="text-center text-xs text-zinc-400 mt-5">
            Kostenlos · Unverbindlich · Keine Weitergabe an Dritte
          </p>
        </>
      )}

      {step === 'plz' && selectedCategory && (
        <>
          <button
            onClick={handleBack}
            className="flex items-center gap-1.5 text-xs text-zinc-400 hover:text-zinc-600 transition-colors mb-5"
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
              <div className="text-xs text-zinc-400">{selectedCategory.sub}</div>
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
              <p className="text-xs text-zinc-400 mt-1.5">
                Wir suchen Anbieter in einem Umkreis von 50 km.
              </p>
            </div>

            <button
              type="submit"
              disabled={plz.length < 5 || loading}
              className="w-full bg-emerald-600 text-white py-3.5 px-6 rounded-xl font-semibold text-sm hover:bg-emerald-700 active:scale-[0.98] transition-all disabled:opacity-40 disabled:cursor-not-allowed disabled:scale-100 flex items-center justify-center gap-2"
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

          <p className="text-center text-xs text-zinc-400 mt-4">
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
