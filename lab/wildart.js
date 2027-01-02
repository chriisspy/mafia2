/* ================= THE SMALL CREATURES, WHAT THEY LOOK LIKE (31 Dec 2026) =================
   Pebble Mite, Cave Bat, Hatchling (the mine, 5 to 15), the Old Miner (a skeleton, 8 to 20), the Acid Toad (11 to 20), Thornhound, Sporecap, Gloomwing, the Old Stump (the Forgotten Forest). Who they are and what they do: wild.js.
   Every one is a figure of cubes put together here in code, the same left and right, one figure for each moment of each movement. draw() looks at a figure from the game's own camera and gives back a picture.
   This file runs BESIDE the game (a Worker, asked by wild.js one picture at a time), so that drawing never costs the game a frame. Where there is no Worker it is loaded as a script: window.WILDART.
   To look at one on its own: mafia2-art/armory/creatures */
(root => {
/* ================= WHAT THEY LOOK LIKE: figures made of cubes =================
   One cube is one dot of the 3D world. A figure is a box of cubes; every cube knows its MATERIAL (a ramp of colours, dark to light), a little TONE of its own (grain, cracks) and which way it LOOKS (worked out from
   the cubes round it), so the light falls over it as it turns, instead of every side of it being one flat colour. shot() looks at it from the game's own camera and keeps the picture. Left and right are cut from the
   same numbers: every pair is made by one call with s = -1 and s = 1 */
const ART = (() => {
  const TAU = Math.PI * 2, clamp = (v, a, b) => v < a ? a : v > b ? b : v, mix = (a, b, k) => a + (b - a) * k, rgb = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const n3 = (x, y, z) => { let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(z | 0, 1274126177); h = Math.imul(h ^ h >>> 13, 1103515245); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
  /* materials: dark to light, eight steps. The ones after GLOW shine by themselves */
  const RAMP = {
    bark: ['#150b1c', '#26142c', '#3b2138', '#543144', '#704650', '#8f625e', '#b18672', '#d8b594'],
    husk: ['#0e0718', '#1a0e25', '#291732', '#3b223d', '#523147', '#704853', '#976860', '#c69a7e'],
    wood: ['#2a1420', '#4a2430', '#6f3a38', '#94603f', '#b07c50', '#c99a66', '#e2bd86', '#f4dcae'],
    moss: ['#06201f', '#0c3431', '#155046', '#22705a', '#35926c', '#58b483', '#8fd6a2', '#caf2cc'],
    leaf: ['#0a1c30', '#102f4a', '#174a68', '#216c86', '#36929e', '#5dbab4', '#98dfcf', '#d5f7ea'],
    thorn: ['#3a2438', '#5a3b4b', '#80595e', '#a88073', '#cdaa8d', '#ead0ab', '#f8eacb', '#fffaea'],
    void: ['#07060f', '#07060f', '#0b0a18', '#0f0e22', '#14132c', '#1a1a38', '#202044', '#282852'],
    cap: ['#0c1c52', '#113079', '#184ba4', '#2370cc', '#3399e8', '#57c2f8', '#94e4ff', '#d6f8ff'],
    stem: ['#232a4a', '#38436b', '#54648e', '#7689b0', '#9db0cf', '#c2d2e6', '#e2edf6', '#fbffff'],
    gill: ['#122a58', '#1a4480', '#2968ac', '#3f92d2', '#66b9ea', '#97dbf8', '#c6f1ff', '#eefcff'],
    fluff: ['#2b2440', '#453a5c', '#66587c', '#8b7b9c', '#b1a2ba', '#d2c6d4', '#ece4e8', '#ffffff'],
    wing: ['#121030', '#1d1a4a', '#2b2869', '#3f3b8b', '#5a57ae', '#7f7dcc', '#aaa9e4', '#d6d5f6'],
    winb: ['#0c2440', '#113a5c', '#19587c', '#257b9a', '#3ba2b4', '#66c6c8', '#a2e3dc', '#dcf9f0'],
    dusk: ['#2a1634', '#432046', '#63305a', '#87476c', '#ab6680', '#cb8d98', '#e6b9b6', '#f8e2d8'],
    stone: ['#17131f', '#2c2734', '#46404c', '#625b64', '#7f777c', '#9d9594', '#bfb7b0', '#e2dbd0'],
    fur: ['#1a0f1c', '#301b2e', '#4a2b40', '#684052', '#895b66', '#ab7c7e', '#cda59c', '#ecd2c2'],
    skin: ['#2e1224', '#4c1d34', '#702f44', '#984854', '#bd6a68', '#da9284', '#efbca8', '#fce2d0'],
    pale: ['#3a2c44', '#5a4a62', '#82708a', '#ab9ab0', '#cfc2cd', '#e8dfe2', '#f8f3f1', '#ffffff'],
    web: ['#260f22', '#3c172e', '#58233a', '#783348', '#9a4a55', '#ba6a68', '#d99484', '#f2c4ae'],
    blush: ['#4a2438', '#74384c', '#a05660', '#c67e78', '#e2a693', '#f4cbb2', '#fde8d4', '#fffaf0'],
    bone: ['#2c1f36', '#54415a', '#8d7a80', '#bfae9c', '#ded1b2', '#f1e8cc', '#fdf8e6', '#ffffff'],
    helm: ['#331522', '#5a2722', '#8a4420', '#b8681f', '#dd9128', '#f5ba3e', '#ffdd74', '#fff4bc'],
    rust: ['#1c1524', '#332838', '#50424e', '#735c5e', '#987770', '#bc9a8a', '#dcc4b0', '#f6eade'],
    rag: ['#120f26', '#1e1b40', '#2e2c5e', '#43437e', '#5c609c', '#7c83b8', '#a5add2', '#d3d9ec'],
    toad: ['#150b2a', '#26154a', '#3d256c', '#58398e', '#7652ac', '#9874c6', '#bd9fdd', '#e4d2f2'],
    tbel: ['#2a2430', '#4b4442', '#746c52', '#9f9a66', '#c6c482', '#e0e2a4', '#f2f5cc', '#ffffee'],
    gum: ['#2a0a22', '#4c1436', '#76244c', '#a43c60', '#cc5e74', '#e68a92', '#f6b8b4', '#ffe2da'],
    GLOW: null,
    acid: ['#2f8f1c', '#5cc61e', '#a2f02c', '#dcff6a', '#fbffd8'],
    blue: ['#1557c8', '#1f86f0', '#3fb4ff', '#8fe4ff', '#e8fdff'], amber: ['#b8431a', '#f0772a', '#ffab3c', '#ffdc74', '#fff8d2'], rose: ['#a8264c', '#e0466a', '#ff7f8c', '#ffb8ae', '#fff0e2'], dead: ['#0e1430', '#141d42', '#1c2a58', '#26386e', '#304684']};
  const M = {}, COL = [null]; let GL = 0; { let i = 1; for (const k in RAMP) { if (!RAMP[k]) { GL = i; continue; } M[k] = i++; COL.push(RAMP[k].map(rgb)); } }
  const reramp = (k, L) => { COL[M[k]] = L.map(q => typeof q === 'string' ? rgb(q) : q); };

  /* ---------- making one ---------- w, h, d even; x and z are counted from the middle, so -x is exactly the mirror of x */
  function fig(w, h, d, draw) {
    const n = w * h * d, m = new Uint8Array(n), t = new Int8Array(n), nr = new Int8Array(n * 3), hx = w / 2, hz = d / 2; let gx = 0, gy = 0, gz = 0;   // (gx gy gz: which way the skin looks where scan() is now; a round thing knows that of itself)
    const put = (i, j, k, mt, tn, nn) => { if (i >= 0 && j >= 0 && k >= 0 && i < w && j < h && k < d) { const q = i + w * (k + d * j); m[q] = mt; t[q] = tn || 0; nr[q * 3] = nn ? nn[0] * 100 : 0; nr[q * 3 + 1] = nn ? nn[1] * 100 : 0; nr[q * 3 + 2] = nn ? nn[2] * 100 : 0; } };
    const set = (x, y, z, mt, tn, nn) => put(Math.floor(x + hx), Math.floor(y), Math.floor(z + hz), mt, tn, nn);   // nn: which way it looks (for a wing, which is only a skin)
    /* f(x, y, z) says what is there: 0 nothing, -1 leave what is there, else material | tone + 8 << 8 */
    const scan = (x0, y0, z0, x1, y1, z1, f) => { const a0 = Math.max(0, Math.floor(x0 + hx)), a1 = Math.min(w - 1, Math.floor(x1 + hx)), b0 = Math.max(0, Math.floor(y0)), b1 = Math.min(h - 1, Math.floor(y1)), c0 = Math.max(0, Math.floor(z0 + hz)), c1 = Math.min(d - 1, Math.floor(z1 + hz));
      for (let j = b0; j <= b1; j++) for (let k = c0; k <= c1; k++) for (let i = a0; i <= a1; i++) { gx = gy = gz = 0; const v = f(i + .5 - hx, j + .5, k + .5 - hz); if (v === -1 || v === undefined) continue; const q = i + w * (k + d * j); if (!v) m[q] = 0; else { m[q] = v & 255; t[q] = (v >> 8) - 8; const l = Math.hypot(gx, gy, gz) || 1; nr[q * 3] = gx / l * 100; nr[q * 3 + 1] = gy / l * 100; nr[q * 3 + 2] = gz / l * 100; } } };
    /* a round lump: C its middle, R how thick each way, R3 (optional) turned: [yaw, pitch, roll]. tex(u, v, w, e): u v w from -1 to 1 inside it, e = 1 at its skin; gives a tone, or [material, tone], or null = hollow, or nothing at all = leave what is there */
    const val = (mt, r) => r === null ? 0 : r === undefined ? -1 : Array.isArray(r) ? r[0] | (Math.round(r[1]) + 8) << 8 : mt | (Math.round(r || 0) + 8) << 8;
    const ell = (C, R, mt, tex, T) => { const L = T ? Math.max(...R) : 0, e0 = T ? [L, L, L] : R; let c1 = 1, s1 = 0, c2 = 1, s2 = 0, c3 = 1, s3 = 0; if (T) { c1 = Math.cos(T[0] || 0); s1 = Math.sin(T[0] || 0); c2 = Math.cos(T[1] || 0); s2 = Math.sin(T[1] || 0); c3 = Math.cos(T[2] || 0); s3 = Math.sin(T[2] || 0); }
      scan(C[0] - e0[0], C[1] - e0[1], C[2] - e0[2], C[0] + e0[0], C[1] + e0[1], C[2] + e0[2], (x, y, z) => { let a = x - C[0], b = y - C[1], c = z - C[2]; if (T) { let p = a * c1 - c * s1, q = a * s1 + c * c1; a = p; c = q; p = b * c2 + c * s2; q = -b * s2 + c * c2; b = p; c = q; p = a * c3 + b * s3; q = -a * s3 + b * c3; a = p; b = q; } a /= R[0]; b /= R[1]; c /= R[2]; const e = a * a + b * b + c * c; if (e > 1) return -1; gx = a / R[0]; gy = b / R[1]; gz = c / R[2]; if (T) { let p = gx * c3 - gy * s3, q = gx * s3 + gy * c3; gx = p; gy = q; p = gy * c2 - gz * s2; q = gy * s2 + gz * c2; gy = p; gz = q; p = gx * c1 + gz * s1; q = -gx * s1 + gz * c1; gx = p; gz = q; } return val(mt, tex ? tex(a, b, c, Math.sqrt(e), x, y, z) : 0); }); };
    /* a limb from A to B, thick ra at A and rb at B. tex(k, an, q): k along it, an = the angle round it (0 = up), q = 1 at its skin */
    const cap = (A, B, ra, rb, mt, tex, flat) => { const dx = B[0] - A[0], dy = B[1] - A[1], dz = B[2] - A[2], LL = dx * dx + dy * dy + dz * dz || 1e-6, L = Math.sqrt(LL), r = Math.max(ra, rb) * (flat > 1 ? flat : 1); let ux = -dy * dx / LL, uy = 1 - dy * dy / LL, uz = -dy * dz / LL, ul = Math.hypot(ux, uy, uz); if (ul < .05) { ux = 0; uy = 0; uz = 1; ul = 1; } ux /= ul; uy /= ul; uz /= ul; const vx = (dy * uz - dz * uy) / L, vy = (dz * ux - dx * uz) / L, vz = (dx * uy - dy * ux) / L;
      scan(Math.min(A[0], B[0]) - r, Math.min(A[1], B[1]) - r, Math.min(A[2], B[2]) - r, Math.max(A[0], B[0]) + r, Math.max(A[1], B[1]) + r, Math.max(A[2], B[2]) + r, (x, y, z) => { const a = x - A[0], b = y - A[1], c = z - A[2], k = clamp((a * dx + b * dy + c * dz) / LL, 0, 1), px = a - dx * k, py = b - dy * k, pz = c - dz * k, R = mix(ra, rb, k); let p = px * ux + py * uy + pz * uz, q = px * vx + py * vy + pz * vz; const o = Math.max(0, px * px + py * py + pz * pz - p * p - q * q); if (flat) { q /= flat; } const D = Math.sqrt(p * p + q * q + o); if (D > R) return -1; gx = px; gy = py; gz = pz; return val(mt, tex ? tex(k, Math.atan2(q, p), D / R, x, y, z) : 0); }); };
    const line = (P, r0, r1, mt, tex) => { const n = P.length - 1; let T = 0; const S = [0]; for (let i = 0; i < n; i++) S.push(T += Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1], P[i + 1][2] - P[i][2])); for (let i = 0; i < n; i++) { const a = S[i] / T, b = S[i + 1] / T; cap(P[i], P[i + 1], mix(r0, r1, a), mix(r0, r1, b), mt, tex && ((k, an, q, x, y, z) => tex(mix(a, b, k), an, q, x, y, z))); } };
    const S = {w, h, d, m, t, nr, hx, hz, set, scan, ell, cap, line, n: (x, y, z) => { gx = x; gy = y; gz = z; }, at: (x, y, z) => { const i = Math.floor(x + hx), j = Math.floor(y), k = Math.floor(z + hz); return i < 0 || j < 0 || k < 0 || i >= w || j >= h || k >= d ? 0 : m[i + w * (k + d * j)]; }, L: []};
    draw(S); return finish(S); }
  const THIN = []; for (const k of ['wing', 'winb', 'web']) THIN[M[k]] = 1;
  /* which way every cube on the outside looks, and how deep in a corner it lies; then only the box that is really used is kept */
  function finish(S) { const {w, h, d, m, t, nr} = S; let x0 = w, x1 = -1, y1 = -1, z0 = d, z1 = -1; for (let j = 0, q = 0; j < h; j++) for (let k = 0; k < d; k++) for (let i = 0; i < w; i++, q++) if (m[q]) { if (i < x0) x0 = i; if (i > x1) x1 = i; if (j > y1) y1 = j; if (k < z0) z0 = k; if (k > z1) z1 = k; }
    if (x1 < 0) { x0 = x1 = z0 = z1 = y1 = 0; } const W = x1 - x0 + 1, H = y1 + 1, D = z1 - z0 + 1, v = new Uint8Array(W * H * D), N = new Uint16Array(W * H * D), on = (i, j, k) => i >= 0 && j >= 0 && k >= 0 && i < w && j < h && k < d && m[i + w * (k + d * j)] ? 1 : 0;
    for (let j = 0; j < H; j++) for (let k = 0; k < D; k++) for (let i = 0; i < W; i++) { const a = i + x0, c = k + z0, q = a + w * (c + d * j), mt = m[q]; if (!mt) continue; const o = i + W * (k + D * j); v[o] = mt;
      if (on(a - 1, j, c) && on(a + 1, j, c) && on(a, j - 1, c) && on(a, j + 1, c) && on(a, j, c - 1) && on(a, j, c + 1)) { N[o] = 0; continue; }
      if (THIN[mt] && (nr[q * 3] || nr[q * 3 + 1] || nr[q * 3 + 2])) { N[o] = clamp(t[q] + 8, 1, 15) << 12 | Math.round((nr[q * 3] / 100 + 1) * 7.5) << 8 | Math.round((nr[q * 3 + 1] / 100 + 1) * 7.5) << 4 | Math.round((nr[q * 3 + 2] / 100 + 1) * 7.5); continue; }
      let nx = 0, ny = 0, nz = 0; for (let y = -2; y <= 2; y++) for (let z = -2; z <= 2; z++) for (let x = -2; x <= 2; x++) { const r = x * x + y * y + z * z; if (!r) continue; if (on(a + x, j + y, c + z)) { const f = r > 6 ? .22 : 1 / Math.sqrt(r) * .6; nx -= x * f; ny -= y * f; nz -= z * f; } }
      { const l = Math.hypot(nx, ny, nz) || 1, a1 = nr[q * 3], b1 = nr[q * 3 + 1], c1 = nr[q * 3 + 2]; if (a1 * nx + b1 * ny + c1 * nz > 0) { nx = nx / l + a1 / 100; ny = ny / l + b1 / 100; nz = nz / l + c1 / 100; } }   // half of what the shape knows of itself, half of what the cubes round it say (where two shapes meet)
      const L = Math.hypot(nx, ny, nz); if (L < .2) { nx = 0; ny = 1; nz = 0; } else { nx /= L; ny /= L; nz /= L; }
      let oc = 0; for (const f of [3, 5]) { if (on(Math.round(a + nx * f), Math.round(j + ny * f), Math.round(c + nz * f))) oc += 2; if (on(Math.round(a + nx * f), Math.round(j + ny * f + f * .7), Math.round(c + nz * f))) oc++; }
      const tn = clamp(t[q] - (oc > 3 ? 2 : oc > 1 ? 1 : 0) + 8, 1, 15);
      N[o] = tn << 12 | Math.round((nx + 1) * 7.5) << 8 | Math.round((ny + 1) * 7.5) << 4 | Math.round((nz + 1) * 7.5); }
    return {w: W, h: H, d: D, ox: S.hx - x0, oz: S.hz - z0, v, N, L: S.L}; }

  /* what is left of one when it falls apart: k 0-1 of its cubes are gone, in lumps, the high ones first, and what stays has sunk down onto the ground */
  function crumble(F, k) { const {w, h, d} = F, v = new Uint8Array(w * h * d), N = new Uint16Array(w * h * d); for (let z = 0; z < d; z++) for (let x = 0; x < w; x++) { let to = 0; for (let y = 0; y < h; y++) { const q = x + w * (z + d * y); if (!F.v[q]) continue; if (n3(x >> 1, y >> 1, z >> 1) * .75 + y / h * .5 < k) continue; const t = Math.max(to, Math.round(y * (1 - k * .8))); if (t >= h) continue; const o = x + w * (z + d * t); v[o] = F.v[q]; N[o] = F.N[q] || 8 << 12 | 0x7e7; to = t + 1; } } return {...F, v, N, L: []}; }

  /* ---------- seeing one ---------- C: the camera, {A, B, V, aa, bb, ab, dt}: how a step right, up and forward moves on the screen. a: which way it faces */
  const camera = (yaw, tilt) => { const c = Math.cos(yaw), s = Math.sin(yaw), st = Math.sin(tilt), ct = Math.cos(tilt); return frameOf([c, s * st], [0, -ct], [-s, c * st]); };
  function frameOf(ex, ey, ez) { const A = [ex[0], ey[0], ez[0]], B = [ex[1], ey[1], ez[1]]; let V = [A[1] * B[2] - A[2] * B[1], A[2] * B[0] - A[0] * B[2], A[0] * B[1] - A[1] * B[0]]; const L = Math.hypot(...V) * (V[1] < 0 ? -1 : 1); V = V.map(q => q / L); const aa = A[0] ** 2 + A[1] ** 2 + A[2] ** 2, bb = B[0] ** 2 + B[1] ** 2 + B[2] ** 2, ab = A[0] * B[0] + A[1] * B[1] + A[2] * B[2]; return {A, B, V, aa, bb, ab, dt: aa * bb - ab * ab}; }
  const KEY = (() => { const v = [-.5, .74, .45], l = Math.hypot(...v); return v.map(q => q / l); })(), EDGE = [1, 3, 46];
  /* gives {d: the dots, e: only what glows (or null), w, h, ox, foot} */
  function draw(F, C, a) { const cs = Math.cos(a), sn = Math.sin(a), {A, B, V, aa, bb, ab, dt} = C, Fw = F.w, Fh = F.h, Fd = F.d, Fv = F.v, FN = F.N;
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const i of [0, Fw]) for (const j of [0, Fh]) for (const k of [0, Fd]) { const X = i - F.ox, Z = k - F.oz, wx = X * cs + Z * sn, wz = -X * sn + Z * cs, u = A[0] * wx + A[1] * j + A[2] * wz, v = B[0] * wx + B[1] * j + B[2] * wz; if (u < x0) x0 = u; if (u > x1) x1 = u; if (v < y0) y0 = v; if (v > y1) y1 = v; }
    const R = Math.ceil(-x0) + 2, up = Math.ceil(-y0) + 2, W = Math.ceil(x1) + R + 2, H = Math.ceil(y1) + up + 2, d = new Uint8ClampedArray(W * H * 4), dep = new Float32Array(W * H).fill(-1e9), id = new Int32Array(W * H).fill(-1), far = Math.hypot(Fw, Fh, Fd) * 2 + 9; let e = null;
    const m0 = V[0] * cs - V[2] * sn, m1 = V[1], m2 = V[0] * sn + V[2] * cs, ax = Math.abs(1 / m0), ay = Math.abs(1 / m1), az = Math.abs(1 / m2), dx = m0 > 0 ? -1 : 1, dy = m1 > 0 ? -1 : 1, dz = m2 > 0 ? -1 : 1;
    const l0 = KEY[0] * cs - KEY[2] * sn, l1 = KEY[1], l2 = KEY[0] * sn + KEY[2] * cs;   // the light, as the figure sees it
    for (let py = 0; py < H; py++) for (let px = 0; px < W; px++) { const u = px + .5 - R, w = py + .5 - up, a_ = (u * bb - w * ab) / dt, b_ = (w * aa - u * ab) / dt, p0 = A[0] * a_ + B[0] * b_, p2 = A[2] * a_ + B[2] * b_, ox = p0 * cs - p2 * sn + F.ox, oy = A[1] * a_ + B[1] * b_, oz = p0 * sn + p2 * cs + F.oz; let t1 = far, t0 = -far, ok = true;
      for (const [o, m, s] of [[ox, m0, Fw], [oy, m1, Fh], [oz, m2, Fd]]) { if (Math.abs(m) < 1e-6) { if (o < 0 || o >= s) ok = false; continue; } let q0 = -o / m, q1 = (s - o) / m; if (q0 > q1) { const q = q0; q0 = q1; q1 = q; } if (q0 > t0) t0 = q0; if (q1 < t1) t1 = q1; } if (!ok || t1 < t0) continue;
      const qx = ox + m0 * t1, qy = oy + m1 * t1, qz = oz + m2 * t1; let X = Math.floor(ox + m0 * (t1 - .001)), Y = Math.floor(oy + m1 * (t1 - .001)), Z = Math.floor(oz + m2 * (t1 - .001)), tx = (dx < 0 ? qx - X : X + 1 - qx) * ax, ty = (dy < 0 ? qy - Y : Y + 1 - qy) * ay, tz = (dz < 0 ? qz - Z : Z + 1 - qz) * az, tt = 0;
      for (let g = 0; g < 400; g++) { const inn = X >= 0 && Y >= 0 && Z >= 0 && X < Fw && Y < Fh && Z < Fd; if (g > 2 && !inn) break; const i = X + Fw * (Z + Fd * Y); if (inn && Fv[i]) { id[py * W + px] = i; dep[py * W + px] = t1 - tt; break; } if (tx < ty && tx < tz) { X += dx; tt = tx; tx += ax; } else if (ty < tz) { Y += dy; tt = ty; ty += ay; } else { Z += dz; tt = tz; tz += az; } } }
    for (let py = 0, p = 0; py < H; py++) for (let px = 0; px < W; px++, p++) { const i = id[p]; if (i < 0) continue; const mt = Fv[i], R_ = COL[mt], n = FN[i], tn = (n >> 12) - 8, j = p * 4;
      if (mt >= GL) { const c = R_[clamp(2 + tn, 0, 4)]; d[j] = c[0]; d[j + 1] = c[1]; d[j + 2] = c[2]; d[j + 3] = 255; if (mt !== M.dead) { if (!e) e = new Uint8ClampedArray(W * H * 4); e[j] = c[0]; e[j + 1] = c[1]; e[j + 2] = c[2]; e[j + 3] = 255; } continue; }
      const nx = (n >> 8 & 15) / 7.5 - 1, ny = (n >> 4 & 15) / 7.5 - 1, nz = (n & 15) / 7.5 - 1, l = nx * l0 + ny * l1 + nz * l2; let q = 3 + tn + (l > .86 ? 2 : l > .55 ? 1 : l > .1 ? 0 : l > -.35 ? -1 : -2);
      /* the edge that looks up at the moon is a step lighter; a part that lies behind another one is darker where they meet */
      const D = dep[p], u1 = py ? dep[p - W] : -1e9, v1 = px ? dep[p - 1] : -1e9; if (u1 < D - 5) q += 1; else if (v1 < D - 5) q += l > .1 ? 1 : 0; let hid = 0; for (const o of [p - W, p + W, p - 1, p + 1]) { const b = dep[o]; if (b > D + 4) hid = Math.max(hid, b > D + 8 ? 2 : 1); } q -= THIN[mt] ? hid >> 1 : hid;
      const c = R_[clamp(q, 0, 7)]; let r = c[0], g = c[1], b = c[2];
      if (F.L.length) { const y = i / (Fw * Fd) | 0, z = (i / Fw | 0) % Fd, x = i % Fw; for (const G of F.L) { const a1 = G.x + F.ox - x - .5, b1 = G.y - y - .5, c1 = G.z + F.oz - z - .5, s = Math.hypot(a1, b1, c1); if (s > G.r) continue; const f = Math.round((1 - s / G.r) * Math.max(.1, .35 + .65 * (nx * a1 + ny * b1 + nz * c1) / (s || 1)) * 5) / 5 * (G.k || 1); r += G.c[0] * f; g += G.c[1] * f; b += G.c[2] * f; } }
      d[j] = r; d[j + 1] = g; d[j + 2] = b; d[j + 3] = 255; }
    /* the dark line round it */
    const E = []; for (let y = 0, i = 3; y < H; y++) for (let x = 0; x < W; x++, i += 4) if (!d[i] && (x < W - 1 && d[i + 4] || x && d[i - 4] || y < H - 1 && d[i + W * 4] || y && d[i - W * 4])) E.push(i - 3); for (const i of E) { d[i] = EDGE[0]; d[i + 1] = EDGE[1]; d[i + 2] = EDGE[2]; d[i + 3] = 255; }
    return {d, e, w: W, h: H, ox: R, foot: up}; }
  return {TAU, clamp, mix, rgb, n3, M, COL, RAMP, reramp, fig, finish, crumble, camera, frameOf, draw};
})();

