/* ---------- the care plan: photos of a garden as it is, then a price by the month or the year ---------- */
const HAVE = { drip: ['Drip irrigation', 'drip irrigation'], sprinklers: ['Sprinklers', 'sprinklers'], lights: ['Garden lights', 'garden lights'], fountain: ['Fountain', 'fountain'], pond: ['Pond', 'pond'], pool: ['Swimming pool', 'swimming pool'], wall: ['Leafy wall', 'leafy wall'], paving: ['Paving or decking', 'paving or decking'] };
const COUNT = { palms: ['Palms', 'palms', 1, 60], trees: ['Trees', 'trees', 1, 60], hedge: ['Hedges', 'hedge_metres', 5, 300, ' m'], pots: ['Potted plants', 'potted_plants', 1, 200] };
const OFTEN = { 1: 'One visit a week', 3: 'Three visits a week', 7: 'A visit every day' };
const careLines = c => {
  const lines = [[OFTEN[c.often], CARE.visit[c.often].find(v => c.size <= v[0])[1], `Garden of about ${c.size} m²`]];
  for (const k in COUNT) if (c[k]) lines.push([CARE.add[k][0], CARE.add[k][1] * c[k], `${c[k]}${COUNT[k][4] || ''}`]);
  for (const k in HAVE) if (c.things.includes(k)) lines.push([CARE.add[k][0], CARE.add[k][1], '']);
  return lines;
};
// The price by the month or by the year. A year paid at once is 10% less. Every line keeps its exact amount, and the total is rounded up to the next ten.
const YEAR_LESS = 10, careBill = (lines, year) => {
  const rows = lines.map(([t, sum, q]) => [t, sum * (year ? 12 : 1), q]), net = rows.reduce((s, l) => s + l[1], 0), less = year ? Math.round(net * YEAR_LESS / 100) : 0, vat = Math.round((net - less) * PRICES.vat / 100), exact = net - less + vat, total = Math.ceil(exact / 10) * 10;
  if (less) rows.push([`Paid by the year, ${YEAR_LESS}% less`, -less, '']); rows.push([`VAT, ${PRICES.vat}%`, vat, '']); if (total > exact) rows.push(['Rounded up', total - exact, '']); return { rows, total };
};
// a finished design turned into the care it will need
const careOf = d => {
  const c = d.cart, has = (...ids) => ids.some(k => c[k]), sum = f => Object.keys(c).reduce((s, k) => s + (f(k) ? c[k] : 0), 0);
  return { size: d.size, often: 1, palms: sum(k => TREES[k]?.[2] === 'Palms'), trees: sum(k => TREES[k] && TREES[k][2] !== 'Palms'), hedge: 0, pots: 0, things: Object.entries({ drip: has('drip-irrigation'), lights: Object.keys(c).some(k => kindOf(k) === 2), fountain: has('water-feature'), pond: has('pond'), pool: has('pool'), wall: has('green-wall'), paving: has('porcelain-paving') }).filter(e => e[1]).map(e => e[0]) };
};
const care = { size: 100, often: 1, palms: 2, trees: 2, hedge: 0, pots: 0, things: ['drip'], plants: [], photos: [], year: false }, MOST = 10, cbox = $('#cph'), csay = $('#cmsg'), csize = $('#csize');
$('#chave').innerHTML = Object.entries(HAVE).map(([k, [t]]) => chip('checkbox', 'have', k, t)).join('');
$('#ccount').innerHTML = Object.entries(COUNT).map(([k, [t]]) => `<li data-k="${k}"><span>${t}</span><span class="stp"><button type="button" aria-label="Less: ${t}">−</button><output></output><button type="button" aria-label="More: ${t}">+</button></span></li>`).join('');
let slid;
function careShow() {
  const lines = careLines(care), n = care.photos.length, { rows, total } = careBill(lines, care.year), money = v => (v < 0 ? '−' : '') + aed(Math.abs(v));
  slid?.(); $('#csizeo').textContent = `${care.size} m²`; for (const li of $('#ccount').children) li.querySelector('output').textContent = care[li.dataset.k] + (COUNT[li.dataset.k][4] || '');
  document.querySelectorAll('[name=have]').forEach(b => b.checked = care.things.includes(b.value)); document.querySelectorAll('#cper button').forEach(b => press(b, !!b.dataset.y === care.year)); document.querySelectorAll('#coften button').forEach(b => press(b, +b.dataset.n === care.often));
  $('#cprice').textContent = aed(total); $('#cper2').textContent = care.year ? `a year, about ${aed(Math.ceil(total / 120) * 10)} a month` : `a month, ${aed(total * 12)} over a year`;
  $('#clines').innerHTML = rows.map(([t, sum, q]) => `<div class="ln"><span>${t}</span><b>${money(sum)}</b>${q ? `<small>${q}</small>` : ''}</div>`).join('');
  cbox.innerHTML = care.photos.map((p, i) => `<div><img src="${p}" alt="Your garden, photo ${i + 1}"><button type="button" data-i="${i}" aria-label="Remove photo ${i + 1}">×</button></div>`).join('') + (n < MOST ? `<label>${n ? 'Add more' : 'Add photos<br>of your space'}<small>${n ? `${n} of ${MOST}` : `Up to ${MOST}`}</small><input type="file" id="cfile" accept="image/*" multiple></label>` : '');
  cbox.toggleAttribute('data-empty', !n); $('#cread').hidden = !n || care.read === n && !care.changed;
  $('#cplants').textContent = care.plants.length ? `We can see ${care.plants.join(', ').toLowerCase()}.` : '';
  const list = rows.map(([t, sum, q]) => `${t}${q ? ', ' + q.toLowerCase() : ''}: ${money(sum)}`).join('\n'), say = `\n\n*Every plan includes*\nThe garden, plant beds, trimming and shaping\n\n*My plan*\n${list}\n\n*About ${aed(total)} a ${care.year ? 'year' : 'month'}, with VAT*${n ? '\n\nI will attach the photos of my garden here.' : ''}`;
  $('#cw').href = wa(`Hello stonenleaf, I would like a care plan for my garden.${say}`); $('#cvisit').href = wa(`Hello stonenleaf, I would like to book a site visit for a care plan.${say}\n\nMy area: \nBest day and time: `);
  $('#cnote').hidden = !n;
}
cbox.addEventListener('change', async e => {
  const files = [...e.target.files].slice(0, MOST - care.photos.length), over = e.target.files.length > files.length; csay.textContent = 'Opening your photos'; let bad = 0;
  for (const file of files) try { const b = await createImageBitmap(file, { imageOrientation: 'from-image' }), k = Math.min(1, 1100 / Math.max(b.width, b.height)); care.photos.push(flat(b, Math.round(b.width * k), Math.round(b.height * k)).toDataURL('image/jpeg', .78)); care.changed = true } catch { bad++ }
  csay.textContent = bad ? 'One of the photos would not open. Please try a JPG or PNG.' : over ? `We can read up to ${MOST} photos.` : 'Add every side of the garden for a closer price. Then let us read them.'; careShow();
});
cbox.addEventListener('click', e => { const i = e.target.dataset.i; if (i === undefined) return; care.photos.splice(i, 1); care.changed = true; if (!care.photos.length) csay.textContent = ''; careShow() });
// all the photos are read together, so nothing in two of them is counted twice
$('#cread').onclick = async e => {
  const b = e.currentTarget, n = care.photos.length; b.disabled = true; csay.textContent = `Reading ${n > 1 ? `your ${n} photos together` : 'your photo'}`; cbox.classList.add('busy'); const end = waiting(csay, 'care', true);
  try {
    const d = await service('care', { photos: care.photos });
    care.size = cl(Math.round(d.garden_square_metres / 10) * 10, 10, 500); for (const k in COUNT) care[k] = Math.min(COUNT[k][3], d[COUNT[k][1]]); care.things = Object.keys(HAVE).filter(k => d.things.includes(HAVE[k][1])); care.plants = d.plants; care.read = n; care.changed = false; csize.value = care.size;
    csay.textContent = 'This is our best reading of your photos. Change anything, and tick what they do not show.';
  } catch (err) { csay.textContent = err instanceof TypeError || !err.message ? 'We could not read the photos just now. You can still tell us what is there.' : err.message }
  finally { end(); b.disabled = false; cbox.classList.remove('busy'); careShow() }
};
// the plan as a PDF: every line, the price by the month and by the year, and the photos
$('#cdl').onclick = async e => {
  const b = e.currentTarget, was = b.textContent, say = $('#csaid'), lines = careLines(care), money = v => (v < 0 ? '−' : '') + aed(Math.abs(v)); b.disabled = true; b.textContent = 'Drawing it up';
  try {
    await penReady(); const { rows, total } = careBill(lines, care.year), other = careBill(lines, !care.year).total, day = new Date();
    const file = await exportDrawing({ title: 'The care plan', facts: `For a garden of about ${care.size} m². ${day.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}`, lines: rows.map(([t, sum, q]) => [t, q, money(sum)]), total: aed(total),
      care: { per: `Approximate total a ${care.year ? 'year' : 'month'}, with VAT`, other: care.year ? `Paid by the month instead: about ${aed(other)} a month.` : `Paid by the year instead, ${YEAR_LESS}% less: about ${aed(other)} a year.`, includes: [...document.querySelectorAll('#care .inc dl>div')].map(d => [d.querySelector('dt').textContent, d.querySelector('dd').textContent]), plants: care.plants.length ? care.plants.join(', ') + '.' : '', note: $('#cfine').textContent, photos: care.photos },
      data: { format: 'stonenleaf-care-1', made: day.toISOString(), square_metres: care.size, visits_a_week: care.often, paid_by: care.year ? 'year' : 'month', currency: 'AED', ...Object.fromEntries(Object.keys(COUNT).map(k => [k, care[k]])), has: care.things, plants: care.plants, lines: rows.map(([t, sum, q]) => ({ name: t, quantity: q, sum })), total } });
    save(file, 'stonenleaf-care-plan.pdf'); say.textContent = SAVED;
  } catch { say.textContent = 'The care plan would not download just now. Please try again.' } finally { b.disabled = false; b.textContent = was }
};
slid = slider(csize, () => { care.size = +csize.value; careShow() });
$('#chave').onchange = e => { care.things = [...document.querySelectorAll('[name=have]:checked')].map(b => b.value); careShow() };
$('#ccount').onclick = e => { const b = e.target.closest('button'); if (!b) return; const k = b.closest('li').dataset.k, [, , s, most] = COUNT[k]; care[k] = cl(care[k] + (b.textContent === '+' ? s : -s), 0, most); careShow() };
$('#cper').onclick = e => { if (e.target.tagName === 'BUTTON') { care.year = !!e.target.dataset.y; careShow() } };
$('#coften').onclick = e => { if (e.target.dataset.n) { care.often = +e.target.dataset.n; careShow() } };
careShow();

