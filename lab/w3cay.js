/* ================= DEAD CALM COVE, AMETHYST CAY AND THE CRAB KING IN THE 3D WORLD (23 Dec 2026) ================= how it works: w3d.js, w3sea.js, mafia2-art/town3d/SEA-QUESTS-BRIEF.md
   pirate.js, amethyst.js, crab.js and jewel.js go on running the story: every talk, film, blow and reward. The places are blocks (island/place-sea.js, place-bigcay.js, place-crabpit.js).
   Here they are tied together: where the game's map lies in them, what is in blocks already, where the camera looks, and what has to be drawn some other way on ground you can turn.
   crab.js: C3 = the 3D arena is shown, cQ / cE = a squash of the flat picture; crab3 below draws the floor and the warnings. jewel.js: JW3 and jw3 (the stone, its light, the films over
   the sea and at his dock). pirate.js: cove3 (her holes, the boards, the way to go). With ?flat=1, or if a place cannot be shown, all four files draw their old pictures. */
if (window.W3D && window.SEA3F) (() => {
  const P = W3D.places, at2 = W3D.at2, NOW = () => performance.now(), in3 = l => { const p = P[l], f = p && !W3D.dead && W3D.F[p.t]; return f && f.ok ? f : null; };
  const px = (c, x, y, w, h) => { lx.fillStyle = c; lx.fillRect(x, y, w || 1, h || 1); };
  const ring = (x, y) => { const q = Math.floor(NOW() / 200) % 2; W3Q.pen(x, y); lx.strokeStyle = q ? '#ffd25e' : '#fff2a8'; lx.lineWidth = 1; lx.beginPath(); lx.ellipse(X(x) + .5, Y(y) + .5, 9 + q, (9 + q) * Math.sin(W3D.cur.H.tilt), 0, 0, 7); lx.stroke(); };
  /* a finger on the ground: that very spot, on whatever level it lies */
  const tapAt = l => (sx, sy) => { const h = W3D.cur.H.touch(sx, sy); return P[l].from(h[0], h[1]); };

  /* ================= DEAD CALM COVE ================= pirate.js runs it. Her four holes are cut into her own model (w3ship.js: HER OWN MODEL), on the side she turns to the beach; a mended one gets its boards.
     al = along her, + to her bow; the first three lie where her model has its old boards */
  const HOLE = [-28, -4, 15, 30], D3 = window.DECK3, sideOf = B => -Math.cos(B.a) > 0 ? 1 : -1, zAt = al => Math.round(al + 51.5);
  const HV = {w: null, m: -1, G: null}, mine3 = () => { const O = D3.O, w = D3.page(); if (!w || O.m < 0) return null; if (HV.w !== w || HV.m !== O.m) { HV.w = w; HV.m = O.m; HV.G = w.eval('VMOD')[O.m]; } return HV.G; };
  const cutHoles = ds => { const B = PQ.ship, O = D3.O; if (!B || O.reck || !B.k3 || B.k3 !== O.k3) return; const G = mine3(); if (!G) return; const k = (NV.st.h ? 'h' : PQ.s >= 3 ? 'm' : 'o' + (PQ.h | 0)) + sideOf(B);
    if (G.pqk === k && G.pqs === O.sig) return; if (G.pqk && G.pqs === O.sig) { O.sig = ''; ds(); } G.pqk = k; G.pqs = O.sig; if (NV.st.h) return;
    const {w, h, T} = G, c = O.c, s = sideOf(B), at = (u, y, z) => (s < 0 ? u : w - 1 - u) + w * (y + h * z), skin = (y, z) => { for (let u = 0; u < w / 2; u++) if (T[at(u, y, z)]) return u; return -1; }, rough = (z, y, i) => { const v = Math.sin(z * 12.9 + y * 78.2 + i * 37.7) * 43758.5; return v - Math.floor(v); };
    HOLE.forEach((al, i) => { const z0 = zAt(al); if (pqOpen(i)) { for (let z = z0 - 6; z <= z0 + 6; z++) for (let y = 5; y < 19; y++) { let u = skin(y, z); if (u >= 0 && c.bd.includes(T[at(u, y, z)])) { T[at(u, y, z)] = 0; u = skin(y, z); } const e = Math.hypot(z - z0, (y - 12.5) * 1.05) / 4.5 + (rough(z, y, i) - .5) * .5; if (u < 0 || e > 1.25) continue;
          if (e < 1) { T[at(u, y, z)] = 0; T[at(u + 1, y, z)] = 0; T[at(u + 2, y, z)] = e < .7 ? c.dark : c.dk2; } else T[at(u, y, z)] = rough(y, z, i) < .5 ? c.spl : c.brk; } }
      else if (i === 3) for (let z = z0 - 5; z <= z0 + 5; z++) for (let y = 8; y < 14; y++) { const b = (y - 8) >> 1, a = [[-4, 5], [-5, 4], [-3, 4]][b], q = z - z0; if (q < a[0] || q > a[1]) continue; const u = skin(y, z); if (u > 0) T[at(u - 1, y, z)] = (q === a[0] + 1 || q === a[1] - 1) && y % 2 ? c.bd[2] : c.bd[y % 2]; } });
    HV.w.eval('V3').revol(O.m); };
  if (D3) { const ds = D3.dress; D3.dress = function () { ds(); try { cutHoles(ds); } catch (e) { console.error(e); } }; }
  /* where hole i is, on the game's map; how far out from her side a spot is, and how far along */
  const holeAt = (B, i) => D3.on(B, sideOf(B) * D3.hw(HOLE[i], B), HOLE[i], 5), offHer = (B, x, y) => { const a = B.a - Math.PI / 2, c = Math.cos(a), s = Math.sin(a), dx = x - B.x, dy = y - B.y, al = dy * c - dx * s; return [(dx * c + dy * s) * sideOf(B) - Math.max(6, D3.hw(al, B)), al]; };
  window.cove3 = {on: () => !!D3 && D3.live(), at: holeAt,
    near: m => { const B = PQ.ship, [out, al] = offHer(B, m.x, m.y); let b = -1, bd = 12; if (out > -4 && out < 30) HOLE.forEach((h, i) => { const d = Math.abs(al - h); if (pqOpen(i) && d < bd) { bd = d; b = i; } }); return b; },
    /* the dry spot right at her side, in front of it */
    stand: (i, m) => { const B = PQ.ship, w = D3.hw(HOLE[i], B); for (let o = 3; o < 30; o++) { const p = D3.on(B, sideOf(B) * (w + o), HOLE[i]); if (seaMode(p[0], p[1]) !== 'swim' && !seaSolid(p[0], p[1])) return [Math.round(p[0]), Math.round(p[1])]; } return [m.x, m.y]; },
    chips: i => { const p = holeAt(PQ.ship, i); D3.sea.chips(p[0], p[1] + 1, p[2], 4); },
    /* which way that is for the stick (0 = right, then clockwise by eighths); -1: it is on the screen */
    way: (T, p) => { const f = in3(SEA); if (!f || W3D.cur !== f) return -1; const s = SEA3F.scr(T[0], T[1], 14); if (s[0] > 0 && s[0] < cam.lw && s[1] > 0 && s[1] < cam.lh) return -1; const v = f.H.turn ? f.H.yaw : 0, c = Math.cos(v), n = Math.sin(v), dx = T[0] - p.x, dy = T[1] - p.y; return (Math.round(Math.atan2(c * dy - n * dx, c * dx + n * dy) / (Math.PI / 4)) + 8) % 8; }};
  /* a finger on Captain Blight */
  { const fo = P[SEA].folk; P[SEA].folk = () => { const L = fo ? fo() : [], m = WL.me; if (m && !OC.sail && PQ.J && PQ.artOk && PQ.s < 5 && pqOnIsle(m, 'cove')) { const B = pqAt('cove', pqIsle('cove').spots.blight); L.push([B[0], B[1], [B[0], B[1] - 10], [-13, -38, 13, 5]]); } return L; }; }

  /* A straight push at the ragged edge of the reeds or a rock (sea.js seaFootOk: masks one dot fine) held you fast on a single dot. Round it, to the side that is open within 9 px, as w3d.js does on 3D ground */
  { const js = joyStep; joyStep = function (x, y, J, sp, ok) { const r = js.apply(this, arguments), m = WL.me; if (!m || m.loc !== SEA || OC.sail || !(sp > 0) || isFly(m) || Math.hypot(r[0] - x, r[1] - y) > sp * .2 || !ok(x, y)) return r;
      const n = Math.hypot(J.x, J.y) || 1, ux = J.x / n, uy = J.y / n, free = (a, b, u, v, d) => { for (let i = 1; i <= d; i++) if (!ok(a + u * i, b + v * i)) return false; return true; };
      for (const o of [1, 2, 3, 4, 6, 9]) for (const s of [1, -1]) { const u = -uy * s, v = ux * s; if (free(x, y, u, v, o) && free(x + u * o, y + v * o, ux, uy, 4)) { const d = Math.min(o, Math.max(sp, .6)), q = [x + u * d, y + v * d]; if (ok(q[0], q[1])) return q; } } return r; }; }

  /* YOU ARE ALWAYS TO BE FOUND: what is hidden of you behind a tree, a hut or a crystal shows through it as a checker, dot for dot (island/play.js drawBody: "then only a faint checker of it shows").
     In your own colours, and never darker than a shaded day: a dark one could not be seen in the jungle at night */
  const GW = 96, GH = 96, GX = 48, GY = 80, gc = mk(GW, GH), gm = mk(GW, GH), ck = mk(GW + 1, GH); let gid = null, gk = '';
  { const x = ck.getContext('2d'); x.fillStyle = '#fff'; for (let j = 0; j < GH; j++) for (let i = j & 1; i <= GW; i += 2) x.fillRect(i, j, 1, 1); }
  const VEC4 = {front: [0, 1], back: [0, -1], left: [-1, 0], right: [1, 0]}, seen4 = (d, a) => { const v = VEC4[d]; if (!v) return d; const x = Math.cos(a) * v[0] + Math.sin(a) * v[1], y = -Math.sin(a) * v[0] + Math.cos(a) * v[1]; return Math.abs(x) > Math.abs(y) ? (x < 0 ? 'left' : 'right') : y < 0 ? 'back' : 'front'; };
  function shine3(people, hits) { const m = WL.me; if (!m || !(m.loc === AMETHYST || m.loc === CRAB || m.loc === SEA && !OC.sail) || W3D.aboard || isFly(m) || m.ko) return; const p = (people || []).find(q => q.e === m), h = p && hits.get(p); if (!h || !h.box || p.up3 != null || p.alpha != null && p.alpha < 1) return;
    const H = W3D.cur.H, a = W3D.at(p.x, p.y), P3 = H.pic(), s = P3.s, wx = a[0] - GX + P3.X, wy = a[1] - GY + P3.Y, kx = Math.floor(wx), ky = Math.floor(wy), k = [a[2].toFixed(1), a[3], a[4].toFixed(1), wx.toFixed(2), wy.toFixed(2), H.yaw.toFixed(3), H.tilt.toFixed(3)].join();
    if (k !== gk) { gk = k; const M = H.hide(a[2], a[3], a[4], GW, GH, wx + GX - kx - .5, wy + GY - ky - .5); gid = !!M; if (M) { const x = gm.getContext('2d'), I = x.createImageData(GW, GH); for (let i = 0; i < M.length; i++) if (M[i]) I.data[i * 4 + 3] = 255; x.putImageData(I, 0, 0); } }
    if (!gid) return; const x = gc.getContext('2d'), was = lx, c0 = [cam.x, cam.y, cam.hi], L = H.light(a[2], a[3], a[4]).map(v => Math.round(255 * clamp(Math.max(v * (m.dk3 || 1), .62), 0, 1)));
    x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, GW, GH); x.imageSmoothingEnabled = false; lx = x; cam.x = p.x - GX; cam.y = p.y - GY; cam.hi = false; try { drawChar({...p, dir: seen4(p.dir, H.yaw), noShadow: true}); } finally { lx = was; [cam.x, cam.y, cam.hi] = c0; }
    x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'destination-in'; x.drawImage(gm, 0, 0); x.drawImage(ck, (kx + ky) & 1 ? -1 : 0, 0); x.globalCompositeOperation = 'source-atop'; x.globalAlpha = .55; x.fillStyle = `rgb(${L.map((v, i) => Math.round(v * [.45, .5, .8][i]))})`; x.fillRect(0, 0, GW, GH); x.globalAlpha = 1;
    W3D.whole(); lx.drawImage(gc, kx - P3.x / s, ky - P3.y / s); W3D.at(m.x, m.y); }
  { const sc = W3D.scene; W3D.scene = function (people) { const hits = sc.apply(this, arguments); shine3(people, hits); return hits; }; }

  /* ================= AMETHYST CAY ================= */
  const CAY = AMETHYST, CM = [450, 494];   // CM: the middle of the cave's mouth on the game's map (bigcay.json: cave)
  /* fishing off the beach: between you and the float, gliding there and back */
  let look = null; const rodCam = m => { const F = typeof FISH !== 'undefined' && FISH.on ? FISH : null; let to = null; if (F) { const B = F.ph === 'charge' && F.tg ? F.tg : F.ph === 'fly' && F.bob ? [F.bob.x1, F.bob.y1] : F.hook ? [F.hook.x, F.hook.y] : F.bob ? [F.bob.x, F.bob.y] : null; to = B ? [m.x + (B[0] - m.x) * .5, m.y + (B[1] - m.y) * .5] : [m.x, m.y]; }
    if (!to) { if (!look) return null; to = [m.x, m.y]; } if (!look) look = [m.x, m.y]; const k = Math.min(1, (W3D.dt || .016) * 3.5); look[0] += (to[0] - look[0]) * k; look[1] += (to[1] - look[1]) * k; if (!F && Math.hypot(look[0] - m.x, look[1] - m.y) < 1) { look = null; return null; } return look; };
  /* the trap's rocks come down exactly where the blocks lie that they turn into (place-bigcay.js RK): across, up, out */
  const RK = [[-14, 7, 1], [13, 7, 2], [-2, 8, 3], [23, 6, 2], [-23, 6, 2], [8, 20, 0], [-8, 21, 0]];
  { const ts = amTrapStart; amTrapStart = function () { const r = ts.apply(this, arguments); if (in3(CAY) && AM.rocks) AM.rocks.forEach((q, i) => { q.x = CM[0] + RK[i][0]; q.y = CM[1] + 5 + RK[i][2]; q.h3 = Math.max(0, RK[i][1] - 7); }); return r; }; }
  /* YOUR SHIP LIES AT THE JETTY (23 Dec 2026; the film brought her in, and then she was gone). The sea's own 3D page has her made already: her blocks and colours are handed over as they are. She only rides the small waves here;
     you leave by walking to her (amToSea). Nobody has been at sea yet (the lab jumps straight here): the sea comes in quietly behind you, which also makes leaving quick */
  function moored(f) { const now = performance.now(), sf = W3D.F.seaship, w = f.el.contentWindow, B = AM.ves || PQ.ship; if (!B || typeof SEA3F === 'undefined' || !SEA3F) return;
    if (!sf || !sf.ok) { if (!f.shE && !f.shAsk) { if (!f.shT) f.shT = now; else if (now - f.shT > 2500 && !AM.trap && !AM.surv && !WL.fading) { f.shAsk = 1; W3D.ready(SEA); } } }
    else if (!(now < f.shN)) { f.shN = now + 900; const k = SEA3F.kind(B), q = sf.el.contentWindow.eval("(k=>{if(typeof SEA3==='undefined')return null;if(k==='boat'){const b=SEA3.B;return b?{k,m:VMOD[b.m],p:VPAL[b.pal],S:b.S}:null;}const K=window.FLEET&&FLEET.ready?FLEET.KIND_[k]:null;return K&&K.m?{k:K.k||k,m:VMOD[K.m],p:VPAL[K.pal],S:K}:null;})")(k);
      if (q && q.S && f.shK !== q.k) { f.shK = q.k; const E = amSpot('jettyEnd'); f.shE = w.eval("(q=>{const o=VEH.findIndex(v=>v.moored);if(o>=0)VEH.splice(o,1);VMOD.push({...q.m,deck:null});VPAL.push(q.p);const e={m:VMOD.length-1,pal:VPAL.length-1,S:q.S,boat:1,moored:1,x:0,y:0,z:0,a:Math.PI/2,sp:0,av:0,kx:0,kz:0,ph:0,pit:0,rol:0,hp:0,hr:0,out:()=>null};VEH.push(e);return e;})")(q); Object.assign(f.shE, {x: E[0] + 14 - 28 - (q.S.bow || 30), z: E[1] - 52 + 20 + (q.S.hw || 14)}); } }
    const e = f.shE; if (!e) return; const t = now / 1000, L = e.S.lamp; e.y = w.eval('SEA') - e.S.low + Math.sin(t * 1.1) * .9; e.pit = Math.sin(t * .8 + 1) * .012; e.rol = Math.sin(t * .95) * .022;
    if (L) { const c = Math.cos(e.a), s = Math.sin(e.a); e.glow = [e.x + L[0] * c + L[2] * s, e.y + L[1], e.z - L[0] * s + L[2] * c, L[3] + (L[4] || 0) * 1024]; } }
  /* a finger on her: on the screen she is a box from her keel to her tops */
  window.amShipAt = ev => { const f = W3D.F.bigcay, e = f && f.ok && in3(CAY) && f.shE; if (!e) return false; const H = f.H, r = cv.getBoundingClientRect(), X = (ev.clientX - r.left) * DPR / S, Y = (ev.clientY - r.top) * DPR / S; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const l of [-e.S.stern, e.S.bow]) for (const u of [-e.S.hw, e.S.hw]) for (const h of [e.S.low, e.S.top * .8]) { const q = H.at(e.x + l, e.y + h, e.z + u); x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); } return X > x0 && X < x1 && Y > y0 && Y < y1; };
  W3D.use(CAY, {t: 'bigcay', ...at2(14, -52), add: () => [[462, 1084]], dusk: false, spot: tapAt(CAY),
    /* the camp fire is lit after the place was built: its flames are looked for again then (island/fire.js) */
    /* by night the moon comes through a little stronger here: the jungle is thick and there are no lamps down at the beach (still night: the town's own is .29 .33 .62) */
    own: `{const u0=uni;uni=T=>{const U=u0(T);U.night=[.38,.42,.74];return U;};relight();const g=HERE_.game;let f0=0;HERE_.game=s=>{g(s);const f=s.fire?1:0;if(f!==f0){f0=f;findLights();}ROCK3=s.rock;};var ROCK3=0;const tm=tryMove,at=(x,z)=>ROCK3&&((x-644)/11)**2+((z-528)/9)**2<1;tryMove=function(x,z){return at(x,z)&&!at(me.x,me.z)?false:tm(x,z);};}`,
    state: () => ({rocks: AM.rocks ? AM.rocks.filter(r => r.down).length : 0, fire: PQ.s >= 5 ? 1 : 0, rock: JW.item ? 1 : 0}),
    shake: () => AM.shx || AM.shy ? [AM.shx || 0, AM.shy || 0] : null,
    /* on you, except: the cave mouth when it falls in, the camp when they come out */
    cam: m => { JC = null; const T = AM.trap, S = AM.surv; if (T) { const a = ease(ramp(T.t, 0, 1.8)), p = T.from; return [lerp(p[0], CM[0], a), lerp(p[1], CM[1] + 12, a)]; }
      if (S && S.cut) { const C = amSpot('camp')[1], a = ease(ramp(S.t, 0, .8)); return [lerp(m.x, C[0], a), lerp(m.y, C[1] - 6, a)]; }
      JC = jwEye(m); if (JC) return [JC[0], JC[1]]; return rodCam(m); },
    before: f => { f.H.me.cy = JC ? JC[2] : undefined; moored(f); },
    /* the rock is a picture: nobody walks through it */
    shut: () => { if (!JW.item) return []; const J = RK3(); return [[J[0] - 11, J[1] - 9, J[0] + 11, J[1] + 9]]; },
    folk: () => typeof PQ !== 'undefined' && PQ.s >= 5 && PQ.artOk && AM.done ? [0, 1, 2].map(i => { const p = amSurvAt(i, 0); return [p[0], p[1], [p[0], p[1] - 10], [-13, -36, 13, 5]]; }) : []});

  /* the dust out of the cave's roof: each speck falls in the mouth itself */
  function dust3() { const T = AM.trap; if (!T || !T.dust.length) return; W3Q.pen(CM[0], CM[1] + 4); const C = AM.cave; for (const d of T.dust) { const [a, b] = W3Q.sp(CM[0] + d.x - C.fx, CM[1] + 4, Math.max(0, d.floor - d.y) + 1); px(d.c ? '#8c8aa6' : '#5a5870', a, b, d.s, d.s); } }
  /* a bird or two out of a tall tree near you, now and then (the leaves, the mist, the motes and the crater are the 3D place's own) */
  const BIRD = {t: 5, L: [], im: null};
  function birds(m, dt) { const B = BIRD; B.t -= dt; if (B.t <= 0) { B.t = 7 + Math.random() * 7; const L = AM.items.filter(o => o.tall && Math.abs(o.fx - m.x) < 110 && Math.abs(o.base - m.y) < 130), o = L[Math.random() * L.length | 0];
      if (o && B.L.length < 4) { const a = Math.random() * 6.283, v = 48 + Math.random() * 22; sfx('am_chirp'); for (let n = 0, N = Math.random() < .4 ? 2 : 1; n < N; n++) B.L.push({x: o.fx + n * 4, y: o.base + n * 3, z: o.img.height - 8 + n * 4, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vz: 22 + Math.random() * 14, t: -n * .18, ph: n}); } }
    if (!B.L.length) return; if (!B.im) B.im = [pxIcon(['K.K', '.K.'], {K: '#1a1430'}), pxIcon(['...', 'KKK'], {K: '#1a1430'}), pxIcon(['.K.', 'K.K'], {K: '#1a1430'})];
    for (let i = B.L.length - 1; i >= 0; i--) { const q = B.L[i]; q.t += dt; if (q.t < 0) continue; if (q.t > 3.2) { B.L.splice(i, 1); continue; } if (q.h == null) { const c = P[CAY].to(q.x, q.y); q.h = W3D.cur.H.gy(c[0], c[1]); } q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; q.vz += 6 * dt;
      W3D.at(q.x, q.y, q.h + q.z); lx.drawImage(B.im[[0, 1, 2, 1][Math.floor(q.t * 14 + q.ph) % 4]], X(q.x) - 1, Y(q.y)); } }
  const BLANK = mk(1, 1);

  /* the picture (amethyst.js AMH.frame has done its counting by now) */
  window.amFrame3 = (m, people, dt, t) => { if (!W3D.take(AM_IMG, m.x, m.y)) return null; const T = AM.trap, S = AM.surv;
    if (JW.ok && AM.ok) jwGlow(t); amPrints(people, dt); if (WL.sel && WL.sel.loc === m.loc) ring(WL.sel.x, WL.sel.y);
    if (T && T.fade < 1) for (const p of people) if (p.e === m) p.alpha = Math.max(0, T.fade);
    const extra = amPeople(m, t); for (const p of extra) if (p.sortY != null) { p.lift = p.sortY - p.y; p.y = p.sortY; }
    const objs = amObjs(m, dt, t), rod = objs.findIndex(o => o.k === 'fisher'), fish = rod < 0 ? null : objs.splice(rod, 1)[0], hits = drawScene(extra.length ? people.concat(extra) : people, null, null, objs); if (fish) fish.after(); for (const p of extra) hits.delete(p); if (T && T.fade < .6) for (const p of people) if (p.e === m) hits.delete(p);
    W3D.at(m.x, m.y); wlFx(dt, m.loc); drawPuffs(dt); wlCases(dt, m.loc); dust3(); birds(m, dt); W3D.at(m.x, m.y);
    if (typeof plMarks === 'function') plMarks(t);
    W3D.whole(); amTrapDark(); if (typeof seaBannerDraw === 'function') seaBannerDraw(dt, t); W3D.at(m.x, m.y); return hits; };
  /* what is left of the things that stand there: what the 3D place has no blocks for */
  window.amObjs3 = (m, dt, t) => { const out = []; for (const o of AM.items) if (o.k === 'betrayal' || o.k === 'jewelrock') out.push({img: o.img, x: o.x, y: o.y, base: o.base});
    /* the Seeing Stone in the rock's hollow: just in front of the rock, behind whoever stands before it */
    if (JW.item && !JW.float && (JW.placed || PQ.s >= 7)) { const J = RK3(); out.push({img: BLANK, x: J[0], y: J[1], base: J[1] + 3.2, w3k: 'jwstone', w3b: [J[0] - 14, J[1] - 60, 28, 63.2], glow: true, after: () => jwStoneDraw(t)}); }
    if (AM.rocks) for (const r of AM.rocks) { const T = AM.trap; if (r.down || T && T.t < r.at) continue; const im = PQ_ROCKS[r.k % 3], z = Math.round((r.z + (r.h3 || 0)) * .85), w = im.width, h = im.height;
      out.push({img: BLANK, x: r.x, y: r.y, base: r.y, w3k: r, w3b: [r.x - w / 2 - 1, r.y - h - z, w + 2, h + z + 2], after: () => lx.drawImage(im, X(r.x) - (w >> 1), Y(r.y) - h + 1 - z)}); }
    return out; };
  window.amHid3 = (x, y) => { const c = P[CAY].to(x, y); return W3D.hid(x, y, W3D.cur.H.gy(c[0], c[1]) + 1); };

  /* ================= THE JEWEL ROCK AND THE REVEAL ================= jewel.js runs it. The stone, its hollow and the ring are pictures round the rock's own foot, whichever way the camera is turned;
     the cracks lie on the ground, the beam goes up out of the crater, and the film is the real Rot Island in the 3D sea, by night */
  const RK3 = () => AM.J.spots.jewel, SEA_P = P[SEA], CRT = [450, 440], CRH = 210, up0 = (x, y) => { const c = P[CAY].to(x, y); return in3(CAY).H.gy(c[0], c[1]); };
  const atRock = () => { const J = RK3(); return W3D.at(J[0], J[1] + 3); }, rockScr = () => { const J = RK3(), H = in3(CAY).H, c = P[CAY].to(J[0], J[1] + 3), a = H.at(c[0], H.gy(c[0], c[1]), c[1]); return [Math.floor(a[0]), Math.floor(a[1])]; };
  /* a dot of the screen, said as a spot round the rock (jewel.js counts its ring that way) */
  const byRock = (sx, sy) => { const J = RK3(), a = rockScr(); return [J[0] + sx - a[0], J[1] + 3 + sy - a[1]]; };
  const head3 = T => { const u = Math.max(0, T - 3.6); return [CRT[0] + 14 * u * u, CRT[1] - 110 * u * u, CRH + 24 + 190 * u + 60 * u * u]; };
  let JC = null;   // where the camera looks: x, y and how high
  function jwEye(m) { const K = JW.cut; if (!JW.item || !JW.hole || PQ.s < 6) return null; const k = Math.max(JW.ring || JW.float || JW.gl || K ? 1 : 0, clamp((64 - jwDist(m)) / 40, 0, 1)); if (k <= 0) return null;
    const J = RK3(), e = ease(k), c = Math.cos(in3(CAY).H.tilt), g = up0(m.x, m.y), R = [lerp(m.x, J[0], e * .6), lerp(m.y, J[1], e), lerp(g, up0(J[0], J[1]) + (J[1] + 3 - JW.hole[1] + (LAND ? 24 : 16)) / c, e)];
    if (!K || K.ph !== 'A') return R; const a = ease(ramp(K.t, 1.4, 3.2)), b = ease(ramp(K.t, 3.6, 4.45)), H = head3(K.t + .28), C = [CRT[0], CRT[1], CRH], D = [H[0], H[1], H[2] - cam.lh * .2 / c]; return [0, 1, 2].map(i => lerp(lerp(R[i], C[i], a), D[i], b)); }
  const hiddenAt = (x, h, z) => W3D.cur.H.hide(x, h, z, 1, 1, 0, 0);
  /* the cracks of light: every dot of them on the ground it runs over, up the steps and up the mountain */
  function cracks(K, t) { const H = W3D.cur.H, A = [], w = cam.lw + 2, h = cam.lh + 2; W3D.whole();
    for (const c of JW.cracks) { c.n = Math.min(c.P.length, Math.max(0, Math.floor((K.t - c.at) * 190)) * 2); if (!c.W) c.W = []; for (let i = c.W.length; i < c.n / 2; i++) { const q = P[CAY].to(c.P[i * 2], c.P[i * 2 + 1]); c.W.push([q[0], H.gy(q[0], q[1], 230), q[1]]); }
      for (let i = 0; i < c.n / 2; i++) { const q = c.W[i], a = H.at(q[0], q[1], q[2]), x = Math.floor(a[0]), y = Math.floor(a[1]); if (x < -2 || y < -2 || x > w || y > h || hiddenAt(q[0], q[1] + 1, q[2])) continue; A.push(x, y); } }
    lx.fillStyle = '#5a1f9a'; lx.beginPath(); for (let i = 0; i < A.length; i += 2) lx.rect(A[i] - 1, A[i + 1], 3, 1); lx.fill(); lx.fillStyle = Math.floor(t / 90) % 2 ? '#f6e2ff' : '#d9a8ff'; lx.beginPath(); for (let i = 0; i < A.length; i += 2) lx.rect(A[i], A[i + 1], 1, 1); lx.fill(); W3D.at(WL.me.x, WL.me.y); }
  /* the beam: up out of the crater and away to the north */
  function beam(K, t) { if (K.ph !== 'A' || K.t < 3.6) return; const s = p => { const q = P[CAY].to(p[0], p[1]); return W3D.cur.H.at(q[0], p[2], q[1]); }, fl = Math.floor(t / 60) % 3, C = s([...CRT, CRH - 4]), H = head3(K.t), Q = s(H), L = []; W3D.whole();
    const u1 = Math.max(0, K.t - 3.6), n = Math.max(6, Math.ceil(Math.hypot(Q[0] - C[0], Q[1] - C[1]) / 2)); let y0 = 1e9;
    for (let i = 0; i <= n; i++) { const k = i / n, h = head3(3.6 + u1 * k), p = s([h[0], h[1], CRH - 4 + (h[2] - CRH + 4) * Math.min(1, k * 8)]), y = Math.floor(p[1]); if (y >= y0 || y < -4 || y > cam.lh + 4) continue; L.push([Math.round(p[0]), y, y0 > 1e8 ? 2 : Math.min(9, y0 - y)]); y0 = y; }
    for (const [w, col] of [[4 + (fl === 0), '#7a32e0'], [2, '#d8a8ff'], [0, '#ffffff']]) { lx.fillStyle = col; lx.beginPath(); for (const [x, y, d] of L) lx.rect(x - w, y, w * 2 + 1, d); lx.fill(); }
    const hx = Math.round(Q[0]), hy = Math.round(Q[1]); lx.fillStyle = '#ffffff'; lx.fillRect(hx - 2, hy - 3, 5, 6); lx.fillStyle = '#e8c8ff'; lx.fillRect(hx - 3, hy - 1, 7, 2);
    if (K.t < 4.2) { const r = 6 + (K.t - 3.6) * 40; lx.strokeStyle = 'rgba(220,170,255,' + (.8 * (1 - (K.t - 3.6) / .6)).toFixed(3) + ')'; lx.lineWidth = 1; lx.beginPath(); lx.ellipse(Math.round(C[0]) + .5, Math.round(C[1]) + .5, r, r * Math.sin(W3D.cur.H.tilt), 0, 0, 7); lx.stroke(); }
    lightsNow([[C[0], C[1] - 6, 40, '190,90,255', .8, 44], [hx, hy, 26, '200,120,255', .9, 45], [hx, hy, 9, '255,240,255', .9, 46]], t); }
  /* the light it throws, before anybody is drawn */
  function jwGlow(t) { if (!JW.item) return; const K = JW.cut, H = JW.hole, set = JW.placed || JW.float || PQ.s >= 7, pk = jwPurple(), L = [[H[0], H[1] + 8, 16, '150,80,240', .12 + .05 * Math.sin(t / 700), 41]];
    if (set) L.push([H[0], H[1], Math.round(10 + (K && K.ph === 'A' ? 30 * ramp(K.t, 0, 1.5) : 0)), '200,110,255', .45 + (K ? .4 : 0), 42]); atRock(); lightsNow(L, t);
    if (pk > 0) { const lit = AM.items.filter(o => o.glow || /crys|geode|spire/.test(o.k || '')), Hh = W3D.cur.H; for (const o of lit) { const x = o.fx != null ? o.fx : o.x + o.img.width / 2, c = P[CAY].to(x, o.base), a = Hh.at(c[0], Hh.gy(c[0], c[1]) + 12, c[1]); if (a[0] < -30 || a[1] < -30 || a[0] > cam.lw + 30 || a[1] > cam.lh + 30) continue; W3D.at(x, o.base); lightsNow([[x, o.base - 12, 26, '190,80,255', .55 * pk, x]], t); }
      const a = PQ.s >= 5 && P[CAY].from(394, 912); if (a) { W3D.at(a[0], a[1]); lightsNow([[a[0], a[1] - 4, 40, '190,80,255', .7 * pk, 5]], t); } }
    if (K && K.ph === 'A' && JW.cracks) for (const c of JW.cracks) if (c.n > 2 && c.n < c.P.length) { const x = c.P[c.n - 2], y = c.P[c.n - 1]; W3D.at(x, y); lightsNow([[x, y, 9, '220,150,255', .7, c.at * 9]], t); }
    W3D.at(WL.me.x, WL.me.y); }
  /* over the scene: the island in purple, the ring, the stone on its way, what is remembered */
  function over(m, K, dt, t) { const pk = jwPurple(); W3D.whole(); if (K) beam(K, t); if (pk > 0) { W3D.whole(); lx.globalAlpha = .3 * pk; lx.fillStyle = '#5a1ab8'; lx.fillRect(0, 0, cam.lw, cam.lh); lx.globalAlpha = 1; }
    if (JW.item) { atRock(); if (JW.float) { const F = JW.float, k = ease(Math.min(1, F.t / JW_T.float)), H = JW.hole; F.from = byRock(...hand(m)); lightsNow([[lerp(F.from[0], H[0], k), lerp(F.from[1], H[1], k) - Math.sin(k * Math.PI) * 14, 14, '200,120,255', .6, 52]], t); jwStoneDraw(t); }
      if (JW.ring && JW.M) { const L = []; for (let i = 0; i < 4; i++) { const [x, y, a] = jwMedAt(i, t), hot = JW.ring.hov === i || JW.ring.pick && JW.ring.pick.i === i; if (a > .05) L.push([x, y, hot ? 24 : 19, '170,100,255', (hot ? .55 : .32) * a, 60 + i]); } lightsNow(L, t); } jwRingDraw(dt, t); }
    W3D.whole(); if (K && K.ph === 'D') jwKeepDraw(dt, t); jwGlimpseDraw(dt, t, glimpse); W3D.at(m.x, m.y); }
  const hand = m => { const H = in3(CAY).H, c = P[CAY].to(m.x, m.y), a = H.at(c[0], H.gy(c[0], c[1]), c[1]); return [Math.floor(a[0]), Math.floor(a[1]) - 38]; };
  /* a glimpse of another place: pictures taken of the 3D places themselves, by night (assets/pirate/glimpse-tall.png, three side by side; glimpse-wide.png, three under each other) */
  function glimpse(k, t, jx) { const tall = cam.lh > cam.lw, im = IMG['pq/glimpse-' + (tall ? 'tall' : 'wide')] || IMG['pq/glimpse-' + (tall ? 'wide' : 'tall')], i = ['ship', 'cove', 'crab'].indexOf(k); lx.fillStyle = '#0c0816'; lx.fillRect(0, 0, cam.lw, cam.lh); if (im) { const t3 = im.width > im.height, w = t3 ? im.width / 3 : im.width, h = t3 ? im.height : im.height / 3, z = Math.ceil(Math.max(cam.lw / w, cam.lh / h)); lx.drawImage(im, t3 ? i * w : 0, t3 ? 0 : i * h, w, h, Math.round((cam.lw - w * z) / 2) + jx, Math.round((cam.lh - h * z) / 2), w * z, h * z); } lx.fillStyle = 'rgba(70,20,120,.28)'; lx.fillRect(0, 0, cam.lw, cam.lh); }

  /* ---------- the film: the 3D sea with Rot Island in it, made ready while the ring is up ---------- */
  const NIGHT = .985, FL = {on: 0, me: null, wait: 0, t: 0, warm: 0, iv: 0};
  const seaF = () => { const f = W3D.F[SEA_P.t]; return f && f.ok && f.H.sea && f.H.sea.kinds ? f : null; };
  function prep() { const g = 'glimpse-' + (LAND ? 'wide' : 'tall'); if (!IMG['pq/' + g]) load('pq/' + g, 'assets/pirate/' + g + '.png').catch(() => {}); if (FL.iv) return; FL.warm = 0; FL.t0 = NOW(); W3D.ready(SEA);
    FL.iv = setInterval(() => { try { const m = WL.me, live = m && m.loc === CAY && !WL.fading && scene === scenes.town && (JW.ring || JW.float || JW.gl || JW.cut && (/[AB]/.test(JW.cut.ph) || FL.warm < 2 && JW.cut.ph === 'C')); if (!live || FL.on) { clearInterval(FL.iv); FL.iv = 0; return; } step(); } catch (e) { console.warn('film', e); } }, 90); }
  /* one bit of it: the sea's own page, then the island, then its night picture */
  function step() { const f = W3D.F[SEA_P.t]; if (!f) return; f.used = NOW(); if (!seaF() || !window.rotSpot || !rotSpot('blight')) return; const q = f.H.sea; if (q.busy) return; if (!q.is('searot')) { q.swap('searot'); FL.warm = 0; return; }
    if (FL.warm >= 2) return; const H = f.H, B = rotSpot('crater'), g = SEA3F.to(B[0], B[1]); H.time(NIGHT); if (!FL.warm) { FL.warm = 1; FL.n = 0; H.look = null; H.put(g[0], g[1]); H.me.cy = 60; H.snap(); } H.hurry(6); H.tick(NOW()); H.hurry(0); if (H.full && ++FL.n > 2) FL.warm = 2; }
  /* (the beam flies on over the sea until it is there; after nine seconds the old flat film instead) */
  function ready(dt) { const f = seaF(); if (f && FL.warm >= 1 && f.H.sea.is('searot') && !f.H.sea.busy) { FL.wait = 0; return true; } if (!FL.iv) prep(); if ((FL.wait += dt) > 9) { FL.wait = 0; JW.no3 = true; JW.rotP = null; jwRot(); jwShipPrep(); return true; } return false; }
  const rotH = (x, y, top) => { const q = SEA3F.to(x, y); return W3D.F[SEA_P.t].H.gy(q[0], q[1], top || 40); };
  /* for the length of one picture the game's one is at sea, by his island, and it is night */
  function film(K, dt, t) { const f = seaF(), flat = () => { FL.wait = 0; JW.no3 = true; JW.rotP = null; jwRot(); jwShipPrep(); };
    /* the sea's page is not there (thrown out to make room, or never asked for): the film stands still in the dark and fetches it; it used to run on, black */
    if (!f || !f.H.sea.is('searot') || f.H.sea.busy || FL.warm < 1) { K.t = Math.max(0, K.t - dt); if (!FL.iv) prep(); amView(0, 0); W3D.on = false; lx.fillStyle = K.ph === 'B' ? '#e8d0ff' : '#05030a'; lx.fillRect(0, 0, cam.lw, cam.lh); if ((FL.wait += dt) > 9) flat(); return true; }
    const me0 = WL.me, gc = gameClock, gy0 = SEA_P.gy, ab = W3D.aboard, D = rotSpot('dock'), S3 = SEA3F.S3; let ok = false;
    const M = FL.me || (FL.me = Object.create(me0, {}));  for (const [k, v] of Object.entries({loc: SEA, x: D[0], y: D[1], path: [], walk: false, seat: null})) Object.defineProperty(M, k, {value: v, writable: true, configurable: true, enumerable: true});
    FL.on = 1; WL.me = M; W3D.aboard = true; SEA_P.gy = (x, y) => rotH(x, y); gameClock = () => ({...gc(), f: NIGHT}); S3.at = [D[0], D[1]]; S3.last = NOW(); S3.zoom = 0; S3.sx = S3.sy = 0;
    try { ok = K.ph === 'B' ? overSea(K, dt, t) : reveal(K, dt, t); if (!ok) { K.t = Math.max(0, K.t - dt); W3D.on = false; amView(0, 0); lx.fillStyle = K.ph === 'B' ? '#e8d0ff' : '#05030a'; lx.fillRect(0, 0, cam.lw, cam.lh); if ((FL.wait += dt) > 9) { FL.wait = 0; JW.no3 = true; JW.rotP = null; jwRot(); jwShipPrep(); } } else FL.wait = 0; }
    finally { WL.me = me0; W3D.aboard = ab; SEA_P.gy = gy0; gameClock = gc; S3.look = null; S3.cur.clear(); S3.next.clear(); S3.at = null; FL.on = 0; if (f.H) f.H.look = null; } return true; }
  const b0 = (x, y) => { const v = seaF().H.at(...(([a, b]) => [a, 0, b])(SEA3F.to(x, y))), w = seaF().H.at(...(([a, b]) => [a, 0, b])(SEA3F.to(x, y - 1000))); return (w[1] - v[1]) * (y / 1000); };   // (how far the picture has run, for the fog that hangs over it)
  const shoot = (x, y, h) => { SEA3F.S3.look = [x, y, h]; return W3D.take(SEA_IMG, WL.me.x, WL.me.y); }, wash = (c, a) => { if (a > 0) { lx.globalAlpha = a; lx.fillStyle = c; lx.fillRect(0, 0, cam.lw, cam.lh); lx.globalAlpha = 1; } };
  /* B: north over the open water after the beam, into the fog, and down into his crater */
  function overSea(K, dt, t) { const T = K.t, C = rotSpot('crater'), k = T < 3.3 ? T / 3.3 * .8 : .8 + .2 * Math.sin(Math.min(1, (T - 3.3) / 1.1) * Math.PI / 2), cx = C[0] - 30 + 30 * k, cy = lerp(C[1] + 1150, C[1] + 40, k); if (!shoot(cx, cy, lerp(10, 60, ramp(k, .75, 1)))) return false; W3D.whole();
    const h = rotH(C[0], C[1], 200), c = SEA3F.scr(C[0], C[1], h), dn = ease(ramp(T, 3, 4.2)), hx = lerp(cam.lw / 2 + 8, c[0], dn), hy = lerp(cam.lh * .3, c[1], dn), a = SEA3F.scr(cx, cy, 10), b = SEA3F.scr(cx, cy + 64, 10), n = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, vx = (b[0] - a[0]) / n, vy = (b[1] - a[1]) / n;
    wash('#0a0620', .22); if (!FL.fog && typeof rtMistSpr === 'function') FL.fog = JW_FOG.concat(JW_FOG.map(q => ({y: q.y + 170, w: q.w, ph: q.ph + 2.3, v: -q.v}))).map((q, i) => ({...q, img: rtMistSpr(80 + q.w % 70, 16 + i * 5 % 14, i * 1.7 + 1)}));
    for (const q of FL.fog || []) { const hh = cam.lh + 60, W0 = cam.lw + 180, y = ((q.y * hh / 500 - b0(cx, cy) * .5) % hh + hh) % hh - 30, x = ((q.ph * 61 + T * q.v * 1.6) % W0 + W0) % W0 - 90; lx.globalAlpha = Math.min(.9, .25 + .2 * T) * (.7 + .3 * Math.sin(T + q.ph)); lx.drawImage(q.img, Math.round(x) - (q.img.width >> 1), Math.round(y)); } lx.globalAlpha = 1;
    if (T < 4.25) { lx.fillStyle = '#9a4cf0'; for (let i = 1; i < 26; i++) { const q = i / 26, l = 70 * q * (1 - dn * .6); lx.globalAlpha = (1 - q) * .8; lx.fillRect(Math.round(hx + vx * l * (1 - dn) + 4 * Math.sin(q * 3)) - 1, Math.round(hy + vy * l * (1 - dn) - l * dn), 3, 3); } lx.globalAlpha = 1; lx.fillStyle = '#ffffff'; lx.fillRect(Math.round(hx) - 2, Math.round(hy) - 2, 5, 5); lightsNow([[hx, hy, 22, '190,100,255', .8, 1], [hx, hy, 8, '255,240,255', .8, 2]], t); }
    else lightsNow([[c[0], c[1], Math.max(1, Math.round(60 * (1 - ramp(T, 4.2, 4.6)))), '190,90,255', .8, 3]], t);
    if (T > 4.15 && !K.landed) { K.landed = true; sfx('jw_land'); } jwVision(t, Math.min(1, T / .8)); wash(T < 1 ? '#e8d0ff' : '#05030a', T < .5 ? 1 - T / .5 : T > 4.15 ? Math.min(1, (T - 4.15) / .45) : 0); return true; }
  /* C: down off the crater to the end of his dock */
  function crows3(K, B) { const I = rtBox(), r0 = ROT.I, L = []; ROT.I = I; try { L.push(...(window.ROT3 && ROT3.perches() || [])); } catch (e) { console.warn(e); } finally { ROT.I = r0; }
    for (const [x, y] of [[362, 399], [398, 361], [361, 361]]) { let b = null; for (let j = -5; j <= 5; j++) for (let i = -5; i <= 5; i++) { const h = rotH(I.x + x + i, I.y + y + j, 60); if (!b || h > b.h) b = {x: I.x + x + i + .5, y: I.y + y + j + .5, h, dock: 1}; } if (b.h > 14) L.push(b); }
    const near = q => Math.hypot(q.x - B[0], q.y - B[1]) - (q.dock ? 1e3 : 0); return L.filter(q => near(q) < 300).sort((a, b) => near(a) - near(b)).slice(0, 6).map(q => ({x: q.x, y: q.y, z: q.h, st: 'sit', f: Math.random() < .5, t: Math.random() * 3, peck: 0})).concat([0, 1].map(i => ({st: 'circ', a: i * 3.1, r: 46 + i * 22, cx: B[0] - 16, cy: B[1] + 50, z: 70 + i * 14, f: false, t: 0}))); }
  function crowStep(c, K, T, dt, B) { c.t += dt; if (c.st === 'sit') { c.peck = Math.max(0, c.peck - dt); if (c.t > 2 && Math.random() < dt * .4) { c.peck = .35; c.t = 0; if (Math.random() < .3) c.f = !c.f; } } else if (c.st === 'fly') { c.x += c.vx * dt; c.y += c.vy * dt; c.z += 46 * dt; } else { c.a += dt * .55; c.x = c.cx + Math.cos(c.a) * c.r; c.y = c.cy + Math.sin(c.a) * c.r; c.f = -Math.sin(c.a) < 0; } }
  function reveal(K, dt, t) { const T = K.t, Bp = rotSpot('blight'), bx = Bp[0] + 2, by = Bp[1], Cr = rotSpot('crater'), I = rtBox(), hd = rotH(bx, by), c = Math.cos(seaF().H.tilt);
    if (!K.c0) { K.crows = []; K.mist = []; const R0 = JW.R; JW.R = {I, perch: []}; try { jwRevealInit(K); } finally { JW.R = R0; } K.crows = crows3(K, Bp); }
    const g = ease(ramp(T, .3, 7.2)); let cx = lerp(Cr[0] + 8, bx + 8, g) + Math.sin(T * .23) * 2.5 * g, cy = lerp(Cr[1] + 30, by, g), ch = lerp(60, hd + (LAND ? 2 : 20) / c - 6 * ease(ramp(T, 7.2, 34)), g) + Math.sin(T * .31) * 1.5 * g; const sh = T >= JW_TF.monster && T < JW_TF.monster + .8 ? 2.4 * (1 - (T - JW_TF.monster) / .8) : 0;
    SEA3F.S3.sx = (Math.random() * 2 - 1) * sh; SEA3F.S3.sy = (Math.random() * 2 - 1) * sh * .6; if (JW.ship) { SEA3F.S3.cur.clear(); SEA3F.S3.cur.set(JW.ship, 1); } if (!shoot(cx, cy, ch)) return false;
    const out = [], cold = jwDock(out, K, T, dt, bx, by, t), lamp = K.lamp; if (JW.ship) seaBoatObjs(out, JW.ship, t, null, 0);
    if (lamp > 0) { W3D.at(bx + 13, by - 9); lightsNow([[bx + 13, by - 16, 18, '255,150,60', (.5 + .1 * Math.sin(t / 90)) * lamp, 3], [bx + 13, by - 9, 34, '255,120,50', .18 * lamp, 4]], t); }
    drawScene([], null, null, out); W3D.at(bx, by); const L = [];
    if (T >= JW_TF.lit) { const e = bx + 4.5, ey = by - 21.5 - (T >= JW_TF.monster ? 3 : 0), p = .7 + .3 * Math.sin(t / 260), on = Math.min(1, (T - JW_TF.lit) / .35); L.push([e, ey, 8 + (T >= JW_TF.monster ? 4 : 0), '200,110,255', .72 * p * on, 4], [e, ey, 3, '255,240,255', .8 * on, 5]); }
    if (K.beatK > 0 && T >= JW_TF.ink1) L.push([bx + 3, by - 12, 18, '140,50,220', .24 * K.beatK, 9]); lightsNow(L, t); W3D.whole();
    if (T >= JW_TF.front + .25 && !K.cawed) { K.cawed = true; sfx('jw_caws'); for (const q of K.crows) if (q.st === 'sit') { const a = Math.atan2(q.y - by, q.x - bx) + (Math.random() - .5) * .8; q.st = 'fly'; q.t = 0; q.vx = Math.cos(a) * 75; q.vy = Math.sin(a) * 60 - 18; const p0 = SEA3F.scr(q.x, q.y, q.z), p1 = SEA3F.scr(q.x + q.vx, q.y + q.vy, q.z); q.f = p1[0] < p0[0]; } }
    for (const q of K.mist) { q.x += q.v * dt; if (q.x > I.x + I.w + 30) q.x = I.x + 60 - q.img.width; const p = SEA3F.scr(q.x + q.img.width / 2, q.y, 22 + Math.sin(T * .3 + q.ph) * 3), x = Math.round(p[0]) - (q.img.width >> 1), y = Math.round(p[1]); if (x > cam.lw || x < -140 || y < -30 || y > cam.lh) continue; lx.globalAlpha = q.a * (.75 + .25 * Math.sin(T * .4 + q.ph)); lx.drawImage(q.img, x, y); } lx.globalAlpha = 1;
    if (typeof RT_CROW !== 'undefined') for (const q of K.crows) { crowStep(q, K, T, dt, Bp); const p = SEA3F.scr(q.x, q.y, q.z), x = Math.round(p[0]), y = Math.round(p[1]); if (x < -12 || y < -4 || x > cam.lw + 12 || y > cam.lh + 12) continue; const fr = q.st !== 'sit' ? Math.floor(t / 110 + (q.r || 0)) % 2 ? RT_CROW.up : RT_CROW.dn : q.peck > 0 ? RT_CROW.peck : RT_CROW.sit, im = jwMoonlit(q.f ? rtFlip(fr) : fr); lx.drawImage(im, x - (im.width >> 1), y - im.height + 1); }
    wash(`rgb(${Math.round(90 - 40 * cold)},${Math.round(30 - 10 * cold)},${Math.round(150 - 20 * cold)})`, .08 + .16 * cold); jwVision(t, Math.min(1, T / 1.2)); jwRevealEnd(K, T, dt); return true; }
  Object.assign(window.jw3 = {}, {on: () => !!in3(CAY), CR: CRT, prep, ready, cracks, film, over, glow: jwGlow, hand: m => byRock(...hand(m)), FL,
    head: head3, finger: e => { const r = cv.getBoundingClientRect(); return byRock((e.clientX - r.left) * DPR / S, (e.clientY - r.top) * DPR / S); }});

  /* ================= THE CRAB KING'S ARENA ================= crab.js runs the fight and draws the King; where the flat picture had a squash it asks here instead.
     The floor lies flat at 20, the ring of water at 10, so a spot of it is one sum away from its dot on the screen (aim, dot) */
  const PIT = CRAB, FLO = 20, [MX3, MY3] = C_MID, A = {x: 0, y: 0, A: 1, B: 0, C: 0, D: 1, U: 1, s: .52}; let kh = FLO, up3 = 24;
  const pen3 = () => { const H = W3D.cur.H, p = P[PIT].to(MX3, MY3), at = (x, h, z) => H.at(p[0] + x, h, p[1] + z), o = at(0, FLO, 0), a = at(256, FLO, 0), c = at(0, FLO, 256), u = at(0, FLO + 64, 0);
    A.A = (a[0] - o[0]) / 256; A.B = (a[1] - o[1]) / 256; A.C = (c[0] - o[0]) / 256; A.D = (c[1] - o[1]) / 256; A.U = (o[1] - u[1]) / 64; A.s = Math.sin(H.tilt); W3D.at(MX3, MY3, FLO); A.x = X(MX3); A.y = Y(MY3); };
  const dot = (x, y, up) => { const u = x - MX3, v = y - MY3; return [A.x + Math.round(u * A.A + v * A.C), A.y + Math.round(u * A.B + v * A.D - (up || 0) * A.U)]; };
  const clear = (x, y, h) => { const q = P[PIT].to(x, y); return !W3D.cur.H.hide(q[0], h || FLO + 1, q[1], 1, 1, 0, 0); };   // nothing stands in front of this spot of the floor
  const mark = (x, y, w, h) => { if (!clear(x, y)) return; const q = dot(x, y); lx.fillRect(q[0], q[1], w || 1, h || 1); };
  const hoop = (x, y, r, n, col, ph) => { lx.fillStyle = col; for (let i = 0; i < n; i++) { const a = (i + ph) / n * cTAU; mark(x + Math.cos(a) * r, y + Math.sin(a) * r, 2, 1); } };
  const dim = (x, y, r, a) => { const q = dot(x, y); shadow(q[0], q[1], r, r * A.s, a); };
  const shine = (x, y, up, L) => { W3D.at(x, y, FLO + up); lightsNow(L.map(g => [x, y, ...g]), NOW()); };   // a glow on the floor, before anybody is drawn: people are always in front of it
  window.crab3 = {on: () => !!in3(PIT) && !!WL.me && WL.me.loc === PIT, pen: pen3, open: (x, y) => [[-8, 2], [8, 2], [-6, 10], [6, 10], [0, 14]].every(([d, h]) => clear(x + d, y, FLO + h)),
    pic: K => ((Math.round((kQa(K) - in3(PIT).H.yaw) / cTAU * CNA) % CNA) + CNA) % CNA,
    /* before he moves: his 8 ways are counted from the camera, but never while a blow is on its way. Nobody down here may be lost in the dark */
    turn(K, m) { if (!/slam|sweep|volley|charge|stun|skid/.test(K.st)) K.y0 = in3(PIT).H.yaw; m.dk3 = 1.75; const c = P[PIT].to(K.x, K.y), g = Math.max(6.5, in3(PIT).H.gy(c[0], c[1])); kh += clamp(g - kh, -.8, .8); },
    look(x, y, K, G) { const k = G ? 0 : KC.ph === 'intro' ? .5 : .36; up3 = G ? 8 : KC.ph === 'intro' ? (LAND ? 8 : -4) : LAND ? 30 : 22; return [lerp(x, K.x, k), lerp(y, K.y, k)]; },
    speck(im, x, y, z) { const q = dot(x, y, z); lx.drawImage(im, q[0] - (im.width >> 1), q[1] - (im.height >> 1)); },
    /* on the floor, under everyone: the cracks, the glows, and every warning just as wide and as long as the blow that follows */
    ground(t, K, ph) { pen3(); const I = KC.intro;
      if (I) { const fading = KC.ph !== 'intro', n = fading ? I.px.length : Math.floor(I.px.length * (I.open || 0)); if (fading) { I.fade = (I.fade || 1) - .0016; if (I.fade <= 0) KC.intro = null; }
        if (n && KC.intro) { const hot = !fading && K.sub < 3, D = []; for (let i = 0; i < n; i++) D.push(dot(I.px[i][0], I.px[i][1])); lx.globalAlpha = fading ? I.fade : 1; lx.fillStyle = '#0a0612'; for (const q of D) lx.fillRect(q[0] - 1, q[1], 3, 1); lx.fillStyle = hot ? Math.floor(t / 90) % 2 ? '#e0a8ff' : '#b45cff' : '#3a2a52'; for (const q of D) lx.fillRect(q[0], q[1], 1, 1); lx.globalAlpha = 1; }
        if (!fading && K.sub >= 2) dim(K.x, K.y, K.sub === 2 ? 60 : 50, .6);
        if (!fading && K.sub <= 2) { const g = K.sub === 2 ? 1 - ramp(K.t, 0, .85) * .6 : I.glow || 0; if (g > .02) { shine(K.x, K.y, 0, [[Math.round(18 + 46 * g), '190,90,255', .2 + .5 * g, 40], [Math.round(8 + 12 * g), '240,200,255', .3 * g, 41]]); pen3(); } } }
      for (const c of KC.cracks) { if (c.t > 14) continue; lx.globalAlpha = c.t > 11 ? (14 - c.t) / 3 : 1; const q = dot(c.x, c.y); lx.drawImage(CSP.crack, q[0] - 7, q[1] - 4); } lx.globalAlpha = 1;
      if (K.st === 'slam' && K.spot && K.sub === 0) { const T = CR.slamT[ph] * (K.combo === 2 ? .7 : 1), k = Math.min(1, K.t / T), locked = K.t >= T * CR.slamLock; dim(K.spot[0], K.spot[1], 5 + 12 * k, .3 + .32 * k); hoop(K.spot[0], K.spot[1], 18, 28, locked ? Math.floor(t / 70) % 2 ? '#ffffff' : '#ff5ae0' : '#b45cff', t / 90); }
      if (K.st === 'sweep' && K.sub === 0) { const T = CR.sweepT[ph] * (K.again === 2 ? .75 : 1), k = Math.min(1, K.t / T), a = K.a; lx.fillStyle = k > .6 && Math.floor(t / 70) % 2 ? '#ffffff' : '#c878ff';
        for (let i = 0; i <= 20 * k; i++) { const p = i / 20; K.a = K.a0 + K.side * .85 * p; const [e, tip] = sweepSeg(K, p); for (const q of [.5, .95, 1.42]) mark(e[0] + (tip[0] - e[0]) * q, e[1] + (tip[1] - e[1]) * q, 2, q > 1 ? 2 : 1); } K.a = a; }
      if (K.st === 'charge' && K.sub === 0) { const k = Math.min(1, K.t / CR.chargeT[ph]), a = kQa(K), vx = -Math.sin(a), vy = Math.cos(a); lx.fillStyle = k > .7 && Math.floor(t / 70) % 2 ? '#ffffff' : '#ff5ae0';
        for (let d = 40; d < 40 + 230 * k; d += 7) { const x = K.x + vx * d, y = K.y + vy * d; if (!kInside(x, y, -30)) break; for (const s of [-1, 1]) mark(x - vy * 38 * s, y + vx * 38 * s, 2, 1); } }
      for (const r of KC.rocks) { const k = Math.min(1, r.t / CR.rockFall); dim(r.x, r.y, 3 + 6 * k, .28 + .3 * k); hoop(r.x, r.y, 10, 14, '#ff9a4a', t / 110); }
      for (const o of KC.orbs) shine(o.x, o.y, 0, [[11, '150,220,255', .4, o.ph]]);
      if (KC.ph === 'win' && K.sub >= 1 && KC.t < 3.6) { const k = Math.sin(clamp((KC.t - .9) / 2.7, 0, 1) * Math.PI); shine(K.x, K.y, 22, [[Math.round(40 + 70 * k), '200,140,255', .75 * k, 12], [Math.round(22 + 30 * k), '255,230,255', .6 * k, 13]]); }
      const G = KC.jewel; if (G && !G.got) shine(G.x, G.y, 6 + G.z / A.U, [[20, '220,130,255', .5, 20], [8, '255,240,255', .5, 21]]); },
    /* half in the floor or in the water: where he is cut off, and what lies round that edge */
    mouth(K, x0, y0, w) { const cx = X(K.x), cy = Y(K.y); for (let i = 0; i < w; i++) { const u = (x0 + i - cx) / 66; lx.rect(x0 + i, y0 - 8, 1, Math.max(0, cy + (Math.abs(u) < 1 ? Math.round(27 * Math.sqrt(1 - u * u)) : 0) - y0 + 8)); } },
    rim(K, t) { const gr = KC.ph === 'intro', cx = X(K.x), cy = Y(K.y); for (let i = 0; i <= 26; i++) { const n = (i * 7919) % 13, a = i / 26 * Math.PI + (gr ? 0 : Math.sin(t / 300 + i) * .05), x = Math.round(cx + Math.cos(a) * 66), y = Math.round(cy + Math.sin(a) * 27); lx.fillStyle = gr ? (n % 3 ? '#1c1a2c' : '#4a4862') : (n % 3 ? '#e8fbff' : '#7fd0d8'); lx.fillRect(x - 1 - (n & 1), y - (gr ? n % 3 : Math.floor(t / 160 + n) % 2), 3 + (n & 1), gr ? 2 + n % 3 : 1); } },
    /* his eyes, his crown and the rot's sick pulse: on his own picture */
    eyes(K, t, sk) { if (sk > 40) return; const L = [], calm = (KC.ph === 'win' || KC.ph === 'done') && K.sub >= 2, col = calm ? '176,150,255' : '255,70,250';
      if (K.st !== 'stun' && !(KC.ph === 'intro' && sk > 4)) for (const p of kAt(K, 'eyes')) { const v = KC.ph === 'intro' && K.sub === 4 ? .25 + .2 * Math.sin(t / 70) : 0; L.push([p[0], p[1] + sk, Math.round(calm ? 9 : 11 + v * 12), col, calm ? .35 : .6 + v, p[0]]); }
      const c = kAt(K, 'crown'); L.push([c[0], c[1] + sk, 24, '180,100,255', .34, 9]); if (KC.stage > 0) L.push([K.x, K.y - 26 + sk, 30, '150,200,60', .1 + .08 * Math.sin(t / 240), 11]); lightsNow(L, t); },
    /* the ring of hot water: its bubbles and their steam, where nothing stands in front of them (the water itself is the 3D arena's) */
    water(dt) { if (!CW.ok) { crabWaterBuild(); if (!CW.ok) return; } pen3(); cwSpawn(dt); const lo = (10 - FLO), T = NOW();
      for (let i = CW.bub.length - 1; i >= 0; i--) { const b = CW.bub[i], Q = CW_T[b.k]; b.t += dt; if (b.t < 0) continue; while (b.f < Q.length && b.t > Q[b.f] * b.sp) { b.t -= Q[b.f] * b.sp; b.f++;
          if (b.f === Q.length - 2) { const n = b.k === 'b' ? 3 : Math.random() < .5 ? 1 : 0; for (let j = 0; j < n; j++) CW.st.push({x: b.x + cRnd(-2, 2), y: b.y, z: 1, t: 0, l: cRnd(.7, 1.4), sw: cRnd(0, 6), ok: b.ok}); } }
        if (b.f >= Q.length) { CW.bub.splice(i, 1); continue; } if (b.ok === undefined) { const q = P[PIT].to(b.x, b.y); b.ok = W3D.cur.H.gy(q[0], q[1]) < 10 && clear(b.x, b.y, 11); } if (!b.ok) continue; const im = CW_IMG[b.k][b.f], q = dot(b.x, b.y, lo); lx.drawImage(im, q[0] - (im.width >> 1), q[1] - (im.height >> 1)); }
      lx.fillStyle = '#dfe9ee'; for (let i = CW.st.length - 1; i >= 0; i--) { const s = CW.st[i]; s.t += dt; if (s.t > s.l) { CW.st.splice(i, 1); continue; } s.z += dt * 11; const u = s.t / s.l; if (!s.ok || u > .55 && Math.floor(s.t * 14) % 2) continue; const q = dot(s.x + Math.sin(s.t * 4 + s.sw) * 1.5, s.y, lo + s.z); lx.fillRect(q[0], q[1], 1, 1); if (u < .5) lx.fillRect(q[0] + (s.sw > 3 ? 1 : -1), q[1] - 1, 1, 1); } }};
  W3D.use(PIT, {t: 'crabpit', ...at2(144, 424), add: () => [[256, 312]], dusk: false, raw: true, floor: 0, spot: tapAt(PIT),
    gy: (x, y) => { const c = P[PIT].to(x, y), h = W3D.cur.H.gy(c[0], c[1]); return h < FLO && KC.ph === 'win' ? kh : h; },
    state: () => ({pil: [0, 1, 2, 3].map(i => { const p = KC.on && KC.pil[i]; return !p ? 1 : !p.up ? 0 : p.grow >= 1 ? 1 : Math.max(.01, Math.floor(p.grow * 3) / 3); })}),
    /* the whole of him has to fit: sideways the camera goes one step further off, as the flat fight did, and it never stands nearer than it does by itself */
    own: `window.PITZ=k=>{const w=ZB+Math.min(0,HOME.z)+k;if(ZOOM0===w)return;ZOOM0=w;setZoom(w-zoomAt());}`,
    before: f => { const w = f.el.contentWindow; if (w.PITZ) w.PITZ(LAND ? -1 : 0); f.H.me.cy = FLO + up3; },
    cam: () => KC.on && KC.cam ? KC.cam : null,
    shake: () => { const s = KC.shake > 0 ? KC.shake * 7 : 0, t = NOW(), b = window.bossFx && bossFx.shake3 && bossFx.shake3(); return s || b ? [Math.round(Math.sin(t * .09) * s) + (b ? b[0] : 0), Math.round(Math.cos(t * .12) * s * .7) + (b ? b[1] : 0)] : null; },
    /* a finger on his stuck claw, or on him while he is stunned, is a finger on that spot of the floor */
    folk: () => { const v = KC.on && !KC.lock && crabVuln(); return v ? [[v.x, v.y, [v.x, v.y], v.claw ? [-26, -46, 26, 14] : [-60, -96, 60, 24]]] : []; }});
  { const co = crabOut; crabOut = function () { if (WL.me && KC.on) WL.me.dk3 = null; kh = FLO; return co.apply(this, arguments); }; }
})();
