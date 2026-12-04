// WRECK REEF AND THE GHOST CREW (2 Dec 2026, World Update 3, batch 5). The phone's side is reef.js. Solo: every player has their own.
// The quest step is wallet.pq. At pq 11 (The Reckoning launched) three things are needed before the fog, from three islands, in any order:
//   wallet.b5 = { ghost, lantern, map }  (each 1 when won). This file sets ghost; Brinekin Deep sets lantern, Smuggler's Cove map. Whichever op sets the
//   LAST of the three moves pq 11 -> 12 in the same transaction.
//   wallet.reef = { it: { capt: 1, ... } a lost thing you have picked up, fr: { capt: 1, ... } a ghost you have freed (handed it back) }
//   reefItem {k}   pick up a ghost's lost thing on the reef (from pq 11). Asked again: nothing changes.
//   reefFree {k}   hand it back: that ghost is freed. Needs the thing.
//   reefCrew       all four freed: THE GHOST CREW joins (b5.ghost = 1), and pq 11 -> 12 if the lantern and the map are in too.
// Hooked into index.js with ONE line after kraken's:   Object.assign(OPS, require('./reef.js')({ tx, bad }));
// THE SAME KEYS LIVE IN reef.js (RF_K): change both.
const K = ['capt', 'deck', 'nav', 'bosun'];
const B5 = ['ghost', 'lantern', 'map'];
const REEF_MIN = 30000;   // (4 Dec) ms from the first reefItem (wallet.reef.t0) before the crew can join: four ghosts found and handed back take longer
module.exports = ({ tx, bad, flag }) => {
  const reef = w => { const R = w.reef = w.reef && typeof w.reef === 'object' ? w.reef : {}; R.it = R.it && typeof R.it === 'object' ? R.it : {}; R.fr = R.fr && typeof R.fr === 'object' ? R.fr : {}; return R; };
  const key = d => { const k = d && d.k; if (!K.includes(k)) bad('No such thing.'); return k; };
  return {
    reefItem: (uid, d) => tx(uid, w => { if ((w.pq | 0) < 11) bad('Not yet.'); const k = key(d), R = reef(w); if (!R.t0) R.t0 = Date.now(); if (!R.fr[k]) R.it[k] = 1; return { it: R.it, fr: R.fr }; }),
    reefFree: (uid, d) => tx(uid, w => { if ((w.pq | 0) < 11) bad('Not yet.'); const k = key(d), R = reef(w); if (!R.it[k] && !R.fr[k]) bad('You have not found it.');
      R.fr[k] = 1; delete R.it[k]; return { it: R.it, fr: R.fr }; }),
    reefCrew: (uid) => tx(uid, w => { if ((w.pq | 0) < 11) bad('Not yet.'); const R = reef(w); if (!K.every(k => R.fr[k])) bad('Not yet.');
      const b = w.b5 = w.b5 && typeof w.b5 === 'object' ? w.b5 : {}; if (!b.ghost && Date.now() - (+R.t0 || 0) < REEF_MIN) bad('Too quick.'); b.ghost = 1;
      if ((w.pq | 0) === 11 && B5.every(k => b[k])) w.pq = 12;
      return { s: w.pq | 0, b5: b }; }).catch(async e => { if (e && e.message === 'Too quick.' && flag) await flag(uid, 'ghost crew too fast'); throw e; }),
  };
};
module.exports.KEYS = K;
