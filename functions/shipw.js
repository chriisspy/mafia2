// THE BLACK TIDE (2 Dec 2026, World Update 3, batch 6): Captain Blight's flagship, yours once he is beaten (wallet.pq >= 14). The phone's side is shipw.js.
//   wallet.shipw = { pick: 'tide' | 'reck' }   which of your two ships Pete keeps at Castaway Key's big berth (the other: The Black Tide at Rot Island's
//                                              dock, The Reckoning in his yard). Not set: The Black Tide at Rot Island's dock, The Reckoning at the Key.
//   swPick {k}   pq >= 14 only: k = 'tide' or 'reck'.
// The ship itself needs nothing stored: it is yours whenever pq >= 14.
// Hooked into index.js with ONE line:   Object.assign(OPS, require('./shipw.js')({ tx, bad }));
module.exports = ({ tx, bad }) => ({
  swPick: (uid, d) => tx(uid, w => { if (!w) return null; if ((w.pq | 0) < 14) bad('Not yet.');
    const k = d && d.k; if (k !== 'tide' && k !== 'reck') bad('No such ship.');
    const S = (w.shipw && typeof w.shipw === 'object') ? w.shipw : (w.shipw = {}); S.pick = k; return { pick: k }; }),
});
