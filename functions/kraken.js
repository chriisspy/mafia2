// THE KRAKEN AND PETE (2 Dec 2026, World Update 3, batch 4): the fight in the fog you are meant to lose, Prince Koral, Castaway Key, Pete's shipyard.
// The phone's side is kraken.js. Solo: every player has their own. The quest step is wallet.pq (functions/pirate.js has 1 - 7, naval.js 8).
//   wallet.kr = { t: when the kraken last rose (krStart), sh: { hull: 1, deck: 1, rig: 1, guns: 1, ... } what is built on THE RECKONING, l: 1 she is launched }
//   krStart        pq 8, the kraken rises (the phone says so at the fog wall): the clock starts. Asked again, it starts again.
//   krSeen         pq 8 -> 9: the fight, Prince Koral and the eyes closing have been seen, you have washed up on Castaway Key. Refused under MIN_MS
//                  after krStart (2 Dec: the fight is played now, ~2 min to take out 6 arms; the shortest honest way through, your health gone at once,
//                  is still ~60 s of rise, rage, crush, the dark and Koral; it can be skipped only once seen, and then the clock is long gone).
//   krPete         pq 9 -> 10: you have met Pete.
//   krBuild {id}   (2 Dec, his ask: "the whole Pete shop and some of the interaction should be about rebuilding the ship to go back out and to finish him
//                  once and for all") one stage of THE RECKONING on Pete's slipway (from pq 10): its wood (kit.wood), iron plates (kit.iron), coins and crystals
//                  (kit.cry) taken in the same transaction. Each once. The core (hull -> deck -> rig) in that order; the fittings once her hull is built
//                  (the spyglass once she has masts). krBuy is the same op (the old shop's name).
//   krLaunch       pq 10 -> 11: she goes down the slip. Only with the core built. Her damage (wallet.nav.dm, from Blight's ship) is cleared: she is new.
// Hooked into index.js with ONE line after naval's:   Object.assign(OPS, require('./kraken.js')({ tx, bad, spend, flag }));
// THE SAME NUMBERS LIVE IN kraken.js (KRN.yard, KRN.min): change both.
const MIN_MS = 50000;
const YARD = {
  hull: { wood: 120, coins: 6000 },
  deck: { wood: 80, coins: 5000, need: 'hull' },
  rig: { coins: 8000, need: 'deck' },
  guns: { coins: 18000, cry: 8, need: 'hull' },
  copper: { coins: 12000, iron: 5, need: 'hull' },
  ram: { coins: 15000, iron: 4, cry: 5, need: 'hull' },
  harpoon: { coins: 25000, cry: 12, need: 'hull' },
  spyglass: { coins: 5000, need: 'rig' },
};
const CORE = ['hull', 'deck', 'rig'];
module.exports = ({ tx, bad, spend, flag }) => {
  const kr = w => (w.kr && typeof w.kr === 'object' ? w.kr : (w.kr = {}));
  const build = (uid, d) => tx(uid, w => { const id = d && d.id, it = Object.prototype.hasOwnProperty.call(YARD, id) ? YARD[id] : null; if (!it) bad('No such thing.');
    if ((w.pq | 0) < 10) bad('Not yet.'); const K = kr(w), sh = K.sh = K.sh && typeof K.sh === 'object' ? K.sh : {}; if (sh[id]) bad('Already built.');
    if (it.need && !sh[it.need]) bad('Not yet.');
    const kit = w.kit = w.kit || {}; kit.cry = kit.cry | 0;
    if (it.wood && (kit.wood | 0) < it.wood) bad('You need ' + it.wood + ' wood.');
    if (it.iron && (kit.iron | 0) < it.iron) bad('You need ' + it.iron + ' iron plates.');
    if (it.cry && kit.cry < it.cry) bad('You need ' + it.cry + ' crystals.');
    spend(w, it.coins); if (it.wood) kit.wood = (kit.wood | 0) - it.wood; if (it.iron) kit.iron = (kit.iron | 0) - it.iron; if (it.cry) kit.cry -= it.cry;
    sh[id] = 1; return { sh, cry: kit.cry, wood: kit.wood | 0, iron: kit.iron | 0, c: w.c }; });
  return {
    krStart: (uid) => tx(uid, w => { const s = w.pq | 0; if (s < 8) bad('Not yet.'); if (s === 8) kr(w).t = Date.now(); return { s }; }),
    krSeen: (uid) => tx(uid, w => { const s = w.pq | 0, K = kr(w); if (s < 8) bad('Not yet.'); const got = s === 8;
      if (got) { if (!K.t) bad('No fight.'); if (Date.now() - K.t < MIN_MS) bad('Too quick.'); w.pq = 9; }   // (4 Dec) no krStart, no clock: refused (it used to pass)
      return { s: w.pq | 0, got }; }).catch(async e => { if (e && (e.message === 'Too quick.' || e.message === 'No fight.') && flag) await flag(uid, e.message === 'No fight.' ? 'kraken scene with no fight' : 'kraken scene too fast'); throw e; }),
    krPete: (uid) => tx(uid, w => { const s = w.pq | 0; if (s < 9) bad('Not yet.'); const got = s === 9; if (got) w.pq = 10; return { s: w.pq | 0, got }; }),
    krBuild: build,
    krBuy: build,
    krLaunch: (uid) => tx(uid, w => { const s = w.pq | 0, K = kr(w), sh = K.sh || {}; if (s < 10) bad('Not yet.'); const got = s === 10;
      if (got) { if (!CORE.every(k => sh[k])) bad('She is not finished.'); w.pq = 11; K.l = 1; if (w.nav && typeof w.nav === 'object') w.nav.dm = {}; }
      return { s: w.pq | 0, got }; }),
  };
};
module.exports.YARD = YARD;
module.exports.SHOP = YARD;
