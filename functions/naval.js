// NAVAL (1 Dec 2026, World Update 3, batch 3): Blight's ship refitted (wallet.pq 7 -> 8), iron plates from the Blacksmith, and the hunters Blight sends.
// The phone's side is naval.js. Solo: every player has their own.
//   wallet.nav  = { h: 1 the hull is re-planked, i: 1 the iron plating is on, g: cannons mounted 0..4, ht: when the hunter now out was sent (0 = none),
//                   hn: when the last one was sent, hy: what was sent ('sloop' | 'pair' | 'brig', NAV.kinds), hk: hunters sunk }
//   wallet.kit.iron = iron plates you carry (navIron at the Blacksmith's)
//   navIron {n}   the Blacksmith makes n iron plates: IRON_GOLD gold chunks + IRON_COINS coins each (from pq 7: he has a reason to make them)
//   navPart {part: 'hull' | 'iron' | 'gun'}   one part of the refit, its materials taken in the same transaction. hull first; then the plating and the
//                 cannons (one a call, 4 in all), in any order. The last of the three moves wallet.pq 7 -> 8.
//   navHunt       a hunter is sent after you (the phone asks when its own clock says; refused under huntGap since the last). THE SERVER picks what comes:
//                 before the refit always a sloop; after it a brig 20%, a pair of sloops 25%, else a sloop. Returns {t, k}.
//   navSink       you sank all of it in her (pq 8): refused under that kind's min seconds after navHunt, once a hunter. Pays that kind's coins, and its
//                 crate odds a crate (wood or iron; a brig's crate is double). 2 Dec: the fight is ~3x longer now (2-4 min), so the pay is too.
//                 (4 Dec) the shortest fights are 90 / 120 / 135 s now (they were 30 / 40 / 45: a script sank one every 150 s for ~19,000 coins an hour), and
//                 hunters pay NAV_DAY coins a day at most (Sydney's day, w.day.nvd / w.day.nv). Over it a sink pays 0, quietly, like Joe's fish limit; the crate still drops.
//   (2 Dec, REPAIR: his ask "how can i repair my ship after a battle? ... walk around on the ship and repair parts that need repairing")
//   wallet.nav.dm = her damage that STAYS between fights: { h0..h5: a hole in her side (1 | 2 big), f0..f5: a fire on the deck over that hole,
//                   r0..r3: a broken rail, s0 | s1: a torn sail (main | fore, 1 | 2), g0..g3: a smashed cannon (only one she has) }; hd = the hunt it came from
//   navDmg {dm}   after a fight in her (pq 8): the phone says where she was hit. CLAMPED here: only once a hunt (N.hd), only within 20 min of navHunt,
//                 only known spots, never more than FIX.cap[that kind] steps of harm, and no more than 1 + one per FIX.per seconds since navHunt. Never mends.
//   navFix {spot} one spot mended, its materials taken in the same transaction (FIX.cost: per step for holes and sails). A hole under a fire: fire first.
//   wallet.nav.lb = { barrel id: when you broke it open }   (2 Dec, his ask: "barrels on islands also have wood in them")
//   navLoot {id}  one barrel broken open: LOOT.wood wood, sometimes an iron plate (from pq 7) or a few coins. That barrel is empty for LOOT.gap (per player).
// Hooked into index.js with ONE line after the pirate quest's:   Object.assign(OPS, require('./naval.js')({ tx, bad, spend, flag }));
// THE SAME NUMBERS LIVE IN naval.js (NAV): change both.
const NAV = { hullWood: 60, plates: 8, ironGold: 30, ironCoins: 200, guns: 4, gunCoins: 2500, huntGap: 150000, crateWood: [8, 14], crateIron: 1,
  crateSmall: [4, 7],   // (24 Dec 2026, Chris: "they didn't leave any rewards. So let's make them drop coins, make them drop loot") no luck with the crate: a small one with wood, never nothing
  /* min: the shortest fight there can be, s. (24 Dec 2026: was 90 / 120 / 135, and he could not sink before that. What limits the coins is huntGap and NAV_DAY) */
  kinds: { sloop: { coins: 600, min: 12, crate: 0.35 }, pair: { coins: 900, min: 24, crate: 0.5 }, brig: { coins: 1200, min: 20, crate: 1 } } };
const NAV_DAY = 3000;   // (4 Dec) the most coins the hunters pay one player in a day
const FIX = { cost: { h: { wood: 4 }, r: { wood: 3 }, s: { coins: 150 }, g: { iron: 1 }, f: {} }, cap: { sloop: 4, pair: 5, brig: 6 }, per: 8, window: 20 * 60000 };
const SPOT = /^(h[0-5]|r[0-3]|s[01]|g[0-3]|f[0-5])$/;
const LOOT = { gap: 20 * 60000, wood: [6, 12], iron: 0.12, coin: 0.15, coins: [20, 60],   // (4 Dec, his ask) wood was 3-8
  ids: ['cay0', 'cay1', 'rock0', 'rock1', 'cove0', 'cove1', 'am0', 'am1', 'am2',
    'cay2', 'cay3', 'rock2', 'rock3', 'cove2', 'cove3', 'am3', 'am4', 'key0', 'key1', 'key2', 'reef0', 'reef1', 'smug0', 'smug1', 'rot0', 'rot1'] };   // (4 Dec) 9 -> 26: naval.js NB.list