const {M, mix, n3, clamp, TAU} = ART;
/* ---------- THE SMALL ONES OF THE MINE ---------- */
/* PEBBLE MITE: a cut stone with a line of moss in its cracks. Under it: six short legs and two eyes like embers. h = how high it stands (0 = only a stone), F = the legs' step, tp tipped up in front */
const mite = p => ART.fig(34, 30, 34, S => { const {ell, cap} = S, q = {h: 3.2, ph: null, tp: 0, eye: 1, sq: 1, lg: 1, ...p}, c = Math.cos(q.tp), s_ = Math.sin(q.tp), T = (x, y, z) => [x, q.h + y * c + z * s_, -y * s_ + z * c];
    if (q.lg) for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const g = q.ph == null ? 0 : q.ph + (i + (s > 0 ? 1 : 0)) % 2 * Math.PI, st = q.ph == null ? 0 : Math.cos(g) * 2.2, up = q.ph == null ? 0 : Math.max(0, -Math.sin(g)) * 2.2, z = (i - 1) * 3.8, a = T(s * 4, 2.2, z), k = [s * 7.9, q.h + 3 + up, z * 1.25 + st * .5], f = [s * 9.6, Math.max(.6, .6 + up + (q.lift || 0)), z * 1.5 + st]; cap(a, k, 1.3, 1.1, M.fur, () => 0); cap(k, f, 1.1, .7, M.fur, k => k > .6 ? 2 : 0); }
    /* the stone: flat cuts (a point is inside if it is behind every one of them), the same cuts left and right */
    const CUT = [[0, 1, .12, 8.6], [.62, .74, .24, 8.4], [.98, .1, .12, 7.9], [.74, .3, -.6, 7.9], [.68, .3, .66, 7.9], [0, .62, .78, 8.2], [0, .2, 1, 7.7], [0, .55, -.84, 7.9], [.3, .9, -.32, 8.2], [.62, -.7, .3, 6], [0, -1, 0, 2.6 * (q.h > .5 ? .2 : 1)]].map(([a, b, e, r]) => { const l = Math.hypot(a, b, e); return [a / l, b / l, e / l, r]; });
    S.scan(-13, 0, -13, 13, 26, 13, (X, Y, Z) => { const y0 = Y - q.h, y = (y0 * c - Z * s_) / q.sq, z = y0 * s_ + Z * c, x = Math.abs(X); let m = 9, m2 = 9, n = null; for (const u of CUT) { const e = u[3] - (x * u[0] + (y - 1.4) * u[1] + z * u[2]) ; if (e < 0) return undefined; if (e < m) { m2 = m; m = e; n = u; } else if (e < m2) m2 = e; } S.n(Math.sign(X) * n[0], n[1] * c + n[2] * s_, -n[1] * s_ + n[2] * c); if (m > 1.6) return pack(M.stone, 0);
      const crack = Math.abs(x - 2.9 - Math.sin(z * .7) * 1) < .55 && y > 3.6 || Math.abs(z + 2.4 + Math.sin(x * .8) * .9) < .55 && y > 3.4 && x > 3; if (crack) return y > 6.4 && z < 3 ? pack(M.moss, -1) : pack(M.stone, -3); return pack(M.stone, m2 - m < .7 ? 2 : n3(Math.round(x) >> 1, Math.round(y) >> 1, Math.round(z) >> 1) > .86 ? -1 : 0); });
    if (q.eye) { /* the face looks out from under the front edge */ ell(T(0, 2.6, 6.6), [5.2, 2.5, 2.1], M.void); for (const s of [-1, 1]) { ell(T(s * 2.5, 3.2, 7.8), [1.6, 1.6, 1.4], M.amber, (u, v) => q.eye > 1 ? 2 : v > .3 ? 1 : 0); cap(T(s * 1.3, 1, 7.8), T(s * .6, .3, 9.4), .8, .6, M.bark, () => 3); } S.L.push({x: 0, y: q.h + 1, z: 10, r: 7, c: [130, 60, 10], k: .7}); }
  });
