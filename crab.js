/* ================= THE CRAB KING (1 Dec 2026, World Update 3, batch 2) =================
   KING KARKOS of the Brinekin, on Amethyst Cay. A pirate put a ROT CURSE on him; the fight does not kill him, it breaks the curse.
   This file is the whole fight and nothing else: the quest round it (pirate.js) calls ONE function,
       crabFight({onWin, onLose})   fade to the arena, run the fight; when you pick up the jewel: fade out, then onWin(). It gives no item
                                    and touches no quest state. onLose() is told each time you are knocked out (the retry is handled here).
       crabLoad()                   fetches the art (a promise). Nothing of this is fetched when the game starts.
   THE KING (3 Dec 2026, his note: the stack looked "AWFUL and bland"): drawn art in 8 directions (Nano Banana Pro, tools/make_bosses.py ->
   assets/bosses/king.png), a picture per pose and facing; his rot growths are stamped on his shell and crack off one a hit (crabBake below).
   He faces 8 ways (CNA), so his claws land where the art shows them. (Was: a sprite stack from tools/make_crab.py, 24 angles.)
   THE ARENA is a place (a hall with its own frame, like sea.js and forest.js): assets/crab/arena.png, straight-on from above, with a walk
   mask; the crystal pillars stand on it as pictures of their own, sorted with you.
   THE FIGHT runs on this phone alone (no server). 3 hearts (the mine's own heart pictures; a schnitzel's gold heart takes the first hit).
   Every attack shows where it will land first. He can only be hurt on his ROT, and only while a claw is stuck in the ground or he is stunned
   (he stuns himself charging into a crystal pillar). 9 pips of rot, three a phase. Nothing on the screen explains any of it (his rule).
   THE WAY IN (1 Dec 2026, his ask: "make the crab come out of the middle of the ground ... he then says something to the player and there is a dark
   evil sound when he is speaking. then the fight commences"): the arena is empty and quiet; the middle of the floor cracks, glows purple, rumbles
   and heaves; he bursts up out of it (his own stack, drawn rising out of the ground), roars, and SPEAKS: C_SAYS in the night films' subtitles,
   a tap finishes a line / the next, a low detuned drone and growls under each line (crab_voice). Then the fight. After the first time a tap skips it.
   THE LAB: a "Crab" tab (only with ?lab) starts it; crabLab('p2' | 'p3' | 'win') jumps. */

/* ---------- the place ---------- */
const CRAB = 100 + HALLS.length;
HALLS.push({k: 'crabpit', name: 'Amethyst Cay', step: 'stone', door: [-999, -999], spawn: [256, 312, 'back'], out: true, spots: [], hint: ' ', back: [280, 436]});
const CRH = HALLS[CRAB - 100];
let CSQ = .55; const CNA = 8;                                // the ground's squash | how many facings he has (3 Dec: the 8 directions of his drawn art; was 24 stack angles)
const C_MID = [256, 198], C_RX = 116, C_RY = 86;             // where his middle may go: an oval inside the floor
const C_PIL = [[160, 150, 'pillar1'], [352, 150, 'pillar3'], [186, 268, 'pillar2'], [326, 268, 'pillar2']];   // the crystal pillars: where each stands (its foot)
const C_EDGE = [440, 198], C_EDGE2 = [72, 198];              // where he climbs out of the water (the ring of sea round the floor), and the two places he may sink back into it
/* THE NUMBERS, by phase (1, 2, 3). Times in seconds, speeds in game pixels a second (you walk at 94). */
const CR = {
  hearts: 3, pips: 9, inv: 1.3,
  walk: [0, 40, 52, 64], turn: [0, 2.2, 2.8, 3.4], gap: [0, 1.25, .95, .65],
  slamT: [0, 1.0, .82, .68], slamLock: .68, stuck: [0, 1.9, 1.6, 1.35],            // the claw's shadow follows you for the first 68% of its warning, then it is fixed
  sweepT: [0, 1.0, .85, .7], sweepD: .28,
  orbN: [0, 5, 7, 7], orbV: [0, 46, 52, 58],
  chargeT: [0, 1.0, 1.0, .85], chargeV: 235, stun: [0, 3, 2.8, 2.5],
  rockGap: 1.5, rockFall: 1.0, regrow: 22,
};
const KC = {on: false, art: null, J: null, cb: {}, from: null, ph: '', t: 0, hp: 3, inv: 0, rot: 9, stage: 3, K: null, fx: [], orbs: [], rocks: [], cracks: [], pil: [],
  bake: new Map(), q: [], shake: 0, stop: 0, slow: 1, flash: 0, red: 0, cam: null, lock: false, swing: null, jewel: null, lab: null, rockT: 0, ms: 0, msN: 0, msMax: 0, hitAt: 0, last: []};
/* IN THE 3D WORLD (23 Dec 2026, w3cay.js): the floor is not squashed there and the camera is turned. C3 = the 3D arena is what you see (null: the flat one); cQ(v) = a squash of the flat picture (none there),
   cE(a, b) = this much there, that much on the flat picture, cB = how much room a thing needs round its foot, for what may stand in front of it */
let C3 = null; const cE = (a, b) => C3 ? a : b, cQ = v => C3 ? 1 : v, c3set = () => { C3 = window.crab3 && crab3.on() ? crab3 : null; CSQ = C3 ? 1 : .55; }, cB = (k, x, y, w, u, d) => C3 ? {w3k: k, w3b: [x - w, y - u, w * 2, u + d], glow: true} : {};
const cTAU = Math.PI * 2, cAngd = (a, b) => ((a - b) % cTAU + cTAU * 1.5) % cTAU - Math.PI;   // the short way round from b to a
const cRnd = (a, b) => a + Math.random() * (b - a);

/* ---------- pictures: fetched the first time the fight is asked for ---------- */
/* (3 Dec, his note: the stacks "look AWFUL and bland") THE BOSSES' PICTURES: drawn in the 8 directions PixelLab uses (S, SE, E, NE, N, NW, W, SW) by Nano Banana Pro,
   read on its pixel grid by tools/make_bosses.py -> assets/bosses/<who>.png + bosses.json (f: pose -> 8 x [x, y, w, h, ax, ay]; ax, ay = his foot point in the frame).
   bossArt(who) fetches one character and cuts its frames into canvases ({c, ax, ay}); bossFree(who) lets them go. blight.js uses it too ('mon', 'koral'). */
const BOSSES = {J: null, jp: null, P: {}, ld: {}};
function bossArt(who) {
  if (BOSSES.ld[who]) return BOSSES.ld[who]; const v = f => 'assets/bosses/' + f, q = f => '?v=' + (typeof av === 'function' ? av(f) : BUILD);
  const jp = BOSSES.jp || (BOSSES.jp = fetch(v('bosses.json') + q(v('bosses.json'))).then(r => r.json()).then(J => (BOSSES.J = J)).catch(e => { BOSSES.jp = null; throw e; }));
  return BOSSES.ld[who] = jp.then(J => new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = () => rej(new Error('missing boss art ' + who)); im.src = v(J[who].sheet) + q(v(J[who].sheet)); }))
    .then(im => { const D = BOSSES.J[who], cut = r => { const c = mk(r[2], r[3]); c.getContext('2d').drawImage(im, r[0], r[1], r[2], r[3], 0, 0, r[2], r[3]); return c; }, P = {};
      for (const k in D.f) P[k] = D.f[k].map(r => ({c: cut(r), ax: r[4], ay: r[5]})); if (D.rs) P._rot = D.rs.map(cut); if (D.ro) P._rotO = D.ro.map(cut); BOSSES.P[who] = P; return P; })
    .catch(e => { BOSSES.ld[who] = null; throw e; });
}
function bossFree(who) { const P = BOSSES.P[who]; if (P) { for (const k in P) for (const f of P[k]) { const c = f.c || f; c.width = c.height = 0; } } BOSSES.P[who] = null; BOSSES.ld[who] = null; }
const bossDir = ai => (8 - ai) % 8;   // an 8-step turn index (0 = facing you, counting the way his angle grows) -> the sheet's order S, SE, E, NE, N, NW, W, SW
function bossMB() { let n = 0; for (const w in BOSSES.P) { const P = BOSSES.P[w]; if (P) for (const k in P) for (const f of P[k]) { const c = f.c || f; n += c.width * c.height * 4; } } return +(n / 1e6).toFixed(1); }
window.bossArt = bossArt; window.bossFree = bossFree; window.bossDir = bossDir; window.bossMB = bossMB;
setInterval(() => { if (KC.on || KC.going || (typeof BL !== 'undefined' && (BL.on || BL.going))) return; for (const w of ['king', 'mon', 'koral']) if (BOSSES.P[w] && !(BOSSES.keep && BOSSES.keep[w] && BOSSES.keep[w]())) bossFree(w); KC.bake.forEach(f => { f.c.width = f.c.height = 0; }); KC.bake.clear(); }, 5000);   // (no boss on: nothing of them kept)
function crabLoad() {
  const v = f => 'assets/crab/' + f, L = (k, f) => load(k, v(f));
  if (KC.art) return KC.art.then(() => bossArt('king'));
  return KC.art = Promise.all([fetch(v('crab.json') + '?v=' + (typeof av === 'function' ? av(v('crab.json')) : BUILD)).then(r => r.json()),
    bossArt('king'), L('stack/crab_jewel', 'jewel.png'), L('hall/crabpit', 'arena.png'), L('hallw/crabpit', 'arena-walk.png'), L('crab/props', 'props.png')])
    .then(([J]) => { KC.J = J; STACK.crab_jewel = {s: J.jewel.s, n: J.jewel.n, squash: J.squash, hover: 0, ground: 1, px: 1};
      const im = IMG['crab/props']; KC.prop = {}; for (const k in J.arena.props) { const r = J.arena.props[k], c = mk(r[2], r[3]); c.getContext('2d').drawImage(im, r[0], r[1], r[2], r[3], 0, 0, r[2], r[3]); KC.prop[k] = c; }
      { const s = KC.prop.pillar2, c = mk(s.width, s.height), x = c.getContext('2d'); x.translate(s.width, 0); x.scale(-1, 1); x.drawImage(s, 0, 0); KC.prop.pillar2f = c; }
      CRH.g = null; hallGrid(CRH); KC.m0 = CRH.m.slice(); })
    .catch(e => { KC.art = null; throw e; });
}
window.crabLoad = crabLoad;

/* ---------- HIS PICTURE for one pose at one facing (3 Dec): a frame of the 8-direction art, his rot growths stamped on his shell ----------
   The fight still names its poses as it always did (C_POSE's keys: kPose and blight.js use them); C_ART says which drawn pose each one is.
   '~' = the same frame breathing (his shell a pixel higher), '^' = lifted a pixel (the other step of a walk or a charge).
   His shell carries C_ROT growths (make_bosses.py placed them on the dome of every frame, hidden where a claw covers them): one cracks off
   each time you hit his rot, so the 9 pips are 9 growths you can see go. His claws are crusted until the curse breaks (stage 0: the clean art).
   Pictures are put together the first time they are asked for (a fraction of a millisecond) and kept; a phase's leftovers are freed. */
const C_POSE = {idle0: {}, idle1: {}, walk0: {}, walk1: {}, upL: {}, upR: {}, slamL: {}, slamR: {}, swL0: {}, swL1: {}, swL2: {}, swL3: {}, swR0: {}, swR1: {}, swR2: {}, swR3: {},
  spread: {}, roar: {}, chg0: {}, chg1: {}, stun: {}, calm: {}, calm1: {}, blRise: {}, blPin: {}};
const C_ART = {idle0: 'idle', idle1: 'idle~', walk0: 'walk', walk1: 'idle^', upL: 'raiseL', upR: 'raiseR', slamL: 'slamL', slamR: 'slamR',
  swL0: 'raiseL', swL1: 'raiseL', swL2: 'slamL', swL3: 'slamL', swR0: 'raiseR', swR1: 'raiseR', swR2: 'slamR', swR3: 'slamR',   // (the sweep: claw cocked, then down and across; the swipe itself is the trail)
 
  spread: 'pin', roar: 'roar', chg0: 'pin', chg1: 'pin^', stun: 'stun', calm: 'idleC', calm1: 'idleN', blRise: 'roarN', blPin: 'pinN'};
const C_CLEAN = {idle: 'idleC', walk: 'idleC', roar: 'roarC', pin: 'pinC', raiseL: 'roarC', raiseR: 'roarC', slamL: 'pinC', slamR: 'pinC', stun: 'idleC'};   // (the curse broken: the clean art)
const C_FIGHT = Object.keys(C_POSE).filter(k => !/^calm|^bl/.test(k));
function crabRotN(stage) { return KC.on && stage === KC.stage ? Math.max(0, Math.min(CR.pips, KC.rot)) : stage * 3; }
function crabBake(name, stage, ai, n) {
  const P = BOSSES.P.king, D = BOSSES.J && BOSSES.J.king, d = bossDir(ai); let k = C_ART[name] || 'idle'; const mod = /[~^]$/.test(k) ? k.slice(-1) : ''; k = k.replace(/[~^]$/, '');
  if (!stage && C_CLEAN[k]) k = C_CLEAN[k];
  if (!P || !P[k]) return {c: mk(1, 1), ax: 0, ay: 0};
  const F = P[k][d], W = F.c.width, H = F.c.height, c = mk(W, H + 1), x = c.getContext('2d'), up = mod ? 1 : 0, cut = mod === '~' ? Math.round(H * .62) : H;
  x.imageSmoothingEnabled = false;
  if (mod === '~') { x.drawImage(F.c, 0, 0, W, cut + 1, 0, 0, W, cut + 1); x.drawImage(F.c, 0, cut, W, H - cut, 0, cut + 1, W, H - cut); }   // breath: the shell a pixel up, the legs where they stand
  else x.drawImage(F.c, 0, 0, W, H, 0, 1 - up, W, H);
  const R = D && D.rot && D.rot[k] && D.rot[k][d], S = P._rot, O = P._rotO, ry = r => r[1] + (mod === '~' ? (r[1] < cut ? 0 : 1) : 1 - up);
  if (R && S && n > 0) for (const L of O ? [O, S] : [S]) for (let i = 0; i < Math.min(n, R.length); i++) { const r = R[i]; if (r) x.drawImage(L[r[2]], r[0], ry(r)); }   // every growth's navy silhouette, then the growths: a cluster has one outline
  return {c, ax: F.ax, ay: F.ay + 1, k, d};
}
function crabFrame(name, stage, ai) { const n = stage ? crabRotN(stage) : 0, key = name + '|' + stage + '|' + ai + '|' + n; let f = KC.bake.get(key); if (!f) { f = crabBake(name, stage, ai, n); KC.bake.set(key, f); } return f; }
function bossAt(who, base, x, y, ai, what) {   // a point of a boss's drawn picture, in the world: 'eyes' (a list), 'gem', 'crown' (bosses.json at: x, y in the base pose's frame)
  const A = BOSSES.J && BOSSES.J.at && BOSSES.J.at[who], d = bossDir(ai), a = A && A[d], P = BOSSES.P[who], F = P && P[base] && P[base][d];
  if (!a || !a[what] || !F) return what === 'eyes' ? [] : [x, y - 40];
  const p = q => [x - F.ax + q[0], y - F.ay + q[1]]; return what === 'eyes' ? a.eyes.map(p) : p(a[what]); }
