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
