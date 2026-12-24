/* ================= BOSSFX (3 Dec 2026): the suspense kit every boss fight shares =================
   Chris, after the Blight fight: "worsening red edges when your health gets low, things on fire on the map, purple fog/purple fire for the blight
   fight ... make these scenes feel way less bland", "suspenseful and chaotic". One file and no art files: every picture here (flames, coal beds,
   smoke puffs, fog banks, the red edges, the veins) is drawn ONCE in code at the game's own pixel size, kept, and stamped on.
   THE API (every call is safe whether this file is loaded or not: `window.bossFx && bossFx.x(...)`)
     bossFx.start({theme, arena, fires, intensity, owner, ok})
         theme      'rot' (purple fog banks, purple fire, falling ash, a sickly flicker) | 'fire' (orange embers, smoke, heat shimmer)
                    | 'sea' (rain, spray, now and then lightning) | 'storm' (driving rain, lightning and thunder, spray)
         arena      {x, y, w, h} in WORLD pixels (the fight's own X()/Y() space): fires that catch stay inside it
         fires      spots that burn, WORLD: [x, y] | [x, y, size 0|1|2] | {x, y, sz, water, at: () => [x, y]}. The first few burn from the start, the rest
                    catch one by one as the intensity rises. water: a burning plank afloat (the sea themes' default)
         intensity  0..1, the floor (default .3); bossFx.boss() adds to it
         owner      a name: a fight only stops what it started (bossFx.owner)
         (bossFx.clear = [[x, y, r], ...] each frame: hulls; a burning plank afloat inside one gutters out, so a ship never sails over a fire)
         ok(x, y)   optional: may a fire start here? (with it, big hits set the ground alight and, late in a fight, small fires start by themselves)
     bossFx.hp(frac)     your health 0..1, each frame. Under .6 a thin, see-through, dithered red band creeps in from the corners (at most ~12% of the
                         shortest side, at the very end); under .36 it beats faintly with a heartbeat (heard too) and the picture loses a little colour;
                         under .2 small cracks grow in the four corners. Any drop = a quick red flash.
     bossFx.boss(frac)   the boss's health 0..1, each frame: as it falls the intensity rises (more fire, faster rain/ash/fog, the drone quickens)
     bossFx.hit(kind, x, y, o)   'big' | 'small', at WORLD x, y (optional): the picture shakes (whole art pixels), a flash, an ember burst; a big one
                         may set the spot alight (o.fire === false: never; o.shake === false: no shake)
     bossFx.stop(now)    fades everything out over ~.7 s (now: at once). bossFx.on is false from the call; bossFx.live while it fades.
   HOW IT DRAWS: straight into the game's pixel canvas (lx), in art pixels, when the fight asks:
     bossFx.objs(out)       pushes the fires into the scene's sort list (drawScene / seaExtra objects {img, x, y, base, after}): they sort with people
     bossFx.draw('world')   after the scene: the fires' light, smoke, embers, fog / smoke banks, ash, rain, spray (and the fires as well, unsorted,
                            if objs() was not called this frame)
     bossFx.draw('screen')  before the fight's HUD: the theme's colour, heat shimmer, lightning, the low-health colour loss, red edges, veins, flashes
     bossFx.draw()          both
   The shake is put on in present() (wrapped here): the whole finished picture moves by whole art pixels.
   SOUND: a tension layer of its own on the game's sound engine (SND; only while sound is on): a low detuned drone, a pulse that quickens with the
   intensity, a rub of two high notes late in a fight, wind / rain noise. SFX.bfx_heart / bfx_thunder / bfx_crack / bfx_ignite join the game's table.
   COST: window.bossFxCost() = ms a frame (avg / max) since the last call, and how many particles are alive. */
(() => {
const TAU = Math.PI * 2, rnd = (a, b) => a + Math.random() * (b - a), cl = (v, a, b) => v < a ? a : v > b ? b : v;
const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], bay = (x, y) => (BAY[(y & 3) * 4 + (x & 3)] + .5) / 16;
function h2(i, j, s) { let h = (Math.imul(i, 374761393) + Math.imul(j, 668265263) + Math.imul(s, 1442695041)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return (h >>> 0) / 4294967296; }
function vn(x, y, s, px, py) { const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy, ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
  const w = (i, j) => h2(px ? ((i % px) + px) % px : i, py ? ((j % py) + py) % py : j, s), a = w(ix, iy), b = w(ix + 1, iy), c = w(ix, iy + 1), d = w(ix + 1, iy + 1);
  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy; }
const seeded = s => () => (s = (Math.imul(s, 1103515245) + 12345) & 0x7fffffff) / 0x7fffffff;
const rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
const put = (d, i, h) => { const c = rgb(h); d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = 255; };
const can = (w, h) => (typeof mk === 'function' ? mk(w, h) : Object.assign(document.createElement('canvas'), {width: w, height: h}));

/* ---------- the palettes ---------- */
const PAL = {
  fire: {fl: ['#701208', '#cc2e12', '#f56a12', '#ffb222', '#ffec96'], coal: ['#1e1412', '#4a2e22', '#ff8a2a', '#ffd25e'], em: ['#fff6c8', '#ffd25e', '#ff9a3a', '#e2512a', '#7a2418'],
    light: '255,130,45', smoke: ['#2c2629', '#463c40', '#655a5c']},
  rot: {fl: ['#300a4a', '#6c18b0', '#a43cf0', '#d684ff', '#f4d8ff'], coal: ['#160e1e', '#33204a', '#7fd04a', '#d4ff98'], em: ['#f6e2ff', '#d68cff', '#a040e4', '#8fd84e', '#3c1460'],
    light: '170,80,255', smoke: ['#24182e', '#3a2a4e', '#55426e']},
};
const THEME = {
  rot:   {fire: 'rot',  fog: 'rot', ash: 1, embers: 0, rain: 0, bolt: [8, 16], spray: 0, water: false, edge: 1},   // (3 Dec, HA: distant lightning, fog banks at the edges)
  fire:  {fire: 'fire', fog: 'smoke', ash: 0, embers: 1, rain: 0, bolt: 0, spray: 0, water: false, shimmer: 1},
  sea:   {fire: 'fire', fog: null, ash: 0, embers: 0, rain: .55, bolt: [11, 22], spray: 1, water: true},
  storm: {fire: 'fire', fog: null, ash: 0, embers: 0, rain: 1, bolt: [5, 11], spray: 1.4, water: true},
};

/* ---------- flames: one body that narrows into two or three licking tips, 6 frames that loop seamlessly, 3 sizes, per palette.
   Hottest low in the middle (pale core, yellow, orange), a red rim, a dark lick at the edges; sparks flick off the tips ---------- */
const FSZ = [[9, 14], [13, 21], [19, 30]], FL = {};
function flames(kind, sz) { const key = kind + sz; if (FL[key]) return FL[key]; const [W, H] = FSZ[sz], P = PAL[kind].fl, N = 6, out = [];
  const T = [[0, 1, .9, 0], [-.21, .7, .56, 2.2], [.23, .78, .52, 4.1]];   // the body and its two side tongues: x offset, height, width, phase
  for (let f = 0; f < N; f++) { const c = can(W, H), g = c.getContext('2d'), id = g.createImageData(W, H), d = id.data, ph = f / N * TAU, cx = (W - 1) / 2;
    for (let y = 0; y < H; y++) { const up = H - 1 - y, yy = up / (H - 1);
      for (let x = 0; x < W; x++) { let v = -1;
        for (const [ox, hf, wf, tp] of T) { const th = hf * (H - 1) * (1 + .07 * Math.sin(ph + tp * 1.7)); if (up > th) continue; const q = up / th;
          const tcx = cx + ox * W * (1 - q * .2) + Math.sin(ph + tp + q * 2.2) * q * q * W * .2 + Math.sin(ph * 2 + tp) * q * W * .035;
          const hw = Math.max(.55, W * wf * .5 * Math.pow(1 - q, .62) * (q < .22 ? .6 + Math.sqrt(q / .22) * .4 : 1));
          v = Math.max(v, 1 - Math.abs(x - tcx) / hw); }
        const n = vn(x * .5, up * .38 - f, 7 + sz, 0, 6);   // rises one cell a frame and wraps after the sixth: a seamless loop
        v -= (n * .75 + (n > .7 ? .25 : 0)) * Math.max(0, yy - .35) * 1.4;
        let col = null;
        if (v > 0) { const heat = v * .7 + (1 - yy) * .42 - .16 - (up < 1 ? .12 : 0); col = heat > .78 ? P[4] : heat > .6 ? P[3] : heat > .38 ? P[2] : heat > .16 || v > .34 ? P[1] : P[0]; }
        else if (yy > .5 && v > -.8 && h2(x, up + f * 31, 99 + sz) < .03) col = P[h2(x, f, 5) < .5 ? 2 : 3];   // a spark flicked off a tip
        if (col) put(d, (y * W + x) * 4, col); } }
    g.putImageData(id, 0, 0); out.push(c); }
  return FL[key] = out; }
// what burns: on land a charred bed of sticks with glowing coals (2 frames) and a scorch under it; afloat a broken plank
const BEDS = {};
function bed(kind, sz, water, fr) { const key = kind + sz + (water ? 'w' : 'l') + fr; if (BEDS[key]) return BEDS[key]; const W = FSZ[sz][0] + 4 + (water ? 4 : 0), H = water ? 5 : 4, c = can(W, H), g = c.getContext('2d'), id = g.createImageData(W, H), d = id.data, C = PAL[kind].coal, r = seeded(31 + sz * 7 + (water ? 3 : 0));
  const px = (x, y, h) => { if (x >= 0 && y >= 0 && x < W && y < H) put(d, (y * W + x) * 4, h); };
  if (water) { for (let x = 1; x < W - 1; x++) { px(x, 1, '#1a1430'); px(x, 4, '#1a1430'); px(x, 2, x % 5 === 2 ? '#3a2618' : '#6b4a33'); px(x, 3, '#4a3426'); } px(0, 2, '#1a1430'); px(0, 3, '#1a1430'); px(W - 1, 2, '#1a1430'); px(W - 1, 3, '#1a1430');
    for (let i = 0; i < W / 3; i++) { const x = 2 + Math.floor(r() * (W - 4)); px(x, 2, r() < .5 ? C[0] : C[1]); } }
  else { for (let x = 0; x < W; x++) { const y1 = Math.round(1 + (x / W) * 2), y2 = Math.round(3 - (x / W) * 2); px(x, y1, x % 3 ? C[1] : C[0]); px(x, y2, x % 4 ? C[0] : C[1]); } }
  for (let i = 0; i < 2 + sz * 2; i++) { const x = 2 + Math.floor(r() * (W - 4)), y = water ? 2 : 1 + Math.floor(r() * 3); px(x, y, (i + fr) % 2 ? C[2] : C[3]); }
  g.putImageData(id, 0, 0); return BEDS[key] = c; }
const SCORCH = {};
function scorch(sz) { if (SCORCH[sz]) return SCORCH[sz]; const W = FSZ[sz][0] + 10, H = 6, c = can(W, H), g = c.getContext('2d'), id = g.createImageData(W, H), d = id.data;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const u = (x + .5 - W / 2) / (W / 2), v = (y + .5 - H / 2) / (H / 2), k = 1 - (u * u + v * v); if (k > 0 && k * 1.3 > bay(x, y)) { const i = (y * W + x) * 4; d[i] = 10; d[i + 1] = 6; d[i + 2] = 12; d[i + 3] = 150; } }
  g.putImageData(id, 0, 0); return SCORCH[sz] = c; }
// smoke puffs: dithered, lit from the top left, 3 densities
const PUFF = {};
function puff(r, kind, lv) { const key = r + kind + lv; if (PUFF[key]) return PUFF[key]; const n = 2 * r + 1, c = can(n, n), g = c.getContext('2d'), id = g.createImageData(n, n), d = id.data, S = PAL[kind].smoke, den = [1, .62, .34][lv];
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const dx = x - r, dy = y - r, q = (dx * dx + dy * dy) / (r * r + .5); if (q > 1) continue; const k = (1 - q) * den * 1.25; if (k <= bay(x, y)) continue; put(d, (y * n + x) * 4, dx + dy < -r * .5 ? S[2] : dx + dy < r * .4 ? S[1] : S[0]); }
  g.putImageData(id, 0, 0); return PUFF[key] = c; }

/* ---------- fog / smoke banks: a strip that tiles sideways, dithered into three tones ---------- */
const FOGC = {rot: ['#2e1448', '#4c2676', '#7c4cb4'], smoke: ['#140e10', '#241a1c', '#382a2b']}, FOGT = {};
function fogTex(kind, seed) { const key = kind + seed; if (FOGT[key]) return FOGT[key]; const W = 256, H = 64, c = can(W, H), g = c.getContext('2d'), id = g.createImageData(W, H), d = id.data, C = FOGC[kind];
  const den = (x, y) => { const f = vn(x / 32, y / 24, seed, 8, 0) * .55 + vn(x / 16, y / 12, seed + 1, 16, 0) * .3 + vn(x / 8, y / 6, seed + 2, 32, 0) * .15, u = y / H, env = Math.pow(Math.sin(Math.PI * Math.min(1, u * 1.15)), .9) * (u > .85 ? (1 - u) / .15 : 1); return f * 1.3 * env - (1 - env) * .4 - .12; };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const v = den(x, y), b = bay(x, y); let col = null;
    if (v > .5 + b * .08) col = den(x, y - 3) < v - .06 ? C[2] : C[1]; else if (v > .24 + b * .14) col = C[1]; else if (v > b * .24) col = C[0];
    if (col) put(d, (y * W + x) * 4, col); }
  g.putImageData(id, 0, 0); return FOGT[key] = c; }
/* (3 Dec, HA) the fog piled at the arena's sides: a strip that tiles DOWNWARD, lumpy, thick at the outer edge and thinning to dither inward.
   side 0 = left edge (dense at x 0), 1 = the mirror for the right edge */
const EDGT = {};
function edgeTex(kind, seed, side) { const key = kind + seed + side; if (EDGT[key]) return EDGT[key]; const W = 56, H = 128, c = can(W, H), g = c.getContext('2d'), id = g.createImageData(W, H), d = id.data, C = FOGC[kind];
  const den = (x, y) => { const f = vn(x / 10, y / 16, seed, 0, 8) * .6 + vn(x / 5, y / 8, seed + 1, 0, 16) * .4, e = 1 - x / W, lump = vn(0, y / 32, seed + 3, 0, 4) * .35; return f * 1.25 * Math.pow(Math.max(0, e - lump * (1 - e)), 1.15) - .1; };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const v = den(x, y), b = bay(x, y); let col = null;
    if (v > .58 + b * .08) col = den(x + 2, y - 3) < v - .05 ? C[2] : C[1]; else if (v > .3 + b * .16) col = C[1]; else if (v > .04 + b * .26) col = C[0];
    if (col) put(d, (y * W + (side ? W - 1 - x : x)) * 4, col); }
  g.putImageData(id, 0, 0); return EDGT[key] = c; }

/* ---------- THE RED EDGES (his call, 3 Dec: "less extreme ... make it transparent"): a THIN see-through band. Per screen size an edge-distance
   field (the corners reach in first, a slightly ragged front); each of NL levels is a dithered picture of it (dense at the very edge, thinning to
   nothing inward), laid on at ~.38 alpha so the game always shows through. Nothing above 60% health; at the very lowest it reaches ~12% of the
   shortest side. Cracks: small, only in the four corners, in 8 growth steps. All built once per screen size (spread over frames). ---------- */
