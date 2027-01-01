/* ================= THE BLIGHT BOSS AND THE ENDING (2 Dec 2026, World Update 3, batch 6) =================
   rot.js calls ONE function when you walk up to Captain Blight on Rot Island:   window.blightBoss()   (pq 13; a promise-free start, it fades you away)
   PART 1, THE DUEL    his rotten dock, THE BLACK TIDE moored along it (a place of its own: assets/blight/dock.png). Blight in his TRUE FORM (hood off, the
                       rot on him) fights dirty: a CUTLASS SWEEP (a red arc of dots shows where; step out of it; the blade bites the planks and he is
                       open), ROT BOTTLES (rings show where they land; they burst into purple pools that burn), a PISTOL SHOT (a red line tracks you,
                       locks, flashes: step off it; he is open while he reloads), and from the second phase ROT CRAWLERS out of the pools. 12 hits, three
                       phases, a short cruel line between them. You can only hurt him while he is open; hit him otherwise and he parries.
   PART 2, THE MONSTER beaten, he drinks a jar of rot: the change (his own reveal frames), and a giant of rot (8-direction drawn art since 3 Dec:
                       assets/bosses/mon.png) leaps away into THE SKULL'S CRATER (assets/blight/pit.png). SLAMS that send out SHOCKWAVE RINGS (each
                       ring has a gap: be in it, or be far away), ROT TENDRILS out of the ground (bubbling rings first), a GRAB (a lane shows it; caught,
                       tap Hit to tear free before he squeezes). His fist sticks in the rock after a slam or a missed grab: hit it. 10 hits, two phases.
   THE END             down to a sliver, he rises for the killing blow: KING KARKOS bursts out of the ground behind him and pins him, PRINCE KORAL rises
                       out of the rot; the SEEING STONE blazes and burns the rot off him. A man again, ruined. Back on his dock, the ghosts of everyone he
                       tricked rise from the water, silent, and drag him under. You give the stone back to the King; he speaks; the Brinekin bow; light;
                       then window.pqRewardsShow (loot.js).
   LOSE                part 1: you wake on the dock (the duel again). Part 2: the crater again (part 2 only).
   THE SERVER          functions/blight.js: blStart (pq 13, the clock), blWin (pq 13 -> 14, at least BL_MIN after blStart; the rewards granted there).
                       In the lab on this computer blLocal stands in (no minimum).
   PICTURES            tools/make_blight.py -> assets/blight/ (dock, pit, their walk masks, people.png: Blight's true form front + side, the ruined man,
                       the ghosts from the survivors; monster.png: the stack's parts; blight.json). The King is crab.js's (crabFrame, stage 0; 8-direction art since 3 Dec), Koral is
                       crab.js bossArt('koral') (8-direction art), Wreck Reef's four ghosts are reef.js's own sheet. All of it fetched the first time blightBoss() runs.
   THE LAB             Sea menu: "Blight: duel", "Blight: monster", "Blight: King arrives", "Blight: ending"; window.blightLab(k). Frame cost: window.blCost(). */
const BLD = 100 + HALLS.length;
HALLS.push({k: 'bldock', name: "Blight's Dock", step: 'wood', door: [-999, -999], spawn: [240, 300, 'back'], out: true, spots: [], hint: ' ', back: [280, 436]});
const BDH = HALLS[BLD - 100];
const BLP = 100 + HALLS.length;
HALLS.push({k: 'blpit', name: 'The Crater', step: 'stone', door: [-999, -999], spawn: [240, 300, 'back'], out: true, spots: [], hint: ' ', back: [280, 436]});
const BPH = HALLS[BLP - 100];
const BL_MIN = 90;   // seconds from blStart to blWin (functions/blight.js MIN_MS: change both)
/* THE NUMBERS. Duel by phase [_, 1, 2, 3]; monster by phase [_, 1, 2]. Seconds; game pixels a second (you walk at 94). */
const BN = {hearts: 3, inv: 1.2, bHp: 12, mHp: 10,
  bWalk: [0, 58, 66, 74], bGap: [0, 1.3, 1.0, .75], sweepT: [0, .82, .68, .56], sweepR: 40, bOpen: [0, 1.25, 1.05, .9],
  botN: [0, 2, 3, 4], botFly: .85, poolR: 15, poolLife: [0, 6, 7, 8], throwOpen: [0, .85, .7, .6],
  aimT: [0, 1.0, .85, .72], aimLock: .38, reload: [0, 1.45, 1.25, 1.05], crawN: [0, 0, 3, 4], crawV: 52,
  mWalk: [0, 30, 40], mGap: [0, 1.35, .95], slamT: [0, 1.05, .85], slamLock: .7, stuck: [0, 1.75, 1.4], ringV: 150, ringMax: [0, 118, 150], ringN: [0, 1, 2], ringGap: .55,
  tendN: [0, 4, 6], tendWarn: [0, 1.0, .8], grabT: [0, 1.0, .85], grabHold: 1.35, grabTaps: 5};
const BL = {on: false, going: false, art: null, ok: false, J: null, P: null, cb: {}, from: null, ph: '', part: 1, t: 0, sub: 0, hp: 3, inv: 0, red: 0, flash: 0, fcol: '240,220,255', shake: 0, stop: 0,
  slow: 1, cam: null, view: 190, lock: false, fx: [], sp: [], AN: null, FX: null, bfx: 0, B: null, M: null, K: null, KO: null, G: [], jw: null, pools: [], bots: [], crawl: [], rings: [], tend: [], swing: null, hitAt: 0, say: null,
  bake: new Map(), q: [], next: null, lab: null, pend: false, won: false, ms: 0, msN: 0, msMax: 0, cuts: []};
const bTAU = Math.PI * 2, bAngd = (a, b) => ((a - b) % bTAU + bTAU * 1.5) % bTAU - Math.PI, bRnd = (a, b) => a + Math.random() * (b - a);
/* IN THE 3D WORLD (23 Dec 2026, w3fog.js BL3): the ground is not squashed there and the camera is turned. B3 = the 3D dock or crater is what you see (null: the flat one); bQ(v) = a squash of the flat picture
   (none there); bE(a, b) = this much there, that much on the flat picture; bB = the room a thing needs round its foot, for what may stand in front of it */
let B3 = null; const bQ = v => B3 ? 1 : v, bE = (a, b) => B3 ? a : b, bB = (k, x, y, l, u, r) => B3 ? {w3k: k, w3b: [x - l, y - u, l + (r || l), u + 6]} : {}, b3set = () => { B3 = window.BL3 && BL3.on() ? BL3 : null; MSQ = B3 ? 1 : .55; B3K = B3 ? .852 : 1; };
const blLab = () => typeof LABLOCAL !== 'undefined' && LABLOCAL;
const blS = () => (typeof PQ !== 'undefined' ? PQ.s | 0 : 0);

/* ---------- the server, or this computer standing in for it in the lab ---------- */
const BLL = (() => { try { return JSON.parse(localStorage.getItem('m2lab_blight') || 'null') || {}; } catch (e) { return {}; } })();
const blSave = () => { try { localStorage.setItem('m2lab_blight', JSON.stringify(BLL)); } catch (e) {} };
function blLocal(op) { const bad = m => { throw new Error(m); }, s = PQL.s | 0;
  if (op === 'blStart') { if (s < 13) bad('Not yet.'); if (s >= 14) bad('Already done.'); BLL.t = Date.now(); blSave(); return {s}; }
  if (op === 'blWin') { if (s >= 14) return {s, got: false}; if (s < 13) bad('Not yet.'); PQL.s = 14; pqSave(); BLL.t = 0; blSave(); return {s: 14, got: true}; }   // (the lab does not hold the fight to BL_MIN)
  bad('Unknown action.'); }
const blOp = op => blLab() ? Promise.resolve().then(() => blLocal(op)) : srv(op, {});

/* ---------- pictures: fetched the first time the fight is asked for ---------- */
function blLoad() {
  const bosses = () => typeof bossArt === 'function' ? Promise.all([bossArt('mon'), bossArt('koral'), bossArt('king')]) : 0;   // (crab.js lets the bosses' pictures go 5 s after a fight: a second visit fetches them again, or the giant, the King and Koral could not be seen)
  if (BL.art) return BL.art.then(bosses); const v = f => 'assets/blight/' + f;
  const R = (k, f) => IMG[k] ? 0 : load(k, f);
  const vj = f => fetch(v(f) + '?v=' + (typeof av === 'function' ? av(v(f)) : BUILD)).then(r => r.json());
  BL.art = Promise.all([vj('blight.json'), vj('anim.json'), vj('fx.json'), R('bl/anim', v('anim.png')), R('bl/fx', v('fx.png')),
    R('hall/bldock', v('dock.png')), R('hallw/bldock', v('dock-walk.png')), R('hall/blpit', v('pit.png')), R('hallw/blpit', v('pit-walk.png')),
    R('bl/people', v('people.png')), bosses(), R('reef/ghosts', 'assets/reef/ghosts.png'),   // (3 Dec: the giant and Koral are crab.js bossArt's 8-direction art now)
    typeof crabLoad === 'function' ? crabLoad() : 0, typeof krArt === 'function' ? krArt() : 0])
    .then(([J, JA, JF]) => { BL.J = J; blArt(JA, JF); const im = IMG['bl/people']; BL.P = {};
      for (const k in J.people) { const r = J.people[k], c = mk(r[2], r[3]); c.getContext('2d').drawImage(im, r[0], r[1], r[2], r[3], 0, 0, r[2], r[3]); BL.P[k] = c; }
      for (const k of ['b/side', 'b/sidep']) { const s = BL.P[k], c = mk(s.width, s.height), x = c.getContext('2d'); x.translate(s.width, 0); x.scale(-1, 1); x.drawImage(s, 0, 0); BL.P[k + 'L'] = c; }   // (his left: the mirror)
      for (const k of Object.keys(BL.P)) BL.P[k + '!'] = blWhite(BL.P[k]);                                                                                          // (the white of a hit)
      const g = IMG['reef/ghosts']; for (const [k, r] of [['g/capt', [0, 0, 29, 36]], ['g/deck', [60, 0, 26, 31]], ['g/nav', [114, 0, 24, 31]], ['g/bosun', [164, 0, 22, 31]]]) { const c = mk(r[2], r[3]); c.getContext('2d').drawImage(g, r[0], r[1], r[2], r[3], 0, 0, r[2], r[3]); BL.P[k] = c; }
      if (typeof C_POSE !== 'undefined') Object.assign(C_POSE, {blRise: {b: 6, L: ['up', 0], R: ['up', 0], dz: 1}, blPin: {b: 6, L: ['slam', 0], R: ['slam', 0]}});   // (the King with the stone gone from his crown)
      for (const H of [BDH, BPH]) { H.g = null; hallGrid(H); H.m0 = H.m.slice(); }
      BL.ok = true; })
    .catch(e => { BL.art = null; throw e; });
  return BL.art;
}
/* (3 Dec, his note "i need him animated ... everything to feel custom made") HIS FRAMES (anim.png, tools/make_blight_anim.py: idle, walk 3 ways, the
   cutlass / bottle / pistol moves, parry, hurt, kneel, drink; the side ones mirrored here for his left) and THE DUEL'S EFFECTS (fx.png,
   tools/make_blight_fx.py: rot bugs, bottle, splash, shards, puddles, bubbles, muzzle flash, smoke, sight mark, stuck blade, gash, spark, glyph) */
function blArt(JA, JF) {
  const cut = (img, x, y, w, h) => { const c = mk(w, h); c.getContext('2d').drawImage(img, x, y, w, h, 0, 0, w, h); return c; };
  const flip = s => { const c = mk(s.width, s.height), x = c.getContext('2d'); x.translate(s.width, 0); x.scale(-1, 1); x.drawImage(s, 0, 0); return c; };
  const im = IMG['bl/anim'], cw = JA.cell[0], ch = JA.cell[1], cols = JA.cols; BL.AN = {}; BL.anc = JA.anchor;
  for (const k in JA.frames) { BL.AN[k] = JA.frames[k].map(i => cut(im, (i % cols) * cw, Math.floor(i / cols) * ch, cw, ch)); if (/_s$/.test(k)) BL.AN[k.slice(0, -1) + 'l'] = BL.AN[k].map(flip); }
  const fi = IMG['bl/fx']; BL.FX = {}; BL.bub = JF.bubbles;
  for (const k in JF.spr) { BL.FX[k] = JF.spr[k].map(r => ({c: cut(fi, r[0], r[1], r[2], r[3]), ax: r[4], ay: r[5]})); if (/^(bug_|rubble$)/.test(k)) BL.FX[k + 'L'] = BL.FX[k].map(f => ({c: flip(f.c), ax: f.c.width - 1 - f.ax, ay: f.ay})); }
}
const BL_WH = new WeakMap(); function blWh(c) { let w = BL_WH.get(c); if (!w) { w = blWhite(c); BL_WH.set(c, w); } return w; }
/* SPRITE PARTICLES (bottle wisps, shards, splinters, the splash, flash, smoke, sparks, impacts): {k, x, y, z, vx, vy, vz, g, t, l, fps} */
function bSp(k, x, y, z, o) { if (!BL.FX || !BL.FX[k] || BL.sp.length > 140) return; BL.sp.push(Object.assign({k, x, y, z: z || 0, vx: 0, vy: 0, vz: 0, g: 0, t: 0, l: .4, fps: 0, sort: k === 'splash' || k === 'impact'}, o || {})); }
/* (24 Dec 2026, p3d.js) in the 3D world every bit flies by itself, really there: what was thrown since the last picture is handed over. Only the star of a parry stays on the glass, it is in front of the two of you */
const bP3 = () => !!(B3 && window.P3 && P3.on()), bC3 = {shard: [[143, 230, 200], [232, 226, 207], [63, 154, 134], [176, 104, 236]], splinter: [[78, 60, 46], [107, 84, 64], [160, 124, 88]], wisp: [[178, 92, 255], [226, 176, 255], [108, 42, 142]]};
function bSp3(p) { const C = bC3[p.k], c = C && C[Math.random() * C.length | 0], z = Math.max(1, p.z);
  if (p.k === 'wisp') P3.part(p.x, p.y, z, {vx: p.vx, vy: p.vz * .6, g: 0, l: .6, f: .3, s: 2, c, em: 1, soft: 1});
  else if (C) P3.part(p.x, p.y, z, {vx: p.vx, vy: p.vz, vz: p.vy, g: p.g, b: 1, l: p.l + .5, f: .25, s: Math.random() < .45 ? 2 : 1, c});
  else if (p.k === 'spark') P3.burst(p.x, p.y, z, 8, {c: [[255, 255, 255], [255, 224, 130], [226, 190, 255]], v: 90, up: 80, l: .35, em: 1});
  else if (p.k === 'impact') { P3.burst(p.x, p.y, 1, 9, {c: P3.PAL.earth, v: 60, up: 90, l: .7}); P3.burst(p.x, p.y, 1, 4, {c: [[255, 214, 110]], v: 70, up: 60, l: .3, em: 1}); }
  return !(p.k === 'spark' && p.z >= 10); }
function bFx3(p) { const c = [1, 3, 5].map(i => parseInt(p.c.slice(i, i + 2), 16)), lit = /^(rot|light|spark|bubble)$/.test(p.k), dust = p.k === 'dust' && p.s > 1; return P3.part(p.x, p.y, Math.max(1, p.z), {vx: p.vx, vy: p.vz, vz: p.vy, g: p.g, b: p.g > 60 && !dust ? 1 : 0, l: p.l + .2, f: .3, s: p.s, c, em: lit && c[0] + c[2] > 200 ? 1 : 0, soft: dust ? 1 : 0, grow: dust ? 2 : 0, drag: dust ? 1.5 : 0}); }
function bSpDraw(dt) { if (bP3()) for (let i = BL.sp.length - 1; i >= 0; i--) { const p = BL.sp[i]; if (!p.d3) { p.d3 = 1; if (bSp3(p)) { BL.sp[i] = BL.sp[BL.sp.length - 1]; BL.sp.pop(); } } }
  if (B3) B3.pen(); for (let i = BL.sp.length - 1; i >= 0; i--) { const p = BL.sp[i]; p.t += dt; if (p.t >= p.l) { BL.sp[i] = BL.sp[BL.sp.length - 1]; BL.sp.pop(); continue; }
    p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.vz -= p.g * dt; if (p.z < 0 && p.g) { p.z = 0; p.vz = -p.vz * .25; p.vx *= .4; p.vy *= .4; if (p.stop) { p.vx = p.vy = p.vz = 0; p.g = 0; } }
    const F = BL.FX[p.k], i0 = p.fps ? Math.floor(p.t * p.fps + (p.f0 || 0)) % F.length : Math.min(F.length - 1, Math.floor(p.t / p.l * F.length)), f = F[i0];
    if (p.sort || (p.fade && p.t > p.l * .6 && ((Math.floor(p.x) + Math.floor(p.y)) & 1))) continue;
    if (B3) { const q = B3.dot(p.x, p.y, p.z); lx.drawImage(f.c, q[0] - f.ax, q[1] - f.ay); continue; }
    lx.drawImage(f.c, Math.round(X(p.x)) - f.ax, Math.round(Y(p.y) - p.z) - f.ay); } }
