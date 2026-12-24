/* ================= THE FOG, ROT ISLAND AND BLIGHT IN THE 3D WORLD (23 Dec 2026) ================= how it works: w3d.js, w3sea.js, mafia2-art/town3d/SEA-QUESTS-BRIEF.md
   fog.js, rot.js and blight.js go on running all of it (the lane, the steps, the talk, the fight, the coins). FOG3 is how it looks while the 3D world is there; without it (?flat=1) their own flat drawing is as it was.
   [STATE] (23 Dec 2026) DONE and played with real stick and button events in one go, from the fog's mouth to Blight's reward: the lane, the rematch (arms, head and coil are w3kraken.js's; fog.js puts the head up the picture, FOG3.up), won, lost, turned back, the fog parting; landing on Rot Island, crows, mist, pools, his talk, the workshop and hoard; THE WHOLE FIGHT WITH BLIGHT (window.BL3 below); back on the island beside your ship. bossfx.js draws in 3D (checked in the crypt, ossuary and Crab King's arena too). ?flat=1 still runs all of it.
   NOT DONE: nothing known. Never tried: a real phone. [/STATE] */
if (window.W3D && window.SEA3F) window.FOG3 = (() => {
  const S3F = SEA3F, on = () => !!(W3D.on && WL.me && WL.me.loc === SEA && sea3()), sea = () => sea3() && WL.me && WL.me.loc === SEA;
  /* the page of the 3D sea: the time of day, the boats and what they are made of */
  let F0 = null, G = null; const page = () => { const f = W3D.F.seaship; if (!f || !f.ok) return null; if (f !== F0) { F0 = f; G = f.el.contentWindow.eval('({kd:()=>Ucur.kd,veh:()=>VEH,mod:i=>VMOD[i],rows:rowsOf,kinds:()=>FLEET.KIND_,pals:VPAL})'); } return G; };

  /* ---------- where the game's map lies on the screen just now: one sum for a dot of it (the camera has no perspective). M.s(x, y, h) = the dot, M.g(sx, sy) = the spot of the calm sea under a dot ---------- */
  const M = {a: 0, b: 0, A: 1, B: 0, C: 0, D: 1, U: 1, det: 1, x: 0, y: 0, s(x, y, h) { const u = x - this.x, v = y - this.y; return [this.a + u * this.A + v * this.C, this.b + u * this.B + v * this.D - ((h == null ? 10 : h) - 10) * this.U]; },
    g(sx, sy) { const p = sx - this.a, q = sy - this.b; return [this.x + (p * this.D - q * this.C) / this.det, this.y + (q * this.A - p * this.B) / this.det]; }};
  function aim() { const m = WL.me, a = S3F.scr(m.x, m.y, 10), b = S3F.scr(m.x + 256, m.y, 10), c = S3F.scr(m.x, m.y + 256, 10), u = S3F.scr(m.x, m.y, 74); M.x = m.x; M.y = m.y; M.a = a[0]; M.b = a[1]; M.A = (b[0] - a[0]) / 256; M.B = (b[1] - a[1]) / 256; M.C = (c[0] - a[0]) / 256; M.D = (c[1] - a[1]) / 256; M.U = (a[1] - u[1]) / 64; M.det = M.A * M.D - M.B * M.C; return M; }
  const look = () => S3F.S3.look || (WL.me ? [WL.me.x, WL.me.y] : [0, 0]);

  /* ================= THE BANK =================
     the same fog as at the edge of the map (view3d.js): lilac by day, deep violet by night, laid over the sea in six clean steps with a checker between them; here it also has billows, drifting. It covers the SEA and what is far in it:
     every ship stands in front of it dot for dot (veil), so nobody's masts are cut off by fog that lies behind them. People, the kraken, everything the game draws comes on top. */
  const N9 = 9, TONES = 14; let PK = '', PAL = null;
  /* its colours for this time of day: 9 tones of billow, 5 more for the lantern's light; each in 7 strengths */
  function palette(kd, lit) { const k = Math.round(kd * 24) + '|' + Math.round(lit * 8); if (k === PK) return PAL; PK = k; if (!PAL) PAL = new Uint32Array(TONES * 8); const n = [50, 42, 92], d = [158, 146, 198], base = n.map((v, i) => v + (d[i] - v) * kd), glow = [172, 118, 255].map((v, i) => v * (.82 + .18 * kd)); 
    for (let t = 0; t < TONES; t++) { const f = t < N9 ? .8 + t * .055 : 1.27, g = t < N9 ? 0 : (t - N9 + 1) / 5 * .8; const c = base.map((v, i) => { let q = v * f; if (t < 4) q -= (4 - t) * [2.6, 2.6, .6][i]; return Math.max(0, Math.min(255, Math.round(q + (glow[i] - q) * g))); });
      for (let a = 0; a < 8; a++) PAL[t * 8 + a] = a ? ((Math.round(Math.min(6, a) / 6 * 255) << 24) | (c[2] << 16) | (c[1] << 8) | c[0]) >>> 0 : 0; }
    return PAL; }

  /* the dots of a boat on the screen, into the veil: 1 = nothing of the fog on her, 2 .. 7 = so many steps of it (a wreck deep in it). From her own blocks, so it is right at every turn and heel */
  const SKIN = new Map(); function skin(i) { let s = SKIN.get(i); if (s) return s; const g = G.mod(i), {w, h, d, T} = g, L = []; for (let z = 0; z < d; z++) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const q = x + w * (y + h * z); if (!T[q]) continue;
      if (x && y && z && x < w - 1 && y < h - 1 && z < d - 1 && T[q - 1] && T[q + 1] && T[q - w] && T[q + w] && T[q - w * h] && T[q + w * h]) continue; L.push(x, y, z); } s = Uint8Array.from(L); SKIN.set(i, s); return s; }
  let V8 = null; function veil(v, W, Hh, lev) { const g = G.mod(v.m); if (!g) return false; const H = W3D.cur.H, R = G.rows(v), p = H.at(v.x, v.y, v.z).map(c => c + MG), R_ = 130; if (p[0] < -R_ || p[0] > W + R_ || p[1] < -40 || p[1] > Hh + R_) return false;
    const a = H.at(v.x + R[0], v.y + R[1], v.z + R[2]), b = H.at(v.x + R[3], v.y + R[4], v.z + R[5]), c = H.at(v.x + R[6], v.y + R[7], v.z + R[8]), ax = a[0] + MG - p[0], ay = a[1] + MG - p[1], bx = b[0] + MG - p[0], by = b[1] + MG - p[1], cx = c[0] + MG - p[0], cy = c[1] + MG - p[1];
    const pv = v.pv || [g.w / 2, 0, g.d / 2], u0 = .5 - pv[0], v0 = .5 - pv[1], w0 = .5 - pv[2], x0 = p[0] + u0 * ax + v0 * bx + w0 * cx, y0 = p[1] + u0 * ay + v0 * by + w0 * cy, h0 = v.y + u0 * R[1] + v0 * R[4] + w0 * R[7] - 9.5, S = skin(v.m), n = S.length, tall = g.h * .8;
    for (let i = 0; i < n; i += 3) { const X_ = S[i], Y_ = S[i + 1], Z_ = S[i + 2], h = h0 + X_ * R[1] + Y_ * R[4] + Z_ * R[7]; if (h < 0) continue; const sx = x0 + X_ * ax + Y_ * bx + Z_ * cx, sy = y0 + X_ * ay + Y_ * by + Z_ * cy; if (sx < 1 || sy < 1 || sx >= W - 1 || sy >= Hh - 1) continue;
      const q = (sy | 0) * W + (sx | 0), k = lev ? 1 + Math.max(1, Math.round(lev * (1.12 - .5 * h / tall))) : 1, e = sx + .55 | 0, o = (sy - .6 | 0) * W; V8[q] = k; V8[o + (sx | 0)] = k; V8[(sy | 0) * W + e] = k; V8[o + e] = k; }
    return true; }

  /* the faces of the bank for this moment, looked up instead of worked out for every dot */
  const LN = 256, YS = new Float32Array(LN), XW = new Float32Array(LN), XE = new Float32Array(LN); let id = null, u32 = null;
  const EDGE = 150, RIM = 62;
  /* it is worked out on every second picture; the one between shows the last one again, moved along with the sea (dot for dot: it lies on the map). MG = the dots it has to spare round the glass for that */
  const MG = 4, OLD = {on: false, n: 0, cx: 0, cy: 0, sx: 0, sy: 0, t: 0, W: 0, H: 0, m: [0, 0, 0, 0], lit: 0};
  function draw(t, vis) { const c0 = performance.now(), W = Math.ceil(cam.lw) + MG * 2, Hh = Math.ceil(cam.lh) + MG * 2, g0 = page(); if (!g0) return; aim(); const Z = fgNz(), NA = Z.a, NB = Z.b, tt = t / 1000; fgCanv(W, Hh); const g = FG.fg;
    if (!id || id.width !== W || id.height !== Hh) { id = g.createImageData(W, Hh); u32 = new Uint32Array(id.data.buffer); V8 = new Uint8Array(W * Hh); OLD.on = false; } const U = u32;
    const R = FG.ring && FG.ring.s > .02 ? FG.ring : null, open = FG.c || FG.f || FG.sc, lp = FG.lp3, lit = lp && R ? (FG.c ? .5 + .5 * FG.c.lit : 1) : 0, P = palette(g0.kd(), lit);
    const an = M.s(FGN.lane[0][0], FGN.lane[0][1], 10), cx = -Math.round(an[0]) - MG, cy = -Math.round(an[1]) - MG, L = lit ? M.s(lp[0], lp[1], 10) : null; OLD.sx = OLD.cx - cx; OLD.sy = OLD.cy - cy;
    if (OLD.on && !(OLD.n++ & 1) && OLD.W === W && OLD.H === Hh && Math.abs(OLD.m[0] - M.A) + Math.abs(OLD.m[1] - M.B) + Math.abs(OLD.m[2] - M.C) + Math.abs(OLD.m[3] - M.D) < .0008 && OLD.lit === !!lit && t >= OLD.t && t - OLD.t < 45 && !(FG.flash > 0) && Math.abs(OLD.sx) <= MG && Math.abs(OLD.sy) <= MG) { lay(t, vis, L, lit, g0); draw.ms = performance.now() - c0; return; }
    Object.assign(OLD, {on: true, n: 0, cx, cy, sx: 0, sy: 0, t, W, H: Hh, lit: !!lit}); OLD.m[0] = M.A; OLD.m[1] = M.B; OLD.m[2] = M.C; OLD.m[3] = M.D; U.fill(0); V8.fill(0);
    /* the fog closes in behind her once the lantern burns: the south face creeps down past her */
    const shut = FG.c ? 130 * ease(FG.c.lit) : FG.f || FG.sc ? 130 : 0; draw.shut = (draw.shut || 0) + (shut - (draw.shut || 0)) * .08; const X0 = FGN.x0 - 420, XS = (FGN.x1 - FGN.x0 + 840) / LN, Y0 = 200, YS_ = (FGN.y0 + 700 - Y0) / LN;
    for (let i = 0; i < LN; i++) { YS[i] = fgYs(X0 + i * XS, tt) + draw.shut; XW[i] = open ? -1e9 : fgXw(Y0 + i * YS_, tt); XE[i] = open ? 1e9 : fgXe(Y0 + i * YS_, tt); }
    /* the ships in front of it. A wreck stands as deep in it as it is from the clear water round her */
    const O = S3F.api().ORG, kr = q => { if (!R) return 1; const c = Math.cos(R.a), s = Math.sin(R.a), u = q[0] - R.x, v = q[1] - R.y, al = (u * c + v * s) / (R.ra * R.s), ac = (-u * s + v * c) / (R.rb * R.s); return clamp((Math.sqrt(al * al + ac * ac) - .85) / .55, 0, 1); };
    for (const v of g0.veh()) { if (!v.S || v.ghost) continue; const q = [v.x + O[0] - SEA_PAD, v.z + O[1] - SEA_PAD]; if (Math.hypot(q[0] - M.x, q[1] - M.y) > 760) continue; const w = WRECKS.has(v), k = w ? kr(q) * clamp((fgDepth(q[0], q[1]).d + draw.shut + 40) / 120, 0, 1) : 0; veil(v, W, Hh, k > .05 ? 4.6 * k : 0); }
    /* the noise lies on the screen like the sea does (it moves with the map, never with the glass) */
    const n1x = Math.round(tt * 3.2), n1y = Math.round(tt * .9), n2x = Math.round(tt * 8), n2y = Math.round(-tt * 2);
    const det = M.det, gxx = M.D / det, gxy = -M.C / det, gyx = -M.B / det, gyy = M.A / det, wx0 = M.x + (-(M.a + MG) * M.D + (M.b + MG) * M.C) / det, wy0 = M.y + (-(M.b + MG) * M.A + (M.a + MG) * M.B) / det;
    let rc = 1, rs = 0, ira = 1, irb = 1; if (R) { rc = Math.cos(R.a); rs = Math.sin(R.a); ira = 1 / (R.ra * R.s); irb = 1 / (R.rb * R.s); }
    const lx0 = L ? L[0] + MG : 0, ly0 = L ? L[1] + MG : 0, lR = R ? (R.rb * 1.25 + 60) * Math.min(1.5, R.s) : 1, gls = FG.gl.map(q => { const k = Math.sin(Math.min(1, q.t / q.l) * Math.PI) * (q.t % .16 < .08 ? 1 : .55), s = M.s(q.x, q.y, 10); return [s[0] + MG, s[1] + MG, q.r, k]; }).filter(q => q[3] > 0), fl = (FG.flash || 0) * 2.6, ngl = gls.length, B4 = FG_B4;
    for (let y = -(cy & 1); y < Hh; y += 2) for (let x = -(cx & 1), wx = wx0 + (x + 1) * gxx + (y + 1) * gxy, wy = wy0 + (x + 1) * gyx + (y + 1) * gyy; x < W; x += 2, wx += 2 * gxx, wy += 2 * gyx) {
      let i = (wx - X0) / XS | 0; if (i < 0) i = 0; else if (i >= LN) i = LN - 1; let d = YS[i] - wy; if (d < -80) continue; i = (wy - Y0) / YS_ | 0; if (i < 0) i = 0; else if (i >= LN) i = LN - 1; const dw = wx - XW[i], de = XE[i] - wx; if (dw < d) d = dw; if (de < d) d = de; if (d < -80) continue;
      let f = (d + 34) / EDGE, near = 0;
      if (R) { const u = wx - R.x, v = wy - R.y, al = (u * rc + v * rs) * ira, ac = (v * rc - u * rs) * irb, q2 = al * al + ac * ac; if (q2 < .3) continue; const q = Math.sqrt(q2), D_ = Math.sqrt(u * u + v * v), dr = D_ - D_ / q, e = (dr + 14) / RIM; if (e < -.6) continue; if (e < f) f = e; if (dr < 70) near = 1 - Math.abs(dr) / 70; if (near < 0) near = 0; }
      const X_ = x + cx, Y_ = y + cy, n = NA[((Y_ + n1y) & 255) << 8 | (X_ + n1x) & 255], nb = NB[(((Y_ * 3 >> 1) + n2y) & 255) << 8 | ((X_ * 3 >> 2) + n2x) & 255], m = n * .6 + nb * .4; if (f < 2.2) { f += (m - .5) * 1.25; if (f <= 0) continue; }
      let tone = m * 11 - 1.9; if (near) tone += near * lit * 2.2; if (lit) { const lx_ = x - lx0, ly_ = (y - ly0) * 1.5, ld = lx_ * lx_ + ly_ * ly_; if (ld < lR * lR) tone += 5 * lit * (1 - Math.sqrt(ld) / lR); }
      for (let j = 0; j < ngl; j++) { const q = gls[j], ex = x - q[0], ey = (y - q[1]) * 1.4, e2 = ex * ex + ey * ey; if (e2 < q[2] * q[2]) tone += 6 * q[3] * (1 - Math.sqrt(e2) / q[2]); }
      tone += fl; const q0 = y * W + x;
      if (f >= 1.1 && y >= 0 && x >= 0 && y + 1 < Hh && x + 1 < W && !(V8[q0] | V8[q0 + 1] | V8[q0 + W] | V8[q0 + W + 1])) {   /* deep in it, nothing in front: all four dots at once */ const b0 = (Y_ & 3) << 2, b1 = (Y_ + 1 & 3) << 2, c0 = X_ & 3, c1 = X_ + 1 & 3; let k = tone + B4[b0 + c0] * .0625 | 0; U[q0] = P[(k < 0 ? 0 : k > 13 ? 13 : k) * 8 + 6]; k = tone + B4[b0 + c1] * .0625 | 0; U[q0 + 1] = P[(k < 0 ? 0 : k > 13 ? 13 : k) * 8 + 6]; k = tone + B4[b1 + c0] * .0625 | 0; U[q0 + W] = P[(k < 0 ? 0 : k > 13 ? 13 : k) * 8 + 6]; k = tone + B4[b1 + c1] * .0625 | 0; U[q0 + W + 1] = P[(k < 0 ? 0 : k > 13 ? 13 : k) * 8 + 6]; continue; }
      for (let py = y < 0 ? 0 : y; py < y + 2 && py < Hh; py++) { const row = py * W, br = ((py + cy) & 3) << 2; for (let px = x < 0 ? 0 : x; px < x + 2 && px < W; px++) { const qx = px + cx; let a = f >= 1.1 ? 6 : f * 7 + (((qx + py + cy) & 1) ? -.25 : .25) | 0; if (a <= 0) continue; if (a > 6) a = 6; const w = V8[row + px]; if (w) { if (w === 1) continue; if (a > w - 1) a = w - 1; }
          let k = tone + B4[br + (qx & 3)] * .0625 | 0; if (k < 0) k = 0; else if (k >= TONES) k = TONES - 1; U[row + px] = P[k * 8 + a]; } } }
    g.putImageData(id, 0, 0); lay(t, vis, L, lit, g0); draw.ms = performance.now() - c0; }
  function lay(t, vis, L, lit, g0) { W3D.whole(); const sm = lx.imageSmoothingEnabled; lx.imageSmoothingEnabled = false; lx.globalAlpha = vis; lx.drawImage(FG.F, OLD.sx - MG, OLD.sy - MG);
    if (lit) { const im = pool(); lx.globalAlpha = lit * vis * (.95 - .5 * g0.kd()) * (.9 + .1 * Math.sin(t * .011) * Math.sin(t * .0047)); lx.drawImage(im, Math.round(L[0]) - (im.width >> 1), Math.round(L[1]) - (im.height >> 1)); }
    lx.globalAlpha = 1; lx.imageSmoothingEnabled = sm; }

  /* ================= THE WRECKS in it: real ships, dead and grey, down on their sides ================= */
  const WR = [], WRECKS = new Set(); let greys = null;
  const LIE = {full: {sunk: 15, heel: .2, dive: -.1}, one: {sunk: 24, heel: -.34, dive: .16}, broken: {sunk: 19, heel: .42, dive: .2}}, KIN = {full: 'brig', one: 'sloop', broken: 'blight'};
  /* their colours: the ship's own row gone grey and damp, with weed low down */
  function grey(k) { const K = G.kinds()[k]; if (!K || K.m == null) return null; greys = greys && greys.w === G ? greys : {w: G}; if (greys[k] != null) return greys[k]; const row = (G.pals[K.pal] || []).map(c => { if (!c) return c; const l = .3 * c[0] + .59 * c[1] + .11 * c[2], q = l > 150 ? [l * .5 + 14, l * .5 + 12, l * .56 + 26] : [c[0] * .36 + l * .2 + 8, c[1] * .4 + l * .24 + 12, c[2] * .4 + l * .3 + 22]; return [q[0] | 0, q[1] | 0, q[2] | 0, (c[3] | 0) & 8]; }); G.pals.push(row); return greys[k] = G.pals.length - 1; }
  function wrecks(out, m) { WRECKS.clear(); if (fgS() < 9 || !page() || !G.kinds) return; const l = look();
    FG_WRECK.forEach((q, i) => { if (Math.hypot(q[0] - l[0], q[1] - l[1]) > 640) return; const k = KIN[q[2]], pal = grey(k); if (pal == null) return; const L = LIE[q[2]], B = WR[i] || (WR[i] = {k: 'blight', k3: k, x: q[0], y: q[1], a: q[3] / 48 * TAU2 + .4, v: 0, still3: true}); B.s3 = {...L, pal}; S3F.boat(B); const e = S3F.api().boat(B); if (e) WRECKS.add(e); }); }

  /* ================= THE LANE on the water: dots of the lantern's light, running on toward the island; over the fog they shine through it, fainter ================= */
  const clear = (x, y) => { const R = FG.ring; if (!R || R.s < .05) return fgDepth(x, y).d < 4 ? 1 : 0; const c = Math.cos(R.a), s = Math.sin(R.a), u = x - R.x, v = y - R.y, al = (u * c + v * s) / (R.ra * R.s), ac = (-u * s + v * c) / (R.rb * R.s), q = Math.sqrt(al * al + ac * ac); return clamp((1.08 - q) / .16, 0, 1); };
  function route(t, from, to, a0) { const W = cam.lw, Hh = cam.lh, step = 12, tt = t / 1000; let n = Math.floor(tt * 16 / step); const L = [];
    for (let s = Math.max(0, from - from % step) - (tt * 16) % step + step; s < to; s += step, n++) { if (s < from) continue; const p = fgAt(s), h = S3F.wave(p[0], p[1]) + 1, a = M.s(p[0], p[1], h); if (a[0] < -8 || a[1] < -8 || a[0] > W + 8 || a[1] > Hh + 8) continue; const c = clear(p[0], p[1]), k = a0 * (1 - Math.pow(clamp((s - from) / (to - from), 0, 1), 1.7)) * (.5 + .5 * c); if (k < .06) continue; const p2 = fgAt(s + 6), b = M.s(p2[0], p2[1], h); L.push([a[0], a[1], b[0], b[1], k, n]); }
    /* its light on the water first, then the dots themselves */
    const G_ = glowSpr(), was = lx.globalCompositeOperation; for (const q of L) { if (q[5] % 2 || ship(q[0] | 0, q[1] | 0)) continue; lx.globalAlpha = q[4] * .5; lx.drawImage(G_, Math.round(q[0]) - 12, Math.round(q[1]) - 7); } lx.globalCompositeOperation = was;
    for (const q of L) { const x = Math.round(q[0]), y = Math.round(q[1]), x2 = Math.round(q[2]), y2 = Math.round(q[3]); if (ship(x, y) || ship(x2, y2)) continue; const hot = q[5] % 4 === 0; lx.globalAlpha = q[4] * .7; lx.fillStyle = '#7a48f0'; lx.fillRect(x - 1, y - 1, 3, 3); lx.fillRect(x2 - 1, y2 - 1, 3, 3); lx.globalAlpha = q[4]; lx.fillStyle = hot ? '#ffffff' : '#dcc4ff'; lx.fillRect(x, y, 1, 1); lx.fillRect(x2, y2, 1, 1); lx.fillRect(Math.round((x + x2) / 2), Math.round((y + y2) / 2), 1, 1); }
    lx.globalAlpha = 1; }
  const ship = (x, y) => { if (!V8) return false; x += MG - OLD.sx; y += MG - OLD.sy; return x >= 0 && y >= 0 && x < id.width && y < id.height && V8[y * id.width + x] > 0; };   /* (it runs on under her, not over her deck) */
  /* the lantern's own light on the water round her */
  let PL_ = null; function pool() { if (PL_) return PL_; const w = 190, h = 104, c = mk(w, h), g = c.getContext('2d'), I = g.createImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const q = Math.hypot((x - w / 2 + .5) / (w / 2), (y - h / 2 + .5) / (h / 2)) + FG_B4[(y & 3) * 4 + (x & 3)] / 16 * .1, a = q < .3 ? 92 : q < .52 ? 66 : q < .74 ? 42 : q < 1 ? 20 : 0, o = (y * w + x) * 4; I.data[o] = 146; I.data[o + 1] = 84; I.data[o + 2] = 255; I.data[o + 3] = a; } g.putImageData(I, 0, 0); return PL_ = c; }
  /* a small pool of violet light lying on the water, in clean steps */
  let GS = null; function glowSpr() { if (GS) return GS; const w = 25, h = 15, c = mk(w, h), g = c.getContext('2d'), I = g.createImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const q = Math.hypot((x - 12) / 12.5, (y - 7) / 7.5) + FG_B4[(y & 3) * 4 + (x & 3)] / 16 * .16; const a = q < .45 ? 120 : q < .75 ? 72 : q < 1.02 ? 34 : 0, o = (y * w + x) * 4; I.data[o] = 150; I.data[o + 1] = 90; I.data[o + 2] = 255; I.data[o + 3] = a; } g.putImageData(I, 0, 0); return GS = c; }
  function routes(t) { const C = FG.c, s = fgS(); if (C) route(t, C.prog - 20, C.prog + 620, .35 + .65 * C.lit); else if (s === 12 && fgInShip() && !(KRA && KRA.A)) { const B = fgShip(), d = Math.hypot(B.x - FGN.lane[0][0], B.y - FGN.lane[0][1]); if (d < 700) route(t, 0, 420, .9 * (1 - d / 700)); } }

  /* ================= THE LANTERN on her bow, its light, the motes off it ================= */
  const lampSpot = B => { const V = ves(B), c = Math.cos(B.a), s = Math.sin(B.a); return S3F.on(B, 0, V.bow - 26, 0); };
  function lanternAt(B) { const p = lampSpot(B); FG.lp3 = [p[0], p[1], p[2] + 9]; return [p[0], p[1] - 9, p[0], p[1]]; }
  /* the Brinekin Lantern stands there (the game's own stack of it), whenever the ship is hers to sail */
  function lantern(out, B, t) { if (typeof dpHasLantern !== 'function' || !dpHasLantern() || typeof DP === 'undefined' || !DP.lantOk || DP.A && DP.A.ph !== 'after' || !(window.krLaunched && krLaunched())) return; const p = lampSpot(B), fl = .85 + .15 * Math.sin(t * .011) * Math.sin(t * .0047), k = FG.c ? .6 + .4 * FG.c.lit : .6; if (window.lampBow3 && lampBow3(p[0], p[1], p[2], B, fl, k)) return; const f = small(stackFrame('dp_lantern', 0, turnI(B.a))); if (!f) return;
    out.push({img: SEA_BLANK, x: 0, y: 0, base: p[1], glow: true, w3k: 'bowlant', w3b: [p[0] - 24, p[1] - 70, 48, 76], after() { const x = X(p[0]), y = Y(p[1]) - Math.round((p[2] - S3F.wave(p[0], p[1])) * M.U); lx.globalAlpha = .8 * fl * k; lx.drawImage(orb(), x - 15, y - 26); lx.globalAlpha = 1; lx.drawImage(f, x - (f.width >> 1), y - f.height + 3); lx.globalAlpha = .4 * fl * k; lx.drawImage(orb(), x - 15, y - 26); lx.globalAlpha = 1; }}); }
  /* the game's lantern was made for a ship 2.45 times as big: every second dot of it, with its dark edge drawn anew */
  const SM = new WeakMap(); function small(f) { if (!f || f.width < 3) return null; let c = SM.get(f); if (c) return c; const w = f.width, h = f.height, W = (w >> 1) + 3, Hh = (h >> 1) + 3, S = f.getContext('2d').getImageData(0, 0, w, h).data, O = new Uint8ClampedArray(W * Hh * 4), lum = i => S[i] + S[i + 1] + S[i + 2];
    for (let y = 0; y < h >> 1; y++) for (let x = 0; x < w >> 1; x++) { let b = -1, n = 0; for (const [i, j] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const q = ((y * 2 + j) * w + x * 2 + i) * 4; if (S[q + 3] < 90 || lum(q) < 110) continue; n++; if (b < 0 || lum(q) > lum(b)) b = q; } if (n > 1) { const o = ((y + 1) * W + x + 1) * 4; for (let i = 0; i < 3; i++) O[o + i] = S[b + i]; O[o + 3] = 255; } }
    const on_ = (x, y) => x >= 0 && y >= 0 && x < W && y < Hh && O[(y * W + x) * 4 + 3] === 255; const E = []; for (let y = 0; y < Hh; y++) for (let x = 0; x < W; x++) if (!on_(x, y) && (on_(x - 1, y) || on_(x + 1, y) || on_(x, y - 1) || on_(x, y + 1))) E.push((y * W + x) * 4); for (const o of E) { O[o] = 22; O[o + 1] = 16; O[o + 2] = 40; O[o + 3] = 255; }
    c = mk(W, Hh); c.getContext('2d').putImageData(new ImageData(O, W, Hh), 0, 0); SM.set(f, c); return c; }
  /* its light round it, in clean steps */
  let OB = null; function orb() { if (OB) return OB; const n = 31, c = mk(n, n), g = c.getContext('2d'), I = g.createImageData(n, n); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const q = Math.hypot(x - 15, y - 15) / 15.5 + FG_B4[(y & 3) * 4 + (x & 3)] / 16 * .12, a = q < .34 ? 150 : q < .62 ? 84 : q < .98 ? 36 : 0, o = (y * n + x) * 4; I.data[o] = 176; I.data[o + 1] = 112; I.data[o + 2] = 255; I.data[o + 3] = a; } g.putImageData(I, 0, 0); return OB = c; }
  /* which of a stack's 48 turnings is seen from here */
  const turnI = a => ((Math.round(-(a - W3D.F.seaship.H.yaw) / TAU2 * 48) % 48) + 48) % 48;
  function motes(t) { if (window.P3 && P3.on()) { for (const q of FG.motes) { if (q.w3) continue; q.w3 = 1; P3.part(q.x, q.y, 10 + q.z, {abs: 1, vx: q.vx, vz: q.vy, vy: q.vz, l: q.l, f: .5, s: Math.random() < .3 ? 2 : 1, c: (q.ph * 7 | 0) % 3 ? [196, 154, 255] : [250, 240, 255], em: 1}); } return; }
    const W = cam.lw, Hh = cam.lh; for (const q of FG.motes) { const k = Math.sin(Math.min(1, q.t / q.l) * Math.PI); if (k < .08) continue; const a = M.s(q.x, q.y, 10 + q.z), x = Math.round(a[0]), y = Math.round(a[1]); if (x < 0 || y < 0 || x > W || y > Hh) continue; lx.globalAlpha = k * .5; lx.fillStyle = '#8a5aff'; lx.fillRect(x - 1, y, 3, 1); lx.fillRect(x, y - 1, 1, 3); lx.globalAlpha = k; lx.fillStyle = (q.ph * 7 | 0) % 3 ? '#d0acff' : '#ffffff'; lx.fillRect(x, y, 1, 1); } lx.globalAlpha = 1; }
  /* the fog peeling back round the clear water: small puffs of it that come loose, drift out over the sea and thin away */
  let PF = null, PFK = ''; function puffs() { if (PF && PFK === PK) return PF; PFK = PK; const N = FG_B4; PF = [5, 7, 9].map(r => [0, 1, 2].map(st => { const w = r * 2 + 3, h = Math.round(r * 1.3) + 3, c = mk(w, h), g = c.getContext('2d'), I = g.createImageData(w, h), u = new Uint32Array(I.data.buffer), B = [[-.38, .06, .5], [.34, .1, .52], [0, -.06, .56]];
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const X_ = (x - w / 2 + .5) / r, Y_ = (y - h / 2 + .5) / (r * .62); let q = 9; for (const [a, b, z] of B) q = Math.min(q, Math.hypot(X_ - a, Y_ - b) / z); q += N[(y & 3) * 4 + (x & 3)] / 16 * .5; const a = Math.min(6, Math.floor((1.25 - q) * 7)) - st * 2; if (a <= 0) continue; const t = Y_ < -.25 ? 8 : Y_ < .2 ? 6 : 4; u[y * w + x] = PAL[t * 8 + a]; } g.putImageData(I, 0, 0); return c; })); return PF; }
  function curls(t) { const R = FG.ring; if (!R || R.s < .3 || R.s > 2 || !PAL) return; const tt = t / 1000, N = 26, c = Math.cos(R.a), s = Math.sin(R.a), P = puffs();
    for (let i = 0; i < N; i++) { const q0 = tt * .16 + i * .381, life = q0 % 1, th = (i + (Math.floor(q0) * 7 % N) * .37) / N * TAU2, r = 1.02 - life * .3, u = Math.cos(th) * R.ra * R.s * r, v = Math.sin(th) * R.rb * R.s * r, q = M.s(R.x + c * u - s * v, R.y + s * u + c * v, 10); if (q[0] < -12 || q[1] < -12 || q[0] > cam.lw + 12 || q[1] > cam.lh + 12) continue;
      const x = Math.round(q[0]), y = Math.round(q[1]); if (ship(x, y)) continue; const im = P[i % 3][life < .4 ? 0 : life < .72 ? 1 : 2]; lx.drawImage(im, x - (im.width >> 1), y - (im.height >> 1)); } }

  /* ---------- what fog.js hands over to be drawn ---------- */
  const whole = (base, fn) => ({img: SEA_BLANK, x: 0, y: 0, base, glow: true, w3b: [WL.me.x - 500, WL.me.y - 500, 1000, 1000], after() { const c0 = performance.now(); try { W3D.whole(); fn(); } catch (e) { console.error(e); } W3D.at(WL.me.x, WL.me.y); const d = performance.now() - c0, C = FG.cost; C.n += base < 0 ? 1 : 0; C.ms += d; C.max = Math.max(C.max, d); }});
  /* the purple dark Rot Island stands in, while the view goes there */
  function dusk() { const S = FG.sc; if (!S || S.k !== 'part') return; const k = ease(clamp(S.t / 1.5, 0, 1)) * (1 - ease(ramp(S.t, FGN.part - 1.4, FGN.part))) * page().kd(); if (k > .01) { lx.fillStyle = `rgba(22,6,40,${(.42 * k).toFixed(3)})`; lx.fillRect(0, 0, cam.lw, cam.lh); } }
  function objs(out, m, t) { wrecks(out, m); const B = fgShip(), v = FG.vis * (FG.sc && FG.sc.k === 'part' ? 1 - FG.part : 1); if (B && Math.hypot(B.x - m.x, B.y - m.y) < 620) lantern(out, B, t); floats(out, t);
    if (v > .01 || FG.ring) { out.push({...whole(-1.5e9, () => { if (v > .01) draw(t, v); else aim(); routes(t); whirl(t); if (v > .3) curls(t); }), base: -1.5e9}); out.push({...whole(1e9, () => { aim(); rope(t); motes(t); dusk(); }), x: -99, w3b: undefined}); }
    else if (FG.c || fgS() === 12 && fgInShip()) out.push(whole(-1.5e9, () => { aim(); routes(t); })); }
  /* the whirlpool where the kraken went down: foam rings turning in on a dark eye, lying on the sea */
  function whirl(t) { const F = FG.f, A = KRA.A; if (!F || !F.whirl || !A || !A.head) return; if (window.P3 && P3.on()) { const H = A.head, k = F.whirl, tt = t / 1000; P3.mark('hole', H.x, H.y, 8 + 14 * k, {k, s: .5, d: [16], c: [[6, 10, 28], [18, 40, 84], [90, 150, 200]], reach: 20}); for (let i = 0; i < 4; i++) { const u = 1 - (tt * .5 + i / 4) % 1; P3.mark('ripple', H.x, H.y, 18 + 84 * u * k, {k: .9, a: k * Math.min(1, (1 - u) * 3) * .95, s: i * .23, c: 'water', reach: 20}); }
      for (let i = 0; i < 2; i++) { const a = Math.random() * TAU2, r = (24 + Math.random() * 70) * k, w = 60 - r * .3; P3.part(H.x + Math.cos(a) * r, H.y + Math.sin(a) * r, 11.5, {abs: 1, vx: -Math.sin(a) * w - Math.cos(a) * 22, vz: Math.cos(a) * w - Math.sin(a) * 22, vy: 0, l: .9, s: Math.random() < .4 ? 2 : 1, c: [226, 244, 255]}); } return; }
    const H = A.head, k = F.whirl, tt = t / 1000, c = M.s(H.x, H.y, 10), rx = 17 * k; if (rx > 2) { const e = Math.abs(M.A * M.D - M.B * M.C); lx.globalAlpha = .55 * k; lx.fillStyle = '#0a0e24'; for (let y = -Math.ceil(rx * e); y <= rx * e; y++) { const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (y / (rx * e)) ** 2))); lx.fillRect(Math.round(c[0]) - w, Math.round(c[1]) + y, w * 2, 1); } }
    for (let i = 0; i < 7; i++) { const r = (18 + i * 14) * (1 - .15 * Math.sin(tt * 2 + i)), rot = -tt * (1.6 - i * .18) + i, a = k * (1 - i / 8), n = 24 + i * 6; if (a <= .03) continue; lx.globalAlpha = a;
      for (let j = 0; j < n; j++) { if ((j + i) % 4 === 0) continue; const an = rot + j / n * TAU2, q = M.s(H.x + Math.cos(an) * r, H.y + Math.sin(an) * r, 11); lx.fillStyle = (j + i) % 3 ? '#cfe8ff' : '#7fb8d8'; lx.fillRect(Math.round(q[0]), Math.round(q[1]), 2, 1); } } lx.globalAlpha = 1; }
  /* the harpoon and its rope: from her bow gun to what it holds (heights over the calm sea) */
  function rope(t) { const F = FG.f, A = KRA.A; if (!F || !A || !A.head || !(F.shot || F.ropes.length)) return; const B = krShip(); if (!B) return; const P = fgBowGun(B), H = A.head, tt = t / 1000, a = M.s(P[0], P[1], 10 + P[2]);
    const line = (q, sag, k) => { const b = M.s(q[0], q[1], 10 + q[2]), n = Math.max(2, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]))); let px = null, py = null; for (let i = 0; i <= n * k; i++) { const u = i / n, x = Math.round(lerp(a[0], b[0], u)), y = Math.round(lerp(a[1], b[1], u) + Math.sin(u * Math.PI) * sag + Math.sin(u * 20 - tt * 30) * (sag < 2 ? .6 : 0)); if (x === px && y === py) continue; px = x; py = y; lx.fillStyle = NV_K; lx.fillRect(x, y + 1, 1, 1); lx.fillStyle = i % 4 ? '#c8a46a' : '#ecd29a'; lx.fillRect(x, y, 1, 1); } return b; };
    for (const R of F.ropes) { const q = R.head ? fgTgtPt({head: true}, H) : fgTgtPt({a: R.a}, H); if (q) line(q, 1 + Math.sin(tt * 3) * .5, 1); }
    if (F.shot) { const q = fgTgtPt(F.shot.tg, H); if (q) { const u = clamp(F.shot.t / F.shot.T, 0, 1), b = line(q, 6 * (1 - u), u), hx = Math.round(lerp(a[0], b[0], u)), hy = Math.round(lerp(a[1], b[1], u)); if (window.P3 && P3.on()) { const w = [0, 1, 2].map(i => lerp(P[i], q[i], u)), dx = q[0] - P[0], dy = q[1] - P[1]; P3.prop('harpoon', w[0], w[1], w[2] + 10, {abs: 1, a: P3.yaw(dx, dy), pit: -Math.atan2(q[2] - P[2], Math.hypot(dx, dy)), s: .95}); if (u < .8) return; } lx.fillStyle = NV_K; lx.fillRect(hx - 2, hy - 1, 5, 3); lx.fillStyle = '#d6dbe6'; lx.fillRect(hx - 1, hy, 3, 1); } } }
  /* planks and barrels adrift, only on the clear water */
  function floats(out, t) { if (fgS() < 9 || fgS() > 12) return; if (window.P3 && P3.on()) { const l = look(), tt = t / 1000; FG_FLOAT.forEach(([x, y, i], j) => { if (Math.hypot(x - l[0], y - l[1]) > 420) return; const k = clear(x, y); if (k <= .05) return; const M_ = [['wplank', 1], ['wraft', 1.5], ['wmast', 3], ['wbarrel', 1], ['crate', -7], ['wrope', -3], ['wlamp', -8], ['whull', -8]][i % 8]; P3.prop(M_[0], x + Math.sin(tt * .4 + x) * 3, y, S3F.wave(x, y) + M_[1], {abs: 1, a: x + tt * .05, pit: Math.sin(tt * 1.1 + y) * .07, rol: Math.sin(tt * .9 + x) * .09 + (i === 4 ? .2 : 0), fade: 1 - k, key: 'fgf' + j}); }); return; }
    const D = IMG['kr/deb'], DJ = typeof KRA !== 'undefined' && KRA.J && KRA.J.debris; if (!D || !DJ) return; const l = look(), tt = t / 1000;
    FG_FLOAT.forEach(([x, y, i], j) => { if (Math.hypot(x - l[0], y - l[1]) > 420) return; const k = clear(x, y); if (k <= .02) return; const r = DJ[i % DJ.length], h = S3F.wave(x, y), X_ = x + Math.sin(tt * .4 + x) * 3; out.push({img: SEA_BLANK, x: 0, y: 0, base: y, w3k: 'fgf' + j, w3b: [x - 26, y - 30, 52, 44], after() { S3F.at(x, y, h); lx.globalAlpha = k; const px = X(X_) - (r[2] >> 1), py = Y(y) - (r[3] >> 1); lx.drawImage(D, r[0], r[1], r[2], r[3], px, py, r[2], r[3]); lx.globalAlpha = 1; }}); }); }

  /* the way on the map that goes straight up the picture just now (one long), and how many dots of the picture one step of it is */
  const up = () => { const f = W3D.cur || W3D.F.seaship, v = f && f.H ? f.H.turn(0, -1) : [0, -1], l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l, f && f.H ? Math.sin(f.H.tilt) * 1.17 : .61]; };
  return {on, sea, M, aim, look, draw, objs, lanternAt, glowSpr, turnI, page, clear, up};
})();

