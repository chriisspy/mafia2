// THE ARMORY (31 Dec 2026): Aldous's swords, Willa's bows, armour. The same table is in arms.js (AR): change both.
//   kit.sw 0-5 the best sword bought, kit.bw 0-4 the best bow, kit.arm 0-3 armour (1 vest, 2 plate, 3 Moonsteel mail), kit.hd what is in the hand: 'pick' | 'sword' | 'bow'.
//   bw range: how far its arrow flies (px of the mine's map). Nothing here checks it: no creature is the server's.
//   One tier at a time, in order. The coins and the ores (kit.or, as the Blacksmith's pickaxes) are checked and taken in one write.
//   The vest and the plate are the camp's own (functions/mine.js campbuy, same price, same kit.arm): bought in either place, had in both.
const AR = {
  sw: [null,
    { id: 'iron', price: 1500, dmg: 1.5 }, { id: 'steel', price: 5000, dmg: 2 }, { id: 'ember', price: 12000, need: { emb: 6 }, dmg: 2.75 },
    { id: 'moon', price: 20000, need: { moss: 5, steel: 2 }, dmg: 3.5 }, { id: 'king', price: 32000, need: { king: 2 }, dmg: 5 }],
  bw: [null,
    { id: 'short', price: 1500, dmg: 1, range: 36 }, { id: 'long', price: 5000, dmg: 1.5, range: 45 }, { id: 'moon', price: 14000, need: { moss: 4 }, dmg: 2.25, range: 54 }, { id: 'king', price: 26000, need: { king: 2 }, dmg: 3.25, range: 64 }],
  arm: [null,
    { id: 'vest', price: 2000 }, { id: 'plate', price: 8000 }, { id: 'mail', price: 22000, need: { moss: 4, steel: 3 } }],
};
const SHOP = Object.keys(AR), HANDS = ['pick', 'sword', 'bow'];

module.exports = ({ tx, spend, bad }) => {
  const lvl = (K, k) => Math.min(AR[k].length - 1, Math.max(0, K[k] | 0));
  return {
    // d.k = sw | bw | arm, d.t = the tier. Asking again for one you have gives nothing and costs nothing (a second tap, a second phone)
    armbuy: (uid, d) => tx(uid, w => {
      const k = String(d.k || ''), t = d.t; if (!SHOP.includes(k)) bad('No such thing.'); if (!Number.isInteger(t) || !AR[k][t]) bad('No such thing.');
      const K = w.kit, have = lvl(K, k); if (have >= t) return { k, t: have, had: 1 }; if (t !== have + 1) bad('Get the one before it first.');
      const P = AR[k][t], O = K.or && typeof K.or === 'object' ? K.or : (K.or = {}); if (P.need) for (const o of Object.keys(P.need)) if ((O[o] | 0) < P.need[o]) bad('You need more ore for that one.');
      spend(w, P.price); if (P.need) for (const o of Object.keys(P.need)) O[o] = (O[o] | 0) - P.need[o]; K[k] = t;
      if (k !== 'arm') K.hd = k === 'sw' ? 'sword' : 'bow';   // a new weapon goes straight into the hand
      return { k, t, or: O, hd: K.hd || 'pick' };
    }),
    // what is in the hand: only what you own
    armhand: (uid, d) => tx(uid, w => {
      const h = String(d.h || ''), K = w.kit; if (!HANDS.includes(h)) bad('No such thing.'); if (h === 'sword' && !lvl(K, 'sw') || h === 'bow' && !lvl(K, 'bw')) bad('You do not have that.');
      K.hd = h; return { hd: h };
    }),
  };
};
module.exports.AR = AR;
