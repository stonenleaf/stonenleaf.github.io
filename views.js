// Dawn, midday, dusk and night on a finished picture. The night picture comes from the picture service; the hours between are mixed here.
const hourOf = (set, night, hour) => {
  if (hour === 'morning') return set.after; if (hour === 'night') return night;
  const w = set.after.width, h = set.after.height, c = document.createElement('canvas'), x = c.getContext('2d', { willReadFrequently: true }); c.width = w; c.height = h;
  const read = src => { x.drawImage(src, 0, 0, w, h); return x.getImageData(0, 0, w, h) }, out = read(set.after), d = out.data;
  if (hour === 'midday') { const up = new Uint8ClampedArray(256); for (let i = 0; i < 256; i++) { const v = Math.min(1, i / 255 * 1.07); up[i] = 255 * (v + (v * v * (3 - 2 * v) - v) * .25) } for (let i = 0; i < d.length; i += 4) for (let j = 0; j < 3; j++) d[i + j] = up[d[i + j]]; x.putImageData(out, 0, 0); return c }
  const dusk = hour === 'dusk', n = read(night).data, share = dusk ? .5 : .22, gain = dusk ? [1.12, .94, .86] : [1.02, .93, .98], sat = dusk ? .95 : .85, lamp = dusk ? .35 : .12;
  // where the sky is, softened, from the depth picture: it takes its own colours, from high to low
  const z = document.createElement('canvas'), q = z.getContext('2d', { willReadFrequently: true }); z.width = w; z.height = h; q.imageSmoothingQuality = 'high'; q.drawImage(set.depth, 0, 0, w, h); const m = q.getImageData(0, 0, w, h); let any = 0;
  for (let i = 0; i < m.data.length; i += 4) { const v = m.data[i] < 3 ? 255 : 0; any += v; m.data[i] = m.data[i + 1] = m.data[i + 2] = v; m.data[i + 3] = 255 } q.putImageData(m, 0, 0);
  const small = document.createElement('canvas'); small.width = w >> 2; small.height = h >> 2; small.getContext('2d').drawImage(z, 0, 0, w >> 2, h >> 2); q.drawImage(small, 0, 0, w, h); const sky = !set.inside && any / 255 > w * h * .02 ? q.getImageData(0, 0, w, h).data : null;
  const tones = dusk ? [[74, 92, 132], [122, 124, 156], [196, 164, 160], [232, 192, 160]] : [[112, 122, 150], [158, 154, 176], [214, 188, 190], [236, 208, 196]], stops = [0, .2, .38, .55];
  const P = new Float32Array(256), Q = new Float32Array(256); for (let i = 0; i < 256; i++) { P[i] = Math.pow((i + 4) / 259, 1 - share); Q[i] = Math.pow((i + 4) / 259, share) }
  for (let y = 0, i = 0; y < h; y++) {
    const v = y / h; let k = 0; while (k < 2 && v > stops[k + 1]) k++; const t = Math.min(1, Math.max(0, (v - stops[k]) / (stops[k + 1] - stops[k]))), row = tones[k].map((a, j) => a + (tones[k + 1][j] - a) * t);
    for (let u = 0; u < w; u++, i += 4) {
      const day = (d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11) / 255, r = [0, 1, 2].map(j => P[d[i + j]] * Q[n[i + j]] * gain[j]), g = r[0] * .3 + r[1] * .59 + r[2] * .11, a = sky ? sky[i] / 255 : 0;
      for (let j = 0; j < 3; j++) { let c = g + (r[j] - g) * sat; const glow = Math.max(0, n[i + j] - d[i + j] * .62) / 255 * lamp; c = 1 - (1 - Math.min(1, c)) * (1 - glow); d[i + j] = 255 * c * (1 - a) + row[j] * (1 + .25 * (day - .7)) * a }
    }
  }
  x.putImageData(out, 0, 0); return c;
};

