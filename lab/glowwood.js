/* ================= THE GLOWWOOD (2 Jan 2027) =================
   His words: "we're going to completely remove the racetrack. If we can make this another section of the world ... maybe it's a forest, maybe it's a looting area, or maybe if this is a zone that can lead to the mystical hut."
   Out of the South's east side, where the road to the race track was, a path goes into an old wood that lights itself: green with shafts of sun by day, violet with golden mushrooms from dusk on. Loc 106: the race track's old
   number (halls are numbered by their place in HALLS and those numbers are in people's saves), so a save that slept at the track wakes up here.
   THE PLACE: island/place-wood.js + island/wood.json/png, made by mafia2-art/town3d/make_wood.py. Without 3D: assets/wood/ground.webp and walk.png, from the same maker.
   TEN THINGS TO SEARCH (W_LOOT), each once a day: stand by one and the hand button shows. A short rummage, then it pops out. THE SERVER decides and pays (op wood: functions/wood.js); what was searched looks searched until the
   next day (the same day as the daily coins: midnight in Sydney).
   FOR THE OTHERS: WOOD_CLEAR = the round clearing at the end, kept empty for the mystic's hut. WOOD_SPAWN = good places for creatures at night. WOOD_SAFE = where none may come.
   ALSO HERE: the coins for the race car parts come back (op raceback: functions/race.js). */
const WOOD_NAME = 'The Glowwood';

/* ---------- the place ---------- */
const WOOD = 100 + HALLS.length;   // 106: loaded after south.js and before forest.js, so nobody's number moves
HALLS.push({k: 'wood', name: WOOD_NAME, step: 'grass', door: [-999, -999], spawn: [40, 604, 'right'], out: true, spots: [], hint: '\u00a0', exit: SOUTH, get back() { return HALLS[SOUTH - 100].back; }});
const WDH = HALLS[WOOD - 100];
const W_OUT = {x: 10, y0: 572, y1: 636};                       // the way back to the South, off the left edge
const WOOD_CLEAR = {x: 604, y: 160, rx: 106, ry: 86, door: [604, 214]};   // the clearing: its middle, how wide and how deep, and where the path arrives
const WOOD_SPAWN = [[112, 428], [164, 304], [180, 236], [344, 212], [408, 208], [388, 576], [432, 668], [560, 636], [668, 628], [736, 592], [660, 408], [320, 636], [200, 688]];
const WOOD_SAFE = [{x: 604, y: 180, r: 150, n: 'the clearing'}, {x: 40, y: 604, r: 110, n: 'the entry'}];
/* what can be searched: [x0, y0, x1, y1] on the ground, its middle height, the colour of what flies up. The place in the list = the bit in wallet.gw.m and the row in functions/wood.js */
const W_LOOT = [[48, 384, 96, 432, 12, 'moss'], [192, 256, 240, 272, 12, 'bark'], [208, 160, 240, 176, 26, 'twig'], [128, 112, 176, 160, 14, 'moss'], [448, 480, 496, 528, 12, 'bark'],
  [400, 672, 448, 720, 12, 'cloth'], [320, 592, 384, 624, 10, 'cloth'], [544, 592, 576, 640, 12, 'twig'], [688, 672, 720, 704, 14, 'moss'], [736, 464, 784, 496, 12, 'moss']];
const W_BITS = {moss: [[96, 138, 64], [66, 104, 58], [255, 174, 52]], bark: [[150, 104, 66], [108, 72, 50], [206, 160, 104]], twig: [[176, 132, 82], [126, 90, 58], [226, 206, 160]], cloth: [[126, 92, 170], [176, 150, 210], [214, 186, 130]]};
const GWS = {ever: 0, d: '', m: 0, s: null, out: {}, sh: null, chirp: 2, was: 0};

