/* ================= THE BLACK TIDE (2 Dec 2026, World Update 3, batch 6) =================
   Captain Blight's flagship, a sprite stack (tools/make_shipw.py: his pick, concept A "sleek and menacing", modelled in voxels like The Reckoning).
     pq 12-13  she lies at Blight's rotten dock on Rot Island (rot.js rotSpot('dock') -> [x, y, angle]), LOCKED: his ship, nobody boards her.
     pq 14+    Blight is gone (blight.js): the same ship unlocks where she lies and she is YOURS: walk up to her and board her like The Reckoning
               (she is a boat of yours in OC.fleet: VES.tide, the same handling and top speed as The Reckoning).
     PETE'S YARD (Castaway Key, pq 14+): a round button by Pete opens two cards, The Reckoning and The Black Tide. The one you tap is brought round to the Key's
               big berth; The Black Tide otherwise lies at Rot Island's dock, The Reckoning otherwise in Pete's yard (out of the sea). functions/shipw.js swPick.
     FRIENDS   see her: she is in VES_IDS ('tide', pushed once, last in the boot chain, so every phone gives her the same number), and sea.js already sends the
               boat you sail (pw.sl) to everyone; their phone fetches her art when they first see her. Riding along as crew is NOT built (see PLAN.md).
   HER PICTURES (phone-safe; real numbers: window.shipwMem()):
     assets/shipw/ship.png is PACKED (each slice cropped to its own box): ~9.4 MB decoded, not ~170 MB like a plain strip of her size.
     She is baked here (not index.html's stackFrame: its picture cache never forgets) at 32 headings, each row cut to what it holds:
       row 0 hull, 1 bulwarks, 3 wheel: their empty tops cut off (the same amount for all three, so they still line up), the wheel's empty bottom too;
       rows 2, 4, 5 her rig in three (mizzen, main, fore), each cropped to its own box: given to sea.js as V.parts, so whoever is on her deck sorts between her masts.
     Moored: one heading (her hull and rig) when you come near. Sailed (by you or anyone you can see): all 32, nearest her heading first, in spare time.
     Once every heading she can need is baked, the packed strip itself is let go; it is fetched again (cached) only if a picture is missing.
   HOW IT HOOKS IN: one line in the boot chain after loot.js (shipwLoad). It wraps stackFrame (only for 'sw_ship'), seaBoatObjs (to notice other players'
   Black Tides), window.seaEnterHook, window.seaExtra (her tick), walletApply (wallet.shipw.pick). Nothing else is edited.
   THE SERVER: functions/shipw.js swPick. In the lab on this computer swLocal stands in (localStorage m2lab_shipw).
   WINDOW API: shipwCard() -> Promise {name: 'The Black Tide', canvas} (loot.js's YOU GOT card) | shipwBlight() -> {x, y, a, B} her boat (blight.js) |
               shipwMem() -> memory in use | shipwLab(k) (the Sea menu: "Black Tide: moored at Rot" / "yours" / "picker"). */

const BTD = {J: null, im: null, art: null, ok: false, fr: {}, pp: {}, parts: {}, ship: null, moor: -1, foot: null, pick: null, q: [], qOn: false, want: 0, bytes: 0, lastS: -1,
  remoteT: 0, prox: null, stub: null, T: 0, cost: {n: 0, ms: 0, max: 0}, flash: false};
const BT_NAME = 'The Black Tide', BT_ANG = 32, BT_NEAR = 900, BT_FAR = 1500;
/* IN THE 3D SEA (23 Dec 2026) she is a ship of blocks (island/ships.json 'tide'): nothing is baked, the packed strip is never fetched, and the cards are pictures of the block ships (w3ship.js DECK3.shot) */
const sw3 = () => !!window.DECK3 && sea3(), SW_SQ = typeof SEA3D !== 'undefined' && SEA3D ? 1 : .55;
const swLab = () => typeof LABLOCAL !== 'undefined' && LABLOCAL;
const swS = () => (typeof PQ !== 'undefined' ? PQ.s | 0 : 0);
const swV = f => f + '?v=' + (typeof av === 'function' ? av(f) : BUILD);
const BTL = (() => { try { return JSON.parse(localStorage.getItem('m2lab_shipw') || 'null') || {}; } catch (e) { return {}; } })();
const swSave = () => { try { localStorage.setItem('m2lab_shipw', JSON.stringify(BTL)); } catch (e) {} };

/* ---------- the server (functions/shipw.js), or this computer standing in for it in the lab ---------- */
function swLocal(op, d) { const bad = m => { throw new Error(m); };
  if (op === 'swPick') { if (swS() < 14) bad('Not yet.'); const k = d && d.k; if (k !== 'tide' && k !== 'reck' && !(k === 'dead' && swDead())) bad('No such ship.'); BTL.pick = k; swSave(); return {pick: k}; }
  bad('Unknown action.'); }
const swOp = (op, d) => swLab() ? Promise.resolve().then(() => swLocal(op, d || {})) : srv(op, d);
{ const wa = walletApply; walletApply = function (w) { wa(w); if (swLab()) return; const p = w && w.shipw && w.shipw.pick; BTD.pick = p === 'tide' || p === 'reck' || p === 'dead' ? p : null; }; }
const swDead = () => typeof dlOwn === 'function' && !!dlOwn();   /* (10 Dec) The Dead Letter (deadletter.js) is a third ship Pete can keep at the Key, for those who own her */
const swPick = () => { const p = swLab() ? (BTL.pick || null) : BTD.pick; return p === 'dead' && !swDead() ? null : p; };

