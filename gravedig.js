/* ================= THE GRAVEDIGGER (9 to 10 Dec 2026): the end boss of "You're Next" =================
   next.js calls   window.digBoss(pick, done)   when you stand in the crypt and he has had his say (pick: 'help' | 'kill'). done(true) after the win.
   While it runs window.DGB.on is true: next.js then draws neither its Gravedigger nor its Postman (this file does). The crypt's objs / joy / tap /
   frame are taken over (accessors on its hall: next.js's own are used whenever the fight is off). The stairs are shut while it runs.
   THE MAN    assets/next/digboss.png/.json: the half undead Gravedigger (his left half a green ghost skeleton). digboss2.png/.json: the FULLY undead
              one. Columns S, SE, E, NE, N, NW, W, SW; rows = the json's poses. Until a sheet exists: the first sheet, then the cast's small digger.
   FIGHT 1    in the crypt, 12 hits, each stage harder (his ask, 10 Dec: "make each stage of health going down get harder and harder").
              GRAVE SLAM (cracks run at you and split), SHOVEL SWEEP (an arc of dirt and steel), BURY (shovelfuls of grave dirt), GRASPING HANDS.
              Combos from stage 2: a sweep straight into a slam; held by the hands while the dirt comes.
   THE THROW  at 4 hits left he drops the shovel, lifts you over his head and slams you through the floor: you fall into THE OSSUARY far below.
              He drops after you and, while you get up, drinks a potion: full health, green fire, he gives in to it and is fully undead.
   FIGHT 2    in the ossuary, 14 hits, three stages, harder again. The old moves, nastier, and new ones: he sinks into the floor and bursts up under
              you, a volley of ghost flames that home a little, rows of bone spikes with a gap, the glowing shovel thrown like a boomerang, rows of
              hands. Last stage: he snuffs the candles. Lose = fight 2 again (in the ossuary). Win: on his knees, slow motion, the win sting, done(true).
   pick 'help': the Postman's ghost fights too and now and then throws his chain round him (he is OPEN while held).
   Every picture of an attack is drawn here in code at the game's pixel size. The suspense kit is bossfx.js.
   LAB        window.digLab('fight' | 'fight-kill' | 'p2' | 'throw' | 'fight2' | 'f2' | 'p3' | 'win'). window.digState() for the console. */
