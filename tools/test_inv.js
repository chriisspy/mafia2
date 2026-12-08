// THE BACKPACK's tests (4 Dec 2026): node tools/test_inv.js
// The slot math (functions/inv.js) on its own, then every gather op run for real through functions/index.js `act`, with firebase stood in for by a
// little database in memory (nothing leaves this computer). Exit code 1 if anything fails.
const path = require('path'), Module = require('module');
const FN = path.join(__dirname, '..', 'functions');
let pass = 0, fail = 0;
const ok = (c, what) => { if (c) pass++; else { fail++; console.log('FAIL:', what); } };
const eq = (a, b, what) => ok(JSON.stringify(a) === JSON.stringify(b), what + ' (got ' + JSON.stringify(a) + ', want ' + JSON.stringify(b) + ')');

/* ---------- a database in memory ---------- */
const DB = { root: {} };
const parts = p => String(p || '').split('/').filter(Boolean);
const getAt = p => { let o = DB.root; for (const k of parts(p)) { if (o == null || typeof o !== 'object') return null; o = o[k]; } return o === undefined ? null : o; };
const setAt = (p, v) => { const ks = parts(p); if (!ks.length) { DB.root = v || {}; return; } let o = DB.root; for (const k of ks.slice(0, -1)) { if (o[k] == null || typeof o[k] !== 'object') o[k] = {}; o = o[k]; } if (v == null) delete o[ks[ks.length - 1]]; else o[ks[ks.length - 1]] = v; };
const clone = v => v == null ? null : JSON.parse(JSON.stringify(v));
const snap = v => ({ exists: () => v != null, val: () => clone(v), child: k => snap(v && typeof v === 'object' ? v[k] : null) });
let pushN = 0, FAILTX = null;   // FAILTX = a path whose transactions never commit (a wallet that will not take a gift)
const ref = p => ({
  get: async () => snap(getAt(p)), set: async v => setAt(p, clone(v)), remove: async () => setAt(p, null),
  update: async o => { for (const [k, v] of Object.entries(o)) setAt(p + '/' + k, clone(v)); },
  child: k => ref(p + '/' + k), push: v => { const k = 'k' + (++pushN); if (v !== undefined) setAt(p + '/' + k, clone(v)); return { key: k, ...ref(p + '/' + k) }; },
  transaction: async fn => { if (FAILTX && FAILTX === p) return { committed: false, snapshot: snap(getAt(p)) }; const r = fn(clone(getAt(p))); if (r === undefined) return { committed: false, snapshot: snap(getAt(p)) }; setAt(p, clone(r)); return { committed: true, snapshot: snap(getAt(p)) }; },
  on() {}, off() {}, orderByChild() { return this; }, limitToLast() { return this; }, key: parts(p).pop(),
});
const admin = { initializeApp() {}, database: () => ({ ref }), auth: () => ({ getUserByEmail: async () => { throw new Error('no'); } }) };
class HttpsError extends Error { constructor(code, m) { super(m); this.code = code; } }
const fakes = { 'firebase-admin': admin, 'firebase-functions/v2/https': { onCall: (o, f) => f, onRequest: (o, f) => f, HttpsError }, 'firebase-functions/params': { defineSecret: () => ({ value: () => '' }) } };
const load0 = Module._load; Module._load = function (req) { return fakes[req] || load0.apply(this, arguments); };

const INV = require(path.join(FN, 'inv.js'));
const IDX = require(path.join(FN, 'index.js'));
const C = require(path.join(FN, 'catalog.json'));
const UID = 'tester', DEV = 'devdevdev1';
const act = async (op, d) => { try { return await IDX.act({ auth: { uid: UID, token: { firebase: { sign_in_provider: 'google.com' } } }, data: { op, dev: DEV, ...(d || {}) } }); } catch (e) { return { err: e.message }; } };
const W = () => getAt('wallet/' + UID);
const setW = w => setAt('wallet/' + UID, Object.assign({ c: 100000, own: {}, kit: { rods: { twig: 1 }, bait: 50, bag: [] }, day: {}, fl: {}, dr: { b: 0, t: 0 }, paid: {}, ts: 1, born: 1 }, w));
const kitW = k => ({ kit: Object.assign({ rods: { twig: 1 }, bait: 50, bag: [] }, k) });
const fish = (k, n) => Array.from({ length: n }, (_, i) => [k, 20 + i, 10 + i]);

