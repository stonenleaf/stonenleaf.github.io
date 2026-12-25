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
  'porcelain-paving': ['Porcelain paving', 'm²'], 'natural-lawn': ['Natural lawn', 'm²'], 'planting-bed-soil': ['Planting beds, new soil', 'm²'],
  'drip-irrigation': ['Drip irrigation', 'm²'], 'drip-fixed': ['Irrigation controller and connection', ''], 'bougainvillea': ['Bougainvillea', 'each'], 'hibiscus': ['Hibiscus', 'each'], 'arabian-jasmine-mogra': ['Arabian jasmine', 'each'],
  'fountain-grass': ['Fountain grass', 'each'], 'desert-rose': ['Desert rose', 'each'], 'garden-light': ['Garden light', 'each'], 'water-feature': ['Free-standing fountain, with pump', 'each']
};
// Trees come first in every list, then the plants for a room and their pots. Names and sizes sit beside the prices.
const nameSize = t => `${t[0]}, ${t[1]}`;
for (const k in TREES) N[k] = [nameSize(TREES[k]), 'each', TREES[k][0]];
for (const k in ROOM) N[k] = [nameSize(ROOM[k]), 'each', ROOM[k][0]];
for (const k in POTS) N[k] = [POTS[k], 'each', 'Pots'];
const isIn = k => k in ROOM || k in POTS;
const AREAS = ['porcelain-paving', 'natural-lawn', 'planting-bed-soil'];
function quote(cart) {
  const lines = [];
  for (const id in N) {
    const q = cart[id] || 0;
    if (id === 'drip-fixed') { if (cart['drip-irrigation'] > 0) lines.push({ id, q: 1, unit: PRICES[id], sum: PRICES[id] }); continue }
    if (q > 0) lines.push({ id, q, unit: PRICES[id], sum: q * PRICES[id] });
  }
  if (!lines.length) return { lines, net: 0, vat: 0, total: 0 };
  const area = AREAS.reduce((s, a) => s + (cart[a] || 0), 0);
  const visit = lines.every(l => isIn(l.id)) ? PRICES['visit-in'] : PRICES.setup.filter(b => area >= b[0]).pop()[1];
  lines.push({ id: 'setup', q: 1, unit: visit, sum: visit });
  const net = lines.reduce((s, l) => s + l.sum, 0), vat = Math.round(net * PRICES.vat / 100);
  return { lines, net, vat, total: net + vat };
}
const nameOf = l => l.id === 'setup' ? 'Delivery and set-up' : N[l.id][0];
const qtyOf = l => l.id === 'setup' || !N[l.id][1] ? '' : N[l.id][1] === 'm²' ? `${l.q} m² at ${aed(l.unit)} per m²` : `${l.q} at ${aed(l.unit)} each`;
const linesHTML = Q => Q.lines.map(l => `<div class="ln"><span>${nameOf(l)}</span><b>${aed(l.sum)}</b>${qtyOf(l) ? `<small>${qtyOf(l)}</small>` : ''}</div>`).join('') +
  `<div class="ln"><span>VAT, ${PRICES.vat}%</span><b>${aed(Q.vat)}</b></div><div class="ln T"><span>Approximate total</span><b>${aed(Q.total)}</b></div>`;
const linesText = Q => Q.lines.map(l => `${nameOf(l)}${qtyOf(l) ? ', ' + (N[l.id][1] === 'm²' ? l.q + ' m²' : l.q) : ''}: ${aed(l.sum)}`).join('\n') + `\nVAT: ${aed(Q.vat)}\nApproximate total: ${aed(Q.total)}`;

/* ---------- opening words ---------- */
const say = $('#say');
say.innerHTML = say.textContent.trim().split(' ').map(w => `<span class="w">${w}</span>`).join(' ');
const words = [...say.children];

/* ---------- dawn to night ---------- */
const TIMES = ['Dawn', 'Morning', 'Midday', 'Dusk', 'Night'], skies = document.querySelectorAll('.day>img');
const sun = $('#sun'), orb = $('#orb'), day = $('#day');
let auto = 1, grab = null;
function setDay(v) {
  v = cl(v, 0, 100); sun.value = v; const t = v / 100;
  orb.setAttribute('cx', (1 - t) ** 2 * 10 + 2 * (1 - t) * t * 280 + t * t * 550); orb.setAttribute('cy', (1 - t) ** 2 * 78 - 2 * (1 - t) * t * 52 + t * t * 78);
  const at = t * (TIMES.length - 1); skies.forEach((s, i) => s.style.opacity = i ? sm(i - .85, i - .15, at) : 1);
  const n = TIMES[Math.round(at)];
  if ($('#dayw').textContent !== n) $('#dayw').textContent = n; sun.setAttribute('aria-valuetext', n);
}
sun.oninput = () => { auto = 0; setDay(+sun.value) };
day.addEventListener('pointerdown', e => { if (e.target !== sun) { auto = 0; grab = [e.clientX, +sun.value] } });
addEventListener('pointermove', e => { if (grab) setDay(grab[1] + (e.clientX - grab[0]) / innerWidth * 120) });
['pointerup', 'pointercancel'].forEach(n => addEventListener(n, () => grab = null));

