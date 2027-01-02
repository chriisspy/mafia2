/* made by tools/make_labsrv.py from functions/: do not edit. The LAB only. */
window.LABSRV_CODE = {
'./arms.js': function (module, exports, require, global, Buffer, self) {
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
    { id: 'short', price: 1500, dmg: 1.6, range: 36 }, { id: 'long', price: 5000, dmg: 2.4, range: 45 }, { id: 'moon', price: 14000, need: { moss: 4 }, dmg: 3.6, range: 54 }, { id: 'king', price: 26000, need: { king: 2 }, dmg: 5, range: 64 }],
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

},
'./badges.js': function (module, exports, require, global, Buffer, self) {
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

},
'./bjt.js': function (module, exports, require, global, Buffer, self) {
// SHARED BLACKJACK (his ask, 18 Nov 2026): everyone sitting at a table in a world plays the same round against one dealer,
// and sees everyone's cards. The whole table lives at bjtx/{wid}/{t} (only this server can read it: it holds the shoe and the
// dealer's hole card); a copy without those goes to worlds/{wid}/bjt/{t} for the phones.
//   T = { ph: 'idle' | 'bet' | 'play' | 'done', dl: when this phase runs out (ms), r: round, v: version, now,
//         seats: { uid: { n, s: stool, bet, gone, hands: [{ cs, bet, dbl, split, res, done }] } },
//         order: [uid] (this round, in stool order), cur: whose turn (index in order), hi: which of their hands,
//         d: dealer's cards, shoe, pay: { uid: { back, net } } }
// Rounds: the first bet starts an 8 s betting window (shorter once everyone sat down has bet); then the deal; each hand gets 20 s;
// then the dealer draws to 17 and everyone is paid; 5 s to see it, then the table is free for the next bets. Nobody's phone keeps
// time for the table: any of them asks for a 'tick' once a deadline has passed, and the server checks it.
const BET_MS = 8000, TURN_MS = 20000, DONE_MS = 5000, SEATS = 4;
const RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
const val = r => r === 'A' ? 11 : ['J', 'Q', 'K', '10'].includes(r) ? 10 : +r;
function total(cs) { let t = 0, a = 0; for (const c of cs || []) { t += val(c.r); if (c.r === 'A') a++; } while (t > 21 && a) { t -= 10; a--; } return t; }
const isBJ = cs => (cs || []).length === 2 && total(cs) === 21;
function shoe() { const s = []; for (let k = 0; k < 6; k++) for (const su of 'hdcs') for (const r of RANKS) s.push({ r, su }); for (let i = s.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [s[i], s[j]] = [s[j], s[i]]; } return s; }
function draw(T) { if (!T.shoe || T.shoe.length < 78) T.shoe = shoe(); return T.shoe.pop(); }
class Bad extends Error {}
const bad = m => { throw new Bad(m); };

function norm(T) {   // the database drops empty lists and objects: put them back
  T = T || { ph: 'idle', r: 0, v: 0 };
  T.seats = T.seats || {}; T.d = T.d || []; T.order = T.order || []; T.cur = T.cur | 0; T.hi = T.hi | 0;
  for (const s of Object.values(T.seats)) { s.hands = s.hands || []; for (const h of s.hands) h.cs = h.cs || []; }
  return T;
}
function fresh(T) {   // a new round: the ones who left go, everyone else keeps their stool
  for (const [u, s] of Object.entries(T.seats)) { if (s.gone) delete T.seats[u]; else { s.bet = 0; s.hands = []; } }
  T.ph = 'idle'; T.dl = 0; T.d = []; T.order = []; T.cur = 0; T.hi = 0; T.pay = null;
}
function deal(T) {
  const order = Object.entries(T.seats).filter(([, s]) => s.bet > 0 && !s.gone).sort((a, b) => a[1].s - b[1].s).map(([u]) => u);
  if (!order.length) { fresh(T); return; }
  T.order = order; T.d = []; T.r = (T.r | 0) + 1; T.pay = null;
  for (const u of order) T.seats[u].hands = [{ cs: [], bet: T.seats[u].bet }];
  for (let k = 0; k < 2; k++) { for (const u of order) T.seats[u].hands[0].cs.push(draw(T)); T.d.push(draw(T)); }
  for (const u of order) { const h = T.seats[u].hands[0]; if (isBJ(h.cs)) h.done = true; }
  T.ph = 'play'; T.cur = 0; T.hi = 0;
  if (val(T.d[0].r) >= 10 && isBJ(T.d)) return settle(T);   // the dealer peeks: blackjack ends it at once
  seek(T);
}
function seek(T) {   // on to the next hand that still has to play; when there is none, the dealer
  while (T.cur < T.order.length) {
    const s = T.seats[T.order[T.cur]];
    if (s && !s.gone) {
      const hs = s.hands;
      while (T.hi < hs.length && (hs[T.hi].done || total(hs[T.hi].cs) >= 21)) { hs[T.hi].done = true; T.hi++; }
      if (T.hi < hs.length) { T.dl = Date.now() + TURN_MS; return; }
    } else if (s) for (const h of s.hands) h.done = true;
    T.cur++; T.hi = 0;
  }
  settle(T);
}
function settle(T) {
  const live = T.order.some(u => T.seats[u] && T.seats[u].hands.some(h => total(h.cs) <= 21));
  if (live) while (total(T.d) < 17) T.d.push(draw(T));
  const dt = total(T.d), dbj = isBJ(T.d); T.pay = {};
  for (const u of T.order) {
    const s = T.seats[u]; if (!s) continue; let back = 0, net = 0;
    for (const h of s.hands) {
      const t = total(h.cs), pbj = !h.split && isBJ(h.cs); let r;
      if (t > 21) r = 'bust'; else if (pbj && !dbj) r = 'bj'; else if (dbj && !pbj) r = 'lose'; else if (pbj && dbj) r = 'push'; else if (dt > 21 || t > dt) r = 'win'; else if (t === dt) r = 'push'; else r = 'lose';
      const pay = r === 'bj' ? h.bet + Math.floor(h.bet * 1.5) : r === 'win' ? h.bet * 2 : r === 'push' ? h.bet : 0;
      back += pay; net += pay - h.bet; h.res = r; h.done = true;
    }
    T.pay[u] = { back, net };
  }
  T.ph = 'done'; T.dl = Date.now() + DONE_MS; T.cur = T.order.length;
}
// one move at the table. amt = coins already taken from the player's wallet for a bet, a double or a split
function move(T, uid, a, o) {
  const now = Date.now(), me = T.seats[uid];
  if (a === 'sit') {
    if (!me) { if (Object.keys(T.seats).length >= SEATS) bad('The table is full.'); T.seats[uid] = { n: o.n, s: o.s, bet: 0, hands: [] }; }
    else { me.gone = null; me.n = o.n; me.s = o.s; }
    return;
  }
  if (a === 'leave') {
    if (!me) return;
    if (T.ph === 'play' && T.order.includes(uid)) { me.gone = true; if (T.order[T.cur] === uid) { for (const h of me.hands) h.done = true; seek(T); } }
    else if (T.ph === 'done' && T.order.includes(uid)) me.gone = true;   // keep their cards on the table till the round is cleared
    else delete T.seats[uid];
    return;
  }
  if (a === 'bet') {
    if (!me) bad('Sit down first.');
    if (T.ph === 'play') bad('Wait for this hand to finish.');
    if (T.ph === 'done' || T.ph === 'idle') { fresh(T); T.ph = 'bet'; T.dl = now + BET_MS; }
    if (me.bet) bad('You have already bet.');
    me.bet = o.amt;
    const sat = Object.values(T.seats).filter(s => !s.gone);
    if (sat.length === 1) { deal(T); return; }   // (his call, 19 Nov) on your own at the table: no waiting, it deals at once
    if (sat.every(s => s.bet > 0)) T.dl = Math.min(T.dl, now + 1200);   // everyone is in: deal soon
    return;
  }
  if (a === 'tick') {
    if (T.ph === 'bet' && now >= T.dl) deal(T);
    else if (T.ph === 'play' && now >= T.dl) { const s = T.seats[T.order[T.cur]]; if (s && s.hands[T.hi]) s.hands[T.hi].done = true; seek(T); }   // too slow: they stand
    else if (T.ph === 'done' && now >= T.dl) fresh(T);
    return;
  }
  if (T.ph !== 'play' || T.order[T.cur] !== uid || !me) bad('Not your turn.');
  const h = me.hands[T.hi];
  if (a === 'hit') { h.cs.push(draw(T)); if (total(h.cs) >= 21) h.done = true; }
  else if (a === 'stand') h.done = true;
  else if (a === 'double') { if (h.cs.length !== 2 || o.amt !== h.bet) bad('You can only double on two cards.'); h.bet *= 2; h.dbl = true; h.cs.push(draw(T)); h.done = true; }
  else if (a === 'split') {
    if (me.hands.length !== 1 || h.cs.length !== 2 || val(h.cs[0].r) !== val(h.cs[1].r) || o.amt !== h.bet) bad('You cannot split that.');
    const h2 = { cs: [h.cs.pop()], bet: h.bet, split: true }; h.split = true; h.cs.push(draw(T)); h2.cs.push(draw(T)); me.hands.push(h2);
    if (h.cs[0].r === 'A') h.done = h2.done = true;   // split Aces: one card each
  }
  else bad('Unknown move.');
  seek(T);
}
// what the phones see: no shoe, and the hole card face down until the dealer plays
function pub(T) {
  const out = { ph: T.ph, dl: T.dl || 0, r: T.r | 0, v: T.v | 0, now: Date.now(), cur: T.cur | 0, hi: T.hi | 0, order: T.order, pay: T.pay || null, seats: {} };
  out.d = T.d.map((c, i) => i === 1 && T.ph !== 'done' ? { down: true } : c);
  for (const [u, s] of Object.entries(T.seats)) out.seats[u] = { n: s.n, s: s.s, bet: s.bet || 0, gone: !!s.gone, hands: s.hands.map(h => ({ cs: h.cs, bet: h.bet, dbl: !!h.dbl, split: !!h.split, res: h.res || null, done: !!h.done })) };
  return out;
}
module.exports = { norm, move, pub, total, Bad, BET_MS, TURN_MS, DONE_MS };

},
'./blight.js': function (module, exports, require, global, Buffer, self) {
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

},
'./board.js': function (module, exports, require, global, Buffer, self) {
// THE WORLD LEADERBOARD (27 Nov 2026, his ask): who made the most coins this month in a world, with the hours they have played, where they spent
// them (fishing, mining, the clicker, the casino), the device they are on and the coins they hold. The winner of each month gets one of every
// case free and 500 coins.
//   lb/{uid} = { mo: 'YYYY-MM' (Sydney), e: coins EARNED this month, mt: minutes played this month,
//                t: minutes played ever, k: {fish, mine, click, casino: minutes ever},   (an old 'race' may still be there: the race track is gone, nobody reads it)
//                co: coins held, d: device name, n: username, sk: outfit, bt: time of the last counted minute,
//                pm: {mo, e, mt} the month before (kept when the month turns, for the prize) }
//   Only this server writes it (database.rules.json: lb .write false); everyone signed in can read it.
// EARNED (his pick, over "coins they have" and "hours played") = the net change in coins from PLAYING: fishing sales, smelting, the clicker, the daily
// coins, the game payout, and what the casino games give or take (a loss counts against you). Buying coins with real money, gifts, market trades,
// refunds and anything you spend in a shop are NOT counted: index.js names the ops that count (EARN) and tx() reports their change here.
// TIME: the phone says "one more minute, doing this" (op beat). The server never counts two minutes less than 50 s apart, so nobody can run the clock fast.
// THE PRIZE (his rule: only if at least 4 people in that world played that month, or one person with a world of their own would farm it):
// DECEMBER (29 Dec 2026, his ask): that month's winner also gets the Santa outfit (wallet.own.santa). Somebody who had already collected December's prize before this was here gets it by asking again.
//   op lbClaim {wid}: last month's winner of that world collects once. One prize a world a month (lbwin/{wid}/{mo}), one prize a player a month (wallet.lbw).
module.exports = ({ db, bad, tx, C }) => {
  const MIN_PLAYERS = 4, PRIZE_COINS = 500, SKIN_OF = { 12: 'santa' };
  const CATS = new Set(['fish', 'mine', 'click', 'casino']);
  const ym = d => new Intl.DateTimeFormat('en-CA', { timeZone: 'Australia/Sydney', year: 'numeric', month: '2-digit' }).format(d);   // '2026-11'
  const monthKey = () => ym(new Date());
  const prevKey = () => { const [y, m] = monthKey().split('-').map(Number); return m === 1 ? (y - 1) + '-12' : y + '-' + String(m - 1).padStart(2, '0'); };
  const roll = (s, mo) => { if (s.mo !== mo) { if (s.mo) s.pm = { mo: s.mo, e: s.e | 0, mt: s.mt | 0 }; s.mo = mo; s.e = 0; s.mt = 0; } return s; };
  // coins earned (or lost) by playing: called by tx() in index.js for the ops that count
  const earn = (uid, n) => db.ref('lb/' + uid).transaction(s => { s = roll(s || {}, monthKey()); s.e = (s.e | 0) + n; return s; });
  // what a player made in a given month, wherever that month is kept on their card
  const inMonth = (s, mo) => s && s.mo === mo ? { e: s.e | 0, mt: s.mt | 0 } : s && s.pm && s.pm.mo === mo ? { e: s.pm.e | 0, mt: s.pm.mt | 0 } : { e: 0, mt: 0 };
  const ops = {
    // Members can see coin totals for their world. The wallets themselves stay private.
    lbBalances: async (uid, d) => {
      const wid = String(d.wid || '');
      if (!/^[-\w]{5,40}$/.test(wid)) bad('Bad world.');
      const joined = id => db.ref(`userWorlds/${id}/${wid}`).get();
      const [members, ownMembership] = await Promise.all([db.ref(`worlds/${wid}/members`).get(), joined(uid)]);
      if (!members.child(uid).exists() || !ownMembership.exists()) bad('You are not in that world.');
      const ids = Object.keys(members.val()).slice(0, 12);
      const entries = await Promise.all(ids.map(async id => {
        // A world owner can edit the roster. The member's own join record confirms they joined.
        if (id !== uid && !(await joined(id)).exists()) return [id, null];
        const balance = (await db.ref(`wallet/${id}/c`).get()).val();
        return [id, Number.isSafeInteger(balance) && balance >= 0 ? balance : null];
      }));
      return { balances: Object.fromEntries(entries) };
    },
    // one more minute of play, and what the card shows beside the numbers: device, coins held, username, outfit
    beat: async (uid, d) => {
      const a = CATS.has(d.a) ? d.a : '', sk = /^[a-z0-9_]{1,24}$/.test(String(d.sk || '')) ? String(d.sk) : null;
      const [c, u] = await Promise.all([db.ref('wallet/' + uid + '/c').get(), db.ref('profiles/' + uid + '/u').get()]);
      await db.ref('lb/' + uid).transaction(s => {
        s = roll(s || {}, monthKey()); const now = Date.now();
        s.co = c.val() | 0; s.d = String(d._devName || 'A device').slice(0, 40); if (u.val()) s.n = String(u.val()).slice(0, 16); if (sk) s.sk = sk;
        if (now - (s.bt || 0) >= 50000) { s.bt = now; s.t = (s.t | 0) + 1; s.mt = (s.mt | 0) + 1; if (a) { s.k = s.k || {}; s.k[a] = (s.k[a] | 0) + 1; } }
        return s;
      });
      return {};
    },
    lbClaim: async (uid, d) => {
      const wid = String(d.wid || ''); if (!/^[-\w]{5,40}$/.test(wid)) bad('Bad world.');
      const mem = (await db.ref(`worlds/${wid}/members`).get()).val() || {}; if (!mem[uid]) bad('You are not in that world.');
      const mo = prevKey(), ids = Object.keys(mem).slice(0, 12);
      const rows = (await Promise.all(ids.map(id => db.ref('lb/' + id).get().then(s => ({ id, ...inMonth(s.val(), mo) }))))).sort((a, b) => b.e - a.e);
      if (rows.filter(r => r.mt > 0).length < MIN_PLAYERS) bad('The prize needs ' + MIN_PLAYERS + ' players who played that month.');
      if (!rows.length || rows[0].e <= 0 || rows[0].id !== uid) bad('Only last month\'s winner can collect it.');
      const r = await db.ref(`lbwin/${wid}/${mo}`).transaction(cur => cur === null ? { uid, e: rows[0].e, at: Date.now() } : undefined);
      const skin = SKIN_OF[+mo.slice(5)], give = w => { if (skin) { w.own = w.own || {}; w.own[skin] = 1; } };
      if (!r.committed) { const by = r.snapshot.val(); if (skin && by && by.uid === uid) { let had = false; await tx(uid, w => { had = !!(w.own && w.own[skin]); if (!had) give(w); return {}; }); if (!had) return { coins: 0, cases: [], skin }; } bad('That prize was already collected.'); }
      let twice = false;
      await tx(uid, w => { if (w.lbw === mo) { twice = true; return {}; } w.lbw = mo; w.c += PRIZE_COINS; give(w); w.fc = w.fc || {}; for (const k of Object.keys(C.cases)) w.fc[k] = (w.fc[k] | 0) + 1; return {}; });
      if (twice) { await db.ref(`lbwin/${wid}/${mo}`).remove().catch(() => {}); bad('You already collected a prize for that month in another world.'); }
      return { coins: PRIZE_COINS, cases: Object.keys(C.cases), ...(skin ? { skin } : {}) };
    },
  };
  return { ops, earn };
};

},
'./build.js': function (module, exports, require, global, Buffer, self) {
// WORLD PROJECTS AND THEIR MATERIALS (28 Nov 2026, his ask; batch 3 of the keep-playing plan).
// "the players will need to invest some coins but also gather materials such as stone, wood, gold, etc." and "Mine gives stone, trees give wood".
//
// MATERIALS
//   kit.stone  one for every plain rock or wall you break in the mine (functions/mine.js mbreak adds it: the ore rocks give gold, not stone)
//   kit.wood   from chopping the tall pines in the South with an AXE (kit.axe = 1, bought once from the Blacksmith)
// A tree you chop is a stump for REGROW, then stands again. The server keeps which of YOUR trees are down (kit.ch = {tree: when}), so a tree
// cannot be chopped twice before it grows back, and SWING keeps anyone from chopping faster than the swings take. (Each player has their own trees:
// what you chop is down for you alone. The South is shared and there are 89 pines; nobody should find the wood all gone.)
// (28 Nov 2026, his ask: "when it hits the floor the logs break up and walking over them collects them".) Chopping no longer pays wood by itself:
//   chop    fells the tree and leaves its LOGS on the ground: kit.logs = {tree: pieces}. Two or three pieces, one wood each.
//   logTake {i, n} picks up n of tree i's pieces (all of them if n is left out): only then are they in kit.wood.
// Logs stay until they are taken (they are in the wallet, so the phone shows them again after a reload). A tree that has grown back cannot be
// chopped again while its last logs still lie there.
//
// PROJECTS (he approved this list of six on 28 Nov): the world's OWNER picks one from the catalog; everyone in the world chips in coins and materials;
// one project at a time; when it is paid for it is BUILT, for good.
//   worlds/{wid}/proj = { cur: { id, by, t, x, y, have: {c, stone, wood, gold, cry} } | null, done: { id: { t, x, y } } }     only this server writes it
// (28 Nov, his call) the owner also chooses WHERE: he puts it down anywhere in the town on a grid, like decorating a cabin. x, y = the top left of its
// picture on the town's map. It stands there as a building site from that moment, and everyone walks up to it to drop their coins and materials in.
// Some buildings give the town a PERK ("it shows what it can do for the town before choosing"). A perk is written into the wallet of every member
// when the building is finished (wallet.perk = {id: 1}), and into yours whenever you walk into a world that has it (op perkSync), so the ops that
// pay out can see it without looking the world up every time:
//   bakery   +50 coins on your daily collect            (functions/keep.js daily)
//   fishhut  fish sell for 10% more                      (functions/index.js fsell)
//   miner    10% more gold from the mine                 (functions/mine.js mbreak)
//   monument one crystal shard with your daily collect   (functions/keep.js daily)
// MOVE AND CANCEL (28 Nov, his ask: "make it so the owner can move or cancel it (cancelling refunds the people that donated)"):
//   cur.gave = { uid: {c, stone, wood, gold, cry} }: what each player has put in, kept so a cancel can hand every bit back to the one who gave it.
//   projMove   the owner puts the site, or a finished building, somewhere else.
//   projCancel the owner takes the site away: it is removed FIRST (so nothing can be refunded twice), then each giver gets back exactly what they gave.
// The phone carries the same catalog for the words and the pictures (build.js: PROJECTS). Change one, change the other.
module.exports = ({ tx, bad, spend, db }) => {
  const AXE = 300, REGROW = 5 * 60000, SWING = 2500, TREES = 400;   // coins; ms a stump lasts; least ms between two chops (28 Nov: five slower swings now, so 2500, was 1100); the highest tree number the phone may name
  const logsOf = K => { const L = K.logs && typeof K.logs === 'object' ? K.logs : {}; for (const k of Object.keys(L)) if (!(L[k] > 0)) delete L[k]; return L; };   // tree -> pieces lying there
  // id: what it costs. c = coins. Anything with a perk is in PERKS.
  const PROJECTS = {
    fountain: { c: 1000, stone: 60, wood: 10 },
    bakery: { c: 3000, wood: 80, stone: 60 },
    fishhut: { c: 4000, wood: 120 },
    clock: { c: 5000, stone: 200, wood: 60 },
    miner: { c: 6000, stone: 250, gold: 20 },
    monument: { c: 12000, stone: 300, wood: 150, gold: 100, cry: 5 },
  };
  const PERKS = new Set(['bakery', 'fishhut', 'miner', 'monument']);
  const KINDS = ['c', 'stone', 'wood', 'gold', 'cry'];
  const have = (w, k) => k === 'c' ? w.c | 0 : w.kit[k] | 0;
  const take = (w, k, n) => { if (k === 'c') w.c -= n; else w.kit[k] = (w.kit[k] | 0) - n; };
  const world = async (wid, uid) => { if (!/^[-\w]{5,40}$/.test(wid)) bad('Bad world.'); const [mem, own] = await Promise.all([db.ref(`worlds/${wid}/members/${uid}`).get(), db.ref(`worlds/${wid}/meta/owner`).get()]);
    if (!mem.exists()) bad('You are not in that world.'); return own.val(); };
  const grant = (uid, ids) => tx(uid, w => { w.perk = w.perk || {}; for (const id of ids) if (PERKS.has(id)) w.perk[id] = 1; return {}; });
  const ops = {
    axeBuy: (uid) => tx(uid, w => { if (w.kit.axe) bad('You already have an axe.'); spend(w, AXE); w.kit.axe = 1; return { axe: 1 }; }),
    chop: (uid, d) => tx(uid, w => { const K = w.kit, i = d.i, now = Date.now(); if (!K.axe) bad('You need an axe. The Blacksmith sells one.');
      if (!Number.isInteger(i) || i < 0 || i >= TREES) bad('No such tree.'); if (now - (K.cht || 0) < SWING) bad('Too quick.');
      const C = K.ch && typeof K.ch === 'object' ? K.ch : {}; for (const k of Object.keys(C)) if (now - C[k] >= REGROW) delete C[k];   // the ones that have grown back
      if (C[i]) bad('That tree is still growing back.');
      const L = logsOf(K); if (L[i]) bad('Pick up its logs first.');
      const got = 2 + (Math.random() < .35 ? 1 : 0); C[i] = now; K.ch = C; K.cht = now; L[i] = got; K.logs = L;   // the wood is on the ground, not in the kit: logTake
      return { got, wood: K.wood | 0, i, until: now + REGROW }; }),
    logTake: (uid, d) => tx(uid, w => { const K = w.kit, i = d.i; if (!Number.isInteger(i) || i < 0 || i >= TREES) bad('No such tree.');
      const L = logsOf(K), have = L[i] | 0; if (have <= 0) bad('No logs there.');
      const fit = global.M2_INV ? global.M2_INV.room(w, 'wood') : have; if (fit < 1) bad(global.M2_INV.FULL);   // (4 Dec) THE BACKPACK (functions/inv.js): as many as fit; the rest stay on the ground
      const n = Math.min(fit, Number.isInteger(d.n) && d.n > 0 ? Math.min(d.n, have) : have); if (have - n > 0) L[i] = have - n; else delete L[i];
      if (Object.keys(L).length) K.logs = L; else delete K.logs; K.wood = (K.wood | 0) + n;
      return { got: n, wood: K.wood, i, left: have - n }; }),
    // (24 Dec) a transaction's first run may see nothing at all, before the real thing has come down: give nothing back then, never stop. Stopping there made every gift, move and cancel fail on a freshly started server
    // the owner starts one: nothing already going, and not one the town already has
    projStart: async (uid, d) => { const wid = String(d.wid || ''), id = String(d.id || ''), x = Math.round(+d.x), y = Math.round(+d.y); if (!PROJECTS[id]) bad('No such building.');
      if (!(x >= -200 && x <= 900 && y >= -50 && y <= 1100)) bad('It cannot go there.');
      if (await world(wid, uid) !== uid) bad('Only the owner of the world picks the project.');
      const r = await db.ref(`worlds/${wid}/proj`).transaction(p => { p = p || {}; if (p.cur || (p.done && p.done[id])) return; p.cur = { id, by: uid, t: Date.now(), x, y, have: {} }; return p; });
      if (!r.committed) bad('There is already a project going, or the town has that one.'); return { id }; },
    // chip in: as much as you offer, up to what it still needs and what you carry. Taken from you first; anything it did not need comes straight back.
    projGive: async (uid, d) => { const wid = String(d.wid || ''), k = String(d.k || ''), ask = Math.floor(+d.n); if (!KINDS.includes(k) || !(ask >= 1)) bad('Bad gift.');
      await world(wid, uid); let gave = 0;
      await tx(uid, w => { gave = Math.min(ask, have(w, k)); if (gave < 1) bad(k === 'c' ? 'You have no coins to give.' : 'You have none of that to give.'); take(w, k, gave); return {}; });
      let used = 0, built = null;
      const r = await db.ref(`worlds/${wid}/proj`).transaction(p => { used = 0; built = null; if (p === null) return null; if (!p.cur) return; const P = PROJECTS[p.cur.id]; if (!P) return;
        p.cur.have = p.cur.have || {}; const need = (P[k] | 0) - (p.cur.have[k] | 0); used = Math.max(0, Math.min(gave, need)); if (!used) return;
        p.cur.have[k] = (p.cur.have[k] | 0) + used; p.cur.gave = p.cur.gave || {}; const g = p.cur.gave[uid] = p.cur.gave[uid] || {}; g[k] = (g[k] | 0) + used;
        if (KINDS.every(q => (p.cur.have[q] | 0) >= (P[q] | 0))) { built = p.cur.id; p.done = p.done || {}; p.done[built] = { t: Date.now(), x: p.cur.x | 0, y: p.cur.y | 0 }; p.cur = null; }
        return p; }).catch(() => ({ committed: false }));
      if (!r.committed) used = 0;
      if (used < gave) await tx(uid, w => { take(w, k, -(gave - used)); return {}; });   // back to you: it did not need it all (or there was no project)
      if (!used) bad('The project does not need that.');
      if (built && PERKS.has(built)) { const mem = (await db.ref(`worlds/${wid}/members`).get()).val() || {}; await Promise.all(Object.keys(mem).slice(0, 12).map(u => grant(u, [built]).catch(() => {}))); }
      return { used, built }; },
    projMove: async (uid, d) => { const wid = String(d.wid || ''), id = String(d.id || ''), x = Math.round(+d.x), y = Math.round(+d.y); if (!PROJECTS[id]) bad('No such building.');
      if (!(x >= -200 && x <= 900 && y >= -50 && y <= 1100)) bad('It cannot go there.'); if (await world(wid, uid) !== uid) bad('Only the owner of the world can move it.'); let did = false;
      const r = await db.ref(`worlds/${wid}/proj`).transaction(p => { did = false; if (p === null) return null; if (p.cur && p.cur.id === id) { p.cur.x = x; p.cur.y = y; did = true; return p; }
        if (p.done && p.done[id]) { p.done[id] = typeof p.done[id] === 'object' ? p.done[id] : { t: +p.done[id] || Date.now() }; p.done[id].x = x; p.done[id].y = y; did = true; return p; } });
      if (!r.committed || !did) bad('That building is not in this town.'); return { id, x, y }; },
    projCancel: async (uid, d) => { const wid = String(d.wid || ''); if (await world(wid, uid) !== uid) bad('Only the owner of the world can cancel it.');
      let gone = null; const r = await db.ref(`worlds/${wid}/proj`).transaction(p => { gone = null; if (p === null) return null; if (!p.cur) return; gone = p.cur; p.cur = null; return p; });
      if (!r.committed || !gone) bad('There is no project to cancel.');
      const gave = gone.gave || {}, left = Object.assign({}, gone.have || {}); let back = 0;
      for (const u of Object.keys(gave)) { const G = gave[u] || {}; await tx(u, w => { for (const k of KINDS) { const n = G[k] | 0; if (n > 0) take(w, k, -n); } return {}; }).then(() => { back++; for (const k of KINDS) left[k] = (left[k] | 0) - (G[k] | 0); }).catch(() => {}); }
      // anything put in before gifts were written down by name (the first hour this was live) cannot be traced to its giver: it goes to the owner, who is cancelling
      if (KINDS.some(k => (left[k] | 0) > 0) && !Object.keys(gave).length) await tx(uid, w => { for (const k of KINDS) if ((left[k] | 0) > 0) take(w, k, -(left[k] | 0)); return {}; }).catch(() => {});
      return { id: gone.id, back }; },
    // walking into a world: its finished buildings' perks are yours too (someone who joined after it was built)
    perkSync: async (uid, d) => { const wid = String(d.wid || ''); await world(wid, uid); const done = (await db.ref(`worlds/${wid}/proj/done`).get()).val() || {};
      const ids = Object.keys(done).filter(id => PERKS.has(id)); if (ids.length) await grant(uid, ids); return { perks: ids }; },
  };
  return { ops, AXE, REGROW, PROJECTS };
};

},
'./catalog.json': function (module) { module.exports = {"made":"2026-12-29T07:27:19.722Z","skins":[{"id":"brownhair","rar":"common"},{"id":"beanie","rar":"common"},{"id":"ponytail","rar":"rare"},{"id":"curly","rar":"common"},{"id":"farmer","rar":"rare"},{"id":"raincoat","rar":"rare"},{"id":"redcap","rar":"common"},{"id":"alfa","rar":"epic"},{"id":"golf","rar":"epic"},{"id":"ferrari","rar":"epic"},{"id":"bape","rar":"epic"},{"id":"fisher","rar":"epic"},{"id":"matias","rar":"epic"},{"id":"batman","rar":"legendary"},{"id":"sheik","rar":"legendary"},{"id":"ufo","rar":"ultra"},{"id":"godfather","rar":"ultra"},{"id":"stag","rar":"secret"},{"id":"brinekin","rar":"secret"},{"id":"ghostpirate","rar":"secret"},{"id":"postman","rar":"secret"},{"id":"santa","rar":"secret"}],"rooms":[{"id":"r_classic","rar":"common","base":true},{"id":"r_eggshell","rar":"common","base":false},{"id":"r_candy","rar":"common","base":false},{"id":"r_christmas","rar":"rare","base":false},{"id":"r_midnight","rar":"rare","base":false},{"id":"r_royal","rar":"epic","base":false},{"id":"r_haunted","rar":"legendary","base":false},{"id":"r_temple","rar":"secret","base":false},{"id":"r_captain","rar":"secret","base":false}],"ckItems":[{"id":"ck_flames","rar":"common"},{"id":"ck_ice","rar":"common"},{"id":"ck_sunny","rar":"legendary"},{"id":"ck_deepsea","rar":"common"},{"id":"ck_wind","rar":"rare"},{"id":"ck_acid","rar":"rare"},{"id":"ck_sakura","rar":"rare"},{"id":"ck_candy","rar":"rare"},{"id":"ck_blood","rar":"epic"},{"id":"ck_galaxy","rar":"epic"},{"id":"ck_storm","rar":"epic"},{"id":"ck_grave","rar":"epic"},{"id":"ck_vapor","rar":"legendary"},{"id":"ck_glitch","rar":"legendary"}],"start":["brownhair","beanie","curly","redcap","r_classic"],"cases":{"mafia":{"price":500,"odds":{"common":0.515,"rare":0.3,"epic":0.15,"legendary":0.03,"ultra":0.005},"pool":[{"id":"brownhair","rar":"common"},{"id":"beanie","rar":"common"},{"id":"ponytail","rar":"rare"},{"id":"curly","rar":"common"},{"id":"farmer","rar":"rare"},{"id":"raincoat","rar":"rare"},{"id":"redcap","rar":"common"},{"id":"alfa","rar":"epic"},{"id":"golf","rar":"epic"},{"id":"ferrari","rar":"epic"},{"id":"bape","rar":"epic"},{"id":"fisher","rar":"epic"},{"id":"matias","rar":"epic"},{"id":"batman","rar":"legendary"},{"id":"sheik","rar":"legendary"},{"id":"ufo","rar":"ultra"},{"id":"godfather","rar":"ultra"}]},"cabin":{"price":1000,"odds":{"common":0.5,"rare":0.32,"epic":0.13,"legendary":0.05},"pool":[{"id":"r_eggshell","rar":"common"},{"id":"r_candy","rar":"common"},{"id":"r_christmas","rar":"rare"},{"id":"r_midnight","rar":"rare"},{"id":"r_royal","rar":"epic"},{"id":"r_haunted","rar":"legendary"}]},"clicker":{"price":300,"odds":{"common":0.5,"rare":0.32,"epic":0.13,"legendary":0.05},"pool":[{"id":"ck_flames","rar":"common"},{"id":"ck_ice","rar":"common"},{"id":"ck_sunny","rar":"legendary"},{"id":"ck_deepsea","rar":"common"},{"id":"ck_wind","rar":"rare"},{"id":"ck_acid","rar":"rare"},{"id":"ck_sakura","rar":"rare"},{"id":"ck_candy","rar":"rare"},{"id":"ck_blood","rar":"epic"},{"id":"ck_galaxy","rar":"epic"},{"id":"ck_storm","rar":"epic"},{"id":"ck_grave","rar":"epic"},{"id":"ck_vapor","rar":"legendary"},{"id":"ck_glitch","rar":"legendary"}]}},"caseDupe":0.4,"wheel":[["c",2500,2],["c",100,9],["o","common",9],["c",250,9],["s",1,6],["c",100,9],["o","rare",9],["c",500,7],["o","epic",7],["b",10,9],["y",1,2],["c",100,9],["o","legendary",4],["c",250,9]],"spinPrice":200,"dayCoins":250,"flipMax":5,"flipEvery":1200000,"rods":[{"id":"twig","price":0,"luck":0,"pay":1,"range":0.55},{"id":"oak","price":400,"luck":1,"pay":1,"range":0.72},{"id":"steel","price":2000,"luck":2,"pay":1.5,"range":0.88},{"id":"gold","price":7500,"luck":3,"pay":1.5,"range":1},{"id":"titanium","price":10000,"luck":4,"pay":1,"range":1,"deep":1},{"id":"diamond","price":25000,"luck":4.5,"pay":1.5,"range":1,"cry":10,"deep":1},{"id":"iridescent","price":40000,"luck":5,"pay":2,"range":1,"cry":20,"deep":1}],"fishes":[{"id":"boot","rar":"junk","min":28,"max":28,"val":2},{"id":"can","rar":"junk","min":12,"max":12,"val":2},{"id":"minnow","rar":"common","min":5,"max":12,"val":5},{"id":"perch","rar":"common","min":15,"max":32,"val":8},{"id":"carp","rar":"common","min":30,"max":62,"val":10},{"id":"sunfish","rar":"common","min":10,"max":24,"val":9},{"id":"trout","rar":"rare","min":30,"max":66,"val":26},{"id":"pike","rar":"rare","min":50,"max":112,"val":34},{"id":"catfish","rar":"rare","min":60,"max":130,"val":32},{"id":"koi","rar":"epic","min":40,"max":82,"val":90},{"id":"eel","rar":"epic","min":90,"max":160,"val":110},{"id":"gold","rar":"legendary","min":20,"max":40,"val":320},{"id":"cod","rar":"legendary","min":70,"max":120,"val":420},{"id":"bass","rar":"common","min":25,"max":55,"val":11},{"id":"salmon","rar":"rare","min":50,"max":100,"val":30},{"id":"puffer","rar":"rare","min":15,"max":35,"val":36},{"id":"angler","rar":"epic","min":30,"max":70,"val":100},{"id":"sturgeon","rar":"epic","min":100,"max":200,"val":120},{"id":"blob","rar":"rare","min":20,"max":40,"val":28},{"id":"shark","rar":"legendary","min":120,"max":220,"val":380},{"id":"sleepy","rar":"epic","min":30,"max":60,"val":95},{"id":"clown","rar":"rare","min":10,"max":20,"val":38},{"id":"star","rar":"epic","min":15,"max":30,"val":105},{"id":"finger","rar":"common","min":12,"max":25,"val":12},{"id":"plug","rar":"rare","min":60,"max":120,"val":34},{"id":"sword","rar":"epic","min":150,"max":280,"val":130},{"id":"bream","rar":"common","min":20,"max":45,"val":10},{"id":"flathead","rar":"common","min":30,"max":80,"val":12},{"id":"mackerel","rar":"common","min":25,"max":55,"val":11},{"id":"snapper","rar":"rare","min":30,"max":90,"val":33},{"id":"murraycod","rar":"rare","min":50,"max":120,"val":36},{"id":"tuna","rar":"epic","min":80,"max":200,"val":125},{"id":"barra","rar":"rare","min":55,"max":120,"val":35},{"id":"trolley","rar":"junk","min":95,"max":95,"val":3},{"id":"thong","rar":"junk","min":27,"max":27,"val":2},{"id":"singbass","rar":"rare","min":30,"max":36,"val":40},{"id":"cannon","rar":"rare","min":50,"max":100,"val":38},{"id":"hammer","rar":"rare","min":90,"max":180,"val":37},{"id":"duck","rar":"epic","min":7,"max":9,"val":100},{"id":"ravecrab","rar":"epic","min":10,"max":22,"val":108},{"id":"nessie","rar":"legendary","min":100,"max":180,"val":400},{"id":"megtooth","rar":"legendary","min":14,"max":18,"val":350},{"id":"kraken","rar":"legendary","min":200,"max":400,"val":450},{"id":"glimkoi","rar":"secret","min":45,"max":90,"val":700},{"id":"lantern","rar":"common","min":5,"max":15,"val":65,"deep":1},{"id":"hatchet","rar":"common","min":3,"max":12,"val":70,"deep":1},{"id":"squid","rar":"common","min":20,"max":60,"val":80,"deep":1},{"id":"viper","rar":"common","min":25,"max":60,"val":90,"deep":1},{"id":"gulper","rar":"rare","min":60,"max":180,"val":200,"deep":1},{"id":"vampsquid","rar":"rare","min":15,"max":30,"val":230,"deep":1},{"id":"oarfish","rar":"rare","min":300,"max":800,"val":250,"deep":1},{"id":"cement","rar":"rare","min":30,"max":60,"val":190,"deep":1},{"id":"isopod","rar":"epic","min":20,"max":50,"val":650,"deep":1},{"id":"alcaprawn","rar":"epic","min":15,"max":30,"val":750,"deep":1},{"id":"scarfish","rar":"epic","min":40,"max":90,"val":850,"deep":1},{"id":"dumbo","rar":"epic","min":20,"max":30,"val":700,"deep":1},{"id":"coel","rar":"legendary","min":120,"max":200,"val":2800,"deep":1},{"id":"mobydon","rar":"legendary","min":300,"max":600,"val":3800,"deep":1}],"fishOddsDeep":[{"common":80,"rare":18,"epic":2,"legendary":0},{"common":74,"rare":22,"epic":3.6,"legendary":0.4},{"common":68,"rare":26,"epic":5.2,"legendary":0.8}],"fishDeepLuck":3.5,"fishShark":250,"fishJunk":[8,5,3],"fishKoi":[20,35,55],"fishNight":[18,6],"fishOld":26,"fishOdds":[{"common":82,"rare":17,"epic":1,"legendary":0},{"common":64,"rare":28,"epic":7,"legendary":1},{"common":50,"rare":32,"epic":15,"legendary":3}],"fishBag":12,"fishPond":70,"baitPack":10,"baitPrice":30,"slots":[{"w":8,"p":10},{"w":7,"p":12},{"w":5,"p":18},{"w":4,"p":25},{"w":3,"p":40},{"w":2,"p":80},{"w":1.5,"p":150},{"w":1,"p":300}],"decor":[{"id":"water","price":40},{"id":"sprout","price":150},{"id":"potplant","price":200},{"id":"bush","price":250},{"id":"flowers","price":250},{"id":"rug","price":300},{"id":"sign","price":300},{"id":"widebush","price":350},{"id":"lamptable","price":350},{"id":"mailbox","price":350},{"id":"pine","price":400},{"id":"floorlamp","price":400},{"id":"bench","price":450},{"id":"snowman","price":500},{"id":"streetlamp","price":600},{"id":"wanted","price":600},{"id":"tallpine","price":800},{"id":"campfire","price":800},{"id":"firebarrel","price":900},{"id":"poker","price":1200},{"id":"neon","price":1500},{"id":"robot","price":2000},{"id":"arcade","price":2500},{"id":"fountain","price":3000},{"id":"safe","price":3500},{"id":"teleporter","price":4000},{"id":"hologram","price":4500},{"id":"chest","price":5000},{"id":"statue","price":6000},{"id":"car","price":9000},{"id":"keystoneplaque","price":0,"quest":1},{"id":"goldfishplaque","price":0,"quest":1},{"id":"goldchest","price":0,"quest":1}]}; },
'./deep.js': function (module, exports, require, global, Buffer, self) {
// BRINEKIN DEEP (2 Dec 2026, World Update 3, batch 5): Prince Koral's trial in the Sunken Hall, the Brinekin Lantern. The phone's side is deep.js.
//   wallet.b5 = { ghost, lantern, map }   the three things the fog needs, one from each batch-5 island (functions/reef.js and smug.js set the other two)
//   wallet.dp = { t: when you last went down into the Sunken Hall }
//   dpStart     pq >= 11: you go down into the hall (the clock starts; asked again, it starts again)
//   dpLantern   pq >= 11: the lantern taken from its altar: b5.lantern = 1, and in the SAME transaction pq 11 -> 12 if the ghost, the lantern and
//               the map are now all set. Refused under MIN_MS after dpStart (four fires take longer). Asked again it changes nothing.
// Hooked into index.js with ONE line after kraken's:   Object.assign(OPS, require('./deep.js')({ tx, bad, flag }));
// THE SAME NUMBER LIVES IN deep.js (DPN.min): change both.
const MIN_MS = 60000;
module.exports = ({ tx, bad, flag }) => {
  const obj = (w, k) => (w[k] && typeof w[k] === 'object' ? w[k] : (w[k] = {}));
  return {
    dpStart: (uid) => tx(uid, w => { if ((w.pq | 0) < 11) bad('Not yet.'); obj(w, 'dp').t = Date.now(); return { s: w.pq | 0 }; }),
    dpLantern: (uid) => tx(uid, w => { if ((w.pq | 0) < 11) bad('Not yet.'); const B = obj(w, 'b5'), D = obj(w, 'dp'), got = !B.lantern;
      if (got) { if (!D.t) bad('No trial.'); if (Date.now() - D.t < MIN_MS) bad('Too quick.'); B.lantern = 1; }   // (4 Dec) no dpStart, no clock: refused (it used to pass)
      if ((w.pq | 0) === 11 && B.ghost && B.lantern && B.map) w.pq = 12;
      return { s: w.pq | 0, b5: B, got }; }).catch(async e => { if (e && (e.message === 'Too quick.' || e.message === 'No trial.') && flag) await flag(uid, e.message === 'No trial.' ? 'brinekin trial with no start' : 'brinekin trial too fast'); throw e; }),
  };
};

},
'./fog.js': function (module, exports, require, global, Buffer, self) {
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

},
'./haunt.js': function (module, exports, require, global, Buffer, self) {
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

},
'./index.js': function (module, exports, require, global, Buffer, self) {
// MAFIA 2's server (18 Nov 2026, phase 2 of the worlds plan: CHEAT-PROOF COINS, his call).
// The wallet lives at wallet/{uid} and only this server can write it (database.rules.json: .write false). Every game that
// pays or costs coins asks this one function, `act`, which decides the result here and changes the wallet in one go.
// The phone only shows what came back. Prices, odds and prizes come from catalog.json, made from the game's own files
// by tools/make_catalog.js, so the two never drift apart.
//   wallet/{uid} = { c: coins, own: {itemId: 1}, kit: {rods: {id: 1}, bait, bag: [[fish, cm, worth]], pend: {k, cm, g, t, z},
//                           gb: Glimmer Bait (bought from Pip, functions/mine.js; spent here, one a Glimmer cast), fc: {fishId: 1} every fish ever landed,
//                           fb: 1 once the phone's old fish book was taken in (fbook), fp: 1 once the Gold Fish Plaque was given},
//                    day: {c, s, ckd, ck}, fl: {w, n}, dr: {b, t}, bj: {...}, ck: {t}, paid: {gameId: time}, ts }
// Skill games (the clicker, the fishing fight, the end-of-game payout) cannot be watched from here, so they are capped
// by time and by day instead: a cheat can only squeeze a little out of them.
const { onCall, HttpsError } = require('firebase-functions/v2/https');
const admin = require('firebase-admin');
admin.initializeApp();
const db = admin.database();
const C = require('./catalog.json');
const INV = require('./inv.js'); global.M2_INV = INV;   // THE BACKPACK (4 Dec 2026): slots for what you gather (functions/inv.js, read its top)
const ADMINS = new Set(['JRLtZMZkMTTJnHgaHmtLNk0V5mc2', 'XAnbqovmaFUIHDkziEIyPO6Yg5m2']);   // his two accounts: @mafia (the lab account) and @chrispy (21 Nov: the lab buttons on the live site did nothing for him as @chrispy)
const GIFT_NOW = new Set(['JRLtZMZkMTTJnHgaHmtLNk0V5mc2', 'XAnbqovmaFUIHDkziEIyPO6Yg5m2']);   // his accounts (@mafia, @chrispy) can send coins on day one (his call, 18 Nov)   // his Google account: the lab's test buttons only work for him
const MIGRATE_MAX = 20000;
const DEV_REQUIRED = true;                                     // every copy of the game says which phone it is since build 11211426; one that does not is an old copy or a script
const FISH_DAY = 10000;
const DEEP_DAY = 30000;                                       // the Deep Ocean's fish have their own daily limit at Joe's, beside the lake's (World Update 3)
const PROP_PRICE = 7500, PROP_MAX = 48;                       // the prop maker (phase 5): what a drawing costs, and its biggest side                                    // coins carried over from a phone, once, at most

const bad = m => { throw new HttpsError('failed-precondition', m); };
// THE LEADERBOARD (27 Nov 2026, functions/board.js) counts the coins you make by PLAYING. These are the ops whose change in coins counts, up or down:
// the daily coins, the wheel, the casino games (a loss counts against you), selling fish, the clicker, the game payout, smelting. Shops, cases,
// gifts, market trades and bought coins are not in it. ALS carries "which op is running" down to tx() without a global (requests run side by side).
const { AsyncLocalStorage } = require('async_hooks');
const ALS = new AsyncLocalStorage();
const EARN = new Set(['daily', 'wheel', 'flip', 'slot', 'bj', 'bjt', 'fsell', 'ckend', 'gpay', 'duelok', 'duelgo', 'smeltGet']);
// (4 Dec, his call) an op may put out[NOLB] = coins of its gain that do NOT count (fsell: the Deep Ocean fish and their share of the Fishing Hut's 10%).
// A Symbol key: the phone never sees it (the callable's encoder only copies plain keys).
const NOLB = Symbol('not on the leaderboard');
const rnd = n => Math.floor(Math.random() * n);
const pick = a => a[rnd(a.length)];
// the day in Sydney, for the daily coins / free spin (everyone playing is in Australia)
const dayKey = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Australia/Sydney', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
// night at the lake: the hours in C.fishNight ([from, to], Sydney), when the Glimmer Bait glows
// (9 Dec) THE GAME CLOCK: one day = 48 real minutes (2880 s), the same sum as the game's daynight.js, so the sky a player sees and this check agree.
// A little slack at dusk and dawn (0.01 of a day, about half a minute) so a cast sent right on the edge is not refused.
// (12 Dec) A TOWN THAT SLEPT THROUGH THE NIGHT (sleepskip.js) is ahead of the clock by clk.o seconds: the phone says which town (d.cp), `act` reads it (skewOf).
const gameF = () => { const st = ALS.getStore(), sk = (st && st.d && +st.d._skew) || 0; return (((Date.now() / 1000 + sk) % 2880) + 2880) % 2880 / 2880; };
const skewOf = async (uid, cp) => { try { cp = String(cp || ''); let who = null;
    if (/^worlds\/[-\w]{1,40}\/live$/.test(cp)) who = cp.replace(/\/live$/, '') + '/members/' + uid; else if (/^lobbies\/[-\w]{1,20}$/.test(cp)) who = cp + '/players/' + uid; else return 0;
    if (!(await db.ref(who).get()).exists()) return 0; const o = +(await db.ref(cp + '/clk/o').get()).val(); return o > 0 && o < 1e9 ? o : 0; } catch (e) { return 0; } };
const gNight = f => f >= .75 || f < .25;   // (31 Dec 2026) from the sun going down to the sun coming up, 18:00 to 06:00 on the game clock: the same two numbers as nightOf in daynight.js
const fishNight = () => { const f = gameF(); return gNight(f) || gNight((f + .01) % 1) || gNight((f + .99) % 1); };
const ALL_IDS = new Set([...C.skins.map(s => s.id), ...C.rooms.map(r => r.id), ...C.ckItems.map(c => c.id)]);
// SECRET (26 Nov 2026): the rarity above Mythic. Only the Glimmerkin hunt gives these (functions/quest.js qking): never a case, the wheel, the lab button or a market stall
const SECRET = new Set([...C.skins, ...C.rooms].filter(s => s.rar === 'secret').map(s => s.id));
function fresh(claim) {
  const w = { c: 1200, own: {}, kit: { rods: { twig: 1 }, bait: 10, bag: [] }, day: {}, fl: {}, dr: { b: 0, t: 0 }, paid: {}, ts: Date.now(), born: Date.now() };
  for (const id of C.start) w.own[id] = 1;
  if (claim) {   // what this phone had before the server kept the wallet: carried over once
    const c = Math.floor(+claim.coins); if (c >= 0) w.c = Math.min(c, MIGRATE_MAX);
    for (const id of (Array.isArray(claim.owned) ? claim.owned : [])) if (ALL_IDS.has(id)) w.own[id] = 1;
    const k = claim.kit || {};
    for (const r of (Array.isArray(k.rods) ? k.rods : [])) if (C.rods.some(x => x.id === r)) w.kit.rods[r] = 1;
    if (k.bait >= 0) w.kit.bait = Math.min(Math.floor(k.bait), 200);
  }
  return w;
}
function norm(w) {   // fill in what an older wallet lacks
  w.own = w.own || {}; w.kit = w.kit || {}; w.kit.rods = w.kit.rods || { twig: 1 }; w.kit.bait = w.kit.bait | 0; w.kit.bag = w.kit.bag || []; w.kit.gold = w.kit.gold | 0;
  w.day = w.day || {}; w.fl = w.fl || {}; w.dr = w.dr || { b: 0, t: 0 }; w.paid = w.paid || {}; return w;
}
// drunk: how many beers are still in you (one wears off every 90 s), and the little luck it gives (0 -> 1 from the 3rd to the 6th)
const beers = w => Math.max(0, (w.dr.b || 0) - (Date.now() - (w.dr.t || 0)) / 90000);
const luck = w => Math.min(1, Math.max(0, beers(w) - 2) / 4);
function spend(w, n) { if (!(n > 0) || !Number.isFinite(n)) bad('Bad amount.'); if (w.c < n) bad('Not enough coins.'); w.c -= n; }
function rollRar(odds) { let r = Math.random(), rar = Object.keys(odds)[0]; for (const [k, q] of Object.entries(odds)) { if (r < q) { rar = k; break; } r -= q; } return rar; }
// MAKE-GOODS (7 Dec 2026, his call): coins given back once to one player, paid on their next wallet write. w.cmp[id]: 1 = paid, the pop-up not
// seen yet (the phone shows it, coinpop.js); 2 = seen (op compSeen). Add a line here to give someone coins back; an id is paid once ever.
const COMPS = { yuwIdCzNuAamWfwb9MtiZwQxoKK2: [{ id: 'slots1', amt: 3000 }] };   // anthony: the slot button looked broken (7 Dec)
function compPay(w, uid) { const L = COMPS[uid]; if (!L) return; w.cmp = w.cmp || {}; for (const k of L) if (!w.cmp[k.id]) { w.c = (w.c | 0) + k.amt; w.cmp[k.id] = 1; } }
// THE CRYSTAL LOG (10 Dec 2026, his call, after a friend's 30 crystals were gone and nothing could say where): every time a wallet write changes
// kit.cry, one line goes to crylog/{uid}: when, which op, how many (d, + or -), how many were left (a), and what was asked for (id). Nobody can read
// it but him (no rule for it = closed; the admin SDK writes it). Every crystal change in the game goes through tx(), so nothing is missed.
// Read one player's:  firebase database:get /crylog/<uid> --project mafia2-c0146   (the uid: /usernames/<name>)
const cryLog = (uid, ctx, y0, y1) => { const d = (ctx && ctx.d) || {}, id = d.id != null ? d.id : d.k != null ? d.k : d.n != null ? d.n : null;
  const row = { t: Date.now(), op: String((ctx && ctx.op) || '?').slice(0, 24), d: y1 - y0, a: y1 }; if (id != null) row.id = String(id).slice(0, 40);
  try { return Promise.resolve(db.ref('crylog/' + uid).push(row)).catch(() => {}); } catch (e) { return null; } };   // the log must never break a wallet write
// the wallet changes in one transaction: fn(w) changes it and returns what the phone needs to know
let KEEP = null;   // set once the ops are assembled (below)
async function tx(uid, fn) {
  let out, err, c0 = 0, c1 = 0, y0 = 0, y1 = 0, did = false; const ctx = ALS.getStore();
  const res = await db.ref('wallet/' + uid).transaction(cur => {
    err = null; c0 = c1 = 0; y0 = y1 = 0;
    if (cur === null) return { probe: 1 };   // nothing cached yet: this guess never sticks (the wallet exists), the database answers with the real one
    try { const w = norm(cur); compPay(w, uid); c0 = w.c | 0;   /* (7 Dec) a one-time make-good, before c0: never counted as earned */ INV.prune(w);   /* (7 Dec) dropped things older than 10 minutes are gone (functions/inv.js DROP) */ if (ctx && ctx.uid === uid) INV.need(w, ctx.op, ctx.d, bad);   /* the backpack: an op that could give more than fits is refused before it rolls (functions/inv.js NEED) */
      y0 = (w.kit && w.kit.cry) | 0; out = fn(w); c1 = w.c | 0; y1 = (w.kit && w.kit.cry) | 0; did = false;
      if (ctx && !ctx.bumped && KEEP) { KEEP.bump(w, uid, ctx.op, ctx.d, out, c1 - c0); did = true; }   // the daily tasks count the op in this same write (functions/keep.js), once an op
      w.ts = Date.now(); delete w.probe; return w; }
    catch (e) { err = e; return; }   // abort: nothing changes
  });
  if (err) throw err;
  if (!res.committed) bad('Try again.');
  if (did) ctx.bumped = true;
  if (y1 !== y0) cryLog(uid, ctx, y0, y1);
  if (ctx && EARN.has(ctx.op) && c1 !== c0) { const n = c1 - c0 - ((out && out[NOLB]) | 0); if (n) await BOARD.earn(uid, n).catch(() => {}); }   // the leaderboard's "coins earned this month"
  return out;
}
// THE TRIPWIRE (21 Nov, after a friend ran a script): things no real phone ever sends are written to flags/{uid} (nobody can read it but him)
const flag = (uid, why) => db.ref('flags/' + uid).push({ why: String(why).slice(0, 120), t: Date.now() }).catch(() => {});
const bet = v => { const n = Math.floor(+v); if (!(n > 0) || n > 1000000) bad('Bad amount.'); return n; };

/* ---- blackjack: six decks, the dealer stands on 17 and peeks on an Ace or a ten; 1:1, blackjack 3:2; double the first two; split once ---- */
const RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
const val = r => r === 'A' ? 11 : ['J', 'Q', 'K', '10'].includes(r) ? 10 : +r;
function total(cs) { let t = 0, a = 0; for (const c of cs) { t += val(c.r); if (c.r === 'A') a++; } while (t > 21 && a) { t -= 10; a--; } return t; }
const isBJ = cs => cs.length === 2 && total(cs) === 21;
function shoe() { const s = []; for (let k = 0; k < 6; k++) for (const su of 'hdcs') for (const r of RANKS) s.push({ r, su }); for (let i = s.length - 1; i > 0; i--) { const j = rnd(i + 1); [s[i], s[j]] = [s[j], s[i]]; } return s; }
function draw(B) { if (!B.shoe || B.shoe.length < 78) B.shoe = shoe(); return B.shoe.pop(); }
function lucky(w, B, h) { if (total(h.cs) <= 21 || Math.random() >= .25 * luck(w)) return; const c = h.cs.pop(); B.shoe.unshift(c); h.cs.push(draw(B)); }   // drunk luck: a busting card swapped, once
function bjView(B, done) {   // what the phone sees: the dealer's hole card stays hidden until the end
  return { ph: B.ph, act: B.act, d: B.d.map((c, i) => i === 1 && !done ? { down: true } : c), hands: B.hands.map(h => ({ cs: h.cs, bet: h.bet, dbl: !!h.dbl, split: !!h.split, res: h.res || null })), back: B.back || 0, net: B.net || 0 };
}
function bjFinish(w, B) {
  const alive = B.hands.some(h => total(h.cs) <= 21);
  if (alive) while (total(B.d) < 17) B.d.push(draw(B));
  const dt = total(B.d), dbj = isBJ(B.d); let back = 0, net = 0;
  for (const h of B.hands) {
    const t = total(h.cs), pbj = !h.split && isBJ(h.cs); let r;
    if (t > 21) r = 'bust'; else if (pbj && !dbj) r = 'bj'; else if (dbj && !pbj) r = 'lose'; else if (pbj && dbj) r = 'push'; else if (dt > 21 || t > dt) r = 'win'; else if (t === dt) r = 'push'; else r = 'lose';
    const pay = r === 'bj' ? h.bet + Math.floor(h.bet * 1.5) : r === 'win' ? h.bet * 2 : r === 'push' ? h.bet : 0; back += pay; net += pay - h.bet; h.res = r;
  }
  w.c += back; B.ph = 'done'; B.back = back; B.net = net;
}
function bjNext(w, B) {   // the hand in play is finished: the next one, or the dealer
  B.hands[B.act].done = true; const i = B.hands.findIndex(q => !q.done);
  if (i >= 0) { B.act = i; if (B.hands[i].cs.length < 2) B.hands[i].cs.push(draw(B)); return; }
  bjFinish(w, B);
}
function blackjack(w, a, amt) {
  const B = w.bj = w.bj || { ph: 'done', d: [], hands: [], act: 0 };
  if (a === 'view') return bjView(B, B.ph === 'done');
  if (a === 'deal') {
    if (B.ph === 'play') bad('Finish the hand first.');
    const n = bet(amt); spend(w, n);
    B.d = []; B.hands = [{ cs: [], bet: n }]; B.act = 0; B.back = 0; B.net = 0; B.ph = 'play';
    const P = B.hands[0].cs; P.push(draw(B)); B.d.push(draw(B)); P.push(draw(B)); B.d.push(draw(B));
    if ((val(B.d[0].r) >= 10 && isBJ(B.d)) || isBJ(P)) bjFinish(w, B);
    return bjView(B, B.ph === 'done');
  }
  if (B.ph !== 'play') bad('No hand in play.');
  const h = B.hands[B.act];
  if (a === 'hit') { h.cs.push(draw(B)); if (total(h.cs) >= 21) bjNext(w, B); }
  else if (a === 'stand') bjNext(w, B);
  else if (a === 'double') { if (h.cs.length !== 2) bad('You can only double on two cards.'); spend(w, h.bet); h.bet *= 2; h.dbl = true; h.cs.push(draw(B)); bjNext(w, B); }
  else if (a === 'split') {
    if (!(B.hands.length === 1 && h.cs.length === 2 && val(h.cs[0].r) === val(h.cs[1].r))) bad('You cannot split this.');
    spend(w, h.bet); const h2 = { cs: [h.cs.pop()], bet: h.bet, split: true }; h.split = true; B.hands.push(h2); h.cs.push(draw(B));
    if (h.cs[0].r === 'A') { h2.cs.push(draw(B)); h.done = h2.done = true; bjFinish(w, B); }   // split Aces: one card each, then the dealer
  } else bad('Unknown move.');
  return bjView(B, B.ph === 'done');
}

/* ---- SHARED BLACKJACK (his ask, 18 Nov): the rules are in bjt.js ---- */
const BJT = require('./bjt.js');
async function bjtRun(wid, t, fn) {
  let err; const ref = db.ref(`bjtx/${wid}/${t}`);
  const res = await ref.transaction(cur => {
    err = null; const T = BJT.norm(cur);
    try { fn(T); T.v = (T.v | 0) + 1; T.now = Date.now(); return T; }
    catch (e) { err = e; return cur === null ? { _probe: 1 } : undefined; }   // (his catch: bets said 'Sit down first') the first try sees no table in the cache: guess, so the database answers with the real one
  });
  if (res.committed && res.snapshot.child('_probe').exists()) await ref.remove();   // there really was no table: undo the guess
  if (err) { if (err instanceof BJT.Bad) bad(err.message); throw err; }
  if (!res.committed) bad('Try again.');
  const T = BJT.norm(res.snapshot.val()), P = BJT.pub(T);
  await db.ref(`worlds/${wid}/bjt/${t}`).transaction(cur => (!cur || (cur.v | 0) < P.v) ? P : undefined);   // the copy the phones watch (never an older one)
  if (T.ph === 'done' && T.pay) await Promise.all(Object.entries(T.pay).filter(([, p]) => p.back > 0).map(([u, p]) =>   // pay everyone at the table, once per round
    tx(u, w => { w.bjr = w.bjr || {}; const key = `${wid}_${t}_${T.r}`; if (w.bjr[key]) return {}; w.bjr[key] = Date.now();
      for (const [k, v] of Object.entries(w.bjr)) if (Date.now() - v > 864e5) delete w.bjr[k]; w.c += p.back; return {}; }).catch(() => {})));
  return P;
}

/* ---- everything else ---- */
const OPS = {
  // a make-good's pop-up was shown (COMPS above): 1 -> 2, so it never shows again on any phone
  compSeen: (uid, d) => tx(uid, w => { const id = String((d && d.id) || ''); if (w.cmp && w.cmp[id] === 1) w.cmp[id] = 2; return { ok: 1 }; }),
  // the shared blackjack table: sit, leave, bet, hit, stand, double, split, tick (a deadline has passed)
  async bjt(uid, d) {
    const wid = String(d.wid || ''), t = d.t | 0, a = String(d.a || '');
    if (!/^[-\w]{5,40}$/.test(wid) || t < 0 || t > 1) bad('Bad table.');
    const mem = (await db.ref(`worlds/${wid}/members/${uid}`).get()).val(); if (!mem) bad('You are not in that world.');
    const o = { n: String(mem.n || 'Player').slice(0, 12), s: Math.max(0, Math.min(3, d.s | 0)), amt: 0 };
    if (a === 'bet') o.amt = bet(d.amt);
    if (a === 'double' || a === 'split') {   // costs the same again as the hand in play
      const T = BJT.norm((await db.ref(`bjtx/${wid}/${t}`).get()).val()), me = T.seats[uid], h = me && T.order[T.cur] === uid && me.hands[T.hi];
      if (!h) bad('Not your turn.'); o.amt = h.bet;
    }
    if (o.amt) await tx(uid, w => { spend(w, o.amt); return {}; });
    try { return { T: await bjtRun(wid, t, T => BJT.move(T, uid, a, o)) }; }
    catch (e) { if (o.amt) await tx(uid, w => { w.c += o.amt; return {}; }).catch(() => {}); throw e; }   // it did not go through: the coins go back
  },
  // first time on the server: what this phone had comes over once (capped). Afterwards it just answers with the wallet.
  async init(uid, d) {
    const ref = db.ref('wallet/' + uid);
    // (21 Nov) the phone's old coins and outfits are no longer carried over: a script could claim 20,000 coins and every item.
    // Everyone who played before the server kept the wallet has had three days to come over.
    const had = (await ref.child('ts').get()).exists();
    await ref.transaction(cur => cur ? undefined : fresh(null));
    const c = d && d.claim; if (!had && c && (+c.coins > 5000 || (Array.isArray(c.owned) && c.owned.length > 12))) await flag(uid, 'init claim ' + (+c.coins | 0) + ' coins, ' + (Array.isArray(c.owned) ? c.owned.length : 0) + ' items');
    return {};
  },
  // THE CHICKEN SCHNITZEL (28 Nov 2026): 50 coins at the Tavern; the next hit in the mine costs no heart (the phone says when it was used). One at a time.
  schnitzel: (uid) => tx(uid, w => { if (w.sch) bad('You already had one.'); spend(w, 50); w.sch = 1; return {}; }),
  schUse: (uid) => tx(uid, w => { delete w.sch; return {}; }),
  beer: (uid) => tx(uid, w => { spend(w, 5); w.dr = { b: Math.min(10, beers(w) + 1), t: Date.now() }; return {}; }),
  daily: (uid) => tx(uid, w => { const k = dayKey(); if (w.day.c === k) bad('Already collected today.'); w.day.c = k; w.c += C.dayCoins; return { got: C.dayCoins }; }),
  wheel: (uid) => tx(uid, w => {
    const k0 = dayKey(), free = w.day.s !== k0; if (free) w.day.s = k0; else spend(w, C.spinPrice);
    let r = Math.random() * 100, k = 0; while (k < C.wheel.length - 1 && r >= C.wheel[k][2]) { r -= C.wheel[k][2]; k++; }
    const g = C.wheel[k]; let win = null, dupe = false;
    if (g[0] === 'c') w.c += g[1];
    else if (g[0] === 'y') w.kit.cry = (w.kit.cry | 0) + g[1];   // (23 Dec 2026) a whole crystal: 2 in 100, about 10,000 coins of spins each, so the market's 2,500 is still the cheap way
    else if (g[0] === 's') w.kit.sh = (w.kit.sh | 0) + g[1];   // a shard: the Blacksmith makes 5 into a crystal
    else if (g[0] === 'b') w.kit.bait = Math.max(w.kit.bait | 0, Math.min(200, (w.kit.bait | 0) + g[1]));
    else { win = pick(C.skins.filter(s => s.rar === g[1] && s.rar !== 'secret')).id; if (w.own[win]) { dupe = true; w.c += Math.round(C.spinPrice * C.caseDupe); } else w.own[win] = 1; }
    return { k, win, dupe, free };
  }),
  case: (uid, d) => tx(uid, w => {
    const D = C.cases[d.kind]; if (!D) bad('No such case.');
    const free = !!(w.fc && w.fc[d.kind] > 0); if (free) { w.fc[d.kind]--; if (!w.fc[d.kind]) delete w.fc[d.kind]; } else spend(w, D.price);   // a free one first (the leaderboard's prize)
    const rar = rollRar(D.odds), win = pick(D.pool.filter(s => s.rar === rar && s.rar !== 'secret')).id, dupe = !!w.own[win], back = Math.round(D.price * C.caseDupe);
    if (dupe) w.c += back; else w.own[win] = 1;
    return { win, dupe, back, free };
  }),
  flip: (uid, d) => tx(uid, w => {
    const side = d.side === 't' ? 't' : 'h', n = bet(d.amt), win0 = Math.floor(Date.now() / C.flipEvery);
    if (w.fl.w !== win0) w.fl = { w: win0, n: 0 };
    if (w.fl.n >= C.flipMax) bad('No flips left.');
    spend(w, n); w.fl.n++;
    const won = Math.random() < .5, res = won ? side : (side === 'h' ? 't' : 'h');
    if (won) w.c += n * 2;
    return { res, won, left: C.flipMax - w.fl.n };
  }),
  slot: (uid, d) => tx(uid, w => {
    const n = bet(d.amt); spend(w, n);
    const tw = C.slots.reduce((a, s) => a + s.w, 0), one = () => { let r = Math.random() * tw; for (let i = 0; i < C.slots.length; i++) { r -= C.slots[i].w; if (r < 0) return i; } return 0; };
    const pays = r => r[0] === r[1] && r[1] === r[2] ? C.slots[r[0]].p : r.filter(i => i === 0).length === 2 ? 3 : 0;
    let res = [one(), one(), one()]; if (!pays(res) && Math.random() < .08 * luck(w)) res = [one(), one(), one()];   // drunk luck
    const m = pays(res), win = n * m; w.c += win;
    return { res, m, win };
  }),
  bj: (uid, d) => tx(uid, w => blackjack(w, d.a, d.amt)),
  // fishing: a cast takes a bait and decides the fish; landing it puts it in the bag; Joe pays for the bag
  fcast: (uid, d) => tx(uid, w => {
    // THE DEEP OCEAN (World Update 3, 1 Dec 2026): d.deep = this cast is out at sea. Only a rod with deep:1 that you own may (Titanium and better); it rolls
    // from C.fishOddsDeep over the deep fish only, and a lake cast never brings a deep fish (the junk is shared). The Glimmer Bait is the lake's.
    const K = w.kit, deep = !!d.deep, pond = !deep && !!d.pond;   // (24 Dec 2026, his ask: "in the small ponds, you can only catch the smaller to medium fish. the bigger the ocean or the lake the bigger the fish") a pond only holds what never grows past C.fishPond cm
    if (K.pend && !!K.pend.d === deep && !!K.pend.p === pond) return K.pend.shark ? { k: K.pend.k, shark: 1 } : K.pend.bottle ? { k: K.pend.k, bottle: 1 } : { k: K.pend.k };   // the same fish waits for you till you land it or lose it (no re-rolling); one hooked in the other water is let go
    const rod = C.rods.find(r => r.id === d.rod && K.rods[r.id]) || C.rods[0];
    if (deep && !rod.deep) bad('You need a Titanium Rod.');
    let z = Math.max(0, Math.min(2, d.z | 0)); if (rod.range < .85) z = Math.min(z, 1);   // only the Steel and Golden rods reach the deep water
    // THE GLIMMER BAIT (26 Nov): d.gb = this cast uses one (kit.gb, bought from Pip) in place of Joe's bait. Only at night (Sydney's clock); a refused cast costs nothing.
    // Only such a cast can bring the Glimmer Koi (rarity Secret): C.fishKoi out of 100 by distance. No bait or daytime: the Koi can never be picked.
    if (!INV.anyFish(w)) bad(INV.FULL);   // (4 Dec) no room for any fish at all: no cast, no bait spent (functions/inv.js)
    const glim = !!d.gb && !deep && !pond; K.gb = Math.max(0, K.gb | 0);
    if (glim) { if (K.gb <= 0) bad('No Glimmer Bait.'); if (!fishNight()) bad('The Glimmer Bait only glows at night.'); K.gb--; }
    else { if (K.bait <= 0) bad('Out of bait.'); K.bait--; }
    // THE SHARK: one deep cast in C.fishShark. It is never landed (fland refuses it): the phone plays the line snapping and sends flose. The bait is gone.
    // THE MESSAGE IN A BOTTLE (batch 2, functions/pirate.js): while the pirate quest is not started (wallet.pq 0), one deep cast in BOTTLE_ODDS brings it up. It plays
    // as a catch (k = a piece of junk, for the shadow under the float); fland hands it over and never puts it in the bag or the book.
    if (deep && !(w.pq | 0) && rnd(require('./pirate.js').BOTTLE_ODDS) === 0) { const k = pick(C.fishes.map((f, i) => i).filter(i => C.fishes[i].rar === 'junk')); K.pend = { k, t: Date.now(), d: 1, bottle: 1 }; return { k, bottle: 1 }; }
    if (deep && rnd(C.fishShark) === 0) { const k = pick(C.fishes.map((f, i) => i).filter(i => C.fishes[i].deep && C.fishes[i].rar === 'legendary')); K.pend = { k, t: Date.now(), d: 1, shark: 1 }; return { k, shark: 1 }; }
    const B = (deep ? C.fishOddsDeep : C.fishOdds)[z], L = (deep ? Math.max(0, rod.luck - C.fishDeepLuck) : rod.luck) + .5 * luck(w),   // drunk luck: a touch better fish (his call: slots and fishing only). Out at sea only the luck over the Golden Rod's counts
     O = { common: B.common - 7 * L, rare: B.rare + 3.5 * L, epic: B.epic + 2.5 * L, legendary: B.legendary + L };
    let r = Math.random() * 100, rar = 'common'; for (const k of ['legendary', 'epic', 'rare', 'common']) { if (r < O[k]) { rar = k; break; } r -= O[k]; }
    if (Math.random() * 100 < Math.max(1, C.fishJunk[z] - rod.luck)) rar = 'junk';   // the boot, the can, the trolley, the thong (26 Nov: junk was never picked before)
    if (glim && Math.random() * 100 < C.fishKoi[z]) rar = 'secret';
    const k = pick(C.fishes.map((f, i) => i).filter(i => C.fishes[i].rar === rar && (rar === 'junk' || rar === 'secret' || !!C.fishes[i].deep === deep) && (!pond || C.fishes[i].max <= C.fishPond)));
    K.pend = { k, t: Date.now() }; if (deep) K.pend.d = 1; if (pond) K.pend.p = 1; return { k };
  }),
  // a real catch (wait for the bite, hook it, reel it in) never takes under about 4.5 s, even with the Golden Rod: sooner is a script
  fland: (uid) => tx(uid, w => {
    const K = w.kit, p = K.pend; if (!p || p.shark) bad('Nothing on the line.');   // nobody lands the shark
    if (Date.now() - p.t < 3500) bad('Too quick.');
    if (p.bottle) { K.pend = null; if (!(w.pq | 0)) w.pq = 1; return { bottle: 1, pq: w.pq | 0 }; }   // the message in a bottle: not a fish (no bag, no book), the pirate quest's first step
    if (!INV.fits(w, { fish: [p.k] })) { K.pend = null; return { full: 1, k: p.k }; }   // (4 Dec) THE BACKPACK (functions/inv.js): no room for it, so it gets away (was: 12 fish at most)
    const F = C.fishes[p.k], pct = Math.random(), cm = Math.round(F.min + (F.max - F.min) * (pct * pct * .6 + pct * .4)), g = F.rar === 'junk' ? F.val : Math.max(1, Math.round(F.val * (.75 + .6 * pct)));
    K.bag.push([p.k, cm, g]); K.pend = null;
    // THE GOLD FISH PLAQUE (26 Nov): kit.fc keeps every fish you have ever landed. The catch that fills the list (every fish in the catalog: the junk and the
    // Glimmer Koi too, but no Deep Ocean fish: f.deep) gives the plaque, once (kit.fp), here in the same transaction. Nothing else gives it: decor.json marks it quest (never sold, never on a stall).
    K.fc = K.fc && typeof K.fc === 'object' ? K.fc : {}; K.fc[F.id] = 1; let plaque = false;
    if (!K.fp && C.fishes.every(f => f.deep || K.fc[f.id])) { K.fp = 1; plaque = true; w.dec = w.dec || {}; w.dec.goldfishplaque = (w.dec.goldfishplaque || 0) + 1; }
    const egg = !!(global.M2_EGG && global.M2_EGG(w, 'lake'));   // a pet egg, now and then (functions/keep.js eggRoll)
    return { k: p.k, cm, g, plaque, egg };
  }).catch(async e => { if (e && e.message === 'Too quick.') await flag(uid, 'fish landed too fast'); throw e; }),
  flose: (uid) => tx(uid, w => { w.kit.pend = null; return {}; }),
  // the fish book was kept on the phone before 26 Nov. Once, a phone may hand over what its book holds: only the fish there were before that day
  // (C.fishOld) are taken on trust; every newer one has to be landed here (fland), so the plaque cannot be had without catching them
  fbook: (uid, d) => tx(uid, w => {
    const K = w.kit; if (K.fb) return {}; K.fb = 1; K.fc = K.fc && typeof K.fc === 'object' ? K.fc : {};
    for (const id of (Array.isArray(d.ids) ? d.ids.slice(0, 200) : [])) { const i = C.fishes.findIndex(f => f.id === id); if (i >= 0 && i < C.fishOld) K.fc[C.fishes[i].id] = 1; }
    return {};
  }),
  fsell: (uid, d) => tx(uid, w => {
    const K = w.kit, rod = C.rods.find(r => r.id === d.rod && K.rods[r.id]) || C.rods[0];
    if (!K.bag.length) bad('Nothing to sell.');
    // (21 Nov, his call) Joe buys FISH_DAY coins of fish a day at most, so a script cannot farm the lake; fish that do not fit stay in the bag for tomorrow
    const k = dayKey(); if (w.day.fd !== k) { w.day.fd = k; w.day.f = 0; w.day.fdp = 0; }
    let got = 0; const keep = [];
    // (World Update 3) deep fish are worth far more, so they have their own limit (DEEP_DAY, kept in day.fdp) and never eat the lake's
    let gd = 0; w.day.fdp = w.day.fdp | 0;
    for (const b of K.bag) { const v = Math.round(b[2] * rod.pay), dp = !!(C.fishes[b[0]] && C.fishes[b[0]].deep);
      if (dp ? w.day.fdp + gd + v <= DEEP_DAY : (w.day.f || 0) + got + v <= FISH_DAY) { if (dp) gd += v; else got += v; } else keep.push(b); }
    if (!got && !gd) bad('Joe has bought enough fish for today. Come back tomorrow.');
    const lake = got; w.day.f = (w.day.f || 0) + got; w.day.fdp += gd; got += gd; const hut = w.perk && w.perk.fishhut ? Math.round(got * .1) : 0;   // a world's Fishing Hut (functions/build.js): 10% on top, outside Joe's daily limit
    w.c += got + hut; K.bag = keep; const out = { got: got + hut, kept: keep.length, hut };
    out[NOLB] = gd + (hut ? hut - Math.round(lake * .1) : 0); return out;   // (4 Dec, his call) deep fish pay the same but are not on the monthly leaderboard: only the lake part counts
  }),
  // a rod may cost crystals too (r.cry: the Diamond and Iridescent rods, like the diamond pickaxe in functions/mine.js): kit.cry, checked and taken with the coins in this one write
  frod: (uid, d) => tx(uid, w => {
    const r = C.rods.find(x => x.id === d.id); if (!r) bad('No such rod.'); if (w.kit.rods[r.id]) return {};
    const K = w.kit; K.cry = K.cry | 0; if (r.cry && K.cry < r.cry) bad('You need ' + r.cry + ' crystals.');
    spend(w, r.price); if (r.cry) K.cry -= r.cry; K.rods[r.id] = 1; return { cry: K.cry };
  }),
  fbait: (uid) => tx(uid, w => {
    const K = w.kit;
    if (K.bait <= 0 && w.c < C.baitPrice && !K.bag.length) { K.bait = 5; return { free: true }; }   // Joe gives 5 on the house when you are broke
    spend(w, C.baitPrice); K.bait += C.baitPack; return {};
  }),
  // the clicker: a run starts here; at the end it pays its score, but never faster than a real run could earn it, and 5,000 a day at most
  ckstart: (uid) => tx(uid, w => { w.ck = { t: Date.now() }; return {}; }),
  ckend: (uid, d) => tx(uid, w => {
    if (!w.ck || !w.ck.t) return { pay: 0 };
    const secs = (Date.now() - w.ck.t) / 1000, score = Math.max(0, d.score | 0), claim = score + Math.max(0, d.coins | 0);
    if (claim > secs * 4 + 15) { w.sus = (w.sus || 0) + 1; w.susT = Date.now(); }   // more points than any real run makes in that time: a made-up score (counted, so he can see who)
    let pay = Math.min(claim, Math.floor(secs * 2.5)); if (score >= 50 && secs >= 40) pay += 500;
    const k = dayKey(); if (w.day.ckd !== k) { w.day.ckd = k; w.day.ck = 0; }
    pay = Math.max(0, Math.min(pay, 5000 - (w.day.ck || 0))); w.day.ck += pay; w.c += pay; w.ck = null; return { pay };
  }),
  // the end of a Mafia game: read from the game itself (who won, your role), paid once per game, and the game has to look real
  async gpay(uid, d) {
    const path = String(d.path || ''); if (!/^(lobbies\/[A-Z]{4}|worlds\/[-\w]+\/live)$/.test(path)) bad('Bad game.');
    const g = (await db.ref(path + '/game').get()).val();
    if (!g || !g.id || !g.win || !g.roles || !g.roles[uid] || !g.pl || !g.pl[uid]) bad('No finished game.');
    if (Object.keys(g.pl).length < 4) bad('Too few players.');
    // how long the game really went on: g.id is the server time it started (base 36). g.t0 is no use here: it is set again at every step, the end included, so it refused honest claims
    const len = Date.now() - parseInt(String(g.id), 36); if (!(len >= 120000 && len <= 12 * 36e5)) bad('Too quick.');
    const r = g.roles[uid], won = g.win === 'town' ? r !== 'mafia' && r !== 'jester' && r !== 'framer' : g.win === 'mafia' ? r === 'mafia' || r === 'framer' : g.win === r;
    const pay = won ? (r === 'jester' ? 1000 : r === 'mafia' ? 500 : 250) : 100;
    return tx(uid, w => {
      if (w.paid[g.id]) return { pay: 0, again: true };
      const recent = Object.values(w.paid).filter(t => Date.now() - t < 180000).length; if (recent) bad('Too quick.');
      for (const [k, t] of Object.entries(w.paid)) if (Date.now() - t > 7 * 864e5) delete w.paid[k];
      w.paid[g.id] = Date.now(); w.c += pay; return { pay, won };
    });
  },
  // 1 v 1 coin flips: the one challenged says yes here first; then the challenger's flip moves the coins between both wallets
  async duelok(uid, d) {
    const from = String(d.from || ''), amt = bet(d.amt); if (!from || from === uid) bad('Bad challenge.');
    const w = (await db.ref('wallet/' + uid + '/c').get()).val() || 0; if (w < amt) bad('Not enough coins.');
    await db.ref('duels/' + from + '/' + uid).set({ amt, t: Date.now() }); return {};
  },
  async duelgo(uid, d) {
    const to = String(d.to || ''), amt = bet(d.amt), ref = db.ref('duels/' + uid + '/' + to), ok = (await ref.get()).val();
    if (!ok || ok.amt !== amt || Date.now() - ok.t > 90000) bad('They have not said yes.');
    await ref.remove();
    const res = Math.random() < .5 ? 'h' : 't', winner = res === 'h' ? uid : to, loser = winner === uid ? to : uid;   // the challenger is always heads
    await tx(loser, w => spend(w, amt));
    await tx(winner, w => { w.c += amt; return {}; });
    return { res };
  },
  // FRIENDS (phase 3): a request by Google email (or straight from a world's members), yes / no, and giving coins to a friend.
  //   freq/{to}/{from} {n, p, at}   friends/{a}/{b} true (both ways)   gifts/{to}/{id} {from, n, amt, at}   all written only here
  // USERNAMES (his ask): unique, more than 3 characters (letters, numbers, _), picked after the Google sign-in. usernames/{name} = uid
  async setName(uid, d) {
    if (!d._google) bad('Sign in with Google first.');
    const name = String(d.name || '').trim().toLowerCase().replace(/^@/, '');
    if (name.length < 4) bad('At least 4 characters.'); if (name.length > 16) bad('16 characters at most.');
    if (!/^[a-z0-9_]+$/.test(name)) bad('Only letters, numbers and _.');
    const old = (await db.ref('profiles/' + uid + '/u').get()).val();
    if (old === name) return { name };
    // (27 Nov 2026, his call) once you change your username you wait 3 days to change it again. Choosing your first one is not a change.
    // unameAt/{uid} is server-only (no rule lets a phone write it), so the wait cannot be skipped.
    const at = old ? +(await db.ref('unameAt/' + uid).get()).val() || 0 : 0, wait = at ? at + 3 * 864e5 - Date.now() : 0;
    if (wait > 0) bad('You can change your username again in ' + (wait > 864e5 ? Math.ceil(wait / 864e5) + ' days.' : Math.max(1, Math.ceil(wait / 36e5)) + ' hours.'));
    const r = await db.ref('usernames/' + name).transaction(cur => cur === null || cur === uid ? uid : undefined);
    if (!r.committed) bad('That username is taken.');
    const up = { ['profiles/' + uid + '/u']: name }; if (old) { up['usernames/' + old] = null; up['unameAt/' + uid] = Date.now(); }
    await db.ref().update(up); return { name };
  },
  async friendAsk(uid, d) {
    let to = String(d.uid || '');
    if (!to && d.user) { const n = String(d.user).trim().toLowerCase().replace(/^@/, ''); to = n && (await db.ref('usernames/' + n).get()).val(); if (!to) bad('Nobody has that username.'); }
    if (!to) { const e = String(d.email || '').trim().toLowerCase(); if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e)) bad('That is not an email.');
      try { to = (await admin.auth().getUserByEmail(e)).uid; } catch (err) { bad('Nobody has played with that email yet.'); } }
    if (to === uid) bad('That is you.');
    if ((await db.ref('friends/' + uid + '/' + to).get()).exists()) bad('You are already friends.');
    const me = (await db.ref('profiles/' + uid).get()).val() || {};
    if ((await db.ref('freq/' + uid + '/' + to).get()).exists()) {   // they already asked you: that is a yes
      await db.ref().update({ ['friends/' + uid + '/' + to]: true, ['friends/' + to + '/' + uid]: true, ['freq/' + uid + '/' + to]: null }); return { friends: true };
    }
    await db.ref('freq/' + to + '/' + uid).set({ n: String(me.n || 'Player').slice(0, 10), u: me.u || '', p: me.p || '', skin: me.skin || '', at: Date.now() }); return { sent: true };
  },
  async friendYes(uid, d) {
    const from = String(d.uid || ''); if (!(await db.ref('freq/' + uid + '/' + from).get()).exists()) bad('That request is gone.');
    await db.ref().update({ ['friends/' + uid + '/' + from]: true, ['friends/' + from + '/' + uid]: true, ['freq/' + uid + '/' + from]: null, ['freq/' + from + '/' + uid]: null }); return {};
  },
  async friendNo(uid, d) { await db.ref('freq/' + uid + '/' + String(d.uid || '')).remove(); return {}; },
  async friendRemove(uid, d) { const o = String(d.uid || ''); await db.ref().update({ ['friends/' + uid + '/' + o]: null, ['friends/' + o + '/' + uid]: null }); return {}; },
  async gift(uid, d) {
    const to = String(d.uid || ''), amt = bet(d.amt); if (to === uid) bad('That is you.');
    if (!d._google) bad('Sign in with Google to send coins.');   // no throwaway accounts feeding a main one
    const born = (await db.ref('wallet/' + uid + '/born').get()).val(); if (born && Date.now() - born < 864e5 && !GIFT_NOW.has(uid)) bad('New accounts can send coins after a day.');   // his own account does not wait (his call, 18 Nov)
    if (!(await db.ref('friends/' + uid + '/' + to).get()).exists()) bad('You can only send coins to friends.');
    if (!(await db.ref('wallet/' + to + '/ts').get()).exists()) bad('They have no wallet yet.');
    await tx(uid, w => spend(w, amt));
    try { await tx(to, w => { w.c += amt; return {}; }); }
    catch (e) { await tx(uid, w => { w.c += amt; return {}; }).catch(() => {}); throw e; }   // (7 Dec) their wallet would not take it: yours gets it back, never lost in between
    const me = (await db.ref('profiles/' + uid).get()).val() || {};
    // (7 Dec, his ask: "make it a lot more obvious") the friend's pop-up shows who sent it: their username, Google picture and outfit go with the gift
    await db.ref('gifts/' + to).push({ from: uid, n: String(me.u || me.n || 'A friend').slice(0, 16), p: String(me.p || '').slice(0, 400), skin: String(me.skin || '').slice(0, 40), amt, at: Date.now() });
    return { sent: amt };
  },
  // DECORATING (phase 4): buy decorations with coins (wallet.dec = how many of each you own), and save where yours stand in a world:
  //   worlds/{wid}/decor/{uid} = {in: [[item, x, y]...], out: [...]}   (in = inside your cabin, out = round it in the town). Only this server writes it.
  decorBuy: (uid, d) => tx(uid, w => { const it = C.decor.find(x => x.id === d.id); if (!it || it.quest) bad('No such thing.'); /* a quest thing (the Keystone Plaque) is never for sale */ spend(w, it.price); w.dec = w.dec || {}; w.dec[it.id] = (w.dec[it.id] || 0) + 1; return {}; }),
  async decorSave(uid, d) {
    const wid = String(d.wid || ''); if (!/^[-\w]+$/.test(wid) || !(await db.ref('worlds/' + wid + '/members/' + uid).get()).exists()) bad('You are not in that world.');
    const own = (await db.ref('wallet/' + uid + '/dec').get()).val() || {}, ph = (await db.ref('wallet/' + uid + '/ph').get()).val() || {}, used = {};
    const clean = (list, x0, x1, y0, y1) => (Array.isArray(list) ? list : []).slice(0, 80).map(p => {
      const k = String(p[0]), x = Math.round(+p[1]), y = Math.round(+p[2]); const pic = /^#(\w+):([-\w]+):([swt])[fgcp][123]$/.exec(k);   /* a photo of yours (functions/photo.js) */
      if (!(C.decor.some(q => q.id === k) || /^@\w+:[-\w]+$/.test(k) || (pic && pic[1] === uid && ph[pic[2]] === pic[3])) || !(x >= x0 && x <= x1 && y >= y0 && y <= y1)) bad('Bad spot.');
      if (!pic) used[k] = (used[k] || 0) + 1; const r = (p[3] | 0) & 3; return r ? [k, x, y, r] : [k, x, y]; });   // r = which way it faces: 0 south, 1 east, 2 north, 3 west
    const inn = clean(d.in, 0, 200, 10, 215), out = clean(d.out, -200, 3000, -200, 3000);
    for (const k of Object.keys(used)) if (used[k] > (own[k] || 0)) bad('You do not own that many.');
    await db.ref('worlds/' + wid + '/decor/' + uid).set({ in: inn, out }); return {};
  },
  // THE PROP MAKER (phase 5): you draw a prop (a PNG up to 48 x 48, see-through where you did not draw), it costs 7,500 coins,
  // and it becomes a decoration only you own: props/{uid}/{id} = {png, wall, sh (shadow), at}; wallet.dec['@uid:id'] = 1.
  // THE MAKER (24 Nov, his ask): unlocked once for 7,500 coins (makerUnlock, functions/market.js); after that every drawing is free.
  // A PROP is up to 48 x 48 and becomes a decoration you own (wallet.dec). A COSMETIC is drawn on the mannequin: front, side and back
  // side by side, each 32 x 40 (a 96 x 40 strip), worn over any outfit; slot 'head' sits on the top of the head, 'body' on the feet.
  async propMake(uid, d) {
    const png = String(d.png || ''), m = /^data:image\/png;base64,([A-Za-z0-9+/=]+)$/.exec(png); if (!m || png.length > 60000) bad('That drawing is too big.');
    const b = Buffer.from(m[1], 'base64'); if (b.length < 33 || b.readUInt32BE(0) !== 0x89504e47 || b.toString('ascii', 12, 16) !== 'IHDR') bad('That is not a picture.');
    const w = b.readUInt32BE(16), h = b.readUInt32BE(20), cos = !!d.cos;
    if (cos ? !(w === 96 && h === 40) : !(w >= 1 && h >= 1 && w <= PROP_MAX && h <= PROP_MAX)) bad(cos ? 'Bad cosmetic.' : '48 by 48 at most.');
    const id = db.ref('props/' + uid).push().key, key = '@' + uid + ':' + id;
    await tx(uid, w0 => { if (!w0.maker) bad('Unlock the maker first.'); w0.made = (w0.made | 0) + 1; if (w0.made > 200) bad('You have made 200 things already.');
      if (cos) { w0.cos = w0.cos || {}; w0.cos[key] = 1; } else { w0.dec = w0.dec || {}; w0.dec[key] = 1; } return {}; });
    await db.ref('props/' + uid + '/' + id).set(cos ? { png, w, h, cos: true, slot: d.slot === 'head' ? 'head' : 'body', name: String(d.name || '').slice(0, 16), at: Date.now() } : { png, w, h, wall: !!d.wall, sh: d.sh !== false, name: String(d.name || '').slice(0, 16), at: Date.now() });
    return { id: key };
  },
  // ONE DEVICE PER ACCOUNT (21 Nov, his call): device/{uid} = {id, name, at}, written only here. The first phone to play gets the
  // account; any other phone is refused by `act` below until it moves the account over (devMove), which shuts the old one out.
  devMove: async (uid, d) => { await db.ref('device/' + uid).set({ id: d._dev, name: d._devName, at: Date.now() }); return {}; },
  devOff: async (uid, d) => { await db.ref('device/' + uid).remove(); return {}; },   // only the assigned phone gets this far
  // the lab's test buttons: his account only
  lab: (uid, d) => { if (!ADMINS.has(uid)) bad('Not allowed.'); return tx(uid, w => {
    if (d.what === 'coins') w.c += 500;
    else if (d.what === 'unlock') { for (const id of ALL_IDS) if (!SECRET.has(id)) w.own[id] = 1; }   // not the Secret things: the hunt is the only way to those, even here
    else if (d.what === 'lock') { w.own = {}; for (const id of C.start) w.own[id] = 1; }
    else if (d.what === 'bait') w.kit.bait = 99;
    return {}; }); },
};

