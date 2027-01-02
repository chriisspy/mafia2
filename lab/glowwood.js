/* ================= EVERDUSK (2 Jan 2027; called the Glowwood until that evening, and still so in file names) =================
   His words: "we're going to completely remove the racetrack. If we can make this another section of the world ... maybe it's a forest, maybe it's a looting area, or maybe if this is a zone that can lead to the mystical hut."
   Out of the South's east side, where the road to the race track was, a path goes into an old wood that lights itself: green with shafts of sun by day, violet with golden mushrooms from dusk on. Loc 106: the race track's old
   number (halls are numbered by their place in HALLS and those numbers are in people's saves), so a save that slept at the track wakes up here.
   THE PLACE: island/place-wood.js + island/wood.json/png, made by mafia2-art/town3d/make_wood.py. Without 3D: assets/wood/ground.webp and walk.png, from the same maker.
   TEN THINGS TO SEARCH (W_LOOT), each once a day: stand by one and the hand button shows. A short rummage, then it pops out. THE SERVER decides and pays (op wood: functions/wood.js); what was searched looks searched until the
   next day (the same day as the daily coins: midnight in Sydney).
   FOR THE OTHERS: WOOD_CLEAR = the round clearing at the end, kept empty for the mystic's hut. WOOD_SPAWN = good places for creatures at night. WOOD_SAFE = where none may come.
   ALSO HERE: the coins for the race car parts come back (op raceback: functions/race.js). */
const WOOD_NAME = 'Everdusk';

/* ---------- the place ---------- */
const WOOD = 100 + HALLS.length;   // 106: loaded after south.js and before forest.js, so nobody's number moves
HALLS.push({k: 'wood', name: WOOD_NAME, step: 'grass', door: [-999, -999], spawn: [40, 604, 'right'], out: true, spots: [], hint: '\u00a0', exit: SOUTH, get back() { return HALLS[SOUTH - 100].back; }});
const WDH = HALLS[WOOD - 100];
const W_OUT = {x: 10, y0: 572, y1: 636};                       // the way back to the South, off the left edge
const WOOD_CLEAR = {x: 604, y: 160, rx: 106, ry: 86, door: [604, 214]};   // the clearing: its middle, how wide and how deep, and where the path arrives
const WOOD_SPAWN = [[112, 428], [164, 304], [180, 236], [344, 212], [408, 208], [388, 576], [432, 668], [560, 636], [668, 628], [736, 592], [660, 408], [320, 636], [200, 688]];
const WOOD_SAFE = [{x: 604, y: 180, r: 150, n: 'the clearing'}, {x: 40, y: 604, r: 110, n: 'the entry'}];
/* what can be searched, in a rose red nothing else in the wood has (he could not tell them from the rest): 'pod' = a blossom that opens, 'box' = a chest. Models: island/place-wood.js. The place in the list = the bit in wallet.gw.m and the row in
   functions/wood.js; the spots are LOOT in make_wood.py */
const W_AT = [[78, 404, 'pod'], [204, 258, 'pod'], [224, 168, 'pod'], [150, 156, 'box'], [476, 492, 'box'], [420, 692, 'box'], [326, 600, 'box'], [560, 604, 'pod'], [718, 706, 'box'], [756, 484, 'pod']];
const W_LOOT = W_AT.map(([x, y, k]) => k === 'pod' ? [x - 6, y - 5, x + 6, y + 5, 30, k] : [x - 15, y - 9, x + 15, y + 9, 16, k]);   // the ground it covers, its height, its kind
const W_BITS = {pod: [[248, 114, 156], [255, 170, 188], [255, 216, 136]], box: [[255, 208, 104], [240, 172, 56], [255, 240, 184]]};
const GWS = {ever: 0, d: '', m: 0, s: null, out: {}, sh: null, chirp: 2, was: 0, o: [], gl: [], end: null};

/* ---------- pictures ---------- */
function woodLoad() { return Promise.all([load('hall/wood', 'assets/wood/ground.webp').catch(() => {}), load('gwwalk', 'assets/wood/walk.png').catch(() => {})]).then(woodMask); }
function woodMask() { const g = IMG.gwwalk; if (!g) return; IMG['hallw/wood'] = maskCanvas(g.width, g.height, null, [], g); WDH.g = null; }
window.wood3 = () => W3D.use('wood', {t: 'wood', ...W3D.at2(0, 224), add: () => [[40, 604]],
  before(f) { if (!f.gw) { f.gw = f.el.contentWindow.eval('HERE_'); f.gw.game(W_LOOT.map(b => [b[0], b[1] + 224, b[2], b[3] + 224])); } }});

