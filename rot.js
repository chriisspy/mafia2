/* ================= ROT ISLAND: BLIGHT'S LAIR (2 Dec 2026, World Update 3, batch 6) =================
   Past the fog (fog.js), far north on the sea: the skull-shaped island of jewel.js's reveal. Seen from the sea once the quest is at 12 (the island is put
   into the sea's own list then: seaAddIsle); you can only step ashore at 13 ("Find Blight"). At 14 (Blight beaten, blight.js) it stays, empty of him.
     THE ISLAND  black volcanic rock in the outline of a skull (tools/make_rot.py, assets/rot/rot.png): two EYE SOCKETS (dark pits of sick water), the
                 NOSE (a black cleft), five TEETH (bone-white spires in the shallows, props so they stand in front of you), the CROWN (a raised crater,
                 rot glowing in its cracks: the monster's arena), dead trees, a gibbet, broken cages, rot growths, heaps of sealed bottles, bones.
                 Sick green-purple water round it, mist drifting over it, crows that take off when you come near, a dusk shade over it all.
     LANDING     a small rotten jetty on the west cheek (your boat; The Reckoning lies along it). The first time: sea.js's "new island" banner (seaFound),
                 and the server is told (rotArrive, functions/rot.js).
     THE WORKSHOP Blight's hut, built into the crater rim's south face. Walk up into its door: a place of its own (HALLS 'rotw', the way the Sunken Hall
                 is one): racks and racks of message bottles sealed in red wax, the desk with the quill and the riddle drafts screwed up round it, the sea
                 chart with every victim's ship crossed out, the jar of purple rot, the wax melting. No words: it tells you where every bottle came from.
                 Walk down out of its door and you are back outside it.
     BLIGHT      on the end of his ROTTEN DOCK (the reveal's own dock picture), looking out to sea beside his ship (shipw.js moors THE BLACK TIDE at
                 rotSpot('dock')). Hood off, the rot showing (jewel.js's reveal frames, at the cast's height). Walk up to him (or tap him): two cold lines,
                 then window.blightBoss() (blight.js). Gone from here once the quest is at 14.
   WINDOW API  rotSpot('dock' | 'blight' | 'crater' | 'land' | 'door') -> [x, y] on the sea ('dock' also gives the ship's angle); rotCrater() -> {x, y, rx, ry} of
               the crater's floor; rotBlight(false) hides him (true shows him again; he also hides while blight.js runs: BL.on).
   BLIGHT'S HOARD (3 Dec) his treasure chest in the workshop: sealed before 14, opened once at 14 (60,000 coins + 50 crystals; 30,000 + 25 before 18 Dec): see its own part below.
   THE SERVER  functions/rot.js rotArrive, hoardOpen. In the lab on this computer rtLocal stands in (localStorage m2lab_rot).
   THE LAB     the Sea menu: "Rot: arrive", "Rot: workshop", "Rot: at Blight", "Hoard: sealed / open it / emptied"; window.rotLab(k). Frame cost: window.rotCost(). */

const ROTW = 100 + HALLS.length;
HALLS.push({k: 'rotw', name: "Blight's Workshop", step: 'wood', door: [-999, -999], spawn: [150, 206, 'back'], spots: [], hint: ' ', back: [JETTY[0] - 22, JETTY[1]]});
const ROTH = HALLS[ROTW - 100];
ROTH.g = new Uint8Array(1); ROTH.m = new Uint8Array(1); ROTH.w = 1; ROTH.h = 1; ROTH.gs = 4; ROTH.gw = 1; ROTH.gh = 1;   // (nothing to walk on until its pictures are in)
const RT_LINES = ['You came all this way to bring me my stone. How kind.', 'Pity. I liked you better as bait.'];
const ROT = {J: null, I: null, added: false, art: null, ok: false, hArt: null, hOk: false, talk: null, coolT: 0, hide: false, crows: [], mist: [], shade: null, ret: null, leaving: false,
  arrived: false, cost: {n: 0, ms: 0, max: 0}, npc: {i: 0}, perch: null, pools: [], beat: 0};
const rtLab = () => typeof LABLOCAL !== 'undefined' && LABLOCAL;
const rtS = () => (typeof PQ !== 'undefined' ? PQ.s | 0 : 0);
const rtV = f => f + '?v=' + (typeof av === 'function' ? av(f) : BUILD);
const rtR = (a, b) => a + Math.random() * (b - a);

/* ---------- the server (functions/rot.js), or this computer standing in for it in the lab ---------- */
function rtLocal(op) { const bad = m => { throw new Error(m); }; let W = {}; try { W = JSON.parse(localStorage.getItem('m2lab_rot') || 'null') || {}; } catch (e) {}
  if (op === 'rotArrive') { if ((PQL.s | 0) < 13) bad('Not yet.'); const first = !W.a; if (first) W.a = Date.now(); try { localStorage.setItem('m2lab_rot', JSON.stringify(W)); } catch (e) {} return {first, s: PQL.s | 0}; }
  if (op === 'hoardOpen') { if ((PQL.s | 0) < 14) bad('Not yet.'); if (W.hoard) bad('Already opened.'); W.hoard = 1; try { localStorage.setItem('m2lab_rot', JSON.stringify(W)); } catch (e) {}
    coins += HO_C; if (typeof smLabCry === 'function') smLabCry(HO_CRY); else if (typeof GOLD !== 'undefined') GOLD.cry = (GOLD.cry | 0) + HO_CRY;
    return {c: coins, cry: typeof GOLD !== 'undefined' ? GOLD.cry | 0 : HO_CRY, hoard: 1}; }
  bad('Unknown action.'); }
const rtOp = op => rtLab() ? Promise.resolve().then(() => rtLocal(op)) : srv(op, {});

/* ---------- sounds: the game's own synth ---------- */
const rtH = (d, o) => (typeof seaHiss === 'function' ? seaHiss(d, o) : hiss(Math.min(d, 1), o));
SFX.rt_caw = () => { for (let i = 0; i < 2; i++) { tone(620, .13, {type: 'sawtooth', vol: .035, to: 430, at: i * .2, vib: [30, 9]}); rtH(.1, {vol: .03, bp: 1800, at: i * .2, att: .01}); } };
SFX.rt_flap = () => { for (let i = 0; i < 4; i++) rtH(.06, {vol: .03, bp: 900, at: i * .09, att: .01}); };
SFX.rt_cold = () => { tone(41, 2.4, {type: 'sawtooth', vol: .09, to: 37}); tone(155.6, 1.6, {type: 'sine', vol: .035}); tone(164.8, 1.6, {type: 'sine', vol: .03, at: .05}); rtH(2, {vol: .06, lp: 240, att: .4}); };
SFX.rt_line = () => { tone(73, .9, {type: 'triangle', vol: .06, to: 69}); rtH(.6, {vol: .03, lp: 300, att: .1}); };
SFX.rt_bubble = () => { tone(180 + Math.random() * 80, .12, {type: 'sine', vol: .03, to: 90}); };
SFX.rt_creak = () => { tone(110 + Math.random() * 40, .5, {type: 'sawtooth', vol: .015, to: 95, vib: [7, 4]}); };
SFX.rt_door = () => { tone(140, .35, {type: 'square', vol: .025, to: 90, vib: [9, 5]}); rtH(.3, {vol: .05, bp: 700, att: .05}); };

/* ---------- start: one small json. The island goes into the sea's list only once the quest is at 12 ---------- */
function rotLoad() { if (typeof OC === 'undefined' || !OC.J || typeof SEH === 'undefined') return Promise.resolve();
  return fetch(rtV('assets/rot/rot.json')).then(r => r.json()).then(J => { ROT.J = J; rtWrap(); rtAdd(); }).catch(e => console.warn('rot', e)); }
window.rotLoad = rotLoad;
function rtAdd() { if (ROT.added || !ROT.J || !OC.J || rtS() < 12) return; ROT.added = true; const I = Object.assign({}, ROT.J.isle); I.dir = 'assets/rot/'; I.sheet = 'rot/props'; I.rects = ROT.J.props;
  seaAddIsle('rot', I); ROT.I = OC.J.isles.rot; ROT.moor = OC.moors.findIndex(q => q.id === 'rot' && !q.big); ROT.big = OC.moors.findIndex(q => q.id === 'rot' && q.big); }
setInterval(() => { if (!ROT.added && ROT.J) rtAdd(); }, 700);
// pictures: Blight (jewel.js's reveal sheet) when you come near; the workshop's when you walk up to its door (or the lab sends you in)
function rtArt() { if (ROT.art) return ROT.art; const R = ROT.J.blight || null;
  return ROT.art = Promise.all([fetch(rtV('assets/pirate/reveal.json')).then(r => r.json()), IMG['pq/reveal'] ? 0 : load('pq/reveal', 'assets/pirate/reveal.png')]).then(([J]) => {
    const im = IMG['pq/reveal'], f = makeDir(seaCut(im, J.rects['blight/rot']), false, []), p = makeDir(seaCut(im, J.rects['blight/pulse']), false, []);
    SP.rt_blight = {front: f, back: f, right: f, left: f}; SP.rt_blightP = {front: p, back: p, right: p, left: p}; ROT.ok = true; }).catch(e => { ROT.art = null; console.warn('rot art', e); }); }
