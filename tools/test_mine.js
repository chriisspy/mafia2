// THE MINE THAT STAYS THE SAME (8 Dec 2026) tests: node tools/test_mine.js
// Every mine op run for real through functions/index.js `act`, with firebase stood in for by a little database in memory (nothing leaves this
// computer) and a clock the test moves by hand. Exit code 1 if anything fails.
const path = require('path'), Module = require('module');
const FN = path.join(__dirname, '..', 'functions');
let pass = 0, fail = 0;
const ok = (c, what) => { if (c) pass++; else { fail++; console.log('FAIL:', what); } };
const eq = (a, b, what) => ok(JSON.stringify(a) === JSON.stringify(b), what + ' (got ' + JSON.stringify(a) + ', want ' + JSON.stringify(b) + ')');

/* ---------- a database in memory (as tools/test_inv.js) ---------- */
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
  child: k => ref(p + '/' + k), push: v => { const k = 'k' + (++pushN); if (v !== undefined) setAt(p + '/' + k, clone(v)); return Object.assign(Promise.resolve(), { key: k }); },
  transaction: async fn => { const r = fn(clone(getAt(p))); if (r === undefined) return { committed: false, snapshot: snap(getAt(p)) }; setAt(p, clone(r)); return { committed: true, snapshot: snap(getAt(p)) }; },
  on() {}, off() {}, orderByChild() { return this; }, limitToLast() { return this; }, key: parts(p).pop(),
});
const admin = { initializeApp() {}, database: () => ({ ref }), auth: () => ({ getUserByEmail: async () => { throw new Error('no'); } }) };
class HttpsError extends Error { constructor(code, m) { super(m); this.code = code; } }
const fakes = { 'firebase-admin': admin, 'firebase-functions/v2/https': { onCall: (o, f) => f, onRequest: (o, f) => f, HttpsError }, 'firebase-functions/params': { defineSecret: () => ({ value: () => '' }) } };
const load0 = Module._load; Module._load = function (req) { return fakes[req] || load0.apply(this, arguments); };

// THE CLOCK: Tuesday 8 Dec 2026, 1 pm in Sydney. Moved by hand.
let NOW = Date.UTC(2026, 11, 8, 2, 0, 0); const realNow = Date.now; Date.now = () => NOW;
const later = ms => { NOW += ms; };

const MG = require(path.join(FN, 'minegen.js'));
const MR = require(path.join(FN, 'mine.js')).MR, MR0 = MR;
const IDX = require(path.join(FN, 'index.js'));
const UID = 'miner', DEV = 'devdevdev1';
let STEP = 1000; const act = async (op, d) => { later(STEP); try { return await IDX.act({ auth: { uid: UID, token: { firebase: { sign_in_provider: 'google.com' } } }, data: { op, dev: DEV, ...(d || {}) } }); } catch (e) { return { err: e.message }; } };
const W = () => getAt('wallet/' + UID);
const setW = w => setAt('wallet/' + UID, Object.assign({ c: 100000, own: {}, kit: { rods: { twig: 1 }, bait: 50, bag: [], pick: 5 }, day: {}, fl: {}, dr: { b: 0, t: 0 }, paid: {}, ts: 1, born: 1 }, w));
const brk = async d => { later(4000); return act('mbreak', d); };   // 5 s between breaks: never "too quick" (and well inside the 2 min gold takes to grow back)
const L = lv => W().mn.L['l' + lv];

