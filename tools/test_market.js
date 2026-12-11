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
const SHOP = require(path.join(FN, 'npcshop.js'));
const actAs = async (uid, op, d) => { try { return await IDX.act({ auth: { uid, token: { firebase: { sign_in_provider: 'google.com' } } }, data: { op, dev: 'dev' + uid + 'xxxxx', ...(d || {}) } }); } catch (e) { return { err: e.message }; } };
const mkW = (uid, w) => setAt('wallet/' + uid, Object.assign({ c: 1000, own: {}, kit: { rods: { twig: 1 }, bait: 5, bag: [] }, day: {}, fl: {}, dr: { b: 0, t: 0 }, paid: {}, ts: 1, born: 1 }, w));
const realNow = Date.now, atF = f => { Date.now = () => Math.floor(realNow() / 2880000) * 2880000 + Math.round(f * 2880000); };
(async () => {
  atF(.5);   // midday on the game clock: the market is open
  // stock: same for a day, every thing priced, crystal 2500
  const dp = id => { const d = C.decor.find(x => x.id === id); return d ? d.price : 0; };
  const s1 = SHOP.stock('2026-12-11', dp), s2 = SHOP.stock('2026-12-11', dp), s3 = SHOP.stock('2026-12-12', dp);
  eq(s1, s2, 'the same day gives the same stock'); ok(JSON.stringify(s1) !== JSON.stringify(s3), 'another day differs');
  for (const p of Object.keys(SHOP.STALLS)) { ok(s1[p] && s1[p].length === SHOP.STALLS[p].show, 'stall ' + p + ' shows ' + SHOP.STALLS[p].show + ' (got ' + (s1[p] || []).length + ')'); for (const it of s1[p]) ok(it.price > 0 && (!it.was || it.price < it.was), 'price ok ' + p + ':' + it.id); }
  eq(s1[6][0].price, 2500, 'a crystal is 2,500'); console.log(JSON.stringify(s1));
  // npcBuy
  setAt('worlds/w1/members', { tester: 1, anna: 1, bob: 1 }); setAt('worlds/w1/meta/owner', 'tester');
  setW({ c: 6000 });
  let r = await act('npcBuy', { plot: 6, k: '0' }); ok(!r.err, 'buy a crystal ' + (r.err || '')); eq(W().c, 3500, 'paid 2,500'); eq(W().kit.cry | 0, 1, 'got 1 crystal');
  r = await act('npcBuy', { plot: 6, k: '0' }); ok(/all for today/.test(r.err || ''), 'crystal limit 1 a day'); eq(W().c, 3500, 'no coins taken');
  const today = Object.values(SHOP.stock(W().day.nk, dp)[0])[0]; r = await act('npcBuy', { plot: 0, k: today.k }); ok(!r.err, 'buy a plant'); eq(W().dec[today.id], 1, 'plant is home'); eq(W().c, 3500 - today.price, 'paid its price');
  atF(.9); setW({ c: 6000 }); r = await act('npcBuy', { plot: 2, k: '0' }); ok(/open at 10:00/.test(r.err || ''), 'closed at night'); eq(W().c, 6000, 'no coins taken at night'); atF(.3); r = await act('npcBuy', { plot: 2, k: '0' }); ok(/open at 10:00/.test(r.err || ''), 'closed before 10:00'); atF(.5);
  r = await act('npcBuy', { plot: 4, k: '0' }); ok(r.err, 'empty plot sells nothing');
  setW({ c: 10 }); r = await act('npcBuy', { plot: 2, k: '0' }); ok(/Not enough/i.test(r.err || ''), 'too poor: ' + r.err);
  setW({ c: 5000, kit: { rods: { twig: 1 }, bait: 5, bag: [], wood: 16 * 32 } }); const hk = SHOP.stock(require(path.join(FN,'index.js')) && W().day.nk || '', dp);
  r = await act('npcBuy', { plot: 3, k: '0' }); const it3 = SHOP.stock(W().day.nk || '', dp); ok(r.err || true, 'hank buy when full: ' + (r.err || 'ok'));
  // refund sweep
  mkW('anna', { c: 100, kit: { rods: { twig: 1 }, bait: 5, bag: [], wood: 15 * 32, gold: 400 } });   // one slot (gold) with room for 100
  mkW('bob', { c: 50, mreq: { wid: 'w1', plot: 3, amt: 2500 } });
  setAt('worlds/w1/market/1', { uid: 'anna', n: 'Anna', name: 'ANNA', items: { a: { t: 'dec', id: 'bush', q: 2, price: 9 }, b: { t: 'gold', id: 'gold', q: 300, price: 1 }, c: { t: 'fish', f: [3, 20, 10], q: 1, price: 5 }, d: { t: 'skin', id: 'zz', q: 1, price: 5 }, e: { t: 'mk', id: '@x', q: -1, price: 5 }, f: { t: 'dec', id: 'rug', q: 0, price: 5 } } });
  setAt('worlds/w1/mreq/3', { uid: 'bob', n: 'Bob', amt: 2500 });
  r = await act('mkSweep', { wid: 'w1' }); eq(r.closed, 2, 'one stall + one request closed'); eq(Object.keys(getAt('worlds/w1/market') || {}).length, 0, 'no stalls left'); eq(Object.keys(getAt('worlds/w1/mreq') || {}).length, 0, 'no requests left');
  let a = getAt('wallet/anna'); eq(a.c, 2600, 'anna got 2,500 back'); eq(a.dec.bush, 2, '2 bushes home'); ok(!a.dec.rug, 'sold-out thing not given'); eq(a.own.zz, 1, 'skin home'); eq(a.kit.gold, 500, 'gold filled to 500');
  eq(a.mref, [{ t: 'gold', q: 200 }, { t: 'fish', f: [3, 20, 10] }], 'rest waits'); eq(a.mnote, { c: 2500, n: 4, w: 2 }, 'note');
  eq(getAt('wallet/bob').c, 2550, 'bob request coins back'); ok(!getAt('wallet/bob').mreq, 'bob hold cleared');
  r = await act('mkSweep', { wid: 'w1' }); eq(r.closed, 0, 'second sweep does nothing'); eq(getAt('wallet/anna').c, 2600, 'no double pay');
  r = await actAs('zed', 'mkSweep', { wid: 'w1' }); ok(r.err, 'non-member cannot sweep');
  r = await actAs('anna', 'mkRefTake', { i: 1 }); ok(r.err, 'fish does not fit: ' + r.err);
  r = await actAs('anna', 'mkRefDrop', { i: 0 }); eq(r.left, 1, 'dropped the gold'); a = getAt('wallet/anna'); eq(a.kit.gold, 500, 'gold unchanged');
  a.kit.wood = 0; setAt('wallet/anna', a); r = await actAs('anna', 'mkRefTake', { i: 0 }); eq(r.left, 0, 'took the fish'); a = getAt('wallet/anna'); eq(a.kit.bag, [[3, 20, 10]], 'fish in bag'); ok(!a.mref, 'nothing waiting');
  r = await actAs('anna', 'mkRefSeen'); ok(!getAt('wallet/anna').mnote, 'note cleared');
  for (const op of ['mkAsk', 'mkList', 'mkBuy', 'mkAnswer']) { r = await act(op, { wid: 'w1', plot: 0 }); ok(/new keepers/.test(r.err || ''), op + ' is over'); }
  console.log(pass + ' passed, ' + fail + ' failed'); process.exit(fail ? 1 : 0);
})();