/* ---------- five gardens ---------- */
const G = [
  ['Dawn', 'dawn', 'First light on the path, before the day begins.', [['Date palms', 'For height, and a skyline of your own.'], ['Ghaf', 'For shade, from the national tree of the UAE.'], ['Frangipani', 'For scent, close to where you sit.'], ['Bougainvillea', 'For colour, right through the heat.']]],
  ['Morning', 'morning', 'Built from the ground up.', [['Base', 'The part you never see matters most: firm, level ground, with a gentle slope to carry water away from the house.'], ['Stone', 'Patios, paths and walls with weight and warmth, in local and recycled materials where they suit.'], ['Planting', 'Good soil first. Then plants that love the sun, with mulch to keep their roots cool.'], ['Irrigation', 'Drip lines water the roots. Smart controllers look after the larger areas, so less goes to waste.']]],
  ['Midday', 'midday', 'Still above, busy below.', [['Form', 'A fountain, a pond or a wall of falling water. We draw it to suit your garden.'], ['Shell', 'It all rests on a watertight shell. Get that right, and the rest can be beautiful.'], ['Flow', 'A pump lifts the same water again and again. The sound of it falling is your reward.'], ['Clarity', 'Filters catch the dust. Water lilies shade the surface, which helps keep algae down.']]],
  ['Dusk', 'sunset', 'Made for long evenings.', [['Setting', 'Placed for the view, the breeze and the short walk from the kitchen.'], ['Shade', 'The sun moves, so we plan the shade. Your seat stays cooler when it matters.'], ['Barbecue', 'Counter space, storage and lighting, all built in. The cook never misses the party.'], ['Hidden lines', 'Power and water belong under the paving. The best cables are the ones you never see.']]],
  ['Night', 'night', 'Light only where it matters.', [['Layers', 'Low for the steps. Up into the palms. Close to the wall, to bring out the stone.'], ['Energy', 'Energy-efficient lights, for more glow and less power.'], ['Control', 'Smart lighting, so the garden is ready for the evening when you are.'], ['Sound', 'Music and light, planned as one, so the mood arrives all at once.']]]];
const rail = $('#rail'), dlg = $('#dlg'); let moved = 0, down = null;
rail.innerHTML = G.map((g, i) => `<button class="look" data-i="${i}" aria-label="${g[0]}, see how it is made"><img src="img/g-${g[1]}.webp" alt="" loading="lazy" draggable="false"><b>${g[0]}</b><span>How it is made</span></button>`).join('');
rail.addEventListener('pointerdown', e => { moved = 0; if (e.pointerType === 'mouse') down = [e.clientX, rail.scrollLeft] });
addEventListener('pointermove', e => { if (!down) return; moved = e.clientX - down[0]; if (Math.abs(moved) > 6) rail.classList.add('drag'); rail.scrollLeft = down[1] - moved });
addEventListener('pointerup', () => { down = null; rail.classList.remove('drag') });
rail.addEventListener('click', e => {
  const b = e.target.closest('.look'); if (!b || Math.abs(moved) > 6) return; const g = G[b.dataset.i];
  dlg.innerHTML = `<button class="x" aria-label="Close"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6"><path d="m4 4 12 12M16 4 4 16"/></svg></button><div class="dv"><img src="img/g-${g[1]}.webp" alt="The garden at ${g[0].toLowerCase()}"><div class="dt"><h2>${g[0]}</h2><p class="lead">${g[2]}</p><dl>${g[3].map(r => `<div><dt>${r[0]}</dt><dd>${r[1]}</dd></div>`).join('')}</dl></div></div>`;
  dlg.showModal(); document.body.style.overflow = 'hidden'; dlg.querySelector('.x').onclick = () => dlg.close();
});
dlg.addEventListener('close', () => document.body.style.overflow = '');

/* ---------- see it before we build it ---------- */
const see = $('.see'), sheet = $('#sheet'), area = $('#area'), bandCols = [...$('.bi').children];
// name, line on the paper where the piece is hinged (share of the 3:4 picture), when it rises
const PIECES = [['p-house', .6475, 0], ['p-palmR', .6, .16], ['p-palmL', .665, .28], ['p-plantR', .7, .4], ['p-plantL', .7, .5]].map(([n, y, d]) => {
  const mk = c => { const i = new Image; i.src = `img/${n}.webp`; i.alt = ''; i.className = c; i.style.transformOrigin = `50% ${y * 100}%`; i.style.clipPath = `inset(0 0 ${(1 - y) * 100}% 0)`; sheet.append(i); return i };
  return { sd: mk('sd'), pc: mk('pc'), d };
});
let cutA = .35, cutB = .655, seeP = 0, pull = null;
let wide = innerWidth / innerHeight > 1;
const soft = (dir, at) => `linear-gradient(to right,${dir ? '#0000' : '#000'} ${(at - .055) * 100}%,${dir ? '#000' : '#0000'} ${(at + .055) * 100}%)`;
const mask = (el, m) => { el.style.webkitMaskImage = m; el.style.maskImage = m };
function scene(p) {
  if (still) p = 1; seeP = p;
  const draw = sm(0, .15, p), rise = cl((p - .17) / .24), up = sm(.44, .6, p), full = sm(.62, .74, p), split = sm(.8, .92, p), tilt = 1 - up;
  sheet.style.transform = `translateY(${-6 * tilt}%) rotateX(${56 * tilt}deg) rotateZ(${-13 * tilt}deg) scale(${1 + (wide ? .22 : -.14) * tilt})`;
  PIECES.forEach(({ sd, pc, d }) => {
    const r = sm(d, d + .5, rise), live = up < 1 ? 1 : 0;
    pc.style.opacity = live * cl(r * 6); pc.style.transform = `rotateX(${-66 * r * tilt}deg)`;
    sd.style.opacity = live * .17 * r * tilt; sd.style.transform = `skewX(${-38 * r}deg) scaleY(${.62})`;
  });
  $('#tm').style.opacity = sm(.54, .6, p);
  const a = p < .5 ? -.1 + 1.25 * draw : -.1 + (cutA + .1) * split, b = 1.1 - 1.2 * full + (cutB + .1) * split;
  $('#td').style.opacity = p < .5 ? 1 - .45 * sm(.2, .4, p) : p < .62 ? .55 * (1 - sm(.5, .58, p)) : 1;
  mask($('#td'), p >= .5 && p < .62 ? 'none' : soft(0, a)); mask($('#tg'), soft(1, b));
  const k = p < .19 ? 0 : p < .62 ? 1 : 2; bandCols.forEach((c, i) => c.classList.toggle('on', p > .8 || i === k));
  const ready = p > .93; area.classList.toggle('ready', ready); $('#hint').classList.toggle('on', ready && !area.dataset.used);
}
function pullTo(x) {
  const r = sheet.getBoundingClientRect(), v = cl((x - r.left) / r.width, .02, .98); area.dataset.used = 1;
  if (pull === 'a') { cutA = v; cutB = Math.max(cutB, v + .04) } else { cutB = v; cutA = Math.min(cutA, v - .04) } scene(seeP);
}
area.addEventListener('pointerdown', e => { if (seeP < .93) return; const r = sheet.getBoundingClientRect(), v = (e.clientX - r.left) / r.width; pull = Math.abs(v - cutA) < Math.abs(v - cutB) ? 'a' : 'b' });
addEventListener('pointermove', e => { if (pull) pullTo(e.clientX) });
['pointerup', 'pointercancel'].forEach(n => addEventListener(n, () => pull = null));

