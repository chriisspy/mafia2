/* ================= THE SOUTH (24 Nov 2026, his ask) =================
   Walk down the road at the bottom of the town and it fades into a new part of the map: the market square, the Blacksmith's
   shop, the gold mine, and the road out to the race track. Same method as the town (his rule): the GROUND is a picture on its
   own (assets/south/day.png, Nano Banana Pro) and every building / entrance / prop is its own picture placed on top
   (tools/make_south.py cuts them all). It is a "place" like the Tavern or the lake: loc 100 + its spot in HALLS.
     SOUTH  = the outdoors (800 x 992, the same scale as the town; the road at the top lines up with the town's road out)
     SMITHY, MINE = their places are registered here (the South's doors need them); everything inside them is mine.js
     the market stalls = market.js */

/* ---------- the places ---------- */
const SOUTH = 100 + HALLS.length;
HALLS.push({k: 'south', name: 'The South', door: [-999, -999], spawn: [400, 24, 'front'], out: true, spots: [],
  hint: 'Walk up the road to go back to the town', get back() { return [280, TOWNW() - 6]; }});
const SMITHY = 100 + HALLS.length;
HALLS.push({k: 'smithy', name: 'The Armory', step: 'stone', door: [234, 233], spawn: [234, 219], spots: [], exit: SOUTH});   // exit: its door opens onto the South
const MINE = 100 + HALLS.length;
HALLS.push({k: 'mine', name: 'The Mine', step: 'stone', door: [154, 222], spawn: [154, 204], spots: [], exit: SOUTH});

/* ---------- the South's layout (24 Nov v2: his ask, "add the south to the map builder"): the numbers below are only the defaults;
   assets/south/layout.json overrides them at load, and the MAP BUILDER edits that file (buildings, stalls, the way in, the race road,
   and the props he places: trees, bushes...). x, y = top left of a picture; door = where you stand to go in. ---------- */
const S_BLD = {k: 'blacksmith', x: 44, y: 56, door: [184, 202]};           // the Armory (280 x 134, 31 Dec 2026): the bowyer's end, the hall with the door in the middle, the Blacksmith's forge
const S_MINE = {x: 60, y: 470, door: [128, 598]};                           // the mine entrance (131 x 123)
const S_SIGN = {x: 432, y: 200};                                              // the signpost by the road into the square
const S_STALLS = [[268, 270], [318, 270], [432, 270], [482, 270], [268, 455], [318, 455], [432, 455], [482, 455]];   // the market plots (49 x 56)
const S_STALL_COL = ['red', 'blue', 'green'];
const S_RACE = {x: 784, y0: 358, y1: 438};                                    // the road out to the right: the race track
const S_ENTRY = {x0: 380, x1: 420};                                           // the road in from the town, along the top edge
const S_PROPS = [];                                                           // {lib, x, y, flip, shadow, solid, fade}: assets/builder/props/<lib>.png
function southLayout(L) {
  if (!L) return; window.S_LAYOUT = L; const put = (o, v) => { if (v) Object.assign(o, v); };   // S_LAYOUT: temple.js reads its boulders' place ("temple") from here
  put(S_BLD, L.blacksmith); put(S_MINE, L.mine); put(S_SIGN, L.sign); put(S_RACE, L.race); put(S_ENTRY, L.entry);
  if (Array.isArray(L.stalls) && L.stalls.length) S_STALLS.splice(0, S_STALLS.length, ...L.stalls.slice(0, 8));
  if (Array.isArray(L.spawn)) HALLS[SOUTH - 100].spawn = [L.spawn[0], L.spawn[1], 'front'];
  S_PROPS.splice(0, S_PROPS.length, ...(Array.isArray(L.props) ? L.props : []));
}

