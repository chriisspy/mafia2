/* ================= THE KRAKEN, CASTAWAY KEY AND PETE IN THE 3D SEA (23 Dec 2026) =================
   kraken.js goes on running all of it (the arms' minds, the blows, the guns, Koral, the shop, the launch). Here is how it LOOKS while the sea is in blocks (kr3()): this file is loaded
   after kraken.js, w3sea.js and w3ship.js and puts its own functions in the place of kraken.js's drawing ones. With ?flat=1 every one of them hands on to the old one.

   HOW AN ARM, THE HEAD AND THE COIL ARE PLACED (for fog.js too: it uses the same names as before)
     All spots are the game's: x, y on the map (a yard north is a yard east: no .55), z over the calm sea (her main deck 13, KRA.deck).
     KR3.on()                          is the kraken drawn here just now
     krSpawn(B, V, sd), krArm(x, y, o) an arm of the right size for the block ship (about 95 long, 7 thick); krCurve(a, now) fills a.pts = [{x, y, z, r, s, n}, ...], root to tip
     krArmObjs(out, a, B, V, P)        an arm (or any tube of such points) into this picture. a needs {ph, hurt}. It is hidden dot for dot by her hull, masts and sails, hides them where it is in front,
                                       hides and is hidden by you and the other arms, goes under the water at its foot with foam round it, and throws its shadow on her deck
     krCoil(w, B, V, now)              the same points for a coil round her: w = {al, sg, r0, r1, reach 0..1, sq, ph}; draw them with krArmObjs(out, {ph, hurt: 0}, B, V, P)
     krHeadObj(out, A, B)              the head: A.head = {x, y, rise, eye, pour, ...}. It is his own art at .6 of its size (KR3.K). Afterwards H.hp = [x, y, z] is its brow (a line can end there)
     KR3.mark(ax, al, z, r, u)         a blow that is coming, flat on her planks: the ring is just as big as the hit (r), u 0..1 how near it is. Call it while the picture is made (every picture anew)
     KR3.s(x, y, z)                    [x, y] of a spot in the picture's own dots, after W3D.whole(); good once an object of this file has been drawn in this picture
     KR3.over(x, y, z)                 is that spot behind her (hull, masts, sails)? true = hidden
     krShipCam(A, B, hk)               where to look: [x, y, height]; the first two are enough
     krSplash, krPart, krInk, krSplinters   blocks of the sea's own (DECK3.sea) */
