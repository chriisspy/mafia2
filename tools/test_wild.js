// CREATURE PARTS (31 Dec 2026) tests: node tools/test_wild.js
// What a creature leaves behind (functions/wild.js wkill) and carrying it (functions/inv.js), run for real through functions/index.js `act`, with firebase stood in for by a little database in memory (as
// tools/test_arms.js; nothing leaves this computer). Exit code 1 if anything fails.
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

const WI = require(path.join(FN, 'wild.js')), INV = require(path.join(FN, 'inv.js')), IDX = require(path.join(FN, 'index.js')), { PARTS, KINDS, MOON, roll } = WI;
const UID = 'smith', FOREST = 107, MINE = 105;
const act = async (op, d) => { try { return await IDX.act({ auth: { uid: UID, token: { firebase: { sign_in_provider: 'google.com' } } }, data: { op, dev: 'devdevdev1', ...(d || {}) } }); } catch (e) { return { err: e.message }; } };
const W = () => getAt('wallet/' + UID), K = () => W().kit;
const setW = o => setAt('wallet/' + UID, Object.assign({ c: 100, own: {}, kit: { rods: { twig: 1 }, bait: 5, bag: [], pick: 9 }, day: {}, fl: {}, dr: { b: 0, t: 0 }, paid: {}, ts: 1, q: { s: 3 }, mine: { lv: 7, t: Date.now(), g: 0, v: 2 } }, clone(o) || {}));
const luck = async (v, f) => { const r0 = Math.random; const L = Array.isArray(v) ? v.slice() : null; Math.random = () => L ? (L.length ? L.shift() : r0()) : v; try { return await f(); } finally { Math.random = r0; } };
const real = Date.now; let skew = 0; Date.now = () => real() + skew;

