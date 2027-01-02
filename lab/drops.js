/* ================= DROP (7 Dec 2026, his ask: "you cant drop anything in your backpack either. add a drop and a Destroy feature to free up inventory space") =================
   The Inventory's slot card (inv.js) has DROP and DESTROY with an amount. This file does the rest:
     DROP     window.dropDo({k, n} | {k: 'fish', f, n} | {k: 'fish', i, f}): the server takes it out of the backpack and keeps it on the ground where you
              stand, just in front of you (functions/inv.js invDrop: wallet.drop[id] = {k, n, f, wd, loc, x, y, t}). It is thrown out of your hands,
              lands with a little bounce and lies there with a shadow. Only YOU see your drops (they are on your own wallet), only in the world
              and the place you dropped them.
     PICK UP  walk away from it, then walk back over it: op invPick puts back as much as fits (the normal slot rules; a full backpack says
              "Backpack full" and it stays). It hops up to you with a "+N" over your head, like the logs in the South.
     10 MIN   a drop lasts 10 minutes (the server clears it after that); the last 30 seconds it blinks.
     DESTROY  window.destroyDo(same): gone for good (op invDestroy).
   Coins and crystals never drop: they have no slot.
   THE LAB (this computer, ?lab): the same thing against the lab's own copy (inv.js invLabSet), kept in localStorage m2lab_drops; Sea menu "Drops: clear". */
/* ANY LITTLE PICTURE AS A THING IN THE 3D WORLD (24 Dec 2026): ICON3(picture, a name for it, {sx, sy, w, h: which part of the picture, fat: how round (0 = a flat piece three cubes thick), mid: 1 = turns round its middle,
   glow: a colour '#rrggbb' that shines, thick, plain: 1 = keep the picture's own dark edge as thick as the rest}) gives the name of a model to hand to P3.prop, or null (no 3D, or the picture is not in yet).
   Every pixel is a cube. The dark edge of the picture stays thin and in the middle, what is inside stands out in front and behind it. Ask again for every picture: a new place has to be told again. */
window.ICON3 = (() => { const M = new Map();
  function read(im, o) { const w = o.w || im.width, h = o.h || im.height; if (!w || !h || im.complete === false) return null; const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', {willReadFrequently: true}); x.drawImage(im, o.sx || 0, o.sy || 0, w, h, 0, 0, w, h); const p = x.getImageData(0, 0, w, h).data, on = (i, j) => i >= 0 && j >= 0 && i < w && j < h && p[(j * w + i) * 4 + 3] > 110;
    let x0 = w, y0 = h, x1 = -1, y1 = -1; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (on(i, j)) { x0 = Math.min(x0, i); x1 = Math.max(x1, i); y0 = Math.min(y0, j); y1 = Math.max(y1, j); } if (x1 < 0) return null;
    const W = x1 - x0 + 1, H = y1 - y0 + 1, D = new Float32Array(W * H), P = []; let top = 0;
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { if (!on(i + x0, j + y0)) { P.push(null); continue; } let d = 99; for (let b = -9; b <= 9; b++) for (let a = -9; a <= 9; a++) if ((a || b) && !on(i + x0 + a, j + y0 + b)) d = Math.min(d, Math.hypot(a, b)); D[j * W + i] = d; top = Math.max(top, d); const k = ((j + y0) * w + i + x0) * 4; P.push([p[k], p[k + 1], p[k + 2]]); }
    /* few colours: near ones become one, there is one row of them for the whole world */
    const L = []; for (const c of P) if (c) { let b = null, bd = 34; for (const q of L) { const e = Math.abs(q[0] - c[0]) + Math.abs(q[1] - c[1]) + Math.abs(q[2] - c[2]); if (e < bd) { bd = e; b = q; } } if (!b) L.push(b = c.slice()); c.q = b; }
    return {W, H, D, P, top}; }
  return (im, key, o = {}) => { const R = window.W3D && W3D.on && W3D.now(), fx = R && R.H && R.H.fx; if (!fx || !im || !fx.def) return null; const n = 'ic/' + key; if (fx.has(n)) return n;
    let q = M.get(key); if (!q) { try { q = read(im, o); } catch (e) { q = null; } if (!q) return null; M.set(key, q); }
    const fat = Math.min(o.fat || 0, Math.max(1, q.top)), T = o.thick || 1, half = fat ? Math.ceil(fat) : T, dp = half * 2 + 1, gl = o.glow && [1, 3, 5].map(i => parseInt(o.glow.substr(i, 2), 16));
    P3.model(n, q.W, q.H, dp, (put, C) => { const ROW = fx.ROW || [], own = new Map(), col = (c, k, f) => { let r = c[0] * k, g = c[1] * k, b = c[2] * k; const key_ = (r | 0) * 65536 + (g | 0) * 256 + (b | 0) + f * 16777216; let v = own.get(key_); if (v) return v; let bd = f ? 0 : 22, at = null; if (!f) for (const e of ROW) if (e && !e[3]) { const d = Math.abs(e[0] - r) + Math.abs(e[1] - g) + Math.abs(e[2] - b); if (d < bd) { bd = d; at = e; } } if (at) [r, g, b] = at; v = C((r | 0) * 65536 + (g | 0) * 256 + (b | 0), f); own.set(key_, v); return v; };
      for (let j = 0; j < q.H; j++) for (let i = 0; i < q.W; i++) { const c = q.P[j * q.W + i]; if (!c) continue; const d = q.D[j * q.W + i], u = c.q, dark = u[0] + u[1] + u[2] < 190, edge = d < 1.5, sh = gl && Math.abs(u[0] - gl[0]) + Math.abs(u[1] - gl[1]) + Math.abs(u[2] - gl[2]) < 70 ? 7 : 0;
        let r = fat ? Math.round(fat * Math.sqrt(Math.max(0, 1 - Math.pow(1 - Math.min(1, (d - .6) / Math.max(1.5, q.top - .6)), 2)))) : edge && dark && !o.plain ? Math.max(0, T - 1) : T; if (fat && dark && edge) r = 0; r = Math.min(half, r);
        for (let z = -r; z <= r; z++) put(i, q.H - 1 - j, half + z, col(u, edge && Math.abs(z) < r ? .78 : 1, sh)); } }, o.mid ? {pv: 'mid'} : undefined);
    return n; }; })();
/* WHAT PEOPLE PUT IN AND ROUND THEIR CABINS, AS REAL THINGS (24 Dec 2026). decor.js hands over its list of pictures; whatever is a thing in the 3D world is told to it here and taken out of the list. Models: island/prdaily.js (d_...).
   D: how deep and how wide it is (its front edge stands where the picture's foot was). A prop somebody drew stands there as a piece of its own pixels, three cubes thick. A pond is one piece of water, whatever its shape */
