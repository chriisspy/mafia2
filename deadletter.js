/* ================= THE DEAD LETTER (10 Dec 2026): the ghost mail boat, the "You're Next" quest's Help ending reward =================
   A boat of yours at sea, sailed like The Reckoning but faster (top speed DL_FAST x hers, upgrades and all), and she sails on into the fog at the map's edge
   (sea.js's nudge back is not hers: seaEdgeK says nothing for her; the hard limit SEA_EDGE still holds).
   HER PICTURES: 16 headings in three layers, cut from Nano Banana sheets to game pixels by tools/make_deadletter16.py (assets/ships/deadletter/):
     hull_16.png  her hull, deck clear (a full canvas a heading, as sea.js wants it: stackFrame row 0)
     deck_16.png  what stands on her deck (crates, bags, cannons), each piece its own picture, y-sorted by its foot: you walk behind them
     rig_16.png   her rig in three (backstay, mast and main sail, jib), sorted among whoever is on her deck the way The Reckoning's is (V.parts)
     deadletter.json  where each piece goes, per heading (order S, SSE, SE ... SSW: k = (48 - ai) / 3, as reckoning.json)
   WHO HAS HER: on the account, whoever took the Help ending and won (wallet.yn: p === 'help' && w, functions/yn.js; read only here). In the lab on this
     computer: localStorage m2_yn_ship === '1' (deadLab('on' | 'off' | 'sail'), and the Sea menu's buttons).
   WHERE SHE LIES: a free big berth each time you come out to sea (Amethyst Cay first), in OC.fleet: walk up and board her like The Reckoning.
   FRIENDS see her: 'dead' is in VES_IDS (pushed once, after 'tide', last in the boot chain), sea.js already sends the boat you sail (pw.sl); their phone
     fetches her pictures when they first see her (V.need).
   NOT HERS: walking her deck (naval.js is The Reckoning's), guns (hers are only pictures: no hunters come while you sail her, as The Black Tide).
   HOW IT HOOKS IN: loaded after shipw.js (one wrap at the end of shipw.js: window.shipwLoad). It wraps stackFrame (only for 'dl_ship'), seaBoatObjs (her deck
     pieces, other players' Dead Letters), seaEdgeK (only for her), window.seaEnterHook, window.seaExtra (her tick), nvSpawn, walletApply. Nothing else is edited. */

const DL_MODAL = document.getElementsByClassName('modal on');   // (is a panel open? The browser keeps this list itself: asking costs nothing, a search of the whole page every frame did)
const DLS = {J: null, F: null, ld: null, ship: null, acc: false, lastOwn: null, moor: -1, own: -1, blank: mk(1, 1), prox: null, remoteT: 0, away: 0, deck: null, rl: 0, hold: null};
const DL_DIR = 'assets/ships/deadletter/', DL_FAST = 1.75 /* (10 Dec, his ask: "make her move faster"; was 1.35; 1.75 is my number) */, DL_RIG = 2, DL_NEAR = 1400;
/* IN THE 3D SEA (23 Dec 2026) she is a ship of blocks (island/ships.json 'dead'): none of the sheets below are fetched or drawn, her deck is her own model's floors (w3ship.js DECK3: walking, taps, heights,
   the camera), her two guns are the model's. DLS.W3() = you see her that way now. */
DLS.W3 = () => !!window.DECK3 && sea3();
const DL_SQ = typeof SEA3D !== 'undefined' && SEA3D ? 1 : .55, dlWheelAl = () => DLS.W3() ? DECK3.W.S.wheel : DLS.J.walk.seat, dlReady = () => DLS.W3() ? !!DECK3.map(DLS.ship) : !!DLS.F;
const dlLab = () => typeof LABLOCAL !== 'undefined' && !!LABLOCAL;
const dlLsGet = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
const dlLsSet = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) {} };
const dlOwn = () => dlLab() ? dlLsGet('m2_yn_ship') === '1' : DLS.acc;
const dlV = f => DL_DIR + f + '?v=' + (typeof av === 'function' ? av(DL_DIR + f) : BUILD);
const dlK = ai => ((Math.round((48 - ai) / 3) % 16) + 16) % 16;   // stackFrame's 48ths (0 = her bow down the screen) -> the sheets' S, SSE, SE, ESE, E ...
const dlAboard = () => typeof OC !== 'undefined' && OC.sail && DLS.ship && OC.boat === DLS.ship;
const dlYn = w => { const Y = w && w.yn; return !!(Y && Y.p === 'help' && Y.w); };

/* ---------- start: one small json; she goes into VES now (so every phone gives her the same number), her pictures wait until she is needed ---------- */
function deadLoad() { if (DLS.J || typeof OC === 'undefined' || !OC.J || typeof VES === 'undefined' || !VES.blight) return Promise.resolve();
  return fetch(dlV('deadletter.json')).then(r => r.json()).then(J => { if (DLS.J) return; DLS.J = J; const G = J.geo, B0 = VES.blight;
    STACK.dl_ship = {s: J.s, n: J.n, squash: J.squash, hover: 0, ground: 1, px: 1, rows: 6};
    VES.dead = {st: 'dl_ship', acc: B0.acc, coast: B0.coast, turn: B0.turn, stern: G.stern, hw: G.hw, seat: G.wheel, lift: G.qdeck, big: 1, rig: DL_RIG, ang: 16, snd: 'pq_creak', need: dlNeed, parts: dlParts, whl: G.whl};
    if (!(typeof SEA3D !== 'undefined' && SEA3D)) Object.defineProperty(VES.dead, 'bow', {get: () => DLS.slam ? dlWl(DLS.ship, G.wl) : G.bow, enumerable: true});   // (the swell's slam spray asks for her bow: her stem's foot then, not her bowsprit's tip)
    Object.defineProperty(VES.dead, 'wl', {get: () => dlWl(DLS.wlB || DLS.ship, G.wl), enumerable: true});   // (10 Dec) where her stem meets the sea, read off her picture at each heading (dlWl)
    Object.defineProperty(VES.dead, 'vmax', {get: () => (typeof NV !== 'undefined' && NV.base ? NV.base.vmax : VES.blight.vmax) * DL_FAST, enumerable: true});
    Object.defineProperty(VES.dead, 'view', {get: () => DLS.deck ? DR().view : (typeof NV !== 'undefined' && NV.base && NV.base.view) || B0.view || 340, enumerable: true});   // (on her deck the camera comes in, as on The Reckoning's)
    if (!VES_IDS.includes('tide')) VES_IDS.push('tide');   // (her number must be the same on every phone: after The Black Tide's, even if hers failed to load here)
    if (!VES_IDS.includes('dead')) VES_IDS.push('dead');
    DLS.ship = {x: 0, y: 0, a: Math.PI / 2, v: 0, av: 0, k: 'dead', at: -1, lock: false};
    dlWrap(); dlAccRead(); dlPlace();
  }).catch(e => console.warn('deadletter', e)); }