/* ---------- start: one small json; she goes into VES now (so every phone gives her the same number), her pictures wait until she is near ---------- */
function shipwLoad() { if (typeof OC === 'undefined' || !OC.J || typeof VES === 'undefined' || !VES.blight) return Promise.resolve();
  return fetch(swV('assets/shipw/shipw.json')).then(r => r.json()).then(J => { BTD.J = J;
    STACK.sw_ship = {s: J.s, n: J.n, squash: J.squash, hover: 0, ground: 1, px: 1, rows: J.rows};
    const h = Math.round(J.s * J.squash), H = h + J.n + 4; BTD.T = Math.max(0, H - 2 - Math.round(h / 2) - J.low.z - Math.ceil(J.low.r * J.squash) - 3);   // (rows 0, 1, 3: never anything above this row)
    const B0 = VES.blight;   // HANDLING: The Reckoning's own (his call, 2 Dec: same top speed for now); her top speed follows hers, upgrades and all, never a fight's slow-down
    VES.tide = {st: 'sw_ship', acc: B0.acc, coast: B0.coast, turn: B0.turn, bow: J.bow, stern: J.stern, hw: J.hw, seat: J.wheel, lift: J.qdeck, big: 1, rig: J.rig, helm: J.helm, ang: BT_ANG,
      view: (typeof NV !== 'undefined' && NV.base && NV.base.view) || B0.view || 340, snd: 'pq_creak', over: swOver, need: () => { if (!sw3()) swArt().catch(() => {}); }, parts: swParts, whl: J.whl, wl: J.wl};
    Object.defineProperty(VES.tide, 'vmax', {get: () => (typeof NV !== 'undefined' && NV.base ? NV.base.vmax : VES.blight.vmax), enumerable: true});
    if (!VES_IDS.includes('tide')) VES_IDS.push('tide');
    BTD.ship = {x: 0, y: 0, a: Math.PI / 2, v: 0, av: 0, k: 'tide', at: -1, lock: true};
    swWrap(); swPlace();
  }).catch(e => console.warn('shipw', e)); }
window.shipwLoad = shipwLoad;
function swArt() { if (BTD.art) return BTD.art; if (!BTD.J) return Promise.reject(new Error('not loaded'));
  return BTD.art = new Promise((ok, no) => { const i = new Image(); i.onload = () => { BTD.im = i; if (!IMG['stack/sw_ship']) IMG['stack/sw_ship'] = BTD.stub || (BTD.stub = mk(1, 1)); BTD.ok = true; ok(); };   // (sea.js only asks that IMG has her: the strip itself is kept here, so it can be let go)
    i.onerror = () => { BTD.art = null; no(new Error('missing assets/shipw/ship.png')); }; i.src = swV('assets/shipw/ship.png'); }); }
function swDrop() { if (!BTD.im || BTD.q.length) return; BTD.im = null; BTD.art = null; }   // the packed strip let go (the baked headings stay)

/* ---------- BAKING: the game's own way (index.html stackFrame / pirate.js stkWrap: each slice turned, squashed, lifted a pixel; then one navy line round it all) ---------- */
const swW = () => BTD.J.s + 4, swH = () => Math.round(BTD.J.s * BTD.J.squash) + BTD.J.n + 4;
function swBake(row, ai) { const J = BTD.J, im = BTD.im; if (!im) return null; const S = J.s, h = Math.round(S * J.squash), W = swW(), H = swH(), a = ai / 48 * Math.PI * 2, R = J.pack.r[row];
  const c = mk(W, H), x = c.getContext('2d', {willReadFrequently: true}); x.imageSmoothingEnabled = false;
  for (let z = 0; z < J.n; z++) { const b = R[z]; if (!b) continue; x.setTransform(1, 0, 0, J.squash, W / 2, H - 2 - h / 2 - z); x.rotate(a); x.drawImage(im, b[0], b[1], b[2], b[3], -S / 2 + b[4], -S / 2 + b[5], b[2], b[3]); }
  x.setTransform(1, 0, 0, 1, 0, 0);
  const d = x.getImageData(0, 0, W, H), p = d.data, A = (X, Y) => X >= 0 && Y >= 0 && X < W && Y < H && p[(Y * W + X) * 4 + 3] >= 60, edge = [];
  for (let Y = 0; Y < H; Y++) for (let X = 0; X < W; X++) if (!A(X, Y) && (A(X + 1, Y) || A(X - 1, Y) || A(X, Y + 1) || A(X, Y - 1))) edge.push((Y * W + X) * 4);
  for (const i of edge) { p[i] = 1; p[i + 1] = 3; p[i + 2] = 46; p[i + 3] = 255; }
  let y0 = H, y1 = -1, x0 = W, x1 = -1; for (let Y = 0; Y < H; Y++) for (let X = 0; X < W; X++) if (p[(Y * W + X) * 4 + 3]) { if (Y < y0) y0 = Y; if (Y > y1) y1 = Y; if (X < x0) x0 = X; if (X > x1) x1 = X; }
  return {d, W, H, box: y1 < 0 ? null : [x0, y0, x1, y1]}; }