/* ---------- under a design: its care, and what each plant needs ---------- */
const LIGHT = { S: 'Full sun', P: 'Sun, with afternoon shade', B: 'Bright light, no harsh sun', D: 'Copes with low light' }, WATER = { 1: 'Little water', 2: 'Some water', 3: 'Regular water' }, HEAT = { 3: 'Loves the Dubai heat', 2: 'Needs help in high summer', 1: 'Keep it indoors in summer', 0: 'For the cool season' };
const needs = k => { const c = GROWS[k]; return c ? [LIGHT[c[0]], WATER[c[1]], k in ROOM && c[2] > 0 ? null : HEAT[c[2]]].filter(Boolean) : [] };
function under(d) {
  const plants = Object.keys(d.cart).filter(k => GROWS[k]), box = $('#under'); box.hidden = !plants.length; if (box.hidden) return;
  const month = d.place === 'out' && careBill(careLines(careOf(d))).total;
  box.innerHTML = `<h3>Your plants in Dubai</h3><ul class="gw">${plants.map(k => `<li><b>${(N[k][2] || N[k][0]).replace('box of ', '')}</b>${needs(k).map(t => `<span>${t}</span>`).join('')}</li>`).join('')}</ul>${month ? `<p class="uc"><span>Looking after this garden</span><b>${aed(month)} a month</b><button type="button" class="go ln2">See the care plan</button></p>` : ''}`;
  const b = box.querySelector('button'); if (b) b.onclick = () => { Object.assign(care, careOf(d), { plants: [] }); csize.value = care.size; careShow(); $('#care').scrollIntoView({ behavior: still ? 'auto' : 'smooth' }) };
}
