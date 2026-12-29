/* ================= THE JEWEL ROCK AND BLIGHT'S REVEAL (1 Dec 2026, World Update 3, batch 3) =================
   On Amethyst Cay (amethyst.js), level 2's east ledge (AM.J.spots.jewel): a standing stone with a hollow cut to the Seeing Stone's shape, faint runes.
     pq 6  walk up to it: the stone floats out of your hands into the hollow, and a RING OF FOUR MEDALLIONS rises out of it over the rock (4 Dec: cut
           amethyst frames round clean pictures, assets/pirate/vision.png, tools/make_jewel_vision.py): the Big Ship, Dead Calm Cove, the Crab King,
           Captain Blight. Tap one (it flares and sinks into the stone). A wrong one is a 2 s glimpse of that place, no harm.
           Blight's face is THE CUTSCENE (in the engine, letterbox bars):
             A  the island lights up purple (crystals flare, every fire and the crater turn purple, cracks of light run through the ground to the volcano,
                the island trembles), a beam shoots up out of the crater and the camera follows it off the island, out over the sea
             B  over the open sea, the fog thickens, the beam comes down onto a far island wrapped in fog
             C  THE REVEAL (rebuilt 4 Dec, his note: "make him be standing on the actual island he is at with the same zoom"): ROT ISLAND itself (rot.js's
                json + pictures, fetched when the ring comes up), the sea's own water, the game's own zoom, at night inside a purple vision border. The
                camera comes down off his crater over the skull to the end of his dock: Blight, his back to us, sealing bottles into a crate, THE BLACK
                TIDE moored beside him (shipw.js, her one heading baked while the ring is up). He stops. A long pause. He turns; the crows go up. Five
                lines (JW_LINES, his "make him sound evil"), long pauses, the change happening between them; the last one waits for a tap
             D  back at the rock: the shape of his island (a skull) hangs over the screen, then goes up into the quest button: it is remembered
           The server is told at D (pqJewel, functions/pirate.js: 6 -> 7, the island's shape known). Skippable (a tap) only once you have seen it: pq 7 on.
     pq 7  the stone stays in the hollow; the ring comes back when you walk up, and Blight's face plays it again (skippable).
     pq 8  the ship refitted: naval.js (the other half of batch 3). Batch 4 starts from there ("Sail into the fog").
   PICTURES: tools/make_jewel.py (assets/pirate/reveal.png + reveal.json: Blight's reveal frames made from his own sprite, the dock, the skull rock, the
   skull island; jewelrock.png: the rock's sprite stack; quest-btn.png). The Seeing Stone is crab.js's own 3D jewel (assets/crab/jewel.png).
   HOW IT HOOKS IN: index.html loads it after crab.js. It wraps amethyst.js's own (AMH.frame, AMH.tap, AMH.joy, amView, amPrints, amLife, amGlows) and
   the game's (wlStep, joyVec, quiet), the way amethyst.js and pirate.js do. THE LAB: jewelLab(k), three entries on the Sea menu ('Quest: Blight vision'
   = straight into C; jewelLab('vision', T) starts it T s in; JW.hold = true freezes its clock for check pictures).
   Frame cost: window.jwCost() (the whole island frame with all of this, while it plays). */
const JW = {J: null, art: null, ok: false, item: null, rk: null, placed: false, float: null, ring: null, gl: null, cut: null, cracks: null, fc: null, blank: null, pend: false};
const JW_T = {float: 1.25, ring: .45, near: 16, far: 30, gl: 2.15,   // the stone into the hollow, the ring in, how near it comes / goes, a glimpse
  A: 6.4, B: 4.6, D: 3.4};                                             // the cutscene's parts (C waits for his lines)
/* (4 Dec, his note: "make the captains dialogue better like 'Well, well, well...' make him sound evil"): five lines, each at its beat (s into C), long
   pauses between them while the change goes on; the last waits for a tap */
const JW_LINES = [[11.4, 'Well, well, well...'], [15.0, 'The little errand runner found my stone.'], [21.9, 'You should have died on that rock like all the others.'],
  [27.3, 'Enjoy the view while it lasts.'], [31.8, 'You will never make it back alive. I will make sure of it.']];
/* (23 Dec) the 3D world: JW3() = the Cay is there in blocks (w3cay.js jw3 draws what lies on the ground, the beam and the film there); W3D_() = this very picture is a 3D one */
const JW3 = () => !!window.jw3 && !(JW.no3 && JW.cut && /[BC]/.test(JW.cut.ph)) && jw3.on(),   // (no3: his island in blocks did not come in time, so this one film is the flat one; at the rock everything stays as it is)
  W3D_ = () => JW3() && W3D.on;
const JW_END = 40;   // (no tap: the vision ends by itself here)

/* ---------- sounds: the game's own synth ---------- */
SFX.jw_float = () => { [784, 988, 1175, 1568].forEach((f, i) => tone(f, .35, {type: 'sine', vol: .035, at: i * .12})); hiss(1, {vol: .02, bp: 3600, att: .4}); };
SFX.jw_set = () => { tone(220, .12, {type: 'triangle', vol: .12, to: 140}); [1568, 2093, 2637].forEach((f, i) => tone(f, .5, {type: 'sine', vol: .06, at: .06 + i * .07})); };
SFX.jw_ring = () => { hiss(.9, {vol: .03, bp: 2400, att: .45}); tone(660, .9, {type: 'sine', vol: .025, to: 690, vib: [5, 4]}); };
SFX.jw_pick = () => { tone(1320, .08, {type: 'sine', vol: .05, to: 1760}); };
SFX.jw_glimpse = () => { hiss(.7, {vol: .05, bp: 1500, att: .3}); tone(440, .7, {type: 'sine', vol: .03, to: 330, vib: [7, 6]}); };
SFX.jw_rise = () => { tone(55, 3.4, {type: 'sawtooth', vol: .07, to: 82, vib: [5, 2]}); tone(110, 3.4, {type: 'triangle', vol: .06, to: 165}); hiss(3.4, {vol: .07, lp: 320, att: 2.2}); [330, 392, 466].forEach((f, i) => tone(f, 2.6, {type: 'sine', vol: .025, at: .8 + i * .3, to: f * 1.5})); };
SFX.jw_beam = () => { tone(1760, .5, {type: 'sawtooth', vol: .04, to: 220}); tone(70, 1.6, {type: 'sawtooth', vol: .12, to: 40}); hiss(1.8, {vol: .12, bp: 900, att: .05}); };
SFX.jw_whoosh = () => { hiss(1.4, {vol: .09, bp: 700, att: .6}); tone(196, 1.4, {type: 'sine', vol: .03, to: 98}); };
SFX.jw_land = () => { tone(60, 1, {type: 'triangle', vol: .16, to: 30}); hiss(.8, {vol: .08, lp: 500}); };
SFX.jw_bottle = () => { tone(1900, .04, {type: 'triangle', vol: .04, to: 2400}); tone(2600, .05, {type: 'sine', vol: .03, at: .03}); };
SFX.jw_seal = () => { hiss(.35, {vol: .05, hp: 2600, att: .02}); tone(140, .12, {type: 'triangle', vol: .05, to: 90, at: .2}); };
SFX.jw_hood = () => { hiss(.28, {vol: .06, bp: 1200, att: .08}); };
SFX.jw_reveal = () => { tone(41, 2.6, {type: 'sawtooth', vol: .12, to: 36}); tone(43.5, 2.6, {type: 'sawtooth', vol: .09, to: 38}); tone(196, 1.8, {type: 'sine', vol: .04, to: 185, at: .1}); tone(207.6, 1.8, {type: 'sine', vol: .035, at: .1}); hiss(2.2, {vol: .07, lp: 260, att: .3}); };
SFX.jw_sting = () => { tone(36, 2.2, {type: 'sawtooth', vol: .13, to: 31}); tone(73, 1.6, {type: 'square', vol: .03, to: 69}); tone(155.6, 1.4, {type: 'sine', vol: .04, at: .05}); tone(164.8, 1.4, {type: 'sine', vol: .035, at: .05}); hiss(1.8, {vol: .09, lp: 200, att: .1}); };
SFX.jw_crack = () => { tone(98, .5, {type: 'sawtooth', vol: .05, to: 82}); hiss(.12, {vol: .05, hp: 3000}); };
SFX.jw_ink = () => { hiss(.5, {vol: .045, lp: 600, att: .25}); tone(62, .6, {type: 'sine', vol: .06, to: 55}); };
SFX.jw_beat = () => { tone(52, .14, {type: 'sine', vol: .22, to: 38}); tone(48, .16, {type: 'sine', vol: .17, to: 34, at: .2}); };
SFX.jw_drone = () => { for (let i = 0; i < 6; i++) { tone(36.7, 2.4, {type: 'sawtooth', vol: .02 + i * .012, to: 38.9, at: i * .9}); tone(55, 2.4, {type: 'triangle', vol: .015 + i * .01, to: 52, at: i * .9 + .3}); }   // (it builds: each swell louder than the last)
  tone(77.8, 4, {type: 'sine', vol: .03, at: 2, vib: [3, 2]}); hiss(5.5, {vol: .05, lp: 220, att: 3}); };
SFX.jw_monster = () => { tone(30, 2.4, {type: 'sawtooth', vol: .16, to: 26}); tone(61.7, 1.8, {type: 'square', vol: .04, to: 58}); tone(92.5, 1.6, {type: 'sawtooth', vol: .04, to: 87}); hiss(1.6, {vol: .14, lp: 380, att: .02}); };
SFX.jw_laugh = () => { for (let i = 0; i < 3; i++) { tone(124 - i * 9, .17, {type: 'sawtooth', vol: .05, to: 96 - i * 9, at: .05 + i * .26, vib: [24, 6]}); hiss(.13, {vol: .035, bp: 820, at: .05 + i * .26, att: .01}); }   // (a low "heh, heh, heh")
  tone(41, 2.2, {type: 'sawtooth', vol: .07, to: 37}); tone(155.6, 1.6, {type: 'sine', vol: .03, at: .1}); };
SFX.jw_link = () => { tone(1975, .12, {type: 'sine', vol: .022, to: 2350}); };
SFX.jw_hover = () => { tone(1568, .06, {type: 'sine', vol: .025, to: 1760}); };
SFX.jw_chosen = () => { [1175, 1568, 2093, 2637].forEach((f, i) => tone(f, .4, {type: 'sine', vol: .04, at: i * .05})); hiss(.5, {vol: .03, hp: 3200, att: .02}); tone(196, .5, {type: 'triangle', vol: .06, to: 98, at: .3}); };
SFX.jw_caws = () => { for (let i = 0; i < 3; i++) { tone(640 - i * 40, .14, {type: 'sawtooth', vol: .03, to: 430, at: i * .17 + Math.random() * .05, vib: [30, 9]}); hiss(.1, {vol: .025, bp: 1800, at: i * .17, att: .01}); }
  for (let i = 0; i < 6; i++) hiss(.06, {vol: .03, bp: 900, at: .1 + i * .08, att: .01}); };
SFX.jw_keep = () => { [523, 659, 784, 1047].forEach((f, i) => tone(f, .3, {type: 'triangle', vol: .045, at: i * .08})); };