// the market + the maker unlock (24 Nov): functions/market.js
Object.assign(OPS, require('./market')({ db, tx, spend, bad, C, dayKey, gameF }));   // (11 Dec) + the NPC keepers (npcBuy) and the old stalls' refund (mkSweep)
// (2 Jan 2027) the race track is gone: the coins for the car parts come back, once: functions/race.js. What lies about in the Glowwood: functions/wood.js
Object.assign(OPS, require('./race.js')({ tx }), require('./wood.js')({ tx, bad, dayKey }));
// the mine + the Blacksmith (24 Nov): levels, pickaxes, crystals, smelting: functions/mine.js
Object.assign(OPS, require('./mine.js')({ tx, spend, bad, dayKey, flag }));
Object.assign(OPS, require('./arms.js')({ tx, spend, bad }));   // THE ARMORY (31 Dec 2026): swords, bows, armour, what is in the hand: functions/arms.js
Object.assign(OPS, require('./wild.js')({ tx, dayKey }));   // CREATURE PARTS (31 Dec 2026): wkill, what a creature leaves behind: functions/wild.js
Object.assign(OPS, require('./mystic.js')({ tx, spend, bad, dayKey }));   // ORIEL THE LIGHTKEEPER (2 Jan 2027): selling creature parts, brews, charms, requests, the story: functions/mystic.js
// the Glimmerkin (25 Nov): the secret hunt's steps, in order: functions/quest.js
Object.assign(OPS, require('./quest.js')({ tx, bad }));
Object.assign(OPS, require('./sea.js')({ tx, bad }));   // THE SEA (1 Dec 2026): islands found, their buried chests (functions/sea.js)
Object.assign(OPS, require('./pirate.js')({ tx, bad, flag }));   // THE PIRATE QUEST (1 Dec 2026, batch 2): Blight, his ship, Amethyst Cay (functions/pirate.js)
Object.assign(OPS, require('./naval.js')({ tx, bad, spend, flag, dayKey }));   // NAVAL (1 Dec 2026, batch 3): Blight's ship refitted, iron plates, the hunters (functions/naval.js)
Object.assign(OPS, require('./kraken.js')({ tx, bad, spend, flag }));   // THE KRAKEN + PETE (2 Dec 2026, batch 4): functions/kraken.js
Object.assign(OPS, require('./smug.js')({ tx, bad, spend, flag }));   // SMUGGLER'S COVE (2 Dec 2026, batch 5): functions/smug.js
Object.assign(OPS, require('./deep.js')({ tx, bad, flag }));   // BRINEKIN DEEP (2 Dec 2026, batch 5): the lantern (functions/deep.js)
Object.assign(OPS, require('./reef.js')({ tx, bad, flag }));   // WRECK REEF + the ghost crew (2 Dec 2026, batch 5): functions/reef.js
Object.assign(OPS, require('./fog.js')({ tx, bad, flag }));   // CROSSING THE FOG + THE KRAKEN REMATCH (2 Dec 2026, batch 6): functions/fog.js
Object.assign(OPS, require('./rot.js')({ tx, bad }));   // ROT ISLAND (2 Dec 2026, batch 6): rotArrive (functions/rot.js)
Object.assign(OPS, require('./blight.js')({ tx, bad, flag }));   // THE BLIGHT BOSS (2 Dec 2026, batch 6): functions/blight.js
Object.assign(OPS, require('./shipw.js')({ tx, bad }));   // THE BLACK TIDE (batch 6): swPick (functions/shipw.js)
Object.assign(OPS, require('./pqrewards.js').ops({ tx, bad }));   // THE QUEST REWARDS (batch 6): pqLoot safety net (functions/pqrewards.js)
Object.assign(OPS, require('./haunt.js')({ db, tx, bad, flag }));
Object.assign(OPS, require('./yn.js')({ tx, bad, flag, dayKey }));   // THE "YOU'RE NEXT" QUEST (10 Dec 2026): ynPick, ynStart, ynWin (functions/yn.js)
// (the line above it:) HAUNT, the Ghost Pirate's power (3 Dec 2026): hauntGo, hauntEnd (functions/haunt.js)
// the world leaderboard (27 Nov): coins earned this month, time played, the monthly prize: functions/board.js
const BOARD = require('./board.js')({ db, bad, tx, C });
Object.assign(OPS, BOARD.ops);
require('./badges.js')({ db, OPS });   // QUEST BADGES (4 Dec 2026): lb/{uid}/bg from the wallet, after qking / blWin / pqLoot + op badges (functions/badges.js)
// the 7-day streak (it replaces the flat `daily` above) and the daily tasks (28 Nov): functions/keep.js
KEEP = require('./keep.js')({ tx, bad, C, dayKey, db });
Object.assign(OPS, KEEP.ops);
global.M2_EGG = KEEP.eggRoll;   // the mine and the lake roll for a pet egg with it
// materials for world projects (28 Nov, batch 3): the axe and chopping wood: functions/build.js (stone comes from functions/mine.js mbreak)
Object.assign(OPS, require('./build.js')({ tx, bad, spend, db }).ops);
Object.assign(OPS, require('./park.js')({ tx, bad, spend, db }));   // PARKVILLE (24 Dec 2026): pkIn, pkLot, pkRoom, pkBuy, pkSave: land, rooms and things with real coins, and the house itself (functions/park.js)
Object.assign(OPS, require('./photo.js')({ tx, bad, db }));   // PHOTOS ON THE WALL (1 Jan 2027): photoAdd, photoDel, photoSee, photoBig: functions/photo.js
Object.assign(OPS, INV.ops({ tx, bad, spend }));   // THE BACKPACK (4 Dec 2026): invUp, more slots (functions/inv.js)

