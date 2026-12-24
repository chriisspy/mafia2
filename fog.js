/* ================= CROSSING THE FOG, AND THE KRAKEN REMATCH (2 Dec 2026, World Update 3, batch 6) =================
   The quest (wallet.pq): 12 "Cross the fog" (batch 5's three things won: the ghost crew, the Brinekin lantern, the fog chart) -> 13 the kraken is dead,
   ROT ISLAND lies open ahead ("Find Blight on the skull island": rot.js, blight.js).
   THE FOG BANK  north of the open sea, between Dead Calm Cove and Coconut Cay (FGN.x0 - x1), from FGN.y0 north to the skull island (FGN: its south face
                 wobbles). Drawn here as a scene object over everything in it (fgFogObj): two tileable noise fields (made once, fgNz) anchored to the
                 sea and drifting, worked out a pixel at a time (fgDrawFog): every edge is noise-made puffs in the 4 x 4 dither, never a line.
                 pq 9 - 11, or pq 12 in anything but The Reckoning: sailing into it gently turns her back (fgSteer, sea.js's edge nudge idea: her heading bent
                 out, she loses way, she is eased out) and one short line from the crew. pq 8 is batch 4's kraken (kraken.js, untouched). pq 13+: parted.
   THE LANE      pq 12 in The Reckoning: as she noses into the bank at the chart's mouth (FGN.lane[0]) the Brinekin Lantern on her bow (deep.js) flares
                 purple and BURNS A LANE: a ring of clear water round her (fgRing: an ellipse along her, wobbling, lifted above her for her rig) cut out of
                 the fog in dithered steps, the fog lit purple at its edge, curls of fog peeling back round the rim, glowing motes. The chart's route (smug.js)
                 glows faintly on the water ahead (FGN.lane, its dashes flowing toward the island). Stray off it: the ring closes in, the fog turns her back
                 onto it and she loses way. In the bank she sails slow (FGN.slow): about 45 - 55 s to the kraken. Wrecks and masts stand out of the water
                 along the lane (fgWrecks: drawn here in pixels, outlined, faded into the water), drowned debris floats, lightning glows inside the fog,
                 moans and a sunken bell far off, the music gone to the drone.
   THE REMATCH   FGN.krAt px along the lane the kraken rises again (kraken.js krStart({re}): the same head, eye and arms, the same deck fight: walk to a gun,
                 hold, slide, let go). This time it can die: THE KRAKEN bar (#fogBoss) across the top, three phases (FGN.ph):
                   1  arms only, the head watching from far off in the fog.
                   2  the head dives and comes up close beside her: shoot it (fogBallHead). Every so often it dives and HEALS (FGN.heal) and comes up elsewhere.
                   3  its eye burns red, the arms come faster; near the end it tries one last dive to heal (FGN.lastHeal).
                 Arms hurt low dive away to heal too (a fresh one rises). THE HARPOON (Pete's yard, peteHas('harpoon')): a round harpoon button: it pins the arm
                 nearest her bow (it strains on the line, can't strike, can't dive) or, in phase 3, the head (it can't dive). Without it the fight can be won,
                 but it dives and heals. The ghost crew (ghostCrew()) reloads her guns faster (FGN.ghost). Double Powder (smug.js: one keg spent as it rises)
                 doubles every hit. Copper Hull: more health (FGN.copper). Her health is kraken.js's (KRA.hp, the heart bar).
                 LOST    a great wave, black: she is washed back out of the fog at its mouth, nothing lost, a line from the crew. Try again.
                 WON     its arms thrash and sink, the head rears up shrieking, its eye goes out, it sinks backward into a whirlpool; THE FOG PARTS (the ring
                         blows out, the bank thins away) and the view opens north to ROT ISLAND (rotSpot, rot.js draws it) under purple lightning. pq 13.
   THE SERVER: functions/fog.js (fogStart as it rises: the clock; fogWin: pq 12 -> 13, refused under 60 s after fogStart; the phone keeps the kraken
   alive until FGN.minFight s). In the lab on this computer fgLocal stands in (localStorage m2lab_fog; the quest step stays in m2lab_pirate).
   HOW IT HOOKS IN: loaded after deep.js (fogLoad). It wraps SEH.frame / SEH.tap / SEH.joy, window.seaExtra, window.seaCam, window.seaEnterHook, boatStep,
   joyVec, quiet, seaMusPick, pqQuest's lines (PQ_GOAL / PQ_DONE 13). It gives kraken.js window.fogFight / fogFx / fogHeadSpot / fogHeadAt / fogBallHead /
   fogArmHit / fogDmg / fogWallK (kraken.js calls them only in the rematch, A.re).
   THE LAB: the Sea menu, "Fog: ..."; window.fogLab(k). Frame cost: window.fogCost(). */
const FGN = {y0: 1700, x0: 2440, x1: 3500,   // the bank's south face (it wobbles round this), its west and east faces (Dead Calm Cove and Coconut Cay are outside)
  // THE CHART'S ROUTE through it (sea px): its mouth just south of the face, winding north to the skull island; the kraken waits krAt px along it
  // (it winds back and forth through the south of the bank: the kraken rises far enough from the island that the fight never shows it; the rest, after it, runs north to it)
  lane: [[2560, 1800], [2600, 1640], [3000, 1620], [3360, 1640], [3400, 1520], [3050, 1490], [2700, 1500], [2540, 1420], [2620, 1330], [2950, 1320], [3200, 1240], [3150, 1080], [2975, 940]],
  laneW: 80, laneOut: 300, mouth: 170, krAt: 1960, slow: .62, turn: 150, near: 700,
  /* THE FIGHT: its health | where phases 2 and 3 begin | an arm hit, an arm killed, a head hit (x2 with Double Powder) | a dive heals this (capped at the
     phase's top), its last dive | s the phone keeps it alive (the server's 60 + a margin) | s it stays up (2, 3) | s under | her health, x with copper |
     reload x with the ghost crew | the arms' blows x | their tempo by phase */
  boss: 100, ph: [66, 33], armHit: 1.2, armKill: 4, headHit: 3.5, heal: 7, lastHeal: 12, last: 12, minFight: 64, up: [9, 12], under: 2.6,
  hp: 100, copper: 1.5, ghost: .65, dmg: .8, atk: [1, .88, .7],
  harpRl: 9, pin: 8, pinHead: 9, harpRange: 380,   // the harpoon: reload s | an arm pinned s | the head pinned s | its reach
  die: 7.4, part: 8.2, motes: 44, cap: 60};
if (SEA3D) { for (const k of ['y0', 'x0', 'x1', 'laneW', 'laneOut', 'mouth', 'krAt', 'near']) FGN[k] = Math.round(FGN[k] * SEA_FAR); FGN.lane = FGN.lane.map(p => seaFar(p[0], p[1])); }   // (23 Dec 2026: the 3D sea lies further apart, sea.js SEA_FAR)
const FG_LINES = {back: ["Nobody sails out of that, captain.", "Too thick. We'd never find the way.", "Bring her about. Not in there."],
  boat: ["Not in this. We need The Reckoning."], wrong: ["Wrong way in. Follow the chart."], lost: ["The fog spat us out... Again, captain?"]};
const FG = {J: null, tex: null, F: null, M: null, P: null, c: null, f: null, sc: null, ring: null, motes: [], gl: [], curl: [], said: 0, saidAt: 0, moanT: 6, bellT: 14, drT: 0,
  rSet: false, nvT: 0, vis: 0, black: 0, wr: null, cost: {n: 0, ms: 0, max: 0}, ys: null, cam: null, L: null, part: 0};
const fgLab = () => typeof LABLOCAL !== 'undefined' && LABLOCAL;
const FGL = (() => { try { return JSON.parse(localStorage.getItem('m2lab_fog') || 'null') || {}; } catch (e) { return {}; } })();
const fgSave = () => { try { localStorage.setItem('m2lab_fog', JSON.stringify(FGL)); } catch (e) {} };
const fgS = () => (typeof PQ !== 'undefined' ? PQ.s | 0 : 0);
const fgRnd = (a, b) => a + Math.random() * (b - a);
const fgHas = k => !!(window.peteHas && peteHas(k));

/* ---------- the server (functions/fog.js), or this computer standing in for it in the lab ---------- */
function fgLocal(op) { const bad = m => { throw new Error(m); }, s = PQL.s | 0, B5 = window.smugB5 ? smugB5() : {}, ok = B5.ghost && B5.lantern && B5.map;
  if (op === 'fogStart') { if (s < 12 || !ok) bad('Not yet.'); if (s === 12) { FGL.t = Date.now(); fgSave(); } return {s}; }
  if (op === 'fogWin') { if (s < 12 || !ok) bad('Not yet.'); const got = s === 12; if (got) { const dt = Date.now() - (FGL.t || 0); if (!FGL.t || dt > 30 * 60000) bad('No fight.'); if (dt < 60000) bad('Too quick.');
      PQL.s = 13; pqSave(); FGL.t = 0; fgSave(); } return {s: PQL.s | 0, got}; }
  bad('Unknown action.'); }
const fgOp = op => fgLab() ? Promise.resolve().then(() => fgLocal(op)) : srv(op, {});

/* ---------- sounds (the game's synth) ---------- */
const fgH = (d, o) => (typeof seaHiss === 'function' ? seaHiss(d, o) : hiss(Math.min(d, 1), o));
SFX.fg_moan = () => { const f = 62 + Math.random() * 34; tone(f, 3.4, {type: 'sawtooth', vol: .02, to: f * .7, vib: [3, 5]}); tone(f * 1.5, 2.8, {type: 'triangle', vol: .016, to: f * 1.05, vib: [4, 4], at: .35}); fgH(3.6, {vol: .03, lp: 280, att: 1.3}); };
SFX.fg_bell = () => { [392, 784, 1176].forEach((f, i) => tone(f, 2.6 - i * .7, {type: 'sine', vol: .028 / (i + 1), vib: [2, 1]})); };   // a drowned ship's bell, far off
SFX.fg_ignite = () => { fgH(2.2, {vol: .12, hp: 900, att: .4}); tone(110, 2.4, {type: 'sine', vol: .07, to: 220}); [523, 784, 1047].forEach((f, i) => tone(f, 1.8, {type: 'sine', vol: .03, at: .2 + i * .15, vib: [5, 3]})); };
SFX.fg_harp = () => { tone(180, .12, {type: 'square', vol: .08, to: 90}); fgH(.5, {vol: .1, bp: 2200, att: .01}); tone(900, .35, {type: 'sawtooth', vol: .025, to: 300, at: .02}); };
SFX.fg_pin = () => { tone(70, .4, {type: 'triangle', vol: .18, to: 40}); fgH(.4, {vol: .12, lp: 800, att: .01}); tone(140, .6, {type: 'square', vol: .03, to: 120, vib: [18, 6], at: .1}); };
SFX.fg_heal = () => { for (let i = 0; i < 8; i++) tone(140 + Math.random() * 120, .12, {type: 'sine', vol: .04, to: 260 + Math.random() * 200, at: i * .12}); fgH(1.4, {vol: .06, lp: 500, att: .3}); };
SFX.fg_dive = () => { fgH(1.6, {vol: .16, lp: 700, att: .05}); tone(60, 1.4, {type: 'sine', vol: .12, to: 34}); };
SFX.fg_death = () => { tone(52, 5, {type: 'sawtooth', vol: .2, to: 24, vib: [5, 6]}); tone(78, 4.4, {type: 'sawtooth', vol: .1, to: 40, vib: [7, 4]}); tone(26, 6, {type: 'sine', vol: .22, to: 18}); fgH(6, {vol: .2, lp: 380, att: .4}); };
SFX.fg_boom = () => { tone(38, 2.6, {type: 'sine', vol: .26, to: 22}); fgH(2.4, {vol: .14, lp: 300, att: .02}); };
SFX.fg_part = () => { fgH(4, {vol: .08, hp: 1200, att: 2}); [262, 330, 392, 494, 523].forEach((f, i) => tone(f, 3.4, {type: 'sine', vol: .025, at: .4 + i * .3, vib: [4, 2]})); };