const kAt = (K, what) => bossAt('king', 'idleC', K.x, K.y, kPic(K), what);
window.bossAt = bossAt;
window.kAt = kAt;
// a whole stage, queued: the poses he is most likely to need first. crabBakeTick does a few each frame, inside a time budget
const C_FIRST = ['idle0', 'idle1', 'walk0', 'walk1', 'roar'];   // what the way in needs: baked in the black of the fade (the game gives a fade 4 seconds); the rest while he climbs out and roars
function crabQueue(stage, names) {   /* (3 Dec: a picture takes a fraction of a millisecond now, so only the walk and idle are put together ahead; the rest the first time they are drawn) */ if (!BOSSES.P.king) return; KC.q = KC.q.filter(q => q[1] === stage); for (const name of names || C_FIRST) for (let ai = 0; ai < CNA; ai++) if (!KC.bake.has(name + '|' + stage + '|' + ai + '|' + (stage ? crabRotN(stage) : 0))) KC.q.push([name, stage, ai]); }
function crabNeed(names, ai, n) { for (let d = n; d >= 0; d--) for (const sg of d ? [1, -1] : [1]) for (const name of names) { const a = ((ai + d * sg) % CNA + CNA) % CNA, k = name + '|' + KC.stage + '|' + a; if (KC.bake.has(k)) continue; const i = KC.q.findIndex(q => q[0] === name && q[1] === KC.stage && q[2] === a); if (i >= 0) KC.q.splice(i, 1); KC.q.unshift([name, KC.stage, a]); } }   // these, at about this angle, before anything else
function crabBakeTick(ms) { const t0 = performance.now(); while (KC.q.length && performance.now() - t0 < ms) { const q = KC.q.shift(); crabFrame(q[0], q[1], q[2]); } return !KC.q.length; }
function crabBakeAll(stage, names) { crabQueue(stage, names); return new Promise(res => { const go = () => { if (crabBakeTick(10)) res(); else setTimeout(go, 0); }; go(); }); }
function crabFree(keep) { for (const [k, f] of KC.bake) if (keep == null || +k.split('|')[1] !== keep) { f.c.width = f.c.height = 0; KC.bake.delete(k); } }
setInterval(() => { if (!KC.on || KC.bake.size < 60) return; for (const [k, f] of KC.bake) { const q = k.split('|'); if (+q[1] === KC.stage && +q[3] !== crabRotN(KC.stage)) { f.c.width = f.c.height = 0; KC.bake.delete(k); } } }, 3000);   // (growths already knocked off: their pictures go)

/* ---------- small pictures drawn here once (chunky pixels: debris, dust, drops, the orb, the cracks, the stars) ---------- */
const C_K = '#01032e';
const CSP = {
  rot: [pxIcon(['.KK.', 'KrRK', 'KRgK', '.KK.'], {K: C_K, r: '#1e161c', R: '#382a2c', g: '#809c34'}), pxIcon(['KKK', 'KrK', 'KKK'], {K: C_K, r: '#382a2c'}), pxIcon(['.KKK.', 'KrrRK', 'KrgRK', 'KRRRK', '.KKK.'], {K: C_K, r: '#1e161c', R: '#382a2c', g: '#c8e460'})],
  stone: [pxIcon(['.KK.', 'KsSK', 'KssK', '.KK.'], {K: C_K, s: '#4a4862', S: '#a09eba'}), pxIcon(['KK', 'KK'], {K: '#62607e'}), pxIcon(['KKK', 'KSK', 'KKK'], {K: C_K, S: '#7c7a98'})],
  crys: [pxIcon(['.K.', 'KcK', 'KCK', 'KcK', '.K.'], {K: C_K, c: '#aa4cff', C: '#eabcff'}), pxIcon(['KK', 'KK'], {K: '#eabcff'}), pxIcon(['.KK.', 'KCcK', 'KccK', '.KK.'], {K: C_K, c: '#7a2fc0', C: '#d88cff'})],
  dust: [pxIcon(['.dd.', 'dDDd', 'dDDd', '.dd.'], {d: '#6a6884', D: '#a3a2bc'}), pxIcon(['.d.', 'dDd', '.d.'], {d: '#6a6884', D: '#8c8aa6'}), pxIcon(['d'], {d: '#6a6884'})],
  drop: [pxIcon(['.W.', 'WwW', '.W.'], {W: '#e8fbff', w: '#7fd0d8'}), pxIcon(['WW', 'ww'], {W: '#e8fbff', w: '#3f9aa8'}), pxIcon(['W'], {W: '#bfeef4'})],
  spark: [pxIcon(['.W.', 'WWW', '.W.'], {W: '#f6e0ff'}), pxIcon(['W'], {W: '#eabcff'}), pxIcon(['W'], {W: '#ffffff'})],
  orb: [pxIcon(['..KKK..', '.KbbbK.', 'KbBWBbK', 'KbBBBbK', 'KbbBbbK', '.KbbbK.', '..KKK..'], {K: C_K, b: '#7a4cd8', B: '#b9f2ff', W: '#ffffff'}), pxIcon(['..KKK..', '.KbBbK.', 'KbBBBbK', 'KBBWBBK', 'KbBBBbK', '.KbBbK.', '..KKK..'], {K: C_K, b: '#8f5cf0', B: '#d8fbff', W: '#ffffff'})],
  rock: pxIcon(['..KKKK...', '.KsSSsKK.', 'KsSSsssKK', 'KssscsskK', 'KsssssskK', '.KssskkK.', '..KKKKK..'], {K: C_K, s: '#34324a', S: '#62607e', k: '#1c1a2c', c: '#aa4cff'}),
  crack: pxIcon(['......K.......', '...K..K...K...', '....KKKK.K....', '.KK..KKKK.....', '...KKKKKKKK.K.', '.....KKKK..K..', '...KK..K......', '..K....K......'], {K: '#0a0612'}),
  star: pxIcon(['.Y.', 'YWY', '.Y.'], {Y: '#ffd25e', W: '#ffffff'}),
  pipOn: pxIcon(['.KKKK.', 'KrrRRK', 'KrgRRK', 'KrrRgK', 'KrRRRK', '.KKKK.'], {K: C_K, r: '#241a1e', R: '#4a3836', g: '#a8c848'}), pipOff: pxIcon(['.KKKK.', 'K....K', 'K....K', 'K....K', 'K....K', '.KKKK.'], {K: C_K}),
};
const C_BLANK = mk(1, 1);
/* (24 Dec 2026) in the 3D arena every bit is a real one (p3d.js); only what starts on the King himself stays a dot, for he is a picture over that world */
const C_BIT = {rot: [[30, 22, 28], [56, 42, 46], [128, 156, 52]], stone: [[52, 50, 74], [74, 72, 98], [160, 158, 186]], crys: [[122, 47, 192], [170, 76, 255], [234, 188, 255]], dust: [[106, 104, 132], [140, 138, 166], [163, 162, 188]], drop: [[127, 208, 216], [191, 238, 244], [232, 251, 255]], spark: [[234, 188, 255], [246, 224, 255], [255, 255, 255]]};
function cBit3(k, x, y, z, vx, vy, vz, l, g) { const K = KC.K, C = C_BIT[k]; if (!C3 || !C || K && Math.abs(x - K.x) < 52 && y > K.y - 40 && y < K.y + 14 && z > 9 || !(window.P3 && P3.on())) return false; const u = Math.random(), hot = k === 'crys' || k === 'spark';
  return P3.part(x, y, Math.max(1, z), {vx, vy: vz, vz: vy, g: k === 'dust' ? g * .5 : g, l: l * 1.25, s: k === 'spark' || k === 'drop' ? 1 : u < .3 ? 3 : u < .7 ? 2 : 1, c: C[Math.random() * 3 | 0], em: hot ? 1 : 0, b: k === 'drop' ? 0 : 1, soft: k === 'dust' ? 1 : 0, grow: k === 'dust' ? 5 : 0, drag: k === 'dust' ? 2 : 0}); }
function cFx(k, x, y, z, vx, vy, vz, l, g) { if (cBit3(k, x, y, z, vx, vy, vz, l, g == null ? 260 : g)) return; if (KC.fx.length < 140) KC.fx.push({k, i: (Math.random() * 3) | 0, x, y, z, vx, vy, vz, t: 0, l, g: g == null ? 260 : g}); }
function cBurst(k, x, y, z, n, sp, up) { for (let i = 0; i < n; i++) { const a = Math.random() * cTAU, v = sp * (.35 + Math.random() * .65); cFx(k, x, y, z, Math.cos(a) * v, Math.sin(a) * v * cQ(.6), up * (.4 + Math.random() * .6), .5 + Math.random() * .5); } }
function cFxDraw(dt) { if (C3) C3.pen(); for (let i = KC.fx.length - 1; i >= 0; i--) { const p = KC.fx[i]; p.t += dt; if (p.t >= p.l) { KC.fx[i] = KC.fx[KC.fx.length - 1]; KC.fx.pop(); continue; }
    p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.vz -= p.g * dt; if (p.z < 0) { p.z = 0; p.vz = -p.vz * .35; p.vx *= .5; p.vy *= .5; }
    const S0 = CSP[p.k], im = p.k === 'dust' || p.k === 'spark' ? S0[Math.min(2, (p.t / p.l * 3) | 0)] : S0[p.i]; if (C3) { C3.speck(im, p.x, p.y, p.z); continue; } lx.drawImage(im, X(p.x) - (im.width >> 1), Y(p.y) - Math.round(p.z) - (im.height >> 1)); } }

/* ---------- sounds: the game's own synth, heavy ---------- */
SFX.crab_step = () => { tone(62, .09, {type: 'triangle', vol: .09, to: 40}); hiss(.05, {vol: .03, lp: 420}); };
SFX.crab_roar = () => { tone(92, 1.3, {type: 'sawtooth', vol: .12, to: 48, vib: [11, 9]}); tone(138, 1.1, {type: 'square', vol: .05, to: 61, vib: [13, 12]}); hiss(1.2, {vol: .09, bp: 620, att: .08}); tone(46, 1.4, {type: 'triangle', vol: .16, to: 34}); };
SFX.crab_raise = () => { tone(110, .5, {type: 'sawtooth', vol: .05, to: 260}); hiss(.4, {vol: .03, bp: 900, att: .2}); };
SFX.crab_slam = () => { tone(96, .5, {type: 'triangle', vol: .3, to: 30}); tone(52, .7, {type: 'sine', vol: .28, to: 26}); hiss(.35, {vol: .2, lp: 900}); hiss(.12, {vol: .12, hp: 2600, at: .02}); };
SFX.crab_crack = () => { hiss(.09, {vol: .16, bp: 2400}); tone(700, .08, {type: 'square', vol: .07, to: 240}); tone(1500, .05, {type: 'square', vol: .04, to: 900, at: .03}); tone(150, .14, {type: 'triangle', vol: .12, to: 70}); };
SFX.crab_whiff = () => { hiss(.1, {vol: .05, bp: 1500, att: .03}); };
SFX.crab_sweep = () => { hiss(.34, {vol: .16, bp: 700, att: .1}); tone(210, .3, {type: 'sawtooth', vol: .05, to: 70}); };
SFX.crab_clang = () => { tone(1320, .5, {type: 'triangle', vol: .09}); tone(1985, .35, {type: 'sine', vol: .06}); tone(180, .16, {type: 'triangle', vol: .14, to: 80}); hiss(.08, {vol: .1, hp: 3000}); };
SFX.crab_orb = () => { tone(300, .16, {type: 'sine', vol: .08, to: 620}); tone(150, .12, {type: 'triangle', vol: .06, to: 90}); };
SFX.crab_pop = () => { tone(760, .06, {type: 'sine', vol: .06, to: 300}); hiss(.05, {vol: .04, hp: 3000}); };
SFX.crab_rumble = () => { tone(48, .9, {type: 'sawtooth', vol: .1, to: 66, vib: [17, 6]}); hiss(.9, {vol: .06, lp: 300, att: .3}); };
SFX.crab_stun = () => { tone(1100, .7, {type: 'triangle', vol: .08, to: 500, vib: [9, 60]}); tone(70, .5, {type: 'triangle', vol: .22, to: 30}); hiss(.5, {vol: .16, lp: 1400}); hiss(.5, {vol: .09, hp: 4200, at: .03}); };
SFX.crab_break = () => { hiss(.7, {vol: .2, hp: 1800}); hiss(.5, {vol: .16, lp: 700}); [880, 1175, 1568, 2093].forEach((f, i) => tone(f, .3, {type: 'triangle', vol: .06, at: i * .04})); tone(60, .8, {type: 'triangle', vol: .24, to: 28}); };
SFX.crab_rock = () => { tone(140, .2, {type: 'triangle', vol: .16, to: 50}); hiss(.16, {vol: .1, lp: 1100}); };
SFX.crab_free = () => { [262, 330, 392, 523, 659, 784].forEach((f, i) => tone(f, 2.4 - i * .2, {type: 'triangle', vol: .06, at: i * .22})); tone(1568, 2, {type: 'sine', vol: .04, at: 1.3}); hiss(2.5, {vol: .04, hp: 5200, att: 1.2}); };
SFX.crab_jewel = () => { [1568, 2093, 2637].forEach((f, i) => tone(f, .5, {type: 'sine', vol: .07, at: i * .08})); };
SFX.crab_sink = () => { hiss(2.4, {vol: .08, lp: 800, att: .5}); for (let i = 0; i < 9; i++) tone(180 + Math.random() * 240, .08, {type: 'sine', vol: .04, to: 520, at: .2 + i * .22}); };
/* his voice (the way in): a low detuned drone that throbs, growl bursts under it; one each ~1.1 s while a line of his is on the screen */
SFX.crab_voice = () => { tone(55, 1.4, {type: 'sawtooth', vol: .075, vib: [5, 1.5]}); tone(56.9, 1.4, {type: 'sawtooth', vol: .065, vib: [4, 1.2]}); tone(41.2, 1.4, {type: 'triangle', vol: .13});
  tone(80, 1.2, {type: 'square', vol: .022, vib: [7, 3]}); for (let i = 0; i < 3; i++) hiss(.16 + Math.random() * .22, {vol: .055, bp: 170 + Math.random() * 260, at: Math.random() * .95, att: .05}); };
