/* ================= AMETHYST CAY, the whole island (1 Dec 2026, World Update 3, his ask) =================
   "i want the crab island to be a whole island you can explore, that you can go up a mountain, i want it to have depth and be a bit 3d as well going up
   the mountain, with trees covering the mountain and the volcano being 3D too."
   A place of its own (loc 100 + its spot in HALLS), like the South and the Forgotten Forest. At sea the Cay is still a picture in the sea's map (a small
   copy of this island from above, assets/amethyst/amethyst.png + props.png, put in place of the old one here: amSeaIsle). Land at its jetty and you fade
   INTO the island; walk back onto the jetty's end and you are at the wheel of the ship you came in, moored where you left her.
     THE GROUND   one picture, 900 x 1100 (assets/amethyst/ground.png, tools/make_amethyst.py): the island rises in TERRACES, four heights, each with its
                  front cliff wall (top-down with front-facing cliffs, the town's style). Lower levels are darker and bluer (the haze). The faces are never
                  floor, so you change level only on the three stairs, and everything is sorted by its foot row (a face is under your feet or behind you,
                  never in front of you: what stands lower down the screen is nearer). The walk mask's green is the height (amLevel).
     THE TREES    palms and jungle on the low ground, dark pines up the slopes, crystals near the top: each its own picture, sorted with the people, the
                  one you are behind fades; only those on the screen are looked at.
     THE VOLCANO  a sprite stack (his rule: special things are 3D), baked once by the game's own stackFrame. Its crater glows (lights), smoke and embers
                  rise from it (chunky pixels, capped).
     THE PATH     jetty -> the abandoned camp -> stairs -> round level 1 -> stairs -> level 2 -> stairs -> the cave at the volcano's foot.
   THE QUEST (pirate.js is the quest; this file is where it happens now): at pq 3-4, walking up to the cave springs THE TRAP (4.4 s: the ground trembles,
   you walk into the cave mouth, it caves in behind you; see amTrapStart) and then window.crabFight. When the fight is won crab.js brings
   you back here: you are at the foot of the mountain by the camp, the Seeing Stone card, and the survivors come out from behind the tent and talk.
   >>> NEXT BATCH: THE JEWEL ROCK stands at AM.J.spots.jewel (level 2's east ledge, high over the sea). Kept clear; nothing is drawn there yet. <<<
   THE LAB (sea.js's Sea menu): "Amethyst Cay: jetty", "Amethyst Cay: summit"; "Quest: at Amethyst Cay" and "Quest: after the fight" land you here. */

const AMETHYST = 100 + HALLS.length;
HALLS.push({k: 'amethyst', name: 'Amethyst Cay', door: [-999, -999], spawn: [462, 1084, 'back'], out: true, spots: [], hint: ' ', back: [JETTY[0] - 22, JETTY[1]]});
const AMH = HALLS[AMETHYST - 100];
const AM = {J: null, art: null, ok: false, lv: null, G: null, items: [], vol: null, cx: 0, cy: 0, camOk: false, ves: null, moor: -1, mineAt: -1, going: false, leaving: false, noAuto: 0,
  trap: null, armed: true, rocks: null, rings: [], fight: false, after: false, stoneT: -1, surv: null, talk: null, coolT: 0, done: 0, smoke: [], emb: [], smokeT: 0, embT: 0, npc: {i: 0}, act: null, fc: null};
const AM_W = 900, AM_H = 1100;
const amLevel = (x, y) => { const L = AM.lv; if (!L) return 0; const xi = Math.round(x), yi = Math.round(y); return xi < 0 || yi < 0 || xi >= AM_W || yi >= AM_H ? -1 : L[yi * AM_W + xi]; };
const amSpot = k => AM.J.spots[k];
const amBusy = () => !!(AM.trap || AM.fight || (AM.surv && AM.surv.cut) || AM.talk || AM.stoneT >= 0);
Object.defineProperty(AMH, 'step', {get: () => { const m = WL.me; if (!m || m.loc !== AMETHYST || !AM.J) return 'grass'; const E = amSpot('jettyEnd');
  return m.y > E[1] - 70 && Math.abs(m.x - E[0]) < 16 && amLevel(m.x, m.y) === 0 && m.y > 1026 ? 'wood' : amLevel(m.x, m.y) >= 2 ? 'stone' : 'grass'; }, configurable: true});

/* ---------- start: one small json (where everything stands, and the sea's small picture of the island). The pictures wait until you are near ---------- */
function amethystLoad() { return fetch('assets/amethyst/amethyst.json?v=' + (typeof av === 'function' ? av('assets/amethyst/amethyst.json') : BUILD)).then(r => r.json()).then(J => { AM.J = J; amSeaIsle(J.sea); }).catch(e => console.warn('amethyst', e)); }
window.amethystLoad = amethystLoad;
// the sea's Amethyst Cay (pirate.js put the old small island in the sea's lists): the same object, its masks, its landing, now the new island from above
function amSeaIsle(S) { if (typeof OC === 'undefined' || !OC.J || !OC.J.isles.amethyst || !S) return; const I = OC.J.isles.amethyst;
  if (SEA3D) { I.name = S.name; return; }   // (23 Dec 2026: the 3D sea has its own Amethyst Cay, with the landing pirate.js gives it)
  Object.assign(I, {name: S.name, x: S.x, y: S.y, w: S.w, h: S.h, props: S.props, land: S.land, spots: S.spots, dir: 'assets/amethyst/', sheet: 'amethyst/seaprops', rects: S.rects}); I.cx = I.x + I.w / 2; I.cy = I.y + I.h / 2;
  const r = OC.reg.find(q => q.id === 'amethyst'); if (r) { r.x = I.x; r.y = I.y; r.w = I.w; r.h = I.h; r.walk = seaUnrle(S.walk, I.w * I.h); r.solid = seaUnrle(S.solid, I.w * I.h); seaGrid(r); }
  const L = S.land[0], q = OC.moors.find(q => q.id === 'amethyst' && q.big);
  if (q && L) { q.isle = I; q.x = I.x + L.boat[0]; q.y = I.y + L.boat[1]; q.a = L.a; q.foot = [I.x + L.foot[0], I.y + L.foot[1], L.foot[2] || 'back']; }
  delete OC.isle.amethyst; }