/* ---------- pictures ---------- */
function southLoad() {
  const L = (k, src) => load(k, src).catch(() => {}), L0 = L;
  const lay = fetch('assets/south/layout.json?v=' + (typeof av === 'function' ? av('assets/south/layout.json') : BUILD)).then(r => r.json()).then(L => { southLayout(L);
    return Promise.all([...new Set(S_PROPS.map(q => q.lib))].map(k => L0('sp/' + k, `assets/builder/props/${k}.png`))); }).catch(() => {});
  const jobs = [lay, L('hall/south', 'assets/south/day.png'), L('swalk', 'assets/south/day-walk.png'), L('bld/blacksmith', 'assets/buildings/blacksmith.png'),
    L('s/mine', 'assets/south/mine.png'), L('s/sign', 'assets/south/signpost.png'), ...S_STALL_COL.map(c => L('s/stall-' + c, `assets/south/stall-${c}.png`)),
  ];
  // the Blacksmith + the Mine live in mine.js, the market stalls in market.js: loaded from here (so index.html's boot line stays as it is)
  const side = ['mine.js', 'market.js'].map(f => addScript(f).then(() => { const fn = window[f.replace('.js', 'Load')]; return fn && fn(); }).catch(e => console.warn(e)));
  return Promise.all([...jobs, ...side]).then(southMasks);
}
/* addScript: index.html (23 Dec 2026: asks again when a file does not come) */

/* walk masks (white = floor), made here so the furniture lists below are the only thing to edit */
function maskCanvas(w, h, floor, blocks, base) {
  const c = mk(w, h), x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, w, h);
  if (base) x.drawImage(base, 0, 0); else { x.fillStyle = '#fff'; for (const r of floor) x.fillRect(r[0], r[1], r[2] - r[0], r[3] - r[1]); }
  x.fillStyle = '#000'; for (const r of blocks) x.fillRect(r[0], r[1], r[2] - r[0], r[3] - r[1]); return c;
}
function southMasks() {
  const g = IMG.swalk; if (!g) return;
  const mi = IMG['s/mine'], mw = mi ? mi.width : 131, mh = mi ? mi.height : 125;
  S_MINE.door = [Math.round(S_MINE.x + mw / 2), S_MINE.y + mh + 3];   // (24 Nov) the mine's door is always the middle of its opening's foot, worked out from the picture (any size)
  const blocks = [[S_BLD.x + 4, S_BLD.y + 54, S_BLD.x + 276, S_BLD.y + 130], [S_MINE.x + 4, S_MINE.y + Math.round(mh * .3), S_MINE.x + mw - 4, S_MINE.y + mh - 4],
    [S_SIGN.x + 15, S_SIGN.y + 48, S_SIGN.x + 22, S_SIGN.y + 55], ...S_STALLS.map(([x, y]) => [x + 2, y + 34, x + 47, y + 55]),
    ...S_PROPS.filter(q => q.solid !== false).map(propFoot).filter(Boolean)];   // only the foot of a tree or bush is solid (like the town's trees)
  IMG['hallw/south'] = maskCanvas(g.width, g.height, null, blocks, g);
  HALLS[SOUTH - 100].g = null;   // rebuilt from the new mask on first use
}

/* ---------- the town end: down the road at the bottom of the map ---------- */
const TOWN_ROAD = [264, 296];   // the town's road out (x), at the very bottom of the map
const TOWNB = () => window.W3D && !W3D.dead && W3D.town ? W3D.town.end : MAPH;   // the very bottom of the town: in 3D that is the end of the path over the road, below the bus stop
const TOWNW = () => window.W3D && !W3D.dead && W3D.town ? W3D.town.way + 10 : MAPH;   // as far down as everybody finds their own way (taps, town people, deliveries)
function southGate(m, J) {
  if (J.y > .5 && m.y > TOWNB() - 18 && m.x > TOWN_ROAD[0] && m.x < TOWN_ROAD[1]) { wlDoor(SOUTH); return true; }
  return false;
}
function southTownTap(m, x, y) {
  if (y > TOWNB() - 40 && x > TOWN_ROAD[0] - 6 && x < TOWN_ROAD[1] + 6) { wlGo(m, 280, TOWNW() - 10, () => wlDoor(SOUTH)); if (m.path && m.path.length) m.path.push([280, TOWNB() - 18]); return true; }
  return false;
}