SFX.crab_growl = () => { tone(72, .95, {type: 'sawtooth', vol: .11, to: 38, vib: [23, 14]}); tone(108, .8, {type: 'square', vol: .03, to: 52, vib: [31, 18]}); hiss(.9, {vol: .09, bp: 260, att: .14}); tone(36, 1.1, {type: 'sine', vol: .16, to: 30}); };
SFX.crab_quake = () => { tone(40, 1.1, {type: 'sawtooth', vol: .07, to: 58, vib: [9, 5]}); tone(30, 1.2, {type: 'sine', vol: .16, to: 26}); hiss(1.1, {vol: .07, lp: 260, att: .35}); };
SFX.crab_burst = () => { tone(64, 1, {type: 'triangle', vol: .32, to: 24}); tone(38, 1.3, {type: 'sine', vol: .3, to: 22}); hiss(.8, {vol: .24, lp: 900}); hiss(.3, {vol: .12, hp: 2600, at: .04}); [520, 690, 930].forEach((f, i) => tone(f, .25, {type: 'triangle', vol: .04, at: .05 + i * .05})); };
SFX.crab_tick = () => { tone(520, .05, {type: 'square', vol: .035, to: 400}); };
TUNES.crab = {bpm: 132, step: .5, vol: .46, leadType: 'square',
  lead: SEQ('E4 - E4 G4 - E4 - B3  E4 - E4 A4 - G4 F#4 -  E4 - E4 G4 - E4 - B3  D4 - D#4 - E4 - - -  E5 - - D5 - B4 - G4  A4 - - B4 - A4 G4 -  F#4 - - G4 - F#4 E4 -  D#4 - - - B3 - - -'),
  bass: SEQ('E2 E2 - E2 E2 - E2 -  E2 E2 - E2 C2 - D2 -  E2 E2 - E2 E2 - E2 -  B1 B1 - B1 B1 - D#2 -  C2 C2 - C2 C2 - C2 -  A1 A1 - A1 A1 - B1 -  F#2 F#2 - F#2 F#2 - F#2 -  B1 B1 - B1 B1 B1 D#2 -'),
  drum: SEQ('k - h - s - h k  k - h - s - h h')};
TUNES.crab3 = Object.assign({}, TUNES.crab, {bpm: 152, drum: SEQ('k h h k s h k h  k h k h s h s s')});

/* ---------- THE KING: where a point of him is on the ground and on the screen ---------- */
const kAi = K => ((Math.round((K.a - (K.y0 || 0)) / cTAU * CNA) % CNA) + CNA) % CNA, kQa = K => kAi(K) / CNA * cTAU + (K.y0 || 0);   // (y0: his 8 ways are counted from where the 3D camera stood when he last chose one)
const kPic = K => C3 ? C3.pic(K) : kAi(K);                   // which of his 8 pictures shows that way, seen from the camera
function kPt(K, mx, my, z) { const a = kQa(K), c = Math.cos(a), s = Math.sin(a); return [K.x + mx * c - my * s, K.y + (mx * s + my * c) * CSQ - (z || 0)]; }   // (z lifts it up the screen)
function kModel(K, wx, wy) { const a = kQa(K), c = Math.cos(a), s = Math.sin(a), dx = wx - K.x, dy = (wy - K.y) / CSQ; return [dx * c + dy * s, -dx * s + dy * c]; }   // a spot on the ground, in his own frame (x across, y ahead)
const kFace = (K, wx, wy) => Math.atan2(-(wx - K.x), (wy - K.y) / CSQ);                 // the angle that points his face at a spot
const kDist = (K, wx, wy) => Math.hypot(wx - K.x, (wy - K.y) / CSQ);
const C_CLAW = [27, 53];                                     // where a slammed claw lands, in his frame (his left; the right is its mirror)
function kTurn(K, want, rate, dt) { K.a += clamp(cAngd(want, K.a), -rate * dt, rate * dt); }
function kInside(x, y, pad) { const p = pad || 0; return ((x - C_MID[0]) / (C_RX - p)) ** 2 + ((y - C_MID[1]) / (C_RY - p)) ** 2 <= 1; }
function kMove(K, vx, vy, dt) { let nx = K.x + vx * dt, ny = K.y + vy * dt; if (!kInside(nx, ny)) { const a = Math.atan2((ny - C_MID[1]) / C_RY, (nx - C_MID[0]) / C_RX); nx = C_MID[0] + Math.cos(a) * C_RX; ny = C_MID[1] + Math.sin(a) * C_RY; }
  for (const p of KC.pil) if (p.up) { const dx = nx - p.x, dy = (ny - p.y) / cQ(.6), d = Math.hypot(dx, dy); if (d < 40 && d > .01) { nx = p.x + dx / d * 40; ny = p.y + dy / d * 40 * cQ(.6); } }   // he walks round the pillars
  const mv = Math.hypot(nx - K.x, ny - K.y); K.x = nx; K.y = ny; K.walked = (K.walked || 0) + mv; if (K.walked > 15) { K.walked = 0; K.leg = !K.leg; sfx('crab_step'); if (K.st === 'charge') cBurst('dust', K.x, K.y + 6, 1, 3, 30, 40); } return mv; }
function kSet(K, st) { K.st = st; K.t = 0; K.sub = 0; }
const cPhase = () => 4 - KC.stage;                            // 1, 2, 3

/* ---------- the pillars: solid to your feet (cut out of the floor's walk mask while they stand) ---------- */
function pilSolid(p, on) { const H = CRH; for (let dy = -5; dy <= 4; dy++) for (let dx = -14; dx <= 14; dx++) { if ((dx / 14) ** 2 + (dy / 5) ** 2 > 1) continue; const xx = Math.round(p.x + dx), yy = Math.round(p.y + dy), i = yy * H.w + xx; H.m[i] = on ? 0 : KC.m0[i]; }
  for (let gy = Math.floor((p.y - 8) / 4); gy <= Math.floor((p.y + 8) / 4); gy++) for (let gx = Math.floor((p.x - 18) / 4); gx <= Math.floor((p.x + 18) / 4); gx++) H.g[gy * H.gw + gx] = H.m[Math.min(H.h - 1, gy * 4 + 2) * H.w + Math.min(H.w - 1, gx * 4 + 2)]; }
function pilBreak(p) { p.up = false; p.back = CR.regrow; pilSolid(p, false); cBurst('crys', p.x, p.y - 4, 22, 26, 95, 150); cBurst('stone', p.x, p.y, 4, 8, 60, 80); cBurst('spark', p.x, p.y - 4, 30, 8, 50, 60); sfx('crab_clang'); sfx('crab_break'); }
function pilBlocks(x0, y0, x1, y1, r) { for (const p of KC.pil) { if (!p.up) continue; const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, k = clamp(((p.x - x0) * dx + (p.y - 3 - y0) * dy) / L, 0, 1); if (Math.hypot(x0 + dx * k - p.x, (y0 + dy * k - (p.y - 3)) * cQ(1.6)) < r) return p; } return null; }

/* ---------- starting, resetting ---------- */
function crabReset(intro) {
  c3set(); const m = WL.me; KC.hp = CR.hearts; KC.inv = 0; KC.rot = CR.pips; KC.stage = 3; KC.fx.length = 0; KC.orbs.length = 0; KC.rocks.length = 0; KC.cracks.length = 0; KC.shake = 0; KC.stop = 0; KC.slow = 1; KC.flash = 0; KC.red = 0; KC.swing = null; KC.jewel = null; KC.rockT = 3; KC.last = []; KC.t = 0;
  for (const p of KC.pil) if (!p.up) { p.up = true; }
  KC.pil = C_PIL.map(([x, y, k], i) => ({x, y, img: KC.prop[i === 3 ? 'pillar2f' : k], up: true, back: 0, a: 1, grow: 1})); CRH.m.set(KC.m0); for (const p of KC.pil) pilSolid(p, true);
  KC.K = {x: C_MID[0], y: C_MID[1] - 6, a: 0, st: 'rise', t: 0, sub: 0, sink: 150, gap: 1.2, side: 1, spot: null, hot: null, leg: false, n: 0};
  KC.K.a = kFace(KC.K, CRH.spawn[0], CRH.spawn[1]); KC.intro = intro ? Object.assign(crabCracks(KC.K), {seen: cSeen()}) : null;
  if (!intro) { KC.K.x = C_MID[0]; KC.K.y = C_MID[1] - 30; KC.K.sink = 0; kSet(KC.K, 'chase'); KC.K.gap = 1.6; KC.ph = 'fight'; KC.lock = false; }
  else { KC.ph = 'intro'; KC.lock = true; }
  if (m) { m.x = CRH.spawn[0]; m.y = CRH.spawn[1]; m.dir = 'back'; m.path = []; m.todo = null; m.walk = false; m.act = null; m.nudge = null; }
  KC.cam = null; music(intro ? null : 'crab'); crabQueue(3);   /* (the way in is quiet: the fight's tune starts with the fight) */
}
function crabFight(o) {
  const m = WL.me; if (!m || KC.on || KC.going || scene !== scenes.town) return false; KC.going = true; KC.cb = o || {}; KC.from = {loc: m.loc, x: m.x, y: m.y, dir: m.dir};
  const xf = $('#xfade'); xf.classList.add('on'); m.path = []; m.todo = null; m.walk = false; WL.sel = null; wlMenu();
  ldWait(crabLoad().then(() => crabBakeAll(3, C_FIRST)), {full: true, max: 40000, live: () => scene === scenes.town && WL.me === m}).then(() => { KC.going = false; if (!WL.me || scene !== scenes.town) { xf.classList.remove('on'); return; }
    if (KC.from.loc < 0) CRH.back = [KC.from.x, KC.from.y]; WL.fading = false; KC.on = true; wlDoor(CRAB); },
    e => { KC.going = false; xf.classList.remove('on'); if (e.left) return; console.warn('crab', e); wlSay('The Cay is not loading. Try again.', 'bad'); });
  return true;
}
window.crabFight = crabFight;
CRH.enter = () => { $('#hallLine').textContent = ''; crabReset(true); hallBars(true); if (KC.lab) { const k = KC.lab; KC.lab = null; setTimeout(() => crabLab(k), 60); } };
function crabOut() {   // leaving, however it happens: nothing of the fight is left on the screen or in memory
  if (!KC.on) return; if (KC.ph === 'intro') sayOff(); KC.on = false; KC.ph = ''; KC.lock = false; KC.intro = null; KC.q.length = 0; crabFree(); hallBars(false); const b = $('#crabBtn'); if (b) b.classList.remove('on');
  if (MUS.want === 'crab' || MUS.want === 'crab3' || !MUS.want) music(SCENE_TUNE[scene === scenes.town ? 'town' : 'home'] || 'menu');   /* (the win goes quiet: the town's tune comes back as you leave) */ if (KC.m0) CRH.m.set(KC.m0);
}
{ const fr = scenes.town.frame; scenes.town.frame = function (dt, t) { const m = WL.me; if (KC.on && KC.ph && (!m || (m.loc !== CRAB && !WL.fading))) crabOut(); return fr.call(this, dt, t); }; }
setInterval(() => { if (KC.on && KC.ph && scene !== scenes.town) crabOut(); }, 400);
{ const jv = joyVec; joyVec = function () { const m = WL.me; return KC.on && m && m.loc === CRAB && scene === scenes.town && (KC.lock || KC.hp <= 0) ? null : jv(); }; }
{ const q = quiet; quiet = function (now) { return KC.on && WL.me && WL.me.loc === CRAB ? false : q(now); }; }

/* ---------- getting hurt, knocked out ---------- */
function crabHurt(fx, fy, big) {
  const m = WL.me; if (KC.inv > 0 || KC.hp <= 0 || KC.ph !== 'fight' || !m) return;
  if (!(typeof schnUsed === 'function' && schnUsed())) KC.hp--;
  KC.inv = CR.inv; KC.red = .3; KC.shake = Math.max(KC.shake, .3); KC.stop = .05; sfx('mhurt'); if (window.ANIM) ANIM.play(m, 'hurt'); m.act = null; m.path = []; m.todo = null; m.walk = false; KC.swing = null;
  let dx = m.x - fx, dy = m.y - fy, L = Math.hypot(dx, dy); if (L < .5) { dx = 0; dy = 1; L = 1; } const v = big ? 300 : 190; m.nudge = {t: 0, vx: dx / L * v, vy: dy / L * v};
  if (KC.hp <= 0) { KC.ph = 'lost'; KC.t = 0; m.nudge = null; m.ko = {t: 0, vx: dx / L * 110, vy: dy / L * 110}; sfx('mfall'); }
}
function crabLost(dt) {   // out cold: fade, and you come to at the edge of the arena with your hearts full; the fight starts again
  const m = WL.me, xf = $('#xfade'); KC.t += dt; if (m.ko && m.ko.t > 1.2) m.ko.t = 1.2;
  if (KC.t > .9 && !KC.sub) { KC.sub = 1; xf.classList.add('on'); }
  if (KC.t > 1.3 && KC.sub === 1) { KC.sub = 2; crabFree(3); crabBakeAll(3, C_FIRST).then(() => { if (!KC.on) return; m.ko = null; crabReset(false); KC.sub = 0; xf.classList.remove('on'); try { if (KC.cb.onLose) KC.cb.onLose(); } catch (e) { console.error(e); } }); }
}