/* ---------- the pictures: fetched once, when you sail near the Cay or step onto it ---------- */
function amArt() {
  if (AM.art) return AM.art; const L = (k, f) => IMG[k] ? 0 : load(k, 'assets/amethyst/' + f);
  return AM.art = Promise.all([L('am/ground', 'ground.png'), L('hallw/amethyst', 'walk.png'), L('am/props', 'hall-props.png'), L('stack/am_volcano', 'volcano.png'),
    IMG['pirate/props'] ? 0 : load('pirate/props', 'assets/pirate/props.png'), typeof seaArt === 'function' ? seaArt() : 0]).then(() => { const J = AM.J;
    { const c = mk(AM_W, AM_H), x = c.getContext('2d'); x.drawImage(IMG['hallw/amethyst'], 0, 0); const d = x.getImageData(0, 0, AM_W, AM_H).data, lv = new Int8Array(AM_W * AM_H);   // read once: the height of every pixel
      const mat = new Uint8Array(AM_W * AM_H);   // (and what the ground is made of, the blue: 1 black sand, 2 jungle dirt, 3 the ash path; 0 rock, stairs, jetty: the footprints)
      for (let i = 0; i < lv.length; i++) { const g = d[i * 4 + 1]; lv[i] = g ? Math.round((g - 60) / 50) : -1; mat[i] = Math.round(d[i * 4 + 2] / 60); } AM.lv = lv; AM.mat = mat; }
    AM.G = IMG['am/ground']; const P = IMG['am/props'], cut = {};
    const pic = (k, fl) => cut[k + fl] || (cut[k + fl] = seaCut(P, J.rects[k], fl));
    AM.items = J.trees.map(([k, x, y, fl, lv]) => { const im = pic(k, !!fl); return {k, img: im, x: x - (im.width >> 1), y: y - J.base[k], base: y, fx: x, a: 1, glow: k.startsWith('crystal') || k === 'spire', lv}; });
    const C = pic('cave', false), T = amSpot('trap'); AM.items.push({k: 'cave', img: C, x: T[0] - (C.width >> 1), y: T[1] - 2 - J.base.cave, base: T[1] - 2, fx: T[0], a: 1, prof: true, nofade: true});
    /* (1 Dec, his call: make it OBVIOUS Blight set you up) at the cave mouth: no cargo. Smashed crates, old bones, and a heap of empty bottles
       sealed with Blight's red wax: the same bottles that brought everyone here. Drawn in code, his icon recipe; they stand just either side of the mouth. */
    if (typeof pxIcon === 'function') { const K = '#1a1430', pal = {K, W: '#e8e2cf', w: '#b8ad92', B: '#9a6a3a', b: '#6b4524', L: '#c48b4f', G: '#8fe6c8', g: '#3f9a86', R: '#e43b44', r: '#9e2835'};
      const crate = pxIcon(['.KKKK..KKK.', 'KLLLLKKLLLK', 'KLBBLK.KLBK', 'KLBBLLKKLBK', 'KbbbbbbbbbK', '.KKKKKKKKK.'], pal);
      const bones = pxIcon(['..KKKK.......', '.KWWWWK......', 'KWKWWKWK.KK..', 'KWWWWWWK.KWK.', '.KWKKWK.KWWWK', '..KKKK.KWKKWK', '.KKK..KWK..KK', 'KWWWKKWK.....', '.KKKWWWK.....', '....KKK......'], pal);
      const bpal = Object.assign({}, window.PQ_BOTC || {}, pal, {G: '#4fae9c', g: '#2a6f6c', L: '#94e3cf', W: '#f2fffa', h: '#ff9a9a', c: '#7a5226'});   // (4 Dec) pirate.js's new bottle look, these ones empty
      const bot = pxIcon(['..KK..', '.KhRK.', '.KRrK.', '.KLgK.', 'KLWGgK', 'KWLGgK', 'KLWGgK', 'KLGGgK', 'KGGggK', '.KKKK.'], bpal);
      const botS = pxIcon(['.KKKKK......', 'KLWWLLKKKKK.', 'KWLLGGGLLcRK', 'KGGGGggggcrK', 'KGggggKKKKK.', '.KKKKK......'], bpal);
      const heap = mk(30, 14), hx = heap.getContext('2d'); hx.imageSmoothingEnabled = false;
      [[0, 4, botS], [9, 0, bot], [15, 5, botS], [22, 2, bot], [5, 7, botS]].forEach(([x, y, im]) => hx.drawImage(im, x, y));
      for (const [im, dx, dy] of [[crate, -30, 6], [bones, 17, 9], [heap, -12, 14], [crate, 26, 2]]) AM.items.push({k: 'betrayal', img: im, x: T[0] + dx, y: T[1] + dy - im.height, base: T[1] + dy, fx: T[0] + dx, a: 1, nofade: true}); }
    if (typeof PQ !== 'undefined' && PQ.J && IMG['pirate/props']) for (const [k, x, y, fl] of J.camp) { const r = PQ.J.props[k]; if (!r) continue; const im = seaCut(IMG['pirate/props'], r, !!fl); AM.items.push({k, img: im, x: x - (im.width >> 1), y: y - im.height + 1, base: y, fx: x, a: 1, prof: k === 'tent'}); }
    const V = J.volcano; STACK.am_volcano = {s: V.s, n: V.n, squash: V.squash, hover: 0, ground: 1, px: 1, rows: 1};
    const vim = stackFrame('am_volcano', 0, 0), h = Math.round(V.s * V.squash); AM.vol = {k: 'volcano', img: vim, x: V.x - (vim.width >> 1), y: V.y - (vim.height - 2 - Math.round(h / 2)), base: V.y + Math.round(h / 2) - 4, fx: V.x, a: 1, prof: true, vol: true};
    AM.items.push(AM.vol); AM.crater = [V.x, AM.vol.y + 16];
    if (typeof profOf === 'function') for (const o of AM.items) if (o.prof) profOf(o.img);   // (the foot-line of the volcano, the cave and the tent read now, not on the frame they first show)
    AM.cave = AM.items.find(o => o.k === 'cave'); for (const o of AM.items) { o.tree = /^(palm|jtree|pine|fern|banana)/.test(o.k); o.tall = /^(palm|jtree|pine)/.test(o.k); }
    amFogInit(); AM.ok = true;
  }).catch(e => { AM.art = null; throw e; });
}

/* ---------- the camera: the game's own view() without one picture to hold on to (the same as the sea's: the sea's water is under the island) ---------- */
function amView(cx, cy) {
  S = Math.max(1, Math.round(VW() / 190)); let lw = Math.ceil(W / S) + 1, lh = Math.ceil(H / S) + 1;
  const hi = Number.isInteger(S) && S > 1; if (hi) { if ((lw * S) % 2) lw++; if ((lh * S) % 2) lh++; }
  const tw = hi ? lw * S : lw, th = hi ? lh * S : lh; if (lo.width !== tw || lo.height !== th) { lo.width = tw; lo.height = th; } if (lc.width !== lw || lc.height !== lh) { lc.width = lw; lc.height = lh; }
  cam.hi = hi; cam.img = AM_IMG; cam.lw = lw; cam.lh = lh; cam.void = '#123a6e';
  { const nt = performance.now(), nd = Math.min(.1, Math.max(0, (nt - (NUDGE.t || nt)) / 1000)), k = Math.min(1, nd * 7), lean = LAND ? LANDPAD : 0; NUDGE.t = nt; NUDGE.r += (0 - NUDGE.r) * k; NUDGE.p += (lean - NUDGE.p) * k; }
  let x = lw >= AM_W ? (AM_W - lw) / 2 : clamp(cx - lw / 2 + (LAND ? NUDGE.p * DPR / S / 2 : 0), 0, AM_W - lw), y = lh >= AM_H ? (AM_H - lh) / 2 : clamp(cy - lh / 2, 0, AM_H - lh);
  if (hi) { x = Math.round(x * S) / S; y = Math.round(y * S) / S; }
  cam.x = Math.floor(x); cam.y = Math.floor(y); cam.fx = x - cam.x; cam.fy = y - cam.y;
  lx.setTransform(hi ? S : 1, 0, 0, hi ? S : 1, 0, 0); lx.imageSmoothingEnabled = false; lx.globalAlpha = 1; lx.globalCompositeOperation = 'source-over';
}
const AM_IMG = {width: AM_W, height: AM_H};

/* ---------- sounds ---------- */
SFX.am_ember = () => { hiss(.18, {vol: .02, bp: 2600}); };

/* ---------- the volcano's breath: smoke puffs (solid pixel squares, a lighter top edge) and embers, out of the crater; only while it is near the screen ---------- */
function amSmoke(dt, t) {
  const C = AM.crater; if (!C) return; const near = Math.abs(C[0] - (cam.x + cam.lw / 2)) < cam.lw && C[1] - 90 < cam.y + cam.lh && C[1] + 40 > cam.y - 160;
  if (near) { AM.smokeT -= dt; if (AM.smokeT <= 0 && AM.smoke.length < 26) { AM.smokeT = .28 + Math.random() * .22; AM.smoke.push({x: C[0] + (Math.random() * 16 - 8), y: C[1] - 2, age: 0, life: 4 + Math.random() * 2, vx: 3 + Math.random() * 4, vy: -(12 + Math.random() * 6), ph: Math.random() * 6.28}); }
    AM.embT -= dt; if (AM.embT <= 0 && AM.emb.length < 30) { AM.embT = .07 + Math.random() * .12; AM.emb.push({x: C[0] + (Math.random() * 22 - 11), y: C[1], age: 0, life: .9 + Math.random() * .9, vx: Math.random() * 30 - 15, vy: -(30 + Math.random() * 40)}); } }
  for (let i = AM.smoke.length - 1; i >= 0; i--) { const q = AM.smoke[i]; q.age += dt; if (q.age > q.life) { AM.smoke.splice(i, 1); continue; }
    q.x += (q.vx + Math.sin(q.age * 1.3 + q.ph) * 3) * dt; q.y += q.vy * dt; q.vy *= 1 - dt * .12;
    const k = q.age / q.life, sz = Math.round(3 + k * 9), a = k < .12 ? k / .12 * .75 : .75 * (1 - (k - .12) / .88), px = Math.round(X(q.x) - sz / 2), py = Math.round(Y(q.y) - sz / 2);
    lx.globalAlpha = a; lx.fillStyle = k < .3 ? '#3a3446' : '#5a5468'; lx.fillRect(px, py, sz, sz); lx.fillStyle = k < .3 ? '#56506a' : '#7a748c'; if (sz > 4) lx.fillRect(px + 1, py, sz - 2, 1); }
  lx.globalAlpha = 1;
  for (let i = AM.emb.length - 1; i >= 0; i--) { const q = AM.emb[i]; q.age += dt; if (q.age > q.life) { AM.emb.splice(i, 1); continue; } q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 26 * dt;
    const k = q.age / q.life; lx.fillStyle = k < .3 ? '#fff0a0' : k < .65 ? '#ffb24a' : '#e8562a'; lx.fillRect(X(q.x), Y(q.y), k < .5 ? 2 : 1, k < .5 ? 2 : 1); }
}