window.deadLoad = deadLoad;
// (the wallet may have come in before this file did: read wallet.yn once, read only; walletApply keeps it after)
function dlAccRead() { if (dlLab()) return; try { if (typeof WALLET !== 'undefined' && WALLET.ref) WALLET.ref.child('yn').once('value', s => { DLS.acc = dlYn({yn: s.val()}); }); } catch (e) {} }

/* ---------- her pictures: three sheets, cut once into a full hull canvas a heading, her rig's three parts and her deck pieces ---------- */
function dlArt() { if (DLS.F) return Promise.resolve(DLS.F); if (DLS.ld) return DLS.ld; const J = DLS.J; if (!J) return Promise.resolve(null);
  const img = f => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('missing ' + DL_DIR + f)); i.src = dlV(f); });
  return DLS.ld = Promise.all([img(J.hull.sheet), img(J.rig.sheet), img(J.deck.sheet), img(J.wheel.sheet), img(J.rim.sheet)]).then(([hi, ri, di, wi, mi]) => {
    const full = r => { const c = mk(J.W, J.H); c.getContext('2d').drawImage(hi, r[0], r[1], r[2], r[3], r[4], r[5], r[2], r[3]); return c; };
    const cut = (im, r) => { const c = mk(Math.max(1, r[2]), Math.max(1, r[3])); c.getContext('2d').drawImage(im, r[0], r[1], r[2], r[3], 0, 0, r[2], r[3]); return c; };
    const part = r => { const c = cut(ri, r), w = c.width, h = c.height, id = c.getContext('2d').getImageData(0, 0, w, h).data, gw = (w + 3) >> 2, gh = (h + 3) >> 2, n = new Uint8Array(gw * gh), g = new Uint8Array(gw * gh);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const o = (y * w + x) * 4; if (id[o + 3] > 60 && !(id[o] === 1 && id[o + 1] === 3 && id[o + 2] === 46)) n[(y >> 2) * gw + (x >> 2)]++; }
      for (let i = 0; i < g.length; i++) g[i] = n[i] >= 10 ? 1 : 0;   // (where it is solid, 4 px cells: a sail, not a rope: sea.js fades it while it covers someone at her wheel)
      return {c, x: r[4], y: r[5], al: r[6], g, gw, gh}; };
    const one = (im, r) => r ? {c: cut(im, r), x: r[4], y: r[5]} : null, K = J.walk;
    const grid = hx => { const g = new Uint8Array(K.nx * K.ny); for (let i = 0; i < g.length; i++) g[i] = (parseInt(hx.substr((i >> 3) * 2, 2), 16) >> (7 - (i & 7))) & 1; return g; };   // (one bit a cell, row by row from her stern)
    DLS.F = {W: J.W, H: J.H, hull: J.hull.f.map(full), rig: J.rig.f.map(L => L.map(part)), deck: J.deck.f.map(L => L.map(r => ({c: cut(di, r), x: r[4], y: r[5], foot: r[6]}))),
      wheel: J.wheel.f.map(r => one(wi, r)), rim: J.rim.f.map(r => one(mi, r)), walk: K.g.map(grid), guns: J.guns};
    IMG['stack/dl_ship'] = DLS.blank;   // (sea.js only asks that IMG has her; her pictures are kept here)
    return DLS.F; }).catch(e => { DLS.ld = null; console.warn('deadletter art', e); return null; }); }
function dlNeed() { if (!DLS.W3()) dlArt(); }
function dlFree() { const F = DLS.F; if (!F) return; for (const c of F.hull) c.width = c.height = 0; DLS.F = null; DLS.ld = null; delete IMG['stack/dl_ship']; }
setInterval(() => { if (!DLS.F) return; const m = typeof WL !== 'undefined' && WL.me; if (m && typeof SEA !== 'undefined' && m.loc === SEA) { DLS.away = 0; return; } if ((DLS.away += 5) >= 60) dlFree(); }, 5000);   // (a minute away from the sea: let her go)

// stackFrame for her: row 0 her hull at that heading, her rig row a stand-in as wide as her canvas (sea.js reads its width; the parts are drawn), nothing else
function dlFrame(row, ai) { const F = DLS.F; if (!F) { dlArt(); return null; } if (row === 0) return F.hull[dlK(ai)]; if (row === DL_RIG) return DLS.prox || (DLS.prox = mk(F.W, 1)); return null; }
function dlParts(ai, full) { if (!full || !DLS.F) return null; return DLS.F.rig[dlK(ai)]; }
// her deck pieces: each its own picture, sorted by where its foot stands on her deck (seaDeckBase, at the height of the deck it stands on), so whoever is on
// her and the rig sort among them. HER WHEEL: its own picture too, in front of the one at it or behind them the way sea.js sorts The Black Tide's (V.helm);
// with someone walking her deck, by where it stands. YOU ON HER DECK: placed and sorted the way naval.js places you on The Reckoning's (nrBoatObjs)
function dlDeck(out, B, t, n0, rider, me) { const F = DLS.F; if (!F) return; const P = seaHull(B, t); if (!P) return; const k = dlK(P.ai), X0 = () => XP(B.x) - P.ox, Y0 = () => YP(B.y) - P.cy - P.bob;
  for (const q of F.deck[k] || []) out.push({img: SEA_BLANK, x: 0, y: 0, base: seaDeckBase(B, B.y + q.foot), deck: 1, after() { seaPDAt(q.c, q.x, q.y, F.W, X0(), Y0(), P.p, P.dir); }});
  const wq = F.wheel[k]; if (wq) { const ahead = Math.sin(seaDrawA(B)) > -.35, at = rider && !me && rider.sortY != null;
    const wb = at ? rider.sortY + (ahead ? 2e-5 : -2e-5) : seaDeckBase(B, seaDeckPt(B, 0, DLS.J.geo.whl)[1]);
    out.push({img: SEA_BLANK, x: 0, y: 0, base: wb, deck: 1, after() { seaPDAt(wq.c, wq.x, wq.y, F.W, X0(), Y0(), P.p, P.dir); }}); }
  if (!me) return; const D = DLS.deck, m = WL.me, z = dlZ(D.ax, D.al), g = seaDeckPt(B, D.ax, D.al), gx = Math.round(g[0] - B.x), gy = Math.round(g[1] - B.y), sn = seaDeckSnap(B, g);
  const lift = z + P.bob + seaPOff(P.ox + gx, P.im.width, P.p, P.dir), rb = seaDeckBase(B, g[1]);
  for (let i = n0; i < out.length; i++) { const o = out[i]; if (o.rig) o.cover = o.base > rb && seaRigOver(o.rig, P.ox + gx, P.cy + gy - z); }   // (a sail or mast in front of you, over you: see-through while it is)
  if (!D.face) { D.face = [0, 1]; D.fdir = m.dir; } else if (m.dir !== D.fdir) { D.fdir = m.dir; const v = {front: [0, 1], back: [0, -1], left: [-1, 0], right: [1, 0]}[m.dir] || [0, 1], A = seaDrawA(B), c = Math.cos(A), s = Math.sin(A), vy = v[1] / .55; D.face = [v[0] * s - vy * c, v[0] * c + vy * s]; }
  rider.x = sn[0]; rider.y = sn[1]; rider.sortY = rb; rider.lift = (rider.lift || 0) + lift; rider.walk = D.walk; rider.noShadow = true; rider.dir = seaFace(B, D.face[0], D.face[1]); D.rp = [sn[0], sn[1] - rider.lift, rb];
  const rq = F.rim[k], cut = P.cy + gy - z - 2;   // her near bulwark over your feet: round your feet only
  if (rq) out.push({img: SEA_BLANK, x: 0, y: 0, base: rb + 1e-5, deck: 1, after() { const x0 = X0(), y0 = Y0(); lx.save(); lx.beginPath(); lx.rect(x0 + P.ox + gx - 12, y0 + cut - 3, 24, 400); lx.clip(); seaPDAt(rq.c, rq.x, rq.y, F.W, x0, y0, P.p, P.dir); lx.restore(); }}); }