const MITE = {
  stone: f => mite({h: 0, eye: 0, lg: 0}),
  peek: f => mite({h: f ? 1.6 : .8, lg: f}),
  stand: f => mite({h: 3.2 + f * .4}),
  walk: f => mite({h: 3.2 + (f & 1) * .5, ph: f / 6 * TAU}),
  warn: f => mite({h: 2 - f * .4, tp: -.18, eye: 2, sq: .9}),
  hop: f => mite({h: 4, tp: f ? -.2 : .3, eye: 2, lift: 1.4}),
  hurt: f => mite({h: 4.4, tp: .5, eye: 1, lift: 2}),
  /* thrown over, its light goes out, and the shell breaks into the stones it was made of */
  die: f => f < 2 ? mite({h: 3 - f * 2, tp: f ? 2.5 : 1.1, eye: 0, lift: 2 + f * 3}) : ART.crumble(mite({h: 0, eye: 0, lg: 0, open: 1}), [.28, .46, .66, .86][f - 2])};
/* CAVE BAT: up, sw as for the moth; the skin of a wing hangs between long finger bones and is cut in scallops at its back edge */
const batWing = (S, y, up, sw, out) => { const L = 20 * out, WR = [L * .36, 7.4], TIP = [L, 1.5], FN = [TIP, [L * .7, -6.2], [L * .4, -8.4]], PT = [[0, -5.4], FN[2], FN[1], TIP], lp = (a, b, k) => [mix(a[0], b[0], k), mix(a[1], b[1], k)]; for (const s of [-1, 1]) { const cs = Math.cos(sw), sn = Math.sin(sw), P = (u, v) => { const U = u * cs + v * sn, V = -u * sn + v * cs, k = clamp(U / L, 0, 1), a = up * (1 - k * .55); return [s * (2.4 + U * Math.cos(a)), y + U * Math.sin(a), 1 + V]; }, ny = Math.cos(up * .7), nx = -s * Math.sin(up * .7);
      for (let u = 0; u <= L; u += .4) { const lead = u < WR[0] ? mix(2, WR[1], Math.sin(u / WR[0] * 1.57)) : mix(WR[1], TIP[1], Math.pow((u - WR[0]) / (L - WR[0]), 1.5)); let tr = 0; for (let i = 0; i < 3; i++) { const [a, b] = [PT[i], PT[i + 1]]; if (u >= a[0] && u <= b[0]) { const q = (u - a[0]) / (b[0] - a[0]); tr = mix(a[1], b[1], q) + Math.sin(q * Math.PI) * 2.6; } }
        for (let v = tr; v <= lead; v += .4) { const Q = P(u, v), fold = Math.sin(u / L * 11 - v * .22), q = (v - tr) / (lead - tr + .1); S.set(Q[0], Q[1], Q[2], M.web, q < .12 ? -1 : 0, [nx + fold * .32, ny, .15]); } }
      const B = (a, b, r0, r1, t, n = 4) => { for (let i = 0; i < n; i++) { const p = lp(a, b, i / n), q = lp(a, b, (i + 1) / n), A = P(p[0], p[1]), C = P(q[0], q[1]); A[1] += .7; C[1] += .7; S.cap(A, C, mix(r0, r1, i / n), mix(r0, r1, (i + 1) / n), M.fur, () => t); } };
      B(WR, FN[2], .8, .5, 0); B(WR, FN[1], .8, .5, 0); B(WR, TIP, 1, .6, 2, 6); B([0, 1.4], WR, 1.5, 1.2, 1); const th = P(WR[0], WR[1]); S.cap(th, [th[0], th[1] + 1.6, th[2] + 2.4], .8, .5, M.thorn, () => 1); } };
const bat = p => ART.fig(56, 50, 40, S => { const {ell, cap} = S, q = {up: .2, sw: 0, out: 1, b: 0, eye: 1, mo: 0, hang: 0, ...p}, Y = q.Y == null ? 20 : q.Y, T = (x, y, z) => [x, Y + y * Math.cos(q.b) - z * Math.sin(q.b), y * Math.sin(q.b) + z * Math.cos(q.b)];
    if (!q.hang) batWing(S, Y + 1, q.up, q.sw, q.out);
    ell(T(0, 0, -1), [4.8, 4.8, 6], M.fur, (u, v, w) => v < -.2 && w > 0 ? 2 : Math.sin(w * 8 + Math.abs(u) * 3) > .8 ? -1 : 0); ell(T(0, 1.8, 5.6), [4.9, 4.4, 4.2], M.fur, () => 0); ell(T(0, .9, 9), [2.5, 1.8, 1.6], M.skin, () => 1); for (const s of [-1, 1]) cap(T(s * 1, 1.3, 10.4), T(s * 1, 1.4, 10.8), .5, .5, M.void);
    for (const s of [-1, 1]) { cap(T(s * 3, 4.4, 5), T(s * 7.4, 13.4, 4), 3, .7, M.fur, () => 1, .7); cap(T(s * 3.6, 5.4, 6.4), T(s * 6.8, 11.6, 5.4), 1.8, .6, M.skin, () => 2, .8); if (q.eye) { ell(T(s * 2.5, 3.5, 8.3), [1.6, 1.6, 1.4], M.amber, (u, v) => v > .3 ? 2 : 0); } else cap(T(s * 1.6, 3.2, 8.9), T(s * 3.6, 3.4, 8), .6, .6, M.void); cap(T(s * 1.3, -.4, 9.4), T(s * 1.3, -2.4 - q.mo, 9.8), .7, .4, M.pale, () => 2); cap(T(s * 1.8, -4, -3), T(s * 2.2, -6.4, -3.6), .9, .6, M.fur, () => 1); }
    if (q.mo) ell(T(0, -1.4, 8.8), [1.9, 1.6, 1.4], M.void);
  });
/* asleep it hangs head down from nothing you can see (the dark up there), rolled up in its wings */
const batHang = f => ART.fig(26, 40, 26, S => { const {ell, cap} = S, y = 22; for (const s of [-1, 1]) { cap([s * 1.6, y + 11, 0], [s * 1.6, y + 14, 0], .9, .7, M.fur, () => 1); } ell([0, y + 2, 0], [6.2 + f * .4, 9.6, 5.4 + f * .4], M.web, (u, v, w) => Math.abs(u) < .1 && w > 0 ? -3 : Math.sin(Math.atan2(u, w) * 5 + v) > .86 ? -2 : -1); for (const s of [-1, 1]) cap([s * 4.6, y + 9, 2.4], [s * 1.6, y - 5, 4.6], 1, .8, M.fur, () => 2); ell([0, y - 8, .8], [4.4, 4, 4.2], M.fur, () => 0); for (const s of [-1, 1]) { cap([s * 3, y - 9.6, .6], [s * 5.6, y - 16, .4], 2.4, .6, M.fur, () => 0, .6); cap([s * 1.4, y - 7.6, 4.8], [s * 3.2, y - 7.8, 4.2], .6, .6, M.void); } ell([0, y - 9.4, 4.4], [2, 1.5, 1.4], M.skin, () => 1); });
const BAT = {
  hang: batHang,
  fly: f => { const w = [1.0, .5, -.12, -.6, -.3, .35], o = [.95, 1, 1.04, 1, .86, .82]; return bat({up: w[f], out: o[f], b: .05 + w[f] * .08, sw: [0, 0, 0, .1, .22, .16][f]}); },
  warn: f => bat({up: .95 + f * .15, out: 1, b: -.45, mo: 1.2}),
  swoop: f => bat({up: .42 + f * .08, out: .86, sw: .72, b: .3, mo: 1.4}),
  hurt: f => bat({up: -.7, out: .8, b: -.6, eye: 0, mo: 1}),
  /* 0 1: it falls, turning, one beat of the wings too late; then flat on the floor, and gone to dust */
  die: f => f < 2 ? bat({up: f ? 1.1 : .7, out: .74, sw: .2, b: f ? -.3 : .4, eye: 0, mo: 1}) : f === 2 ? bat({Y: 5.4, up: -.14, out: .92, eye: 0}) : ART.crumble(bat({Y: 5.4, up: -.14, out: .92, eye: 0}), [.3, .55, .8][f - 3])};
/* HATCHLING: a small pale cousin of the crawler: a round soft belly with one light in it, eyes too big for it, legs it has not grown into. Y rides, sp how far its legs are out, ph the step, rr its front up, curl = the legs drawn in over it (dead) */
const hatch = p => ART.fig(44, 34, 44, S => { const {ell, cap} = S, q = {Y: 0, sp: 1, ph: null, rr: 0, eye: 1, gl: 1, lift: 0, bz: 0, curl: 0, ...p}, Y = 6 + q.Y;
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const a = [.95, 1.4, 1.86, 2.4][i], g = q.ph == null ? 0 : q.ph + (i + (s > 0 ? 1 : 0)) % 2 * Math.PI, st = q.ph == null ? 0 : Math.cos(g) * 2.2, up = (q.ph == null ? 0 : Math.max(0, -Math.sin(g)) * 2.8) + q.lift + (i === 0 ? q.rr * 7 : 0), x = Math.sin(a) * s, z = Math.cos(a), sp = q.sp * (1 - q.curl * .45), h = [x * 3, Y + .2, z * 3 + 1], k = [x * 10.4 * sp, Y + 4.4 + up * .8 - (q.sp > 1 ? 1.6 : 0) + q.curl * 4, z * 9.4 * sp + 1 + st * .5 + (i === 0 ? q.rr * 2 : 0)], f = [x * (15.4 - q.curl * 13) * q.sp, .9 + up + q.curl * 11, z * (14 - q.curl * 12) * q.sp + 1 + st + (i === 0 ? q.rr * 1.5 : 0)]; cap(h, k, 1.7, 1.6, M.pale, () => -2); cap(k, f, 1.6, .9, M.blush, k => k > .7 ? -3 : -1); }
    ell([0, Y + 3 + q.bz * .4, -4.6], [6.8, 6.2, 6.6], M.pale, (u, v) => v < -.4 ? -1 : 0); ell([0, Y + 7.2 + q.bz * .4, -4.6], [3, 2.6, 3], q.gl ? M.rose : M.blush, (u, v, w) => { const g = Math.hypot(u, w); return !q.gl ? -2 : g < .5 ? 2 : g < .84 ? 1 : 0; });
    /* the head, tipped up at you: two big eyes and two small ones over them */
    ell([0, Y + 2.8 + q.rr * 1.6, 4.4], [5.6, 4.8, 4.6], M.pale, () => 1); for (const s of [-1, 1]) { const e = [s * 2.7, Y + 3.7 + q.rr * 1.8, 7.2]; if (q.eye) { ell(e, [2.3, 2.5, 2], M.void); ell([e[0], e[1] + .7, e[2] + .9], [1.5, 1.5, 1.4], M.rose, (u, v) => q.eye > 1 || v > .5 ? 2 : 0); ell([s * 1.7, Y + 7.2 + q.rr * 1.6, 5.4], [1, 1, 1], M.rose, () => 0); } else cap([e[0] - 1.4, e[1], e[2] + 1.2], [e[0] + 1.4, e[1], e[2] + 1.2], .7, .7, M.void); cap([s * 1.4, Y - .4 + q.rr * 1.6, 8], [s * .9, Y - 2 + q.rr * 1.6, 9.2], .9, .6, M.blush, () => -2); }
    if (q.gl) S.L.push({x: 0, y: Y + 10, z: -4.6, r: 7, c: [130, 40, 50], k: .5});
  });
const HATCH = {
  sleep: f => hatch({Y: -2.6, sp: .62, eye: 0, bz: f}),
  stand: f => hatch({Y: f * .4, bz: f}),
  walk: f => hatch({Y: (f & 1) * .6, ph: f / 6 * TAU}),
  crouch: f => hatch({Y: -2.4, sp: 1.14, rr: .1 + f * .1, eye: 2, bz: 1}),
  leap: f => hatch({Y: 3, sp: .9, lift: 4, rr: .5, eye: 2}),
  hurt: f => hatch({Y: 1, sp: 1.2, lift: 2, eye: 0}),
  die: f => f < 3 ? hatch({Y: [1, -2, -3.4][f], sp: [1.1, .9, .8][f], eye: 0, gl: f < 1 ? 1 : 0, curl: [.2, .7, 1][f]}) : ART.crumble(hatch({Y: -3.4, sp: .8, eye: 0, gl: 0, curl: 1}), [.3, .58, .84][f - 3])};

/* ---------- THE THORNHOUND: a wolf of bark and bramble with an ember in its ribs ----------
   Everybody is seen from high up, so what matters (eyes, brow, thorns, the light in the chest) sits on the upper sides */