const NL = 18, VG = {w: 0, h: 0, E: null, lv: [], vein: [], vp: null};
function vgSize(w, h) { if (VG.w === w && VG.h === h) return; VG.w = w; VG.h = h; VG.lv = []; VG.vein = []; VG.vp = null; const E = VG.E = new Float32Array(w * h), k = 4, mn = Math.min(w, h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const dx = Math.min(x, w - 1 - x) + .5, dy = Math.min(y, h - 1 - y) + .5, dm = -k * Math.log(Math.exp(-dx / k) + Math.exp(-dy / k)) + k * Math.LN2, n = vn(x * .09, y * .09, 3) * .62 + vn(x * .23, y * .23, 4) * .38;
    E[y * w + x] = Math.max(0, dm + .12 * Math.min(Math.max(dx, dy), mn * .22) + (n - .5) * mn * .035); } }   // (+ how far along the edge: the corners go first)
function vgLevel(L) { if (VG.lv[L]) return VG.lv[L]; const w = VG.w, h = VG.h, E = VG.E, c = can(w, h), g = c.getContext('2d'), id = g.createImageData(w, h), d = id.data;
  const R = 1.5 + Math.pow(L / (NL - 1), 1.2) * Math.min(w, h) * .12;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x, cov = Math.pow(Math.max(0, 1 - E[i] / R), .75); if (cov <= 0 || cov <= bay(x, y)) continue;
    const o = i * 4, q = cov > .55; d[o] = q ? 150 : 214; d[o + 1] = q ? 6 : 22; d[o + 2] = q ? 20 : 40; d[o + 3] = 255; }
  g.putImageData(id, 0, 0); return VG.lv[L] = c; }
function vgVeins(G) { if (VG.vein[G]) return VG.vein[G]; const w = VG.w, h = VG.h;
  if (!VG.vp) { const r = seeded(777 + w * 13 + h), P = [], M = Math.min(w, h) * .11;
    const walk = (x, y, a, s0, len) => { let s = s0; while (s < len) { x += Math.cos(a); y += Math.sin(a); a += (r() - .5) * .8; const xi = Math.round(x), yi = Math.round(y); if (xi < 0 || yi < 0 || xi >= w || yi >= h) return; P.push([xi, yi, s]); s++; if (r() < .08 && s < len - 4) walk(x, y, a + (r() < .5 ? -1 : 1) * rnd(.5, 1.1), s, len - rnd(2, 6)); } };
    for (const [cx, cy] of [[0, 0], [w - 1, 0], [0, h - 1], [w - 1, h - 1]]) for (let i = 0; i < 3; i++) { const along = r() < .5, off = r() * M * .8, x = along ? Math.abs(cx - off) : cx, y = along ? cy : Math.abs(cy - off), a = Math.atan2(h / 2 - y, w / 2 - x) + (r() - .5) * 1.2;
      walk(x, y, a, 0, M * (.5 + r() * .5)); }
    VG.vp = {P, M}; }
  const c = can(w, h), g = c.getContext('2d'), lim = VG.vp.M * G / 7;
  g.fillStyle = '#4a0010'; for (const [x, y, s] of VG.vp.P) if (s <= lim) g.fillRect(x, y, 1, 1);   // a thin dark crack,
  g.fillStyle = '#ff3a4e'; for (const [x, y, s] of VG.vp.P) if (s <= lim * .5 && (x + y) % 2) g.fillRect(x, y, 1, 1);   // glowing near its root
  return VG.vein[G] = c; }

/* ---------- the state ---------- */
const BF = window.bossFx = {on: false, live: false, owner: null, theme: null, T: null, I: 0, I0: .3, bossF: 1, hpF: 1, hpS: 1, red: 0, fl: 0, flCol: '255,240,220', shk: 0, shkA: 0, freeze: 0, fade: 0,
  fires: [], em: [], sm: [], ash: [], spr: [], spl: [], bolt: null, boltT: 8, flash: 0, flk: 0, flkT: 0, beat: 0, beatT: 0, arena: null, ok: null,
  frame: 0, tf: -1, tl: 0, objF: -1, ms: 0, msN: 0, msMax: 0, msF: 0, crk: 0, amb: 0};
const BLANK = can(1, 1), CAP = {em: 170, sm: 64, ash: 130, spr: 100, spl: 40, fires: 24, temp: 7};
const fireAt = f => f.at ? f.at() : [f.x, f.y];
/* ---------- IN THE 3D WORLD (23 Dec 2026, w3d.js) ---------- the ground is not squashed there and the camera is turned: a spot of the game's map and how high over the floor it is -> the dot on the screen (pt), and
   back again (spot3). Fires that burn on the map are blocks with a light of their own where the place says so (bfires): then only the ones that catch in the fight are drawn. No tints over the whole picture: the
   3D world is dark by itself. */
const in3 = () => !!(window.W3D && W3D.on && typeof WL !== 'undefined' && WL.me), A3 = {f: -1, x: 0, y: 0, a: 0, b: 0, A: 1, B: 0, C: 0, D: 1, U: 1, h: 16};
function aim3() { if (A3.f === BF.frame) return; const m = WL.me, P = W3D.places[m.loc], H = W3D.cur && W3D.cur.H; if (!P || !H) return; A3.f = BF.frame; const sea = typeof SEA !== 'undefined' && m.loc === SEA, r = BF.arena, x = r && !sea ? r.x + r.w / 2 : m.x, y = r && !sea ? r.y + r.h / 2 : m.y, h = sea ? 10 : P.floor || H.gy(...P.to(x, y)), at = (X_, Y_, Z_) => { const q = P.to(X_, Y_); return H.at(q[0], Z_, q[1]); };
  const o = at(x, y, h), a = at(x + 256, y, h), c = at(x, y + 256, h), u = at(x, y, h + 64); A3.x = x; A3.y = y; A3.h = h; A3.a = o[0]; A3.b = o[1]; A3.A = (a[0] - o[0]) / 256; A3.B = (a[1] - o[1]) / 256; A3.C = (c[0] - o[0]) / 256; A3.D = (c[1] - o[1]) / 256; A3.U = (o[1] - u[1]) / 64; }
const pt = (x, y, z) => { if (!in3()) return [X(x), Y(y) - Math.round(z || 0)]; const u = x - A3.x, v = y - A3.y; return [Math.round(A3.a + u * A3.A + v * A3.C), Math.round(A3.b + u * A3.B + v * A3.D - (z || 0) * A3.U)]; };
const spot3 = (sx, sy) => { const p = sx - A3.a, q = sy - A3.b, d = A3.A * A3.D - A3.B * A3.C; return [A3.x + (p * A3.D - q * A3.C) / d, A3.y + (q * A3.A - p * A3.B) / d]; };
const blocks = f => f.map && in3() && !!W3D.places[WL.me.loc].bfires;
/* ---------- REAL IN THE WORLD (24 Dec 2026, p3d.js; Chris: "the effects look really 2D in the 3D world. We need to make it all 3D") ---------- fires are bodies of flame on a charred bed, with a light of their
   own; sparks, smoke, ash and spray are bits that fly by themselves from the moment they start; the fog stands at the arena's sides; rain falls through the air and rings the water; lightning strikes down out of
   the sky. What stays on the glass: the red edges and the flash of a hit. */
const fx3 = () => !!(window.P3 && in3() && P3.on()), RGB = P => P._3 || (P._3 = P.map(rgb)), F3C = {fire: 'fire', rot: [[74, 22, 128], [164, 60, 240], [246, 214, 255]]};
function em3(e) { if (!fx3()) return false; const C = RGB(e.P); P3.part(e.x, e.y, e.z || 0, {vx: e.vx, vy: e.vz, vz: e.vy, g: Math.max(0, e.g), drag: .5, l: e.l, s: e.vz > 60 && Math.random() < .3 ? 2 : 1, c: C[1 + (Math.random() * 2.6 | 0)], em: 1, b: e.g > 0 ? 1 : 0, wob: e.sw ? 4 : 0, wa: e.sw ? 30 : 0, ph: e.sw || 0}); return true; }
const em = e => { if (!em3(e)) BF.em.push(e); };
function fires3(t) { let n = 0; const me = WL.me; const L = BF.fires.filter(f => f.dsz >= 0 && !blocks(f)).map(f => { const p = fireAt(f); return [f, p, Math.hypot(p[0] - me.x, p[1] - me.y)]; }).filter(q => onScr(q[1][0], q[1][1], 50)).sort((a, b) => a[2] - b[2]);
  for (const [f, p] of L) { if (n >= 9) break; const z = f.dsz, r = [4.5, 6.5, 9][z], h = [17, 26, 38][z], bob = f.water ? Math.sin(t / 420 + f.seed * 9) * 1.4 - .5 : 0, c = F3C[f.kind], k = BF.fade * Math.min(1, .35 + f.on), hue = f.kind === 'rot' ? 5 : 0;
    P3.prop(f.water ? 'fireplank' : f.kind === 'rot' ? 'firebedR' : 'firebed', p[0], p[1], bob, {a: f.seed * 6.28 + (f.water ? Math.sin(t / 900 + f.seed * 7) * .3 : 0), s: [.7, .9, 1.15][z], rol: f.water ? Math.sin(t / 510 + f.seed * 5) * .12 : 0, key: 'bf' + f.seed});
    P3.vol('fire', p[0], p[1], bob + 2, r, {c, g: 1, k, s: f.seed, d: [h, .5, 1.1]}); if (n < 5) P3.light(p[0], p[1], 12, [34, 46, 62][z], hue, k * (.8 + .2 * Math.sin(t / 97 + f.seed * 20) * Math.sin(t / 41 + f.seed * 7)));
    if (!f.water && n < 4) P3.mark('scorch', p[0], p[1], r * 2.2, {c, k: .5, a: BF.fade, s: f.seed, g: 1, reach: 2}); n++; } }
function world3(t) { const T = BF.T, F = BF.fade, I = BF.I, A = BF.arena;
  if (T.edge && A) for (let i = 0; i < 2; i++) { const x = A.x + (i ? A.w + 16 - 16 * I : -16 + 16 * I), y = A.y + A.h / 2; if (Math.abs(x - spot3(cam.lw / 2, cam.lh / 2)[0]) < cam.lw * .6 + 40) P3.vol('mist', x, y, 14, 26, {c: [[96, 56, 140], [140, 92, 190], [196, 150, 236]], g: .7, s: .2 + i * .5, k: 1.25, a: F * (.5 + .25 * I), d: [34 + 14 * I, 17, A.h / 2 + 14, i ? 5 : -5]}); }
  if (T.rain) { const c = spot3(cam.lw / 2, cam.lh / 2), k = T.rain * (.55 + .45 * I) * F, q = [[60, 84, 130], [120, 150, 200], [196, 214, 244]]; P3.vol('rain', c[0], c[1], 0, 420, {c: q, d: [170, .09 + .13 * k, 3 + I, .1 + .1 * I], a: F}); P3.mark('drops', c[0], c[1], 420, {c: q, k: .25 + .4 * k, a: F, reach: 70}); }
  if (BF.bolt) { const b = BF.bolt, u = b.t, f = u < .05 ? 1 : u < .09 ? .25 : u < .14 ? .8 : Math.max(0, .8 - (u - .14) * 2.4), v = BF.theme === 'rot';
    if (!b.w) { b.w = spot3(b.seg[0][0], cam.lh * (v ? .02 : rnd(.05, .4))); b.d = [rnd(-60, 60), rnd(-30, 30)]; b.q = Math.random(); b.h = [70, 130].map(h => [h, rnd(-70, 70), rnd(-26, 26)]); if (!v) { P3.burst(b.w[0], b.w[1], 2, 16, {c: P3.PAL.water, v: 60, up: 150, l: .8}); BF.rg = {p: b.w, t: 0}; } }
    if (f > 0) { const c = v ? [[92, 50, 190], [150, 116, 255], [226, 210, 255]] : [[70, 100, 210], [140, 176, 255], [230, 240, 255]], at = h => [b.w[0] + b.d[0] * h / 260, b.w[1] + b.d[1] * h / 260];
      if (u < .24) { P3.vol('beam', b.w[0] + b.d[0], b.w[1] + b.d[1], 260, 2.6, {c, g: 1, a: f, s: b.q, e: [.6], jag: 26, to: [b.w[0], b.w[1], 0]}); for (const [h, x, y] of b.h) { const q = at(h); P3.vol('beam', q[0], q[1], h, 1.5, {c, g: 1, a: f, s: b.q + h, e: [.3], jag: 12, to: [q[0] + x, q[1] + y, h * .45]}); } }
      P3.light(b.w[0], b.w[1], 60, v ? 260 : 340, v ? 5 : 1, f * F); } }
  if (BF.rg) { const g = BF.rg; g.t += .016; if (g.t > .9) BF.rg = null; else P3.mark('ripple', g.p[0], g.p[1], 34, {c: 'water', k: g.t / .9, a: 1 - g.t / .9}); } }
/* the picture's shake, for a place's shake() (w3d.js moves the whole of it; the sea has a kick of its own) */
BF.shake3 = () => { if (!BF.live || BF.shk <= 0) return null; const a = Math.max(1, Math.round(BF.shkA * Math.min(1, BF.shk / .12))); return [Math.round(rnd(-a, a)), Math.round(rnd(-a, a))]; };
function addFire(x, y, sz, o) { if (BF.fires.length >= CAP.fires) return null; const T = BF.T, f = Object.assign({x, y, sz: sz | 0, kind: T.fire, water: T.water, map: false, th: 0, lit: false, on: 0, life: Infinity, t: 0, seed: Math.random(), emA: 0, smA: 0, dsz: -1}, o || {}); BF.fires.push(f); return f; }

BF.start = o => { o = o || {}; const T = THEME[o.theme] || THEME.fire, was = BF.live; BF.theme = THEME[o.theme] ? o.theme : 'fire'; BF.T = T; BF.owner = o.owner || null; BF.arena = o.arena || null; BF.ok = typeof o.ok === 'function' ? o.ok : null;
  BF.I0 = cl(o.intensity == null ? .3 : o.intensity, 0, 1); BF.bossF = 1; if (!was) { BF.I = BF.I0; BF.hpF = BF.hpS = 1; BF.red = 0; BF.fl = 0; BF.shk = 0; }
  BF.fires.length = 0; BF.em.length = 0; BF.sm.length = 0; BF.ash.length = 0; BF.spr.length = 0; BF.spl.length = 0; BF.bolt = null; BF.flash = 0; BF.boltT = T.bolt ? rnd(2.5, 5) : 1e9;
  const F = o.fires || [], n = F.length, first = Math.max(1, Math.ceil(n * .4));
  F.forEach((p, i) => { const q = Array.isArray(p) ? {x: p[0], y: p[1], sz: p[2] == null ? 1 : p[2]} : Object.assign({sz: 1}, p); addFire(q.x, q.y, q.sz, Object.assign(q, {map: true, th: i < first ? 0 : .22 + (i - first) / Math.max(1, n - first) * .6, lit: false, kind: q.kind || T.fire, water: q.water == null ? T.water : q.water})); });
  BF.fires.forEach((f, i) => { f.delay = f.th === 0 ? .15 + i * .22 : 0; });   // the first ones catch one after another as the fight opens
  BF.on = true; BF.live = true; BF.fade = was ? BF.fade : 0; BF.stopping = false; auStart(); return BF; };