/* ================= THE LANE: the chart's route as a line of points (cumulative length), the nearest point on it ================= */
function fgLane() { if (FG.L) return FG.L; const P = FGN.lane, S = [0]; for (let i = 1; i < P.length; i++) S.push(S[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); return FG.L = {P, S, len: S[S.length - 1]}; }
// the point s px along it
function fgAt(s) { const L = fgLane(), P = L.P, S = L.S; s = clamp(s, 0, L.len); let i = 1; while (i < S.length - 1 && S[i] < s) i++; const k = (s - S[i - 1]) / ((S[i] - S[i - 1]) || 1);
  return [lerp(P[i - 1][0], P[i][0], k), lerp(P[i - 1][1], P[i][1], k), Math.atan2(P[i][1] - P[i - 1][1], P[i][0] - P[i - 1][0])]; }
// the nearest point to (x, y) on the part of it between s0 and s1: {x, y, s, d}
function fgNear(x, y, s0, s1) { const L = fgLane(), P = L.P, S = L.S; let best = null;
  for (let i = 1; i < P.length; i++) { if (S[i] < s0 || S[i - 1] > s1) continue; const ax = P[i - 1][0], ay = P[i - 1][1], dx = P[i][0] - ax, dy = P[i][1] - ay, l2 = dx * dx + dy * dy || 1;
    let k = clamp(((x - ax) * dx + (y - ay) * dy) / l2, 0, 1); const sk = S[i - 1] + k * (S[i] - S[i - 1]); if (sk > s1) k = (s1 - S[i - 1]) / ((S[i] - S[i - 1]) || 1); if (sk < s0) k = (s0 - S[i - 1]) / ((S[i] - S[i - 1]) || 1);
    const px = ax + dx * k, py = ay + dy * k, d = Math.hypot(x - px, y - py); if (!best || d < best.d) best = {x: px, y: py, s: S[i - 1] + k * (S[i] - S[i - 1]), d}; }
  return best || {x, y, s: 0, d: 1e9}; }

/* ================= THE BANK: where it is (its faces wobble slowly), how deep a point is in it ================= */
const fgYs = (x, tt) => FGN.y0 + 22 * Math.sin(x * .011 + tt * .25) + 12 * Math.sin(x * .037 - tt * .4);
const fgXw = (y, tt) => FGN.x0 + 16 * Math.sin(y * .013 + 1 + tt * .3) + 8 * Math.sin(y * .041 - tt * .5);
const fgXe = (y, tt) => FGN.x1 + 16 * Math.sin(y * .012 + 4 + tt * .27) + 8 * Math.sin(y * .039 + tt * .45);
// px into the bank (< 0 outside) and the way out of it (its nearest face)
function fgDepth(x, y) { const tt = performance.now() / 1000, dS = fgYs(x, tt) - y, dW = x - fgXw(y, tt), dE = fgXe(y, tt) - x, d = Math.min(dS, dW, dE);
  return {d, nx: d === dW ? -1 : d === dE ? 1 : 0, ny: d === dS ? 1 : 0}; }
// is the view anywhere near it
const fg3 = () => !!window.FOG3 && FOG3.sea();   // (23 Dec 2026: the 3D sea; how all this looks there is w3fog.js)
function fgViewNear(pad) { if (fg3()) { const l = FOG3.look(); return l[0] + 230 > FGN.x0 - pad && l[0] - 230 < FGN.x1 + pad && l[1] - 340 < FGN.y0 + 40 + pad; } return cam.x + cam.lw > FGN.x0 - pad && cam.x < FGN.x1 + pad && cam.y < FGN.y0 + 40 + pad; }
// the bank is drawn: pq 9 - 12 (not 8: batch 4's kraken is as it was), and while it parts
const fgShown = () => { const s = fgS(); return (s >= 9 && s <= 12) || !!(FG.sc && FG.sc.k === 'part'); };

/* ================= THE FOG'S PICTURES (made once, when the bank is first near): two tileable billow textures ================= */
const FG_B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
function fgNoise(seed, N) { const out = new Float32Array(N * N); let amp = 1, tot = 0, sd = seed; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  for (const cell of [64, 32, 16, 8]) { const n = N / cell, g = new Float32Array(n * n); for (let i = 0; i < n * n; i++) g[i] = rnd();
    for (let y = 0; y < N; y++) { const gy = y / cell, j0 = Math.floor(gy) % n, j1 = (j0 + 1) % n; let fy = gy - Math.floor(gy); fy = fy * fy * (3 - 2 * fy);
      for (let x = 0; x < N; x++) { const gx = x / cell, i0 = Math.floor(gx) % n, i1 = (i0 + 1) % n; let fx = gx - Math.floor(gx); fx = fx * fx * (3 - 2 * fx);
        out[y * N + x] += amp * lerp(lerp(g[j0 * n + i0], g[j0 * n + i1], fx), lerp(g[j1 * n + i0], g[j1 * n + i1], fx), fy); } }
    tot += amp; amp *= .55; }
  for (let i = 0; i < N * N; i++) out[i] /= tot; return out; }
// (3 Dec, the coordinator's note: "big FLAT purple slabs with hard straight edges" at the bottom of the rematch's framing) the fog is now made pixel by pixel
// each frame (fgDrawFog): two tileable noise fields (made once) give it its billows, they drift at two speeds and scales (never a seam, never a tile); how deep
// a pixel is in the fog (from the bank's faces and from the ring's rim) is mixed with the same noise, so every edge is puffs, dithered in the 4 x 4 order, never a
// line; near the rim the noise is turned round the ring's middle a little, to and fro, so the edge curls; the lantern and the lightning lift its tones (no smooth wash).
function fgNz() { if (FG.nz) return FG.nz; const N = 256, nm = v => { let lo = 1, hi = 0; for (const q of v) { if (q < lo) lo = q; if (q > hi) hi = q; } for (let i = 0; i < v.length; i++) v[i] = (v[i] - lo) / ((hi - lo) || 1); return v; };
  return FG.nz = {N, a: nm(fgNoise(11, N)), b: nm(fgNoise(29, N))}; }
const fgTex = fgNz;
// its tones, dark to lantern-lit (whole RGBA words for the pixel pass)
const FG_PAL = ['#0e0a18', '#151022', '#1d1730', '#272040', '#342b55', '#46396e', '#5d4b8e', '#7a5fb4', '#9c80dc'];
const FG_PW = (() => { const o = new Uint32Array(FG_PAL.length); FG_PAL.forEach((h, i) => { const r = parseInt(h.slice(1, 3), 16), g = parseInt(h.slice(3, 5), 16), b = parseInt(h.slice(5, 7), 16); o[i] = (255 << 24 | b << 16 | g << 8 | r) >>> 0; }); return o; })();

/* ================= THE RING the lantern burns: an ellipse along her (ground), wobbling, lifted above her for her rig ================= */
// R: {x, y (sea, its middle), a (her heading), ra, rb (along / across, ground px), up (px lifted at its top), s (scale)}; points on the screen
function fgRingPts(R, s, t, out) { out.length = 0; const c = Math.cos(R.a), sn = Math.sin(R.a), N = 44, tt = t / 1000;
  for (let i = 0; i < N; i++) { const th = i / N * TAU2, w = 1 + .07 * Math.sin(th * 3 + tt * .7) + .045 * Math.sin(th * 7 - tt * 1.1) + .03 * Math.sin(th * 13 + tt * 1.7);
    const ga = Math.cos(th) * R.ra * s * w, gb = Math.sin(th) * R.rb * s * w, gx = c * ga - sn * gb, gy = (sn * ga + c * gb) * .55, l = Math.hypot(gx, gy) || 1;
    out.push([R.x + gx - cam.x, R.y + gy - Math.max(0, -gy / l) * R.up * s - cam.y]); }
  return out; }
// a closed shape's span on each screen row (its leftmost and rightmost crossing): lo / hi arrays, filled for rows it covers
function fgSpans(P, H, lo, hi) { lo.fill(1e9, 0, H); hi.fill(-1e9, 0, H); for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length]; if (a[1] === b[1]) continue;
    const y0 = Math.max(0, Math.ceil(Math.min(a[1], b[1]) - .5)), y1 = Math.min(H - 1, Math.floor(Math.max(a[1], b[1]) - .5));
    for (let y = y0; y <= y1; y++) { const x = a[0] + (y + .5 - a[1]) * (b[0] - a[0]) / (b[1] - a[1]); if (x < lo[y]) lo[y] = x; if (x > hi[y]) hi[y] = x; } } }
const FG_RP = [], FG_LO = new Float32Array(2048), FG_HI = new Float32Array(2048);