const grain = (n, s) => (k, an) => Math.sin(an * n + Math.sin(k * 3 + s) * .8 + s) > .93 ? -1 : 0;
const bentLeg = (a, c, l1, l2, dir) => { const dy = c[1] - a[1], dz = c[2] - a[2], L = Math.min(Math.hypot(dy, dz), (l1 + l2) * .995) || .01, x = (l1 * l1 - l2 * l2 + L * L) / (2 * L), h = Math.sqrt(Math.max(0, l1 * l1 - x * x)) * dir, uy = dy / L, uz = dz / L; return [(a[0] + c[0]) / 2, a[1] + uy * x - uz * h, a[2] + uz * x + uy * h]; };
/* p: Y how high the body rides, pf / ph lift of shoulders and hips, nk neck [up, forward, aside], hp head up, hy head turn, jaw 0-1, F and H = the feet [z, up] (left, right), tail = its lift, ts its swing, em = how bright the ember is, up = hackles, eye 0 shut, 1 open, 2 blazing, lie = its legs lie folded on the ground */
const hound = p => ART.fig(48, 58, 76, S => { const {ell, cap, line} = S, q = {Y: 0, pf: 0, ph: 0, nk: [0, 0, 0], hp: 0, hy: 0, jaw: 0, F: [[0, 0], [0, 0]], H: [[0, 0], [0, 0]], tail: 0, ts: 0, em: 1, up: 0, eye: 1, lie: 0, ...p}, HK = M.husk, TH = M.thorn;
    const sh = [0, 19.4 + q.Y + q.pf, 5.6], hi = [0, 18 + q.Y + q.ph, -8.4], E = q.em > .05;
    /* a thorn: dark where it grows out of the bark, pale at its point */
    const spike = (P, dx, dy, dz, r = 1.5) => cap(P, [P[0] + dx, P[1] + dy, P[2] + dz], r, .4, TH, k => k < .22 ? -3 : k < .5 ? -2 : k < .8 ? -1 : 1);
    const toes = c => { for (const t of [-1.4, 0, 1.4]) cap([c[0] + t, c[1] - .7, c[2] + 2.3], [c[0] + t * 1.2, Math.max(.5, c[1] - 1.1), c[2] + 3.4], .6, .5, TH, () => 0); };
    for (const s of [-1, 1]) { const i = s < 0 ? 0 : 1, f = q.F[i], h = q.H[i];
      if (q.lie) { cap([s * 5, Math.max(3, sh[1] - 4), sh[2] + 1], [s * 6, 1.9, sh[2] + 9 + f[0]], 3, 1.9, HK, grain(2, s + 1)); ell([s * 6, 1.8, sh[2] + 10 + f[0]], [2.3, 1.7, 2.7], HK, () => 1); toes([s * 6, 1.7, sh[2] + 9.8 + f[0]]); ell([s * 5.4, 4.6, hi[2] + 1], [4.2, 4.4, 5.6], HK, () => 0); cap([s * 7, 2, hi[2] - 1], [s * 7.4, 1.8, hi[2] + 7], 1.8, 1.7, HK, () => 0); toes([s * 7.4, 1.7, hi[2] + 7]); continue; }
      { const a = [s * 4.4, sh[1] - 1, sh[2] + .4], c = [s * 4.9, 1.6 + f[1], sh[2] + 1.2 + f[0]], w = [c[0], c[1] + 3.4, c[2] - .9], e = bentLeg(a, w, 8.8, 7.8, -1); cap(a, e, 3.4, 2.3, HK, grain(2, s + 1)); cap(e, w, 2.2, 1.6, HK); cap(w, c, 1.7, 1.8, HK); ell([c[0], c[1], c[2] + .7], [2.4, 1.8, 2.6], HK, (u, v) => v > .2 ? 1 : 0); toes([c[0], c[1], c[2]]); spike([e[0], e[1] + .5, e[2] - 1], s * 1.2, 1.6, -3.8, 1.2); }
      { const a = [s * 3.9, hi[1], hi[2]], c = [s * 4.7, 1.6 + h[1], hi[2] - 1.2 + h[0]], w = [c[0], c[1] + 6.2, c[2] - 3.1], e = bentLeg(a, w, 7.4, 6.8, 1); cap(a, e, 4.8, 2.8, HK, grain(2, s + 3)); cap(e, w, 2.5, 1.5, HK); cap(w, c, 1.5, 1.7, HK); ell([c[0], c[1], c[2] + .7], [2.3, 1.8, 2.5], HK, (u, v) => v > .2 ? 1 : 0); toes([c[0], c[1], c[2]]); } }
    /* haunch, waist, chest. The chest is a cage: ribs of bent wood, and between them only the light. Moss lies on its shoulders and its rump */
    ell([0, hi[1] + .6, hi[2] - .4], [5.2, 5.4, 6], HK, (u, v, w) => v > .5 + .16 * Math.sin(w * 5 + 1) + Math.abs(u) * .3 ? [M.moss, v > .86 ? 0 : -1] : Math.sin(w * 6 + v * 2) > .93 ? -1 : 0); cap([0, hi[1] + 1.2, hi[2] + 2.4], [0, sh[1] + .5, sh[2] - 9], 4.3, 4.6, HK, (k, an) => Math.sin(k * 9 + Math.abs(an)) > .9 ? -1 : 0);
    const cc = [0, sh[1] - .4, sh[2] - 3], RB = [7.2, 8.2, 9.2]; ell(cc, RB, HK, (u, v, w, e, x, y, z) => { if (v > .8 - Math.abs(u) * .1 + .1 * Math.sin(w * 6)) return [M.moss, v > .92 ? 0 : -1]; if (!(v < .72 && v > -.8 && w > -.88 && w < .36)) return 0; const m = (z - cc[2] + (y - cc[1]) * .16 + 40.6) % 4.2; if (m < 1.8) return e > .84 ? 1 : -1; if (e > .8) return null; if (!E) return [M.dead, 0]; const g = Math.hypot(v - .16, w + .26); return [M.blue, g < .28 ? 2 : g < .46 ? 1 : g < .6 ? 0 : g < .74 ? -1 : -2]; });
    if (E) S.L.push({x: 0, y: cc[1] - 7.5, z: cc[2] - 2, r: 13, c: [10, 90, 170], k: .8 * q.em});
    const nb = [0, sh[1] + 2, sh[2] + 3], hd = [q.nk[2] || 0, sh[1] + 9.4 + q.nk[0], sh[2] + 9.6 + q.nk[1]]; cap(nb, hd, 6, 4.8, HK, k => k > .35 ? -2 : -1);
    const c = Math.cos(q.hp), s_ = Math.sin(q.hp), cy = Math.cos(q.hy), sy = Math.sin(q.hy), T = (x, y, z) => { const b = y * c + z * s_, a = -y * s_ + z * c; return [hd[0] + x * cy + a * sy, hd[1] + b, hd[2] - x * sy + a * cy]; };
    /* the mane: thorns lie back along the neck and out beside the cheeks, so that the head stays clear of them; they stand up when it is angry */
    for (const s of [-1, 1]) for (let r = 0; r < 3; r++) { const k = r / 2, C = [mix(nb[0], hd[0], k), mix(nb[1], hd[1] - 1, k), mix(nb[2] - 1, hd[2] - 3, k)]; for (const an of [.5, 1.25, 1.95]) { const R = mix(6, 4.6, k); spike([C[0] + s * Math.sin(an) * R, C[1] + Math.cos(an) * R * .9, C[2]], s * Math.sin(an) * (4 + q.up * 1.6), Math.cos(an) * (2.6 + q.up * 4) - .4, -6 + q.up * 1.6, 1.7); } }
    for (const x of [-2.6, 0, 2.6]) spike([x * .8, sh[1] - 1.6 - Math.abs(x) * .1, sh[2] + 7], x * .5, -3.4, 2.2, 1.4);   // thorns on its chest, under the chin
    /* the head: a broad skull with cheeks, and a muzzle with a pale ridge that ends in the nose */
    ell(T(0, .6, 0), [7, 5.1, 5.6], HK, (u, v, w) => Math.abs(u) < .12 && w > -.4 ? -1 : 1); cap(T(0, -.2, 3), T(0, -1.2, 10.4), 3.7, 2.5, HK, (k, an) => Math.abs(an) < .55 ? 2 : Math.abs(an) < 1 ? 0 : -1);
    { const j = q.jaw * .7, J = (x, y, z) => T(x, -2 + y - Math.sin(j) * z, 1.4 + z * Math.cos(j)); cap(J(0, -.8, 0), J(0, -.3, 8), 2.7, 1.7, HK, () => -1); if (q.jaw > .2) { cap(T(0, -1.6, 3), T(0, -2.6 - q.jaw * 1.5, 8.6), 1.8, 1, M.blue, () => E ? -1 : -2); for (const s of [-1, 1]) for (const z of [5, 7.6]) cap(J(s * 1.6, 1, z), J(s * 1.6, 2.6, z), .7, .4, TH, () => 2); } }
    for (const s of [-1, 1]) cap(T(s * 2.1, -2, 9.4), T(s * 2.3, -4.2, 9.8), .7, .4, TH, () => 2);
    ell(T(0, .3, 11.8), [2.3, 1.7, 1.5], M.void, (u, v) => v > .3 && u < .1 ? 7 : 1);
    for (const s of [-1, 1]) { const ey = T(s * 4, 2.6, 4);
      ell(ey, [2.2, 1.9, 1.9], M.void, () => 0); if (q.eye) { ell(T(s * 3.9, 3, 4.7), [1.5, 1.2, 1.5], M.blue, (u) => !E && q.eye < 2 ? -1 : u * s < .3 || q.eye > 1 ? 2 : 1); }
      cap(T(s * 1.5, 4.1, 3.6), T(s * 5.4, 6, 1), 1.3, 1.2, HK, () => 2);   // brow
      { const e0 = T(s * 4, 3.4, -1.6), e1 = T(s * (8.8 + q.up), 15 - q.up * 3, -1.6 - q.up * 4); cap(e0, e1, 3.4, .7, HK, (k, an, r) => 2, .8); cap(T(s * 4.7, 4.8, .2), T(s * (8.4 + q.up), 12.4 - q.up * 2.6, .2 - q.up * 3.2), 2.1, .6, M.dusk, k => k < .3 ? -3 : -1, .8); } }   // ear, with its dark pink inside
    /* thorns down its back */
    for (let i = 0; i < 4; i++) { const k = i / 3, z = mix(hi[2] - 4, sh[2] - 6, k), y = mix(hi[1] + 4.6, sh[1] + 6.4, k); spike([0, y, z], 0, 4.4 + k * 1.6 + q.up * 2.6, -4.8, 1.6); if (i % 2) for (const s of [-1, 1]) spike([s * 3.4, y - 1.5, z + 1.6], s * 3, 2.8 + q.up * 2, -3.2, 1.4); }
    /* tail: a hooked bramble, carried low */
    const TL = [[0, hi[1] + 2, hi[2] - 4.6]]; { let a = .95 - q.tail, z = TL[0][2], y = TL[0][1], x = 0; for (let i = 0; i < 6; i++) { a -= .17 + q.tail * .04; z -= Math.cos(a) * 2.8; y = Math.max(1.4, y - Math.sin(a) * 2.8); x += Math.sin(q.ts + i * .5) * i * .16 * (q.ts ? 1 : 0); TL.push([x, y, z]); } } line(TL, 2.4, 1, HK, () => 0); for (let i = 1; i < 6; i++) { const P = TL[i]; if (i % 2) for (const s of [-1, 1]) spike(P, s * 3.4, 1.2, -2, 1.1); }
  });
const st = (z, u) => [z, u || 0], foot = (k, len, m, duty = .55) => { k = ((k % 1) + 1) % 1; return k < duty ? st(mix(len, -len, k / duty)) : st(mix(-len, len, (k - duty) / (1 - duty)), Math.sin((k - duty) / (1 - duty) * Math.PI) * m); };
const HOUND = {
  stand: f => hound({Y: f ? .5 : 0, nk: [f ? .5 : 0, 0], tail: f ? .04 : 0}),
  /* a trot: the feet go in pairs across; the back rises when they pass and drops when they land */
  walk: f => { const k = f / 8, b = Math.cos(k * TAU * 2); return hound({Y: b * .8, pf: Math.sin(k * TAU * 2) * .4, F: [foot(k, 4.4, 3.8), foot(k + .5, 4.4, 3.8)], H: [foot(k + .5, 4, 3.2), foot(k, 4, 3.2)], nk: [-2.4 + b * .6, 1], hp: -.05, tail: -.05 + b * .05, ts: k * TAU + .01}); },
  /* a gallop: gather, push, stretch, land */
  run: f => { const k = f / 6 * TAU, c = Math.cos(k), s = Math.sin(k); return hound({Y: s * 1.8 - .6, pf: -s * 1.8 + 1, ph: s * 2, F: [st(c * 8 + 2, Math.max(0, s) * 4.6), st(Math.cos(k - .5) * 8 + 2, Math.max(0, Math.sin(k - .5)) * 4.6)], H: [st(-c * 7, Math.max(0, -s) * 4), st(-Math.cos(k - .5) * 7, Math.max(0, -Math.sin(k - .5)) * 4)], nk: [-4 + s, 3 + c], hp: .02, up: .3, tail: .7 + c * .15, em: 1.2}); },
  sniff: f => hound({Y: -1, pf: -2.4, nk: [-13.5 + (f & 1) * 1.2, 3], hp: -.35, hy: [-.3, 0, .3, 0][f & 3], F: [st(2.4), st(-1)], tail: .3}),
  look: f => hound({nk: [1.4, -1, 0], hp: .25, hy: f ? .5 : -.5, tail: .05}),   // it has heard you: head up, ears up
  sleep: f => hound({lie: 1, Y: -13.2 + f * .5, ph: .6, nk: [-11 + f * .3, 1.6, 0], hp: -.1, hy: .35, eye: 0, em: .35 + f * .3, tail: .2}),
  howl: f => hound({pf: 1.6, ph: -8.6, H: [st(5), st(5)], F: [st(1), st(1)], nk: [2.4 + f * .4, -3.4], hp: 1.02 + f * .05, jaw: .45 + f * .15, eye: 0, em: 1.3, tail: .1}),
  crouch: f => hound({Y: -5.8, pf: -2.4, ph: 1.4, F: [st(4), st(4)], H: [st(2.5), st(2.5)], nk: [-3.6, 2.4], hp: .08, jaw: .4, up: 1, em: f ? 1.5 : 1.1, eye: 2, tail: .3 + f * .12, ts: f * 2}),
  leap: f => f ? hound({Y: 1, pf: -1.6, ph: 3.4, F: [st(7.6, 1), st(7.6, 1)], H: [st(-8.4, 6), st(-8.4, 6)], nk: [-4.4, 4], hp: -.05, jaw: 1, up: 1, em: 1.5, eye: 2, tail: 1}) : hound({Y: 2.6, pf: 4.2, ph: -.8, F: [st(7.6, 8.6), st(7.6, 8.6)], H: [st(-7.6, 1), st(-7.6, 1)], nk: [-2.4, 3.4], hp: .15, jaw: .8, up: 1, em: 1.5, eye: 2, tail: .6}),
  land: f => hound({Y: -4.6 + f * 2, pf: -3 + f, ph: 2, F: [st(5), st(5)], H: [st(-1), st(-1)], nk: [-6 + f * 2, 3], jaw: .3, up: .6, eye: 1, tail: .6}),
  hurt: f => hound({Y: -1.6, pf: 2, nk: [1, -3, f ? 2.5 : -2.5], hp: .4, hy: f ? .5 : -.5, jaw: .8, eye: 0, em: .5, up: .8, F: [st(-1, 2), st(3)], tail: .1}),
  /* its legs go, the light goes out of its ribs, and what is left is a heap of bramble */
  die: f => [() => hound({Y: -4, pf: -5, ph: 0, nk: [-6, 2, 1.6], hp: -.4, hy: .3, eye: 0, em: 1.6, jaw: .5, F: [st(4), st(6)]}), () => hound({lie: 1, Y: -12, nk: [-11, 3], hp: -.3, hy: .4, eye: 0, em: 2, jaw: .2}), () => hound({lie: 1, Y: -13.4, nk: [-13, 3], hp: -.35, hy: .5, eye: 0, em: 0}), () => ART.crumble(hound({lie: 1, Y: -13.4, nk: [-13, 3], hp: -.35, hy: .5, eye: 0, em: 0}), .3), () => ART.crumble(hound({lie: 1, Y: -13.4, nk: [-13, 3], hp: -.35, hy: .5, eye: 0, em: 0}), .62), () => ART.crumble(hound({lie: 1, Y: -13.4, nk: [-13, 3], hp: -.35, hy: .5, eye: 0, em: 0}), .86)][f]()};

