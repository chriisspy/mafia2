/* ================= BRINEKIN DEEP: THE PRINCE'S TRIAL, THE SUNKEN HALL, THE BRINEKIN LANTERN (2 Dec 2026, World Update 3, batch 5) =================
   The quest (wallet.pq, functions/pirate.js + kraken.js + deep.js): at pq 11 The Reckoning is launched, goal "Sail for the fog". Before the fog the player
   needs three things from three islands, in any order (wallet.b5 = {ghost, lantern, map}; reef.js and smug.js set the other two). This file is the lantern.
     AT SEA     a great ring of moss-covered stone pillars (sprite stacks) and purple coral round a glowing lagoon, far east (deep.json isle, sea.js seaAddIsle).
                Sail into the ring (any boat; The Reckoning only fits its mouth): the lagoon glows, PRINCE KORAL rises in it (kraken.js's own front bake,
                faded up from the depths, water pouring off him), and speaks (tap). Then the lagoon takes you down: THE SUNKEN HALL.
     THE HALL   a Brinekin temple under the sea (assets/deep/hall.png, its walk mask ours: tools/make_deep.py ROOMS). Dark, shafts of light from above,
                kelp, bubbles, fish shadows. THE TRIAL, taught by the hall itself, no words:
                  the entry     a pearl glows on a clam-shell pedestal in the shaft of light you came down in. Walk to it and it is yours: it floats over you
                                and lights the dark round you. The first cold brazier is right there: carry the pearl to it and it burns.
                  the door      the great hall's back wall: a stone door with four dark sockets. Each brazier lit lights one.
                  the gallery   (west) long and dark. The pearl dims in the dark (its circle of light shrinks) and fills again in any light. ROT CRAWLERS
                                lurk there: slow purple-black blobs. Light makes them recoil; out of it they creep up, swell (their eyes flare, a hiss) and
                                lunge: a hit knocks you back and dims the pearl. Three crystal lamps light as you pass with the pearl: stepping stones. Brazier 2.
                  the mirrors   (east) THE LIGHT PUZZLE (2 Dec, his note: "make it a hard puzzle of trying to connect the lights together"). A sunbeam
                                strikes a crystal prism, which throws a beam east across a lattice (DPZ: 4 x 7 cells) of seven crystal mirrors on stone pivots,
                                three light-stones and a fallen pillar's stump. Tap a mirror (or stand by it and press the round turn button) to turn it an
                                eighth: '-' lets a beam running along it pass and stops one striking it flat, '\' and '/' turn it. The beam is traced live.
                                Lead it through all three stones and into brazier 3's crystal bowl (cell 0,6): it catches, the stones blaze, a lance of light
                                burns the ROT NEST that seals the north passage (two crawlers flee out of it). Unique way, 8 turns at the least (two mirrors are
                                decoys); proved by tools/../scratchpad solver, see the report. A one-time whisper the first time you walk in (m2_dp_hint).
                  the north     dark, crawlers, two lamps, brazier 4.
                  the sanctum   all four burn: the door sinks into the floor. THE BRINEKIN LANTERN (a sprite stack: stone frame, moss, a purple flame)
                                turns slowly over a stone altar. Walk up to it: the hall lights up, the carvings glow, a choir-like chord; YOU GOT.
     BACK UP    you rise into your boat in the lagoon; Koral once more, then he sinks. The lantern is MOUNTED ON THE RECKONING'S BOW (drawn here, wrapping
                VES.blight.over; window.b5Has('lantern') says so for anyone else).
   THE SERVER: functions/deep.js (dpStart, dpLantern: b5.lantern = 1, and pq 11 -> 12 when ghost, lantern and map are all set, in one transaction).
   In the lab on this computer dpLocal stands in (localStorage m2lab_b5 {ghost, lantern, map}, shared with the other two islands: read-modify-write;
   m2lab_deep {t}; the quest step stays in m2lab_pirate).
   THE LAB: the Sea menu, "Deep: arrive", "Deep: sunken hall", "Deep: mirror room", "Deep: sanctum", "Deep: reset". Frame cost: window.dpCost().
   window.dpPz (lab only): {trace, set(states), solve()} for checking the puzzle. */

const DEEP = 100 + HALLS.length;
HALLS.push({k: 'deep', name: 'The Sunken Hall', door: [-999, -999], spawn: [288, 652, 'back'], spots: [], hint: ' ', back: [JETTY[0] - 22, JETTY[1]]});
const DPH = HALLS[DEEP - 100];
DPH.g = new Uint8Array(1); DPH.m = new Uint8Array(1); DPH.w = 1; DPH.h = 1; DPH.gs = 4; DPH.gw = 1; DPH.gh = 1;   // (nothing to walk on until its pictures are in)
Object.defineProperty(DPH, 'step', {get: () => 'stone', configurable: true});
const DPN = {min: 60,                             // s from dpStart to dpLantern (functions/deep.js MIN_MS)
  drain: .2, fill: .75, r0: 20, r1: 34,           // the pearl: its charge drains a second in the dark, fills in light; its light's radius = r0 + r1 x charge
  cSense: 92, cWander: 8, cStalk: 15, cFlee: 28, cTele: .8, cLunge: 90, cLungeT: .45, cReach: 36, cHit: 9, cStun: 1.5,   // the crawlers
  knock: 22, stag: .45, dim: .35, dark: .8, partsCap: 40, bubCap: 26};
const KORAL_RISE = ['You crossed half the sea to find us, young one.', 'The rot that Blight carries is not his own. It is ours.', 'An old Brinekin poison, sealed away beneath the sea long ago.',
  'The fog round his island is its breath. No cannon can cut it.', 'Only the light of the Deep burns it away.', 'To carry that light, you must pass the trial of my people.'];
const KORAL_AFTER = ['The Deep has chosen you.', 'Carry it on your bow. Where it shines, the fog cannot stand.', 'Go. My father and I will be watching.'];
const DP = {J: null, art: null, ok: false, A: null, ret: null, H: null, cost: {n: 0, ms: 0, max: 0}, seen: false, B5: {}, busy: false, dk: null, st: {}, parts: [], bub: [], bubT: 0, fish: [], kelp: null, lantOk: false};
try { DP.seen = localStorage.getItem('m2_dp_seen') === '1'; } catch (e) {}
const dpLab = () => typeof LABLOCAL !== 'undefined' && LABLOCAL;
const dpS = () => (typeof PQ !== 'undefined' ? PQ.s | 0 : 0);
const dpR = (a, b) => a + Math.random() * (b - a);
const dpV = f => f + '?v=' + (typeof av === 'function' ? av(f) : BUILD);

/* ---------- the three things (shared with reef.js / smug.js: the same contract) ---------- */
const dpB5L = () => { try { return JSON.parse(localStorage.getItem('m2lab_b5') || 'null') || {}; } catch (e) { return {}; } };
const dpB5Set = (k, v) => { const o = dpB5L(); if (v) o[k] = 1; else delete o[k]; try { localStorage.setItem('m2lab_b5', JSON.stringify(o)); } catch (e) {} return o; };   // read-modify-write: never replace it
if (typeof window.b5Has !== 'function') window.b5Has = k => !!(dpLab() ? dpB5L()[k] : (window.B5W || {})[k]);
{ const wa = walletApply; walletApply = function (w) { wa(w); if (dpLab()) return; window.B5W = Object.assign({}, w && w.b5); }; }
const dpHasLantern = () => !!window.b5Has('lantern');

/* ---------- the server (functions/deep.js), or this computer standing in for it in the lab ---------- */
function dpLocal(op) { const bad = m => { throw new Error(m); }, s = PQL.s | 0; let D = {}; try { D = JSON.parse(localStorage.getItem('m2lab_deep') || 'null') || {}; } catch (e) {}
  if (op === 'dpStart') { if (s < 11) bad('Not yet.'); D.t = Date.now(); try { localStorage.setItem('m2lab_deep', JSON.stringify(D)); } catch (e) {} return {s}; }
  if (op === 'dpLantern') { if (s < 11) bad('Not yet.'); let B = dpB5L(); const got = !B.lantern; if (got) { if (Date.now() - (+D.t || 0) < DPN.min * 1000) bad('Too quick.'); B = dpB5Set('lantern', 1); }
    if ((PQL.s | 0) === 11 && B.ghost && B.lantern && B.map) { PQL.s = 12; pqSave(); }
    return {s: PQL.s | 0, b5: B, got}; }
  bad('Unknown action.'); }
const dpOp = op => dpLab() ? Promise.resolve().then(() => dpLocal(op)) : srv(op, {});

/* ---------- sounds: the game's own synth ---------- */
const dpH = (d, o) => (typeof seaHiss === 'function' ? seaHiss(d, o) : hiss(Math.min(d, 1), o));
SFX.dp_glow = () => { [392, 494, 587, 740].forEach((f, i) => tone(f, 2.4, {type: 'sine', vol: .028, at: i * .3, vib: [5, 3]})); tone(98, 4, {type: 'triangle', vol: .05}); dpH(3, {vol: .03, hp: 4000, att: 1.2}); };
SFX.dp_pick = () => { [784, 988, 1319].forEach((f, i) => tone(f, .5, {type: 'sine', vol: .05, at: i * .07})); dpH(.5, {vol: .03, hp: 3500, att: .1}); };
SFX.dp_fire = () => { dpH(1.1, {vol: .16, lp: 900, att: .02}); tone(70, .7, {type: 'triangle', vol: .14, to: 120}); [523, 659, 784].forEach((f, i) => tone(f, 1.4, {type: 'sine', vol: .035, at: .15 + i * .12, vib: [5, 3]})); };
SFX.dp_lamp = () => { tone(1175, .35, {type: 'sine', vol: .045}); tone(1568, .3, {type: 'sine', vol: .03, at: .06}); };
SFX.dp_turn = () => { dpH(.35, {vol: .08, bp: 600, att: .05}); tone(110, .3, {type: 'square', vol: .025, to: 90}); tone(880, .12, {type: 'sine', vol: .03, at: .28}); };
SFX.dp_hiss = () => { dpH(.5, {vol: .06, bp: 2600, att: .08}); tone(180, .35, {type: 'sawtooth', vol: .02, to: 120, vib: [18, 12]}); };
SFX.dp_lunge = () => { dpH(.3, {vol: .07, bp: 1400, att: .01}); tone(240, .2, {type: 'sawtooth', vol: .03, to: 90}); };
SFX.dp_hit = () => { tone(70, .35, {type: 'sine', vol: .22, to: 36}); dpH(.4, {vol: .12, lp: 700, att: .01}); tone(330, .18, {type: 'square', vol: .03, to: 140}); };
SFX.dp_burn = () => { dpH(.9, {vol: .12, hp: 1800, att: .02}); tone(520, .6, {type: 'sawtooth', vol: .03, to: 140, vib: [20, 30]}); };
SFX.dp_rumble = () => { tone(36, 3, {type: 'sawtooth', vol: .07, to: 44, vib: [6, 3]}); tone(55, 3, {type: 'triangle', vol: .14, to: 40}); dpH(3, {vol: .1, lp: 260, att: 1}); };
SFX.dp_choir = () => { const C = [130.8, 196, 261.6, 329.6, 392, 523.3, 659.3]; C.forEach((f, i) => { tone(f, 4.2, {type: 'sine', vol: .04, at: i * .09, vib: [5, 4]}); tone(f * 1.003, 4, {type: 'triangle', vol: .018, at: .2 + i * .09, vib: [4.5, 5]}); });
  dpH(4, {vol: .04, bp: 900, att: 1.4}); dpH(3, {vol: .025, bp: 1800, at: .4, att: 1.2}); };
