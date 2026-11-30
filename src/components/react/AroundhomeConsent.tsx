import { CONSENT_TEXT } from '../../lib/aroundhome/shared';

interface AroundhomeConsentProps {
  checked: boolean;
  onChange: (accepted: boolean) => void;
}

/**
 * Freiwillige, nicht vorausgewählte Einwilligung in die Weitergabe an Aroundhome.
 * Ohne Haken bleibt die Anfrage ausschließlich bei GrünCheck.
 * Optisch identisch mit der Datenschutz-Checkbox der Anfrageformulare.
 */
export default function AroundhomeConsent({ checked, onChange }: AroundhomeConsentProps) {
  return (
    <div className="mb-4">
      <label className="flex items-start gap-3 cursor-pointer group">
        <input
          type="checkbox"
          className="peer sr-only"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
        />
        <span
          aria-hidden="true"
          className={`mt-0.5 w-5 h-5 rounded border-2 flex items-center justify-center shrink-0 transition-all peer-focus-visible:ring-2 peer-focus-visible:ring-brand peer-focus-visible:ring-offset-2 ${
            checked
              ? 'bg-brand border-brand text-white'
              : 'border-zinc-300 bg-white group-hover:border-brand'
          }`}
        >
          {checked && (
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
              <path d="M20 6 9 17l-5-5" />
            </svg>
          )}
        </span>
        <span className="text-sm text-zinc-600 leading-relaxed">
          {CONSENT_TEXT}{' '}
          <a
            href="/datenschutz#aroundhome"
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-brand hover:text-brand-deep underline underline-offset-2"
            onClick={(e) => e.stopPropagation()}
          >
            Datenschutzhinweise
          </a>
        </span>
      </label>
    </div>
  );
}
