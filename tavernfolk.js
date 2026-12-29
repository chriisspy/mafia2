/* THE TAVERN'S PEOPLE (11 Dec 2026, his ask: "make a new bartender character thats behind the tavern like the blacksmith" and
   "add NPCs in the tavern, more at night but a few during the day").
   Rudd the bartender (Walt the old man is his dad: his call, they look alike) stands behind the bar: the bar's own front is cut out of the room's picture and drawn over his legs, so he is
   really behind it (like the Blacksmith and his counter). The regulars sit on the stools: a few by day, more in the evening, the
   most at night (two of the Market's keepers come in once their stalls are shut). They walk in from the door and hop on a stool,
   and walk out again when their time is up. The two stools at the bar stay free: those are the players' (the beer).
   A stool with a regular on it is taken; a regular never comes in to a stool a player is on.
   Art: tools/make_npcs.py (barkeep, walt, silas, finn, cole), the same sheets as the town's people.
   HOW IT HOOKS IN: one line in the boot chain (tavernfolkLoad). Wraps drawScene while you are in the Tavern, wlSit, and the town frame. */
(() => {
  const TAV = 100, NEAR = 34, DOOR = [152, 204], HOP = .38, BAR = [8, 97, 111, 30];   /* the bar's front in the picture: x, y, w, h */
  const dirFrom = (dx, dy) => Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : (dy < 0 ? 'back' : 'front');
  const lsG = k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, lsS = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
  const T = {talk: null, cool: 0, want: null, last: 0, fake: null, was: false};
  /* when: 'day' = always there | 'eve' = from late afternoon | 'night' = once it is dark (the Market is shut by then) */
  const W = [
    {id: 'barkeep', keep: true, first: ["Rudd. This is my bar.", "Sit anywhere that isn't sticky."],
      life: [['You want to know why this town is odd?', 'Dad says it was odd before there was a town.', 'Lights in the mine. A gap in the trees. A lake nobody has found the bottom of.', 'Somebody looked at all that and said: yes, here.', 'I just pour the ale.'], ['Sailors come in off the deep seas and drink quiet.', 'The loud ones have never been past the big ship.', 'The quiet ones have.'], ['There is a mark cut under this bar. Older than the bar.', 'One word. "Crispy".', 'Dad says the man who built the town carved it himself.', 'I say somebody was hungry.'], ['I wipe this bar forty times a day.', "It has never once been clean."], ['That is my dad on the corner stool.', 'He ran this bar before me. He still checks my pours.'], ['Somebody paid in fish last week.', 'I took it. It was a good fish.'],
        ['Those barrels are older than the town.', "Don't tell the mayor. He'd want a plaque."], ['Quiet in the day. Loud at night.', 'I like both. Mostly the quiet.'], ['People tell a barman everything.', 'I forget most of it. That is the job.'], ['Dad says I pour too slow.', 'He has said it every day for twenty years.']]},
    {id: 'walt', when: 'day', seat: 6, first: ["Walt. I'm eighty-one.", "That's my boy behind the bar."],
      life: [['My grandfather helped raise the first roof here.', 'He said one man drew the whole town on a single sheet.', 'Every hut, every lamp, the square. Before a nail went in.', 'They asked his name. He laughed and said he was "crispy".', 'That is all anyone ever got out of him.'], ['People ask why strange things happen here.', 'They have it backwards.', 'The strange things were here first. The town came to them.', 'Grandad said the builder picked this spot on purpose.', '"Somewhere worth staying up for," he called it.'], ['When I was a boy the South was only a goat track.', 'Then the miners found something shining down the shaft.', 'Not gold. It looked back at them, they said.', 'The market went up the next year. Nobody talks about why.'], ['There was no bus when I was young.', 'There is no bus now, if you ask the mayor.', 'I hear it most nights. About twelve.'], ['This was all fields once.', 'Then it was a tavern. I prefer the tavern.'], ['My knees know when it will rain.', "They're wrong about half the time."], ['I had a beard like this at thirty.', 'It was brown then. Mostly.'],
        ['I ran this bar for forty years.', 'Now my boy runs it. He wipes too much.'], ['Rudd got my head and his mother\'s patience.', 'The moustache is his own fault.'], ['I come in for one.', "I've never once had one."], ['My wife said I talk too much.', 'She said it for fifty years. I miss it.']]},
    {id: 'finn', when: 'day', seat: 2, first: ["I'm Finn! I work the boats.", 'When they let me.'],
      life: [['Out past the big ship the water changes colour.', 'Green, then black, then a kind of purple.', 'The old hands stop singing when it goes purple.', 'I asked why. Silas said "manners".'], ['The captain keeps a chart with a hole burnt in the north of it.', 'I asked what was there.', 'He said "weather". He did not look up.'], ['I can tie nine knots.', 'Six of them hold.'], ['Silas says he fought a kraken.', 'Last week it was two krakens.'], ['I get seasick on the jetty.', "Don't tell the captain."],
        ['First pay I ever got, I spent in here.', 'The second one too.'], ['One day I will have my own boat.', 'A small one. With a roof.']]},
    {id: 'cole', when: 'day', at: [176, 106], dir: 'back', first: ['Cole.', 'Passing through. Been passing through a month.'],
      life: [['I have walked through a lot of towns.', 'This is the only one that feels like it is looking back.', 'Not unkind. Just awake.', 'Somebody built it to be looked at. You can tell.'], ['I came in by the west road. There is a gap in the trees there.', 'I do not stop for gaps in trees.', 'I walked faster. I am not ashamed of it.'], ['A man on the road told me this town was drawn before it was built.', 'By one fellow. He had a name for him.', '"Crispy", or near it. I thought he meant the weather.'], ['Long road behind me.', 'Longer one ahead. So I stopped here.'], ["I don't talk much.", 'This is me talking a lot.'], ['Good fire, this.', 'You can judge a town by its fire.'],
        ['My boots have seen every road there is.', 'They liked none of them.'], ['Nobody here asks where I am from.', 'I like that about the place.']]},
    {id: 'silas', when: 'eve', seat: 3, first: ["Name's Silas. Retired.", "From what, I don't say indoors."],
      life: [['You want to know what is out there? Sit.', 'East, there is a ring of old stones in the water. It glows at night.', 'The folk under it are older than boats.', 'They are polite. Be polite back.'], ['North, the fog does not move with the wind.', 'I saw a mast go into it straight and come out in pieces.', 'There is a thing in there with a long reach.', 'We do not say its name on a full stomach.'], ['I sailed under a captain once. A good one, then.', 'He started putting notes in bottles. Hundreds of them.', 'Ships came looking. Ships did not come back.', 'I left at the next port. I still check my bottles.'], ['There is a little purple island where the crabs line up.', 'In rows. Like soldiers.', 'I asked a man who they line up for.', 'He said "the King" and rowed away quick.'], ['Past the fog there is a rock shaped like a skull.', 'Nobody drew it on a chart. One year it was just there.', 'The fish near it come up wrong.', 'That is all I will say with the lamp this low.'], ['Blight.', 'There. I have said it once.', 'Do not ask me to say it twice.'], ['Lost the eye to a gull.', 'That is the true story. I tell a better one at sea.'], ['Land makes me dizzy.', 'It keeps so still.'], ['I had a ship. Then I had half a ship.', 'Now I have a stool.'],
        ['Never trust a calm sea or a cheap rope.', 'Or a man who whistles on deck.'], ['The ale here is honest.', 'It tastes bad and says so.'], ['The boy thinks I make it all up.', 'Only the parts with the kraken.']]},
    {id: 'hank', when: 'night', seat: 7, life: [['The stone I sell comes out of the same hill as the mine.', 'Some blocks hum when you stack them.', 'I sell those to Vesper. She never haggles for them.'], ['Shut the stall and came straight here.', 'My back picked the stool.'], ['Stone all day.', 'Ale weighs less.'], ['Walt tells me the same story every night.', 'It gets better. I let him.']]},
    {id: 'bram', when: 'night', seat: 9, life: [['Sea bait and lake bait are different things.', 'Lake fish want worms.', 'What lives out past the islands wants something bigger.', 'I do not stock that.'], ['Stall is shut. The smell came in with me.', 'Sorry about that.'], ['I come in to talk about something that is not bait.', 'Then I talk about bait.'], ['Rudd keeps a window open when I am in.', 'He says it is for the fire.']]},
  ];
  const PAIR = [['walt', 'hank'], ['finn', 'silas']];   /* sat at the same table: a little talk bubble goes between them */
  const N = W.map((w, i) => ({w, i, skin: 'npc_' + w.id, ok: false, x: DOOR[0], y: DOOR[1], dir: 'front', walk: false, st: w.keep ? 'in' : 'out', t: 0, path: null, said: [], hit: null, scr: null, hold: 0,
    e: {i: 9100 + i, npc: true, phase: i * 1.7}}));
  const by = id => N.find(p => p.w.id === id);
  const inTav = () => { const m = WL.me; return !!m && scene === scenes.town && m.loc === TAV; };
  const clock = () => { if (T.fake != null) return {f: T.fake, night: T.fake < .235 || T.fake > .82}; try { return gameClock(); } catch (e) { return {f: .5, night: false}; } };
  const wants = p => { const c = clock(), k = p.w.when; return k === 'day' || (k === 'eve' && (c.night || c.f >= .66)) || (k === 'night' && (c.night || c.f >= .8)); };
  /* (his note, 11 Dec: "make them sit in the actual stool": a player's sat feet land in front of a side stool, which suits the players' own sitting
     pictures; these people's sitting picture is the whole body, so it goes on the stool's own top) */
  const seatOf = p => { if (p.w.seat == null) return null; if (p.so) return p.so; const s = wlSeat('tv' + p.w.seat, p.e), q = TAV_SEATS[p.w.seat]; return p.so = Object.assign({}, s, {sit: [q.sx, q.sy + 4], hop: [q.sx, q.sy + 4], sortY: q.sy + 11}); };
  const taken = p => p.w.seat != null && wlAll().some(q => q.loc === TAV && q.seat && q.seat.k === 'tv' + p.w.seat);   /* a player is on their stool */
  const spotOf = p => { const s = seatOf(p); if (s) return s.stand; let q = p.w.at; try { if (!hallOk(TAV, q[0], q[1])) q = nearOk(TAV, q[0], q[1]); } catch (e) {} return q; };
  const along = (p, path, left) => { while (left > 0 && path.length) { const g = path[0], dd = Math.hypot(g[0] - p.x, g[1] - p.y); if (dd <= left) { p.x = g[0]; p.y = g[1]; left -= dd; path.shift(); } else { p.dir = dirFrom(g[0] - p.x, g[1] - p.y); p.x += (g[0] - p.x) / dd * left; p.y += (g[1] - p.y) / dd * left; left = 0; } } };
  const route = (ax, ay, bx, by2) => { let q = null; try { q = hallPath(TAV, ax, ay, bx, by2); } catch (e) {} return q && q.length ? q.slice() : [[bx, by2]]; };

  window.tavernfolkLoad = async () => {
    let J = null; try { J = await (await fetch('assets/npc/npcs.json?v=' + av('assets/npc/npcs.json'))).json(); } catch (e) { return; }
    await Promise.all(N.map(async p => { const m = J[p.w.id]; if (!m) return;
      if (!SP[p.skin]) { try { await load('npc/' + p.w.id, 'assets/npc/' + p.w.id + '.png'); } catch (e) { return; }
        const im = IMG['npc/' + p.w.id]; if (!im || !im.width) return;
        const cut = k => { const r = m[k], c = mk(r[2], r[3]); c.getContext('2d').drawImage(im, r[0], r[1], r[2], r[3], 0, 0, r[2], r[3]); return c; };
        const S = {front: makeDir(cut('front')), back: makeDir(cut('back'), false, []), right: makeDir(cut('right')), left: makeDir(cut('left'))};
        S.poses = {}; for (const k of Object.keys(m)) if (!S[k]) S.poses[k] = {img: cut(k), ax: m[k][4]};
        SP[p.skin] = S; }
      p.ok = true; }));
  };
  function barFront() { if (T.bar) return T.bar; const im = IMG['hall/tavern']; if (!im || !im.width) return null; const c = mk(BAR[2], BAR[3]); c.getContext('2d').drawImage(im, BAR[0], BAR[1], BAR[2], BAR[3], 0, 0, BAR[2], BAR[3]); return T.bar = c; }
  function bubble() { if (T.bub) return T.bub; const c = mk(11, 9), g = c.getContext('2d'); g.fillStyle = '#1a1430'; g.fillRect(1, 0, 9, 7); g.fillRect(0, 1, 11, 5); g.fillRect(3, 7, 3, 1); g.fillRect(3, 8, 2, 1);
    g.fillStyle = '#fff'; g.fillRect(1, 1, 9, 5); g.fillRect(3, 6, 2, 1); g.fillStyle = '#1a1430'; g.fillRect(3, 3, 1, 1); g.fillRect(5, 3, 1, 1); g.fillRect(7, 3, 1, 1); return T.bub = c; }

  /* ---------- the bartender: a slow round behind the bar ---------- */
  const RUDD = [[72, 102, 'front', 9], [52, 102, 'front', 6], [80, 89, 'back', 5], [93, 102, 'front', 7], [62, 89, 'back', 4]];
  function keep(p, dt, now) { if (p.k == null) { p.k = 0; p.x = RUDD[0][0]; p.y = RUDD[0][1]; p.until = now + RUDD[0][3] * 1000; }
    if (T.talk && T.talk.p === p) { p.walk = false; return; }
    const g = RUDD[p.k], d = Math.hypot(g[0] - p.x, g[1] - p.y);
    if (d > .5) { const s = Math.min(d, 22 * dt); p.dir = dirFrom(g[0] - p.x, g[1] - p.y); p.x += (g[0] - p.x) / d * s; p.y += (g[1] - p.y) / d * s; p.walk = true; p.until = now + g[3] * 1000; return; }
    p.x = g[0]; p.y = g[1]; p.walk = false; p.dir = g[2]; if (now > p.until) p.k = (p.k + 1) % RUDD.length; }

  /* ---------- the regulars: in from the door, onto a stool, out again ---------- */
  function guest(p, dt, snap) { const w = wants(p), talking = T.talk && T.talk.p === p;
    if (snap) { p.path = null; p.walk = false; if (w && !taken(p)) { const s = seatOf(p), q = s ? s.sit : spotOf(p); p.st = 'in'; p.x = q[0]; p.y = q[1]; p.dir = s ? s.din : p.w.dir || 'front'; } else p.st = 'out'; return; }
    if (p.st === 'out') { if (w && !taken(p)) { const q = spotOf(p); p.x = DOOR[0]; p.y = DOOR[1]; p.path = route(p.x, p.y, q[0], q[1]); p.st = 'come'; } return; }
    if (p.st === 'come') { along(p, p.path, 30 * dt); p.walk = true; if (!p.path.length) { p.walk = false; if (seatOf(p)) { if (taken(p)) { p.path = route(p.x, p.y, DOOR[0], DOOR[1]); p.st = 'go'; } else { p.st = 'hop'; p.t = 0; } } else { p.st = 'in'; p.dir = p.w.dir || 'front'; } } return; }
    if (p.st === 'hop') { p.t += dt; if (p.t >= HOP) { const s = seatOf(p); p.st = 'in'; p.x = s.sit[0]; p.y = s.sit[1]; p.dir = s.din; } return; }
    if (p.st === 'in') { if (!w && !talking && !p.hold) { const s = seatOf(p); if (s) { p.st = 'off'; p.t = 0; } else { p.path = route(p.x, p.y, DOOR[0], DOOR[1]); p.st = 'go'; } } return; }
    if (p.st === 'off') { p.t += dt; if (p.t >= HOP) { const s = seatOf(p); p.x = s.stand[0]; p.y = s.stand[1]; p.path = route(p.x, p.y, DOOR[0], DOOR[1]); p.st = 'go'; } return; }
    if (p.st === 'go') { along(p, p.path, 30 * dt); p.walk = true; if (!p.path.length) { p.walk = false; p.st = 'out'; } } }
  function step(dt, now) { const snap = !T.was; T.was = true;
    for (const p of N) { if (!p.ok) continue; if (p.hold && now > p.hold) p.hold = 0; if (p.w.keep) keep(p, dt, now); else guest(p, dt, snap); } }
  function drawOf(p, now) { const o = {e: p.e, p, name: p.skin, dir: p.dir, x: p.x, y: p.y, t: now, phase: p.e.phase, walk: p.walk}, s = seatOf(p);
    if (s && p.st === 'in') { o.x = s.sit[0]; o.y = s.sit[1]; o.pose = 'sit'; o.dir = s.din; o.sortY = s.sortY; o.noShadow = true; o.walk = false; }
    else if (s && (p.st === 'hop' || p.st === 'off')) { const k = Math.min(1, p.t / HOP), q = p.st === 'off' ? 1 - k : k, e = q * q * (3 - 2 * q), to = s.hop || s.sit;
      o.x = s.stand[0] + (to[0] - s.stand[0]) * e; o.y = s.stand[1] + (to[1] - s.stand[1]) * e; o.sortY = s.sortY; o.lift = Math.sin(k * Math.PI) * s.lift; o.walk = true; o.dir = p.st === 'off' ? s.dout : s.din; o.noShadow = true; }
    if (T.talk && T.talk.p === p && p.st === 'in') { const m = WL.me; if (m && Math.hypot(m.x - o.x, m.y - o.y) > 2) o.dir = dirFrom(m.x - o.x, m.y - o.y); }   /* (his note, 11 Dec: "make the people look at the player when they talk to them") sat or stood, they turn to you for the talk and back after */
    return o; }
  { const ds = drawScene; drawScene = function (people, occ, img, objs) {
      if (people && !occ && inTav()) { const now = performance.now(), dt = Math.min(.1, (now - (T.last || now)) / 1000); T.last = now;
        let mine = null; try { step(dt, now); const live = N.filter(p => p.ok && p.st !== 'out'); if (live.some(p => p.walk || p.st === 'hop' || p.st === 'off')) window.FOLK_MOVE = now; mine = live.map(p => drawOf(p, now)); people = people.concat(mine);
          const extra = [], bf = barFront(); if (bf) extra.push({img: bf, x: BAR[0], y: BAR[1], base: BAR[1] + BAR[3]});
          for (const [a, b] of PAIR) { const A = by(a), B = by(b); if (!A || !B || A.st !== 'in' || B.st !== 'in' || !A.ok || !B.ok || T.talk) continue;
            const who = Math.floor(now / 1700) % 2 === 0 ? A : B, s = seatOf(who); extra.push({img: bubble(), x: Math.round(s.sit[0]) - 5, y: Math.round(s.sit[1]) - 47 + (Math.floor(now / 420) % 2), base: 1e9}); }
          objs = (objs || []).concat(extra); } catch (e) { console.warn('tavernfolk', e); }
        const r = ds.call(this, people, occ, img, objs); for (const p of N) p.hit = null; if (mine && r) for (const o of mine) { o.p.hit = r.get(o) || null; r.delete(o); } return r; }
      T.was = false; return ds.call(this, people, occ, img, objs); }; }
  { const ws = wlSit; wlSit = function (e, k) { const g = /^tv\d+$/.test(k) && e && e.loc === TAV && N.find(p => p.ok && p.w.seat === +k.slice(2) && p.st !== 'out' && p.st !== 'go');
      if (g) { if (e === WL.me) wlSay('Someone is already there.'); return; } return ws.apply(this, arguments); }; }

  /* ---------- talking to them ---------- */
  function pick(p) { const w = p.w, n = +lsG('m2_tf_n_' + w.id) || 0; lsS('m2_tf_n_' + w.id, String(n + 1)); if (!n && w.first) return w.first;
    const c = w.life.map((L, i) => ({L, i})).filter(o => !p.said.includes(o.i)), o = (c.length ? c : w.life.map((L, i) => ({L, i})))[Math.floor(Math.random() * (c.length || w.life.length))];
    p.said.push(o.i); if (p.said.length > w.life.length - 1) p.said.shift(); return o.L; }
  const can = p => p.ok && (p.w.keep || p.st === 'in');
  function line() { const K = T.talk; try { sfx('pip'); } catch (e) {} sayLine(K.L[K.i], K.p.w.id); }
  function talk(p) { const m = WL.me; if (T.talk || performance.now() < T.cool || typeof sayLine !== 'function' || !inTav() || m.ko || !can(p)) return;
    m.path = []; m.todo = null; m.walk = false; if (!m.seat) { m.dir = dirFrom(p.x - m.x, p.y - m.y); try { netMove(); } catch (e) {} }
    p.hold = performance.now() + 6e5; T.want = null; T.talk = {p, L: pick(p), i: 0}; line(); }
  function end() { const K = T.talk; if (!K) return; T.talk = null; T.cool = performance.now() + 500; K.p.hold = performance.now() + 900; try { sayOff(); } catch (e) {} }
  function next() { const K = T.talk; if (!K) return; if (typeof sayTyping === 'function' && sayTyping()) { sayFinish(); return; } if (++K.i < K.L.length) { line(); return; } end(); }
  function go(p) { const m = WL.me, d = Math.hypot(p.x - m.x, p.y - m.y); if (d < NEAR + 6 || m.seat) { if (d < 70) talk(p); return; }
    T.want = p; const a = Math.atan2(m.y - p.y, m.x - p.x); let q = [p.x + Math.cos(a) * 22, p.y + Math.sin(a) * 12]; try { q = nearOk(TAV, q[0], q[1]); } catch (e) {}
    wlGo(m, q[0], q[1], () => { if (T.want === p) talk(p); });
    if (T.want === p && !T.talk && !m.path.length) { if (d < 90) talk(p); else T.want = null; } }
  const nearest = () => { const m = WL.me; let best = null, bd = NEAR; for (const p of N) { if (!can(p)) continue; const d = Math.hypot(p.x - m.x, p.y - m.y); if (d < bd) { bd = d; best = p; } } return best; };
  cv.addEventListener('pointerdown', e => { if (!inTav() || WL.fading || document.querySelector('.modal.on')) return;
    if (T.talk) { e.stopImmediatePropagation(); next(); return; }
    const r = cv.getBoundingClientRect(), px = e.clientX - r.left, py = e.clientY - r.top, u = S / DPR; let best = null, bd = 1e9;
    for (const p of N) { const q = p.scr; if (!q || !can(p) || p.w.keep) continue; const dx = Math.abs(q.x - px), dy = Math.abs(q.y + 11 * u - py); if (dx < 13 * u && dy < 17 * u && dx + dy < bd) { bd = dx + dy; best = p; } }   /* a tap on the bartender is the bar's (the beer) */
    if (best && !WL.me.ko) { e.stopImmediatePropagation(); WL.sel = null; try { wlMenu(); } catch (x) {} go(best); } }, true);

  const btn = rndBtn('tfBtn', 'chat', 'Talk');
  btn.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); if (T.talk) { next(); return; } const p = inTav() && nearest(); if (p) talk(p); });
  function tick() { const m = WL.me, K = T.talk, on = inTav();
    if (T.want && !T.talk && on && can(T.want) && Math.hypot(T.want.x - m.x, T.want.y - m.y) < NEAR && !m.path.length) talk(T.want);
    for (const p of N) { const h = on && p.hit; p.scr = h ? {x: (h.cx - (cam.fx || 0)) * S / DPR, y: (h.top - (cam.fy || 0)) * S / DPR} : null; }
    if (K && (!on || Math.hypot(K.p.x - m.x, K.p.y - m.y) > 80 || m.ko)) end();
    const show = on && !m.ko && !document.querySelector('.modal.on') && (!!T.talk || !!nearest());
    if (btn.classList.contains('on') !== show) btn.classList.toggle('on', show); if (!show) return;
    if (!btn.style.getPropertyValue('--pb')) { const v = $('#punchBtn').style.getPropertyValue('--pb'); if (v) btn.style.setProperty('--pb', v); }
    const pb = $('#punchBtn'); if (pb && getComputedStyle(pb).display !== 'none') { const b = parseFloat(pb.style.bottom || getComputedStyle(pb).bottom); if (b === b) btn.style.bottom = (b + 94) + 'px'; } }
  { const fr = scenes.town.frame; scenes.town.frame = function (dt, t) { const r = fr.call(this, dt, t); try { tick(); } catch (e) {} return r; }; }
  setInterval(() => { if (scene !== scenes.town || !inTav()) { T.was = false; if (btn.classList.contains('on')) btn.classList.remove('on'); if (T.talk) end(); } }, 400);
  /* the lab: tavernLab() lists them; tavernLab(f) pins the Tavern's hour to day part f (0-1, .5 = midday, .7 = evening, .9 = night); tavernLab(-1) lets the clock run again */
  window.tavernLab = f => { if (f != null) { T.fake = f < 0 ? null : f; T.was = false; }
    return N.map(p => ({id: p.w.id, ok: p.ok, st: p.st, x: Math.round(p.x), y: Math.round(p.y), dir: p.dir})); };
})();
