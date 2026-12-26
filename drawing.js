// Export my drawing: a PDF made in the browser. Layout from above, drawing with the reference picture, dawn to night, item list.
window.exportDrawing = async ({ set, views = [], title, facts, lines, total, data, names = {} }) => {
  const W = 2339, H = 1654, M = 110, INK = '#050505', GREEN = '#0B8E36', GREY = '#5c5d57', pages = [], plan = set.plan?.v >= 2 ? set.plan : null, count = (plan ? 4 : 2) + (views.length ? 1 : 0);
  const image = src => new Promise(r => { const i = new Image; i.onload = () => r(i); i.onerror = () => r(null); i.src = src }), logo = await image('img/logo.webp');
  await Promise.all(['400', '600', '800'].map(w => document.fonts?.load(`${w} 30px NS`))).catch(() => 0);
  const page = name => {
    const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = W; c.height = H; x.fillStyle = '#fff'; x.fillRect(0, 0, W, H); x.textBaseline = 'alphabetic'; pages.push(c);
    x.say = (t, px, py, size, weight = 400, colour = INK, align = 'left') => { x.font = `${weight} ${size}px NS,Avenir,sans-serif`; x.fillStyle = colour; x.textAlign = align; x.fillText(t, px, py) };
    x.wrap = (t, px, py, size, wide, colour = INK, weight = 400) => { x.font = `${weight} ${size}px NS,Avenir,sans-serif`; x.fillStyle = colour; x.textAlign = 'left'; let row = ''; for (const w of t.split(' ')) { if (row && x.measureText(row + ' ' + w).width > wide) { x.fillText(row, px, py); py += size * 1.4; row = w } else row = row ? row + ' ' + w : w } x.fillText(row, px, py); return py + size * 1.4 };
    if (logo) { const h = 96; x.drawImage(logo, W - M - h * logo.width / logo.height, 70, h * logo.width / logo.height, h) }
    x.say(name, M, 140, 74, 800, GREEN); x.say(facts, M, 196, 28, 400, GREY);
    x.fillStyle = INK; x.fillRect(M, H - 104, W - 2 * M, 1.5); x.say('stonenleaf LANDSCAPING   +971 50 462 3427   snl@lexzander.com', M, H - 58, 24, 600); x.say(`${pages.length} of ${count}`, W - M, H - 58, 24, 600, INK, 'right'); return x;
  };
  if (plan) { above(page(title), plan); pinned(page('Where everything goes'), plan, set.after, data?.keep_clear) }
  const x = page(plan ? 'Drawing and reference picture' : title), a = set.after, gap = 40, top = 260, tall = H - 400, side = (W - 2 * M - gap) * .34;
  const put = (src, px, py, w, h, label) => { const k = Math.min(w / src.width, (h - 46) / src.height), iw = src.width * k, ih = src.height * k; x.drawImage(src, px, py, iw, ih); x.strokeStyle = '#0003'; x.lineWidth = 2; x.strokeRect(px, py, iw, ih); x.say(label, px, py + ih + 38, 26, 600); return iw };
  const tallPhoto = a.height > a.width, sketch = pencil(a);
  if (tallPhoto) { const w = (W - 2 * M - 2 * gap) / 3; put(set.before, M, top, w, tall, 'Today'); put(sketch, M + w + gap, top, w, tall, 'Drawing'); put(a, M + 2 * (w + gap), top, w, tall, 'Reference picture') }
  else { const w = put(a, M, top, W - 2 * M - gap - side, tall, 'Reference picture'); put(sketch, M + w + gap, top, side, tall / 2 - 10, 'Drawing'); put(set.before, M + w + gap, top + tall / 2 + 10, side, tall / 2 - 10, 'Today') }
  if (views.length) {
    const v = page('From dawn to night'), n = views.length, ratio = a.height / a.width, rows = ratio < 1 && n > 3 ? 2 : 1, per = Math.ceil(n / rows), w = (W - 2 * M - (per - 1) * 24) / per, h = Math.min(w * ratio, (H - 420 - (rows - 1) * 80) / rows), k = h / ratio;
    views.forEach(([t, c], i) => { const px = M + (i % per) * (w + 24), py = 260 + (i / per | 0) * (h + 80); v.drawImage(c, px, py, k, h); v.say(t, px, py + h + 40, 26, 600) });
  }
  const y = page('Item list'), rows = lines.length > 19 ? 2 : 1, cw = rows === 2 ? (W - 2 * M - 90) / 2 : (W - 2 * M) * .58, per = rows === 2 ? Math.ceil(lines.length / 2) : lines.length, step = Math.min(58, (H - 560) / (per + 1));
  lines.forEach((l, i) => { const px = M + Math.floor(i / per) * (cw + 90), py = 300 + (i % per) * step, size = Math.min(27, step * .56); if (l.length === 1) { y.say(l[0], px, py, size * 1.02, 800, GREEN); return } y.fillStyle = '#0002'; y.fillRect(px, py + step * .32, cw, 1.5); y.say(l[0], px, py, size, 600); y.say(l[1], px + cw * .8, py, size, 400, GREY, 'right'); y.say(l[2], px + cw, py, size, 600, INK, 'right') });
  const ty = 300 + per * step + 40; y.say('Approximate total, with VAT', M, ty, 34, 800); y.say(total, M + cw, ty, 34, 800, INK, 'right');
  const nx = rows === 2 ? M : M + cw + 90, nw = W - M - nx; let ny = rows === 2 ? ty + 70 : 300;
  if (set.notes?.length) { if (rows === 1) { y.say('How it is arranged', nx, ny, 32, 800); ny += 56 } for (const n of set.notes) if (ny < H - 170) ny = y.wrap(n, nx, ny, rows === 2 ? 20 : 25, nw, GREY) + 14 }
  return new Blob([pdf(pages, data)], { type: 'application/pdf' });

  // the space from above in metres, y down: ground, walls, everything in its place with a number, and the main sizes
  function above(x, p) {
    const bw = 1330, bh = H - 640, k = Math.min(bw / p.width, bh / p.depth, 230), ox = M + 90 + (bw - p.width * k) / 2, oy = 345 + (bh - p.depth * k) / 2, X = v => ox + v * k, Y = v => oy + v * k;
    const way = (c, open) => { x.beginPath(); c.forEach(([a, b], i) => i ? x.lineTo(X(a), Y(b)) : x.moveTo(X(a), Y(b))); if (!open) x.closePath() };
    const disc = (cx, cy, r, fill, line) => { x.beginPath(); x.arc(cx, cy, r, 0, 7); if (fill) { x.fillStyle = fill; x.fill() } if (line) { x.strokeStyle = line; x.stroke() } };
    const inside = ([a, b], c) => { let on = false; c.forEach(([u, v], i) => { const [e, f] = c[(i + 1) % c.length]; if ((v > b) !== (f > b) && a < (e - u) * (b - v) / (f - v) + u) on = !on }); return on };
    const metres = v => v.toFixed(1) + ' m', rnd = i => (Math.sin(i * 127.1) * 43758.5453 % 1 + 1) % 1;
    const at = ([a, b, , , t], paint) => { x.save(); x.translate(X(a), Y(b)); x.rotate(t * Math.PI / 180); paint(); x.restore() };
    // the ground: lawn first, then beds, paving and steps, water, the house
    const order = ['gravel', 'lawn', 'bed', 'paving', 'steps', 'pond', 'pool', 'house'], ground = [...p.ground].sort((a, b) => order.indexOf(a.kind) - order.indexOf(b.kind));
    x.save(); way(p.outline); x.fillStyle = p.inside ? '#faf7f1' : '#f6f4ec'; x.fill(); x.clip();
    if (p.inside) { x.strokeStyle = '#0000000f'; x.lineWidth = 2; for (let v = 0; v < p.depth; v += .2) { x.beginPath(); x.moveTo(X(0), Y(v)); x.lineTo(X(p.width), Y(v)); x.stroke() } }
    for (const g of ground) {
      const xs = g.corners.map(q => q[0]), ys = g.corners.map(q => q[1]), l = Math.min(...xs), t = Math.min(...ys), r = Math.max(...xs), b = Math.max(...ys);
      x.save(); way(g.corners); x.fillStyle = { lawn: '#dcebd3', bed: '#c3d4b8', paving: '#f1ece1', steps: '#e6dfd0', gravel: '#f0ead9', pond: '#d3e6ee', pool: '#cfe5ef', house: '#e4e4df' }[g.kind] || '#f1ece1'; x.fill(); x.clip(); x.lineWidth = 1.2;
      if (g.kind === 'lawn') { x.fillStyle = '#0b8e3645'; for (let i = 0; i < (r - l) * (b - t) * 45; i++) x.fillRect(X(l + rnd(i) * (r - l)), Y(t + rnd(i + .5) * (b - t)), 2, 6) }
      if (g.kind === 'bed' || g.kind === 'gravel') { x.fillStyle = g.kind === 'bed' ? '#5b6b4638' : '#0002'; for (let i = 0; i < (r - l) * (b - t) * 30; i++) x.fillRect(X(l + rnd(i) * (r - l)), Y(t + rnd(i + .5) * (b - t)), 3, 3) }
      if (g.kind === 'paving') { x.strokeStyle = '#0000001c'; for (let i = l; i < r; i += .6) { x.beginPath(); x.moveTo(X(i), Y(t)); x.lineTo(X(i), Y(b)); x.stroke() } for (let j = t; j < b; j += .6) { x.beginPath(); x.moveTo(X(l), Y(j)); x.lineTo(X(r), Y(j)); x.stroke() } }
      if (g.kind === 'steps') { x.strokeStyle = '#0006'; const flat = r - l >= b - t, n = Math.max(2, Math.min(6, Math.round((flat ? b - t : r - l) / .35))); for (let i = 1; i < n; i++) { x.beginPath(); if (flat) { x.moveTo(X(l), Y(t + (b - t) * i / n)); x.lineTo(X(r), Y(t + (b - t) * i / n)) } else { x.moveTo(X(l + (r - l) * i / n), Y(t)); x.lineTo(X(l + (r - l) * i / n), Y(b)) } x.stroke() } }
      if (g.kind === 'house') { x.strokeStyle = '#00000024'; for (let i = X(l) - (Y(b) - Y(t)); i < X(r); i += 20) { x.beginPath(); x.moveTo(i, Y(b)); x.lineTo(i + Y(b) - Y(t), Y(t)); x.stroke() } }
      x.restore(); way(g.corners); x.strokeStyle = g.kind === 'house' ? p.walls && g.label === 'House' ? '#0003' : INK : '#0007'; x.lineWidth = g.kind === 'house' && !(p.walls && g.label === 'House') ? 6 : 1.8; x.stroke();
    }
    x.restore();
    const words = [], said = (t, cx, cy, wide) => { x.font = '600 21px NS,Avenir,sans-serif'; const w = x.measureText(t).width; if (w > wide - 8) return; words.push([cx, cy, w / 2 + 6, 15]); x.say(t, cx, cy + 7, 21, 600, GREY, 'center') };
    const piece = ([a, b, w, d, t, round], fill, line, soft = 8) => at([a, b, w, d, t], () => { const u = w * k, v = d * k; x.beginPath(); if (round) x.ellipse(0, 0, u / 2, v / 2, 0, 0, 7); else x.roundRect(-u / 2, -v / 2, u, v, Math.min(soft, u / 3, v / 3)); x.fillStyle = fill; x.fill(); x.strokeStyle = line; x.lineWidth = 2; x.stroke() });
    // rugs lie under everything, then what was there, then what is new, trees and roofs last
    const isRug = i => /^rug/.test(i), layer = t => isRug(t.id) ? 0 : t.kind === 'plant' ? 2 : t.kind === 'tree' ? 4 : t.kind === 'gazebo or pergola' ? 3 : t.kind === 'light' ? 5 : 1, things = p.things.filter(t => t.spots.length).sort((a, b) => layer(a) - layer(b)), GREENS = ['#7fae72', '#5f9a63', '#9bbf83', '#4f8a5b', '#a9c48e', '#6fa58a'];
    const paint = (t, n) => {
      for (const s of t.spots) {
        const [a, b, w, d, turn] = s, u = w * k, v = d * k;
        if (t.kind === 'tree') { x.save(); way(p.outline); x.clip(); const r = Math.max(24, u / 2); x.lineWidth = 2; disc(X(a), Y(b), r, '#4f8a5b30', '#3d7a4a'); x.strokeStyle = '#3d7a4a90'; x.lineWidth = 1.6; for (let i = 0; i < 14; i++) { x.beginPath(); x.moveTo(X(a), Y(b)); x.lineTo(X(a) + Math.cos(i * .4488) * r * .9, Y(b) + Math.sin(i * .4488) * r * .9); x.stroke() } disc(X(a), Y(b), 6, '#6b4c2e'); x.restore() }
        else if (t.kind === 'plant') { const r = Math.max(9, u / 2); x.lineWidth = 1.5; disc(X(a), Y(b), r, GREENS[n % 6] + 'cc', '#2f5a38'); x.strokeStyle = '#ffffffa0'; x.lineWidth = 1.2; for (let i = 0; i < 5; i++) { x.beginPath(); x.moveTo(X(a), Y(b)); x.lineTo(X(a) + Math.cos(i * 1.2566 + n) * r * .7, Y(b) + Math.sin(i * 1.2566 + n) * r * .7); x.stroke() } }
        else if (t.kind === 'light') { disc(X(a), Y(b), 15, '#ffc83d50'); x.lineWidth = 2; disc(X(a), Y(b), 7, '#ffc83d', '#8a6400') }
        else if (t.kind === 'gazebo or pergola') at(s, () => { x.strokeStyle = INK; x.lineWidth = 3; x.setLineDash([14, 9]); x.strokeRect(-u / 2, -v / 2, u, v); x.setLineDash([]); x.lineWidth = 1; x.strokeStyle = '#0005'; if (t.id === 'gazebo') { x.beginPath(); x.moveTo(-u / 2, -v / 2); x.lineTo(u / 2, v / 2); x.moveTo(u / 2, -v / 2); x.lineTo(-u / 2, v / 2); x.stroke() } else for (let i = -u / 2 + 18; i < u / 2; i += 18) { x.beginPath(); x.moveTo(i, -v / 2); x.lineTo(i, v / 2); x.stroke() } x.fillStyle = INK; for (const [e, f] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) x.fillRect(e * u / 2 - 7, f * v / 2 - 7, 14, 14) });
        else if (t.kind === 'leafy wall') piece(s, GREEN, '#066126', 2);
        else if (t.kind === 'wood cladding') at(s, () => { const h = Math.max(14, v); x.fillStyle = '#c39a68'; x.fillRect(-u / 2, -h / 2, u, h); x.strokeStyle = '#5c3f1d90'; x.lineWidth = 1.2; for (let i = -u / 2; i <= u / 2; i += 7) { x.beginPath(); x.moveTo(i, -h / 2); x.lineTo(i, h / 2); x.stroke() } });
        else if (t.kind === 'water feature') { const r = Math.max(16, Math.min(u, v) / 2); x.lineWidth = 2; disc(X(a), Y(b), r, '#cfe5ef', INK); disc(X(a), Y(b), r * .5, 0, '#0008') }
        else if (t.kind === 'pool' || t.kind === 'pond') piece(s, '#cfe5ef', INK);
        else if (isRug(t.id)) { piece(s, '#ece3d3', '#a8987c', 2); at(s, () => { x.strokeStyle = '#a8987c80'; x.lineWidth = 1.5; if (!s[5]) x.strokeRect(-u / 2 + 10, -v / 2 + 10, u - 20, v - 20) }) }
        else {
          piece(s, t.kind === 'shelf' || /shelf|table|desk|sideboard|stand/.test(t.id) ? '#ead7b8' : '#fff', INK, 14);
          if (t.kind === 'seating' || /sofa|armchair/.test(t.id)) at(s, () => { const e = Math.min(u, v) * .22; x.strokeStyle = '#0008'; x.lineWidth = 1.6; x.beginPath(); x.moveTo(-u / 2 + e, v / 2 - 4); x.lineTo(-u / 2 + e, -v / 2 + e); x.lineTo(u / 2 - e, -v / 2 + e); x.lineTo(u / 2 - e, v / 2 - 4); x.stroke() });
          if (/^bed$|lounger/.test(t.id)) at(s, () => { x.strokeStyle = '#0008'; x.lineWidth = 1.6; x.strokeRect(-u / 2 + 8, -v / 2 + 8, u - 16, v * .22) });
          if (t.id === 'outdoor-kitchen') at(s, () => { const e = Math.min(u, v) * .6; x.strokeStyle = '#0009'; x.lineWidth = 1.6; x.strokeRect(-e * .8, -e / 2, e * 1.6, e); for (const i of [-.25, 0, .25]) { x.beginPath(); x.moveTo(-e * .7, i * e); x.lineTo(e * .7, i * e); x.stroke() } });
        }
      }
    };
    const rug = things.filter(t => isRug(t.id)), rest = things.filter(t => !isRug(t.id)); rug.forEach(paint);
    p.there.forEach(f => { piece([f.x, f.y, f.w, f.d, f.turn], '#eeeeeae6', '#0006', 6); const long = Math.abs(Math.cos(f.turn * Math.PI / 180)) * f.w + Math.abs(Math.sin(f.turn * Math.PI / 180)) * f.d; said(f.label, X(f.x), Y(f.y), Math.max(f.w, long) * k) });
    rest.forEach(paint);
    // the walls; where the photo ends the line is broken
    const n = p.outline.length, solid = i => !/open|house/.test(p.outline[i][2]) || !p.walls && p.outline[i][2] === 'house'; x.lineCap = 'square';
    p.outline.forEach(([a, b, kind], i) => { const [c, d] = p.outline[(i + 1) % n]; x.beginPath(); x.moveTo(X(a), Y(b)); x.lineTo(X(c), Y(d)); x.strokeStyle = solid(i) ? INK : '#0005'; x.lineWidth = solid(i) ? kind === 'edge' ? 3 : kind === 'fence' || kind === 'hedge' ? 6 : 12 : 2.5; if (!solid(i)) x.setLineDash([16, 12]); x.stroke(); x.setLineDash([]) }); x.strokeStyle = INK; x.lineWidth = 12; (p.walls || []).forEach(([a, b, c, d]) => { x.beginPath(); x.moveTo(X(a), Y(b)); x.lineTo(X(c), Y(d)); x.stroke() }); x.lineCap = 'butt';
    p.openings.forEach(o => at([o.x, o.y, 0, 0, o.turn], () => { const w = o.w * k; x.fillStyle = '#fff'; x.fillRect(-w / 2, -9, w, 18); x.strokeStyle = INK; x.lineWidth = 2.5; x.strokeRect(-w / 2, -7, w, 14); if (o.kind !== 'door') { x.beginPath(); x.moveTo(-w / 2, 0); x.lineTo(w / 2, 0); x.stroke() } }));
    // sizes: every long side of the space, measured outside it
    const size = (a, b, c, d, off, t) => { const long = Math.hypot(c - a, d - b), u = (c - a) / long, v = (d - b) / long, nx = -v * off, ny = u * off, x1 = X(a) + nx, y1 = Y(b) + ny, x2 = X(c) + nx, y2 = Y(d) + ny; x.strokeStyle = GREY; x.lineWidth = 1.6; x.beginPath(); x.moveTo(x1, y1); x.lineTo(x2, y2); for (const [e, f] of [[x1, y1], [x2, y2]]) { x.moveTo(e - 8 * (u - v), f - 8 * (v + u)); x.lineTo(e + 8 * (u - v), f + 8 * (v + u)) } x.stroke(); let r = Math.atan2(v, u); if (r > 1.58 || r < -1.56) r += Math.PI; x.save(); x.translate((x1 + x2) / 2, (y1 + y2) / 2); x.rotate(r); x.font = '600 23px NS,Avenir,sans-serif'; const w = x.measureText(t).width + 16; x.fillStyle = '#fff'; x.fillRect(-w / 2, -14, w, 28); x.say(t, 0, 8, 23, 600, INK, 'center'); x.restore() };
    const lines = [], sides = p.outline.map((q, i) => [q, p.outline[(i + 1) % n]]).filter(([[a, b, kind], [c, d]]) => !p.walls || p.inside || !/open|house/.test(kind) && (Math.abs(a - c) < .06 || Math.abs(b - d) < .06)), house = p.ground.filter(g => g.label === 'House').map(g => g.corners); (p.walls || []).forEach(([a, b, c, d]) => sides.push([[a, b, 'front'], [c, d]])); if (p.inside) for (let i = sides.length; i--;) if (sides[i][0][2] === 'open' && Math.abs(sides[i][0][0] - sides[i][1][0]) > .06 && Math.abs(sides[i][0][1] - sides[i][1][1]) > .06) sides.splice(i, 1); sides.sort((a, b) => Math.hypot(b[0][0] - b[1][0], b[0][1] - b[1][1]) - Math.hypot(a[0][0] - a[1][0], a[0][1] - a[1][1])).forEach(([[a, b, kind], [c, d]]) => { const long = Math.hypot(c - a, d - b); if (long * k < 96) return; const m = [(a + c) / 2 - (d - b) / long * .1, (b + d) / 2 + (c - a) / long * .1]; const off = (kind === 'front' ? !house.some(c => inside(m, c)) : inside(m, p.outline)) ? -42 : 42, nx = -(d - b) / long * off, ny = (c - a) / long * off, box = [Math.min(X(a), X(c)) + nx - 10, Math.min(Y(b), Y(d)) + ny - 10, Math.max(X(a), X(c)) + nx + 10, Math.max(Y(b), Y(d)) + ny + 10]; if (kind === 'house' && !p.inside && !lines.house) { lines.house = 1; x.say('House', (X(a) + X(c)) / 2 + nx * 1.95, (Y(b) + Y(d)) / 2 + ny * 1.95 + 8, 23, 600, GREY, Math.abs(nx) > 20 ? nx > 0 ? 'left' : 'right' : 'center') } if (lines.some(o => box[0] < o[2] && box[2] > o[0] && box[1] < o[3] && box[3] > o[1])) return; lines.push(box); size(a, b, c, d, off, metres(long)) });
    // one number for each kind, on the thing itself or beside it with a short line; a kind that stands in places far apart has it on each
    const tags = [], free = (a, b, own) => !tags.some(q => Math.hypot(q[0] - a, q[1] - b) < 47) && !words.some(([c, d, w, h]) => Math.abs(c - a) < w + 22 && Math.abs(d - b) < h + 22) && a > M + 20 && a < M + 1500 && !dots.some(q => q[2] !== own && Math.hypot(q[0] - a, q[1] - b) < 24);
    const dots = things.flatMap((t, i) => layer(t) > 1 && t.kind !== 'tree' ? t.spots.map(s => [X(s[0]), Y(s[1]), t.id]) : []);
    const tag = (no, px, py, own) => { let q = [px, py]; if (!free(...q, own)) for (let i = 0, ok = false; i < 160 && !ok; i++) { const r = 30 + (i / 16 | 0) * 14, e = [px + Math.cos(i * .3927 + .2) * r, py + Math.sin(i * .3927 + .2) * r]; if (free(...e, own)) { q = e; ok = true } } tags.push([...q, px, py, no]) };
    p.things.forEach((t, i) => {
      if (t.spots.length) {
        const groups = []; t.spots.forEach(s => { const g = groups.find(g => g.some(o => Math.hypot(o[0] - s[0], o[1] - s[1]) < 1.7)); g ? g.push(s) : groups.push([s]) });
        groups.sort((a, b) => b.length - a.length).slice(0, t.kind === 'light' ? 2 : 3).forEach(g => { const cx = g.reduce((v, s) => v + s[0], 0) / g.length, cy = g.reduce((v, s) => v + s[1], 0) / g.length, m = g.reduce((a, b) => Math.hypot(b[0] - cx, b[1] - cy) < Math.hypot(a[0] - cx, a[1] - cy) ? b : a); let px = X(m[0]), py = Y(m[1]); if (isRug(t.id) || t.kind === 'gazebo or pergola') { const c = Math.cos(m[4] * Math.PI / 180), s = Math.sin(m[4] * Math.PI / 180), u = -m[2] / 2 + .25, v = m[3] / 2 - .25; px = X(m[0] + u * c - v * s); py = Y(m[1] + u * s + v * c) } tag(i + 1, px, py, t.id) });
      } else p.ground.filter(g => g.id === t.id).map(g => [g, area(g.corners)]).sort((a, b) => b[1] - a[1]).slice(0, 3).forEach(([g, s], j) => { if (j && s < 1) return; const m = calm(g); if (m) tag(i + 1, X(m[0]), Y(m[1]), t.id) });
    });
    // the emptiest spot of a lawn or terrace, for its number
    function calm(g) { const xs = g.corners.map(q => q[0]), ys = g.corners.map(q => q[1]), l = Math.min(...xs), t = Math.min(...ys), r = Math.max(...xs), b = Math.max(...ys), top = ground.slice(ground.indexOf(g) + 1), all = [...g.corners.flatMap(([a, c], i) => { const [e, f] = g.corners[(i + 1) % g.corners.length]; return [0, .1, .2, .3, .4, .5, .6, .7, .8, .9].map(v => [a + (e - a) * v, c + (f - c) * v]) }), ...things.flatMap(t => t.spots.flatMap(s => layer(t) === 2 || t.kind === 'light' ? [s] : [-.5, 0, .5].flatMap(i => [-.5, 0, .5].map(j => { const c = Math.cos(s[4] * Math.PI / 180), e = Math.sin(s[4] * Math.PI / 180), u = i * s[2], v = j * s[3]; return [s[0] + u * c - v * e, s[1] + u * e + v * c] })))), ...tags.map(q => [(q[0] - ox) / k, (q[1] - oy) / k])]; let best = null; for (let i = .5; i < 20; i++) for (let j = .5; j < 20; j++) { const q = [l + (r - l) * i / 20, t + (b - t) * j / 20]; if (!inside(q, g.corners) || !inside(q, p.outline) || top.some(o => inside(q, o.corners))) continue; const far = Math.min(1.2, ...all.map(o => Math.hypot(o[0] - q[0], o[1] - q[1]))) - .02 * Math.hypot(q[0] - (l + r) / 2, q[1] - (t + b) / 2); if (!best || far > best[0]) best = [far, q] } return best?.[1] }
    x.strokeStyle = INK; x.lineWidth = 2; tags.forEach(([a, b, c, d]) => { if (Math.hypot(a - c, b - d) > 24) { x.beginPath(); x.moveTo(a, b); x.lineTo(c, d); x.stroke(); disc(c, d, 4, INK) } }); tags.forEach(([a, b, , , no]) => badge(x, no, a, b));
    p.ground.filter(g => !g.id && g.kind !== 'gravel').sort((a, b) => area(b.corners) - area(a.corners)).forEach(g => { if (words.some(q => q[4] === g.label)) return; const m = calm(g); if (!m) return; const wide = Math.max(...g.corners.map(q => q[0])) - Math.min(...g.corners.map(q => q[0])); x.font = '600 21px NS,Avenir,sans-serif'; const w = x.measureText(g.label).width / 2 + 6; if (w * 2 > wide * k || tags.some(q => Math.abs(q[0] - X(m[0])) < w + 24 && Math.abs(q[1] - Y(m[1])) < 40)) return; words.push([X(m[0]), Y(m[1]), w, 15, g.label]); x.fillStyle = '#ffffffb0'; x.fillRect(X(m[0]) - w, Y(m[1]) - 15, w * 2, 30); x.say(g.label, X(m[0]), Y(m[1]) + 7, 21, 600, GREY, 'center') });
    // scale and where the photo was taken from
    const by = H - 150, m = p.width > 5 ? 2 : 1, cam = Math.max(M + 420, M + m * k + 110); x.fillStyle = INK; x.fillRect(M, by, m * k, 5); x.fillRect(M, by - 8, 3, 21); x.fillRect(M + m * k - 3, by - 8, 3, 21); x.say(m + ' m', M + m * k + 16, by + 11, 24, 600);
    // the place the photo was taken from, with the way it looks
    if (p.camera) { const [a, b, t] = p.camera, cx = Math.max(ox - 40, Math.min(ox + p.width * k + 40, X(a))), low = oy + p.depth * k, cy = Y(b) > low - 24 ? low + 88 : Math.max(oy + 30, Y(b)); x.save(); x.translate(cx, cy); x.rotate(t * Math.PI / 180); x.fillStyle = '#0b8e3630'; x.beginPath(); x.moveTo(0, 0); x.lineTo(62, -34); x.lineTo(62, 34); x.closePath(); x.fill(); x.fillStyle = GREEN; x.beginPath(); x.roundRect(-17, -13, 26, 26, 5); x.fill(); x.beginPath(); x.moveTo(7, 0); x.lineTo(19, -10); x.lineTo(19, 10); x.closePath(); x.fill(); x.restore(); x.save(); x.translate(cam, by + 2); x.fillStyle = GREEN; x.beginPath(); x.roundRect(-17, -13, 26, 26, 5); x.fill(); x.beginPath(); x.moveTo(7, 0); x.lineTo(19, -10); x.lineTo(19, 10); x.closePath(); x.fill(); x.restore(); x.say('Where the photo was taken from', cam + 32, by + 11, 24, 400, GREY) }
    legend(x, p, 'All sizes and places are approximate, worked out from one photo. Exact measurements are taken on site.');
  }
  function area(c) { return Math.abs(c.reduce((s, [a, b], i) => { const [e, f] = c[(i + 1) % c.length]; return s + a * f - e * b }, 0)) / 2 }
  function badge(x, no, a, b, r = 19) { x.beginPath(); x.arc(a, b, r, 0, 7); x.fillStyle = INK; x.fill(); x.strokeStyle = '#fff'; x.lineWidth = 3; x.stroke(); x.say(no, a, b + r * .4, r * 1.12, 800, '#fff', 'center') }
  // the same numbers with names, amounts and approximate sizes, on both pages
  function legend(x, p, note) {
    const lx = M + 1560, lw = W - M - lx, list = p.things, step = Math.min(66, (H - 640) / Math.max(1, list.length)), big = Math.min(27, step * .5), AREA = ['lawn', 'bed', 'paving', 'pool', 'pond', 'leafy wall', 'wood cladding'];
    const about = t => {
      const cm = v => v < .975 ? Math.round(v * 20) * 5 + ' cm' : v.toFixed(1) + ' m', s = t.spots[0], many = AREA.includes(t.kind) ? `about ${t.count} m²` : `${t.count} ${t.count > 1 ? 'pieces' : 'piece'}`;
      if (t.kind === 'plant' || t.kind === 'tree') return `${t.count} ${t.count > 1 ? 'plants' : 'plant'}`; if (AREA.includes(t.kind) && t.kind !== 'wood cladding' && t.kind !== 'leafy wall') {
        const g = p.ground.filter(g => g.id === t.id).map(g => { const a = g.corners.map(q => q[0]), b = g.corners.map(q => q[1]); return [Math.max(...a) - Math.min(...a), Math.max(...b) - Math.min(...b), area(g.corners)] }).sort((a, b) => b[2] - a[2])[0]; if (!g || g[2] < g[0] * g[1] * .75 || g[2] > t.count * 1.35 || t.kind === 'bed') return many;
        return t.id === 'stone-path' ? `${many}, ${cm(Math.min(g[0], g[1]))} wide` : `${many}, ${g[2] > t.count * .7 ? '' : 'largest part '}${cm(g[0])} × ${cm(g[1])}`;
      } if (t.kind === 'pool' || t.kind === 'pond') return many; if (t.id === 'led-strip' || t.id === 'light-string') return `${t.count} m long`; if (t.kind === 'light' || !s) return many;
      if (t.kind === 'wood cladding' || t.kind === 'leafy wall') return `${many}, ${cm(s[2])} wide`; return `${t.count > 1 ? t.count + ' pieces, ' : ''}about ${cm(s[2])} × ${cm(s[3])}`;
    };
    let y = 350; list.forEach((t, i) => { t = { ...t, label: names[t.id] || t.label }; badge(x, i + 1, lx + 20, y - big * .34, Math.min(19, step * .36)); x.font = `600 ${big}px NS,Avenir,sans-serif`; x.say(t.label, lx + 56, y, big * Math.min(1, (lw - 56) / x.measureText(t.label).width), 600); x.say(about(t), lx + 56, y + big * .95, big * .8, 400, GREY); y += step });
    x.wrap(note, lx, H - 235, 24, lw, GREY);
  }
  // the finished picture with the same numbers on the things themselves
  function pinned(x, p, a, clear = []) {
    const bw = 1480, bh = H - 460, k = Math.min(bw / a.width, bh / a.height), w = a.width * k, h = a.height * k, ox = M + (bw - w) / 2, oy = 280, put = []; x.drawImage(a, ox, oy, w, h);
    // the spaces the visitor marked to keep free
    (clear || []).forEach(c => { x.beginPath(); c.forEach(([u, v], i) => i ? x.lineTo(ox + u * w, oy + v * h) : x.moveTo(ox + u * w, oy + v * h)); x.closePath(); x.fillStyle = '#c7422b30'; x.fill(); x.setLineDash([12, 8]); x.lineWidth = 3; x.strokeStyle = '#c7422b'; x.stroke(); x.setLineDash([]) });
    p.things.forEach((t, i) => { const px = ox + t.pin[0] * w, py = oy + t.pin[1] * h; let q = [px, py]; for (let j = 0; j < 160 && (put.some(o => Math.hypot(o[0] - q[0], o[1] - q[1]) < 50) || q[0] < ox + 24 || q[0] > ox + w - 24 || q[1] < oy + 24 || q[1] > oy + h - 24); j++) { const r = 34 + (j / 16 | 0) * 14; q = [px + Math.cos(j * .3927) * r, py + Math.sin(j * .3927) * r] } put.push([...q, px, py]) });
    put.forEach(([a, b, c, d]) => { if (Math.hypot(a - c, b - d) > 24) { for (const [s, l] of [['#fff', 5], [INK, 2]]) { x.strokeStyle = s; x.lineWidth = l; x.beginPath(); x.moveTo(a, b); x.lineTo(c, d); x.stroke() } x.fillStyle = INK; x.beginPath(); x.arc(c, d, 5, 0, 7); x.fill() } }); put.forEach(([a, b], i) => badge(x, i + 1, a, b, 21));
    legend(x, p, 'The numbers are the same as on the plan. Each marks one of its kind.' + (clear?.length ? ' The red areas are kept free, as you marked them.' : ''));
  }
  // a pencil drawing of the finished picture
  function pencil(src) {
    const w = src.width, h = src.height, c = document.createElement('canvas'), b = document.createElement('canvas'); c.width = w; c.height = h; b.width = Math.ceil(w / 9); b.height = Math.ceil(h / 9);
    const x = c.getContext('2d', { willReadFrequently: true }); b.getContext('2d').drawImage(src, 0, 0, b.width, b.height); x.imageSmoothingQuality = 'high'; x.drawImage(b, 0, 0, w, h); const soft = x.getImageData(0, 0, w, h).data; x.drawImage(src, 0, 0, w, h);
    const im = x.getImageData(0, 0, w, h), q = im.data, g = (a, i) => a[i] * .3 + a[i + 1] * .59 + a[i + 2] * .11;
    for (let i = 0; i < q.length; i += 4) { const v = g(q, i), s = g(soft, i), e = Math.min(1, (v + 6) / (s + 6)), o = 255 * Math.pow(e, 2.6) * (.74 + .26 * Math.min(1, s / 150)); q[i] = q[i + 1] = q[i + 2] = o } x.putImageData(im, 0, 0); return c;
  }
  // the smallest PDF that holds one picture a page
  function pdf(list, data) {
    const parts = [], at = []; let n = 0; const enc = new TextEncoder, add = v => { const u = typeof v === 'string' ? enc.encode(v) : v; parts.push(u); n += u.length }, obj = (i, head, data) => { at[i] = n; add(`${i} 0 obj\n${head}`); if (data) { add('\nstream\n'); add(data); add('\nendstream') } add('\nendobj\n') };
    add('%PDF-1.4\n'); const end = 3 + list.length * 3; obj(1, `<</Type/Catalog/Pages 2 0 R${data ? `/Names<</EmbeddedFiles<</Names[(stonenleaf-design.json) ${end} 0 R]>>>>` : ''}>>`); if (data) { const j = enc.encode(JSON.stringify(data)); obj(end, `<</Type/Filespec/F(stonenleaf-design.json)/UF(stonenleaf-design.json)/Desc(The full list, for the stonenleaf team)/EF<</F ${end + 1} 0 R>>>>`); obj(end + 1, `<</Type/EmbeddedFile/Subtype/application#2Fjson/Length ${j.length}>>`, j) } obj(2, `<</Type/Pages/Count ${list.length}/Kids[${list.map((_, i) => `${3 + i * 3} 0 R`).join(' ')}]>>`);
    list.forEach((c, i) => { const j = Uint8Array.from(atob(c.toDataURL('image/jpeg', .88).split(',')[1]), q => q.charCodeAt(0)), k = 3 + i * 3, draw = 'q 841.89 0 0 595.28 0 0 cm /I Do Q'; obj(k, `<</Type/Page/Parent 2 0 R/MediaBox[0 0 841.89 595.28]/Resources<</XObject<</I ${k + 1} 0 R>>>>/Contents ${k + 2} 0 R>>`); obj(k + 1, `<</Type/XObject/Subtype/Image/Width ${c.width}/Height ${c.height}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${j.length}>>`, j); obj(k + 2, `<</Length ${draw.length}>>`, enc.encode(draw)) });
    const x = n; add(`xref\n0 ${at.length}\n0000000000 65535 f \n${at.slice(1).map(v => String(v).padStart(10, '0') + ' 00000 n \n').join('')}trailer\n<</Size ${at.length}/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`); return new Blob(parts);
  }
};