/* ---------- THE SOUTH, outdoors ---------- */
const SH = HALLS[SOUTH - 100];
SH.from = was => was === SMITHY ? [S_BLD.door[0], S_BLD.door[1], 'front'] : was === MINE ? [S_MINE.door[0], S_MINE.door[1] + 4, 'front'] : null;
function southObjs(m, dt) {
  const out = [], b = IMG['bld/blacksmith'];
  if (b) { const o = {img: b, x: S_BLD.x, y: S_BLD.y, base: S_BLD.y + 94, prof: true};   /* sorts by the middle of its solid footprint: anyone in front of the wall is drawn over it, anyone behind it under */ const hid = m.y < S_BLD.y + 54 && m.y > S_BLD.y + 6 && m.x > S_BLD.x + 3 && m.x < S_BLD.x + b.width - 3;   /* only when you are really behind it (his catch: walking up to the front wall made it see-through) */
    S_BLD.a = clamp((S_BLD.a ?? 1) + (hid ? -1 : 1) * dt * 4, .45, 1); if (S_BLD.a < 1) o.alpha = S_BLD.a; o.after = () => chimneySmoke(dt); out.push(o); }
  const mi = IMG['s/mine']; if (mi) out.push({img: mi, x: S_MINE.x, y: S_MINE.y, base: S_MINE.y + mi.height - 2, prof: true});
  const sg = IMG['s/sign']; if (sg) out.push({img: sg, x: S_SIGN.x, y: S_SIGN.y, base: S_SIGN.y + sg.height - 2});
  for (const q of S_PROPS) { const im = propImg(q); if (!im) continue; const o = {img: im, x: q.x, y: q.y, base: q.y + im.base};   // his trees and bushes: walk behind them, the one you are behind fades
    if (q.fade !== false) { const hid = m.y < o.base && m.y > q.y + 6 && m.x > q.x + 3 && m.x < q.x + im.width - 3; q.a = clamp((q.a ?? 1) + (hid ? -1 : 1) * dt * 4, .45, 1); if (q.a < 1) o.alpha = q.a; }
    out.push(o); }
  S_STALLS.forEach(([x, y], i) => { const im = IMG['s/stall-' + S_STALL_COL[window.marketCol ? marketCol(i) : i % 3]]; /* the colour its keeper picked (market.js) */ const sh = stallShadow(im); if (sh) out.push({img: sh, x, y, base: -1e9}); if (im) out.push({img: im, x, y, base: y + im.height - 2, prof: true, after: () => stallAfter(i, x, y)}); });
  return out;
}
/* CHIMNEY SMOKE (his ask, 24 Nov): soft grey puffs out of the forge chimney, rising, drifting a little with the wind, growing and fading.
   Solid pixel squares (no blur), drawn over the roof. The chimney's mouth is at (223, 4) in the picture. */