/* ================= ROT ISLAND =================
   Its rock, crater, trees, gibbet, cages, bottles, hut, dock and teeth are blocks (island/searot.*), its dark is the 3D world's own. Alive on it: the crows, the mist, the bubbles in the two pits, Blight on his dock (rot.js) */
if (window.FOG3) window.ROT3 = (() => {
  const S3F = SEA3F, M = FOG3.M, near = () => { const q = S3F.api(); return q && !q.busy; };
  /* where a crow can sit: the highest dots of the gibbet, the trees, the stakes, the cages. Null until the island is there in blocks */
  function perches() { const I = ROT.I, H = W3D.F.seaship && W3D.F.seaship.H; if (!I || !H || !near() || SEA3F.api().need(I.cx, I.cy, 0) || H.gy(...S3F.to(I.x + 115, I.y + 182), 160) < 40) return null; const out = [];
    for (const p of ROT.J.isle.props) { if (!/^(gibbet|stake|tree|tree2|cage)$/.test(p.k)) continue; const L = []; for (let y = p.base - 30; y <= p.base + 4; y += 2) for (let x = p.x - 4; x < p.x + 64; x += 2) { const h = H.gy(...S3F.to(I.x + x, I.y + y), 160); if (h > 48) L.push([h, x, y]); } L.sort((a, b) => b[0] - a[0]);
      const two = /tree/.test(p.k), A = L[0]; if (!A) continue; const B = two && L.find(q => Math.hypot(q[1] - A[1], q[2] - A[2]) > 16); for (const q of [A, B]) if (q) out.push({x: I.x + q[1] + .5, y: I.y + q[2] + .5, h: q[0], base: I.y + q[2]}); }
    return out.length ? out : null; }
  const over = fn => ({img: SEA_BLANK, x: -99, y: -99, base: 1e9, after() { try { W3D.whole(); FOG3.aim(); fn(); } catch (e) { console.error(e); } lx.globalAlpha = 1; W3D.at(WL.me.x, WL.me.y); }}),
    under = (base, fn) => ({...over(fn), x: 0, y: 0, base, glow: true, w3b: [WL.me.x - 500, WL.me.y - 500, 1000, 1000]});
  function objs(out, m, t) { const I = ROT.I, l = FOG3.look(); if (l[0] < I.x - 340 || l[0] > I.x + I.w + 340 || l[1] < I.y - 380 || l[1] > I.y + I.h + 380) return; const tt = t / 1000, W = cam.lw, Hh = cam.lh;
    out.push(under(-1.4e9, () => { for (const b of ROT.pools) { const k = b.t / b.l, p = M.s(b.x, b.y, 11), x = Math.round(p[0]), y = Math.round(p[1]); lx.fillStyle = k < .7 ? '#a8c890' : '#c8a8f0'; if (k < .7) lx.fillRect(x, y, 1, 1); else { lx.fillRect(x - 1, y, 1, 1); lx.fillRect(x + 1, y, 1, 1); lx.fillRect(x, y - 1, 1, 1); } } }));
    out.push(over(() => { for (const c of ROT.crows) { const p = M.s(c.x, c.y, c.st === 'sit' ? c.z : 14 + c.z), x = Math.round(p[0]), y = Math.round(p[1]); if (x < -12 || y < -4 || x > W + 12 || y > Hh + 12) continue; const fly = c.st !== 'sit', fr = fly ? (Math.floor(t / 110) % 2 ? RT_CROW.up : RT_CROW.dn) : c.peck > 0 ? RT_CROW.peck : RT_CROW.sit, im = c.f ? rtFlip(fr) : fr; lx.drawImage(im, x - (im.width >> 1), y - im.height + 1); }
      for (const q of ROT.mist) { const p = M.s(q.x + q.img.width / 2, q.y, 24 + Math.sin(tt * .3 + q.ph) * 3), x = Math.round(p[0]) - (q.img.width >> 1), y = Math.round(p[1]); if (x < -140 || y < -30 || x > W || y > Hh) continue; lx.globalAlpha = q.a * (.75 + .25 * Math.sin(tt * .4 + q.ph)); lx.drawImage(q.img, x, y); } lx.globalAlpha = 1; })); }
  return {perches, objs};
})();

