// QUEST BADGES (4 Dec 2026, his ask): a small badge beside your name for each big quest you have finished. Everyone in your world sees them.
//   lb/{uid}/bg = { g: 1 } the Glimmerkin hunt is done (wallet.q.s >= 7: the King's reward), { b: 1 } Captain Blight is beaten (wallet.pq >= 14).
//   Only this server writes it (database.rules.json: lb .write false), and it only ever writes what the WALLET says, so a phone cannot fake one.
//   Written: right after qking and blWin (and pqLoot, the pirate rewards' safety net), and by the op `badges`, which the phone asks once a session
//   (the one-time backfill for players who finished before badges existed; asked again it just writes the same truth).
// The phone's side is badges.js (it reads lb/{uid}/bg for the players it shows). Hooked into index.js with ONE line after the board's:
//   require('./badges.js')({ db, OPS });
const GLIM = 7, BLIGHT = 14;   // functions/quest.js qking: q.s 6 -> 7; functions/blight.js blWin: pq 13 -> 14
const from = (qs, pq) => { const o = {}; if ((qs | 0) >= GLIM) o.g = 1; if ((pq | 0) >= BLIGHT) o.b = 1; return Object.keys(o).length ? o : null; };
module.exports = ({ db, OPS }) => {
  const sync = async uid => {
    const [qs, pq] = await Promise.all([db.ref('wallet/' + uid + '/q/s').get(), db.ref('wallet/' + uid + '/pq').get()]);
    const bg = from(qs.val(), pq.val());
    await db.ref('lb/' + uid + '/bg').set(bg);
    return bg;
  };
  // after these ops have done their own work, the card is brought up to date (a failure here never undoes the quest step)
  for (const op of ['qking', 'blWin', 'pqLoot']) {
    const f = OPS[op]; if (typeof f !== 'function') continue;
    OPS[op] = async (uid, d) => { const r = await f(uid, d); try { await sync(uid); } catch (e) {} return r; };
  }
  OPS.badges = async uid => ({ bg: await sync(uid) });
  return { sync, from };
};
module.exports.from = from;