SFX.dp_drone = () => { tone(49, 5, {type: 'sine', vol: .05, to: 47}); tone(73.4, 5, {type: 'triangle', vol: .018, vib: [2, 2]}); dpH(5, {vol: .025, lp: 300, att: 2}); };
SFX.dp_bubble = () => { for (let i = 0; i < 3; i++) tone(300 + Math.random() * 300, .06, {type: 'sine', vol: .018, to: 600 + Math.random() * 300, at: i * .08}); };
SFX.dp_pour = () => { dpH(3, {vol: .08, lp: 1600, att: .4}); dpH(3, {vol: .04, bp: 600, att: .3}); };

/* ---------- start: one small json (the island at sea, the hall's rooms and spots). Pictures wait until you are near ---------- */
function deepLoad() { if (typeof OC === 'undefined' || !OC.J) return Promise.resolve();
  return fetch(dpV('assets/deep/deep.json')).then(r => r.json()).then(J => { DP.J = J; const I = J.isle; I.dir = 'assets/deep/'; I.sheet = 'deep/props'; seaAddIsle('deep', I);
    STACK.dp_lantern = {s: J.lantern.s, n: J.lantern.n, squash: .55, hover: 0, ground: 1, px: 1, rows: 1}; setTimeout(() => { try { if (typeof PQ !== 'undefined' && PQ.s >= 9) dpLantArt(); } catch (e) {} }, 4000);   // (its picture is in the Quest list too, wherever you are)
    dpWrap(); }).catch(e => console.warn('deep', e)); }
window.deepLoad = deepLoad;
const dpIsle = () => DP.J && OC.J.isles.deep;
const dpLag = () => { const I = dpIsle(), L = I.lagoon; return [I.x + L[0], I.y + L[1], L[2]]; };

/* ---------- pictures: the hall's when you sail near the ring (or the lab sends you in); Koral is kraken.js's (krArt) ---------- */
function dpArt() { if (DP.art) return DP.art; const L = (k, f) => IMG[k] ? 0 : load(k, 'assets/deep/' + f);
  return DP.art = Promise.all([L('hall/deep', 'hall.png'), L('hallw/deep', 'hall-walk.png'), L('dp/hprops', 'hall-props.png'), L('stack/dp_lantern', 'lantern.png'), typeof krArt === 'function' ? krArt() : 0])
    .then(() => { delete DPH.g; hallGrid(DPH); DP.base = DPH.m.slice(); const R = DP.J.hall.rects, P = IMG['dp/hprops']; DP.pic = {}; for (const k in R) DP.pic[k] = seaCut(P, R[k]); DP.ok = true; })
    .catch(e => { DP.art = null; console.warn('deep art', e); throw e; }); }
function dpLantArt() { if (DP.lantOk || DP.lantAsk) return; DP.lantAsk = true; (IMG['stack/dp_lantern'] ? Promise.resolve() : load('stack/dp_lantern', 'assets/deep/lantern.png')).then(() => { DP.lantOk = true; }, () => { DP.lantAsk = false; }); }

/* ================= AT SEA: the ring, Koral, the way down ================= */
// the bow of whatever you sail: the point that sails into the ring
function dpBow(B) { const V = ves(B); return [B.x + Math.cos(B.a) * V.bow * .8, B.y + Math.sin(B.a) * V.bow * .8 * SEA_DSQ]; }
function dpWatch(m, dt) { const I = dpIsle(); if (!I || !OC.J) return; const L = dpLag(), d = Math.hypot(m.x - L[0], m.y - L[1]);
  if (d < 900 && !DP.art && dpS() >= 11 && !dpHasLantern()) dpArt().catch(() => {});
  if (d < 240 && OC.sail) seaFound(I);
  if (dpS() >= 11 && dpHasLantern() && !DP.lantOk) dpLantArt();
  if (DP.A || !OC.sail || seaBusy() || WL.fading || m.ko || dpS() < 11 || dpHasLantern() || !DP.ok || !(typeof KRA !== 'undefined' && KRA.ok) || performance.now() < (DP.noAuto || 0)) return;
  if ((typeof nvFight === 'function' && nvFight()) || (typeof SMG !== 'undefined' && SMG.duel)) return;   // (never in the middle of a fight: it took you down with Isla's guns still on you)
  const b = dpBow(OC.boat); if (Math.hypot(b[0] - L[0], b[1] - L[1]) < L[2] + (sea3() ? 77 : 62)) dpRiseStart(); }   // (3D: from the north west the bow stops short of it at the rocks, and nothing happened)
function dpRiseStart(after) { const m = WL.me, B = OC.boat; DP.ks = {}; DP.kt = 0; DP.A = {ph: after ? 'after' : DP.seen ? 'pull' : 'glow', t: 0, up: 0, li: -1, ring: 0}; m.path = []; m.todo = null; m.walk = false; OC.tgt = null; OC.auto = null;
  hallBars(true); sfx('dp_glow'); if (typeof music === 'function') music(null); }
function dpSeaTick(dt) { const A = DP.A; if (!A) return; A.t += dt; const T = A.t;
  if (A.ph === 'glow') { if (T > 2.4) { A.ph = 'rise'; A.t = 0; sfx('kr_surge'); } }
  else if (A.ph === 'rise' || A.ph === 'after') { const D = A.ph === 'after' ? 2.6 : 6.4, s0 = A.ph === 'after' ? .2 : 1.6;
    A.up = ease(ramp(T, s0 + (A.ph === 'after' ? 0 : 1.2), D)); if (T > s0 + 1.3 && !A.pour) { A.pour = 1; sfx('kr_rise'); sfx('dp_pour'); }
    if (T > D + .4 && A.li < 0) { A.li = 0; A.L = A.ph === 'after' ? KORAL_AFTER : KORAL_RISE; sayLine(A.L[0], 'koral'); sfx('pip'); } }
  else if (A.ph === 'sink') { A.up = 1 - ease(ramp(T, .2, 2.6)); if (T > 2.8) { if (A.next === 'down') { A.ph = 'pull'; A.t = 0; } else dpSeaEnd(); } }
  else if (A.ph === 'pull') { A.up = 0; if (T > 2.2 && !A.go) { A.go = true; dpDescend(); } }
  DP.shk = A.ph === 'rise' ? .6 * ramp(T, 1.2, 2) * (1 - ramp(T, 5.6, 6.4)) : A.ph === 'pull' ? ramp(T, .4, 2) * 1.4 : 0;
  OC.shx = Math.round((Math.random() * 2 - 1) * DP.shk); OC.shy = Math.round((Math.random() * 2 - 1) * DP.shk * .6); }
function dpSeaNext() { const A = DP.A; if (!A || A.li < 0 || !A.L) return; if (sayTyping()) { sayFinish(); return; } if (++A.li < A.L.length) { sayLine(A.L[A.li], 'koral'); sfx('pip'); return; }
  sayOff(); const after = A.ph === 'after'; A.ph = 'sink'; A.t = 0; A.li = -1; A.next = after ? 'end' : 'down'; sfx('kr_surge');
  if (!after && !DP.seen) { DP.seen = true; try { localStorage.setItem('m2_dp_seen', '1'); } catch (e) {} } }
function dpSeaEnd() { DP.A = null; OC.shx = OC.shy = 0; hallBars(false); sayOff(); DP.noAuto = performance.now() + 4000; }
// down into the hall: the lagoon takes you (the server's clock starts), and you come down a shaft of light into the entry
function dpDescend() { const m = WL.me, B = OC.boat; DP.ret = {B, x: B.x, y: B.y, a: B.a, mine: OC.mine.at, mo: B.at};
  ldWait(dpOp('dpStart').then(() => dpArt()), {full: true, max: 40000}).then(() => { DP.A = null; OC.shx = OC.shy = 0; hallBars(false); WL.fading = false; wlDoor(DEEP); },
    e => { dpSeaEnd(); wlSay(ldWhy(e, 'The Deep will not open. Try again.'), 'bad'); }); }
// Koral in the lagoon, as a thing in the scene (sorted by the lagoon's middle: the pillars in front of him are in front of him)
function dpKoralObj(out, t) { if (sea3() && window.DP3) return DP3.koral(out, t); const A = DP.A, L = dpLag(); if (!A || typeof KRA === 'undefined' || !KRA.ok) return; const tt = t / 1000;
  const gl = A.ph === 'glow' ? ramp(A.t, 0, 2) : A.ph === 'pull' ? 1 + ramp(A.t, 0, 2) : 1;
  out.push({img: SEA_BLANK, x: 0, y: 0, base: L[1] - 6, after() { const cx = X(L[0]), wl = Y(L[1]);
    // the lagoon glows from below; rings spread from its middle
    lights([[L[0], L[1], 52 * gl, '150,70,255', .26 * Math.min(1.4, gl), 3], [L[0], L[1], 16 * gl, '230,190,255', .22 * Math.min(1.4, gl), 4]], t);
    for (let i = 0; i < 4; i++) { const u = (A.t * (A.ph === 'pull' ? 1.6 : .7) - i * .6) % 2.4 / 2.4; if (u < 0) continue; krRipple(cx, wl, 6 + u * (L[2] - 12), '#efe4ff', (1 - u) * .7); }
    if (A.ph === 'pull') { lx.globalAlpha = .7 * ramp(A.t, 0, 1.6); lx.fillStyle = '#f4ecff'; for (let i = 0; i < 40; i++) { const a = i / 40 * TAU2 + A.t * 3, r = (L[2] - 8) * (1 - ((A.t * .9 + i * .13) % 1)); lx.fillRect(Math.round(cx + Math.cos(a) * r), Math.round(wl + Math.sin(a) * r * .5), 2, 1); } lx.globalAlpha = 1; }
    if (A.ph === 'glow' || A.ph === 'pull') return; const KK = typeof krKoral === 'function' ? krKoral('idle') : null; if (!KK) return; const im = KK.im, F = KK.F;   // (3 Dec: his 8-direction drawn art, facing you, not the stack baked from the front)
    const rp = A.ph === 'rise' ? A.t : A.ph === 'after' ? A.t + 2 : 9, gone = A.ph === 'sink' ? 1 - ramp(A.t, 1.4, 2.8) : 1, fin = ease(ramp(rp, .1, 2.6)) * gone, clear = ramp(rp, .8, 3.4);
    const up = A.up, sw = Math.round(Math.sin(tt * .9) * 1.4 * up), bob = Math.round(Math.sin(tt * 1.3) * 1.5 * up), x0 = Math.round(cx - F.ax + sw), deep = Math.round((1 - fin) * 18);
    const top = Math.round(wl - F.gy - 12 + (1 - up) * (F.h + 8) + deep + bob), RD = Math.round(lerp(120, 40, up) / 8) * 8;
    // (2 Dec, his note: a real wavy water line and splash, not a flat line) kraken.js's own krKoralSea: the swell, white water round him, the burst, the
    // pour. Clipped to the lagoon's water and everything above the water line: under the surface he is only ever seen through the lagoon, never over its rocks
    const pour = A.ph === 'sink' ? .5 : up < 1 ? 1 : Math.max(0, 1 - (A.t - 7) / 1.8), dt = DP.kt ? Math.min(.05, (t - DP.kt) / 1000) : .016; DP.kt = t;
    lx.save(); lx.beginPath(); lx.ellipse(cx, wl, L[2] - 3, L[2] - 3, 0, 0, TAU2); lx.rect(0, 0, cam.lw, wl - 8); lx.clip();
    if (typeof krKoralSea === 'function') krKoralSea({im, sx: 0, F, x0, top, wl, cx, sw, up, RD, subs: [[fin * (1 - clear) * .42, 'rgba(40,30,96,.7)'], [fin * clear * .6, 'rgba(60,90,170,.45)']], pour, t, dt, mute: false, key: KK.key}, DP.ks || (DP.ks = {}));
    lx.restore();
    if (up > 0) {
      const eyes = KK.eyes.map(e => [L[0] + sw + e[0], cam.y + top + F.gy + e[1]]);
      lights([...eyes.filter(p => p[1] - cam.y < wl).map((p, i) => [p[0], p[1], 9, '255,140,255', .9 * up, 10 + i])], t); } }}); }

