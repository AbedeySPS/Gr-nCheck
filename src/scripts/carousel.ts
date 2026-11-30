/**
 * Wisch-Karussell (Handy) — Referenz-Logik aus der Spezifikation Handy-Funktionen, Abschnitt 4.
 *
 * Markup:
 *   <div data-carousel>
 *     <ol data-carousel-track> …Karten… </ol>
 *     <CarouselControls />   (Punkte mit data-carousel-dot, Hinweis mit data-carousel-hint)
 *   </div>
 *
 * Das Wischen selbst ist reines CSS (scroll-snap). Hier nur:
 * - aktiver Punkt folgt der Scroll-Position, Tippen auf einen Punkt scrollt zur Karte
 * - „Wischen für mehr“ blendet nach dem ersten Wischen aus und kommt nicht wieder
 * - Pfeiltasten wechseln die Karte, solange die Liste wirklich scrollt (Handy)
 * Kein Autoplay, kein Endlos-Loop.
 */

function initCarousel(root: HTMLElement) {
  const track = root.querySelector<HTMLElement>('[data-carousel-track]');
  if (!track || track.dataset.carouselReady) return;
  track.dataset.carouselReady = 'true';

  const items = Array.from(track.children) as HTMLElement[];
  const dots = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-carousel-dot]'));
  const hint = root.querySelector<HTMLElement>('[data-carousel-hint]');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let active = 0;
  let hintGone = false;
  let frame = 0;

  const startOffset = () => parseFloat(getComputedStyle(track).paddingLeft) || 0;
  const isScrollable = () => track.scrollWidth > track.clientWidth + 1;

  const setActive = (index: number) => {
    active = index;
    dots.forEach((dot, i) => dot.setAttribute('aria-current', String(i === index)));
  };

  const scrollToIndex = (index: number) => {
    const item = items[Math.max(0, Math.min(items.length - 1, index))];
    if (!item) return;
    track.scrollTo({
      left: item.offsetLeft - startOffset(),
      behavior: reduceMotion.matches ? 'auto' : 'smooth',
    });
  };

  const onScroll = () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      const left = track.scrollLeft + startOffset();
      let closest = 0;
      let distance = Infinity;
      items.forEach((item, i) => {
        const d = Math.abs(item.offsetLeft - left);
        if (d < distance) {
          distance = d;
          closest = i;
        }
      });
      // Am Ende der Reihe ist die letzte Karte aktiv, auch wenn sie nicht ganz links einrastet.
      if (track.scrollLeft + track.clientWidth >= track.scrollWidth - 2) closest = items.length - 1;
      if (closest !== active) setActive(closest);

      if (!hintGone && hint && track.scrollLeft > 8) {
        hintGone = true;
        hint.classList.add('opacity-0');
        hint.setAttribute('aria-hidden', 'true');
      }
    });
  };

  // Fokussierbar (Tastatur) nur, wenn die Liste tatsächlich scrollt.
  const syncFocusable = () => {
    if (isScrollable()) track.setAttribute('tabindex', '0');
    else track.removeAttribute('tabindex');
  };

  track.addEventListener('scroll', onScroll, { passive: true });
  track.addEventListener('keydown', (event) => {
    if (!isScrollable()) return;
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      scrollToIndex(active + 1);
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      scrollToIndex(active - 1);
    }
  });
  dots.forEach((dot, i) => dot.addEventListener('click', () => scrollToIndex(i)));

  syncFocusable();
  window.addEventListener('resize', syncFocusable, { passive: true });
}

export function initCarousels() {
  document.querySelectorAll<HTMLElement>('[data-carousel]').forEach(initCarousel);
}
