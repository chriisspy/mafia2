// CROSSING THE FOG AND THE KRAKEN REMATCH (2 Dec 2026, World Update 3, batch 6). The phone's side is fog.js (the fight is kraken.js's deck fight, winnable now).
// Solo: every player has their own. The quest step is wallet.pq (12 = "Cross the fog": batch 5's three things are won, wallet.b5 = {ghost, lantern, map}).
//   wallet.fog = { t: when the kraken rose in the fog (fogStart), won: when it died }
//   fogStart   pq 12 with all three of batch 5's things: the kraken rises in the fog, the clock starts. Asked again (a lost fight is fought again: you are washed
//              back out of the fog, nothing lost), it starts again. From pq 13 it is a no-op.
//   fogWin     pq 12 -> 13: the kraken is dead, the fog parts, Rot Island lies open. Refused under MIN_MS after fogStart (the phone keeps it alive until
//              then: fog.js FGN.minFight) and over MAX_MS after it. Asked again from pq 13: got false, nothing changes.
// Hooked into index.js with ONE line after reef's:   Object.assign(OPS, require('./fog.js')({ tx, bad, flag }));
// THE SAME NUMBERS LIVE IN fog.js (fgLocal, FGN.minFight): change both.
const MIN_MS = 60000, MAX_MS = 30 * 60000;
module.exports = ({ tx, bad, flag }) => {
  const fg = w => (w.fog && typeof w.fog === 'object' ? w.fog : (w.fog = {}));
  const ready = w => { const B = w.b5 && typeof w.b5 === 'object' ? w.b5 : {}; return !!(B.ghost && B.lantern && B.map); };
  return {
    fogStart: (uid) => tx(uid, w => { if (!w) return null; const s = w.pq | 0; if (s < 12 || !ready(w)) bad('Not yet.'); if (s === 12) fg(w).t = Date.now(); return { s }; }),
    fogWin: (uid) => tx(uid, w => { if (!w) return null; const s = w.pq | 0, F = fg(w); if (s < 12 || !ready(w)) bad('Not yet.'); const got = s === 12;
      if (got) { const dt = Date.now() - (+F.t || 0); if (!F.t || dt > MAX_MS) bad('No fight.'); if (dt < MIN_MS) bad('Too quick.'); w.pq = 13; F.t = 0; F.won = Date.now(); }
      return { s: w.pq | 0, got }; }).catch(async e => { if (e && e.message === 'Too quick.' && flag) await flag(uid, 'fog kraken too fast'); throw e; }),
  };
};
module.exports.MIN_MS = MIN_MS;
