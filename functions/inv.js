// THE BACKPACK (4 Dec 2026, his plan: the Collection becomes the INVENTORY). What you gather takes room in SLOTS. Crystals and coins are currencies:
// they never take a slot (nor do crystal shards, bait, the egg, logs still lying on the ground, quest things).
//   wallet.kit.iu  how many slot upgrades you have bought (0..5). Slots = START + STEP * iu: 16, 24, 32, 40, 48, 56 (his calls: 3k, 8k, 15k, 30k, 50k coins).
//   A slot holds ONE kind: up to STACK[kind] of a material (gold chunks 500, stone, wood, iron plates 32), or up to FISH fish of one kind (each fish in it keeps
//   its own [kind, cm, worth] in kit.bag, so Joe still pays each one's worth).
//   Nothing says which slot holds what: the slots are WORKED OUT from the wallet each time (used), so they can never drift from what you really have.
// THE RULE (his call: "when full you CAN'T pick things up"): a change may not make the backpack need more slots than it has, unless it needed that many
//   already. So an old wallet that holds more than 16 slots' worth loses nothing: it may fill up the stacks it has, never start a new one, until it is
//   back under. Spending is never stopped, and neither is anything coming BACK (a market stall closed, a project cancelled: functions/market.js give,
//   functions/build.js projCancel).
// Each gather, when it does not fit (the phone then says "Backpack full"):
//   fcast / fland (index.js)  no cast while no fish at all could fit (no bait spent); a fish that does not fit gets away ({full: 1})
//   mbreak (mine.js)          a rock stays when nothing it gives fits; gold past the room left is lost in the dust; a plain wall always breaks (it may be in your way)
//   logTake (build.js)        takes as many logs as fit; the rest stay on the ground
//   navSink (naval.js)        the hunter's crate floats away ({crate: {..., full: 1}}): the coins are still paid
//   mkBuy (market.js)         refused before you pay
//   NEED below (navLoot, smBuy's chest, navIron): refused whole, before the op runs, when the MOST it could give does not fit. Asked before
//                             the roll, so a refused barrel or chest can never be re-rolled into a better prize.
//   mcry (mine.js)            (7 Dec 2026, his call: "lets make diamonds a currency and not an inventory slot") crystals for gold is NEVER stopped:
//                             the gold may go over the slots, like an old wallet (it then fills its stacks but starts no new one until it is back under).
// DROP AND DESTROY (7 Dec 2026, his ask: "add a drop and a Destroy feature to free up inventory space"). Only what takes a slot: a material or fish.
//   Coins and crystals are money: never dropped or destroyed.
//   invDrop     takes some of one kind out of the backpack and lays it on the ground where you stand: wallet.drop[id] = {k, n, f, wd, loc, x, y, t}
//               (k = gold | stone | wood | iron | fish; n = how many; f = the fish themselves [[kind, cm, worth], ...]; wd = the world, loc + x, y = where).
//               Only you see it, only you can pick it up. At most DROP_MAX lie at once.
//   invPick     walking over it puts it back: as much as fits (a material: as many as fit; fish: one at a time while they fit). None fit: "Backpack full".
//   invDestroy  gone for good.
//   Which: d.k + d.n (a material: n of it; fish: d.f = the kind, n of them, the least worth first) or, for one fish, d.i = its place in kit.bag (+ d.f to be sure).
//   A drop lies for DROP_MS (10 minutes): prune() clears older ones, called by tx() (index.js) on every write, so it is gone the next time the wallet changes.
// Hooked into index.js: global.M2_INV = this module (the other files ask it), its ops, and tx() asks NEED for the op that is running.
// THE SAME NUMBERS LIVE IN inv.js (the phone's INV_RULES): change both.
const START = 16, STEP = 8, UPG = [3000, 8000, 15000, 30000, 50000], MAX = START + STEP * UPG.length;
const STACK = { gold: 500, stone: 32, wood: 32, iron: 32 }, FISH = 16;   // (4 Dec, his call) gold chunks 500 a slot
for (const id of Object.keys(require('./wild.js').PARTS)) STACK['pt_' + id] = 32;   // (31 Dec 2026) creature parts, kept in kit.pt = { id: n }: 'pt_' + id is their name here
const kv = (K, k) => (k.startsWith('pt_') ? (K.pt || {})[k.slice(3)] : K[k]) | 0, kput = (K, k, n) => { if (k.startsWith('pt_')) (K.pt = K.pt && typeof K.pt === 'object' ? K.pt : {})[k.slice(3)] = n; else K[k] = n; };
const MATS = Object.keys(STACK);
const lvl = w => Math.max(0, Math.min(UPG.length, ((w && w.kit && w.kit.iu) | 0)));
const slots = w => START + STEP * lvl(w);
// what the kit holds, with `add` put in: add = { gold: n, stone, wood, iron (negative = taken out), fish: [kind, ...] }
function count(K, add) {
  K = K || {}; add = add || {}; const m = {}, f = {};
  for (const k of MATS) m[k] = Math.max(0, kv(K, k) + (add[k] | 0));
  for (const b of Array.isArray(K.bag) ? K.bag : []) if (b) { const k = b[0] | 0; f[k] = (f[k] | 0) + 1; }
  for (const k of Array.isArray(add.fish) ? add.fish : []) f[k | 0] = (f[k | 0] | 0) + 1;
  return { m, f };
}
function usedOf(c) { let n = 0; for (const k of MATS) n += Math.ceil(c.m[k] / STACK[k]); for (const k of Object.keys(c.f)) n += Math.ceil(c.f[k] / FISH); return n; }
const used = (w, add) => usedOf(count(w && w.kit, add));
const limit = w => Math.max(slots(w), used(w));   // over the limit already (an old wallet): what it needs now is its limit until it is back under
const fits = (w, add) => used(w, add) <= limit(w);
const over = (w, u0) => used(w) > Math.max(slots(w), u0);   // after a change: does it need more slots than it has, and more than it needed before (u0)?
// how many more of one material fit (with `extra` already put in)
function room(w, kind, extra) {
  const c = count(w && w.kit, extra), n0 = c.m[kind], others = usedOf(c) - Math.ceil(n0 / STACK[kind]);
  return Math.max(0, (limit(w) - others) * STACK[kind] - n0);
}
// could ANY fish fit? (a free slot, or a fish stack that is not full)
function anyFish(w) { const c = count(w && w.kit); if (usedOf(c) < limit(w)) return true; return Object.keys(c.f).some(k => c.f[k] % FISH !== 0); }
// the slots themselves, in order (gold, stone, wood, iron, then each kind of fish by its number): [{k: 'wood', n: 32} | {k: 'fish', f: kind, n}]. The phone lays them out the same way.
function layout(K) {
  const c = count(K), out = [];
  for (const k of MATS) for (let n = c.m[k]; n > 0; n -= STACK[k]) out.push({ k, n: Math.min(n, STACK[k]) });
  for (const f of Object.keys(c.f).map(Number).sort((a, b) => a - b)) for (let n = c.f[f]; n > 0; n -= FISH) out.push({ k: 'fish', f, n: Math.min(n, FISH) });
  return out;
}
// THE MOST some ops can give (asked by tx() in index.js before the op runs). A list = every one of them must fit.
let NAVM = null, SMUG = null, MINE = null;
const mod = (k, f) => { try { return require(f); } catch (e) { return null; } };
const NEED = {
  navLoot: w => { NAVM = NAVM || mod('n', './naval.js'); const L = NAVM && NAVM.LOOT; return L ? [{ wood: L.wood[1], iron: (w.pq | 0) >= 7 ? 1 : 0 }] : []; },
  smBuy: (w, d) => { if (!d || d.id !== 'chest') return []; SMUG = SMUG || mod('s', './smug.js'); return ((SMUG && SMUG.LOOT) || []).map(([, L]) => ({ wood: L.wood ? L.wood[1] : 0, iron: L.iron ? L.iron[1] : 0 })); },
  navIron: (w, d) => { NAVM = NAVM || mod('n', './naval.js'); const n = d && d.n != null ? d.n | 0 : 1, N = NAVM && NAVM.NAV; return n > 0 && N ? [{ iron: n, gold: -n * N.ironGold }] : []; },
};
const FULL = 'Backpack full.';
// tx() calls this inside the op's own transaction, before the op changes anything
function need(w, op, d, bad) { const f = NEED[op]; if (!f) return; for (const a of f(w, d || {})) if (!fits(w, a)) bad(FULL); }