/* ---------- THE ISLAND ALIVE (1 Dec 2026, his note: "add some dynamic fog and some purple fireflies to the amethyst island. make it feel more alive")
   THE FOG     low banks of pale violet: solid pixel rows (2 px) in three stepped densities, the thinnest dithered, no blur, drifting slowly sideways.
               Thick on the low ground and in the hollows, thinner up the slopes, almost none at the summit (each bank asks amLevel under it); a bank
               parts a little round you. Only the banks on the screen are drawn.
   FIREFLIES   purple, wandering, blinking, each glowing through lights() (amGlows). They start under the trees on the screen, more of them low
               down where it is darkest; at most 28.
   SMALL LIFE  now and then a tree's leaves rustle (it sways a pixel, a leaf drops), a bird or two flits out of a tall tree, a crystal glints.
   FOOTPRINTS  on the black sand, the jungle dirt and the ash path (walk.png's blue: amPrints), never on rock, the stairs or the jetty; they fade. ---------- */
const AML = {fog: [], ff: [], ffT: 0, vis: [], birds: [], birdT: 5, bird: null, leaves: [], rustT: 1.5, glints: [], glT: .5, prints: [], pk: new Map(), pat: null, pm: null, fp: {}};
const AM_FOG_D = [1, .72, .4, .1], AM_FOG = '#cbb8ec';
const amR = (a, b) => a + Math.random() * (b - a);
SFX.am_chirp = () => { tone(2700, .05, {type: 'sine', vol: .022, to: 3500}); tone(3100, .05, {type: 'sine', vol: .018, to: 2300, at: .08}); tone(2900, .04, {type: 'sine', vol: .015, to: 3600, at: .16}); };
SFX.am_rustle = () => { hiss(.35, {vol: .018, bp: 3800, att: .1}); };
function amFogInit() { if (AML.fog.length) return; let sd = 7; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647, want = [17, 12, 7, 2]; let n = 0;
  while (AML.fog.length < 38 && n++ < 5000) { const x = 40 + rnd() * 820, y = 110 + rnd() * 960, lv = amLevel(x, y); if (lv < 0 || want[lv] <= 0) continue; want[lv]--;
    AML.fog.push({x, y, w: 70 + rnd() * 90, rows: 3 + Math.floor(rnd() * 4), vx: (rnd() < .5 ? -1 : 1) * (2 + rnd() * 3.5), ph: rnd() * 6.28, d: AM_FOG_D[lv]}); } }
function amFogRow(a, b, y, al, fill, px, py) { a = Math.round(a / 2) * 2; b = Math.round(b / 2) * 2; if (b - a < 2) return; lx.globalAlpha = al; lx.fillStyle = fill; const Y0 = Y(y);
  const dy = Math.abs(y + 1 - py); if (dy < 13 && px > a - 12 && px < b + 12) { const g = Math.round(11 * Math.sqrt(1 - dy * dy / 169) / 2) * 2, l = Math.round(px / 2) * 2;   // (parted round you)
    if (l - g > a) lx.fillRect(X(a), Y0, l - g - a, 2); if (b > l + g) lx.fillRect(X(l + g), Y0, b - l - g, 2); return; }
  lx.fillRect(X(a), Y0, b - a, 2); }
function amFog(m, dt, t) {
  if (!AML.pat) { const c = mk(2, 2), x = c.getContext('2d'); x.fillStyle = AM_FOG; x.fillRect(0, 0, 1, 1); x.fillRect(1, 1, 1, 1); AML.pat = lx.createPattern(c, 'repeat'); AML.pm = new DOMMatrix(); }
  const P = AML.pat; if (P.setTransform) { AML.pm.e = -(cam.x & 1); AML.pm.f = -(cam.y & 1); P.setTransform(AML.pm); }   // (the dither stays put on the ground as the camera moves)
  const x0 = cam.x - 12, x1 = cam.x + cam.lw + 12, y0 = cam.y - 16, y1 = cam.y + cam.lh + 16, ts = t / 1000;
  for (const b of AML.fog) { b.x += b.vx * dt; if (b.x < 10) b.x = 890; else if (b.x > 890) b.x = 10;
    const hw = b.w / 2 + 6, hh = b.rows * 2 + 2; if (b.x + hw < x0 || b.x - hw > x1 || b.y + hh < y0 || b.y - hh > y1) continue;
    const lv = amLevel(b.x, b.y), V = AM.vol, behind = V && b.y < V.base && b.y > V.y && Math.abs(b.x - V.fx) < V.img.width / 2 + b.w / 2;   // (QA, 2 Dec) a bank on the ground BEHIND the volcano
    const dd = behind ? 0 : lv < 0 ? .45 : AM_FOG_D[lv]; b.d += (dd - b.d) * Math.min(1, dt * .5); const A = .14 * b.d; if (A < .012) continue;   //  thins away as it drifts there: it was drawn across its peak
    for (let r = 0, R = b.rows * 2; r < R; r++) { const v = (r + .5) / b.rows - 1, pr = Math.max(0, 1 - v * v), y = Math.round(b.y + (r - b.rows) * 2), j = Math.sin(r * 12.9898 + b.ph * 78.233) * 43758.5453 % 1;   // (a lens, each row its own ragged width and lean)
      const cx = b.x + Math.sin(ts * .5 + r * 1.9 + b.ph) * 7 + j * 9, w = b.w / 2 * pr * (.78 + .22 * Math.sin(ts * .35 + r * 2.7 + b.ph * 2)) + j * 8; if (w < 3) continue;
      amFogRow(cx - w * 1.18 - 3, cx + w * 1.18 + 3, y, A * 1.3, P, m.x, m.y);   // the thin dithered edge
      if (pr < .42) continue;   // (QA, 2 Dec) a bank's top and bottom rows are that dither alone: no solid bar with a ruler-straight edge across the trees
      amFogRow(cx - w * .75, cx + w * .75, y, A, AM_FOG, m.x, m.y); if (pr > .7) amFogRow(cx - w * .42, cx + w * .42, y, A, AM_FOG, m.x, m.y); } }
  lx.globalAlpha = 1; }
