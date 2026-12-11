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
