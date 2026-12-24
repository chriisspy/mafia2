/* ================= THE DEEP SEAS IN THE 3D WORLD (23 Dec 2026) ================= how it works: w3d.js
   Chris: "Let's add the deep seas to the game as the game, and with the people, the quests, everything that would be in the full game ... cleanly playable. The loading works. There's no FPS lag."
   sea.js and the quest files go on running all of it: who is where, the sailing, the landings, the fights, the coins. island/place-sea.js is what it looks like: the islands, the waves, the boats in blocks.
   Here the two are tied together. The game's map and the 3D sea are the same map (sea.js SEA_FAR); only one island is in blocks at a time, so where the 3D world's corner lies (ORG) moves as you sail.

   FOR THE QUEST FILES (all of it only while sea3() is true):
     SEA3F.boat(B, o)            this vessel is to be seen (every frame, as with seaBoatObjs, which does it for you). B.s3 = {sunk, heel, dive} = how far under, over on her side, bow up
     SEA3F.seat(B)               where the one at her wheel stands: [x, y, how high]
     SEA3F.on(B, u, v, up)       a spot on her deck: u across her (+ = her left as you look from her stern to her bow is -), v along her (+ = to her bow), up over the deck there: [x, y, how high]
     SEA3F.up(x, y)              how high the ground (or the wave) is at a spot
     SEA3F.at(x, y, h)           what is drawn next belongs at this spot (h: how high, else on the ground); the game's own drawing with X() and Y() works there, for things no wider than a hand or two
     SEA3F.scr(x, y, h)          a spot on the screen, counted from its corner (draw after W3D.whole())
     SEA3F.ring / spray / foam   white water in blocks
     a person with up3 = that height stands exactly there (somebody on a deck). An object without a picture of its own needs w3b: [x, y, wide, high] (w3quest.js) */
