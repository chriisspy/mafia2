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
//   NEED below (navLoot, smBuy's chest, navIron, mcry): refused whole, before the op runs, when the MOST it could give does not fit. Asked before
//                             the roll, so a refused barrel or chest can never be re-rolled into a better prize.
// Hooked into index.js: global.M2_INV = this module (the other files ask it), its ops, and tx() asks NEED for the op that is running.
// THE SAME NUMBERS LIVE IN inv.js (the phone's INV_RULES): change both.
const START = 16, STEP = 8, UPG = [3000, 8000, 15000, 30000, 50000], MAX = START + STEP * UPG.length;
const STACK = { gold: 500, stone: 32, wood: 32, iron: 32 }, FISH = 16;   // (4 Dec, his call) gold chunks 500 a slot
const MATS = Object.keys(STACK);
const lvl = w => Math.max(0, Math.min(UPG.length, ((w && w.kit && w.kit.iu) | 0)));
const slots = w => START + STEP * lvl(w);
// what the kit holds, with `add` put in: add = { gold: n, stone, wood, iron (negative = taken out), fish: [kind, ...] }
function count(K, add) {
  K = K || {}; add = add || {}; const m = {}, f = {};
  for (const k of MATS) m[k] = Math.max(0, (K[k] | 0) + (add[k] | 0));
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
  mcry: (w, d) => { MINE = MINE || mod('m', './mine.js'); const n = (d && d.n) | 0, M = MINE && MINE.MR; return n > 0 && M ? [{ gold: n * M.cryGold }] : []; },
};
const FULL = 'Backpack full.';
// tx() calls this inside the op's own transaction, before the op changes anything
function need(w, op, d, bad) { const f = NEED[op]; if (!f) return; for (const a of f(w, d || {})) if (!fits(w, a)) bad(FULL); }

module.exports = {
  START, STEP, UPG, MAX, STACK, FISH, FULL, lvl, slots, count, used, limit, fits, over, room, anyFish, layout, NEED, need,
  ops: ({ tx, bad, spend }) => ({
    // one more row of slots (+STEP), for coins (his prices). The most there is: MAX.
    invUp: (uid) => tx(uid, w => { const i = lvl(w); if (i >= UPG.length) bad('Your backpack is as big as it gets.'); spend(w, UPG[i]); w.kit.iu = i + 1;
      return { iu: i + 1, slots: slots(w), c: w.c }; }),
  }),
};