/* ---------- THE SPORECAP: one of the glowing mushrooms, up on its feet ----------
   p: sq how tall it stands (1), rl leans over sideways, pt its hat tipped back, hat [how wide, how high], F the two feet [forward, up], arm [out, up], eye 0 shut 1 open 2 wide, mo mouth open, sit = feet in the ground, gl how much it glows */
const spore = p => ART.fig(44, 50, 44, S => { const {ell, cap} = S, q = {sq: 1, rl: 0, pt: -.42, hat: [1, 1], F: [[0, 0], [0, 0]], arm: [0, 0], eye: 1, mo: 0, sit: 0, gl: 1, ...p}, Y = q.sit ? -2.6 : 0, on = q.gl > .05;
    const at = (x, y, z) => { const h = y * q.sq, r = q.rl * h * .045; return [x + r * 6, h + Y, z]; };   // everything over the feet leans together
    if (!q.sit) for (const s of [-1, 1]) { const f = q.F[s < 0 ? 0 : 1]; cap(at(s * 3, 6, 0), [s * 3.8, 2.2 + f[1], f[0]], 3, 2.4, M.stem, () => -2); ell([s * 4, 1.9 + f[1], f[0] + 1.2], [2.9, 2, 3.7], M.stem, (u, v) => v > .1 ? -1 : -2); }
    else for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + .52; cap([0, .6, 0], [Math.sin(a) * 9, .4, Math.cos(a) * 9], 2.6, .8, M.stem, () => -2); }
    /* a fat stalk with its paler belly in front, freckles, and the frill of an old ring round its neck */
    const B = at(0, 9.6, 0), N = at(0, 19, 0); ell(B, [7.6 / Math.sqrt(q.sq), 8 * q.sq, 7.4 / Math.sqrt(q.sq)], M.stem, (u, v, w) => v < -.5 ? 0 : 1); cap(B, N, 6, 5, M.stem, () => 1);
    for (let i = 0; i < 20; i++) { const a = i / 20 * TAU, P = at(Math.sin(a) * 5.6, 19 - (i % 2) * .8, Math.cos(a) * 5.6); ell(P, [1.6, 1.3, 1.6], M.gill, () => 0); }
    for (const s of [-1, 1]) { const a0 = at(s * 6.4, 11.5, 1.2), a1 = [a0[0] + s * (3.4 + q.arm[0]), a0[1] - 3 + q.arm[1], a0[2] + 2.4]; cap(a0, a1, 2, 1.9, M.stem, () => 0);
      /* the face looks up a little, so you see it from where you are */
      const e = at(s * 3.5, 11.6, 6.1); if (q.eye) { ell(e, [2.3, 3 + (q.eye > 1 ? .5 : 0), 1.9], M.void); ell([e[0], e[1] + .6, e[2] + 1], [1.5, 2.1, 1.5], M.blue, (u, v) => !on ? -2 : v > .1 ? 2 : 0); } else cap([e[0] - 1.5, e[1] - .2, e[2] + .5], [e[0] + 1.5, e[1] - .2, e[2] + .5], .9, .9, M.void);
}
    if (q.mo) ell(at(0, 8.6, 6.8), [1.5 + q.mo, 1 + q.mo, 1.6], M.void); else cap(at(-1, 9, 7.2), at(1, 9, 7.2), .7, .7, M.void);
    /* the hat: gills underneath that shine, a rim that curls, pale spots that shine as well. Rings of spots, the same on both sides */
    const C = at(0, 23.4, -1.6), Rw = 12.4 * q.hat[0], Rh = 10.6 * q.hat[1], T = [0, q.pt, -q.rl * .16], c = Math.cos(q.pt), s_ = Math.sin(q.pt), SP = [[0, 1, 3]]; for (let i = 0; i < 5; i++) SP.push([(i + .5) / 5 * TAU, .62, 2.6]); for (let i = 0; i < 6; i++) SP.push([(i + .5) / 6 * TAU, .16, 2]);
    ell(C, [Rw, Rh, Rw], M.cap, (u, v, w, e) => { if (v < -.24) return undefined; if (v < -.06) { if (e > .93) return 1; if (e < .3) return undefined; const g = Math.sin(Math.atan2(u, w) * 13) > 0; return on ? [M.blue, g ? 0 : -2] : [M.gill, g ? -1 : -3]; } if (e < .7) return -2; return v < .02 ? 1 : 0; }, T);
    for (const [a, v, r] of SP) { const h = Math.sqrt(Math.max(0, 1 - v * v)) * .97, x = Math.sin(a) * h * Rw, y = v * .97 * Rh, z = Math.cos(a) * h * Rw, y1 = y * c - z * s_, z1 = y * s_ + z * c; ell([C[0] + x * .96, C[1] + y1 * .96, C[2] + z1 * .96], [r, r * .85, r], on ? M.blue : M.gill, (u, v, w) => on ? (u - v - w * .4 > .55 ? 1 : 2) : 1); }
    if (on) S.L.push({x: 0, y: 15, z: 5, r: 13, c: [20, 80, 130], k: .55 * q.gl});
  });
const SPORE = {
  sit: f => spore({sit: 1, eye: 0, pt: -.1, sq: f ? 1.02 : 1, hat: [1, f ? 1.03 : 1]}),
  stand: f => spore({sq: f ? 1.03 : 1, arm: [0, f ? .5 : 0]}),
  walk: f => { const k = f / 8 * TAU, g = a => [Math.cos(a) * 4, Math.max(0, -Math.sin(a)) * 3.4]; return spore({F: [g(k), g(k + Math.PI)], rl: Math.sin(k) * 1.1, sq: 1 + Math.cos(k * 2) * .035, arm: [1, 1 + Math.sin(k) * 1.4], pt: -.42 + Math.cos(k * 2) * .05}); },
  swell: f => spore({sq: 1.1 + f * .05, hat: [1.04 + f * .05, 1.16 + f * .1], pt: -.46, eye: 2, arm: [1.4, 4], gl: 1.5}),
  puff: f => spore({sq: f ? .92 : .76, hat: [f ? 1.05 : 1.16, f ? .9 : .7], pt: -.3, eye: 0, mo: 1.4, arm: [2.6, f ? 1 : -1], gl: f ? .8 : 1.7}),
  hurt: f => spore({sq: .9, rl: -1.4, pt: -.75, eye: 0, mo: .9, arm: [3, 4], F: [[3, 1.5], [-1, 0]]}),
  /* the hat blows itself flat, the light goes, the stalk sinks under it */
  die: f => f < 4 ? spore([{sq: 1.14, hat: [1.1, 1.26], eye: 2, mo: 1, arm: [2, 4], gl: 1.8}, {sq: .7, hat: [1.18, .62], eye: 0, mo: 1.4, arm: [3, 0], gl: 1.2, pt: -.2}, {sq: .5, hat: [1.2, .42], eye: 0, arm: [3, -2], gl: .4, pt: -.1}, {sq: .34, hat: [1.22, .3], eye: 0, arm: [3, -2], gl: 0, pt: 0}][f]) : ART.crumble(spore({sq: .34, hat: [1.22, .3], eye: 0, arm: [3, -2], gl: 0, pt: 0}), [.32, .6, .85][f - 4])};

/* ---------- THE GLOOMWING: a moon moth as big as your head ----------
   Its wings are sheets, a cube or two thick, drawn flat (u out from the body, v forward) and then hung on it: up = how high they are lifted, sw = how far they are swept back */
const mothWing = (() => { const eye = (u, v, a, b, r) => { const d = Math.hypot(u - a, (v - b) * 1.08) / r; return d > 1 ? null : d > .8 ? [M.fluff, 0] : d > .58 ? [M.void, 0] : d > .3 ? [M.blue, d > .44 ? -1 : 1] : [M.blue, 2]; };
    const fore = (u, v) => { const k = u / 24, lead = 3 + 9.6 * Math.sin(Math.min(1, k * 1.02) * 1.9), trail = -2.5 - 5 * k + 10.6 * k * k * k; if (k < 0 || k > 1 || v > lead || v < trail) return null; const m = Math.min(lead - v, v - trail, (1 - k) * 24), E = eye(u, v, 13.6, 3.6, 4.6); if (E) return E; if (lead - v < 1.5) return [M.dusk, 1]; if (m < 1.3) return [M.fluff, 0]; if (m < 2.8) return [M.wing, -1]; const bn = Math.abs(u - 6.4 - Math.sin(v * .8) * .8); return bn < .8 ? [M.dusk, 0] : Math.abs(u - 20 + v * .2) < .7 ? [M.dusk, -1] : [M.wing, u < 6 ? 0 : v > 6 ? 0 : 1]; };
    const hind = (u, v) => { const w = -v; if (u < 0 || w < -1) return null; const body = Math.hypot((u - 7.4) / 7.8, (w - 5.6) / 7.6) < 1, tail = u > 5 + (w - 10) * .16 && u < 10.4 - (w - 10) * .06 + Math.max(0, w - 19) * .3 && w > 10 && w < 23; if (!body && !tail) return null; const E = eye(u, v, 8, -6, 3.1); if (E) return E; if (tail && w > 12) return [M.winb, w > 20.5 ? 3 : u < 6.6 + (w - 10) * .16 || u > 9 ? -1 : 1]; const e = Math.hypot((u - 7.4) / 7.8, (w - 5.6) / 7.6); return !tail && e > .86 ? [M.fluff, -1] : e > .72 ? [M.winb, 0] : [M.winb, 1]; };
    return (S, y, up, sw, h2) => { for (const s of [-1, 1]) for (const [F, a, r, z0, lo] of [[hind, h2, sw * .8, -1.5, -1.4], [fore, up, sw, 2, .6]]) { const c = Math.cos(a), d = Math.sin(a), cs = Math.cos(r), sn = Math.sin(r); for (let v = -24; v <= 14; v += .45) for (let u = 0; u <= 25; u += .45) { const m = F(u, v); if (!m) continue; const U = u * cs + v * sn, V = (-u * sn + v * cs) * (F === hind ? .74 : 1), droop = F === hind ? Math.max(0, -v - 7) * .95 : 0, bend = Math.sin(U / 25 * 1.5) * 1.6; S.set(s * (2.4 + U * c), y + lo + U * d + bend * (d > 0 ? -.6 : .8) + .5 - droop, z0 + V, m[0], m[1], [-s * d * .97, c * .97, .2]); } } }; })();
/* p: up, h2 = fore and hind wings, sw, b body tipped (nose down is plus), eye, gl */
const moth = p => ART.fig(60, 60, 60, S => { const {ell, cap, line} = S, q = {up: .3, h2: .2, sw: 0, b: 0, eye: 1, gl: 1, ...p}, Y = q.Y == null ? 26 : q.Y, on = q.gl > .05, T = (x, y, z) => [x, Y + y * Math.cos(q.b) - z * Math.sin(q.b), y * Math.sin(q.b) + z * Math.cos(q.b)];
    mothWing(S, Y, q.up, q.sw, q.h2);
    /* a furred body: banded behind, a thick pale ruff, a small face with two big eyes, feathers for feelers */
    for (let i = 0; i < 6; i++) ell(T(0, -.4 - i * .25, -3 - i * 2), [3.4 - i * .36, 3 - i * .3, 1.8], i % 2 ? M.dusk : M.fluff, () => i % 2 ? 0 : -1); ell(T(0, .8, 1.6), [4.4, 4, 4.4], M.fluff, (u, v, w) => (Math.round(Math.atan2(u, v) * 5) & 1) && w < .4 ? -1 : 1); for (const s of [-1, 1]) ell(T(s * 2.9, 2.2, .2), [1.8, 1.8, 3.2], M.fluff, () => 1);
    /* a small round face with two dark shining eyes, and two feathers for feelers that stand up and out */
    const H = T(0, 3.8, 7.6); ell(H, [4.7, 4.2, 3.7], M.fluff, (u, v) => v < -.5 ? 1 : 2); for (const s of [-1, 1]) { const e = [H[0] + s * 2.5, H[1] + .2, H[2] + 2.5]; if (q.eye) { ell(e, [1.5, 1.9, 1.5], M.void, () => 0); ell([e[0], e[1] + 1.3, e[2] + .9], [.7, .7, .7], M.blue, () => on ? 2 : -2); } else cap([e[0] - 1.1, e[1], e[2] + .6], [e[0] + 1.1, e[1], e[2] + .6], .7, .7, M.void);
      const P = k => [H[0] + s * (1.6 + 8 * k), H[1] + 3 + Math.sin(k * 1.9) * 7, H[2] + .6 + k * 3]; for (let i = 0; i < 6; i++) cap(P(i / 6), P((i + 1) / 6), 1, .8, M.dusk, () => 3); for (let i = 1; i < 7; i++) { const p = P(i / 6.4), w = Math.sin(i / 7 * Math.PI) * 2.1; cap([p[0] - s * w * .5, p[1] + w, p[2]], [p[0] + s * w * .5, p[1] - w, p[2]], .7, .6, M.dusk, () => 2); }
      for (const z of [0, 2.4, 4.6]) cap(T(s * 2, -2, z), T(s * 3.4, -5, z - .6), .7, .5, M.dusk, () => -1); } cap([H[0] - .5, H[1] - 1.8, H[2] + 3.4], [H[0] + .5, H[1] - 1.8, H[2] + 3.4], .6, .6, M.dusk, () => -1);
    if (on) S.L.push({x: 0, y: Y + 2, z: 8, r: 9, c: [20, 80, 130], k: .5});
  });
const MOTH = {
  /* the beat of its wings: quick down, slow up, the hind pair a little late, the body rides against it */
  fly: f => { const w = [1.05, .62, .05, -.42, -.2, .22, .6, .92], h = [.8, .72, .3, -.2, -.34, -.05, .28, .58]; return moth({up: w[f], h2: h[f], b: -.06 + w[f] * .06}); },
  rest: f => moth({up: f ? .16 : .04, h2: f ? .06 : 0, sw: .42, eye: 0}),
  fold: f => moth({up: 1.15 + f * .12, h2: 1, sw: .3, b: -.35, gl: 1.4}),
  dive: f => moth({up: .5 + f * .1, h2: .3, sw: .98, b: .5, gl: 1.5}),
  hurt: f => moth({up: -.5, h2: .6, sw: .2, b: -.6, eye: 0}),
  /* 0 1: down it comes like a leaf; then it lies there with its wings open, and only dust is left */
  die: f => f < 2 ? moth({up: f ? .95 : .4, h2: f ? .8 : .2, sw: .15, b: f ? -.3 : .3, eye: 0, gl: .6}) : f === 2 ? moth({Y: 9, up: .02, h2: 0, sw: .2, eye: 0, gl: 0}) : ART.crumble(moth({Y: 9, up: .02, h2: 0, sw: .2, eye: 0, gl: 0}), [.3, .55, .8][f - 3])};

/* ---------- THE OLD STUMP: one of the big rooted stumps, which is not a stump ----------
   p: Y how high it stands on its roots, ln leans forward, rl to the side, L [left, right] = how each great arm is held: [out, up, forward, its fist up, its fist forward], F the feet [forward, up], eye 0 shut 1 open 2 blazing, mo its mouth open, top = its crown whole */