BF.stop = now => { if (!BF.live) return; BF.on = false; BF.stopping = true; if (now) { BF.live = false; BF.fade = 0; BF.fires.length = 0; BF.em.length = 0; BF.sm.length = 0; BF.ash.length = 0; BF.spr.length = 0; BF.spl.length = 0; BF.shk = 0; } auStop(!!now); };
BF.hp = f => { if (!BF.on) return; f = cl(+f || 0, 0, 1); if (f < BF.hpF - .004) { BF.red = .45; BF.hurtK = Math.min(1, (BF.hpF - f) * 4 + .4); } BF.hpF = f; };
BF.boss = f => { if (!BF.on) return; BF.bossF = cl(+f || 0, 0, 1); };
BF.hit = (kind, x, y, o) => { if (!BF.live) return; o = o || {}; const big = kind === 'big', th = BF.theme;
  if (o.shake !== false) { BF.shk = Math.max(BF.shk, big ? .32 : .14); BF.shkA = Math.max(BF.shk > 0 ? BF.shkA : 0, big ? 2 : 1); if (typeof sea3 === 'function' && sea3() && WL.me && WL.me.loc === SEA) OC.kick = Math.max(OC.kick || 0, big ? 2.4 : 1.1); }
  BF.fl = Math.max(BF.fl, big ? .5 : .16); BF.flCol = th === 'rot' ? '220,170,255' : th === 'fire' ? '255,210,150' : '225,235,255'; if (big) BF.freeze = Math.max(BF.freeze, .05);
  if (x == null) return; const P = PAL[BF.T.fire], n = big ? 30 : 12;
  for (let i = 0; i < n && BF.em.length < CAP.em; i++) { const a = rnd(-Math.PI, 0), v = rnd(30, big ? 130 : 80); em({x: x + rnd(-4, 4), y, z: rnd(2, 10), vx: Math.cos(a) * v, vy: Math.sin(a) * v * .3, vz: -Math.sin(a) * v * .8 + 20, t: 0, l: rnd(.6, 1.5), g: 60, P: P.em}); }
  if (BF.T.spray && BF.T.water) spray(x, y, big ? 16 : 7);
  if (big && o.fire !== false && BF.on && Math.random() < .3 + .45 * BF.I) catchAt(x + rnd(-10, 10), y + rnd(-6, 6), Math.random() < .3 + BF.I * .4 ? 1 : 0); };
function catchAt(x, y, sz) { const A = BF.arena; if (A && (x < A.x || y < A.y || x > A.x + A.w || y > A.y + A.h)) return null; if (BF.T.water && typeof seaMode === 'function' && typeof SEA !== 'undefined' && WL && WL.me && WL.me.loc === SEA && seaMode(x, y) !== 'swim') return null;
  if (!BF.T.water && BF.ok && !BF.ok(x, y)) return null; if (BF.fires.filter(f => !f.map).length >= CAP.temp) return null; for (const f of BF.fires) { const p = fireAt(f); if (Math.hypot(p[0] - x, p[1] - y) < 14) return null; }
  const f = addFire(x, y, sz, {life: rnd(7, 13) * (BF.T.water ? 1.5 : 1), lit: true, on: 0}); if (f) { ign(f); } return f; }
function ign(f) { const p = fireAt(f), P = PAL[f.kind]; for (let i = 0; i < 10 && BF.em.length < CAP.em; i++) em({x: p[0] + rnd(-3, 3), y: p[1], z: rnd(1, 6), vx: rnd(-25, 25), vy: 0, vz: rnd(30, 70), t: 0, l: rnd(.5, 1.1), g: 30, P: P.em});
  if (onScr(p[0], p[1], 30) && typeof sfx === 'function') sfx('bfx_ignite'); }
function spray(x, y, n) { if (fx3()) { P3.burst(x, y, 1, Math.min(9, Math.ceil(n * .6)), {c: P3.PAL.water, v: 34, up: 95, l: .7, b: 0}); return; } for (let i = 0; i < n && BF.spr.length < CAP.spr; i++) { const a = rnd(-Math.PI * .85, -Math.PI * .15), v = rnd(30, 80); BF.spr.push({x: x + rnd(-5, 5), y, z: 1, vx: Math.cos(a) * v * .6, vz: -Math.sin(a) * v, t: 0, l: rnd(.4, .8)}); } }
const onScr = (x, y, pad) => in3() ? (aim3(), (p => p[0] > -pad && p[0] < cam.lw + pad && p[1] > -pad && p[1] < cam.lh + pad * 2)(pt(x, y, 0))) : typeof cam !== 'undefined' && x > cam.x - pad && x < cam.x + cam.lw + pad && y > cam.y - pad && y < cam.y + cam.lh + pad * 2;

/* ---------- each frame (the first call of a frame runs it) ---------- */
function tick() { const now = performance.now(); if (BF.tf === BF.frame && now - BF.tl < 30) return; BF.tf = BF.frame; let dt = Math.min(.05, Math.max(0, (now - (BF.tl || now)) / 1000)); BF.tl = now;
  const T = BF.T; if (!T) return;
  BF.fade = cl(BF.fade + (BF.stopping ? -dt / .7 : dt / .5), 0, 1); if (BF.stopping && BF.fade <= 0) { BF.stop(true); return; }
  BF.shk = Math.max(0, BF.shk - dt); BF.red = Math.max(0, BF.red - dt); BF.fl = Math.max(0, BF.fl - dt * 12); BF.flash = Math.max(0, BF.flash - dt);
  if (BF.freeze > 0) { BF.freeze -= dt; dt = 0; }
  BF.hpS += (BF.hpF - BF.hpS) * Math.min(1, dt * (BF.hpF < BF.hpS ? 6 : 1.5));
  const want = cl(BF.I0 + (1 - BF.bossF) * (1 - BF.I0 * .4), 0, 1); BF.I += (want - BF.I) * Math.min(1, dt * .8); const I = BF.I, sp = .6 + .8 * I;
  // the fires: catch as the intensity reaches them, burn, gutter out; embers and smoke off each
  for (let i = BF.fires.length - 1; i >= 0; i--) { const f = BF.fires[i]; f.t += dt;
    if (!f.lit && !BF.stopping) { if (f.delay > 0) f.delay -= dt; else if (I >= f.th) { f.lit = true; ign(f); } }
    if (f.lit) f.on = Math.min(1, f.on + dt * 2.2);
    if (f.water && f.lit && BF.clear && f.life - f.t > .6) { const p = fireAt(f); for (const q of BF.clear) if (Math.hypot(p[0] - q[0], (p[1] - q[1]) * 1.5) < q[2]) { f.life = f.t + .6; break; } }   // a hull ploughs through it: it gutters out
    const left = f.life - f.t; if (left <= 0) { const p = fireAt(f); smoke(p[0], p[1], 4, f.kind, 3); BF.fires.splice(i, 1); continue; }
    f.dsz = !f.lit ? -1 : f.on < .35 ? Math.max(0, f.sz - 1) : left < .4 ? f.sz - 2 : left < 1 ? f.sz - 1 : f.sz; if (BF.stopping && BF.fade < .5) f.dsz = Math.min(f.dsz, f.sz - 1);
    if (f.dsz < 0 || !dt || blocks(f)) continue; const p = fireAt(f), H = FSZ[f.dsz][1], W = FSZ[f.dsz][0];
    f.emA += dt * [3, 6, 10][f.dsz] * (.45 + I) * (onScr(p[0], p[1], 40) ? 1 : 0); while (f.emA > 1) { f.emA--; if (BF.em.length < CAP.em) em({x: p[0] + rnd(-W / 3, W / 3), y: p[1], z: H * rnd(.4, .9), vx: rnd(-8, 8), vy: 0, vz: rnd(16, 38), t: 0, l: rnd(1, 2.4), g: -4, sw: rnd(0, 6), P: PAL[f.kind].em}); }
    f.smA += dt * [.5, .9, 1.5][f.dsz] * (.6 + I * .6) * (onScr(p[0], p[1], 40) ? 1 : 0); while (f.smA > 1) { f.smA--; smoke(p[0] + rnd(-2, 2), p[1], H * .8, f.kind, 1); } }
  // late in a fight, small fires start by themselves where the fight allows
  if (!BF.stopping && BF.ok && BF.arena && !T.water && I > .55 && Math.random() < dt * (I - .5) * .7) { const A = BF.arena, x = A.x + Math.random() * A.w, y = A.y + Math.random() * A.h, m = typeof WL !== 'undefined' && WL.me;
    if (BF.ok(x, y) && !(m && Math.hypot(m.x - x, m.y - y) < 30)) catchAt(x, y, 0); }
  // particles
  for (let i = BF.em.length - 1; i >= 0; i--) { const e = BF.em[i]; e.t += dt; if (e.t >= e.l) { BF.em[i] = BF.em[BF.em.length - 1]; BF.em.pop(); continue; } e.vx *= 1 - dt * 1.4; e.vy *= 1 - dt * 2; e.vz -= e.g * dt; e.x += (e.vx + (e.sw ? Math.sin(e.t * 5 + e.sw) * e.sw : 0)) * dt; e.y += e.vy * dt; e.z += e.vz * dt; if (e.z < 0) { e.z = 0; e.vz = 0; e.vx *= .5; } }
  for (let i = BF.sm.length - 1; i >= 0; i--) { const s = BF.sm[i]; s.t += dt; if (s.t >= s.l) { BF.sm[i] = BF.sm[BF.sm.length - 1]; BF.sm.pop(); continue; } s.x += s.vx * dt; s.z += s.vz * dt; s.vz *= 1 - dt * .3; }
  for (let i = BF.spr.length - 1; i >= 0; i--) { const s = BF.spr[i]; s.t += dt; s.vz -= 220 * dt; s.x += s.vx * dt; s.z += s.vz * dt; if (s.t >= s.l || s.z < 0) { BF.spr[i] = BF.spr[BF.spr.length - 1]; BF.spr.pop(); } }
  for (let i = BF.spl.length - 1; i >= 0; i--) { const s = BF.spl[i]; s.t += dt; if (s.t > .16) { BF.spl[i] = BF.spl[BF.spl.length - 1]; BF.spl.pop(); } }
  if (in3()) { aim3(); const on = () => spot3(rnd(-10, cam.lw + 10), rnd(-10, cam.lh + 60));   /* (ash comes down out of the air, embers go up from the floor, wherever you look) */
    if (T.ash && !BF.stopping) { BF.amb += dt * 16 * (.45 + I) * T.ash; while (BF.amb > 1) { BF.amb--; if (fx3()) { const q = on(), z = rnd(50, 130), v = rnd(14, 24) * sp; P3.part(q[0], q[1], z, {vx: rnd(-7, 3), vy: -v, g: 0, l: z / v, f: .4, s: Math.random() < .25 ? 2 : 1, wob: 2, wa: 14, ph: rnd(0, 6), bias: 20, c: [[92, 76, 110], [136, 120, 152], [84, 62, 104]][Math.random() * 3 | 0]}); continue; } if (BF.ash.length < CAP.ash) { const q = on(); BF.ash.push({x: q[0], y: q[1], z: rnd(60, 150), vy: rnd(12, 24) * sp, vx: rnd(-7, 3), sw: rnd(0, 6), t: 0, c: Math.random() < .2 ? 2 : Math.random() < .5 ? 1 : 0}); } } }
    for (let i = BF.ash.length - 1; i >= 0; i--) { const a = BF.ash[i]; a.t += dt; a.z = (a.z || 0) - a.vy * dt; a.x += (a.vx + Math.sin(a.t * 1.7 + a.sw) * 6) * dt; if (a.z < 0 || a.t > 30) { BF.ash[i] = BF.ash[BF.ash.length - 1]; BF.ash.pop(); } }
    if (T.embers && !BF.stopping) { BF.amb += dt * 9 * (.35 + I); while (BF.amb > 1) { BF.amb--; if (BF.em.length < CAP.em) { const q = on(); em({x: q[0], y: q[1], z: 0, vx: rnd(-6, 10), vy: 0, vz: rnd(22, 48) * sp, t: 0, l: rnd(1.6, 3), g: -2, sw: rnd(2, 9), P: PAL.fire.em}); } } }
    if (T.spray && !BF.stopping && Math.random() < dt * .9 * T.spray * (.3 + I)) { const q = on(); spray(q[0], q[1], Math.round(rnd(6, 13))); }
    if (T.rain && !fx3() && !BF.stopping) { const k = T.rain * (.55 + .45 * I) * cam.lw * cam.lh / 2600; let a = dt * k; while (a > 0 && BF.spl.length < CAP.spl) { if (Math.random() < a) BF.spl.push({x: Math.round(rnd(0, cam.lw)), y: Math.round(rnd(cam.lh * .1, cam.lh)), t: 0}); a--; } } }
  else if (typeof cam !== 'undefined') {
    if (T.ash && !BF.stopping) { BF.amb += dt * 16 * (.45 + I) * T.ash; while (BF.amb > 1) { BF.amb--; if (BF.ash.length < CAP.ash) BF.ash.push({x: cam.x + rnd(-30, cam.lw + 30), y: cam.y - rnd(2, 20), vy: rnd(7, 15) * sp, vx: rnd(-7, 3), sw: rnd(0, 6), t: 0, c: Math.random() < .2 ? 2 : Math.random() < .5 ? 1 : 0}); } }
    for (let i = BF.ash.length - 1; i >= 0; i--) { const a = BF.ash[i]; a.t += dt; a.y += a.vy * dt; a.x += (a.vx + Math.sin(a.t * 1.7 + a.sw) * 6) * dt; if (a.y > cam.y + cam.lh + 4 || a.t > 30) { BF.ash[i] = BF.ash[BF.ash.length - 1]; BF.ash.pop(); } }
    if (T.embers && !BF.stopping) { BF.amb += dt * 9 * (.35 + I); while (BF.amb > 1) { BF.amb--; if (BF.em.length < CAP.em) em({x: cam.x + rnd(0, cam.lw), y: cam.y + cam.lh + 6, z: 0, vx: rnd(-6, 10), vy: 0, vz: rnd(22, 48) * sp, t: 0, l: rnd(2.5, 5), g: -2, sw: rnd(2, 9), P: PAL.fire.em}); } }
    if (T.spray && !BF.stopping && Math.random() < dt * .9 * T.spray * (.3 + I)) spray(cam.x + rnd(10, cam.lw - 10), cam.y + rnd(cam.lh * .3, cam.lh - 10), Math.round(rnd(6, 13)));
    if (T.rain && !BF.stopping) { const k = T.rain * (.55 + .45 * I) * cam.lw * cam.lh / 2600; let a = dt * k; while (a > 0 && BF.spl.length < CAP.spl) { if (Math.random() < a) BF.spl.push({x: Math.round(rnd(0, cam.lw)), y: Math.round(rnd(cam.lh * .1, cam.lh)), t: 0}); a--; } } }
  // lightning: a flash, a bolt, the thunder after (the further off, the later)
  if (T.bolt && !BF.stopping) { BF.boltT -= dt * (.6 + I); if (BF.boltT <= 0) { BF.boltT = rnd(T.bolt[0], T.bolt[1]); bolt(); } }
  if (BF.bolt) { BF.bolt.t += dt; if (BF.bolt.t > .5) BF.bolt = null; }
  // the sickly flicker (rot) / the fires breathing (fire)
  BF.flkT -= dt; if (BF.flkT <= 0) { BF.flk = Math.random() < .3 + I * .4 ? rnd(.4, 1) : 0; BF.flkT = BF.flk ? rnd(.05, .2) : rnd(.15, 1.2) / (.5 + I); }
  // the heartbeat: under .35 health, quicker the lower you are
  if (BF.on && BF.hpS < .36 && BF.hpF > 0) { const k = (.36 - BF.hpS) / .36, per = 60 / (66 + 74 * k); BF.beatT += dt; if (BF.beatT >= per) { BF.beatT = 0; if (typeof sfx === 'function') sfx('bfx_heart'); } BF.beat = BF.beatT / per; } else { BF.beat = 1; BF.beatT = 0; }
  // fire crackle, quietly, while a fire is on screen
  // the fires' sound: one soft fire bed (bossFx.fireLoop), louder the more fires are on screen and the hotter the fight (7 Dec: the old clicky crackle is gone)
  { let n = 0; for (const f of BF.fires) if (f.dsz >= 0 && !blocks(f)) { const p = fireAt(f); if (onScr(p[0], p[1], 20)) n += f.dsz + 1; } BF.fireLoop('bossfx', BF.stopping ? 0 : Math.min(1, n / 6) * BF.fade, I); }
  auTick(); }