/* ---------- THE LANTERN ON THE RECKONING'S BOW (from the moment it is yours): drawn with her, turned with her, glowing ---------- */
const DP_BOW = {back: 22, z: 30};   // along her from the stem (px of her model), and how high her forecastle is
function dpBowLantern(B, bob, t) { if (!DP.lantOk || !PQ.ship || B !== PQ.ship || !dpHasLantern() || !(window.krLaunched && krLaunched())) return; if (DP.A && DP.A.ph !== 'after') return;
  const V = ves(B), Bs = typeof seaDrawA === 'function' ? {x: B.x, y: B.y, a: seaDrawA(B)} : B, p = nvOn(Bs, 0, V.bow - DP_BOW.back, 0), ai = ((Math.round(-Bs.a / TAU2 * 48) % 48) + 48) % 48,   /* (3 Dec: at the heading her picture is drawn at, so it stays on her bow as she turns in her 16 steps) */ f = stackFrame('dp_lantern', 0, ai); if (!f) return;
  const x = XP(p[0]) - (f.width >> 1), y = YP(p[1]) - bob - DP_BOW.z - f.height + 4; lx.drawImage(f, x, y);
  const fl = .85 + .15 * Math.sin(t * .011) * Math.sin(t * .0047); lights([[p[0], p[1] - DP_BOW.z - 14 - bob, 30, '170,90,255', .5 * fl, 41], [p[0], p[1] - DP_BOW.z - 14 - bob, 9, '240,210,255', .6 * fl, 42]], t); }

/* ================= THE SUNKEN HALL ================= */
const dpSpot = k => DP.J.hall.spots[k];
const dp3 = () => !!(window.DP3 && DP3.on());   // (23 Dec 2026) the hall in blocks (w3reef.js): distances are true ones there, nothing is squashed, and height is height
function dpBlock(r, on) { const H = DPH; if (!H.m || H.w < 2) return; const [x0, y0, x1, y1] = r.map(Math.round);
  for (let y = Math.max(0, y0); y < Math.min(H.h, y1); y++) for (let x = Math.max(0, x0); x < Math.min(H.w, x1); x++) { const i = y * H.w + x; H.m[i] = on ? 0 : DP.base[i]; }
  for (let gy = Math.floor(y0 / 4); gy <= Math.floor((y1 - 1) / 4); gy++) for (let gx = Math.floor(x0 / 4); gx <= Math.floor((x1 - 1) / 4); gx++) { if (gx < 0 || gy < 0 || gx >= H.gw || gy >= H.gh) continue;
    const px = Math.min(H.w - 1, gx * 4 + 2), py = Math.min(H.h - 1, gy * 4 + 2); H.g[gy * H.gw + gx] = H.m[py * H.w + px]; } }
// a fresh trial (or the lab's sanctum: everything burning, the door open)
function dpHallNew(done) { const S = DP.J.hall.spots, R = DP.J.hall.rooms;
  const H = DP.H = {pearl: done ? 1 : 0, c: 1, lit: [0, 0, 0, 0], order: [], lamps: S.lamps.map(() => !!done), mir: (done ? DPZ.sol : DPZ.st0).slice(), pz: {done: !!done, t: 9, lance: false, seen: [], hint: false}, nest: done ? 0 : 1, nestT: -1, door: done ? 2 : 0, doorT: 0,
    taken: false, take: null, crawl: [], beam: null, stag: 0, hit: 0, turnT: 0, flash: 0, intro: done ? null : {t: 0}, cam: null};
  if (done) { H.lit = [1, 1, 1, 1]; H.order = [0, 1, 2, 3]; }
  H.crawl = done ? [] : S.crawl.map(([x, y, home]) => dpCrawler(x, y, home));
  // what stands in the way: the props' feet, the door while it is shut, the rot nest while it lives
  DPH.m.set(DP.base); DPH.g = null; hallGrid(DPH);
  const P = DP.pic, foot = (x, y, w) => dpBlock([x - w, y - 5, x + w, y + 2], true);
  foot(S.pearl[0], S.pearl[1], 6); for (const k of ['b1', 'b2', 'b3', 'b4']) foot(S[k][0], S[k][1], 10); foot(S.altar[0], S.altar[1], 16);
  for (const L of S.lamps) foot(L[0], L[1], 3); foot(S.prism[0], S.prism[1], 4);
  for (const q of DPZ.mir) { const [x, y] = dpPzXY(q[0], q[1]); foot(x, y, 7); } for (const q of DPZ.node) { const [x, y] = dpPzXY(q[0], q[1]); foot(x, y, 5); } for (const q of DPZ.pil) { const [x, y] = dpPzXY(q[0], q[1]); foot(x, y, 7); }
  if (!done) { dpBlock(R.SD.slice(0, 1).concat([R.SD[1] - 2, R.SD[2], R.SD[3] + 2]), true); const n = S.nest; dpBlock([R.NP[0], n[1] - 14, R.NP[2], n[1] + 8], true); }
  dpBeam(); }
function dpCrawler(x, y, home) { return {x, y, home, st: 'wander', t: dpR(0, 3), a: dpR(0, 6.28), tx: x, ty: y, hp: 1, ph: Math.random() * 9, flee: 0, dead: 0, lx: 0, ly: 0}; }
// THE LIGHTS that hold the crawlers back and fill the pearl: [x, y, r, kind]
function dpLights(m) { const S = dpSpot, H = DP.H, L = []; if (dp3()) return DP3.lights();
  for (const s of S('shafts')) L.push([s[0], s[1], s[2], 'shaft']);
  L.push([S('prism')[0], S('prism')[1] - 6, 22, 'prism']);
  if (!H.pearl) L.push([S('pearl')[0], S('pearl')[1] - 22, 26, 'pearl']);   // (the pearl on its shell glows: the first thing you see down here)
  ['b1', 'b2', 'b3', 'b4'].forEach((k, i) => { if (H.lit[i]) L.push([S(k)[0], S(k)[1] - 16, 50, 'fire']); });
  S('lamps').forEach((p, i) => { if (H.lamps[i]) L.push([p[0], p[1] - 8, 32, 'lamp']); });
  if (H.door >= 2) L.push([S('altar')[0], S('altar')[1] - 40, 56, 'lantern']);
  // the puzzle's crystals glint in the dark (you can read the lattice); a stone in the beam glows; solved, they blaze
  const lit = H.beam ? H.beam.lit : [];
  DPZ.mir.forEach(q => { const [x, y] = dpPzXY(q[0], q[1]); L.push([x, y - 8, 11, 'glint']); });
  DPZ.pil.forEach(q => { const [x, y] = dpPzXY(q[0], q[1]); L.push([x, y - 10, 10, 'glint']); });   // (the stump too: you must see what stops the beam)
  DPZ.node.forEach((q, i) => { const [x, y] = dpPzXY(q[0], q[1]); L.push([x, y - 10, H.pz.done ? 34 : lit.includes(i) ? 22 : 11, lit.includes(i) || H.pz.done ? 'lamp' : 'glint']); });
  return L; }
const dpPearlR = () => { const H = DP.H; return DPN.r0 + DPN.r1 * H.c; };
function dpInLight(L, x, y, pad) { for (const q of L) if (Math.hypot(x - q[0], (y - q[1]) * (q[4] ? 1 : 1.1)) < q[2] * .9 + (pad || 0)) return q; return null; }

/* ---------- THE LIGHT PUZZLE (2 Dec): a lattice of cells in the mirror room. The prism is cell (0,0) and shines east. A mirror's state, one tap = an eighth:
   0 '-' (a beam along it passes, one striking it flat stops), 1 '\', 2 '|' (the same, upright), 3 '/'. Stones let the beam through and light; the stump stops it.
   SOLVED: the beam has passed all three stones and ends in brazier 3's crystal bowl (cell 0,6). This layout was searched for and proved by a solver (the
   same dpPzTrace, run in node over all 4^7 states): one way only (the two decoys can be left anyhow), 8 taps at the least, nothing in 0-7 taps solves it;
   the answer, from the start: [m0 +0, m1 +2, m2 +0, m3 +2, m4 +2, m5 +2, m6 +0] = states [2,1,3,0,1,1,3]. Leaving the lattice north in columns 1-2 = the nest. */
const DP_HINT = 'Turn the crystals. Lead the light through every stone to the fire.';
const DPZ = {x0: 470, y0: 330, dx: 22, dy: 26, C: 4, R: 7, nestC: [1, 2], b3: [0, 6],
  node: [[1, 1], [3, 3], [3, 5]], pil: [[1, 4]],
  mir: [[3, 1], [1, 2], [3, 6], [2, 2], [1, 0], [3, 2], [2, 0]], st0: [2, 3, 3, 2, 3, 3, 3], sol: [2, 1, 3, 0, 1, 1, 3]};
const dpPzXY = (c, r) => [DPZ.x0 + c * DPZ.dx, DPZ.y0 + r * DPZ.dy];
// the beam on the lattice: the cells where it turns or ends, which stones it lit, and how it ends (pure: the node solver runs this very function)
function dpPzTrace(Z, st) { let c = 0, r = 0, dx = 1, dy = 0, end = 'wall'; const lit = [], seen = new Set(), path = [[0, 0]], at = (L, c, r) => L.findIndex(p => p[0] === c && p[1] === r);
  for (let k = 0; k < 200; k++) { c += dx; r += dy;
    if (c < 0 || r < 0 || c >= Z.C || r >= Z.R) { end = r < 0 && Z.nestC.includes(c) ? 'nest' : 'wall'; break; }
    const key = c + ',' + r + ',' + dx + ',' + dy; if (seen.has(key)) { end = 'loop'; break; } seen.add(key);
    if (c === 0 && r === 0) { end = 'prism'; path.push([c, r]); break; }
    if (Z.b3[0] === c && Z.b3[1] === r) { end = 'b3'; path.push([c, r]); break; }
    if (at(Z.pil, c, r) >= 0) { end = 'pil'; path.push([c, r]); break; }
    const ni = at(Z.node, c, r); if (ni >= 0 && !lit.includes(ni)) lit.push(ni);
    const mi = at(Z.mir, c, r); if (mi < 0) continue; const s = st[mi];
    if (s === 1) { path.push([c, r]); const t = dx; dx = dy; dy = t; } else if (s === 3) { path.push([c, r]); const t = dx; dx = -dy; dy = -t; }
    else if ((s === 0 && dy) || (s === 2 && dx)) { end = 'block'; path.push([c, r]); break; } }
  return {lit, end, path, dir: [dx, dy], last: [c - dx, r - dy], solved: lit.length === Z.node.length && end === 'b3'}; }
// the beam in the hall's pixels: from the prism along the trace; off the lattice it runs on to the wall (or into the nest while it lives)
function dpBeam() { const H = DP.H, S = DP.J.hall.spots, base = DP.base, W = DPH.w, n = S.nest, tr = dpPzTrace(DPZ, H.mir), pts = tr.path.map(([c, r]) => dpPzXY(c, r)), [dx, dy] = tr.dir;
  pts[0] = [pts[0][0] + 4, pts[0][1]]; let hit = tr.end;
  if (tr.end === 'wall' || tr.end === 'nest' || tr.end === 'loop') { let [x, y] = dpPzXY(tr.last[0], tr.last[1]); hit = 'wall';
    if (tr.end !== 'loop') for (let k = 0; k < 900; k++) { x += dx; y += dy;
      if (H.nest && Math.abs(x - n[0]) < 16 && y < n[1] + 8 && y > n[1] - 16) { hit = 'nest'; break; }
      if (x < 0 || y < 0 || x >= W || y >= DPH.h || !base[y * W + x]) { x -= dx; y -= dy; break; } }
    pts.push([x, y]); }
  else { const e = pts[pts.length - 1], back = tr.end === 'b3' ? 9 : tr.end === 'pil' ? 6 : tr.end === 'block' ? 2 : 5; pts[pts.length - 1] = [e[0] - dx * back, e[1] - dy * back]; }
  const segs = []; for (let i = 1; i < pts.length; i++) segs.push([pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1]]);
  // solved: a lance of light from the highest stone into the nest, while it lives
  if (H.pz.lance && H.nest) { const top = DPZ.node.map(p => dpPzXY(p[0], p[1])).sort((a, b) => a[1] - b[1])[0]; segs.push([top[0], top[1] - 2, n[0], n[1] + 4]); }
  const was = H.beam ? H.beam.lit.length : 0; H.beam = {segs, hit, lit: tr.lit, solved: tr.solved, end: tr.end};
  if (tr.lit.length > was && !H.pz.done) { sfx('dp_lamp'); for (const i of tr.lit) { const p = dpPzXY(DPZ.node[i][0], DPZ.node[i][1]); if (!H.pz.seen[i]) dpBurst(p[0], p[1], '#e6c8ff', 6, 14); H.pz.seen[i] = 1; } }
  if (tr.solved && !H.pz.done) { H.pz.done = true; H.pz.t = 0; H.flash = .8; for (const p of DPZ.node) { const q = dpPzXY(p[0], p[1]); dpBurst(q[0], q[1], '#f4e8ff', 10, 14); } } }