(async () => {
  /* ---------- 1. every kind leaves its own thing, where it lives ---------- */
  const first = { mite: 'shell', bat: 'wing', hatch: 'silk', crawl: 'eye', worm: 'fang', guard: 'core', hound: 'thorn', spore: 'spore', moth: 'dust', stump: 'heart' };
  eq(Object.keys(KINDS).sort(), Object.keys(first).sort(), 'the kinds');
  for (const k in KINDS) { const M = KINDS[k].lv; setW(M ? { mine: { lv: M[0], t: 1, g: 0, v: 2 } } : {}); const r = await luck(M ? .001 : MOON + .001, () => act('wkill', { k, loc: M ? MINE : FOREST, x: 100.4, y: 50, wd: 'w1' }));
    ok(r && r.id && r.drop && r.drop.k === 'pt_' + first[k] && r.drop.n === 1, k + ' leaves ' + first[k] + ' ' + JSON.stringify(r)); eq((W().drop || {})[r.id], r.drop, k + ': it lies in the wallet'); eq([r.drop.x, r.drop.y, r.drop.wd], [100, 50, 'w1'], k + ': where');
    const p = await act('invPick', { id: r.id }); eq([p.got, p.left, p.first], [1, 0, 1], k + ': picked up, the first one'); eq(K().pt[first[k]], 1, k + ': in the backpack'); ok(!(W().drop || {})[r.id], k + ': gone from the ground'); }
  { setW({}); const r = await luck(.0001, () => act('wkill', { k: 'spore', loc: FOREST, x: 1, y: 1 })); eq(r.drop && r.drop.k, 'pt_mooneye', 'the Moon Eye'); }
  { setW({}); const r = await luck([.9, .1, .99], () => act('wkill', { k: 'stump', loc: FOREST, x: 1, y: 1 })); eq(r.drop && [r.drop.k, r.drop.n], ['pt_thorn', 4], 'the Old Stump without its heart: thorns'); }
  /* ---------- 2. the wrong place, or nothing real: quietly nothing ---------- */
  const none = async (what, o, d, l = .003001) => { setW(o); const a = clone(W()); const r = await luck(l, () => act('wkill', d)); eq(r, {}, what + ': nothing'); ok(!W().drop && !W().wk && !K().pt && W().c === a.c, what + ': nothing kept'); };
  const F = { loc: FOREST, x: 1, y: 1 };
  await none('a hound in the mine', {}, { k: 'hound', loc: MINE, x: 1, y: 1 }); await none('a hound before the forest is found', { q: { s: 1 } }, { k: 'hound', ...F }); await none('no quest at all', { q: null }, { k: 'hound', ...F });
  await none('a mite on level 9', { mine: { lv: 9, v: 2 } }, { k: 'mite', loc: MINE, x: 1, y: 1 }); await none('a mite on level 4', { mine: { lv: 4, v: 2 } }, { k: 'mite', loc: MINE, x: 1, y: 1 }); await none('a worm on level 15', { mine: { lv: 15, v: 2 } }, { k: 'worm', loc: MINE, x: 1, y: 1 }); await none('never in the mine', { mine: null }, { k: 'bat', loc: MINE, x: 1, y: 1 }); await none('a bat in the forest', {}, { k: 'bat', ...F });
  for (const k of ['king', '', null, undefined, 'constructor', '__proto__', 'toString', {}, [], 5]) await none('kind ' + String(JSON.stringify(k)), {}, { k, ...F });
  for (const x of [NaN, null, undefined, 'abc', {}, Infinity]) await none('x ' + String(x), {}, { k: 'hound', loc: FOREST, x, y: 1 });
  { setW({}); const r = await luck(MOON + .001, () => act('wkill', { k: 'hound', loc: FOREST, x: 1e9, y: -1e9, wd: '../a/b$c'.repeat(20), drop: { k: 'pt_mooneye', n: 99 }, n: 99, got: 'mooneye' })); eq([r.drop.k, r.drop.n, r.drop.x, r.drop.y, /^[-\w]{0,40}$/.test(r.drop.wd)], ['pt_thorn', 1, 20000, -20000, true], 'what the phone says about the thing is not listened to'); }
  { setW({}); const r = await act('wkill'); ok(r && !r.id, 'no words at all'); }
  /* ---------- 3. too fast ---------- */
  { setW({}); let n = 0; for (let i = 0; i < 12; i++) if ((await luck(.1, () => act('wkill', { k: 'hound', ...F }))).id) n++; eq(n, 3, 'twelve at once: three count'); skew += 1000; ok((await luck(.1, () => act('wkill', { k: 'hound', ...F }))).id, 'a second later one more'); ok(!(await luck(.1, () => act('wkill', { k: 'hound', ...F }))).id, 'and no more than that'); }
  { setW({}); const a = await luck(.01, () => act('wkill', { k: 'stump', ...F })); skew += 60000; const b = await luck(.01, () => act('wkill', { k: 'stump', ...F })); skew += 60000; const c = await luck(.01, () => act('wkill', { k: 'stump', ...F })); eq([!!a.id, !!b.id, !!c.id], [true, false, true], 'the Old Stump: not twice within 100 seconds'); }
  /* ---------- 4. the top of a day ---------- */
  for (const [k, top] of [['hound', 40], ['stump', 8], ['mite', 60]]) { setW({}); skew = 0; let n = 0; const day0 = new Date(); for (let i = 0; i < top + 5; i++) { const w = clone(W()); if (w.wk) { w.wk.g = 0; w.wk.s = 0; } delete w.drop; setAt('wallet/' + UID, w); if ((await luck(.01, () => act('wkill', { k, loc: k === 'mite' ? MINE : FOREST, x: 1, y: 1 }))).id) n++; } eq(n, top, k + ': the top of a day'); if (k === 'hound') { ok((await luck(.01, () => act('wkill', { k: 'spore', ...F }))).id || W().wk.g > 0, 'another kind still counts'); const w = clone(W()); w.wk.d = '2020-01-01'; w.wk.g = 0; setAt('wallet/' + UID, w); ok((await luck(.01, () => act('wkill', { k, ...F }))).id, 'tomorrow it starts again'); } }
  /* ---------- 5. too much on the ground ---------- */
  { const drop = {}; for (let i = 0; i < 40; i++) drop['d' + i] = { k: 'stone', n: 1, wd: '', loc: 1, x: 1, y: 1, t: Date.now() }; setW({ drop }); eq(await luck(.01, () => act('wkill', { k: 'hound', ...F })), {}, 'forty things on the ground: nothing more'); }
  /* ---------- 6. the backpack ---------- */
  { const lay = (k, n) => ({ zz: { k, n, wd: '', loc: FOREST, x: 1, y: 1, t: Date.now() } }), full = { rods: { twig: 1 }, bait: 5, bag: [], pick: 9, stone: 32 * 16 };
    setW({ kit: full, drop: lay('pt_eye', 1) }); let r = await act('invPick', { id: 'zz' }); eq(r.err, 'Backpack full.', 'full: it is not picked up'); eq((W().drop.zz || {}).n, 1, 'full: it stays there'); ok(!K().pt || !K().pt.eye, 'full: nothing in the backpack');
    setW({ kit: { ...full, stone: 32 * 15, pt: { eye: 30 } }, drop: lay('pt_eye', 5) }); r = await act('invPick', { id: 'zz' }); eq([r.got, r.left, r.first], [2, 3, undefined], 'only two fit on the pile of 32'); eq([K().pt.eye, W().drop.zz.n], [32, 3], 'the rest stays'); r = await act('invPick', { id: 'zz' }); eq(r.err, 'Backpack full.', 'and no more');
    setW({ kit: { ...full, stone: 0, pt: { eye: 33, heart: 1 } } }); eq(INV.used(W()), 3, '33 eyes and a heart: three slots');
    r = await act('invDrop', { k: 'pt_eye', n: 5, loc: FOREST, x: 5, y: 6, wd: '' }); ok(r.id && r.drop.k === 'pt_eye' && r.drop.n === 5, 'dropped'); eq(K().pt.eye, 28, 'and gone from the backpack'); r = await act('invPick', { id: r.id }); eq([r.got, r.first, K().pt.eye], [5, undefined, 33], 'picked up again: not a first one');
    r = await act('invDestroy', { k: 'pt_heart', n: 1 }); ok(!r.err, 'destroyed'); eq(K().pt.heart | 0, 0, 'gone'); r = await act('invDrop', { k: 'pt_heart', n: 1, loc: FOREST, x: 1, y: 1 }); ok(r.err, 'what you have not got cannot be dropped');
    for (const k of ['pt_gold', 'pt_', 'pt_constructor', 'pt', 'pt_eye ']) { r = await act('invDrop', { k, n: 1, loc: FOREST, x: 1, y: 1 }); ok(r.err, 'dropping ' + k + ': refused'); } for (const n of [0, -3, 1e9, NaN, 'x']) { const a = K().pt.eye; r = await act('invDrop', { k: 'pt_eye', n, loc: FOREST, x: 1, y: 1 }); ok(r.err && K().pt.eye === a, 'dropping ' + n + ': refused'); } }
  /* ---------- 7. the chances, over 100,000 kills each ---------- */
  const N = 100000, line = []; for (const k in KINDS) { const c = {}, KD = KINDS[k]; let nn = 0; for (let i = 0; i < N; i++) { const g = roll(k); if (!g) continue; c[g[0]] = (c[g[0]] || 0) + 1; if (KD.else && KD.else[0].includes(g[0])) { nn++; ok(g[1] >= 2 && g[1] <= 4 || !(fail < 5), 'stump: 2 to 4'); } else if (g[1] !== 1) ok(false, k + ': one at a time'); }
    const want = Object.fromEntries(KD.leaves); if (!KD.lv) want.mooneye = MOON; if (KD.else) for (const q of KD.else[0]) want[q] = (1 - MOON - KD.leaves.reduce((a, q) => a + q[1], 0)) / KD.else[0].length;
    for (const id of new Set([...Object.keys(c), ...Object.keys(want)])) { const p = want[id] || 0, got = (c[id] || 0) / N, e = 4.5 * Math.sqrt(p * (1 - p) / N); ok(p > 0 && Math.abs(got - p) <= e, k + ' ' + id + ': ' + got + ' wanted ' + p); line.push(k + ' ' + id + ' ' + (got * 100).toFixed(2) + '% (' + +(p * 100).toFixed(2) + ')'); } }
  console.log(line.join(' | '));
  /* ---------- 8. the phone's table is the same one ---------- */
  { const P = fs.readFileSync(path.join(__dirname, '..', 'wildparts.js'), 'utf8'); for (const id in PARTS) { const m = new RegExp(id + ": \\{name: '([^']+)', many: '[^']+', rar: '([^']+)', worth: null\\}").exec(P); eq(m && [m[1], m[2]], [PARTS[id].name, PARTS[id].rar], 'the phone knows ' + id); ok(PARTS[id].worth === null, id + ': no price'); ok(INV.STACK ? INV.STACK['pt_' + id] === 32 : true, id + ': 32 a slot'); } }
  console.log(pass + ' passed, ' + fail + ' failed' + (again ? ', ' + again + ' writes run again' : '')); process.exit(fail ? 1 : 0);
})();