/* ================= THE FOG, DRAWN: a scene object over everything in the bank ================= */
function fgCanv(W, H) { if (!FG.F || FG.F.width !== W || FG.F.height !== H) { FG.F = mk(W, H); FG.M = mk(W, H); FG.fg = FG.F.getContext('2d'); FG.mg = FG.M.getContext('2d'); FG.fg.imageSmoothingEnabled = false; FG.mg.imageSmoothingEnabled = false; FG.P = null; } }
function fgDrawFog(t, vis) { const W = cam.lw, H = cam.lh, Z = fgNz(), N = Z.N, NA = Z.a, NB = Z.b; fgCanv(W, H); const g = FG.fg, tt = t / 1000, cx = Math.round(cam.x), cy = Math.round(cam.y);
  if (!FG.id || FG.id.width !== W || FG.id.height !== H) { FG.id = g.createImageData(W, H); FG.u32 = new Uint32Array(FG.id.data.buffer); } const U = FG.u32; U.fill(0);
  const EDGE = 36, sides = !(FG.c || FG.f), R = FG.ring && FG.ring.s > .02 ? FG.ring : null, Lp = FG.lp;
  const ys = FG.ys && FG.ys.length === W ? FG.ys : (FG.ys = new Float32Array(W)); for (let x = 0; x < W; x++) ys[x] = fgYs(cx + x, tt) - cy;
  // the ring, in its own numbers: its middle on the screen, the turn to its axes (ground), its radii, the lift above it for her rig
  let rx = 0, ry = 0, rc = 1, rs = 0, ra = 1, rb = 1, up = 0, swA = 0; if (R) { rx = R.x - cx; ry = R.y - cy; rc = Math.cos(R.a); rs = Math.sin(R.a); ra = R.ra * R.s; rb = R.rb * R.s; up = R.up * R.s; swA = .16 * Math.sin(tt * .37) + .07 * Math.sin(tt * .61 + 1); }
  const lit = Lp && R ? (FG.c ? .5 + .5 * FG.c.lit : 1) : 0, lpx = Lp ? Lp[0] - cx : 0, lpy = Lp ? Lp[1] - cy : 0, lR = R ? (R.rb * 1.6 + 50) * Math.min(1.6, R.s) : 1;
  const gls = FG.gl.map(q => { const k = Math.sin(Math.min(1, q.t / q.l) * Math.PI) * (q.t % .16 < .08 ? 1 : .55); return [q.x - cx, q.y - cy, q.r, k]; }).filter(q => q[3] > 0), fl = (FG.flash || 0) * 3;
  const aox = cx + Math.round(tt * 3), aoy = cy + Math.round(tt * .8), bt = tt * 9, bt2 = tt * 2.2, M = N - 1, md = v => v & M;   // (N is 256: a mask does what a remainder did. 23 Dec 2026: the same sum for every dot, told in fewer steps, for the lag)
  const CA = FG.ca && FG.ca.length === W ? FG.ca : (FG.ca = new Int32Array(W)), CB = FG.cb && FG.cb.length === W ? FG.cb : (FG.cb = new Int32Array(W));   // (each column's place in the two fields, once a frame)
  const CE = FG.ce && FG.ce.length === W + 1 ? FG.ce : (FG.ce = new Int32Array(W + 1)), ngl = gls.length, DP = 68;
  for (let x = 0; x < W; x++) { CA[x] = md(x + aox); CB[x] = md(Math.round((x + cx) * .7 + bt)); }
  for (let x = -1; x < W; x++) CE[x + 1] = md(Math.round((x + cx) * 1.9 - bt * .5));
  if (R) { const P = FG_RP; P.length = 0; const c = Math.cos(R.a), sn = Math.sin(R.a);   // the ring's sure-clear middle (a plain ellipse well inside the rim): its pixels are skipped
    for (let i = 0; i < 32; i++) { const th = i / 32 * TAU2, ga = Math.cos(th) * ra * .66, gb = Math.sin(th) * rb * .66, gx = c * ga - sn * gb, gy = (sn * ga + c * gb) * .55, l = Math.hypot(gx, gy) || 1; P.push([rx + gx, ry + gy - Math.max(0, -gy / l) * up * .66]); }
    fgSpans(P, H, FG_LO, FG_HI); }
  // (worked out once a 2 x 2 block: how deep in the fog, its billows, its light; then each of the four pixels takes its own place in the 4 x 4 order: crisp)
  for (let y = -(cy & 1); y < H; y += 2) { const wy = cy + y, y0 = Math.max(0, y); let xw = -1e9, xe = 1e9; const yc = Math.min(H - 1, y + 1), skA = R && FG_HI[y0] > FG_LO[y0] && FG_HI[yc] > FG_LO[yc] ? Math.ceil(Math.max(FG_LO[y0], FG_LO[yc])) : 1e9, skB = R ? Math.floor(Math.min(FG_HI[y0], FG_HI[yc])) - 1 : -1;   // (blocks on the sea's own grid: they never swim)
    if (sides) { xw = fgXw(wy, tt) - cx; xe = fgXe(wy, tt) - cx; } const RA = md(y + aoy) * N, RB = md(Math.round((y + cy) * .7 + bt2)) * N, RE = md(Math.round((y + cy) * 1.9 - bt2)) * N, B0 = ((cy + y) & 3) << 2, B1 = ((cy + y + 1) & 3) << 2, rw = y * W, whole = y >= 0 && y + 1 < H;
    for (let x = -(cx & 1); x < W; x += 2) { if (x >= skA && x + 1 <= skB) continue; const xi = x < 0 ? 0 : x; let d = ys[xi] - y; if (sides) { const dw = x - xw, de = xe - x; if (dw < d) d = dw; if (de < d) d = de; } if (d < -40) continue;
      let sx = x, sy = y, near = 0;
      if (R) { const dx = x + .5 - rx, dy = y + .5 - ry, dist = Math.sqrt(dx * dx + dy * dy) + .001, gy = dy / .55, al = (dx * rc + gy * rs) / ra, ac = (-dx * rs + gy * rc) / rb; let q = Math.sqrt(al * al + ac * ac);
        if (dy < 0) q = q / (1 + q * up * (-dy / dist) / dist);   // (lifted above her: her rig stays clear)
        const dr = dist * (1 - 1 / Math.max(q, .01)); if (dr < -40) continue; if (dr < d) d = dr;
        const w = 1 - Math.min(1, Math.abs(dr) / 60); if (w > 0) { const th = (swA + .22 * Math.sin(Math.atan2(dy, dx) * 5 + tt * .45 + dist * .02)) * w; sx -= dy * th; sy += dx * th; near = w; } }   // (the rim turns to and fro, a different way every few puffs along it: it curls)
      let ia, ib; if (near) { ia = md(Math.round(sy) + aoy) * N + md(Math.round(sx) + aox); ib = md(Math.round((sy + cy) * .7 + bt2)) * N + md(Math.round((sx + cx) * .7 + bt)); } else { ia = RA + md(x + aox); ib = RB + CB[xi]; }
      const nb = NB[ib], n = NA[ia] * .55 + nb * .45, deep = d > DP;
      let f = 2; if (!deep) { const ne = NB[near ? md(Math.round((sy + cy) * 1.9 - bt2)) * N + md(Math.round((sx + cx) * 1.9 - bt * .5)) : RE + CE[x + 1]]; f = d / EDGE * 1.5 - .45 + (n - .5) * 1.7 + (ne - .5) * 1.1; if (f <= 0) continue; }   // (the edge: big and small puffs, dithered below)
      let tone = n * 5.4 - 1.1 + nb * nb * 3.2 - Math.min(1, d / 90) * .6;   // (the billows' tops lighter: puffs, not a wash)
      if (lit) { const lxd = x - lpx, lyd = (y - lpy) * 1.3, ld = Math.sqrt(lxd * lxd + lyd * lyd); if (ld < lR) tone += 2.4 * lit * (1 - ld / lR); tone += near * lit * 1.1; }
      for (let gi = 0; gi < ngl; gi++) { const G = gls[gi], ex = x - G[0], ey = y - G[1], e2 = ex * ex + ey * ey; if (e2 < G[2] * G[2]) tone += 3.2 * G[3] * (1 - Math.sqrt(e2) / G[2]); }
      tone += fl - .45;
      if (f >= 1 && whole && x >= 0 && x + 1 < W) { const c0 = (cx + x) & 3, c1 = (cx + x + 1) & 3, o = rw + x; let k = Math.floor(tone + FG_B4[B0 + c0] / 16 * .9); U[o] = FG_PW[k < 0 ? 0 : k > 8 ? 8 : k];   // (deep in it: all four dots of the block show)
        k = Math.floor(tone + FG_B4[B0 + c1] / 16 * .9); U[o + 1] = FG_PW[k < 0 ? 0 : k > 8 ? 8 : k]; k = Math.floor(tone + FG_B4[B1 + c0] / 16 * .9); U[o + W] = FG_PW[k < 0 ? 0 : k > 8 ? 8 : k]; k = Math.floor(tone + FG_B4[B1 + c1] / 16 * .9); U[o + W + 1] = FG_PW[k < 0 ? 0 : k > 8 ? 8 : k]; continue; }
      for (let py = y0; py < y + 2 && py < H; py++) { const br = ((cy + py) & 3) << 2, row = py * W; for (let px = xi; px < x + 2 && px < W; px++) { const b = FG_B4[br + ((cx + px) & 3)] / 16; if (f <= b) continue;
          let k = Math.floor(tone + b * .9); if (k < 0) k = 0; else if (k > 8) k = 8; U[row + px] = FG_PW[k]; } } } }
  g.putImageData(FG.id, 0, 0); const sm = lx.imageSmoothingEnabled; lx.imageSmoothingEnabled = false; lx.globalAlpha = vis; lx.drawImage(FG.F, 0, 0); lx.globalAlpha = 1; lx.imageSmoothingEnabled = sm; }
// the fog peeling back round the rim of the ring: little curls of it at the edge, turning and drifting outward as they fade
function fgCurls(t) { const R = FG.ring; if (!R || R.s < .3) return; const P = fgRingPts(R, R.s * 1.0, t, FG_RP), tt = t / 1000, n = P.length, lit = FG.c ? FG.c.lit : 1;
  for (let i = 0; i < n; i += 2) { const p = P[i], q = P[(i + 1) % n], nx = q[1] - p[1], ny = -(q[0] - p[0]), l = Math.hypot(nx, ny) || 1, life = (tt * .45 + i * .137) % 1, out = 1 + life * 9, a = Math.sin(life * Math.PI);
    if (a < .12) continue; const cx = p[0] + nx / l * out, cy = p[1] + ny / l * out, ph = tt * 1.6 + i * 1.3, dir = i % 4 ? 1 : -1, near = FG.lp ? clamp(1 - Math.hypot(p[0] + cam.x - FG.lp[0], p[1] + cam.y - FG.lp[1]) / 220, 0, 1) : 0;
    for (let k = 0; k < 15; k++) { const an = ph + dir * k * .5, rr = .8 + k * .36, x = Math.round(cx + Math.cos(an) * rr), y = Math.round(cy + Math.sin(an) * rr * .8);
      lx.globalAlpha = a * (k > 10 ? .55 : .9); lx.fillStyle = k < 4 ? FG_PAL[4] : near * lit > .4 && k % 3 === 0 ? '#b89aff' : FG_PAL[5]; lx.fillRect(x, y, k > 8 ? 2 : 1, 1); } }
  lx.globalAlpha = 1; }
// THE CHART'S ROUTE on the water ahead: faint glowing dashes flowing toward the island (from a little behind her to well ahead), the lantern's light on them
// (over: drawn over the fog, only where the fog is, beyond the ring round her; else on the water under her)
function fgRoute(t, from, to, a0, over) { const tt = t / 1000, step = 9, glow = [], R = FG.ring, B = fgShip(); let n = 0;
  for (let s = Math.max(0, from - (from % step)) - ((tt * 14) % step); s < to; s += step) { if (s < from) continue; const p = fgAt(s), p2 = fgAt(s + 4), x = X(p[0]), y = Y(p[1]); if (x < -8 || y < -8 || x > cam.lw + 8 || y > cam.lh + 8) continue;
    if (R && B && R.s > .05) { const c = Math.cos(R.a), sn = Math.sin(R.a), gx = p[0] - R.x, gy = (p[1] - R.y) / .55, al = (gx * c + gy * sn) / (R.ra * R.s), ac = (-gx * sn + gy * c) / (R.rb * R.s), inR = al * al + ac * ac < .8;
      if (over === inR) continue; } else if (over !== fgDepth(p[0], p[1]).d > 4) continue;
    const k = a0 * (1 - Math.pow(clamp((s - from) / (to - from), 0, 1), 1.6)); if (k < .05) continue; const x2 = X(p2[0]), y2 = Y(p2[1]), xm = Math.round((x + x2) / 2), ym = Math.round((y + y2) / 2);
    lx.globalAlpha = k * .45; lx.fillStyle = '#8a5aff'; for (const [a, b] of [[x, y], [xm, ym], [x2, y2]]) { lx.fillRect(a, b - 1, 1, 1); lx.fillRect(a, b + 1, 1, 1); }   // its glow, a pixel either side
    lx.globalAlpha = k * .8; lx.fillStyle = '#2a1650'; lx.fillRect(x, y + 2, 1, 1); lx.fillRect(x2, y2 + 2, 1, 1);
    lx.globalAlpha = k; lx.fillStyle = (n++ % 3) ? '#d6bcff' : '#f6eeff'; lx.fillRect(x, y, 1, 1); lx.fillRect(xm, ym, 1, 1); lx.fillRect(x2, y2, 1, 1);
    if (n % 2 === 0 && glow.length < 18) glow.push([p[0], p[1], 9, '150,90,255', .3 * k, 70 + n]); }
  lx.globalAlpha = 1; if (glow.length) lights(glow, t); }

/* ================= THE LANTERN'S LIGHT: where it hangs on her bow (deep.js draws it), its flare, the motes off it ================= */
function fgLanternAt(B, t) { if (fg3()) return FOG3.lanternAt(B); const V = ves(B), back = typeof DP_BOW !== 'undefined' ? DP_BOW.back : 22, z = typeof DP_BOW !== 'undefined' ? DP_BOW.z : 30, p = nvOn(B, 0, V.bow - back, 0), P = seaHull(B, t), bob = P ? P.bob : 0;
  return [p[0], p[1] - z - 14 - bob, p[0], p[1]]; }
function fgMotesTick(dt) { const L = FG.motes, lp = FG.lp, R = FG.ring; for (let i = L.length - 1; i >= 0; i--) { const q = L[i]; q.t += dt; if (q.t > q.l) { L[i] = L[L.length - 1]; L.pop(); continue; } q.x += q.vx * dt + Math.sin(q.t * 2.3 + q.ph) * 4 * dt; q.y += q.vy * dt; q.z += q.vz * dt; }
  if (!lp || !R || R.s < .3 || !FG.c) return; const want = Math.round(FGN.motes * FG.c.lit); for (let n = 0; n < 2 && L.length < want; n++) { const a = Math.random() * TAU2, r = fgRnd(6, 70);
    L.push({x: lp[2] + Math.cos(a) * r, y: lp[3] + Math.sin(a) * r * SEA_DSQ, z: fgRnd(4, 40), vx: fgRnd(-6, 6), vy: fgRnd(-4, 4), vz: fgRnd(5, 14), t: 0, l: fgRnd(2.2, 4.5), ph: Math.random() * 9}); } }
function fgMotesDraw(t) { const glow = []; for (const q of FG.motes) { const k = Math.sin(Math.min(1, q.t / q.l) * Math.PI), x = X(q.x), y = Y(q.y - q.z); if (k < .08) continue; lx.globalAlpha = k;
    lx.fillStyle = (q.ph * 7 | 0) % 3 ? '#c49aff' : '#f4e8ff'; lx.fillRect(x, y, 1, 1); if (glow.length < 10 && (q.ph * 13 | 0) % 4 === 0) glow.push([q.x, q.y - q.z, 4, '170,110,255', .3 * k, 90 + glow.length]); }
  lx.globalAlpha = 1; if (glow.length) lights(glow, t); }