function dpTurn(i) { const H = DP.H, now = performance.now(); if (now < H.turnT || H.pz.done) return; H.turnT = now + 220; H.mir[i] = (H.mir[i] + 1) % 4; H.mirA = H.mirA || DPZ.mir.map(() => 0); H.mirA[i] = 1; sfx('dp_turn'); dpBeam(); }
// the mirror you would turn: the nearest within reach of where you stand (you stand in front of it: below it on the screen)
function dpPzNear(m) { const H = DP.H; if (!H || H.pz.done || m.loc !== DEEP) return -1; const d3 = dp3(); let best = -1, bd = d3 ? 22 : 17;
  DPZ.mir.forEach((p, i) => { const [x, y] = dpPzXY(p[0], p[1]), d = d3 ? Math.hypot(m.x - x, m.y - y) : Math.hypot(m.x - x, (m.y - y - 7) * 1.2); if (d < bd) { bd = d; best = i; } }); return best; }

/* ---------- the trial's frame ---------- */
function dpHallTick(m, dt, t) { const H = DP.H, S = DP.J.hall.spots; if (!H) return; const L = dpLights(m); if (H.door !== 1 && DP.shk) DP.shk = Math.max(0, DP.shk - dt * 2.4);   // (23 Dec: the shake of a hit dies away; it went on until you left)
  if (H.intro) { H.intro.t += dt; if (H.intro.t > 1.6) H.intro = null; }
  H.stag = Math.max(0, H.stag - dt); H.flash = Math.max(0, H.flash - dt * 2.2); if (H.mirA) for (let i = 0; i < H.mirA.length; i++) H.mirA[i] = Math.max(0, H.mirA[i] - dt * 3);
  // the pearl: picked up at its pedestal; its light drains in the dark and fills in light
  const d3 = dp3(); if (!H.pearl && (d3 ? Math.hypot(m.x - S.pearl[0], m.y - S.pearl[1]) < 22 : Math.hypot(m.x - S.pearl[0], m.y - S.pearl[1] - 10) < 14)) { H.pearl = 1; H.c = 1; sfx('dp_pick'); dpBurst(S.pearl[0], S.pearl[1], '#f4e8ff', 12, 22); }
  if (H.pearl && !H.taken) { const lit = dpInLight(L, m.x, m.y, 0); H.c = clamp(H.c + (lit ? DPN.fill : -DPN.drain) * dt, 0, 1); }
  // the fires and the lamps the pearl lights
  if (H.pearl) { ['b1', 'b2', null, 'b4'].forEach((k, i) => { if (!k || H.lit[i]) return; const p = S[k]; if (d3 ? Math.hypot(m.x - p[0], m.y - p[1]) < 25 : Math.hypot(m.x - p[0], m.y - p[1] - 6) < 20) dpLight(i); });
    S.lamps.forEach((p, i) => { if (!H.lamps[i] && (d3 ? Math.hypot(m.x - p[0], m.y - p[1]) < 20 : Math.hypot(m.x - p[0], m.y - p[1] - 4) < 16)) { H.lamps[i] = true; sfx('dp_lamp'); dpBurst(p[0], p[1], '#e6c8ff', 8, 14); } }); }
  // the beam: what it reaches now
  // the puzzle: the first time you walk into the mirror room, one whisper (once ever: m2_dp_hint)
  const RM = DP.J.hall.rooms.M; if (!H.pz.hint && !H.pz.done && m.x > RM[0] && m.x < RM[2] && m.y > RM[1] && m.y < RM[3]) { H.pz.hint = true; let seen = false; try { seen = localStorage.getItem('m2_dp_hint') === '1'; } catch (e) {}
    if (!seen) { try { localStorage.setItem('m2_dp_hint', '1'); } catch (e) {} sayLine(DP_HINT); SAY.free = true; sfx('dp_lamp'); setTimeout(() => { if (SAY.txt === DP_HINT) sayOff(); }, 5200); } }
  // solved: brazier 3 catches at once; a moment later a lance of light from the stones burns the nest
  if (H.pz.done) { H.pz.t += dt; if (!H.pz.lance && H.nest && H.pz.t > 1.3) { H.pz.lance = true; dpBeam(); } }
  const B = H.beam; if (B) { if (B.solved && !H.lit[2]) dpLight(2);
    if (B.hit === 'nest' && H.nest && !H.pz.lance) { if (Math.random() < dt * 3) dpBurst(S.nest[0] + dpR(-10, 10), S.nest[1], '#c070ff', 1, dpR(0, 10)); }   // (the sun alone only makes it writhe)
    if (H.pz.lance && H.nest) { if (H.nestT < 0) { H.nestT = 0; sfx('dp_burn'); } H.nestT += dt; if (Math.random() < .4) dpBurst(S.nest[0] + dpR(-14, 14), S.nest[1], '#c070ff', 1, dpR(0, 14));
      if (H.nestT > 2.4) { H.nest = 0; const n = S.nest; dpBlock([DP.J.hall.rooms.NP[0], n[1] - 14, DP.J.hall.rooms.NP[2], n[1] + 8], false); dpBurst(n[0], n[1], '#8a4cc8', 18, 8); sfx('dp_hiss');
        H.crawl.push(dpCrawler(n[0] - 8, n[1] - 26, 'N'), dpCrawler(n[0] + 8, n[1] - 30, 'N')); dpBeam(); } }
    else if (H.nest && !(B.hit === 'nest')) H.nestT = Math.max(-1, H.nestT - dt); }
  dpCrawlTick(m, dt, L);
  // the door: four fires, it sinks into the floor (a short scene: the camera on it, the ground shakes, dust)
  if (H.door === 0 && H.lit.every(Boolean)) { H.door = 1; H.doorT = 0; hallBars(true); sfx('dp_rumble'); }
  if (H.door === 1) { H.doorT += dt; DP.shk = .9 * ramp(H.doorT, .8, 1.4) * (1 - ramp(H.doorT, 3.8, 4.4)); if (H.doorT > .9 && Math.random() < .35) dpBurst(S.door[0] + dpR(-17, 17), S.door[1] + 1, '#8c8aa6', 1);
    if (H.doorT > 4.6) { H.door = 2; DP.shk = 0; const R = DP.J.hall.rooms.SD; dpBlock([R[0], R[1] - 2, R[2], R[3] + 2], false); hallBars(false); } }
  // the lantern: walk up to it
  if (H.door === 2 && !H.taken && Math.hypot(m.x - S.altar[0], m.y - S.altar[1] - 16) < 20) dpTake();
  if (H.take) dpTakeTick(dt);
  dpPartsTick(dt); }
function dpLight(i) { const H = DP.H, k = ['b1', 'b2', 'b3', 'b4'][i], p = DP.J.hall.spots[k]; H.lit[i] = 1; H.order.push(i); sfx('dp_fire'); dpBurst(p[0], p[1], '#e0b0ff', 16, 24); H.flash = .6; }

/* ---------- THE ROT CRAWLERS: slow; light makes them recoil; out of it they creep up, swell (eyes flare, a hiss) and lunge ---------- */
function dpCrawlTick(m, dt, L) { const H = DP.H, R = DP.J.hall.rooms, pr = H.pearl ? dpPearlR() : 0, segs = H.beam ? H.beam.segs : [];
  for (const c of H.crawl) { if (c.dead) { c.dead += dt; continue; } c.t += dt; c.ph += dt; const rm = R[c.home];
    // the beam burns them
    for (const s of segs) { const x0 = Math.min(s[0], s[2]) - 4, x1 = Math.max(s[0], s[2]) + 4, y0 = Math.min(s[1], s[3]) - 4, y1 = Math.max(s[1], s[3]) + 4; if (c.x > x0 && c.x < x1 && c.y > y0 && c.y < y1) { c.dead = .01; sfx('dp_burn'); dpBurst(c.x, c.y, '#c070ff', 10, 4); break; } }
    if (c.dead) continue;
    const dx = m.x - c.x, dy = m.y - c.y, d = Math.hypot(dx, dy) || 1, src = dpInLight(L, c.x, c.y, 8), inPearl = H.pearl && d < pr + 4;
    let vx = 0, vy = 0;
    if (c.st === 'lunge') { c.lt -= dt; vx = c.lvx; vy = c.lvy; if (d < DPN.cHit && !H.stag && !H.taken) dpHit(m, c); if (c.lt <= 0) { c.st = 'back'; c.t = 0; } }
    else if (src || inPearl) { const ox = src ? src[0] : m.x, oy = src ? src[1] : m.y, a = Math.atan2(c.y - oy, c.x - ox); vx = Math.cos(a) * DPN.cFlee; vy = Math.sin(a) * DPN.cFlee; c.flee = .5;
      if (c.st !== 'flee' && Math.random() < .5) { if (Math.hypot(c.x - m.x, c.y - m.y) < 140) sfx('dp_hiss'); } c.st = 'flee'; }
    else if (c.st === 'tele') { c.tt -= dt; if (c.tt <= 0) { c.st = 'lunge'; c.lt = DPN.cLungeT; const a = Math.atan2(dy, dx); c.lvx = Math.cos(a) * DPN.cLunge; c.lvy = Math.sin(a) * DPN.cLunge; sfx('dp_lunge'); } }
    else if (c.st === 'back') { const a = Math.atan2(-dy, -dx); vx = Math.cos(a) * DPN.cWander; vy = Math.sin(a) * DPN.cWander; if (c.t > DPN.cStun) c.st = 'wander'; }
    else if (H.pearl !== undefined && d < DPN.cSense && m.loc === DEEP && !H.taken) { // stalking: up to the edge of your light, then the telegraph
      if (d < DPN.cReach && d > pr - 2) { c.st = 'tele'; c.tt = DPN.cTele; sfx('dp_hiss'); }
      else { const a = Math.atan2(dy, dx); vx = Math.cos(a) * DPN.cStalk; vy = Math.sin(a) * DPN.cStalk; if (H.pearl && d - DPN.cStalk * dt < pr + 6) { vx = 0; vy = 0; } c.st = 'stalk'; } }
    else { c.st = 'wander'; if (Math.hypot(c.tx - c.x, c.ty - c.y) < 3 || c.t > 5) { c.t = 0; c.tx = dpR(rm[0] + 8, rm[2] - 8); c.ty = dpR(rm[1] + 10, rm[3] - 6); } const a = Math.atan2(c.ty - c.y, c.tx - c.x); vx = Math.cos(a) * DPN.cWander; vy = Math.sin(a) * DPN.cWander; }
    c.flee = Math.max(0, c.flee - dt);
    // they keep to their own room, and never into a wall
    const nx = clamp(c.x + vx * dt, rm[0] + 5, rm[2] - 5), ny = clamp(c.y + vy * dt, rm[1] + 6, rm[3] - 3);
    if (DP.base[Math.round(ny) * DPH.w + Math.round(nx)]) { c.lx = nx - c.x; c.ly = ny - c.y; c.x = nx; c.y = ny; } else if (c.st === 'lunge') c.lt = 0; }
  H.crawl = H.crawl.filter(c => !(c.dead > .6)); }
