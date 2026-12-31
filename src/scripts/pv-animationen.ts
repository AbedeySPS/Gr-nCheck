/**
 * Einmalige Animationen der Unterseiten. Sie starten, sobald das Element ganz im Bild ist.
 *
 *   data-lauf data-von="5000|11000"   Zahlen laufen vom Startwert zum Wert, der im HTML steht
 *     data-schritt="100"              Rundung unterwegs (Standard 1)
 *     data-dauer="2000"               Millisekunden (Standard 1400)
 *     data-blaettern                  jede neue Zahl klappt um wie bei einer Anzeigetafel
 *   data-aufspringen                  wird kurz größer und geht zurück
 *   data-balken                       SVG-Balken darin wachsen nacheinander von links
 *   data-zug="neu"                    Strich fährt unter dem Satz entlang und hält unter .mark-sun
 *     data-zug-wende                  Wort hinter .mark-sun: Strich fährt bis dorthin und kommt zurück
 *
 * Im HTML steht immer der echte Endwert. Zwischenwerte erscheinen nur als ::after (global.css),
 * Suchmaschinen und Vorleseprogramme bekommen also nur die richtigen Zahlen.
 * Bei „Bewegung reduzieren“ und ohne JavaScript steht alles sofort im Endzustand.
 */

const SNAPPY = 'cubic-bezier(0.23, 1, 0.32, 1)';
const ZAHL = /\d{1,3}(?:\.\d{3})+|\d+/g;

interface Animation1x {
  /** Startzustand, solange das Element noch unterhalb des Bildschirms liegt */
  vorbereiten: () => unknown;
  starten: () => unknown;
}

function zahlenlauf(el: HTMLElement): Animation1x {
  const ziel = (el.textContent ?? '').trim();
  const bis = (ziel.match(ZAHL) ?? []).map((z) => Number(z.replaceAll('.', '')));
  const von = (el.dataset.von ?? '').split('|').map(Number);
  const schritt = Number(el.dataset.schritt ?? 1);
  const dauer = Number(el.dataset.dauer ?? 1400);
  const blaettern = el.dataset.blaettern !== undefined;

  const zeigen = (anteil: number) => {
    let i = 0;
    const text = ziel.replace(ZAHL, () => {
      const start = von[i] ?? 0;
      const wert = start + ((bis[i] ?? 0) - start) * anteil;
      i += 1;
      return (Math.round(wert / schritt) * schritt).toLocaleString('de-DE', { useGrouping: 'always' });
    });
    if (text === el.dataset.jetzt) return;
    const neu = el.dataset.jetzt !== undefined && anteil > 0;
    el.dataset.jetzt = text;
    if (blaettern && neu) {
      el.animate(
        [{ transform: 'perspective(240px) rotateX(-80deg)' }, { transform: 'perspective(240px) rotateX(0)' }],
        { duration: 180, easing: SNAPPY, pseudoElement: '::after' },
      );
    }
  };

  return {
    vorbereiten: () => zeigen(0),
    starten: () => {
      const beginn = performance.now();
      const bild = (jetzt: number) => {
        const t = Math.min(1, Math.max(0, (jetzt - beginn) / dauer));
        // Blättern gleichmäßig, sonst zum Ende hin langsamer
        zeigen(blaettern ? t : 1 - (1 - t) ** 3);
        if (t < 1) requestAnimationFrame(bild);
        else if (blaettern) setTimeout(() => delete el.dataset.jetzt, 200);
        else delete el.dataset.jetzt;
      };
      zeigen(0);
      requestAnimationFrame(bild);
    },
  };
}

function aufspringen(el: HTMLElement): Animation1x {
  return {
    vorbereiten: () => {},
    starten: () => {
      el.animate(
        [
          { transform: 'scale(1)', easing: SNAPPY },
          { transform: 'scale(1.3)', offset: 0.35, easing: 'cubic-bezier(0.77, 0, 0.175, 1)' },
          { transform: 'scale(1)' },
        ],
        { duration: 900, delay: 300 },
      );
    },
  };
}