/* ---------- your attack: the game's own punch (a short lunge), aimed at the rot if any is in reach ---------- */
function crabVuln() { const K = KC.K; if (!K || KC.ph !== 'fight') return null; if (K.st === 'slam' && K.sub === 2) return {x: K.spot[0], y: K.spot[1], rx: 31, ry: cE(31, 22), claw: true}; if (K.st === 'stun') return {x: K.x, y: K.y + cE(0, 4), rx: 62, ry: cE(62, 38)}; return null; }
function crabHit() {
  const m = WL.me, now = performance.now(); if (!m || !KC.on || KC.ph !== 'fight' || KC.lock || m.ko || m.act || now < KC.hitAt || document.querySelector('.modal.on')) return;
  KC.hitAt = now + 430; const v = crabVuln(); let dx, dy;
  if (v && ((m.x - v.x) / (v.rx + 14)) ** 2 + ((m.y - v.y) / (v.ry + 12)) ** 2 < 1) { dx = v.x - m.x; dy = v.y - m.y; }
  else { const d = {front: [0, 1], back: [0, -1], left: [-1, 0], right: [1, 0]}[m.dir] || [0, 1]; dx = d[0]; dy = d[1]; }
  const L = Math.hypot(dx, dy) || 1; m.path = []; m.todo = null; m.walk = false; m.dir = dirFrom(dx, dy); m.act = {k: 'punch', t: 0, tg: null, dx: dx / L, dy: dy / L}; KC.swing = {a: m.act};
}
function crabSwing() {   // the moment the punch lands (wlStep runs the lunge itself)
  const m = WL.me, S0 = KC.swing; if (!S0) return; if (m.act !== S0.a) { KC.swing = null; return; } if (S0.a.t < .14) return; KC.swing = null;
  const v = crabVuln(), K = KC.K; if (!v || ((m.x - v.x) / v.rx) ** 2 + ((m.y - v.y) / v.ry) ** 2 >= 1 || KC.rot <= 0) { sfx('crab_whiff'); return; }
  KC.rot--; KC.stop = .075; KC.shake = Math.max(KC.shake, .16); K.flinch = .22; sfx('crab_crack'); sfx('punch');
  const hx = v.claw ? v.x : lerp(m.x, K.x, .55), hy = v.claw ? v.y : lerp(m.y, K.y, .55); WL.fx.push({k: 'pow', x: hx, y: hy - cE(0, 14), t: 0, loc: CRAB}); cBurst('rot', hx, hy, 10, 9, 70, 120); cBurst('spark', hx, hy, 12, 4, 50, 60);
  if (KC.rot % 3 === 0) crabBreak();
}
function crabBreak() {   // a third of the rot cracks off: he roars, and is faster after
  const K = KC.K; if (KC.rot <= 0) { crabWin(); return; }
  KC.stage = Math.ceil(KC.rot / 3); crabQueue(KC.stage); kSet(K, 'break'); K.spot = null; KC.orbs.length = 0; KC.rocks.length = 0; KC.flash = .16; KC.shake = .6; KC.stop = .1; sfx('crab_break'); setTimeout(() => sfx('crab_roar'), 180);
  for (let i = 0; i < 46; i++) { const p = kPt(K, cRnd(-34, 34), cRnd(-22, 34), cRnd(14, 30)), a = Math.random() * cTAU; cFx(i % 4 ? 'rot' : 'stone', p[0], K.y + cRnd(-6, 12), K.y - p[1] + 20, Math.cos(a) * cRnd(30, 110), Math.sin(a) * cRnd(15, 60), cRnd(60, 190), cRnd(.7, 1.3)); }
  if (KC.stage === 1) music('crab3');
}

/* ---------- THE WIN: the last rot shatters, the curse lifts, the jewel drops, he sinks back into the sea ---------- */
function crabWin() {
  const K = KC.K, m = WL.me; KC.ph = 'win'; KC.t = 0; KC.stage = 0; KC.q.length = 0; KC.orbs.length = 0; KC.rocks.length = 0; KC.slow = .22; KC.flash = .3; KC.shake = .7; KC.stop = .12; KC.lock = true; KC.inv = 99; kSet(K, 'won'); K.spot = null; hallBars(true);
  m.path = []; m.todo = null; m.walk = false; sfx('crab_break'); music(null);
  for (let i = 0; i < 60; i++) { const p = kPt(K, cRnd(-36, 36), cRnd(-24, 40), cRnd(12, 32)), a = Math.random() * cTAU; cFx(i % 3 ? 'rot' : 'spark', p[0], K.y + cRnd(-6, 12), K.y - p[1] + 20, Math.cos(a) * cRnd(40, 150), Math.sin(a) * cRnd(20, 80), cRnd(80, 240), cRnd(.9, 1.6)); }
}
function crabWinTick(dt, m) {
  const K = KC.K, J = KC.J; KC.t += dt; const T = KC.t;
  if (T > .5) KC.slow = Math.min(1, KC.slow + dt * 1.6);
  if (K.sub === 0 && T > .9) { K.sub = 1; sfx('crab_free'); }                                    // purple light pours from the cracks (crabLights)
  if (K.sub === 1 && T > 2.3) { K.sub = 2; }                                                     // his eyes soften
  if (T > 1.2 && T < 4.6) kTurn(K, kFace(K, m.x, m.y), 1.1, dt);
  if (K.sub === 2 && T > 3.5) { K.sub = 3; const g = kAt(K, 'gem'), p = [cE(K.x, g[0]), K.y + 2]; KC.jz = Math.max(4, p[1] - g[1]); let tx = m.x + (K.x >= m.x ? 18 : -18), ty = m.y + 3;   /* beside you, in plain sight (not behind your head) */
    if (!hallOk(CRAB, tx, ty)) { tx = m.x - (tx - m.x); if (!hallOk(CRAB, tx, ty)) { tx = m.x; ty = m.y + 12; } }
    /* (4 Dec QA) never in the water: by the floor's edge both sides AND below you can be off the floor, and a jewel there could not be picked up (softlock) */
    if (!hallOk(CRAB, tx, ty)) { const C = [[0, -12], [12, -6], [-12, -6], [0, -20], [18, 0], [-18, 0], [0, 0]].map(([dx, dy]) => [m.x + dx, m.y + dy]).find(([x, y]) => hallOk(CRAB, x, y)) || [m.x, m.y]; tx = C[0]; ty = C[1]; }
    /* (23 Dec 2026) and never behind a crystal: in the 3D arena one could hide it altogether. The nearest spot you can see and walk to */
    if (C3 && C3.open && !C3.open(tx, ty)) { let bd = 1e9; const x0 = tx, y0 = ty; for (let r = 14; r <= 62; r += 6) for (let i = 0; i < 16; i++) { const x = m.x + Math.cos(i * Math.PI / 8) * r, y = m.y + Math.sin(i * Math.PI / 8) * r, d = Math.hypot(x - x0, y - y0); if (d < bd && hallOk(CRAB, x, y) && hallOk(CRAB, (x + m.x) / 2, (y + m.y) / 2) && C3.open(x, y)) { bd = d; tx = x; ty = y; } } } KC.jewel = {x: p[0], y: p[1], z: KC.jz, fx: p[0], fy: p[1], tx, ty, t: 0, l: .9, down: false}; sfx('crab_jewel'); cBurst('spark', p[0], p[1], J.at.jewel[2], 8, 40, 60); }
  if (K.sub === 3 && T > 5.4) { K.sub = 4; K.fromX = K.x; K.fromY = K.y; }                       // a long look at you, then he backs away to the water
  if (K.sub === 4) { const far = m.x > C_MID[0] ? C_EDGE2 : C_EDGE, d = Math.hypot(far[0] - K.x, far[1] - K.y); if (d > 2) { const v = 30; K.x += (far[0] - K.x) / d * v * dt; K.y += (far[1] - K.y) / d * v * dt; K.walked = (K.walked || 0) + v * dt; if (K.walked > 15) { K.walked = 0; K.leg = !K.leg; sfx('crab_step'); } K.mv = .2; } else { K.sub = 5; K.t = 0; sfx('crab_sink'); } }
  if (K.sub === 5) { K.t += dt; K.sink = Math.min(130, K.t * 26); if (Math.random() < dt * 14) { const a = Math.random() * cTAU; cFx('drop', K.x + Math.cos(a) * 34, K.y + Math.sin(a) * cE(34, 14) + cE(0, 6), 2, Math.cos(a) * 20, Math.sin(a) * 8, cRnd(40, 90), .6); } if (K.sink >= 130) K.sub = 6; }
  const G = KC.jewel; if (G) { G.t += dt; if (!G.down) { const k = Math.min(1, G.t / G.l); G.x = lerp(G.fx, G.tx, k); G.y = lerp(G.fy, G.ty, k); G.z = (1 - k) * KC.jz + Math.sin(k * Math.PI) * 26; if (k >= 1) { G.down = true; G.z = 0; G.t = 0; sfx('crab_jewel'); cBurst('spark', G.x, G.y, 2, 10, 46, 70); KC.shake = .08; } }
    else { if (G.t > .5 && KC.lock) { KC.lock = false; hallBars(false); } if (!G.got && G.t > .5 && Math.hypot(m.x - G.x, (m.y - G.y) * cQ(1.4)) < 10) { G.got = true; crabDone(); } } }
}
function crabDone() {   // you have the jewel: fade out, and the quest takes it from here
  const m = WL.me, xf = $('#xfade'), cb = KC.cb, from = KC.from; KC.lock = true; KC.ph = 'done'; sfx('rare'); cBurst('spark', KC.jewel.x, KC.jewel.y, 6, 16, 60, 90); m.path = []; m.walk = false;
  setTimeout(() => { xf.classList.add('on'); setTimeout(() => { crabOut(); KC.cb = {};
    try { if (cb.onWin) cb.onWin(); } catch (e) { console.error(e); }
    const me = WL.me; if (me && me.loc === CRAB && !WL.fading) { xf.classList.remove('on'); wlDoor(from.loc); setTimeout(() => { if (WL.me && WL.me.loc === from.loc) { WL.me.x = from.x; WL.me.y = from.y; WL.me.dir = from.dir || 'front'; netMove(); } }, 270); }   // nobody moved you: back where you came from
    else setTimeout(() => { if (!WL.fading) xf.classList.remove('on'); }, 320); }, 280); }, 450);
}