function dpHit(m, c) { const H = DP.H, a = Math.atan2(m.y - c.y, m.x - c.x); let k = 0; if (dp3()) { for (; k < DPN.knock; k += 2) { const q = W3D.step(m.x, m.y, {x: Math.cos(a), y: Math.sin(a)}, 2); if (!q) break; [m.x, m.y] = q; } } else for (; k < DPN.knock; k++) { const x = m.x + Math.cos(a), y = m.y + Math.sin(a); if (!hallOk(DEEP, x, y)) break; m.x = x; m.y = y; }
  m.path = []; m.todo = null; m.walk = false; H.stag = DPN.stag; H.hit = .5; H.c = Math.max(0, H.c - DPN.dim); c.st = 'back'; c.t = 0; c.lt = 0; sfx('dp_hit'); DP.shk = 1.2; netMove(); }

/* ---------- TAKING THE LANTERN: the hall lights up, the carvings glow, the chord; the card; back up to the surface ---------- */
function dpTake() { const H = DP.H, m = WL.me; H.taken = true; H.take = {t: 0}; m.path = []; m.todo = null; m.walk = false; m.dir = 'back'; hallBars(true); sfx('dp_choir'); }
function dpTakeTick(dt) { const T = DP.H.take; T.t += dt;
  if (T.t > 3.4 && !T.ask) { T.ask = true; dpOp('dpLantern').then(r => { if (r && r.s != null) pqSet(r.s); if (!dpLab()) window.B5W = Object.assign({}, window.B5W, r && r.b5); dpLantArt(); hallBars(false);
      const icon = stackFrame('dp_lantern', 0, 0); itemGot('THE BRINEKIN LANTERN', icon || mk(1, 1), '190,120,255', dpSurface); },
    e => { T.ask = false; T.t = 2.4; wlSay(e.message, 'bad'); if (e && e.message === 'Too quick.') { DP.H.taken = false; DP.H.take = null; hallBars(false); } }); } }
function dpSurface() { const m = WL.me; if (!m || m.loc !== DEEP) return; hallBars(false); dpToSea(true); }
// out of the hall: back in your boat in the lagoon (after = Koral once more)
function dpToSea(after) { const m = WL.me; if (DP.leaving || WL.fading || !m || m.loc !== DEEP) return; DP.leaving = true; const R = DP.ret, I = dpIsle(), L = dpLag();
  const B = R ? R.B : OC.mine, put = () => { const m = WL.me; DP.leaving = false; if (typeof PQ !== 'undefined') PQ.back = false; if (OC.cut) cutEnd(true); OC.hop = OC.dock = null; OC.boat = B;
    if (R) { B.x = R.x; B.y = R.y; B.a = R.a; B.at = -1; } else { B.x = I.x + 40; B.y = L[1]; B.a = 0; B.at = -1; } B.v = 0; B.av = 0; B.lock = false; if (!OC.fleet.includes(B)) OC.fleet.push(B);
    if (R && R.mine >= 0 && OC.mine !== B && OC.mine.at !== R.mine) seaMoorBoat(R.mine, OC.mine);
    OC.sail = true; OC.tgt = null; OC.auto = null; m.x = B.x; m.y = B.y; m.path = []; m.todo = null; m.walk = false; OC.camOk = false; DP.noAuto = performance.now() + 5000; netMove();
    if (after) setTimeout(() => { if (WL.me.loc === SEA && !DP.A) dpRiseStart(true); }, 500); };
  if (typeof PQ !== 'undefined') PQ.back = true; OC.noCut = true;
  const wait = (n = 0) => { const m = WL.me; if (m && m.loc === SEA && scene === scenes.town && !WL.fading) put(); else if (n < 200) setTimeout(() => wait(n + 1), 60); else { DP.leaving = false; if (typeof PQ !== 'undefined') PQ.back = false; } };
  wlDoor(SEA); wait(); }

/* ---------- little lives: sparks, bubbles, fish shadows, kelp ---------- */
function dpBurst(x, y, col, n, up) { for (let i = 0; i < n && DP.parts.length < DPN.partsCap; i++) DP.parts.push({x, y, h: up || 0, vx: dpR(-30, 30), vz: dpR(-24, 24), vy: dpR(-40, -8), t: 0, l: dpR(.4, .9), col}); }   // (up: how high over that spot it starts)
function dpPartsTick(dt) { for (let i = DP.parts.length - 1; i >= 0; i--) { const p = DP.parts[i]; p.t += dt; if (p.t > p.l) { DP.parts.splice(i, 1); continue; } p.x += p.vx * dt; p.h -= p.vy * dt; p.vy += 30 * dt; if (dp3()) { p.y += p.vz * dt; if (p.h < 0) p.h = 0; } } }
function dpPartsDraw() { for (const p of DP.parts) { lx.globalAlpha = 1 - p.t / p.l; lx.fillStyle = p.col; lx.fillRect(X(p.x), Y(p.y - p.h), 1, 1); } lx.globalAlpha = 1; }
function dpKelpInit() { if (DP.kelp) return; const R = DP.J.hall.rooms, K = DP.kelp = []; let sd = 11; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  for (const k of ['E', 'G', 'W', 'M', 'N', 'S']) { const r = R[k], n = Math.round((r[2] - r[0]) / 26); for (let i = 0; i < n; i++) { const x = r[0] + 6 + rnd() * (r[2] - r[0] - 12); if (k === 'G' && Math.abs(x - 288) < 26) continue; if (k === 'S' && Math.abs(x - 288) < 30) continue;
      K.push({x: Math.round(x), y: r[1] + 2, h: 9 + Math.floor(rnd() * 10), ph: rnd() * 6.28, c: rnd() < .5 ? 0 : 1}); } }
  for (let i = 0; i < 3; i++) DP.fish.push({x: rnd() * 576, y: 150 + rnd() * 450, v: 10 + rnd() * 8, dir: rnd() < .5 ? -1 : 1, ph: rnd() * 6}); }
const DP_KELP = [['#2f6e3a', '#4f9a3c', '#8ad060'], ['#2a5e48', '#3f8a66', '#6cc08e']];
function dpKelpObjs(out, t) { const tt = t / 1000; for (const k of DP.kelp) { if (k.x < cam.x - 4 || k.x > cam.x + cam.lw + 4 || k.y < cam.y - 4 || k.y - k.h > cam.y + cam.lh) continue;
    out.push({img: SEA_BLANK, x: 0, y: 0, base: k.y, after() { const C = DP_KELP[k.c]; for (let i = 0; i < k.h; i++) { const sw = Math.round(Math.sin(tt * 1.3 + k.ph - i * .35) * (i / k.h) * 3);
        lx.fillStyle = C[i < 2 ? 0 : i % 4 === 0 ? 2 : 1]; lx.fillRect(X(k.x + sw), Y(k.y - i), 2, 1); if (i % 4 === 2 && i > 2) { lx.fillStyle = C[2]; lx.fillRect(X(k.x + sw + (i % 8 ? 2 : -1)), Y(k.y - i), 1, 1); } } }}); } }
function dpFishDraw(dt, t) { for (const f of DP.fish) { f.x += f.v * f.dir * dt; if (f.x < -40) f.x = 616; if (f.x > 616) f.x = -40; const y = f.y + Math.sin(t / 1400 + f.ph) * 8, x = X(f.x), yy = Y(y);
    if (x < -20 || x > cam.lw + 20 || yy < -10 || yy > cam.lh + 10) continue; lx.globalAlpha = .16; lx.fillStyle = '#02060e'; lx.fillRect(x - 6, yy - 1, 12, 3); lx.fillRect(x - 4, yy - 2, 8, 5); lx.fillRect(x + (f.dir > 0 ? -9 : 6), yy - 2, 3, 5); lx.globalAlpha = 1; } }
function dpBubbles(dt) { DP.bubT -= dt; if (DP.bubT <= 0 && DP.bub.length < DPN.bubCap) { DP.bubT = .12; const x = cam.x + Math.random() * cam.lw, y = cam.y + cam.lh * (.4 + Math.random() * .6); if (DP.base[Math.round(y) * DPH.w + Math.round(x)]) DP.bub.push({x, y, t: 0, l: dpR(1.4, 2.6), ph: Math.random() * 6}); }
  for (let i = DP.bub.length - 1; i >= 0; i--) { const b = DP.bub[i]; b.t += dt; if (b.t > b.l) { DP.bub.splice(i, 1); continue; } b.y -= 16 * dt; const x = X(b.x + Math.sin(b.t * 4 + b.ph) * 1.5), y = Y(b.y);
    lx.globalAlpha = Math.min(1, (b.l - b.t) * 2) * .7; lx.fillStyle = '#bfefff'; if (b.t > b.l * .5) { lx.fillRect(x - 1, y, 1, 1); lx.fillRect(x + 1, y, 1, 1); lx.fillRect(x, y - 1, 1, 1); lx.fillRect(x, y + 1, 1, 1); } else lx.fillRect(x, y, 1, 1); } lx.globalAlpha = 1; }
// a shaft of light from far above: a dithered column (the game's 4 x 4 order) down to its pool, motes drifting in it
function dpShaft(x, y, r, t, a) { const top = cam.y - 4, h = y - top; if (h <= 0) return; const w = Math.round(r * .9), B4 = SEA_BAY, ph = Math.floor(t / 90);
  lx.fillStyle = '#d8f6ff'; for (let yy = Math.max(top, y - 220); yy < y; yy += 1) { const k = 1 - (y - yy) / 220, dens = 2 + k * 3; for (let xx = -w; xx <= w; xx += 1) { const e = 1 - Math.abs(xx) / w; if (B4[((yy + 400) & 3) * 4 + ((xx + 400 + (yy >> 3)) & 3)] < dens * e * a) lx.fillRect(X(x + xx - (y - yy) * .15), Y(yy), 1, 1); } }
  lx.fillStyle = '#ffffff'; for (let i = 0; i < 5; i++) { const u = ((t / 4000 + i * .21) % 1), mx = x + Math.sin(i * 2.3 + t / 1700) * w * .6 - (220 * u) * .15, my = y - 220 * u; if (my > top) lx.fillRect(X(mx), Y(my), 1, 1); } }

/* ---------- THE DARK: one picture the size of the screen; each light cuts a dithered hole in it (stamps made once a size) ---------- */
function dpStamp(r) { r = Math.max(4, Math.round(r / 2) * 2); const k = 'h' + r; if (DP.st[k]) return DP.st[k]; const D = r * 2 + 1, c = mk(D, D), x = c.getContext('2d'), id = x.createImageData(D, D), p = id.data, B4 = SEA_BAY;
  for (let j = 0; j < D; j++) for (let i = 0; i < D; i++) { const d = Math.hypot(i - r, (j - r) * 1.1) / r; if (d > 1) continue; const cov = d < .55 ? 1 : 1 - (d - .55) / .45; if (B4[(j & 3) * 4 + (i & 3)] < cov * 16) p[(j * D + i) * 4 + 3] = 255; }
  x.putImageData(id, 0, 0); return DP.st[k] = c; }