const SMOKE = {p: [], t: 0}, CHIMNEY = [223, 4];
function chimneySmoke(dt) {
  SMOKE.t -= dt; if (SMOKE.t <= 0) { SMOKE.t = .32 + Math.random() * .25; SMOKE.p.push({x: S_BLD.x + CHIMNEY[0] + (Math.random() * 8 - 4), y: S_BLD.y + CHIMNEY[1], age: 0, life: 3 + Math.random() * 1.5, vx: 2 + Math.random() * 3, vy: -(9 + Math.random() * 5), ph: Math.random() * 6.28}); }
  for (let i = SMOKE.p.length - 1; i >= 0; i--) {
    const q = SMOKE.p[i]; q.age += dt; if (q.age > q.life) { SMOKE.p.splice(i, 1); continue; }
    q.x += (q.vx + Math.sin(q.age * 1.7 + q.ph) * 3) * dt; q.y += q.vy * dt; q.vy *= 1 - dt * .15;
    const k = q.age / q.life, sz = Math.round(2 + k * 5), a = k < .15 ? k / .15 * .8 : .8 * (1 - (k - .15) / .85);
    lx.globalAlpha = a; lx.fillStyle = k < .35 ? '#5f6678' : '#7f879a';   /* dark enough to show against the snow */ lx.fillRect(Math.round(X(q.x) - sz / 2), Math.round(Y(q.y) - sz / 2), sz, sz);
    lx.fillStyle = '#9da5b6'; if (sz > 3) lx.fillRect(Math.round(X(q.x) - sz / 2) + 1, Math.round(Y(q.y) - sz / 2), sz - 2, 1);   // a lighter top edge
  }
  lx.globalAlpha = 1;
}
/* FOOTSTEPS (his ask, 24 Nov: "exactly like the Town"): the same test the town uses (groundAt + snowMask in index.html) on the South's
   own ground: snow crunches, grass is grass, everything else (cobbles, road, gravel) is stone. Read from the picture once. */
let SGROUND = null;
function southGroundAt(x, y) {
  const im = IMG['hall/south']; if (!im) return 'snow';
  if (!SGROUND || SGROUND.im !== im) { const c = mk(im.width, im.height), g = c.getContext('2d'); g.drawImage(im, 0, 0); SGROUND = {im, w: im.width, h: im.height, d: g.getImageData(0, 0, im.width, im.height).data}; }
  const xi = clamp(Math.round(x), 0, SGROUND.w - 1), yi = clamp(Math.round(y), 0, SGROUND.h - 1), i = (yi * SGROUND.w + xi) * 4, r = SGROUND.d[i], gg = SGROUND.d[i + 1], b = SGROUND.d[i + 2], l = (r + gg + b) / 3;
  if (b >= r - 6 && l > 160 && gg >= r - 10) return 'snow';   // the town's daytime snow test, word for word
  return gg > r + 18 && gg > b + 18 ? 'grass' : 'stone';      // the town's grass / stone test
}
Object.defineProperty(SH, 'step', {get: () => WL.me && WL.me.loc === SOUTH ? southGroundAt(WL.me.x, WL.me.y) : 'snow', configurable: true});   // footstep() reads hallOf(loc).step, only ever for you
/* a placed prop's picture: flipped if asked, with his flat 2px drop shadow under whatever touches the ground (unless shadow: false).
   .base = its foot row (the last row with solid pixels), for sorting and the solid foot */
const PROPC = {};
function propImg(q) {
  const src = IMG['sp/' + q.lib]; if (!src) return null; const k = q.lib + '|' + (q.flip ? 1 : 0) + '|' + (q.shadow === false ? 0 : 1); if (PROPC[k]) return PROPC[k];
  const w = src.width, h = src.height, c = mk(w, h + 2), x = c.getContext('2d'); if (q.flip) { x.translate(w, 0); x.scale(-1, 1); } x.drawImage(src, 0, 0); x.setTransform(1, 0, 0, 1, 0, 0);
  const d = x.getImageData(0, 0, w, h + 2), a = i => d.data[i * 4 + 3]; let base = 0;
  for (let y = h - 1; y >= 0 && !base; y--) for (let xx = 0; xx < w; xx++) if (a(y * w + xx) === 255) { base = y; break; }
  if (q.shadow !== false) for (let xx = 0; xx < w; xx++) { let y = h - 1; while (y >= 0 && a(y * w + xx) < 255) y--; if (y < base - 2) continue;
    for (let k2 = 1; k2 <= 2; k2++) { const i = ((y + k2) * w + xx) * 4; if (!d.data[i + 3]) { d.data[i] = 18; d.data[i + 1] = 28; d.data[i + 2] = 58; d.data[i + 3] = 96; } } }
  x.putImageData(d, 0, 0); c.base = base || h - 1; return PROPC[k] = c;
}
function propFoot(q) { const im = propImg(q); if (!im) return null; const cx = q.x + im.width / 2, fw = clamp(Math.round(im.width * .18), 3, 10), by = q.y + im.base; return [cx - fw, by - 3, cx + fw, by + 1]; }
/* THE STALLS' GROUND SHADOW (27 Nov 2026, his call: of the new shadows only the stalls' looked good, so only they keep it): a flat two-tone oval
   on the ground under the stall's foot, reaching up behind its bottom edge (seen between the legs). Drawn as a ground decal before anything. */