/* ---------- HIS ATTACKS ---------- */
function kPick(K, m) {
  const ph = cPhase(), dm = kDist(K, m.x, m.y), far = dm > 105, L = KC.last, w = {slam: far ? 1 : 6, sweep: far ? 0 : 2.6, volley: far ? 4 : 1.6, charge: ph > 1 ? (far ? 5 : 3) : 0};
  if (L.length > 1 && L[0] === L[1]) w[L[0]] = 0; if (L[0] === 'charge') w.charge = 0; if (ph > 1 && !KC.pil.some(p => p.up)) w.charge *= .4;
  if (!L.slice(0, 2).includes('slam') && L.length > 1 && !far) return 'slam';                // a way to hurt him is never far off
  let sum = 0; for (const k in w) sum += w[k]; let r = Math.random() * sum; for (const k in w) { r -= w[k]; if (r <= 0) return k; } return 'slam';
}
function kAttack(K, m, k) {
  KC.last.unshift(k); KC.last.length = Math.min(3, KC.last.length); K.n++; kSet(K, k); const ph = cPhase(), ai = kAi(K);
  if (k === 'slam') { const mp = kModel(K, m.x, m.y); K.side = mp[0] >= 0 ? 1 : -1; K.combo = ph > 1 && Math.random() < (ph === 3 ? .6 : .4) ? 1 : 0; K.spot = kPt(K, K.side * C_CLAW[0], C_CLAW[1]); sfx('crab_raise'); crabNeed(['upL', 'upR', 'slamL', 'slamR'], ai, 3); }
  else if (k === 'sweep') { K.side = Math.random() < .5 ? 1 : -1; K.again = ph === 3 && Math.random() < .5 ? 1 : 0; K.a0 = K.a; sfx('crab_raise'); crabNeed(['swL0', 'swL1', 'swL2', 'swL3', 'swR0', 'swR1', 'swR2', 'swR3'], ai, 5); }
  else if (k === 'volley') { K.waves = ph === 3 ? 2 : 1; sfx('crab_rumble'); crabNeed(['spread', 'roar'], ai, 3); }
  else if (k === 'charge') { sfx('crab_rumble'); crabNeed(['chg0', 'chg1', 'stun'], ai, 3); }
}
function kSlam(K, m, dt) {
  const ph = cPhase(), T = CR.slamT[ph] * (K.combo === 2 ? .7 : 1), off = [K.side * C_CLAW[0], C_CLAW[1]];
  if (K.sub === 0) {   // the claw is up; its shadow follows you, then stops
    if (K.t < T * CR.slamLock) { kTurn(K, kFace(K, m.x, m.y) + K.side * Math.atan2(C_CLAW[0], C_CLAW[1]), 4.5, dt); const s = kPt(K, off[0], off[1]), dx = m.x - s[0], dy = m.y - s[1], d = Math.hypot(dx, dy), v = Math.min(d / dt, 70); if (d > 1) kMove(K, dx / d * v, dy / d * v, dt); }
    K.spot = kPt(K, off[0], off[1]);
    if (K.t >= T) { K.sub = 1; K.t = 0; }
  } else if (K.sub === 1) {   // it lands
    const s = K.spot; sfx('crab_slam'); KC.shake = Math.max(KC.shake, .42); KC.stop = .06; if (window.bossFx) bossFx.hit('big', s[0], s[1]); if (KC.cracks.length > 5) KC.cracks.shift(); KC.cracks.push({x: s[0], y: s[1], t: 0});
    cBurst('dust', s[0], s[1], 2, 12, 80, 60); cBurst('stone', s[0], s[1], 3, 7, 70, 130);
    if (((m.x - s[0]) / 17) ** 2 + ((m.y - s[1]) / cE(17, 11)) ** 2 < 1) crabHurt(s[0], s[1]);
    K.sub = 2; K.t = 0; K.hold = K.combo === 1 ? .32 : CR.stuck[ph];
  } else if (K.sub === 2) {   // stuck in the ground: the rot on it is in reach
    if (K.combo !== 1 && K.t > K.hold - .5 && Math.floor(K.t * 14) !== Math.floor((K.t - dt) * 14)) { K.tug = (K.tug | 0) + 1; if (K.tug % 3 === 0) sfx('crab_tick'); }
    if (K.t >= K.hold) { if (K.st !== 'slam') return; if (K.combo === 1) { K.combo = 2; K.side = -K.side; K.sub = 0; K.t = 0; sfx('crab_raise'); } else { K.sub = 3; K.t = 0; cBurst('stone', K.spot[0], K.spot[1], 3, 5, 50, 100); } }
  } else if (K.t >= .35) { K.spot = null; kSet(K, 'chase'); K.gap = CR.gap[ph]; }
}
const sweepYaw = p => -95 + 170 * p;                         // how far the sweeping arm is swung, start to end
function sweepSeg(K, p) { const sh = KC.J.shoulder, yaw = sweepYaw(p) * K.side * Math.PI / 180, c = Math.cos(yaw), s = Math.sin(yaw), sx = K.side * sh[0], sy = sh[1]; return [kPt(K, sx - 14 * s, sy + 14 * c), kPt(K, sx - 46 * s, sy + 46 * c)]; }   // the arm on the ground: elbow to tip
function kSweep(K, m, dt) {
  const ph = cPhase(), T = CR.sweepT[ph] * (K.again === 2 ? .75 : 1), D = CR.sweepD;
  if (K.sub === 0) { if (K.t < T * .6) { kTurn(K, kFace(K, m.x, m.y), 1.6, dt); K.a0 = K.a; } if (K.t >= T) { K.sub = 1; K.t = 0; K.p = 0; sfx('crab_sweep'); } }
  else if (K.sub === 1) {   // the sweep itself: in small steps, so nothing slips through it
    const p1 = Math.min(1, K.t / D), n = 5;
    for (let i = 1; i <= n && K.sub === 1; i++) { const p = K.p + (p1 - K.p) * i / n; K.a = K.a0 + K.side * .85 * p; const [e, tip] = sweepSeg(K, p);
      const pl = pilBlocks(e[0], e[1], tip[0], tip[1], 9); if (pl) { K.sub = 2; K.t = 0; K.hold = .9; K.pEnd = p; sfx('crab_clang'); KC.shake = .25; KC.stop = .05; cBurst('spark', pl.x, pl.y - 6, 26, 12, 70, 80); cBurst('crys', pl.x, pl.y - 4, 30, 5, 50, 90); break; }   // a crystal pillar stops it dead
      const dx = tip[0] - e[0], dy = tip[1] - e[1], L = dx * dx + dy * dy || 1, k = clamp(((m.x - e[0]) * dx + (m.y - cE(0, 4) - e[1]) * dy) / L, -.25, 1.08); if (Math.hypot(e[0] + dx * k - m.x, (e[1] + dy * k - (m.y - cE(0, 4))) * cQ(1.5)) < 13) crabHurt(K.x, K.y, true);
      if (i % 2 === 0) cFx('dust', tip[0], tip[1], 1, 0, 0, 30, .3); }
    if (K.sub === 1) { K.p = p1; if (p1 >= 1) { K.sub = 2; K.t = 0; K.hold = .5; K.pEnd = 1; } }
  } else if (K.t >= K.hold) { if (K.again === 1) { K.again = 2; K.side = -K.side; K.sub = 0; K.t = 0; K.a0 = K.a; sfx('crab_raise'); } else { kSet(K, 'chase'); K.gap = CR.gap[ph]; } }
}
function kVolley(K, m, dt) {
  const ph = cPhase(); kTurn(K, kFace(K, m.x, m.y), 2, dt);
  if (K.sub === 0 && K.t >= .75) { K.sub = 1; K.t = 0; K.shot = 0; }
  if (K.sub === 1) { if (K.shot < K.waves && K.t >= K.shot * .7) { const n = CR.orbN[ph] + (K.shot ? -1 : 0), o = kPt(K, 0, 36), base = Math.atan2(m.y - o[1], m.x - o[0]), v = CR.orbV[ph]; K.shot++; sfx('crab_orb'); KC.shake = Math.max(KC.shake, .1);
      for (let i = 0; i < n; i++) { const a = base + (i - (n - 1) / 2) * .27; if (KC.orbs.length < 24) KC.orbs.push({x: o[0], y: o[1], vx: Math.cos(a) * v, vy: Math.sin(a) * v * cQ(.8), t: 0, ph: i}); } cBurst('drop', o[0], o[1], 8, 8, 50, 70); }
    if (K.t >= K.waves * .7 + .35) { kSet(K, 'chase'); K.gap = CR.gap[ph]; } }
}
function kCharge(K, m, dt) {
  const ph = cPhase(), T = CR.chargeT[ph];
  if (K.sub === 0) { if (K.t < T * .7) kTurn(K, kFace(K, m.x, m.y), 3, dt); if (K.t >= T) { K.sub = 1; K.t = 0; const a = kQa(K); K.vx = -Math.sin(a); K.vy = Math.cos(a) * CSQ; const L = Math.hypot(K.vx, K.vy); K.vx /= L; K.vy /= L; sfx('crab_roar'); } }
  else if (K.sub === 1) {
    const v = CR.chargeV, nx = K.x + K.vx * v * dt, ny = K.y + K.vy * v * dt; let hitP = null;
    for (const p of KC.pil) if (p.up && (C3 ? Math.hypot(nx - p.x, ny - p.y) < 38 : Math.abs(nx - p.x) < 34 && Math.abs(ny - p.y) < 21)) hitP = p;
    if (hitP) { pilBreak(hitP); KC.shake = .6; KC.stop = .1; if (window.bossFx) bossFx.hit('big', hitP.x, hitP.y - 6, {fire: false}); kSet(K, 'stun'); K.hold = CR.stun[ph]; sfx('crab_stun'); cBurst('dust', K.x, K.y + 6, 2, 12, 70, 60); return; }   // he has knocked himself silly
    if (!kInside(nx, ny, -4)) { kSet(K, 'skid'); KC.shake = .3; sfx('crab_slam'); cBurst('dust', K.x + K.vx * 30, K.y + K.vy * cE(30, 20), 2, 10, 70, 60); cBurst('drop', K.x + K.vx * 44, K.y + K.vy * cE(44, 28), 4, 14, 80, 130); return; }
    K.x = nx; K.y = ny; K.walked = (K.walked || 0) + v * dt; if (K.walked > 15) { K.walked = 0; K.leg = !K.leg; sfx('crab_step'); cBurst('dust', K.x - K.vx * 20, K.y - K.vy * cE(20, 12) + cE(0, 6), 1, 3, 30, 40); }
    const mp = kModel(K, m.x, m.y); if ((mp[0] / 40) ** 2 + ((mp[1] - 14) / 44) ** 2 < 1) crabHurt(K.x, K.y, true);
  }
}
function kRocks(dt, m) {   // the last phase: the volcano throws rocks. A shadow first, always
  if (cPhase() === 3 && KC.ph === 'fight' && KC.K.st !== 'break') { KC.rockT -= dt; if (KC.rockT <= 0 && KC.rocks.length < 4) { KC.rockT = CR.rockGap * cRnd(.7, 1.2); const a = Math.random() * cTAU, r = Math.random() * 34; let x = m.x + Math.cos(a) * r, y = m.y + Math.sin(a) * r * cQ(.7); if (!hallOk(CRAB, x, y)) { x = m.x; y = m.y; } KC.rocks.push({x, y, t: 0}); sfx('mcrack'); } }
  for (let i = KC.rocks.length - 1; i >= 0; i--) { const r = KC.rocks[i]; r.t += dt; if (r.t < CR.rockFall) continue; KC.rocks.splice(i, 1); sfx('crab_rock'); KC.shake = Math.max(KC.shake, .2); if (window.bossFx) bossFx.hit('small', r.x, r.y); cBurst('stone', r.x, r.y, 3, 8, 70, 120); cBurst('dust', r.x, r.y, 2, 6, 50, 40); if (Math.hypot(m.x - r.x, (m.y - cE(0, 3) - r.y) * cQ(1.4)) < 10) crabHurt(r.x, r.y); }
}
function kOrbs(dt, m) { for (let i = KC.orbs.length - 1; i >= 0; i--) { const o = KC.orbs[i]; o.t += dt; o.x += o.vx * dt; o.y += o.vy * dt; let dead = o.t > 8 || !kInside(o.x, o.y, -58);
    if (!dead && pilBlocks(o.x, o.y, o.x, o.y, 12)) dead = true;
    if (!dead && o.t > .15 && Math.hypot(m.x - o.x, (m.y - cE(0, 5) - o.y) * cQ(1.3)) < cE(8, 7)) { crabHurt(o.x, o.y); dead = KC.inv > 0; }
    if (dead) { KC.orbs.splice(i, 1); cBurst('drop', o.x, o.y, 6, 5, 40, 50); if (o.t < 8) sfx('crab_pop'); } } }

function crabKing(dt, m) {
  const K = KC.K, ph = cPhase(); K.t += dt; if (K.flinch > 0) K.flinch -= dt; K.mv = Math.max(0, (K.mv || 0) - dt);
  if (K.st === 'rise') { crabRise(K, m, dt); return; }
  if (KC.ph !== 'fight') return;
  if (KC.q.length && K.st !== 'break' && !(K.st === 'slam' && K.sub === 1) && !(K.st === 'sweep' && K.sub === 1) && !(K.st === 'charge' && K.sub === 1)) crabBakeTick(K.sub === 0 && K.st !== 'chase' ? 4 : 1.5);   // whatever is still to bake: a picture or two a frame, never in the frame a blow lands
  if (K.st === 'chase') {
    const dm = kDist(K, m.x, m.y), face = kFace(K, m.x, m.y); kTurn(K, face, CR.turn[ph], dt); const err = Math.abs(cAngd(face, K.a));
    const dx = m.x - K.x, dy = m.y - K.y, d = Math.hypot(dx, dy) || 1, v = CR.walk[ph]; if (dm > 62) K.mv = kMove(K, dx / d * v, dy / d * v, dt) > .01 ? .2 : K.mv; else if (dm < 44) K.mv = kMove(K, -dx / d * v * .5, -dy / d * v * .5, dt) > .01 ? .2 : K.mv;
    K.gap -= dt; if (K.gap <= 0 && (err < .3 || K.gap < -1.2) && !m.ko) { let k = kPick(K, m); if (k === 'slam' && dm > 80 && K.gap > -1.6) return; kAttack(K, m, k); }
  }
  else if (K.st === 'slam') kSlam(K, m, dt);
  else if (K.st === 'sweep') kSweep(K, m, dt);
  else if (K.st === 'volley') kVolley(K, m, dt);
  else if (K.st === 'charge') kCharge(K, m, dt);
  else if (K.st === 'skid') { if (K.t > .8) { kSet(K, 'chase'); K.gap = CR.gap[ph] * .7; } }
  else if (K.st === 'stun') { if (K.t >= K.hold) { kSet(K, 'chase'); K.gap = .5; } }
  else if (K.st === 'break') { if ((crabBakeTick(7) || K.t > 3.4) && K.t > 2) { crabFree(KC.stage); kSet(K, 'chase'); K.gap = .5; } }
  // you cannot walk through him
  if (K.st !== 'charge' && !m.ko) { const mp = kModel(K, m.x, m.y), q = (mp[0] / 35) ** 2 + ((mp[1] - 4) / 30) ** 2; if (q < 1) { const dx = m.x - K.x, dy = m.y - K.y, d = Math.hypot(dx, dy) || 1, nx = m.x + dx / d * 70 * dt, ny = m.y + dy / d * 70 * dt; if (hallOk(CRAB, nx, ny)) { m.x = nx; m.y = ny; } } }
}
/* ---------- THE WAY IN: the floor cracks open, he bursts up out of the middle, roars, speaks; then the fight ---------- */
const C_SAYS = ['So... he sent another one.', 'I can smell his rot on you. The rot he poured into me.', 'Go back to your master. In pieces.'];   // (he is cursed and not himself: he thinks the one who poisoned him sent you)
const C_SEEN = 'm2crabIntro';
const cSeen = () => { try { return localStorage.getItem(C_SEEN) === '1'; } catch (e) { return false; } };
function crabCracks(K) {   // the cracks across the middle of the floor: pixels in the order they open (d = how far from the middle)
  const px = []; let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const walk = (x, y, a, L, d0, depth) => { for (let d = 0; d < L; d++) { a += (rnd() - .5) * .9; x += Math.cos(a); y += Math.sin(a) * cQ(.55); px.push([Math.round(x), Math.round(y), d0 + d]);
      if (depth < 1 && d > 8 && rnd() < .05) walk(x, y, a + (rnd() < .5 ? -1 : 1) * (.7 + rnd() * .6), L * .45 - d * .3, d0 + d, depth + 1); } };
  for (let i = 0; i < 8; i++) walk(K.x, K.y, i / 8 * cTAU + rnd() * .5, 34 + rnd() * 30, 0, 0);
  px.sort((a, b) => a[2] - b[2]); return {t: 0, px, max: px[px.length - 1][2], open: 0, glow: 0, vT: 0, line: -1, rT: 0}; }