/* THE BOW WAVE'S PLACE (10 Dec, his note: "remove the water splashes coming out of the tip of the ship ... it should be at the front of the bottom of the hull").
   Her painted hull is not the model's shape, so the model's one number put the curl out at her bowsprit. Now, per heading, it is read off her own hull picture:
   the bottom edge of her hull (the thick part only: her thin bowsprit is skipped), the point furthest the way she is going. sea.js seaBowSpray asks V.wl. */
const DLWL = {};
/* the foot of her stem in her picture at heading k (0 = S, as the sheets), in pixels from her middle: the bottom edge of her hull (36 px thick or more: never her thin
   bowsprit), the point furthest the way she is going */
function dlEdge(k16) { let q = DLWL[k16]; if (q !== undefined) return q; const ai = k16 * 3, im = dlFrame(0, ai); if (!im || !im.width) return null;
  const TAU = Math.PI * 2, W = im.width, H = im.height, D = STACK.dl_ship, ox = W >> 1, cy = H - 2 - Math.round(Math.round(D.s * D.squash) / 2);
  const cv = im.getContext ? im : (() => { const c = mk(W, H); c.getContext('2d').drawImage(im, 0, 0); return c; })(), d = cv.getContext('2d').getImageData(0, 0, W, H).data, ak = ai / 48 * TAU + Math.PI / 2, dx = Math.cos(ak), dy = Math.sin(ak) * .55; let best = -1e9; q = null;
  for (let x = 0; x < W; x++) { let n = 0, low = -1; for (let y = 0; y < H; y++) if (d[(y * W + x) * 4 + 3] > 40) { n++; low = y; } if (n < 36) continue; const v = (x - ox) * dx + (low - cy) * (dy + 2); if (v > best)   /* (+ 2: low counts double, her bow overhangs the water and the wave is where her hull meets it) */ { best = v; q = [x - ox, low - cy]; } }
  return DLWL[k16] = q; }
/* where the bow wave goes for a ship heading B.a. Pointing up the screen her stem's foot is hidden behind her own hull, so it is the mirror of the same heading
   pointing down, pulled in (her picture is shorter going away: .28 and .6 by eye, checked against her NW picture) */
function dlFoot(B) { try { const TAU = Math.PI * 2, k16 = ((Math.round((B.a - Math.PI / 2) / TAU * 16) % 16) + 16) % 16, sn = Math.sin(k16 / 16 * TAU + Math.PI / 2);
    if (sn < -.36) { const q = dlEdge((24 - k16) % 16); return q ? [Math.round(q[0] * (1 - .28 * -sn)), Math.round(-q[1] * .6)] : null; } return dlEdge(k16); } catch (e) { return null; } }