function rtHallArt() { if (ROT.hArt) return ROT.hArt; const L = (k, f) => IMG[k] ? 0 : load(k, f);
  return ROT.hArt = Promise.all([L('hall/rotw', 'assets/rot/hall.png'), L('hallw/rotw', 'assets/rot/hall-walk.png'), L('rot/props', 'assets/rot/props.png'), ROT.J.hoard ? L('stack/rt_hoard', 'assets/rot/hoard.png') : 0]).then(() => {
    const HH = ROT.J.hoard; if (HH) STACK.rt_hoard = {s: HH.s, n: HH.n, squash: HH.squash, hover: 0, ground: 1, px: 1};   // (BLIGHT'S HOARD: its stack)
    ROTH.g = null; hallGrid(ROTH); const P = IMG['rot/props'], R = ROT.J.props; ROT.hp = ROT.J.hall.props.map(q => ({q, img: seaCut(P, R[q.k], q.flip)})); ROT.hOk = true; })
    .catch(e => { ROT.hArt = null; console.warn('rot hall', e); throw e; }); }

/* ---------- where things are ---------- */
const rtBox = () => ROT.I || (ROT.J && (ROT.far || (ROT.far = (I => { if (SEA3D) [I.x, I.y] = seaFar(I.x, I.y, I.w, I.h); return I; })(Object.assign({}, ROT.J.isle)))));   // (the 3D sea lies further apart: where the island is there)
const rtAt = k => { const I = rtBox(), p = I.spots[k]; return [I.x + p[0], I.y + p[1]]; };
const rtOn = (m, pad) => { const I = ROT.I; pad = pad || 0; return !!I && m.x > I.x - pad && m.x < I.x + I.w + pad && m.y > I.y - pad && m.y < I.y + I.h + pad; };
window.rotSpot = k => { const I = rtBox(); if (!I) return null;
  if (k === 'dock') { const d = I.dock; return [I.x + d[0], I.y + d[1], d[2]]; }
  if (k === 'crater') return [I.x + I.crater[0], I.y + I.crater[1]];
  if (k === 'door') return rtAt('door');
  return I.spots[k] ? rtAt(k) : null; };
window.rotCrater = () => { const I = rtBox(); if (!I) return null; const c = I.crater; return {x: I.x + c[0], y: I.y + c[1], rx: c[2], ry: c[3]}; };
window.rotBlight = on => { ROT.hide = !on; };
const rt3 = () => typeof sea3 === 'function' && sea3();
// is a finger on something that stands at P, w to each side and h high (in the 3D world the picture is not the map: there it is asked on the screen)
const rtHit = (x, y, P, w, h) => { if (!rt3() || !W3D.on && !(W3D.cur && W3D.cur.H)) return Math.abs(x - P[0]) < w && y > P[1] - h && y < P[1] + 5; const a = SEA3F.scr(x, y), b = SEA3F.scr(P[0], P[1]); return Math.abs(a[0] - b[0]) < w && a[1] > b[1] - h && a[1] < b[1] + 6; };
const rtBlightOn = () => !!ROT.I && rtS() < 14 && !ROT.hide && !(typeof BL !== 'undefined' && BL.on);

/* ---------- BLIGHT on his dock: drawn as the cast are (sea.js sorts him with everyone) ---------- */
function rtPeople(m, t) { if (!rtBlightOn() || !rtOn(m, 400)) return []; if (!ROT.ok) { rtArt(); return []; }
  const P = rtAt('blight'), near = Math.hypot(m.x - P[0], m.y - P[1]) < 110, pulse = near && (t % 1150) < 150;   // (close to him, the rot in him beats)
  return [{e: ROT.npc, name: pulse ? 'rt_blightP' : 'rt_blight', dir: 'front', x: P[0], y: P[1], sortY: P[1], t, phase: 911, walk: false}]; }
function rtTalk() { const m = WL.me, now = performance.now(); if (ROT.talk || now < ROT.coolT || !rtBlightOn() || OC.sail || seaBusy()) return;
  if (rtS() < 13) { toast('Not yet.'); ROT.coolT = now + 2000; return; }
  m.path = []; m.todo = null; m.walk = false; const P = rtAt('blight'); m.dir = dirFrom(P[0] - m.x, P[1] - m.y);
  ROT.talk = {i: 0, t: 0}; hallBars(true); rtBtns(true); sfx('rt_cold'); if (typeof music === 'function') music(null); setTimeout(() => { if (ROT.talk && ROT.talk.i === 0) { sayLine(RT_LINES[0], 'rot'); sfx('rt_line'); ROT.talk.said = true; } }, 900); }
function rtTalkNext() { const T = ROT.talk; if (!T || !T.said) return; if (sayTyping()) { sayFinish(); return; } if (T.i === 0 && typeof window.blightHitIntro === 'function' && window.blightHitIntro()) { sayOff(); ROT.talk = null; ROT.coolT = performance.now() + 2500; return; }   /* (4 Dec, his ask: after his first line he strikes you into the duel: blight.js) */ if (++T.i < RT_LINES.length) { sayLine(RT_LINES[T.i], 'rot'); sfx('rt_line'); return; }
  sayOff(); ROT.talk = null; ROT.coolT = performance.now() + 2500; hallBars(false); rtBtns(false);
  if (typeof window.blightBoss === 'function') { try { window.blightBoss(); } catch (e) { console.error(e); toast('Not yet.'); } } else toast('Not yet.'); }
const rtBtns = on => { if (typeof blhBtns === 'function') blhBtns(on); };   // (no buttons over the picture while he talks: the same switch as his hit)
function rtHush() { if (!ROT.talk) return; ROT.talk = null; sayOff(); hallBars(false); rtBtns(false); ROT.coolT = performance.now() + 1500; }
function rtWalkUp(m, J) { if (!ROT.ok || ROT.talk || OC.sail || seaBusy() || !rtOn(m) || !J) return false; const jl = Math.hypot(J.x, J.y); if (jl < .3) return false;
  // into the workshop's door: push up into it
  const D = rtAt('door'); if (Math.abs(m.x - D[0]) < 8 && Math.abs(m.y - D[1]) < 7 && J.y < -.5) { rtEnter(); return true; }
  if (!rtBlightOn()) return false; const P = rtAt('blight'), dx = P[0] - m.x, dy = P[1] - m.y, d = Math.hypot(dx, dy);
  if (d < (rt3() ? 29 : 22) && d > 0 && (J.x * dx + J.y * dy) / (jl * d) > .55) { rtTalk(); return !!ROT.talk; }   // (in the 3D world the ground is seen flatter: a little further off, or he stands in front of you)
  return false; }

/* ---------- AT SEA: the island's life (seaExtra: things in the scene, sorted by their feet) ---------- */
const RT_K = '#120c18';
const RT_CROW = (() => { const P = {K: '#141018', k: '#2e2440', e: '#d8d0e0', B: '#6a6478'};
  return {sit: pxIcon(['.....KK.', '....KeKB', '.KKKKKK.', 'KKkkkKK.', '.KKKKK..', '...K.K..'], P), peck: pxIcon(['........', '........', '.KKKKK..', 'KKkkkKKK', '.KKKKKeB', '...K.K..'], P),
    up: pxIcon(['K.......K', 'KK.....KK', '.KK.K.KK.', '..KKKKKB.', '...KK....'], P), dn: pxIcon(['.........', '...KKKKB.', '.KKKKKK..', 'KK.....KK', 'K.......K'], P)}; })();
const rtFlip = im => { if (im._f) return im._f; const c = mk(im.width, im.height), x = c.getContext('2d'); x.translate(im.width, 0); x.scale(-1, 1); x.drawImage(im, 0, 0); return im._f = c; };
// where crows sit: the top of the gibbet's arm, the stakes, the trees' highest twigs, the cages (read off the props' own pixels once they are in)
function rtPerches() { if (rt3()) return ROT.perch3 || (window.ROT3 && (ROT.perch3 = ROT3.perches())) || null; const I = ROT.I, A = OC.isle.rot; if (!I || !A || !A.ok) return null; if (ROT.perch) return ROT.perch; const out = [];
  A.props.forEach(p => { const k = p.q.k; if (!/^(gibbet|stake|tree|tree2|cage)$/.test(k)) return; const im = p.img, c = mk(im.width, im.height), x = c.getContext('2d'); x.drawImage(im, 0, 0);
    const d = x.getImageData(0, 0, im.width, im.height).data, top = cx => { for (let y = 0; y < im.height; y++) if (d[(y * im.width + cx) * 4 + 3] > 0) return y; return -1; };
    const cols = k === 'gibbet' ? [Math.round(im.width * .35)] : k === 'stake' ? [Math.round(im.width / 2)] : k === 'cage' ? [Math.round(im.width / 2)] : [Math.round(im.width * .3), Math.round(im.width * .7)];
    for (const cx of cols) { const ty = top(cx); if (ty >= 0) out.push({x: p.x + cx, y: p.y + ty, base: p.base + .4}); } });
  return ROT.perch = out; }