const stump = p => ART.fig(104, 88, 96, S => { const {ell, cap, line} = S, q = {Y: 9, ln: 0, rl: 0, L: null, F: [[0, 0], [0, 0]], eye: 1, mo: .2, slp: 0, gl: 1, ...p}, BK = M.bark, HK = M.husk, on = q.eye > 0, c = Math.cos(q.ln), s_ = Math.sin(q.ln), cr = Math.cos(q.rl), sr = Math.sin(q.rl);
    const T = (x, y, z) => { const b = y * c - z * s_, a = y * s_ + z * c; return [x * cr + b * sr, q.Y + b * cr - x * sr, a]; };
    const wood = (n, s) => (k, an) => { const g = Math.sin(an * n + Math.sin(k * 4 + s) + s); return g > .9 ? -2 : g > .7 ? -1 : g < -.9 ? 1 : 0; };
    const root = (P, r0, r1, s, mossy = 1) => { line(P, r0, r1, HK, wood(2, s)); for (let i = 0; i < P.length - 1; i++) if (mossy && i % 2 === (s & 1)) { const A = P[i], B = P[i + 1], k = i / (P.length - 1), r = mix(r0, r1, k); cap([A[0], A[1] + r * .42, A[2]], [mix(A[0], B[0], .7), mix(A[1], B[1], .7) + r * .42, mix(A[2], B[2], .7)], r * .78, r * .6, M.moss, (k, an) => Math.abs(an) > 1.4 ? undefined : -1); } };
    /* what it walks on: two thick legs of twisted root in front, a fan of smaller ones behind and beside */
    for (const s of [-1, 1]) { const f = q.F[s < 0 ? 0 : 1]; if (q.slp) { for (const [a, l, r] of [[.5, 25, 4.2], [1.35, 27, 3.8], [2.4, 24, 3.6]]) { const P = [[Math.sin(a) * 9 * s, 5, Math.cos(a) * 9]]; for (let i = 1; i < 6; i++) { const k = i / 5, w = a + Math.sin(i * 1.7 + a * 3) * .13; P.push([Math.sin(w) * (9 + l * k) * s, 4.6 * (1 - k) + .8, Math.cos(w) * (9 + l * k)]); } root(P, r, 1.1, a * 9 | 0); } continue; }
      const h = T(s * 8, 5, 2), t = [s * 12.5, 3 + f[1], 5 + f[0]], kn = [s * 14, mix(h[1], t[1], .45) + 3, mix(h[2], t[2], .5) + 2]; line([h, kn, t], 6.2, 4.4, HK, wood(3, 2)); for (const a of [-.75, -.05, .7]) { const x = Math.sin(a) + s * .25, z = Math.cos(a); root([[t[0], t[1] - .4, t[2]], [t[0] + x * 5, t[1] - .8, t[2] + z * 5], [t[0] + x * 9.4, Math.max(.8, t[1] - 2.4), t[2] + z * 9.4]], 3, 1, 1, 0); }
      const u = q.F[s < 0 ? 1 : 0], t2 = [s * 13, 2 + u[1] * .7, -11 + u[0] * .8]; line([T(s * 7, 4, -5), [s * 13, 7 + u[1] * .5, -8 + u[0] * .4], t2], 5, 3, HK, wood(3, 5)); for (const a of [2.2, 3]) root([t2, [t2[0] + Math.sin(a) * s * 5, 1.4 + u[1] * .5, t2[2] + Math.cos(a) * 5], [t2[0] + Math.sin(a) * s * 9, .8, t2[2] + Math.cos(a) * 9]], 2.4, .9, 1, 0); }
    /* the trunk: wide at the foot, deep furrows, a flat top with all its years in it, and the splinters where it broke stand up round the back like a crown */
    const Hh = 30; { const R = (y, a) => { const f = Math.max(0, 1 - y / 9); return 13 + f * f * 5 * (1 + .45 * Math.cos(a * 6)) + Math.sin(y * .22) * .8 + Math.cos(a * 11) * .55 + (y > 25 ? .7 : 0); }, B = [T(-22, 0, -22), T(22, 0, -22), T(-22, 0, 22), T(22, 0, 22), T(-22, 44, -22), T(22, 44, -22), T(-22, 44, 22), T(22, 44, 22)], mn = i => Math.min(...B.map(b => b[i])), mx = i => Math.max(...B.map(b => b[i]));
      S.scan(mn(0), mn(1), mn(2), mx(0), mx(1), mx(2), (X, Yy, Z) => { const y0 = Yy - q.Y, x1 = X * cr - y0 * sr, b = X * sr + y0 * cr, y = b * c + Z * s_, z1 = -b * s_ + Z * c, a = Math.atan2(x1, z1), d = Math.hypot(x1, z1), r = R(clamp(y, 0, Hh), a); if (y < 0 || d > r) return undefined; const back = Math.abs(a) / Math.PI, crown = Hh + 1.6 + (back > .3 ? (back - .3) * 21 : 0) * (.12 + .88 * Math.abs(Math.cos(a * 4.5))) + Math.abs(Math.sin(a * 6)) * 1.2; if (y > (d > r - 2.6 ? crown : Hh)) return undefined; S.n(x1 * cr / d, y > Hh - 1 && d < r - 2.6 ? 1 : .12, z1 / d);
        if (d <= r - 2.6 && y > Hh - 1.6) { const g = d + Math.sin(a * 2 + .6) * .5; return pack(M.wood, g < 1.4 ? -2 : (g + .6) % 3.3 < 1.2 ? -2 : 0); } if (d > r - 2.6 && y > crown - 1.6) return pack(BK, 2); if (d <= r - 2.6 && y < Hh - 2) return pack(HK, 0);
        const fur = Math.cos(a * 11), mo = y > 20 + 5 * Math.sin(a * 3 + 1) * Math.sin(a * 2) && Math.abs(Math.abs(a) - 1.25) < .42 + .12 * Math.sin(y); if (mo && y > 18) return pack(M.moss, fur < -.6 ? -2 : -1); return pack(y < 4 ? HK : BK, fur < -.72 ? -3 : fur < -.4 ? -1 : fur > .85 ? 1 : 0); }); }
    /* the face: two deep holes under a heavy brow, a crooked split of a mouth with splinters for teeth. There is a light on inside */
    for (const s of [-1, 1]) { if (on) { ell(T(s * 5.8, 18.4, 12.6), [4.4, 4.8, 4], M.void, null); for (const [r, t] of [[3.4, q.eye > 1 ? 0 : -1], [2.6, 1], [1.6, 2]]) ell(T(s * 5.6, 17.6, 14 + (3.4 - r) * .6), [r * 1.1, r * (q.eye > 1 ? 1.1 : .9), 2.4], M.blue, () => t); } else cap(T(s * 2.8, 18, 13.8), T(s * 8, 19, 12.4), 1, .9, M.void); cap(T(s * 1.4, q.eye > 1 ? 21.6 : 22.6, 13.6), T(s * 10.4, 25.6, 10.4), 2, 1.8, BK, () => 1); }
    if (!q.slp) { const o = 1.3 + q.mo * 3; for (let i = -6; i <= 6; i++) { const x = i * 1.15, y = 9 + Math.abs(i % 2) * .5 + Math.abs(i) * .12; ell(T(x, y, 13.4), [1, o * (1 - Math.abs(i) * .07), 2.4], M.void); if (on && q.mo > .1 && Math.abs(i) < 6) ell(T(x, y - .2, 14.4), [1, o * .7 * (1 - Math.abs(i) * .1), 1.6], M.blue, () => Math.abs(i) < 3 ? 0 : -2); } for (const s of [-1, 1]) for (const x of [2, 5]) { cap(T(s * x, 9.4 + o, 15.4), T(s * x, 9.6 + o * .2, 16), .9, .5, M.thorn, () => 0); } }
    /* two great arms of root, knotted at the shoulder, with fists like a clump of roots */
    for (const s of [-1, 1]) { const A = q.L ? q.L[s < 0 ? 0 : 1] : null; if (q.slp || !A) continue; const a0 = T(s * 12, 21, 1), e = [s * (15 + A[0]), a0[1] + A[1], a0[2] + A[2]], h = [s * (15 + A[0] + (A[5] || 0)), Math.max(5, e[1] + A[3]), e[2] + A[4]]; ell(a0, [6, 6.2, 6.4], BK, (u, v, w) => v > .3 ? [M.moss, -1] : Math.sin(w * 6 + u * 3) > .8 ? -1 : 0); line([a0, e, h], 5, 4.2, HK, wood(3, 1)); ell(h, [6, 5.4, 6], HK, (u, v, w) => Math.sin(Math.atan2(u, w) * 5) > .75 ? -2 : v > .5 ? 1 : 0); for (let i = 0; i < 5; i++) { const g = (i - 2) * .55, dx = Math.sin(g), dz = Math.cos(g), dn = clamp((h[1] - 4) / 10, 0, 1); line([[h[0] + dx * 4, h[1] - 1, h[2] + dz * 4], [h[0] + dx * 7.6, h[1] - 1 - dn * 1.4, h[2] + dz * 7.4], [h[0] + dx * 8.4, Math.max(.8, h[1] - 5 - dn * 1.4), h[2] + dz * 8.4]], 2, .9, HK, () => 1); } spikeS(cap, e, s * 5, 4, -3); }
    /* small lights grow on one shoulder: three of the forest's mushrooms */
    for (const [x, z, h, r] of [[-8.6, -6, 7, 3.6], [-12, -1, 4.6, 2.7], [-5.6, -10.6, 4.4, 2.5]]) { const b = T(x, Hh - 1, z), t = T(x, Hh + h, z); cap(b, t, 1.2, 1, M.stem, () => 1); ell([t[0], t[1], t[2]], [r, r * .85, r], M.blue, (u, v, w) => v < -.2 ? undefined : !q.gl ? -2 : v > .45 ? 2 : u - v > .5 ? 0 : 1); }
    if (on) S.L.push({x: 0, y: T(0, 17, 17)[1], z: T(0, 17, 17)[2], r: 13, c: [10, 80, 150], k: .7});
  });
const spikeS = (cap, P, dx, dy, dz) => cap(P, [P[0] + dx, P[1] + dy, P[2] + dz], 2.2, .5, M.thorn, k => k < .3 ? -3 : k < .6 ? -2 : k < .85 ? -1 : 1);
const pack = (m, t) => m | (t + 8) << 8;
const STUMP = {
  sleep: f => stump({slp: 1, Y: 0, eye: 0}),
  stand: f => stump({Y: 9 + f * .7, ln: -.16, L: [[5, -9, 3, -8, 5], [5, -9, 3, -8, 5]]}),
  /* heavy: it rolls from foot to foot, the arm on the other side swings */
  walk: f => { const k = f / 8 * TAU, g = a => [Math.cos(a) * 5, Math.max(0, -Math.sin(a)) * 5]; return stump({Y: 9 - Math.cos(k * 2) * .9, rl: Math.sin(k) * .075, ln: -.08, F: [g(k), g(k + Math.PI)], L: [-1, 1].map(s => [5, -9, 3 - s * Math.cos(k) * 4, -8, 5 - s * Math.cos(k) * 5])}); },
  raise: f => stump({Y: 11, ln: -.24, eye: 2, mo: .8 + f * .2, L: [[7, 13 + f, 2, 13, 4, -6], [7, 13 + f, 2, 13, 4, -6]]}),
  slam: f => stump({Y: 6.5 + f, ln: .3, eye: 2, mo: 1, F: [[2, 0], [2, 0]], L: [[3, -10, 14, -12, 9, -6], [3, -10, 14, -12, 9, -6]]}),
  /* it gets up: the roots pull out of the ground, then its eyes open */
  rise: f => stump({Y: [2.5, 5.5, 8][f], eye: f > 1 ? 1 : 0, ln: [-.02, .07, -.1][f], rl: [.04, -.05, .02][f], mo: .1, L: [[4, -11, 1 + f, -8, 3 + f], [4, -11, 1 + f, -8, 3 + f]]}),
  /* and it falls apart: a last roar, down on its roots, then the bark comes off in slabs, from the top */
  die: f => f < 2 ? stump(f ? {Y: 5, ln: .16, rl: -.08, eye: 1, mo: 1, L: [[7, -10, 4, -8, 3], [6, -12, 6, -8, 5]]} : {Y: 9.5, ln: -.26, eye: 2, mo: 1.3, L: [[11, 6, -2, 9, 0], [11, 6, -2, 9, 0]]}) : ART.crumble(stump({Y: 1, eye: 0, mo: .6, gl: 0, ln: .05, rl: -.05, L: [[4, -11, 6, -10, 5], [4, -11, 6, -10, 5]]}), [.12, .26, .4, .55, .7, .86][f - 2]),
  hurt: f => stump({Y: 8.6, ln: -.2, rl: .07, eye: 1, mo: 1, L: [[9, -4, -2, 2, 3], [9, -2, -2, 4, 3]]})};

/* ---------- THE SLOW ONES OF THE DEEP MINE (2 Jan 2027) ---------- */
/* how a part that is turned lies in the world: the same three turns as ell's [yaw, pitch, roll], round C */
const turned = (C, T) => { const [c1, s1, c2, s2, c3, s3] = [Math.cos(T[0]), Math.sin(T[0]), Math.cos(T[1]), Math.sin(T[1]), Math.cos(T[2]), Math.sin(T[2])]; return (x, y, z) => { const a = x * c3 - y * s3, b = x * s3 + y * c3, p = b * c2 - z * s2, q = b * s2 + z * c2; return [C[0] + a * c1 + q * s1, C[1] + p, C[2] - a * s1 + q * c1]; }; };
/* THE OLD MINER: a big skull under a dented helmet, a small heap of bones to carry it, torn trousers and his pickaxe. Y how high he rides, ln leans forward, rl to one side, H the head [yaw, pitch, roll], jaw open,
   F the feet [forward, up] left and right, hL hR his hands, P the pickaxe [where its head is, which way its points lie], sw how far the shoulders are turned.
   d: 0 to 1 = he falls apart, one bone after the other, the skull last; the other way round he gets up out of his own heap */
