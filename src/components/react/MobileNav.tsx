import { useState } from 'react';

interface NavItem {
  label: string;
  href: string;
}

interface Props {
  navItems: NavItem[];
  ctaLabel?: string;
}

export default function MobileNav({ navItems, ctaLabel = 'Anfrage starten' }: Props) {
  const [open, setOpen] = useState(false);

  return (
    <div className="lg:hidden relative">
      <button
        onClick={() => setOpen(!open)}
        aria-label={open ? 'Menü schließen' : 'Menü öffnen'}
        aria-expanded={open}
        className="p-2 rounded-lg text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100 transition-colors"
      >
        {open ? (
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        ) : (
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        )}
      </button>

      {open && (
        <div className="absolute top-full right-0 mt-2 w-64 bg-white rounded-2xl border border-zinc-100 shadow-[0_20px_40px_-10px_rgba(0,0,0,0.12)] py-3 px-3">
          <nav className="flex flex-col gap-0.5">
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="py-2.5 px-3.5 text-sm font-medium text-zinc-600 hover:text-zinc-900 hover:bg-zinc-50 rounded-xl transition-colors"
              >
                {item.label}
              </a>
            ))}
          </nav>
          <div className="mt-2 pt-2 border-t border-zinc-100 px-1">
            <a
              href="/anfrage"
              onClick={() => setOpen(false)}
              className="block py-2.5 px-3.5 text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-xl transition-colors text-center"
            >
              {ctaLabel}
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