function crabRise(K, m, dt) {
  const I = KC.intro; crabBakeTick(7); if (!I) { crabIntroEnd(); return; } I.t += dt; const T = I.t;
  if (K.sub === 0) { if (T > 1.2) { K.sub = 1; K.t = 0; sfx('crab_quake'); } }                                   // the arena, empty and quiet
  else if (K.sub === 1) {                                                                                         // the middle cracks, glows, rumbles
    I.open = ease(ramp(K.t, 0, 2.1)); I.glow = ramp(K.t, .3, 2.2); KC.shake = Math.max(KC.shake, .06 + .22 * I.open);
    I.rT -= dt; if (I.rT <= 0) { I.rT = cRnd(.25, .5) - .15 * I.open; const q = I.px[Math.min(I.px.length - 1, (Math.random() * I.px.length * I.open) | 0)]; cBurst(Math.random() < .3 ? 'crys' : 'dust', q[0], q[1], 1, 2 + (I.open * 3 | 0), 30, 60); sfx('crab_rock'); }
    if (K.t > .95 && !I.q2) { I.q2 = 1; sfx('crab_quake'); }
    if (K.t > 2.2) { K.sub = 2; K.t = 0; K.sink = 150; sfx('crab_burst'); KC.flash = .14; KC.shake = .8; KC.stop = .06;   // it heaves, and he bursts up
      cBurst('stone', K.x, K.y, 4, 22, 120, 200); cBurst('dust', K.x, K.y + 4, 2, 18, 110, 70); cBurst('crys', K.x, K.y, 6, 12, 100, 170); } }
  else if (K.sub === 2) {                                                                                         // up out of the ground
    const k = 1 - Math.pow(1 - ramp(K.t, 0, .85), 3); K.sink = Math.round(150 * (1 - k)); KC.shake = Math.max(KC.shake, .35 * (1 - k) + .1);
    if (Math.random() < dt * 30) { const a = Math.random() * cTAU; cFx(Math.random() < .55 ? 'stone' : 'dust', K.x + Math.cos(a) * 38, K.y + Math.sin(a) * cE(38, 17) + cE(0, 4), 2, Math.cos(a) * 60, Math.sin(a) * 30, cRnd(80, 170), cRnd(.5, .9)); }
    if (K.t >= .85) { K.sink = 0; K.sub = 3; K.t = 0; sfx('crab_roar'); KC.shake = .6; cBurst('dust', K.x, K.y + 6, 2, 14, 90, 50); } }
  else if (K.sub === 3) { if (K.t > 1.6) { K.sub = 4; K.t = 0; crabSay(0); } }                                    // the roar, then he speaks
  else if (K.sub === 4) { I.vT -= dt; if (I.vT <= 0) { I.vT = 1.1; sfx('crab_voice'); } }                          // (his voice, under the words)
  else if (K.sub === 5) { if (K.t > 1.1) crabIntroEnd(); }                                                         // a last roar, and at you
}
function crabSay(i) { const I = KC.intro; I.line = i; I.vT = 1.1; sfx('crab_growl'); sfx('crab_voice'); sayLine(C_SAYS[i], 'crabrot'); KC.shake = Math.max(KC.shake, .18); }
function crabIntroTap() { const I = KC.intro, K = KC.K; if (KC.ph !== 'intro' || !I) return;
  if (I.seen) { crabIntroEnd(); return; }                                                                         // (seen it before: a tap skips it)
  if (K.sub !== 4) return; if (sayTyping()) { sayFinish(); return; }
  if (I.line + 1 < C_SAYS.length) { crabSay(I.line + 1); return; }
  sayOff(); K.sub = 5; K.t = 0; sfx('crab_roar'); KC.shake = .5; try { localStorage.setItem(C_SEEN, '1'); } catch (e) {} }
function crabIntroEnd() { const K = KC.K; sayOff(); if (KC.intro) KC.intro.done = 1; K.sink = 0; kSet(K, 'chase'); K.gap = .9; KC.ph = 'fight'; KC.lock = false; hallBars(false); music('crab'); try { localStorage.setItem(C_SEEN, '1'); } catch (e) {} }
function crabCrackDraw(t) {   // the cracks in the middle of the floor: purple light in them while it opens, then dark scars that fade
  const I = KC.intro; if (!I) return; const fading = KC.ph !== 'intro', n = fading ? I.px.length : Math.floor(I.px.length * (I.open || 0)); if (!n) return;
  if (fading) { I.fade = (I.fade || 1) - .0016; if (I.fade <= 0) { KC.intro = null; return; } lx.globalAlpha = I.fade; }
  const g = KC.ph === 'intro' && KC.K.sub < 3, hot = g ? (Math.floor(t / 90) % 2 ? '#e0a8ff' : '#b45cff') : '#3a2a52';
  lx.fillStyle = '#0a0612'; for (let i = 0; i < n; i++) { const q = I.px[i]; lx.fillRect(X(q[0]) - 1, Y(q[1]), 3, 1); }
  lx.fillStyle = hot; for (let i = 0; i < n; i++) { const q = I.px[i]; lx.fillRect(X(q[0]), Y(q[1]), 1, 1); }
  lx.globalAlpha = 1;
  if (KC.ph === 'intro' && KC.K.sub >= 2) shadow(X(KC.K.x), Y(KC.K.y) + 2, 44, 19, .55); }   // the hole he came out of
function kPose(K, t) {   // which picture he is in right now
  const sd = K.side > 0 ? 'L' : 'R', w = 'walk' + (K.leg ? 1 : 0), idle = 'idle' + (Math.floor(t / 520) % 2);
  if (KC.ph === 'win' || KC.ph === 'done') return K.sub < 1 ? 'roar' : K.sub < 2 ? idle : K.sub < 3 ? 'calm' : 'calm1';
  switch (K.st) {
    case 'rise': return K.sub === 2 || K.sub === 3 || K.sub === 5 ? 'roar' : K.sub === 4 ? (sayTyping() && Math.floor(t / 260) % 2 ? 'idle1' : 'idle0') : 'idle0';
    case 'slam': return K.sub === 0 ? 'up' + sd : K.sub === 3 && K.t > .15 ? 'up' + sd : 'slam' + sd;
    case 'sweep': return 'sw' + sd + (K.sub === 0 ? 0 : K.sub === 1 ? Math.min(3, 1 + Math.floor(K.p * 2.99)) : K.pEnd >= .66 ? 3 : K.pEnd >= .33 ? 2 : 1);
    case 'volley': return K.sub === 0 ? 'spread' : 'roar';
    case 'charge': return 'chg' + (K.sub === 0 ? 0 : K.leg ? 1 : 0);
    case 'skid': return 'chg0'; case 'stun': return 'stun'; case 'break': return 'roar';
    default: return K.mv > 0 ? w : idle;
  }
}

/* ---------- drawing ---------- */
function ringDots(cx, cy, rx, ry, n, col, ph) { lx.fillStyle = col; for (let i = 0; i < n; i++) { const a = (i + ph) / n * cTAU; lx.fillRect(Math.round(cx + Math.cos(a) * rx), Math.round(cy + Math.sin(a) * ry), 1, 1); } }
function crabGround(t) {   // on the floor, under everyone: the cracks his claws leave, and the warnings
  const K = KC.K, ph = cPhase(); if (C3) return C3.ground(t, K, ph); crabCrackDraw(t);
  for (const c of KC.cracks) { if (c.t > 14) continue; lx.globalAlpha = c.t > 11 ? (14 - c.t) / 3 : 1; lx.drawImage(CSP.crack, X(c.x) - 7, Y(c.y) - 4); } lx.globalAlpha = 1;
  if (K.st === 'slam' && K.spot && K.sub === 0) { const T = CR.slamT[ph] * (K.combo === 2 ? .7 : 1), k = Math.min(1, K.t / T), locked = K.t >= T * CR.slamLock, sx = X(K.spot[0]), sy = Y(K.spot[1]);
    shadow(sx, sy, 5 + 13 * k, 3 + 8 * k, .28 + .3 * k); ringDots(sx, sy, 18, 11, 28, locked ? (Math.floor(t / 70) % 2 ? '#ffffff' : '#ff5ae0') : '#b45cff', t / 90); }
  if (K.st === 'sweep' && K.sub === 0) { const T = CR.sweepT[ph] * (K.again === 2 ? .75 : 1), k = Math.min(1, K.t / T), a = K.a; lx.fillStyle = k > .6 && Math.floor(t / 70) % 2 ? '#ffffff' : '#b45cff';
    for (let i = 0; i <= 20 * k; i++) { const p = i / 20; K.a = K.a0 + K.side * .85 * p; const [e, tip] = sweepSeg(K, p); for (const q of [.45, .75, 1]) lx.fillRect(X(e[0] + (tip[0] - e[0]) * q), Y(e[1] + (tip[1] - e[1]) * q), q === 1 ? 2 : 1, q === 1 ? 2 : 1); } K.a = a; }
  if (K.st === 'charge' && K.sub === 0) { const k = Math.min(1, K.t / CR.chargeT[ph]), a = kQa(K); let vx = -Math.sin(a), vy = Math.cos(a) * CSQ; const L = Math.hypot(vx, vy); vx /= L; vy /= L; lx.fillStyle = k > .7 && Math.floor(t / 70) % 2 ? '#ffffff' : '#ff5ae0';
    for (let d = 40; d < 40 + 230 * k; d += 7) { const px = K.x + vx * d, py = K.y + vy * d; if (!kInside(px, py, -30)) break; for (const s of [-1, 1]) lx.fillRect(X(px - vy * 26 * s), Y(py + vx * 15 * s), 2, 1); } }
  for (const r of KC.rocks) { const k = Math.min(1, r.t / CR.rockFall); shadow(X(r.x), Y(r.y), 3 + 6 * k, 2 + 3 * k, .25 + .3 * k); ringDots(X(r.x), Y(r.y), 10, 6, 14, '#ff9a4a', t / 110); }
}
function crabObjs(m, dt, t) {
  const out = [], K = KC.K;
  for (const p of KC.pil) { if (!p.up) { p.back -= dt; const b = KC.prop.broken; if (!C3) out.push({img: b, x: p.x - (b.width >> 1), y: p.y - b.height + 5, base: p.y - 1});
      if (p.back <= 0 && KC.ph === 'fight' && Math.hypot(m.x - p.x, (m.y - p.y) * cQ(2)) > 22 && Math.hypot(K.x - p.x, (K.y - p.y) * cQ(1.6)) > 48) { p.up = true; p.grow = 0; pilSolid(p, true); cBurst('spark', p.x, p.y - 8, 20, 10, 40, 70); sfx('crab_jewel'); } continue; }
    p.grow = Math.min(1, p.grow + dt * 2.2); if (C3) continue;   /* (blocks there: crab3 says how much of each stands) */ const im = p.img, hgt = Math.round(im.height * ease(p.grow)), o = {img: C_BLANK, x: 0, y: 0, base: p.y};
    const hid = m.y < p.y && m.y > p.y - im.height + 12 && Math.abs(m.x - p.x) < im.width / 2 - 3; p.a = clamp(p.a + (hid ? -1 : 1) * dt * 4, .45, 1);
    o.after = () => { lx.globalAlpha = p.a; lx.drawImage(im, 0, im.height - hgt, im.width, hgt, X(p.x) - (im.width >> 1), Y(p.y) + 5 - hgt, im.width, hgt); lx.globalAlpha = 1; }; out.push(o); }
  // the King: one baked picture. Sunk in the water, only the top of it is drawn, lower down
  const f = crabFrame(kPose(K, t), KC.stage, kPic(K)), jit = K.flinch > 0 || (KC.ph === 'intro' && K.sub === 4 && sayTyping()) || (K.st === 'charge' && K.sub === 0) || (K.st === 'slam' && K.sub === 2 && K.combo !== 1 && K.t > K.hold - .5) ? (Math.floor(t / 45) % 2 ? 1 : -1) : 0, sink = Math.round(K.sink || 0);
  out.push({img: C_BLANK, x: 0, y: 0, base: K.y + cE(0, 2), ...cB('crabKing', K.x, K.y, 98, 138, 20), after() { const bx = XP(K.x) - f.ax + jit, by = YP(K.y) - f.ay, hgt = f.c.height - sink; if (hgt <= 0) return;
      if (!sink) shadow(X(K.x), Y(K.y) + 2, 46, cE(24, 21), .34);
      if (K.flinch > 0 && Math.floor(t / 50) % 2) { lx.globalAlpha = .55; }
      const dz = sink && hgt > 8 && typeof seaDitherRows === 'function';   // (QA, 2 Dec) half in the water or the hole, his lowest rows thin out in an ordered dither: not one hard line across him
      if (dz && C3) { lx.save(); lx.beginPath(); C3.mouth(K, bx, by, f.c.width); lx.clip(); }   // (in 3D: as round in front as the hole or the water he stands in)
      else if (dz) { lx.save(); lx.beginPath(); lx.rect(bx - 2, by + sink, f.c.width + 4, hgt - 6); seaDitherRows(bx - 2, f.c.width + 4, by + sink + hgt - 6, [14, 11, 8, 5, 3, 1]); lx.clip(); }
      lx.drawImage(f.c, 0, 0, f.c.width, hgt, bx, by + sink, f.c.width, hgt); if (dz) lx.restore(); lx.globalAlpha = 1;
      if (sink && C3) C3.rim(K, t); else if (sink) { const gr = KC.ph === 'intro'; lx.fillStyle = gr ? '#2a2638' : '#e8fbff'; for (let i = 0; i < 16; i++) { const a = i / 16 * cTAU + (gr ? 0 : t / 400); lx.fillRect(Math.round(X(K.x) + Math.cos(a) * 40), Math.round(by + f.c.height + Math.sin(a) * 6 - 8), 2, gr ? 2 : 1); } }   // (the rim of the hole, or of the water)
      if (K.st === 'stun') for (let i = 0; i < 4; i++) { const a = t / 260 + i * cTAU / 4, c = C3 ? [K.x, K.y - 58] : kPt(K, 0, 12, 50); lx.drawImage(CSP.star, Math.round(X(c[0]) + Math.cos(a) * 20) - 1, Math.round(Y(c[1]) + Math.sin(a) * 6) - 1); } if (C3) C3.eyes(K, t, sink); }});
  let n3 = 0; if (!(C3 && C3.fly(t))) {
  for (const o of KC.orbs) { const im = CSP.orb[Math.floor(t / 130 + o.ph) % 2], bob = Math.round(Math.sin(t / 160 + o.ph) * 1.5); out.push({img: C_BLANK, x: 0, y: 0, base: o.y, ...cB('crabOrb' + n3++, o.x, o.y, 8, 18, 6), after() { shadow(X(o.x), Y(o.y), 3, 1.5, .3); lx.drawImage(im, X(o.x) - 3, Y(o.y) - 10 + bob); }}); }
  for (const r of KC.rocks) { const k = r.t / CR.rockFall, z = Math.round((1 - k * k) * cE(128, 150)); out.push({img: C_BLANK, x: 0, y: 0, base: r.y + .5, ...cB('crabRock' + n3++, r.x, r.y, 8, z + 12, 5), after() { lx.drawImage(CSP.rock, X(r.x) - 4, Y(r.y) - z - 6); }}); } }
  const G = KC.jewel; if (G && !G.got && !(C3 && C3.gem(G, t))) { const jm = stackFrame('crab_jewel', 0, Math.floor(t / 90) % 48); if (jm) out.push({img: C_BLANK, x: 0, y: 0, base: G.y + (G.down || C3 ? 0 : 40), ...cB('crabJewel', G.x, G.y, 18, jm.height + Math.round(G.z) + 8, 8), after() { if (G.down) shadow(X(G.x), Y(G.y), 5, 2.5, .3); lx.drawImage(jm, X(G.x) - (jm.width >> 1), Y(G.y) - jm.height + 4 - Math.round(G.z) - (G.down ? Math.round(1.5 + Math.sin(t / 300) * 1.5) : 0)); }}); }
  return out;
}
function crabLights(t) {
  if (C3) return;   /* (its lamps are the 3D arena's own; the glows of the fight lie on the floor: crab3.ground) */
  const K = KC.K, J = KC.J, L = [[203, 70, 60, '255,120,40', .34, 1], [300, 70, 60, '255,120,40', .34, 2], [203, 20, 40, '255,170,60', .3, 3], [300, 20, 40, '255,170,60', .3, 4]];
  for (const p of KC.pil) if (p.up) L.push([p.x, p.y - 34, 30, '170,90,255', .26, p.x]);
  const I = KC.intro; if (I && KC.ph === 'intro' && K.sub <= 2) { const g = K.sub === 2 ? 1 - ramp(K.t, 0, .85) * .6 : I.glow || 0; L.push([K.x, K.y, 18 + 46 * g, '190,90,255', .2 + .5 * g, 40], [K.x, K.y, 8 + 12 * g, '240,200,255', .3 * g, 41]); }
  if (!(K.sink > 40)) { const calm = (KC.ph === 'win' || KC.ph === 'done') && K.sub >= 2, col = calm ? '176,150,255' : '255,70,250', sk = K.sink || 0;
    if (K.st !== 'stun' && !(KC.ph === 'intro' && sk > 4)) for (const p of kAt(K, 'eyes')) { const v = KC.ph === 'intro' && K.sub === 4 ? .25 + .2 * Math.sin(t / 70) : 0; L.push([p[0], p[1] + sk, calm ? 9 : 11 + v * 12, col, calm ? .35 : .6 + v, p[0]]); }
    const cr = kAt(K, 'crown'); L.push([cr[0], cr[1] + sk, 24, '180,100,255', .34, 9]);
    if (KC.stage > 0) { const r = kPt(K, 0, -2, 28); L.push([r[0], r[1] + sk, 30, '150,200,60', .1 + .08 * Math.sin(t / 240), 11]); }   // the rot's sickly pulse
    if (KC.ph === 'win' && K.sub >= 1 && KC.t < 3.6) { const k = Math.sin(clamp((KC.t - .9) / 2.7, 0, 1) * Math.PI), c = kPt(K, 0, 6, 22); L.push([c[0], c[1], 40 + 70 * k, '200,140,255', .75 * k, 12], [c[0], c[1], 22 + 30 * k, '255,230,255', .6 * k, 13]); } }
  for (const o of KC.orbs) L.push([o.x, o.y - 7, 9, '150,220,255', .5, o.ph]);
  const G = KC.jewel; if (G && !G.got) L.push([G.x, G.y - 5 - G.z, 20, '220,130,255', .6, 20], [G.x, G.y - 5 - G.z, 8, '255,240,255', .6, 21]);
  lights(L, t);
}
let cHx = 6, cHt = 0;   // where the hearts begin: beside the round button that stands in that corner (the talk button; sideways the menu button)
function crabHud(t) {   // game state only: your hearts, and the rot that is left on him
  if (KC.ph !== 'fight') { if (window.bossFx && bossFx.barHide) bossFx.barHide(); return; } const top = LAND ? 6 : Math.max(youTop(), 6) + 4, g = typeof schnOn === 'function' && schnOn();
  if (t - cHt > 400 || t < cHt) { cHt = t; try { const c = $('#c').getBoundingClientRect(), e = LAND ? $('#menuBtn') : $('#chatBtn'), b = e && e.offsetParent && e.getBoundingClientRect(); cHx = b && b.width && c.width ? Math.ceil((b.right - c.left) / c.width * cam.lw) + 5 : 6; } catch (e) { cHx = 6; } }
  for (let i = 0; i < CR.hearts; i++) { const im = HEART[i < KC.hp ? (g ? 2 : 0) : 1], sh = KC.red > 0 && i === KC.hp ? (Math.floor(t / 40) % 2 ? 1 : -1) : 0; lx.drawImage(im, 0, 0, 7, 7, cHx + i * 16 + sh, top, 14, 14); }
  if (window.bossFx && bossFx.bar) { if (bossFx.barBottom() == null) bossFx.bar({name: 'King Karkos', theme: 'crystal', icon: 'crab', phases: [1 / 3, 2 / 3], max: CR.pips, below: 20}); bossFx.barSet(KC.rot, CR.pips); return; }   // (3 Dec, his ask: the shared boss bar, bossfx.js; the pips below are the fallback)
  const n = CR.pips, w = n * 7 + 4, x0 = Math.round(cam.lw / 2 - w / 2); for (let i = 0; i < n; i++) lx.drawImage(i < KC.rot ? CSP.pipOn : CSP.pipOff, x0 + i * 7 + Math.floor(i / 3) * 2, top + 20);
  lx.fillStyle = C_K; pxText(lx, 'KING KARKOS', Math.round(cam.lw / 2 - 21) + 1, top + 13); lx.fillStyle = '#eabcff'; pxText(lx, 'KING KARKOS', Math.round(cam.lw / 2 - 21), top + 12);
}