/* ================= THE THREE ROOMS: HIS WORKSHOP, HIS DOCK AND THE CRATER ================= the places are blocks (island/place-rotw.js, place-bldock.js, place-blpit.js); who may stand where is still the game's own mask */
if (window.W3D && window.SEA3F) window.ROOM3 = (() => {
  const P = W3D.places, NOW = () => performance.now(), loc = k => 100 + HALLS.findIndex(h => h.k === k), page = l => { const p = P[l], f = p && !W3D.dead && W3D.F[p.t]; return f && f.ok ? f : null; }, on = l => !!page(l) && !!WL.me && WL.me.loc === l;
  /* a finger on the ground: that very spot */
  const tapAt = l => (sx, sy) => { const h = W3D.cur.H.touch(sx, sy); return P[l].from(h[0], h[1]); };
  /* a flat floor: a spot of it, so high up, is one sum away from its dot on the screen. aim() first; then dot(x, y, up) */
  const A = {x: 0, y: 0, X: 0, Y: 0, A: 1, B: 0, C: 0, D: 1, U: 1, s: .52, h: 0, l: 0};
  function aim(l, mx, my, h) { const H = W3D.cur.H, p = P[l].to(mx, my), at = (x, u, z) => H.at(p[0] + x, h + u, p[1] + z), o = at(0, 0, 0), a = at(256, 0, 0), c = at(0, 0, 256), u = at(0, 64, 0); A.X = mx; A.Y = my; A.h = h; A.l = l;
    A.A = (a[0] - o[0]) / 256; A.B = (a[1] - o[1]) / 256; A.C = (c[0] - o[0]) / 256; A.D = (c[1] - o[1]) / 256; A.U = (o[1] - u[1]) / 64; A.s = Math.sin(H.tilt); W3D.at(mx, my, h); A.x = X(mx); A.y = Y(my); return dot; }
  const dot = (x, y, up) => { const u = x - A.X, v = y - A.Y; return [A.x + Math.round(u * A.A + v * A.C), A.y + Math.round(u * A.B + v * A.D - (up || 0) * A.U)]; };
  const clear = (x, y, up) => { const q = P[A.l].to(x, y); return !W3D.cur.H.hide(q[0], A.h + (up || 1), q[1], 1, 1, 0, 0); };   // nothing stands in front of this spot
  /* a glow, before anybody is drawn: people are always in front of it. L = [[x, y, r, colour, a, seed, up], ...] */
  const shine = (L, h, t) => { for (const g of L) { W3D.at(g[0], g[1], h + (g[6] || 0)); lightsNow([g], t); } };

  /* ---------- THE WORKSHOP: the candles, the jar, the pot and their light are the 3D room's own; the hoard is the game's ---------- */
  { const FLO = 32, IN = 'rotw', L = loc(IN), hut = o => ROT.hp && ROT.hp.some(p => p.img === o.img);
    W3D.use(IN, {t: 'rotw', ...W3D.at2(250, 508), floor: FLO, walk: false, spot: tapAt(L), dusk: false,
      obj: o => o.img === SEA_BLANK || hut(o) ? null : o,
      pre: t => { const H = ROT.J && ROT.J.hoard; if (H) shine(hoLights().map(g => [g[0], H.at[1], g[2], g[3], g[4], g[5], H.at[1] - g[1]]), FLO, t); },
      post: t => { const H = ROT.J && ROT.J.hoard; if (H && ROT.hOk) { aim(L, H.at[0], H.at[1], FLO); hoDraw(t, dot); } },
      state: () => { const R = HO.run, k = R && R.tc >= 0 ? R.t - R.tc : -1, g = k >= 0 ? k < 1.25 ? 0 : k < 2.35 ? .45 * (k - 1.25) / 1.1 : k < 3.2 ? 1 : Math.max(.25, 1 - (k - 3.2) * .3) : !R && ROT.hOk && hoOpened() ? .25 : 0; return {gold: Math.round(g * 8) / 8}; },
      folk: () => { const H = ROT.J && ROT.J.hoard; return H && ROT.hOk && !hoOpened() ? [[H.at[0], H.at[1], [H.at[0], H.at[1] - 10], [-22, -38, 22, 6]]] : []; }}); }
  return {loc, page, on, tapAt, aim, dot, A, clear, shine, NOW};
})();

