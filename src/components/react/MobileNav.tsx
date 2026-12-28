import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Icon from './Icon';
import type { NavItem } from '../../lib/constants';

interface Props {
  navItems: readonly NavItem[];
  /** Weitere Einträge unter einer Trennlinie (So funktioniert's, FAQ, Kontakt) */
  secondaryItems?: NavItem[];
}

/**
 * Handy-Menü: gleitet von rechts ein (250 ms), Hintergrund abgedunkelt.
 * Schließt per Kreuz, Tippen daneben, Wischen nach rechts oder Escape.
 * Solange es offen ist, scrollt die Seite dahinter nicht.
 *
 * Panel per Portal in <body>: der Header nutzt `fixed`, und ein Vorfahr mit
 * Filter/Transform würde das Panel sonst auf Header-Höhe einsperren.
 */
export default function MobileNav({ navItems, secondaryItems = [] }: Props) {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        return;
      }
      // Fokusfalle: Tab und Shift+Tab bleiben im offenen Menü
      if (e.key !== 'Tab') return;
      const panel = panelRef.current;
      if (!panel) return;
      const focusables = Array.from(panel.querySelectorAll<HTMLElement>('a[href], button:not([disabled])'));
      const first = focusables[0];
      const last = focusables.at(-1);
      if (!first || !last) return;
      const current = document.activeElement;
      const outside = !panel.contains(current);
      if (e.shiftKey && (current === first || outside)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (current === last || outside)) {
        e.preventDefault();
        first.focus();
      }
    };
    // Wechsel auf Desktop-Breite (Drehen, Fenster vergrößern): Menü ist dann
    // per lg:hidden unsichtbar — schließen, damit die Scroll-Sperre fällt.
    const desktop = window.matchMedia('(min-width: 64rem)');
    const onBreakpoint = () => {
      if (desktop.matches) setOpen(false);
    };
    const root = document.documentElement;
    const previous = root.style.overflow;
    root.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    desktop.addEventListener('change', onBreakpoint);
    closeRef.current?.focus();
    return () => {
      root.style.overflow = previous;
      window.removeEventListener('keydown', onKey);
      desktop.removeEventListener('change', onBreakpoint);
      if (!desktop.matches) toggleRef.current?.focus({ preventScroll: true });
    };
  }, [open]);

  const close = () => setOpen(false);

  const linkClass =
    'flex min-h-12 items-center rounded-xl px-4 text-lg font-semibold text-ink transition-colors duration-150 hover:bg-mint hover:text-brand';

  const panel = (
    <div className="lg:hidden" inert={!open}>
      {/* Abdunklung */}
      <div
        onClick={close}
        aria-hidden="true"
        className={`fixed inset-0 z-[60] bg-ink/50 transition-opacity duration-[250ms] ease-snappy ${
          open ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
      />
      <div
        ref={panelRef}
        id="mobile-nav-panel"
        role="dialog"
        aria-modal="true"
        aria-label="Menü"
        onTouchStart={(e) => {
          touchStartX.current = e.touches[0]?.clientX ?? null;
        }}
        onTouchEnd={(e) => {
          const start = touchStartX.current;
          const end = e.changedTouches[0]?.clientX;
          if (start !== null && end !== undefined && end - start > 60) close();
          touchStartX.current = null;
        }}
        className={`fixed inset-y-0 right-0 z-[61] flex w-[min(20rem,85vw)] flex-col bg-white shadow-[-8px_0_0_var(--color-signal)] transition-transform duration-[250ms] ease-snappy motion-reduce:transition-none ${
          open ? 'translate-x-0' : 'translate-x-[calc(100%+8px)]'
        }`}
      >
        <div className="flex h-14 items-center justify-end px-4">
          <button
            ref={closeRef}
            type="button"
            onClick={close}
            aria-label="Menü schließen"
            className="flex h-11 w-11 items-center justify-center rounded-lg text-ink transition-colors hover:bg-mint"
          >
            <Icon name="close" className="h-6 w-6" />
          </button>
        </div>

        <nav className="flex flex-1 flex-col overflow-y-auto px-3 pb-6" aria-label="Mobile Navigation">
          {navItems.map((item) => (
            <div key={item.href}>
              <a href={item.href} onClick={close} className={linkClass}>
                {item.label}
              </a>
              {item.children?.map((child) => (
                <a key={child.href} href={child.href} onClick={close} className={`${linkClass} ml-4 text-base! font-medium! text-zinc-700`}>
                  {child.label}
                </a>
              ))}
            </div>
          ))}
          {secondaryItems.length > 0 && <hr className="mx-4 my-3 border-zinc-200" />}
          {secondaryItems.map((item) => (
            <a key={item.href} href={item.href} onClick={close} className={`${linkClass} font-medium! text-zinc-700`}>
              {item.label}
            </a>
          ))}
          <div className="mt-auto px-1 pt-6">
            <a
              href="/anfrage"
              data-cta-quelle="header-mobil"
              data-cta-scroll
              onClick={close}
              className="btn-primary w-full"
            >
              Kostenlos Angebote anfordern
            </a>
          </div>
        </nav>
      </div>
    </div>
  );

  return (
    <>
      <button
        ref={toggleRef}
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Menü öffnen"
        aria-expanded={open}
        aria-controls="mobile-nav-panel"
        className="flex h-11 w-11 items-center justify-center rounded-lg text-ink transition-colors hover:bg-mint lg:hidden"
      >
        <Icon name="menu" className="h-6 w-6" />
      </button>
      {mounted && createPortal(panel, document.body)}
    </>
  );
}