function rtCrowInit() { const P = rtPerches(); if (!P || ROT.crows.length) return; const n = Math.min(7, P.length), pick = P.slice().sort(() => Math.random() - .5).slice(0, n);
  for (const p of pick) ROT.crows.push({p, x: p.x, y: p.y, z: 0, st: 'sit', t: rtR(0, 3), f: Math.random() < .5, peck: 0, vx: 0, vy: 0, home: 0}); }
function rtCrowTick(m, dt) { const I = ROT.I, far = rt3() ? 1.6 : 1; for (const c of ROT.crows) { c.t += dt;
    if (c.st === 'sit') { c.x = c.p.x; c.y = c.p.y; c.z = c.p.h || 0; c.peck = Math.max(0, c.peck - dt); if (c.t > 2 && Math.random() < dt * .4) { c.peck = .35; c.t = 0; if (Math.random() < .3) c.f = !c.f; }
      const d = Math.hypot(m.x - c.x, m.y - (c.p.base - 2)); if ((d < 52 && !OC.sail) || (OC.sail && d < 90)) { c.st = 'fly'; c.t = 0; const a = Math.atan2(c.y - m.y, c.x - m.x) + rtR(-.5, .5); c.vx = Math.cos(a) * 70; c.vy = Math.sin(a) * 40 * far - 10; c.f = c.vx < 0; if (Math.random() < .6) sfx('rt_caw'); sfx('rt_flap'); } }
    else if (c.st === 'fly') { c.x += c.vx * dt; c.y += c.vy * dt; c.z = Math.min(70 + (c.p.h || 0) * .6, c.z + 34 * dt); const cx = I.x + I.w / 2, cy = I.y + I.h * .42;   // (off, up, then round in a loose circle over the island)
      if (c.t > 1.5) { const a = Math.atan2(c.y - cy, c.x - cx) + 1.4; c.vx += (Math.cos(a) * 60 - c.vx) * dt; c.vy += (Math.sin(a) * 34 * far - c.vy) * dt; c.f = c.vx < 0; }
      if (c.t > 7 && Math.hypot(m.x - c.p.x, m.y - c.p.base) > 90) { c.st = 'back'; c.t = 0; c.fx = c.x; c.fy = c.y; c.fz = c.z; } }
    else if (c.st === 'back') { const k = Math.min(1, c.t / 2.2), e = ease(k); c.x = lerp(c.fx, c.p.x, e); c.y = lerp(c.fy, c.p.y, e); c.z = lerp(c.fz, c.p.h || 0, e); c.f = c.p.x < c.fx;
      if (k >= 1) { c.st = 'sit'; c.t = 0; } if (Math.hypot(m.x - c.p.x, m.y - c.p.base) < 46 && !OC.sail) { c.st = 'fly'; c.t = 2; } } } }
function rtCrowObjs(out, t) { for (const c of ROT.crows) { const fly = c.st !== 'sit', fr = fly ? (Math.floor(t / 110) % 2 ? RT_CROW.up : RT_CROW.dn) : c.peck > 0 ? RT_CROW.peck : RT_CROW.sit;
    out.push({img: SEA_BLANK, x: 0, y: 0, base: fly ? c.p.base + 400 : c.p.base, after() { const im = c.f ? rtFlip(fr) : fr, x = Math.round(X(c.x)) - (im.width >> 1), y = Math.round(Y(c.y) - c.z) - im.height + 1;
      lx.drawImage(im, x, y); }}); } }
// the dusk over the island: a dithered shade over its land (made once), lights over it
function rtShade() { if (ROT.shade) return ROT.shade; const A = OC.isle.rot; if (!A || !A.img) return null; const I = ROT.I, c = mk(I.w, I.h), x = c.getContext('2d'); x.drawImage(A.img, 0, 0);
  const d = x.getImageData(0, 0, I.w, I.h), p = d.data; for (let i = 0; i < p.length; i += 4) { const on = p[i + 3] > 200; p[i] = 22; p[i + 1] = 12; p[i + 2] = 40; p[i + 3] = on ? 44 : 0; }
  x.putImageData(d, 0, 0); return ROT.shade = c; }
// mist: soft banks of dithered pixels drifting east over the island (made once, a few sizes)
function rtMistSpr(w, h, seed) { const c = mk(w, h), x = c.getContext('2d'), d = x.createImageData(w, h), p = d.data, B4 = SEA_BAY;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const u = (i - w / 2) / (w / 2), v = (j - h / 2) / (h / 2), e = u * u + v * v * 1.3 + .25 * Math.sin(i * .21 + seed) * Math.sin(j * .5 + seed);
    if (e > 1) continue; const dens = (1 - e) * 9; if (B4[(j & 3) * 4 + (i & 3)] >= dens) continue; const k = (j * w + i) * 4; p[k] = 196; p[k + 1] = 186; p[k + 2] = 214; p[k + 3] = 255; }
  x.putImageData(d, 0, 0); return c; }
function rtMistInit() { if (ROT.mist.length) return; const I = ROT.I; for (let i = 0; i < 9; i++) { const w = 70 + Math.round(rtR(0, 60)), h = 12 + Math.round(rtR(0, 10));
    ROT.mist.push({img: rtMistSpr(w, h, i * 1.7), x: I.x + rtR(-80, I.w), y: I.y + rtR(10, I.h - 60), v: rtR(5, 11), a: rtR(.25, .45), ph: rtR(0, 6)}); } }
function rtMistTick(dt) { const I = ROT.I; for (const q of ROT.mist) { q.x += q.v * dt; if (q.x > I.x + I.w + 20) { q.x = I.x - q.img.width - 20; q.y = I.y + rtR(10, I.h - 60); } } }
// the pits' sick water bubbles now and then
function rtPoolTick(dt) { const I = ROT.I; if (ROT.pools.length < 6 && Math.random() < dt * 2) { const P = I.pits[Math.random() < .5 ? 0 : 1];
    ROT.pools.push({x: I.x + P[0] + rtR(-26, 26), y: I.y + P[1] + rtR(4, 22), t: 0, l: rtR(.6, 1.2)}); }
  for (let i = ROT.pools.length - 1; i >= 0; i--) { const b = ROT.pools[i]; b.t += dt; if (b.t > b.l) { ROT.pools.splice(i, 1); if (Math.random() < .25 && Math.hypot(WL.me.x - b.x, WL.me.y - b.y) < 140) sfx('rt_bubble'); } } }
function rtSeaObjs(out, m, t, onScr) { if (rt3()) { if (ROT.I && window.ROT3) ROT3.objs(out, m, t); return; } const I = ROT.I, A = OC.isle.rot; if (!I || !A || !A.ok || !onScr(I.x - 120, I.y - 80, I.w + 240, I.h + 160)) return; const tt = t / 1000;
  rtCrowObjs(out, t);
  // the pits' bubbles, on the water (under everyone)
  out.push({img: SEA_BLANK, x: 0, y: 0, base: -1e8, after() { for (const b of ROT.pools) { const k = b.t / b.l, x = X(b.x), y = Y(b.y); lx.fillStyle = k < .7 ? '#7a9a6a' : '#b08ae0'; if (k < .7) lx.fillRect(x, y, 1, 1); else { lx.fillRect(x - 1, y, 1, 1); lx.fillRect(x + 1, y, 1, 1); lx.fillRect(x, y - 1, 1, 1); } } }});
  // the dusk, the mist, and the rot's light: over the whole island (people too), under the screen's own things
  out.push({img: SEA_BLANK, x: 0, y: 0, base: 1e9 - 4, after() { const t0 = performance.now(), sh = rtShade(); if (sh) lx.drawImage(sh, X(I.x), Y(I.y));
    for (const q of ROT.mist) { lx.globalAlpha = q.a * (.75 + .25 * Math.sin(tt * .4 + q.ph)); lx.drawImage(q.img, Math.round(X(q.x)), Math.round(Y(q.y + Math.sin(tt * .3 + q.ph) * 3))); } lx.globalAlpha = 1;
    const L = [], C = I.crater, cx = I.x + C[0], cy = I.y + C[1], pl = .75 + .25 * Math.sin(tt * 1.7);
    for (const g of I.glows) L.push([I.x + g[0], I.y + g[1], 20, '170,80,255', .32 * (.8 + .2 * Math.sin(tt * 2 + g[0])), g[0] + g[1]]);
    L.push([cx, cy, C[2] * .8, '150,60,240', .22 * pl, 7], [cx - C[2] * .45, cy, 26, '190,110,255', .18 * pl, 8], [cx + C[2] * .45, cy + 2, 26, '190,110,255', .18 * pl, 9]);
    for (const P of I.pits) L.push([I.x + P[0], I.y + P[1] + 10, 34, '110,150,90', .10, P[0]]);
    if (rtBlightOn() && ROT.ok) { const B = rtAt('blight'); L.push([B[0] + 4, B[1] - 22, 7, '200,110,255', .7 * (.7 + .3 * Math.sin(tt * 4)), 4], [B[0] + 4, B[1] - 22, 3, '255,240,255', .6, 5]); }
    lights(L, t); ROT.lightMs = performance.now() - t0; }}); }

