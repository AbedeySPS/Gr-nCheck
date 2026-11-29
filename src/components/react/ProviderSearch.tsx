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

export default function ProviderSearch() {
  return (
    <div className="bg-white rounded-[2rem] border border-zinc-100 shadow-[0_24px_60px_-16px_rgba(0,0,0,0.1)] p-5 sm:p-6">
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
              <svg className="w-4 h-4 text-zinc-300 group-hover:text-emerald-500 shrink-0 transition-colors mt-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M5 12h14M12 5l7 7-7 7" />
              </svg>
            </div>
            <div className="min-w-0 pt-1">
              <div className="text-sm font-semibold text-zinc-800 group-hover:text-zinc-900">{cat.label}</div>
              <div className="text-xs leading-snug text-zinc-500 mt-1 min-h-[2rem]">{cat.sub}</div>
            </div>
            <span className="text-sm font-semibold text-emerald-700">Vergleich starten</span>
          </a>
        ))}
      </div>
    </div>
  );
}