const skel = p => ART.fig(72, 62, 76, S => { const {ell, cap, line} = S, q = {Y: 0, ln: .06, rl: 0, H: [0, -.12, 0], jaw: 0, F: [[0, 0], [0, 0]], hL: [-7.4, 11, 3], hR: [7, 14, 6], P: [[8.6, 31, -5], [0, .5, -1]], sw: 0, eye: 1, d: null, gone: 0, ...p}, D = q.d, k_ = (t0, n) => D == null ? 0 : clamp((D - t0) / (n || .2), 0, 1), low = k => k * k;
    /* from where it is to where it ends up on the floor: it drops faster and faster and slides out a little */
    const to = (A, B, k) => k <= 0 ? A : [mix(A[0], B[0], k), mix(A[1], B[1], low(k)), mix(A[2], B[2], k)];
    const hip = [0, 11.2 + q.Y, 0], cl = Math.cos(q.ln), sl = Math.sin(q.ln), cr = Math.cos(q.rl), sr = Math.sin(q.rl), cw = Math.cos(q.sw), sw = Math.sin(q.sw), U = (x, y, z) => { const X = x * cw + z * sw, Z = -x * sw + z * cw, y1 = y * cl - Z * sl, z1 = y * sl + Z * cl; return [hip[0] + X * cr + y1 * sr, hip[1] - X * sr + y1 * cr, hip[2] + z1]; };
    const gone = n => q.gone > 0 && n3(n * 7 + 3, n * 3, 5) < q.gone;
    const bone = (n, A, B, r0, r1, A1, B1, t0, mt, tex) => { if (gone(n)) return; const k = k_(t0), a = to(A, A1, k), b = to(B, B1, k); cap(a, b, r0, r1, mt || M.bone, tex); if (!mt) { ell(a, [r0 + .5, r0 + .5, r0 + .5], M.bone, () => 0); ell(b, [r1 + .5, r1 + .4, r1 + .5], M.bone, () => 0); } };
    /* legs: the trousers are torn off over the knee; big feet */
    for (const s of [-1, 1]) { const i = s < 0 ? 0 : 1, f = q.F[i], a = U(s * 3, 0, 0), ft = [s * (3.9 + (f[2] || 0)), 1.5 + f[1], f[0] + 1], kn = [(a[0] + ft[0]) / 2 + s * .7, (a[1] + ft[1]) / 2 + .4, (a[2] + ft[2]) / 2 + 2 + f[1] * .5], n = 10 + i * 4;
      bone(n, kn, [ft[0], ft[1] + .6, ft[2] - .6], 1.3, 1.2, s < 0 ? [-15, 1.5, 3] : [13, 1.5, -6], s < 0 ? [-11, 1.5, 9] : [18, 1.5, -3], .06 + i * .1);
      if (!gone(n + 1)) { const k = k_(.03 + i * .1), c = to(ft, s < 0 ? [-17, 1.4, 9] : [10, 1.4, 12], k), w = s * (.14 + (f[2] || 0) * .2) + k * s * .9; cap([c[0] - Math.sin(w) * 1.4, c[1] - .1, c[2] - 1.4], [c[0] + Math.sin(w) * 3, c[1] - .3, c[2] + 3.4], 1.5, 1.7, M.bone, (k, an, e, x) => k > .7 && Math.abs(Math.sin((x - c[0]) * 2.1)) > .86 ? -2 : 0); }
      bone(n + 2, a, kn, 1.3, 1.3, s < 0 ? [-7, 1.5, -9] : [5, 1.5, -11], s < 0 ? [-13, 1.5, -7] : [11, 1.5, -13], .12 + i * .1);
      if (!gone(n + 3)) { const k = k_(.14 + i * .08), b = to(a, [s * 5, 1.8, -3 + s], k), e = to([mix(a[0], kn[0], .86), mix(a[1], kn[1], .86), mix(a[2], kn[2], .86)], [s * 9.4, 1.6, 1 + s * 3], k); cap(b, e, 2.7, 2.9, M.rag, (k, an) => k > .74 && Math.sin(an * 3 + s) > .1 ? undefined : Math.sin(an * 2 + k * 5) > .8 ? -1 : 0); } }
    /* hips and backbone */
    if (!gone(1)) { const k = k_(.3), c = to(U(0, .3, 0), [1, 2.6, -2], k); ell(c, [4.4, 2.4, 3.1], M.rag, (u, v, w) => v > .5 ? [M.wood, Math.abs(u) < .22 && w > 0 ? 3 : -1] : 0, [q.sw + k * .5, 0, -q.rl]); }
    for (let i = 0; i < 4; i++) { if (gone(20 + i)) continue; const k = k_(.34 - i * .02), y = 2.6 + i * 2.1, c = to(U(0, y, -1.2), [[-3, 1.4, 7], [4, 1.4, 5], [-8, 1.3, 2], [7, 1.4, 3]][i], k); ell(c, [1.7, 1.2, 1.7], M.bone, () => i & 1 ? 0 : -1); }
    /* the ribs: hoops with the dark between them, a breastbone down the front */
    if (!gone(2)) { const k = k_(.28, .24), c = to(U(0, 6.6, .2), [-2, 3.6, -6], k), T = [q.sw + k * .7, -q.ln - k * .5, -q.rl + k * .3]; ell(c, [4.9, 4.3 - k * .8, 3.9], M.bone, (u, v, w, e) => { const h = v * 4.3 + 4.3 + Math.abs(u) * 1.4; if (e > .7 && v < .74 && !(w > .5 && Math.abs(u) < .2) && !(w < -.5 && Math.abs(u) < .2) && (h % 2.5) < 1.25) return [M.void, 1]; return v > .74 ? 1 : 0; }, T); }
    /* shoulders, and a red rag round his neck that has seen better days */
    const sh = s => U(s * 5.3, 9.4, 0); if (!gone(3)) { const k = k_(.24), a = to(sh(-1), [-6, 1.5, -13], k), b = to(sh(1), [3, 1.5, -14], k); cap(a, b, 1.3, 1.3, M.bone, () => 0); for (const e of [a, b]) ell(e, [2, 1.9, 2], M.bone, () => 1); }
    if (!gone(4)) { const k = k_(.4), c = to(U(0, 10.3, .4), [-4, 1.3, 3], k); ell(c, [4.3, 1.7, 3.9], M.gum, (u, v, w) => Math.sin(Math.atan2(u, w) * 4) > .75 ? -2 : -1, [q.sw, .2, -q.rl]); const a = to(U(1.4, 9.6, 4), [-2, 1, 7], k), b = to(U(2.2, 6, 5), [0, 1, 9], k); cap(a, b, 1.4, .9, M.gum, k => k > .6 ? 0 : -1, .7); }
    /* arms: what the hands hold decides where the elbows go */
    for (const s of [-1, 1]) { const a = sh(s), h = s < 0 ? q.hL : q.hR, n = 30 + (s > 0 ? 5 : 0), L = Math.hypot(h[0] - a[0], h[1] - a[1], h[2] - a[2]), b = Math.sqrt(Math.max(0, 6.4 * 6.4 - L * L / 4)), e = [(a[0] + h[0]) / 2 + s * b * .75, (a[1] + h[1]) / 2 - b * .45, (a[2] + h[2]) / 2 - b * .5], t = s < 0 ? .16 : .08;
      bone(n, a, e, 1.3, 1.1, s < 0 ? [-12, 1.5, -2] : [14, 1.5, 3], s < 0 ? [-17, 1.5, -5] : [15, 1.5, 9], t + .05); bone(n + 1, e, h, 1.1, 1, s < 0 ? [-9, 1.5, 12] : [8, 1.5, 8], s < 0 ? [-4, 1.5, 14] : [3, 1.5, 11], t); if (!gone(n + 2)) ell(to(h, s < 0 ? [-20, 1.5, 1] : [19, 1.5, 6], k_(t - .03)), [1.9, 1.9, 1.9], M.bone, () => 1); }
    /* the pickaxe: an ash handle worn pale, a rusty head */
    if (q.P && !gone(5)) { const k = k_(.02, .26), h = q.hR, E = to(q.P[0], [25, 2.2, 6], k), l = Math.hypot(...[0, 1, 2].map(i => q.P[0][i] - h[i])) || 1, B = to([0, 1, 2].map(i => h[i] - (q.P[0][i] - h[i]) / l * 3.4), [9, 1.2, -9], k); cap(B, E, 1.1, 1.3, M.wood, (k, an) => Math.sin(k * 40 + an) > .9 ? -1 : k < .16 ? -2 : 1);
      let g = k > .4 ? [-.9, .06, .44] : q.P[1]; const gl = Math.hypot(...g); g = g.map(v => v / gl); const dn = [0, 1, 2].map(i => (B[i] - E[i])), dl = Math.hypot(...dn), P = u => [0, 1, 2].map(i => E[i] + g[i] * u * 9.4 + dn[i] / dl * (u * u * 3.2 - .6)); for (const s of [-1, 1]) line([P(0), P(s * .5), P(s)], 2, .7, M.rust, (k, an) => k > .72 ? 2 : Math.sin(k * 23 + an * 2) > .7 ? -1 : 0); ell(P(0), [2.1, 2.1, 2.1], M.rust, () => 1); }
    /* the head */
    { const k = k_(.46, .2), rl = D == null ? 0 : clamp((D - .66) / .34, 0, 1), ro = 1 - (1 - rl) * (1 - rl), bo = rl > 0 && rl < .34 ? Math.sin(rl / .34 * Math.PI) * 2.6 : 0, top = U(0, 17.4, 1), C = D == null ? top : k < 1 ? to(top, [1, 6.4, 5], k) : [1 - ro * 9, 6.4 + bo, 5 + ro * 10], T = [q.H[0] + q.sw * .5 + ro * .5, q.H[1] - .22 - k * .1, q.H[2] - q.rl * .6 + ro * 5.6], h = turned(C, T), E = (x, y, z, R, m, t) => ell(h(x, y, z), R, m, t, T);
      E(0, .6, -.4, [7.6, 6.8, 7.2], M.bone, (u, v, w) => u > .2 && v > -.1 && Math.abs(Math.sin(u * 9) * .2 + w * .9 - .1) < .07 ? -3 : 0); E(0, -3.6, 2.6, [5.3, 3.5, 4.6], M.bone, (u, v, w) => Math.abs(u) > .78 ? -1 : 0);
      for (const s of [-1, 1]) { E(s * 3.3, -1, 5, [2.7, 2.9, 2.9], M.void); if (q.eye) { E(s * 3.2, -1.3, 6.6, [1.7, 1.7, 1.5], M.blue, (u, v) => q.eye > 1 ? 2 : v > 0 ? 1 : 0); E(s * 3.2, -1.1, 7.4, [.8, .8, .9], M.blue, () => 2); } E(s * 5, -2.9, 3.4, [1.5, 1.2, 2], M.bone, () => 1); }
      E(0, -3.5, 6.8, [1, 1.3, 1.4], M.void); E(0, -5.6, 5, [3.5, 1, 2.3], M.bone, (u, v, w, e, x) => Math.abs(Math.sin(u * 7.5)) > .8 ? [M.void, 1] : 2);
      const j = -7.2 - q.jaw * 2.2; if (q.jaw) E(0, -6.6, 3.4, [3, 1.2 + q.jaw, 2.4], M.void); E(0, j, 2.8 - q.jaw * .8, [4, 1.6, 4], M.bone, (u, v, w) => v > .3 && w > .3 ? Math.abs(Math.sin(u * 7.5)) > .78 ? [M.void, 1] : 2 : -1);
      if (q.eye) { const g = h(0, -1, 8.5); S.L.push({x: g[0], y: g[1], z: g[2], r: 8, c: [20, 80, 130], k: .55}); }
      if (q.gone > .9) return;
      /* the helmet sits back on his head. It is thrown off when the skull hits the ground */
      const kh = clamp(rl * 1.5, 0, 1), Hc = kh > 0 ? [mix(C[0], 13, kh), mix(C[1] + 4, 1.2, low(kh)) + Math.sin(kh * Math.PI) * 4, mix(C[2], 1, kh)] : null, HT = kh > 0 ? [.6 * kh, -.5 * (1 - kh), .25 * (1 - kh)] : [T[0], T[1] - .16, T[2]], hh = Hc ? turned(Hc, HT) : turned(h(0, 3.1, -2.2), HT), V = (x, y, z, R, m, t) => ell(hh(x, y, z), R, m, t, HT);
      V(0, 0, 0, [7.9, 5.6, 7.9], M.helm, (u, v, w, e) => v < -.02 || e < .8 ? undefined : Math.abs(u) < .13 && v > .2 ? 1 : n3(Math.round(u * 5), Math.round(v * 5), Math.round(w * 5)) > .84 ? -2 : 0); V(0, .1, .6, [8.9, 1, 9.1], M.helm, (u, v, w, e) => e < .72 ? undefined : -1);
      V(0, 2.9, 6.9, [2.4, 2.4, 1.8], M.rust, () => 1); V(0, 2.9, 8.2, [1.8, 1.8, 1.2], q.eye ? M.amber : M.dead, (u, v) => v > .2 ? 2 : 1); if (q.eye) { const g = hh(0, 3, 10); S.L.push({x: g[0], y: g[1], z: g[2], r: 7, c: [140, 80, 20], k: .5}); } }
  });
const CARRY = {hL: [-7.6, 10.6, 3.4], hR: [7, 14.6, 6.4], P: [[8.8, 31, -6], [.15, .5, -1]]};
const SKEL = {
  /* his heap: the same bones, lying where they will fall again */
  bones: f => skel({...CARRY, d: 1, eye: 0}),
  rise: f => skel({...CARRY, d: [.9, .7, .56, .42, .28, .14][f], eye: f > 1 ? 1 : 0, jaw: .4}),
  stand: f => skel({...CARRY, Y: -f * .5, H: [0, -.14 + f * .05, .03], hL: [-7.6, 10.4 - f * .4, 3.4], jaw: f * .3}),
  /* the left foot steps, the right one is dragged after it, and he sinks over it each time */
  walk: f => { const k = f / 8 * TAU, dip = Math.max(0, -Math.sin(k)), up = Math.max(0, Math.sin(k)), st = Math.cos(k); return skel({...CARRY, Y: -dip * 2 + up * .5, rl: dip * .2 - up * .04, ln: .13 + dip * .07, sw: st * .14, H: [st * -.1, -.2 - dip * .06, dip * .14 - .03], jaw: dip * .5,
      F: [[st * 5.6 + .6, dip * 3.6], [-st * 3.6 - 1.6, up * .7, .8]], hL: [-7.8, 11 - dip * 2, 2.6 - st * 4.4], hR: [7.2, 14.4 - dip * 2.6, 6.2], P: [[9 + dip * 1.4, 30.6 - dip * 3.4, -5.6], [.15, .5, -1]]}); },
  /* both hands on it, up, and back over his head till he nearly falls over */
  wind: f => [() => skel({Y: -1, ln: .02, sw: .35, H: [-.2, -.16, 0], F: [[3, 0], [-3, 0]], hL: [.6, 20, 8.6], hR: [5.6, 22, 6.4], P: [[11, 38, -3], [.1, .7, 1]]}), () => skel({Y: .4, ln: -.16, H: [0, -.3, 0], eye: 2, jaw: .6, F: [[4, 0], [-3.4, 0]], hL: [-2, 31.6, 7.4], hR: [3.4, 34, 5.8], P: [[1.2, 50, -5], [0, .35, 1]]}), () => skel({Y: .6, ln: -.24, H: [0, -.36, 0], eye: 2, jaw: 1, F: [[4.6, 0], [-3.4, 0]], hL: [-2.2, 32.4, 3.4], hR: [3, 34.4, 1.4], P: [[.6, 46, -12.6], [0, 1, .7]]})][f](),
  chop: f => f ? skel({Y: -3.4, ln: .62, H: [0, -.5, 0], eye: 2, jaw: .8, F: [[6, 0], [-5, 0]], hL: [-2.2, 9.6, 14], hR: [2.2, 11.2, 12], P: [[0, 7, 29], [0, -1, .18]]}) : skel({Y: -1, ln: .34, H: [0, -.34, 0], eye: 2, jaw: 1, F: [[5, 0], [-4, 0]], hL: [-2.2, 24, 13], hR: [2.4, 25.6, 11], P: [[0, 33, 26], [0, -.8, .7]]}),
  /* it sticks in the floor: he pulls */
  tug: f => skel({Y: -3 + f, ln: .3 - f * .2, H: [0, -.2, f ? .12 : -.06], F: [[6, 0], [-5, 0]], hL: [-2.2, 10.4 + f, 12.6], hR: [2.2, 11.8 + f, 10.6], P: [[0, 7.4 + f * .6, 28], [0, -1, .18]], jaw: f * .5}),
  hurt: f => skel({Y: -.6, ln: -.34, rl: -.1, sw: -.3, H: [.25, -.5, -.3], jaw: 1, F: [[3, 1.4], [-3, 0]], hL: [-12, 20, 3], hR: [10.6, 17, 2], P: [[17, 32, -3], [.15, .5, -1]]}),
  die: f => f < 9 ? skel({...CARRY, ln: -.2, H: [.2, -.3, -.1], jaw: 1, hL: [-10, 16, 4], d: [0, .12, .22, .34, .46, .62, .74, .86, 1][f], eye: f < 6 ? 1 : 0}) : f < 12 ? skel({...CARRY, d: 1, eye: 0, gone: [.4, .75, .999][f - 9]}) : ART.crumble(skel({...CARRY, d: 1, eye: 0, gone: .999}), .55)};
