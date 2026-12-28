// Address of the picture service. It holds no keys and takes requests only from this page.
const PICTURE_SERVICE = 'https://picture-r35hryj45a-el.a.run.app';
const PHONE = '971504623427';

const $ = s => document.querySelector(s), cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const sm = (a, b, v) => { const t = cl((v - a) / (b - a)); return t * t * (3 - 2 * t) };
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const wa = t => `https://wa.me/${PHONE}?text=${encodeURIComponent(t)}`;
const aed = n => 'AED ' + Math.round(n).toLocaleString('en-US');

/* ---------- prices: the only place a price is worked out ---------- */
const N = {
  'clear-old': ['Cut and clear the old lawn and plants, roots too', 'm²', 'clearing the old lawn and plants'], 'waste-green': ['Load and take away the green waste', 'm²', 'taking away the green waste'], 'lift-paving': ['Lift the old paving', 'm²', 'lifting the old paving'], 'waste-paving': ['Load and take away the old paving', 'm²', 'taking away the old paving'], 'tree-out': ['Take out a tree with its stump, 3 to 5 m', 'each', 'taking out the trees'], 'tree-out-big': ['Take out a tree with its stump, 5 to 8 m', 'each', 'taking out the tall trees'], 'level-ground': ['Level the ground and clean up', 'm²', 'levelling the ground'],
  'stone-path': ['Natural stone pathway', 'm²'],
  'porcelain-paving': ['Porcelain paving', 'm²'], 'natural-lawn': ['Natural lawn, with new soil and feed', 'm²', 'Natural lawn'], 'planting-bed-soil': ['Planting beds, with new soil and feed', 'm²', 'Planting beds'],
  'drip-irrigation': ['Drip irrigation', 'm²'], 'drip-fixed': ['Irrigation controller and connection', ''], 'bougainvillea': ['Bougainvillea', 'each'], 'hibiscus': ['Hibiscus', 'each'], 'arabian-jasmine-mogra': ['Arabian jasmine', 'each'],
  'fountain-grass': ['Fountain grass', 'each'], 'desert-rose': ['Desert rose', 'each'], 'garden-light': ['Garden light', 'each'], 'water-feature': ['Free-standing fountain, with pump', 'each']
};
// Trees come first in every list, then the plants for a room and their pots. Names and sizes sit beside the prices.
const UNIT = { 'm²': ' m²', m: ' m' }, amount = (id, q) => q + (UNIT[N[id][1]] || '');
for (const k in FEATURES) N[k] = FEATURES[k];
const nameSize = t => `${t[0]}, ${t[1]}`;
N['green-wall'] = ['Leafy wall, planted', 'm²', 'leafy wall'];
for (const k in TREES) N[k] = [nameSize(TREES[k]), 'each', TREES[k][0]];
for (const k in FLOWERS) N[k] = [nameSize(FLOWERS[k]), 'each', (FLOWERS[k][1].startsWith('box') ? 'box of ' : '') + FLOWERS[k][0]];
for (const k in ROOM) N[k] = [nameSize(ROOM[k]), 'each', ROOM[k][0]];
for (const k in POTS) N[k] = [POTS[k], 'each', 'Pots'];
// Every line belongs to one of these groups, so the team can price and picture any part on its own.
const KINDS = ['Works and finishes', 'Plants and pots', 'Lighting', 'Furniture', 'Delivery'], LAMP = /^(garden-light|light-|pendant|wall-lamp|table-lamp|floor-lamp|ceiling-spot|led-strip)/, SEAT = new Set(['lounge-set', 'dining-out', 'sun-lounger', 'bench-out', 'sofa', 'armchair', 'coffee-table', 'sideboard', 'rug', 'bed', 'bedside-table', 'desk', 'dining-in']), INDOOR = new Set(['wood-wall', 'wall-shelf', 'shelf-unit', 'plant-stand', 'pendant', 'wall-lamp', 'table-lamp', 'floor-lamp', 'ceiling-spot', 'led-strip', 'sofa', 'armchair', 'coffee-table', 'sideboard', 'rug', 'bed', 'bedside-table', 'desk', 'dining-in']);
const kindOf = k => k === 'setup' ? 4 : LAMP.test(k) ? 2 : SEAT.has(k) ? 3 : k in TREES || k in FLOWERS || k in ROOM || k in POTS || k === 'green-wall' || ['bougainvillea', 'hibiscus', 'arabian-jasmine-mogra', 'fountain-grass', 'desert-rose'].includes(k) ? 1 : 0;
const isIn = k => k in ROOM || k in POTS || INDOOR.has(k);
const AREAS = ['stone-path', 'porcelain-paving', 'natural-lawn', 'planting-bed-soil'];
const PLACE = {}; Object.keys(N).forEach((id, i) => { PLACE[id] = i }); // the order of the lines in a list
function quote(cart) {
  const lines = [];
  for (const id of Object.keys(cart).concat(cart['drip-irrigation'] > 0 ? 'drip-fixed' : []).sort((a, b) => kindOf(a) - kindOf(b) || PLACE[a] - PLACE[b])) {
    const q = cart[id] || 0;
    if (id === 'drip-fixed') { if (cart['drip-irrigation'] > 0) lines.push({ id, q: 1, unit: PRICES[id], sum: PRICES[id] }); continue }
    if (q > 0) lines.push({ id, q, unit: PRICES[id], sum: q * PRICES[id] + (PRICES[id + '-fixed'] || 0) });
  }
  if (!lines.length) return { lines, net: 0, vat: 0, total: 0 };
  const area = AREAS.reduce((s, a) => s + (cart[a] || 0), 0);
  const visit = lines.every(l => isIn(l.id)) ? PRICES['visit-in'] : PRICES.setup.filter(b => area >= b[0]).pop()[1];
  lines.push({ id: 'setup', q: 1, unit: visit, sum: visit });
  const net = lines.reduce((s, l) => s + l.sum, 0), vat = Math.round(net * PRICES.vat / 100);
  return { lines, net, vat, total: net + vat };
}
const nameOf = l => l.id === 'setup' ? 'Delivery and set-up' : N[l.id][0];
const qtyOf = l => l.id === 'setup' || !N[l.id][1] ? '' : PRICES[l.id + '-fixed'] ? `about ${l.q} m²` : UNIT[N[l.id][1]] ? `${amount(l.id, l.q)} at ${aed(l.unit)} per ${N[l.id][1]}` : `${l.q} at ${aed(l.unit)} each`;
const grouped = (Q, line, head, join = (h, l) => h + l) => { const many = new Set(Q.lines.map(l => kindOf(l.id))).size > 2; let was = -1; return Q.lines.map(l => { const k = kindOf(l.id), h = many && k !== was ? head(KINDS[k]) : ''; was = k; return join(h, line(l)) }) };
const rowsOf = cart => quote(cart).lines.filter(l => l.id !== 'setup'), lineHTML = l => `<div class="ln"><span>${nameOf(l)}</span><b>${aed(l.sum)}</b>${qtyOf(l) ? `<small>${qtyOf(l)}</small>` : ''}</div>`, lineText = l => `${nameOf(l)}${qtyOf(l) ? ', ' + amount(l.id, l.q) : ''}: ${aed(l.sum)}`;
// M is what is over the budget: it stands in a part of its own, in orange, and still counts in the total.
const within = (Q, M) => M ? { ...Q, lines: Q.lines.filter(l => !M.ids.includes(l.id)) } : Q;
const linesHTML = (Q, M) => grouped(within(Q, M), lineHTML, t => `<p class="kd">${t}</p>`).join('') + (M ? `<div class="mkd ov"><p class="kd">Over your budget</p>${rowsOf(M.cart).map(lineHTML).join('')}</div>` : '') +
  `<div class="ln"><span>VAT, ${PRICES.vat}%</span><b>${aed(Q.vat)}</b></div><div class="ln T"><span>Approximate total</span><b>${aed(Q.total)}</b></div>`;
const linesText = (Q, M) => grouped(within(Q, M), lineText, t => `\n*${t}*\n`).join('\n').replace(/\n\n\n?/g, '\n\n').trim() + (M ? `\n\n*Over the budget*\n${rowsOf(M.cart).map(lineText).join('\n')}` : '') + `\n\nVAT: ${aed(Q.vat)}\nApproximate total: ${aed(Q.total)}`;

/* ---------- opening words ---------- */
const say = $('#say');
say.innerHTML = say.textContent.trim().split(' ').map(w => `<span class="w">${w}</span>`).join(' ');
const words = [...say.children];

/* ---------- dawn to night ---------- */
const TIMES = ['Dawn', 'Morning', 'Midday', 'Dusk', 'Night'], skies = document.querySelectorAll('.day>img');
// the light of each hour on the words: [the letters, the glow that drifts across them], as red, green, blue
const TINTS = [[[255, 241, 237], [255, 214, 206]], [[255, 250, 240], [255, 233, 192]], [[255, 255, 255], [255, 247, 222]], [[255, 241, 226], [255, 207, 160]], [[240, 246, 255], [188, 217, 250]]];
const sun = $('#sun'), orb = $('#orb'), day = $('#day');
let toured = still, grab = null, at = 0, want = 0, gliding = 0;
function setDay(v) {
  v = cl(v, 0, 100); sun.value = v; const t = v / 100;
  orb.setAttribute('cx', (1 - t) ** 2 * 10 + 2 * (1 - t) * t * 280 + t * t * 550); orb.setAttribute('cy', (1 - t) ** 2 * 78 - 2 * (1 - t) * t * 52 + t * t * 78);
  const at = t * (TIMES.length - 1); skies.forEach((s, i) => s.style.opacity = i ? sm(i - .85, i - .15, at) : 1);
  const h = Math.min(3, Math.floor(at)); [0, 1].forEach(g => day.style.setProperty('--t' + g, `rgb(${TINTS[h][g].map((c, i) => Math.round(c + (TINTS[h + 1][g][i] - c) * (at - h)))})`));
  const n = TIMES[Math.round(at)];
  $('#orbh').setAttribute('cx', orb.getAttribute('cx')); $('#orbh').setAttribute('cy', orb.getAttribute('cy')); [...$('#hrs').children].forEach(b => b.classList.toggle('on', b.textContent === n));
  if ($('#dayw').textContent !== n) $('#dayw').textContent = n; sun.setAttribute('aria-valuetext', n);
}
// the light never jumps: it travels slowly to where it is sent, and settles on one of the five hours
function glide(slow = 700) {
  if (still) return setDay(at = want); cancelAnimationFrame(gliding); let then = performance.now();
  const step = now => { const d = Math.min(50, now - then); then = now; at += (want - at) * (1 - Math.exp(-d / slow)); if (Math.abs(want - at) < .15) { at = want; setDay(at); return } setDay(at); gliding = requestAnimationFrame(step) };
  gliding = requestAnimationFrame(step);
}
const hourAt = v => Math.round(v / 25) * 25, sendTo = v => { toured = true; want = v; glide() };
// the first time it comes into view, one day passes by itself, from dawn to dusk
function tour() {
  if (toured) return; toured = true; const from = performance.now(), run = now => { if (grab !== null || want) return; const t = cl((now - from) / 12000); setDay(at = 100 * (t < .5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2)); if (t < 1) gliding = requestAnimationFrame(run); else want = at }; gliding = requestAnimationFrame(run);
}
$('#hrs').innerHTML = TIMES.map((t, i) => `<button type="button" data-v="${i * 25}">${t}</button>`).join('');
$('#hrs').onclick = e => { if (e.target.dataset.v) { cancelAnimationFrame(gliding); sendTo(+e.target.dataset.v) } };
sun.oninput = () => { const v = +sun.value; cancelAnimationFrame(gliding); sendTo(v) };
// only the sun itself can be dragged
$('#orbh').addEventListener('pointerdown', e => { cancelAnimationFrame(gliding); toured = true; want = at; grab = e.clientX - $('.arc').getBoundingClientRect().left - at / 100 * $('.arc').offsetWidth; e.preventDefault() });
addEventListener('pointermove', e => { if (grab === null) return; const r = $('.arc').getBoundingClientRect(); want = cl((e.clientX - r.left - grab) / r.width * 100, 0, 100); glide(380) });
['pointerup', 'pointercancel'].forEach(n => addEventListener(n, () => { if (grab !== null) { grab = null; want = hourAt(want); glide() } }));

/* ---------- five gardens ---------- */
const G = [
  ['Dawn', 'dawn', 'First light on the path, before the day begins.', [['Date palms', 'For height, and a skyline of your own.'], ['Ghaf', 'For shade, from the national tree of the UAE.'], ['Frangipani', 'For scent, close to where you sit.'], ['Bougainvillea', 'For colour, right through the heat.']], 'Trees and flowers', 'The plants we choose for height, shade, scent and colour.', 'See the plants'],
  ['Morning', 'morning', 'Built from the ground up.', [['Base', 'The part you never see matters most: firm, level ground, with a gentle slope to carry water away from the house.'], ['Stone', 'Patios, paths and walls with weight and warmth, in local and recycled materials where they suit.'], ['Planting', 'Good soil first. Then plants that love the sun, with mulch to keep their roots cool.'], ['Irrigation', 'Drip lines water the roots. Smart controllers look after the larger areas, so less goes to waste.']], 'Groundwork and planting', 'What goes in first: a firm base, stone, good soil and drip irrigation.', 'See the groundwork'],
  ['Midday', 'midday', 'Still above, busy below.', [['Form', 'A fountain, a pond or a wall of falling water. We draw it to suit your garden.'], ['Shell', 'It all rests on a watertight shell. Get that right, and the rest can be beautiful.'], ['Flow', 'A pump lifts the same water again and again. The sound of it falling is your reward.'], ['Clarity', 'Filters catch the dust. Water lilies shade the surface, which helps keep algae down.']], 'Fountains and ponds', 'How moving water is shaped, sealed and kept clear.', 'See the water'],
  ['Dusk', 'sunset', 'Made for long evenings.', [['Setting', 'Placed for the view, the breeze and the short walk from the kitchen.'], ['Shade', 'The sun moves, so we plan the shade. Your seat stays cooler when it matters.'], ['Barbecue', 'Counter space, storage and lighting, all built in. The cook never misses the party.'], ['Hidden lines', 'Power and water belong under the paving. The best cables are the ones you never see.']], 'Outdoor kitchens and seating', 'Where to sit, how it stays shaded, and what is built into the barbecue.', 'See the kitchen'],
  ['Night', 'night', 'Light only where it matters.', [['Layers', 'Low for the steps. Up into the palms. Close to the wall, to bring out the stone.'], ['Energy', 'Energy-efficient lights, for more glow and less power.'], ['Control', 'Smart lighting, so the garden is ready for the evening when you are.'], ['Sound', 'Music and light, planned as one, so the mood arrives all at once.']], 'Garden lighting', 'Light for steps, palms and walls, with smart control and sound.', 'See the lighting']];
// which step of its journey each note opens (gardens.js)
const INTO = { dawn: [5, 2, 1, 4], morning: [3, 4, 5, 6], midday: [2, 3, 4, 5], sunset: [1, 2, 3, 5], night: [2, 'keep', 6, 7] }; let steps5;
const rail = $('#rail'), dlg = $('#dlg'); let moved = 0, down = null;
rail.innerHTML = G.map((g, i) => `<button class="look" data-i="${i}" aria-label="${g[0]}. ${g[4]}. ${g[5]} ${g[6]}"><img src="img/g-${g[1]}.webp" alt="" loading="lazy" draggable="false"><b>${g[0]}</b><span class="lk"><strong>${g[4]}</strong><em>${g[5]}</em><i>${g[6]}<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 10h13M11 5l5 5-5 5"/></svg></i></span></button>`).join('');
rail.addEventListener('pointerdown', e => { moved = 0; if (e.pointerType === 'mouse') down = [e.clientX, rail.scrollLeft] });
addEventListener('pointermove', e => { if (!down) return; moved = e.clientX - down[0]; if (Math.abs(moved) > 6) rail.classList.add('drag'); rail.scrollLeft = down[1] - moved });
addEventListener('pointerup', () => { down = null; rail.classList.remove('drag') });
rail.addEventListener('click', e => {
  const b = e.target.closest('.look'); if (!b || Math.abs(moved) > 6) return; const g = G[b.dataset.i];
  dlg.innerHTML = `<button class="x" aria-label="Close"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6"><path d="m4 4 12 12M16 4 4 16"/></svg></button><div class="dv"><img src="img/g-${g[1]}.webp" alt="The garden at ${g[0].toLowerCase()}"><div class="dt"><h2>${g[0]}</h2><p class="lead"><strong>${g[4]}.</strong> ${g[2]}</p><dl>${g[3].map((r, k) => `<div data-s="${INTO[g[1]][k]}"><dt><button>${r[0]}<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="M3 10h13M11 5l5 5-5 5"/></svg></button></dt><dd>${r[1]}</dd></div>`).join('')}</dl><button class="go k jgo">See how we do it, step by step</button></div></div>`;
  dlg.showModal(); document.body.style.overflow = 'hidden'; dlg.querySelector('.x').onclick = () => dlg.close();
  dlg.querySelector('.dt').onclick = async e => {
    const to = e.target.closest('[data-s], .jgo'); if (!to) return;
    try { if (!window.journey) await (steps5 ||= part('gardens.js', 60)) } catch { steps5 = null; return }
    if (dlg.open && to.isConnected) journey(g[1], g[0], to.dataset.s === 'keep' ? 'keep' : to.dataset.s ? +to.dataset.s : null, to.closest('.jgo') || to.querySelector('button'));
  };
  if (!window.journey) (steps5 ||= part('gardens.js', 60)).catch(() => steps5 = null);
});
dlg.addEventListener('close', () => document.body.style.overflow = ''); // a click on the blurred page around the card closes it
dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close() });