function dlWl(B, dflt) { if (DLS.wl0) return -4; const q = B && dlFoot(B); if (!q) return dflt; const c = Math.cos(B.a), sn = Math.sin(B.a); return Math.round((q[0] * c + q[1] * sn * .55) / (c * c + sn * sn * .3025)); }
function dlWrap() { if (dlWrap.done) return; dlWrap.done = true;
  if (typeof seaSlam === 'function') { const ss = seaSlam; seaSlam = function () { DLS.slam = OC.boat === DLS.ship; try { return ss.apply(this, arguments); } finally { DLS.slam = false; } }; }
  if (typeof seaHullWater === 'function') { const hw = seaHullWater; seaHullWater = function (out, B, t, P) { try { if (B && B.k === 'dead' && P && P.im && !P.im._dlTip) { const q = dlFoot(B); if (q) { P.im._tip = [q[0] + P.ox, q[1] + P.cy]; P.im._dlTip = 1; } } } catch (e) {} return hw.apply(this, arguments); }; }   // (sea.js seaTip: the bow splash at her hull's edge went to her picture's very tip, her bowsprit; now her stem's foot)
  if (typeof seaBowSpray === 'function') { const sb = seaBowSpray; seaBowSpray = function (out, B) { const q = B && B.k === 'dead' ? dlFoot(B) : null; if (!q) return sb.apply(this, arguments);   // (the curl is put exactly on her stem's foot: she is moved there for the one call, and V.wl answers "here")
      const bx = B.x, by = B.y, n0 = out.length; B.x = bx + q[0] + Math.round(Math.cos(B.a) * 3); B.y = by + q[1] + Math.round(Math.sin(B.a) * 2); DLS.wl0 = 1;
      try { return sb.apply(this, arguments); } finally { DLS.wl0 = 0; B.x = bx; B.y = by; for (let i = n0; i < out.length; i++) out[i].base = by - .4; } }; }
  { const sf = stackFrame; stackFrame = function (name, row, ai, tint) { if (name === 'dl_ship') return dlFrame(row, ai); return sf.apply(this, arguments); }; }
  { const so = seaBoatObjs; seaBoatObjs = function (out, B, t, rider, ph) { if (!B || B.k !== 'dead') return so.apply(this, arguments);
      const me = !!(B === DLS.ship && DLS.deck && rider && rider.e === WL.me);
      if (DLS.W3()) { if (B !== DLS.ship) DLS.remoteT = performance.now(); const r = so.apply(this, arguments); if (me) DECK3.rider(B, DLS.deck, rider); return r; }   // (she is in blocks, you on her planks)
      const n0 = out.length, r = so.call(this, out, B, t, me ? null : rider, ph);   // (on her deck: drawn with nobody at her wheel, then you where you stand)
      try { if (B !== DLS.ship) DLS.remoteT = performance.now(); if (out.length > n0) dlDeck(out, B, t, n0, rider, me); } catch (e) { console.error(e); } return r; }; }
  { const ws = wlStep; wlStep = function (e, dt) { if (e === WL.me && e.loc === SEA && DLS.deck && dlAboard()) { dlStep(e, dt); return; } return ws.apply(this, arguments); }; }   // (off her wheel, on her deck)
  { const tp = SEH.tap; SEH.tap = (e, m, x, y) => { if (DLS.deck && dlAboard() && m.loc === SEA) { dlTap(x, y, e); return true; } return tp(e, m, x, y); }; }
  { const sc = window.seaCam; window.seaCam = (fx, fy, m) => { if (DLS.deck && dlAboard()) { const B = DLS.ship; if (DLS.W3()) return DECK3.cam(B, m); return [lerp(B.x, m.x, .5), lerp(B.y - 20, m.y - 24, .5)]; } return sc ? sc(fx, fy, m) : null; }; }   // (on her deck: between her middle and you)
  if (typeof quiet === 'function') { const q = quiet; quiet = function (now) { const m = WL.me; if (m && m.loc === SEA && DLS.deck) return false; return q.apply(this, arguments); }; }
  { const ek = seaEdgeK; seaEdgeK = function (B, V) { if (V && V === VES.dead) return null; return ek.apply(this, arguments); }; }   // (she sails on into the fog)
  { const eh = window.seaEnterHook; window.seaEnterHook = () => { if (eh) eh(); try { DLS.deck = null; DLS.hold = null; if (!(typeof PQ !== 'undefined' && PQ.back)) dlPlace(true); } catch (e) { console.error(e); } }; }
  { const se = window.seaExtra; window.seaExtra = (out, m, dt, t, onScr) => { if (se) se(out, m, dt, t, onScr); try { dlTick(m, dt, t); } catch (e) { console.error(e); } }; }
  if (typeof walletApply === 'function') { const wa = walletApply; walletApply = function (w) { wa.apply(this, arguments); try { DLS.acc = dlYn(w); } catch (e) {} }; }
  if (typeof nvSpawn === 'function') { const ns = nvSpawn; nvSpawn = function () { if (dlAboard()) { if (typeof NV !== 'undefined') NV.next = performance.now() + 30000; return; } return ns.apply(this, arguments); }; } }
// no hunters while you sail her (naval.js's fights are built round The Reckoning): none come, and any that are out break off and sail away
function dlNoHunt() { if (typeof NV === 'undefined' || !dlAboard()) return; NV.next = performance.now() + 30000;
  for (const H of NV.foes) if (!H.sink && !H.leave) { H.leave = .001; NV.fled = true; } }

/* ---------- WHERE SHE LIES: a big berth no other boat of yours is at (Amethyst Cay first), moved out from the shore until her hull is clear of it ---------- */
const DL_PREF = ['amethyst', 'reef', 'smug', 'cove', 'tide'];
function dlBerth() { const B = DLS.ship, taken = i => OC.fleet.some(b => b !== B && b.at === i);
  let best = -1, br = 1e9; OC.moors.forEach((q, i) => { if (!q || !q.big || q.free || q.id === 'dead' || taken(i)) return; let r = DL_PREF.indexOf(q.id); if (r < 0) r = 50; if (r < br) { br = r; best = i; } }); return best; }
function dlBerthAt(i) { const q = OC.moors[i], V = VES.dead, I = q.isle, away = I && q.y < I.cy ? -1 : 1; let d = 0;
  for (; d <= 160; d += 2) if (!seaBoatHits(q.x, q.y + away * d, q.a, V)) break;
  if (!d || d > 160) { DLS.own = -1; return i; }   // (clear where it is, or no clear water near: the berth as it is)
  const at = {id: 'dead', isle: q.isle || null, big: true, fit: 1, x: q.x, y: q.y + away * (d + 4), a: q.a, foot: q.foot};
  if (DLS.own >= 0 && OC.moors[DLS.own] && OC.moors[DLS.own].id === 'dead') Object.assign(OC.moors[DLS.own], at); else DLS.own = OC.moors.push(at) - 1;
  return DLS.own; }
// each time you come out to sea (again: true), and when she becomes yours or stops being yours
function dlPlace(again) { const B = DLS.ship; if (!B || !OC.J) return; const F = OC.fleet;
  if (!dlOwn()) { if (!(OC.sail && OC.boat === B) && F.includes(B)) { F.splice(F.indexOf(B), 1); if (OC.boat === B) OC.boat = OC.mine; } return; }
  if (OC.sail && OC.boat === B) return;   // (you are sailing her)
  if (!F.includes(B)) F.push(B); B.lock = false;
  { const key = typeof KRA !== 'undefined' && KRA.big >= 0 ? KRA.big : -1; if (key >= 0 && typeof swPick === 'function' && swPick() === 'dead') { seaMoorBoat(key, B); return; } }   // (10 Dec) Pete keeps her at the Key's big berth when she is your pick (shipw.js)
  if (!again && B.at >= 0 && OC.moors[B.at] && !F.some(b => b !== B && b.at === B.at)) return;   // (she lies where you left her)
  if (DLS.moor < 0 || again || F.some(b => b !== B && b.at === DLS.moor)) DLS.moor = dlBerth();
  if (DLS.moor >= 0) seaMoorBoat(dlBerthAt(DLS.moor), B); }

/* ---------- her tick (sea.js seaExtra: every frame at sea) ---------- */
function dlTick(m, dt, t) { const B = DLS.ship; if (!B) return; const own = dlOwn();
  if (own !== DLS.lastOwn) { DLS.lastOwn = own; dlPlace(true); }
  const sailing = OC.sail && OC.boat === B, remote = performance.now() - DLS.remoteT < 3000;
  if (!DLS.W3() && !DLS.F && (sailing || remote || (own && OC.fleet.includes(B) && Math.hypot(m.x - B.x, m.y - B.y) < DL_NEAR))) dlArt();
  if (DLS.deck && !sailing) DLS.deck = null;
  if (DLS.W3()) DECK3.furl(B, 'dead', DLS.deck);   // (her sails rolled up while you walk her deck)
  DLS.rl = Math.max(0, DLS.rl - dt);
  dlNoHunt(); dlButtons(m); }