(async () => {
  /* ---------- 1. the slot math ---------- */
  eq(INV.slots({ kit: {} }), 16, 'a new backpack has 16 slots');
  eq([0, 1, 2, 3, 4, 5].map(iu => INV.slots({ kit: { iu } })), [16, 24, 32, 40, 48, 56], 'each upgrade adds 8, up to 56');
  eq(INV.slots({ kit: { iu: 9 } }), 56, 'never past 56');
  eq(INV.used({ kit: {} }), 0, 'empty uses none');
  eq(INV.used({ kit: { wood: 1 } }), 1, '1 wood = 1 slot');
  eq(INV.used({ kit: { wood: 32 } }), 1, '32 wood = 1 slot');
  eq(INV.used({ kit: { wood: 33 } }), 2, '33 wood = 2 slots');
  eq(INV.used({ kit: { wood: 64, stone: 1, iron: 32, gold: 100 } }), 2 + 1 + 1 + 1, 'wood, stone, iron stack 32, gold 500, each kind its own slots');
  eq(INV.used({ kit: { gold: 500 } }), 1, '500 gold = 1 slot'); eq(INV.used({ kit: { gold: 501 } }), 2, '501 gold = 2 slots'); eq(INV.used({ kit: { gold: 3000 } }), 6, '3,000 gold = 6 slots');
  eq(INV.used({ kit: { bag: fish(3, 16) } }), 1, '16 fish of one kind = 1 slot');
  eq(INV.used({ kit: { bag: fish(3, 17) } }), 2, '17 fish of one kind = 2 slots');
  eq(INV.used({ kit: { bag: [...fish(3, 2), ...fish(4, 2)] } }), 2, 'two kinds of fish never share a slot');
  eq(INV.layout({ wood: 40, bag: [...fish(5, 17), ...fish(2, 1)] }), [{ k: 'wood', n: 32 }, { k: 'wood', n: 8 }, { k: 'fish', f: 2, n: 1 }, { k: 'fish', f: 5, n: 16 }, { k: 'fish', f: 5, n: 1 }], 'layout: materials then fish by kind, split into stacks');
  { const w = kitW({ wood: 15 * 32 + 10 }); ok(INV.fits(w, { wood: 22 }), '15 full + 1 part slot: 22 more wood fills the 16th'); ok(!INV.fits(w, { wood: 23 }), '...one more needs a 17th: refused');
    eq(INV.room(w, 'wood'), 22, 'room for wood'); eq(INV.room(w, 'gold'), 0, 'no room for gold (all 16 used)'); ok(INV.fits(w, { wood: -1, gold: 0 }), 'taking out always fits'); }
  { const w = kitW({ wood: 15 * 32 }); eq(INV.room(w, 'gold'), 500, 'one free slot = 500 gold'); eq(INV.room(w, 'gold', { stone: 1 }), 0, 'a stone taking the last slot leaves none for gold'); }
  { const w = kitW({ wood: 16 * 32 }); ok(!INV.anyFish(w), 'full of wood: no fish can fit'); w.kit.bag = []; w.kit.wood = 15 * 32; w.kit.bag = fish(7, 5); ok(INV.anyFish(w), 'a fish stack with room: a fish may fit');
    ok(INV.fits(w, { fish: [7] }), 'the same kind fits in its stack'); ok(!INV.fits(w, { fish: [8] }), 'a new kind needs a slot: refused'); }
  // MIGRATION: an old wallet with far more than 16 slots' worth keeps it all; it may fill its own stacks but never start a new one
  { const w = kitW({ wood: 1000, stone: 500, gold: 3000, iron: 20, bag: fish(1, 30) }), u = INV.used(w);
    eq(u, 32 + 16 + 6 + 1 + 2, 'a big old wallet uses 57 slots'); ok(u > INV.slots(w), '...over the 16 it has');
    w.kit.gold = 2990; eq(INV.room(w, 'gold'), 10, 'it may top up the gold stack it has (10 more)'); ok(!INV.fits(w, { gold: 11 }), '...not a 7th gold slot');
    ok(INV.fits(w, { fish: [1] }), '30 fish: room for 2 more in the second stack'); ok(!INV.fits(w, { fish: [2] }), '...no new kind of fish');
    ok(INV.fits(w, { wood: -1000, stone: -500, gold: 0, iron: 1 }), 'once it has used things up it is under again and may gather'); }

  /* ---------- 2. the ops, run for real through `act` ---------- */
  // upgrades
  setW({ c: 200000, kit: { rods: { twig: 1 }, bait: 50, bag: [] } });
  const prices = []; for (let i = 0; i < 5; i++) { const c0 = W().c, r = await act('invUp'); prices.push(c0 - W().c); eq(r.slots, 24 + 8 * i, 'upgrade ' + (i + 1) + ' gives ' + (24 + 8 * i) + ' slots'); }
  eq(prices, [3000, 8000, 15000, 30000, 50000], 'the upgrade prices');
  ok(/as big/.test((await act('invUp')).err || ''), 'no sixth upgrade');
  setW({ c: 2999 }); ok(/Not enough/.test((await act('invUp')).err || ''), 'not enough coins: no upgrade'); eq(W().kit.iu | 0, 0, '...and nothing changed');

  // fishing: a full backpack lets the fish get away
  const kLake = C.fishes.findIndex(f => !f.deep && f.rar === 'common'), kOther = C.fishes.findIndex((f, i) => i !== kLake && !f.deep && f.rar === 'common');
  setW({ kit: { rods: { twig: 1 }, bait: 50, wood: 15 * 32, bag: fish(kLake, 3), pend: { k: kOther, t: Date.now() - 10000 } } });
  { const r = await act('fland'); eq(!!r.full, true, 'fland: a new kind with no free slot gets away'); eq(W().kit.pend == null, true, '...the line is empty'); eq(W().kit.bag.length, 3, '...nothing added'); }
  setAt('wallet/' + UID + '/kit/pend', { k: kLake, t: Date.now() - 10000 });
  { const r = await act('fland'); ok(!r.full && !r.err, 'fland: the same kind goes into its stack'); eq(W().kit.bag.length, 4, '...4 in the stack'); }
  setW({ kit: { rods: { twig: 1 }, bait: 50, wood: 16 * 32, bag: [] } });
  { const r = await act('fcast', { z: 0, rod: 'twig' }); eq(r.err, 'Backpack full.', 'fcast: no room for any fish, no cast'); eq(W().kit.bait, 50, '...no bait spent'); }
  setW({ kit: { rods: { twig: 1 }, bait: 50, bag: fish(kLake, 20) } });   // (the old 12-fish bag limit is gone)
  setAt('wallet/' + UID + '/kit/pend', { k: kLake, t: Date.now() - 10000 }); ok(!(await act('fland')).err, 'fland: more than 12 fish is fine now'); eq(W().kit.bag.length, 21, '...21 fish');
  // selling frees the slots, and each fish still pays its own worth
  { setW({ kit: { rods: { twig: 1 }, bait: 50, bag: [[kLake, 30, 7], [kLake, 31, 9], [kLake, 40, 21]] } }); const c0 = W().c, r = await act('fsell', { rod: 'twig' }); eq(r.got, 37, 'fsell pays each fish its own worth (7 + 9 + 21)'); eq(W().c - c0, 37, '...into the coins'); eq(INV.used(W()), 0, '...and the slots are free'); }

  // the mine: a rock stays when nothing fits, gold is cut to the room left, a wall always breaks
  // (8 Dec 2026) the mine keeps this week's layout (functions/minegen.js): SPOT = the first thing of that kind on level 12 ('' = a plain wall, by its cell)
  const MG = require(path.join(FN, 'minegen.js')), MR = require(path.join(FN, 'mine.js')).MR; let SPOT = null;
  const mineAt = (k, kit) => { setW({ kit: Object.assign({ rods: { twig: 1 }, bait: 50, bag: [], pick: 5 }, kit) }); const wk = MG.week(Date.now(), MR), s = 4242, ls = MG.levelSeed(s, 12);
    setAt('wallet/' + UID + '/mn', { wk, s, L: {} }); setAt('wallet/' + UID + '/mine', { lv: 12, t: 0, g: 0, v: 2, wk });
    if (k) SPOT = { i: MG.kinds(MR, ls, 12).indexOf(k) }; else { const G = MG.geo(MR, ls, 12); let c = 0; while (!MG.wallOk(G, c)) c++; SPOT = { c }; } };
  const spotLeft = () => { const L = (W().mn && W().mn.L && W().mn.L.l12) || {}; return (L.m || '0')[SPOT.i] !== '1'; };
  mineAt('R', { wood: 16 * 32 }); { const r = await act('mbreak', SPOT); eq(r.err, 'Backpack full.', 'mbreak: a gold vein with no room stays'); ok(spotLeft(), '...still there'); }
  mineAt('s', { wood: 16 * 32 }); { const r = await act('mbreak', SPOT); eq(r.err, 'Backpack full.', 'mbreak: a stone rock with no room stays'); }
  mineAt('R', { wood: 15 * 32, gold: 498 }); { const r = await act('mbreak', SPOT); ok(!r.err, 'mbreak: a vein with 2 gold of room breaks'); ok(r.got <= 2 && W().kit.gold <= 500, '...and gives at most the 2 that fit (got ' + r.got + ')'); ok(!spotLeft(), '...it is dug out'); }
  mineAt('R', { wood: 15 * 32, gold: 0 }); { const r = await act('mbreak', SPOT); ok(!r.err && r.got > 0 && !r.full, 'mbreak: with a free slot it pays in full (' + r.got + ')'); }
  mineAt('', { wood: 16 * 32 }); { const r = await act('mbreak', SPOT); ok(!r.err && r.full === 1, 'mbreak: a plain wall breaks even when full (nothing taken)'); eq(W().kit.stone | 0, 0, '...no stone'); }
  mineAt('', { wood: 15 * 32 }); { const r = await act('mbreak', SPOT); ok(!r.err && W().kit.stone === 1, 'mbreak: a wall gives its stone when there is a slot'); }

  // logs: as many as fit, the rest stay on the ground
  setW({ kit: { rods: { twig: 1 }, bait: 50, bag: [], wood: 15 * 32 + 30, logs: { 4: 3 } } });
  { const r = await act('logTake', { i: 4 }); eq([r.got, r.left], [2, 1], 'logTake: 2 of 3 fit, 1 stays'); eq(W().kit.wood, 16 * 32, '...wood full'); }
  { const r = await act('logTake', { i: 4 }); eq(r.err, 'Backpack full.', 'logTake: none fit, the log stays'); eq(W().kit.logs[4], 1, '...still on the ground'); }

  // barrels: refused before the roll when the most a barrel gives (12 wood + 1 iron) does not fit
  setW({ pq: 8, kit: { rods: { twig: 1 }, bait: 50, bag: [], wood: 15 * 32 + 21 } });
  { const r = await act('navLoot', { id: 'cay0' }); eq(r.err, 'Backpack full.', 'navLoot: 11 wood of room is not enough (12 + iron)'); eq(W().nav == null || !(W().nav.lb && W().nav.lb.cay0), true, '...the barrel is not broken'); }
  setW({ pq: 8, kit: { rods: { twig: 1 }, bait: 50, bag: [], wood: 14 * 32 } });
  { const r = await act('navLoot', { id: 'cay0' }); ok(!r.err && r.wood >= 6, 'navLoot: with room it breaks (' + r.wood + ' wood)'); }

  // the hunter's crate floats away when it does not fit; the coins are still paid
  { let full = 0, got = 0; for (let n = 0; n < 40 && !full; n++) { setW({ pq: 8, nav: { ht: Date.now() - 999999, hy: 'brig', hn: 1 }, kit: { rods: { twig: 1 }, bait: 50, bag: [], stone: 16 * 32 } }); const c0 = W().c, r = await act('navSink'); got = W().c - c0; if (r.crate) { full = r.crate.full ? 1 : -1; ok(W().kit.wood == null || W().kit.wood === 0, 'navSink: no wood came aboard'); ok((W().kit.iron | 0) === 0, '...no iron'); } }
    eq(full, 1, 'navSink: a brig always drops a crate, and it floats away'); ok(got > 0, '...the coins were paid'); }

  // the Contraband Chest: refused before paying when its biggest load (80 wood + 4 iron) does not fit
  setW({ pq: 11, c: 50000, kit: { rods: { twig: 1 }, bait: 50, bag: [], cry: 10, stone: 14 * 32 } });
  { const r = await act('smBuy', { id: 'chest' }); eq(r.err, 'Backpack full.', 'smBuy chest: 2 free slots cannot take 80 wood + 4 iron'); eq(W().c, 50000, '...nothing paid'); }
  setW({ pq: 11, c: 50000, kit: { rods: { twig: 1 }, bait: 50, bag: [], cry: 10, stone: 12 * 32 } });
  { const r = await act('smBuy', { id: 'chest' }); ok(!r.err, 'smBuy chest: with 4 free slots it opens'); }
  setW({ pq: 11, c: 50000, kit: { rods: { twig: 1 }, bait: 50, bag: [], cry: 10, stone: 16 * 32 } });
  ok(!(await act('smBuy', { id: 'powder' })).err, 'smBuy: powder needs no slot, a full backpack can buy it');

  // iron plates at the Blacksmith, crystals into gold
  setW({ pq: 7, kit: { rods: { twig: 1 }, bait: 50, bag: [], gold: 531, stone: 15 * 32 } });
  { const r = await act('navIron', { n: 1 }); eq(r.err, 'Backpack full.', 'navIron: an iron plate needs a new slot (531 - 30 gold still needs 2 slots)'); }
  setW({ pq: 7, kit: { rods: { twig: 1 }, bait: 50, bag: [], gold: 530, stone: 15 * 32 } });
  { const r = await act('navIron', { n: 1 }); ok(!r.err, 'navIron: 30 gold out frees the slot the plate goes in'); }
  setW({ kit: { rods: { twig: 1 }, bait: 50, bag: [], cry: 5, stone: 15 * 32 } });
  // (7 Dec 2026, his call: crystals are money) the swap is never stopped by the backpack: the gold may go over the slots
  { const r = await act('mcry', { n: 5 }); ok(!r.err, 'mcry: a backpack with 1 free slot still swaps 5 crystals (' + r.err + ')'); eq([W().kit.cry, W().kit.gold], [0, 5000], '...all 5 crystals became 5000 gold');
    ok(INV.used(W()) > INV.slots(W()), '...the gold went over the slots, like an old wallet'); ok(!INV.fits(W(), { wood: 1 }), '...and nothing new starts a stack until it is back under'); }
  setW({ kit: { rods: { twig: 1 }, bait: 50, bag: [], cry: 5, stone: 16 * 32 } });
  { const r = await act('mcry', { n: 2 }); ok(!r.err && W().kit.gold === 2000 && W().kit.cry === 3, 'mcry: a FULL backpack still swaps'); }
  setW({ kit: { rods: { twig: 1 }, bait: 50, bag: [], cry: 9 } });
  eq(INV.used(W()), 0, 'crystals never use a slot');

  // spending is never blocked, over the limit or not
  setW({ pq: 7, kit: { rods: { twig: 1 }, bait: 50, bag: [], wood: 3000, gold: 600 } });
  setAt('wallet/' + UID + '/nav', {}); setAt('wallet/' + UID + '/pqx', { cove: 1 });
  ok(!(await act('navPart', { part: 'hull' })).err, 'over the limit: the hull still takes 60 wood'); eq(W().kit.wood, 2940, '...wood went down');
  ok(!(await act('smelt', { n: 5 })).err, 'over the limit: the Blacksmith still takes gold');

  /* ---------- DROP AND DESTROY (7 Dec 2026) ---------- */
  const spot = { wd: 'w1', loc: -1, x: 100, y: 50 };
  const drops = () => Object.entries(W().drop || {});
  setW({ kit: { rods: { twig: 1 }, bait: 50, bag: [], wood: 40, gold: 7, cry: 3 } });
  { const r = await act('invDrop', { k: 'wood', n: 10, ...spot }); ok(!r.err && r.id, 'invDrop: 10 wood (' + r.err + ')'); eq(W().kit.wood, 30, '...the backpack has 30 left');
    const [id, q] = drops()[0] || []; eq([q.k, q.n, q.wd, q.loc, q.x, q.y], ['wood', 10, 'w1', -1, 100, 50], '...it lies where you stood'); ok(id === r.id, '...under the id the phone got'); }
  for (const [n, want, what] of [[NaN, 'Bad amount.', 'NaN'], [-3, 'Bad amount.', 'negative'], [0, 'Bad amount.', 'zero'], ['5abc', 'Bad amount.', 'junk'], [31, 'You do not have that many.', 'more than you have'], [Infinity, 'Bad amount.', 'Infinity']]) {
    const r = await act('invDrop', { k: 'wood', n, ...spot }); eq(r.err, want, 'invDrop refuses a ' + what + ' amount'); }
  eq(W().kit.wood, 30, '...and none of those changed anything');
  { const r = await act('invDrop', { k: 'wood', n: 2.9, ...spot }); ok(!r.err && W().kit.wood === 28, 'invDrop: 2.9 is 2 (whole things only)'); }
  for (const k of ['coins', 'c', 'cry', 'crystals', 'bait', '__proto__', '']) { const r = await act('invDrop', { k, n: 1, ...spot }); eq(r.err, 'That cannot be dropped.', 'invDrop: no "' + k + '" (money and the rest never drop)'); }
  eq([W().kit.cry, W().c], [3, 100000], '...crystals and coins untouched');
  { const r = await act('invDrop', { k: 'wood', n: 1, wd: 'w1', loc: -1, x: 'here', y: 5 }); eq(r.err, 'Bad spot.', 'invDrop: a spot that is not a number'); eq(W().kit.wood, 28, '...nothing taken'); }
  { const r = await act('invDrop', { k: 'gold', n: 7, wd: '<script>', loc: -1, x: 1e9, y: -1e9 }); const q = W().drop[r.id]; ok(q && q.wd === 'script' && q.x === 20000 && q.y === -20000, 'invDrop: the world name is cleaned, the spot kept inside the map'); }

  // fish: one by its place in the bag, or n of one kind (the least worth first)
  setW({ kit: { rods: { twig: 1 }, bait: 50, bag: [[1, 20, 10], [2, 30, 50], [1, 25, 5], [1, 40, 90]] } });
  { const r = await act('invDrop', { k: 'fish', i: 1, f: 2, ...spot }); ok(!r.err, 'invDrop: one fish by its place'); eq(W().kit.bag, [[1, 20, 10], [1, 25, 5], [1, 40, 90]], '...that one fish left the bag'); eq(W().drop[r.id].f, [[2, 30, 50]], '...and lies there, its size and worth kept'); }
  eq((await act('invDrop', { k: 'fish', i: 0, f: 2, ...spot })).err, 'That fish is gone.', 'invDrop: the fish at that place is another kind (the bag moved): refused');
  for (const i of [-1, 3, 99, NaN, 'x']) eq((await act('invDrop', { k: 'fish', i, ...spot })).err, 'That fish is gone.', 'invDrop: no fish at place ' + i);
  eq((await act('invDrop', { k: 'fish', f: 1, n: 4, ...spot })).err, 'You do not have that many.', 'invDrop: 4 of a kind you have 3 of');
  eq((await act('invDrop', { k: 'fish', f: 7, n: 1, ...spot })).err, 'You do not have that many.', 'invDrop: a kind you have none of');
  { const r = await act('invDrop', { k: 'fish', f: 1, n: 2, ...spot }); eq(W().drop[r.id].f, [[1, 25, 5], [1, 20, 10]], 'invDrop: 2 of a kind go, the least worth first'); eq(W().kit.bag, [[1, 40, 90]], '...the best one stays'); }

  // picking up: only what is there, as much as fits
  setW({ kit: { rods: { twig: 1 }, bait: 50, bag: [], wood: 40 } });
  { const r = await act('invDrop', { k: 'wood', n: 40, ...spot }); const p = await act('invPick', { id: r.id }); eq([p.got, p.left, W().kit.wood, W().drop], [40, 0, 40, undefined], 'invPick: all 40 back, the drop is gone');
    eq((await act('invPick', { id: r.id })).err, 'It is gone.', 'invPick: picking it up twice gives nothing'); eq(W().kit.wood, 40, '...still 40'); }
  eq((await act('invPick', { id: 'nope' })).err, 'It is gone.', 'invPick: a drop that never was');
  eq((await act('invPick', {})).err, 'It is gone.', 'invPick: no id');
  setW({ kit: { rods: { twig: 1 }, bait: 50, bag: [], stone: 16 * 32 }, drop: { a1: { k: 'wood', n: 5, wd: 'w1', loc: -1, x: 1, y: 1, t: Date.now() }, a2: { k: 'fish', n: 1, f: [[3, 20, 9]], wd: '', loc: 102, x: 1, y: 1, t: Date.now() } } });
  eq((await act('invPick', { id: 'a1' })).err, 'Backpack full.', 'invPick: a full backpack picks nothing up'); eq(W().drop.a1.n, 5, '...it stays on the ground');
  eq((await act('invPick', { id: 'a2' })).err, 'Backpack full.', 'invPick: nor a fish');
  setW({ kit: { rods: { twig: 1 }, bait: 50, bag: [], stone: 15 * 32 }, drop: { a1: { k: 'wood', n: 40, wd: 'w1', loc: -1, x: 1, y: 1, t: Date.now() } } });
  { const p = await act('invPick', { id: 'a1' }); eq([p.got, p.left, W().kit.wood, W().drop.a1.n], [32, 8, 32, 8], 'invPick: one free slot takes 32 wood, 8 stay on the ground'); }
  setW({ kit: { rods: { twig: 1 }, bait: 50, bag: [...fish(4, 15)], stone: 15 * 32 }, drop: { a1: { k: 'fish', n: 3, f: [[4, 1, 1], [4, 2, 2], [4, 3, 3]], wd: '', loc: -1, x: 1, y: 1, t: Date.now() } } });
  { const p = await act('invPick', { id: 'a1' }); eq([p.got, p.left, W().kit.bag.length, W().drop.a1.f], [1, 2, 16, [[4, 2, 2], [4, 3, 3]]], 'invPick: the one fish that fills the stack, the other two stay'); }

  // ten minutes on the ground and it is gone (the next write clears it)
  setW({ kit: { rods: { twig: 1 }, bait: 50, bag: [], wood: 1 }, drop: { old: { k: 'wood', n: 9, wd: '', loc: -1, x: 1, y: 1, t: Date.now() - INV.DROP_MS - 1000 }, nw: { k: 'wood', n: 2, wd: '', loc: -1, x: 1, y: 1, t: Date.now() - 60000 } } });
  eq((await act('invPick', { id: 'old' })).err, 'It is gone.', 'expiry: a drop older than 10 minutes cannot be picked up');
  eq(W().kit.wood, 1, '...no wood came back'); await act('beer'); ok(!W().drop.old, '...and the next write clears it'); ok(W().drop && W().drop.nw, '...a newer one stays');
  setAt('wallet/' + UID + '/drop/nw/t', Date.now() - INV.DROP_MS - 5); await act('beer'); ok(!W().drop, 'expiry: any op at all clears it (beer)');
  setW({ kit: { rods: { twig: 1 }, bait: 50, bag: [], wood: 100 } });
  for (let i = 0; i < INV.DROP_MAX; i++) await act('invDrop', { k: 'wood', n: 1, ...spot });
  eq((await act('invDrop', { k: 'wood', n: 1, ...spot })).err, 'Too much on the ground already. Pick some up first.', 'invDrop: at most ' + INV.DROP_MAX + ' on the ground'); eq(W().kit.wood, 100 - INV.DROP_MAX, '...the refused one stays in the backpack');

  // DESTROY: gone for good, same rules for what and how many
  setW({ kit: { rods: { twig: 1 }, bait: 50, bag: [[1, 20, 10], [5, 30, 50]], wood: 40, cry: 2 } });
  { const r = await act('invDestroy', { k: 'wood', n: 32 }); eq([r.k, r.n, W().kit.wood, W().drop], ['wood', 32, 8, undefined], 'invDestroy: 32 wood gone, nothing left lying'); }
  for (const n of [NaN, -1, 0, 9, 'x']) eq(!!(await act('invDestroy', { k: 'wood', n })).err, true, 'invDestroy refuses ' + n);
  eq(W().kit.wood, 8, '...8 wood still');
  eq((await act('invDestroy', { k: 'cry', n: 1 })).err, 'That cannot be dropped.', 'invDestroy: crystals never'); eq((await act('invDestroy', { k: 'c', n: 1 })).err, 'That cannot be dropped.', 'invDestroy: coins never');
  { const r = await act('invDestroy', { k: 'fish', i: 1, f: 5 }); ok(!r.err, 'invDestroy: one fish by its place'); eq(W().kit.bag, [[1, 20, 10]], '...the other fish stays'); }

  /* ---------- THE KING'S THANKS (7 Dec 2026): 2,000 coins once ever for finishing the Glimmerkin hunt ---------- */
  setW({ c: 100, q: { s: 6 } });
  setAt('wallet/' + UID + '/own', { stag: 0 });
  { const r = await act('qking', { at: 109 }); eq([r.got, r.paid, W().c, W().q.r2k], [true, 2000, 2100, 1], 'qking: a new finisher gets 2,000 coins with the step'); }
  { const r = await act('qking', { at: 109 }); eq([r.paid, W().c], [0, 2100], 'qking again: nothing more'); }
  { const r = await act('qthanks'); eq([r.paid, r.show, W().c], [0, 1, 2100], 'qthanks after qking: not paid twice, the pop-up still to show'); }
  { const r = await act('qthanksSeen'); eq([r.r2k, W().q.r2k], [2, 2], 'qthanksSeen: seen'); const r2 = await act('qthanks'); eq([r2.paid, r2.show, W().c], [0, 0, 2100], '...then never shown or paid again'); }
  setW({ c: 50, q: { s: 7 } });
  { const r = await act('qthanks'); eq([r.paid, r.show, W().c, W().q.r2k], [2000, 1, 2050, 1], 'qthanks: an old finisher is paid once'); const r2 = await act('qthanks'); eq([r2.paid, W().c], [0, 2050], '...asked again, nothing'); }
  for (const s of [0, 3, 6]) { setW({ c: 50, q: { s } }); const r = await act('qthanks'); eq([r.paid, r.show, W().c, W().q.r2k], [0, 0, 50, undefined], 'qthanks: step ' + s + ' (not finished) gets nothing'); }
  setW({ c: 50 }); { const r = await act('qthanks'); eq([r.paid, W().c], [0, 50], 'qthanks: never started, nothing'); }
  setW({ c: 50, q: { s: 7 } }); await act('qthanksSeen'); eq(W().q.r2k, undefined, 'qthanksSeen before being paid changes nothing');

  /* ---------- COIN GIFTS (7 Dec 2026) ---------- */
  setW({ c: 1000 }); setAt('wallet/pal', { c: 10, own: {}, kit: { rods: { twig: 1 }, bait: 1, bag: [] }, day: {}, fl: {}, dr: { b: 0, t: 0 }, paid: {}, ts: 1, born: 1 });
  setAt('friends/' + UID + '/pal', true); setAt('profiles/' + UID, { n: 'chris', u: 'chris', p: 'https://pic/x.png', skin: 'ufo' }); setAt('gifts/pal', null);
  { const r = await act('gift', { uid: 'pal', amt: 300 }); eq([r.sent, W().c, getAt('wallet/pal/c')], [300, 700, 310], 'gift: 300 coins move across');
    const g = Object.values(getAt('gifts/pal') || {}); eq(g.length, 1, '...one gift note for the friend'); eq([g[0].from, g[0].n, g[0].p, g[0].skin, g[0].amt], [UID, 'chris', 'https://pic/x.png', 'ufo', 300], '...with who sent it: name, picture, outfit'); }
  eq((await act('gift', { uid: 'pal', amt: 5000 })).err, 'Not enough coins.', 'gift: more than you have'); eq([W().c, getAt('wallet/pal/c')], [700, 310], '...nothing moved');
  eq((await act('gift', { uid: 'stranger', amt: 5 })).err, 'You can only send coins to friends.', 'gift: only to friends');
  FAILTX = 'wallet/pal';
  { const r = await act('gift', { uid: 'pal', amt: 100 }); ok(!!r.err, 'gift: their wallet will not take it: an error'); eq([W().c, getAt('wallet/pal/c')], [700, 310], '...and your coins come back (never lost in between)'); }
  FAILTX = null;
  // (7 Dec) the make-good: anthony's 3,500 once, on his next wallet write, not counted as earned; the pop-up flag 1 -> 2
  { const A = 'yuwIdCzNuAamWfwb9MtiZwQxoKK2', actA = async (op, d) => { try { return await IDX.act({ auth: { uid: A, token: { firebase: { sign_in_provider: 'google.com' } } }, data: { op, dev: DEV, ...(d || {}) } }); } catch (e) { return { err: e.message }; } };
    setAt('wallet/' + A, { c: 504, own: {}, kit: { rods: { twig: 1 }, bait: 0, bag: [] }, day: {}, fl: {}, dr: { b: 0, t: 0 }, paid: {}, ts: 1, born: 1 });
    await actA('qthanks'); eq([getAt('wallet/' + A + '/c'), getAt('wallet/' + A + '/cmp/slots1')], [3504, 1], 'comp: anthony gets 3,000 back on his next write');
    await actA('qthanks'); eq(getAt('wallet/' + A + '/c'), 3504, 'comp: ...only once');
    await actA('compSeen', { id: 'slots1' }); eq(getAt('wallet/' + A + '/cmp/slots1'), 2, 'comp: seen'); await actA('qthanks'); eq(getAt('wallet/' + A + '/c'), 3504, 'comp: ...and never again');
    setW({ c: 50 }); await act('qthanks'); eq([W().c, W().cmp], [50, undefined], 'comp: nobody else gets anything'); }

  console.log(`${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
