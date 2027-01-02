/* ================= THE QUEST PLACES IN THE 3D WORLD (23 Dec 2026) ================= how it works: w3d.js
   The Forgotten Forest, the Hidden Temple and the throne hall, the bus stop, the midnight bus, the Graveyard, the crypt and the ossuary. Every rule, talk and film in them is still the
   game's own code; this file says where things lie in the 3D places, what those already have as blocks, and draws what used to be painted flat on the ground or over the whole screen. */
if (window.W3D) (() => {
  const P = W3D.places, ix = k => 100 + HALLS.findIndex(h => h.k === k), locOf = () => WL.me ? WL.me.loc : -1, NOWT = () => performance.now();
  const FOR3 = ix('forest'), HOL3 = ix('hollow'), THR3 = ix('throne'), BUS3 = ix('busin'), GRA3 = ix('grave'), CRY3 = ix('crypt'), OSS3 = ix('ossuary'), SOU3 = ix('south'), MY = new Set([FOR3, HOL3, THR3, BUS3, GRA3, CRY3, OSS3]);
  const on3 = l => { const p = P[l], f = p && W3D.F[p.t]; return f && f.ok ? f : null; }, is = (o, ...n) => n.some(i => IMG[i] && (o.img === IMG[i] || o.img === IMG[i].__sh));

  /* ---------- the pen: drawing on the 3D ground. pen(x, y) = start near this spot of the game's map; sp(x, y, up) = where a spot is, up = how high over the floor (h = that height itself) ---------- */
  let O = [0, 0]; const pen = (x, y) => { const p = W3D.at(x, y); O = [p[0] - Math.floor(p[0]), p[1] - Math.floor(p[1])]; return p; };
  const w3 = (x, y) => P[locOf()].to(x, y), s3 = (x, h, z) => { const a = W3D.cur.H.at(x, h, z); return [Math.round(a[0] - O[0]), Math.round(a[1] - O[1])]; };
  const sp = (x, y, up) => { const q = w3(x, y); return s3(q[0], W3D.cur.H.gy(q[0], q[1]) + (up || 0), q[1]); };
  const open3 = (x, h, z) => !W3D.cur.H.hide(x, h, z, 1, 1, 0, 0);
  const px3 = (c, x, y, w, h) => { lx.fillStyle = c; lx.fillRect(x, y, w || 1, h || 1); };
  /* a picture seen straight down, laid on the floor. x, y = its middle */
  const LAID = new Map();
  function lay(key, img, x, y, o = {}) { const H = W3D.cur.H, q = w3(x, y), g = H.gy(q[0], q[1]) + (o.up || 0), a = H.at(q[0], g, q[1]), b = H.at(q[0] + 1, g, q[1]), c = H.at(q[0], g, q[1] + 1), A = b[0] - a[0], B = b[1] - a[1], C = c[0] - a[0], D = c[1] - a[1], w = img.width, h = img.height;
    const l = o.glow ? [1, 1, 1] : H.light(q[0], g, q[1]), k = [A.toFixed(3), B.toFixed(3), C.toFixed(3), D.toFixed(3), l.map(v => Math.round(v * 24)).join()].join('|'); let e = LAID.get(key);
    if (!e || e.k !== k || e.img !== img) { const W2 = Math.ceil(Math.abs(A) * w + Math.abs(C) * h) + 4, H2 = Math.ceil(Math.abs(B) * w + Math.abs(D) * h) + 4, cv_ = mk(W2, H2), g2 = cv_.getContext('2d'); g2.imageSmoothingEnabled = false; g2.setTransform(A, B, C, D, W2 / 2 - (A * w + C * h) / 2, H2 / 2 - (B * w + D * h) / 2); g2.drawImage(img, 0, 0);
      if (!o.glow) { g2.setTransform(1, 0, 0, 1, 0, 0); const c2 = mk(W2, H2), g3 = c2.getContext('2d'); g3.drawImage(cv_, 0, 0); g3.globalCompositeOperation = 'multiply'; g3.fillStyle = `rgb(${l.map(v => Math.round(clamp(v, 0, 1) * 255))})`; g3.fillRect(0, 0, W2, H2); g3.globalCompositeOperation = 'destination-in'; g3.drawImage(cv_, 0, 0); e = {k, img, c: c2}; } else e = {k, img, c: cv_}; LAID.set(key, e); if (LAID.size > 80) LAID.delete(LAID.keys().next().value); }
    W3D.at(x, y); if (o.a != null) lx.globalAlpha = o.a; lx.drawImage(e.c, X(x) - (e.c.width >> 1), Y(y) - (e.c.height >> 1)); lx.globalAlpha = 1; }

  /* ---------- the glows of these places are laid on the floor and the walls first, so people are always in front of them (his rule). The 3D places have lights of their own: glow(l) says which of the game's are still wanted, with its foot on the floor and how high it hangs: [x, y, r, colour, a, seed, up] ---------- */
  const GL = {l: null, L: [], t: 0};
  { const li = lights; lights = function (list, t, mask) { if (window.W3D && W3D.on && MY.has(locOf())) { GL.l = locOf(); GL.L = list.slice(); GL.t = t; return; } return li.apply(this, arguments); }; }
  { const vi = vignette; vignette = function () { if (W3D.on && MY.has(locOf())) return; return vi.apply(this, arguments); }; }
  const glows = l => { if (GL.l !== l) return; const f = P[l].glow; for (const g of GL.L) { const q = f ? f(g) : g; if (!q) continue; pen(q[0], q[1]); if (q[6]) { const [a, b] = sp(q[0], q[1], q[6]); lightsNow([[q[0] + a - X(q[0]), q[1] + b - Y(q[1]), q[2], q[3], q[4], q[5]]], GL.t); } else lightsNow([q], GL.t); } };

  /* ---------- every picture: the things without a picture of their own get their real place (w3b: [x, y, wide, high]), and two things with the same picture are told apart ---------- */
  const IDS = new WeakMap(); let idn = 0; const idOf = im => { let i = IDS.get(im); if (!i) IDS.set(im, i = ++idn); return i; };
  { const sc = W3D.scene; W3D.scene = function (people, objs) { const l = locOf(), p = P[l], t = NOWT(), seen = new Map(), L = []; if (MY.has(l)) glows(l); if (p.pre) p.pre(t, people);
      const over = []; for (let o of objs || []) { if (!o || !o.img) continue; if (o.x === -99 && o.base === 1e9) { over.push(o); continue; } if (p.obj) { o = p.obj(o, t); if (!o) continue; } if (o.w3g) { lay(o.w3k || 'g' + idOf(o.img) + '|' + o.x + '|' + o.y, o.img, o.x + o.img.width / 2, o.y + o.img.height / 2, {a: o.alpha}); continue; }
        if (o.w3b) o = {...o, x: o.w3b[0], y: o.w3b[1], w: o.w3b[2], h: o.w3b[3]};
        if (!o.w3k) { const n = (seen.get(o.img) || 0) + 1; seen.set(o.img, n); if (n > 1 || o.w3b) o = {...o, w3k: idOf(o.img) + '#' + n}; } L.push(o); }
      if (p.more) L.push(...p.more(t)); const R = sc.call(this, people, L); if (R && R.delete) for (const q of people || []) if (q.alpha === 0) R.delete(q);   /* nobody to see (you as a flying letter): no name either */
      if (p.post) p.post(t, R); for (const o of over) { W3D.whole(); o.after(); } if (WL.me) W3D.at(WL.me.x, WL.me.y); return R; }; }

  /* ---------- the camera of a film: cam(m) = [x, y] on the game's map (a third value: another number = a cut), or nothing for you. shake: quake(how hard) = the picture shakes (w3d.js moves it) ---------- */
  const quake = f => () => { const a = f(); return a > 0 ? [(Math.random() - .5) * a * 2, (Math.random() - .5) * a * 2] : null; };
  const shot = () => { const m = WL.me, l = locOf(), p = P[l], f = on3(l); if (!m || !f || !(p.cam || p.state)) return; const H = f.H, c = p.cam ? p.cam(m) : null;
    H.look = c ? p.to(c[0], c[1]) : null; if (f.cut !== (c ? c[2] : undefined)) { const first = f.cut === undefined && !(c && c[2]); f.cut = c ? c[2] : undefined; if (!first) { H.put(...p.to(m.x, m.y)); H.snap(); } }
    if (p.state) { const s = p.state(), k = JSON.stringify(s); if (f.st !== k) { f.st = k; const w = f.el.contentWindow; if (p.own && !f.own) { f.own = 1; w.eval(p.own); } const g = w.eval('HERE_.game'); if (g) g(s); f.g = f.dl = null; } } };
  { const tk = W3D.take; W3D.take = function () { try { shot(); } catch (e) { console.warn('w3 shot', e); } return tk.apply(this, arguments); }; }
  /* a flat patch of light or paint on the floor, drawn small and put on in one go, hidden behind what stands in front of it. x, z, h = the spot at its far edge; draw(g, at) with at(x, z, h) = a spot in it */
  const SHT = new Map();
  function sheet(key, x, h, z, w, hh, ax, ay, draw) { const H = W3D.cur.H, p = H.at(x, h, z), ox = Math.floor(p[0]) - ax, oy = Math.floor(p[1]) - ay; let e = SHT.get(key); if (!e) SHT.set(key, e = {c: mk(w, hh), m: null, k: ''});
    const k = [H.yaw.toFixed(3), H.tilt.toFixed(3), x, z].join('|'); if (e.k !== k) { e.k = k; const m = H.hide(x, h, z, w, hh, ax, ay); e.m = null; if (m) { e.m = mk(w, hh); const g = e.m.getContext('2d'), id = g.createImageData(w, hh); for (let i = 0; i < m.length; i++) if (m[i]) id.data[i * 4 + 3] = 255; g.putImageData(id, 0, 0); } }
    const g = e.c.getContext('2d'); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, w, hh); draw(g, (X_, Z_, h_) => { const a = H.at(X_, h_ == null ? h : h_, Z_); return [a[0] - p[0] + ax, a[1] - p[1] + ay]; });
    if (e.m) { g.globalCompositeOperation = 'destination-out'; g.drawImage(e.m, 0, 0); } const m = WL.me; W3D.at(m.x, m.y); const q = H.at(...(() => { const u = w3(m.x, m.y); return [u[0], H.gy(u[0], u[1]), u[1]]; })()); lx.drawImage(e.c, X(m.x) + Math.floor(p[0]) - Math.floor(q[0]) - ax, Y(m.y) + Math.floor(p[1]) - Math.floor(q[1]) - ay); }
  /* the town in 3D: can you get to this spot, is it dry and flat, and does nothing stand in front of it? null = the 3D town is not there (yet) */
  const free = (x, y) => { const f = on3(-1); if (!f) return null; const g = W3D.grid(-1, TGW, TGH, TG, MAPX); if (!g) return null; const H = f.H, q = P[-1].to(x, y), h = H.gy(q[0], q[1]), ok = (a, b) => !!g[Math.floor((y + b) / TG) * TGW + Math.floor((x + a + MAPX) / TG)];
    return h > 14 && h < 24 && ok(0, 0) && ok(-9, 0) && ok(9, 0) && ok(0, 9) && [[-8, 0], [8, 0], [0, 8]].every(([a, b]) => Math.abs(H.gy(q[0] + a, q[1] + b) - h) < 3) && [-8, 0, 8].every(a => [3, 14, 34].every(u => !H.hide(q[0] + a, h + u, q[1], 1, 1, 0, 0))); };
  window.W3Q = {pen, sp, s3, lay, open3, free, ground: (sx, sy) => { const h = W3D.cur.H.touch(sx, sy), q = P[locOf()].from(h[0], h[1]); return h[2] > 26 || !open3(h[0], h[2] + 12, h[1]) || !open3(h[0], h[2] + 34, h[1]) ? null : q; },   // the open ground under a spot of the screen (null: a roof, a tree, or somebody standing there would be behind something)
    scr: (x, y, up) => { const q = w3(x, y), H = W3D.cur.H, a = H.at(q[0], H.gy(q[0], q[1]) + (up || 0), q[1]); return [Math.round(a[0]), Math.round(a[1])]; }};   // scr: counted from the corner of the screen

  /* the stick walks on the 3D ground here (the walking comes between two pictures, when W3D.on is not set: index.html's own check misses it) */
  { const js = joyStep; joyStep = function (x, y, J, sp) { if (!W3D.on && WL.me && MY.has(WL.me.loc) && on3(WL.me.loc)) { const r = W3D.step(x, y, J, sp); if (r) return r; } return js.apply(this, arguments); }; }

  /* ================= OUTDOORS: the camera rides with the Postman's letter and drifts to whoever you haunt; Pip's little film cuts to the mine ================= */
  { let FPS = null; const ride = () => window.hntCam && hntCam() || window.dlvCam && dlvCam() || null;
    /* THE WAY INTO THE FORGOTTEN FOREST (28 Dec 2026, his ask: "make the walk into the forgotten forest look better"): the trees part once you carry the Moon Snips (island/gate.js). Here: the fireflies round it, a little mist
       on the ground, the light that breathes in the dark, and the swarm that goes in with you */
    /* the boulders' own: dust out of the crack while they grind apart, then the blue light that shows from far off that there is a way in */
    let rN = 0; const rocks3 = t => { if (typeof RKO !== 'object' || QUEST.s < 5) return; const m = WL.me, d0 = rockDoor(), d = [d0[0] + 5, d0[1]], R = Math.random, T = RKO.t; if (Math.hypot(m.x - d[0], m.y - d[1]) > 420 && T < 0) return; const o = rocksOpen() / 10, by = d[1] - 12;
      if (T >= RKOT.crack && T < RKOT.open + .2 && t > rN) { rN = t + 13; const s = R() < .5 ? -1 : 1, x = d[0] + s * (2 + o * 14 + R() * 4); P3.part(x, by + 8, 4 + R() * 52, {vx: s * R() * 10, vz: 10 + R() * 26, vy: -4 + R() * 12, g: 46, l: .7 + R() * .6, s: R() < .45 ? 2 : 1, c: P3.PAL.dust ? P3.PAL.dust[R() * P3.PAL.dust.length | 0] : [150, 146, 140]}); if (R() < .3) P3.part(x, by + 10, 2, {vx: s * 16, vz: 14, vy: 3, l: 1, s: 2, c: [168, 164, 156]}); }
      if (T >= RKOT.crack && T < RKOT.open + 1) { const a = Math.min(1, (T - RKOT.crack) * 2) * Math.min(1, RKOT.open + 1 - T); P3.vol('mist', d[0], by + 14, 6, 26, {d: [34, 9, 12, 0], c: [[120, 116, 108], [168, 164, 154], [206, 202, 192]], a: .75 * a, k: .5, key: 'rkd'}); }
      if (o > .15) P3.vol('mist', d[0], by - 6, 14, 24, {d: [13, 18, 14, 0], c: [[38, 96, 190], [80, 170, 240], [170, 232, 255]], a: (.5 + .1 * Math.sin(t * .0018)) * o, k: .5, key: 'rkg'});
      if (o > .15) { const g = T >= RKOT.open ? 1 + .8 * Math.max(0, 1 - (T - RKOT.open) / 1.2) : 1; P3.light(d[0], by, 24, 30 + 26 * o * g, 1, (.55 + .1 * Math.sin(t * .0018)) * o * Math.min(1.4, g)); P3.light(d[0], by + 22, 6, 34 * o, 1, .4 * o);
        if (R() < .05 * g * o) P3.part(d[0] + (R() - .5) * 26, by + 6 + R() * 12, 6 + R() * 30, {vx: (R() - .5) * 6, vz: 5 + R() * 8, vy: 4 + R() * 6, l: 1.8 + R(), s: R() < .3 ? 2 : 1, em: 1, c: [[122, 214, 255], [190, 240, 255], [90, 170, 255]][R() * 3 | 0]}); }
      if (T >= 0 && T >= RKOT.open && !RKO.pop) { RKO.pop = 1; P3.burst(d[0], by + 4, 26, 26, {c: [170, 226, 255], v: 46, up: 20, g: 0, l: .9, em: 1}); } else if (T < 0) RKO.pop = 0; };
    let gW = 0, gN = 0; W3D.use(-1, {cam: ride, state: () => ({gate: QUEST.s >= 2 ? 1 : 0}), pre: t => { const m = WL.me; if (QUEST.s < 2 || !m || Math.hypot(m.x + 52, m.y - 476) > 330) return; const R = Math.random, IC = [[122, 214, 255], [190, 240, 255], [90, 170, 255]];
      P3.light(-80, 460, 18, 38, 1, .5 + .12 * Math.sin(t * .0016)); P3.light(-46, 480, 8, 34, 1, .2 + .05 * Math.sin(t * .0021 + 2)); P3.vol('mist', -66, 468, 6, 30, {d: [24, 5, 16, 0], c: [[70, 120, 170], [120, 180, 214], [190, 226, 240]], a: .3, k: .5});
      if (t > gN) { gN = t + 150 + R() * 160; P3.part(-40 + (R() - .5) * 90, 486 + (R() - .5) * 74, 8 + R() * 44, {vx: (R() - .5) * 12, vy: 3 + R() * 6, vz: (R() - .5) * 10, l: 2.6 + R() * 1.6, s: R() < .3 ? 2 : 1, em: 1, c: IC[R() * 3 | 0]}); }
      const go = WL.fading && Math.hypot(m.x + 60, m.y - 472) < 60; if (go && !gW) { gW = 1; for (let i = 0; i < 22; i++) { const a = R() * 6.28; P3.part(-42 + Math.cos(a) * 16, 484 + Math.sin(a) * 20, 6 + R() * 34, {vx: -30 - R() * 24, vz: -16 - R() * 12 - Math.sin(a) * 14, vy: 6 + R() * 10, l: 1.2 + R() * .7, s: R() < .4 ? 2 : 1, em: 1, c: IC[R() * 3 | 0]}); } } else if (!WL.fading) gW = 0; }}); if (SOU3 != null) W3D.use(SOU3, {cam: () => typeof PK === 'object' && PK.t >= 0 && PK.cam ? [PK.cam[0], PK.cam[1], 1] : typeof RKO === 'object' && RKO.cam ? [RKO.cam[0], RKO.cam[1], 2] : ride(), shake: now => typeof RKO === 'object' && RKO.t >= 0 ? quake(rocksShake)() : WL.shake > 0 ? [Math.sin(now * .09) * 8 * WL.shake, 0] : null,
      /* the bloody footprints to the shack: each one on its own spot of the ground, darkened by the night, not on what stands in front of it */
      pre: t => { rocks3(t); const L = window.nxPrints && nxPrints(); if (!L) { FPS = null; return; } if (!FPS || FPS.L !== L) FPS = {L, on: L.map(q => { const c = w3(q[0], q[1]); return open3(c[0], W3D.cur.H.gy(c[0], c[1]) + 2, c[1]) && W3D.cur.H.gy(c[0], c[1]) < 26; })};
        const m = WL.me; L.forEach(([x, y, flat], i) => { if (!FPS.on[i] || Math.hypot(x - m.x, y - m.y) > 460) return; const c = w3(x, y), H = W3D.cur.H, l = H.light(c[0], H.gy(c[0], c[1]), c[1]), col = q => `rgb(${q.map((v, j) => Math.round(v * clamp(l[j], .72, 1)))})`; pen(x, y); const [a, b] = sp(x, y);
          px3(col(i % 5 === 3 ? [163, 24, 42] : [200, 32, 46]), a - 1, b - 1, flat ? 3 : 2, 2); px3(col([232, 64, 76]), flat ? a + 1 : a - 1, b - 1); if (i % 7 === 2) px3(col([200, 32, 46]), a + 2, b + 1); }); },
      /* (his ask, 26 Nov) a plain pile of boulders until you hold all four Keystones, then the cleft shows: the boulder on its left goes on across it, mirrored */
      state: () => ({open: typeof rocksOpen === 'function' ? rocksOpen() : QUEST.s < 5 ? 0 : 10}),
      own: `{let Q=null,F=null,at_=0;const init=()=>{Q=[];F=[];const g=(x,y,z)=>{const m=M[W[ci(x>>4,y>>4,z>>4)]];if(!m||!m.c)return null;const i=(y&15)<<8|(z&15)<<4|(x&15);return m.c[i]?[m.c[i],m.n&&typeof m.n!=='string'?m.n[i]:0]:null;},N=new Map();
        for(let y=16;y<74;y++)for(let x=646;x<674;x++)for(let z=314;z<358;z++){if(g(x,y,z))continue;const v=g(1293-x,y,z);if(!v)continue;const i=ci(x>>4,y>>4,z>>4);let m=N.get(i);if(!m){const o=M[W[i]];N.set(i,m={c:o&&o.c?Uint8Array.from(o.c):new Uint8Array(4096),n:o&&o.n&&typeof o.n!=='string'?Uint8Array.from(o.n):new Uint8Array(4096)});}const k=(y&15)<<8|(z&15)<<4|(x&15);m.c[k]=v[0];m.n[k]=v[1];F.push(x,y,z,v[0],v[1]);}
        for(const[i,m]of N){const id=model(null,{mat:'stone'});M[id].c=m.c;M[id].n=m.n;Q.push([i,W[i],id,M[W[i]]]);}};
      /* k = 0 shut, 10 open: the two halves slide away into the boulders either side of the crack */
      const part=k=>{at_=k;const by=new Map();for(const q of Q){const m=M[q[2]],o=q[3];if(o&&o.c)m.c.set(o.c);else m.c.fill(0);if(o&&o.n&&typeof o.n!=='string')m.n.set(o.n);by.set(q[0],m);}const d=Math.round(k*1.4);
        for(let i=0;i<F.length;i+=5){const x=F[i]+(F[i]<660?-d:d),y=F[i+1],z=F[i+2];if(x<646||x>673)continue;const m=by.get(ci(x>>4,y>>4,z>>4));if(!m)continue;const j=(y&15)<<8|(z&15)<<4|(x&15);if(!m.c[j]){m.c[j]=F[i+3];m.n[j]=F[i+4];}}};
      HERE_.game=s=>{if(!Q){if(s.open>9)return;init();}const ch=[],new_=at_!==s.open;if(s.open<10&&new_)part(s.open);for(const[i,a,b]of Q){const n=s.open<10?b:a;if(W[i]!==n){W[i]=n;ch.push([i,b]);}}const box=boxOf(Q.map(q=>[q[0],q[2]]));if(ch.length)V3.patch(box,()=>V3.touch(true));if(s.open<10&&new_&&!ch.length){V3.repaint(Q.map(q=>q[2]),box);}};}`}); }

  /* ================= THE FOREST ================= */
  W3D.use('forest', {glow: g => { const s = g[5], up = s > 59 ? 7 : s > 50 ? 14 : 6; return s >= 40 && s < 50 || s === 3 ? null : [g[0], g[1] + up, g[2], g[3], g[4], s, up]; },   /* (the moon in the pond and the old plaque's lights are the 3D forest's own business) */
    foot: o => { const i = F_MOSS.findIndex((q, i) => o.img === mossImg(i) && Math.abs(o.x + (o.img.width >> 1) - q[0]) < 3); return i < 0 ? null : [F_MOSS[i][0], F_MOSS[i][1]]; },
    obj: o => { if (o.w3g) { const cx = o.x + 8, cy = o.y + 8; pen(cx, cy); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + .2, [x, y] = sp(cx + Math.cos(a) * 7, cy + Math.sin(a) * 7); px3('#16245a', x - 1, y, 3, 2); px3(i % 2 ? '#a9c9f6' : '#7fa6e6', x - 1, y - 1, 2, 2); px3('#e6f2ff', x - 1, y - 1); } return null; }   // the rings of pale caps: each one stands on its own spot
      return o.w3b || o.img === ksImg('hearth-cracked') ? {...o, glow: true} : o; },   // a Keystone shines by itself
    skip: o => { for (let i = 0; i < 3; i++) if (o.img === mossImg(i)) return 'after'; return o.img === IMG['f/mural'] || F_PROPS.some(q => propImg(q) === o.img); },   // the moss is there in blocks: only its twinkle and its light are the game's
    /* the clump you have snipped is gone, in blocks too */
    state: () => ({cut: F_MOSS.map((q, i) => mossCut(i) ? 1 : 0), at: F_MOSS.map(q => [q[0], q[1] + 224])}),
    own: `{let gone=[];HERE_.game=s=>{const put=L=>V3.patch(boxOf(L),()=>V3.touch(false));for(const q of gone)W[q[0]]=q[1];if(gone.length)put(gone);gone=[];s.at.forEach((m,k)=>{if(!s.cut[k])return;for(let x=m[0]-14>>4;x<=m[0]+14>>4;x++)for(let z=m[1]-14>>4;z<=m[1]>>4;z++){const i=ci(x,1,z);if(W[i]&&!OBJ[i]){gone.push([i,W[i]]);W[i]=0;}}});if(gone.length)put(gone);};}`});

  /* ================= THE HIDDEN TEMPLE ================= */
  /* the temple and the altar are there in blocks (island/place-temple.js: it is told how far you are). Drawn here: the stones on their way to the altar, the light that runs from it to the doors, the beam */
  const sock = i => [208 + 176 + Math.floor(8.5 + i * 10.4), 36, 615];
  let LNS = null; const lines3 = () => { if (LNS) return LNS; const H = W3D.cur.H, walk = (P_, h) => { const o = []; for (let i = 1; i < P_.length; i++) { const [a, b] = P_[i - 1], [c, d] = P_[i], n = Math.max(1, Math.round(Math.hypot(c - a, d - b))); for (let k = 0; k < n; k++) { const x = a + (c - a) * k / n, z = b + (d - b) * k / n; o.push([x, H.gy(x, z) + .5, z]); } } return o; };
    const side = s => { const L = walk([[408 - s * 25, 616], [408 - s * 34, 616], [408 - s * 34, 589], [408 - s * 17, 589], [408 - s * 17, 541]]), g = L[L.length - 1][1]; for (let y = g; y < 71; y++) L.push([408 - s * 17, y, 540]); for (let x = 17; x > 0; x--) L.push([408 - s * x, 71, 540]); return L; };
    return LNS = [side(1), side(-1), walk([[408, 599], [408, 541]])]; };
  let SEE = null; const lineDraw = t => { const A = TPL.anim, open = tplOpen(); if (!open && !(A && A.t > TT.line)) return; const L = lines3(), H = W3D.cur.H, k = H.yaw.toFixed(3) + H.tilt.toFixed(3); if (!SEE || SEE.k !== k) SEE = {k, v: L.map(P_ => P_.map(q => open3(q[0], q[1] + 1, q[2] + 1)))};
    const n = open ? 1e9 : (A.t - TT.line) / TT.lineD * L[0].length, q = Math.floor(t / 260) % 2; pen(200, 215); L.forEach((P_, j) => { for (let i = 0; i < Math.min(P_.length, n); i++) if (SEE.v[j][i]) { const [x, y] = s3(...P_[i]); px3(!open && i > n - 5 ? '#ffffff' : (i + q * 3) % 6 < 3 ? '#6ee2ff' : '#b8f2ff', x, y, 2, 1); } }); };
  const beamDraw = t => { const A = TPL.anim; if (!A || A.t < TT.beam) return; const e = A.t - TT.beam, out = clamp(e / .45, 0, 1), fade = clamp((e - TT.hold) / 1, 0, 1), q = Math.floor(t / 110) % 2, H = W3D.cur.H, z1 = 578 + Math.round(out * 260);
    sheet('beam', 408, 16, 578, 460, 330, 200, 70, (g, at) => { for (const [col, hw0, grow] of [['#3f86e0', 14, .2], ['#8fd6ff', 10, .15], ['#e8fbff', 5, .09]]) { const cut = Math.round(fade * (hw0 + 8)), w0 = hw0 - cut, w1 = hw0 + (z1 - 578) * grow + q - cut; if (w1 <= 0) continue; const w_ = Math.max(0, w0), P_ = []; 
      for (let z = 541; z <= 578; z += 6) P_.push(at(408 - w_, z, H.gy(408, z))); P_.push(at(408 - w1, z1)); P_.push(at(408 + w1, z1)); for (let z = 578; z >= 541; z -= 6) P_.push(at(408 + w_, z, H.gy(408, z))); g.fillStyle = col; g.beginPath(); P_.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.fill(); } }); };
  const skyDraw = t => { const A = TPL.anim; if (!A || A.t < TT.beam) return; const e = A.t - TT.beam, fade = clamp((e - TT.hold) / 1, 0, 1), q = Math.floor(t / 110) % 2, h = Math.round(clamp(e / .3, 0, 1) * 190); pen(200, 215); const [x, y] = s3(408, 126, 533);
    for (const [col, hw] of [['#3f86e0', 4], ['#8fd6ff', 3], ['#e8fbff', 1]]) { const w = hw + q - Math.round(fade * 6); if (w > 0) px3(col, x - w, y - h, w * 2, h); } };
  function altarDraw() { const A = TPL.anim; pen(200, 215); if (A && A.t < TT.blaze) for (let i = 0; i < 4; i++) { const e = A.t - TT.stone - i * TT.gap; if (e < 0) continue; const [x, y] = s3(...sock(i)), q = e < .16 ? 3 : 1; px3(e < .16 ? '#ffffff' : '#b8f2ff', x - q, y - 1, q * 2 + 1, 2); if (e < .16) { px3('#ffffff', x, y - 5, 1, 9); px3('#ffffff', x - 5, y, 11, 1); } }
    if (A && A.t >= TT.blaze && A.t < TT.blaze + .5) { const e = (A.t - TT.blaze) / .5, r = 28 + e * 60; for (let i = 0; i < 120; i++) { const a = i / 120 * 6.283, [x, y] = s3(408 + Math.cos(a) * r, 17, 617 + Math.sin(a) * r); px3(e < .5 ? '#ffffff' : '#8fd6ff', x, y, 2, 1); } }
    const F = TPL.fly; if (F) { const k = F.t / .42, a = w3(F.x0, F.y0 + 22), b = sock(F.i), [x0, y0] = s3(a[0], 16 + 24, a[1]), [x1, y1] = s3(...b); ksChip(Math.round(lerp(x0, x1, k)), Math.round(lerp(y0, y1, k) - Math.sin(k * Math.PI) * 16), F.i, false); }
    for (const p of TPL.pop) { const [x, y] = s3(p.x + 208 + (p.i - 1.5) * 1.4, 36 + p.h, 615 + p.y - sockAt(p.i)[1]); ksChip(x, y, p.i, false); } }
  /* the same, really in the world (p3d.js, island/fx3.js): the light runs over the steps and up the wall, falls out of the doors over the ground, and stands in the sky */
  const ICE3 = [[63, 134, 224], [110, 226, 255], [232, 251, 255]], pk = (a, b) => (a + 256) * 512 + b + 256, back3 = (x, z) => P[HOL3].from(x, z);
  const line3 = (dy, w, L, k, n) => { while (L.length < 6) L.push(L[L.length - 1]); const q = L.map(e => pk(...e)), [x, y] = back3(408, w ? 540.5 : 578); P3.mark('trace', x, y, 90, {abs: 1, h: w ? dy : 20, k, n: w, a: 1, d: q.slice(0, 3), e: q.slice(3), reach: w ? 70 : 34, c: ICE3, g: 1}); };
  function temple3(t) { const A = TPL.anim, open = tplOpen(), F = TPL.fly;
    if (open || A && A.t > TT.line) { const n = open ? 1e3 : (A.t - TT.line) / TT.lineD * 167, g = 27, up = 71 - g; for (const s of [1, -1]) { line3(20, 0, [[-s * 25, 38], [-s * 34, 38], [-s * 34, 11], [-s * 17, 11], [-s * 17, -37]], n / 200, 0); if (n > 101) line3(50, 1, [[-s * 17, g - 50], [-s * 17, 21], [0, 21]], (n - 101) / 200, 1); } line3(20, 0, [[0, 21], [0, -37]], n / 200, 0);
      const [lx_, ly_] = back3(408, 560); P3.light(lx_, ly_, 30, 48, 1, open ? .26 + .05 * Math.sin(t * .003) : clamp((A.t - TT.line) / 3, 0, 1) * .3); }
    if (A && A.t >= TT.beam) { const e = A.t - TT.beam, out = clamp(e / .45, 0, 1), fade = 1 - clamp((e - TT.hold) / 1, 0, 1); if (fade > 0) { const [x, y] = back3(408, 541), [u, v] = back3(408, 533), h = clamp(e / .3, 0, 1) * 230, w = 1 + .08 * Math.sin(t * .03);
        P3.mark('spill', x, y, 300, {abs: 1, h: 20, k: out, a: fade, d: [13, .2, 34], reach: 60, c: ICE3, g: 1, s: .4}); P3.light(x, y + 26, 40, 84, 1, .55 * fade); P3.vol('beam', u, v, 126, 7 * fade * w, {abs: 1, to: [u, v, 126 + h], c: ICE3, g: 1, a: 1, k: 1}); P3.light(u, v + 4, 120, 46, 1, .6 * fade);
        if (Math.random() < .8 * fade) P3.part(x + Math.random() * 60 - 30, y + 10 + Math.random() * 150, 4, {vy: 20 + Math.random() * 30, l: 1.4, s: Math.random() < .3 ? 2 : 1, em: 1, c: ICE3[1 + (Math.random() * 2 | 0)]}); if (Math.random() < .7 * fade) { const a = Math.random() * 6.28; P3.part(u + Math.cos(a) * 10, v + Math.sin(a) * 10, 126 + Math.random() * h * .6, {abs: 1, vy: 90, l: .8, s: 1, em: 1, c: ICE3[2]}); } } }
    if (A) for (let i = 0; i < 4; i++) { const e = A.t - TT.stone - i * TT.gap; if (e < 0) continue; const [x, , z] = sock(i), [u, v] = back3(x, z), k = 's3' + i; if (!A.k[k]) { A.k[k] = 1; P3.burst(u, v, 24, 16, {c: P3.PAL.ice, v: 44, up: 90, l: .7, em: 1}); } if (A.t < TT.blaze) P3.light(u, v, 26, e < .3 ? 40 : 18, 1, e < .3 ? 1.2 - e * 2 : .5); }
    if (A && A.t >= TT.blaze && A.t < TT.blaze + .7) { const e = (A.t - TT.blaze) / .7, [u, v] = back3(408, 617); if (!A.k.b3) { A.k.b3 = 1; P3.burst(u, v, 24, 34, {c: P3.PAL.ice, v: 90, up: 130, l: 1, em: 1}); } P3.mark('ring', u, v, 100, {k: .26 + .74 * (1 - (1 - e) * (1 - e)), a: 1 - e * e, d: [7, 0, 0], reach: 30, c: ICE3, g: 1}); P3.light(u, v, 30, 90, 1, 1.3 * (1 - e)); }
    if (F) { const k = F.t / .42, [x, , z] = sock(F.i), [u, v] = back3(x, z), X_ = lerp(F.x0, u, k), Y_ = lerp(F.y0 + 22, v, k), h = lerp(40, 38, k) + Math.sin(k * Math.PI) * 20; P3.prop('kschip' + F.i, X_, Y_, h, {abs: 1, a: -W3D.cur.H.yaw * (1 - k) + (1 - k) * 5, pit: -Math.PI / 2 * k, key: 'f'}); P3.light(X_, Y_, h - 16, 20, 1, .5); if (Math.random() < .7) P3.part(X_, Y_, h, {abs: 1, vy: 6, l: .5, s: 1, em: 1, c: ICE3[1]}); }
    for (const p of TPL.pop) P3.prop('kschip' + p.i, p.x + (p.i - 1.5) * 1.4, 215 + p.y - sockAt(p.i)[1], 38 + p.h, {abs: 1, a: p.t * 3 * (p.i - 1.5), pit: -Math.PI / 2 + p.t * 7, rol: p.t * 2, key: p.i}); }
  let camK = 0;
  W3D.use('hollow', {t: 'temple', ...W3D.at2(208, 400), add: () => [[200, 500]], skip: () => true,
    glow: g => ({1: [200, 142, 40, g[3], g[4], 1, 40], 3: [200, 215, 24, g[3], g[4], 3, 20], 4: [200, 160, 46, g[3], g[4] * .6, 4, 24], 5: [200, 260, 90, g[3], g[4], 5]})[g[5]],
    state: () => { const n = TPL.anim || tplOpen() ? 4 : TPL.set; return {awake: tplRow(), slide: tplSlide(), n, blaze: altarRow() === 5 ? 1 : 0}; },
    /* near the temple the camera looks up at it; for the opening it goes to the doors and comes back (HOL.frame) */
    cam: m => { const A = TPL.anim; camK = clamp(camK + ((A ? 1 : 0) - camK) * Math.min(1, (W3D.dt || .016) * 2.2), 0, 1); const up = clamp((340 - m.y) / 90, 0, 1) * (LAND ? 20 : 48); return [lerp(m.x, 200, camK), lerp(m.y - up, 200, camK)]; }, shake: quake(tplShake),
    pre: t => { if (window.P3 && P3.on()) { temple3(t); return; } lineDraw(t); beamDraw(t); altarDraw(t); }, post: t => { if (window.P3 && P3.on()) return; if (TPL.pop.length) altarDraw(t); skyDraw(t); }});
  /* the steps are real here: you go in at the doors, not at the foot of them */
  { const jo = HOL.joy; HOL.joy = function (m, J) { return on3(HOL3) && J.y < -.5 && m.y > 156 && m.y < 200 ? true : jo.apply(this, arguments); }; }
  /* a tap on the altar's flat top is a tap on the altar, not on the steps behind it */
  { const st = W3D.spot; W3D.spot = function () { const q = st.apply(this, arguments); return locOf() === HOL3 && q[0] > 172 && q[0] < 228 && q[1] > 180 && q[1] <= 190 ? [q[0], 200] : q; }; }
  /* ================= THE THRONE HALL ================= */
  /* his fires, falls, crystals and chair are blocks: they wake with the game's own clock (hallT). The King is the game's own, on the steps */
  W3D.use('throne', {t: 'throne', ...W3D.at2(290, 352), add: () => [[110, 500]], skip: () => true, room: [306, 494, 376, 892, 66],
    glow: g => g[5] === 41 ? [KING_AT[0], KING_AT[1], g[2], g[3], g[4], 41, 34] : null,
    state: () => ({fire: HC.fire.filter(a => hallT() >= a).length, falls: fallsLit() ? 1 : 0, cry: (crysLit(0) ? 1 : 0) + (crysLit(2) ? 1 : 0), crown: crownLit() ? 1 : 0}),
    cam: m => HALL.cut ? [KING_STAND[0], HALL.camY == null ? m.y : HALL.camY, 1] : HALL.camY != null && KING.talk ? [m.x, HALL.camY] : null});
  { const cd = crownDraw; crownDraw = function (h, t) { if (!W3D.on) return cd.apply(this, arguments); if (window.bits3 && bits3.crown(h, t, hallT() - HC.crown)) return; W3D.whole(); cd.apply(this, arguments); W3D.at(WL.me.x, WL.me.y); }; }
  /* ================= SITTING, on the 3D seat at its own height (w3rooms.js has the same for its rooms) =================
     at = the seat in the 3D world, top = how high it is, by = where you get on and off, lift = how much of the picture hangs below it */
  const SEATS3 = {[BUS3]: {tv92: {at: [442, 584], top: 50, by: [418, 562]}}};
  const seat3 = (l, k) => k && on3(l) ? W3D.seatKey && W3D.seatKey(k) || (SEATS3[l] ? SEATS3[l][k] : null) : null;
  { const ws = wlSeat; wlSeat = function (k, e) { const l = e && e.loc, own = W3D.seatKey && W3D.seatKey(k), s = own ? {din: own.dir, dout: own.dir, lift: 3, dur: .38, hall: true, stand: P[l] ? P[l].from(...own.by) : [e.x, e.y], sit: [e.x, e.y], hop: [e.x, e.y], sortY: e.y} : ws.apply(this, arguments), q = own && P[l] ? own : seat3(l, k); if (!q) return s; const a = P[l].from(...q.at), b = P[l].from(...q.by); return {...s, stand: b, sit: a, hop: a, sortY: a[1]}; }; }
  const sat3 = (p, l) => { const a = p.e && p.e.seat, q = a && seat3(l, a.k); if (!q) return p; const H = W3D.cur.H, c = P[l].from(...q.at), b = P[l].from(...q.by), on = p.pose === 'sit'; let f = 1; if (!on) { const n = clamp(a.t / wlSeat(a.k, p.e).dur, 0, 1), v = a.out ? 1 - n : n; f = v * v * (3 - 2 * v); }
    const x = b[0] + (c[0] - b[0]) * f, y = b[1] + (c[1] - b[1]) * f, g = P[l].to(x, y), h0 = H.gy(...q.by), r = {...p, x, y, sortY: y}; r.lift = (p.lift || 0) + h0 + (q.top - h0) * f - H.gy(g[0], g[1]) - (on ? 4 : 0); return r; };
  { const sc = W3D.scene; W3D.scene = function (people, objs) { const l = locOf(); if (!SEATS3[l] && !(people || []).some(p => p.e && p.e.seat && /^s3_/.test(p.e.seat.k))) return sc.apply(this, arguments); const back = new Map(), L = (people || []).map(p => { const r = sat3(p, l); if (r !== p) back.set(r, p); return r; }), h = sc.call(this, L, objs); for (const [r, p] of back) if (h.has(r)) { h.set(p, h.get(r)); h.delete(r); } return h; }; }

  /* ================= A TAP ON SOMEBODY: they stand up from the floor, so a tap on them is a tap on their spot. folk() = [[x, y, [the spot the game knows them by], [left, top, right, bottom] round their feet]] ================= */
  { const st = W3D.spot; W3D.spot = function (e) { const q = st.apply(this, arguments), l = locOf(), p = P[l], fk = p && typeof p.folk === 'function' && p.folk, f = p && (fk || p.taps) && on3(l); if (!f) return q; const r = cv.getBoundingClientRect(), H = f.H, sx = (e.clientX - r.left) * DPR / S, sy = (e.clientY - r.top) * DPR / S;
      for (const [x, y, g, b] of fk ? p.folk() : []) { const u = p.to(x, y), a = H.at(u[0], H.gy(u[0], u[1]), u[1]); if (sx > a[0] + b[0] && sx < a[0] + b[2] && sy > a[1] + b[1] && sy < a[1] + b[3]) return g; }
      if (p.taps) { const h = H.touch(sx, sy), b = p.taps().find(b => h[0] > b[0] && h[0] < b[1] && h[1] > b[2] && h[1] < b[3]); if (b) return b[4]; } return q; }; }
  const MAN = [-16, -44, 16, 6];

  /* ================= THE MIDNIGHT BUS AND WHERE IT GOES ================= next.js runs it all */
  const Q3 = NX.w3(), shaken = f => t => { const a = (WL.shake > 0 ? 8 * WL.shake : 0) + (f ? f() : 0); return a > 0 ? [Math.sin(t * .09) * a, Math.cos(t * .12) * a * .6] : null; };
  /* the fog of the stop and the graveyard, in the 3D night's own colour: it lies on the ground and stays there as you walk */
  let FOGT = null; W3Q.fog = (tile, t, k) => { if (!FOGT) { FOGT = mk(tile.width, tile.height); const g = FOGT.getContext('2d'); g.drawImage(tile, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#7f97b4'; g.fillRect(0, 0, tile.width, tile.height); }
    W3D.whole(); const [x0, y0] = W3Q.scr(0, 0, 0), w = FOGT.width, h = FOGT.height, wrap = (v, n) => ((v % n) + n) % n - n;
    for (const [sp_, dy, al, par] of [[.0045, 0, .6, 1], [-.0028, 97, .48, 1], [.009, 171, .36, 1.15]]) { const ox = wrap(Math.round(x0 * par + t * sp_), w), oy = wrap(Math.round(y0 * par + dy + Math.sin(t * .00023 + dy) * 6), h); lx.globalAlpha = al * k * .46 * (.88 + .12 * Math.sin(t * .0004 + dy)); for (let y = oy; y < cam.lh; y += h) for (let x = ox; x < cam.lw; x += w) lx.drawImage(FOGT, x, y); }
    lx.globalAlpha = 1; W3D.at(WL.me.x, WL.me.y); };

  /* ---------- THE GHOST BUS ---------- (2 Jan 2027, his ask: it comes to the town's own bus stop, on the road in the south) next.js says what it is doing (busTick), island/ghostbus.js is the bus itself,
     here is the rest: when its file is fetched, its light, its fog, and getting on. Only for the one who may ride it: nobody else's page knows about it */
  const TO = P[-1], GX_ = 532, GZ_ = 1136, GDOOR = [368, 1102], GB = window.GHOSTB = {near: 0, hold: false, R: null, lit: true, board: () => gBoard(), at: m => gOpen() && gFree(m) && gNear(m, 32), due: m => (GB.hold || Q3.BUS.on) && m.loc === -1 && Math.hypot(m.x - GDOOR[0], m.y - GDOOR[1]) < 120};   // due: it is coming or here, and you are at the stop (then the bench has no button: w3sit.js)
  const gTown = () => { const m = WL.me, f = W3D.F[TO.t]; return m && !W3D.dead && scene === scenes.town && m.loc === -1 && f && f.ok && f.H ? f : null; };
  const gOpen = () => Q3.BUS.on && Q3.BUS.door && Q3.mayRide(), gNear = (m, r) => Math.abs(m.x - GDOOR[0]) < r && m.y > GDOOR[1] - 9 && m.y < GDOOR[1] + r, gFree = m => !GB.R && !W3D.aboard && !WL.fading && !m.ko && !m.seat && !m.car && !m.ab;
  function gBoard() { const m = WL.me; if (!gTown() || !gOpen() || !gFree(m)) return false; m.path = []; m.todo = null; m.act = null; WL.sel = null; try { wlMenu(); } catch (e) {} WL.fading = true; GB.R = {k: 'on', t: 0, a: [m.x, m.y]}; return true; }
  function gStep() { const f = gTown(), B = Q3.BUS; if (!f) { Q3.busTick(false); GB.near = 0; GB.hold = false; GB.t0 = 0; if (GB.R) { GB.R = null; W3D.aboard = false; } return; }
    if (!GB.t0) GB.t0 = NOWT(); const H = f.H, m = WL.me, ts = gameClock().f * 2880, may = Q3.mayRide(), dt = Math.min(.05, W3D.dt || .016); GB.hold = may && (ts > 2864 || ts < 100);
    /* its file comes in when the evening is late, so nothing has to be fetched or built at midnight */
    if (may && (ts > 2400 || ts < 120) && !f.gbus) { f.gbus = 1; try { const d = f.el.contentWindow.document, q = d.createElement('script'); q.src = 'island/ghostbus.js?v=' + JSV; q.onerror = () => { q.remove(); setTimeout(() => { f.gbus = 0; }, 4000); }; d.body.append(q); } catch (e) { console.warn('ghost bus', e); } }
    if (!H.ghost) { Q3.busTick(false); GB.near = 0; return; } if (H.ghostBad) { H.ghostBad = 0; f.gbus = 0; }
    const q = TO.to(m.x, m.y), d = Math.hypot(q[0] - GX_, (q[1] - GZ_) * 1.1), nr = Math.max(0, Math.min(1, (330 - d) / 190)), here = NOWT() - GB.t0;
    /* seen: you have been standing here, so the yellow bus may not be gone all at once, nor this one be there all at once */
    const seen = d < 420 && here > 2200; const yb = H.bus(); Q3.busTick(true, !!yb && yb.x > 60 && (seen || !GB.hold || !GB.said), seen); GB.near = here < 400 ? nr * B.mood : GB.near + (nr * B.mood - GB.near) * Math.min(1, dt * 2.5);
    /* at its open door: the inside is made ready, so you need not wait for it */
    if (B.door && !WL.fading && Math.hypot(m.x - GDOOR[0], m.y - GDOOR[1]) < 90) { if (!GB.warm) { GB.warm = 1; try { W3D.ready(BUS3); } catch (e) {} } } else GB.warm = 0;
    const was = GB.lit; if (B.on || GB.hold || GB.said) GB.lit = H.ghost({x: B.on ? GX_ + B.x : null, door: B.door, fade: B.fade, sp: B.sp * (B.out ? 60 * B.out : 60 * Math.max(0, 1 - B.in / 7)), pit: B.in < 7 ? -.01 * Math.min(1, B.in / 5) : B.out ? .008 : 0, brake: B.in < 7.4, hold: GB.hold, away: GB.hold && !seen, near: GB.near}); GB.said = B.on || GB.hold;
    if (B.on && !GB.lit && was && GB.near > .3 && NX.buzz) NX.buzz(2, .05 * GB.near);
    /* you go in, or come out */
    const R = GB.R; if (!R) return; R.t += dt;
    if (R.k === 'on') { const k = isFly(m) ? 1 : Math.min(1, R.t / .42); m.x = R.a[0] + (GDOOR[0] - R.a[0]) * k; m.y = R.a[1] + (GDOOR[1] + 1 - R.a[1]) * k; m.dir = 'back'; m.walk = k < 1; if (k < 1) return; m.walk = false; W3D.aboard = true; if (!R.in) R.in = R.t;
      if (!R.sent && R.t - R.in > .35) { R.sent = 1; WL.fading = false; wlDoor(BUS3); } if (R.t > 9) { GB.R = null; W3D.aboard = false; WL.fading = false; } return; }
    const k = Math.min(1, R.t / .6); m.x = GDOOR[0]; m.y = GDOOR[1] + 1 + 15 * k; m.dir = 'front'; m.walk = k < 1; if (k >= 1) { GB.R = null; netMove(); } }
  { const tk = W3D.take; W3D.take = function () { try { gStep(); } catch (e) { console.warn('ghost bus', e); GB.R = null; } return tk.apply(this, arguments); }; }
  { const js = joyStep; joyStep = function (x, y) { return GB.R ? [x, y] : js.apply(this, arguments); }; }
  /* out of the graveyard's bus, or off this one before it has left: you step down on to the kerb, if it is standing there */
  { const wi = wlDoorIn; wlDoorIn = function (ci) { const was = WL.me && WL.me.loc, q = wi.apply(this, arguments), m = WL.me; if (m && m.loc === -1 && (was === BUS3 || was === GRA3) && ci !== BUS3) { const ts = gameClock().f * 2880; if (ts > 8 && ts < 108 && Q3.mayRide() && !isFly(m)) { m.x = GDOOR[0]; m.y = GDOOR[1] + 1; GB.R = {k: 'off', t: 0}; } } return q; }; }
  /* walk up into the open door, or tap the bus (the round button is the yellow bus's own: w3bus.js) */
  { const g0 = southGate; southGate = function (m, J) { if (J.y < -.35 && gOpen() && gNear(m, 10) && gBoard()) return true; return g0.apply(this, arguments); }; }
  { const t0 = southTownTap; southTownTap = function (m, x, y) { const f = Q3.BUS.on && gTown(); if (f && f.H.ghostHit && gFree(m)) { const q = TO.to(x, y); if (f.H.ghostHit(q[0], q[1]) || f.H.bump(q[0], q[1])) { if (gOpen() && gNear(m, 12)) gBoard(); else wlGo(m, GDOOR[0], GDOOR[1] + 7, () => gBoard()); return true; } } return t0.apply(this, arguments); }; }
  /* the night it brings: low fog on the road and the grass beside it, the cold light of its windows, its lamps on the road, grey puffs behind it */
  const GFOG = [[-150, 26, 74, .1], [-62, 44, 88, .37], [40, 52, 96, .62], [132, 30, 80, .83], [-150, -30, 80, .5], [175, -26, 76, .22]], GCOL = [[74, 96, 122], [112, 138, 162], [160, 186, 202]];
  function gAir(t, dt) { const B = Q3.BUS, k = GB.near, Q = window.P3; if (k < .02 || !Q || !Q.on()) return; const at = (x, z) => TO.from(x, z), T = t / 1000;
    for (const [dx, dz, w, s] of GFOG) { const p = at(GX_ - 30 + dx + Math.sin(T * .11 + s * 9) * 22, GZ_ + dz); Q.vol('mist', p[0], p[1], 7, 24, {d: [w, 8, 24, s > .5 ? 4 : -4], c: GCOL, a: .7 * k, k: 1, s}); }
    if (!B.on) return; const x = GX_ + B.x, v = 1 - B.fade; if (v < .05) return;
    for (const dx of [-26, 4, 34]) { const p = at(x + dx, GZ_ + 34); Q.light(p[0], p[1], 20, 42, 1, .3 * v); } if (B.door) { const p = at(x - 44, GZ_ + 32); Q.light(p[0], p[1], 18, 32, 1, .34); }
    for (const [dx, r, a] of [[-80, 24, .7], [-110, 34, .5], [-148, 44, .3]]) { const p = at(x + dx, GZ_); Q.light(p[0], p[1], 12, r, 1, a * v); }
    if (Math.random() < dt * (B.door ? 4 : 10)) { const p = at(x + 62, GZ_ - 8); Q.part(p[0], p[1], 6 + Math.random() * 3, {vx: 12 + Math.random() * 20, vz: (Math.random() - .5) * 6, vy: 5 + Math.random() * 6, l: 1.9, f: 1, c: [150, 160, 172], s: 2, grow: 3, soft: 1, mix: .5 * v, drag: .5}); } }
  { let t0 = 0; const sc = W3D.scene; W3D.scene = function () { const on = GB.near > .02 && WL.me && WL.me.loc === -1, t = NOWT(); if (!on) return sc.apply(this, arguments); gAir(t, Math.min(.05, (t - t0) / 1000)); t0 = t; const h = sc.apply(this, arguments); W3Q.fog(Q3.fogTile(), t, .65 * GB.near); return h; }; }

  /* ---------- INSIDE THE BUS ---------- the benches and the lanterns are blocks; the dead sit on them, up to their own height */
  const BSX = [336, 358, 442, 464], rideT = () => Q3.RIDE.t;
  W3D.use('busin', {t: 'bus', ...W3D.at2(314, 448), raw: true, room: [320, 486, 518, 720, 58], add: () => [HALLS[BUS3 - 100].spawn], glow: () => null, dusk: false, shake: shaken(),
    cam: () => rideT() > .5 ? [82, 130] : null,   // the whole bus on the ride: her lantern is the last light in it
    state: () => ({a: rideT() < 7 ? 1 : 0, b: rideT() < 9.2 ? 1 : 0}),
    obj: o => { const i = o.img, w = i.width, sit = (x3, z3, up, dx, dy, k) => { const [x, y] = P[BUS3].from(x3, z3); return {...o, x: Math.round(x + dx), y: Math.round(y - dy - up), base: Math.round(y), w3k: k, glow: true}; };
      if (i === Q3.RIDE.me) return sit(442, 561, 27, -i.width / 2, 9, 'nxme'); if (w === 9 && i.height === 13) return sit(336, 603, 13, 7, 13, 'nxlan');
      if (w !== 40 || i.height !== 40) return null; const cx = o.x + 20, ry = Math.round((o.base - 79) / 33); if (cx === 30) return sit(345, 690, 10, -20, 39, 'nxdrv');
      const c = [21, 43, 129, 151].indexOf(cx); return c < 0 ? null : sit(BSX[c], 535 + 33 * Math.min(4, ry) + 5, 7, -20, 39, 'nxg' + c + ry); },
    taps: () => rideT() < 0 ? [[428, 484, 548, 590, [130, 105]]] : []});

  /* ---------- THE GRAVEYARD ---------- its stones, trees, hut, gate and the bus are blocks. The bus waits a little further left than in the flat picture: its door is where you get on and off */
  const DOOR_G = [239, 668], EMBG = [-34, -20, 34, 34];
  W3D.use('grave', {t: 'grave', ...W3D.at2(58, 29), add: () => [[239, 672]], glow: () => null, shake: shaken(),
    obj: o => { const i = o.img; if (i === Q3.GV.plate) { lay('nxplate', i, o.x + i.width / 2, o.y + i.height / 2); return null; } if (i === Q3.BUS.cv) return null; for (const k in Q3.GV.cv) if (Q3.GV.cv[k] === i) return null; const g = o.alpha != null && o.alpha < .98; return i.width === 40 ? {...o, w3k: 'nxd' + o.x, glow: g} : g ? {...o, glow: true} : o; },
    cam: () => { const E = Q3.EN; return E.s && E.s < 5 && E.k === 'kill' ? [336, 368] : null; },   // (this ending: you and the girl who waits, both in the picture)
    folk: () => { const L = [], D = Q3.DG; if (D.out && !D.done) { const [x, y] = Q3.digAt(); L.push([x, y, [x, y - 10], MAN]); } if (D.met) for (const K of Q3.KEEP) if (!Q3.kTold(K)) { const [a, b, c, d] = K.plot; L.push([a + c - 6, b + d - 2, [a + c / 2, b + d / 2], MAN]); } return L; },
    taps: () => [[188, 318, 636, 695, [200, 640]], [628, 736, 92, 131, [600, 98]]]});
  { const H = HALLS[GRA3 - 100], jo = H.joy, tp = H.tap, fr = H.from, free = () => !Q3.YT.talk && !(Q3.EN.s && Q3.EN.s < 5);
    H.joy = (m, J) => { if (!on3(GRA3)) return jo(m, J); if (free() && J.y < -.5 && Math.abs(m.x - DOOR_G[0]) < 12 && m.y > 655 && m.y < 674) Q3.gvHome(); return true; };
    H.tap = (e, m, x, y) => { if (!on3(GRA3) || !free()) return tp(e, m, x, y); if (x > 128 && x < 258 && y > 572 && y < 666) { wlGo(m, DOOR_G[0], DOOR_G[1], () => { m.dir = 'back'; Q3.gvHome(); }); return true; }
      if (y > 555) { wlGo(m, x, y); holdWalk(e, scenes.town, (x, y) => { const m = WL.me; if (m.loc === GRA3 && !m.ko) wlGo(m, x, y); }); return true; } return tp(e, m, x, y); };
    H.from = was => { const q = fr ? fr(was) : null; return q || !on3(GRA3) ? q : [DOOR_G[0], DOOR_G[1] + 4, 'front']; }; }

  /* ---------- THE CRYPT, THE OSSUARY AND THE FIGHT ---------- gravedig.js draws the fight itself, on this floor (at3, box, W3Q.floor) */
  const FI = window.digDbg, fcam = (l, n) => () => FI.on && FI.B && FI.cam && FI.camL === l && FI.ph !== 'over' ? [FI.cam[0], FI.cam[1], n] : null, fshake = shaken(() => FI.on ? FI.shake * 6 : 0), him = () => FI.on && FI.B && !FI.B.hid ? [[FI.B.x, FI.B.y, [FI.B.x, FI.B.y - 14], [-20, -48, 20, 6]]] : [];
  let far = false; const ahead = () => { if (FI.on && FI.B && FI.F === 1 && FI.B.hp <= 9 && !far) { far = true; W3D.ready(OSS3); } if (!FI.on) far = false; };   // the bone room is made ready while you fight above it
  W3D.use('crypt', {t: 'crypt', ...W3D.at2(281, 479), raw: true, room: [329, 471, 567, 734, 62], add: () => [HALLS[CRY3 - 100].spawn], shut: () => [[0, 221, 300, 300]],   /* (below the last stair there is nothing to stand on) */
     glow: () => null, dusk: false, shake: fshake, cam: fcam(CRY3, 5), pre: ahead,
    obj: o => o.img === IMG['nx/postman'] ? {...o, glow: true} : o,   // see-through and nearly black: the room's light would make him pale
    folk: () => Q3.CR.s === 2 ? [[79, 128, [79, 128], EMBG], [159, 128, [159, 128], EMBG]] : him()});
  W3D.use('ossuary', {t: 'ossuary', ...W3D.at2(263, 459), raw: true, room: [303, 499, 543, 715, 62], add: () => [HALLS[OSS3 - 100].spawn], glow: () => null, dusk: false, shake: fshake, cam: fcam(OSS3, 6), folk: him, state: () => ({l: FI.F === 2 ? FI.lit.slice() : [1, 1, 1, 1]})});
  /* the fight's own pen. floor(draw): what lies on the ground is drawn straight down first, then laid on the floor in one go. near(x, y): spots round something that is being drawn there. turnd: a way on the map, as the camera sees it */
  let FLR = null; W3Q.floor = draw => { if (!FLR) FLR = mk(280, 280); const g = FLR.getContext('2d'), was = lx, c = [cam.x, cam.y, cam.hi]; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 280, 280); g.imageSmoothingEnabled = false; lx = g; cam.x = cam.y = 0; cam.hi = false; try { draw(); } finally { lx = was; [cam.x, cam.y, cam.hi] = c; }
    const H = W3D.cur.H, m = WL.me, h = 32.2, at = (x, y) => { const q = w3(x, y); return H.at(q[0], h, q[1]); }, o = at(0, 0), a = at(100, 0), b = at(0, 100); W3D.whole(); lx.save(); lx.transform((a[0] - o[0]) / 100, (a[1] - o[1]) / 100, (b[0] - o[0]) / 100, (b[1] - o[1]) / 100, o[0], o[1]); lx.drawImage(FLR, 0, 0); lx.restore(); W3D.at(m.x, m.y); };
  W3Q.near = (ax, ay) => { const H = W3D.cur.H, q = w3(ax, ay), h = H.gy(q[0], q[1]), o = H.at(q[0], h, q[1]), x0 = X(ax), y0 = Y(ay); return (x, y, up) => { const p = w3(x, y), s = H.at(p[0], h + (up || 0), p[1]); return [x0 + s[0] - o[0], y0 + s[1] - o[1]]; }; };
  W3Q.turnd = (x, y) => { const a = -W3D.cur.H.yaw; return [Math.cos(a) * x - Math.sin(a) * y, Math.sin(a) * x + Math.cos(a) * y]; };
})();