/* ---------- picture your space ---------- */
const store = { get() { try { return JSON.parse(localStorage.snl || '{}') } catch { return {} } }, set(o) { try { localStorage.snl = JSON.stringify({ ...store.get(), ...o }) } catch { } } };
const visitor = () => { let id = store.get().id; if (!id) store.set({ id: id = Array.from(crypto.getRandomValues(new Uint8Array(12)), b => b.toString(16).padStart(2, '0')).join('') }); return id };
$('#priv').hidden = !PICTURE_SERVICE;
const LOOKS = {
  Oasis: { trees: ['date-palm'], shrubs: ['bougainvillea', 'fountain-grass'], part: { 'natural-lawn': .5, 'porcelain-paving': .14, 'planting-bed-soil': .2 } },
  Bloom: { trees: ['frangipani'], shrubs: ['bougainvillea', 'hibiscus'], part: { 'natural-lawn': .3, 'porcelain-paving': .14, 'planting-bed-soil': .36 } },
  Courtyard: { trees: ['frangipani'], shrubs: ['arabian-jasmine-mogra', 'fountain-grass'], part: { 'porcelain-paving': .55, 'planting-bed-soil': .22, 'natural-lawn': 0 } },
  Desert: { trees: ['ghaf'], shrubs: ['desert-rose', 'fountain-grass'], part: { 'porcelain-paving': .3, 'planting-bed-soil': .34, 'natural-lawn': 0 } }
};
const LOVE = { 'bougainvillea': 'Bougainvillea', 'hibiscus': 'Hibiscus', 'arabian-jasmine-mogra': 'Jasmine', 'fountain-grass': 'Grasses', 'desert-rose': 'Desert rose' };
const EXTRA = { water: 'A water feature', lights: 'Evening lights', drip: 'Drip irrigation', keepLawn: 'Keep my lawn', keepPaving: 'Keep my paving' };
const chip = (type, name, v, t, on) => `<label><input type="${type}" name="${name}" value="${v}"${on ? ' checked' : ''}><span>${t}</span></label>`;
const was = { place: 'out', look: 'Oasis', size: 60, love: ['date-palm', 'bougainvillea'], room: [], extra: ['lights', 'drip'], budget: 25000, level: 2, ...store.get().form };
const LEVELS = [['Light touch', .4], ['Fuller', .7], ['Complete', 1]], groups = (all, name, on) => { const by = {}; for (const k in all) (by[all[k][2]] ||= []).push(k); return Object.entries(by).map(([g, l], i) => `<details class="pk"${i === 0 || l.some(k => on.includes(k)) ? ' open' : ''}><summary>${g}</summary><div class="chips">${l.map(k => chip('checkbox', name, k, all[k][0], on.includes(k))).join('')}</div></details>`).join('') };
$('#looks').innerHTML = Object.keys(LOOKS).map(k => `<label><input type="radio" name="look" value="${k}"${k === was.look ? ' checked' : ''}><span><img src="img/k-${k.toLowerCase()}.webp" alt="">${k}</span></label>`).join('');
$('#place').innerHTML = [['out', 'Outdoors'], ['in', 'Indoors']].map(([v, t]) => chip('radio', 'place', v, t, v === was.place)).join('');
$('#room').innerHTML = groups(ROOM, 'room', was.room);
$('#trees').innerHTML = groups(TREES, 'love', was.love);
$('#love').innerHTML = Object.entries(LOVE).map(([k, t]) => chip('checkbox', 'love', k, t, was.love.includes(k))).join('');
$('#extra').innerHTML = Object.entries(EXTRA).map(([k, t]) => chip('checkbox', 'extra', k, t, was.extra.includes(k))).join('');
let trying = null; // redraws "Now you try" when the photo or the place changes
const f = $('#f'), bud = $('#bud'); size = $('#size');
// The space slider is fine for small rooms and quick for large gardens.
const SIZES = [2, 3, 4, 5, 6, 8, 10, 12, 15, 18, 20, 25, 30, 35, 40, 50, 60, 70, 80, 100, 120, 150, 200, 250, 300], BUDGETS = { out: [2000, 80000, 1000], in: [250, 10000, 250] };
// Asks the service whether the photo is indoors or out and about how big the space is. The visitor can always change it.
async function readSpace() {
  const me = run; tag('Reading your space'); $('#wait').hidden = false; $('#tmsg').textContent = 'Reading your space'; let d = null;
  try { const r = await fetch(PICTURE_SERVICE + '/read', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ visitor: visitor(), photo }) }); d = await r.json(); if (!r.ok) throw Error(d.message || '') }
  catch (err) { d = null; if (me === run) $('#msg').textContent = (err instanceof TypeError ? '' : err.message) || 'Set the size yourself, then choose what you would like.' }
  if (me === run) $('#tmsg').textContent = '';
  if (me !== run) return; $('#wait').hidden = true; tag('Your space today'); if (!d) return;
  if (d.place !== place()) { $(`[name=place][value=${d.place}]`).checked = true; setPlace(d.place) }
  size.value = nearest(d.size); for (const [v, on] of [['keepLawn', d.lawn], ['keepPaving', d.paving]]) $(`[name=extra][value=${v}]`).checked = !!on;
  fresh(); $('#msg').textContent = `It looks ${d.place === 'in' ? 'indoors' : 'outdoors'}, with about ${SIZES[size.value]} m² to work on. That is our best guess from one photo, so change it if you know better.`; $('#tmsg').textContent = `It looks ${d.place === 'in' ? 'indoors' : 'outdoors'}, with about ${SIZES[size.value]} m² to work on.`;
}
const nearest = n => SIZES.reduce((b, s, i) => Math.abs(s - n) < Math.abs(SIZES[b] - n) ? i : b, 0);
size.max = SIZES.length - 1; size.value = nearest(was.size);
const place = () => new FormData(f).get('place') || 'out';
function setPlace(p, keep) {
  f.dataset.place = p; [bud.min, bud.max, bud.step] = BUDGETS[p]; bud.value = keep || (p === 'in' ? 2000 : 25000); $('#sizel').textContent = p === 'in' ? 'Size of the room' : 'Space to work on';
}
setPlace(place(), was.budget);
const read = () => { const d = new FormData(f); return { place: place(), look: d.get('look'), size: SIZES[size.value], love: d.getAll('love'), room: d.getAll('room'), extra: d.getAll('extra'), budget: +bud.value, level: +(d.get('level') ?? was.level) } };