function balken(el: HTMLElement): Animation1x {
  const formen = Array.from(el.querySelectorAll<SVGRectElement>('rect'));
  return {
    vorbereiten: () => formen.forEach((r) => (r.style.transform = 'scaleX(0)')),
    starten: () =>
      formen.forEach((r, i) => {
        r.style.transform = '';
        r.animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], {
          duration: 1100,
          delay: i * 180,
          easing: SNAPPY,
          fill: 'backwards',
        });
      }),
  };
}

/** Lesetempo: rund 20 Zeichen pro Sekunde, umgerechnet auf die Schriftgröße (1 Zeichen ≈ 0,55 em) */
const LESETEMPO_EM = 11;

function zug(el: HTMLElement): Animation1x {
  const marke = el.querySelector<HTMLElement>('.mark-sun');
  const wende = el.querySelector<HTMLElement>('[data-zug-wende]');

  return {
    vorbereiten: () => (el.dataset.zug = 'wartet'),
    starten: async () => {
      if (!marke) return;
      // Erst mit der richtigen Schrift stimmen Wortbreiten und Zeilenumbruch
      await document.fonts.ready;

      // Zeilen so vermessen, wie sie gerade umbrechen
      const rahmen = el.getBoundingClientRect();
      const bereich = document.createRange();
      bereich.selectNodeContents(el);
      const zeilen: { links: number; rechts: number; oben: number; hoehe: number }[] = [];
      for (const r of bereich.getClientRects()) {
        if (r.width < 1) continue;
        const zeile = zeilen.find((z) => Math.abs(z.oben - r.top) < r.height / 2);
        if (zeile) {
          zeile.links = Math.min(zeile.links, r.left);
          zeile.rechts = Math.max(zeile.rechts, r.right);
        } else {
          zeilen.push({ links: r.left, rechts: r.right, oben: r.top, hoehe: r.height });
        }
      }

      const halt = marke.getBoundingClientRect();
      const em = parseFloat(getComputedStyle(el).fontSize);
      const dicke = em * 0.15;
      const tempo = (em * LESETEMPO_EM) / 1000; // px pro Millisekunde
      const letzte = zeilen.length - 1;
      const gleise: HTMLElement[] = [];
      const fahrten: globalThis.Animation[] = [];
      let start = 0;

      /** Gleis = sichtbarer Abschnitt einer Zeile, an beiden Enden verschwindet der Strich im „Tunnel“ */
      const gleisBauen = (z: (typeof zeilen)[number], breite: number, laenge: number) => {
        const gleis = document.createElement('span');
        gleis.className = 'zug-gleis';
        gleis.setAttribute('aria-hidden', 'true');
        gleis.style.cssText = `left:${z.links - rahmen.left}px;top:${z.oben - rahmen.top + (z.hoehe - dicke) * 0.88}px;width:${breite}px;height:${dicke}px`;
        const wagen = document.createElement('span');
        wagen.style.width = `${laenge}px`;
        gleis.append(wagen);
        el.append(gleis);
        gleise.push(gleis);
        return wagen;
      };
      const x = (px: number) => `translateX(${px}px)`;

      if (wende) {
        // Alle Zeilen als eine durchgehende Strecke: Jede Zeile zeigt ihren Abschnitt desselben Zuges.
        // So darf das markierte Wort auch umbrechen, der Strich liegt am Ende unter beiden Teilen.
        const teile = Array.from(marke.getClientRects()).filter((r) => r.width > 1);
        const zeileVon = (r: DOMRect) => zeilen.findIndex((z) => Math.abs(z.oben - r.top) < z.hoehe / 2);
        const anfang: number[] = [];
        let strecke = 0;
        for (const z of zeilen) {
          anfang.push(strecke);
          strecke += z.rechts - z.links;
        }
        const erste = teile[0] ? zeileVon(teile[0]) : -1;
        if (!teile[0] || erste < 0) return void (el.dataset.zug = 'fertig');

        const laenge = teile.reduce((summe, r) => summe + r.width, 0);
        const ende = strecke - laenge;
        const ziel = anfang[erste] + teile[0].left - zeilen[erste].links;
        // Lesetempo bis zur letzten Zeile, dort langsamer bis unter das letzte Wort, kurze Pause, zurück
        const anfahrt = anfang[letzte] / tempo;
        const hin = ((strecke - anfang[letzte]) / tempo) * 1.3;
        const pause = 180;
        const zurueck = Math.max(500, (Math.abs(ende - ziel) / tempo) * 1.3);
        const gesamt = anfahrt + hin + pause + zurueck;

        zeilen.forEach((z, i) => {
          const px = (ort: number) => x(ort - anfang[i]);
          fahrten.push(
            gleisBauen(z, z.rechts - z.links, laenge).animate(
              [
                { transform: px(-laenge), easing: 'linear' },
                { transform: px(anfang[letzte] - laenge), offset: anfahrt / gesamt, easing: 'cubic-bezier(0.4, 0.6, 0.6, 1)' },
                { transform: px(ende), offset: (anfahrt + hin) / gesamt },
                { transform: px(ende), offset: (anfahrt + hin + pause) / gesamt, easing: 'cubic-bezier(0.6, 0, 0.3, 1)' },
                { transform: px(ziel) },
              ],
              { duration: gesamt, fill: 'both' },
            ),
          );
        });
      } else {
        zeilen.forEach((z, i) => {
          const breite = (i === letzte ? halt.right : z.rechts) - z.links;
          const wagen = gleisBauen(z, breite, halt.width);

          // Letzte Zeile: gleiches Anfangstempo, dann weich bis zum Halt unter der Markierung
          const strecke = i === letzte ? breite : breite + halt.width;
          fahrten.push(
            wagen.animate([{ transform: x(-halt.width) }, { transform: x(strecke - halt.width) }], {
              duration: (strecke / tempo) * (i === letzte ? 1.5 : 1),
              delay: start,
              easing: i === letzte ? 'cubic-bezier(0.4, 0.6, 0.6, 1)' : 'linear',
              fill: 'both',
            }),
          );
          start += breite / tempo;
        });
      }

      // Danach (oder wenn sich der Umbruch ändert) steht wieder die normale Unterstreichung
      const breiteVorher = rahmen.width;
      const waechter = new ResizeObserver(() => {
        if (Math.abs(el.getBoundingClientRect().width - breiteVorher) > 1) fertig();
      });
      const fertig = () => {
        waechter.disconnect();
        gleise.forEach((g) => g.remove());
        el.dataset.zug = 'fertig';
      };
      waechter.observe(el);
      fahrten.at(-1)?.finished.then(fertig, fertig);
    },
  };
}

