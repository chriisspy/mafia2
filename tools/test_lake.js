// THE LAKE STORY'S REWARD (31 Dec 2026): node tools/test_lake.js
// functions/park.js pkMad run for real through functions/index.js `act`, with firebase stood in for by a little database in memory (as test_badges.js does; nothing leaves this computer).
// A new finisher gets exactly 20,000, somebody who had the old ending (5,000) gets exactly the other 15,000, and nobody is ever paid twice. Exit code 1 if anything fails.
const path = require('path'), Module = require('module'), FN = path.join(__dirname, '..', 'functions');
let pass = 0, fail = 0; const eq = (a, b, what) => { if (JSON.stringify(a) === JSON.stringify(b)) pass++; else { fail++; console.log('FAIL:', what, '(got', JSON.stringify(a) + ', want', JSON.stringify(b) + ')'); } };
const DB = { root: {} }, parts = p => String(p || '').split('/').filter(Boolean), clone = v => v == null ? null : JSON.parse(JSON.stringify(v));
const getAt = p => { let o = DB.root; for (const k of parts(p)) { if (o == null || typeof o !== 'object') return null; o = o[k]; } return o === undefined ? null : o; };
const setAt = (p, v) => { const ks = parts(p); let o = DB.root; for (const k of ks.slice(0, -1)) { if (o[k] == null || typeof o[k] !== 'object') o[k] = {}; o = o[k]; } if (v == null) delete o[ks[ks.length - 1]]; else o[ks[ks.length - 1]] = v; };
const snap = v => ({ exists: () => v != null, val: () => clone(v), child: k => snap(v && typeof v === 'object' ? v[k] : null) }); let pushN = 0;
const ref = p => ({ get: async () => snap(getAt(p)), set: async v => setAt(p, clone(v)), remove: async () => setAt(p, null), update: async o => { for (const [k, v] of Object.entries(o)) setAt(p + '/' + k, clone(v)); },
  child: k => ref(p + '/' + k), push: v => { const k = 'k' + (++pushN); if (v !== undefined) setAt(p + '/' + k, clone(v)); return { key: k, ...ref(p + '/' + k) }; },
  transaction: async fn => { const r = fn(clone(getAt(p))); if (r === undefined) return { committed: false, snapshot: snap(getAt(p)) }; setAt(p, clone(r)); return { committed: true, snapshot: snap(getAt(p)) }; }, on() {}, off() {}, orderByChild() { return this; }, limitToLast() { return this; }, key: parts(p).pop() });
class HttpsError extends Error { constructor(code, m) { super(m); this.code = code; } }
const fakes = { 'firebase-admin': { initializeApp() {}, database: () => ({ ref }), auth: () => ({ getUserByEmail: async () => { throw new Error('no'); } }) }, 'firebase-functions/v2/https': { onCall: (o, f) => f, onRequest: (o, f) => f, HttpsError }, 'firebase-functions/params': { defineSecret: () => ({ value: () => '' }) } };
const load0 = Module._load; Module._load = function (req) { return fakes[req] || load0.apply(this, arguments); };
const IDX = require(path.join(FN, 'index.js')), DEV = 'devdevdev1';
const act = async (uid, s) => { try { return await IDX.act({ auth: { uid, token: { firebase: { sign_in_provider: 'google.com' } } }, data: { op: 'pkMad', dev: DEV, s } }); } catch (e) { return { err: e.message }; } };
const setW = (uid, w) => { setAt('wallet/' + uid, Object.assign({ c: 1000, own: {}, day: {}, fl: {}, paid: {}, ts: 1, born: 1 }, w)); setAt('device/' + uid, { id: DEV }); }, W = uid => getAt('wallet/' + uid);

(async () => {
  // somebody new, from the first step to the last
  setW('new', {}); for (let s = 1; s <= 13; s++) { const r = await act('new', s); eq([r.s, r.got, r.err], [s, undefined, undefined], 'new: step ' + s + ' pays nothing'); }
  eq(W('new').c, 1000, 'new: no coins before the last step');
  let r = await act('new', 14); eq(r.got, 20000, 'new: the last step says 20,000'); eq([W('new').c, W('new').pets && W('new').pets.duck, W('new').madn], [21000, 1, 1], 'new: exactly 20,000 and the duck');
  for (const s of [14, 13, 12, 1, 14]) { r = await act('new', s); eq(r.got, undefined, 'new: step ' + s + ' again pays nothing'); } eq(W('new').c, 21000, 'new: still 20,000 more, not a coin over');
  for (const s of [15, 0, -1, 14.5, '14', null]) { r = await act('new', s); eq(!!r.err, true, 'new: step ' + s + ' is refused'); } eq(W('new').c, 21000, 'new: and pays nothing');

  // somebody who had the old ending: at 12, 5,000 paid then
  setW('old', { c: 6000, mad: 12 }); r = await act('old', 14); eq(!!r.err, true, 'old: cannot jump to the end'); r = await act('old', 13); eq(!!r.err, true, 'old: nor past the reunion');
  for (const s of [12, 13]) { r = await act('old', s); eq([r.s, r.got, r.err], [s, undefined, undefined], 'old: step ' + s); } eq(W('old').madn, 2, 'old: remembered as one who had the 5,000');
  r = await act('old', 14); eq(r.got, 15000, 'old: the last step says 15,000'); eq([W('old').c, W('old').pets && W('old').pets.duck], [21000, 1], 'old: exactly the other 15,000 (20,000 in all) and the duck');
  for (const s of [14, 12, 13, 14]) { r = await act('old', s); eq(r.got, undefined, 'old: step ' + s + ' again pays nothing'); } eq(W('old').c, 21000, 'old: still 21,000');

  // no skipping
  setW('skip', { mad: 3 }); r = await act('skip', 14); eq([!!r.err, W('skip').c, W('skip').mad], [true, 1000, 3], 'skip: from 3 to 14 is refused');
  console.log(pass + ' passed, ' + fail + ' failed'); process.exit(fail ? 1 : 0);
})();