(function () {
  if (typeof HALLS === 'undefined' || !window.NX) return;
  const CRYPT = NX.CRYPT, CRH = HALLS[CRYPT - 100];
  /* THE 3D WORLD (23 Dec 2026, w3quest.js): the same fight on the 3D floor. at3(x, y) = where spots near there are drawn (up = how high above the floor); box = how much room a thing needs round its foot */
  const in3 = () => !!(window.W3D && W3D.on), at3 = (ax, ay) => in3() ? W3Q.near(ax, ay) : (x, y, up) => [X(x), Y(y - (up || 0))], box = (x, y, l, u, r) => ({w3b: [x - l, y - u, l + (r || l), u + 6]});
  const TAU = Math.PI * 2, rnd = (a, b) => a + Math.random() * (b - a), angd = (a, b) => ((a - b) % TAU + TAU * 1.5) % TAU - Math.PI;
  const av2 = f => f + '?v=' + (typeof av === 'function' ? av(f) : BUILD);
  const DGB = window.DGB = window.DGB || {on: false};
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], bay = (x, y) => (BAY[(y & 3) * 4 + (x & 3)] + .5) / 16;

  /* ---------- THE OSSUARY: a new place, far under the crypt (no door, no way out) ---------- */
  const OSS = 100 + HALLS.length;
  const OS = {w: 275, h: 274, floor: [40, 84, 236, 256],
    blocks: [[53, 100, 76, 123], [199, 100, 222, 123], [53, 212, 76, 237], [199, 212, 222, 237], [94, 76, 108, 92], [166, 76, 180, 92], [36, 76, 86, 99], [86, 76, 96, 88]],
    cand: [[63, 94], [210, 94], [63, 206], [210, 206]], braz: [[101, 70], [173, 70]], land: [134, 168], drop: [166, 150], me2: [128, 186], boss2: [160, 140], cam: [138, 164]};
  HALLS.push({k: 'ossuary', name: 'The Ossuary', step: 'stone', door: [-999, -999], spawn: [OS.land[0], OS.land[1], 'back'], spots: [], hint: ' ', back: [280, 436]});
  const OSH = HALLS[OSS - 100];
  function ossMask() { const im = IMG['hall/ossuary']; const w = im ? im.width : OS.w, h = im ? im.height : OS.h; IMG['hallw/ossuary'] = maskCanvas(w, h, [OS.floor], OS.blocks); OSH.g = null; }
  function ossPlaceholder() { if (IMG['hall/ossuary']) return; const c = mk(OS.w, OS.h), g = c.getContext('2d'); g.fillStyle = '#0d0c12'; g.fillRect(0, 0, OS.w, OS.h);
    const f = OS.floor; g.fillStyle = '#2b2a31'; g.fillRect(f[0], f[1], f[2] - f[0], f[3] - f[1]); g.fillStyle = '#1d1c22';
    for (let y = f[1]; y < f[3]; y += 16) { g.fillRect(f[0], y, f[2] - f[0], 1); for (let x = f[0] + ((y / 16) & 1) * 8; x < f[2]; x += 16) g.fillRect(x, y, 1, 16); }
    g.fillStyle = '#4a4652'; for (const b of OS.blocks.slice(0, 4)) g.fillRect(b[0], b[1] - 18, b[2] - b[0], b[3] - b[1] + 18); IMG['hall/ossuary'] = c; }
  ossPlaceholder(); ossMask();
  if (typeof load === 'function') load('hall/ossuary', av2('assets/interiors/ossuary.png').split('?')[0]).then(ossMask).catch(() => {});

  /* the two rooms */
  const ROOMS = {
    [CRYPT]: {room: {x0: 48, x1: 190, y0: 88, y1: 207}, floor: {x0: 58, x1: 180, y0: 102, y1: 202}, cam: [119, 146], cand: [[57, 86], [180, 86], [57, 196], [180, 196]]},
    [OSS]: {room: {x0: OS.floor[0], x1: OS.floor[2], y0: OS.floor[1], y1: OS.floor[3]}, floor: {x0: OS.floor[0] + 10, x1: OS.floor[2] - 10, y0: OS.floor[1] + 14, y1: OS.floor[3] - 6}, cam: OS.cam, cand: OS.cand}};
  const D_START = [158, 146], ME_START = [119, 150];

  /* THE NUMBERS, by level: [_, fight 1 stage 1, fight 1 stage 2, fight 2 stage 1, fight 2 stage 2, fight 2 stage 3]. Seconds; px a second (you walk at 94). */
  const N = {hearts: 3, inv: 1.2, hp1: 12, hp2: 14,
    walk: [0, 38, 46, 50, 56, 62], gap: [0, 1.15, .85, .8, .62, .46],
    raise: [0, .8, .66, .62, .54, .48], lockK: .7, crackV: 230, crackLen: 92, split: [0, .42, .34, .32, .28, .24], crackHit: 4.5, slamR: 9, open: [0, 1.35, 1.1, 1.1, .95, .8],
    fan: [0, 1, 3, 3, 5, 5],
    back: [0, .7, .58, .55, .48, .42], sweepR: [0, 30, 30, 32, 34, 36], sweepA: 1.25, swOpen: [0, .85, .7, .7, .6, .5], combo: [0, 0, .5, .5, .65, .8],
    scoop: .45, clodGap: [0, .3, .26, .26, .22, .2], clodN: [0, 3, 4, 4, 5, 5], fly: [0, .8, .72, .7, .64, .58], clodR: 8, moundLife: [0, 4, 4.5, 4.5, 5, 5], buryOpen: [0, .7, .6, .6, .5, .45],
    lampT: [0, .55, .48, .45, .4, .36], bubble: [0, .9, .8, .78, .7, .62], handN: [0, 0, 2, 3, 3, 4], handUp: 1.0, root: 1.2, handR: 7, rowN: 6,
    sinkV: [0, 0, 0, 80, 92, 105], sinkWarn: [0, 0, 0, .55, .48, .42], burstR: 11, sinkOpen: [0, 0, 0, 1.1, .95, .8],
    volN: [0, 0, 0, 3, 4, 5], volV: [0, 0, 0, 62, 68, 76], volTurn: [0, 0, 0, .9, 1.1, 1.3], volLife: 2.6, volOpen: [0, 0, 0, .7, .6, .5],
    spRows: [0, 0, 0, 3, 4, 5], spStep: [0, 0, 0, .34, .3, .26], spWarn: [0, 0, 0, .6, .52, .46], spOpen: [0, 0, 0, 1.0, .9, .8], spGap: 22,
    boomT: [0, 0, 0, .62, .56, .5],
    chainFirst: 8, chainEvery: 14, chainHold: 1.5, body: 9, vx: 15, vy: 10};
  const level = B => B.F === 1 ? (B.hp > 8 ? 1 : 2) : (B.hp > 9 ? 3 : B.hp > 4 ? 4 : 5);

  const G = {on: false, ph: '', pick: 'kill', done: null, t: 0, sub: 0, hp: 3, inv: 0, red: 0, flash: 0, fcol: '255,255,255', shake: 0, stop: 0, slow: 1, lock: false,
    say: null, root: 0, cam: null, camS: 0, cracks: [], clods: [], mounds: [], hands: [], rows: [], flames: [], boom: null, sp: [], debris: [], P: null, B: null, dark: 0, bfx: false, swing: null, hitAt: 0, lost: null,
    old: {}, lit: [1, 1, 1, 1], F: 1, hole: null, shovel: null, carry: 0, hideMe: false, fill: 0, burn: 0, bt: 0};
  const loc = () => G.F === 1 ? CRYPT : OSS, geo = () => ROOMS[loc()];

  /* ---------- pictures drawn here once (a dark outline, flat colours) ---------- */
  const pi = (rows, C) => { const w = Math.max(...rows.map(r => r.length)), c = mk(w, rows.length), x = c.getContext('2d'); rows.forEach((r, y) => [...r].forEach((ch, i) => { if (C[ch]) { x.fillStyle = C[ch]; x.fillRect(i, y, 1, 1); } })); return c; };
  const flipC = s => { const c = mk(s.width, s.height), x = c.getContext('2d'); x.translate(s.width, 0); x.scale(-1, 1); x.drawImage(s, 0, 0); return c; };
  const tr = rows => { const out = []; for (let j = 0; j < rows[0].length; j++) { let s = ''; for (let i = 0; i < rows.length; i++) s += rows[i][j] || '.'; out.push(s); } return out; };
  function rot90(src) { const w = src.width, h = src.height, d = src.getContext('2d').getImageData(0, 0, w, h), c = mk(h, w), g = c.getContext('2d'), o = g.createImageData(h, w);   // a quarter turn, pixel for pixel
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4, j = (x * h + (h - 1 - y)) * 4; for (let k = 0; k < 4; k++) o.data[j + k] = d.data[i + k]; } g.putImageData(o, 0, 0); return c; }
  const K = '#1a1430';
  const P = {K, d: '#6b4a2e', D: '#8a6440', b: '#3e2a1a', s: '#9aa096', S: '#c4c8bc', t: '#5c615c', W: '#efe8d2', w: '#b8ae94', g: '#4fd17a', G: '#9dffb0', c: '#eaffef',
    h: '#e8eef4', m: '#9aa4b2', n: '#5a6270', u: '#3a2a1c', o: '#7a5634', e: '#c8fff0', E: '#7fd8c0', q: '#3a7a70', Y: '#ffe9a0', r: '#2a2830', R: '#4a4652', x: '#6a6672'};
  const GP = Object.assign({}, P, {o: '#4fd17a', u: '#2a8a50', m: '#9dffb0', h: '#eaffef', n: '#2f8a50'});   // the shovel gone ghost green
  const SPR = (() => {
    const o = {};
    o.chip = [pi(['KS', 'St'], P), pi(['.S.', 'Sst', '.t.'], P), pi(['S', 't'], P), pi(['Ss', '.t'], P)];
    o.clod = [pi(['..KKK..', '.KdDdK.', 'KdDDddK', 'KddddbK', '.KdbbK.', '..KKK..'], P), pi(['..KKK..', '.KdddK.', 'KDdddbK', 'KdDddbK', '.KDdbK.', '..KKK..'], P)];
    const x = {x: '#000'};
    o.clodSh = [pi(['.xxx.', 'xxxxx', '.xxx.'], x), pi(['..xxxx..', '.xxxxxxx', 'xxxxxxxx', '.xxxxxx.'], x), pi(['...xxxxx...', '.xxxxxxxxx.', 'xxxxxxxxxxx', '.xxxxxxxxxx', '...xxxxxx..'], x)];
    o.splash = [pi(['...K.K...', '..KdKdK..', '.KdDdDdK.', 'KdDDDDDdK', '.KKKKKKK.'], P),
      pi(['.K....K....K.', 'KdK..KdK..KdK', '.K.KKdDdKK.K.', '..KdDDDDDdK..', '.KdDDdDdDDdK.', 'KdDdddddddDdK', '.KdddbbbdddK.', '..KKKKKKKKK..'], P),
      pi(['d......D......d', '...d.......d...', '.....KKKKK.....', '..KKKdDdDdKKK..', '.KdDdDDDDDdDdK.', 'KdDDdddddddDDdK', '.KdddbbbbbdddK.', '..KKKKKKKKKKK..'], P)];
    o.mound = pi(['....KKKKK....', '..KKdDDDdKK..', '.KdDDdDdDDdK.', 'KdDdddsdddDdK', 'KddbdddddbddK', '.KbbbbbbbbbK.', '..KKKKKKKKK..'], P);
    o.hand = pi(['.K.K.K...', 'KWKWKWK..', 'KWKWKWK..', 'KWKWKWKK.', 'KwKwKwKWK', 'KWWWWWWWK', '.KWwWwWK.', '.KWWWWWK.', '..KWwWK..', '..KWwWK..', '..KwwwK..'], P);
    o.grasp = pi(['..KKKK...', '.KWWWWK..', 'KWwWwWWK.', 'KWWWWWwWK', 'KwWwWWWWK', '.KWWWWWK.', '..KWwWK..', '..KWwWK..', '..KwwwK..'], P);
    o.handL = flipC(o.hand); o.graspL = flipC(o.grasp);
    o.torn = pi(['..K.KKK.K..', '.KdKdddKdK.', 'KddbbbbbddK', '.KKKKKKKKK.'], P);
    o.bub = [pi(['g'], P), pi(['.g.', 'gGg', '.g.'], P), pi(['.g.g.', 'g...g', '.....', 'g...g', '.g.g.'], P)];
    const wisp = col => [['.x.', 'x..', '.x.', '.x.'], ['..x.', '.x..', '.x..', '..x.', '..x.', '.x..'], ['...x.', '..x..', '.x...', '.x.x.', '..x..', '..x..', '.x...'], ['...x.', '.....', '.x...', '...x.', '..x..', '.....', '.x...']].map(r => pi(r, {x: col}));
    o.smoke = wisp('#8a8a96'); o.gwisp = wisp('#6fd8a0');
    o.puff = [pi(['.d.', 'ddd'], {d: '#8a8478'}), pi(['.ddd.', 'ddDdd', '.ddd.'], {d: '#8a8478', D: '#b0aa9c'}), pi(['..d.d..', '.d.D.d.', 'd.d.d.d', '.d...d.'], {d: '#8a8478', D: '#b0aa9c'})];
    const sp = {W: '#ffffff', Y: '#ffe9a0'};
    o.spark = [pi(['.W.', 'WYW', '.W.'], sp), pi(['...W...', '...W...', '..WYW..', 'WWYWYWW', '..WYW..', '...W...', '...W...'], sp),
      pi(['W...W...W', '.W..W..W.', '.........', '....Y....', 'WW.YWY.WW', '....Y....', '.........', '.W..W..W.', 'W...W...W'], sp), pi(['W.......W', '.........', '.........', '.........', 'W...W...W', '.........', '.........', '.........', 'W.......W'], sp)];
    o.ring = pi(['.e.', 'E.q', '.q.'], P); o.edge = pi(['eE', 'Eq'], P);
    const shv = ['.KKK.', 'KoooK', '.KoK.', '.KoK.', '.KoK.', '.KuK.', '.KoK.', '.KoK.', '.KuK.', '.KoK.', '.KoK.', '.KoK.', 'KKmKK', 'KmhmK', 'KmhmK', 'KmhnK', 'KnmnK', '.KnK.', '..K..'];
    o.shvD = pi(shv, P); o.shvU = pi(shv.slice().reverse(), P); o.shvR = pi(tr(shv), P); o.shvL = flipC(o.shvR);
    const gs = pi(shv, GP); o.gshv = [gs, rot90(gs)]; o.gshv.push(rot90(o.gshv[1]), rot90(rot90(o.gshv[1])));   // the thrown shovel, four turns
    o.flame = [pi(['..g..', '.gGg.', 'gGcGg', '.gGg.', '..g..'], P), pi(['...g.', '.gGg.', 'gGcGg', 'gGGg.', '.gg..'], P)];
    o.gfire = [pi(['...g...', '..gG...', '..gGg..', '.gGcGg.', '.gGcGg.', 'gGGcGGg', 'gGccGGg', '.gGGGg.'], P), pi(['....g..', '...gG..', '..gGg..', '.gGcGg.', '.gGccg.', 'gGGcGGg', 'gGcccGg', '.gGGGg.'], P),
      pi(['..g....', '..Gg...', '..gGg..', '.gGcGg.', '.gcGGg.', 'gGGcGGg', 'gGccGGg', '.gGGGg.'], P)];
    { const C = Object.assign({}, P, {e: '#2f8a50', E: '#4fd17a', c: '#eaffef', C: '#9dffb0'}); o.gball = [pi(['...e...', '..eE...', '..eEe..', '.eECEe.', 'eECcCEe', 'eECccEe', 'eECcCEe', '.eECEe.', '..eee..'], C), pi(['....e..', '...Ee..', '..eEe..', '.eECEe.', 'eECcCEe', 'eEccCEe', 'eECcCEe', '.eECEe.', '..eee..'], C)]; }
    o.spike = [pi(['.K.', 'KWK', 'KKK'], P), pi(['..K..', '.KWK.', '.KWK.', 'KWwWK', 'KKKKK'], P), pi(['..K..', '.KWK.', '.KWK.', '.KWwK', 'KWWwK', 'KWwwK', 'KWWwK', 'KwwwK', 'KKKKK'], P)];
    o.rock = [pi(['.KK.', 'KssK', 'KstK', '.KK.'], P), pi(['..KKK.', '.KsSsK', 'KsSsstK', 'KssttK', '.KKKK.'], P), pi(['...KKKK..', '..KsSSsK.', '.KsSSsssK', 'KssSsssttK', 'KsssssttK.', '.KKttttK..', '...KKKK...'], P)];
    o.slab = [pi(['KKKKK', 'KxRxK', 'KKKKK'], P), pi(['.KKKK', 'KxRRK', 'KRrRK', 'KKKK.'], P), pi(['KKKKKK.', 'KxRRxK.', 'KRRrRRK', '.KKKKKK'], P)];
    o.bottle = pi(['.KK.', '.Kw.', 'KGgK', 'KgGK', 'KggK', '.KK.'], P);
    o.shard = [pi(['e'], P), pi(['eE'], P), pi(['E', 'e'], P)];
    return o; })();
  const GLW = {};
  function glowSpr(r, col) { const k = r + col; if (GLW[k]) return GLW[k]; const n = r * 2 + 1, c = mk(n, n), g = c.getContext('2d'); g.fillStyle = col;
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const d = Math.hypot(x - r, y - r) / r; if (d >= 1) continue; if (Math.pow(1 - d, 1.6) > bay(x, y)) g.fillRect(x, y, 1, 1); }
    return GLW[k] = c; }
  function glow(wx, wy, r, col, a, up) { if (a <= 0) return; const c = glowSpr(r, col), [gx, gy] = up == null ? [X(wx), Y(wy)] : in3() ? W3Q.scr(wx, wy, up) : [X(wx), Y(wy - up)]; lx.save(); lx.globalCompositeOperation = 'lighter'; lx.globalAlpha = Math.min(1, a); lx.drawImage(c, Math.round(gx) - r, Math.round(gy) - r); lx.restore(); }
  const WH = new WeakMap(); function white(c) { let w = WH.get(c); if (!w) { w = mk(c.width, c.height); const x = w.getContext('2d'); x.drawImage(c, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#ffffff'; x.fillRect(0, 0, w.width, w.height); WH.set(c, w); } return w; }
  const blank = mk(1, 1);
  function blob(cx, cy, rx, ry, col) { lx.fillStyle = col; for (let dy = -ry; dy <= ry; dy++) { const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (dy / (ry + .5)) ** 2))); if (w > 0) lx.fillRect(Math.round(cx - w), Math.round(cy + dy), w * 2, 1); } }

  /* ---------- sounds: the game's own synth ---------- */
  if (typeof SFX !== 'undefined' && typeof tone === 'function') {
    SFX.dg_scrape = () => { hiss(.45, {vol: .09, bp: 900, att: .1}); tone(70, .4, {type: 'sawtooth', vol: .05, to: 110}); };
    SFX.dg_whoosh = () => { hiss(.22, {vol: .15, bp: 1500, att: .03}); tone(520, .18, {type: 'sawtooth', vol: .04, to: 180}); };
    SFX.dg_clang = () => { tone(1320, .3, {type: 'triangle', vol: .08}); tone(2090, .22, {type: 'sine', vol: .05}); hiss(.07, {vol: .1, hp: 3000}); tone(90, .25, {type: 'triangle', vol: .2, to: 45}); };
    SFX.dg_slam = () => { tone(80, .55, {type: 'triangle', vol: .3, to: 28}); tone(46, .8, {type: 'sine', vol: .26, to: 24}); hiss(.45, {vol: .2, lp: 900}); };
    SFX.dg_crack = () => { for (let i = 0; i < 7; i++) tone(700 + Math.random() * 900, .02, {type: 'square', vol: .03, at: i * .045}); hiss(.3, {vol: .05, hp: 2200, att: .05}); };
    SFX.dg_split = () => { tone(62, .5, {type: 'triangle', vol: .26, to: 30}); hiss(.4, {vol: .18, lp: 1300}); for (let i = 0; i < 5; i++) tone(500 + Math.random() * 700, .025, {type: 'square', vol: .04, at: .02 + i * .03}); };
    SFX.dg_throw = () => { hiss(.16, {vol: .08, bp: 700, att: .04}); };
    SFX.dg_thud = () => { tone(120, .16, {type: 'triangle', vol: .16, to: 55}); hiss(.22, {vol: .1, lp: 600}); };
    SFX.dg_bubble = () => { for (let i = 0; i < 3; i++) tone(120 + Math.random() * 120, .07, {type: 'sine', vol: .05, to: 260, at: i * .1}); };
    SFX.dg_hands = () => { for (let i = 0; i < 6; i++) tone(900 + Math.random() * 600, .03, {type: 'triangle', vol: .05, at: i * .035}); hiss(.25, {vol: .1, bp: 2500, att: .02}); tone(90, .3, {type: 'sawtooth', vol: .06, to: 60}); };
    SFX.dg_clink = () => { tone(2400, .07, {type: 'triangle', vol: .06}); tone(3100, .06, {type: 'triangle', vol: .05, at: .05}); tone(2700, .08, {type: 'triangle', vol: .05, at: .11}); };
    SFX.dg_snap = () => { tone(1800, .12, {type: 'square', vol: .05, to: 800}); for (let i = 0; i < 4; i++) tone(2200 + Math.random() * 900, .05, {type: 'triangle', vol: .04, at: .06 + i * .07}); };
    SFX.dg_voice = () => { for (let i = 0; i < 4; i++) tone(74 + Math.random() * 22, .13 + Math.random() * .1, {type: 'sawtooth', vol: .04, at: i * .19, to: 64}); hiss(.7, {vol: .03, bp: 420, att: .2}); };
    SFX.dg_grow = () => { tone(38, 1.6, {type: 'sawtooth', vol: .1, to: 84}); tone(57, 1.5, {type: 'square', vol: .03, to: 120}); hiss(1.5, {vol: .08, lp: 320, att: .9}); tone(220, 1.4, {type: 'sine', vol: .03, vib: [6, 9]}); };
    SFX.dg_boom = () => { tone(52, .9, {type: 'triangle', vol: .34, to: 24}); tone(36, 1.1, {type: 'sine', vol: .3, to: 20}); hiss(.6, {vol: .2, lp: 900}); tone(660, .8, {type: 'sine', vol: .04, to: 330, vib: [5, 8]}); };
    SFX.dg_blow = () => { hiss(.5, {vol: .08, bp: 500, att: .15}); hiss(.12, {vol: .06, hp: 2400, at: .4}); };
    SFX.dg_flame = () => { tone(220, .8, {type: 'sine', vol: .04, vib: [5, 10]}); tone(330, .7, {type: 'sine', vol: .025, at: .1, vib: [4, 8]}); hiss(.6, {vol: .04, bp: 1800, att: .2}); };
    SFX.dg_hit = () => { tone(150, .14, {type: 'square', vol: .08, to: 75}); hiss(.08, {vol: .1, bp: 1600}); };
    SFX.dg_parry = () => { tone(1560, .35, {type: 'triangle', vol: .08}); tone(2340, .25, {type: 'sine', vol: .05}); hiss(.06, {vol: .09, hp: 3800}); };
    SFX.dg_out = () => { hiss(.5, {vol: .06, hp: 1800, att: .05}); tone(330, .6, {type: 'sine', vol: .04, to: 110}); };
    SFX.dg_lift = () => { tone(90, .9, {type: 'sawtooth', vol: .06, to: 140}); hiss(.6, {vol: .05, bp: 300, att: .3}); };
    SFX.dg_break = () => { tone(44, 1.1, {type: 'triangle', vol: .36, to: 20}); hiss(.9, {vol: .26, lp: 1100}); for (let i = 0; i < 10; i++) tone(300 + Math.random() * 900, .04, {type: 'square', vol: .05, at: .05 + i * .05}); };
    SFX.dg_fall = () => { hiss(1.9, {vol: .14, bp: 700, att: .5}); tone(180, 1.8, {type: 'sine', vol: .03, to: 60}); };
    SFX.dg_land = () => { tone(60, .7, {type: 'triangle', vol: .32, to: 26}); hiss(.5, {vol: .22, lp: 800}); };
    SFX.dg_glug = () => { tone(160, .09, {type: 'sine', vol: .08, to: 90}); tone(130, .08, {type: 'sine', vol: .06, to: 80, at: .1}); };
    SFX.dg_burn = () => { hiss(1.3, {vol: .14, bp: 1100, att: .3}); tone(70, 1.2, {type: 'sawtooth', vol: .06, to: 40}); tone(440, 1.1, {type: 'sine', vol: .03, vib: [7, 14]}); };
    SFX.dg_laugh = () => { for (let i = 0; i < 7; i++) tone(190 - i * 11, .11, {type: 'sawtooth', vol: .06, at: i * .15, to: 130 - i * 8}); hiss(1, {vol: .03, bp: 600, att: .2}); };
    SFX.dg_shatter = () => { for (let i = 0; i < 8; i++) tone(2600 + Math.random() * 1800, .05, {type: 'triangle', vol: .04, at: i * .03}); hiss(.2, {vol: .08, hp: 4000}); };
    SFX.dg_sink = () => { for (let i = 0; i < 5; i++) tone(90 + Math.random() * 60, .12, {type: 'sine', vol: .07, to: 50, at: i * .09}); hiss(.6, {vol: .06, lp: 500, att: .2}); };
    SFX.dg_burst = () => { tone(70, .6, {type: 'triangle', vol: .32, to: 30}); hiss(.5, {vol: .2, lp: 1400}); tone(900, .2, {type: 'sawtooth', vol: .04, to: 300}); };
    SFX.dg_volley = () => { for (let i = 0; i < 3; i++) tone(600 + i * 140, .25, {type: 'sine', vol: .04, at: i * .05, to: 300, vib: [6, 12]}); hiss(.3, {vol: .06, bp: 2200}); };
    SFX.dg_fizz = () => { hiss(.18, {vol: .06, hp: 2600}); tone(500, .12, {type: 'sine', vol: .03, to: 200}); };
    SFX.dg_spike = () => { tone(1100, .06, {type: 'square', vol: .04, to: 500}); hiss(.12, {vol: .1, bp: 3000}); tone(160, .14, {type: 'triangle', vol: .12, to: 70}); };
    SFX.dg_tick = () => { tone(1800, .03, {type: 'triangle', vol: .03}); };
    SFX.dg_spin = () => { hiss(.12, {vol: .07, bp: 1800, att: .03}); };
    SFX.dg_catch = () => { tone(980, .2, {type: 'triangle', vol: .07}); tone(140, .14, {type: 'triangle', vol: .12, to: 70}); };
  }
  const say = n => { try { sfx(n); } catch (e) {} };

  /* ---------- his two sheets ---------- */
  const SH = {1: {ok: false, J: null, cells: {}, busy: false, k: 'nx/digboss', f: 'assets/next/digboss'}, 2: {ok: false, J: null, cells: {}, busy: false, k: 'nx/digboss2', f: 'assets/next/digboss2'}};
  function sheetTry() { if (typeof load !== 'function') return; for (const s of [SH[1], SH[2]]) { if (s.ok || s.busy) continue; s.busy = true;
      fetch(av2(s.f + '.json')).then(r => { if (!r.ok) throw new Error('no sheet'); return r.json(); })
        .then(J => load(s.k, av2(s.f + '.png').split('?')[0]).then(() => { if (!IMG[s.k] || !J || !J.poses) return; s.J = J; s.cells = {}; s.ok = true; }))
        .catch(() => {}).then(() => { s.busy = false; }); } }
  const ALT = {grab: 'raise', drink: 'lamp', down: 'hurt'};
  function sheetOf(form) { return form === 2 && SH[2].ok ? SH[2] : SH[1].ok ? SH[1] : null; }
  const hasPose = (form, pose) => { const s = sheetOf(form); return !!(s && s.J.poses.includes(pose)); };
  function cell(form, pose, d) { const s = sheetOf(form), J = s.J, k = pose + d; if (s.cells[k]) return s.cells[k]; let r = J.poses.indexOf(pose);
    if (r < 0 && form === 2 && pose === 'down' && SH[1].ok) return cell(1, 'down', d);
    if (r < 0 && ALT[pose]) r = J.poses.indexOf(ALT[pose]); if (r < 0) r = J.poses.indexOf('idle'); if (r < 0) r = 0;
    const c = mk(J.cw, J.ch); c.getContext('2d').drawImage(IMG[s.k], d * J.cw, r * J.ch, J.cw, J.ch, 0, 0, J.cw, J.ch); return s.cells[k] = c; }
  const FBD = [0, 1, 1, 2, 2, 2, 3, 3];
  const fbCells = {}; function fbCell(i) { if (fbCells[i]) return fbCells[i]; const im = IMG['nx/digger']; if (!im) return null; const c = mk(40, 40); c.getContext('2d').drawImage(im, i * 40, 0, 40, 40, 0, 0, 40, 40); return fbCells[i] = c; }

  const d8 = (dx, dy) => (((Math.round((90 - Math.atan2(dy, dx) * 180 / Math.PI) / 45)) % 8) + 8) % 8;
  const dAng = i => (90 - 45 * i) * Math.PI / 180;
  const dVec = i => [Math.cos(dAng(i)), Math.sin(dAng(i))];
  /* off his feet, per way (measured off the sheet, 9 Dec): the shovel's blade in "slam", the ghost flame in "lamp" (a json "tip" / "flame" wins) */
  const TIP = [[0, -1], [6, -2], [8, -2], [-10, -4], [2, -5], [9, -3], [-8, -2], [-6, -2]];
  const FLM = [[15, -38], [15, -38], [10, -38], [15, -38], [-14, -38], [-14, -38], [-14, -38], [15, -38]];
  const tipOf = B => { const s = sheetOf(B.form), t = (s && s.J.tip && s.J.tip[B.d]) || (s ? TIP[B.d] : [dVec(B.d)[0] * 12, dVec(B.d)[1] * 7]); return [B.x + t[0], B.y + t[1]]; };
  const flameOf = B => { const v = in3() && B.vd != null ? B.vd : B.d, s = sheetOf(B.form), f = (s && s.J.flame && s.J.flame[v]) || FLM[v]; return [B.x + f[0], B.y + f[1]]; };
  const sideOf = B => (FLM[in3() && B.vd != null ? B.vd : B.d][0] > 0 ? 1 : -1);

  /* ---------- the fight's state ---------- */
  function newB(x, y, F) { return {x, y, F, form: F, d: 6, st: 'walk', t: 0, sub: 0, hp: F === 1 ? N.hp1 : N.hp2, gap: 1.2, open: 0, flash: 0, hurt: 0, parry: 0, mv: 0, wd: 0, tt: 0, last: [], next: null, alpha: 1, flame: 1, vis: 1, hid: false, z: 0}; }
  function bSet(B, st) { B.st = st; B.t = 0; B.sub = 0; }
  function bMove(B, vx, vy, dt, free) { const F = geo().floor, nx = clamp(B.x + vx * dt, F.x0, F.x1), ny = clamp(B.y + vy * dt, F.y0, F.y1);
    if (!free && !hallOk(loc(), nx, ny)) { if (hallOk(loc(), nx, B.y)) return bMove(B, vx, 0, dt, true); if (hallOk(loc(), B.x, ny)) return bMove(B, 0, vy, dt, true); return 0; }
    const d = Math.hypot(nx - B.x, ny - B.y); B.x = nx; B.y = ny; if (d > .01) { B.mv = .12; B.wd += d; } return d; }
  function faceTo(B, x, y, dt, now) { const dx = x - B.x, dy = y - B.y; if (Math.hypot(dx, dy) < 2) return; const diff = angd(Math.atan2(dy, dx), dAng(B.d));
    if (now) { B.d = d8(dx, dy); return; } B.tt -= dt; if (Math.abs(diff) < .52 || B.tt > 0) return; B.d = (B.d + (diff > 0 ? -1 : 1) + 8) % 8; B.tt = .07; }
  const me = () => WL.me;
  const here = () => G.on && WL.me && (WL.me.loc === CRYPT || WL.me.loc === OSS) && typeof scenes !== 'undefined' && scene === scenes.town;

  /* ---------- lines: tap for the next ---------- */
  const LINE = {help: "Two of you. Good. I always dig them in pairs.", kill: "Thirty years I've buried this town. You're one more hole."};
  const TAUNT = {2: 'The ground is mine. Every inch of it.', 4: "You can't kill what's already dead.", 5: 'Lights out. I work better in the dark.'};
  const POTION = ['Ahh. Thirty years I held it back.', 'No more. Welcome to the bottom of the grave.'];
  function sayL(lines, done) { G.say = {lines, i: 0, done}; sayLine(lines[0], 'digger'); say('dg_voice'); }
  function sayTap() { const S = G.say; if (!S) return false; if (sayTyping()) { sayFinish(); return true; }
    if (++S.i < S.lines.length) { sayLine(S.lines[S.i], 'digger'); say('dg_voice'); return true; } sayOff(); G.say = null; if (S.done) S.done(); return true; }

  /* ---------- sprite pieces ---------- */
  function sp(f, x, y, z, o) { if (G.sp.length > 200) return; G.sp.push(Object.assign({f, x, y, z: z || 0, vx: 0, vy: 0, vz: 0, g: 0, t: 0, l: .5, fps: 0, sort: false, a: 1}, o || {})); }
  function spTick(dt) { for (let i = G.sp.length - 1; i >= 0; i--) { const p = G.sp[i]; p.t += dt; if (p.t >= p.l) { G.sp.splice(i, 1); if (p.end) p.end(p); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.vz -= p.g * dt; if (p.z < 0 && p.g) { if (p.land) { const f = p.land; p.land = null; f(p); } p.z = 0; p.vz = -p.vz * .25; p.vx *= .4; p.vy *= .4; if (p.stop) { p.vx = p.vy = p.vz = p.g = 0; } } } }
  function spDraw(p) { const F = p.f, i = p.fps ? Math.floor(p.t * p.fps + (p.f0 || 0)) % F.length : Math.min(F.length - 1, Math.floor(p.t / p.l * F.length)), c = F[i];
    if (p.fade && p.t > p.l * .6 && ((Math.floor(p.x) + Math.floor(p.y)) & 1)) return;
    lx.globalAlpha = p.a; lx.drawImage(c, Math.round(X(p.x)) - (c.width >> 1), Math.round(Y(p.y) - p.z) - c.height + 1); lx.globalAlpha = 1; }
  function chips(x, y, n, sp0) { for (let i = 0; i < n; i++) { const a = rnd(0, TAU), v = rnd(20, sp0 || 70); sp([SPR.chip[i % 4]], x, y, 2, {vx: Math.cos(a) * v, vy: Math.sin(a) * v * .5, vz: rnd(50, 120), g: 320, l: rnd(.5, .9), stop: 1, fade: 1}); } }
  function puffs(x, y, n) { for (let i = 0; i < n; i++) sp(SPR.puff, x + rnd(-5, 5), y + rnd(-2, 2), rnd(0, 3), {vx: rnd(-14, 14), vy: rnd(-4, 4), vz: rnd(4, 12), l: rnd(.45, .7), a: .8}); }

  /* ---------- your health ---------- */
  function hurt(fx, fy, big) { const m = me(); if (G.inv > 0 || G.hp <= 0 || !m || G.lock || G.ph !== 'fight') return false;
    if (!(typeof schnUsed === 'function' && schnUsed())) G.hp--;
    G.inv = N.inv; G.red = .3; G.shake = Math.max(G.shake, big ? .5 : .3); G.stop = .06; if (window.bossFx && bossFx.on) bossFx.hit(big ? 'big' : 'small', m.x, m.y, {fire: false});
    say('mhurt'); if (window.ANIM) ANIM.play(m, 'hurt'); m.act = null; m.path = []; m.todo = null; m.walk = false; G.swing = null; if (G.root > 0) unroot();
    let dx = m.x - fx, dy = m.y - fy, L = Math.hypot(dx, dy); if (L < .5) { dx = 0; dy = 1; L = 1; } const v = big ? 260 : 170; m.nudge = {t: 0, vx: dx / L * v, vy: dy / L * v};
    if (G.hp <= 0) { G.lost = {t: 0, sub: 0}; G.ph = 'lost'; m.nudge = null; m.ko = {t: 0, vx: dx / L * 100, vy: dy / L * 100}; say('mfall'); music(null); }
    return true; }
  function lostTick(dt) { const m = me(), L = G.lost, xf = $('#xfade'); if (!L) return; L.t += dt; if (m.ko && m.ko.t > 1.2) m.ko.t = 1.2;
    if (L.t > 1 && !L.sub) { L.sub = 1; xf.classList.add('on'); }
    if (L.t > 1.5 && L.sub === 1) { L.sub = 2; m.ko = null; m.nudge = null; G.lost = null; setTimeout(() => { if (!G.on) return; if (G.F === 2) reset2({}); else reset({skip: true}); xf.classList.remove('on'); }, 200); } }
  function unroot() { G.root = 0; for (const h of G.hands) if (h.caught) { h.caught = false; h.t = Math.max(h.t, .85); } }

  /* ---------- your punch ---------- */
  const vuln = () => { const B = G.B; return B && !B.hid && B.vis > .6 ? {x: B.x, y: B.y, open: B.open > 0} : null; };
  function hit() { const m = me(), now = performance.now(); if (!m || !G.on || G.lock || m.ko || G.root > 0 || now < G.hitAt || G.ph !== 'fight' || document.querySelector('.modal.on') || m.act) return;
    G.hitAt = now + 420; const v = vuln(); let dx, dy;
    if (v && ((m.x - v.x) / (N.vx + 16)) ** 2 + ((m.y - v.y) / (N.vy + 14)) ** 2 < 1) { dx = v.x - m.x; dy = v.y - m.y; }
    else { const d = {front: [0, 1], back: [0, -1], left: [-1, 0], right: [1, 0]}[m.dir] || [0, 1]; dx = d[0]; dy = d[1]; }
    const L = Math.hypot(dx, dy) || 1; m.path = []; m.todo = null; m.walk = false; m.dir = dirFrom(dx, dy); m.act = {k: 'punch', t: 0, tg: null, dx: dx / L, dy: dy / L}; G.swing = {a: m.act}; }
  function swing() { const m = me(), S0 = G.swing; if (!S0) return; if (m.act !== S0.a) { G.swing = null; return; } if (S0.a.t < .14) return; G.swing = null;
    const v = vuln(); if (!v || ((m.x - v.x) / (N.vx + 4)) ** 2 + ((m.y - v.y) / (N.vy + 4)) ** 2 >= 1) { say('crab_whiff'); return; }
    if (!v.open) { parry(m); return; } bHurt(m); }
  function parry(m) { const B = G.B, x = lerp(m.x, B.x, .55), y = lerp(m.y, B.y, .55); sp(SPR.spark, x, y, 16, {l: .26}); say('dg_parry'); G.stop = .05; G.shake = Math.max(G.shake, .12);
    const dx = m.x - B.x, dy = m.y - B.y, L = Math.hypot(dx, dy) || 1; m.nudge = {t: 0, vx: dx / L * 150, vy: dy / L * 150}; B.parry = .25; }
  function bHurt(m) { const B = G.B, L0 = level(B); B.hp--; B.flash = .18; B.hurt = .24; G.stop = .08; G.shake = Math.max(G.shake, .2); if (window.bossFx && bossFx.on) bossFx.hit('small', B.x, B.y, {fire: false});
    say('dg_hit'); say('punch'); WL.fx.push({k: 'pow', x: B.x, y: B.y - 24, t: 0, loc: m.loc}); chips(B.x, B.y - 14, 4, 50); for (let i = 0; i < 3; i++) sp(SPR.gwisp, B.x + rnd(-6, 6), B.y - rnd(10, 26), 0, {vz: 16, vx: rnd(-8, 8), l: .7, a: .8});
    const dx = B.x - m.x, dy = B.y - m.y, Lh = Math.hypot(dx, dy) || 1; bMove(B, dx / Lh * 250, dy / Lh * 250, .012);
    if (B.F === 1 && B.hp <= 4) { throwStart(); return; }
    if (B.hp <= 0) { win(); return; }
    const L = level(B); if (L === L0) return;
    if (window.bossFx && bossFx.on) bossFx.hit('big', B.x, B.y, {fire: false}); B.open = 0; G.slow = .25; G.flash = .12; G.fcol = '200,255,220'; G.ph = 'taunt'; G.lock = true; m.path = []; m.walk = false;
    bSet(B, 'walk'); B.gap = 99; B.hid = false; B.vis = 1; calm(); if (G.P && G.P.st !== 'home') postSnap();
    setTimeout(() => { if (!G.on || G.ph !== 'taunt') return; B.d = d8(m.x - B.x, m.y - B.y); sayL([TAUNT[L]], () => { if (G.ph !== 'taunt') return; if (L === 5) candles(); else { G.ph = 'fight'; G.lock = false; B.gap = .7; } }); }, 500); }
  function calm() { G.clods.length = 0; G.flames.length = 0; G.rows.length = 0; G.boom = null; for (const h of G.hands) h.t = Math.max(h.t, .85); unroot(); }

  /* ================= HIM ================= */
  function pick(B, m) { const L = level(B), d = Math.hypot(m.x - B.x, (m.y - B.y) * 1.2), H = B.last;
    const w = {slam: d < 60 ? 3 : 1.6, sweep: d < 40 ? 4 : .5, bury: d > 34 ? 2.4 : 1, hands: L >= 2 && !G.hands.length ? 2 : 0};
    if (B.F === 2) { w.slam *= .8; w.bury *= .6; w.sink = d > 30 ? 2.4 : 1.2; w.volley = d > 40 ? 2.6 : 1; w.spikes = 2; w.boom = d > 36 ? 2.2 : .6; }
    if (H[0]) w[H[0]] *= .3; if (H[0] === 'hands' || H[1] === 'hands') w.hands = 0;
    const opener = k => k === 'slam' || k === 'sweep' || k === 'sink' || k === 'spikes' || k === 'boom';
    if (H.length > 1 && !H.slice(0, 2).some(opener)) { w.bury = 0; w.hands = 0; w.volley = 0; }   // (an opening is never far off)
    let s = 0; for (const k in w) s += w[k]; let r = Math.random() * s; for (const k in w) { r -= w[k]; if (r <= 0) return k; } return 'slam'; }
  function attack(B, m, k) { B.last.unshift(k); B.last.length = Math.min(3, B.last.length); bSet(B, k); B.d = d8(m.x - B.x, m.y - B.y); B.cr = null; B.thr = null; B.pant = 0; B.aim = null;
    if (k === 'sweep') say('dg_scrape'); else if (k === 'slam' || k === 'spikes') say('bl_raise'); else if (k === 'hands' || k === 'volley') say('dg_flame'); }
  function crackMake(x0, y0, ang, len, deco) { const R = geo().room, pts = [], br = []; let x = x0, y = y0, a = ang, j = 0;
    for (let i = 0; i < len; i++) { a = ang + clamp(a + rnd(-.22, .22) - ang, -.32, .32); x += Math.cos(a); y += Math.sin(a) * .75;
      if (x < R.x0 + 1 || x > R.x1 - 1 || y < R.y0 + 1 || y > R.y1 - 1) break;
      if (i % 5 === 0) j = Math.round(rnd(-1, 1)); const p = [Math.round(x - Math.sin(a) * j * .6), Math.round(y + Math.cos(a) * j * .5)], q = pts[pts.length - 1];
      if (!q || q[0] !== p[0] || q[1] !== p[1]) { pts.push(p); p.v = Math.abs(Math.sin(a) * .75) > Math.abs(Math.cos(a)); }
      if (i > 8 && Math.random() < .045) { const b = [], s = Math.random() < .5 ? 1 : -1; let bx = p[0], by = p[1]; for (let k = 0; k < 4 + (Math.random() * 4 | 0); k++) { bx += Math.cos(a + s * .9); by += Math.sin(a + s * .9) * .75; b.push([Math.round(bx), Math.round(by)]); } br.push({at: pts.length, pts: b}); } }
    return {pts, br, t: 0, armT: -1, open: -1, deco: !!deco, hit: false}; }
  const FANS = {1: [0], 3: [-.48, 0, .48], 5: [-.9, -.45, 0, .45, .9]};
  function slamCracks(B) { const tp = tipOf(B), a0 = B.aim ? Math.atan2((B.aim[1] - tp[1]) / .75, B.aim[0] - tp[0]) : 0, far = B.aim && Math.hypot(B.aim[0] - tp[0], B.aim[1] - tp[1]) > 8;
    const a = far ? a0 : Math.atan2(dVec(B.d)[1] / .75, dVec(B.d)[0]);
    return FANS[N.fan[level(B)]].map(o => { const c = crackMake(tp[0], tp[1], a + o, N.crackLen); c.t = -1; return c; }); }
  const done2 = (B, L, g) => { bSet(B, 'walk'); B.gap = g == null ? N.gap[L] : g; };
  function bTick(dt, m) { const B = G.B, L = level(B); B.t += dt; if (B.flash > 0) B.flash -= dt; if (B.hurt > 0) B.hurt -= dt; if (B.parry > 0) B.parry -= dt; if (B.mv > 0) B.mv -= dt; if (B.open > 0) B.open -= dt;
    if (B.st === 'walk') { faceTo(B, m.x, m.y, dt); const dx = m.x - B.x, dy = m.y - B.y, d = Math.hypot(dx, dy * 1.2) || 1, v = N.walk[L];
      if (d > 30) bMove(B, dx / d * v, dy / d * v, dt); else if (d < 16) bMove(B, -dx / d * v * .6, -dy / d * v * .6, dt);
      if (G.ph === 'fight') { B.gap -= dt; if (B.gap <= 0 && !m.ko) { const k = B.next || pick(B, m); B.next = null; attack(B, m, k); } } return; }
    if (B.st === 'slam' || B.st === 'spikes') { const T = N.raise[L], sl = B.st === 'slam';
      if (B.sub === 0) { if (B.t < T * N.lockK) { faceTo(B, m.x, m.y, dt); B.aim = [m.x, m.y]; } else if (sl && !B.cr) { B.cr = slamCracks(B); for (const c of B.cr) G.cracks.push(c); say('dg_crack'); }
        if (B.t >= T) { B.sub = 1; B.t = 0; B.open = sl ? N.open[L] : N.spOpen[L]; const tp = tipOf(B); say('dg_slam'); say('dg_clang'); G.shake = Math.max(G.shake, .35); if (window.bossFx && bossFx.on) bossFx.hit('big', tp[0], tp[1], {fire: false});
          chips(tp[0], tp[1], 8, 80); puffs(tp[0], tp[1], 4); for (const c of B.cr || []) c.t = 0; B.cr = null; if (!sl) spikeRows(B, m);
          if (Math.hypot(m.x - tp[0], (m.y - tp[1]) * 1.3) < N.slamR) hurt(tp[0], tp[1], true); } }
      else if (B.sub === 1) { if (B.open <= 0) { B.sub = 2; B.t = 0; const tp = tipOf(B); chips(tp[0], tp[1], 3, 40); say('dg_throw'); } }
      else if (B.t > .28) done2(B, L);
      return; }
    if (B.st === 'sweep') { const T = N.back[L], R = N.sweepR[L];
      if (B.sub === 0) { if (B.t < T * .6) { faceTo(B, m.x, m.y, dt, true); B.swA = Math.atan2((m.y - B.y) / .7, m.x - B.x); }
        if (Math.random() < dt * 10) sp(SPR.puff, B.x + rnd(-6, 6), B.y + 1, 0, {l: .4, vz: 6, a: .6});
        if (B.t >= T) { B.sub = 1; B.t = 0; say('dg_whoosh'); G.shake = Math.max(G.shake, .12);
          const dx = m.x - B.x, dy = (m.y - B.y) / .7, d = Math.hypot(dx, dy); if (d < R + 3 && Math.abs(angd(Math.atan2(dy, dx), B.swA)) < N.sweepA) hurt(B.x, B.y, true); } }
      else if (B.sub === 1) { if (B.t > .16) { B.sub = 2; B.t = 0; B.combo = Math.random() < N.combo[L]; B.open = B.combo ? .22 : N.swOpen[L];
          for (let i = 0; i < 4; i++) { const a = B.swA + rnd(-1, 1); sp([SPR.clod[0]], B.x + Math.cos(a) * 20, B.y + Math.sin(a) * 14, 4, {vx: Math.cos(a) * 40, vy: Math.sin(a) * 20, vz: 40, g: 300, l: .5, stop: 1, fade: 1}); } } }
      else if (B.open <= 0) { if (B.combo) { B.combo = false; attack(B, m, 'slam'); } else done2(B, L); }
      return; }
    if (B.st === 'bury') { faceTo(B, m.x, m.y, dt); const k = B.sub, n = N.clodN[L], at = N.scoop + k * N.clodGap[L], R = geo().room;
      if (k < n && B.t >= at) { const lead = k ? rnd(14, 24) : 0, a = rnd(0, TAU), tx = clamp(m.x + Math.cos(a) * lead, R.x0 + 6, R.x1 - 6), ty = clamp(m.y + Math.sin(a) * lead * .7, R.y0 + 6, R.y1 - 4), s = -sideOf(B);
        G.clods.push({x0: B.x + s * 8, y0: B.y - 2, x: tx, y: ty, t: 0, T: N.fly[L]}); B.sub++; B.thr = B.t; say('dg_throw'); }
      if (B.sub >= n && B.t >= N.scoop + n * N.clodGap[L] + .2) { if (!B.pant) { B.pant = 1; B.open = N.buryOpen[L]; } else if (B.open <= 0) { B.pant = 0; done2(B, L); } }
      return; }
    if (B.st === 'hands') { const T = N.lampT[L], R = geo().room;
      if (B.sub === 0 && B.t >= T) { B.sub = 1; say('dg_bubble');
        if (B.F === 2 && L >= 4 && Math.random() < .6) { const dx = m.x - B.x, dy = m.y - B.y, d = Math.hypot(dx, dy) || 1;   // a row of them, from him past you
          for (let i = 0; i < N.rowN; i++) { const r = 14 + i * 11; G.hands.push({x: clamp(B.x + dx / d * r, R.x0 + 6, R.x1 - 6), y: clamp(B.y + dy / d * r, R.y0 + 6, R.y1 - 3), t: -N.bubble[L] - i * .1, ph: Math.random() * 9}); } }
        else { const n = N.handN[L]; for (let i = 0; i < n; i++) { const a = rnd(0, TAU), r = i ? rnd(12, 22) : 0;
            G.hands.push({x: clamp(m.x + Math.cos(a) * r, R.x0 + 6, R.x1 - 6), y: clamp(m.y + Math.sin(a) * r * .7, R.y0 + 6, R.y1 - 3), t: -N.bubble[L] - i * .12, ph: Math.random() * 9}); } } }
      if (B.sub === 1 && B.t >= T + N.bubble[L] + .45 + (G.hands.length > 4 ? .5 : 0)) done2(B, L, G.root > 0 ? Math.max(.1, G.root - .25) : N.gap[L] * .8);   // (held: his next one starts so it lands after you are free)
      return; }
    if (B.st === 'sink') {
      if (B.sub === 0) { B.vis = 1 - ramp(B.t, 0, .45); if (Math.random() < dt * 14) sp(SPR.bub, B.x + rnd(-7, 7), B.y + rnd(-2, 2), 0, {l: .3});
        if (B.t >= .45) { B.sub = 1; B.t = 0; B.hid = true; say('dg_sink'); } }
      else if (B.sub === 1) { const dx = m.x - B.x, dy = m.y - B.y, d = Math.hypot(dx, dy); if (d > 1) bMove(B, dx / d * N.sinkV[L], dy / d * N.sinkV[L], dt, true);
        if (Math.random() < dt * 8) say('dg_tick'); if (d < 4 || B.t > 1.6) { B.sub = 2; B.t = 0; say('dg_bubble'); } }
      else if (B.sub === 2) { if (Math.random() < dt * 30) { const a = rnd(0, TAU); sp(SPR.gwisp, B.x + Math.cos(a) * 11, B.y + Math.sin(a) * 4.5, 0, {vz: rnd(18, 30), l: .5, a: .9}); }
        if (B.t >= N.sinkWarn[L]) { B.sub = 3; B.t = 0; B.hid = false; B.vis = 0; say('dg_burst'); G.shake = Math.max(G.shake, .4); chips(B.x, B.y, 9, 90); puffs(B.x, B.y, 4);
          for (let i = 0; i < 4; i++) { const c = crackMake(B.x, B.y, i / 4 * TAU + rnd(-.4, .4), 14, true); c.t = 0; c.armT = 0; c.open = .01; G.cracks.push(c); }
          if (Math.hypot(m.x - B.x, (m.y - B.y) * 1.3) < N.burstR) hurt(B.x, B.y - 4, true); B.open = N.sinkOpen[L]; } }
      else { B.vis = Math.min(1, B.t / .18); if (B.open <= 0 && B.t > .2) done2(B, L); }
      return; }
    if (B.st === 'volley') { faceTo(B, m.x, m.y, dt);
      if (B.sub === 0 && B.t >= N.lampT[L]) { B.sub = 1; B.t = 0; say('dg_volley'); const f = flameOf(B), n = N.volN[L], a0 = Math.atan2(m.y - B.y, m.x - B.x);
        for (let i = 0; i < n; i++) { const a = a0 + (n > 1 ? (i / (n - 1) - .5) * 1.3 : 0); G.flames.push({x: f[0], y: B.y + 1, z: B.y - f[1], vx: Math.cos(a) * N.volV[L], vy: Math.sin(a) * N.volV[L], t: -i * .06, hit: false}); } }
      else if (B.sub === 1 && B.t > .35) { B.sub = 2; B.t = 0; B.open = N.volOpen[L]; }
      else if (B.sub === 2 && B.open <= 0) done2(B, L);
      return; }
    if (B.st === 'boom') {
      if (B.sub === 0) { faceTo(B, m.x, m.y, dt, true); if (B.t >= N.back[L]) { B.sub = 1; B.t = 0; say('dg_whoosh'); const s = -sideOf(B), hx = B.x + s * 8, hy = B.y - 14, dx = m.x - hx, dy = m.y - hy, d = Math.hypot(dx, dy) || 1;
          G.boom = {s0: [hx, hy], t0: [m.x + dx / d * 10, m.y + dy / d * 10], side: Math.random() < .5 ? 1 : -1, t: 0, T: N.boomT[L], leg: 0, hit: 0, snd: 0}; B.open = 9; } }
      else if (B.sub === 1 && !G.boom) { B.sub = 2; B.t = 0; B.open = 0; }
      else if (B.sub === 2 && B.t > .25) done2(B, L);
      return; }
    if (B.st === 'chained') { if (B.open <= 0 || B.t > N.chainHold + .1) { bSet(B, 'walk'); B.gap = .6; } return; }
  }
  function body(m) { const B = G.B; if (!B || m.ko || B.st === 'down' || B.hid || B.z > 4) return; const dx = m.x - B.x, dy = (m.y - B.y) * 1.5, d = Math.hypot(dx, dy);
    if (d < N.body && d > .01) { const nx = B.x + dx / d * N.body, ny = B.y + dy / d * N.body / 1.5; if (hallOk(loc(), nx, ny)) { m.x = nx; m.y = ny; } } }
  function cracksTick(dt, m) { for (let i = G.cracks.length - 1; i >= 0; i--) { const c = G.cracks[i]; if (c.t < 0) continue; c.t += dt; const vis = Math.min(c.pts.length, Math.floor(c.t * N.crackV));
      if (vis >= c.pts.length && c.armT < 0) c.armT = c.t;
      if (c.armT >= 0 && c.open < 0 && c.t >= c.armT + N.split[G.B ? level(G.B) : 1]) { c.open = c.t; say('dg_split'); G.shake = Math.max(G.shake, .2);
        for (let k = 0; k < c.pts.length; k += 9) { const p = c.pts[k]; if (Math.random() < .6) sp([SPR.chip[k % 4]], p[0], p[1], 1, {vx: rnd(-20, 20), vy: rnd(-8, 8), vz: rnd(40, 90), g: 320, l: .6, stop: 1, fade: 1}); if (k % 18 === 0) sp(SPR.puff, p[0], p[1], 0, {l: .5, vz: 8, a: .7}); }
        if (!c.deco && !c.hit && G.ph === 'fight') { for (const p of c.pts) if (Math.hypot(m.x - p[0], (m.y - p[1]) * 1.3) < N.crackHit) { c.hit = true; hurt(p[0], p[1] - 6, true); break; } } }
      if (c.open >= 0 && c.t > c.open + 3.5) G.cracks.splice(i, 1); } }
  function clodsTick(dt, m) { for (let i = G.clods.length - 1; i >= 0; i--) { const c = G.clods[i]; c.t += dt; if (c.t < c.T) continue; G.clods.splice(i, 1);
      say('dg_thud'); G.shake = Math.max(G.shake, .08); sp(SPR.splash, c.x, c.y + 2, 0, {l: .3, sort: true}); chips(c.x, c.y, 3, 40);
      if (Math.hypot(m.x - c.x, (m.y - c.y) * 1.4) < N.clodR) hurt(c.x, c.y, false);
      if (G.mounds.length >= 7) G.mounds.shift(); G.mounds.push({x: c.x, y: c.y, t: 0, l: N.moundLife[level(G.B)]}); } }
  function moundsTick(dt, m) { for (let i = G.mounds.length - 1; i >= 0; i--) { const q = G.mounds[i]; q.t += dt; if (q.t > q.l) { G.mounds.splice(i, 1); puffs(q.x, q.y, 2); continue; }
      if (q.t < .3 || m.ko) continue; const dx = m.x - q.x, dy = (m.y - q.y) * 1.7, d = Math.hypot(dx, dy); if (d < 7 && d > .01) { const nx = q.x + dx / d * 7, ny = q.y + dy / d * 7 / 1.7; if (hallOk(loc(), nx, ny)) { m.x = nx; m.y = ny; } } } }
  function handsTick(dt, m) { for (let i = G.hands.length - 1; i >= 0; i--) { const h = G.hands[i], was = h.t; h.t += dt; h.ph += dt;
      if (was < 0 && h.t >= 0) { say('dg_hands'); chips(h.x, h.y, 3, 40); puffs(h.x, h.y, 2); G.shake = Math.max(G.shake, .1);
        if (G.ph === 'fight' && G.root <= 0 && !m.ko && Math.hypot(m.x - h.x, (m.y - h.y) * 1.3) < N.handR) { h.caught = true; G.root = N.root; m.x = h.x; m.y = h.y + 1; m.act = null; m.path = []; say('bl_grab');
          const B = G.B, L = level(B); B.next = L >= 2 && Math.random() < .5 ? (B.F === 2 && Math.random() < .5 ? 'spikes' : 'bury') : 'slam'; } }
      if (h.caught && G.root > 0) h.t = Math.min(h.t, .6);
      if (h.t < 0 && Math.random() < dt * 2) say('dg_bubble');
      if (h.t > N.handUp) G.hands.splice(i, 1); } }
  /* the bone spikes: rows across the floor, a gap in each, nearest him first */
  function spikeRows(B, m) { const L = level(B), R = geo().room, dx = m.x - B.x, dy = m.y - B.y, vert = Math.abs(dx) > Math.abs(dy) * 1.2, sg = (vert ? dx : dy) >= 0 ? 1 : -1;
    for (let i = 0; i < N.spRows[L]; i++) { const c = (vert ? B.x : B.y) + sg * (16 + i * 17); if (vert ? (c < R.x0 + 3 || c > R.x1 - 3) : (c < R.y0 + 4 || c > R.y1 - 3)) break;
      const a0 = vert ? R.y0 + 5 : R.x0 + 4, a1 = vert ? R.y1 - 2 : R.x1 - 4, g0 = rnd(a0 + 4, a1 - N.spGap - 4), spots = [];
      for (let a = a0; a <= a1; a += vert ? 5 : 6) if (a < g0 || a > g0 + N.spGap) spots.push(Math.round(a));
      G.rows.push({vert, c: Math.round(c), spots, t: -i * N.spStep[L], warn: N.spWarn[L], hit: false, snd: 0}); } }
  function rowsTick(dt, m) { for (let i = G.rows.length - 1; i >= 0; i--) { const r = G.rows[i], was = r.t; r.t += dt;
      if (was < 0 && r.t >= 0) say('dg_tick');
      if (was < r.warn && r.t >= r.warn) { say('dg_spike'); G.shake = Math.max(G.shake, .1); for (let k = 0; k < r.spots.length; k += 4) { const p = r.vert ? [r.c, r.spots[k]] : [r.spots[k], r.c]; chips(p[0], p[1], 1, 30); } }
      const up = r.t - r.warn; if (up >= 0 && up < .35 && !r.hit && G.ph === 'fight') { const along = r.vert ? m.y : m.x, across = r.vert ? m.x : m.y;
        if (Math.abs(across - r.c) < (r.vert ? 4 : 3.5) && r.spots.some(a => Math.abs(a - along) < 4)) { r.hit = true; hurt(r.vert ? r.c : m.x, r.vert ? m.y : r.c, true); } }
      if (up > .75) G.rows.splice(i, 1); } }
  /* the ghost flames: slow, turning a little toward you */
  function flamesTick(dt, m) { const L = G.B ? level(G.B) : 3; for (let i = G.flames.length - 1; i >= 0; i--) { const f = G.flames[i]; f.t += dt; if (f.t < 0) continue;
      const a = Math.atan2(f.vy, f.vx), want = Math.atan2(m.y - f.y, m.x - f.x), turn = clamp(angd(want, a), -N.volTurn[L] * dt, N.volTurn[L] * dt), v = Math.hypot(f.vx, f.vy), na = a + turn;
      f.vx = Math.cos(na) * v; f.vy = Math.sin(na) * v; f.x += f.vx * dt; f.y += f.vy * dt; f.z = lerp(f.z, 10, Math.min(1, dt * 2));
      if (Math.random() < dt * 12) sp(SPR.gwisp, f.x, f.y, f.z, {vz: 10, l: .4, a: .7});
      const R = geo().room, out = f.x < R.x0 - 4 || f.x > R.x1 + 4 || f.y < R.y0 - 4 || f.y > R.y1 + 4;
      if (!f.hit && G.ph === 'fight' && Math.hypot(m.x - f.x, (m.y - f.y) * 1.3) < 5.5) { f.hit = true; hurt(f.x, f.y, false); f.t = N.volLife; }
      if (f.t >= N.volLife || out) { G.flames.splice(i, 1); say('dg_fizz'); for (let k = 0; k < 3; k++) sp(SPR.gwisp, f.x + rnd(-3, 3), f.y, f.z, {vz: 14, l: .5, a: .8}); } } }
  /* the thrown shovel: out round one side, back round the other */
  const bez = (a, c, b, k) => [(1 - k) * (1 - k) * a[0] + 2 * (1 - k) * k * c[0] + k * k * b[0], (1 - k) * (1 - k) * a[1] + 2 * (1 - k) * k * c[1] + k * k * b[1]];
  function boomPos(b) { const B = G.B, k = Math.min(1, b.t / b.T), s = b.leg ? b.t0 : b.s0, e = b.leg ? [B.x - sideOf(B) * 8, B.y - 14] : b.t0, dx = e[0] - s[0], dy = e[1] - s[1], d = Math.hypot(dx, dy) || 1, sd = b.leg ? -b.side : b.side;
    return bez(s, [(s[0] + e[0]) / 2 - dy / d * 26 * sd, (s[1] + e[1]) / 2 + dx / d * 26 * sd], e, b.leg ? k * k : 1 - (1 - k) * (1 - k)); }
  function boomTick(dt, m) { const b = G.boom; if (!b) return; b.t += dt; b.snd -= dt; if (b.snd <= 0) { b.snd = .16; say('dg_spin'); }
    const p = boomPos(b); b.p = p; if (Math.random() < dt * 20) sp(SPR.gwisp, p[0], p[1] + 12, 12, {vz: 6, l: .35, a: .6});
    if (!(b.hit & (1 << b.leg)) && G.ph === 'fight' && Math.hypot(m.x - p[0], (m.y - 12 - p[1]) * 1.2) < 8) { b.hit |= 1 << b.leg; hurt(p[0], p[1] + 12, true); }
    if (b.t >= b.T) { if (b.leg) { G.boom = null; say('dg_catch'); } else { b.leg = 1; b.t = 0; b.t0 = p; } } }

  /* ---------- the Postman's ghost (pick 'help') ---------- */
  function postTick(dt, m) { const Pm = G.P, B = G.B; if (!Pm) return; Pm.t += dt; Pm.bob += dt; const R = geo().room;
    const go = (tx, ty, v) => { const dx = tx - Pm.x, dy = ty - Pm.y, d = Math.hypot(dx, dy); if (d < 1) return d; const s = Math.min(d, v * dt); Pm.x += dx / d * s; Pm.y += dy / d * s; return d; };
    if (Pm.st === 'home') { const s = m.x < B.x ? -1 : 1; go(clamp(m.x + s * 20, R.x0 + 8, R.x1 - 8), clamp(m.y - 14, R.y0 + 4, R.y1 - 6), 55);
      if (G.ph === 'fight') Pm.cd -= dt; if (Pm.cd <= 0 && B.st === 'walk' && G.root <= 0) { Pm.st = 'go'; Pm.t = 0; } return; }
    if (Pm.st === 'go') { const s = Pm.x < B.x ? -1 : 1, d = go(clamp(B.x + s * 26, R.x0 + 6, R.x1 - 6), clamp(B.y - 2, R.y0 + 4, R.y1 - 4), 120); if (G.ph !== 'fight' || B.st !== 'walk' && B.st !== 'chained') { Pm.st = 'home'; Pm.cd = 2; return; }
      if (d < 3 || Pm.t > 1.2) { Pm.st = 'throw'; Pm.t = 0; say('dg_clink'); } return; }
    if (Pm.st === 'throw') { Pm.L = Math.min(1, Pm.t / .25); if (Pm.t >= .25) { if (B.hid || B.st !== 'walk') { Pm.st = 'home'; Pm.cd = 2; Pm.L = 0; return; } Pm.st = 'hold'; Pm.t = 0; bSet(B, 'chained'); B.open = N.chainHold; B.aim = null; say('dg_clink'); G.shake = Math.max(G.shake, .12); } return; }
    if (Pm.st === 'hold') { if (B.st !== 'chained' || Pm.t >= N.chainHold) postSnap(); else if (Math.random() < dt * 3) say('dg_clink'); return; }
    if (Pm.st === 'snap' && Pm.t > .3) { Pm.st = 'home'; Pm.cd = N.chainEvery; } }
  function postSnap() { const Pm = G.P, B = G.B; if (!Pm) return; const [hx, hy] = postHand(), wx = B.x, wy = B.y - 16;
    for (let i = 0; i < 9; i++) { const k = i / 8; sp([i % 2 ? SPR.ring : SPR.edge], lerp(hx, wx, k), lerp(hy, wy, k) + 14, 14, {vx: rnd(-30, 30), vy: rnd(-10, 10), vz: rnd(10, 50), g: 260, l: .7, stop: 1, fade: 1}); }
    say('dg_snap'); Pm.st = 'snap'; Pm.t = 0; Pm.L = 0; if (B.st === 'chained') B.open = 0; }
  const postHand = () => { const Pm = G.P, B = G.B; return [Pm.x + (B.x > Pm.x ? 6 : -6), Pm.y - 8 - 14 + Math.round(Math.sin(Pm.bob * 2.2) * 1.5)]; };

  /* ---------- the stages ---------- */
  function bfxStart() { const F = window.bossFx; if (!F || !F.start) return; if (G.bfx && F.live) F.stop(true); const R = geo().room;
    if (G.F === 1) { F.start({theme: 'fire', owner: 'digger', intensity: .4, fires: [[57, 86, 0], [180, 86, 0], [57, 196, 0], [180, 196, 0]], arena: {x: R.x0, y: R.y0, w: R.x1 - R.x0, h: R.y1 - R.y0}});
      F.T = Object.assign({}, F.T, {embers: 0}); }   // (10 Dec, his ask: "remove the fire embers coming from below": this fight's own copy of the theme, no rising embers; the candles keep theirs)
    else { F.start({theme: 'sea', owner: 'digger', intensity: .5, fires: [], arena: {x: R.x0, y: R.y0, w: R.x1 - R.x0, h: R.y1 - R.y0}}); F.boltT = 1e9; }   // (under the ground: no lightning. 'sea' only for its plain cool screen colour: its rain and fog are never drawn here)
    G.bfx = true; G.lit = [1, 1, 1, 1]; }   // (the ossuary's own flames are in its picture, green: they only get a flicker of light here)
  function clearAll() { G.cracks.length = 0; G.clods.length = 0; G.mounds.length = 0; G.hands.length = 0; G.rows.length = 0; G.flames.length = 0; G.boom = null; G.sp.length = 0; G.swing = null; G.root = 0;
    if (G.say) { G.say = null; sayOff(); } G.inv = 0; G.red = 0; G.flash = 0; G.shake = 0; G.stop = 0; G.slow = 1; G.cam = null; G.lost = null; G.hideMe = false; G.carry = 0; G.burn = 0; G.stairT = 0; G.yk = null; }
  function place(m, x, y, dir) { m.x = x; m.y = y; m.dir = dir; m.path = []; m.todo = null; m.walk = false; m.act = null; m.nudge = null; m.ko = null; }
  function reset(o) { o = o || {}; const m = me(); clearAll(); G.F = 1; G.dark = 0; G.hole = null; G.shovel = null; G.hp = N.hearts;
    G.B = newB(D_START[0], D_START[1], 1); if (o.hp) G.B.hp = o.hp; G.P = G.pick === 'help' ? {x: 119, y: 104, st: 'home', t: 0, cd: N.chainFirst, L: 0, bob: 0, z: 0} : null;
    if (m) { if (o.skip) place(m, 119, 172, 'back'); else place(m, ME_START[0], ME_START[1], 'right'); }
    G.B.d = m ? d8(m.x - G.B.x, m.y - G.B.y) : 6; bfxStart();
    if (o.skip) { G.ph = 'fight'; G.lock = false; hallBars(false); G.B.gap = 1.1; music('blmon'); }
    else { G.ph = 'grow'; G.t = 0; G.sub = 0; G.lock = true; hallBars(true); music(null); G.B.alpha = 0; } }
  /* fight 2 from its start (a loss in it, or the lab) */
  function reset2(o) { o = o || {}; const m = me(); clearAll(); G.F = 2; G.dark = 0; G.hp = N.hearts; if (m.loc !== OSS) enterOss();
    G.B = newB(OS.boss2[0], OS.boss2[1], 2); if (o.hp) G.B.hp = o.hp; G.P = G.pick === 'help' ? {x: OS.me2[0] + 18, y: OS.me2[1] - 14, st: 'home', t: 0, cd: N.chainFirst, L: 0, bob: 0, z: 0} : null;
    place(m, OS.me2[0], OS.me2[1], 'back'); G.B.d = d8(m.x - G.B.x, m.y - G.B.y); bfxStart();
    G.ph = 'fight'; G.lock = false; hallBars(false); G.B.gap = 1; music('blmon2'); if (level(G.B) === 5) { candlesOut(true); G.dark = 1; } }
  function growTick(dt, m) { const B = G.B; G.t += dt; const T = G.t; m.dir = 'right';
    if (G.sub === 0) { G.sub = 1; say('dg_grow'); }
    if (G.sub === 1) { const k = ramp(T, 0, 1.5); G.shake = Math.max(G.shake, .05 + .35 * k); if (Math.random() < dt * (8 + 26 * k)) sp(SPR.gwisp, B.x + rnd(-9, 9), B.y - rnd(0, 20), 0, {vz: rnd(14, 26), vx: rnd(-6, 6), l: rnd(.6, 1), a: .85});
      if (Math.floor(T * (3 + 14 * k)) !== G.bt) { G.bt = Math.floor(T * (3 + 14 * k)); if (k > .2) say('bl_beat'); }
      if (T > 1.5) { G.sub = 2; G.flash = .5; G.fcol = '220,255,230'; G.shake = .8; G.stop = .1; say('dg_boom'); chips(B.x, B.y, 10, 90); puffs(B.x, B.y, 5);
        for (let i = 0; i < 5; i++) { const c = crackMake(B.x, B.y + 1, i / 5 * TAU + rnd(-.3, .3), 26, true); c.t = 0; c.armT = 0; c.open = .01; G.cracks.push(c); } } }
    if (G.sub === 2) { B.alpha = ramp(T, 1.55, 1.95); if (T > 2.5) { G.sub = 3; sayL([LINE[G.pick] || LINE.kill], fightGo); } } }
  function fightGo() { const B = G.B; G.ph = 'fight'; G.lock = false; hallBars(false); bSet(B, 'walk'); B.gap = 1; say('bl_shing'); music(G.F === 2 ? 'blmon2' : 'blmon'); G.shake = .15; }

  /* ---------- THE THROW: he lifts you and slams you through the floor ---------- */
  function throwStart() { const B = G.B, m = me(); G.ph = 'throw'; G.t = 0; G.sub = 0; G.lock = true; hallBars(true); B.open = 0; B.hid = false; B.vis = 1; calm(); if (G.P && G.P.st !== 'home') postSnap(); if (G.P) G.P.st = 'home';
    bSet(B, 'throw'); G.slow = .3; G.flash = .15; G.fcol = '200,255,220'; m.path = []; m.walk = false; m.act = null; G.swing = null; say('dg_voice'); }
  function throwTick(dt, m) { const B = G.B; G.t += dt; const T = G.t; B.t = T;
    if (T < .45) { B.pose = 'hurt'; return; }
    if (T < .9) { B.pose = Math.floor(B.wd / 7) % 2 ? 'walkB' : 'walkA'; const tx = m.x + (B.x > m.x ? 3 : -3), ty = m.y + 1, dx = tx - B.x, dy = ty - B.y, d = Math.hypot(dx, dy); faceTo(B, m.x, m.y, dt, true); if (d > 1.5) bMove(B, dx / d * 150, dy / d * 150, dt, true); return; }
    if (G.sub === 0) { G.sub = 1; B.pose = 'grab'; B.d = 0; const s = sideOf(B); G.shovel = {x: B.x + s * 12, y: B.y + 2}; say('dg_clang'); chips(G.shovel.x, G.shovel.y, 3, 30);
      m.ko = {t: .5, vx: 0, vy: 0}; m.x = B.x; m.y = B.y + .5; m.dir = 'front'; say('dg_lift'); }
    if (m.ko) m.ko.t = .5; m.x = B.x; m.y = B.y + .5;
    if (T < 1.95) { G.carry = 38 * ease(ramp(T, .9, 1.3)) + (T > 1.3 ? Math.round(Math.sin(T * 30)) : 0); G.shake = Math.max(G.shake, T > 1.3 ? .06 : 0); return; }
    if (T < 2.05) { B.pose = 'slam'; G.carry = 38 * (1 - (T - 1.95) / .1); return; }
    G.carry = 0;
    if (G.sub === 1) { G.sub = 2; say('dg_break'); say('dg_slam'); G.flash = .3; G.fcol = '255,255,255'; G.shake = 1; G.stop = .1; if (window.bossFx && bossFx.on) bossFx.hit('big', m.x, m.y, {fire: false});
      const R = []; for (let i = 0; i < 24; i++) R.push(rnd(.72, 1.15)); G.hole = {x: m.x, y: m.y, t: 0, R};
      for (let i = 0; i < 7; i++) { const c = crackMake(m.x, m.y, i / 7 * TAU + rnd(-.3, .3), rnd(26, 44), true); c.t = 0; c.armT = 0; c.open = .01; G.cracks.push(c); }
      for (let i = 0; i < 12; i++) { const a = rnd(0, TAU), r = rnd(8, 16); sp([SPR.slab[i % 3]], m.x + Math.cos(a) * r, m.y + Math.sin(a) * r * .6, 4, {vx: -Math.cos(a) * 30, vy: -Math.sin(a) * 18, vz: rnd(30, 70), g: 260, l: .6, fade: 1}); }
      puffs(m.x, m.y, 6); }
    if (G.hole) G.hole.t += dt;
    if (G.sub === 2 && T > 2.35) { G.sub = 3; G.hideMe = true; puffs(m.x, m.y, 3); for (let i = 0; i < 6; i++) sp(SPR.gwisp, m.x + rnd(-8, 8), m.y, 0, {vz: rnd(20, 34), l: .8, a: .9}); }
    if (T > 2.9) { G.ph = 'fall'; G.t = 0; G.sub = 0; say('dg_fall'); FALL.init(); } }

  /* ---------- THE STAIRS (10 Dec, his ask: "i can just hide in the stairs here and the grave digger cant catch me. if someone tries walking on
     the stairs make the grave digger grab them and throw them back to the middle of the room"). Below the crypt's floor line (the stair strip,
     where he cannot walk) for a moment: once he is between moves (never mid special) he dashes there, grabs you, lifts you and throws you in an
     arc to the middle of the room. A rule, not an attack: no heart lost; a thud, a small shake, a short blink of safety. 1.15 s in all. ---------- */
  const offFloor = m => G.F === 1 && m.loc === CRYPT && m.y > geo().room.y1 + 1;   // (the ossuary: its whole floor is in his reach, nowhere to hide)
  function stairsCheck(dt, m) { const B = G.B;
    if (G.ph !== 'fight' || G.lock || !offFloor(m)) { G.stairT = 0; return; } G.stairT = (G.stairT || 0) + dt;
    if (G.stairT > .35 && B && B.st === 'walk' && !B.hid && !m.ko && G.hp > 0 && G.root <= 0 && !G.say) yankStart(m); }
  function yankStart(m) { const B = G.B; G.ph = 'yank'; G.t = 0; G.sub = 0; G.lock = true; G.stairT = 0; calm(); if (G.P && G.P.st !== 'home') postSnap();
    m.path = []; m.todo = null; m.walk = false; m.act = null; m.nudge = null; G.swing = null;
    const s = B.x > m.x ? 1 : -1; G.yk = {x0: B.x, y0: B.y, tx: m.x + s * 3, ty: m.y + 1}; B.d = d8(m.x - B.x, m.y - B.y); B.open = 0; say('dg_whoosh'); say('dg_voice'); }
  function yankTick(dt, m) { const B = G.B, Y0 = G.yk, F = geo().floor; G.t += dt; const T = G.t;
    if (T < .3) { const u = ease(T / .3), px = B.x, py = B.y; B.x = lerp(Y0.x0, Y0.tx, u); B.y = lerp(Y0.y0, Y0.ty, u); B.wd += Math.hypot(B.x - px, B.y - py);   // the dash: too quick to dodge
      B.pose = Math.floor(B.wd / 5) % 2 ? 'walkB' : 'walkA'; if (Math.random() < dt * 30) sp(SPR.puff, B.x + rnd(-4, 4), B.y + 1, 0, {l: .35, vz: 6, a: .7}); return; }
    if (G.sub === 0) { G.sub = 1; B.x = Y0.tx; B.y = Y0.ty; B.pose = hasPose(B.form, 'grab') ? 'grab' : 'lamp'; B.d = 0;
      m.ko = {t: .5, vx: 0, vy: 0}; m.dir = 'front'; say('dg_lift'); G.shake = Math.max(G.shake, .12); }
    if (G.sub === 1) { m.x = B.x; m.y = B.y + .5; G.carry = 30 * ease(ramp(T, .3, .5)); if (m.ko) m.ko.t = .5;
      if (T < .55) return;
      G.sub = 2; B.pose = 'slam'; Y0.fx = m.x; Y0.fy = m.y; Y0.c0 = G.carry; Y0.bx = B.x; Y0.by = B.y; Y0.cx = (F.x0 + F.x1) / 2; Y0.cy = (F.y0 + F.y1) / 2; say('dg_throw'); say('dg_whoosh'); }
    if (G.sub === 2) { const u = Math.min(1, (T - .55) / .45); m.x = lerp(Y0.fx, Y0.cx, u); m.y = lerp(Y0.fy, Y0.cy, u); G.carry = lerp(Y0.c0, 0, u) + 34 * Math.sin(Math.PI * u); if (m.ko) m.ko.t = .5;
      const v = ease(ramp(T, .7, 1.0)), px = B.x, py = B.y; B.x = lerp(Y0.bx, clamp(Y0.bx, F.x0, F.x1), v); B.y = lerp(Y0.by, Math.min(Y0.by, F.y1), v); B.wd += Math.hypot(B.x - px, B.y - py);   // he steps back up off the stairs
      if (T > .75) B.pose = Math.hypot(B.x - px, B.y - py) > .01 ? (Math.floor(B.wd / 5) % 2 ? 'walkB' : 'walkA') : 'idle';
      if (u < 1) return;
      G.sub = 3; G.carry = 0; m.x = Y0.cx; m.y = Y0.cy; B.pose = 'idle'; say('dg_thud'); G.shake = Math.max(G.shake, .35); G.stop = .05; puffs(m.x, m.y, 5); chips(m.x, m.y, 4, 40); }
    if (G.sub === 3) { if (m.ko) m.ko.t = .5; if (T < 1.15) return;
      m.ko = null; m.nudge = null; B.pose = null; B.x = clamp(B.x, F.x0, F.x1); B.y = clamp(B.y, F.y0, F.y1); bSet(B, 'walk'); B.gap = Math.max(B.gap, .8); B.d = d8(m.x - B.x, m.y - B.y);
      G.inv = 1.0; G.ph = 'fight'; G.lock = false; G.sub = 0; G.yk = null; } }

  /* the fall: a shot of its own, you tumbling down the dark, stone with you, the green light coming up */
  const FALL = {rocks: [], streaks: [], init() { this.rocks = []; this.streaks = []; for (let i = 0; i < 12; i++) this.rocks.push({x: Math.random(), y: Math.random() * 1.4 - .2, v: rnd(.25, 1.1), k: i % 3});
      for (let i = 0; i < 26; i++) this.streaks.push({x: Math.random(), y: Math.random(), v: rnd(1.2, 2.6), l: 2 + (Math.random() * 6 | 0)}); }};
  const lying = m => (G.ph === 'throw' && G.sub >= 1) || (G.ph === 'yank' && G.sub >= 1) || (G.ph === 'land' && m.ko && m.ko.t < 1.2);   // (you, flat: carried, or out cold on landing)
  const ROTS = new WeakMap();
  function youTurns(m) { const set = SP[(typeof PEOPLE !== 'undefined' && PEOPLE[m.i] && PEOPLE[m.i].skin) || m.name], d = set && (set.front || set.back); if (!d) return null; const fr = d.frames[0][0]; let r = ROTS.get(fr); if (!r) { r = [fr]; for (let i = 0; i < 3; i++) r.push(rot90(r[i])); ROTS.set(fr, r); } return r; }
  function fallDraw(t, m) { const w = cam.lw, h = cam.lh, T = G.t, k = Math.min(1, T / 1.9);
    lx.fillStyle = '#05040a'; lx.fillRect(0, 0, w, h);
    const gh = Math.round(h * (.12 + .5 * k * k));   // the light from below: dithered bands that climb
    for (let y = h - gh; y < h; y++) { const f = (y - (h - gh)) / gh; for (let x = 0; x < w; x++) { const b = bay(x, y); if (f > b * 1.2) { lx.fillStyle = f > .8 && f - .8 > b * .3 ? '#2f8a50' : f > .45 ? '#164a2c' : '#0c2a1a'; lx.fillRect(x, y, 1, 1); } } }
    const off = Math.floor(T * 420);   // the shaft's walls rushing up
    for (const [x0, ww] of [[0, 14], [w - 14, 14]]) { lx.fillStyle = '#16141c'; lx.fillRect(x0, 0, ww, h); lx.fillStyle = '#26232e';
      for (let y = -((off) % 12); y < h; y += 12) { lx.fillRect(x0, y, ww, 1); lx.fillRect(x0 + ((Math.floor((y + off) / 12) & 1) ? 4 : 9), y, 1, 12); } }
    lx.fillStyle = '#4fd17a'; for (const s of FALL.streaks) { const y = Math.round(((s.y - T * s.v) % 1 + 1) % 1 * h), x = Math.round(16 + s.x * (w - 32)); lx.globalAlpha = .55; lx.fillRect(x, y, 1, s.l); } lx.globalAlpha = 1;
    for (const r of FALL.rocks) { const y = Math.round((((r.y - T * r.v * .9) % 1.4) + 1.4) % 1.4 * h - .2 * h), x = Math.round(18 + r.x * (w - 36)), f = SPR.rock[r.k]; lx.drawImage(f, x, y); }
    const R = youTurns(m); if (R) { const f = R[Math.floor(T / .11) % 4]; lx.drawImage(f, Math.round(w / 2 + Math.sin(T * 5) * 6 - f.width / 2), Math.round(h * .42 - f.height / 2)); }
    if (T > 1.75) { lx.fillStyle = `rgba(220,255,230,${Math.min(1, (T - 1.75) / .15).toFixed(2)})`; lx.fillRect(0, 0, w, h); } }
  function fallTick(dt, m) { G.t += dt; if (G.t > 1.9) landStart(); }
  /* into the ossuary */
  function enterOss() { const m = me(); m.seat = null; m.loc = OSS; m.path = []; m.todo = null; m.walk = false; WL.sel = null;
    try { wlMenu(); } catch (e) {} try { $('#townHud').classList.add('hall'); $('#hallLine').textContent = ''; paintCoins(); } catch (e) {} $('#phone').style.background = '#000';
    try { wlHead(OSH.name, OSH.hint); } catch (e) {} try { placeShow(OSS); } catch (e) {} try { netMove(); } catch (e) {} }
  function landStart() { const m = me(), B = G.B; enterOss(); clearAll(); G.F = 2; G.hole = null; G.shovel = null; G.hp = N.hearts; G.dark = 0;
    place(m, OS.land[0], OS.land[1], 'front'); m.ko = {t: .5, vx: 0, vy: 0};
    B.x = OS.drop[0]; B.y = OS.drop[1]; B.z = 160; B.hid = false; B.vis = 1; bSet(B, 'land'); B.pose = 'slam'; B.d = d8(m.x - B.x, m.y - B.y);
    if (G.P) { G.P.x = m.x + 20; G.P.y = m.y - 14; G.P.z = 120; G.P.st = 'home'; G.P.cd = N.chainFirst; }
    G.ph = 'land'; G.t = 0; G.sub = 0; G.lock = true; hallBars(true); G.flash = .35; G.fcol = '220,255,230'; G.shake = .6; say('dg_land'); bfxStart();
    for (let i = 0; i < 9; i++) { const a = rnd(0, TAU), r = rnd(6, 28); sp([SPR.rock[i % 3]], m.x + Math.cos(a) * r, m.y + Math.sin(a) * r * .6, rnd(40, 120), {vz: -rnd(20, 60), g: 300, l: 4, stop: 1, sort: true, land: p => { say('dg_thud'); puffs(p.x, p.y, 1); G.debris.push({x: p.x, y: p.y, f: p.f[0]}); p.l = p.t + .01; }}); }
    puffs(m.x, m.y, 6); G.fill = (B.hp || 4) / N.hp1; }
  function landTick(dt, m) { const B = G.B; G.t += dt; const T = G.t;
    if (m.ko && T < 2.0) m.ko.t = .5;   // out cold, then up
    if (B.z > 0) { if (T > .8) { B.z = Math.max(0, B.z - dt * (180 + (T - .8) * 600)); if (B.z === 0) { say('dg_land'); say('dg_slam'); G.shake = .7; chips(B.x, B.y, 10, 90); puffs(B.x, B.y, 6); if (window.bossFx && bossFx.on) bossFx.hit('big', B.x, B.y, {fire: false});
          for (let i = 0; i < 5; i++) { const c = crackMake(B.x, B.y, i / 5 * TAU + rnd(-.3, .3), 22, true); c.t = 0; c.armT = 0; c.open = .01; G.cracks.push(c); } } } return; }
    if (G.P && G.P.z > 8) G.P.z = Math.max(8, G.P.z - dt * 55);
    if (T < 1.6) { B.pose = 'slam'; return; }
    if (T < 3.0) { B.pose = 'drink'; B.d = d8(m.x - B.x, m.y - B.y); G.fill = lerp(4 / N.hp1, 1, ramp(T, 1.7, 2.9)); if (Math.floor(T / .3) !== G.bt) { G.bt = Math.floor(T / .3); say('dg_glug'); } return; }
    if (G.sub === 0) { G.sub = 1; const s = -sideOf(B); sp([SPR.bottle], B.x + s * 6, B.y, 30, {vx: s * 50, vy: 14, vz: 40, g: 300, l: 1.2, stop: 1, sort: true, land: p => { say('dg_shatter'); p.l = p.t + .01;
        for (let i = 0; i < 6; i++) sp([SPR.shard[i % 3]], p.x, p.y, 2, {vx: rnd(-40, 40), vy: rnd(-14, 14), vz: rnd(30, 60), g: 300, l: .6, stop: 1, fade: 1}); sp(SPR.splash, p.x, p.y + 1, 0, {l: .3}); }});
      say('dg_burn'); B.pose = 'hurt'; }
    if (T < 4.3) { G.burn = ramp(T, 3.0, 3.9); G.shake = Math.max(G.shake, .12); B.pose = 'hurt'; return; }
    if (G.sub === 1) { G.sub = 2; B.form = 2; B.F = 2; B.hp = N.hp2; G.burn = 0; G.flash = .5; G.fcol = '200,255,220'; G.shake = .6; say('dg_boom'); say('dg_laugh');
      for (let i = 0; i < 12; i++) sp(SPR.gwisp, B.x + rnd(-10, 10), B.y - rnd(0, 30), 0, {vz: rnd(18, 34), vx: rnd(-10, 10), l: rnd(.7, 1.1), a: .9}); B.pose = 'lamp'; }
    if (G.sub === 2 && T > 5.0) { G.sub = 3; B.pose = null; bSet(B, 'walk'); B.d = d8(m.x - B.x, m.y - B.y); sayL(POTION, fightGo); } }

  /* the last stage of fight 2: he snuffs the candles */
  function candles() { G.ph = 'candles'; G.t = 0; G.sub = 0; bSet(G.B, 'lamp'); say('dg_flame'); }
  function candlesOut(now, i) { if (G.F === 2) { if (i == null) G.lit = [0, 0, 0, 0]; else G.lit[i] = 0; return; } const F = window.bossFx, C = geo().cand; if (!F || !F.fires) return; for (const f of F.fires) { if (i != null && Math.hypot(f.x - C[i][0], f.y - C[i][1]) > 3) continue; if (i == null && G.F === 2 && OS.braz.some(b => Math.hypot(f.x - b[0], f.y - b[1]) < 3)) continue; if (now) f.life = f.t + .01; else f.life = Math.min(f.life, f.t + .25); } }
  function candlesTick(dt) { G.t += dt; const T = G.t, C = geo().cand;
    for (let i = 0; i < 4; i++) if (G.sub === i && T > .5 + i * .35) { G.sub++; candlesOut(false, i); say('dg_blow'); for (let k = 0; k < 4; k++) sp(SPR.smoke, C[i][0] + rnd(-3, 3), C[i][1] - rnd(0, 4), 0, {vz: rnd(10, 18), vx: rnd(-4, 4), l: rnd(.9, 1.3), a: .8}); }
    G.dark = ramp(T, .6, 2.1);
    if (T > 2.4) { G.ph = 'fight'; G.lock = false; bSet(G.B, 'walk'); G.B.gap = .7; G.dark = 1; } }
  function win() { const B = G.B, m = me(); G.ph = 'win'; G.t = 0; G.sub = 0; G.lock = true; hallBars(true); music(null); G.slow = .2; G.flash = .3; G.fcol = '220,255,230'; G.shake = .5; G.stop = .12;
    bSet(B, 'down'); B.open = 0; B.flame = 1; B.hid = false; B.vis = 1; calm(); if (G.P && G.P.st !== 'home') postSnap();
    { const dx = m.x - B.x, dy = m.y - B.y, L = Math.hypot(dx, dy) || 1; if (L < 30) m.nudge = {t: 0, vx: dx / L * 150, vy: dy / L * 150}; } m.path = []; m.walk = false; say('dg_hit'); say('crab_break');
    if (window.bossFx && bossFx.barHide) bossFx.barHide(); }
  function winTick(dt) { const B = G.B; G.t += dt; const T = G.t;
    B.flame = T < .7 ? 1 : T < 1.8 ? (Math.random() < .5 ? .3 : 1) * (1 - ramp(T, .7, 1.8)) : 0;
    if (G.sub === 0 && T > 1.0) { G.sub = 1; try { if (window.bossFx && bossFx.sting) bossFx.sting('win'); } catch (e) {} }
    if (G.sub === 1 && T > 1.8) { G.sub = 2; say('dg_out'); for (let k = 0; k < 5; k++) sp(SPR.smoke, B.x + rnd(-6, 6), B.y - rnd(14, 24), 0, {vz: rnd(10, 16), vx: rnd(-4, 4), l: rnd(1, 1.5), a: .8}); if (window.bossFx && bossFx.on) bossFx.stop(); }
    if (G.sub === 2 && T > 3.6) { G.sub = 3; G.ph = 'over'; G.lock = false; hallBars(false); const cb = G.done; G.done = null; if (cb) try { cb(true); } catch (e) { console.error('digBoss done', e); } } }

  /* ---------- a room picture's LIT part (10 Dec): its pixels minus the black void joined to its border (flood filled), as rects for a clip;
     if the picture runs off its bottom (the crypt's stairs, the ossuary's floor) its last FADE rows are left out and a dithered fade to black made for them ---------- */
  const LIT = new WeakMap(), FADE = 14;
  function litOf(img) { const got = LIT.get(img); if (got) return got; const w = img.width, h = img.height; if (!w || !h) return null;
    const c = mk(w, h), g = c.getContext('2d'); g.drawImage(img, 0, 0); let d; try { d = g.getImageData(0, 0, w, h).data; } catch (e) { return null; }
    const blk = i => d[i * 4 + 3] < 8 || Math.max(d[i * 4], d[i * 4 + 1], d[i * 4 + 2]) <= 2, vd = new Uint8Array(w * h), q = [];
    const seed = i => { if (!vd[i] && blk(i)) { vd[i] = 1; q.push(i); } };
    for (let x = 0; x < w; x++) { seed(x); seed((h - 1) * w + x); } for (let y = 0; y < h; y++) { seed(y * w); seed(y * w + w - 1); }
    while (q.length) { const i = q.pop(), x = i % w; if (x > 0) seed(i - 1); if (x < w - 1) seed(i + 1); if (i >= w) seed(i - w); if (i < w * (h - 1)) seed(i + w); }
    const runs = y => { const r = []; let x0 = -1; for (let x = 0; x <= w; x++) { const on = x < w && !vd[y * w + x]; if (on && x0 < 0) x0 = x; else if (!on && x0 >= 0) { r.push([x0, x]); x0 = -1; } } return r; };
    const litH = runs(h - 1).length ? h - FADE : h, rects = []; let prev = '', open = [];
    for (let y = 0; y < litH; y++) { const r = runs(y), k = JSON.stringify(r); if (k === prev) { for (const o of open) o[3]++; continue; } prev = k; open = r.map(([a, b]) => [a, y, b - a, 1]); rects.push(...open); }
    let fade = null; if (litH < h) { fade = mk(w, h - litH); const fg = fade.getContext('2d'); fg.fillStyle = '#000';
      for (let y = litH; y < h; y++) { const k = (y - litH + 1) / (h - litH); for (const [a, b] of runs(y)) for (let x = a; x < b; x++) if (k >= 1 || k > bay(x, y)) fg.fillRect(x, y - litH, 1, 1); } }
    const L = {rects, litH, fade}; LIT.set(img, L); return L; }
  function litClip(L, ox, oy, inv) { lx.beginPath(); if (inv) lx.rect(0, 0, cam.lw, cam.lh); for (const r of L.rects) lx.rect(ox + r[0], oy + r[1], r[2], r[3]); lx.clip(inv ? 'evenodd' : 'nonzero'); }

  /* ================= THE FRAME (both rooms) ================= */
  const shotS = () => { const sw = typeof VW === 'function' ? VW() : W, w = 196, h = 214; return LAND ? Math.max(1, Math.min(Math.round(sw / w), Math.floor(H / h))) : Math.max(1, Math.floor(Math.min(sw / w, H / h))); };
  function frame(m, people, dt, t, HH, img) {
    if (!G.B || m.loc !== loc() && G.ph !== 'fall') { view(img, m.x, m.y, 190, {hi: true, topCss: 96, void: '#000', novig: true}); return drawScene(people, null, img, []); }
    let sdt = dt * G.slow; if (G.stop > 0) { G.stop -= dt; sdt = 0; } G.slow = Math.min(1, G.slow + dt * (G.ph === 'win' ? .5 : 1.6));
    if (G.inv > 0) G.inv -= dt; if (G.red > 0) G.red -= dt; if (G.flash > 0) G.flash -= dt; G.shake = Math.max(0, G.shake - dt);
    if (G.lock || G.root > 0) { m.path = []; m.todo = null; m.walk = false; }
    const ph = G.ph;
    if (m.ko && ((ph === 'land' && G.t < 2.0) || (ph === 'throw' && G.sub >= 1) || (ph === 'yank' && G.sub >= 1))) m.ko.t = .5;   // (held flat, even while the game is frozen a moment)
    if (ph === 'lost') lostTick(dt);
    else if (sdt > 0) {
      if (ph === 'grow') growTick(sdt, m);
      else if (ph === 'fight' || ph === 'taunt') { swing(); bTick(sdt, m); body(m); clodsTick(sdt, m); handsTick(sdt, m); rowsTick(sdt, m); flamesTick(sdt, m); boomTick(sdt, m); postTick(sdt, m); if (G.root > 0) { G.root -= sdt; if (G.root <= 0) unroot(); } stairsCheck(sdt, m); }
      else if (ph === 'candles') { candlesTick(sdt); postTick(sdt, m); handsTick(sdt, m); }
      else if (ph === 'throw') throwTick(sdt, m);
      else if (ph === 'yank') yankTick(sdt, m);
      else if (ph === 'fall') fallTick(sdt, m);
      else if (ph === 'land') landTick(sdt, m);
      else if (ph === 'win') { winTick(sdt); handsTick(sdt, m); G.dark = Math.max(0, G.dark - sdt * .4); }
      cracksTick(sdt, m); moundsTick(sdt, m); spTick(sdt);
    }
    if (G.ph === 'fall' && ph === 'fall') { view(img, m.x, m.y, 196, {hi: true, s: shotS(), bars: true, void: '#000', novig: true}); if (in3()) W3D.whole(); fallDraw(t, m); const b = $('#dgBtn'); if (b) rndShow(b, false); return new Map(); }
    const S = shotS(), B = G.B, c0 = geo().cam, dy0 = LAND ? -6 : 8, fx = lerp(c0[0], (m.x + B.x) / 2, .35), fy = lerp(c0[1], (m.y + B.y) / 2 - 10, .35) + dy0;
    if (!G.cam || G.camS !== S || G.camL !== loc()) { G.cam = [fx, fy]; G.camS = S; G.camL = loc(); } const ck = Math.min(1, dt * 4); G.cam[0] += (fx - G.cam[0]) * ck; G.cam[1] += (fy - G.cam[1]) * ck;
    const sh = G.shake > 0 ? G.shake * 6 : 0;
    view(img, G.cam[0] + Math.round(Math.sin(t * .09) * sh), G.cam[1] + Math.round(Math.cos(t * .12) * sh * .7), 196, {hi: true, s: S, bars: true, void: '#000', novig: true});
    if (on3()) ground3(t); else if (in3()) W3Q.floor(() => ground(t)); else ground(t);
    for (const p of people) if (p.e === m) { if (G.hideMe || lying(m)) p.alpha = 0; else if (G.inv > 0 && ph === 'fight' && G.hp > 0 && !(window.ANIM && ANIM.busy(m, 'hurt')) && Math.floor(t / 70) % 2) p.alpha = .45; if (G.carry > 0) p.lift = G.carry; }
    bfxTick();
    const hits = drawScene(people, null, img, objs(m, t));
    wlFx(dt, m.loc); drawPuffs(dt);
    if (on3()) sp3(t); else for (const p of G.sp) if (!p.sort) { W3at(p.x, p.y); spDraw(p); }
    if (in3()) { W3D.whole(); lightsDraw(t, m); if (window.bossFx && bossFx.live) bossFx.draw('screen'); } else {
    /* (his note, 10 Dec) every tint, fog and light stays on the room's own picture: the black round it stays black. The clip is the picture's
       LIT pixels (its own black void left out), so no tinted band ends in a straight line against the black (his ask, 10 Dec: "remove this hard
       edge at the bottom of the map"); its last rows fade to black instead (litFade). Flashes and screen effects go full screen below. */
    const LT = img ? litOf(img) : null, ox = Math.round(X(0)), oy = Math.round(Y(0));
    lx.save(); if (LT) litClip(LT, ox, oy, false); else { lx.beginPath(); lx.rect(0, 0, cam.lw, cam.lh); lx.clip(); }
    const oss = loc() === OSS;
    lx.fillStyle = oss ? 'rgba(8,20,16,.22)' : 'rgba(10,8,24,.22)'; lx.fillRect(0, 0, cam.lw, cam.lh);
    if (oss) fogDraw(t);
    lightsDraw(t, m);
    if (window.bossFx && bossFx.live && !oss) { bossFx.draw('world'); if (bossFx.light && G.dark < 1) bossFx.light(); }   // (the ossuary has no bossFx fog: its own green haze)
    lx.restore();
    if (LT && LT.fade) lx.drawImage(LT.fade, ox, oy + LT.litH);   // the stairs (the picture's bottom) fade into the black, dithered on the grid
    /* (10 Dec, his ask: "make all flashes or effects be full screen and not just in the map area") the screen layer twice: on the lit room with
       the theme's own colour, then on everything else (the black) with a multiply colour, which leaves black black: red edges, veins, flashes everywhere */
    if (window.bossFx && bossFx.live) { if (!LT) bossFx.draw('screen');
      else { lx.save(); litClip(LT, ox, oy, false); bossFx.draw('screen'); lx.restore(); lx.save(); litClip(LT, ox, oy, true);
        const th = bossFx.theme; bossFx.theme = 'sea'; bossFx.tl = performance.now();   // (same frame: its tick has run, so the swap only touches this draw)
        try { bossFx.draw('screen'); } finally { bossFx.theme = th; } lx.restore(); } } }
    if (G.flash > 0) { lx.fillStyle = `rgba(${G.fcol},${Math.min(.9, G.flash * 3).toFixed(2)})`; lx.fillRect(0, 0, cam.lw, cam.lh); }
    if (G.red > 0) { lx.fillStyle = `rgba(255,40,60,${(G.red * .8).toFixed(2)})`; lx.fillRect(0, 0, cam.lw, cam.lh); }   // (10 Dec, his call) the red of a hit fills the WHOLE screen, not just the room
    hud(t);
    const b = $('#dgBtn'); if (b) rndShow(b, ph === 'fight' && !G.lock && G.hp > 0 && !WL.fading);
    return hits; }

  /* ================= THE LOOSE THINGS IN THREE DIMENSIONS (24 Dec 2026, p3d.js) =================
     Chris: "Even the small props, even the small effects." The same places, sizes and moments as the drawings below; those are still there for a phone without the 3D world.
     Models: island/prgrave.js. New kinds of effect: rend, fan, churn, gloom, teeth, sweep (island/fx3.js) */
  const on3 = () => !!(window.P3 && P3.on()), GRN = [[47, 138, 80], [79, 209, 122], [234, 255, 239]], RCK = [[7, 6, 12], [79, 209, 122], [200, 255, 216]], STN = [[22, 20, 28], [74, 70, 82], [106, 102, 114]], EAR = [[42, 28, 20], [84, 57, 31], [138, 100, 64]];
  /* the bone room's candles are green and strong: earth and bone keep their own colour there */
  const tE = () => G.F === 2 ? [112, 88, 68, .62] : null, tB = () => G.F === 2 ? [184, 176, 150, .55] : null, tS = () => G.F === 2 ? [82, 80, 88, .66] : null;
  const pk = (a, b) => (Math.round(a) + 256) * 512 + Math.round(b) + 256;
  /* a crack: six corners of the line it runs, told once */
  function rend(c) { if (c.r3) return c.r3; const p = c.pts, n = p.length - 1; if (n < 3) return null; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const q of p) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    const x = (x0 + x1) >> 1, y = (y0 + y1) >> 1, w = [0, 1, 2, 3, 4, 5].map(i => { const q = p[Math.round(i / 5 * n)]; return pk(q[0] - x, q[1] - y); }); return c.r3 = {x, y, r: Math.hypot(x1 - x0, y1 - y0) / 2 / 1.35 + 3, d: w.slice(0, 3), e: w.slice(3), s: (p[0][0] * 7 + p[n][1] * 3) % 97 / 97}; }
  /* the lamps come first: what lies on the floor is drawn over the light, not under it */
  function lights3(t) { const B = G.B, fl = .85 + .15 * Math.sin(t / 90) * Math.sin(t / 37), f = flameOf(B), fk = B.flame == null ? 1 : B.flame, lamp = (B.st === 'hands' || B.st === 'lamp' || B.st === 'volley') && !B.hid;
    if (G.hole) P3.light(G.hole.x, G.hole.y, 6, 34, 4, .5); if (G.burn > 0) P3.light(B.x, B.y + 6, 16, 60, 4, G.burn * fl); if (B.st === 'sink' && B.sub === 2) P3.light(B.x, B.y, 6, 28, 4, .6);
    if (!B.hid) P3.light(B.x + sideOf(B) * 5, B.y + 4, 18 + (B.z || 0), 34, 4, (B.form === 2 ? .5 : .35) * fl * fk); if (lamp && fk > 0) P3.light(f[0], B.y + 2, B.y - f[1], 42, 4, .6 * fl);
    for (const q of G.flames) if (q.t >= 0) P3.light(q.x, q.y, q.z + 4, 26, 4, .7 * fl); if (G.boom && G.boom.p) P3.light(G.boom.p[0], G.boom.p[1] + 12, 12, 26, 4, .7);
    for (const c of G.cracks) if (c.open >= 0 && !c.deco && c.t - c.open < .5) { const p = c.pts[c.pts.length >> 1]; if (p) P3.light(p[0], p[1], 5, 34, 4, .8 * (1 - (c.t - c.open) / .5)); } if (G.P) P3.light(G.P.x, G.P.y, 14 + (G.P.z || 8), 30, 1, .3); }
  function ground3(t) { const B = G.B, L = level(B), bl = Math.floor(t / 70) % 2; lights3(t);
    G.debris.forEach((d, i) => P3.prop('rock' + i % 3, d.x, d.y, d.f.height * .4, {s: d.f.width / 15, a: d.x * 1.7, tint: tS(), key: 'd' + i, ns: d.f.width < 5}));
    for (const c of G.cracks) { const q = rend(c), n = c.t < 0 ? Math.min(c.pts.length, 7) : Math.min(c.pts.length, c.t * N.crackV); if (!q || n < 1) continue; const open = c.open >= 0, ot = open ? c.t - c.open : 0, fade = open && ot > 2.5 ? 1 - (ot - 2.5) : 1; if (fade <= 0) continue;
      const hot = !open && c.armT >= 0 && c.t > c.armT + N.split[L] - .2, fl = Math.floor(t / 60) % 2, w = open ? (ot < .5 ? Math.min(1.9, .7 + ot * 6) : ot < 1.2 ? 1.9 - (ot - .5) * .9 : Math.max(.8, 1.3 - (ot - 1.2) * .4)) : c.t < 0 ? .9 : .8;
      P3.mark('rend', q.x, q.y, q.r, {d: q.d, e: q.e, s: q.s, reach: 5, k: n / c.pts.length, n: w, a: fade, c: hot && fl ? [RCK[0], [157, 255, 176], [255, 255, 255]] : RCK, g: c.t < 0 ? (fl ? 1.2 : .4) : hot ? 1.4 : open ? Math.max(0, .8 - ot * .6) : .8}); }
    if (G.hole) { const h = G.hole, k = ease(Math.min(1, h.t / .3)); P3.mark('hole', h.x, h.y, 15, {k, s: .37, d: [30], c: STN, g: .9}); // what he put you through: flagstones on end round a pit, green light far below
      for (let i = 0; i < 7; i++) { const a = i * .898 + .3, r = 17 + i % 3 * 2.4, u = 1 - k; P3.prop('gvflag' + i % 3, h.x + Math.cos(a) * r, h.y + Math.sin(a) * r, 3 + u * 14 + i % 2, {a: Math.PI / 2 - a, pit: -.5 - i % 3 * .22, rol: (i % 4 - 1.5) * .16, s: .8, key: 'h' + i}); } }
    for (const h of G.hands) if (h.t < 0) { const k = clamp(1 + h.t / N.bubble[L], 0, 1); P3.mark('churn', h.x, h.y, 5 + 4 * k, {k, g: 1, e: [1.3], d: [0], s: h.ph % 1, c: EAR}); }
      else P3.prop('gvtorn', h.x, h.y, -.6, {s: .8, a: h.ph, tint: tE(), fade: clamp((h.t - .85) / .15, 0, 1), ns: 1});
    for (const r of G.rows) { if (r.t < 0 || r.t >= r.warn) continue; const S = r.spots, a = S[0], z = S[S.length - 1], st = r.vert ? 5 : 6, m = (a + z) / 2, g = S.findIndex((v, i) => i && v - S[i - 1] > st + 3), k = r.t / r.warn;
      P3.mark('teeth', r.vert ? r.c : m, r.vert ? m : r.c, (z - a) / 2, {n: r.vert ? Math.PI / 2 : 0, k, c: 'bone', d: [st, g > 0 ? S[g - 1] - m + st / 2 : 1e3, g > 0 ? S[g] - m - st / 2 : 1e3]}); }
    if (B && B.st === 'sink' && (B.sub === 1 || B.sub === 2)) { const w = B.sub === 2; P3.mark('churn', B.x, B.y, w ? N.burstR + 1 : 10, {k: w ? 1 : .35, g: w ? 1.6 : .8, e: [1.3], d: [w ? 1 : 0], s: .4, c: EAR});}
    for (const c of G.clods) { const k = Math.min(1, c.t / c.T); P3.mark('gloom', c.x, c.y, N.clodR + 1, {k: k > .8 && bl ? k * .75 : k, e: [1.4], d: [0]}); }
    if (B && G.ph === 'fight' && B.st === 'sweep' && B.sub === 0) { const k = Math.min(1, B.t / N.back[L]), hot = k > .7 && bl; P3.mark('fan', B.x, B.y, N.sweepR[L] + 1, {n: B.swA, d: [N.sweepA], e: [.7], k: Math.min(1, k * 1.5), a: .55 + .45 * k, c: hot ? [[120, 20, 30], [255, 120, 100], [255, 255, 255]] : 'warn'}); }
    if (G.shovel && G.F === 1) P3.prop('gvspade', G.shovel.x, G.shovel.y, 1.6, {pit: Math.PI / 2, a: 1.2});
    if (G.F === 2) { const f = OS.floor; P3.vol('mist', 138, f[3] - 34, 5, 20, {c: [[96, 140, 110], [137, 180, 152], [170, 226, 190]], d: [94, 7, 22, 5], a: .5, k: .7, g: .75, s: .2}); P3.vol('mist', 138, f[1] + 58, 5, 20, {c: [[96, 140, 110], [137, 180, 152], [170, 226, 190]], d: [94, 6, 18, -4], a: .4, k: .7, g: .75, s: .7}); } }
  /* the bits: most fly by themselves from the moment they are there, the bigger ones are things */
  const C1 = {chip: [[196, 200, 188], [154, 160, 150], [92, 97, 92], [138, 100, 64]], earth: [[107, 74, 46], [138, 100, 64], [62, 42, 26]]};
  function sp3(t) { const F = SPR; for (const p of G.sp) { const f = p.f, f0 = f[0];
      if (f0 === F.slab[0] || f0 === F.slab[1] || f0 === F.slab[2]) { P3.prop('gvflag' + F.slab.indexOf(f0), p.x, p.y, p.z + 2, {a: p.x + p.t * 5, pit: p.t * 9 * (p.vz || p.z > 1 ? 1 : 0), s: .75, fade: p.t > p.l * .75 ? (p.t / p.l - .75) * 4 : 0}); continue; }
      if (F.rock.includes(f0)) { const i = F.rock.indexOf(f0); P3.prop('rock' + i, p.x, p.y, p.z + 3, {a: p.x, pit: p.t * 5, tint: tS(), s: [.35, .5, .75][i]}); continue; }
      if (f0 === F.bottle) { P3.prop('bottle', p.x, p.y, p.z, {s: .6, a: p.t * 4, pit: p.t * 9}); continue; }
      if (f0 === F.clod[0]) { P3.prop('gvclod', p.x, p.y, p.z + 2, {s: .55, a: p.x, pit: p.t * 8, fade: p.t > p.l * .7 ? (p.t / p.l - .7) * 3.3 : 0}); continue; }
      if (f0 === F.ring || f0 === F.edge) { P3.prop('gvchain', p.x, p.y, p.z + 2, {s: .7, a: p.x * 3 + p.t * 6, pit: p.t * 7, ns: 1, fade: p.t > p.l * .7 ? (p.t / p.l - .7) * 3.3 : 0}); continue; }
      if (p.b3) continue; p.b3 = 1; const l = p.l, v = {vx: p.vx, vy: p.vz, vz: p.vy, l};
      if (f === F.gwisp) { P3.part(p.x, p.y, p.z + 2, {...v, s: 2, c: [111, 216, 160], em: 1, soft: 1, f: l * .5}); P3.part(p.x + rnd(-1.5, 1.5), p.y, p.z, {...v, vy: p.vz * 1.35, s: 1, c: [200, 255, 220], em: 1, f: l * .5}); }
      else if (f === F.smoke) for (let i = 0; i < 2; i++) P3.part(p.x + rnd(-1, 1), p.y, p.z + i * 2, {...v, s: 2, grow: 3, soft: 1, c: [138, 138, 150], f: l * .5});
      else if (f === F.puff) for (let i = 0; i < 2; i++) P3.part(p.x + rnd(-2, 2), p.y + rnd(-2, 2), p.z + 1, {...v, vx: p.vx + rnd(-6, 6), vz: p.vy + rnd(-6, 6), s: 2, grow: 4, soft: 1, c: i ? [176, 170, 156] : [138, 132, 120], f: l * .6});
      else if (f === F.bub) P3.part(p.x, p.y, 1, {...v, vy: 14, s: 1, grow: 2, c: [79, 209, 122], em: 1, f: .1});
      else if (f === F.spark) { P3.burst(p.x, p.y, p.z, 14, {v: 90, up: 60, c: [[255, 255, 255], [255, 233, 160]], em: 1, l: .35, g: 160}); }
      else if (f === F.splash) { P3.burst(p.x, p.y, 2, 12, {v: 55, up: 90, c: C1.earth, l: .5, g: 320}); for (let i = 0; i < 4; i++) P3.part(p.x, p.y, 2, {vx: rnd(-26, 26), vz: rnd(-20, 20), vy: 8, s: 2, grow: 4, soft: 1, l: .4, c: [130, 104, 78]}); }
      else if (F.shard.includes(f0)) P3.part(p.x, p.y, p.z, {...v, g: p.g, b: 1, s: Math.random() < .4 ? 2 : 1, c: [200, 255, 240], em: 1});
      else P3.part(p.x, p.y, p.z, {...v, g: p.g, b: 1, s: Math.random() < .4 ? 2 : 1, c: C1.chip[Math.random() * 4 | 0]}); } }
  /* what stands, flies and climbs out of the floor */
  function things3(t) { const B = G.B;
    G.mounds.forEach((q, i) => { const left = q.l - q.t; P3.prop('gvmound', q.x, q.y, -8 * (1 - ease(Math.min(1, q.t / .3))), {a: q.x * 2.3 + q.y, hide: 1, s: .82, tint: tE(), fade: left < .5 ? 1 - left / .5 : 0, key: Math.round(q.x * 9 + q.y)}); });
    for (const h of G.hands) if (h.t >= 0) { const up = ease(Math.min(1, h.t / .17)) * (1 - clamp((h.t - .85) / .15, 0, 1)), grip = h.t > .45 || h.caught; for (const s of [-1, 1]) P3.prop((grip ? 'gvgrip' : 'gvhand') + (s < 0 ? 'L' : 'R'), h.x + s * (h.caught ? 5 : 6), h.y + 1, -17 * (1 - up), {a: -s * (grip ? .6 : .35) + Math.sin(t / 90 + h.ph + s) * .12, rol: s * -.08, s: .88, tint: tB(), hide: h.caught ? 1 : 0, key: Math.round(h.ph * 1e3) + 's' + s}); }
    for (const r of G.rows) { const up = r.t - r.warn; if (up < 0 || up >= .7) continue; const st = r.vert ? 5 : 6, k = up < .5 ? Math.min(1, .35 + up * 8) : 1 - (up - .5) / .2, S = r.spots; let i = 0;
      while (i < S.length) { let n = 1; while (n < 4 && i + n < S.length && S[i + n] - S[i + n - 1] < st + 3) n++; const m = (S[i] + S[i + n - 1]) / 2; P3.prop('gvspk' + st + n, r.vert ? r.c : m, r.vert ? m : r.c, -15 * (1 - k), {a: r.vert ? Math.PI / 2 : 0, tint: tB(), key: r.c + '|' + S[i] + r.vert}); i += n; } }
    for (const f of G.flames) if (f.t >= 0) { P3.vol('orb', f.x, f.y, f.z + 4, 4.2, {c: GRN, g: 1, s: f.vx % 1}); P3.vol('fire', f.x, f.y, f.z + 3, 3.6, {c: GRN, g: 1, d: [14, .4, 1.6], s: f.vy % 1});}
    if (G.boom && G.boom.p) { const p = G.boom.p; P3.prop('gvspadeG', p[0], p[1] + 12, 13, {pit: Math.PI / 2, a: t * .0285, hide: 1});}
    G.clods.forEach(c => { const k = Math.min(1, c.t / c.T), x = lerp(c.x0, c.x, k), y = lerp(c.y0, c.y, k), z = Math.sin(k * Math.PI) * 38 + (1 - k) * 18; P3.prop('gvclod', x, y, z + 3, {a: c.x, pit: c.t * 9, tint: tE(), key: Math.round(c.x * 9 + c.y)}); });
    const Pm = G.P; if (Pm && (Pm.st === 'throw' || Pm.st === 'hold')) { const h0 = postHand(), a = [h0[0], Pm.y, Pm.y - h0[1]], b = [B.x, B.y, 16], L = Pm.st === 'throw' ? Pm.L : 1, d = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), n = Math.max(1, Math.round(d / 8)), at = k => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k) - Math.sin(k * Math.PI) * (Pm.st === 'hold' ? 3 + Math.sin(t / 120) : 1)];   // his chain, link by link
      for (let i = 0; i < n * L; i++) { const p = at(i / n), q = at((i + 1) / n), dx = q[0] - p[0], dy = q[1] - p[1], dh = q[2] - p[2]; P3.prop('gvchain', p[0], p[1], p[2], {a: P3.yaw(dx, dy), pit: -Math.atan2(dh, Math.hypot(dx, dy)), s: Math.hypot(dx, dy, dh) / 8, ns: 1, key: 'c' + i}); } }
    if (B && !B.hid && B.st === 'sweep' && (B.sub === 1 || (B.sub === 2 && B.t < .18))) { const k = B.sub === 1 ? Math.min(1, B.t / .1) * .62 : .62 + .38 * Math.min(1, B.t / .18); P3.vol('sweep', B.x, B.y, 8, N.sweepR[level(B)] + 1, {k, g: B.form === 2 ? .9 : .5, d: [.7, 0, 0, .42], e: [B.swA - N.sweepA, 2 * N.sweepA], s: .3, a: 1 - Math.max(0, k - .75) * 2.4, c: B.form === 2 ? GRN : [[74, 48, 30], [154, 164, 178], [232, 238, 244]]}); }
    if (B && G.burn > 0) { const k = G.burn; P3.vol('fire', B.x, B.y - 2, 0, 11 + 3 * k, {c: GRN, g: 1, d: [18 + 40 * k, .45, 1.5], s: .2}); for (const s of [-1, 1]) P3.vol('fire', B.x + s * 11, B.y + 4, 0, 5, {c: GRN, g: 1, d: [8 + 20 * k, .4, 1.8], s: .5 + s * .2});} }

  /* ---------- on the floor, under everyone ---------- */
  function ground(t) { const B = G.B, L = level(B);
    for (const d of G.debris) lx.drawImage(d.f, Math.round(X(d.x)) - (d.f.width >> 1), Math.round(Y(d.y)) - d.f.height + 1);
    if (G.hole) holeDraw(t);
    for (const c of G.cracks) { const n = c.t < 0 ? Math.min(c.pts.length, 7) : Math.min(c.pts.length, Math.floor(c.t * N.crackV)); if (!n) continue;
      const open = c.open >= 0, ot = open ? c.t - c.open : 0, fade = open && ot > 2.5 ? 1 - (ot - 2.5) : 1; if (fade <= 0) continue; lx.globalAlpha = fade;
      const hot = !open && c.armT >= 0 && c.t > c.armT + N.split[L] - .2, blink = Math.floor(t / 60) % 2;
      const glowC = c.t < 0 ? (blink ? '#4fd17a' : '#2a6a44') : hot ? (blink ? '#ffffff' : '#9dffb0') : open ? '#9dffb0' : '#4fd17a';
      const w = open ? (ot < .5 ? Math.min(3, 1 + Math.floor(ot * 10)) : ot < 1.2 ? 2 : 1) : 1;
      for (let i = 0; i < n; i++) { const p = c.pts[i], x = X(p[0]), y = Y(p[1]), h = w >> 1;
        lx.fillStyle = '#07060c'; if (p.v) lx.fillRect(x - h, y, w, 1); else lx.fillRect(x, y - h, 1, w);
        if (c.t < 0) { if (i % 2 === 0) { lx.fillStyle = glowC; lx.fillRect(x, y - 1, 1, 1); } continue; }
        if (open) { if (w > 1 && ot < 1.6) { lx.fillStyle = (i + Math.floor(t / 90)) % 4 ? '#4fd17a' : '#c8ffd8'; lx.fillRect(x, y, 1, 1); } lx.fillStyle = '#a4aa9e'; if (p.v) lx.fillRect(x - h - 1, y, 1, 1); else lx.fillRect(x, y - h - 1, 1, 1); }
        else if ((i + Math.floor(t / 50)) % 3) { lx.fillStyle = glowC; lx.fillRect(x, y - 1, 1, 1); } }
      for (const b of c.br) if (b.at <= n) for (const q of b.pts) { lx.fillStyle = '#07060c'; lx.fillRect(X(q[0]), Y(q[1]), 1, 1); if (open && ot < 1) { lx.fillStyle = '#4fd17a'; lx.fillRect(X(q[0]), Y(q[1]) - 1, 1, 1); } }
      lx.globalAlpha = 1; }
    for (const h of G.hands) { const x = X(h.x), y = Y(h.y);
      if (h.t < 0) { const k = clamp(1 + h.t / N.bubble[L], 0, 1); blob(x, y, Math.round(3 + 4 * k), Math.round(1 + 2 * k), '#2a1c14'); blob(x, y, Math.round(2 + 3 * k), Math.round(1 + k), '#3e2a1a');
        for (let j = 0; j < 3; j++) { const u = ((t / 1000) * (1.6 + j * .4) + h.ph + j * .37) % 1, bx = x + Math.round(Math.sin(h.ph * 3 + j * 2.1) * (2 + 2 * k)), by = y + Math.round(Math.cos(h.ph * 2 + j) * k), f = SPR.bub[Math.min(2, Math.floor(u * 3))];
          lx.drawImage(f, bx - (f.width >> 1), by - (f.height >> 1)); } }
      else lx.drawImage(SPR.torn, x - 5, y - 2); }
    for (const r of G.rows) { if (r.t < 0 || r.t >= r.warn) continue; const bl = Math.floor(t / 70) % 2, k = r.t / r.warn;   // the warning: bone white flecks where each spike will come
      for (const a of r.spots) { const x = X(r.vert ? r.c : a), y = Y(r.vert ? a : r.c); lx.fillStyle = '#07060c'; lx.fillRect(x - 1, y, 3, 1); lx.fillStyle = k > .6 && bl ? '#ffffff' : '#b8ae94'; lx.fillRect(x, y - (k > .5 ? 1 : 0), 1, 1); } }
    if (B && B.st === 'sink' && (B.sub === 1 || B.sub === 2)) { const x = X(B.x), y = Y(B.y), warn = B.sub === 2, bl = Math.floor(t / 60) % 2;   // him, under the floor
      blob(x, y, 8, 3, '#14100e'); blob(x, y, 6, 2, warn && bl ? '#2f8a50' : '#241a14'); for (let j = 0; j < 4; j++) { const u = ((t / 600) + j * .25) % 1, f = SPR.bub[Math.min(2, Math.floor(u * 3))]; lx.drawImage(f, x - 6 + j * 4 - (f.width >> 1), y - 1 - (f.height >> 1)); }
      if (warn) { blob(x, y, 11, 4, '#0c0a08'); blob(x, y, 8, 3, bl ? '#2f8a50' : '#164a2c'); for (let i = 0; i < 14; i++) { const a = i / 14 * TAU + t / 300, px = Math.round(x + Math.cos(a) * 12), py = Math.round(y + Math.sin(a) * 5); lx.fillStyle = K; lx.fillRect(px - 1, py, 3, 1); lx.fillStyle = bl ? '#ffffff' : '#9dffb0'; lx.fillRect(px, py, 1, 1); } } }
    for (const c of G.clods) { const k = Math.min(1, c.t / c.T), f = SPR.clodSh[Math.min(2, Math.floor(k * 3))]; lx.globalAlpha = .25 + .35 * k * (k > .8 && Math.floor(t / 60) % 2 ? .6 : 1); lx.drawImage(f, X(c.x) - (f.width >> 1), Y(c.y) - (f.height >> 1)); lx.globalAlpha = 1; }
    for (const f of G.flames) if (f.t >= 0) { lx.globalAlpha = .3; lx.drawImage(SPR.clodSh[0], X(f.x) - 2, Y(f.y) - 1); lx.globalAlpha = 1; }
    if (B && G.ph === 'fight' && B.st === 'sweep' && B.sub === 0) { const k = Math.min(1, B.t / N.back[L]), hot = k > .7 && Math.floor(t / 70) % 2, R = N.sweepR[L];
      lx.fillStyle = hot ? '#ffffff' : k > .5 ? '#e05040' : '#8a3a30'; const g = Math.min(1, k * 1.5);
      for (let i = 0; i <= 14; i++) { const a = B.swA - N.sweepA + 2 * N.sweepA * i / 14, r = R * g; const x = X(B.x + Math.cos(a) * r), y = Y(B.y + Math.sin(a) * r * .7); lx.fillRect(x, y, Math.abs(Math.sin(a)) > .7 ? 2 : 1, Math.abs(Math.sin(a)) > .7 ? 1 : 2); }
      for (const sg of [-1, 1]) { const a = B.swA + sg * N.sweepA; for (let d = 8; d < R * g; d += 4) lx.fillRect(X(B.x + Math.cos(a) * d), Y(B.y + Math.sin(a) * d * .7), 1, 1); } }
    if (G.shovel && G.F === 1) lx.drawImage(SPR.shvR, Math.round(X(G.shovel.x)) - 9, Math.round(Y(G.shovel.y)) - 3); }
  /* the hole he slams you through: broken flagstones round a black pit, the green light far below */
  function holeDraw(t) { const H0 = G.hole, r = 15 * ease(Math.min(1, H0.t / .3)); if (r < 1) return; const cx = Math.round(X(H0.x)), cy = Math.round(Y(H0.y)), R = H0.R, n = R.length;
    const rad = a => { const u = ((a / TAU) % 1 + 1) % 1 * n, i = Math.floor(u), f = u - i; return r * lerp(R[i % n], R[(i + 1) % n], f); };
    for (let y = -Math.ceil(r * .7) - 1; y <= Math.ceil(r * .7) + 1; y++) for (let x = -Math.ceil(r * 1.2) - 1; x <= Math.ceil(r * 1.2) + 1; x++) { const a = Math.atan2(y / .6, x), d = Math.hypot(x, y / .6), e = rad(a);
      if (d > e + 1.2) continue; let col;
      if (d > e) col = y < 0 ? '#5a5660' : '#2a2830'; else if (d > e - 1.2 && y > 0) col = '#16141c'; else col = d < e * .45 && bay(x + 64, y + 64) < .35 + .3 * Math.sin(t / 200) ? '#164a2c' : '#030305';
      lx.fillStyle = col; lx.fillRect(cx + x, cy + y, 1, 1); }
    glow(H0.x, H0.y, Math.round(r + 6), '#4fd17a', .25); }
  function smear(B) { const st = B.sub === 1, S = st ? Math.min(1, B.t / .1) : 1, fade = st ? 0 : Math.min(1, B.t / .18), R = N.sweepR[level(B)], a0 = B.swA - N.sweepA, head = a0 + 2 * N.sweepA * S, tail = Math.max(a0, head - 2 * N.sweepA * .9), n = 120;
    const q3 = at3(B.x, B.y), cs = B.form === 2 ? ['#ffffff', '#eaffef', '#9dffb0', '#4fd17a', '#2f8a50', '#164a2c'] : ['#ffffff', '#e8eef4', '#9aa4b2', '#8a6440', '#6b4a2e', '#3e2a1a'];
    for (let i = 0; i <= n; i++) { const u = i / n, a = tail + (head - tail) * u, th = Math.max(1, Math.round(9 * Math.pow(u, .6) * (1 - fade * .5))), ca = Math.cos(a), sa = Math.sin(a);
      for (let j = 0; j < th; j++) { const q = j / th; if (q > .8 && (i + j) % 2) continue; if (u < .35 && (i + j * 2) % 3 === 0) continue; if (fade && ((i * 7 + j * 13) % 17) / 17 < fade) continue;
        let ci = q < .15 ? 0 : q < .35 ? 1 : q < .55 ? 2 : q < .75 ? 3 : q < .9 ? 4 : 5; if (u < .3) ci = Math.min(5, ci + 2); else if (u < .6) ci = Math.min(5, ci + 1);
        lx.fillStyle = cs[ci]; const [sx, sy] = q3(B.x + ca * (R - j), B.y + sa * (R - j) * .7, 4); lx.fillRect(Math.round(sx), Math.round(sy), 1, 1); } } }

  /* ---------- him, and what stands in the room ---------- */
  function poseOf(B, t) { if (B.pose) return B.pose; if (B.st === 'down') return 'down'; if (B.hurt > 0) return 'hurt'; if (B.parry > 0) return 'back';
    switch (B.st) {
      case 'slam': case 'spikes': return B.sub === 1 ? 'slam' : 'raise';
      case 'sweep': return B.sub === 0 ? 'back' : B.sub === 1 || B.t < .3 ? 'sweep' : 'idle2';
      case 'bury': return B.sub < N.clodN[level(B)] && B.t < N.scoop ? 'back' : B.thr != null && B.t - B.thr < .14 ? 'sweep' : B.pant ? (Math.floor(t / 260) % 2 ? 'idle2' : 'idle') : 'back';
      case 'hands': case 'lamp': case 'volley': return B.st === 'volley' && B.sub === 2 ? 'idle2' : 'lamp';
      case 'sink': return B.sub === 3 ? (B.t < .25 ? 'raise' : 'slam') : 'hurt';
      case 'boom': return B.sub === 0 ? 'back' : B.sub === 1 ? (B.t < .14 ? 'sweep' : hasPose(B.form, 'grab') ? 'grab' : 'idle2') : 'raise';
      case 'chained': return Math.floor(t / 110) % 2 ? 'hurt' : 'idle';
      case 'walk': if (B.mv > 0) return Math.floor(B.wd / 7) % 2 ? 'walkB' : 'walkA'; return Math.floor(t / 520) % 2 ? 'idle2' : 'idle'; }
    return 'idle'; }
  /* which of his eight pictures: seen from where the 3D camera is */
  function seen8(B) { if (!in3()) return B.d; const m = me(); if (B.vd == null || B.st === 'walk' || B.vk !== B.d) { let a = dAng(B.d); const b = Math.atan2(m.y - B.y, m.x - B.x); if (Math.abs(angd(b, a)) < .7) a = b; const v = W3Q.turnd(Math.cos(a), Math.sin(a)); if (B.vd == null || Math.abs(angd(Math.atan2(v[1], v[0]), dAng(B.vd))) > .48) B.vd = d8(v[0], v[1]); B.vk = B.d; } return B.vd; }
  /* he stands in front of you: you see yourself through him */
  function seen6(B) { const m = me(); if (!m || G.ph !== 'fight') return false; if (!in3()) return m.y < B.y && m.y > B.y - 34 && Math.abs(m.x - B.x) < 14; return !!B.see; }
  function drawBoss(B, t) { if (B.hid) return; const pose = poseOf(B, t), wb = B.mv > 0 && B.st === 'walk' && Math.floor(B.wd / 7) % 2 ? 1 : 0, wht = B.flash > 0 && Math.floor(t / 50) % 2, z = Math.round(B.z || 0);
    const jit = (B.st === 'slam' && B.sub === 1 && B.open < .45) || B.st === 'chained' || G.ph === 'grow' || (G.ph === 'land' && G.burn > 0) || (G.ph === 'throw' && G.t > 1.3 && G.t < 1.95) ? (Math.floor(t / 45) % 2 ? 1 : -1) : 0, al = B.alpha == null ? 1 : B.alpha;
    shadow(X(B.x), Y(B.y) + 1, z ? Math.max(3, 9 - z / 20) : 9, 3, .35 * Math.max(al, .3));
    const seeThru = seen6(B) ? .6 : 1;
    if (G.ph === 'grow' && G.sub < 3) { const c = fbCell(3); if (c && al < 1) { lx.globalAlpha = 1 - al; const w2 = Math.floor(t / (G.t > 1 ? 40 : 90)) % 2 && G.t > .3; lx.drawImage(w2 ? white(c) : c, Math.round(XP(B.x)) - 20 + jit, Math.round(YP(B.y)) - 39); lx.globalAlpha = 1; } if (al <= 0) return; }
    lx.globalAlpha = al * seeThru;
    const s = sheetOf(B.form);
    if (s) { const c = cell(B.form, pose, seen8(B)), J = s.J, vis = B.vis == null ? 1 : B.vis, hv = Math.max(0, Math.round((J.foot[1] + 1) * vis)), x0 = Math.round(XP(B.x)) - J.foot[0] + jit, y0 = Math.round(YP(B.y)) - J.foot[1] - wb - z;
      if (vis >= 1) lx.drawImage(wht ? white(c) : c, x0, y0); else if (hv > 0) lx.drawImage(wht ? white(c) : c, 0, 0, J.cw, hv, x0, y0 + (J.foot[1] + 1 - hv), J.cw, hv);   // (sinking: only what is above the floor)
      if (pose === 'drink' && !hasPose(B.form, 'drink')) { const f = flameOf(B); lx.drawImage(SPR.bottle, Math.round(X(f[0])) - 2, Math.round(Y(f[1])) + 6 - z); } }
    else { const c = fbCell(FBD[B.d]); if (c) { const bx = Math.round(XP(B.x)) - 24 + jit, by = Math.round(YP(B.y)) - 48 - wb - z; lx.drawImage(wht ? white(c) : c, 0, 0, 40, 40, bx, by, 48, 48); fbProps(B, pose, bx, by); } }
    lx.globalAlpha = 1;
    if (G.burn > 0) burnDraw(B, t);
    if (B.st === 'chained' && G.P) wrap(B, t, true);
    if (B.st === 'sweep' && (B.sub === 1 || (B.sub === 2 && B.t < .18)) && !on3()) smear(B); }
  /* the potion's green fire climbing over him */
  function burnDraw(B, t) { const k = G.burn, top = Math.round(40 * k); for (let i = 0; i < 9; i++) { const hx = ((i * 37) % 17) - 8, hy = ((i * 23) % 13); if (hy > top) continue; const f = SPR.gfire[(Math.floor(t / 80) + i) % 3];
      lx.drawImage(f, Math.round(X(B.x + hx)) - 3, Math.round(Y(B.y)) - 8 - Math.round(hy * 2.6 * k + ((t / 40 + i * 5) % 6))); } glow(B.x, B.y - 18, 20, '#4fd17a', .25 * k); }
  function fbProps(B, pose, bx, by) { const s = dVec(B.d)[0] >= 0 ? 1 : -1, fx = bx + 24, fy = by + 48;
    if (pose === 'grab') return;
    if (pose === 'raise') lx.drawImage(SPR.shvU, fx + s * 6 - 2, fy - 64);
    else if (pose === 'slam') { const tp = tipOf(B); lx.drawImage(SPR.shvD, X(tp[0]) - 2, Y(tp[1]) - 18); }
    else if (pose === 'back') lx.drawImage(s > 0 ? SPR.shvL : SPR.shvR, s > 0 ? fx - 22 : fx + 3, fy - 22);
    else if (pose === 'sweep') lx.drawImage(s > 0 ? SPR.shvR : SPR.shvL, s > 0 ? fx + 3 : fx - 22, fy - 20);
    else lx.drawImage(SPR.shvD, fx + s * 12 - 2, fy - 20);
    if ((pose === 'lamp' || pose === 'drink') && B.flame > 0) { const f = flameOf(B), fr = SPR.flame[Math.floor(performance.now() / 120) % 2]; lx.drawImage(fr, X(f[0]) - 2, Y(f[1]) - 2); } }
  function wrap(B, t, front) { const cx = B.x, cy = B.y - 16; for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + t / 900, s = Math.sin(a); if ((s >= 0) !== front) continue; const f = i % 2 ? SPR.ring : SPR.edge; lx.globalAlpha = .85; lx.drawImage(f, Math.round(X(cx + Math.cos(a) * 9)) - 1, Math.round(Y(cy + s * 3)) - 1); } lx.globalAlpha = 1; }
  function chainDraw(t) { const Pm = G.P, B = G.B; if (!Pm || on3() || !(Pm.st === 'throw' || Pm.st === 'hold')) return; const h0 = postHand(), q3 = at3(Pm.x, Pm.y), [hx, hy] = q3(h0[0], Pm.y, Pm.y - h0[1]), [wx, wy] = q3(B.x, B.y, 16), L = Pm.st === 'throw' ? Pm.L : 1, d = Math.hypot(wx - hx, wy - hy), n = Math.max(2, Math.floor(d * L / 3));
    lx.globalAlpha = .85; for (let i = 0; i <= n; i++) { const k = i / Math.max(1, Math.floor(d / 3)), x = lerp(hx, wx, k), y = lerp(hy, wy, k) + Math.sin(k * Math.PI) * (Pm.st === 'hold' ? 3 + Math.sin(t / 120) : 1), f = i % 2 ? SPR.ring : SPR.edge; lx.drawImage(f, Math.round(x) - 1, Math.round(y) - 1); } lx.globalAlpha = 1; }
  function objs(m, t) { const out = [], B = G.B;
    if (window.bossFx && bossFx.live && bossFx.objs && !in3()) bossFx.objs(out);   // (the 3D crypt's candles burn by themselves)
    const q3 = on3(); if (q3) things3(t);
    if (!q3) for (const q of G.mounds) { const k = Math.min(1, q.t / .3), left = q.l - q.t; if (left < .4 && Math.floor(t / 80) % 2) continue;
      out.push({img: blank, x: 0, y: 0, base: q.y + 1, ...box(q.x, q.y + 1, 12, 16), after() { const f = SPR.mound, h = Math.max(1, Math.round(f.height * k)); lx.globalAlpha = left < .8 ? .66 : 1; lx.drawImage(f, 0, 0, f.width, h, X(q.x) - 6, Y(q.y) - h + 2, f.width, h); lx.globalAlpha = 1; }}); }
    if (B) { if (B.st === 'chained' && G.P) out.push({img: blank, x: 0, y: 0, base: B.y - .5, ...box(B.x, B.y - .5, 16, 30), after() { wrap(B, t, false); }});
      if (in3()) { const a = W3Q.scr(m.x, m.y, 0), b = W3Q.scr(B.x, B.y, 0); B.see = a[1] < b[1] && a[1] > b[1] - 34 && Math.abs(a[0] - b[0]) < 14; }
      out.push({img: blank, x: 0, y: 0, base: B.y, glow: seen6(B) || (B.alpha != null && B.alpha < 1), ...box(B.x, B.y, 52, 86), after() { drawBoss(B, t); }}); }   // (see-through things are drawn in their own colours: the room's light makes them pale)
    if (!q3) for (const h of G.hands) if (h.t >= 0) out.push({img: blank, x: 0, y: 0, base: h.y + (h.caught ? 1.5 : .5), ...box(h.x, h.y + (h.caught ? 1.5 : .5), 16, 18), after() { handDraw(h); }});
    if (!q3) for (const r of G.rows) { const up = r.t - r.warn; if (up < 0) continue; const fi = up < .04 ? 0 : up < .08 ? 1 : up < .5 ? 2 : up < .6 ? 1 : up < .7 ? 0 : -1; if (fi < 0) continue; const f = SPR.spike[fi];
      for (const a of r.spots) { const x = r.vert ? r.c : a, y = r.vert ? a : r.c; out.push({img: blank, x: 0, y: 0, base: y + .2, ...box(x, y + .2, 8, 16), after() { lx.drawImage(f, Math.round(X(x)) - (f.width >> 1), Math.round(Y(y)) - f.height + 1); }}); } }
    if (!q3) for (const f of G.flames) if (f.t >= 0) { const fr = SPR.gball[Math.floor(t / 90) % 2]; out.push({img: blank, x: 0, y: 0, base: f.y + .3, glow: true, ...box(f.x, f.y + .3, 8, 40), after() { lx.drawImage(fr, Math.round(X(f.x)) - 3, Math.round(Y(f.y) - f.z) - 7); }}); }
    if (!q3 && G.boom && G.boom.p) { const p = G.boom.p, fr = SPR.gshv[Math.floor(t / 55) % 4]; out.push({img: blank, x: 0, y: 0, base: p[1] + (in3() ? 1 : 14), glow: true, ...box(p[0], p[1] + 1, 18, 26), after() { lx.drawImage(fr, Math.round(X(p[0])) - (fr.width >> 1), Math.round(Y(p[1])) - (fr.height >> 1)); }}); }
    if (!q3) for (const c of G.clods) { const k = Math.min(1, c.t / c.T), x = lerp(c.x0, c.x, k), y = lerp(c.y0, c.y, k), z = Math.sin(k * Math.PI) * 38 + (1 - k) * 18, f = SPR.clod[Math.floor(c.t * 12) % 2];
      out.push({img: blank, x: 0, y: 0, base: y + (in3() ? 1 : 20), ...box(x, y + 1, 10, 66), after() { lx.drawImage(f, Math.round(X(x)) - 3, Math.round(Y(y) - z) - 5); }}); }
    if (!q3) for (const p of G.sp) if (p.sort) out.push({img: blank, x: 0, y: 0, base: p.y, ...box(p.x, p.y, 12, 130), after() { spDraw(p); }});
    if (lying(m) && !G.hideMe) { const R = youTurns(m); if (R) { const f = R[3]; out.push({img: blank, x: 0, y: 0, base: m.y + .5, ...box(m.x, m.y + .5, 24, 84), after() { if (!G.carry || G.ph === 'yank') shadow(X(m.x), Y(m.y), 7, 2, .3); lx.drawImage(f, Math.round(XP(m.x)) - (f.width >> 1), Math.round(YP(m.y)) - f.height + 1 - Math.round(G.carry)); }}); } }
    const Pm = G.P; if (Pm && IMG['nx/postman'] && G.ph !== 'throw') { const im = IMG['nx/postman'], z = Math.round(Pm.z || 8) + Math.round(Math.sin(Pm.bob * 2.2) * 1.5);
      out.push({img: blank, x: 0, y: 0, base: Pm.y, glow: true, ...(Pm.st === 'throw' || Pm.st === 'hold' ? box(Pm.x, Pm.y, 98, 100) : box(Pm.x, Pm.y, 24, z + 46)), after() { shadow(X(Pm.x), Y(Pm.y), 6, 2, .12); lx.globalAlpha = .66 + .05 * Math.sin(t * .003); lx.drawImage(im, Math.round(XP(Pm.x)) - 15, Math.round(YP(Pm.y)) - 31 - z); lx.globalAlpha = 1; chainDraw(t); }}); }
    return out; }
  function handDraw(h) { const x = Math.round(X(h.x)), y = Math.round(Y(h.y)), t = h.t, sink = t > .85 ? (t - .85) / .15 : 0;
    for (const s of [-1, 1]) { const grasp = t > .45 || h.caught, f = grasp ? (s < 0 ? SPR.graspL : SPR.grasp) : (s < 0 ? SPR.handL : SPR.hand);
      let vis = t < .12 ? 3 : t < .22 ? 7 : f.height; vis = Math.max(0, Math.round(vis * (1 - sink))); if (vis <= 0) continue;
      const hx = x + (s < 0 ? -9 : 0) + s * (h.caught ? -1 : 1), top = y - vis + 1; lx.drawImage(f, 0, 0, f.width, vis, hx, top, f.width, vis); } }
  /* ---------- the ossuary's haze: his ghost green (sampled off digboss2: bones #89b498, light #9bdfb1), low on the floor, light ---------- */
  const FOG = {};
  function fogStrip(seed) { if (FOG[seed]) return FOG[seed]; const w = 256, h = 26, c = mk(w, h), g = c.getContext('2d');
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const u = x / w * TAU, e = Math.sin(Math.PI * y / (h - 1));
      const v = (.5 + .22 * Math.sin(u * 3 + seed) + .16 * Math.sin(u * 7 + y * .22 + seed * 2) + .12 * Math.sin(u * 13 - y * .3 + seed * 3)) * e;
      if (v > .38 + bay(x, y) * .5) { g.fillStyle = v > .72 ? '#9bdfb1' : '#89b498'; g.fillRect(x, y, 1, 1); } }
    return FOG[seed] = c; }
  function fogDraw(t) { const f = OS.floor, tt = t / 1000;
    lx.fillStyle = 'rgba(137,180,152,.05)'; lx.fillRect(Math.round(X(f[0])), Math.round(Y(f[1] - 8)), f[2] - f[0], f[3] - f[1] + 8);   // the faint green over the floor
    [[f[3] - 30, 4, .2, 1], [f[1] + 60, -3, .14, 2], [f[1] + 14, 2.5, .1, 3]].forEach(([y, v, a, sd]) => { const tex = fogStrip(sd), off = Math.round(((tt * v) % 256 + 256) % 256), yy = Math.round(Y(y + Math.sin(tt * .3 + sd) * 3)) - 13;
      lx.globalAlpha = a; for (let x = Math.round(X(f[0])) - 256 + off; x < X(f[2]); x += 256) lx.drawImage(tex, x, yy); });
    lx.globalAlpha = 1; }
  /* ---------- light and dark ---------- */
  const DK = {c: null}; const LV = [0, .3, .52, .72, .88];
  function darkDraw(L) { const w = cam.lw, h = cam.lh; if (!DK.c || DK.c.width !== w || DK.c.height !== h) { DK.c = mk(w, h); DK.g = DK.c.getContext('2d'); DK.id = DK.g.createImageData(w, h); DK.a = new Float32Array(w * h); }
    const a = DK.a; a.fill(1);
    for (const [wx, wy, r, k, up] of L) { const [ux, uy] = in3() ? W3Q.scr(wx, wy, up || 0) : [X(wx), Y(wy - (up || 0))], cx = Math.round(ux), cy = Math.round(uy), x0 = Math.max(0, cx - r), x1 = Math.min(w - 1, cx + r), y0 = Math.max(0, cy - r), y1 = Math.min(h - 1, cy + r);
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const d = Math.hypot(x - cx, y - cy) / r; if (d >= 1) continue; const v = 1 - k * Math.min(1, (1 - d) * 1.7), i = y * w + x; if (v < a[i]) a[i] = v; } }
    const D = DK.id.data, dk = G.dark;
    for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) { const f = a[i] * 4, lo = Math.floor(f), lv = Math.min(4, lo + (f - lo > bay(x, y) ? 1 : 0)), j = i * 4; D[j] = 3; D[j + 1] = 5; D[j + 2] = 10; D[j + 3] = Math.round(LV[lv] * dk * 255); }
    DK.g.putImageData(DK.id, 0, 0); lx.drawImage(DK.c, 0, 0); }
  function lightsDraw(t, m) { const B = G.B, fl = .85 + .15 * Math.sin(t / 90) * Math.sin(t / 37), f = flameOf(B), lamp = (B.st === 'hands' || B.st === 'lamp' || B.st === 'volley') && !B.hid, fk = B.flame == null ? 1 : B.flame;
    if (G.dark > 0) { const L = [[m.x, m.y, 26, .85, 12]]; if (!B.hid) L.push([B.x, B.y, 28, .78 * fk, 18]); if (lamp) L.push([f[0], B.y, 50, 1, B.y - f[1]]);
      for (const c of G.cracks) if (c.t >= 0 && !(c.open >= 0 && c.t - c.open > 1.6)) for (let i = 0; i < Math.min(c.pts.length, Math.floor(c.t * N.crackV)); i += 6) L.push([c.pts[i][0], c.pts[i][1], 8, .6]);
      for (const h of G.hands) L.push([h.x, h.y, 10, .5, 4]); if (G.P) L.push([G.P.x, G.P.y, 18, .6, 20]);
      for (const q of G.flames) if (q.t >= 0) L.push([q.x, q.y, 14, .8, q.z]); if (G.boom && G.boom.p) L.push([G.boom.p[0], G.boom.p[1], 14, .8]);
      for (const r of G.rows) if (r.t >= 0) for (let i = 0; i < r.spots.length; i += 3) L.push([r.vert ? r.c : r.spots[i], r.vert ? r.spots[i] : r.c, 7, .55]);
      if (B.hid) L.push([B.x, B.y, 12, .5]); if (G.F === 2) { for (const b of OS.braz) L.push([b[0], b[1] + 24, 16, .5, 24]); OS.cand.forEach((c, i) => { if (G.lit[i]) L.push([c[0], c[1] + 21, 14, .7, 21]); }); }
      darkDraw(L); }
    if (G.F === 2 && !in3()) { for (const b of OS.braz) glow(b[0], b[1] + 2, 16, '#4fd17a', .2 * fl); OS.cand.forEach((c, i) => { if (G.lit[i]) glow(c[0], c[1] + 2, 12, '#4fd17a', .16 * (.85 + .15 * Math.sin(t / 70 + i))); }); }
    if (on3()) return;   // (lights3)
    if (!B.hid) { glow(B.x + sideOf(B) * 5, B.y, 14, '#4fd17a', (B.form === 2 ? .24 : .16) * fl * fk, 18 + (B.z || 0)); }
    if (lamp && fk > 0) { glow(f[0], B.y, 26, '#4fd17a', .3 * fl, B.y - f[1]); glow(f[0], B.y, 9, '#c8ffd8', .4 * fl, B.y - f[1]); }
    for (const c of G.cracks) if (c.open >= 0 && c.t - c.open < .5) { const p = c.pts[c.pts.length >> 1]; if (p) glow(p[0], p[1], 16, '#4fd17a', .25 * (1 - (c.t - c.open) / .5), 0); }
    for (const h of G.hands) if (h.t < 0) glow(h.x, h.y, 9, '#4fd17a', .22 * fl, 0);
    for (const q of G.flames) if (q.t >= 0) glow(q.x, q.y, 8, '#4fd17a', .35 * fl, q.z);
    if (G.boom && G.boom.p) glow(G.boom.p[0], G.boom.p[1], 10, '#4fd17a', .35, 0);
    if (G.P) glow(G.P.x, G.P.y, 14, '#bff8f0', .12, 22 + ((G.P.z || 8) - 8)); }
  function bfxTick() { const F = window.bossFx; if (!F || !G.bfx || !F.on) return; F.hp(Math.max(0, G.hp) / N.hearts); F.boss(G.B ? Math.max(0, G.B.hp) / (G.B.F === 1 ? N.hp1 : N.hp2) : 1); }
  function hud(t) { const ph = G.ph, B = G.B, show = ph === 'fight' || ph === 'candles' || ph === 'taunt' || ph === 'yank' || (ph === 'land' && G.t > 1.6);
    if (!show && ph !== 'lost') { if (window.bossFx && bossFx.barHide && bossFx.barOn && bossFx.barOn()) bossFx.barHide(); return; }
    /* (12 Dec, his catch) sideways the menu, players and chat buttons run down the left edge, over the hearts: there the hearts sit beside them, at the top */
    const top = LAND ? 6 : Math.max(youTop(), 6) + 4; if (t - G.hxT > 400 || !(t >= G.hxT)) { G.hxT = t; G.hx = 6; try { const c = $('#c').getBoundingClientRect(), e = LAND ? $('#menuBtn') : $('#chatBtn'), bb = e && e.offsetParent && e.getBoundingClientRect(); if (c.width && bb && bb.width) G.hx = Math.ceil((bb.right - c.left) / c.width * cam.lw) + 5; } catch (e) {} } const hx = G.hx;   // (upright too: beside the chat button, never under it, as in Blight's fight; measured now and then, not every frame)
    const g = typeof schnOn === 'function' && schnOn();
    if (typeof HEART !== 'undefined' && ph !== 'land') for (let i = 0; i < N.hearts; i++) { const im = HEART[i < G.hp ? (g ? 2 : 0) : 1], sh = G.red > 0 && i === G.hp ? (Math.floor(t / 40) % 2 ? 1 : -1) : 0; lx.drawImage(im, 0, 0, 7, 7, hx + i * 16 + sh, top, 14, 14); }
    if (window.bossFx && bossFx.bar && ph !== 'lost') { const two = B.F === 2 && ph !== 'land';
      bossFx.bar({name: 'The Gravedigger', theme: two || ph === 'land' && G.sub >= 2 ? '#9dffb0' : '#4fd17a', icon: 'skull', phases: two ? [4 / 14, 9 / 14] : [4 / 12, 8 / 12], below: 20});
      bossFx.barSet(ph === 'land' ? G.fill : Math.max(0, B.hp) / (two ? N.hp2 : N.hp1)); } }

  /* ================= STARTING, LEAVING ================= */
  function start(pick, done, o) { o = o || {}; if (G.on) return false; const m = me(); if (!m || (m.loc !== CRYPT && !(o.f2 && m.loc === OSS))) return false;
    sheetTry(); G.on = true; DGB.on = true; G.pick = pick === 'help' ? 'help' : 'kill'; G.done = typeof done === 'function' ? done : null; G.debris = [];
    WL.sel = null; m.path = []; m.todo = null; m.walk = false;
    if (o.f2 === 'land') { reset({skip: true, hp: 4}); G.F = 1; const B = G.B; B.hp = 4; enterOss(); landStart(); }
    else if (o.f2) reset2({hp: o.hp});
    else reset({skip: !!o.skip, hp: o.hp});
    if (o.throwNow) { G.B.hp = 4; throwStart(); }
    if (o.win) { setTimeout(() => { if (G.on && G.B && G.ph === 'fight') { G.B.hp = 0; win(); } }, 600); }
    return true; }
  function out() { if (!G.on) return; G.on = false; DGB.on = false; G.ph = ''; G.lock = false; G.root = 0; if (G.say) { G.say = null; sayOff(); } hallBars(false);
    const F = window.bossFx; if (G.bfx && F && F.live && F.owner === 'digger') F.stop(true); G.bfx = false; if (F && F.barHide) F.barHide();
    const b = $('#dgBtn'); if (b) rndShow(b, false); G.B = null; G.P = null; G.sp.length = 0; G.cracks.length = 0; G.mounds.length = 0; G.hands.length = 0; G.clods.length = 0; G.rows.length = 0; G.flames.length = 0; G.boom = null; G.hole = null; G.shovel = null; G.debris = [];
    const m = me(); if (m) { m.ko = null; } G.carry = 0; G.hideMe = false;
    if (/^bl/.test((typeof MUS !== 'undefined' && MUS.want) || '') || (typeof MUS !== 'undefined' && !MUS.want)) music(SCENE_TUNE[scene === scenes.town ? 'town' : 'home'] || 'menu'); }
  window.digBoss = (pick, done) => start(pick, done);
  window.digBoss.stop = out;
  window.digState = () => ({on: G.on, fight: G.F, room: G.on ? (loc() === OSS ? 'ossuary' : 'crypt') : null, ph: G.ph, level: G.B ? level(G.B) : 0, hp: G.hp, root: +G.root.toFixed(2), dark: G.dark, sheets: [SH[1].ok, SH[2].ok],
    B: G.B && {hp: G.B.hp, form: G.B.form, st: G.B.st, sub: G.B.sub, open: +(G.B.open || 0).toFixed(2), d: G.B.d, x: Math.round(G.B.x), y: Math.round(G.B.y)}, P: G.P && G.P.st});
  window.digDbg = G; window.DIGN = N; window.DIGOS = OS;

  /* the hooks: the crypt's are ours while the fight is on (next.js's otherwise); the ossuary is ours alone */
  function tapIn(e, m, x, y) { if (G.say) { sayTap(); return true; } if (G.lock || G.hp <= 0 || G.ph !== 'fight' || G.root > 0) return true;
    const B = G.B; if (B && !B.hid && ((x - B.x) / (N.vx + 8)) ** 2 + ((y - (B.y - 14)) / (N.vy + 18)) ** 2 < 1) {
      if (((m.x - B.x) / (N.vx + 10)) ** 2 + ((m.y - B.y) / (N.vy + 8)) ** 2 < 1) { hit(); return true; }
      const dx = m.x - B.x, dy = m.y - B.y, d = Math.hypot(dx, dy) || 1; wlGo(m, B.x + dx / d * 16, B.y + dy / d * 11, hit); return true; }
    wlGo(m, x, y + 6); holdWalk(e, scenes.town, (x, y) => { const m = WL.me; if (m.loc === loc() && !m.ko && !G.lock && G.root <= 0 && G.on) wlGo(m, x, y + 6); }); return true; }
  const MINE = {frame, objs: null,
    joy: (m, J) => { if (G.ph === 'over') return G.old.joy ? G.old.joy(m, J) : false; return true; },
    tap: (e, m, x, y) => { if (G.ph === 'over') return G.old.tap ? G.old.tap(e, m, x, y) : false; return tapIn(e, m, x, y); }};
  for (const k of ['frame', 'objs', 'joy', 'tap']) { G.old[k] = CRH[k];
    Object.defineProperty(CRH, k, {configurable: true, enumerable: true, get() { return G.on && G.F === 1 && MINE[k] ? MINE[k] : G.old[k]; }, set(v) { G.old[k] = v; }}); }
  OSH.frame = (m, people, dt, t, HH, img) => { if (G.on) return frame(m, people, dt, t, HH, img); view(img, m.x, m.y, 190, {hi: true, topCss: 96, void: '#000', novig: true}); return drawScene(people, null, img, []); };
  OSH.joy = (m, J) => G.on && G.ph !== 'over';
  OSH.tap = (e, m, x, y) => G.on && G.ph !== 'over' ? tapIn(e, m, x, y) : false;
  { const jv = joyVec; joyVec = function () { return here() && (G.lock || G.hp <= 0 || G.root > 0) ? null : jv(); }; }
  { const q = quiet; quiet = function (now) { return here() && G.ph !== 'over' ? false : q(now); }; }
  try { const b = rndBtn('dgBtn', 'fist', 'Hit'); b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); hit(); }); } catch (e) { console.warn('dgBtn', e); }
  addEventListener('keydown', e => { if (!here() || e.code !== 'Space' || /INPUT|TEXTAREA/.test((e.target && e.target.tagName) || '')) return; if (G.ph === 'over') return; e.preventDefault(); if (G.say) sayTap(); else hit(); });
  { const st = document.createElement('style'); st.textContent = '#phone.dgCut #pqBtn,#phone.dgCut #mapBtn,#phone#phone#phone.dgCut #townHud#townHud .tpanel{display:none!important}'; document.head.appendChild(st); }   // (the quest scroll and the shop row are off the picture, as in every other boss fight: crab.js and uikit.js, bossCut)
  setInterval(() => { try { const ph = document.getElementById('phone'); if (!ph) return; for (const [k, on] of [['dgf', !!G.on], ['dgCut', !!G.on && G.ph !== 'over']]) if (ph.classList.contains(k) !== on) ph.classList.toggle(k, on); } catch (e) {} }, 300);
  setInterval(() => { if (!G.on) { const b = $('#dgBtn'); if (b && b.classList.contains('on')) rndShow(b, false); return; }
    const m = WL.me; if (scene !== scenes.town || !m || (m.loc !== CRYPT && m.loc !== OSS && !WL.fading)) out(); }, 400);
  sheetTry();

  /* the lab */
  DGB.stop = out;   // (the lab's GRAVE menu: leave a fight to jump somewhere else)
  window.digLab = k => { k = k || 'fight'; if (G.on) out(); const pk = k === 'fight-kill' ? 'kill' : (localStorage.getItem('m2_yn_pick') || 'help');
    const O = {fight: {}, 'fight-kill': {}, p2: {skip: true, hp: 8}, throw: {skip: true, hp: 5, throwNow: true}, fight2: {f2: 'land'}, f2: {f2: true}, p3: {f2: true, hp: 4}, win: {f2: true, win: true}}[k] || {};
    const go = () => start(pk === 'kill' ? 'kill' : 'help', won => console.log('digBoss done', won), O);
    const m = WL.me; if (!m) return 'no you'; if ((m.loc === CRYPT || (O.f2 && m.loc === OSS)) && !WL.fading) { go(); return 'starting'; }
    wlDoor(CRYPT); const t0 = performance.now(), iv = setInterval(() => { if (performance.now() - t0 > 8000) { clearInterval(iv); return; } if (WL.me.loc === CRYPT && !WL.fading) { clearInterval(iv); setTimeout(go, 300); } }, 150); return 'going'; };
})();
