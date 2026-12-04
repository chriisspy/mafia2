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
let pushN = 0;
const ref = p => ({
  get: async () => snap(getAt(p)), set: async v => setAt(p, clone(v)), remove: async () => setAt(p, null),
  update: async o => { for (const [k, v] of Object.entries(o)) setAt(p + '/' + k, clone(v)); },
  child: k => ref(p + '/' + k), push: v => { const k = 'k' + (++pushN); if (v !== undefined) setAt(p + '/' + k, clone(v)); return { key: k, ...ref(p + '/' + k) }; },
  transaction: async fn => { const r = fn(clone(getAt(p))); if (r === undefined) return { committed: false, snapshot: snap(getAt(p)) }; setAt(p, clone(r)); return { committed: true, snapshot: snap(getAt(p)) }; },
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
  const mineAt = (k, kit) => { setW({ kit: Object.assign({ rods: { twig: 1 }, bait: 50, bag: [], pick: 5 }, kit) }); setAt('wallet/' + UID + '/mine', { lv: 12, k, t: 0, g: 0, n: 0 }); };
  mineAt('R', { wood: 16 * 32 }); { const r = await act('mbreak', { i: 0 }); eq(r.err, 'Backpack full.', 'mbreak: a gold vein with no room stays'); eq(W().mine.k, 'R', '...still there'); }
  mineAt('s', { wood: 16 * 32 }); { const r = await act('mbreak', { i: 0 }); eq(r.err, 'Backpack full.', 'mbreak: a stone rock with no room stays'); }
  mineAt('R', { wood: 15 * 32, gold: 498 }); { const r = await act('mbreak', { i: 0 }); ok(!r.err, 'mbreak: a vein with 2 gold of room breaks'); ok(r.got <= 2 && W().kit.gold <= 500, '...and gives at most the 2 that fit (got ' + r.got + ')'); eq(W().mine.k, '.', '...it is dug out'); }
  mineAt('R', { wood: 15 * 32, gold: 0 }); { const r = await act('mbreak', { i: 0 }); ok(!r.err && r.got > 0 && !r.full, 'mbreak: with a free slot it pays in full (' + r.got + ')'); }
  mineAt('', { wood: 16 * 32 }); { const r = await act('mbreak', { i: -1 }); ok(!r.err && r.full === 1, 'mbreak: a plain wall breaks even when full (nothing taken)'); eq(W().kit.stone | 0, 0, '...no stone'); }
  mineAt('', { wood: 15 * 32 }); { const r = await act('mbreak', { i: -1 }); ok(!r.err && W().kit.stone === 1, 'mbreak: a wall gives its stone when there is a slot'); }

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
  { const r = await act('mcry', { n: 1 }); eq(r.err, 'Backpack full.', 'mcry: 1000 gold needs 2 slots, 1 is free'); eq(W().kit.cry, 5, '...the crystal is kept'); }
  setW({ kit: { rods: { twig: 1 }, bait: 50, bag: [], cry: 5, stone: 14 * 32 } });
  { const r = await act('mcry', { n: 1 }); ok(!r.err && W().kit.gold === 1000, 'mcry: 2 free slots take 1000 gold'); }

  // spending is never blocked, over the limit or not
  setW({ pq: 7, kit: { rods: { twig: 1 }, bait: 50, bag: [], wood: 3000, gold: 600 } });
  setAt('wallet/' + UID + '/nav', {}); setAt('wallet/' + UID + '/pqx', { cove: 1 });
  ok(!(await act('navPart', { part: 'hull' })).err, 'over the limit: the hull still takes 60 wood'); eq(W().kit.wood, 2940, '...wood went down');
  ok(!(await act('smelt', { n: 5 })).err, 'over the limit: the Blacksmith still takes gold');

  console.log(`${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
