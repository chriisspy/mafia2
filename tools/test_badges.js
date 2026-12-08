// THE QUEST BADGES' tests (4 Dec 2026): node tools/test_badges.js
// functions/badges.js run for real through functions/index.js `act`, with firebase stood in for by a little database in memory (nothing leaves
// this computer). The badges on lb/{uid}/bg must only ever say what the wallet says. Exit code 1 if anything fails.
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

const IDX = require(path.join(FN, 'index.js'));
const B = require(path.join(FN, 'badges.js'));
let UID = 'tester'; const DEV = 'devdevdev1';
const act = async (op, d, uid) => { try { return await IDX.act({ auth: { uid: uid || UID, token: { firebase: { sign_in_provider: 'google.com' } } }, data: { op, dev: DEV, ...(d || {}) } }); } catch (e) { return { err: e.message }; } };
const setW = (uid, w) => { setAt('wallet/' + uid, Object.assign({ c: 1000, own: {}, kit: { rods: { twig: 1 }, bait: 5, bag: [] }, day: {}, fl: {}, dr: { b: 0, t: 0 }, paid: {}, ts: 1, born: 1 }, w)); setAt('device/' + uid, { id: DEV }); };
const BG = uid => getAt('lb/' + uid + '/bg');

(async () => {
  eq(B.from(0, 0), null, 'nothing finished: no badges');
  eq(B.from(6, 13), null, 'one step short of each: no badges');
  eq(B.from(7, 0), { g: 1 }, 'Glimmerkin done');
  eq(B.from(0, 14), { b: 1 }, 'Blight done');
  eq(B.from(7, 14), { g: 1, b: 1 }, 'both');

  // the backfill op: none, one, both
  setW('none', {}); await act('badges', {}, 'none'); eq(BG('none'), null, 'backfill: a new player gets none');
  setW('glim', { q: { s: 7 } }); await act('badges', {}, 'glim'); eq(BG('glim'), { g: 1 }, 'backfill: finished the hunt before badges existed');
  setW('both', { q: { s: 7 }, pq: 14 }); await act('badges', {}, 'both'); eq(BG('both'), { g: 1, b: 1 }, 'backfill: both');
  // the phone cannot ask for one it has not earned
  setW('cheat', { q: { s: 3 }, pq: 9 }); setAt('lb/cheat/bg', { g: 1, b: 1 });
  await act('badges', { bg: { g: 1, b: 1 }, g: 1, b: 1 }, 'cheat'); eq(BG('cheat'), null, 'a faked card is wiped back to the truth; what the phone sends is ignored');
  // the card's other numbers are left alone
  setAt('lb/glim/e', 500); setAt('lb/glim/n', 'pip_fan'); await act('badges', {}, 'glim'); eq([getAt('lb/glim/e'), getAt('lb/glim/n')], [500, 'pip_fan'], 'the rest of the card is untouched');

  // the King's reward writes the Glimmerkin badge
  setW('king', { q: { s: 6 } });
  ok((await act('qking', { at: 1 }, 'king')).err, 'qking from the wrong place is refused');
  eq(BG('king'), null, '...and gives no badge');
  const r = await act('qking', { at: 109 }, 'king'); ok(!r.err && r.got, 'qking at the throne: step 7 (' + JSON.stringify(r) + ')');
  eq(BG('king'), { g: 1 }, 'qking writes the Glimmerkin badge');

  // beating Blight writes the Blight badge, next to the Glimmerkin one
  setW('king', Object.assign(getAt('wallet/king'), { pq: 13, bl: { t: Date.now() - 100000 } }));
  ok((await act('blWin', {}, 'king')).s === 14, 'blWin: pq 14');
  eq(BG('king'), { g: 1, b: 1 }, 'blWin adds the Blight badge');
  // too quick a win: refused, no badge
  setW('quick', { pq: 13, bl: { t: Date.now() - 1000 } });
  ok((await act('blWin', {}, 'quick')).err, 'a far too quick win is refused'); eq(BG('quick'), null, '...and gives no badge');
  // pqLoot (the safety net) also brings the card up to date
  setW('loot', { pq: 14 }); await act('pqLoot', {}, 'loot'); eq(BG('loot'), { b: 1 }, 'pqLoot writes the Blight badge');

  // SHOW OR HIDE (8 Dec): op badgeShow {on}. Hidden = h: 1 on the card beside the badges, kept in the wallet (bh)
  eq(B.from(7, 14, 1), { g: 1, b: 1, h: 1 }, 'hidden: the card says so');
  eq(B.from(0, 0, 1), null, 'hidden with no badges: no card');
  setW('shy', { q: { s: 7 }, pq: 14 }); await act('badges', {}, 'shy');
  let r2 = await act('badgeShow', { on: false }, 'shy');
  eq([r2.bh, BG('shy'), getAt('wallet/shy/bh')], [1, { g: 1, b: 1, h: 1 }, 1], 'badgeShow off: hidden on the card, kept in the wallet');
  await act('badges', {}, 'shy'); eq(BG('shy'), { g: 1, b: 1, h: 1 }, 'the backfill keeps it hidden');
  setAt('wallet/shy/pq', 13); await act('badges', {}, 'shy'); eq(BG('shy'), { g: 1, h: 1 }, 'still hidden with one badge');
  setAt('wallet/shy/pq', 14);
  r2 = await act('badgeShow', { on: true }, 'shy');
  eq([r2.bh, BG('shy'), getAt('wallet/shy/bh')], [0, { g: 1, b: 1 }, null], 'badgeShow on: shown again, the wallet flag gone');
  ok((await act('badgeShow', { on: 'no' }, 'shy')).err, 'badgeShow with a bad choice is refused');
  ok((await act('badgeShow', {}, 'shy')).err, 'badgeShow with no choice is refused');
  eq(BG('shy'), { g: 1, b: 1 }, '...and changes nothing');
  setW('shy2', {}); await act('badgeShow', { on: false }, 'shy2'); eq(BG('shy2'), null, 'hiding with no badges: still no card');
  setAt('wallet/shy2/q', { s: 6 }); await act('qking', { at: 109 }, 'shy2'); eq(BG('shy2'), { g: 1, h: 1 }, 'a badge earned while hidden arrives hidden');
  setW('king2', { q: { s: 6 } }); setAt('wallet/king2/bh', 1); await act('qking', { at: 109 }, 'king2'); eq(BG('king2'), { g: 1, h: 1 }, 'qking keeps a hidden choice');

  console.log(`${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