function amLife(m, dt, t) {
  amFog(m, dt, t); const V = AML.vis, now = performance.now();
  // fireflies: born under a tree on the screen (more of them low down), they wander and blink, and die out after a while
  let nt = 0; for (const o of V) if (o.tree) nt++; const F = AML.ff, cap = Math.min(28, 5 + nt * 1.6);
  AML.ffT -= dt; if (AML.ffT <= 0 && V.length) { AML.ffT = .1; if (F.length < cap) { const o = V[(Math.random() * V.length) | 0], lv = amLevel(o.fx, o.base);
    if ((o.tree || Math.random() < .15) && Math.random() < [1, .8, .55, .3][Math.max(0, lv)]) F.push({x: o.fx + amR(-16, 16), y: o.base + amR(-4, 12), z: amR(4, 18), a: 0, b: 0, ang: amR(0, 6.28), sp: amR(5, 11), life: amR(7, 14), age: 0, per: amR(1.3, 2.8), ph: Math.random(), s: amR(0, 99)}); } }
  for (let i = F.length - 1; i >= 0; i--) { const f = F[i]; f.age += dt; f.ang += (Math.random() - .5) * 5 * dt; f.x += Math.cos(f.ang) * f.sp * dt; f.y += Math.sin(f.ang) * f.sp * .55 * dt; f.z = clamp(f.z + Math.sin(f.age * 1.7 + f.s) * 5 * dt, 2, 26);
    if (f.age > f.life || f.x < cam.x - 60 || f.x > cam.x + cam.lw + 60 || f.y < cam.y - 40 || f.y > cam.y + cam.lh + 60) { F[i] = F[F.length - 1]; F.pop(); continue; }
    f.a = Math.min(1, f.age / .8, (f.life - f.age) / .8); const c = (f.age / f.per + f.ph) % 1; f.b = c < .6 ? Math.sin(c / .6 * Math.PI) : 0;
    if (f.b < .12) continue; const px = X(f.x), py = Y(f.y - f.z); lx.globalAlpha = f.a; if (f.b > .55) { lx.fillStyle = '#a45cf0'; lx.fillRect(px - 1, py, 3, 1); lx.fillRect(px, py - 1, 1, 3); } lx.fillStyle = '#f6e2ff'; lx.fillRect(px, py, 1, 1); }
  lx.globalAlpha = 1;
  // the leaves: a tree rustles (amObjs sways it a pixel) and drops a leaf or two
  AML.rustT -= dt; if (AML.rustT <= 0) { AML.rustT = amR(1.2, 3.2); const o = V.length && V[(Math.random() * V.length) | 0]; if (o && o.tall) { o.rust = now + 520; if (Math.hypot(o.fx - m.x, o.base - m.y) < 90) sfx('am_rustle');
      for (let n = 0, N = 1 + (Math.random() < .5); n < N && AML.leaves.length < 12; n++) AML.leaves.push({x: o.fx + amR(-9, 9), y: o.base + amR(0, 6), z: o.base - (o.y + o.img.height * amR(.15, .4)), t: 0, ph: amR(0, 6.28), c: o.k.startsWith('pine') ? '#2f6a78' : '#4c8a3c'}); } }
  for (let i = AML.leaves.length - 1; i >= 0; i--) { const q = AML.leaves[i]; q.t += dt; q.z -= 13 * dt; q.x += Math.sin(q.t * 3 + q.ph) * 9 * dt; if (q.z <= 0 || q.t > 4) { AML.leaves.splice(i, 1); continue; }
    lx.fillStyle = q.c; lx.fillRect(X(q.x), Y(q.y - q.z), Math.sin(q.t * 6 + q.ph) > 0 ? 2 : 1, 1); }
  // a bird or two out of a tall tree
  AML.birdT -= dt; if (AML.birdT <= 0) { AML.birdT = amR(6, 13); const o = V.length && V[(Math.random() * V.length) | 0]; if (o && o.tall) { const dir = Math.random() < .5 ? -1 : 1, h = o.base - (o.y + 8); o.rust = now + 400; sfx('am_chirp');
      for (let n = 0, N = Math.random() < .4 ? 2 : 1; n < N; n++) AML.birds.push({x: o.fx + amR(-5, 5), y: o.base + n * 3, z: h + n * 4, vx: dir * amR(48, 70), vz: amR(22, 36), t: -n * .18, ph: n}); } }
  if (AML.birds.length) { if (!AML.bird) AML.bird = [pxIcon(['K.K', '.K.'], {K: '#1a1430'}), pxIcon(['...', 'KKK'], {K: '#1a1430'}), pxIcon(['.K.', 'K.K'], {K: '#1a1430'})];
    for (let i = AML.birds.length - 1; i >= 0; i--) { const q = AML.birds[i]; q.t += dt; if (q.t < 0) continue; q.x += q.vx * dt; q.z += q.vz * dt; q.vz += 6 * dt; if (q.t > 3.2) { AML.birds.splice(i, 1); continue; }
      const im = AML.bird[[0, 1, 2, 1][Math.floor(q.t * 14 + q.ph) % 4]]; lx.drawImage(im, X(q.x) - 1, Y(q.y - q.z)); } }
  // a crystal glints
  AML.glT -= dt; if (AML.glT <= 0) { AML.glT = amR(.25, .75); const o = V.length && V[(Math.random() * V.length) | 0]; if (o && o.glow && AML.glints.length < 6) AML.glints.push({x: o.fx + amR(-.22, .22) * o.img.width, y: o.y + o.img.height * amR(.12, .5), t: 0}); }
  for (let i = AML.glints.length - 1; i >= 0; i--) { const g = AML.glints[i]; g.t += dt; if (g.t > .3) { AML.glints.splice(i, 1); continue; } const px = X(g.x), py = Y(g.y); lx.fillStyle = '#ffffff';
    if (g.t > .08 && g.t < .22) { lx.fillRect(px - 1, py, 3, 1); lx.fillRect(px, py - 1, 1, 3); if (g.t > .12 && g.t < .18) { lx.fillStyle = '#eabcff'; lx.fillRect(px - 2, py, 1, 1); lx.fillRect(px + 2, py, 1, 1); lx.fillRect(px, py - 2, 1, 1); lx.fillRect(px, py + 2, 1, 1); } } else lx.fillRect(px, py, 1, 1); }
}
/* the footprints (the snow's in index.html, made local here): a print each 12 px a foot travels, left and right in turn; on sand they last longest */
const AM_FPC = {1: {d: 'rgba(0,0,0,.62)', m: 'rgba(0,0,0,.42)', l: 'rgba(200,190,240,.34)'}, 2: {d: 'rgba(16,8,0,.58)', m: 'rgba(16,8,0,.38)', l: 'rgba(140,170,100,.26)'}, 3: {d: 'rgba(26,20,40,.5)', m: 'rgba(26,20,40,.32)'}}, AM_FPL = [0, 6500, 5000, 3600];
function amFoot(dir, side, mt) { const k = dir + side + mt; if (AML.fp[k]) return AML.fp[k]; const C = AM_FPC[mt], P = FOOT_PAT, H = P.length, W = P[0].length;
  const rot = dir === 'front' ? 2 : dir === 'right' ? 1 : dir === 'left' ? 3 : 0, c = mk(rot % 2 ? H : W, rot % 2 ? W : H), x = c.getContext('2d');
  for (let y = 0; y < H; y++) for (let i = 0; i < W; i++) { const ch = P[y][side > 0 ? W - 1 - i : i]; if (ch === '.' || !C[ch]) continue; x.fillStyle = C[ch];
    const [a, b] = rot === 0 ? [i, y] : rot === 1 ? [H - 1 - y, i] : rot === 2 ? [W - 1 - i, H - 1 - y] : [y, W - 1 - i]; x.fillRect(a, b, 1, 1); }
  return AML.fp[k] = c; }
function amPrints(people, dt) { if (!AM.mat) return; const now = performance.now(), P = AML.prints;
  for (const p of people) { if (p.pose || (p.alpha ?? 1) < .4 || FLY[p.name] || (STACK[p.name] && !STACK[p.name].walk)) continue;
    const fl = footLand(p); if (fl !== null) { if (!fl || !p.walk) continue; const xi = Math.round(fl.x), yi = Math.round(fl.y), mt = xi < 0 || yi < 0 || xi >= AM_W || yi >= AM_H ? 0 : AM.mat[yi * AM_W + xi]; if (mt) P.push({x: fl.x, y: fl.y, a: window.W3D && W3D.on ? fl.a : undefined, dir: p.dir, side: fl.side, mt, t: now}); if (P.length > 160) P.shift(); continue; }   // the real foot (index.html, footLand)
    const key = p.e || p.name, L = AML.pk.get(key), x = p.x, y = p.y;
    if (!L) { AML.pk.set(key, {x, y, d: 0, n: 0, px: x, py: y}); continue; } const dd = Math.hypot(x - L.x, y - L.y); L.x = x; L.y = y; if (dd > 30 || !p.walk) { L.d = 0; continue; }
    L.d += dd; if (L.d < 12) continue; L.d = 0; L.n++; const gx = x - L.px, gy = y - L.py, gd = Math.hypot(gx, gy); L.px = x; L.py = y; const xi = Math.round(x), yi = Math.round(y); if (xi < 0 || yi < 0 || xi >= AM_W || yi >= AM_H) continue;
    const mt = AM.mat[yi * AM_W + xi]; if (!mt) continue; const up = p.dir === 'front' || p.dir === 'back', side = L.n % 2 ? 1 : -1;
    if (window.W3D && W3D.on) { if (gd > 2 && gd < 60) P.push({x: x - gy / gd * side * 2.6, y: y + gx / gd * side * 2.6, a: Math.atan2(gy, gx), dir: p.dir, side, mt, t: now}); if (P.length > 160) P.shift(); continue; }
    P.push({x: xi + (up ? side * 2 : 0), y: yi + (up ? 0 : side * 2), dir: p.dir, side, mt, t: now}); if (P.length > 160) P.shift(); }
  while (P.length && now - P[0].t > 6500) P.shift(); const d3 = window.W3D && W3D.on;
  for (const f of P) { const k = (now - f.t) / AM_FPL[f.mt]; if (k >= 1) continue; if (d3) { if (f.h3 === undefined) f.h3 = amHid3(f.x, f.y); if (f.h3) continue; W3D.at(f.x, f.y); } const xx = X(f.x), yy = Y(f.y); if (xx < -8 || yy < -8 || xx > cam.lw + 8 || yy > cam.lh + 8) continue;
    if (d3 && f.a !== undefined) { W3D.print(xx, yy, f.a, f.side, f.mt === 1 ? 3 : f.mt === 2 ? 2 : 4, k < .5 ? 1 : Math.ceil((1 - k) * 10) / 5); continue; }
    const im = amFoot(f.dir, f.side, f.mt); lx.globalAlpha = 1 - k * k; lx.drawImage(im, xx - (im.width >> 1), yy - (im.height >> 1)); }
  lx.globalAlpha = 1; }