/* ================= WALKING HER DECK (round 2, 10 Dec): The Reckoning's way (naval.js nrLeave / nrStep / nrPath / nrTap / nrTake), on her own deck =================
   Stopped (or nearly) and at her wheel: the Wheel button (the same round button and picture as The Reckoning's). She lets her way go and comes round to lie
   side-on, and you step off the wheel onto her deck; walk with the stick or a tap; back at the wheel (or the button) and she is yours to sail again.
   WHERE FEET MAY GO: deadletter.json walk, a grid a heading made from her own picture (tools/make_deadletter16.py walk_grid: her drawn hull, 5 in from her
   bulwarks, never her mast, her wheel, or where a deck item stands as drawn at that heading). How high her deck is: her model's (dlZ, as nrZ). */
const DR = () => typeof NR !== 'undefined' ? NR : {walk: 46, view: 300, leaveV: 30, turnT: 1.1};
const dlAi = B => (((Math.round((B.a - Math.PI / 2) / TAU2 * 16) % 16) + 16) % 16) * 3;
const dlOn = (B, mx, my, mz) => { const a = B.a - Math.PI / 2, c = Math.cos(a), s = Math.sin(a); return [B.x + mx * c - my * s, B.y + DL_SQ * (mx * s + my * c), mz || 0]; };   // (naval.js nvOn)
const dlLocal = (B, x, y) => { const a = B.a - Math.PI / 2, c = Math.cos(a), s = Math.sin(a), dx = x - B.x, dy = (y - B.y) / DL_SQ; return [dx * c + dy * s, -dx * s + dy * c]; };
function dlZ(ax, al) { const K = DLS.J.walk, G = DLS.J.geo, a = Math.abs(ax), st = K.stairs; if (al <= K.qd) return G.qdeck; if (al >= K.fc) return G.fdeck;
  if (al < st[3] && a >= st[0] - 4) return clamp(Math.round(G.qdeck + K.qd - al), G.deck + 1, G.qdeck); return G.deck; }
function dlOk(ax, al, k) { const K = DLS.J.walk, G = DLS.F && DLS.F.walk[k]; if (!G) return false; const i = Math.floor((ax - K.a0) / K.C), j = Math.floor((al - K.l0) / K.C); return i >= 0 && j >= 0 && i < K.nx && j < K.ny && !!G[j * K.nx + i]; }
const dlHere = () => dlK(dlAi(DLS.ship));
function dlTurnOk(B, a) { const V = VES.dead; if (Math.abs(angd(a, B.a)) < .02) return true; for (let k = 1; k <= 6; k++) if (seaBoatHits(B.x, B.y, B.a + angd(a, B.a) * k / 6, V)) return false; return true; }
function dlCanLeave() { const B = DLS.ship; if (!B || !dlReady() || !dlAboard() || DLS.deck || Math.abs(B.v) > DR().leaveV || seaBusy() || OC.tgt) return null;
  if (typeof NV !== 'undefined' && (NV.foes.length || NV.balls.length || NV.sinkMe)) return null;
  if (DLS.W3()) return B.a;   // (in 3D you see her deck whichever way she lies: she stays as she is)
  for (const a of (Math.cos(B.a) >= 0 ? [0, Math.PI] : [Math.PI, 0])) if (dlTurnOk(B, a)) return a; return null; }
function dlLeave() { const a = dlCanLeave(); if (a == null) return; const B = DLS.ship; sfx('pq_creak'); sfx('sea_hop'); OC.tgt = null; OC.auto = null; B.av = 0; DLS.hold = null;
  DLS.deck = {ax: 0, al: dlWheelAl(), a0: B.a, a1: a, t: 0, arm: false, path: null, walk: false, stuck: 0, rp: null}; }
function dlTake() { const m = WL.me, B = DLS.ship; DLS.deck = null; if (!B) return; m.x = B.x; m.y = B.y; m.walk = false; sfx('pq_creak'); netMove(); }
function dlStep(m, dt) { const D = DLS.deck, B = DLS.ship, V = VES.dead, R = DR(); if (!B || !dlReady()) { DLS.deck = null; return; }
  // her: she lets her way go, comes round to lie side-on, and rides the swell where she is
  D.t += dt; const e = ease(Math.min(1, D.t / R.turnT)), na = D.a0 + angd(D.a1, D.a0) * e; if (Math.abs(angd(na, B.a)) > 1e-4) seaTurn(B, V, angd(na, B.a));
  B.av = 0; B.v *= Math.exp(-dt * 2.2); if (Math.abs(B.v) < .5) B.v = 0;
  if (!(window.seaUnstick && seaUnstick(B, V, dt)) && B.v) { const nx = B.x + Math.cos(B.a) * B.v * dt, ny = B.y + Math.sin(B.a) * B.v * dt; if (seaSlide(B, V, nx - B.x, ny - B.y) < .3) B.v *= .5; }
  seaTrail(B, dt);
  if (DLS.W3()) { DECK3.tread(D, B, m, dt, R.walk, D.t >= R.turnT); const W = dlWheelAl(), dw = Math.hypot(D.ax, D.al - W), pe = D.path && D.path[D.path.length - 1], past = pe && Math.hypot(pe[0], pe[1] - W) > 6; if (dw > 9) D.arm = true; else if (D.arm && dw < 4 && !past) dlTake(); return; }
  // you
  const k = dlHere(); let mv = null, sp = R.walk; D.walk = false;
  if (D.t >= R.turnT) { if (JOY.on && JOY.m > .18) { const l = Math.hypot(JOY.x, JOY.y) || 1; mv = [JOY.x / l, JOY.y / l]; sp *= Math.min(1, .35 + JOY.m); D.path = null; }
    else if (D.path) { const p = D.path[0], g = dlOn(B, D.ax, D.al), t2 = dlOn(B, p[0], p[1]), dx = t2[0] - g[0], dy = t2[1] - g[1], d = Math.hypot(dx, dy);
      if (d < 1) { D.ax = p[0]; D.al = p[1]; D.path.shift(); if (!D.path.length) D.path = null; } else { mv = [dx / d, dy / d]; sp = Math.min(sp, d / Math.max(dt, 1e-3)); } } }
  if (mv) { const g = dlOn(B, D.ax, D.al), z0 = dlZ(D.ax, D.al), st = sp * dt;
    const go = (dx, dy) => { const L = dlLocal(B, g[0] + dx, g[1] + dy); if (!dlOk(L[0], L[1], k) || Math.abs(dlZ(L[0], L[1]) - z0) > 8) return false; D.ax = L[0]; D.al = L[1]; return true; };
    let ok = go(mv[0] * st, mv[1] * st) || (Math.abs(mv[0]) > .25 && go(Math.sign(mv[0]) * st, 0)) || (Math.abs(mv[1]) > .25 && go(0, Math.sign(mv[1]) * st));
    if (!ok) for (const r of D.sl < 0 ? [-.6, .6, -1.1, 1.1, -1.4, 1.4] : [.6, -.6, 1.1, -1.1, 1.4, -1.4]) { const c = Math.cos(r), s = Math.sin(r), kk = Math.abs(r) > 1.2 ? .5 : .8;   // (stuck on a crate, the mast, the wheel: slide round it, the same way as last time)
      if (go((mv[0] * c - mv[1] * s) * st * kk, (mv[0] * s + mv[1] * c) * st * kk)) { ok = true; D.sl = r; break; } }
    if (ok) { D.walk = true; m.dir = dirFrom(mv[0], mv[1]); D.stuck = 0; footstep(m, dt, 'wood'); } else if (D.path && (D.stuck += dt) > .35) D.path = null; }
  const g = dlOn(B, D.ax, D.al); m.x = g[0]; m.y = g[1]; m.walk = D.walk; m.path = []; m.todo = null;
  if (D.walk && (D.nt = (D.nt || 0) - dt) <= 0) { D.nt = .5; netMove(); }
  // back at the wheel: she is yours to sail again
  const seat = DLS.J.walk.seat, dw = Math.hypot(D.ax * .55, D.al - seat), pe = D.path && D.path[D.path.length - 1], past = pe && Math.hypot(pe[0] * .55, pe[1] - seat) > 6;
  if (dw > 14) D.arm = true; else if (D.arm && dw < 4 && !past) dlTake(); }