function smoke(x, y, z, kind, n) { if (fx3()) { const C = RGB(PAL[kind].smoke); for (let i = 0; i < n; i++) { const l = rnd(1.6, 2.6); P3.part(x + rnd(-2, 2), y, z + rnd(0, 3), {vx: rnd(3, 9), vy: rnd(11, 18), g: 0, drag: .25, l, f: .9, s: 2, grow: rnd(2, 4), soft: 1, mix: .7, bias: 20, c: C[Math.random() * 3 | 0]}); } return; } for (let i = 0; i < n && BF.sm.length < CAP.sm; i++) BF.sm.push({x: x + rnd(-2, 2), y, z: z + rnd(0, 3), vx: rnd(3, 9) * (BF.theme === 'rot' ? -1 : 1), vz: rnd(9, 16), t: 0, l: rnd(2.2, 3.8), r0: rnd(1.5, 3), k: kind}); }
function bolt() { if (typeof cam === 'undefined') return; const W = cam.lw, H = cam.lh, r = Math.random; let x = W * rnd(.12, .88), y = -2; const seg = [[x, y]], end = H * (BF.theme === 'rot' ? rnd(.08, .17) : rnd(.3, .62)), br = [];   // (rot: far off, in the sky over the ship)
  while (y < end) { y += rnd(3, 6); x += rnd(-4, 4); seg.push([x, y]); if (r() < .12 && br.length < 2) { let bx = x, by = y; const b = [[bx, by]], d = r() < .5 ? -1 : 1; for (let j = 0; j < 5; j++) { by += rnd(2, 5); bx += d * rnd(1, 4); b.push([bx, by]); } br.push(b); } }
  BF.bolt = {t: 0, seg, br}; BF.flash = .45; const far = rnd(.15, 1.4); if (typeof sfx === 'function') setTimeout(() => { if (BF.live) sfx(far < .45 ? 'bfx_crack' : 'bfx_thunder'); }, far * 1000); }

/* ---------- drawing ---------- */
function fireDraw(f, t) { if (f.dsz < 0) return; const p = fireAt(f), sx = X(p[0]), sy = Y(p[1]); if (sx < -24 || sx > cam.lw + 24 || sy < -4 || sy > cam.lh + 40) return;
  const fr = flames(f.kind, f.dsz), im = fr[Math.floor(t / 85 + f.seed * 6) % 6], w = im.width, h = im.height, bob = f.water ? Math.round(Math.sin(t / 420 + f.seed * 9)) : 0; lx.globalAlpha = BF.fade;
  if (f.water) { const b = bed(f.kind, f.dsz, true, 0); lx.drawImage(b, sx - (b.width >> 1), sy - 3 + bob); lx.fillStyle = '#d8f0ff'; const n = 4 + f.dsz * 2; for (let i = 0; i < n; i++) { const a = i / n * TAU + t / 600; lx.fillRect(Math.round(sx + Math.cos(a) * (b.width / 2 + 1)), Math.round(sy + Math.sin(a) * 2), 1, 1); } }
  else { const s = scorch(f.dsz); lx.drawImage(s, sx - (s.width >> 1), sy - 3); const b = bed(f.kind, f.dsz, false, Math.floor(t / 230 + f.seed * 4) % 2); lx.drawImage(b, sx - (b.width >> 1), sy - 2); }
  const gl = glow(f.kind, [18, 26, 36][f.dsz] * (f.water ? .8 : 1) | 0), fk = .85 + .15 * Math.sin(t / 97 + f.seed * 20) * Math.sin(t / 41 + f.seed * 7);   // its light on the ground round it
  lx.globalCompositeOperation = 'lighter'; lx.globalAlpha = BF.fade * f.on * (.32 + .12 * BF.I) * fk; lx.drawImage(gl, sx - (gl.width >> 1), sy - Math.round(h * .3) - (gl.height >> 1)); lx.globalCompositeOperation = 'source-over'; lx.globalAlpha = BF.fade;
  lx.drawImage(im, sx - (w >> 1), sy - h + (f.water ? -1 : 0) + bob); lx.globalAlpha = 1; }
const GLOW = {};   // a fire's light: a soft round glow painted at art size (so it is chunky pixels on screen), added on
function glow(kind, r) { const k = kind + r; if (GLOW[k]) return GLOW[k]; const n = 2 * r, c = can(n, n), g = c.getContext('2d'), gr = g.createRadialGradient(r, r, 0, r, r, r), col = PAL[kind].light;
  gr.addColorStop(0, `rgba(${col},1)`); gr.addColorStop(.35, `rgba(${col},.45)`); gr.addColorStop(1, `rgba(${col},0)`); g.fillStyle = gr; g.fillRect(0, 0, n, n); return GLOW[k] = c; }
BF.objs = out => { if (!BF.live || !out) return; tick(); const t = performance.now(); BF.objF = BF.frame;
  if (fx3()) { aim3(); fires3(t); return; }
  const w3 = in3(); BF.fires.forEach(f => { if (f.dsz < 0 || w3 && blocks(f)) return; const p = fireAt(f); if (w3 && !onScr(p[0], p[1], 50)) return; out.push({img: BLANK, x: -9999, y: -9999, base: p[1] + (f.water ? -2 : 0), ...(w3 ? {glow: true, w3k: f, w3b: [p[0] - 40, p[1] - 56, 80, 84]} : {}), after() { const a = performance.now(); fireDraw(f, t); BF.msF += performance.now() - a; }}); }); };
// whole-art-pixel rows of the finished picture slid sideways: the air above a fire wobbles
const SHC = can(8, 8), SHX = SHC.getContext('2d');   // (the patch is copied out once, then its rows laid back shifted: never the canvas onto itself row by row)
function shimmer(x, y, w, h, t, s) { const L = lx.canvas, k = cam.hi ? S : 1; if (x < 0 || y < 0 || x + w > cam.lw || y + h > cam.lh) return; const W = w * k, H = h * k;
  if (SHC.width < W || SHC.height < H) { SHC.width = Math.max(SHC.width, W); SHC.height = Math.max(SHC.height, H); } SHX.clearRect(0, 0, W, H); SHX.drawImage(L, x * k, y * k, W, H, 0, 0, W, H);
  lx.save(); lx.setTransform(1, 0, 0, 1, 0, 0); lx.globalAlpha = 1;
  for (let r = 0; r < h; r++) { const o = Math.round(Math.sin(t / 120 + r * .9 + s) * (r < h * .35 ? .4 : .75)); if (!o) continue; lx.drawImage(SHC, 0, r * k, W, k, (x + o) * k, (y + r) * k, W, k); } lx.restore(); }
function drawWorld(t) { const T = BF.T, F = BF.fade, W = cam.lw, H = cam.lh, I = BF.I;
  const w3 = in3(), r3 = fx3(); if (w3) aim3(); if (r3) { for (const e of BF.em) em3(e); for (const q of BF.spr) P3.part(q.x, q.y, 1, {vx: q.vx, vy: q.vz * 1.2, g: 220, l: q.l, c: Math.random() < .5 ? [244, 251, 255] : [168, 200, 232]}); BF.em.length = BF.spr.length = BF.sm.length = BF.ash.length = 0; world3(t); } if (BF.objF !== BF.frame && !w3) for (const f of BF.fires) fireDraw(f, t);   // (the fight did not sort them in)
  // the fires' light on the ground and on whoever stands near
  // (each fire's light is stamped in fireDraw, UNDER its flame, so the flame keeps its colours)
  // heat shimmer over the bigger fires
  if (T.shimmer && !w3) for (const f of BF.fires) { if (f.dsz < 1) continue; const p = fireAt(f), w = FSZ[f.dsz][0] + 6, h = 12; shimmer(X(p[0]) - (w >> 1), Y(p[1]) - FSZ[f.dsz][1] - h + 3, w, h, t, f.seed * 9); }
  // smoke
  lx.globalAlpha = F; for (const s of BF.sm) { const u = s.t / s.l, r = Math.round(s.r0 + u * 4.5), im = puff(Math.max(1, Math.min(8, r)), s.k, u < .35 ? 0 : u < .7 ? 1 : 2); const q = pt(s.x, s.y, s.z); lx.drawImage(im, q[0] - r, q[1] - r); }
  // embers: hot when young, cooling to dark red; they wink
  for (const e of BF.em) { const u = e.t / e.l, P = e.P, c = P[Math.min(4, Math.floor(u * 4.6))]; if (u > .5 && ((e.t * 13 + e.x) | 0) % 3 === 0) continue; lx.fillStyle = c; const [x, y] = pt(e.x, e.y, e.z); lx.fillRect(x, y, 1, 1); if (u < .25 && e.vz > 30) lx.fillRect(x, y + 1, 1, 1); }
  // fog / smoke banks, rolling across (two layers, a third late in the fight)
  if (T.fog && !r3) { const tt = t / 1000, ky = typeof cam.y === 'number' ? cam.y : 0, sp = .6 + .9 * I, sets = T.fog === 'rot' ? [[.62, 7, .3, 11], [.06, -4.5, .24, 23], [.84, 11, .24, 37]] : [[-.1, 5, .32, 51], [.7, -3, .18, 61]];
    if (!w3) sets.forEach(([fy, v, a, sd], i) => { if (i === 2 && I < .55) return; const tex = fogTex(T.fog, sd), off = Math.round(((-cam.x * (.35 + i * .15) + tt * v * sp) % 256 + 256) % 256), y = Math.round(H * fy + Math.sin(tt * .23 + i) * 5 - (ky * .05 % 8));
      lx.globalAlpha = a * F * (i === 2 ? (I - .55) / .45 : 1) * (T.fog === 'rot' ? 1.25 + .35 * I : 1); for (let x = off - 256; x < W; x += 256) lx.drawImage(tex, x, y); });
    // (3 Dec, HA) rot: walls of fog piled up at the arena's two sides, rolling and lumpy, thicker as the fight goes on
    if (T.edge) { const sh = Math.round(30 - 18 * I);   // (pushed out past the screen edge early on; it creeps in as he weakens)
      for (let s = 0; s < 2; s++) { const tex = edgeTex(T.fog, 71 + s * 6, s), yo = Math.round(((tt * (s ? 7 : -6) + ky * .3) % 128 + 128) % 128), wob = Math.round(Math.sin(tt * .6 + s * 2) * 3);
        lx.globalAlpha = F * (.72 + .2 * I); for (let y = yo - 128; y < H; y += 128) lx.drawImage(tex, s ? W - tex.width + sh + wob : -sh + wob, y); } } }
  lx.globalAlpha = F;
  // falling ash
  if (BF.ash.length) { const C = ['#5c4c6e', '#887898', '#3a2c4a']; for (let c = 0; c < 3; c++) { lx.fillStyle = C[c]; for (const a of BF.ash) if (a.c === c) { const [x, y] = pt(a.x, a.y, a.z); lx.fillRect(x, y, c === 1 && (a.t * 4 | 0) % 2 ? 2 : 1, 1); } } }
  // rain: two sheets of slanted streaks (a moving pattern, no particles), splashes where it lands
  if (T.rain && !r3) { const tt = t / 1000, k = T.rain * (.55 + .45 * I), sp = 1 + I * .5;
    lx.fillStyle = 'rgba(170,190,235,.28)'; let n = Math.round(W * H / 700 * k); for (let i = 0; i < n; i++) { const h = (i * 7919) % 997, x = Math.round(((h * 13 + tt * 70 * sp) % (W + 40)) - 20), y = Math.round(((h * 31 + tt * 300 * sp) % (H + 40)) - 20); lx.fillRect(x, y, 1, 3); }
    lx.fillStyle = 'rgba(215,228,255,.5)'; n = Math.round(W * H / 1500 * k); for (let i = 0; i < n; i++) { const h = (i * 4801 + 13) % 991, x = Math.round(((h * 17 + tt * 120 * sp) % (W + 40)) - 20), y = Math.round(((h * 29 + tt * 520 * sp) % (H + 40)) - 20); lx.fillRect(x, y, 1, 3); lx.fillRect(x - 1, y + 3, 1, 3); }
    lx.fillStyle = 'rgba(220,235,255,.6)'; for (const s of BF.spl) { const o = s.t < .08 ? 0 : 1; lx.fillRect(s.x - 1 - o, s.y - o, 1, 1); lx.fillRect(s.x + 1 + o, s.y - o, 1, 1); if (!o) lx.fillRect(s.x, s.y, 1, 1); } }
  // spray
  if (BF.spr.length) { for (const s of BF.spr) { lx.fillStyle = s.t / s.l < .5 ? '#f4fbff' : '#a8c8e8'; const q = pt(s.x, s.y, s.z); lx.fillRect(q[0], q[1], 1, 1); } }
  lx.globalAlpha = 1; }
function drawScreen(t) { const T = BF.T, F = BF.fade, W = cam.lw, H = cam.lh, I = BF.I, th = BF.theme;
  // the theme's colour of light
  const w3 = in3(); if (w3) ;   /* (nothing over the whole 3D picture) */
  else if (th === 'rot') { lx.globalCompositeOperation = 'multiply'; lx.globalAlpha = (.16 + .1 * I) * F; lx.fillStyle = '#c8b0ec'; lx.fillRect(0, 0, W, H);
    lx.globalCompositeOperation = 'lighter'; lx.globalAlpha = F * (.03 + .05 * BF.flk); lx.fillStyle = BF.flk > .7 ? '#4c8a2a' : '#5a2a7a'; lx.fillRect(0, 0, W, H); }
  else if (th === 'fire') { lx.globalCompositeOperation = 'lighter'; lx.globalAlpha = F * (.035 + .045 * BF.flk * I); lx.fillStyle = '#ff6a1e'; lx.fillRect(0, 0, W, H); }
  else { lx.globalCompositeOperation = 'multiply'; lx.globalAlpha = F * (th === 'storm' ? .2 + .12 * I : .1 + .08 * I); lx.fillStyle = '#a6b2d8'; lx.fillRect(0, 0, W, H); }
  lx.globalCompositeOperation = 'source-over'; lx.globalAlpha = 1;
  // lightning: the sky flashes twice, the bolt (pixels: a white core, a violet edge)
  if (BF.bolt) { const u = BF.bolt.t, f = u < .05 ? 1 : u < .09 ? .25 : u < .14 ? .8 : Math.max(0, .8 - (u - .14) * 2.4); lx.globalAlpha = (th === 'rot' ? .14 : .4) * (fx3() ? .3 : 1) * f * f * F; lx.fillStyle = th === 'rot' ? '#d8c8ff' : '#e6e8ff'; lx.fillRect(0, 0, W, H); lx.globalAlpha = F;
    if (u < .22 && !fx3()) { const ln = (P, w) => { for (let i = 1; i < P.length; i++) { const [x0, y0] = P[i - 1], [x1, y1] = P[i], n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))); for (let j = 0; j <= n; j++) { const x = Math.round(x0 + (x1 - x0) * j / n), y = Math.round(y0 + (y1 - y0) * j / n); lx.fillStyle = '#9c90ff'; lx.fillRect(x - 1, y, w + 2, 1); lx.fillStyle = '#ffffff'; lx.fillRect(x, y, w, 1); } } };
      ln(BF.bolt.seg, 1); for (const b of BF.bolt.br) ln(b, 1); }
    lx.globalAlpha = 1; }
  // low health: colour drains away, the red edges creep in, beat, and crack into veins
  const hp = BF.hpS, sev = cl((.6 - hp) / .6, 0, 1), low = cl((.3 - hp) / .3, 0, 1);
  if (low > 0 && !w3) { lx.globalCompositeOperation = 'saturation'; lx.globalAlpha = (.06 + .14 * low) * F; lx.fillStyle = '#808080'; lx.fillRect(0, 0, W, H); lx.globalCompositeOperation = 'source-over'; lx.globalAlpha = 1; }
  const b = BF.beat, pulse = low > 0 ? Math.max(Math.exp(-b * 12), b > .2 ? .7 * Math.exp(-(b - .2) * 12) : 0) : 0, hurt = BF.red > 0 ? BF.red / .45 : 0;
  let L = Math.round(sev * (NL - 2)) + (pulse > .5 ? 1 : 0) + Math.round(hurt * 2 * (BF.hurtK || 1));
  if (L > 0) { vgSize(W, H); L = cl(L, 0, NL - 1); lx.globalAlpha = (.4 + .07 * pulse + .1 * hurt) * F; lx.drawImage(vgLevel(L), 0, 0);
    if (hp < .2) { lx.globalAlpha = .6 * F; lx.drawImage(vgVeins(cl(Math.round((.2 - hp) / .2 * 7), 1, 7)), 0, 0); } lx.globalAlpha = 1; }
  // (a hurt shows as the red band flaring at the edges, never a wash over the whole picture)
  if (BF.fl > 0) { lx.globalAlpha = Math.min(.2, BF.fl * .4) * F;   /* a big hit: one or two frames of a thin flash */ lx.fillStyle = `rgb(${BF.flCol})`; lx.fillRect(0, 0, W, H); lx.globalAlpha = 1; }
  // (build the other red levels a few per frame, so none is made in a frame that matters)
  if (VG.w) for (let i = 0, n = 0; i < NL && n < 1; i++) if (!VG.lv[i]) { vgLevel(i); n++; } }