function fgLanternGlow(t) { const lp = FG.lp; if (!lp || !FG.c) return; const k = FG.c.lit, fl = .85 + .15 * Math.sin(t * .013) * Math.sin(t * .0051) + (FG.flash || 0) * .6;
  lights([[lp[0], lp[1], 26 + 40 * k, '160,80,255', .42 * k * fl, 51], [lp[0], lp[1], 9 + 5 * k, '245,220,255', .75 * k * fl, 52], [lp[2], lp[3] + 6, 50 * k, '120,60,220', .2 * k * fl, 53]], t); }

/* ================= WRECKS IN THE FOG: the rigs of ships the fog took, standing out of the water along the lane ================= */
/* (the game's own art at its own scale: The Reckoning's rig, pq_ship's rig row turned to a heading, cut at a waterline, its sails holed and torn, the
   whole of it gone grey and dead, weed at the water, its foot under the water thinned out in dithered steps; made once each, one a frame) */
const FG_WRECK = [[2440, 1700, 'full', 6, 11], [2800, 1765, 'one', 0, 23], [3180, 1755, 'broken', 20, 37], [3505, 1600, 'one', 16, 41], [3250, 1390, 'full', 26, 53],
  [2420, 1480, 'broken', 4, 67], [3420, 1150, 'full', 10, 83]].map(w => SEA3D ? [...seaFar(w[0], w[1]), ...w.slice(2)] : w);
const FG_FLOAT = [[2640, 1720, 0], [2800, 1595, 3], [3200, 1590, 6], [3330, 1475, 2], [2900, 1545, 7], [2650, 1455, 4], [3060, 1360, 1], [2800, 1270, 5]].map(w => SEA3D ? [...seaFar(w[0], w[1]), w[2]] : w);
function fgRigWreck(kind, ai, seed) { const f = stackFrame('pq_ship', (VES.blight && VES.blight.rig) || 2, ai); if (!f || f === SEA_BLANK || f.width < 8) return null;
  let sd = seed * 7919 + 13; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647, hsh = n => (((n * 2654435761) >>> 0) % 1000) / 1000;
  const W = f.width, H = f.height, c0 = mk(W, H), g0 = c0.getContext('2d', {willReadFrequently: true}); g0.drawImage(f, 0, 0); const S = g0.getImageData(0, 0, W, H).data, A = i => S[i * 4 + 3] > 60;
  let x0 = W, x1 = -1, y0 = H, y1 = -1; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (A(y * W + x)) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  if (x1 < 0) return null; const sub = 8, wl = y0 + Math.round((y1 - y0) * (kind === 'full' ? .6 : .56)), top = y0, w = x1 - x0 + 3, h = wl + sub - top + 1;
  const lum = i => .3 * S[i * 4] + .59 * S[i * 4 + 1] + .11 * S[i * 4 + 2], sail = i => A(i) && lum(i) > 140, out = new Uint8ClampedArray(w * h * 4), keep = new Uint8Array(w * h);
  const jag = kind === 'broken' ? x => top + Math.round((y1 - y0) * .2 + hsh(Math.floor(x / 3) + seed) * 9) : () => -1;
  // holes in the sails: a few ragged blobs round sail pixels picked at random
  const sp = []; for (let y = top; y < wl; y++) for (let x = x0; x <= x1; x++) if (sail(y * W + x)) sp.push([x, y]); const holes = [];
  for (let n = 0; n < Math.min(7, sp.length / 220); n++) { const q = sp[Math.floor(rnd() * sp.length)]; holes.push([q[0], q[1], 2.5 + rnd() * 5, .45 + rnd() * .5]); }
  for (let y = top; y <= wl + sub; y++) for (let x = x0; x <= x1; x++) { const i = y * W + x; if (y >= H || !A(i) || y < jag(x)) continue; const isS = sail(i);
    if (isS && holes.some(([hx, hy, r, k]) => ((x - hx) / r) ** 2 + ((y - hy) / (r * k)) ** 2 < 1)) continue;
    if (isS) { const hr = hsh(x * 31 + seed), rag = Math.floor(hr * hr * 10); let d = 0; while (d < 10 && y + d + 1 < H && sail(i + (d + 1) * W)) d++; if (d < rag) continue; }   // a torn hem
    const L = lum(i), o = ((y - top) * w + (x - x0 + 1)) * 4; let r = S[i * 4], g = S[i * 4 + 1], b = S[i * 4 + 2];
    if (isS) { r = L * .4 + 12; g = L * .37 + 10; b = L * .45 + 24; } else { r = r * .5 + L * .12 + 6; g = g * .48 + L * .1 + 6; b = b * .55 + L * .14 + 16; }   // dead grey, a little violet
    if (!isS && y > wl - 7 && y <= wl && hsh(x * 13 + y * 7 + seed) < .5) { r = 52; g = 84; b = 62; }   // weed at the water
    if (y > wl) { const k = (y - wl) / (sub + 1); if (FG_B4[(y & 3) * 4 + (x & 3)] < 16 * k * 1.1) continue; r = r * .5 + 12; g = g * .55 + 28; b = b * .6 + 56; }
    out[o] = r; out[o + 1] = g; out[o + 2] = b; out[o + 3] = 255; keep[(y - top) * w + (x - x0 + 1)] = isS ? 2 : 1; }
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const j = y * w + x; if (keep[j] !== 2) continue; if (!keep[j - 1] || !keep[j + 1] || !keep[j - w] || !keep[j + w]) { const o = j * 4; out[o] *= .62; out[o + 1] *= .6; out[o + 2] *= .66; } }   // the holes' and the hem's edges, darker
  const c = mk(w, h), g = c.getContext('2d'); g.putImageData(new ImageData(out, w, h), 0, 0); c.wl = wl - top; c.cx = Math.round((W / 2) - x0 + 1); return c; }
function fgWreckArt() { const R = FG.wr || (FG.wr = {}); if (!IMG['stack/pq_ship']) { if (window.pqArt) pqArt(); return R; }
  for (const q of FG_WRECK) { const k = q.join(','); if (R[k] !== undefined) continue; R[k] = fgRigWreck(q[2], q[3], q[4]); break; }   // (one a frame)
  return R; }

function fgWreckObjs(out, t) { const s = fgS(); if (s < 9 || !fgViewNear(160)) return; const R = fgWreckArt(), tt = t / 1000;
  for (const q of FG_WRECK) { const [x, y] = q, im = R[q.join(',')]; if (!im || x < cam.x - 160 || x > cam.x + cam.lw + 160 || y < cam.y - 10 || y > cam.y + cam.lh + 200) continue;
    out.push({img: SEA_BLANK, x: 0, y: 0, base: y, after() { const px = X(x) - im.cx, py = Y(y) - im.wl, sw = Math.round(seaSwellH(x, y, t * .5, true) * .5);
      krFoamRing(X(x), Y(y) + sw, 7, t + x, true); lx.drawImage(im, px, py + sw); krFoamRing(X(x), Y(y) + sw, 7, t + x, false); }}); }
  const D = IMG['kr/deb'], DJ = typeof KRA !== 'undefined' && KRA.J && KRA.J.debris; if (!D || !DJ) return;
  for (const [x, y, i] of FG_FLOAT) { const r = DJ[i % DJ.length]; if (x < cam.x - 50 || x > cam.x + cam.lw + 50 || y < cam.y - 30 || y > cam.y + cam.lh + 30) continue;
    out.push({img: SEA_BLANK, x: 0, y: 0, base: y - 30, after() { const dx = Math.round(Math.sin(tt * .4 + x) * 3), dy = Math.round(seaSwellH(x, y, t * .5, true) * 1.2), px = X(x) + dx - (r[2] >> 1), py = Y(y) + dy - (r[3] >> 1);
      lx.drawImage(D, r[0], r[1], r[2], r[3], px, py, r[2], r[3]); krFoamRing(X(x) + dx, Y(y) + dy + (r[3] >> 2), r[2] * .45, t + x * 3, false); }}); } }

/* ================= THE CROSSING ================= */
const fgShip = () => typeof PQ !== 'undefined' && PQ.ship;
const fgInShip = () => OC.sail && OC.boat && OC.boat === fgShip();
const fgBow = B => { const V = ves(B); return [B.x + Math.cos(B.a) * V.bow, B.y + Math.sin(B.a) * V.bow * SEA_DSQ]; };
// the lantern flares and the lane opens
function fgBegin(B, s0) { FG.c = {prog: s0 || 0, lit: 0, off: 0, t: 0}; sfx('fg_ignite'); sfx('kr_glow'); FG.flash = 1; if (typeof krArt === 'function') krArt(); if (window.navArt) navArt();
  if (typeof NV !== 'undefined') NV.next = performance.now() + 9e8; seaRough(.55); FG.rSet = true; FG.moanT = 3; }
// she has left the lane (or the fog): the crossing is over until she comes in again
function fgDrop() { FG.c = null; if (FG.rSet && !(typeof KRA !== 'undefined' && KRA.A)) { seaRough(null); FG.rSet = false; } if (typeof NV !== 'undefined' && NV.next > performance.now() + 1e8) NV.next = performance.now() + 60000; }
function fgTick(m, dt, t) { const s = fgS(), now = performance.now(); FG.flash = Math.max(0, (FG.flash || 0) - dt * 1.3);
  if (FG.sc) fgScTick(dt, t);
  const near = fgShown() && fgViewNear(FGN.near); if (near && !FG.nz) fgNz(); if (near && s === 12 && typeof krArt === 'function' && !KRA.ok) krArt();
  const B = fgShip(), K = typeof KRA !== 'undefined' && KRA.A;
  // the crossing: begun at the chart's mouth in The Reckoning at pq 12, kept while she holds the lane
  if (!FG.sc && !K) { if (FG.c && !(s === 12 && fgInShip())) fgDrop();
    if (!FG.c && s === 12 && fgInShip() && B && fgDepth(...fgBow(B)).d > -45 && fgNear(B.x, B.y, 0, 380).d < FGN.mouth) fgBegin(B, fgNear(B.x, B.y, 0, 380).s);
    if (FG.c) { const C = FG.c; C.t += dt; C.lit = Math.min(1, C.lit + dt / 1.6); const L = fgNear(B.x, B.y, 0, C.prog + 160); if (L.d < 140) C.prog = Math.max(C.prog, L.s);
      C.off += (clamp((L.d - FGN.laneW) / 110, 0, 1) - C.off) * Math.min(1, dt * 3);
      if (L.d > FGN.laneOut || (fgDepth(B.x, B.y).d < -60 && C.prog < 200)) fgDrop();
      else if (C.prog >= FGN.krAt && typeof KRA !== 'undefined' && KRA.ok && KRA.J && typeof NV !== 'undefined' && NV.J) fgKraken(B); } }
  // the ring: where it is and how big, eased (her lane, the arena round her and the head, blown open as it parts)
  fgRingTick(B, dt, t);
  FG.lp = B && (FG.c || (K && KRA.A.re) || FG.sc) ? fgLanternAt(B, t) : null;
  fgMotesTick(dt);
  // lightning inside the fog, moans, a bell: in it or at its edge
  const inFog = FG.c || (K && KRA.A.re) || (fgShown() && fgViewNear(0) && m && fgDepth(m.x, m.y).d > -200);
  for (let i = FG.gl.length - 1; i >= 0; i--) { const q = FG.gl[i]; q.t += dt; if (q.t > q.l) FG.gl.splice(i, 1); }
  if (inFog && !FG.sc) { if (Math.random() < dt * .16 && FG.gl.length < 3) { const a = Math.random() * TAU2, r = fgRnd(140, 260); const l = fg3() ? FOG3.look() : [cam.x + cam.lw / 2, cam.y + cam.lh / 2]; FG.gl.push({x: l[0] + Math.cos(a) * r, y: l[1] + Math.sin(a) * r * .8, r: fgRnd(50, 110), t: 0, l: fgRnd(.35, .6)}); setTimeout(() => sfx('kr_thunder'), fgRnd(300, 1200)); }
    if (Math.random() < dt * .025 && !(K && KRA.A.re)) krLightning();
    if ((FG.moanT -= dt) <= 0) { FG.moanT = fgRnd(7, 14); sfx(Math.random() < .3 ? 'fg_bell' : 'fg_moan'); if (Math.random() < .4) setTimeout(() => sfx('kr_creak'), 900); } }
  if (!FG.c && !K && FG.rSet && !FG.sc) { seaRough(null); FG.rSet = false; } }
