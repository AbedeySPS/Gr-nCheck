import { useEffect, useRef, useState } from 'react';
import Icon from './Icon';

interface Eintrag {
  /** id des Abschnitts auf der Seite */
  id: string;
  label: string;
  unter: { id: string; label: string }[];
}

/** Unterkante des Knopfs mit etwas Luft: Hero und Formular müssen darüber bzw. darunter liegen */
const UNTERKANTE = 124;

const text = (el: Element | null) => (el?.textContent ?? '').replace(/\s+/g, ' ').trim();

/** Liest das Verzeichnis aus der Seite, so passt es immer zu den Überschriften */
function leseSeite(): Eintrag[] {
  return [...document.querySelectorAll<HTMLElement>('main section[id]')]
    .map((s) => ({
      id: s.id,
      label: text(s.querySelector('h2')),
      unter: [...s.querySelectorAll<HTMLElement>('[id][data-inhalt]')].map((u) => ({
        id: u.id,
        label: text(u.querySelector('h3, caption') ?? u),
      })),
    }))
    .filter((e) => e.label !== '');
}

/**
 * Knopf „Inhalt“, der als Lasche links unter der Kopfzeile mitläuft. Er öffnet eine Liste mit allen Fragen der Seite,
 * ein Tippen springt dorthin. Die Frage, bei der man gerade ist, ist hervorgehoben.
 *
 * In der Liste steht jeder Abschnitt mit `id` und h2. Unterpunkte brauchen `id` und `data-inhalt`,
 * entweder an der Überschrift oder am Block darum.
 *
 * Er erscheint erst nach dem Hero und verschwindet beim letzten Abschnitt (Anfrage),
 * damit er nie über einem Formular am Ende liegt.
 */
export default function InhaltKnopf() {
  const [eintraege, setEintraege] = useState<Eintrag[]>([]);
  const [offen, setOffen] = useState(false);
  const [sichtbar, setSichtbar] = useState(false);
  const [aktiv, setAktiv] = useState('');
  const wurzel = useRef<HTMLElement>(null);
  const knopf = useRef<HTMLButtonElement>(null);
  const liste = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const gelesen = leseSeite();
    setEintraege(gelesen);
    const ziele = gelesen
      .flatMap((e) => [e.id, ...e.unter.map((u) => u.id)])
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);
    const erstes = ziele[0];
    const ende = document.querySelector('main > section:last-of-type');
    let frame = 0;

    const messen = () => {
      frame = 0;
      const hoehe = window.innerHeight;
      const nachHero = !!erstes && erstes.getBoundingClientRect().top < UNTERKANTE;
      const vorFormular = !ende || ende.getBoundingClientRect().top > UNTERKANTE;
      const zeigen = nachHero && vorFormular;
      setSichtbar(zeigen);
      if (!zeigen) setOffen(false);
      setAktiv([...ziele].reverse().find((z) => z.getBoundingClientRect().top < hoehe * 0.3)?.id ?? erstes?.id ?? '');
    };
    const planen = () => {
      frame ||= requestAnimationFrame(messen);
    };

    messen();
    window.addEventListener('scroll', planen, { passive: true });
    window.addEventListener('resize', planen);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', planen);
      window.removeEventListener('resize', planen);
    };
  }, []);

  useEffect(() => {
    if (!offen) return;
    // Aktuelle Frage in der Liste sichtbar machen, ohne die Seite zu bewegen
    const box = liste.current;
    const link = box?.querySelector<HTMLElement>('[aria-current]');
    if (box && link) box.scrollTop = link.offsetTop - box.clientHeight / 3;

    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setOffen(false);
      knopf.current?.focus();
    };
    const onPointer = (e: PointerEvent) => {
      if (e.target instanceof Node && !wurzel.current?.contains(e.target)) setOffen(false);
    };
    window.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onPointer);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onPointer);
    };
  }, [offen]);

  const link = (id: string, label: string, haupt: boolean) => (
    <a
      href={`#${id}`}
      onClick={() => setOffen(false)}
      aria-current={aktiv === id ? 'location' : undefined}
      className={`flex min-h-11 items-center rounded-xl py-2 pr-3 text-base leading-snug transition-colors duration-150 hover:bg-mint hover:text-brand aria-[current]:bg-mint aria-[current]:text-brand ${
        haupt ? 'pl-3 font-bold text-ink' : 'pl-7 text-zinc-700'
      }`}
    >
      {label}
    </a>
  );

  return (
    <nav
      ref={wurzel}
      aria-label="Inhalt dieser Seite"
      inert={!sichtbar}
      className={`fixed left-0 top-[4.5rem] z-40 transition-[opacity,translate] duration-200 ease-snappy motion-reduce:transition-opacity lg:top-20 ${
        sichtbar ? 'opacity-100' : 'pointer-events-none -translate-x-full opacity-0'
      }`}
    >
      <button
        ref={knopf}
        type="button"
        onClick={() => setOffen((o) => !o)}
        aria-expanded={offen}
        aria-controls="inhalt-liste"
        className="relative flex h-10 items-center gap-2 rounded-r-full border-2 border-l-0 border-brand bg-white pl-3 pr-4 text-[0.9375rem] font-bold text-brand shadow-[3px_3px_0_var(--color-signal)] transition-colors duration-150 before:absolute before:-inset-y-1 before:inset-x-0 hover:bg-mint"
      >
        <Icon name={offen ? 'close' : 'list'} className="h-5 w-5" strokeWidth={2.5} />
        Inhalt
      </button>

      <div
        id="inhalt-liste"
        inert={!offen}
        className={`absolute left-4 top-full mt-3 w-[min(22rem,calc(100vw-2.5rem))] origin-top-left overflow-hidden rounded-[1.25rem] border border-zinc-200 bg-white shadow-[8px_8px_0_var(--color-signal)] transition-[opacity,scale] duration-200 ease-snappy motion-reduce:transition-opacity ${
          offen ? 'opacity-100' : 'pointer-events-none scale-[0.97] opacity-0'
        }`}
      >
        <p className="border-b border-zinc-200 px-5 py-3 text-sm text-zinc-600">Auf dieser Seite</p>
        <div ref={liste} className="relative max-h-[min(40rem,calc(100dvh-13rem))] overflow-y-auto overscroll-contain p-2">
          <ul>
            {eintraege.map((e) => (
              <li key={e.id}>
                {link(e.id, e.label, true)}
                {e.unter.length > 0 && (
                  <ul>
                    {e.unter.map((u) => (
                      <li key={u.id}>{link(u.id, u.label, false)}</li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </nav>
  );
}
