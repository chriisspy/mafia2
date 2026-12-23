/* ================= WRECK REEF, SMUGGLER'S COVE AND BRINEKIN DEEP IN THE 3D WORLD (23 Dec 2026) ================= how it works: w3d.js, w3sea.js, mafia2-art/town3d/SEA-QUESTS-BRIEF.md
   reef.js, smug.js and deep.js go on running all of it: who says what, what you find, the trial, the duel. Here is what the 3D world needs on top of them.

   DP3   Brinekin Deep: the hall (place 'deep' -> sunkhall), the lagoon and Koral, the lantern on The Reckoning's bow (deep.js)
   RF3   Wreck Reef: the ghosts, the glints, the crows, the mist, the crew's walk out to her and their places on her deck (reef.js: rf3())
   SM3   Smuggler's Cove: The Red Widow at anchor and in the duel, her colours coming down, who a finger is on, the Black Sails (smug.js: sm3())
   FILM.push(() => cond): the round buttons stay away while cond is true. up3(x, y, h): a foot at a height. Played through by stick, taps and buttons on 23 Dec 2026 (the duel's win only with Isla's hull set low and yours refilled). */
if (window.W3D && window.SEA3F) (() => {
  const P = W3D.places, locOf = () => WL.me ? WL.me.loc : -1, on3 = l => { const p = P[l], f = p && W3D.F[p.t]; return f && f.ok && !W3D.dead ? f : null; };
  const px = (c, x, y, w, h) => { lx.fillStyle = c; lx.fillRect(x, y, w || 1, h || 1); };
  /* a little drawing as a picture: w3d.js paints a thing without a picture (or with one that may have changed) again every time, and that is the dear part of a frame */
  const RF2D = {willReadFrequently: true};   // (small drawings that are turned into pictures: kept where they can be read without waiting for the screen)
  const PICS = new WeakMap(), pic = c => { let i = PICS.get(c); if (!i) { i = {im: null}; PICS.set(c, i); c.toBlob(b => { if (!b) return; const u = URL.createObjectURL(b), im = new Image(); im.onload = () => { i.im = im; URL.revokeObjectURL(u); }; im.src = u; }); } return i.im || c; };   // (made into a real picture beside the game, never in the way of it; the canvas until then)
  const sketch = (w, h, draw) => { const c = mk(w, h), was = lx, k = [cam.x, cam.y, cam.hi]; lx = c.getContext('2d', RF2D); cam.x = cam.y = 0; cam.hi = false; try { draw(c); } finally { lx = was; [cam.x, cam.y, cam.hi] = k; } return c; };

  /* ================= THE SUNKEN HALL =================
     The hall, its fires, lamps, stones, mirrors, the door and the rot are blocks (island/place-sunkhall.js: it is told how far you are). Drawn here: the pearl you carry and its circle of light, the beam,
     the crawlers and their eyes, the lantern over the altar, bubbles and sparks */
  const D3 = window.DP3 = {}, FY = 32, S = () => DP.J.hall.spots; D3.on = () => !!on3(DEEP) && locOf() === DEEP;
  const POOL = {k: 0, x: 0, y: 0, r: 0, all: 0};   // the light of the pearl: where, how far, how strong; all = the whole hall lights up
  W3D.use('deep', {t: 'sunkhall', ...W3D.at2(112, 264), raw: true, floor: FY, dusk: false, add: () => [[288, 652]], glow: () => null,
    state: () => { const H = DP.H; if (!H) return {}; return {lit: H.lit.map(v => v ? 1 : 0), lamps: H.lamps.map(v => v ? 1 : 0), node: DPZ.node.map((q, i) => H.pz.done || H.beam && H.beam.lit.includes(i) ? 1 : 0), mir: H.mir.slice(), order: H.order.length,
      door: H.door === 2 ? 1 : H.door === 1 ? Math.round(ease(ramp(H.doorT, 1, 4.4)) * 42) / 42 : 0, nest: H.nest ? Math.round(12 * clamp(1 - Math.max(0, H.nestT) / 2.4, 0, 1)) / 12 : 0, pearl: H.pearl ? 1 : 0, altar: H.taken && !(H.take && H.take.t < .2) ? 0 : 1}; },
    cam: m => { const H = DP.H; if (!H || H.door !== 1) return null; const a = ease(ramp(H.doorT, 0, 1)) * (1 - ease(ramp(H.doorT, 4.1, 4.6))), d = S().door; return [lerp(m.x, d[0], a), lerp(m.y, d[1] + 14, a)]; },
    shake: () => { const a = DP.shk || 0; return a > .05 ? [(Math.random() * 2 - 1) * a, (Math.random() * 2 - 1) * a * .6] : null; }});
  /* what holds the crawlers back and fills the pearl: the pools of light as they lie on the 3D floor. [x, y, r, kind, 1 = a true circle] */
  D3.lights = () => { const Q = S(), H = DP.H, L = [], put = (p, r, k) => L.push([p[0], p[1], r, k, 1]); for (const s of Q.shafts) put(s, s[2] * 1.25, 'shaft'); put(Q.prism, 26, 'prism'); if (!H.pearl) put(Q.pearl, 34, 'pearl');
    ['b1', 'b2', 'b3', 'b4'].forEach((k, i) => { if (H.lit[i]) put(Q[k], 62, 'fire'); }); Q.lamps.forEach((p, i) => { if (H.lamps[i]) put(p, 40, 'lamp'); }); if (H.door >= 2) put(Q.altar, 66, 'lantern');
    const lit = H.beam ? H.beam.lit : []; DPZ.mir.forEach(q => put(dpPzXY(q[0], q[1]), 11, 'glint')); DPZ.pil.forEach(q => put(dpPzXY(q[0], q[1]), 10, 'glint')); DPZ.node.forEach((q, i) => put(dpPzXY(q[0], q[1]), H.pz.done ? 40 : lit.includes(i) ? 28 : 11, lit.includes(i) || H.pz.done ? 'lamp' : 'glint')); return L; };
  /* a tap: on a mirror turns it (from anywhere: you walk to it first), else you walk there. Down the pool of light you came in by: up to your boat */
  const go = (m, x, y) => wlGo(m, x, y), stuck = () => DP.H && (DP.H.stag > 0 || DP.H.take || DP.H.door === 1);
  /* the mirror a finger is on: by its picture on the screen (pane and disc), the front one first */
  const mirAt = (x, y) => { W3D.whole(); const t = W3D.at(x, y, FY).slice(0, 2); let b = -1, by = -1e9; DPZ.mir.forEach((q, i) => { const c = dpPzXY(q[0], q[1]), p = W3D.at(c[0], c[1], FY + 4), h = p[1] - W3D.at(c[0], c[1], FY + 25)[1]; if (Math.abs(t[0] - p[0]) < 11 && t[1] < p[1] + 8 && t[1] > p[1] - h - 3 && p[1] > by) { by = p[1]; b = i; } }); const m = WL.me; W3D.at(m.x, m.y); return b; };
  D3.tap = (e, m, x, y) => { const H = DP.H, E = S().exit; if (!H.pz.done) { const b = mirAt(x, y);
      if (b >= 0) { const p = dpPzXY(DPZ.mir[b][0], DPZ.mir[b][1]); if (Math.hypot(m.x - p[0], m.y - p[1]) < 27) dpTurn(b); else go2(m, p, () => dpTurn(b)); return true; } }
    if (Math.abs(x - E[0]) < 20 && y > E[1] - 10 && !H.taken) { wlGo(m, E[0], E[1] - 6, () => dpToSea(false)); return true; }
    go(m, x, y); holdWalk(e, scenes.town, (x, y) => { const m = WL.me; if (m.loc === DEEP && !m.ko && !stuck()) go(m, x, y); }); return true; };
  /* up to a mirror from whichever side is open */
  function go2(m, p, fn) { let b = null, bd = 1e9; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, x = p[0] + Math.cos(a) * 15, y = p[1] + Math.sin(a) * 15; if (!wlOk(DEEP, x, y)) continue; const d = Math.hypot(m.x - x, m.y - y) + (i === 2 ? -12 : 0); if (d < bd) { bd = d; b = [x, y]; } } b = b || [p[0], p[1] + 13]; wlGo(m, b[0], b[1], fn); }

  /* ---------- light on the floor ---------- a pool of it, laid on the dark in the game's own dither: it brightens what is there, stops at the walls, and climbs the wall behind it */
  const STP = new Map(); let PC = null, pc = null;
  function stamp(rx, ry) { rx = Math.max(6, Math.round(rx / 2) * 2); ry = Math.max(4, Math.round(ry)); const k = rx * 1000 + ry; let c = STP.get(k); if (c) return c; c = mk(rx * 2 + 1, ry * 2 + 1); const g = c.getContext('2d'), id = g.createImageData(c.width, c.height), p = id.data;
    for (let j = 0; j < c.height; j++) for (let i = 0; i < c.width; i++) { const e = Math.hypot((i - rx) / rx, (j - ry) / ry); if (e >= 1) continue; const n = Math.min(3, Math.floor(Math.min(3, (1 - e) * 4.8) + (SEA_BAY[(j & 3) * 4 + (i & 3)] + .5) / 16)); if (!n) continue; const o = (j * c.width + i) * 4, f = [0, .48, .78, 1][n]; p[o] = 172 * f; p[o + 1] = 156 * f; p[o + 2] = 108 * f; p[o + 3] = 255; }
    g.putImageData(id, 0, 0); if (STP.size > 60) STP.clear(); STP.set(k, c); return c; }
  const reach = (x, y, a, r) => { const c = Math.cos(a), s = Math.sin(a), B = DP.base, w = DPH.w; let d = 4; for (; d < r; d += 2) { const X_ = Math.round(x + c * d), Y_ = Math.round(y + s * d); if (X_ < 0 || Y_ < 0 || X_ >= w || Y_ >= DPH.h || !B[Y_ * w + X_]) return [d, 1]; } return [r, 0]; };
  function pool(x, y, r, a) { if (a <= .02 || r < 4) return; const H = W3D.cur.H, q = P[DEEP].to(x, y), p = W3D.at(x, y, FY), c1 = H.at(q[0] + 1, FY, q[1]), c2 = H.at(q[0], FY, q[1] + 1), A = c1[0] - p[0], B = c1[1] - p[1], C = c2[0] - p[0], D = c2[1] - p[1], s = Math.hypot(A, C), t = Math.hypot(B, D), st = stamp(r * s, r * t), up = 26, w = st.width + 4, h = st.height + up + 4;
    if (!PC || PC.width < w || PC.height < h) { PC = mk(Math.max(w, 150), Math.max(h, 130)); pc = PC.getContext('2d'); } const g = pc, ox = 2 + (st.width >> 1), oy = 2 + up + (st.height >> 1), N = 40, R = []; for (let i = 0; i < N; i++) { const an = i / N * Math.PI * 2, [d, wall] = reach(x, y, an, r + 3), u = Math.cos(an) * (d + 1), v = Math.sin(an) * (d + 1); R.push([ox + u * A + v * C, oy + u * B + v * D, wall ? Math.max(0, up * (1.15 - d / r)) : 0]); }
    g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, PC.width, PC.height); g.fillStyle = '#fff'; g.beginPath(); R.forEach((o, i) => i ? g.lineTo(o[0], o[1]) : g.moveTo(o[0], o[1])); g.fill();
    for (let i = 0; i < N; i++) { const o = R[i], n = R[(i + 1) % N]; if (o[2] < 2 || n[2] < 2 || o[1] > oy) continue; g.beginPath(); g.moveTo(o[0] - .6, o[1] + 1); g.lineTo(n[0] + .6, n[1] + 1); g.lineTo(n[0] + .6, n[1] - n[2]); g.lineTo(o[0] - .6, o[1] - o[2]); g.fill(); }
    g.globalCompositeOperation = 'source-in'; g.drawImage(st, ox - (st.width >> 1), oy - (st.height >> 1)); g.globalCompositeOperation = 'source-over';
    lx.globalCompositeOperation = 'color-dodge'; lx.globalAlpha = Math.min(1, a); lx.drawImage(PC, 0, 0, w, h, X(x) - ox, Y(y) - oy, w, h); lx.globalAlpha = 1; lx.globalCompositeOperation = 'source-over'; }
  /* and it falls on whoever stands in it */
  function lamp(f) { if (f.dp3) return; f.dp3 = 1; const l0 = f.H.light; f.H.light = (x, y, z) => { const l = l0(x, y, z), A = POOL.all; let e = 0; if (POOL.k > .02) { const d = Math.hypot(x - 112 - POOL.x, z - 264 - POOL.y) / Math.max(8, POOL.r); if (d < 1) e = d < .6 ? 1 : 1 - (d - .6) / .4; e *= POOL.k; } e = Math.max(e, A * .7); return e ? l.map((v, i) => Math.max(v, v + ([1, .96, .95][i] - v) * e)) : l; }; }

  /* ---------- the beam ---------- a line of light at the height of the mirrors' panes, from the prism on. Each dot of it knows whether a wall, a stone or a mirror stands in front (inside a crystal it shines through), and how near it is, so whoever stands before it is before it */
  const BM = {k: '', D: [], im: [], ax: 0, ay: 0}, BH = 13;
  function beamDots(H, B) { const hot = [...DPZ.mir, ...DPZ.node].map(q => dpPzXY(q[0], q[1])), D = [], T = P[DEEP].to, a0 = T(BM.ax, BM.ay), o = H.at(a0[0], FY, a0[1]), seen = new Set();
    const L = B.segs.slice(), fi = DPZ.b3 && dpPzXY(DPZ.b3[0], DPZ.b3[1]);   /* into the bowl of the third fire it climbs a little: the bowl stands high */
    for (const s of L) { const up = B.end === 'b3' && Math.abs(s[2] - fi[0]) < 12 && Math.abs(s[3] - fi[1]) < 12 ? 1 : 0, p = T(s[0], s[1]), q = up ? T(fi[0] + 5, fi[1]) : T(s[2], s[3]), a = H.at(p[0], FY + BH, p[1]), b = H.at(q[0], FY + BH + up * 14, q[1]), n = Math.max(1, Math.ceil(Math.max(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1])))), flat = Math.abs(a[0] - b[0]) > Math.abs(a[1] - b[1]);
      for (let i = 0; i <= n; i++) { const u = i / n, x = lerp(p[0], q[0], u), z = lerp(p[1], q[1], u), hy = FY + BH + up * 14 * u, X_ = Math.round(lerp(a[0], b[0], u) - o[0]), Y_ = Math.round(lerp(a[1], b[1], u) - o[1]), k = X_ + ',' + Y_; if (seen.has(k)) continue; seen.add(k);
        const c = hot.some(h => Math.hypot(h[0] + 112 - x, h[1] + 264 - z) < 9.5), open = W3Q.open3(x, hy, z) || up && u > .8; if (!open && !(c && W3Q.open3(x, FY + 27, z))) continue; D.push([X_, Y_, flat ? 1 : 0, open ? 1 : .6, H.deep(x, z), D.length]); } }
    return D; }
  const dot = (g, d, ph, dx, dy) => { g.globalAlpha = d[3]; if ((d[5] + ph) % 5) { g.fillStyle = '#9ad8ff'; if (d[2]) { g.fillRect(d[0] + dx, d[1] + dy - 1, 1, 3); } else g.fillRect(d[0] + dx - 1, d[1] + dy, 3, 1); } g.fillStyle = '#ffffff'; g.fillRect(d[0] + dx, d[1] + dy, 1, 1); };
  function beam(t) { const B = DP.H.beam, H = W3D.cur.H; if (!B) return; [BM.ax, BM.ay] = S().prism; const k = [H.yaw.toFixed(3), H.tilt.toFixed(3), H.at(1, 0, 0)[0] - H.at(0, 0, 0)[0] > 0 ? (H.at(101, 0, 0)[0] - H.at(1, 0, 0)[0]).toFixed(1) : 0, B.segs.join(';'), DP.H.mir.join(''), DP.H.nest].join('|');
    if (BM.k !== k) { BM.k = k; BM.im = []; BM.D = beamDots(H, B); let x0 = 0, y0 = 0, x1 = 1, y1 = 1; for (const d of BM.D) { x0 = Math.min(x0, d[0] - 2); y0 = Math.min(y0, d[1] - 2); x1 = Math.max(x1, d[0] + 3); y1 = Math.max(y1, d[1] + 3); } BM.b = [x0, y0, x1 - x0, y1 - y0]; }
    const ph = Math.floor(t / 70) % 5; let im = BM.im[ph]; const b = BM.b; if (!im) { im = BM.im[ph] = mk(b[2], b[3]); const g = im.getContext('2d'); for (const d of BM.D) dot(g, d, ph, -b[0], -b[1]); }
    W3D.at(BM.ax, BM.ay, FY); lx.drawImage(im, X(BM.ax) + b[0], Y(BM.ay) + b[1]); BM.ph = ph; }
  /* the mirror you would turn: a rim of light runs round its stone */
  const RIM = {k: '', D: []}; function rim(t) { const i = dpPzNear(WL.me); if (i < 0) return; const H = W3D.cur.H, c = dpPzXY(DPZ.mir[i][0], DPZ.mir[i][1]), q = P[DEEP].to(c[0], c[1]), k = i + '|' + H.yaw.toFixed(3) + H.tilt.toFixed(3) + DP.H.mir[i]; W3D.at(c[0], c[1], FY + 4);
    if (RIM.k !== k) { RIM.k = k; RIM.D = []; const o = H.at(q[0], FY + 4, q[1]), seen = new Set(); for (let j = 0; j < 72; j++) { const a = j / 72 * Math.PI * 2, x = q[0] + Math.cos(a) * 9.6, z = q[1] + Math.sin(a) * 9.6, p = H.at(x, FY + 4, z), X_ = Math.round(p[0] - o[0]), Y_ = Math.round(p[1] - o[1]), n = X_ + ',' + Y_; if (seen.has(n)) continue; seen.add(n); if (W3Q.open3(x, FY + 5, z)) RIM.D.push([X_, Y_]); } }
    const ph = Math.floor(t / 90), ox = X(c[0]), oy = Y(c[1]); RIM.D.forEach((d, j) => px((j + ph) % 12 < 3 ? '#ffffff' : '#c9a2ff', ox + d[0], oy + d[1])); }
  /* what of it passes in front of somebody goes over them again; and the star where it strikes */
  function beam2(people, t) { const B = DP.H.beam, H = W3D.cur.H; if (!B || !BM.D.length) return; for (const p of people) { const q = P[DEEP].to(p.x, p.y), z = H.deep(q[0], q[1]), a = H.at(q[0], FY, q[1]); W3D.at(BM.ax, BM.ay, FY); const o = H.at(...(() => { const u = P[DEEP].to(BM.ax, BM.ay); return [u[0], FY, u[1]]; })()), x0 = a[0] - o[0], y0 = a[1] - o[1];
      for (const d of BM.D) if (d[4] > z && Math.abs(d[0] - x0) < 18 && d[1] < y0 + 6 && d[1] > y0 - 44) dot(lx, d, BM.ph, X(BM.ax), Y(BM.ay)); lx.globalAlpha = 1; }
    const e = BM.D[BM.D.length - 1]; if (Math.floor(t / 70) % 2) { W3D.at(BM.ax, BM.ay, FY); const x = X(BM.ax) + e[0], y = Y(BM.ay) + e[1]; px('#ffffff', x - 2, y, 5, 1); px('#ffffff', x, y - 2, 1, 5); } }

  /* ---------- a shaft of light from far above, down to its pool: made once a size ---------- */
  const SHF = {}; function shaft(x, y, r, a) { const w = Math.round(r * .95), h = 150; let c = SHF[w]; if (!c) { c = SHF[w] = mk(w * 2 + 34, h); const g = c.getContext('2d'); for (let j = 0; j < h; j++) { const k = j / h; for (let i = -w; i <= w; i++) { const e = Math.min(1, (1 - Math.abs(i) / w) * 1.9), n = Math.min(4, Math.floor(k * e * 3.4 + (SEA_BAY[(j & 3) * 4 + (i + 400 & 3)] + .5) / 16)); if (!n) continue; g.fillStyle = ['', '#071a24', '#0e2e3e', '#164458', '#1d5870'][n]; g.fillRect(w + i + Math.round((h - j) * .15), j, 1, 1); } } }
    const p = W3D.at(x, y, FY); if (p[0] < -60 || p[0] > cam.lw + 60 || p[1] < 0 || p[1] > cam.lh + h) return; lx.globalCompositeOperation = 'lighter'; lx.globalAlpha = a; lx.drawImage(c, X(x) - w, Y(y) - h); lx.globalAlpha = 1; lx.globalCompositeOperation = 'source-over'; }

  /* ---------- the crawlers' eyes burn in the dark ---------- */
  const CW = {}, CID = new WeakMap(); let cid = 0; const idc = c => { let i = CID.get(c); if (!i) CID.set(c, i = ++cid); return i; };
  const crawler = (k, lit, hot) => { const n = k + lit + hot; return CW[n] || (CW[n] = sketch(11, DP_CR[k].height, c => { const w = c.width, h = c.height, y = h - (hot ? 5 : 4); lx.drawImage(DP_CR[k], 0, 0); if (!lit) { lx.globalCompositeOperation = 'multiply'; lx.fillStyle = '#5f6690'; lx.fillRect(0, 0, w, h); lx.globalCompositeOperation = 'destination-in'; lx.drawImage(DP_CR[k], 0, 0); lx.globalCompositeOperation = 'source-over'; }
    for (const x of [3, 7]) { px(hot ? '#ffffff' : '#d29cff', x, y); if (hot) px('#e59cff', x + (x < 5 ? -1 : 1), y); } })); };
  const PRL = {}, pearl = (dim, tw) => PRL[dim + '|' + tw] || (PRL[dim + '|' + tw] = sketch(13, 9, () => dpPearlDraw(6, 4, tw ? 0 : 200, dim ? .2 : 1)));
  function things(m, t) { const out = [], H = DP.H, Q = S(), tt = t / 1000, near = (x, y, d) => Math.hypot(x - m.x, y - m.y) < d;
    for (const c of H.crawl) { if (!near(c.x, c.y, 260)) continue; const hot = c.st === 'tele' || c.st === 'lunge' ? 1 : 0, q = P[DEEP].to(c.x, c.y), lit = W3D.cur.H.light(q[0], FY, q[1])[0] > .72 ? 1 : 0, sh = c.st === 'tele' ? Math.round(Math.sin(c.ph * 40)) : 0;
      const im = c.dead ? dpEaten(DP_CR.s, Math.min(1, c.dead / .6)) : pic(crawler(c.st === 'tele' ? 't' : Math.floor(c.ph * 3) % 2 ? 'a' : 'b', lit, hot)); out.push({img: im, x: c.x - 5 + sh, y: c.y - im.height + 1, base: c.y, glow: true, w3k: 'dpc' + idc(c)}); }
    if (H.pearl && !H.taken) { const im = pic(pearl(H.c > .35 ? 0 : 1, Math.floor(t / 160) % 6 === 0)); out.push({img: im, x: m.x + (m.dir === 'left' ? -11 : 11) - 6, y: m.y - 28 + Math.round(Math.sin(tt * 2.4) * 1.5), base: m.y + .6, w3k: 'dppearl', glow: true}); }
    if (!H.taken || H.take && H.take.t < 3.4) { const A = Q.altar, tk = H.take ? H.take.t : 0, up = ease(ramp(tk, .2, 2.2)), fx = lerp(A[0], m.x, up), fy = lerp(A[1], m.y, up), hi = lerp(37, 40, up) + Math.round(Math.sin(tt * 1.6) * 1.5);
      const f = near(A[0], A[1], 300) && stackFrame('dp_lantern', 0, Math.floor(t / (tk > 0 ? 40 : 130)) % 48); if (f) out.push({img: pic(f), x: fx - (f.width >> 1), y: fy - hi - f.height + 8, base: fy + (up > .5 ? 1 : .5), w3k: 'dplant', glow: true}); }
    return out; }

  /* bubbles come up off the floor round you */
  function bubbles(m, dt) { DP.bubT -= dt; if (DP.bubT <= 0 && DP.bub.length < DPN.bubCap) { DP.bubT = .12; const x = m.x + (Math.random() - .5) * 280, y = m.y + (Math.random() - .5) * 340; if (x > 0 && y > 0 && x < DPH.w && y < DPH.h && DP.base[Math.round(y) * DPH.w + Math.round(x)]) DP.bub.push({x, y, h: 2, t: 0, l: dpR(1.4, 2.6), ph: Math.random() * 6}); }
    for (let i = DP.bub.length - 1; i >= 0; i--) { const b = DP.bub[i]; b.t += dt; if (b.t > b.l) { DP.bub.splice(i, 1); continue; } b.h = (b.h || 0) + 16 * dt; if (W3D.hid(b.x, b.y, FY + b.h)) continue; W3D.at(b.x, b.y, FY + b.h); const x = X(b.x) + Math.round(Math.sin(b.t * 4 + b.ph) * 1.5), y = Y(b.y); lx.globalAlpha = Math.min(1, (b.l - b.t) * 2) * .7; lx.fillStyle = '#bfefff';
      if (b.t > b.l * .5) { lx.fillRect(x - 1, y, 1, 1); lx.fillRect(x + 1, y, 1, 1); lx.fillRect(x, y - 1, 1, 1); lx.fillRect(x, y + 1, 1, 1); } else lx.fillRect(x, y, 1, 1); } lx.globalAlpha = 1; }
  /* the shadows of fish far overhead slide over the floor */
  function fish(dt, t) { for (const f of DP.fish) { f.x += f.v * f.dir * dt; if (f.x < -40) f.x = 616; if (f.x > 616) f.x = -40; const y = f.y + Math.sin(t / 1400 + f.ph) * 8, B = DP.base, on = (a, b) => { const i = Math.round(b) * DPH.w + Math.round(a); return a > 0 && a < DPH.w && !!B[i]; }; if (!on(f.x, y) || !on(f.x - 9, y) || !on(f.x + 9, y) || W3D.hid(f.x, y, FY + 1)) continue; W3D.at(f.x, y, FY); const X_ = X(f.x), Y_ = Y(y); if (X_ < -20 || X_ > cam.lw + 20 || Y_ < -10 || Y_ > cam.lh + 10) continue;
      lx.globalAlpha = .22; px('#02060e', X_ - 6, Y_ - 1, 12, 3); px('#02060e', X_ - 4, Y_ - 2, 8, 5); px('#02060e', X_ + (f.dir > 0 ? -9 : 6), Y_ - 2, 3, 5); lx.globalAlpha = 1; } }
  function sparks() { for (const p of DP.parts) { W3D.at(p.x, p.y, FY + p.h); lx.globalAlpha = 1 - p.t / p.l; lx.fillStyle = p.col; lx.fillRect(X(p.x), Y(p.y), 1, 1); } lx.globalAlpha = 1; }

  /* ================= BRINEKIN DEEP, AT SEA ================= the lagoon glows from below, rings spread, Koral comes up in the middle of it; then it takes you down */
  const PV = {}; const ground = () => { const H = W3D.cur.H, o = H.at(0, 0, 0), a = H.at(100, 0, 0), b = H.at(0, 0, 100), s = Math.hypot(a[0] - o[0], b[0] - o[0]) / 100; return [s, s * Math.sin(H.tilt)]; };   // a circle on the water is an oval on the screen: how wide and how high a step is
  const violet = (rx, ry) => { rx = Math.round(rx); ry = Math.round(ry); const k = rx + '|' + ry; if (PV[k]) return PV[k]; const c = PV[k] = mk(rx * 2 + 1, ry * 2 + 1), g = c.getContext('2d'); for (let j = 0; j < c.height; j++) for (let i = 0; i < c.width; i++) { const e = Math.hypot((i - rx) / rx, (j - ry) / ry); if (e >= 1) continue; const n = Math.min(4, Math.floor((1 - e) * 5 + (SEA_BAY[(j & 3) * 4 + (i & 3)] + .5) / 16)); if (!n) continue; g.fillStyle = ['', '#5a2ab8', '#7a3ede', '#a468f4', '#dcb8ff'][n]; g.fillRect(i, j, 1, 1); } return c; };
  const oval = (cx, cy, r, q, col, a) => { if (a <= 0 || r < 3) return; lx.globalAlpha = Math.min(1, a); lx.fillStyle = col; const n = Math.max(16, Math.round(r * 2.4)); for (let k = 0; k < n; k++) { if (k % 5 > 2) continue; const an = k / n * TAU2; lx.fillRect(Math.round(cx + Math.cos(an) * r * q[0]), Math.round(cy + Math.sin(an) * r * q[1]), 2, 1); } lx.globalAlpha = 1; };
  /* A THING AT A HEIGHT: up3(x, y, h) says how high the foot of the picture at that spot is (on a deck, in the air, or on the still water: what stands in front of it is then not worked out again for every little wave) */
  const UPS = []; const up3 = (x, y, h) => { UPS.push([x, y, h]); }; { const p = P[SEA], g0 = p.gy; p.gy = (x, y, e) => { if (!e) for (const q of UPS) if (Math.abs(x - q[0]) < .02 && Math.abs(y - q[1]) < .02) return q[2]; return g0(x, y, e); }; const fr = SEH.frame; SEH.frame = function () { UPS.length = 0; return fr.apply(this, arguments); }; }
  D3.koral = (out, t) => { const A = DP.A, L = dpLag(); if (!A || !KRA.ok) return; const tt = t / 1000, R = L[2] - 6, gl = A.ph === 'glow' ? ramp(A.t, 0, 2) : A.ph === 'pull' ? 1 + ramp(A.t, 0, 2) : 1, box = [L[0] - 98, L[1] - 104, 196, 158]; up3(L[0], L[1] - .5, 10); up3(L[0], L[1], 10);
    out.push({img: SEA_BLANK, x: 0, y: 0, base: L[1] - .5, w3k: 'dppool', glow: true, w3b: box, after() { const cx = X(L[0]), wl = Y(L[1]), q = ground(), rr = R * (.55 + .4 * Math.min(1, gl)) + Math.sin(tt * 2) * 1.5, im = violet(Math.round(rr * q[0] / 3) * 3, Math.round(rr * q[0] / 3) * 3 * q[1] / q[0]);
      lx.globalAlpha = Math.min(.72, .42 * gl); lx.drawImage(im, cx - (im.width >> 1), wl - (im.height >> 1)); lx.globalAlpha = 1;
      for (let i = 0; i < 4; i++) { const u = (A.t * (A.ph === 'pull' ? 1.6 : .7) - i * .6) % 2.4 / 2.4; if (u > 0) oval(cx, wl, 6 + u * (R - 6), q, '#efe4ff', (1 - u) * .9); }
      if (A.ph === 'pull') { lx.globalAlpha = .85 * ramp(A.t, 0, 1.6); lx.fillStyle = '#f4ecff'; for (let i = 0; i < 64; i++) { const u = (A.t * .9 + i * .13) % 1, a = i / 64 * TAU2 + A.t * 3 + u * 2, r = (R - 2) * (1 - u); lx.fillRect(Math.round(cx + Math.cos(a) * r * q[0]), Math.round(wl + Math.sin(a) * r * q[1]), 2, 1); } lx.globalAlpha = 1; } }});
    if (A.ph === 'pull') { if (Math.random() < .6) { const a = Math.random() * TAU2, r = R * (.5 + Math.random() * .5); SEA3F.foam(L[0] + Math.cos(a) * r, L[1] + Math.sin(a) * r, -Math.sin(a) * 26 - Math.cos(a) * 16, Math.cos(a) * 26 - Math.sin(a) * 16, .9, 1); } }
    if (A.ph === 'glow' || A.ph === 'pull') return; const KK = krKoral('idle'); if (!KK) return; const im = KK.im, F = KK.F;
    const rp = A.ph === 'rise' ? A.t : A.ph === 'after' ? A.t + 2 : 9, gone = A.ph === 'sink' ? 1 - ramp(A.t, 1.4, 2.8) : 1, fin = ease(ramp(rp, .1, 2.6)) * gone, clear = ramp(rp, .8, 3.4), up = A.up, dt = DP.kt ? Math.min(.05, (t - DP.kt) / 1000) : .016; DP.kt = t;
    if (up > .03 && up < .97 && Math.random() < .7) { const a = Math.random() * TAU2; SEA3F.foam(L[0] + Math.cos(a) * 34, L[1] + Math.sin(a) * 20, Math.cos(a) * 24, Math.sin(a) * 24, .8, Math.random() < .4 ? 2 : 1); } if (up > .12 && !A.brk) { A.brk = 1; for (let i = 0; i < 9; i++) { const a = i / 9 * TAU2; SEA3F.spray(L[0] + Math.cos(a) * 30, L[1] + Math.sin(a) * 18, 2); } SEA3F.ring(L[0], L[1], 9); }
    out.push({img: SEA_BLANK, x: 0, y: 0, base: L[1], w3k: 'dpkoral', w3b: [L[0] - 98, L[1] - 134, 196, 158], after() { const cx = X(L[0]), wl = Y(L[1]), q = ground(), sw = Math.round(Math.sin(tt * .9) * 1.4 * up), bob = Math.round(Math.sin(tt * 1.3) * 1.5 * up), x0 = Math.round(cx - F.ax + sw), top = Math.round(wl - F.gy - 12 + (1 - up) * (F.h + 8) + Math.round((1 - fin) * 18) + bob), RD = Math.round(lerp(120, 40, up) / 8) * 8, pour = A.ph === 'sink' ? .5 : up < 1 ? 1 : Math.max(0, 1 - (A.t - 7) / 1.8);
      lx.save(); lx.beginPath(); lx.ellipse(cx, wl, R * q[0], R * q[1], 0, 0, TAU2); lx.rect(cx - 112, wl - 170, 224, 166); lx.clip();
      krKoralSea({im, sx: 0, F, x0, top, wl, cx, sw, up, RD, subs: [[fin * (1 - clear) * .42, 'rgba(40,30,96,.7)'], [fin * clear * .6, 'rgba(60,90,170,.45)']], pour, t, dt, mute: false, key: KK.key}, DP.ks || (DP.ks = {})); lx.restore();
      if (up > 0) KK.eyes.forEach((e, i) => { const y = top + F.gy + e[1]; if (y < wl) lightsNow([[L[0] + sw + e[0], L[1] + y - wl, 7, '255,140,255', .8 * up, 10 + i]], t); }); }}); };
  /* a film is on: no buttons to press by accident (Dive would have thrown you out of the boat in the middle of it) */
  const FILM = []; { const st = document.createElement('style'); st.textContent = 'body.rfilm .rndBtn,body.rfilm #pqBtn,body.rfilm #fishRodBtn{visibility:hidden!important;pointer-events:none!important}'; document.head.appendChild(st); let was = false; setInterval(() => { let on = false; for (const f of FILM) try { on = on || !!f(); } catch (e) {} if (on !== was) { was = on; document.body.classList.toggle('rfilm', on); } }, 60); }
  FILM.push(() => DP.A || DP.H && locOf() === DEEP && (DP.H.take || DP.H.door === 1));
  /* where the camera looks: from your boat to the lagoon, and up at him */
  D3.cam = () => { const A = DP.A, L = dpLag(), B = OC.boat, k = A.ph === 'glow' ? ease(ramp(A.t, 0, 2.2)) : A.ph === 'after' ? ease(ramp(A.t, 0, 1.6)) : 1; return [lerp(B.x, L[0], k), lerp(B.y, L[1], k), lerp(16, 10 + 34 * (A.up || 0), k)]; };
  /* THE LANTERN ON THE RECKONING'S BOW, from the moment it is yours */
  D3.bow = (out, m, t) => { const B = PQ.ship; if (!DP.lantOk || !B || !dpHasLantern() || !(window.krLaunched && krLaunched()) || DP.A && DP.A.ph !== 'after' || Math.hypot(B.x - m.x, B.y - m.y) > 520 || !window.DECK3) return;
    const p = nvOn(B, 0, 33, 17), fl = .85 + .15 * Math.sin(t * .011) * Math.sin(t * .0047), im = LANT || (LANT = sketch(11, 17, () => LT.forEach((r, j) => [...r].forEach((k, i) => { if (LC[k]) px(LC[k], i, j); })))); up3(p[0], p[1], 10 + p[2]);
    out.push({img: SEA_BLANK, x: 0, y: 0, base: p[1], w3k: 'dpbow', glow: true, w3b: [p[0] - 22, p[1] - 34, 44, 46], after() { const x = X(p[0]), y = Y(p[1]); lx.globalAlpha = .34 * fl; lx.drawImage(violet(18, 18), x - 18, y - 27); lx.globalAlpha = 1; lx.drawImage(im, x - 5, y - 17); lx.fillStyle = fl > .9 ? '#ffffff' : '#f0d0ff'; lx.fillRect(x, y - 9, 1, 2); }}); };
  let LANT = null; const LC = {K: '#1a1430', g: '#8fd14f', G: '#5a9a36', s: '#b8d8e0', S: '#6f8a98', p: '#b45cf0', P: '#f0c8ff', d: '#3a2560'};
  const LT = ['....KKK....', '....KsK....', '..KKKKKKK..', '.KggsgggGK.', 'KgsggGgGgGK', 'KKKKKKKKKKK', '.KsKdpdKSK.', '.KsKpPpKSK.', '.KsKpPpKSK.', '.KsKpPpKSK.', '.KsKpppKSK.', '.KsKdpdKSK.', '.KKKKKKKKK.', '.KsgssgsSK.', 'KsgsssssgSK', 'KSSSSSSSSSK', 'KKKKKKKKKKK'];

  /* ---------- the picture ---------- */
  D3.draw = (m, people, dt, t) => { const H = DP.H, Q = S(), f = W3D.cur; lamp(f);
    /* the pearl shines where it is dark: where a lamp or a shaft lights the floor already, it adds nothing */
    const has = H.pearl && !H.taken; if (has) { const kk = POOL.k, all = POOL.all; POOL.k = POOL.all = 0; const l = f.H.light(...(() => { const q = P[DEEP].to(m.x, m.y); return [q[0], FY, q[1]]; })())[0]; POOL.k = kk; POOL.all = all; POOL.want = clamp(1.5 - l, .35, 1); } else POOL.want = 0;
    POOL.k += (POOL.want - POOL.k) * Math.min(1, dt * 5); POOL.x = m.x; POOL.y = m.y; POOL.r = has ? dpPearlR() : POOL.r; POOL.all = H.take ? ease(ramp(H.take.t, .3, 2.4)) : 0;
    if (POOL.all > 0) { W3D.whole(); lx.globalCompositeOperation = 'color-dodge'; const k = POOL.all, w = v => Math.round(v * k); px(`rgb(${w(132)},${w(96)},${w(112)})`, 0, 0, cam.lw, cam.lh); lx.globalCompositeOperation = 'source-over'; }
    for (const s of Q.shafts) shaft(s[0], s[1], s[2], 1); shaft(Q.prism[0], Q.prism[1], 11, .9);
    pool(m.x, m.y, POOL.r, POOL.k * (.92 + .08 * Math.sin(t * .004)));
    { const A = Q.altar; if ((!H.taken || H.take && H.take.t < 3.4) && Math.hypot(A[0] - m.x, A[1] - m.y) < 280) { const tk = H.take ? H.take.t : 0, up = ease(ramp(tk, .2, 2.2)), x = lerp(A[0], m.x, up), y = lerp(A[1], m.y, up); W3D.at(x, y, FY + 44); lightsNow([[x, y, 34 + 40 * POOL.all, '150,80,240', .3 + .2 * POOL.all, 41]], t); } }
    fish(dt, t); rim(t); beam(t);
    if (H.intro) for (const p of people) if (p.e === m) p.alpha = ramp(H.intro.t, .2, 1.2);
    const hits = drawScene(people, null, null, things(m, t));
    beam2(people, t); sparks(); W3D.at(m.x, m.y); wlFx(dt, m.loc); drawPuffs(dt); bubbles(m, dt);
    H.hit = Math.max(0, H.hit - dt * 1.8); W3D.whole();
    if (H.hit > 0 || H.flash > 0) px(H.hit > 0 ? `rgba(90,20,120,${(.35 * H.hit).toFixed(3)})` : `rgba(220,180,255,${(.18 * H.flash).toFixed(3)})`, 0, 0, cam.lw, cam.lh);
    if (H.intro) px(`rgba(230,240,255,${(.8 * (1 - ramp(H.intro.t, 0, 1.2))).toFixed(3)})`, 0, 0, cam.lw, cam.lh);
    W3D.at(m.x, m.y); return hits; };

  /* ================= WRECK REEF ================= (reef.js: rf3()) the wrecks, planks, mast and lamp are blocks. Here: the four ghosts, the glint of what they lost, the crew's walk out to her and their
     places on her deck, the crows on the mast, the low mist on the water */
  const R3 = window.RF3 = {}, gpic = (k, f, vis) => { const im = rfGhostImg(k, f, vis); return im && pic(im); };
  const inSea = () => { const f = W3D.F.seaship; return f && f.ok ? f.H : null; }, blk = (x, y, up) => { const q = P[SEA].to(x, y); return inSea().gy(q[0], q[1], up); };
  const spill = (() => { const C = {}; return (rx, ry, cols) => { const k = rx + cols; if (C[k]) return pic(C[k]); const c = C[k] = mk(rx * 2 + 1, ry * 2 + 1), g = c.getContext('2d', RF2D); for (let j = 0; j < c.height; j++) for (let i = 0; i < c.width; i++) { const e = Math.hypot((i - rx) / rx, (j - ry) / ry); if (e >= 1) continue; const n = Math.min(cols.length, Math.floor((1 - e) * (cols.length + 1) + (SEA_BAY[(j & 3) * 4 + (i & 3)] + .5) / 16)); if (!n) continue; g.fillStyle = cols[n - 1]; g.fillRect(i, j, 1, 1); } return pic(c); }; })();
  /* they shine a little of themselves, day and night: a ghost is never as dark as the sand he stands on. h = how high his feet are (else on the ground) */
  R3.ghost = (out, k, x, y, vis, t, free, h, bare) => { const fl = free ? {f: 1, j: 0} : rfFlick(k, t), im = gpic(k, fl.f, vis); if (!im) return; const f2 = Math.round(Math.sin(t / 650 + RF_K.indexOf(k) * 1.7) * 1.5) + 2; if (h != null) up3(x, y, h);
    if (!bare && vis > .3) { const s = spill(17, 9, free ? ['#4f9a8a', '#8fd8c4', '#c8fff0'] : ['#2f6a66', '#5aa79c', '#8fd0c4']); out.push({img: s, x: x - 17, y: y - 9, base: y, alpha: .5 * vis, glow: true, w3k: 'rfs' + k}); out.push({img: RF_SHADOW, x: x - 5, y: y - 1, base: y, alpha: .8, w3k: 'rfd' + k}); }
    out.push({img: im, x: x - im.width / 2 + fl.j, y: y - im.height + 1 - f2, base: y, glow: true, w3k: 'rfg' + k}); };
  /* the ghosts' pictures are made ready one at a time while you are still sailing up */
  R3.warm = () => { if (!RF.gh || R3.w >= 40 || SEA3F.S3.miss || (R3.wn = (R3.wn | 0) + 1) % 5) return; const n = R3.w = (R3.w | 0) + 1; pic(RF.gh[RF_K[(n - 1) % 4]][(n - 1 >> 2) & 1][n - 1 >> 3]); };
  for (const c of [...RF_CROW, ...RF_GLINT, RF_SHADOW]) pic(c);
  R3.glints = (out, t) => { for (const k of RF_K) { if (rfHeld(k) || rfFreed(k)) continue; const p = rfAt(RF.J.isle.spots.item[k]), n = Math.floor((t / 260 + RF_K.indexOf(k) * 1.3) % 5); if (n > 1) continue; const im = pic(RF_GLINT[n]); out.push({img: im, x: p[0] - 2, y: p[1] - 9, base: p[1], glow: true, w3k: 'rfl' + k}); } };
  /* a finger on somebody: on their picture, not on the ground behind them. x, y = the ground under the finger; p = where they stand */
  const overThem = (x, y, p, h) => { const a = SEA3F.scr(x, y), b = SEA3F.scr(p[0], p[1], h), s = 1; return Math.abs(a[0] - b[0]) < 13 * s && a[1] > b[1] - 40 && a[1] < b[1] + 6; };
  /* they stand close together: the one in front is the one you touched. And you walk up to him from your side, never into the middle of the others (you would stand behind one of them) */
  R3.tapped = (x, y) => { let k = null, by = -1e9, l = null, ld = 1e9; const a = SEA3F.scr(x, y); for (const q of RF_K) { const p = rfGhostAt(q), s = SEA3F.scr(p[0], p[1]), dx = Math.abs(a[0] - s[0]), dy = a[1] - s[1]; if (dx < 11 && dy > -31 && dy < 2 && s[1] > by) { by = s[1]; k = q; } if (overThem(x, y, p) && dx < ld) { ld = dx; l = q; } } return k || l; };   // (on himself first; only then the room around him)
  R3.beside = (k, m) => { const p = rfGhostAt(k); let b = null, bd = 1e9; for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, x = p[0] + Math.cos(a) * 15, y = p[1] + Math.sin(a) * 15; if (!wlOk(SEA, x, y) || seaMode(x, y) !== 'land' || RF_K.some(q => q !== k && Math.hypot(rfGhostAt(q)[0] - x, rfGhostAt(q)[1] - y) < 15)) continue; const d = Math.hypot(m.x - x, m.y - y); if (d < bd) { bd = d; b = [x, y]; } } return b || nearOk(SEA, p[0], p[1] + 14); };
  /* their places on her deck: the captain by the steps to the high deck, a gun each for Tom and Ellis, Bram at the foremast. As near to that as feet can stand */
  const PLACE = {capt: [9, -15], deck: [12, 9], nav: [-12, 9], bosun: [-7, 26]}, SPOT = {}; const spot3 = k => { if (SPOT[k]) return SPOT[k]; const d = PLACE[k], q = DECK3.map && DECK3.map() ? DECK3.near(d[0], d[1]) : null; return q ? SPOT[k] = q : d; };
  R3.deck = (B, k) => { const s = spot3(k), p = nvOn(B, s[0], s[1], nrZ(s[0], s[1])); return [p[0], p[1], 10 + p[2]]; };
  R3.crew = (out, t) => { const B = PQ.ship, m = WL.me; if (Math.hypot(B.x - m.x, B.y - m.y) > 480 || !window.DECK3) return; for (const k of RF_K) { if (!rfJoined() && !(RF.cut.g.find(g => g.k === k) || {}).on) continue; const p = R3.deck(B, k); R3.ghost(out, k, p[0], p[1], 1, t, true, p[2], true); } };
  /* the walk out to her: over the sand, over the water, and up over her rail */
  R3.walk = (out, t) => { const C = RF.cut; for (const g of C.g) { if (g.vis <= 0 || C.B && g.on) continue; let h = Math.max(10, SEA3F.up(g.x, g.y)); if (C.B && C.ph !== 'lines') { const d = Math.hypot(g.tx - g.x, g.ty - g.y), p = R3.deck(C.B, g.k); h = lerp(h, p[2], ease(ramp(-d, -52, -24))); } R3.ghost(out, g.k, g.x, g.y, g.vis, t, true, h, h > 24); } };
  R3.cam = () => { const C = RF.cut; let x = 0, y = 0, n = 0; for (const g of C.g) if (g.vis > 0 && !(C.B && g.on)) { x += g.x; y += g.y; n++; } if (C.B && C.ph !== 'lines') { x += C.B.x * 2; y += C.B.y * 2; n += 2; } return n ? [x / n, y / n, 22] : null; };
  FILM.push(() => RF.cut);

  /* the crows: on the very top of the mast and of the stump, wherever those are in the blocks; round the wrecks and home */
  let PERCH = null; const TOPS = [[300, 336, 74, 104, 50], [262, 288, 74, 104, 50], [348, 374, 74, 104, 50], [364, 396, 246, 276, 36]];
  function perches() { const I = RF.I, c = RF.J.isle.spots.ghost.capt; if (!inSea() || SEA3F.S3.miss) return null; if (!PERCH) { if (blk(I.x + c[0], I.y + c[1]) < 12) return null; PERCH = {i: 0, y: TOPS[0][2], b: null, L: []}; }
    const Q = PERCH, q = TOPS[Q.i]; if (!q) return Q.L; for (let x = q[0]; x <= q[1]; x += 2) { const h = blk(I.x + x, I.y + Q.y, 230); if (h > q[4] && (!Q.b || h > Q.b[2])) Q.b = [I.x + x, I.y + Q.y, h]; }   // (a row a picture)
    if ((Q.y += 2) > q[3]) { if (Q.b) Q.L.push(Q.b); Q.b = null; if (TOPS[++Q.i]) Q.y = TOPS[Q.i][2]; } return null; }
  R3.crows = (m, dt) => { if (!RF.crows3) { if (!rfNear(m, 520)) return; const L = perches(); if (!L) return; RF.crows3 = L.map((p, i) => ({p, x: p[0], y: p[1], h: p[2], st: 'sit', t: rfRnd(4, 14) + i * 3, a: 0, r: rfRnd(40, 70), ph: Math.random() * 6})); }
    for (const c of RF.crows3) { const p = c.p; c.t -= dt; if (c.st === 'sit') { if (c.t <= 0) { c.st = 'fly'; c.t = rfRnd(6, 11); c.a = 0; if (rfNear(m, 380)) sfx('rf_caw'); } }
      else if (c.st === 'fly') { c.a += dt * .7; const k = Math.min(1, c.a * 1.2), tx = p[0] + (Math.cos(c.a) - 1) * c.r, ty = p[1] + Math.sin(c.a) * c.r; c.x = tx; c.y = ty; c.h = p[2] + 22 * k + Math.sin(c.a * 2.3) * 4 * k; if (c.t <= 0) c.st = 'home'; }
      else { const dx = p[0] - c.x, dy = p[1] - c.y, dh = p[2] - c.h, d = Math.hypot(dx, dy, dh); if (d < 2) { c.x = p[0]; c.y = p[1]; c.h = p[2]; c.st = 'sit'; c.t = rfRnd(8, 20); } else { const s = Math.min(d, 46 * dt) / d; c.x += dx * s; c.y += dy * s; c.h += dh * s; } } } };
  R3.crowObjs = (out, t) => { for (const [i, c] of (RF.crows3 || []).entries()) { const sit = c.st === 'sit', im = pic(sit ? RF_CROW[0] : RF_CROW[1 + Math.floor(t / 140 + c.ph) % 2]); up3(c.x, c.y, c.h); out.push({img: im, x: c.x - 3, y: c.y - im.height + 1, base: c.y, flip: sit && Math.floor(t / 2600 + c.ph) % 3 === 0, w3k: 'rfc' + i}); } };

  /* the mist: long low banks of it lying on the water between the bars, in the game's own dots, each drifting a few steps to and fro */
  let MIST = null, MQ = null; const bank = n => { const w = 118, h = 20, c = mk(w, h), g = c.getContext('2d', RF2D); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const ex = Math.abs(x - w / 2) / (w / 2), v = seaNoise(x * .7 + n * 311, y * 3 + n * 97, 26), top = h * (.18 + .5 * ex * ex + .35 * (1 - v)), k = (y < top ? 0 : clamp((y - top) / 7, 0, 1)) * (1 - ex * ex * ex) * (y > h - 5 ? (h - y) / 5 : 1); if (k * 9.5 > SEA_BAY[(y & 3) * 4 + (x & 3)] + .5) { g.fillStyle = RF_MISTC[v > .62 ? 3 : v > .48 ? 2 : 1]; g.fillRect(x, y, 1, 1); } } return c; };
  function mistMake() { const Q = MQ || (MQ = {im: [], L: [], i: 0, rnd: (s => () => (s = s * 16807 % 2147483647) / 2147483647)(4711)}), I = RF.I; if (Q.im.length < 4) { Q.im.push(bank(Q.im.length)); return null; }   // (a bit of it a picture)
    for (let n = 0; n < 12 && Q.L.length < 11 && Q.i < 400; n++, Q.i++) { const x = I.x - 70 + Q.rnd() * (I.w + 140), y = I.y - 60 + Q.rnd() * (I.h + 130), ph = Q.rnd() * 6; if ([-44, -22, 0, 22, 44].some(d => seaMode(x + d, y) === 'land') || Q.L.some(q => Math.abs(q[0] - x) < 104 && Math.abs(q[1] - y) < 62)) continue; Q.L.push([Math.round(x), Math.round(y), Q.im[Q.L.length % 4], ph]); } return Q.L.length >= 11 || Q.i >= 400 ? Q.L : null; }
  R3.mist = (out, t, m) => { if (!MIST) { if (!SEA_WM.reef || !(MIST = mistMake())) return; } MIST.forEach((q, i) => { if (Math.abs(q[0] - m.x) > 330 || Math.abs(q[1] - m.y) > 420) return; const x = q[0] + Math.round(Math.sin(t / 5200 + q[3]) * 9); up3(x, q[1], 10); out.push({img: pic(q[2]), x: x - 59, y: q[1] - 15, base: q[1], alpha: .8, w3k: 'rfm' + i}); }); };

  /* ================= SMUGGLER'S COVE ================= (smug.js: sm3()) the cliffs, the den, the stall, the torches and their light are blocks. Here: The Red Widow at anchor and in the duel, her colours
     coming down, who a finger is on, and the Black Sails on The Reckoning */
  const C3 = window.SM3 = {}, fleet = () => { const w = window.DECK3 && DECK3.page(), F = w && w.FLEET; return F && F.ready ? F : null; }, widow = () => { const F = fleet(), S = F && F.KIND_.widow; return S && S.k === 'widow' ? S : null; };
  C3.wait = () => !inSea() || !!SEA3F.S3.miss;
  /* put down somewhere else: the camera is there at once, it does not fly over */
  C3.snap = () => { const H = inSea(), m = WL.me; if (!H || !m) return; const h = SEA3F.up(m.x, m.y); SEA3F.S3.look = null; SEA3F.S3.cy = h; H.look = null; H.put(...SEA3F.to(m.x, m.y)); H.me.cy = h; H.snap(); };
  C3.ready = () => new Promise((ok, no) => { const t0 = performance.now(), go = () => { if (widow()) return ok(); if (performance.now() - t0 > 15000) return no(new Error('offline')); setTimeout(go, 90); }; go(); });
  C3.her = () => SMG.anc || (SMG.anc = {x: SMN.anchor[0], y: SMN.anchor[1], a: SMN.anchor[2], ph: .7, k: 'smbrig', v: 0});   // (one and the same ship at her anchor and in the fight: she never jumps)
  C3.brig = (out, m, t) => { dye(); const D = SMG.duel; if (D && D.ph === 'fight') { const H = D.H; if (H && H.strike) colours(ease(Math.min(1, H.strike.t / 2.6))); return; }
    if (Math.hypot(m.x - SMN.anchor[0], m.y - SMN.anchor[1]) < 620 && widow()) seaBoatObjs(out, C3.her(), t, null, .7); };
  C3.end = () => { SMG.anc = null; colours(0); };
  // she has struck: no more aiming at her, and the round buttons stay away until the den
  const won = () => !!(SMG.duel && SMG.duel.H && SMG.duel.H.strike); FILM.push(() => SMG.scene || SMG.duel && (SMG.duel.ph !== 'fight' || won())); { const aim = nvAimTick; nvAimTick = function () { if (won()) { NV.aim = NV.hold = null; return; } return aim.apply(this, arguments); }; }
  /* her flag, cube by cube down behind the mainmast. k: 0 at the masthead, 1 on her deck */
  let FLAG = null; function colours(k) { const S = widow(); if (!S || !k && !FLAG) return; const w = DECK3.page(), G = w.eval('VMOD')[S.m]; if (!FLAG || FLAG.G !== G) { const row = w.eval('VPAL')[S.pal], C = ['38,34,48', '58,52,70', '210,58,50', '22,20,28'], L = []; for (let z = 26; z < 39; z++) for (let y = 64; y < G.h; y++) for (let x = 17; x < 23; x++) { const i = x + G.w * (y + G.h * z), c = row[G.T[i]]; if (c && C.includes(c[0] + ',' + c[1] + ',' + c[2])) L.push([i, G.T[i]]); } FLAG = {G, L, n: 0, on: L.map(q => q[0])}; }
    const n = Math.round(k * 44); if (n === FLAG.n) return; const T = G.T; FLAG.on.forEach((i, j) => { if (i >= 0) T[i] = 0; }); FLAG.n = n; FLAG.on = FLAG.L.map(([i, v]) => { const j = i - G.w * n; if (k >= 1 || T[j]) return -1; T[j] = v; return j; }); if (!k) FLAG.on = FLAG.L.map(([i, v]) => (T[i] = v, i)); w.eval('V3').revol(S.m); }
  /* where she stands to laugh at you on the beach: next to you, on dry ground */
  C3.beside = p => { for (const [a, b] of [[-22, 4], [-20, -10], [20, 4], [18, -12], [0, -20], [-16, 14]]) { const x = p[0] + a, y = p[1] + b; if (wlOk(SEA, x, y) && seaMode(x, y) === 'land' && Math.abs(seaHigh(x, y) - seaHigh(p[0], p[1])) < 8) return [x, y]; } return [p[0] - 22, p[1] + 4]; };
  C3.over = overThem; C3.stall = (x, y) => { const I = SMG.I, p = I.props.find(q => q.k === 'stall'); if (!p) return false; const a = SEA3F.scr(x, y), b = SEA3F.scr(I.x + p.x + 26, I.y + p.base - 12, seaHigh(I.x + I.spots.barkeep[0], I.y + I.spots.barkeep[1]) + 20); return Math.abs(a[0] - b[0]) < 32 && Math.abs(a[1] - b[1]) < 24; };
  /* THE BLACK SAILS: the cloth in The Reckoning's own list of colours dyed (the same table as island/ships.json, reck.dye). Changed only when you fly or stow them, or when her model is made anew */
  const DYE = {'8f8069': '17151f', 'c3b594': '232230', 'e2d7ba': '2f2e3e', 'a89878': '26202e', 'f5eedb': '40404e', 'd8ccae': '292837', 'a99a78': '3a2a3a', '857659': '2a1e2a', '8fa9b6': '2a2a36', '66808e': '1a1a24'}, DYED = new WeakMap();
  function dye() { const F = fleet(), B = typeof PQ !== 'undefined' && PQ.ship, k = B && B.k3; if (!F || !k || !k.startsWith('mine')) return; const S = F.KIND_[k]; if (!S || S.k !== k) return; const w = DECK3.page(), vp = w.eval('VPAL'), row = vp[S.pal], on = smSailsOn() && smS() >= 11, q = DYED.get(row); if (!row || !q && !on || q && q.on === on && q.n === row.length) return;
    const was = q ? q.was : new Map(); for (let i = 0; i < row.length; i++) { const c = row[i]; if (!c) continue; if (on) { const t = DYE[(c[0] << 16 | c[1] << 8 | c[2]).toString(16).padStart(6, '0')]; if (t && !was.has(i)) { was.set(i, c); row[i] = [parseInt(t.slice(0, 2), 16), parseInt(t.slice(2, 4), 16), parseInt(t.slice(4), 16), c[3]]; } } else if (was.has(i)) row[i] = was.get(i); } if (!on) was.clear(); DYED.set(row, {on, n: row.length, was});
    vp.push([]); }   // (a list more: that is how the 3D page knows it has to fetch the colours again)
})();
