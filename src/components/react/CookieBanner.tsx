import { useState, useEffect } from 'react';
import { updateConsentMode } from '../../lib/analytics';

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
        checked ? 'bg-emerald-500' : 'bg-zinc-300'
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
    if (saved) {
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
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ state: newState, prefs }));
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
      <div className="max-w-2xl mx-auto bg-white rounded-[1.75rem] shadow-[0_24px_80px_-16px_rgba(0,0,0,0.18)] border border-zinc-100 overflow-hidden">

        {!showCustom ? (
          /* ── Default Banner ─────────────────────────────── */
          <div className="p-6 md:p-8">
            <div className="flex items-start gap-4 mb-5">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600 shrink-0 mt-0.5">
                <ShieldIcon />
              </div>
              <div>
                <h2 className="text-base font-bold text-zinc-900 mb-1">
                  Ihre Privatsphäre ist uns wichtig
                </h2>
                <p className="text-sm text-zinc-500 leading-relaxed">
                  Wir verwenden Cookies, um die Website zu betreiben und zu verbessern. Technisch notwendige Cookies sind immer aktiv. Analyse- und Marketing-Cookies helfen uns, die Nutzung zu verstehen und den Erfolg unserer Werbung zu messen — diese setzen wir nur mit Ihrer Einwilligung.{' '}
                  <a href="/cookies" className="text-emerald-700 hover:text-emerald-800 underline underline-offset-2">
                    Mehr erfahren
                  </a>
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5">
              <button
                type="button"
                onClick={handleAcceptAll}
                className="flex-1 flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-emerald-700 text-white text-sm font-bold hover:bg-emerald-800 active:scale-[0.98] transition-all"
              >
                <CheckIcon />
                Alle akzeptieren
              </button>
              <button
                type="button"
                onClick={handleRejectAll}
                className="flex-1 px-5 py-3 rounded-xl border-2 border-zinc-200 text-zinc-700 text-sm font-semibold hover:border-zinc-300 hover:bg-zinc-50 active:scale-[0.98] transition-all"
              >
                Nur notwendige
              </button>
              <button
                type="button"
                onClick={() => setShowCustom(true)}
                className="flex-1 px-5 py-3 rounded-xl text-zinc-500 text-sm font-medium hover:text-zinc-700 hover:bg-zinc-50 active:scale-[0.98] transition-all"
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
              className="flex items-center gap-1.5 text-xs text-zinc-500 hover:text-zinc-600 transition-colors mb-5"
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M15 18l-6-6 6-6" />
              </svg>
              Zurück
            </button>

            <h2 className="text-base font-bold text-zinc-900 mb-5">Cookie-Einstellungen</h2>

            <div className="space-y-4 mb-6">
              {/* Necessary */}
              <div className="flex items-start justify-between gap-4 p-4 rounded-xl bg-zinc-50 border border-zinc-100">
                <div>
                  <p className="text-sm font-semibold text-zinc-800 mb-1">Technisch notwendig</p>
                  <p className="text-xs text-zinc-500 leading-relaxed">
                    Für die Grundfunktionen der Website erforderlich. Können nicht deaktiviert werden.
                  </p>
                </div>
                <div className="w-10 h-6 rounded-full bg-emerald-100 flex items-center justify-center shrink-0 mt-0.5">
                  <span className="text-emerald-600">
                    <CheckIcon />
                  </span>
                </div>
              </div>

              {/* Analytics */}
              <div className="flex items-start justify-between gap-4 p-4 rounded-xl bg-zinc-50 border border-zinc-100">
                <div>
                  <p className="text-sm font-semibold text-zinc-800 mb-1">Analyse-Cookies</p>
                  <p className="text-xs text-zinc-500 leading-relaxed">
                    Helfen uns zu verstehen, wie Besucher die Website nutzen (Google Analytics).
                  </p>
                </div>
                <Toggle checked={analyticsEnabled} onChange={setAnalyticsEnabled} />
              </div>

              {/* Marketing */}
              <div className="flex items-start justify-between gap-4 p-4 rounded-xl bg-zinc-50 border border-zinc-100">
                <div>
                  <p className="text-sm font-semibold text-zinc-800 mb-1">Marketing-Cookies</p>
                  <p className="text-xs text-zinc-500 leading-relaxed">
                    Ermöglichen die Messung des Erfolgs unserer Werbekampagnen (Google Ads über Google Tag Manager).
                  </p>
                </div>
                <Toggle checked={marketingEnabled} onChange={setMarketingEnabled} />
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5">
              <button
                type="button"
                onClick={handleSaveCustom}
                className="flex-1 flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-emerald-700 text-white text-sm font-bold hover:bg-emerald-800 active:scale-[0.98] transition-all"
              >
                Einstellungen speichern
              </button>
              <button
                type="button"
                onClick={handleAcceptAll}
                className="flex-1 px-5 py-3 rounded-xl border-2 border-zinc-200 text-zinc-700 text-sm font-semibold hover:border-zinc-300 hover:bg-zinc-50 active:scale-[0.98] transition-all"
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