/* ---------- see it before we build it ---------- */
const see = $('.see'), sheet = $('#sheet'), area = $('#area'), bandCols = [...$('.bi').children];
// Three pictures of the same view lie on top of each other: garden, 3D, drawing. The upper two are cut at a moving edge,
// a share of the width. Only positions change, so the phone's graphics chip does all the work.
const cuts = [$('#ca'), $('#cb')], GO = 'cubic-bezier(.65,0,.2,1)', THIRDS = [.34, .66], shift = v => [`translateX(${(v - 1) * 100}%)`, `translateX(${(1 - v) * 100}%)`];
let edges = [1, 1], runs = [], showing = 0, seen = false, pull = null;
const place3 = () => cuts.forEach((c, i) => { const [box, pic] = shift(edges[i]); c.style.transform = box; c.firstElementChild.style.transform = pic });
const lights = k => bandCols.forEach((c, i) => c.classList.toggle('on', k === 3 || i === k));
const ready3 = on => { area.classList.toggle('ready', on); $('#hint').classList.toggle('on', on && !area.dataset.used) };
// moves both edges and says whether it got there
async function sweep(to, ms, me) {
  // a move that is still going on hands over where it is
  if (runs.length) { edges = cuts.map(c => 1 + new DOMMatrix(getComputedStyle(c).transform).m41 / c.offsetWidth); runs.forEach(r => r.cancel()); runs = [] }
  const from = edges; edges = to; place3(); if (still || !ms) return true;
  const mine = runs = cuts.flatMap((c, i) => { const a = shift(from[i]), b = shift(to[i]); return [c, c.firstElementChild].map((e, n) => e.animate({ transform: [a[n], b[n]] }, { duration: ms, easing: GO })) });
  try { await Promise.all(mine.map(r => r.finished)) } catch { return false }
  if (runs === mine) runs = []; return me === showing;
}
const STEPS = [[1, 1], [0, 1], [0, 0]], rest3 = ms => new Promise(r => setTimeout(r, ms));
// it plays once by itself when it comes into view; Drawing, 3D and Garden can then be chosen
async function showIt() {
  const me = ++showing; if (still) { await sweep(THIRDS, 0, me); lights(3); return ready3(true) }
  await Promise.race([Promise.allSettled([...sheet.querySelectorAll('img')].map(i => i.decode())), rest3(4000)]); await rest3(900);
  for (const k of [1, 2]) { if (me !== showing) return; lights(k); if (!await sweep(STEPS[k], 1700, me)) return; await rest3(1000) }
  if (me !== showing) return; lights(3); if (await sweep(THIRDS, 1400, me)) ready3(true);
}
bandCols.forEach((c, i) => c.onclick = () => { seen = true; const me = ++showing; ready3(false); lights(i); sweep(STEPS[i], 1100, me) });
area.addEventListener('pointerdown', e => { if (!area.classList.contains('ready')) return; const v = e.clientX / area.clientWidth; pull = Math.abs(v - edges[0]) < Math.abs(v - edges[1]) ? 0 : 1 });
addEventListener('pointermove', e => {
  if (pull === null) return; const v = cl(e.clientX / area.clientWidth, .02, .98); if (!area.dataset.used) { area.dataset.used = 1; ready3(true) }
  edges = pull ? [Math.min(edges[0], v - .04), v] : [v, Math.max(edges[1], v + .04)]; place3();
});
['pointerup', 'pointercancel'].forEach(n => addEventListener(n, () => pull = null));

