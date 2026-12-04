// SMUGGLER'S COVE (2 Dec 2026, World Update 3, batch 5): Captain Isla Vane's cannon duel and the smugglers' market. The phone's side is smug.js.
// Solo: every player has their own. The quest step is wallet.pq (11 = The Reckoning launched, "Sail for the fog").
//   wallet.b5   = { ghost, lantern, map }  the three things batch 5 needs before the fog can be crossed (Wreck Reef, Brinekin Deep, here). When all three
//                 are set the quest moves 11 -> 12, IN THE SAME TRANSACTION as whichever of the three is won last (the other two islands' ops do the same).
//   wallet.smug = { t: when her duel began (smDuel), pow: Double Powder kegs held, sails: 1 the Black Sails are yours }
//   smDuel        pq >= 11 and no map yet: the duel with her brig begins (the clock starts). Asked again, it starts again (a lost duel is fought again).
//   smWin         she has struck her colours: b5.map = 1 (and pq 11 -> 12 if the ghost crew and the lantern are already won). Refused under MIN_MS after
//                 smDuel (the phone holds her at a sliver of health for 45 s, naval.js's brig rule) and over MAX_MS after it.
//   smBuy {id}    THE SMUGGLERS' MARKET (from pq 11): coins (and crystals, kit.cry) taken here.
//                   sails   Black Sails for The Reckoning, once
//                   powder  Double Powder: one keg = one fight at double damage (the phone spends it with smPowder when a fight starts); up to POW_MAX held
//                   timber  Shipwright's Crate: every hole, rail, sail, cannon and fire on her mended at once (wallet.nav.dm cleared); only when she is damaged
//                   chest   Contraband Chest: a roll of LOOT (coins, wood + iron, crystals, 1 in 20 a big win), paid here
//   smPowder      one keg of Double Powder used (a fight has begun).
// Hooked into index.js with ONE line after kraken's:   Object.assign(OPS, require('./smug.js')({ tx, bad, spend, flag }));
// THE SAME NUMBERS LIVE IN smug.js (SMN.shop, SMN.min, SMN.loot): change both.
const MIN_MS = 40000, MAX_MS = 30 * 60000, POW_MAX = 5;
const SHOP = {
  sails: { coins: 30000, cry: 15, once: 1 },
  powder: { coins: 5000 },
  timber: { coins: 8000 },
  chest: { coins: 12000, cry: 3 },
};
// the chest: [up to this roll, what it holds]
// (4 Dec, his call: the price stays, the payouts are cut so a chest is a gamble that loses on average) expected back: 9,075 coins + 1 crystal
// (and 30% wood + iron) for 12,000 coins + 3 crystals; 1 in 20 is the big win, 25,000-35,000. Was 16,250 coins + 1.9 crystals (it paid to open).
const LOOT = [[0.45, { coins: [9000, 13000] }], [0.75, { wood: [40, 80], iron: [2, 4] }], [0.90, { coins: [15000, 20000] }], [0.95, { cry: [15, 25] }], [1, { coins: [25000, 35000] }]];
const rint = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
module.exports = ({ tx, bad, spend, flag }) => {
  const sm = w => (w.smug && typeof w.smug === 'object' ? w.smug : (w.smug = {}));
  const b5 = w => (w.b5 && typeof w.b5 === 'object' ? w.b5 : (w.b5 = {}));
  const kit = w => (w.kit && typeof w.kit === 'object' ? w.kit : (w.kit = {}));
  const out = w => { const S = sm(w), K = kit(w); return { sm: { pow: S.pow | 0, sails: S.sails ? 1 : 0 }, b5: b5(w), s: w.pq | 0, c: w.c, cry: K.cry | 0, wood: K.wood | 0, iron: K.iron | 0 }; };
  return {
    smDuel: (uid) => tx(uid, w => { if ((w.pq | 0) < 11) bad('Not yet.'); if (b5(w).map) bad('Already won.'); sm(w).t = Date.now(); return out(w); }),
    smWin: (uid) => tx(uid, w => { const S = sm(w), B = b5(w); if ((w.pq | 0) < 11) bad('Not yet.');
      if (B.map) return Object.assign(out(w), { got: false });
      const dt = Date.now() - (+S.t || 0); if (!S.t || dt > MAX_MS) bad('No duel.'); if (dt < MIN_MS) bad('Too quick.');
      B.map = 1; S.t = 0; if (B.ghost && B.lantern && B.map && (w.pq | 0) === 11) w.pq = 12;
      return Object.assign(out(w), { got: true }); }).catch(async e => { if (e && e.message === 'Too quick.' && flag) await flag(uid, 'smuggler duel too fast'); throw e; }),
    smBuy: (uid, d) => tx(uid, w => { const id = d && d.id, it = Object.prototype.hasOwnProperty.call(SHOP, id) ? SHOP[id] : null; if (!it) bad('No such thing.');
      if ((w.pq | 0) < 11) bad('Not yet.'); const S = sm(w), K = kit(w); K.cry = K.cry | 0;
      if (id === 'sails' && S.sails) bad('Already yours.');
      if (id === 'powder' && (S.pow | 0) >= POW_MAX) bad('You cannot carry more.');
      const N = w.nav && typeof w.nav === 'object' ? w.nav : null;
      if (id === 'timber' && !(N && N.dm && Object.keys(N.dm).length)) bad('Nothing to fix.');
      if (it.cry && K.cry < it.cry) bad('You need ' + it.cry + ' crystals.');
      spend(w, it.coins); if (it.cry) K.cry -= it.cry;
      let loot = null;
      if (id === 'sails') S.sails = 1;
      else if (id === 'powder') S.pow = (S.pow | 0) + 1;
      else if (id === 'timber') N.dm = {};
      else if (id === 'chest') { const r = Math.random(), L = LOOT.find(q => r < q[0])[1]; loot = {};
        if (L.coins) { loot.coins = rint(L.coins[0], L.coins[1]); w.c += loot.coins; }
        if (L.wood) { loot.wood = rint(L.wood[0], L.wood[1]); K.wood = (K.wood | 0) + loot.wood; }
        if (L.iron) { loot.iron = rint(L.iron[0], L.iron[1]); K.iron = (K.iron | 0) + loot.iron; }
        if (L.cry) { loot.cry = rint(L.cry[0], L.cry[1]); K.cry += loot.cry; } }
      return Object.assign(out(w), { id, loot }); }),
    smPowder: (uid) => tx(uid, w => { const S = sm(w); if (!((S.pow | 0) > 0)) bad('None left.'); S.pow = (S.pow | 0) - 1; return out(w); }),
  };
};
module.exports.SHOP = SHOP;
module.exports.LOOT = LOOT;