/* ---------- what stands on the island: the trees and rocks, the camp, the cave, the volcano; the fallen rocks of the trap ---------- */
function amObjs(m, dt, t) {
  if (window.W3D && W3D.on) return amObjs3(m, dt, t);   // (w3cay.js: the trees, the cave, the camp and the volcano are blocks there)
  const out = [], x0 = cam.x - 70, x1 = cam.x + cam.lw + 70, y0 = cam.y - 8, y1 = cam.y + cam.lh + 190, V = AML.vis, now = performance.now(); V.length = 0;
  for (const o of AM.items) { if (o.base < y0 || o.y > y1 || o.x > x1 || o.x + o.img.width < x0) continue;
    if (!o.nofade) { const hid = m.y < o.base - 1 && m.y > o.y + 6 && m.x > o.x + 3 && m.x < o.x + o.img.width - 3; o.a = clamp(o.a + (hid ? -1 : 1) * dt * 4, o.vol ? .6 : .45, 1); }   // the one you are behind fades
    if (o.base > cam.y && o.y < cam.y + cam.lh && o.fx > cam.x && o.fx < cam.x + cam.lw) V.push(o);   // (on the screen: where the fireflies, birds and glints may start)
    const r = o.rust > now ? (Math.floor(now / 85) % 2 ? 1 : 0) : 0;   // a tree whose leaves are rustling sways a pixel
    const q = {img: o.img, x: o.x + r, y: o.y, base: o.base, prof: o.prof}; if (o.a < 1) q.alpha = o.a; out.push(q); }
  if (AM.rocks) for (const r of AM.rocks) { const T = AM.trap; if (T && T.t < r.at) continue; if (!AM.boulder && IMG['pirate/props'] && PQ.J) AM.boulder = seaCut(IMG['pirate/props'], PQ.J.props.boulder); const im = r.k === 3 && AM.boulder ? AM.boulder : PQ_ROCKS[r.k % 3]; out.push({img: im, x: r.x - (im.width >> 1), y: r.y - im.height + 1 - r.z, base: r.y}); }
  return out;
}
function amGlows(t) { const L = [], C = AM.crater; if (C) { L.push([C[0], C[1], 46, '255,130,40', .5, 1], [C[0], C[1] + 40, 30, '255,90,30', .22, 2]); }
  const T = AM.trap, Tp = amSpot('trap'), pu = T ? ramp(T.t, .2, 2.2) * (.55 + .45 * Math.sin(T.t * 13)) * (1 - ramp(T.t, 3.4, 4.2)) : 0;   // (the trap: the crystals round the cave throb, faster and brighter)
  for (const o of AM.items) { if (!o.glow || L.length > 26 || o.base < cam.y || o.base > cam.y + cam.lh + 40 || o.fx < cam.x - 20 || o.fx > cam.x + cam.lw + 20) continue;
    const near = pu > 0 && Math.hypot(o.fx - Tp[0], o.base - Tp[1]) < 170; L.push([o.fx, o.y + o.img.height * .45, near ? 13 + 9 * pu : 13, near ? '200,90,255' : '170,100,255', near ? .26 + .5 * pu : .26, o.fx]); }
  if (pu > 0) L.push([Tp[0], Tp[1] - 16, 26, '170,70,255', .5 * pu, 31], [Tp[0] - 30, Tp[1] - 8, 14, '200,110,255', .35 * pu, 32], [Tp[0] + 30, Tp[1] - 8, 14, '200,110,255', .35 * pu, 33]);
  for (const f of AML.ff) if (f.b > .12 && L.length < 48) L.push([f.x, f.y - f.z, 5 + 3 * f.b, '190,100,255', .55 * f.b * f.a, f.s]);   // the fireflies glow
  const F = AM.J.camp.find(c => c[0] === 'firepit'); if (F && PQ.s >= 5) L.push([F[1], F[2] - 4, 20, '255,170,80', .3, 7]);
  return L; }

/* ---------- the survivors (pq 5 and on): out from behind the tent the first time, then at their camp ---------- */
/* (23 Dec 2026) round the tent's open end, past the fire, one after the other: they used to come straight through the canvas. Who hides where, the way to each one's place, and when they set off and get there */
const SURV_WAY = [[1, [[386, 934], [390, 949], [362, 955], [351, 970]], .3, 2.1], [0, [[386, 934], [392, 949], [404, 966], [396, 988]], .55, 2.4], [2, [[386, 934], [392, 949], [405, 966]], .85, 2.6]];
function amSurvAt(i, t) { const S = AM.surv, c = amSpot('camp')[i], W = SURV_WAY[i]; if (!S || !S.cut || S.t >= W[3]) return [c[0], c[1], false, 'front']; const L = [amSpot('hide')[W[0]], ...W[1], c]; let n = 0; for (let j = 1; j < L.length; j++) n += Math.hypot(L[j][0] - L[j - 1][0], L[j][1] - L[j - 1][1]);
  const u = ramp(S.t, W[2], W[3]); let d = n * (1 - (1 - u) * (1 - u * .35)); for (let j = 1; j < L.length; j++) { const a = L[j - 1], b = L[j], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (d <= l || j === L.length - 1) { const k = Math.min(1, d / l); return [lerp(a[0], b[0], k), lerp(a[1], b[1], k), u > 0, u > 0 ? dirFrom(b[0] - a[0], b[1] - a[1]) : 'front']; } d -= l; } }
function amPeople(m, t) { const out = []; if (typeof PQ === 'undefined' || !PQ.artOk || PQ.s < 5 || !(PQ.s >= 6 || AM.surv || AM.done)) return out;
  const T = AM.talk, who = T && T.who === 'surv' ? T.L[T.i][0] : -1;
  for (let i = 0; i < 3; i++) { const p = amSurvAt(i, t), hop = who === i ? Math.round(Math.abs(Math.sin(t / 170)) * 2) : 0; out.push({e: AM.npc, name: 'pqs' + (i + 1), dir: p[3], x: p[0], y: p[1] - hop, sortY: p[1], t, phase: 300 + i * 900, walk: p[2]}); }
  return out; }
function amSurvStart(cut) { if (!PQ.artOk) { pqArt(); if (PQ.art) PQ.art.then(() => { if (PQ.artOk) amSurvStart(cut); }); return; } const m = WL.me; if (AM.talk) amHush(); AM.surv = {t: 0, cut: !!cut, said: false};
  if (cut) { m.path = []; m.todo = null; m.walk = false; m.dir = 'left'; hallBars(true); } }
function amSurvTick(dt) { const S = AM.surv; if (!S || !S.cut) return; S.t += dt;
  if (S.t > 2.6 && !S.said) { S.said = true; amSay(SURV_FIRST, () => { AM.surv = null; AM.done = 1; hallBars(false); pqOp('pqSurv').then(r => pqSet(r.s), e => wlSay(e.message, 'bad')); }, 'surv'); } }
function amSurvTalk() { if (AM.talk || performance.now() < AM.coolT || AM.surv) return; if (PQ.s === 5) amSay(SURV_FIRST, () => { pqOp('pqSurv').then(r => pqSet(r.s), e => wlSay(e.message, 'bad')); }, 'surv'); else if (PQ.s >= 6) amSay(SURV_AGAIN, null, 'surv'); }

/* ---------- talking: the night films' subtitles (mine.js sayLine), a tap or the yellow button for the next line ---------- */
function amSay(L, end, who) { const m = WL.me; m.path = []; m.todo = null; m.walk = false; AM.talk = {L, i: 0, end, who}; amLine(); }
function amLine() { const T = AM.talk, l = T.L[T.i]; sfx('pip'); sayLine(typeof l === 'string' ? l : l[1], T.who === 'surv' ? 'pqs' + (l[0] + 1) : T.who); }
function amNext() { const T = AM.talk; if (!T) return; if (sayTyping()) { sayFinish(); return; } if (++T.i < T.L.length) { amLine(); return; } const end = T.end; amHush(); if (end) end(); }
function amHush() { AM.talk = null; AM.coolT = performance.now() + 700; sayOff(); }

