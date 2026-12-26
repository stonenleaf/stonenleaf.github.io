// Export my drawing: a PDF made in the browser. Layout from above, drawing with the reference picture, dawn to night, item list.
window.exportDrawing = async ({ set, views = [], title, facts, lines, total, data }) => {
  const W = 2339, H = 1654, M = 110, INK = '#050505', GREEN = '#0B8E36', GREY = '#5c5d57', pages = [], plan = set.plan, count = (plan ? 3 : 2) + (views.length ? 1 : 0);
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
  if (plan) above(page(title), plan);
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
  if (plan) { if (rows === 1) { y.say('How it is arranged', nx, ny, 32, 800); ny += 56 } for (const n of plan.notes) if (ny < H - 170) ny = y.wrap(n, nx, ny, rows === 2 ? 20 : 25, nw, GREY) + 14 }
  return new Blob([pdf(pages, data)], { type: 'application/pdf' });

  // the space from above in metres: its real walls and corners, and everything in its place
  function above(x, p) {
    if (!p.corners) p = { ...p, corners: [[0, 0, true], [p.width, 0, true], [p.width, p.depth, true], [0, p.depth, true]], shapes: p.shapes.map(g => ({ ...g, x: (g.x + g.w / 2) / 100 * p.width, y: (g.y + g.d / 2) / 100 * p.depth, w: g.w / 100 * p.width, d: g.d / 100 * p.depth, turn: 0 })) };
    p = { ...p, shapes: p.shapes.map(g => g.kind === 'furniture' && /\b(house|villa|building|garage|shed)\b/i.test(g.label) ? { ...g, kind: 'house' } : g) };
    const bw = 1400, bh = H - 560, k = Math.min(bw / p.width, bh / p.depth), ox = M + 60 + (bw - p.width * k) / 2, oy = 350 + (bh - p.depth * k) / 2, X = v => ox + v * k, Y = v => oy + v * k, key = [], marks = [];
    const order = ['keep clear', 'lawn', 'paving', 'bed', 'house', 'furniture', 'pool', 'pond', 'water feature', 'outdoor kitchen', 'seating', 'fire table', 'plant', 'tree', 'gazebo or pergola', 'light'], onWall = ['window', 'door', 'leafy wall', 'wood cladding', 'shelf'];
    const circle = (cx, cy, r, fill) => { x.beginPath(); x.arc(cx, cy, r, 0, 7); if (fill) { x.fillStyle = fill; x.fill() } x.stroke() };
    const outline = () => { x.beginPath(); p.corners.forEach(([a, b], i) => i ? x.lineTo(X(a), Y(b)) : x.moveTo(X(a), Y(b))); x.closePath() };
    // draws one shape around its own middle, turned the way it stands
    const at = (g, paint) => { x.save(); x.translate(X(g.x), Y(g.y)); x.rotate(g.turn * Math.PI / 180); const w = Math.max(8, g.w * k), d = Math.max(8, g.d * k); x.strokeStyle = INK; x.lineWidth = 2; paint(w, d, -w / 2, -d / 2); x.restore() };
    // the corners of a shape on the page, and the middle of the part of it that lies inside the space
    const box = g => { const t = g.turn * Math.PI / 180, c = Math.cos(t), s = Math.sin(t); return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => { const a = i * g.w / 2, b = j * g.d / 2; return [g.x + a * c - b * s, g.y + a * s + b * c] }) };
    // the ground is covered once: lawn ends at beds, beds at paving, and all of them at the house and the water
    const GROUND = ['lawn', 'bed', 'paving', 'pond', 'pool', 'house'], ground = p.shapes.filter(g => GROUND.includes(g.kind)).sort((a, b) => GROUND.indexOf(a.kind) - GROUND.indexOf(b.kind));
    const inBox = (g, [a, b]) => { const t = g.turn * Math.PI / 180, u = a - g.x, v = b - g.y; return Math.abs(u * Math.cos(t) + v * Math.sin(t)) < g.w / 2 && Math.abs(v * Math.cos(t) - u * Math.sin(t)) < g.d / 2 };
    const middle = g => {
      const i = ground.indexOf(g), over = i < 0 ? [] : [...ground.slice(i + 1), ...(g.kind === 'house' ? [] : p.shapes.filter(o => o.kind === 'furniture'))], open = q => within(q) && !over.some(o => inBox(o, q)); if (open([g.x, g.y])) return [g.x, g.y];
      const [a, b, , d] = box(g), pick = ok => { const seen = []; for (let i = .5; i < 24; i++) for (let j = .5; j < 24; j++) { const q = [0, 1].map(v => a[v] + (b[v] - a[v]) * i / 24 + (d[v] - a[v]) * j / 24); if (ok(q)) seen.push(q) } return seen };
      let seen = pick(open); if (seen.length < 6) seen = pick(within); if (seen.length < 6) return null;
      const m = [0, 1].map(v => seen.reduce((n, q) => n + q[v], 0) / seen.length), far = q => Math.hypot(q[0] - m[0], q[1] - m[1]); return seen.reduce((a, b) => far(b) < far(a) ? b : a);
    };
    const cut = g => { const i = ground.indexOf(g); if (i >= 0) ground.slice(i + 1).forEach(o => { x.beginPath(); x.rect(0, 0, W, H); if (o.kind === 'pond') x.ellipse(X(o.x), Y(o.y), o.w * k / 2, o.d * k / 2, o.turn * Math.PI / 180, 0, 7); else { box(o).forEach(([a, b], j) => j ? x.lineTo(X(a), Y(b)) : x.moveTo(X(a), Y(b))); x.closePath() } x.clip('evenodd') }) };
    x.save(); outline(); x.fillStyle = '#fbfbf8'; x.fill(); x.clip();
    p.shapes.filter(g => order.includes(g.kind)).sort((a, b) => order.indexOf(a.kind) - order.indexOf(b.kind)).forEach(g => {
      x.save(); cut(g);
      // the floor a door needs, or a space the visitor marked, in its true shape
      if (g.kind === 'keep clear' && g.outline) { const way = () => { x.beginPath(); g.outline.forEach(([a, b], i) => i ? x.lineTo(X(a), Y(b)) : x.moveTo(X(a), Y(b))); x.closePath() }, xs = g.outline.map(q => X(q[0])), ys = g.outline.map(q => Y(q[1])), l = Math.min(...xs), t = Math.min(...ys), w = Math.max(...xs) - l, d = Math.max(...ys) - t; x.save(); way(); x.clip(); x.strokeStyle = '#c7422b80'; x.lineWidth = 2; x.beginPath(); for (let i = -d; i < w; i += 16) { x.moveTo(l + i, t + d); x.lineTo(l + i + d, t) } x.stroke(); x.restore(); x.strokeStyle = '#c7422b'; x.lineWidth = 2; x.setLineDash([12, 8]); way(); x.stroke(); x.setLineDash([]) }
      else at(g, (w, d, l, t) => {
        if (g.kind === 'keep clear') { x.save(); x.beginPath(); x.rect(l, t, w, d); x.clip(); x.strokeStyle = '#c7422b99'; x.lineWidth = 2; x.beginPath(); for (let i = -d; i < w; i += 16) { x.moveTo(l + i, t + d); x.lineTo(l + i + d, t) } x.stroke(); x.restore(); x.strokeStyle = '#c7422b'; x.setLineDash([12, 8]); x.strokeRect(l, t, w, d); x.setLineDash([]) }
        if (g.kind === 'lawn') { x.fillStyle = 'rgba(11,142,54,.10)'; x.fillRect(l, t, w, d); x.fillStyle = 'rgba(11,142,54,.45)'; for (let i = 0; i < w * d / 900; i++) x.fillRect(l + (i * 97.31 % 1000) / 1000 * w, t + (i * 57.77 % 1000) / 1000 * d, 2, 5) }
        if (g.kind === 'paving') { x.fillStyle = '#f3f1ea'; x.fillRect(l, t, w, d); x.lineWidth = 1; x.strokeStyle = '#0004'; x.beginPath(); const u = Math.max(18, k * .6); for (let i = l; i <= l + w; i += u) { x.moveTo(i, t); x.lineTo(i, t + d) } for (let j = t; j <= t + d; j += u) { x.moveTo(l, j); x.lineTo(l + w, j) } x.stroke(); x.strokeStyle = INK; x.lineWidth = 2; x.strokeRect(l, t, w, d) }
        if (g.kind === 'bed') { x.fillStyle = 'rgba(131,160,128,.28)'; x.fillRect(l, t, w, d); x.strokeStyle = GREEN; x.strokeRect(l, t, w, d) }
        if (g.kind === 'house') { x.beginPath(); x.rect(l, t, w, d); x.save(); x.clip(); x.fillStyle = '#e9e9e4'; x.fillRect(l, t, w, d); x.lineWidth = 1; x.strokeStyle = '#0003'; x.beginPath(); for (let i = -d; i < w; i += 22) { x.moveTo(l + i, t + d); x.lineTo(l + i + d, t) } x.stroke(); x.restore(); x.lineWidth = 3; x.strokeRect(l, t, w, d) }
        if (g.kind === 'furniture') { x.fillStyle = '#fff'; x.fillRect(l, t, w, d); x.strokeStyle = '#0009'; x.strokeRect(l, t, w, d) }
        if (g.kind === 'gazebo or pergola') { x.setLineDash([16, 9]); x.lineWidth = 3; x.strokeRect(l, t, w, d); x.setLineDash([]); x.lineWidth = 1.2; x.beginPath(); x.moveTo(l, t); x.lineTo(l + w, t + d); x.moveTo(l + w, t); x.lineTo(l, t + d); x.stroke(); x.fillStyle = INK; for (const [a, b] of [[l, t], [l + w - 12, t], [l, t + d - 12], [l + w - 12, t + d - 12]]) x.fillRect(a, b, 12, 12) }
        if (g.kind === 'outdoor kitchen') { x.fillStyle = '#e4e2da'; x.fillRect(l, t, w, d); x.strokeRect(l, t, w, d); const u = Math.min(w, d) * .6; x.strokeRect(-u * .8, -u / 2, u * 1.6, u); for (const v of [-.4, 0, .4]) { x.beginPath(); x.moveTo(-u * .7, v * u); x.lineTo(u * .7, v * u); x.stroke() } }
        if (g.kind === 'seating') { const u = Math.min(w, d) * .24; x.fillStyle = '#fff'; for (const [a, b, c, e] of [[l, t, w, u], [l, t, u, d], [l + w - u, t, u, d]]) { x.fillRect(a, b, c, e); x.strokeRect(a, b, c, e) } x.strokeRect(-w * .15, -d * .02, w * .3, d * .25) }
        if (g.kind === 'fire table') { x.fillStyle = '#fff'; x.fillRect(l, t, w, d); x.strokeRect(l, t, w, d); circle(0, 0, Math.min(w, d) * .25, '#f3c9a0') }
        if (g.kind === 'pool') { x.fillStyle = '#d5e8f0'; x.fillRect(l, t, w, d); x.lineWidth = 3; x.strokeRect(l, t, w, d); x.lineWidth = 1.5; x.strokeRect(l + 9, t + 9, Math.max(1, w - 18), Math.max(1, d - 18)) }
        if (g.kind === 'pond') { x.beginPath(); x.ellipse(0, 0, w / 2, d / 2, 0, 0, 7); x.fillStyle = '#d5e8f0'; x.fill(); x.lineWidth = 3; x.stroke(); x.beginPath(); x.ellipse(0, 0, w * .4, d * .4, 0, 0, 7); x.lineWidth = 1.2; x.stroke() }
        if (g.kind === 'water feature') { const r = Math.min(w, d) / 2; [1, .66, .33].forEach(q => circle(0, 0, r * q, q === 1 ? '#dfeaf0' : 0)) }
        if (g.kind === 'light') { x.fillStyle = '#e0a100'; for (let i = 0; i < Math.min(g.count, 60); i++) { const q = g.count > 1 ? i / (g.count - 1) : .5; x.beginPath(); x.arc(w > d ? l + 8 + q * (w - 16) : 0, w > d ? 0 : t + 8 + q * (d - 16), 8, 0, 7); x.fill() } }
        if (g.kind === 'tree') { const r = Math.max(26, Math.min(w, d) / 2); circle(0, 0, r, 'rgba(11,142,54,.18)'); x.lineWidth = 1.2; x.beginPath(); for (let i = 0; i < 12; i++) { x.moveTo(0, 0); x.lineTo(Math.cos(i * .5236) * r * .86, Math.sin(i * .5236) * r * .86) } x.stroke() }
        if (g.kind === 'plant') { const n = Math.min(g.count, 60), cols = Math.max(1, Math.min(n, Math.round(Math.sqrt(n * w / d)))), rows = Math.ceil(n / cols), r = Math.max(10, Math.min(w / cols, d / rows, 80) * .46); for (let i = 0; i < n; i++) circle(l + (i % cols + .5) * w / cols, t + (Math.floor(i / cols) + .5) * d / rows, r, 'rgba(11,142,54,.3)') }
      });
      x.restore(); if (g.kind === 'house' || g.kind === 'furniture') marks.push([g, g.label]); else mark(g);
    });
    x.restore();
    // only walls the photo shows are drawn; a side it does not show stays open and says so
    const n = p.corners.length; x.lineCap = 'square'; x.strokeStyle = INK;
    const said = [], size = i => { const [a, b] = p.corners[i], [c, d] = p.corners[(i + 1) % n]; return Math.hypot(c - a, d - b) };
    p.corners.map((q, i) => [q, i]).sort((a, b) => size(b[1]) - size(a[1])).forEach(([[a, b, seen], i]) => { const [c, d] = p.corners[(i + 1) % n], long = Math.hypot(c - a, d - b); if (!seen) { if (long * k > 60) { let t = Math.atan2(d - b, c - a); if (Math.abs(t) > Math.PI / 2 + .01) t += Math.PI; x.save(); x.translate(X((a + c) / 2), Y((b + d) / 2)); x.rotate(t); x.fillStyle = '#fff'; x.fillRect(-84, -19, 168, 38); x.say('Not known', 0, 9, 26, 600, GREY, 'center'); x.restore() } return }
      x.lineWidth = 11; x.beginPath(); x.moveTo(X(a), Y(b)); x.lineTo(X(c), Y(d)); x.stroke();
      if (seen && long * k > 90) { let nx = (d - b) / long, ny = (a - c) / long; const m = [(a + c) / 2 + nx * .05, (b + d) / 2 + ny * .05]; if (within(m)) { nx = -nx; ny = -ny } const lx = X((a + c) / 2) + nx * 34, ly = Y((b + d) / 2) + ny * 34; if (said.some(([u, v]) => Math.hypot(u - lx, v - ly) < 120)) return; said.push([lx, ly]); let turn = Math.atan2(d - b, c - a); if (Math.abs(turn) > Math.PI / 2 + .01) turn += Math.PI; x.save(); x.translate(X((a + c) / 2) + nx * 34, Y((b + d) / 2) + ny * 34); x.rotate(turn); x.fillStyle = '#fff'; x.fillRect(-74, -16, 148, 32); x.say(`about ${long.toFixed(1)} m`, 0, 8, 24, 600, INK, 'center'); x.restore() } });
    x.lineCap = 'butt';
    // a door that opens into the room is drawn open, with the way it swings
    p.shapes.filter(g => g.swing).forEach(g => { const [h, ...arc] = g.swing, [a, b] = arc[arc.length - 1]; x.strokeStyle = INK; x.lineWidth = 4; x.beginPath(); x.moveTo(X(h[0]), Y(h[1])); x.lineTo(X(a), Y(b)); x.stroke(); x.lineWidth = 1.6; x.beginPath(); arc.forEach(([c, d], i) => i ? x.lineTo(X(c), Y(d)) : x.moveTo(X(c), Y(d))); x.stroke() });
    p.shapes.filter(g => onWall.includes(g.kind)).forEach(g => {
      at(g, (w, d, l) => {
        if (g.kind === 'window') { x.fillStyle = '#fff'; x.fillRect(l, -8, w, 16); x.strokeRect(l, -8, w, 16); x.beginPath(); x.moveTo(l, 0); x.lineTo(l + w, 0); x.stroke() }
        if (g.kind === 'door') { x.fillStyle = '#fff'; x.fillRect(l, -8, w, 16); x.lineWidth = 3; x.beginPath(); x.moveTo(l, -8); x.lineTo(l, 8); x.moveTo(l + w, -8); x.lineTo(l + w, 8); x.stroke() }
        if (g.kind === 'leafy wall') { x.fillStyle = GREEN; x.fillRect(l, -10, w, 20) }
        if (g.kind === 'wood cladding') { x.fillStyle = '#c39a68'; x.fillRect(l, -9, w, 18); x.lineWidth = 1; x.strokeStyle = '#0006'; x.beginPath(); for (let i = l; i <= l + w; i += 7) { x.moveTo(i, -9); x.lineTo(i, 9) } x.stroke() }
        if (g.kind === 'shelf') { const h = Math.max(12, .26 * k); x.fillStyle = '#e6d3b8'; x.fillRect(l, -h / 2, w, h); x.strokeRect(l, -h / 2, w, h) }
      }); if (onWall.indexOf(g.kind) > 1) mark(g);
    });
    function within([a, b]) { let on = false; p.corners.forEach(([c, d], i) => { const [e, f] = p.corners[(i + 1) % n]; if ((d > b) !== (f > b) && a < (e - c) * (b - d) / (f - d) + c) on = !on }); return on }
    function mark(g) { let i = key.findIndex(q => q[0] === g.label); if (i < 0) i = key.push([g.label, 0, g.kind]) - 1; key[i][1] += g.count; marks.push([g, i + 1]) }
    // names first, then the numbers around them, so that nothing is printed over a name or outside the walls
    const placed = [], names = []; marks.sort((a, b) => (typeof b[1] === 'string') - (typeof a[1] === 'string')).forEach(([g, t]) => {
      const m = middle(g); if (!m) return; const mx = X(m[0]), my = Y(m[1]);
      if (typeof t === 'string') {
        const wide = t.length * 12; if (Math.max(g.w, g.d) * k <= wide) return; const free = [0, 34, -34, 68, -68].find(s => !names.some(([a, b, w]) => Math.abs(a - mx) < (w + wide) / 2 && Math.abs(b - my - s) < 30)); if (free === undefined) return;
        names.push([mx, my + free, wide]); x.fillStyle = '#ffffffd9'; x.fillRect(mx - wide / 2 - 4, my + free - 16, wide + 8, 32); x.say(t, mx, my + free + 8, 22, 600, INK, 'center'); return;
      }
      const taken = (a, b) => placed.some(q => Math.hypot(q[0] - a, q[1] - b) < 44) || names.some(([c, d, w]) => Math.abs(c - a) < w / 2 + 24 && Math.abs(d - b) < 38); let cx = mx, cy = my;
      for (let i = 0; i < 48 && taken(cx, cy); i++) { const far = 46 + (i / 12 | 0) * 24; cx = mx + Math.cos(i * .524) * far; cy = my + Math.sin(i * .524) * far }
      placed.push([cx, cy]); x.strokeStyle = '#fff'; x.lineWidth = 3; circle(cx, cy, 21, INK); x.say(t, cx, cy + 8, 23, 800, '#fff', 'center');
    });
    x.say('The photo was taken from this side', X(p.width / 2), Math.min(H - 130, Y(p.depth) + 80), 24, 400, GREY, 'center');
    let y = 330; const lx = M + 1580, lw = W - M - lx, stepY = Math.min(58, (H - 760) / Math.max(1, key.length));
    key.forEach(([t, c, kind], i) => { x.strokeStyle = INK; x.lineWidth = 2; circle(lx + 20, y - 8, 18, INK); x.say(i + 1, lx + 20, y, 21, 800, '#fff', 'center'); const area = ['lawn', 'paving', 'bed', 'leafy wall', 'wood cladding', 'keep clear', 'pool', 'pond'].includes(kind); x.wrap(area ? t : `${c} × ${t}`, lx + 56, y, 26, lw - 56, INK, 600); y += stepY });
    x.wrap('Only walls the photo shows are drawn. Sides marked not known are outside the photo. Sizes and positions are approximate. They come from one photo and must be checked on site before any work starts. Quantities are in the item list.', lx, H - 310, 24, lw, GREY);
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
