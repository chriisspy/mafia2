// THE DEEP OCEAN (1 Dec 2026, World Update 3): the islands you have found and their buried chests. The phone's side is sea.js.
//   wallet.sea = { isl: { cay: 1, rock: 1 }, ch: { cay: 1 } }     isl = islands you have set foot on, ch = chests you have dug up
// Hooked into index.js with ONE line after the OPS table:   Object.assign(OPS, require('./sea.js')({ tx, bad }));
// THE SAME ISLAND IDS LIVE IN assets/sea/sea.json (tools/make_sea.py ISLES): add an island in both.
const ISLES = { cay: 1, rock: 1, cove: 0, amethyst: 0, key: 0, reef: 0, smug: 0, deep: 0, rot: 0 };   // (2 Dec: Castaway Key, kraken.js; Wreck Reef, reef.js: no chests)
//   // 1 = a chest is buried there. (batch 2: Dead Calm Cove and Amethyst Cay, assets/pirate/pirate.json: no chests)
const C = require('./catalog.json');
const CHEST = 500;   // coins in a buried chest: once per island per player (sea.js CHEST_COINS only shows it)
module.exports = ({ tx, bad }) => {
  const sea = w => { const S = w.sea = w.sea || {}; S.isl = S.isl || {}; S.ch = S.ch || {}; return S; };
  const isle = d => { const id = String((d && d.id) || ''); if (!Object.prototype.hasOwnProperty.call(ISLES, id)) bad('No such island.'); return id; };
  return {
    // you landed on an island: first = true the first time (the phone plays NEW ISLAND UNLOCKED). Pays nothing, so there is nothing to cheat for.
    seaIsle: (uid, d) => tx(uid, w => { const S = sea(w), id = isle(d), first = !S.isl[id]; S.isl[id] = 1; return { first, isl: S.isl }; }),
    // the chest buried on an island you have found: once
    seaChest: (uid, d) => tx(uid, w => { const S = sea(w), id = isle(d); if (!ISLES[id]) bad('No chest there.'); if (!C.rods.some(r => r.deep && w.kit && w.kit.rods && w.kit.rods[r.id])) bad('You need a Titanium Rod.');   /* (4 Dec) the sea is reached only with a deep rod */ if (!S.isl[id]) bad('You have not found that island.'); if (S.ch[id]) bad('That chest is empty.');
      S.ch[id] = 1; w.c = (w.c | 0) + CHEST; return { got: CHEST, c: w.c }; }),
  };
};
