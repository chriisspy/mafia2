// THE ARMORY (31 Dec 2026) tests: node tools/test_arms.js
// Every armory op run for real through functions/index.js `act`, with firebase stood in for by a little database in memory (as tools/test_mine.js; nothing
// leaves this computer). Its transactions behave like the real one: a first guess with nothing in it, and a write that lost a race runs again. Exit code 1 if anything fails.
const path = require('path'), fs = require('fs'), Module = require('module');
const FN = path.join(__dirname, '..', 'functions');
let pass = 0, fail = 0;
const ok = (c, what) => { if (c) pass++; else { fail++; console.log('FAIL:', what); } };
const eq = (a, b, what) => ok(JSON.stringify(a) === JSON.stringify(b), what + ' (got ' + JSON.stringify(a) + ', want ' + JSON.stringify(b) + ')');

const DB = { root: {} };
const parts = p => String(p || '').split('/').filter(Boolean);
const getAt = p => { let o = DB.root; for (const k of parts(p)) { if (o == null || typeof o !== 'object') return null; o = o[k]; } return o === undefined ? null : o; };
const setAt = (p, v) => { const ks = parts(p); if (!ks.length) { DB.root = v || {}; return; } let o = DB.root; for (const k of ks.slice(0, -1)) { if (o[k] == null || typeof o[k] !== 'object') o[k] = {}; o = o[k]; } if (v == null) delete o[ks[ks.length - 1]]; else o[ks[ks.length - 1]] = v; };
const clone = v => v == null ? null : JSON.parse(JSON.stringify(v)), tick = () => new Promise(r => setTimeout(r, 1));
const snap = v => ({ exists: () => v != null, val: () => clone(v), child: k => snap(v && typeof v === 'object' ? v[k] : null) });
let pushN = 0, again = 0;
const ref = p => ({
  get: async () => snap(getAt(p)), set: async v => setAt(p, clone(v)), remove: async () => setAt(p, null),
  update: async o => { for (const [k, v] of Object.entries(o)) setAt(p + '/' + k, clone(v)); },
  child: k => ref(p + '/' + k), push: v => { const k = 'k' + (++pushN); if (v !== undefined) setAt(p + '/' + k, clone(v)); return Object.assign(Promise.resolve(), { key: k }); },
  transaction: async fn => { fn(null); for (;;) { const was = JSON.stringify(getAt(p)), r = fn(clone(getAt(p))); if (r === undefined) return { committed: false, snapshot: snap(getAt(p)) }; await tick(); if (JSON.stringify(getAt(p)) !== was) { again++; continue; } setAt(p, clone(r)); return { committed: true, snapshot: snap(getAt(p)) }; } },
  on() {}, off() {}, orderByChild() { return this; }, limitToLast() { return this; }, key: parts(p).pop(),
});
const admin = { initializeApp() {}, database: () => ({ ref }), auth: () => ({ getUserByEmail: async () => { throw new Error('no'); } }) };
class HttpsError extends Error { constructor(code, m) { super(m); this.code = code; } }
const fakes = { 'firebase-admin': admin, 'firebase-functions/v2/https': { onCall: (o, f) => f, onRequest: (o, f) => f, HttpsError }, 'firebase-functions/params': { defineSecret: () => ({ value: () => '' }) } };
const load0 = Module._load; Module._load = function (req) { return fakes[req] || load0.apply(this, arguments); };

const AR = require(path.join(FN, 'arms.js')).AR, MR = require(path.join(FN, 'mine.js')).MR, IDX = require(path.join(FN, 'index.js'));
const UID = 'smith';
const act = async (op, d) => { try { return await IDX.act({ auth: { uid: UID, token: { firebase: { sign_in_provider: 'google.com' } } }, data: { op, dev: 'devdevdev1', ...(d || {}) } }); } catch (e) { return { err: e.message }; } };
const W = () => getAt('wallet/' + UID), K = () => W().kit;
const RICH = { obs: 50, emb: 50, moss: 50, steel: 50, king: 50 };
const setW = (c, kit) => setAt('wallet/' + UID, { c, own: {}, kit: Object.assign({ rods: { twig: 1 }, bait: 5, bag: [], pick: 9 }, clone(kit) || {}), day: {}, fl: {}, dr: { b: 0, t: 0 }, paid: {}, ts: 1, born: 1 });
const same = async (what, op, d, msg) => { const a = clone(W()); delete a.ts; const r = await act(op, d); const b = clone(W()); delete b.ts; ok(r.err && (!msg || r.err === msg), what + ': refused (' + JSON.stringify(r) + ')'); eq([b.c, b.kit], [a.c, a.kit], what + ': nothing taken'); };