/* ================= CAPTAIN BLIGHT: HIS DOCK AND THE CRATER ================= blight.js runs the fight and draws everybody in it; where the flat picture had a squash it asks here (its B3).
   Every warning on the floor is as wide and as long as the blow that follows, laid on the turned ground; the floor is flat (22 on the dock, 26 in the crater), so a spot of it is one sum away from its dot. */
if (window.ROOM3 && typeof BL !== 'undefined') window.BL3 = (() => {
  const R = ROOM3, DK = R.loc('bldock'), PT = R.loc('blpit'), FLO = {[DK]: 22, [PT]: 26}, P = W3D.places, A = R.A, dot = R.dot, k1 = () => Math.hypot(A.A, A.C) || 1.173, loc = () => WL.me.loc, cam3 = () => R.page(loc()).H;
  const on = () => { const m = WL.me; return !!m && (m.loc === DK || m.loc === PT) && !!R.page(m.loc) && !!W3D.cur; }, pen = () => R.aim(loc(), 240, 212, FLO[loc()]);
  /* is there floor at this spot, and does nothing stand in front of it? Looked at once for every 4 x 4 dots, again when the camera turns */
  let V = null; const vis = (x, y) => { const H = cam3(), l = loc(), i = x >> 2, j = y >> 2; if (!V || V.l !== l || V.y !== H.yaw || V.t !== H.tilt) V = {l, y: H.yaw, t: H.tilt, a: new Int8Array(126 * 160)}; if (i < 0 || j < 0 || i > 125 || j > 159) return false;
    let v = V.a[j * 126 + i]; if (!v) { const c = P[l].to(i * 4 + 2, j * 4 + 2); v = V.a[j * 126 + i] = Math.abs(H.gy(c[0], c[1]) - FLO[l]) < 1.5 && !H.hide(c[0], FLO[l] + 1, c[1], 1, 1, 0, 0) ? 1 : -1; } return v > 0; };
  const OFF = [-99, -99], spot = (x, y) => vis(x, y) ? dot(x, y) : OFF, mark = (x, y, w, h) => { if (!vis(x, y)) return; const q = dot(x, y); lx.fillRect(q[0], q[1], w || 1, h || 1); };
  const hoop = (x, y, r, n, col, ph, w) => { lx.fillStyle = col; for (let i = 0; i < n; i++) { const a = (i + ph) / n * bTAU; mark(x + Math.cos(a) * r, y + Math.sin(a) * r, w || 2, 1); } };
  const dim = (x, y, r, a) => { const q = dot(x, y); shadow(q[0], q[1], r * 1.17, r * 1.17 * A.s, a); }, put = (f, x, y) => { const q = spot(x, y); if (q !== OFF) lx.drawImage(f.c, q[0] - f.ax, q[1] - f.ay); };
  /* a way on the screen (right, towards you), said as a way on the map */
  const way = (a, b) => cam3().turn(a, b), side = n => way(n, 0), over = (x, y, up) => { const v = way(0, -up / (k1() * A.s)); return [x + v[0], y + v[1]]; };

  /* the glows, before anybody is drawn: people are always in front of them. The fires, the lamps and the crater's own light are the 3D place's */
  function lamps(t) { const L = [], B = BL.B, M = BL.M, J = BL.jw, F = FLO[loc()];
    for (const p of BL.pools) L.push([p.x, p.y, 14, '170,80,255', .3 * Math.min(1, (p.l - p.t) / .8), p.seed]);
    for (const T of BL.tend) L.push([T.x, T.y, T.t >= 0 ? 16 : 10, '190,90,255', .4, T.ph, T.t >= 0 ? 12 : 0]);
    if (B && B.st === 'change') { const k = ramp(B.t, 0, 3.4); L.push([B.x, B.y, 20 + 60 * k, '170,80,255', .3 + .5 * k, 30, 14], [B.x, B.y, 8 + 20 * k, '255,230,255', .4 * k, 31, 14]); }
    if (B && B.glow > 0) L.push([B.x, B.y, 40, '220,250,255', Math.min(.6, B.glow * 1.3) * (B.alpha == null ? 1 : B.alpha), 33, 8 - (B.dy || 0)]);
    if (M && !M.gone) { if ((M.scale || 1) === 1) L.push([M.x, M.y, 48, '140,50,220', .2, 41, 40 + (M.lift || 0)]); if (M.stuckAt) L.push([M.stuckAt[0], M.stuckAt[1], 24, '200,110,255', .45 + .15 * Math.sin(t / 80), 42, 4]);
      if (M.burn > 0) L.push([M.x, M.y, 60 + 80 * M.burn, '220,170,255', .5 + .4 * M.burn, 43, 40], [M.x, M.y, 30 + 40 * M.burn, '255,255,255', .4 * M.burn, 44, 40]); }
    if (J) { const big = BL.ph === 'pin' && BL.sub === 7 ? ramp(BL.t, 0, 3) : 0; L.push([J.x, J.y, 20 + 120 * big, '220,130,255', .6 + .4 * big, 60, J.z + 6], [J.x, J.y, 8 + 40 * big, '255,240,255', .6 + .4 * big, 61, J.z + 6]); }
    if (BL.ph === 'end' && BL.sub === 9) { const k = ramp(BL.t, 0, 3); L.push([END_K[0], END_K[1], 40 + 400 * k, '240,220,255', .4 + .6 * k, 70, 40]); }
    if (real()) { const S = L.sort((a, b) => b[2] * b[4] - a[2] * a[4]).slice(0, 9); for (const g of S) P3.light(g[0], g[1], (g[6] || 0) + 7, 16 + g[2] * 1.7, /^2[0-9][0-9],2/.test(g[3]) ? 1 : 5, Math.min(1, g[4] * 1.7)); return; }
    if (L.length) R.shine(L, F, t); }

  /* on the floor, under everyone */
  function crack(c) { if (!c.px) { c.px = []; for (let i = 0; i < 9; i++) { let a = i / 9 * bTAU + Math.random() * .4, x = 0, y = 0; for (let d = 0, n = 9 + Math.random() * 10; d < n; d++) { a += (Math.random() - .5) * .8; x += Math.cos(a); y += Math.sin(a); c.px.push([x, y, d]); } } }
    lx.fillStyle = '#120a1a'; for (const q of c.px) mark(c.x + q[0], c.y + q[1], q[2] < 6 ? 2 : 1, 1); if (c.t < 1.6) { lx.fillStyle = c.t < .5 ? '#e0a8ff' : '#8a3ac8'; for (const q of c.px) if (q[2] < 12 - c.t * 7) mark(c.x + q[0], c.y + q[1]); } }
  const lines = (px, n, hot) => { lx.fillStyle = '#0a0612'; for (let i = 0; i < n; i++) mark(px[i][0], px[i][1], 3, 1); lx.fillStyle = hot; for (let i = 0; i < n; i++) mark(px[i][0], px[i][1]); };
  /* REAL ON THE FLOOR AND IN THE AIR (24 Dec 2026, p3d.js): his pools boil, the planks crack open, the warnings are laid on the ground itself, the shockwave is a wall of flames. Every one as wide, as long and as
     soon as the flat one was */
  const real = () => !!(window.P3 && P3.on()), ROT3 = [[44, 14, 66], [106, 40, 162], [220, 144, 255]], HOT3 = [[96, 14, 60], [236, 60, 170], [255, 214, 246]], OLD3 = [[34, 26, 46], [56, 44, 72], [92, 76, 112]], sd = o => o.sd3 == null ? o.sd3 = Math.random() : o.sd3;
  const rip = (q, k, hot) => { const px = q.px; if (!px || !px.length || k <= 0) return; if (!q.a3) { const c = [0, 0]; let L = 0; px.forEach(p => { c[0] += p[0] / px.length; c[1] += p[1] / px.length; }); px.forEach(p => { L = Math.max(L, Math.hypot(p[0] - c[0], p[1] - c[1])); }); q.a3 = [c[0], c[1], L]; }
    P3.mark('crack', q.a3[0], q.a3[1], q.a3[2] * 1.15, {c: hot ? ROT3 : OLD3, k, g: hot ? 1 : 0, s: sd(q), d: [4.5], reach: 1.2}); };
  /* (24 Dec) nothing on the floor goes past its edge: a mark takes only what lies level with it (not the plate's side, the rot or the water under it), a lane ends where the floor does, dust stops there too */
  const floor3 = (x, y) => { const c = P[loc()].to(x, y); return Math.abs(cam3().gy(c[0], c[1]) - FLO[loc()]) < 1.5; }, mk = (k, x, y, r, o) => P3.mark(k, x, y, r, {...o, reach: 1.2});
  const far = (x, y, a, b, n) => { let d = 0; while (d < n && floor3(x + a * d, y + b * d)) d += 2; return Math.min(d, n); }, runs = (x, y, a, b, n, w) => Math.min(n, Math.max(...[-1, -.5, 0, .5, 1].map(i => far(x - b * w * i, y + a * w * i, a, b, n))) + 2);
  const room = (o, n) => { if (o.rm3 == null) { o.rm3 = n; for (let i = 0; i < 12; i++) o.rm3 = Math.min(o.rm3, far(o.x, o.y, Math.cos(i * bTAU / 12), Math.sin(i * bTAU / 12), n)); o.rm3 = Math.max(5, o.rm3); } return o.rm3; };
  function ground3(t) { const B = BL.B, M = BL.M, K = BL.K, KO = BL.KO, tt = t / 1000;
    if (BL.rub && BL.part === 1) P3.prop(BL.rub.heap ? 'rubble' : 'rubbleF', BL.rub.x, BL.rub.y + (BL.rub.heap ? 5 : 2), 0, {hide: 1, key: 'rub'});
    for (const c of BL.cuts) { if (c.t > 12) continue; const a = c.t > 9 ? (12 - c.t) / 3 : 1, g = Math.max(0, 1 - c.t / 1.8); if (!c.big) { const n = c.a || (c.v | 0) * .5 - .4; mk('rift', c.x - Math.cos(n) * 8, c.y - Math.sin(n) * 8, 16, {n, d: [1.5, 1], s: sd(c), a, c: [[58, 36, 26], [112, 74, 46], [186, 138, 90]]}); continue; }
      mk('crack', c.x, c.y, 25, {c: g > 0 ? ROT3 : OLD3, g: g > .05 ? 1 : 0, k: Math.min(1, .4 + c.t * 6), a, s: sd(c), d: [3.4]}); if (c.t < .55) { const k = c.t / .55; P3.vol('wave', c.x, c.y, 0, Math.min(8 + 30 * Math.sqrt(k), room(c, 40)), {c: 'dust', d: [6.5 - 2 * k, .5], k: k * .9, s: sd(c)}); if (!c.b3) { c.b3 = 1; P3.burst(c.x, c.y, 3, 14, {c: [[86, 68, 112], [60, 46, 80], [150, 126, 176]], v: 90, up: 150, l: .9}); } } }
    for (const p of BL.pools) { const k = p.t < .3 ? .25 + p.t * 2.5 : 1, a = Math.min(1, (p.l - p.t) / .8); mk('pool', p.x, p.y, p.r, {c: ROT3, k, a, s: sd(p), g: .45}); if (p.t < .42) { const u = p.t / .42; P3.vol('wave', p.x, p.y, 0, Math.min(4 + p.r * .9 * Math.sqrt(u), room(p, 24)), {c: 'violet', d: [5 - 2 * u, .4], k: u * .85, g: .35, s: sd(p)}); if (!p.b3) { p.b3 = 1; P3.burst(p.x, p.y, 3, 13, {c: [[106, 40, 162], [168, 84, 226], [230, 176, 255]], v: 62, up: 135, l: .8, em: 1, b: 0}); } }
      else if (a >= 1 && Math.random() < .05) { const q = Math.random() * 6.28, d = Math.random() * p.r * .7; P3.part(p.x + Math.cos(q) * d, p.y + Math.sin(q) * d, 1, {vy: 13, g: 0, l: 1, f: .5, s: 1, grow: 2, soft: 1, wob: 3, wa: 14, ph: q, c: [156, 92, 206]}); } }
    if (BL.ph === 'duel' && B) { const ph = bPhase(B);
      if (B.st === 'sweep' && B.sub === 0) { const k = Math.min(1, B.t / BN.sweepT[ph]); if (B.t < .03) B.sw3 = Math.random(); mk('arc', B.x, B.y, BN.sweepR, {n: B.dir, d: [1.45], k, c: k > .72 ? HOT3 : ROT3, s: B.sw3 || .3}); }
      if (B.st === 'sweep' && (B.sub === 1 || (B.sub === 2 && B.t < .16))) P3.vol('slash', B.x, B.y, 10, BN.sweepR + 1, {c: ROT3, g: 1, s: .4, k: B.sub === 1 ? .1 + .57 * Math.min(1, B.t / .09) : .67 + .33 * B.t / .16, d: [.12, -1, .1, .46], e: [B.dir - 1.45, 2.9]});
      if (B.st === 'pistol' && B.sub === 0) { if (B.t < .03) B.shot = null; const o = blMuzzle(B), lock = B.t >= BN.aimT[ph], dx = B.aim[0] - o[0], dy = B.aim[1] - o[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, bl = lock && Math.floor(t / 60) % 2; P3.vol('beam', o[0] + ux * 5, o[1] + uy * 5, GUN3, lock ? 1.3 : .8, {c: [[130, 12, 22], [255, 48, 60], [255, 190, 184]], g: 1, a: lock ? 1 : .5 + .3 * Math.sin(t / 70), s: .1, to: [o[0] + ux * 240, o[1] + uy * 240, GUN3]});
        mk('warn', B.aim[0], B.aim[1], 8, {c: bl ? [[150, 20, 30], [255, 120, 110], [255, 255, 255]] : 'warn', k: Math.min(1, B.t / (BN.aimT[ph] + BN.aimLock)), g: 1}); }
      if (B.st === 'pistol' && B.shot && B.shot.t < .5) { const S = B.shot, k = S.t / .16, fx = S.ox + S.ux * 2, fy = S.oy + S.uy * 2; if (k < 1) { P3.vol('beam', S.ox + S.ux * (5 + S.end * .6 * k), S.oy + S.uy * (5 + S.end * .6 * k), GUN3, 1.9 - k, {c: 'gold', g: 1, a: 1 - k * .6, s: .2, to: [S.ox + S.ux * S.end, S.oy + S.uy * S.end, GUN3]}); P3.vol('orb', fx, fy, GUN3, 6.5 - 4 * k, {c: 'fire', g: 1, s: S.t, a: 1 - k * .3}); P3.vol('beam', fx, fy, GUN3, 3.4 - 2 * k, {c: 'fire', g: 1, s: .7, e: [.1], to: [fx + S.ux * 17, fy + S.uy * 17, GUN3]}); P3.light(fx, fy, GUN3, 70, 0, 1 - k); }
        P3.vol('puff', fx + S.ux * (4 + S.t * 24), fy + S.uy * (4 + S.t * 24), GUN3 + S.t * 16, 6 + S.t * 10, {c: 'smoke', k: .1 + S.t * 1.7, s: .4, d: [.8]}); if (!S.b3) { S.b3 = 1; for (let i = 0; i < 8; i++) P3.part(fx, fy, GUN3, {vx: S.ux * 90 + Math.random() * 70 - 35, vz: S.uy * 90 + Math.random() * 70 - 35, vy: Math.random() * 60, g: 200, l: .4, em: 1, c: i % 2 ? [255, 214, 110] : [255, 150, 60]}); } }
      for (const b of BL.bots) { const k = Math.min(1, b.t / BN.botFly); mk('warn', b.x, b.y, 13, {c: k > .88 && Math.floor(t / 40) % 2 ? HOT3 : ROT3, k, g: 1}); mk('shade', b.x, b.y, 3 + 4 * k, {a: .4 + .5 * k}); } }
    if (M && BL.ph === 'mon') { const ph = mPhase(M);
      if ((M.st === 'slam' || M.st === 'slam2') && M.sub === 0 && M.spot) { const T = BN.slamT[ph], k = Math.min(1, M.t / T), hot = M.t >= T * BN.slamLock; mk('shade', M.spot[0], M.spot[1], 8 + 16 * k, {a: .35 + .5 * k}); mk('warn', M.spot[0], M.spot[1], 22, {c: hot ? Math.floor(t / 70) % 2 ? [[120, 30, 90], [255, 190, 240], [255, 255, 255]] : HOT3 : ROT3, k, g: 1}); }
      if (M.st === 'grab' && M.sub === 0) { const k = Math.min(1, M.t / BN.grabT[ph]), a = mQa(M), vx = -Math.sin(a), vy = Math.cos(a); const L = runs(M.x + vx * 30, M.y + vy * 30, vx, vy, 108, 24 * B3K); if (L > 4) mk('lane', M.x + vx * 30, M.y + vy * 30, L, {n: P3.ang(vx, vy), d: [24 * B3K], k, c: k > .7 && Math.floor(t / 70) % 2 ? [[120, 30, 90], [255, 170, 236], [255, 255, 255]] : HOT3, g: 1}); } }
    for (const T of BL.tend) { if (T.t < 0) { const k = 1 + T.t / BN.tendWarn[mPhase(M || {hp: 9})]; mk('pool', T.x, T.y, 8.5, {c: ROT3, k: .35 + .65 * k, g: .5, s: T.ph / 7}); mk('warn', T.x, T.y, 10, {c: Math.floor(t / 70) % 2 && k > .6 ? HOT3 : ROT3, k, g: 1}); continue; }
      const k = T.t < .15 ? T.t / .15 : T.t > .75 ? Math.max(0, (.95 - T.t) / .2) : 1, w = tt * 6 + T.ph, h = 34 * k; mk('hole', T.x, T.y, 7.5, {c: ROT3, g: .8, d: [12], s: T.ph / 7, k: Math.min(1, k * 1.5)}); if (k > .04) P3.vol('tube', T.x, T.y, -6, 4.6, {c: [[84, 24, 92], [176, 62, 206], [246, 176, 255]], via: [T.x + Math.sin(w) * 5, T.y + Math.cos(w * .8) * 3, h * .7], to: [T.x + Math.sin(w + 1.1) * 13 * k, T.y + Math.cos(w * .9) * 6 * k, h], tip: .16, bands: 9, k: 1, s: T.ph / 7, g: .4}); }
    for (const W_ of BL.rings) { if (W_.t < 0 || !W_.t && BL.ph === 'drop') continue; const f = Math.min(1, (1 - W_.r / W_.max) * 2.2); mk('ring', W_.x, W_.y, W_.r + 2, {c: ROT3, g: 1, a: f * .7, d: [4], s: sd(W_)}); P3.vol('ringwall', W_.x, W_.y, 0, W_.r, {c: ROT3, g: 1, a: f, k: .55 + .45 * f, s: sd(W_), d: [17], e: W_.gap == null ? [0, 0, 1] : [W_.gap, BN.ringGap, 1]}); }
    if (KO && KO.crack) { KO.crack.open = Math.min(1, KO.t / .6); rip(KO.crack, KO.crack.open, true); }
    if (K && K.crack && BL.ph === 'pin') rip(K.crack, K.crack.open, BL.sub <= 4);
    if (BL.ph === 'pin' && K && K.sink > 0 && BL.sub >= 4) mk('hole', K.x, K.y, 46, {c: OLD3, d: [26], k: Math.min(1, K.sink / 24), s: .3});
    if (BL.ph === 'end' && BL.sub >= 2 && BL.sub <= 4 && B) { const T0 = BL.sub === 2 ? BL.t - 2 : BL.sub === 3 ? BL.t + 3 : BL.t + 4.4; for (let i = 0; i < 3; i++) { const u = (T0 - i * .9) / 3.2; if (u > 0 && u < 1) P3.mark('ripple', B.x, B.y + 30, 44, {c: 'ghost', k: .1 + u * .9, a: 1 - u, abs: 1, h: FLO[loc()] - 11, reach: 4}); } } }
  function ground(t) { const B = BL.B, M = BL.M, K = BL.K, KO = BL.KO, FX = BL.FX; lamps(t); pen(); if (real()) { ground3(t); return; }
    if (BL.rub && !BL.rub.heap && FX && BL.part === 1) put(FX.rubble_flat[0], BL.rub.x, BL.rub.y + 2);
    for (const c of BL.cuts) { if (c.t > 12) continue; lx.globalAlpha = c.t > 9 ? (12 - c.t) / 3 : 1; if (c.big) crack(c); else if (FX) put(FX.gash[c.v | 0], c.x, c.y); } lx.globalAlpha = 1;
    if (FX) for (const p of BL.pools) blPool(p, t, dot(p.x, p.y));
    if (BL.ph === 'duel' && B && FX) { const ph = bPhase(B);
      if (B.st === 'sweep' && B.sub === 0) blCracks2(B, Math.min(1, B.t / BN.sweepT[ph]), t);
      if (B.st === 'pistol' && B.sub === 0) blSight(B, t, B.t >= BN.aimT[ph]);
      if (B.st === 'pistol' && B.sub === 1 && B.shot && B.shot.t < .16) blTracer(B.shot, t);
      for (const b of BL.bots) { const k = Math.min(1, b.t / BN.botFly), G = FX.glyph; dim(b.x, b.y, 2 + 6 * k, .2 + .3 * k); lx.globalAlpha = Math.min(1, .35 + k); put(G[k > .88 ? (Math.floor(t / 40) % 2 ? 4 : 3) : Math.min(3, Math.floor(k * 3.6))], b.x, b.y); lx.globalAlpha = 1; } }
    if (M && BL.ph === 'mon') { const ph = mPhase(M);
      if ((M.st === 'slam' || M.st === 'slam2') && M.sub === 0 && M.spot) { const T = BN.slamT[ph], k = Math.min(1, M.t / T), hot = M.t >= T * BN.slamLock; dim(M.spot[0], M.spot[1], 5 + 16 * k, .28 + .3 * k); hoop(M.spot[0], M.spot[1], 22, 40, hot ? Math.floor(t / 70) % 2 ? '#ffffff' : '#ff5ae0' : '#b45cff', t / 90); }
      if (M.st === 'grab' && M.sub === 0) { const k = Math.min(1, M.t / BN.grabT[ph]), a = mQa(M), vx = -Math.sin(a), vy = Math.cos(a), W_ = 24 * B3K; lx.fillStyle = k > .7 && Math.floor(t / 70) % 2 ? '#ffffff' : '#ff5ae0';
        for (let d = 30; d < 30 + 108 * k; d += 5) for (const s of [-1, 1]) mark(M.x + vx * d - vy * W_ * s, M.y + vy * d + vx * W_ * s, 2, 1); } }
    for (const T of BL.tend) if (T.t < 0) { const k = 1 + T.t / BN.tendWarn[mPhase(M || {hp: 9})], q = dot(T.x, T.y); blEll(q[0], q[1], Math.round(3 + 6 * k), Math.round(2 + 3 * k), '#2a0e3a'); hoop(T.x, T.y, 10, 18, Math.floor(t / 70) % 2 ? '#ff5ae0' : '#c27cff', t / 120); if (Math.floor(t / 110 + T.ph) % 3 === 0) blDot(q[0] + Math.round(Math.sin(t / 90 + T.ph) * 3), q[1] - 1, '#eabcff'); }
    /* the shockwaves: a wall of light on the rock, open where you may stand */
    for (const W_ of BL.rings) { if (W_.t < 0) continue; const r = W_.r, n = Math.max(24, Math.round(r * 2.6)), D = []; lx.globalAlpha = Math.min(1, (1 - r / W_.max) * 2.2); for (let i = 0; i < n; i++) { const a = i / n * bTAU; if (W_.gap != null && Math.abs(bAngd(a, W_.gap)) < BN.ringGap) continue; const x = W_.x + Math.cos(a) * r, y = W_.y + Math.sin(a) * r; if (vis(x, y)) D.push(dot(x, y)); }
      lx.fillStyle = '#2a0e3a'; for (const q of D) lx.fillRect(q[0] - 1, q[1] + 1, 4, 2); lx.fillStyle = '#b45cff'; for (const q of D) lx.fillRect(q[0] - 1, q[1] - 2, 3, 3); lx.fillStyle = Math.floor(t / 50) % 2 ? '#ffffff' : '#f0d0ff'; for (const q of D) lx.fillRect(q[0] - 1, q[1], 3, 1); lx.fillStyle = '#e0a8ff'; for (let i = 0; i < D.length; i += 3) lx.fillRect(D[i][0], D[i][1] - 3 - i % 2, 1, 2); lx.globalAlpha = 1; }
    if (KO && KO.crack) { KO.crack.open = Math.min(1, KO.t / .6); lines(KO.crack.px, Math.floor(KO.crack.px.length * KO.crack.open), '#b45cff'); }
    if (K && K.crack && BL.ph === 'pin') lines(K.crack.px, Math.floor(K.crack.px.length * K.crack.open), BL.sub <= 4 ? Math.floor(t / 90) % 2 ? '#e0a8ff' : '#b45cff' : '#3a2a52');
    if (BL.ph === 'end' && BL.sub >= 2 && BL.sub <= 4 && B) { const T0 = BL.sub === 2 ? BL.t - 2 : BL.sub === 3 ? BL.t + 3 : BL.t + 4.4; for (let i = 0; i < 3; i++) { const u = (T0 - i * .9) / 3.2; if (u <= 0 || u >= 1) continue; lx.globalAlpha = 1 - u; lx.fillStyle = '#bfeff2'; for (let j = 0; j < 40; j++) { const a = j / 40 * bTAU, q = dot(B.x + Math.cos(a) * (4 + u * 40), B.y + 30 + Math.sin(a) * (4 + u * 40), -12); lx.fillRect(q[0], q[1], 1, 1); } } lx.globalAlpha = 1; } }

  /* THE CAMERA, shot by shot, as the flat fight has it: how much of the ground has to fit (wide, high, in dots), where it looks and how high. It eases inside a shot and jumps between them */
  /* the next place is fetched while they talk, so that the cut to it waits for nothing */
  const soon = ph => { const l = ph === 'tf' && BL.say ? PT : ph === 'fall' && BL.sub === 4 ? DK : ph === 'end' && BL.sub === 7 && BL.from ? BL.from.loc : 0; if (l && C.soon !== l + ph) { C.soon = l + ph; if (W3D.ready) W3D.ready(l); } if (ph === 'duel' || ph === 'mon') C.soon = ''; };
  const C = {x: 240, y: 240, h: 22, n: 0, k: '', z: ''}, FIT = {duel: [176, 200], pit: [236, 236], close: [190, 200], endg: [150, 170], end: [372, 230]};
  const both = (m, x, y, k, wide) => { const v = W3Q.turnd(x - m.x, y - m.y), d = Math.abs(v[0]) * k1() || 1, hw = cam.lw / 2, lo = 1 - (hw - wide) / d, hi = (hw - 20) / d; k = lo <= hi ? clamp(k, lo, hi) : (lo + hi) / 2; k = clamp(k, 0, 1); return [lerp(m.x, x, k), lerp(m.y, y, k)]; };
  function look(ph, m, dt) { const f = R.page(loc()), w = f.el.contentWindow, H = f.H, B = BL.B, M = BL.M, big = M && !M.gone, F = FLO[loc()]; let s, p, up = 14, ck = 4;
    if (BL.part === 2) { if (ph === 'fall' && BL.closeS && B) { s = 'close'; p = [B.x + 6, B.y]; up = 18 - (B.dy || 0) * .85; } else if (ph === 'pin') { s = 'end'; const K = BL.K, KO = BL.KO, L = [M, K, KO, m].filter(Boolean); p = [L.reduce((a, q) => a + q.x, 0) / L.length, L.reduce((a, q) => a + q.y, 0) / L.length]; up = 40; ck = 2.2; }
      else { s = 'pit'; const k = ph === 'fall' ? .7 : ph === 'drop' ? .55 : .4; p = both(m, M.x, M.y, k, 62); up = LAND ? 46 : 30; } }
    else if (ph === 'end') { s = BL.endShot === 2 ? 'end' : 'endg'; p = BL.endShot === 2 ? [240, 356] : [240, 420]; up = BL.endShot === 2 ? 26 : 10; }
    else { s = 'duel'; const F_ = ph === 'crash' && BLH.fl; if (F_ && B) { p = both(F_, B.x, B.y, .4, 24); up = 12; } else if (big) { p = both(m, M.x, M.y, .5, 62); up = 44 + Math.min(60, M.lift || 0); } else p = B ? both(m, B.x, B.y, .42, 26) : [m.x, m.y]; }
    if (BL.say && s !== 'close') up -= LAND ? 6 : 10;   /* (the words lie low: everybody a little higher) */
    soon(ph);
    const [fw, fh] = FIT[s], key = s + '|' + W + '|' + cv.height + '|' + f.cam3; let cut = C.k !== s || !BL.cam; C.k = s;
    if (!w.BLZ) w.eval(OWN); if (C.z !== key || f.blz !== key || w.BLZ() !== f.blz0) { C.z = f.blz = key; w.BLZ(Math.max(1, Math.floor(Math.min(W / fw, cv.height / fh))), s === 'duel'); f.blz0 = w.BLZ(); cut = true; }
    if (cut) { C.x = p[0]; C.y = p[1]; C.h = up; C.n++; } else { const k = Math.min(1, dt * ck); C.x += (p[0] - C.x) * k; C.y += (p[1] - C.y) * k; C.h += (up - C.h) * k; }
    BL.cam = [C.x, C.y]; BL.camS = 0; H.me.cy = F + Math.round(C.h); }
  /* the page of the 3D place (its own size first: the phone may just have been turned, and BLZ() tells if anything has moved the scale since): exactly this scale, further out than a finger may take it (the King, the Prince and you have to fit on a phone). least: only if that is further out than it stands by itself */
  const OWN = `window.BLZ=(()=>{let lo=0;try{const s=size.toString().replace('Math.max(zLo(),','Math.max(window.BLLO||zLo(),');size=(0,eval)('('+s+')');addEventListener('resize',()=>size());}catch(e){}
    return(sc,least)=>{if(!sc)return ZOOM0*100+SC;size();if(least)sc=Math.min(sc,Math.max(zLo(),SC0+ZB+HOME.z));window.BLLO=Math.min(sc,zLo());if(SC!==sc)zoomTo(sc);cam.zt=0;cam.zs=1;ZOOM0=SC-SC0;};})()`;

  /* before anything moves: his 8 ways are counted from the camera, but never while a blow is on its way. Nobody here may be lost in the dark */
  function turn(M, m) { if (M && !/slam|grab|tend/.test(M.st)) M.y0 = cam3().yaw; m.dk3 = 1.75; }
  const pic = M => ((Math.round((mQa(M) - cam3().yaw) / bTAU * MNA) % MNA) + MNA) % MNA;
  const kick = () => { const s = BL.shake > 0 ? BL.shake * 7 : 0, t = R.NOW(), b = window.bossFx && bossFx.shake3 && bossFx.shake3(); return s || b ? [Math.round(Math.sin(t * .09) * s) + (b ? b[0] : 0), Math.round(Math.cos(t * .12) * s * .7) + (b ? b[1] : 0)] : null; };
  const fires = () => ({fires: window.bossFx && bossFx.live ? bossFx.fires.filter(f => f.map).map(f => !!f.lit) : 0});
  /* a finger on him, on his stuck claw or on a crawler is a finger on that spot of the floor */
  const folk = () => { if (!BL.on || BL.lock || BL.say || BL.grab) return []; const v = blVuln(), L = BL.crawl.filter(c => !c.dead).map(c => [c.x, c.y, [c.x, c.y], [-13, -20, 13, 6]]); if (v) L.push([v.x, v.y, [v.x, v.y], v.who === 'b' ? [-17, -46, 17, 6] : [-28, -46, 28, 14]]); return L; };
  const J_ = {floor: 0, walk: false, raw: true, dusk: false, bfires: true, cam: () => BL.on && BL.cam ? [C.x, C.y, C.n] : null, state: fires, shake: kick, folk};
  W3D.use('bldock', {...J_, t: 'bldock', ...W3D.at2(160, 314), floor: 22, spot: R.tapAt(DK), gy: (x, y) => { if (y > 122 || Math.abs(x - 241) > 18) return 22; const c = P[DK].to(x, y); return clamp(W3D.cur.H.gy(c[0], c[1], 40), 22, 40); }});
  W3D.use('blpit', {...J_, t: 'blpit', ...W3D.at2(160, 424), floor: 26, spot: R.tapAt(PT)});

  /* HIS BLOWS LAND WHERE HIS FIST IS DRAWN. Where the fist (or the claws) hits in each of the 8 pictures, in dots from his foot; he steps into the blow by what is missing to the spot on the floor. [right, down] */
  const HIT = {slamL: [[60, -3], [70, -18], [40, -5], [-45, -30], [-55, -20], [-45, -15], [-30, -12], [30, 4]], slamR: [[-35, -8], [-15, -12], [45, -3], [30, -30], [50, -30], [50, -36], [-45, -3], [-55, -5]], slam2: [[0, -5], [10, -27], [40, -15], [0, -8], [0, -8], [0, -8], [-40, -15], [-20, -26]]},
    CLAW = [[66, -84], [80, -30], [70, -66], [-60, -66], [-46, -112], [-62, -132], [-78, -74], [-74, -72]], EYE = {0: [[65, 46], [77, 46]], 1: [[54, 42], [62, 41]], 2: [[57, 32]], 6: [[42, 37]], 7: [[71, 51], [78, 51]]};
  const px2 = (x, y) => way(x / k1(), y / (k1() * A.s)), scr2 = (dx, dy) => { const v = W3Q.turnd(dx, dy); return [v[0] * k1(), v[1] * k1() * A.s]; };
  function lean(M, t) { const i = (8 - pic(M)) % 8, h = HIT[M.pose], n = R.NOW(), dt = Math.min(.05, Math.max(0, (n - (M.lnT || n)) / 1000)); M.lnT = n; let a = 0, b = 0, v = 14;
    if (h && M.spot) { const s = scr2(M.spot[0] - M.x, M.spot[1] - M.y); a = s[0] - h[i][0]; b = s[1] - h[i][1]; v = 40; } else if (/^reach/.test(M.pose)) { a = -.6 * CLAW[i][0]; v = 30; }
    const k = 1 - Math.exp(-dt * v); M.lnx = lerp(M.lnx || 0, a, k); M.lny = lerp(M.lny || 0, b, k); return px2(M.lnx, M.lny); }
  /* in his claws: where you hang, and how high your feet are */
  function grip(M) { const i = (8 - pic(M)) % 8, c = CLAW[i], v = way(((M.lnx || 0) + c[0]) / k1(), 5); return [M.x + v[0], M.y + v[1], 26 + Math.max(6, -c[1] - (M.lny || 0) - 26), c[0], c[1]]; }

  return {on, pen, dot, spot, side, way, over, floor: vis, ground, look, turn, pic, sea: 12, lift: () => 0, C,
    lean, grip,
    eye(B, up, t) { lightsNow([[B.x + (B.face === 'left' ? -4 : 4), B.y - 23 - up, 6, '200,110,255', .6, 4]], t); },
    eyes(M, t, Mx, My) { if ((M.scale || 1) < 1 || !/idle|walk/.test(M.pose)) return; const i = (8 - pic(M)) % 8, f = mFrame('idle0', pic(M)); if (EYE[i]) lightsNow(EYE[i].map(p => [Mx + p[0] - f.ax, My + p[1] + 1 - f.ay - Math.round(M.lift || 0), 7, '230,140,255', .55 + .2 * Math.sin(t / 90), 40]), t); },
    /* the King in the sea: his eyes, and the Stone once it is back in his crown. top = where his picture starts */
    kingEyes(K, f, top, t) { const wl = Y(K.y) + 12, d = top - (Y(K.y) - f.ay), i = kAi(K), L = bossAt('king', 'idleC', K.x, K.y + d, i, 'eyes').map(p => [p[0], p[1], 9, '176,150,255', .5, 50 + p[0]]); if (K.pose === 'calm') { const c = bossAt('king', 'idleC', K.x, K.y + d, i, 'gem'); L.push([c[0], c[1], 26, '200,120,255', .6, 52]); } lightsNow(L.filter(q => Y(q[1]) < wl - 2), t); }};
})();
