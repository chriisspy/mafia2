/* ================= THE MDEEP LEVELS OF THE MINE, 13 TO 20 (23 Dec 2026) =================
   Chris: "let's make even scarier/dangerous levels that go past level 12 and go to level 20 ... different level staging ... so the players can dodge/maneuver through the level ...
   i want to add creatures after level 15 that try to attack you."
   functions/minegen.js digDeep says what shape a level is and where its danger is (MN.deep = G.st). Here is what that danger DOES, all of it on this phone only (everybody has a mine of their own):
     carts   a signal at the mouth of the tunnel goes red and the rails hum, then a cart full of rock runs through. Pockets in the wall are safe
     steam   grates in the floor: they spit first, then blow. The two ways through a wall blow in turn
     pits    you fall in, lose a heart and are back where you last stood. Loose slabs hold you for a moment, drop, and come back
     crawler sleeps till you are near. From far off it crouches (the ring shows where it will land) and jumps, almost across the screen; close up it rears and bites (a small ring, much quicker). After either it
             needs a breath: hit it then. Three swings. (29 Dec 2026, Chris: "make the spiders in the mines attack a bit more, they have a long range jump and a short range hit")
     worm    a hump in the ground that comes after you. It stops, the ring shows, it comes up, and stays up a while: hit it then. Five swings, so mostly twice. It cannot dig under boards
     guard   a stone man who looks like part of the cave. Slow. Lifts both arms (the ring), slams, then rests. Nine swings (the King's Golem 13), and it reels at every second one
   THE RULES OF ALL OF IT: nothing in the first seconds; nothing ever within a square of the ladder, the lift or the way down (and creatures lose interest while you stand there); a red ring always means
   "it lands here"; after every attack comes a rest. A creature dies in its own way (dying, below), leaves nothing and is worth nothing (the server only ever pays for rock), and comes back after a minute if you are far away.
   mine.js calls: clear, lay, bake, tick, objs, fx, glow, hit, tap, hot, falls, busy. The still things (rails, grates, boards, pits) are blocks: island/place-mine.js, told by w3more.js. */
