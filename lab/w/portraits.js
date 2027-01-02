/* THE BIG TALK PORTRAITS: everybody who talks and every outfit of the player, 40x40 art pixels, clear background, three frames each: still, blink, talk.
   Made by tools/make_portraits.py, which also writes the two lists below and copies this file to island/. Load it before talkface.js.
     PORTR.has(key)            true when this speaker has a portrait ('me' has none here: use me())
     PORTR.draw(key, frame)    a new 40x40 canvas, or null (no such speaker, or the sheet is not in yet)
     PORTR.me(skinId, frame)   the same for the player in an outfit ('redcap', 'santa', ...)
     PORTR.draw(key, frame, mood), PORTR.me(skinId, frame, mood)   the face acting: mood 'sad' | 'cry' | 'happy' | 'shock' | 'angry', frame 0 or 1 (loop the two).
                               null while the mood sheet is not in, for a mood there is no art for ('soft') and for a face without moods: show the plain one then
     PORTR.hasMood(key, mood)  true when there is such art, loaded or not; an outfit's key is 'me-' + its id. Without a mood: has it any
     PORTR.warm()              fetches the two mood sheets now (else on the first mood asked for, or 5 s after the plain ones are in); a promise like ready
     PORTR.ready               a promise: true when both plain sheets are in, false if one never came; it never throws
     PORTR.order, .outfits     the speaker keys and the outfit ids
   frame without a mood: 0 'still' (default), 1 'blink', 2 'talk'. Show it at 80x80 css px with image-rendering: pixelated. */
window.PORTR = (() => {
  const S = 40, COLS = 12, FR = {still: 0, blink: 1, talk: 2}, MOOD = {sad: 0, cry: 2, happy: 4, shock: 6, angry: 8},
    order = /* order */'mabel gus wren otis nell barnaby pia bram odette hank saffi vesper jory edna dale ruth toby willa aldous oriel barkeep cole walt silas finn agent worker student gardener jogger dad grandpa nora omar kim ava mad tidy june joe smith pip pipw quarter cook oldminer hoarder king blight rot mon pqs1 pqs2 pqs3 sm_isla sm_burly sm_hood sm_barkeep pete koral crabking crabrot capt deck nav bosun digger postman lily bride miner driver oldwoman fisherman schoolboy nurse baker farmer'.split(' '), outfits = /* outfits */'alfa bape batman beanie brinekin brownhair curly farmer ferrari fisher ghostpirate godfather golf matias ponytail postman raincoat redcap santa sheik stag ufo'.split(' '),
    noMood = new Set(/* no mood */'driver'.split(' ')),
    url = p => p + '?v=' + (typeof av === 'function' ? av(p) : typeof VER_ !== 'undefined' ? VER_ : 1),
    sheet = (file, list) => {
      const o = {im: null, at: new Map(list.map((k, i) => [k, i])), rows: Math.ceil(list.length / COLS)};
      o.ready = new Promise(done => { const go = n => { const im = new Image(); im.onload = () => { o.im = im; done(true); }; im.onerror = () => n < 3 ? setTimeout(go, 700 * n, n + 1) : done(false); im.src = url(file); }; go(1); });
      return o;
    },
    all = sheet('assets/ui/portraits.png', order), mine = sheet('assets/ui/portraits-me.png', outfits),
    cut = (o, i, f, c) => {   // onto c if there is one: a mood is only the dots that differ from the still
      if (!c) { c = document.createElement('canvas'); c.width = c.height = S; }
      c.getContext('2d').drawImage(o.im, i % COLS * S, (f * o.rows + (i / COLS | 0)) * S, S, S, 0, 0, S, S); return c;
    },
    get = (o, key, frame) => { const i = o.at.get(key), f = FR[frame] ?? (frame | 0); return i === undefined || !o.im || f < 0 || f > 2 ? null : cut(o, i, f); },
    warm = () => (acts ||= {all: sheet('assets/ui/portraits-mood.png', order), mine: sheet('assets/ui/portraits-me-mood.png', outfits)}, Promise.all([acts.all.ready, acts.mine.ready]).then(r => r.every(Boolean))),
    hasMood = (key, mood) => (all.at.has(key) || String(key).startsWith('me-') && mine.at.has(key.slice(3))) && !noMood.has(key) && (mood === undefined || Object.hasOwn(MOOD, mood)),
    act = (which, key, frame, mood) => {
      if (!hasMood(which === 'mine' ? 'me-' + key : key, mood)) return null;
      warm(); const o = acts[which]; const c = o.im && get(which === 'mine' ? mine : all, key, 0); return c ? cut(o, o.at.get(key), MOOD[mood] + (frame & 1), c) : null;
    },
    ready = Promise.all([all.ready, mine.ready]).then(r => r.every(Boolean));
  let acts = null;
  ready.then(() => setTimeout(warm, 5000));
  return {has: key => all.at.has(key), draw: (key, frame, mood) => mood ? act('all', key, frame, mood) : get(all, key, frame), me: (id, frame, mood) => mood ? act('mine', id, frame, mood) : get(mine, id, frame), hasMood, warm, ready, order, outfits};
})();