/* ---------- dawn to night, and the years ahead ---------- */
const HOURS = ['dawn', 'morning', 'midday', 'dusk', 'night'], YEARS = [['year1', 'In 1 year'], ['year3', 'In 3 years']], title = t => t[0].toUpperCase() + t.slice(1);
// asks the service for the same picture at another time. Each one is made once and kept with the design.
function later(d, scene, drawing) {
  const s = d.set; if (scene === 'night' && s.night) return Promise.resolve({ after: s.night }); if (!s.full) return Promise.reject(Error('')); s.jobs ||= {};
  return s.jobs[scene] ||= (async () => {
    const a = await service('again', { photo: s.full, scene, items: d.cart, place: d.place, ...(drawing ? { drawing: true } : {}) });
    const [p, z] = await Promise.all([pic(a.picture), pic(a.depth)]), w = s.after.width, h = s.after.height; return { full: a.picture, after: flat(p, w, h), depth: flat(z, s.depth.width, s.depth.height) };
  })().catch(e => { delete s.jobs[scene]; throw e });
}
// The colours: orange is over the budget, blue would still fit it. Each thing gets a soft box and its name on the picture.
const MARKS = { over: '#D9822B', more: '#1F6FD1' };
function paintMarks(img, spots, colour) {
  const c = document.createElement('canvas'), W = c.width = img.width, H = c.height = img.height, x = c.getContext('2d'), u = Math.min(W, H) / 1000, put = [], named = new Set; x.drawImage(img, 0, 0);
  const at = spots.map(({ id, box: [a, b, e, f] }) => ({ id, x: a * W, y: b * H, w: (e - a) * W, h: (f - b) * H })).sort((a, b) => b.w * b.h - a.w * a.h);
  for (const q of at) { const p = 6 * u, l = Math.max(3 * u, q.x - p), t = Math.max(3 * u, q.y - p), w = Math.min(W - 3 * u, q.x + q.w + p) - l, h = Math.min(H - 3 * u, q.y + q.h + p) - t; x.beginPath(); x.roundRect(l, t, w, h, Math.min(18 * u, w / 3, h / 3)); x.fillStyle = colour + (q.w * q.h > W * H * .2 ? '26' : '3d'); x.fill(); x.lineWidth = 9 * u; x.strokeStyle = '#ffffffd0'; x.stroke(); x.lineWidth = 5 * u; x.strokeStyle = colour; x.stroke() }
  x.font = `700 ${30 * u}px NS,Avenir,sans-serif`; x.textBaseline = 'middle';
  for (const q of at) { if (named.has(q.id)) continue; named.add(q.id); const t = (N[q.id][2] || N[q.id][0].split(',')[0]).replace(/^./, c => c.toUpperCase()), w = x.measureText(t).width + 28 * u, h = 46 * u, l = Math.min(W - w - 6 * u, Math.max(6 * u, q.x + q.w / 2 - w / 2)); let y = Math.max(6 * u, q.y - h / 2); for (let i = 0; i < 40 && put.some(o => l < o[0] + o[2] && o[0] < l + w && y < o[1] + h + 4 * u && o[1] < y + h + 4 * u); i++) y = y + h * 2 > H ? 6 * u : y + h * .5; put.push([l, y, w]); x.beginPath(); x.roundRect(l, y, w, h, 10 * u); x.fillStyle = colour; x.fill(); x.lineWidth = 2 * u; x.strokeStyle = '#fff'; x.stroke(); x.fillStyle = '#fff'; x.fillText(t, l + 14 * u, y + h / 2 + 2 * u) }
  return c;
}
const markOf = (d, kind) => kind + JSON.stringify([d.cart, kind === 'over' ? d.over?.cart : d.extra]), madeOf = (d, kind) => d.set.jobs?.[markOf(d, kind)];
// The coloured picture. What is over the budget is only found in the picture there is; the suggestions are drawn into it, which makes a new one.
function marked(d, kind) {
  const s = d.set, k = markOf(d, kind); s.jobs ||= {}; if (!s.full) return Promise.reject(Error(''));
  return s.jobs[k] ||= (async () => {
    const a = kind === 'over' ? await service('find', { photo: s.full, items: d.over.cart, place: d.place }) : await service('add', { photo: s.full, items: art(d.cart), add: d.extra, place: d.place }); if (kind === 'over' && !a.spots?.length) throw Error('We could not mark the picture just now. The list shows what is over.');
    const [p, z] = await Promise.all([pic(a.picture || s.full), a.depth ? pic(a.depth) : null]), c = paintMarks(p, (a.spots || []).filter(q => N[q.id]), MARKS[kind]); return { full: c.toDataURL('image/jpeg', .9), after: flat(c, s.after.width, s.after.height), ...(z ? { depth: flat(z, s.depth.width, s.depth.height) } : {}) };
  })().catch(e => { delete s.jobs[k]; throw e });
}
async function viewOf(d, key) {
  if (MARKS[key]) return marked(d, key);
  const s = d.set; if (key === 'morning') return { full: s.full, after: s.after }; if (key === 'midday') return { after: hourOf(s, null, key) }; if (key.startsWith('year')) return later(d, key);
  const n = await later(d, 'night'); return key === 'night' ? n : { after: hourOf({ ...s, inside: d.place === 'in' }, n.after, key) };
}
// the row of hours and years under a finished picture
function viewer({ bar, get, space, wait, tag, bef, img }) {
  bar.innerHTML = `<div class="vs" role="group" aria-label="Time of day">${HOURS.map(h => `<button type="button" data-v="${h}">${title(h)}</button>`).join('')}</div><div class="vs yr" role="group" aria-label="As it grows"><button type="button" data-v="morning">Today</button>${YEARS.map(([k, t]) => `<button type="button" data-v="${k}">${t}</button>`).join('')}</div><div class="vs mks" role="group" aria-label="Your budget in the picture" hidden><button type="button" data-v="morning">Clear photo</button><button type="button" data-v="over">Over budget</button><button type="button" data-v="more">Suggestions</button></div><p class="fine" role="status"></p>`;
  const host = wait.parentNode, say = bar.lastElementChild, all = [...bar.querySelectorAll('button')]; let busy = false;
  const mark = v => all.forEach(b => press(b, b.dataset.v === v || b.parentNode.classList.contains('yr') && b.dataset.v === 'morning' && !v.startsWith('year') || b.parentNode.classList.contains('mks') && b.dataset.v === 'morning' && !MARKS[v]));
  const reset = d => { host.classList.remove('coloured'); bar.hidden = !d; if (!d) return; d.now = { full: d.set.full, after: d.set.after, name: 'picture' }; mark('morning'); bar.children[1].hidden = d.place === 'in' || !d.set.full; say.textContent = d.set.full ? 'Dusk to dawn takes about a minute and counts as one of your 18 pictures a month.' + (d.place === 'in' ? '' : ' So does each year ahead.') : '' };
  bar.onclick = async e => {
    const v = e.target.dataset.v, d = get(); if (!v || !d || busy) return; busy = true; all.forEach(b => b.disabled = true); const told = say.textContent, old = d.now, ready = v === 'morning' || v === 'midday' || d.set.night || (MARKS[v] ? madeOf(d, v) : d.set.jobs?.[v.startsWith('year') ? v : 'night']);
    if (!ready) { wait.dataset.k = v === 'over' ? 'find' : v === 'more' ? 'add' : 'again'; wait.hidden = false; tag(v === 'over' ? 'Marking what is over your budget' : v === 'more' ? 'Drawing the suggestions' : v.startsWith('year') ? 'Letting it grow' : 'Waiting for the evening'); say.textContent = v === 'over' ? 'This takes a few seconds.' : 'This takes about a minute.' }
    try {
      const n = await viewOf(d, v); if (get() !== d) return; const s = d.set; d.now = { ...n, name: v }; mark(v); turnTo(bef, false); host.classList.toggle('coloured', !!MARKS[v]); if (v === 'more' && $('#seemore')) $('#seemore').nextElementSibling.textContent = 'They are in blue in your photo.';
      if (space()) { space().show({ after: old.after, evening: n.after, depth: n.depth || s.depth, before: s.before, beforeDepth: s.beforeDepth }) } else img.src = n.after.toDataURL('image/jpeg', .9);
      tag(v === 'morning' ? 'Drag to look around' : v === 'over' ? 'Over your budget' : v === 'more' ? 'Suggested, in blue' : title(v.replace('year1', 'in 1 year').replace('year3', 'in 3 years'))); say.textContent = told;
    } catch (err) { if (get() === d) { tag('Drag to look around'); say.textContent = sorry(err) } }
    finally { busy = false; all.forEach(b => b.disabled = false); wait.hidden = true }
  };
  // the row for the colours: only what this design has
  reset.marks = d => { const row = bar.children[2], [, o, m] = row.children, has = d && !!d.set.full, k = has ? markOf(d, 'over') + markOf(d, 'more') : ''; o.hidden = !has || !d.over; m.hidden = !has || !Object.keys(d.extra || {}).length; row.hidden = o.hidden && m.hidden; if (has && d.over && !madeOf(d, 'over')) marked(d, 'over').catch(() => { }); if (row.dataset.k !== k) { row.dataset.k = k; const on = bar.querySelector('.mks [aria-pressed=true]'); if (on && on.dataset.v !== 'morning' && !busy && has) row.children[0].click() } };
  return reset;
}

