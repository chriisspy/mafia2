/* ================= THE MINE, THE LAKE AND THE CABINS IN THE 3D WORLD (23 Dec 2026) ================= how it works: w3d.js */
if (window.W3D) (() => {
  /* ---------- THE MINE ----------
     Chris: "the cave/mines should have levels", "do the mines work like the original mines with the pickaxe animation, gold chunks, crystals, etc?"
     mine.js runs all of it, as ever: the levels, the digging, the gold, the hearts. island/place-mine.js is what it looks like. Here: telling it what is there now. */
  let ver = 0; { const b = mineBake; mineBake = function () { const r = b.apply(this, arguments); ver++; return r; }; }
  const slabs = () => { const M = MN, E = typeof emberOn === 'function' && emberOn() ? M.ember : null, m = WL.me; if (!E) return []; const all = E.shown || QUEST.ember; return E.stones.map(i => { const gx = i % MGW, gy = (i / MGW) | 0; return [gx, gy, all || Math.hypot(m.x - gx * CS - 8, m.y - 3 - gy * CS - 8) < EMB.near ? 1 : 0]; }); };
  function state(key, sl) { const M = MN, deco = [], lv = M.lv;
    if (M.den) DEN_SHROOMS.forEach(([a, b]) => deco.push(['s', a, b, 2]));
    const haz = [...M.haz], X = window.MDEEP ? MDEEP.state() : {pits: [], burn: [], grates: [], plank: [], nests: [], lanes: [], no: []};   // (23 Dec) 13 to 20: minedeep.js
    return {key, lv, cell: M.cell.slice(), entry: M.entry, shaft: M.shaft, lift: M.lift, up: lv > 1 && !M.den, way: lv === 1 && !M.den, lamps: M.lamps.filter(i => M.cell[i]), vein: [...M.veins].map(([i, v]) => [i, v.k]), hurt: [...M.wdmg].filter(([i, d]) => d.st).map(([i, d]) => [i, d.st]),
      rocks: M.rocks.map(r => ({gx: r.gx, gy: r.gy, k: r.k, st: r.st, a: r.a})), crack: M.crack ? {i: M.crack.i, gx: M.crack.gx, gy: M.crack.gy, open: !!M.crack.open} : null, lava: haz.filter(q => q[1].k === 'lava').map(q => q[0]).concat(X.burn), spikes: haz.filter(q => q[1].k === 'sp').map(q => [q[0], q[1].v]), pops: haz.filter(q => q[1].k === 'pop').map(q => q[0]),
      pits: X.pits, grates: X.grates, plank: X.plank, nests: X.nests, lanes: X.lanes, no: X.no, pools: M.pools.map(p => p.slice()), slabs: sl, deco, den: M.den ? {cage: DEN_CAGE, gems: DEN_GEMS, pip: PIP_AT, pool: DEN_PUDDLE} : null}; }
  let own = null, seenN = -1; const OWN = new WeakSet();   // the pictures the 3D mine has as blocks: the walls, rocks, lamps, ladders, the lift, the lava. What stays: spikes on their way up, falling rock, the Ember stone
  const mine2 = o => { if (o.i != null || MN.wobj.includes(o)) return true; const n = Object.keys(MN.cache).length + Object.keys(MN.hzc).length; if (n !== seenN) { seenN = n; for (const k in MN.cache) if (!/^pop|^stal/.test(k) && MN.cache[k] && typeof MN.cache[k] === 'object') OWN.add(MN.cache[k]); for (const k in MN.hzc) if (MN.hzc[k] && typeof MN.hzc[k] === 'object') OWN.add(MN.hzc[k]); }
    if (o.img === LIFT.tmp || OWN.has(o.img)) return o.after ? 'after' : true; if (o.img === MN.cache.pop0) return true; return MN.ember && o.base === .05; };
  /* A LITTLE AT A TIME (23 Dec 2026: "building a level freezes a slow phone for almost 3 seconds"). The level is built 10 ms a picture behind the loader (island/place-mine.js, HERE_.work), then the models of its creatures;
     till all of it is there the mine counts as busy: nobody walks, digs or falls (MN.busy). In the elevator the ride goes on in front of it, and the cage waits (mine.js, liftTick). Another level in between: the half built one is
     thrown away. What changes while you are in it (a rock hit, a wall dug) goes the same way, a few milliseconds a picture, and appears in one go.
     On the frame: mKey = the level it shows, mine = exactly what it shows, job = what it is making */
  const lvKey = () => [MN.den ? 'den' : MN.lv, MN.gs, MN.seed].join(), HERE3 = f => f.g3 || (f.g3 = f.el.contentWindow.eval('HERE_')); let hold = null;
  function feed(f, ms) { const M = MN, key = lvKey(); if (f.job && f.job.key !== key) f.job = null;
    try { if (!f.job) { const sl = slabs(), sig = [key, ver, M.dirty ? 1 : 0, M.rocks.map(r => r.gx + '.' + r.gy + r.k + r.st).join(), [...M.wdmg].map(([i, d]) => i + ':' + d.st).join(), M.crack && M.crack.open, sl.map(q => q[2]).join('')].join('|'); if (f.mine === sig) return;
        if (f.mKey !== key) { f.mine = f.mKey = null; f.fig = false; } f.job = {key, sig, ms: 0}; HERE3(f).begin(state(key, sl)); f.beat = HERE3(f).pulse; }
      const t0 = performance.now(), d = HERE3(f).work(ms); f.job.ms += performance.now() - t0; if (!d) return; f.mine = f.job.sig; W3D.mineMs = f.job.ms; if (window.MMOOD) MMOOD.set(d); }
    catch (e) { console.warn('mine 3d', e); }   /* (never stuck behind the loader) */
    f.mKey = f.job ? f.job.key : key; f.job = null; }
  const notYet = f => !!MN.stock || f.mKey !== lvKey() || !f.fig, letIn = () => { MN.wait3 = false; if (hold) hold(); hold = null; };
  function wait(f) { if (!notYet(f)) { letIn(); return false; }
    if (!MN.stock) { const t = performance.now(); if (f.mKey !== lvKey()) feed(f, 10); if (f.mKey === lvKey()) f.fig = !(MN.deep && window.MDEEP) || MDEEP.warm(Math.max(1, 10 - performance.now() + t)); if (!notYet(f)) { letIn(); return false; } }
    MN.wait3 = true; if (LIFT.ride && LIFT.ride.ph < 3) return false; if (!hold) hold = ldHold({full: true}); return true; }
  MN.shown = () => { const f = W3D.F.mine; return !!f && (f.bad || f.ok && !notYet(f)); };
  MN.gone3 = T => { const f = W3D.F.mine; if (f && f.ok && f.g3 && f.g3.gone && f.mKey === lvKey()) try { f.g3.gone(T.r ? T.gx + MGW * T.gy : T.w, T.r ? T.r.k : ''); } catch (e) { console.warn('mine 3d', e); } };   // a wall or a rock that is gone: out of the picture at once
  MN.burn3 = (x, y) => { const f = W3D.F.mine; return f && f.ok && f.g3 && f.g3.burn && f.mKey === lvKey() ? f.g3.burn(x * 2, y * 2) : null; };   // how far into the lava you SEE a spot is (below 0: on the ground), for mineDanger
  setInterval(() => { if (!MN.wait3) return; const m = WL.me; if (W3D.dead || !m || m.loc !== MINE || scene !== scenes.town) letIn(); }, 200);
  { let busy = MN.busy; Object.defineProperty(MN, 'busy', {configurable: true, enumerable: true, get: () => busy || !!MN.wait3, set: v => { busy = v; }}); }
  W3D.use('mine', {t: 'mine', to: (x, y) => [x * 2 + 48, y * 2 + 480], from: (x, z) => [(x - 48) / 2, (z - 480) / 2], walk: false, pace: .62, floor: 16, raw: true, skip: mine2,
    foot: o => { if (o.w3f) return o.w3f;   /* (23 Dec) minedeep.js says where its things stand */ for (const s of [1, 2]) if (o.img && o.img === MN.cache['pop' + s]) return [o.x + 9, o.y + 9]; return null; },
    dusk: false, wait, before(f) { const M = MN; M.eyes = []; M.drips = []; if (notYet(f)) return; if (M.lv > 16 && M.lv < 19 && !M.den && f.beat) f.beat(performance.now()); feed(f, 10); },
    shake: t => MN.shake > 0 ? [Math.sin(t * .09) * MN.shake * 14, Math.cos(t * .11) * MN.shake * 8.4] : null,
    glow: L => L.filter(g => g[5] === 1 || Object.values(CRY_GLOW).includes(g[3]) || g[5] === 91 && g[2] === 20)});

  /* ---------- THE LAKE ----------
     Chris: "make sure the fishing is the animation and fishing game we have now". fishing.js runs and draws all of it, as ever: the ring, the float, the shadows, the "!", the bar, the catch.
     It draws on a flat map, so for the moment it draws, every spot it knows is said in screen dots instead (the water is level, so three spots tell where all the others are).
     The Deep Seas (w3sea.js) and the beaches of Amethyst Cay fish the same way: PL() = the place you are in; at sea OC.rid = where whoever is in a boat holds the rod, [x, y, how high]. */
  if (typeof fishHost !== 'undefined') { const F = FISH, SEAS = {lake: 11, seaship: 11, bigcay: 11}, on = () => W3D.on && W3D.cur && !!SEAS[W3D.cur.t], P = W3D.at2(-25, 384), PL = () => W3D.cur.t === 'lake' ? P : W3D.places[WL.me.loc]; let WATER = 11, CX = 400, CY = 200;
    const up = (x, y) => { const p = PL(), q = p.to(x, y); return p.gy ? p.gy(x, y) : W3D.cur.H.gy(q[0], q[1]); };
    let A = null, sheetC = null, look = null;
    const spot = (x, y, h) => { const q = PL().to(x, y), H = W3D.cur.H, p = H.at(q[0], h == null ? up(x, y) : h, q[1]); return [p[0], p[1]]; };
    const basis = () => { if (W3D.cur.t === 'lake') { CX = 400; CY = 200; } else { CX = WL.me.x; CY = WL.me.y; } const o = spot(CX, CY, WATER), a = spot(CX + 100, CY, WATER), b = spot(CX, CY + 100, WATER); A = {o, u: [(a[0] - o[0]) / 100, (a[1] - o[1]) / 100], v: [(b[0] - o[0]) / 100, (b[1] - o[1]) / 100]}; };
    const pr = (x, y) => [A.o[0] + (x - CX) * A.u[0] + (y - CY) * A.v[0], A.o[1] + (x - CX) * A.u[1] + (y - CY) * A.v[1]];
    const back = (X, Y) => { const d = A.u[0] * A.v[1] - A.u[1] * A.v[0], a = X - A.o[0], b = Y - A.o[1]; return [CX + (a * A.v[1] - b * A.v[0]) / d, CY + (b * A.u[0] - a * A.u[1]) / d]; };
    const turn = a => Math.atan2(Math.cos(a) * A.u[1] + Math.sin(a) * A.v[1], Math.cos(a) * A.u[0] + Math.sin(a) * A.v[0]);
    const FACE = {back: [0, -1], front: [0, 1], left: [-1, 0], right: [1, 0]};
    const seen = f => { const v = FACE[f]; if (!v) return f; const x = v[0] * A.u[0] + v[1] * A.v[0], y = (v[0] * A.u[1] + v[1] * A.v[1]) * 1.6; return Math.abs(x) > Math.abs(y) ? (x < 0 ? 'left' : 'right') : y < 0 ? 'back' : 'front'; };
    const xy = o => { if (!o) return o; const p = pr(o.x, o.y); return {...o, x: p[0], y: p[1]}; };
    /* run f with everything said in screen dots. What it adds itself (rings, splashes) goes back onto the map */
    function flat(m, f) { basis(); const rid = W3D.cur.t === 'seaship' ? OC.rid : null; if (rid) OC.rid = spot(rid[0], rid[1], rid[2]); const keep = {}, set = (k, v) => { keep[k] = F[k]; F[k] = v; }, me = spot(m.x, m.y), M = {...m, x: me[0], y: me[1]};
      set('shad', F.shad.map(s => ({...xy(s), a: turn(s.a), src: s}))); set('rip', F.rip.map(xy)); set('spl', F.spl.map(xy)); set('dr', F.dr ? F.dr.map(xy) : F.dr); set('tg', F.tg ? pr(...F.tg) : F.tg); set('m', M); set('face', seen(F.face));
      set('hook', xy(F.hook)); if (F.land) { const p = pr(F.land.x0, F.land.y0); set('land', {...F.land, x0: p[0], y0: p[1]}); }
      if (F.bob) { const B = F.bob, p = pr(B.x, B.y); if (F.ph === 'fly') { const T = fishTip(M), q = pr(B.x1, B.y1), k = Math.min(1, F.t / .55); p[0] = T[0] + (q[0] - T[0]) * k; p[1] = T[1] + (q[1] - T[1]) * k; } set('bob', {...B, x: p[0], y: p[1]}); }
      const n = [F.rip.length, F.spl.length], T0 = lx.getTransform(), c0 = [cam.x, cam.y]; W3D.whole(); let add = null;
      try { return f(M); } finally { if (rid) OC.rid = rid; add = [F.rip.slice(n[0]), F.spl.slice(n[1])]; for (const k in keep) if (k !== 'top') F[k] = keep[k]; for (const [k, l] of [['rip', add[0]], ['spl', add[1]]]) for (const o of l) { const q = back(o.x, o.y); F[k].push({...o, x: q[0], y: q[1]}); } [cam.x, cam.y] = c0; lx.setTransform(T0); } }
    /* you with the rod: lit like everybody else there, hidden behind what stands in front */
    function lit(k, c, me, m) { const im = IMG[k]; if (!im) return im; const q = PL().to(m.x, m.y), H = W3D.cur.H, y = up(m.x, m.y), L = H.light(q[0], y, q[1]).map(v => Math.round(clamp(v, 0, 1) * 255)), fl = F.face === 'left', key = [k, c, L, m.x.toFixed(1), m.y.toFixed(1), H.yaw.toFixed(3), H.tilt.toFixed(3)].join('|');
      if (sheetC && sheetC.key === key) return sheetC.c; const o = sheetC || (sheetC = {c: mk(im.width, im.height)}), x = o.c.getContext('2d'); if (o.c.width !== im.width) { o.c.width = im.width; o.c.height = im.height; } o.key = key; x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, o.c.width, o.c.height);
      x.drawImage(im, c * 64, 0, 64, 64, c * 64, 0, 64, 64); if (Math.min(...L) < 250) { x.globalCompositeOperation = 'source-atop'; x.globalCompositeOperation = 'multiply'; x.fillStyle = `rgb(${L})`; x.fillRect(c * 64, 0, 64, 64); x.globalCompositeOperation = 'destination-in'; x.drawImage(im, c * 64, 0, 64, 64, c * 64, 0, 64, 64); }
      const h = H.hide(q[0], y, q[1], 64, 64, 32, 56); if (h) { x.globalCompositeOperation = 'destination-out'; for (let j = 0; j < 64; j++) for (let i = 0; i < 64; i++) if (h[j * 64 + i]) x.fillRect(c * 64 + (fl ? 63 - i : i), j, 1, 1); } return o.c; }
    const dw = fishHost.drawWater, dm = fishHost.drawMe, dt_ = fishHost.drawOthers;
    fishHost.drawWater = function (t) { if (!on() || !F.m) return dw.apply(this, arguments); basis(); const hid = o => W3D.hid(o.x, o.y, WATER), all = [F.shad, F.rip, F.spl]; F.shad = F.shad.filter(o => !hid(o)); F.rip = F.rip.filter(o => !hid(o)); try { return flat(F.m, () => dw.call(this, t)); } finally { F.shad = all[0]; F.rip = all[1]; F.spl = all[2]; } };
    fishHost.drawMe = function (me, m, t, hits) { if (!on()) return dm.apply(this, arguments); if (!F.on) { F.top = []; return; }
      return flat(m, M => { const c = fishCell(), k = fishKey(), im = IMG[k]; if (c != null && im) IMG[k] = lit(k, c, me, m); try { dm.call(this, me && {...me, x: M.x, y: M.y}, M, t, hits); } finally { if (im) IMG[k] = im; }
        F.top = F.top.map(f => () => { const c0 = [cam.x, cam.y], L = F.land, B = F.bob; cam.x = cam.y = 0; if (L && A) { const p = pr(L.x0, L.y0); F.land = {...L, x0: p[0], y0: p[1]}; } try { f(); } finally { F.land = L; F.bob = B; [cam.x, cam.y] = c0; } }); }); };
    fishHost.drawOthers = function (fishers, t, dt, hits) { if (!on()) return dt_.apply(this, arguments); if (!fishers.length) return;
      const L = fishers.map(p => { const e = p.e, q = spot(e.x, e.y); basis(); const E = {...e, x: q[0], y: q[1]}; if (e.fish) E.fish = {...e.fish, fc: seen(e.fish.fc)}; if (e.fv) { const V = e.fv, W_ = V.w3 || (V.w3 = {}); W_.ph = V.ph; W_.t = V.t; if (V.bx != null) { [W_.bx, W_.by] = pr(V.bx, V.by); if (W_.fx == null) [W_.fx, W_.fy] = pr(V.fx, V.fy); } else W_.bx = null; E.fv = W_; }
        if (e.fland) { const G = e.fland, z = pr(G.x0, G.y0); E.fland = {...G, x0: z[0], y0: z[1]}; } return {p, P3: {...p, e: E, x: q[0], y: q[1], sh: p.sh && {...p.sh, tip: [q[0] + p.sh.tip[0] - e.x, q[1] + p.sh.tip[1] - e.y]}}}; });
      const h3 = new Map(); flat(WL.me, () => dt_.call(this, L.map(l => l.P3), t, dt, h3)); for (const l of L) { if (h3.has(l.P3)) hits.set(l.p, h3.get(l.P3)); if (l.p.e.fland) { if (l.P3.e.fland) l.p.e.fland.t = l.P3.e.fland.t; else l.p.e.fland = null; } } };
    /* a cast lies on the 3D lake's own water, never on its beach; and the path out is as wide as the wood lets you walk */
    { const FP = FISH_PLACES[LAKE], w0 = FP.wet; FP.wet = (x, y) => { if (!w0(x, y)) return false; const f = W3D.cur; if (W3D.dead || !f || f.t !== 'lake' || !f.H) return true; const q = P.to(x, y); return f.H.gy(q[0], q[1]) <= 10; };
      const LH = HALLS[LAKE - 100], j0 = LH.joy, tp = LH.tap, on3 = () => !W3D.dead && W3D.cur && W3D.cur.t === 'lake' && !F.on;
      /* Joe has his stall here as well: walk up to it, or tap it */
      LH.tap = (e, m, x, y) => { if (on3() && Math.abs(x - 578) < 46 && y > 150 && y < 219) { wlGo(m, 578, 224, () => joeOpen()); return true; } return tp ? tp(e, m, x, y) : false; };
      LH.joy = (m, J) => { if (on3() && J.y < -.5 && Math.abs(m.x - 578) < 34 && m.y > 212 && m.y < 226) { joeOpen(); return true; } if (!W3D.dead && W3D.cur && W3D.cur.t === 'lake' && !F.on && J.y > .3 && m.y > 466) { wlDoor(-1); return true; } return j0 ? j0(m, J) : false; }; }
    W3D.use('lake', {t: 'lake', ...P, add: () => [[432, 440]], skip: () => true, foot: o => o.img === IMG['fish/stall'] ? JOE3 : null,
      /* while you fish the camera stands between you and the float */
      before(f, m) { let to = null; if (F.on) { const B = F.ph === 'charge' && F.tg ? F.tg : F.ph === 'fly' && F.bob ? [F.bob.x1, F.bob.y1] : F.hook ? [F.hook.x, F.hook.y] : F.bob ? [F.bob.x, F.bob.y] : null; to = B ? [m.x + (B[0] - m.x) * .5, m.y + (B[1] - m.y) * .5] : [m.x, m.y - 24]; }
        if (!to) { if (!look) return; to = [m.x, m.y]; } if (!look) look = [m.x, m.y]; const k = Math.min(1, (W3D.dt || .016) * 3.2); look[0] += (to[0] - look[0]) * k; look[1] += (to[1] - look[1]) * k;
        if (!F.on && Math.hypot(look[0] - m.x, look[1] - m.y) < 1) { look = null; f.H.look = null; return; } f.H.look = P.to(look[0], look[1]); }});
  }
})();