if (window.W3D && window.SEA3F && typeof krArmObjs === 'function') window.KR3 = (() => {
  const S3F = SEA3F, B16 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], on = () => !!(W3D.on && kr3() && WL.me && WL.me.loc === SEA && W3D.cur && W3D.cur.H), K = .6;
  const rgb = (r, g, b, a) => (((a == null ? 255 : a) << 24) | (b << 16) | (g << 8) | r) >>> 0;

  /* ---------- the page of the 3D sea, and which blocks of a ship can be seen ---------- */
  let PW = null, G = null; const SKIN = new Map();
  const page = () => { const w = window.DECK3 && DECK3.page(); if (!w) return null; if (w !== PW) { PW = w; G = w.eval('({mods:VMOD,rows:rowsOf})'); SKIN.clear(); } return G; };
  function skin(i) { const g = G.mods[i], O = typeof DECK3 !== 'undefined' && DECK3.O, rev = O && O.m === i ? g.rev + O.sig : g.rev; let s = SKIN.get(i); if (s && s.rev === rev && s.T === g.T) return s.L; const {w, h, d, T} = g, L = [], wh = w * h; for (let z = 0; z < d; z++) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const q = x + w * (y + h * z); if (!T[q]) continue;
      if (x && y && z && x < w - 1 && y < h - 1 && z < d - 1 && T[q - 1] && T[q + 1] && T[q - w] && T[q + w] && T[q - wh] && T[q + wh]) continue; L.push(x, y, z); } SKIN.set(i, s = {rev, T, L: Uint8Array.from(L)}); return s.L; }

  /* ---------- where the map lies in the picture: one sum (the camera has no perspective). A dot here is a dot of the world's own picture, so an arm shares its grid with her planks ---------- */
  const M = {x: 0, y: 0, x0: 0, y0: 0, a: 1, b: 0, c: 0, d: 1, e: 1, dx: 0, dy: 1, dz: .5, det: 1, st: .5, ct: .86, ox: 0, oy: 0, i0: 0, j0: 0};
  const sx = (x, y) => M.x0 + (x - M.x) * M.a + (y - M.y) * M.c, sy = (x, y, z) => M.y0 + (x - M.x) * M.b + (y - M.y) * M.d - z * M.e, dep = (x, y, z) => (x - M.x) * M.dx + (y - M.y) * M.dy + z * M.dz;
  function aim(x, y) { const H = W3D.cur.H, p = H.pic(), q = S3F.to(x, y), s = p.s, px = p.x + Math.round(S3F.S3.sx || 0) * s, py = p.y + Math.round(S3F.S3.sy || 0) * s, o = H.at(q[0], 10, q[1]), a = H.at(q[0] + 64, 10, q[1]), c = H.at(q[0], 10, q[1] + 64), u = H.at(q[0], 74, q[1]), g = H.deep(q[0], q[1]);
    M.i0 = Math.floor(px / s); M.j0 = Math.floor(py / s); M.ox = M.i0 - px / s; M.oy = M.j0 - py / s; M.x = x; M.y = y; M.x0 = o[0] + p.X - M.i0; M.y0 = o[1] + p.Y - M.j0; M.a = (a[0] - o[0]) / 64; M.b = (a[1] - o[1]) / 64; M.c = (c[0] - o[0]) / 64; M.d = (c[1] - o[1]) / 64; M.e = (o[1] - u[1]) / 64; M.det = M.a * M.d - M.b * M.c;
    M.st = Math.sin(H.tilt); M.ct = Math.cos(H.tilt); M.dx = (H.deep(q[0] + 64, q[1]) - g) / 64 * M.ct; M.dy = (H.deep(q[0], q[1] + 64) - g) / 64 * M.ct; M.dz = M.st; }

  /* ---------- the picture the arms are made in: colours and how near each dot is ---------- */
  const F = {W: 0, H: 0, out: null, dirty: false, ok: false, arms: [], marks: [], drawn: false, ms: 0}; let Zs, Fz, TU, TZ, TH, L0, L1, LM, LB, LT;
  const layer = (W, H) => { const c = mk(W, H), id = new ImageData(W, H); return {c, g: c.getContext('2d'), id, u: new Uint32Array(id.data.buffer), b: null}; };
  function size() { const W = Math.ceil(cam.lw) + 2, H = Math.ceil(cam.lh) + 2; if (W === F.W && H === F.H) return; F.W = W; F.H = H; const n = W * H; Zs = new Float32Array(n); Fz = new Float32Array(n); TU = new Uint32Array(n); TZ = new Float32Array(n); TH = new Float32Array(n); L0 = layer(W, H); L1 = layer(W, H); LM = layer(W, H); LB = layer(W, H); LT = L0; }
  const wipe = L => { const b = L.b; if (b) for (let y = b[1]; y < b[3]; y++) L.u.fill(0, y * F.W + b[0], y * F.W + b[2]); L.b = null; };
  const grow = (L, x0, y0, x1, y1) => { if (!L.b) L.b = [x0, y0, x1, y1]; else { const b = L.b; if (x0 < b[0]) b[0] = x0; if (y0 < b[1]) b[1] = y0; if (x1 > b[2]) b[2] = x1; if (y1 > b[3]) b[3] = y1; } };
  const lay = L => { const b = L.b; if (!b) return; const w = b[2] - b[0], h = b[3] - b[1]; if (w <= 0 || h <= 0) return; L.g.putImageData(L.id, 0, 0, b[0], b[1], w, h); lx.drawImage(L.c, b[0], b[1], w, h, M.ox + b[0], M.oy + b[1], w, h); };
  /* a ship into the depths: every block of her that can be seen, two dots by two */
  const stp = (v, q) => Math.round(v / q) * q;
  function splat(B) { const q = S3F.api(), v = q && q.boat(B), g = v && G.mods[v.m]; if (!g) return; const H = W3D.cur.H, P = H.pic(), R = v.R || G.rows({a: stp(v.a, Math.PI / 120), pit: stp(v.pit || 0, .008), rol: stp(v.rol || 0, .008)}), W = F.W, Hh = F.H;
    const at = (x, y, z) => { const p = H.at(x, y, z); return [p[0] + P.X - M.i0, p[1] + P.Y - M.j0, H.deep(x, z) * M.ct + y * M.st]; }, p = at(v.x, v.y, v.z), a = at(v.x + R[0], v.y + R[1], v.z + R[2]), b = at(v.x + R[3], v.y + R[4], v.z + R[5]), c = at(v.x + R[6], v.y + R[7], v.z + R[8]); for (let i = 0; i < 3; i++) { a[i] -= p[i]; b[i] -= p[i]; c[i] -= p[i]; }
    const f = S3F.to(M.x, M.y); p[2] -= H.deep(f[0], f[1]) * M.ct + 10 * M.st;   // (depth counted from the same spot as dep())
    const pv = v.pv || [g.w / 2, 0, g.d / 2], u0 = .5 - pv[0], v0 = .5 - pv[1], w0 = .5 - pv[2], X0 = p[0] + u0 * a[0] + v0 * b[0] + w0 * c[0], Y0 = p[1] + u0 * a[1] + v0 * b[1] + w0 * c[1], Z0 = p[2] + u0 * a[2] + v0 * b[2] + w0 * c[2], h0 = v.y + u0 * R[1] + v0 * R[4] + w0 * R[7] - 10, S = skin(v.m), n = S.length;
    for (let i = 0; i < n; i += 3) { const x = S[i], y = S[i + 1], z = S[i + 2]; if (h0 + x * R[1] + y * R[4] + z * R[7] < -1.5) continue; const px = X0 + x * a[0] + y * b[0] + z * c[0], py = Y0 + x * a[1] + y * b[1] + z * c[1]; if (px < 1 || py < 1 || px >= W - 1 || py >= Hh - 1) continue; const d = Z0 + x * a[2] + y * b[2] + z * c[2], i0 = px | 0, i1 = px + .55 | 0, r0 = (py | 0) * W, r1 = (py - .6 | 0) * W;
      if (d > Zs[r0 + i0]) Zs[r0 + i0] = d; if (d > Zs[r1 + i0]) Zs[r1 + i0] = d; if (d > Zs[r0 + i1]) Zs[r0 + i1] = d; if (d > Zs[r1 + i1]) Zs[r1 + i1] = d; } }
  /* once a picture, when the first thing of ours is drawn */
  let rig = null; function prep() { if (!F.dirty) return F.ok; F.dirty = false; F.ok = false; const B = krShip(); if (!B || !page()) return false; size(); aim(B.x, B.y); Zs.fill(-1e9); splat(B); if (rig) splat(rig); F.ok = true; return true; }
  const seen = (x, y, z, pad) => { const i = sx(x, y) | 0, j = sy(x, y, z) | 0; if (i < 0 || j < 0 || i >= F.W || j >= F.H) return false; return Zs[j * F.W + i] <= dep(x, y, z) + (pad || 1.5); };
  /* how near you are, row by row: you are a flat figure that stands up, so further up the screen you are nearer to the eye */
  const Me = {d: 0, y: 0, t: .6, x: 0}; function meAt() { const m = WL.me, D = typeof NV !== 'undefined' && NV.deck, z = (D ? DECK3.h(D) : OC.sail && OC.boat ? S3F.seat(OC.boat)[2] : S3F.up(m.x, m.y)) - 10; Me.d = dep(m.x, m.y, z); Me.y = sy(m.x, m.y, z); Me.x = sx(m.x, m.y); Me.t = M.st / M.ct; }

  /* ---------- one arm ---------- */
  const NS = 900, S_ = {x: new Float32Array(NS), y: new Float32Array(NS), d: new Float32Array(NS), z: new Float32Array(NS), r: new Float32Array(NS), s: new Float32Array(NS), f: new Float32Array(NS), nx: new Float32Array(NS), ny: new Float32Array(NS)}, BZ = [];
  const bulge = r => BZ[r] || (BZ[r] = (() => { const D = 2 * r + 3, L = new Float32Array(D * D), R2 = (r + .7) * (r + .7); for (let y = 0; y < D; y++) for (let x = 0; x < D; x++) { const a = x - r - 1, b = y - r - 1; L[y * D + x] = Math.sqrt(Math.max(0, R2 - a * a - b * b)); } return L; })());
  function disc(k, r, cx, cy, B) { r = r < 1 ? 1 : r > 16 ? 16 : Math.round(r); const L = KR_ROWS.T[k * 17 + r], ox = Math.round(cx) - r - 1, oy = Math.round(cy) - r - 1, W = F.W; for (let i = 0; i < L.length; i += 4) { const y = oy + L[i]; if (y < B[1] || y >= B[3]) continue; let a = ox + L[i + 1], b = a + L[i + 2]; if (a < B[0]) a = B[0]; if (b > B[2]) b = B[2]; const v = L[i + 3], o = y * W; for (let x = a; x < b; x++) TU[o + x] = v; } }
  function arm(A) { const P = A.P, im = IMG['kr/segs']; if (!im) return; if (KR_ROWS.of !== im) krRowsMake(im, KRA.J.segs.cell); const W = F.W, Hh = F.H, V = [M.dx, M.dy, M.dz]; let n = 0, x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, cross = null;
    for (let i = 0; i < P.length - 1 && n < NS - 40; i++) { const a = P[i], b = P[i + 1]; if (a.z < 0 && b.z >= 0 && !cross) { const k = -a.z / ((b.z - a.z) || 1); cross = {x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, r: a.r + (b.r - a.r) * k}; }
      const L = Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z), st = Math.max(.9, Math.min(a.r, b.r) * .42), m = Math.max(1, Math.min(40, Math.ceil(L / st))), f = a.n[0] * V[0] + a.n[1] * V[1] + a.n[2] * V[2], ux = a.n[0] * M.a + a.n[1] * M.c, uy = a.n[0] * M.b + a.n[1] * M.d - a.n[2] * M.e;
      for (let k = 0; k < m; k++) { const u = k / m, z = a.z + (b.z - a.z) * u; if (z < -26) continue; const x = a.x + (b.x - a.x) * u, y = a.y + (b.y - a.y) * u, r = a.r + (b.r - a.r) * u, X_ = sx(x, y), Y_ = sy(x, y, z); S_.x[n] = X_; S_.y[n] = Y_; S_.d[n] = dep(x, y, z); S_.z[n] = z; S_.r[n] = r; S_.s[n] = a.s + (b.s - a.s) * u; S_.f[n] = f; S_.nx[n] = ux; S_.ny[n] = uy; n++;
        if (X_ - r - 3 < x0) x0 = X_ - r - 3; if (X_ + r + 3 > x1) x1 = X_ + r + 3; if (Y_ - r - 3 < y0) y0 = Y_ - r - 3; if (Y_ + r + 3 > y1) y1 = Y_ + r + 3; } }
    if (!n) return; x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0)); x1 = Math.min(W, Math.ceil(x1)); y1 = Math.min(Hh, Math.ceil(y1)); if (x1 <= x0 || y1 <= y0) return; const B = [x0, y0, x1, y1], tt = performance.now() / 1000;
    for (let y = y0; y < y1; y++) { TU.fill(0, y * W + x0, y * W + x1); TZ.fill(-1e9, y * W + x0, y * W + x1); }
    /* its outline first, and with it how near and how high every dot of it is */
    const T = KR_ROWS.T; for (let q = 0; q < n; q++) { const r = Math.max(1, Math.min(16, Math.round(S_.r[q]))), L = T[r], U = bulge(r), D = 2 * r + 3, ox = Math.round(S_.x[q]) - r - 1, oy = Math.round(S_.y[q]) - r - 1, d0 = S_.d[q], z0 = S_.z[q];
      for (let i = 0; i < L.length; i += 4) { const j = L[i], y = oy + j; if (y < y0 || y >= y1) continue; const i0 = L[i + 1], e = i0 + L[i + 2], v = L[i + 3], o = y * W + ox; for (let x = i0; x < e; x++) { const X_ = ox + x; if (X_ < x0 || X_ >= x1) continue; const b = U[j * D + x], d = d0 + b; if (d > TZ[o + x]) { TZ[o + x] = d; TH[o + x] = z0 - (j - r - 1) * M.ct + b * M.st; } TU[o + x] = v; } } }
    /* then the same layers as ever (kraken.js krDrawRun): dark, middle, light, blotches, the pale underside, its suckers, wet glints */
    const X_ = S_.x, Y_ = S_.y, R_ = S_.r, SS = S_.s, FF = S_.f, NX = S_.nx, NY = S_.ny;
    for (let q = 0; q < n; q++) disc(1, R_[q], X_[q], Y_[q], B);
    for (let q = 0; q < n; q++) if (R_[q] >= 1.4) disc(2, R_[q] * .8, X_[q] - R_[q] * .08, Y_[q] - R_[q] * .2, B);
    for (let q = 0; q < n; q++) if (R_[q] >= 2.2) disc(3, R_[q] * .4, X_[q] - R_[q] * .24, Y_[q] - R_[q] * .5, B);
    for (let q = 0; q < n; q++) { const r = R_[q]; if (r < 2.4) continue; const k = Math.floor(SS[q] / 6), h = krHash(k); if (h > .42 || SS[q] % 6 > 2.8) continue; const oy = (krHash(k + 31) - .6) * r * .5; disc(oy < -r * .25 ? 5 : 4, r * (.22 + .18 * krHash(k + 5)), X_[q] + (krHash(k + 77) - .5) * r * .9, Y_[q] + oy, B); }
    for (let q = 0; q < n; q++) { const r = R_[q]; if (FF[q] < .18 || r < 1.8) continue; disc(6, r * .62, X_[q] + NX[q] * r * .34, Y_[q] + NY[q] * r * .34, B); }
    for (let q = 0; q < n; q++) { const r = R_[q]; if (FF[q] < .3 || r < 2.4) continue; disc(7, r * .3, X_[q] + NX[q] * r * .3, Y_[q] + NY[q] * r * .3 - r * .12, B); }
    let ls = -9; for (let q = 0; q < n; q++) { const r = R_[q]; if (FF[q] < .3 || r < 2) continue; const per = Math.max(3.2, r * 1.15); if (Math.abs(SS[q] - ls) < per) continue; ls = SS[q]; disc(8, Math.max(1, r * .3), X_[q] + NX[q] * r * .5, Y_[q] + NY[q] * r * .5, B); }
    let lg = -9; for (let q = 0; q < n; q++) { const r = R_[q]; if (r < 3) continue; const per = Math.max(5, r * 2); if (Math.abs(SS[q] - lg) < per) continue; lg = SS[q]; if (Math.sin(tt * 3 + SS[q] * .3) < -.6) continue; const gx = Math.round(X_[q] - r * .32), gy = Math.round(Y_[q] - r * .62); if (gy < y0 || gy >= y1) continue; for (let k = 0; k < (r >= 6 ? 2 : 1); k++) if (gx + k >= x0 && gx + k < x1) TU[gy * W + gx + k] = 0xffffffff; }
    /* and into the picture: only where it is nearer than she is, in the light of the hour, going down into the water at its foot */
    const c0 = cross || P[0], w0 = S3F.wave(c0.x, c0.y) - 10, Lr = light(c0.x, c0.y, 14), line = T[4][3], dark = T[17 + 4][3], fl = A.hurt > 0 && Math.floor(A.hurt * 18) % 2 === 0, RR = 12; grow(L0, x0, y0, x1, y1); grow(L1, x0, y0, x1, y1);
    for (let y = y0; y < y1; y++) { const o = y * W, mz = Me.d + (Me.y - y) * Me.t, b4 = ((y + M.j0) & 3) << 2; for (let x = x0; x < x1; x++) { const i = o + x; let v = TU[i]; if (!v) continue; const d = TZ[i]; if (d < Zs[i] - .4 || d <= Fz[i]) continue; const hh = TH[i] - w0; let al = 255, r, g, b;
        if (hh < 0) { const k = -hh / RR; if (k >= 1 || B16[b4 + ((x + M.i0) & 3)] >= 16 * Math.pow(1 - k, .9)) continue; if (v === line) v = dark; const q = .75 * k; r = ((v & 255) * .66 + 46 * .34) * (1 - q) + 8 * q; g = ((v >>> 8 & 255) * .66 + 92 * .34) * (1 - q) + 22 * q; b = ((v >>> 16 & 255) * .66 + 150 * .34) * (1 - q) + 56 * q; al = 215; }
        else { r = v & 255; g = v >>> 8 & 255; b = v >>> 16 & 255; if (fl) { r += (255 - r) * .55; g += (255 - g) * .55; b += (255 - b) * .55; } }
        Fz[i] = d; v = rgb(r * Lr[0] | 0, g * Lr[1] | 0, b * Lr[2] | 0, al); if (d > mz) L1.u[i] = v; else { L0.u[i] = v; L1.u[i] = 0; } } }
    if (cross) foam(cross.x, cross.y, w0, cross.r + 2, tt + (A.ph || 0), Lr); }
  /* the light where it is, never so dark that you cannot see what is coming at you */
  const light = (x, y, z) => { const q = S3F.to(x, y); let l = null; try { l = W3D.cur.H.light(q[0], 10 + z, q[1]); } catch (e) {} return (l || [1, 1, 1]).map(v => clamp(v, .62, 1)); };
  const dot = (x, y, z, v, bias, wide) => { const i0 = Math.floor(sx(x, y)), j = Math.floor(sy(x, y, z)), d = dep(x, y, z) + (bias || 0); if (j < 0 || j >= F.H) return; const mz = Me.d + (Me.y - j) * Me.t; for (let k = 0; k < (wide || 1); k++) { const i = i0 + k; if (i < 0 || i >= F.W) continue; const q = j * F.W + i; if (d < Zs[q] - .4 || d < Fz[q]) continue; const L = d > mz ? L1 : L0; L.u[q] = v; grow(L, i, j, i + 1, j + 1); } };
  /* white water churning in a ring where something goes into the sea, a paler one spreading off it */
  function foam(x, y, z, r, tt, l) { const n = Math.max(12, Math.round(r * 2.2)), C = c => rgb(c[0] * l[0] | 0, c[1] * l[1] | 0, c[2] * l[2] | 0), hi = C([242, 254, 255]), md = C([191, 228, 242]), lo = C([127, 184, 216]);
    for (let i = 0; i < n; i++) { const a = i / n * TAU2 + tt * .6, rr = r + Math.sin(tt * 6 + i * 2.3) * .9, X_ = x + Math.cos(a) * rr, Y_ = y + Math.sin(a) * rr, near = Math.cos(a) * M.dx + Math.sin(a) * M.dy > 0; dot(X_, Y_, z, (i + Math.floor(tt * 7)) % 3 ? near ? hi : md : lo, 1, 2); }
    for (let i = 0; i < n; i++) { if ((i + Math.floor(tt * 5)) % 3 === 0) continue; const a = i / n * TAU2 - tt * .3, rr = r + 2.4 + Math.sin(tt * 4 + i) * .9; if (Math.cos(a) * M.dx + Math.sin(a) * M.dy > -.2) dot(x + Math.cos(a) * rr, y + Math.sin(a) * rr, z, rgb(220 * l[0] | 0, 240 * l[1] | 0, 255 * l[2] | 0, 140), 0, 1); } }

  /* ---------- flat on her planks or on the water: a round patch, just as big as it says ---------- */
  function patch(x, y, z, r, c, a, o) { const X0 = sx(x, y), Y0 = sy(x, y, z), W = F.W, x0 = Math.max(0, Math.floor(X0 - r - 1)), x1 = Math.min(W, Math.ceil(X0 + r + 2)), y0 = Math.max(0, Math.floor(Y0 - r * M.st - 2)), y1 = Math.min(F.H, Math.ceil(Y0 + r * M.st + 2)), v = rgb(c[0], c[1], c[2], a), R2 = r * r, wet = o && o.wet, soft = o && o.soft, D0 = dep(x, y, z); if (x1 <= x0 || y1 <= y0) return; grow(LT, x0, y0, x1, y1);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) { const p = i + .5 - X0, q = j + .5 - Y0, dx = (p * M.d - q * M.c) / M.det, dy = (q * M.a - p * M.b) / M.det, e = dx * dx + dy * dy; if (e > R2) continue; if (soft && e > R2 * .5 && B16[((j + M.j0) & 3) * 4 + ((i + M.i0) & 3)] / 16 < (e / R2 - .5) * 2) continue; const k = j * W + i, d = dx * M.dx + dy * M.dy + D0, s = Zs[k]; if (wet ? s > d + 1 : s > d + 2.4 || s < d - 3.4) continue; if (LT === LB && under(i, j, k, d)) continue; if (LT.u[k] >>> 24 > a) continue; LT.u[k] = v; } }
  /* (a blow's mark is drawn last, over the dark of the night: not over you, nor over an arm that is nearer) */
  const under = (i, j, k, d) => { const y = Me.y - j; return y > 0 && y < 30 && Math.abs(i + .5 - Me.x) < (y > 10 ? 10 : 6) || Fz[k] > d + 2; };
  function ring(x, y, z, r, c, dash, t) { const n = Math.ceil(r * TAU2 * 1.25), v = rgb(c[0], c[1], c[2]); for (let i = 0; i < n; i++) { if (dash && (i + (t | 0)) % 6 > 3) continue; const a = i / n * TAU2, X_ = x + Math.cos(a) * r, Y_ = y + Math.sin(a) * r, p = Math.floor(sx(X_, Y_)), q = Math.floor(sy(X_, Y_, z)); if (p < 0 || q < 0 || p >= F.W || q >= F.H) continue; const k = q * F.W + p, d = dep(X_, Y_, z); if (Zs[k] < d - (LT === LB ? 14 : 3.4) || Zs[k] > d + 2.4 && (i >> 1 & 1) || LT === LB && under(p, q, k, d)) continue; LT.u[k] = v; grow(LT, p, q, p + 1, q + 1); } }   // (behind her rail or a mast: dotted, so you always see the whole of it)
  /* A BLOW THAT IS COMING: its shadow closes in to just the size of the hit, with a red edge round where not to stand */
  function blow(ax, al, z, r, u, t) { const p = nvOn(krShip(), ax, al, z); LT = LB; patch(p[0], p[1], p[2], r * (.25 + .7 * u), [30, 4, 24], 150 + 60 * u | 0); patch(p[0], p[1], p[2], r, [214, 22, 30], 96 + 50 * u | 0); const c = u > .55 ? Math.floor(t / 80) % 2 ? [255, 236, 170] : [255, 58, 46] : [255, 74, 60]; ring(p[0], p[1], p[2], r, c, false, 0); ring(p[0], p[1], p[2], r - .9, c, u <= .55, t / 90); LT = L0; }

  /* what the fight has done to her deck (kraken.js krDeckDraw, there drawn over the flat hull): the holes, broken rails and fires are cut into her own model by w3ship.js */
  function deck(t) { const B = krShip(), W = typeof NV !== 'undefined' && nrW(), A = KRA.A; if (!B || !W || !A || /^(dark|koral|close|W)$/.test(A.ph)) return; const V = VES.blight, fl = KRA.flood || 0;
    const o = DECK3.on(B, 0, 0, .001), u = DECK3.on(B, 10, 0, .001), v = DECK3.on(B, 0, 10, .001), P = (ax, al, z) => [o[0] + (u[0] - o[0]) * ax / 10 + (v[0] - o[0]) * al / 10, o[1] + (u[1] - o[1]) * ax / 10 + (v[1] - o[1]) * al / 10, o[2] + (u[2] - o[2]) * ax / 10 + (v[2] - o[2]) * al / 10 + z];
    for (const k in NV.dm) { if (k[0] !== 'h') continue; const S = nrSlot(k); if (!S) continue; const q = P(S.ax * .85, S.al, S.z); patch(q[0], q[1], q[2], 2.5 + (NV.dm[k] | 0) * 1.3 + fl * 6, [46, 104, 158], 140, {soft: 1}); }   // the sea pooling round each hole
    if (fl > .3) { const q = P(0, -4, W.S.deck); patch(q[0], q[1], q[2], 13 + 26 * fl, [46, 104, 158], 255 * .5 * (fl - .3) | 0, {soft: 1}); }   // her main deck awash
    const px = (q, c, wide) => { const i = Math.floor(sx(q[0], q[1])), j = Math.floor(sy(q[0], q[1], q[2])); if (i < 1 || j < 0 || i >= F.W - 4 || j >= F.H) return; const k = j * F.W + i; if (Zs[k] > dep(q[0], q[1], q[2]) + 2.2) return; for (let n = 0; n < (wide || 1); n++) L0.u[k + n] = c; grow(L0, i, j, i + (wide || 1), j + 1); }, ink = rgb(18, 10, 28), pale = rgb(232, 192, 120), hole = rgb(13, 10, 28);
    for (const C of KRA.dcr) { const n = Math.max(2, Math.ceil(C.pts.length * C.g)); for (let i = 1; i < n && i < C.pts.length; i++) { const a = C.pts[i - 1], b = C.pts[i], q0 = P(a[0], a[1], nrZ(a[0], a[1])), q1 = P(b[0], b[1], nrZ(b[0], b[1])); for (let k = 0; k <= 3; k++) px([lerp(q0[0], q1[0], k / 3), lerp(q0[1], q1[1], k / 3), lerp(q0[2], q1[2], k / 3)], ink, 1); if (i % 2) px([q1[0] + 1, q1[1], q1[2]], pale, 1); } }
    for (const N of KRA.mk) { const q = P(N.ax, N.al, N.z), i = Math.floor(sx(q[0], q[1])), j = Math.floor(sy(q[0], q[1], q[2])), up = Math.min(1, N.t * 6); if (i < 8 || j < 10 || i >= F.W - 9 || j >= F.H - 3 || Zs[j * F.W + i] > dep(q[0], q[1], q[2]) + 2.4) continue; grow(L0, i - 8, j - 9, i + 9, j + 2);   // planks splintered up out of a hole
      const put = (x, y, w, c) => { for (let k = 0; k < w; k++) L0.u[(j + y) * F.W + i + x + k] = c; }; put(-3, -1, 7, hole); put(-3, 0, 6, hole); put(-4, -1, 1, pale); put(4, 0, 1, pale);
      for (let n = 0; n < N.n; n++) { const h = Math.round((2.5 + krHash(N.s + n) * 3.5) * up), dx = Math.round((n - (N.n - 1) / 2) * 3), le = krHash(N.s + n * 7) < .5 ? -.45 : .45; for (let k = 0; k < h; k++) { const x = dx + Math.round(le * k); put(x - 1, -k - 1, 1, ink); put(x + 1, -k - 1, 1, ink); put(x, -k - 1, 1, k === h - 1 ? pale : k % 3 ? rgb(176, 122, 72) : rgb(138, 90, 50)); } } }
    if (KRA.split > 0) { const sd = dep(...P(1, 0, 0)) > dep(...P(0, 0, 0)) ? 1 : -1, wd = 1 + Math.round(KRA.split * 1.4); for (const [a0, sg] of [[-6, 1], [22, -1]]) { const n = Math.ceil(12 * Math.min(1, KRA.split * (sg > 0 ? 1.4 : 1))); if (n < 2) continue;   // HER HULL SPLITTING down her near side, opening
        for (let j = 0; j < n; j++) for (let h = 0; h < 2; h++) { const al = a0 + sg * (j + h / 2) * 1.1 + (krHash(j * 13 + a0) - .5) * 3, hw = nrHw(al); if (hw < 0) continue; const q = P(sd * (hw + 1.4), al, W.S.deck - (j + h / 2) * (W.S.deck - 1) / 12); px(q, hole, wd); if (h && (j + Math.floor(t / 90)) % 3 === 0) px(q, rgb(127, 200, 232), 1); if (!h && j % 3 === 1) px([q[0] + M.a * (wd + 1), q[1] + M.c * (wd + 1), q[2]], pale, 1); } } }
    /* the arms' shadows, then the blows that are coming */
    const rage = krRaging(); for (const a of KRA.arms) { if (!a.pts || a.mode === 'sink') continue; for (let k = 2; k < a.pts.length; k++) { const q = a.pts[k]; if (q.z < W.S.deck || !nvOnHull(B, V, q.x, q.y, -2)) continue; const L = nvLocal(B, q.x, q.y), z = nrZ(L[0], L[1]); if (q.z < z) continue; patch(q.x, q.y, P(L[0], L[1], z)[2], Math.max(1.4, q.r * .9), [8, 2, 20], 74); } }
    for (const a of KRA.arms) if (a.mode === 'slam' && a.atk && !a.atk.hit) F.marks.push([a.atk.ax, a.atk.al, a.atk.z, krSlamR(), clamp(a.mt / ((rage ? .5 : .95) + .4), 0, 1)]); }

  /* ---------- the whole of it, once a picture ---------- */
  function render() { if (F.drawn || !prep()) return F.ok; F.drawn = true; const c0 = performance.now(), t = c0; wipe(L0); wipe(L1); wipe(LB); Fz.fill(-1e9); meAt();
    for (const q of KRA.inks) patch(q.x, q.y, S3F.wave(q.x, q.y) - 10, 3 + q.r * .5, [20, 8, 32], 128 * (1 - q.t / q.l) | 0, {wet: 1, soft: 1});
    deck(t); for (const A of F.arms) arm(A); for (const q of F.marks) blow(...q, t); F.ms = performance.now() - c0; return true; }
  const whole = (x, y, base, fn) => ({img: SEA_BLANK, x: 0, y: 0, base, glow: true, w3b: [x - 500, y - 500, 1000, 1000], after() { const c0 = performance.now(); try { W3D.whole(); fn(); } catch (e) { console.error(e); } const m = WL.me; W3D.at(m.x, m.y); KR3.ms += performance.now() - c0; }});
  /* two sheets of glass: what is further away than you just behind you, what is nearer just in front */
  function ensure(out) { if (F.out === out) return; F.out = out; F.dirty = true; F.drawn = false; F.arms.length = 0; F.marks.length = 0; const m = WL.me; out.push(whole(m.x, m.y, m.y - .3, () => { if (render()) lay(L0); }), whole(m.x, m.y, m.y + .3, () => { if (render()) lay(L1); })); }
  { const f0 = krArmObjs; krArmObjs = function (out, A, B, V, P) { if (!on()) return f0.apply(this, arguments); ensure(out); F.arms.push({P, ph: A.ph || 0, hurt: A.hurt || 0}); }; }

  /* ================= THE HEAD: his art, taken down to the size of the block ship once (every dot the commonest colour under it, a new dark edge), its eyes with it ================= */
  let H3 = null; const EDGE = rgb(20, 9, 42);
  const read = f => { const c = f.c, w = c.width, h = c.height, q = mk(w, h), g = q.getContext('2d', {willReadFrequently: true}); g.drawImage(c, 0, 0); return {w, h, u: new Uint32Array(g.getImageData(0, 0, w, h).data.buffer), ax: f.ax, ay: f.ay}; };
  const med = (A, n) => { for (let i = 1; i < n; i++) { const v = A[i]; let j = i - 1; while (j >= 0 && A[j] > v) { A[j + 1] = A[j]; j--; } A[j + 1] = v; } return A[n >> 1]; }, Q0 = [], Q1 = [], Q2 = [], QC = [];
  /* x0 .. y1 = which dots of the small one (all of it: none given) */
  function small(S, x0, y0, x1, y1) { const ax = Math.round(S.ax * K) + 1, ay = Math.round(S.ay * K) + 1; if (x0 == null) { x0 = y0 = 0; x1 = Math.ceil((S.w - S.ax) * K) + ax + 1; y1 = Math.ceil((S.h - S.ay) * K) + ay + 1; } const w = x1 - x0, h = y1 - y0, O = new Uint32Array(w * h), i_ = 1 / K, op = new Uint8Array((w + 2) * (h + 2));
    for (let y = -1; y <= h; y++) for (let x = -1; x <= w; x++) { const a0 = Math.max(0, Math.floor((x + x0 - ax) * i_ + S.ax + .2)), b0 = Math.max(0, Math.floor((y + y0 - ay) * i_ + S.ay + .2)), a1 = Math.min(S.w, Math.ceil((x + x0 + 1 - ax) * i_ + S.ax - .2)), b1 = Math.min(S.h, Math.ceil((y + y0 + 1 - ay) * i_ + S.ay - .2)); let n = 0, t = 0; for (let b = b0; b < b1; b++) for (let a = a0; a < a1; a++) { t++; const v = S.u[b * S.w + a]; if (v >>> 24 < 90) continue; QC[n] = v; Q0[n] = v & 255; Q1[n] = v >>> 8 & 255; Q2[n] = v >>> 16 & 255; n++; }
      if (!n || n * 2 < t) continue; op[(y + 1) * (w + 2) + x + 1] = 1; if (x < 0 || y < 0 || x >= w || y >= h) continue; const r = med(Q0, n), g = med(Q1, n), b = med(Q2, n); let bi = 0, bd = 1e9; for (let i = 0; i < n; i++) { const v = QC[i], d = Math.abs((v & 255) - r) + Math.abs((v >>> 8 & 255) - g) + Math.abs((v >>> 16 & 255) - b); if (d < bd) { bd = d; bi = i; } } O[y * w + x] = (QC[bi] | 0xff000000) >>> 0; }
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const q = (y + 1) * (w + 2) + x + 1; if (op[q] && !(op[q - 1] && op[q + 1] && op[q - w - 2] && op[q + w + 2])) O[y * w + x] = EDGE; }
    const c = mk(w, h); c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(O.buffer), w, h), 0, 0); return {c, ax: ax - x0, ay: ay - y0}; }
  function headArt() { const P = krHeadArt(); if (!P || !P.idle) { H3 = null; return null; } if (H3 && H3.src === P) return H3; const D0 = BOSSES.J.kraken, poses = Object.keys(P).filter(k => k[0] !== '_' && k !== 'pt' && P[k] && P[k][0] && P[k][0].c), made = {}, pats = {}, raws = {}, raw = (p, d) => { const k = p + d; if (raws.k !== k) { raws.k = k; raws.v = read(P[p][d]); } return raws.v; };
    const one = (p, d) => { const k = p + d; return made[k] || (made[k] = small(raw(p, d))); }, Q = {}, h = {src: P, P: Q, D: {k: K, top: D0.top.map(v => v * K), br: D0.br.map(v => Math.round(v * K)), e: {}}, ms: 0};
    for (const p of poses) { Q[p] = []; for (let d = 0; d < 8; d++) Object.defineProperty(Q[p], d, {get: () => one(p, d)}); }
    for (const p in D0.e) if (P[p]) h.D.e[p] = D0.e[p].map((L, d) => L.map(e => { const f = P[p][d], q = {...e, c: [(e.c[0] - f.ax) * K + Math.round(f.ax * K) + 1, (e.c[1] - f.ay) * K + Math.round(f.ay * K) + 1]}; for (const l of ['cl', 'hf', 'L', 'R']) if (e[l] != null) pats[e[l]] = [p, d]; return q; }));
    /* an eye: laid on the big picture, and that corner of it taken down on the same grid */
    Q.pt = new Proxy([], {get(t, i) { if (typeof i !== 'string' || !pats[i]) return undefined; if (made['e' + i]) return made['e' + i]; const [p, d] = pats[i], f = P[p][d], e = P.pt[i], S = raw(p, d), ex = e.c.width, ey = e.c.height, E = read(e), U = S.u.slice(); for (let y = 0; y < ey; y++) for (let x = 0; x < ex; x++) { const v = E.u[y * ex + x], a = e.ax + x, b = e.ay + y; if (v >>> 24 > 90 && a >= 0 && b >= 0 && a < S.w && b < S.h) U[b * S.w + a] = v; }
      const ax = Math.round(f.ax * K) + 1, ay = Math.round(f.ay * K) + 1, x0 = Math.max(0, Math.floor((e.ax - f.ax) * K + ax) - 1), y0 = Math.max(0, Math.floor((e.ay - f.ay) * K + ay) - 1), s = small({...S, u: U}, x0, y0, Math.ceil((e.ax + ex - f.ax) * K + ax) + 1, Math.ceil((e.ay + ey - f.ay) * K + ay) + 1); return made['e' + i] = {c: s.c, ax: x0, ay: y0}; }});
    H3 = h; const L = []; for (const p of ['idle', 'roar', 'rage', 'rageRoar', 'hurt', 'strain', 'dead']) if (Q[p]) for (const d of [0, 1, 7]) L.push([p, d]); for (const d of [2, 6, 3, 5, 4]) for (const p of poses) L.push([p, d]);
    const next = () => { if (H3 !== h || KRA.A == null) return; const q = L.shift(); if (!q) return; const c0 = performance.now(); one(q[0], q[1]); const e = h.D.e[q[0]]; if (e) for (const o of e[q[1]]) for (const l of ['cl', 'hf', 'L', 'R']) if (o[l] != null) Q.pt[o[l]]; h.ms = Math.max(h.ms, performance.now() - c0); setTimeout(next, 30); }; setTimeout(next, 30); return h; }
  /* her ship, where it is nearer than something flat that stands up at (x, y): cut out of what was just drawn (the 3D picture lies under the glass) */
  function cut(x0, y0, x1, y1, d, fy) { if (typeof drunkL === 'function' && drunkL() > 0) return; x0 = Math.max(0, x0 | 0); y0 = Math.max(0, y0 | 0); x1 = Math.min(F.W, x1 | 0); y1 = Math.min(F.H, y1 | 0); if (x1 <= x0 || y1 <= y0) return; wipe(LM); let any = false; for (let y = y0; y < y1; y++) { const o = y * F.W, dz = d + (fy - y) * M.st / M.ct; for (let x = x0; x < x1; x++) if (Zs[o + x] > dz) { LM.u[o + x] = 0xff000000; any = true; } } grow(LM, x0, y0, x1, y1); if (!any) return; lx.globalAlpha = 1; lx.globalCompositeOperation = 'destination-out'; lay(LM); lx.globalCompositeOperation = 'source-over'; }
  { const f0 = krHeadObj; krHeadObj = function (out, A, B) { if (!on()) return f0.apply(this, arguments); const H = A.head; if (!H || /^(dark|koral|close|W)$/.test(A.ph)) return; const q = headArt(); if (!q) return; ensure(out);
      out.push(whole(H.x, H.y, H.y, () => { if (!prep()) return; const fx = Math.floor(sx(H.x, H.y)), fy = Math.floor(sy(H.x, H.y, 0)); lx.save(); lx.translate(M.ox, M.oy); cam.x = H.x - fx; cam.y = H.y - fy;
        try { krHeadDraw(A, H, B, q.P, q.D); eyes(H); } finally { cam.x = cam.y = 0; lx.restore(); }
        if (H.hp) { const u = H.hp[0] - H.x; H.hp = [H.x + M.a * u, H.y + M.c * u, H.hp[2] / M.e]; }
        cut(fx - 90, fy - 150, fx + 90, fy + 30, dep(H.x, H.y, 0), fy); })); }; }
  /* its eyes shine (under everything that stands nearer) */
  function eyes(H) { if (!H.ew || !(H.eye > 0)) return; const L = H.ew.map((p, i) => [p[0], p[1], 13 * H.eye + 3 + (H.red ? 4 : 0), H.red ? '255,40,30' : '190,255,90', (H.red ? .85 : .6) * H.eye, 70 + i]); if (L.length) lightsNow(L, performance.now()); }
  { const f0 = krHeadGlow; krHeadGlow = function (t) { if (!on()) return f0.apply(this, arguments); }; }
  /* a way on the map as it goes on the screen, laid flat (which way its head must look) */
  const turn = (dx, dy) => [dx * M.a + dy * M.c, (dx * M.b + dy * M.d) / (M.st || .5)];

  return {on, K, s: (x, y, z) => [sx(x, y) + M.ox, sy(x, y, z || 0) + M.oy], over: (x, y, z) => !seen(x, y, z || 0), mark: (ax, al, z, r, u) => { F.marks.push([ax, al, z, r, clamp(u, 0, 1)]); }, turn, M, F, Me, whole, ensure, prep, cut, dep, light, page, get Zs() { return Zs; }, get rig() { return rig; }, set rig(v) { rig = v; }, ms: 0, headArt, blows() { if (F.drawn && F.ok) lay(LB); }, get h3() { return H3; }};
})();

