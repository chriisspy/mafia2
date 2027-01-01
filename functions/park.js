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
//            w.madn: which ending they have had. The first one stopped at 12 and paid 5,000: those players go back to 11, see the real one, and get the difference (2); everybody else 1
const SHOP = require('./parkshop.js');
// the order in which blocks are given out. Any that nobody lives on can be bought; 12 to 21 are past the tunnel (29 Dec 2026)
const PR = { lot: SHOP.LOT, room: SHOP.ROOM, lots: [1, 5, 6, 7, 8, 9, 10, 11, 0, 2, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21], max: 60000 };
const FIND = { dog: 500, chest: 250, hoops: 100, phone: 50, gnome: 50, duck: 50 }, MAD = 14, MADC = 20000, MADW = 5000;   // (31 Dec 2026) MADC: what the very last step of the lake story gives, once (Chris: "instead of 60k coins lets do 20000. 60k must be an extremely difficult quest"), and June's clockwork duck. MADW: what the old last step gave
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
      w.mad = s; if (s >= 12 && !w.madn) w.madn = old ? 2 : 1;
      if (s === MAD) { const got = MADC - (w.madn === 2 ? MADW : 0); w.c = (w.c | 0) + got; w.pets = w.pets || {}; w.pets.duck = 1; if (!w.pet) w.pet = 'duck'; return { s, got }; } return { s };
    }),
    async pkSave(uid, d) { const up = {}, now = Date.now(); for (const k of ['o', 'i']) { const s = d[k]; if (s == null) continue; if (typeof s !== 'string' || s.length > PR.max || !/^[\x20-\x7e]+$/.test(s)) bad('That house is too big to keep.'); up[k] = s; up[k + 'a'] = now; }
      if (!Object.keys(up).length) bad('Nothing to keep.'); if (!(await pkOf(uid))) bad('You need a house first.'); await db.ref('parkhome/' + uid).update(up); return { at: now }; },
  };
};
module.exports.PR = PR;
