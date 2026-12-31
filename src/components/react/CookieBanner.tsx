import { useState, useEffect } from 'react';
import { CONSENT_VERSION, needsNewConsent, updateConsentMode } from '../../lib/analytics';

type ConsentState = 'pending' | 'accepted' | 'rejected' | 'custom';

interface CookiePreferences {
  necessary: true;
  analytics: boolean;
  marketing: boolean;
}

const STORAGE_KEY = 'gruencheck_cookie_consent';

function ShieldIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 6 9 17l-5-5" />
    </svg>
  );
}

function Toggle({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`relative w-10 h-6 rounded-full transition-colors duration-200 shrink-0 ${
        checked ? 'bg-brand' : 'bg-zinc-300'
      }`}
    >
      <span
        className={`absolute top-1 left-1 w-4 h-4 rounded-full bg-white shadow transition-transform duration-200 ${
          checked ? 'translate-x-4' : 'translate-x-0'
        }`}
      />
    </button>
  );
}

export default function CookieBanner() {
  const [state, setState] = useState<ConsentState>('pending');
  const [showCustom, setShowCustom] = useState(false);
  const [analyticsEnabled, setAnalyticsEnabled] = useState(false);
  const [marketingEnabled, setMarketingEnabled] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved && !needsNewConsent()) {
      setState(JSON.parse(saved).state);
    } else {
      // Slight delay so the page renders first
      const t = setTimeout(() => setVisible(true), 600);
      return () => clearTimeout(t);
    }
  }, []);

  // Widerruf: Die DSGVO verlangt, dass das Zurücknehmen der Einwilligung so
  // einfach ist wie das Erteilen. Footer und /cookies rufen diese Funktion auf.
  useEffect(() => {
    window.gruencheckOpenConsent = () => {
      try {
        const prefs = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null')?.prefs;
        setAnalyticsEnabled(prefs?.analytics === true);
        setMarketingEnabled(prefs?.marketing === true);
      } catch {
        setAnalyticsEnabled(false);
        setMarketingEnabled(false);
      }
      setState('pending');
      setShowCustom(true);
      setVisible(true);
    };
    return () => {
      delete window.gruencheckOpenConsent;
    };
  }, []);

  function saveConsent(newState: ConsentState, prefs: CookiePreferences) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ state: newState, prefs, version: CONSENT_VERSION }));
    // Synchron mit dem Klick an Google melden — nicht erst über den
    // CustomEvent-Umweg. Sonst verstreicht das wait_for_update-Fenster
    // (500 ms, gesetzt im BaseLayout) bevor die Zustimmung ankommt.
    updateConsentMode({ analytics: prefs.analytics, marketing: prefs.marketing });
    setState(newState);
    setVisible(false);
    window.dispatchEvent(new CustomEvent('gruencheck:consent-updated'));
  }

  function handleAcceptAll() {
    saveConsent('accepted', { necessary: true, analytics: true, marketing: true });
  }

  function handleRejectAll() {
    saveConsent('rejected', { necessary: true, analytics: false, marketing: false });
  }

  function handleSaveCustom() {
    saveConsent('custom', {
      necessary: true,
      analytics: analyticsEnabled,
      marketing: marketingEnabled,
    });
  }

  if (state !== 'pending' || !visible) return null;

  return (
    <div
      className="fixed bottom-0 left-0 right-0 z-50 p-4 md:p-6 animate-fade-in-up"
      role="dialog"
      aria-label="Cookie-Einstellungen"
    >
      <div className="card-offset [--card-shadow:var(--color-sun)] mx-auto max-h-[calc(100dvh-2rem)] max-w-2xl overflow-y-auto border border-zinc-200">

        {!showCustom ? (
          /* ── Default Banner ─────────────────────────────── */
          <div className="p-6 md:p-8">
            <div className="flex items-start gap-4 mb-5">
              <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-mint text-brand">
                <ShieldIcon />
              </div>
              <div>
                <h2 className="mb-1 text-lg font-bold tracking-tight text-ink">
                  Ihre Privatsphäre ist uns wichtig
                </h2>
                <p className="text-sm leading-relaxed text-zinc-600">
                  Sie sollen sich bei uns leicht zurechtfinden. Mit Ihrer Einwilligung sehen wir, was auf der Website gut funktioniert, wo es hakt und welche unserer Anzeigen zu Anfragen führen. Dafür nutzen wir Cookies und Aufzeichnungen von Besuchen. Was Sie in Formulare eintippen, ist darin nicht lesbar. Technisch notwendige Cookies sind immer aktiv.{' '}
                  <a href="/cookies" className="font-medium text-brand underline underline-offset-2 hover:text-brand-deep">
                    Mehr erfahren
                  </a>
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={handleAcceptAll}
                className="btn-primary flex-1 [--btn-shadow:var(--color-signal)]"
              >
                Alle akzeptieren
              </button>
              <button
                type="button"
                onClick={handleRejectAll}
                className="flex flex-1 items-center justify-center gap-2 rounded-lg border-2 border-brand bg-white px-6 py-3 text-base font-semibold leading-5 text-brand shadow-[5px_5px_0_var(--color-signal)] transition-colors hover:bg-mint active:translate-x-[3px] active:translate-y-[3px] active:shadow-[2px_2px_0_var(--color-signal)]"
              >
                Nur notwendige
              </button>
              <button
                type="button"
                onClick={() => setShowCustom(true)}
                className="flex-1 rounded-lg px-5 py-3 text-base font-semibold leading-5 text-zinc-600 transition-colors hover:bg-mint hover:text-brand active:scale-[0.98]"
              >
                Einstellungen
              </button>
            </div>
          </div>
        ) : (
          /* ── Custom Settings ────────────────────────────── */
          <div className="p-6 md:p-8">
            <button
              type="button"
              onClick={() => setShowCustom(false)}
              className="mb-5 flex items-center gap-1.5 text-xs font-medium text-zinc-500 transition-colors hover:text-brand"
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M15 18l-6-6 6-6" />
              </svg>
              Zurück
            </button>

            <h2 className="mb-5 text-lg font-bold tracking-tight text-ink">Cookie-Einstellungen</h2>

            <div className="space-y-4 mb-6">
              {/* Necessary */}
              <div className="flex items-start justify-between gap-4 rounded-xl border border-zinc-200 bg-white p-4">
                <div>
                  <p className="mb-1 text-sm font-semibold text-ink">Technisch notwendig</p>
                  <p className="text-xs leading-relaxed text-zinc-600">
                    Für die Grundfunktionen der Website erforderlich. Können nicht deaktiviert werden.
                  </p>
                </div>
                <div className="mt-0.5 flex h-6 w-10 shrink-0 items-center justify-center rounded-full bg-mint-strong">
                  <span className="text-brand">
                    <CheckIcon />
                  </span>
                </div>
              </div>

              {/* Analytics */}
              <div className="flex items-start justify-between gap-4 rounded-xl border border-zinc-200 bg-white p-4">
                <div>
                  <p className="mb-1 text-sm font-semibold text-ink">Analyse-Cookies</p>
                  <p className="text-xs leading-relaxed text-zinc-600">
                    Zeigen uns, wo Besucher gut zurechtkommen und wo nicht (Google Analytics und PostHog). Dazu gehören Aufzeichnungen, wie eine Seite bedient wird, etwa durch Klicken und Scrollen. Was Sie in Formulare eintippen, ist darin nicht lesbar.
                  </p>
                </div>
                <Toggle checked={analyticsEnabled} onChange={setAnalyticsEnabled} />
              </div>

              {/* Marketing */}
              <div className="flex items-start justify-between gap-4 rounded-xl border border-zinc-200 bg-white p-4">
                <div>
                  <p className="mb-1 text-sm font-semibold text-ink">Marketing-Cookies</p>
                  <p className="text-xs leading-relaxed text-zinc-600">
                    Zeigen uns, welche unserer Anzeigen zu einer Anfrage führen (Google Ads über Google Tag Manager).
                  </p>
                </div>
                <Toggle checked={marketingEnabled} onChange={setMarketingEnabled} />
              </div>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={handleSaveCustom}
                className="btn-primary flex-1 [--btn-shadow:var(--color-signal)]"
              >
                Einstellungen speichern
              </button>
              <button
                type="button"
                onClick={handleAcceptAll}
                className="flex flex-1 items-center justify-center gap-2 rounded-lg border-2 border-brand bg-white px-6 py-3 text-base font-semibold leading-5 text-brand shadow-[5px_5px_0_var(--color-signal)] transition-colors hover:bg-mint active:translate-x-[3px] active:translate-y-[3px] active:shadow-[2px_2px_0_var(--color-signal)]"
              >
                Alle akzeptieren
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