/* THE ACID TOAD: as wide as it is long, warts full of acid down its back, a mouth from ear to ear. sq: squashed flat (under 1) or drawn up, thr: the sac under its chin blown up, mo: mouth open, ln: nose up, F: the four feet [forward, up] (front left, front right, back left, back right), gl: its lights */
const toad = p => ART.fig(60, 46, 64, S => { const {ell, cap, line} = S, q = {Y: 0, sq: 1, wd: 1, thr: 0, mo: 0, ln: 0, eye: 1, gl: 1, F: null, b: 0, ...p}, c = Math.cos(q.ln), s_ = Math.sin(q.ln), T = (x, y, z) => { const y0 = y * q.sq; return [x * q.wd, Math.max(0, q.Y + 1 + y0 * c + (z + 6) * s_), -6 - y0 * s_ + (z + 6) * c]; }, TN = [0, -q.ln, 0], F = q.F || [[0, 0], [0, 0], [0, 0], [0, 0]];
    /* back legs folded up beside it, wide feet */
    for (const s of [-1, 1]) { const b = F[s < 0 ? 2 : 3], f = F[s < 0 ? 0 : 1], hk = T(s * 10.4, 6.2, -7), ft = [s * 13.4 * q.wd, .9 + b[1], -2.4 + b[0]]; ell(hk, [4.7, 5.4 * q.sq, 6.6], M.toad, (u, v, w) => v > .1 && Math.sin(w * 7 + u * 2) > .55 ? -2 : 0, [s * .3, 0, 0]); cap([hk[0] + s * 1, Math.max(1.6, hk[1] - 3.4), hk[2] - 3], ft, 2.2, 1.9, M.toad, () => 0); for (const a of [-.55, 0, .55]) { const A = s * .4 + a; cap(ft, [ft[0] + Math.sin(A) * 5, .8 + b[1], ft[2] + Math.cos(A) * 5], 1.3, 1.2, M.toad, k => k > .72 ? 2 : 0); }
      const sh = T(s * 8.2, 6.4, 6), el = [s * 12 * q.wd, 4.2 + f[1] * .6, 6.4 + f[0] * .5], fo = [s * 11.2 * q.wd, .9 + f[1], 9.6 + f[0]]; cap(sh, el, 3, 2.4, M.toad, () => 0); cap(el, fo, 2.3, 1.7, M.toad, () => 0); for (const a of [-.6, 0, .6]) { const A = s * .3 + a; cap(fo, [fo[0] + Math.sin(A) * 4.2, .8 + f[1], fo[2] + Math.cos(A) * 4.2], 1.2, 1.1, M.toad, k => k > .7 ? 2 : 0); } }
    const back = (u, v, w, x, z) => n3(Math.round(x) >> 1, 3, Math.round(z) >> 1) > .83 ? -1 : Math.sin(w * 5 + Math.abs(u) * 4) > .88 ? -1 : 0;
    ell(T(0, 8.4 + q.b * .4, -3.4), [11.6 * q.wd + q.b * .3, 8 * q.sq + q.b * .4, 11.8], M.toad, (u, v, w, e, x, y, z) => v < -.34 ? [M.tbel, v < -.6 ? -1 : 0] : back(u, v, w, x, z), TN);
    ell(T(0, 9, 6.6), [10.2 * q.wd, 6.6 * q.sq, 8], M.toad, (u, v, w, e, x, y, z) => v < -.16 ? [M.tbel, 0] : back(u, v, w, x, z), TN);
    /* the sac: skin while it is empty, full of light when it is full of acid */
    { const r = 1 + q.thr * 1.05, o = q.thr, on = o > .3 && q.gl; ell(T(0, 4.2 + o * .6, 9.6 + o * 3), [6.2 * r * .96, Math.min(7.6, 3.6 * r), 4.8 * r * .9], on ? M.acid : M.tbel, (u, v, w) => on ? Math.abs(Math.sin(u * 5 + v)) > .93 ? -1 : u * u + (v - .1) * (v - .1) < .13 * o ? 2 : u * u + (v - .1) * (v - .1) < .34 * o ? 1 : v < -.5 ? -1 : 0 : Math.abs(Math.sin(u * 6)) > .9 ? -1 : 1, TN); if (o > .2 && q.gl) S.L.push({x: 0, y: T(0, 4, 0)[1], z: 20, r: 15, c: [70, 130, 10], k: .5 + o * .5}); }
    /* the mouth */
    const lip = (y, z, r, t, m) => { const P = []; for (let i = -5; i <= 5; i++) { const u = i / 5, a = u * 1.25; P.push(T(Math.sin(a) * 9.6, y + u * u * 1.8, z + Math.cos(a) * 8.1 - 1)); } line(P, r, r, m || M.toad, () => t); };
    if (q.mo > .1) { const o = q.mo; ell(T(0, 7.6, 9.4), [8.4 * q.wd, 4.6 * o + .6, 6.6], M.void, () => 1, TN); ell(T(0, 6.4 - o, 9.8), [7 * q.wd, 2.6 * o, 5.4], M.gum, (u, v) => v > .2 ? 1 : 0, TN); if (q.gl) ell(T(0, 7.4, 10.6), [5.2, 3 * o, 5.2], M.acid, (u, v, w) => u * u + v * v < .3 ? 1 : -1, TN); lip(9.4 + 2.6 * o, 6.4, 1.5, 1); lip(5.6 - 2.4 * o, 7 - o, 1.4, 1, M.tbel); if (q.gl) S.L.push({x: 0, y: T(0, 8, 0)[1], z: 19, r: 13, c: [70, 130, 10], k: .7}); }
    else { lip(8.1, 6.7, .9, 0, M.void); lip(9.3, 6.6, 1.2, 1); }
    for (const s of [-1, 1]) cap(T(s * 1.3, 11.4, 14), T(s * 1.5, 11.6, 14), .7, .7, M.void);
    /* eyes on top of its head */
    for (const s of [-1, 1]) { const e = T(s * 6.2, 14.6, 7.2); ell(e, [3.9, 3.9, 3.9], M.toad, (u, v) => v > .4 ? 1 : 0); if (q.eye) { const g = [e[0] + s * .5, e[1] + 1.1, e[2] + 1.7]; ell(g, [3.3, 3.3, 3.3], M.amber, (u, v) => q.eye > 1 ? 1 : v > .1 ? 1 : 0); cap([g[0] - 1.4, g[1] + 1.5, g[2] + 2.5], [g[0] + 1.4, g[1] + 1.5, g[2] + 2.5], 1, 1, M.void, () => 0); ell([g[0] - 1.2, g[1] + 2.9, g[2] + 1.6], [.8, .8, .8], M.amber, () => 2); } else cap([e[0] - 2.4, e[1] + .8, e[2] + 3.4], [e[0] + 2.4, e[1] + .8, e[2] + 3.4], .7, .7, M.void); }
    /* the warts: two rows down its back and one big one in the middle, each in a dark rim */
    for (const [x, z, r] of [[0, -4, 3.3], [0, -11.4, 2.3], [5.8, -1.2, 2.4], [-5.8, -1.2, 2.4], [6.2, -8.4, 2.6], [-6.2, -8.4, 2.6]]) { const h = Math.sqrt(Math.max(0, 1 - (x / 11.6) ** 2 - ((z + 3.4) / 11.8) ** 2)) * 8 + 8.2, P = T(x, h + q.b * .4, z); ell(P, [r + 1.1, 1.7, r + 1.1], M.toad, () => -2, [0, -q.ln, -x * .07]); ell([P[0], P[1] + .9, P[2]], [r, r * .95, r], q.gl ? M.acid : M.toad, (u, v, w) => !q.gl ? -2 : v > .72 ? 2 : v > .25 ? 1 : v > -.1 ? 0 : -1); }
    if (q.gl) S.L.push({x: 0, y: T(0, 21, 0)[1], z: -5, r: 11, c: [60, 110, 10], k: .5});
  });
const TOAD = {
  sit: f => toad({b: f, thr: f * .2}),
  sleep: f => toad({sq: .84, wd: 1.06, b: f, eye: 0}),
  walk: f => { const k = f / 6 * TAU, g = a => [Math.cos(a) * 2.6, Math.max(0, -Math.sin(a)) * 2.6]; return toad({Y: Math.abs(Math.sin(k)) * .9, ln: Math.sin(k) * .03, F: [g(k), g(k + Math.PI), g(k + Math.PI), g(k)]}); },
  /* it fills: up on its front legs, the sac glows brighter and brighter */
  swell: f => toad({Y: .6 + f * .5, ln: [.06, .14, .18, .2][f], thr: [.45, .8, 1.05, 1.15][f], sq: 1.03, b: f * .6, eye: f > 1 ? 2 : 1, F: [[-1, 0], [-1, 0], [0, 0], [0, 0]]}),
  spit: f => f ? toad({sq: .95, ln: -.02, mo: .5}) : toad({sq: .92, wd: 1.04, ln: -.06, mo: 1.2, eye: 2, F: [[1.4, 0], [1.4, 0], [0, 0], [0, 0]]}),
  hurt: f => toad({sq: .8, wd: 1.1, ln: .16, mo: .8, eye: 0}),
  /* it blows up like a ball, and goes flat: only skin */
  die: f => [() => toad({sq: .84, wd: 1.08, ln: .12, mo: 1, eye: 0}), () => toad({Y: 1.6, sq: 1.16, wd: 1.14, thr: 1.2, b: 3, eye: 2, ln: .1, F: [[0, 2], [0, 2], [0, 1], [0, 1]]}), () => toad({Y: 2.6, sq: 1.3, wd: 1.24, thr: 1.35, b: 5, eye: 2, ln: .12, F: [[0, 4], [0, 4], [0, 2], [0, 2]]}), () => toad({sq: .5, wd: 1.3, eye: 0, gl: 0, mo: .5}), () => toad({sq: .26, wd: 1.36, eye: 0, gl: 0}), () => ART.crumble(toad({sq: .2, wd: 1.38, eye: 0, gl: 0}), .35), () => ART.crumble(toad({sq: .2, wd: 1.38, eye: 0, gl: 0}), .62)][f]()};

const KIND = {mite: MITE, bat: BAT, hatch: HATCH, skel: SKEL, spit: TOAD, hound: HOUND, spore: SPORE, moth: MOTH, stump: STUMP}, FIG = new Map();
/* a figure is kept for the next way it faces; the big one is heavy, so only so many of them at once */
function figure(k, p, f) { const n = k + p + f; let F = FIG.get(n); if (F) { FIG.delete(n); FIG.set(n, F); return F; } F = KIND[k][p](f); FIG.set(n, F); if (FIG.size > 60) FIG.delete(FIG.keys().next().value); return F; }
/* q: {n: its name, k, p, f, d: which of 16 ways, A, B: the camera}. The picture is as wide left of the foot as right of it (the forest finds the foot in the middle of the picture) */
function picture(q) { const r = ART.draw(figure(q.k, q.p, q.f), ART.frameOf([q.A[0], q.B[0]], [q.A[1], q.B[1]], [q.A[2], q.B[2]]), q.d / 16 * TAU), W = r.w, H = r.h, d = r.d; let hw = 1, y0 = H, y1 = 0; for (let y = 0, i = 3; y < H; y++) for (let x = 0; x < W; x++, i += 4) if (d[i]) { const a = x < r.ox ? r.ox - x : x - r.ox + 1; if (a > hw) hw = a; if (y < y0) y0 = y; y1 = y; }
  if (y1 < y0) { y0 = 0; y1 = 0; } const w = hw * 2, h = y1 - y0 + 1, cut = s => { if (!s) return null; const o = new Uint8ClampedArray(w * h * 4); let any = 0; for (let y = 0; y < h; y++) { const x = r.ox - hw, a = (y + y0) * W; o.set(s.subarray((a + Math.max(0, x)) * 4, (a + Math.min(W, x + w)) * 4), (y * w + Math.max(0, -x)) * 4); } for (let i = 3; i < o.length; i += 4) if (o[i]) { any = 1; break; } return any ? o : null; };
  const D = cut(d); let e = cut(r.e); if (D && NIGHT[q.k]) e = rim(D, e || new Uint8ClampedArray(w * h * 4), w, h, NIGHT[q.k]); return {n: q.n, w, h, ox: hw, foot: r.foot - y0, d: D, e}; }
/* the dark ones of the forest at night: a little of their own colour stays (first number), and a faint line of moonlight along the top of them (second), so that you can always tell what they are doing */
const NIGHT = {hound: [58, 150], stump: [26, 90]};
function rim(d, e, w, h, [own, top]) { const op = (x, y) => x >= 0 && y >= 0 && x < w && y < h && d[(y * w + x) * 4 + 3] > 0; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4; if (!d[i + 3] || e[i + 3]) continue; const up = op(x, y - 1), sky = up && !op(x, y - 2), side = !sky && op(x - 1, y) && !op(x - 2, y); if (!up) continue; if (sky || side) { e[i] = 150; e[i + 1] = 206; e[i + 2] = 226; e[i + 3] = sky ? top : top * .5; } else { e[i] = d[i]; e[i + 1] = d[i + 1]; e[i + 2] = d[i + 2]; e[i + 3] = own; } } return e; }
/* the loose stones of a level shine in the colour of its lamps, and so must one that only looks like a stone: l = that colour, null = plain */
const GREY = ART.COL[ART.M.stone].map(c => c.slice()), light = l => ART.reramp('stone', GREY.map(c => l ? c.map((v, i) => Math.min(255, Math.round(v * (.42 + .72 * l[i] / 255)))) : c));
if (typeof window === 'undefined') root.onmessage = m => { for (const q of m.data) { if ('light' in q) { light(q.light); continue; } let r; try { r = picture(q); } catch (e) { r = {n: q.n, bad: String(e && e.stack || e)}; } root.postMessage(r, [r.d && r.d.buffer, r.e && r.e.buffer].filter(Boolean)); } };
else root.WILDART = {picture, KIND, light};
})(typeof self !== 'undefined' ? self : this);