/* ---------- the ring's pictures (his icon recipe: dark outline, flat colour) and the reveal's small things ---------- */
const JW_K = '#1a1430';
const JW_ICON = {
  ship: pxIcon(['.......K........', '......KWK..K....', '.....KWWK.KWK...', '....KWWWK.KWWK..', '...KWWWWK.KWWWK.', '...KKKKKK.KKKKK.', '.......K....K...', 'KKKKKKKKKKKKKKKK', 'KBBBBBBBBBBBBBBK', '.KBbBbBbBbBbBBK.', '..KBBBBBBBBBBK..', '...KKKKKKKKKK...', '.LLLL.LLLL.LLLL.'],
    {K: JW_K, W: '#ead4aa', B: '#b86f3d', b: '#e4a672', L: '#4a7bd0'}),
  cove: pxIcon(['..........KK....', '.........KYYK...', '.........KYYK...', '....KKK...KK....', '..KKPPPK..KK....', '.KPPKKK...KK....', 'KPPK......KK....', 'KPK.LLLL..KK....', 'KPK.LLLLL.KK....', 'KPPK.LLL.KPK....', '.KPPKKKKKPPK....', '..KKpppppKK.....', '....KKKKK.......'],
    {K: JW_K, Y: '#ffd25e', P: '#e4c48a', p: '#b8925a', L: '#4a7bd0'}),
  crab: pxIcon(['.....K.K.K......', '.....KGKGK......', '..KK.KGGGK.KK...', '.KVVK.KKK.KVVK..', '.KVVK.....KVVK..', '..KVKKKKKKKVK...', '...KVVVVVVVVK...', '..KVVEKVVEKVVK..', '..KVVVVVVVVVVK..', '...KvvvvvvvvK...', '..K.K.K..K.K.K..'],
    {K: JW_K, G: '#ffd25e', V: '#a05cf0', v: '#6a2fc0', E: '#f4d8ff'}),
};
// his bottles: pirate.js's (PQ_BOT_S sealed, the one he is sealing still only corked; PQ_BOT_L lying)
const JW_BOTC = {K: JW_K, G: '#4fae9c', g: '#2a6f6c', L: '#94e3cf', W: '#f2fffa', P: '#f4e3b0', p: '#c9a35a', R: '#e43b44', r: '#9e2835', h: '#ff9a9a', C: '#c48b4f', c: '#7a5226'};
const JW_BOT = window.PQ_BOT_S || pxIcon(['..KK..', '.KhRK.', '.KRrK.', '.KLgK.', 'KLWGgK', 'KWPPgK', 'KLRPgK', 'KLPpgK', 'KGGggK', '.KKKK.'], JW_BOTC);
const JW_BOT_OPEN = pxIcon(['......', '..KK..', '.KCcK.', '.KLgK.', 'KLWGgK', 'KWPPgK', 'KLRPgK', 'KLPpgK', 'KGGggK', '.KKKK.'], JW_BOTC);
const JW_BOT_L = window.PQ_BOT_L || pxIcon(['.KKKKK......', 'KLWWLLKKKKK.', 'KWPRPPGLLcRK', 'KGPpRpgggcrK', 'KGggggKKKKK.', '.KKKKK......'], JW_BOTC);
const JW_CRATE = pxIcon(['KKKKKKKKKKKK', 'KLLLLLLLLLLK', 'KBBKBBBBKBBK', 'KBBBKBBKBBBK', 'KBBBBKKBBBBK', 'KBBBKBBKBBBK', 'KBBKBBBBKBBK', 'KbbbbbbbbbbK', 'KKKKKKKKKKKK'], {K: JW_K, L: '#c48b4f', B: '#8a5a32', b: '#5c3a22'});
const JW_CANDLE = pxIcon(['.K.', 'KWK', 'KWK', 'KwK', 'KwK', 'RRR'], {K: JW_K, W: '#e8e2cf', w: '#b8ad92', R: '#9e2835'});

/* ---------- pictures: fetched when you come near the rock ---------- */
function jwArt() {
  if (JW.art) return JW.art; const v = f => f + '?v=' + (typeof av === 'function' ? av(f) : BUILD);
  return JW.art = Promise.all([fetch(v('assets/pirate/reveal.json')).then(r => r.json()), IMG['pq/reveal'] ? 0 : load('pq/reveal', 'assets/pirate/reveal.png'),
    IMG['stack/jw_rock'] ? 0 : load('stack/jw_rock', 'assets/pirate/jewelrock.png'), IMG['stack/crab_jewel'] ? 0 : load('stack/crab_jewel', 'assets/crab/jewel.png'),
    fetch(v('assets/pirate/vision.json')).then(r => r.json()).then(V => (IMG['pq/vision'] ? 0 : load('pq/vision', 'assets/pirate/vision.png')).then(() => jwMedals(V))).catch(e => console.warn('vision', e))]).then(([J]) => {
    JW.J = J; const R = J.rock; STACK.jw_rock = {s: R.s, n: R.n, squash: R.squash, hover: 0, ground: 1, px: 1};
    if (!STACK.crab_jewel) STACK.crab_jewel = {s: 13, n: 13, squash: .55, hover: 0, ground: 1, px: 1};   // (crab.js's own numbers, assets/crab/crab.json; it sets the same when it loads)
    const im = IMG['pq/reveal']; JW.P = {}; for (const k in J.rects) JW.P[k] = seaCut(im, J.rects[k]);
    const B = JW.P['blight/front']; JW.face = mk(B.width, 22); JW.face.getContext('2d').drawImage(B, 0, 0);   // (his face for the ring: the hood and the beard, his friendly look)
    JW.blank = mk(1, 1); JW.ok = true; }).catch(e => { JW.art = null; console.warn('jewel', e); });
}
window.jwSkull = () => (JW.P && JW.P.skull) || null;   // (pirate.js's quest panel shows it)

/* ---------- THE ROCK: its stack baked once (stackFrame keeps it), put in with the island's own things; nobody walks through it ---------- */
function jwPlace() { const J = AM.J.spots.jewel, R = JW.J.rock, im = stackFrame('jw_rock', 0, 0); if (!im) return;
  const h = Math.round(R.s * R.squash), foot = im.height - 2 - (h >> 1);   // the frame's row the rock's middle stands on
  JW.item = {k: 'jewelrock', img: im, x: J[0] - (im.width >> 1), y: J[1] - foot, base: J[1] + 3, fx: J[0], a: 1};
  const zc = (R.hz[0] + R.hz[1]) / 2; JW.hole = [J[0], J[1] - zc + R.hd * R.squash - 1];   // the middle of the hollow, on the ground's map (x, y as drawn)
  JW.front = [J[0], J[1] + 12]; AM.items.push(JW.item);   // (3D: w3cay.js makes it solid there)
  try { const H = AMH; hallGrid(H); for (let y = -5; y <= 5; y++) for (let x = -10; x <= 10; x++) { if ((x / 10.5) ** 2 + (y / 5.5) ** 2 > 1) continue; const xi = J[0] + x, yi = J[1] + y; if (xi >= 0 && yi >= 0 && xi < H.w && yi < H.h) H.m[yi * H.w + xi] = 0; }
    for (let gy = Math.floor((J[1] - 6) / H.gs); gy <= Math.floor((J[1] + 6) / H.gs); gy++) for (let gx = Math.floor((J[0] - 11) / H.gs); gx <= Math.floor((J[0] + 11) / H.gs); gx++) { const px = Math.min(H.w - 1, gx * H.gs + 2), py = Math.min(H.h - 1, gy * H.gs + 2); H.g[gy * H.gw + gx] = H.m[py * H.w + px]; } } catch (e) { console.warn(e); } }
/* the rock itself, in the 3D world: the same stack of slices, but weathered: cracks, moss, a rougher top, and its runes shine (24 Dec 2026) */
function jwRock3() { const R = JW.J && JW.J.rock, im = IMG['stack/jw_rock']; if (!R || !im || !window.P3 || !P3.on()) return false; const w = R.s, n = R.n;
  P3.model('jewelrock', w, n, w, (put, C, K) => { const c = mk(im.width, w), x = c.getContext('2d'); x.drawImage(im, 0, 0); const d = x.getImageData(0, 0, im.width, w).data, G = [0x3a3a4e, 0x4a4a60, 0x5e5e76, 0x76768e, 0x9494aa].map(h => C(h)), M = [0x3e5a34, 0x587a40, 0x7aa04e].map(h => C(h)), DK = C(0x22202f), RU = C(0xc890ff, 7);
    const at = (a, y, b) => a < 0 || b < 0 || a >= w || b >= w || y < 0 || y >= n ? 0 : d[((b * im.width) + y * w + a) * 4 + 3];
    for (let y = 0; y < n; y++) for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) { if (!at(a, y, b)) continue; const i = (b * im.width + y * w + a) * 4, r = d[i], g = d[i + 1], q = d[i + 2], pu = q > g + 60, lum = (r + g + q) / 3, top = !at(a, y + 1, b), v = K.n(a >> 1, y >> 1, b >> 1), cr = Math.abs(Math.sin(a * .55 + b * .4 + K.n(a >> 2, y >> 2, b >> 2) * 3 + y * .31)) < .07 && y > 3;
      if (pu) { put(a, y, b, RU); continue; } if (lum < 34) { put(a, y, b, DK); continue; } if (top && K.n(a, y >> 2, b) < .55 || !top && y < 5 && v < .3 || K.n(a >> 1, 3, b >> 1) < .16 && y > n - 12) { put(a, y, b, M[top ? 1 + (v > .5 ? 1 : 0) : v > .6 ? 1 : 0]); continue; }
      let t = Math.max(0, Math.min(4, Math.round((lum - 48) / 24 + (v - .5) * 1.7 + (top ? 1 : 0)))); if (cr) t = 0; put(a, y, b, G[t]); } }); return true; }
const jwStone = t => stackFrame('crab_jewel', 0, Math.floor(t / 90) % 48);
const jwDist = m => JW.front ? Math.hypot(m.x - JW.front[0], (m.y - JW.front[1]) * 1.3) : 1e9;

/* ---------- THE RING OF VISIONS (4 Dec, his note: "make these parts MUCH better ... the icons for the selections need to be cleaner and better") ----------
   Four MEDALLIONS (assets/pirate/vision.png, tools/make_jewel_vision.py): a ring of cut amethyst (the Brinekin purple) round a window with its picture (the
   Big Ship, Dead Calm Cove by moonlight, the Crab King, Captain Blight). They rise out of the stone one after another on threads of light, hang in an arc
   over the rock, bob and breathe; a glint runs round each rim now and then. Under the mouse (a computer) one lifts a pixel, its ring goes pale and sparkles
   circle it. Tapped: the others go out, it flares white, throws sparks and sinks back into the stone; then the vision (or the glimpse) begins. */
const JW_PICS = ['ship', 'cove', 'crab', 'blight'];
const JW_RA = [-154, -110.7, -69.3, -26].map(d => d * Math.PI / 180), JW_RR = 52;   // (4 Dec: 132 px across, inside a 375-wide phone's ~188 px with a margin)
function jwMedals(V) { const im = IMG['pq/vision']; if (!im) return; const M = {V}; for (const k in V.rects) M[k] = seaCut(im, V.rects[k]);
  const w = M.lit.width, h = M.lit.height, c = mk(w, h), x = c.getContext('2d'); x.drawImage(M.lit, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h);   // (its white flash: the frame's own shape)
  x.globalCompositeOperation = 'source-over'; const cx = (V.d - 1) / 2; for (let yy = 0; yy < V.d; yy++) for (let xx = 0; xx < V.d; xx++) if (Math.hypot(xx - cx, yy - cx) <= 14) x.fillRect(xx, yy + V.top, 1, 1);
  M.white = c; JW.M = M; }
function jwRingAt(i) { const a = JW_RA[i]; return [JW.hole[0] + Math.cos(a) * JW_RR, JW.hole[1] - 12 + Math.sin(a) * JW_RR]; }
const jwBack = k => 1 + 2.4 * (k - 1) ** 3 + 1.4 * (k - 1) ** 2;   // (ease out, a little past and back)
// where medallion i is drawn now (its middle, on the ground's map) and how much of it shows
function jwMedAt(i, t) { const R = JW.ring, P = jwRingAt(i), H = JW.hole, k = clamp((R.t - .1 - i * .1) / .45, 0, 1), e = jwBack(k);
  let x = lerp(H[0], P[0], e), y = lerp(H[1] - 3, P[1], e) + Math.round(Math.sin(t / 520 + i * 1.6) * 1.5) * k, a = Math.min(1, k * 2.5);
  if (R.out) a *= 1 - Math.min(1, (R.ot || 0) / .3);
  const pk = R.pick; if (pk) { if (pk.i !== i) a *= 1 - Math.min(1, pk.t / .22); else { const s = ease(ramp(pk.t, .34, .74)); x = lerp(x, H[0], s); y = lerp(y, H[1], s); a *= 1 - ramp(pk.t, .62, .78); } }
  else if (R.hov === i && !R.out) y -= 1;
  return [Math.round(x), Math.round(y), a]; }