function fgRingTick(B, dt, t) { const K = typeof KRA !== 'undefined' && KRA.A && KRA.A.re ? KRA.A : null; let T = null;
  if (B && (FG.c || K || (FG.sc && FG.sc.k === 'part'))) { const V = ves(B), u = Math.cos(B.a), v = Math.sin(B.a);
    const G3 = fg3() ? 34 : 0; T = {x: B.x + u * 20, y: B.y + v * 20 * SEA_DSQ - (G3 ? 0 : 4), a: B.a, ra: (V.bow + V.stern) / 2 + 50 + G3, rb: V.hw + 72 + G3, up: 125, s: FG.c ? (.25 + .75 * ease(FG.c.lit)) * (1 - .2 * FG.c.off) : 1};
    const H = K && K.head; if (H) { T = {x: lerp(B.x, H.x, .42), y: lerp(B.y, H.y, .42), a: 0, ra: G3 ? 260 : 360, rb: G3 ? 250 : 320, up: 300, s: 1}; }   // (the arena: her, the arms, and the head reared up to its full height)
    if (FG.sc && FG.sc.k === 'part') { const R0 = FG.ring || T; T = Object.assign({}, R0, {s: 1 + 7 * ease(clamp(FG.part, 0, 1))}); } }
  if (!T) { if (FG.ring) { FG.ring.s += (0 - FG.ring.s) * Math.min(1, dt * 4); if (FG.ring.s < .02) FG.ring = null; } return; }
  if (!FG.ring) { FG.ring = Object.assign({}, T, {s: FG.c ? .1 : T.s}); return; } const R = FG.ring, k = Math.min(1, dt * (K ? 1.6 : 3.2));
  for (const n of ['x', 'y', 'ra', 'rb', 'up', 's']) R[n] += (T[n] - R[n]) * (n === 's' && FG.sc ? 1 : k); R.a += angd(T.a, R.a) * k; }

/* ---------- steering: the fog turns her back (or back onto the lane); slow in the bank ---------- */
function fgSteer(m, dt) { const B = OC.boat; if (!OC.sail || !B || B.lock || FG.sc || (typeof KRA !== 'undefined' && KRA.A)) return; const s = fgS(); if (s < 9 || s >= 13) return;
  const V = ves(B), bw = fgBow(B), D = fgDepth(bw[0], bw[1]), C = FG.c;
  if (OC.tgt && fgDepth(OC.tgt[0], OC.tgt[1]).d > -20 && !C) { OC.tgt = null; OC.auto = null; }   // (a tap into the fog: not followed)
  let T = null, k = 0, px = 0, py = 0;
  if (C && B === fgShip()) { B.v = Math.min(B.v, V.vmax * FGN.slow); const L = fgNear(B.x, B.y, 0, C.prog + 160); k = clamp((L.d - FGN.laneW) / 110, 0, 1);
    if (k > 0) { const ah = fgAt(L.s + 70); T = Math.atan2(ah[1] - B.y, ah[0] - B.x); const l = L.d || 1; px = (L.x - B.x) / l; py = (L.y - B.y) / l; } }
  else if (D.d > -30 && !(s === 12 && B === fgShip() && fgNear(B.x, B.y, 0, 380).d < FGN.mouth)) { k = clamp((D.d + 30) / (FGN.turn + 30), 0, 1); T = Math.atan2(D.ny, D.nx); px = D.nx; py = D.ny;
    if (k > .12 && !FG.said) { FG.said = 1; const s12 = s === 12, L = !s12 ? FG_LINES.back : B !== fgShip() ? FG_LINES.boat : FG_LINES.wrong; headSay(WL.me, L[Math.floor(Math.random() * L.length)], {t: 3.2}); } }
  if (D.d < -160) FG.said = 0;
  if (T == null || k <= 0) return; const da = angd(T, B.a), into = -(Math.cos(B.a) * px + Math.sin(B.a) * py);
  seaTurn(B, V, clamp(da, -1, 1) * Math.min(1, dt * (.7 + 2.4 * k)) * k); B.av *= 1 - Math.min(1, dt * 3 * k);
  if (into > 0) B.v *= 1 - Math.min(1, dt * 1.8 * k * into); if (k > .25) { const p = (k - .25) / .75 * 40 * dt; seaSlide(B, V, px * p, py * p); } m.x = B.x; m.y = B.y; }

/* ================= THE REMATCH ================= */
function fgKraken(B) { if (typeof KRA === 'undefined' || KRA.A) return; const hp = FGN.hp * (fgHas('copper') ? FGN.copper : 1), rl = KRN.reload * (window.ghostCrew && ghostCrew() ? FGN.ghost : 1);
  OC.tgt = null; OC.auto = null; krStart({re: 1, hp, rl, dmg: FGN.dmg}); if (!KRA.A || !KRA.A.re) return;
  FG.f = {boss: FGN.boss, ph: 1, t0: performance.now(), harp: fgHas('harpoon'), hrl: 0, pinH: 0, shot: null, ropes: [], last: false, pow: false, dvT: 1, heal: 0, fx: null, won: null, whirl: 0, upT: 0, uT: 0};
  fgOp('fogStart').catch(e => console.warn('fogStart', e.message)); fgIsleArt();
  // Double Powder (smug.js): one keg for this fight, doubling every hit
  try { if (typeof SMG !== 'undefined' && (SMG.sm.pow | 0) > 0 && typeof smOp === 'function') smOp('smPowder').then(r => { if (typeof smTake === 'function') smTake(r); if (FG.f) { FG.f.pow = true; headSay(WL.me, `${typeof smIconImg === 'function' ? smIconImg('powder', 2) : ''} <b>x2</b>`, {t: 2.4, cls: 'res'}); sfx('nv_load'); } }, () => {}); } catch (e) {}
  fgBossBar(1); }
// where the head comes up: far off ahead in the fog (as it rises, and in phase 1: out of reach), or close beside her (her north side, in reach of her guns)
// (3D sea: "ahead" and "her north side" are up the picture, however the camera is turned: FOG3.up; the head stands high, so a little off to one side, or her own masts are in front of its face)
window.fogHeadSpot = (B, far) => { const V = ves(B), u3 = fg3() ? FOG3.up() : null; if (far) { if (u3) { const s = LAND ? (Math.random() < .5 ? -1 : 1) * krRnd(98, 112) : krRnd(-34, 34), f = (LAND ? 53 : 130) / u3[2]; return [B.x + u3[0] * f - u3[1] * s, B.y + u3[1] * f + u3[0] * s]; }   /* (a phone on its side has no room above her: there it watches from up beside her) */ return [B.x + krRnd(-50, 50), B.y - (SEA3D ? 250 : 205)]; }
  const n1 = nvOn(B, 1, 0), sd = (u3 ? (n1[0] - B.x) * u3[0] + (n1[1] - B.y) * u3[1] > 0 : n1[1] < B.y) ? 1 : -1, H = KRA.A && KRA.A.head;
  for (let n = 0; n < 16; n++) { const p = nvOn(B, sd * (V.hw + (u3 && LAND ? krRnd(98, 116) : krRnd(130, 160))), krRnd(-70, 60) * (u3 ? .5 : 1)); if (seaSolid(p[0], p[1])) continue; if (H && n < 10 && Math.hypot(p[0] - H.x, p[1] - H.y) < (u3 ? 34 : 60)) continue;
    if (KRA.arms.some(a => a.mode !== 'sink' && Math.hypot(a.bx - p[0], (a.by - p[1]) / SEA_DSQ) < 60)) continue; return p; }
  return nvOn(B, sd * (V.hw + 140), 0); };
const fgHeadUp = H => !!H && (H.st === 'up' || (H.st === 'rise' && H.rise > .5));
window.fogHeadAt = (x, y) => { const H = KRA.A && KRA.A.head; return fgHeadUp(H) && Math.abs(x - H.x) < 50 && (SEA3D ? Math.abs(y - H.y) < 40 : y > H.y - 34 && y < H.y + 10); };
window.fogDmg = () => (FG.f && FG.f.pow ? 2 : 1);
function fgHurt(n) { const F = FG.f; if (!F || F.fx) return; const t = (performance.now() - F.t0) / 1000; F.boss = Math.max(t < FGN.minFight ? 1 : 0, F.boss - n); F.hitT = .3; }
window.fogArmHit = (a, dmg) => { fgHurt(FGN.armHit * dmg + (a.hp <= 0 ? FGN.armKill : 0)); };
window.fogBallHead = b => { if (!window.fogHeadAt(b.x, b.y)) return false; const H = KRA.A.head, d = fogDmg(); H.hurt = .45; H.jx = (Math.random() < .5 ? -1 : 1) * 3;
  sfx('kr_hit'); sfx('kr_shriek'); krInk(b.x, b.y, Math.max(6, b.z)); KRA.shk = Math.max(KRA.shk, 2.4); NV.hits.push({x: b.x, y: b.y, z: Math.max(6, b.z), t: 0, big: true}); fgHurt(FGN.headHit * d); return true; };
// the fight, each frame (kraken.js krTick hands it 'fight' in the rematch; the arms, her guns, the balls and the particles are still its own)
window.fogFight = (A, B, V, dt) => { const F = FG.f; if (!F) return; if (window.bossFx) bossFx.boss(F.boss / FGN.boss);   /* (3 Dec: the boss's health drives bossfx.js's intensity) */ const H = A.head, m = WL.me;
  if (!A.dr || A.t - A.dr > 4.4) { A.dr = A.t; sfx('kr_drone'); } if (Math.random() < dt * .05) krLightning();
  // the camera: on her, leaning toward the arms that are up
  { const T = window.krShipCam ? krShipCam(A, B, fg3() && LAND && H && H.st !== 'under' ? .28 : 0) : [B.x, B.y - 30];   /* (3 Dec, his call: zoomed in on her in the middle, the arms in view, the head may be off the screen: kraken.js krShipCam) */
    if (!FG.cam) FG.cam = T.slice(); FG.cam[0] += (T[0] - FG.cam[0]) * Math.min(1, dt * 3); FG.cam[1] += (T[1] - FG.cam[1]) * Math.min(1, dt * 3); A.cam = fg3() ? [FG.cam[0], FG.cam[1], T[2]] : [Math.round(FG.cam[0]), Math.round(FG.cam[1])]; }
  // the arms: more of them as it gets angrier, from the side with fewer
  const live = KRA.arms.filter(a => a.mode !== 'sink' && a.mode !== 'die'), want = F.ph === 1 ? (A.t < 8 ? 2 : 3) : F.ph === 2 ? 2 : 3;
  A.sp -= dt; if (A.t > 1.2 && live.length < want && A.sp <= 0) { const n = [-1, 1].map(sd => live.filter(a => a.sd === sd).length), sd = n[0] < n[1] ? -1 : n[1] < n[0] ? 1 : -(KRA.lastSd || 1); if (krSpawn(B, V, sd)) A.sp = krRnd(2, 3.4) * (F.ph === 3 ? .7 : 1); }
  const a0 = KRA.atkT; krAttackTick(B, dt, false); if (KRA.atkT > a0 + .01) KRA.atkT *= FGN.atk[F.ph - 1];
  // hurt arms dive away to heal (a fresh one rises in its place), unless the harpoon holds them
  if ((F.dvT -= dt) <= 0) { F.dvT = 1; for (const a of live) if (a.mode === 'idle' && a.hp > 0 && a.hp <= 2 && Math.random() < .22) { krLetGo(a); a.mode = 'sink'; a.mt = 0; a.K.zb = 5; sfx('fg_dive'); krSplash(a.bx, a.by, 24, 1); seaStamp('ring', a.bx, a.by, 0, 0, .8); } }
  fgHeadTick(A, B, V, dt); fgHarpTick(A, B, dt);
  if (F.ph === 1 && F.boss <= FGN.ph[0]) fgPhase(A, 2); else if (F.ph === 2 && F.boss <= FGN.ph[1]) fgPhase(A, 3);
  fgBossBar(F.boss / FGN.boss); fgButtons();
  if (KRA.hp <= 0) fgLose(A, B); else if (F.boss <= 0) fgWin(A, B); };
// a new phase: a roar, a great wave; it dives (no healing this time) and comes up close; in phase 3 its eye burns red
function fgPhase(A, n) { const F = FG.f, H = A.head; F.ph = n; if (window.bossFx) bossFx.hit('big'); sfx('kr_roar'); seaBigWave(); KRA.shk = Math.max(KRA.shk, 4); KRA.flash = .5; F.noHeal = true; H.roarT = 1.4;
  if (n === 3) { H.red = true; setTimeout(() => sfx('kr_roar'), 900); } if (H.st !== 'under' && H.st !== 'down') { H.st = 'down'; sfx('fg_dive'); } }