function swCanvas(d, sx, sy, w, h) { const c = mk(Math.max(1, w), Math.max(1, h)); c.getContext('2d').putImageData(d, -sx, -sy, sx, sy, w, h); BTD.bytes += c.width * c.height * 4; return c; }
// rows 0, 1, 3: the full width (sea.js puts them by their middle), their empty top cut off by BTD.T (all three alike, so they line up), the wheel's and bulwarks' empty bottom too
function swLow(row, ai) { const b = swBake(row, ai); if (!b) return null; const T = BTD.T, bot = row === 0 || !b.box ? b.H : Math.max(T + 1, b.box[3] + 1); return swCanvas(b.d, 0, T, b.W, bot - T); }
// her rig in three, each cropped to its own box: {c, x, y, al, g, gw, gh} the way pirate.js pqRigParts gives The Reckoning's (sea.js: V.parts)
function swPart(row, ai) { const b = swBake(row, ai); if (!b || !b.box) return b ? false : null; const [x0, y0, x1, y1] = b.box, w = x1 - x0 + 1, hh = y1 - y0 + 1, c = swCanvas(b.d, x0, y0, w, hh);
  const id = c.getContext('2d').getImageData(0, 0, w, hh).data, gw = (w + 3) >> 2, gh = (hh + 3) >> 2, n = new Uint8Array(gw * gh), g = new Uint8Array(gw * gh);
  for (let y = 0; y < hh; y++) for (let X = 0; X < w; X++) { const o = (y * w + X) * 4; if (id[o + 3] > 60 && !(id[o] === 1 && id[o + 1] === 3 && id[o + 2] === 46)) n[(y >> 2) * gw + (X >> 2)]++; }
  for (let i = 0; i < g.length; i++) g[i] = n[i] >= 10 ? 1 : 0;   // (where it is solid, 4 px cells: a sail, not a rope: sea.js fades it while it covers someone on her deck)
  const k = BTD.J.rigs.indexOf(row); return {c, x: x0, y: y0 - BTD.T, al: BTD.J.walk.masts[k], g, gw, gh}; }   // (y: from the top of her hull's picture, which has BTD.T rows cut off)
// one job: a row at a heading (rig rows go into BTD.pp until all three are in)
function swJob(row, ai) { const k = row + '|' + ai; if (BTD.J.rigs.includes(row)) { if (BTD.parts[ai]) return true; const P = BTD.pp[ai] || (BTD.pp[ai] = {});
    if (P[row] === undefined) { const p = swPart(row, ai); if (p === null) return false; P[row] = p; }
    if (BTD.J.rigs.every(r => P[r] !== undefined)) { BTD.parts[ai] = BTD.J.rigs.map(r => P[r]).filter(Boolean); delete BTD.pp[ai]; } return true; }
  if (BTD.fr[k]) return true; const c = swLow(row, ai); if (!c) return false; BTD.fr[k] = c; return true; }
// the nearest heading already baked (the strip is fetched again: a moment with her a step off her heading rather than not there at all)
function swNear(get, ai) { for (let d = 1.5; d <= 24; d += 1.5) for (const a of [(ai + d) % 48, (ai - d + 48) % 48]) { const v = get(a); if (v) return v; } return null; }
/* (8 Dec 2026, the freeze at sea) A HEADING NOT BAKED YET, asked for while she is drawn (she turned faster than the queue): baked there and then only if there
   is nothing near it to show, or once a frame (BTD.sync, swTick); otherwise the nearest baked heading is shown and hers goes to the front of the queue. Before,
   every row of every new heading was baked inside the frame (up to 6 at once: a stutter each time she came round, long on a phone). */
const swFront = (row, ai) => { if (BTD.J.rigs.includes(row)) { for (const r of BTD.J.rigs) BTD.q.unshift([r, ai]); } else BTD.q.unshift([row, ai]); if (!BTD.qOn && BTD.im) BTD.qOn = true; };
function swFrame(row, ai) { const J = BTD.J; if (!J) return null;
  if (row === J.rig) { const P = swParts(ai, true); return P ? (BTD.prox || (BTD.prox = mk(swW(), 1))) : null; }
  if (J.rigs.includes(row)) return null;
  const k = row + '|' + ai; if (BTD.fr[k]) return BTD.fr[k];
  const near = swNear(a => BTD.fr[row + '|' + a], ai);
  if (BTD.im && (!near || BTD.sync-- > 0) && swJob(row, ai)) return BTD.fr[k];
  if (BTD.im) swFront(row, ai); else swArt().catch(() => {}); return near; }
function swParts(ai, full) { if (!full || !BTD.J) return null; if (BTD.parts[ai]) return BTD.parts[ai];
  const near = swNear(a => BTD.parts[a], ai);
  if (BTD.im && (!near || BTD.sync-- > 0)) { for (const r of BTD.J.rigs) swJob(r, ai); if (BTD.parts[ai]) return BTD.parts[ai]; }
  if (BTD.im) swFront(BTD.J.rigs[0], ai); else swArt().catch(() => {}); return near; }
function swWrap() { if (swWrap.done) return; swWrap.done = true;
  { const sf = stackFrame; stackFrame = function (name, row, ai, tint) { if (name === 'sw_ship') return swFrame(row, ai); return sf.apply(this, arguments); }; }
  { const so = seaBoatObjs; seaBoatObjs = function (out, B, t, rider, ph) { if (B && B.k === 'tide' && B !== BTD.ship) BTD.remoteT = performance.now(); return so.apply(this, arguments); }; }   // (another player sailing one)
  { const eh = window.seaEnterHook; window.seaEnterHook = () => { if (eh) eh(); try { if (!(typeof PQ !== 'undefined' && PQ.back)) swPlace(); } catch (e) { console.error(e); } }; }   // (back out of Blight's workshop: she stays where she was)
  { const se = window.seaExtra; window.seaExtra = (out, m, dt, t, onScr) => { if (se) se(out, m, dt, t, onScr); try { swTick(m, dt, t); } catch (e) { console.error(e); } }; }
  if (typeof nvSpawn === 'function') { const ns = nvSpawn; nvSpawn = function () { if (swAboard()) { if (typeof NV !== 'undefined') NV.next = performance.now() + 30000; return; } return ns.apply(this, arguments); }; } }   // (no hunters while you sail her: below)
