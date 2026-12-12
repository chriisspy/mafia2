// THE "YOU'RE NEXT" QUEST (10 Dec 2026): the choice in the crypt, the Gravedigger fight, the ending. The phone's side is next.js + gravedig.js.
// Hooked into index.js with ONE line:   Object.assign(OPS, require('./yn.js')({ tx, bad, flag }));
//   wallet.yn = { p: 'help' | 'kill'   the choice. FINAL: one ending per account for ever (his call, 9 Dec)
//                 t: ms                 when the fight last began
//                 w: 1                  the Gravedigger is beaten
//                 c: 1 }                the coins are paid (once)
//   ynPick {k}   needs the three keepsakes on the account (kit.qi, functions/inv.js). The first pick stays; a later one just hears the first back.
//   ynStart      the fight begins (needs a pick).
//   ynWin        he is beaten. Refused under MIN_MS after ynStart (two fights, 26 hits: nobody is that quick). Pays COINS once.
// THE SAME COINS NUMBER LIVES IN next.js (YN_COINS, for the lab's card only). (10 Dec 2026, his call: 10,000.)
// ynDig (12 Dec 2026, his ask: the shovel "sometimes can find buried coins"): the Kill ending's shovel digs DIGS mounds a day (Sydney's day); each one
//   is coins DIG_P of the time, DIG_MIN..DIG_MAX of them (about the mailbox's 150 a day on average: my numbers). wallet.yn.dg = { k: day, n: dug today }.
const DIGS = 3, DIG_P = .6, DIG_MIN = 40, DIG_MAX = 120;
const MIN_MS = 60000, MAX_MS = 2 * 60 * 60000, COINS = 10000, MAIL = 150,   // MAIL: the mailbox's coins, once a day (10 Dec 2026, his call: 150)
  KEEPS = ['ynribbon', 'ynring', 'ynlamp'];
module.exports = ({ tx, bad, flag, dayKey }) => {
  const obj = (w, k) => (w[k] && typeof w[k] === 'object' ? w[k] : (w[k] = {}));
  // THE REWARDS (10 Dec 2026). HELP: the Postman's Hut, its mailbox, The Dead Letter and the white badge all follow wallet.yn itself (p 'help' + w), nothing to store.
  // KILL: the Postman outfit (wallet.own.postman, index.html SKINS) and the Gravedigger's shovel (a quest item, kit.qi 'ynshovel'); the black badge follows wallet.yn (functions/badges.js).
  // Safe to call any number of times.
  const grant = w => { const Y = w.yn; if (!Y || !Y.w || Y.p !== 'kill') return; obj(w, 'own').postman = 1; const K = obj(w, 'kit'); if (!Array.isArray(K.qi)) K.qi = []; if (!K.qi.includes('ynshovel')) K.qi.push('ynshovel'); };
  return {
    ynPick: (uid, d) => tx(uid, w => { if (!w) return null; const k = d && d.k; if (k !== 'help' && k !== 'kill') bad('Bad pick.'); const Y = obj(w, 'yn');
      if (Y.p) return { p: Y.p, w: Y.w ? 1 : 0 };
      const qi = (w.kit && Array.isArray(w.kit.qi)) ? w.kit.qi : []; if (!KEEPS.every(q => qi.includes(q))) bad('Not yet.');
      Y.p = k; return { p: k, w: 0 }; }),
    ynStart: (uid) => tx(uid, w => { if (!w) return null; const Y = obj(w, 'yn'); if (!Y.p) bad('Not yet.'); if (Y.w) return { p: Y.p, w: 1 }; Y.t = Date.now(); return { p: Y.p, w: 0 }; }),
    ynWin: (uid) => tx(uid, w => { if (!w) return null; const Y = obj(w, 'yn'); if (!Y.p) bad('Not yet.');
      if (Y.w) { grant(w); return { p: Y.p, got: false, coins: 0 }; }
      const dt = Date.now() - (+Y.t || 0); if (!Y.t || dt > MAX_MS) bad('No fight.'); if (dt < MIN_MS) bad(dt < MIN_MS / 2 ? 'Far too quick.' : 'Too quick.');
      Y.w = 1; Y.t = 0; let coins = 0; if (!Y.c) { Y.c = 1; coins = COINS; w.c = (w.c | 0) + COINS; }
      grant(w); return { p: Y.p, got: true, coins }; }).catch(async e => { if (e && e.message === 'Far too quick.' && flag) await flag(uid, 'gravedigger fight too fast'); throw e; }),
    // ynMail: the mailbox by the Postman's Hut (the Help ending's reward, so: picked help and won). m = the day it last paid (Sydney, as every daily).
    ynDig: (uid) => tx(uid, w => { if (!w) return null; const Y = obj(w, 'yn'); if (Y.p !== 'kill' || !Y.w) bad('Not yet.'); const k = dayKey(), g = obj(Y, 'dg'); if (g.k !== k) { g.k = k; g.n = 0; }
      if ((g.n | 0) >= DIGS) bad('Nothing left to dig today.'); g.n = (g.n | 0) + 1; const got = Math.random() < DIG_P ? DIG_MIN + Math.floor(Math.random() * (DIG_MAX - DIG_MIN + 1)) : 0; if (got) w.c = (w.c | 0) + got; return { got, n: g.n, day: k }; }),
    ynMail: (uid) => tx(uid, w => { if (!w) return null; const Y = obj(w, 'yn'); if (Y.p !== 'help' || !Y.w) bad('Not yet.'); const k = dayKey(); if (Y.m === k) bad('Already collected today.'); Y.m = k; w.c = (w.c | 0) + MAIL; return { got: MAIL, day: k }; }),
  };
};
module.exports.COINS = COINS; module.exports.MAIL = MAIL; module.exports.MIN_MS = MIN_MS;
