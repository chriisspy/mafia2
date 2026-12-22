// ROT ISLAND (2 Dec 2026, World Update 3, batch 6): Captain Blight's lair, past the fog. The phone's side is rot.js; the boss is blight.js.
//   wallet.rot = { a: when you first set foot on Rot Island }
//   rotArrive   pq >= 13: you stepped ashore (asked again it changes nothing; first = the first time ever). The island being found is sea.js's seaIsle.
//   wallet.hoard = 2 once BLIGHT'S HOARD is opened (3 Dec 2026). (18 Dec: it holds twice as much now. 1 = opened when it held 30,000 + 25: functions/pqrewards.js
//   crewPay gives those players the rest and makes it 2)
//   hoardOpen   pq >= 14 (Blight beaten), once ever: his chest in the workshop pays HOARD_C coins (w.c) and HOARD_CRY crystals (kit.cry). Returns the new
//               totals so the phone repaints both. Not in index.js EARN, so it is not on the monthly leaderboard. THE SAME NUMBERS LIVE IN rot.js (HO_C, HO_CRY).
// Hooked into index.js with ONE line:   Object.assign(OPS, require('./rot.js')({ tx, bad }));
const HOARD_C = 60000, HOARD_CRY = 50;   // (18 Dec 2026, his call: was 30,000 + 25, the quest costs far more than that)
module.exports = ({ tx, bad }) => ({
  rotArrive: (uid) => tx(uid, w => { if (!w) return null; if ((w.pq | 0) < 13) bad('Not yet.');
    const R = (w.rot && typeof w.rot === 'object') ? w.rot : (w.rot = {}), first = !R.a; if (first) R.a = Date.now();
    return { first, s: w.pq | 0 }; }),
  hoardOpen: (uid) => tx(uid, w => { if (!w) return null; if ((w.pq | 0) < 14) bad('Not yet.'); if (w.hoard) bad('Already opened.');
    const K = (w.kit && typeof w.kit === 'object') ? w.kit : (w.kit = {}); w.hoard = 2; w.c = (w.c | 0) + HOARD_C; K.cry = (K.cry | 0) + HOARD_CRY;
    return { c: w.c, cry: K.cry, hoard: 2 }; }),
});