/* ================= the frame ================= */
CRH.frame = (m, people, dt, t, H, img) => {
  const f0 = performance.now(), K = KC.K; c3set(); if (!KC.on || !K) { view(img, m.x, m.y, 190, {hi: true}); return drawScene(people, null, img, []); }
  let sdt = dt * KC.slow; if (KC.stop > 0) { KC.stop -= dt; sdt = 0; }
  if (KC.inv > 0 && KC.ph === 'fight') KC.inv -= dt; if (KC.red > 0) KC.red -= dt; if (KC.flash > 0) KC.flash -= dt; KC.shake = Math.max(0, KC.shake - dt);
  for (const c of KC.cracks) c.t += sdt; if (C3) C3.turn(K, m);
  if (KC.lock) { m.path = []; m.todo = null; m.walk = false; if (KC.ph === 'intro') m.dir = dirFrom(K.x - m.x, K.y - m.y); }
  if (KC.ph === 'lost') crabLost(dt); else if (KC.ph === 'win' || KC.ph === 'done') { if (KC.ph === 'win') crabWinTick(sdt, m); } else if (sdt > 0) { crabSwing(); crabKing(sdt, m); if (KC.ph === 'fight') { kOrbs(sdt, m); kRocks(sdt, m); } }
  // the camera: between you and him, nearer you; it shakes with the blows
  /* (4 Dec QA) once the jewel is out after the win the camera eases back onto you and the jewel (it stayed pulled toward where he sank, which put you
     both under the joystick in portrait) */
  const G = (KC.ph === 'win' || KC.ph === 'done') && KC.jewel, kc = G ? 0 : KC.ph === 'intro' ? .5 : .3, ax = G ? m.x + clamp((G.x - m.x) / 2, -45, 45) : m.x, ay = G ? m.y + clamp((G.y - m.y) / 2, -40, 40) : m.y;   // (and you never walk out of the picture)
  /* (8 Dec, his note: sideways "you can't see much above") sideways the fight is one whole scale step further out (he is 134 px tall: at the game's own
     zoom only his legs showed under the top of the screen), and the camera sits higher: over him while he rises, then on the two of you */
  const q3 = C3 ? C3.look(ax, ay, K, G) : null, fx = q3 ? q3[0] : lerp(ax, K.x, kc), fy = q3 ? q3[1] : LAND ? (G ? ay - 6 : KC.ph === 'intro' ? lerp(ay, K.y, .78) - 16 : lerp(ay, K.y, .45) - 30) : lerp(ay, K.y, kc) + 8; if (!KC.cam) KC.cam = [fx, fy]; const ck = Math.min(1, dt * (G ? 2.2 : 5)); KC.cam[0] += (fx - KC.cam[0]) * ck; KC.cam[1] += (fy - KC.cam[1]) * ck;
  const sh = KC.shake > 0 ? KC.shake * 7 : 0, vb = VW(), vw = LAND ? vb / Math.max(1, Math.min(Math.round(vb / 190), Math.floor(cv.height / 250))) : 190;   // (sideways: at least ~250 art px of height; cv.height = the screen's H, which this frame's own H hides)
  view(img, KC.cam[0] + Math.round(Math.sin(t * .09) * sh), KC.cam[1] + Math.round(Math.cos(t * .12) * sh * .7), vw, {hi: true, void: '#07060f'}); if (C3 && !(W3D.on)) { C3 = null; CSQ = .55; }
  crabGround(t);
  if (KC.inv > 0 && KC.ph === 'fight' && KC.hp > 0 && !(window.ANIM && ANIM.busy(m, 'hurt'))) for (const p of people) if (p.e === m && Math.floor(t / 70) % 2) p.alpha = .45;   // a blink while nothing can hurt you
  const hits = drawScene(people, null, img, crabObjs(m, dt, t)); wlFx(dt, m.loc); drawPuffs(dt); cFxDraw(sdt || dt * .2); crabBfx('world');
  if (C3) W3D.whole(); else { crabLights(t); lx.fillStyle = 'rgba(30,12,70,.16)'; lx.fillRect(0, 0, cam.lw, cam.lh); vignette(.5); }
  if (KC.red > 0) { lx.fillStyle = `rgba(255,40,60,${(KC.red * .8).toFixed(2)})`; lx.fillRect(0, 0, cam.lw, cam.lh); }
  if (KC.flash > 0) { lx.fillStyle = `rgba(240,220,255,${Math.min(.85, KC.flash * 4).toFixed(2)})`; lx.fillRect(0, 0, cam.lw, cam.lh); }
  crabBfx('screen'); crabHud(t); if (C3) W3D.at(m.x, m.y);
  rndShow($('#crabBtn'), KC.ph === 'fight' && !KC.lock && KC.hp > 0 && !WL.fading);
  { const d = performance.now() - f0; KC.ms += d; KC.msN++; if (d > KC.msMax) KC.msMax = d; }
  return hits;
};
CRH.joy = () => true;   // (never fall through to the town-building door check)
CRH.tap = (e, m, x, y) => {
  if (KC.on && KC.ph === 'intro') { crabIntroTap(); return true; }
  if (!KC.on || KC.lock || KC.hp <= 0 || KC.ph === 'lost') return true;
  const v = crabVuln(); if (v && ((x - v.x) / (v.rx + 8)) ** 2 + ((y - v.y) / (v.ry + 8)) ** 2 < 1) {   // tap the stuck claw (or him, stunned): run in and hit it
    if (((m.x - v.x) / v.rx) ** 2 + ((m.y - v.y) / v.ry) ** 2 < .8) { crabHit(); return true; }
    const dx = m.x - v.x, dy = m.y - v.y, d = Math.hypot(dx, dy) || 1, k = v.claw ? 20 : 46; wlGo(m, v.x + dx / d * k, v.y + dy / d * k * cQ(.65), crabHit); return true; }
  wlGo(m, x, y + cE(0, 6)); holdWalk(e, scenes.town, (x, y) => { const m = WL.me; if (m.loc === CRAB && !m.ko && !KC.lock) wlGo(m, x, y + cE(0, 6)); });
  return true;
};

/* ---------- the attack button (1 Dec, his note): round, like the fishing button (index.html rndBtn), the fist on it, across from the stick ---------- */
(() => {
  const b = rndBtn('crabBtn', 'fist', 'Hit');
  b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); crabHit(); });
  addEventListener('keydown', e => { if (KC.on && e.code === 'Space' && WL.me && WL.me.loc === CRAB && scene === scenes.town && !/INPUT|TEXTAREA/.test((e.target && e.target.tagName) || '')) { e.preventDefault(); if (KC.ph === 'intro') crabIntroTap(); else crabHit(); } });
})();
setInterval(() => { const b = $('#crabBtn'); if (b && b.classList.contains('on') && (!KC.on || scene !== scenes.town || !WL.me || WL.me.loc !== CRAB)) b.classList.remove('on'); }, 400);

/* ---------- THE LAB: crabLab() starts the fight; 'p2' | 'p3' the later phases; 'win' the ending. A "Crab" tab, only with ?lab ---------- */
window.crabLab = k => {
  if (!KC.on) { KC.lab = k || null; const f = () => crabFight({onWin: () => toast('crabFight: onWin'), onLose: () => toast('crabFight: onLose')}); if (scene === scenes.town && WL.me) f(); else go('town', () => setTimeout(f, 450)); return 'starting'; }
  const K = KC.K; if (!K || !k) return KC; if (KC.ph === 'intro') crabIntroEnd();
  if (k === 'intro') { try { localStorage.removeItem(C_SEEN); } catch (e) {} crabReset(true); hallBars(true); KC.intro.seen = false; return KC; }   // (the way in again, as the first time)
  if (k === 'p2' || k === 'p3') { KC.rot = k === 'p2' ? 6 : 3; KC.stage = Math.ceil(KC.rot / 3); crabBakeAll(KC.stage).then(() => crabFree(KC.stage)); music(k === 'p3' ? 'crab3' : 'crab'); kSet(K, 'chase'); K.gap = 1; }
  else if (k === 'win') { KC.rot = 0; crabWin(); }
  else if (k === 'stun') { kSet(K, 'stun'); K.hold = 6; }
  return KC;
};
if (typeof LAB !== 'undefined' && LAB) { const b = document.createElement('button'); b.className = 'btn'; b.textContent = 'Crab'; b.id = 'crabLabTab'; b.onclick = () => { document.querySelectorAll('.modal.on').forEach(q => q.classList.remove('on')); sfx('click'); crabLab(); }; $('#tabs').appendChild(b); }

/* ---------- BOSSFX (3 Dec 2026, bossfx.js): the suspense kit. Fires round the arena (the lava's edge first, the rocks as the rot goes), embers and
   smoke, a fire where a claw or a rock lands, the red edges as your hearts go, the drone. Nothing here if bossfx.js is not loaded. ---------- */
