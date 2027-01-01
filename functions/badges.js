// QUEST BADGES (4 Dec 2026, his ask): a small badge beside your name for each big quest you have finished. Everyone in your world sees them.
//   lb/{uid}/bg = { g: 1 } the Glimmerkin hunt is done (wallet.q.s >= 7: the King's reward), { b: 1 } Captain Blight is beaten (wallet.pq >= 14).
//   Only this server writes it (database.rules.json: lb .write false), and it only ever writes what the WALLET says, so a phone cannot fake one.
//   Written: right after qking and blWin (and pqLoot, the pirate rewards' safety net), and by the op `badges`, which the phone asks once a session
//   (the one-time backfill for players who finished before badges existed; asked again it just writes the same truth).
// SHOW OR HIDE (8 Dec 2026, his ask: "an option in Collection so people can enable or disable the badges"): op badgeShow {on: true|false}.
//   Off = wallet.bh = 1, and the card carries h: 1 beside the badges (lb/{uid}/bg = {g: 1, b: 1, h: 1}); every phone then leaves them off your
//   name, in the players list and on the leaderboard. Your own Inventory still shows the ones you own. On = wallet.bh removed, h gone.
// The phone's side is badges.js (it reads lb/{uid}/bg for the players it shows). Hooked into index.js with ONE line after the board's:
//   require('./badges.js')({ db, OPS });
const GLIM = 7, BLIGHT = 14, LAKE = 14;   // LAKE: functions/park.js pkMad, w.mad 13 -> 14 (the phone asks op `badges` right after it)
//   // functions/quest.js qking: q.s 6 -> 7; functions/blight.js blWin: pq 13 -> 14
const from = (qs, pq, bh, yn, mad) => { const o = {}; if ((mad | 0) >= LAKE) o.l = 1; if ((qs | 0) >= GLIM) o.g = 1; if ((pq | 0) >= BLIGHT) o.b = 1; if (yn && yn.w && (yn.p === 'help' || yn.p === 'kill')) o[yn.p === 'help' ? 'yh' : 'yk'] = 1;   /* "You're Next" (functions/yn.js): the Gravedigger beaten, white (help) or black (kill) */ if (!Object.keys(o).length) return null; if (bh) o.h = 1; return o; };
module.exports = ({ db, OPS }) => {
  const sync = async uid => {
    const [qs, pq, bh, yn, mad] = await Promise.all(['q/s', 'pq', 'bh', 'yn', 'mad'].map(k => db.ref('wallet/' + uid + '/' + k).get()));
    const bg = from(qs.val(), pq.val(), bh.val(), yn.val(), mad.val());
    await db.ref('lb/' + uid + '/bg').set(bg);
    return bg;
  };
  // after these ops have done their own work, the card is brought up to date (a failure here never undoes the quest step)
  for (const op of ['qking', 'blWin', 'pqLoot', 'ynWin']) {
    const f = OPS[op]; if (typeof f !== 'function') continue;
    OPS[op] = async (uid, d) => { const r = await f(uid, d); try { await sync(uid); } catch (e) {} return r; };
  }
  OPS.badges = async uid => ({ bg: await sync(uid) });
  // show (on: true) or hide (on: false) your badges for everyone; the wallet keeps the choice, the card follows it
  OPS.badgeShow = async (uid, d) => {
    if (typeof (d && d.on) !== 'boolean') { const { HttpsError } = require('firebase-functions/v2/https'); throw new HttpsError('failed-precondition', 'Bad choice.'); }
    await db.ref('wallet/' + uid + '/bh').set(d.on ? null : 1);
    return { bh: d.on ? 0 : 1, bg: await sync(uid) };
  };
  return { sync, from };
};
module.exports.from = from;