function blWhite(s) { const c = mk(s.width, s.height), x = c.getContext('2d'); x.drawImage(s, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#ffffff'; x.fillRect(0, 0, c.width, c.height); return c; }

/* ---------- small pictures drawn here once (his icon recipe: a dark outline, flat colours) ---------- */
const BK = '#01032e';
const BSP = (() => { const P = {K: BK, g: '#a87a34', G: '#e0b060', b: '#6a4a20', W: '#eef4ff', s: '#9aa4b8', w: '#5a3a22', R: '#e43b44', r: '#9e2835', V: '#b25cff', v: '#6c2a8e', u: '#3a1450', E: '#f4d8ff', c: '#8a5a32', e: '#e8b8ff'};
  const o = {
    cut: pxIcon(['.KK..........', 'KgGKKKKKKKKK.', 'KbgKWWWWWWWWK', 'KgGKsssssssK.', '.KK.KKKKKKK..'], P),                                  // the cutlass (blade to the right)
    gun: pxIcon(['.KKKKKKKK', 'KwwsssssK', 'KwwKKKKK.', 'KwK......', '.K.......'], P),                                                        // the pistol (muzzle to the right)
    bot: pxIcon(['.KK.', 'KRrK', 'KVvK', 'KEVK', 'KVvK', '.KK.'], P),                                                                         // a rot bottle, red wax
    jar: pxIcon(['.KKKKK.', 'KcccccK', '.KKKKK.', 'KVVEVVK', 'KVVVVvK', 'KvVVVvK', 'KuvvvuK', '.KKKKK.'], P),                                 // the jar of rot
    cr0: pxIcon(['..K...K..', '.KuK.KuK.', 'KuvvvvvuK', 'KvVeVeVvK', 'KuvvvvvuK', '.K.K.K.K.'], P),                                         // a rot crawler (two steps)
    cr1: pxIcon(['.K.....K.', '..KuKuK..', 'KuvvvvvuK', 'KvVeVeVvK', 'KuvvvvvuK', 'K.K...K.K'], P),
    crD: pxIcon(['.........', '.........', '.KuuKuuK.', 'KuvvvvvuK', '.KKKKKKK.'], P),
    shard: [pxIcon(['KK', 'KE'], P), pxIcon(['K.', 'VK'], P)],
  };
  const rot90 = (s, cw) => { const c = mk(s.height, s.width), x = c.getContext('2d'); x.translate(cw ? s.height : 0, cw ? 0 : s.width); x.rotate(cw ? Math.PI / 2 : -Math.PI / 2); x.drawImage(s, 0, 0); return c; };
  const flip = s => { const c = mk(s.width, s.height), x = c.getContext('2d'); x.translate(s.width, 0); x.scale(-1, 1); x.drawImage(s, 0, 0); return c; };
  o.cutL = flip(o.cut); o.cutU = rot90(o.cut, false); o.cutD = rot90(o.cut, true); o.gunL = flip(o.gun); o.gunD = rot90(o.gun, true);
  return o; })();
const BFX = {   // particles: [colours], size
  rot: ['#3a1450', '#6c2a8e', '#a454d8'], spark: ['#ffffff', '#f4d8ff', '#ffd25e'], wood: ['#4e3c2e', '#6b5440', '#8a6a50'], dust: ['#5a5068', '#3a3448', '#8a8098'],
  glass: ['#8fe6c8', '#e8e2cf', '#3f9a86'], rock: ['#3a3448', '#5a5068', '#8a8098'], drop: ['#e8fbff', '#7fd0d8', '#3f9aa8'], light: ['#ffffff', '#eabcff', '#c080ff'], bubble: ['#c080ff', '#eabcff', '#6c2a8e']};
function bFx(k, x, y, z, vx, vy, vz, l, g, s) { if (BL.fx.length < 180) BL.fx.push({k, c: BFX[k][(Math.random() * 3) | 0], x, y, z, vx, vy, vz, t: 0, l, g: g == null ? 260 : g, s: s || 1}); }
function bBurst(k, x, y, z, n, sp, up, s) { for (let i = 0; i < n; i++) { const a = Math.random() * bTAU, v = sp * (.35 + Math.random() * .65); bFx(k, x, y, z, Math.cos(a) * v, Math.sin(a) * v * bQ(.6), up * (.4 + Math.random() * .6), .5 + Math.random() * .5, null, s); } }
function bFxDraw(dt) { if (bP3()) { for (const p of BL.fx) bFx3(p); BL.fx.length = 0; return; } if (B3) B3.pen(); for (let i = BL.fx.length - 1; i >= 0; i--) { const p = BL.fx[i]; p.t += dt; if (p.t >= p.l) { BL.fx[i] = BL.fx[BL.fx.length - 1]; BL.fx.pop(); continue; }
    p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.vz -= p.g * dt; if (p.z < 0) { p.z = 0; p.vz = -p.vz * .3; p.vx *= .5; p.vy *= .5; }
    const s = p.s > 1 && p.t > p.l * .6 ? p.s - 1 : p.s; lx.fillStyle = p.c; if (B3) { const q = B3.dot(p.x, p.y, p.z); lx.fillRect(q[0] - (s >> 1), q[1] - (s >> 1), s, s); continue; } lx.fillRect(X(p.x) - (s >> 1), Y(p.y) - Math.round(p.z) - (s >> 1), s, s); } }

/* ---------- sounds: the game's own synth ---------- */
SFX.bl_shing = () => { tone(2400, .4, {type: 'sawtooth', vol: .04, to: 3200}); hiss(.35, {vol: .07, hp: 3600, att: .02}); tone(1200, .5, {type: 'triangle', vol: .04, at: .05}); };
SFX.bl_slash = () => { hiss(.22, {vol: .16, bp: 2200, att: .04}); tone(900, .16, {type: 'sawtooth', vol: .04, to: 300}); };
SFX.bl_bite = () => { tone(140, .18, {type: 'triangle', vol: .2, to: 70}); hiss(.12, {vol: .12, bp: 1400}); tone(1600, .2, {type: 'triangle', vol: .04, at: .02}); };
SFX.bl_parry = () => { tone(1760, .35, {type: 'triangle', vol: .09}); tone(2640, .25, {type: 'sine', vol: .05}); hiss(.06, {vol: .1, hp: 4000}); };
SFX.bl_throw = () => { hiss(.18, {vol: .06, bp: 1200, att: .06}); };
SFX.bl_smash = () => { [2600, 3100, 3700].forEach((f, i) => tone(f, .08, {type: 'triangle', vol: .04, at: i * .03})); hiss(.2, {vol: .1, hp: 3000}); tone(220, .4, {type: 'sine', vol: .05, to: 140, at: .05}); };
SFX.bl_sizzle = () => { hiss(.6, {vol: .05, bp: 2600, att: .1}); };
SFX.bl_cock = () => { tone(900, .03, {type: 'square', vol: .05}); tone(600, .04, {type: 'square', vol: .05, at: .09}); };
SFX.bl_bang = () => { tone(90, .5, {type: 'triangle', vol: .32, to: 32}); hiss(.5, {vol: .3, lp: 2400}); hiss(.08, {vol: .2, hp: 3000}); };
SFX.bl_reload = () => { for (let i = 0; i < 3; i++) tone(500 + i * 40, .04, {type: 'square', vol: .03, at: i * .18}); };
SFX.bl_laugh = () => { for (let i = 0; i < 4; i++) tone(150 - i * 8, .12, {type: 'sawtooth', vol: .05, to: 120 - i * 8, at: i * .17}); };
SFX.bl_hit = () => { tone(180, .14, {type: 'square', vol: .08, to: 90}); hiss(.08, {vol: .1, bp: 1800}); };
SFX.bl_crawl = () => { tone(300, .1, {type: 'sawtooth', vol: .03, to: 180}); hiss(.08, {vol: .03, bp: 2400}); };
SFX.bl_squish = () => { tone(220, .12, {type: 'sine', vol: .07, to: 80}); hiss(.1, {vol: .06, lp: 900}); };
/* his voice under his lines: a low murmur (a gentleman once; cold now) | the monster's: deep, torn */
SFX.bl_voice = () => { for (let i = 0; i < 4; i++) tone(98 + Math.random() * 30, .12 + Math.random() * .1, {type: 'triangle', vol: .05, at: i * .2, to: 88}); hiss(.7, {vol: .02, bp: 500, att: .2}); };
SFX.bl_mvoice = () => { tone(41, 1.4, {type: 'sawtooth', vol: .1, vib: [6, 2]}); tone(43, 1.4, {type: 'sawtooth', vol: .08, vib: [5, 2]}); tone(62, 1.2, {type: 'square', vol: .03, vib: [9, 4]}); hiss(1.1, {vol: .07, bp: 220, att: .1}); };
SFX.bl_gulp = () => { for (let i = 0; i < 3; i++) tone(180 - i * 15, .12, {type: 'sine', vol: .08, to: 90, at: i * .32}); };
SFX.bl_beat = () => { tone(52, .14, {type: 'sine', vol: .24, to: 38}); tone(48, .16, {type: 'sine', vol: .18, to: 34, at: .2}); };
SFX.bl_change = () => { tone(36, 3, {type: 'sawtooth', vol: .14, to: 28}); tone(73, 2.4, {type: 'square', vol: .04, to: 55}); hiss(2.6, {vol: .12, lp: 500, att: 1.2}); [233, 277, 311].forEach((f, i) => tone(f, 2.4, {type: 'sine', vol: .03, at: .4 + i * .3, to: f * .5})); };
SFX.bl_roar = () => { tone(70, 1.6, {type: 'sawtooth', vol: .16, to: 36, vib: [11, 10]}); tone(104, 1.3, {type: 'square', vol: .06, to: 50, vib: [13, 12]}); hiss(1.5, {vol: .14, bp: 520, att: .08}); tone(36, 1.7, {type: 'triangle', vol: .2, to: 28}); };
SFX.bl_step = () => { tone(52, .12, {type: 'triangle', vol: .12, to: 34}); hiss(.07, {vol: .04, lp: 380}); };
SFX.bl_raise = () => { tone(90, .6, {type: 'sawtooth', vol: .06, to: 220}); hiss(.5, {vol: .04, bp: 800, att: .25}); };
SFX.bl_slam = () => { tone(80, .6, {type: 'triangle', vol: .34, to: 26}); tone(44, .9, {type: 'sine', vol: .32, to: 22}); hiss(.5, {vol: .22, lp: 800}); hiss(.14, {vol: .12, hp: 2600, at: .02}); };
SFX.bl_ring = () => { hiss(.8, {vol: .08, bp: 900, att: .05}); tone(150, .7, {type: 'sawtooth', vol: .04, to: 60}); };
SFX.bl_bubble = () => { for (let i = 0; i < 3; i++) tone(200 + Math.random() * 200, .06, {type: 'sine', vol: .03, to: 420, at: i * .09}); };
SFX.bl_tendril = () => { tone(120, .35, {type: 'sawtooth', vol: .1, to: 260}); hiss(.3, {vol: .12, bp: 1100, att: .02}); };
SFX.bl_grab = () => { tone(60, .5, {type: 'sawtooth', vol: .14, to: 40}); hiss(.3, {vol: .1, lp: 600}); };
SFX.bl_squeeze = () => { tone(70, .6, {type: 'sawtooth', vol: .1, to: 50, vib: [18, 8]}); hiss(.5, {vol: .08, bp: 400}); };
SFX.bl_fall = () => { hiss(1.2, {vol: .14, bp: 600, att: 1}); tone(300, 1.1, {type: 'sine', vol: .05, to: 80}); };
SFX.bl_quake = () => { tone(36, 1.4, {type: 'sawtooth', vol: .1, to: 52, vib: [9, 5]}); tone(28, 1.5, {type: 'sine', vol: .2, to: 24}); hiss(1.3, {vol: .08, lp: 260, att: .4}); };
SFX.bl_burst = () => { tone(60, 1.1, {type: 'triangle', vol: .34, to: 22}); tone(36, 1.4, {type: 'sine', vol: .32, to: 20}); hiss(.9, {vol: .26, lp: 900}); hiss(.3, {vol: .14, hp: 2600, at: .04}); };
SFX.bl_blaze = () => { tone(1760, 2.6, {type: 'sine', vol: .04, vib: [7, 12]}); [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 3 - i * .3, {type: 'triangle', vol: .05, at: i * .18})); hiss(2.8, {vol: .08, hp: 4200, att: 1.4}); tone(55, 3, {type: 'sawtooth', vol: .08, to: 110}); };
SFX.bl_burn = () => { hiss(1.6, {vol: .16, bp: 1800, att: .3}); tone(220, 1.4, {type: 'sawtooth', vol: .05, to: 880}); };
SFX.bl_ghost = () => { tone(220, 3, {type: 'sine', vol: .03, vib: [4, 6], to: 208}); tone(330, 2.6, {type: 'sine', vol: .02, vib: [3, 5], at: .4}); hiss(2.6, {vol: .03, bp: 1200, att: 1.4}); };
SFX.bl_drone = () => { tone(36.7, 6, {type: 'sawtooth', vol: .04, to: 34.6}); tone(55, 6, {type: 'triangle', vol: .04}); hiss(6, {vol: .03, lp: 240, att: 3}); };
SFX.bl_drag = () => { hiss(2.2, {vol: .12, lp: 900, att: .4}); tone(80, 2, {type: 'sine', vol: .12, to: 40}); for (let i = 0; i < 10; i++) tone(160 + Math.random() * 260, .07, {type: 'sine', vol: .04, to: 520, at: .5 + i * .18}); };
SFX.bl_king = () => { tone(55, 1.6, {type: 'triangle', vol: .12}); tone(82.4, 1.5, {type: 'triangle', vol: .07, at: .05}); tone(110, 1.4, {type: 'sine', vol: .05, at: .1, vib: [4, 1.5]}); hiss(1.2, {vol: .03, lp: 300, att: .5}); };
SFX.bl_set = () => { tone(220, .14, {type: 'triangle', vol: .12, to: 150}); [1568, 2093, 2637, 3136].forEach((f, i) => tone(f, .7, {type: 'sine', vol: .06, at: .05 + i * .08})); };
SFX.bl_light = () => { [262, 330, 392, 523, 659, 784, 1047].forEach((f, i) => tone(f, 3.4 - i * .25, {type: 'triangle', vol: .055, at: i * .2})); tone(1568, 2.6, {type: 'sine', vol: .04, at: 1.4}); hiss(3.4, {vol: .05, hp: 5200, att: 1.6}); };
SFX.bl_creak = () => { const f = bRnd(70, 110); tone(f, .5, {type: 'sawtooth', vol: .035, to: f * 1.35, vib: [23, 5]}); tone(f * 2.02, .35, {type: 'square', vol: .012, to: f * 2.6, at: .08}); hiss(.4, {vol: .02, bp: 700, att: .15}); };   // (the burning dock and the ship's timbers groan)
/* (4 Dec) the monster beaten: his scream (layered, echoing), his breath and coughs, his weak voice, the ghosts' voice, a bell, the wind */
SFX.bl_scream = () => { tone(180, 2.2, {type: 'sawtooth', vol: .12, to: 90, vib: [14, 18]}); tone(262, 2, {type: 'square', vol: .05, to: 130, vib: [11, 14], at: .05}); tone(72, 2.4, {type: 'sawtooth', vol: .12, to: 40, vib: [7, 6]}); hiss(2.2, {vol: .14, bp: 900, att: .1}); [.35, .7, 1.05].forEach((d, i) => tone(170 - i * 20, 1.4, {type: 'sawtooth', vol: .04 / (i + 1), to: 80, vib: [12, 14], at: d})); };
SFX.bl_wheeze = () => { hiss(.7, {vol: .06, bp: 1400, att: .3}); hiss(.5, {vol: .04, bp: 900, at: .75, att: .2}); };
SFX.bl_cough = () => { for (let i = 0; i < 3; i++) { hiss(.09, {vol: .09, bp: 700, at: i * .22}); tone(120 - i * 10, .08, {type: 'triangle', vol: .05, at: i * .22, to: 80}); } };
SFX.bl_weak = () => { for (let i = 0; i < 3; i++) tone(92 + Math.random() * 16, .16 + Math.random() * .1, {type: 'triangle', vol: .03, at: i * .3, to: 80}); hiss(.9, {vol: .025, bp: 1200, att: .4}); };
SFX.bl_gvoice = () => { tone(330, 1.2, {type: 'sine', vol: .025, vib: [3, 5], to: 300}); tone(495, 1, {type: 'sine', vol: .015, at: .1, vib: [3, 4]}); hiss(1, {vol: .02, bp: 2000, att: .5}); };
SFX.bl_bell = () => { tone(523, 4, {type: 'sine', vol: .07}); tone(1046, 3, {type: 'sine', vol: .03}); tone(1569, 2.4, {type: 'triangle', vol: .012}); };
SFX.bl_wind = () => { hiss(6, {vol: .05, bp: 500, att: 2}); tone(55, 6, {type: 'sine', vol: .04}); };
SFX.bl_splash = () => { hiss(.6, {vol: .16, lp: 1400, att: .02}); tone(140, .4, {type: 'sine', vol: .1, to: 60}); };
TUNES.blight = {bpm: 140, step: .5, vol: .46, leadType: 'square',
  lead: SEQ('D4 - F4 A4 - D5 - C5  A4 - G4 F4 - E4 - -  D4 - F4 A4 - D5 - E5  F5 - E5 D5 - C#5 - -  Bb4 - - A4 - G4 - F4  G4 - - F4 - E4 - D4  E4 - F4 G4 - A4 - Bb4  A4 - - - C#4 - - -'),
  bass: SEQ('D2 D2 - D2 A1 - D2 -  D2 D2 - D2 A1 - C2 -  D2 D2 - D2 A1 - D2 -  D2 D2 - D2 A1 - A1 -  Bb1 Bb1 - Bb1 F2 - Bb1 -  G1 G1 - G1 D2 - G1 -  C2 C2 - C2 G1 - C2 -  A1 A1 - A1 E2 - A1 -'),
  drum: SEQ('k - h k s - h -  k - h k s h s h')};
TUNES.blight3 = Object.assign({}, TUNES.blight, {bpm: 158, drum: SEQ('k h h k s h k h  k h k h s h s s')});
TUNES.blmon = {bpm: 152, step: .5, vol: .5, leadType: 'sawtooth',
  lead: SEQ('C4 - C4 Eb4 - C4 - G3  C4 - C4 F4 - Eb4 D4 -  C4 - C4 Eb4 - G4 - Ab4  G4 - F4 Eb4 - D4 - -  C5 - - Bb4 - Ab4 - G4  Ab4 - - G4 - F4 Eb4 -  D4 - Eb4 F4 - G4 - Ab4  G4 - - - B3 - - -'),
  bass: SEQ('C2 C2 - C2 C2 - C2 -  C2 C2 - C2 Ab1 - Bb1 -  C2 C2 - C2 C2 - C2 -  G1 G1 - G1 G1 - B1 -  Ab1 Ab1 - Ab1 Ab1 - Ab1 -  F1 F1 - F1 F1 - G1 -  Eb2 Eb2 - Eb2 D2 - D2 -  G1 G1 - G1 G1 G1 B1 -'),
  drum: SEQ('k h s k k h s h  k h s k k s s s')};
TUNES.blmon2 = Object.assign({}, TUNES.blmon, {bpm: 172});
/* (4 Dec, Chris: "somber music when blight is dying and is talking ... victorious but calm music when talking to the 2 crabs and giving the stone back")
   BLSAD: D minor, slow and sparse, a lonely triangle lead; halfway through, a sea-shanty phrase of his old life, slowed and broken off. No drums.
   BLCALM: G major, a noble, gentle melody over a harp-like rolling bass; BLCALM2 the same, fuller and higher, from the moment the Stone is home. */
TUNES.blsad = {bpm: 56, step: .5, vol: .4, leadType: 'triangle',
  lead: SEQ('A4 - - - F4 - - -  E4 - - D4 - - - -  - - - - - - - -  F4 - - - E4 - D4 -  C#4 - - - - - - -  - - - - - - - -  D4 - - A4 - - - -  G4 - F4 - E4 - - -  ' +
    'D4 - D4 - D4 - D4 -  D4 - F4 - A4 - - -  C4 - C4 - C4 - - -  C4 - E4 - G4 - - -  - - - - - - - -  Bb4 - - - A4 - - -  G4 - - - - E4 - -  D4 - - - - - - -  - - - - - - - -'),
  bass: SEQ('D2 - - - - - - -  A1 - - - - - - -  Bb1 - - - - - - -  F2 - - - - - - -  A1 - - - - - - -  E2 - - - A1 - - -  D2 - - - - - - -  Bb1 - - - C2 - - -  ' +
    'D2 - - - - - - -  D2 - - - - - - -  C2 - - - - - - -  C2 - - - - - - -  G1 - - - - - - -  Bb1 - - - - - - -  A1 - - - - - - -  D2 - - - - - - -  - - - - - - - -'),
  drum: SEQ('- - - - - - - -')};
TUNES.blcalm = {bpm: 76, step: .5, vol: .38, leadType: 'triangle',
  lead: SEQ('D5 - - - B4 - - -  G4 - A4 - B4 - - -  C5 - - - E5 - D5 -  B4 - - - - - - -  A4 - - - B4 - C5 -  D5 - - - G5 - - -  F#5 - E5 - D5 - C5 -  B4 - - - - - - -  ' +
    'E5 - - - D5 - C5 -  B4 - - - G4 - - -  C5 - - - A4 - - -  D5 - - - - - - -  G5 - - - F#5 - E5 -  D5 - - - B4 - D5 -  C5 - B4 - A4 - - -  G4 - - - - - - -'),
  bass: SEQ('G2 D3 G3 B3 G3 D3 G2 -  G2 D3 G3 B3 G3 D3 G2 -  C3 G3 C4 E4 C4 G3 C3 -  G2 D3 G3 B3 G3 D3 G2 -  D3 A3 D4 F#4 D4 A3 D3 -  G2 D3 G3 B3 G3 D3 G2 -  C3 G3 C4 E4 D3 A3 D4 F#4  G2 D3 G3 B3 G3 - - -  ' +
    'C3 G3 C4 E4 C4 G3 C3 -  G2 D3 G3 B3 G3 D3 G2 -  A2 E3 A3 C4 A3 E3 A2 -  D3 A3 D4 F#4 D4 A3 D3 -  E3 B3 E4 G4 E4 B3 E3 -  B2 F#3 B3 D4 B3 F#3 B2 -  C3 G3 C4 E4 D3 A3 D4 F#4  G2 D3 G3 B3 D4 - - -'),
  drum: SEQ('- - - - - - - -')};
TUNES.blcalm2 = Object.assign({}, TUNES.blcalm, {vol: .5, lead: TUNES.blcalm.lead.map(n => n === '-' ? n : n.replace(/(\d)$/, d => String(Math.min(6, +d + 1)))), leadType: 'triangle'});
TUNES.blend = {bpm: 72, step: .5, vol: .42, leadType: 'triangle',
  lead: SEQ('G4 - - B4 - - D5 -  C5 - - B4 - - A4 -  G4 - - B4 - - D5 -  E5 - - - D5 - - -  C5 - - E5 - - G5 -  F#5 - - E5 - - D5 -  C5 - - B4 - - A4 -  G4 - - - - - - -'),
  bass: SEQ('G2 - - - D3 - - -  A2 - - - E3 - - -  G2 - - - D3 - - -  C3 - - - G2 - - -  A2 - - - E3 - - -  D3 - - - A2 - - -  C3 - - - D3 - - -  G2 - - - - - - -'),
  drum: SEQ('- - - - - - - -')};

/* ---------- THE LINES (his: a charming gentleman once, cruel now) ---------- */
const BL_INTRO = ['So. The errand runner crosses the fog.', 'I gave you a ship, a purpose, and a quiet death. You refused all three.', 'That stone is mine. I will take it from your cold hands.'];
const BL_TAUNT = {2: 'You hit like a deckhand. Dance, then.', 3: 'Every soul in that sea was a fool like you. They all ended the same.'};
const BL_BEATEN = ['No... Not to you. Never to you.', 'If the rot wants me... let it have all of me.'];
const BL_MON = {1: 'GIVE ME... THE STONE.', 2: 'IT. IS. MINE.'};
const BL_LAST = 'I only wanted to live.';
const BL_KING = ['The Seeing Stone. Returned by the hand that freed us.', 'Twice you have broken his rot. Once in me. Once in him.', 'Rise, friend of the deep. The Brinekin bow to you.'];
/* (4 Dec, Chris: "an intimate moment between the player and Blight ... feel sorry for Blight a little bit") his last words; the ghosts' (who speaks: END_G index) */
const BL_DYING = ['...It burns... it always burned.', 'I only wanted... a little more time.', 'The rot took my crew first. Then my ship. Then... me.', 'Every bottle... I told myself... the next one would be the last.', "Tell them... I'm sorry."];
const BL_GHOSTS = [[0, 'Leave him to us now.'], [2, 'He sent us to that rock, one by one.'], [0, 'But we know what the rot does to a man.'], [0, "Rest now, Blight. There's no stone where we're going."]];
const BL_SEEN = 'm2blIntro';
const blSeen = () => { try { return localStorage.getItem(BL_SEEN) === '1'; } catch (e) { return false; } };

/* ================= STARTING, LEAVING ================= */
function blightBoss() {
  const m = WL.me; if (!m || BL.on || BL.going || scene !== scenes.town) return false;
  if (blS() < 13) { wlSay('Not yet.', 'bad'); return false; }
  if (blS() >= 14 && !BL.lab) { wlSay('He is gone.', 'bad'); return false; }
  BL.going = true; BL.cb = {}; BL.from = blFrom(m);
  const xf = $('#xfade'); xf.classList.add('on'); m.path = []; m.todo = null; m.walk = false; WL.sel = null; wlMenu();
  const lab = BL.lab; const start = lab && lab !== 'duel' ? Promise.resolve({}) : blOp('blStart');
  ldWait(Promise.all([blLoad(), start]), {full: true, max: 40000, live: () => scene === scenes.town && WL.me === m}).then(() => { BL.going = false; if (!WL.me || scene !== scenes.town) { xf.classList.remove('on'); return; }
      if (BL.from.loc < 0) BDH.back = BPH.back = [BL.from.x, BL.from.y]; BL.next = lab === 'monster' ? 'drop' : lab === 'king' ? 'pin' : lab === 'ending' ? 'end' : lab === 'defeat' || lab === 'ghosts' || lab === 'jetty' ? lab : 'intro'; BL.lab = null;
      WL.fading = false; BL.on = true; wlDoor(/^(drop|pin|defeat|ghosts)$/.test(BL.next) ? BLP : BLD); },
    e => { BL.going = false; BL.lab = null; xf.classList.remove('on'); if (e.left) return; console.warn('blight', e); wlSay(ldWhy(e, 'The dock is not loading. Try again.'), 'bad'); });
  return true;
}
window.blightBoss = blightBoss;
BDH.enter = () => { $('#hallLine').textContent = ''; blEnter(BLD); };
BPH.enter = () => { $('#hallLine').textContent = ''; blEnter(BLP); };
function blEnter(loc) { const k = BL.next || 'intro'; BL.next = null; if (!BL.on) return; BL.part = loc === BLP ? 2 : 1;
  for (const H of [BDH, BPH]) if (H.m0) H.m.set(H.m0); b3set();
  BL.rub = null; BL.fx.length = 0; BL.sp.length = 0; BL.pools.length = 0; BL.bots.length = 0; BL.crawl.length = 0; BL.rings.length = 0; BL.tend.length = 0; BL.cuts.length = 0; BL.swing = null; BL.grab = null;
  BL.out = 0; BL.bw = 0; /* or a second ending would never leave the white */ BL.closeS = false; BL.shake = 0; BL.stop = 0; BL.slow = 1; BL.flash = 0; BL.red = 0; BL.cam = null; BL.hp = BN.hearts; BL.inv = 0; BL.say = null; sayOff();
  if (k === 'intro' || k === 'duel') blDuelReset(k === 'intro');
  else if (k === 'drop') blMonReset(true);
  else if (k === 'pin') { blMonReset(false); BL.M.lift = 0; BL.M.pose = 'down'; BL.M.hp = 1; blPinStart(); }
  else if (k === 'end') blEndStart();
  else if (k === 'crash') { blDuelReset(true); blCrashStart(); }
  else if (k === 'defeat') { blMonReset(false); BL.M.hp = 1; BL.M.lift = 0; blFallStart(); }
  else if (k === 'ghosts') { blMonReset(false); BL.M.lift = 0; blFallStart(); blFallSkip(); }
  else if (k === 'jetty') blJettyStart(); }
function blOut() {   // leaving, however it happens: nothing of it is left on the screen or in memory
  if (!BL.on) return; BLH.on = false; BLH.ph = ''; BLH.hide = false; if (BL.bfx && window.bossFx && bossFx.on) bossFx.stop(true); BL.bfx = 0; sayOff(); BL.on = false; B3 = null; MSQ = .55; B3K = 1; if (WL.me) WL.me.dk3 = null; BL.ph = ''; BL.lock = false; BL.say = null; BL.q.length = 0; mFree(); hallBars(false); const b = $('#blBtn'); if (b) b.classList.remove('on');
  for (const H of [BDH, BPH]) if (H.m0) H.m.set(H.m0); BL.G = []; BL.K = BL.KO = BL.jw = null;
  if (/^bl/.test(MUS.want || '') || !MUS.want) music(SCENE_TUNE[scene === scenes.town ? 'town' : 'home'] || 'menu'); }
{ const fr = scenes.town.frame; scenes.town.frame = function (dt, t) { const m = WL.me; if (BL.on && BL.ph && (!m || (m.loc !== BLD && m.loc !== BLP && !WL.fading))) blOut(); return fr.call(this, dt, t); }; }
setInterval(() => { if (BL.on && BL.ph && scene !== scenes.town) blOut(); }, 400);
const blHere = () => { const m = WL.me; return BL.on && m && (m.loc === BLD || m.loc === BLP) && scene === scenes.town; };
{ const ws = wlStep; wlStep = function (e, dt) { if (e === WL.me && BLH.on && BLH.ph === 'w') { e.walk = false; e.path = []; e.todo = null; return; } return ws(e, dt); }; }   // (a second quick tap on his last line sent you walking off under the loader)
{ const jv = joyVec; joyVec = function () { return (BLH.on && BLH.ph !== 'b') || (blHere() && (BL.lock || BL.hp <= 0 || BL.grab)) ? null : jv(); }; }
{ const q = quiet; quiet = function (now) { return blHere() ? false : q(now); }; }
// where you stood, and where your boat and The Reckoning lay (coming back to the sea puts them home again: they are fetched back, or you stand on Rot Island without a boat)
function blFrom(m) { const sea = m.loc === SEA && typeof OC !== 'undefined'; return {loc: m.loc, x: m.x, y: m.y, dir: m.dir, mine: sea && OC.mine ? OC.mine.at : -1, ship: sea && typeof PQ !== 'undefined' && PQ.ship ? PQ.ship.at : -1}; }
function blBack(f) { const m = WL.me; m.x = f.x; m.y = f.y; m.dir = f.dir || 'front'; if (f.loc === SEA && typeof OC !== 'undefined') { if (OC.cut) cutEnd(true); OC.camOk = false; const M = OC.moors, R = typeof PQ !== 'undefined' && PQ.ship; if (f.mine >= 0 && M[f.mine] && OC.mine) seaMoorBoat(f.mine, OC.mine);
    if (R && f.ship >= 0 && M[f.ship] && M[f.ship].id === 'rot' && OC.fleet.includes(R) && !OC.fleet.some(q => q !== R && q.at === f.ship)) { seaMoorBoat(f.ship, R); R.lock = false; } } netMove(); }
function blLeave(after) {   // fade out; back where you came from (Rot Island); then `after`
  const m = WL.me, xf = $('#xfade'), from = BL.from; BL.lock = true; m.path = []; m.walk = false;
  xf.classList.add('on'); setTimeout(() => { blOut(); const me = WL.me;
    if (me && (me.loc === BLD || me.loc === BLP) && !WL.fading) { xf.classList.remove('on'); if (from && from.loc === SEA && typeof OC !== 'undefined') OC.noCut = true;   /* (no film of the ride out: you are only stepping back out) */ let put = false; const t0 = performance.now();
      if (from && from.loc === SEA && typeof SEH !== 'undefined') { const en = SEH.enter; SEH.enter = function () { SEH.enter = en; const r = en.apply(this, arguments); if (performance.now() - t0 < 20000) { blBack(from); put = true; } return r; }; }   /* put back in the very tick the door opens: the first picture is already the right one */
      wlDoor(from ? from.loc : -1); const wait = () => { const m = WL.me, there = from && m && m.loc === from.loc; if (from && !there && performance.now() - t0 < 20000) { setTimeout(wait, 40); return; } try { if (there && !put) blBack(from); } catch (e) { console.error(e); } try { if (after) after(); } catch (e) { console.error(e); } }; setTimeout(wait, 300); }
    else { setTimeout(() => { if (!WL.fading) xf.classList.remove('on'); }, 320); try { if (after) after(); } catch (e) { console.error(e); } } }, 420); }

/* ================= LINES ON THE SCREEN (tap for the next) ================= */
const blFace = (v, i) => ({bl_voice: 'rot', bl_weak: 'rot', bl_mvoice: 'mon', bl_king: 'crabking', bl_gvoice: BL_GHOSTS[i] ? END_G[BL_GHOSTS[i][0]][0].slice(2) : ''})[v];   // whose voice it is: the face on the talk box
function blSay(lines, voice, done) { BL.say = {lines, i: 0, voice, done, vT: 0}; sayLine(lines[0], blFace(voice, 0)); sfx(voice); }
function blSayTap() { const S = BL.say; if (!S) return false; if (sayTyping()) { sayFinish(); return true; }
  if (++S.i < S.lines.length) { sayLine(S.lines[S.i], blFace(S.voice, S.i)); sfx(S.voice); return true; } sayOff(); BL.say = null; if (S.done) S.done(); return true; }

/* ================= GETTING HURT ================= */
function blHurt(fx, fy, big) {
  const m = WL.me; if (BL.inv > 0 || BL.hp <= 0 || !m || BL.lock || !(BL.ph === 'duel' || BL.ph === 'mon')) return false;
  if (!(typeof schnUsed === 'function' && schnUsed())) BL.hp--;
  BL.inv = BN.inv; BL.red = .3; BL.shake = Math.max(BL.shake, big ? .5 : .3); if (window.bossFx && bossFx.on) bossFx.hit(big ? 'big' : 'small', m.x, m.y, {fire: false}); BL.stop = .06; sfx('mhurt'); if (window.ANIM) ANIM.play(m, 'hurt'); m.act = null; m.path = []; m.todo = null; m.walk = false; BL.swing = null;
  let dx = m.x - fx, dy = m.y - fy, L = Math.hypot(dx, dy); if (L < .5) { dx = 0; dy = 1; L = 1; } const v = big ? 300 : 190; m.nudge = {t: 0, vx: dx / L * v, vy: dy / L * v};
  if (BL.hp <= 0) { BL.lost = {t: 0, sub: 0}; BL.ph = 'lost'; m.nudge = null; m.ko = {t: 0, vx: dx / L * 110, vy: dy / L * 110}; sfx('mfall'); music(null); }
  return true;
}
function blLost(dt) {   // out cold: fade; part 1 = wake on the dock, the duel again; part 2 = the crater again
  const m = WL.me, xf = $('#xfade'), L = BL.lost; if (!L) return; L.t += dt; if (m.ko && m.ko.t > 1.2) m.ko.t = 1.2;
  if (L.t > 1 && !L.sub) { L.sub = 1; xf.classList.add('on'); }
  if (L.t > 1.5 && L.sub === 1) { L.sub = 2; m.ko = null; m.nudge = null; const part = BL.part; BL.lost = null;
    setTimeout(() => { if (!BL.on) return; BL.hp = BN.hearts; if (part === 1) { BL.next = 'duel'; blEnter(BLD); } else { BL.fx.length = 0; blMonReset(false); } xf.classList.remove('on'); }, 200); }
}

/* ================= YOUR ATTACK: the game's punch (a short lunge), aimed at whatever is open ================= */
function blVuln() {
  if (BL.ph === 'duel' && BL.B) { const B = BL.B; return {x: B.x, y: B.y, rx: 20, ry: 16, open: B.open > 0, who: 'b'}; }
  if (BL.ph === 'mon' && BL.M) { const M = BL.M; if (M.stuckAt) return {x: M.stuckAt[0], y: M.stuckAt[1], rx: 26, ry: 17, open: true, who: 'm'}; }
  return null;
}
function blCrawlNear(m) { let best = null, bd = 22; for (const c of BL.crawl) { if (c.dead) continue; const d = Math.hypot(c.x - m.x, (c.y - m.y) * bQ(1.3)); if (d < bd) { bd = d; best = c; } } return best; }
function blHit() {
  const m = WL.me, now = performance.now(); if (!m || !BL.on || BL.lock || m.ko || now < BL.hitAt || document.querySelector('.modal.on')) return;
  if (BL.grab) { BL.grab.taps++; BL.shake = Math.max(BL.shake, .12); sfx('punch'); return; }
  if (BL.ph !== 'duel' && BL.ph !== 'mon') return; if (m.act) return;
  BL.hitAt = now + 420; const v = blVuln(), cr = blCrawlNear(m); let dx, dy;
  if (cr) { dx = cr.x - m.x; dy = cr.y - m.y; }
  else if (v && ((m.x - v.x) / (v.rx + 16)) ** 2 + ((m.y - v.y) / bE(v.rx + 16, v.ry + 14)) ** 2 < 1) { dx = v.x - m.x; dy = v.y - m.y; }
  else { const d = {front: [0, 1], back: [0, -1], left: [-1, 0], right: [1, 0]}[m.dir] || [0, 1]; [dx, dy] = B3 ? B3.way(d[0], d[1]) : d; }
  const L = Math.hypot(dx, dy) || 1; m.path = []; m.todo = null; m.walk = false; m.dir = dirFrom(dx, dy); m.act = {k: 'punch', t: 0, tg: null, dx: dx / L, dy: dy / L}; BL.swing = {a: m.act};
}
function blSwing() {   // the moment the punch lands
  const m = WL.me, S0 = BL.swing; if (!S0) return; if (m.act !== S0.a) { BL.swing = null; return; } if (S0.a.t < .14) return; BL.swing = null;
  for (const c of BL.crawl) if (!c.dead && Math.hypot(c.x - m.x - S0.a.dx * 8, (c.y - m.y - S0.a.dy * bE(8, 6)) * bQ(1.3)) < 14) { blCrawlDie(c); return; }
  const v = blVuln(); if (!v || ((m.x - v.x) / (v.rx + 4)) ** 2 + ((m.y - v.y) / bE(v.rx + 4, v.ry + 4)) ** 2 >= 1) { sfx('crab_whiff'); return; }
  if (v.who === 'b') { const B = BL.B; if (!v.open) { blParry(B, m); return; } blDuelHurt(B, m); return; }
  blMonHurt(BL.M, m, v);
}

/* ================================================================ PART 1: THE DUEL ================================================================ */
function blDuelReset(intro) {
  const m = WL.me; BL.part = 1; BL.won = false; BL.cut = null; BL.M = null; BL.K = BL.KO = BL.jw = null; BL.G = [];
  BL.B = {x: 240, y: 170, face: 'front', st: intro ? 'wait' : 'walk', t: 0, sub: 0, hp: BN.bHp, ph: 1, gap: 1.4, open: 0, flash: 0, last: [], bob: 0, wx: 0, wy: 0};
  if (m) { m.x = 240; m.y = 318; m.dir = 'back'; m.path = []; m.todo = null; m.walk = false; m.act = null; m.nudge = null; m.ko = null; }
  if (intro) { BL.ph = 'intro'; BL.lock = true; BL.t = 0; BL.sub = 0; hallBars(true); music(null); sfx('bl_drone'); }
  else { BL.ph = 'duel'; BL.lock = false; hallBars(false); music('blight'); }
  mQueue(['roar', 'up2', 'idle0']);   // (the giant he becomes: baked a little at a time, in spare frames, all through the duel)
}
const bPhase = B => B.hp > 8 ? 1 : B.hp > 4 ? 2 : 3;
function bFaceTo(B, x, y) { let dx = x - B.x, dy = y - B.y; if (B3) [dx, dy] = W3Q.turnd(dx, dy); B.lr = dx < 0 ? 'l' : 's'; B.face = Math.abs(dx) > Math.abs(dy) * .8 ? (dx < 0 ? 'left' : 'right') : dy < 0 && B.st === 'walk' ? 'back' : 'front'; }
function bMove(B, vx, vy, dt) { const H = BDH; let nx = B.x + vx * dt, ny = B.y + vy * dt; if (!hallOk(BLD, nx, ny)) { if (hallOk(BLD, nx, B.y)) ny = B.y; else if (hallOk(BLD, B.x, ny)) nx = B.x; else return 0; }
  const d = Math.hypot(nx - B.x, ny - B.y); B.x = nx; B.y = ny; B.wd = (B.wd || 0) + d; if (d > .01) B.mv = .12; B.walked = (B.walked || 0) + d; if (B.walked > 9) { B.walked = 0; B.step = !B.step; } return d; }
function bSet(B, st) { B.st = st; B.t = 0; B.sub = 0; }
function bPick(B, m) {
  const ph = bPhase(B), d = Math.hypot(m.x - B.x, m.y - B.y), L = B.last, w = {sweep: d < 80 ? 5 : 2.5, bottles: d > 50 ? 3 : 1.6, pistol: d > 60 ? 3.5 : 1.8, crawl: ph > 1 && BL.crawl.filter(c => !c.dead).length < 2 ? 2.2 : 0};
  if (L[0]) w[L[0]] *= .25; if (L[0] === 'crawl' || L[1] === 'crawl') w.crawl = 0;
  if (!L.slice(0, 2).some(k => k !== 'crawl' && k !== 'bottles') && L.length > 1) { w.crawl = 0; w.bottles = 0; }   // (an opening is never far off)
  let s = 0; for (const k in w) s += w[k]; let r = Math.random() * s; for (const k in w) { r -= w[k]; if (r <= 0) return k; } return 'sweep';
}
function bAttack(B, m, k) { B.last.unshift(k); B.last.length = Math.min(3, B.last.length); bSet(B, k); const ph = bPhase(B); bFaceTo(B, m.x, m.y);
  if (k === 'sweep') { B.dir = Math.atan2(m.y - B.y, m.x - B.x); B.cr = null; sfx('bl_raise'); }
  else if (k === 'bottles') { B.n = BN.botN[ph]; B.k = 0; }
  else if (k === 'pistol') { B.aim = [m.x, m.y]; sfx('bl_cock'); }
  else if (k === 'crawl') { sfx('bl_laugh'); } }
function blDuel(dt, m) {
  const B = BL.B; B.t += dt; if (B.flash > 0) B.flash -= dt; if (B.open > 0) B.open -= dt; const ph = bPhase(B);
  if (B.mv > 0) B.mv -= dt; if (B.hurt > 0) B.hurt -= dt; if (B.parry > 0) B.parry -= dt; if (B.shot) B.shot.t += dt;
  if (B.st === 'wait') return;
  if (B.st === 'walk') {   // keep his distance: in close he backs off, far away he comes on; he circles
    const dx = m.x - B.x, dy = m.y - B.y, d = Math.hypot(dx, dy) || 1, v = BN.bWalk[ph]; bFaceTo(B, m.x, m.y); B.orb = B.orb || (Math.random() < .5 ? 1 : -1);
    let vx = -dy / d * v * .6 * B.orb, vy = dx / d * v * .6 * B.orb; if (d > 92) { vx += dx / d * v; vy += dy / d * v; } else if (d < 52) { vx -= dx / d * v; vy -= dy / d * v; }
    if (!bMove(B, vx, vy, dt)) B.orb = -B.orb; if (Math.random() < dt * .3) B.orb = -B.orb;
    B.gap -= dt; if (B.gap <= 0 && !m.ko) bAttack(B, m, bPick(B, m)); return; }
  if (B.st === 'sweep') {   // he crouches and rushes in; the arc shows; the slash; the blade bites the planks and he is OPEN
    const T = BN.sweepT[ph];
    if (B.sub === 0) { if (B.t < T * .55) { B.dir = Math.atan2(m.y - B.y, m.x - B.x); bFaceTo(B, m.x, m.y); const d = Math.hypot(m.x - B.x, m.y - B.y); if (d > 26) bMove(B, Math.cos(B.dir) * 120, Math.sin(B.dir) * 120, dt); }
      if (B.t >= T) { B.sub = 1; B.t = 0; sfx('bl_slash'); BL.shake = Math.max(BL.shake, .12);
        const a = Math.atan2(m.y - B.y, (m.x - B.x)), d = Math.hypot(m.x - B.x, (m.y - B.y) * bQ(1.25)); if (d < BN.sweepR + 4 && Math.abs(bAngd(a, B.dir)) < 1.45) blHurt(B.x, B.y, true); } }
    else if (B.sub === 1) { if (B.t > .14) { B.sub = 2; B.t = 0; B.open = BN.bOpen[ph]; sfx('bl_bite'); const p = blTip(B); bBurst('wood', p[0], p[1], 1, 6, 60, 70); BL.cuts.push({x: p[0], y: p[1] + 1, a: B.dir, t: 0, v: (Math.random() * 3) | 0}); if (BL.cuts.length > 6) BL.cuts.shift();
        for (let i = 0; i < 9; i++) { const a = bRnd(0, bTAU), v = bRnd(30, 90); bSp('splinter', p[0], p[1], 2, {vx: Math.cos(a) * v, vy: Math.sin(a) * v * bQ(.5), vz: bRnd(50, 120), g: 320, l: bRnd(.45, .8), fps: bRnd(10, 18), f0: i, stop: 1, fade: 1}); }
        bSp('spark', p[0], p[1], 3, {l: .22}); } }
    else if (B.t >= BN.bOpen[ph]) { bSet(B, 'walk'); B.gap = BN.bGap[ph]; }
    return; }
  if (B.st === 'bottles') {   // one bottle after another at you (and a step ahead of you); a short laugh after: OPEN
    if (B.k < B.n && B.t >= .35 + B.k * .32) { const lead = B.k ? 22 : 0, a = Math.random() * bTAU, tx = m.x + (m.nudge ? 0 : Math.cos(a) * lead), ty = m.y + Math.sin(a) * lead * bQ(.7);
      const hd = blHand(B); BL.bots.push({x0: hd[0], y0: hd[1], x: tx, y: ty, t: 0, sp: Math.random() < .5 ? 1 : -1}); B.k++; B.thrAt = B.t; sfx('bl_throw'); bFaceTo(B, m.x, m.y); }
    if (B.k >= B.n && B.t >= .35 + B.n * .32 + .2) { if (!B.laugh) { B.laugh = 1; sfx('bl_laugh'); B.open = BN.throwOpen[ph]; } if (B.t >= .35 + B.n * .32 + .2 + BN.throwOpen[ph]) { B.laugh = 0; bSet(B, 'walk'); B.gap = BN.bGap[ph]; } }
    return; }
  if (B.st === 'pistol') {   // a red line tracks you, LOCKS (it flashes), the shot; he is OPEN while he reloads
    const T = BN.aimT[ph];
    if (B.sub === 0) { if (B.t < T) { const k = Math.min(1, dt * 7); B.aim[0] += (m.x - B.aim[0]) * k; B.aim[1] += (m.y - bE(0, 4) - B.aim[1]) * k; bFaceTo(B, B.aim[0], B.aim[1]); } if (B.t >= T + BN.aimLock) { B.sub = 1; B.t = 0; blShoot(B, m); } }
    else if (B.sub === 1) { if (B.t > .3) { B.sub = 2; B.t = 0; B.open = BN.reload[ph]; sfx('bl_reload'); } }
    else if (B.t >= BN.reload[ph]) { bSet(B, 'walk'); B.gap = BN.bGap[ph]; }
    return; }
  if (B.st === 'crawl') {   // he smashes a bottle at his feet: crawlers boil up out of the purple
    if (B.sub === 0 && B.t > .5) { B.sub = 1; sfx('bl_smash'); sfx('bl_sizzle'); const n = BN.crawN[ph]; bBurst('rot', B.x, B.y + 6, 2, 8, 70, 60); blShatter(B.x, B.y + 6, 8);
      if (BL.pools.length >= 7) BL.pools.shift(); BL.pools.push({x: B.x, y: B.y + 7, t: 0, l: 2.6, r: 20, seed: Math.random() * 99, v: (Math.random() * 2) | 0, sz: 'l'});
      for (let i = 0; i < n; i++) { const a = i / n * bTAU + Math.random(), r = 26; let x = B.x + Math.cos(a) * r, y = B.y + 6 + Math.sin(a) * r * bQ(.7); if (!hallOk(BLD, x, y)) { x = B.x; y = B.y + 8; } blCrawler(x, y); } }
    if (B.t > 1.1) { bSet(B, 'walk'); B.gap = BN.bGap[ph] * .7; }
    return; }
  if (B.st === 'taunt') { if (B.t > .2 && B.sub === 0) { B.sub = 1; } return; }
}
function blBody(m) {   // you cannot walk through him
  const B = BL.B; if (!B || m.ko || BL.grab) return; const dx = m.x - B.x, dy = (m.y - B.y) * bQ(1.5), d = Math.hypot(dx, dy); if (d < 9 && d > .01) { const nx = B.x + dx / d * 9, ny = B.y + dy / d * 9 / bQ(1.5); if (hallOk(BLD, nx, ny)) { m.x = nx; m.y = ny; } } }
function blTip(B) { return B3 ? [B.x + Math.cos(B.dir) * 13, B.y + Math.sin(B.dir) * 13] : [B.x + Math.cos(B.dir) * 14, B.y + 2 + Math.sin(B.dir) * 9]; }   // (3 Dec: where his blade bites, just before his fists)
// his gun's muzzle and his throwing hand, as his frames hold them (anchor = his feet)
function blMuzzle(B) { if (B3) { const s = B3.side(B.face === 'left' ? -17 : B.face === 'right' ? 17 : 6); return [B.x + s[0], B.y + s[1]]; }   /* (over the floor there: the line runs GUN3 high) */
  return B.face === 'left' ? [B.x - 20, B.y - 16] : B.face === 'right' ? [B.x + 20, B.y - 16] : [B.x + 7, B.y - 15]; }
function blHand(B) { if (B3) { const s = B3.side(B.face === 'left' ? -7 : 7); return [B.x + s[0], B.y + s[1] - 30]; } return B.face === 'left' ? [B.x - 8, B.y - 30] : B.face === 'right' ? [B.x + 8, B.y - 30] : [B.x + 9, B.y - 30]; }
function blShatter(x, y, n) { bSp('splash', x, y, 0, {l: .36}); for (let i = 0; i < (n || 6); i++) { const a = bRnd(0, bTAU), v = bRnd(30, 80); bSp('shard', x, y, 3, {vx: Math.cos(a) * v, vy: Math.sin(a) * v * bQ(.5), vz: bRnd(60, 130), g: 340, l: bRnd(.5, .9), fps: 14, f0: i, stop: 1, fade: 1}); } }
function blShoot(B, m) {   // the line is a hit-scan: along the locked line from his hand, you are hit if you are on it
  sfx('bl_bang'); BL.shake = Math.max(BL.shake, .35); BL.stop = .05; BL.flash = .06; BL.fcol = '255,230,200';
  const mz = blMuzzle(B), ox = mz[0], oy = mz[1], dx = B.aim[0] - ox, dy = B.aim[1] - oy, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
  const my = m.y - bE(0, 6), gz = bE(GUN3, 0), k = (m.x - ox) * ux + (my - oy) * uy, px = ox + ux * k, py = oy + uy * k, hit = k > 0 && Math.hypot(m.x - px, (my - py) * bQ(1.2)) < 7; if (hit) blHurt(ox, oy, true);
  const end = hit ? k : 200 + Math.random() * 30; B.shot = {ox, oy, ux, uy, t: 0, end}; bBurst('spark', ox + ux * 4, oy + uy * 4, gz, 5, 60, 30);
  const sv = B3 ? W3Q.turnd(ux, uy) : [ux, uy], d8 = ((Math.round(Math.atan2(sv[1] * bE(.55, 1), sv[0]) / (bTAU / 8)) % 8) + 8) % 8; bSp('flash' + d8, ox + ux * 2, oy + uy * 2, gz, {l: .12}); bSp('puff', ox + ux * 5, oy + uy * 5, gz, B3 ? {l: .6, vx: ux * 14, vy: uy * 14, vz: 8} : {l: .6, vx: ux * 14, vy: uy * 10 - 6});
  const ex = ox + ux * end, ey = oy + uy * end; if (!hit && !(B3 && !B3.floor(ex, ey))) { bSp('impact', ex, ey + bE(0, 4), 0, {l: .36}); bBurst('wood', ex, ey + bE(0, 4), 1, 4, 40, 40); }
}
const GUN3 = 15;
function blParry(B, m) { bSp('spark', lerp(m.x, B.x, .55), lerp(m.y, B.y, .55), 14, {l: .26}); sfx('bl_parry'); BL.stop = .05; BL.shake = Math.max(BL.shake, .12); const dx = m.x - B.x, dy = m.y - B.y, L = Math.hypot(dx, dy) || 1; m.nudge = {t: 0, vx: dx / L * 150, vy: dy / L * 150}; bBurst('spark', lerp(m.x, B.x, .5), lerp(m.y, B.y, .5), 10, 7, 70, 50); B.parry = .3; }
function blDuelHurt(B, m) {
  B.hp--; B.flash = .18; B.hurt = .22; BL.stop = .08; if (window.bossFx && bossFx.on) bossFx.hit('small', B.x, B.y, {fire: false}); BL.shake = Math.max(BL.shake, .2); sfx('bl_hit'); sfx('punch'); blPow(B.x, B.y, 18, BLD); bBurst('rot', B.x, B.y, 14, 8, 60, 90);
  const dx = B.x - m.x, dy = B.y - m.y, L = Math.hypot(dx, dy) || 1; bMove(B, dx / L * 900, dy / L * 900, .012);
  const ph0 = bPhase({hp: B.hp + 1}), ph = bPhase(B);
  if (B.hp <= 0) { blDuelWon(); return; }
  if (ph !== ph0) { if (window.bossFx && bossFx.on) bossFx.hit('big', B.x, B.y); B.open = 0; BL.slow = .25; BL.flash = .12; BL.fcol = '200,140,255'; bSet(B, 'taunt'); BL.ph = 'taunt'; BL.lock = true; m.path = []; m.walk = false; BL.crawl.forEach(c => c.dead = c.dead || .01);
    setTimeout(() => { if (!BL.on || BL.ph !== 'taunt') return; blSay([BL_TAUNT[ph]], 'bl_voice', () => { if (BL.ph !== 'taunt') return; BL.ph = 'duel'; BL.lock = false; bSet(B, 'walk'); B.gap = .8; if (ph === 3) music('blight3'); }); }, 500); }
}
function blPow(x, y, up, loc) { const p = B3 ? B3.over(x, y, up) : [x, y - up]; WL.fx.push({k: 'pow', x: p[0], y: p[1], t: 0, loc}); }
// the bottles in the air, and the pools they leave
function blBots(dt, m) { for (let i = BL.bots.length - 1; i >= 0; i--) { const b = BL.bots[i]; b.t += dt; if (b.t < BN.botFly) continue; BL.bots.splice(i, 1);
    sfx('bl_smash'); sfx('bl_sizzle'); blShatter(b.x, b.y, 6); bBurst('rot', b.x, b.y, 2, 6, 50, 50); BL.shake = Math.max(BL.shake, .08);
    if (BL.pools.length >= 7) BL.pools.shift(); BL.pools.push({x: b.x, y: b.y, t: 0, l: BN.poolLife[bPhase(BL.B)], r: BN.poolR, seed: Math.random() * 99, v: (Math.random() * 2) | 0, sz: 'm'});
    if (Math.hypot(m.x - b.x, (m.y - b.y) * bQ(1.4)) < BN.poolR * .8) blHurt(b.x, b.y); } }
function blPools(dt, m) { for (let i = BL.pools.length - 1; i >= 0; i--) { const p = BL.pools[i]; p.t += dt; if (p.t > p.l) { BL.pools.splice(i, 1); continue; }
    if (p.t > .3 && p.t < p.l - .4 && ((m.x - p.x) / (p.r - 2)) ** 2 + ((m.y - p.y) / ((p.r - 2) * bQ(.6))) ** 2 < 1) blHurt(p.x, p.y - bE(0, 10)); } }
function blCrawler(x, y) { if (BL.crawl.filter(c => !c.dead).length >= 5) return; BL.crawl.push({x, y, t: 0, up: 0, ph: Math.random() * 9, dead: 0, vx: Math.random() < .5 ? -1 : 1}); sfx('bl_crawl'); }
function blCrawlDie(c) { c.dead = .01; sfx('bl_squish'); sfx('punch'); bBurst('rot', c.x, c.y, 3, 8, 60, 80); BL.stop = .04; }
function blCrawl(dt, m) { for (let i = BL.crawl.length - 1; i >= 0; i--) { const c = BL.crawl[i]; if (c.dead) { c.dead += dt; if (c.dead > .75) BL.crawl.splice(i, 1); continue; }
    c.t += dt; c.ph += dt; c.up = Math.min(1, c.t / .5); if (c.t < .5) continue; if (c.t - dt < .5) { sfx('bl_squish'); bBurst('rot', c.x, c.y, 2, 6, 40, 60); }
    const dx = m.x - c.x, dy = m.y - c.y, d = Math.hypot(dx, dy) || 1, wv = Math.sin(c.ph * 7) * .55, ux = dx / d - dy / d * wv, uy = dy / d + dx / d * wv, ul = Math.hypot(ux, uy) || 1, nx = c.x + ux / ul * BN.crawV * dt, ny = c.y + uy / ul * BN.crawV * dt; if (Math.abs(ux) > .15) c.vx = ux; if (hallOk(m.loc, nx, ny)) { c.x = nx; c.y = ny; }
    if (Math.random() < dt * .8) sfx('bl_crawl');
    if (d < 8) { blHurt(c.x, c.y); } } }
/* THE WAY IN: he waits for you on his dock; his lines; he draws his cutlass */
function blIntro(dt, m) { const B = BL.B; BL.t += dt;
  if (BL.sub === 0 && BL.t > 1.2) { BL.sub = 1; if (blSeen()) BL.skip = true; blSay(BL_INTRO, 'bl_voice', blIntroEnd); }
  if (BL.say && Math.random() < dt * .7) sfx('bl_voice'); B.face = 'front'; }
function blIntroEnd() { const B = BL.B; sayOff(); BL.say = null; BL.ph = 'duel'; BL.lock = false; hallBars(false); bSet(B, 'walk'); B.gap = 1; sfx('bl_shing'); music('blight'); BL.shake = .15; try { localStorage.setItem(BL_SEEN, '1'); } catch (e) {} }
/* HE IS BEATEN: on his knees; his lines; the jar of rot; the change; the giant; the leap */
function blDuelWon() { const B = BL.B, m = WL.me; BL.ph = 'tf'; BL.t = 0; BL.sub = 0; BL.lock = true; hallBars(true); music(null); BL.slow = .2; BL.flash = .25; BL.fcol = '240,220,255'; BL.shake = .5; BL.stop = .12;
  bSet(B, 'kneel'); B.open = 0; BL.bots.length = 0; { const dx = m.x - B.x, dy = m.y - B.y, L = Math.hypot(dx, dy) || 1; if (L < 44) m.nudge = {t: 0, vx: dx / L * 170, vy: Math.max(.4, dy / L) * 170}; } BL.crawl.forEach(c => c.dead = c.dead || .01); m.path = []; m.walk = false; sfx('bl_hit'); sfx('crab_break'); mQueue(['roar', 'up2', 'idle0', 'idle1'], true); }
function blTf(dt, m) { const B = BL.B; BL.t += dt; if (B.flash > 0) B.flash -= dt; const T = BL.t; BL.slow = Math.min(1, BL.slow + dt * .8); B.t += dt;
  if (BL.sub === 0 && T > 1.4) { BL.sub = 1; blSay([BL_BEATEN[0]], 'bl_voice', () => { BL.sub = 2; BL.t = 0; bSet(B, 'jar'); }); }
  if (BL.sub === 2 && T > .9) { BL.sub = 3; blSay([BL_BEATEN[1]], 'bl_voice', () => { BL.sub = 4; BL.t = 0; bSet(B, 'drink'); sfx('bl_gulp'); }); }
  if (BL.sub === 4) { if (T > 1.3 && !B.dropped) { B.dropped = 1; bBurst('glass', B.x + 8, B.y, 2, 9, 60, 80); sfx('bl_smash'); }
    if (T > 1.6) { BL.sub = 5; BL.t = 0; bSet(B, 'change'); sfx('bl_change'); } }
  if (BL.sub === 5) { const k = ramp(T, 0, 3.2); BL.shake = Math.max(BL.shake, .05 + .4 * k); if (Math.floor(T * (2 + k * 8)) !== B.bt) { B.bt = Math.floor(T * (2 + k * 8)); sfx('bl_beat'); }
    if (Math.random() < dt * (6 + 30 * k)) bFx('rot', B.x + bRnd(-12, 12), B.y + bRnd(-3, 3), bRnd(4, 30), bRnd(-30, 30), bRnd(-10, 10), bRnd(40, 120), bRnd(.5, 1));
    mBakeTick(6);
    if (T > 3.4) { BL.sub = 6; BL.t = 0; BL.flash = 1.1; BL.fcol = '235,200,255'; BL.shake = 1; sfx('bl_burst'); sfx('bl_roar'); BL.M = mNew(B.x, B.y + 4); BL.M.a = mFace(BL.M, m.x, m.y); BL.M.pose = 'roar';
      bBurst('rot', B.x, B.y, 6, 40, 160, 220, 2); bBurst('wood', B.x, B.y, 1, 18, 140, 120); } }
  if (BL.sub === 6) { const M = BL.M; if (T > 1.6 && M.pose === 'roar') { M.pose = 'up2'; sfx('bl_raise'); }
    if (T > 2.4) { M.lift = (M.lift || 0) + dt * (60 + (T - 2.4) * 600); if (!M.leapt) { M.leapt = 1; sfx('bl_slam'); BL.shake = .7; bBurst('wood', M.x, M.y, 1, 22, 150, 150); bBurst('dust', M.x, M.y, 1, 16, 120, 40, 2); } }
    if (T > 3.4 && BL.sub === 6) { BL.sub = 7; const xf = $('#xfade'); xf.classList.add('on'); setTimeout(() => { if (!BL.on) return; xf.classList.remove('on'); BL.next = 'drop'; WL.fading = false; wlDoor(BLP); }, 500); } }
}
function blCuts(dt) { for (const c of BL.cuts) c.t += dt; }

/* ================================================================ THE GIANT: his pictures (3 Dec 2026) ================================================================
   Drawn art in 8 directions (Nano Banana Pro; tools/make_bosses.py -> assets/bosses/mon.png, loaded by crab.js bossArt('mon')). M_POSE's names stay the
   fight's; M_ART says which drawn pose each is ('~' breathing: his upper body a pixel higher, '^' lifted a pixel: the other step). He faces 8 ways (MNA). */
let MSQ = .55, B3K = 1; const MNA = 8, MSC = 168;   // (MSQ, B3K: none and .852 in the 3D world, where the ground is not squashed and a step is a little wider than a dot of him)
const M_POSE = {idle0: {}, idle1: {}, walk0: {}, walk1: {}, upL: {}, upR: {}, slamL: {}, slamR: {}, up2: {}, slam2: {}, reachL: {}, reachR: {}, roar: {}, down: {}};
const M_ART = {idle0: 'idle', idle1: 'idle~', walk0: 'walk', walk1: 'idle^', upL: 'raiseL', upR: 'raiseR', slamL: 'slamL', slamR: 'slamR', up2: 'up2', slam2: 'slam2', reachL: 'reachL', reachR: 'reachR', roar: 'roar', down: 'down'};
const M_FIST = [[139, 0, 8, 2], [141, 2, 6, 3], [143, 5, 4, 4], [145, 9, 1, 4], [136, 0, 3, 2, 1], [139, 2, 2, 1, 1], [140, 3, 1, 2, 1], [141, 5, 2, 1, 1], [142, 6, 1, 3, 1], [143, 9, 2, 1, 1], [144, 10, 1, 3, 1], [145, 13, 1, 45, 1]], M_TRIM = {slamR6: [[133, 0, 40, 160], [130, 106, 3, 15]],
  slamR7: [[0, 116, 14, 64], [14, 141, 3, 30]], raiseR4: M_FIST, up24: M_FIST, up27: [[0, 0, 60, 1, 1]],
  slam26: [[125, 0, 40, 170], [121, 108, 4, 7], [123, 115, 2, 3], [119, 108, 2, 6], [123, 126, 2, 3], [124, 118, 1, 8, 1], [122, 115, 1, 3, 1], [123, 118, 1, 1, 1], [121, 114, 1, 1, 1], [124, 129, 1, 14, 1]],
  slam27: [[0, 112, 18, 70], [18, 120, 2, 9], [20, 120, 2, 7], [18, 136, 2, 6], [18, 142, 3, 11], [18, 129, 1, 7, 1], [19, 128, 1, 1, 1], [20, 127, 2, 1, 1], [68, 0, 3, 3], [73, 0, 3, 1], [71, 0, 2, 1, 1], [71, 1, 1, 2, 1], [95, 0, 6, 1], [95, 1, 5, 2], [95, 3, 4, 2], [95, 5, 3, 2], [101, 0, 4, 1, 1], [100, 1, 1, 2, 1], [99, 3, 1, 2, 1], [98, 5, 1, 2, 1], [105, 0, 4, 1], [105, 1, 2, 1, 1]],
  down7: [[76, 0, 14, 1], [76, 1, 13, 1], [76, 2, 12, 1], [76, 3, 11, 1], [76, 4, 10, 1], [76, 5, 9, 1], [76, 6, 8, 1], [76, 7, 7, 1], [90, 0, 4, 1, 1], [89, 1, 1, 1, 1], [88, 2, 1, 1, 1], [87, 3, 1, 1, 1], [86, 4, 1, 1, 1], [85, 5, 1, 1, 1], [84, 6, 1, 1, 1], [83, 7, 1, 1, 1], [94, 0, 5, 1], [94, 1, 2, 1, 1], [96, 1, 3, 1], [96, 2, 1, 2, 1]]};   // (his sheet: some pictures were cut straight through, or have a piece of the next one beside them. x, y, w, h in the picture: taken away, or (1) his dark outline laid over what is there)
function mBake(name, ai) {
  const P = typeof BOSSES !== 'undefined' && BOSSES.P.mon, d = bossDir(ai); let k = M_ART[name] || 'idle'; const mod = /[~^]$/.test(k) ? k.slice(-1) : ''; k = k.replace(/[~^]$/, '');
  if (!P || !P[k]) return {c: mk(1, 1), ax: 0, ay: 0};
  const F = P[k][d], W = F.c.width, H = F.c.height, c = mk(W, H + 1), x = c.getContext('2d'), cut = Math.round(H * .55), turned = d === 6 && (k === 'slamR' || k === 'slam2'); x.imageSmoothingEnabled = false; if (turned) { x.translate(W, 0); x.scale(-1, 1); }   // (those two pictures look the wrong way on the sheet)
  if (mod === '~') { x.drawImage(F.c, 0, 0, W, cut + 1, 0, 0, W, cut + 1); x.drawImage(F.c, 0, cut, W, H - cut, 0, cut + 1, W, H - cut); }
  else x.drawImage(F.c, 0, 0, W, H, 0, mod ? 0 : 1, W, H);
  if (!mod && M_TRIM[k + d]) { x.fillStyle = '#08082c'; x.globalCompositeOperation = 'source-atop'; for (const [a, b, w, h, o] of M_TRIM[k + d]) if (o) x.fillRect(a, b + 1, w, h); else x.clearRect(a, b + 1, w, h); }
  return {c, ax: turned ? W - F.ax : F.ax, ay: F.ay + 1};
}
function mFrame(name, ai) { const k = name + '|' + ai; let f = BL.bake.get(k); if (!f) { f = mBake(name, ai); BL.bake.set(k, f); } return f; }
function mQueue(names, front) { if (!BL.ok) return; const add = []; for (const name of names || Object.keys(M_POSE)) for (let ai = 0; ai < MNA; ai++) if (!BL.bake.has(name + '|' + ai) && !BL.q.some(q => q[0] === name && q[1] === ai)) add.push([name, ai]); BL.q = front ? add.concat(BL.q) : BL.q.concat(add); }
function mNeedBl(names, ai, n) { for (let d = n; d >= 0; d--) for (const sg of d ? [1, -1] : [1]) for (const name of names) { const a = ((ai + d * sg) % MNA + MNA) % MNA, k = name + '|' + a; if (BL.bake.has(k)) continue; const i = BL.q.findIndex(q => q[0] === name && q[1] === a); if (i >= 0) BL.q.splice(i, 1); BL.q.unshift([name, a]); } }
function mBakeTick(ms) { const t0 = performance.now(); while (BL.q.length && performance.now() - t0 < ms) { const q = BL.q.shift(); mFrame(q[0], q[1]); } return !BL.q.length; }
function mBakeAll(names) { mQueue(names, true); return new Promise(res => { const go = () => { if (mBakeTick(10) || !BL.on) res(); else setTimeout(go, 0); }; go(); }); }
function mFree() { for (const f of BL.bake.values()) f.c.width = f.c.height = 0; BL.bake.clear(); BL.q.length = 0; }
const mAi = M => ((Math.round((M.a - (M.y0 || 0)) / bTAU * MNA) % MNA) + MNA) % MNA, mQa = M => mAi(M) / MNA * bTAU + (M.y0 || 0), mPic = M => B3 ? B3.pic(M) : mAi(M);   // (y0: his 8 ways are counted from where the 3D camera stood when he last chose one; mPic: the picture that shows it)
function mPt(M, mx, my, z) { const a = mQa(M), c = Math.cos(a), s = Math.sin(a); mx *= B3K; my *= B3K; return [M.x + mx * c - my * s, M.y + (mx * s + my * c) * MSQ - (z || 0)]; }
function mModel(M, wx, wy) { const a = mQa(M), c = Math.cos(a), s = Math.sin(a), dx = wx - M.x, dy = (wy - M.y) / MSQ; return [(dx * c + dy * s) / B3K, (-dx * s + dy * c) / B3K]; }
const mFace = (M, wx, wy) => Math.atan2(-(wx - M.x), (wy - M.y) / MSQ);
function mTurn(M, want, rate, dt) { M.a += clamp(bAngd(want, M.a), -rate * dt, rate * dt); }
function mNew(x, y) { return {x, y, a: 0, st: 'idle', t: 0, sub: 0, hp: BN.mHp, pose: 'idle0', gap: 1.4, side: 1, lift: 0, last: [], leg: false, mv: 0, flinch: 0}; }
const mPhase = M => M.hp > 5 ? 1 : 2;
function mHand(M, pose, sd) { const J = BL.J.monster, h = J.hand[pose], sh = J.shoulder; return mPt(M, sd * (sh[0] + h[0]), sh[1] + h[1], 0); }

/* ================================================================ PART 2: THE CRATER ================================================================ */
const PIT_MID = [240, 212], PIT_R = [160, 128];
function pitIn(x, y, pad) { const p = pad || 0; return ((x - PIT_MID[0]) / (PIT_R[0] - p)) ** 2 + ((y - PIT_MID[1]) / (PIT_R[1] - p)) ** 2 <= 1; }
function blMonReset(drop) {
  const m = WL.me; BL.part = 2; BL.M = mNew(PIT_MID[0], PIT_MID[1] - 30); BL.M.a = 0; BL.B = null; BL.rings.length = 0; BL.tend.length = 0; BL.grab = null; BL.K = BL.KO = BL.jw = null;
  if (m) { m.x = 240; m.y = 318; m.dir = 'back'; m.path = []; m.todo = null; m.walk = false; m.act = null; m.nudge = null; m.ko = null; }
  BL.ph = 'drop'; BL.t = 0; BL.sub = drop ? 0 : 9; BL.lock = true; hallBars(true); music(null); BL.M.lift = 320; BL.M.pose = 'up2';
  mQueue(['up2', 'roar', 'idle0', 'idle1', 'walk0', 'walk1'], true); mQueue();
}
function blDrop(dt, m) { const M = BL.M; BL.t += dt; const T = BL.t; mBakeTick(8);
  if (BL.sub === 0) { if (T > .4) { BL.sub = 1; BL.t = 0; sfx('bl_fall'); } return; }
  if (BL.sub === 9) { M.lift = 0; M.pose = 'idle0'; if (T > .6) blMonGo(); return; }   // (the crater again, after a loss: no fall)
  if (BL.sub === 1) { M.lift = Math.max(0, 320 * (1 - (T / .9) ** 2)); if (M.lift <= 0) { BL.sub = 2; BL.t = 0; M.pose = 'slam2'; sfx('bl_slam'); sfx('bl_burst'); BL.shake = 1; BL.stop = .1; BL.flash = .2; BL.fcol = '220,170,255';
      bBurst('dust', M.x, M.y + 4, 1, 26, 170, 50, 2); bBurst('rot', M.x, M.y, 3, 24, 150, 180); BL.rings.push({x: M.x, y: M.y + 6, r: 18, t: 0, max: 170, gap: null, safe: true}); } return; }
  if (BL.sub === 2 && T > .9) { BL.sub = 3; BL.t = 0; M.pose = 'roar'; sfx('bl_roar'); BL.shake = .6; }
  if (BL.sub === 3 && T > 1.2) { BL.sub = 4; blSay([BL_MON[1]], 'bl_mvoice', blMonGo); }
}
function blMonGo() { const M = BL.M; sayOff(); BL.say = null; BL.ph = 'mon'; BL.lock = false; hallBars(false); M.pose = 'idle0'; M.st = 'chase'; M.t = 0; M.gap = 1; music(mPhase(M) === 2 ? 'blmon2' : 'blmon'); }
function mSet(M, st) { M.st = st; M.t = 0; M.sub = 0; }
function mPick(M, m) { const ph = mPhase(M), d = Math.hypot(m.x - M.x, (m.y - M.y) / MSQ), L = M.last, w = {slam: d < 110 ? 5 : 1.5, tend: 2.6, grab: d > 60 ? 3 : 1.4, slam2: ph === 2 ? 2.4 : 0};
  if (L[0]) w[L[0]] *= .3; if (!L.slice(0, 2).some(k => k === 'slam' || k === 'slam2' || k === 'grab') && L.length > 1) w.tend = 0;
  let s = 0; for (const k in w) s += w[k]; let r = Math.random() * s; for (const k in w) { r -= w[k]; if (r <= 0) return k; } return 'slam'; }
function mAttack(M, m, k) { M.last.unshift(k); M.last.length = Math.min(3, M.last.length); mSet(M, k); const ai = mPic(M);
  if (k === 'slam') { const mp = mModel(M, m.x, m.y); M.side = mp[0] >= 0 ? 1 : -1; sfx('bl_raise'); mNeedBl(['upL', 'upR', 'slamL', 'slamR'], ai, 3); }
  else if (k === 'slam2') { sfx('bl_raise'); sfx('bl_roar'); mNeedBl(['up2', 'slam2'], ai, 3); }
  else if (k === 'tend') { sfx('bl_roar'); mNeedBl(['slam2', 'roar'], ai, 2); M.wave = 0; }
  else if (k === 'grab') { M.side = 1; sfx('bl_grab'); mNeedBl(['reachL', 'reachR'], ai, 3); } }
function mMove(M, vx, vy, dt) { let nx = M.x + vx * dt, ny = M.y + vy * dt; if (!pitIn(nx, ny, 34)) return 0; const d = Math.hypot(nx - M.x, ny - M.y); M.x = nx; M.y = ny; M.walked = (M.walked || 0) + d;
  if (M.walked > 14) { M.walked = 0; M.leg = !M.leg; sfx('bl_step'); BL.shake = Math.max(BL.shake, .06); } return d; }
function blMon(dt, m) {
  const M = BL.M, ph = mPhase(M); M.t += dt; if (M.flinch > 0) M.flinch -= dt; M.mv = Math.max(0, M.mv - dt);
  if (BL.q.length && !(M.st === 'slam' && M.sub === 1)) mBakeTick(M.st === 'chase' ? 2 : 1);
  if (M.st === 'chase' || M.st === 'idle') {
    const face = mFace(M, m.x, m.y), d = Math.hypot(m.x - M.x, (m.y - M.y) / MSQ); mTurn(M, face, 2.4, dt); const dx = m.x - M.x, dy = m.y - M.y, L = Math.hypot(dx, dy) || 1, v = BN.mWalk[ph];
    if (d > 80) { if (mMove(M, dx / L * v, dy / L * v, dt)) M.mv = .2; } else if (d < 46) { if (mMove(M, -dx / L * v * .5, -dy / L * v * .5, dt)) M.mv = .2; }
    M.pose = M.mv > 0 ? 'walk' + (M.leg ? 1 : 0) : 'idle' + (Math.floor(performance.now() / 600) % 2);
    M.gap -= dt; if (M.gap <= 0 && Math.abs(bAngd(face, M.a)) < .35 && !m.ko && !BL.grab) mAttack(M, m, mPick(M, m)); return; }
  if (M.st === 'slam' || M.st === 'slam2') { const two = M.st === 'slam2', T = BN.slamT[ph] * (two ? 1.15 : 1), sd = M.side, pose = two ? 'slam2' : (sd > 0 ? 'slamL' : 'slamR');
    if (M.sub === 0) { M.pose = two ? 'up2' : (sd > 0 ? 'upL' : 'upR');
      if (M.t < T * BN.slamLock) { const want = mFace(M, m.x, m.y) + (two ? 0 : sd * .35); mTurn(M, want, 3.2, dt); const s = two ? mPt(M, 0, 46) : mHand(M, 'slam', sd), dx = m.x - s[0], dy = m.y - s[1], d = Math.hypot(dx, dy), v = Math.min(d / dt, 55); if (d > 2) mMove(M, dx / d * v, dy / d * v, dt); }
      M.spot = two ? mPt(M, 0, 46) : mHand(M, 'slam', sd); if (M.t >= T) { M.sub = 1; M.t = 0; } }
    else if (M.sub === 1) { M.pose = pose; const s = M.spot; sfx('bl_slam'); sfx('bl_ring'); BL.shake = Math.max(BL.shake, two ? .75 : .55); BL.stop = .07; BL.cuts.push({x: s[0], y: s[1], t: 0, big: 1}); if (BL.cuts.length > 6) BL.cuts.shift();
      bBurst('dust', s[0], s[1], 1, 14, 100, 50, 2); bBurst('rot', s[0], s[1], 3, 10, 90, 140);
      if (((m.x - s[0]) / 22) ** 2 + ((m.y - s[1]) / bE(22, 14)) ** 2 < 1) blHurt(s[0], s[1], true);
      const n = BN.ringN[ph] + (two ? 1 : 0); for (let i = 0; i < n; i++) BL.rings.push({x: s[0], y: s[1], r: 10, t: -i * .42, max: BN.ringMax[ph] + (two ? 30 : 0), gap: Math.random() * bTAU, hit: false});
      M.sub = 2; M.t = 0; M.stuckAt = [s[0], s[1]]; M.hold = BN.stuck[ph] * (two ? 1.15 : 1); }
    else if (M.sub === 2) { M.pose = pose; if (M.t > M.hold - .45 && Math.floor(M.t * 14) !== Math.floor((M.t - dt) * 14)) { M.tug = (M.tug | 0) + 1; if (M.tug % 3 === 0) sfx('crab_tick'); }
      if (M.t >= M.hold) { M.sub = 3; M.t = 0; M.stuckAt = null; bBurst('dust', M.spot[0], M.spot[1], 2, 6, 50, 90, 2); } }
    else { M.pose = two ? 'up2' : (sd > 0 ? 'upL' : 'upR'); if (M.t > .3) { mSet(M, 'chase'); M.gap = BN.mGap[ph]; M.spot = null; } }
    return; }
  if (M.st === 'tend') {   // he drives his claws into the rock: bubbling rings under you, then tendrils burst up out of them
    M.pose = M.t < .5 ? 'roar' : 'slam2';
    if (M.sub === 0 && M.t > .55) { M.sub = 1; sfx('bl_slam'); BL.shake = .4; const s = mPt(M, 0, 46); bBurst('rot', s[0], s[1], 2, 10, 70, 90); }
    const waves = ph === 2 ? 2 : 1;
    if (M.sub === 1 && M.wave < waves && M.t > .6 + M.wave * 1.1) { M.wave++; const n = BN.tendN[ph] - (M.wave > 1 ? 2 : 0); const pts = [[m.x, m.y]];
      for (let i = 1; i < n; i++) { for (let k = 0; k < 12; k++) { const a = Math.random() * bTAU, r = bRnd(26, 70), x = m.x + Math.cos(a) * r, y = m.y + Math.sin(a) * r * bQ(.7); if (pitIn(x, y, 10) && pts.every(p => Math.hypot(p[0] - x, p[1] - y) > 20)) { pts.push([x, y]); break; } } }
      for (const [x, y] of pts) BL.tend.push({x, y, t: -BN.tendWarn[ph], ph: Math.random() * 9}); sfx('bl_bubble'); }
    if (M.t > .6 + waves * 1.1 + 1.1) { mSet(M, 'chase'); M.gap = BN.mGap[ph]; }
    return; }
  if (M.st === 'grab') {   // a lane shows; he lunges along it, claws out. Caught: up you go (tap Hit to tear free). Missed: his claws are stuck in the rock
    const T = BN.grabT[ph], sd = M.side, pose = sd > 0 ? 'reachL' : 'reachR';
    if (M.sub === 0) { M.pose = 'idle0'; if (M.t < T * .7) mTurn(M, mFace(M, m.x, m.y), 3, dt); if (M.t >= T) { M.sub = 1; M.t = 0; const a = mQa(M); M.vx = -Math.sin(a); M.vy = Math.cos(a) * MSQ; const L = Math.hypot(M.vx, M.vy); M.vx /= L; M.vy /= L; sfx('bl_roar'); } }
    else if (M.sub === 1) { M.pose = pose; const v = 260; let moved = mMove(M, M.vx * v, M.vy * v, dt); const h = mHand(M, 'reach', sd);
      const mp = mModel(M, m.x, m.y); if (!BL.grab && Math.abs(mp[0]) < 24 && mp[1] > 6 && mp[1] < 62 && !m.ko && BL.inv <= 0) { BL.grab = {t: 0, taps: 0, sd}; M.sub = 3; M.t = 0; sfx('bl_grab'); BL.shake = .5; BL.stop = .08; m.path = []; m.walk = false; m.act = null; return; }
      if (M.t > .32 || !moved) { M.sub = 2; M.t = 0; const s = mHand(M, 'slam', sd); M.stuckAt = [s[0], s[1]]; M.spot = s; M.hold = BN.stuck[ph] * .8; sfx('bl_slam'); BL.shake = .35; bBurst('dust', s[0], s[1], 1, 10, 80, 50, 2); } }
    else if (M.sub === 2) { M.pose = sd > 0 ? 'slamL' : 'slamR'; if (M.t >= M.hold) { M.stuckAt = null; mSet(M, 'chase'); M.gap = BN.mGap[ph]; } }
    else if (M.sub === 3) { M.pose = pose; const G = BL.grab; if (!G) { mSet(M, 'chase'); M.gap = BN.mGap[ph]; return; } G.t += dt; const h = B3 ? B3.grip(M) : mHand(M, 'reach', sd); m.x = lerp(m.x, h[0], Math.min(1, dt * 12)); m.y = lerp(m.y, h[1] + (B3 ? 0 : 2), Math.min(1, dt * 12));
      if (G.taps >= BN.grabTaps) { BL.grab = null; sfx('bl_parry'); M.flinch = .4; BL.shake = .3; m.nudge = {t: 0, vx: -M.vx * 200, vy: -M.vy * 200}; M.sub = 2; M.t = 0; const s = mHand(M, 'slam', sd); M.stuckAt = [s[0], s[1]]; M.spot = s; M.hold = BN.stuck[ph]; return; }   // torn free: he staggers, open
      if (Math.floor(G.t * 3) !== Math.floor((G.t - dt) * 3)) sfx('bl_squeeze');
      if (G.t >= BN.grabHold) { BL.grab = null; BL.inv = 0; BL.red = .5; blHurt(M.x, M.y - 30, true); if (m.nudge) { m.nudge.vx = M.vx * 320; m.nudge.vy = M.vy * 320; } mSet(M, 'chase'); M.gap = BN.mGap[ph] + .4; } }   // squeezed, and thrown
    return; }
  if (M.st === 'rage') { M.pose = M.t < 1.4 ? 'roar' : 'up2'; if (M.t > .2 && !M.said) { M.said = 1; sfx('bl_roar'); BL.shake = .7; blSay([BL_MON[2]], 'bl_mvoice', () => {}); }
    if (M.t > 2.6) { sayOff(); BL.say = null; BL.lock = false; mSet(M, 'chase'); M.gap = .6; music('blmon2'); } return; }
}
function mBody(m) {   // nor through the giant
  const M = BL.M; if (!M || M.gone || m.ko || BL.grab || M.lift) return; const mp = mModel(M, m.x, m.y), q = (mp[0] / 34) ** 2 + ((mp[1] - 2) / 26) ** 2; if (q >= 1) return;
  const dx = m.x - M.x, dy = m.y - M.y, d = Math.hypot(dx, dy) || 1, nx = m.x + dx / d * 80 * .016, ny = m.y + dy / d * 80 * .016; if (hallOk(BLP, nx, ny)) { m.x = nx; m.y = ny; } }
function blMonHurt(M, m, v) {
  M.hp--; M.flinch = .25; BL.stop = .09; BL.shake = Math.max(BL.shake, .25); sfx('crab_crack'); sfx('punch'); blPow(v.x, v.y, 10, BLP); bBurst('rot', v.x, v.y, 8, 10, 80, 120); bBurst('spark', v.x, v.y, 10, 4, 50, 60);
  if (M.hp <= 0) { M.hp = 0; blFallStart(); return; }   // (4 Dec: his fall, the ghosts; the King and the Prince only at the jetty now)
  if (M.hp === 5) { M.stuckAt = null; mSet(M, 'rage'); BL.lock = true; BL.slow = .25; BL.flash = .15; BL.fcol = '200,140,255'; BL.rings.length = 0; BL.tend.length = 0; }
}
function blRings(dt, m) { for (let i = BL.rings.length - 1; i >= 0; i--) { const R = BL.rings[i]; R.t += dt; if (R.t < 0) continue; R.r += BN.ringV * dt * (R.safe ? 1.4 : 1); if (R.r > R.max) { BL.rings.splice(i, 1); continue; }
    if (R.safe || R.hit) continue; const dx = m.x - R.x, dy = (m.y - R.y) / bQ(.62), d = Math.hypot(dx, dy); if (Math.abs(d - R.r) < 5) { const a = Math.atan2(dy, dx); if (R.gap == null || Math.abs(bAngd(a, R.gap)) > BN.ringGap) { if (blHurt(R.x, R.y)) R.hit = true; } } } }
function blTend(dt, m) { for (let i = BL.tend.length - 1; i >= 0; i--) { const T = BL.tend[i]; const was = T.t; T.t += dt; if (was < 0 && T.t >= 0) { sfx('bl_tendril'); BL.shake = Math.max(BL.shake, .15); bBurst('rot', T.x, T.y, 2, 7, 60, 100); }
    if (T.t > .95) { BL.tend.splice(i, 1); continue; } if (T.t >= 0 && T.t < .35 && Math.hypot(m.x - T.x, (m.y - T.y) * bQ(1.4)) < 10) blHurt(T.x, T.y); } }

/* ================================================================ THE END OF IT: the King and the Prince, the Stone ================================================================ */
function blPinStart() { const M = BL.M, m = WL.me; BL.ph = 'pin'; BL.t = 0; BL.sub = 0; BL.lock = true; hallBars(true); music(null); BL.slow = .2; BL.flash = .3; BL.fcol = '240,220,255'; BL.shake = .7; BL.stop = .12;
  BL.rings.length = 0; BL.tend.length = 0; BL.grab = null; M.stuckAt = null; mSet(M, 'down'); M.pose = 'down'; M.hp = 0; m.path = []; m.walk = false; sfx('crab_break');
  mNeedBl(['down', 'roar', 'up2'], mAi(M), 4);
  if (typeof crabQueue === 'function' && typeof KC !== 'undefined') { crabQueue(0, ['blRise', 'blPin', 'calm1']); }
}
/* ================= (4 Dec, his ask) THE MONSTER BEATEN: he screams; he shrinks back, step by step, into the man (jewel.js's change, reversed), ruined;
   quiet; on his knees he talks to you, broken; he falls face down; the ghosts of everyone he sent to the rock drift in, speak, and lift him up into the light.
   Then a fade to his jetty (blJettyStart): you walk down it, the King and Koral rise either side of you, the Stone goes home. ================= */
const BL_SC = new WeakMap();
function blScaled(f, s) { let m = BL_SC.get(f.c); if (!m) { m = {}; BL_SC.set(f.c, m); } if (m[s]) return m[s]; const w = Math.max(1, Math.round(f.c.width * s)), h = Math.max(1, Math.round(f.c.height * s)), c = mk(w, h), x = c.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(f.c, 0, 0, w, h); return m[s] = {c, ax: Math.round(f.ax * s), ay: Math.round(f.ay * s)}; }
function blFallStart() { const M = BL.M, m = WL.me; BL.ph = 'fall'; BL.t = 0; BL.sub = 0; BL.lock = true; hallBars(true); music(null); BL.slow = .35; BL.shake = .8; BL.stop = .14; BL.closeS = false; BL.cam = null;
  BL.rings.length = 0; BL.tend.length = 0; BL.grab = null; M.stuckAt = null; M.st = 'fall'; M.pose = 'roar'; M.hp = 0; M.scale = 1; M.gone = false; M.si = -1; if (m) { m.path = []; m.walk = false; m.act = null; }
  BL.G = []; BL.B = null; sfx('bl_scream'); blWinOp(false); }
function blFallSkip() { const M = BL.M; M.gone = true; BL.closeS = true; BL.cam = null; BL.B = {x: M.x, y: M.y, face: 'front', st: 'fall', t: 0, dx: 0, dy: 0, fr: BL.AN.ruin_down[0]}; const m = WL.me; if (m) { [m.x, m.y] = blBeside(M); m.dir = B3 ? dirFrom(M.x - m.x, M.y - m.y) : 'left'; } BL.sub = 5; BL.t = 3; }
const blBeside = o => { const s = B3 ? B3.way(20, 3) : [21, 3]; return [o.x + s[0], o.y + s[1]]; };   // (on his right as you see him)
function blGhostsIn() { const B = BL.B; BL.G = END_G.map(([k], i) => { const a = Math.PI * .75 + i * (Math.PI * 1.1 / 6), q = B3 ? B3.way(Math.cos(a) * 42, Math.sin(a) * 42) : null, tx = q ? B.x + q[0] : B.x + Math.cos(a) * 44, ty = q ? B.y + q[1] : B.y + Math.sin(a) * 22 + 4,   /* (round his left, his head, and up to you on his right) */ x0 = q ? B.x + q[0] * 4 : tx + Math.cos(a) * 150, y0 = q ? B.y + q[1] * 4 : ty + Math.sin(a) * 70 - 10;   // round him, never in front of you
    return {k, idx: i, x: x0, y: y0, x0, y0, tx, ty, at: i * .28, a: 0, air: true, up: 1, ph: i * 1.3, z: 0}; }); sfx('bl_ghost'); }
function blFall(dt, m) { const M = BL.M; BL.t += dt; const T = BL.t; BL.slow = Math.min(1, BL.slow + dt * .5); const A = BL.AN;
  if (BL.sub === 0) {   // HE SCREAMS: shaking, the rot flaking off him in purple chunks and ash
    M.pose = Math.floor(T / .22) % 2 ? 'roar' : 'up2'; BL.shake = Math.max(BL.shake, .3 + .2 * Math.sin(T * 9)); M.flinch = .1; if (T > 1.1 && !M.sc2) { M.sc2 = 1; sfx('bl_scream'); }
    if (Math.random() < dt * 40) bFx('rot', M.x + bRnd(-40, 40), M.y + bRnd(-6, 6), bRnd(30, 120), bRnd(-50, 50), bRnd(-20, 20), bRnd(20, 80), bRnd(.7, 1.3), 200, Math.random() < .5 ? 2 : 1);
    if (Math.random() < dt * 24) bFx('dust', M.x + bRnd(-50, 50), M.y + bRnd(-8, 8), bRnd(40, 130), bRnd(-10, 10), 0, bRnd(-10, 10), bRnd(1, 2), 20, 1);
    if (T > 2.6) { BL.sub = 1; BL.t = 0; } return; }
  if (BL.sub === 1) {   // he SHRINKS, a step at a time, each step a burst of rot ash
    if (!M.sad) { M.sad = 1; music('blsad'); }
    const st = [.82, .64, .48, .34], i = Math.min(3, Math.floor(T / .5)); M.pose = 'down'; M.flinch = 0;
    if (i !== M.si) { M.si = i; M.scale = st[i]; sfx('crab_crack'); sfx('bl_burn'); BL.shake = .5; bBurst('rot', M.x, M.y, 40 * st[i], 26, 120, 140, 2); bBurst('dust', M.x, M.y, 4, 14, 90, 60, 2); }
    if (T > 2.1 && !M.cut) { M.cut = 1; $('#xfade').classList.add('on'); }   // (a fade: the cut to the close shot)
    if (T > 2.45) { $('#xfade').classList.remove('on'); BL.sub = 2; BL.t = 0; M.gone = true; BL.closeS = true; BL.cam = null; sfx('bl_burst'); bBurst('rot', M.x, M.y, 8, 40, 140, 160, 2); BL.shake = .4; sfx('bl_wind');   // (the cut: the camera closes in on the two of you)
      BL.B = {x: M.x, y: M.y, face: 'front', st: 'fall', t: 0, dx: 0, dy: 0, fr: A.morph_f[0]}; } return; }
  const B = BL.B; if (!B) return;
  if (BL.sub === 2) {   // and CHANGES BACK: jewel.js's own frames, reversed, to the man
    const F = A.morph_f, i = Math.min(F.length - 1, Math.floor(T / .34)); B.fr = F[i]; if (i !== B.mi) { B.mi = i; sfx('bl_beat'); bBurst('rot', B.x, B.y - 20, 10, 8, 40, 60); }
    if (T > F.length * .34 + .5) { BL.sub = 3; BL.t = 0; B.fr = A.ruin_kneel[0]; sfx('bl_step'); sfx('bl_wheeze'); bBurst('dust', B.x, B.y, 1, 8, 40, 30, 2); } return; }
  if (BL.sub === 3) {   // down on his knees; you come to him
    B.fr = A.ruin_kneel[Math.floor(T / .7) % 2]; const [tx, ty] = blBeside(B), d = Math.hypot(tx - m.x, ty - m.y);   // (beside him, never in front of him)
    if (d > 1.5) { const v = Math.min(d, 46 * dt); m.x += (tx - m.x) / d * v; m.y += (ty - m.y) / d * v; m.walk = true; m.dir = dirFrom(tx - m.x, ty - m.y); } else { m.walk = false; m.dir = B3 ? dirFrom(B.x - m.x, B.y - m.y) : 'left'; }
    if (T > 1.6 && d <= 1.5) { BL.sub = 4; BL.t = 0; blSay(BL_DYING, 'bl_weak', () => { BL.sub = 5; BL.t = 0; }); } return; }
  if (BL.sub === 4) {   // his last words, a cough or a wheeze between them
    if (B.ct > 0) B.ct -= dt; else if (Math.random() < dt * .35) { B.ct = .45; sfx(Math.random() < .5 ? 'bl_cough' : 'bl_wheeze'); }
    B.fr = B.ct > 0 ? A.ruin_cough[0] : A.ruin_kneel[Math.floor(T / .8) % 2]; return; }
  if (BL.sub === 5) {   // he slumps forward, and lies face down on the rock
    B.fr = T < .8 ? A.ruin_slump[0] : A.ruin_down[Math.floor(T / 1.1) % 2]; if (T > .8 && !B.dn) { B.dn = 1; sfx('bl_step'); sfx('bl_groan'); bBurst('dust', B.x, B.y, 1, 10, 40, 20, 2); }
    if (T > 3.2) { BL.sub = 6; BL.t = 0; blGhostsIn(); } return; }
  if (BL.sub === 6) {   // THE GHOSTS drift in from the edges and gather round him
    B.fr = A.ruin_down[Math.floor(T / 1.1) % 2]; let all = true;
    for (const g of BL.G) { const k = ease(clamp((T - g.at) / 2.6, 0, 1)); g.x = lerp(g.x0, g.tx, k); g.y = lerp(g.y0, g.ty, k); g.a = k; if (k < 1) all = false; }
    if (all && T > 3.4) { BL.sub = 7; BL.t = 0; blSay(BL_GHOSTS.map(l => l[1]), 'bl_gvoice', () => { BL.sub = 8; BL.t = 0; }); } return; }
  if (BL.sub === 7) { B.fr = A.ruin_down[Math.floor(T / 1.1) % 2]; return; }
  if (BL.sub === 8) {   // they lift him gently, and rise with him, glowing, into soft light
    const k = ease(clamp((T - .6) / 4.4, 0, 1)), c = clamp(T / 1.2, 0, 1); B.fr = A.ruin_down[0];
    for (const g of BL.G) { if (!g.r0) g.r0 = [g.x - B.x, g.y - B.y]; g.x = B.x + g.r0[0] * (1 - .5 * c); g.y = B.y + g.r0[1] * (1 - .5 * c); g.z = 64 * k; g.a = 1 - clamp((T - 3.4) / 1.6, 0, 1); g.glow = .15 + .25 * k; }
    B.dy = -64 * k; B.glow = .1 + .35 * k; B.alpha = 1 - clamp((T - 3.6) / 1.4, 0, 1);
    if (Math.random() < dt * 30) bFx('light', B.x + bRnd(-30, 30), B.y + bRnd(-6, 6), bRnd(0, 30) + 64 * k, bRnd(-10, 10), bRnd(-4, 4), bRnd(20, 50), bRnd(.8, 1.6), -10, 1);
    if (T > .4 && !B.bell) { B.bell = 1; sfx('bl_bell'); } if (T > 2.6 && !B.mq) { B.mq = 1; music(null); }   // (the music fades as they rise)
    if (T > 6.4) { BL.sub = 9; BL.t = 0; const xf = $('#xfade'); xf.classList.add('on'); setTimeout(() => { if (!BL.on) return; xf.classList.remove('on'); BL.next = 'jetty'; WL.fading = false; wlDoor(BLD); }, 1000); } }
}
/* then: his jetty. You walk down it toward the sea; the King and Koral rise either side of its end (blEnd from its step 4 on) */
function blJettyStart() { blEndStart(); const m = WL.me; BL.G = []; BL.B = null; BL.sub = 10; BL.t = 0; BL.endShot = 2; if (m) { m.x = END_YOU[0]; m.y = END_YOU[1] - 56; m.dir = 'front'; } music('blcalm'); }
function blWinOp(last) {   // the server is told at the end of the crater (and once more at the very end, if that was too soon for it)
  if (BL.pend || blS() !== 13) return; BL.pend = true; blOp('blWin').then(r => { BL.pend = false; if (r && r.s != null) pqSet(r.s); }, e => { BL.pend = false; if (last || !/quick/i.test(e.message || '')) wlSay(e.message, 'bad'); }); }
function blPin(dt, m) { const M = BL.M; BL.t += dt; const T = BL.t; BL.slow = Math.min(1, BL.slow + dt * .6); if (typeof KC !== 'undefined' && KC.q.length) crabBakeTick(5); mBakeTick(4);
  if (BL.sub <= 1) { const k = Math.min(1, dt * 2.5); M.x += (clamp(M.x, 150, 300) - M.x) * k; M.y += (clamp(M.y, 222, 300) - M.y) * k; }   // (he staggers out to where the King and the Prince have room round him)
  if (BL.sub === 0) { if (T > 1.8) { BL.sub = 1; BL.t = 0; M.pose = 'roar'; sfx('bl_roar'); BL.shake = .6; mTurn(M, mFace(M, m.x, m.y), 9, 1); } return; }       // down on one knee: a sliver left; then he rises
  if (BL.sub === 1) { if (T > 1.1) { BL.sub = 2; BL.t = 0; M.pose = 'up2'; sfx('bl_raise'); BL.slow = .35; } return; }                                           // both fists up over you: the killing blow, slowed
  if (BL.sub === 2) { BL.shake = Math.max(BL.shake, .1); if (T > .9) { BL.sub = 3; BL.t = 0; sfx('bl_quake');                                                    // THE KING: the ground cracks open behind him
      BL.K = {x: M.x - 8, y: M.y - 80, a: M.a, sink: 150, pose: 'blRise', crack: blCracks(M.x - 8, M.y - 80)}; } return; }
  if (BL.sub === 3) { const K = BL.K; K.crack.open = ease(ramp(T, 0, 1.1)); BL.shake = Math.max(BL.shake, .15 + .3 * K.crack.open); if (Math.random() < dt * 10) bBurst('dust', K.x + bRnd(-30, 30), K.y + bRnd(-8, 8), 1, 3, 30, 50);
    if (T > 1.2) { BL.sub = 4; BL.t = 0; sfx('bl_burst'); sfx('crab_roar'); BL.flash = .2; BL.fcol = '220,170,255'; BL.shake = 1; BL.stop = .08; bBurst('dust', K.x, K.y, 4, 24, 150, 160, 2); bBurst('light', K.x, K.y, 6, 14, 110, 170); } return; }
  if (BL.sub === 4) { const K = BL.K, k = 1 - Math.pow(1 - ramp(T, 0, .7), 3); K.sink = Math.round(150 * (1 - k)); if (T > .8) { BL.sub = 5; BL.t = 0; K.pose = 'blPin'; sfx('crab_slam'); sfx('bl_slam'); BL.shake = .9; BL.stop = .1; M.pose = 'down';
      bBurst('dust', M.x, M.y, 2, 20, 120, 60, 2); bBurst('rot', M.x, M.y, 10, 20, 120, 160); BL.slow = .3; } return; }                                         // his claws come down on the giant: pinned
  if (BL.sub === 5) { if (T > .9 && !BL.KO) { BL.KO = {x: M.x + 80, y: M.y + 4, up: 0, t: 0, crack: blCracks(M.x + 80, M.y + 4)}; sfx('kr_surge'); sfx('bl_quake'); } if (BL.KO) { BL.KO.t += dt; BL.KO.up = ease(ramp(BL.KO.t, 0, 2)); if (Math.random() < dt * 14) bFx('rot', BL.KO.x + bRnd(-40, 40), BL.KO.y + 2, 2, bRnd(-20, 20), bRnd(-6, 6), bRnd(60, 140), .8); }   // KORAL out of the rot
    if (T > 3.4) { BL.sub = 6; BL.t = 0; BL.jw = {x: m.x, y: m.y, z: 14, t: 0}; sfx('crab_jewel'); } return; }
  if (BL.sub === 6) { const J = BL.jw, k = ease(ramp(T, 0, 1.6)); J.x = lerp(m.x, M.x, k); J.y = lerp(m.y, M.y + 4, k); J.z = 14 + k * 70; if (T > 1.8) { BL.sub = 7; BL.t = 0; sfx('bl_blaze'); } return; }   // the stone rises out of your hands, over him
  if (BL.sub === 7) { const k = ramp(T, 0, 3); BL.shake = Math.max(BL.shake, .1 + .3 * k); M.burn = k; if (Math.random() < dt * (20 + 60 * k)) { const a = Math.random() * bTAU; bFx(Math.random() < .5 ? 'rot' : 'light', M.x + Math.cos(a) * bRnd(10, 40), M.y + Math.sin(a) * 12, bRnd(10, 70), Math.cos(a) * bRnd(20, 80), Math.sin(a) * 20, bRnd(60, 180), bRnd(.6, 1.2), 120, Math.random() < .3 ? 2 : 1); }
    if (T > 1 && !M.burnt) { M.burnt = 1; sfx('bl_burn'); }
    if (T > 3.3) { BL.sub = 8; BL.t = 0; BL.flash = 1.6; BL.fcol = '255,250,255'; sfx('bl_burst'); M.gone = true; BL.B = {x: M.x, y: M.y + 2, face: 'front', st: 'ruin', t: 0}; if (BL.K) BL.K.pose = 'calm1'; } return; }   // a white blaze: the rot is gone, a man is left
  if (BL.sub === 8) { if (T > 3.6 && !BL.out) { BL.out = 1; const xf = $('#xfade'); xf.classList.add('on'); setTimeout(() => { BL.out = 0; if (!BL.on) return; xf.classList.remove('on'); BL.next = 'end'; WL.fading = false; wlDoor(BLD); }, 600); } }
}
function blCracks(cx, cy) { const px = []; let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const walk = (x, y, a, L, d0) => { for (let d = 0; d < L; d++) { a += (rnd() - .5) * .9; x += Math.cos(a); y += Math.sin(a) * bQ(.55); px.push([Math.round(x), Math.round(y), d0 + d]); } };
  for (let i = 0; i < 9; i++) walk(cx, cy, i / 9 * bTAU + rnd() * .5, 40 + rnd() * 34, 0); px.sort((a, b) => a[2] - b[2]); return {px, open: 0}; }

/* THE DOCK, AT THE END: the ruined man at the end of the pier; the ghosts; the water; the Stone given back */
const END_B = [240, 426], END_YOU = [240, 350], END_K = [140, 364], END_KO = [340, 364];   // (3 Dec, his call: the King and Prince Koral rise symmetrically either side of the jetty, you between them)
const END_G = [['g/capt', 186, 392], ['g/s1', 194, 452], ['g/deck', 182, 424], ['g/nav', 292, 396], ['g/s2', 300, 428], ['g/bosun', 286, 458], ['g/s3', 230, 476]];   // (3 Dec: drawn in a step for the closer view)
function blEndStart() { const m = WL.me; BL.endShot = 1; BL.xc = 0; blWinOp(false); BL.jw = null; BL.KO = null; BL.part = 1; BL.ph = 'end'; BL.t = 0; BL.sub = 0; BL.lock = true; hallBars(true); music(null); BL.M = null; BL.view = 230;
  BL.B = {x: END_B[0], y: END_B[1], face: 'front', st: 'ruin', t: 0, sink: 0, dx: 0, dy: 0};
  BL.K = {x: END_K[0] - bE(9, 0), y: END_K[1], a: 0, sink: 100, pose: 'calm1'}; BL.KO = {x: END_KO[0] + bE(4, 0), y: END_KO[1], up: 0, t: 0, dock: 1, d: 0};   // (the King faces out of the picture, as a king addresses his people: from above, facing you he would show only his back)
  BL.G = END_G.map(([k, x, y], i) => ({k, x, y, x0: x, y0: y, up: 0, at: 1.4 + i * .5, a: 0, ph: i * 1.3}));
  if (m) { m.x = END_YOU[0]; m.y = END_YOU[1]; m.dir = 'front'; m.path = []; m.walk = false; m.act = null; m.nudge = null; m.ko = null; }
  sfx('bl_drone'); if (typeof crabQueue === 'function') crabQueue(0, ['calm1', 'calm']); }
/* (3 Dec) the Stone back in his crown: the King and Koral TURN to you, a facing at a time through the in-between one (their 8-way art: S, SE, E, NE, N, NW, W, SW) */
function blFaceIdx(x, y, tx, ty) { const q = B3 ? W3Q.turnd(tx - x, ty - y) : [tx - x, ty - y], a = Math.atan2(q[1] * bE(.55, 1), q[0]); return ((Math.round((Math.PI / 2 - a) / (Math.PI / 4)) % 8) + 8) % 8; }   // screen angle -> sheet index (0 = S, 2 = E, 6 = W)
function blEndTurn(T) { const m = WL.me, K = BL.K, KO = BL.KO; if (!m) return; const step = (from, to) => { const d = ((to - from) % 8 + 12) % 8 - 4; return d === 0 ? from : (from + Math.sign(d) + 8) % 8; }, n = Math.floor(T / .28);
  if (K) { const want = blFaceIdx(K.x, K.y, m.x, m.y); let d = K.d || 0; for (let i = K.ts || 0; i < n; i++) d = step(d, want); K.ts = n; K.d = d; K.a = ((8 - d) % 8) / 8 * bTAU; }
  if (KO) { const want = blFaceIdx(KO.x, KO.y, m.x, m.y); let d = KO.d || 0; for (let i = KO.ts || 0; i < n; i++) d = step(d, want); KO.ts = n; KO.d = d; } }
function blEnd(dt, m) { const B = BL.B, K = BL.K; BL.t += dt; const T = BL.t; if (typeof KC !== 'undefined' && KC.q.length) crabBakeTick(4);
  if (BL.sub === 10) { if (m.y < END_YOU[1] - .5) { m.y = Math.min(END_YOU[1], m.y + 24 * dt); m.walk = true; m.dir = 'front'; } else { m.walk = false; if (!BL.wd0) BL.wd0 = T; if (T - BL.wd0 > 1) { BL.sub = 4; BL.t = 0; BL.wd0 = 0; sfx('kr_surge'); } } return; }   // (4 Dec) you walk down his jetty
  for (const g of BL.G) { if (T > g.at) g.up = Math.min(1, g.up + dt / 2.2); }
  if (BL.sub === 0) { if (T > 1.4 && !BL.gs) { BL.gs = 1; sfx('bl_ghost'); } if (T > 6.2) { BL.sub = 1; B.face = 'side'; blSay([BL_LAST], 'bl_voice', () => { BL.sub = 2; BL.t = 0; sfx('bl_drag'); }); } return; }   // they rise, silent; he sees them
  if (BL.sub === 2) { const k = ease(ramp(T, 0, 1.4)); for (const g of BL.G) { const mid = g.x0 > 210 && g.x0 < 270, tx = mid ? B.x : B.x + (g.x0 < B.x ? -32 : 32), ty = mid ? B.y + 24 : B.y + 4 + (g.y0 - B.y) * .35; g.x = lerp(g.x0, tx, k * .85); g.y = lerp(g.y0, ty, k * .85); }   // they close in, and take him under
    if (T > 1.2) { B.dy = ease(ramp(T, 1.2, 2.2)) * 26; B.sink = ease(ramp(T, 1.9, 3.6)) * 40; for (const g of BL.G) g.sink = ease(ramp(T, 2.2, 4)) * 44; if (T > 1.9 && !B.spl) { B.spl = 1; sfx('bl_splash'); bBurst('drop', B.x, B.y + 26, 2, 16, 70, 110); } }
    if (Math.random() < dt * (T > 2 ? 16 : 0)) bFx('bubble', B.x + bRnd(-10, 10), B.y + 26 + bRnd(-4, 4), 0, 0, 0, 10, .6, -10);
    if (T > 5) { BL.sub = 3; BL.t = 0; BL.G = []; } return; }
  if (BL.sub > 4) { if (K) K.pour = Math.max(0, (K.pour || 0) - dt / 2.2); if (BL.KO) BL.KO.pour = Math.max(0, (BL.KO.pour || 0) - dt / 2.2); }
  if (BL.sub === 3) { const xf = $('#xfade'); if (T > .1 && !BL.xc) { BL.xc = 1; xf.classList.add('on'); } if (T > .7 && BL.xc === 1) { BL.xc = 2; BL.endShot = 2; } if (T > .8 && BL.xc === 2) { BL.xc = 3; xf.classList.remove('on'); }   // (3 Dec) a cut while the water closes: the ghosts' close shot -> the wide one for the King and Koral
    if (T > 1.4) { BL.sub = 4; BL.t = 0; BL.xc = 0; sfx('kr_surge'); } return; }   // (the rings on the water: blGround)                                                               // the water closes; quiet
  if (BL.sub === 4) { K.sink = Math.round(lerp(100, 10, ease(ramp(T, 0, 2.4)))); BL.KO.up = ease(ramp(T, 0, 2.4));   /* (3 Dec: as high out of the water as the King, rising with him) */ BL.KO.pour = 1; K.pour = 1; if (Math.random() < dt * 8) bFx('drop', K.x + bRnd(-40, 40), K.y + bRnd(-4, 4), bE(-8, 4), bRnd(-20, 20), bRnd(-5, 5), bRnd(40, 90), .6); 
    if (T > 3) { BL.sub = 5; BL.t = 0; BL.jw = {x: m.x, y: m.y, z: 14, t: 0}; sfx('crab_jewel'); } return; }                                         // the King rises beside the pier and looks at you
  if (BL.sub === 5) { const CJ = typeof KC !== 'undefined' && KC.J, J = BL.jw, f = CJ && typeof kAt === 'function' ? (g => [g[0], K.y + 2, K.y + 2 - g[1]])(kAt(K, 'gem')) : [K.x, K.y - 20, 36], k = ease(ramp(T, 0, 2));
    if (B3) { const s = B3.side(f[0] - K.x); f[0] = K.x + s[0]; f[1] = K.y + s[1]; f[2] -= K.sink + 12; }   /* (up on him, who stands in the sea, 12 lower than the pier) */
    J.x = lerp(m.x, f[0], k); J.y = lerp(m.y, f[1] + bE(0, K.sink), k); J.z = 14 * (1 - k) + Math.sin(k * Math.PI) * 30 + k * (f[2] - 6);
    if (T > 2.1) { BL.sub = 6; BL.t = 0; BL.jw = null; K.pose = 'calm'; sfx('bl_set'); music('blcalm2'); BL.flash = .25; BL.fcol = '230,190,255'; bBurst('light', f[0], f[1] + bE(0, K.sink), bE(f[2], 30), 14, 60, 80); } return; }   // the Stone back in his crown
  if (BL.sub === 6) { blEndTurn(T); if (T > 1.2) { BL.sub = 7; music('blcalm2'); blSay(BL_KING, 'bl_king', () => { BL.sub = 8; BL.t = 0; }); } return; }
  if (BL.sub === 8) { K.sink = Math.round(10 + 16 * Math.sin(ramp(T, 0, 2.4) * Math.PI)); BL.KO.bow = Math.sin(ramp(T, .3, 2.7) * Math.PI); if (T > .4 && !BL.bw) { BL.bw = 1; sfx('bl_king'); }   // the Brinekin bow
    if (T > 3) { BL.sub = 9; BL.t = 0; sfx('bl_light'); blWinOp(true); } return; }
  if (BL.sub === 9) { if (T > 3.2 && !BL.out) { BL.out = 1; BL.bw = 0; blLeave(() => { setTimeout(() => { try { if (window.pqRewardsShow) pqRewardsShow(); } catch (e) { console.error(e); } }, 400); }); } }
}

/* ================================================================ DRAWING ================================================================ */
function blDot(x, y, c) { lx.fillStyle = c; lx.fillRect(x, y, 1, 1); }
function blEll(cx, cy, rx, ry, col) { lx.fillStyle = col; for (let dy = -ry; dy <= ry; dy++) { const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (dy / (ry + .5)) ** 2))); if (w > 0) lx.fillRect(Math.round(cx - w), Math.round(cy + dy), w * 2, 1); } }
function blRingDots(cx, cy, rx, ry, n, col, ph, gap, gw, sz) { lx.fillStyle = col; const s = sz || 1; for (let i = 0; i < n; i++) { const a = (i + ph) / n * bTAU; if (gap != null && Math.abs(bAngd(a, gap)) < gw) continue; lx.fillRect(Math.round(cx + Math.cos(a) * rx), Math.round(cy + Math.sin(a) * ry), s, 1); } }
function blGround(t) {   // on the floor, under everyone: the cuts, the pools, the warnings
  if (B3) { B3.ground(t); return; }
  if (BL.rub && !BL.rub.heap && BL.FX && BL.part === 1) { const f = BL.FX.rubble_flat[0]; lx.drawImage(f.c, Math.round(X(BL.rub.x)) - f.ax, Math.round(Y(BL.rub.y + 2)) - f.ay); }
  for (const c of BL.cuts) { if (c.t > 12) continue; lx.globalAlpha = c.t > 9 ? (12 - c.t) / 3 : 1; const x = X(c.x), y = Y(c.y); lx.fillStyle = '#1a1020'; if (!c.big && BL.FX) { const f = BL.FX.gash[c.v | 0]; lx.drawImage(f.c, Math.round(x) - f.ax, Math.round(y) - f.ay); continue; } if (c.big) { for (let i = -6; i <= 6; i++) lx.fillRect(x + i * 2, y + ((i * 7) % 3) - 1, 2, 1); lx.fillRect(x - 3, y - 2, 6, 4); } else { for (let i = -4; i <= 4; i++) lx.fillRect(x + Math.round(Math.cos(c.a + 1.57) * i), y + Math.round(Math.sin(c.a + 1.57) * i * .6), 1, 1); } }
  lx.globalAlpha = 1;
  for (const p of BL.pools) { if (BL.FX) { blPool(p, t); continue; } const k = Math.min(1, p.t / .3), fade = p.t > p.l - .8 ? (p.l - p.t) / .8 : 1, r = Math.round(p.r * k), x = X(p.x), y = Y(p.y); if (r < 2) continue;
    lx.globalAlpha = fade; blEll(x, y, r, Math.round(r * .6), BK); blEll(x, y, r - 1, Math.round(r * .6) - 1, '#3a1450'); blEll(x - 1, y - 1, r - 4, Math.round((r - 4) * .6), '#6c2a8e');
    lx.fillStyle = '#c27cff'; for (let i = 0; i < 4; i++) { const a = p.seed + i * 1.7 + t / 900, q = (Math.sin(t / 300 + i * 2 + p.seed) + 1) / 2; if (q > .6) lx.fillRect(x + Math.round(Math.cos(a) * r * .5), y + Math.round(Math.sin(a) * r * .3), 1, 1); } lx.globalAlpha = 1; }
  if (BL.part === 1) { lx.fillStyle = '#2c4a66'; for (let i = 0; i < 26; i++) { const sp = 2 + (i * 7) % 5, x = ((i * 137.3 + t * .004 * sp) % 520) - 20, y = 336 + ((i * 61) % 270) + Math.sin(t / 1400 + i) * 2, on = (Math.floor(t / 900 + i * .7) % 4) !== 0;
      if (!on || (x > 186 && x < 296 && y < 446)) continue; const w = 2 + (i % 3); if (X(x) < -4 || X(x) > cam.lw + 4 || Y(y) < -4 || Y(y) > cam.lh + 4) continue; lx.fillRect(X(x), Y(y), w, 1); } }   // (glints drifting slowly over the open water)
  const B = BL.B, M = BL.M;
  if (BL.ph === 'duel' && B && BL.FX) { const ph = bPhase(B);
    if (B.st === 'sweep' && B.sub === 0) blCracks2(B, Math.min(1, B.t / BN.sweepT[ph]), t);
    if (B.st === 'pistol' && B.sub === 0) blSight(B, t, B.t >= BN.aimT[ph]);
    if (B.st === 'pistol' && B.sub === 1 && B.shot && B.shot.t < .16) blTracer(B.shot, t);
    for (const b of BL.bots) { const k = Math.min(1, b.t / BN.botFly); shadow(X(b.x), Y(b.y), 2 + 5 * k, 1 + 3 * k, .2 + .3 * k); const G = BL.FX.glyph, f = G[k > .88 ? (Math.floor(t / 40) % 2 ? 4 : 3) : Math.min(3, Math.floor(k * 3.6))];
      lx.globalAlpha = Math.min(1, .35 + k); lx.drawImage(f.c, Math.round(X(b.x)) - f.ax, Math.round(Y(b.y)) - f.ay); lx.globalAlpha = 1; } }
  else if (BL.ph === 'duel' && B) { const ph = bPhase(B);
    if (B.st === 'sweep' && B.sub === 0) { const T = BN.sweepT[ph], k = Math.min(1, B.t / T), hot = k > .6 && Math.floor(t / 70) % 2 ? '#ffffff' : '#ff4a5a'; lx.fillStyle = hot;
      const g = Math.min(1, k * 1.6); for (let i = 0; i <= 30; i++) { const a = B.dir - 1.45 + 2.9 * i / 30; lx.fillRect(X(B.x + Math.cos(a) * BN.sweepR * g), Y(B.y - 3 + Math.sin(a) * BN.sweepR * .8 * g), 2, 1); if (i % 3 === 0) for (const r of [.4, .7]) lx.fillRect(X(B.x + Math.cos(a) * BN.sweepR * r * g), Y(B.y - 3 + Math.sin(a) * BN.sweepR * r * .8 * g), 1, 1); }
      for (const sg of [-1, 1]) { const a = B.dir + sg * 1.45; for (let d = 6; d < BN.sweepR * g; d += 3) lx.fillRect(X(B.x + Math.cos(a) * d), Y(B.y - 3 + Math.sin(a) * d * .8), 1, 1); } }
    if (B.st === 'pistol' && B.sub === 0) { const locked = B.t >= BN.aimT[ph], ox = B.x + (B.face === 'left' ? -9 : 9), oy = B.y - 14, dx = B.aim[0] - ox, dy = B.aim[1] - oy, L = Math.hypot(dx, dy) || 1;
      lx.fillStyle = locked ? (Math.floor(t / 60) % 2 ? '#ffffff' : '#ff3040') : '#c0202c'; const step = locked ? 2 : 4; for (let d = 8; d < 240; d += step) { const px = ox + dx / L * d, py = oy + dy / L * d; if ((d / step | 0) % 2 && !locked) continue; lx.fillRect(X(px), Y(py), 1, 1); } }
    for (const b of BL.bots) { const k = Math.min(1, b.t / BN.botFly); shadow(X(b.x), Y(b.y), 2 + 5 * k, 1 + 3 * k, .2 + .3 * k); blRingDots(X(b.x), Y(b.y), 13, 8, 18, Math.floor(t / 80) % 2 ? '#c27cff' : '#ff4a5a', t / 100); } }
  if (M && BL.ph === 'mon') { const ph = mPhase(M);
    if ((M.st === 'slam' || M.st === 'slam2') && M.sub === 0 && M.spot) { const T = BN.slamT[ph], k = Math.min(1, M.t / T), locked = M.t >= T * BN.slamLock, sx = X(M.spot[0]), sy = Y(M.spot[1]); shadow(sx, sy, 6 + 16 * k, 3 + 10 * k, .25 + .3 * k); blRingDots(sx, sy, 22, 14, 34, locked ? (Math.floor(t / 70) % 2 ? '#ffffff' : '#ff5ae0') : '#b45cff', t / 90); }
    if (M.st === 'grab' && M.sub === 0) { const k = Math.min(1, M.t / BN.grabT[ph]), a = mQa(M); let vx = -Math.sin(a), vy = Math.cos(a) * MSQ; const L = Math.hypot(vx, vy); vx /= L; vy /= L; lx.fillStyle = k > .7 && Math.floor(t / 70) % 2 ? '#ffffff' : '#ff5ae0';
      for (let d = 30; d < 30 + 130 * k; d += 6) { const px = M.x + vx * d, py = M.y + vy * d; for (const s of [-1, 1]) lx.fillRect(X(px - vy * 18 * s), Y(py + vx * 11 * s), 2, 1); } } }
  for (const T of BL.tend) if (T.t < 0) { const k = 1 + T.t / BN.tendWarn[mPhase(BL.M || {hp: 9})], x = X(T.x), y = Y(T.y); blEll(x, y, Math.round(3 + 5 * k), Math.round(2 + 3 * k), '#2a0e3a'); blRingDots(x, y, 9, 6, 16, Math.floor(t / 70) % 2 ? '#ff5ae0' : '#c27cff', t / 120); if (Math.floor(t / 110 + T.ph) % 3 === 0) blDot(x + Math.round(Math.sin(t / 90 + T.ph) * 3), y - 1, '#eabcff'); }
  for (const R of BL.rings) { if (R.t < 0) continue; const x = X(R.x), y = Y(R.y), r = R.r, f = 1 - r / R.max; lx.globalAlpha = Math.min(1, f * 2.2);
    const nn = Math.round(r * 5); blRingDots(x, y + 1, r, r * .62, nn, '#2a0e3a', 0, R.gap, BN.ringGap); blRingDots(x, y, r + 1, (r + 1) * .62, nn, '#7a2fc0', 0, R.gap, BN.ringGap); blRingDots(x, y, r, r * .62, nn, Math.floor(t / 50) % 2 ? '#ffffff' : '#f0d0ff', .5, R.gap, BN.ringGap, 2); blRingDots(x, y - 1, r, r * .62, nn, '#e0a8ff', .5, R.gap, BN.ringGap);
    blRingDots(x, y, r - 2, (r - 2) * .62, Math.round(r * 3), '#b45cff', .2, R.gap, BN.ringGap); if (!R.safe && R.r < R.max - 8) for (let i = 0; i < 5; i++) { const a = (i * 1.3 + R.t * 9) % bTAU; if (R.gap != null && Math.abs(bAngd(a, R.gap)) < BN.ringGap) continue; lx.fillStyle = '#5a5068'; lx.fillRect(Math.round(x + Math.cos(a) * (r + 2)), Math.round(y + Math.sin(a) * (r + 2) * .62) - 2, 2, 2); }
    lx.globalAlpha = 1; }
  const KO2 = BL.KO; if (KO2 && KO2.crack) { KO2.crack.open = Math.min(1, KO2.t / .6); const C = KO2.crack, n = Math.floor(C.px.length * C.open); lx.fillStyle = '#0a0612'; for (let i = 0; i < n; i++) { const q = C.px[i]; lx.fillRect(X(q[0]) - 1, Y(q[1]), 3, 1); } lx.fillStyle = '#b45cff'; for (let i = 0; i < n; i += 2) { const q = C.px[i]; lx.fillRect(X(q[0]), Y(q[1]), 1, 1); } }
  if (BL.ph === 'end' && BL.sub >= 2 && BL.sub <= 4 && BL.B) { const B = BL.B, T0 = BL.sub === 2 ? BL.t - 2 : BL.sub === 3 ? BL.t + 3 : BL.t + 4.4; for (let i = 0; i < 3; i++) { const u = (T0 - i * .9) / 3.2; if (u <= 0 || u >= 1) continue; lx.globalAlpha = 1 - u; blRingDots(X(B.x), Y(B.y + 30), 4 + u * 40, (4 + u * 40) * .45, 40, '#bfeff2', 0); } lx.globalAlpha = 1; }
  const K = BL.K; if (K && K.crack && BL.ph === 'pin') { const C = K.crack, n = Math.floor(C.px.length * C.open); lx.fillStyle = '#0a0612'; for (let i = 0; i < n; i++) { const q = C.px[i]; lx.fillRect(X(q[0]) - 1, Y(q[1]), 3, 1); } lx.fillStyle = BL.sub <= 4 ? (Math.floor(t / 90) % 2 ? '#e0a8ff' : '#b45cff') : '#3a2a52'; for (let i = 0; i < n; i++) { const q = C.px[i]; lx.fillRect(X(q[0]), Y(q[1]), 1, 1); } }
}
/* ---------- (3 Dec) HIS ANIMATION: which of his frames, now ---------- */
function blAnim(B, t) { const A = BL.AN; if (!A) return null; if (B.fr) return B.fr; const st = B.st, fk = {front: 'f', right: 's', left: 'l', back: 'k'}[B.face] || 'f', ak = fk === 'k' ? (B.lr || 's') : fk;
  const get = (k, i) => { const a = A[k + '_' + ak] || A[k + '_f']; return a[Math.max(0, Math.min(a.length - 1, i))]; };
  const idle = () => { const a = A['idle_' + fk]; return a[Math.floor(t / 210) % a.length]; };
  if (st === 'kneel' || (st === 'jar' && B.t < .4)) return A.kneel_f[Math.floor(t / 520) % 2];
  if (st === 'jar') return A.drink_f[0];
  if (st === 'drink') return B.dropped ? A.drop_f[0] : A.drink_f[B.t < .35 ? 1 : B.t < .9 ? 2 : 3];
  if (st === 'change' || st === 'ruin') return null;
  if (B.hurt > 0) return get('hurt', B.hurt > .11 ? 0 : 1);
  if (B.parry > 0) return get('parry', 0);
  if (st === 'walk') { if (B.mv > 0) { const a = A['walk_' + fk]; return a[Math.floor((B.wd || 0) / 6.5) % 8]; } return idle(); }
  if (st === 'sweep') { const T = BN.sweepT[bPhase(B)]; if (B.sub === 0) return get('sweep', B.t < T * .4 ? 0 : 1); if (B.sub === 1) return get('sweep', B.t < .06 ? 2 : 3); return get('sweep', B.open < .45 && Math.floor(t / 80) % 2 ? 5 : 4); }
  if (st === 'bottles') { if (B.k >= B.n) return B.t - (B.thrAt || 0) < .14 ? get('throw', 2) : idle(); if (B.thrAt != null && B.t - B.thrAt < .14) return get('throw', 2); return get('throw', (.35 + B.k * .32) - B.t < .2 ? 1 : 0); }
  if (st === 'pistol') { if (B.sub === 0) return get('pistol', B.t < .22 ? 0 : 1); if (B.sub === 1) return get('pistol', B.t < .12 ? 2 : 1); return get('pistol', 3 + Math.floor(B.t / .2) % 2); }
  if (st === 'crawl') { if (B.sub === 0) return get('throw', B.t < .3 ? 0 : 1); return B.t < .68 ? get('throw', 2) : idle(); }
  return idle(); }