// Three ways to do the same space: part of the way, further, and everything that fits the budget.
function options(o) { const all = plan(o), top = Math.min(o.budget, quote(all.cart).total); return LEVELS.map(([, k]) => k === 1 ? all : plan({ ...o, budget: Math.round(top * k) })) }
// Fills the budget one real item at a time. Nothing is added that would take the total over it.
function plan(o) {
  if (o.place === 'in') return planRoom(o);
  const L = LOOKS[o.look], cart = {}, x = k => o.extra.includes(k), missed = [];
  const add = more => { const next = { ...cart }; for (const k in more) next[k] = (next[k] || 0) + more[k]; if (quote(next).total > o.budget) return false; Object.assign(cart, next); return true };
  const trees = o.love.filter(k => k in TREES), shrubs = o.love.filter(k => k in LOVE);
  const T = trees.length ? trees : L.trees, S = shrubs.length ? shrubs : L.shrubs, drip = x('drip');
  if (x('water') && !add({ 'water-feature': 1 })) missed.push('water-feature');
  T.forEach(k => { if (!add({ [k]: 1 }) && trees.includes(k)) missed.push(k) });
  const goal = { ...L.part }; if (x('keepLawn')) goal['natural-lawn'] = 0; if (x('keepPaving')) goal['porcelain-paving'] = 0;
  const max = k => Math.round((goal[k] || 0) * o.size), bed = n => { const m = { 'planting-bed-soil': n, ...(drip ? { 'drip-irrigation': n } : {}) }; for (let i = 0; i < n * 2; i++) { const s = S[(((cart['planting-bed-soil'] || 0) * 2) + i) % S.length]; m[s] = (m[s] || 0) + 1 } return m };
  let go = true, wantsLight = x('lights') ? Math.max(4, Math.round(o.size / 10)) : 0; const maxTrees = Math.max(T.length, Math.round(o.size / 25));
  while (go) {
    go = false; const b = cart['planting-bed-soil'] || 0;
    if (b < max('planting-bed-soil')) go = add(bed(Math.min(2, max('planting-bed-soil') - b))) || go;
    if ((cart['garden-light'] || 0) < wantsLight) go = add({ 'garden-light': 1 }) || go;
    for (const k of ['natural-lawn', 'porcelain-paving']) { const h = cart[k] || 0; if (h < max(k)) go = add({ [k]: Math.min(k === 'natural-lawn' ? 4 : 2, max(k) - h) }) || go }
    const n = T.reduce((s, k) => s + (cart[k] || 0), 0);
    if (n < maxTrees && b > max('planting-bed-soil') * .5) go = add({ [T[n % T.length]]: 1 }) || go;
  }
  if (drip && !cart['drip-irrigation']) missed.push('drip-irrigation'); if (wantsLight && !cart['garden-light']) missed.push('garden-light');
  shrubs.forEach(k => cart[k] || missed.push(k));
  return { cart, missed };
}
function planRoom(o) {
  const cart = {}, missed = [], pick = (o.room.length ? o.room : ['areca-palm', 'peace-lily', 'snake-plant', 'orchid']), max = cl(Math.round(o.size * .5), 2, 24); let n = 0;
  const add = k => { const pot = ROOM[k][3], next = { ...cart, [k]: (cart[k] || 0) + 1 }; if (pot) next[pot] = (next[pot] || 0) + 1; if (quote(next).total > o.budget) return false; Object.assign(cart, next); n++; return true };
  let go = pick.length > 0; while (go && n < max) { go = false; for (const k of pick) if (n < max) go = add(k) || go }
  o.room.forEach(k => cart[k] || missed.push(k)); return { cart, missed };
}
const ph = $('#ph'), cv = $('#cv'), tag = t => $('#phn').textContent = t, press = (b, v) => b.setAttribute('aria-pressed', v), nap = ms => new Promise(r => setTimeout(r, still ? 0 : ms));
let photo = null, made = null, run = 0, space = null, last = '';
const pic = src => new Promise((ok, no) => { const i = new Image; i.onload = () => ok(i); i.onerror = () => no(Error('')); i.src = src }), kept = {}, img = n => kept[n] ||= pic(`img/${n}.webp`);
const sheetOf = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')] };
const flat = (i, w, h) => { const [c, x] = sheetOf(w, h); x.drawImage(i, 0, 0, w, h); return c };
// The sample garden, put together from the items in the plan: picture, evening picture and depth.
async function sampleSpace(cart) {
  const use = ['lawn', 'stone', ...(cart['planting-bed-soil'] ? ['planting'] : []), ...(cart['date-palm'] ? ['palms'] : [])], W = 900, H = 1200, lit = cart['garden-light'] > 0;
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
  return { beforeDepth: bd, after: await make(false), evening: lit ? await make(true) : null, before: flat(await img('before'), W, H), depth: d };
}
function showBefore() {
  made = null; last = ''; space?.stop(); cv.hidden = $('#pb').hidden = $('#res').hidden = true; $('#phb').hidden = false; $('#phb').src = photo || 'img/before.webp'; ph.style.aspectRatio = ''; tag(photo ? 'Your space today' : 'A sample garden'); $('#msg').textContent = $('#tmsg').textContent = ''; trying?.();
}
$('#sample').onclick = () => { run++; photo = null; showBefore() };
$('#tsample').onclick = () => $('#sample').click();
$('#file').onchange = $('#file2').onchange = async e => {
  const file = e.target.files[0]; if (!file) return; run++;
  try {
    const b = await createImageBitmap(file, { imageOrientation: 'from-image' }), k = Math.min(1, 1600 / Math.max(b.width, b.height)), c = flat(b, Math.round(b.width * k), Math.round(b.height * k));
    photo = c.toDataURL('image/jpeg', .86); showBefore(); ph.style.aspectRatio = `${c.width}/${c.height}`; $('#own').style.setProperty('--a', c.width / c.height); if (PICTURE_SERVICE) readSpace(); else { tag('Your photo. Price only for now'); $('#msg').textContent = 'Pictures of your own space are not switched on yet. You can still see the price, or use the sample to see it in 3D.' }
  } catch { $('#msg').textContent = $('#tmsg').textContent = 'That photo would not open. Please try a JPG or PNG.' }
  e.target.value = '';
};
// Every option carries its own live price.
function fresh() {
  const o = read(), P = options(o); $('#budo').textContent = aed(o.budget); $('#sizeo').textContent = o.size + ' m²';
  $('#level').innerHTML = LEVELS.map(([t], i) => { const Q = quote(P[i].cart), names = Q.lines.filter(l => N[l.id] && l.id !== 'drip-fixed').filter(l => !(l.id in POTS)).map(l => `${l.q}${N[l.id][1] === 'm²' ? ' m²' : ' ×'} ${(N[l.id][2] || N[l.id][0]).toLowerCase()}`); return `<label><input type="radio" name="level" value="${i}"${i === o.level ? ' checked' : ''}><span><b>${t}</b><em>${Q.lines.length ? aed(Q.total) : 'Above this budget'}</em><small>${names.slice(0, 4).join(', ')}${names.length > 4 ? ' and more' : ''}</small></span></label>` }).join('');
  store.set({ form: o }); if (made) price(); trying?.();
}
bud.oninput = size.oninput = fresh; fresh();
f.addEventListener('change', e => { if (e.target.id === 'file' || e.target === bud || e.target === size) return; if (e.target.name === 'place') { setPlace(place()); if (!photo) size.value = nearest(place() === 'in' ? 15 : 60); if (!photo) showBefore() } const v = e.target.name === 'level' && e.target.value; fresh(); if (v) $(`[name=level][value="${v}"]`).focus({ preventScroll: true }) });
function price() {
  const o = read(), P = options(o)[o.level], Q = quote(P.cart), ok = Q.lines.length > 0; $('#res').hidden = false; $('#rw').hidden = !ok;
  $('#rh').textContent = ok ? aed(Q.total) : 'A little more, please';
  $('#rp').textContent = ok ? `Approximate, with VAT, for everything in this list. Your budget: ${aed(o.budget)}.` : 'This budget does not cover the first item yet. Move it up and try again.';
  $('#rl').innerHTML = ok ? linesHTML(Q) + (P.missed.length ? `<p class="no">Not in this budget: ${P.missed.map(k => (N[k][2] || N[k][0]).toLowerCase()).join(', ')}.</p>` : '') : '';
  $('#rf').textContent = ok ? 'The price follows this list, not the picture. We confirm it after a visit.' + (o.place === 'in' ? ' Each plant comes potted and placed.' : ' Removing what is there now, raised walls and lawn sprinklers are not included.') : '';
  $('#rw').href = wa(`Hello stonenleaf, I pictured my space.\n${o.place === 'in' ? 'Indoors' : `Look: ${o.look}`}. Space: about ${o.size} m². ${LEVELS[o.level][0]}. Budget: ${aed(o.budget)}.\n\n${linesText(Q)}\n\nI will add a photo of my space here.`);
  const now = JSON.stringify([o.place, o.look, o.level, Object.keys(P.cart).sort()]); $('#show').textContent = made && last && now !== last ? 'Show me the new one' : 'Show me'; P.key = now; return P;
}
// The visitor's own photo goes to the picture service and comes back finished, with depth for the 3D view.
async function askPicture(place, look, items) {
  const r = await fetch(PICTURE_SERVICE + '/picture', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ visitor: visitor(), photo, place, look, items }) }), mine = photo, d = await r.json();
  if (!r.ok) throw Error(d.message || ''); const [a, z, b, y] = await Promise.all([d.picture, d.depth, mine, d.beforeDepth].map(pic)), W = 1024, H = Math.round(W * a.height / a.width), h = Math.round(600 * H / W);
  return { after: flat(a, W, H), before: flat(b, W, H), depth: flat(z, 600, h), beforeDepth: flat(y, 600, h) };
}
const sorry = err => err.message && err.message.length < 120 && !(err instanceof TypeError) ? err.message : 'We could not make the picture just now.';
async function perform(set) {
  space ||= window.Space3D && Space3D(cv, still); $('#wait').hidden = true;
  if (!space) { $('#phb').src = set.after.toDataURL('image/jpeg', .9); return }
  cv.hidden = false; $('#phb').hidden = true; space.set(set); $('#eve').hidden = !set.evening; press($('#eve'), false); press($('#bef'), false); await space.play(); $('#pb').hidden = false; tag('Drag to look around');
}
$('#bef').onclick = e => { const v = e.target.getAttribute('aria-pressed') !== 'true'; press(e.target, v); if (v) { press($('#eve'), false); space.evening(false) } space.before(v) };
$('#eve').onclick = e => { const v = e.target.getAttribute('aria-pressed') !== 'true'; press(e.target, v); press($('#bef'), false); space.before(false); space.evening(v) };
$('#again').onclick = () => { press($('#bef'), false); press($('#eve'), false); space.play() };
cv.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') space.look(-.12); if (e.key === 'ArrowRight') space.look(.12) });
cv.addEventListener('lost', () => { space = null; showBefore() });
f.addEventListener('submit', async e => {
  e.preventDefault(); const me = ++run, o = read(), P = options(o)[o.level]; $('#msg').textContent = ''; $('#show').disabled = true; $('#pb').hidden = true; $('#wait').hidden = false;
  if (innerWidth < 900) ph.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'center' });
  try {
    if (!Object.keys(P.cart).length) { made = P }
    else if (!photo && o.place === 'in') { await nap(400); made = P; $('#msg').textContent = 'Your price is below. Add a photo of your room to picture it.' }
    else if (!photo) { const s = await sampleSpace(P.cart); await nap(500); if (me !== run) return; tag('A sample garden'); await perform(s); made = P }
    else if (!PICTURE_SERVICE) { await nap(900); made = P; tag('Your photo. Price only for now'); $('#msg').textContent = 'Your price is below. Pictures of your own space are not switched on yet. Use the sample to see it in 3D.' }
    else {
      tag('Drawing your space'); const set = await askPicture(o.place, o.look, P.cart); if (me !== run) return; await perform(set); made = P;
    }
  } catch (err) { if (me !== run) return; made = P; tag('Your space today'); $('#msg').textContent = sorry(err) + ' Your price is below.' }
  finally { $('#wait').hidden = true; $('#show').disabled = false }
  if (made && me === run) { const p = price(); last = p.key; $('#show').textContent = 'Show me' }
});
showBefore();