// THE HEAD: watching far off (1), then up close (2, 3): it stays up a while, dives (and heals while under, unless it was pinned or it is a new phase), comes up elsewhere
function fgHeadTick(A, B, V, dt) { const F = FG.f, H = A.head; if (!H) return; H.hurt = Math.max(0, (H.hurt || 0) - dt); H.jx = (H.jx || 0) * Math.exp(-dt * 9); F.pinH = Math.max(0, F.pinH - dt); H.pin = F.pinH > 0; const tt = A.t;   /* (3 Dec: kraken.js draws it straining while pinned) */
  if (!H.st) H.st = 'far';
  if (H.st === 'far') { H.rise += (1.06 + Math.sin(tt * .7) * .03 - H.rise) * Math.min(1, dt * 1.5); H.eye = 1; return; }   // (its eyes just clear of the water: kraken.js draws them from rise ~1.05)
  if (F.pinH > 0) H.jx = Math.sin(tt * 41) * 1.6;
  if (H.st === 'down') { H.rise -= dt * 1.05; if (H.rise <= -.06) { H.rise = -.06; H.st = 'under'; F.uT = FGN.under; const top = F.ph === 1 ? FGN.boss : FGN.ph[F.ph - 2];
      F.heal = F.noHeal ? 0 : Math.max(0, Math.min(top, F.boss + (F.lastDive ? FGN.lastHeal : FGN.heal)) - F.boss); F.noHeal = false; F.lastDive = false; if (F.heal > 0) sfx('fg_heal'); for (let i = 0; i < 3; i++) seaStamp('ring', H.x + krRnd(-14, 14), H.y + krRnd(-5, 5), 0, 0, .9); } return; }
  if (H.st === 'under') { F.uT -= dt; if (F.heal > 0) { const d = Math.min(F.heal, F.heal * dt / (FGN.under * .8) + .05); F.boss = Math.min(FGN.boss, F.boss + d); F.heal -= d; if (Math.random() < dt * 8) krPart('drop', H.x + krRnd(-30, 30), H.y + krRnd(-8, 8), 0, 0, 0, krRnd(20, 50), .5); }
    if (F.uT <= 0) { const p = fogHeadSpot(B, false); H.x = p[0]; H.y = p[1]; H.st = 'rise'; H.pour = 1; sfx('kr_burst'); sfx('kr_rise'); krSplash(H.x, H.y, 40, 1); KRA.shk = Math.max(KRA.shk, 2.6); } return; }
  const upR = F.ph === 3 ? 1.16 : 1.12;
  if (H.st === 'rise') { H.rise = Math.min(upR, H.rise + dt * .9); H.eye = Math.min(1, (H.eye || 0) + dt * 2); if (H.rise >= upR) { H.st = 'up'; F.upT = krRnd(FGN.up[0], FGN.up[1]); sfx('kr_eye'); H.roarT = 1.1; } return; }
  if (H.st === 'up') { H.rise += (upR + Math.sin(tt * 1.1) * .02 - H.rise) * Math.min(1, dt * 2); F.upT -= dt;
    const last = F.ph === 3 && !F.last && F.boss <= FGN.last; if ((F.upT <= 0 || last) && F.pinH <= 0) { if (last) { F.last = true; F.lastDive = true; } H.st = 'down'; sfx('fg_dive'); sfx('kr_shriek'); krSplash(H.x, H.y, 30, 1); } } }
function fgBossBar(k) { if (window.bossFx && bossFx.bar) { const e = $('#fogBoss'); if (e) e.classList.remove('on'); if (k == null) { bossFx.barHide(); return; } bossFx.bar({name: 'The Kraken', theme: 'kraken', icon: 'tentacle', phases: [FGN.ph[1] / FGN.boss, FGN.ph[0] / FGN.boss]}); bossFx.barSet(k); return; }   // (3 Dec: the shared boss bar, bossfx.js)
  const b = $('#fogBoss'); if (!b) return; if (k == null) { b.classList.remove('on'); return; } b.classList.add('on'); const u = b.querySelector('u'), w = 'scaleX(' + Math.max(0, Math.round(k * 100)) / 100 + ')'; if (u.style.transform !== w) u.style.transform = w;
  const hot = !!(FG.f && FG.f.hitT > 0); if (FG.f) FG.f.hitT = Math.max(0, (FG.f.hitT || 0) - .016); if (b.classList.contains('hit') !== hot) b.classList.toggle('hit', hot); }
(() => { const st = document.createElement('style'); st.textContent = '#fogBoss{position:absolute;left:50%;top:calc(40px + env(safe-area-inset-top));transform:translateX(-50%);width:min(300px,72%);z-index:8;display:none;pointer-events:none;text-align:center}#fogBoss.on{display:block}'
    + '#fogBoss b{display:block;font-size:12px;letter-spacing:2px;color:#e9d2ff;text-shadow:0 2px 0 #1a1430;margin-bottom:2px}'
    + '#fogBoss i{display:block;height:6px;background:#3a3052;border:3px solid #1a1430;border-radius:3px;box-shadow:0 3px 0 #0007;overflow:hidden}#fogBoss i u{display:block;height:100%;width:100%;background:#9a48ad;box-shadow:inset 0 2px 0 #c77fdc;transform-origin:0 50%;transition:transform .15s}'
    + '#fogBoss.hit i u{background:#ffffff}#phone.land #fogBoss{top:36px}'
    + '#fogHarp::after{content:"";position:absolute;inset:3px;border-radius:50%;background:conic-gradient(#c77fdc calc(var(--rl,1) * 360deg),rgba(26,20,48,.55) 0);-webkit-mask:radial-gradient(circle,transparent 60%,#000 62%);mask:radial-gradient(circle,transparent 60%,#000 62%);opacity:0;transition:opacity .15s;pointer-events:none}#fogHarp.rl::after{opacity:1}';
  document.head.appendChild(st); const d = document.createElement('div'); d.id = 'fogBoss'; d.innerHTML = '<b>THE KRAKEN</b><i><u></u></i>'; (document.querySelector('#townHud') || document.body).appendChild(d); })();

/* ---------- THE HARPOON (Pete's yard): a round button; it pins the arm nearest her bow, or in phase 3 the head ---------- */
if (window.M2_ICONS && !M2_ICONS.harpoon) M2_ICONS.harpoon = ['.....KKKKK', '.....KWSSK', '......KSSK', '..KK.KSsSK', '..KSKOKKKK', '...KOoK...', '..KOoK....', '.KOoK.....', 'KOoK......', 'KKK.......'];
(() => { const b = rndBtn('fogHarp', 'harpoon', 'Harpoon'); b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); fgHarpoon(); }); })();
function fgButtons() { const b = $('#fogHarp'); if (!b) return; const F = FG.f, A = KRA.A, on = !!(F && F.harp && A && A.ph === 'fight' && !document.querySelector('.modal.on')); rndShow(b, on); if (!on) return;
  const f = $('#krFire'), base = f && f.style.bottom ? parseFloat(f.style.bottom) : 143, v = (base + 94) + 'px'; if (b.style.bottom !== v) b.style.bottom = v;
  const rl = F.hrl > 0, k = rl ? (1 - F.hrl / FGN.harpRl).toFixed(2) : '1'; if (b.classList.contains('rl') !== rl) b.classList.toggle('rl', rl); if (b.dataset.rl !== k) { b.dataset.rl = k; b.style.setProperty('--rl', k); } }
const fgBowGun = B => { const V = ves(B); if (fg3()) { const p = SEA3F.on(B, 0, V.bow - 12, 5); return [p[0], p[1], p[2] - 10]; } return nvOn(B, 0, V.bow - 10, (KRA.deck || 30) + 6); };
function fgHarpoon() { const F = FG.f, A = KRA.A; if (!F || !A || A.ph !== 'fight' || !F.harp) return; if (F.hrl > 0 || F.shot) { sfx('nope'); return; } const B = krShip(), P = fgBowGun(B), H = A.head;
  let tg = null; if (F.ph === 3 && H && H.st === 'up' && F.pinH <= 0 && Math.hypot(H.x - P[0], (H.y - P[1]) / SEA_DSQ) < FGN.harpRange + 120) tg = {head: true};
  else { let bd = FGN.harpRange; for (const a of KRA.arms) { if (!a.pts || a.mode === 'sink' || a.mode === 'die' || a.mode === 'pin') continue; const q = a.pts[15], d = Math.hypot(q.x - P[0], (q.y - P[1]) / SEA_DSQ); if (d < bd) { bd = d; tg = {a}; } } }
  if (!tg) { sfx('nope'); return; } F.shot = {tg, t: 0, T: .34}; F.hrl = FGN.harpRl; sfx('fg_harp'); NV.kick = Math.max(NV.kick || 0, .4); nvSmoke(P[0], P[1], P[2], 0, -.3, 4); }
const fgTgtPt = (tg, H) => tg.head ? (H.hp ? [H.hp[0], H.hp[1], H.hp[2]] : [H.x + (H.jx || 0), H.y, 46 * Math.max(0, H.rise)]) :   /* (3 Dec: H.hp, its brow on the 8-direction art: kraken.js) */ (tg.a.pts ? [tg.a.pts[15].x, tg.a.pts[15].y, tg.a.pts[15].z] : null);
function fgHarpTick(A, B, dt) { const F = FG.f; F.hrl = Math.max(0, F.hrl - dt); const S = F.shot, H = A.head;
  if (S) { S.t += dt; const dead = S.tg.a && (S.tg.a.mode === 'die' || S.tg.a.mode === 'sink' || S.tg.a.gone); if (dead) F.shot = null;
    else if (S.t >= S.T) { F.shot = null; const q = fgTgtPt(S.tg, H); sfx('fg_pin'); sfx('kr_shriek'); KRA.shk = Math.max(KRA.shk, 2); if (q) krInk(q[0], q[1], Math.max(4, q[2]));
      if (S.tg.head) { F.pinH = FGN.pinHead; F.ropes.push({head: true, t: 0, T: FGN.pinHead}); if (H.st === 'down') H.st = 'rise'; }
      else { const a = S.tg.a; krLetGo(a); a.mode = 'pin'; a.mt = 0; a.pinT = FGN.pin; a.atk = null; a.hurt = .4; F.ropes.push({a, t: 0, T: FGN.pin}); } } }
  for (let i = F.ropes.length - 1; i >= 0; i--) { const R = F.ropes[i]; R.t += dt; if (R.t > R.T || (R.a && (R.a.mode !== 'pin' || R.a.gone)) || (R.head && F.pinH <= 0)) F.ropes.splice(i, 1); } }
// the line from her bow gun to what it holds (sagging a little, taut and shaking while it pulls), and the harpoon in flight
function fgRopeDraw(t) { const F = FG.f, A = KRA.A; if (!F || !A) return; const B = krShip(); if (!B) return; const P = fgBowGun(B), H = A.head, tt = t / 1000;
  const line = (q, sag, k) => { const x0 = X(P[0]), y0 = Y(P[1] - P[2]), x1 = X(q[0]), y1 = Y(q[1] - q[2]), n = Math.max(2, Math.ceil(Math.hypot(x1 - x0, y1 - y0))); let px = null, py = null;
    for (let i = 0; i <= n * k; i++) { const u = i / n, x = Math.round(lerp(x0, x1, u)), y = Math.round(lerp(y0, y1, u) + Math.sin(u * Math.PI) * sag + Math.sin(u * 20 - tt * 30) * (sag < 2 ? .6 : 0)); if (x === px && y === py) continue; px = x; py = y;
      lx.fillStyle = NV_K; lx.fillRect(x, y + 1, 1, 1); lx.fillStyle = i % 4 ? '#c8a46a' : '#ecd29a'; lx.fillRect(x, y, 1, 1); } };
  for (const R of F.ropes) { const q = R.head ? fgTgtPt({head: true}, H) : fgTgtPt({a: R.a}, H); if (q) line(q, 1 + Math.sin(tt * 3) * .5, 1); }
  if (F.shot) { const q = fgTgtPt(F.shot.tg, H); if (q) { const u = clamp(F.shot.t / F.shot.T, 0, 1); line(q, 6 * (1 - u), u);
      const hx = X(lerp(P[0], q[0], u)), hy = Y(lerp(P[1], q[1], u) - lerp(P[2], q[2], u)) - Math.round(Math.sin(u * Math.PI) * 6); lx.fillStyle = NV_K; lx.fillRect(hx - 2, hy - 1, 5, 3); lx.fillStyle = '#d6dbe6'; lx.fillRect(hx - 1, hy, 3, 1); } } }