/* the cutlass's SMEAR: a crescent swept round him, a white-hot leading edge, violet behind it, the tail breaking up into dither */
function blSmear(B, far) { const at = B3 ? W3Q.near(B.x, B.y) : null, sweep = B.sub === 1, S = sweep ? Math.min(1, B.t / .09) : 1, fade = sweep ? 0 : Math.min(1, B.t / .16), cx = B.x, cy = B.y - 6, R = BN.sweepR;
  const a0 = B.dir - 1.45, head = a0 + 2.9 * S, tail = Math.max(a0, head - 2.9 * (sweep ? .85 : 1)), n = 160, cs = ['#ffffff', '#f8e4ff', '#e0a8ff', '#b25cff', '#8a3ac8', '#6c2a8e'], cut = [.1, .25, .45, .65, .82, 1];
  for (let i = 0; i <= n; i++) { const u = i / n, a = tail + (head - tail) * u, th = Math.max(1, Math.round(15 * Math.pow(u, .6) * (1 - fade * .5))), ca = Math.cos(a), sa = Math.sin(a);
    for (let j = 0; j < th; j++) { const q = j / th; if (q > .82 && (i + j) % 2) continue; if (u < .4 && (i + j * 2) % 3 === 0) continue; if (fade && ((i * 7 + j * 13) % 17) / 17 < fade) continue;
      let ci = 0; while (cut[ci] < q) ci++; if (u < .3) ci = Math.min(5, ci + 2); else if (u < .6) ci = Math.min(5, ci + 1);
      lx.fillStyle = u > .94 && j < 3 ? '#ffffff' : cs[ci]; if (at) { const q = at(cx + ca * (R - j), B.y + sa * (R - j), 9); if (q[1] < Y(B.y) - 8 === far) lx.fillRect(Math.round(q[0]), Math.round(q[1]), 2, 1); continue; } lx.fillRect(Math.round(X(cx + ca * (R - j))), Math.round(Y(cy + sa * (R - j) * .8)), 1, 1); } }
  if (sweep && S < 1) { const a = head, q = at && at(cx + Math.cos(a) * (R - 1), B.y + Math.sin(a) * (R - 1), 9); if (q && q[1] < Y(B.y) - 8 !== far) return; const x = Math.round(q ? q[0] : X(cx + Math.cos(a) * (R - 1))), y = Math.round(q ? q[1] : Y(cy + Math.sin(a) * (R - 1) * .8)); lx.fillStyle = '#ffffff'; lx.fillRect(x - 2, y, 5, 1); lx.fillRect(x, y - 2, 1, 5); } }