/* ================= THE FIGHT ROUND IT: water, ink, splinters, balls, your aim, the fog wall, the bars, how she leans and sinks, her masts ================= */
if (window.KR3) (() => {
  const {on, M, F, whole} = KR3, Q = () => DECK3.sea, rnd = krRnd, WHITE = [255, 255, 255], PALE = [191, 228, 255];
  /* everything that flies is made of the sea's own blocks */
  { const f0 = krPart; krPart = function (k, x, y, z, vx, vy, vz, l, c) { if (!kr3()) return f0.apply(this, arguments); const q = Q(); if (k === 'ink') q.bit(x, y, z, vx * .7, vy * 1.2, vz * .7, 170, l, Math.random() < .4 ? [70, 30, 104] : [22, 12, 36], 2); else if (k === 'chip') q.chips(x, y, z, 1); else q.bit(x, y, Math.max(0, z), vx * .6, vy * 1.1, vz * .62, 165, l, Math.random() < .35 ? WHITE : PALE, 1); }; }
  { const f0 = krSplash; krSplash = function (x, y, n, big) { if (!kr3()) return f0.apply(this, arguments); const q = Q(); q.splash(x, y, Math.min(24, Math.round(n * .5))); if (big) for (let i = 0; i < Math.min(16, n * .3); i++) { const a = Math.random() * TAU2, v = rnd(6, 26); q.bit(x + Math.cos(a) * 5, y + Math.sin(a) * 5, 1, Math.cos(a) * v, Math.sin(a) * v, rnd(60, 112), 165, rnd(.7, 1.2), i % 3 ? PALE : WHITE, 2); } }; }
  { const f0 = krInk; krInk = function (x, y, z) { if (!kr3()) return f0.apply(this, arguments); sfx('kr_ink'); for (let i = 0; i < 16; i++) { const a = Math.random() * TAU2, v = rnd(8, 40); krPart('ink', x, y, z, Math.cos(a) * v, Math.sin(a) * v, rnd(10, 90), rnd(.6, 1.2)); } if (KRA.inks.length < 6) KRA.inks.push({x, y, t: 0, l: 4.5, r: 8}); }; }
  { const f0 = krSplinters; krSplinters = function (x, y, z, n) { if (!kr3()) return f0.apply(this, arguments); Q().chips(x, y, z + 1, Math.min(14, Math.ceil(n * .5))); }; }
  { const f0 = krPartsDraw; krPartsDraw = function () { if (!on()) return f0.apply(this, arguments); }; }
  /* planks thrown overboard: they come down in the sea beside her, not inside her hull */
  { const f0 = krPlanks; krPlanks = function (x, y, z, n) { const B = krShip(); if (!kr3() || !B) return f0.apply(this, arguments); for (let i = 0; i < n; i++) { const L = nvLocal(B, x, y), sd = Math.abs(L[0]) < 4 ? Math.random() < .5 ? -1 : 1 : Math.sign(L[0]), p = nvOn(B, sd * (ves(B).hw + rnd(5, 16)), L[1] + rnd(-14, 14)); nvPart('plank', p[0], p[1], 0, rnd(-26, 26), rnd(-26, 26), 3 + Math.random() * 2, 0); } }; }
  { const f0 = krCracksDraw; krCracksDraw = function () { if (!on()) return f0.apply(this, arguments); }; }

  /* ---------- where to look: on her, leaning toward the arms that are up; when it rises, toward the head ---------- */
  { const f0 = krShipCam; krShipCam = window.krShipCam = function (A, B, hk) { if (!kr3()) return f0.apply(this, arguments); SEA3F.S3.zoom = 0; const dt = KRA.cdt || .016, y = B.y - (LAND ? 40 : 24); let sx = 0, sy = 0, sw = 0;
      for (const a of KRA.arms) { if (!a.top3 || a.mode === 'sink' || a.mode === 'die') continue; const w = a.atk || a.mode === 'seize' ? 2.5 : 1; sx += ((a.bx + a.top3[0]) / 2 - B.x) * w; sy += ((a.by + a.top3[1]) / 2 - B.y) * w; sw += w; }
      let ox = sw ? clamp(sx / sw * .3, -12, 12) : 0, oy = sw ? clamp(sy / sw * .3, -14, 14) : 0; const m = WL.me; if (typeof NV !== 'undefined' && NV.deck && m) { ox += clamp((m.x - B.x) * .3, -16, 16); oy += clamp((m.y - B.y) * .3, -16, 16); }
      const H = A && A.head; if (hk > 0 && H) { ox += (H.x - B.x) * hk; oy += (H.y - 40 - y) * hk; }
      const k = Math.min(1, dt * 2.2); KH.co = KH.co ? [KH.co[0] + (ox - KH.co[0]) * k, KH.co[1] + (oy - KH.co[1]) * k] : [ox, oy]; return [B.x + KH.co[0], y + KH.co[1], 16]; }; }

  /* ---------- how she lies: she leans to a blow, settles as she floods; her masts, when the coils break them ---------- */
  const ship3 = k => { const w = DECK3.page(), K = w && w.FLEET && w.FLEET.KIND_ && w.FLEET.KIND_[k]; return K && K.k === k ? K : null; };
  let RIG = null; function hull() { const A = KRA.A, B = krShip(); if (!B || !kr3()) return; const live = A && !/^(dark|koral|close|W)$/.test(A.ph);
    if (live) { const h = typeof NV !== 'undefined' && NV.deck ? nrLean() : 0; B.s3 = {...(B.s3 || {}), sunk: Math.max(0, -(KRA.sink || 0) * .62), heel: clamp(h + ((KRA.tilt || 0) + (KRA.rock || 0)) * .022, -.26, .26)}; B.kr3 = 1; if (A.ph === 'rage' || A.ph === 'grab') ship3('blight-rig'); }
    else if (B.kr3) { B.kr3 = 0; B.s3 = null; }
    const N = live && KRA.mast && !A.re ? KRA.mast : null; if (!N) { RIG = null; KR3.rig = null; return; }
    if (!RIG) { const near = KR3.dep(B.x + Math.cos(B.a - Math.PI / 2), B.y + Math.sin(B.a - Math.PI / 2), 0) > KR3.dep(B.x, B.y, 0) ? -1 : 1; RIG = {x: B.x, y: B.y, a: B.a, v: 0, k: 'blight', k3: 'blight-rig', still3: 1, s3: {heel: 0}, near}; }   // (over the side that faces you)
    if (ship3('blight-x') && ship3('blight-rig')) { if (!/-x/.test(B.k3 || '')) B.k3 = 'blight-x'; const u = Math.min(1, N.t / 1.05); RIG.x = B.x; RIG.y = B.y; RIG.a = B.a; RIG.s3 = {heel: RIG.near * 1.45 * u * u, ghost: 1, sunk: B.s3.sunk + Math.max(0, N.t - 1.1) * 7}; KR3.rig = RIG; } }
  { const sc = window.seaCam; window.seaCam = function () { try { hull(); } catch (e) { console.error(e); } return sc ? sc.apply(this, arguments) : null; }; }

  /* ---------- your aim: from the muzzle, over everything (the same marks as every sea fight, naval.js) ---------- */
  function aimDraw(t) { const P = KRA.path, B = krShip(); if (!P || !B) return; const q = Q(), S_ = q.p, held = !!KRA.aim, ready = KRA.rl[P.i] <= 0 && !KRA.held[P.i], hot = P.hit >= 0, col = KRA.held[P.i] ? '#e43b44' : hot ? '#ff5a3a' : ready ? '#ffffff' : '#9fb4d4', p = P.p, end = hot ? P.hit : P.pts.length - 1;
    if (held) { const L = []; for (let n = 0; n <= 20; n++) { const v = krGunDir(B, P.i, -KRN.arc + 2 * KRN.arc * n / 20); L.push(S_(p[0] + v[0] * KRN.range, p[1] + v[1] * KRN.range)); } aimFan(L, t, S_(p[0], p[1], p[2])); }
    lx.globalAlpha = held || hot ? 1 : .85; aimPath(P.pts.map(e => S_(e[0], e[1], e[2])), col, held, t, 1, end); lx.globalAlpha = 1;
    const e = P.pts[end], s = S_(e[0], e[1], hot ? e[2] : 0), N = aimMark(s[0], s[1], col, held, hot, t); if (held) { const w = q.way(e[0], e[1], -P.u[1], P.u[0]); aimChev(N[0], N[1], w[0], w[1], col, t, N[2]); } lx.globalAlpha = 1; }
  { const f0 = krAimDraw; krAimDraw = function (t) { if (!on()) return f0.apply(this, arguments); aimDraw(t); }; }

  /* ---------- THE WALL of fog to the north: it stands along the map, so it runs aslant over the screen; made once for the way the camera looks, laid down in one piece. She stands in front of it ---------- */
  /* (24 Dec 2026: it stands in front of Rot Island's jetty, which showed below it once the camera saw further) */
  const WFOOT = KRN.wall + 135, WALL = new Map(), BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  /* (worked out in plain numbers and laid down in one go; bit: only the next piece of it, a frame at a time while the wall is still out of sight) */
  function wallArt(sl, bit) { const k = Math.round(sl * 1e4) || 0; let Q_ = WALL.get(k); if (!Q_) { for (const o of WALL.keys()) if (o && WALL.size > 1) WALL.delete(o); WALL.set(k, Q_ = {L: null, g: wallSteps(sl)}); } if (Q_.L) return Q_.L;
    const t0 = performance.now(); let r; while (!(r = Q_.g.next()).done) if (bit && performance.now() - t0 > 2) return null; Q_.g = null; return Q_.L = r.value; }
  function* wallSteps(sl) { const N = []; for (const L of [0, 1]) { yield* krFogSteps(L); N[L] = yield* wallMake(sl, L); yield; } return N; }
  function* wallMake(sl, L) { const W = 512, up = 300, ex = Math.ceil(Math.abs(sl) * W), H = krFogTex(L).height, src = KRA['fd' + L], col = krPx(L ? '#1c1830' : '#24203a'), st = Math.round(H * .42), T = new Uint32Array(W * (H + up));
    /* bank behind bank, thicker the further in (no straight edge anywhere) */
    for (let y = 0; y < up - 20; y++) { const a = (up - 20 - y) / 150; if (a >= 1) T.fill(col, y * W, y * W + W); else for (let x = 0; x < W; x++) if (BAY[(y & 3) * 4 + (x & 3)] < a * 16) T[y * W + x] = col; if (y % 24 === 23) yield; }
    for (let n = Math.ceil(up / st) + 1; n >= 0; n--) { const s = n * 197 % W, y0 = up - n * st; for (let r = Math.max(0, -y0); r < H; r++) { const to = (y0 + r) * W, fr = r * W; for (let x = 0; x < W; x++) { const p = src[fr + (x - s + W) % W]; if (p) T[to + x] = p; } if (r % 24 === 23) yield; } }
    /* a gap between the puffs that the open sea does not reach is a hole in the wall: filled (the fine dots of the thin edges stay) */
    { const h = H + up, V = new Uint8Array(W * h), st_ = []; let n = 0; for (let i0 = W * h - 1; i0 >= 0; i0--) { if (T[i0] || V[i0]) continue; const L_ = []; let open = false; V[i0] = 1; st_.push(i0);
        while (st_.length) { const i = st_.pop(), x = i % W, y = i / W | 0; if (y === h - 1) open = true; if (!open) L_.push(i); for (const j of [x ? i - 1 : i + W - 1, x < W - 1 ? i + 1 : i - W + 1, i - W, i + W]) if (j >= 0 && j < W * h && !T[j] && !V[j]) { V[j] = 1; st_.push(j); } if (!(++n & 4095)) yield; }
        if (!open && L_.length > 20) for (const i of L_) T[i] = col; } }
    /* aslant: every column let down by as much as the wall runs down the screen there */
    const c = mk(W, H + up + ex), g = c.getContext('2d'), id = g.createImageData(W, c.height), O = new Uint32Array(id.data.buffer), n = H + up, off = Array.from({length: W}, (_, x) => Math.round(sl * x) + (sl < 0 ? ex : 0));
    for (let y = 0; y < c.height; y++) for (let x = 0; x < W; x++) { const v = y - off[x]; O[y * W + x] = v < 0 ? col : v < n ? T[v * W + x] : 0; if (x === W - 1 && y % 16 === 15) yield; } g.putImageData(id, 0, 0); return {c, h: H, y0: up + (sl < 0 ? ex : 0)}; }
  function wall3(out, m, t) { const A = KRA.A, s = krS(), k = (A && A.ph !== 'W' ? 1 : s >= 8 ? krFogK(m) * (s === 8 ? 1 : .55) : 0) * (window.fogWallK ? fogWallK(m) : 1) * (1 - clamp(krCoveLift()(m.x) / 60, 0, 1)); if (k <= .01 || !krShip()) return; const H = A && A.head, foot = Math.min(WFOOT + Math.sin(t / 2100) * 10, H ? lerp(WFOOT, H.y - 56, ease(Math.min(1, H.rise * 1.4))) : 1e9);
    KR3.ensure(out); const Y_ = Math.min(foot, m.y - .5); out.push(whole(m.x, Math.max(Y_, m.y - 480), Y_, () => { if (!KR3.prep()) return; const sl = M.b / M.a, W = F.W, ya = M.y0 + (foot - M.y) * M.d, xa = M.x0 + (foot - M.y) * M.c, at = x => ya + (x - xa) * sl, far = Math.max(at(0), at(W)) < -24; if (far) { if (wallArt(0, true)) wallArt(sl, true); return; }
      /* while the camera turns (her fight is seen the Mafia Original way) the straight wall is simply drawn aslant; the one for the new way is made on the side */
      const mv = Math.abs(sl - (wall3.sl || 0)) > 1e-5; wall3.sl = sl; let T = mv ? null : wallArt(sl, true), lean = 0; if (!T) { T = wallArt(0, false); lean = sl; } const a = Math.min(1, k * 1.4);
      T.forEach((I, L) => { const lift = L ? 0 : 70, wx = M.x - xa, off = (((-xa + (M.x - 0) * M.a) * (L ? 1 : .7) + t / (L ? 55 : 120)) % 512 + 512) % 512; lx.globalAlpha = a * (L ? .95 : .8); if (lean) { lx.save(); lx.transform(1, lean, 0, 1, M.ox, at(0) + M.oy); for (let x = -Math.round(off); x < W; x += 512) if (x > -512) lx.drawImage(I.c, x, 18 - I.h - lift - I.y0); lx.restore(); return; } for (let x = -Math.round(off); x < W; x += 512) if (x > -512) lx.drawImage(I.c, x + M.ox, Math.round(at(x)) - I.h + 18 - lift - I.y0 + M.oy); });
      if (KRA.flash > 0) { lx.globalAlpha = .3 * KRA.flash; lx.fillStyle = '#c8beff'; lx.beginPath(); lx.moveTo(0, 0); lx.lineTo(W, 0); lx.lineTo(W, Math.max(0, Math.round(at(W)))); lx.lineTo(0, Math.max(0, Math.round(at(0)))); lx.fill(); } lx.globalAlpha = 1; KR3.cut(0, 0, W, Math.max(at(0), at(W)) + 4, -1e8, 0); })); }

  /* the sea goes dark: a dark glass between the 3D picture and the clear sheet the people, the arms and the head are drawn on (paint on that sheet would get holes wherever something stands behind her) */
  let GL = null, gk = 0, gt = 0; const gloom = k => { gt = performance.now(); const f = W3D.cur || W3D.F.seaship, el = W3D.F.seaship && W3D.F.seaship.el; if (!el || !el.parentNode || !f) return; if (!GL || GL.parentNode !== el.parentNode) { if (GL) GL.remove(); GL = document.createElement('div'); GL.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;background:rgb(6,4,22);opacity:0;z-index:1'; el.parentNode.appendChild(GL); gk = 0; }
    const v = Math.round(.3 * k * (1 - .7 * (window.DN && DN.nk || 0)) * 50) / 50; if (v !== gk) { gk = v; GL.style.opacity = v; GL.style.visibility = v ? 'visible' : 'hidden'; } };
  setInterval(() => { if (gk && performance.now() - gt > 220) { gk = 0; GL.style.opacity = 0; GL.style.visibility = 'hidden'; } }, 120);

  /* ---------- everything in the picture ---------- */
  { const f0 = krObjs; krObjs = function (out, m, dt, t) { if (!on()) return f0.apply(this, arguments); const A = KRA.A, B = krShip(), s = krS(), k = A && A.ph !== 'W' ? 1 : s >= 8 ? krFogK(m) * (s === 8 ? 1 : .55) : 0;
      gloom(k);
      wall3(out, m, t); if (KR3.key) KR3.key(out, m, dt, t);
      if (!A || !B || A.ph === 'W') { if (A && A.ph === 'W') krLying(out, m, A); return; } const V = ves(B), now = t / 1000; KR3.ensure(out);
      for (const a of KRA.arms) krArmObjs(out, a, B, V, krCurve(a, now)); for (const w of A.wraps) if (w.reach > 0) krArmObjs(out, {hurt: 0, ph: w.ph}, B, V, krCoil(w, B, V, now));
      if (KR3.rig) SEA3F.boat(KR3.rig); krHeadObj(out, A, B); const q = Q(); for (const b of KRA.balls) for (const [o, c, s_] of [[0, [34, 32, 48], 3], [.012, [90, 88, 110], 2], [.03, [176, 178, 194], 1]]) { const u = clamp((b.t - o) / b.T, 0, 1), d = u * KRN.range; q.dot(b.p0[0] + b.u[0] * d, b.p0[1] + b.u[1] * d, b.p0[2] * (1 - u) + KRN.arcH * 4 * u * (1 - u), c, s_, dt); }
      if (KRA.path) out.push({img: SEA_BLANK, x: -99, y: 0, base: 1e9, after() { try { aimDraw(t); } catch (e) { console.error(e); } }}); }; }

  /* ---------- over the picture: rain, lightning, the bars ---------- */
  let VG = null; const edge = a => { const W = cam.lw, H = cam.lh; if (!VG || VG.width !== W || VG.height !== H) { VG = mk(W, H); const g = VG.getContext('2d'), r = g.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .38, W / 2, H / 2, Math.hypot(W, H) * .52); r.addColorStop(0, 'rgba(4,3,14,0)'); r.addColorStop(1, 'rgba(4,3,14,1)'); g.fillStyle = r; g.fillRect(0, 0, W, H); } lx.globalAlpha = a; lx.drawImage(VG, 0, 0); lx.globalAlpha = 1; };
  { const f0 = krOver; krOver = function (m, dt, t) { if (!on()) return f0.apply(this, arguments); const A = KRA.A; W3D.whole(); try { KR3.blows(); if (F.ok) for (const a of KRA.arms) if (a.top3) { const p = KR3.s(...a.top3), y = KR3.Me.y; if (Math.abs(p[0] - KR3.Me.x) < 26 && p[1] > y - 34 && p[1] < y + 8) p[1] = y - 36; a.top = p; } f0.apply(this, arguments); if (A && /^(rise|rage|grab)$/.test(A.ph)) edge(A.ph === 'grab' ? .5 + .25 * ramp(A.t, 0, KRN.T.grab) : .45); } finally { W3D.at(m.x, m.y); } }; }
})();

