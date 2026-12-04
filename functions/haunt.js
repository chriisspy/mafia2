// HAUNT (3 Dec 2026, his ask): the Ghost Pirate's power. "you can choose to haunt someone for 10 seconds and you take over their controls."
// The phone's side is haunt.js. The outfit is a pirate quest reward (functions/pqrewards.js grant: wallet.own.ghostpirate).
// The fair-play limits (the main helper's calls, 3 Dec):
//   - you must OWN the Ghost Pirate (wallet.own.ghostpirate) and be WEARING it (your player card in that world says skin 'ghostpirate')
//   - both of you in the same lobby or world, both outside in the town (loc -1: never a cabin, the lake, the sea, a quest place, the South), within RANGE
//   - never while that world is in a round of Mafia (its game is not over)
//   - one haunt every CD_MS for the haunter (wallet.hn.t); a player can't be haunted again for REST_MS after one ends, and never two at once
//   - DUR_MS long. Either phone can end it early (hauntEnd): the victim's phone ends it the moment it can't be haunted any more (a modal, a fight,
//     a cutscene, it left), the haunter's when they let go or leave.
// The haunter only ever sends joystick input; the victim's own phone moves itself (movement only: no doors, shops, buttons or boats) and stays the
// authority for where it is. The victim's phone checks haunt/{its uid} (written only here) before it hands over its controls, so a made-up event
// does nothing.
//   haunt/{victim uid} = { by: haunter uid, t0, end, path }      (rules: readable by that uid only, written by nobody but the server)
//   hauntBy/{haunter uid} = { to, end }                          (server only: a ghost busy haunting can't be haunted, nor haunt two at once)
//   hauntGo  {to, path}   start one: everything above checked; returns { end, cd } (end = server time it stops)
//   hauntEnd {to}         stop it now: the haunter (to = the victim) or the victim (to = itself); harmless if it is already over
// Hooked into index.js with ONE line after pqrewards':   Object.assign(OPS, require('./haunt.js')({ db, tx, bad, flag }));
// THE SAME NUMBERS LIVE IN haunt.js (HN): change both.
const DUR_MS = 10000, CD_MS = 5 * 60000, REST_MS = 60000, RANGE = 140, SKIN = 'ghostpirate';
const PATH = /^(lobbies\/[A-Z]{4}|worlds\/[-\w]+\/live)$/, UID = /^[A-Za-z0-9_-]{6,64}$/;
module.exports = ({ db, tx, bad, flag }) => ({
  hauntGo: async (uid, d) => {
    const path = String(d.path || ''), to = String(d.to || '');
    if (!PATH.test(path)) bad('Bad world.');
    if (!UID.test(to) || to === uid) bad('Pick someone.');
    const [me, them, game, hv, hm, bt, bm] = (await Promise.all([db.ref(path + '/players/' + uid).get(), db.ref(path + '/players/' + to).get(), db.ref(path + '/game').get(),
      db.ref('haunt/' + to).get(), db.ref('haunt/' + uid).get(), db.ref('hauntBy/' + to).get(), db.ref('hauntBy/' + uid).get()])).map(s => s.val());
    if (!me || !them || !me.m || !them.m) bad('They are not here.');
    if (me.skin !== SKIN) bad('Wear the Ghost Pirate.');
    const g = game; if (g && g.phase && g.phase !== 'over' && !g.win) bad('Not during a game.');
    const a = me.m, b = them.m, fin = v => typeof v === 'number' && Number.isFinite(v);
    if (![a.x, a.y, b.x, b.y].every(fin)) bad('They are not here.');   // (4 Dec) a made-up place (text, NaN) never counts as 0, 0
    if (+a.loc !== -1 || +b.loc !== -1) bad('Only out in the town.');
    if (Math.hypot(a.x - b.x, a.y - b.y) > RANGE) bad('Too far.');
    const now = Date.now();
    if (hm && now < (+hm.end || 0)) bad('You are being haunted.');
    if (bm && now < (+bm.end || 0)) bad('Not yet.');
    if (bt && now < (+bt.end || 0)) bad('They are haunting someone.');
    if (hv && now < (+hv.end || 0) + REST_MS) bad(now < (+hv.end || 0) ? 'Already haunted.' : 'Not yet.');
    // the haunter's own clock and the outfit (one transaction on the wallet)
    const r = await tx(uid, w => { if (!w) return null;
      if (!w.own || !w.own[SKIN]) bad('Not yours.');
      const hn = (w.hn && typeof w.hn === 'object') ? w.hn : (w.hn = {});
      if (now - (+hn.t || 0) < CD_MS) bad('Not yet.');
      hn.t = now; return { ok: 1 }; });
    if (!r) bad('Try again.');
    // claim the victim (two ghosts at once: only one wins)
    const end = now + DUR_MS; let lost = false;
    const c = await db.ref('haunt/' + to).transaction(cur => { lost = false; if (cur && now < (+cur.end || 0) + REST_MS) { lost = true; return; } return { by: uid, t0: now, end, path }; });   // (4 Dec) lost is reset every run (the SDK may run this more than once)
    if (lost || !c.committed) { await tx(uid, w => { if (!w) return null; if (w.hn && w.hn.t === now) w.hn.t = 0; return {}; }).catch(() => {}); bad('Already haunted.'); }
    await db.ref('hauntBy/' + uid).set({ to, end });
    return { end, cd: CD_MS, dur: DUR_MS };
  },
  hauntEnd: async (uid, d) => {
    const to = String(d.to || uid); if (!UID.test(to)) bad('Bad player.');
    const now = Date.now(); let did = false;
    let by = null;
    await db.ref('haunt/' + to).transaction(cur => { did = false; by = null; if (cur === null) return null; if ((cur.by !== uid && to !== uid) || now >= (+cur.end || 0)) return; did = true; by = cur.by; return Object.assign({}, cur, { end: now }); });
    // (4 Dec) null first: the SDK's first try sees its empty cache, and returning undefined there aborted without asking the server (it never ended anything)
    if (did && by) await db.ref('hauntBy/' + by).transaction(cur => (cur === null ? null : cur.to === to ? Object.assign({}, cur, { end: now }) : undefined));
    return { ended: did };
  },
});