window.decor3 = (() => { const D = {sprout: [10, 10], potplant: [12, 14], bush: [24, 28], widebush: [24, 40], pine: [24, 24], tallpine: [34, 40], sign: [8, 32], wanted: [8, 32], neon: [10, 30], lamptable: [14, 14], floorlamp: [12, 12], streetlamp: [12, 12], mailbox: [12, 12], firebarrel: [13, 13], fountain: [44, 44], statue: [26, 28], car: [34, 74], poker: [30, 42], robot: [10, 12], arcade: [16, 24], safe: [14, 28], teleporter: [30, 30], hologram: [26, 26], chest: [14, 28], goldchest: [15, 20], flowers: [14, 16], bench: [13, 32], rug: [50, 56], campfire: [26, 30], snowman: [18, 20]},
    LAMP = {lamptable: [22, 40, 0, 6], floorlamp: [36, 48, 0, 6], streetlamp: [38, 50, 0, 0], firebarrel: [22, 44, 0, 0], campfire: [12, 58, 0, 0], neon: [30, 36, 3, 6], arcade: [26, 26, 3, 12], teleporter: [18, 34, 1, 0], hologram: [24, 36, 1, 0]}, PARTS = new Map(), PNAME = new Map();
  /* squares of pond that touch are one pond: one model of it, four pictures of its ripples (the colours and the drift of decor.js's pondTile) */
  function ponds(L) { const S = new Map(L.map(p => [(p[1] - 8) / 16 + ',' + p[2] / 16, p])), out = []; for (const [k, p] of S) { S.delete(k); const Q = [p]; for (let i = 0; i < Q.length; i++) for (const [a, b] of [[16, 0], [-16, 0], [0, 16], [0, -16]]) { const n = (Q[i][1] + a - 8) / 16 + ',' + (Q[i][2] + b) / 16, r = S.get(n); if (r) { S.delete(n); Q.push(r); } } out.push(Q); } return out; }
  function pond(Q, t) { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const p of Q) { x0 = Math.min(x0, p[1] - 8); x1 = Math.max(x1, p[1] + 8); y0 = Math.min(y0, p[2] - 16); y1 = Math.max(y1, p[2]); } const w = (x1 - x0) / 16, h = (y1 - y0) / 16, m = new Uint8Array(w * h); for (const p of Q) m[(p[1] - 8 - x0) / 16 + (p[2] - 16 - y0) / 16 * w] = 1;
    const sig = w + 'x' + m.join(''), f = Math.floor(t / 420) % 4; let id = PNAME.get(sig); if (!id) PNAME.set(sig, id = 'pond' + PNAME.size); const n = id + '_' + f, wet = (x, z) => x >= 0 && z >= 0 && x < w * 16 && z < h * 16 && m[(x >> 4) + (z >> 4) * w];
    P3.model(n, w * 16, 3, h * 16, (put, C) => { const W = [0x4f9ed9, 0x8fd0f5, 0x3f8ccb, 0xe4f6ff, 0x2f6fb0].map(c => C(c)), B = [0x6b4a36, 0x8a6446, 0x4c3428].map(c => C(c)), G = [0x5a9a48, 0x78b858].map(c => C(c)), md = (a, b) => ((a % b) + b) % b;
      for (let z = 0; z < h * 16; z++) for (let x = 0; x < w * 16; x++) { if (!wet(x, z)) continue; let e = 9; for (let b = -4; b <= 4; b++) for (let a = -4; a <= 4; a++) if ((a || b) && !wet(x + a, z + b)) e = Math.min(e, Math.hypot(a, b)); let q = 9; if (e < 4) { for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) if (!wet(x + a * 3, z) && !wet(x, z + b * 3)) q = Math.min(q, 1); } if (q < 2 && e < 2.2) continue;
        const v = md(x * 7 + z * 13 + (x >> 2) * 5, 9); if (e < 2.3 || q < 2) { put(x, 0, z, B[2]); put(x, 1, z, v > 6 ? B[1] : B[0]); if (e < 1.5) put(x, 2, z, v > 5 ? G[1] : v > 1 ? G[0] : B[1]); continue; }
        const r = md(z, 6), row = Math.floor(z / 6), lite = r === 1, off = md(row * 41 + (lite ? 0 : 17), 31) + (lite ? 1 : -1) * f * (lite ? 23 : 31) / 4, u = md(x - Math.floor(off), lite ? 23 : 31); put(x, 0, z, !wet(x, z - 4) || !wet(x, z - 3) ? W[4] : (lite || r === 4) && u < (lite ? 6 : 8) ? W[lite ? 1 : 2] : lite && row % 3 === 0 && u === 13 ? W[3] : W[0]); } });
    P3.prop(n, (x0 + x1) / 2, (y0 + y1) / 2, 0, {ns: 1, key: 'pd' + x0 + ',' + y0}); }
  /* a thing on the wall of a cabin (w3rooms.js): X its middle, up how high its foot is, z the wall */
  /* somebody's photo (photo.js): a frame three cubes deep with the picture set back in it, a canvas whose picture goes round its edges, or a poster with pins */
  const photo = id => { const R = W3D.now(), fx = R.H.fx, n = 'ph' + id, im = IMG['decor/' + id]; if (fx.has(n)) return n; if (!im) return null; const w = im.width, h = im.height, p = im.getContext('2d').getImageData(0, 0, w, h).data, k = id.slice(-3);
    P3.model(n, w, h, 3, (put, C) => { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = ((h - 1 - y) * w + x) * 4, c = C(p[i] << 16 | p[i + 1] << 8 | p[i + 2]), d = PHOTO.deep(k, w, h, x, h - 1 - y); for (let z = 0; z < d; z++) put(x, y, z, c); } }, {own: 1}); return n; };
  const wall = (o, X, up, z) => { const p = o.p3; if (!p || !window.P3 || !P3.on()) return false; if (p[0][0] === '#') { const n = photo(p[0]); if (!n || !W3D.now().H.fx.has(n)) return false; const lf = p[3] === 1, m = W3D.now().P.from(lf ? X + 1.5 : X, lf ? z : z + 1.5), g = p[4]; return P3.prop(n, m[0], m[1], up, {abs: 1, a: lf ? Math.PI / 2 : 0, key: g ? 'ghost' : 'dw' + p[1] + ',' + p[2] + (lf ? 'L' : ''), tint: g ? g === 1 ? [70, 224, 110, .08] : [255, 60, 60, .5] : undefined}); } const R = W3D.now(), id = p[0], k = {keystoneplaque: 1.5, goldfishplaque: 1.25}[id], n = k ? 'd_' + id : ICON3(IMG['decor/' + id], 'dp' + id, {plain: 1}); if (!n || !R.H.fx.has(n)) return false; const s = k || 1, m = R.P.from(X, z + (k ? 8 * s : 1.5)), g = p[4];
    return P3.prop(n, m[0], m[1], up - (k ? 3.5 * s : 0), {abs: 1, s, a: 0, key: g ? 'ghost' : 'dw' + p[1] + ',' + p[2], tint: g ? g === 1 ? [70, 224, 110, .5] : [255, 60, 60, .5] : undefined}); };
  /* on the front of a cabin out in the town: where its wall is, felt for once from the porch */
  const FRONT = new Map(), front = o => { const R = W3D.now(), p = o.p3, H = R.H; let c = null, bd = 1e9; for (const q of TOWN.cabins) { const d = Math.abs(q.cx - p[1]) + Math.abs(q.top - 25 - p[2]); if (d < bd) { bd = d; c = q; } } if (!c || bd > 140) return false; let y = FRONT.get(c); if (y == null) { for (y = c.top + 52; y > c.top; y--) { const q = R.P.to(c.cx + 22, y); if (H.gy(q[0], q[1], 80) > 60) break; } if (y <= c.top) return false; FRONT.set(c, y); } const q = R.P.to(p[1], y); return wall(o, q[0], 24 + Math.max(0, c.top - 9 - p[2]), q[1] + 1); };
  const all = (L, where) => { if (!window.P3 || !P3.on()) return L; const R = W3D.now(), H = R.H, K = R.pic || {X: 0, Y: 0}, t = performance.now(), keep = [], Q = [], W = [], cw = lx.canvas.width / (R.S || 1), ch = lx.canvas.height / (R.S || 1);
    const seen = (x, y, r) => { const q = R.P.to(x, y), p = H.at(q[0], H.gy(q[0], q[1]), q[1]); return p[0] + K.X > -r && p[0] + K.X < cw + r && p[1] + K.Y > -r && p[1] + K.Y < ch + r + 60 ? Math.hypot(p[0] + K.X - cw / 2, p[1] + K.Y - ch / 2) : -1; };
    for (const o of L) { const p = o.p3; if (!p) { keep.push(o); continue; } const id = p[0], d = DECOR.by[id]; if (d && d.wall) { if (where !== 'out' || !front(o)) keep.push(o); continue; } if (id === 'water' && !p[4]) { W.push(p); continue; } const n = D[id] ? 'd_' + id : id[0] === '@' ? ICON3(IMG['decor/' + id], 'dp' + id, {plain: 1}) : null; if (!n || !R.H.fx.has(n)) { keep.push(o); continue; } const s = seen(p[1], p[2], 90); if (s >= 0) Q.push([p[4] ? -1 : s, p, n, o]); }
    for (const q of ponds(W)) if (q.some(p => seen(p[1], p[2], 60) >= 0)) pond(q, t);
    Q.sort((a, b) => a[0] - b[0]); let lamps = 0; const dark = typeof gameClock === 'function' ? gameClock().night : 0;
    Q.forEach(([s, p, n, o], i) => { if (i > 45) { keep.push(o); return; } const id = p[0], r = (p[3] == null ? (DECOR.by[id] || {}).def : p[3]) | 0, q = D[id] || [3, 0], x = p[1], y = p[2] - (r & 1 ? q[1] : q[0]) / 2, a = r * Math.PI / 2 + (id === 'car' ? Math.PI / 2 : 0), g = p[4], key = g ? 'ghost' : 'dc' + p[1] + ',' + p[2];
      P3.prop(n, x, y, id === 'robot' ? Math.max(0, Math.sin(t / 260 + p[1])) * 1.4 : 0, {a, hide: id === 'rug' ? 0 : 1, ns: id === 'rug' ? 1 : 0, key, tint: g ? g === 1 ? [70, 224, 110, .5] : [255, 60, 60, .5] : undefined});
      if (id === 'campfire' || id === 'firebarrel') { const b = id === 'firebarrel'; P3.vol('fire', x, y, b ? 14 : 4, b ? 4.5 : 6, {d: [b ? 13 : 17, .4, 1.4], c: 'fire', g: 1, s: p[1] % 7}); const k = key + Math.floor(t / 190); if (PARTS.get(key) !== k) { PARTS.set(key, k); if (Math.random() < .6) P3.part(x + Math.random() * 6 - 3, y, b ? 20 : 12, {vy: 16 + Math.random() * 14, vx: Math.random() * 8 - 4, l: .9 + Math.random() * .5, em: 1, s: 1, c: [255, 190, 90]}); } }
      if (id === 'teleporter' || id === 'hologram') { const k = key + Math.floor(t / 260); if (PARTS.get(key) !== k) { PARTS.set(key, k); const A = Math.random() * 6.28, v = id === 'hologram' ? 7 : 11; P3.part(x + Math.cos(A) * v, y + Math.sin(A) * v, id === 'hologram' ? 10 : 7, {vy: 15 + Math.random() * 12, l: 1, em: 1, s: 1, c: [140, 238, 255]}); } }
      const l = LAMP[id]; if (l && lamps < 4 && (where === 'in' || dark > .25)) { lamps++; P3.light(x, y + l[3], l[0], l[1], l[2], (where === 'in' ? .28 + .4 * dark : .65 * dark) * (l[2] === 0 && (id === 'campfire' || id === 'firebarrel') ? .92 + Math.sin(t / 90) * .08 : 1)); } });
    return keep; }; all.wall = wall; return all; })();