/* ---------- DROP AND DESTROY (7 Dec 2026) ---------- */
const DROP_MS = 10 * 60000, DROP_MAX = 24;
function prune(w, now) { const D = w && w.drop; if (!D || typeof D !== 'object') { if (w && 'drop' in w) delete w.drop; return; } now = now || Date.now();
  for (const id of Object.keys(D)) { const q = D[id]; if (!q || !(+q.t > now - DROP_MS)) delete D[id]; }
  if (!Object.keys(D).length) delete w.drop; }
// takes what d names out of the kit and says what it was: {k, n} or {k: 'fish', n, f: [[kind, cm, worth], ...]}
function take(w, d, bad) {
  const K = w.kit = w.kit || {}, k = String((d && d.k) || '');
  if (MATS.includes(k)) { const n = Math.floor(+d.n), have = Math.max(0, kv(K, k)); if (!(n >= 1) || !Number.isFinite(n)) bad('Bad amount.'); if (n > have) bad('You do not have that many.'); kput(K, k, have - n); return { k, n }; }
  if (k !== 'fish') bad('That cannot be dropped.');
  const bag = Array.isArray(K.bag) ? K.bag : (K.bag = []);
  if (d.i != null) { const i = Math.floor(+d.i); if (!(i >= 0) || !Number.isFinite(i) || i >= bag.length || !bag[i]) bad('That fish is gone.');
    if (d.f != null && (bag[i][0] | 0) !== (d.f | 0)) bad('That fish is gone.'); const f = bag.splice(i, 1); return { k, n: 1, f }; }
  const kind = d.f | 0, n = Math.floor(+d.n), mine = bag.map((b, i) => [b, i]).filter(([b]) => b && (b[0] | 0) === kind);
  if (!(n >= 1) || !Number.isFinite(n)) bad('Bad amount.'); if (n > mine.length) bad('You do not have that many.');
  const go = mine.sort((a, b) => ((a[0][2] | 0) - (b[0][2] | 0)) || (b[1] - a[1])).slice(0, n), idx = new Set(go.map(q => q[1]));   // the least worth first
  K.bag = bag.filter((b, i) => !idx.has(i)); return { k, n, f: go.map(q => q[0]) }; }