/* NO HUNTERS WHILE YOU SAIL HER (2 Dec: she has no guns yet; naval.js's fights are built round The Reckoning): none come (naval.js's clock held 30 s ahead, and a hunt the
   server has already said yes to is not spawned), and any that are out break off and sail away the way they do when you run (naval.js H.leave). */
const swAboard = () => typeof OC !== 'undefined' && OC.sail && BTD.ship && OC.boat === BTD.ship;
function swNoHunt() { if (typeof NV === 'undefined' || !swAboard()) return; NV.next = performance.now() + 30000;
  for (const H of NV.foes) if (!H.sink && !H.leave) { H.leave = .001; NV.fled = true; } }

// THE BAKE QUEUE: a row at a heading a go (a few ms), nearest her heading first. (8 Dec) Worked a little EVERY FRAME at sea (swPump, from swTick), no longer in
// the browser's "spare time": on an iPhone there was no such thing (the stand-in never ran out, so all ~190 were baked at once: the freeze), and on Android a
// busy game left none, so it went one slice every 400 ms. Now: at least one slice a frame, more while under SW_BUDGET ms; after a slow one, a frame off.
function swAngle(B) { return (((Math.round((B.a - Math.PI / 2) / TAU2 * BT_ANG) % BT_ANG) + BT_ANG) % BT_ANG); }
// what is still missing: her heading only (moored), or all 32 (sailed), nearest her heading first
function swMissing(B, all) { const at = swAngle(B), rows = all ? [0, ...BTD.J.rigs, BTD.J.helm, 1] : [0, ...BTD.J.rigs], n = all ? BT_ANG / 2 : 0, q = [];
  for (let d = 0; d <= n; d++) for (const k of new Set([(at + d) % BT_ANG, (at - d + BT_ANG) % BT_ANG])) for (const r of rows) { const ai = k * 48 / BT_ANG; if (!(BTD.J.rigs.includes(r) ? BTD.parts[ai] : BTD.fr[r + '|' + ai])) q.push([r, ai]); }
  return q; }
function swQueue(B, all) { const want = all ? 2 : 1, at = swAngle(B); if (BTD.want >= want && BTD.qAt === at && (BTD.q.length || BTD.qOn)) return; BTD.want = Math.max(BTD.want, want); BTD.qAt = at;
  const q = swMissing(B, all); BTD.q = q; if (q.length) BTD.qOn = true; }
const SW_BUDGET = 5;
function swPump() { if (!BTD.qOn) return; if (!BTD.im) { BTD.qOn = false; return; } if (BTD.skip > 0) { BTD.skip--; return; }
  const t0 = performance.now(); let n = 0;
  while (BTD.q.length && (!n || performance.now() - t0 < SW_BUDGET)) { const [r, ai] = BTD.q.shift(); swJob(r, ai); n++; }
  const C = BTD.cost, d = performance.now() - t0; C.n += n; C.ms += d; C.max = Math.max(C.max, d); if (d > 14) BTD.skip = 1;
  if (!BTD.q.length) { BTD.qOn = false; swDrop(); } }   // (done: the strip is let go; fetched again, from the browser's cache, only if a picture is missing)

/* ---------- WHERE SHE LIES ---------- */
// her berth at Blight's dock: a big landing of its own (sea.js OC.moors), where you step aboard from the dock (found once the island's walk mask is in)
function swDockMoor() { const D = window.rotSpot && rotSpot('dock'); if (!D) return -1; if (BTD.moor >= 0 && OC.moors[BTD.moor] && OC.moors[BTD.moor].id === 'tide') { const q = OC.moors[BTD.moor]; q.isle = OC.J.isles.rot || null; return BTD.moor; }
  BTD.moor = OC.moors.push({id: 'tide', isle: OC.J.isles.rot || null, big: true, fit: 1, x: D[0], y: D[1], a: D[2], foot: [D[0], D[1], 'front']}) - 1; BTD.foot = null; return BTD.moor; }
function swDockFoot() { const q = OC.moors[BTD.moor]; if (!q || BTD.foot || !OC.J.isles.rot) return; const V = VES.tide, c = Math.cos(q.a), s = Math.sin(q.a), Bl = window.rotSpot && rotSpot('blight');
  let best = null, bs = 1e9;
  for (let al = -V.stern + 24; al <= V.bow - 24; al += 6) for (const sd of [-1, 1]) for (let d = V.hw + 2; d < V.hw + 60; d += 2) { const ax = sd * d, x = q.x + ax * s + al * c, y = q.y + SW_SQ * (al * s - ax * c);
    if (!seaFoot(x, y)) continue;   /* (past the dock's edge posts: solid, not floor) */ const sc = d - V.hw + (Bl ? Math.hypot(x - Bl[0], y - Bl[1]) * .35 : 0); if (sc < bs) { bs = sc; best = [Math.round(x), Math.round(y)]; } break; }
  if (!best) return; BTD.foot = best; q.foot = [best[0], best[1], dirFrom(q.x - best[0], q.y - best[1])]; }