function jwStar(x, y, s, a) { lx.globalAlpha = a; lx.fillStyle = '#e8d0ff'; lx.fillRect(x - s, y, 2 * s + 1, 1); lx.fillRect(x, y - s, 1, 2 * s + 1); lx.fillStyle = '#ffffff'; lx.fillRect(x, y, 1, 1); }
function jwRingOpen() { JW.ring = {t: 0, out: false, hov: -1}; JW.sp = []; sfx('jw_ring'); jwPrefetch(); }
function jwPrefetch() {   // the places the glimpses show, asked for while the ring is up; and Rot Island and his ship for the vision
  try { const C = OC.J && OC.J.isles.cove; if (C && typeof isleArt === 'function') isleArt(C); } catch (e) {}
  if (JW3()) jw3.prep(); else if (!IMG['hall/crabpit']) load('hall/crabpit', 'assets/crab/arena.png').catch(() => {});
  jwRot(); jwShipPrep(); }
function jwRingDraw(dt, t) { const R = JW.ring; if (!R) return; R.t += dt; if (R.out) { R.ot = (R.ot || 0) + dt; if (R.ot > .32) { JW.ring = null; return; } }
  if (!JW.M) { jwRingOld(t); return; }
  if (R.pick) { R.pick.t += dt; if (R.pick.t >= .8) { jwPicked(R.pick.i); return; } }
  if (!R.out && !R.pick && R.t > .3) { const n = Math.min(4, Math.floor((R.t - .1) / .1) + 1); if (n !== R.n) { R.n = n; if (n > 1) sfx('jw_link'); } }   // (a soft ping as each one comes up)
  const M = JW.M, V = M.V, H = JW.hole, hx = X(H[0]), hy = Y(H[1]) - 2, c = (V.d - 1) / 2, P = [0, 1, 2, 3].map(i => jwMedAt(i, t));
  // threads of light from the stone to each (a broken line of pixels, a bead of light running up it)
  for (let i = 0; i < 4; i++) { const [x, y, a] = P[i]; if (a <= .02) continue; const sx = X(x), sy = Y(y), n = Math.max(2, Math.round(Math.hypot(sx - hx, sy - hy) / 2)), bead = (t / 1100 + i * .27) % 1;
    lx.fillStyle = '#b27cff'; for (let j = 1; j < n; j++) { const u = j / n; if (u > .7) break; if ((j + Math.floor(t / 140)) % 3 === 0) continue; lx.globalAlpha = a * (.3 + .45 * (1 - u)); lx.fillRect(Math.round(lerp(hx, sx, u)), Math.round(lerp(hy, sy, u)), 1, 1); }
    const bu = bead * .7; lx.globalAlpha = a * .85 * (1 - bead); lx.fillStyle = '#f4e4ff'; lx.fillRect(Math.round(lerp(hx, sx, bu)), Math.round(lerp(hy, sy, bu)), 1, 1); }
  for (let i = 0; i < 4; i++) { const [x, y, a] = P[i]; if (a <= .02) continue; const sx = X(x), sy = Y(y), fx = sx - c, fy = sy - c - V.top, pk = R.pick && R.pick.i === i, hot = R.hov === i || pk;
    lx.globalAlpha = a; lx.drawImage(M[JW_PICS[i]], fx + V.win[0], fy + V.win[1]); lx.drawImage(hot ? M.lit : M.frame, fx, fy);
    if (!hot) { lx.globalAlpha = a * .3 * (.5 + .5 * Math.sin(t / 700 + i * 1.3)); lx.drawImage(M.lit, fx, fy); }   // (its ring breathes)
    const g = ((t / 1000 + i * .85) % 3.6) / .45; if (g < 1) { const q0 = -2.6 + g * 1.9; lx.globalAlpha = a * Math.min(1, (1 - g) * 2.5); lx.fillStyle = '#ffffff';   // the glint along the rim's lit side
      for (let s = -1; s <= 1; s++) { const q = q0 + s * .085; lx.fillRect(Math.round(sx + Math.cos(q) * 16), Math.round(sy + Math.sin(q) * 16), 1, 1); } }
    if (hot) for (let s = 0; s < 3; s++) { const q = t / 650 + s * 2.094 + i, r = 22 + Math.sin(t / 300 + s), tw = Math.sin(t / 150 + s * 2); jwStar(Math.round(sx + Math.cos(q) * r), Math.round(sy + Math.sin(q) * r * .95), tw > .3 ? 2 : 1, a * (pk ? 1 - ramp(R.pick.t, .3, .6) : 1)); }
    if (pk) { const f = 1 - ramp(R.pick.t, .04, .36); if (f > 0) { lx.globalAlpha = a * f; lx.drawImage(M.white, fx, fy); } } }
  jwSparks(dt); lx.globalAlpha = 1; }
// the sparks it throws when it is picked (on the ground's map), and the flash in the stone when it sinks in
function jwSparks(dt) { const S = JW.sp; if (!S || !S.length) return; for (let i = S.length - 1; i >= 0; i--) { const p = S[i]; p.t += dt; if (p.t > p.l) { S.splice(i, 1); continue; }
    p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 60 * dt; p.vx *= 1 - dt * 2; const k = p.t / p.l; lx.globalAlpha = 1 - k; lx.fillStyle = k < .3 ? '#ffffff' : k < .65 ? '#e3b8ff' : '#a05cf0'; lx.fillRect(X(p.x), Y(p.y), 1, 1); } lx.globalAlpha = 1; }
function jwRingHit(x, y, e) { const R = JW.ring; if (!R || R.out || R.pick || R.t < .55) return -1; if (e && JW3()) [x, y] = jw3.finger(e); let best = -1, bd = 19; for (let i = 0; i < 4; i++) { const p = jwRingAt(i), d = Math.hypot(x - p[0], y - p[1]); if (d < bd) { bd = d; best = i; } } return best; }
function jwPick(i) { const R = JW.ring; if (!R || R.pick) return; sfx('jw_chosen'); R.pick = {i, t: 0}; R.hov = -1; const m = WL.me; m.path = []; m.todo = null; m.walk = false;
  const p = jwRingAt(i); for (let k = 0; k < 14; k++) { const a = k / 14 * TAU2 + Math.random() * .3, v = 30 + Math.random() * 40; JW.sp.push({x: p[0] + Math.cos(a) * 14, y: p[1] + Math.sin(a) * 14, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 15, t: 0, l: .45 + Math.random() * .35}); } }
function jwPicked(i) { const k = JW_PICS[i]; JW.ring = null; sfx('jw_set');
  if (k === 'blight') jwCutStart(); else { JW.gl = {k, t: 0, jx: 0, jy: 0}; sfx('jw_glimpse'); } }
// (a computer) the mouse over one lifts it
(() => { const c = typeof cv !== 'undefined' ? cv : document.querySelector('#c'); if (!c) return;
  c.addEventListener('pointermove', e => { const R = JW.ring; if (!R) return; if (e.pointerType !== 'mouse' || R.pick || R.out || JW.cut) { R.hov = -1; return; }
    let i = -1; try { const [x, y] = wxy(e); i = jwRingHit(x, y, e); } catch (er) {} if (i !== R.hov) { R.hov = i; if (i >= 0) sfx('jw_hover'); } }); })();
// (only while the ring's pictures are still coming in) the old hazy pictures
function jwRingOld(t) { const R = JW.ring, k = R.out ? 1 - Math.min(1, (R.ot || 0) / .3) : Math.min(1, R.t / JW_T.ring);
  for (let i = 0; i < 4; i++) { const [x, y] = jwRingAt(i), px = X(x), py = Y(y) + Math.round(Math.sin(t / 420 + i * 1.7) * 1.2);
    lx.globalAlpha = .6 * k; lx.fillStyle = '#1c0a30'; lx.beginPath(); lx.arc(px, py, 14, 0, 7); lx.fill();
    const im = JW_PICS[i] === 'blight' ? JW.face : JW_ICON[JW_PICS[i]]; if (!im) continue; lx.globalAlpha = .95 * k; lx.drawImage(im, px - (im.width >> 1), py - (im.height >> 1)); }
  lx.globalAlpha = 1; }

/* ---------- A GLIMPSE (a wrong picture): purple haze over the island, that place under it for a moment, flickering, then back ---------- */
function jwGlimpseDraw(dt, t, place) { const G = JW.gl; if (!G) return; G.t += dt; const T = G.t;
  if (T >= JW_T.gl) { JW.gl = null; return; }
  const haze = T < .25 ? T / .25 : T < .55 ? 1 - .7 * (T - .25) / .3 : T < 1.6 ? .3 + .12 * Math.sin(T * 31) : T < 1.85 ? .3 + .7 * (T - 1.6) / .25 : 1 - (T - 1.85) / .3;
  if (T > .25 && T < 1.85) { if (Math.floor(T * 12) !== G.fl) { G.fl = Math.floor(T * 12); G.jx = Math.random() < .35 ? (Math.random() < .5 ? -1 : 1) : 0; }
    const cx = cam.x, cy = cam.y; (place || jwPlaceDraw)(G.k, t, G.jx); cam.x = cx; cam.y = cy; }
  lx.globalAlpha = clamp(haze, 0, 1); lx.fillStyle = '#2a1240'; lx.fillRect(0, 0, cam.lw, cam.lh); lx.globalAlpha = 1; }
function jwPlaceDraw(k, t, jx) {   // the place itself, the camera on it (the caller puts the camera back)
  const cen = (x, y) => { cam.x = Math.round(x - cam.lw / 2) + jx; cam.y = Math.round(y - cam.lh / 2); };
  if (k === 'crab') { const im = IMG['hall/crabpit']; lx.fillStyle = '#0c0816'; lx.fillRect(0, 0, cam.lw, cam.lh); if (im) { cen(im.width / 2, im.height / 2); lx.drawImage(im, -cam.x, -cam.y); } }
  else if (k === 'ship') { const s = OC.ship; cen(s.x + s.w / 2, s.y + s.h / 2); seaWater(t, 0); if (OC.layers) { const L = OC.layers.slice().sort((a, b) => (a.k === 'base' ? -1e9 : a.base) - (b.k === 'base' ? -1e9 : b.base)); for (const q of L) lx.drawImage(q.img, X(s.x + q.x), Y(s.y + q.y)); } }
  else { const I = OC.J.isles.cove, A = OC.isle && OC.isle.cove; cen(I.x + I.w / 2, I.y + I.h / 2); seaWater(t, 0); if (A && A.ok) { lx.drawImage(A.img, X(I.x), Y(I.y)); for (const p of A.props.slice().sort((a, b) => a.base - b.base)) lx.drawImage(p.img, X(p.x), Y(p.y)); } }
  lx.fillStyle = 'rgba(70,20,120,.28)'; lx.fillRect(0, 0, cam.lw, cam.lh); }

