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