function dpDark(m, L, t) { const H = DP.H, w = cam.lw, h = cam.lh; if (!DP.dk) { DP.dk = mk(w, h); DP.dkx = DP.dk.getContext('2d'); } if (DP.dk.width !== w || DP.dk.height !== h) { DP.dk.width = w; DP.dk.height = h; }
  const g = DP.dkx, tk = H.take ? ease(ramp(H.take.t, .3, 2.4)) : 0, a = DPN.dark * (1 - .82 * tk); if (a <= .01) return; g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, w, h); g.fillStyle = `rgba(3,8,20,${a.toFixed(3)})`; g.fillRect(0, 0, w, h);
  g.globalCompositeOperation = 'destination-out'; const fl = .5 + .5 * Math.sin(t * .013);
  const cut = (x, y, r) => { const s = dpStamp(r), R = (s.width - 1) / 2, sx = X(x) - R, sy = Y(y) - R; if (sx > w || sy > h || sx + s.width < 0 || sy + s.height < 0) return; g.drawImage(s, sx, sy); };
  for (const q of L) cut(q[0], q[1], q[2] + (q[3] === 'fire' ? fl * 4 : 0));
  if (H.pearl && !H.taken) cut(m.x + (m.dir === 'left' ? -5 : 5), m.y - 14, dpPearlR());
  if (H.beam) for (const s of H.beam.segs) { const n = Math.max(1, Math.round(Math.hypot(s[2] - s[0], s[3] - s[1]) / 8)); for (let i = 0; i <= n; i++) cut(lerp(s[0], s[2], i / n), lerp(s[1], s[3], i / n) - 6, 12); }
  for (const c of H.crawl) if (!c.dead) { /* their eyes glow faintly in the dark, nothing more */ }
  if (H.intro) cut(dpSpot('arrive')[0], dpSpot('arrive')[1], 40 * (1 - ramp(H.intro.t, 0, 1.6)) + 30);
  g.globalCompositeOperation = 'source-over'; lx.drawImage(DP.dk, 0, 0); }

/* ---------- the things in the hall, sorted with you by their feet ---------- */
const DP_K = '#120a1e';
const DP_CR = (() => { if (typeof pxIcon !== 'function') return null; const P = {K: DP_K, d: '#24123a', m: '#3f2066', p: '#7a46b8', e: '#e8b8ff', E: '#ffffff', r: '#5a2a8a'};
  return {a: pxIcon(['...KKKKK...', '..KmmmmmK..', '.KmpmmmmmK.', 'KmmeKmKemmK', 'KddmmmmmddK', '.KdddddddK.', '..K.K.K.K..'], P),
    b: pxIcon(['...........', '...KKKKKK..', '.KKmmpmmmKK', 'KmmmeKmKemK', 'KddmmmmmddK', 'KddddddddK.', '.KK.K.K.KK.'], P),
    t: pxIcon(['....KKK....', '..KKmmmKK..', '.KmpmmmmmK.', 'KmmmmmmmmmK', 'KmEeKmKeEmK', 'KddmmmmmddK', '.KdddddddK.', '..K.K.K.K..'], P),
    s: pxIcon(['...........', '...........', '..KKKKKKK..', '.KmmmmmmmK.', 'KdmeKmKemdK', 'KddddddddK.', '.KK.K.K.KK.'], P)}; })();
const DP_SHARD = '#e6ccff', DP_CRYS = ['#7a46c8', '#c09cf4', '#f4e8ff'];
function dpMirrorObj(out, p, st, ai, t, sel) { const P = DP.pic.disc; out.push({img: P, x: p[0] - (P.width >> 1), y: p[1] - P.height + 6, base: p[1] + 6 - .5, after: sel ? () => { lx.globalCompositeOperation = 'lighter'; lx.globalAlpha = .3 + .15 * Math.sin(t * .008); lx.drawImage(P, X(p[0] - (P.width >> 1)), Y(p[1] - P.height + 6)); lx.globalAlpha = 1; lx.globalCompositeOperation = 'source-over'; } : null});
  out.push({img: SEA_BLANK, x: 0, y: 0, base: p[1] + 6, after() { const ang = [0, Math.PI / 4, Math.PI / 2, -Math.PI / 4][st], c = Math.cos(ang), s = Math.sin(ang), h = 17, lift = Math.round(ai * 2);
    // the pane: a column of crystal over each pixel of its line on the floor, the far columns first
    const pts = []; for (let i = -7; i <= 7; i++) pts.push([Math.round(p[0] + c * i), Math.round(p[1] - 5 + s * i * .6)]); pts.sort((a, b) => a[1] - b[1]);
    for (const [x, y] of pts) { const X0 = X(x), Y0 = Y(y) - lift; lx.fillStyle = DP_K; lx.fillRect(X0, Y0 - h - 1, 1, h + 2); }
    for (const [x, y] of pts) { const X0 = X(x), Y0 = Y(y) - lift; lx.fillStyle = DP_CRYS[0]; lx.fillRect(X0, Y0 - h + 1, 1, h - 1); lx.fillStyle = DP_CRYS[1]; lx.fillRect(X0, Y0 - h + 2, 1, h - 5); lx.fillStyle = DP_CRYS[2]; lx.fillRect(X0, Y0 - h + 1, 1, 1); }
    const gl = .5 + .5 * Math.sin(t * .004 + p[0]); lx.fillStyle = '#ffffff'; lx.fillRect(X(pts[Math.floor(gl * 14)][0]), Y(pts[Math.floor(gl * 14)][1]) - lift - h + 3, 1, 3); }}); }
function dpHallObjs(m, dt, t) { const out = [], H = DP.H, S = DP.J.hall.spots, P = DP.pic, tt = t / 1000, on = (x, y, w, h) => x + w > cam.x - 10 && x - w < cam.x + cam.lw + 10 && y > cam.y - 10 && y - h < cam.y + cam.lh + 10;
  const prop = (k, p, dy, extra) => { const im = P[k]; if (!on(p[0], p[1], im.width, im.height)) return; out.push(Object.assign({img: im, x: p[0] - (im.width >> 1), y: p[1] - im.height + 1 + (dy || 0), base: p[1]}, extra || {})); };
  prop(H.pearl ? 'pedestal0' : 'pedestal', S.pearl);
  if (!H.pearl) { const b = Math.round(Math.sin(tt * 2.2) * 1.5); out.push({img: SEA_BLANK, x: 0, y: 0, base: S.pearl[1] + .5, after() { dpPearlDraw(S.pearl[0], S.pearl[1] - 27 + b, t, 1); }}); }
  ['b1', 'b2', 'b3', 'b4'].forEach((k, i) => { prop(k === 'b3' ? 'brazier2' : 'brazier', S[k], 0, {after: H.lit[i] || k === 'b3' ? () => dpBrazierFx(S[k], H.lit[i], k === 'b3', t) : null}); });
  S.lamps.forEach((p, i) => prop(['lamp', 'lamp2', 'lamp', 'lamp2', 'lamp'][i], p, 0, H.lamps[i] ? {after: () => { lx.globalCompositeOperation = 'lighter'; lx.globalAlpha = .55 + .2 * Math.sin(tt * 3 + i); const im = P[['lamp', 'lamp2', 'lamp', 'lamp2', 'lamp'][i]]; lx.drawImage(im, X(p[0] - (im.width >> 1)), Y(p[1] - im.height + 1)); lx.globalAlpha = 1; lx.globalCompositeOperation = 'source-over'; }} : null));
  prop('lamp3', S.prism, 0, {after: () => { lx.globalCompositeOperation = 'lighter'; lx.globalAlpha = .6; const im = P.lamp3; lx.drawImage(im, X(S.prism[0] - (im.width >> 1)), Y(S.prism[1] - im.height + 1)); lx.globalAlpha = 1; lx.globalCompositeOperation = 'source-over'; }});
  // the light puzzle: the mirrors (the one the turn button would turn has a bright rim on its disc), the stones (lit: their crystals flare), the stump
  const sel = dpPzNear(m), lit = H.beam ? H.beam.lit : [];
  DPZ.mir.forEach((q, i) => { const p = dpPzXY(q[0], q[1]); if (on(p[0], p[1], 30, 30)) dpMirrorObj(out, p, H.mir[i], H.mirA ? H.mirA[i] : 0, t, i === sel); });
  DPZ.node.forEach((q, i) => { const p = dpPzXY(q[0], q[1]), on_ = lit.includes(i) || H.pz.done; prop('node', p, 0, on_ ? {after: () => { const im = P.node; lx.globalCompositeOperation = 'lighter'; lx.globalAlpha = (H.pz.done ? .75 : .5) + .2 * Math.sin(tt * 4 + i); lx.drawImage(im, X(p[0] - (im.width >> 1)), Y(p[1] - im.height + 1)); lx.globalAlpha = 1; lx.globalCompositeOperation = 'source-over'; }} : null); });
  DPZ.pil.forEach(q => prop('stub', dpPzXY(q[0], q[1])));
  // the rot nest, burning away in dithered steps
  if (H.nest && on(S.nest[0], S.nest[1], 60, 30)) { const im = P.rot, k = H.nestT > 0 ? H.nestT / 2.4 : 0; out.push({img: k > 0 ? dpEaten(im, k) : im, x: S.nest[0] - (im.width >> 1) + (k > 0 ? Math.round(Math.sin(t * .05) * k) : 0), y: S.nest[1] - im.height + 4, base: S.nest[1] + 4}); }
  // the door: shut, its sockets lit one by one; sinking into the floor
  if (H.door < 2 && on(S.door[0], S.door[1], 40, 40)) { const im = P.door, sink = H.door === 1 ? Math.round(ease(ramp(H.doorT, 1, 4.4)) * (im.height + 1)) : 0, x0 = S.door[0] - (im.width >> 1), fy = S.door[1];
    out.push({img: SEA_BLANK, x: 0, y: 0, base: fy - 1, after() { lx.save(); lx.beginPath(); lx.rect(X(x0) - 1, 0, im.width + 2, Y(fy)); lx.clip(); lx.drawImage(im, X(x0), Y(fy - im.height + sink)); lx.restore();
      const so = DP.J.hall.sock; H.order.forEach((_, j) => { const s = so[j], px = X(x0 + s[0]), py = Y(fy - im.height + sink + s[1]); if (py > Y(fy) - 1) return; const p2 = .7 + .3 * Math.sin(t * .006 + j);
        lx.fillStyle = '#7a3ad0'; lx.fillRect(px - 1, py - 1, 3, 3); lx.fillStyle = p2 > .85 ? '#ffffff' : '#e0b8ff'; lx.fillRect(px, py, 1, 1); }); }}); }
  // the altar, and the lantern turning slowly over it
  if (on(S.altar[0], S.altar[1], 50, 90)) { prop('altar', S.altar); if (!H.taken || (H.take && H.take.t < 3.4)) { const tk = H.take ? H.take.t : 0, up = ease(ramp(tk, .2, 2.2)), fx = lerp(S.altar[0], m.x, up), fy = lerp(S.altar[1] - 37, m.y - 34, up) + Math.round(Math.sin(tt * 1.6) * 1.5) - 1;
      out.push({img: SEA_BLANK, x: 0, y: 0, base: up > .5 ? m.y + 1 : S.altar[1] + 1, after() { const f = stackFrame('dp_lantern', 0, Math.floor(t / (tk > 0 ? 40 : 130)) % 48); if (f) lx.drawImage(f, X(fx) - (f.width >> 1), Y(fy) - f.height + 8); }}); } }
  // the crawlers (their eyes burn in the dark: drawn after the dark, dpEyes)
  for (const c of H.crawl) { if (!on(c.x, c.y, 12, 10)) continue; const im = c.dead ? DP_CR.s : c.st === 'tele' ? DP_CR.t : (Math.floor(c.ph * 3) % 2 ? DP_CR.a : DP_CR.b);
    const sh = c.st === 'tele' ? Math.round(Math.sin(c.ph * 40)) : 0; out.push({img: c.dead ? dpEaten(im, Math.min(1, c.dead / .6)) : im, x: Math.round(c.x) - 5 + sh, y: Math.round(c.y) - im.height + 1, base: c.y, alpha: c.flee > 0 ? .85 : 1}); }
  // the pearl over you
  if (H.pearl && !H.taken) out.push({img: SEA_BLANK, x: 0, y: 0, base: m.y + .6, after() { dpPearlDraw(m.x + (m.dir === 'left' ? -10 : 10), m.y - 22 + Math.round(Math.sin(tt * 2.4) * 1.5), t, H.c); }});
  dpKelpObjs(out, t);
  if (H.beam) for (const sg of H.beam.segs) { const n = Math.max(1, Math.ceil(Math.hypot(sg[2] - sg[0], sg[3] - sg[1]) / 6));
    for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n, y = Math.max(lerp(sg[1], sg[3], a), lerp(sg[1], sg[3], b)); out.push({img: SEA_BLANK, x: 0, y: 0, base: y + (sg[1] === sg[3] ? 6.3 : .3), after() { dpBeamPiece(sg, a, b, t); }}); } }   // (a level beam is drawn over the mirrors of its own row: it runs through a pane turned along it, never hides behind it)
  return out; }