// THE WAY ROUND her deck (a tap far off: round the mast, up the steps): breadth-first over her grid's own cells, steps no higher than 8
function dlPath(ax0, al0, ax1, al1) { const K = DLS.J.walk, k = dlHere(), g = DLS.F.walk[k], nx = K.nx, ny = K.ny, C = K.C, ca = i => K.a0 + i * C + C / 2, cl = j => K.l0 + j * C + C / 2;
  const z = c => dlZ(ca(c % nx), cl((c / nx) | 0)), cell = (a, l) => [clamp(Math.floor((a - K.a0) / C), 0, nx - 1), clamp(Math.floor((l - K.l0) / C), 0, ny - 1)];
  const near = (a, l) => { const [i0, j0] = cell(a, l); for (let r = 0; r < 12; r++) for (let dj = -r; dj <= r; dj++) for (let di = -r; di <= r; di++) { if (Math.max(Math.abs(di), Math.abs(dj)) !== r) continue; const i = i0 + di, j = j0 + dj; if (i >= 0 && j >= 0 && i < nx && j < ny && g[j * nx + i]) return j * nx + i; } return -1; };
  const s0 = near(ax0, al0), t0 = near(ax1, al1); if (s0 < 0 || t0 < 0) return null; const from = new Int32Array(nx * ny).fill(-1), q = [s0]; from[s0] = s0;
  for (let h = 0; h < q.length && from[t0] < 0; h++) { const c = q[h], i = c % nx, j = (c / nx) | 0;
    for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const a = i + di, b = j + dj; if (a < 0 || b < 0 || a >= nx || b >= ny) continue; const n = b * nx + a;
      if (from[n] >= 0 || !g[n] || Math.abs(z(n) - z(c)) > 8 || (di && dj && (!g[j * nx + a] || !g[b * nx + i]))) continue; from[n] = c; q.push(n); } }
  if (from[t0] < 0) return null; const pts = []; for (let c = t0; ; c = from[c]) { pts.push([ca(c % nx), cl((c / nx) | 0)]); if (c === s0) break; } pts.reverse(); pts.shift();
  const out = []; for (let i = 0; i < pts.length; i++) { const p = pts[i], a = out.length ? out[out.length - 1] : [ax0, al0], b = pts[i + 1]; if (b && Math.abs((p[0] - a[0]) * (b[1] - p[1]) - (p[1] - a[1]) * (b[0] - p[0])) < .01) continue; out.push(p); }
  if (dlOk(ax1, al1, k)) out.push([ax1, al1]); return out; }
function dlGo(ax, al) { const D = DLS.deck; if (!D) return false; const p = dlPath(D.ax, D.al, ax, al); D.path = p && p.length ? p : null; D.stuck = 0; return !!D.path; }
// a tap on her deck: walk there (the deck you see is lifted: the tap is tried at each deck's height); a tap on her wheel: walk back to it
function dlTap(x, y, e) { const D = DLS.deck, B = DLS.ship, G = DLS.J.geo; if (!D || D.t < DR().turnT || !B) return;
  if (DLS.W3()) { if (!e) return; const f = DECK3.finger(e), W = dlWheelAl(); let b = DECK3.touch(B, f[0], f[1]); if (b && Math.hypot(b[0], b[1] - W) < 9) b = [0, W]; if (!b) return; const p = DECK3.path(D.ax, D.al, b[0], b[1], B); D.path = p && p.length ? p : null; D.stuck = 0; return; }
  const k = dlHere();
  for (const z of [G.deck, G.fdeck, G.qdeck]) { const L = dlLocal(B, x, y + z); if (dlOk(L[0], L[1], k) && Math.abs(dlZ(L[0], L[1]) - z) < 4) { dlGo(L[0], L[1]); return; } }
  const w = dlOn(B, 0, DLS.J.walk.seat, G.qdeck); if (Math.hypot(x - w[0], y - (w[1] - w[2])) < 16) dlGo(0, DLS.J.walk.seat); }

/* ================= HER GUNS (round 2): the two on her deck fire, The Reckoning's way (naval.js nvShot: the same ball, smoke, flash, sparks, boom, kick) =================
   From each gun's own muzzle at her heading (deadletter.json guns: found on her picture, a muzzle a side), straight out over her side.
   THE CONTROL: the same round Fire button and ring as The Reckoning's: press, slide to swing the guns (up to AIM_ARC either way), let go to fire; a tap fires
   where they aim. With a ship to fire at (naval.js NV.foes, any fight that has one), they aim at the nearest and the side facing it fires; with none,
   both fire. Her balls fly and hit through naval.js's own (NV.balls, nvBallsTick: a hit on a foe counts as The Reckoning's would). */