/* ---------- what you searched today ---------- */
const gwMask = () => GWS.d === dayKey() ? GWS.m : 0;
function gwSet(g) { if (g && typeof g === 'object' && g.d) { if (GWS.d === g.d) GWS.m |= g.m | 0; else if (!GWS.d || g.d > GWS.d) { GWS.d = g.d; GWS.m = g.m | 0; } } }
{ const wa = walletApply; walletApply = function (w) { wa.apply(this, arguments); GWS.d = ''; GWS.m = 0; if (w && w.gw) GWS.ever = 1; gwSet(w && w.gw); if (w && w.kit && w.kit.race) raceBack(); }; }
/* THE RACE TRACK'S COINS: asked once when the wallet has car parts in it, said in one line when nothing else is going on */
function raceBack() { if (GWS.rb || typeof srv !== 'function') return; GWS.rb = 1; srv('raceback', {}).then(r => { const n = r && r.back | 0; if (n > 0) GWS.say = n; }, () => { setTimeout(() => { GWS.rb = 0; }, 60000); }); }
setInterval(() => { if (!GWS.say || scene !== scenes.town || !WL.me || WL.fading || document.querySelector('.modal.on')) return; wlSay('The race track is gone. You got ' + GWS.say.toLocaleString() + ' coins back for your car parts.'); wlSay.t && clearTimeout(wlSay.t); wlSay.t = setTimeout(() => $('#townToast').classList.remove('on'), 7000); sfx('coin'); GWS.say = 0; }, 900);