/* ---------- THE WORKSHOP (a place of its own) ---------- */
function rtEnter() { const m = WL.me; if (WL.fading || ROT.leaving || !m || m.loc !== SEA || OC.sail || seaBusy()) return; m.path = []; m.todo = null; m.walk = false;
  ROT.ret = {mine: OC.mine.at, ship: typeof PQ !== 'undefined' && PQ.ship ? PQ.ship.at : -1}; sfx('rt_door');
  ldWait(rtHallArt()).then(() => { if (WL.me && WL.me.loc === SEA && !WL.fading) wlDoor(ROTW); }, () => wlSay('The door is stuck.', 'bad')); }
function rtToSea() { const m = WL.me; if (ROT.leaving || WL.fading || !m || m.loc !== ROTW) return; ROT.leaving = true; const R = ROT.ret || {}; sfx('rt_door');
  const put = () => { const m = WL.me; ROT.leaving = false; if (typeof PQ !== 'undefined') PQ.back = false; if (OC.cut) cutEnd(true); OC.hop = OC.dock = null; OC.sail = false; OC.tgt = null; OC.auto = null;
    if (R.mine >= 0 && OC.moors[R.mine]) seaMoorBoat(R.mine, OC.mine); OC.boat = OC.mine;
    if (typeof PQ !== 'undefined' && PQ.ship && R.ship >= 0 && OC.moors[R.ship] && OC.moors[R.ship].id === 'rot') { seaMoorBoat(R.ship, PQ.ship); PQ.ship.lock = false; if (!OC.fleet.includes(PQ.ship)) OC.fleet.push(PQ.ship); }
    const p = rtAt('out'); m.x = p[0]; m.y = p[1]; m.dir = 'front'; m.path = []; m.todo = null; m.walk = false; OC.camOk = false; netMove(); };
  if (typeof PQ !== 'undefined') PQ.back = true; OC.noCut = true;
  const wait = (n = 0) => { const m = WL.me; if (m && m.loc === SEA && scene === scenes.town && !WL.fading) put(); else if (n < 200) setTimeout(() => wait(n + 1), 60); else { ROT.leaving = false; if (typeof PQ !== 'undefined') PQ.back = false; } };
  wlDoor(SEA); wait(); }
ROTH.from = () => { const s = ROT.J ? ROT.J.hall.spots.in : [150, 206]; return [s[0], s[1], 'back']; };
ROTH.enter = () => { ROT.leaving = false; if (typeof music === 'function') music(null); ROT.amb = 1.2; };
ROTH.joy = (m, J) => { if (HO.run) return true; if (hoWalkUp(m, J)) return true; if (J.y > .5 && m.y >= 210 && Math.abs(m.x - 150) < 12) { rtToSea(); return true; } return false; };
ROTH.tap = (e, m, x, y) => { if (HO.run) return true; const HH = ROT.J && ROT.J.hoard;
  if (HH && ROT.hOk && !hoOpened() && Math.abs(x - HH.at[0]) < 19 && y > HH.at[1] - 34 && y < HH.at[1] + 4) { wlGo(m, HH.at[0], HH.at[1] + 6, () => hoTry()); return true; }
  if (y > 210 && Math.abs(x - 150) < 18) { wlGo(m, 150, 216, rtToSea); return true; } return false; };
// its things, sorted with you by their feet; the gloom over it; the flames
ROTH.objs = (t, dt) => { const out = []; if (!ROT.hOk) return out; for (const p of ROT.hp) out.push({img: p.img, x: p.q.x, y: p.q.y, base: p.q.base});
  try { hoTick(dt); hoObjs(out); out.push({img: SEA_BLANK, x: 0, y: 0, base: 1e9 + 1, after() { hoDraw(t); }}); } catch (e) { console.error(e); }
  ROT.amb = (ROT.amb || 0) - dt; if (ROT.amb <= 0) { ROT.amb = rtR(4, 8); sfx(Math.random() < .5 ? 'rt_creak' : 'rt_bubble'); }
  out.push({img: SEA_BLANK, x: 0, y: 0, base: 1e9, after() { lx.fillStyle = 'rgba(14,8,26,.34)'; lx.fillRect(0, 0, cam.lw, cam.lh);
    const f = Math.floor(t / 110); for (const [x, y, k] of ROT.J.hall.lights) { if (k !== 'c') continue; const s = (f + x) % 3, px = X(x), py = Y(y);
      lx.fillStyle = '#e8501e'; lx.fillRect(px, py - 1, 1, 2); lx.fillStyle = '#ffd25e'; lx.fillRect(px, py - 2 - (s === 1 ? 1 : 0), 1, 1); if (s === 2) { lx.fillStyle = '#fff2a8'; lx.fillRect(px, py - 3, 1, 1); } } }});
  return out; };
ROTH.lights = (fl, t) => { if (!ROT.J) return []; const tt = t / 1000; return ROT.J.hall.lights.map(([x, y, k], i) => k === 'j' ? [x, y, 26, '170,80,255', .34 * (.8 + .2 * Math.sin(tt * 1.6)), 30 + i] : [x, y - 2, 30, '255,170,80', .3 + .08 * fl, 20 + i]).concat(hoLights()); };

/* ================= BLIGHT'S HOARD (3 Dec 2026, his "it's a cool way of showing they get paid") =================
   His treasure chest against the workshop's back wall, under the riddle drafts, facing the door (assets/rot/hoard.png: a sprite stack modelled in voxels by
   tools/make_rot.py hoard_build; ROT.J.hoard = {s, n, squash, rows, at, foot, mouth}; drawn with stackFrame at angle 0, the cast's pixel size).
     BEFORE 14  sealed: chains round it, a padlock, his red wax seal on it. Walk up into it: it rattles, one cold line.
     AT 14      walk up into it (or tap it): the seal cracks, the chains fall in a heap, the lid creaks open, gold light floods out, coins and crystals burst
                up and rain down round you, bounce, glint, then fly to you one by one: the coin count (and a crystal count beside it, only now) rolls up as
                each lands. Then the game's own YOU GOT card. The server pays once ever (functions/rot.js hoardOpen: wallet.hoard = 1, 30,000 coins + 25
                crystals in kit.cry, not on the leaderboard); the shown coin count is held (coinHold) so it rolls instead of jumping.
     AFTER      open and empty for good, the chains in a heap in front, a little gold dust glinting in it.
   THE QUEST BUTTON  PQ_GOAL[14] is a getter: "Claim Blight's hoard" at 14 until it is opened, then whatever blight.js set ('Quest complete').
   THE LAB  "Hoard: sealed" / "Hoard: open it" / "Hoard: emptied" (rotLab('hsealed' | 'hopen' | 'hempty')); the lab's stand-in keeps hoard in m2lab_rot. */
const HO_C = 60000, HO_CRY = 50, HO_COINS = 90, HO_N = HO_COINS + HO_CRY;
const HO = {open: false, run: null, parts: [], said: 0, push: 0, rattle: 0, chipT: 0, cc: null, icon: null, cryH: ''};
const hoLabW = () => { try { return JSON.parse(localStorage.getItem('m2lab_rot') || 'null') || {}; } catch (e) { return {}; } };
const hoOpened = () => (rtLab() ? !!hoLabW().hoard : HO.open);
{ const wa = walletApply; walletApply = function (w) { wa(w); HO.open = !!(w && w.hoard); }; }
if (typeof PQ_GOAL !== 'undefined') { let g14 = PQ_GOAL[14];   // (blight.js, loaded after this, sets 'Quest complete': the setter keeps it)
  try { Object.defineProperty(PQ_GOAL, 14, {configurable: true, enumerable: true, get: () => (rtS() >= 14 && !hoOpened() ? "Claim Blight's hoard" : g14), set: v => { g14 = v; }}); } catch (e) { console.warn(e); } }