/* ---------- sending it: the drawing first, then WhatsApp ---------- */
const sendBox = $('#send'), CROSS = '<button class="x" aria-label="Close"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6"><path d="m4 4 12 12M16 4 4 16"/></svg></button>';
sendBox.addEventListener('close', () => document.body.style.overflow = ''); sendBox.addEventListener('click', e => { if (e.target === sendBox) sendBox.close() });
const ATTACH = 'I will attach my drawing and pictures here.';
// the drawing goes to our own store for 90 days and comes back as a link; '' when that is not possible
async function keepDrawing(file) {
  const stop = new AbortController, t = setTimeout(() => stop.abort(), 60000);
  try { const r = await fetch(`${PICTURE_SERVICE}/keep?visitor=${visitor()}`, { method: 'POST', headers: { 'content-type': 'application/pdf' }, body: file, signal: stop.signal }); return r.ok && (await r.json()).link || '' } catch { return '' } finally { clearTimeout(t) }
}
function openSend(name, href, get) {
  sendBox.innerHTML = `${CROSS}<div class="snd"><h2>${name}</h2><ol><li><h3>Get your drawing ready</h3><p>One file with your layout, your pictures from dawn to night and every price. You get a copy. We keep one for 90 days, so that our team can open it, and then it is deleted.</p><button type="button" class="btn dark wide">Prepare my drawing</button><p class="fine" role="status"></p><button type="button" class="mkb">Save each picture as well</button></li><li><h3>Send it to us</h3><p id="how"></p><a class="btn wide" target="_blank" rel="noopener">Open WhatsApp</a></li></ol></div>`;
  const [x, all, each] = sendBox.querySelectorAll('button'), a = sendBox.querySelector('a'), say = all.nextElementSibling, how = sendBox.querySelector('#how'); x.onclick = () => sendBox.close(); let d = null;
  // the message carries the link of the drawing; without one the visitor attaches the file
  const ready = link => { a.href = link ? wa(decodeURIComponent(href.split('?text=')[1]).replace(ATTACH, '').trimEnd() + `\n\nMy drawing and pictures: ${link}`) : href; how.innerHTML = link === undefined ? 'Once your drawing is ready, its link goes into your message. You only press send.' : link ? 'Your message is written and the link to your drawing is in it. You only press send.' : 'WhatsApp opens with your message written. Tap the paper clip, choose Document and attach <b>stonenleaf-drawing</b>.' };
  const step = async (b, act) => { all.disabled = each.disabled = true; try { d ||= await get(b, say); if (d) await act() } finally { all.disabled = each.disabled = false } };
  ready();
  all.onclick = () => step(all, async () => {
    if (!await sendDrawing(all, d)) return; const told = say.textContent; say.textContent = 'Putting the link in your message.'; const link = await keepDrawing(d.file); ready(link);
    say.textContent = link ? told.replace(SAVED, 'Ready. Your copy is in your downloads.') : told; all.classList.remove('dark'); a.classList.add('dark');
  });
  each.onclick = () => step(each, async () => { say.textContent = 'Preparing your pictures.'; const end = waiting(say, d.set.full && !d.set.jobs?.night ? 'again' : 'file', true); for (const [k, p] of [['before', { after: d.set.before }], ...await hoursFor(d), ...(await Promise.all(['over', 'more'].filter(k => madeOf(d, k)).map(k => madeOf(d, k).then(p => [k === 'over' ? 'Over budget' : 'Suggestions', p], () => null)))).filter(Boolean)]) { save(await blobOf(p.full || p.after), `stonenleaf-${k.toLowerCase().replaceAll(' ', '-')}.jpg`); await new Promise(r => setTimeout(r, 700)) } end(); say.textContent = SAVED });
  sendBox.showModal(); document.body.style.overflow = 'hidden';
}
// every picture of a design: the five hours if the night can be made, and the years already looked at
async function hoursFor(d) {
  let hours = HOURS; try { await later(d, 'night', true) } catch { hours = ['morning', 'midday'] }
  const out = []; for (const h of hours) out.push([title(h), await viewOf(d, h)]);
  for (const [k, t] of YEARS) if (d.set.jobs?.[k]) try { out.push([t, await d.set.jobs[k]]) } catch { } return out;
}
const about = d => d ? `\nMy space: ${d.place === 'in' ? 'a room' : 'a garden'}, about ${d.size} m².${d.sample ? '' : ` My design: about ${aed(quote(d.cart).total)}.`}` : '';
const visitText = d => wa(`Hello stonenleaf, I would like to book a site visit.${about(d)}\n\nMy area: \nBest day and time: \n${d && !d.sample ? '\nI will attach my drawing and pictures here.' : ''}`);
$('#rw').onclick = e => { if ($('#rx').hidden) return; e.preventDefault(); openSend('Ask for a quote', e.currentTarget.href, async () => drawn) };
$('#tryw').onclick = e => { if ($('#tryx').hidden) return; e.preventDefault(); openSend('Ask for a quote', e.currentTarget.href, tryDesign) };
document.querySelectorAll('.visit').forEach(a => a.onclick = e => {
  const at = a.dataset.at, get = at === 'try' && !$('#tryx').hidden && photo ? tryDesign : (at === 'res' ? !$('#rx').hidden : drawn && !drawn.sample) && !drawn.sample ? async () => drawn : null;
  const d = at === 'try' ? get && { place: place(), size: SIZES[size.value], cart: tryCart() } : get && drawn; a.href = visitText(d); if (get) { e.preventDefault(); openSend('Book a site visit', a.href, get) }
});

view1 = viewer({ bar: $('#vw1'), get: () => drawn, space: () => space, wait: $('#wait'), tag, bef: $('#bef'), img: $('#phb') });
view2 = viewer({ bar: $('#vw2'), get: () => drawn2, space: () => space2, wait: $('#twait'), tag: t => $('#ttag').textContent = t, bef: $('#tbef'), img: $('#tph') });

/* ---------- the menu on small screens ---------- */
const menu = $('#menu'); $('#mn').onclick = () => {
  // the section that fills most of the screen's middle lights up; a section without its own entry counts to its neighbour
  const now = [...document.querySelectorAll('main>section')].filter(s => s.getBoundingClientRect().top <= innerHeight * .4).pop(), id = { day: 'gardens', how: 'services' }[now?.id || now?.classList[0]] || now?.id;
  menu.querySelectorAll('nav a').forEach(a => a.hash === '#' + id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')); menu.showModal(); document.body.style.overflow = 'hidden' };
menu.addEventListener('close', () => document.body.style.overflow = ''); menu.addEventListener('click', e => { if (e.target.closest('a,.x')) menu.close() });