/* ---------- THE TRAP (pirate.js's, moved here: the cave at the volcano's foot, the first time you walk up to it at pq 3-4, and again after a lost fight)
   (1 Dec 2026, his note: "when entering the volcano, the rocks fall which dont make sense then the camera moves down which also doesnt make sense")
   Now it happens AT the cave, and the camera never leaves you: it only leans in on the cave mouth, and shakes. 4.4 s, bars on:
     0     the ground trembles, a deep rumble grows (am_quake), dust trickles from the cave's roof, the crystals round the cave throb purple (amGlows)
     1.0   you walk on into the dark of the mouth (you fade as you go in: the cave's own picture covers you)
     2.4   the mouth caves in behind you: a short rockfall right AT the entrance, thuds, dust | 3.3 it settles and the screen goes dark
     4.4   the server (pqCay), then the fight (amFight fades to the arena) ---------- */
SFX.am_quake = () => { tone(36, 2.8, {type: 'sawtooth', vol: .06, to: 50, vib: [6, 3]}); tone(55, 2.6, {type: 'triangle', vol: .13, to: 41}); hiss(2.8, {vol: .08, lp: 240, att: 1.6}); hiss(1.2, {vol: .03, bp: 900, at: 1.4, att: .5}); };
SFX.am_cavein = () => { tone(70, .9, {type: 'triangle', vol: .3, to: 28}); tone(44, 1.2, {type: 'sine', vol: .26, to: 24}); hiss(.9, {vol: .22, lp: 700}); hiss(.25, {vol: .1, hp: 2400, at: .05}); };
SFX.am_trickle = () => { hiss(.12, {vol: .025, hp: 3000}); };
function amTrapStart() { const m = WL.me, T = amSpot('trap'); if (AM.talk) amHush(); m.path = []; m.todo = null; m.walk = false; m.dir = 'back'; WL.sel = null; wlMenu(); hallBars(true); sfx('am_quake'); AM.armed = false;
  // the rocks that seal the mouth (x across it, y just in front of its foot, which picture, when it lands)
  AM.rocks = [[-15, 2, 0, 2.4], [13, 3, 1, 2.52], [-3, 4, 3, 2.62], [21, 5, 2, 2.75], [-22, 5, 1, 2.85], [6, 6, 0, 2.95], [-10, 7, 2, 3.05]].map(q => ({x: T[0] + q[0], y: T[1] + q[1], k: q[2], at: q[3], z: 90, down: false}));
  AM.trap = {t: 0, kick: 0, dk: 0, from: [m.x, m.y], to: [T[0], T[1] - 7], dust: [], dT: 0}; }
function amTrapTick(dt, m) { const T = AM.trap; if (!T) return; T.t += dt; T.kick = Math.max(0, T.kick - dt * 3);
  if (T.t > 1 && T.t < 1.1 && !T.r2) { T.r2 = 1; sfx('pq_rumble'); }
  // in you go: a few steps, into the dark of the mouth
  const k = ease(ramp(T.t, 1, 2.2)); if (T.t >= 1 && T.t < 2.3) { m.x = lerp(T.from[0], T.to[0], k); m.y = lerp(T.from[1], T.to[1], k); m.dir = 'back'; m.walk = T.t < 2.2; T.walking = true; } else T.walking = false;
  T.fade = 1 - ramp(T.t, 1.5, 2.2);
  for (const r of AM.rocks) if (!r.down && T.t >= r.at) { r.z -= dt * 420; if (r.z <= 0) { r.z = 0; r.down = true; sfx(r === AM.rocks[0] ? 'am_cavein' : 'pq_thud'); puffAt(r.x, r.y, 9); T.kick = 1; } }
  // dust from the cave's roof: a trickle that thickens, then a pour as it comes down
  T.dT -= dt; const C = AM.cave, rate = T.t < 2.4 ? .16 - .12 * ramp(T.t, 0, 2.2) : T.t < 3.2 ? .015 : 1;
  if (C && T.dT <= 0 && T.dust.length < 60) { T.dT = rate; const n = T.t > 2.4 && T.t < 3.2 ? 3 : 1; for (let i = 0; i < n; i++) T.dust.push({x: C.fx + (Math.random() * 2 - 1) * 15, y: C.y + 13 + Math.random() * 4, vy: 4 + Math.random() * 10, floor: C.base - 1 - Math.random() * 3, c: Math.random() < .5 ? 0 : 1, s: Math.random() < .25 ? 2 : 1}); if (Math.random() < .3) sfx('am_trickle'); }
  for (let i = T.dust.length - 1; i >= 0; i--) { const d = T.dust[i]; d.vy += 90 * dt; d.y += d.vy * dt; if (d.y >= d.floor) T.dust.splice(i, 1); }
  T.dk = .7 * ramp(T.t, 3.3, 4.3);   // trapped: the light goes
  const amp = .35 + 1.1 * ramp(T.t, .2, 2.4) - 1.2 * ramp(T.t, 3.2, 3.8) + T.kick * 2.4; AM.shx = Math.round((Math.random() * 2 - 1) * Math.max(0, amp)); AM.shy = Math.round((Math.random() * 2 - 1) * Math.max(0, amp) * .6);
  if (T.t >= 4.4 && !T.ask) { T.ask = true; AM.shx = AM.shy = 0; pqOp('pqCay').then(r => { pqSet(r.s); amFight(); }, e => { amTrapEnd(true); wlSay(e.message, 'bad'); }); } }
function amTrapDraw() { const T = AM.trap; if (!T) return; for (const d of T.dust) { lx.fillStyle = d.c ? '#8c8aa6' : '#5a5870'; lx.fillRect(X(d.x), Y(d.y), d.s, d.s); } }
function amTrapDark() { const T = AM.trap; if (T && T.dk > 0) { lx.fillStyle = `rgba(6,4,14,${T.dk.toFixed(3)})`; lx.fillRect(0, 0, cam.lw, cam.lh); } }
function amTrapEnd(back) { const T = AM.trap, m = WL.me; if (back && T && m && m.loc === AMETHYST) { m.x = T.from[0]; m.y = T.from[1]; m.dir = 'front'; netMove(); }   // (nothing happened after all: back out where you stood)
  AM.trap = null; AM.rocks = null; AM.shx = AM.shy = 0; hallBars(false); }
function amRings(dt) { const R = AM.rings; if (!R.length) return; const im = IMG['sea/fx'], F = typeof OC !== 'undefined' && OC.J && OC.J.fx && OC.J.fx.ring;
  for (let i = R.length - 1; i >= 0; i--) { const p = R[i]; p.t += dt; if (p.t >= p.l) { R.splice(i, 1); continue; } if (!im || !F) continue; lx.drawImage(im, Math.min(F.n - 1, Math.floor(p.t / p.l * F.n)) * F.w, F.y, F.w, F.h, X(p.x) - (F.w >> 1), Y(p.y) - (F.h >> 1), F.w, F.h); } }

/* ---------- THE FIGHT: crab.js (its contract, in pirate.js). It takes you to its arena from here and brings you back here when you have the jewel; onWin
   says where: the foot of the mountain by the camp ('after'), where the stone card and the survivors follow ---------- */
function amFight() { AM.fight = true; const won = () => { if (!AM.fight) return; AM.fight = false; AM.after = true; const A = amSpot('after');
    try { if (typeof KC !== 'undefined' && KC.from && KC.from.loc === AMETHYST) { KC.from.x = A[0]; KC.from.y = A[1]; KC.from.dir = 'front'; } } catch (e) {}
    const m = WL.me; if (m && m.loc === AMETHYST && !WL.fading) { const xf = $('#xfade'); xf.classList.add('on'); setTimeout(() => { m.x = A[0]; m.y = A[1]; m.dir = 'front'; AM.camOk = false; netMove(); xf.classList.remove('on'); }, 240); } };
  const xf = $('#xfade'), from = AM.trap && AM.trap.from, out = () => { const m = WL.me; if (from && m && m.loc === AMETHYST) { m.x = from[0]; m.y = from[1]; m.dir = 'front'; netMove(); } };   // (no fight after all: out of the cave mouth again)
  xf.classList.add('on'); setTimeout(() => { amTrapEnd();
    if (typeof window.crabFight === 'function') { let ok = false; try { ok = window.crabFight({onWin: won, onLose() {}}) !== false; } catch (e) { console.error(e); } if (!ok) { AM.fight = false; out(); xf.classList.remove('on'); AM.armed = true; } }
    else if (pqLab()) { xf.classList.remove('on'); toast('crab.js is not loaded: the lab wins the fight for you'); setTimeout(won, 1200); }
    else { AM.fight = false; out(); xf.classList.remove('on'); AM.armed = true; wlSay('The fight is not ready yet.', 'bad'); } }, 240); }