/* ---------- LOST: a great wave, black; washed back out at the fog's mouth (nothing lost) ---------- */
function fgLose(A, B) { const F = FG.f; F.fx = 'lost'; if (window.bossFx && bossFx.sting) bossFx.sting('lose'); A.ph = 'fx'; A.t = 0; KRA.aim = null; hallBars(true); $('#phone').classList.add('krCut'); sfx('kr_roar'); seaBigWave(); KRA.shk = 5; KRA.flash = .7; fgBossBar(null); rndShow($('#fogHarp'), false); }
window.fogFx = (A, B, V, dt) => { const F = FG.f; if (!F) return; const H = A.head, T = A.t;
  if (F.fx === 'lost') { FG.black = ramp(T, .9, 2.1); if (T < 1.6) KRA.shk = Math.max(KRA.shk, 3); if (T > 2.4) { krEnd(); fgWashOut(B); } return; }
  if (F.fx !== 'die') return;
  // THE DEATH: it surges up shrieking, shudders, its eye goes out, it sinks backward into a whirlpool
  const tgt = window.krShipCam ? krShipCam(A, B, .25) : [lerp(B.x, H.x, .55), lerp(B.y - 24, H.y - 80, .6)];   /* (3 Dec: on her, leaning a quarter toward its death) */ if (!FG.cam) FG.cam = tgt.slice(); FG.cam[0] += (tgt[0] - FG.cam[0]) * Math.min(1, dt * 2); FG.cam[1] += (tgt[1] - FG.cam[1]) * Math.min(1, dt * 2); A.cam = fg3() ? [FG.cam[0], FG.cam[1], tgt[2]] : [Math.round(FG.cam[0]), Math.round(FG.cam[1])];
  H.st = 'death'; H.red = true;
  if (T < 1.4) { H.rise = lerp(H.rise, 1.3, Math.min(1, dt * 3)); H.jx = Math.sin(T * 40) * 2.5 * (1 - T / 1.4) + Math.sin(T * 17) * 1.5; H.eye = 1; KRA.shk = Math.max(KRA.shk, 3.5);
    if ((F.inkT = (F.inkT || 0) - dt) <= 0) { F.inkT = .16; krInk(H.x + krRnd(-40, 40), H.y + krRnd(-6, 4), krRnd(10, 60)); krSplash(H.x + krRnd(-50, 50), H.y, 10, 1); } }
  else if (T < 3.2) { const u = ramp(T, 1.4, 3.2); H.rise = lerp(1.3, 1.02, ease(u)); H.eye = 1 - ease(u); H.jx = Math.sin(T * 23) * 1.4 * (1 - u); if (!F.s2) { F.s2 = 1; sfx('kr_shriek'); setTimeout(() => sfx('kr_shriek'), 400); } }
  else if (T < 6.2) { const u = ramp(T, 3.2, 6.2); H.rise = lerp(1.02, -.14, u * u); H.eye = 0; F.whirl = Math.min(1, u * 1.6); KRA.shk = Math.max(KRA.shk, 2.6 * (1 - u));
    if (!F.s3) { F.s3 = 1; sfx('kr_down'); sfx('fg_dive'); seaBigWave(); }
    if ((F.spT = (F.spT || 0) - dt) <= 0) { F.spT = .18; krSplash(H.x + krRnd(-60, 60), H.y + krRnd(-8, 8), 14, 1); seaStamp('ring', H.x + krRnd(-30, 30), H.y + krRnd(-8, 8), 0, 0, 1.2); }
    if (Math.random() < dt * 16) krPart('drop', H.x + krRnd(-40, 40), H.y + krRnd(-10, 10), 0, krRnd(-6, 6), 0, krRnd(30, 70), .6); }
  else { F.whirl = Math.max(0, 1 - ramp(T, 6.2, FGN.die)); H.rise = -.2; if (!F.s4) { F.s4 = 1; sfx('fg_boom'); for (let i = 0; i < 5; i++) seaStamp('ring', H.x, H.y, 0, 0, 1.4 + i * .3, -i * .25); } }
  if (T > FGN.die) fgPartStart(B); };
function fgWin(A, B) { const F = FG.f; F.fx = 'die'; if (window.bossFx && bossFx.sting) bossFx.sting('win'); A.ph = 'fx'; A.t = 0; if (A.head) A.head.pour = .5; KRA.aim = null; hallBars(true); $('#phone').classList.add('krCut'); sfx('fg_death'); sfx('kr_shriek'); KRA.flash = 1; KRA.shk = 6; seaBigWave();
  fgBossBar(0); setTimeout(() => fgBossBar(null), 900); rndShow($('#fogHarp'), false); F.ropes.length = 0; F.shot = null;
  KRA.arms.forEach((a, i) => { krLetGo(a); if (a.mode === 'sink' || a.mode === 'die') return; a.mode = 'die'; a.mt = -i * .22; a.K = {zb: 18, pitch: 40, curl: 30, yaw: 20}; });
  fgOp('fogWin').then(r => { F.won = r || {}; }, e => { F.won = {err: e.message}; }); }
// the whirlpool where it went down: dashed foam rings turning and closing in
function fgWhirl(out, t) { const F = FG.f, A = KRA.A; if (!F || !F.whirl || !A || !A.head || fg3()) return; const H = A.head, k = F.whirl, tt = t / 1000;
  out.push({img: SEA_BLANK, x: 0, y: 0, base: H.y - 2, after() { const cx = X(H.x), cy = Y(H.y);
    for (let i = 0; i < 6; i++) { const r = (16 + i * 13) * (1 - .15 * Math.sin(tt * 2 + i)), rot = -tt * (1.6 - i * .18) + i, a = k * (1 - i / 7); if (a <= .03) continue;
      for (let j = 0; j < 22; j++) { const an = rot + j / 22 * TAU2; if ((j + i) % 4 === 0) continue; lx.globalAlpha = a; lx.fillStyle = (j + i) % 3 ? '#cfe8ff' : '#7fb8d8'; lx.fillRect(Math.round(cx + Math.cos(an) * r), Math.round(cy + Math.sin(an) * r * .45), 2, 1); } }
    lx.globalAlpha = k * .5; lx.fillStyle = '#0a0e24'; lx.beginPath(); lx.ellipse(cx, cy, 12 * k, 5 * k, 0, 0, 7); lx.fill(); lx.globalAlpha = 1; }}); }
// washed out: she lies at the fog's mouth, heading out to sea; black lifts
function fgWashOut(B) { hallBars(true); $('#phone').classList.add('krCut'); /* krEnd gave the buttons back: not on a black picture */ FG.f = null; FG.cam = null; fgDrop(); const m = WL.me, V = ves(B), p = fgAt(0); let x = p[0], y = p[1] + 220, a = Math.PI / 2; const fr = typeof seaFree === 'function' ? seaFree(x, y, a, V) : null; if (fr) { x = fr[0]; y = fr[1]; a = fr[2]; }
  B.x = x; B.y = y; B.a = a; B.v = 0; B.av = 0; if (OC.boat === B && m) { m.x = x; m.y = y; } OC.camOk = false; OC.tgt = null; OC.auto = null; if (typeof NV !== 'undefined') NV.next = performance.now() + 90000;
  FG.sc = {k: 'out', t: 0}; FG.black = 1; }

// Rot Island's pictures (sea.js's ground, rot.js's own): asked for as the kraken rises, so they are in when the fog parts on it
function fgIsleArt() { try { const I = OC.J && OC.J.isles && OC.J.isles.rot; if (I && typeof isleArt === 'function') isleArt(I); if (typeof rtArt === 'function' && typeof ROT !== 'undefined' && ROT.J) rtArt(); } catch (e) {} }
/* ---------- THE FOG PARTS: the ring blows open, the bank thins away, the view opens north to Rot Island under purple lightning; then pq 13 ---------- */
function fgPartStart(B) { const F = FG.f; krEnd(); hallBars(true); $('#phone').classList.add('krCut'); FG.f = null; FG.cam = null; FG.won = F ? F.won : null; FG.wonP = F ? F : null;
  const isle = (window.rotSpot && (rotSpot('crater') || rotSpot('land'))) || (SEA3D ? seaFar(2975, 560) : [2975, 560]); FG.sc = {k: 'part', t: 0, B, from: [B.x, B.y - (SEA3D ? 0 : 24)], to: [isle[0], isle[1] + (SEA3D ? 110 : 30)]}; FG.part = 0; fgIsleArt(); sfx('fg_part'); seaRough(.25); FG.rSet = true; }
function fgScTick(dt, t) { const S = FG.sc; S.t += dt; const T = S.t;
  if (S.k === 'out') { FG.black = 1 - ease(ramp(T, .3, 1.8)); if (T > .9 && !S.said) { S.said = 1; headSay(WL.me, FG_LINES.lost[0], {t: 3.6}); } if (T > 1.9) { FG.sc = null; FG.black = 0; hallBars(false); $('#phone').classList.remove('krCut'); } return; }
  if (S.k !== 'part') return; FG.part = ease(ramp(T, .2, 3.4)); const go = ease(ramp(T, 1.0, 3.6)), back = ease(ramp(T, 6.4, FGN.part));
  S.cam = [lerp(lerp(S.from[0], S.to[0], go), S.from[0], back), lerp(lerp(S.from[1], S.to[1], go), S.from[1], back)];
  if (T > 3.9 && !S.l1) { S.l1 = 1; krLightning(); FG.gl.push({x: S.to[0] + 40, y: S.to[1] - 120, r: 140, t: 0, l: .5}); } if (T > 5.2 && !S.l2) { S.l2 = 1; krLightning(); }
  if (T > FGN.part) fgPartEnd(); }
function fgPartEnd() { const W = FG.won, S = FG.sc; FG.sc = null; FG.c = null; FG.part = 0; hallBars(false); $('#phone').classList.remove('krCut'); if (FG.rSet) { seaRough(null); FG.rSet = false; }
  if (typeof NV !== 'undefined') NV.next = performance.now() + 120000;
  if (W && !W.err && W.s != null) { pqSet(W.s); try { if ($('#pqQuest') && $('#pqQuest').classList.contains('on')) pqQuest(); } catch (e) {} }
  else if (W && W.err) wlSay(W.err, 'bad'); FG.won = null; }

/* ================= THE FRAME, AND THE GAME'S OWN FUNCTIONS WRAPPED ================= */
function fgObj(out, m, dt, t) { if (FG.vis <= 0.01 && !FG.ring) return;
  out.push({img: SEA_BLANK, x: 0, y: 0, base: 1e9 - 2, after() { const c0 = performance.now(); try {
    if (FG.sc && FG.sc.k === 'part') { const k = ease(clamp(FG.sc.t / 1.5, 0, 1)) * (1 - ease(ramp(FG.sc.t, FGN.part - 1.4, FGN.part))); lx.fillStyle = `rgba(22,6,40,${(.42 * k).toFixed(3)})`; lx.fillRect(0, 0, cam.lw, cam.lh); vignette(.5 * k); }   // the purple dark the island stands in
    const v = FG.vis * (FG.sc && FG.sc.k === 'part' ? 1 - FG.part : 1); if (v > .01) { lx.fillStyle = `rgba(4,3,14,${(.2 * v).toFixed(3)})`; lx.fillRect(0, 0, cam.lw, cam.lh); fgDrawFog(t, v); fgLoom(t, v); if (FG.ring) { lx.globalAlpha = v; fgCurls(t); lx.globalAlpha = 1; } }
    fgRoutes(t, true);
    if (KRA && KRA.A && KRA.A.re) fgRopeDraw(t);
    fgMotesDraw(t); fgLanternGlow(t); } catch (e) { console.error(e); } const d = performance.now() - c0, C2 = FG.cost; C2.n++; C2.ms += d; C2.max = Math.max(C2.max, d); }}); }