const num = (v, lo, hi) => { const n = Math.round(+v); return Number.isFinite(n) ? Math.max(lo, Math.min(hi, n)) : null; };

const QI = ['creepnote', 'yndiary', 'ynribbon', 'ynring', 'ynlamp'];   // the world pick-ups the Quest items tab keeps (inv.js on the phone: questItemGive)
module.exports = {
  START, STEP, UPG, MAX, STACK, FISH, FULL, DROP_MS, DROP_MAX, lvl, slots, count, used, limit, fits, over, room, anyFish, layout, NEED, need, prune, take,
  ops: ({ tx, bad, spend }) => ({
    // QUEST ITEMS (9 Dec 2026, his call: "save the quest items on the server"): a world thing you picked up that no quest's own step already records
    // (the creepy man's note). Kept on the wallet (kit.qi, a list of ids), so it follows the account. Only ids on QI are taken. A quest's own things
    // (the riddle, the Seeing Stone, the Keystones ...) are NOT here: the phone works those out from the quest's step, which the server already keeps.
    qiGive: (uid, d) => tx(uid, w => { const id = String((d && d.id) || ''); if (!QI.includes(id)) bad('Unknown item.');
      const a = Array.isArray(w.kit.qi) ? w.kit.qi : (w.kit.qi = []); if (!a.includes(id)) a.push(id); return { qi: a }; }),
    // one more row of slots (+STEP), for coins (his prices). The most there is: MAX.
    invUp: (uid) => tx(uid, w => { const i = lvl(w); if (i >= UPG.length) bad('Your backpack is as big as it gets.'); spend(w, UPG[i]); w.kit.iu = i + 1;
      return { iu: i + 1, slots: slots(w), c: w.c }; }),
    // DROP: out of the backpack, onto the ground where you stand (d.wd, d.loc, d.x, d.y say where; only you ever see it)
    invDrop: (uid, d) => tx(uid, w => { d = d || {}; prune(w); w.drop = w.drop && typeof w.drop === 'object' ? w.drop : {};
      if (Object.keys(w.drop).length >= DROP_MAX) bad('Too much on the ground already. Pick some up first.');
      const x = num(d.x, -20000, 20000), y = num(d.y, -20000, 20000), loc = num(d.loc, -1000, 100000); if (x == null || y == null || loc == null) bad('Bad spot.');
      const it = take(w, d, bad); let id; do id = 'd' + Date.now().toString(36) + Math.floor(Math.random() * 2176782336).toString(36).padStart(6, '0'); while (w.drop[id]);
      const q = { k: it.k, n: it.n, wd: String(d.wd || '').replace(/[^-\w]/g, '').slice(0, 40), loc, x, y, t: Date.now() }; if (it.f) q.f = it.f;
      w.drop[id] = q; return { id, drop: q }; }),
    // PICK UP: walked over one of your drops. As much as fits goes back in; the rest stays on the ground
    invPick: (uid, d) => tx(uid, w => { prune(w); const id = String((d && d.id) || ''), q = w.drop && w.drop[id]; if (!q) bad('It is gone.');
      const K = w.kit; let got = 0, first = 0;
      if (MATS.includes(q.k)) { got = Math.min(q.n | 0, room(w, q.k)); if (got < 1) bad(FULL); if (q.k.startsWith('pt_') && !(q.k.slice(3) in (K.pt || {}))) first = 1;   /* the first of its kind ever: the phone shows it */ kput(K, q.k, kv(K, q.k) + got); q.n = (q.n | 0) - got; }
      else { const f = Array.isArray(q.f) ? q.f : []; K.bag = Array.isArray(K.bag) ? K.bag : [];
        while (got < f.length && fits(w, { fish: [f[got][0] | 0] })) { K.bag.push(f[got]); got++; }
        if (got < 1) bad(FULL); q.f = f.slice(got); q.n = q.f.length; }
      if (!(q.n > 0)) delete w.drop[id]; if (w.drop && !Object.keys(w.drop).length) delete w.drop;
      const r = { id, k: q.k, got, left: Math.max(0, q.n | 0) }; if (first) r.first = 1; return r; }),
    // DESTROY: gone for good (the phone asks "This can't be undone." first)
    invDestroy: (uid, d) => tx(uid, w => { const it = take(w, d || {}, bad); return { k: it.k, n: it.n }; }),
  }),
};