BF.draw = layer => { if (!BF.live || typeof cam === 'undefined' || typeof lx === 'undefined') return; const a = performance.now(); tick(); if (!BF.live) return; const t = performance.now();
  if (in3()) { const c = [cam.x, cam.y], T0 = lx.getTransform(); W3D.whole(); try { if (layer !== 'screen') drawWorld(t); if (layer !== 'world') drawScreen(t); } catch (e) { console.error('bossFx', e); } cam.x = c[0]; cam.y = c[1]; lx.setTransform(T0); lx.globalAlpha = 1; lx.globalCompositeOperation = 'source-over'; BF.msF += performance.now() - a; return; }
  try { if (layer !== 'screen') drawWorld(t); if (layer !== 'world') drawScreen(t); } catch (e) { console.error('bossFx', e); } lx.globalAlpha = 1; lx.globalCompositeOperation = 'source-over';
  BF.msF += performance.now() - a; };
/* (3 Dec, HA) bossFx.light(): for a fight that darkens its own picture after the scene (blight.js: a night tint and a vignette): the fires are
   lights, so after that darkening their glow is laid on again (added) and the flames are lifted back to their own colours, embers too. */
BF.light = () => { if (!BF.live || in3() || typeof cam === 'undefined' || typeof lx === 'undefined') return; const a = performance.now(), t = a, F = BF.fade, I = BF.I;
  for (const f of BF.fires) { if (f.dsz < 0 || f.water) continue; const p = fireAt(f), sx = X(p[0]), sy = Y(p[1]); if (sx < -40 || sx > cam.lw + 40 || sy < -10 || sy > cam.lh + 50) continue;
    const fr = flames(f.kind, f.dsz), im = fr[Math.floor(t / 85 + f.seed * 6) % 6], h = im.height, fk = .85 + .15 * Math.sin(t / 97 + f.seed * 20) * Math.sin(t / 41 + f.seed * 7), gl = glow(f.kind, [24, 34, 46][f.dsz]);
    lx.globalCompositeOperation = 'lighter'; lx.globalAlpha = F * f.on * (.3 + .14 * I) * fk; lx.drawImage(gl, sx - (gl.width >> 1), sy - Math.round(h * .25) - (gl.height >> 1));   // its light pooled on the planks
    lx.globalAlpha = F * f.on * .55; lx.drawImage(im, sx - (im.width >> 1), sy - h); }
  lx.globalCompositeOperation = 'lighter'; lx.globalAlpha = F * .7; for (const e of BF.em) { const u = e.t / e.l; if (u > .6) continue; lx.fillStyle = e.P[Math.min(4, Math.floor(u * 4.6))]; lx.fillRect(X(e.x), Y(e.y) - Math.round(e.z), 1, 1); }
  lx.globalCompositeOperation = 'source-over'; lx.globalAlpha = 1; BF.msF += performance.now() - a; };
BF.frozen = () => BF.freeze > 0;

/* ---------- the shake, the frame clock, the cost: present() wrapped ---------- */
if (typeof present === 'function' && !present.bfx) { const pr = present; present = function () { const BF = window.bossFx; let ox = 0, oy = 0;
    if (BF.live && BF.shk > 0 && typeof cam !== 'undefined') { const a = Math.max(1, Math.round(BF.shkA * Math.min(1, BF.shk / .12))); ox = Math.round(rnd(-a, a)); oy = Math.round(rnd(-a, a)); cam.fx = (cam.fx || 0) + ox; cam.fy = (cam.fy || 0) + oy; }
    try { return pr.apply(this, arguments); } finally { if (ox || oy) { cam.fx -= ox; cam.fy -= oy; } BF.frame++; if (BF.live && BF.msF) { BF.ms += BF.msF; BF.msN++; BF.msMax = Math.max(BF.msMax, BF.msF); } BF.msF = 0; } }; present.bfx = true; }
/* ================= THE BOSS BAR (3 Dec 2026, his ask: "make the health bars look better. right now its the name really small at the top with a very
   thin bar. make these look a lot nicer across anywhere these are used") =================
   ONE bar for every boss and duel, in the game's own UI look (his navy #2a2346 panels, the dark outline #181425 with stepped corners, gold trim):
   a name plate with the boss's NAME big in the game's font (Pixelify Sans, outlined), a THICK bar (bright fill, a darker shade, a highlight line),
   a pale DAMAGE CHIP that holds a moment after a hit and then drains, phase NOTCHES (gold ticks), a medallion with a little icon on the left, a gold
   finial on the right; it jolts on a big hit and the fill flashes; under 25% it throbs.
   The bar's picture is drawn at the game's own pixel size (a small canvas, CSS-scaled so one of its pixels is exactly one art pixel on screen);
   only the name is text. It sits in #townHud, centred over the game, just under the top buttons (o.below: art px lower, e.g. under the hearts).
     bossFx.bar({name, theme, icon, phases, hp, max, below})   show it (theme: 'crystal' | 'rot' | 'rotmon' | 'kraken' | 'isla' | any '#rrggbb';
                                         icon: 'crab' | 'skull' | 'rot' | 'tentacle' | 'ship' | 'heart'; phases: fractions where the fight changes)
     bossFx.barSet(hp, max)             each frame (or on change): hp / max, or a fraction with no max. Not set for ~1 s: it hides itself.
     bossFx.barHide()                   gone at once
     bossFx.barBottom()                 the art-pixel y just under it (null when hidden): for a HUD drawn below it
   THE SMALL BARS over ships and arms: bossFx.mini(wx, wy, frac, colour, key) draws a chunky outlined one into the game (key: any object, for its
   own damage chip); bossFx.youBar(x, y, w, frac, key) is a player's health bar drawn into the game (heart medallion, same bar). */
const UI = {out: '#181425', nv: '#2a2346', nv2: '#1b1532', nv3: '#3d3466', trk: '#110d20', gold: '#ffd25e', goldD: '#b07a1e', goldL: '#fff4b8'};
const mixc = (h, t, k) => '#' + rgb(h).map((v, i) => Math.round(v + (rgb(t)[i] - v) * k).toString(16).padStart(2, '0')).join('');
const BTH = {crystal: '#b45cff', rot: '#a043d8', rotmon: '#7cc23c', kraken: '#2fb39a', isla: '#e43b44', you: '#e43b44', ally: '#5fc46f', foe: '#e43b44'}, THC = {};
const thOf = c => { c = BTH[c] || (/^#[0-9a-f]{6}$/i.test(c || '') ? c : '#e43b44'); return THC[c] || (THC[c] = {n: c, l: mixc(c, '#ffffff', .42), d: mixc(c, '#000000', .42), c: mixc(c, '#ffffff', .72), t: mixc(c, '#ffffff', .78)}); };
// the bar itself, into any canvas, in its pixels: outline with stepped corners, a dark track, the chip, the fill (highlight row, a lit left edge, a two-row
// shade, glints, a dark leading edge), phase notches (o.ticks: gold ticks on the frame too)
function barArt(g, x, y, w, h, f, chip, T, o) { o = o || {}; g.fillStyle = UI.out; g.fillRect(x + 1, y, w - 2, h); g.fillRect(x, y + 1, w, h - 2);
  const ix = x + 1, iy = y + 1, iw = w - 2, ih = h - 2, fw = Math.round(iw * cl(f, 0, 1)), cw = Math.round(iw * cl(chip, 0, 1));
  g.fillStyle = UI.nv2; g.fillRect(ix, iy, iw, ih); g.fillStyle = UI.trk; g.fillRect(ix, iy, iw, 1);
  if (cw > fw) { g.fillStyle = T.c; g.fillRect(ix + fw, iy, cw - fw, ih); g.fillStyle = T.l; g.fillRect(ix + fw, iy + ih - 1, cw - fw, 1); }
  if (fw > 0) { if (o.flash) { g.fillStyle = '#ffffff'; g.fillRect(ix, iy, fw, ih); }
    else { g.fillStyle = o.throb ? T.l : T.n; g.fillRect(ix, iy, fw, ih); g.fillStyle = o.throb ? T.c : T.l; g.fillRect(ix, iy, fw, 1); if (ih >= 4) g.fillRect(ix, iy + 1, 1, ih - 2);
      const sh = ih >= 6 ? 2 : 1; g.fillStyle = T.d; g.fillRect(ix, iy + ih - sh, fw, sh); if (fw > 2) g.fillRect(ix + fw - 1, iy, 1, ih);
      if (ih >= 6) { g.fillStyle = '#ffffff'; for (let px = ix + 3; px < ix + fw - 3; px += 10) g.fillRect(px, iy, 2, 1); } } }
  if (o.ph) for (const p of o.ph) { if (p <= 0 || p >= 1) continue; const px = ix + Math.round(iw * p); g.fillStyle = UI.out; g.fillRect(px, iy, 1, ih); if (o.ticks) { g.fillStyle = UI.gold; g.fillRect(px, y - 1, 1, 2); g.fillRect(px, y + h - 1, 1, 2); } } }
// a damage chip per thing: it holds .45 s after a drop, then drains
const CHIP = new Map();
function chipOf(key, f) { const now = performance.now(); let c = CHIP.get(key); if (!c) { c = {c: f, f, hold: 0, t: now}; CHIP.set(key, c); if (CHIP.size > 60) CHIP.delete(CHIP.keys().next().value); }
  const dt = Math.min(.25, (now - c.t) / 1000); c.t = now; if (f < c.f - .0005) c.hold = .45; c.f = f; if (f > c.c) c.c = f; else if ((c.hold -= dt) <= 0) c.c = Math.max(f, c.c - dt * .55); return c.c; }
// the little icons (l = the icon's colour), and the medallion they sit in
const ICO = {crab: ['l.......l', 'll.....ll', '.l.lll.l.', '..lllll..', '.lllllll.', 'l.l...l.l'], skull: ['.lllll.', 'lllllll', 'l..l..l', 'lllllll', '.ll.ll.', '.l.l.l.'],
  rot: ['..lll..', '.lllll.', 'll.l.ll', 'lllllll', 'l.lll.l', 'l.l.l.l', '..l.l..'], tentacle: ['..lll..', '.lllll.', '.l.l.l.', '.lllll.', 'l.l.l.l', 'l.l.l.l', '.l...l.'],
  ship: ['....l....', '...ll....', '..lll....', '.llll.l..', '....l.ll.', 'lllllllll', '.lllllll.', '..lllll..'], heart: ['ll.ll', 'lllll', 'lllll', '.lll.', '..l..']};
const MED = {};
function medal(th, icon, n) { const key = th + icon + n; if (MED[key]) return MED[key]; const T = thOf(th), c = can(n, n), g = c.getContext('2d'), m = (n - 1) / 2;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const r = Math.hypot(x - m, y - m), R = n / 2; if (r > R - .1) continue; g.fillStyle = r > R - 1.1 ? UI.out : r > R - 2.1 ? (x + y < n - 1 ? T.l : T.d) : r > R - 3.1 ? UI.gold : UI.nv2; if (r > R - 3.1 && r <= R - 2.1 && x + y >= n + 1) g.fillStyle = UI.goldD; g.fillRect(x, y, 1, 1); }
  const G = ICO[icon]; if (G) { const gx = Math.round(m - (G[0].length - 1) / 2), gy = Math.round(m - (G.length - 1) / 2); g.fillStyle = T.t; G.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] === 'l') g.fillRect(gx + i, gy + j, 1, 1); }); }
  return MED[key] = c; }
// the gold finial on the right end
function finial(g, x, y, h) { const m = (h - 1) / 2; for (let r = 0; r < h; r++) { const d = Math.abs(r - m), len = Math.max(1, Math.round(5 - d * .75)); g.fillStyle = UI.out; g.fillRect(x, y + r, len + 1, 1); if (len > 1) { g.fillStyle = r < m ? UI.goldL : r > m ? UI.goldD : UI.gold; g.fillRect(x, y + r, len - 1, 1); if (r === Math.round(m)) { g.fillStyle = UI.gold; g.fillRect(x, y + r, len - 1, 1); } } } }

const BAR_HUD = ['#menuBtn', '#top', '#townCodeBox', '#playersBtn', '#chatBtn', '#pqTop', '#pqBan', '#talkSkip', '#introSkip', '#mini'];   // (sideways: what the bar must not sit on)
const BAR = {el: null, on: false, f: 1, last: 0, shake: 0, flash: 0, name: '', th: 'isla', icon: '', ph: [], below: 0, sig: ''};
function barEl() { if (BAR.el) return BAR.el; const d = document.createElement('div'); d.id = 'bfBoss'; d.innerHTML = '<canvas></canvas><b></b>';
  const st = document.createElement('style'); st.textContent = '#bfBoss{position:absolute;z-index:8;display:none;pointer-events:none;transform:translateX(-50%)}#bfBoss.on{display:block}'
    + '#bfBoss canvas{display:block;image-rendering:pixelated;image-rendering:crisp-edges}#bfBoss b{position:absolute;left:0;right:0;text-align:center;font-family:"Pixelify Sans",system-ui,sans-serif;font-weight:700;white-space:nowrap;letter-spacing:.06em;color:#fff}';
  document.head.appendChild(st); (document.querySelector('#townHud') || document.querySelector('#phone') || document.body).appendChild(d); BAR.el = d; BAR.cv = d.querySelector('canvas'); BAR.g = BAR.cv.getContext('2d'); BAR.b = d.querySelector('b'); return d; }
BF.bar = o => { o = o || {}; barEl(); const nm = String(o.name || '').toUpperCase(), same = BAR.on && BAR.name === nm; BAR.name = nm; BAR.th = o.theme || 'isla'; BAR.icon = o.icon || ''; BAR.ph = o.phases || []; BAR.below = o.below || 0; BAR.max = o.max || 0;
  if (!same) { BAR.f = cl(o.hp == null ? 1 : o.max ? o.hp / o.max : o.hp, 0, 1); CHIP.delete(BAR); BAR.flash = 0; BAR.shake = 0; } BAR.on = true; BAR.last = performance.now(); BAR.sig = ''; BAR.el.classList.add('on'); if (!BAR.raf) { const loop = () => { try { barTick(); } catch (e) { console.error(e); } BAR.raf = BAR.on ? requestAnimationFrame(loop) : 0; }; BAR.raf = requestAnimationFrame(loop); } barTick(); return BAR; };   // (its own frame loop: the game skips frames when nothing moves)