const dlAimArc = () => typeof AIM_ARC !== 'undefined' ? AIM_ARC : .65, dlAimDrag = () => typeof AIM_DRAG !== 'undefined' ? AIM_DRAG : 110;
const dlFoe = () => { if (typeof nvNearest !== 'function' || typeof NV === 'undefined') return null; const F = nvNearest(); return F && F.H.fog <= 0 && F.d <= NF.range * 1.35 ? F : null; };
const dlSide = (B, x, y) => ((x - B.x) * Math.sin(B.a) - (y - B.y) * Math.cos(B.a)) >= 0 ? 1 : -1;
const dlGun3 = sd => { const q = SEA3F.api(), S = q && q.sheet('dead'), g = S && S.k === 'dead' && S.guns.find(g => g[3] === sd); return g ? [g[0], g[2], g[1] - S.low] : [20.5 * sd, 3.5, 15]; };   // (across her, along her, over the sea)
function dlBall(sd, th) { const B = DLS.ship, W3 = DLS.W3(), G = W3 ? dlGun3(sd) : DLS.F.guns[dlHere()][sd < 0 ? 0 : 1], p = W3 ? DECK3.on(B, G[0], G[1], G[2]) : dlOn({x: B.x, y: B.y, a: seaDrawA(B)}, G[0], G[1], G[2]), c = Math.cos(B.a), s = Math.sin(B.a);
  let gx = sd * s, gy = -sd * c; if (th) { const cs = Math.cos(th), sn = Math.sin(th), g0 = gx; gx = g0 * cs - gy * sn; gy = g0 * sn + gy * cs; }
  let ux = gx, uy = gy * DL_SQ; const L = Math.hypot(ux, uy) || 1; ux /= L; uy /= L; return {p, ux, uy, vx: ux * NF.ballV + c * B.v, vy: uy * NF.ballV + s * B.v}; }
function dlAuto(sd) { const F = dlFoe(), B = DLS.ship; if (!F) return 0; const H = F.H, T = NF.ballT, fx = H.x + Math.cos(H.a) * H.v * T, fy = H.y + Math.sin(H.a) * H.v * T;
  const gx = sd * Math.sin(B.a), gy = -sd * Math.cos(B.a), tx = fx - B.x, ty = (fy - B.y) / DL_SQ; return clamp(Math.atan2(gx * ty - gy * tx, gx * tx + gy * ty), -dlAimArc(), dlAimArc()); }
function dlShot(sd, th) { if (!dlReady() || !dlAboard() || typeof NV === 'undefined') return; const q = dlBall(sd, th), sp = (Math.random() - .5) * .06, cs = Math.cos(sp), sn = Math.sin(sp), p = q.p;
  NV.balls.push({x: p[0], y: p[1], z0: p[2], vx: q.vx * cs - q.vy * sn, vy: q.vx * sn + q.vy * cs, t: 0, T: NF.ballT, mine: true});
  NV.kick = Math.max(NV.kick || 0, .55); sfx('nv_boom'); if (DLS.W3()) DECK3.sea.jolt(DLS.ship, sd, -.02); nvSmoke(p[0] + q.ux * 4, p[1] + q.uy * 4, p[2], q.ux, q.uy, 7); nvPart('flash', p[0] + q.ux * 4, p[1] + q.uy * 4, p[2], 0, 0, .1);
  for (let i = 0; i < 3; i++) nvPart('spark', p[0] + q.ux * 5, p[1] + q.uy * 5, p[2], q.ux * nvRnd(60, 120) + nvRnd(-15, 15), q.uy * nvRnd(60, 120) + nvRnd(-8, 8), .18, nvRnd(0, 30)); }
function dlBroadside(sd, th) { if (DLS.rl > 0 || !dlAboard() || DLS.deck || typeof NV === 'undefined' || NV.sinkMe) return; const sides = sd ? [sd] : [-1, 1];
  sides.forEach((s, n) => setTimeout(() => dlShot(s, sd ? th : 0), n * 140)); DLS.rl = NF.reload; setTimeout(() => { if (DLS.rl <= .05) sfx('nv_load'); }, NF.reload * 1000 + 30); }

/* ---------- the round buttons: Wheel (step off her wheel onto her deck, and back), Fire (with the gold ring that fills as her guns reload) ---------- */
const DLB = (() => { if (typeof rndBtn !== 'function') return {};
  const w = rndBtn('dlWheel', 'helm', 'Wheel'); w.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); if (DLS.deck) { if (DLS.deck.t > DR().turnT) dlTake(); } else dlLeave(); });
  const f = rndBtn('dlFire', 'cannon', 'Fire');
  f.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); if (!dlAboard() || DLS.deck || DLS.hold) return; const F = dlFoe(), sd = F ? dlSide(DLS.ship, F.H.x, F.H.y) : 0;
    DLS.hold = {id: e.pointerId, x0: e.clientX, y0: e.clientY, sd, th0: sd ? dlAuto(sd) : 0, th: sd ? dlAuto(sd) : 0}; f.classList.add('aim'); try { f.setPointerCapture(e.pointerId); } catch (_) {} sfx('click'); });
  window.addEventListener('pointermove', e => { const G = DLS.hold; if (!G || G.id !== e.pointerId || !dlReady() || !G.sd) return; const q = dlBall(G.sd, 0), L = Math.hypot(q.ux, q.uy) || 1, w = DLS.W3() ? DECK3.sea.way(q.p[0] + q.vx * NF.ballT, q.p[1] + q.vy * NF.ballT, -q.uy, q.ux) : [-q.uy / L, q.ux / L], proj = (e.clientX - G.x0) * w[0] + (e.clientY - G.y0) * w[1];
    G.th = clamp(G.th0 + proj / dlAimDrag() * dlAimArc(), -dlAimArc(), dlAimArc()); }, true);
  const up = (e, cancel) => { const G = DLS.hold; if (!G || G.id !== e.pointerId) return; f.classList.remove('aim'); DLS.hold = null; if (!cancel) { if (DLS.rl > 0) sfx('nope'); else dlBroadside(G.sd, G.th); } };
  window.addEventListener('pointerup', e => up(e, false), true); window.addEventListener('pointercancel', e => up(e, true), true);
  const st = document.createElement('style'); st.textContent = '#phone.land #dlWheel{bottom:calc(var(--abB,calc(var(--lb) + 14px)) + 92px)!important}'
    + '#dlFire::after{content:"";position:absolute;inset:3px;border-radius:50%;background:conic-gradient(#ffd25e calc(var(--rl,1) * 360deg),rgba(26,20,48,.55) 0);-webkit-mask:radial-gradient(circle,transparent 60%,#000 62%);mask:radial-gradient(circle,transparent 60%,#000 62%);opacity:0;transition:opacity .15s;pointer-events:none}'
    + '#dlFire.rl::after{opacity:1}#dlFire.go::after{opacity:1;background:#fff2a8;transition:opacity .35s}#dlFire.aim{transform:scale(1.12)}#dlFire.rl img{filter:brightness(.6)}';
  document.head.appendChild(st); return {w, f}; })();