/* ---------- the wood ---------- */
const gwDist = (m, b) => Math.hypot(Math.max(b[0] - m.x, 0, m.x - b[2]), Math.max(b[1] - m.y, 0, m.y - b[3]));
function gwNear(m) { let n = -1, bd = 19, M = gwMask(); W_LOOT.forEach((b, i) => { if (M >> i & 1) return; const d = gwDist(m, b); if (d < bd) { bd = d; n = i; } }); return n; }
WDH.enter = () => { try { LABSTORE.setItem('m2_wood', '1'); } catch (e) {} GWS.seen = 1; };
window.woodSeen = () => { if (GWS.seen) return true; try { GWS.seen = LABSTORE.getItem('m2_wood') ? 1 : 0; } catch (e) {} return !!(GWS.seen || GWS.ever); };   // been there on this phone, or something was searched there once: then it has its name on the map
WDH.frame = (m, people, dt, t, H, img) => {
  const S = GWS.s; if (S) { m.x = S.x; m.y = S.y + (S.t < .95 && Math.sin(S.t * 26) > 0 ? 1 : 0); m.walk = false; m.path = []; m.dir = S.dir; }   // you stand and dig about in it
  view(img, m.x, m.y + (LAND ? 2 : 24), 190, {hi: true});
  if (WL.sel && WL.sel.loc === m.loc) { W3at(WL.sel.x, WL.sel.y); const q = Math.floor(t / 200) % 2; lx.strokeStyle = q ? '#ffd25e' : '#fff2a8'; lx.lineWidth = 1; lx.beginPath(); lx.ellipse(X(WL.sel.x) + .5, Y(WL.sel.y) + .5, 9 + q, 3 + q * .5, 0, 0, 7); lx.stroke(); }
  const hits = drawScene(people, null, img, typeof woodObjs === 'function' ? woodObjs(m, dt, t) : []); wlFx(dt, m.loc); drawPuffs(dt); wlCases(dt, m.loc);
  if (typeof plMarks === 'function') plMarks(t);
  gwSearch(dt, m);
  return hits;
};
/* the blossoms and the chests: they breathe, give off light and sparks, and turn to you and open a little when you come near */
function gwLoot(m, dt, t) { const M = gwMask(), S = GWS.s, L = GWS.end; if (L && (L.t += dt) > 1.6) GWS.end = null;
  W_AT.forEach(([x, y, k], i) => { if (Math.abs(x - m.x) > 250 || Math.abs(y - m.y) > 300) return; const q = S && S.i === i ? S : null, e = L && L.i === i && GWS.end ? L : null, off = !q && !e && M >> i & 1, d = Math.hypot(x - m.x, y - m.y), A = GWS.o[i] = (GWS.o[i] || 0) + ((d < 52 && !off ? 1 : 0) - (GWS.o[i] || 0)) * Math.min(1, dt * 7);
    const u = q ? Math.min(1, q.t) : 0, sh = q && q.t < .8 ? Math.sin(q.t * 46) * .09 : 0, n = t / 1000 + i * 1.7, key = 'gwl' + i;
    if (k === 'pod') { const f = off ? 'E' : e ? 4 : q ? u < .3 ? 1 : u < .55 ? 2 : u < .8 ? 3 : 4 : A > .5 ? 1 : 0;
      if (!P3.prop('gwpod' + f, x, y, 0, {key, hide: 1, a: i * .8 + (off ? 0 : Math.sin(n * .6) * .08), rol: off ? 0 : sh + Math.sin(n * 1.1) * .045, pit: off ? 0 : Math.cos(n * .9) * .03 + A * .05, s: off ? .96 : 1 + Math.sin(n * 2.2) * .022 + (e ? Math.max(0, .12 - e.t * .3) : 0)})) gwFlat(x, y, off, t); }
    else { const o = off ? 1 : e ? 1 : q ? u < .35 ? .1 : Math.min(1, .1 + (u - .35) * 1.6) : A * (.1 + .03 * Math.sin(n * 9)), g = 1.95 * o, D = 18, s = D * Math.cos(g) - D / 2, a = (i % 2 ? -.16 : .14) + sh * .5; 
      if (P3.prop(off ? 'gwboxE' : 'gwbox', x, y, 0, {key, hide: 1, a})) P3.prop('gwlid', x, y, 14, {key: key + 'l', hide: 1, a, pit: -g, off: [s * Math.sin(a), D * Math.sin(g), s * Math.cos(a)]}); else gwFlat(x, y, off, t); }
    if (off) return; const day = window.W3D && W3D.now() && W3D.now().H ? W3D.now().H.sky()[1] : 0, gl = (.62 - day * .3) + .14 * Math.sin(n * 2.2) + A * .2 + (q ? u * .5 : 0), C = k === 'pod' ? [255, 150, 168] : [255, 186, 110]; P3.mark('light', x, y + 3, 40 + A * 8, {h: k === 'pod' ? 16 : 10, a: gl, reach: 40, c: [C, C, C]});
    if (Math.random() < dt * (3.5 + A * 5)) P3.part(x + Math.random() * 22 - 11, y + Math.random() * 12 - 5, 6 + Math.random() * 20, {vy: 10 + Math.random() * 14, vx: Math.random() * 8 - 4, l: 1 + Math.random() * .9, s: Math.random() < .35 ? 2 : 1, em: 1, c: Math.random() < .5 ? C : [255, 236, 200]});
    /* a glint, now here, now there: a small cross of light */
    if ((GWS.gl[i] = (GWS.gl[i] == null ? Math.random() * 1.5 : GWS.gl[i]) - dt) < 0) { GWS.gl[i] = 1.1 + Math.random() * 1.3; const X = x + (Math.random() - .5) * 16, h = k === 'pod' ? 20 + Math.random() * 12 : 14 + Math.random() * 8; for (const [a, b, l] of [[0, 0, .42], [1, 0, .34], [-1, 0, .34], [0, 1, .34], [0, -1, .34], [2, 0, .24], [-2, 0, .24], [0, 2, .24], [0, -2, .24], [0, 3, .15], [0, -3, .15], [3, 0, .15], [-3, 0, .15]]) P3.part(X + a * 1.5, y + 12, h + b * 1.5, {l, s: a || b ? 1 : 2, em: 1, c: [255, 255, 246], bias: 14}); }
  }); }
