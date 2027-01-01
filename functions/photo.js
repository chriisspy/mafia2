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