// the harm the phone reports, added to what she already has: holes first, then rails, sails, guns, fires (a fire needs its hole); at most `left` steps
function clampDmg(dm, want, left, guns) {
  const ord = k => 'hrsgf'.indexOf(k[0]);
  for (const k of Object.keys(want || {}).filter(k => SPOT.test(k)).sort((a, b) => ord(a) - ord(b) || (a < b ? -1 : 1))) {
    if (left <= 0) break; if (k[0] === 'g' && +k[1] >= guns) continue; if (k[0] === 'f' && !dm['h' + k[1]]) continue;
    const top = k[0] === 'h' || k[0] === 's' ? 2 : 1, v = Math.min(top, Math.max(0, want[k] | 0)), was = dm[k] | 0; if (v <= was) continue;
    const inc = Math.min(v - was, left); dm[k] = was + inc; left -= inc;
  }
  return dm;
}
module.exports = ({ tx, bad, spend, flag, dayKey }) => {
  const nav = w => (w.nav && typeof w.nav === 'object' ? w.nav : (w.nav = {}));
  const kit = w => (w.kit = w.kit || {});
  const out = (w, N) => ({ s: w.pq | 0, h: N.h ? 1 : 0, i: N.i ? 1 : 0, g: N.g | 0, wood: kit(w).wood | 0, iron: kit(w).iron | 0, c: w.c });
  return {
    navIron: (uid, d) => tx(uid, w => {
      if ((w.pq | 0) < 7) bad('Not yet.'); const n = d && d.n != null ? d.n : 1; if (!Number.isInteger(n) || n < 1 || n > 20) bad('Bad amount.');
      const K = kit(w); if ((K.gold | 0) < n * NAV.ironGold) bad('You need ' + n * NAV.ironGold + ' gold chunks.');
      spend(w, n * NAV.ironCoins); K.gold = (K.gold | 0) - n * NAV.ironGold; K.iron = (K.iron | 0) + n; return { iron: K.iron, gold: K.gold };
    }),
    navPart: (uid, d) => tx(uid, w => {
      const s = w.pq | 0, N = nav(w), K = kit(w), p = d && d.part; if (s < 7) bad('Not yet.'); let got = false;
      if (s === 7 && !N.h && !(w.pqx && w.pqx.cove)) bad('Not yet.');   // (4 Dec) not before you have been back to the cove and found Blight gone (functions/pirate.js pqCove)
      if (s === 7) {
        if (p === 'hull') { if (!N.h) { if ((K.wood | 0) < NAV.hullWood) bad('You need ' + NAV.hullWood + ' wood.'); K.wood = (K.wood | 0) - NAV.hullWood; N.h = 1; got = true; } }
        else if (p === 'iron') { if (!N.h) bad('Not yet.'); if (!N.i) { if ((K.iron | 0) < NAV.plates) bad('You need ' + NAV.plates + ' iron plates.'); K.iron = (K.iron | 0) - NAV.plates; N.i = 1; got = true; } }
        else if (p === 'gun') { if (!N.h) bad('Not yet.'); if ((N.g | 0) < NAV.guns) { spend(w, NAV.gunCoins); N.g = (N.g | 0) + 1; got = true; } }
        else bad('No such part.');
        if (N.h && N.i && (N.g | 0) >= NAV.guns) w.pq = 8;
      }
      return Object.assign(out(w, N), { got });
    }),
    navHunt: (uid) => tx(uid, w => {
      if ((w.pq | 0) < 7) bad('Not yet.'); const N = nav(w), now = Date.now(); if (now - (+N.hn || 0) < NAV.huntGap) bad('Not yet.');
      const r = Math.random(); N.hy = (w.pq | 0) < 8 ? 'sloop' : r < 0.2 ? 'brig' : r < 0.45 ? 'pair' : 'sloop';
      N.hn = now; N.ht = now; const pay = Math.max(0, Math.min(NAV.kinds[N.hy].coins, NAV_DAY - (w.day && w.day.nvd === dayKey() ? w.day.nv | 0 : 0))); return { t: now, k: N.hy, pay };
    }),
    navSink: (uid, d) => tx(uid, w => {
      if ((w.pq | 0) < 8) bad('Not yet.'); const N = nav(w), K = kit(w); if (!N.ht) bad('No hunter.');
      const Y = NAV.kinds[N.hy] || NAV.kinds.sloop, big = N.hy === 'brig' ? 2 : 1; if (Date.now() - N.ht < Y.min * 1000) bad('Too quick.');
      N.ht = 0; N.hk = (N.hk | 0) + 1; let crate = null;
      const dk = dayKey(); if (w.day.nvd !== dk) { w.day.nvd = dk; w.day.nv = 0; } const pay = Math.max(0, Math.min(N.hy === 'pair' && d && d.n === 1 ? Y.coins / 2 : Y.coins, NAV_DAY - (w.day.nv | 0))); w.day.nv = (w.day.nv | 0) + pay; w.c += pay;
      const u0 = global.M2_INV ? global.M2_INV.used(w) : -1;   // (4 Dec) THE BACKPACK (functions/inv.js): a crate that does not fit floats away (crate.full); the coins are still paid
      if (Math.random() < Y.crate) { if (Math.random() < 0.5) { const n = (NAV.crateWood[0] + Math.floor(Math.random() * (NAV.crateWood[1] - NAV.crateWood[0] + 1))) * big; K.wood = (K.wood | 0) + n; crate = { wood: n }; } else { K.iron = (K.iron | 0) + NAV.crateIron * big; crate = { iron: NAV.crateIron * big }; } }
      else { const n = NAV.crateSmall[0] + Math.floor(Math.random() * (NAV.crateSmall[1] - NAV.crateSmall[0] + 1)); K.wood = (K.wood | 0) + n; crate = { wood: n }; }
      if (crate && u0 >= 0 && global.M2_INV.over(w, u0)) { if (crate.wood) K.wood -= crate.wood; else K.iron -= crate.iron; crate.full = 1; }
      return { got: pay, crate, c: w.c, wood: K.wood | 0, iron: K.iron | 0, hk: N.hk };
    }).catch(async e => { if (e && e.message === 'Too quick.' && flag) await flag(uid, 'hunter sunk too fast'); throw e; }),
    navDmg: (uid, d) => tx(uid, w => {
      if ((w.pq | 0) < 8) bad('Not yet.'); const N = nav(w), now = Date.now();
      if (!N.hn || now - N.hn > FIX.window) bad('No fight.'); if (N.hd === N.hn) bad('Already.');
      const old = N.dm && typeof N.dm === 'object' ? N.dm : {}, want = d && d.dm && typeof d.dm === 'object' ? d.dm : {};
      const left = Math.min(FIX.cap[N.hy] || 4, 1 + Math.floor((now - N.hn) / 1000 / FIX.per));
      N.dm = clampDmg(Object.assign({}, old), want, left, N.g | 0); N.hd = N.hn; return { dm: N.dm };
    }),
    navFix: (uid, d) => tx(uid, w => {
      if ((w.pq | 0) < 8) bad('Not yet.'); const N = nav(w), K = kit(w), k = d && d.spot, dm = N.dm && typeof N.dm === 'object' ? N.dm : {};
      if (typeof k !== 'string' || !SPOT.test(k) || !dm[k]) bad('Nothing to fix.');
      if (k[0] === 'h' && dm['f' + k[1]]) bad('Put the fire out first.');
      const c = FIX.cost[k[0]], n = k[0] === 'h' || k[0] === 's' ? Math.max(1, dm[k] | 0) : 1;
      if (c.wood && (K.wood | 0) < c.wood * n) bad('You need ' + c.wood * n + ' wood.');
      if (c.iron && (K.iron | 0) < c.iron) bad('You need an iron plate.');
      if (c.coins) spend(w, c.coins * n);
      if (c.wood) K.wood = (K.wood | 0) - c.wood * n; if (c.iron) K.iron = (K.iron | 0) - c.iron;
      delete dm[k]; N.dm = dm; return Object.assign(out(w, N), { dm, spot: k });
    }),
    navLoot: (uid, d) => tx(uid, w => {
      /* (14 Dec, his word: "allow people to break barrels in the deep seas whenever") no quest step needed any more */
      const id = d && d.id; if (typeof id !== 'string' || !LOOT.ids.includes(id)) bad('No such barrel.');
      const N = nav(w), K = kit(w), now = Date.now(), L = N.lb && typeof N.lb === 'object' ? N.lb : (N.lb = {});
      if (now - (+L[id] || 0) < LOOT.gap) bad('Empty.');
      L[id] = now; for (const k of Object.keys(L)) if (!LOOT.ids.includes(k)) delete L[k];
      const wood = LOOT.wood[0] + Math.floor(Math.random() * (LOOT.wood[1] - LOOT.wood[0] + 1)); K.wood = (K.wood | 0) + wood;
      let iron = 0, coins = 0; const r = Math.random();
      if (r < LOOT.iron && (w.pq | 0) >= 7) { iron = 1; K.iron = (K.iron | 0) + 1; }
      else if (r < LOOT.iron + LOOT.coin) { coins = LOOT.coins[0] + Math.floor(Math.random() * (LOOT.coins[1] - LOOT.coins[0] + 1)); w.c += coins; }
      return { id, wood, iron, coins, lb: L, t: now, c: w.c, kwood: K.wood | 0, kiron: K.iron | 0 };
    }),
  };
};
module.exports.NAV = NAV; module.exports.FIX = FIX; module.exports.LOOT = LOOT;