// each time you come out to sea (and when the quest moves on): where she is, whether she is yours
function swPlace() { const B = BTD.ship; if (!B || !OC.J) return; const s = swS(), F = OC.fleet, R = typeof PQ !== 'undefined' ? PQ.ship : null;
  if (s < 12 || !(window.rotSpot && rotSpot('dock'))) { if (F.includes(B)) F.splice(F.indexOf(B), 1); return; }
  if (OC.sail && OC.boat === B) return;   // (you are sailing her)
  const pick = s >= 14 ? swPick() : null, key = typeof KRA !== 'undefined' && KRA.big >= 0 ? KRA.big : -1;
  if (pick === 'dead' && key >= 0) { const i = swDockMoor(); if (i >= 0) seaMoorBoat(i, B); if (R && F.includes(R) && !(OC.sail && OC.boat === R)) { F.splice(F.indexOf(R), 1); if (OC.boat === R) OC.boat = OC.mine; } }   // The Dead Letter has the Key: The Black Tide at Rot Island, The Reckoning in the yard
  else if (pick === 'tide' && key >= 0) { seaMoorBoat(key, B); if (R && F.includes(R) && !(OC.sail && OC.boat === R)) { F.splice(F.indexOf(R), 1); if (OC.boat === R) OC.boat = OC.mine; } }   // she is at the Key; The Reckoning in Pete's yard
  else { const i = swDockMoor(); if (i >= 0) seaMoorBoat(i, B); if (pick === 'reck' && R && !F.includes(R) && typeof krMoorShip === 'function') { F.push(R); krMoorShip(); } }
  B.lock = s < 14; if (!F.includes(B)) F.push(B); }

/* ---------- her tick (sea.js seaExtra: every frame at sea) ---------- */
function swTick(m, dt, t) { if (!BTD.J || !BTD.ship) return; const B = BTD.ship, s = swS(); BTD.sync = 1;   // (one heading may be baked in this frame's drawing: swFrame)
  if (s !== BTD.lastS) { const was = BTD.lastS; BTD.lastS = s; if (was >= 0 || s >= 12) swPlace(); }
  if (BTD.moor >= 0 && !BTD.foot) swDockFoot();
  const inF = OC.fleet.includes(B), sailing = OC.sail && OC.boat === B, remote = performance.now() - BTD.remoteT < 3000, dist = Math.hypot(m.x - B.x, m.y - B.y);
  if (sw3()) { swNoHunt(); swBtn(m); return; }
  if (sailing || remote || (inF && dist < BT_NEAR)) { const all = sailing || remote; if (BTD.im) swQueue(B, all); else if (swMissing(B, all).length) swArt().then(() => swQueue(B, all)).catch(() => {}); }
  else if (BTD.im && !BTD.qOn && dist > BT_FAR) swDrop();
  if (!sailing && !remote && BTD.want === 2 && dist > BT_FAR) BTD.want = 1;
  swPump(); swNoHunt(); swBtn(m); }

/* ---------- THE GLOW: her two green lanterns flicker, the rot at her waterline pulses (a few pixels drawn over her hull, never baked) ---------- */
function swOver(B, bob, t) { const J = BTD.J; if (!J) return; const A = seaDrawA(B), c = Math.cos(A), s = Math.sin(A), X0 = XP(B.x), Y0 = YP(B.y) - bob;
  const pt = (ax, al, z) => [X0 + Math.round(ax * s + al * c), Y0 + Math.round(.55 * (al * s - ax * c)) - z];
  const rp = .5 + .5 * Math.sin(t * .0021);
  lx.fillStyle = '#e08aff';
  for (let i = 0; i < J.glow.rot.length; i++) { const g = J.glow.rot[i]; if (-Math.sign(g[0]) * c < -.3) continue;   // (the far side of her hull hides its own)
    const k = .5 + .5 * Math.sin(t * .0021 + i * 1.7); if (k < .35) continue; const [x, y] = pt(g[0], g[1], g[2]); lx.globalAlpha = .18 + .3 * k * rp; lx.fillRect(x - 1, y, 3, 1); lx.fillRect(x, y - 1, 1, 3); }
  for (let i = 0; i < J.glow.lantern.length; i++) { const g = J.glow.lantern[i], f = .75 + .25 * Math.sin(t * .013 + i * 2.3) * Math.sin(t * .0071 + i), [x, y] = pt(g[0], g[1], g[2]);
    lx.fillStyle = '#7dffb0'; lx.globalAlpha = .16 * f; lx.fillRect(x - 3, y - 1, 7, 3); lx.fillRect(x - 1, y - 3, 3, 7); lx.globalAlpha = .3 * f; lx.fillRect(x - 2, y - 1, 5, 3); lx.fillRect(x - 1, y - 2, 3, 5);
    lx.globalAlpha = .9; lx.fillStyle = '#d8ffe8'; lx.fillRect(x, y, 1, 1); }
  lx.globalAlpha = 1; }

/* ---------- PETE'S YARD: the round button by Pete, and the two cards ---------- */
const swBtnEl = (() => { const b = rndBtn('swPickBtn', 'anchor', 'Ships'); b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); swPickOpen(); }); return b; })();
setInterval(() => { const m = typeof WL !== 'undefined' && WL.me; if (swBtnEl.classList.contains('on') && !(m && typeof SEA !== 'undefined' && m.loc === SEA && scene === scenes.town)) swBtnEl.classList.remove('on'); }, 400);   // (off the sea: gone)
function swBtn(m) { let on = false; if (swS() >= 14 && !OC.sail && !seaBusy() && typeof krPeteAt === 'function' && typeof krKey === 'function' && krKey()) { const p = krPeteAt(); on = Math.hypot(m.x - p[0], m.y - p[1]) < 70; }
  if (on !== swBtnEl.classList.contains('on')) rndShow(swBtnEl, on); }   // (23 Dec 2026: rndShow gives her the round disc too: she was an anchor with nothing behind it)