// the wrecks out in the fog, beyond the ring: dark shapes looming through it
function fgLoom(t, v) { const R = FG.wr; if (!R) return; for (const q of FG_WRECK) { const [x, y] = q, im = R[q.join(',')]; if (!im || x < cam.x - 160 || x > cam.x + cam.lw + 160 || y < cam.y - 10 || y > cam.y + cam.lh + 200) continue;
    let k = 1; const Rg = FG.ring; if (Rg && Rg.s > .05) { const c = Math.cos(Rg.a), sn = Math.sin(Rg.a), gx = x - Rg.x, gy = (y - Rg.y) / .55, al = (gx * c + gy * sn) / (Rg.ra * Rg.s), ac = (-gx * sn + gy * c) / (Rg.rb * Rg.s); k = clamp((Math.hypot(al, ac) - .8) / .5, 0, 1); }
    if (k <= 0) continue; lx.globalAlpha = .32 * k * v; lx.drawImage(krTinted(im, '#0b0816'), X(x) - im.cx, Y(y) - im.wl); } lx.globalAlpha = 1; }
// the chart's route: on the water inside the ring (under her), and a fainter glow of it over the fog beyond
function fgRoutes(t, over) { const C = FG.c, s = fgS(); if (C) fgRoute(t, C.prog - 40, C.prog + 520, (.35 + .65 * C.lit) * (over ? .6 : 1), over);
  else if (s === 12 && fgInShip() && !(KRA && KRA.A)) { const B = fgShip(), d = Math.hypot(B.x - FGN.lane[0][0], B.y - FGN.lane[0][1]); if (d < 520) fgRoute(t, 0, 360, .55 * (1 - d / 520), over); } }   // (her lantern finds the chart's way in as she nears it)
function fgWrap() { if (fgWrap.done || typeof SEH === 'undefined') return; fgWrap.done = true;
  { const fr = SEH.frame; SEH.frame = (m, people, dt, t, H) => { try { fgTick(m, dt, t); const want = fgShown() && fgViewNear(10) ? 1 : 0; FG.vis += (want - FG.vis) * Math.min(1, dt * 4); if (!want && FG.vis < .02) FG.vis = 0; } catch (e) { console.error(e); }
      const hits = fr(m, people, dt, t, H); if (FG.black > 0) { if (window.W3D && W3D.on) W3D.whole(); lx.fillStyle = `rgba(5,3,10,${clamp(FG.black, 0, 1).toFixed(3)})`; lx.fillRect(0, 0, cam.lw, cam.lh); } return FG.sc ? new Map() : hits; }; }
  { const se = window.seaExtra; window.seaExtra = (out, m, dt, t, onScr) => { if (se) se(out, m, dt, t, onScr); if (fg3()) { try { FOG3.objs(out, m, t); } catch (e) { console.error(e); } return; } try { fgWreckObjs(out, t); fgWhirl(out, t); fgObj(out, m, dt, t); if (FG.c || (fgS() === 12 && fgInShip())) out.push({img: SEA_BLANK, x: 0, y: 0, base: -1.5e9, after() { try { fgRoutes(t, false); } catch (e) { console.error(e); } }}); } catch (e) { console.error(e); } }; }
  { const sc = window.seaCam; window.seaCam = (fx, fy, m) => { if (FG.sc && FG.sc.k === 'part' && FG.sc.cam) return FG.sc.cam; return sc ? sc(fx, fy, m) : null; }; }
  { const eh = window.seaEnterHook; window.seaEnterHook = () => { if (eh) eh(); try { fgReset(); } catch (e) { console.error(e); } }; }
  { const tp = SEH.tap; SEH.tap = (e, m, x, y) => { if (FG.sc) return true; return tp(e, m, x, y); }; }
  { const jy = SEH.joy; SEH.joy = (m, J) => { if (FG.sc) return true; return jy ? jy(m, J) : false; }; }
  { const jv = joyVec; joyVec = function () { return FG.sc ? null : jv(); }; }
  { const q = quiet; quiet = function (now) { const m = WL.me; if (m && m.loc === SEA && scene === scenes.town && (FG.c || FG.sc || FG.vis > .01)) return false; return q(now); }; }
  { const bs = boatStep; boatStep = function (m, dt) { if (FG.sc && OC.boat && OC.boat === fgShip()) { const B = OC.boat; B.v *= Math.exp(-dt * 2.5); B.av = 0; m.x = B.x; m.y = B.y; m.walk = false; m.path = []; OC.tgt = null; return; }
      const r = bs.apply(this, arguments); try { fgSteer(m, dt); } catch (e) { console.error(e); } return r; }; }
  { const mp = seaMusPick; seaMusPick = function (dt) { if (FG.c || FG.sc) { if (MUS.want) music(null); if ((FG.drT -= dt) <= 0) { FG.drT = 4.4; sfx('kr_drone'); } return; } return mp.apply(this, arguments); }; } }
// leaving the sea, or coming into it: nothing half done (a scene that was parting the fog still gives its quest step)
function fgReset() { if (FG.sc && FG.sc.k === 'part') fgPartEnd(); if (FG.sc) { hallBars(false); $('#phone').classList.remove('krCut'); } FG.sc = null; FG.black = 0; FG.f = null; FG.cam = null; FG.c = null; FG.ring = null; FG.motes.length = 0; FG.gl.length = 0; if (FG.rSet) { seaRough(null); FG.rSet = false; } fgBossBar(null); const b = $('#fogHarp'); if (b) rndShow(b, false); }
// the wall kraken.js draws at the top of the sea: none over the rematch (the fog here is the arena's edge), parting with the fog, and gone over the lane once it has
window.fogWallK = m => { if (FG.f) return 0; if (FG.sc && FG.sc.k === 'part') return 1 - FG.part; if (fgS() >= 13) { const cx = fg3() ? m.x : cam.x + cam.lw / 2, d = Math.max(FGN.x0 - cx, cx - FGN.x1, 0); return clamp((d - 100) / 300, 0, 1); } return 1; };
setInterval(() => { const m = WL.me; if ((FG.c || FG.sc || FG.f) && (scene !== scenes.town || !m || m.loc !== SEA)) fgReset(); }, 400);
window.fogCost = () => { const C = FG.cost, r = {frames: C.n, avgMs: C.n ? +(C.ms / C.n).toFixed(2) : 0, maxMs: +C.max.toFixed(2), motes: FG.motes.length}; FG.cost = {n: 0, ms: 0, max: 0}; return r; };
window.fogState = () => ({pq: fgS(), c: FG.c && {prog: Math.round(FG.c.prog), lit: +FG.c.lit.toFixed(2), off: +FG.c.off.toFixed(2)}, f: FG.f && {boss: +FG.f.boss.toFixed(1), ph: FG.f.ph, harp: FG.f.harp, pow: FG.f.pow, pinH: +FG.f.pinH.toFixed(1), hrl: +FG.f.hrl.toFixed(1), head: KRA.A && KRA.A.head && KRA.A.head.st, fx: FG.f.fx, t: +((performance.now() - FG.f.t0) / 1000).toFixed(1)},
  sc: FG.sc && {k: FG.sc.k, t: +FG.sc.t.toFixed(1)}, vis: +FG.vis.toFixed(2), ring: FG.ring && {s: +FG.ring.s.toFixed(2)}, kr: window.krState ? krState() : null});
function fogLoad() { fgWrap(); fgLane(); if (!fgWrap.done) setTimeout(fogLoad, 400); }   // (the sea not in yet: again shortly)
window.fogLoad = fogLoad;

/* ================= THE LAB: the Sea menu ================= */
window.fogLab = k => { if (!fgLab()) { toast('Only in the lab on this computer'); return; } if (typeof PQ === 'undefined' || !PQ.ship || typeof KRA === 'undefined' || !KRA.J) { toast('The fog is still loading'); return; }
  document.querySelectorAll('.modal.on').forEach(q => q.classList.remove('on')); if (KRA.A) krEnd(); fgReset();
  if (k === 'reset') { for (const q in FGL) delete FGL[q]; fgSave(); PQL.s = 12; pqSave(); pqSet(12); toast('Fog reset (quest step 12)'); return; }
  // the quest at 12, batch 5's three things, The Reckoning launched with her kit (the harpoon and copper unless asked not to), coins for nothing
  PQL.s = 12; PQL.h = 15; PQL.isle = 1; delete PQL.next; pqSave(); pqSet(12);
  if (typeof smB5LabSet === 'function') smB5LabSet(b => { b.ghost = 1; b.lantern = 1; b.map = 1; }); else try { localStorage.setItem('m2lab_b5', JSON.stringify({ghost: 1, lantern: 1, map: 1})); } catch (e) {}
  KRL.sh = Object.assign({}, KRL.sh, {hull: 1, deck: 1, rig: 1, guns: 1}); if (k === 'bare') { delete KRL.sh.harpoon; delete KRL.sh.copper; } else Object.assign(KRL.sh, {harpoon: 1, copper: 1}); KRL.l = 1; krSave();
  KRA.sh = Object.assign({}, KRL.sh); KRA.l = 1; krApply();
  const sea = fn => { const f = () => { seaLab(); const t0 = performance.now(), iv = setInterval(() => { const m = WL.me; if (m && m.loc === SEA && scene === scenes.town && !WL.fading && OC.layers) { clearInterval(iv); if (OC.cut) cutEnd(true); setTimeout(() => fn(WL.me), 80); } else if (performance.now() - t0 > 9000) clearInterval(iv); }, 60); };
    if (scene === scenes.town && WL.me) f(); else go('town', () => setTimeout(f, 450)); };
  const helm = (m, x, y, a) => { const B = PQ.ship; if (!OC.fleet.includes(B)) OC.fleet.push(B); seaMoorBoat(0, OC.mine); B.at = -1; B.x = x; B.y = y; B.a = a; B.v = 0; B.av = 0; B.lock = false; OC.boat = B; OC.sail = true; m.x = B.x; m.y = B.y; OC.camOk = false;
    if (window.pqArt) pqArt(); if (window.navArt) navArt(); if (typeof NV !== 'undefined') { NV.next = performance.now() + 9e8; krNvSt(); } netMove(); };
  if (k === 'enter') { sea(m => { const p = fgAt(0); helm(m, p[0], p[1] + 150, -Math.PI / 2); }); return; }
  if (k === 'rises' || k === 'bare' || k === 'low' || k === 'won') { krArt().then(() => sea(m => { const p = fgAt(FGN.krAt - 10); helm(m, p[0], p[1], p[2]); fgBegin(PQ.ship, FGN.krAt - 10); FG.c.lit = 1;
      setTimeout(() => { fgKraken(PQ.ship); FGL.t = Date.now() - 1e6; fgSave(); setTimeout(() => { FGL.t = Date.now() - 1e6; fgSave(); }, 60);   /* (4 Dec QA) fogStart's reply comes a tick later and set the clock to now: "Too quick." */ const A = KRA.A, B = PQ.ship; if (!A || !FG.f) return;
        if (k === 'low' || k === 'won') { krRiseStart(B); A.t = KRN.T.rise; A.head.rise = 1; A.head.eye = 1; krFightStart(B); FG.f.t0 = performance.now() - 7e4; FG.f.ph = 3; FG.f.boss = k === 'won' ? 1 : 11; FG.f.last = true; A.head.red = true;
          const p2 = fogHeadSpot(B, false); A.head.x = p2[0]; A.head.y = p2[1]; A.head.st = 'up'; A.head.rise = 1.16; FG.f.upT = 30; if (k === 'won') setTimeout(() => { if (KRA.A === A && FG.f) { FG.f.boss = 0; fgWin(A, B); } }, 1800); } }, 300); })); return; } };
if (typeof LAB !== 'undefined' && LAB) { const add = () => { const g = document.querySelector('#seaLabModal .slg'); if (!g) return false;
    for (const [n, k] of [['Fog: entering', 'enter'], ['Fog: kraken rises', 'rises'], ['Fog: rises, no harpoon', 'bare'], ['Fog: kraken low', 'low'], ['Fog: won', 'won'], ['Fog: reset', 'reset']]) { const b = document.createElement('button'); b.className = 'btn dark'; b.textContent = n; b.onclick = () => { try { fogLab(k); } catch (e) { console.error(e); toast(e.message); } }; g.appendChild(b); } return true; };
  if (!add()) { const iv = setInterval(() => { if (add()) clearInterval(iv); }, 500); } }

/* ---------- the quest button's lines (pirate.js PQ_GOAL / PQ_DONE; 12's are smug.js's) ---------- */
if (typeof PQ_GOAL !== 'undefined') { PQ_GOAL[13] = 'Find Blight on the skull island'; PQ_DONE[13] = 'Killed the kraken and crossed the fog'; }