/* ---------- now you try ---------- */
const GROUPS = [
  ['Stone', 'stone', [['porcelain-paving', 24, 2]]], ['Lawn', 'lawn', [['natural-lawn', 45, 5]]],
  ['Planting', 'planting', [['planting-bed-soil', 14, 1], ['drip-irrigation', 14, 1], ['frangipani', 1, 1], ['bougainvillea', 4, 1], ['hibiscus', 8, 1], ['arabian-jasmine-mogra', 6, 1], ['fountain-grass', 10, 1]]],
  ['Palms', 'palms', [['date-palm', 2, 1]]], ['Lighting', 'light', [['garden-light', 8, 1]]]];
// With the visitor's own photo every tree can be chosen, and a room has its own plants. Pots are counted with the plants.
const kinds = (all, first) => { const by = {}; for (const k in all) (by[all[k][2]] ||= []).push(k); return Object.entries(by).map(([g, l]) => [g, '', l.map((k, i) => [k, i ? 0 : first[k] || 1, 1])]) };
const OWN = [...GROUPS.slice(0, 2), ['Planting', 'planting', GROUPS[2][2].filter(i => i[0] !== 'frangipani')], ...kinds(TREES, { 'date-palm': 2 }), GROUPS[4]], INSIDE = kinds(ROOM, { orchid: 2 });
const stage = $('#stage'), own = $('#own'); let have = false, list = [], mode = '', space2 = null, shown = '', turn = 0; const on = new Set, amt = {};
stage.innerHTML = `<img class="base" src="img/plot.webp" alt="" loading="lazy"><img class="base n" src="img/plot-n.webp" alt="" loading="lazy">` + ['lawn', 'stone', 'planting', 'palms'].map(k => `<img class="w" data-k="${k}" src="img/w-${k}.webp" alt="" loading="lazy"><img class="l" data-k="${k}" src="img/l-${k}.webp" alt="" loading="lazy"><img class="l n" data-k="${k}" src="img/l-${k}-n.webp" alt="" loading="lazy">`).join('');
const inside = () => place() === 'in', there = n => have && !photo && !inside() && n < 2, has = (g, k) => g[2].some(i => i[0] === k);
// areas start in proportion to the space in the photo
const start = ([id, n, step]) => amt[id] = AREAS.includes(id) || id === 'drip-irrigation' ? Math.max(step, Math.round(n * (photo ? SIZES[size.value] / 90 : 1) / step) * step) : n;
function tryCart() { const cart = {}; list.forEach((g, n) => { if (on.has(n) && !there(n)) g[2].forEach(([id]) => { if (amt[id]) { cart[id] = amt[id]; const pot = ROOM[id]?.[3]; if (pot) cart[pot] = (cart[pot] || 0) + amt[id] } }) }); return cart }
trying = () => {
  const now = [place(), !!photo && photo.length, photo ? size.value : 0].join(); if (now === mode) return;
  const fresh = now.split(',').slice(0, 2).join() !== mode.split(',').slice(0, 2).join(); mode = now;
  if (!fresh) { list.forEach((g, n) => on.has(n) || g[2].forEach(start)); return tryIt() }
  list = inside() ? INSIDE : photo ? OWN : GROUPS; on.clear(); list.forEach(g => g[2].forEach(start)); turn++; shown = '';
  $('#items').innerHTML = list.map((g, n) => `<div class="g" data-n="${n}"><button type="button" aria-pressed="false"><b>${g[0]}</b><em></em><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M12 3v18M3 12h18"/></svg></button><ul class="q" hidden>${g[2].map(([id, , step]) => `<li data-id="${id}" data-step="${step}"><span>${N[id][0]}<small>${aed(PRICES[id] + (PRICES[ROOM[id]?.[3]] || 0))} ${N[id][1] === 'm²' ? 'per m²' : ROOM[id]?.[3] ? 'each, with its pot' : 'each'}</small></span><span class="stp"><button type="button" aria-label="Less: ${N[id][0]}">−</button><output></output><button type="button" aria-label="More: ${N[id][0]}">+</button></span></li>`).join('')}</ul></div>`).join('');
  own.hidden = !photo && !inside(); own.toggleAttribute('data-empty', !photo); if (photo) $('#tph').src = photo; else own.style.removeProperty('--a');
  space2?.stop(); $('#cv2').hidden = $('#tpb').hidden = $('#twait').hidden = true; $('#tph').hidden = false; $('#ttag').textContent = photo ? 'Your space today' : 'Add a photo of your room';
  $('#tfl').textContent = photo ? 'Change my photo' : 'Use my photo'; $('#tsample').hidden = !photo; $('#start').hidden = !!photo || inside();
  document.querySelectorAll('#tplace button').forEach(b => press(b, b.dataset.v === place())); tryIt();
};
function tryIt() {
  const cart = tryCart(), Q = quote(cart), n0 = inside();
  document.querySelectorAll('.g').forEach(el => {
    const n = +el.dataset.n, a = on.has(n), t = there(n), b = el.firstElementChild; b.disabled = t; b.setAttribute('aria-pressed', a && !t); el.lastElementChild.hidden = !a || t;
    el.querySelector('em').textContent = t ? 'Already there' : a ? aed(list[n][2].reduce((s, [id]) => s + amt[id] * (PRICES[id] + (PRICES[ROOM[id]?.[3]] || 0)), 0) + (has(list[n], 'drip-irrigation') && amt['drip-irrigation'] ? PRICES['drip-fixed'] : 0)) : '';
    el.querySelectorAll('li').forEach(li => { const id = li.dataset.id; li.querySelector('output').textContent = amt[id] + (N[id][1] === 'm²' ? ' m²' : '') });
    if (list === GROUPS) stage.querySelectorAll(`[data-k=${list[n][1]}]`).forEach(i => i.classList.toggle('on', a || t));
  });
  stage.classList.toggle('night', list === GROUPS && on.has(4)); $('#fromBare').setAttribute('aria-pressed', !have); $('#fromHave').setAttribute('aria-pressed', have);
  $('#tot').textContent = Q.total ? aed(Q.total) : 'Tap to add'; $('#lines').innerHTML = Q.total ? linesHTML(Q) : ''; $('.sum details').hidden = !Q.total;
  $('#totn').textContent = !Q.total ? 'Every piece shows its price. Change any number.' : n0 ? 'Approximate, with VAT, delivery and set-up. Each plant comes potted and placed. The price follows your numbers, not the picture.' : 'Approximate, with VAT, delivery and set-up. The price follows your numbers and the picture shows the feel. ' + (photo ? 'Removing what is there now, raised' : 'Raised') + ' walls and lawn sprinklers are not included.';
  $('#tryw').hidden = !Q.total; $('#tryw').href = wa(`Hello stonenleaf, I ${n0 ? 'chose plants for my room' : 'made a garden'} on your page${have && !photo && !n0 ? ', adding to what I already have' : ''}.\n\n${linesText(Q)}${photo ? '\n\nI will add a photo of my space here.' : ''}`);
  const b = $('#tryshow'), key = JSON.stringify(cart); b.hidden = !photo || !PICTURE_SERVICE || !Q.total || key === shown; b.textContent = shown ? 'Show me the new one' : 'Show it on my photo';
}
$('#items').onclick = e => {
  const b = e.target.closest('button'); if (!b) return; const li = b.closest('li'), n = +b.closest('.g').dataset.n;
  if (li) { const s = +li.dataset.step * (b.textContent === '+' ? 1 : -1); amt[li.dataset.id] = cl(amt[li.dataset.id] + s, 0, 500); if (list[n][2].every(([id]) => !amt[id])) { on.delete(n); list[n][2].forEach(start) } }
  else on.has(n) ? on.delete(n) : on.add(n); tryIt();
};
$('#fromBare').onclick = () => { have = false; tryIt() }; $('#fromHave').onclick = () => { have = true; tryIt() };
$('#tplace').onclick = e => { const v = e.target.dataset.v; if (v && v !== place()) $(`[name=place][value=${v}]`).click() };
$('#tryshow').onclick = async e => {
  const me = ++turn, cart = tryCart(), key = JSON.stringify(cart), b = e.currentTarget; b.disabled = true; $('#tmsg').textContent = ''; $('#twait').hidden = false; $('#tpb').hidden = true; $('#ttag').textContent = 'Drawing your space';
  try {
    const set = await askPicture(place(), read().look, cart); if (me !== turn) return; $('#twait').hidden = true; shown = key;
    space2 ||= window.Space3D && Space3D($('#cv2'), still); if (!space2) $('#tph').src = set.after.toDataURL('image/jpeg', .9);
    else { $('#cv2').hidden = false; $('#tph').hidden = true; space2.set(set); press($('#tbef'), false); await space2.play(); if (me !== turn) return; $('#tpb').hidden = false }
    $('#ttag').textContent = space2 ? 'Drag to look around' : 'Your space, pictured';
  } catch (err) { if (me !== turn) return; $('#tmsg').textContent = sorry(err); $('#ttag').textContent = shown ? 'Drag to look around' : 'Your space today'; $('#tpb').hidden = !shown || !space2 }
  finally { b.disabled = false; if (me === turn) { $('#twait').hidden = true; tryIt() } }
};
$('#tbef').onclick = e => { const v = e.target.getAttribute('aria-pressed') !== 'true'; press(e.target, v); space2.before(v) };
$('#tagain').onclick = () => { press($('#tbef'), false); space2.play() };
$('#cv2').addEventListener('keydown', e => { if (e.key === 'ArrowLeft') space2.look(-.12); if (e.key === 'ArrowRight') space2.look(.12) });
$('#cv2').addEventListener('lost', () => { space2 = null; mode = ''; trying() });
trying();