BF.barSet = (hp, max) => { if (!BAR.on) return; const f = cl(max ? hp / max : BAR.max ? hp / BAR.max : hp, 0, 1); if (f < BAR.f - .001) { const d = BAR.f - f; BAR.flash = .09; if (d > .04) BAR.shake = .28; } BAR.f = f; BAR.last = performance.now(); };
BF.barHide = () => { BAR.on = false; if (BAR.el) BAR.el.classList.remove('on'); };
BF.barBottom = () => BAR.on ? (BAR.bot || 0) : null;
BF.barOn = () => BAR.on;
BF._bar = BAR;   // (for the console)
function barTick() { if (!BAR.on || !BAR.el) return; const now = performance.now(); if (now - BAR.last > 1100) { BF.barHide(); return; }
  const dt = Math.min(.1, (now - (BAR.t || now)) / 1000); BAR.t = now; BAR.shake = Math.max(0, BAR.shake - dt); BAR.flash = Math.max(0, BAR.flash - dt);
  const cvG = document.querySelector('#c'), par = BAR.el.offsetParent; if (!cvG || !par || typeof cam === 'undefined' || !cam.lw) return;
  /* (8 Dec, his note: "the boss fight health bars are far too big") HALF the size it was: one of the bar's pixels is half the game's NORMAL art pixel
     (a whole number of screen pixels, so it stays crisp), and that normal size is measured on the SHORT side when the phone is sideways (VW), as the
     game's zoom is; before, sideways measured the long side and drew it twice as big again (a third of the screen) */
  const sw = typeof VW === 'function' ? VW() : cvG.width, kd = Math.max(1, Math.round(sw / 190)), kb = Math.max(1, Math.round(kd / 2)), cr = cvG.getBoundingClientRect(), pr = par.getBoundingClientRect(), kg = cr.width / cam.lw, k = kb * cr.width / cvG.width; if (!(k > 0) || !(kg > 0)) return;   // (k: from the game's NORMAL pixel size, so a zoomed-out view never shrinks the bar)
  // its size in bar pixels: the name sets the plate; the bar ~ 2/5 of the screen (never more than 150 px, unless a long name needs more: the plate always holds it)
  const fs = Math.max(11, Math.round(8.4 * k)); if (BAR.fs !== fs || BAR.nm !== BAR.name) { BAR.fs = fs; BAR.nm = BAR.name; const mg = BAR.g; mg.font = `700 ${fs}px "Pixelify Sans"`; BAR.tw = mg.measureText(BAR.name).width * 1.06; BAR.sig = ''; }
  const W = Math.min(Math.round(cr.width / k * .6), Math.max(90, Math.min(150, Math.round(cr.width / k * .4)), Math.ceil(BAR.tw / k) + 40)), H = 27, pw =Math.min(W - 26, Math.ceil(BAR.tw / k) + 14), chip = chipOf(BAR, BAR.f), low = BAR.f > 0 && BAR.f < .25 && Math.floor(now / 380) % 2 === 0;
  const sig = [W, pw, BAR.th, BAR.icon, BAR.f.toFixed(3), chip.toFixed(3), BAR.flash > 0, low, BAR.ph.join()].join('|');
  if (sig !== BAR.sig) { BAR.sig = sig; const c = BAR.cv, g = BAR.g, T = thOf(BAR.th); if (c.width !== W || c.height !== H) { c.width = W; c.height = H; } g.clearRect(0, 0, W, H);
    const bx = 12, by = 13, bw = W - bx - 9, bh = 11;
    g.fillStyle = UI.out; g.fillRect(bx - 1, by - 2, bw + 2, bh + 4); g.fillRect(bx - 2, by - 1, bw + 4, bh + 2);   // the frame round the bar: dark, navy, a lit top
    g.fillStyle = UI.nv; g.fillRect(bx - 1, by - 1, bw + 2, bh + 2); g.fillStyle = UI.nv3; g.fillRect(bx, by - 1, bw, 1);
    barArt(g, bx, by, bw, bh, BAR.f, chip, T, {ph: BAR.ph, ticks: true, flash: BAR.flash > 0, throb: low});
    finial(g, bx + bw + 1, by - 2, bh + 4);
    // the name plate: navy, stepped corners, a lit top row, a dark foot, a gold rule along its foot and gold studs at its ends
    const px = (W - pw) >> 1, ph = 13; g.fillStyle = UI.out; g.fillRect(px + 1, 0, pw - 2, ph); g.fillRect(px, 1, pw, ph - 2);
    g.fillStyle = UI.nv; g.fillRect(px + 1, 1, pw - 2, ph - 2); g.fillStyle = UI.nv3; g.fillRect(px + 2, 1, pw - 4, 1); g.fillStyle = UI.nv2; g.fillRect(px + 1, ph - 3, pw - 2, 1);
    g.fillStyle = UI.gold; g.fillRect(px + 3, ph - 2, pw - 6, 1); g.fillStyle = T.n; g.fillRect(px + 1, 2, 1, ph - 5); g.fillRect(px + pw - 2, 2, 1, ph - 5);
    for (const sx of [px - 2, px + pw - 1]) { g.fillStyle = UI.out; g.fillRect(sx, 4, 3, 5); g.fillRect(sx + 1, 3, 1, 7); g.fillStyle = UI.gold; g.fillRect(sx + 1, 5, 1, 3); g.fillStyle = UI.goldL; g.fillRect(sx + 1, 5, 1, 1); }
    g.drawImage(medal(BAR.th, BAR.icon, 17), 0, by + (bh >> 1) - 8);
    c.style.width = W * k + 'px'; c.style.height = H * k + 'px';
    const b = BAR.b; b.textContent = BAR.name; b.style.fontSize = fs + 'px'; b.style.top = (1 * k) + 'px'; b.style.lineHeight = (11 * k) + 'px'; b.style.height = (11 * k) + 'px'; b.style.color = T.t;
    const o = Math.max(1, Math.round(k * .75)), sh = []; for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, -1], [-1, 1], [1, 1]]) sh.push(`${dx * o}px ${dy * o}px 0 ${UI.out}`); sh.push(`0 ${o * 2}px 0 ${UI.out}`); b.style.textShadow = sh.join(','); }
  // where: centred over the game, just under the top buttons (and o.below lower); it jolts on a big hit
  let topC = ((typeof youTop === 'function' ? Math.max(youTop(), 6) : 6) + 2 + BAR.below) * kg;
  if (typeof LAND !== 'undefined' && LAND) {   // (8 Dec) sideways the top middle is free (the buttons sit in the corners): the bar goes right up there, so the boss under it has the screen
    const bw = W * k, L = cr.left - pr.left + cr.width / 2 - bw / 2 - 8, R = L + bw + 16, y0 = 6 + BAR.below * kg, y1 = y0 + H * k + 4;
    const hit = BAR_HUD.some(q => { const e = document.querySelector(q); if (!e || !e.offsetParent) return false; const r = e.getBoundingClientRect(); if (!r.width) return false; const s = getComputedStyle(e); if (s.visibility === 'hidden' || +s.opacity < .1) return false;
      return r.left - pr.left < R && r.right - pr.left > L && r.top - pr.top < y1 && r.bottom - pr.top > y0; });
    if (!hit) topC = y0 - (cr.top - pr.top); }
  BAR.bot = Math.ceil((topC + (H + 1) * k) / kg);   // (bot: in the game's own art px, for a HUD drawn under it)
  const j = BAR.shake > 0 ? Math.round(Math.sin(now / 22) * Math.min(2, BAR.shake * 8)) * k : 0;
  BAR.el.style.left = (cr.left - pr.left + cr.width / 2 + j) + 'px'; BAR.el.style.top = (cr.top - pr.top + topC + (BAR.shake > .2 ? k : 0)) + 'px'; }
// the small bars, drawn into the game: over a ship, an arm, a crawler
BF.mini = (wx, wy, f, col, key, w) => { if (typeof lx === 'undefined') return; w = w || 28; const T = thOf(col), x = X(wx) - (w >> 1), y = Y(wy), c = key ? chipOf(key, f) : f; barArt(lx, x, y, w, 6, f, c, T); };
BF.youBar = (x, y, w, f, key) => { if (typeof lx === 'undefined') return; const T = thOf('you'), c = key ? chipOf(key, f) : f, low = f < .3 && Math.floor(performance.now() / 300) % 2 === 0;
  lx.fillStyle = UI.out; lx.fillRect(x + 4, y - 1, w + 2, 10); lx.fillStyle = UI.nv; lx.fillRect(x + 5, y, w, 8); barArt(lx, x + 6, y, w - 2, 8, f, c, T, {throb: low}); lx.drawImage(medal('you', 'heart', 13), x - 6, y - 3); };
/* ================= BOSS MUSIC (4 Dec 2026, his ask: "add really intense music in boss fights") =================
   One family of themes, each its own: CRAB (volcanic, tribal taiko + toms, D phrygian), KRAKEN (stormy and huge: timpani, low brass chords, horn,
   choir, a string ostinato; C minor), ISLA (a fast swashbuckling 6/8 jig in A harmonic minor), NAVAL (lighter but urgent, E minor), BLIGHT (dark,
   menacing: four-on-the-floor, a growling bass, an organ line with the tritone, bells; B) and BLIGHTMON (the rot monster: half time, heavier, a
   sub bass, dissonant brass and choir; A).
   Written as step patterns (16ths; Isla in 8th-note triplets) on a little synth of our own (WebAudio, no files): kick, taiko, tom, snare, hats,
   crash, a filtered saw bass, lead, brass, choir pad, arp, organ, bells, stabs, a noise riser. Each LAYER has an intensity at which it joins;
   the intensity is bossfx's own (it rises as the boss weakens: bossFx.boss) or the phase the fight says. Layers only join or leave on a bar line;
   a joining layer gets a crash and a big drum; late in a fight every 8th bar ends in a rising noise sweep into a crash (the tension stinger).
   Patterns loop on their own lengths (all whole bars), so the loop never has a seam.
   API: bossFx.music('crab' | 'kraken' | 'isla' | 'naval' | 'blight' | 'blightMon' | null, floor)   (floor: the lowest intensity, e.g. a phase)
        bossFx.sting('win' | 'lose')   a short fanfare / a falling end, in the key of what was playing
   The game's own music(): its boss tunes ('crab', 'crab3', 'blight', 'blight3', 'blmon', 'blmon2') are taken over here (so crab.js and blight.js
   need no change); any other tune stops ours. While ours plays, any game tune that starts is held silent. Plays only with SOUND and MUSIC on
   (SND.on && SND.mus), at the game's music level (checked with an analyser against seaBattle / crab). */