exports.act = onCall({ region: 'asia-southeast1', maxInstances: 10 }, async req => {
  const uid = req.auth && req.auth.uid; if (!uid) throw new HttpsError('unauthenticated', 'Sign in first.');
  const d = req.data || {}, f = OPS[d.op]; if (!f) throw new HttpsError('invalid-argument', 'Unknown action.');
  // which phone is asking: the account answers to one phone at a time
  d._dev = /^[A-Za-z0-9_-]{8,40}$/.test(String(d.dev || '')) ? String(d.dev) : ''; d._devName = String(d.devName || 'A device').replace(/[^A-Za-z0-9_ .()-]/g, '').slice(0, 40) || 'A device';
  const dref = db.ref('device/' + uid), cur = (await dref.get()).val();
  if (d.op === 'devMove') { if (!d._dev) throw new HttpsError('failed-precondition', 'Update the game first.'); }
  else if (cur && cur.id) { if (cur.id !== d._dev) throw new HttpsError('failed-precondition', 'This account is on another device.'); }
  else if (d._dev) { const r = await dref.transaction(c => c && c.id && c.id !== d._dev ? undefined : (c && c.id ? c : { id: d._dev, name: d._devName, at: Date.now() })); if (!r.committed) throw new HttpsError('failed-precondition', 'This account is on another device.'); }
  else if (DEV_REQUIRED) throw new HttpsError('failed-precondition', 'Update the game first.');
  if (d.op !== 'init') { const has = (await db.ref('wallet/' + uid + '/ts').get()).exists(); if (!has) await OPS.init(uid, {}); }
  d._google = !!(req.auth.token && req.auth.token.firebase && req.auth.token.firebase.sign_in_provider === 'google.com');
  d._skew = d.cp ? await skewOf(uid, d.cp) : 0;
  const r = await ALS.run({ op: d.op, d, uid }, () => f(uid, d)) || {};
  return r;
});
// BUYING COINS (27 Nov 2026): functions/coins.js. Its own two functions, so `act` never needs the Stripe secrets:
//   buy = the phone asks for a Stripe Checkout page for a pack; stripeHook = Stripe tells us it was paid (the coins are added there).
const { onRequest } = require('firebase-functions/v2/https');
const { defineSecret } = require('firebase-functions/params');
const STRIPE_SK = defineSecret('STRIPE_SK'), STRIPE_WH = defineSecret('STRIPE_WH');
const COINS = require('./coins.js')({ db, bad, tx, SK: () => STRIPE_SK.value() });
exports.buy = onCall({ region: 'asia-southeast1', maxInstances: 5, secrets: [STRIPE_SK] }, async req => {
  const uid = req.auth && req.auth.uid; if (!uid) throw new HttpsError('unauthenticated', 'Sign in first.');
  const d = req.data || {}; d._google = !!(req.auth.token && req.auth.token.firebase && req.auth.token.firebase.sign_in_provider === 'google.com');
  return COINS.ops.coinBuy(uid, d);
});
exports.stripeHook = onRequest({ region: 'asia-southeast1', maxInstances: 5, secrets: [STRIPE_WH] }, (req, res) => COINS.hook(req, res, () => STRIPE_WH.value()));
exports.ping = onCall({ region: 'asia-southeast1' }, req => ({ ok: true, uid: req.auth ? req.auth.uid : null, t: Date.now() }));

},
'./inv.js': function (module, exports, require, global, Buffer, self) {
// THE BACKPACK (4 Dec 2026, his plan: the Collection becomes the INVENTORY). What you gather takes room in SLOTS. Crystals and coins are currencies:
// they never take a slot (nor do crystal shards, bait, the egg, logs still lying on the ground, quest things).
//   wallet.kit.iu  how many slot upgrades you have bought (0..5). Slots = START + STEP * iu: 16, 24, 32, 40, 48, 56 (his calls: 3k, 8k, 15k, 30k, 50k coins).
//   A slot holds ONE kind: up to STACK[kind] of a material (gold chunks 500, stone, wood, iron plates 32), or up to FISH fish of one kind (each fish in it keeps
//   its own [kind, cm, worth] in kit.bag, so Joe still pays each one's worth).
//   Nothing says which slot holds what: the slots are WORKED OUT from the wallet each time (used), so they can never drift from what you really have.
// THE RULE (his call: "when full you CAN'T pick things up"): a change may not make the backpack need more slots than it has, unless it needed that many
//   already. So an old wallet that holds more than 16 slots' worth loses nothing: it may fill up the stacks it has, never start a new one, until it is
//   back under. Spending is never stopped, and neither is anything coming BACK (a market stall closed, a project cancelled: functions/market.js give,
//   functions/build.js projCancel).
// Each gather, when it does not fit (the phone then says "Backpack full"):
//   fcast / fland (index.js)  no cast while no fish at all could fit (no bait spent); a fish that does not fit gets away ({full: 1})
//   mbreak (mine.js)          a rock stays when nothing it gives fits; gold past the room left is lost in the dust; a plain wall always breaks (it may be in your way)
//   logTake (build.js)        takes as many logs as fit; the rest stay on the ground
//   navSink (naval.js)        the hunter's crate floats away ({crate: {..., full: 1}}): the coins are still paid
//   mkBuy (market.js)         refused before you pay
//   NEED below (navLoot, smBuy's chest, navIron): refused whole, before the op runs, when the MOST it could give does not fit. Asked before
//                             the roll, so a refused barrel or chest can never be re-rolled into a better prize.
//   mcry (mine.js)            (7 Dec 2026, his call: "lets make diamonds a currency and not an inventory slot") crystals for gold is NEVER stopped:
//                             the gold may go over the slots, like an old wallet (it then fills its stacks but starts no new one until it is back under).
// DROP AND DESTROY (7 Dec 2026, his ask: "add a drop and a Destroy feature to free up inventory space"). Only what takes a slot: a material or fish.
//   Coins and crystals are money: never dropped or destroyed.
//   invDrop     takes some of one kind out of the backpack and lays it on the ground where you stand: wallet.drop[id] = {k, n, f, wd, loc, x, y, t}
//               (k = gold | stone | wood | iron | fish; n = how many; f = the fish themselves [[kind, cm, worth], ...]; wd = the world, loc + x, y = where).
//               Only you see it, only you can pick it up. At most DROP_MAX lie at once.
//   invPick     walking over it puts it back: as much as fits (a material: as many as fit; fish: one at a time while they fit). None fit: "Backpack full".
//   invDestroy  gone for good.
//   Which: d.k + d.n (a material: n of it; fish: d.f = the kind, n of them, the least worth first) or, for one fish, d.i = its place in kit.bag (+ d.f to be sure).
//   A drop lies for DROP_MS (10 minutes): prune() clears older ones, called by tx() (index.js) on every write, so it is gone the next time the wallet changes.
// Hooked into index.js: global.M2_INV = this module (the other files ask it), its ops, and tx() asks NEED for the op that is running.
// THE SAME NUMBERS LIVE IN inv.js (the phone's INV_RULES): change both.
const START = 16, STEP = 8, UPG = [3000, 8000, 15000, 30000, 50000], MAX = START + STEP * UPG.length;
const STACK = { gold: 500, stone: 32, wood: 32, iron: 32 }, FISH = 16;   // (4 Dec, his call) gold chunks 500 a slot
for (const id of Object.keys(require('./wild.js').PARTS)) STACK['pt_' + id] = 32;   // (31 Dec 2026) creature parts, kept in kit.pt = { id: n }: 'pt_' + id is their name here
const kv = (K, k) => (k.startsWith('pt_') ? (K.pt || {})[k.slice(3)] : K[k]) | 0, kput = (K, k, n) => { if (k.startsWith('pt_')) (K.pt = K.pt && typeof K.pt === 'object' ? K.pt : {})[k.slice(3)] = n; else K[k] = n; };
const MATS = Object.keys(STACK);
const lvl = w => Math.max(0, Math.min(UPG.length, ((w && w.kit && w.kit.iu) | 0)));
const slots = w => START + STEP * lvl(w);
// what the kit holds, with `add` put in: add = { gold: n, stone, wood, iron (negative = taken out), fish: [kind, ...] }
function count(K, add) {
  K = K || {}; add = add || {}; const m = {}, f = {};
  for (const k of MATS) m[k] = Math.max(0, kv(K, k) + (add[k] | 0));
  for (const b of Array.isArray(K.bag) ? K.bag : []) if (b) { const k = b[0] | 0; f[k] = (f[k] | 0) + 1; }
  for (const k of Array.isArray(add.fish) ? add.fish : []) f[k | 0] = (f[k | 0] | 0) + 1;
  return { m, f };
}
function usedOf(c) { let n = 0; for (const k of MATS) n += Math.ceil(c.m[k] / STACK[k]); for (const k of Object.keys(c.f)) n += Math.ceil(c.f[k] / FISH); return n; }
const used = (w, add) => usedOf(count(w && w.kit, add));
const limit = w => Math.max(slots(w), used(w));   // over the limit already (an old wallet): what it needs now is its limit until it is back under
const fits = (w, add) => used(w, add) <= limit(w);
const over = (w, u0) => used(w) > Math.max(slots(w), u0);   // after a change: does it need more slots than it has, and more than it needed before (u0)?
// how many more of one material fit (with `extra` already put in)
function room(w, kind, extra) {
  const c = count(w && w.kit, extra), n0 = c.m[kind], others = usedOf(c) - Math.ceil(n0 / STACK[kind]);
  return Math.max(0, (limit(w) - others) * STACK[kind] - n0);
}
// could ANY fish fit? (a free slot, or a fish stack that is not full)
function anyFish(w) { const c = count(w && w.kit); if (usedOf(c) < limit(w)) return true; return Object.keys(c.f).some(k => c.f[k] % FISH !== 0); }
// the slots themselves, in order (gold, stone, wood, iron, then each kind of fish by its number): [{k: 'wood', n: 32} | {k: 'fish', f: kind, n}]. The phone lays them out the same way.
function layout(K) {
  const c = count(K), out = [];
  for (const k of MATS) for (let n = c.m[k]; n > 0; n -= STACK[k]) out.push({ k, n: Math.min(n, STACK[k]) });
  for (const f of Object.keys(c.f).map(Number).sort((a, b) => a - b)) for (let n = c.f[f]; n > 0; n -= FISH) out.push({ k: 'fish', f, n: Math.min(n, FISH) });
  return out;
}
// THE MOST some ops can give (asked by tx() in index.js before the op runs). A list = every one of them must fit.
let NAVM = null, SMUG = null, MINE = null;
const mod = (k, f) => { try { return require(f); } catch (e) { return null; } };
const NEED = {
  navLoot: w => { NAVM = NAVM || mod('n', './naval.js'); const L = NAVM && NAVM.LOOT; return L ? [{ wood: L.wood[1], iron: (w.pq | 0) >= 7 ? 1 : 0 }] : []; },
  smBuy: (w, d) => { if (!d || d.id !== 'chest') return []; SMUG = SMUG || mod('s', './smug.js'); return ((SMUG && SMUG.LOOT) || []).map(([, L]) => ({ wood: L.wood ? L.wood[1] : 0, iron: L.iron ? L.iron[1] : 0 })); },
  navIron: (w, d) => { NAVM = NAVM || mod('n', './naval.js'); const n = d && d.n != null ? d.n | 0 : 1, N = NAVM && NAVM.NAV; return n > 0 && N ? [{ iron: n, gold: -n * N.ironGold }] : []; },
};
const FULL = 'Backpack full.';
// tx() calls this inside the op's own transaction, before the op changes anything
function need(w, op, d, bad) { const f = NEED[op]; if (!f) return; for (const a of f(w, d || {})) if (!fits(w, a)) bad(FULL); }

/* ---------- DROP AND DESTROY (7 Dec 2026) ---------- */
const DROP_MS = 10 * 60000, DROP_MAX = 24;
function prune(w, now) { const D = w && w.drop; if (!D || typeof D !== 'object') { if (w && 'drop' in w) delete w.drop; return; } now = now || Date.now();
  for (const id of Object.keys(D)) { const q = D[id]; if (!q || !(+q.t > now - DROP_MS)) delete D[id]; }
  if (!Object.keys(D).length) delete w.drop; }
// takes what d names out of the kit and says what it was: {k, n} or {k: 'fish', n, f: [[kind, cm, worth], ...]}
function take(w, d, bad) {
  const K = w.kit = w.kit || {}, k = String((d && d.k) || '');
  if (MATS.includes(k)) { const n = Math.floor(+d.n), have = Math.max(0, kv(K, k)); if (!(n >= 1) || !Number.isFinite(n)) bad('Bad amount.'); if (n > have) bad('You do not have that many.'); kput(K, k, have - n); return { k, n }; }
  if (k !== 'fish') bad('That cannot be dropped.');
  const bag = Array.isArray(K.bag) ? K.bag : (K.bag = []);
  if (d.i != null) { const i = Math.floor(+d.i); if (!(i >= 0) || !Number.isFinite(i) || i >= bag.length || !bag[i]) bad('That fish is gone.');
    if (d.f != null && (bag[i][0] | 0) !== (d.f | 0)) bad('That fish is gone.'); const f = bag.splice(i, 1); return { k, n: 1, f }; }
  const kind = d.f | 0, n = Math.floor(+d.n), mine = bag.map((b, i) => [b, i]).filter(([b]) => b && (b[0] | 0) === kind);
  if (!(n >= 1) || !Number.isFinite(n)) bad('Bad amount.'); if (n > mine.length) bad('You do not have that many.');
  const go = mine.sort((a, b) => ((a[0][2] | 0) - (b[0][2] | 0)) || (b[1] - a[1])).slice(0, n), idx = new Set(go.map(q => q[1]));   // the least worth first
  K.bag = bag.filter((b, i) => !idx.has(i)); return { k, n, f: go.map(q => q[0]) }; }
const num = (v, lo, hi) => { const n = Math.round(+v); return Number.isFinite(n) ? Math.max(lo, Math.min(hi, n)) : null; };

const QI = ['creepnote', 'yndiary', 'ynribbon', 'ynring', 'ynlamp'];   // the world pick-ups the Quest items tab keeps (inv.js on the phone: questItemGive)
module.exports = {
  START, STEP, UPG, MAX, STACK, FISH, FULL, DROP_MS, DROP_MAX, lvl, slots, count, used, limit, fits, over, room, anyFish, layout, NEED, need, prune, take,
  ops: ({ tx, bad, spend }) => ({
    // QUEST ITEMS (9 Dec 2026, his call: "save the quest items on the server"): a world thing you picked up that no quest's own step already records
    // (the creepy man's note). Kept on the wallet (kit.qi, a list of ids), so it follows the account. Only ids on QI are taken. A quest's own things
    // (the riddle, the Seeing Stone, the Keystones ...) are NOT here: the phone works those out from the quest's step, which the server already keeps.
    qiGive: (uid, d) => tx(uid, w => { const id = String((d && d.id) || ''); if (!QI.includes(id)) bad('Unknown item.');
      const a = Array.isArray(w.kit.qi) ? w.kit.qi : (w.kit.qi = []); if (!a.includes(id)) a.push(id); return { qi: a }; }),
    // one more row of slots (+STEP), for coins (his prices). The most there is: MAX.
    invUp: (uid) => tx(uid, w => { const i = lvl(w); if (i >= UPG.length) bad('Your backpack is as big as it gets.'); spend(w, UPG[i]); w.kit.iu = i + 1;
      return { iu: i + 1, slots: slots(w), c: w.c }; }),
    // DROP: out of the backpack, onto the ground where you stand (d.wd, d.loc, d.x, d.y say where; only you ever see it)
    invDrop: (uid, d) => tx(uid, w => { d = d || {}; prune(w); w.drop = w.drop && typeof w.drop === 'object' ? w.drop : {};
      if (Object.keys(w.drop).length >= DROP_MAX) bad('Too much on the ground already. Pick some up first.');
      const x = num(d.x, -20000, 20000), y = num(d.y, -20000, 20000), loc = num(d.loc, -1000, 100000); if (x == null || y == null || loc == null) bad('Bad spot.');
      const it = take(w, d, bad); let id; do id = 'd' + Date.now().toString(36) + Math.floor(Math.random() * 2176782336).toString(36).padStart(6, '0'); while (w.drop[id]);
      const q = { k: it.k, n: it.n, wd: String(d.wd || '').replace(/[^-\w]/g, '').slice(0, 40), loc, x, y, t: Date.now() }; if (it.f) q.f = it.f;
      w.drop[id] = q; return { id, drop: q }; }),
    // PICK UP: walked over one of your drops. As much as fits goes back in; the rest stays on the ground
    invPick: (uid, d) => tx(uid, w => { prune(w); const id = String((d && d.id) || ''), q = w.drop && w.drop[id]; if (!q) bad('It is gone.');
      const K = w.kit; let got = 0, first = 0;
      if (MATS.includes(q.k)) { got = Math.min(q.n | 0, room(w, q.k)); if (got < 1) bad(FULL); if (q.k.startsWith('pt_') && !(q.k.slice(3) in (K.pt || {}))) first = 1;   /* the first of its kind ever: the phone shows it */ kput(K, q.k, kv(K, q.k) + got); q.n = (q.n | 0) - got; }
      else { const f = Array.isArray(q.f) ? q.f : []; K.bag = Array.isArray(K.bag) ? K.bag : [];
        while (got < f.length && fits(w, { fish: [f[got][0] | 0] })) { K.bag.push(f[got]); got++; }
        if (got < 1) bad(FULL); q.f = f.slice(got); q.n = q.f.length; }
      if (!(q.n > 0)) delete w.drop[id]; if (w.drop && !Object.keys(w.drop).length) delete w.drop;
      const r = { id, k: q.k, got, left: Math.max(0, q.n | 0) }; if (first) r.first = 1; return r; }),
    // DESTROY: gone for good (the phone asks "This can't be undone." first)
    invDestroy: (uid, d) => tx(uid, w => { const it = take(w, d || {}, bad); return { k: it.k, n: it.n }; }),
  }),
};

},
'./keep.js': function (module, exports, require, global, Buffer, self) {
// REASONS TO COME BACK (28 Nov 2026, his ask; batch 1 of the plan): the 7-DAY STREAK, the DAILY TASKS, CRYSTAL SHARDS and SETS.
//
// THE STREAK takes the place of the flat daily coins. wallet.day.c = the day you last collected (as before), wallet.day.n = which day of the streak that was
//   (1..7). Collect on the day after and it is the next day; miss a day and it is day 1 again (his pick; nothing ever buys a missed day back). After
//   day 7 it starts over. Day 7 also gives one free case (wallet.fc, the same free cases the leaderboard gives).
//
// THE TASKS: three a day, one easy, one middling, one hard, for coins. Which three is fixed by the day and the player, so it cannot be re-rolled.
//   wallet.tk = { k: day, ids: [3 task ids, then the challenge's id], p: {id: how far}, d: {id: 1 = paid}, b: 1 = the bonus is paid }.
//   A task counts what you really do on the server (a fish landed, a rock broken, coins won at the casino...): bump() is called by tx() in index.js
//   inside the same wallet write as the op itself, so it costs nothing extra and cannot be faked from the phone.
//
// THE CRYSTAL CHALLENGE (28 Nov, his rule: "you only get crystals if the daily mission is genuinely hard... crystals should be really high value"):
//   a FOURTH task each day, level 3, and the only thing here that pays a whole crystal. It is meant to take most of a day's play.
//   ("10 laps" at the race track was one of them: the track is gone since 2 Jan 2027, "5 creature parts" has its place.)
//
// CRYSTAL SHARDS (his idea): kit.sh, a piece of a crystal. The hard task gives 1 and finishing all three ordinary tasks gives 1 more: two a day at the
//   very most. The Blacksmith puts SHARDS_PER of them together into one whole crystal (op forge).
//
// SETS (his pick: "a title and an item"): finish a set and you may collect its TITLE (wallet.ti = {set: 1}); wallet.title = the one you wear. The server
//   counts each set itself from what the wallet really holds. The title you wear is also written on your leaderboard card (lb/{uid}/ti) for the others to
//   see. The ITEM each set gives is not here yet: it needs new art, which he approves first.
// The phone carries the same lists for the words (keep.js: KEEP_TASKS, KEEP_SETS). Change one, change the other.
module.exports = ({ tx, bad, C, dayKey, db }) => {
  const SHARDS_PER = 5, HARD_SHARDS = 1, ALL_SHARDS = 1;   // shards in a crystal; what the hard task gives; what finishing all three gives
  const STREAK = [100, 150, 200, 250, 300, 400, 500];   // coins for day 1..7 (1,900 a week; the flat 250 a day was 1,750). Day 7 adds a free case.
  const prevKey = k => new Date(Date.UTC(+k.slice(0, 4), +k.slice(5, 7) - 1, +k.slice(8, 10)) - 864e5).toISOString().slice(0, 10);
  const CASINO = ['flip', 'slot', 'bj', 'bjt'], rare = new Set(['rare', 'epic', 'legendary', 'secret']);
  const one = () => 1;
  // id: [ops that count, how much, level 0 easy / 1 middling / 2 hard / 3 THE CRYSTAL CHALLENGE, coins, (d, out, coins gained) => how much this op adds]
  const TASKS = {
    fish3: [['fland'], 3, 0, 40, one], flip2: [['flip'], 2, 0, 40, one], slot5: [['slot'], 5, 0, 40, one], wheel1: [['wheel'], 1, 0, 40, one], beer1: [['beer'], 1, 0, 40, one], rock15: [['mbreak'], 15, 0, 40, one],
    fish8: [['fland'], 8, 1, 90, one], rock40: [['mbreak'], 40, 1, 90, one], slot15: [['slot'], 15, 1, 90, one], click2: [['ckend'], 2, 1, 90, one], flip5: [['flip'], 5, 1, 90, one],
    fish20: [['fland'], 20, 2, 160, one], rock120: [['mbreak'], 120, 2, 160, one], slot40: [['slot'], 40, 2, 160, one], click5: [['ckend'], 5, 2, 160, one], case1: [['case'], 1, 2, 160, one],
    // the crystal challenges
    casino5k: [CASINO, 5000, 3, 0, (d, o, dc) => Math.max(0, dc)],                                   // win 5,000 coins at the casino (every winning hand, flip or spin adds what it won)
    flipwin6: [['flip'], 6, 3, 0, (d, o) => o && o.won ? 1 : 0],                                      // win 6 coin flips (5 flips every 20 minutes: at least two rounds, and luck)
    slotwin20: [['slot'], 20, 3, 0, (d, o) => o && o.win > 0 ? 1 : 0],                                // 20 winning spins
    fish40: [['fland'], 40, 3, 0, one],
    fishrare10: [['fland'], 10, 3, 0, (d, o) => o && C.fishes[o.k] && rare.has(C.fishes[o.k].rar) ? 1 : 0],
    rock300: [['mbreak'], 300, 3, 0, one],
    gold400: [['mbreak'], 400, 3, 0, (d, o) => Math.max(0, (o && o.got) | 0)],                        // gold chunks dug out
    smelt600: [['smeltGet'], 600, 3, 0, (d, o) => Math.max(0, (o && o.coins) | 0)],                   // coins collected from the Blacksmith
    click3: [['ckend'], 3, 3, 0, (d, o) => o && o.pay >= 500 ? 1 : 0],                                // the clicker's big run (50 points, 40 s) three times
    parts5: [['wkill', 'wood'], 5, 3, 0, (d, o) => o && o.drop && /^pt_/.test(o.drop.k) ? 1 : 0],     // (2 Jan 2027) creature parts left by what you beat or found in the Glowwood. In the place of 'laps10': the race track is gone
    case3: [['case'], 3, 3, 0, one],
  };
  const BY_LV = [0, 1, 2, 3].map(l => Object.keys(TASKS).filter(k => TASKS[k][2] === l));
  const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } h ^= h >>> 15; h = Math.imul(h, 2246822519); h ^= h >>> 13; h = Math.imul(h, 3266489917); h ^= h >>> 16; return h >>> 0; };   // mixed well, so the picks do not move together
  // today's three: one of each level, never two that count the same thing (or one afternoon's fishing would finish them all). Then the challenge.
  const pick = (day, uid) => { const out = [], used = new Set();
    for (let l = 0; l < 3; l++) { const pool = BY_LV[l].filter(k => !used.has(TASKS[k][0][0])), k = pool[hash(day + '|' + uid + '|' + l) % pool.length]; out.push(k); used.add(TASKS[k][0][0]); }
    out.push(BY_LV[3][hash(day + '|' + uid + '|c') % BY_LV[3].length]); return out; };
  const today = (w, uid) => { const k = dayKey(); if (!w.tk || w.tk.k !== k) w.tk = { k, ids: pick(k, uid), p: {}, d: {} };
    if (w.tk.ids.length < 4) w.tk.ids = [...w.tk.ids.slice(0, 3), pick(k, uid)[3]];   // a day that began before the challenge existed
    if (w.tk.ids[3] === 'laps10') w.tk.ids[3] = 'parts5';   // (2 Jan 2027) a day that began with the race track's task
    w.tk.p = w.tk.p || {}; w.tk.d = w.tk.d || {}; return w.tk; };
  // called by tx() after an op has changed the wallet: that op counts towards any of today's tasks it belongs to
  const OPSET = new Set(Object.values(TASKS).flatMap(t => t[0]));
  const bump = (w, uid, op, d, out, dc) => { if (!OPSET.has(op)) return; const T = today(w, uid);
    for (const id of T.ids) { const t = TASKS[id]; if (!t || !t[0].includes(op) || (T.p[id] | 0) >= t[1]) continue;
      let add = 0; try { add = t[4](d || {}, out, dc | 0) | 0; } catch (e) {} if (add > 0) T.p[id] = Math.min(t[1], (T.p[id] | 0) + add); } };
  // SETS: id: [the title, w => [how many you have, how many there are]]
  const rar = r => w => { const L = C.skins.filter(x => x.rar === r); return [L.filter(x => w.own[x.id]).length, L.length]; };
  const PICK_MAX = 5;   // kit.pick of the diamond pickaxe, the last in functions/mine.js picks
  const SETS = {
    rods: ['Master Angler', w => [C.rods.filter(r => (w.kit.rods || {})[r.id]).length, C.rods.length]],
    fish: ['Fish Whisperer', w => [C.fishes.filter(f => (w.kit.fc || {})[f.id]).length, C.fishes.length]],
    pick: ['Gold Digger', w => [Math.min(w.kit.pick | 0, PICK_MAX), PICK_MAX]],
    common: ['Regular', rar('common')], rare: ['Head Turner', rar('rare')], epic: ['Showstopper', rar('epic')], legendary: ['Legend', rar('legendary')],
  };
  try { Object.assign(SETS, require('./pqrewards.js').SETS); } catch (e) {}   // (2 Dec) quest titles: "Bane of Blight" (the pirate quest's reward, functions/pqrewards.js grant)
  // PETS (batch 2): bought with crystals (his rule), one follows you. The phone carries the same list (pets.js). The prices are mine.
  const PETS = { alien: 2, chicken: 3, golem: 8, dragon: 12 };
  // PET EGGS (28 Nov, his ask: "pets from eggs (can be found in the mines, fishing lake rarely, etc)"). A rock you break or a fish you land may leave an
  // EGG (kit.egg = { t: when found }): one at a time. functions/mine.js mbreak and index.js fland roll for it with eggRoll(). It hatches EGG_MS after it
  // was found (op eggHatch) into a pet you do not have yet, the rarer ones less often (EGG_ODDS); with all four already, it gives EGG_CRY crystals.
  const EGG_MS = 60 * 60000, EGG_CRY = 2, EGG_ODDS = { alien: 50, chicken: 30, golem: 15, dragon: 5 }, EGG_MINE = 1 / 700, EGG_LAKE = 1 / 300;   // (30 Nov, his ask: rarer. Was 1 in 300 rocks, 1 in 120 fish)
  const eggRoll = (w, where) => { const K = w.kit; if (K.egg || Math.random() >= (where === 'lake' ? EGG_LAKE : EGG_MINE)) return false; K.egg = { t: Date.now() }; return true; };
  // THE CRYSTAL SHOP (28 Nov): things only crystals buy, that the others see on you: trails and name colours. wallet.cx = {'t_id' | 'n_id': 1};
  // wallet.trail / wallet.nc = the one that is on. The phone carries the same list (cx.js). The prices are mine.
  // THE BIG ONES (28 Nov, his ask: "WAY more worth it... like how the Godfather has a car and the Alien can abduct people"; his picks 2, 8, 11, 14, 18, 19):
  //   p = POWERS and RIDES you own and use in the town (shrink ray, banana peel, jetpack, dragon mount): nothing to switch on here
  //   e = GRAND ENTRANCES (wallet.ent = the one that is on)     c = CABINS (wallet.cab)
  const CX = { t: { sparkle: 3, frost: 4, hearts: 4, ember: 6, rainbow: 10 }, n: { gold: 2, ice: 2, pink: 2, lime: 2, ruby: 3 },
    p: { peel: 4, shrink: 6, jet: 10, mount: 15 }, e: { bolt: 5, beam: 5, fall: 5 }, c: { crystal: 12 } };
  const CXF = { t: 'trail', n: 'nc', e: 'ent', c: 'cab' }, cxK = d => (Object.prototype.hasOwnProperty.call(CX, d.k) ? d.k : 't');
  const ops = {
    cxBuy: (uid, d) => tx(uid, w => { const k = cxK(d), id = String(d.id || ''), c = Object.prototype.hasOwnProperty.call(CX[k], id) ? CX[k][id] : 0; if (!c) bad('No such thing.'); w.cx = w.cx || {}; const key = k + '_' + id; if (w.cx[key]) bad('You already have that.');
      if ((w.kit.cry | 0) < c) bad('You need ' + c + ' crystals.'); w.kit.cry -= c; w.cx[key] = 1; if (CXF[k]) w[CXF[k]] = id; return { id, cry: w.kit.cry }; }),
    cxSet: (uid, d) => tx(uid, w => { const k = cxK(d), id = String(d.id || ''), f = CXF[k]; if (!f) bad('Nothing to switch.'); if (id && !(w.cx && w.cx[k + '_' + id])) bad('You do not have that.'); if (id) w[f] = id; else delete w[f]; return { id }; }),
    petBuy: (uid, d) => tx(uid, w => { const id = String(d.id || ''), c = PETS[id]; if (!c) bad('No such pet.'); w.pets = w.pets || {}; if (w.pets[id]) bad('You already have that pet.');
      if ((w.kit.cry | 0) < c) bad('You need ' + c + ' crystals.'); w.kit.cry -= c; w.pets[id] = 1; w.pet = id; return { pet: id, cry: w.kit.cry }; }),
    eggHatch: (uid) => tx(uid, w => { const K = w.kit, E = K.egg; if (!E) bad('You have no egg.'); if (Date.now() - (+E.t || 0) < EGG_MS) bad('It is not ready to hatch yet.');
      w.pets = w.pets || {}; const pool = Object.keys(EGG_ODDS).filter(id => !w.pets[id]); delete K.egg;
      if (!pool.length) { K.cry = (K.cry | 0) + EGG_CRY; return { cry: EGG_CRY }; }
      let r = Math.random() * pool.reduce((a, id) => a + EGG_ODDS[id], 0), pet = pool[0]; for (const id of pool) { r -= EGG_ODDS[id]; if (r < 0) { pet = id; break; } }
      w.pets[pet] = 1; w.pet = pet; return { pet }; }),
    petSet: (uid, d) => tx(uid, w => { const id = String(d.id || ''); if (id && !(w.pets && w.pets[id])) bad('You do not have that pet.'); if (id) w.pet = id; else delete w.pet; return { pet: id }; }),
    daily: (uid) => tx(uid, w => { const k = dayKey(); if (w.day.c === k) bad('Already collected today.');
      const n = w.day.c === prevKey(k) ? ((w.day.n | 0) % 7) + 1 : 1, P = w.perk || {}, got = STREAK[n - 1] + (P.bakery ? 50 : 0); w.day.c = k; w.day.n = n; w.c += got;   // +50 with a world's Bakery (functions/build.js)
      if (P.monument) w.kit.sh = (w.kit.sh | 0) + 1;   // a world's Crystal Monument: one shard a day
      let kase = null; if (n === 7) { kase = Object.keys(C.cases)[0]; w.fc = w.fc || {}; w.fc[kase] = (w.fc[kase] | 0) + 1; }
      return { got, day: n, kase }; }),
    tkSync: (uid) => tx(uid, w => { today(w, uid); return {}; }),   // makes today's tasks (the Daily screen asks when it opens)
    tkClaim: (uid, d) => tx(uid, w => { const T = today(w, uid), id = String(d.id || ''), t = TASKS[id]; if (!t || !T.ids.includes(id)) bad('Not one of today\'s tasks.');
      if ((T.p[id] | 0) < t[1]) bad('Not done yet.'); if (T.d[id]) bad('Already collected.'); T.d[id] = 1;
      if (t[2] === 3) { w.kit.cry = (w.kit.cry | 0) + 1; return { cry: 1 }; }   // the challenge: the crystal
      w.c += t[3]; const sh = t[2] === 2 ? HARD_SHARDS : 0; if (sh) w.kit.sh = (w.kit.sh | 0) + sh; return { got: t[3], sh }; }),
    tkBonus: (uid) => tx(uid, w => { const T = today(w, uid); if (T.b) bad('Already collected.'); if (!T.ids.slice(0, 3).every(id => T.d[id])) bad('Finish all three first.');
      T.b = 1; w.kit.sh = (w.kit.sh | 0) + ALL_SHARDS; return { sh: ALL_SHARDS }; }),
    // the Blacksmith puts shards together: every SHARDS_PER you carry become a crystal
    forge: (uid) => tx(uid, w => { const K = w.kit, n = Math.floor((K.sh | 0) / SHARDS_PER); if (!n) bad('You need ' + SHARDS_PER + ' shards.'); K.sh -= n * SHARDS_PER; K.cry = (K.cry | 0) + n; return { cry: n, sh: K.sh }; }),
    sets: (uid) => tx(uid, w => ({ sets: Object.keys(SETS).map(id => { const [n, of] = SETS[id][1](w); return { id, n, of, got: !!(w.ti && w.ti[id]) }; }), title: w.title || '' })),
    setClaim: (uid, d) => tx(uid, w => { const id = String(d.id || ''), S = SETS[id]; if (!S) bad('No such set.'); const [n, of] = S[1](w); if (n < of) bad('Not finished yet.');
      w.ti = w.ti || {}; if (w.ti[id]) bad('Already collected.'); w.ti[id] = 1; return { title: S[0] }; }),
    titleSet: async (uid, d) => { const id = String(d.id || ''); if (id && !SETS[id]) bad('No such title.');
      await tx(uid, w => { if (id && !(w.ti && w.ti[id])) bad('You have not earned that title.'); if (id) w.title = id; else delete w.title; return {}; });
      await db.ref('lb/' + uid + '/ti').set(id ? SETS[id][0] : null).catch(() => {}); return { title: id }; },
  };
  return { ops, bump, eggRoll };
};

},
'./kraken.js': function (module, exports, require, global, Buffer, self) {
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

},
'./market.js': function (module, exports, require, global, Buffer, self) {
// THE MARKET. First (24 Nov 2026): players opened stalls for 2,500 coins and sold their own things.
// NOW (11 Dec 2026, his ask): "Market overhaul: run by NPCs". The keepers and what they sell are in functions/npcshop.js (the phone
// runs that same file). And his rule for the old stalls: "Existing player-opened stores must be REFUNDED into the players'
// inventories. If a player has no room, they get to pick what to keep and what to drop."
//   npcBuy {plot, k, q}   buy from a keeper: today's stock and prices come from NPCSHOP.stock(dayKey), never from the phone.
//                         Each thing has a limit a day for each player (wallet day.nk = the day, day.nb = {"plot:k": bought}).
//   mkSweep {wid}         any member of a world: every player stall there is closed, once. Its keeper gets everything still on it
//                         back, plus the 2,500 they paid for the stall (my call: the stall was taken from them). Decorations and
//                         outfits go straight home. Gold and fish go into the backpack while they fit; what does not fit waits in
//                         wallet.mref (nothing is lost). Requests still waiting get their held coins back. wallet.mnote = what came back.
//   mkRefTake {i}         take a waiting thing (as much gold as fits; a fish if it fits), mkRefDrop {i} throws it away (their choice),
//   mkRefSeen             the note has been shown.
//   Old phones: mkClose, mkUnlist and mkCancel still give things back. Opening, listing and buying from a player stall are over.
//   wallet: mreq = {wid, plot, amt} (an old request's held coins), mref = [{t: 'gold', q} | {t: 'fish', f}], mnote = {c, n, w},
//           maker = 1, cos = {designId: 1} (cosmetics you own)
// Also here: THE MAKER unlock (7,500 coins once) for drawing props and wearable cosmetics.
const STALL_PRICE = 2500, PLOTS = 8, MAKER_PRICE = 7500, BAIT_MAX = 200;
const SHOP = require('./npcshop.js');

module.exports = ({ db, tx, spend, bad, C, dayKey, gameF }) => {
  const shut = () => { if (!gameF) return false; const f = gameF(); return f < 10 / 24 - .004 || f >= .8 + .004; };   // closed from dark till 10:00 on the game clock (a few seconds of grace each side)
  const W = wid => { if (!/^[-\w]+$/.test(String(wid || ''))) bad('Bad world.'); return 'worlds/' + wid; };
  const member = async (wid, uid) => { if (!(await db.ref(W(wid) + '/members/' + uid).get()).exists()) bad('You are not in that world.'); };
  const owner = async wid => (await db.ref(W(wid) + '/meta/owner').get()).val();
  const plotOf = p => { const n = p | 0; if (!(n >= 0 && n < PLOTS)) bad('Bad stall.'); return n; };
  const IV = () => global.M2_INV;   // THE BACKPACK (functions/inv.js)
  const OVER = 'The market has new keepers now.';
  // give a thing back to someone's wallet, whatever room there is (an old phone's mkClose / mkUnlist)
  const give = (w, it, q) => {
    if (it.t === 'dec') { w.dec = w.dec || {}; w.dec[it.id] = (w.dec[it.id] || 0) + q; }
    else if (it.t === 'gold') w.kit.gold = (w.kit.gold | 0) + q;
    else if (it.t === 'fish') w.kit.bag.push(it.f);
    else if (it.t === 'skin') w.own[it.id] = 1;
  };
  // THE REFUND: the same, but gold and fish only while the backpack has room; the rest waits in w.mref. -> how many things came home
  const refund = (w, items) => { const iv = IV(); let n = 0; w.mref = Array.isArray(w.mref) ? w.mref : [];
    for (const it of items) { if (!it || it.t === 'mk' || it.q === 0) continue;   // a copy of a design was never taken from them; a sold-out thing is the buyer's
      if (it.t === 'dec' || it.t === 'skin') { give(w, it, it.q); n++; }
      else if (it.t === 'gold') { const q = it.q | 0, fit = iv ? Math.min(q, iv.room(w, 'gold')) : q; if (fit > 0) w.kit.gold = (w.kit.gold | 0) + fit; if (q - fit > 0) w.mref.push({ t: 'gold', q: q - fit }); n++; }
      else if (it.t === 'fish' && Array.isArray(it.f)) { if (!iv || iv.fits(w, { fish: [it.f[0] | 0] })) w.kit.bag.push(it.f); else w.mref.push({ t: 'fish', f: it.f }); n++; } }
    if (!w.mref.length) delete w.mref; return n; };
  const stockOf = () => SHOP.stock(dayKey(), id => { const d = C.decor.find(x => x.id === id); return d && !d.quest ? d.price : 0; });

  const ops = {
    makerUnlock: (uid) => tx(uid, w => { if (w.maker) return { already: true }; spend(w, MAKER_PRICE); w.maker = 1; return {}; }),

    // ---------- the keepers ----------
    npcBuy: (uid, d) => tx(uid, w => {
      if (shut()) bad('The Market will open at 10:00 tomorrow');
      const plot = plotOf(d.plot), it = ((stockOf()[plot]) || []).find(x => x.k === String(d.k)); if (!it) bad('That is gone for today.');
      const q = Math.max(1, Math.min(d.q | 0 || 1, it.lim)), day = dayKey(), key = plot + ':' + it.k;
      if (w.day.nk !== day) { w.day.nk = day; w.day.nb = {}; } w.day.nb = w.day.nb || {};
      if ((w.day.nb[key] | 0) + q > it.lim) bad('That is all for today.');
      const n = it.n * q, iv = IV(), K = w.kit;
      if (iv && (it.t === 'gold' || it.t === 'wood' || it.t === 'stone') && !iv.fits(w, { [it.t]: n })) bad(iv.FULL);
      if (it.t === 'bait' && (K.bait | 0) + n > BAIT_MAX) bad('Your bait box is full.');
      spend(w, it.price * q);
      if (it.t === 'dec') { w.dec = w.dec || {}; w.dec[it.id] = (w.dec[it.id] || 0) + n; }
      else if (it.t === 'bait') K.bait = (K.bait | 0) + n;
      else if (it.t === 'cry') K.cry = (K.cry | 0) + n;
      else K[it.t] = (K[it.t] | 0) + n;   // gold, wood, stone
      w.day.nb[key] = (w.day.nb[key] | 0) + q;
      return { got: n, paid: it.price * q, c: w.c };
    }),

    // ---------- the old player stalls: closed and refunded ----------
    async mkSweep(uid, d) {
      const wid = d.wid; await member(wid, uid); let n = 0;
      const stalls = (await db.ref(W(wid) + '/market').get()).val() || {};
      for (const plot of Object.keys(stalls)) {
        // taken off the board first, in one step: two phones sweeping at once can never both pay it out
        let s = null; const r = await db.ref(W(wid) + '/market/' + plot).transaction(cur => { s = cur; return cur === null ? cur : null; });
        if (!r.committed || !s || !s.uid) continue;
        await tx(s.uid, w => { const got = refund(w, Object.values(s.items || {})); w.c += STALL_PRICE;
          const m = w.mnote || { c: 0, n: 0 }; w.mnote = { c: (m.c | 0) + STALL_PRICE, n: (m.n | 0) + got, w: (w.mref || []).length }; return {}; });
        n++;
      }
      const reqs = (await db.ref(W(wid) + '/mreq').get()).val() || {};
      for (const plot of Object.keys(reqs)) {
        let q = null; const r = await db.ref(W(wid) + '/mreq/' + plot).transaction(cur => { q = cur; return cur === null ? cur : null; });
        if (!r.committed || !q || !q.uid) continue;
        await tx(q.uid, w => { if (w.mreq && w.mreq.wid === wid && (w.mreq.plot | 0) === (plot | 0)) { const a = w.mreq.amt | 0; w.c += a; w.mreq = null; const m = w.mnote || { c: 0, n: 0 }; w.mnote = { c: (m.c | 0) + a, n: m.n | 0, w: (w.mref || []).length }; } return {}; });
        n++;
      }
      return { closed: n };
    },
    mkRefTake: (uid, d) => tx(uid, w => { const L = Array.isArray(w.mref) ? w.mref : [], i = d.i | 0, it = L[i], iv = IV(); if (!it) bad('That is gone.');
      if (it.t === 'gold') { const fit = iv ? Math.min(it.q | 0, iv.room(w, 'gold')) : it.q | 0; if (fit < 1) bad(iv.FULL); w.kit.gold = (w.kit.gold | 0) + fit; it.q -= fit; if (it.q < 1) L.splice(i, 1); }
      else if (it.t === 'fish') { if (iv && !iv.fits(w, { fish: [it.f[0] | 0] })) bad(iv.FULL); w.kit.bag.push(it.f); L.splice(i, 1); }
      else L.splice(i, 1);
      if (L.length) w.mref = L; else delete w.mref; return { left: L.length }; }),
    mkRefDrop: (uid, d) => tx(uid, w => { const L = Array.isArray(w.mref) ? w.mref : [], i = d.i | 0; if (!L[i]) bad('That is gone.'); L.splice(i, 1); if (L.length) w.mref = L; else delete w.mref; return { left: L.length }; }),
    mkRefSeen: (uid) => tx(uid, w => { delete w.mnote; return {}; }),

    // ---------- what is left of the old ops ----------
    mkAsk: async () => bad(OVER), mkAnswer: async () => bad(OVER), mkList: async () => bad(OVER), mkBuy: async () => bad(OVER),
    // take your own request back (coins back)
    async mkCancel(uid, d) {
      let held = null; await tx(uid, w => { held = w.mreq; return {}; }); if (!held) bad('You have no request.');
      const ref = db.ref(W(held.wid) + '/mreq/' + held.plot), req = (await ref.get()).val(); if (req && req.uid === uid) await ref.remove();
      await tx(uid, w => { if (w.mreq) { w.c += w.mreq.amt; w.mreq = null; } return {}; }); return {};
    },
    // an old phone closing a stall by hand (its keeper, or the world owner): the same refund as the sweep
    async mkClose(uid, d) {
      const wid = d.wid, plot = plotOf(d.plot), ref = db.ref(W(wid) + '/market/' + plot), s0 = (await ref.get()).val(); if (!s0) bad('That stall is empty.');
      if (s0.uid !== uid && (await owner(wid)) !== uid) bad('That is not your stall.');
      let s = null; const r = await ref.transaction(cur => { s = cur; return cur === null ? cur : null; }); if (!r.committed || !s || !s.uid) return {};
      await tx(s.uid, w => { refund(w, Object.values(s.items || {})); w.c += STALL_PRICE; return {}; });
      return {};
    },
    async mkUnlist(uid, d) {
      const wid = d.wid, plot = plotOf(d.plot), key = String(d.key || ''), ref = db.ref(W(wid) + '/market/' + plot);
      const s = (await ref.get()).val(); if (!s || s.uid !== uid) bad('That is not your stall.');
      let it = null; const r = await ref.child('items/' + key).transaction(cur => { it = cur; return null; }); if (!r.committed || !it) bad('That is gone.');
      await tx(uid, w => { refund(w, [it]); return {}; });
      return {};
    },
  };
  return ops;
};

},
'./mine.js': function (module, exports, require, global, Buffer, self) {
// THE MINE + THE BLACKSMITH (24 Nov 2026, his ask): levels, pickaxes, gold chunks, crystals. Cheat-proof like the fishing:
// the server decides what is in a level (mgo hands the phone a list of rocks and wall veins and keeps a copy), every break is
// one roll here, a rock cannot be broken twice, a break cannot come sooner than its swings take, and a day has a top.
//   wallet: kit.gold  gold chunks (the Blacksmith smelts 10 into 15 coins (25 Nov, his ask: 1.5 a chunk))
//           kit.cry   crystals (the new currency)        kit.pick  your best pickaxe, 0..9 (MR.picks, in order)
//           kit.sm    your gold at the Blacksmith's: { c: coins it makes, t: when he started, d: how long it takes (ms) }; ready d later
//           kit.smd   when his last job was DONE (start + d): a new one cannot start for 10 minutes after that (26 Nov, his ask)
//           kit.cs    crystal rocks found but not broken yet, up to 3 ("eud" letters): they wait for you from level 7 down
//           kit.gb    Glimmer Bait you carry (bought from Pip with gbuy; the lake's fishing spends it)
//           mine = { lv, t, g, v: 2, wk }  the level you are in: t = when the last break was, g = when you came in, wk = the layout's week then
//           mn = { wk, s, L }  YOUR MINE THIS WEEK (8 Dec 2026, his ask: the ladder trick re-rolled a whole level): the layout comes from a seed
//                that stays the same all week, and what you broke stays broken. Gold grows back one spot at a time; crystals keep turning up
//                at today's odds. functions/minegen.js has it all (the phone loads the same file, so both draw the same cave).
//           day.md / day.m / day.mc   this hour's key, gold chunks dug this hour, crystals dug this hour (the mine refills every hour)
// MR = the numbers. THE SAME NUMBERS LIVE IN mine.js (the phone draws the hits from them): change both.
const MR = {
  picks: [{ id: 'wood', price: 0, pow: 1 }, { id: 'stone', price: 250, pow: 2 }, { id: 'iron', price: 500, pow: 3 }, { id: 'steel', price: 1000, pow: 5 }, { id: 'gold', price: 2500, pow: 8 }, { id: 'diamond', price: 3500, cry: 5, pow: 12 },
    { id: 'obsidian', price: 6000, need: { obs: 10 }, pow: 17 }, { id: 'ember', price: 10000, need: { emb: 10 }, pow: 24 }, { id: 'moonsteel', price: 16000, need: { moss: 8, steel: 4 }, pow: 34 }, { id: 'kingstone', price: 25000, need: { king: 3 }, pow: 48 }],   // (23 Dec 2026, his ask) 20 levels: 13-20 with four new pickaxes; crystals per rock there never beat level 10's (odds x what is in them); level 12's gold doubled (7.2 -> 14.4) and up about 8% a level after it. pipLv = Pip's level (his cracked wall, his shop), it was the bottom one   // (25 Nov, his ask) the diamond pickaxe is CRAFTED: 3500 coins + 5 crystals
  levels: 20, pipLv: 12, lvmul: [1, 1.3, 1.7, 2.2, 2.8, 3.5, 4.4, 5.4, 6.6, 8, 9.6, 11.5, 16.5, 19.5, 24, 28, 35, 41, 50, 59],   // (25 Nov, his ask) 12 levels, two to a pickaxe (need)
  hp: { s: 3, g: 4, r: 6, w: 4, G: 5, R: 7, e: 30, u: 36, d: 44, o: 8, l: 7, m: 4 },
  // (24 Dec 2026, his ask: "crystals get easier to find as the levels go down ... but harder to break" and "gold chunks pay even more") cryOdds = a find under a break, now easier every level down;
  // cryTick = the old odds, still used for the ones that turn up while you wait; cryHard = how much tougher a crystal is there (5 swings on level 7, 10 to 14 with the right pickaxe from 13 down)
  cryTick: [0, 0, 0, 0, 0, 0, 1 / 400, 1 / 300, 1 / 200, 1 / 80, 1 / 100, 1 / 110, 1 / 111, 1 / 112, 1 / 114, 1 / 115, 1 / 117, 1 / 118, 1 / 120, 1 / 122],
  cryHard: [1, 1, 1, 1, 1, 1, 1, 1.1, 1.3, 1.5, 2.6, 2.9, 4.5, 4.9, 7.4, 8, 12, 13, 17, 18.5],
  // ORES in the walls: o obsidian, l a lava rock (ember ore). Moonmoss is cut in the Forgotten Forest (29 Dec 2026, his ask: quest.js fmoss). kit.or = { obs, emb, moss, steel, king }: no backpack slot, only the Blacksmith wants them (picks: need)
  ores: { o: { lv: [11, 12], n: 3, id: 'obs' }, l: { lv: [13, 14], n: 3, id: 'emb' } }, oreRegrowMs: 480000, steel: { stone: 20, price: 400 },
  golem: { lv: [17, 18], ms: 720000, odds: .25, two: .4 },   // the King's Golem: 1 Kingstone, two of them this often   // s stone, g gold rock, r rich rock, w plain wall, G gold vein, R rich vein, e emerald, u ruby, d diamond
  rocks: 16, veins: 8, rockOdds: [[70, 28, 2], [64, 32, 4], [58, 36, 6], [53, 38, 9], [48, 40, 12], [44, 41, 15], [40, 42, 18], [36, 43, 21], [32, 44, 24], [28, 45, 27], [24, 45, 31], [20, 45, 35], [18, 45, 37], [16, 45, 39], [14, 45, 41], [12, 45, 43], [11, 44, 45], [10, 43, 47], [9, 42, 49], [8, 40, 52]],
  cryFrom: 7, cryOdds: [0, 0, 0, 0, 0, 0, 1 / 300, 1 / 220, 1 / 150, 1 / 80, 1 / 70, 1 / 62, 1 / 54, 1 / 48, 1 / 42, 1 / 37, 1 / 33, 1 / 29, 1 / 25, 1 / 22]   /* (4 Dec, his intent: level 10 is THE level for finds; 11-12 rarer finds, bigger crystals via cryMix) */   /* (3 Dec, his call: 'less common in the mines' but 'slightly more common in level 10'. Level 10 is now the best level to find one; 11-12 still give the bigger ones (cryMix). Was 280, 200, 140, 96, 68, 48) */   /* (30 Nov, his ask: "slightly more common": each level about a quarter more often. Was 350, 250, 175, 120, 85, 60) */   /* (27 Nov 2026, his call) 1 in 350 rocks on level 7, easier each level down */, cryMix: [0, 0, 0, 0, 0, 0, [90, 10, 0], [80, 20, 0], [70, 25, 5], [62, 30, 8], [50, 35, 15], [40, 38, 22], [39, 38, 23], [38, 38, 24], [36, 39, 25], [35, 39, 26], [34, 39, 27], [33, 39, 28], [31, 40, 29], [30, 40, 30]], cryYield: { e: 1, u: 2, d: 4 }, cryKeep: 3,
  goldMul: [1.2, 1.5, 1.8, 2.16, 2.52, 3, 3.6, 4.2, 4.8, 5.52, 6.36, 14.4, 17, 20, 23.5, 27.5, 32, 37.5, 44, 52],   // round 3 (his note): gold rocks and veins pay this many times more per level. (8 Dec 2026, his ask "pay slightly more": all 1.2x; was 1, 1.25, 1.5, 1.8, 2.1, 2.5, 3, 3.5, 4, 4.6, 5.3, 6)
  regrowMs: 120000,   // (8 Dec 2026, his asks) a broken gold rock or vein comes back on its own: the oldest first, then one every 2 min per level (13-ish gold spots: a cleared level is full again in about half an hour)
  stoneRegrowMs: 45000, wallRegrowMs: 90000,   // (8 Dec, his "yes, regrow slowly") a broken stone rock comes back one every 45 s per level, a dug wall one every 90 s (the oldest first; walls fill a tunnel from its far end), so Break 120 / 300 rocks can always be done
  cryTickMs: 120000,  // (8 Dec) and every 2 min each level you have been to this week rolls once at its own cryOdds for a new crystal rock on an empty rock spot (as well as the roll on every break)
  resetHours: 3,   /* (11 Dec, his ask) a new layout for each player every 3 hours (his number: "let's change it to 3 hours"; I had 4); resetDays is only used if this is 0 */ resetDays: 7, resetTz: 'Australia/Sydney',   // (8 Dec) the whole layout (walls, stone, gold, where things are) is new every 7 days, Monday 00:00 Sydney; crystals still waiting carry over (kit.cs)
  bait: { n: 5, price: 150, max: 20 },   // (26 Nov) GLIMMER BAIT, sold by Pip once he is mended (gbuy): this many for this many coins, and the most you can carry
  fallLoss: .2,       // (25 Nov) passing out in the mine (mfall) costs this share of the gold chunks you carry
  dayGold: Infinity, dayCry: Infinity,   /* (26 Nov, his call) NO limit and no reset any more: was 1000 gold + 10 crystals an hour */ cryGold: 1000, smeltIn: 20, smeltOut: 25, smeltMin: 100,   /* (4 Dec, his call) the least he takes: 100 chunks (5 lots of 20) */ smeltMs: 300000, smeltPer: 36735, smeltMax: 21600000,   /* (4 Dec, his calls) pays 1.25x (was 10 -> 15 = 1.5x); 5 min for the first 20 chunks, +36.7 s per 20 more: 1000 chunks = 35 min, and it keeps growing past that (2000 ~66 min), only a 6 h safety cap. Was 5 min +1 min per 10, max 30 */ smeltCool: 600000, swing: [680, 650, 620, 590, 550, 520, 490, 460, 430, 400],   /* (31 Dec 2026, his ask: "as you upgrade your pickaxe, it also can hit faster ... the lower end a bit slower") how long one swing takes, pickaxe by pickaxe; everybody was 520 */   // smeltMs: the Blacksmith takes 5 minutes over 10 chunks, smeltPer more for every 10 after that, never over smeltMax; smeltCool: his rest after a job is done (26 Nov)
  // THE CAMP on level 15 (24 Dec 2026, his ask: "a checkpoint where they can step aside and stay safe ... buy some gear ... armour, food, potions"): kit.cg = { stew, heal, swift, luck, rope } (up to campMax each),
  // kit.arm = 0 | 1 the vest | 2 the iron armour (yours for good), kit.lk = lucky till then (a crystal twice as easy to find). Hearts and speed are the phone's own business, as hearts always were
  camp: { lv: 15, max: 5, luckMs: 300000, items: { stew: 150, heal: 400, swift: 300, luck: 600, rope: 250 }, arm: { vest: 2000, plate: 8000 } },
  // THE BOTTOM (level 20, his ask): a chest with 7500 coins, once ever for each player (kit.ch20), and THE GOLD HOARDER who climbs out of it. kit.hq = { s: 1 look for the crown, 2 all three pieces, 3 mended, 4 done; p: bits 1 worm, 2 cart, 4 guard }
  // The Blacksmith melts the pieces together with mend gold chunks. The reward: the Hoarder's Ring (kit.ring: 10% more gold from every gold rock, for good), crystals, a golden chest for a cabin
  chest: 7500, hoard: { at: { worm: [17, 1], cart: [18, 2], guard: [19, 4] }, mend: 500, cry: 10, dec: 'goldchest' },
  quick: .7          // a break may come this much sooner than its swings take (lag), no sooner
};
const MG = require('./minegen.js');
const isOre = k => k === 'o' || k === 'l' || k === 'm';
const isCry = k => k === 'e' || k === 'u' || k === 'd';
const smeltDur = lots => Math.min(MR.smeltMax, MR.smeltMs + (lots - 1) * MR.smeltPer);   // how long he takes over this many lots of 10
const need = lv => (lv - 1) >> 1;   // the pickaxe a level asks for: wood 1-2, stone 3-4, iron 5-6, steel 7-8, gold 9-10, diamond 11-12, obsidian 13-14, ember 15-16, moonsteel 17-18, kingstone 19-20
const hits = (k, lv, pick) => Math.max(1, Math.ceil(MR.hp[k] * (isCry(k) ? MR.cryHard[lv - 1] : MR.lvmul[lv - 1]) / MR.picks[pick].pow));
const roll = odds => { let r = Math.random() * 100; for (let i = 0; i < odds.length; i++) { r -= odds[i]; if (r < 0) return i; } return 0; };

module.exports = ({ tx, spend, bad, dayKey, flag }) => {
  const kit = w => { const K = w.kit; K.gold = K.gold | 0; K.cry = K.cry | 0; K.pick = Math.min(MR.picks.length - 1, Math.max(0, K.pick | 0)); K.cs = typeof K.cs === 'string' ? K.cs.replace(/[^eud]/g, '').slice(0, MR.cryKeep) : ''; return K; };
  const ores = K => { if (!K.or || typeof K.or !== 'object') K.or = {}; return K.or; };
  const at = (w, lv, ms) => { const M = w.mine; if (!M || M.v !== 2 || (M.lv | 0) !== lv) bad('You are not there.'); if (Date.now() - (M.g || 0) < (ms || 0)) bad('Too quick.'); return M; };
  const hourKey = () => 'h' + Math.floor(Date.now() / 3600000);   // the mine's limits run per clock hour (26 Nov, his call)
  const today = w => { const k = hourKey(); if (w.day.md !== k) { w.day.md = k; w.day.m = 0; w.day.mc = 0; } w.day.m = w.day.m | 0; w.day.mc = w.day.mc | 0; };
  const quick = uid => async e => { if (e && e.message === 'Too quick.') await flag(uid, 'mined too fast'); throw e; };
  return {
    // into a level (down the shaft, back up the ladder, the lift, or in from outside): what is in it. (8 Dec 2026) Nothing is rolled here any
    // more: the level is this week's layout (functions/minegen.js) with what you broke still broken, and gold and crystals that came back since.
    mgo: (uid, d) => tx(uid, w => {
      const K = kit(w), lv = d.lv | 0; if (!(lv >= 1 && lv <= MR.levels)) bad('No such level.');
      if (K.pick < need(lv)) bad('You need a better pickaxe to go deeper.');
      const now = Date.now(); if (w.mine && now - (w.mine.g || 0) < 700) bad('Slow down.');
      const mn = MG.ready(w, K, MR, now), s = MG.levelSeed(mn.s, lv), k = MG.kinds(MR, s, lv), L = MG.level(mn, lv, k.length, now, MR);
      MG.pass(MR, mn, K, lv, L, k, s, now);
      w.mine = { lv, t: now, g: now, v: 2, wk: mn.wk }; return { lv, k, s, ws: mn.s, wk: mn.wk, v: MG.view(MR, L, K, lv, mn), now };
    }),
    // one thing broken: d.i = a rock or vein in the level's list, d.c = a plain wall (its cell), d.x = a crystal rock (functions/minegen.js target).
    // Every one is checked against the layout the server makes itself: a spot already broken, a wall that is not there, a crystal that is not there: refused.
    mbreak: (uid, d) => tx(uid, w => {
      const K = kit(w), M = w.mine; if (!M || M.v !== 2) bad('You are not in the mine.');
      const lv = M.lv | 0, now = Date.now();
      if (!(lv >= 1 && lv <= MR.levels) || K.pick < need(lv)) bad('You are not in the mine.');   // a level remembered from the old 5 can never be one your pickaxe does not reach
      const mn = MG.ready(w, K, MR, now); if (mn.wk !== M.wk) bad('The mine has shifted. Go up or down a level.');   // a new week began while you were down here
      const s = MG.levelSeed(mn.s, lv), k = MG.kinds(MR, s, lv), L = MG.level(mn, lv, k.length, now, MR), G = MG.geo(MR, s, lv);
      MG.pass(MR, mn, K, lv, L, k, s, now);
      const T = MG.target(MR, G, k, L, K, lv, d || {}, bad), kk = T.k;
      if (isCry(kk) && K.pick < 4) bad('Only a gold pickaxe can break crystal.');   // gold or better
      if (now - (M.t || 0) < hits(kk, lv, K.pick) * MR.swing[K.pick] * MR.quick) bad('Too quick.'); M.t = now;
      MG.take(T, L, K, now);
      today(w); const r = Math.random(); let got = 0, gc = 0, or = null;
      if (isOre(kk)) { or = { id: MR.ores[kk].id, n: r < .3 ? 2 : 1 }; const O = ores(K); O[or.id] = (O[or.id] | 0) + or.n; or.have = O[or.id]; }
      else if (isCry(kk)) gc = Math.max(0, Math.min(MR.cryYield[kk], MR.dayCry - w.day.mc));
      else {
        got = kk === 's' ? (r < .2 ? 1 : 0) : kk === 'w' ? (r < .08 ? 1 : 0) : kk === 'g' ? 1 + (r < .35 ? 1 : 0) : kk === 'r' ? 2 + Math.floor(r * 3) : kk === 'G' ? 2 + (r < .3 ? 1 : 0) : 3 + Math.floor(r * 3);
        if ('grGR'.includes(kk)) got = Math.floor(got * MR.goldMul[lv - 1] + Math.random());   // deeper: more in the same rock
        if (got && w.perk && w.perk.miner && Math.random() < .1 * got) got += 1;   // a world's Miner's Statue (functions/build.js): one more chunk, one time in ten per chunk = 10% more
        if (got && K.ring && 'grGR'.includes(kk)) got = Math.floor(got * 1.1 + Math.random());   // the Gold Hoarder's Ring
        got = Math.max(0, Math.min(got, MR.dayGold - w.day.m));
      }
      let st = kk === 's' || kk === 'w' ? 1 : 0, full = 0;   // (28 Nov, batch 3) a plain rock or a wall is one STONE, for world projects (functions/build.js)
      // (4 Dec) THE BACKPACK (functions/inv.js): a rock stays when nothing it gives fits; gold past the room left is lost; a plain wall always breaks (it may be in your way)
      const rock = T.t === 'i', IV = global.M2_INV; if (IV && !isCry(kk) && !isOre(kk)) { if (st && IV.room(w, 'stone') < 1) { if (rock) bad(IV.FULL); st = 0; full = 1; }
        const rg = IV.room(w, 'gold', st ? { stone: 1 } : null); if (got > rg) { if (rock && !st && !rg) bad(IV.FULL); got = rg; full = 1; } }
      w.day.m += got; K.gold += got; w.day.mc += gc; K.cry += gc;
      if (st) K.stone = (K.stone | 0) + 1;
      // now and then, deep down, a break turns up a crystal rock: it pops up on its own empty spot (L.c, never under a rock or wall) until you break it, this week or (kit.cs) later
      let grow = null;
      if (!isCry(kk) && lv >= MR.cryFrom && MG.cryWaiting(mn, K) < MR.cryKeep && Math.random() < MR.cryOdds[lv - 1] * ((+K.lk || 0) > now ? 2 : 1)) { const x = MG.under(MR, G, T, L, k);
        if (x) { const c = 'eud'[roll(MR.cryMix[lv - 1])]; L.c[x] = c; grow = { x, k: c }; } }
      const egg = !!(global.M2_EGG && global.M2_EGG(w, 'mine'));   // a pet egg, now and then (functions/keep.js eggRoll)
      return { got, gc, st, or, egg, gold: K.gold, cry: K.cry, grow, cap: w.day.m >= MR.dayGold, full, now, v: MG.view(MR, L, K, lv, mn) };
    }).catch(quick(uid)),
    // PASSED OUT (25 Nov, his ask: risk in the deep levels): no hearts left, so you drop a fifth of the gold chunks you carry (never
    // crystals, never coins) and are outside again. The phone only says that it happened: how much goes is worked out here.
    mfall: (uid) => tx(uid, w => {
      const K = kit(w), now = Date.now(); if (!w.mine) bad('You are not in the mine.');
      const camp = (w.mine.lv | 0) >= MR.camp.lv && K.pick >= need(MR.camp.lv);   // (24 Dec 2026, his ask: a checkpoint) from level 15 down they carry you to the camp, not all the way outside
      const lost = Math.floor(K.gold * MR.fallLoss); K.gold -= lost; if (camp) w.mine = { lv: MR.camp.lv, t: now, g: now, v: 2, wk: MG.ready(w, K, MR, now).wk }; else delete w.mine; return { lost, gold: K.gold, camp };
    }),
    // GLIMMER BAIT (26 Nov 2026): Pip sells it once he is mended (quest step 4, functions/quest.js). Asked from level 12, where his den is
    // (the same rule as qheal); never more than you can carry; the coins go with the game's own spend
    gbuy: (uid) => tx(uid, w => {
      const K = kit(w), B = MR.bait; if (!w.q || (w.q.s | 0) < 4) bad('Not yet.');
      if (!w.mine || (w.mine.lv | 0) !== MR.pipLv) bad('You are not there.');
      const have = Math.max(0, K.gb | 0); if (have + B.n > B.max) bad('You cannot carry more bait.');
      spend(w, B.price); K.gb = have + B.n; return { gb: K.gb };
    }),
    // the Blacksmith sells pickaxes: you keep the best one you have bought
    mpick: (uid, d) => tx(uid, w => {
      const K = kit(w), t = MR.picks.findIndex(p => p.id === d.id); if (t < 0) bad('No such pickaxe.');
      if (K.pick >= t) return { pick: K.pick };
      const P = MR.picks[t], O = ores(K); if (P.cry && K.cry < P.cry) bad('You need ' + P.cry + ' crystals.');
      if (P.need) { if (K.pick < t - 1) bad('Get the one before it first.'); for (const o of Object.keys(P.need)) if ((O[o] | 0) < P.need[o]) bad('You need more for that one.'); }   // (24 Dec 2026, his ask) obsidian, ember ore, moonmoss and steel, Kingstone
      spend(w, P.price); if (P.cry) K.cry -= P.cry; if (P.need) for (const o of Object.keys(P.need)) O[o] -= P.need[o]; K.pick = t; return { pick: t, cry: K.cry, or: O };
    }),
    // steel for the Moonsteel pickaxe: he makes a bar out of stone
    msteel: (uid) => tx(uid, w => {
      const K = kit(w), O = ores(K), S = MR.steel; if ((K.stone | 0) < S.stone) bad('You need ' + S.stone + ' stone.');
      spend(w, S.price); K.stone -= S.stone; O.steel = (O.steel | 0) + 1; return { steel: O.steel };
    }),
    // THE KING'S GOLEM is broken: his Kingstone. Only where and when the level's own dice put him, once each time (functions/minegen.js golemAt); a fight may run over into the next turn
    mgolem: (uid) => tx(uid, w => {
      const K = kit(w), M = w.mine, now = Date.now(); if (!M || !MR.golem.lv.includes(M.lv | 0)) bad('You are not there.'); at(w, M.lv | 0, 5000);
      const lv = M.lv | 0, mn = MG.ready(w, K, MR, now); if (mn.wk !== M.wk) bad('The mine has shifted. Go up or down a level.');
      const s = MG.levelSeed(mn.s, lv), L = MG.level(mn, lv, MG.kinds(MR, s, lv).length, now, MR), n = MG.golemAt(MR, s, lv, now, L) || MG.golemAt(MR, s, lv, now - 120000, L); if (!n) bad('He is gone.');
      L.kg = n; const got = Math.random() < MR.golem.two ? 2 : 1, O = ores(K); O.king = (O.king | 0) + got; return { got, king: O.king };
    }),
    // THE CAMP: buying and using (hearts and speed are the phone's; luck is ours)
    campbuy: (uid, d) => tx(uid, w => {
      const K = kit(w), C = MR.camp, id = String(d.id || ''); at(w, C.lv, 0);
      if (Object.prototype.hasOwnProperty.call(C.arm, id)) { const t = id === 'vest' ? 1 : 2, a = K.arm | 0; if (a >= t) bad('You have that already.'); if (a < t - 1) bad('You need the vest first.'); spend(w, C.arm[id]); K.arm = t; return { arm: t }; }
      if (!Object.prototype.hasOwnProperty.call(C.items, id)) bad('No such thing.'); const G = K.cg && typeof K.cg === 'object' ? K.cg : (K.cg = {}); if ((G[id] | 0) >= C.max) bad('You cannot carry more of those.');
      spend(w, C.items[id]); G[id] = (G[id] | 0) + 1; return { n: G[id] };
    }),
    campuse: (uid, d) => tx(uid, w => {
      const K = kit(w), C = MR.camp, id = String(d.id || ''), G = K.cg || {}, now = Date.now(); if (!Object.prototype.hasOwnProperty.call(C.items, id) || (G[id] | 0) < 1) bad('You have none left.'); if (!w.mine) bad('You are not in the mine.');
      G[id] -= 1; if (id === 'luck') K.lk = Math.max(now, +K.lk || 0) + C.luckMs; if (id === 'rope' && K.pick >= need(C.lv)) w.mine = { ...w.mine, lv: C.lv, g: 0 };   // (the camp is off level 15)
      return { n: G[id], lk: +K.lk || 0, now };
    }),
    // THE CHEST at the bottom, once ever
    mchest: (uid) => tx(uid, w => {
      const K = kit(w); at(w, MR.levels, 2500); if (K.ch20) bad('It is empty.'); K.ch20 = 1; w.c += MR.chest; return { coins: MR.chest };
    }),
    // THE GOLD HOARDER's crown: d.do = start | worm | cart | guard | mend | end
    mhq: (uid, d) => tx(uid, w => {
      const K = kit(w), H = MR.hoard, k = String(d.do || ''), Q = K.hq && typeof K.hq === 'object' ? K.hq : { s: 0, p: 0 }; Q.s |= 0; Q.p |= 0;
      if (k === 'start') { at(w, MR.levels, 0); if (!K.ch20) bad('Not yet.'); if (Q.s < 1) Q.s = 1; }
      else if (Object.prototype.hasOwnProperty.call(H.at, k)) { const [lv, bit] = H.at[k]; if (Q.s !== 1) bad('Not yet.'); at(w, lv, 4000); Q.p |= bit; if (Q.p === 7) Q.s = 2; }
      else if (k === 'mend') { if (Q.s === 2) { if (K.gold < H.mend) bad('You need ' + H.mend + ' gold chunks.'); K.gold -= H.mend; Q.s = 3; } else if (Q.s < 3) bad('Not yet.'); }
      else if (k === 'end') { at(w, MR.levels, 0); if (Q.s < 3) bad('Not yet.'); if (Q.s === 3) { Q.s = 4; K.ring = 1; K.cry += H.cry; w.dec = w.dec || {}; w.dec[H.dec] = (w.dec[H.dec] | 0) + 1; } }
      else bad('No such thing.');
      K.hq = Q; return { s: Q.s, p: Q.p, gold: K.gold, cry: K.cry };
    }),
    // crystals for gold chunks at the Blacksmith's
    mcry: (uid, d) => tx(uid, w => {
      const K = kit(w), n = d.n | 0; if (!(n >= 1) || n > K.cry) bad('You have no crystals.');
      K.cry -= n; K.gold += n * MR.cryGold; return { got: n * MR.cryGold, gold: K.gold, cry: K.cry };
    }),
    // SMELTING IS A JOB (round 2, his ask): he takes every 10 chunks you carry now and the coins are ready 5 minutes later (smeltGet).
    // One job at a time. The phone draws him at the forge, the water and the anvil from the job's start time.
    // (26 Nov, his asks) d.n = how many lots of 10 you hand him (nothing sent = all you carry, as before); a bigger job takes longer
    // (smeltDur); and he rests for smeltCool after a job is DONE (start + its time, not when you collect) before he takes another.
    smelt: (uid, d) => tx(uid, w => {
      const K = kit(w), now = Date.now(); if (K.sm) bad('He is still working on your gold.');
      const wait = (+K.smd || 0) + MR.smeltCool - now; if (wait > 0) bad('He is resting. Come back in ' + Math.ceil(wait / 60000) + ' min.');
      const max = Math.floor(K.gold / MR.smeltIn), minL = Math.ceil(MR.smeltMin / MR.smeltIn); if (max < minL) bad('You need ' + MR.smeltMin + ' gold chunks.');
      const lots = d && d.n != null ? d.n : max; if (!Number.isInteger(lots) || lots < minL || lots > max) bad('You need at least ' + MR.smeltMin + ' gold chunks.');
      K.gold -= lots * MR.smeltIn; K.sm = { c: lots * MR.smeltOut, t: now, d: smeltDur(lots) }; return { job: K.sm, gold: K.gold, now };
    }),
    smeltGet: (uid) => tx(uid, w => {
      const K = kit(w), J = K.sm; if (!J) bad('He has nothing of yours.');
      const dur = J.d > 0 ? +J.d : MR.smeltMs, done = (+J.t || 0) + dur;
      if (Date.now() < done) bad('Your coins are not ready yet.');
      const c = Math.max(0, J.c | 0); w.c += c; delete K.sm; K.smd = done; return { coins: c, smd: done };
    }),
  };
};
module.exports.MR = MR;   // (4 Dec) the backpack reads cryGold (functions/inv.js NEED.mcry)

},
'./minegen.js': function (module, exports, require, global, Buffer, self) {
// THE MINE'S LAYOUT AND ITS MEMORY (8 Dec 2026, his ask: "make it so the levels are the same once you enter ... the gold chunks ONLY, not crystals,
// slowly start to regenerate one by one"; then "have the gold regenerate quicker and pay slightly more" and "crystals should regenerate at their
// current rate of rarity and randomness of location").
// ONE FILE FOR BOTH SIDES: the server requires it (functions/mine.js) and the phone loads it as functions/minegen.js (mine.js mineLoad), so the
// two can never disagree about where a level's walls, ladders, veins and crystals are. Every number lives in MR (passed in), never here.
//   EVERY PLAYER HAS THEIR OWN MINE (nobody else is in your cave), so the seed is per player: wallet.mn = { wk, s, L }
//     wk = the layout's week (MR.resetDays days, starting Monday 00:00 Sydney); s = its seed (a new random one each week); a level's seed = mix(s, lv)
//     L.l<lv> = what you have done to that level this week:
//       m  one letter per spot in the level's list (MR.rocks rocks, then MR.veins wall veins): 0 never broken, 1 broken (empty), 2 grown back
//       t  { s<i>: when it was broken } for the empty spots: they grow back from these, the oldest first: gold one every MR.regrowMs,
//          stone one every MR.stoneRegrowMs (each its own queue)
//       r  when the last gold spot grew back    rs  when the last stone spot grew back
//       d  the plain walls dug out: a bitset over the 22 x 17 cells, in hex
//       w  { w<cell>: when it was dug } for those walls: they grow back the oldest first, one every MR.wallRegrowMs   rw  when the last one did
//       c  { r<i> | w<cell>: 'e' | 'u' | 'd' } crystal rocks standing in the level, not broken yet (r<i> = on rock or vein spot i, w<cell> = where a wall was)
//       ct the last crystal tick looked at (MR.cryTickMs): each tick is one roll at the level's own odds, decided by the seed, so reading a level
//          again (the ladder, the lift, walking back in) never rolls anything new
//   (8 Dec, his "yes, regrow slowly") stone rocks and plain walls grow back too, slower than nothing and quicker than a week, so the daily dig tasks
//   (rock120 / rock300) can always be done; the whole layout is still new each week.
(function (root) {
  const W = 22, H = 17, N = W * H;
  const mci = (x, y) => y * W + x, inCave = (x, y) => x >= 2 && x <= W - 3 && y >= 3 && y <= H - 3;
  const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  const mix = (a, b) => { let h = Math.imul((a >>> 0) ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul((b | 0) + 0x632be5ab, 0xc2b2ae35); h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d); h ^= h >>> 12; h = Math.imul(h, 0x297a2d39); h ^= h >>> 15; return h >>> 0; };
  const rng = seed => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  const SALT = { geo: 11, kinds: 23, fill: 37, haz: 41, cry: 53 };
  const stream = (seed, k) => rng(mix(seed, SALT[k] * 7919));   // one stream per use, so a change to one never moves the others
  const shuffle = (a, rnd) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
  const levelSeed = (s, lv) => mix(s >>> 0, lv | 0);
  const roll = (odds, r) => { r *= 100; for (let i = 0; i < odds.length; i++) { r -= odds[i]; if (r < 0) return i; } return 0; };
  const isCry = k => k === 'e' || k === 'u' || k === 'd';
  const GOLDK = 'grGR', ORES = 'olm';
  // (24 Dec 2026, his ask: "obsidian rocks/stones in the wall ... lava rocks to get ember ores ... moonmoss") MR.ores = { o: { lv: [11, 12], n: 3 }, ... }: that many more
  // spots in the walls of those levels, after the gold veins in the list (so everything that was there is where it was). They grow back slowly, in a queue of their own (L.ro)
  const oreOf = (MR, lv) => { let k = ''; const O = MR.ores || {}; for (const c of ORES) if (O[c] && O[c].lv.includes(lv)) k += c.repeat(O[c].n); return k; };

  // the layout's week: Monday 00:00 Sydney, MR.resetDays long (7 = weekly)
  const FMT = {};
  // (11 Dec, his ask: "make the mine layouts change per person every few hours throughout the day") MR.resetHours set: the layout's turn is that many
  // hours long instead (counted from 00:00 UTC), numbered from 1e6 up so it can never be taken for a week's number. Each player still has their own seed.
  function week(now, MR) {
    if (MR.resetHours > 0) return 1e6 + Math.floor(now / (MR.resetHours * 36e5));
    const tz = MR.resetTz || 'Australia/Sydney', f = FMT[tz] || (FMT[tz] = new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' }));
    const s = f.format(new Date(now)), days = Date.UTC(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10)) / 864e5;
    return Math.floor((days + 3) / (MR.resetDays || 7));   // 1 Jan 1970 was a Thursday: + 3 makes a 7-day week start on a Monday
  }

  // what is in a level: MR.rocks rocks (s stone, g gold, r rich), then MR.veins wall veins (G gold, R rich)
  function kinds(MR, seed, lv) {
    const rnd = stream(seed, 'kinds'); let k = '';
    for (let i = 0; i < MR.rocks; i++) k += 'sgr'[roll(MR.rockOdds[lv - 1], rnd())];
    for (let i = 0; i < MR.veins; i++) k += rnd() * 100 < 10 + lv * 6 ? 'R' : 'G';
    return k + oreOf(MR, lv);
  }

  function flood(cell, sx, sy, stop) {   // steps from (sx, sy) over the open floor; -1 = cannot be reached
    const d = new Int16Array(N).fill(-1), q = [mci(sx, sy)]; d[q[0]] = 0;
    for (let h = 0; h < q.length; h++) { const c = q[h], cx = c % W, cy = (c / W) | 0; for (const [a, b] of DIRS) { const X0 = cx + a, Y0 = cy + b; if (X0 < 0 || Y0 < 0 || X0 >= W || Y0 >= H) continue; const i = mci(X0, Y0); if (d[i] >= 0 || cell[i] || (stop && stop(X0, Y0))) continue; d[i] = d[c] + 1; q.push(i); } }
    return d;
  }

  // (23 Dec 2026) MR.pipLv (12) = the level with Pip's cracked wall. It used to be the bottom one (MR.levels); the levels go on to 20 now (digDeep, below).
  // THE SHAPE OF A LEVEL (was mine.js mineGeo, word for word, with the seed's dice instead of Math.random): a wandering dig from where you come
  // in, the lift two squares along, one cave, the shaft down at the far end, open floor round the ladders, level 12's cracked wall, the veins.
  const GEO = new Map();
  function geo(MR, seed, lv) {
    const key = seed + ':' + lv; if (GEO.has(key)) return GEO.get(key);
    // level 12 MUST have its cracked wall (Pip's way in) all week: a cave with no wall that fits is dug again from the next seed (1 in 10 or so)
    let G = null; for (let a = 0; a < 40 && !(G && (lv > MR.pipLv ? G.ok : G.crack || lv !== MR.pipLv)); a++) G = (lv > MR.pipLv ? digDeep : dig)(MR, seed, lv, a ? mix(seed, a) : seed);
    if (GEO.size > 64) GEO.delete(GEO.keys().next().value); GEO.set(key, G); return G;
  }
  function dig(MR, seed, lv, gseed) {
    const rnd = stream(gseed, 'geo'), R = n => Math.floor(rnd() * n), cell = new Uint8Array(N).fill(1), keep = new Set();
    const isFloor = (x, y) => x >= 0 && y >= 0 && x < W && y < H && !cell[mci(x, y)];
    let ex, ey;
    if (lv === 1) { ex = 11; ey = H - 3; cell[mci(ex, H - 2)] = 0; cell[mci(ex, H - 1)] = 0; keep.add(mci(ex - 1, H - 2)).add(mci(ex + 1, H - 2)); }
    else { ex = 5 + R(W - 10); ey = 7 + R(H - 11); keep.add(mci(ex, ey - 1)).add(mci(ex, ey - 2)).add(mci(ex, ey - 3)); }
    let x = ex, y = ey, dx = 0, dy = -1, n = 0; const want = 92 + lv * 3;
    const carve = (cx, cy) => { for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const X0 = cx + a, Y0 = cy + b; if (inCave(X0, Y0) && !keep.has(mci(X0, Y0)) && cell[mci(X0, Y0)]) { cell[mci(X0, Y0)] = 0; n++; } } };
    cell[mci(ex, ey)] = 0; n++;
    for (let it = 0; it < 4000 && n < want; it++) { carve(x, y); if (rnd() < .42) [dx, dy] = DIRS[R(4)];
      const nx = x + dx, ny = y + dy; if (inCave(nx, ny) && inCave(nx + 1, ny + 1)) { x = nx; y = ny; } else [dx, dy] = [-dx, -dy];
      if (it % 90 === 89) { const f = []; for (let i = 0; i < N; i++) if (!cell[i]) f.push(i); const c = f[R(f.length)]; x = c % W; y = (c / W) | 0; } }
    if (lv > 1) cell[mci(ex, ey - 1)] = 1;
    const lift = [ex + 2, ey - 1]; cell[mci(lift[0], lift[1])] = 1; keep.add(mci(lift[0], lift[1]));
    for (const a of [-1, 0, 1]) { const X0 = lift[0] + a, Y0 = lift[1] + 1; if (inCave(X0, Y0) && !keep.has(mci(X0, Y0))) cell[mci(X0, Y0)] = 0; }
    for (let guard = 0; guard < 12; guard++) { const d = flood(cell, ex, ey); let lost = false; for (let i = 0; i < N; i++) if (!cell[i] && d[i] < 0) { lost = true; break; } if (!lost) break;
      const prev = new Int32Array(N).fill(-1), q = []; for (let i = 0; i < N; i++) if (d[i] >= 0) { prev[i] = i; q.push(i); } let hit = -1;
      for (let h = 0; h < q.length && hit < 0; h++) { const c = q[h], cx = c % W, cy = (c / W) | 0; for (const [a2, b2] of DIRS) { const X0 = cx + a2, Y0 = cy + b2, i = mci(X0, Y0); if (!inCave(X0, Y0) || prev[i] >= 0 || keep.has(i)) continue; prev[i] = c; if (!cell[i]) { hit = i; break; } q.push(i); } }
      if (hit < 0) break; for (let c = prev[hit]; d[c] < 0; c = prev[c]) cell[c] = 0; }
    let shaft = null;
    if (lv < MR.pipLv) { const d = flood(cell, ex, ey); let best = -1, bd = -1; for (let i = 0; i < N; i++) if (d[i] > bd && !(lv === 1 && ((i / W) | 0) >= H - 2) && Math.max(Math.abs(i % W - ex), Math.abs(((i / W) | 0) - ey)) >= 4) { bd = d[i]; best = i; } if (best >= 0) shaft = [best % W, (best / W) | 0]; }
    for (const [cx, cy, top] of [shaft ? [shaft[0], shaft[1], -1] : null, lv > 1 ? [ex, ey, 0] : null].filter(Boolean)) for (let b = top; b <= 1; b++) for (let a = -1; a <= 1; a++) { const X0 = cx + a, Y0 = cy + b; if (inCave(X0, Y0) && !keep.has(mci(X0, Y0))) cell[mci(X0, Y0)] = 0; }
    // level 12's cracked wall (was mine.js crackPick): a tall wall face you can walk up to, away from the ladder
    let crack = null;
    if (lv === MR.pipLv) { const Wl = (x0, y0) => x0 < 0 || y0 < 0 || x0 >= W || y0 >= H || !!cell[mci(x0, y0)], c = [], d = [];
      for (let y0 = 4; y0 <= H - 4; y0++) for (let x0 = 3; x0 <= W - 4; x0++) { if (!cell[mci(x0, y0)] || keep.has(mci(x0, y0)) || !isFloor(x0, y0 + 1) || !Wl(x0, y0 - 1) || !Wl(x0, y0 - 2)) continue;
        if (Math.max(Math.abs(x0 - ex), Math.abs(y0 + 1 - ey)) <= 3) continue; (Wl(x0 - 1, y0) && Wl(x0 + 1, y0) ? c : d).push([x0, y0]); }
      const L = c.length ? c : d; if (L.length) { const [gx, gy] = L[Math.floor(rnd() * L.length)]; crack = { i: mci(gx, gy), gx, gy }; keep.add(mci(gx, gy - 1)).add(mci(gx, gy - 2)); } }
    // THE VEINS (were placed by mine.js mineFill): walls whose face you can see first (floor to the south), then any other wall you can dig
    const faces = [], more = [];
    for (let y0 = 3; y0 <= H - 3; y0++) for (let x0 = 2; x0 <= W - 3; x0++) { const i = mci(x0, y0); if (!cell[i] || keep.has(i) || (crack && crack.i === i)) continue;
      if (isFloor(x0, y0 + 1)) faces.push(i); else if (DIRS.some(([a, b]) => isFloor(x0 + a, y0 + b))) more.push(i); }
    const vr = stream(seed, 'fill'); shuffle(faces, vr); shuffle(more, vr); const pool = more.concat(faces), veins = [];
    const VN = MR.veins + oreOf(MR, lv).length; for (let j = 0; j < VN && pool.length; j++) veins.push(pool.pop());
    // (23 Dec 2026) level 12 has a way down too. Looked for LAST, with no dice and nothing dug or filled in, so its cave, its crack and its veins are what they always were: the
    // farthest bit of open floor with floor all round it (8 squares if there is one, then as many as can be), clear of the crack, that shuts nothing off when nobody can walk over it
    if (lv === MR.pipLv && MR.levels > lv) { const d = flood(cell, ex, ey), L = []; for (let i = 0; i < N; i++) { const x0 = i % W, y0 = (i / W) | 0; if (d[i] < 0 || Math.max(Math.abs(x0 - ex), Math.abs(y0 - ey)) < 4 || Math.max(Math.abs(x0 - lift[0]), Math.abs(y0 - lift[1])) < 3 || (crack && Math.max(Math.abs(x0 - crack.gx), Math.abs(y0 - 1 - crack.gy)) < 3)) continue;
        let n = 0; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) if (isFloor(x0 + a, y0 + b)) n++; if (isFloor(x0, y0 + 1)) L.push([n * 100 + d[i], i]); }
      L.sort((p, q) => q[0] - p[0] || p[1] - q[1]);
      for (const [, i] of L) { cell[i] = 1; const e = flood(cell, ex, ey); cell[i] = 0; let cut = false; for (let j = 0; j < N; j++) if (j !== i && d[j] >= 0 && e[j] < 0) { cut = true; break; } if (!cut) { shaft = [i % W, (i / W) | 0]; break; } } }
    return { lv, seed, cell, keep, entry: [ex, ey], lift, shaft, crack, veins, st: null };
  }
  /* ---------- LEVELS 13 TO 20 (23 Dec 2026, his ask: "even scarier/dangerous levels that go past level 12 and go to level 20 ... different level staging ... so the players can
     dodge/maneuver through the level"). The same stone, rocks and veins as ever, but each level has a SHAPE of its own and one main danger (MINE-DEEP-PLAN.md), all from the level's seed:
       13 the cart run: three long rail tunnels with pockets       14 the steam halls: walls with two gaps, steam across them in turn
       15 the drop: a pit, bridges of loose slabs, one solid ledge  16 the warren: little rooms in a net of tunnels (the crawlers)
       17 the worm's hall: one great hall, boardwalks it cannot dig  18 the rail yard: carts up and down, cover between them
       19 the keep: a ring round a ring round a hall (the guards)    20 the heart: a lake of fire, an island of gold in it, everything at once
     G.st = what the phone builds the danger from: hole (a pit), fire (lava), slabs (loose stones over either), lanes (carts), jets (steam), nests, guards (where creatures sleep),
     plank (floor nothing digs through), clear (no rock may stand there). The way down never needs a wall dug and never crosses a hole or fire without a slab or solid floor. */
  function digDeep(MR, seed, lv, gseed) {
    const rnd = stream(gseed, 'geo'), R = n => Math.floor(rnd() * n), cell = new Uint8Array(N).fill(1), keep = new Set(), flip = R(2) === 1, fx = x => flip ? W - 1 - x : x;
    const hole = new Set(), fire = new Set(), slabs = new Set(), plank = new Set(), clear = new Set(), lanes = [], jets = [], nests = [], guards = [], pillars = []; let chest = null;
    const isFloor = (x, y) => x >= 0 && y >= 0 && x < W && y < H && !cell[mci(x, y)], I = (x, y) => mci(fx(x), y);
    const open = (x0, y0, x1, y1) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (inCave(fx(x), y)) cell[I(x, y)] = 0; };
    const wall = (x0, y0, x1, y1) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (inCave(fx(x), y)) cell[I(x, y)] = 1; };
    const lane = (x0, y0, x1, y1) => { const c = [], dx = Math.sign(x1 - x0), dy = Math.sign(y1 - y0); for (let x = x0, y = y0; ; x += dx, y += dy) { c.push(I(x, y)); cell[I(x, y)] = 0; clear.add(I(x, y)); if (x === x1 && y === y1) break; }
      const a = [fx(x0 - dx), y0 - dy], b = [fx(x1 + dx), y1 + dy]; for (const q of [a, b]) { cell[mci(...q)] = 1; keep.add(mci(...q)); } lanes.push({ c, a, b }); };
    const jet = (x, y, dx, dy, n, ph) => { const c = []; for (let i = 1; i <= n; i++) { if (cell[I(x + dx * i, y + dy * i)]) break; c.push(I(x + dx * i, y + dy * i)); } if (!c.length || !cell[I(x, y)]) return; for (const i of c) clear.add(i); keep.add(I(x, y)); jets.push({ x: fx(x), y, dx: flip ? -dx : dx, dy, c, ph }); };
    let E = null, D = null;   // where you come in and where the way down is: [left, right, y] of the row it may stand on, in the plan's own coordinates
    if (lv === 13) {
      open(2, 4, 6, 6); lane(8, 5, 19, 5); open(7, 6, 8, 6); lane(2, 9, 19, 9); open(18, 6, 19, 8); open(2, 10, 3, 12); lane(2, 13, 13, 13); open(15, 12, 19, 14); open(13, 12, 14, 12);
      for (const [y, a, b] of [[5, 9, 17], [9, 4, 17], [13, 4, 12]]) for (const s of [-1, 1]) for (let x = a + (s > 0 ? 0 : 1 + R(2)); x <= b; x += 5 + R(2)) { const n = 3, x1 = Math.min(b, x + n - 1); if (x1 - x < 1) continue; open(x, y + s, x1, y + s); clear.add(I(x + R(x1 - x + 1), y + s)); }
      clear.add(I(7, 6)).add(I(8, 6)).add(I(13, 12)).add(I(14, 12)); E = [2, 6, 4]; D = [16, 18, 13];
    } else if (lv === 14) {
      open(2, 4, 19, 14); const bars = flip ? [7, 11, 15] : [6, 10, 14 + R(2)], hi = R(2);
      bars.forEach((x, n) => { wall(x, 3, x, 14); const lo = (n + hi) % 2, g = [lo ? 6 + R(2) : 4 + R(2), lo ? 12 + R(2) : 10 + R(2)]; g.forEach((y, j) => { open(x, y, x, y + 1); clear.add(I(x - 1, y)).add(I(x - 1, y + 1)).add(I(x + 1, y)).add(I(x + 1, y + 1)); if (y > 4) jet(x, y - 1, 0, 1, 2, j * .5 + n * .17); else jet(x, y + 2, 0, -1, 2, j * .5 + n * .17); });
        const my = g[0] + 3; if (n < 2 && cell[I(x, my)]) jet(x, my, 1, 0, 3, .25 + n * .3); });
      E = [2, 5, 4]; D = [17, 18, 9 + R(4)];
    } else if (lv === 15) {
      open(2, 5, 6, 14); open(14, 3, 19, 14); open(7, 3, 13, 14); const b1 = 6 + R(2), b2 = 10 + R(2);
      for (let y = 3; y <= 14; y++) { const a = 7 + (R(3) === 0 ? 1 : 0), b = 13 - (R(3) === 0 ? 1 : 0); for (let x = a; x <= b; x++) hole.add(I(x, y)); }
      wall(2, 3, 9, 3); wall(2, 4, 7, 4); for (let x = 2; x <= 9; x++) for (let y = 3; y <= 4; y++) if (cell[I(x, y)]) hole.delete(I(x, y));
      for (let x = 6; x <= 14; x++) { hole.delete(I(x, 14)); clear.add(I(x, 14)); }
      const mid = 9 + R(2); for (let y = b1 + 1; y <= b2 - 1; y++) for (let x = mid; x <= mid + 1; x++) hole.delete(I(x, y));
      for (const y of [b1, b2]) for (let x = 7; x <= 13; x++) if (hole.has(I(x, y))) slabs.add(I(x, y));
      for (const y of [b1, b2]) for (const x of [5, 6, 14, 15]) { cell[I(x, y)] = 0; hole.delete(I(x, y)); clear.add(I(x, y)); }
      const dy = R(2) ? 5 + R(2) : 10 + R(2), py = dy < 8 ? 9 + R(2) : 6; wall(14, 3, 19, 3); wall(17, py, 18, py + 1); wall(3, 9 + R(2), 4, 11); wall(2, 14, 3, 14); if (R(2)) wall(19, 13, 19, 14); else wall(19, 4, 19, 5);
      E = [2, 5, 5]; D = [16, 18, dy];
    } else if (lv === 16) {
      const X = [2, 7, 12, 17], Y = [4, 8, 12], link = [], e = 1 + R(2), at = (c, r) => c + r * 4;
      for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) { open(X[c], Y[r], X[c] + 2, Y[r] + 2); if (R(3) && !(r === 0 && c === e)) { const a = R(4); wall(X[c] + (a & 1) * 2, Y[r] + (a >> 1) * 2, X[c] + (a & 1) * 2, Y[r] + (a >> 1) * 2); }
        if (c < 3) link.push([c, r, 1, 0]); if (r < 2) link.push([c, r, 0, 1]); }
      shuffle(link, rnd); const up = [...Array(12).keys()], root = i => up[i] === i ? i : root(up[i]), deg = Array(12).fill(0);
      const join = ([c, r, a, b]) => { deg[at(c, r)]++; deg[at(c + a, r + b)]++; if (a) open(X[c] + 2, Y[r] + 1, X[c + 1], Y[r] + 1); else open(X[c] + 1, Y[r] + 2, X[c] + 1, Y[r + 1]); clear.add(I(X[c] + (a ? 3 : 1), Y[r] + (a ? 1 : 3))); if (a) clear.add(I(X[c] + 4, Y[r] + 1)); };
      const rest = []; for (const l of link) { const a = root(at(l[0], l[1])), b = root(at(l[0] + l[2], l[1] + l[3])); if (a === b) { rest.push(l); continue; } up[a] = b; join(l); }
      for (const l of rest) if (deg[at(l[0], l[1])] < 2 || deg[at(l[0] + l[2], l[1] + l[3])] < 2 || R(3) === 0) join(l);   // no dead ends: there is always another way round
      const q = shuffle([[0, 1], [3, 1], [0, 2], [3, 2], [1, 2], [2, 2]].slice(), rnd), dn = q.find(p => p[1] === 2); D = [X[dn[0]] + 1, X[dn[0]] + 1, Y[2] + 1];
      for (const p of q) if (p !== dn && nests.length < 4) nests.push(I(X[p[0]] + 1, Y[p[1]] + 1)); E = flip ? [X[e] - 1, X[e] + 2, 4] : [X[e], X[e] + 3, 4]; open(E[0], 4, E[1], 4);
    } else if (lv === 17) {
      for (let y = 3; y <= 14; y++) for (let x = 2; x <= 19; x++) if (((x - 10.5) / 9) ** 2 + ((y - 9) / 5.7) ** 2 < 1 + (rnd() - .5) * .16) open(x, y, x, y);
      const e = 4 + R(2); open(e - 1, 5, e + 4, 7); wall(e - 1, 3, e + 4, 4); E = [e, e + 3, 5];
      for (const [x, y] of [[8 + R(2), 6 + R(2)], [13 + R(2), 5 + R(2)], [6 + R(2), 11], [11 + R(2), 10 + R(2)]]) { wall(x, y, x + 1, y + 1); pillars.push(I(x, y)); }
      D = [15, 17, 11]; const pk = (x, y, w, h) => { for (let b = 0; b < h; b++) for (let a = 0; a < w; a++) if (isFloor(fx(x + a), y + b)) plank.add(I(x + a, y + b)); };
      pk(e - 1, 5, 6, 2); pk(4, 9 + R(2), 2, 2); pk(10 + R(2), 8, 2, 2); pk(9 + R(2), 13, 3, 1); pk(14, 10, 5, 3); pk(16, 7, 2, 2); nests.push(I(3, 9), I(17, 9)); guards.push(I(9, 9), I(13, 12));
    } else if (lv === 18) {
      open(2, 4, 19, 14); const L = flip ? [7, 11, 14] : [6, 10, 14]; for (const x of L) if (R(2)) lane(x, 3, x, 14); else lane(x, 14, x, 3);
      for (const [a, b] of [[2, L[0] - 1], [L[0] + 1, L[1] - 1], [L[1] + 1, L[2] - 1], [15, 19]]) { let y = a === 2 ? 7 : 4 + R(2); while (y <= 13) { const w = a === 2 || a === 15 ? 2 : 1 + R(2), x = R(2) ? a + (a === 2 ? 0 : 0) : b - w + 1; wall(x, y, x + w - 1, y); y += 3 + R(2); } }
      for (const x of L) for (const s of [-1, 1]) for (let y = 4; y <= 14; y += 3) clear.add(I(x + s, y));
      nests.push(I(8, 13), I(12, 5), I(17, 13), I(18, 5)); guards.push(I(12, 9)); E = [2, 5, 4]; D = [17, 18, 8 + R(4)];
    } else if (lv === 19) {
      open(2, 4, 19, 14); wall(4, 6, 17, 12); open(5, 7, 16, 11); wall(7, 8, 8, 10); wall(13, 8, 14, 10); if (R(2)) { wall(9, 8, 9, 8); wall(12, 10, 12, 10); } else { wall(9, 10, 9, 10); wall(12, 8, 12, 8); }
      const T = [[6 + R(2), 6], [13 + R(2), 6], [6 + R(2), 12], [13 + R(2), 12]], sh = R(2); T.forEach(([x, y], n) => { open(x, y, x + 1, y); for (const a of [0, 1]) for (const b of [-1, 0, 1]) clear.add(I(x + a, y + b)); if (n % 2 === sh) jet(x - 1, y, 1, 0, 2, n * .25); });
      open(4, 9, 4, 9); open(17, 9, 17, 9); clear.add(I(4, 9)).add(I(17, 9)); for (const x of [10, 11]) wall(x, 4, x, 4);
      guards.push(I(10, 11), I(15, 14)); nests.push(I(18, 5), I(3, 13), I(18, 12)); E = [2, 5, 4]; D = [10, 11, 9];
    } else {
      open(2, 6, 19, 14); open(7, 3, 19, 6); const cx = 11.5, cy = 9; for (let y = 3; y <= 14; y++) for (let x = 2; x <= 19; x++) { const q = ((x - cx) / 5) ** 2 + ((y - cy) / 3.6) ** 2, p = ((x - cx) / 3) ** 2 + ((y - cy) / 2.1) ** 2; if (q < 1 && p >= 1) { cell[I(x, y)] = 0; fire.add(I(x, y)); } }
      wall(11, 9, 13, 9); pillars.push(I(12, 9), I(13, 9)); const solid = R(2), wy = solid ? 1 : -1;   // one way to the island is solid stone, with steam across it; two are loose slabs
      for (let k = 1; k < 6; k++) for (const [x, y, s] of [[11, 9 + wy * k, 0], [12, 9 - wy * k, 1], [11.5 + k + 1.5, 9, 1]]) { const i = I(Math.floor(x), y); if (fire.has(i)) { if (s) slabs.add(i); else fire.delete(i); } }
      for (let k = 2; k < 6; k++) { clear.add(I(11, 9 + wy * k)); clear.add(I(12, 9 - wy * k)); } for (const x of [9, 10, 13, 14, 16, 17]) clear.add(I(x, 9));
      { const a = Math.min(fx(9), fx(10)); chest = [(a + 1) * 16, 9 * 16 + 14, flip ? -1 : 1]; for (const x of [9, 10]) for (const y of [9, 10]) clear.add(I(x, y)); }   // THE CHEST on the island (24 Dec 2026, hoarder.js): its foot in the mine's own dots, and the side the rock is on
      lane(4, 14, 19, 14); jet(11, 9, 0, wy, 4, .1);
      for (const x of shuffle([6, 8, 15, 17], rnd).slice(0, 3)) wall(x, 13, x, 13); { const [x, y, h] = [[18, 8, 1], [19, 9, 1], [18, 6, 0], [19, 5, 2]][R(4)]; wall(x, y, x, y + h); } { const [x, y, w] = [[8, 3, 1], [10, 3, 2], [13, 3, 1], [15, 4, 0]][R(4)]; wall(x, y, x + w, y); } nests.push(I(18 - R(3), 4), I(17, 11 + R(2)), I(8 + R(3), 4)); guards.push(I(18, 7), I(4, 10 + R(2))); E = [2, 5, 6]; D = null;
    }
    // where you come in: the ladder on a wall, the lift two squares along, floor in front of both, solid rock over them
    const lo = Math.min(fx(E[0]), fx(E[1])), ex = lo, ey = E[2]; for (let x = ex - 1; x <= ex + 3; x++) for (let y = 3; y < ey; y++) if (inCave(x, y)) { cell[mci(x, y)] = 1; keep.add(mci(x, y)); hole.delete(mci(x, y)); }
    for (let x = ex; x <= ex + 3; x++) { cell[mci(x, ey)] = 0; hole.delete(mci(x, ey)); fire.delete(mci(x, ey)); } for (let k = 1; k <= 3; k++) keep.add(mci(ex, ey - k)); const lift = [ex + 2, ey - 1]; keep.add(mci(...lift));
    let shaft = null; if (D) { const x = D[0] + R(D[1] - D[0] + 1), y = D[2]; shaft = [fx(x), y]; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) if (inCave(shaft[0] + a, y + b)) { const i = mci(shaft[0] + a, y + b); cell[i] = 0; hole.delete(i); fire.delete(i); } }
    for (const s of [hole, fire]) for (const i of s) if (cell[i]) s.delete(i); for (const i of slabs) if (!hole.has(i) && !fire.has(i)) slabs.delete(i);
    const bad = (x, y) => { const i = mci(x, y); return (hole.has(i) || fire.has(i)) && !slabs.has(i); }, hard = (x, y) => hole.has(mci(x, y)) || fire.has(mci(x, y));
    // every bit of floor can be walked to; a scrap that cannot is rock again
    const d = flood(cell, ex, ey, bad); for (let i = 0; i < N; i++) if (!cell[i] && d[i] < 0 && !hole.has(i) && !fire.has(i)) cell[i] = 1;
    const goal = shaft || [fx(11), solidGoal()]; function solidGoal() { return isFloor(fx(11), 10) && !hard(fx(11), 10) ? 10 : 8; }
    const near = (i, p, r) => Math.max(Math.abs(i % W - p[0]), Math.abs(((i / W) | 0) - p[1])) <= r, ok = d[mci(...goal)] >= 0 && !flood(cell, ex, ey, hard).every((v, i) => v < 0 || !near(i, goal, 1));   // and one way there is solid all the way (no slab)
    const real = i => !cell[i] && d[i] >= 0 && !hole.has(i) && !fire.has(i) && !near(i, [ex, ey], 5) && !(shaft && near(i, shaft, 1)), tidy = L => { const o = []; for (const i of L) { let b = -1, bd = 99; for (let j = 0; j < N; j++) if (real(j) && !clear.has(j) && !o.includes(j)) { const q = Math.hypot(j % W - i % W, ((j / W) | 0) - ((i / W) | 0)); if (q < bd) { bd = q; b = j; } } if (b >= 0) { o.push(b); clear.add(b); } } return o; };
    const nests1 = tidy(nests), guards1 = tidy(guards);
    // the veins: walls whose face you can see and stand at first; on level 20 the island's own rock before all others
    const stand = (x, y) => isFloor(x, y) && !hard(x, y) && d[mci(x, y)] >= 0, faces = [], more = [];
    for (let y0 = 3; y0 <= H - 3; y0++) for (let x0 = 2; x0 <= W - 3; x0++) { const i = mci(x0, y0); if (!cell[i] || keep.has(i) || pillars.includes(i)) continue; if (stand(x0, y0 + 1)) faces.push(i); else if (DIRS.some(([a, b]) => stand(x0 + a, y0 + b))) more.push(i); }
    const vr = stream(seed, 'fill'); shuffle(faces, vr); shuffle(more, vr); const pool = more.concat(faces, pillars.filter(i => cell[i])), veins = [], VN = MR.veins + oreOf(MR, lv).length; for (let j = 0; j < VN && pool.length; j++) veins.push(pool.pop());
    // now and then level 20 has fewer walls to stand at than veins (1 cave in 30): a lone rock on the open floor holds the last one. No dice, solid floor all round it (it shuts
    // nothing off and stands in nobody's way), as far from the other veins as it can be. Every cave with its 8 veins never comes here and is what it was
    while (veins.length < VN) { let b = -1, bd = -1; for (let i = 0; i < N; i++) { const x = i % W, y = (i / W) | 0; if (!real(i) || clear.has(i)) continue; let all = true; for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) if (!real(mci(x + u, y + v)) || lanes.some(l => l.c.includes(mci(x + u, y + v)))) all = false;
        if (!all) continue; const q = Math.min(99, ...veins.map(j => Math.hypot(j % W - x, ((j / W) | 0) - y))); if (q > bd) { bd = q; b = i; } } if (b < 0) break; cell[b] = 1; veins.push(b); }
    // THE CAMP's doorway (24 Dec 2026, level 15): a wall square with solid rock over and beside it and safe floor in front, the nearest one to where you arrive. No dice are thrown, so the level is what it was
    let camp = null; if (MR.camp && lv === MR.camp.lv) { let bd = 1e9; for (let y0 = 4; y0 <= H - 4; y0++) for (let x0 = 2; x0 <= W - 3; x0++) { const wl = (x, y) => cell[mci(x, y)] && !veins.includes(mci(x, y)), k = mci(x0, y0 + 1);
        if (!wl(x0, y0) || keep.has(mci(x0, y0)) || !cell[mci(x0, y0 - 1)] || !cell[mci(x0, y0 - 2)] || !wl(x0 - 1, y0) || !wl(x0 + 1, y0) || pillars.includes(mci(x0, y0)) || !stand(x0, y0 + 1) || clear.has(k) || Math.abs(x0 - ex) < 2 && Math.abs(y0 - ey) < 3 || Math.abs(x0 - lift[0]) < 2 && Math.abs(y0 - lift[1]) < 2 || shaft && near(k, shaft, 1)) continue;
        const q = d[k] + (stand(x0 - 1, y0 + 1) && stand(x0 + 1, y0 + 1) ? 0 : 6); if (q < bd) { bd = q; camp = [x0, y0]; } }
      if (!camp) camp = [ex + 3, ey - 1]; keep.add(mci(camp[0], camp[1])).add(mci(camp[0], camp[1] - 1)); for (const a of [-1, 1]) keep.add(mci(camp[0] + a, camp[1])); for (const a of [-1, 0, 1]) for (const b of [1, 2]) clear.add(mci(camp[0] + a, camp[1] + b)); }
    return { lv, seed, cell, keep, entry: [ex, ey], lift, shaft, crack: null, camp, veins, ok, st: { hole: [...hole], fire: [...fire], slabs: [...slabs], lanes, jets, nests: nests1, guards: guards1, plank: [...plank], clear: [...clear], goal, chest } };
  }
  // a plain wall the server will pay for: a wall of the layout, inside the cave, not kept (ladder, lift, crack), not a vein (those are spots)
  const wallOk = (G, c) => Number.isInteger(c) && c >= 0 && c < N && inCave(c % W, (c / W) | 0) && G.cell[c] === 1 && !G.keep.has(c) && !(G.crack && G.crack.i === c) && !G.veins.includes(c);
  // no crystal may stand on or beside a ladder, the lift or the crack (the paths stay clear)
  const nearStop = (G, c) => { const x = c % W, y = (c / W) | 0, nr = (p, r) => !!p && Math.max(Math.abs(p[0] - x), Math.abs(p[1] - y)) <= r;
    return nr(G.entry, 1) || nr(G.shaft, 1) || nr(G.lift, 1) || (!!G.crack && Math.max(Math.abs(G.crack.gx - x), Math.abs(G.crack.gy + 1 - y)) <= 1); };

  /* ---------- the memory ---------- */
  const DN = Math.ceil(N / 4);
  const dugHas = (L, c) => { const h = L.d.charAt(c >> 2); return !!h && ((parseInt(h, 16) >> (c & 3)) & 1) === 1; };
  const dugSet = (L, c) => { const d = L.d.padEnd(DN, '0'), j = c >> 2; L.d = (d.slice(0, j) + (parseInt(d[j], 16) | (1 << (c & 3))).toString(16) + d.slice(j + 1)).replace(/0+$/, ''); };
  const dugClear = (L, c) => { const d = L.d.padEnd(DN, '0'), j = c >> 2; L.d = (d.slice(0, j) + (parseInt(d[j], 16) & ~(1 << (c & 3))).toString(16) + d.slice(j + 1)).replace(/0+$/, ''); };
  const dugList = L => { const o = []; for (let j = 0; j < L.d.length; j++) { const v = parseInt(L.d[j], 16); for (let b = 0; b < 4; b++) if (v & (1 << b)) o.push(j * 4 + b); } return o; };
  const cryWaiting = (mn, K) => { let n = (K && K.cs ? K.cs.length : 0); for (const L of Object.values(mn.L || {})) if (L && L.c) for (const v of Object.values(L.c)) if (isCry(v)) n++; return n; };

  // this week's mine for a wallet (migrate on read: an old wallet has none). A new week = a new seed; crystals found but not broken carry over in kit.cs
  function ready(w, K, MR, now, rnd) {
    const wk = week(now, MR); let mn = w.mn;
    if (!mn || typeof mn !== 'object' || mn.wk !== wk || !(Number.isInteger(mn.s) && mn.s >= 0)) {
      if (mn && mn.L && typeof mn.L === 'object') for (const L of Object.values(mn.L)) if (L && L.c) for (const v of Object.values(L.c)) if (isCry(v) && K.cs.length < MR.cryKeep) K.cs += v;
      mn = w.mn = { wk, s: Math.floor((rnd || Math.random)() * 2147483647), L: {} };
    }
    if (!mn.L || typeof mn.L !== 'object') mn.L = {};
    return mn;
  }
  function level(mn, lv, n, now, MR) {
    const key = 'l' + lv; let L = mn.L[key]; const fresh = !L || typeof L !== 'object'; if (fresh) L = mn.L[key] = {};
    let m = typeof L.m === 'string' ? L.m.replace(/[^012]/g, '0') : ''; if (m.length < n) m += '0'.repeat(n - m.length); L.m = m.slice(0, n);
    if (!L.t || typeof L.t !== 'object') L.t = {}; if (!L.c || typeof L.c !== 'object') L.c = {};
    for (const x of Object.keys(L.c)) if (!isCry(L.c[x])) delete L.c[x];
    L.d = typeof L.d === 'string' && /^[0-9a-f]*$/.test(L.d) ? L.d : ''; L.r = +L.r || 0; L.ro = +L.ro || 0; L.rs = +L.rs || 0; L.rw = +L.rw || 0;
    if (!L.w || typeof L.w !== 'object') L.w = {};
    if (!(L.ct >= 0)) L.ct = Math.floor(now / MR.cryTickMs);   // crystal ticks start the first time you are here: nothing is owed from before
    return L;
  }

  // TIME PASSES: called every time a level is read or a rock is broken (server), and every moment on the phone (it only draws what comes back).
  // Gold: the oldest empty gold spot comes back first, then one every MR.regrowMs (never under a crystal standing there).
  // Stone: the same, its own queue, one every MR.stoneRegrowMs. Plain walls: the oldest dug first, one every MR.wallRegrowMs, never beside a ladder,
  //   the lift or the crack (nearStop), never under a crystal, and only one whose filling cuts no other dug square off from the ladder (so a tunnel
  //   fills from its far end back, and never seals a pocket). Where YOU stand the phone waits to show it until you step off (mine.js mineShow).
  // Crystals: every MR.cryTickMs is one roll at the level's own odds (MR.cryOdds, the same as a break), decided by the seed and the tick's number;
  // a find stands on an empty rock spot picked the same way. Never while MR.cryKeep crystals already wait for you.
  function queue(list, last, ms, now, skip, grow) {   // [[id, time broken]] oldest first; returns [when the last one grew, the next one due]
    list.sort((a, b) => a[1] - b[1] || a[0] - b[0]); let nb = last;
    for (const [i, t] of list) { if (skip(i)) continue; const due = Math.max(t, nb) + ms; if (due > now) return [nb, { i, at: due }]; grow(i); nb = due; }
    return [nb, null];
  }
  function pass(MR, mn, K, lv, L, k, seed, now, regrowMs) {
    const back = [], born = [], walls = [], gold = [], stone = [], ore = [];
    if (!L.w || typeof L.w !== 'object') L.w = {};
    for (const key of Object.keys(L.t)) { const i = +key.slice(1); if (key[0] !== 's' || !(i >= 0 && i < k.length) || L.m[i] !== '1' || !(GOLDK.includes(k[i]) || ORES.includes(k[i]) || k[i] === 's')) { delete L.t[key]; continue; } (k[i] === 's' ? stone : ORES.includes(k[i]) ? ore : gold).push([i, +L.t[key] || 0]); }
    for (let i = 0; i < k.length; i++) if (L.m[i] === '1' && k[i] === 's' && L.t['s' + i] == null) { L.t['s' + i] = now; stone.push([i, now]); }   // broken before stone grew back: its clock starts now
    const spot = i => { L.m = L.m.slice(0, i) + '2' + L.m.slice(i + 1); delete L.t['s' + i]; back.push(i); }, hasCry = i => isCry(L.c['r' + i]);
    let next; [L.r, next] = queue(gold, L.r || 0, regrowMs || MR.regrowMs, now, hasCry, spot);
    if (ore.length) [L.ro] = queue(ore, L.ro || 0, MR.oreRegrowMs || 480000, now, hasCry, spot);
    let nextS = null; if (MR.stoneRegrowMs > 0) [L.rs, nextS] = queue(stone, L.rs || 0, MR.stoneRegrowMs, now, hasCry, spot);
    // the plain walls
    const dug = dugList(L), dugSet0 = new Set(dug);
    for (const key of Object.keys(L.w)) if (key[0] !== 'w' || !dugSet0.has(+key.slice(1))) delete L.w[key];
    for (const c of dug) if (L.w['w' + c] == null) L.w['w' + c] = now;   // dug before walls grew back: its clock starts now
    let nextW = null;
    if (MR.wallRegrowMs > 0 && dug.length) {
      const G = geo(MR, seed, lv), [ex, ey] = G.entry, blk = Uint8Array.from(G.cell); for (const c of dug) blk[c] = 0;
      const list = dug.map(c => [c, +L.w['w' + c] || 0]).sort((a, b) => a[1] - b[1] || a[0] - b[0]);
      let nb = L.rw || 0, base = flood(blk, ex, ey);
      const safe = c => { if (!wallOk(G, c) || nearStop(G, c) || isCry(L.c['w' + c])) return false;
        blk[c] = 1; const d = flood(blk, ex, ey); blk[c] = 0;
        for (const [e] of list) if (e !== c && blk[e] === 0 && base[e] >= 0 && d[e] < 0) return false; return true; };
      for (let guard = 0; guard < list.length; guard++) { let pick = null; for (const it of list) if (blk[it[0]] === 0 && safe(it[0])) { pick = it; break; }
        if (!pick) break; const [c, t] = pick, due = Math.max(t, nb) + MR.wallRegrowMs; if (due > now) { nextW = { c, at: due }; break; }
        blk[c] = 1; dugClear(L, c); delete L.w['w' + c]; nb = due; walls.push(c); base = flood(blk, ex, ey); }
      L.rw = nb; }
    const tick = Math.floor(now / MR.cryTickMs), odds = lv >= MR.cryFrom ? (MR.cryTick || MR.cryOdds)[lv - 1] : 0;
    if (tick > L.ct) { const from = Math.max(L.ct + 1, tick - 720);   // never more than a day of ticks looked at in one go (and the cap stops it long before)
      if (odds > 0) for (let n = from; n <= tick; n++) { const h = mix(seed ^ 0x51ed27, n); if (h / 4294967296 >= odds) continue;
        if (cryWaiting(mn, K) >= MR.cryKeep) break;
        const free = []; for (let i = 0; i < MR.rocks && i < k.length; i++) if (L.m[i] === '1' && !L.c['r' + i]) free.push(i);
        if (!free.length) continue;
        const i = free[mix(h, 7) % free.length], c = 'eud'[roll(MR.cryMix[lv - 1], mix(h, 13) / 4294967296)]; L.c['r' + i] = c; born.push('r' + i); }
      L.ct = tick; }
    return { back, born, walls, next, nextS, nextW };
  }

  // what the phone asked to break, checked against the server's own layout: { i } a rock or vein from the list, { c } a plain wall (its cell),
  // { x } a crystal rock ('r5' on spot 5, 'w140' where wall 140 was, or 'k0'..'k2' = one kept from an older week in kit.cs)
  function target(MR, G, k, L, K, lv, d, bad) {
    if (d.x != null) { const x = String(d.x); let c = '';
      if (/^k[0-2]$/.test(x)) { if (lv >= MR.cryFrom) c = K.cs.charAt(+x[1]); }
      else if (/^(r\d{1,2}|w\d{1,3})$/.test(x)) c = L.c[x] || '';
      if (!isCry(c)) bad('That is already dug out.'); return { t: 'x', x, k: c }; }
    if (d.c != null) { const c = d.c; if (!wallOk(G, c) || dugHas(L, c)) bad('That is already dug out.'); return { t: 'w', c, k: 'w' }; }
    const i = d.i; if (!Number.isInteger(i) || i < 0 || i >= k.length || L.m[i] === '1') bad('That is already dug out.');
    return { t: 'i', i, k: k[i], first: L.m[i] === '0' };
  }
  function take(T, L, K, now) {   // it is gone: written down
    if (T.t === 'x') { if (T.x[0] === 'k') { const j = +T.x[1]; K.cs = K.cs.slice(0, j) + K.cs.slice(j + 1); } else delete L.c[T.x]; return; }
    if (T.t === 'w') { dugSet(L, T.c); if (!L.w || typeof L.w !== 'object') L.w = {}; L.w['w' + T.c] = now; return; }
    L.m = L.m.slice(0, T.i) + '1' + L.m.slice(T.i + 1); if (GOLDK.includes(T.k) || ORES.includes(T.k) || T.k === 's') L.t['s' + T.i] = now;
  }
  // (8 Dec 2026, his call: crystal rocks are SEPARATE rocks, never under a gold rock or a wall) a crystal found by a break pops up on its own,
  // on a random empty rock spot of the level (a rock already broken, no crystal there), never on the spot just broken. None free: no crystal.
  function under(MR, G, T, L, k, rnd) {
    const me = T && T.t === 'i' ? T.i : -1, free = [];
    for (let i = 0; i < MR.rocks && i < k.length; i++) if (i !== me && L.m[i] === '1' && !L.c['r' + i]) free.push(i);
    return free.length ? 'r' + free[Math.floor((rnd || Math.random)() * free.length) % free.length] : null;
  }
  const view = (MR, L, K, lv, mn) => { let here = 0; for (const v of Object.values(L.c)) if (isCry(v)) here++;   // wo = crystals waiting on your other levels (the phone's clock needs them for the cap)
    return { m: L.m, t: L.t, r: L.r, rs: L.rs, ro: L.ro, kg: L.kg || 0, d: L.d, w: L.w, rw: L.rw, c: L.c, ct: L.ct, cs: lv >= MR.cryFrom ? K.cs : '', wo: Math.max(0, cryWaiting(mn, K) - here - (lv >= MR.cryFrom ? K.cs.length : 0)) }; };

  // THE KING'S GOLEM (24 Dec 2026, his ask): the rare green stone man with Kingstone on his back. MR.golem = { lv: [17, 18], ms, odds }: every ms the level's own dice say
  // whether he walks there; once he is broken (L.kg = that turn's number) he is gone till another turn. Both sides ask here, so the phone shows him exactly when the server would pay
  const golemAt = (MR, seed, lv, now, L) => { const Q = MR.golem; if (!Q || !Q.lv.includes(lv)) return 0; const n = Math.floor(now / Q.ms); return mix(seed ^ 0x6013a7, n) / 4294967296 < Q.odds && !(L && L.kg === n) ? n : 0; };

  const MG = { W, H, N, mci, inCave, mix, rng, stream, shuffle, levelSeed, week, kinds, flood, geo, wallOk, nearStop, dugHas, dugSet, dugClear, dugList, cryWaiting, ready, level, pass, target, take, under, view, isCry, GOLDK, ORES, oreOf, golemAt };
  if (typeof module !== 'undefined' && module.exports) module.exports = MG; else root.MG = MG;
})(typeof window !== 'undefined' ? window : this);

},
'./mystic.js': function (module, exports, require, global, Buffer, self) {
// ORIEL THE LIGHTKEEPER (2 Jan 2027, his ask: "the mystic person that you sell the creature stuff to ... they can also offer up quests to collect these things and you can get rewards. Or you can craft things with them").
// The hut stands in the Glowwood. The phone's side is oriel.js. EVERYTHING WITH A PRICE IS DECIDED HERE; the phone keeps the same tables to show them (oriel.js R: change both, tools/test_mystic.js compares them).
//   what a part is worth: PARTS[id].worth in wild.js
//   wallet.my = { j: which jars are lit (bit = place in JARS), l: Lights, d: the day, q: [[part, n, pay, done], [..]] today's two requests, b: { brew: how many }, x: { brew: works until }, c: { charm: 1 }, w: the charm worn,
//                 r: the day the Moon Charm last picked you up, s: how far the story is (0..7) }
//   Hearts, critical hits, speed and light are the phone's own business, as they always were: here is only what you have, what you drank and until when.
const { PARTS, KINDS } = require('./wild.js');
const JARS = ['shell', 'wing', 'silk', 'bone', 'spore', 'dust', 'thorn', 'cap', 'eye', 'fang', 'core', 'gland', 'skull', 'heart', 'mooneye'];
const BREWS = { stone: { need: { shell: 4, core: 1 }, ms: 60000 }, cat: { need: { spore: 4, eye: 1 }, ms: 300000 }, sharp: { need: { thorn: 3, fang: 1 }, ms: 120000 }, quiet: { need: { silk: 4, wing: 2 }, ms: 120000 } }, CARRY = 5;
const CHARMS = { bat: { need: { wing: 15, skull: 1 }, price: 4000 }, moth: { need: { dust: 15, eye: 2 }, price: 4000 }, heart: { need: { heart: 1, core: 6 }, price: 8000 }, moon: { need: { mooneye: 1, skull: 2 }, price: 15000 } }, OPEN = 3;   // charms from 3 Lights on
// what a number of Lights brings, once each
const GIFTS = { 8: { brews: 1, c: 2000 }, 15: { c: 5000 } };
// the story: what each step wants brought (4: nothing to bring, it is found in the wood at night) and what the end pays
const TALE = { 1: { cap: 4 }, 2: { shell: 3 }, 3: { dust: 3 }, 4: { eye: 1 } }, NIGHT = 5, HOME = 6, DONE = 7, PAY = 5000;
const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k), obj = v => v && typeof v === 'object' && !Array.isArray(v) ? v : null;
// the parts this player can get at all: the Glowwood gives five of them to anybody, the mine as deep as the pickaxe goes, the forest once the quest is that far
function reach(w) { const K = w.kit || {}, deep = (K.pick | 0) * 2 + 2, S = new Set(['cap', 'spore', 'dust', 'thorn', 'bone']); for (const q of Object.values(KINDS)) if (q.lv ? q.lv[0] <= deep : w.q && (w.q.s | 0) >= 2) for (const [id] of q.leaves) S.add(id); return [...S].filter(id => PARTS[id]); }
const pick = (L, r) => L[Math.min(L.length - 1, Math.floor(r() * L.length))], round = n => Math.round(n / 10) * 10;
function asks(w, r = Math.random) { const L = reach(w), com = L.filter(k => PARTS[k].rar === 'common'), rare = L.filter(k => PARTS[k].rar === 'rare'), a = pick(com, r), one = k => { const n = PARTS[k].rar === 'common' ? 3 + Math.floor(r() * 4) : 1 + Math.floor(r() * 2); return [k, n, round(PARTS[k].worth * n * 2 + 150), 0]; }, rest = com.filter(k => k !== a), b = pick(rare.length && r() < .5 ? rare : rest.length ? rest : com, r); return [one(a), one(b)]; }
module.exports = ({ tx, spend, bad, dayKey }) => {
  const M = w => { const m = obj(w.my) || (w.my = {}); for (const k of ['b', 'x', 'c']) if (!obj(m[k])) m[k] = {}; m.l |= 0; m.j |= 0; m.s |= 0; return m; }, P = w => { w.kit = obj(w.kit) || {}; return w.kit.pt = obj(w.kit.pt) || {}; };
  const take = (w, need) => { const p = P(w); for (const [k, n] of Object.entries(need)) if ((p[k] | 0) < n) bad('You do not have enough of that.'); for (const [k, n] of Object.entries(need)) { p[k] = (p[k] | 0) - n; if (p[k] <= 0) delete p[k]; } };
  const jar = (m, k) => { const i = JARS.indexOf(k); if (i >= 0) m.j |= 1 << i; };
  const day = w => { const m = M(w), d = dayKey(); if (m.d !== d || !Array.isArray(m.q) || m.q.length !== 2) { m.d = d; m.q = asks(w); } return m; };
  const say = (w, o) => ({ my: w.my, pt: P(w), ...o });
  return {
    // walked in: today's requests (made the first time they are asked for)
    myDay: uid => tx(uid, w => { day(w); return say(w); }),
    // selling: d.k + d.n of one part, or d.all = every common one
    mySell: (uid, d) => tx(uid, w => { d = d || {}; const m = M(w), p = P(w); let L;
      if (d.all) L = Object.keys(p).filter(k => own(PARTS, k) && PARTS[k].rar === 'common' && PARTS[k].worth && (p[k] | 0) > 0).map(k => [k, p[k] | 0]);
      else { const k = String(d.k || ''), n = Math.floor(+d.n); if (!own(PARTS, k) || !PARTS[k].worth) bad('No such thing.'); if (!(n > 0) || !Number.isFinite(n) || (p[k] | 0) < n) bad('You do not have that many.'); L = [[k, n]]; }
      if (!L.length) bad('You have nothing to sell.'); let got = 0; for (const [k, n] of L) { take(w, { [k]: n }); jar(m, k); got += PARTS[k].worth * n; } w.c = (w.c | 0) + got; return say(w, { got, sold: L }); }),
    myBrew: (uid, d) => tx(uid, w => { const id = String((d || {}).id || ''), m = M(w); if (!own(BREWS, id)) bad('No such thing.'); if ((m.b[id] | 0) >= CARRY) bad('You cannot carry more of those.'); take(w, BREWS[id].need); for (const k of Object.keys(BREWS[id].need)) jar(m, k); m.b[id] = (m.b[id] | 0) + 1; return say(w); }),
    myDrink: (uid, d) => tx(uid, w => { const id = String((d || {}).id || ''), m = M(w), now = Date.now(); if (!own(BREWS, id) || (m.b[id] | 0) < 1) bad('You have none left.'); if (--m.b[id] <= 0) delete m.b[id]; m.x[id] = Math.max(now, +m.x[id] || 0) + BREWS[id].ms; return say(w, { now }); }),
    myCharm: (uid, d) => tx(uid, w => { const id = String((d || {}).id || ''), m = M(w); if (!own(CHARMS, id)) bad('No such thing.'); if (m.c[id]) bad('You have that already.'); if (m.l < OPEN) bad('Oriel does not know you well enough yet.'); const C = CHARMS[id]; for (const [k, n] of Object.entries(C.need)) if ((P(w)[k] | 0) < n) bad('You do not have enough of that.'); spend(w, C.price); take(w, C.need); for (const k of Object.keys(C.need)) jar(m, k); m.c[id] = 1; m.w = id; return say(w); }),
    // one at a time; '' takes it off
    myWear: (uid, d) => tx(uid, w => { const id = String((d || {}).id || ''), m = M(w); if (id && !m.c[id]) bad('You do not have that.'); if (id) m.w = id; else delete m.w; return say(w); }),
    // a request: bring it, more than the shop pays, and one Light
    myGive: (uid, d) => tx(uid, w => { const m = day(w), q = m.q[(d || {}).i | 0]; if (!q || (d || {}).d && d.d !== m.d) bad('That was yesterday.'); if (q[3]) bad('You have done that already.'); take(w, { [q[0]]: q[1] }); jar(m, q[0]); q[3] = 1; w.c = (w.c | 0) + q[2]; m.l += 1;
      const g = GIFTS[m.l]; if (g) { w.c += g.c; if (g.brews) for (const id of Object.keys(BREWS)) m.b[id] = Math.min(CARRY, (m.b[id] | 0) + g.brews); } return say(w, { got: q[2], gift: g || null, open: m.l === OPEN }); }),
    // the Moon Charm: you get up again, once a day
    myRise: uid => tx(uid, w => { const m = M(w), d = dayKey(); if (m.w !== 'moon' || !m.c.moon) bad('No.'); if (m.r === d) bad('Not again today.'); m.r = d; return say(w); }),
    // the story: d.to = the step you go to, only ever the next one
    myTale: (uid, d) => tx(uid, w => { const m = M(w), to = (d || {}).to | 0; if (to !== m.s + 1 || to > DONE) bad('Not yet.'); if (TALE[m.s]) { take(w, TALE[m.s]); for (const k of Object.keys(TALE[m.s])) jar(m, k); } m.s = to; if (to === DONE) { w.c = (w.c | 0) + PAY; m.l += 1; if (GIFTS[m.l]) { w.c += GIFTS[m.l].c; if (GIFTS[m.l].brews) for (const id of Object.keys(BREWS)) m.b[id] = Math.min(CARRY, (m.b[id] | 0) + 1); } } return say(w, to === DONE ? { got: PAY } : {}); }),
  };
};
Object.assign(module.exports, { JARS, BREWS, CHARMS, CARRY, OPEN, GIFTS, TALE, NIGHT, HOME, DONE, PAY, asks, reach });

},
'./naval.js': function (module, exports, require, global, Buffer, self) {
// NAVAL (1 Dec 2026, World Update 3, batch 3): Blight's ship refitted (wallet.pq 7 -> 8), iron plates from the Blacksmith, and the hunters Blight sends.
// The phone's side is naval.js. Solo: every player has their own.
//   wallet.nav  = { h: 1 the hull is re-planked, i: 1 the iron plating is on, g: cannons mounted 0..4, ht: when the hunter now out was sent (0 = none),
//                   hn: when the last one was sent, hy: what was sent ('sloop' | 'pair' | 'brig', NAV.kinds), hk: hunters sunk }
//   wallet.kit.iron = iron plates you carry (navIron at the Blacksmith's)
//   navIron {n}   the Blacksmith makes n iron plates: IRON_GOLD gold chunks + IRON_COINS coins each (from pq 7: he has a reason to make them)
//   navPart {part: 'hull' | 'iron' | 'gun'}   one part of the refit, its materials taken in the same transaction. hull first; then the plating and the
//                 cannons (one a call, 4 in all), in any order. The last of the three moves wallet.pq 7 -> 8.
//   navHunt       a hunter is sent after you (the phone asks when its own clock says; refused under huntGap since the last). THE SERVER picks what comes:
//                 before the refit always a sloop; after it a brig 20%, a pair of sloops 25%, else a sloop. Returns {t, k}.
//   navSink       you sank all of it in her (pq 8): refused under that kind's min seconds after navHunt, once a hunter. Pays that kind's coins, and its
//                 crate odds a crate (wood or iron; a brig's crate is double). 2 Dec: the fight is ~3x longer now (2-4 min), so the pay is too.
//                 (4 Dec) the shortest fights are 90 / 120 / 135 s now (they were 30 / 40 / 45: a script sank one every 150 s for ~19,000 coins an hour), and
//                 hunters pay NAV_DAY coins a day at most (Sydney's day, w.day.nvd / w.day.nv). Over it a sink pays 0, quietly, like Joe's fish limit; the crate still drops.
//   (2 Dec, REPAIR: his ask "how can i repair my ship after a battle? ... walk around on the ship and repair parts that need repairing")
//   wallet.nav.dm = her damage that STAYS between fights: { h0..h5: a hole in her side (1 | 2 big), f0..f5: a fire on the deck over that hole,
//                   r0..r3: a broken rail, s0 | s1: a torn sail (main | fore, 1 | 2), g0..g3: a smashed cannon (only one she has) }; hd = the hunt it came from
//   navDmg {dm}   after a fight in her (pq 8): the phone says where she was hit. CLAMPED here: only once a hunt (N.hd), only within 20 min of navHunt,
//                 only known spots, never more than FIX.cap[that kind] steps of harm, and no more than 1 + one per FIX.per seconds since navHunt. Never mends.
//   navFix {spot} one spot mended, its materials taken in the same transaction (FIX.cost: per step for holes and sails). A hole under a fire: fire first.
//   wallet.nav.lb = { barrel id: when you broke it open }   (2 Dec, his ask: "barrels on islands also have wood in them")
//   navLoot {id}  one barrel broken open: LOOT.wood wood, sometimes an iron plate (from pq 7) or a few coins. That barrel is empty for LOOT.gap (per player).
// Hooked into index.js with ONE line after the pirate quest's:   Object.assign(OPS, require('./naval.js')({ tx, bad, spend, flag }));
// THE SAME NUMBERS LIVE IN naval.js (NAV): change both.
const NAV = { hullWood: 60, plates: 8, ironGold: 30, ironCoins: 200, guns: 4, gunCoins: 2500, huntGap: 150000, crateWood: [8, 14], crateIron: 1,
  crateSmall: [4, 7],   // (24 Dec 2026, Chris: "they didn't leave any rewards. So let's make them drop coins, make them drop loot") no luck with the crate: a small one with wood, never nothing
  /* min: the shortest fight there can be, s. (24 Dec 2026: was 90 / 120 / 135, and he could not sink before that. What limits the coins is huntGap and NAV_DAY) */
  kinds: { sloop: { coins: 600, min: 12, crate: 0.35 }, pair: { coins: 900, min: 24, crate: 0.5 }, brig: { coins: 1200, min: 20, crate: 1 } } };
const NAV_DAY = 3000;   // (4 Dec) the most coins the hunters pay one player in a day
const FIX = { cost: { h: { wood: 4 }, r: { wood: 3 }, s: { coins: 150 }, g: { iron: 1 }, f: {} }, cap: { sloop: 4, pair: 5, brig: 6 }, per: 8, window: 20 * 60000 };
const SPOT = /^(h[0-5]|r[0-3]|s[01]|g[0-3]|f[0-5])$/;
const LOOT = { gap: 20 * 60000, wood: [6, 12], iron: 0.12, coin: 0.15, coins: [20, 60],   // (4 Dec, his ask) wood was 3-8
  ids: ['cay0', 'cay1', 'rock0', 'rock1', 'cove0', 'cove1', 'am0', 'am1', 'am2',
    'cay2', 'cay3', 'rock2', 'rock3', 'cove2', 'cove3', 'am3', 'am4', 'key0', 'key1', 'key2', 'reef0', 'reef1', 'smug0', 'smug1', 'rot0', 'rot1'] };   // (4 Dec) 9 -> 26: naval.js NB.list
// the harm the phone reports, added to what she already has: holes first, then rails, sails, guns, fires (a fire needs its hole); at most `left` steps
function clampDmg(dm, want, left, guns) {
  const ord = k => 'hrsgf'.indexOf(k[0]);
  for (const k of Object.keys(want || {}).filter(k => SPOT.test(k)).sort((a, b) => ord(a) - ord(b) || (a < b ? -1 : 1))) {
    if (left <= 0) break; if (k[0] === 'g' && +k[1] >= guns) continue; if (k[0] === 'f' && !dm['h' + k[1]]) continue;
    const top = k[0] === 'h' || k[0] === 's' ? 2 : 1, v = Math.min(top, Math.max(0, want[k] | 0)), was = dm[k] | 0; if (v <= was) continue;
    const inc = Math.min(v - was, left); dm[k] = was + inc; left -= inc;
  }
  return dm;
}
module.exports = ({ tx, bad, spend, flag, dayKey }) => {
  const nav = w => (w.nav && typeof w.nav === 'object' ? w.nav : (w.nav = {}));
  const kit = w => (w.kit = w.kit || {});
  const out = (w, N) => ({ s: w.pq | 0, h: N.h ? 1 : 0, i: N.i ? 1 : 0, g: N.g | 0, wood: kit(w).wood | 0, iron: kit(w).iron | 0, c: w.c });
  return {
    navIron: (uid, d) => tx(uid, w => {
      if ((w.pq | 0) < 7) bad('Not yet.'); const n = d && d.n != null ? d.n : 1; if (!Number.isInteger(n) || n < 1 || n > 20) bad('Bad amount.');
      const K = kit(w); if ((K.gold | 0) < n * NAV.ironGold) bad('You need ' + n * NAV.ironGold + ' gold chunks.');
      spend(w, n * NAV.ironCoins); K.gold = (K.gold | 0) - n * NAV.ironGold; K.iron = (K.iron | 0) + n; return { iron: K.iron, gold: K.gold };
    }),
    navPart: (uid, d) => tx(uid, w => {
      const s = w.pq | 0, N = nav(w), K = kit(w), p = d && d.part; if (s < 7) bad('Not yet.'); let got = false;
      if (s === 7 && !N.h && !(w.pqx && w.pqx.cove)) bad('Not yet.');   // (4 Dec) not before you have been back to the cove and found Blight gone (functions/pirate.js pqCove)
      if (s === 7) {
        if (p === 'hull') { if (!N.h) { if ((K.wood | 0) < NAV.hullWood) bad('You need ' + NAV.hullWood + ' wood.'); K.wood = (K.wood | 0) - NAV.hullWood; N.h = 1; got = true; } }
        else if (p === 'iron') { if (!N.h) bad('Not yet.'); if (!N.i) { if ((K.iron | 0) < NAV.plates) bad('You need ' + NAV.plates + ' iron plates.'); K.iron = (K.iron | 0) - NAV.plates; N.i = 1; got = true; } }
        else if (p === 'gun') { if (!N.h) bad('Not yet.'); if ((N.g | 0) < NAV.guns) { spend(w, NAV.gunCoins); N.g = (N.g | 0) + 1; got = true; } }
        else bad('No such part.');
        if (N.h && N.i && (N.g | 0) >= NAV.guns) w.pq = 8;
      }
      return Object.assign(out(w, N), { got });
    }),
    navHunt: (uid) => tx(uid, w => {
      if ((w.pq | 0) < 7) bad('Not yet.'); const N = nav(w), now = Date.now(); if (now - (+N.hn || 0) < NAV.huntGap) bad('Not yet.');
      const r = Math.random(); N.hy = (w.pq | 0) < 8 ? 'sloop' : r < 0.2 ? 'brig' : r < 0.45 ? 'pair' : 'sloop';
      N.hn = now; N.ht = now; const pay = Math.max(0, Math.min(NAV.kinds[N.hy].coins, NAV_DAY - (w.day && w.day.nvd === dayKey() ? w.day.nv | 0 : 0))); return { t: now, k: N.hy, pay };
    }),
    navSink: (uid, d) => tx(uid, w => {
      if ((w.pq | 0) < 8) bad('Not yet.'); const N = nav(w), K = kit(w); if (!N.ht) bad('No hunter.');
      const Y = NAV.kinds[N.hy] || NAV.kinds.sloop, big = N.hy === 'brig' ? 2 : 1; if (Date.now() - N.ht < Y.min * 1000) bad('Too quick.');
      N.ht = 0; N.hk = (N.hk | 0) + 1; let crate = null;
      const dk = dayKey(); if (w.day.nvd !== dk) { w.day.nvd = dk; w.day.nv = 0; } const pay = Math.max(0, Math.min(N.hy === 'pair' && d && d.n === 1 ? Y.coins / 2 : Y.coins, NAV_DAY - (w.day.nv | 0))); w.day.nv = (w.day.nv | 0) + pay; w.c += pay;
      const u0 = global.M2_INV ? global.M2_INV.used(w) : -1;   // (4 Dec) THE BACKPACK (functions/inv.js): a crate that does not fit floats away (crate.full); the coins are still paid
      if (Math.random() < Y.crate) { if (Math.random() < 0.5) { const n = (NAV.crateWood[0] + Math.floor(Math.random() * (NAV.crateWood[1] - NAV.crateWood[0] + 1))) * big; K.wood = (K.wood | 0) + n; crate = { wood: n }; } else { K.iron = (K.iron | 0) + NAV.crateIron * big; crate = { iron: NAV.crateIron * big }; } }
      else { const n = NAV.crateSmall[0] + Math.floor(Math.random() * (NAV.crateSmall[1] - NAV.crateSmall[0] + 1)); K.wood = (K.wood | 0) + n; crate = { wood: n }; }
      if (crate && u0 >= 0 && global.M2_INV.over(w, u0)) { if (crate.wood) K.wood -= crate.wood; else K.iron -= crate.iron; crate.full = 1; }
      return { got: pay, crate, c: w.c, wood: K.wood | 0, iron: K.iron | 0, hk: N.hk };
    }).catch(async e => { if (e && e.message === 'Too quick.' && flag) await flag(uid, 'hunter sunk too fast'); throw e; }),
    navDmg: (uid, d) => tx(uid, w => {
      if ((w.pq | 0) < 8) bad('Not yet.'); const N = nav(w), now = Date.now();
      if (!N.hn || now - N.hn > FIX.window) bad('No fight.'); if (N.hd === N.hn) bad('Already.');
      const old = N.dm && typeof N.dm === 'object' ? N.dm : {}, want = d && d.dm && typeof d.dm === 'object' ? d.dm : {};
      const left = Math.min(FIX.cap[N.hy] || 4, 1 + Math.floor((now - N.hn) / 1000 / FIX.per));
      N.dm = clampDmg(Object.assign({}, old), want, left, N.g | 0); N.hd = N.hn; return { dm: N.dm };
    }),
    navFix: (uid, d) => tx(uid, w => {
      if ((w.pq | 0) < 8) bad('Not yet.'); const N = nav(w), K = kit(w), k = d && d.spot, dm = N.dm && typeof N.dm === 'object' ? N.dm : {};
      if (typeof k !== 'string' || !SPOT.test(k) || !dm[k]) bad('Nothing to fix.');
      if (k[0] === 'h' && dm['f' + k[1]]) bad('Put the fire out first.');
      const c = FIX.cost[k[0]], n = k[0] === 'h' || k[0] === 's' ? Math.max(1, dm[k] | 0) : 1;
      if (c.wood && (K.wood | 0) < c.wood * n) bad('You need ' + c.wood * n + ' wood.');
      if (c.iron && (K.iron | 0) < c.iron) bad('You need an iron plate.');
      if (c.coins) spend(w, c.coins * n);
      if (c.wood) K.wood = (K.wood | 0) - c.wood * n; if (c.iron) K.iron = (K.iron | 0) - c.iron;
      delete dm[k]; N.dm = dm; return Object.assign(out(w, N), { dm, spot: k });
    }),
    navLoot: (uid, d) => tx(uid, w => {
      /* (14 Dec, his word: "allow people to break barrels in the deep seas whenever") no quest step needed any more */
      const id = d && d.id; if (typeof id !== 'string' || !LOOT.ids.includes(id)) bad('No such barrel.');
      const N = nav(w), K = kit(w), now = Date.now(), L = N.lb && typeof N.lb === 'object' ? N.lb : (N.lb = {});
      if (now - (+L[id] || 0) < LOOT.gap) bad('Empty.');
      L[id] = now; for (const k of Object.keys(L)) if (!LOOT.ids.includes(k)) delete L[k];
      const wood = LOOT.wood[0] + Math.floor(Math.random() * (LOOT.wood[1] - LOOT.wood[0] + 1)); K.wood = (K.wood | 0) + wood;
      let iron = 0, coins = 0; const r = Math.random();
      if (r < LOOT.iron && (w.pq | 0) >= 7) { iron = 1; K.iron = (K.iron | 0) + 1; }
      else if (r < LOOT.iron + LOOT.coin) { coins = LOOT.coins[0] + Math.floor(Math.random() * (LOOT.coins[1] - LOOT.coins[0] + 1)); w.c += coins; }
      return { id, wood, iron, coins, lb: L, t: now, c: w.c, kwood: K.wood | 0, kiron: K.iron | 0 };
    }),
  };
};
module.exports.NAV = NAV; module.exports.FIX = FIX; module.exports.LOOT = LOOT;

},
'./npcshop.js': function (module, exports, require, global, Buffer, self) {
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

},
'./park.js': function (module, exports, require, global, Buffer, self) {
// PARKVILLE (24 Dec 2026): a block of land, the rooms of the house on it and what may go in it, paid for with the player's real coins; and the house itself, kept so
// every phone of its owner and all their friends see the same one. His asks: "make sure before launching the game that everything is synced perfectly", "we need to make
// buying a house 35000 coins, you need to unlock or buy props/objects to add to the house it shouldnt all be free".
//   w.pk = { l: which block (LOTS in island/park.js), t: when, r: { '<floor>_<side>': 1 } the rooms that were bought, u: { '<thing>': 1 } the things that were bought }
//   worlds/{wid}/park = { uid: block }    who lives where in that world: no two on one block, so you can live on another one in another world. Only this server writes it
//   parkhome/{uid} = { o, oa, i, ia }     the house from outside (the whole block) and inside, packed (pkPack in island/homes.js), and when each was kept. Only this server writes it
//   pkLot  {i, wid}   the block, once ever       pkIn {wid}   I am in this world: which block is mine here?
//   pkRoom {k, f}     one more room: k = the side, 0 to 8, f = the floor, 0 or 1. One that is already paid for costs nothing
//   pkBuy  {n}        a thing for the house, for ever (functions/parkshop.js has the prices). What a quest gives cannot be bought
//   pkSave {o, i}     keep the house: either or both
//   pkFind {k}        something hidden in Parkville was found (island/parkfun.js): w.pf[k] = 1 and a few coins, once ever. Needs no house
//   pkMad  {s}        the man who says it is not a lake (island/parkmad.js): w.mad = how far that story has gone, 0 to 14, one step at a time and never back. The last step pays, once.
//   pkUnd  {b}        (2 Jan 2027) old Parkville, under the lake (island/parkunder.js): one more thing found out down there, all of it inside step 10 of the story above. w.mu = the bits of UND so far,
//            each once, never back, and only after what it needs (the iron door needs all three handles). Pays nothing. From step 11 on it counts as all done, whatever it says
//   pkLoot {k}        something picked up down there: w.mul = a bit for each of LOOT, once ever. The coins are this list's, the phone only says which one. 0 = a thing for your own house (functions/parkshop.js, 'und')
//            w.madn: which ending they have had. The first one stopped at 12 and paid 5,000: those players go back to 11, see the real one, and get the difference (2); everybody else 1
const SHOP = require('./parkshop.js');
// the order in which blocks are given out. Any that nobody lives on can be bought; 12 to 21 are past the tunnel (29 Dec 2026)
const PR = { lot: SHOP.LOT, room: SHOP.ROOM, lots: [1, 5, 6, 7, 8, 9, 10, 11, 0, 2, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21], max: 60000 };
const FIND = { dog: 500, chest: 250, hoops: 100, phone: 50, gnome: 50, duck: 50 }, MAD = 14, MADC = 20000, MADW = 5000;   // (31 Dec 2026) MADC: what the very last step of the lake story gives, once (Chris: "instead of 60k coins lets do 20000. 60k must be an extremely difficult quest"), and June's clockwork duck. MADW: what the old last step gave
// under the lake. UND: what each bit needs first: 1 the bus stop, 2 her kitchen, 4 the iron door, 8 the list in the town hall, 16 32 64 the handles (school, bakery, bus shed), 128 the door is open, 256 what grows in the ash
const UND = { 1: 0, 2: 1, 4: 1, 8: 1, 16: 1, 32: 1, 64: 1, 128: 4 | 16 | 32 | 64, 256: 128 }, UNDALL = 511;
// what lies about down there: coins, or 0 for a thing. LOOTB: the two in the wheel house need its door open
const LOOT = [500, 300, 400, 250, 500, 450, 400, 200, 0, 0, 0, 0, 0, 0, 0], LOOTB = { 6: 128 };
module.exports = ({ tx, bad, spend, db }) => {
  const world = async (uid, wid) => { wid = String(wid || ''); if (!/^[-\w]{5,40}$/.test(wid)) bad('Bad world.');
    const m = (await db.ref('worlds/' + wid + '/members').get()).val() || {}; if (!m[uid]) bad('You are not in that world.'); return m; };
  // want: this block or none. Without it: the one you bought if it is free here, or the next free one. Whoever left the world makes room
  const settle = async (uid, wid, mem, l, want) => { let mine = null;
    await db.ref('worlds/' + wid + '/park').transaction(p => { mine = null; p = p && typeof p === 'object' ? p : {}; for (const u of Object.keys(p)) if (!mem[u]) delete p[u];
      if (p[uid] != null && !want) { mine = p[uid]; return p; } const used = new Set(Object.keys(p).filter(u => u !== uid).map(u => p[u]));
      const at = !used.has(l) && PR.lots.includes(l) ? l : want ? null : PR.lots.find(q => !used.has(q)); if (at == null) return p; p[uid] = mine = at; return p; });
    return mine; };
  const pkOf = async uid => (await db.ref('wallet/' + uid + '/pk').get()).val();
  return {
    async pkIn(uid, d) { const mem = await world(uid, d.wid), pk = await pkOf(uid); if (!pk) return { l: null }; return { l: await settle(uid, String(d.wid), mem, pk.l | 0) }; },
    async pkLot(uid, d) { const i = d.i; if (!PR.lots.includes(i)) bad('That one is not for sale.'); if (await pkOf(uid)) bad('You already live here.');
      const wid = d.wid ? String(d.wid) : ''; if (wid) { const mem = await world(uid, wid); if (await settle(uid, wid, mem, i, true) !== i) bad('Somebody just bought that one.'); }
      try { return await tx(uid, w => { if (w.pk) bad('You already live here.'); spend(w, PR.lot); w.pk = { l: i, t: Date.now() }; return { l: i }; }); }
      catch (e) { if (wid && !(await pkOf(uid))) await db.ref('worlds/' + wid + '/park/' + uid).remove(); throw e; } },
    pkRoom: (uid, d) => tx(uid, w => {
      const k = d.k, f = d.f; if (!w.pk) bad('You need a house first.'); if (!Number.isInteger(k) || k < 0 || k > 8 || (f !== 0 && f !== 1)) bad('No room there.');
      const r = w.pk.r = w.pk.r || {}, id = f + '_' + k; if (r[id]) return { again: 1 };
      spend(w, PR.room); r[id] = 1; return { k, f };
    }),
    pkBuy: (uid, d) => tx(uid, w => {
      const n = String(d.n || ''); if (!w.pk) bad('You need a house first.'); const L = SHOP.lock(w, n); if (!L) return { again: 1 }; if (!L.p) bad('You cannot buy that one.');
      spend(w, L.p); (w.pk.u = w.pk.u || {})[n] = 1; return { n };
    }),
    pkFind: (uid, d) => tx(uid, w => {
      const k = String(d.k || ''); if (!Object.prototype.hasOwnProperty.call(FIND, k)) bad('Nothing there.'); const f = w.pf = w.pf || {}; if (f[k]) return { again: 1 };
      f[k] = 1; w.c = (w.c | 0) + FIND[k]; return { got: FIND[k] };
    }),
    pkMad: (uid, d) => tx(uid, w => {
      const s = d.s, old = (w.mad | 0) === 12 && !w.madn, was = old ? 11 : w.mad | 0; if (!Number.isInteger(s) || s < 1 || s > MAD) bad('Not yet.'); if (s <= was) return { s: was, again: 1 }; if (s !== was + 1) bad('Not yet.');
      w.mad = s; if (s >= 12 && !w.madn) w.madn = old ? 2 : 1; if (s === 11) w.mu = UNDALL;   // (a phone that still had the game from before the houses were open goes straight from 10 to 11: nobody gets stuck on it)
      if (s === MAD) { const got = MADC - (w.madn === 2 ? MADW : 0); w.c = (w.c | 0) + got; w.pets = w.pets || {}; w.pets.duck = 1; if (!w.pet) w.pet = 'duck'; return { s, got }; } return { s };
    }),
    pkUnd: (uid, d) => tx(uid, w => {
      const b = d.b, s = w.mad | 0, was = w.mu | 0; if (!Number.isInteger(b) || !Object.prototype.hasOwnProperty.call(UND, b)) bad('Nothing there.'); if (s > 10) return { mu: UNDALL, again: 1 }; if (s < 10) bad('Not yet.');
      if (was & b) return { mu: was, again: 1 }; if ((was & UND[b]) !== UND[b]) bad('Not yet.'); w.mu = was | b; return { mu: w.mu };
    }),
    pkLoot: (uid, d) => tx(uid, w => {
      const k = d.k, s = w.mad | 0, was = w.mul | 0; if (!Number.isInteger(k) || k < 0 || k >= LOOT.length) bad('Nothing there.'); if (s < 10) bad('Not yet.'); if (was & 1 << k) return { mul: was, again: 1 };
      if (s === 10 && LOOTB[k] && !((w.mu | 0) & LOOTB[k])) bad('Not yet.'); w.mul = was | 1 << k; if (LOOT[k]) w.c = (w.c | 0) + LOOT[k]; return { mul: w.mul, got: LOOT[k] };
    }),
    async pkSave(uid, d) { const up = {}, now = Date.now(); for (const k of ['o', 'i']) { const s = d[k]; if (s == null) continue; if (typeof s !== 'string' || s.length > PR.max || !/^[\x20-\x7e]+$/.test(s)) bad('That house is too big to keep.'); up[k] = s; up[k + 'a'] = now; }
      if (!Object.keys(up).length) bad('Nothing to keep.'); if (!(await pkOf(uid))) bad('You need a house first.'); await db.ref('parkhome/' + uid).update(up); return { at: now }; },
  };
};
module.exports.PR = PR;

},
'./parkshop.js': function (module, exports, require, global, Buffer, self) {
/* made by mafia2-art/town3d/mk_parkshop.py: do not edit. The same file twice: functions/parkshop.js (the server) and island/parkshop.js (the phone).
   WHAT IT COSTS TO DO UP A HOUSE IN PARKVILLE (24 Dec 2026). Chris: "we need to make buying a house 35000 coins, you need to unlock or buy props/objects to add to the house it shouldnt all be free.
   make some quests unlock special tiles, wallpaper/paint, room objects, etc. have some free stuff to start out but the rest are locked by unlock or purchase".
   Free: everything the house comes with, and the plain things. Bought once = yours for ever, put down as many as you like. A quest thing cannot be bought.
   A cabin room you own (r_candy ...) brings its whole set, and a town decoration you own brings the same thing here. */
const PARKSHOP = (() => {
  const LOT = 35000, ROOM = 7500, P = {}, Q = {};
  const PRICES = {100: "Crate", 150: "Barrel|Hedge|Tyre|Wheelie bin|Stump|Sprout|Rock|Gravel|Road|Road line|Kerb|Crossing|Teapot|Little cactus", 200: "Garden wall|Log pile|For sale sign|Mushrooms|Pumpkin|Driftwood|Sage paint|Navy paint|Blush paint|Lemon paint|Clay paint|Lilac paint|Mint paint|Charcoal paint|Teal paint|Stool|Fruit bowl|Candles", 250: "Lantern|Torch|Iron fence|Cactus|Sunflowers|Round bush|Eggshell wallpaper|Eggshell floor|Eggshell rug|Eggshell mat|Eggshell desk|Eggshell desk chair|Eggshell armchair|Eggshell floor lamp|Eggshell fireplace|Eggshell plant|Eggshell bed|Eggshell bedside table|Eggshell wardrobe|Wall shelf|Eggshell lamp|Eggshell window|Eggshell wall window", 300: "Cobble|Cottage window|Washing line|Open sign|Small pine|Pink panelling|Candy stripes|Mint stripes|Navy stripes|Spots|White planks|Candy wallpaper|Green rug|Pink rug|Blue pattern tiles|Cream carpet|Blue carpet|Pink carpet|Green carpet|Rug|Candy floor|Candy rug|Candy mat|Candy desk|Candy desk chair|Candy armchair|Candy floor lamp|Candy fireplace|Candy plant|Candy bed|Candy bedside table|Candy wardrobe|Wall clock|Candy lamp|Candy window|Candy wall window|Checker floor", 350: "Garden gnome|Mailbox|Wide bush|Lamp table", 400: "Blue boards|Dark boards|Sage boards|Pink boards|Cream render|Parasol|Autumn tree|Pine|Teal damask|Fern wallpaper|Cherry wallpaper|Brick wall|Radio", 450: "Bench", 500: "Sandstone|Bamboo|Mossy stone|Lamp post|Blossom tree|Deco wallpaper|Walnut panels|Midnight wallpaper|Terrazzo|Midnight floor|Midnight rug|Midnight mat|Midnight desk|Midnight desk chair|Midnight armchair|Midnight floor lamp|Midnight fireplace|Midnight plant|Yellow bed|Midnight bed|Midnight bedside table|Midnight wardrobe|Midnight lamp|Midnight window|Midnight wall window", 600: "Night brick|Bus stop|Wanted board|Street lamp|Marble tiles|Teal sofa|Cream sofa|Pink sofa", 700: "Barbecue|Washing machine", 800: "Slate|Green tiles|Campfire|Tall pine|Shower", 900: "Shop window|Plum tiles|Parkville sign|Fire barrel|Royal wallpaper|Royal floor|Royal rug|Royal mat|Royal desk|Royal desk chair|Royal armchair|Royal floor lamp|Royal fireplace|Royal plant|Royal bed|Royal bedside table|Royal wardrobe|Old computer|Royal lamp|Royal window|Royal wall window", 1200: "Glass wall|Slide|Amethyst brick|Emerald ore|Ruby ore|Poker table", 1500: "Swings|Iron block|Neon sign", 2000: "Amethyst crystals|Blue crystals|Robot pal", 2500: "Arcade machine", 3000: "Fountain|Emerald block|Ruby block", 3500: "The safe", 4000: "Piano|Teleporter", 4500: "Hologram", 5000: "Treasure chest", 6000: "Golden boss", 8000: "Town fountain", 9000: "Getaway car", 12000: "Bakery", 15000: "Miner's Statue", 20000: "Clock Tower", 25000: "Crystal Monument"}, PRIZES = {yn: "Cobweb|Right cobweb|Low cobweb|Haunted portrait|Haunted wallpaper|Haunted floor|Haunted rug|Haunted mat|Haunted desk|Haunted desk chair|Haunted armchair|Haunted floor lamp|Haunted fireplace|Haunted plant|Haunted bed|Haunted bedside table|Haunted wardrobe|Haunted lamp|Haunted window|Haunted computer|Haunted wall window", pip: "Little crystals|Temple crystal|Giant mushroom|Moss|Starry wallpaper|Temple walls|Temple floor|Temple rug|Temple mat|Temple desk|Temple desk chair|Temple armchair|Temple floor lamp|Temple fireplace|Temple plant|Temple bed|Temple bedside table|Temple wardrobe|Temple lamp|Temple window|Temple computer|Temple wall window", blight: "Ship wheel|Sea map|Porthole|Ship in a bottle|Hammock bed|Captain walls|Captain floor|Captain rug|Captain mat|Captain desk|Captain desk chair|Captain armchair|Captain stove|Captain floor lantern|Captain chest|Captain side table|Captain bed|Captain bedside table|Captain wardrobe|Captain lantern|Captain window|Captain computer|Captain wall window", crab: "Shell wall|Pink coral|Blue coral|Coral stone", ship: "Ship lantern|Rope fence|Anchor|Buoy", hoard: "Gold block|Gold brick|Gold ore|Gold tiles", iron: "Mine rock|Mine beam|Rail|Mine cart|Iron ore", dia: "Lava rock|Diamond ore|Diamond block", fish: "Fish picture|Reeds|Fishing Hut|Rubber duck", plaque: "Gold Fish Plaque", key: "Keystone Plaque", lake: "Music box", und8: "Old street lamp", und9: "June's kettle", und10: "School bell", und11: "Old bus stop", und12: "Town clock", und13: "Photo of old Parkville", und14: "Miner's lamp"};
  for (const p in PRICES) for (const n of PRICES[p].split('|')) P[n] = +p; for (const k in PRIZES) for (const n of PRIZES[k].split('|')) Q[n] = k;
  const kit = w => (w && w.kit) || {}, own = (w, id) => !!(w && w.own && w.own[id]), n = o => Object.keys(o || {}).length;
  const QUESTS = {
    yn: ["You're Next", w => own(w, 'r_haunted') || own(w, 'postman')], pip: ['A secret quest', w => own(w, 'r_temple')], blight: ["Blight's treasure", w => own(w, 'r_captain') || (w.pq | 0) >= 14],
    crab: ['Beat the Crab King', w => (w.pq | 0) >= 5], ship: ['Arm your own ship', w => (w.pq | 0) >= 8], hoard: ["The Gold Hoarder's crown", w => ((kit(w).hq || {}).s | 0) >= 4],
    iron: ['Own an Iron Pickaxe', w => (kit(w).pick | 0) >= 2], dia: ['Own a Diamond Pickaxe', w => (kit(w).pick | 0) >= 5], fish: ['Catch 15 kinds of fish', w => n(kit(w).fc) >= 15],
    plaque: ['Fill the fish book', w => !!(w.dec && w.dec.goldfishplaque)], key: ['A secret quest', w => !!(w.dec && w.dec.keystoneplaque)], lake: ['The Lake Man', w => (w.mad | 0) >= 14]};
  for (const k in PRIZES) if (/^und/.test(k)) QUESTS[k] = ['Somewhere under the lake', w => !!((w.mul | 0) & 1 << +k.slice(3))];   // picked up in old Parkville: pkLoot in functions/park.js
  const SETS = {'Eggshell ': 'r_eggshell', 'Candy ': 'r_candy', 'Midnight ': 'r_midnight', 'Royal ': 'r_royal'};
  const DEC = {'Lamp table': 'lamptable', 'Rug': 'rug', 'Open sign': 'sign', 'Mailbox': 'mailbox', 'Bench': 'bench', 'Street lamp': 'streetlamp', 'Wanted board': 'wanted', 'Campfire': 'campfire', 'Fire barrel': 'firebarrel', 'Poker table': 'poker', 'Neon sign': 'neon',
    'Robot pal': 'robot', 'Arcade machine': 'arcade', 'Fountain': 'fountain', 'The safe': 'safe', 'Teleporter': 'teleporter', 'Hologram': 'hologram', 'Treasure chest': 'chest', 'Golden boss': 'statue', 'Getaway car': 'car', 'Pine': 'pine', 'Tall pine': 'tallpine', 'Sprout': 'sprout', 'Wide bush': 'widebush'};
  /* null = yours to use. {p} = that many coins. {q, n} = the prize of that quest */
  const lock = (w, name) => { w = w || {}; if (w.pk && w.pk.u && w.pk.u[name]) return null;
    if (Object.prototype.hasOwnProperty.call(Q, name)) { const q = QUESTS[Q[name]]; return q[1](w) ? null : {q: Q[name], n: q[0]}; }
    if (!Object.prototype.hasOwnProperty.call(P, name)) return null;
    for (const s in SETS) if (name.startsWith(s) && name !== 'Candy stripes' && own(w, SETS[s])) return null;
    if (w.dec && DEC[name] && w.dec[DEC[name]]) return null; return {p: P[name]}; };
  return {LOT, ROOM, P, Q, QUESTS, lock};
})();
if (typeof module !== 'undefined') module.exports = PARKSHOP;

},
'./photo.js': function (module, exports, require, global, Buffer, self) {
// PHOTOS ON THE WALL (1 Jan 2027). Chris: "add a feature where people can put a custom photo on their wall and it can be viewed like how you view notes from quests. they can put it anywhere on their
// walls in the cabins or the parkville house", "it can be either a canvas or a picture frame".
//   w.ph = { id: 's' }         your photos and the shape each was cut to (s square, w wide, t tall). A photo is free, 20 at most, and can hang in as many places as you like
//   photos/{uid}/{id} = { t }  the small ones that hang on the wall, for the three sizes: a few dots each, PNGs
//   photobig/{uid}/{id}        the real one, a JPEG. The phone drew it again before it was sent, so nothing of the file it came from (where, when, which phone) is in it
// Nobody can read either of them from the database (no rule for them = shut). They come through here, and only to somebody in the same world as their owner.
//   photoAdd {t: [small, medium, large], b, k}    photoDel {id}    photoSee {wid, l: [[uid, id]...]} the small ones    photoBig {wid, u, id}
// How it hangs is said where it hangs: a photo on a cabin's wall is '#uid:id:sf2' (shape, then f wood g gold c canvas p poster, then its size) in the list of decorations (decorSave, index.js); in a Parkville house it is part of the name of its blocks (island/photos.js).
const PHOTO = { max: 20, small: 16000, big: 420000, side: 64 };
module.exports = ({ tx, bad, db }) => {
  const ID = /^[-\w]{5,40}$/, UID = /^\w{4,128}$/;
  // may they look at each other's walls? Both of them have to be in that world
  const near = async (uid, wid, L) => { const o = L.filter(u => u !== uid); if (!o.length) return new Set([uid]); wid = String(wid || ''); if (!/^[-\w]{5,40}$/.test(wid)) return new Set([uid]);
    const m = (await db.ref('worlds/' + wid + '/members').get()).val() || {}; return new Set([uid, ...(m[uid] ? o.filter(u => m[u]) : [])]); };
  const raw = (s, head, max) => { s = String(s || ''); if (!s.startsWith(head) || s.length > max || !/^[A-Za-z0-9+/]+=*$/.test(s.slice(head.length))) bad('That photo is too big.'); return Buffer.from(s.slice(head.length), 'base64'); };
  return {
    async photoAdd(uid, d) {
      const k = String(d.k || ''); if (!/^[swt]$/.test(k) || !Array.isArray(d.t) || d.t.length !== 3) bad('Bad photo.');
      for (const s of d.t) { const t = raw(s, 'data:image/png;base64,', PHOTO.small); if (t.length < 33 || t.readUInt32BE(0) !== 0x89504e47 || t.toString('ascii', 12, 16) !== 'IHDR') bad('That is not a photo.');
      const w = t.readUInt32BE(16), h = t.readUInt32BE(20); if (w < 8 || h < 8 || w > PHOTO.side || h > PHOTO.side) bad('Bad photo.'); }
      const b = raw(d.b, 'data:image/jpeg;base64,', PHOTO.big); if (b.length < 100 || ((b.readUInt32BE(0) >>> 8) !== 0xffd8ff)) bad('That is not a photo.');
      const id = db.ref('photos/' + uid).push().key;
      await tx(uid, q => { q.ph = q.ph || {}; if (Object.keys(q.ph).length >= PHOTO.max) bad('You have ' + PHOTO.max + ' photos. Delete one first.'); q.ph[id] = k; return {}; });
      try { await db.ref('photobig/' + uid + '/' + id).set(String(d.b)); await db.ref('photos/' + uid + '/' + id).set({ t: d.t.map(String), at: Date.now() }); }
      catch (e) { await tx(uid, q => { if (q.ph) delete q.ph[id]; return {}; }); await db.ref('photobig/' + uid + '/' + id).remove(); throw e; }
      return { id, k };
    },
    async photoDel(uid, d) { const id = String(d.id || ''); if (!ID.test(id)) bad('No such photo.'); await tx(uid, q => { if (q.ph) delete q.ph[id]; return {}; });
      await db.ref('photos/' + uid + '/' + id).remove(); await db.ref('photobig/' + uid + '/' + id).remove(); return { id }; },
    async photoSee(uid, d) { const L = (Array.isArray(d.l) ? d.l : []).slice(0, 60).filter(q => Array.isArray(q) && UID.test(String(q[0])) && ID.test(String(q[1]))).map(q => [String(q[0]), String(q[1])]), ok = await near(uid, d.wid, [...new Set(L.map(q => q[0]))]), t = {};
      await Promise.all(L.map(async ([u, i]) => { if (!ok.has(u)) return; const v = (await db.ref('photos/' + u + '/' + i + '/t').get()).val(); if (v) t[u + ':' + i] = v; })); return { t }; },
    async photoBig(uid, d) { const u = String(d.u || ''), i = String(d.id || ''); if (!UID.test(u) || !ID.test(i)) bad('No such photo.'); if (!(await near(uid, d.wid, [u])).has(u)) bad('You are not in that world.');
      const v = (await db.ref('photobig/' + u + '/' + i).get()).val(); if (!v) bad('That photo is gone.'); return { b: v }; },
  };
};

},
'./pirate.js': function (module, exports, require, global, Buffer, self) {
// THE PIRATE QUEST (1 Dec 2026, World Update 3, batch 2): the message in a bottle, Captain Blight, his broken ship, Amethyst Cay, the Crab King, the
// survivors. One quest a player, kept on the wallet and moved on ONLY here, one step at a time (the shape of functions/quest.js). The phone's side is pirate.js.
//   wallet.pq  = the step                                       the op that moves you ON TO that step
//     0  nothing yet
//     1  you hold the message in a bottle                       fland (index.js): fcast rolled the bottle on a Deep Ocean cast (1 in BOTTLE_ODDS while pq is 0)
//     2  met Captain Blight at Dead Calm Cove                   pqBlight
//     3  all four holes in his ship are patched                 pqPatch {i}   one hole a call; each takes PATCH_WOOD wood (kit.wood) in the same transaction
//     4  reached Amethyst Cay (the trap is sprung)              pqCay         also asked again every time the fight starts over: it restarts the clock below
//     5  the Crab King is beaten; you hold the Seeing Stone     pqCrab        refused under FIGHT_MIN ms after pqCay: a real fight takes longer
//     6  the survivors have told you about the stone            pqSurv
//     7  the stone is in the jewel rock; Blight's reveal seen     pqJewel       (batch 3, jewel.js) also records that his island's shape is known (pqx.isle)
//     8  Blight's old ship refitted for battle                    (batch 3: functions/naval.js)
//        (7 -> 8 also needs pqx.cove: pqCove, 4 Dec: back at Dead Calm Cove you find Blight gone; navPart refuses the refit before it)
//   wallet.pqx = { h: bits of the holes patched (1 | 2 | 4 | 8), t: when pqCay was last asked, isle: 1 once you know the shape of Blight's island,
//                  cove: 1 once you have been back to the cove and found him gone (pqCove) }
// An op asked for again after its step is done changes nothing and gives nothing; asked for too early it is refused.
// Hooked into index.js with ONE line after the sea's:   Object.assign(OPS, require('./pirate.js')({ tx, bad, flag }));
// BATCH 4 starts from pq 8 (naval.js moves 7 -> 8).
const HOLES = 4, PATCH_WOOD = 5;   // 20 wood in all (pirate.js shows the same numbers)
const FIGHT_MIN = 40000;           // ms
const BOTTLE_ODDS = 12;            // one deep cast in this many brings the bottle up, while the quest is not started (read by index.js fcast)
module.exports = ({ tx, bad, flag }) => {
  const step = w => (w.pq = Math.max(0, w.pq | 0));
  const extra = w => (w.pqx && typeof w.pqx === 'object' ? w.pqx : (w.pqx = {}));
  const move = (need, to) => (uid) => tx(uid, w => { const s = step(w); if (s < need) bad('Not yet.'); const got = s === need; if (got) w.pq = to; return { s: w.pq, got }; });
  return {
    pqBlight: move(1, 2),
    // one hole patched: the wood is taken and the hole marked in the same transaction; the fourth one moves the quest on
    pqPatch: (uid, d) => tx(uid, w => { const s = step(w), X = extra(w), i = (d && d.i) | 0; if (s < 2) bad('Not yet.'); if (i < 0 || i >= HOLES) bad('No such hole.');
      const K = w.kit = w.kit || {}; let got = false;
      if (s === 2 && !((X.h | 0) & (1 << i))) { if ((K.wood | 0) < PATCH_WOOD) bad('You need ' + PATCH_WOOD + ' wood.'); K.wood = (K.wood | 0) - PATCH_WOOD; X.h = (X.h | 0) | (1 << i); got = true;
        if (X.h === (1 << HOLES) - 1) w.pq = 3; }
      return { s: w.pq, h: w.pq >= 3 ? (1 << HOLES) - 1 : X.h | 0, wood: K.wood | 0, got }; }),
    pqCay: (uid) => tx(uid, w => { const s = step(w), X = extra(w); if (s < 3) bad('Not yet.'); const got = s === 3; if (got) w.pq = 4; if (w.pq === 4) X.t = Date.now(); return { s: w.pq, got }; }),
    pqCrab: (uid) => tx(uid, w => { const s = step(w), X = extra(w); if (s < 4) bad('Not yet.'); const got = s === 4;
      if (got) { if (Date.now() - (+X.t || 0) < FIGHT_MIN) bad('Too quick.'); w.pq = 5; }
      return { s: w.pq, got }; }).catch(async e => { if (e && e.message === 'Too quick.' && flag) await flag(uid, 'crab king beaten too fast'); throw e; }),
    pqSurv: move(5, 6),
    // the Seeing Stone set in the jewel rock and the vision of Blight seen (the cutscene plays on the phone; only the step is kept here)
    pqJewel: (uid) => tx(uid, w => { const s = step(w), X = extra(w); if (s < 6) bad('Not yet.'); const got = s === 6; if (got) { w.pq = 7; X.isle = 1; } return { s: w.pq, got }; }),
    // (4 Dec) back at Dead Calm Cove after the reveal: Blight is gone. Only at 7; asked again it changes nothing. The refit (functions/naval.js navPart) waits for it
    pqCove: (uid) => tx(uid, w => { const s = step(w), X = extra(w); if (s < 7) bad('Not yet.'); const got = s === 7 && !X.cove; if (got) X.cove = 1; return { s: w.pq, cove: X.cove || s >= 8 ? 1 : 0, got }; }),
  };
};
module.exports.BOTTLE_ODDS = BOTTLE_ODDS;

},
'./pqrewards.js': function (module, exports, require, global, Buffer, self) {
// THE PIRATE QUEST'S REWARDS (2 Dec 2026, World Update 3, batch 6). The phone's side is loot.js (the YOU GOT cards).
// Blight is beaten: functions/blight.js blWin sets wallet.pq = 14 and, IN THE SAME TRANSACTION, calls grant(w) from here. Nothing else gives these.
// Each one goes where the game's own system for that kind of thing already keeps it (the Glimmerkin's reward, functions/quest.js qking, is the model):
//   THE TITLE "Bane of Blight"   wallet.ti.blight = 1          the SETS titles (functions/keep.js): it shows in the Collection's TITLES row once yours,
//                                                              is worn with titleSet {id: 'blight'} and then rides on your leaderboard card (lb/{uid}/ti)
//   THE CAPTAIN'S CABIN          wallet.own.r_captain = 1      a room with its own hut, like the Temple (index.html ROOMS r_captain hut:'captain',
//                                                              CABIN_THEMES.captain; assets/rooms/captain.png, assets/cabins/captain.png)
//   THE GHOST PIRATE             wallet.own.ghostpirate = 1    an outfit (index.html SKINS 'Ghost Pirate', rarity secret, 3D: STACK.ghostpirate). Its power,
//                                                              HAUNT, is server-checked in functions/haunt.js (must own + wear it)
//   THE BABY KRAKEN (18 Dec)     wallet.pets.kraken = 1        a pet nobody can buy (not in functions/keep.js PETS, not in its eggs): pets.js draws it.
//                                                              It comes out at once if no pet of yours is out (wallet.pet)
//   THE BLACK TIDE (the ship)    nothing here: it is yours whenever pq >= 14 (functions/shipw.js)
//   (18 Dec 2026, his call) THE BRINEKIN TIDE LORD outfit is no longer given. Whoever got it before keeps it (wallet.own.brinekin is left alone).
// grant(w) is safe to call any number of times: it only ever sets the four to 1, and says which were new (got).
// pqLoot: the phone asks this once the cards are about to show (pq >= 14): it gives the four again if blWin somehow did not. Hooked into
//   index.js (optional, one line):   Object.assign(OPS, require('./pqrewards.js').ops({ tx, bad }));
// keep.js reads SETS from here (one line after its own SETS), so the title is one of the game's titles.
// THE GHOST CREW'S PAY (18 Dec 2026, his pick): once Blight is beaten your ghost crew brings CREW_C coins every day, for good.
//   crewPay   pq >= 14. wallet.crew = the day (Sydney, the game's own day: index.js dayKey) it was last paid; a new day pays CREW_C into wallet.c.
//             The same call hands whoever beat Blight BEFORE 18 Dec what the quest gives now: the pet (grant), and the rest of the bigger hoard
//             (wallet.hoard === 1 = opened when it held 30,000 + 25: TOP_C coins + TOP_CRY crystals more, then hoard = 2; functions/rot.js opens at 2).
//             Below 14 it gives nothing and says so quietly ({ crew: 0 }). Not in index.js EARN, so none of it is on the monthly leaderboard.
const TITLE = 'blight', CABIN = 'r_captain', GHOST = 'ghostpirate', PET = 'kraken';   // (3 Dec: the coins + crystals are BLIGHT'S HOARD, a chest in his workshop: functions/rot.js hoardOpen, not here)
const CREW_C = 500, TOP_C = 30000, TOP_CRY = 25;
const dayKey = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Australia/Sydney', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
const SETS = { blight: ['Bane of Blight', w => [w.ti && w.ti[TITLE] ? 1 : 0, 1]] };   // keep.js SETS shape: [the title, w => [have, of]]; 1 of 1 only once granted
function grant(w) {
  if (!w) return null;
  if (!w.own || typeof w.own !== 'object') w.own = {};
  if (!w.ti || typeof w.ti !== 'object') w.ti = {};
  if (!w.pets || typeof w.pets !== 'object') w.pets = {};
  const got = { title: !w.ti[TITLE], cabin: !w.own[CABIN], ghost: !w.own[GHOST], pet: !w.pets[PET] };
  w.ti[TITLE] = 1; w.own[CABIN] = 1; w.own[GHOST] = 1; w.pets[PET] = 1;
  if (got.pet && !w.pet) w.pet = PET;
  return got;
}
const ops = ({ tx, bad }) => ({
  pqLoot: (uid) => tx(uid, w => { if (!w) return null; if ((w.pq | 0) < 14) bad('Not yet.'); const got = grant(w); return { got, title: w.title || '' }; }),
  crewPay: (uid) => tx(uid, w => { if (!w) return null; if ((w.pq | 0) < 14) return { crew: 0 };
    const got = grant(w), K = (w.kit && typeof w.kit === 'object') ? w.kit : (w.kit = {}); let top = null, crew = 0;
    if (w.hoard === 1) { w.hoard = 2; w.c = (w.c | 0) + TOP_C; K.cry = (K.cry | 0) + TOP_CRY; top = { c: TOP_C, cry: TOP_CRY }; }
    const k = dayKey(); if (w.crew !== k) { w.crew = k; w.c = (w.c | 0) + CREW_C; crew = CREW_C; }
    return { pet: !!got.pet, top, crew, day: k, c: w.c | 0, cry: K.cry | 0 }; }),
});
module.exports = { grant, ops, SETS, TITLE, CABIN, GHOST, PET, CREW_C, TOP_C, TOP_CRY };

},
'./quest.js': function (module, exports, require, global, Buffer, self) {
// THE GLIMMERKIN (25 Nov 2026, his secret hunt): one quest a player, kept on the wallet and moved on ONLY here, one step at a time.
//   wallet: q = { s: step, moon, fang, hc, hearth, ember }   (batch 3: a 1 beside s for each Keystone you hold; hc = the Hearth stone, still cracked)
//   THE STEPS (s)                                             the op that moves you ON TO that step
//     0  nothing found yet
//     1  the crack on mine level 12 is broken open            qcrack   (you must be on level 12)
//     2  met Pip; you carry the Moon Snips                    qpip     (you must be on level 12)
//     3  Moonmoss cut in the Forgotten Forest                 qmoss    (asked from the forest: d.at = 107)
//     4  Pip is healed; you carry the torn map and Glow Bait  qheal    (you must be on level 12)
//     5  all four Keystones found (Moon, Fang, Hearth, Ember) the last of the four, in any order (all of them need step 4):
//          moon    fished up off the end of the lake's jetty      qmoon    (asked from the lake: d.at = 102)
//          fang    the firefly path in the forest's glade         qfang    (asked from the forest: d.at = 107)
//          hc      the Hearth stone, picked up CRACKED            qhcrack  (asked from the forest: d.at = 107)
//          hearth  the Blacksmith's forge mends it                qforge   (asked from the smithy: d.at = 104; you must hold hc)
//          ember   across the lava on mine level 11               qember   (you must be on level 11)
//     6  the temple is open                                   qopen    (asked from the temple's hollow: d.at = 108; the four stones set in the mural's order)
//     7  the King has thanked you; the reward is yours        qking    (asked from the throne hall: d.at = 109). That once it puts the three rewards in the wallet:
//          own.stag (the Forest Warden outfit, rarity Secret), own.r_temple (the Temple cabin: room and hut), dec.keystoneplaque (the wall plaque)
//        Nothing else anywhere gives these: no case, wheel, shop or stall (catalog.json: rar 'secret', decor quest).
//   THE KING'S THANKS (7 Dec 2026, his ask: "give everyone thats completed and will complete the Pip quest 2000 coins. give them a pop up notification
//        next time they load into the world"): THANKS coins, once ever, flag q.r2k: 1 = paid, the pop-up not seen yet; 2 = seen.
//          qking        a new finisher is paid in the same write as the step
//          qthanks      the phone asks once on load when s >= 7 and there is no r2k: an old finisher is paid (the server decides; again = nothing)
//          qthanksSeen  the pop-up was shown: 1 -> 2, so it never shows twice (on any phone)
//        Not on the monthly leaderboard (neither op is in index.js EARN).
// An op asked for again after its step is done changes nothing and gives nothing; asked for too early it is refused.
const MINE_BOTTOM = 12;   // MR.levels in functions/mine.js
const FOREST = 107;       // the Forgotten Forest's place in the game (forest.js: 100 + its spot in HALLS)
const LAKE = 102, SMITHY = 104, EMBER_LV = 11;   // the lake (index.html), the Blacksmith's (south.js), the lava level the Ember stone is on
const HOLLOW = 108;       // the hollow the temple stands in (temple.js: the place after the forest)
const THRONE = 109;       // the throne hall inside the temple (temple.js: the place after the hollow)
const REWARD = { own: ['stag', 'r_temple'], dec: ['keystoneplaque'] };   // what the King gives: an outfit and a cabin (wallet.own), a decoration (wallet.dec)
const STONES = ['moon', 'fang', 'hearth', 'ember'];
const THANKS = 2000;      // the King's thanks in coins (7 Dec 2026, his number)
const MR = require('./mine.js').MR, PATCHES = 3;   // how many patches of moss the forest has (forest.js F_MOSS, assets/forest/layout.json)
module.exports = ({ tx, bad }) => {
  const patch = d => { const i = d && d.i; return Number.isInteger(i) && i >= 0 && i < PATCHES ? i : -1; }, grown = Q => Q.mt && typeof Q.mt === 'object' ? Q.mt : (Q.mt = {});
  const quest = w => { const Q = w.q && typeof w.q === 'object' ? w.q : (w.q = { s: 0 }); Q.s = Math.max(0, Q.s | 0); return Q; };
  const atBottom = w => { if (!w.mine || (w.mine.lv | 0) !== MINE_BOTTOM) bad('You are not there.'); };
  // batch 3, one Keystone: the place is checked first, then the order (nothing before Pip is mended, and whatever else that stone needs);
  // the flag is set once (got), and the fourth one held moves the hunt on to step 5. k = what you hold now, for the game to draw
  const stone = (flag, here, need) => (uid, d) => tx(uid, w => { const Q = quest(w); if (!here(w, d || {})) bad('You are not there.'); if (Q.s < 4 || (need && !Q[need])) bad('Not yet.');
    const got = !Q[flag] && !(flag === 'hc' && Q.hearth); if (got) Q[flag] = 1; if (Q.s === 4 && STONES.every(k => Q[k])) Q.s = 5;
    return { s: Q.s, got, k: { moon: Q.moon ? 1 : 0, fang: Q.fang ? 1 : 0, hc: Q.hc ? 1 : 0, hearth: Q.hearth ? 1 : 0, ember: Q.ember ? 1 : 0 } }; });
  const at = n => (w, d) => (d.at | 0) === n;
  return {
    qcrack: (uid) => tx(uid, w => { const Q = quest(w); atBottom(w); if (Q.s < 1) Q.s = 1; return { s: Q.s }; }),
    // Pip's first talk is over: he hands you the Moon Snips, once
    qpip: (uid) => tx(uid, w => { const Q = quest(w); atBottom(w); if (Q.s < 1) bad('Not yet.'); const got = Q.s === 1; if (got) Q.s = 2; return { s: Q.s, got }; }),
    // Moonmoss, cut with the snips. Where you stand in the town and its places is not on the wallet (it lives in the lobby), so the game
    // says which place it asks from; what is really checked here is the order: no snips, no moss
    qmoss: (uid, d) => tx(uid, w => { const Q = quest(w); if (((d && d.at) | 0) !== FOREST) bad('You are not there.'); if (Q.s < 2) bad('Not yet.'); const got = Q.s === 2; if (got) { Q.s = 3; const i = patch(d); if (i >= 0) grown(Q)['p' + i] = Date.now(); } return { s: Q.s, got, mt: Q.mt || null }; }),
    // MOONMOSS FOR THE MOONSTEEL PICKAXE (29 Dec 2026, Chris: "the moonmoss should be collected in the forgotten forest not in the mines"): the same patches, with the same snips, once
    // Pip has had his. Each patch grows back on its own as slowly as an ore in the mine did, and gives as much. q.mt = { p0: when it was cut, ... }
    fmoss: (uid, d) => tx(uid, w => { const Q = quest(w); if (((d && d.at) | 0) !== FOREST) bad('You are not there.'); if (Q.s < 3) bad('Not yet.'); const i = patch(d); if (i < 0) bad('No moss there.');
      const T = grown(Q), t = Date.now(); if (t - (+T['p' + i] || 0) < MR.oreRegrowMs - 1500) bad('It has not grown back yet.'); T['p' + i] = t; const K = w.kit = w.kit || {}, O = K.or && typeof K.or === 'object' ? K.or : (K.or = {}), n = Math.random() < .3 ? 2 : 1;
      O.moss = (O.moss | 0) + n; return { s: Q.s, mt: T, or: { id: 'moss', n, have: O.moss } }; }),
    // back down to Pip with the moss: he is mended, and hands over the torn map and the Glow Bait, once
    qheal: (uid) => tx(uid, w => { const Q = quest(w); atBottom(w); if (Q.s < 3) bad('Not yet.'); const got = Q.s === 3; if (got) Q.s = 4; return { s: Q.s, got }; }),
    // THE FOUR KEYSTONES. Like the moss, the lake, the forest and the smithy are not on the wallet: the game says where it asks from
    qmoon: stone('moon', at(LAKE)),
    qfang: stone('fang', at(FOREST)),
    qhcrack: stone('hc', at(FOREST)),            // the Hearth stone as you find it: cracked. Not one of the four until it is mended
    qforge: stone('hearth', at(SMITHY), 'hc'),   // no cracked stone, nothing for the forge to mend
    qember: stone('ember', w => !!w.mine && (w.mine.lv | 0) === EMBER_LV),
    // batch 4, THE TEMPLE: the four stones are set on the altar in the mural's order (the game plays that out; the order is no secret worth guarding,
    // it is carved on the mural). What is checked here is the hunt's own order: no doors before all four stones are held. Once open, open for good
    qopen: (uid, d) => tx(uid, w => { const Q = quest(w); if (((d && d.at) | 0) !== HOLLOW) bad('You are not there.'); if (Q.s < 5) bad('Not yet.'); const got = Q.s === 5; if (got) Q.s = 6; return { s: Q.s, got }; }),
    // batch 5, THE REWARD: the King's last line is put away. Asked from the throne hall, never before the doors are open; the step moves 6 -> 7 once, and only
    // that once are the three things put in the wallet (in the same transaction as the step, so they can never be given twice or half given)
    qking: (uid, d) => tx(uid, w => { const Q = quest(w); if (((d && d.at) | 0) !== THRONE) bad('You are not there.'); if (Q.s < 6) bad('Not yet.'); const got = Q.s === 6;
      if (got) { Q.s = 7; for (const id of REWARD.own) w.own[id] = 1; w.dec = w.dec || {}; for (const id of REWARD.dec) w.dec[id] = (w.dec[id] || 0) + 1; }
      let paid = 0; if (Q.s >= 7 && !Q.r2k) { w.c = (w.c | 0) + THANKS; Q.r2k = 1; paid = THANKS; }   // the King's thanks, once ever
      return { s: Q.s, got, paid }; }),
    // THE KING'S THANKS for those who finished before 7 Dec 2026 (and anyone the step above somehow missed): asked once on load, paid once ever
    qthanks: (uid) => tx(uid, w => { const Q = quest(w); let paid = 0; if (Q.s >= 7 && !Q.r2k) { w.c = (w.c | 0) + THANKS; Q.r2k = 1; paid = THANKS; }
      return { paid, show: Q.r2k === 1 ? 1 : 0, amt: THANKS }; }),
    qthanksSeen: (uid) => tx(uid, w => { const Q = quest(w); if (Q.r2k === 1) Q.r2k = 2; return { r2k: Q.r2k | 0 }; }),
  };
};

},
'./race.js': function (module, exports, require, global, Buffer, self) {
// THE RACE TRACK IS GONE (2 Jan 2027, his call: "we're going to completely remove the racetrack"). What is left is the money for what people bought there.
//   wallet.kit.race = { own: { paint: { p0: 1, p3: 1 }, wheels: {...}, exhaust, spoiler, engine }, set, best }   (as it was: p0 came free)
// op raceback: pays back the full price of every car part they own and takes kit.race away. Once for each wallet (wallet.rb = 1): asking again gives { back: 0 }.
// The phone asks it once after loading when kit.race is there (glowwood.js).
// Hooked into index.js with one line after the OPS table. PRICE = what each part cost, part 0 first.
const PRICE = {
  paint: [0, 150, 150, 150, 200, 200, 250, 250, 300, 900],
  wheels: [0, 300, 700, 1500],
  exhaust: [0, 250, 600, 1200],
  spoiler: [0, 200, 650, 1400],
  engine: [0, 500, 1200, 2500],
};
const worth = R => { let n = 0; const own = R && typeof R === 'object' && R.own && typeof R.own === 'object' ? R.own : {};
  for (const c of Object.keys(PRICE)) PRICE[c].forEach((p, i) => { if (own[c] && typeof own[c] === 'object' && own[c]['p' + i]) n += p; }); return n; };
module.exports = ({ tx }) => ({
  raceback: uid => tx(uid, w => { const K = w.kit || {}, back = w.rb ? 0 : worth(K.race); if (!K.race) return { back: 0 }; delete K.race; w.rb = 1; w.c = (w.c | 0) + back; return { back }; }),
});
Object.assign(module.exports, { PRICE, worth });

},
'./reef.js': function (module, exports, require, global, Buffer, self) {
// WRECK REEF AND THE GHOST CREW (2 Dec 2026, World Update 3, batch 5). The phone's side is reef.js. Solo: every player has their own.
// The quest step is wallet.pq. At pq 11 (The Reckoning launched) three things are needed before the fog, from three islands, in any order:
//   wallet.b5 = { ghost, lantern, map }  (each 1 when won). This file sets ghost; Brinekin Deep sets lantern, Smuggler's Cove map. Whichever op sets the
//   LAST of the three moves pq 11 -> 12 in the same transaction.
//   wallet.reef = { it: { capt: 1, ... } a lost thing you have picked up, fr: { capt: 1, ... } a ghost you have freed (handed it back) }
//   reefItem {k}   pick up a ghost's lost thing on the reef (from pq 11). Asked again: nothing changes.
//   reefFree {k}   hand it back: that ghost is freed. Needs the thing.
//   reefCrew       all four freed: THE GHOST CREW joins (b5.ghost = 1), and pq 11 -> 12 if the lantern and the map are in too.
// Hooked into index.js with ONE line after kraken's:   Object.assign(OPS, require('./reef.js')({ tx, bad }));
// THE SAME KEYS LIVE IN reef.js (RF_K): change both.
const K = ['capt', 'deck', 'nav', 'bosun'];
const B5 = ['ghost', 'lantern', 'map'];
const REEF_MIN = 30000;   // (4 Dec) ms from the first reefItem (wallet.reef.t0) before the crew can join: four ghosts found and handed back take longer
module.exports = ({ tx, bad, flag }) => {
  const reef = w => { const R = w.reef = w.reef && typeof w.reef === 'object' ? w.reef : {}; R.it = R.it && typeof R.it === 'object' ? R.it : {}; R.fr = R.fr && typeof R.fr === 'object' ? R.fr : {}; return R; };
  const key = d => { const k = d && d.k; if (!K.includes(k)) bad('No such thing.'); return k; };
  return {
    reefItem: (uid, d) => tx(uid, w => { if ((w.pq | 0) < 11) bad('Not yet.'); const k = key(d), R = reef(w); if (!R.t0) R.t0 = Date.now(); if (!R.fr[k]) R.it[k] = 1; return { it: R.it, fr: R.fr }; }),
    reefFree: (uid, d) => tx(uid, w => { if ((w.pq | 0) < 11) bad('Not yet.'); const k = key(d), R = reef(w); if (!R.it[k] && !R.fr[k]) bad('You have not found it.');
      R.fr[k] = 1; delete R.it[k]; return { it: R.it, fr: R.fr }; }),
    reefCrew: (uid) => tx(uid, w => { if ((w.pq | 0) < 11) bad('Not yet.'); const R = reef(w); if (!K.every(k => R.fr[k])) bad('Not yet.');
      const b = w.b5 = w.b5 && typeof w.b5 === 'object' ? w.b5 : {}; if (!b.ghost && Date.now() - (+R.t0 || 0) < REEF_MIN) bad('Too quick.'); b.ghost = 1;
      if ((w.pq | 0) === 11 && B5.every(k => b[k])) w.pq = 12;
      return { s: w.pq | 0, b5: b }; }).catch(async e => { if (e && e.message === 'Too quick.' && flag) await flag(uid, 'ghost crew too fast'); throw e; }),
  };
};
module.exports.KEYS = K;

},
'./rot.js': function (module, exports, require, global, Buffer, self) {
// ROT ISLAND (2 Dec 2026, World Update 3, batch 6): Captain Blight's lair, past the fog. The phone's side is rot.js; the boss is blight.js.
//   wallet.rot = { a: when you first set foot on Rot Island }
//   rotArrive   pq >= 13: you stepped ashore (asked again it changes nothing; first = the first time ever). The island being found is sea.js's seaIsle.
//   wallet.hoard = 2 once BLIGHT'S HOARD is opened (3 Dec 2026). (18 Dec: it holds twice as much now. 1 = opened when it held 30,000 + 25: functions/pqrewards.js
//   crewPay gives those players the rest and makes it 2)
//   hoardOpen   pq >= 14 (Blight beaten), once ever: his chest in the workshop pays HOARD_C coins (w.c) and HOARD_CRY crystals (kit.cry). Returns the new
//               totals so the phone repaints both. Not in index.js EARN, so it is not on the monthly leaderboard. THE SAME NUMBERS LIVE IN rot.js (HO_C, HO_CRY).
// Hooked into index.js with ONE line:   Object.assign(OPS, require('./rot.js')({ tx, bad }));
const HOARD_C = 60000, HOARD_CRY = 50;   // (18 Dec 2026, his call: was 30,000 + 25, the quest costs far more than that)
module.exports = ({ tx, bad }) => ({
  rotArrive: (uid) => tx(uid, w => { if (!w) return null; if ((w.pq | 0) < 13) bad('Not yet.');
    const R = (w.rot && typeof w.rot === 'object') ? w.rot : (w.rot = {}), first = !R.a; if (first) R.a = Date.now();
    return { first, s: w.pq | 0 }; }),
  hoardOpen: (uid) => tx(uid, w => { if (!w) return null; if ((w.pq | 0) < 14) bad('Not yet.'); if (w.hoard) bad('Already opened.');
    const K = (w.kit && typeof w.kit === 'object') ? w.kit : (w.kit = {}); w.hoard = 2; w.c = (w.c | 0) + HOARD_C; K.cry = (K.cry | 0) + HOARD_CRY;
    return { c: w.c, cry: K.cry, hoard: 2 }; }),
});

},
'./sea.js': function (module, exports, require, global, Buffer, self) {
// THE DEEP OCEAN (1 Dec 2026, World Update 3): the islands you have found and their buried chests. The phone's side is sea.js.
//   wallet.sea = { isl: { cay: 1, rock: 1 }, ch: { cay: 1 } }     isl = islands you have set foot on, ch = chests you have dug up
// Hooked into index.js with ONE line after the OPS table:   Object.assign(OPS, require('./sea.js')({ tx, bad }));
// THE SAME ISLAND IDS LIVE IN assets/sea/sea.json (tools/make_sea.py ISLES): add an island in both.
const ISLES = { cay: 1, rock: 1, cove: 0, amethyst: 0, key: 0, reef: 0, smug: 0, deep: 0, rot: 0 };   // (2 Dec: Castaway Key, kraken.js; Wreck Reef, reef.js: no chests)
//   // 1 = a chest is buried there. (batch 2: Dead Calm Cove and Amethyst Cay, assets/pirate/pirate.json: no chests)
const C = require('./catalog.json');
const CHEST = 500;   // coins in a buried chest: once per island per player (sea.js CHEST_COINS only shows it)
module.exports = ({ tx, bad }) => {
  const sea = w => { const S = w.sea = w.sea || {}; S.isl = S.isl || {}; S.ch = S.ch || {}; return S; };
  const isle = d => { const id = String((d && d.id) || ''); if (!Object.prototype.hasOwnProperty.call(ISLES, id)) bad('No such island.'); return id; };
  return {
    // you landed on an island: first = true the first time (the phone plays NEW ISLAND UNLOCKED). Pays nothing, so there is nothing to cheat for.
    seaIsle: (uid, d) => tx(uid, w => { const S = sea(w), id = isle(d), first = !S.isl[id]; S.isl[id] = 1; return { first, isl: S.isl }; }),
    // the chest buried on an island you have found: once
    seaChest: (uid, d) => tx(uid, w => { const S = sea(w), id = isle(d); if (!ISLES[id]) bad('No chest there.'); if (!C.rods.some(r => r.deep && w.kit && w.kit.rods && w.kit.rods[r.id])) bad('You need a Titanium Rod.');   /* (4 Dec) the sea is reached only with a deep rod */ if (!S.isl[id]) bad('You have not found that island.'); if (S.ch[id]) bad('That chest is empty.');
      S.ch[id] = 1; w.c = (w.c | 0) + CHEST; return { got: CHEST, c: w.c }; }),
  };
};

},
'./shipw.js': function (module, exports, require, global, Buffer, self) {
// THE BLACK TIDE (2 Dec 2026, World Update 3, batch 6): Captain Blight's flagship, yours once he is beaten (wallet.pq >= 14). The phone's side is shipw.js.
//   wallet.shipw = { pick: 'tide' | 'reck' }   which of your two ships Pete keeps at Castaway Key's big berth (the other: The Black Tide at Rot Island's
//                                              dock, The Reckoning in his yard). Not set: The Black Tide at Rot Island's dock, The Reckoning at the Key.
//   swPick {k}   pq >= 14 only: k = 'tide' or 'reck'. (10 Dec) k = 'dead' too: The Dead Letter at the Key's berth, only for an account that
//                won "You're Next" the Help way (wallet.yn.p === 'help' && wallet.yn.w); then The Reckoning is in the yard and The Black Tide at Rot Island.
// The ship itself needs nothing stored: it is yours whenever pq >= 14.
// Hooked into index.js with ONE line:   Object.assign(OPS, require('./shipw.js')({ tx, bad }));
module.exports = ({ tx, bad }) => ({
  swPick: (uid, d) => tx(uid, w => { if (!w) return null; if ((w.pq | 0) < 14) bad('Not yet.');
    const k = d && d.k; if (k === 'dead') { const Y = w.yn; if (!(Y && Y.p === 'help' && Y.w)) bad('No such ship.'); } else if (k !== 'tide' && k !== 'reck') bad('No such ship.');
    const S = (w.shipw && typeof w.shipw === 'object') ? w.shipw : (w.shipw = {}); S.pick = k; return { pick: k }; }),
});

},
'./smug.js': function (module, exports, require, global, Buffer, self) {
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

},
'./wild.js': function (module, exports, require, global, Buffer, self) {
// CREATURE PARTS (31 Dec 2026, his ask: "some creatures drop items like a creature eye, creature skull, etc"). What the small creatures of the mine, the big ones of the deep levels and the creatures of the
// Forgotten Forest leave behind. THE SAME TABLE IS IN wild.js on the phone (PARTS): change both.
//   kit.pt = { id: how many }. In the backpack a part takes room like stone does, 32 to a slot (functions/inv.js: STACK 'pt_' + id), and is dropped, picked up and destroyed by the backpack's own ops.
//   worth: what Oriel pays for one (functions/mystic.js, oriel.js)
// THE PHONE ONLY SAYS "I killed one of these, here" (op wkill {k, wd, loc, x, y}). Everything else is decided here: can that kind live there, was it not too quick, has today's top been reached, and WHAT it leaves. A kill that
//   does not count is no error, it just leaves nothing. What it leaves lies on the ground like anything dropped from the backpack (wallet.drop, 10 minutes, only you see it) and is picked up with invPick.
//   wallet.wk = { d: the day, n: { kind: kills that counted today }, g: how far ahead of the clock the kills are, s: when the Old Stump last fell }
const PARTS = {
  shell: { name: 'Pebble Shell', rar: 'common', worth: 50 }, wing: { name: 'Bat Wing', rar: 'common', worth: 50 }, silk: { name: 'Pale Silk', rar: 'common', worth: 50 },
  eye: { name: 'Creature Eye', rar: 'rare', worth: 200 }, fang: { name: 'Worm Fang', rar: 'rare', worth: 200 }, core: { name: 'Stone Heart', rar: 'rare', worth: 200 },
  spore: { name: 'Glow Spore', rar: 'common', worth: 50 }, dust: { name: 'Moon Dust', rar: 'common', worth: 50 }, thorn: { name: 'Thorn Claw', rar: 'common', worth: 50 },
  cap: { name: 'Glowcap', rar: 'common', worth: 25 },   // from the Glowwood (wood.js)
  bone: { name: 'Old Bone', rar: 'common', worth: 50 }, gland: { name: 'Acid Gland', rar: 'rare', worth: 200 },
  skull: { name: 'Creature Skull', rar: 'very rare', worth: 1500 }, heart: { name: 'Forest Heart', rar: 'very rare', worth: 1500 }, mooneye: { name: 'Moon Eye', rar: 'super rare', worth: 6000 },
};
const FOREST = 107, MINE = 105;   // the places' numbers in the game (forest.js FOREST, south.js MINE)
const MOON = .003;                // the Moon Eye: any creature of the forest
// lv: the levels of the mine it lives on (none: the forest). top: how many kills a day can leave something. leaves: [part, chance]: one kill leaves one thing at most
const KINDS = {
  mite: { lv: [5, 8], top: 60, leaves: [['shell', .2]] }, bat: { lv: [7, 12], top: 60, leaves: [['wing', .2]] }, hatch: { lv: [10, 15], top: 60, leaves: [['silk', .2]] },
  skel: { lv: [8, 20], top: 60, leaves: [['bone', .22], ['skull', .025]] }, spit: { lv: [11, 20], top: 60, leaves: [['gland', .13]] },   // (2 Jan 2027) the Old Miner and the Acid Toad: a longer fight, so a little more often
  crawl: { lv: [16, 20], top: 60, leaves: [['eye', .1], ['skull', .02]] }, worm: { lv: [16, 20], top: 60, leaves: [['fang', .15]] }, guard: { lv: [16, 20], top: 60, leaves: [['core', .15]] },
  hound: { top: 40, leaves: [['thorn', .2], ['eye', .1], ['skull', .02]] }, spore: { top: 40, leaves: [['spore', .25]] }, moth: { top: 40, leaves: [['dust', .25]] },
  stump: { top: 8, gap: 100000, leaves: [['heart', .12]], else: [['thorn', 'spore'], 2, 4] },   // a big fight always gives something
};
const PACE = 900, BURST = 3, DROPS = 40;   // one kill every .9 s, three may come at once (one swing can fell two) | no more than this lie on the ground
// what one kill leaves: null or [part, how many]
function roll(k, r = Math.random) {
  const K = KINDS[k]; let u = r(); if (!K.lv) { if (u < MOON) return ['mooneye', 1]; u -= MOON; }
  for (const [id, p] of K.leaves) { if (u < p) return [id, 1]; u -= p; }
  if (!K.else) return null; const [L, a, b] = K.else; return [L[Math.floor(r() * L.length)], a + Math.floor(r() * (b - a + 1))];
}
const num = (v, lo, hi) => { const n = Math.round(+v); return v != null && Number.isFinite(n) ? Math.max(lo, Math.min(hi, n)) : null; };
module.exports = ({ tx, dayKey }) => ({
  wkill: (uid, d) => tx(uid, w => {
    d = d || {}; const k = String(d.k || ''), K = Object.prototype.hasOwnProperty.call(KINDS, k) ? KINDS[k] : null, now = Date.now(), x = num(d.x, -20000, 20000), y = num(d.y, -20000, 20000), loc = d.loc | 0; if (!K || x == null || y == null) return {};
    if (K.lv) { const M = w.mine, lv = M && M.v === 2 ? M.lv | 0 : 0; if (loc !== MINE || lv < K.lv[0] || lv > K.lv[1]) return {}; } else if (loc !== FOREST || !(w.q && (w.q.s | 0) >= 2)) return {};
    const day = dayKey(), S = w.wk && typeof w.wk === 'object' && w.wk.d === day ? w.wk : (w.wk = { d: day, n: {}, g: 0, s: (w.wk && +w.wk.s) || 0 }); if (!S.n || typeof S.n !== 'object') S.n = {};
    const g = Math.max(+S.g || 0, now); if (g - now > PACE * (BURST - 1)) return {}; if (K.gap && now - (+S.s || 0) < K.gap) return {}; if ((S.n[k] | 0) >= K.top) return {};
    S.g = g + PACE; S.n[k] = (S.n[k] | 0) + 1; if (K.gap) S.s = now;
    const got = roll(k); if (!got) return {}; const D = w.drop && typeof w.drop === 'object' ? w.drop : (w.drop = {}); if (Object.keys(D).length >= DROPS) return {};
    let id; do id = 'd' + now.toString(36) + Math.floor(Math.random() * 2176782336).toString(36).padStart(6, '0'); while (D[id]);
    const q = D[id] = { k: 'pt_' + got[0], n: got[1], wd: String(d.wd || '').replace(/[^-\w]/g, '').slice(0, 40), loc, x, y, t: now }; return { id, drop: q };
  }),
});
Object.assign(module.exports, { PARTS, KINDS, MOON, roll });

},
'./wood.js': function (module, exports, require, global, Buffer, self) {
// THE GLOWWOOD (2 Jan 2027, his ask: "maybe it's a looting area"). Ten things in the wood can be searched, each once a day for every player. The phone's side is glowwood.js.
// THE PHONE ONLY SAYS "I search number i, here" (op wood {i, wd, x, y}). Whether it may, and WHAT is in it, is decided here.
//   coins go straight into the purse. Wood, stone and creature parts lie on the ground at your feet like anything dropped from the backpack (wallet.drop, 10 minutes, only you see them) and are picked up with invPick,
//   so a full backpack loses nothing.
//   wallet.gw = { d: the day, m: which were searched today (bit i), t: when the last one was }
// WHAT IT IS WORTH: with wood at 10, stone at 7.5 and common parts at about 30, a whole round is 300 to 500 coins (tools/test_wood.js works it out).
const { PARTS } = require('./wild.js');   // the Glowcap ('cap') is a creature part like the others; without its line in that table a Glow Spore comes instead
const WOOD = 106;                         // the place's number (glowwood.js): the old race track's
const PACE = 900, DROPS = 40;             // no two in less than .9 s | no more than this lie on the ground
// one row for each: [how likely, what, fewest, most]. c = coins, 'part' = one of COMMON
const C = (a, b, p) => [p, 'c', a, b], COMMON = ['spore', 'dust', 'thorn', 'bone'];
const SPOTS = [
  /* 0 the hollow stump   */ [[40, 'pt_cap', 1, 2], [24, 'wood', 2, 4], [20, 'part', 1, 1], C(20, 45, 13), [3, 'pt_eye', 1, 1]],
  /* 1 the split log      */ [[62, 'wood', 3, 6], [22, 'pt_cap', 1, 2], [14, 'part', 1, 1], [2, 'pt_eye', 1, 1]],
  /* 2 the nest           */ [C(30, 65, 55), [22, 'part', 1, 1], [17, 'stone', 2, 4], [6, 'pt_eye', 1, 1]],
  /* 3 the mossy chest    */ [C(60, 110, 70), [14, 'pt_cap', 2, 3], [10, 'part', 1, 2], [6, 'pt_eye', 1, 1]],
  /* 4 the tipped crate   */ [[38, 'stone', 3, 6], [38, 'wood', 3, 5], C(20, 45, 24)],
  /* 5 the old rucksack   */ [C(25, 60, 46), [22, 'part', 1, 1], [18, 'pt_cap', 1, 2], [14, 'wood', 2, 4]],
  /* 6 the camp's tin     */ [C(30, 70, 66), [16, 'stone', 2, 4], [16, 'pt_cap', 1, 1], [2, 'pt_eye', 1, 1]],
  /* 7 the wicker basket  */ [[66, 'pt_cap', 1, 3], [20, 'part', 1, 1], [14, 'wood', 1, 3]],
  /* 8 the car's boot     */ [C(35, 80, 46), [38, 'stone', 3, 6], [16, 'wood', 2, 4]],
  /* 9 under the roots    */ [[34, 'pt_cap', 1, 2], [26, 'part', 1, 1], C(20, 50, 24), [12, 'stone', 2, 4], [4, 'pt_eye', 1, 1]],
];
function roll(i, r = Math.random) { const L = SPOTS[i]; let u = r() * L.reduce((a, q) => a + q[0], 0), q = L[L.length - 1]; for (const e of L) { if (u < e[0]) { q = e; break; } u -= e[0]; }
  let k = q[1]; if (k === 'part') k = 'pt_' + COMMON[Math.floor(r() * COMMON.length)]; if (k.startsWith('pt_') && !PARTS[k.slice(3)]) k = 'pt_spore'; return [k, q[2] + Math.floor(r() * (q[3] - q[2] + 1))]; }
const num = (v, lo, hi) => { const n = Math.round(+v); return v != null && Number.isFinite(n) ? Math.max(lo, Math.min(hi, n)) : null; };
module.exports = ({ tx, bad, dayKey }) => ({
  wood: (uid, d) => tx(uid, w => {
    d = d || {}; const i = Number.isInteger(d.i) ? d.i : -1, x = num(d.x, 0, 800), y = num(d.y, 0, 1024), now = Date.now(), day = dayKey(); if (i < 0 || i >= SPOTS.length || x == null || y == null) bad('There is nothing there.');
    const G = w.gw && typeof w.gw === 'object' && w.gw.d === day ? w.gw : (w.gw = { d: day, m: 0, t: 0 });
    if (G.m >> i & 1) bad('You have searched this today.'); if (now - (+G.t || 0) < PACE && now >= (+G.t || 0)) bad('Too quick.');
    const D = w.drop && typeof w.drop === 'object' ? w.drop : {}; if (Object.keys(D).length >= DROPS) bad('Too much on the ground already. Pick some up first.');
    G.m |= 1 << i; G.t = now; const [k, n] = roll(i); if (k === 'c') { w.c = (w.c | 0) + n; return { k: 'coins', n, gw: { d: day, m: G.m } }; }
    w.drop = D; let id; do id = 'd' + now.toString(36) + Math.floor(Math.random() * 2176782336).toString(36).padStart(6, '0'); while (D[id]);
    const q = D[id] = { k, n, wd: String(d.wd || '').replace(/[^-\w]/g, '').slice(0, 40), loc: WOOD, x, y, t: now }; return { k, n, id, drop: q, gw: { d: day, m: G.m } };
  }),
});
Object.assign(module.exports, { WOOD, SPOTS, roll });

},
'./yn.js': function (module, exports, require, global, Buffer, self) {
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

},
};