/* ---------- THE CUTSCENE ---------- */
function jwCutStart() { JW.no3 = false; const m = WL.me, c0 = AM.camOk && AM.cx != null ? [AM.cx, AM.cy] : null; JW.cut = {ph: 'A', t: 0, skip: PQ.s >= 7, cam: c0 ? c0.slice() : [m.x, m.y + (LAND ? 2 : 24)], cam0: c0, said: -1, lines: false}; hallBars(true); jwRot(); jwShipPrep(); sfx('jw_rise'); jwCracks(); AM.shx = AM.shy = 0; m.dir = 'back'; }
function jwCracks() { if (JW.cracks) { for (const c of JW.cracks) c.n = 0; return; } const C = JW3() ? jw3.CR : jwCr(), sp = AM.J.spots, rnd = (() => { let s = 9; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
  const starts = [[JW.front[0], JW.front[1] - 8, 1.0], [sp.camp[1][0], sp.camp[1][1], 1.25], [sp.jetty[0], sp.jetty[1] - 40, 1.4], [sp.trap[0] - 60, sp.trap[1] + 90, 1.15], [250, 700, 1.5], [700, 760, 1.6], [560, 380, 1.3], [300, 420, 1.45]];
  JW.cracks = []; for (const [x0, y0, at] of starts) { if (amLevel(x0, y0) < 0) continue; const P = []; let x = x0, y = y0, a = Math.atan2(C[1] - y, C[0] - x);
    for (let i = 0; i < 700 && Math.hypot(C[0] - x, C[1] - y) > 14; i++) { const want = Math.atan2(C[1] - y, C[0] - x); a += (want - a) * .25 + (rnd() - .5) * 1.1; x += Math.cos(a) * 1.6; y += Math.sin(a) * 1.6; P.push(Math.round(x), Math.round(y)); }
    JW.cracks.push({P, at, n: 0}); } }
function jwCracksDraw(t) { const K = JW.cut; if (!K || K.ph !== 'A' || !JW.cracks) return; if (JW3() && W3D.on) { jw3.cracks(K, t); return; } const x0 = cam.x - 2, y0 = cam.y - 2, x1 = cam.x + cam.lw + 2, y1 = cam.y + cam.lh + 2;
  lx.fillStyle = '#5a1f9a'; lx.beginPath(); for (const c of JW.cracks) { c.n = Math.min(c.P.length, Math.max(0, Math.floor((K.t - c.at) * 190)) * 2); for (let i = 0; i < c.n; i += 2) { const x = c.P[i], y = c.P[i + 1]; if (x > x0 && x < x1 && y > y0 && y < y1) lx.rect(x - cam.x - 1, y - cam.y, 3, 1); } } lx.fill();
  lx.fillStyle = Math.floor(t / 90) % 2 ? '#f6e2ff' : '#d9a8ff'; lx.beginPath(); for (const c of JW.cracks) for (let i = 0; i < c.n; i += 2) { const x = c.P[i], y = c.P[i + 1]; if (x > x0 && x < x1 && y > y0 && y < y1) lx.rect(x - cam.x, y - cam.y, 1, 1); } lx.fill(); }
// the crater as it is drawn: the top of the volcano's stack (amethyst.js's AM.crater, where its smoke starts, sits above it), and the bowl in it
const jwCr = () => [AM.crater[0], AM.vol.y + 62];
// the beam: out of the crater, up, and away north over the sea in an arc
const jwHead = T => { const C = jwCr(), u = Math.max(0, T - 3.6); return [C[0] + 40 * u * u, C[1] - 24 - 230 * u - 170 * u * u]; };
function jwBeamDraw(t) { const K = JW.cut; if (!K || K.ph !== 'A' || K.t < 3.6) return; const C = jwCr(), H = jwHead(K.t), fl = Math.floor(t / 60) % 3;
  // the column: from the crater to the head, following its arc (one rect a row), outer purple, a pale middle, a white core
  const top = Math.max(H[1], cam.y - 4), bot = Math.min(C[1] - 2, cam.y + cam.lh + 4); if (bot > top) { const u0 = Math.max(0, K.t - 3.6);
    for (const [w, col] of [[4 + (fl === 0), '#7a32e0'], [2, '#d8a8ff'], [0, '#ffffff']]) { lx.fillStyle = col; lx.beginPath();
      for (let y = Math.floor(top); y <= bot; y += 2) { const k = clamp((C[1] - 24 - y) / Math.max(1, C[1] - 24 - H[1]), 0, 1), x = C[0] + 40 * (u0 * k) * (u0 * k); lx.rect(Math.round(x - cam.x) - w, y - cam.y, w * 2 + 1, 2); } lx.fill(); } }
  const hx = H[0] - cam.x, hy = H[1] - cam.y; lx.fillStyle = '#ffffff'; lx.fillRect(Math.round(hx) - 2, Math.round(hy) - 3, 5, 6); lx.fillStyle = '#e8c8ff'; lx.fillRect(Math.round(hx) - 3, Math.round(hy) - 1, 7, 2);
  if (K.t < 4.2) { const r = 6 + (K.t - 3.6) * 40; lx.strokeStyle = 'rgba(220,170,255,' + (.8 * (1 - (K.t - 3.6) / .6)).toFixed(3) + ')'; lx.lineWidth = 1; lx.beginPath(); lx.ellipse(C[0] - cam.x + .5, C[1] - cam.y + .5, r, r * .5, 0, 0, 7); lx.stroke(); } }

/* ---------- THE FAR ISLAND (B and C): ROT ISLAND ITSELF (4 Dec, his note: "make him be standing on the actual island he is at with the same zoom") ----------
   rot.js's own island (assets/rot/rot.json + rot.png + props.png), drawn here at the game's own pixel size on the sea's own water, wherever the quest is (it
   is only put into the sea at 12): fetched when the ring comes up. Foam where the sea meets its rock (4 pictures, made once from its land mask); crows on
   its gibbet, stakes and trees (read off the props' own pixels, as rot.js does); mist; the rot's purple light; HIS SHIP, THE BLACK TIDE, at his dock
   (shipw.js: her one heading baked in the browser's spare time while the ring is up; if she is not ready the dock is just empty). */
function jwRot() { if (JW.rotP) return JW.rotP; if (typeof ROT === 'undefined') return Promise.resolve();   // (3D: the island is there in blocks, only where it lies is needed)
  const need = ROT.J ? Promise.resolve() : (window.rotLoad ? rotLoad() : Promise.resolve());
  return JW.rotP = need.then(() => { const J = ROT.J; if (!J) throw new Error('no rot.json');
    if (JW3()) return; return Promise.all([IMG['sea/rot'] ? 0 : load('sea/rot', 'assets/rot/rot.png'), IMG['rot/props'] ? 0 : load('rot/props', 'assets/rot/props.png')]).then(() => jwRotBuild(J)); })
    .catch(e => { JW.rotP = null; console.warn('jewel rot', e); }); }
function jwRotBuild(J) { const I = J.isle, P = IMG['rot/props'], n = I.w * I.h;
  const props = I.props.map(q => ({k: q.k, img: seaCut(P, J.props[q.k], q.flip), x: I.x + q.x, y: I.y + q.y, base: I.y + q.base}));
  const foam = []; let S = null; try { S = typeof seaUnrle === 'function' && I.solid ? seaUnrle(I.solid, n) : null; } catch (e) {}
  if (S) { const d = new Uint8Array(n).fill(255); let q = []; for (let i = 0; i < n; i++) if (S[i]) { d[i] = 0; q.push(i); }
    for (let s = 1; s <= 3; s++) { const nq = []; for (const i of q) { const x = i % I.w; for (const j of [x > 0 ? i - 1 : -1, x < I.w - 1 ? i + 1 : -1, i - I.w, i + I.w]) if (j >= 0 && j < n && d[j] === 255) { d[j] = s; nq.push(j); } } q = nq; }
    const WANT = [[1], [1, 2], [2, 3], [1, 3]], DENS = [6, 4, 3, 2];   // the wave in, up the rock, back, a lace left behind
    for (let f = 0; f < 4; f++) { const c = mk(I.w, I.h), x = c.getContext('2d'), id = x.createImageData(I.w, I.h), o = id.data;
      for (let i = 0; i < n; i++) { const v = d[i]; if (!v || v === 255 || !WANT[f].includes(v)) continue; const px = i % I.w, py = (i / I.w) | 0, h = ((px * 73) ^ (py * 151) ^ (px * py * 7)) & 7; if (h >= DENS[f]) continue;
        const k = i * 4; o[k] = v === 1 ? 236 : 190; o[k + 1] = v === 1 ? 242 : 214; o[k + 2] = v === 1 ? 246 : 222; o[k + 3] = 255; }
      x.putImageData(id, 0, 0); foam.push(c); } }
  // where crows sit: the top of the gibbet's arm, the stakes, the trees' highest twigs, the cages
  const perch = []; for (const p of props) { if (!/^(gibbet|stake|tree|tree2|cage)$/.test(p.k)) continue; const im = p.img, w = im.width, dd = im.getContext('2d').getImageData(0, 0, w, im.height).data;
    const top = cx => { for (let y = 0; y < im.height; y++) if (dd[(y * w + cx) * 4 + 3] > 0) return y; return -1; };
    const cols = p.k === 'gibbet' ? [Math.round(w * .35)] : /stake|cage/.test(p.k) ? [Math.round(w / 2)] : [Math.round(w * .3), Math.round(w * .7)];
    for (const cx of cols) { const ty = top(cx); if (ty >= 0) perch.push({x: p.x + cx, y: p.y + ty, base: p.base + .4}); } }
  JW.R = {I, img: IMG['sea/rot'], props, foam, perch}; }
// THE BLACK TIDE at his dock (shipw.js's own pictures and sea.js's own drawing of a moored ship)
function jwShipPrep() { try { if (typeof BTD === 'undefined' || !BTD.J || typeof VES === 'undefined' || !VES.tide || !window.rotSpot) return; const D = rotSpot('dock'); if (!D) return;
    if (!JW.ship) JW.ship = {k: 'tide', x: D[0], y: D[1], a: D[2], v: 0, av: 0, at: -1, lock: true};
    if (JW3() || jwShipOk()) return; const ai = swAngle(JW.ship) * 48 / BT_ANG;
    swArt().then(() => { try { swJob(BTD.J.helm, ai); } catch (e) {} swQueue(JW.ship, false); }).catch(() => {}); } catch (e) { console.warn(e); } }
const jwShipOk = () => { const B = JW.ship; if (!B || typeof BTD === 'undefined' || !BTD.J) return false; const ai = swAngle(B) * 48 / BT_ANG; return !!(BTD.fr['0|' + ai] && BTD.parts[ai]); };

/* ---------- B: over the open sea, into the fog, down onto his island (the real one, far off, dark in the fog) ---------- */
const JW_FOG = Array.from({length: 9}, (_, i) => ({y: i * 47 % 330, w: 60 + (i * 37) % 70, ph: i * 1.3, v: (i % 2 ? 1 : -1) * (6 + i)}));
function jwFogBands(T, dens, ox, oy) { const P = (typeof AML !== 'undefined' && AML.pat) || '#cdbbec', H = cam.lh + 60;   // (the island's own fog: 2 px rows in a lens, a dithered edge)
  for (const f of JW_FOG) { const cy = ((f.y * H / 380 - oy * .6) % H + H) % H - 30, cx = ((f.ph * 61 + T * f.v - ox * .3) % (cam.lw + 160) + cam.lw + 160) % (cam.lw + 160) - 80;
    for (let r = 0; r < 8; r++) { const v = (r + .5) / 4 - 1, w = f.w * .5 * Math.max(0, 1 - v * v) * (.82 + .18 * Math.sin(T * .7 + r * 2.3 + f.ph)); if (w < 3) continue; const y = Math.round(cy + r * 2);
      lx.globalAlpha = Math.min(1, .3 * dens); lx.fillStyle = P; lx.fillRect(Math.round(cx - w * 1.3), y, Math.round(w * 2.6), 2);
      if (v * v > .45) continue;   // (QA, 2 Dec, as amethyst.js amFog) a bank's top and bottom rows are the dither alone: no solid bar with a straight edge
      lx.globalAlpha = Math.min(1, .12 * dens); lx.fillStyle = '#cdbbec'; lx.fillRect(Math.round(cx - w), y, Math.round(w * 2), 2); } }
  lx.globalAlpha = 1; }
const jwCam = (x, y) => { x -= cam.lw / 2; y -= cam.lh / 2; if (cam.hi) { x = Math.round(x * S) / S; y = Math.round(y * S) / S; } cam.x = Math.floor(x); cam.y = Math.floor(y); cam.fx = x - cam.x; cam.fy = y - cam.y; };
function jwSeaDraw(dt, t) { const K = JW.cut, T = K.t, R = JW.R;
  if (!R) { jwSeaFlat(dt, t); return; }
  const C = rotSpot('crater'), k = T < 3.3 ? T / 3.3 * .8 : .8 + .2 * Math.sin(Math.min(1, (T - 3.3) / 1.1) * Math.PI / 2), cx = C[0] - 30 + 30 * k, cy = lerp(C[1] + 1150, C[1] + 70, k);   // racing north over the water, slowing as it comes
  jwCam(cx, cy); seaWater(t, 0); try { seaSwellDraw(t, 0); } catch (e) {}
  const I = R.I; if (I.y + I.h > cam.y - 60) { lx.drawImage(R.img, X(I.x), Y(I.y)); for (const p of R.props) if (p.y < cam.y + cam.lh && p.base > cam.y) lx.drawImage(p.img, X(p.x), Y(p.y)); }
  lx.fillStyle = 'rgba(10,6,32,.5)'; lx.fillRect(0, 0, cam.lw, cam.lh);
  jwFogBands(T, .6 + Math.min(1.6, T * .5), cx, cy); try { seaFog(t); } catch (e) {}
  // the beam's head: ahead of the camera, its trail arcing back behind it; it comes down into his crater at the end
  const dn = ease(ramp(T, 3, 4.2)), hx = lerp(cam.lw / 2 + 8, X(C[0]), dn), hy = lerp(cam.lh * .3, Y(C[1]), dn);
  if (T < 4.25) { lx.fillStyle = '#9a4cf0'; for (let i = 1; i < 26; i++) { const kk = i / 26, x = hx - 10 * kk * kk - 4 * kk, y = hy + 70 * kk * (1 - dn * .6); lx.globalAlpha = (1 - kk) * .8; lx.fillRect(Math.round(x) - 1, Math.round(y), 3, 3); } lx.globalAlpha = 1;
    lx.fillStyle = '#ffffff'; lx.fillRect(Math.round(hx) - 2, Math.round(hy) - 2, 5, 5); lights([[hx + cam.x, hy + cam.y, 22, '190,100,255', .8, 1], [hx + cam.x, hy + cam.y, 8, '255,240,255', .8, 2]], t); }
  else lights([[C[0], C[1], 60 * (1 - ramp(T, 4.2, 4.6)), '190,90,255', .8, 3]], t);
  if (T > 4.15 && !K.landed) { K.landed = true; sfx('jw_land'); }
  jwVision(t, Math.min(1, T / .8)); vignette(.45);
  const fl = T < .5 ? 1 - T / .5 : T > 4.15 ? Math.min(1, (T - 4.15) / .45) : 0; if (fl > 0) { lx.globalAlpha = fl; lx.fillStyle = T < 1 ? '#e8d0ff' : '#05030a'; lx.fillRect(0, 0, cam.lw, cam.lh); lx.globalAlpha = 1; } }
// (only if Rot Island's pictures could not be had) the old flat flight
function jwSeaFlat(dt, t) { const K = JW.cut, T = K.t, run = 150 * Math.min(T, 3) - 40 * Math.max(0, T - 3) ** 2, cx = 5000 + 26 * T, cy = 5000 - run;
  cam.x = Math.round(cx - cam.lw / 2); cam.y = Math.round(cy - cam.lh / 2); cam.fx = cam.fy = 0; seaWater(t, 0); lx.fillStyle = 'rgba(12,6,34,.42)'; lx.fillRect(0, 0, cam.lw, cam.lh);
  const isl = [5000 + 26 * 4.2, 5000 - (150 * 3 - 40 * 1.44) - 6], sk = JW.P.skull; if (sk && T > 2) { lx.globalAlpha = clamp((T - 2) / 1.4, 0, 1) * .9; lx.drawImage(sk, X(isl[0]) - (sk.width >> 1), Y(isl[1]) - (sk.height >> 1)); lx.globalAlpha = 1; }
  jwFogBands(T, .6 + Math.min(1.6, T * .5), cx, cy); vignette(.5);
  const fl = T < .5 ? 1 - T / .5 : T > 4.15 ? Math.min(1, (T - 4.15) / .45) : 0; if (fl > 0) { lx.globalAlpha = fl; lx.fillStyle = T < 1 ? '#e8d0ff' : '#05030a'; lx.fillRect(0, 0, cam.lw, cam.lh); lx.globalAlpha = 1; } }

/* ---------- THE VISION'S EDGE: a border of purple haze round the picture so it reads as a vision (an ordered dither, made once a screen size; two of
   them, the haze breathing between them), and motes drifting in it ---------- */
function jwVisionTex(w, h, grow) { const c = mk(w, h), x = c.getContext('2d'), id = x.createImageData(w, h), o = id.data, B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const cols = [[22, 8, 42], [52, 18, 92], [96, 38, 164], [160, 96, 236]], cx = (w - 1) / 2, cy = (h - 1) / 2;
  for (let y = 0; y < h; y++) for (let X0 = 0; X0 < w; X0++) { const u = (X0 - cx) / (cx + 1), v = (y - cy) / (cy + 1), e = Math.pow(Math.pow(Math.abs(u), 3.2) + Math.pow(Math.abs(v), 3.2), 1 / 3.2);
    const wob = .025 * Math.sin(Math.atan2(v, u) * 7 + grow * 3) + .015 * Math.sin(Math.atan2(v, u) * 13 - grow * 5), q = (e - .82 - grow * .025 + wob) / .2; if (q <= 0) continue;
    const dens = Math.min(16, q * 22), th = B4[(y & 3) * 4 + (X0 & 3)]; if (th >= dens) continue;
    const ci = q > .85 ? 0 : q > .55 ? 1 : q > .25 ? 2 : 3, k = (y * w + X0) * 4; o[k] = cols[ci][0]; o[k + 1] = cols[ci][1]; o[k + 2] = cols[ci][2]; o[k + 3] = 255; }
  x.putImageData(id, 0, 0); return c; }
/* (24 Dec 2026) Chris: "I don't like the edges that it has. There's like very sharp purple edges": vision.js's living smoke now; this ring of dots only where that can not be had */
function jwVision(t, k, o) { if (k <= 0 && !o) return; if (window.VIS && VIS.draw({edge: k, ...o})) return; if (k <= 0) return; const w = cam.lw, h = cam.lh; let V = JW.vt; if (!V || V.w !== w || V.h !== h) V = JW.vt = {w, h, a: jwVisionTex(w, h, 0), b: jwVisionTex(w, h, 1), m: []};
  const br = .5 + .5 * Math.sin(t / 900); lx.globalAlpha = k; lx.drawImage(V.a, 0, 0); lx.globalAlpha = k * br; lx.drawImage(V.b, 0, 0);
  if (V.m.length < 14 && Math.random() < .3) { const side = Math.random(), e = Math.random(); V.m.push({x: side < .5 ? (side < .25 ? 2 + e * 14 : w - 3 - e * 14) : Math.random() * w, y: side < .5 ? Math.random() * h : (side < .75 ? 2 + e * 14 : h - 3 - e * 14), t: 0, l: 1.2 + Math.random() * 1.6, vy: -4 - Math.random() * 6}); }
  for (let i = V.m.length - 1; i >= 0; i--) { const p = V.m[i]; p.t += 1 / 60; p.y += p.vy / 60; if (p.t > p.l) { V.m.splice(i, 1); continue; } const a = Math.sin(p.t / p.l * Math.PI); lx.globalAlpha = k * a * .9; lx.fillStyle = a > .7 ? '#f4e4ff' : '#c89cff'; lx.fillRect(Math.round(p.x), Math.round(p.y), 1, 1); }
  lx.globalAlpha = 1; }

/* ---------- C: THE REVEAL, on Rot Island, at the game's own zoom. Night. The camera comes down off his crater, over the skull's eye sockets and teeth, to
   the end of his rotten dock: Blight with his back to us, his ship moored beside him, sealing bottles. He stops. A long pause. He turns. The crows go up.
   Then his lines, slow, with the change happening between them (JW_TF): the hood falls, the grin cracks, the rot spreads like ink, the lamp dies, his eye
   lights purple, he swells. The last line waits for a tap. ---------- */
const JW_TF = {busy: 6.4, still: 7.0, front: 9.0, slip: 16.9, fall: 17.25, plain: 17.6, crack: 19.0, ink1: 19.6, ink2: 20.2, ink3: 20.8, dark: 21.3, lit: 25.4, monster: 29.6};
const JW_TFS = [[JW_TF.front, 'blight/front'], [JW_TF.slip, 'blight/slip'], [JW_TF.fall, 'blight/fall'], [JW_TF.plain, 'blight/plain'], [JW_TF.crack, 'blight/crack'], [JW_TF.ink1, 'blight/ink1'],
  [JW_TF.ink2, 'blight/ink2'], [JW_TF.ink3, 'blight/ink3'], [JW_TF.dark, 'blight/eyedark'], [JW_TF.lit, 'blight/rot'], [JW_TF.monster, 'blight/monster']];
// the heartbeat under it: slow at first, faster as he changes (each beat a sound, kept quiet under his words; returns how hard it beats now, 0..1)
function jwBeat(K, T) { const gap = lerp(1.05, .5, ramp(T, JW_TF.crack, JW_TF.monster)); if (K.nextBeat == null) K.nextBeat = T;
  if (T >= K.nextBeat) { K.lastBeat = T; K.nextBeat = T + gap; if (!sayTyping()) sfx('jw_beat'); } const u = T - (K.lastBeat ?? -9); return u < .12 ? 1 : u < .28 ? .5 : u > .2 && u < .32 ? .8 : 0; }
function jwRevealDraw(dt, t) { if (JW.R) jwReveal(dt, t); else { lx.fillStyle = '#05030a'; lx.fillRect(0, 0, cam.lw, cam.lh); } }
function jwRevealInit(K) { const R = JW.R, I = R.I, B = rotSpot('blight'); K.c0 = true; K.nb = 0;
  // crows: the perches nearest his dock (a few), and two already circling high over the island
  const posts = [[362, 399], [398, 361], [361, 361]].map(([x, y]) => ({x: I.x + x, y: I.y + y, base: I.y + y + 3}));   // (two on his dock's posts, right by him, so we see them go)
  K.crows = posts.concat(R.perch.filter(p => Math.hypot(p.x - B[0], p.y - B[1]) < 300).sort(() => Math.random() - .5).slice(0, 3)).map(p => ({p, x: p.x, y: p.y, z: 0, st: 'sit', f: Math.random() < .5, t: Math.random() * 3, peck: 0}));
  for (let i = 0; i < 2; i++) K.crows.push({st: 'circ', a: i * 3.1, r: 46 + i * 22, cx: B[0] - 16, cy: B[1] + 70, z: 30 + i * 12, f: false, t: 0});   // (two wheeling over the black water below the dock)
  // the rot creeping out from his feet over the planks once his eye lights (thin purple runs, grown a pixel at a time)
  K.creep = []; let sd = 7; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  for (let k = 0; k < 9; k++) { let x = 0, y = 0, a = k / 9 * TAU2 + rnd() * .5; const P = []; for (let j = 0; j < 16; j++) { a += (rnd() - .5) * 1.1; x += Math.cos(a) * 1.2; y += Math.sin(a) * .6; P.push([Math.round(x), Math.round(y)]); } K.creep.push(P); }
  K.mist = []; if (typeof rtMistSpr === 'function') for (let i = 0; i < 7; i++) { const w = 70 + Math.round(Math.random() * 60), h = 12 + Math.round(Math.random() * 10);
    K.mist.push({img: rtMistSpr(w, h, i * 1.7 + 3), x: I.x + 120 + Math.random() * (I.w - 100), y: I.y + 120 + Math.random() * 330, v: 5 + Math.random() * 6, a: .22 + Math.random() * .2, ph: Math.random() * 6}); } }
function jwReveal(dt, t) { const K = JW.cut, T = K.t, P = JW.P, R = JW.R, I = R.I, Bp = rotSpot('blight'), bx = Bp[0] + 2, by = Bp[1], Cr = rotSpot('crater');
  if (!K.c0) jwRevealInit(K);
  // THE CAMERA: down off the crater to him (one long ease), then a slow drift and a little nearer; a jolt when he swells
  const g = ease(ramp(T, .3, 7.2)); let cx = lerp(Cr[0] + 8, bx + 12, g) + Math.sin(T * .23) * 2.5 * g, cy = lerp(Cr[1] + 70, by - 20 + (LAND ? 22 : 0), g) + 6 * ease(ramp(T, 7.2, 34)) + Math.sin(T * .31) * 1.5 * g;   // (8 Dec: sideways a little lower, so he stands clear above his words, inside the black bars)
  if (T >= JW_TF.monster && T < JW_TF.monster + .8) { const s = 2.4 * (1 - (T - JW_TF.monster) / .8); cx += (Math.random() * 2 - 1) * s; cy += (Math.random() * 2 - 1) * s * .6; }
  jwCam(cx, cy); seaWater(t, 0); try { seaSwellDraw(t, 0); } catch (e) {}
  lx.drawImage(R.img, X(I.x), Y(I.y)); if (R.foam.length) lx.drawImage(R.foam[Math.floor(t / 330) % 4], X(I.x), Y(I.y));
  // everything standing, sorted by its feet: the island's props, his ship, his crate and bottles, him, the crows
  const out = [], onS = (x, y, w, h) => x < cam.x + cam.lw + 8 && y < cam.y + cam.lh + 8 && x + w > cam.x - 8 && y + h > cam.y - 8;
  for (const p of R.props) if (onS(p.x, p.y, p.img.width, p.img.height)) out.push({img: p.img, x: p.x, y: p.y, base: p.base});
  if (jwShipOk()) try { seaBoatObjs(out, JW.ship, t, null, 0); } catch (e) {}
  const cold = jwDock(out, K, T, dt, bx, by, t); jwCrows(out, K, T, dt, t, bx, by);
  out.sort((a, b) => a.base - b.base); for (const o of out) drawObj(o);
  // night over it all; the mist; the rot's light, his lantern, his eye
  lx.fillStyle = 'rgba(9,5,28,.46)'; lx.fillRect(0, 0, cam.lw, cam.lh);
  for (const q of K.mist) { q.x += q.v * dt; if (q.x > I.x + I.w + 30) q.x = I.x + 60 - q.img.width; lx.globalAlpha = q.a * (.75 + .25 * Math.sin(T * .4 + q.ph)); lx.drawImage(q.img, X(q.x), Y(q.y + Math.sin(T * .3 + q.ph) * 3)); } lx.globalAlpha = 1;
  for (const o of K.fly || []) o.after();
  const tt = t / 1000, pl = .75 + .25 * Math.sin(tt * 1.7), C0 = I.crater, L = [];
  for (const q of I.glows) L.push([I.x + q[0], I.y + q[1], 20, '170,80,255', .34 * (.8 + .2 * Math.sin(tt * 2 + q[0])), q[0] + q[1]]);
  L.push([I.x + C0[0], I.y + C0[1], C0[2] * .8, '150,60,240', .3 * pl, 7], [I.x + C0[0] - C0[2] * .45, I.y + C0[1], 26, '190,110,255', .2 * pl, 8], [I.x + C0[0] + C0[2] * .45, I.y + C0[1] + 2, 26, '190,110,255', .2 * pl, 9]);
  for (const q of I.pits) L.push([I.x + q[0], I.y + q[1] + 10, 34, '110,150,90', .1, q[0]]);
  const lamp = K.lamp; L.push([bx + 13, by - 17, 18, '255,150,60', (.5 + .1 * Math.sin(t / 90)) * lamp, 3]);
  if (T >= JW_TF.lit) { const e = bx + 4.5, ey = by - 21.5 - (T >= JW_TF.monster ? 3 : 0), p = .7 + .3 * Math.sin(t / 260), on = Math.min(1, (T - JW_TF.lit) / .35); L.push([e, ey, 8 + (T >= JW_TF.monster ? 4 : 0), '200,110,255', .9 * p * on, 4], [e, ey, 3, '255,240,255', .8 * on, 5]); }
  if (K.beatK > 0 && T >= JW_TF.ink1) L.push([bx + 3, by - 12, 18, '140,50,220', .28 * K.beatK, 9]);
  lights(L, t); try { seaFog(t); } catch (e) {}
  lx.fillStyle = `rgba(${Math.round(90 - 40 * cold)},${Math.round(30 - 10 * cold)},${Math.round(150 - 20 * cold)},${(.08 + .16 * cold).toFixed(3)})`; lx.fillRect(0, 0, cam.lw, cam.lh);   // (colder once the lamp is out)
  jwVision(t, Math.min(1, T / 1.2)); vignette(.3 + .25 * cold); jwRevealEnd(K, T, dt); }
function jwRevealEnd(K, T, dt) {   // his words, and out
  for (let i = 0; i < JW_LINES.length; i++) if (K.said < i && T >= JW_LINES[i][0]) { K.said = i; sayLine(JW_LINES[i][1], T >= JW_TF.monster ? 'rot' : 'blight'); sfx(i === 0 ? 'jw_laugh' : 'jw_sting'); }
  if (T >= JW_END && K.out == null) K.out = 0;
  const smo = W3D_() && window.VIS && !VIS.bad(), fin = !smo && T < .8 ? 1 - T / .8 : 0; if (fin > 0) { lx.globalAlpha = fin; lx.fillStyle = '#05030a'; lx.fillRect(0, 0, cam.lw, cam.lh); lx.globalAlpha = 1; }
  if (K.out != null) { K.out += dt; if (!smo) { lx.globalAlpha = Math.min(1, K.out / .5); lx.fillStyle = '#05030a'; lx.fillRect(0, 0, cam.lw, cam.lh); lx.globalAlpha = 1; } if (K.out >= (smo ? .9 : .55)) jwToD(); } }
// his end of the dock: the crate of bottles at his left, the candle on the corner post, HIM (returns how cold the light has gone, 0..1)
function jwDock(out, K, T, dt, bx, by, t) {   // (bx, by: where he stands, rotSpot('blight') nudged onto the end plank's middle)
  K.lamp = T < JW_TF.crack ? 1 : T < JW_TF.dark ? (Math.random() < .25 + .5 * ramp(T, JW_TF.crack, JW_TF.dark) ? .15 : 1) * (1 - .5 * ramp(T, JW_TF.crack, JW_TF.dark)) : 0;
  const cold = ramp(T, JW_TF.crack, JW_TF.dark + .8), lamp = K.lamp, cxL = bx - 21, cyB = by - 1, cT = cyB - 8;   // the crate on the end plank at his left: its left edge, its foot, its top
  // the bottles: he seals one, turns a little, and drops it in the crate with the others (one every 1.8 s; the last one gets the red wax: a hiss, a spatter)
  const busy = T < JW_TF.busy, n = Math.min(3, Math.floor(Math.max(0, T - .4) / 1.8)), fly = busy ? (Math.max(0, T - .4) % 1.8) / 1.8 : 1, flying = busy && fly > .45 && n < 3;
  if (n !== K.nb) { K.nb = n; if (T > .6) sfx('jw_bottle'); }
  if (T > 4.3 && !K.sealed) { K.sealed = true; sfx('jw_seal'); K.drip = []; for (let i = 0; i < 7; i++) K.drip.push({x: bx - 5, y: by - 17, vx: Math.random() * 30 - 18, vy: -16 - Math.random() * 20, t: 0}); }
  const SL = [[0, -1], [6, -1], [3, 0], [0, 1], [6, 1]], inCrate = 2 + n, real = !!window.jw3 && W3D_() && jw3.dock(K, {T, dt, bx, by, t, n, inCrate, fly: flying ? (fly - .45) / .55 : 0, lamp});   // (where each sits in it: two were there already)
  if (!real) out.push({img: SEA_BLANK, x: 0, y: 0, base: cyB, w3b: [cxL - 2, cyB - 26, 16, 26], w3k: 'jwcrate', after() { for (let i = 0; i < inCrate; i++) lx.drawImage(JW_BOT, X(cxL + SL[i][0]), Y(cT - 6 + SL[i][1]));
    lx.drawImage(JW_CRATE, X(cxL), Y(cT));
    if (flying) { const k = ease((fly - .45) / .55), s = SL[inCrate] || SL[4], x = lerp(bx - 7, cxL + s[0], k), y = lerp(by - 22, cT - 6 + s[1], k) - Math.sin(k * Math.PI) * 7; lx.drawImage(n === 2 ? JW_BOT : JW_BOT_OPEN, X(x), Y(y)); } }});
  // his lantern: a candle on the dock's corner post at his right; it flickers while he changes, and dies (a thread of smoke)
  const lx0 = bx + 12, ly0 = by - 9;
  if (!real) out.push({img: SEA_BLANK, x: 0, y: 0, base: ly0, w3b: [lx0 - 6, ly0 - 16, 14, 16], w3k: 'jwcandle', glow: true, after() { lx.drawImage(JW_CANDLE, X(lx0), Y(ly0 - 5));
    if (lamp > .5) { lx.fillStyle = Math.floor(t / 120) % 3 ? '#ffd25e' : '#fff2a8'; lx.fillRect(X(lx0 + 1), Y(ly0 - 7), 1, 1); lx.fillStyle = '#e8501e'; lx.fillRect(X(lx0 + 1), Y(ly0 - 6), 1, 1); }
    if (T > JW_TF.dark && T < JW_TF.dark + 2.5) { lx.fillStyle = 'rgba(180,170,200,.55)'; const u = T - JW_TF.dark; for (let i = 0; i < 4; i++) lx.fillRect(X(lx0 + 1 + Math.round(Math.sin(u * 3 + i) * 1.2)), Y(ly0 - 8 - u * 6 - i * 3), 1, 1); } }});
  if (K.drip && !real) out.push({img: SEA_BLANK, x: 0, y: 0, base: by + .6, w3b: [bx - 16, by - 40, 32, 40], w3k: 'jwdrip', glow: true, after() { lx.fillStyle = '#e43b44'; for (const d of K.drip) { if (d.t > .55) continue; d.t += dt; d.x += d.vx * dt; d.y += d.vy * dt; d.vy += 120 * dt; lx.fillRect(X(d.x), Y(d.y), 1, 1); } }});
  if (T >= JW_TF.lit && K.creep && !real) { const g = Math.min(16, Math.floor((T - JW_TF.lit) * 5)), hb = K.beatK || 0;   // (under him: drawn just before him)
    out.push({img: SEA_BLANK, x: 0, y: 0, base: by - .5, w3b: [bx - 20, by - 12, 40, 12], w3k: 'jwcreep', glow: true, after() { for (const P of K.creep) for (let j = 0; j < g; j++) { const [x, y] = P[j]; lx.fillStyle = j > g - 3 || (hb > .6 && j % 3 === 0) ? '#c07cff' : j % 2 ? '#5a1f9a' : '#7a32c8'; lx.fillRect(X(bx + x), Y(by + 1 + y), 1, 1); } }}); }
  // HIM: busy (his back to us, bobbing), still, turned to us; then the change frame by frame; the veins pulse with the heartbeat
  let fr = 'blight/back'; for (const [at, k] of JW_TFS) if (T >= at) fr = k;
  const beat = T >= JW_TF.crack ? jwBeat(K, T) : 0; K.beatK = beat; if (fr === 'blight/rot' && beat > .6) fr = 'blight/pulse';
  if (fr !== K.fr && fr !== 'blight/pulse' && K.fr !== 'blight/pulse') { const S0 = {'blight/front': 'jw_hood', 'blight/slip': 'jw_hood', 'blight/fall': 'jw_hood', 'blight/crack': 'jw_crack', 'blight/ink1': 'jw_ink', 'blight/ink2': 'jw_ink', 'blight/ink3': 'jw_ink', 'blight/rot': 'jw_reveal', 'blight/monster': 'jw_monster'}[fr]; if (S0) sfx(S0); }
  K.fr = fr; if (T >= JW_TF.crack && !K.drone) { K.drone = true; sfx('jw_drone'); }
  const im = JW.P[fr], bob = busy ? Math.round(Math.abs(Math.sin(T * 9))) : 0;
  out.push({img: SEA_BLANK, x: 0, y: 0, base: by, w3b: [bx - 24, by - 50, 48, 50], w3k: 'jwblight', glow: true, after() { shadow(XP(bx), YP(by), 7, 2.5, .35); lx.drawImage(im, Math.round(XP(bx) - (im.width >> 1)), Math.round(YP(by) - im.height + 1 - bob)); }});
  return cold; }
// the crows: sitting on the gibbet, the stakes, the trees, pecking; two circling high; the moment he turns they all go up, cawing
// a crow with the moon on its back (its top edge a pixel paler), so it reads against the night; made once a picture
function jwMoonlit(im) { if (im._ml) return im._ml; const w = im.width, h = im.height, c = mk(w, h), x = c.getContext('2d'); x.drawImage(im, 0, 0); const d = x.getImageData(0, 0, w, h), p = d.data;
  for (let y = h - 1; y >= 0; y--) for (let X0 = 0; X0 < w; X0++) { const i = (y * w + X0) * 4; if (!p[i + 3] || (y > 0 && p[i - w * 4 + 3])) continue; if (p[i] + p[i + 1] + p[i + 2] < 200) { p[i] = 150; p[i + 1] = 138; p[i + 2] = 186; } }
  x.putImageData(d, 0, 0); return im._ml = c; }
function jwCrows(out, K, T, dt, t, bx, by) { K.fly = []; if (typeof RT_CROW === 'undefined') return;
  if (T >= JW_TF.front + .25 && !K.cawed) { K.cawed = true; sfx('jw_caws'); for (const c of K.crows) if (c.st === 'sit') { const a = Math.atan2(c.y - by, c.x - bx) + (Math.random() - .5) * .8; c.st = 'fly'; c.t = 0; c.vx = Math.cos(a) * 75; c.vy = Math.sin(a) * 35 - 18; c.f = c.vx < 0; } }
  for (const c of K.crows) { c.t += dt;
    if (c.st === 'sit') { c.peck = Math.max(0, c.peck - dt); if (c.t > 2 && Math.random() < dt * .4) { c.peck = .35; c.t = 0; if (Math.random() < .3) c.f = !c.f; } }
    else if (c.st === 'fly') { c.x += c.vx * dt; c.y += c.vy * dt; c.z = Math.min(80, c.z + 40 * dt); }
    else { c.a += dt * .55; c.x = c.cx + Math.cos(c.a) * c.r; c.y = c.cy + Math.sin(c.a) * c.r * .45; c.f = -Math.sin(c.a) < 0; }
    const flying = c.st !== 'sit', fr = flying ? (Math.floor(t / 110 + (c.r || 0)) % 2 ? RT_CROW.up : RT_CROW.dn) : c.peck > 0 ? RT_CROW.peck : RT_CROW.sit;
    const o = {img: SEA_BLANK, x: 0, y: 0, base: c.st === 'sit' ? c.p.base : 1e8, after() { const im = jwMoonlit(c.f ? rtFlip(fr) : fr); lx.drawImage(im, Math.round(X(c.x)) - (im.width >> 1), Math.round(Y(c.y) - (c.z || 0)) - im.height + 1); }};
    K.fly.push(o); } }   // (drawn over the night: black birds on a black island are lost otherwise)
function jwLineNext() { const K = JW.cut; if (!K || K.ph !== 'C' || K.out != null) return; if (sayTyping()) { sayFinish(); return; }
  if (K.said >= JW_LINES.length - 1 && K.t > JW_LINES[JW_LINES.length - 1][0] + 1) K.out = 0; }   // (only the last line is tapped away: the rest keep their pauses)
function jwToD() { const K = JW.cut; sayOff(); K.ph = 'D'; K.t = 0; K.out = null; try { if (typeof swDrop === 'function') swDrop(); } catch (e) {}
  if (PQ.s === 6 && !JW.pend) { JW.pend = true; pqOp('pqJewel').then(r => { JW.pend = false; pqSet(r.s); }, e => { JW.pend = false; wlSay(e.message, 'bad'); }); } }

/* ---------- D: back at the rock; the shape of his island hangs there, then goes into the quest button ---------- */
function jwKeepDraw(dt, t) { const K = JW.cut, T = K.t, sk = JW.P.skull;
  if (W3D_() && window.VIS && !VIS.bad()) { if (T < 1.3) jwVision(t, 1 - ramp(T, .6, 1.3), {shut: 1 - ease(ramp(T, 0, 1.2))}); }
  else if (T < .45) { lx.globalAlpha = 1 - T / .45; lx.fillStyle = '#05030a'; lx.fillRect(0, 0, cam.lw, cam.lh); lx.globalAlpha = 1; }
  if (!sk) return; const fly = ease(ramp(T, 2.3, 3.1)), up3 = window.jw3 && W3D_() && jw3.keep(sk, T, t), a = up3 ? ramp(T, 2.3, 2.45) * (1 - fly * .8) : ramp(T, .3, .8) * (1 - fly * .9), sc = up3 ? lerp(.9, .35, fly) : lerp(2, .35, fly);
  let tx = up3 ? up3[0] : cam.lw / 2, ty = up3 ? up3[1] : cam.lh * .36; const b = $('#pqBtn'), cv = $('#c'); if (fly > 0 && b && cv) { const r = b.getBoundingClientRect(), c = cv.getBoundingClientRect(); if (r.width && c.width) { tx = lerp(tx, (r.left + r.width / 2 - c.left) / c.width * cam.lw, fly); ty = lerp(ty, (r.top + r.height / 2 - c.top) / c.height * cam.lh, fly); } else ty -= fly * 80; }
  if (T > 2.3 && !K.kept) { K.kept = true; sfx('jw_keep'); }
  const w = Math.round(sk.width * sc), h = Math.round(sk.height * sc), x = Math.round(tx - w / 2), y = Math.round(ty - h / 2 + Math.sin(t / 500) * 2 * (1 - fly)); if (a <= 0) return;
  if (!up3) (W3D_() ? lightsNow : lights)([[tx + cam.x, ty + cam.y, 50 * sc / 2, '170,80,255', .55 * a, 8]], t);
  lx.globalAlpha = a; lx.imageSmoothingEnabled = false; lx.drawImage(sk, x, y, w, h); lx.globalAlpha = 1; }

/* ---------- the purple island (A, and fading out in D): the colour over everything, the crystals and fires turned purple (amGlows below) ---------- */
function jwPurple() { const K = JW.cut; if (!K) return 0; if (K.ph === 'A') return ramp(K.t, .4, 2.2); if (K.ph === 'D') return .6 * (1 - ramp(K.t, .2, 1.8)); return 0; }
function jwTint(pk) { if (pk <= 0) return; lx.save(); lx.setTransform(1, 0, 0, 1, 0, 0); const W = lo.width, H = lo.height;
  lx.globalCompositeOperation = 'color'; lx.globalAlpha = .55 * pk; lx.fillStyle = '#9a50f0'; lx.fillRect(0, 0, W, H);
  lx.globalCompositeOperation = 'lighter'; lx.globalAlpha = .1 * pk; lx.fillStyle = '#6a20c0'; lx.fillRect(0, 0, W, H); lx.restore(); }

/* ---------- the frame, and the island's own functions wrapped ---------- */
function jwTick(m, dt) { if (!JW.ok || !AM.ok) return; if (!JW.item) jwPlace(); if (!JW.item) return;
  const K = JW.cut; if (K) { if (!JW.hold) K.t += dt;   // (JW.hold: the lab freezes the clock for check pictures)
   
    if (K.ph === 'A') { const sh = (.4 + 2.4 * ramp(K.t, .8, 3.4) + (K.t > 3.6 && K.t < 4.1 ? 2 : 0)) * (1 - ramp(K.t, 5, 5.6)); AM.shx = Math.round((Math.random() * 2 - 1) * sh); AM.shy = Math.round((Math.random() * 2 - 1) * sh * .6);
      if (K.t >= 3.6 && !K.beam) { K.beam = true; sfx('jw_beam'); }
      const toC = ease(ramp(K.t, 1.4, 3.2)), H = jwHead(K.t), up = ease(ramp(K.t, 4.1, 4.7)), C = jwCr(), c0 = K.cam0 || [m.x, m.y + (LAND ? 2 : 24)], cx0 = c0[0], cy0 = c0[1];   // (8 Dec) from where the camera was, over the rock
      K.cam = [lerp(lerp(cx0, C[0], toC), H[0], up), lerp(lerp(cy0, C[1] + 10, toC), H[1] + cam.lh * .2, up)];
      if (K.t >= JW_T.A && (!JW3() || jw3.ready(dt))) { K.ph = 'B'; K.t = 0; AM.shx = AM.shy = 0; sfx('jw_whoosh'); } }
    else if (K.ph === 'B') { if (K.t >= JW_T.B) { K.ph = 'C'; K.t = 0; } }
    else if (K.ph === 'C' && !(JW3() || JW.R)) { K.t = 0; K.wait = (K.wait || 0) + dt; if (K.wait > 4) jwToD(); }   // (Rot Island's pictures still coming: black a moment; never more than 4 s)
    else if (K.ph === 'D') { if (K.t >= JW_T.D) { JW.cut = null; JW.wait = true; hallBars(false); } }   // (the ring comes back only once you have stepped away and come up again)
    return; }
  if (JW.float) { const F = JW.float; F.t += dt; if (F.t >= JW_T.float) { JW.float = null; JW.placed = true; sfx('jw_set'); jwRingOpen(); } return; }
  if (JW.gl || PQ.s < 6 || amBusy() || m.ko || WL.fading || document.querySelector('.modal.on')) return;
  const d = jwDist(m);
  if (d < JW_T.near) { if (!JW.placed && PQ.s === 6) { JW.float = {t: 0, from: [m.x, m.y - 40]}; m.path = []; m.todo = null; m.walk = false; m.dir = 'back'; sfx('jw_float'); } else if (!JW.ring && !JW.wait) { if (PQ.s >= 7) JW.placed = true; jwRingOpen(); } }
  else if (d > JW_T.far) { JW.wait = false; if (JW.ring && !JW.ring.out && !JW.ring.pick) { JW.ring.out = true; JW.ring.ot = 0; } } }
const jwHold = () => !!(JW.cut || JW.float || JW.gl || (JW.ring && JW.ring.pick));
function jwStoneDraw(t) {   // the Seeing Stone: floating from you into the hollow, then sitting in it, turning slowly
  if (!JW.item || !(JW.float || JW.placed || PQ.s >= 7)) return; const F = JW.float, im = stackFrame('crab_jewel', 0, Math.floor(t / (F ? 60 : 160)) % 48); if (!im) return;
  let x = JW.hole[0], y = JW.hole[1]; if (F) { if (W3D_()) F.from = jw3.hand(WL.me); const k = ease(Math.min(1, F.t / JW_T.float)); x = lerp(F.from[0], x, k); y = lerp(F.from[1], y, k) - Math.sin(k * Math.PI) * 14; }
  lx.drawImage(im, X(x) - (im.width >> 1), Y(y) - (im.height >> 1) - 3); }
{ const fr = AMH.frame; AMH.frame = (m, people, dt, t, H) => { const f0 = performance.now(); let hits;
    try { if (!JW.art && AM.J && Math.hypot(m.x - AM.J.spots.jewel[0], m.y - AM.J.spots.jewel[1]) < 500) jwArt(); jwTick(m, dt); } catch (e) { console.error(e); }
    const K = JW.cut;
    if (K && (K.ph === 'B' || K.ph === 'C') && AM.ok && JW.ok) { try { if (!JW3() || !jw3.film(K, dt, t)) { amView(0, 0); if (K.ph === 'B') jwSeaDraw(dt, t); else jwRevealDraw(dt, t); } } catch (e) { console.error(e); } hits = new Map(); }
    else { hits = fr(m, people, dt, t, H); try { if (AM.ok && JW.ok && W3D_()) jw3.over(m, K, dt, t); else if (AM.ok && JW.ok) { jwTint(jwPurple()); if (JW.item) jwRingDraw(dt, t); if (K && K.ph === 'D') jwKeepDraw(dt, t); jwGlimpseDraw(dt, t); } } catch (e) { console.error(e); } }   // (the ring over everything: a vision, not a thing in the scene)
    if (window.VIS && !VIS.bad()) { if (JW.ring || JW.float) VIS.warm(); else if (!K && !JW.gl) VIS.off(); }   // the smoke and the tunnel (vision.js): ready while the ring is up, given back when it is all over
    if (K || JW.gl) { hits = new Map();   // (no name tags over a vision or the cutscene)
      const F = JW.fc || (JW.fc = {n: 0, sum: 0, max: 0}), d = performance.now() - f0; F.n++; F.sum += d; F.max = Math.max(F.max, d); }
    return hits; }; }
window.jwCost = () => { const F = JW.fc; if (!F || !F.n) return null; const r = {frames: F.n, avgMs: +(F.sum / F.n).toFixed(2), maxMs: +F.max.toFixed(2)}; JW.fc = null; return r; };
// the camera: free of the island's edges while the beam takes it north (amView clamps to the island)
{ const av0 = amView; amView = function (cx, cy) { av0(cx, cy); const K = JW.cut; if (!K || K.ph !== 'A' || !K.cam) return;
    let x = K.cam[0] + (AM.shx || 0) - cam.lw / 2, y = K.cam[1] + (AM.shy || 0) - cam.lh / 2; if (cam.hi) { x = Math.round(x * S) / S; y = Math.round(y * S) / S; } cam.x = Math.floor(x); cam.y = Math.floor(y); cam.fx = x - cam.x; cam.fy = y - cam.y; }; }
// the cracks lie on the ground (drawn with the footprints, under everyone); the stone, the ring and the beam over the scene (with the fireflies, under the lights)
{ const ap = amPrints; amPrints = function (people, dt) { ap(people, dt); try { if (JW.ok) jwCracksDraw(performance.now()); } catch (e) { console.error(e); } }; }
{ const al = amLife; amLife = function (m, dt, t) { al(m, dt, t); try { if (JW.ok && JW.item) { jwStoneDraw(t); jwBeamDraw(t); } } catch (e) { console.error(e); } }; }
{ const ag = amGlows; amGlows = function (t) { const L = ag(t); if (!JW.item) return L; const pk = jwPurple(), K = JW.cut, H = JW.hole, set = JW.placed || JW.float || PQ.s >= 7;
    if (pk > 0) for (let i = 0; i < L.length; i++) { const q = L[i], c = q[3].split(',').map(Number), mix = (a, b) => Math.round(a + (b - a) * pk); L[i] = [q[0], q[1], q[2] * (1 + pk * .7), [mix(c[0], 190), mix(c[1], 80), mix(c[2], 255)].join(','), Math.min(1, q[4] * (1 + pk * 1.2)), q[5]]; }
    if (H && H[1] > cam.y - 40 && H[1] < cam.y + cam.lh + 60) { L.push([H[0], H[1] + 8, 16, '150,80,240', .12 + .05 * Math.sin(t / 700), 41]);   // the runes, faintly
      if (set) L.push([H[0], H[1], 10 + (K && K.ph === 'A' ? 30 * ramp(K.t, 0, 1.5) : 0), '200,110,255', .45 + (K ? .4 : 0), 42], [H[0], H[1], 4, '255,240,255', .6, 43]); }
    if (K && K.ph === 'A' && JW.cracks) { for (const c of JW.cracks) if (c.n > 2 && c.n < c.P.length) L.push([c.P[c.n - 2], c.P[c.n - 1], 9, '220,150,255', .7, c.at * 9]); }
    if (K && K.ph === 'A' && K.t > 3.6) { const C = jwCr(), Hd = jwHead(K.t); L.push([C[0], C[1] - 6, 40, '190,90,255', .8, 44], [Hd[0], Hd[1], 26, '200,120,255', .9, 45], [Hd[0], Hd[1], 9, '255,240,255', .9, 46]);
      for (let k = 1; k < 6; k++) { const y = lerp(C[1], Hd[1], k / 6); if (y > cam.y - 20 && y < cam.y + cam.lh + 20) L.push([lerp(C[0], Hd[0], (k / 6) ** 2), y, 16, '170,80,255', .5, 46 + k]); } }
    if (JW.ring && JW.M) { const t2 = performance.now(); for (let i = 0; i < 4; i++) { const [x, y, a] = jwMedAt(i, t2), hot = JW.ring.hov === i || (JW.ring.pick && JW.ring.pick.i === i); if (a > .05) L.push([x, y, hot ? 24 : 19, '170,100,255', (hot ? .55 : .32) * a, 60 + i]); } }
    if (JW.float) { const F = JW.float, k = ease(Math.min(1, F.t / JW_T.float)); L.push([lerp(F.from[0], H[0], k), lerp(F.from[1], H[1], k) - Math.sin(k * Math.PI) * 14, 14, '200,120,255', .6, 52]); }
    return L; }; }
{ const tp = AMH.tap; AMH.tap = (e, m, x, y) => { const K = JW.cut;
    if (K) { if (K.skip && K.ph !== 'D') { sayOff(); K.ph = 'D'; K.t = .3; AM.shx = AM.shy = 0; } else if (K.ph === 'C') jwLineNext(); return true; }
    if (JW.float || JW.gl || (JW.ring && JW.ring.pick)) return true;
    if (JW.ring && !AM.talk) { const i = jwRingHit(x, y, e); if (i >= 0) { jwPick(i); return true; } }
    return tp(e, m, x, y); }; }
{ const jy = AMH.joy; AMH.joy = (m, J) => jwHold() && m.loc === AMETHYST ? true : jy(m, J); }
{ const ws = wlStep; wlStep = function (e, dt) { if (e === WL.me && e.loc === AMETHYST && jwHold()) { e.walk = false; e.path = []; return; } return ws(e, dt); }; }
{ const jv = joyVec; joyVec = function () { const m = WL.me; return m && m.loc === AMETHYST && scene === scenes.town && jwHold() ? null : jv(); }; }
{ const q = quiet; quiet = function (now) { const m = WL.me; if (m && m.loc === AMETHYST && scene === scenes.town && (jwHold() || JW.ring)) return false; return q(now); }; }
setInterval(() => { if (scene !== scenes.town || !WL.me || WL.me.loc !== AMETHYST) { if (JW.cut) { JW.cut = null; sayOff(); hallBars(false); } JW.float = null; JW.gl = null; JW.ring = null; } }, 400);
window.jwBusy = () => jwHold();
/* (8 Dec, his note: "the seeing stone selector camera is way too down. move it up a bit") at the rock the camera lifts onto the stone and its ring of
   pictures (the medallions hang up to ~80 px over the hollow; you stand ~40 px under it), leaning in as you walk up and back out as you walk away */
window.amCam = (fx, fy, m) => { if (!JW.item || !JW.hole || PQ.s < 6) return null;
  const k = Math.max(JW.ring || JW.float || JW.gl || JW.cut ? 1 : 0, clamp((64 - jwDist(m)) / 40, 0, 1)); if (k <= 0) return null; const e = ease(k);
  return [lerp(fx, JW.hole[0], e * .6), lerp(fy, JW.hole[1] - (LAND ? 24 : 16), e)]; };
/* (4 Dec, his note) THE HUD OUT OF THE WAY: while the ring is up, the left button column (chat, trophy, quest, map) goes, so no medallion sits under it;
   from the pick through the whole vision, every HUD thing goes but the letterbox bars and his words (the joystick and the tabs come back with the ring) */
(() => { const st = document.createElement('style'); const L = ['#chatBtn', '#boardBtn', '#pqBtn', '#mapBtn', '#mossBtn'].map(q => '#phone.jwRing ' + q).join(',') + ',#phone.land.jwRing #townHud .tpanel';   // (23 Dec 2026: sideways the row of buttons lay right over you and the rock)
  st.textContent = L + '{visibility:hidden!important}#phone.jwCut>:not(canvas):not(#townHud):not(.modal):not(#xfade):not(#loader){visibility:hidden!important}'
    + '#phone.jwCut #townHud>:not(#talkCap):not(#hbarT):not(#hbarB){visibility:hidden!important}'; document.head.appendChild(st); })();
function jwHud() { const p = document.querySelector('#phone'); if (!p) return; const m = WL.me, here = m && m.loc === AMETHYST && scene === scenes.town, cut = here && !!(JW.cut || JW.gl || (JW.ring && JW.ring.pick)), ring = here && !!JW.ring;
  if (p.classList.contains('jwCut') !== cut) p.classList.toggle('jwCut', cut); if (p.classList.contains('jwRing') !== (ring || cut)) p.classList.toggle('jwRing', ring || cut); }
setInterval(jwHud, 100);   // (pirate.js: the quest button keeps out of the way while this plays)

/* ---------- THE LAB: 'rock' = pq 6 at the rock, the stone still yours | 'after' = pq 7 (the reveal seen) at the rock. Two entries on the Sea menu ---------- */
window.jewelLab = (k, T0v) => { if (!pqLab()) { toast('Only in the lab on this computer'); return; } if (!AM.J || !PQ.J) { toast('Amethyst Cay is still loading'); return; }
  document.querySelectorAll('.modal.on').forEach(q => q.classList.remove('on')); if (AM.talk) amHush(); if (JW.cut) { JW.cut = null; sayOff(); hallBars(false); } JW.float = null; JW.gl = null; JW.ring = null;
  if (k === 'vision') { const T0 = +T0v || 0;   // (4 Dec) straight into C, the reveal on Rot Island (from T0 s in), wherever you are on Amethyst Cay's rock
    const run = () => { jwRot(); jwShipPrep(); const w = (n = 0) => { if (JW3() || JW.R && (jwShipOk() || n > 60)) { JW.ring = null; JW.gl = null; JW.cut = {ph: 'C', t: T0, skip: true, said: -1, cam: [0, 0]}; hallBars(true); } else setTimeout(() => w(n + 1), 100); }; w(); };
    if (WL.me && WL.me.loc === AMETHYST && JW.item) { run(); return; } jewelLab('after'); const t0 = performance.now(), iv = setInterval(() => { if (WL.me && WL.me.loc === AMETHYST && JW.item && !WL.fading) { clearInterval(iv); setTimeout(run, 400); } else if (performance.now() - t0 > 15000) clearInterval(iv); }, 120); return; }
  const s = k === 'after' ? 7 : 6; PQL.s = s; PQL.h = 15; delete PQL.next; if (s >= 7) PQL.isle = 1; else delete PQL.isle; pqSave(); pqSet(s, 15); PQ.told = true; JW.placed = s >= 7; AM.done = 1;
  const at = [AM.J.spots.jewel[0], AM.J.spots.jewel[1] + 30, 'back'];
  const go2 = () => Promise.all([amArt(), jwArt()]).then(() => { const m = WL.me; if (PQ.ship && !AM.ves) { AM.ves = PQ.ship; AM.moor = PQ.moor.amethyst; AM.mineAt = OC.mine.at; }
    if (m.loc === AMETHYST) { const xf = $('#xfade'); xf.classList.add('on'); setTimeout(() => { m.x = at[0]; m.y = at[1]; m.dir = 'back'; m.path = []; m.walk = false; AM.camOk = false; netMove(); xf.classList.remove('on'); }, 240); return; }
    AM.labAt = at; WL.fading = false; wlDoor(AMETHYST); }, () => toast('Amethyst Cay is not loading'));
  if (scene === scenes.town && WL.me) go2(); else go('town', () => setTimeout(go2, 450)); };
(() => { const g = document.querySelector('#seaLabModal .slg'); if (!g) return;
  for (const [n, k] of [['Quest: jewel rock', 'rock'], ['Quest: after reveal', 'after'], ['Quest: Blight vision', 'vision']]) { const b = document.createElement('button'); b.className = 'btn dark'; b.textContent = n; b.addEventListener('click', () => { try { jewelLab(k); } catch (e) { console.error(e); toast(e.message); } }); g.appendChild(b); } })();