const BM = {direct: null, dI: 0, via: null, vI: 0, cur: null, g: null, out: null, step: 0, next: 0, bar: -1, lay: null, timer: 0, duck: null, mI: 0};
const NOTE = n => { const m = /^([A-G])(#|b)?(-?\d)$/.exec(n); const s = {C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11}[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0); return 440 * Math.pow(2, (s - 9) / 12 + (+m[3] - 4)); };
const P = s => s.trim().split(/\s+/);
const BT = {
  crab: {bpm: 148, root: 'D2', div: 4, lvl: .12, L: [
    ['taiko', 0, P('X . . x . . X . . . x . X . x .')],
    ['tom', 0, P('. x . . x x . x . x . . x . x x')],
    ['bass', 0, P('0 . 0 0 12 . 0 . 1 . 0 0 10 . 8 .  0 . 0 0 12 . 0 . 3 . 1 . 0 . -2 .  1 . 1 1 13 . 1 . 3 . 1 1 12 . 10 .  -2 . -2 -2 10 . -2 . 0 . 1 . -2 . -4 .')],
    ['hat', .3, P('x x X x x x X x x x X x x x X x')],
    ['lead', .35, P('12 - - - 13 - 12 - 10 - - - 8 - - -  12 - - - 15 - 13 - 12 - - - - - - -  13 - - - 15 - 17 - 15 - 13 - 12 - - -  10 - - - 12 - 13 - 10 - - - 7 - - -')],
    ['snare', .55, P('. . . . X . . . . . . . X . . x')],
    ['stab', .7, P('0+3+7 . . . . . . . . . 0+3+7 . . . . .  0+3+7 . . . . . . . . . 0+3+7 . . . . .  1+5+8 . . . . . . . . . 1+5+8 . . . . .  -2+1+5 . . . . . . . . . -2+1+5 . . . . .')],
    ['tom2', .8, P('x x . x x . x x x . x x . x x x')],
    ['arp', .85, P('24 27 31 27 24 27 31 34 24 27 31 27 24 27 31 36  24 27 31 27 24 27 31 34 24 27 31 27 24 27 31 36  25 29 32 29 25 29 32 37 25 29 32 29 25 29 32 37  22 25 29 25 22 25 29 34 22 25 29 25 22 25 29 34')]]},
  kraken: {bpm: 112, root: 'C2', div: 4, lvl: .104, L: [
    ['timp', 0, P('X . . . . . . . X . . x . . . .  X . . . . . . . X . . x . . . .  X . . . . . . . X . . x . . . .  X . . . . . . . X . x x x x x x')],
    ['bass', 0, P('0 . 0 . 0 . 0 . 0 . 0 . 0 . 0 .  -4 . -4 . -4 . -4 . -4 . -4 . -4 . -4 .  -7 . -7 . -7 . -7 . -7 . -7 . -7 . -7 .  -5 . -5 . -5 . -5 . -5 . -5 . -5 . -5 .')],
    ['brass', 0, P('0+3+7 - - - - - - - - - - - - - - -  -4+0+3 - - - - - - - - - - - - - - -  -7+-4+0 - - - - - - - - - - - - - - -  -5+-1+2 - - - - - - - - - - - - - - -')],
    ['horn', .3, P('7 - - - 8 - 7 - 3 - - - 2 - 3 -  0 - - - - - - - 3 - 2 - 0 - -1 -  0 - - - 3 - 5 - 7 - - - 8 - 7 -  5 - - - 2 - - - -1 - - - - - - -')],
    ['hat', .4, P('. . x . . . x . . . x . . . x .')],
    ['snare', .5, P('. . . . X . . . . . . . X . . .')],
    ['pad', .6, P('12+15+19 - - - - - - - - - - - - - - -  8+12+15 - - - - - - - - - - - - - - -  5+8+12 - - - - - - - - - - - - - - -  7+11+14 - - - - - - - - - - - - - - -')],
    ['strings', .75, P('12 15 12 15 12 15 12 15 12 15 12 15 12 15 12 15  8 12 8 12 8 12 8 12 8 12 8 12 8 12 8 12  5 8 5 8 5 8 5 8 5 8 5 8 5 8 5 8  7 11 7 11 7 11 7 11 7 11 7 11 7 14 11 14')],
    ['kick', .85, P('X . x . X . x . X . x . X . x x')]]},
  isla: {bpm: 124, root: 'A2', div: 3, lvl: .218, L: [   // 6/8: a step is an 8th, a bar of 6 (two dotted beats)
    ['kick', 0, P('X . . x . .')],
    ['bass', 0, P('0 . . 7 . .  0 . . 7 . .  5 . . 12 . .  7 . . 11 . .  0 . . 7 . .  0 . . 7 . .  8 . . 3 . .  7 . . 11 . .')],
    ['lead', 0, P('19 . 20 19 . 15  12 . 15 19 . 24  17 . 19 20 . 19  23 . 20 19 . .  19 . 20 19 . 15  12 . 15 19 . 24  20 . 19 17 . 15  14 . 11 12 . .')],
    ['hat', .2, P('. x x . x x')],
    ['snare', .3, P('. . . X . x')],
    ['arp', .55, P('12 15 19 12 15 19  12 15 19 12 15 19  17 20 24 17 20 24  19 23 26 19 23 26  12 15 19 12 15 19  12 15 19 12 15 19  20 24 27 20 24 27  19 23 26 19 23 26')],
    ['stab', .75, P('0+3+7 . . . . .  . . . 0+3+7 . .  5+8+12 . . . . .  7+11+14 . . 7+11+14 . .  0+3+7 . . . . .  . . . 0+3+7 . .  8+12+15 . . . . .  7+11+14 . . 7+11+14 . .')],
    ['tom', .85, P('x . x x . x')]]},
  naval: {bpm: 160, root: 'E2', div: 4, lvl: .15, L: [
    ['kick', 0, P('X . . . X . . x X . . . X . . .')],
    ['bass', 0, P('0 . 0 12 . 0 . 0 3 . 3 15 . 3 . 5  0 . 0 12 . 0 . 0 -2 . -2 10 . -2 . -4 .')],
    ['hat', 0, P('x x X x x x X x x x X x x x X x')],
    ['snare', .3, P('. . . . X . . . . . . . X . . .')],
    ['lead', .4, P('12 - 15 - 19 - 17 - 15 - - - 12 - - -  10 - 12 - 15 - 14 - 12 - - - 11 - - -')],
    ['arp', .7, P('24 31 27 31 24 31 27 31 22 29 26 29 22 29 26 29')]]},
  blight: {bpm: 132, root: 'B1', div: 4, lvl: .167, L: [
    ['kick', 0, P('X . . . X . . . X . . . X . . .')],
    ['bass', 0, P('0 0 . 0 6 . 0 . 0 0 . 0 5 . 1 .  0 0 . 0 6 . 0 . 3 3 . 3 6 . 7 .')],
    ['organ', .3, P('12 - - - 11 - - - 12 - - - 18 - - -  15 - - - 13 - 12 - 11 - - - 6 - - -')],
    ['snare', .45, P('. . . . X . . . . . . . X . . .')],
    ['bell', .55, P('24 . . . . . . . 30 . . . . . . .  27 . . . . . . . 23 . . . . . . .')],
    ['hat', .65, P('x x X x x x X x x x X x x x X x')],
    ['pad', .75, P('0+3+6 - - - - - - - - - - - - - - -  3+6+10 - - - - - - - -1+3+6 - - - - - - -')],
    ['tom2', .85, P('. . . . . . . . . . . . x x x x')]]},
  blightMon: {bpm: 100, root: 'A1', div: 4, lvl: .17, L: [
    ['taiko', 0, P('X . . . . . . . . . X . . . . .  X . . . . . . . . . X . . X . .')],
    ['sub', 0, P('0 - - - - - - - 1 - - - - - - -  0 - - - - - - - 6 - - - 5 - - -')],
    ['brass', 0, P('0+1+6 - - - - - - - - - - - - - - -  1+5+7 - - - - - - - 0+6+7 - - - - - - -')],
    ['snare', .3, P('. . . . . . . . X . . . . . . .')],
    ['growl', .4, P('0 . 0 . . . 0 . 1 . . . 0 . . .  0 . 0 . . . 0 . 6 . . . 5 . 1 .')],
    ['pad', .55, P('12+13+18 - - - - - - - - - - - - - - -  13+17+19 - - - - - - - 12+18+19 - - - - - - -')],
    ['tom', .7, P('. . x . . x . . . . x . x . x x')],
    ['hat', .8, P('x . x x x . x x x . x x x . x x')]]},
};
function bmEff() { return BM.direct || BM.via; }
function bmOn() { return typeof SND !== 'undefined' && SND.on && SND.mus && SND.ctx && SND.ctx.state === 'running' && SND.out && SND.nb; }
function bmI() { const f = BM.direct ? BM.dI : BM.vI; return Math.max(f, BF.live ? BF.I : 0, BM.mI); }
// the little instruments: t start, d a step, v loudness, f pitch
function vEnv(c, t, a, v, dec) { const g = c.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0008, t + a + dec); g.connect(BM.out); return g; }
function vOsc(c, type, f, t, end, to, toT) { const o = c.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + toT); o.start(t); o.stop(end); return o; }
function vNoise(c, t, dur, type, fq, v, q) { const s = c.createBufferSource(), fl = c.createBiquadFilter(); s.buffer = SND.nb; fl.type = type; fl.frequency.value = fq; if (q) fl.Q.value = q; const g = vEnv(c, t, .002, v, dur); s.connect(fl); fl.connect(g); s.start(t, Math.random() * .5, dur + .05); return fl; }
const VOX = {
  kick(c, t, v) { vOsc(c, 'sine', 150, t, t + .3, 40, .13).connect(vEnv(c, t, .003, .9 * v, .24)); },
  taiko(c, t, v) { vOsc(c, 'sine', 96, t, t + .6, 46, .32).connect(vEnv(c, t, .004, 1.05 * v, .5)); vNoise(c, t, .1, 'lowpass', 500, .35 * v); },
  timp(c, t, v, f) { vOsc(c, 'sine', f * 1.0, t, t + .9, f * .92, .5).connect(vEnv(c, t, .004, .8 * v, .8)); vOsc(c, 'triangle', f * 2, t, t + .4, null).connect(vEnv(c, t, .004, .12 * v, .3)); vNoise(c, t, .12, 'lowpass', 400, .25 * v); },
  tom(c, t, v) { vOsc(c, 'triangle', 200, t, t + .3, 115, .18).connect(vEnv(c, t, .003, .42 * v, .22)); },
  tom2(c, t, v) { vOsc(c, 'triangle', 150, t, t + .3, 85, .2).connect(vEnv(c, t, .003, .5 * v, .24)); },
  snare(c, t, v) { vNoise(c, t, .15, 'highpass', 1400, .42 * v); vOsc(c, 'triangle', 200, t, t + .1, 150, .06).connect(vEnv(c, t, .002, .22 * v, .08)); },
  hat(c, t, v) { vNoise(c, t, .035, 'highpass', 7600, .13 * v); },
  crash(c, t, v) { vNoise(c, t, 1.6, 'highpass', 3200, .26 * v); vNoise(c, t, .5, 'bandpass', 900, .1 * v, .8); },
  bass(c, t, v, f, d) { const fl = c.createBiquadFilter(); fl.type = 'lowpass'; fl.Q.value = 6; fl.frequency.setValueAtTime(1100, t); fl.frequency.exponentialRampToValueAtTime(220, t + d * 1.6); fl.connect(vEnv(c, t, .004, .34 * v, d * 1.7));
    vOsc(c, 'sawtooth', f, t, t + d * 2).connect(fl); vOsc(c, 'square', f / 2, t, t + d * 2).connect(vEnv(c, t, .004, .1 * v, d * 1.5)); },
  growl(c, t, v, f, d) { const fl = c.createBiquadFilter(); fl.type = 'lowpass'; fl.Q.value = 9; fl.frequency.setValueAtTime(700, t); fl.frequency.exponentialRampToValueAtTime(140, t + d * 3); fl.connect(vEnv(c, t, .005, .38 * v, d * 3));
    for (const m of [1, 1.013, .5]) vOsc(c, 'sawtooth', f * m, t, t + d * 3.5).connect(fl); },
  sub(c, t, v, f, d, n) { const L = d * n; vOsc(c, 'sine', f, t, t + L + .1).connect(vEnv(c, t, .03, .55 * v, L)); vOsc(c, 'triangle', f * 2, t, t + L).connect(vEnv(c, t, .05, .08 * v, L * .8)); },
  lead(c, t, v, f, d, n) { const L = d * n, fl = c.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = 1900; fl.connect(vEnv(c, t, .01, .085 * v, L + .05));
    for (const m of [1, 1.006]) { const o = vOsc(c, 'sawtooth', f * m, t, t + L + .2); if (L > .25) { const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = 5.5; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(f * .012, t + .25); l.connect(lg); lg.connect(o.frequency); l.start(t); l.stop(t + L + .2); } o.connect(fl); } },
  horn(c, t, v, f, d, n) { const L = d * n, fl = c.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.setValueAtTime(500, t); fl.frequency.linearRampToValueAtTime(1300, t + .12); fl.connect(vEnv(c, t, .07, .11 * v, L + .1));
    for (const m of [1, 1.005, .995]) vOsc(c, 'sawtooth', f * m, t, t + L + .3).connect(fl); },
  organ(c, t, v, f, d, n) { const L = d * n, fl = c.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = 1600; fl.connect(vEnv(c, t, .02, .07 * v, L + .1)); for (const m of [1, 2, 1.498]) vOsc(c, 'square', f * m, t, t + L + .2).connect(fl); },
  brass(c, t, v, F, d, n) { const L = d * n; for (const f of F) { const fl = c.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.setValueAtTime(350, t); fl.frequency.linearRampToValueAtTime(900, t + .25); fl.connect(vEnv(c, t, .09, .06 * v, L));
      for (const m of [1, 1.004, .996]) vOsc(c, 'sawtooth', f * m, t, t + L + .2).connect(fl); } },
  pad(c, t, v, F, d, n) { const L = d * n; for (const f of F) for (const m of [1, 1.007]) vOsc(c, 'triangle', f * m, t, t + L + .3).connect(vEnv(c, t, .25, .045 * v, L)); },
  stab(c, t, v, F, d) { for (const f of F) { const fl = c.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.setValueAtTime(2400, t); fl.frequency.exponentialRampToValueAtTime(400, t + .25); fl.connect(vEnv(c, t, .004, .07 * v, .28)); vOsc(c, 'sawtooth', f, t, t + .35).connect(fl); } },
  strings(c, t, v, f, d) { vOsc(c, 'sawtooth', f, t, t + d * 1.2).connect(vEnv(c, t, .01, .045 * v, d * 1.05)); },
  arp(c, t, v, f, d) { vOsc(c, 'square', f, t, t + d).connect(vEnv(c, t, .003, .045 * v, d * .9)); },
  bell(c, t, v, f) { vOsc(c, 'sine', f, t, t + 1.6).connect(vEnv(c, t, .003, .09 * v, 1.4)); vOsc(c, 'sine', f * 2.76, t, t + .8).connect(vEnv(c, t, .003, .035 * v, .6)); },
  riser(c, t, v, d) { const s = c.createBufferSource(), fl = c.createBiquadFilter(), g = c.createGain(); s.buffer = SND.nb; s.loop = true; fl.type = 'bandpass'; fl.Q.value = 2; fl.frequency.setValueAtTime(300, t); fl.frequency.exponentialRampToValueAtTime(5200, t + d);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.22 * v, t + d); g.gain.linearRampToValueAtTime(0, t + d + .02); s.connect(fl); fl.connect(g); g.connect(BM.out); s.start(t); s.stop(t + d + .05); },
};
const OCT = {bass: 1, growl: 1, sub: .5, lead: 4, horn: 2, organ: 2, brass: 2, pad: 2, stab: 2, strings: 2, arp: 2, bell: 2, timp: 1};
function bmGraph(c) { const g = c.createGain(), cp = c.createDynamicsCompressor(), o = c.createGain(); cp.threshold.value = -20; cp.knee.value = 12; cp.ratio.value = 4; cp.attack.value = .005; cp.release.value = .2;
  g.connect(cp); cp.connect(o); o.gain.value = 0; o.connect(SND.out); return {g, o}; }
function bmStep(c, T, i, t, sd) { const root = NOTE(T.root), per = T.div * 4, b = Math.floor(i / per);
  if (i % per === 0 && b !== BM.bar) { BM.bar = b; const I = bmI(), was = BM.lay || new Set(); BM.lay = new Set(T.L.filter(L => I >= L[1]).map(L => L[0] + L[1]));
    if (BM.lay.size > was.size && was.size) { VOX.crash(c, t, 1); VOX.taiko(c, t, .9); }   // a layer joins: crash + a big drum
    if (I > .5 && b % 8 === 7) VOX.riser(c, t, Math.min(1, I + .1), per * sd);   // the tension stinger: a sweep into the next bar
    if (I > .5 && b % 8 === 0 && b) VOX.crash(c, t, .8); }
  for (const [vx, mi, pat] of T.L) { if (!BM.lay || !BM.lay.has(vx + mi)) continue; const tok = pat[i % pat.length]; if (tok === '.' || tok === '-') continue;
    let n = 1; while (pat[(i + n) % pat.length] === '-' && n < 32) n++;
    if (tok === 'x' || tok === 'X') { (VOX[vx] || VOX.kick)(c, t, tok === 'X' ? 1 : .68, vx === 'timp' ? root : 0); continue; }
    const k = (OCT[vx] || 1) * root, F = tok.split('+').map(s => k * Math.pow(2, (+s) / 12));
    if (vx === 'brass' || vx === 'pad' || vx === 'stab') VOX[vx](c, t, 1, F, sd, n); else VOX[vx](c, t, 1, F[0], sd, n); } }
function bmTick() { const want = bmEff(), on = bmOn();
  if (!want || !on) { if (BM.g) bmFade(); if (BM.duck && typeof MUS !== 'undefined' && MUS.gain === BM.duck && on && TUNES[MUS.name]) try { MUS.gain.gain.setTargetAtTime(TUNES[MUS.name].vol * .5, SND.ctx.currentTime, .3); } catch (e) {} BM.duck = null; if (!want) { clearInterval(BM.timer); BM.timer = 0; } return; }
  const c = SND.ctx; if (BM.cur !== want || !BM.g) { if (BM.g) bmFade(); const G = bmGraph(c); BM.g = G.g; BM.o = G.o; BM.out = G.g; BM.cur = want; BM.step = 0; BM.bar = -1; BM.lay = null; BM.next = c.currentTime + .08; G.o.gain.setTargetAtTime(BT[want].lvl, c.currentTime, .15); }   // (levels: each tune's loudness measured with an analyser against the game's seaBattle, ~1.3x it)
  if (typeof MUS !== 'undefined' && MUS.gain && MUS.gain !== BM.duck) { try { MUS.gain.gain.cancelScheduledValues(c.currentTime); MUS.gain.gain.setTargetAtTime(0, c.currentTime, .15); } catch (e) {} BM.duck = MUS.gain; }   // a game tune under ours: held silent
  const T = BT[want], I = bmI(), sd = 60 / (T.bpm * (1 + .06 * I)) / T.div; if (BM.next < c.currentTime - .3) BM.next = c.currentTime + .05;
  while (BM.next < c.currentTime + .3) { try { bmStep(c, T, BM.step, BM.next, sd); } catch (e) { console.error(e); } BM.step++; BM.next += sd; } }
function bmFade() { const o = BM.o; BM.g = null; BM.o = null; BM.cur = null; if (!o) return; try { const c = SND.ctx; o.gain.cancelScheduledValues(c.currentTime); o.gain.setTargetAtTime(0, c.currentTime, .25); } catch (e) {} setTimeout(() => { try { o.disconnect(); } catch (e) {} }, 1600); }
function bmKick() { if (!BM.timer && bmEff()) BM.timer = setInterval(bmTick, 60); if (BM.timer) bmTick(); }
BF.music = (name, floor) => { BM.direct = name && BT[name] ? name : null; BM.dI = floor || 0; bmKick(); };
BF.musicI = v => { BM.mI = v || 0; };
BF.sting = kind => { if (!bmOn()) return; const c = SND.ctx, T = BT[BM.cur || bmEff() || 'crab'], root = NOTE(T.root) * 4, t = c.currentTime + .05, G = bmGraph(c), keep = BM.out; BM.out = G.g; G.o.gain.value = (T.lvl || .15) * 1.1;
  try { if (kind === 'win') { [0, 4, 7, 12].forEach((s, i) => VOX.horn(c, t + i * .13, 1, root * Math.pow(2, (s + 3) / 12), .13, i === 3 ? 12 : 1)); VOX.brass(c, t + .52, 1.2, [0, 4, 7].map(s => root / 2 * Math.pow(2, (s + 3) / 12)), .16, 12); VOX.crash(c, t + .52, 1); VOX.timp(c, t + .52, 1, NOTE(T.root) * 2); }
    else { [7, 6, 3, 0].forEach((s, i) => VOX.horn(c, t + i * .32, 1, root / 2 * Math.pow(2, s / 12), .32, i === 3 ? 7 : 1.6)); VOX.taiko(c, t + .96, 1); VOX.sub(c, t + .96, 1, NOTE(T.root) / 2, .3, 7); } } catch (e) { console.error(e); }
  BM.out = keep; setTimeout(() => { try { G.o.disconnect(); } catch (e) {} }, 4500); };
// the game's own boss tunes, taken over (crab.js / blight.js need no change); anything else stops ours
if (typeof music === 'function' && !music.bfx) { const BMAP = {crab: ['crab', 0], crab3: ['crab', .65], blight: ['blight', 0], blight3: ['blight', .65], blmon: ['blightMon', 0], blmon2: ['blightMon', .65]}, mu = music;
  music = function (name) { const B = window.bossFx; const m = name && BMAP[name]; if (m && B && B.music) { mu(null); if (typeof MUS !== 'undefined') { MUS.want = name; MUS.name = name; } B._via(m[0], m[1]); return; } if (B && B._via) B._via(null, 0); return mu.apply(this, arguments); }; music.bfx = true; }