// a picture eaten away in dithered steps (k 0 .. 1), made once a step
function dpEaten(im, k) { const n = Math.min(8, Math.floor(k * 9)), key = '_e' + n; if (im[key]) return im[key]; const c = mk(im.width, im.height), x = c.getContext('2d'); x.drawImage(im, 0, 0);
  const d = x.getImageData(0, 0, c.width, c.height), p = d.data, B4 = SEA_BAY; for (let j = 0; j < c.height; j++) for (let i = 0; i < c.width; i++) if (B4[(j & 3) * 4 + (i & 3)] < n * 2) p[(j * c.width + i) * 4 + 3] = 0;
  x.putImageData(d, 0, 0); return im[key] = c; }
function dpPearlDraw(x, y, t, c) { const X0 = X(x), Y0 = Y(y), tw = (Math.floor(t / 160) % 6) === 0; lx.fillStyle = DP_K; lx.fillRect(X0 - 2, Y0 - 3, 5, 7); lx.fillRect(X0 - 3, Y0 - 2, 7, 5);
  lx.fillStyle = c > .35 ? '#f2e6ff' : '#b8a4d8'; lx.fillRect(X0 - 2, Y0 - 2, 5, 5); lx.fillRect(X0 - 1, Y0 - 3, 3, 1); lx.fillRect(X0 - 1, Y0 + 3, 3, 1); lx.fillRect(X0 - 3, Y0 - 1, 1, 3); lx.fillRect(X0 + 3, Y0 - 1, 1, 3);
  lx.fillStyle = '#c8a8f0'; lx.fillRect(X0 + 1, Y0 + 1, 2, 2); lx.fillStyle = '#ffffff'; lx.fillRect(X0 - 1, Y0 - 1, 1, 1); if (tw && c > .35) { lx.fillRect(X0 - 5, Y0, 2, 1); lx.fillRect(X0 + 4, Y0, 2, 1); } }
// a lit brazier's flame: the game's pixel fire in purple (and b3's crystal, cold until the beam)
function dpBrazierFx(p, lit, crys, t) { const bx = X(p[0]), by = Y(p[1] - 30), f = Math.floor(t / 90);
  if (crys) { lx.fillStyle = DP_K; lx.fillRect(bx - 2, by - 6, 5, 8); lx.fillStyle = lit ? '#f0d8ff' : '#7a5aa8'; lx.fillRect(bx - 1, by - 5, 3, 6); lx.fillStyle = lit ? '#ffffff' : '#a888d0'; lx.fillRect(bx - 1, by - 5, 1, 2); if (!lit) return; }
  if (!lit) return; const F = DP_FIRE[f % 3], oy = by - F.length - (crys ? 5 : -1);
  for (let j = 0; j < F.length; j++) for (let i = 0; i < 9; i++) { const ch = F[j][i], c = DP_FIREC[ch]; if (c) { lx.fillStyle = c; lx.fillRect(bx - 4 + i, oy + j, 1, 1); } }
  for (let i = 0; i < 4; i++) { const u = ((t / 800 + i * .25) % 1); lx.fillStyle = u < .5 ? '#f0d8ff' : '#9a5ce8'; lx.fillRect(bx - 2 + ((i * 5 + f) % 5) + Math.round(Math.sin(u * 6 + i) * 1.5), oy - 2 - Math.round(u * 16), 1, 1); } }
// the brazier's fire: three frames, his navy line round a purple flame with a white heart
const DP_FIREC = {K: '#2a1048', p: '#7a36d0', m: '#b072f8', l: '#e6c8ff', W: '#ffffff'};
const DP_FIRE = [
  ['....K....', '...KmK...', '...KmK...', '..KmlmK..', '..KmlmK.K', '.KmllmKKm', '.KmlWlmmK', 'KmlWWlmK.', 'KmlWWWlmK', 'KpmlWlmpK', '.KpmmmpK.', '..KKKKK..'],
  ['.....K...', '....KmK..', '...KmmK..', '..KmlmK..', 'K.KmllmK.', 'mKKmlWlK.', 'KmmlWWlmK', '.KmlWWlmK', 'KmlWWWlmK', 'KpmlWlmpK', '.KpmmmpK.', '..KKKKK..'],
  ['...K.....', '..KmK....', '..KmmK...', '..KmlmK..', '.KmllmK..', '.KmlWlmKK', 'KmlWWlmmK', 'KmlWWlmK.', 'KmlWWWlmK', 'KpmlWlmpK', '.KpmmmpK.', '..KKKKK..']];
// the beam: a bright line a little over the floor, its own glow; it flickers where it strikes
function dpBeamPiece(s, a, b, t) { const ph = Math.floor(t / 70), n = Math.round(Math.hypot(s[2] - s[0], s[3] - s[1])); for (let i = Math.round(a * n); i <= Math.round(b * n); i++) {
      const x = Math.round(lerp(s[0], s[2], i / (n || 1))), y = Math.round(lerp(s[1], s[3], i / (n || 1))) - 6;
      lx.fillStyle = '#ffffff'; lx.fillRect(X(x), Y(y), 1, 1); if ((i + ph) % 5) { lx.fillStyle = '#c8f0ff'; if (s[1] === s[3]) { lx.fillRect(X(x), Y(y) - 1, 1, 1); lx.fillRect(X(x), Y(y) + 1, 1, 1); } else { lx.fillRect(X(x) - 1, Y(y), 1, 1); lx.fillRect(X(x) + 1, Y(y), 1, 1); } } } }
// where it strikes, a white star flickers (the beam itself is drawn in the scene: dpBeamPiece)
function dpBeamDraw(t) { const B = DP.H.beam; if (!B) return; const ph = Math.floor(t / 70);
  const e = B.segs[B.segs.length - 1]; if (ph % 2) { lx.fillStyle = '#ffffff'; lx.fillRect(X(e[2]) - 2, Y(e[3] - 6), 5, 1); lx.fillRect(X(e[2]), Y(e[3] - 6) - 2, 1, 5); } }
function dpEyes(t) { for (const c of DP.H.crawl) { if (c.dead) continue; const x = X(c.x), y = Y(c.y) - (c.st === 'tele' ? 4 : 3), hot = c.st === 'tele' || c.st === 'lunge'; if (x < -4 || y < -4 || x > cam.lw + 4 || y > cam.lh + 4) continue;
    lx.fillStyle = hot ? '#ffffff' : '#d29cff'; lx.fillRect(x - 2, y, 1, 1); lx.fillRect(x + 2, y, 1, 1); } }

/* ---------- the hall's frame ---------- */
function dpHallLights(m, L, t) { const H = DP.H, S = DP.J.hall.spots, fl = .85 + .15 * Math.sin(t * .013), out = [];
  for (const q of L) { const col = q[3] === 'fire' ? '190,110,255' : q[3] === 'lamp' || q[3] === 'pearl' ? '200,150,255' : q[3] === 'lantern' ? '180,100,255' : '150,230,255', a = q[3] === 'fire' ? .42 * fl : q[3] === 'shaft' ? .22 : .3; out.push([q[0], q[1], q[2] * .8, col, a, q[0] + q[1]]); }
  if (H.pearl && !H.taken) out.push([m.x, m.y - 30, dpPearlR() * .7, '220,200,255', .2 + .2 * H.c, 77]);
  if (H.take) { const k = ease(ramp(H.take.t, .2, 2.4)); out.push([S.altar[0], S.altar[1] - 30, 120 * k, '150,80,240', .22 * k, 88], [m.x, m.y - 34, 22, '220,190,255', .22 * k, 89]);
    for (const p of DP.J.hall.spots.lamps) out.push([p[0], p[1] - 20, 30 * k, '190,120,255', .3 * k, p[0]]); }
  if (H.hit > 0) H.hit = Math.max(0, H.hit - .03);
  return out; }
DPH.frame = (m, people, dt, t, Hh, img) => { const f0 = performance.now();
  if (!DP.ok || !DP.H) { view(DP.ok ? IMG['hall/deep'] : (DP.blank || (DP.blank = mk(1, 1))), m.x, m.y, 190, {hi: true, void: '#050a14', novig: true}); if (!DP.art) dpArt().catch(() => {}); return new Map(); }
  dpKelpInit(); try { dpHallTick(m, dt, t); } catch (e) { console.error(e); }
  const H = DP.H, S = DP.J.hall.spots; let fx = m.x, fy = m.y - 10;
  if (H.door === 1) { const a = ease(ramp(H.doorT, 0, 1)) * (1 - ease(ramp(H.doorT, 4.4, 5))); fx = lerp(fx, S.door[0], a); fy = lerp(fy, S.door[1] + 10, a); }
  if (!DP.camOk || Math.hypot(fx - DP.cx, fy - DP.cy) > 500) { DP.cx = fx; DP.cy = fy; DP.camOk = true; } const ck = Math.min(1, dt * (H.door === 1 ? 3 : 10)); DP.cx += (fx - DP.cx) * ck; DP.cy += (fy - DP.cy) * ck;
  const sh = DP.shk || 0; view(IMG['hall/deep'], DP.cx + Math.round((Math.random() * 2 - 1) * sh), DP.cy + Math.round((Math.random() * 2 - 1) * sh * .6), 190, {hi: true, void: '#050a14', novig: true});
  if (dp3() && W3D.on) { const hits = DP3.draw(m, people, dt, t); DP.amb = (DP.amb || 0) - dt; if (DP.amb <= 0) { DP.amb = 4.6; sfx('dp_drone'); } if (Math.random() < dt * .4) sfx('dp_bubble'); const C = DP.cost, d = performance.now() - f0; C.n++; C.ms += d; C.max = Math.max(C.max, d); return hits; }
  dpFishDraw(dt, t);
  if (H.intro) for (const p of people) if (p.e === m) p.alpha = ramp(H.intro.t, .2, 1.2);
  const hits = drawScene(people, null, null, dpHallObjs(m, dt, t));
  dpBeamDraw(t); dpPartsDraw(); wlFx(dt, m.loc); drawPuffs(dt);
  for (const s of S.shafts) dpShaft(s[0], s[1], s[2], t, 1); dpShaft(S.prism[0], S.prism[1] - 4, 12, t, .8);
  const L = dpLights(m); dpDark(m, L, t); dpEyes(t); dpBubbles(dt);
  lights(dpHallLights(m, L, t), t);
  lx.fillStyle = 'rgba(20,70,90,.08)'; lx.fillRect(0, 0, cam.lw, cam.lh); vignette(.35);
  if (H.hit > 0 || H.flash > 0) { lx.fillStyle = H.hit > 0 ? `rgba(90,20,120,${(.35 * H.hit).toFixed(3)})` : `rgba(220,180,255,${(.18 * H.flash).toFixed(3)})`; lx.fillRect(0, 0, cam.lw, cam.lh); }
  if (H.intro) { lx.fillStyle = `rgba(230,240,255,${(.8 * (1 - ramp(H.intro.t, 0, 1.2))).toFixed(3)})`; lx.fillRect(0, 0, cam.lw, cam.lh); }
  DP.amb = (DP.amb || 0) - dt; if (DP.amb <= 0) { DP.amb = 4.6; sfx('dp_drone'); } if (Math.random() < dt * .4) sfx('dp_bubble');
  const C = DP.cost, d = performance.now() - f0; C.n++; C.ms += d; C.max = Math.max(C.max, d); return hits; };