(async () => {
  /* ---------- 0. the shared layout on its own ---------- */
  { const a = MG.geo(MR, 12345, 4), b = MG.geo(MR, 12345, 4); eq(Buffer.from(a.cell).toString('hex'), Buffer.from(b.cell).toString('hex'), 'geo: the same seed is the same cave');
    eq(MG.kinds(MR, 12345, 4), MG.kinds(MR, 12345, 4), 'kinds: the same seed is the same list');
    const c = MG.geo(MR, 999, 4); ok(Buffer.from(a.cell).toString('hex') !== Buffer.from(c.cell).toString('hex'), 'geo: another seed is another cave');
    eq(MG.kinds(MR, 7, 3).length, MR.rocks + MR.veins, 'kinds: 16 rocks + 8 veins');
    let floorOk = true; for (let s = 1; s < 60; s++) for (let lv = 1; lv <= 12; lv++) { const G = MG.geo(MR, s * 7919, lv), d = MG.flood(G.cell, G.entry[0], G.entry[1]); for (let i = 0; i < MG.N; i++) if (!G.cell[i] && d[i] < 0) floorOk = false;
      if (G.veins.length !== MR.veins) floorOk = false; if (lv < 12 && !G.shaft) floorOk = false; if (lv === 12 && !G.crack) floorOk = false; }
    ok(floorOk, 'geo: 700 caves, every one is one cave with its shaft, 8 veins, and level 12 its crack');
    const MW = Object.assign({}, MR, { resetHours: 0 });   // the old weekly way still works when resetHours is 0
    eq(MG.week(Date.UTC(2026, 11, 6, 12, 59), MW) + 1, MG.week(Date.UTC(2026, 11, 6, 13, 0), MW), 'week: turns at Monday 00:00 Sydney (Sunday 13:00 UTC in summer)');
    eq(MG.week(Date.UTC(2026, 11, 7, 0, 0), MW), MG.week(Date.UTC(2026, 11, 13, 12, 59), MW), 'week: the same all week');
    eq(MR.resetHours, 3, 'turn: the layout is new every 3 hours');
    eq(MG.week(Date.UTC(2026, 11, 8, 2, 59), MR) + 1, MG.week(Date.UTC(2026, 11, 8, 3, 0), MR), 'turn: a new one on the 3 hours'); eq(MG.week(Date.UTC(2026, 11, 8, 0, 0), MR), MG.week(Date.UTC(2026, 11, 8, 2, 59), MR), 'turn: the same inside them'); }

  /* ---------- 1. the same level after you leave and come back ---------- */
  setW({});
  const g1 = await act('mgo', { lv: 3 }); ok(!g1.err && g1.k && g1.k.length === 24, 'mgo: level 3 (' + (g1.err || '') + ')');
  await act('mgo', { lv: 2 }); await act('mgo', { lv: 4 });
  const g2 = await act('mgo', { lv: 3 }); eq([g2.k, g2.s], [g1.k, g1.s], 'mgo: up and down the ladder, level 3 is the same list and seed');
  eq(g2.s, MG.levelSeed(W().mn.s, 3), '...the seed is the week seed mixed with the level');
  const g3 = await act('mgo', { lv: 4 }); ok(g3.s !== g1.s, '...another level has its own seed');

  /* ---------- 2. broken stays broken; nothing is paid twice ---------- */
  const SRM = MR.stoneRegrowMs, WRM = MR.wallRegrowMs; MR.stoneRegrowMs = 0; MR.wallRegrowMs = 0;   // (2 and 3 are about nothing coming back early: stone and walls growing back are tested in 9)
  await act('mgo', { lv: 3 });
  const k = g1.k, gi = [...k].findIndex(c => 'gr'.includes(c)), si = k.indexOf('s'), vi = MR.rocks;   // a gold rock, a stone, the first vein
  { const r = await brk({ i: gi }); ok(!r.err && r.got > 0, 'mbreak: a gold rock pays (' + (r.err || r.got) + ')');
    const r2 = await brk({ i: gi }); eq(r2.err, 'That is already dug out.', 'mbreak: the same rock again: refused');
    STEP = 750; await act('mgo', { lv: 2 }); await act('mgo', { lv: 3 }); STEP = 1000; const r3 = await act('mbreak', { i: gi }); eq(r3.err, 'That is already dug out.', '...and after the ladder up and back: still refused');
    eq(L(3).m[gi], '1', '...written down as broken'); ok(L(3).t['s' + gi] > 0, '...with the time it was broken'); }
  { const G = MG.geo(MR, g1.s, 3); let wc = -1, fc = -1; for (let c = 0; c < MG.N; c++) { if (wc < 0 && MG.wallOk(G, c)) wc = c; if (fc < 0 && !G.cell[c] && MG.inCave(c % MG.W, (c / MG.W) | 0)) fc = c; }
    const r = await brk({ c: wc }); ok(!r.err, 'mbreak: a plain wall of the layout breaks (' + (r.err || '') + ')');
    eq((await brk({ c: wc })).err, 'That is already dug out.', 'mbreak: the same wall again: refused');
    eq((await brk({ c: fc })).err, 'That is already dug out.', 'mbreak: a floor cell is not a wall: refused');
    eq((await brk({ c: G.entry[0] + (G.entry[1] - 1) * MG.W })).err, 'That is already dug out.', 'mbreak: the ladder\'s wall cannot be dug');
    eq((await brk({ c: G.veins[0] })).err, 'That is already dug out.', 'mbreak: a vein\'s cell is not a plain wall (it is spot ' + vi + ')');
    eq((await brk({ i: 99 })).err, 'That is already dug out.', 'mbreak: a spot that is not in the list: refused');
    eq((await brk({ i: -1 })).err, 'That is already dug out.', 'mbreak: an old phone\'s plain wall (no cell): refused');
    eq((await brk({ x: 'r3' })).err, 'That is already dug out.', 'mbreak: a crystal that is not there: refused');
    ok(MG.dugHas(L(3), wc), '...the wall is written down as dug'); }
  { const r = await brk({ i: vi }); ok(!r.err, 'mbreak: a vein breaks'); eq((await brk({ i: vi })).err, 'That is already dug out.', '...once'); }
  { const r = await brk({ i: si }); ok(!r.err && r.st === 1, 'mbreak: a stone rock gives a stone'); }

  /* ---------- 3. the ladder trick pays nothing new ---------- */
  { setW({}); let paid = 0; const k3 = (await act('mgo', { lv: 3 })).k;
    for (let i = 0; i < 24; i++) { const r = await brk({ i }); paid += r.got | 0; }
    const g0 = W().kit.gold, t0 = NOW; for (let n = 0; n < 30; n++) { STEP = 750; await act('mgo', { lv: 2 }); await act('mgo', { lv: 3 }); STEP = 1; for (let i = 0; i < 24; i++) { const r = await act('mbreak', { i }); if (!r.err) paid += 1e6; } } STEP = 1000;
    ok(NOW - t0 < MR.regrowMs, '(the 30 trips took ' + Math.round((NOW - t0) / 1000) + ' s, less than the 2 min gold takes to grow back)');
    eq(W().kit.gold, g0, 'ladder trick: 30 trips up and down, 24 tries each: not one more chunk'); ok(paid < 1e6, '...and not one break went through');
    eq(k3, (await act('mgo', { lv: 3 })).k, '...the level is still the same list'); }

  MR.stoneRegrowMs = SRM; MR.wallRegrowMs = WRM;

  /* ---------- 4. gold grows back one by one (stone on its own clock) ---------- */
  { setW({}); NOW = Date.UTC(2026, 11, 8, 0, 0, 0);   /* (11 Dec) was 2:00: this test runs for over an hour and must stay inside one 3-hour layout */ const kk = (await act('mgo', { lv: 5 })).k, gold = [...kk].map((c, i) => 'grGR'.includes(c) ? i : -1).filter(i => i >= 0), stone = [...kk].map((c, i) => c === 's' ? i : -1).filter(i => i >= 0);
    for (const i of gold.concat(stone)) await brk({ i });
    const tLast = NOW; const t0 = L(5).t['s' + gold[0]];
    NOW = t0 + MR.regrowMs - STEP - 1; let v = (await act('mgo', { lv: 5 })).v; eq(v.m[gold[0]], '1', 'regrow: just before 2 min, the first gold is still gone');
    NOW = t0 + MR.regrowMs + 2000; v = (await act('mgo', { lv: 5 })).v; eq(v.m[gold[0]], '2', 'regrow: 2 min after it was broken, the first gold is back');
    eq(gold.filter(i => v.m[i] !== '1').length, 1, '...only that one');
    const r = await brk({ i: gold[0] }); ok(!r.err && r.got > 0, '...and it can be mined again and pays');
    NOW = tLast + 60 * 60000; v = (await act('mgo', { lv: 5 })).v;
    eq(gold.filter(i => v.m[i] === '2').length, gold.length, 'regrow: an hour after, every gold spot is back (' + gold.length + ' gold spots, one every 2 min)');
    eq(stone.filter(i => v.m[i] === '2').length, stone.length, 'regrow: and every stone rock (' + stone.length + ', one every ' + MR.stoneRegrowMs / 1000 + ' s)');
    // one at a time, exactly 2 min apart
    setW({}); NOW = Date.UTC(2026, 11, 8, 2, 0, 0); const kk2 = (await act('mgo', { lv: 5 })).k; gold.length = 0; [...kk2].forEach((c, i) => { if ('grGR'.includes(c)) gold.push(i); }); let okN = 0; for (const i of gold) if (!(await brk({ i })).err) okN++; eq(okN, gold.length, '(all ' + gold.length + ' gold spots broken)');
    const L5 = clone(L(5)), times = []; for (let t = NOW; t < NOW + 2 * 3600000 && times.length < gold.length; t += 5000) { const back = MG.pass(MR, W().mn, W().kit, 5, L5, kk2, MG.levelSeed(W().mn.s, 5), t).back; for (const _ of back) times.push(t); }
    eq(times.length, gold.length, 'regrow: every gold spot comes back');
    ok(times.every((t, j) => j === 0 || t - times[j - 1] >= MR.regrowMs - 5000), 'regrow: never two closer than 2 min');
    ok(times[times.length - 1] - times[0] <= (gold.length - 1) * MR.regrowMs + 5000, 'regrow: and no slower: a cleared level is full in ' + Math.round((times[times.length - 1] - NOW) / 60000) + ' min'); }

  /* ---------- 5. crystals: found under a break, never back in the same spot, new ones only by the timed roll, never by reading ---------- */
  { setW({}); NOW = Date.UTC(2026, 11, 8, 2, 0, 0); const kk = (await act('mgo', { lv: 10 })).k; let found = null, n = 0;
    for (let i = 0; i < 24 && !found; i++) { const r = await brk({ i }); n++; if (r.grow) found = r.grow; }
    for (let tries = 0; !found && tries < 400; tries++) { setW({}); await act('mgo', { lv: 10 }); for (let i = 0; i < 24 && !found; i++) { const r = await brk({ i }); n++; if (r.grow) found = r.grow; } }
    ok(!!found, 'crystal: one turns up under a break on level 10 (after ' + n + ' breaks; odds 1 in ' + Math.round(1 / MR.cryOdds[9]) + ')');
    if (found) { eq(L(10).c[found.x], found.k, '...it stands in the level (' + found.x + ')');
      await act('mgo', { lv: 9 }); const v = (await act('mgo', { lv: 10 })).v; eq(v.c[found.x], found.k, '...still there after the ladder');
      const c0 = W().kit.cry, r = await brk({ x: found.x }); ok(!r.err && r.gc === MR.cryYield[found.k] && W().kit.cry === c0 + r.gc, 'crystal: breaking it pays ' + MR.cryYield[found.k]);
      eq((await brk({ x: found.x })).err, 'That is already dug out.', '...once');
      const ct0 = L(10).ct; const snaps = []; for (let j = 0; j < 20; j++) { await act('mgo', { lv: 9 }); await act('mgo', { lv: 10 }); snaps.push(JSON.stringify(L(10).c)); }
      ok(snaps.every(s => s === snaps[0]), 'crystal: 20 trips up and down within the same 2 minutes roll nothing new (ticks ' + ct0 + ' -> ' + L(10).ct + ')'); } }
  { // the timed roll: a level with its rocks broken gets crystals at about cryOdds per 2-min tick; reading twice gives the same answer
    const MR = Object.assign({}, MR0, { stoneRegrowMs: 0, wallRegrowMs: 0 });   // (stone growing back would change which spots are free between reads)
    const kk = MG.kinds(MR, 777, 10), mn = { wk: 1, s: 5, L: {} }, K = { cs: '' }, Lx = MG.level(mn, 10, kk.length, 0, MR); Lx.m = '1'.repeat(16) + '0'.repeat(8); Lx.ct = 0;
    let got = 0; const ticks = 40000; for (let n = 1; n <= ticks; n++) { const r = MG.pass(MR, mn, K, 10, Lx, kk, 777, n * MR.cryTickMs); got += r.born.length; for (const x of Object.keys(Lx.c)) delete Lx.c[x]; }
    const want = ticks * MR.cryOdds[9]; ok(Math.abs(got - want) < want * .15, 'crystal tick: ' + got + ' in ' + ticks + ' ticks, about 1 in ' + Math.round(1 / MR.cryOdds[9]) + ' (' + Math.round(want) + ')');
    const A = MG.level({ L: {} }, 10, 24, 0, MR), B = MG.level({ L: {} }, 10, 24, 0, MR); A.m = B.m = '1'.repeat(16) + '0'.repeat(8); A.ct = B.ct = 0;
    MG.pass(MR, { L: { l10: A } }, { cs: '' }, 10, A, kk, 42, 700 * MR.cryTickMs); for (let t = 1; t <= 700; t += 7) MG.pass(MR, { L: { l10: B } }, { cs: '' }, 10, B, kk, 42, t * MR.cryTickMs); MG.pass(MR, { L: { l10: B } }, { cs: '' }, 10, B, kk, 42, 700 * MR.cryTickMs);
    eq(JSON.stringify(A.c), JSON.stringify(B.c), 'crystal tick: read once or read a thousand times, the same crystals');
    const C = MG.level({ L: {} }, 6, 24, 0, MR); C.m = '1'.repeat(24); C.ct = 0; MG.pass(MR, { L: { l6: C } }, { cs: '' }, 6, C, kk, 42, 1e5 * MR.cryTickMs); eq(Object.keys(C.c).length, 0, 'crystal tick: never above level 7');
    const D = MG.level({ L: {} }, 10, 24, 0, MR); D.m = '0'.repeat(24); D.ct = 0; MG.pass(MR, { L: { l10: D } }, { cs: '' }, 10, D, kk, 42, 1e5 * MR.cryTickMs); eq(Object.keys(D.c).length, 0, 'crystal tick: only on empty rock spots (a full level gets none)');
    const E = MG.level({ L: {} }, 10, 24, 0, MR); E.m = '1'.repeat(24); E.ct = 0; MG.pass(MR, { L: { l10: E } }, { cs: '' }, 10, E, kk, 42, 1e5 * MR.cryTickMs); eq(Object.keys(E.c).length, MR.cryKeep, 'crystal tick: never more than ' + MR.cryKeep + ' waiting');
    const F = MG.level({ L: {} }, 10, 24, 0, MR); F.m = '1'.repeat(24); F.t = {}; for (let i = 0; i < 24; i++) if ('grGR'.includes(kk[i])) F.t['s' + i] = 0; F.c = { r1: 'e' }; F.ct = 1e9;
    MG.pass(MR, { L: { l10: F } }, { cs: '' }, 10, F, kk, 42, 1e8); ok(!'grGR'.includes(kk[1]) || F.m[1] === '1', 'regrow: no gold grows under a crystal standing there'); }

  /* ---------- 6. the weekly reset ---------- */
  { setW({}); NOW = Date.UTC(2026, 11, 8, 2, 0, 0); const a = await act('mgo', { lv: 8 }); await brk({ i: 0 }); const s0 = W().mn.s, wk0 = W().mn.wk;
    setAt('wallet/' + UID + '/mn/L/l8/c', { r0: 'u' });   // a ruby found and not broken
    NOW = Date.UTC(2026, 11, 8, 2, 50); eq((await act('mgo', { lv: 8 })).s, a.s, 'turn: ten minutes before the 3 hours are up, still the same level');
    NOW = Date.UTC(2026, 11, 8, 2, 59); await act('mgo', { lv: 8 }); NOW = Date.UTC(2026, 11, 8, 3, 0, 30);
    eq((await brk({ i: 1 })).err, 'The mine has shifted. Go up or down a level.', 'week: a break just after midnight on the level you walked into last week: refused (the phone walks in again)');
    const b = await act('mgo', { lv: 8 }); ok(!b.err && W().mn.wk === wk0 + 1 && W().mn.s !== s0, 'week: Monday 00:00 Sydney, a new seed'); ok(b.s !== a.s, '...level 8 is a new level');
    eq(b.v.m, '0'.repeat(24), '...everything in it whole again'); eq(W().kit.cs, 'u', '...and the ruby you had not broken waits for you (kit.cs)');
    ok(b.v.cs === 'u', '...it shows on a deep level'); const c0 = W().kit.cry, rr = await brk({ x: 'k0' }); ok(!rr.err && W().kit.cry === c0 + 2 && W().kit.cs === '', '...and breaks as k0 for 2 crystals'); }

  /* ---------- 7. an old wallet (before 8 Dec) ---------- */
  { NOW = Date.UTC(2026, 11, 8, 2, 0, 0); setW({ kit: { rods: { twig: 1 }, bait: 50, bag: [], pick: 4, gold: 321, cry: 7, cs: 'ed', sm: { c: 50, t: NOW - 1000, d: 300000 } } }); setAt('wallet/' + UID + '/mine', { lv: 9, k: 'sgrGRe..', t: 0, g: 0, n: 12 });
    eq((await brk({ i: 1 })).err, 'You are not in the mine.', 'old wallet: a break from the old list is refused (the phone walks in again)');
    const g = await act('mgo', { lv: 9 }); ok(!g.err && W().mn && W().mine.v === 2 && W().mine.k === undefined, 'old wallet: mgo makes this week\'s mine (' + (g.err || '') + ')');
    eq([W().kit.gold, W().kit.cry, W().kit.cs, W().kit.sm.c], [321, 7, 'ed', 50], '...gold, crystals, the crystals waiting and the smelting job are untouched');
    eq(g.v.cs, 'ed', '...the two crystals waiting show on level 9'); const r = await brk({ x: 'k1' }); ok(!r.err && r.gc === 4 && W().kit.cs === 'e', '...the diamond (k1) breaks for 4');
    const r2 = await brk({ i: [...g.k].findIndex(c => 'gr'.includes(c)) }); ok(!r2.err && r2.got > 0, '...and the level digs and pays'); }

  /* ---------- 8. the rest still checks: pickaxe, quick, crystal needs gold pick ---------- */
  { NOW = Date.UTC(2026, 11, 8, 2, 0, 0); setW({ kit: { rods: { twig: 1 }, bait: 50, bag: [], pick: 0 } }); eq((await act('mgo', { lv: 3 })).err, 'You need a better pickaxe to go deeper.', 'pickaxe: a wooden pickaxe cannot go to level 3');
    await act('mgo', { lv: 1 }); const r = await act('mbreak', { i: 0 }); later(0); eq(r.err === 'Too quick.' || !r.err, true, 'quick: checked as before');
    const r1 = await brk({ i: 0 }), r2 = await act('mbreak', { i: 1 }); eq(r2.err, 'Too quick.', 'quick: two breaks a second apart: too quick'); }

  /* ---------- 9. (8 Dec, "yes, regrow slowly") stone rocks and dug walls grow back ---------- */
  { setW({}); NOW = Date.UTC(2026, 11, 8, 2, 0, 0); const g = await act('mgo', { lv: 2 }), kk = g.k, s2 = g.s, G = MG.geo(MR, s2, 2);
    const stone = [...kk].map((c, i) => c === 's' ? i : -1).filter(i => i >= 0); ok(stone.length >= 2, '(level 2 has ' + stone.length + ' stone rocks)');
    for (const i of stone.slice(0, 2)) await brk({ i }); const tS = L(2).t['s' + stone[0]]; ok(tS > 0, 'stone: the time a stone rock is broken is written down');
    NOW = tS + MR.stoneRegrowMs - 3 * STEP; eq((await act('mbreak', { i: stone[0] })).err, 'That is already dug out.', 'stone: broken again before it is back: refused (never paid twice)');
    let v = (await act('mgo', { lv: 2 })).v; eq(v.m[stone[0]], '1', '...just before ' + MR.stoneRegrowMs / 1000 + ' s it is still gone');
    NOW = tS + MR.stoneRegrowMs + 1500; v = (await act('mgo', { lv: 2 })).v; eq(v.m[stone[0]], '2', 'stone: after ' + MR.stoneRegrowMs / 1000 + ' s the oldest is back'); eq(stone.filter(i => v.m[i] === '2').length, 1, '...only that one');
    const st0 = W().kit.stone | 0, r = await brk({ i: stone[0] }); ok(!r.err && r.st === 1, 'stone: it breaks again for one stone (' + (r.err || '') + ')'); eq((await brk({ i: stone[0] })).err, 'That is already dug out.', '...once');
    // the plain walls: a tunnel three deep, dug from the floor
    const solid = (x, y) => x < 0 || y < 0 || x >= MG.W || y >= MG.H || !!G.cell[MG.mci(x, y)];   // a dead end: rock on both sides and past the end
    let tun = null; for (let c = 0; c < MG.N && !tun; c++) { const x = c % MG.W, y = (c / MG.W) | 0; if (G.cell[c] || !MG.inCave(x, y)) continue;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const p = [1, 2, 3].map(n => [x + dx * n, y + dy * n]), w = p.map(([a, b]) => MG.mci(a, b));
        if (w.every(q => MG.inCave(q % MG.W, (q / MG.W) | 0) && MG.wallOk(G, q) && !MG.nearStop(G, q)) && p.every(([a, b]) => solid(a + dy, b + dx) && solid(a - dy, b - dx)) && solid(x + dx * 4, y + dy * 4)) { tun = w; break; } } }
    ok(!!tun, 'wall: a tunnel three walls deep can be dug on level 2');
    NOW += 60000; const tW = NOW + 4000; for (const c of tun) ok(!(await brk({ c })).err, 'wall: dig ' + c);
    eq((await brk({ c: tun[0] })).err, 'That is already dug out.', 'wall: a dug wall again: refused');
    NOW = tW + MR.wallRegrowMs - 4000; v = (await act('mgo', { lv: 2 })).v; ok(tun.every(c => MG.dugHas(v, c)), 'wall: just before ' + MR.wallRegrowMs / 1000 + ' s all three are still dug');
    // follow it on its own clock: the far end first, the mouth last; no pocket is ever left that the ladder cannot reach
    const Lw = clone(L(2)), seen = [], [ex, ey] = G.entry; let pocket = false;
    for (let t = NOW; t < NOW + 30 * 60000 && seen.length < 3; t += 2000) { const res = MG.pass(MR, W().mn, W().kit, 2, Lw, kk, s2, t); for (const c of res.walls) seen.push([c, t]);
      const blk = Uint8Array.from(G.cell); for (const c of MG.dugList(Lw)) blk[c] = 0; const d = MG.flood(blk, ex, ey); for (let i = 0; i < MG.N; i++) if (!blk[i] && d[i] < 0) pocket = true; }
    eq(seen.map(q => q[0]), tun.slice().reverse(), 'wall: the tunnel fills from its far end back to its mouth');
    ok(seen.every((q, j) => j === 0 || q[1] - seen[j - 1][1] >= MR.wallRegrowMs - 2000), 'wall: one every ' + MR.wallRegrowMs / 1000 + ' s');
    ok(!pocket, 'wall: never a pocket of floor the ladder cannot reach (nothing shuts the way back)');
    NOW = tW + 4 * MR.wallRegrowMs; v = (await act('mgo', { lv: 2 })).v; ok(tun.every(c => !MG.dugHas(v, c)), 'wall: on the server too, all three grown back');
    ok(!(await brk({ c: tun[0] })).err, 'wall: a grown-back wall digs again'); eq((await brk({ c: tun[0] })).err, 'That is already dug out.', '...once');
    // a dug-out room (every square has two open neighbours): it still fills, and never leaves a pocket
    { const Lr = MG.level({ L: {} }, 2, kk.length, 0, MR); Lr.ct = 1e12; let room = null;
      for (let c = 0; c < MG.N && !room; c++) { const x = c % MG.W, y = (c / MG.W) | 0, q = [c, c + 1, c + MG.W, c + MG.W + 1]; if (x + 1 >= MG.W || y + 1 >= MG.H) continue;
        if (q.every(e => MG.wallOk(G, e) && !MG.nearStop(G, e)) && q.some(e => [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => { const X0 = e % MG.W + a, Y0 = ((e / MG.W) | 0) + b; return X0 >= 0 && Y0 >= 0 && X0 < MG.W && Y0 < MG.H && !G.cell[MG.mci(X0, Y0)]; }))) room = q; }
      if (room) { room.forEach((c, j) => { MG.dugSet(Lr, c); Lr.w['w' + c] = j; }); let n = 0, hole = false;
        for (let t = 1; t < 40; t++) { n += MG.pass(MR, { L: { l2: Lr } }, { cs: '' }, 2, Lr, kk, s2, t * MR.wallRegrowMs + 10).walls.length; const blk = Uint8Array.from(G.cell); for (const c of MG.dugList(Lr)) blk[c] = 0; const d = MG.flood(blk, ex, ey); for (let i = 0; i < MG.N; i++) if (!blk[i] && d[i] < 0) hole = true; }
        eq(n, 4, 'wall: a 2 x 2 room dug out fills back in'); ok(!hole, '...never leaving a pocket'); } }
    // never beside the ladder or the lift, never under a crystal
    let nw = -1, nlv = 0; for (let lv = 2; lv <= 12 && nw < 0; lv++) { const Gl = MG.geo(MR, MG.levelSeed(W().mn.s, lv), lv); for (let c = 0; c < MG.N && nw < 0; c++) if (MG.wallOk(Gl, c) && MG.nearStop(Gl, c)) { nw = c; nlv = lv; } }
    ok(nw >= 0, 'wall: a level with a wall beside its ladder or lift (level ' + nlv + ')'); if (nw >= 0) { await act('mgo', { lv: nlv }); ok(!(await brk({ c: nw })).err, 'wall: dig one beside the ladder / lift'); NOW += 20 * 60000;   /* (11 Dec) was 3 hours: the whole layout is new every 4 now, and 20 minutes is 13 wall regrows */ v = (await act('mgo', { lv: nlv })).v; ok(MG.dugHas(v, nw), 'wall: twenty minutes later it is still open (nothing grows beside the ladder, the lift or the crack)'); await act('mgo', { lv: 2 }); }
    const Lc = MG.level({ L: {} }, 2, kk.length, 0, MR); Lc.ct = 1e12; MG.dugSet(Lc, tun[2]); Lc.w = { ['w' + tun[2]]: 0 }; Lc.c = { ['w' + tun[2]]: 'e' };
    MG.pass(MR, { L: { l2: Lc } }, { cs: '' }, 2, Lc, kk, s2, 1e9); ok(MG.dugHas(Lc, tun[2]), 'wall: nothing grows under a crystal standing where the wall was');
    const Ls = MG.level({ L: {} }, 2, kk.length, 0, MR); Ls.ct = 1e12; Ls.m = Ls.m.slice(0, stone[1]) + '1' + Ls.m.slice(stone[1] + 1); Ls.t = { ['s' + stone[1]]: 0 }; Ls.c = { ['r' + stone[1]]: 'e' };
    MG.pass(MR, { L: { l2: Ls } }, { cs: '' }, 2, Ls, kk, s2, 1e9); eq(Ls.m[stone[1]], '1', 'stone: nothing grows under a crystal standing on its spot');
    // the daily dig tasks can always be done: what grows back on one level in a day
    const day = Math.round(86400000 / MR.stoneRegrowMs + 86400000 / MR.wallRegrowMs); ok(day > 3 * 300, 'rate: one level alone grows back ' + day + ' breaks a day (Break 300 rocks needs 300)');
    ok((W().kit.stone | 0) > st0, 'stone: the stone is paid into the kit'); }

  /* the crystal log (10 Dec): a wallet write that changes kit.cry leaves a line in crylog/{uid}; one that does not, leaves none */
  { const w = W(); w.kit.cry = 7; setAt('wallet/' + UID, w); setAt('crylog', null); const r = await act('mcry', { n: 3 }); await new Promise(z => setTimeout(z, 5));
    const L = Object.values(getAt('crylog/' + UID) || {}); eq([r.cry, L.length, L[0] && L[0].op, L[0] && L[0].d, L[0] && L[0].a, L[0] && L[0].id], [4, 1, 'mcry', -3, 4, '3'], 'crylog: trading 3 crystals leaves one line');
    await act('tkSync', {}); await new Promise(z => setTimeout(z, 5)); eq(Object.keys(getAt('crylog/' + UID) || {}).length, 1, 'crylog: a write that moves no crystals leaves none'); }

  Date.now = realNow;
  console.log(`${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