/* ================= CASTAWAY KEY: the flames in his fire ring, his ship on the slip as far as she is built, her scraps on the sand, the launch, Pete, waking up =================
   (the island itself, its hut, palms, barrels, crates, fire ring, sign and slip are blocks: mafia2-art/town3d/make_sea_key.py) */
if (window.KR3) (() => {
  const {on} = KR3, S3F = SEA3F;
  { const f0 = krFireAt; krFireAt = function () { if (!kr3()) return f0.apply(this, arguments); const I = krKey(); return I ? {x: I.x + 222, y: I.y + 200, base: I.y + 200} : null; }; }
  { const f0 = krFireGlow; krFireGlow = function (t) { if (!on()) return f0.apply(this, arguments); }; }
  function flames(out, t) { const F = KRF.at, c = [cam.x, cam.y], L = []; if (!F) return; cam.x = F.x - 40; cam.y = F.y - 60; try { krFireObj(L, t); } finally { [cam.x, cam.y] = c; } if (!L.length) return; const f = Math.sin(t / 90) * .5 + Math.sin(t / 53) * .3, draw = L[0].after;
    out.push({img: SEA_BLANK, x: 0, y: 0, base: F.y, w3k: 'krfire', glow: true, w3b: [F.x - 40, F.y - 78, 80, 92], after() { const dark = clamp(1.15 - KR3.light(F.x, F.y, 14)[0], .25, 1); lightsNow([[F.x, F.y - 6, 36 + f * 3, '255,150,60', (.3 + f * .05) * dark, 71], [F.x, F.y - 4, 12 + f * 2, '255,220,140', .26 * dark, 72]], t); draw(); }}); }

  /* her scraps: the ones lying on the sand under your feet, the others standing at their own spot; the ones in the shallows with the water lapping round them */
  const CUT = {}; function scraps(out, t) { const I = krKey(), J = I && I.scraps, R = KRA.P && KRA.P.scraps, im = IMG['pete/scraps']; if (!J || !R || krS() < 9) return; if (!im) { if (!KRA.scrAsk) { KRA.scrAsk = 1; load('pete/scraps', 'assets/pete/scraps.png').catch(() => { KRA.scrAsk = 0; }); } return; } const lk = typeof seaLapK === 'function' ? seaLapK(t) : 0;
    J.forEach((q, i) => { const r = R[q.k]; if (!r) return; const c = CUT[q.k] || (CUT[q.k] = seaCut(im, r)), w = r[2], h = r[3], x = I.x + q.x, flat = KR_FLAT[q.k] && q.wy == null, fy = flat ? I.y + q.y : I.y + q.base, d = flat ? Math.round(h * .28) - (h >> 1) : I.y + q.y - fy;
      out.push({img: SEA_BLANK, x: 0, y: 0, base: fy, w3k: 'krscr' + i, w3b: [x - 8, fy - h - 8, w + 16, h + 16 + (flat ? h : 0)], after() { const X_ = X(x + w / 2) - (w >> 1), Y_ = Y(fy) + d; lx.drawImage(c, X_, Y_); if (q.wy != null) krScrapFoam(X_, Y_ + q.wy, q.wx, lk, t, q.x); }}); }); }

  /* ---------- HER, ON THE SLIP: the same ship in blocks that she sails as, as far as he has built her; down the slip into the sea when she is launched ---------- */
  const Y3 = {x: 0, y: 0, a: Math.PI / 2, v: 0, k: 'blight', k3: '', still3: 1, s3: {sunk: -6, dry: 1}}, kindOf = k => { const w = DECK3.page(), K = w && w.FLEET && w.FLEET.KIND_ && w.FLEET.KIND_[k]; return K && K.k === k ? K : null; };
  const stage = S => !S.hull ? 'slip1' : !S.deck ? 'slip2' : 'reck-' + (S.copper ? 'n' : 'p') + (S.guns ? 4 : 0) + (S.ram ? 'r' : '') + (S.harpoon ? 'h' : '') + (S.rig ? S.spyglass ? 's' : '' : 'x');
  function slip(out, m, dt, t) { const I = krKey(), L = KRA.L; if (!I || !I.slip || krS() < 9 || (KRA.l && !L) || krS() >= 11 && !L || (KRA.A && KRA.A.ph !== 'W')) { Y3.k3 = ''; return; } const k = stage(KRA.sh || {}); if (Y3.k3 !== k && (kindOf(k) || !Y3.k3 && kindOf('slip1'))) Y3.k3 = kindOf(k) ? k : 'slip1'; if (!Y3.k3) return;
    if (KRA.ybump) KRA.ybump = Math.max(0, KRA.ybump - dt * 2.5); const T = KRN.launch, u = L ? ramp(L.t, T.creak, T.creak + T.slide) : 0, wet = u > .3, shake = KRA.ybump ? Math.sin(KRA.ybump * 18) * KRA.ybump * .02 : L && L.t < T.creak ? Math.sin(L.t * 30) * .006 : 0;
    Y3.x = I.x + I.slip.x; Y3.y = L ? L.y : I.y + I.slip.y; Y3.v = 0; Y3.still3 = u > .3 && u < 1 ? 0 : 1; Y3.s3 = wet ? {sunk: lerp(-6, 0, ramp(u, .3, .75)), dive: -.1 * Math.sin(Math.PI * ramp(u, .25, .85))} : {sunk: -6 + (KRA.ybump ? Math.sin(KRA.ybump * 18) * KRA.ybump * -1.2 : 0), dry: 1, heel: shake, dive: -.07 * ramp(u, 0, .3)}; S3F.boat(Y3);
    if (L && u > .3 && u < 1.0 && Math.random() < dt * 26) { const sd = Math.random() < .5 ? -1 : 1; S3F.spray(Y3.x + sd * krRnd(10, 24), Y3.y + krRnd(30, 58), 3); } }
  { const sc = window.seaCam; window.seaCam = function () { const L = KRA.L; if (!L || !kr3()) return sc ? sc.apply(this, arguments) : null; S3F.S3.zoom = 0; return [L.x - 14, lerp(L.y0, L.y, LAND ? .48 : .8) - (LAND ? 6 : 14), 26]; }; }   // (sideways there is room for her and for Pete, not for more)

  KR3.key = (out, m, dt, t) => { const I = krKey(); if (!I) return; const far = Math.hypot(m.x - I.x - I.w / 2, m.y - I.y - I.h / 2) > 900; if (far && !KRA.L) return; flames(out, t); scraps(out, t); slip(out, m, dt, t); };

  /* ---------- waking up on the sand; the eyelids over the whole screen ---------- */
  { const f0 = krLying; krLying = function (out, m, A) { if (!on()) return f0.apply(this, arguments); const L = []; f0(L, m, A); for (const o of L) out.push({...o, w3k: 'krlie', w3b: [m.x - 34, m.y - 34, 68, 44]}); }; }
  { const f0 = krWakeOver; krWakeOver = function (A) { if (!on() || !A || A.ph !== 'W') return f0.apply(this, arguments); W3D.whole(); try { f0(A); } finally { W3D.at(WL.me.x, WL.me.y); } }; }

  /* ---------- Pete: a tap on him (or on her, on the slip) is a tap on his spot; walk up to him and he talks ---------- */
  { const p = W3D.places[SEA]; if (p) { const f0 = p.folk; p.folk = () => { const L = f0 ? f0() : [], I = krKey(), m = WL.me; if (!I || !m || !KRA.pOk || krS() < 9 || OC.sail || KRA.A || KRA.L || !krOnKey(m)) return L; const P = krPeteAt(); L.push([P[0], P[1], [P[0], P[1] - 10], [-16, -44, 16, 6]]);
        if (I.slip && krS() >= 10 && !window.krLaunched()) L.push([I.x + I.slip.x, I.y + I.slip.y, [I.x + I.slip.x, I.y + I.slip.y - 20], [-44, -66, 44, 26]]); return L; }; } }
  { const f0 = krWalkUp; krWalkUp = function (m, J) { if (!on() && !W3D.cur || !kr3() || !J) return f0.apply(this, arguments); const v = W3D.cur.H.turn(J.x, J.y); return f0(m, {...J, x: v[0], y: v[1]}); }; }
})();
