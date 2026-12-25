// Builds one picture up in 3D: photo, pencil drawing, white model, finished garden you can look around.
// Two layers are drawn, the garden as it was and the garden as it becomes, each with its own depth.
window.Space3D = function (canvas, still) {
  const opt = { antialias: true, alpha: false }, gl2 = canvas.getContext('webgl2', opt), gl = gl2 || canvas.getContext('webgl', opt); if (!gl) return null;
  const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), sm = (a, b, x) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t) };
  const FAR = .34, MID = 1 / (.36 * (1 - FAR) + FAR), TAN = .6, PIV = MID * .86;
  const vs = `attribute vec4 p;uniform vec4 V;uniform vec4 M;varying vec2 u;varying float vd,cut;
  void main(){u=p.xy;float d=p.z;vd=d;cut=p.w;float Z=1./(d*${(1 - FAR).toFixed(3)}+${FAR.toFixed(3)});Z=mix(${MID.toFixed(3)},Z,V.x);
   vec3 q=vec3((p.x-.5)*2.*${TAN}*M.x*Z,(.5-p.y)*2.*${TAN}*Z,Z-${PIV.toFixed(3)});
   float b=V.z,a=V.y;q=vec3(cos(b)*q.x-sin(b)*q.z,q.y,sin(b)*q.x+cos(b)*q.z);q=vec3(q.x,cos(a)*q.y+sin(a)*q.z,-sin(a)*q.y+cos(a)*q.z);
   q.z+=${PIV.toFixed(3)}+V.w;gl_Position=vec4(q.x*M.z/(${TAN}*M.y),q.y*M.z/${TAN}+M.w*q.z,(q.z-3.)*.22*q.z,q.z);}`;
  const fs = `precision highp float;uniform sampler2D A,E,D;uniform vec4 K;uniform vec3 Q;uniform vec2 px;uniform float R;varying vec2 u;varying float vd,cut;
  float L(vec2 c){return dot(texture2D(A,c).rgb,vec3(.3,.59,.11));}
  float pen(vec2 c){vec2 x=vec2(px.x,0.),y=vec2(0.,px.y);float m=L(c),tl=L(c-x-y),tr=L(c+x-y),bl=L(c-x+y),br=L(c+x+y),l=L(c-x),r=L(c+x),t=L(c-y),b=L(c+y);
   float g=length(vec2(tr+2.*r+br-tl-2.*l-bl,bl+2.*b+br-tl-2.*t-tr))*.25;float n=(tl+tr+bl+br+l+r+t+b)*.125;
   return clamp(1.-smoothstep(.04,.30,g)*.78-(1.-smoothstep(.05,.55,n))*.30,0.,1.);}
  void main(){vec2 o=vec2(1./190.,1./254.);float a=texture2D(D,u+vec2(o.x,0.)).r,b=texture2D(D,u-vec2(o.x,0.)).r,c=texture2D(D,u+vec2(0.,o.y)).r,e=texture2D(D,u-vec2(0.,o.y)).r;
   float here=texture2D(D,u).r;if(R>.02){if(cut>.001&&here<cut)discard;if(cut<-.001&&here>=-cut)discard;}
   float air=1.-smoothstep(.012,.04,vd);if(air*K.w>.5)discard;
   float k=pen(u),li=clamp(.93+dot(vec2(a-b,c-e),vec2(1.5,.9)),.62,1.04);
   vec3 paper=vec3(.98,.98,.972),sk=paper*mix(vec3(k),vec3(1.),air),clay=paper*li*mix(.66,1.02,smoothstep(0.,.62,L(u)))*mix(1.,k,.34);
   vec3 real=mix(texture2D(A,u).rgb,texture2D(E,u).rgb,Q.y);
   float r=smoothstep(0.,1.,clamp(K.z*2.2-distance(u,vec2(.5,.9)),0.,1.));
   vec3 col=mix(mix(mix(real,sk,K.x),clay,K.y),real,r);gl_FragColor=vec4(col,Q.z);}`;
  const bvs = `attribute vec4 p;varying vec2 u;void main(){u=p.xy;gl_Position=vec4(p.x*2.-1.,1.-p.y*2.,.999,1.);}`;
  const bfs = `precision highp float;uniform sampler2D A,E;uniform vec3 G;varying vec2 u;void main(){vec3 s=mix(texture2D(A,u).rgb,texture2D(E,u).rgb,G.y);gl_FragColor=vec4(mix(vec3(.741,.796,.729),s,G.x),1.);}`;
  const prog = (a, b) => { const P = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, a], [gl.FRAGMENT_SHADER, b]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) { console.error(gl.getShaderInfoLog(h)); return null } gl.attachShader(P, h) } gl.bindAttribLocation(P, 0, 'p'); gl.linkProgram(P); return P };
  const P = prog(vs, fs), S = prog(bvs, bfs); if (!P || !S) return null; const U = n => gl.getUniformLocation(P, n), u = {}; ['V', 'M', 'K', 'Q', 'px', 'A', 'E', 'D', 'R'].forEach(n => u[n] = U(n)); const s = {}; ['A', 'E', 'G'].forEach(n => s[n] = gl.getUniformLocation(S, n));
  const X = 190, Y = 254, qb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, qb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 0, 1, 1, 0, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0);
  // Where something near meets something far, the square is drawn twice, once at each depth, and cut along the edge. Nothing stretches between them.
  const mesh = m => {
    const c = document.createElement('canvas'), W = c.width = X * 2 + 1, H = c.height = Y * 2 + 1, x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingEnabled = false; x.drawImage(m.src, 0, 0, W, H); const px = x.getImageData(0, 0, W, H).data;
    const z = new Float32Array((X + 1) * (Y + 1)), v = new Float32Array(z.length * 4), ix = [], ex = []; for (let y = 0, k = 0; y <= Y; y++) for (let q = 0; q <= X; q++, k++) { z[k] = px[(y * 2 * W + q * 2) * 4] / 255; v.set([q / X, y / Y, z[k], 0], k * 4) }
    for (let y = 0; y < Y; y++) for (let q = 0; q < X; q++) {
      const a = y * (X + 1) + q, k = [a, a + X + 1, a + 1, a + X + 2], d = k.map(n => z[n]), hi = Math.max(...d), lo = Math.min(...d);
      if (hi - lo < .045) { ix.push(k[0], k[1], k[2], k[2], k[1], k[3]); continue }
      const mid = (hi + lo) / 2; for (const side of [1, -1]) { const mine = d.filter(n => side > 0 ? n >= mid : n < mid), mean = mine.reduce((s, n) => s + n, 0) / mine.length, e = d.map(n => side < 0 && lo < .04 ? 0 : side > 0 ? Math.max(n >= mid ? n : mean, hi - .05) : Math.min(n < mid ? n : mean, lo + .05)); for (const n of [0, 1, 2, 2, 1, 3]) ex.push(v[k[n] * 4], v[k[n] * 4 + 1], e[n], side * mid) }
    }
    m.v ||= gl.createBuffer(); m.i ||= gl.createBuffer(); m.e ||= gl.createBuffer(); m.n = ix.length; m.k = ex.length / 4;
    gl.bindBuffer(gl.ARRAY_BUFFER, m.v); gl.bufferData(gl.ARRAY_BUFFER, v, gl.STATIC_DRAW); gl.bindBuffer(gl.ARRAY_BUFFER, m.e); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(ex), gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.i); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix), gl.STATIC_DRAW); m.src = null; return m;
  }, was = {}, will = {};
  // What stands behind each near thing is filled in from the nearest scenery beyond it, so no gap opens when the view turns.
  const behind = (depth, pics, to) => {
    const W = X + 1, H = Y + 1, n = W * H, R = 26, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d', { willReadFrequently: true });
    const read = (src, i) => { x.imageSmoothingEnabled = i !== true; x.drawImage(src, 0, 0, W, H); return x.getImageData(0, 0, W, H) }, dd = read(depth, true), z = new Float32Array(n); for (let k = 0; k < n; k++) { z[k] = dd.data[k * 4] / 255; if (z[k] < .06) z[k] = 0 }
    const low = (a, step, len, at) => { const o = new Float32Array(n); for (let k = 0; k < n; k++) { let m = 1; const p = at(k); for (let i = Math.max(-R, -p); i <= Math.min(R, len - 1 - p); i++) m = Math.min(m, a[k + i * step]); o[k] = m } return o }, least = low(low(z, 1, W, k => k % W), W, H, k => k / W | 0);
    const from = pics.map(read), into = from.map(i => new ImageData(new Uint8ClampedArray(i.data), W, H)), fill = new Uint8Array(n), zo = z.slice(), STEP = .045;
    for (let y = 0; y < H; y++) for (let q = 0; q < W; q++) {
      const k = y * W + q, own = z[k] - STEP; if (own <= 0 || least[k] >= own) continue; let best = 1e9, bz = 0;
      for (let j = -R; j <= R; j++) { const yy = y + j; if (yy < 0 || yy >= H) continue; for (let i = -R; i <= R; i++) { const qq = q + i, e = i * i + j * j; if (qq < 0 || qq >= W || e >= best) continue; const v = z[yy * W + qq]; if (v < own) { best = e; bz = v } } }
      if (best > R * R) continue; fill[k] = 1; zo[k] = bz; const sum = from.map(() => [0, 0, 0]); let ws = 0;
      const reach = Math.min(R, Math.ceil(Math.sqrt(best)) + 5); for (let j = -reach; j <= reach; j++) { const yy = y + j; if (yy < 0 || yy >= H) continue; for (let i = -reach; i <= reach; i++) { const qq = q + i; if (qq < 0 || qq >= W) continue; const m = yy * W + qq; if (Math.abs(z[m] - bz) > .03 || z[m] >= own) continue; const w = 1 / (1 + i * i + j * j) ** 2; ws += w; from.forEach((f, g) => { for (let h = 0; h < 3; h++) sum[g][h] += f.data[m * 4 + h] * w }) } }
      into.forEach((f, g) => { for (let h = 0; h < 3; h++) f.data[k * 4 + h] = sum[g][h] / ws });
    }
    // even out the filled depth so the hidden scenery stays one calm surface
    for (let pass = 0; pass < 12; pass++) for (let i = 0; i < n; i++) { const k = pass % 2 ? n - 1 - i : i; if (!fill[k] || zo[k] < .06) continue; let a = zo[k], c = 1; for (const o of [k % W ? -1 : 0, k % W < W - 1 ? 1 : 0, k >= W ? -W : 0, k + W < n ? W : 0]) if (o && zo[k + o] >= .06 && (fill[k + o] || Math.abs(zo[k + o] - zo[k]) < .045)) { a += zo[k + o]; c++ } zo[k] = a / c }
    const wide = fill.slice(); for (let k = 0; k < n; k++) if (fill[k]) for (const o of [-1, 1, -W, W]) if (k + o >= 0 && k + o < n) wide[k + o] = 1;
    for (let k = 0; k < n; k++) { const v = Math.max(0, zo[k] - (zo[k] > .05 ? .006 : 0)) * 255; zo[k] = v / 255; dd.data[k * 4] = dd.data[k * 4 + 1] = dd.data[k * 4 + 2] = v }
    const v = new Float32Array(n * 4), ix = []; for (let k = 0; k < n; k++) v.set([(k % W) / X, (k / W | 0) / Y, zo[k], 0], k * 4);
    for (let y = 0; y < Y; y++) for (let q = 0; q < X; q++) { const a = y * W + q, k = [a, a + W, a + 1, a + W + 1], d = k.map(i => zo[i]); if (k.every(i => wide[i]) && Math.min(...d) > .05 && Math.max(...d) - Math.min(...d) < .3) ix.push(k[0], k[1], k[2], k[2], k[1], k[3]) }
    to.v ||= gl.createBuffer(); to.i ||= gl.createBuffer(); to.n = ix.length; to.k = 0; gl.bindBuffer(gl.ARRAY_BUFFER, to.v); gl.bufferData(gl.ARRAY_BUFFER, v, gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, to.i); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix), gl.STATIC_DRAW);
    return [dd, ...into];
  }, wasB = {}, willB = {};
  const T = {}, names = ['after', 'evening', 'depth', 'before', 'beforeDepth', 'sky', 'skyNight', 'afterB', 'eveningB', 'depthB', 'beforeB', 'beforeDepthB'];
  names.forEach((n, k) => { T[n] = k; gl.activeTexture(gl.TEXTURE0 + k); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); const m = gl2 && !/epth|B$/.test(n);[[gl.TEXTURE_MIN_FILTER, m ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(a => gl.texParameteri(gl.TEXTURE_2D, ...a)) });
  const load = (n, src) => { gl.activeTexture(gl.TEXTURE0 + T[n]); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, src); if (gl2 && !/epth|B$/.test(n)) gl.generateMipmap(gl.TEXTURE_2D) };
  // the sky on its own, row by row, for the space behind the garden
  const skyOf = (img, depth) => {
    const c = document.createElement('canvas'), W = c.width = 48, H = c.height = 64, x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(depth, 0, 0, W, H); const d = x.getImageData(0, 0, W, H).data; x.drawImage(img, 0, 0, W, H); const o = x.getImageData(0, 0, W, H), a = o.data, n = W * H, v = new Float32Array(n * 3), known = new Uint8Array(n); let any = 0;
    for (let k = 0; k < n; k++) { let m = 0; for (let y = -1; y < 2; y++) for (let q = -1; q < 2; q++) m = Math.max(m, d[(cl((k / W | 0) + y, 0, H - 1) * W + cl(k % W + q, 0, W - 1)) * 4]); known[k] = m < 3 ? 1 : 0; any += known[k]; for (let j = 0; j < 3; j++) v[k * 3 + j] = known[k] ? a[k * 4 + j] : -1 }
    if (any > 20) for (let pass = 0; pass < 160; pass++) for (let i = 0; i < n; i++) { const k = pass % 2 ? n - 1 - i : i; if (known[k]) continue; const near = [k % W ? k - 1 : -1, k % W < W - 1 ? k + 1 : -1, k - W, k + W < n ? k + W : -1].filter(q => q >= 0 && v[q * 3] >= 0); if (near.length) for (let j = 0; j < 3; j++) v[k * 3 + j] = near.reduce((s, q) => s + v[q * 3 + j], 0) / near.length }
    for (let k = 0; k < n; k++) for (let j = 0; j < 3; j++) a[k * 4 + j] = any > 20 ? v[k * 3 + j] : [205, 215, 222][j]; x.putImageData(o, 0, 0); return c;
  };
  const END = 9; let asp = .75, t0 = 0, t = END, on = false, raf = 0, yaw = 0, pit = 0, ty = 0, tp = 0, bf = 0, tb = 0, ev = 0, te = 0, held = 0, done = null, seen = true, px = null;
  function draw(now) {
    raf = 0; if (!on) return; if (t < END) t = Math.min(END, (now - t0) / 1000);
    const w = canvas.clientWidth, h = canvas.clientHeight, dpr = Math.min(devicePixelRatio || 1, 2), W = Math.round(w * dpr), H = Math.round(h * dpr); if (!W) return; if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H }
    const home = sm(6.6, 8.8, t), out = sm(1.5, 3.4, t) * (1 - home), rise = sm(1.5, 3.4, t), idle = still || t < END || held ? 0 : Math.sin((now - t0 - END * 1000) / 2100) * .05;
    yaw += (ty - yaw) * .1; pit += (tp - pit) * .1; bf += (tb - bf) * .14; ev += (te - ev) * .07;
    const a = .25 * out + pit, b = (.27 - .54 * sm(2.6, 6.8, t)) * out + yaw + idle, va = w / h, zoom = Math.max(1, va / asp) * (1 + .13 * home);
    const pen = sm(.1, 1, t), clay = sm(2, 3.4, t), real = sm(4.4, 6.6, t), sky = sm(6.4, 8.2, t);
    gl.viewport(0, 0, W, H); gl.clear(gl.DEPTH_BUFFER_BIT); gl.disable(gl.DEPTH_TEST);
    gl.useProgram(S); gl.bindBuffer(gl.ARRAY_BUFFER, qb); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.uniform1i(s.A, T.sky); gl.uniform1i(s.E, T.skyNight); gl.uniform3f(s.G, sky, ev, 0); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.enable(gl.DEPTH_TEST); gl.useProgram(P);
    gl.uniform4f(u.V, rise, a, b, .55 * out); gl.uniform4f(u.M, asp, va, zoom, -.02 * out); gl.uniform4f(u.K, pen, clay, real, t > 1.5 ? 1 : 0); gl.uniform2f(u.px, 1.1 / 900, 1.1 / 1200); gl.uniform1f(u.R, rise);
    const layer = (m, A, E, D, show) => { gl.uniform1i(u.A, T[A]); gl.uniform1i(u.E, T[E]); gl.uniform1i(u.D, T[D]); gl.uniform3f(u.Q, 0, ev, show); gl.bindBuffer(gl.ARRAY_BUFFER, m.v); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.i); gl.drawElements(gl.TRIANGLES, m.n, gl.UNSIGNED_SHORT, 0); if (!m.k) return; gl.bindBuffer(gl.ARRAY_BUFFER, m.e); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0); gl.drawArrays(gl.TRIANGLES, 0, m.k) };
    const grow = sm(1.0, 2.1, t) * (1 - bf);
    if (grow < .997) { if (rise > .02) layer(wasB, 'beforeB', 'beforeB', 'beforeDepthB', 1); layer(was, 'before', 'before', 'beforeDepth', 1); gl.clear(gl.DEPTH_BUFFER_BIT) } gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE); if (grow > .003 && rise > .02) layer(willB, 'afterB', 'eveningB', 'depthB', grow); if (grow > .003) layer(will, 'after', 'evening', 'depth', grow); gl.disable(gl.BLEND);
    if (t >= END && done) { const d = done; done = null; d() }
    if (!still || t < END || Math.abs(ty - yaw) + Math.abs(tb - bf) + Math.abs(te - ev) + Math.abs(tp - pit) > .002) next();
  }
  const next = () => { if (!raf && on && seen) raf = requestAnimationFrame(draw) };
  new IntersectionObserver(e => { seen = e[0].isIntersecting; next() }).observe(canvas);
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); on = false; canvas.dispatchEvent(new Event('lost')) });
  canvas.addEventListener('pointerdown', e => { if (t < END) return; px = [e.clientX, e.clientY, ty, tp]; held = 1 });
  addEventListener('pointermove', e => { if (!px) return; ty = cl(px[2] - (e.clientX - px[0]) / canvas.clientWidth * .6, -.18, .18); tp = cl(px[3] + (e.clientY - px[1]) / canvas.clientHeight * .3, -.03, .09); next() });
  ['pointerup', 'pointercancel'].forEach(n => addEventListener(n, () => { if (!px) return; px = null; held = 0; t0 = performance.now() - END * 1000; next() }));
  const api = {
    set(o) { asp = o.after.width / o.after.height; load('after', o.after); load('evening', o.evening || o.after); load('depth', o.depth); load('before', o.before); load('beforeDepth', o.beforeDepth); was.src = o.beforeDepth; mesh(was); will.src = o.depth; mesh(will); { const e = o.evening || o.after, [d, a, n] = behind(o.depth, [o.after, e], willB), [d2, b] = behind(o.beforeDepth, [o.before], wasB); load('depthB', d); load('afterB', a); load('eveningB', n); load('beforeDepthB', d2); load('beforeB', b) } load('sky', skyOf(o.after, o.depth)); load('skyNight', skyOf(o.evening || o.after, o.depth)); on = true },
    play() { t = still ? END : 0; t0 = performance.now(); if (still) t0 -= END * 1000; ty = tp = tb = te = yaw = pit = bf = ev = 0; next(); return new Promise(r => { done = r }) },
    look(x) { ty = cl(ty + x, -.18, .18); next() }, before(v) { tb = v ? 1 : 0; next() }, 
    // the same view at another hour or age: from the picture on screen it fades into o.evening
    show(o) { api.set(o); t = END; tb = bf = ev = 0; te = 1; if (still) ev = 1; next() }, stop() { on = false },
    at(x) { t = x; t0 = performance.now() - x * 1000; next() }
  };
  return api;
};
