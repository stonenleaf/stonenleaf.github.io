/* ---------- iPhone and iPad: stop exactly at each section ----------
   Safari stops the page by itself, as Android does, but it needs help in three places:
   1. A section longer than the screen also needs a stop at its end.
   2. Wherever a page has stops, Safari cuts every swipe short. Deep inside a long section the stops are switched off, so it scrolls freely.
   3. A link or a button that moves the page can be pulled back to the last stop. The stops are off while the page moves. */
if (CSS.supports('-webkit-touch-callout', 'none') && matchMedia('(pointer:coarse)').matches) {
  const root = document.documentElement, all = [...document.querySelectorAll('main>section')], ends = new Map, probe = document.createElement('i');
  root.classList.add('ios'); probe.style.cssText = 'position:absolute;top:0;width:0;height:100lvh;visibility:hidden;pointer-events:none'; document.body.append(probe);
  for (const s of all) { const m = document.createElement('i'); m.className = 'stop'; m.hidden = true; m.setAttribute('aria-hidden', 'true'); s.append(m); ends.set(s, m) }
  const measure = () => { for (const [s, m] of ends) m.hidden = s.offsetHeight <= probe.offsetHeight + 48 };
  const sized = new ResizeObserver(measure); all.forEach(s => sized.observe(s)); measure();

  const free = on => root.classList.toggle('free', on), afterPaint = f => requestAnimationFrame(() => requestAnimationFrame(f));
  let touching = false, timer = 0, fixes = 0, seen = -1, going = 0;
  const later = (ms = 110) => { clearTimeout(timer); timer = setTimeout(rest, ms) };
  // the page has come to rest: is it where it should be?
  function rest() {
    const typing = document.activeElement?.matches('input:not([type=range],[type=checkbox],[type=radio],[type=file]),textarea,select');
    if (touching || typing || document.querySelector('dialog[open]') || (window.visualViewport?.scale || 1) > 1.01) return;
    // still means the same place twice in a row, and a move that has reported its end
    if (going > performance.now() || scrollY !== seen) { seen = scrollY; return later() }
    const y = scrollY, vh = innerHeight, room = root.scrollHeight - vh; if (y <= 2 || y >= room - 2) { fixes = 0; return free(false) }
    const at = all.map(s => { const top = s.getBoundingClientRect().top + y; return { top, end: ends.get(s).hidden ? top : top + s.offsetHeight - vh } });
    const long = at.find(q => q.end > q.top && y >= q.top - 2 && y <= q.end + 2);
    if (long) { fixes = 0; return free(y - long.top > vh * .5 && long.end - y > vh * 2) }
    const to = at.flatMap(q => [q.top, q.end]).reduce((a, b) => Math.abs(b - y) < Math.abs(a - y) ? b : a);
    if (Math.abs(to - y) < 24 || fixes++ > 1) { fixes = 0; return free(false) }
    move(() => nativeTo.call(window, { top: Math.min(to, room), behavior: still ? 'instant' : 'smooth' }));
  }
  const nativeTo = window.scrollTo, nativeBy = window.scrollBy, nativeInto = Element.prototype.scrollIntoView;
  const move = f => { free(true); clearTimeout(timer); going = performance.now() + 2500; afterPaint(() => { f(); later(500) }) };
  if ('onscrollend' in window) addEventListener('scrollend', () => { going = 0; later() }); else addEventListener('scroll', () => { if (going) going = performance.now() + 250 }, { passive: true });
  window.scrollBy = function (...a) { move(() => nativeBy.apply(window, a)) };
  Element.prototype.scrollIntoView = function (...a) { move(() => nativeInto.apply(this, a)) };
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]'); if (!a || e.defaultPrevented) return; e.preventDefault();
    const to = a.hash.length > 1 && document.getElementById(a.hash.slice(1)); history.replaceState(null, '', a.hash || location.pathname);
    to ? to.scrollIntoView({ behavior: still ? 'instant' : 'smooth' }) : move(() => nativeTo.call(window, { top: 0, behavior: still ? 'instant' : 'smooth' }));
  });
  addEventListener('scroll', () => later(), { passive: true });
  addEventListener('touchstart', () => { touching = true; going = 0; clearTimeout(timer) }, { passive: true });
  for (const k of ['touchend', 'touchcancel']) addEventListener(k, e => { touching = e.touches.length > 0; if (!touching) later() }, { passive: true });
}
