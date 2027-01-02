/* THE ARMORY'S PEOPLE (31 Dec 2026, his ask: "we will need a bowyer and armorer"). Willa Ashby makes the bows in the left bay, Aldous Finch has the swords and the suits in the middle one; the Blacksmith
   is his own (mine.js). They walk between a few places of theirs and really work there: she shaves a stave, looks along an arrow, tries a bow; he polishes a breastplate, taps a rivet, admires a shield.
   Come near and they look up. Talk to them, or press the round hand at their counter (or tap what hangs on their wall): they say something, then their shop opens (ARMS.open, arms.js).
   Art: tools/make_armory_folk.py. Faces: talkface.js, portraits.js. The room: w3arms.js, w3rooms.js.
   HOW IT HOOKS IN: one line in the boot chain (armoryfolkLoad). Wraps drawScene while you are in the Armory, and the town frame; two spots go into the hall's own list. */
(() => {
  if (typeof SMITHY === 'undefined') return;
  const NEAR = 40, QUIET = 150e3;   /* how near is near; at the counter they only talk again after this long */
  const lsG = k => { try { return LABSTORE.getItem(k); } catch (e) { return null; } }, lsS = (k, v) => { try { LABSTORE.setItem(k, v); } catch (e) {} };
  const dirFrom = (dx, dy) => Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : (dy < 0 ? 'back' : 'front'), kit = k => { try { return GOLD.kit[k] | 0; } catch (e) { return 0; } };
  const T = {talk: null, cool: 0, want: null, last: 0, was: false};
  /* go: where they stand, which way they look, how long, what they do there (a row of frames, ms a frame); 0 long = only a corner to walk round. shop: the counter's front, and where you stand at it */
  const ROW = {shave: [[0, 1, 2, 2, 3], 210], sight: [[0, 0, 1, 2, 2, 2, 3, 3, 2, 2, 1, 0], 420], bow: [[0, 0, 0, 1, 2, 2, 2, 2, 3, 3, 0, 0], 260], polish: [[0, 1, 2, 3], 190], rivet: [[0, 0, 1, 2, 3, 0, 1, 2, 3, 0, 0, 0], 130], shield: [[0, 0, 1, 2, 2, 2, 2, 3, 3, 3, 2, 1], 460]};
  const N = [
    {id: 'willa', who: 'bowyer', at: [110, 166], hit: [76, 124, 144, 160], own: 'bw', go: [[110, 131, 'front', 9], [122, 130, 'right', 10, 'sight'], [96, 95, 'back', 4], [104, 108, 'left', 9, 'bow'], [72, 128, 'front', 0], [72, 157, 'left', 0], [31, 157, 'right', 17, 'shave'], [72, 157, 'back', 0], [72, 128, 'front', 3]],
      first: ['Mind the shavings. They get in your boots and move in.', 'Willa Ashby. I make the bows.', 'The man with the shiny neck over there is Aldous. Let him talk. It saves time.'],
      life: [['That yew by the wall grew on a cliff.', '{soft}Four hundred years of wind. It knows how to bend.'], ['Oak is stubborn. Ash is honest.', 'Never trust a willow. Lovely hair, no spine.'], ['You do not pull a bow. You ask it.', '*Then* you pull it.'], ['Aldous wants me to polish the bows.', '{angry}*Polish* them.'],
        ['The Blacksmith hums when he thinks nobody can hear.', 'It is always the same four notes.'], ['I have had this stave for three winters.', 'It is not ready. I told it there is no hurry.'], ['An arrow goes where you look.', 'So look at the thing you want to hit. You would be surprised.'], ['A boy asked me for a bow that never misses.', '{happy}I told him to stand closer.'],
        ['There are straw men out in the yard.', 'Shoot those. They do not hold a grudge.'], ['Moss silver sings a little when you bend it.', 'I have not told the Blacksmith. He would want to hum along.']],
      had: [['Let me see that string. ...Good.', '{happy}You have been looking after it. It told me.'], ['How is the bow?', 'Do not leave it by a fire. You would not like that either.']]},
    {id: 'aldous', who: 'armorer', at: [234, 163], hit: [198, 118, 270, 158], own: 'sw', go: [[234, 126, 'front', 9], [226, 100, 'right', 11, 'shield'], [190, 95, 'back', 4], [234, 126, 'front', 6], [274, 126, 'front', 0], [274, 144, 'right', 16, 'polish'], [274, 144, 'right', 10, 'rivet'], [274, 126, 'left', 0]],
      first: ['Do not touch the plate. ...Fine. Touch it. But wipe it after.', 'Aldous Finch, armorer. Swords and suits.', 'Miss Ashby does the bows. She will tell you about a tree. Be patient with her, as I am.'],
      life: [['Look in that breastplate. What do you see?', '{happy}Exactly. *Quality*.'], ['A fellow went down the mine last week with no vest on.', '{sad}He came back up with no eyebrows.'], ['I polish this collar every morning.', 'And at noon. And once more if the light is good.'], ['{shock}Is that a *scratch*?', '...No. A hair. Thank heavens.'],
        ['Miss Ashby gets shavings on my floor.', '{angry}I have found them *inside a helmet*.'], ['The Blacksmith makes a thing strong. I make it handsome.', 'He says that is not a job. He has never owned a mirror.'], ['Swing from the shoulder, not the wrist.', 'And stand up straight. Somebody may be looking.'], ['{soft}I count my customers when they go out.', 'Then I count them when they come back in. I like that part better.'],
        ['The straw fellows in the yard are for practice.', 'I dust them on Fridays. Nobody asked me to.'], ['Kingstone. It cuts like gossip.', 'I have made exactly one. I look at it before bed.']],
      had: [['{shock}What have you *done* to that edge?', 'Give it here. ...There. Off you go.'], ['You carry it well.', 'You could carry it a little higher.']]},
  ].map((p, i) => ({...p, skin: 'arm_' + p.id, ok: false, k: 0, x: p.go[0][0], y: p.go[0][1], dir: 'front', walk: false, until: 0, look: 0, rest: 0, f: -1, said: [], hot: 0, box: null, scr: null, e: {i: 9400 + i, npc: true, phase: i * 1.9}}));
  /* (2 Jan 2027, his ask: "make it so you actually talk to the blacksmith while he's standing there at his table like the armour and bow people. if he's busy working it cuts straight to the gold smelt/pick menus") The Blacksmith's words.
     Himself, his work and where he stands are mine.js (smithNow): here he only talks, and only while he stands at his counter */
  const SMB = {id: 'smith', who: 'smith', at: SMH.spots[0].stand, x: SMITH_AT[0], y: SMITH_AT[1], ok: true, hot: 0, said: [], hold: 0, own: 'pick', pg: 'gold',
    first: ['Hm. New face. Good arms.', 'I am the Blacksmith. I had a name. It melted.', 'Bring me gold from the mine and I make it coins. Bring me coins and I make you a pickaxe.', '{happy}It is a good arrangement. Gold first.'],
    life: [['Hear that?', '{soft}The fire is in a good mood today.'], ['Gold is soft. Steel is stubborn.', 'People are mostly gold.'], ['Aldous says I should own a mirror.', '{angry}I have a *bucket*.'], ['Hot things look the same as cold things.', '{sad}I have learned this eleven times.'],
      ['Somebody hums in here at night.', 'Four notes. Very good, actually.'], ['If the rock does not break, hit it again.', 'If it *still* does not break, buy a pickaxe. From me.'], ['The deep ones hit back now.', 'Stop swinging when they pull back. Step away. *Then* swing.'], ['{shock}Did you touch the anvil?', '...Nobody touches the anvil.'],
      ['Willa talks to wood.', 'Ridiculous. {happy}Iron is a much better listener.'], ['My beard caught fire once.', '{soft}Best light I ever worked by.'], ['Kingstone bites, you know.', 'Hit a thing just right and the green grows *over* it. Then you have a statue.'], ['Ember never really goes out.', 'I keep that hammer in the water. It *hisses* at me.']],
    had: [['Show me the pickaxe.', '{happy}Look at those dents. You have been *working*.'], ['How is my pickaxe?', 'It is yours. I know. But how is it?']],
    done: [['{happy}There you are. Your gold is done.', 'Still warm. Count it if you like. I did.'], ['Your coins are ready.', 'I only dropped one. I found it again.']]};
  const smHome = () => { try { return !(window.KEYS && KEYS.mend) && !!smithNow().home; } catch (e) { return false; } }, smReady = () => { try { return !!smithNow().ready; } catch (e) { return false; } };
  const inArm = () => { const m = WL.me; return !!m && scene === scenes.town && m.loc === SMITHY; }, in3 = () => !!(window.P3 && P3.on());

  window.armoryfolkLoad = async () => { let J = null; try { J = await (await fetch('assets/npc/armory.json?v=' + av('assets/npc/armory.json'))).json(); } catch (e) { return; }
    await Promise.all(N.map(async p => { const m = J[p.id]; try { await load('npc/arm-' + p.id, 'assets/npc/armory-' + p.id + '.png'); } catch (e) { return; } const im = IMG['npc/arm-' + p.id]; if (!m || !im || !im.width) return;
      const cut = k => { const r = m[k], c = mk(r[2], r[3]); c.getContext('2d').drawImage(im, r[0], r[1], r[2], r[3], 0, 0, r[2], r[3]); return c; }, S = {front: makeDir(cut('front')), back: makeDir(cut('back'), false, []), right: makeDir(cut('right')), left: makeDir(cut('left')), poses: {}};
      for (const k of Object.keys(m)) if (!S[k]) S.poses[k.replace(/^(shave|sight|bow|polish|rivet|shield)_(left|right)_/, 'chop_$2_$1')] = {img: cut(k), ax: m[k][4]};   /* their work goes by the game's own pose for a job: chop, with a step of its own */
      SP[p.skin] = S; p.ok = true; })); };

  /* ---------- their day ---------- */
  const at3 = (p, dx, dz, h) => [p.x + dx, p.y + dz, h];
  function work(p, j, now) { const [row, ms] = ROW[j], t = Math.floor((now - p.t0) / ms) % row.length, f = row[t]; if (f === p.f) return f; const was = p.f; p.f = f;
    if (!in3()) { if (j === 'rivet' && f === 2) sfx('ar_tink'); return f; } const s = p.dir === 'left' ? -1 : 1;
    if (j === 'shave' && f === 2) for (let i = 0; i < 2; i++) P3.part(...at3(p, s * 12, 6, 14), {abs: 0, vx: s * (4 + Math.random() * 10), vz: 6 + Math.random() * 8, vy: 14 + Math.random() * 10, g: 90, l: .7, s: Math.random() < .5 ? 2 : 1, c: Math.random() < .5 ? [246, 222, 170] : [228, 190, 124]});
    if (j === 'rivet' && f === 2) { sfx('ar_tink'); for (let i = 0; i < 3; i++) P3.part(...at3(p, s * 13, 5, 15), {vx: (Math.random() - .5) * 40, vz: Math.random() * 26, vy: 20 + Math.random() * 22, g: 190, l: .3, s: 1, em: 1, c: [255, 224, 130]}); }
    if (j === 'polish' && f === 0 && Math.random() < .35) P3.part(...at3(p, s * (12 + Math.random() * 6), 6, 17), {vy: 2, l: .45, f: .2, s: 2, em: 1, c: [255, 252, 232]});
    if (j === 'bow' && f === 3 && was === 2) sfx('ar_twang');
    return f; }
  function step(p, dt, now) { const m = WL.me, near = Math.hypot(m.x - p.x, m.y - p.y) < NEAR + 8, talk = T.talk && T.talk.p === p;
    if (!p.t0) p.t0 = now; if (talk || p.hold > now) { p.walk = false; p.job = null; p.f = -1; if (m) p.dir = dirFrom(m.x - p.x, m.y - p.y); p.until = Math.max(p.until, now + 1500); return; }
    const g = p.go[p.k], d = Math.hypot(g[0] - p.x, g[1] - p.y);
    if (d > .5) { const s = Math.min(d, 24 * dt); p.dir = dirFrom(g[0] - p.x, g[1] - p.y); p.x += (g[0] - p.x) / d * s; p.y += (g[1] - p.y) / d * s; p.walk = true; p.job = null; p.f = -1; p.t0 = now; p.until = now + g[3] * 1000; window.FOLK_MOVE = now; return; }
    p.x = g[0]; p.y = g[1]; p.walk = false;
    if (near && !p.rest) { p.look = now + 2600; p.rest = 1; } else if (!near && now > p.look) p.rest = 0;   /* you come up: they look at you a moment, then go on */
    if (now < p.look) { p.dir = dirFrom(m.x - p.x, m.y - p.y); p.job = null; p.f = -1; p.t0 = now; return; }
    p.dir = g[2]; p.job = g[4] || null; if (now > p.until && !(near && !g[4] && g[3])) { p.k = (p.k + 1) % p.go.length; p.t0 = now; } }
  function drawOf(p, now) { const o = {e: p.e, p, name: p.skin, dir: p.dir, x: p.x, y: p.y, t: now, phase: p.e.phase, walk: p.walk}; if (p.job) { o.pose = 'chop'; o.step = p.job + work(p, p.job, now); } return o; }
  { const ds = drawScene; drawScene = function (people, occ, img, objs) {
      if (!people || occ || !inArm()) { T.was = false; return ds.call(this, people, occ, img, objs); }
      const now = performance.now(), dt = T.was ? Math.min(.1, (now - T.last) / 1000) : 0; T.last = now; T.was = true; let mine = [];
      try { for (const p of N) if (p.ok) { step(p, dt, now); mine.push(drawOf(p, now)); } people = people.concat(mine); } catch (e) { console.warn('armoryfolk', e); mine = []; }
      const r = ds.call(this, people, occ, img, objs); for (const p of N) p.box = null; if (r) for (const o of mine) { o.p.box = r.get(o) || null; r.delete(o); } return r; }; }

  /* ---------- talking, and the shop after it ---------- */
  function pick(p) { const n = +lsG('m2_af_n_' + p.id) || 0; lsS('m2_af_n_' + p.id, String(n + 1)); if (!n) return p.first; const L = p === SMB && smReady() ? p.done : p.life.concat((p === SMB ? GOLD.pick > 0 : kit(p.own)) ? p.had : []), c = L.filter(q => !p.said.includes(q)), o = c[Math.floor(Math.random() * c.length)] || L[0]; p.said.push(o); while (p.said.length > Math.max(0, L.length - 3)) p.said.shift(); return o; }
  const shop = p => { try { if (window.ARMS && ARMS.open) ARMS.open(p.who, p.pg); } catch (e) { console.warn('armory shop', e); } };
  const line = () => { const K = T.talk; try { sfx('pip'); } catch (e) {} sayLine(K.L[K.i], K.p.id); };
  function talk(p, sh) { const m = WL.me; if (T.talk || performance.now() < T.cool || document.querySelector('.modal.on') || !inArm() || m.ko || !p.ok) return; m.path = []; m.todo = null; m.walk = false; T.want = null;
    if (!m.seat) { m.dir = dirFrom(p.x - m.x, p.y - m.y); try { netMove(); } catch (e) {} } p.hot = performance.now(); T.talk = {p, L: pick(p), i: 0, sh}; line(); }
  function end(open) { const K = T.talk; if (!K) return; T.talk = null; T.cool = performance.now() + 400; K.p.hold = performance.now() + 900; try { sayOff(); } catch (e) {} if (open && K.sh) shop(K.p); }
  function next() { const K = T.talk; if (!K) return; if (typeof sayTyping === 'function' && sayTyping()) { sayFinish(); return; } if (++K.i < K.L.length) { line(); return; } end(true); }
  /* at the counter: something to say if it has been a while, else straight to the shop */
  function counter(p) { if (!p.ok || p === SMB && !smHome()) { shop(p); return; } if (!(+lsG('m2_af_n_' + p.id)) || performance.now() - p.hot > QUIET || !p.hot || p === SMB && smReady() && SMB.rd !== GOLD.job) { if (p === SMB) SMB.rd = smReady() ? GOLD.job : null; talk(p, true); } else shop(p); }   /* (and once when your coins are ready) */
  const atCounter = (p, m) => Math.abs(m.x - p.at[0]) < 34 && m.y > p.at[1] - 8 && m.y < p.at[1] + 16;
  const nearest = () => { const m = WL.me; let best = null, bd = NEAR; for (const p of [...N, SMB]) { if (!p.ok || p === SMB && !smHome()) continue; if (atCounter(p, m)) return p; const d = Math.hypot(p.x - m.x, p.y - m.y); if (d < bd) { bd = d; best = p; } } return best; };
  function go(p) { const m = WL.me; if (Math.hypot(p.x - m.x, p.y - m.y) < NEAR || atCounter(p, m)) { talk(p, true); return; } T.want = p; let q = p.y < p.at[1] - 20 && m.y > p.at[1] - 12 ? p.at : [p.x + (m.x < p.x ? -20 : 20), p.y + 6]; try { q = nearOk(SMITHY, q[0], q[1]); } catch (e) {} wlGo(m, q[0], q[1], () => { if (T.want === p) talk(p, true); }); }
  SMH.spots.forEach(s => { s.use = () => { SMB.pg = s.k === 'picks' ? 'pk' : 'gold'; counter(SMB); }; });   /* his counter: the gold page; the pickaxes on his wall: theirs */
  SMH.spots.push(...N.map(p => ({k: p.who, hit: p.hit, stand: p.at, dir: 'back', use: () => counter(p)})));
  cv.addEventListener('pointerdown', e => { if (!inArm() || WL.fading || document.querySelector('.modal.on')) return; if (T.talk) { e.stopImmediatePropagation(); next(); return; }
    const r = cv.getBoundingClientRect(), px = e.clientX - r.left, py = e.clientY - r.top, u = S / DPR; let best = null, bd = 1e9;
    for (const p of N) { const q = p.scr; if (!q) continue; const dx = Math.abs(q.x - px), dy = Math.abs(q.y + 15 * u - py); if (dx < 13 * u && dy < 18 * u && dx + dy < bd) { bd = dx + dy; best = p; } }
    if (best && !WL.me.ko) { e.stopImmediatePropagation(); WL.sel = null; try { wlMenu(); } catch (x) {} go(best); } }, true);
  const btn = rndBtn('afBtn', 'chat', 'Talk');
  btn.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); if (T.talk) { next(); return; } const p = inArm() && nearest(); if (p === SMB) p.pg = 'gold'; if (p) atCounter(p, WL.me) ? counter(p) : talk(p, true); });
  function tick() { const m = WL.me, K = T.talk, on = inArm(); for (const p of N) { const h = on && p.box; p.scr = h ? {x: (h.cx - (cam.fx || 0)) * S / DPR, y: (h.top - (cam.fy || 0)) * S / DPR} : null; }
    if (K && (!on || K.p === SMB && !smHome() || Math.hypot(K.p.x - m.x, K.p.y - m.y) > 110 || m.ko)) end();
    const show = on && !m.ko && !(typeof KEYS !== 'undefined' && KEYS.mend) && !document.querySelector('.modal.on') && (!!K || !!nearest()); if (btn.classList.contains('on') !== show) btn.classList.toggle('on', show); if (!show) return;
    if (!btn.style.getPropertyValue('--pb')) { const v = $('#punchBtn').style.getPropertyValue('--pb'); if (v) btn.style.setProperty('--pb', v); }
    const pb = $('#punchBtn'); if (pb && getComputedStyle(pb).display !== 'none') { const b = parseFloat(pb.style.bottom || getComputedStyle(pb).bottom); if (b === b) btn.style.bottom = (b + 94) + 'px'; } }
  { const fr = scenes.town.frame; scenes.town.frame = function (dt, t) { const r = fr.call(this, dt, t); try { tick(); } catch (e) {} return r; }; }
  setInterval(() => { if (!inArm()) { T.was = false; if (btn.classList.contains('on')) btn.classList.remove('on'); if (T.talk) end(); } }, 400);

  /* two small sounds of their own, quiet: the rivet and the bowstring (made in the browser, like the other small ones of the game) */
  const tone = (f0, f1, len, vol, type) => { const c = sndCtx(), o = c.createOscillator(), g = c.createGain(), t = c.currentTime; o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + len); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0004, t + len); o.connect(g); g.connect(SND.out); o.start(t); o.stop(t + len); };
  const far = p => { const m = WL.me, d = m ? Math.hypot(m.x - p.x, m.y - p.y) : 0; return Math.max(0, 1 - d / 190); };
  if (!SFX.ar_tink) SFX.ar_tink = () => { const v = far(N[1]); if (v > .05) { tone(2300, 1900, .11, .028 * v, 'triangle'); tone(3650, 3300, .07, .012 * v, 'sine'); } };
  if (!SFX.ar_twang) SFX.ar_twang = () => { const v = far(N[0]); if (v > .05) { tone(230, 150, .22, .035 * v, 'triangle'); tone(460, 330, .12, .012 * v, 'sawtooth'); } };

  /* the lab: armoryLab() says where they are; armoryLab('willa', 4) sends her to her fourth place */
  window.armoryLab = (id, k) => { const p = N.find(q => q.id === id); if (p && k != null) { p.k = k; p.x = p.go[k][0]; p.y = p.go[k][1]; p.t0 = p.until = 0; p.until = performance.now() + p.go[k][3] * 1000; } return N.map(p => ({id: p.id, ok: p.ok, x: Math.round(p.x), y: Math.round(p.y), dir: p.dir, job: p.job, talk: !!(T.talk && T.talk.p === p)})); };
})();