/* ---------- pictures ---------- */
function woodLoad() { return Promise.all([load('hall/wood', 'assets/wood/ground.webp').catch(() => {}), load('gwwalk', 'assets/wood/walk.png').catch(() => {})]).then(woodMask); }
function woodMask() { const g = IMG.gwwalk; if (!g) return; IMG['hallw/wood'] = maskCanvas(g.width, g.height, null, [], g); WDH.g = null; }
window.wood3 = () => W3D.use('wood', {t: 'wood', ...W3D.at2(0, 224), add: () => [[40, 604]],
  before(f) { if (!f.gw) f.gw = f.el.contentWindow.eval('HERE_'); const m = gwMask() & ~(GWS.s ? 1 << GWS.s.i : 0); if (f.gwm !== m) { f.gwm = m; f.gw.game(W_LOOT.map((_, i) => m >> i & 1)); } }});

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
function woodObjs(m, dt, t) { return []; }   // everything here stands in the 3D place. Whoever adds something (the creatures, the mystic) puts it in by wrapping this, as wild.js does with forestObjs
WDH.joy = (m, J) => { if (!GWS.s && J.x < -.5 && m.x < W_OUT.x + 14 && m.y > W_OUT.y0 && m.y < W_OUT.y1) wlDoor(SOUTH); return true; };   // back along the path. (never fall through to the town-building door check)
WDH.tap = (e, m, x, y) => {
  if (GWS.s) return true; if (m.seat) { wlUp(m); return true; }
  if (x < W_OUT.x + 24 && y > W_OUT.y0 - 8 && y < W_OUT.y1 + 8) { wlGo(m, W_OUT.x + 4, (W_OUT.y0 + W_OUT.y1) / 2, () => wlDoor(SOUTH)); return true; }
  const M = gwMask(), i = W_LOOT.findIndex((b, k) => !(M >> k & 1) && x > b[0] - 4 && x < b[2] + 4 && y > b[1] - b[4] && y < b[3] + 3);
  if (i >= 0) { const b = W_LOOT[i], cx = (b[0] + b[2]) / 2, cy = (b[1] + b[3]) / 2; let best = null, bd = 1e9; for (const [a, c] of [[cx, b[3] + 9], [b[0] - 10, cy + 4], [b[2] + 10, cy + 4], [b[0] - 9, b[3] + 7], [b[2] + 9, b[3] + 7], [cx, b[1] - 7]]) { if (!wlOk(WOOD, a, c)) continue; const d = Math.hypot(a - m.x, c - m.y); if (d < bd) { bd = d; best = [a, c]; } }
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
  if (S.n < 4 && S.t > .06 + S.n * .24) { S.n++; sfx('rummage'); if (window.P3) for (let k = 0; k < 7; k++) { const q = Math.random() * 6.283, v = 12 + Math.random() * 26; P3.part(fx + Math.random() * 10 - 5, fy + 2, b[4] * (.6 + Math.random() * .6), {vx: Math.cos(q) * v, vz: Math.sin(q) * v, vy: 34 + Math.random() * 46, g: 170, l: .55 + Math.random() * .3, s: Math.random() < .35 ? 2 : 1, b: 1, c: C[Math.random() * 3 | 0]}); } }
  if (S.t < 1 || !S.r && !S.e && S.t < 12) return; GWS.s = null; m.y = S.y;
  if (!S.r) { if (S.e && /searched this/.test(S.e.message)) { GWS.d = dayKey(); GWS.m |= 1 << S.i; } wlSay(S.e ? S.e.message : 'No connection. Try again.', 'bad'); return; }
  gwSet(S.r.gw); if (window.P3) P3.burst(fx, fy + 2, b[4] + 6, 12, {c: [[255, 174, 52], [255, 226, 160]], v: 34, up: 70, l: .6, em: 1});
  if (S.r.k === 'coins') { sfx('coin'); headSay(m, `${ic('coin', 2)} <b>+${S.r.n}</b>`, {t: 2.4, cls: 'res'}); }
  else if (S.r.id && S.r.drop && window.DROPS) { DROPS.add(S.r.id, S.r.drop, fx, fy - b[4]); sfx(S.r.k === 'pt_eye' ? 'pt_rare' : /^pt_/.test(S.r.k) ? 'pt_pop' : 'logs'); } }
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