/* THE SWEEP'S WARNING: the planks in its arc CRACK, the cracks spreading out from him and glowing purple, white-hot as it comes */
function blCrackMake(B) { const C = [], rnd = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(1 + Math.floor(Math.random() * 1e6)), R = BN.sweepR;
  for (let i = 0; i < 7; i++) { let da = -1.4 + 2.8 * i / 6 + (rnd() - .5) * .25, r = 7 + rnd() * 3; const pts = [];
    while (r < R - 1) { pts.push([da, r]); r += 1; da += (rnd() - .5) * .09; if (rnd() < .05 && pts.length > 6) C.push({b: 1, pts: [[da, r], [da + (rnd() - .5) * .3, r + 3], [da + (rnd() - .5) * .5, r + 6]]}); }
    C.push({pts}); }
  const rim = []; let jr = 0; for (let i = 0; i <= 64; i++) { jr = Math.max(-1.5, Math.min(1.5, jr + (rnd() - .5) * 1.2)); rim.push([-1.45 + 2.9 * i / 64, R + jr]); }
  const chips = []; for (let i = 0; i < 12; i++) chips.push([-1.4 + 2.8 * rnd(), 10 + rnd() * (R - 12)]);
  return {C, rim, chips}; }
function blCracks2(B, k, t) { if (!B.cr) B.cr = blCrackMake(B); const K = B.cr, cx = B.x, cy = B.y - 1, hot = k > .72, blink = Math.floor(t / 70) % 2, R = BN.sweepR;
  const P = (da, r) => { const a = B.dir + da; return B3 ? B3.spot(cx + Math.cos(a) * r, B.y + Math.sin(a) * r) : [Math.round(X(cx + Math.cos(a) * r)), Math.round(Y(cy + Math.sin(a) * r * .8))]; };
  const reach = 7 + (R - 6) * Math.min(1, k * 1.5), glow = hot ? (blink ? '#ffffff' : '#ff4a5a') : k > .4 ? '#e0a8ff' : '#b25cff';
  for (const c of K.C) for (const [da, r] of c.pts) { if (r > reach) break; const [x, y] = P(da, r); lx.fillStyle = '#14061e'; lx.fillRect(x, y, 1, 1); lx.fillStyle = (Math.floor(r) + Math.floor(t / 60)) % 5 ? glow : '#ffffff'; if (!c.b || hot) lx.fillRect(x, y - 1, 1, 1); }
  if (k > .45) { const w = (k - .45) / .55 * 1.5; for (const [da, r] of K.rim) { if (Math.abs(da) > w) continue; const [x, y] = P(da, r); lx.fillStyle = '#14061e'; lx.fillRect(x, y + 1, 1, 1); lx.fillStyle = glow; lx.fillRect(x, y, 1, 1); } }
  lx.fillStyle = '#8a6a50'; for (const [da, r] of K.chips) { if (r > reach - 4) continue; const [x, y] = P(da, r); if ((Math.floor(t / 90) + x) % 3) lx.fillRect(x, y - 1 - (k > .6 ? 1 : 0), 1, 1); } }