SFX.rt_rattle = () => { for (let i = 0; i < 5; i++) tone(1300 + Math.random() * 900, .05, {type: 'square', vol: .018, at: i * .07 + Math.random() * .02}); tone(72, .14, {type: 'triangle', vol: .07, to: 60}); tone(70, .12, {type: 'triangle', vol: .05, to: 58, at: .2}); };
SFX.rt_crack = () => { rtH(.16, {vol: .13, bp: 2600, att: .002}); tone(950, .07, {type: 'square', vol: .04, to: 320}); tone(190, .3, {type: 'triangle', vol: .07, to: 90}); };
SFX.rt_chains = () => { for (let i = 0; i < 12; i++) tone(1100 + Math.random() * 1700, .06, {type: 'square', vol: .02, at: i * .04 + Math.random() * .02}); rtH(.45, {vol: .05, bp: 3200, att: .01}); };
SFX.rt_thunk = () => { tone(62, .32, {type: 'sine', vol: .15, to: 40}); rtH(.28, {vol: .08, lp: 420, att: .004}); for (let i = 0; i < 4; i++) tone(1500 + Math.random() * 800, .05, {type: 'square', vol: .014, at: .05 + i * .05}); };
SFX.rt_lid = () => { tone(92, 1.3, {type: 'sawtooth', vol: .035, to: 150, vib: [11, 9]}); tone(186, 1.05, {type: 'sawtooth', vol: .014, to: 262, vib: [13, 7], at: .18}); rtH(1.2, {vol: .02, bp: 500, att: .3}); };
SFX.rt_flood = () => { [[392, 0], [494, .07], [587, .14], [784, .24], [988, .36]].forEach(([f, a]) => tone(f, 1.7, {type: 'triangle', vol: .04, at: a})); tone(196, 2, {type: 'sine', vol: .07}); rtH(1.4, {vol: .05, bp: 4200, att: .25}); };
SFX.rt_shower = () => { for (let i = 0; i < 30; i++) { const f = 1700 + Math.random() * 1900; tone(f, .07, {type: 'sine', vol: .026, at: i * .055 + Math.random() * .03, to: f * 1.15}); } rtH(1.8, {vol: .045, bp: 5200, att: .1}); };
SFX.rt_coin = () => { const f = 1500 + Math.random() * 400; tone(f, .045, {type: 'square', vol: .016}); tone(f * 1.5, .06, {type: 'square', vol: .012, at: .04}); };
SFX.rt_gem = () => { tone(2100, .07, {type: 'sine', vol: .03, to: 2700}); tone(3150, .09, {type: 'sine', vol: .018, at: .05}); };
SFX.rt_clink = () => { tone(2300 + Math.random() * 900, .03, {type: 'square', vol: .008}); };
// the burst's pixels: a coin turning (4 frames), a crystal, at the game's own pixel size
const HO_COIN = (() => { const P = {o: '#7a420c', d: '#b8741a', y: '#e6a82c', Y: '#ffd85a', W: '#fff4b8'};
  const f1 = pxIcon(['.oo.', 'oWyo', 'oYyo', 'oydo', '.oo.'], P); return [pxIcon(['.ooo.', 'oYWyo', 'oYyyo', 'oyydo', '.ooo.'], P), f1, pxIcon(['oo', 'YW', 'Yy', 'yd', 'oo'], P), rtFlip(f1)]; })();