/* ---------- picture your space ---------- */
const store = { get() { try { return JSON.parse(localStorage.snl || '{}') } catch { return {} } }, set(o) { try { localStorage.snl = JSON.stringify({ ...store.get(), ...o }) } catch { } } };
/* ---------- waiting ---------- */
// how many seconds each thing takes. It learns from this visitor's own waits.
const TOOK = { read: 8, picture: 42, again: 32, care: 14, file: 5, plan: 110, find: 20, add: 75, ...store.get().took };
// A lost connection, a busy service or a phone that went to another app for a moment never reaches the visitor: it goes on by itself, and the bar keeps moving.
const pause = ms => new Promise(r => setTimeout(r, ms)), until = (ok, on, name, most) => ok() ? null : new Promise(r => { const f = () => { if (ok()) { on.removeEventListener(name, f); r() } }; on.addEventListener(name, f); if (most) setTimeout(r, most) });
async function service(path, body) {
  const from = Date.now();
  for (let n = 0; ; n++) try { return await ask1(path, body) }
  catch (e) {
    const passes = !e.status || e.status >= 500 || e.status === 429 && !e.message || e.status === 422 && path === 'picture' && !n;
    if (!passes || n > 3 || Date.now() - from > 330000) throw e;
    await until(() => !document.hidden, document, 'visibilitychange'); await until(() => navigator.onLine !== false, window, 'online', 60000); await pause([800, 4000, 9000, 15000][n] + Math.random() * 800);
  }
}
async function ask1(path, body) {
  const stop = new AbortController, t = setTimeout(() => stop.abort(), 200000), from = Date.now();
  try {
    const r = await fetch(`${PICTURE_SERVICE}/${path}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ visitor: visitor(), ...body }), signal: stop.signal }), d = await r.json().catch(() => ({}));
    if (!r.ok || !Object.keys(d).length) throw Object.assign(Error(d.message || ''), { status: r.ok ? 502 : r.status });
    TOOK[path] = Math.max(3, Math.round((TOOK[path] + (Date.now() - from) / 1000) / 2)); store.set({ took: TOOK }); return d;
  } catch (e) { throw stop.signal.aborted ? Error('This took far too long, so we stopped it. Please try again.') : e } finally { clearTimeout(t) }
}
// A bar that follows the usual time, slows near the end and never stands still. It is full when the work is done.
function waiting(host, kind, inline) {
  host.querySelector?.(':scope>.rt')?.remove(); const bar = document.createElement('div'), from = performance.now(), T = TOOK[kind] * 1000; bar.className = `pg${inline ? ' in' : ''}`; bar.innerHTML = '<b></b><i><u></u></i>'; bar.setAttribute('role', 'progressbar'); bar.setAttribute('aria-label', 'Working on it');
  if (inline) host.after(bar); else { host.append(bar); host.classList.add('busy') }
  const [n, line] = bar.children, put = p => { n.textContent = `${Math.floor(p * 100)}%`; bar.setAttribute('aria-valuenow', Math.floor(p * 100)); line.firstChild.style.width = `${p * 100}%` };
  const step = () => { const q = (performance.now() - from) / T; put(q < 1 ? .88 * q : .88 + .11 * (1 - Math.exp(1.2 - 1.2 * q))) }; step(); const t = setInterval(step, 200); let over = false;
  return () => { if (over) return; over = true; clearInterval(t); put(1); if (!inline) host.classList.remove('busy'); bar.classList.add('ok'); setTimeout(() => bar.remove(), 450) };
}
// the waits on a picture: shown and hidden with the scan line that was there already
document.querySelectorAll('.wait').forEach(w => { let end = null; new MutationObserver(() => { if (!w.hidden && !end) end = waiting(w.parentNode, w.dataset.k || 'picture'); else if (w.hidden && end) { end(); end = null } }).observe(w, { attributes: true, attributeFilter: ['hidden'] }) });
// after a failure that may pass, one tap tries again, right on the picture
function retry(host, err, act) { host.querySelector(':scope>.rt')?.remove(); if (err.status && err.status < 500) return; const b = document.createElement('button'); b.type = 'button'; b.className = 'rt'; b.textContent = 'Try again'; b.onclick = () => { b.remove(); act() }; host.append(b) }
const visitor = () => { let id = store.get().id; if (!id) store.set({ id: id = Array.from(crypto.getRandomValues(new Uint8Array(12)), b => b.toString(16).padStart(2, '0')).join('') }); return id };
$('#priv').hidden = !PICTURE_SERVICE;
const LOOKS = {
  Oasis: { trees: ['date-palm'], shrubs: ['bougainvillea', 'out-ixora-red', 'hibiscus', 'fountain-grass'], part: { 'natural-lawn': .5, 'porcelain-paving': .14, 'planting-bed-soil': .2 } },
  Bloom: { trees: ['frangipani'], shrubs: ['bougainvillea', 'hibiscus', 'out-ixora-yellow', 'out-plumbago-sky-blue', 'out-lantana-pink-and-orange', 'out-vincas'], part: { 'natural-lawn': .3, 'porcelain-paving': .14, 'planting-bed-soil': .36 } },
  Courtyard: { trees: ['frangipani'], shrubs: ['arabian-jasmine-mogra', 'fountain-grass'], part: { 'porcelain-paving': .55, 'planting-bed-soil': .22, 'natural-lawn': 0 } },
  Desert: { trees: ['ghaf'], shrubs: ['desert-rose', 'fountain-grass'], part: { 'porcelain-paving': .3, 'planting-bed-soil': .34, 'natural-lawn': 0 } }
};
// What can be added with one tap: name, item, the space it needs in m², how much for a space of s m², and the ground it takes.
const step = (v, a, b) => Math.min(b, Math.max(a, Math.round(v))), ADD = {
  water: ['A water feature', 'water-feature', 8, () => 1, 2], pond: ['A pond', 'pond', 25, s => step(s * .07, 3, 12), 5], pool: ['A swimming pool', 'pool', 60, s => step(s * .1, 6, 20) * 2, 25],
  gazebo: ['A gazebo', 'gazebo', 35, () => 1, 9], pergola: ['A pergola', 'pergola', 30, () => 1, 8], kitchen: ['An outdoor kitchen', 'outdoor-kitchen', 25, () => 1, 4],
  fire: ['A fire table', 'fire-table', 15, () => 1, 1], woodout: ['A wooden wall', 'wood-wall-out', 15, s => step(Math.sqrt(s) * 1.2, 5, 16), 0]
};
const SEATS = {
  lounge: ['A lounge set', 'lounge-set', 20, () => 1, 5], dining: ['A dining table for six', 'dining-out', 25, () => 1, 6], lounger: ['Sun loungers', 'sun-lounger', 20, () => 2, 4], bench: ['A garden bench', 'bench-out', 10, () => 1, 1], pshelf: ['A plant shelf', 'plant-shelf-out', 6, () => 1, 1]
};
// The same for a room: walls and shelves, furniture, light.
const WOODS = { wood: ['A wooden wall', 'wood-wall', 5, s => step(Math.sqrt(s) * 2, 4, 14), 0], shelf: ['Wall shelves', 'wall-shelf', 4, () => 2, 0], unit: ['Open shelving', 'shelf-unit', 8, () => 1, .5], stand: ['Plant stands', 'plant-stand', 4, s => s > 10 ? 2 : 1, .3] };
const ROOMSEATS = {
  sofa: ['A sofa', 'sofa', 14, () => 1, 2.5], armchair: ['An armchair', 'armchair', 8, s => s > 24 ? 2 : 1, 1], coffee: ['A coffee table', 'coffee-table', 12, () => 1, 1], sideboard: ['A sideboard', 'sideboard', 12, () => 1, 1], rug: ['A rug', 'rug', 9, () => 1, 0],
  bed: ['A bed', 'bed', 10, () => 1, 4], bedside: ['Bedside tables', 'bedside-table', 10, () => 2, .6], desk: ['A desk and chair', 'desk', 8, () => 1, 1.6], dinein: ['A dining table for four', 'dining-in', 14, () => 1, 4]
};
const GLOWS = { pendant: ['A pendant light', 'pendant', 4, () => 1, 0], wlamp: ['Wall lights', 'wall-lamp', 4, () => 2, 0], tlamp: ['Table lamps', 'table-lamp', 4, s => s > 14 ? 2 : 1, 0], flamp: ['A floor lamp', 'floor-lamp', 5, () => 1, .2], spot: ['Ceiling spotlights', 'ceiling-spot', 4, s => step(s / 3, 4, 8), 0], strip: ['Hidden light strip', 'led-strip', 4, s => step(Math.sqrt(s) * 1.5, 4, 10), 0] };
const LAMPS = {
  lights: ['Garden spotlights', 'garden-light', 0, (s, rich) => Math.max(4, Math.round(s / (rich ? 7 : 10)))], path: ['Path lights', 'light-path', 0, s => step(s / 14, 3, 16)], treelight: ['Tree spotlights', 'light-tree', 0, s => step(s / 25, 2, 10)],
  walllight: ['Wall lights', 'light-wall', 0, s => step(Math.sqrt(s) / 3, 2, 8)], steplight: ['Step lights', 'light-step', 0, s => step(s / 16, 3, 12)], string: ['String lights', 'light-string', 15, s => step(Math.sqrt(s) * 1.2, 5, 20)], pondlight: ['Underwater lights', 'light-pond', 0, () => 3]
};
// Laying the garden itself. How much of each depends on the look and the size, so the design works it out.
const LAY = { lawn: ['New lawn', 'natural-lawn', 0, 0, 0], walk: ['Stone pathway', 'stone-path', 15, s => step(s * .08, 2, 24), 0], pave: ['Paving', 'porcelain-paving', 0, 0, 0], beds: ['Planting beds', 'planting-bed-soil', 0, 0, 0], drip: ['Drip irrigation', 'drip-irrigation', 0, 0, 0] };
// Where the garden starts, and what comes out of an old one: [name, price line, how much one tap changes, the most]
const STARTS = { fresh: ['Start afresh', 'A bare plot. We lay the whole garden.'], scrap: ['Scrap and redo', 'The old garden goes. We lay a new one.'], keep: ['Add to my garden', 'What is there stays. We add to it.'] };
const SCRAP = 'Scrap means the whole old garden comes out: lawn, plants and their roots, trees, paths and paving. We cut it back, clear it, load it and take it all away, level the ground and lay a new garden. The house and other buildings, the boundary walls, a swimming pool and any space you mark stay.';
const GONE = { green: ['Old lawn and plants', 'clear-old', 5, 300], paving: ['Old paving', 'lift-paving', 5, 300], trees: ['Trees of 3 to 5 m', 'tree-out', 1, 20], big: ['Trees of 5 to 8 m', 'tree-out-big', 1, 20] }, WORK = ['waste-green', 'waste-paving', 'level-ground'], OUT = new Set([...Object.values(GONE).map(g => g[1]), ...WORK]); // the visitor sets what comes out; loading, waste and levelling follow from it
const SETS = { out: [['Lay the garden', LAY], ['Features', ADD], ['Furniture', SEATS], ['Lighting', LAMPS]], in: [['Walls and shelves', WOODS], ['Furniture', ROOMSEATS], ['Lighting', GLOWS]] };
const ALL = { ...LAY, ...ADD, ...SEATS, ...LAMPS, ...WOODS, ...ROOMSEATS, ...GLOWS }, KEY = {}; for (const k in ALL) KEY[ALL[k][1]] = k;
const chair = k => k in SEATS && k !== 'pshelf' || k in ROOMSEATS;
const KEEP = { wall: 'A leafy wall', keepLawn: 'Keep my lawn', keepPaving: 'Keep my paving' };
// the price on a choice: what this design holds of it, or its rate
const layCost = (k, cart) => { const id = LAY[k][1], q = cart[id], more = k === 'drip' ? PRICES['drip-fixed'] : 0; return q ? `${q} m², ${aed(q * PRICES[id] + more)}` : `${aed(PRICES[id])} per m²${more ? `, plus ${aed(more)}` : ''}` };
const costOf = ([, id, , q], s, rich) => q(s, rich) * PRICES[id] + (PRICES[id + '-fixed'] || 0);
const chip = (type, name, v, t, on, extra) => `<label${extra ? ' class="xtra"' : ''}><input type="${type}" name="${name}" value="${v}"${on ? ' checked' : ''}><span>${t}</span></label>`;
// nothing is chosen for the visitor, on a first visit or a later one: only the sliders have a starting point
const was = { wall: 3, size: 60, budget: 25000 };
// a long group shows its first few plants, then all of them on a tap
const more = (n, few) => n > few ? `<button type="button" class="more">Show all ${n}</button>` : '';
addEventListener('click', e => { if (e.target.className === 'more') e.target.parentNode.dataset.all = 1 });
let hint; // see readSpace
const LEVELS = [['Light touch'], ['Fuller'], ['Complete']], groups = (all, name) => { const by = {}; for (const k in all) (by[all[k][2]] ||= []).push(k); return Object.entries(by).map(([g, l], i) => `<details class="pk"><summary>${g}<i>${l.length}</i></summary><div class="chips">${l.map((k, i) => chip('checkbox', name, k, all[k][0], false, i > 8)).join('')}${more(l.length, 9)}</div></details>`).join('') };
$('#looks').innerHTML = Object.keys(LOOKS).map(k => `<label><input type="radio" name="look" value="${k}"><span><img src="img/k-${k.toLowerCase()}.webp" alt="">${k}</span></label>`).join('');
$('#place').innerHTML = [['out', 'Outdoors'], ['in', 'Indoors']].map(([v, t]) => chip('radio', 'place', v, t)).join('');
$('#room').innerHTML = groups(ROOM, 'room');
$('#trees').innerHTML = groups(TREES, 'love');
$('#love').innerHTML = groups(FLOWERS, 'love');
$('#how').innerHTML = [['auto', 'Suggested design'], ['own', 'I will choose']].map(([v, t]) => chip('radio', 'how', v, t)).join('');
$('#dress').innerHTML = [['room', 'The whole room'], ['wall', 'One leafy wall']].map(([v, t]) => chip('radio', 'dress', v, t)).join('');
$('#xs').innerHTML = Object.entries(SETS).map(([p, l]) => `<div class="${p}">${l.map(([t, all]) => `${t ? `<p class="hd">${t}</p>` : ''}${t === 'Furniture' ? `<div class="chips duo furn">${[['yes', 'With furniture'], ['no', 'Without']].map(([v, n]) => chip('radio', 'furn-' + p, v, n)).join('')}</div>` : ''}<div class="chips${t === 'Furniture' ? ' seats' : ''}">${Object.entries(all).map(([k, a]) => chip('checkbox', 'extra', k, `${a[0]}<small></small>`)).join('')}</div>`).join('')}</div>`).join('');
$('#xk').innerHTML = chip('checkbox', 'extra', 'wall', `${KEEP.wall}<small>${aed(PRICES['green-wall'])} per m²</small>`); $('#xstay').innerHTML = ['keepLawn', 'keepPaving'].map(k => chip('checkbox', 'extra', k, KEEP[k])).join('');
$('#from').innerHTML = Object.entries(STARTS).map(([k, [t, s]]) => chip('radio', 'start', k, `${t}<small>${s}</small>`)).join('');
// What comes out of the old garden: read from the photo, or a fair guess from the size, until the visitor changes it. Both tools share it.
const old = { green: 0, paving: 0, trees: 0, big: 0, set: false }, begun = () => new FormData(f).get('start') || '';
const guess = s => { if (old.set) return; const five = v => Math.round(v / 5) * 5, sure = hint?.old; old.paving = sure ? sure.paving : five(s * .25); old.green = sure ? sure.green : Math.max(0, s - old.paving); old.trees = sure?.trees || 0; old.big = sure?.big || 0 };
const goneCart = () => ({ ...Object.fromEntries(Object.entries(GONE).filter(([k]) => old[k]).map(([k, g]) => [g[1], old[k]])), ...(old.green ? { 'waste-green': old.green } : {}), ...(old.paving ? { 'waste-paving': old.paving } : {}), ...(old.green + old.paving ? { 'level-ground': old.green + old.paving } : {}) });
const allIn = k => aed(PRICES[GONE[k][1]] + (k === 'green' ? PRICES['waste-green'] + PRICES['level-ground'] : k === 'paving' ? PRICES['waste-paving'] + PRICES['level-ground'] : 0)); // taken out, taken away and levelled
// the design without what comes out: that is all the picture shows, so changing what comes out never needs a new picture
const art = cart => Object.fromEntries(Object.entries(cart).filter(([k]) => !OUT.has(k))), seenAs = (cart, start) => JSON.stringify([start, art(cart)]);
const olds = [$('#old1'), $('#old2')];
olds.forEach(b => {
  b.innerHTML = `<p class="fine">${SCRAP}</p><p class="hd">What comes out</p><ul class="cc">${Object.entries(GONE).map(([k, [t, id]]) => `<li data-k="${k}"><span>${t}<small>${allIn(k)} ${N[id][1] === 'm²' ? 'per m², taken away and levelled' : 'each, stump and waste included'}</small></span><span class="stp"><button type="button" aria-label="Less: ${t}">−</button><output></output><button type="button" aria-label="More: ${t}">+</button></span></li>`).join('')}</ul><p class="fine">A guess to start from. Change it to match your garden.</p>`;
  b.onclick = e => { const u = e.target.closest('button'); if (!u) return; const k = u.closest('li').dataset.k, [, , s, most] = GONE[k]; old[k] = cl(old[k] + (u.textContent === '+' ? s : -s), 0, most); old.set = true; fresh() };
});
const showOld = () => olds.forEach(b => { b.hidden = place() === 'in' || begun() !== 'scrap'; b.querySelectorAll('li').forEach(li => { const k = li.dataset.k; li.querySelector('output').textContent = old[k] + (N[GONE[k][1]][1] === 'm²' ? ' m²' : '') }); b.lastElementChild.textContent = hint?.old && !old.set ? 'Read from your photo. Change it to match your garden.' : old.set ? '' : 'A guess to start from. Change it to match your garden.' });
// finds a plant by name in a long list, and opens only the groups that hold it
function finder(input, box, item, group) {
  input.oninput = () => {
    const q = input.value.trim().toLowerCase(); let any = 0;
    box().forEach(b => b.toggleAttribute('data-find', !!q)); box().forEach(b => b.querySelectorAll(group).forEach(g => {
      let n = 0; g.querySelectorAll(item).forEach(l => { const ok = !q || l.textContent.toLowerCase().includes(q); l.hidden = !ok; n += ok }); g.hidden = !n; any += n;
      if (g.tagName === 'DETAILS') g.open = q ? n > 0 : !!g.querySelector(':checked'); else g.classList.toggle('found', !!q && n > 0)
    }));
    input.nextElementSibling.textContent = any ? '' : 'Not in our list. Tell us on WhatsApp and we will look for it.';
  }
}
finder($('#qin'), () => [$('#room')], 'label', 'details'); finder($('#qout'), () => [$('#trees'), $('#love')], 'label', 'details');
let wish = 0; // where the visitor last put the budget
let trying = null; // redraws "Now you try" when the photo or the place changes
const f = $('#f'), bud = $('#bud'), wl = $('#wl'); size = $('#size');
// The space slider is fine for small rooms and quick for large gardens.
const SIZES = [2, 3, 4, 5, 6, 8, 10, 12, 15, 18, 20, 25, 30, 35, 40, 50, 60, 70, 80, 100, 120, 150, 200, 250, 300], BUDGETS = { out: [2000, 80000, 1000], in: [250, 40000, 250] };
const skip = new Set; // what the visitor took out of a suggested design
hint = null; // what the service suggests for this photo: a look, plants, and how long the main wall is
// Asks the service whether the photo is indoors or out and about how big the space is. The visitor can always change it.
async function readSpace() {
  const me = run; old.set = false; tag('Reading your space'); $('#wait').dataset.k = 'read'; $('#wait').hidden = false; $('#tmsg').textContent = 'Reading your space'; let d = null; hint = null; $('#show').disabled = true; document.querySelectorAll('[name=place]').forEach(b => b.checked = false); trying?.();
  try { d = await service('read', { photo }) }
  catch (err) { d = null; if (me === run) $('#msg').textContent = err.status === 429 && err.message ? `${err.message} ${ASK}` : ASK } // it works without the reading too: the visitor says what it is
  if (me === run) { $('#show').disabled = false; $('#tmsg').textContent = d ? '' : ASK }
  if (me !== run) return; $('#wait').hidden = true; tag('Your space today'); if (!d) return;
  { const old = f.dataset.place; $(`[name=place][value=${d.place}]`).checked = true; if (old !== d.place) setPlace(d.place) }
  hint = d; if (d.wall) wl.value = d.wall; size.value = nearest(d.size);
  fresh(); $('#msg').textContent = `It looks ${d.place === 'in' ? 'indoors' : 'outdoors'}, with about ${SIZES[size.value]} m² to work on. That is our best guess from one photo, so change it if you know better.${d.place === 'out' && (d.lawn || d.paving) ? ` There is already ${[d.lawn && 'a lawn', d.paving && 'paving'].filter(Boolean).join(' and ')}: choose “Add to my garden” to keep it, or “Scrap and redo” to start again.` : ''}`; $('#tmsg').textContent = `It looks ${d.place === 'in' ? 'indoors' : 'outdoors'}, with about ${SIZES[size.value]} m² to work on.`;
}
// The visitor draws around what must stay clear, such as a door or a cupboard, on their own photo. Points run from 0 to 1.
let marks = []; const markers = [], markKey = () => JSON.stringify(marks);
function marker(box, img, btn, before, after) {
  const g = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), bar = document.createElement('div'); g.setAttribute('class', 'mk'); g.setAttribute('preserveAspectRatio', 'xMidYMid slice'); g.setAttribute('aria-hidden', 'true');
  bar.className = 'pb mkbar'; bar.innerHTML = '<button type="button">Undo</button><button type="button">Clear all</button><button type="button">Done</button>'; bar.hidden = true; box.append(g, bar); let line = null, on = false;
  const show = () => { box.toggleAttribute('data-marking', on && !!(line || marks.length));
    const w = img.naturalWidth || 3, h = img.naturalHeight || 4, all = line ? [...marks, line] : marks; g.setAttribute('viewBox', `0 0 ${w} ${h}`); g.toggleAttribute('data-on', on); g.style.display = photo && all.length && !img.hidden || on ? '' : 'none';
    g.innerHTML = all.map(l => `<polyline points="${l.map(([x, y]) => `${x * w},${y * h}`).join(' ')}"/>`).join(''); btn.hidden = !photo || !PICTURE_SERVICE || on; btn.textContent = marks.length ? `${marks.length} ${marks.length > 1 ? 'spaces' : 'space'} left out. Change` : 'Mark the spaces to leave out'; btn.nextElementSibling.hidden = btn.hidden && !on; btn.nextElementSibling.textContent = on ? 'Draw a line around each spot with your finger or mouse. Tap Done when you finish.' : marks.length ? 'Nothing will be placed there.' : 'Draw around a door, a cupboard or any spot where you want nothing placed. We design around it.'; bar.firstChild.disabled = bar.children[1].disabled = !marks.length;
  };
  const spot = e => { const m = g.getScreenCTM().inverse(), q = new DOMPoint(e.clientX, e.clientY).matrixTransform(m), v = g.viewBox.baseVal; return [cl(q.x / v.width), cl(q.y / v.height)].map(n => +n.toFixed(3)) };
  g.addEventListener('pointerdown', e => { if (!on || marks.length > 7) return; e.preventDefault(); g.setPointerCapture(e.pointerId); line = [spot(e)] });
  g.addEventListener('pointermove', e => { if (!line) return; const q = spot(e), z = line[line.length - 1]; if (Math.hypot(q[0] - z[0], q[1] - z[1]) > .008) { line.push(q); show() } });
  const end = e => { if (!line) return; const l = line; line = null; if (e.type === 'pointerup' && l.length > 3) marks = [...marks, l.length > 160 ? l.filter((_, i) => i % Math.ceil(l.length / 160) === 0) : l]; markers.forEach(f => f()) }; g.addEventListener('pointerup', end); g.addEventListener('pointercancel', end);
  btn.onclick = () => { on = true; before(); show(); if (box.getBoundingClientRect().top < 0 || box.getBoundingClientRect().bottom > innerHeight) box.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'center' }) };
  const [undo, wipe, done] = bar.children; undo.onclick = () => { marks = marks.slice(0, -1); markers.forEach(f => f()) }; wipe.onclick = () => { marks = []; markers.forEach(f => f()) }; done.onclick = () => { on = false; after(); markers.forEach(f => f()) };
  const all = () => { bar.hidden = !on; show() }; markers.push(all); img.addEventListener('load', all); all(); return { stop: () => { on = false; all() } };
}
const nearest = n => SIZES.reduce((b, s, i) => Math.abs(s - n) < Math.abs(SIZES[b] - n) ? i : b, 0);
size.max = SIZES.length - 1; size.value = nearest(was.size);
const told = () => new FormData(f).get('place'), place = () => told() || f.dataset.place || 'out';
const NEED = 'Where do we start? Choose afresh, scrap and redo, or add to your garden.';
const ASK = 'Is this indoors or outdoors? Choose one, then set the size.';
function setPlace(p, keep) {
  f.dataset.place = p; [bud.min, bud.max, bud.step] = BUDGETS[p]; wish = bud.value = keep || (p === 'in' ? 6000 : 25000); $('#sizel').textContent = p === 'in' ? 'Size of the room' : 'Space to work on';
}
setPlace(place(), was.budget); wl.value = was.wall;
const WALL = { in: 2.4, out: 2 }, wallArea = o => Math.max(1, Math.round(o.wall * WALL[o.place]));
const read = () => {
  const d = new FormData(f), p = place(), auto = d.get('how') !== 'own', h = auto && hint?.place === p ? hint : null, furn = d.get('furn-' + p) || '', mine = k => k in KEEP ? p === 'out' : SETS[p].some(([, all]) => k in all), extra = d.getAll('extra');
  const own = { how: d.get('how') || '', furn, dress: d.get('dress'), wall: +wl.value, look: d.get('look'), love: d.getAll('love'), room: d.getAll('room') };
  const wants = p === 'in' ? own.dress === 'wall' : extra.includes('wall'); f.dataset.how = own.how; f.dataset.furn = furn; $('#wlf').hidden = !wants;
  return { place: p, start: p === 'in' ? '' : begun(), look: auto ? h?.look || 'Oasis' : own.look || 'Oasis', size: SIZES[size.value], love: auto ? [...(h?.trees || []), ...(h?.flowers || [])] : own.love, room: auto ? h?.room || [] : own.room, wall: wants ? own.wall : 0, extra, now: extra.filter(k => mine(k) && (furn !== 'no' || !chair(k))), furn: furn === 'yes', ideas: h && { features: h.features || [], lights: h.lights || [], furniture: h.furniture || [], surfaces: h.surfaces || [], wall: h.wall || 0 }, skip: [...skip], budget: +bud.value, level: +(d.get('level') ?? 2), own };
};
// what still has to be chosen before there is a price or a picture: the first box to point at, and the words for it
const missing = level => {
  const d = new FormData(f), p = place(), how = d.get('how');
  return [[told(), '#place', ASK], [how, '#how', 'Choose a suggested design, or choose everything yourself.'], [p === 'in' || d.get('start'), '#from', 'Where do we start? Afresh, scrap and redo, or add to your garden.'], [p !== 'in' || d.get('look') || how !== 'own', '#looks', 'Choose a look for your garden.'],
    [!level || d.get('level'), '#level', 'Choose one of the three ways to do it.']].find(([ok]) => !ok);
};

// Three ways to do the same space. The first is the least that is a finished design: everything chosen, the ground laid and planted.
// The second and the third keep all of it and only add to it, as far as the budget goes. So no option ever leaves out what was asked for.
function options(o) {
  const base = least(o), b0 = quote(base.cart).total, all = Math.max(o.budget, b0), mid = grow(o, base, Math.round(b0 + (all - b0) * .5)); return [base, mid, grow(o, mid, all)];
}
const leastCost = o => quote(least(o).cart).total;
const plants = (o, rich) => { const L = LOOKS[o.look], t = o.love.filter(k => k in TREES), s = o.love.filter(k => k in FLOWERS); return { T: t.length ? t : L.trees, S: s.length ? s : L.shrubs, own: !rich, t, s } };
const boxed = k => FLOWERS[k][1].startsWith('box');
// n square metres of planting bed with its soil, so many plants to each and water if there is drip irrigation; plants take turns
function bedOf(S, n, per, drip, from = 0) { const m = { 'planting-bed-soil': n, ...(drip ? { 'drip-irrigation': n } : {}) }; let next = from; for (let i = 0; i < n * per;) { const s = S[next++ % S.length]; m[s] = (m[s] || 0) + 1; i += boxed(s) ? per : 1 } return [m, next] }
const sumOf = (a, b) => { const c = { ...a }; for (const k in b) c[k] = (c[k] || 0) + b[k]; return c };
function least(o) {
  if (o.place === 'in') return leastRoom(o);
  const L = LOOKS[o.look], rich = o.own?.how === 'auto', x = k => o.now.includes(k), no = k => !!o.skip?.includes(k), anew = o.start === 'fresh' || o.start === 'scrap', { T, S, s } = plants(o, rich), tight = []; let cart = {}, ground = 0;
  if (o.start === 'scrap') cart = sumOf(cart, goneCart()); if (o.start === 'fresh') cart = { 'level-ground': o.size };
  // features first: each needs its own ground, and together they leave at least 40% of the space for planting, lawn and paving
  const roof = () => cart.gazebo || cart.pergola, under = k => k === 'lounge' || k === 'dining';
  for (const k in { ...ADD, ...SEATS }) if (x(k)) { const [, id, needs, q, takes] = ALL[k], n = q(o.size), m = k === 'pool' ? n * 1.6 : k === 'pond' ? n * 1.4 : under(k) && roof() && !(k === 'dining' && cart['lounge-set']) ? 0 : takes; if (o.size < needs || ground + m > o.size * .6) tight.push(k); else { cart[id] = n; ground += m } }
  if (o.wall) cart['green-wall'] = wallArea(o);
  const surf = { lawn: 'natural-lawn', beds: 'planting-bed-soil', pave: 'porcelain-paving' }, goal = { ...L.part };
  if (!anew) for (const k in surf) goal[surf[k]] = x(k) ? goal[surf[k]] || (k === 'pave' ? .14 : .25) : k === 'beds' ? goal[surf[k]] * .4 : 0; // a garden that stays gets what was chosen and one planted bed
  for (const k in surf) { if (no(k)) goal[surf[k]] = 0; else if (x(k) && !goal[surf[k]]) goal[surf[k]] = k === 'pave' ? .14 : .25 }
  if (x('keepLawn')) goal['natural-lawn'] = 0; if (x('keepPaving')) goal['porcelain-paving'] = 0;
  const way = x('walk') && !no('walk') && o.size >= LAY.walk[2] ? LAY.walk[3](o.size) : 0, room = Math.max(0, 1 - (ground + way) / o.size), all = Object.values(goal).reduce((a, b) => a + b, 0); if (x('walk') && !way) tight.push('walk'); if (way) cart['stone-path'] = way;
  if (all > room) for (const g in goal) goal[g] *= room / all;
  else if (anew) { const into = ['natural-lawn', 'porcelain-paving'].filter(g => goal[g] > 0), share = into.length ? into : goal['planting-bed-soil'] ? ['planting-bed-soil'] : [], part = share.reduce((s, g) => s + goal[g], 0); for (const g of share) goal[g] += (room - all) * goal[g] / part }
  let bare = anew ? Math.max(0, Math.round(o.size * room)) : 0; const beds = goal['planting-bed-soil'] ? Math.max(1, Math.round(goal['planting-bed-soil'] * o.size)) : 0; let next = 0;
  if (beds) { const [m, n] = bedOf(S, beds, 2, x('drip')); next = n; cart = sumOf(cart, m); bare -= beds; for (const k of s) if (!cart[k] && !rich) cart[k] = 1 } else { if (!rich) for (const k of s) cart[k] = 1; if (x('drip')) tight.push('drip') }
  for (const k of ['porcelain-paving', 'natural-lawn']) if (goal[k]) { const last = anew && (k === 'natural-lawn' || !goal['natural-lawn']), n = last ? Math.max(0, bare) : Math.round(goal[k] * o.size); if (n) cart[k] = n; bare -= n } // to the last square metre
  (rich ? T.slice(0, 1) : T).forEach(k => { cart[k] = (cart[k] || 0) + 1 });
  for (const k in LAMPS) if (x(k)) { if (k === 'pondlight' && !(cart.pool || cart.pond || cart['water-feature'])) { tight.push(k); continue } cart[LAMPS[k][1]] = LAMPS[k][3](o.size, rich) }
  return { cart, missed: [], tight, bare: bare > Math.max(2, o.size * .06) ? bare : 0, ground, next };
}
// Adds to a design, one real item at a time. Nothing is added that would take the total over the budget.
function grow(o, from, budget) {
  if (o.place === 'in') return growRoom(o, from, budget);
  const cart = { ...from.cart }, rich = o.own?.how === 'auto', anew = o.start === 'fresh' || o.start === 'scrap', no = k => !!o.skip?.includes(k), { T, S } = plants(o, rich); let { ground, next } = from;
  const add = more => { const c = sumOf(cart, more); for (const k in more) if (more[k] < 0 && c[k] < 0) return false; const sum = quote(c).total; if (sum > budget || sum < quote(cart).total) return false; for (const k in c) if (!c[k]) { delete c[k]; delete cart[k] } Object.assign(cart, c); return true };
  const roof = () => cart.gazebo || cart.pergola, under = k => k === 'lounge' || k === 'dining', open = () => ['natural-lawn', 'porcelain-paving'].sort((a, b) => (cart[b] || 0) - (cart[a] || 0))[0], most = Math.max(T.length, Math.round(o.size / (rich ? 15 : 25)));
  if (rich) for (const k of T) if (!cart[k]) add({ [k]: 1 });
  if (rich && anew && !no('drip') && !cart['drip-irrigation'] && cart['planting-bed-soil']) add({ 'drip-irrigation': cart['planting-bed-soil'] });
  if (rich && anew && !no('walk') && !cart['stone-path'] && o.size >= LAY.walk[2]) { const n = LAY.walk[3](o.size), g = open(); if ((cart[g] || 0) > n * 1.5) add({ 'stone-path': n, [g]: -n }) }
  if (!anew && !no('beds')) { const taken = ground + ['natural-lawn', 'porcelain-paving', 'stone-path'].reduce((s, k) => s + (cart[k] || 0), 0), goal = Math.min(Math.round((LOOKS[o.look].part['planting-bed-soil'] + (rich ? .12 : 0)) * o.size), Math.floor(o.size - taken)); while ((cart['planting-bed-soil'] || 0) < goal) { const [m, n] = bedOf(S, Math.min(2, goal - (cart['planting-bed-soil'] || 0)), 2, cart['drip-irrigation']); if (!add(m)) break; next = n } }
  // a suggested design: features and lights chosen for this very garden, best first
  const ideas = o.ideas && [...o.ideas.features, ...o.ideas.lights, 'light-tree'].map(id => KEY[id]).filter(Boolean);
  if (rich) for (const k of new Set(['path', ...(ideas || ['pergola', 'lounge', 'water', 'treelight', 'fire', 'kitchen', 'woodout', 'string', 'walllight', 'bench', 'steplight'])])) {
    if (!ALL[k] || k in LAY || !fitsIn(k, o, cart, ground)) continue; const [, id, , q] = ALL[k], m = takes(k, o, cart), g = open(); if (add({ [id]: q(o.size, rich), ...(anew && m && (cart[g] || 0) > m ? { [g]: -Math.round(m) } : {}) })) ground += m;
  }
  // then more trees and denser planting
  let go = true; const count = () => T.reduce((s, k) => s + (cart[k] || 0), 0), dense = () => S.reduce((s, k) => s + (cart[k] || 0) * (boxed(k) ? 3 : 1), 0);
  while (go) { go = false; if (count() < most && cart['planting-bed-soil']) go = add({ [T[count() % T.length]]: 1 }); for (let i = 0; i < 4 && dense() < (cart['planting-bed-soil'] || 0) * 3; i++) if (add({ [S[next % S.length]]: 1 })) { next++; go = true } else break }
  return { ...from, cart, ground, next };
}
const roofed = c => c.gazebo || c.pergola, takes = (k, o, cart) => { const a = ALL[k], n = a[3](o.size, true); return k in LAMPS || k in GLOWS || (k === 'lounge' || k === 'dining') && roofed(cart) && !(k === 'dining' && cart['lounge-set']) ? 0 : k === 'pool' ? n * 1.6 : k === 'pond' ? n * 1.4 : a[4] };
// is there a place for this thing in this design, and was it not taken out or refused
const fitsIn = (k, o, cart, ground) => { const a = ALL[k], out = o.place !== 'in'; return !(cart[a[1]] || o.skip.includes(k) || chair(k) && (o.own.how === 'auto' ? !o.furn : o.own.furn === 'no') || (k === 'pergola' || k === 'gazebo') && roofed(cart) || (k === 'pool' || k === 'pond') && (cart.pool || cart.pond) || k === 'pondlight' && !(cart.pool || cart.pond || cart['water-feature']) || k === 'strip' && !cart['wood-wall'] || k === 'bedside' && !cart.bed || o.size < a[2] || ground + takes(k, o, cart) > o.size * (out ? .6 : .5)) };
// what else fits the budget that is left, best for this space first: at most four things, each with its number
function suggest(o, P, spent) {
  const c = { ...P.cart }, out = o.place !== 'in', l = {}; let left = o.budget - spent, ground = P.ground || 0; if (left < (out ? 300 : 100)) return l;
  const ideas = o.ideas ? (out ? [...o.ideas.features, ...o.ideas.lights] : [...o.ideas.furniture, ...o.ideas.lights]).map(id => KEY[id]) : [], more = out ? ['path', 'lounge', 'treelight', 'pergola', 'water', 'bench', 'fire', 'walllight', 'string', 'lounger', 'woodout', 'kitchen', 'dining', 'steplight', 'lights'] : ['flamp', 'stand', 'rug', 'armchair', 'pendant', 'coffee', 'shelf', 'tlamp', 'wlamp', 'sofa', 'wood', 'sideboard', 'spot'];
  for (const k of new Set([...ideas, ...more])) { if (Object.keys(l).length > 3) break; if (!ALL[k] || k in LAY || !fitsIn(k, o, c, ground)) continue; const [, id, , q] = ALL[k], n = q(o.size, true), now = quote({ ...c, [id]: n }).total - quote(c).total; if (now > left) continue; left -= now; ground += takes(k, o, c); c[id] = l[id] = n }
  return l;
}
// The least for a room: every plant and thing that was chosen, or a first group of three plants.
function leastRoom(o) {
  const tight = [], auto = o.own?.how === 'auto', kinds = ['Tall plants', 'Snake plants', 'Leafy plants', 'Trailing plants', 'Potted flowers']; let cart = {}, used = 0;
  const pick = (o.room.length ? [...o.room] : ['areca-palm', 'monstera', 'peace-lily', 'anthurium', 'orchid']).sort((a, b) => kinds.indexOf(ROOM[a][2]) - kinds.indexOf(ROOM[b][2]));
  if (o.wall) cart['green-wall'] = wallArea(o); else for (const k of auto || !o.room.length ? pick.slice(0, 3) : pick) cart = sumOf(cart, potted(k)); if (o.wall && !auto) for (const k of o.room) cart = sumOf(cart, potted(k));
  for (const k of o.now) { if (!ALL[k]) continue; const [, id, needs, q, takes] = ALL[k]; if (o.size < needs || used + takes > o.size * .5) { tight.push(k); continue } cart[id] = q(o.size); used += takes }
  return { cart, missed: [], tight, bare: 0, ground: used, pick };
}
const potted = (k, n = 1) => ({ [k]: n, ...(ROOM[k]?.[3] ? { [ROOM[k][3]]: n } : {}) });
// Fills a room the way a designer would: more of the plants, then light and furniture, in the order that changes the room most.
function growRoom(o, from, budget) {
  const cart = { ...from.cart }, { pick } = from, auto = o.own?.how === 'auto', tall = k => ROOM[k][2] === 'Tall plants'; let used = from.ground;
  const put = more => { const c = sumOf(cart, more); if (quote(c).total > budget) return false; Object.assign(cart, c); return true }, count = () => Object.keys(cart).reduce((s, k) => s + (k in ROOM ? cart[k] : 0), 0), talls = () => pick.reduce((s, k) => s + (tall(k) ? cart[k] || 0 : 0), 0);
  const most = o.wall ? Math.max(o.room.length, 3) : Math.max(pick.length, cl(Math.round(o.size * .4), 3, 15)), maxTall = Math.max(1, Math.round(o.size / 10)), plant = k => !(tall(k) && cart[k] && talls() >= maxTall) && put(potted(k));
  const thing = (k, cap = 99) => { if (!fitsIn(k, o, cart, used)) return; const [, id, , q, takes] = ALL[k], part = !!UNIT[N[id][1]]; let m = Math.min(cap, q(o.size)); while (m >= (part ? 3 : 1)) { if (put({ [id]: m })) { used += takes; return } if (!part) return; m-- } };
  if (!o.wall || o.own.dress !== 'wall') { for (const k of pick) if (!cart[k] && count() < most) plant(k); let go = true; while (go && count() < most) { go = false; for (const k of pick) if (count() < most) go = plant(k) || go } }
  if (auto && o.own.dress !== 'wall') {
    const ideas = o.ideas, free = ideas ? Math.round(ideas.wall * WALL.in) : 99, keys = l => l.map(id => KEY[id]).filter(Boolean); if (free >= 3) thing('wood', free);
    const lamps = ideas?.lights.length ? keys(ideas.lights) : ['pendant', 'strip', 'flamp'], seats = ideas ? keys(ideas.furniture) : ['rug', 'armchair', 'coffee']; for (let i = 0; i < Math.max(lamps.length, seats.length); i++) { if (lamps[i]) thing(lamps[i]); if (seats[i]) thing(seats[i]) } thing('strip');
    const left = Math.min(12, Math.round(Math.sqrt(o.size) * 2), free - (cart['wood-wall'] || 0)) - (cart['green-wall'] || 0); if (!o.skip.includes('wall') && left >= 2) { let w = 0; while (w < left && put({ 'green-wall': w || cart['green-wall'] ? 1 : 2 })) w += w ? 1 : 2 }
    for (const k of ['stand', 'shelf']) thing(k); const top = Math.round(o.size * .7);
    for (const k of ['in-kentia-palm', 'in-fiddle-leaf-fig-tall', 'in-olive-tree-small'].slice(0, cl(Math.round(o.size / 9), 1, 3)).concat('in-snake-plant-tall', 'in-moth-orchid-white', 'zz-plant')) if (k in ROOM && !cart[k] && count() < top) put(potted(k)); thing('spot');
  }
  return { ...from, cart, ground: used };
}
const ph = $('#ph'), cv = $('#cv'), tag = t => $('#phn').textContent = t, press = (b, v) => b.setAttribute('aria-pressed', v), nap = ms => new Promise(r => setTimeout(r, still ? 0 : ms));
let view1, view2, photo = null, made = null, run = 0, space = null, last = '';
const pic = src => new Promise((ok, no) => { const i = new Image; i.onload = () => ok(i); i.onerror = () => no(Error('')); i.src = src }), kept = {}, img = n => kept[n] ||= pic(`img/${n}.webp`);
const sheetOf = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')] };
const flat = (i, w, h) => { const [c, x] = sheetOf(w, h); x.drawImage(i, 0, 0, w, h); return c };
// The sample garden, put together from the items in the plan: picture, evening picture and depth.
async function sampleSpace(cart) {
  const use = ['lawn', 'stone', ...(cart['planting-bed-soil'] ? ['planting'] : []), ...(cart['date-palm'] ? ['palms'] : [])], W = 900, H = 1200;
  const make = async night => { const [c, x] = sheetOf(W, H), n = night ? '-n' : ''; x.drawImage(await img('plot' + n), 0, 0, W, H); for (const k of use) { const old = !night && (k === 'lawn' && !cart['natural-lawn'] || k === 'stone' && !cart['porcelain-paving']); const l = await img('l-' + k + n); if (old) x.filter = 'saturate(.6) brightness(.93)'; x.drawImage(l, 0, 0, W, H); x.filter = 'none' } return c };
  const [d, dx] = sheetOf(900, 1200); dx.drawImage(await img('d-plot'), 0, 0, 900, 1200);
  if (use.length === 4) dx.drawImage(await img('d-full'), 0, 0, 900, 1200);
  else {
    // depth is never blended: every pixel is either the old garden's or the new one's
    const px = c => c.getContext('2d').getImageData(0, 0, 900, 1200), base = px(d), all = px(flat(await img('d-full'), 900, 1200)).data;
    for (const k of use) { const l = px(flat(await img('l-' + k), 900, 1200)).data; for (let i = 0; i < l.length; i += 4) if (l[i + 3] > 140) base.data[i] = base.data[i + 1] = base.data[i + 2] = all[i] }
    dx.putImageData(base, 0, 0);
  }
  const [bd, bx] = sheetOf(900, 1200); bx.drawImage(await img('d-plot'), 0, 0, 900, 1200);
  return { beforeDepth: bd, after: await make(false), night: await make(true), before: flat(await img('before'), W, H), depth: d };
}
function showBefore() {
  made = null; last = ''; space?.stop(); drawn = null; view1?.(null); view2?.(null); $('#pnow').hidden = cv.hidden = $('#pb').hidden = $('#res').hidden = true; $('#phb').hidden = false; $('#phb').src = photo || 'img/before.webp'; ph.style.aspectRatio = ''; tag(photo ? 'Your space today' : 'A sample garden'); mark1.stop(); mark2.stop(); $('#msg').textContent = $('#tmsg').textContent = ''; trying?.();
}
$('#sample').onclick = () => { run++; $('#show').disabled = false; const ask = !told(); photo = hint = null; marks = []; showBefore(); if (ask) $('[name=place][value=out]').click() };
$('#tsample').onclick = () => $('#sample').click();
$('#file').onchange = $('#file2').onchange = async e => {
  const file = e.target.files[0]; if (!file) return; run++;
  try {
    const b = await createImageBitmap(file, { imageOrientation: 'from-image' }), k = Math.min(1, 1600 / Math.max(b.width, b.height)), c = flat(b, Math.round(b.width * k), Math.round(b.height * k));
    photo = window.photo_ = c.toDataURL('image/jpeg', .86); lensOf = await readLens(file); hint = null; marks = []; showBefore(); ph.style.aspectRatio = `${c.width}/${c.height}`; $('#own').style.setProperty('--a', c.width / c.height); if (PICTURE_SERVICE) readSpace(); else { tag('Your photo. Price only for now'); $('#msg').textContent = 'Pictures of your own space are not switched on yet. You can still see the price, or use the sample to see it in 3D.' }
  } catch { $('#msg').textContent = $('#tmsg').textContent = 'That photo would not open. Please try a JPG or PNG.' }
  e.target.value = '';
};
// Every option carries its own live price.
// The budget starts at the least that covers everything chosen, with the ground laid and planted: nobody can set less than the design costs.
function range() {
  if (missing()) { [bud.min, bud.max] = BUDGETS[place()]; $('#budn').textContent = ''; return } const o = read(), s = +bud.step, low = Math.ceil(leastCost(o) / s) * s; bud.max = Math.max(BUDGETS[o.place][1], o.now.includes('pool') ? 200000 : 0, Math.ceil(low * 2 / s) * s); bud.min = low; bud.value = cl(wish, low, +bud.max);
  $('#budn').textContent = `Starts at ${aed(low)}: everything you chose, ${o.place === 'in' ? 'delivered and placed' : 'the ground and the planting'}.`;
}
const ITEM = k => (ALL[k] || [0, 'green-wall'])[1]; let nowIn = {}; // what the complete design holds
const box = k => $(`[name=extra][value=${k}]`);
// takes a thing out if it is in the design, by choice or by suggestion, and puts it in if not
const toggle = k => { const b = k === 'wall' ? null : box(k); if (nowIn[ITEM(k)]) { skip.add(k); if (b) b.checked = false } else { skip.delete(k); if (b) b.checked = true; if (chair(k)) $(`[name=furn-${place()}][value=yes]`).checked = true } fresh() };
$('#extra').addEventListener('change', e => { const k = e.target.value; if (e.target.checked && !(k in KEEP) && nowIn[ITEM(k)]) { e.target.checked = false; skip.add(k) } else if (e.target.checked) skip.delete(k); const other = { lawn: 'keepLawn', keepLawn: 'lawn', pave: 'keepPaving', keepPaving: 'pave' }[k]; if (e.target.checked && other) box(other).checked = false });
const bareSay = P => P.bare ? [`About ${P.bare} m² stays as clean, level ground.`] : [];
function fits(o, P) {
  nowIn = missing() ? {} : P.cart; const rich = o.own.how !== 'own', out = o.place !== 'in', sets = SETS[o.place].map(l => l[1]);
  for (const all of sets) for (const k in all) { const l = box(k).parentNode, no = o.size < all[k][2]; l.classList.toggle('no', no); l.classList.toggle('inc', !missing() && !!P.cart[all[k][1]] && !o.extra.includes(k)); l.querySelector('small').textContent = no ? `needs ${all[k][2]} m²` : k in LAY ? layCost(k, missing() ? {} : P.cart) : aed(costOf(all[k], o.size, rich)) }
  const tight = P.tight.map(k => o.size < ALL[k][2] ? `${ALL[k][0]} needs about ${ALL[k][2]} m². This space is ${o.size} m².` : `${ALL[k][0]} does not fit beside the rest in ${o.size} m².`);
  const said = [...tight, ...bareSay(P)].join(' ');
  $('#fitmsg').textContent = said;
  const q = $('#quick'); q.hidden = !made; if (q.hidden) return;
  const bit = (k, name, cost, on) => `<button type="button" data-k="${k}" aria-pressed="${on}"><b>${on ? 'Remove' : 'Add'}</b> ${name}<small>${cost}</small></button>`, wall = P.cart['green-wall'] || 0;
  q.innerHTML = Object.entries(Object.assign({}, ...sets)).filter(([, a]) => o.size >= a[2]).map(([k, a]) => bit(k, a[0].replace(/^An? /, '').replace(/^./, c => c.toUpperCase()), k in LAY ? layCost(k, P.cart) : aed(P.cart[a[1]] ? P.cart[a[1]] * PRICES[a[1]] + (PRICES[a[1] + '-fixed'] || 0) : costOf(a, o.size, rich)), !!P.cart[a[1]])).join('') +
    (!out && rich && o.own.dress !== 'wall' ? bit('wall', 'Leafy wall', wall ? `${wall} m², ${aed(wall * PRICES['green-wall'])}` : `${aed(PRICES['green-wall'])} per m²`, !!wall) : '');
}
$('#quick').onclick = e => { const b = e.target.closest('button'); if (!b) return; const at = $('#quick').scrollLeft; toggle(b.dataset.k); $('#quick').scrollLeft = at };
function fresh() {
  guess(SIZES[size.value]); f.dataset.start = place() === 'in' ? '' : begun(); showOld(); range(); const o = read(), P = options(o), wait = missing(), picked = new FormData(f).get('level'); fits(o, P[2]); $('#budo').textContent = aed(o.budget); handles.forEach(h => h()); $('#sizeo').textContent = o.size + ' m²'; $('#wlo').textContent = wl.value + ' m';
  const same = i => !wait && i && quote(P[i].cart).total === quote(P[i - 1].cart).total, chosen = picked === null ? -1 : [2, 1, 0].find(i => i <= +picked && !same(i));
  const says = (id, q) => `${UNIT[N[id][1]] ? amount(id, q) : q + ' ×'} ${(N[id][2] || N[id][0]).toLowerCase()}`, few = (l, n) => l.slice(0, n).join(', ') + (l.length > n ? ' and more' : '');
  const holds = i => { const c = P[i].cart, was = i ? P[i - 1].cart : {}, ids = quote(c).lines.map(l => l.id).filter(id => N[id] && !OUT.has(id) && !(id in POTS) && (c[id] || 0) > (was[id] || 0)); return i ? `${LEVELS[i - 1][0]}, plus ${few(ids.sort((a, b) => (c[b] - (was[b] || 0)) * PRICES[b] - (c[a] - (was[a] || 0)) * PRICES[a]).map(id => says(id, c[id] - (was[id] || 0))), 4)}` : (Object.keys(c).some(id => OUT.has(id) && id !== 'level-ground') ? 'The old garden out, then ' : '') + few(ids.map(id => says(id, c[id])), 4) };
  $('#level').innerHTML = LEVELS.map(([t], i) => `<label><input type="radio" name="level" value="${i}"${i === chosen ? ' checked' : ''}${same(i) ? ' disabled' : ''}><span><b>${t}</b><em>${wait || same(i) ? '' : aed(quote(P[i].cart).total)}</em><small>${wait ? ['The least for all you chose', 'All of that, and more', 'All that fits your budget'][i] : same(i) ? quote(P[i].cart).total < o.budget * .95 ? 'Nothing more to add to what you chose' : 'Move your budget up to see more here' : holds(i)}</small></span></label>`).join('');
  if (made) price(); trying?.();
}
// a garden that starts afresh or is scrapped has nothing to keep
f.addEventListener('change', e => { if (e.target.name === 'start' && e.target.value !== 'keep') box('keepLawn').checked = box('keepPaving').checked = false }, true);
// A slider moves only when its handle is dragged. The handle follows the finger slowly, so an amount is easy to land on. A stray tap or a scroll changes nothing.
const slider = (r, moved) => {
  const box = document.createElement('span'), k = document.createElement('i'); box.className = 'rg'; r.replaceWith(box); box.append(r, k);
  let hold = null, start = 0, at = 0, to = 0, raf = 0, then = 0; const lo = () => +r.min, span = () => r.max - r.min, put = f => { box.style.setProperty('--p', f) }, room = () => box.offsetWidth - 30;
  const step = now => {
    const d = Math.min(50, now - then); then = now; at += (to - at) * (still ? 1 : 1 - Math.exp(-d / 320)); const end = Math.abs(to - at) < .001; if (end) at = to; put(at);
    const v = String(lo() + Math.round(at * span() / r.step) * r.step); if (v !== r.value) { r.value = v; moved() } if (end && hold === null) { raf = 0; place() } else raf = requestAnimationFrame(step);
  };
  const place = () => { if (!raf && hold === null) put(at = to = (r.value - lo()) / span()) };
  k.addEventListener('pointerdown', e => { k.setPointerCapture(e.pointerId); start = r.value; at = to = (r.value - lo()) / span(); hold = e.clientX - at * room(); if (!raf) { then = performance.now(); raf = requestAnimationFrame(step) } });
  k.addEventListener('pointermove', e => { if (hold !== null) to = cl((e.clientX - hold) / room()) });
  k.addEventListener('pointerup', () => { hold = null }); k.addEventListener('pointercancel', () => { if (hold === null) return; hold = null; to = (start - lo()) / span() });
  r.oninput = () => moved(); return place;
}, handles = [size, bud, wl].map(r => slider(r, () => { if (r === bud) wish = +bud.value; fresh() }));
fresh();
f.addEventListener('change', e => { if (e.target.id === 'file' || e.target === bud || e.target === size || e.target === wl || e.target.type === 'search') return; if (e.target.name === 'place') { setPlace(place()); if (!photo) size.value = nearest(place() === 'in' ? 15 : 60); if (!photo) showBefore() } const v = e.target.name === 'level' && e.target.value; fresh(); if (v) $(`[name=level][value="${v}"]`).focus({ preventScroll: true }) });
// shows what is still to choose: goes there and says it beside the choices until one is made
function point(at, say) {
  const box = $(at); f.querySelectorAll('.need').forEach(e => e.remove()); const p = document.createElement('p'); p.className = 'need'; p.setAttribute('role', 'alert'); p.textContent = say; box.before(p);
  box.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'center' }); box.querySelector('input')?.focus({ preventScroll: true }); const off = () => { p.remove(); $('#msg').textContent = '' }; box.addEventListener('change', off, { once: true });
}
// Of what the picture added, the part that takes the total over the budget. The cheapest additions stay inside the budget as long as they fit.
function overOf(cart, added, budget) {
  const total = quote(cart).total; if (total <= budget || !added?.length) return null; const inside = { ...cart }, mine = added.filter(m => cart[m.id]).sort((a, b) => b.number * PRICES[b.id] - a.number * PRICES[a.id]), ids = [];
  for (const { id } of mine) { if (quote(inside).total <= budget) break; const pot = ROOM[id]?.[3], n = inside[id]; delete inside[id]; if (pot && (inside[pot] -= n) <= 0) delete inside[pot]; ids.push(id) }
  return { ids, cart: Object.fromEntries(ids.map(id => [id, cart[id]])), inside, total: total - quote(inside).total };
}
const withVat = (cart, more) => quote(sumOf(cart, more)).total - quote(cart).total; // what things cost on top of a design, VAT and all
// what else would fit the budget, in blue, outside the total
const moreHTML = (more, cart, d) => Object.keys(more).length ? `<div class="mkd sg"><p class="kd">Your budget also has room for</p>${rowsOf(more).map(lineHTML).join('')}<div class="ln"><span>Suggested, with VAT. Not in the total</span><b>${aed(withVat(cart, more))}</b></div>${d ? `<button type="button" class="btn wide" id="seemore">Show these in my photo</button><p class="fine">${madeOf(d, 'more') ? 'Ready.' : 'Takes about a minute and counts as one of your 18 pictures a month.'}</p>` : ''}</div>` : '';
const moreText = (more, cart) => Object.keys(more).length ? `\n\n*Suggested, not in the total*\n${rowsOf(more).map(lineText).join('\n')}\nWith VAT: ${aed(withVat(cart, more))}` : '';
let plainFor = ''; // the design whose picture is to show nothing beyond its list
$('#rl').addEventListener('click', e => { if (e.target.id === 'seemore') { ph.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'center' }); $('#vw1 [data-v=more]').click() } if (e.target.id !== 'plain') return; plainFor = drawn.asked; drawn = null; f.requestSubmit() });
function price() {
  const o = read(), P = options(o)[o.level]; let left = []; if ((drawn?.set.less?.length || drawn?.set.more?.length) && drawn.asked === seenAs(P.cart, o.start) && (drawn.marks || '[]') === markKey()) { P.cart = { ...P.cart, ...art(drawn.cart) }; for (const k in P.cart) if (!(k in drawn.cart) && !OUT.has(k)) delete P.cart[k]; left = [...whyLess(drawn.set.less), ...whyMore(drawn.set.more)] }
  const Q = quote(P.cart), ok = Q.lines.length > 0, added = left.length && drawn.set.more?.length; $('#res').hidden = false; $('#rw').hidden = !ok;
  const M = made && drawn && added ? overOf(P.cart, drawn.set.more, o.budget) : null, more = ok && !M ? suggest(o, P, Q.total) : {}; P.over = M; P.extra = more;
  $('#rh').textContent = ok ? aed(Q.total) : 'A little more, please';
  $('#rp').textContent = ok ? `Approximate, with VAT, for everything in this list. Your budget: ${aed(o.budget)}.${M ? ` ${aed(M.total)} of it is over your budget, marked in orange.` : ''}` : 'This budget does not cover the first item yet. Move it up and try again.';
  $('#rl').innerHTML = ok ? linesHTML(Q, M) + '<div id="sug"></div>' + (P.missed.length ? `<p class="no">Not in this budget: ${P.missed.map(k => (N[k][2] || N[k][0]).toLowerCase()).join(', ')}.</p>` : '') + bareSay(P).map(t => `<p class="no">${t}</p>`).join('') + (P.tight?.length ? `<p class="no">Not in this space: ${P.tight.map(k => ALL[k][0].toLowerCase()).join(', ')}.</p>` : '') + left.map(t => `<p class="no">${t}</p>`).join('') + (added ? '<button type="button" class="nofit" id="plain">Make the picture without them</button>' : '') : '';
  $('#rf').textContent = ok ? 'The price follows this list. We confirm it after a visit.' + (o.place === 'in' ? (P.cart['green-wall'] ? ` The leafy wall is up to ${WALL.in} m high.` : '') + ' Each plant comes potted and placed.' : (o.wall ? ` The leafy wall is ${WALL.out} m high.` : '') + (o.start === 'scrap' ? ' Taking out the old garden, waste removal, levelling, and new soil and feed for the lawn and beds are included. Raised walls and lawn sprinklers are not. Concrete slabs, pergolas, sheds, community permits and trees over 8 m are priced at the site visit.' : o.start === 'fresh' ? ' Levelling, and new soil and feed for the lawn and beds, are included. Raised walls and lawn sprinklers are not.' : ' Removing what is there now, raised walls and lawn sprinklers are not included.')) : '';
  $('#rw').href = wa(`Hello stonenleaf, I pictured my space.\n${o.start ? STARTS[o.start][0] + '. ' : ''}${o.place === 'in' ? 'Indoors' : o.own.how === 'auto' ? 'Suggested design' : `Look: ${o.look}`}. Space: about ${o.size} m². ${LEVELS[o.level][0]}. Budget: ${aed(o.budget)}.\n\n${linesText(Q, M)}${moreText(more, P.cart)}\n\nI will attach my drawing and pictures here.`);
  const same = !!drawn && seenAs(drawn.cart, drawn.start) === seenAs(P.cart, o.start) && (drawn.marks || '[]') === markKey(); if (same) Object.assign(drawn, { cart: P.cart, over: M, extra: more, budget: o.budget }); view1?.marks?.(same ? drawn : null); $('#rx').hidden = !same; $('#pnow').hidden = !ok; $('#pnow').dataset.go = drawn && !same ? 1 : ''; $('#pnow').innerHTML = `<b>${aed(Q.total)}</b><span>${drawn && !same ? 'Show me the new one' : 'See every line'}</span>`;
  if (ok) $('#sug').outerHTML = moreHTML(more, P.cart, same && drawn.set.full ? drawn : null);
  const now = JSON.stringify([o.place, o.start, o.look, P.cart]); $('#show').textContent = drawn && !same ? 'Show me the new one' : 'Show me'; P.key = now; if (window.GROWS && ok) under({ cart: P.cart, place: o.place, size: o.size }); return P;
}
// The visitor's own photo goes to the picture service and comes back finished, with depth for the 3D view.
// A design already drawn comes back at once and does not use up another picture.
const drawnBefore = new Map;
function askPicture(place, look, cart, size, from = photo, put = null, extra = '') { const start = place === 'in' ? '' : begun() || 'keep', items = art(cart), keep = from === photo ? marks : [], k = [place, start, look, JSON.stringify(items), from.length, from.slice(-60), JSON.stringify(keep), put ? JSON.stringify(put.list) : '', extra].join(); if (!drawnBefore.has(k)) { const job = newPicture(place, look, items, size, from, keep, start, put, extra); drawnBefore.set(k, job); job.catch(() => drawnBefore.delete(k)) } return drawnBefore.get(k) }
async function newPicture(place, look, items, size, photo, marks, start, put, extra) {
  const mine = photo, d = await service('picture', { photo, place, look, items, size, marks, start, ...(extra && !put ? { [extra]: true } : {}), ...(put ? { put } : {}), ...(photo === window.photo_ && lensOf ? { lens: lensOf } : {}) }); const [a, z, b, y] = await Promise.all([d.picture, d.depth, mine, d.beforeDepth].map(pic)), W = 1024, H = Math.round(W * a.height / a.width), h = Math.round(600 * H / W);
  return { full: d.picture, after: flat(a, W, H), before: flat(b, W, H), depth: flat(z, 600, h), beforeDepth: flat(y, 600, h), notes: d.notes || [], lens: photo === window.photo_ ? lensOf : 0, less: d.less || [], more: (d.more || []).filter(m => N[m.id]), ...(put ? { cam: put.cam.found, high: put.cam.h, put: put.list, beside: d.beside, lost: d.lost || [], measured: d.put } : {}) };
}
// What had to be smaller or stay out, because a door opens there or the visitor marked the space. The list and the price follow the picture.
const lessOf = (cart, less) => { const c = { ...cart }; for (const { id, number } of less || []) if (c[id]) { if (number) c[id] = Math.min(c[id], number); else delete c[id] } return c };
// What the picture shows beyond the list goes into the list, with its price.
const moreOf = (cart, more) => { const c = { ...cart }; for (const { id, number } of more || []) if (N[id] && !c[id]) { c[id] = number; const pot = ROOM[id]?.[3]; if (pot) c[pot] = (c[pot] || 0) + number } return c };
const whyMore = (more, tail) => { const l = (more || []).filter(m => N[m.id]); return l.length ? [`Also in your picture, so it is in your list and price: ${l.map(m => `${AREAS.includes(m.id) ? N[m.id][2] || N[m.id][0] : N[m.id][0].split(',')[0]}, ${amount(m.id, m.number)}`.replace(/^./, c => c.toLowerCase())).join('; ')}.${tail || ''}`] : [] };
const whyLess = less => (less || []).filter(l => N[l.id]).map(l => `${l.number ? `${N[l.id][0]}: now ${amount(l.id, l.number)}` : `Left out: ${N[l.id][0].toLowerCase()}`}. ${l.why.replace(/[.\s]*$/, '')}.`);
// how wide the camera sees, from the photo file itself: the 35 mm focal length, or 0. Nothing else is read from it.
let lensOf = 0; window.photo_ = '';
async function readLens(file) {
  try {
    const v = new DataView(await file.slice(0, 262144).arrayBuffer()); if (v.getUint16(0) !== 0xFFD8) return 0;
    for (let i = 2; i < v.byteLength - 12;) {
      const kind = v.getUint16(i), long = v.getUint16(i + 2); if (kind !== 0xFFE1 || v.getUint32(i + 4) !== 0x45786966) { if (kind >> 8 !== 0xFF || kind === 0xFFDA) return 0; i += 2 + long; continue }
      const o = i + 10, le = v.getUint16(o) === 0x4949, u2 = p => v.getUint16(p, le), u4 = p => v.getUint32(p, le), find = (at, tag) => { const n = u2(at); for (let k = 0; k < n; k++) if (u2(at + 2 + k * 12) === tag) return at + 2 + k * 12; return 0 };
      const sub = find(o + u4(o + 4), 0x8769), mm = sub && find(o + u4(sub + 8), 0xA405), f = mm ? u2(mm + 8) : 0; return f >= 10 && f <= 120 ? f : 0;
    }
  } catch { } return 0;
}
// it takes about 40 seconds, so say what is happening
const stages = (say, job) => {
  const t = [['Studying your light', 0], ['Planning the arrangement', 6], ['Placing every plant', 16], ['Drawing your space', 26], ['Almost there', 48], ['Still drawing, not long now', 75]].map(([w, s]) => setTimeout(() => say(w), s * 1000));
  return job.finally(() => t.forEach(clearTimeout));
};
// saves a real file to the phone or computer
const SAVED = 'Saved. You will find it in your downloads.';
function save(file, name) { const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000) }
const blobOf = async pic => typeof pic === 'string' ? (await fetch(pic)).blob() : new Promise(r => pic.toBlob(r, 'image/jpeg', .94));
async function savePicture(b, pic, name) { const was = b.textContent; b.disabled = true; try { save(await blobOf(pic), `stonenleaf-${name}.jpg`); b.textContent = 'Saved' } catch { b.textContent = 'Try again' } setTimeout(() => { b.textContent = was; b.disabled = false }, 2600) }
// a pencil drawing of a picture, for the drawing and for placing things by hand
function pencil(src) {
  const w = src.width, h = src.height, c = document.createElement('canvas'), b = document.createElement('canvas'); c.width = w; c.height = h; b.width = Math.ceil(w / 9); b.height = Math.ceil(h / 9);
  const x = c.getContext('2d', { willReadFrequently: true }); b.getContext('2d').drawImage(src, 0, 0, b.width, b.height); x.imageSmoothingQuality = 'high'; x.drawImage(b, 0, 0, w, h); const soft = x.getImageData(0, 0, w, h).data; x.drawImage(src, 0, 0, w, h);
  const im = x.getImageData(0, 0, w, h), q = im.data, g = (a, i) => a[i] * .3 + a[i + 1] * .59 + a[i + 2] * .11;
  for (let i = 0; i < q.length; i += 4) { const v = g(q, i), s = g(soft, i), e = Math.min(1, (v + 6) / (s + 6)), o = 255 * Math.pow(e, 2.6) * (.74 + .26 * Math.min(1, s / 150)); q[i] = q[i + 1] = q[i + 2] = o } x.putImageData(im, 0, 0); return c;
}
// the picture as it is shown now: before, finished, or at the hour chosen
const shownNow = (d, bef) => bef.dataset.was ? [d.set.before, 'before'] : [d.now?.full || d.now?.after || d.set.full || d.set.after, d.now?.name || 'picture'];
// what the visitor laid down is drawn exactly as laid, in the same metres, where the finished picture holds it
const asPlaced = (p, set) => {
  if (!p || !set.put || !set.high) return p; const [cx, cy] = p.camera, on = ([x, y]) => [cx + x, cy - y].map(v => Math.round(v * 100) / 100), r = new Map, kinds = { 'natural-lawn': 'lawn', 'porcelain-paving': 'paving', 'stone-path': 'paving', 'planting-bed-soil': 'bed', pool: 'pool', pond: 'pond' };
  const within = ([a, b], c) => { let k = false; c.forEach(([u, v], i) => { const [e, f] = c[(i + 1) % c.length]; if ((v > b) !== (f > b) && a < (e - u) * (b - v) / (f - v) + u) k = !k }); return k };
  // a single piece that stands where it was put is drawn there, at its true size
  const done = new Set, single = q => {
    const t = p.things.find(t => t.id === q.id), [x, y] = on([q.x, q.y]), s = t?.spots.filter(s => !done.has(s)).sort((a, b) => Math.hypot(a[0] - x, a[1] - y) - Math.hypot(b[0] - x, b[1] - y))[0]; if (!s || Math.hypot(s[0] - x, s[1] - y) > 1.5) return;
    const [u, v] = s, k = t.marks.find(m => Math.hypot(m[0] - u, m[1] - v) < .3), a = q.turn * Math.PI / 180, w = Math.abs(q.w * Math.cos(a)) + Math.abs(q.d * Math.sin(a)), h = Math.abs(q.w * Math.sin(a)) + Math.abs(q.d * Math.cos(a)); done.add(s);
    if (t.kind === 'tree' || t.kind === 'plant') [s[0], s[1]] = [x, y]; else s.splice(0, 5, x, y, q.w, q.d, -q.turn); if (k) [k[0], k[1]] = [x, y];
    if (t.parts?.length) { // the parts of a set keep their order inside the outline of the set
      const half = z => { const b = (z[4] || 0) * Math.PI / 180; return [(Math.abs(z[2] * Math.cos(b)) + Math.abs(z[3] * Math.sin(b))) / 2, (Math.abs(z[2] * Math.sin(b)) + Math.abs(z[3] * Math.cos(b))) / 2] }, e = t.parts.map(z => { const [i, j] = half(z); return [z[0] - i, z[1] - j, z[0] + i, z[1] + j] }), l = Math.min(...e.map(z => z[0])), o = Math.min(...e.map(z => z[1])), r = Math.max(...e.map(z => z[2])), b = Math.max(...e.map(z => z[3])), kx = w / (r - l), ky = h / (b - o);
      t.parts = t.parts.map(z => { const flat = Math.abs(Math.sin((z[4] || 0) * Math.PI / 180)) < .7; return [x - w / 2 + (z[0] - l) * kx, y - h / 2 + (z[1] - o) * ky, z[2] * (flat ? kx : ky), z[3] * (flat ? ky : kx), ...z.slice(4)] });
    }
  };
  set.put.forEach((q, i) => {
    const m = set.measured?.[i]; if (!m) return; if (!p.inside && q.n === 1 && !q.ring && !q.wall && !q.lift && m.off != null && m.off <= .5) single(q); if (!(m.held >= .6)) return; const t = p.things.find(t => t.id === q.id);
    if (q.id === 'rug') { if (t) { t.spots = [[...on([q.x, q.y]), q.w, q.d, -q.turn, 0]] } return }
    if (kinds[q.id] && q.ring) r.set(q.id, [...(r.get(q.id) || []), q.ring.map(on)]);
  });
  for (const [id, rings] of r) {
    p.ground = (p.ground.some(g => g.kind === 'gravel') ? p.ground.map(g => g.id === id ? { ...g, id: '', kind: 'gravel', label: '' } : g) : p.ground.filter(g => g.id !== id)).concat(rings.map(corners => ({ id, kind: kinds[id], label: N[id][2] || N[id][0], corners })));
    const t = p.things.find(t => t.id === id); if (t) { t.marks = t.marks.map(m => rings.some(c => within(m, c)) ? m : [...rings[0].reduce((s, q) => [s[0] + q[0] / rings[0].length, s[1] + q[1] / rings[0].length], [0, 0]), m[2], m[3]]) }
  }
  return p;
};
// the plan from above, read from the finished picture when a drawing is saved, and kept with the design
const planOf = d => {
  if (!d.set.full || !PICTURE_SERVICE) return null; const items = art(d.cart), k = JSON.stringify(items), kept = d.set.plans ||= {};
  return kept[k] ||= service('plan', { photo: d.set.full, place: d.place, items, size: d.size, ...(d.set.lens ? { lens: d.set.lens } : {}), ...(d.set.cam ? { cam: d.set.cam, high: d.set.high } : {}) }).then(r => asPlaced(r.plan, d.set)).catch(() => null).then(p => { if (p) kept[k].ready = 1; else delete kept[k]; return p });
};
// the part that makes the PDF is fetched when it is first needed
const penReady = () => window.exportDrawing ? null : new Promise((y, n) => { const s = document.createElement('script'); s.src = 'drawing.js?v=60'; s.onload = y; s.onerror = n; document.head.append(s) });
// the design as a file for the team
async function sendDrawing(b, d, say = b.nextElementSibling, host) {
  const was = b.textContent, job = planOf(d), kind = !d.set.full ? 'file' : d.set.plans?.[JSON.stringify(art(d.cart))]?.ready ? 'file' : 'plan', end = host ? waiting(host, kind) : waiting(say, kind, true); b.disabled = true; b.textContent = 'Drawing it up'; if (kind === 'plan') say.textContent = 'We draw your plan and add your pictures from dawn to night. ' + (d.place === 'in' ? 'About a minute.' : 'About two minutes.');
  try {
    const [plan, views, over] = await Promise.all([job, hoursFor(d), d.over ? marked(d, 'over').catch(() => null) : null]), add = d.extra && Object.keys(d.extra).length ? d.extra : null, seen = add && await madeOf(d, 'more')?.catch(() => null);
    await penReady();
    const Q = quote(d.cart), rowOf = l => [nameOf(l), l.id === 'setup' || !N[l.id][1] ? '' : amount(l.id, l.q), aed(l.sum)], overRows = d.over ? rowsOf(d.over.cart).map(rowOf) : [], addRows = add ? rowsOf(add).map(rowOf) : [], file = await exportDrawing({ set: { ...d.set, plan, start: d.start }, names: Object.fromEntries(Object.keys(d.cart).filter(i => N[i]).map(i => [i, AREAS.includes(i) && N[i][2] || nameOf({ id: i })])), views: views.map(([t, p]) => [t, p.after]), title: d.place === 'in' ? 'Room layout' : 'Garden layout', facts: `${d.sample ? 'Sample garden' : 'From the visitor’s photo'}, about ${d.size} m²${d.set.put ? ', arranged by the visitor' : ''}. ${new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}`, lines: [...grouped(within(Q, d.over), l => [rowOf(l)], t => [[t]], (h, l) => [...h, ...l]).flat(), ...(overRows.length ? [['Over your budget', MARKS.over], ...overRows.map(l => [...l, MARKS.over])] : []), [`VAT, ${PRICES.vat}%`, '', aed(Q.vat)]], total: aed(Q.total),
      more: addRows.length ? [['Your budget also has room for', MARKS.more], ...addRows.map(l => [...l, MARKS.more]), ['Suggested, with VAT. Not in the total', '', aed(withVat(d.cart, add)), MARKS.more]] : [],
      coloured: [over && { title: 'Over your budget', label: 'The same, with what is over', colour: MARKS.over, picture: over.after, rows: overRows, sum: ['Over in total, with VAT', aed(d.over.total)], note: `Your budget is ${aed(d.budget)}. The things in orange are in the picture and in the total. We leave them out if you prefer.` }, seen && { title: 'Suggested additions', label: 'With the suggestions', colour: MARKS.more, picture: seen.after, rows: addRows, sum: ['Suggested, with VAT', aed(withVat(d.cart, add))], note: `Your budget is ${aed(d.budget)}. The things in blue still fit it. They are not in the total.` }].filter(Boolean),
      data: { format: 'stonenleaf-design-1', made: new Date().toISOString(), place: d.place === 'in' ? 'indoors' : 'outdoors', square_metres: d.size, currency: 'AED', items: Q.lines.map(l => ({ id: l.id, name: nameOf(l), group: KINDS[kindOf(l.id)], quantity: l.q, unit: N[l.id]?.[1] || 'job', price: l.unit, sum: l.sum })), net: Q.net, vat: Q.vat, total: Q.total, ...(d.budget ? { budget: d.budget } : {}), ...(d.over ? { over_budget: Object.keys(d.over.cart) } : {}), ...(add ? { suggested: add } : {}), keep_clear: JSON.parse(d.marks || '[]'), ...(d.set.put ? { arranged: d.set.put } : {}), layout: plan } });
    const f = new File([file], 'stonenleaf-drawing.pdf', { type: 'application/pdf' });
    d.file = f; save(f, f.name); const no = [d.set.full && !plan && 'the plan from above', views.length < 3 && 'the evening pictures'].filter(Boolean); say.textContent = no.length ? `Saved in your downloads, without ${no.join(' and ')}. Not possible just now, please save it again later.` : SAVED; return true;
  } catch { say.textContent = 'The drawing would not export just now. Please try again.' } finally { end(); b.disabled = false; b.textContent = was }
}
let drawn = null, drawn2 = null;
const mark1 = marker($('#ph'), $('#phb'), $('#mkb'), () => { cv.hidden = $('#pb').hidden = true; $('#phb').hidden = false; $('#phb').src = photo; tag('Draw around each spot to leave out') }, () => { if (drawn && space && drawn.marks === markKey()) { cv.hidden = $('#pb').hidden = false; $('#phb').hidden = true; tag('Drag to look around') } else tag('Your space today'); if (made) price() });
const mark2 = marker($('#bx'), $('#tph'), $('#mkb2'), () => { $('#cv2').hidden = $('#tpb').hidden = true; $('#tph').hidden = false; $('#tph').src = photo; $('#ttag').textContent = 'Draw around each spot to leave out' }, () => { if (drawn2 && space2 && shown && drawn2.marks === markKey()) { $('#cv2').hidden = $('#tpb').hidden = false; $('#tph').hidden = true; $('#ttag').textContent = 'Drag to look around' } else { shown = ''; $('#ttag').textContent = 'Your space today' } tryIt() });
 $('#rx').onclick = e => sendDrawing(e.currentTarget, drawn);
const sorry = err => err.message && err.message.length < 120 && !(err instanceof TypeError) ? err.message : 'We could not make the picture just now.';
async function perform(set) {
  space ||= window.Space3D && Space3D(cv, still); $('#wait').hidden = true;
  if (!space) { $('#phb').src = set.after.toDataURL('image/jpeg', .9); return }
  cv.hidden = false; $('#phb').hidden = true; space.set(set); turnTo($('#bef'), false); await space.play(); $('#pb').hidden = false; tag('Drag to look around');
}
// one button goes to the photo as it was and back: it always says what the next tap shows
const turnTo = (b, was) => { b.dataset.was = was ? 1 : ''; b.textContent = was ? 'After' : 'Before' };
$('#bef').onclick = e => { const v = !e.target.dataset.was; turnTo(e.target, v); space.before(v); tag(v ? 'Before' : 'After') };
// the drawing sits beside the picture; its progress is told on the picture itself
const onTag = t => ({ set textContent(v) { t.textContent = v || 'Drag to look around'; clearTimeout(t.back); if (v === SAVED || /not/i.test(v)) t.back = setTimeout(() => { if (t.textContent === v) t.textContent = 'Drag to look around' }, 7000) } });
$('#ddl').onclick = e => sendDrawing(e.currentTarget, drawn, onTag($('#phn')), ph);
$('#dl').onclick = e => savePicture(e.currentTarget, ...shownNow(drawn, $('#bef')));
$('#again').onclick = () => { turnTo($('#bef'), false); view1(drawn); space.set(drawn.set); space.play() };
cv.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') space.look(-.12); if (e.key === 'ArrowRight') space.look(.12) });
cv.addEventListener('lost', () => { space = null; showBefore() });
f.addEventListener('submit', async e => {
  e.preventDefault(); const need = missing(true); if (need) { $('#msg').textContent = need[2]; point(need[1], need[2]); return } const me = ++run, o = read(), P = options(o)[o.level]; $('#msg').textContent = ''; $('#show').disabled = true; $('#pb').hidden = true; view1(null); $('#wait').dataset.k = 'picture'; $('#wait').hidden = false;
  if (innerWidth < 900) ph.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'center' });
  try {
    if (!Object.keys(art(P.cart)).length) { made = P }
    else if (!photo && o.place === 'in') { await nap(400); made = P; $('#msg').textContent = 'Your price is below. Add a photo of your room to picture it.' }
    else if (!photo) {
      // the sample goes the same way as a visitor's own photo, so every choice shows; if that fails, the quick sample stands in
      let set; try { if (!PICTURE_SERVICE) throw Error(''); set = await stages(w => { if (me === run) tag(w) }, askPicture('out', o.look, P.cart, o.size, flat(await img('before'), 1200, 1600).toDataURL('image/jpeg', .92))) }
      catch (err) { set = await sampleSpace(P.cart); if (me === run) $('#msg').textContent = sorry(err) + ' This is the quick sample, so not every choice shows.' }
      if (me !== run) return; tag('A sample garden'); await perform(set); made = P; drawn = { set, asked: seenAs(P.cart, o.start), marks: markKey(), cart: moreOf(P.cart, set.more), start: o.start, place: o.place, size: o.size, sample: true }; view1(drawn);
    }
    else if (!PICTURE_SERVICE) { await nap(900); made = P; tag('Your photo. Price only for now'); $('#msg').textContent = 'Your price is below. Pictures of your own space are not switched on yet. Use the sample to see it in 3D.' }
    else {
      const set = await stages(w => { if (me === run) tag(w) }, askPicture(o.place, o.look, P.cart, o.size, photo, null, plainFor === seenAs(P.cart, o.start) ? 'lean' : '')); if (me !== run) return; await perform(set); made = P; drawn = { set, asked: seenAs(P.cart, o.start), start: o.start, cart: moreOf(lessOf(P.cart, set.less), set.more), place: o.place, size: o.size, marks: markKey() }; view1(drawn); markers.forEach(f => f());
    }
  } catch (err) { if (me !== run) return; made = P; tag(sorry(err)); retry(ph, err, () => f.requestSubmit()); $('#msg').textContent = sorry(err) + ' Your price is below.' }
  finally { $('#wait').hidden = true; $('#show').disabled = false }
  if (made && me === run) { fresh(); last = price().key }
});
$('#pnow').onclick = e => e.currentTarget.dataset.go ? f.requestSubmit() : $('#res').scrollIntoView({ behavior: still ? 'auto' : 'smooth' });
showBefore();

/* ---------- now you try ---------- */
const GROUPS = [
  ['Paving', 'stone', [['porcelain-paving', 24, 2]]], ['New lawn', 'lawn', [['natural-lawn', 45, 5]]], ['Stone pathway', '', [['stone-path', 8, 1]]],
  ['Planting', 'planting', [['planting-bed-soil', 14, 1], ['frangipani', 1, 1], ['bougainvillea', 4, 1], ['hibiscus', 8, 1], ['arabian-jasmine-mogra', 6, 1], ['fountain-grass', 10, 1]]],
  ['Drip irrigation', '', [['drip-irrigation', 14, 1]]], ['Palms', 'palms', [['date-palm', 2, 1]]], ['Lighting', 'light', [['garden-light', 8, 1]]]];
// With the visitor's own photo every tree can be chosen, and a room has its own plants. Pots are counted with the plants.
const kinds = all => { const by = {}; for (const k in all) (by[all[k][2]] ||= []).push(k); return Object.entries(by).map(([g, l]) => [g, '', l.map(k => [k, 0, 1])]) };
const LEAFY = ['Leafy wall', '', [['green-wall', 6, 1]]], OWN = [...GROUPS.slice(0, 3), ['Planting beds', '', GROUPS[3][2].slice(0, 1)], GROUPS[4], ...kinds(FLOWERS), ...kinds(TREES), LEAFY, ...SETS.out.slice(1).map(([t, all]) => [t === 'Features' ? 'Features and walls' : t, '', Object.values(all).map(a => [a[1], a[3](90), 1])])], INSIDE = [LEAFY, ...kinds(ROOM), ...SETS.in.map(([t, all]) => [t, '', Object.values(all).map(a => [a[1], a[3](15), 1])])];
const stage = $('#stage'), own = $('#own'); let have = false, list = [], mode = '', space2 = null, shown = '', turn = 0; const on = new Set, amt = {}, brought = new Set;
stage.innerHTML = `<img class="base" src="img/plot.webp" alt="" loading="lazy"><img class="base n" src="img/plot-n.webp" alt="" loading="lazy">` + ['lawn', 'stone', 'planting', 'palms'].map(k => `<img class="w" data-k="${k}" src="img/w-${k}.webp" alt="" loading="lazy"><img class="l" data-k="${k}" src="img/l-${k}.webp" alt="" loading="lazy"><img class="l n" data-k="${k}" src="img/l-${k}-n.webp" alt="" loading="lazy">`).join('');
const inside = () => place() === 'in', there = n => have && !photo && !inside() && ['stone', 'lawn'].includes(list[n][1]), has = (g, k) => g[2].some(i => i[0] === k);
// areas start in proportion to the space in the photo
// in the long lists nothing is added until its own + is tapped
const long = () => list !== GROUPS, first = ([id, n, step]) => AREAS.includes(id) || id === 'drip-irrigation' ? Math.max(step, Math.round(n * (photo ? SIZES[size.value] / 90 : 1) / step) * step) : Math.max(n, step), start = i => amt[i[0]] = long() ? 0 : i[1] && first(i);
function tryCart() { const cart = {}; list.forEach((g, n) => { if ((on.has(n) || long()) && !there(n)) g[2].forEach(([id]) => { if (amt[id]) { cart[id] = amt[id]; const pot = ROOM[id]?.[3]; if (pot) cart[pot] = (cart[pot] || 0) + amt[id] } }) }); const from = inside() ? '' : begun() || (photo ? '' : 'fresh'), laid = AREAS.reduce((s, a) => s + (cart[a] || 0), 0); return from === 'scrap' ? { ...goneCart(), ...cart } : from === 'fresh' && laid ? { 'level-ground': laid, ...cart } : cart }
trying = () => {
  document.querySelectorAll('#tplace button').forEach(b => press(b, b.dataset.v === told()));
  const now = [place(), !!photo && photo.length, photo ? size.value : 0].join(); have = begun() === 'keep'; if (now === mode) return tryIt();
  const fresh = now.split(',').slice(0, 2).join() !== mode.split(',').slice(0, 2).join(); mode = now;
  if (!fresh) return tryIt();
  list = inside() ? INSIDE : photo ? OWN : GROUPS; on.clear(); list.forEach(g => g[2].forEach(start)); turn++; shown = ''; lean = false; brought.clear();
  $('#items').innerHTML = list.map((g, n) => `<div class="g" data-n="${n}"><button type="button" aria-pressed="false"><b>${g[0]}</b><em></em><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M12 3v18M3 12h18"/></svg></button><ul class="q" hidden>${g[2].map(([id, , step], i) => `<li${i > 7 ? ' class="xtra"' : ''} data-id="${id}" data-step="${step}"><span>${N[id][0]}<small>${aed(PRICES[id] + (PRICES[ROOM[id]?.[3]] || 0))} ${UNIT[N[id][1]] ? 'per ' + N[id][1] + (PRICES[id + '-fixed'] ? `, plus ${aed(PRICES[id + '-fixed'])} to build` : '') : ROOM[id]?.[3] ? 'each, with its pot' : 'each'}</small></span><span class="stp"><button type="button" aria-label="Less: ${N[id][0]}">−</button><output></output><button type="button" aria-label="More: ${N[id][0]}">+</button></span></li>`).join('')}${more(g[2].length, 8)}</ul></div>`).join('');
  $('#qt').parentNode.hidden = !long(); $('#qt').value = ''; own.hidden = !photo && !inside(); own.toggleAttribute('data-empty', !photo); if (photo) $('#tph').src = photo; else own.style.removeProperty('--a');
  space2?.stop(); $('#cv2').hidden = $('#tpb').hidden = $('#twait').hidden = true; $('#tph').hidden = false; $('#ttag').textContent = photo ? 'Your space today' : 'Add a photo of your room';
  $('#tfl').textContent = photo ? 'Change my photo' : 'Use my photo'; $('#tsample').hidden = !photo; $('#start').hidden = inside();
  tryIt();
};
// where the visitor put things on the photo; kept until they start over or change the photo
let put = null, placeJob = null, lean = false; // lean: the visitor took out something that the picture had added, so nothing is added any more
 const putFor = cart => { if (!put || put.photo !== photo || put.at !== place() || !window.inStep) return null; const list = inStep(cart, put.list); return list.length ? { cam: put.cam, list, doors: put.doors } : null }, tryKey = cart => { const p = putFor(cart); return seenAs(cart, begun()) + markKey() + (p ? JSON.stringify(p.list) : '') };
const part = (src, v) => new Promise((y, n) => { const s = document.createElement('script'); s.src = `${src}?v=${v}`; s.onload = y; s.onerror = n; document.head.append(s) });
$('#tput').onclick = async e => {
  if (!told()) { $('#tmsg').textContent = ASK; return } if (!inside() && !begun()) { $('#tmsg').textContent = NEED; $('#start').scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'center' }); return }
  const b = e.currentTarget, me = photo, at = place(), was = b.textContent; b.disabled = true; $('#tsorry').textContent = ''; b.textContent = 'Turning your photo into a drawing'; const end = waiting(b.parentNode, 'read', true);
  try {
    if (placeJob?.photo !== me || placeJob.at !== at) { placeJob = { photo: me, at, job: service('place', { photo: me, place: at, ...(lensOf ? { lens: lensOf } : {}) }) }; const j = placeJob; j.job.catch(() => { if (placeJob === j) placeJob = null }) }
    const [space, src] = await Promise.all([placeJob.job, pic(me), window.placer ? 0 : part('drag.js', 60)]); if (photo !== me || place() !== at) return;
    const cart = tryCart(); placer($('#put'), { picture: src, space, cart, inside: at === 'in', put: putFor(cart)?.list || [], marks, name: id => AREAS.includes(id) && N[id][2] || N[id][0].split(',')[0], amount, placed: id => !POTS[id] && !OUT.has(id) && !/^(drip-fixed|delivery|setup)/.test(id), done: (list, go) => { put = list.length ? { photo: me, at, cam: { found: space.found, h: space.h }, list, doors: space.doors || [] } : null; tryIt(); if (go) $('#tryshow').onclick({ currentTarget: $('#tryshow') }) } });
  } catch (err) { $('#tsorry').textContent = sorry(err) } finally { end(); b.disabled = false; b.textContent = was; tryIt() }
};
function tryIt() {
  const cart = tryCart(), Q = quote(cart), n0 = inside();
  document.querySelectorAll('.g').forEach(el => {
    const n = +el.dataset.n, a = on.has(n), t = there(n), b = el.firstElementChild, some = !long() || list[n][2].some(([id]) => amt[id]); b.disabled = t; b.setAttribute('aria-pressed', a && !t); el.lastElementChild.hidden = !a || t;
    el.querySelector('em').textContent = t ? 'Already there' : (long() ? some : a) ? aed(list[n][2].reduce((s, [id]) => s + amt[id] * (PRICES[id] + (PRICES[ROOM[id]?.[3]] || 0)) + (amt[id] ? PRICES[id + '-fixed'] || 0 : 0), 0) + (has(list[n], 'drip-irrigation') && amt['drip-irrigation'] ? PRICES['drip-fixed'] : 0)) : '';
    el.querySelectorAll('li').forEach(li => { const id = li.dataset.id; li.classList.toggle('some', !!amt[li.dataset.id]); li.querySelector('output').textContent = amount(id, amt[id]) });
    if (list === GROUPS && list[n][1]) stage.querySelectorAll(`[data-k=${list[n][1]}]`).forEach(i => i.classList.toggle('on', a || t));
  });
  stage.classList.toggle('night', list === GROUPS && on.has(GROUPS.length - 1)); const from = begun() || (photo ? '' : 'fresh'); document.querySelectorAll('#start button').forEach(b => press(b, b.dataset.v === from)); const fresh_ = from === 'scrap';
  $('#tot').textContent = Q.total ? aed(Q.total) : long() ? 'Pick your plants' : 'Tap to add'; $('#lines').innerHTML = Q.total ? linesHTML(Q) : ''; $('.sum details').hidden = !Q.total;
  $('#totn').textContent = !Q.total ? 'Every piece shows its price. Change any number.' : n0 ? 'Approximate, with VAT, delivery and set-up. Each plant comes potted and placed. The price follows this list.' : 'Approximate, with VAT, delivery and set-up. The price follows this list. ' + (fresh_ ? 'Taking out the old garden, waste removal, levelling, and new soil and feed for the lawn and beds are included. Concrete slabs, pergolas, sheds, community permits and trees over 8 m are priced at the site visit. Raised' : from === 'fresh' ? 'Levelling, and new soil and feed for the lawn and beds, are included. Raised' : photo && from !== 'fresh' ? 'Removing what is there now, raised' : 'Raised') + ' walls and lawn sprinklers are not included.';
  $('#tryw').hidden = !Q.total; $('#tryw').href = wa(`Hello stonenleaf, I ${n0 ? 'chose plants for my room' : 'made a garden'} on your page${n0 || !from ? '' : { fresh: ', starting afresh', scrap: ', scrapping the old garden and starting again', keep: ', adding to what I already have' }[from]}.\n\n${linesText(Q)}${photo ? '\n\nI will attach my drawing and pictures here.' : ''}`);
  const b = $('#tryshow'), key = tryKey(cart), any = Object.keys(art(cart)).length > 0; b.hidden = !photo || !PICTURE_SERVICE || !any || key === shown; b.textContent = shown ? 'Show me the new one' : 'Show it on my photo'; $('#tryx').hidden = !any || n0 && !photo || !!photo && !PICTURE_SERVICE; $('#tput').hidden = !photo || !PICTURE_SERVICE || !any; $('#tput').textContent = putFor(cart) ? 'Move what I placed' : 'Place it myself';
}
$('#items').onclick = e => {
  const b = e.target.closest('button'); if (!b) return; const li = b.closest('li'), n = +b.closest('.g').dataset.n;
  if (li) { const s = +li.dataset.step * (b.textContent === '+' ? 1 : -1); const id = li.dataset.id; amt[id] = !amt[id] && s > 0 && long() ? first(list[n][2].find(i => i[0] === id)) : cl(amt[id] + s, 0, 500); if (!amt[id] && brought.has(id)) lean = true; if (!long() && list[n][2].every(([id]) => !amt[id])) { on.delete(n); list[n][2].forEach(start) } }
  else on.has(n) ? on.delete(n) : on.add(n); tryIt();
};
$('#start').onclick = e => { const v = e.target.closest('button')?.dataset.v; if (v && v !== begun()) $(`[name=start][value=${v}]`).click() };
$('#tplace').onclick = e => { const v = e.target.dataset.v; if (v && v !== told()) $(`[name=place][value=${v}]`).click() };
// The drawing is always one tap away. If this list has no picture yet, that is made first.
async function tryDesign(b, say) {
  const cart = tryCart(), key = tryKey(cart), was = b.textContent; say.textContent = ''; let d = photo && shown === key ? Object.assign(drawn2, { cart }) : null;
  if (!d) {
    b.disabled = true; b.textContent = 'Drawing it up'; say.textContent = 'This takes about a minute.'; const end = waiting(say, 'picture', true);
    try {
      if (photo) { await $('#tryshow').onclick({ currentTarget: $('#tryshow') }); d = drawn2 && shown === tryKey(tryCart()) ? drawn2 : null }
      else {
        const now = have ? (await sampleSpace({ 'natural-lawn': 1, 'porcelain-paving': 1 })).after : flat(await img('before'), 1200, 1600); let set;
        try { if (!PICTURE_SERVICE) throw 0; set = await askPicture('out', 'Oasis', cart, 90, now.toDataURL('image/jpeg', .92)) } catch { set = await sampleSpace({ ...cart, ...(have ? { 'natural-lawn': 1, 'porcelain-paving': 1 } : {}) }) }
        d = { set, cart: moreOf(cart, set.more), place: 'out', size: 90, sample: true };
      }
    } catch { d = null }
    end(); b.disabled = false; b.textContent = was; say.textContent = d ? '' : 'The drawing would not export just now. Please try again.';
  }
  return d;
}
$('#tryx').onclick = async e => { const b = e.currentTarget, d = await tryDesign(b, b.nextElementSibling); if (d) await sendDrawing(b, d) };
$('#tryshow').onclick = async e => {
  if (!told()) { $('#tmsg').textContent = ASK; return } if (!inside() && !begun()) { $('#tmsg').textContent = NEED; $('#start').scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'center' }); return }
  const me = ++turn, cart = tryCart(), key = tryKey(cart), b = e.currentTarget; b.disabled = true; $('#tmsg').textContent = $('#tsorry').textContent = ''; $('#twait').dataset.k = 'picture'; $('#twait').hidden = false; $('#tpb').hidden = true; view2(null);
  try {
    const set = await stages(w => { if (me === turn) $('#ttag').textContent = w }, askPicture(place(), read().look, cart, SIZES[size.value], photo, putFor(cart), lean ? 'lean' : 'finish')); if (me !== turn) return; $('#twait').hidden = true; for (const { id, number } of set.less) if (amt[id]) amt[id] = number; const extra = set.more?.filter(m => m.id in amt && !amt[m.id]) || []; for (const { id, number } of extra) { amt[id] = number; brought.add(id) } const now = set.less.length || extra.length ? tryCart() : cart; shown = tryKey(now); if (set.less.length) $('#tmsg').textContent = whyLess(set.less).join(' '); const called = i => (AREAS.includes(i) && N[i][2] || N[i][0].split(',')[0]).toLowerCase(), off = [set.lost?.length && `Not found in the picture: ${set.lost.map(([i, n]) => (amt[i] > 1 && !AREAS.includes(i) && n < amt[i] ? `${n} of ${amt[i]} ` : '') + called(i)).join(', ')}. Still in your list and price, and in its place at the site visit.`, set.beside?.length && `Not quite where you put it: ${[...new Set(set.beside)].map(called).join(', ')}. We set it out exactly at the site visit.`].filter(Boolean); if (off.length) $('#tmsg').textContent = off.join(' '); if (extra.length) $('#tmsg').textContent = [...whyLess(set.less), ...off, ...whyMore(extra, ' Take out what you do not want, and we make the picture again.')].join(' '); drawn2 = { set, cart: now, place: place(), size: SIZES[size.value], marks: markKey() }; tryIt(); // the list and the price first, also while the picture is out of sight
    space2 ||= window.Space3D && Space3D($('#cv2'), still); if (!space2) $('#tph').src = set.after.toDataURL('image/jpeg', .9);
    else { $('#cv2').hidden = false; $('#tph').hidden = true; markers.forEach(f => f()); space2.set(set); turnTo($('#tbef'), false); await space2.play(); if (me !== turn) return; $('#tpb').hidden = false }
    view2(drawn2); $('#ttag').textContent = space2 ? 'Drag to look around' : 'Your space, pictured';
  } catch (err) { if (me !== turn) return; $('#tsorry').textContent = sorry(err); $('#ttag').textContent = shown ? 'Drag to look around' : sorry(err); if (!shown) retry($('#bx'), err, () => $('#tryshow').click()); $('#tpb').hidden = !shown || !space2 }
  finally { b.disabled = false; if (me === turn) { $('#twait').hidden = true; tryIt() } }
};
$('#tbef').onclick = e => { const v = !e.target.dataset.was; turnTo(e.target, v); space2.before(v); $('#ttag').textContent = v ? 'Before' : 'After' };
$('#tddl').onclick = e => sendDrawing(e.currentTarget, drawn2, onTag($('#ttag')), $('#bx'));
$('#tdl').onclick = e => savePicture(e.currentTarget, ...shownNow(drawn2, $('#tbef')));
$('#tagain').onclick = () => { turnTo($('#tbef'), false); view2(drawn2); space2.set(drawn2.set); space2.play() };
$('#cv2').addEventListener('keydown', e => { if (e.key === 'ArrowLeft') space2.look(-.12); if (e.key === 'ArrowRight') space2.look(.12) });
$('#cv2').addEventListener('lost', () => { space2 = null; mode = ''; trying() });
trying();