/* THE PISTOL'S SIGHT: a thin red beam that flickers and crawls with bright beads, a mark on you; locked = hard bright and blinking */
function blSight(B, t, locked) { const o = blMuzzle(B), dx = B.aim[0] - o[0], dy = B.aim[1] - o[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, fl = Math.random() < .12;
  for (let d = 6; d < 240; d += bE(.8, 1)) { const q = B3 && B3.dot(o[0] + ux * d, o[1] + uy * d, GUN3), x = q ? q[0] : Math.round(X(o[0] + ux * d)), y = q ? q[1] : Math.round(Y(o[1] + uy * d));
    if (locked) { lx.fillStyle = Math.floor(t / 60) % 2 ? (Math.floor(d) % 3 ? '#ff3040' : '#ffb0b8') : '#ff3040'; lx.fillRect(x, y, 1, 1); continue; }
    const n = Math.sin(d * .37 - t * .021) + Math.sin(d * .11 + t * .013) + (fl ? -.6 : 0); if (n < -1.05) continue;
    lx.fillStyle = n > 1.25 ? '#ff6070' : n > .2 ? '#d02030' : '#7a1018'; lx.fillRect(x, y, 1, 1); }
}
function blReticle(B, t, locked) { const Rt = BL.FX.reticle, f = locked ? Rt[Math.floor(t / 70) % 2 ? 3 : 2] : Rt[Math.floor(t / 180) % 2]; if (B3) { B3.pen(); const q = B3.dot(B.aim[0], B.aim[1], GUN3); lx.drawImage(f.c, q[0] - f.ax, q[1] - f.ay); return; } lx.drawImage(f.c, Math.round(X(B.aim[0])) - f.ax, Math.round(Y(B.aim[1] - 6)) - f.ay); }   // (on top of you, at your chest)
/* the shot: a white-hot tracer with a gold edge, gone in a blink (it breaks up from the muzzle end) */
function blTracer(S, t) { const k = S.t / .16; for (let d = 4; d < S.end; d += bE(.8, 1)) { if (d / S.end < k * 1.2 - .15 && (Math.floor(d) % 3)) continue; const q = B3 && B3.dot(S.ox + S.ux * d, S.oy + S.uy * d, GUN3), x = q ? q[0] : Math.round(X(S.ox + S.ux * d)), y = q ? q[1] : Math.round(Y(S.oy + S.uy * d));
    lx.fillStyle = k < .4 ? '#ffffff' : '#fff6c8'; lx.fillRect(x, y, 1, 1); if (k < .55) { lx.fillStyle = '#ffd25e'; lx.fillRect(x + (Math.abs(S.uy) > .7 ? 1 : 0), y + (Math.abs(S.uy) > .7 ? 0 : 1), 1, 1); } } }
/* A ROT PUDDLE: it runs out along its own shape, its rim's glow walks round, bubbles swell and pop and smoke; it dries away dithered */
function blPool(p, t, at) { const F = BL.FX['pool_' + (p.sz || 'm') + (p.v | 0)]; if (!F) return; let i; const live = p.t >= .3 && p.t <= p.l - .8;
  if (p.t < .3) i = Math.min(4, Math.floor(p.t / .3 * 5)); else if (!live) i = 9 + Math.min(3, Math.floor((p.t - (p.l - .8)) / .8 * 4)); else i = 5 + (Math.floor(t / 170 + p.seed) % 4);
  const f = F[i], x0 = at ? at[0] : Math.round(X(p.x)), y0 = at ? at[1] : Math.round(Y(p.y)); lx.drawImage(f.c, x0 - f.ax, y0 - f.ay); if (!live) return;
  const pts = BL.bub && BL.bub['pool_' + (p.sz || 'm') + (p.v | 0)]; if (!pts || !pts.length) return; const Bb = BL.FX.bubble, Ps = BL.FX.poolsmoke, ts = t / 1000;
  for (let j = 0; j < (p.sz === 'l' ? 3 : 2); j++) { const per = 1.1 + j * .37, q = ts / per + p.seed * (j + 1), u = q % 1, c = Math.floor(q), pt = pts[(c * 7 + j * 3 + Math.floor(p.seed)) % pts.length];
    if (u < .75) { const g = Bb[Math.min(7, Math.floor(u / .75 * 8))]; lx.drawImage(g.c, x0 + pt[0] - g.ax, y0 + pt[1] - g.ay); } }
  { const u = (ts / 1.7 + p.seed * .37) % 1, pt = pts[(Math.floor(ts / 1.7 + p.seed) * 5) % pts.length], g = Ps[Math.min(4, Math.floor(u * 5))]; lx.drawImage(g.c, x0 + pt[0] - g.ax, y0 + pt[1] - g.ay - Math.round(u * 10)); } }
// Blight: his picture now, and what is in his hands
function blFrame(B, t) { const P = BL.P, side = B.face === 'left' ? 'b/sideL' : 'b/side', pul = Math.floor(t / 1200) % 3 === 0 && Math.floor(t / 140) % 2;
  if (B.st === 'ruin') return B.face === 'side' ? 'b/ruink' : 'b/ruink';
  if (B.st === 'kneel' || (B.st === 'jar' && B.t < .4)) return 'b/kneel';
  if (B.st === 'change') { const k = ramp(B.t, 0, 3.4); return B.t > 2.4 && Math.floor(t / (90 - 50 * k)) % 2 ? 'b/mon' : Math.floor(t / (200 - 160 * k)) % 2 ? 'b/pulse' : 'b/front'; }
  if (B.face === 'front' || B.st === 'jar' || B.st === 'drink' || B.st === 'taunt' || B.st === 'wait') return pul ? 'b/pulse' : 'b/front';
  return pul ? side.replace('side', 'sidep') : side; }
/* something heavy lands: light, a ring of dust that runs out, stones. Asked for every picture; it starts by itself the first time */
function blBoom3(o, x, y, c) { if (!(window.P3 && P3.on())) return false; const n = performance.now(); if (o.bm == null) { o.bm = n; P3.burst(x, y, 3, 22, {c: c || [[90, 80, 104], [58, 52, 72], [138, 128, 152]], v: 120, up: 190, l: 1}); P3.burst(x, y, 6, 8, {c: [[255, 236, 170], [255, 190, 90]], v: 130, up: 120, l: .35, em: 1}); } const k = (n - o.bm) / 600; if (k < 1) { P3.vol('wave', x, y, 0, 8 + 22 * Math.sqrt(k), {c: [[66, 56, 78], [104, 92, 114], [156, 144, 160]], d: [6 - 3 * k, .5], k: k * .95, a: Math.min(1, 1.5 - 1.5 * k), s: .3}); if (k < .35) P3.light(x, y, 14, 80, 0, 1 - k / .35); } return true; }
function blBlightObj(out, t, loc) { const B = BL.B; if (!B || (BL.M && BL.ph !== 'pin' && BL.ph !== 'end' && BL.ph !== 'tf' && BL.ph !== 'fall') || (BL.ph === 'tf' && BL.sub >= 6) || (BL.ph === 'pin' && BL.sub < 8)) return;
  const k = blFrame(B, t), im = BL.P[k] || BL.P['b/front'], white = B.flash > 0 && Math.floor(t / 50) % 2, bob = B.st === 'walk' && B.step ? 1 : 0, jit = (B.st === 'sweep' && B.sub === 2 && B.open < .45) || B.st === 'change' ? (Math.floor(t / 45) % 2 ? 1 : -1) : 0;
  const up3 = B3 ? B3.lift(B) : 0, sm3 = B3 && !bP3() && (B.st === 'sweep' && (B.sub === 1 || (B.sub === 2 && B.t < .16))); if (sm3) for (const far of [true, false]) out.push({img: SEA_BLANK_BL, x: 0, y: 0, base: B.y + (far ? -.1 : .1), ...bB('blSmear' + far, B.x, B.y, 54, 40, 54), glow: true, after() { blSmear(B, far); }});
  if (B3) B.dk3 = 1.5;
  out.push({img: SEA_BLANK_BL, x: 0, y: 0, base: B3 ? B.y : B.y + (B.dy || 0), ...bB(B, B.x + (B.dx || 0), B.y, 30, 56 + up3 - (B.dy || 0), 30), glow: !!B.glow || (B.alpha != null && B.alpha < 1), after() { const bx = Math.round(XP(B.x + (B.dx || 0)) - (im.width >> 1)) + jit, by = Math.round(YP(B.y + (B.dy || 0)) - im.height + 1 - bob) - up3, sink = Math.round(B.sink || 0), hgt = im.height - sink;
      if (sink && BL.ph === 'end' && blSea()) { blInSea(im, 'blB|' + k, bx, by + sink, by + im.height - 2, X(B.x + (B.dx || 0)), clamp(1 - sink / 40, 0, 1), 0, t, .016, B.ks || (B.ks = {}), true); return; }
      if (hgt <= 0) return; if (!sink) shadow(X(B.x + (B.dx || 0)), Y(B.y) - up3, 7, 2.5, .35);
      const af = !sink && blAnim(B, t); if (af) { const ax = Math.round(XP(B.x + (B.dx || 0))) - BL.anc[0] + jit, ay = Math.round(YP(B.y + (B.dy || 0))) - BL.anc[1] - up3; const al = B.alpha == null ? 1 : B.alpha; lx.globalAlpha = al; lx.drawImage(white ? blWh(af) : af, ax, ay);
        if (B.glow > 0) { lx.globalCompositeOperation = 'lighter'; lx.globalAlpha = Math.min(.9, B.glow) * al; lx.drawImage(blTint(af, '#fff4d8'), ax, ay); lx.globalCompositeOperation = 'source-over'; } lx.globalAlpha = 1; if (B3 && !B.fr && B.st !== 'change' && B.st !== 'kneel') B3.eye(B, up3, t);
        if (!B3 && B.st === 'sweep' && (B.sub === 1 || (B.sub === 2 && B.t < .16))) blSmear(B); return; }
      const wpn = () => blWeapon(B, t, bx, by, im);
      if (B.face !== 'left') wpn.under = false;
      if (sink) { lx.save(); lx.beginPath(); lx.rect(bx - 2, by + sink - 4, im.width + 4, hgt - 2); if (typeof seaDitherRows === 'function') seaDitherRows(bx - 2, im.width + 4, by + sink + hgt - 2, [13, 9, 5, 2]); lx.clip(); }
      lx.drawImage(white ? BL.P[k + '!'] || im : im, 0, 0, im.width, hgt, bx, by + sink, im.width, hgt); if (!sink) wpn(); if (sink) lx.restore();
      if (sink && hgt > 2) { lx.fillStyle = '#bfeff2'; const wy = by + im.height - 2; for (let i = -1; i < im.width + 1; i += 2) if ((i + Math.floor(t / 200)) % 4) lx.fillRect(bx + i, wy, 2, 1); } }}); }
const SEA_BLANK_BL = mk(1, 1);
function blWeapon(B, t, bx, by, im) {   // the cutlass / pistol / bottle / jar, at his hand
  const L = B.face === 'left', hx = L ? bx + 2 : bx + im.width - 3, hy = by + 29, S = BSP;
  if (B.st === 'sweep') { if (B.sub === 0) { const c = S.cutU; lx.drawImage(c, (L ? hx - 1 : hx - 3), hy - 14); return; }
    if (B.sub === 1) { const a = B.dir, cx = X(B.x), cy = Y(B.y) - 6; lx.fillStyle = '#ffffff'; for (let i = 0; i < 22; i++) { const q = a - 1.45 + 2.9 * i / 21, r = BN.sweepR - (i % 3); lx.fillRect(Math.round(cx + Math.cos(q) * r), Math.round(cy + Math.sin(q) * r * .8), 2, 1); }
      lx.fillStyle = '#e0a8ff'; for (let i = 0; i < 22; i += 2) { const q = a - 1.45 + 2.9 * i / 21, r = BN.sweepR - 4; lx.fillRect(Math.round(cx + Math.cos(q) * r), Math.round(cy + Math.sin(q) * r * .8), 1, 1); } const c = L ? S.cutL : S.cut; lx.drawImage(c, L ? hx - c.width + 2 : hx - 2, hy - 3); return; }
    const p = blTip(B); lx.drawImage(S.cutD, Math.round(X(lerp(B.x, p[0], .45))) - 2, Math.round(Y(lerp(B.y, p[1], .45))) - 12); return; }
  if (B.st === 'pistol') { const c = B.face === 'front' ? S.gunD : L ? S.gunL : S.gun; lx.drawImage(c, L ? hx - c.width + 1 : hx - (B.face === 'front' ? 2 : 1), hy - (B.face === 'front' ? 2 : 4));
    if (B.sub === 1 && B.t < .1 && B.shot) { lx.fillStyle = '#ffd25e'; const x = X(B.shot.ox + B.shot.ux * 4), y = Y(B.shot.oy + B.shot.uy * 4); lx.fillRect(x - 2, y - 2, 5, 5); lx.fillStyle = '#ffffff'; lx.fillRect(x - 1, y - 1, 3, 3); } return; }
  if (B.st === 'bottles' && B.k < B.n) { lx.drawImage(S.bot, L ? hx - 3 : hx - 1, hy - 10 - Math.round(Math.min(1, (B.t % .32) / .2) * 3)); return; }
  if (B.st === 'crawl' && B.sub === 0) { lx.drawImage(S.bot, hx - 1, hy - 12); return; }
  if (B.st === 'jar') { lx.drawImage(S.jar, hx - 3, hy - 9 - Math.round(ramp(B.t, .4, .9) * 4)); return; }
  if (B.st === 'drink') { const k = ramp(B.t, 0, .4); if (!B.dropped) lx.drawImage(S.jar, Math.round(lerp(hx - 3, bx + 9, k)), Math.round(lerp(hy - 13, by + 16, k))); return; }
  if (B.st === 'walk' || B.st === 'wait' || B.st === 'taunt') lx.drawImage(L ? S.cutL : S.cut, L ? hx - S.cut.width + 3 : hx - 3, hy - 1);   // (held low, at his side)
}
const bJwOver = () => BL.ph === 'end' && BL.K && Math.abs(BL.jw.x - BL.K.x) < 58;   // (the Stone in front of the King, who is a picture over the place: drawn over him there)
/* his blade in the planks, the bottles in the air, the crawlers, the Stone: models of cubes in the place itself (island/prblight.js) */
function blObjs3(t) { const B = BL.B;
  if (B && B.st === 'sweep' && B.sub === 2 && BL.ph === 'duel') { const p = blTip(B), tug = B.open < .45 ? Math.sin(t / 22) * .1 : 0; P3.prop('cutlass', p[0], p[1], -1.5, {a: P3.yaw(-Math.cos(B.dir), -Math.sin(B.dir)), s: .62, pit: .3 + tug, rol: tug * .6, key: 'cut'}); }
  for (const b of BL.bots) { const k = Math.min(1, b.t / BN.botFly), x = lerp(b.x0, b.x, k), y = lerp(b.y0 + 30, b.y, k), z = Math.sin(k * Math.PI) * 34 + (1 - k) * 30, w = b.t * 15 * (b.sp || 1); if (Math.floor(b.t * 24) !== b.w3) { b.w3 = Math.floor(b.t * 24); bSp3({k: 'wisp', x, y, z, vx: bRnd(-6, 6), vz: 10}); }
    if (b.k3 == null) b.k3 = Math.random(); P3.prop('rotflask', x, y, z + 4, {a: P3.yaw(b.x - b.x0, b.y - b.y0 - 30), pit: w, key: b.k3}); P3.light(x, y, z + 4, 30, 5, .5); }
  for (const c of BL.crawl) { if (c.k3 == null) c.k3 = Math.random(); if (c.dead) { P3.mark('pool', c.x, c.y, 11, {c: [[44, 14, 66], [106, 40, 162], [220, 144, 255]], k: Math.min(1, .5 + c.dead * 3), a: Math.min(1, (.75 - c.dead) * 4), s: c.k3, g: .4, reach: 1.2}); P3.prop('bugD', c.x, c.y, 0, {a: c.a3 || 0, key: c.k3, fade: Math.max(0, c.dead - .35) * 2.4}); continue; }
    if (c.t < .74) { const u = Math.min(1, c.t / .5), o = c.t < .5 ? 1 : 1 - (c.t - .5) / .24; P3.mark('pool', c.x, c.y, 12, {c: [[44, 14, 66], [106, 40, 162], [220, 144, 255]], k: Math.min(1, .3 + u), a: Math.min(1, o * 2), s: c.k3, g: .5, reach: 1.2}); if (c.t < .5) { P3.prop('rotblob', c.x, c.y, -1, {s: .25 + .75 * u + .05 * Math.sin(t / 40), a: c.k3 * 6, key: 'b' + c.k3}); continue; } }
    const up = c.t < .74 ? (1 - (c.t - .5) / .24) * -9 : Math.abs(Math.sin(c.ph * 25)) * 1.2, x0 = c.x3 == null ? c.x : c.x3, y0 = c.y3 == null ? c.y : c.y3, dx = c.x - x0, dy = c.y - y0; if (c.a3 == null) c.a3 = P3.yaw(c.vx, .4); if (Math.hypot(dx, dy) > .3) { const d = bAngd(P3.yaw(dx, dy), c.a3); c.a3 += d * .3; } c.x3 = c.x; c.y3 = c.y;
    P3.prop(Math.floor(c.ph * 14) % 2 ? 'bug0' : 'bug1', c.x, c.y, up, {a: c.a3, key: c.k3, hide: 1}); }
  const J = BL.jw; if (J && !bJwOver()) P3.prop('rotstone', J.x, J.y, J.z + 7 + Math.sin(t / 300) * 1.5, {a: t / 535, s: .6, key: 'jw'}); }
function blObjs(m, dt, t) {
  const out = []; blBlightObj(out, t); if (BL.bfx && window.bossFx && bossFx.live && bossFx.objs) bossFx.objs(out);
  if (!B3 && BL.FX && BL.part === 1 && (BL.ph === 'intro' || BL.ph === 'duel' || BL.ph === 'taunt' || BL.ph === 'tf' || BL.ph === 'lost')) for (const [k, x, y] of BL_PROPS) { const f = BL.FX[k][0]; out.push({img: SEA_BLANK_BL, x: 0, y: 0, base: y, after() { lx.drawImage(f.c, Math.round(X(x)) - f.ax, Math.round(Y(y)) - f.ay); }}); }
  const r3 = bP3(); if (r3) blObjs3(t); else for (const p of BL.sp) if (p.sort) out.push({img: SEA_BLANK_BL, x: 0, y: 0, base: p.y - bE(0, 2), ...bB(p, p.x, p.y, 24, 30), glow: true, after() { const F = BL.FX[p.k], f = F[Math.min(F.length - 1, Math.floor(p.t / p.l * F.length))]; lx.drawImage(f.c, Math.round(X(p.x)) - f.ax, Math.round(Y(p.y) - p.z) - f.ay); }});   // (the splash and the shot's splinters sort with you)
  const B0 = BL.B; if (!r3 && B0 && BL.FX && B0.st === 'sweep' && B0.sub === 2 && BL.ph === 'duel') { const p = blTip(B0), ca = Math.cos(B0.dir), f = BL.FX.stuck[ca > .3 ? 0 : ca < -.3 ? 2 : 1], tug = B0.open < .45 && Math.floor(t / 80) % 2 ? (ca > 0 ? -1 : 1) : 0;
    out.push({img: SEA_BLANK_BL, x: 0, y: 0, base: p[1] - .5, ...bB('blStuck', p[0], p[1], 16, 24), after() { lx.drawImage(f.c, Math.round(X(p[0])) - f.ax + tug, Math.round(Y(p[1])) - f.ay); }}); }
  if (!r3) for (const b of BL.bots) { const k = Math.min(1, b.t / BN.botFly), x = lerp(b.x0, b.x, k), y = lerp(b.y0 + 30, b.y, k), z = Math.sin(k * Math.PI) * 34 + (1 - k) * 30;
    if (BL.FX) { if (Math.floor(b.t * 30) !== Math.floor((b.t - .016) * 30)) bSp('wisp', x, y, z, {l: .42, vz: 10, vx: bRnd(-6, 6)}); const F = BL.FX.bottle, f = F[((Math.floor(b.t * 20) * (b.sp || 1)) % 8 + 8) % 8];
      out.push({img: SEA_BLANK_BL, x: 0, y: 0, base: y + bE(0, 30), ...bB(b, x, y, 14, 90), glow: true, after() { lx.drawImage(f.c, Math.round(X(x)) - f.ax, Math.round(Y(y) - z) - f.ay); }}); continue; }
    out.push({img: SEA_BLANK_BL, x: 0, y: 0, base: y + 30, after() { lx.drawImage(BSP.bot, X(x) - 2, Y(y) - Math.round(z) - 6); }}); }
  if (r3) ; else if (BL.FX) for (const c of BL.crawl) { const FX = BL.FX, L = c.vx < 0 ? 'L' : '';
    if (B3) c.dk3 = 1.6; out.push({img: SEA_BLANK_BL, x: 0, y: 0, base: c.y, ...bB(c, c.x, c.y, 22, 34), after() { const x = Math.round(X(c.x)), y = Math.round(Y(c.y));
      if (c.dead) { const f = FX.bug_die[Math.min(5, Math.floor(c.dead / .75 * 6))]; lx.drawImage(f.c, x - f.ax, y - f.ay); return; }
      if (c.t < .5) { const f = FX.bug_spawn[Math.min(5, Math.floor(c.t / .5 * 6))]; lx.drawImage(f.c, x - f.ax, y - f.ay); return; }
      if (c.t < .74) { const f = FX.bug_spawn[6 + Math.min(2, Math.floor((c.t - .5) / .08))]; lx.drawImage(f.c, x - f.ax, y - f.ay); }
      shadow(x, y, 7, 2, .3); const up = c.t < .74 ? Math.round((1 - (c.t - .5) / .24) * 9) : 0, f = c.t < .74 ? FX['bug_idle' + L][Math.floor(c.t * 12) % 4] : FX['bug_walk' + L][Math.floor(c.ph * 16) % 4], h = f.c.height - up;
      if (h > 0) lx.drawImage(f.c, 0, 0, f.c.width, h, x - f.ax, y - f.ay + up, f.c.width, h); }}); }
  else for (const c of BL.crawl) { const im = c.dead ? BSP.crD : Math.floor(c.ph * 6) % 2 ? BSP.cr0 : BSP.cr1, h = Math.round(im.height * (c.dead ? 1 : c.up)); if (h <= 0) continue;
    out.push({img: SEA_BLANK_BL, x: 0, y: 0, base: c.y, after() { if (c.dead && c.dead > .3) lx.globalAlpha = 1 - (c.dead - .3) / .2; lx.drawImage(im, 0, 0, im.width, h, X(c.x) - 4, Y(c.y) - h + 1, im.width, h); lx.globalAlpha = 1; }}); }
  if (!r3) for (const T of BL.tend) if (T.t >= 0) out.push({img: SEA_BLANK_BL, x: 0, y: 0, base: T.y, ...bB(T, T.x, T.y, 14, 34), glow: true, after() { blTendDraw(T, t); }});
  const M = BL.M; if (M && !M.gone) { const f0 = mFrame(M.pose || 'idle0', mPic(M)), f = (M.scale || 1) < 1 ? blScaled(f0, M.scale) : f0, jit = M.flinch > 0 || (M.st === 'slam' && M.sub === 2 && M.t > M.hold - .45) || (BL.ph === 'pin' && BL.sub === 7) ? (Math.floor(t / 45) % 2 ? 1 : -1) : 0, lift = Math.round(M.lift || 0), ln = B3 ? B3.lean(M, t) : [0, 0], Mx = M.x + ln[0], My = M.y + ln[1];
    out.push({img: SEA_BLANK_BL, x: 0, y: 0, base: My + 2, ...bB(M, Mx, My, 101, 170), glow: true, after() { const bx = Math.round(XP(Mx)) - f.ax + jit, by = Math.round(YP(My)) - f.ay - lift;
        const sk = lift ? Math.max(.15, 1 - lift / 320) : 1; if (!bP3() || !P3.mark('shade', Mx, My, 44 * sk, {a: .55 * sk + .1, reach: 1.2})) shadow(X(Mx), Y(My) + 2, 48 * sk, 20 * sk, .38 * sk + .05);
        const me = WL.me, v = me && (B3 ? W3Q.turnd(me.x - Mx, me.y - My) : [me.x - M.x, me.y - M.y]), hid = me && !BL.grab && v[1] < 0 && v[1] > -bE(140, 90) && Math.abs(v[0]) * bE(1.173, 1) < f.c.width / 2 - 6; M.see = clamp((M.see == null ? 1 : M.see) + (hid ? -1 : 1) * .08, .5, 1);   // (you, behind him: he goes see-through, as the crab cove's pillars do)
        lx.globalAlpha = M.see * (M.flinch > 0 && Math.floor(t / 50) % 2 ? .6 : 1); lx.drawImage(f.c, bx, by); lx.globalAlpha = 1;
        if (M.burn > 0) { lx.save(); lx.globalCompositeOperation = 'lighter'; lx.globalAlpha = Math.min(.85, M.burn * .9) * (.7 + .3 * Math.sin(t / 60)); lx.drawImage(blTint(f.c, '#c880ff'), bx, by); lx.restore(); }
        if (BL.grab && M.st === 'grab' && M.sub === 3) { const h = B3 ? B3.grip(M) : mHand(M, 'reach', BL.grab.sd), x = B3 ? X(Mx) + h[3] : X(h[0]), y = B3 ? Y(My) + h[4] - 22 : Y(h[1]) - 22; lx.fillStyle = '#ffffff'; if (Math.floor(t / 120) % 2) lx.fillRect(x - 1, y - 6, 3, 3); } if (B3) B3.eyes(M, t, Mx, My); }}); }
  const K = BL.K; if (K && typeof crabFrame === 'function' && typeof KC !== 'undefined' && KC.J) { const f = crabFrame(K.pose, 0, kAi(K)), sink = Math.round(K.sink || 0);
    out.push({img: SEA_BLANK_BL, x: 0, y: 0, base: K.y + (BL.ph === 'pin' ? -10 : 2), ...bB('blKing', K.x, K.y, 101, 180), glow: true, after() { const bx = Math.round(XP(K.x)) - f.ax, by = Math.round(YP(K.y)) - f.ay + (B3 ? B3.sea : 0), hgt = f.c.height - sink;
        if (BL.ph === 'end' && blSea()) { blInSea(f.c, 'blK|' + K.pose + '|' + kAi(K), bx, by + sink, by + f.c.height - 6, X(K.x), clamp(1 - sink / 96, 0, 1), K.pour || 0, t, dt, K.ks || (K.ks = {}), false); if (B3) B3.kingEyes(K, f, by + sink, t); return; }
        if (hgt <= 0) return;
        const dz = sink && hgt > 8; if (!sink && !(bP3() && P3.mark('shade', K.x, K.y, 42, {a: .6, reach: 1.2}))) shadow(X(K.x), Y(K.y) + 2, 46, 21, .34);
        if (dz) { lx.save(); lx.beginPath(); lx.rect(bx - 2, by + sink, f.c.width + 4, hgt - 6); if (typeof seaDitherRows === 'function') seaDitherRows(bx - 2, f.c.width + 4, by + sink + hgt - 6, [14, 11, 8, 5, 3, 1]); lx.clip(); }
        lx.drawImage(f.c, 0, 0, f.c.width, hgt, bx, by + sink, f.c.width, hgt); if (dz) lx.restore();
        if (sink) { const water = BL.ph === 'end'; lx.fillStyle = water ? '#bfeff2' : '#2a2638'; for (let i = 0; i < 18; i++) { const a = i / 18 * bTAU + (water ? t / 500 : 0); lx.fillRect(Math.round(X(K.x) + Math.cos(a) * 44), Math.round(by + f.c.height + Math.sin(a) * 7 - 8), 2, water ? 1 : 2); } } }}); }
  const KO = BL.KO, KP = typeof BOSSES !== 'undefined' && BOSSES.P.koral; if (KO && KP) { const kd = KO.d != null ? KO.d : 7, kp = (KO.bow || 0) > .35 ? 'bow' : 'idle', KF = KP[kp][kd], im = KF.c, F = {w: im.width, h: im.height, gy: KF.ay}, bow = Math.round((KO.bow || 0) * 4);   // (3 Dec: his drawn art, facing down-left; was kraken.js's front picture)
    out.push({img: SEA_BLANK_BL, x: 0, y: 0, base: KO.y, ...bB('blKoral', KO.x, KO.y, 101, 180), glow: true, after() {
        if (KO.dock && blSea()) { const wl = Math.round(Y(KO.y)) + (B3 ? B3.sea : 0), top = Math.round(wl - F.gy - 12 + (1 - KO.up) * (F.h + 8) + bow + Math.sin(t / 700) * 1.5); blInSea(im, 'koral|' + kp + kd, Math.round(X(KO.x) - F.w / 2), top, wl, X(KO.x), KO.up, KO.pour || 0, t, dt, KO.ks || (KO.ks = {}), true); const A = BOSSES.J.at && BOSSES.J.at.koral && BOSSES.J.at.koral[kd]; if (A && A.eyes && KO.up > .4 && kp === 'idle') (B3 ? lightsNow : lights)(A.eyes.map((e, k) => [KO.x - F.w / 2 + e[0], cam.y + top + e[1], 9, '255,140,255', .8 * KO.up, 70 + k]).filter(q => q[1] - cam.y < wl - 1), t); return; }
        const vis = Math.round(F.h * (KO.dock ? KO.up : KO.up * .78)), top = Math.round(Y(KO.y) - vis + bow + Math.sin(t / 700) * 1.5), x0 = Math.round(X(KO.x) - F.w / 2); if (vis < 3) return;
        lx.save(); lx.beginPath(); lx.rect(x0 - 2, top, F.w + 4, vis - bow - 4); if (typeof seaDitherRows === 'function') seaDitherRows(x0 - 2, F.w + 4, top + vis - bow - 4, [14, 11, 8, 5, 3, 1]); lx.clip(); lx.drawImage(im, 0, 0, F.w, F.h, x0, top, F.w, F.h); lx.restore();
        lx.fillStyle = KO.dock ? '#bfeff2' : '#e0a8ff'; for (let i = 0; i < 22; i++) { const a = i / 22 * bTAU + t / 600, rx = F.w * .42; lx.fillRect(Math.round(X(KO.x) + Math.cos(a) * rx), Math.round(Y(KO.y) - 4 + Math.sin(a) * 6), 2, 1); } }}); }
  for (const g of BL.G) { const im = BL.P[g.k]; if (im && g.air) {   // (4 Dec) the ghosts in the crater: in the air, see-through; the one speaking glows and lifts
      out.push({img: SEA_BLANK_BL, x: 0, y: 0, base: g.y, ...bB(g, g.x, g.y, 18, 110), glow: true, after() { if (g.a <= 0) return; const sp = BL.ph === 'fall' && BL.sub === 7 && BL.say && BL_GHOSTS[BL.say.i] && BL_GHOSTS[BL.say.i][0] === g.idx, bob = Math.round(Math.sin(t / 600 + g.ph) * 1.5) + (sp ? -2 : 0);
          const x0 = Math.round(X(g.x) - im.width / 2), top = Math.round(Y(g.y) - im.height - (g.z || 0)) + bob; shadow(X(g.x), Y(g.y), 6, 2, .14 * g.a); lx.globalAlpha = .85 * g.a; lx.drawImage(im, x0, top);
          const gl = (g.glow || 0) + (sp ? .3 : 0); if (gl > 0) { lx.globalCompositeOperation = 'lighter'; lx.globalAlpha = Math.min(.5, gl) * g.a; lx.drawImage(blTint(im, '#bff8f0'), x0, top); lx.globalCompositeOperation = 'source-over'; } lx.globalAlpha = 1; }}); continue; }
    if (!im || g.up <= 0) continue;
    out.push({img: SEA_BLANK_BL, x: 0, y: 0, base: g.y, ...bB(g, g.x, g.y, 20, 50), glow: true, after() { const vis = Math.round(im.height * ease(g.up)) - Math.round(g.sink || 0), bob = Math.round(Math.sin(t / 600 + g.ph) * 1.5), x0 = Math.round(X(g.x) - im.width / 2), top = Math.round(Y(g.y) - vis + bob); if (vis < 2) return;
        lx.save(); lx.globalAlpha = .82; lx.beginPath(); lx.rect(x0 - 1, top, im.width + 2, vis - 3); if (typeof seaDitherRows === 'function') seaDitherRows(x0 - 1, im.width + 2, top + vis - 3, [12, 8, 4, 2]); lx.clip(); lx.drawImage(im, x0, top); lx.restore();
        lx.fillStyle = 'rgba(200,250,240,.5)'; for (let i = 0; i < 8; i++) { const a = i / 8 * bTAU + t / 400 + g.ph; lx.fillRect(Math.round(X(g.x) + Math.cos(a) * 9), Math.round(Y(g.y) + Math.sin(a) * 2), 1, 1); } }}); }
  const J = BL.jw; if (J && (!r3 || bJwOver()) && typeof stackFrame === 'function') { const jm = stackFrame('crab_jewel', 0, Math.floor(t / 70) % 48); if (jm) out.push({img: SEA_BLANK_BL, x: 0, y: 0, base: J.y + bE(4, 60), ...bB('blStone', J.x, J.y, 20, 150), glow: true, after() { lx.drawImage(jm, X(J.x) - (jm.width >> 1), Y(J.y) - jm.height - Math.round(J.z) + Math.round(Math.sin(t / 300) * 1.5)); }}); }
  return out;
}
/* (2 Dec, his rule: never a flat straight line where something meets the water) at the dock the King, Koral and Blight going under all use kraken.js's own
   krKoralSea: the line is the sea's swell with a chop, white water where they break it, the part under it carried on tinted and thinned, a burst as they
   surge up, water pouring off them. st: their own {} (drops, rings, heap) */
const blSea = typeof window !== 'undefined' && (() => typeof krKoralSea === 'function');
function blInSea(im, key, x0, top, wl, cx, up, pour, t, dt, st, mute, tint) { const F = {w: im.width, h: im.height}, RD = Math.round(lerp(120, 40, up) / 8) * 8;
  krKoralSea({im, sx: 0, F, x0, top, wl, cx, sw: 0, up, RD, subs: [[.5 * Math.max(.2, up), tint || 'rgba(30,50,96,.6)']], pour, t, dt, key, mute}, st); }
const BL_TINT = new WeakMap();
function blTint(c, col) { let m = BL_TINT.get(c); if (m) return m; m = mk(c.width, c.height); const x = m.getContext('2d'); x.drawImage(c, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = col; x.fillRect(0, 0, c.width, c.height); BL_TINT.set(c, m); return m; }
function blTendDraw(T, t) {   // a rot tendril bursting out of the ground: it shoots up, sways, and sinks back
  const k = T.t < .15 ? T.t / .15 : T.t > .75 ? Math.max(0, (.95 - T.t) / .2) : 1, h = Math.round(24 * k), x0 = X(T.x), y0 = Y(T.y); if (h < 1) return;
  blEll(x0, y0, 5, 2, '#1a0a26');
  for (let i = 0; i < h; i++) { const w = Math.max(1, Math.round(3.2 * (1 - i / 26))), sx = Math.round(Math.sin(i * .28 + t / 160 + T.ph) * (i / 9)), y = y0 - i;
    lx.fillStyle = BK; lx.fillRect(x0 + sx - w - 1, y, w * 2 + 3, 1); lx.fillStyle = i % 5 === 2 ? '#c27cff' : '#6c2a8e'; lx.fillRect(x0 + sx - w, y, w * 2 + 1, 1); lx.fillStyle = '#3a1450'; lx.fillRect(x0 + sx - w, y, 1, 1); }
  const tx = x0 + Math.round(Math.sin((h - 1) * .28 + t / 160 + T.ph) * ((h - 1) / 9)); lx.fillStyle = '#f4d8ff'; lx.fillRect(tx, y0 - h, 1, 1); }
function blLights(t) { if (B3) return;   /* (BL3.glow: laid on the floor before anybody is drawn) */
  const L = [], B = BL.B, M = BL.M, K = BL.K;
  if (BL.part === 1 && BL.ph !== 'pin') { for (const [x, y] of [[72, 200], [408, 200], [204, 116], [274, 116], [72, 298]]) L.push([x, y, 26, '255,170,70', .34, x]); }
  else { L.push([PIT_MID[0], PIT_MID[1], 70, '150,60,230', .18 + .05 * Math.sin(t / 700), 1]); for (let i = 0; i < 8; i++) { const a = i / 8 * bTAU; L.push([PIT_MID[0] + Math.cos(a) * 180, PIT_MID[1] + Math.sin(a) * 150, 40, '170,80,255', .25, 10 + i]); } }
  for (const p of BL.pools) L.push([p.x, p.y, 14, '170,80,255', .3 * Math.min(1, (p.l - p.t) / .8), p.seed]);
  for (const T of BL.tend) L.push([T.x, T.y - (T.t >= 0 ? 12 : 0), T.t >= 0 ? 16 : 10, '190,90,255', .4, T.ph]);
  if (B && B.st !== 'ruin' && B.st !== 'change' && B.st !== 'kneel' && !(B.st === 'fall' && (BL.sub >= 3 || (B.mi || 0) >= 4))) L.push([B.x + (B.face === 'left' ? -4 : 4), B.y - 23, 6, '200,110,255', .6, 4]);   // his burning eye
  if (B && B.st === 'change') { const k = ramp(B.t, 0, 3.4); L.push([B.x, B.y - 14, 20 + 60 * k, '170,80,255', .3 + .5 * k, 30], [B.x, B.y - 14, 8 + 20 * k, '255,230,255', .4 * k, 31]); }
  if (M && !M.gone && BL.J) { for (const p of typeof bossAt === 'function' ? bossAt('mon', 'idle', M.x, M.y - (M.lift || 0), mAi(M), 'eyes') : []) L.push([p[0], p[1], 8, '230,140,255', .5 + .2 * Math.sin(t / 90), 40]); L.push([M.x, M.y - 30 - (M.lift || 0), 44, '140,50,220', .18, 41]);
    if (M.stuckAt) L.push([M.stuckAt[0], M.stuckAt[1] - 6, 22, '200,110,255', .45 + .15 * Math.sin(t / 80), 42]);
    if (M.burn > 0) L.push([M.x, M.y - 40, 60 + 80 * M.burn, '220,170,255', .5 + .4 * M.burn, 43], [M.x, M.y - 40, 30 + 40 * M.burn, '255,255,255', .4 * M.burn, 44]); }
  if (K && typeof KC !== 'undefined' && KC.J && (K.sink || 0) < 44) { for (const p of kAt(K, 'eyes')) L.push([p[0], p[1] + (K.sink || 0), 9, '176,150,255', .5, 50 + p[0]]); if (K.pose === 'calm') { const c = kAt(K, 'gem'); L.push([c[0], c[1] + (K.sink || 0), 26, '200,120,255', .6, 52]); } }
  const J = BL.jw; if (J) { const big = BL.ph === 'pin' && BL.sub === 7 ? ramp(BL.t, 0, 3) : 0; L.push([J.x, J.y - J.z - 6, 20 + 120 * big, '220,130,255', .6 + .4 * big, 60], [J.x, J.y - J.z - 6, 8 + 40 * big, '255,240,255', .6 + .4 * big, 61]); }
  if (BL.ph === 'end' && BL.sub === 9) { const k = ramp(BL.t, 0, 3); L.push([END_K[0] + 30, END_K[1] - 30, 40 + 400 * k, '240,220,255', .4 + .6 * k, 70], [END_K[0] + 30, END_K[1] - 30, 20 + 200 * k, '255,255,255', .5 * k, 71]); }
  lights(L, t);
}
function blRays(t) {   // the Stone blazing: rays out of it (the pin), pixel lines turning
  const J = BL.jw; if (!J || !(BL.ph === 'pin' && BL.sub === 7)) return;
  if (bP3()) { const k = ramp(BL.t, 0, 3), z = J.z + 10; for (let i = 0; i < 10; i++) { const a = i / 10 * bTAU + t / 2400, l = (24 + 120 * k) * (i % 2 ? .75 : 1), e = .35 + .5 * Math.sin(i * 2.4 + t / 900); P3.vol('beam', J.x + Math.cos(a) * 7, J.y + Math.sin(a) * 7, z, 1.4 + 1.2 * k, {c: [[106, 40, 162], [192, 128, 255], [246, 226, 255]], g: 1, a: .45 + .4 * k, s: i, e: [.12], to: [J.x + Math.cos(a) * l, J.y + Math.sin(a) * l, z + e * l]}); } P3.vol('orb', J.x, J.y, z, 11 + 16 * k, {c: [[106, 40, 162], [192, 128, 255], [246, 226, 255]], g: 1, d: [.1], s: .2, a: .8}); return; }
  W3at(J.x, J.y); const k = ramp(BL.t, 0, 3), cx = X(J.x), cy = Y(J.y) - Math.round(J.z) - 6, n = 12;
  lx.save(); lx.globalCompositeOperation = 'lighter'; for (let i = 0; i < n; i++) { const a = i / n * bTAU + t / 2400, len = 30 + 150 * k; lx.globalAlpha = .25 + .25 * k; lx.fillStyle = i % 2 ? '#c080ff' : '#f4d8ff';
    for (let d = 6; d < len; d += 2) lx.fillRect(Math.round(cx + Math.cos(a) * d), Math.round(cy + Math.sin(a) * d * .7), d > len * .7 ? 1 : 2, 1); } lx.restore(); }
let blHx = 6, blHt = 0;
function blHud(t) {   // game state only: your hearts, and how much of him is left
  if (BL.ph !== 'duel' && BL.ph !== 'mon') { if (window.bossFx && bossFx.barHide && bossFx.barOn()) bossFx.barHide(); return; } const top = LAND ? 6 : Math.max(youTop(), 6) + 4, g = typeof schnOn === 'function' && schnOn();
  if (t - blHt > 400 || t < blHt) { blHt = t; try { const c = $('#c').getBoundingClientRect(), e = LAND ? $('#menuBtn') : $('#chatBtn'), b = e && e.offsetParent && e.getBoundingClientRect(); blHx = b && b.width && c.width ? Math.ceil((b.right - c.left) / c.width * cam.lw) + 5 : 6; } catch (e) { blHx = 6; } }   // (beside the round button in that corner, never under it: as at the crab's)
  for (let i = 0; i < BN.hearts; i++) { const im = HEART[i < BL.hp ? (g ? 2 : 0) : 1], sh = BL.red > 0 && i === BL.hp ? (Math.floor(t / 40) % 2 ? 1 : -1) : 0; lx.drawImage(im, 0, 0, 7, 7, blHx + i * 16 + sh, top, 14, 14); }
  if (window.bossFx && bossFx.bar) { const mon = BL.ph === 'mon'; bossFx.bar({name: 'Captain Blight', theme: mon ? 'rotmon' : 'rot', icon: mon ? 'rot' : 'skull', phases: mon ? [.5] : [1 / 3, 2 / 3], below: 20}); bossFx.barSet(mon ? BL.M.hp / BN.mHp : BL.B.hp / BN.bHp); return; }   // (3 Dec, his ask: the shared boss bar, bossfx.js; the old bar below is the fallback)
  const name = 'CAPTAIN BLIGHT', hp = BL.ph === 'duel' ? BL.B.hp / BN.bHp : BL.M.hp / BN.mHp, w = 84, x0 = Math.round(cam.lw / 2 - w / 2), y0 = top + 20;
  lx.fillStyle = BK; lx.fillRect(x0 - 1, y0 - 1, w + 2, 6); lx.fillStyle = '#2a1838'; lx.fillRect(x0, y0, w, 4); lx.fillStyle = BL.ph === 'mon' ? '#a454d8' : '#e43b44'; lx.fillRect(x0, y0, Math.round(w * hp), 4); lx.fillStyle = 'rgba(255,255,255,.35)'; lx.fillRect(x0, y0, Math.round(w * hp), 1);
  const tw = name.length * 4 - 1; lx.fillStyle = BK; pxText(lx, name, Math.round(cam.lw / 2 - tw / 2) + 1, top + 13); lx.fillStyle = BL.ph === 'mon' ? '#eabcff' : '#ffd0d6'; pxText(lx, name, Math.round(cam.lw / 2 - tw / 2), top + 12);
}

/* (3 Dec) THE SUSPENSE KIT (bossfx.js, HC's): purple fog, purple fire on the crates and the ship, ash, red edges as you weaken. On from his first
   line to the King's arrival; every call guarded (the fight runs the same without it). */
/* the dock's fires (world px). The first six burn from the start and are in the phone's view of the duel (x ~120-360): the tops of the south
   pilings, the north bollards, the Black Tide's rail behind; the rest catch as he weakens (the crate stacks, more posts, the ship's deck) */
const BL_FIRES = [[205, 297, 1], [272, 297, 1], [204, 189, 1], [322, 251, 1], [292, 183, 0], [188, 249, 0], [165, 95, 1],
  [318, 93, 2], [205, 88, 2], [300, 84, 1], [136, 297, 2], [342, 297, 2], [92, 132, 2], [392, 288, 2], [160, 42, 1], [330, 40, 2]];
const BL_PROPS = [['barrel', 165, 106], ['crates', 318, 108], ['stub', 204, 196], ['stub', 322, 258], ['stub', 292, 190], ['stub', 188, 256]];   // (3 Dec) a charred barrel, a crate stack, broken railing posts on the holes' rims (never on the walkable planks): the fires sit on them
const BL_PFIRES = [[44, 120, 1], [440, 112, 1], [30, 330, 2], [452, 322, 1], [240, 26, 2], [96, 60, 0], [392, 56, 0], [60, 230, 0], [428, 232, 0]];
function blBfx(ph) { const F = window.bossFx; if (!F || !F.start) return;
  const want = BL.on && (ph === 'intro' || ph === 'crash' || (ph === 'fall' && BL.sub < 2) || ph === 'duel' || ph === 'taunt' || ph === 'tf' || ph === 'lost' || ph === 'drop' || ph === 'mon') ? BL.part : 0;
  if (want !== BL.bfx) { if (BL.bfx && F.on) F.stop(); BL.bfx = want;
    if (want) F.start({theme: 'rot', owner: 'blight', intensity: want === 1 ? .3 : .45, fires: want === 1 ? BL_FIRES : BL_PFIRES,
      arena: want === 1 ? {x: 56, y: 100, w: 370, h: 230} : {x: 80, y: 84, w: 320, h: 256}, ok: want === 1 ? (x, y) => hallOk(BLD, x, y) && Math.hypot(x - 240, y - 318) > 40 : (x, y) => pitIn(x, y, 20)}); }
  if (!BL.bfx) return; if ((BL.creak = (BL.creak || 4) - .016) <= 0) { BL.creak = bRnd(4, 10); sfx('bl_creak'); }
  F.hp(Math.max(0, BL.hp) / BN.hearts); F.boss(BL.part === 1 ? (BL.B ? Math.max(0, BL.B.hp) / BN.bHp : 1) : (BL.M ? Math.max(0, BL.M.hp) / BN.mHp : 1)); }
/* ================= (4 Dec, his ask) THE HIT: "You came all this way to bring me my stone. How kind." -> he lunges and strikes you, you fly off in a
   high arc, tumbling, and CRASH into his dock (the duel's arena): dust, cracked planks, a bounce, a groan; you get up; he strides down after you.
   PART A on Rot Island (the sea map): rot.js calls window.blightHitIntro() after his first line. His frames are drawn here (rot.js's own sprite of him is
     hidden for it), and you too (your real sprite is kept off the map while you fly: the wlDraw wrapper below), over the finished picture (present).
   PART B in the arena (ph 'crash'): you fall out of the sky onto his planks; then his line, and the duel. No fade between them: a white flash. ================= */
const BLH = {on: false, ph: '', t: 0, hide: false, fl: null, stop: 0, flash: 0, shk: 0, last: 0, o: null, rots: null, key: ''};
SFX.bl_whack = () => { tone(64, .55, {type: 'triangle', vol: .36, to: 28}); tone(110, .25, {type: 'square', vol: .1, to: 50}); hiss(.3, {vol: .3, lp: 1800}); hiss(.08, {vol: .26, hp: 3200}); tone(1900, .12, {type: 'triangle', vol: .05, at: .01}); };
SFX.bl_whoosh = () => { hiss(.6, {vol: .13, bp: 900, att: .3}); tone(260, .6, {type: 'sine', vol: .03, to: 900}); };
SFX.bl_crash = () => { tone(58, .8, {type: 'triangle', vol: .36, to: 24}); tone(36, 1, {type: 'sine', vol: .32, to: 20}); hiss(.7, {vol: .26, lp: 1100}); hiss(.2, {vol: .18, hp: 2800, at: .03}); for (let i = 0; i < 6; i++) tone(420 + Math.random() * 900, .05, {type: 'square', vol: .03, at: .05 + i * .045}); };
SFX.bl_groan = () => { tone(150, .5, {type: 'sawtooth', vol: .04, to: 112, vib: [5, 6]}); tone(124, .7, {type: 'triangle', vol: .05, to: 92, at: .4, vib: [4, 5]}); };
// your sprite: the outfit you are drawn in (wlDraw's own record, so cosmetics and powers stay), in four quarter turns; lying = the cast's knocked-out pose
function blhSet() { const o = BLH.o, set = o && typeof SP !== 'undefined' && SP[o.name]; return set || null; }
function blhRots() { const set = blhSet(), o = BLH.o; if (!set) return null; const key = o.name; if (BLH.rots && BLH.key === key) return BLH.rots;
  let c = null; if (set.front && set.front.frames) c = set.front.frames[0][0]; else if (typeof STACK !== 'undefined' && STACK[key] && typeof stackFrame === 'function') c = stackFrame(key, 0, 0); if (!c) return null;
  const out = [c]; let p = c; for (let i = 0; i < 3; i++) { const r = mk(p.height, p.width), x = r.getContext('2d'); x.imageSmoothingEnabled = false; x.translate(p.height, 0); x.rotate(Math.PI / 2); x.drawImage(p, 0, 0); out.push(r); p = r; }
  BLH.rots = out; BLH.key = key; return out; }
function blhMe(F, t) {   // F: {x, y (the ground under you), z (up), r: quarter turn | 'lie' | 'up', st: streaks on}
  const R = blhRots(); if (!R) return; if (BLH.ph === 'a') blhPen(F.x, F.y); else W3at(F.x, F.y); const set = blhSet(), gx = Math.round(X(F.x)), gy = Math.round(Y(F.y)), z = Math.round(F.z || 0);
  const sw = Math.max(2, 6 - z * .015), sa = Math.max(.08, .36 - z * .0014); shadow(gx, gy, sw, Math.max(1, sw * .35), sa);   // the shadow on the ground: small and faint high up, full as you come down
  if (F.r === 'lie') { const d = set.poses && set.poses.dead; if (d && d.img) { lx.drawImage(d.img, gx - Math.round(d.ax), gy - d.img.height + 1); return; } const c = R[1]; lx.drawImage(c, gx - (c.width >> 1), gy - c.height + 1); return; }
  if (F.r === 'up') { const c = R[0]; lx.drawImage(c, gx - (c.width >> 1), gy - c.height + 1 - z); return; }
  const c = R[(F.r | 0) & 3], cy = gy - z - 12;
  if (F.st && (F.vx || F.vy || F.vz)) { const vx = F.vx || 0, vy = (F.vy || 0) - (F.vz || 0), L = Math.hypot(vx, vy) || 1, ux = -vx / L, uy = -vy / L;   // motion streaks behind you
    for (let k = -1; k <= 1; k++) { const ox = -uy * k * 4, oy = ux * k * 4, n = k ? 10 : 16; for (let i = 6; i < 6 + n; i++) { if ((i + k) % 2 && i > 10) continue; lx.fillStyle = i < 10 ? '#ffffff' : '#c8c0e8'; lx.fillRect(Math.round(gx + ux * i + ox), Math.round(cy + uy * i + oy), 1, 1); } } }
  lx.drawImage(c, gx - (c.width >> 1), cy - (c.height >> 1)); }
const blh3 = () => !!(window.P3 && P3.on());
function blhStar(x, y, k) {   // the impact: a hard white star, its rays thrown out
  const n = 10, L = 6 + 16 * k; lx.fillStyle = k < .4 ? '#ffffff' : '#ffd25e'; for (let i = 0; i < n; i++) { const a = i / n * bTAU + .3, l = L * (i % 2 ? .6 : 1); for (let d = 3 + k * 6; d < l; d++) if (k < .5 || d % 2) lx.fillRect(Math.round(x + Math.cos(a) * d), Math.round(y + Math.sin(a) * d * .8), 1, 1); }
  if (k < .35) { lx.fillStyle = '#ffffff'; lx.fillRect(Math.round(x) - 3, Math.round(y) - 1, 7, 3); lx.fillRect(Math.round(x) - 1, Math.round(y) - 3, 3, 7); } }
window.blightHitIntro = () => { const m = WL.me; if (!m || BL.on || BL.going || BLH.on || scene !== scenes.town || blS() < 13 || (blS() >= 14 && !BL.lab) || typeof SEA === 'undefined' || m.loc !== SEA || typeof rtAt !== 'function') return false;
  BL.going = true; BL.cb = {}; BL.from = blFrom(m); m.path = []; m.todo = null; m.walk = false; WL.sel = null; wlMenu();
  const P = rtAt('blight'); Object.assign(BLH, {on: true, ph: 'w', t: 0, P: [P[0], P[1]], ud: null, S: null, fl: null, stop: 0, flash: 0, shk: 0, hit: 0, last: performance.now()}); hallBars(true); blhBtns(true);
  ldWait(Promise.all([blLoad(), blOp('blStart'), ...(rt3() && W3D.ready ? (W3D.lean ? [BLD] : [BLD, BLP]).map(l => W3D.ready(l)) /* both asked for at once: the crater then stands ready when he changes, and the sea is kept for the way back */ : [])]), {max: 40000, live: () => scene === scenes.town && WL.me === m}).then(() => { if (BLH.ph === 'w') { BLH.ph = 'a'; BLH.t = 0; BLH.hide = true; if (typeof rotBlight === 'function') rotBlight(false); } },
    e => { BL.going = false; Object.assign(BLH, {on: false, ph: '', hide: false}); hallBars(false); blhBtns(false); if (!e.left) wlSay(ldWhy(e, 'The dock is not loading. Try again.'), 'bad'); });
  return true; };
{ const st = document.createElement('style'); st.textContent = '#phone.blHitOn #pqBtn,#phone.blHitOn #fishRodBtn,#phone.blHitOn #fishBookBtn{visibility:hidden}'; document.head.appendChild(st); }
const blhBtns = on => { const p = $('#phone'); if (p) { p.classList.toggle('blHitOn', !!on); p.classList.toggle('pqCut', !!on); } };   // (nothing on the picture but the picture)
function blhAbort() { blhBtns(false); Object.assign(BLH, {on: false, ph: '', hide: false, fl: null}); BL.going = false; hallBars(false); if (typeof rotBlight === 'function') rotBlight(true); if (typeof OC !== 'undefined') { OC.shx = OC.shy = 0; } }
const blhPen = (x, y) => { if (rt3()) SEA3F.at(x, y); };   // (3D: what is drawn next stands on the island's ground there)
function blhA(dt) {   // PART A, a frame of it (called from present: the sea map is drawn, not yet shown)
  const m = WL.me, H = BLH; if (!m || m.loc !== SEA || scene !== scenes.town) { blhAbort(); return; } m.path = []; m.todo = null; m.walk = false;
  H.shk = Math.max(0, H.shk - dt); if (typeof OC !== 'undefined') { const a = H.shk > 0 ? Math.round(H.shk * 8) : 0; OC.shx = a ? Math.round((Math.random() - .5) * a) : 0; OC.shy = a ? Math.round((Math.random() - .5) * a * .7) : 0; }
  if (H.stop > 0) { H.stop -= dt; dt = 0; } H.t += dt; const T = H.t, P = H.P, A = BL.AN;
  if (!H.S) { const q3 = rt3(), sg = (q3 ? W3Q.turnd(m.x - P[0], m.y - P[1])[0] : m.x - P[0]) >= 0 ? 1 : -1, by = q3 ? W3D.cur.H.turn(-sg * 11, 1) : [-sg * 11, 1]; H.side = sg; H.S = [m.x + by[0], m.y + by[1]]; H.walkT = Math.max(.2, Math.hypot(H.S[0] - P[0], H.S[1] - P[1]) / 125);   // he stops right beside you
    const I = typeof ROT !== 'undefined' && ROT.I; let tx = m.x, ty = m.y - 30;   // where you come down: INTO the island's rock, a short way in from where you stood
    if (I) { const ang = Math.atan2(I.cy - m.y, I.cx - m.x); for (let d = q3 ? 84 : 44; d <= (q3 ? 200 : 130); d += 3) { const x = m.x + Math.cos(ang) * d, y = m.y + Math.sin(ang) * d; if (typeof seaMode === 'function' && seaMode(x, y) === 'land' && d >= 60 && !(q3 && [[0, 0], [9, 0], [-9, 0], [0, 7]].some(o => { const h = SEA3F.up(x, y); return Math.abs(SEA3F.up(x + o[0], y + o[1]) - h) > 4 || W3D.hid(x + o[0], y + o[1], h + 3); }))) {   // (3D: a level spot of rock that you can see)
          tx = x; ty = y; break; } } }
    H.tgt = [tx, ty]; H.pp = []; H.hole = null; }
  const fk = H.side > 0 ? 's' : 'l', k0 = Math.min(1, T / H.walkT), sx = lerp(P[0], H.S[0], k0), sy = lerp(P[1], H.S[1], k0);
  let fr; if (T < H.walkT) fr = A['walk_' + fk][Math.floor(T * 24) % 8];   // a few quick steps: his walk, fast
  else if (!H.hit) fr = A['punch_' + fk][0]; else fr = A['punch_' + fk][T - H.hitT < .3 ? 1 : 2];   // the fist drawn back low; the UPPERCUT
  if (T >= H.walkT + .22 && !H.hit) { H.hit = 1; H.hitT = T; H.hb = 0; H.bm = null; H.stop = .15; H.shk = .55; sfx('bl_whack'); sfx('punch'); sfx('bl_hit');   // (no screen flash: his rule; a small star at the blow)
    H.hx = m.x; H.hy = m.y; H.fl = {x: m.x, y: m.y, z: 4, vx: 0, vy: 0, vz: 520, r: 0, st: 1, x0: m.x, y0: m.y}; }
  const F = H.fl; if (F && dt && !F.down) { const ft = T - H.hitT; F.z += F.vz * dt; F.vz -= 560 * dt; F.r = Math.floor(ft * 14);   // straight up, spinning, and back down...
    const k = clamp((ft - .6) / 1.26, 0, 1); F.x = lerp(F.x0, H.tgt[0], k); F.y = lerp(F.y0, H.tgt[1], k);   // ...drifting in over the rock as you fall
    if (ft > .25 && !F.wh) { F.wh = 1; sfx('bl_whoosh'); } if (ft > 1.2 && !F.wh2) { F.wh2 = 1; sfx('bl_whoosh'); }
    if (F.z <= 0 && F.vz < 0) { F.z = 0; F.down = T; H.stop = .12; H.shk = .95; sfx('bl_crash'); sfx('bl_slam'); sfx('crab_break'); H.hole = blhHole(F.x, F.y);   // ...INTO the rock: it cracks open
      for (let i = 0; i < 46; i++) { const a = Math.random() * bTAU, v = 30 + Math.random() * 110; H.pp.push({x: F.x, y: F.y, z: 2, vx: Math.cos(a) * v, vy: Math.sin(a) * v * .5, vz: 60 + Math.random() * 160, t: 0, l: .6 + Math.random() * .7, c: ['#2a2230', '#3a3448', '#5a5068', '#8a8098', '#5a5068'][i % 5], s: i % 4 ? 1 : 2}); }
      for (let i = 0; i < 7; i++) H.pp.push({x: F.x + (Math.random() - .5) * 26, y: F.y + (Math.random() - .5) * 10, z: 0, vx: (Math.random() - .5) * 16, vy: 0, vz: 8, t: -i * .05, l: .7, puff: 1}); } }
  // draw: his walk and blow; you (stood, then flying); the hole, the debris, the dust
  const me = () => { if (F) { if (!F.down) blhMe(F, 0); return; } blhPen(m.x, m.y); const set = blhSet(); if (!set) return; const ds = set[m.dir] || set.front, c = ds.frames[0][0], gx = Math.round(X(m.x)), gy = Math.round(Y(m.y)); shadow(gx, gy, 4, 1.5, .35);
      if (ds.flip) { lx.save(); lx.translate(gx + (ds.w - (ds.w >> 1)), gy - ds.h + 1); lx.scale(-1, 1); lx.drawImage(c, 0, 0); lx.restore(); } else lx.drawImage(c, gx - (ds.w >> 1), gy - ds.h + 1); };
  const him = () => { blhPen(sx, sy); shadow(Math.round(X(sx)), Math.round(Y(sy)), 7, 2.5, .35); lx.drawImage(fr, Math.round(XP(sx)) - BL.anc[0], Math.round(YP(sy)) - BL.anc[1]); };
  if (H.hole) blhHoleDraw(H.hole);
  if (rt3() ? W3Q.turnd((F ? F.x : m.x) - sx, (F ? F.y : m.y) - sy)[1] >= 0 : (F ? F.y : m.y) >= sy) { him(); me(); } else { me(); him(); }
  if (H.hit && T - H.hitT < .34 && blh3()) { const k = (T - H.hitT) / .34, W = [[255, 190, 70], [255, 232, 150], [255, 255, 255]]; if (!H.hb) { H.hb = 1; P3.burst(H.hx, H.hy, 20, 14, {c: W, v: 120, up: 90, l: .4, em: 1}); } P3.vol('orb', H.hx, H.hy, 20, 9 * (1 - k * .7), {c: W, g: 1, d: [.3], s: .4}); for (let i = 0; i < 6; i++) { const a = i * 1.05 + .4, e = .5 * Math.sin(i * 2.1), r0 = 5 + 13 * k, r1 = 9 + 18 * Math.sqrt(k), u = [Math.cos(a) * Math.cos(e), Math.sin(a) * Math.cos(e), Math.sin(e)]; P3.vol('beam', H.hx + u[0] * r0, H.hy + u[1] * r0, 20 + u[2] * r0, 1.5 - k, {c: W, g: 1, s: i, e: [.2], to: [H.hx + u[0] * r1, H.hy + u[1] * r1, 20 + u[2] * r1]}); } P3.light(H.hx, H.hy, 20, 70, 0, 1 - k); }
  else if (H.hit && T - H.hitT < .3) { blhPen(H.hx, H.hy); blhStar(Math.round(X(H.hx)), Math.round(Y(H.hy)) - 22, (T - H.hitT) / .3); }
  if (F) blhPen(F.x, F.y);
  if (F && F.down && blh3()) blBoom3(H, F.x, F.y); else if (F && F.down && T - F.down < .26) blhStar(Math.round(X(F.x)), Math.round(Y(F.y)) - 3, (T - F.down) / .26);
  if (blh3()) { for (const p of H.pp) if (!p.puff) P3.part(p.x, p.y, 2, {vx: p.vx, vy: p.vz * 1.15, vz: p.vy * 1.6, g: 380, b: 1, l: p.l + .5, s: p.s, c: [1, 3, 5].map(i => parseInt(p.c.slice(i, i + 2), 16))}); H.pp.length = 0; }
  for (let i = H.pp.length - 1; i >= 0; i--) { const p = H.pp[i]; p.t += dt; if (p.t >= p.l) { H.pp.splice(i, 1); continue; } if (p.t < 0) continue;
    if (p.puff) { const Fp = BL.FX && BL.FX.puff; if (Fp) { const f = Fp[Math.min(Fp.length - 1, Math.floor(p.t / p.l * Fp.length))]; lx.drawImage(f.c, Math.round(X(p.x)) - f.ax, Math.round(Y(p.y) - p.z - p.t * 14) - f.ay); } continue; }
    p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.vz -= 380 * dt; if (p.z < 0) { p.z = 0; p.vz *= -.25; p.vx *= .5; p.vy *= .5; } lx.fillStyle = p.c; lx.fillRect(Math.round(X(p.x)), Math.round(Y(p.y) - p.z), p.s, p.s); }
  if (rt3()) W3D.whole();
  if (F && F.down && T - F.down > .5) blhCut(); }   // the cut: straight onto his dock, under the rubble
/* the hole you smash in his island: a dark pit, a broken lighter lip, cracks running out through the rock */
function blhHole(x, y) { const cr = []; for (let i = 0; i < 8; i++) { let a = i / 8 * bTAU + Math.random() * .5, px = 0, py = 0; const pts = []; const L = 6 + Math.random() * 10; for (let d = 0; d < L; d++) { a += (Math.random() - .5) * .8; px += Math.cos(a); py += Math.sin(a) * .5; pts.push([Math.round(px * 1 + Math.cos(a) * 9), Math.round(py + Math.sin(a) * 3)]); } cr.push(pts); } return {x, y, cr}; }
function blhHoleDraw(Hh) { if (blh3()) { P3.mark('crack', Hh.x, Hh.y, 34, {c: [[14, 9, 20], [26, 18, 36], [44, 34, 58]], d: [3.6], s: .37, k: 1}); P3.mark('hole', Hh.x, Hh.y, 13, {c: [[26, 20, 36], [70, 60, 88], [138, 128, 152]], d: [15], s: .6}); [[15, 4], [-13, 7], [-6, -12], [9, 13]].forEach((q, i) => P3.prop((i % 2 ? 'amrock' : 'rock') + i % 3, Hh.x + q[0], Hh.y + q[1], 3, {a: i * 1.7, s: .45 + i * .08, key: 'hh' + i})); return; }
  blhPen(Hh.x, Hh.y); const x = Math.round(X(Hh.x)), y = Math.round(Y(Hh.y)); lx.fillStyle = '#140e1c'; for (const pts of Hh.cr) for (const [dx, dy] of pts) lx.fillRect(x + dx, y + dy, 1, 1);
  lx.fillStyle = '#6a6078'; for (const pts of Hh.cr) for (let i = 0; i < pts.length; i += 3) lx.fillRect(x + pts[i][0], y + pts[i][1] - 1, 1, 1);
  blEll(x, y, 10, 4, '#3a3448'); blEll(x, y, 9, 3, '#0c0812'); blEll(x, y + 1, 6, 2, '#05030a'); lx.fillStyle = '#8a8098'; for (const i of [-8, -5, -2, 3, 6]) lx.fillRect(x + i, y - 4 + (i % 2 ? 0 : 1), 2, 1); }
function blhCut() { const H = BLH; H.ph = 'b'; setTimeout(blhBtns, 1200); if (typeof rotBlight === 'function') rotBlight(true); if (typeof OC !== 'undefined') { OC.shx = OC.shy = 0; }
  BL.going = false; BL.next = 'crash'; BL.lab = null; WL.fading = false; BL.on = true; H.fl = {x: 240, y: 286, z: 0, r: 'lie', st: 0};
  const xf = $('#xfade'); if (xf) xf.classList.add('blNoFade'); sfx('bl_whoosh'); wlDoor(BLD); setTimeout(() => { if (xf) xf.classList.remove('blNoFade'); }, 900); }
{ const st = document.createElement('style'); st.textContent = '#xfade.blNoFade{opacity:0!important;transition:none!important}'; document.head.appendChild(st); }
{ const pr = present; present = function () { try { if (BLH.on && BLH.ph === 'b' && WL.me && WL.me.loc === SEA && BLH.hole && typeof lx !== 'undefined') { blhHoleDraw(BLH.hole); if (rt3()) W3D.whole(); }   // (the cut: white)
    if (BLH.on && (BLH.ph === 'a') && BL.AN) { const now = performance.now(), dt = Math.min(.05, (now - BLH.last) / 1000); BLH.last = now; blhA(dt); } } catch (e) { console.error('blight hit', e); blhAbort(); } return pr.apply(this, arguments); }; }
{ const wd = wlDraw; wlDraw = function (e, t) { const o = wd(e, t); if (BLH.hide && e === WL.me && o) { BLH.o = o; return Object.assign({}, o, {x: -9999, y: -9999, alpha: 0, noShadow: true}); } if (e === WL.me && o) BLH.o = o; return o; }; }
{ const sc = window.seaCam; window.seaCam = (fx, fy, m) => { if (BLH.on && BLH.ph === 'a' && BLH.P) { const F = BLH.fl; if (rt3()) { const p = F || m, h = SEA3F.up(p.x, p.y), L = SEA3F.S3.look; if (F && L) { L[2] += (h + 14 + F.z * .85 - L[2]) * .25; W3D.cur.H.snap(); } /* (the camera keeps up with you) */ return F ? [F.x + .6, F.y, h + 14 + F.z * .85] : [(m.x + BLH.P[0]) / 2, (m.y + BLH.P[1]) / 2, h + 12]; } if (F) return [F.x, F.y - 14 - F.z * .7]; return [(m.x + BLH.P[0]) / 2, (m.y + BLH.P[1]) / 2 - 8]; } return sc ? sc(fx, fy, m) : null; }; }
/* PART B: you fall out of the sky onto his planks; the crash; you lie there; you get up; he strides down off his ship's gangplank after you */
function blCrashStart() { const m = WL.me, B = BL.B; BL.ph = 'crash'; BL.t = 0; BL.sub = 0; BL.lock = true; hallBars(true); BL.cam = null;
  BL.flash = .12; BL.fcol = '255,255,255'; B.x = 240; B.y = 92; B.st = 'walk'; B.face = 'front'; B.gap = 99; B.mv = 0; m.x = 240; m.y = 286; m.dir = 'back'; BLH.ph = 'b'; BLH.hide = true;
  BLH.fl = {x: 240, y: 286, z: 0, r: 'lie', st: 0, nob: 1}; BL.sub = 1; BL.rub = {x: 240, y: 289, heap: true}; BL.flash = 0; BL.shake = .6; BL.stop = .08;   // (4 Dec) under a heap of the island's rock
  sfx('bl_quake'); bBurst('dust', 240, 288, 2, 26, 120, 40, 2); bBurst('rock', 240, 286, 4, 14, 90, 90); for (const [ox, oy, v] of [[-12, 3, 0], [11, 1, 1], [2, 6, 2]]) BL.cuts.push({x: 240 + ox, y: 288 + oy, a: 0, t: 0, v}); }
function blCrashHit(F) { sfx('bl_crash'); sfx('bl_slam'); sfx('punch'); BL.shake = 1; BL.stop = .13; F.fx = F.x; F.fy = F.y;   // (no screen flash: a small one at the impact, drawn in blhMe)
  bBurst('dust', F.x, F.y, 1, 30, 150, 55, 2); bBurst('wood', F.x, F.y, 2, 16, 120, 120); bBurst('dust', F.x, F.y, 4, 12, 70, 90);
  for (let i = 0; i < 14; i++) { const a = bRnd(0, bTAU), v = bRnd(40, 120); bSp('splinter', F.x, F.y, 2, {vx: Math.cos(a) * v, vy: Math.sin(a) * v * .5, vz: bRnd(60, 160), g: 340, l: bRnd(.5, .9), fps: bRnd(10, 18), f0: i, stop: 1, fade: 1}); }
  bSp('spark', F.x, F.y - 4, 0, {l: .26});
  for (const [ox, oy, v] of [[-9, 1, 0], [8, -1, 1], [-2, 4, 2], [12, 3, 0]]) BL.cuts.push({x: F.x + ox, y: F.y + oy, a: 0, t: 0, v});   // the planks cracked under you
  if (BL.cuts.length > 8) BL.cuts.splice(0, BL.cuts.length - 8);
  if (window.bossFx && bossFx.on) { bossFx.hit('big', F.x, F.y, {fire: false}); bossFx.fl = 0; } }   // (its shake and embers; never its screen flash here)
function blCrash(dt, m) { const B = BL.B, F = BLH.fl; BL.t += dt; const T = BL.t; if (!F) return;
  if (BL.sub === 0) { F.x += F.vx * dt; F.y += F.vy * dt; F.vz -= 260 * dt; F.z = Math.max(0, F.z + F.vz * dt); F.r = Math.floor(T * 16); if (T > .1 && !F.wh) { F.wh = 1; sfx('bl_whoosh'); }
    if (F.z <= 0) { BL.sub = 1; BL.t = 0; F.st = 0; F.vx = 22; blCrashHit(F); } return; }
  if (BL.sub === 1 && F.nob) { F.r = 'lie'; if (Math.random() < dt * 6) bFx('dust', F.x + bRnd(-16, 16), F.y + bRnd(-3, 3), bRnd(2, 10), bRnd(-8, 8), 0, bRnd(8, 20), bRnd(.8, 1.4), 0, 2);   // the dust settling over you
    if (T > 1.1 && !F.gr) { F.gr = 1; sfx('bl_groan'); } if (T > 1.8) { BL.sub = 2; BL.t = 0; sfx('bl_smash'); bBurst('rock', F.x, F.y, 6, 18, 90, 120); bBurst('dust', F.x, F.y, 2, 12, 70, 40, 2); if (BL.rub) BL.rub.heap = false; } }   // you shove your way out of it
  else if (BL.sub === 1) { F.z = T < .3 ? Math.sin(T / .3 * Math.PI) * 10 : T < .48 ? Math.sin((T - .3) / .18 * Math.PI) * 3 : 0; F.x += (T < .48 ? F.vx : 0) * dt; F.r = T < .3 ? 1 + Math.floor(T / .075) : 'lie';
    if (T > .3 && !F.b2) { F.b2 = 1; sfx('bl_step'); bBurst('dust', F.x, F.y, 1, 8, 60, 30, 2); }
    if (T > 1.15 && !F.gr) { F.gr = 1; sfx('bl_groan'); }
    if (T > 1.7) { BL.sub = 2; BL.t = 0; } }
  else if (BL.sub === 2) { F.r = T < .35 ? 'lie' : 'up'; F.z = T >= .35 && T < .6 ? Math.round(Math.sin((T - .35) / .25 * Math.PI) * 2) : 0;   // up on your feet
    if (T > .6) { BLH.hide = false; m.x = F.x; m.y = F.y; m.dir = 'back'; BL.sub = 3; BL.t = 0; } }
  // him: down his ship's gangplank and across his dock after you
  if (BL.sub >= 1 || T > 0) { const want = 172; if (B.y < want && (BL.sub >= 1)) { const v = 58 * dt; B.y = Math.min(want, B.y + v); B.wd = (B.wd || 0) + v; B.mv = .12; B.face = 'front'; if (Math.floor(B.wd / 26) !== Math.floor((B.wd - v) / 26)) sfx('bl_step'); } else if (B.mv > 0) B.mv -= dt; }
  if (BL.sub === 3 && B.y >= 172 && T > .3 && !BL.say) { BL.sub = 4; const L1 = typeof RT_LINES !== 'undefined' && RT_LINES[1] ? RT_LINES[1] : 'Pity. I liked you better as bait.'; blSay([L1, BL_INTRO[2]], 'bl_voice', () => { BLH.on = false; BLH.ph = ''; blIntroEnd(); }); } }
/* (3 Dec, his ask "zoomed in a bit more") the view's width in art pixels for EVERY shot of the fight (duel, crater, cutscenes, ending): view() rounds
   the screen's width / this to a whole number, so this is one whole scale step closer than the old 196 on phones (a 375 pt phone: 4 -> 5) */
const BL_VW = {duel: [176, 200], pit: [340, 300], end: [350, 200], endg: [150, 170]};   // (3 Dec, his "case by case") each shot's least art-pixel width and height
function blShotS(ph) { if (BL.part === 2 && BL.closeS) { const sw0 = typeof VW === 'function' ? VW() : W; return LAND ? Math.max(1, Math.round(sw0 / 150)) : Math.max(1, Math.floor(Math.min(sw0 / 150, H / 170))); }   // (his fall: close, the two of you and the ghosts round you just fit)
  const k = BL.part === 2 ? 'pit' : ph === 'end' ? (BL.endShot === 2 ? 'end' : 'endg') : 'duel', [w, h] = BL_VW[k], sw = typeof VW === 'function' ? VW() : W;
  return LAND ? Math.max(1, Math.min(Math.round(sw / w), Math.floor(H / h))) : Math.max(1, Math.floor(Math.min(sw / w, H / h))); }   // (8 Dec, his note: sideways "you can't see much above": the shot's least HEIGHT counts sideways too)
/* ================= THE FRAME (both places) ================= */
function blHallFrame(m, people, dt, t, H, img) {
  const f0 = performance.now(); b3set(); if (!BL.on || !BL.ok) { view(img, m.x, m.y, 190, {hi: true}); return drawScene(people, null, img, []); }
  if (B3) B3.turn(BL.M, m);
  let sdt = dt * BL.slow; if (BL.stop > 0) { BL.stop -= dt; sdt = 0; } if (BL.ph !== 'pin' && BL.ph !== 'tf') BL.slow = Math.min(1, BL.slow + dt * 1.6);
  if (BL.inv > 0) BL.inv -= dt; if (BL.red > 0) BL.red -= dt; if (BL.flash > 0) BL.flash -= dt; BL.shake = Math.max(0, BL.shake - dt); blCuts(sdt);
  if (BL.lock) { m.path = []; m.todo = null; m.walk = false; }
  const ph = BL.ph;
  if (ph === 'lost') blLost(dt);
  else if (sdt > 0) {
    if (ph === 'intro') blIntro(sdt, m); else if (ph === 'crash') blCrash(sdt, m); else if (ph === 'duel' || ph === 'taunt') { blSwing(); blDuel(sdt, m); blBody(m); if (ph === 'duel') { blBots(sdt, m); blPools(sdt, m); blCrawl(sdt, m); } if (BL.q.length) mBakeTick(1); }
    else if (ph === 'tf') { blTf(sdt, m); blPools(sdt, m); } else if (ph === 'drop') blDrop(sdt, m);
    else if (ph === 'mon') { blSwing(); blMon(sdt, m); mBody(m); blRings(sdt, m); blTend(sdt, m); } else if (ph === 'pin') { blPin(sdt, m); blRings(sdt, m); } else if (ph === 'fall') blFall(sdt, m); else if (ph === 'end') blEnd(sdt, m);
  }
  if (BL.grab && BL.ph !== 'mon') BL.grab = null;
  /* THE CAMERA, shot by shot (3 Dec, his "these should all be in case by case situations"). Each shot has its own whole-number scale (blShotS),
     and it only changes across a fade: the duel (follows you both), the crater (fixed: the whole arena), the ending (fixed: the jetty, the King,
     Koral and you). Inside a shot the camera eases; it shakes with the blows. */
  const S = blShotS(ph); let fx, fy; const dy0 = LAND ? -6 : 8;
  if (BL.part === 2 && ph === 'fall' && BL.closeS && BL.B) { fx = BL.B.x + 6; fy = BL.B.y + Math.min(0, BL.B.dy || 0) * .85 - 12 + dy0; }   // (close on the two of you)
  else if (BL.part === 2 && ph !== 'pin') { fx = 240; fy = 150 + dy0; }   // the crater: fixed, the whole arena (his landing, where he goes, you)
  else if (ph === 'pin') { const bb = [1e9, 1e9, -1e9, -1e9], add = (x0, y0, x1, y1) => { bb[0] = Math.min(bb[0], x0); bb[1] = Math.min(bb[1], y0); bb[2] = Math.max(bb[2], x1); bb[3] = Math.max(bb[3], y1); };
    const M = BL.M; if (M && !M.gone) add(M.x - 72, M.y - 160, M.x + 72, M.y + 12); if (BL.B && BL.B.st === 'ruin') add(BL.B.x - 14, BL.B.y - 40, BL.B.x + 14, BL.B.y + 4);
    if (BL.K) add(BL.K.x - 68, BL.K.y - 130 + (BL.K.sink || 0), BL.K.x + 68, BL.K.y + 6); if (BL.KO) add(BL.KO.x - 74, BL.KO.y - 112, BL.KO.x + 74, BL.KO.y + 6); add(m.x - 10, m.y - 28, m.x + 10, m.y + 4);
    fx = (bb[0] + bb[2]) / 2; fy = (bb[1] + bb[3]) / 2 + dy0; }   // the King and the Prince arrive: ease to fit the giant, both of them, you
  else if (ph === 'end') { fx = 240; fy = (BL.endShot === 2 ? 300 : 420) + dy0; }
  else if (ph === 'crash' && BLH.fl) { const F = BLH.fl, B = BL.B; fx = lerp(F.x, B ? B.x : F.x, BL.sub ? .3 : 0); fy = (BL.sub ? lerp(F.y - 10, B ? B.y - 20 : F.y, .4) : F.y - 16 - F.z * .8) + dy0; }   // the ending: the ghosts close round him (a close shot), then, after a cut, the King and Koral either side of you (wide, centred on the three of you)
  else { const foe = BL.M && !BL.M.gone ? [BL.M.x, BL.M.y - 30] : BL.B ? [BL.B.x, BL.B.y - 10] : [m.x, m.y]; fx = lerp(m.x, foe[0], .42); fy = lerp(m.y, foe[1], .32) + dy0;
    if (cam.lw > 20) {   // the duel and its cutscenes: keep BOTH of you in the picture: you with a margin, him with his body (the giant's, as he changes, is wide and tall)
      const big = BL.M && !BL.M.gone, hw = cam.lw / 2 - 14, hh = cam.lh / 2 - 12 - (LAND && $('#hbarT.on') ? Math.ceil(cam.lh * .13) : 0), bw = big ? 46 : 12, top = big ? BL.M.y - 120 : BL.B ? BL.B.y - 40 : m.y - 30, hud = 34;   // (8 Dec: hh, sideways, inside the black bars when they are on)
      const x0 = Math.max(m.x, foe[0] + bw) - hw, x1 = Math.min(m.x, foe[0] - bw) + hw; fx = x0 <= x1 ? clamp(fx, x0, x1) : (m.x + foe[0]) / 2;
      const y0 = Math.max(m.y + 6, (big ? BL.M.y : foe[1]) + 8) - hh, y1 = Math.min(m.y - 28, top) + hh - hud; fy = y0 <= y1 ? clamp(fy, y0, y1) : (y0 + y1) / 2; } }
  if (B3) B3.look(ph, m, dt); else {
  if (!BL.cam || BL.camS !== S) { BL.cam = [fx, fy]; BL.camS = S; } const ck = Math.min(1, dt * (ph === 'pin' ? 2.2 : 4)); BL.cam[0] += (fx - BL.cam[0]) * ck; BL.cam[1] += (fy - BL.cam[1]) * ck; }
  const sh = BL.shake > 0 ? BL.shake * 7 : 0;
  view(img, BL.cam[0] + Math.round(Math.sin(t * .09) * sh), BL.cam[1] + Math.round(Math.cos(t * .12) * sh * .7), BL_VW[BL.part === 2 ? 'pit' : ph === 'end' ? (BL.endShot === 2 ? 'end' : 'endg') : 'duel'][0], {hi: true, s: S, void: BL.part === 2 ? '#0c0910' : '#18273c', loose: ph === 'end' ? true : undefined}); if (B3 && !W3D.on) { B3 = null; BL.cam = null; MSQ = .55; B3K = 1; }
  blGround(t);
  if (BL.inv > 0 && (ph === 'duel' || ph === 'mon') && BL.hp > 0 && !(window.ANIM && ANIM.busy(m, 'hurt'))) for (const p of people) if (p.e === m && Math.floor(t / 70) % 2) p.alpha = .45;
  if (BL.grab) for (const p of people) if (p.e === m) { p.sortY = (BL.M ? BL.M.y : m.y) + 6; if (B3 && BL.M) p.up3 = B3.grip(BL.M)[2]; }
  blBfx(ph); const hits = drawScene(people, null, img, blObjs(m, dt, t)); wlFx(dt, m.loc); drawPuffs(dt); bFxDraw(sdt || dt * .2); if (BLH.hide && BLH.ph === 'b' && BLH.fl) blhMe(BLH.fl, t); if (BL.rub && BL.rub.heap && BL.FX && BL.part === 1 && !bP3()) { const f = BL.FX.rubble[0], f2 = BL.FX.rubbleL ? BL.FX.rubbleL[0] : f; W3at(BL.rub.x, BL.rub.y); lx.drawImage(f2.c, Math.round(X(BL.rub.x - 8)) - f2.ax, Math.round(Y(BL.rub.y - 3)) - f2.ay); lx.drawImage(f.c, Math.round(X(BL.rub.x + 7)) - f.ax, Math.round(Y(BL.rub.y + 1)) - f.ay); }   /* (the heap over you: two mounds of the island's rock) */
  if (ph === 'crash' && BL.sub === 1 && BL.t < .24 && BLH.fl && BLH.fl.fx != null && !blBoom3(BLH.fl, BLH.fl.fx, BLH.fl.fy)) blhStar(Math.round(X(BLH.fl.fx)), Math.round(Y(BLH.fl.fy)) - 4, BL.t / .24);   /* (the crash: a small radial flash where you hit the planks) */
  if (BL.FX) { bSpDraw(sdt || dt * .2); const B = BL.B; if (ph === 'duel' && B && B.st === 'pistol' && B.sub === 0 && !bP3()) blReticle(B, t, B.t >= BN.aimT[bPhase(B)]); }
  blLights(t); blRays(t);
  if (!B3) { lx.fillStyle = BL.part === 2 ? 'rgba(40,10,70,.18)' : 'rgba(8,10,40,.22)'; lx.fillRect(0, 0, cam.lw, cam.lh); vignette(.55); }   /* (the 3D night has its own dark) */
  if (BL.bfx && window.bossFx && bossFx.live) { bossFx.draw('world'); if (bossFx.light) bossFx.light(); }   // (fog, ash, embers over the night tint; the fires lit again on top of it)
  if (B3) W3D.whole();
  if (BL.red > 0) { lx.fillStyle = `rgba(255,40,60,${(BL.red * .8).toFixed(2)})`; lx.fillRect(0, 0, cam.lw, cam.lh); }
  if (BL.flash > 0) { lx.fillStyle = `rgba(${BL.fcol},${Math.min(.9, BL.flash * 3).toFixed(2)})`; lx.fillRect(0, 0, cam.lw, cam.lh); }
  if (ph === 'end' && BL.sub === 9) { const k = ramp(BL.t, .6, 3); lx.fillStyle = `rgba(250,240,255,${(k * .95).toFixed(2)})`; lx.fillRect(0, 0, cam.lw, cam.lh); }
  if (ph === 'pin' && BL.sub === 8) { const k = BL.t < 1.2 ? 1 - BL.t / 1.2 : 0; if (k > 0) { lx.fillStyle = `rgba(255,250,255,${k.toFixed(2)})`; lx.fillRect(0, 0, cam.lw, cam.lh); } }
  if (BL.bfx && window.bossFx && bossFx.live) bossFx.draw('screen');
  if (B3) W3D.whole(); blHud(t); if (B3) W3D.at(m.x, m.y);
  const b = $('#blBtn'); if (b) { rndShow(b, (ph === 'duel' || ph === 'mon') && !BL.lock && BL.hp > 0 && !WL.fading); b.classList.toggle('blMash', !!BL.grab); }
  { const d = performance.now() - f0; BL.ms += d; BL.msN++; if (d > BL.msMax) BL.msMax = d; }
  return hits;
}
for (const H of [BDH, BPH]) {
  H.frame = blHallFrame; H.joy = () => true;
  H.tap = (e, m, x, y) => {
    if (!BL.on) return true;
    if (BL.say) { blSayTap(); return true; }
    if (BL.ph === 'intro') { if (BL.skip || blSeen()) blIntroEnd(); return true; }
    if (BL.lock || BL.hp <= 0 || BL.ph === 'lost') return true;
    if (BL.grab) { blHit(); return true; }
    const cr = BL.crawl.find(c => !c.dead && Math.hypot(x - c.x, (y - c.y) * bQ(1.3)) < 10); if (cr) { if (Math.hypot(m.x - cr.x, m.y - cr.y) < 18) blHit(); else wlGo(m, cr.x, cr.y + 6, blHit); return true; }
    const v = blVuln(); if (v && ((x - v.x) / (v.rx + 8)) ** 2 + ((y - v.y) / (v.ry + 10)) ** 2 < 1) {
      if (((m.x - v.x) / (v.rx + 10)) ** 2 + ((m.y - v.y) / (v.ry + 8)) ** 2 < 1) { blHit(); return true; }
      const dx = m.x - v.x, dy = m.y - v.y, d = Math.hypot(dx, dy) || 1, k = v.who === 'm' ? 22 : 16; wlGo(m, v.x + dx / d * k, v.y + dy / d * k * bQ(.7), blHit); return true; }
    wlGo(m, x, y + bE(0, 6)); holdWalk(e, scenes.town, (x, y) => { const m = WL.me; if ((m.loc === BLD || m.loc === BLP) && !m.ko && !BL.lock) wlGo(m, x, y + bE(0, 6)); });
    return true; };
}
(() => {
  const b = rndBtn('blBtn', 'fist', 'Hit');
  b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); blHit(); });
  addEventListener('keydown', e => { if (BL.on && e.code === 'Space' && blHere() && !/INPUT|TEXTAREA/.test((e.target && e.target.tagName) || '')) { e.preventDefault(); if (BL.say) blSayTap(); else if (BL.ph === 'intro') { if (BL.skip || blSeen()) blIntroEnd(); } else blHit(); } });
  const st = document.createElement('style'); st.textContent = '#blBtn.blMash{animation:blMash .16s steps(2) infinite}@keyframes blMash{0%{transform:scale(1)}50%{transform:scale(1.12)}}'; document.head.appendChild(st);
})();
setInterval(() => { const b = $('#blBtn'); if (b && b.classList.contains('on') && !blHere()) b.classList.remove('on'); }, 400);
window.blCost = () => { const r = {frames: BL.msN, avgMs: BL.msN ? +(BL.ms / BL.msN).toFixed(2) : 0, maxMs: +BL.msMax.toFixed(2), baked: BL.bake.size, queue: BL.q.length, fx: BL.fx.length}; BL.ms = BL.msN = BL.msMax = 0; return r; };
window.blState = () => ({on: BL.on, ph: BL.ph, sub: BL.sub, t: +BL.t.toFixed(2), part: BL.part, hp: BL.hp, B: BL.B && {hp: BL.B.hp, st: BL.B.st, open: +(BL.B.open || 0).toFixed(2)}, M: BL.M && {hp: BL.M.hp, st: BL.M.st, sub: BL.M.sub, pose: BL.M.pose}, pq: blS()});