const HO_GEM = pxIcon(['..K..', '.KWK.', 'KWLCK', 'KLCDK', '.KCK.', '..K..'], {K: '#1a1430', D: '#1f5fa8', C: '#3d9fe0', L: '#8fe6ff', W: '#ffffff'});   // (the HUD crystal's own colours: mine.js CRY_ICON)
const hoFr = k => { const H = ROT.J && ROT.J.hoard; return H && IMG['stack/rt_hoard'] ? stackFrame('rt_hoard', H.rows.indexOf(k), 0) : null; };
function hoIcon() { if (HO.icon) return HO.icon; const im = hoFr('full'); if (!im) return mk(1, 1); const d = im.getContext('2d').getImageData(0, 0, im.width, im.height).data; let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
  for (let y = 0; y < im.height; y++) for (let x = 0; x < im.width; x++) if (d[(y * im.width + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const c = mk(x1 - x0 + 1, y1 - y0 + 1); c.getContext('2d').drawImage(im, -x0, -y0); return HO.icon = c; }
// the crystal count beside the coins (the hall's bar shows only coins; this shows while the crystals come in, then goes)
function hoChip(n, on) { const row = $('#hallBar .lrow'); if (!row) return; let d = $('#rtCryChip');
  if (!d) { d = document.createElement('span'); d.className = 'lchip'; d.id = 'rtCryChip'; row.appendChild(d); }
  d.style.display = on ? '' : 'none'; if (!on) return; if (!HO.cryH) HO.cryH = typeof cryImg === 'function' ? cryImg(2) : ''; d.innerHTML = HO.cryH + ' <span>' + n + '</span>'; }
// walk up into it (or tap it)
function hoTry() { const m = WL.me, H = ROT.J && ROT.J.hoard; if (!m || m.loc !== ROTW || HO.run || WL.fading || !ROT.hOk || !H || hoOpened()) return;
  const now = performance.now();
  if (rtS() < 14) { if (now < HO.push) return; HO.push = now + 1500; HO.rattle = .5; sfx('rt_rattle'); if (now - HO.said > 4000) { HO.said = now; wlSay('Sealed shut.'); } return; }
  m.path = []; m.todo = null; m.walk = false; m.dir = 'back';
  const c0 = COINHOLD.v != null ? COINHOLD.v : coins, y0 = typeof GOLD !== 'undefined' ? GOLD.cry | 0 : 0; coinHold(c0);
  HO.run = {t: 0, tc: -1, k0: -1, r: null, c0, y0, gotC: 0, gotY: 0, ci: 0, spawned: 0, flash: 0, from: [m.x, m.y], to: window.ROOM3 && ROOM3.on(ROTW) && hallOk(ROTW, H.at[0] - 20, H.at[1] + 32) ? [H.at[0] - 20, H.at[1] + 32] : [H.at[0], H.at[1] + 34]}; HO.parts = []; hoChip(y0, true); sfx('rt_rattle');   // (you step back to see it: in front of it your head hides it)
  rtOp('hoardOpen').then(r => { if (HO.run) HO.run.r = r || {}; }, e => { HO.run = null; coinFree(); hoChip(0, false); wlSay((e && e.message) || 'Try again.', 'bad'); }); }
function hoWalkUp(m, J) { const H = ROT.J && ROT.J.hoard; if (!H || !ROT.hOk || hoOpened()) return false; const [hx, hy] = H.at;
  if (J.y < -.5 && Math.abs(m.x - hx) < 17 && m.y < hy + 7) { hoTry(); return !!HO.run; } return false; }
function hoShards() { const H = ROT.J.hoard, [hx, hy] = H.at; if (ho3()) { P3.burst(hx, hy + 13, 8, 16, {c: [[168, 28, 40], [220, 58, 58], [255, 154, 128]], v: 45, up: 120, l: 1.3}); return; } for (let i = 0; i < 9; i++) { const a = rtR(-2.6, -.5);
    HO.parts.push({kind: 'bit', c: i % 3 ? '#a81c28' : '#dc3a3a', s: i % 2 ? 2 : 1, x: hx + rtR(-2, 2), gy: hy + 3, h: 4, vx: Math.cos(a) * rtR(20, 55), vy: rtR(2, 14), vh: rtR(60, 130), g: 420, t: 0, life: rtR(1.2, 2.2)}); } }
function hoDust() { const H = ROT.J.hoard, [hx, hy] = H.at; if (ho3()) { for (let i = 0; i < 14; i++) P3.part(hx + rtR(-17, 17), hy + rtR(10, 17), rtR(0, 4), {vx: rtR(-16, 16), vz: rtR(-2, 8), vy: rtR(6, 16), g: 0, drag: 1.2, l: rtR(.7, 1.3), f: .8, s: 2, grow: 2, soft: 1, c: [122, 106, 100]}); return; } for (let i = 0; i < 12; i++) HO.parts.push({kind: 'dust', x: hx + rtR(-15, 15), gy: hy + rtR(3, 7), h: rtR(0, 3), vx: rtR(-14, 14), vy: rtR(-2, 3), vh: rtR(6, 16), g: 0, t: 0, life: rtR(.6, 1.1)}); }
function hoSpawn(i) { const H = ROT.J.hoard, [hx, hy] = H.at, R = HO.run, gem = (i * HO_CRY) % HO_N < HO_CRY;
  const val = gem ? 1 : Math.round((R.ci + 1) * HO_C / HO_COINS) - Math.round(R.ci * HO_C / HO_COINS); if (!gem) R.ci++;
  let tx = hx, ty = hy + 40; for (let n = 0; n < 30; n++) { const a = rtR(-.1, Math.PI + .1), d = rtR(24, 86); const x = Math.round(hx + Math.cos(a) * d * 1.3), y = Math.round(hy + 3 + Math.sin(a) * d * .8); if (hoFloor(x, y)) { tx = x; ty = y; break; } }
  const x = hx + rtR(-9, 9), gy = hy - 5, h = 11, vh = rtR(160, 260), g = 560, T = (vh + Math.sqrt(vh * vh + 2 * g * h)) / g;
  HO.parts.push({kind: gem ? 'gem' : 'coin', val, x, gy, h, vx: (tx - x) / T, vy: (ty - gy) / T, vh, g, st: 'air', t: 0, b: 0, ph: Math.floor(Math.random() * 4), rest: rtR(.3, 1.1), sp: 0}); }
// where a coin may land: open floor you could walk on (never the chest, the wall, the doorway), and not where a prop stands in front of it
function hoFloor(x, y) { const G = ROTH; if (x < 16 || x > 284 || y < 96 || y > 206 || !G.m || !G.w) return false; if (!G.m[y * G.w + x]) return false;
  for (const p of ROT.hp || []) { const w = p.img.width; if (x >= p.q.x - 2 && x < p.q.x + w + 2 && y >= p.q.y && y <= p.q.base + 2) return false; } return true; }
function hoGot(p) { const R = HO.run; if (!R) return; if (p.kind === 'coin') { R.gotC += p.val; coinHold(R.c0 + R.gotC); sfx('rt_coin'); } else { R.gotY++; hoChip(R.y0 + R.gotY, true); sfx('rt_gem'); }
  if (ho3()) { P3.burst(p.x, p.gy, p.h + 3, 4, {c: p.kind === 'gem' ? [[223, 248, 255], [143, 230, 255]] : HO3G, v: 26, up: 30, l: .3, em: 1, b: 0}); return; }
  HO.parts.push({kind: 'pop', x: p.x, gy: p.gy, h: p.h, vx: 0, vy: 0, vh: 0, g: 0, t: 0, life: .16, gem: p.kind === 'gem'}); }
function hoParts(dt) { const m = WL.me; for (let i = HO.parts.length - 1; i >= 0; i--) { const p = HO.parts[i]; p.t += dt;
    if (p.life) { p.x += p.vx * dt; p.gy += p.vy * dt; p.vh -= p.g * dt; p.h += p.vh * dt; if (p.h <= 0 && p.g) { p.h = 0; p.vx *= .4; p.vy *= .4; p.vh = p.vh < -50 ? -p.vh * .3 : 0; } if (p.t > p.life) HO.parts.splice(i, 1); continue; }
    if (p.st === 'air') { p.x += p.vx * dt; p.gy += p.vy * dt; p.vh -= p.g * dt; p.h += p.vh * dt;
      if (p.h <= 0) { p.h = 0; if (p.b < 2 && p.vh < -70) { p.vh = -p.vh * .36; p.vx *= .45; p.vy *= .45; p.b++; if (Math.random() < .3) sfx('rt_clink'); } else { p.st = 'rest'; p.t = 0; } } }
    else if (p.st === 'rest') { if (p.t > p.rest && m) { p.st = 'home'; p.t = 0; } }
    else { const dx = m.x - p.x, dy = m.y - 1 - p.gy, d = Math.hypot(dx, dy); p.sp = Math.min(380, p.sp + 1000 * dt); p.h += (13 - p.h) * Math.min(1, dt * 9);
      if (d < 5) { hoGot(p); HO.parts.splice(i, 1); continue; } const s = Math.min(d, p.sp * dt); p.x += dx / d * s; p.gy += dy / d * s; } } }
function hoEnd() { const R = HO.run; if (!R) return;
  for (const p of HO.parts) if (p.kind === 'coin') R.gotC += p.val; else if (p.kind === 'gem') R.gotY++;
  HO.parts = HO.parts.filter(p => p.life); coinHold(R.c0 + R.gotC); hoChip(R.r && R.r.cry != null ? R.r.cry | 0 : R.y0 + R.gotY, true);
  HO.open = true; HO.run = null; HO.chipT = 4.5; setTimeout(coinFree, 450);
  setTimeout(() => { const m = WL.me; if (m && m.loc === ROTW && scene === scenes.town) itemGot("BLIGHT'S HOARD: " + HO_C.toLocaleString('en-US') + ' COINS + ' + HO_CRY + ' CRYSTALS', hoIcon(), '255,210,94'); }, 750); }
function hoTick(dt) { hoParts(dt); if (HO.rattle > 0) HO.rattle -= dt; const R = HO.run;
  if (!R) { if (HO.chipT > 0 && (HO.chipT -= dt) <= 0) hoChip(0, false); return; }
  R.t += dt; R.flash = Math.max(0, R.flash - dt * 2.4);
  { const m = WL.me, e = Math.min(1, R.t / .75); if (m && R.from && !R.stood) { const s = e * e * (3 - 2 * e); m.x = lerp(R.from[0], R.to[0], s); m.y = lerp(R.from[1], R.to[1], s); m.dir = 'back'; m.walk = e < 1; if (e >= 1) { R.stood = true; netMove(); } } }
  if (R.tc < 0) { if (R.t >= 1 && R.r) { R.tc = R.t; sfx('rt_crack'); hoShards(); } else if (R.t > 14) { HO.run = null; coinFree(); hoChip(0, false); wlSay('Try again.', 'bad'); } return; }
  const k = R.t - R.tc, at = (s, f) => { if (R.k0 < s && k >= s) f(); };   // (things that happen once, on the frame k passes them)
  at(.35, () => sfx('rt_chains')); at(.62, () => { sfx('rt_thunk'); hoDust(); }); at(1.0, () => sfx('rt_lid')); at(2.35, () => { sfx('rt_flood'); R.flash = 1; }); at(2.55, () => sfx('rt_shower'));
  if (k >= 2.55 && R.spawned < HO_N) { const want = Math.min(HO_N, Math.floor((k - 2.55) / 1.3 * HO_N) + 1); while (R.spawned < want) hoSpawn(R.spawned++); }
  R.k0 = k; if (k > 11 || (R.spawned >= HO_N && !HO.parts.some(p => p.kind === 'coin' || p.kind === 'gem'))) hoEnd(); }
// what is drawn: the chest (one row of its strip, or two: the chains over it, the heap in front), sorted with you by its foot
/* (24 Dec 2026, p3d.js) in the 3D room the hoard is really there: the chest with its lid on a hinge, his chains, the gold heaped in it, every coin and crystal turning through the air */
const ho3 = () => !!(window.P3 && P3.on() && ROT.J && ROT.J.hoard && ROT.hOk), HS = .72, HM = 1, HO3G = [[255, 168, 56], [255, 214, 110], [255, 248, 200]];
function hoObjs3() { const [hx, hy] = ROT.J.hoard.at, R = HO.run, k = R && R.tc >= 0 ? R.t - R.tc : -1, open = !R && hoOpened(), now = performance.now(), tt = now / 1000; let dx = 0, rol = 0, lid = 0, lock = 0, fall = 0;
  if (k >= 0) { const e = Math.max(0, Math.min(1, (k - 1) / 1.3)); lid = e * e * (3 - 2 * e); lock = k < .8 ? 1 : 0; fall = k < .35 ? 0 : 450 * (k - .35) * (k - .35); }
  else if (open) lid = 1; else { lock = 1; const sh = R ? R.t > .12 && R.t < .95 : HO.rattle > 0; if (sh) { dx = Math.floor(now / 55) % 2 ? .8 : -.8; rol = dx * .025; } }
  P3.prop('hoBox', hx + dx, hy, 0, {rol, s: HS, key: 'hoB', hide: 1}); P3.prop('hoLid', hx + dx, hy - 9.5 * HS / HM, 17 * HS, {rol, s: HS, pit: -1.85 * lid, key: 'hoL', hide: 1});
  if (lock) P3.prop('hoChain', hx + dx, hy, -fall, {rol, s: HS, key: 'hoC'}); if (open || k >= .5) P3.prop('hoHeap', hx + 1, hy + 16 * HS / HM, 0, {s: HS, key: 'hoH'});
  if (lid > .02) { if (k >= 0 && k < 3.25) P3.prop('hoGold', hx, hy, 9 * HS, {s: HS, key: 'hoG'}); else if (k >= 0 && k < 3.75) P3.prop('hoGoldH', hx, hy, 7 * HS, {s: HS, key: 'hoG2'}); else P3.prop('hoGoldE', hx, hy, 3 * HS, {s: HS, key: 'hoG3'}); }
  if (k >= 0) { const a = k < 1.25 ? 0 : k < 2.35 ? (k - 1.25) / 1.1 * .5 : k < 3.2 ? 1 : Math.max(0, 1 - (k - 3.2) / 2.6);
    if (a > 0) for (let i = 0; i < 7; i++) { const off = (i - 3) * 2.4, len = (34 + 18 * Math.sin(tt * 2.1 + i * 1.7)) * (.4 + .6 * a); P3.vol('beam', hx + off, hy - 1, 14, (.5 + .5 * (i % 2)) * (.3 + a), {c: HO3G, g: 1, a: .55 + .3 * a, s: i, e: [.1], to: [hx + off * 2.1, hy - 3, 14 + len]}); }
    const g = k < 1 ? 0 : k < 2.35 ? .55 * (k - 1) / 1.35 : k < 3 ? 1 : Math.max(.3, 1 - (k - 3) * .28); if (g > 0) P3.light(hx, hy + 4, 24, 36 + 44 * g, 0, g * .8); else P3.light(hx, hy + 14, 8, 24, 2, .6 * Math.max(0, 1 - k * 2)); }
  else if (open) { P3.light(hx, hy + 2, 20, 30, 0, .3); if (Math.random() < .035) P3.part(hx + rtR(-12, 12), hy + rtR(-5, 5), 6, {l: .4, em: 1, c: HO3G[2], blink: 1}); }
  else P3.light(hx, hy + 14, 8, 24, 2, .4);
  const L = HO.parts.filter(p => p.kind === 'coin' || p.kind === 'gem'); if (L.length > 60) L.sort((a, b) => (a.st === 'air') - (b.st === 'air')); L.forEach((p, i) => { p.p3 = i < 60; if (!p.p3) return; if (p.k3 == null) { p.k3 = Math.random(); p.a3 = Math.random() * 6.28; } const gem = p.kind === 'gem', rest = p.st === 'rest';
    P3.prop(gem ? 'hoGem' : 'hoCoin', p.x, p.gy, p.h + (rest && !gem ? 1.4 : 3), rest && !gem ? {a: p.a3, pit: 1.45, s: .52, key: p.k3} : {a: p.a3 + p.t * (gem ? 5 : 8), pit: gem ? 0 : p.t * 6 * (p.k3 - .5), s: .52, key: p.k3}); if (rest && Math.random() < .012) P3.part(p.x, p.gy, p.h + 5, {l: .22, em: 1, c: [255, 255, 255], blink: 1}); }); }
function hoObjs(out) { const H = ROT.J && ROT.J.hoard; if (!H || !IMG['stack/rt_hoard']) return; if (ho3()) { hoObjs3(); return; } const [hx, hy] = H.at, [fx, fy] = H.foot, R = HO.run, lay = []; let dx = 0;
  if (R && R.tc >= 0) { const k = R.t - R.tc;
    if (k < 1) lay.push(['shut', 0]); else if (k < 2.3) { const e = Math.min(1, (k - 1) / 1.3), s = e * e * (3 - 2 * e), i = Math.min(7, Math.floor(s * 8)); lay.push([i ? 'lid' + i : 'shut', 0]); }
    else lay.push([k < 3.25 ? 'full' : k < 3.75 ? 'half' : 'empty', 0]);
    if (k < .35) lay.push(['cracked', 0]);
    else if (k < .8) { const im = hoFr('cracked'), fall = Math.round(.5 * 900 * (k - .35) * (k - .35)), lim = Math.round(fy + 3 - fall);   // (the chains slide down into a heap at its foot)
      if (im && lim > 0) { const c = HO.cc || (HO.cc = mk(im.width, im.height)), x = c.getContext('2d'); x.clearRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, im.width, lim, 0, 0, im.width, lim); lay.push([c, fall]); } }
    if (k >= .5) lay.push(['heap', 0]); }
  else if (R || !hoOpened()) { lay.push(['shut', 0], ['chains', 0]); const sh = R ? (R.t > .12 && R.t < .95) : HO.rattle > 0; if (sh) dx = Math.floor(performance.now() / 55) % 2 ? 1 : -1; }
  else lay.push(['empty', 0], ['heap', 0]);
  lay.forEach(([k, oy], i) => { const im = typeof k === 'string' ? hoFr(k) : k; if (im) out.push({img: im, x: hx - fx + dx, y: hy - fy + oy, base: hy + i * .01}); }); }
function hoLights() { const H = ROT.J && ROT.J.hoard; if (!H || !ROT.hOk || ho3()) return []; const [hx, hy] = H.at, my = hy - (H.foot[1] - H.mouth[1]), R = HO.run;
  if (R && R.tc >= 0) { const k = R.t - R.tc, a = k < 1 ? 0 : k < 2.35 ? .28 * (k - 1) / 1.35 : k < 3 ? .5 : Math.max(.16, .5 - (k - 3) * .14);
    return a > 0 ? [[hx, my - 2, 22 + 22 * Math.min(1, a / .5), '255,168,56', a, 41], [hx, my - 3, 8, '255,226,140', a * .5, 42]] : [[hx, hy - 8, 8, '230,40,40', .3 * Math.max(0, 1 - k * 2), 43]]; }
  if (R || !hoOpened()) return [[hx, hy - 8, 9, '230,40,40', .17, 43]];   // (his seal glows a little in the dark)
  return [[hx, my, 15, '255,190,80', .13, 44]]; }
// over the gloom: the light pouring out, the flash, every coin and crystal, the dust glinting in the empty chest
function hoDraw(t, p3) { const H = ROT.J && ROT.J.hoard; if (!H) return; const [hx, hy] = H.at, my = hy - (H.foot[1] - H.mouth[1]), R = HO.run, tt = t / 1000;   // (p3: the 3D room's own dots: a spot of the floor and how high over it)
  const at = p3 || ((x, y, h) => [Math.round(X(x)), Math.round(Y(y - (h || 0)))]), C0 = at(hx, hy, 0), CX = C0[0], CY = C0[1] - (hy - my);   // (the chest's open mouth on the screen)
  const r3 = ho3(); if (r3) ; else if (R && R.tc >= 0) { const k = R.t - R.tc, a = k < 1.25 ? 0 : k < 2.35 ? (k - 1.25) / 1.1 * .5 : k < 3.2 ? 1 : Math.max(0, 1 - (k - 3.2) / 2.6);
    if (a > 0) { lx.save(); lx.globalCompositeOperation = 'lighter'; lx.fillStyle = '#ffd884';
      for (let i = 0; i < 9; i++) { const off = (i - 4) * 3.2, w = i % 3 ? 2 : 1, len = (30 + 18 * Math.sin(tt * 2.1 + i * 1.7)) * (.4 + .6 * a), x0 = CX + off, y0 = CY;
        for (let j = 0; j < len; j += 2) { lx.globalAlpha = a * .2 * (1 - j / len); lx.fillRect(Math.round(x0 + off * j / 26), Math.round(y0 - j - 1), w, 2); } }
      lx.restore(); lx.globalAlpha = 1; }
    if (R.flash > 0 && !p3) { lx.save(); lx.globalCompositeOperation = 'lighter'; lx.globalAlpha = R.flash * .28; lx.fillStyle = '#ffd890'; lx.fillRect(Math.round(X(0)), Math.round(Y(0)), ROTH.w || 300, ROTH.h || 232); lx.restore(); lx.globalAlpha = 1; } }
  else if (!R && hoOpened()) { const s = Math.floor(tt * 2.2); for (let i = 0; i < 2; i++) { const q = (s * 7 + i * 13) % 17, ph = (tt * 2.2) % 1; if (ph > .45) continue;
      const gx = Math.round(CX - 10 + q * 1.25), gy = CY - 2 + (q % 3); lx.fillStyle = ph < .2 ? '#fff4b8' : '#ffd85a'; lx.fillRect(gx, gy, 1, 1); if (ph < .2) { lx.globalAlpha = .6; lx.fillRect(gx - 1, gy, 3, 1); lx.fillRect(gx, gy - 1, 1, 3); lx.globalAlpha = 1; } } }
  for (const p of HO.parts) { if (r3 && (p.p3 || p.life)) continue; const [sx, sy] = at(p.x, p.gy, p.h), gy = at(p.x, p.gy, 0)[1];
    if (p.kind === 'bit') { lx.globalAlpha = Math.min(1, (p.life - p.t) * 3); lx.fillStyle = p.c; lx.fillRect(sx, sy, p.s, 1 + (p.s > 1)); lx.globalAlpha = 1; continue; }
    if (p.kind === 'dust') { const f = p.t / p.life; lx.globalAlpha = .5 * (1 - f); lx.fillStyle = '#7a6a64'; lx.fillRect(sx, sy, f < .5 ? 2 : 1, 1); lx.globalAlpha = 1; continue; }
    if (p.kind === 'pop') { const f = p.t / p.life; lx.fillStyle = p.gem ? '#dff8ff' : '#fff4b8'; const r = f < .5 ? 1 : 2; lx.fillRect(sx - r, sy - 2, 1, 1); lx.fillRect(sx + r, sy - 2, 1, 1); lx.fillRect(sx, sy - 2 - r, 1, 1); lx.fillRect(sx, sy - 2 + r, 1, 1); continue; }
    if (p.h > 1) { lx.globalAlpha = .4; lx.fillStyle = '#0a0610'; lx.fillRect(sx - 1, gy, 3, 1); lx.globalAlpha = 1; }   // (its shadow on the floor)
    const im = p.kind === 'gem' ? HO_GEM : HO_COIN[p.st === 'rest' ? 0 : (Math.floor(p.t * 14) + p.ph) % 4]; lx.drawImage(im, sx - (im.width >> 1), sy - im.height + 1);
    if (p.st === 'rest' && ((p.t * 5 + p.ph * .7) % 2) < .22) { lx.fillStyle = '#ffffff'; lx.fillRect(sx + 1, sy - im.height, 1, 1); lx.globalAlpha = .7; lx.fillRect(sx, sy - im.height, 3, 1); lx.fillRect(sx + 1, sy - im.height - 1, 1, 3); lx.globalAlpha = 1; } } }
setInterval(() => { const m = WL.me; if (scene === scenes.town && m && m.loc === ROTW) return; if (HO.run) hoEnd(); if (HO.chipT > 0) { HO.chipT = 0; hoChip(0, false); } }, 250);   // (away from the room its chip goes too: the timer that takes it off runs in here only)

/* ================= THE GAME'S OWN FUNCTIONS, WRAPPED (the way smug.js and deep.js do it) ================= */
function rtWrap() { if (rtWrap.done || typeof SEH === 'undefined') return; rtWrap.done = true;
  { const fr = SEH.frame; SEH.frame = (m, people, dt, t, H) => { const f0 = performance.now();
      try { rtTick(m, dt, t); const x = rtPeople(m, t); if (x.length) people = people.concat(x); } catch (e) { console.error(e); }
      const hits = fr(m, people, dt, t, H); if (ROT.I && rtOn(m, 200)) { const C = ROT.cost, d = performance.now() - f0; C.n++; C.ms += d; C.max = Math.max(C.max, d); } return hits; }; }
  { const se = window.seaExtra; window.seaExtra = (out, m, dt, t, onScr) => { if (se) se(out, m, dt, t, onScr); try { rtSeaObjs(out, m, t, onScr); } catch (e) { console.error(e); } }; }
  { const sc = window.seaCam; window.seaCam = (fx, fy, m) => { if (ROT.talk) { const P = rtAt('blight'), k = ease(Math.min(1, (ROT.talk.t || 0) / 1.2)); return [lerp(fx, (m.x + P[0]) / 2, k), lerp(fy, (m.y + P[1]) / 2 - (rt3() ? 0 : 16), k), 32]; } return sc ? sc(fx, fy, m) : null; }; }
  { const eh = window.seaEnterHook; window.seaEnterHook = () => { if (eh) eh(); try { rtHush(); } catch (e) { console.error(e); } }; }
  { const tp = SEH.tap; SEH.tap = (e, m, x, y) => { if (ROT.talk) { rtTalkNext(); return true; }
      if (ROT.I && !OC.sail && !seaBusy() && rtOn(m)) { const I = ROT.I;
        if (rtBlightOn() && ROT.ok) { const P = rtAt('blight'); if (rtHit(x, y, P, 12, 38)) { wlGo(m, P[0] + (rt3() ? 5 : 0), P[1] - (rt3() ? 27 : 14), () => rtTalk()); return true; } }
        if (rt3() ? rtHit(x, y, rtAt('door'), 26, 44) : x > I.x + 252 && x < I.x + 314 && y > I.y + 100 && y < I.y + 148) { const D = rtAt('door'); wlGo(m, D[0], D[1], () => rtEnter()); return true; } }
      return tp(e, m, x, y); }; }
  { const jy = SEH.joy; SEH.joy = (m, J) => { try { if (ROT.talk) return true; if (rtWalkUp(m, J)) return true; } catch (e) { console.error(e); } return jy ? jy(m, J) : false; }; }
  { const ws = wlStep; wlStep = function (e, dt) { if (e === WL.me && ((e.loc === SEA && ROT.talk) || (e.loc === ROTW && HO.run))) { e.walk = false; e.path = []; return; } return ws(e, dt); }; }
  { const jv = joyVec; joyVec = function () { const m = WL.me; return m && scene === scenes.town && ((m.loc === SEA && ROT.talk) || (m.loc === ROTW && HO.run)) ? null : jv(); }; }
  { const q = quiet; quiet = function (now) { const m = WL.me; if (m && scene === scenes.town && (m.loc === ROTW || (m.loc === SEA && ROT.I && rtOn(m, 300)))) return false; return q(now); }; }
  // (12: you see it, you cannot land yet: fog.js turns you back long before; this is the last word)
  { const sl = seaLand; seaLand = function (i) { const q = OC.moors[i]; if (q && q.id === 'rot' && rtS() < 13) { OC.tgt = null; OC.auto = null; wlSay('Not yet.', 'bad'); return; } return sl.apply(this, arguments); }; }
  // the first time ashore: the server is told (the banner itself is sea.js's seaFound)
  { const sf = seaFound; seaFound = function (I) { const r = sf.apply(this, arguments); if (I && I.id === 'rot' && rtS() >= 13 && !ROT.arrived) { ROT.arrived = true; rtOp('rotArrive').catch(() => { ROT.arrived = false; }); } return r; }; }
  if (typeof PQ_GOAL !== 'undefined') { if (!PQ_GOAL[13]) PQ_GOAL[13] = 'Find Blight'; if (!PQ_DONE[13]) PQ_DONE[13] = 'Crossed the fog to the skull island'; }
}
function rtTick(m, dt, t) { if (!ROT.I) return; const near = rtOn(m, 700);
  if (near) { if (rtS() < 14) rtArt(); rtCrowInit(); rtMistInit(); rtCrowTick(m, dt); rtMistTick(dt); rtPoolTick(dt); }
  if (ROT.talk) { ROT.talk.t += dt; const P = rtAt('blight'); if (Math.hypot(m.x - P[0], m.y - P[1]) > 80) rtHush(); } }
setInterval(() => { const m = WL.me; if (ROT.talk && (scene !== scenes.town || !m || m.loc !== SEA)) rtHush(); }, 400);
window.rotCost = () => { const C = ROT.cost, r = {frames: C.n, avgMs: C.n ? +(C.ms / C.n).toFixed(2) : 0, maxMs: +C.max.toFixed(2), lightMs: +(ROT.lightMs || 0).toFixed(3), crows: ROT.crows.length, mist: ROT.mist.length}; ROT.cost = {n: 0, ms: 0, max: 0}; return r; };

/* ================= THE LAB: the Sea menu ================= */
window.rotLab = k => { if (!rtLab()) { toast('Only in the lab on this computer'); return; } if (!ROT.J || typeof PQ === 'undefined') { toast('Rot Island is still loading'); return; }
  document.querySelectorAll('.modal.on').forEach(q => q.classList.remove('on')); rtHush();
  const want = /^h(open|empty)$/.test(k) ? 14 : 13; if ((PQL.s | 0) !== want || (PQ.s | 0) !== want) { PQL.s = want; PQL.h = 15; PQL.isle = 1; delete PQL.next; pqSave(); pqSet(want); } rtAdd();
  const sea = fn => { const f = () => { seaLab(); const t0 = performance.now(), iv = setInterval(() => { const m = WL.me; if (m && m.loc === SEA && scene === scenes.town && !WL.fading && OC.layers) { clearInterval(iv); if (OC.cut) cutEnd(true); setTimeout(() => fn(WL.me), 80); } else if (performance.now() - t0 > 9000) clearInterval(iv); }, 60); };
    if (scene === scenes.town && WL.me && WL.me.loc === SEA) fn(WL.me); else if (scene === scenes.town && WL.me) f(); else go('town', () => setTimeout(f, 450)); };
  const ashore = (m, p, dir) => { OC.sail = false; OC.hop = OC.dock = null; OC.boat = OC.mine; if (ROT.moor >= 0) seaMoorBoat(ROT.moor, OC.mine); isleArt(ROT.I); rtArt();
    m.x = p[0]; m.y = p[1]; m.dir = dir; m.path = []; m.todo = null; m.walk = false; OC.camOk = false; netMove(); };
  if (k === 'arrive') { try { if (typeof SEALAB !== 'undefined' && SEALAB.isl) { delete SEALAB.isl.rot; localStorage.setItem('m2lab_sea', JSON.stringify(SEALAB)); } localStorage.removeItem('m2lab_rot'); } catch (e) {} if (OC.isl) OC.isl.rot = 0; ROT.arrived = false;
    sea(m => { const I = ROT.I, B = OC.mine, q = OC.moors[ROT.moor]; OC.boat = B; OC.sail = true; B.at = -1; B.x = q.x; B.y = q.y + 56; B.a = -Math.PI / 2; B.v = 0; B.av = 0; m.x = B.x; m.y = B.y; OC.camOk = false; isleArt(I); netMove(); }); return; }
  if (k === 'workshop') { sea(m => { ashore(m, rtAt('door'), 'back'); setTimeout(rtEnter, 150); }); return; }
  if (k === 'blight') { sea(m => { const P = rtAt('blight'); ashore(m, [P[0], P[1] - 30], 'front'); }); return; }
  if (k === 'hsealed' || k === 'hopen' || k === 'hempty') { const W = hoLabW(); if (k === 'hempty') W.hoard = 1; else delete W.hoard; try { localStorage.setItem('m2lab_rot', JSON.stringify(W)); } catch (e) {}
    HO.run = null; HO.parts = []; coinFree(); hoChip(0, false);
    const place = () => { const m = WL.me, H = ROT.J.hoard; if (!H) return; m.x = H.at[0]; m.y = H.at[1] + 9; m.dir = 'back'; m.path = []; m.todo = null; m.walk = false; netMove(); if (k === 'hopen') setTimeout(hoTry, 800); };
    if (WL.me && WL.me.loc === ROTW && scene === scenes.town) { place(); return; }
    sea(m => { ashore(m, rtAt('door'), 'back'); setTimeout(rtEnter, 150); });
    const t0 = performance.now(), iv = setInterval(() => { const m = WL.me; if (m && m.loc === ROTW && !WL.fading && scene === scenes.town && ROT.hOk) { clearInterval(iv); setTimeout(place, 150); } else if (performance.now() - t0 > 15000) clearInterval(iv); }, 80); return; } };
if (typeof LAB !== 'undefined' && LAB) { const add = () => { const g = document.querySelector('#seaLabModal .slg'); if (!g) return false;
    for (const [n, k] of [['Rot: arrive', 'arrive'], ['Rot: workshop', 'workshop'], ['Rot: at Blight', 'blight'], ['Hoard: sealed', 'hsealed'], ['Hoard: open it', 'hopen'], ['Hoard: emptied', 'hempty']]) { const b = document.createElement('button'); b.className = 'btn dark'; b.textContent = n; b.onclick = () => { try { rotLab(k); } catch (e) { console.error(e); toast(e.message); } }; g.appendChild(b); } return true; };
  if (!add()) { const iv = setInterval(() => { if (add()) clearInterval(iv); }, 500); } }