window.MDEEP = (() => {
  const LV = {   // what is on each level, and how hard it goes
    13: {cart: [150, 1.5, 4.2, 6.5], sp: 3},
    14: {jet: [4.4, 1, 1.15], pop: 4, fall: 9},
    15: {slab: [.95, 4], sp: 4, fall: 3},
    16: {crawl: 4, sp: 5},
    17: {worm: 1, crawl: 2, guard: 1, fall: 9},
    18: {cart: [185, 1.3, 2.8, 4.6], crawl: 3, worm: 1, guard: 1, sp: 2},
    19: {jet: [4, .95, 1.2], guard: 2, crawl: 2, pop: 4},
    20: {slab: [.85, 4.5], cart: [205, 1.25, 3, 5], jet: [3.8, .9, 1.2], guard: 1, worm: 1, crawl: 3, fall: 5}};
  const D = {t: 0, lanes: [], jets: [], slabs: [], cr: [], fall: null, F: {}, ft: 0, laneAt: new Map(), jetAt: new Map(), plank: new Set(), n: 0};
  const cfg = () => LV[MN.lv] || {}, S0 = i => [(i % MGW) * CS + 8, ((i / MGW) | 0) * CS + 8], rnd = (a, b) => a + Math.random() * (b - a), TAU = Math.PI * 2;
  const me = () => WL.me, feet = () => { const m = me(); return [m.x, m.y - 3]; }, dist = (x, y) => { const f = feet(); return Math.hypot(f[0] - x, (f[1] - y) * 1.15); };
  const hear = (n, x, y, r) => { if (dist(x, y) < (r || 120)) sfx(n); };

  /* ---------- laying it out (the seed's own dice: mineGeo) ---------- */
  function clear() { D.lanes = []; D.jets = []; D.slabs = []; D.cr = []; if (D.fall) { D.fall = null; const m = me(); if (m) m.h3c = m.dk3 = null; } D.t = 0; D.wt = .3; D.laneAt = new Map(); D.jetAt = new Map(); D.plank = new Set(); D.F = {}; }
  function lay() {
    const M = MN, G = M.deep, C = cfg(), sl = new Set(G.slabs), R = n => Math.floor(Math.random() * n);
    for (const i of G.fire) M.haz.set(i, sl.has(i) ? {k: 'slab', w: 'lava', s: 0, t: 0} : {k: 'lava'}); for (const i of G.hole) M.haz.set(i, sl.has(i) ? {k: 'slab', w: 'pit', s: 0, t: 0} : {k: 'pit'});
    D.slabs = [...M.haz].filter(q => q[1].k === 'slab').map(q => q[0]); D.plank = new Set(G.plank);
    if (G.fire.length) { const c = [0, 0]; for (const i of G.fire) { const p = S0(i); c[0] += p[0] / G.fire.length; c[1] += p[1] / G.fire.length; } for (let a = 0; a < 6; a++) M.pools.push([c[0] + Math.cos(a * 1.047 + .5) * 60, c[1] + Math.sin(a * 1.047 + .5) * 42, 3]); }
    D.lanes = G.lanes.map((l, n) => { const a = [l.a[0] * CS + 8, l.a[1] * CS + 8], b = [l.b[0] * CS + 8, l.b[1] * CS + 8], L = Math.hypot(b[0] - a[0], b[1] - a[1]); for (const i of l.c) D.laneAt.set(i, n); return {a, b, L, ux: (b[0] - a[0]) / L, uy: (b[1] - a[1]) / L, c: l.c, ph: 0, t: -2.5 - Math.random() * 2 - n * 1.1, p: 0}; });
    D.jets = G.jets.map((j, n) => { for (const i of j.c) D.jetAt.set(i, n); return {c: j.c, ph: j.ph, ls: 0}; });
    // a few of the old dangers as well: spike rocks and pop spikes, where they cut nothing off and nothing else happens
    const [ex, ey] = M.entry, far = (x, y) => Math.max(Math.abs(x - ex), Math.abs(y - ey)) > 3 && !nearLift(x, y) && !(M.shaft && Math.max(Math.abs(x - M.shaft[0]), Math.abs(y - M.shaft[1])) <= 2);
    const cells = []; for (let y = 3; y <= MGH - 3; y++) for (let x = 2; x <= MGW - 3; x++) { const i = mci(x, y); if (!M.cell[i] && !M.haz.has(i) && !M.clr.has(i) && !D.plank.has(i) && far(x, y)) cells.push(i); } cells.sort(() => Math.random() - .5);
    const all = () => mineFlood(ex, ey, hazStop).reduce((s, v) => s + (v >= 0 ? 1 : 0), 0); let have = all();
    for (const [k, n0] of [['sp', C.sp | 0], ['pop', C.pop | 0]]) for (let n = n0, g = 0; n > 0 && g < 40 && cells.length; g++) { const i = cells.pop(); M.haz.set(i, k === 'sp' ? {k, v: R(3)} : {k, ph: Math.random(), block: true}); const now = all(); if (now === have - 1) { have = now; n--; } else M.haz.delete(i); }
    // who lives here
    const N = G.nests.slice(), Q = G.guards.slice(), add = (k, i) => { if (i != null) D.cr.push(mk1(k, i)); };
    const own1 = MN.lv < 19 ? Q.length < 2 ? N.pop() : Q.shift() : null;   /* 17 and 18: a spot of his own */ for (let n = 0; n < (C.guard | 0); n++) add('guard', own1 != null ? own1 : Q.shift()); for (let n = 0; n < (C.worm | 0); n++) add('worm', Q.shift()); for (let n = 0; n < (C.crawl | 0); n++) add('crawl', N.shift());
  }
  const HP = {crawl: 3, worm: 5, guard: 9, king: 13};   // (30 Dec 2026, Chris: "a bit harder to kill": was 2, 3, 6, 9)
  const hpOf = k => Math.max(1, HP[k] - Math.max(0, GOLD.pick - mNeed(MN.lv)) * (k === 'guard' ? 1 : .5));
  /* THE KING'S GOLEM (24 Dec 2026, his ask: "a rare variant that is the same green rock as the big rock guy but he drops kingstones"): on 17 and 18 the stone man is sometimes this one, green, with Kingstone growing
     out of his back. When and where is worked out from the level's own dice and the clock (functions/minegen.js golemAt), so the server knows it too: it hands out the stones (op mgolem) */
  const kingNow = () => !!(MR.golem && MN.st && window.MG && MG.golemAt(MR, MN.gs, MN.lv, Date.now() + (MN.off || 0), MN.st));
  const crown1 = c => { c.king = c.k === 'guard' && kingNow(); if (c.king) c.hp = HP.king; c.max = c.hp; c.hitT = 0; return c; };
  function mk1(k, i) { const [x, y] = S0(i); return crown1({k, i, x, y, a: Math.random() * TAU, st: k === 'worm' ? 'under' : 'sleep', t: 0, cd: k === 'worm' ? 3 : 0, hp: hpOf(k), h: 0, fl: 0, w: 0, id: ++D.n}); }

  /* ---------- who may stand where ---------- */
  const calm = (x, y) => nearLadder(x, y), cellAt = (x, y) => mci(Math.floor(x / CS), Math.floor(y / CS));
  const free1 = (k, x, y) => { if (!inCave(x, y) || !isFloor(x, y) || calm(x, y)) return false; const i = mci(x, y); if (k === 'worm') return !D.plank.has(i) && !(MN.haz.has(i) && MN.haz.get(i).k !== 'sp' && MN.haz.get(i).k !== 'pop'); return !MN.haz.has(i) && !rockAt(x, y); };
  /* how far every square is from you, the way that kind of creature goes: one flood for each kind, four times a second */
  function field(k) { let f = D.F[k]; if (f && f.t > D.t - .25 && f.t <= D.t) return f.d; const d = f ? f.d : new Int16Array(MGW * MGH); d.fill(-1); const p = feet(), s = cellAt(p[0], p[1]), q = [s]; d[s] = 0; const no = new Uint8Array(MGW * MGH);
    for (let h = 0; h < q.length; h++) { const c = q[h], cx = c % MGW, cy = (c / MGW) | 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const i = mci(cx + a, cy + b); if (i < 0 || i >= d.length || d[i] >= 0 || no[i]) continue; if (!free1(k, cx + a, cy + b)) { no[i] = 1; continue; } d[i] = d[c] + 1; q.push(i); } }
    D.F[k] = {t: D.t, d}; return d; }
  const clearLine = (k, x0, y0, x1, y1) => { const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 5); for (let i = 1; i < n; i++) { const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n; if (!free1(k, Math.floor(x / CS), Math.floor(y / CS))) return false; } return true; };
  const turn = (c, a, k) => { let d = ((a - c.a + Math.PI) % TAU + TAU) % TAU - Math.PI; c.a += d * Math.min(1, k); };
  function walk(c, v, dt, away) {
    const F = field(c.k), gx = Math.floor(c.x / CS), gy = Math.floor(c.y / CS), d0 = F[mci(gx, gy)], f = feet(); let tx = null, ty = 0;
    if (!away && d0 >= 0 && d0 <= 3 && clearLine(c.k, c.x, c.y, f[0], f[1])) { tx = f[0]; ty = f[1]; }
    else { let b = away ? d0 : d0 < 0 ? 1e9 : d0; for (const [a, e] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = gx + a, y = gy + e, d = F[mci(x, y)]; if ((a || e) && (d < 0 || !free1(c.k, x, y))) continue; if (d >= 0 && (away ? d > b : d < b)) { b = d; tx = x * CS + 8; ty = y * CS + 8; } } if (tx == null) { tx = gx * CS + 8; ty = gy * CS + 8; if (Math.hypot(tx - c.x, ty - c.y) < 1.5) return false; } }
    const dx = tx - c.x, dy = ty - c.y, L = Math.hypot(dx, dy); if (L < .5) return false; const s = Math.min(L, v * dt), nx = c.x + dx / L * s, ny = c.y + dy / L * s; if (d0 >= 0 && !free1(c.k, Math.floor(nx / CS), Math.floor(ny / CS))) return false;
    c.x = nx; c.y = ny; c.w += s; turn(c, Math.atan2(dx, dy), dt * 9); return true;
  }

  /* ---------- time goes on ---------- */
  function tick(dt, t) {
    const m = me(); if (!m || D.fall || !MN.deep || document.querySelector('.modal.on') || window.ARMS && ARMS.still()) { for (const c of D.cr) if (c.fl > 0) c.fl -= dt; return; } dt = Math.min(dt, .05); D.t += dt;
    const f = feet(), gx = Math.floor(f[0] / CS), gy = Math.floor(f[1] / CS), here = mci(gx, gy), calmNow = calm(gx, gy); D.calm = calmNow ? (D.calm || 0) + dt : 0;
    slabs(dt, f, here); if (D.fall) return; carts(dt, f); jets(f, here); for (const c of D.cr) live(c, dt, f, calmNow); sweep(); if (D.t > D.wt) D.wt = warm(3) ? 1e9 : 0;
  }
  const pitAt = (x, y) => { const h = hazAt(x, y); return !!h && (h.k === 'pit' || h.k === 'slab' && h.w === 'pit' && h.s > 1); };
  function slabs(dt, f, here) {
    const C = cfg().slab || [1, 4], grid = (i, on) => { const G = MNH.g, gw = MNH.gw; if (!G) return; const n = CS / MNH.gs, gx = (i % MGW) * n, gy = ((i / MGW) | 0) * n; for (let b = 0; b < n; b++) for (let a = 0; a < n; a++) G[(gy + b) * gw + gx + a] = on; };
    for (const i of D.slabs) { const h = MN.haz.get(i); if (!h) continue; if (h.s) h.t += dt; const on = here === i;
      if (h.s === 0 && on) { h.s = 1; h.t = 0; sfx('dslab'); }
      else if (h.s === 1 && h.t >= C[0]) { h.s = 2; h.t = 0; sfx('dslabf'); const p = S0(i); puffAt(p[0], p[1], 4); grid(i, 0); }
      else if (h.s === 2 && h.t > .4) { h.s = 3; h.t = 0; } else if (h.s === 3 && h.t > C[1]) { h.s = 4; h.t = 0; } else if (h.s === 4 && h.t > .5) { h.s = 0; h.t = 0; grid(i, 1); }
      if (on && (h.s === 2 && h.t > .14 || h.s === 3 || h.s === 4 && h.t < .3)) { drop(h.w); return; } }
    const gx = here % MGW, gy = (here / MGW) | 0, h = hazAt(gx, gy); if (!h || h.k !== 'pit') return; const px = f[0] - gx * CS, py = f[1] - gy * CS;
    if ((px >= 3 || pitAt(gx - 1, gy)) && (px <= 12 || pitAt(gx + 1, gy)) && (py >= 3 || pitAt(gx, gy - 1)) && (py <= 12 || pitAt(gx, gy + 1))) drop('pit');
  }
  function drop(w) { const m = me(); if (D.fall || CLB.on || LIFT.ride) return; D.fall = {t: 0, w, x: m.x, y: m.y}; MN.busy = true; DIG.on = null; PICK.held = false; m.path = []; m.todo = null; m.nudge = null; sfx('dfall'); }
  function falling(dt) { const F = D.fall, m = me(); F.t += dt; const k = clamp(F.t / .62, 0, 1); m.x = F.x; m.y = F.y; m.path = []; m.walk = m.moving = false; m.h3c = -(F.w === 'lava' ? 16 : 46) * k * k; m.dk3 = 1 - .96 * k; if (k < 1) return;
    D.fall = null; m.h3c = m.dk3 = null; MN.busy = false; const s = MN.safe || mineSpawn(); m.x = s[0]; m.y = s[1]; MN.inv = 0; mineHurt(m.x, m.y, F.w === 'lava' ? 'lava' : 'pit'); m.nudge = null; netMove(); }

  function carts(dt, f) {
    const C = cfg().cart; if (!C) return; for (const L of D.lanes) { L.t += dt; const px = f[0] - L.a[0], py = f[1] - L.a[1], al = px * L.ux + py * L.uy, la = Math.abs(px * L.uy - py * L.ux), near = la < 60 && al > -40 && al < L.L + 40;
      if (L.ph === 0) { if (L.gap == null) L.gap = rnd(C[2], C[3]); if (L.t >= L.gap) { L.ph = 1; L.t = 0; L.hum = 0; } }
      else if (L.ph === 1) { L.hum -= dt; if (L.hum <= 0 && near) { L.hum = .42; sfx('drail'); } if (L.t >= C[1]) { L.ph = 2; L.t = 0; L.p = 0; L.hum = 0; if (near) sfx('dcart'); } }
      else { L.p += C[0] * dt; L.hum -= dt; if (L.hum <= 0 && near && Math.abs(al - L.p) < 110) { L.hum = .13; sfx('dclack'); if (Math.abs(al - L.p) < 60) MN.shake = Math.max(MN.shake, .08); }
        if (Math.abs(al - L.p) < 13 && la < 8.5 && L.p > 8 && L.p < L.L - 4) mineHurt(L.a[0] + L.ux * L.p, L.a[1] + L.uy * L.p, 'cart');
        for (const c of D.cr) if (!OUT.test(c.st) && c.st !== 'under' && c.st !== 'away') { const x = c.x - L.a[0], y = c.y - L.a[1]; if (Math.abs(x * L.ux + y * L.uy - L.p) < 12 && Math.abs(x * L.uy - y * L.ux) < 10) { if (!c.king) smash(c); else if (D.t > (c.ct || 0)) { c.ct = D.t + 1.5; c.hp -= 3; c.fl = .12; hear('dhit', c.x, c.y); if (c.hp <= 0) smash(c); else { c.st = 'reel'; c.t = 0; } } } }
        if (L.p >= L.L) { L.ph = 0; L.t = 0; L.gap = null; } } }
  }
  /* 0 quiet, 1 spitting (the warning), 2 blowing */
  const jetSt = j => { const C = cfg().jet; if (!C) return 0; const v = D.t / C[0] + j.ph, u = (v % 1) * C[0]; if (D.t - u < 1.5) return 0;   /* the first one starts with its warning too */ return u < C[1] ? 1 : u < C[1] + C[2] ? 2 : 0; };
  function jets(f, here) { for (const j of D.jets) { const s = jetSt(j), p = S0(j.c[j.c.length >> 1]); if (s !== j.ls) { j.ls = s; if (s === 1) hear('dspit', p[0], p[1], 75); if (s === 2) hear('dsteam', p[0], p[1], 85); } if (s === 2 && j.c.includes(here)) mineHurt(p[0], p[1], 'steam'); } }

  function live(c, dt, f, calmNow) {
    c.t += dt; if (c.cd > 0) c.cd -= dt; if (c.fl > 0) c.fl -= dt; const d = dist(c.x, c.y), go = s => { c.st = s; c.t = 0; }, face = k => turn(c, Math.atan2(f[0] - c.x, f[1] - c.y), k), up = MN.lv - 16;
    if (c.kx) { const nx = c.x + c.kx * dt, ny = c.y + c.ky * dt; if (free1(c.k, Math.floor(nx / CS), Math.floor(ny / CS))) { c.x = nx; c.y = ny; } c.kx *= 1 - dt * 9; c.ky *= 1 - dt * 9; if (Math.abs(c.kx) + Math.abs(c.ky) < 8) c.kx = 0; }
    if (c.st === 'die') { dying(c); return; }
    if (c.st === 'gone') { if (c.t > 60 && Math.hypot(S0(c.i)[0] - f[0], S0(c.i)[1] - f[1]) > 130) Object.assign(c, mk1(c.k, c.i), {id: c.id}); return; }
    const tired = calmNow && D.calm > .5;   // you stand at a ladder or the lift: they let you be
    if (c.k === 'crawl') {
      if (c.st === 'sleep') { const F = field('crawl')[mci(Math.floor(c.x / CS), Math.floor(c.y / CS))]; if (D.t > 2.5 && !tired && d < 104 && F >= 0 && F < 12) { go('wake'); hear('dchit', c.x, c.y); } }
      else if (c.st === 'wake') { face(dt * 6); if (c.t > .6) go('hunt'); }
      else if (c.st === 'hunt') { if (tired) { if (d < 90) walk(c, 30, dt, true); return; }
        if (c.cd <= 0 && d < 88 && clearLine('crawl', c.x, c.y, f[0], f[1])) {
          if (d < 19) { go('rear'); const a = Math.atan2(f[0] - c.x, f[1] - c.y), n = Math.min(13, Math.hypot(f[0] - c.x, f[1] - c.y)); c.a = a; c.to = [c.x + Math.sin(a) * n, c.y + Math.cos(a) * n]; hear('dchit', c.x, c.y); return; }
          if (d > 25 && seenFrom(c, f) && !D.cr.some(o => o !== c && o.k === 'crawl' && o.st === 'crouch' && o.t < .3)) { go('crouch'); c.to = null; hear('dchit', c.x, c.y); return; } }   /* (only from where you can see it, and never two in the same breath) */
        walk(c, 41 + up * 2.5, dt); }
      else if (c.st === 'rear') { if (c.t > .42 - up * .02) { go('bite'); hear('dleap', c.x, c.y); if (dist(c.to[0], c.to[1]) < 9) mineHurt(c.to[0], c.to[1], 'bite'); } }
      else if (c.st === 'bite') { if (c.t > .8 - up * .04) { c.cd = .35; go('hunt'); } }
      else if (c.st === 'crouch') { if (!c.to) { face(dt * 14); if (c.t > .16) { const a = Math.atan2(f[0] - c.x, f[1] - c.y), L = Math.min(88, Math.hypot(f[0] - c.x, f[1] - c.y)); let n = 0; for (let q = 4; q <= L; q += 2) { if (!free1('crawl', Math.floor((c.x + Math.sin(a) * q) / CS), Math.floor((c.y + Math.cos(a) * q) / CS))) break; n = q; } c.to = [c.x + Math.sin(a) * n, c.y + Math.cos(a) * n]; c.fr = [c.x, c.y]; } }
        if (c.t > .7 - up * .03) { go('leap'); hear('dleap', c.x, c.y); } }
      else if (c.st === 'leap') { const far = Math.hypot(c.to[0] - c.fr[0], c.to[1] - c.fr[1]), k = clamp(c.t / (.24 + far / 480), 0, 1); c.x = c.fr[0] + (c.to[0] - c.fr[0]) * k; c.y = c.fr[1] + (c.to[1] - c.fr[1]) * k; c.h = Math.sin(k * Math.PI) * (13 + far * .12); if (k >= 1) { c.h = 0; puffAt(c.x, c.y + 3, 4); if (d < 10.5) mineHurt(c.x, c.y, 'bite'); go('rest'); } }
      else if (c.st === 'rest') { if (c.t > .95 - up * .05) { c.cd = .3; go('hunt'); } }
      else if (c.st === 'reel' && c.t > .75) { c.cd = .4; go('hunt'); }
    } else if (c.k === 'worm') {
      if (c.st === 'under') { const mv = !tired && D.t > 2.5 && walk(c, 40 + up * 1.5, dt); c.mv = mv; if (mv) { c.rum = (c.rum || 0) - dt; if (c.rum <= 0) { c.rum = .7; hear('dworm', c.x, c.y, 90); } }
        if (!tired && c.cd <= 0 && (d < 8 || d < 22 && c.t > 4) && !D.plank.has(cellAt(f[0], f[1])) && !calm(Math.floor(c.x / CS), Math.floor(c.y / CS))) { go('warn'); hear('dwormw', c.x, c.y); } }
      else if (c.st === 'warn') { MN.shake = Math.max(MN.shake, d < 60 ? .05 : 0); if (c.t > 1 - up * .04) { go('burst'); hear('dburst', c.x, c.y); for (let i = 0; i < 9; i++) chip(c.x, c.y, i); MN.shake = .2; if (d < 11.5) mineHurt(c.x, c.y, 'bite'); } }
      else if (c.st === 'burst') { if (c.t > .16) go('up'); } else if (c.st === 'up') { face(dt * 3); if (c.t > 1.9) go('dive'); } else if (c.st === 'reel') { if (c.t > .5) go('dive'); }
      else if (c.st === 'dive') { if (c.t > .3) { go('away'); } } else if (c.st === 'away') { c.mv = walk(c, 26, dt, true); if (c.t > 2.6) { c.cd = .3; go('under'); } }
    } else {
      if (c.st === 'sleep' && (D.t < 1 || d > 150) && !!c.king !== kingNow()) { c.hp = hpOf('guard'); crown1(c); }   // (his turn came or went while you were far away)
      if (c.st === 'sleep') { if (D.t > 2.5 && !tired && d < 66 && field('guard')[mci(Math.floor(c.x / CS), Math.floor(c.y / CS))] >= 0) { go('wake'); hear('dgrind', c.x, c.y); } }
      else if (c.st === 'wake') { if (c.t > 1) go('walk'); }
      else if (c.st === 'walk') { if (tired) return; if (c.cd <= 0 && d < 25 && clearLine('guard', c.x, c.y, f[0], f[1])) { go('wind'); const a = Math.atan2(f[0] - c.x, f[1] - c.y), n = Math.min(14, d); c.to = [c.x + Math.sin(a) * n, c.y + Math.cos(a) * n]; c.a = a; hear('dgrind', c.x, c.y); return; } const w = c.w; walk(c, 23 + up, dt); if (Math.floor(c.w / 13) !== Math.floor(w / 13)) hear('dstep', c.x, c.y, 90); }
      else if (c.st === 'wind') { if (c.t > 1.1) { go('slam'); hear('dslam', c.x, c.y); MN.shake = .32; for (let i = 0; i < 10; i++) chip(c.to[0], c.to[1], i); puffAt(c.to[0], c.to[1], 8); if (dist(c.to[0], c.to[1]) < 19) mineHurt(c.to[0], c.to[1], 'bite'); } }
      else if (c.st === 'slam') { if (c.t > 1.5) { c.cd = .5; go('walk'); } } else if (c.st === 'reel') { if (c.t > 1.7) { c.cd = .5; go('walk'); } }
    }
  }
  /* is it on your screen, with a little to spare? (sideways a phone shows little of the mine) */
  const seenFrom = (c, f) => { const z = r3() ? 4 : 2; return Math.abs(c.x - f[0]) < cam.lw / z - 7 && Math.abs(c.y - f[1]) < cam.lh / z - 20; };
  function sweep() { const A = D.cr.filter(c => c.k === 'crawl' && c.st === 'hunt'); for (let i = 0; i < A.length; i++) for (let j = i + 1; j < A.length; j++) { const a = A[i], b = A[j], dx = a.x - b.x, dy = a.y - b.y, L = Math.hypot(dx, dy); if (L < 13 && L > .1) { a.kx = dx / L * 26; a.ky = dy / L * 26; b.kx = -dx / L * 26; b.ky = -dy / L * 26; } } }
  const chip = (x, y, i) => { const a = Math.random() * TAU, s = 22 + Math.random() * 46; MN.fx.push({k: 'chip', x: x + Math.cos(a) * 4, y: y + 2, z: 4 + Math.random() * 6, vx: Math.cos(a) * s, vy: Math.sin(a) * s * .5, vz: 50 + Math.random() * 70, col: STONE3[1][i % 4], sz: 1 + i % 3, t: 0, l: .5 + Math.random() * .3}); };
  function stones(c) { const lv = MN.lv, X = c.x, Y = c.y, n0 = MG.golemAt(MR, MN.gs, lv, Date.now() + (MN.off || 0), MN.st); if (MN.st) MN.st.kg = n0 || MN.st.kg; c.king = false; sfx('rare'); MN.shake = .4;
    for (let i = 0; i < 14; i++) MN.fx.push({k: 'chip', x: X + rnd(-6, 6), y: Y + 2, z: 10 + Math.random() * 14, vx: rnd(-60, 60), vy: rnd(-34, 34), vz: rnd(60, 150), col: ['#2fe07a', '#a5ffcb', '#1a8f50'][i % 3], sz: 1 + i % 3, t: 0, l: .9});
    mop('mgolem').then(q => { const im = IMG['mitem/king'], m = me(); if (!q || !q.got) return; sfx('rare'); if (im) for (let i = 0; i < q.got; i++) MN.fx.push({k: 'fly', img: im, x: X, y: Y, t: -.35 - i * .25, l: .9}); headSay(m, `${oreImg('king', 2)} <b>+${q.got}</b>`, {t: 3.4, cls: 'res'}); }, e => wlSay(e.message, 'bad')); }
  const hat = c => !!window.HOARD && HOARD.wants('guard') && D.cr.find(q => q.k === 'guard' && !q.king && (!OUT.test(q.st) || q === c)) === c;   // the stone man on 19 who wears a piece of the Gold Hoarder's crown
  /* THE END OF ONE OF THEM (30 Dec 2026, Chris: "add a death animation to the enemies"). What it gives is handed over at once (smash), then it goes, and cannot hurt or be hit any more:
     crawler   thrown up, lands on its back, its legs curl in and twitch
     worm      thrashes, topples over backwards, goes limp and slides back down its hole
     guard     shakes, then comes apart stone by stone into a heap (the King's Golem too)
     and at last what is left sinks into the floor in a bit of dust. DIE: how long; when it hits the floor; when it starts to sink */
  const OUT = /^(gone|die)$/, DIE = {crawl: [1.3, .32, 1.05], worm: [1.6, .62, 1.2], guard: [1.95, .78, 1.6]};
  function smash(c) { c.dk = c.king ? 'king' : c.k; if (c.king) stones(c); else if (window.WILD && WILD.killed) WILD.killed(c.k, c.x, c.y); if (window.HOARD && (c.k === 'worm' || c.k === 'guard' && hat(c))) HOARD.broke(c.k, c.x, c.y); c.st = 'die'; c.t = 0; c.h = 0; c.fl = .12; c.dn = 0; hear('dhit', c.x, c.y); hear('ddie_' + c.k, c.x, c.y);
    if (c.k === 'crawl') { const f = feet(), dx = c.x - f[0], dy = c.y - f[1], L = Math.hypot(dx, dy) || 1; c.kx = dx / L * 105; c.ky = dy / L * 105; } else c.kx = 0; for (let i = 0; i < 6; i++) chip(c.x, c.y, i); }
  function dying(c) { const [end, hit, sink] = DIE[c.k], g = c.k === 'guard';
    if (c.k === 'crawl') c.h = c.t < hit ? Math.sin(c.t / hit * Math.PI) * 15 : c.t < hit + .14 ? Math.sin((c.t - hit) / .14 * Math.PI) * 2.5 : 0;
    if (g && c.t < .4 && Math.random() < .35) chip(c.x + rnd(-8, 8), c.y, Math.random() * 4 | 0);
    if (c.dn < 1 && c.t >= hit) { c.dn = 1; const bx = c.k === 'worm' ? -Math.sin(c.a) * 12 : 0, by = c.k === 'worm' ? -Math.cos(c.a) * 12 : 0; hear(g ? 'dcrash' : 'dthud', c.x, c.y); if (dist(c.x, c.y) < 90) MN.shake = Math.max(MN.shake, g ? .3 : c.k === 'worm' ? .14 : .05); if (g && MN.fx.length < 90) lumps3(c.x, c.y, 's', 12); for (let i = 0; i < (g ? 10 : 5); i++) chip(c.x + bx, c.y + by, i); puffAt(c.x + bx, c.y + by, g ? 12 : 5); }
    if (c.t > sink && Math.random() < .3) chip(c.x + rnd(-7, 7), c.y + rnd(-4, 4), Math.random() * 4 | 0);
    if (c.t >= end) { c.st = 'gone'; c.t = 0; c.h = 0; puffAt(c.x, c.y, 5); } }
  /* which picture of its end: the number of the model (crawlx, wormx, guardx, kingx) */
  const last = (T, t) => { let f = T[0][1]; for (const [a, b] of T) if (t >= a) f = b; return f; };
  const END = {crawl: [[0, 0], [.15, 1], [.4, 2], [.5, 3], [.64, 4], [.71, 3], [.82, 4], [.89, 3], [1.05, 5], [1.13, 6], [1.21, 7]], worm: [[0, 0], [.44, 1], [.52, 2], [.6, 3], [.72, 4], [1.05, 5], [1.2, 6], [1.33, 7], [1.46, 8]], guard: [[.4, 0], [.46, 1], [.52, 2], [.58, 3], [.64, 4], [.7, 5], [.76, 6], [.83, 7], [1.6, 8], [1.71, 9], [1.82, 10]]};
  /* the pickaxe lands: is one of them in front of it? */
  const REACH = {crawl: 15, worm: 15, guard: 17};
  function inFront(m) { const v = {right: [1, 0], left: [-1, 0], back: [0, -1], front: [0, 1]}[m.dir] || [0, 1], x = m.x + v[0] * 11, y = m.y - 3 + v[1] * 10; let b = null, bd = 1e9; for (const c of D.cr) { if (OUT.test(c.st) || c.k === 'worm' && !/burst|up|reel/.test(c.st)) continue; const d = Math.hypot(c.x - x, c.y - y); if (d < REACH[c.k] && d < bd) { bd = d; b = c; } } return b; }
  /* (24 Dec 2026) the Gold Hoarder's crown: a cart that carries a piece can be knocked to bits as it goes by */
  function cartHit(m) { if (!window.HOARD || !HOARD.wants('cart')) return false; const v = {right: [1, 0], left: [-1, 0], back: [0, -1], front: [0, 1]}[m.dir] || [0, 1], fx = m.x + v[0] * 13, fy = m.y - 3 + v[1] * 13;
    for (const q of D.lanes) { if (q.ph !== 2) continue; const x = q.a[0] + q.ux * q.p, y = q.a[1] + q.uy * q.p; if (Math.hypot(x - fx, y - fy) > 25) continue; sfx('dhit'); hear('dbreak', x, y); MN.shake = .3; for (let i = 0; i < 14; i++) { chip(x, y, i); MN.fx.push({k: 'chip', x, y, z: 8, vx: rnd(-70, 70), vy: rnd(-40, 40), vz: rnd(50, 140), col: ['#8c4830', '#ab6440', '#8f99b0', '#ffd25e'][i % 4], sz: 1 + i % 3, t: 0, l: .9}); } q.ph = 0; q.t = -6; q.p = 0; HOARD.broke('cart', x, y); return true; } return false; }
  function hit(m) { if (cartHit(m)) return true; const c = inFront(m); if (!c) return false; sfx('dhit'); return strike(c, 1, m); }
  /* (31 Dec 2026) one blow, by whatever it is (arms.js: swords, arrows): dmg may be a fraction (a pickaxe is 1), m = where it came from {x, y}, o.push = thrown back that much harder. A stone man reels whenever he passes
     an even number: for a pickaxe that is every second blow, as it always was */
  const foes = () => D.cr.filter(c => !OUT.test(c.st) && !(c.k === 'worm' && !/burst|up|reel/.test(c.st))), less = (c, d) => { c.hitT = performance.now(); c.hp -= d; if (c.hp < .01) c.hp = 0; };
  function strike(c, dmg, m, o) { if (OUT.test(c.st)) return false; const h0 = c.hp, P = o && o.push || 0; less(c, dmg); c.fl = .12; { const q = Math.hypot(c.x - m.x, c.y - m.y) || 1; c.kn = [(c.x - m.x) / q * 1.6, (c.y - m.y) / q * 1.2]; } MN.shake = Math.max(MN.shake, .1); for (let i = 0; i < 5; i++) chip(c.x, c.y - 4, i); if (c.hp <= 0) { smash(c); return true; }
    const dx = c.x - m.x, dy = c.y - m.y, L = Math.hypot(dx, dy) || 1, two = v => Math.ceil(Math.ceil(v) / 2);
    if (c.k === 'crawl') { c.st = 'reel'; c.t = 0; c.h = 0; c.kx = dx / L * (120 + P); c.ky = dy / L * (120 + P); } else if (c.k === 'guard') { if (P) { c.kx = dx / L * P * (c.king ? .45 : .65); c.ky = dy / L * P * (c.king ? .45 : .65); } if (c.st === 'sleep') { c.st = 'wake'; c.t = 0; } else if (two(c.hp) < two(h0)) { c.st = 'reel'; c.t = 0; } } return true; }
  /* a small burn: it hurts, it does not knock anybody over */
  function singe(c, d) { if (OUT.test(c.st)) return; less(c, d); c.fl = .07; if (c.hp <= 0) smash(c); }
  function tap(m, x, y) { for (const c of D.cr) { if (OUT.test(c.st) || c.k === 'worm' && !/burst|up|reel/.test(c.st)) continue; if (Math.abs(c.x - x) > 12 || y > c.y + 8 || y < c.y - 20) continue; const dx = c.x - m.x, dy = c.y - m.y + 3; if (Math.hypot(dx, dy) > 30) return false; m.dir = Math.abs(dx) > Math.abs(dy) ? dx > 0 ? 'right' : 'left' : dy > 0 ? 'front' : 'back'; m.path = []; m.walk = false; pickSwing(); return true; } return false; }

  /* ================= WHAT IT LOOKS LIKE: little figures made of cubes, seen from the game's own camera =================
     A figure is a box of cubes (fig). shot() looks at it from where the camera is, turned the way the creature faces, and keeps the picture: a handful of milliseconds the first time, nothing after that. */
  const rgb = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const P = {st: ['#1b141f', '#3a2a2c', '#573d36', '#75543f', '#95704f', '#b8916a'], sh: ['#17131f', '#2a2236', '#40344f', '#5b4b6b', '#7d6b8c', '#a596b0'], wm: ['#2a1220', '#54243a', '#7d3a48', '#a85a5a', '#cf8a78', '#efc0a0'], bone: ['#8d8070', '#c9bda4', '#f1e8d2'], ir: ['#1d1f2c', '#343a4e', '#59627a', '#8f99b0'], tub: ['#4a2320', '#6d3427', '#8c4830', '#ab6440'], gold: ['#c98a22', '#f5c33f', '#ffe382'], rock: ['#55505c', '#77717a', '#9b9599', '#bdb8b8'], kg: ['#0f2219', '#1b4430', '#276343', '#378257', '#4fa36f', '#74c48d', '#b0ecc0'], gd: ['#1b141f', '#3a2a2c', '#573d36', '#75543f', '#95704f', '#b8916a', '#dcc0a0'], ea: ['#241720', '#3a2630', '#513642', '#684852'], hot: ['#ff7a2c', '#ffd25e', '#fff3b8'], kh: ['#17b765', '#3df08f', '#c9ffdf']};   // (hot and what comes after it glows)
  const COL = [null], AT = {}; for (const k in P) { AT[k] = COL.length; for (const h of P[k]) COL.push(rgb(h)); } const HOT = AT.hot;
  /* the stone men, the loose slabs and the earth a worm throws up are the level's own stone (minemood.js hands it over): [its boulders, its walls], light to dark */
  let TK = ''; function tint(rock, wall) { const k = rock + '|' + wall; if (k === TK) return; TK = k; const m = (a, q) => rgb(a).map(v => Math.round(v * q)); [m(wall[3], .5), m(wall[3], .95), m(wall[1], .85), m(rock[3], 1), m(rock[2], 1), m(rock[1], 1)].forEach((c, i) => { COL[AT.st + i] = c; }); { const p = rgb(rock[0]).map(v => Math.min(255, v * .72 + 72)), g = q => m(rock[1], q).map((v, i) => Math.min(255, v * .8 + p[i] * .2 * q)); [m(wall[3], .6), g(.42), g(.56), g(.7), g(.86), g(1.02), p].forEach((c, i) => { COL[AT.gd + i] = c.map(Math.round); }); }   /* awake he is a step lighter than the cave */
    [m(wall[3], .6), m(wall[3], 1), m(wall[2], 1.05), m(wall[1], 1.1)].forEach((c, i) => { COL[AT.ea + i] = c; }); for (const q in PICS) delete PICS[q]; for (const q in LAST) delete LAST[q]; }
  const n3 = (x, y, z) => { const v = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return v - Math.floor(v); };
  function fig(w, h, d, draw) { const v = new Uint8Array(w * h * d), cx = w >> 1, cz = d >> 1, set = (x, y, z, c) => { x = Math.round(x) + cx; y = Math.round(y); z = Math.round(z) + cz; if (x >= 0 && y >= 0 && z >= 0 && x < w && y < h && z < d) v[x + w * (z + d * y)] = c; };
    const blob = (X, Y, Z, a, b, c, col) => { for (let y = Math.floor(Y - b); y <= Y + b; y++) for (let z = Math.floor(Z - c); z <= Z + c; z++) for (let x = Math.floor(X - a); x <= X + a; x++) { const e = ((x - X) / a) ** 2 + ((y - Y) / b) ** 2 + ((z - Z) / c) ** 2; if (e <= 1) set(x, y, z, typeof col === 'function' ? col(x, y, z, e) : col); } };
    const box = (x0, y0, z0, x1, y1, z1, col) => { for (let y = y0; y < y1; y++) for (let z = z0; z < z1; z++) for (let x = x0; x < x1; x++) { const c = typeof col === 'function' ? col(x, y, z) : col; if (c) set(x, y, z, c); } };
    const rod = (a, b, r, col) => { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) * 1.6) || 1; for (let i = 0; i <= n; i++) { const k = i / n, x = a[0] + (b[0] - a[0]) * k, y = a[1] + (b[1] - a[1]) * k, z = a[2] + (b[2] - a[2]) * k; for (let p = 0; p < r; p++) for (let q = 0; q < r; q++) for (let s = 0; s < r; s++) set(x + p, y + q, z + s, typeof col === 'function' ? col(k, q) : col); } };
    return {w, h, d, v, cx, cz, it: draw({set, blob, box, rod, v, w, h, d}) || null}; }   // it: a draw that stops now and then (function*) is not done yet
  /* a stone cut in flat lumps: a dark seam between them */
  const LMP = {}, lump = (pal, g, s) => { const M = LMP[pal + g + s] || (LMP[pal + g + s] = new Uint8Array(64 * 64 * 64)), F = lump0(pal, g, s); return (x, y, z) => { x = Math.round(x); y = Math.round(y); z = Math.round(z); const i = (x + 32 & 63) + 64 * ((z + 32 & 63) + 64 * (y + 6 & 63)); return M[i] || (M[i] = F(x, y, z)); }; };   // the same stone in every pose, so it is only worked out once
  const lump0 = (pal, g, s) => { const C = [], at = (p, q, r) => { const i = p + 32 + 64 * (q + 32 + 64 * (r + 32)); return C[i] || (C[i] = [(p + n3(p, q + s, r)) * g, (q + n3(p + 9, q + s, r)) * g, (r + n3(p, q + s, r + 9)) * g, n3(p + 3, q + s, r + 5)]); };
    return (x, y, z) => { let a = 9e9, b = 9e9, w = 0, t = 0; const X = Math.floor(x / g), Y = Math.floor(y / g), Z = Math.floor(z / g); for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (let k = -1; k < 2; k++) { const P0 = at(X + i, Y + j, Z + k), d = (P0[0] - x) ** 2 + (P0[1] - y) ** 2 + (P0[2] - z) ** 2; if (d < a) { b = a; a = d; w = P0[3]; t = y - P0[1]; } else if (d < b) b = d; }
      return AT[pal] + (Math.sqrt(b) - Math.sqrt(a) < .8 ? 1 : 2 + Math.min(2, w * 2.6 | 0) + (t > g * .28 ? 1 : 0)); }; };   // (lighter along its top)
  const FIG = {};
  const NF = {crawl: 8, worm: 6, guard: 8, king: 8, hat: 8, crawlx: 8, wormx: 9, guardx: 11, kingx: 11, cart: 2, hump: 2, rim: 1, slab: 2};
  /* the models of this level, made a piece at a time: behind the loader (w3more.js: warm(10) = for ten milliseconds, true = all there), or else in the quiet first seconds. Never in the middle of a fight */
  function warm(ms) { const C = cfg(), end = performance.now() + ms; for (const [k, on] of [['cart', C.cart], ['slab', C.slab], ['crawl', C.crawl], ['worm', C.worm], ['hump', C.worm], ['rim', C.worm], ['guard', C.guard && !D.cr.some(c => c.king && C.guard < 2)], ['king', D.cr.some(c => c.king)], ['hat', D.cr.some(hat)], ['crawlx', C.crawl], ['wormx', C.worm], ['guardx', C.guard && !D.cr.some(c => c.king && C.guard < 2)], ['kingx', D.cr.some(c => c.king)]]) if (on) for (let f = 0; f < NF[k]; f++) { const F = FIG[k + f] || (FIG[k + f] = MAKE[k](f)); while (F.it) { if (performance.now() >= end) return false; if (F.it.next().done) F.it = null; } if (performance.now() >= end) return false; } return true; }
  const figOf = (k, f) => { const F = FIG[k + f] || (FIG[k + f] = MAKE[k](f)); while (F.it) if (F.it.next().done) F.it = null; return F; };
      /* the Kingstones on his back: tall cut stones, bright on one side, that stand up over his shoulders */
      const spears = (set, x0, y0, z0, L) => { for (const [dx, dz, lx, lz, len, w] of L) for (let q = 0; q < len; q++) { const k = q / len, R = Math.max(.6, w * (k > .6 ? (1 - k) / .4 : 1)); for (let a = -4; a <= 4; a++) for (let c = -4; c <= 4; c++) if (Math.abs(a) + Math.abs(c) * .8 <= R * 1.25) set(x0 + dx + lx * q + a, y0 + q, z0 + dz + lz * q + c, a + c * .4 < -.9 ? AT.kh + 2 : a > 1.1 ? AT.kh : AT.kh + 1); } };
  /* what is left of the Gold Hoarder's crown, jammed on a stone head: a band with three tall points, the right side of it broken off */
  const crownOn = (set, x0, y0, z0) => { for (let i = 0; i < 90; i++) { const a = i / 90 * TAU; if (a > .1 && a < 1.15) continue; const tip = Math.abs(((a / TAU * 6 + .5) % 1) - .5) * 2, hi = 5 + Math.round((1 - tip) * 6); for (const R of [8.6, 7.6]) { const x = x0 + Math.cos(a) * R, z = z0 + Math.sin(a) * R * .95; for (let y = 0; y < hi; y++) set(x, y0 + y, z, y === 0 ? AT.gold : y === 1 ? AT.gold + 2 : y === 4 ? AT.gold : y === hi - 1 ? AT.gold + 2 : AT.gold + 1); } if (tip < .1) for (const y of [2, 3]) { set(x0 + Math.cos(a) * 9.4, y0 + y, z0 + Math.sin(a) * 9.1, HOT); } } };
  const stoneman = (f, G, cr) => fig(58, 64, 58, function* ({box, blob, set, v, w, h, d}) { const zz = f === 4, king = G === 'kg', pal = zz && !king ? 'st' : G, S = lump(pal, 11, 1);
      const dim = (x, y, z) => Math.max(AT[pal] + 1, S(x, y, z) - 1), rk = (x0, y0, z0, x1, y1, z1, ch = 2, T = S) => { [x0, y0, z0, x1, y1, z1] = [x0, y0, z0, x1, y1, z1].map(Math.round); box(x0, y0, z0, x1, y1, z1, (x, y, z) => { const a = Math.min(x - x0, x1 - 1 - x), b = Math.min(y - y0, y1 - 1 - y), c = Math.min(z - z0, z1 - 1 - z); return a > 2 && b > 2 && c > 2 ? AT[pal] + 2 : a + b + c - Math.max(a, b, c) < ch ? 0 : T(x, y, z); }); };   // a block of stone with its edges knocked off. dim: hips, belly and legs a shade darker, so his arms and head stand out from the side
      if (zz) { rk(-15, 0, -12, 15, 15, 12, 4); yield; rk(-13, 9, -11, 14, 25, 8, 5); yield; rk(-8, 19, -8, 9, 31, 6, 4); yield; rk(-18, 0, -5, -10, 17, 13, 3); rk(10, 0, -6, 18, 19, 11, 3); yield; rk(-7, 8, 5, 7, 22, 15, 3); if (king) spears(set, 0, 24, -5, [[-6, 0, -.25, -.05, 14, 3.2], [1, -3, .05, -.12, 19, 3.8], [8, 1, .35, 0, 12, 2.8]]); if (cr) crownOn(set, 1, 29, -1); return; }
      const core = (x, y, z, e) => e < .45 ? AT[pal] + 2 : S(x, y, z), st = f < 4 ? [5, 0, -5, 0][f] : f === 6 ? 3 : 0, b = f === 6 ? -3 : f === 7 ? -3 : f < 4 && f % 2 ? 1 : 0, ln = f === 6 ? 9 : f === 7 ? -5 : f === 5 ? -2 : 2, l1 = ln * .35, l2 = ln * .8, l3 = ln * 1.15 + 3, dn = f === 6 ? -4 : 0;
      for (const s of [-1, 1]) { const x0 = s < 0 ? -12 : 3, z = s * st; rk(x0, 0, -6 + z, x0 + 9, 14 + b, 6 + z, 2, dim); rk(x0, 0, -5 + z, x0 + 9, 6, 10 + z); yield; }   // legs, and feet that point where he goes
      rk(-10, 12 + b, -7, 10, 19 + b, 7, 2, dim); yield; rk(-12, 16 + b, -9 + l1, 12, 28 + b, 8 + l1, 3, dim); yield; rk(-15, 24 + b + dn * .5, -11 + l2, 15, 37 + b + dn, 9 + l2, 4); yield; blob(0, 34 + b + dn, -6 + l2, 11, 5.5, 6.5, core); yield;   // hips, belly, chest, a hump
      if (king) { spears(set, 0, 32 + b + dn, -9 + l2, [[-9, 0, -.3, -.12, 17, 3.4], [0, -2, .02, -.2, 23, 4], [9, 0, .32, -.1, 15, 3.2]]); yield; }
      const hy = b + dn * 1.6, z0 = Math.round(l3), Y = Math.round(33 + hy); rk(-7, Y, z0, 7, Y + 12, 14 + z0); rk(-8, Y + 8, 3 + z0, 8, Y + 11, 17 + z0, 1); rk(-6, Y - 2, 5 + z0, 6, Y + 3, 16 + z0, 1); if (cr) crownOn(set, 0, Y + 11, 7 + z0); yield;   // head, brow, jaw
      const H0 = king ? AT.kh : HOT, eye = f === 7 ? AT[G] + 1 : HOT + 1; for (const s of [-1, 1]) { const q = s < 0 ? -1 : 0; box(s * 7 + (s < 0 ? 0 : -4), Y + 4, 13 + z0, s * 7 + (s < 0 ? 4 : 0), Y + 7, 15 + z0, eye); box(s * 7 + q, Y + 4, 8 + z0, s * 7 + q + 1, Y + 7, 15 + z0, eye); if (f !== 7) { set(s * 5 + q, Y + 5, 14 + z0, HOT + 2); set(s * 7 + q, Y + 5, 12 + z0, HOT + 2); } }   // the eyes go round the corners of his head
      for (let i = 0; i < 13; i++) { const x = Math.round(Math.sin(i * 1.3) * 2.6), y = 17 + b + i, z = Math.round((i < 8 ? 8 + l1 : 9 + l2)); box(x - 1, y, z - 3, x + 1, y + 1, z + (i < 8 ? 0 : 1), f === 7 ? AT[G] : H0 + (i % 4 ? 0 : 1)); }   // the fire in his chest
      for (const s of [-1, 1]) { const X = (a, w) => s < 0 ? -a - w : a, w = -s * st;
        if (f === 5) { rk(X(14, 9), 30, -7, X(14, 9) + 9, 45, 4); rk(X(11, 9), 41, -6, X(11, 9) + 9, 53, 6); yield; rk(X(1, 13), 49, -7, X(1, 13) + 13, 62, 9, 3); }   // up over his head, the fists together
        else if (f === 6) { rk(X(14, 9), 15, 5, X(14, 9) + 9, 32, 15); rk(X(11, 9), 7, 11, X(11, 9) + 9, 21, 22); rk(X(5, 12), 0, 15, X(5, 12) + 12, 12, 28, 3); }   // down on the ground in front of him
        else if (f === 7) { rk(X(15, 9), 19, -11, X(15, 9) + 9, 33, 0); rk(X(18, 10), 6, -16, X(18, 10) + 10, 22, -4, 3); }
        else { rk(X(15, 8), 19 + b, -5 + l2 + w * .4, X(15, 8) + 8, 35 + b, 5 + l2 + w * .4); rk(X(15, 10), 5 + b, -4 + l2 + w, X(15, 10) + 10, 21 + b, 8 + l2 + w, 3); }   // hanging, swinging the other way than his legs
        if (f !== 5) blob(s * 17, 33 + b + dn, l2, 6.5, 5, 7.5, core); yield; }
      const n = w * d, lo = AT[G] + 2, hi = AT[G] + 5; for (let i = n * 16; i < n * (h - 2) - n; i++) { const c = v[i]; if (c < lo || c > hi || v[i + n] || v[i + n * 2]) continue; for (const q of [1, -1, w, -w]) if (!v[i + q] && !v[i + q - n]) { v[i] = AT[G] + 6; break; } } });   // (its last line: a pale edge on everything that looks up)
  /* ---------- how they end (DIE, END above) ---------- */
  /* the same figure, dn cubes down in the floor */
  const sunk = (F, dn) => { const n = F.w * F.d; return fig(F.w, F.h, F.d, ({v}) => { v.set(F.v.subarray(n * dn)); }); };
  /* the figure turned over sideways by a, round a point y0 up; what ends up under the floor is not there */
  const rolled = (F, a, y0, y1) => { const cs = Math.cos(a), sn = Math.sin(a); return fig(44, 34, F.d, ({v, w, h, d}) => { const cx = w >> 1; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const p = x - cx, q = y - y1, X = Math.round(p * cs + q * sn) + F.cx, Y = Math.round(-p * sn + q * cs + y0); if (X < 0 || Y < 0 || X >= F.w || Y >= F.h) continue; for (let z = 0; z < d; z++) v[x + w * (z + d * y)] = F.v[X + F.w * (z + d * Y)]; } }); };
  /* a crawler with its legs c drawn in (0 spread, 1 shut), as it stands: rolled() lays it on its back. o: is there still light in it */
  const spent = (c, o) => fig(40, 34, 38, ({set, blob, rod}) => { const Y = 8, S = lump('sh', 5, 3), m = (a, b) => a + (b - a) * c;
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const z = [-6, -2, 2, 6][i], j = (n3(s, i, 2) - .5) * 3 * (1 - c * .5), hip = [s * 4, 6 + Y, z * .8], kn = [s * m(11, 9) + j, m(8, 5) + j, z * m(1.6, 1.1)], ft = [s * m(16, 2.5) + j, m(1, 2) + j, z * m(2.1, .7)]; rod(hip, kn, 2, (k, q) => AT.sh + (q ? 4 : 2)); rod(kn, ft, 2, k => AT.sh + (k > .8 ? 1 : k > .4 ? 2 : 3)); }
    blob(0, 8.5 + Y, -5, 7.4, 6.2, 7.6, (x, y, z) => S(x, y, z)); blob(0, 7 + Y, 5, 4.8, 4.2, 4.8, (x, y, z) => y < 5 + Y ? AT.sh + 4 : AT.sh + 3);
    for (const [x, z, h] of [[-3, -7, 4], [3, -4, 4], [0, -9, 5]]) rod([x, 13 + Y, z], [x * 1.3, 13 + Y + h, z - 1.5], 1, k => k > .5 && o ? AT.hot : AT.sh + 5);
    for (const s of [-1, 1]) { rod([s * 2, 4 + Y, 9], [s * 1.2, 2 + Y, 11.5], 1, AT.bone + 2); for (const [x, y] of [[1.6, 8], [3.4, 9]]) for (const q of [9.4, 8.4]) set(s * x, y + Y, q - (y - 8) * .8, o ? HOT + 1 : AT.sh + 1); } });
  /* a stone man coming down: he is cut in rough stones, every one falls on its own, a little later the higher it was, and rolls outwards. k: 0 whole, 1 a heap */
  const fallen = (F, k, G) => fig(76, 64, 76, ({set}) => { const s = 11, M = new Map(), n = F.w * F.d;
    for (let y = 0, i = 0; y < F.h; y++) for (let z = 0; z < F.d; z++) for (let x = 0; x < F.w; x++, i++) { let c = F.v[i]; if (!c) continue; const X = x - F.cx, Z = z - F.cz, a = Math.round((X + n3(y >> 3, z >> 3, 3) * 3) / s), b = Math.floor((y + n3(x >> 3, z >> 3, 5) * 3) / s), e = Math.round((Z + n3(x >> 3, y >> 3, 7) * 3) / s), id = a + 50 + 100 * (b + 100 * (e + 50)); let m = M.get(id);
      if (!m) { const r = n3(a, b, e), q = n3(e, a, b), t = Math.max(0, k * 1.25 - b * .05 - r * .1), L = Math.hypot(a, e) || 1, an = q * TAU, out = Math.min(1, t * 1.15) * (2 + r * 9 + b * 1.1), rest = Math.max(0, (1.7 - L * .55) * 5 * (.35 + q * .9)), dy = Math.max(Math.min(0, rest - b * s), -78 * t * t); m = [(a || e ? a / L : Math.cos(an)) * out, dy, (a || e ? e / L : Math.sin(an)) * out]; M.set(id, m); }
      if (c >= HOT && c < AT.kh && k > .45) c = AT[G] + 1; set(X + m[0], y + m[1], Z + m[2], c); } });
  /* the worm bent over backwards by B, r1 as thick as it was. o: is there still fire in its mouth */
  const bent = (B, len, r1, o) => fig(40, 50, 104, function* ({blob, set}) { const n = 46, st = len / n; let y = 0, z = 0, th = 0; const RG = []; for (let i = 0; i <= n; i++) { if (i % 6 === 5) yield; const k = i / n, r = (8.2 - k * 1.4) * r1; th = B * Math.min(1, k * 2.4) * (1 + .12 * Math.sin(k * 9)); y = Math.max(i < 6 ? 0 : r * .72, y + Math.cos(th) * st); z -= Math.sin(th) * st; const Y0 = y, Z0 = z; if (i % 6 === 2 && i > 5) RG.push([y, z, th, r]); blob(0, Y0, Z0, r, r * (B > .6 ? .92 : .5), r, (x, Y, Z) => AT.wm + (Y > Y0 + r * .42 || Z > Z0 + r * .5 ? 4 : 2 + (n3(x >> 1, i >> 1, Z >> 1) > .7 ? 1 : 0))); }
    for (const [a, b, q, r] of RG) for (let k = 0; k < 150; k++) { const e = k / 150 * TAU, c = Math.cos(e) * (r + .9), f = Math.sin(e) * (r + .9); for (const o of [0, 1]) set(c, a + f * Math.sin(q) + o * Math.cos(q), b + f * Math.cos(q) - o * Math.sin(q), AT.wm + (f > r * .3 ? 2 : 1)); }   // its rings
    const D = [Math.cos(th), -Math.sin(th)], U = [Math.sin(th), Math.cos(th)], q = 7.2 * r1; yield; blob(0, y + D[0] * 1.5, z + D[1] * 1.5, q, q, q, (x, Y, Z) => { const a = Y - y - D[0] * 1.5, b = Z - z - D[1] * 1.5, f = a * D[0] + b * D[1], e = Math.hypot(x, a * U[0] + b * U[1]); return f < 1 || e > q * .84 ? AT.wm + (a > q * .4 ? 4 : 3) : e > q * .64 ? AT.wm + 1 : f > q * .5 ? 0 : o ? e > q * .28 ? HOT : HOT + 1 : AT.wm; });
    for (let a = 0; a < 10; a++) { const c = Math.cos(a * .628), e = Math.sin(a * .628); for (let j = 0; j < 4; j++) { const R = q * .82 - j * .7, f = q * .45 + 1 + j; set(c * R, y + D[0] * f + U[0] * e * R, z + D[1] * f + U[1] * e * R, AT.bone + (j > 1 ? 2 : 1)); } } });
  const MAKE = {
    /* f: 0 thrown over, 1 on its back, 2-4 the legs come in and twitch, 5-7 sinking */
    crawlx: f => f > 4 ? sunk(figOf('crawlx', 3), (f - 4) * 5) : rolled(spent([0, 0, .45, 1, .72][f], f < 2), f ? Math.PI : 1.9, f ? 22 : 16, f ? 0 : 13),
    /* f: 0 stretched, 1-3 going over, 4 lying, 5 limp, 6-8 back down */
    wormx: f => f > 5 ? sunk(figOf('wormx', 5), (f - 5) * 4) : bent(...[[.12, 40, 1, 1], [.55, 40, 1, 1], [1.1, 39, 1, 1], [1.62, 38, 1, 0], [1.56, 37, .95, 0], [1.6, 35, .82, 0]][f]),
    /* f: 0-7 coming apart, 8-10 sinking */
    guardx: f => f > 7 ? sunk(figOf('guardx', 7), (f - 7) * 6) : fallen(figOf('guard', 7), (f + 1) / 8, 'gd'), kingx: f => f > 7 ? sunk(figOf('kingx', 7), (f - 7) * 6) : fallen(figOf('king', 7), (f + 1) / 8, 'kg'),
    /* f: 0-3 walking, 4 asleep, 5 crouched, 6 in the air, 7 out of breath */
    crawl: f => fig(38, 24, 38, function* ({set, blob, rod}) { const Y = f === 4 ? -3 : f === 5 ? -2.5 : f === 6 ? 3 : f === 7 ? -2 : f % 2 ? .6 : 0, S = lump('sh', 5, 3), out = f === 4 ? .62 : f === 5 ? 1.08 : f === 6 ? .9 : f === 7 ? 1.12 : 1;
      for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const z = [-6, -2, 2, 6][i], g = f < 4 ? (i + (s > 0 ? 1 : 0)) % 2 : 0, w = f < 4 ? [1, 0, -1, 0][f] * (g ? 1 : -1) * 3 : 0, li = f < 4 && f % 2 && (f === 1) === !!g ? 3 : 0, bk = f === 6 ? -5 : 0;
        const hip = [s * 4, 7 + Y, z * .8], kn = [s * 10.5 * out, 12 + Y * .3 + li + (f === 5 ? 3 : 0), z * 1.5 + w * .6 + bk * .5], ft = [s * 15.5 * out, f === 6 ? 4 : li, z * 2 * out + w + bk]; rod(hip, kn, 2, (k, q) => AT.sh + (q ? 4 : 2)); rod(kn, ft, 2, k => AT.sh + (k > .8 ? 1 : k > .4 ? 2 : 3)); }
      yield;
      blob(0, 8.5 + Y, -5, 7.4, 6.2, 7.6, (x, y, z) => y > 11.5 + Y && Math.abs(x) < 1.2 ? AT.sh + 5 : S(x, y, z)); blob(0, 7 + Y, 5, 4.8, 4.2, 4.8, (x, y, z) => y > 9 + Y ? AT.sh + 4 : AT.sh + 3);
      yield; for (const [x, z, h] of [[-3, -7, 4], [3, -4, 4], [0, -9, 5], [0, -2, 3]]) rod([x, 13 + Y, z], [x * 1.3, 13 + Y + h, z - 1.5], 1, k => k > .5 ? AT.hot : AT.sh + 5);   // the shards on its back
      for (const s of [-1, 1]) { rod([s * 2, 4 + Y, 9], [s * 1.2, 2 + Y, 11.5], 1, AT.bone + 2); if (f !== 4) for (const [x, y] of [[1.6, 8], [3.4, 9]]) set(s * x, y + Y, 9.4 - (y - 8) * .8, f === 7 ? AT.sh + 5 : HOT + 1), set(s * x, y + Y, 8.4, f === 7 ? AT.sh : HOT + 1); } }),
    /* f: how far out it is, 0 to 4; 5 hurt */
    worm: f => fig(40, 44, 40, function* ({blob, set}) { const up = f === 5 ? 34 : [8, 18, 28, 36, 34][f], n = 44; for (let i = 0; i <= n; i++) { if (i % 6 === 5) yield; const k = i / n, y = up * (1 - (1 - k) ** 1.5) * 1.0 - 1, z = (f === 5 ? -8 : 10) * k * k * (up / 36), r = 8.4 - k * 1.6 + (i % 7 < 2 ? -1.1 : i % 7 < 4 ? .5 : 0); blob(0, y, z, r, 2.2, r, (x, Y, Z) => AT.wm + (i % 7 < 2 ? 1 : Z > z + r * .35 ? 4 : i % 7 === 4 ? 4 : 2 + (n3(x >> 1, i >> 1, Z >> 1) > .7 ? 1 : 0))); }
      const top = up - 1, z = (f === 5 ? -8 : 10) * (up / 36); blob(0, top + 1.5, z + 1, 7.4, 3.2, 7.4, (x, y, Z) => { const d = Math.hypot(x, Z - z - 1); return d > 6 ? AT.wm + 4 : d > 4.6 ? AT.wm + 1 : d > 2 ? HOT : HOT + 1; }); for (let a = 0; a < 10; a++) { const c = Math.cos(a * .628), s = Math.sin(a * .628); for (let q = 0; q < 4; q++) set(c * (6.2 - q * .7), top + 4 + q, z + 1 + s * (6.2 - q * .7), AT.bone + (q > 1 ? 2 : 1)); } }),
    hump: f => fig(36, 9, 36, ({blob, box}) => { const E = (x, y, z) => { const q = n3(x >> 2, f, z >> 2); return AT.ea + (q > .75 ? 3 : q > .4 ? 2 : 1); }; blob(0, -1, 0, 13, f ? 6.4 : 5.6, 12, E); for (let i = 0; i < 9; i++) { const a = i * .7 + f, r = 9 + n3(i, f, 1) * 5; blob(Math.cos(a) * r, 0, Math.sin(a) * r, 2.6, 2 + n3(i, f, 2) * 2.4, 2.4, (x, y) => AT.ea + (y > 1 ? 3 : 2)); } }),
    /* the hole it came out of */
    rim: () => fig(36, 6, 36, ({blob}) => { for (let i = 0; i < 14; i++) { const a = i / 14 * TAU, r = 11.5 + n3(i, 4, 1) * 2; blob(Math.cos(a) * r, 0, Math.sin(a) * r, 3.2, 2.4 + n3(i, 5, 2) * 2.4, 3, (x, y) => AT.ea + (y > 2 ? 3 : y > 0 ? 2 : 1)); } }),
    /* f: 0-3 walking, 4 asleep, 5 arms up, 6 slam, 7 reeling */
    /* f: 0-3 walking, 4 asleep (a heap of rock), 5 both arms over his head, 6 just slammed, 7 reeling. Deep as well as wide: from the side he is a stooped man with his head out in front, arms you can see and an eye on every side but the back */
    guard: f => stoneman(f, 'gd'), king: f => stoneman(f, 'kg'), hat: f => stoneman(f, 'gd', 1),
    cart: f => fig(28, 28, 38, ({set}) => { const G = [[-6, -2, 19, 4.4], [1, 1, 20, 4.8], [7, -2, 19, 4.2], [-3, 3, 18.4, 3.8], [5, 3, 18.4, 3.8], [-9, 2, 18, 3.2]];
      for (let u = -18; u < 19; u++) for (let v = -13; v < 14; v++) for (let y = 0; y < 26; y++) { const a = Math.abs(u), b = Math.abs(v), hl = 11.4 + (y - 6) * .24, hw = 7.4 + (y - 6) * .2; let c = 0;
        if (y <= 8 && b > 4 && b < 8 && y > 0) { const q = Math.min(Math.hypot(u - 7, y - 4.6), Math.hypot(u + 7, y - 4.6)), sp = Math.abs(((Math.atan2(y - 4.6, u - Math.sign(u) * 7) + f * .5) % .785 + .785) % .785 - .39) < .14; if (q < 3.6) c = AT.ir + (q < 1.2 ? 3 : q < 2.4 ? sp ? 2 : 0 : 2); }
        if (y > 4 && y < 7 && a <= 13 && b <= 5) c = AT.ir + (a > 11 ? 2 : 0); if (y > 6 && y < 18 && a <= hl && b <= hw) { const wl = a > hl - 2 || b > hw - 2; if (y < 8 || wl) { const co = a > hl - 3.2 && b > hw - 3.2; c = y > 15 ? AT.ir + (y === 17 ? 3 : 2) : a < 1.6 || co ? AT.ir + (y % 5 === 2 ? 3 : 1) : AT.tub + ((y - 7) % 3 === 0 ? 0 : 1 + (n3((y - 7) / 3 | 0, u > 0, v > 0) * 3 | 0)); } else if (y < 16) c = AT.ir; }
        if (!c && y > 13) { let bi = -1, m = 9; G.forEach((g, n) => { const d = Math.sqrt((u - g[0]) ** 2 + (v - g[1]) ** 2 + ((y - g[2] + 2) * 1.1) ** 2) / g[3]; if (d < m) { m = d; bi = n; } }); if (m < 1 && a < hl - 1 && b < hw - 1) { const t = (y - G[bi][2] + 2) / G[bi][3]; c = bi === 1 || bi === 5 ? AT.gold + (t > .6 ? 2 : t > 0 ? 1 : 0) : AT.rock + (t > .62 ? 3 : t > .1 ? 2 : 1); } }
        if (u > hl - 1 && u < hl + 2.5 && y > 9 && y < 14 && b < 2.6) c = u > hl + 1 ? HOT + 2 : AT.ir + 1;   // a lamp on the front of it
        if (c) set(v, y, u, c); } }),
    slab: f => fig(30, 6, 28, ({box}) => box(-13, 0, -12, 13, 5, 12, (x, y, z) => { if (Math.abs(x + .5) + Math.abs(z + .5) > 21 - (y === 4 ? 1.5 : 0) || Math.abs(x + .5) > 12.5 - (y === 4 ? 1 : 0)) return 0; const c = Math.abs(z - Math.sin(x * .5 + f) * 3 - (f ? 3 : -2)) < .8 || Math.abs(x - Math.sin(z * .6 + f * 2) * 2 - (f ? -5 : 4)) < .7 && z > 0; return y < 4 ? AT.st + 1 + (y > 1 ? 1 : 0) : c ? AT.st + 1 : AT.st + 3 + (n3(x >> 2, f, z >> 2) > .55 ? 1 : 0); }))
  };
  /* from the game's own camera. In 3D a square is 32 cubes wide and a cube is a dot; on the old flat map half that */
  let CAM = null; function camNow() { const three = in3() && W3D.cur, H = three && W3D.cur.H, k = three ? H.yaw.toFixed(3) + '|' + H.tilt.toFixed(3) : 'flat'; if (CAM && CAM.k === k) return CAM;
    let ex, ey, ez; if (three) { const o = H.at(300, 16, 600), q = (a, b, c) => { const p = H.at(300 + a, 16 + b, 600 + c); return [(p[0] - o[0]) / 100, (p[1] - o[1]) / 100]; }; ex = q(100, 0, 0); ey = q(0, 100, 0); ez = q(0, 0, 100); } else { ex = [.5, 0]; ey = [0, -.4]; ez = [0, .4]; }
    const A = [ex[0], ey[0], ez[0]], B = [ex[1], ey[1], ez[1]]; let V = [A[1] * B[2] - A[2] * B[1], A[2] * B[0] - A[0] * B[2], A[0] * B[1] - A[1] * B[0]]; const L = Math.hypot(...V) * (V[1] < 0 ? -1 : 1); V = V.map(q => q / L);
    const aa = A[0] ** 2 + A[1] ** 2 + A[2] ** 2, bb = B[0] ** 2 + B[1] ** 2 + B[2] ** 2, ab = A[0] * B[0] + A[1] * B[1] + A[2] * B[2], dt = aa * bb - ab * ab; for (const q in PICS) delete PICS[q];
    return CAM = {k, A, B, V, aa, bb, ab, dt, sx: Math.hypot(ex[0], ez[0]), ey, ez, px: (u, v) => { const a = (u * bb - v * ab) / dt, b = (v * aa - u * ab) / dt; return [A[0] * a + B[0] * b, A[1] * a + B[1] * b, A[2] * a + B[2] * b]; }, yaw: Math.atan2(ex[1], ex[0]), three}; }
  const PICS = {}, SHADE = [.7, .84, 1, 1.14];
  let made = 0; const LAST = {};
  /* a creature's picture, at most one new one a frame: until its turn comes the last one stays (or, never seen before, it is not there yet: a frame or two) */
  function look(id, k, f, h) { const key = k + f + '|' + h; camNow(); if (!PICS[key] && made) { const l = LAST[id]; return l && l.k === CAM.k ? l.r : null; } if (!PICS[key]) made++; const r = shot(k, f, h); LAST[id] = {k: CAM.k, r}; return r; }
  function shot(k, f, h) {   // h: which of 16 ways it faces. Gives {c: the picture, e: only what glows in it}; the foot is in the middle of it, from left to right, and foot rows down
    const C = camNow(), key = k + f + '|' + h; let r = PICS[key]; if (r) return r; const F = figOf(k, f), a = h / 16 * TAU, cs = Math.cos(a), sn = Math.sin(a), R = Math.ceil(Math.hypot(F.w, F.d) / 2 * (C.three ? 1 : .5)) + 2, up = Math.ceil(F.h * Math.abs(C.ey[1]) + R * .8) + 2, W = R * 2, H = up + Math.ceil(R * .8) + 2;
    const im = new ImageData(W, H), d = im.data, V = C.V, far = Math.hypot(F.w, F.h, F.d) + 6; let ed = null; const mv = [V[0] * cs - V[2] * sn, V[1], V[0] * sn + V[2] * cs];
    const [A0, A1, A2] = C.A, [B0, B1, B2] = C.B, {aa, bb, ab, dt} = C, [m0, m1, m2] = mv, Fv = F.v, Fw = F.w, Fh = F.h, Fd = F.d, z0 = Math.abs(m0) < 1e-6, z1 = Math.abs(m1) < 1e-6, z2 = Math.abs(m2) < 1e-6, ax = Math.abs(1 / m0), ay = Math.abs(1 / m1), az = Math.abs(1 / m2), dx = m0 > 0 ? -1 : 1, dy = m1 > 0 ? -1 : 1, dz = m2 > 0 ? -1 : 1;
    /* how bright each side of a cube is: from the left and right, from the front and back, on top */
    const lit = (nx, nz) => { const wx = nx * cs + nz * sn, wz = -nx * sn + nz * cs, g = wz * .7 - wx * .5; return SHADE[g > .45 ? 2 : g > -.1 ? 1 : 0]; }, LX = [lit(-1, 0), lit(1, 0)], LZ = [lit(0, -1), lit(0, 1)];
    for (let py = 0; py < H; py++) for (let px = 0; px < W; px++) { const u = px + .5 - R, w = py + .5 - up, a_ = (u * bb - w * ab) / dt, b_ = (w * aa - u * ab) / dt, p0 = A0 * a_ + B0 * b_, p2 = A2 * a_ + B2 * b_, ox = p0 * cs - p2 * sn + F.cx, oy = A1 * a_ + B1 * b_, oz = p0 * sn + p2 * cs + F.cz;
      /* only the bit of the line that is inside the box */ let t1 = far, t0 = -far, q0, q1; if (z0) { if (ox < 0 || ox >= Fw) continue; } else { q0 = -ox / m0; q1 = (Fw - ox) / m0; if (q0 > q1) { const q = q0; q0 = q1; q1 = q; } if (q0 > t0) t0 = q0; if (q1 < t1) t1 = q1; }
      if (z1) { if (oy < 0 || oy >= Fh) continue; } else { q0 = -oy / m1; q1 = (Fh - oy) / m1; if (q0 > q1) { const q = q0; q0 = q1; q1 = q; } if (q0 > t0) t0 = q0; if (q1 < t1) t1 = q1; }
      if (z2) { if (oz < 0 || oz >= Fd) continue; } else { q0 = -oz / m2; q1 = (Fd - oz) / m2; if (q0 > q1) { const q = q0; q0 = q1; q1 = q; } if (q0 > t0) t0 = q0; if (q1 < t1) t1 = q1; }
      if (t1 < t0) continue;   /* then from cube to cube along the line, from the camera's side */
      let X0 = Math.floor(ox + m0 * (t1 - .001)), Y0 = Math.floor(oy + m1 * (t1 - .001)), Z0 = Math.floor(oz + m2 * (t1 - .001)), side = 3;
      const px0 = ox + m0 * t1, py0 = oy + m1 * t1, pz0 = oz + m2 * t1; let tx = (dx < 0 ? px0 - X0 : X0 + 1 - px0) * ax, ty = (dy < 0 ? py0 - Y0 : Y0 + 1 - py0) * ay, tz = (dz < 0 ? pz0 - Z0 : Z0 + 1 - pz0) * az;
      for (let g = 0; g < 260; g++) { const inn = X0 >= 0 && Y0 >= 0 && Z0 >= 0 && X0 < Fw && Y0 < Fh && Z0 < Fd; if (g > 2 && !inn) break; const v = inn ? Fv[X0 + Fw * (Z0 + Fd * Y0)] : 0;
        if (v) { const s = side === 0 ? LX[dx < 0 ? 1 : 0] : side === 2 ? LZ[dz < 0 ? 1 : 0] : SHADE[3], col = COL[v], j = (py * W + px) * 4; if (v >= HOT) { d[j] = col[0]; d[j + 1] = col[1]; d[j + 2] = col[2]; if (!ed) ed = new ImageData(W, H); const e = ed.data; e[j] = col[0]; e[j + 1] = col[1]; e[j + 2] = col[2]; e[j + 3] = 255; } else { d[j] = Math.min(255, col[0] * s); d[j + 1] = Math.min(255, col[1] * s); d[j + 2] = Math.min(255, col[2] * s); } d[j + 3] = 255; break; }
        if (tx < ty && tx < tz) { X0 += dx; tx += ax; side = 0; } else if (ty < tz) { Y0 += dy; ty += ay; side = 1; } else { Z0 += dz; tz += az; side = 2; } } }
    if (k !== 'hump' && k !== 'rim') outline(d, W, H); if (k === 'slab') { const c = mk(W, H); c.getContext('2d').putImageData(im, 0, 0); return PICS[key] = {c, foot: up, w: W, h: H, ox: R}; }
    const A = crop(im), E = ed && crop(ed); return PICS[key] = {c: A.c, w: A.c.width, h: A.c.height, ox: R - A.x, foot: up - A.y, e: E && E.c, ex: E && R - E.x, ey: E && up - E.y}; }
  /* the navy line round it (mine.js navyEdge), on the dots themselves: asking a canvas for its picture back is slow */
  function outline(d, W, H) { const E = []; for (let y = 0, i = 3; y < H; y++) for (let x = 0; x < W; x++, i += 4) if (!d[i] && (x < W - 1 && d[i + 4] || x && d[i - 4] || y < H - 1 && d[i + W * 4] || y && d[i - W * 4])) E.push(i - 3); for (const i of E) { d[i] = 1; d[i + 1] = 3; d[i + 2] = 46; d[i + 3] = 255; } }
  /* only the part with something in it: what stands in front of a thing is worked out for every dot of its picture, every time it moves */
  function crop(im) { const w = im.width, h = im.height, d = im.data; let a = w, b = h, p = 0, q = 0; for (let y = 0, i = 3; y < h; y++) for (let x = 0; x < w; x++, i += 4) if (d[i]) { if (x < a) a = x; if (x > p) p = x; if (y < b) b = y; if (y > q) q = y; } if (p < a) { a = b = 0; p = w - 1; q = h - 1; } const o = mk(p - a + 1, q - b + 1); o.getContext('2d').putImageData(im, -a, -b); return {c: o, x: a, y: b}; }
  const white = (r, k) => { const n = k > 1 ? 'w9' : 'w8'; if (r[n]) return r[n]; const c = mk(r.w, r.h), x = c.getContext('2d'); x.drawImage(r.c, 0, 0); x.globalCompositeOperation = 'lighter'; x.globalAlpha = .6; x.drawImage(r.c, 0, 0); x.globalCompositeOperation = 'source-atop'; x.globalAlpha = k > 1 ? .5 : .22; x.fillStyle = '#ffe9dc'; x.fillRect(0, 0, r.w, r.h); return r[n] = c; };   // just hit: lit up, its own shading still there; the last blow is brighter
  const dir16 = a => ((Math.round(a / TAU * 16) % 16) + 16) % 16;
  /* flat pictures on the floor: shadows, the ring, the grates' steam */
  const FLT = {}; function shade(r) { const C = camNow(), k = 'sh' + r + C.k; if (FLT[k]) return FLT[k]; const w = Math.round(r * (C.three ? 1 : .5)), h = Math.round(w * Math.abs(C.three ? Math.sin(W3D.cur.H.tilt) : .7)), c = mk(w * 2 + 2, h * 2 + 2), x = c.getContext('2d'); x.fillStyle = 'rgba(9,6,18,.46)'; for (let j = -h; j <= h; j++) { const q = Math.round(w * Math.sqrt(Math.max(0, 1 - (j / (h + .5)) ** 2))); x.fillRect(w + 1 - q, h + 1 + j, q * 2, 1); } return FLT[k] = c; }
  const CLEAR = {}, room = r => { const w = Math.ceil(r * (camNow().three ? 2 : 1) * 1.36) * 2 + 8; return CLEAR[w] || (CLEAR[w] = mk(w, Math.ceil(w * .8))); };   // nothing at all: only how much room the ring may take
  /* THE RING: where it lands. The same red ring as under a falling rock: it closes in as the moment comes */
  function ring(id, x, y, r, k) { if (r3()) { MN3.ring(x, y, r * 2 * (1.35 - .35 * k), k); return null; } const C = camNow(), z = C.three ? 2 : 1, sq = C.three ? Math.sin(W3D.cur.H.tilt) : .78; const B = room(r); return {img: B, w3k: 'ring' + id, x: x - B.width / 2, y: y - B.height / 2, base: .5, glow: true, after: () => { const cx = Math.round(X(x)), cy = Math.round(Y(y)), rx = Math.round(r * z * (1.35 - .35 * k)), ry = Math.round(rx * sq), hot = k > .75 && Math.floor(performance.now() / 60) % 2, b = .5 + .5 * Math.sin(performance.now() / (90 - 40 * k));
    const row = (R0, R1, j) => R1 * Math.sqrt(Math.max(0, 1 - (j / R0) ** 2)); for (let j = -ry - 1; j <= ry + 1; j++) { const o1 = Math.round(row(ry + 1.5, rx + 1.5, j)), a = Math.round(row(ry + .5, rx + .5, j)), i = Math.round(row(Math.max(1, ry - 1.5), rx - 1.8, j)), i1 = Math.round(row(Math.max(1, ry - 2.5), rx - 2.8, j)); const L = (p, q, c) => { if (q > p) { lx.fillStyle = c; lx.fillRect(cx - q, cy + j, q - p, 1); lx.fillRect(cx + p, cy + j, q - p, 1); } };
      L(0, i1, `rgba(255,40,40,${(.13 + .16 * b + .12 * k).toFixed(2)})`); L(i1, i, ringEdge() || 'rgba(20,2,6,.8)'); L(i, a, hot ? '#ff9a8a' : '#ff2b2b'); L(a, o1, 'rgba(20,2,6,.8)'); } }}; }
  /* steam: round puffs climbing out of a grate. f: 0-2 spitting, 3-8 blowing */
  function steam(f, v) { const k = 'stm' + f + v % 3; if (FLT[k]) return FLT[k]; v %= 3; const c = mk(44, 68), x = c.getContext('2d'), T = ['#7d829c', '#a9b0c6', '#d3dae7', '#f6f9ff'], DI = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
    const ball = (cx, cy, r, a) => { cx = Math.round(cx); cy = Math.round(cy); const R = Math.ceil(r); for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) { const e = Math.hypot(i, j); if (e > r) continue; const px = cx + i, py = cy + j; if (a * 16 <= DI[(px & 3) + 4 * (py & 3)]) continue; const l = (-i * .45 - j * .9) / r; x.fillStyle = T[l > .62 ? 3 : l > .05 ? 2 : l > -.6 ? 1 : 0]; x.fillRect(px, py, 1, 1); } };
    if (f < 3) for (let i = 0; i < 6; i++) { const q = (i / 6 + f / 3 + n3(i, v, 4) * .3) % 1; ball(13 + n3(i, v, 1) * 18 + Math.sin(q * 5 + i) * 1.5, 60 - q * 21, 1.6 + q * 2.4, 1.1 - q * .75); }
    else { const L = []; for (let i = 0; i < 26; i++) L.push([(i / 26 + (f - 3) / 6 + n3(i, v, 7) * .02) % 1, i]); L.sort((a, b) => b[0] - a[0]); for (const [q, i] of L) { const w = 3 + 12.5 * Math.pow(q, .7); ball(22 + (n3(i, v, 1) - .5) * 2 * w, 60 - q * 50 + (n3(i, v, 2) - .5) * 5, 2.8 + q * 5.2, q < .5 ? 1 : 1.55 - q * 1.35); } for (let j = 0; j < 17; j++) { x.fillStyle = j % 5 < 3 ? '#ffffff' : '#dfe6f2'; for (const o of [-6, 0, 6]) x.fillRect(22 + o - 1 + ((j + f) % 3 === 0 ? 1 : 0), 61 - j, 2, 1); } } return FLT[k] = c; }
  function signal(on) { const k = 'sig' + on; if (FLT[k]) return FLT[k]; return FLT[k] = pxIcon(['..KKKKK..', '.KIIIIIK.', 'KIKKKKKIK', 'KIKRWRKIK', 'KIKRRRKIK', 'KIKKKKKIK', '.KIIIIIK.', '..KKIKK..', '...KIK...', '...KIK...', '...KIK...', '...KIK...', '...KIK...', '...KIK...', '...KIK...', '..KIIIK..', '..KKKKK..'], {K: '#181425', I: '#59627a', R: on ? '#ff3a2c' : '#4a2030', W: on ? '#ffd8c0' : '#5c2c3c'}); }

  /* is it on the screen? (each thing drawn has to be cut out behind whatever stands in front of it, so nothing off the screen is sent) */
  const near = (x, y, e = 26) => { const C = camNow(), m = me(), dx = (x - m.x) * 2, dz = (y - m.y) * 2, u = C.A[0] * dx + C.A[2] * dz, v = C.B[0] * dx + C.B[2] * dz, h = C.three ? 16 : 70; return Math.abs(u) < cam.lw / 2 + e + h && v > -cam.lh / 2 - e - h && v < cam.lh / 2 + e + 24 + h; };
  /* a finished picture as a real image: the 3D world paints a canvas afresh every 45 ms, but an image only when it changes (measured: that was most of what a frame cost down here) */
  const IMGS = new WeakMap(), pic = c => { let i = IMGS.get(c); if (!i) { i = new Image(); i.src = c.toDataURL(); IMGS.set(c, i); } return i.complete && i.naturalWidth ? i : c; };
  let KN = null, TC = null; function put(objs, id, r, x, y, h, wh) { if (!r) return; if (TC && id === 'cr' + TC.id) { const q = r.foot + h; TC.tall = TC.tall ? TC.tall + (q - TC.tall) * (Math.abs(q - TC.tall) > 30 ? 1 : .22) : q; }   /* its highest dot, a little behind so that the bar over it (arms.js) does not shake */ if (wh && KN) { x += KN[0]; y += KN[1]; } objs.push({img: pic(wh ? white(r, wh) : r.c), w3k: id + (wh ? 'w' + wh : ''), x: x - r.ox, y: y - r.foot - h, base: y, glow: wh, w3f: [x, y]}); if (r.e) objs.push({img: pic(r.e), w3k: id + 'e', x: x - r.ex, y: y - r.ey - h, base: y + .02, glow: true, w3f: [x, y + .02]}); }
  const flat = (objs, id, c, x, y, al, glow) => objs.push({img: pic(c), w3k: id, x: x - c.width / 2, y: y - c.height / 2, base: 0, alpha: al, glow});
  /* THE THINGS DOWN HERE AS REAL THINGS (24 Dec 2026): the cart, the slabs and the earth the worm throws up are the same cubes as before, given to the 3D world as models (P3, p3d.js) instead of drawn as a picture */
  const r3 = () => typeof on3m === 'function' && on3m(), TKS = [];
  function solid(k, f) { let n = 'md' + k + f; if (k !== 'cart') { let i = TKS.indexOf(TK); if (i < 0) { TKS.push(TK); i = TKS.length - 1; } n += '_' + i; } const F = figOf(k, f); P3.model(n, F.w, F.h, F.d, (put, C) => { const c = COL.map((q, i) => q && C(q[0] * 65536 + q[1] * 256 + q[2], i >= HOT ? 7 : 0)); for (let y = 0; y < F.h; y++) for (let z = 0; z < F.d; z++) for (let x = 0; x < F.w; x++) { const v = F.v[x + F.w * (z + F.d * y)]; if (v) put(x, y, z, c[v]); } }, {pv: [F.cx + .5, 0, F.cz + .5]}); return n; }
  const ST3 = () => STONE3[1].map(hexRgb);
  function slab3(i, h, x, y) { let dx = 0, up = -5, o = {}; if (h.s === 1) { dx = Math.sin(h.t * 55) * (h.t > .4 ? .7 : .35); if (Math.random() < .3) P3.part(x + (Math.random() - .5) * 13, y + 6, -3, {vy: 0, vz: 8, g: 200, l: .5, s: 1, c: ST3()[1]}); } if (h.s === 2) { const k = h.t / .4; up -= k * k * 46; o = {pit: k * .35 * (i % 2 ? 1 : -1), rol: k * .3}; } if (h.s === 4) o = {fade: clamp(1 - h.t / .5, 0, .95)};
    P3.prop(solid('slab', i % 2), x + dx, y, up, {a: i % 3 === 0 ? Math.PI : 0, key: 'sl' + i, ns: 1, ...o}); }
  function rails3(q, s) { const m = me(), at = clamp((m.x - q.a[0]) * q.ux + (m.y - q.a[1]) * q.uy, 0, q.L), a = Math.max(-8, at - 120), b = Math.min(q.L + 8, at + 120), c = (a + b) / 2; if (b > a) P3.mark('rails', q.a[0] + q.ux * c, q.a[1] + q.uy * c, b - a, {n: P3.ang(q.ux, q.uy), d: [6], a: clamp(.35 + .65 * Math.min(1, q.t * 1.5) * (.55 + .45 * Math.sin(s * 13)), 0, 1), c: [[150, 20, 16], [255, 74, 52], [255, 208, 150]]}); }
  function cart3(q, n, x, y, a) { if (window.HOARD && HOARD.wants('cart')) { P3.prop('crownpiece2', x, y, 25, {a: a + .5, key: 'cp' + n, hide: 1}); P3.part(x, y, 28, {vx: rnd(-14, 14), vz: rnd(-14, 14), vy: 20, l: .5, em: 1, s: 1, c: [255, 226, 130]}); } P3.light(x + q.ux * 14, y + q.uy * 14, 12, 46, 0, .8); P3.prop(solid('cart', Math.floor(q.p / 5) % 2), x, y, Math.floor(q.p / 7) % 3 === 0 ? 1 : 0, {a, rol: Math.sin(q.p * .4) * .025, key: 'ct' + n, hide: 1});
    if (Math.random() < .7) P3.part(x - q.ux * 5, y - q.uy * 5, 2, {vx: -q.ux * 40 + (Math.random() - .5) * 50, vz: -q.uy * 40 + (Math.random() - .5) * 50, vy: 20 + Math.random() * 40, g: 260, l: .3, s: 1, em: 1, c: Math.random() < .5 ? [255, 210, 94] : [255, 140, 60]}); if (Math.random() < .3) P3.part(x, y, 20, {vx: -q.ux * 20, vz: -q.uy * 20, vy: 40, g: 300, b: 1, l: .7, s: 2, c: hexRgb(STONE3[0][2])}); }
  function steam3(x, y, st, n, t) { const c = [[125, 130, 156], [169, 176, 198], [218, 225, 237]]; if (st === 1) P3.vol('steam', x, y, 12, 26, {k: 1, s: n * .37, d: [24, 2, 4.6, 1.5], e: [9, 9, 0], c}); else P3.vol('steam', x, y, 26, 36, {k: 1, s: n * .37, d: [54, 4.5, 9.5, 1.9], e: [8, 17, 1], c}); }
  function hump3(c, id, w) { if (window.HOARD && HOARD.wants('worm') && Math.random() < .3) P3.part(c.x + rnd(-8, 8), c.y + rnd(-6, 6), 6, {vy: 22 + Math.random() * 20, l: .8, em: 1, s: 1 + (Math.random() * 2 | 0), c: Math.random() < .5 ? [255, 210, 94] : [255, 244, 190]}); const s = performance.now() / 1000, C = ST3(); P3.prop(solid('hump', w ? Math.floor(s * 14) % 2 : c.mv ? Math.floor(c.w / 5) % 2 : 0), c.x + (w ? Math.sin(s * 70) * .5 : 0), c.y, 0, {a: c.a, key: id + 'h', hide: 1}); if ((c.mv || w) && Math.random() < .5) P3.part(c.x + (Math.random() - .5) * 14, c.y + (Math.random() - .5) * 12, 3, {vx: (Math.random() - .5) * 30, vz: (Math.random() - .5) * 30, vy: 30 + Math.random() * (w ? 70 : 30), g: 280, b: 1, l: .6, s: 1 + (Math.random() * 2 | 0), c: C[Math.random() * 3 | 0]}); }
  function hat3(c) { P3.light(c.x, c.y + 3, 32, 34, 0, .4 + .1 * Math.sin(performance.now() / 420)); if (Math.random() < .1) P3.part(c.x + rnd(-7, 7), c.y, 46 + Math.random() * 12, {vy: 8, l: .8, em: 1, s: 1, c: [255, 232, 150]}); }
  function rim3(c, id) { P3.mark('hole', c.x, c.y, 11, {k: 1, d: [14], c: STONE3[1].slice(1).reverse().map(hexRgb), s: .3}); P3.prop(solid('rim', 0), c.x, c.y, 0, {key: id + 'r', hide: 1}); if (c.st === 'burst' && c.b3 !== c.t && c.t < .12) { P3.burst(c.x, c.y, 4, 12, {v: 80, up: 110, c: ST3(), l: .8}); } }
  function objs(L0, t) {
    if (!me()) return; const s = t / 1000; made = 0; const q3 = r3(), L = q3 ? {push: (...a) => { for (const o of a) if (o) L0.push(o); }} : L0;
    for (const i of D.slabs) { const h = MN.haz.get(i), [x, y] = S0(i); if (!h || h.s === 3 || !near(x, y)) continue; if (q3) { slab3(i, h, x, y); continue; } const r = shot('slab', i % 2, i % 3 === 0 ? 8 : 0), C = camNow(); let dx = 0, dy = 0, al = 1; if (h.s === 1) dx = Math.round(Math.sin(h.t * 55) * (h.t > .4 ? 1.2 : .6)); if (h.s === 2) { const k = h.t / .4; dy = k * k * 26; al = 1 - k; } if (h.s === 4) { al = h.t / .5; dy = (1 - al) * 8; }
      /* the foot of a flat thing is the middle of its picture */ if (!r.f) { const c = mk(r.w, r.w), q = c.getContext('2d'); q.drawImage(r.c, 0, Math.round(r.w / 2 - r.foot + 4 * Math.abs(C.ey[1]))); r.f = c; } flat(L, 'slab' + i, r.f, x + dx, y + dy, Math.round(al * 5) / 5); }
    D.lanes.forEach((q, n) => { const warn = q.ph === 1, on = q.ph === 2 || warn && Math.floor(q.t * 6) % 2 === 0 ? 1 : 0;
      { const sx = q.a[0] + q.ux * 12 + q.uy * 11, sy = q.a[1] + q.uy * 12 - q.ux * 11; if (near(sx, sy)) { if (q3) { P3.light(sx, sy, 25, on ? 34 : 1, 2, on ? .8 : 0); P3.prop('mnsig' + on, sx, sy, 0, {a: P3.yaw(q.ux, q.uy) + (q.ux ? -Math.sign(q.ux) * .6 : 0), key: 'sg' + n, hide: 1}); } else { const c = signal(on); L.push({img: pic(c), w3k: 'sig' + n, x: sx - c.width / 2, y: sy - c.height, base: sy, glow: !!on}); } } }
      if (warn && q3) rails3(q, s);
      if (warn && !q3) for (const i of q.c) { const [x, y] = S0(i); if (!near(x, y)) continue; flat(L, 'ln' + i, laneGlow(q.ux !== 0), x, y, Math.round((.5 + .5 * Math.min(1, q.t * 1.5) * Math.sin(s * 13)) * 4 + .6) / 5, true); }   // the rails shine red before it comes
      if (q.ph === 2 && q.p > 4 && q.p < q.L - 4) { const x = q.a[0] + q.ux * q.p, y = q.a[1] + q.uy * q.p; if (near(x, y)) { const a = Math.atan2(q.ux, q.uy); if (q3) { cart3(q, n, x, y, a); return; } const r = shot('cart', Math.floor(q.p / 5) % 2, dir16(a)), b = Math.floor(q.p / 7) % 3 === 0 ? 1 : 0; flat(L, 'cs' + n, shade(17), x, y, 1, true); put(L, 'cart' + n, r, x, y, b); } } });
    for (const j of D.jets) { const st = jetSt(j); if (!st) continue; j.c.forEach((i, n) => { const [x, y] = S0(i); if (!near(x, y)) return; if (q3) { steam3(x, y, st, n, t); return; } const c = st === 1 ? steam(Math.floor(s * 9 + n) % 3, n) : steam(3 + Math.floor(s * 13 + n * 2) % 6, n); L.push({img: pic(c), w3k: 'stm' + i, x: x - 22, y: y - 59, base: y + 5, glow: st === 2}); }); }
    for (const c of D.cr) { if (c.st === 'gone' || !near(c.x, c.y)) continue; const h = dir16(c.a), id = 'cr' + c.id, wh = c.fl > .05 ? c.st === 'die' ? 2 : 1 : 0; KN = c.kn || null; TC = c;
      if (c.st === 'die') { end3(L, c, id, h, wh, s, q3); continue; }
      if (c.k === 'crawl') { const f = {sleep: 4, wake: c.t > .3 ? 0 : 4, hunt: Math.floor(c.w / 4.5) % 4, crouch: 5, leap: 6, rest: 7, reel: 7, rear: 5, bite: c.t < .16 ? 6 : 7}[c.st], jit = c.st === 'crouch' ? Math.sin(s * 60) * .7 : 0, lu = c.st === 'rear' ? -3.5 * Math.min(1, c.t / .25) : c.st === 'bite' ? 8 * Math.max(0, 1 - Math.abs(c.t - .07) / .16) : 0, lx_ = Math.sin(c.a) * lu, ly_ = Math.cos(c.a) * lu; if (q3) P3.mark('shade', c.x, c.y, c.h > 3 ? 11 : 14, {a: .8}); else flat(L, id + 's', shade(c.h > 3 ? 9 : 12), c.x, c.y, 1, true); put(L, id, look(id, 'crawl', f, h), c.x + jit + lx_, c.y + ly_, c.st === 'rear' ? 2 : c.h, wh); if (c.st === 'rear') L.push(ring(id, c.to[0], c.to[1], 7, clamp(c.t / .4, 0, 1))); if (c.st === 'crouch' && c.to) L.push(ring(id, c.to[0], c.to[1], 9.5, clamp(c.t / .7, 0, 1))); if (c.st === 'leap') L.push(ring(id, c.to[0], c.to[1], 9.5, 1)); }
      else if (c.k === 'worm') { if (/under|away/.test(c.st)) { if (c.st === 'under' || c.t > .2) if (q3) hump3(c, id, 0); else put(L, id, look(id, 'hump', c.mv ? Math.floor(c.w / 5) % 2 : 0, h), c.x, c.y, 0); }
        else if (c.st === 'warn') { if (q3) hump3(c, id, 1); else put(L, id, look(id, 'hump', Math.floor(s * 14) % 2, h), c.x + Math.sin(s * 70) * .8, c.y, 0); L.push(ring(id, c.x, c.y, 11.5, clamp(c.t, 0, 1))); }
        else { const f = c.st === 'burst' ? Math.min(3, Math.floor(c.t / .045)) : c.st === 'dive' ? Math.max(0, 3 - Math.floor(c.t / .075)) : c.st === 'reel' ? 5 : c.t < .1 ? 3 : 4; if (q3) rim3(c, id); else put(L, id + 'r', look(id + 'r', 'rim', 0, 0), c.x, c.y - .3, 0); put(L, id, look(id, 'worm', f, dir16(c.a + (c.st === 'up' ? Math.sin(s * 3) * .35 : 0))), c.x, c.y, 0, wh); } }
      else { const f = {sleep: 4, wake: c.t < .3 ? 4 : c.t < .65 ? 7 : 0, walk: Math.floor(c.w / 6.5) % 4, wind: 5, slam: c.t < .9 ? 6 : 0, reel: 7}[c.st], jit = c.st === 'wake' ? Math.sin(s * 60) : c.st === 'wind' ? Math.sin(s * 50) * .5 : 0; if (q3) P3.mark('shade', c.x, c.y, 21, {a: .85}); else flat(L, id + 's', shade(19), c.x, c.y, 1, true); if (q3 && hat(c)) hat3(c); if (c.king && q3) { P3.light(c.x, c.y, 34, 60, 4, .55 + .15 * Math.sin(s * 2.2)); if (Math.random() < .16) P3.part(c.x + rnd(-9, 9), c.y - 3, 34 + Math.random() * 14, {vy: 12, vx: rnd(-4, 4), l: 1.3, em: 1, s: 1, c: Math.random() < .5 ? [61, 240, 143] : [201, 255, 223]}); }
        put(L, id, look(id + (c.king ? 'k' : hat(c) ? 'c' : ''), c.king ? 'king' : hat(c) ? 'hat' : 'guard', f, h), c.x + jit, c.y, 0, wh); if (c.st === 'wind') L.push(ring(id, c.to[0], c.to[1], 19, clamp(c.t / 1.1, 0, 1))); } }
  }
  function end3(L, c, id, h, wh, s, q3) { const g = c.k === 'guard', w = c.k === 'worm', sk = DIE[c.k][2], f = last(END[c.k], c.t), al = c.t < sk ? 1 : Math.max(0, 1 - (c.t - sk) / (DIE[c.k][0] - sk));
    if (w) { if (q3) rim3(c, id); else put(L, id + 'r', look(id + 'r', 'rim', 0, 0), c.x, c.y - .3, 0); } else { const r = g ? 21 : c.h > 4 ? 10 : 13; if (q3) P3.mark('shade', c.x, c.y, r, {a: .8 * al}); else flat(L, id + 's', shade(r - 2), c.x, c.y, Math.round(al * 5) / 5, true); }
    if (c.dk === 'king' && q3) P3.light(c.x, c.y, 24, 60, 4, .6 * al);
    if (g && c.t < .4) { put(L, id, look(id, c.dk, 7, h), c.x + Math.sin(s * 62) * (.5 + c.t * 3), c.y, 0, wh); return; }
    const a = w && c.t < .44 ? dir16(c.a + Math.sin(c.t * 24) * .75) : h; put(L, id, look(id, c.dk + 'x', f, a), c.x, c.y, c.h, wh); }
  function laneGlow(hor) { const C = camNow(), k = 'ln' + hor + C.k; if (FLT[k]) return FLT[k]; const c = mk(72, 72), x = c.getContext('2d'); x.fillStyle = '#ff4a34'; const u = C.three ? 1 : .5; for (const o of [-7, -6, -5, 5, 6, 7]) for (let a = -16; a < 16; a += .5) { const wx = hor ? a : o, wz = hor ? o : a; x.fillRect(Math.floor(36 + (C.A[0] * wx + C.A[2] * wz) * 1), Math.floor(36 + C.B[0] * wx + C.B[2] * wz), 1, 1); } return FLT[k] = c; }
  /* every frame, after the picture: only the falling */
  function fx(dt) { if (D.fall) falling(Math.min(dt, .05)); }
  function glow(L) { }
  /* the old flat map (no 3D): the still things, painted into the ground */
  function bake(x) { if (in3()) return; const G = MN.deep, F = (c, a, b, w, h) => { x.fillStyle = c; x.fillRect(a, b, w, h); }; for (const i of G.hole) { const X0 = (i % MGW) * CS, Y0 = ((i / MGW) | 0) * CS, n = MN.haz.get(i - MGW), up = n && (n.k === 'pit' || n.k === 'slab'); F('#07060f', X0, Y0, CS, CS); if (!up) { F('#3a2630', X0, Y0, CS, 2); F('#1b141f', X0, Y0 + 2, CS, 4); } }
    for (const i of G.plank) { const X0 = (i % MGW) * CS, Y0 = ((i / MGW) | 0) * CS; for (let k = 0; k < 4; k++) { F(k % 2 ? '#7a3a2c' : '#8f4a33', X0, Y0 + k * 4, CS, 3); F('#4a2026', X0, Y0 + k * 4 + 3, CS, 1); } } for (const j of D.jets) for (const i of j.c) { const X0 = (i % MGW) * CS, Y0 = ((i / MGW) | 0) * CS; F('#343a4e', X0 + 3, Y0 + 3, 10, 10); for (let k = 0; k < 3; k++) F('#0b0912', X0 + 4, Y0 + 5 + k * 3, 8, 1); }
    for (const l of D.lanes) for (const i of l.c) { const X0 = (i % MGW) * CS, Y0 = ((i / MGW) | 0) * CS; if (l.ux) { for (let k = 0; k < 4; k++) F('#4a2026', X0 + k * 4 + 1, Y0 + 3, 2, 10); F('#8f99b0', X0, Y0 + 5, CS, 1); F('#8f99b0', X0, Y0 + 10, CS, 1); } else { for (let k = 0; k < 4; k++) F('#4a2026', X0 + 3, Y0 + k * 4 + 1, 10, 2); F('#8f99b0', X0 + 5, Y0, 1, CS); F('#8f99b0', X0 + 10, Y0, 1, CS); } } }

  /* ---------- the sounds: the game's own beeps and hisses, quiet ---------- */
  Object.assign(SFX, {
    drail: () => { tone(196, .3, {type: 'triangle', vol: .035, to: 206}); tone(784, .12, {type: 'sine', vol: .012, at: .05}); },
    dcart: () => { hiss(.9, {vol: .07, lp: 320}); tone(74, .7, {type: 'sine', vol: .07, to: 58}); },
    dclack: () => { tone(150, .035, {type: 'triangle', vol: .055, to: 90}); hiss(.03, {vol: .03, bp: 1500}); },
    dspit: () => { for (let i = 0; i < 3; i++) hiss(.07, {vol: .022, hp: 3200, at: i * .24}); },
    dsteam: () => { hiss(.95, {vol: .045, bp: 2400}); hiss(.25, {vol: .04, hp: 4200}); },
    dslab: () => { hiss(.09, {vol: .05, bp: 1300}); tone(240, .05, {type: 'triangle', vol: .05, to: 170, at: .03}); },
    dslabf: () => { hiss(.35, {vol: .07, lp: 600}); tone(130, .3, {type: 'triangle', vol: .07, to: 48}); },
    dfall: () => { tone(620, .55, {type: 'triangle', vol: .08, to: 90}); hiss(.4, {vol: .04, lp: 900, at: .1}); },
    dchit: () => { for (let i = 0; i < 4; i++) tone(1150 + i % 2 * 260, .028, {type: 'square', vol: .02, at: i * .055, to: 900}); },
    dleap: () => { hiss(.14, {vol: .05, bp: 1700}); tone(330, .12, {type: 'triangle', vol: .05, to: 620}); },
    dworm: () => { hiss(.5, {vol: .05, lp: 190}); }, dwormw: () => { hiss(.9, {vol: .09, lp: 260}); tone(58, .85, {type: 'sine', vol: .09, to: 92}); },
    dburst: () => { hiss(.3, {vol: .11, lp: 1300}); tone(110, .22, {type: 'triangle', vol: .11, to: 240}); },
    dgrind: () => { hiss(.6, {vol: .06, bp: 420}); tone(92, .5, {type: 'triangle', vol: .06, to: 74}); }, dstep: () => { tone(72, .1, {type: 'triangle', vol: .08, to: 48}); hiss(.05, {vol: .03, lp: 500}); },
    dslam: () => { tone(84, .3, {type: 'triangle', vol: .17, to: 36}); hiss(.35, {vol: .13, lp: 900}); }, dhit: () => { tone(520, .05, {type: 'square', vol: .045, to: 260}); hiss(.06, {vol: .07, bp: 1900}); tone(150, .08, {type: 'triangle', vol: .09, to: 80}); },
    ddie_crawl: () => { for (let i = 0; i < 6; i++) tone(1300 - i * 130 + i % 2 * 180, .035, {type: 'square', vol: .02, at: i * .05, to: 700 - i * 60}); }, ddie_worm: () => { tone(210, .6, {type: 'triangle', vol: .08, to: 62}); hiss(.5, {vol: .06, lp: 700}); }, ddie_guard: () => { hiss(.45, {vol: .06, bp: 420}); tone(104, .42, {type: 'triangle', vol: .07, to: 60}); },
    dthud: () => { tone(120, .12, {type: 'triangle', vol: .08, to: 50}); hiss(.1, {vol: .05, lp: 700}); }, dcrash: () => { tone(96, .32, {type: 'triangle', vol: .13, to: 38}); hiss(.4, {vol: .11, lp: 1000}); for (let i = 0; i < 5; i++) hiss(.05, {vol: .045, bp: 900 + i % 3 * 350, at: .1 + i * .08}); },
    dbreak: () => { hiss(.3, {vol: .1, lp: 1500}); tone(200, .22, {type: 'triangle', vol: .1, to: 60}); for (let i = 0; i < 3; i++) hiss(.04, {vol: .04, bp: 1400 + i * 300, at: .12 + i * .06}); }});

  /* what island/place-mine.js builds of it (asked by w3more.js) */
  const state = () => { const G = MN.deep, H = [...MN.haz]; return G && !MN.den ? {pits: H.filter(q => q[1].k === 'pit' || q[1].k === 'slab' && q[1].w === 'pit').map(q => q[0]), burn: H.filter(q => q[1].k === 'slab' && q[1].w === 'lava').map(q => q[0]), grates: D.jets.flatMap(j => j.c), plank: G.plank.slice(), nests: D.cr.filter(c => c.k === 'crawl').map(c => c.i), lanes: G.lanes.map(l => ({a: l.a, b: l.b})), no: G.clear.slice()} : {pits: [], burn: [], grates: [], plank: [], nests: [], lanes: [], no: []}; };
  const hot = (gx, gy) => { const i = mci(gx, gy); return D.laneAt.has(i) || D.jetAt.has(i) || !!hazAt(gx, gy); };
  return {clear, lay, bake, tick, objs, fx, glow, hit, foes, strike, singe, cart: cartHit, tap, hot, falls: () => cfg().fall || 0, busy: () => !!D.fall, state, tint, warm, D, shot, LV};
})();