// back from the fight: the stone, then the survivors
function amAfterTick(dt, m) { if (AM.after && !WL.fading && m.loc === AMETHYST) { AM.after = false; AM.stoneT = .45; }
  if (AM.stoneT >= 0) { AM.stoneT -= dt; if (AM.stoneT < 0) { AM.stoneT = -1; AM.pend = true;
      pqOp('pqCrab').then(r => { pqSet(r.s); AM.pend = false; if (r.got) itemGot('THE SEEING STONE', PQ_STONE, '190,120,255', () => amSurvStart(true)); else AM.done = 1; }, e => { AM.pend = false; wlSay(e.message, 'bad'); AM.armed = true; }); } } }

/* ---------- getting here and away ---------- */
function amFromSea() { const m = WL.me; if (AM.going || !AM.J) return; AM.going = true; AM.ves = OC.boat; AM.moor = OC.boat.at; AM.mineAt = OC.mine.at; m.path = []; m.todo = null; m.walk = false;
  ldWait(amArt()).then(() => { AM.going = false; const m = WL.me; if (m && m.loc === SEA && scene === scenes.town) { WL.fading = false; wlDoor(AMETHYST); } },
    () => { AM.going = false; AM.noAuto = performance.now() + 4000; wlSay('The island is not loading. Try again.', 'bad'); }); }
function amToSea() { const m = WL.me; if (AM.leaving || WL.fading || amBusy() || !m || m.loc !== AMETHYST) return; AM.leaving = true;
  const B = AM.ves || (typeof PQ !== 'undefined' && PQ.ship) || OC.boat, mo = AM.moor >= 0 ? AM.moor : (typeof PQ !== 'undefined' && PQ.moor ? PQ.moor.amethyst : 0), mine = AM.mineAt;
  const put = () => { const m = WL.me; AM.leaving = false; if (typeof PQ !== 'undefined') PQ.back = false; if (OC.cut) cutEnd(true); OC.hop = OC.dock = null; OC.boat = B; seaMoorBoat(mo, B);
    if (mine >= 0 && OC.mine !== B && OC.mine.at !== mine) seaMoorBoat(mine, OC.mine); OC.sail = true; OC.tgt = null; OC.auto = null; m.x = B.x; m.y = B.y; m.path = []; m.todo = null; m.walk = false; OC.camOk = false; AM.noAuto = performance.now() + 1500; netMove(); };
  if (typeof PQ !== 'undefined') PQ.back = true; OC.noCut = true;
  const wait = (n = 0) => { const m = WL.me; if (m && m.loc === SEA && scene === scenes.town && !WL.fading) put(); else if (n < 200) setTimeout(() => wait(n + 1), 60); else { AM.leaving = false; if (typeof PQ !== 'undefined') PQ.back = false; } };
  wlDoor(SEA); wait(); }
AMH.from = was => { const A = amSpot('after'), J = amSpot('spawn'); if (was === (typeof CRAB !== 'undefined' ? CRAB : -9) || AM.after) return [A[0], A[1], 'front']; return AM.labAt ? AM.labAt : [J[0], J[1], 'back']; };
AMH.enter = was => { AM.camOk = false; AM.labAt = null; AM.leaving = false; if (typeof pqArt === 'function') pqArt(); if (typeof PQ !== 'undefined' && PQ.s >= 3 && PQ.s <= 4 && !AM.fight) AM.armed = true; AM.fc = {n: 0, sum: 0, max: 0}; };

/* ---------- the frame ---------- */
function amTick(dt, t, m) {
  amTrapTick(dt, m); amSurvTick(dt); amAfterTick(dt, m);
  if (typeof PQ === 'undefined') return; const free = !amBusy() && !m.ko && !WL.fading && !document.querySelector('.modal.on');
  if (free && PQ.s >= 3 && PQ.s <= 4 && !AM.fight) { const T = amSpot('trap'); if (!AM.armed && m.y > T[1] + 80) AM.armed = true; if (AM.armed && Math.hypot(m.x - T[0], (m.y - T[1]) * 1.4) < 20) amTrapStart(); }
  if (PQ.s >= 5 && PQ.artOk && !AM.pend && AM.stoneT < 0 && !AM.after && !(AM.surv && AM.surv.cut) && !(PQ.s === 5 && document.querySelector('#itemModal.on'))) AM.done = 1;   // (not while the Seeing Stone's card is up: they have not come out yet)
  // (1 Dec, his note: "remove the Next button in dialogue") no button at all here: the survivors are talked to by walking up to them or tapping them, and a tap anywhere is the next line (AMH.joy, AMH.tap)
}
AMH.frame = (m, people, dt, t, H) => {
  const f0 = performance.now();
  if (!AM.ok) { amView(m.x, m.y); lx.fillStyle = '#123a6e'; lx.fillRect(0, 0, cam.lw, cam.lh); if (!AM.art) amArt().catch(() => {}); return new Map(); }
  amTick(dt, t, m);
  if (window.amFrame3) { const h3 = amFrame3(m, people, dt, t); if (h3) return h3; }   // (23 Dec 2026: the 3D world, w3cay.js)
  let fx = m.x, fy = m.y + (LAND ? 2 : 24); const T = AM.trap, S = AM.surv;
  if (T) { const P = amSpot('trap'), a = ease(ramp(T.t, 0, 1.8)); fx = lerp(fx, P[0], a); fy = lerp(fy, P[1] - 6, a); }   // (on you and the cave mouth in front of you: a slow lean in, never away)
  else if (S && S.cut) { const C = amSpot('camp')[1], a = ease(ramp(S.t, 0, .8)); fx = lerp(fx, C[0], a); fy = lerp(fy, C[1] - 6, a); }
  else if (window.amCam) try { const c = amCam(fx, fy, m); if (c) { fx = c[0]; fy = c[1]; } } catch (e) {}   // (8 Dec: jewel.js, the Seeing Stone's rock)
  if (!AM.camOk || Math.hypot(fx - AM.cx, fy - AM.cy) > 700) { AM.cx = fx; AM.cy = fy; AM.camOk = true; }
  const ck = Math.min(1, dt * (T ? 2.5 : 9)); AM.cx += (fx - AM.cx) * ck; AM.cy += (fy - AM.cy) * ck;
  amView(AM.cx + (AM.shx || 0), AM.cy + (AM.shy || 0));
  const under = typeof seaUnder === 'function' ? seaUnder : f => f(); under(() => {   // (the water and the ground are mixed small and blown up once: sea.js seaUnder)
  if (typeof seaWater === 'function' && typeof OC !== 'undefined' && OC.J && IMG['sea/water']) seaWater(t, 0); else { lx.fillStyle = '#123a6e'; lx.fillRect(0, 0, cam.lw, cam.lh); }
  { const sx = Math.max(0, cam.x), sy = Math.max(0, cam.y), sw = Math.min(AM_W, cam.x + cam.lw) - sx, sh = Math.min(AM_H, cam.y + cam.lh) - sy; if (sw > 0 && sh > 0) lx.drawImage(AM.G, sx, sy, sw, sh, sx - cam.x, sy - cam.y, sw, sh); } });   // only the part on the screen
  amPrints(people, dt); amRings(dt);
  if (WL.sel && WL.sel.loc === m.loc) { const q = Math.floor(t / 200) % 2; lx.strokeStyle = q ? '#ffd25e' : '#fff2a8'; lx.lineWidth = 1; lx.beginPath(); lx.ellipse(X(WL.sel.x) + .5, Y(WL.sel.y) + .5, 9 + q, 3 + q * .5, 0, 0, 7); lx.stroke(); }
  if (T && T.fade < 1) for (const p of people) if (p.e === m) p.alpha = Math.max(0, T.fade);   // (into the dark of the cave mouth)
  const extra = amPeople(m, t), hits = drawScene(extra.length ? people.concat(extra) : people, null, null, amObjs(m, dt, t)); for (const p of extra) hits.delete(p);
  if (T && T.fade < .6) for (const p of people) if (p.e === m) hits.delete(p);   // (gone into the cave: no name over the rocks)
  wlFx(dt, m.loc); drawPuffs(dt); wlCases(dt, m.loc);
  amTrapDraw(); amSmoke(dt, t);
  amLife(m, dt, t);   // the fog, the fireflies, the birds, the leaves, the glints
  lights(amGlows(t), t); lx.fillStyle = 'rgba(70,30,110,.07)'; lx.fillRect(0, 0, cam.lw, cam.lh); vignette(.32);   // dusk on the Cay
  amTrapDark();
  if (typeof plMarks === 'function') plMarks(t);
  if (typeof seaBannerDraw === 'function') seaBannerDraw(dt, t);   // (NEW ISLAND UNLOCKED: you were on the jetty a moment ago)
  const F = AM.fc; if (F) { const d = performance.now() - f0; F.n++; F.sum += d; F.max = Math.max(F.max, d); }   // the frame's own cost (window.amCost())
  return hits;
};
window.amCost = () => { const F = AM.fc; if (!F || !F.n) return null; const r = {frames: F.n, avgMs: +(F.sum / F.n).toFixed(2), maxMs: +F.max.toFixed(2)}; AM.fc = {n: 0, sum: 0, max: 0}; return r; };
AMH.joy = (m, J) => { if (amWalkUp(m, J)) return true; const E = amSpot('jettyEnd'); if (J.y > .5 && m.y > E[1] - 8 && Math.abs(m.x - E[0]) < 14) amToSea(); return true; };
AMH.tap = (e, m, x, y) => {
  if (AM.trap || AM.fight || AM.stoneT >= 0 || (AM.surv && AM.surv.cut && !AM.talk)) return true; if (AM.talk) { amNext(); return true; }
  if (m.seat) { wlUp(m); return true; }
  if (typeof PQ !== 'undefined' && PQ.s >= 5 && PQ.artOk && AM.done) for (let i = 0; i < 3; i++) { const p = amSurvAt(i, 0); if (Math.abs(x - p[0]) < 10 && y > p[1] - 32 && y < p[1] + 5) { const C = amSpot('camp')[1]; wlGo(m, C[0], C[1] + 16, amSurvTalk); return true; } }
  const E = amSpot('jettyEnd'); if (Math.abs(x - E[0]) < 16 && y > E[1] - 16) { wlGo(m, E[0], E[1], amToSea); return true; }
  if (window.amShipAt && amShipAt(e)) { wlGo(m, E[0], E[1], amToSea); return true; }   // your ship beside the jetty (w3cay.js): a finger on her takes you aboard
  const up = window.W3D && W3D.places[AMETHYST] && W3D.F.bigcay && W3D.F.bigcay.ok ? 0 : 6;   // (in the 3D world a finger on the ground is that very spot)
  wlGo(m, x, y + up); holdWalk(e, scenes.town, (x, y) => { const m = WL.me; if (m.loc === AMETHYST && !m.ko && !amBusy()) wlGo(m, x, y + up); });
  return true;
};