function stallShadow(im) {
  if (!im) return null; if (im.__sh) return im.__sh; const P = 5, w = im.width, h = im.height, c = mk(w, h + P), cx2 = c.getContext('2d'); cx2.drawImage(im, 0, 0);
  const src = cx2.getImageData(0, 0, w, h + P).data, A = (x, y) => src[(y * w + x) * 4 + 3], out = cx2.createImageData(w, h + P), p = out.data; let base = -1;
  for (let y = h - 1; y >= 0 && base < 0; y--) for (let x = 0; x < w; x++) if (A(x, y) === 255) { base = y; break; }
  if (base < 0) return im.__sh = c;
  const bot = new Int16Array(w).fill(-99); for (let x = 0; x < w; x++) for (let y = base; y >= 0; y--) if (A(x, y) >= 200) { bot[x] = y; break; }
  const band = Math.max(4, Math.round((base + 1) * .2)); let xl = -1, xr = -1; for (let x = 0; x < w; x++) if (bot[x] >= base - band) { if (xl < 0) xl = x; xr = x; }
  if (xl >= 0) { const span = xr - xl + 1, D = span >= 60 ? 4 : span >= 24 ? 3 : 2, ext = Math.max(1, Math.min(3, Math.round(span * .06))), cx = (xl + xr) / 2, rx = span / 2 + ext, up = Math.max(2, Math.min(band, Math.round(span * .09)));
    const put = (x, y, a) => { if (x < 0 || x >= w || y < 0 || y >= h + P || (y < h && A(x, y))) return; const i = (y * w + x) * 4; if (p[i + 3] >= a) return; p[i] = 18; p[i + 1] = 28; p[i + 2] = 58; p[i + 3] = a; };
    for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) { const u = Math.abs(x - cx) / rx; if (u > 1) continue; const k = Math.sqrt(1 - u * u), t = Math.round(base - up * k), b = Math.round(base + D * k);
      for (let y = t; y <= b; y++) put(x, y, u > .86 || y === b && b > base + 1 ? 58 : 110); } }
  const s = mk(w, h + P); s.getContext('2d').putImageData(out, 0, 0); return im.__sh = s;
}
function stallAfter(i, x, y) { if (window.marketStallDraw) marketStallDraw(i, x, y); }
SH.frame = (m, people, dt, t, H, img) => {
  const tp = $('#townHud #hallBar'), r = tp && tp.getBoundingClientRect(), cr = cv.getBoundingClientRect();
  const pc = typeof PK !== 'undefined' && PK.t >= 0 && PK.cam;   // Pip's cutscene looks at the mine's entrance for a moment (temple.js)
  view(img, pc ? pc[0] : m.x, (pc ? pc[1] : m.y) + (LAND ? 2 : 24), 190, {hi: true});   /* (24 Nov, his ask) the bottom of the map is the bottom of the screen: the camera never shows the empty space past it */
  if (WL.sel && WL.sel.loc === m.loc) { const q = Math.floor(t / 200) % 2; lx.strokeStyle = q ? '#ffd25e' : '#fff2a8'; lx.lineWidth = 1; lx.beginPath(); lx.ellipse(X(WL.sel.x) + .5, Y(WL.sel.y) + .5, 9 + q, 3 + q * .5, 0, 0, 7); lx.stroke(); }
  const hits = drawScene(people, null, img, southObjs(m, dt)); wlFx(dt, m.loc); drawPuffs(dt); wlCases(dt, m.loc);
  // a tag over the road out to the race track, like the FISH tag over the jetty
  const tag = (wx, wy, txt, col) => { const w = txt.length * 4 + 1, fx0 = X(wx) - Math.floor(w / 2), fy0 = Y(wy) + Math.round(Math.sin(t * .005) * 1.5);
    lx.fillStyle = '#1a1430'; lx.fillRect(fx0 - 1, fy0 - 1, w + 2, 9); lx.fillRect(fx0 + Math.floor(w / 2) - 1, fy0 + 8, 3, 2); lx.fillStyle = col; lx.fillRect(fx0, fy0, w, 7); lx.fillStyle = '#fff'; pxText(lx, txt, fx0 + 1, fy0 + 1); };
  if (window.plMarks || typeof plMarks === 'function') plMarks(t);   // (28 Nov, his ask) players near you but off the screen show on the edge, as in the town
  if (!(window.W3D && W3D.on)) tag(S_RACE.x - 14, S_RACE.y0 - 12, 'RACE', '#4f9be0');   // only the road out gets a tag: the shop sign and the mine say what they are
  lx.fillStyle = 'rgba(255,236,190,.06)'; lx.fillRect(0, 0, cam.lw, cam.lh);
  return hits;
};
const nearDoor = (m, d, r) => Math.abs(m.x - d[0]) < (r || 11) && Math.abs(m.y - d[1]) < 9;
SH.joy = (m, J) => {
  if (J.y < -.5 && m.y < 12 && m.x > S_ENTRY.x0 && m.x < S_ENTRY.x1) { wlDoor(-1); return true; }   // back up the road to the town
  if (J.y < -.5 && nearDoor(m, S_BLD.door)) { wlDoor(SMITHY); return true; }
  if (J.y < -.5 && nearDoor(m, S_MINE.door, 16)) { wlDoor(MINE); return true; }
  if (J.x > .5 && m.x > S_RACE.x - 8 && m.y > S_RACE.y0 && m.y < S_RACE.y1) { raceGate(); return true; }
  return true;   // (never fall through to the town-building door check)
};
SH.tap = (e, m, x, y) => {
  if (m.seat) { wlUp(m); return true; }
  if (y < 30 && x > S_ENTRY.x0 - 10 && x < S_ENTRY.x1 + 10) { wlGo(m, (S_ENTRY.x0 + S_ENTRY.x1) / 2, 4, () => wlDoor(-1)); return true; }
  const b = IMG['bld/blacksmith']; if (b && x > S_BLD.x + 12 && x < S_BLD.x + b.width - 12 && y > S_BLD.y + 50 && y < S_BLD.y + b.height + 2) { wlGo(m, S_BLD.door[0], S_BLD.door[1], () => wlDoor(SMITHY)); return true; }
  const mi = IMG['s/mine']; if (mi && x > S_MINE.x + 10 && x < S_MINE.x + mi.width - 10 && y > S_MINE.y + 20 && y < S_MINE.y + mi.height + 4) { wlGo(m, S_MINE.door[0], S_MINE.door[1], () => wlDoor(MINE)); return true; }
  const si = S_STALLS.findIndex(([sx, sy]) => x > sx && x < sx + 49 && y > sy && y < sy + 58);
  if (si >= 0) { const [sx, sy] = S_STALLS[si]; wlGo(m, sx + 24, sy + 64, () => { m.dir = 'back'; if (window.marketOpen) marketOpen(si); else wlSay('The market opens soon.'); }); return true; }
  if (x > S_RACE.x - 30 && y > S_RACE.y0 && y < S_RACE.y1) { wlGo(m, S_RACE.x - 2, (S_RACE.y0 + S_RACE.y1) / 2, raceGate); return true; }
  wlGo(m, x, y + 6); holdWalk(e, scenes.town, (x, y) => { const m = WL.me; if (m.loc === SOUTH && !m.ko) wlGo(m, x, y + 6); });
  return true;
};
function raceGate() { if (window.raceOpen) raceOpen(); else wlSay('The race track is being built.'); }