/* ================= THE QUEST BUTTON: step 14 ================= */
if (typeof PQ_GOAL !== 'undefined') { PQ_GOAL[14] = 'Quest complete'; if (!PQ_DONE[13]) PQ_DONE[13] = 'Crossed the fog to Rot Island'; PQ_DONE[14] = 'Beat Captain Blight and gave the Seeing Stone back'; }

/* ================= THE LAB: the Sea menu ================= */
window.blightLab = k => { if (!blLab()) { toast('Only in the lab on this computer'); return; }
  if (k === 'hit') { if (BL.on || BLH.on) { toast('Leave the fight first'); return; } if (typeof rotLab !== 'function') { toast('No Rot Island'); return; } rotLab('blight'); const t0 = performance.now();   // (his "hit intro": Rot Island, his first line, the hit)
    const iv = setInterval(() => { const m = WL.me; if (performance.now() - t0 > 15000) { clearInterval(iv); return; }
      if (m && typeof SEA !== 'undefined' && m.loc === SEA && !WL.fading && typeof ROT !== 'undefined' && ROT.ok) { if (!ROT.talk) { if (typeof rtTalk === 'function') rtTalk(); } else if (ROT.talk.said) { clearInterval(iv); setTimeout(() => window.blightHitIntro && window.blightHitIntro() && (sayOff(), ROT.talk = null), 1400); } } }, 200);
    return 'hit'; }
  document.querySelectorAll('.modal.on').forEach(q => q.classList.remove('on'));
  if ((PQL.s | 0) < 13 || (PQ.s | 0) < 13 || ((PQL.s | 0) >= 14 && (k || 'duel') === 'duel')) { PQL.s = 13; PQL.h = 15; PQL.isle = 1; pqSave(); pqSet(13); }
  if (BL.on) { blOut(); const m = WL.me; if (m && (m.loc === BLD || m.loc === BLP)) { BL.lab = k || 'duel'; const go2 = () => { if (WL.fading) return setTimeout(go2, 100); BL.on = false; blightBoss(); }; wlDoor(BL.from ? BL.from.loc : -1); setTimeout(go2, 700); return 'restarting'; } }
  BL.lab = k || 'duel'; const f = () => blightBoss(); if (scene === scenes.town && WL.me) f(); else go('town', () => setTimeout(f, 450)); return 'starting'; };
if (typeof LAB !== 'undefined' && LAB) { const add = () => { const g = document.querySelector('#seaLabModal .slg'); if (!g) return false;
    for (const [n, k] of [['Blight: hit intro', 'hit'], ['Blight: duel', 'duel'], ['Blight: monster', 'monster'], ['Blight: monster defeat', 'defeat'], ['Blight: ghosts', 'ghosts'], ['Blight: jetty ending', 'jetty']]) { const b = document.createElement('button'); b.className = 'btn dark'; b.textContent = n; b.onclick = () => { try { blightLab(k); } catch (e) { console.error(e); toast(e.message); } }; g.appendChild(b); } return true; };
  if (!add()) { const iv = setInterval(() => { if (add()) clearInterval(iv); }, 500); } }