function dlButtons(m) { const w = DLB.w, f = DLB.f; if (!w || !f) return; const modal = !!DL_MODAL[0], ok = !modal && !OC.cut && !(typeof NV !== 'undefined' && NV.sinkMe) && !seaBusy() && !m.ko && !WL.fading, D = DLS.deck;
  let wheel = false; if (ok && !D) wheel = dlCanLeave() != null; else if (ok && D && D.t > DR().turnT) wheel = Math.hypot(D.ax * DL_SQ, D.al - dlWheelAl()) < (DLS.W3() ? 6 : 9);
  rndShow(w, wheel); if (wheel) { const j = $('#joy'); if (j && j.style.bottom) { const v = (parseFloat(j.style.bottom) + 23 + 92) + 'px'; if (w.style.bottom !== v) w.style.bottom = v; } }   // (one button above Fire)
  const fire = ok && dlAboard() && !D; rndShow(f, fire);
  if (fire) { const rl = DLS.rl > 0, v = rl ? (1 - DLS.rl / NF.reload).toFixed(2) : '1'; if (f.dataset.rlb !== String(rl)) { f.dataset.rlb = String(rl); if (!rl) { f.classList.add('go'); setTimeout(() => f.classList.remove('go'), 140); } }
    if (f.classList.contains('rl') !== rl) f.classList.toggle('rl', rl); if (f.dataset.rl !== v) { f.dataset.rl = v; f.style.setProperty('--rl', v); } } }
setInterval(() => { const L = typeof WL !== 'undefined' && WL.me && WL.me.loc; if (typeof scene !== 'undefined' && (scene !== scenes.town || L !== SEA || !dlAboard())) for (const b of [DLB.w, DLB.f]) if (b && b.classList.contains('on')) b.classList.remove('on'); }, 400);   // (off her, off the sea: gone)

/* ================= THE YOU GOT CARD (round 2): THE DEAD LETTER, once, the first time this account has her (mine.js itemGot, the card every quest thing uses;
   the picture: her at one heading, hull, wheel, deck and rig, cut to what she holds and halved in whole pixels to fit, loot.js's way). Flag: localStorage m2_dl_card ================= */
function dlPic(ai) { if (DLS.W3()) return DECK3.shot('dead'); return dlArt().then(F => { if (!F) return null; const k = dlK(ai), c = mk(F.W, F.H), x = c.getContext('2d'); x.drawImage(F.hull[k], 0, 0); const w = F.wheel[k]; if (w) x.drawImage(w.c, w.x, w.y);
  for (const q of F.deck[k]) x.drawImage(q.c, q.x, q.y); for (const q of F.rig[k]) x.drawImage(q.c, q.x, q.y);
  const d = x.getImageData(0, 0, F.W, F.H).data; let x0 = F.W, y0 = F.H, x1 = -1, y1 = -1; for (let y = 0; y < F.H; y++) for (let i = 0; i < F.W; i++) if (d[(y * F.W + i) * 4 + 3]) { if (i < x0) x0 = i; if (i > x1) x1 = i; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  if (x1 < 0) return null; let s = 1; const cw = x1 - x0 + 1, ch = y1 - y0 + 1; while (cw / s > 92 || ch / s > 60) s++;
  const o = mk(Math.ceil(cw / s), Math.ceil(ch / s)), ox = o.getContext('2d'); ox.imageSmoothingEnabled = false; ox.drawImage(c, x0, y0, cw, ch, 0, 0, o.width, o.height); return o; }); }
function dlCardShow(after) { return dlPic(9).then(c => { if (c && typeof itemGot === 'function') itemGot('THE DEAD LETTER', c, '170,230,255', after); }).catch(() => {}); }
setInterval(() => { try { if (dlLab() || !DLS.acc || !DLS.J || dlLsGet('m2_dl_card') === '1') return; const m = typeof WL !== 'undefined' && WL.me;
  if (!m || WL.fading || scene !== scenes.town || DL_MODAL[0] || (typeof OC !== 'undefined' && OC.cut)) return; dlLsSet('m2_dl_card', '1'); dlCardShow(); } catch (e) {} }, 1500);

/* ================= THE LAB: deadLab('on' | 'off' | 'sail' | 'card') and the Sea menu ================= */
window.deadLab = k => { if (!dlLab()) { toast('Only in the lab on this computer'); return; } if (!DLS.J) { toast('The Dead Letter is still loading'); return; }
  if (k === 'off') { dlLsSet('m2_yn_ship', null); DLS.lastOwn = null; dlPlace(true); return 'off'; }
  if (k === 'card') { document.querySelectorAll('.modal.on').forEach(q => q.classList.remove('on')); dlCardShow(); return 'card'; }
  dlLsSet('m2_yn_ship', '1'); DLS.lastOwn = true;
  if (k !== 'sail') { dlPlace(true); dlNeed(); return 'on'; }
  document.querySelectorAll('.modal.on').forEach(q => q.classList.remove('on'));
  const sea = fn => { const f = () => { seaLab(); const t0 = performance.now(), iv = setInterval(() => { const m = WL.me; if (m && m.loc === SEA && scene === scenes.town && !WL.fading && OC.layers) { clearInterval(iv); if (OC.cut) cutEnd(true); setTimeout(() => fn(WL.me), 80); } else if (performance.now() - t0 > 9000) clearInterval(iv); }, 60); };
    if (scene === scenes.town && WL.me) f(); else go('town', () => setTimeout(f, 450)); };
  sea(m => { dlPlace(true); const B = DLS.ship; (SEA3D ? Promise.resolve() : dlArt()).then(() => { seaMoorBoat(0, OC.mine); B.lock = false; OC.boat = B; OC.sail = true; OC.hop = OC.dock = null; OC.tgt = null; OC.auto = null;
    m.x = B.x; m.y = B.y; m.path = []; m.todo = null; m.walk = false; OC.camOk = false; netMove(); }); });
  return 'sail'; };
if (typeof LAB !== 'undefined' && LAB) { const add = () => { const g = document.querySelector('#seaLabModal .slg'); if (!g) return false;
    for (const [n, k] of [['Dead Letter: yours', 'on'], ['Dead Letter: sail her', 'sail'], ['Dead Letter: card', 'card'], ['Dead Letter: off', 'off']]) { const b = document.createElement('button'); b.className = 'btn dark'; b.textContent = n; b.onclick = () => { try { deadLab(k); } catch (e) { console.error(e); toast(e.message); } }; g.appendChild(b); } return true; };
  if (!add()) { const iv = setInterval(() => { if (add()) clearInterval(iv); }, 500); } }