(async () => {
  /* ---------- 1. every shelf bought in order: the exact coins and ores ---------- */
  for (const k of ['sw', 'bw', 'arm']) { setW(200000, { or: RICH }); let c = 200000; const or = { ...RICH };
    for (let t = 1; t < AR[k].length; t++) { const P = AR[k][t]; const r = await act('armbuy', { k, t }); c -= P.price; for (const o in P.need || {}) or[o] -= P.need[o];
      ok(!r.err && r.t === t, k + ' ' + t + ' bought (' + (r.err || '') + ')'); eq([W().c, K()[k], K().or], [c, t, or], k + ' ' + t + ': the price and the ores, once'); if (k !== 'arm') eq(K().hd, k === 'sw' ? 'sword' : 'bow', k + ' ' + t + ': in the hand'); }
    await same(k + ' past the last', 'armbuy', { k, t: AR[k].length }); }
  for (let t = 2; t < AR.bw.length; t++) ok(AR.bw[t].range > AR.bw[t - 1].range + 7, 'bow ' + t + ' shoots clearly further than the one before');
  /* ---------- 2. skipping ---------- */
  for (const k of ['sw', 'bw', 'arm']) { setW(200000, { or: RICH }); for (let t = 2; t < AR[k].length; t++) await same(k + ' ' + t + ' first', 'armbuy', { k, t }, 'Get the one before it first.'); }
  /* ---------- 3. one coin short, one ore short, exactly enough ---------- */
  for (const k of ['sw', 'bw', 'arm']) for (let t = 1; t < AR[k].length; t++) { const P = AR[k][t];
    setW(P.price - 1, { or: RICH, [k]: t - 1 }); await same(k + ' ' + t + ' one coin short', 'armbuy', { k, t });
    for (const o in P.need || {}) { setW(200000, { or: { ...P.need, [o]: P.need[o] - 1 }, [k]: t - 1 }); await same(k + ' ' + t + ' one ' + o + ' short', 'armbuy', { k, t }, 'You need more ore for that one.'); }
    if (P.need) { setW(200000, { [k]: t - 1 }); await same(k + ' ' + t + ' no ore at all', 'armbuy', { k, t }, 'You need more ore for that one.'); }
    setW(P.price, { or: P.need || {}, [k]: t - 1 }); const r = await act('armbuy', { k, t }); eq([r.err, W().c, K()[k]], [undefined, 0, t], k + ' ' + t + ' with exactly enough'); ok(Object.values(K().or || {}).every(n => n === 0), k + ' ' + t + ': the ores are down to nothing'); }
  /* ---------- 4. twice, and two at the same moment ---------- */
  setW(50000, { or: RICH }); await act('armbuy', { k: 'sw', t: 1 }); { const r = await act('armbuy', { k: 'sw', t: 1 }); eq([r.err, r.had, W().c, K().sw], [undefined, 1, 48500, 1], 'the same again: nothing taken'); }
  setW(50000, { or: RICH }); again = 0; { const L = await Promise.all([1, 2, 3].map(() => act('armbuy', { k: 'bw', t: 1 }))); eq([W().c, K().bw, L.filter(r => r.had).length], [48500, 1, 2], 'three taps at the same moment: one bow, one price'); ok(again > 0, '...and they did race'); }
  setW(3500, {}); { const L = await Promise.all([act('armbuy', { k: 'sw', t: 1 }), act('armbuy', { k: 'arm', t: 1 }), act('armbuy', { k: 'bw', t: 1 })]); ok(W().c >= 0 && L.filter(r => r.err).length === 1, 'three different things at once, coins for two: two (' + W().c + ')'); eq(3500 - W().c, (K().sw ? 1500 : 0) + (K().bw ? 1500 : 0) + (K().arm ? 2000 : 0), '...paid for exactly what was given'); }
  setW(90000, { or: { emb: 6 }, sw: 2 }); { await Promise.all([act('armbuy', { k: 'sw', t: 3 }), act('armbuy', { k: 'sw', t: 3 })]); eq([W().c, K().sw, K().or.emb], [78000, 3, 0], 'the ember sword twice at once: 6 ember ore, once'); }
  /* ---------- 5. bad input ---------- */
  setW(200000, { or: RICH });
  for (const d of [{}, { k: 'sw' }, { t: 1 }, { k: 'sw', t: 0 }, { k: 'sw', t: -1 }, { k: 'sw', t: 1.5 }, { k: 'sw', t: '1' }, { k: 'sw', t: NaN }, { k: 'sw', t: null }, { k: 'sw', t: [1] }, { k: 'sw', t: 'length' }, { k: '__proto__', t: 1 }, { k: 'constructor', t: 1 }, { k: ['sw'], t: 9 }, { k: 'gold', t: 1 }, { k: 'arm', t: 99 }])
    await same('bad: ' + JSON.stringify(d), 'armbuy', d, 'No such thing.');
  setW(200000, { or: 'x', sw: 'cat' }); { const r = await act('armbuy', { k: 'sw', t: 1 }); ok(!r.err && K().sw === 1, 'a broken purse is read as nothing'); }
  /* ---------- 6. the hand ---------- */
  setW(5000, {}); await same('a sword he does not have', 'armhand', { h: 'sword' }); await same('a bow he does not have', 'armhand', { h: 'bow' }); for (const h of [undefined, '', 'axe', 1, '__proto__']) await same('hand ' + h, 'armhand', { h }, 'No such thing.');
  await act('armbuy', { k: 'sw', t: 1 }); await act('armbuy', { k: 'bw', t: 1 }); for (const h of ['pick', 'sword', 'bow']) { const r = await act('armhand', { h }); eq([r.hd, K().hd, W().c], [h, h, 2000], 'hand: ' + h); }
  { const L = await Promise.all(['sword', 'pick', 'bow', 'sword'].map(h => act('armhand', { h }))); ok(L.every(r => !r.err) && ['pick', 'sword', 'bow'].includes(K().hd), 'swapping fast from two phones: still one hand'); }
  /* ---------- 7. the vest at the camp, the plate here, and the other way round ---------- */
  const camp = () => { const w = W(); w.mine = { v: 2, lv: MR.camp.lv, t: Date.now(), g: 0 }; setAt('wallet/' + UID, w); };
  eq([AR.arm[1].price, AR.arm[2].price], [MR.camp.arm.vest, MR.camp.arm.plate], 'the camp and the armorer ask the same');
  setW(50000, { or: RICH }); camp(); { const r = await act('campbuy', { id: 'vest' }); eq([r.err, K().arm], [undefined, 1], 'the vest at the camp'); }
  { const r = await act('armbuy', { k: 'arm', t: 1 }); eq([r.had, W().c], [1, 48000], '...is had here too'); } { const r = await act('armbuy', { k: 'arm', t: 2 }); eq([r.err, K().arm, W().c], [undefined, 2, 40000], '...then the plate here'); }
  camp(); await same('...and the plate again at the camp', 'campbuy', { id: 'plate' }, 'You have that already.'); { const r = await act('armbuy', { k: 'arm', t: 3 }); eq([r.err, K().arm, W().c], [undefined, 3, 18000], '...then the mail'); } camp(); await same('the vest at the camp with the mail on', 'campbuy', { id: 'vest' }, 'You have that already.');
  setW(50000, {}); await act('armbuy', { k: 'arm', t: 1 }); camp(); { const r = await act('campbuy', { id: 'plate' }); eq([r.err, K().arm, W().c], [undefined, 2, 40000], 'the vest here, then the plate at the camp'); } { const r = await act('armbuy', { k: 'arm', t: 2 }); eq([r.had, W().c], [1, 40000], '...is had here too'); }
  setW(50000, {}); camp(); { const L = await Promise.all([act('campbuy', { id: 'vest' }), act('armbuy', { k: 'arm', t: 1 })]); eq([W().c, K().arm], [48000, 1], 'the vest in both places at the same moment: one price (' + JSON.stringify(L) + ')'); }
  /* ---------- 8. the pickaxes and the swords take from the same ores ---------- */
  setW(200000, { pick: 8, sw: 4, or: { king: 3 } }); { const n = MR.picks[9].need.king; await Promise.all([act('armbuy', { k: 'sw', t: 5 }), act('mpick', { id: MR.picks[9].id })]); ok(K().or.king >= 0 && K().or.king === 3 - (K().sw === 5 ? 2 : 0) - (K().pick === 9 ? n : 0), 'the Kingstone sword and pickaxe at once from 3 Kingstone (the pickaxe asks ' + n + '): never below nothing'); }
  /* ---------- 9. the phone's table is the same one ---------- */
  { const f = path.join(__dirname, '..', 'arms.js'); if (!fs.existsSync(f)) ok(false, 'arms.js is there'); else { const s = fs.readFileSync(f, 'utf8'), a = s.indexOf('const AR = {'), b = s.indexOf('\n};', a); let q = null; try { q = new Function(s.slice(a, b + 3) + 'return AR;')(); } catch (e) {} eq(q, AR, 'arms.js has the same table'); } }
  console.log(pass + ' passed, ' + fail + ' failed'); process.exit(fail ? 1 : 0);
})();