(() => { const ref = $('#beerModal'), d = document.createElement('div'); d.className = 'modal panel'; d.id = 'swPick';
  d.innerHTML = `<div class="swh"><button class="btn dark" id="swPickX">${typeof ic === 'function' ? ic('cross', 2, 'solo') : 'X'}</button></div><div id="swCards"></div>`;
  ref.parentNode.insertBefore(d, ref); d.querySelector('#swPickX').onclick = () => { d.classList.remove('on'); sfx('close'); };
  const st = document.createElement('style'); st.textContent = '#swPick{z-index:12}#swPick .swh{display:flex;justify-content:flex-end;margin-bottom:6px}#swCards{display:flex;gap:4px}'
    + '#swCards button{flex:1;min-width:0;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:6px;padding:8px 0 10px;border:3px solid #1a1430;background:#2c2747;color:#fff;font:inherit;font-size:13px;letter-spacing:1px;cursor:pointer}'
    + '#swCards button.on{background:#4a3f78;box-shadow:inset 0 0 0 2px #ffd25e}#swCards canvas{width:100%;height:auto;image-rendering:pixelated}';
  document.head.appendChild(st); })();
// a ship's picture for a card: her hull, her rig and her wheel at one heading, cut to what it holds
function swShot(rows, ai) { const W = swW(), H = swH(), c = mk(W, H), x = c.getContext('2d'); for (const f of rows) if (f) x.drawImage(f.c, f.x, f.y); return swCrop(c); }
function swCrop(c) { const W = c.width, H = c.height, d = c.getContext('2d').getImageData(0, 0, W, H).data; let x0 = W, y0 = H, x1 = -1, y1 = -1; for (let y = 0; y < H; y++) for (let X = 0; X < W; X++) if (d[(y * W + X) * 4 + 3]) { if (X < x0) x0 = X; if (X > x1) x1 = X; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  if (x1 < 0) return c; const o = mk(x1 - x0 + 1, y1 - y0 + 1); o.getContext('2d').drawImage(c, -x0, -y0); return o; }
function swTideShot(ai) { if (sw3()) return DECK3.shot('tide'); return swArt().then(() => { BTD.sync = 9; const P = swParts(ai, true) || [], h = swFrame(0, ai), w = swFrame(BTD.J.helm, ai); BTD.sync = 0;   // (a picture of her at exactly this heading: baked now, never a near one)
  return swShot([h && {c: h, x: 0, y: BTD.T}, w && {c: w, x: 0, y: BTD.T}, ...P.map(p => ({c: p.c, x: p.x, y: p.y + BTD.T}))], ai); }); }
function swReckShot(ai) { if (typeof PQ === 'undefined' || !PQ.ship) return Promise.resolve(null); if (sw3()) return DECK3.shot(PQ.ship); const go = () => { const h = stackFrame('pq_ship', 0, ai), r = stackFrame('pq_ship', 2, ai), w = stackFrame('pq_ship', 3, ai);
    if (!h) return null; const c = mk(h.width, h.height), x = c.getContext('2d'); x.drawImage(h, 0, 0); if (w) x.drawImage(w, 0, 0); if (r) x.drawImage(r, 0, 0); return swCrop(c); };
  if (IMG['stack/pq_ship']) return Promise.resolve(go()); if (window.pqArt) pqArt(); return (PQ.art || Promise.resolve()).then(go, () => null); }
// (23 Dec 2026) a card's picture in whole dots of this screen, the biggest that fits: stretched to the card some of her pixels were wider than others
// (all of them the same size of dot; ?flat=1: her flat picture has big dots of its own, so each card there its own size)
const swFit = () => requestAnimationFrame(() => { const r = window.devicePixelRatio || 1, L = [...$('#swCards').querySelectorAll('canvas')], one = c => Math.floor(c.parentNode.clientWidth * r / c.width), k = Math.min(...L.map(one)); if (L.length && L[0].parentNode.clientWidth) for (const c of L) c.style.width = c.width * Math.max(1, typeof SEA3D !== 'undefined' && SEA3D ? k : one(c)) / r + 'px'; });
const swWide = on => { $('#swCards').classList.toggle('ent', on); $('#swPick').classList.toggle('ent', on); };   // (more than two cards: two and two, sideways all beside each other)
addEventListener('resize', swFit);
function swPickOpen() { document.querySelectorAll('.modal.on').forEach(q => q.classList.remove('on')); const box = $('#swCards'); box.innerHTML = ''; const cur = swPick() || 'reck', got = [];
  for (const [k, name] of [['reck', 'The Reckoning'], ['tide', BT_NAME], ...(swDead() ? [['dead', 'The Dead Letter']] : [])]) { const b = document.createElement('button'); b.className = k === cur ? 'on' : ''; b.dataset.k = k; b.innerHTML = `<span>${name}</span>`; box.appendChild(b);
    got.push((k === 'dead' ? dlPic(9).then(c => c && swCrop(c)) : k === 'tide' ? swTideShot(9) : swReckShot(9)).then(c => { if (c) { b.insertBefore(c, b.firstChild); swFit(); } }).catch(() => {}));
    b.onclick = () => swChoose(k); }
  $('#swPick').classList.add('on'); sfx('pq_note'); ldWait(Promise.all(got), {live: () => $('#swPick').classList.contains('on')}).catch(() => {}); }
function swChoose(k) { const d = $('#swPick'); if (k === (swPick() || 'reck')) { d.classList.remove('on'); return; }
  swOp('swPick', {k}).then(r => { if (!swLab()) BTD.pick = r.pick; d.classList.remove('on'); const xf = $('#xfade'); xf.classList.add('on'); sfx('pq_creak');
    setTimeout(() => { swPlace(); if (typeof dlPlace === 'function') dlPlace(true); setTimeout(() => xf.classList.remove('on'), 120); }, 320); }, e => toast(e.message)); }

/* ---------- for the other modules ---------- */
// loot.js: the YOU GOT card's picture
window.shipwCard = () => BTD.J ? swTideShot(9).then(canvas => ({name: BT_NAME, canvas})) : Promise.resolve(null);
// blight.js: his ship at his dock (part 1 of the fight can stage on her)
window.shipwBlight = () => { const B = BTD.ship; if (!B || !OC.fleet.includes(B)) return null; return {x: B.x, y: B.y, a: B.a, B}; };
window.shipwMem = () => { let fr = 0, pr = 0; for (const k in BTD.fr) { const c = BTD.fr[k]; fr += c.width * c.height * 4; } for (const k in BTD.parts) for (const p of BTD.parts[k]) pr += p.c.width * p.c.height * 4;
  const strip = BTD.im ? BTD.J.pack.w * BTD.J.pack.h * 4 : 0, MB = v => +(v / 1e6).toFixed(1);
  return {stripMB: MB(strip), framesMB: MB(fr), rigMB: MB(pr), totalMB: MB(strip + fr + pr), headings: Object.keys(BTD.parts).length, frames: Object.keys(BTD.fr).length, queue: BTD.q.length, strip: !!BTD.im}; };
window.shipwCost = () => { const C = BTD.cost, r = {jobs: C.n, avgMs: C.n ? +(C.ms / C.n).toFixed(2) : 0, maxMs: +C.max.toFixed(2)}; BTD.cost = {n: 0, ms: 0, max: 0}; return r; };

/* ================= THE LAB: the Sea menu ================= */
window.shipwLab = k => { if (!swLab()) { toast('Only in the lab on this computer'); return; } if (!BTD.J || typeof PQ === 'undefined' || !PQ.ship) { toast('The Black Tide is still loading'); return; }
  document.querySelectorAll('.modal.on').forEach(q => q.classList.remove('on'));
  const want = k === 'rot' ? 13 : 14;   /* ('moored at Rot': 13, the fog crossed, so she can be seen; she is there, locked, from 12) */ if ((PQL.s | 0) !== want || (PQ.s | 0) !== want) { PQL.s = want; PQL.h = 15; PQL.isle = 1; pqSave(); pqSet(want); }
  if (k !== 'picker') { delete BTL.pick; swSave(); }
  if (window.rotLoad && typeof ROT !== 'undefined' && !ROT.added) try { rtAdd(); } catch (e) {}
  const sea = fn => { const f = () => { seaLab(); const t0 = performance.now(), iv = setInterval(() => { const m = WL.me; if (m && m.loc === SEA && scene === scenes.town && !WL.fading && OC.layers) { clearInterval(iv); if (OC.cut) cutEnd(true); setTimeout(() => fn(WL.me), 80); } else if (performance.now() - t0 > 9000) clearInterval(iv); }, 60); };
    if (scene === scenes.town && WL.me) f(); else go('town', () => setTimeout(f, 450)); };
  sea(m => { if (typeof krFleet === 'function') krFleet(); BTD.lastS = swS(); swPlace(); const B = BTD.ship; if (!sw3()) swArt().catch(() => {});
    if (k === 'rot') { const O = OC.mine; OC.boat = O; O.at = -1; O.x = B.x - 150; O.y = B.y + 40; O.a = -Math.PI / 2; O.v = 0; O.av = 0; OC.sail = true; OC.hop = OC.dock = null; OC.tgt = null; OC.auto = null;
      m.x = O.x; m.y = O.y; m.path = []; m.todo = null; m.walk = false; OC.camOk = false; netMove(); return; }
    if (k === 'yours') { seaMoorBoat(0, OC.mine); B.lock = false; OC.boat = B; OC.sail = true; OC.hop = OC.dock = null; OC.tgt = null; OC.auto = null;
      m.x = B.x; m.y = B.y; m.path = []; m.todo = null; m.walk = false; OC.camOk = false; netMove(); return; }
    if (k === 'picker') { OC.sail = false; OC.boat = OC.mine; seaMoorBoat(0, OC.mine); const I = krKey(), p = I.spots.pete; isleArt(I); m.x = I.x + p[0]; m.y = I.y + p[1] + 16; m.dir = 'back'; m.path = []; OC.camOk = false; netMove(); setTimeout(swPickOpen, 400); } }); };
if (typeof LAB !== 'undefined' && LAB) { const add = () => { const g = document.querySelector('#seaLabModal .slg'); if (!g) return false;
    for (const [n, k] of [['Black Tide: moored at Rot', 'rot'], ['Black Tide: yours', 'yours'], ['Black Tide: picker', 'picker']]) { const b = document.createElement('button'); b.className = 'btn dark'; b.textContent = n; b.onclick = () => { try { shipwLab(k); } catch (e) { console.error(e); toast(e.message); } }; g.appendChild(b); } return true; };
  if (!add()) { const iv = setInterval(() => { if (add()) clearInterval(iv); }, 500); } }
// (10 Dec) The Dead Letter (deadletter.js) loads right after her, so 'dead' comes after 'tide' in VES_IDS on every phone
{ const sl = shipwLoad; window.shipwLoad = () => sl().then(() => typeof addScript === 'function' ? addScript('deadletter.js') : null).then(() => window.deadLoad && deadLoad()).catch(e => console.warn('deadletter', e)); }

/* ================= THE SHIP PICKER AT THE ENTRANCE (15 Dec 2026, his ask) =================
   "when your pirate ship goes down, how can i get back to it when i respawn? let's make a panel so if you have the pirate ship unlocked or any pirate
   ship unlocked. when you go to sail from the entrance boat in the deep seas, you can select which ship to sail from."
   Beside your little boat where you come out to sea (moor 0): the Boat button opens the yard's own cards (#swPick) with your boat and every ship that is
   yours (The Reckoning from pq 8, The Black Tide from pq 14, The Dead Letter if you own her). The boat: you hop in as ever. A ship: the screen fades and
   you are at her wheel in open water off the entrance (TB_RIDE: where the town boat's ride already puts The Black Tide). Nothing is saved or paid:
   where a ship lies when you are not sailing her is still the yard's business (swPlace / dlPlace / seaEnterHook). */
const swEntShips = () => { const a = [], s = swS(); try { if (s >= 8 && typeof PQ !== 'undefined' && PQ.ship) a.push(['reck', 'The Reckoning', PQ.ship]); } catch (e) {}
  try { if (s >= 14 && BTD.ship && BTD.J) a.push(['tide', BT_NAME, BTD.ship]); } catch (e) {}
  try { if (swDead() && typeof DLS !== 'undefined' && DLS.ship) a.push(['dead', 'The Dead Letter', DLS.ship]); } catch (e) {}
  return a; };
function swEntBoatShot() { try { const h = stackFrame('sea_boat', 0, 9); if (!h) return null; const c = mk(h.width, h.height); c.getContext('2d').drawImage(h, 0, 0); return swCrop(c); } catch (e) { return null; } }
function swEntOpen(board) { const list = swEntShips(), box = $('#swCards'), d = $('#swPick'); document.querySelectorAll('.modal.on').forEach(q => q.classList.remove('on')); box.innerHTML = ''; swWide(true);
  const card = (name, pic, fn) => { const b = document.createElement('button'); b.innerHTML = `<span>${name}</span>`; box.appendChild(b); Promise.resolve(pic).then(c => { if (c) { b.insertBefore(c, b.firstChild); swFit(); } }).catch(() => {});
    b.onclick = () => { d.classList.remove('on'); fn(); }; };
  card('Your boat', sw3() ? DECK3.shot('boat') : swEntBoatShot(), board);
  for (const [k, name, B] of list) card(name, k === 'dead' ? dlPic(9).then(c => c && swCrop(c)) : k === 'tide' ? swTideShot(9) : swReckShot(9), () => swEntSail(k, B));
  d.classList.add('on'); sfx('pq_note'); }
function swEntSail(k, B) { const m = WL.me; if (!m || m.loc !== SEA || OC.sail || seaBusy()) return; const xf = $('#xfade'); xf.classList.add('on'); sfx('pq_creak');
  setTimeout(() => { try { if (WL.me === m && m.loc === SEA && !OC.sail && !seaBusy()) { const F = OC.fleet, V = ves(B), a0 = -Math.PI / 2, p = seaFree(TB_RIDE[0], TB_RIDE[1], a0, V) || [TB_RIDE[0], TB_RIDE[1], a0];
        if (!F.includes(B)) F.push(B); if (k === 'reck' && window.pqArt) pqArt();
        seaLeaveDeck(); B.lock = false; B.at = -1; B.x = p[0]; B.y = p[1]; B.a = p[2]; B.v = 0; B.av = 0; OC.boat = B; OC.sail = true; OC.tgt = null; OC.auto = null; OC.hop = OC.dock = null;
        m.x = B.x; m.y = B.y; m.path = []; m.todo = null; m.walk = false; WL.sel = null; wlMenu(); OC.camOk = false; netMove(); } } catch (e) { console.error(e); }
    setTimeout(() => xf.classList.remove('on'), 120); }, 320); }
(() => { const st = document.createElement('style'); st.textContent = '#swCards.ent{flex-wrap:wrap;justify-content:center}#swCards.ent button{flex:0 0 calc(50% - 2px);box-sizing:border-box}'
    + '#phone.land #swPick.ent{width:min(660px,calc(100% - 28px - var(--sl) - var(--sr)))!important}#phone.land #swCards.ent button{flex:1 1 0}'; document.head.appendChild(st);
  const po = swPickOpen; swPickOpen = function () { swWide(!!swDead()); return po.apply(this, arguments); };   /* (Pete's yard: its own row) */
  const sb = seaBoard; seaBoard = function () { try { const m = WL.me;
      if (m && m.loc === SEA && !OC.sail && !seaBusy() && !m.ko && !(typeof FISH !== 'undefined' && FISH.on)) { const B = seaVesNear(m) || OC.boat; if (B === OC.mine && B.at === 0 && swEntShips().length) { swEntOpen(() => sb()); return; } } } catch (e) { console.error(e); }
    return sb.apply(this, arguments); }; })();