/* ---------- services ---------- */
const S = [['Shape', 'shape', '#BDCBBA', '#0B8E36', '#050505', 'Stone first, then leaf', 'Terraces, paths and walls give a garden its bones. Planting brings it to life.'], ['Grow', 'grow', '#0B8E36', '#fff', '#fff', 'Every drop has a job', 'Precise, sustainable irrigation that takes water to the roots, where it counts.'], ['Gather', 'gather', '#4E4F49', '#fff', '#fff', 'Dinner is outside tonight', 'Custom gazebos and barbecue spaces, for long tables and good company.'], ['Water', 'water', '#83A080', '#fff', '#050505', 'Hear it before you see it', 'Fountains, ponds and falling water, crafted to bring calm to your garden.'], ['Glow', 'glow', '#050505', '#fff', '#fff', 'Evenings, switched on', 'Outdoor lighting and sound, designed together to set the mood.'], ['Thrive', 'thrive', '#eef2ed', '#0B8E36', '#050505', 'Still beautiful next year', 'Annual maintenance contracts, shaped to your garden and its seasons.']];
const sim = $('#sim'), sto = $('#services'), wd = $('#wd'); let si = 0, sx = null;
sim.innerHTML = S.map(s => `<img src="img/s-${s[1]}.webp" alt="" loading="lazy">`).join('');
function fitWord() { wd.style.fontSize = '100px'; const room = (innerWidth >= 900 ? innerWidth * .5 : innerWidth - 2 * wd.offsetLeft); wd.style.fontSize = Math.min(100 * room / wd.scrollWidth, innerHeight * (innerWidth >= 900 ? .34 : .2)) + 'px' }
function stone(n) {
  const d = n >= si ? 1 : -1; si = (n + S.length) % S.length; const s = S[si]; sto.style.background = s[2]; sto.style.color = s[4]; sto.dataset.t = s[4] === '#fff' ? 'l' : 'd'; wd.style.color = s[3]; wd.textContent = s[0]; fitWord();
  if (!still) wd.animate([{ transform: `translateX(${d * 18}%)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 900, easing: 'cubic-bezier(.2,.7,.1,1)' });
  $('#sh').textContent = s[5]; $('#sp').textContent = s[6]; [...sim.children].forEach((m, i) => { const a = i === si; m.style.opacity = a ? 1 : 0; m.style.transform = a ? 'none' : `translateX(${i < si ? -14 : 14}%) scale(.92)` }); frame();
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
  let r = see.getBoundingClientRect(); if (r.top < vh && r.bottom > 0) scene(cl(-r.top / (r.height - vh)));
  r = say.getBoundingClientRect(); const k = cl((vh * .86 - r.top) / (vh * .55 + r.height * .5)); words.forEach((w, i) => w.classList.toggle('on', still || i / words.length < k));
  if (!still && scrollY < vh) hero.style.translate = `0 ${scrollY * .12}px`;
  r = day.getBoundingClientRect(); if (auto && !still && r.top < vh * .5 && r.bottom > vh * .3) setDay(cl((vh * .3 - r.top) / (vh * 1.1)) * 100);
}
top_.addEventListener('focusin', () => { away = false; top_.classList.remove('off') });
let tick = 0; addEventListener('scroll', () => { if (!tick) { tick = 1; requestAnimationFrame(() => { tick = 0; frame() }) } }, { passive: true });
addEventListener('resize', () => { wide = innerWidth / innerHeight > 1; fitWord(); frame() }); document.fonts?.ready.then(fitWord);
setDay(0); stone(0); scene(0); frame();
