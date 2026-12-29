/* ================= THE MARKET'S PEOPLE (11 Dec 2026) =================
   His ask: "let's work on the market and make it lively with people walking around, talking to each other, running the market
   stalls". Six KEEPERS stand behind their stalls (the same six as functions/npcshop.js: tap the stall to shop). Five SHOPPERS walk
   the square on a timetable from the world's clock (the same on every phone, like the town's people in npcs.js): they stop at
   stalls, talk to the keepers and to each other (a speech bubble passes between them), and you can talk to any of them.
   They talk about their own lives (his rule for the town's people: "natural like they are literally people living in the town").
   Pictures: assets/npc/<id>.png (tools/make_npcs.py). All names and lines are mine (unconfirmed by him).
   HOW IT HOOKS IN: one line in the boot chain (marketfolkLoad). Wraps drawScene while you are in the South, and the town frame. */
(function () {
  const DAY = 240, NEAR = 34, BACK = 62;
  const lsG = k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, lsS = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
  const dirFrom = (dx, dy) => Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : (dy < 0 ? 'back' : 'front');
  const KY = () => window.W3D && !W3D.dead ? 42 : 44;   // where a keeper stands: in 3D on the step behind the counter
  const stall = i => (typeof S_STALLS !== 'undefined' && S_STALLS[i]) || [0, 0];
  const F = (i, dx) => () => { const s = stall(i); return [s[0] + 24 + (dx || 0), s[1] + 66]; };   /* standing in front of stall i */
  const P = (x, y) => () => [x, y];

  const KEEP = [
    {id: 'pia', n: 'Pia', plot: 0, first: ["I'm Pia. Everything here I grew myself.", 'Except the pots. I bought the pots.'],
      life: [['I talk to the seedlings before I sell them.', 'They take it well.'], ['Up at five to water. Every day.', 'The plants never say thanks.'], ['Somebody asked if the bush comes in blue.', 'I said give it a cold winter.'], ['Mud under my nails since I was six.', "It's part of me now."]]},
    {id: 'odette', n: 'Odette', plot: 1, first: ["Odette. I find nice things for people's homes.", 'I have opinions about rugs.'],
      life: [['A lamp changes a whole room.', 'A bad lamp changes it too.'], ['I sewed all morning and sold nothing.', 'Good morning, all the same.'], ['My own cabin is a mess.', "Don't tell anybody."], ['Saffi and I swap stock when it is slow.', 'She always wins.']]},
    {id: 'bram', n: 'Bram', plot: 2, first: ["Bram. Bait's fresh.", "Don't ask how fresh."],
      life: [['The old sailors buy my best bait and never fish with it.', 'They throw it over the side on the way out.', '"For the neighbours," one told me.'], ['I dig the worms myself, by the mine.', 'Best soil for miles.'], ['My hands smell like the sea.', "I've stopped noticing. Others haven't."], ['Caught a boot yesterday. A good boot.', "Still looking for the other one."], ['Fish bite best before rain.', 'So do I, my wife says.']]},
    {id: 'hank', n: 'Hank', plot: 3, first: ['Hank. Wood, stone, a bit of gold.', "If it's heavy, I sell it."],
      life: [['Lost my hair hauling stone uphill.', "That's what I tell people."], ['A good plank is worth more than a bad friend.', 'I have plenty of planks.'], ['My back clicks when it is going to rain.', "It's clicking now."], ['The smith and I argue about nails.', 'Twenty years now.']]},
    {id: 'saffi', n: 'Saffi', plot: 5, first: ['Saffi. I sell the things nobody needs.', 'Those are the best things.'],
      life: [['A sailor sold me a lantern that only lights under water.', 'He would not say who made it.', 'He kept looking at the sea.'], ['I carried that arcade box across a desert.', 'It still works. Mostly.'], ['Every thing on this stall has a story.', 'Some of them are true.'], ['I change my prices when I am in a good mood.', 'Today is a good mood.'], ['My father sold spice. I sell wonder.', 'It keeps longer.']]},
    {id: 'vesper', n: 'Vesper', plot: 6, first: ['Vesper.', 'One a day. No more.'],
      life: [['They are not mined. They are given.', 'Something small and bright below decides who to.', 'That is all.'], ['They hum, if you hold them to your ear.', "Don't. It is rude."], ['I do not say where they come from.', 'They would not like it.'], ['People ask why the price never moves.', 'The crystal decides.'], ['It is quiet at this end of the market.', 'I chose it.']]},
  ];
  const SHOP = [
    {id: 'jory', n: 'Jory', spd: 46, first: ["I'm Jory! I run errands!", "Can't stop long!"],
      life: [['Bait for Joe, nails for the smith, a rug for somebody.', 'I forget who.'], ["I'm the fastest in the South.", 'Nobody else is racing.'], ['Hank pays me in planks.', "I don't know what to do with them."], ['One day I will have my own stall.', 'Selling running.']],
      day: [{t: 0, at: F(2), with: 'bram', dir: 'back'}, {t: 40, at: F(0), with: 'pia', dir: 'back'}, {t: 80, at: P(322, 436), do: 'look'}, {t: 118, at: F(5), with: 'saffi', dir: 'back'}, {t: 160, at: F(3), with: 'hank', dir: 'back'}, {t: 202, at: P(404, 432), do: 'look'}]},
    {id: 'edna', n: 'Edna', spd: 22, first: ["Edna, dear. I'm only looking.", "I've been only looking for an hour."],
      life: [['I come for the walk, not the shopping.', 'Then I shop.'], ["Pia's flowers remind me of my mother's garden.", 'Hers were smaller.'], ['My basket gets heavier every year.', 'Same basket.'], ['Ruth tells me all the news.', 'I tell her it back, later.']],
      day: [{t: 0, at: F(0, -8), with: 'pia', dir: 'back'}, {t: 66, at: P(350, 396), with: 'ruth', dir: 'right'}, {t: 130, at: F(1), with: 'odette', dir: 'back'}, {t: 190, at: F(5, 8), do: 'look', dir: 'back'}]},
    {id: 'ruth', n: 'Ruth', spd: 30, first: ["Ruth. I've got a list and no time.", 'Go on, quickly.'],
      life: [['Three children and one pair of hands.', 'The sums do not work.'], ['I came for bread. There is no bread stall.', 'I check every week.'], ["Edna knows everybody's business.", "That's why I like her."], ['This coat has deep pockets.', 'I have lost a sandwich in there.']],
      day: [{t: 0, at: F(1, 6), with: 'odette', dir: 'back'}, {t: 60, at: P(368, 398), with: 'edna', dir: 'left'}, {t: 126, at: F(3, -6), with: 'hank', dir: 'back'}, {t: 182, at: F(6), with: 'vesper', dir: 'back'}]},
    {id: 'dale', n: 'Dale', spd: 28, first: ["Dale. Farm's up the road.", "Came for nails, staying for the chat."],
      life: [['The hens are off laying again.', 'I think they are doing it on purpose.'], ['Rain on Tuesday, I reckon.', 'I say that every day. One day it is Tuesday.'], ['Hank and I went to school together.', 'He had hair then.'], ["Young Toby helps at harvest.", 'When he takes those things off his ears.']],
      day: [{t: 0, at: F(3, 8), with: 'hank', dir: 'back'}, {t: 58, at: F(0, 10), with: 'pia', dir: 'back'}, {t: 114, at: P(398, 422), with: 'toby', dir: 'right'}, {t: 176, at: F(2, -6), with: 'bram', dir: 'back'}]},
    {id: 'toby', n: 'Toby', spd: 34, first: ["Toby. I'm not buying anything.", 'I just like it here.'],
      life: [["Saffi's got an arcade box.", "I'm saving up. Slowly."], ['Mum says get a job.', 'Dale says the same, but louder.'], ['I know every song there is.', 'Both of them.'], ['Vesper scares me a bit.', "Don't tell her."]],
      day: [{t: 0, at: P(300, 400), do: 'look'}, {t: 50, at: F(6, 8), do: 'look', dir: 'back'}, {t: 110, at: P(416, 422), with: 'dale', dir: 'left'}, {t: 172, at: F(5, -8), with: 'saffi', dir: 'back'}, {t: 212, at: P(458, 402), do: 'look'}]},
  ];
  const mkP = (w, i, keeper) => ({w, i, keeper, skin: 'npc_' + w.id, ok: false, x: 0, y: 0, dir: 'front', walk: false, stop: null, hold: 0, back: null, plan: null, said: [],
    e: {npc: true, n: w.n, x: 0, y: 0, loc: 103, dir: 'front', path: [], walk: false, act: null, ko: null, todo: null, phase: 300 + i * 411}});
  const N = [...KEEP.map((w, i) => mkP(w, i, true)), ...SHOP.map((w, i) => mkP(w, i + KEEP.length, false))];
  const BY = Object.fromEntries(N.map(p => [p.w.id, p]));
  const T = {talk: null, cool: 0, grid: null, last: 0, want: null, bub: null, skew: 0};
  const loc = () => (typeof SOUTH !== 'undefined' ? SOUTH : 103);
  const inMk = () => { const m = WL.me; return !!m && scene === scenes.town && m.loc === loc(); };

  window.marketfolkLoad = async () => {
    let J = null; try { J = await (await fetch('assets/npc/npcs.json?v=' + av('assets/npc/npcs.json'))).json(); } catch (e) { return; }
    await Promise.all(N.map(async p => { const m = J[p.w.id]; if (!m) return;
      try { await load('npc/' + p.w.id, 'assets/npc/' + p.w.id + '.png'); } catch (e) { return; }
      const im = IMG['npc/' + p.w.id]; if (!im || !im.width) return;
      const cut = k => { const r = m[k], c = mk(r[2], r[3]); c.getContext('2d').drawImage(im, r[0], r[1], r[2], r[3], 0, 0, r[2], r[3]); return c; };
      const S = {front: makeDir(cut('front')), back: makeDir(cut('back'), false, []), right: makeDir(cut('right')), left: makeDir(cut('left'))};
      S.poses = {}; for (const k of Object.keys(m)) if (!S[k]) S.poses[k] = {img: cut(k), ax: m[k][4]};
      SP[p.skin] = S; p.ok = true; }));
  };
  function bubble() { if (T.bub) return T.bub; const c = mk(11, 9), g = c.getContext('2d'); g.fillStyle = '#1a1430'; g.fillRect(1, 0, 9, 7); g.fillRect(0, 1, 11, 5); g.fillRect(3, 7, 3, 1); g.fillRect(3, 8, 2, 1);
    g.fillStyle = '#fff'; g.fillRect(1, 1, 9, 5); g.fillRect(4, 6, 1, 2); g.fillStyle = '#1a1430'; for (const x of [2, 5, 8]) g.fillRect(x, 3, 1, 1); return T.bub = c; }

  /* ---------- the shoppers' round: stops and the walks between them ---------- */
  function build() {
    const L = loc(); T.grid = hallOf(L);
    for (const p of N) { if (p.keeper) { const s = stall(p.w.plot); p.x = s[0] + 24; p.y = s[1] + KY();   /* (his note) low enough that their eyes show under the awning */ p.e.loc = L; continue; }
      p.e.loc = L;
      const S = p.w.day.map(s => { const q = s.at(); let g = q; try { g = nearOk(L, q[0], q[1]); } catch (e) {} return {s, at: g}; }), n = S.length;
      for (let k = 0; k < n; k++) { const a = S[k].at, b = S[(k + 1) % n].at; let path = null; try { path = hallPath(L, a[0], a[1], b[0], b[1]); } catch (e) {}
        const line = [a, ...(path && path.length ? path : [b])]; let len = 0; const cum = [0];
        for (let i = 1; i < line.length; i++) { len += Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]); cum.push(len); }
        S[k].line = line; S[k].cum = cum; S[k].len = len; S[k].walk = len / p.w.spd; }
      S[0].arr = S[0].s.t;
      for (let k = 0; k < n; k++) { const nextT = k + 1 < n ? S[k + 1].s.t : DAY + S[0].s.t; S[k].dep = Math.max(S[k].arr + 3, nextT - S[k].walk); if (k + 1 < n) S[k + 1].arr = S[k].dep + S[k].walk; }
      p.plan = S; }
  }
  function clockAt(p, now) {
    const S = p.plan; let t = ((now / 1000) % DAY + DAY) % DAY; if (t < S[0].arr) t += DAY;
    let k = S.length - 1; for (let i = 0; i < S.length; i++) if (t < (i + 1 < S.length ? S[i + 1].arr : 1e9)) { k = i; break; }
    const q = S[k];
    if (t < q.dep) return {x: q.at[0], y: q.at[1], dir: q.s.dir || 'front', walk: false, stop: q.s};
    const d = Math.min(q.len, (t - q.dep) * p.w.spd); if (d >= q.len || !q.len) { const e = q.line[q.line.length - 1]; return {x: e[0], y: e[1], dir: 'front', walk: false, stop: null}; }
    let i = 1; while (i < q.cum.length - 1 && q.cum[i] < d) i++;
    const a = q.line[i - 1], b = q.line[i], f = (d - q.cum[i - 1]) / Math.max(1e-6, q.cum[i] - q.cum[i - 1]);
    return {x: a[0] + (b[0] - a[0]) * f, y: a[1] + (b[1] - a[1]) * f, dir: dirFrom(b[0] - a[0], b[1] - a[1]), walk: true, stop: null};
  }
  /* ---------- CLOSING TIME (11 Dec, his ask: at dark "the stalls close and a message appears: The Market will open at 10:00 tomorrow"):
     as it gets dark everyone walks off the map their own way, keepers too; they walk back in a little before 10:00. ---------- */
  const HOME = {pia: ['top', 400], odette: ['left', 300], bram: ['right', 300], hank: ['top', 400], saffi: ['left', 520], vesper: ['right', 520], jory: ['top', 400], edna: ['left', 420], ruth: ['right', 420], dale: ['bottom', 400], toby: ['top', 400]};
  const HOMESAY = {pia: [['Packing up. The plants need their sleep too.', 'So do I.']], odette: [["That's me closed.", 'Home to my own messy cabin.']], bram: [['Shutting up. Worms keep till morning.', "I'm for my bed."]], hank: [["Too dark to count planks.", 'Home. Back by ten.']],
    saffi: [['The wonders sleep at night.', 'So does the one who sells them.']], vesper: [['Closed.', 'They do not like the dark.']], jory: [['Last errand! Then home!', 'Mum does a stew on market days.']], edna: [['Past my bedtime, dear.', 'It was past it an hour ago.']],
    ruth: [['Home. Baths. Bed. Three of them.', 'Then me.']], dale: [['Hens want shutting in.', "I'm away up the road."]], toby: [["Yeah, I'm going.", "Home's that way. Probably."]]};
  const homeTime = p => { let f = .5; try { f = gameClock().f; } catch (e) { return false; } return f >= .8 + p.i * .003 || f < .395 + p.i * .0015; };
  function exitOf(p) { if (p.exit) return p.exit; const L = loc(), H = hallOf(L), ok = (x, y) => hallOk(L, x, y), tries = [HOME[p.w.id] || ['top', 400], ['top', 400], ['left', 400], ['right', 400], ['bottom', 400]];
    for (const [side, v] of tries) { let best = null, bd = 1e9;
      if (side === 'left' || side === 'right') { for (let y = 8; y < H.h - 8; y += 4) for (const d of [2, 6, 10, 14]) { const x = side === 'left' ? d : H.w - 1 - d; if (ok(x, y) && Math.abs(y - v) < bd) { bd = Math.abs(y - v); best = [x, y]; } } if (best) return p.exit = {at: best, off: [side === 'left' ? -30 : H.w + 30, best[1]]}; }
      else { for (let x = 8; x < H.w - 8; x += 4) for (const d of [2, 6, 10, 14]) { const y = side === 'top' ? d : H.h - 1 - d; if (ok(x, y) && Math.abs(x - v) < bd) { bd = Math.abs(x - v); best = [x, y]; } } if (best) return p.exit = {at: best, off: [best[0], side === 'top' ? -34 : H.h + 34]}; } }
    return p.exit = {at: [p.x, p.y], off: [p.x, -34]}; }
  const along = (p, path, left) => { while (left > 0 && path.length) { const g = path[0], dd = Math.hypot(g[0] - p.x, g[1] - p.y); if (dd <= left) { p.x = g[0]; p.y = g[1]; left -= dd; path.shift(); } else { p.dir = dirFrom(g[0] - p.x, g[1] - p.y); p.x += (g[0] - p.x) / dd * left; p.y += (g[1] - p.y) / dd * left; left = 0; } } };
  const spot = p => { const s = stall(p.w.plot); return [s[0] + 24, s[1] + KY()]; }, front = p => { const s = stall(p.w.plot); let q = [s[0] + 24, s[1] + 66]; try { q = nearOk(loc(), q[0], q[1]); } catch (e) {} return q; };
  const spd = p => (p.w.spd || 30) * 1.15;
  /* -> true while this one is away, leaving or (a keeper) walking back in: the day's own moves wait */
  function night(p, dt, me) { const L = loc();
    if (homeTime(p)) { if (!p.init) p.away = true; p.init = true; p.stop = null; p.back = null; p.ret = null;
      if (!p.away) { if (p.hold) { p.walk = false; if (T.talk && T.talk.p === p) { if (me) p.dir = dirFrom(me.x - p.x, me.y - p.y); } else if (performance.now() > p.hold) { p.hold = 0; p.hm = null; } }
        else { if (!p.hm) { const E = exitOf(p), a = p.keeper && !p.out ? front(p) : [p.x, p.y]; let q = null; try { q = hallPath(L, a[0], a[1], E.at[0], E.at[1]); } catch (e) {} p.hm = {path: [...(p.keeper && !p.out ? [a] : []), ...(q && q.length ? q : [E.at]), E.off]}; p.out = true; }
          along(p, p.hm.path, spd(p) * dt); p.walk = true; if (!p.hm.path.length) { p.away = true; p.hm = null; p.walk = false; } } }
      p.e.x = p.x; p.e.y = p.y; p.e.dir = p.dir; p.e.walk = p.walk; return true; }
    if (p.away || p.hm) { const E = exitOf(p); if (p.away) { p.x = E.at[0]; p.y = E.at[1]; } p.away = false; p.hm = null; p.hold = 0;
      if (p.keeper) { const a = front(p); let q = null; try { q = hallPath(L, p.x, p.y, a[0], a[1]); } catch (e) {} p.ret = {path: [...(q && q.length ? q : [a]), spot(p)]}; } else p.back = {path: null, at: 0}; }
    p.init = true;
    if (p.keeper && p.ret) { if (p.hold) { p.walk = false; if (!(T.talk && T.talk.p === p) && performance.now() > p.hold) p.hold = 0; } else { along(p, p.ret.path, spd(p) * dt); p.walk = true; if (!p.ret.path.length) { p.ret = null; p.out = false; p.walk = false; } }
      p.e.x = p.x; p.e.y = p.y; p.e.dir = p.dir; p.e.walk = p.walk; return true; }
    return false; }
  /* (17 Dec, his ask: "have them just run their cycles without spawning in with the first person") their day runs on the world's own clock, whoever is
     there. If you were not looking (you just joined, you were somewhere else) or the clock jumped (the town slept, the world's time arrived), each one
     is simply put where the clock says. They only walk in from the edge, or home to it, when it happens in front of you. */
  function jumped(now) { const pn = performance.now(), was = T.seen, d = was ? Math.abs((now - was.now) - (pn - was.pn)) : 1e9, sk = (typeof DN !== 'undefined' && (DN.skew || 0) + '|' + DN.hold) || 0, r = !was || pn - was.pn > 1500 || d > 3000 || sk !== was.sk; T.seen = {now, pn, sk}; return r; }
  function snap() { for (const p of N) { if (!p.ok || (T.talk && T.talk.p === p)) continue; const h = homeTime(p); p.init = true; p.away = h; p.hm = null; p.back = null; p.ret = null; p.hold = 0; p.walk = false; if (h) p.stop = null; else if (p.keeper) { p.out = false; const q = spot(p); p.x = q[0]; p.y = q[1]; } } }
  function step(dt) {
    const L = loc(); const g3 = !!(window.W3D && !W3D.dead && W3D.F.south && W3D.F.south.ok); if (T.grid !== hallOf(L) || T.g3 !== g3) { T.g3 = g3; build(); }   /* (23 Dec) their walks are worked out again when the 3D ground is there: around the stalls, never over them */
    const now = (typeof serverNow === 'function' ? serverNow() : Date.now()) + T.skew, me = WL.me; if (jumped(now)) snap(); let routes = 1;
    for (const p of N) { if (!p.ok) continue;
      if (night(p, dt, me)) continue;
      if (p.keeper) {   /* behind the counter: mostly facing you, a look to the side now and then, and towards whoever is talking to them */
        const who = N.find(o => !o.keeper && o.stop && o.stop.with === p.w.id && Math.hypot(o.x - p.x, o.y - p.y) < 40), k = Math.floor((now + p.i * 2300) / 2600) % 7;
        p.dir = T.talk && T.talk.p === p ? 'front' : who ? (who.x < p.x - 5 ? 'left' : who.x > p.x + 5 ? 'right' : 'front') : k === 2 ? 'left' : k === 5 ? 'right' : 'front'; p.walk = false; p.e.x = p.x; p.e.y = p.y; p.e.dir = p.dir; continue; }
      const c = clockAt(p, now);
      if (p.hold) { p.walk = false; if (T.talk && T.talk.p === p) { if (me) p.dir = dirFrom(me.x - p.x, me.y - p.y); } else if (performance.now() > p.hold) { p.hold = 0; p.back = {path: null, at: 0}; } }
      else if (p.back) { const B = p.back, d = Math.hypot(c.x - p.x, c.y - p.y); p.stop = null;
        if (d < 5) { p.back = null; } else { if ((!B.path || !B.path.length) && routes-- > 0) { let q = null; try { q = hallPath(L, p.x, p.y, c.x, c.y); } catch (e) {} B.path = q && q.length ? q : [[c.x, c.y]]; }
          let left = BACK * dt; while (left > 0 && B.path && B.path.length) { const g = B.path[0], dd = Math.hypot(g[0] - p.x, g[1] - p.y); if (dd <= left) { p.x = g[0]; p.y = g[1]; left -= dd; B.path.shift(); } else { p.dir = dirFrom(g[0] - p.x, g[1] - p.y); p.x += (g[0] - p.x) / dd * left; p.y += (g[1] - p.y) / dd * left; left = 0; } }
          p.walk = true; } }
      if (!p.hold && !p.back) { p.x = c.x; p.y = c.y; p.walk = c.walk; p.stop = c.stop;
        p.dir = c.stop && c.stop.do === 'look' && !c.stop.dir ? ['front', 'left', 'front', 'right'][Math.floor((now + p.i * 900) / 2200) % 4] : c.dir; }
      p.e.x = p.x; p.e.y = p.y; p.e.dir = p.dir; p.e.walk = p.walk; }
  }
  /* a shopper and the one they came to see are really together right now */
  const pairOf = p => { const o = !p.keeper && p.stop && p.stop.with && BY[p.stop.with]; return o && o.ok && !p.hold && !o.hold && (o.keeper || o.stop) && Math.hypot(o.x - p.x, o.y - p.y) < 44 ? o : null; };
  const drawOf = (p, now) => { const o = {e: p.e, p, name: p.skin, dir: p.dir, x: p.x, y: p.y, t: now, phase: p.e.phase, walk: p.walk}; if (p.keeper && !p.out) o.sortY = stall(p.w.plot)[1] + 47; return o; };
  { const ds = drawScene; drawScene = function (people, occ, img, objs) {
      if (people && !occ && inMk()) { const now = performance.now(), dt = Math.min(.1, (now - (T.last || now)) / 1000); T.last = now;
        let mine = null; try { step(dt); const live = N.filter(p => p.ok && (p.keeper || p.plan) && !p.away); if (live.some(p => p.walk && p.x > cam.x - 12 && p.x < cam.x + cam.lw + 12 && p.y > cam.y - 4 && p.y < cam.y + cam.lh + 40)) window.FOLK_MOVE = now; mine = live.map(p => drawOf(p, now)); people = people.concat(mine);
          const extra = [], done = {};
          for (const p of live) { const o = pairOf(p); if (!o || done[p.w.id] || done[o.w.id]) continue; if (!o.keeper && pairOf(o) === p) done[o.w.id] = 1;
            const who = Math.floor((now + p.i * 500) / 1700) % 2 === 0 ? p : o; extra.push({img: bubble(), x: Math.round(who.x) - 5, y: Math.round(who.y) - 47 + (Math.floor(now / 420) % 2), base: 1e9}); }
          objs = (objs || []).concat(extra); } catch (e) { console.warn('marketfolk', e); }
        const r = ds.call(this, people, occ, img, objs); for (const p of N) p.hit = null; if (mine && r) for (const o of mine) o.p.hit = r.get(o) || null; return r; }
      return ds.call(this, people, occ, img, objs); }; }

  /* ---------- talking to them ---------- */
  function pick(p) { const w = p.w, n = +lsG('m2_mf_n_' + w.id) || 0; lsS('m2_mf_n_' + w.id, String(n + 1)); if (!n) return w.first; if (p.hm) { const H = HOMESAY[w.id]; if (H) return H[Math.floor(Math.random() * H.length)]; }
    const c = w.life.map((L, i) => ({L, i})).filter(o => !p.said.includes(o.i)), o = (c.length ? c : w.life.map((L, i) => ({L, i})))[Math.floor(Math.random() * (c.length || w.life.length))];
    p.said.push(o.i); if (p.said.length > w.life.length - 1) p.said.shift(); return o.L; }
  function line() { const K = T.talk; try { sfx('pip'); } catch (e) {} sayLine(K.L[K.i], K.p.w.id); }
  function talk(p) { const m = WL.me; if (T.talk || performance.now() < T.cool || typeof sayLine !== 'function' || !inMk() || m.ko || m.car || m.ab) return;
    m.path = []; m.todo = null; m.walk = false; m.dir = dirFrom(p.x - m.x, p.y - m.y); try { netMove(); } catch (e) {}
    p.hold = performance.now() + 6e5; p.back = null; T.want = null; T.talk = {p, L: pick(p), i: 0}; line(); }
  function end() { const K = T.talk; if (!K) return; T.talk = null; T.cool = performance.now() + 500; K.p.hold = K.p.keeper ? 0 : performance.now() + 900; try { sayOff(); } catch (e) {} }
  function next() { const K = T.talk; if (!K) return; if (typeof sayTyping === 'function' && sayTyping()) { sayFinish(); return; } if (++K.i < K.L.length) { line(); return; } end(); }
  function go(p) { const m = WL.me, d = Math.hypot(p.x - m.x, p.y - m.y); if (d < NEAR + 6) { talk(p); return; }
    p.hold = performance.now() + 25000; p.back = null; T.want = p; const a = Math.atan2(m.y - p.y, m.x - p.x); let q = [p.x + Math.cos(a) * 22, p.y + Math.sin(a) * 10]; try { q = nearOk(loc(), q[0], q[1]); } catch (e) {}
    wlGo(m, q[0], q[1], () => { if (T.want === p) talk(p); });
    if (T.want === p && !T.talk && !m.path.length) { if (d < 90) talk(p); else { p.hold = 0; T.want = null; } } }
  const nearest = () => { const m = WL.me; let best = null, bd = NEAR; for (const p of N) { if (!p.ok || p.away) continue; const d = Math.hypot(p.x - m.x, p.y - m.y); if (d < bd) { bd = d; best = p; } } return best; };
  cv.addEventListener('pointerdown', e => { if (!inMk() || WL.fading || document.querySelector('.modal.on')) return;
    if (T.talk) { e.stopImmediatePropagation(); next(); return; }
    const r = cv.getBoundingClientRect(), px = e.clientX - r.left, py = e.clientY - r.top, u = S / DPR; let best = null, bd = 1e9;   /* the whole body counts, head to feet (his catch: a tap did not always start the talk) */
    for (const p of N) { const q = p.scr; if (!q || p.away || (p.keeper && !p.out)) continue; const dx = Math.abs(q.x - px), dy = Math.abs(q.y + 11 * u - py); if (dx < 13 * u && dy < 17 * u && dx + dy < bd) { bd = dx + dy; best = p; } }   /* a keeper's tap is their stall's (the shop) */
    if (best && !WL.me.ko) { e.stopImmediatePropagation(); WL.sel = null; try { wlMenu(); } catch (x) {} go(best); } }, true);

  const btn = rndBtn('mfBtn', 'chat', 'Talk');
  btn.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); if (T.talk) { next(); return; } const p = inMk() && nearest(); if (p) talk(p); });
  function tick() { const m = WL.me, K = T.talk, on = inMk();
    if (T.want && !T.talk && on && !T.want.away && Math.hypot(T.want.x - m.x, T.want.y - m.y) < NEAR && !m.path.length) talk(T.want);
    { const shut = on && typeof marketClosed === 'function' && marketClosed(); if (shut && !T.told) { T.told = true; try { wlSay('The Market will open at 10:00 tomorrow'); } catch (e) {} } else if (!shut) T.told = false; }   /* walked into a closed market: told once */
    for (const p of N) { const h = on && p.hit; p.scr = h ? {x: (h.cx - (cam.fx || 0)) * S / DPR, y: (h.top - (cam.fy || 0)) * S / DPR} : null; }   /* (11 Dec, his call) no names over their heads */
    if (K && (!on || Math.hypot(K.p.x - m.x, K.p.y - m.y) > 60 || m.ko)) end();
    const show = on && !m.car && !m.ko && !document.querySelector('.modal.on') && (!!T.talk || !!nearest());
    if (btn.classList.contains('on') !== show) btn.classList.toggle('on', show); if (!show) return;
    if (!btn.style.getPropertyValue('--pb')) { const v = $('#punchBtn').style.getPropertyValue('--pb'); if (v) btn.style.setProperty('--pb', v); }
    const pb = $('#punchBtn'); if (pb && getComputedStyle(pb).display !== 'none') { const b = parseFloat(pb.style.bottom || getComputedStyle(pb).bottom); if (b === b) btn.style.bottom = (b + 94) + 'px'; } }
  { const fr = scenes.town.frame; scenes.town.frame = function (dt, t) { const r = fr.call(this, dt, t); try { tick(); } catch (e) {} return r; }; }
  setInterval(() => { if (scene !== scenes.town) { if (btn.classList.contains('on')) btn.classList.remove('on'); if (T.talk) end(); } }, 400);
  /* the lab: marketLab() lists them; marketLab(s) jumps their round to second s (0-240) */
  window.marketLab = at => { if (at != null) { const now = typeof serverNow === 'function' ? serverNow() : Date.now(); T.skew = at * 1000 - (now % (DAY * 1000)); for (const p of N) { p.hold = 0; p.back = null; } }
    return N.map(p => ({id: p.w.id, ok: p.ok, x: Math.round(p.x), y: Math.round(p.y), dir: p.dir, walk: p.walk, hold: !!p.hold})); };
})();