/* THE GAME'S SMALL SIGNS AND PUFFS IN THE 3D WORLD (index.html asks for them): each says true when it is really there, false = draw the old picture */
window.bits3 = (() => { const on = () => !!(window.P3 && P3.on()), face = () => -W3D.now().H.yaw, WHITE = [[255, 255, 255], [226, 232, 244], [198, 206, 224]];
  /* a spot seen at the same place of the screen as this one, but u cubes up and so nearer to you: nothing lying behind it covers it */
  const lean = (x, y, u) => { const R = W3D.now(), H = R.H, q = R.P.to(x, y), h = R.P.gy ? R.P.gy(x, y) : H.gy(q[0], q[1]), o = H.at(q[0], h, q[1]), a = H.at(q[0] + 20, h, q[1]), b = H.at(q[0], h, q[1] + 20), c = H.at(q[0], h + 20, q[1]), D = (a[0] - o[0]) * (b[1] - o[1]) - (b[0] - o[0]) * (a[1] - o[1]) || 1, dy = (o[1] - c[1]) * u / 20, i = -dy * (b[0] - o[0]) / D * 20, j = dy * (a[0] - o[0]) / D * 20, m = R.P.from(q[0] + i, q[1] + j); return [m[0], m[1], h + u]; };
  /* A TURNED THING HELD IN FRONT OF SOMEBODY (people are drawn over the whole 3D picture; P3's own hide only knows things that stand up straight): the person is rubbed out just where the thing is, dot for dot.
     SHAPE = its boxes in its own cubes, SHAPE.pv the cube it turns round. cover() rubs out where it is in the picture that is on the screen now (that is where it was put last time), hold() puts it for the next one */
  const fh = d => d > 20 ? -1 : Math.round(4.2 * Math.pow(1 - d / 21, 2.4)), FLB = []; for (let a = 0; a <= 20;) { let b = a; const w = Math.max(fh(a), a < 5 ? 8 - a : 0); while (b < 20 && Math.max(fh(b + 1), b + 1 < 5 ? 7 - b : 0) === w) b++; FLB.push([20 - w, 20 - b, 1, 21 + w, 21 + b, 2], [20 - b, 20 - w, 1, 21 + b, 21 + w, 2]); a = b + 1; }
  const SHAPE = {flare: {pv: [20.5, 20.5, 1.5], b: FLB}, star4: {pv: [4.5, 4.5, 1.5], b: [[4, 0, 1, 5, 9, 2], [0, 4, 1, 9, 5, 2], [3, 2, 1, 6, 7, 2], [2, 3, 1, 7, 6, 2]]}, axe: {pv: [3.5, 6, 2.5], b: [[2, 0, 1, 5, 24, 4], [0, 16, 0, 5, 21, 5], [5, 15, 1, 8, 22, 4], [8, 14, 1, 10, 23, 4], [10, 13, 2, 13, 24, 3]]}, mug: {pv: [4.5, 4, 4.5], b: [[1, 0, 1, 8, 9, 8], [0, 0, 2, 9, 9, 7], [2, 9, 2, 7, 10, 7], [8, 1, 3, 11, 7, 6]]}}, HELD = new Map();
  const turn3 = (a, r) => { const c = Math.cos(a), s = Math.sin(a), q = Math.cos(r), w = Math.sin(r); return [c * q, w, -s * q, -c * w, q, s * w, s, 0, c]; };
  const hold = (n, key, x, y, h, a, rol, s = 1) => { const q = W3D.now().P.to(x, y), w_ = HELD.get(key); HELD.set(key, {n, p: [q[0], h, q[1]], R: turn3(a, rol), s, t: performance.now(), was: w_}); if (w_) w_.was = null; return P3.prop(n, x, y, h, {abs: 1, a, rol, s, key}); };
  const cover = (key, late) => { let o = HELD.get(key); if (late && o) o = o.was; if (!o) return; if (performance.now() - o.t > 250) { HELD.delete(key); return; } const {H, pic: K, S: z, fast} = W3D.now(), Q = SHAPE[o.n], c = [cam.x, cam.y, cam.hi], T0 = lx.getTransform(); W3D.whole(); lx.globalAlpha = 1; lx.globalCompositeOperation = fast ? 'destination-out' : 'source-over'; lx.fillStyle = '#000'; lx.imageSmoothingEnabled = false;   /* where the 3D picture itself lies on this sheet (a place with glows of its own), a piece of it goes over them instead */
    for (const b of Q.b) { const P = []; for (let i = 0; i < 8; i++) { const v = [b[i & 1 ? 3 : 0] - Q.pv[0], b[i & 2 ? 4 : 1] - Q.pv[1], b[i & 4 ? 5 : 2] - Q.pv[2]].map(e => e * o.s), R = o.R, w = H.at(o.p[0] + v[0] * R[0] + v[1] * R[3] + v[2] * R[6], o.p[1] + v[0] * R[1] + v[1] * R[4] + v[2] * R[7], o.p[2] + v[0] * R[2] + v[1] * R[5] + v[2] * R[8]); P.push([w[0] + K.X, w[1] + K.Y]); }
      P.sort((u, v) => u[0] - v[0] || u[1] - v[1]); const cr = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]), half = L => { const h = []; for (const p of L) { while (h.length > 1 && cr(h[h.length - 2], h[h.length - 1], p) <= 0) h.pop(); h.push(p); } h.pop(); return h; }, G = half(P).concat(half(P.slice().reverse())); if (G.length < 3) continue;
      const y0 = Math.floor(Math.min(...G.map(p => p[1]))), y1 = Math.ceil(Math.max(...G.map(p => p[1])));
      for (let j = y0; j < y1; j++) { const Y_ = j + .5; let a = 1e9, e = -1e9; G.forEach((p, i) => { const q = G[(i + 1) % G.length]; if ((p[1] <= Y_) === (q[1] <= Y_)) return; const X_ = p[0] + (q[0] - p[0]) * (Y_ - p[1]) / (q[1] - p[1]); a = Math.min(a, X_); e = Math.max(e, X_); }); const i0 = Math.ceil(a - .5), i1 = Math.floor(e - .5); if (i1 < i0) continue; const n = i1 - i0 + 1; if (fast) lx.fillRect(i0 - K.x / z, j - K.y / z, n, 1); else lx.drawImage(K.c, i0 * K.s, j * K.s, n * K.s, K.s, i0 - K.x / z, j - K.y / z, n, 1); } }
    lx.globalCompositeOperation = 'source-over'; [cam.x, cam.y, cam.hi] = c; lx.setTransform(T0); };
  let HOLE = null; const hole = (e, key) => ({img: HOLE || (HOLE = mk(202, 1)), x: Math.round(e.x) - 101, y: Math.round(e.y), base: e.y + 8, after() { cover(key, 1); }});
  const CRN = {b: 0}; const POW = () => { if (POW.c) return POW.c; const c = mk(23, 23), g = c.getContext('2d'), st = (r, q) => { g.fillStyle = q; for (let dy = -r; dy <= r; dy++) { const w = r - Math.abs(dy); g.fillRect(11 - w, 11 + dy, w * 2 + 1, 1); } const k = Math.round(r * .62); g.fillRect(11 - k, 11 - k, k * 2 + 1, k * 2 + 1); }; st(11, '#8c1f30'); st(10, '#e4544f'); st(8, '#ffd25e'); g.fillStyle = '#1a1430'; pxText(g, 'POW', 6, 9); return POW.c = c; };
  const RISE = {pow: 17, spark: 22, note: 30, heart: 32, z: 0};
  return {
    puff(p) { if (!on()) return false; if (!p.p3) { p.p3 = 1; P3.part(p.x, p.y, 2, {vx: p.vx * .8, vz: (Math.random() - .5) * 44, vy: -p.vy * .9, g: 70, l: p.l * 1.25, s: 2, grow: 1.5, soft: 1, drag: 1.4, c: WHITE[Math.random() * 3 | 0]}); } return true; },
    car(p) { if (!on()) return false; if (!p.p3) { p.p3 = 1; const c = p.c && hexRGB(p.c), h = p.gy != null ? Math.max(2, p.gy - p.y) : p.c ? 5 : 3, z = () => (Math.random() - .5) * 60;
        if (c) P3.part(p.x, p.gy != null ? p.gy : p.y, h, {vx: p.vx, vz: z() * 1.4, vy: Math.min(130, -p.vy), g: 190, b: 1, drag: .8, l: p.l * 1.5, s: Math.random() < .5 ? 2 : 1, c}); else P3.part(p.x, p.y, h, {vx: p.vx * .8, vz: z() * .4, vy: 6 - p.vy * .5, l: p.l * 1.4, s: p.s, grow: 5, soft: 1, mix: .6, drag: 1.6, c: [206, 206, 220]}); } return true; },
    mug(p, x, y, tip) { if (!on()) return false; W3at(p.x, p.y); const q = fish3.rise(p.x, p.y, null, x - X(p.x) + (p.dir === 'left' ? -3 : p.dir === 'right' ? 3 : 0), y - Y(p.y)), o = lean(q[0], q[1], 3), g = lean(q[0], q[1], 0), ky = 'mug' + (p.name || '') + (p.e && p.e.uid || ''); cover(ky); return hold('mug', ky, q[0] + o[0] - g[0], q[1] + o[1] - g[1], q[2] + 3, face() + (tip > 0 ? Math.PI : 0), Math.abs(tip) * 1.25, .68); },
    /* the King's crown catches the light: a star that opens over his head and closes again, then a small steady glint */
    crown(h, t, e) { if (!on()) return false; if (e < 0 || !h) { CRN.b = 0; return true; } const [kx, ky] = KING_AT, R = W3D.now(), g = R.P.to(kx, ky), a = R.H.at(g[0], R.P.gy ? R.P.gy(kx, ky) : R.P.floor || R.H.gy(g[0], g[1]), g[1]), q = fish3.rise(kx, ky, null, h.cx - a[0], h.top + 4 - a[1]), o = lean(q[0], q[1], 8), w = lean(q[0], q[1], 0), x = q[0] + o[0] - w[0], y = q[1] + o[1] - w[1], z = q[2] + 8, big = e < 1.2, s = big ? Math.sin(e / 1.2 * Math.PI) * 1.4 : .62 + .2 * Math.sin(t * .008);
      cover('crown'); if (s > .1) hold(big ? 'flare' : 'star4', 'crown', x, y, z, face() + (big ? 0 : Math.sin(t * .001) * .9), big ? (e - .6) * .5 : 0, s); P3.light(kx, ky + 10, 50, big ? 30 + s * 20 : 22, 1, big ? .3 + s * .22 : .25); if (!CRN.b) { CRN.b = 1; P3.burst(x, y, z, 26, {abs: 1, c: P3.PAL.ice, v: 80, up: 60, l: .9, em: 1}); for (let i = 0; i < 14; i++) { const n = i / 14 * 6.28; P3.part(x, y, z, {abs: 1, vx: Math.cos(n) * 90, vz: Math.sin(n) * 40, vy: Math.sin(n) * 90, drag: 2, l: .7, s: 2, em: 1, c: [255, 255, 255]}); } } return true; },
    /* the axe in their hands, swung in the way they look */
    axe(e, dir, P, out) { if (!on()) return false; const q = fish3.rise(e.x, e.y, null, dir * (P.ox + 4), -8 - P.lift), o = lean(q[0], q[1], 3), g = lean(q[0], q[1], 0); out.push(hole(e, 'axe')); hold('axe', 'axe', q[0] + o[0] - g[0], q[1] + o[1] - g[1], q[2] + 3, face() + (dir < 0 ? Math.PI : 0) + dir * .3, -P.a); return true; },
    /* a lucky case: it falls in front of them, bounces, the lid swings up and gold pours out of it as light */
    box(e, c) { if (!on()) return false; const n = {cabin: 'cabin', clicker: 'clicker'}[c.kind] || 'mafia', [x, y] = lean(e.x, e.y, 19), t = c.t, a = face() + .3, h = t < .3 ? 34 * (1 - t * t / .09) : t < .5 ? Math.sin((t - .3) / .2 * Math.PI) * 5 : 0, sq = t > .5 && t < .72 ? Math.sin(t * 70) * .05 : 0, u = clamp((t - .7) / .55, 0, 1), k = u < 1 ? 1 - Math.pow(1 - u, 3) * Math.cos(u * 7) : 1, fade = c.win && c.wt > 2.3 ? Math.min(1, (c.wt - 2.3) / .5) : 0, ky = 'cs' + (e.uid || e.name || '') + (e === WL.me ? 'me' : '');
      if (!P3.prop('case_' + n, x, y, h, {a, rol: sq, fade, hide: 1, key: ky})) return false; const lt = 1.85 * k, lz = 12 * Math.cos(lt) - 6; P3.prop('caselid_' + n, x, y, h + 12 + 12 * Math.sin(lt), {a, pit: -lt, rol: k ? 0 : sq, fade, hide: lt < .3 ? 1 : 0, key: ky, off: [Math.sin(a) * lz, 0, Math.cos(a) * lz]});
      if (t > .3 && !c.th) { c.th = 1; P3.burst(x, y, 1, 9, {c: P3.PAL.dust, v: 46, up: 24, l: .5}); }
      if (k > 0 && !fade) { const G = P3.PAL.gold, b = .7 + .3 * Math.sin(t * 5); P3.light(x, y, 14, 30 + 26 * k, 0, .9 * k * b); if (!c.op) { c.op = 1; P3.burst(x, y, 13, 22, {c: G, v: 60, up: 120, l: .9, em: 1}); } if (Math.random() < .4) P3.part(x + Math.random() * 20 - 10, y + Math.random() * 6 - 3, 12, {vy: 22 + Math.random() * 22, l: .8, s: Math.random() < .3 ? 2 : 1, em: 1, c: G[1 + (Math.random() * 2 | 0)]}); }
      if (c.win && !c.wn) { c.wn = 1; const r = hexRGB(RAR_COL[c.win.rar] || '#ffd25e'); P3.burst(x, y, 16, 30, {c: [r, r, [255, 255, 255]], v: 80, up: 150, l: 1.1, em: 1}); }
      return true; },
    fx(f, life) { if (!on()) return false; if (f.t < 0) return true; const k = f.t / life, u = RISE[f.k] == null ? 20 : RISE[f.k], far = !!(HALLS[f.loc - 100] && /^bl/.test(HALLS[f.loc - 100].k));   /* far: the ship's fight gives the spot on the screen itself, not one in the air over the ground */
      if (f.k === 'pow') { const n = ICON3(POW(), 'pow', {thick: 1, mid: 1, plain: 1}); if (!n) return false; const s = Math.min(1, k / .22), q = far ? lean(f.x, f.y, 20) : lean(f.x, f.y + u, 8), z = far ? 0 : u; if (!f.p3) { f.p3 = 1; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.28; P3.part(q[0], q[1], q[2] + z, {abs: 1, vx: Math.cos(a) * 90, vz: Math.sin(a) * 90, vy: 30 + Math.random() * 50, g: 200, l: .35, s: 2, em: 1, c: i % 2 ? [255, 210, 94] : [255, 255, 255]}); } } return P3.prop(n, q[0], q[1], q[2] + z, {abs: 1, hide: 1, ns: 1, a: face() + (1 - s) * 1.2, rol: Math.sin(k * 9) * .08, s: .45 + .6 * s + (k > .85 ? (.85 - k) * 2 : 0), key: 'pow' + Math.round(f.x)}); }
      if (f.k === 'spark') { if (!f.p3) { f.p3 = 1; for (let i = 0; i < 9; i++) { const a = i / 9 * 6.28 + Math.random(), v = 34 + Math.random() * 22; P3.part(f.x, f.y + u, u, {vx: Math.cos(a) * v, vz: Math.sin(a) * v, vy: Math.random() * 60 - 10, g: 60, l: .38, s: 2, em: 1, c: i % 3 ? [255, 210, 94] : [255, 255, 255]}); } } return true; }
      if (f.k === 'z') { const q = lean(f.x, f.y, 14); return P3.prop('zed', q[0] + Math.sin(f.t * 3) * 2 + f.t * 4, q[1], q[2] + f.t * 12, {abs: 1, hide: 1, ns: 1, a: face() + Math.sin(f.t * 3) * .5, s: .6 + k * .5, fade: k > .6 ? (k - .6) / .4 : 0, key: 'z' + Math.round(f.x * 9)}); }
      const n = ICON3(icImg(f.k), 'sign_' + f.k, {fat: 1.6, mid: 1}); if (!n) return false; /* (31 Dec 2026) wholly in front of the head: it used to stand on the same spot, so half of it was inside the hair. Notes go up left and right of the head in turn, a heart over the name */
      const note = f.k === 'note', q = lean(f.x, f.y + u, 14); if (note && !f.sd) { const o = WL.fx.filter(g => g !== f && g.sd && Math.abs(g.x - f.x) < 16 && Math.abs(g.y - f.y) < 8).pop(); f.sd = o ? -o.sd : 1; } return P3.prop(n, q[0] + (note ? f.sd * (15 + k * 3) : 0) + Math.sin(f.t * 6) * 1.5, q[1], q[2] + (note ? 20 + k * 24 : 44 + k * 12), {abs: 1, hide: 1, ns: 1, a: face() + Math.sin(f.t * 6) * .5, s: note ? .7 : .9, fade: k > .6 ? (k - .6) / .4 : 0, key: f.k + Math.round(f.x * 9)}); }};
})();
(() => {
  const isLab = () => typeof LABLOCAL !== 'undefined' && LABLOCAL;
  const DROP_MS = 10 * 60000, DROP_MAX = 24, BLINK = 30000;   // = functions/inv.js
  const D = {list: {}, arm: {}, busy: {}, anim: {}, fly: [], inFrame: false, dt: 0};
  let LABD = {}; try { LABD = JSON.parse(LABSTORE.getItem('m2lab_drops') || 'null') || {}; } catch (e) {}
  const labSave = () => { try { LABSTORE.setItem('m2lab_drops', JSON.stringify(LABD)); } catch (e) {} };
  const list = () => isLab() ? LABD : D.list;
  const now = () => Date.now() + ((typeof NET !== 'undefined' && NET.off) || 0);
  const world = () => String((typeof NET !== 'undefined' && (NET.world || NET.code)) || '').replace(/[^-\w]/g, '').slice(0, 40);
  { const wa = walletApply; walletApply = function (w) { wa.apply(this, arguments); if (!isLab()) D.list = Object.assign({}, w && w.drop); }; }

  window.dropCan = () => typeof scene !== 'undefined' && typeof scenes !== 'undefined' && scene === scenes.town && typeof WL !== 'undefined' && !!WL.me && !WL.fading && !WL.me.seat && !WL.me.car;
  const okAt = (loc, x, y) => { try { if (loc >= 100) return hallOk(loc, x, y); if (loc >= 0) return canStand(x, y, true); return townOk(x, y); } catch (e) { return false; } };
  // just in front of you, on ground you can walk on (else at your feet)
  // (a big thing, like a big fish, goes far enough out that it lies clear of you)
  function spot(m, im) { const w = im ? im.width : 16, h = im ? im.height : 14, o = {front: [0, 7 + h], back: [0, -10], left: [-6 - (w >> 1) - 4, 2], right: [6 + (w >> 1) + 4, 2]}[m.dir] || [0, 7 + h];
    for (const k of [1, .6]) { const x = Math.round(m.x + o[0] * k), y = Math.round(m.y + o[1] * k); if (okAt(m.loc, x, y)) return [x, y]; }
    return [Math.round(m.x), Math.round(m.y)]; }

  /* ---------- the lab's stand-in for the server (the same rules as functions/inv.js) ---------- */
  const bad = m => { throw new Error(m); };
  const MATS = {includes: k => k in INV_RULES.STACK};   // (31 Dec 2026: the creature parts too, wildparts.js)
  function labTake(H, d) { const k = String(d.k || '');
    if (MATS.includes(k)) { const n = Math.floor(+d.n); if (!(n >= 1) || !Number.isFinite(n)) bad('Bad amount.'); if (n > (H[k] | 0)) bad('You do not have that many.'); H[k] -= n; return {k, n}; }
    if (k !== 'fish') bad('That cannot be dropped.');
    if (d.i != null) { const i = Math.floor(+d.i); if (!(i >= 0) || i >= H.bag.length || (d.f != null && (H.bag[i][0] | 0) !== (d.f | 0))) bad('That fish is gone.'); return {k, n: 1, f: H.bag.splice(i, 1)}; }
    const n = Math.floor(+d.n), mine = H.bag.map((b, i) => [b, i]).filter(([b]) => (b[0] | 0) === (d.f | 0)); if (!(n >= 1)) bad('Bad amount.'); if (n > mine.length) bad('You do not have that many.');
    const go = mine.sort((a, b) => ((a[0][2] | 0) - (b[0][2] | 0)) || (b[1] - a[1])).slice(0, n), idx = new Set(go.map(q => q[1])); H.bag = H.bag.filter((b, i) => !idx.has(i)); return {k, n, f: go.map(q => q[0])}; }
  function labOp(op, d) { for (const id of Object.keys(LABD)) if (!(LABD[id].t > Date.now() - DROP_MS)) delete LABD[id];
    const H = invHave(); H.bag = H.bag.map(b => [...b]);
    if (op === 'invDrop') { if (Object.keys(LABD).length >= DROP_MAX) bad('Too much on the ground already. Pick some up first.'); const it = labTake(H, d), id = 'L' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
      const q = {k: it.k, n: it.n, wd: d.wd, loc: d.loc, x: d.x, y: d.y, t: Date.now()}; if (it.f) q.f = it.f; LABD[id] = q; invLabSet(H); labSave(); return {id, drop: q}; }
    if (op === 'invDestroy') { const it = labTake(H, d); invLabSet(H); return {k: it.k, n: it.n}; }
    if (op === 'invPick') { const q = LABD[d.id]; if (!q) bad('It is gone.'); let got = 0, first = 0;
      if (MATS.includes(q.k)) { got = Math.min(q.n, invRoom(q.k)); if (got < 1) bad('Backpack full.'); if (q.k.startsWith('pt_') && !(q.k.slice(3) in invPt())) first = 1; H[q.k] = (H[q.k] | 0) + got; q.n -= got; }
      else { const add = []; while (got < q.f.length && invFits({fish: [...add, q.f[got][0]]})) { add.push(q.f[got][0]); H.bag.push(q.f[got]); got++; } if (got < 1) bad('Backpack full.'); q.f = q.f.slice(got); q.n = q.f.length; }
      if (!(q.n > 0)) delete LABD[d.id]; invLabSet(H); labSave(); return {id: d.id, k: q.k, got, left: Math.max(0, q.n), first}; } }
  /* (31 Dec 2026) what a creature leaves behind (wildparts.js): it hops from fx, fy to where it lies, and needs no stepping away first */
  window.DROPS = {world, add: (id, q, fx, fy) => { list()[id] = q; if (isLab()) labSave(); D.arm[id] = true; D.anim[id] = {t: 0, fx, fy}; }};
  const call = (op, d) => isLab() ? new Promise((ok, no) => setTimeout(() => { try { ok(labOp(op, d)); } catch (e) { no(e); } }, 120)) : srv(op, d);

  /* ---------- drop, destroy ---------- */
  window.dropDo = async d => { if (!dropCan()) throw new Error('You can only drop things out in the world.');
    const m = WL.me, [x, y] = spot(m, sprite(d.k === 'fish' ? {k: 'fish', f: [[d.i != null ? (invHave().bag[d.i] || [d.f])[0] : d.f]]} : d)), r = await call('invDrop', Object.assign({}, d, {wd: world(), loc: m.loc, x, y}));
    if (r && r.id && r.drop) { list()[r.id] = r.drop; D.arm[r.id] = false; D.anim[r.id] = {t: 0, fx: m.x, fy: m.y - 12}; }
    sfx('click'); if (window.invRepaint) invRepaint(); return r; };
  window.destroyDo = async d => { const r = await call('invDestroy', d); if (window.invRepaint) invRepaint(); return r; };

  /* ---------- the pictures: the backpack's own item art, at the world's 1x ---------- */
  const SPR = {};
  const BLANK = (() => { const c = document.createElement('canvas'); c.width = c.height = 1; return c; })();
  function trim(src, sx, sy, w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.drawImage(src, sx, sy, w, h, 0, 0, w, h);
    const p = x.getImageData(0, 0, w, h).data; let x0 = w, y0 = h, x1 = -1, y1 = -1;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (p[(j * w + i) * 4 + 3] > 8) { if (i < x0) x0 = i; if (i > x1) x1 = i; if (j < y0) y0 = j; if (j > y1) y1 = j; }
    if (x1 < 0) return null; const o = document.createElement('canvas'); o.width = x1 - x0 + 1; o.height = y1 - y0 + 1; o.getContext('2d').drawImage(c, -x0, -y0); return o; }
  function sprite(q) {
    if (q.k === 'fish') { const f = (q.f && q.f[0] && q.f[0][0]) | 0, key = 'f' + f; if (SPR[key]) return SPR[key]; const sh = typeof IMG !== 'undefined' && IMG['fish/sheet']; if (!sh || !sh.width) return null; return SPR[key] = trim(sh, f * 48, 0, 48, 32); }
    if (q.k === 'gold') { if (SPR.gold) return SPR.gold; if (typeof GOLD_ICON === 'undefined') return null; const w = GOLD_ICON.width, h = GOLD_ICON.height, c = document.createElement('canvas'); c.width = w * 2 - 1; c.height = h * 2 - 2;
      const x = c.getContext('2d'); x.drawImage(GOLD_ICON, w >> 1, 0); x.drawImage(GOLD_ICON, 0, h - 2); x.drawImage(GOLD_ICON, w - 1, h - 2); return SPR.gold = c; }   // three chunks, like the backpack's slot
    const c = window.itemArt && itemArt(q.k); return c && c._ok ? c : null; }
  const icon = q => q.k === 'fish' ? '' : q.k === 'gold' ? (SPR.gold ? `<img src="${SPR.gold.toDataURL()}" alt="" style="width:${SPR.gold.width * 2}px;height:${SPR.gold.height * 2}px;image-rendering:pixelated;vertical-align:-6px">` : '') : window.matIcon ? matIcon(q.k) : '';

  /* ---------- on the ground ---------- */
  const SH = 'rgba(1,3,46,.32)';
  const in3 = () => !!(window.W3D && W3D.on);   // the 3D world wants to know where a thing stands and how big it is (w3b: w3quest.js)
  function dropObj(id, q, im, N, t) { const A = D.anim[id]; let z = 0, x = q.x, y = q.y;
    if (A) { A.t += D.dt; const k = Math.min(1, A.t / .32);   // thrown out of your hands in an arc, then one small bounce
      if (A.t < .32) { x = A.fx + (q.x - A.fx) * k; y = A.fy + (q.y - A.fy) * k; z = Math.round(Math.sin(Math.PI * k) * 8); }
      else if (A.t < .46) { if (!A.thud) { A.thud = 1; sfx('idrop'); } z = Math.round(Math.sin(Math.PI * (A.t - .32) / .14) * 3); }
      else delete D.anim[id]; }
    const left = DROP_MS - (N - q.t), hide = left < BLINK && Math.floor(left / 220) % 2 === 0;
    const w = im.width, h = im.height, two = q.n > 1;
    return {x: 0, y: 0, img: BLANK, base: y, w3b: [x - (w >> 1) - 6, y - h - 14, w + 12, h + 18], after() { if (hide) return; const X0 = X(x) - (w >> 1), Y0 = Y(y) - h + 1 - z;
      // the shadow: a flat little oval under it, smaller while it is in the air
      const sw = Math.max(3, Math.round(w * (z > 3 ? .3 : .42))); lx.fillStyle = SH; lx.fillRect(X(x) - sw, Y(y), sw * 2, 1); lx.fillRect(X(x) - sw + 1, Y(y) + 1, sw * 2 - 2, 1);
      if (two) lx.drawImage(im, X0 - 3, Y0 - 1);   // more than one: a second one behind it
      lx.drawImage(im, X0, Y0);
      const gp = (t + q.t % 997) % 2600; if (gp < 160 && !z) { lx.fillStyle = '#fff'; const gx = X0 + w - 3, gy = Y0 + 1; lx.fillRect(gx, gy, 1, 1); if (gp < 90) { lx.fillRect(gx - 1, gy, 3, 1); lx.fillRect(gx, gy - 1, 1, 3); } } }}; }   // a glint now and then
  function flyObj(f, m) { if (in3()) { const k = Math.min(1, f.t / .2), x = f.x + (m.x - f.x) * k, y = f.y + (m.y + 1 - f.y) * k, up = 15 * k + Math.sin(Math.PI * k) * 6;
      return {x: 0, y: 0, img: BLANK, base: y, glow: true, w3b: [x - 16, y - 50, 32, 54], after() { lx.drawImage(f.im, X(x) - (f.im.width >> 1), Math.round(Y(y) - up) - f.im.height + 1); }}; }
    return {x: 0, y: 0, img: BLANK, base: 1e6, after() { const k = Math.min(1, f.t / .2), x = f.x + (m.x - f.x) * k, y = f.y + (m.y - 14 - f.y) * k - Math.sin(Math.PI * k) * 6;
      lx.drawImage(f.im, X(x) - (f.im.width >> 1), Y(y) - f.im.height + 1); }}; }   // a picked-up drop hops to you
  /* in the 3D world: the real thing, turning slowly where it lies (island/prdaily.js), a fish as round as a fish (ICON3) */
  const SOLID = {gold: 1, wood: 1, stone: 1, iron: 1};
  const model3 = q => q.k === 'fish' ? ICON3(IMG['fish/sheet'], 'fish' + ((q.f && q.f[0] && q.f[0][0]) | 0), {sx: ((q.f && q.f[0] && q.f[0][0]) | 0) * 48, w: 48, h: 32, fat: 4.6}) : SOLID[q.k] ? q.k : PT3(q.k) && WILDPARTS.model(q.k) || ICON3(sprite(q), 'it' + q.k), PT3 = k => !!window.WILDPARTS && WILDPARTS.isPart(k);
  function drop3(id, q, N, t) { const n = model3(q); if (!n) return false; const A = D.anim[id]; let z = 0, x = q.x, y = q.y, sp = 0;
    if (A) { A.t += D.dt; const k = Math.min(1, A.t / .32); if (A.t < .32) { x = A.fx + (q.x - A.fx) * k; y = A.fy + 12 + (q.y - A.fy - 12) * k; z = 12 * (1 - k) + Math.sin(Math.PI * k) * 12; sp = (1 - k) * 5; } else if (A.t < .46) { if (!A.thud) { A.thud = 1; sfx('idrop'); P3.burst(q.x, q.y, 1, 5, {c: P3.PAL.dust, v: 34, up: 26, l: .45}); } z = Math.sin(Math.PI * (A.t - .32) / .14) * 4; } else delete D.anim[id]; }
    const left = DROP_MS - (N - q.t); if (left < BLINK && Math.floor(left / 220) % 2 === 0) return true;
    const a = t * .0009 + q.t % 63 + sp, fish = q.k === 'fish', pt = PT3(q.k), up = pt ? 2 + Math.sin(t * .0026 + q.t % 7) * 1.6 : fish ? 1.2 + Math.sin(t * .0021 + q.t % 7) * 1.1 : 0; if (!P3.prop(n, x, y, z + up, pt ? {...WILDPARTS.pose(q.k, t, q.t % 63 + sp), key: id, s: .82} : {a, key: id})) return false;
    if (q.n > 1) P3.prop(n, x - 6, y - 6, z + (fish ? 1 : 0), {...(pt ? WILDPARTS.pose(q.k, t, q.t % 63 + 1.9) : {a: a + 1.9}), s: pt ? .65 : .8, key: id + 'b'});   // more than one: a second one behind it
    if (pt && !A) WILDPARTS.shine(q, x, y, up, t);
    const g = Math.floor((t + q.t % 997) / 2600); if (q.gl !== g && !z) { if (q.gl != null) P3.part(x + 4, y + 2, 12, {vy: 7, l: .45, s: 2, c: [255, 255, 255], em: 1}); q.gl = g; }   // a glint now and then
    return true; }
  const fly3 = (f, m) => { const n = f.q && model3(f.q); if (!n) return false; const k = Math.min(1, f.t / .2); return P3.prop(n, f.x + (m.x - f.x) * k, f.y + (m.y + 1 - f.y) * k, 15 * k + Math.sin(Math.PI * k) * 8, {a: f.t * 9, s: 1 - k * .55, key: 'fly' + f.x}); };
  function here(m) { const L = list(), N = now(), wd = world(), out = [];
    for (const id of Object.keys(L)) { const q = L[id]; if (!q || q.loc !== m.loc || (q.wd || '') !== wd || !(N - q.t < DROP_MS) || D.busy[id]) continue; out.push([id, q]); }
    return out; }
  function objs(m, t) { const out = [], N = now();
    for (const [id, q] of here(m)) { if (in3() && drop3(id, q, N, t)) continue; const im = sprite(q); if (im) out.push(dropObj(id, q, im, N, t)); }
    for (let i = D.fly.length - 1; i >= 0; i--) { const f = D.fly[i]; f.t += D.dt; if (f.t > .2) { D.fly.splice(i, 1); continue; } if (in3() && fly3(f, m)) continue; out.push(flyObj(f, m)); }
    return out; }

  /* ---------- walking over one picks it up ---------- */
  function pick(id, q, m) { D.busy[id] = true; const im = sprite(q), fk = (q.f && q.f[0] && q.f[0][0]) | 0, ico = icon(q); if (im) D.fly.push({im, q, x: q.x, y: q.y, t: 0});
    call('invPick', {id}).then(r => { const L = list(); delete D.busy[id];
      if (r.left > 0) { const k = L[id]; if (k) { k.n = r.left; if (k.f) k.f = k.f.slice(r.got | 0); } D.arm[id] = false; } else { delete L[id]; delete D.arm[id]; }
      sfx('coin'); if (window.WILDPARTS && WILDPARTS.got(q, r)) ; else if (typeof headSay === 'function') headSay(WL.me, q.k === 'fish' ? `<b>+${r.got}</b> ${esc((typeof FISHES !== 'undefined' && FISHES[fk] || {}).name || 'fish')}` : `${ico} <b>+${r.got}</b>`, {t: 2, cls: 'res'});
      if (r.left > 0 && window.invFull) invFull();   // only part of it fitted: the rest stays
      if (window.invRepaint) invRepaint(); },
      e => { delete D.busy[id]; D.arm[id] = false; const msg = (e && e.message) || '';
        if (/Backpack full/.test(msg)) { if (window.invFull) invFull(); } else if (/gone/.test(msg)) delete list()[id]; else wlSay(msg || 'No connection. Try again.', 'bad'); }); }
  function tick(m) { if (!m || m.ko || WL.fading || document.querySelector('#phone .modal.on')) return;
    const pull = !!window.ORIEL && ORIEL.worn('moth');   /* Oriel's Moth Charm: parts near you come to you (oriel.js) */
    for (const [id, q] of here(m)) { if (pull && D.arm[id] && !D.busy[id] && !D.anim[id] && String(q.k).startsWith('pt_')) { const a = m.x - q.x, b = m.y - q.y, d = Math.hypot(a, b); if (d < 72 && d > 2) { const s = Math.min(d, (40 + (72 - d) * 2.4) * D.dt); q.x += a / d * s; q.y += b / d * s; } } const dx = Math.abs(m.x - q.x), dy = Math.abs(m.y - q.y);
      if (dx > 14 || dy > 10) { D.arm[id] = true; continue; }   // you have to step away from it before walking over it picks it up
      if (D.arm[id] && dx < 7 && dy < 5 && !D.anim[id]) pick(id, q, m); } }

  { const fr = scenes.town.frame; scenes.town.frame = function (dt, t) { D.dt = Math.min(.1, dt || 0); D.inFrame = true; try { try { tick(WL.me); } catch (e) { console.error(e); } return fr.apply(this, arguments); } finally { D.inFrame = false; } }; }
  { const ds = drawScene; drawScene = function (people, occ, img, ob) {
      if (D.inFrame && typeof WL !== 'undefined' && WL.me && people && people.some(p => p && p.e === WL.me)) { const ex = objs(WL.me, performance.now()); if (ex.length) ob = (ob || []).concat(ex); }
      return ds.call(this, people, occ, img, ob); }; }
  SFX.idrop = () => { tone(300, .06, {type: 'triangle', vol: .14, to: 140}); hiss(.05, {vol: .06, lp: 1400}); };

  /* ---------- THE LAB ---------- */
  window.dropsLab = k => { if (!isLab()) return; if (k === 'clear') { LABD = {}; labSave(); } };
  if (typeof LAB !== 'undefined' && LAB) { const add = () => { const gl = document.querySelector('#seaLabModal .slg'); if (!gl) return false;
      const b = document.createElement('button'); b.className = 'btn'; b.textContent = 'Drops: clear'; b.onclick = () => { dropsLab('clear'); toast('Drops cleared'); }; gl.appendChild(b); return true; };
    if (!add()) { const t = setInterval(() => { if (add()) clearInterval(t); }, 1000); setTimeout(() => clearInterval(t), 60000); } }
})();
