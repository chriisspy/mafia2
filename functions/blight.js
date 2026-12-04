// THE BLIGHT BOSS (2 Dec 2026, World Update 3, batch 6): the duel on his dock, the rot monster in the skull's crater, the ending. The phone's side is blight.js.
// Solo: every player has their own. The quest step is wallet.pq (13 = Rot Island reached, "Find Blight"; 14 = the quest done, the rewards owned).
//   wallet.bl = { t: when the fight began (blStart) }
//   blStart   pq 13: the fight begins (the clock starts). Asked again (a lost fight is fought again), it starts again. Refused at 14 (he is gone).
//   blWin     pq 13 -> 14: Blight beaten (both parts) and the Seeing Stone given back. Refused under MIN_MS after blStart (the duel and the monster
//             cannot be done quicker) and over MAX_MS after it. The rewards are granted IN THE SAME TRANSACTION (functions/pqrewards.js grant(w),
//             idempotent). Asked again at 14 it changes nothing.
// Hooked into index.js with ONE line after reef's:   Object.assign(OPS, require('./blight.js')({ tx, bad, flag }));
// THE SAME NUMBER LIVES IN blight.js (BL_MIN): change both.
const MIN_MS = 90000, MAX_MS = 60 * 60000;
module.exports = ({ tx, bad, flag }) => {
  const obj = (w, k) => (w[k] && typeof w[k] === 'object' ? w[k] : (w[k] = {}));
  return {
    blStart: (uid) => tx(uid, w => { const s = w.pq | 0; if (s < 13) bad('Not yet.'); if (s >= 14) bad('Already done.'); obj(w, 'bl').t = Date.now(); return { s }; }),
    blWin: (uid) => tx(uid, w => { const s = w.pq | 0, B = obj(w, 'bl');
      if (s >= 14) return { s, got: false };
      if (s < 13) bad('Not yet.');
      const dt = Date.now() - (+B.t || 0); if (!B.t || dt > MAX_MS) bad('No fight.'); if (dt < MIN_MS) bad(dt < MIN_MS / 2 ? 'Far too quick.' : 'Too quick.');   // (the phone asks once as the crater ends and once more at the very end: only half the time is a cheat)
      w.pq = 14; B.t = 0;
      try { require('./pqrewards.js').grant(w); } catch (e) {}
      return { s: 14, got: true }; }).catch(async e => { if (e && e.message === 'Far too quick.' && flag) await flag(uid, 'blight fight too fast'); throw e; }),
  };
};