const arten: [string, (el: HTMLElement) => Animation1x][] = [
  ['[data-lauf]', zahlenlauf],
  ['[data-aufspringen]', aufspringen],
  ['[data-balken]', balken],
  ['[data-zug]', zug],
];

/** Startpause, damit das Auge zuerst ankommt; was gleichzeitig ins Bild kommt, startet nacheinander */
const PAUSE = 300;
const VERSATZ = 250;

export function initPvAnimationen() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const offen = new Map<Element, Animation1x>();
  const beobachter = new IntersectionObserver(
    (eintraege) => {
      eintraege
        .filter((e) => e.isIntersecting && e.intersectionRatio >= 0.99)
        .forEach((e, i) => {
          beobachter.unobserve(e.target);
          setTimeout(() => offen.get(e.target)?.starten(), PAUSE + i * VERSATZ);
        });
    },
    { threshold: 0.99 },
  );

  for (const [auswahl, bauen] of arten) {
    document.querySelectorAll<HTMLElement>(auswahl).forEach((el) => {
      const animation = bauen(el);
      offen.set(el, animation);
      // Schon Gelesenes (oberhalb) bleibt, wie es ist
      if (el.getBoundingClientRect().bottom < 0) {
        if (el.dataset.zug) el.dataset.zug = 'fertig';
        return;
      }
      animation.vorbereiten();
      beobachter.observe(el);
    });
  }
}

initPvAnimationen();