/* ---------- walked up into one of the survivors (pushing the stick toward them, right beside them): they talk, as Blight and Pip do (pirate.js pqWalkUp) ---------- */
function amWalkUp(m, J) { if (typeof PQ === 'undefined' || PQ.s < 5 || !PQ.artOk || !AM.done || AM.talk || amBusy() || m.ko || !J) return false;
  const jl = Math.hypot(J.x, J.y); if (jl < .3) return false;
  for (let i = 0; i < 3; i++) { const p = amSurvAt(i, 0), dx = p[0] - m.x, dy = p[1] - m.y, d = Math.hypot(dx, dy); if (d < 20 && d > 0 && (J.x * dx + J.y * dy) / (jl * d) > .55) { amSurvTalk(); return !!AM.talk; } }
  return false; }

/* ---------- wrapped round the game's own (the way sea.js and pirate.js do it) ---------- */
{ const ws = wlStep; wlStep = function (e, dt) { if (e === WL.me && e.loc === AMETHYST && AM.trap && AM.trap.walking) return;   // (the trap walks you into the cave itself)
    if (e === WL.me && e.loc === AMETHYST && (AM.talk || AM.trap || AM.fight || AM.stoneT >= 0 || (AM.surv && AM.surv.cut))) { e.walk = false; e.path = []; return; } return ws(e, dt); }; }
{ const jv = joyVec; joyVec = function () { const m = WL.me; return m && m.loc === AMETHYST && scene === scenes.town && (AM.trap || AM.fight || AM.stoneT >= 0 || (AM.surv && AM.surv.cut)) ? null : jv(); }; }
{ const q = quiet; quiet = function (now) { const m = WL.me; if (m && m.loc === AMETHYST && scene === scenes.town && (AM.trap || AM.surv || AM.talk || AM.rings.length)) return false; return q(now); }; }
// at sea: the island's pictures come in when you sail near it; stepping onto its jetty takes you onto the island
if (typeof SEH !== 'undefined') { const fr = SEH.frame; SEH.frame = (m, people, dt, t, H) => { try { const I = OC.J && OC.J.isles.amethyst;
      if (I && AM.J) { if (!AM.art && Math.hypot(m.x - I.cx, m.y - I.cy) < 900) amArt().catch(() => {});
        if (!OC.sail && !seaBusy() && !WL.fading && !m.ko && performance.now() > AM.noAuto) { const r = seaRegAt(m.x, m.y); if (r && r.id === 'amethyst' && (!r.hi || seaMode(m.x, m.y) !== 'swim')) amFromSea(); } } } catch (e) { console.error(e); }
    return fr(m, people, dt, t, H); }; }
setInterval(() => { if (scene !== scenes.town || !WL.me || WL.me.loc !== AMETHYST) {
    if (AM.talk) amHush(); if (AM.trap && !AM.trap.ask) amTrapEnd(); if (AM.surv && AM.surv.cut) { AM.surv = null; hallBars(false); } AM.rings.length = 0; } }, 400);

/* ---------- THE LAB: 'jetty' at the foot of the jetty | 'summit' at the top of the last stairs, the cave just ahead | 'after' the fight just won (the stone,
   the survivors). Each works from any screen; the quest step is left as it is (pirate.js's own entries set it). ---------- */
window.amethystLab = k => { if (!AM.J) { toast('Amethyst Cay is still loading'); return; }
  document.querySelectorAll('.modal.on').forEach(q => q.classList.remove('on')); if (AM.talk) amHush(); if (AM.trap) amTrapEnd(); if (AM.surv) { AM.surv = null; hallBars(false); } AM.fight = false; AM.after = false; AM.stoneT = -1;
  const sp = k === 'summit' ? amSpot('summit') : k === 'after' ? amSpot('after') : amSpot('spawn'), dir = k === 'after' ? 'front' : 'back';
  const go2 = () => amArt().then(() => { const m = WL.me; if (typeof PQ !== 'undefined' && PQ.ship && !AM.ves) { AM.ves = PQ.ship; AM.moor = PQ.moor.amethyst; AM.mineAt = OC.mine.at; }
    if (m.loc === AMETHYST) { const xf = $('#xfade'); xf.classList.add('on'); setTimeout(() => { m.x = sp[0]; m.y = sp[1]; m.dir = dir; m.path = []; m.walk = false; AM.camOk = false; netMove(); xf.classList.remove('on'); if (k === 'after') AM.stoneT = .3; }, 240); return; }
    AM.labAt = [sp[0], sp[1], dir]; WL.fading = false; wlDoor(AMETHYST); if (k === 'after') { const iv = setInterval(() => { if (WL.me.loc === AMETHYST && !WL.fading) { clearInterval(iv); AM.stoneT = .3; } }, 80); } }, () => toast('Amethyst Cay is not loading'));
  if (scene === scenes.town && WL.me) go2(); else go('town', () => setTimeout(go2, 450)); };
// pirate.js's lab entries that ended at the Cay now end ON it: 'cay' = pq 3 at the jetty, 'after' = the fight just won
{ const pl = window.pirateLab; if (pl) window.pirateLab = k => { if ((k !== 'cay' && k !== 'after') || !pqLab() || !PQ.J) return pl(k);
    PQL.s = k === 'cay' ? 3 : 4; PQL.h = 15; delete PQL.next; pqSave(); pqSet(PQL.s, 15); PQ.told = true; PQ.done = 0; AM.done = 0; AM.armed = true; amethystLab(k === 'cay' ? 'jetty' : 'after'); }; }