/* without the 3D world: a plain bud on the flat picture */
function gwFlat(x, y, off, t) { const a = X(x), b = Y(y); lx.fillStyle = off ? '#806a80' : Math.floor(t / 400) % 2 ? '#f8729c' : '#e0447e'; lx.fillRect(a - 6, b - 14, 12, 14); lx.fillStyle = off ? '#9a8496' : '#ffd888'; lx.fillRect(a - 3, b - 11, 6, 6); }
function woodObjs(m, dt, t) { gwLoot(m, dt, t); return []; }   // the rest stands in the 3D place. Whoever adds something (the creatures, the mystic) puts it in by wrapping this, as wild.js does with forestObjs
WDH.joy = (m, J) => { if (!GWS.s && J.x < -.5 && m.x < W_OUT.x + 14 && m.y > W_OUT.y0 && m.y < W_OUT.y1) wlDoor(SOUTH); return true; };   // back along the path. (never fall through to the town-building door check)
WDH.tap = (e, m, x, y) => {
  if (GWS.s) return true; if (m.seat) { wlUp(m); return true; }
  if (x < W_OUT.x + 24 && y > W_OUT.y0 - 8 && y < W_OUT.y1 + 8) { wlGo(m, W_OUT.x + 4, (W_OUT.y0 + W_OUT.y1) / 2, () => wlDoor(SOUTH)); return true; }
  const M = gwMask(), i = W_LOOT.findIndex((b, k) => !(M >> k & 1) && x > b[0] - 4 && x < b[2] + 4 && y > b[1] - b[4] && y < b[3] + 3);
  if (i >= 0) { const b = W_LOOT[i], cx = (b[0] + b[2]) / 2, cy = (b[1] + b[3]) / 2; let best = null, bd = 1e9; for (const [a, c] of [[cx, b[3] + 9], [b[0] - 10, cy + 4], [b[2] + 10, cy + 4], [b[0] - 9, b[3] + 7], [b[2] + 9, b[3] + 7], [cx, b[1] - 7]]) { if (!wlOk(WOOD, a, c)) continue; const d = Math.hypot(a - m.x, c - m.y) + (a === cx ? 40 : 0); if (d < bd) { bd = d; best = [a, c]; } }
    if (best) { wlGo(m, best[0], best[1], () => { if (gwNear(m) === i) gwGo(i); }); return true; } }
  wlGo(m, x, y + 6); holdWalk(e, scenes.town, (x, y) => { const m = WL.me; if (m.loc === WOOD && !m.ko && !GWS.s) wlGo(m, x, y + 6); });
  return true;
};

/* ---------- searching ---------- */
function gwGo(i) { const m = WL.me; if (i == null) i = m ? gwNear(m) : -1; if (i < 0 || GWS.s || !m || m.loc !== WOOD || m.ko || WL.fading) return;
  const b = W_LOOT[i], cx = (b[0] + b[2]) / 2, cy = (b[1] + b[3]) / 2, S = GWS.s = {i, t: 0, n: 0, x: Math.round(m.x), y: Math.round(m.y), dir: dirFrom(cx - m.x, cy - m.y)}; WL.sel = null; wlMenu(); m.path = []; m.todo = null; if (m.act) m.act = null;
  const at = [[0, 12], [-14, 8], [14, 8], [-16, 0], [16, 0]].map(o => [S.x + o[0], S.y + o[1]]).find(p => wlOk(WOOD, p[0], p[1]) && gwDist({x: p[0], y: p[1]}, b) > 3) || [S.x, S.y];
  srv('wood', {i, wd: window.DROPS ? DROPS.world() : '', x: at[0], y: at[1]}).then(r => { S.r = r || {}; }, e => { S.e = e; }); }