window.SEA3F = typeof SEA3D === 'undefined' || !SEA3D || !window.W3D ? null : (() => {
  const W3 = W3D, T3 = 'seaship', S3 = {cur: new Map(), next: new Map(), miss: '', at: null, last: -1e9, look: null, cy: 18, fill: 0, zoom: 0, sx: 0, sy: 0};
  const fr = () => W3.F[T3], api = () => { const f = fr(); return f && f.ok ? f.H.sea : null; };
  const org = () => { const q = api(); return q ? q.ORG : [2000, 2000]; };
  const to = (x, y) => { const o = org(); return [x + SEA_PAD - o[0], y + SEA_PAD - o[1]]; }, from = (x, z) => { const o = org(); return [x + o[0] - SEA_PAD, z + o[1] - SEA_PAD]; };
  const wave = (x, y) => { const q = api(); return q ? q.wave(x, y) : 10; };
  /* the boats the 3D world has models of. One it has not got yet goes as its nearest cousin */
  const KIND = {boat: 'boat', dinghy: 'boat', blight: 'blight', nvsloop: 'sloop', nvbrig: 'brig', smbrig: 'widow', tide: 'tide', dead: 'dead'}, COUSIN = {widow: 'brig', tide: 'blight', dead: 'blight', reck: 'brig'};
  const kind = B => { const k = B.k3 || KIND[B.k] || 'boat', q = api(); return q && !q.sheet(k) && COUSIN[k] ? COUSIN[k] : k; };
  const seat = B => { const q = api(), s = q && q.seat(B); return s || [B.x, B.y, wave(B.x, B.y) + 4]; };
  const on = (B, u, v, up) => { const q = api(), s = q && q.seat(B, u, v, up); return s || [B.x, B.y, wave(B.x, B.y) + 8]; };
  const sailing = () => OC.sail || OC.dock, up = (x, y) => { const h = seaHigh(x, y); return h === 10 ? wave(x, y) : h; };
  const gy = (x, y, e) => e && e === WL.me && sailing() ? seat(OC.boat)[2] : up(x, y);

  /* a tap: the first ground the line of sight meets, coming down from above */
  function spot(sx, sy) { const H = W3.cur.H, m = WL.me, q = to(m.x, m.y), inv = h => { const a = H.at(q[0], h, q[1]), b = H.at(q[0] + 1, h, q[1]), c = H.at(q[0], h, q[1] + 1), A = b[0] - a[0], B = b[1] - a[1], C = c[0] - a[0], D = c[1] - a[1], d = A * D - B * C, u = sx - a[0], v = sy - a[1]; return [m.x + (u * D - v * C) / d, m.y + (v * A - u * B) / d]; };
    for (let h = 48; h > 10; h -= 1) { const p = inv(h); if (seaHigh(p[0], p[1]) >= h) return p; } return inv(10); }

  /* ---------- NOT YET ----------
     The right island has to be there before you are shown: you were put down somewhere else (out of a cave, washed ashore, the lab), or the signal is so bad that you got there first.
     Sailing on, the next one comes in by itself long before you see it (place-sea.js, lookOut) */
  function wait(f, m) { const q = f.H.sea, now = performance.now(); if (!q || !q.kinds) { S3.miss = 'ship'; return SLD.needT >= 0; } const p = sailing() && OC.boat ? OC.boat : m, jump = now - S3.last > 1500 || !S3.at || Math.hypot(p.x - S3.at[0], p.y - S3.at[1]) > 200;
    if (q.busy) { S3.miss = 'isle'; return true; }
    const k = q.need(p.x, p.y, jump ? 420 : 34); if (k && SLD.needT >= 0) { S3.miss = 'isle'; S3.fill = 1; q.swap(k); return true; }
    if (jump && !S3.fill && !f.H.full) S3.fill = 1;   /* (just arrived, and its picture is not painted yet: the loader stays that little bit longer) */
    if (S3.fill) { if (S3.fill === 1) { S3.fill = now; f.H.hurry(10); f.hy = 10; f.H.look = null; const g = to(m.x, m.y); f.H.put(g[0], g[1]); f.H.me.cy = up(p.x, p.y); f.H.snap(); }
      for (let i = 0; i < 2; i++) f.H.tick(performance.now()); if (!f.H.full && now - S3.fill < 2600) { S3.miss = 'isle'; return true; } S3.fill = 0; f.H.hurry(0); f.hy = 0; }
    if (!walked(p)) { S3.miss = 'isle'; return true; }
    S3.miss = ''; S3.last = now; S3.at = [p.x, p.y]; return false; }
  /* the ground under your feet comes with the island (sea.js, seaWalkMap); a picture of it that failed is asked for again */
  let askT = 0; function walked(p) { if (SLD.needT < 0) return true; for (const r of OC.reg) if (!r.hi && p.x > r.x - 90 && p.y > r.y - 90 && p.x < r.x + r.w + 90 && p.y < r.y + r.h + 90) { const t = performance.now(); if (!SEA_WM[r.id] && t > askT) { askT = t + 1500; seaWalkMap(r.id).catch(() => {}); } return false; } return true; }

  /* ---------- just before each picture: the boats, the camera ---------- */
  function before(f, m) { const q = f.H.sea, H = f.H, dt = Math.min(.05, W3.dt || .016), L = [], C = OC.cut;
    const put = B => { if (B && !L.some(o => o.o === B)) L.push({o: B, k: kind(B), x: B.x, y: B.y, a: B.a, v: B.v || 0, me: B === OC.boat && sailing(), still: B.still3, ...(B.s3 || {})}); };
    if (!S3.bare) { if (sailing() || OC.hop) put(OC.boat); for (const B of OC.fleet) if (Math.hypot(B.x - m.x, B.y - m.y) < 620) put(B); for (const B of S3.cur.keys()) if (Math.hypot(B.x - m.x, B.y - m.y) < 760) put(B); }   /* (S3.bare: no boat at all, the film after the wreck) */
    q.boats(L, dt); q.run(C && !OC.cutS ? C.u : 0);
    if (!sailing()) { const h = OC.hop ? S3.cy : OC.mode === 'swim' ? 10 : seaHigh(m.x, m.y); S3.cy += (h - S3.cy) * Math.min(1, dt * 6); H.me.cy = S3.cy; } else S3.cy = H.me.cy;
    const l = S3.look; if (l) { H.look = to(l[0], l[1]); if (l[2] != null) H.me.cy = l[2]; q.follow(); if (S3.snap) { S3.snap = false; H.snap(); } } else H.look = null;
    q.zoom(S3.zoom); }
  W3.use(SEA, {t: T3, to, from, walk: false, gy, spot, wait, before, dusk: false, skip: () => false, shake: () => S3.sx || S3.sy ? [S3.sx, S3.sy] : null});

  const at = (x, y, h) => W3.at(x, y, h == null ? up(x, y) : h), scr = (x, y, h) => { const q = to(x, y); return W3.cur.H.at(q[0], h == null ? up(x, y) : h, q[1]); };
  function boat(B, o) { S3.next.set(B, o || 1); }
  /* whoever is in a boat, or at a ship's wheel */
  function rider(B, p) { const s = seat(B); p.x = s[0]; p.y = s[1]; p.up3 = s[2]; p.walk = false; p.lift = 0; p.noShadow = true; p.dir = dirFrom(Math.cos(B.a), Math.sin(B.a)); if (ves(B).sit && !p.pose) p.pose = 'sit'; }
  function hopping(p) { const h = OC.hop, k = Math.min(1, h.t / h.d), B = OC.boat, hi = (q, sea) => sea ? seat(B) : [q[0], q[1], up(q[0], q[1])], a = hi(h.from, h.out), b = hi(h.to, !h.out); p.x = lerp(a[0], b[0], k); p.y = lerp(a[1], b[1], k); p.up3 = lerp(a[2], b[2], k) + Math.sin(k * Math.PI) * 13; p.lift = 0; p.walk = false; p.noShadow = true; p.dir = dirFrom(b[0] - a[0], b[1] - a[1]); }

  /* ---------- where the camera looks, when that is not simply at you ---------- */
  function focus(m, C, fz) { let c = null; S3.zoom = 1; const D = OC.dock;   /* on foot: as near as in the town */
   
    if (C) { const S = OC.cutS || OC.ship, a = ease(ramp(C.t, 0, 2.6)), b = ease(ramp(C.t, CUT_T - 3, CUT_T - .8)), x = S.x + S.w / 2; if (b < 1) c = [lerp(x, m.x, b), lerp(lerp(S.y - 190, S.y + S.h * .42, a), m.y, b), 18]; S3.zoom = b < .35 ? -1 : 1; }
    else if (D && D.film) { const k = Math.min(1, D.t / .8), B = OC.boat; c = [lerp(B.x, (B.x + D.q.foot[0]) / 2, k), lerp(B.y, (B.y + D.q.foot[1]) / 2, k), 16]; S3.zoom = ves(B).big ? 0 : 1; }
    /* (24 Dec 2026, his call: "zoom it in a little for the big ship and the small boat, but for the pirate ship make it slightly zoomed out") */
    else if (sailing()) S3.zoom = ves(OC.boat).big ? -1 : 1;
    if (!C && window.seaCam) try { const q = seaCam(m.x, m.y, m); if (q && (Math.abs(q[0] - m.x) > .5 || Math.abs(q[1] - m.y) > .5)) c = [q[0], q[1], q[2] == null ? 16 : q[2]]; } catch (e) {}
    const F = typeof FISH !== 'undefined' && FISH.on ? FISH : null; if (fz && F) { const B = F.ph === 'charge' && F.tg ? F.tg : F.ph === 'fly' && F.bob ? [F.bob.x1, F.bob.y1] : F.hook ? [F.hook.x, F.hook.y] : F.bob ? [F.bob.x, F.bob.y] : null; if (B) c = [m.x + (B[0] - m.x) * .5, m.y + (B[1] - m.y) * .5, 14]; }
    /* it glides there, and glides back to you */
    const dt = Math.min(.05, W3.dt || .016), k = Math.min(1, dt * (C ? 9 : 4)); if (C && c && !S3.filmed) { S3.look = c.slice(); S3.snap = true; }   /* the ride out opens where its camera stands (it showed the ship in the middle first, then whipped away to the bow) */
    S3.filmed = !!C; if (c) { if (!S3.look) S3.look = [m.x, m.y, S3.cy]; for (let i = 0; i < 3; i++) S3.look[i] += (c[i] - S3.look[i]) * k; }
    else if (S3.look) { const t = [m.x, m.y, S3.cy]; for (let i = 0; i < 3; i++) S3.look[i] += (t[i] - S3.look[i]) * Math.min(1, dt * 7); if (Math.hypot(S3.look[0] - m.x, S3.look[1] - m.y) < 3) S3.look = null; }
    S3.sx = (OC.shx || 0); S3.sy = (OC.shy || 0) + Math.sin(performance.now() * .013) * (OC.kick || 0); }

  /* ---------- the picture (sea.js SEH.frame has done its counting by now) ---------- */
  const NONE = new Map();
  function frame(m, people, dt, t, H, C, fz, host) {
    S3.cur = S3.next; S3.next = new Map(); OC.kick = Math.max(0, (OC.kick || 0) - dt * 4); focus(m, C, fz);
    if (!W3.take(SEA_IMG, m.x, m.y)) { if (!S3.miss) S3.miss = 'ship'; seaView(m.x, m.y, 1); lx.fillStyle = '#0d1a36'; lx.fillRect(0, 0, cam.lw, cam.lh); if (C) C.t = Math.min(C.t, .05); return NONE; }
    if (!C) { seaShark(m, dt, t, OC.mode); seaSlam(dt, t); } else bow(C, dt);
    if (host && fz) try { host.drawWater(t); } catch (e) {}
    const objs = seaObjs(m, dt, t, 0, C); seaSharkObjs(objs, t); SEA_NOPET.length = 0; if ((sailing() || OC.hop || OC.bite || OC.mode === 'swim') && m.pf) SEA_NOPET.push(m.pf);
    for (const p of people) { const e = p.e;
      if (e === m) { if (OC.hop) { hopping(p); boat(OC.boat); } else if (sailing()) { rider(OC.boat, p); seaBoatObjs(objs, OC.boat, t, p, 0); if (typeof FISH !== 'undefined' && FISH.on && FISH.face) p.dir = FISH.face; OC.rid = [p.x, p.y, p.up3 - 4]; }
        else if (C) { p.dir = 'back'; p.walk = false; } else if (OC.bite) { p.alpha = 0; p.noShadow = true; } else if (OC.mode === 'swim') swim(p); }
      else if (e && e.remote && e.sl && e.sb) { if (!VES[e.sb.k]) e.sb.k = 'boat'; rider(e.sb, p); seaBoatObjs(objs, e.sb, t, p, e.i * 2.1); if (e.pf) SEA_NOPET.push(e.pf); }
      else if (e && e.remote) { if (e.moorB) { e.moorB.pl = 1; seaBoatObjs(objs, e.moorB, t, null, e.i * 2.1); } if (seaMode(e.x, e.y) === 'swim') { swim(p); if (e.pf) SEA_NOPET.push(e.pf); } } }
    for (const B of OC.fleet) if (!(sailing() && B === OC.boat) && Math.hypot(B.x - m.x, B.y - m.y) < 620) seaBoatObjs(objs, B, t, null, 0);
    if (WL.sel && WL.sel.loc === m.loc) { const q = Math.floor(t / 200) % 2; at(WL.sel.x, WL.sel.y); lx.strokeStyle = q ? '#ffd25e' : '#fff2a8'; lx.lineWidth = 1; lx.beginPath(); lx.ellipse(X(WL.sel.x) + .5, Y(WL.sel.y) + .5, 9 + q, (9 + q) * Math.sin(W3.cur.H.tilt), 0, 0, 7); lx.stroke(); }
    if (window.sandPrints) sandPrints(people, seaSand);
    let hits = null;
    if (host && fz) { let Sp = null; try { Sp = host.split(people, m); } catch (e) {} if (Sp && Sp.rest) { hits = new Map(drawScene(Sp.rest, null, null, objs)); try { host.drawMe(Sp.me, m, t, hits); host.drawOthers(Sp.fishers, t, dt, hits); } catch (e) { console.warn('sea fish', e); } } }
    if (!hits) hits = drawScene(people, null, null, objs);
    if (OC.daze > 0) { const s = OC.sail ? seat(OC.boat) : [m.x, m.y, up(m.x, m.y)]; at(...s); seaDaze(m, dt, t); }
    at(m.x, m.y); wlFx(dt, m.loc); drawPuffs(dt); wlCases(dt, m.loc);
    if (!C) { seaChests(m, dt, t); seaSurf(m, dt); seaAmb(m, dt); }
    W3.whole(); sky(dt, t, C); seaGrade(dt); if (C) cutOver(t, dt); else if (typeof FISH === 'undefined' || !FISH.on) { if (!document.body.classList.contains('rfilm') && !document.getElementById('phone').matches('.krCut,.pqCut,.smCut,.bossCut,.jwCut')) marks(m, t); W3.at(m.x, m.y); if (typeof plMarks === 'function') plMarks(t); W3.whole(); }
    seaTitle(dt); seaBannerDraw(dt, t); W3.at(m.x, m.y); seaBtnTick(m); OC.lp = !OC.sail && !seaBusy() && !C ? [m.x, m.y] : null; return hits; }
  const swim = p => { p.seaW = 'swim'; p.wet3 = 1; p.noShadow = true; };

  /* the ride out: white water torn off her shoulders and boiling behind her, all of it streaming past (the sea runs, she lies still: place-sea.js, run) */
  function bow(C, dt) { const q = api(), s = OC.ship; if (!q || OC.cutS || C.u < 14) return; const k = Math.min(1, C.u / 140); C.f3 = (C.f3 || 0) + dt * 260 * k; const mx = s.x + s.w / 2; let n = 0;
    while (C.f3 > 1 && n++ < 14) { C.f3--; const r = Math.random(), sd = Math.random() < .5 ? -1 : 1; if (r < .62) q.foam(mx + sd * (s.w * .46 + Math.random() * 6), s.y + s.h * (.2 + Math.random() * .12), sd * (9 + Math.random() * 18), 0, .9 + Math.random() * 1.1, Math.random() < .5 ? 2 : 1); else q.foam(mx + (Math.random() - .5) * s.w * .8, s.y + s.h - 6 + Math.random() * 8, (Math.random() - .5) * 26, 0, 1 + Math.random() * 1.4, Math.random() < .6 ? 2 : 1); }
    if (C.slam > 0 && Math.random() < dt * 30) for (const sd of [-1, 1]) q.spray(mx + sd * 22, s.y + 22, 3); }

  /* gulls and rain, on the glass. (The clouds' shadows and the storm's dark patch were whole screens of see-through paint: the 3D sea darkens by itself.) */
  /* (24 Dec 2026: "it has to be 3D in the new world") a gull that is really up there over the sea: gx, gy = its spot on the glass, way 1 = to the right. Its shadow runs over the water under it */
  const GH = 74;
  /* which spot of the map lies under a spot of the glass, at that height */
  window.glass3 = (gx, gy, h) => { const m = WL.me, o = scr(m.x, m.y, h), a = scr(m.x + 100, m.y, h), b = scr(m.x, m.y + 100, h), A = (a[0] - o[0]) / 100, B = (a[1] - o[1]) / 100, D = (b[0] - o[0]) / 100, E = (b[1] - o[1]) / 100, q = A * E - B * D; if (Math.abs(q) < 1e-4) return null; const p = gx - o[0], r = gy - o[1]; return [m.x + (p * E - r * D) / q, m.y + (r * A - p * B) / q]; };
  const gull3 = window.gull3 = (gx, gy, way, t, g) => { if (!window.P3 || !P3.on()) return false; const m = WL.me, o = scr(m.x, m.y, GH), a = scr(m.x + 100, m.y, GH), b = scr(m.x, m.y + 100, GH), A = (a[0] - o[0]) / 100, B = (a[1] - o[1]) / 100, D = (b[0] - o[0]) / 100, E = (b[1] - o[1]) / 100, q = A * E - B * D; if (Math.abs(q) < 1e-4) return false; const p = gx - o[0], r = gy - o[1], x = m.x + (p * E - r * D) / q, y = m.y + (r * A - p * B) / q;
    const ph = g.ph * 7, w = (t / 1000 + ph) % 4.2, f = w < 1.5 ? ['gullUp', 'gullMid', 'gullDn', 'gullMid'][Math.floor(w * 9) % 4] : 'gullMid'; P3.prop(f, x, y, GH, {abs: 1, a: P3.yaw(E * way / q, -B * way / q), rol: Math.sin(t / 900 + ph) * .16, pit: -.06, s: .9, key: 'gl' + g.ph}); return true; };
  const BD = []; function sky(dt, t, C) { const F = seaFxEnsure(), R = OC.R || 0, p = scr(3500, 2700, 10), d = S3.sk ? [p[0] - S3.sk[0], p[1] - S3.sk[1]] : [0, 0]; S3.sk = p; OC.birdT = (OC.birdT == null ? 6 : OC.birdT) - dt;
    if (OC.birdT <= 0 && !C) { OC.birdT = 14 + Math.random() * 22; if (R < .6 && BD.length < 6) { const dir = Math.random() < .5 ? 1 : -1, n = 1 + (Math.random() * 3.2 | 0), y0 = cam.lh * (.12 + Math.random() * .5), v = 30 + Math.random() * 12; for (let i = 0; i < n; i++) BD.push({x: dir > 0 ? -20 - i * 14 : cam.lw + 20 + i * 14, y: y0 + (i % 2 ? 8 : -4) * Math.ceil(i / 2), v: v * dir, ph: Math.random() * 6, t: 0}); if (Math.random() < .75) sfx('sea_gull'); } }
    for (let i = BD.length - 1; i >= 0; i--) { const g = BD[i]; g.t += dt; g.x += g.v * dt + (Math.abs(d[0]) < 60 ? d[0] : 0); g.y += Math.abs(d[1]) < 60 ? d[1] : 0; const x = Math.round(g.x), y = Math.round(g.y + Math.sin(g.t * 1.6 + g.ph) * 3); if (x < -90 || x > cam.lw + 90 || g.t > 30) { BD.splice(i, 1); continue; } if (gull3(x + 4, y + 2, Math.sign(g.v), t, g)) continue; const im = SEA_GULL[Math.floor(t / 210 + g.ph) % 2]; if (g.v < 0) { lx.save(); lx.translate(x * 2 + im.width, 0); lx.scale(-1, 1); lx.drawImage(im, x, y); lx.restore(); } else lx.drawImage(im, x, y); }
    const r3 = window.P3 && P3.on(); if (r3 && R > .5 && !(typeof KRA !== 'undefined' && KRA.A) && !(window.bossFx && bossFx.on)) { const m = WL.me, k = (R - .5) * 2; P3.vol('rain', m.x, m.y, 0, 420, {c: [[120, 150, 190], [168, 196, 224], [214, 232, 246]], d: [170, .05 + .15 * k, 3.4, .16], a: .8}); P3.mark('drops', m.x, m.y, 420, {c: 'water', k: .2 + .4 * k, a: .9, reach: 70}); }
    const Rn = OC.rain || (OC.rain = []), want = R > .5 && !r3 ? Math.round((R - .5) / .5 * 90) : 0; while (Rn.length < want) Rn.push({x: Math.random() * cam.lw, y: Math.random() * cam.lh, v: 230 + Math.random() * 90}); if (Rn.length > want) Rn.length = want;
    if (Rn.length) { lx.fillStyle = '#a8c4e0'; lx.globalAlpha = .75; for (const o of Rn) { o.y += o.v * dt; o.x += 55 * dt; if (o.y > cam.lh) { o.y -= cam.lh + 4; o.x = Math.random() * cam.lw; } if (o.x > cam.lw) o.x -= cam.lw; const x = Math.round(o.x), y = Math.round(o.y); lx.fillRect(x, y, 1, 2); lx.fillRect(x + 1, y + 2, 1, 2); } lx.globalAlpha = 1; } }

  window.fishFar = (a, x, y) => { if (!SEA3F.live()) return false; const p = scr(a.x, a.y, 14), q = scr(x, y, 11); return Math.abs(p[0] - q[0]) > cam.lw - 52 || Math.abs(p[1] - q[1]) > cam.lh * .5; };
  /* the arrows at the edge of the screen: the ship, the islands you have found, what the quest marks */
  /* (23 Dec) never under the stick or a button, never on top of each other: such an arrow comes in along its own line until it stands free. (The buttons are measured twice a second.) */
  const OFF = {t: -1e9, L: []}, offs = t => { if (Math.abs(t - OFF.t) > 500) { OFF.t = t; const c = document.getElementById('c').getBoundingClientRect(), k = cam.lw / (c.width || 1), q = cam.lh / (c.height || 1); OFF.L = [];
      for (const e of document.querySelectorAll('#joy,#phone .rndBtn,#fishRodBtn,#menuBtn,#chatBtn,#pqBtn,#lakeCoins,#townMap,#townShop,#townDaily,#townColl,#fishBookBtn')) { const r = e.getBoundingClientRect(); if (r.width && r.height && r.width < 260) OFF.L.push([(r.left - c.left) * k, (r.top - c.top) * q, (r.right - c.left) * k, (r.bottom - c.top) * q, r.width === r.height]); } } return OFF.L; };
  /* does an arrow at (x, y) touch one of them? a round one by its circle */
  const under = (x, y, Q, put) => { for (const [a, b, c, d, o] of Q) { if (o) { const r = (c - a) / 2 + 9; if (Math.hypot(x - (a + c) / 2, y - (b + d) / 2) < r) return true; } else if (x > a - 9 && x < c + 9 && y > b - 8 && y < d + 8) return true; } for (const [a, b] of put) if (Math.abs(x - a) < 15 && Math.abs(y - b) < 14) return true; return false; };
  function marks(m, t) { if (typeof KRA !== 'undefined' && (KRA.A || KRA.L)) return; const [T, B, T2] = youBand(), L = cam.lw, bb = Math.round(Math.sin(t * .005)), isl = [], list = [], near = (x, y, w, h) => Math.hypot(Math.max(0, x - m.x, m.x - x - w), Math.max(0, y - m.y, m.y - y - h)) < 26;
    { const s = OC.ship; if (!near(s.x, s.y, s.w, s.h)) list.push([s.x + s.w / 2, s.y + s.h / 2, SEA_ICON.ship, 1]); } for (const k in OC.J.isles) { const I = OC.J.isles[k]; if (OC.isl[k] && !near(I.x, I.y, I.w, I.h)) isl.push([I.cx, I.cy, SEA_ICON.isle, 0, Math.hypot(I.cx - m.x, I.cy - m.y)]); }
    if (window.seaMarkExtra) try { for (const q of seaMarkExtra()) list.push([q[0], q[1], q[2], 1]); } catch (e) {}
    /* (23 Dec) the quest's own marks and the ship always; of the islands only the three nearest: with nine found, the edge was full of them */
    isl.sort((a, b) => a[4] - b[4]).filter(q => !list.some(p => Math.hypot(p[0] - q[0], p[1] - q[1]) < 90)).slice(0, 3).forEach(q => list.push(q));
    const me = scr(m.x, m.y), px = clamp(Math.round(me[0]), 14, L - 14), py = clamp(Math.round(me[1]) - 12, T2 + 20, B - 12);
    const Q = offs(t), put = [];
    for (const [x, y, ic, must] of list) { const s = scr(x, y, 14), sx = s[0], sy = s[1]; if (sx > 26 && sx < L - 26 && sy > T + 10 && sy < B - 20) continue; const dx = sx - px, dy = sy - py, d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d, mx = 13, top = T2 + 16, bot = B - 14; let k = 1e9;
      if (ux > 1e-3) k = Math.min(k, (L - mx - px) / ux); if (ux < -1e-3) k = Math.min(k, (mx - px) / ux); if (uy > 1e-3) k = Math.min(k, (bot - py) / uy); if (uy < -1e-3) k = Math.min(k, (top - py) / uy); k = Math.max(0, Math.min(k, d)); { const k0 = k; while (k > 30 && under(px + ux * k, py + uy * k, Q, put)) k -= 3; if (!must && k < k0 * .72) continue;   /* (an island's arrow is never pushed into the middle of the picture) */ if (k <= 30) { if (under(px + ux * k0, py + uy * k0, Q, [])) continue; k = k0; } put.push([px + ux * k, py + uy * k]); } const ax = Math.round(px + ux * k), ay = Math.round(py + uy * k) + bb;
      pxTri(ax + ux * 9, ay + uy * 9, ux, uy, 4, 1, 3.6, SEA_K); pxTri(ax + ux * 9, ay + uy * 9, ux, uy, 2.8, 0, 2.3, '#fff'); lx.fillStyle = SEA_K; lx.fillRect(ax - 7, ay - 6, 13, 12); lx.fillStyle = '#16233f'; lx.fillRect(ax - 6, ay - 5, 11, 10); lx.drawImage(ic, ax - 5, ay - 4); } }

  /* ---------- COMING IN TO LAND ----------
     Chris: "when you approach the island an animation plays of the ship docking at the jetty, then loads the actual island", "if there isn't a jetty and just a shore on an island it can just show the ship arriving and
     pulling up at the shore". The camera comes nearer, she turns in on one long curve, slows, and touches with a soft bump. By then the island is there in blocks (place-sea.js readies it on the way). */
  const cube = (a, b, c, d, u) => { const v = 1 - u; return [0, 1].map(i => v * v * v * a[i] + 3 * v * v * u * b[i] + 3 * v * u * u * c[i] + u * u * u * d[i]); };
  /* her way in, from where she is to (x, y, a): the curve that touches nothing, of a few */
  function way(B, x, y, a) { const V = ves(B), S = [B.x, B.y], E = [x, y], d = Math.hypot(x - B.x, y - B.y); let best = null; const nx = -(y - B.y) / (d || 1), ny = (x - B.x) / (d || 1);
    for (const sd of [0, 45, -45, 90, -90, 140, -140]) { if (sd && best.hit < 2) break;   /* (every straight way in goes through the jetty: round its end, either side) */
    for (const flip of [0, Math.PI]) for (const k of [.42, .26, .7]) for (const j of [.42, .2, .75]) { const e = a + flip, A = [B.x + Math.cos(B.a) * d * k + nx * sd, B.y + Math.sin(B.a) * d * k + ny * sd], C = [x - Math.cos(e) * d * j + nx * sd, y - Math.sin(e) * d * j + ny * sd]; let hit = 0, turn = 0, len = 0, p0 = S, h0 = B.a;
      for (let i = 1; i <= 16; i++) { const p = cube(S, A, C, E, i / 16), h = Math.hypot(p[0] - p0[0], p[1] - p0[1]) > .4 ? Math.atan2(p[1] - p0[1], p[0] - p0[0]) : h0; turn += Math.abs(angd(h, h0)); len += Math.hypot(p[0] - p0[0], p[1] - p0[1]); if (i > 1 && i < 16 && seaBoatHits(p[0], p[1], h, V)) hit++; p0 = p; h0 = h; }
      const w = hit * 60 + turn * 14 + len * .3 + (flip && V.big ? 6 : 0); if (!best || w < best.w) best = {w, hit, S, A, C, E, e, len}; } }
    return best; }
  function film(D, B) { const V = ves(B), W_ = way(B, D.q.x, D.q.y, D.q.a), v = Math.max(26, Math.abs(B.v) * .8); D.film = W_; D.a1 = W_.e; D.d = clamp(1.9 * W_.len / v, V.big ? 2.6 : 1.8, V.big ? 4 : 2.8); D.h = B.a; D.t = 0; OC.camOk = false; return D; }
  function dockStep(D, dt) { const B = OC.boat, m = WL.me, W_ = D.film; D.t += dt; const k = Math.min(1, D.t / D.d), u = 1 - Math.pow(1 - k, 1.9), p = cube(W_.S, W_.A, W_.C, W_.E, u), n = cube(W_.S, W_.A, W_.C, W_.E, Math.min(1, u + .02)), mv = Math.hypot(n[0] - p[0], n[1] - p[1]);
    const h = mv > .06 ? Math.atan2(n[1] - p[1], n[0] - p[0]) : D.a1, end = ramp(k, .72, .98), want = h + angd(D.a1, h) * end; B.v = Math.hypot(p[0] - B.x, p[1] - B.y) / Math.max(dt, .004); B.a += angd(want, B.a) * Math.min(1, dt * 9); if (k > .93) B.a += angd(D.a1, B.a) * Math.min(1, dt * 14); B.x = p[0]; B.y = p[1]; m.x = B.x; m.y = B.y;
    if (D.beach) B.s3 = {...(B.s3 || {}), dive: -D.beach * ramp(k, .7, 1)};   /* up onto the sand: her nose lifts */
    if (!D.bump && k > .9) { D.bump = 1; sfx(D.beach ? 'sea_wash' : 'sea_bump'); const q = api(), V = ves(B), c = Math.cos(B.a), s = Math.sin(B.a); if (q) { const b = q.boat(B); if (b && !D.beach) b.hr += .05; if (D.beach) for (const o of [-7, 0, 7]) q.spray(B.x + c * (V.bow - 4) - s * o, B.y + s * (V.bow - 4) + c * o, 4); else for (let i = 0; i < 14; i++) { const al = lerp(-V.stern, V.bow, Math.random()), sd = Math.random() < .5 ? -1 : 1; q.foam(B.x + c * al - s * V.hw * sd, B.y + s * al + c * V.hw * sd, -s * sd * 12, c * sd * 12, .6 + Math.random() * .7, 1); } } }
    if (k < 1) return; B.v = 0; const q = api(), I = D.q.isle, near = q && q.need(B.x, B.y, 60); if (near && D.t < D.d + 12) return;   /* (never ashore on an island that is not in yet) */ OC.dock = null; B.x = W_.E[0]; B.y = W_.E[1]; B.a = D.a1; D.q.a = D.a1; m.x = B.x; m.y = B.y; D.end(); }
  /* a shore with no jetty: straight at the nearest sand, and up onto it */
  function beach(B, sp) { const V = ves(B), a0 = Math.atan2(sp[1] - B.y, sp[0] - B.x); let best = null; for (const da of [0, .25, -.25, .5, -.5, .8, -.8]) { const a = a0 + da, c = Math.cos(a), s = Math.sin(a); for (let d = V.bow - 2; d < V.bow + 26; d += 2) { const x = sp[0] - c * d, y = sp[1] - s * d; if (seaBoatHits(x, y, a, V)) continue; const w = Math.abs(da) * 12 + d - V.bow + Math.abs(angd(a, B.a)) * 6; if (!best || w < best.w) best = {w, x, y, a}; break; } } return best; }

  /* ---------- the loader (sea.js seaNeed) ---------- */
  const need = m => { const f = fr(); if (f && f.bad && !W3.dead) return 'ship'; return m.loc === SEA && S3.miss ? S3.miss : ''; };
  const load3 = () => { const f = fr(); if (f && f.bad && !W3.dead) { f.el.remove(); delete W3.F[T3]; } const p = W3.ready(SEA); return Promise.resolve(p).then(() => { const g = fr(); if (W3.dead) return; if (!g || !g.ok) throw new Error('sea 3d'); }); };
  const again = () => { S3.miss = ''; const f = fr(); if (f && f.bad) { f.el.remove(); delete W3.F[T3]; } };

  /* ---------- the big ships and the little boat as they are in blocks (sea.js and the quest files ask VES for these) ---------- */
  return {live: () => !W3.dead, frame, before, boat, seat, on, up, wave, at, scr, to, from, kind, need, load: load3, again, film, dockStep, beach, S3, api,
    ring: (x, y, n) => { const q = api(); if (q) q.ring(x, y, n); }, spray: (x, y, n, B) => { const q = api(); if (q) q.spray(x, y, n, B); }, foam: (x, y, vx, vy, l, s) => { const q = api(); if (q) q.foam(x, y, vx, vy, l, s); }};
})();