window.dpCost = () => { const C = DP.cost, r = {frames: C.n, avgMs: C.n ? +(C.ms / C.n).toFixed(2) : 0, maxMs: +C.max.toFixed(2), crawl: DP.H ? DP.H.crawl.length : 0, parts: DP.parts.length}; DP.cost = {n: 0, ms: 0, max: 0}; return r; };
DPH.from = () => DP.labAt || [dpSpot('arrive')[0], dpSpot('arrive')[1], 'back'];
DPH.enter = () => { DP.camOk = false; DP.leaving = false; if (!DP.H || DP.labAt) { dpHallNew(DP.labDone); if (DP.labPz) { DP.H.pearl = 1; DP.H.c = 1; } } else if (DP.H.taken && !DP.H.take) dpHallNew(false); DP.labAt = null; DP.labDone = false; DP.labPz = false; if (typeof music === 'function') music(null); DP.amb = .5; };
DPH.joy = (m, J) => { const H = DP.H; if (!H) return true; if (H.door === 1 || H.take || H.stag > 0) return true; const S = DP.J.hall.spots;
  // (the mirrors no longer turn when you walk into them: seven in a lattice, they would turn by accident. The round turn button does it: dpPzBtn)
  // down out of the shaft of light you came in by: back up to your boat
  const E = S.exit; if (J.y > .5 && m.y > E[1] - 10 && Math.abs(m.x - E[0]) < 16 && !H.taken) { dpToSea(false); return true; }
  return true; };
DPH.tap = (e, m, x, y) => { const H = DP.H; if (!H || H.door === 1 || H.take) return true; if (H.stag > 0) return true; const S = DP.J.hall.spots;
  if (dp3()) return DP3.tap(e, m, x, y);
  if (!H.pz.done) for (let i = 0; i < DPZ.mir.length; i++) { const p = dpPzXY(DPZ.mir[i][0], DPZ.mir[i][1]); if (Math.abs(x - p[0]) < 10 && y > p[1] - 19 && y < p[1] + 7) { if (Math.hypot(m.x - p[0], m.y - p[1] - 8) < 26) dpTurn(i); else wlGo(m, p[0], p[1] + 9, () => dpTurn(i)); return true; } }
  const E = S.exit; if (Math.abs(x - E[0]) < 16 && y > E[1] - 8 && !H.taken) { wlGo(m, E[0], E[1] - 2, () => dpToSea(false)); return true; }
  wlGo(m, x, y + 6); holdWalk(e, scenes.town, (x, y) => { const m = WL.me; if (m.loc === DEEP && !m.ko && !(DP.H && (DP.H.stag > 0 || DP.H.take || DP.H.door === 1))) wlGo(m, x, y + 6); }); return true; };

/* ================= THE GAME'S OWN FUNCTIONS, WRAPPED (the way sea.js, pirate.js and kraken.js do it) ================= */
function dpWrap() { if (dpWrap.done || typeof SEH === 'undefined') return; dpWrap.done = true;
  { const fr = SEH.frame; SEH.frame = (m, people, dt, t, H) => { try { dpWatch(m, dt); dpSeaTick(dt); } catch (e) { console.error(e); } return fr(m, people, dt, t, H); }; }
  { const se = window.seaExtra; window.seaExtra = (out, m, dt, t, onScr) => { if (se) se(out, m, dt, t, onScr); try { if (sea3() && window.DP3) DP3.bow(out, m, t); dpKoralObj(out, t); } catch (e) { console.error(e); } }; }
  { const sc = window.seaCam; window.seaCam = (fx, fy, m) => { const A = DP.A; if (A && dpIsle() && sea3() && window.DP3) return DP3.cam(); if (A && dpIsle()) { const L = dpLag(), B = OC.boat, k = A.ph === 'glow' ? ease(ramp(A.t, 0, 2.2)) : A.ph === 'after' ? ease(ramp(A.t, 0, 1.6)) : 1; return [lerp(B.x, L[0], k), lerp(B.y - 20, L[1] - 50, k)]; } return sc ? sc(fx, fy, m) : null; }; }
  { const bs = boatStep; boatStep = function (m, dt) { if (DP.A && OC.sail) { const B = OC.boat; B.v *= Math.exp(-dt * 6); B.av = 0; seaSlide(B, ves(B), Math.cos(B.a) * B.v * dt, Math.sin(B.a) * B.v * dt); m.x = B.x; m.y = B.y; m.walk = false; m.path = []; m.todo = null; OC.tgt = null; return; } return bs.apply(this, arguments); }; }
  { const tp = SEH.tap; SEH.tap = (e, m, x, y) => { if (DP.A) { dpSeaNext(); return true; } return tp(e, m, x, y); }; }
  { const jy = SEH.joy; SEH.joy = (m, J) => { if (DP.A) return true; return jy ? jy(m, J) : false; }; }
  { const jv = joyVec; joyVec = function () { const m = WL.me; return m && scene === scenes.town && ((m.loc === SEA && DP.A) || (m.loc === DEEP && DP.H && (DP.H.stag > 0 || DP.H.take || DP.H.door === 1))) ? null : jv(); }; }
  { const ws = wlStep; wlStep = function (e, dt) { if (e === WL.me && e.loc === DEEP && DP.H && (DP.H.take || DP.H.door === 1 || DP.H.stag > 0)) { e.walk = false; e.path = []; return; } return ws(e, dt); }; }
  { const q = quiet; quiet = function (now) { const m = WL.me; if (m && scene === scenes.town && (m.loc === DEEP || (m.loc === SEA && DP.A))) return false; return q(now); }; }
  { const jb = window.jwBusy; window.jwBusy = () => (jb ? jb() : false) || !!DP.A; }
  { const mp = seaMusPick; seaMusPick = function (dt) { if (DP.A) { if (MUS.want) music(null); return; } return mp.apply(this, arguments); }; }
  if (VES.blight) { const ov = VES.blight.over; VES.blight.over = (B, bob, t) => { if (ov) ov(B, bob, t); try { dpBowLantern(B, bob, t); } catch (e) { console.error(e); } }; }
  if (typeof PQ_GOAL !== 'undefined' && !PQ_GOAL[12]) PQ_GOAL[12] = 'Sail for the fog';
}
setInterval(() => { if (DP.A && (scene !== scenes.town || !WL.me || WL.me.loc !== SEA) && !DP.A.go) dpSeaEnd(); }, 400);
// THE TURN BUTTON (his rule: round icon buttons in the world): shows while you stand by a mirror of the light puzzle; it turns that one
const dpPzBtn = typeof rndBtn === 'function' ? (() => { const b = rndBtn('dpTurnBtn', 'turn', 'Turn'); b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); const m = WL.me, H = DP.H;
  if (!m || !H || H.stag > 0 || H.take || H.door === 1) return; const i = dpPzNear(m); if (i >= 0) dpTurn(i); }); return b; })() : null;
setInterval(() => { if (!dpPzBtn) return; const m = WL.me, H = DP.H; rndShow(dpPzBtn, !!(m && H && scene === scenes.town && m.loc === DEEP && !WL.fading && !H.take && H.door !== 1 && dpPzNear(m) >= 0)); }, 120);

/* ================= THE LAB: the Sea menu ================= */
window.deepLab = k => { if (!dpLab()) { toast('Only in the lab on this computer'); return; } if (!DP.J || typeof PQ === 'undefined' || !PQ.ship) { toast('Brinekin Deep is still loading'); return; }
  document.querySelectorAll('.modal.on').forEach(q => q.classList.remove('on')); if (DP.A) dpSeaEnd();
  const set = s => { PQL.s = s; PQL.h = 15; PQL.isle = 1; delete PQL.next; pqSave(); pqSet(s); };
  if (k === 'reset') { dpB5Set('lantern', 0); try { localStorage.removeItem('m2lab_deep'); localStorage.removeItem('m2_dp_seen'); localStorage.removeItem('m2_dp_hint'); } catch (e) {} DP.seen = false; DP.H = null; toast('Brinekin Deep reset'); return; }
  set(Math.max(11, Math.min(dpS(), 11))); dpB5Set('lantern', 0);
  const go2 = fn => { const f = () => fn(); if (scene === scenes.town && WL.me) f(); else go('town', () => setTimeout(f, 450)); };
  if (k === 'arrive') { DP.H = null; try { localStorage.removeItem('m2_dp_seen'); } catch (e) {} DP.seen = false;
    Promise.all([dpArt(), typeof krArt === 'function' ? krArt() : 0]).then(() => go2(() => { seaLab(); const t0 = performance.now(), iv = setInterval(() => { const m = WL.me; if (m && m.loc === SEA && scene === scenes.town && !WL.fading && OC.layers) { clearInterval(iv); if (OC.cut) cutEnd(true);
      setTimeout(() => { const I = dpIsle(), L = dpLag(), B = OC.mine; OC.boat = B; OC.sail = true; B.at = -1; B.x = I.x - 60; B.y = L[1]; B.a = 0; B.v = 0; B.av = 0; m.x = B.x; m.y = B.y; OC.camOk = false; DP.noAuto = 0; netMove(); }, 80); } else if (performance.now() - t0 > 9000) clearInterval(iv); }, 60); })); return; }
  if (k === 'mirrors') { try { localStorage.removeItem('m2_dp_hint'); } catch (e) {} k = 'hall'; DP.labPz = true; }   // (the mirror room's doorway, the pearl in hand, the whisper again)
  if (k === 'hall' || k === 'sanctum') { try { const D = JSON.parse(localStorage.getItem('m2lab_deep') || 'null') || {}; D.t = Date.now() - (k === 'sanctum' ? 1e6 : 0); localStorage.setItem('m2lab_deep', JSON.stringify(D)); } catch (e) {}
    DP.labDone = k === 'sanctum'; DP.labAt = k === 'sanctum' ? [288, 236, 'back'] : DP.labPz ? [436, 430, 'right'] : null; DP.H = null; DP.ret = null;
    dpArt().then(() => go2(() => { const m = WL.me; if (m.loc === DEEP) { const xf = $('#xfade'); xf.classList.add('on'); setTimeout(() => { const sp = DPH.from(); DPH.enter(); m.x = sp[0]; m.y = sp[1]; m.dir = 'back'; m.path = []; DP.camOk = false; netMove(); xf.classList.remove('on'); }, 240); return; }
      WL.fading = false; wlDoor(DEEP); }), () => toast('Brinekin Deep is not loading')); } };
if (typeof LAB !== 'undefined' && LAB) { const add = () => { const g = document.querySelector('#seaLabModal .slg'); if (!g) return false;
    for (const [n, k] of [['Deep: arrive', 'arrive'], ['Deep: sunken hall', 'hall'], ['Deep: mirror room', 'mirrors'], ['Deep: sanctum', 'sanctum'], ['Deep: reset', 'reset']]) { const b = document.createElement('button'); b.className = 'btn dark'; b.textContent = n; b.onclick = () => { try { deepLab(k); } catch (e) { console.error(e); toast(e.message); } }; g.appendChild(b); } return true; };
  if (!add()) { const iv = setInterval(() => { if (add()) clearInterval(iv); }, 500); } }
// the lab's handle on the light puzzle (check pictures, tests): dpPz.trace(states), dpPz.set(states), dpPz.solve()
if (dpLab()) window.dpPz = {Z: DPZ, trace: st => dpPzTrace(DPZ, st || (DP.H ? DP.H.mir : DPZ.st0)), set: st => { if (!DP.H) return; DP.H.mir = st.slice(); dpBeam(); return DP.H.beam; }, solve: () => window.dpPz.set(DPZ.sol)};