function gwSearch(dt, m) { const btn = $('#woodBtn'), S = GWS.s; rndShow(btn, !S && !m.ko && !m.seat && !WL.fading && gwNear(m) >= 0 && !document.querySelector('.modal.on')); if (!S) return; S.t += dt;
  const b = W_LOOT[S.i], cx = (b[0] + b[2]) / 2, cy = (b[1] + b[3]) / 2, C = W_BITS[b[5]], fx = Math.max(b[0] + 3, Math.min(b[2] - 3, m.x)), fy = Math.max(b[1], Math.min(b[3], m.y));
  if (S.n < 4 && S.t > .06 + S.n * .24) { S.n++; sfx(b[5] === 'pod' ? 'gwpetal' : S.n === 2 ? 'gwlid' : 'rummage'); if (window.P3) for (let k = 0; k < 7; k++) { const q = Math.random() * 6.283, v = 12 + Math.random() * 26; P3.part(fx + Math.random() * 10 - 5, fy + 2, b[4] * (.6 + Math.random() * .6), {vx: Math.cos(q) * v, vz: Math.sin(q) * v, vy: 34 + Math.random() * 46, g: 170, l: .55 + Math.random() * .3, s: Math.random() < .35 ? 2 : 1, b: 1, c: C[Math.random() * 3 | 0]}); } }
  if (S.t < 1 || !S.r && !S.e && S.t < 12) return; GWS.s = null; if (S.r) GWS.end = {i: S.i, t: 0}; m.y = S.y;
  if (!S.r) { if (S.e && /searched this/.test(S.e.message)) { GWS.d = dayKey(); GWS.m |= 1 << S.i; } wlSay(S.e ? S.e.message : 'No connection. Try again.', 'bad'); return; }
  gwSet(S.r.gw); if (window.P3) P3.burst(cx, cy + 2, b[4] * .7, 26, {c: [...C, [255, 244, 212]], v: 46, up: 96, l: .9, g: 150, em: 1});
  if (S.r.k === 'coins') { sfx('coin'); headSay(m, `${ic('coin', 2)} <b>+${S.r.n}</b>`, {t: 2.4, cls: 'res'}); }
  else if (S.r.id && S.r.drop && window.DROPS) { DROPS.add(S.r.id, S.r.drop, fx, fy - b[4]); sfx(S.r.k === 'pt_eye' ? 'pt_rare' : /^pt_/.test(S.r.k) ? 'pt_pop' : 'logs'); } }
SFX.gwpetal = () => { hiss(.12, {vol: .045, bp: 2600 + Math.random() * 1600}); const f = [587.3, 740, 880, 1174.7][(GWS.s ? GWS.s.n : 1) - 1] || 880; tone(f, .28, {type: 'sine', vol: .05, at: .02}); tone(f * 2, .2, {type: 'sine', vol: .018, at: .05}); };
SFX.gwlid = () => { tone(190, .22, {type: 'sawtooth', vol: .018, to: 260, at: .02}); hiss(.16, {vol: .05, bp: 900}); tone(988, .3, {type: 'sine', vol: .03, at: .2}); };
SFX.rummage = () => { hiss(.09, {vol: .07, bp: 1500 + Math.random() * 1400}); hiss(.07, {vol: .05, bp: 3600 + Math.random() * 1200, at: .05}); tone(150 + Math.random() * 60, .05, {type: 'triangle', vol: .05, to: 90, at: .02}); };
{ const b = rndBtn('woodBtn', 'use', 'Search'); b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); gwGo(); });
  setInterval(() => { if (b.classList.contains('on') && (scene !== scenes.town || !WL.me || WL.me.loc !== WOOD)) b.classList.remove('on'); }, 400); }

/* ---------- what you hear: birds by day, soft glass notes at night, and a low shine round the biggest mushroom (the temple's: temple.js) ---------- */
setInterval(() => {
  const m = WL.me, c = SND.ctx, on = SND.on && !!c && scene === scenes.town && !!m && m.loc === WOOD && !WL.fading, night = on && !!(window.gameClock && gameClock().night);
  const lv = night ? Math.pow(clamp(1 - Math.hypot(m.x - 690, m.y - 436) / 190, 0, 1), 1.3) : 0;
  if (lv > 0 && !GWS.sh && typeof shimmerOn === 'function') GWS.sh = shimmerOn();
  if (GWS.sh) { if (!night) { ambEnd(GWS.sh, .3); GWS.sh = null; } else GWS.sh.g.gain.setTargetAtTime(GWS.sh.k * lv * .14, c.currentTime, .4); }
  if (!on || document.querySelector('.modal.on') || (GWS.chirp -= .2) > 0) return;
  if (night) { GWS.chirp = 1.6 + Math.random() * 3.4; if (typeof tTone === 'function') { const N = [587.3, 659.3, 784, 880, 987.8, 1174.7], a = N[Math.random() * 6 | 0]; tTone(a, 1.6, {vol: .018, wet: .9}); if (Math.random() < .6) tTone(a * 1.5, 1.3, {vol: .011, wet: .9, at: .22}); } }
  else { GWS.chirp = 1.2 + Math.random() * 4; const f = 2100 + Math.random() * 1500, n = 2 + Math.random() * 3 | 0, v = .012 + Math.random() * .014; for (let i = 0; i < n; i++) tone(f * (1 + (i % 2) * .12), .06, {type: 'sine', vol: v, to: f * (1.25 - (i % 2) * .3), at: i * .11}); }
}, 200);