/* ---------- services ---------- */
const S = [['Shape', 'shape', '#BDCBBA', '#0B8E36', '#050505', 'Stone first, then leaf', 'Terraces, paths and walls give a garden its bones. Planting brings it to life.'], ['Grow', 'grow', '#0B8E36', '#fff', '#fff', 'Every drop has a job', 'Precise, sustainable irrigation that takes water to the roots, where it counts.'], ['Gather', 'gather', '#4E4F49', '#fff', '#fff', 'Dinner is outside tonight', 'Custom gazebos and barbecue spaces, for long tables and good company.'], ['Water', 'water', '#83A080', '#fff', '#fff', 'Hear it before you see it', 'Fountains, ponds and falling water, crafted to bring calm to your garden.'], ['Glow', 'glow', '#050505', '#fff', '#fff', 'Evenings, switched on', 'Outdoor lighting and sound, designed together to set the mood.'], ['Thrive', 'thrive', '#eef2ed', '#0B8E36', '#050505', 'Still beautiful next year', 'Annual maintenance contracts, shaped to your garden and its seasons.']];
const sim = $('#sim'), sto = $('#services'), wd = $('#wd'); let si = 0, sx = null;
sim.innerHTML = S.map(s => `<img src="img/s-${s[1]}.webp" alt="" loading="lazy">`).join('');
// on a desktop every word has one size, set in style.css. On a phone each word fills the width: measured on a fresh copy, because Safari can give the width of the word before
function fitWord() {
  if (innerWidth >= 900) { wd.style.fontSize = ''; return }
  const copy = wd.cloneNode(true); copy.removeAttribute('id'); copy.style.cssText = 'font-size:100px;visibility:hidden'; sto.append(copy); const wide = copy.scrollWidth; copy.remove();
  wd.style.fontSize = Math.min(100 * (innerWidth - 2 * wd.offsetLeft) / wide, innerHeight * .2) + 'px';
}
// dark words turn white exactly where they cross the rock: a white copy, cut to the shape of the stone
const lit = $('#lit');
function light() {
  const s = S[si], on = s[4] !== '#fff'; lit.hidden = !on; if (!on) return;
  const o = sto.getBoundingClientRect(), i = sim.getBoundingClientRect(), t = $('#sh').parentNode.getBoundingClientRect(), box = lit.firstElementChild;
  lit.style.cssText = `left:${i.left - o.left}px;top:${i.top - o.top}px;width:${i.width}px;height:${i.height}px;--m:url(${new URL(`img/s-${s[1]}.webp`, document.baseURI)})`;
  box.style.cssText = `left:${t.left - i.left}px;top:${t.top - i.top}px;width:${t.width}px`; box.children[0].textContent = s[5]; box.children[1].textContent = s[6];
}
for (const e of [$('#sh').parentNode, sim, sto]) new ResizeObserver(light).observe(e);
new IntersectionObserver(light).observe(sto); document.fonts.ready.then(light);
function stone(n) {
  const d = n >= si ? 1 : -1; si = (n + S.length) % S.length; const s = S[si]; sto.style.background = s[2]; sto.style.color = s[4]; sto.dataset.t = s[4] === '#fff' ? 'l' : 'd'; wd.style.color = s[3]; wd.textContent = s[0]; sto.classList.toggle('tail', s[0] === 'Shape'); fitWord();
  if (!still) wd.animate([{ transform: `translateX(${d * 18}%)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 900, easing: 'cubic-bezier(.2,.7,.1,1)' });
  $('#sh').textContent = s[5]; $('#sp').textContent = s[6]; [...sim.children].forEach((m, i) => { const a = i === si; m.style.opacity = a ? 1 : 0; m.style.transform = a ? 'none' : `translateX(${i < si ? -14 : 14}%) scale(.92)` }); light(); if (!still && !lit.hidden) lit.animate([{ opacity: 0 }, { opacity: 0, offset: .45 }, { opacity: 1 }], { duration: 1100 }); frame();
}
$('#nx').onclick = () => stone(si + 1); $('#pv').onclick = () => stone(si - 1);
sto.addEventListener('pointerdown', e => { if (!e.target.closest('button')) sx = e.clientX }); addEventListener('pointerup', e => { if (sx !== null && Math.abs(e.clientX - sx) > 45) stone(si + (e.clientX < sx ? 1 : -1)); sx = null });
sto.addEventListener('keydown', e => { if (e.key === 'ArrowRight') stone(si + 1); if (e.key === 'ArrowLeft') stone(si - 1) });

/* ---------- scroll ---------- */
const top_ = $('#top'), secs = [...document.querySelectorAll('main>section')], hero = $('.hero img'); let lastY = scrollY, away = false;
// a word in the bar turns white while something black passes under it
const overBlack = el => { const r = el.getBoundingClientRect(), u = document.elementsFromPoint(r.left + r.width / 2, top_.offsetHeight / 2).find(e => !top_.contains(e) && getComputedStyle(e).backgroundColor !== 'rgba(0, 0, 0, 0)'); return !!u && getComputedStyle(u).backgroundColor.match(/\d+/g).slice(0, 3).every(v => v < 40) };
function frame() {
  // the logo bar leaves on the way down and comes back on the way up
  const now = Math.max(0, scrollY), moved = now - lastY; if (now < 60) away = false; else if (Math.abs(moved) > 5) away = moved > 0; if (Math.abs(moved) > 5 || now < 60) lastY = now;
  const vh = innerHeight, cur = secs.find(s => { const r = s.getBoundingClientRect(); return r.top <= 40 && r.bottom > 40 });
  top_.classList.toggle('off', away);
  if (cur) { const plain = !['hero', 'say', 'day', 'sto', 'end'].some(c => cur.classList.contains(c)); top_.classList.toggle('bg', now > 60); top_.classList.toggle('d', plain || cur.dataset.t === 'd') }
  if (!away) for (const el of top_.querySelectorAll('nav a,.logo,.r')) if (el.offsetWidth) el.classList.toggle('w', now > 60 && overBlack(el));
  let r = see.getBoundingClientRect(); if (!seen && r.top < vh * .4 && r.bottom > vh * .6) { seen = true; showIt() }
  r = say.getBoundingClientRect(); const k = cl((vh * .86 - r.top) / (vh * .55 + r.height * .5)); words.forEach((w, i) => w.classList.toggle('on', still || i / words.length < k));
  if (!still && scrollY < vh) hero.style.translate = `0 ${scrollY * .12}px`;
  r = day.getBoundingClientRect(); if (r.top < vh * .35 && r.bottom > vh * .5) tour();
}
/* ---------- one section at a time with a mouse wheel, a trackpad or the keyboard ---------- */
// Phones and tablets do this by themselves. Inside a section taller than the screen the page scrolls as usual; only its end is a stop.
if (!still && matchMedia('(pointer:fine)').matches) {
  let moving = 0, quiet = 0, push = 0, aim = 0, last = 0, size = 0;
  const room = () => document.documentElement.scrollHeight - innerHeight, jump = y => scrollTo({ top: y, behavior: 'instant' });
  const stops = () => { const all = []; for (const s of secs) { const a = Math.round(s.getBoundingClientRect().top + scrollY), b = a + s.offsetHeight - innerHeight; all.push([Math.min(a, room()), Math.min(b - a < innerHeight * (s === secs[0] ? .12 : .06) ? a : b, room())]) } return all };
  const travel = to => { const from = scrollY, t0 = performance.now(), long = cl(420 + Math.abs(to - from) * .45, 480, 900), id = moving = t0 || 1; const step = now => { if (moving !== id) return; const t = cl((now - t0) / long); jump(from + (to - from) * (1 - (1 - t) ** 3)); if (t < 1) requestAnimationFrame(step); else { moving = 0; aim = to } }; requestAnimationFrame(step) };
  // Where a picture stands beside a long list, the wheel over the picture's side goes straight to the end or the start of the list; over the list it scrolls as usual.
  const SIDES = [['#yours', '.pcol'], ['#try', '.st'], ['#care', '.pcol']].map(([s, p]) => [$(s), $(`${s} ${p}`)]);
  const beside = e => { const [s, pic] = SIDES.find(q => q[0].contains(e.target)) || [], r = pic?.getBoundingClientRect(); return r && r.width && r.width < innerWidth * .65 && e.clientX <= r.right ? s : null };
  // where a move of dy leads: null while there is more of this section to read, or the place to stop
  const next = (dy, past) => {
    const all = stops(), y = scrollY, from = performance.now() - last < 200 ? aim : y;
    if (dy > 0) { const i = all.findLastIndex(q => q[0] <= y + 2); if (i < 0) return null; const [, end] = all[i]; if (end - y > 2) return from + dy < end && past !== secs[i] ? null : end; const n = all.find(q => q[0] > y + 2); return n ? n[0] : null }
    const i = all.findLastIndex(q => q[0] <= y + 2); if (i < 0) return null; const [top] = all[i]; if (y - top > 2) return from + dy > top && past !== secs[i] ? null : top; const p = all.slice(0, i).findLast(q => q[1] < y - 2); return p ? p[1] : null;
  };
  // a list or a window that can still scroll by itself keeps the wheel
  const own = (e, dy) => { for (let n = e.target; n && n !== document.body && n.nodeType === 1; n = n.parentElement) { if (n.tagName === 'DIALOG') return true; if (n.scrollHeight > n.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(n).overflowY) && (dy > 0 ? n.scrollTop + n.clientHeight < n.scrollHeight - 1 : n.scrollTop > 0)) return true } return false };
  addEventListener('wheel', e => {
    if (e.ctrlKey || e.shiftKey || Math.abs(e.deltaX) > Math.abs(e.deltaY) || !e.deltaY || innerHeight < 480 || document.querySelector('dialog[open]')) return;
    const dy = e.deltaY * (e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? innerHeight : 1), now = performance.now(), gap = now - quiet, more = Math.abs(dy) > size * 1.6 + 8; quiet = now; size = gap > 200 ? Math.abs(dy) : Math.max(Math.abs(dy), size * .92);
    if (moving) { e.preventDefault(); return }
    if (own(e, dy)) return;
    // what is left of the last push of a trackpad does not carry on into the next section
    if (now - landed < 260 && gap < 120 && !more) { e.preventDefault(); landed = now; return }
    const to = next(dy, beside(e)); if (to === null) { aim = (now - last < 200 ? aim : scrollY) + dy; last = now; push = 0; return }
    e.preventDefault(); push = gap > 300 || Math.sign(push) !== Math.sign(dy) ? dy : push + dy; if (Math.abs(push) < 24) return; push = 0; go(to);
  }, { passive: false });
  let landed = 0; const go = to => { travel(to); const wait = () => moving ? requestAnimationFrame(wait) : landed = performance.now(); requestAnimationFrame(wait) };
  addEventListener('keydown', e => {
    if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || document.querySelector('dialog[open]') || innerHeight < 480) return;
    const page = innerHeight * .86, dy = { PageDown: page, PageUp: -page, ' ': e.shiftKey ? -page : page, ArrowDown: 90, ArrowUp: -90 }[e.key]; if (!dy || e.target.closest('input,textarea,select,[contenteditable]') || e.key === ' ' && e.target.closest('button,a,summary,label')) return;
    e.preventDefault(); if (moving) return; const to = next(dy); go(to === null ? cl(scrollY + dy, 0, room()) : to);
  });
  for (const k of ['pointerdown', 'hashchange']) addEventListener(k, () => moving = 0);
}
top_.addEventListener('focusin', () => { away = false; top_.classList.remove('off') });
let tick = 0; addEventListener('scroll', () => { if (!tick) { tick = 1; requestAnimationFrame(() => { tick = 0; frame() }) } }, { passive: true });
addEventListener('resize', () => { fitWord(); frame() }); document.fonts?.ready.then(fitWord);
setDay(0); stone(0); place3(); lights(0); frame();
finder($('#qt'), () => [$('#items')], 'li', '.g');

/* ---------- entrances ---------- */
if (!still && window.IntersectionObserver) {
  const seen = new IntersectionObserver(l => l.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in-view'); seen.unobserve(e.target) } }), { rootMargin: '0px 0px -12% 0px' });
  document.querySelectorAll('.head,.look,.mh,.pcol,#f>*,.tx>h2,.how .let,.hg>*,.end>h2,.end>.lead,.end>ul').forEach((e, i) => { if (e.getBoundingClientRect().top > innerHeight) { e.classList.add('rise'); seen.observe(e) } });
}

/* On a phone the picture stays on screen while a long list moves under it. A swipe on the picture moves past the whole list:
   down goes back to the start of the section, up goes on to the price. */
{
  const st = $('#try .st'), sec = $('#try'), end = $('#try .sum'); let t0 = null;
  st.addEventListener('touchstart', e => { const t = e.touches[0]; t0 = e.touches.length === 1 && innerWidth < 900 ? { x: t.clientX, y: t.clientY } : null }, { passive: true });
  st.addEventListener('touchmove', e => {
    if (!t0) return; if (t0.go) { if (e.cancelable) e.preventDefault(); return }
    const t = e.touches[0], dx = t.clientX - t0.x, dy = t.clientY - t0.y; if (Math.abs(dy) < 6 || Math.abs(dy) < Math.abs(dx) * 1.2) return;
    const top = sec.getBoundingClientRect().top, low = end.getBoundingClientRect().bottom - innerHeight;
    if (!e.cancelable || (dy > 0 ? top > -60 : low < 60 || top > 10)) { t0 = null; return }
    e.preventDefault(); t0.go = 1; scrollBy({ top: dy > 0 ? top : low + 16, behavior: still ? 'auto' : 'smooth' });
  }, { passive: false });
}

/* ---------- a few birds cross the sky once, when the page opens ---------- */
function birds() {
  const box = $('.hero'), c = document.createElement('canvas'), g = c.getContext('2d'); if (!g || scrollY > innerHeight * .3) return;
  c.className = 'birds'; c.setAttribute('aria-hidden', 'true'); box.append(c); const k = Math.min(2, devicePixelRatio || 1), W = c.clientWidth, H = c.clientHeight; c.width = W * k; c.height = H * k; g.scale(k, k);
  // each bird: how far behind the first, how high, how big, its own beat
  const unit = cl(W * .034, 13, 34), flock = [[0, .47, 1], [.075, .4, .84], [.1, .55, .9], [.17, .35, .7], [.2, .49, .76], [.27, .6, .62], [.33, .43, .55]].map(([late, y, size], i) => ({ late, y, size: size * unit, beat: 15.5 + i * 1.3 % 3, from: i * 2.1, sway: i * 1.7 }));
  const LONG = 3400, yaw = .5, tip = .62, cy = Math.cos(yaw), sy = Math.sin(yaw), ct = Math.cos(tip), st = Math.sin(tip);
  const one = (b, x, y, turn, t) => {
    // the wing has a shoulder and a wrist; the hand follows the arm a little later, and now and then the bird glides
    const rest = .5 + .5 * Math.sin(t * 2.3 + b.sway), a = (.62 * Math.sin(t * b.beat + b.from) * (.35 + .65 * rest)) + .16, h = a - .5 * Math.cos(t * b.beat + b.from) * (.35 + .65 * rest) - .12, s = b.size;
    const p = (f, up, side) => { const q = f * cy + side * sy, d = -f * sy + side * cy; return [q * s, -(up * ct + d * st) * s] };
    const wing = m => { const wr = .52, wx = wr * Math.cos(a), wy = wr * Math.sin(a), ex = wx + .72 * Math.cos(h), ey = wy + .72 * Math.sin(h), P = (f, u, z) => p(f, u, z * m), q = (c1, to) => g.quadraticCurveTo(...c1, ...to);
      g.beginPath(); g.moveTo(...P(.2, .02, .04)); q(P(.33, wy * .55, wx * .6), P(.27, wy, wx)); q(P(.2, (wy + ey) / 2 + .05, (wx + ex) / 2), P(-.2, ey, ex)); q(P(-.12, (wy + ey) / 2, (wx + ex) / 2), P(-.1, wy, wx)); q(P(-.13, wy * .5, wx * .5), P(-.17, 0, .04)); g.closePath(); g.fill() };
    g.save(); g.translate(x, y); g.rotate(turn); wing(1);
    g.beginPath(); g.moveTo(...p(.56, .02, 0)); g.quadraticCurveTo(...p(.4, .13, 0), ...p(.08, .09, 0)); g.quadraticCurveTo(...p(-.3, .05, 0), ...p(-.62, .02, .1)); g.lineTo(...p(-.6, 0, -.1)); g.quadraticCurveTo(...p(-.2, -.11, 0), ...p(.12, -.1, 0)); g.quadraticCurveTo(...p(.42, -.08, 0), ...p(.56, .02, 0)); g.fill(); wing(-1); g.restore();
  };
  const t0 = performance.now(), run = now => {
    const t = (now - t0) / LONG; g.clearRect(0, 0, W, H); if (t > 1.02 || scrollY > innerHeight) { c.remove(); return }
    for (const b of flock) { const u = t * 1.42 - b.late; if (u < -.05 || u > 1.1) continue; const path = v => [(-.08 + v * 1.18) * W, (b.y + .1 - v * .34 + Math.sin(v * 5 + b.sway) * .018) * H], [x, y] = path(u), [x2, y2] = path(u + .02); g.fillStyle = `rgb(24 31 44/${(.62 + .3 * b.size / unit).toFixed(2)})`; one(b, x, y, Math.atan2(y2 - y, x2 - x), (now - t0) / 1000) }
    requestAnimationFrame(run);
  }; requestAnimationFrame(run);
}
if (!still) { const fly = () => setTimeout(birds, 900); document.readyState === 'complete' ? fly() : addEventListener('load', fly, { once: true }) }

// a keyboard shows where it is on the page; a finger or a mouse does not need it
addEventListener('keydown', e => { if (!e.metaKey && !e.ctrlKey && !e.altKey) document.documentElement.classList.add('keys') }, true);
addEventListener('pointerdown', () => document.documentElement.classList.remove('keys'), true);
