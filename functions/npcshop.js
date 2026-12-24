// THE MARKET'S KEEPERS (11 Dec 2026, his ask: the market is "run by NPCs. They sell different things, some good deals some normal priced",
// "some may sell crystals for 2500 coins").
// ONE FILE, run by BOTH sides: the server (functions/market.js, op npcBuy) and the phone (market.js loads this very file), so the
// stall you look at is always the stall the server sells from. Nothing here is secret: what a stall sells today comes from the DAY
// (Sydney's date, the server's dayKey) and the stall's number, the same for every player in every world.
//   STALLS[plot] = who keeps it, its name, its awning colour (0 red, 1 blue, 2 green) and what it can have.
//   stock(day, decorPrice) -> {plot: [{k, t, id, n (how many one buy gives), price, was (the normal price, when today's is a deal), lim (buys a day, each player)}]}
//     t: 'dec' a decoration | 'bait' | 'wood' | 'stone' | 'gold' (chunks) | 'cry' (a crystal)
// All the names, goods, prices and limits are mine (unconfirmed by him), except the crystal's 2,500.
(function (root, make) { if (typeof module === 'object' && module.exports) module.exports = make(); else root.NPCSHOP = make(); })(typeof self !== 'undefined' ? self : this, function () {
  const STALLS = {
    0: { id: 'pia', keeper: 'Pia', name: "PIA'S GARDEN", col: 2, show: 3, lim: 3, deal: [.6, .8],
      pool: ['sprout', 'potplant', 'bush', 'flowers', 'widebush', 'pine', 'tallpine'].map(id => ({ t: 'dec', id, n: 1 })) },
    1: { id: 'odette', keeper: 'Odette', name: 'ODETTE HOME', col: 0, show: 3, lim: 2, deal: [.65, .85],
      pool: ['rug', 'sign', 'lamptable', 'mailbox', 'floorlamp', 'bench', 'snowman', 'streetlamp', 'wanted', 'campfire', 'firebarrel'].map(id => ({ t: 'dec', id, n: 1 })) },
    2: { id: 'bram', keeper: 'Bram', name: 'BRAMS TACKLE', col: 1, show: 1, lim: 5, deal: [.6, .8], dealOdds: .4,
      pool: [{ t: 'bait', id: 'bait', n: 10, price: 30 }] },
    3: { id: 'hank', keeper: 'Hank', name: 'HANK SUPPLY', col: 0, show: 3, lim: 4, deal: [.7, .85],
      pool: [{ t: 'wood', id: 'wood', n: 8, price: 80 }, { t: 'stone', id: 'stone', n: 8, price: 60 }, { t: 'gold', id: 'gold', n: 20, price: 30 }] },
    5: { id: 'saffi', keeper: 'Saffi', name: 'SAFFI CURIOS', col: 2, show: 2, lim: 1, deal: [.7, .85],
      pool: ['poker', 'neon', 'robot', 'arcade', 'fountain', 'safe', 'teleporter', 'hologram', 'chest', 'statue'].map(id => ({ t: 'dec', id, n: 1 })) },
    6: { id: 'vesper', keeper: 'Vesper', name: 'VESPER', col: 1, show: 1, lim: 1, deal: null,
      pool: [{ t: 'cry', id: 'cry', n: 1, price: 2500 }] },
  };
  // a small seeded dice (mulberry32) from a string
  const seed = s => { let h = 1779033703 ^ s.length; for (let i = 0; i < s.length; i++) { h = Math.imul(h ^ s.charCodeAt(i), 3432918353); h = h << 13 | h >>> 19; } return () => { h = Math.imul(h ^ (h >>> 16), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; }; };
  const round5 = n => Math.max(5, Math.round(n / 5) * 5);
  function stock(day, decorPrice) {
    const out = {};
    for (const plot of Object.keys(STALLS)) {
      const S = STALLS[plot], r = seed(String(day) + ':' + plot), pool = S.pool.slice(), picks = [];
      while (picks.length < S.show && pool.length) picks.push(pool.splice(Math.floor(r() * pool.length), 1)[0]);
      // one thing on the stall is today's deal (a stall with one thing: only on some days)
      const deal = S.deal && (S.show > 1 || r() < (S.dealOdds || 0)) ? Math.floor(r() * picks.length) : -1, cut = S.deal ? S.deal[0] + r() * (S.deal[1] - S.deal[0]) : 1;
      out[plot] = picks.map((it, i) => { const base = it.t === 'dec' ? (decorPrice && decorPrice(it.id)) | 0 : it.price; if (!(base > 0)) return null;
        const o = { k: String(i), t: it.t, id: it.id, n: it.n, price: base, lim: S.lim }; if (i === deal) { o.was = base; o.price = round5(base * cut); } return o; }).filter(Boolean);
    }
    return out;
  }
  return { STALLS, stock };
});