const C_FIRES = [[176, 84, 2], [330, 84, 2], [203, 285, 1], [314, 283, 1], [198, 113, 1], [309, 111, 1], [131, 179, 1],   // burning from the start: the lava's edge, the rim of the floor
  [381, 217, 1], [158, 260, 0], [358, 256, 0], [60, 60, 1], [455, 60, 1], [40, 200, 1], [475, 200, 1], [46, 300, 0], [470, 300, 0]];   // catching one by one as he weakens (the floor's rim, the rocks)
function crabBfx(L) { const B = window.bossFx; if (!B) return; try {
    if (L === 'world') { const on = KC.on && (KC.ph === 'fight' || KC.ph === 'lost');
      if (KC.ph !== crabBfx.ph) { if (B.sting && crabBfx.ph === 'fight' && (KC.ph === 'win' || KC.ph === 'lost')) B.sting(KC.ph === 'win' ? 'win' : 'lose'); crabBfx.ph = KC.ph; }   // (4 Dec: the boss music's end stings; the music itself is music('crab') taken over by bossfx.js)
      if (on && !B.on) B.start({theme: 'fire', owner: 'crab', arena: {x: 120, y: 100, w: 272, h: 196}, fires: C_FIRES, intensity: .3, ok: (x, y) => kInside(x, y, 8)});
      else if (!on && B.on && B.owner === 'crab') B.stop(!KC.on);
      if (B.on && B.owner === 'crab') { B.hp(Math.pow(Math.max(0, KC.hp) / CR.hearts, 2));   /* (3 hearts clear, 2 the edges, the last one the heartbeat and the veins) */ B.boss(KC.rot / CR.pips); } }
    if (B.owner === 'crab') B.draw(L); } catch (e) { console.error(e); } }
{ const co = crabObjs; crabObjs = function () { const out = co.apply(this, arguments); if (window.bossFx && bossFx.owner === 'crab') bossFx.objs(out); return out; }; }
{ const cb = crabBreak; crabBreak = function () { const K = KC.K; if (window.bossFx && K && KC.rot > 0) bossFx.hit('big', K.x, K.y + 4, {fire: false}); return cb.apply(this, arguments); }; }
{ const ou = crabOut; crabOut = function () { if (window.bossFx && bossFx.owner === 'crab') bossFx.stop(true); return ou.apply(this, arguments); }; }

/* ---------- THE CRAB WATER (3 Dec 2026, his ask: "add bubbles in the water for the Karkos fight since they're in a volcano, and make the water
   edges animated"). Worked out once from arena.png itself (crabWaterBuild, after the art loads): which pixels are the ring of water (the biggest
   teal patch, specks closed), how far each is from the shore. THE SHORE: CW_N frames of foam drawn at art size that lap in and out along every
   edge where water meets rock, each stretch of shore at its own moment (a slow noise sets the phase), a dotted wet line left as it draws back.
   THE BUBBLES: hot volcanic water: little clusters that rise, swell and pop (a ring of droplets, a wisp of steam), now and then a big slow one;
   hand-made pixel frames (CW_SPR), never circles. Drawn on the floor under everyone (crabGround wrapped). ---------- */
const CW_N = 10, CW_DT = 220, CW = {ok: false, fr: [], bx: 0, by: 0, pts: null, edge: null, bub: [], st: [], acc: 0};
const CW_COL = {k: '#2a6a7a', m: '#7cc4d6', l: '#cdf2fa', w: '#ffffff'};
const CW_SPR = {   // each bubble's life, frame by frame ('.' clear | k dark rim | m mid | l light | w white)
  s: [['w'], ['.l.', 'l.l', '.l.'], ['.ll.', 'w..l', 'l..l', '.ll.'], ['l..l', '....', '....', 'l..l'], ['m....m', '......', '......', '......', 'm....m']],
  b: [['.ll.', 'l..l', '.ll.'], ['.mmm.', 'mw.lm', 'm...m', '.mmm.'], ['..mmm..', '.mwl.m.', 'm.....m', '.m...m.', '..mmm..'], ['.mmmmm.', 'mwl...m', 'ml....m', 'm.....m', '.mmmmm.'],
      ['..mmm..', '.mwl.mm', 'm.....m', 'mm...m.', '.mmmm..'], ['l.....l', '.......', 'l.....l'], ['..m...m..', 'm.......m', '.........', 'm.......m', '..m...m..']]};
const CW_T = {s: [.14, .17, .24, .09, .12], b: [.3, .35, .5, .65, .28, .1, .14]};
const CW_IMG = {}; for (const k in CW_SPR) CW_IMG[k] = CW_SPR[k].map(rows => { const c = mk(rows[0].length, rows.length), g = c.getContext('2d'); rows.forEach((r, y) => { for (let x = 0; x < r.length; x++) if (r[x] !== '.') { g.fillStyle = CW_COL[r[x]]; g.fillRect(x, y, 1, 1); } }); return c; });
function crabWaterBuild() { if (CW.ok) return; const im = IMG['hall/crabpit']; if (!im) return; const W = im.width, H = im.height, c = mk(W, H), g = c.getContext('2d'); g.drawImage(im, 0, 0); const P = g.getImageData(0, 0, W, H).data, N = W * H;
  let M = new Uint8Array(N); for (let i = 0; i < N; i++) { const r = P[i * 4], gg = P[i * 4 + 1], b = P[i * 4 + 2]; M[i] = b > r + 25 && gg > r + 15 && b > 60 ? 1 : 0; }
  for (let pass = 0; pass < 2; pass++) for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x; if (!M[i] && M[i - 1] + M[i + 1] + M[i - W] + M[i + W] >= 3) M[i] = 1; }   // the foam specks painted in it
  { const lab = new Int32Array(N), Q = new Int32Array(N); let best = 0, bestN = 0, id = 0;   // only the big ring of water (not crystals, not glints)
    for (let s = 0; s < N; s++) { if (!M[s] || lab[s]) continue; id++; let h = 0, t = 0; Q[t++] = s; lab[s] = id; while (h < t) { const i = Q[h++], x = i % W; for (const j of [x > 0 ? i - 1 : -1, x < W - 1 ? i + 1 : -1, i - W, i + W]) if (j >= 0 && j < N && M[j] && !lab[j]) { lab[j] = id; Q[t++] = j; } } if (t > bestN) { bestN = t; best = id; } }
    for (let i = 0; i < N; i++) M[i] = lab[i] === best ? 1 : 0; }
  const D = new Uint8Array(N).fill(255), Q = []; for (let i = 0; i < N; i++) if (M[i]) { const x = i % W; if ((x > 0 && !M[i - 1]) || (x < W - 1 && !M[i + 1]) || !M[i - W] || !M[i + W]) { D[i] = 1; Q.push(i); } }   // how far from the shore (1 = touching it)
  for (let h = 0; h < Q.length; h++) { const i = Q[h], x = i % W; if (D[i] >= 9) continue; for (const j of [x > 0 ? i - 1 : -1, x < W - 1 ? i + 1 : -1, i - W, i + W]) if (j >= 0 && j < N && M[j] && D[j] === 255) { D[j] = D[i] + 1; Q.push(j); } }
  let x0 = W, y0 = H, x1 = 0, y1 = 0; const pts = [], edge = []; for (let i = 0; i < N; i++) if (M[i]) { const x = i % W, y = (i / W) | 0; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; if (D[i] >= 3) pts.push(i); else if (D[i] === 2) edge.push(i); }
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], bay = (x, y) => (BAY[(y & 3) * 4 + (x & 3)] + .5) / 16;
  const nz = (x, y) => .5 + .25 * Math.sin(x * .061 + y * .023) + .15 * Math.sin(x * .017 - y * .057 + 1.3) + .1 * Math.sin((x + y) * .11);   // slow along the shore: each stretch laps at its own moment
  const w = x1 - x0 + 3, h = y1 - y0 + 3; CW.bx = x0 - 1; CW.by = y0 - 1; CW.fr = [];
  for (let f = 0; f < CW_N; f++) { const cc = mk(w, h), cg = cc.getContext('2d'), id = cg.createImageData(w, h), d = id.data, A = f / CW_N * Math.PI * 2;
    const put = (x, y, col) => { const o = ((y - CW.by) * w + (x - CW.bx)) * 4; d[o] = col[0]; d[o + 1] = col[1]; d[o + 2] = col[2]; d[o + 3] = col[3]; };
    for (let i = 0; i < N; i++) { const dd = D[i]; if (dd > 6) continue; const x = i % W, y = (i / W) | 0, ph = nz(x, y) * Math.PI * 4, s = Math.sin(A + ph), r = 1 + 2.9 * (.5 + .5 * s), back = Math.cos(A + ph) < 0;
      const holes = Math.sin(x * .9 + Math.cos(A) * 1.6) + Math.sin(y * 1.3 + Math.sin(A) * 1.6) + Math.sin((x - y) * .5);   // gaps in the foam that drift with it
      if (dd <= r) { const lead = dd > r - 1.2; if (dd === 1) put(x, y, [240, 252, 255, 255]); else if (lead) { if (bay(x, y) < .75 && holes > -1.6) put(x, y, [228, 248, 255, 255]); } else if (holes > .5 && bay(x, y) < .4) put(x, y, [190, 228, 238, 235]); }
      else if (back && dd === 4 && bay(x, y) < .45) put(x, y, [130, 186, 204, 200]); }   // the wet line it leaves drawing back
    cg.putImageData(id, 0, 0); CW.fr.push(cc); }
  CW.pts = pts; CW.edge = edge; CW.W = W; CW.ok = true; }
function cwSpawn(dt) { const I = window.bossFx && bossFx.on ? bossFx.I : .3; CW.acc += dt * (8 + 8 * I); while (CW.acc > 1) { CW.acc--; if (CW.bub.length > 44) break;
    const L = Math.random() < .2 ? CW.edge : CW.pts; if (!L.length) return; const i = L[(Math.random() * L.length) | 0], x = i % CW.W, y = (i / CW.W) | 0, big = Math.random() < .13, n = big ? 1 : 1 + ((Math.random() * 3.4) | 0);
    for (let k = 0; k < n; k++) CW.bub.push({x: x + (k ? Math.round(cRnd(-5, 5)) : 0), y: y + (k ? Math.round(cRnd(-3, 3)) : 0), k: big ? 'b' : 's', f: 0, t: -k * cRnd(.1, .45), sp: cRnd(.8, 1.35)}); } }
function crabWater(dt, t) { if (!CW.ok) { crabWaterBuild(); if (!CW.ok) return; } const fr = CW.fr[Math.floor(t / CW_DT) % CW_N]; lx.drawImage(fr, X(CW.bx), Y(CW.by));
  cwSpawn(dt); for (let i = CW.bub.length - 1; i >= 0; i--) { const b = CW.bub[i], T = CW_T[b.k]; b.t += dt; if (b.t < 0) continue; while (b.f < T.length && b.t > T[b.f] * b.sp) { b.t -= T[b.f] * b.sp; b.f++;
      if (b.f === T.length - 2) { const n = b.k === 'b' ? 3 : Math.random() < .5 ? 1 : 0; for (let j = 0; j < n; j++) CW.st.push({x: b.x + cRnd(-2, 2), y: b.y, z: 1, t: 0, l: cRnd(.7, 1.4), sw: cRnd(0, 6)}); } }
    if (b.f >= T.length) { CW.bub.splice(i, 1); continue; } const im = CW_IMG[b.k][b.f]; lx.drawImage(im, X(b.x) - (im.width >> 1), Y(b.y) - (im.height >> 1)); }
  lx.fillStyle = '#dfe9ee'; for (let i = CW.st.length - 1; i >= 0; i--) { const s = CW.st[i]; s.t += dt; if (s.t > s.l) { CW.st.splice(i, 1); continue; } s.z += dt * 11; const u = s.t / s.l; if (u > .55 && Math.floor(s.t * 14) % 2) continue;
    const x = X(s.x + Math.sin(s.t * 4 + s.sw) * 1.5), y = Y(s.y) - Math.round(s.z); lx.fillRect(x, y, 1, 1); if (u < .5) lx.fillRect(x + (s.sw > 3 ? 1 : -1), y - 1, 1, 1); } }
{ const cg = crabGround; crabGround = function (t) { try { const now = performance.now(), dt = Math.min(.05, (now - (CW.lt || now)) / 1000); CW.lt = now; if (KC.on) C3 ? C3.water(dt) : crabWater(dt, t); } catch (e) { console.error(e); } return cg.apply(this, arguments); }; }
{ const cl0 = crabLoad; crabLoad = function () { return cl0.apply(this, arguments).then(r => { try { crabWaterBuild(); } catch (e) { console.error(e); } return r; }); }; }


/* ---------- (4 Dec QA) THE HUD IN BIG MOMENTS: one small watcher, classes on #phone only (no other file edited).
   bossCut  the Crab King fight (KC.on) and Blight's duel, monster and ending (blight.js BL.on): the quest scroll and the map button hide, as kraken.js
            (krCut) and smug.js (smCut) already do for theirs.
   seaFight at sea while a fight is on (naval.js hunters, the kraken, Isla's duel): the town's button row (shop, outfits, gifts, map) hides. ---------- */
(() => { const st = document.createElement('style');
  st.textContent = '#phone.bossCut #pqBtn,#phone.bossCut #mapBtn{display:none!important}#phone.seaFight #townHud .tpanel{display:none!important}'; document.head.appendChild(st);
  setInterval(() => { const ph = $('#phone'); if (!ph) return; const m = WL.me, sea = !!m && typeof SEA !== 'undefined' && m.loc === SEA;
    const boss = (typeof KC !== 'undefined' && KC.on) || (typeof BL !== 'undefined' && BL.on);
    const fight = sea && ((typeof NV !== 'undefined' && NV.foes && NV.foes.some(H => !H.sink && !H.gone)) || (typeof KRA !== 'undefined' && !!KRA.A) || (typeof SMG !== 'undefined' && !!SMG.duel));
    if (ph.classList.contains('bossCut') !== !!boss) ph.classList.toggle('bossCut', !!boss);
    if (ph.classList.contains('seaFight') !== !!fight) ph.classList.toggle('seaFight', !!fight); }, 250); })();