/* THE BLACKSMITH'S WALL, the four deep pickaxes: his board only has room for six, so once you carry the Diamond one he hangs a second board over it with these four on. In the 3D room it is
   painted as it is seen from there, in six upright strips, so whatever stands in front of the wall still hides the right bit of it. (The flat room's board: pickWall in mine.js.) */
(() => {
  const X0 = 376, Y0 = 7, WD = 72, HT = 47, Z = 79, N = 6, PC = {}, OAK = ['#3a1a22', '#6e3426', '#8f4a2e', '#a85c36', '#c0743f'];
  const face = (pick, blink) => { const k = pick + '|' + blink + '|' + PICK_ART.filter(q => IMG['pick/' + q]).length; if (PC.f === k) return PC.c; const c = PC.c = mk(WD, HT), x = c.getContext('2d'), F = (q, a, b, w, h) => { x.fillStyle = q; x.fillRect(a, b, w, h); }; PC.f = k;
    for (let r = 0; r < HT; r++) for (let a = 0; a < WD; a++) { const p = r / 9 | 0, v = Math.sin(a * .21 + p * 7 + Math.sin(r * 1.3 + p) * 1.1) + Math.sin(a * .057 + p * 3.1); F(r % 9 === 8 ? OAK[0] : OAK[r % 9 === 0 ? 3 : v > 1.1 ? 1 : 2], a, r, 1, 1); }
    F(OAK[0], 0, 0, WD, HT > 0 ? 1 : 0); F(OAK[4], 1, 1, WD - 2, 1); F(OAK[0], 0, HT - 1, WD, 1); F(OAK[0], 0, 0, 1, HT); F(OAK[0], WD - 1, 0, 1, HT); for (const [a, b] of [[3, 4], [WD - 5, 4], [3, HT - 6], [WD - 5, HT - 6]]) { F('#59627a', a, b, 2, 2); F('#8f99b0', a, b, 1, 1); }
    for (let i = 6; i < PICK_ART.length; i++) { const im = IMG['pick/' + PICK_ART[i]]; if (!im) continue; const a = 8 + (i % 2) * 32, b = 1 + ((i - 6) >> 1) * 22, d = mk(24, 24), y = d.getContext('2d'); y.drawImage(im, 0, 0, 24, 24); y.globalCompositeOperation = 'source-in'; y.fillStyle = '#4a2812'; y.fillRect(0, 0, 24, 24); x.drawImage(d, 0, 0, 24, 22, a + 1, b + 1, 24, 22); if (i <= pick + 1) x.drawImage(im, 0, 0, 24, 22, a, b, 24, 22);
      if (i === pick + 1 && blink) for (const [p, q, sx, sy] of [[0, 1, 1, 1], [23, 1, -1, 1], [0, 21, 1, -1], [23, 21, -1, -1]]) { F('#ffd25e', a + p, b + q, 1, 1); F('#ffd25e', a + p + sx, b + q, 1, 1); F('#ffd25e', a + p, b + q + sy, 1, 1); } }
    return c; };
  const strips = (pick, blink) => { const H = W3D.cur.H, k = pick + '|' + blink + '|' + H.yaw.toFixed(3) + H.tilt.toFixed(3) + PICK_ART.filter(q => IMG['pick/' + q]).length; if (PC[k]) return PC[k]; const f = face(pick, blink), L = [], w = WD / N;
    for (let i = 0; i < N; i++) { const cx = X0 + (i + .5) * w, q = H.at(134 + cx, 16, 500 + 84), at = (a, b) => { const p = H.at(134 + a, 16 + b, 500 + Z); return [p[0] - q[0], p[1] - q[1]]; }, o = at(X0, Y0 + HT), a = at(X0 + 100, Y0 + HT), b = at(X0, Y0 + HT - 100), c = mk(48, 100), x = c.getContext('2d'); x.imageSmoothingEnabled = false;
      const ux = (a[0] - o[0]) / 100, uy = (a[1] - o[1]) / 100, vx = (b[0] - o[0]) / 100, vy = (b[1] - o[1]) / 100, dt = ux * vy - uy * vx, s = f.getContext('2d').getImageData(0, 0, WD, HT).data, im = x.createImageData(48, 100);
      for (let py = 0; py < 100; py++) for (let px = 0; px < 48; px++) { const X = px + .5 - 24 - o[0], Y = py + .5 - 90 - o[1], u = Math.floor((X * vy - Y * vx) / dt), v = Math.floor((ux * Y - uy * X) / dt); if (u < i * w || u >= (i + 1) * w || v < 0 || v >= HT) continue; const n = (v * WD + u) * 4, m = (py * 48 + px) * 4; for (let e = 0; e < 4; e++) im.data[m + e] = s[n + e]; }
      x.putImageData(im, 0, 0); L.push({img: c, w3k: 'dwb' + i + k, w3s: 1, w3f: [cx, 84], x: cx - 24, y: 84 - 90, base: 84}); }
    return PC[k] = L; };
  if (!window.W3D || typeof SMITHY === 'undefined') return; const P = W3D.places[SMITHY]; if (!P || !P.game) return; const g = P.game;
  P.game = function (people, objs, t) { const r = g.call(this, people, objs, t); try { if (GOLD.pick >= 5 && r) return [r[0], strips(GOLD.pick, GOLD.pick + 1 < PICK_ART.length && !(Math.floor(t / 450) % 2)).map(o => ({...o})).concat(r[1] || [])]; } catch (e) { console.warn(e); } return r; };
})();