BF._via = (n, i) => { BM.via = n; BM.vI = i; bmKick(); };
BF._bm = BM;
/* ================= FIRE SOUND (7 Dec 2026, his note: "the fire sound is awful. it sounds too snappy/clicky, it doesnt sound like real fire") =================
   A real-sounding fire, one shared noise buffer, a handful of nodes a fire:
     ROAR    the noise through two low-passes (~600-900 Hz, a soft brown rumble), its level and cutoff drifting at random every 0.1-0.25 s (flicker)
     WHOOSH  the same noise through a wide low band (~350 Hz) that swells up and down every 0.6-1.6 s
     CRACKLE now and then a SOFT pop: band-passed noise (1.5-4 kHz, a few lower ~900 Hz), a 3-8 ms attack, a 30-80 ms decay, random pitch, level and
             timing, often in little clusters; never a hard click (no instant attack, no square wave, no DC step: every envelope starts at zero)
   Louder and denser as the level (how near / how many fires) and the fight's intensity rise.
     bossFx.fireLoop(id, level, intensity)   call each frame (or often): level 0..1 (0 = fade out); one bed per id ('bossfx' = the fights' fires,
                                             'campfire' = Pete's on Castaway Key). Sound must be on; it fades away by itself if not called for ~1 s.
   fireBed(ctx, dest) is the engine (also used offline to render mafia2-art/bossfx/_fire.wav). */
function fireBed(c, dest, nb) { const B = {c, lvl: 0, I: .3, next: 0, flk: 0, wsh: 0, nodes: []};
  const src = c.createBufferSource(); src.buffer = nb; src.loop = true; src.loopStart = 0; src.loopEnd = nb.duration;
  const out = c.createGain(); out.gain.value = 0; out.connect(dest);
  const lp1 = c.createBiquadFilter(), lp2 = c.createBiquadFilter(), rg = c.createGain(); lp1.type = lp2.type = 'lowpass'; lp1.frequency.value = 750; lp2.frequency.value = 1100; lp1.Q.value = .4; lp2.Q.value = .3; rg.gain.value = .5;
  const bp = c.createBiquadFilter(), wg = c.createGain(); bp.type = 'bandpass'; bp.frequency.value = 340; bp.Q.value = .6; wg.gain.value = .2;
  src.connect(lp1); lp1.connect(lp2); lp2.connect(rg); rg.connect(out); src.connect(bp); bp.connect(wg); wg.connect(out); src.start(c.currentTime, Math.random() * nb.duration * .9);
  Object.assign(B, {src, out, lp1, rg, wg, nb});
  // one soft crackle at time t
  B.pop = (t, v, low) => { const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), att = .003 + Math.random() * .005, dec = .03 + Math.random() * .05;
    s.buffer = nb; f.type = 'bandpass'; f.frequency.value = low ? 700 + Math.random() * 500 : 1500 + Math.random() * 2500; f.Q.value = low ? .9 : 1 + Math.random() * 2;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + att); g.gain.exponentialRampToValueAtTime(.0005, t + att + dec); g.gain.linearRampToValueAtTime(0, t + att + dec + .01);
    s.connect(f); f.connect(g); g.connect(out); s.start(Math.max(c.currentTime, t - .005), Math.random() * (nb.duration - .3), att + dec + .05); };
  // schedule ahead to `until`: the flicker, the swells, the crackles
  B.tick = (now, until) => { const L = B.lvl, I = B.I; if (B.next < now) B.next = now;
    out.gain.setTargetAtTime(L > 0 ? .06 + .1 * L * (.6 + .4 * I) : 0, now, .35);
    while (B.flk < until) { B.flk = Math.max(B.flk, now) + .09 + Math.random() * .16; rg.gain.setTargetAtTime(.38 + Math.random() * .34, B.flk, .06); lp1.frequency.setTargetAtTime(600 + Math.random() * 350, B.flk, .08); }
    while (B.wsh < until) { B.wsh = Math.max(B.wsh, now) + .6 + Math.random() * 1; wg.gain.setTargetAtTime(.08 + Math.random() * .3 * (.5 + I), B.wsh, .35); }
    if (L <= 0) { B.next = until; return; }
    const rate = L * (1.6 + 6 * I);   // crackles a second
    while (B.next < until) { B.next += -Math.log(1 - Math.random() * .999) / rate; const n = Math.random() < .3 ? 2 + (Math.random() * 3 | 0) : 1; let t = B.next;
      for (let i = 0; i < n; i++) { B.pop(t, (.05 + Math.random() * .12) * (.5 + .5 * L), Math.random() < .15); t += .015 + Math.random() * .06; } } };
  B.stop = () => { try { out.gain.cancelScheduledValues(c.currentTime); out.gain.setTargetAtTime(0, c.currentTime, .2); } catch (e) {} setTimeout(() => { try { src.stop(); } catch (e) {} try { out.disconnect(); } catch (e) {} }, 1500); };
  return B; }
const FIRES = {};
BF.fireLoop = (id, level, I) => { const F = FIRES[id]; if (F) { F.want = level || 0; F.I = I == null ? F.I : I; F.seen = performance.now(); } else if (level > 0) FIRES[id] = {want: level, I: I == null ? .3 : I, seen: performance.now(), lvl: 0, bed: null};
  if (!BF.fireTm) BF.fireTm = setInterval(fireTick, 100); };
function fireTick() { const ok = typeof SND !== 'undefined' && SND.on && SND.ctx && SND.ctx.state === 'running' && SND.nb && SND.out, now = performance.now(); let any = false;
  for (const id in FIRES) { const F = FIRES[id]; let want = now - F.seen > 1000 ? 0 : F.want; if (!ok) want = 0;
    F.lvl += (want - F.lvl) * .25; if (want <= 0 && F.lvl < .02) { if (F.bed) { F.bed.stop(); F.bed = null; } if (now - F.seen > 1000) delete FIRES[id]; continue; } any = true;
    if (!F.bed && ok) F.bed = fireBed(SND.ctx, SND.out, SND.nb);
    if (F.bed) { F.bed.lvl = F.lvl; F.bed.I = F.I; const t = SND.ctx.currentTime; F.bed.tick(t, t + .3); } }
  if (!any && !Object.keys(FIRES).length) { clearInterval(BF.fireTm); BF.fireTm = 0; } }
BF._fireBed = fireBed;   // (for the offline render)
window.bossFxCost = () => { const r = {frames: BF.msN, avgMs: BF.msN ? +(BF.ms / BF.msN).toFixed(3) : 0, maxMs: +BF.msMax.toFixed(3), fires: BF.fires.length, embers: BF.em.length, smoke: BF.sm.length, ash: BF.ash.length, spray: BF.spr.length, I: +BF.I.toFixed(2), hp: +BF.hpS.toFixed(2)}; BF.ms = 0; BF.msN = 0; BF.msMax = 0; return r; };

/* ---------- SOUND: the tension layer (its own little graph on the game's engine) and four new sound effects ---------- */
const AU = {g: null, nodes: [], tm: 0, next: 0, step: 0, lp: null, osc: [], nf: null, ng: null, th: null};
const AUT = {rot: {root: 55, pat: [0, null, 0, 1, null, 0, null, -2], nf: 420, nv: .05}, fire: {root: 73.42, pat: [0, null, 0, null, 3, null, 1, null], nf: 900, nv: .02},
  sea: {root: 49, pat: [0, null, 0, null, 0, 5, null, 3], nf: 2200, nv: .045}, storm: {root: 46.25, pat: [0, null, 0, 1, null, 0, 1, null], nf: 1700, nv: .08}};
function auOk() { return typeof SND !== 'undefined' && SND.on && SND.ctx && SND.ctx.state === 'running' && SND.out && SND.nb; }
function auStart() { if (typeof SND === 'undefined' || !SND.on) return; if (typeof sndCtx === 'function') try { sndCtx(); } catch (e) {} if (!auOk()) return;   // (no sound yet: auTick tries again)
  const c = SND.ctx, A = AUT[BF.theme] || AUT.fire;
  if (!AU.g) { AU.g = c.createGain(); AU.g.gain.value = 0; AU.g.connect(SND.out);
    AU.lp = c.createBiquadFilter(); AU.lp.type = 'lowpass'; AU.lp.frequency.value = 170; AU.lp.Q.value = 5; AU.lp.connect(AU.g);
    AU.osc = [['sawtooth', 1, .07], ['sawtooth', 1.012, .06], ['sine', .5, .16]].map(([ty, m, v]) => { const o = c.createOscillator(), g = c.createGain(); o.type = ty; o.frequency.value = A.root * m; o.m = m; g.gain.value = v; o.connect(g); g.connect(m === .5 ? AU.g : AU.lp); o.start(); return o; });
    const lfo = c.createOscillator(), lg = c.createGain(); lfo.frequency.value = .11; lg.gain.value = 60; lfo.connect(lg); lg.connect(AU.lp.frequency); lfo.start(); AU.lfo = lfo;
    const ns = c.createBufferSource(); ns.buffer = SND.nb; ns.loop = true; AU.nf = c.createBiquadFilter(); AU.nf.type = 'bandpass'; AU.nf.Q.value = .7; AU.ng = c.createGain(); AU.ng.gain.value = 0; ns.connect(AU.nf); AU.nf.connect(AU.ng); AU.ng.connect(AU.g); ns.start(); AU.ns = ns;
    AU.next = c.currentTime + .2; AU.step = 0; }
  AU.th = BF.theme; const now = c.currentTime; for (const o of AU.osc) o.frequency.setTargetAtTime(A.root * o.m, now, .4); AU.nf.frequency.setTargetAtTime(A.nf, now, .4); AU.ng.gain.setTargetAtTime(A.nv, now, .6); }
function auStop(now) { const g = AU.g; if (!g) return; const c = SND.ctx, kill = [...AU.osc, AU.lfo, AU.ns]; AU.g = null; AU.osc = []; try { g.gain.cancelScheduledValues(c.currentTime); g.gain.setValueAtTime(g.gain.value, c.currentTime); g.gain.linearRampToValueAtTime(0, c.currentTime + (now ? .15 : .9)); } catch (e) {}
  setTimeout(() => { for (const o of kill) try { o.stop(); } catch (e) {} try { g.disconnect(); } catch (e) {} }, now ? 250 : 1100); }
function auTick() { if (!BF.on) return; if (!AU.g) { if (typeof SND !== 'undefined' && SND.on && SND.ctx && SND.ctx.state === 'running') auStart(); if (!AU.g) return; }
  const c = SND.ctx, I = BF.I, A = AUT[BF.theme] || AUT.fire; if (AU.th !== BF.theme) auStart();
  AU.g.gain.setTargetAtTime(SND.on ? (.55 + .45 * I) * Math.max(.2, BF.fade) * (BM.g ? .4 : 1) : 0, c.currentTime, .3);   // (under the boss music the drone steps back) if (!SND.on) return;
  // the pulse: a low two-note figure, quicker as the intensity climbs; a rub of two high notes on the bar late in a fight
  const sd = 60 / (64 + 70 * I) / 2; if (AU.next < c.currentTime - .5) AU.next = c.currentTime + .05;
  while (AU.next < c.currentTime + .4) { const s = A.pat[AU.step % A.pat.length], t = AU.next;
    if (s != null) { const f = A.root * 2 * Math.pow(2, s / 12), o = c.createOscillator(), g = c.createGain(); o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.12 + .06 * I, t + .01); g.gain.exponentialRampToValueAtTime(.0008, t + sd * 1.6); o.connect(g); g.connect(AU.g); o.start(t); o.stop(t + sd * 1.7); }
    if (I > .55 && AU.step % 16 === 0) for (const m of [8, 8 * Math.pow(2, 1 / 12)]) { const o = c.createOscillator(), g = c.createGain(), v = .016 * (I - .55) / .45; o.type = 'sine'; o.frequency.value = A.root * m; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + sd * 4); g.gain.linearRampToValueAtTime(0, t + sd * 15); o.connect(g); g.connect(AU.g); o.start(t); o.stop(t + sd * 15.2); }
    AU.step++; AU.next += sd; } }
if (typeof SFX === 'object' && typeof tone === 'function' && typeof hiss === 'function') Object.assign(SFX, {
  bfx_heart() { tone(64, .15, {type: 'sine', vol: .5, to: 40}); tone(128, .05, {type: 'triangle', vol: .07, to: 60}); hiss(.06, {vol: .07, lp: 220}); tone(57, .17, {type: 'sine', vol: .38, to: 37, at: .19}); hiss(.05, {vol: .05, lp: 200, at: .19}); },
  bfx_thunder() { hiss(2.8, {vol: .26, lp: 240, att: .25}); tone(44, 2.4, {type: 'sine', vol: .26, to: 29, at: .08}); hiss(1.1, {vol: .14, lp: 650, att: .1, at: .05}); hiss(.9, {vol: .12, lp: 420, att: .2, at: .7}); hiss(.7, {vol: .08, lp: 360, att: .2, at: 1.4}); },
  bfx_crack() { hiss(.1, {vol: .32, hp: 1900}); hiss(.25, {vol: .22, bp: 1200, at: .02}); hiss(2, {vol: .28, lp: 480, att: .04, at: .05}); tone(58, 1.7, {type: 'sine', vol: .32, to: 30, at: .04}); },
  bfx_ignite() { hiss(.55, {vol: .11, lp: 700, att: .14}); hiss(.4, {vol: .05, bp: 1600, att: .08, at: .05}); },   // (7 Dec: a soft catching whoosh, no clicks)
});

/* (dev) every flame, bed and puff on one sheet: bossFx.sheet() -> a canvas */
BF.sheet = () => { const c = can(260, 150), g = c.getContext('2d'); g.fillStyle = '#1a1424'; g.fillRect(0, 0, 260, 150); let x = 2;
  for (const k of ['fire', 'rot']) for (let s = 0; s < 3; s++) { const F = flames(k, s); F.forEach((im, i) => g.drawImage(im, 2 + i * 22, (k === 'rot' ? 75 : 0) + [2, 18, 40][s])); g.drawImage(bed(k, s, false, 0), 140 + s * 26, (k === 'rot' ? 75 : 0) + 20); g.drawImage(bed(k, s, true, 0), 140 + s * 26, (k === 'rot' ? 75 : 0) + 30); }
  for (let r = 1; r < 8; r++) for (let lv = 0; lv < 3; lv++) g.drawImage(puff(r, 'fire', lv), 140 + r * 14, 42 + lv * 17); return c; };
BF.edgeSheet = (w, h, hps) => { hps = hps || [.5, .3, .15, .05]; const c = can((w + 4) * hps.length, h), g = c.getContext('2d'); g.fillStyle = '#3a3448'; g.fillRect(0, 0, c.width, h); vgSize(w, h);
  hps.forEach((hp, i) => { const sev = cl((.6 - hp) / .6, 0, 1), L = Math.round(sev * (NL - 2)); g.globalAlpha = .38; if (L > 0) g.drawImage(vgLevel(L), i * (w + 4), 0); g.globalAlpha = .6; if (hp < .2) g.drawImage(vgVeins(cl(Math.round((.2 - hp) / .2 * 7), 1, 7)), i * (w + 4), 0); g.globalAlpha = 1; }); VG.w = 0; return c; };
/* ---------- a test from the console: bossFx.demo('rot') starts the kit round you, wherever you are ---------- */
BF.demo = (theme, hp) => { const m = typeof WL !== 'undefined' && WL.me; if (!m) return 'no you'; const x = m.x, y = m.y, wt = THEME[theme] && THEME[theme].water;
  BF.start({theme, owner: 'demo', arena: {x: x - 160, y: y - 120, w: 320, h: 240}, intensity: .35, fires: wt ? [[x - 90, y - 30, 1], [x + 110, y + 20, 0], [x - 60, y + 70, 0]] : [[x - 70, y - 40, 2], [x + 80, y - 30, 1], [x - 100, y + 40, 1], [x + 60, y + 60, 0], [x + 120, y - 70, 0]]});
  if (hp != null) BF.hp(hp); return BF; };
})();
