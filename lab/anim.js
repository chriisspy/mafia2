/* ================= HOW PEOPLE MOVE (31 Dec 2026) =================
   Chris, of the test: "these animations look great", then "the rest of the animations are great, lets build those".
   Everybody's own picture, dot for dot, taken apart once (head, body, arms, legs) and put together again a little differently for every picture of a move: standing, walking, running, the pickaxe, the sword, the bow, being hit, a jump.
   There are no new pictures to load: they are made on the phone when they are first needed and forgotten a few seconds later. Standing still IS the old picture.
   MADE BY mafia2-art/anim/source (node g/mk.js puts these pieces together): change it there, not here.

   ANIM.play(m, move, {dir, tool, tier, ms, onHit})   move: pick sword bow hurt jump (idle, run and walk come by themselves). tier: the pickaxe 0 to 9 (GOLD.pick), swords 1 to 5, bows 1 to 4. ms: how long a pickaxe swing takes. Gives back its length in seconds
   ANIM.phase(m, 'loose')   the arrow goes            ANIM.stop(m)            ANIM.hitAt(move, ms)   seconds till the blow lands
   ANIM.sync(m, 'pick', k, {tier, ms})   the caller keeps the clock, k = 0 to 1, every frame
   ANIM.sync(m, 'bow', k, {tier, a})   the bow held for as long as you call it: k = 0 to 1 how far it is drawn, tier 1 to 4, a = where it points (radians on the screen, 0 right, a quarter turn = down). Then ANIM.phase(m, 'loose'). Or ANIM.play(m, 'bow') once and ANIM.aim(m, a) every frame
   A calmer run with the weapon low: who has it is ONE line, M.calm further down (a list of skins, or true = everybody)
   ANIM.hold(m, 'sword' | 'bow' | 'pick' | null, tier)   carries it (your own hand is read from ARMS)
   ANIM.foot(m)   when a foot comes down: {n, side, f, run, t}, null when not drawn here (see it further down; MOVE3.foot(p) on the islands)
   ANIM.drawn(m)   is this person drawn here (then nobody else draws the tool)       ANIM.on = false   everything as before
   The UFO, the car, the carpet, the 3D outfits, the King, Pip and the Blacksmith keep their own pictures. */
{
/* THE RIG, second cut. A character is its OWN PICTURE, taken apart: head, body with its shoulders, arms, legs. Put back with no offsets it is the original, dot for dot.
   Moving = sliding those same dots by whole rows. An arm that must point somewhere new is drawn from the rows of its own sleeve, cuff and hand. */
const RIG = (() => {
  const NAVY = 0x01032e, ON = 0x1000000, NV = NAVY | ON, W = 104, H = 92, OX = 50, OY = 70;
  const N = W * H, hex = s => parseInt(s, 16) | ON, I = (x, y) => (y + OY) * W + x + OX, inb = (x, y) => x > -OX && x < W - OX - 1 && y > -OY && y < H - OY - 1;
  const b64 = s => typeof Buffer !== 'undefined' ? Uint8Array.from(Buffer.from(s, 'base64')) : Uint8Array.from(atob(s), c => c.charCodeAt(0));
  const pic = e => { if (e.px) return e; const [w, h, p, d] = e, ix = b64(d), px = new Int32Array(w * h); for (let i = 0; i < px.length; i++) px[i] = ix[i] === 255 ? 0 : hex(p.substr(ix[i] * 6, 6)); return {w, h, px, ax: e[4]}; };
  const layer = () => new Int32Array(N), put = (L, x, y, c) => { if (inb(x, y)) L[I(x, y)] = c; };
  const over = (B, L) => { for (let i = 0; i < N; i++) if (L[i]) B[i] = L[i]; };
  const lum = c => ((c >> 16 & 255) * 3 + (c >> 8 & 255) * 6 + (c & 255)) / 10, isNavy = c => (c >> 16 & 255) < 10 && (c >> 8 & 255) < 10 && (c & 255) < 60;
  const close = (L, T) => { const o = L.slice(); for (let i = W; i < N - W; i++) if (!L[i]) { const a = L[i - 1], b = L[i + 1], c = L[i - W], d = L[i + W]; if (a | b | c | d) if (a && !isNavy(a) && !(T && T[i - 1] === a) || b && !isNavy(b) && !(T && T[i + 1] === b) || c && !isNavy(c) && !(T && T[i - W] === c) || d && !isNavy(d) && !(T && T[i + W] === d)) o[i] = NV; } return o; };
  const outline = (L, c = NV) => { const o = L.slice(); for (let i = W; i < N - W; i++) if (!L[i] && (L[i - 1] || L[i + 1] || L[i - W] || L[i + W])) o[i] = c; return o; };
  const dim = c => ((c >> 16 & 255) * .8 << 16) | ((c >> 8 & 255) * .7 << 8) | (c & 255) * .8 | ON;

  function build(D, C, eyes) {
    const ch = {id: C.id, C, V: {}};
    for (const v of ['F', 'S', 'B']) { const P = pic(D[v]), c = C[v], cx = c.cx, base = P.h - 1, hb = new Int16Array(P.w).fill(-1), E = (eyes && eyes[v]) || c.eyes || [];
      for (const [a, b, r] of c.head) for (let x = a; x <= Math.min(b, P.w - 1); x++) hb[x] = r;
      const ar = (x, y) => x < 0 || y < 0 || x >= P.w || y >= P.h ? 0 : P.px[y * P.w + x], at = (x, y) => inP(x, y) ? under(x, y) : ar(x, y), inAcc = (x, y) => (c.acc || []).some(([x0, y0, x1, y1]) => x >= x0 && x <= x1 && y >= y0 && y <= y1);
      const V = ch.V[v] = {cx, head: [], acc: [], shut: new Map(), rows: new Map(), arms: {L: new Map(), R: new Map()}, legs: [], ext: [], E, crown: (c.crown ?? 3) - base, hip: c.hip - base, lh: P.h - c.hip, prop: []}, pr = new Map((c.prop || []).flatMap(([y, a, b]) => Array.from({length: b - a + 1}, (_, i) => [(a + i) + ',' + y, 1]))), inP = (x, y) => pr.has(x + ',' + y);
      /* what a shield or a bag hides: the same place on the other side of the body */
      const under = (x, y) => { if (!c.mid) return 0; const q = Math.round(2 * c.mid - x); return ar(x, y) && !inP(q, y) ? ar(q, y) : 0; };
      const inArm = (x, y) => { const a = c.arms; if (!a || y < a[2] || y > a[3]) return 0; return x <= a[0] ? 'L' : x >= a[1] ? 'R' : 0; };
      for (let y = 0; y < P.h; y++) for (let x = 0; x < P.w; x++) { let p = ar(x, y); if (!p) continue; const X = x - cx, Y = y - base; if (inP(x, y)) { V.prop.push([X, Y, p]); p = under(x, y); if (!p) continue; }
        if (y <= hb[x]) (inAcc(x, y) ? V.acc : V.head).push([X, Y, p]); else if (y >= c.hip) V.legs.push([X, Y, p, x < c.split ? 0 : 1]);
        else { const a = inArm(x, y), M = a ? V.arms[a] : V.rows; if (!M.has(Y)) M.set(Y, []); M.get(Y).push([X, p]); if (y - 1 <= hb[x] && at(x, y - 1)) V.ext.push([X, Y, p, y - 2 <= hb[x] && at(x, y - 2) ? 2 : 1]); } }
      V.top = Math.min(...V.head.map(p => p[1])); V.y0 = Math.min(...V.rows.keys(), ...V.arms.L.keys(), ...V.arms.R.keys()); V.y1 = V.hip - 1; V.th = V.y1 - V.y0 + 1;
      /* the side view hides the body behind the arm: that patch is painted once, in the same cloth */
      if (c.under) { V.under = new Map([...V.rows].map(([y, r]) => [y, r.map(q => q.slice())])); for (const [y, x0, s] of c.under) { const r = V.under.get(y - base); [...s].forEach((k, i) => { if (k === ' ') return; const X = x0 + i - cx, j = r.findIndex(q => q[0] === X), col = k === '.' ? 0 : k === '#' ? NV : hex(C.pal[k]); if (j >= 0) { if (col) r[j][1] = col; else r.splice(j, 1); } else if (col) r.push([X, col]); }); } }
      if (c.paint) { V.under = new Map([...V.rows].map(([y, r]) => [y, r.map(q => q.slice())])); for (const [x, y, p] of c.paint) { const q = (V.under.get(y - base) || []).find(q => q[0] === x - cx); if (q) q[1] = p; } }
      /* sleeves: every row of the arm, three dots from the outside in */
      const strip = (y0, y1, f, dir, w = 3, lim) => { const o = []; for (let y = y0; y <= y1; y++) { let x = f(y); if (dir) { let g = 0; while (g++ < 4 && (!at(x, y) || isNavy(at(x, y)))) x += dir; } const r = []; for (let k = 0; k < w; k++) { let p = at(x + k * (dir || 1), y); if (lim !== undefined && (x + k * dir - lim) * dir > 0) p = r[k - 1]; if (!p || isNavy(p)) p = r[k - 1] || at(x + (k + 1) * (dir || 1), y); r.push(p); } if (r.some(p => p && !isNavy(p))) o.push(r.map(p => !p || isNavy(p) ? r.find(q => q && !isNavy(q)) : p)); } return o; };
      if (v === 'S') { const [y0, y1, xa, xb, w] = c.sleeve; V.sN = {p: [xa + 1 - cx, y0 - base], r: strip(y0, y1, y => Math.round(xa + (xb - xa) * (y - y0) / (y1 - y0)), 0, w || 3)}; V.lx = (c.legc ?? cx) - cx; }
      else { const a = c.arms, edge = (y, d) => { let x = d > 0 ? 0 : P.w - 1; while (x > 0 - (d > 0) && x < P.w && !at(x, y)) x += d; return x; }; const yS = a[4] ?? a[2]; for (const [k, d] of [['L', 1], ['R', -1]]) { const r = strip(yS, a[5] ?? a[3], y => edge(y, d), d, 3, d > 0 ? a[0] : a[1]), x = edge(yS + 1, d); V['s' + k] = {p: [x + 2 * d - cx, yS - base], r}; } V.clip = [a[0] - cx, a[1] - cx, a[3] - base]; }
      for (const k of ['sN', 'sL', 'sR']) if (V[k] && C.skin) { const r = V[k].r, sk = q => C.skin.includes((q & 0xffffff).toString(16).padStart(6, '0')); const n = r.filter(q => sk(q[1]) || sk(q[0])).length; if (n < 2) r.push(...Array.from({length: 2 - n}, () => C.hand.length ? [hex(C.hand[0]), hex(C.hand[0]), hex(C.hand[1])] : r[r.length - 1])); }
      for (const [ex, ey, ew, eh] of E) for (let r = 0; r < eh - 1; r++) { const p = at(ex - 1, ey + r), z = at(ex + ew, ey + r); let s = p && z ? lum(p) > lum(z) ? p : z : p || z; for (let q = 0; q < ew; q++) V.shut.set((ex + q - cx) + ',' + (ey + r - base), s); } }
    ch.lh = ch.V.S.lh; ch.th = ch.V.S.th; const c2 = a => a.map(hex); ch.tr = c2(C.legs); ch.sh = c2(C.shoes); ch.hd = C.hand && C.hand.length && c2(C.hand); ch.ct = hex(C.ct || '01032e'); ch.cs = hex(C.cs || '734a5e'); ch.skin = new Set((C.skin || []).map(hex)); return ch; }

  function line(x0, y0, x1, y1) { const o = [], dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1; let e = dx - dy; for (;;) { o.push([x0, y0]); if (x0 === x1 && y0 === y1) return o; const e2 = 2 * e; if (e2 > -dy) { e -= dy; x0 += sx; } if (e2 < dx) { e += dx; y0 += sy; } } }
  /* an arm: the sleeve's own rows laid along the way it points. No turning, no blending: rows slide sideways (or, when it points along the ground, stand on end) */
  const FIST = ['.xo', 'xxo', 'xo.'];
  function arm(ch, s, S, to, far, flip, fist, low) { const L = layer(), len = s.r.length, m = Math.hypot(to[0], to[1]), q = to[2] ? 1 : Math.min(1, (len + .5) / m), tx = Math.round(to[0] * q), ty = Math.min(Math.round(to[1] * q), low ? (fist || !isNavy(ch.ct) ? -2 : -1) - S[1] : 99), P = line(S[0], S[1], S[0] + tx, S[1] + ty), upr = Math.abs(ty) >= Math.abs(tx), n = P.length, w = s.r[0].length, half = 1;
    P.forEach(([x, y], i) => { const r = s.r[Math.min(len - 1, Math.round(i * (len - 1) / Math.max(1, n - 1)))]; for (let k = 0; k < w; k++) { const o = k - half, c = far ? dim(r[k]) : r[k]; if (upr) put(L, x + (flip ? -o : o), y, c); else put(L, x, y + (flip === undefined ? o : (tx < 0) === !!flip ? o : -o), c); } });
    if (fist && ch.hd) FIST.forEach((q, j) => [...q].forEach((k, i) => { if (k !== '.') { const c = k === 'o' ? ch.hd[1] : ch.hd[0]; put(L, S[0] + tx + (flip === false ? 1 - i : i - 1), S[1] + ty - 1 + j, far ? dim(c) : c); } }));
    return {L, hand: [S[0] + tx, S[1] + ty]}; }
  const lay = (ch, B, L) => { for (let i = W; i < N - W; i++) if (!L[i] && B[i]) { let k = 0; for (const j of [i - 1, i + 1, i - W, i + W]) if (L[j]) { k = ch.skin.has(L[j]) ? k || 1 : 2; } if (k) B[i] = k === 1 ? ch.cs : ch.ct; } over(B, L); };
  /* a foot: [x, y, kind]: 0 flat, 1 toe down, 2 heel down, 3 kicked back */
  const SHOE = {0: ['xxx.', 'xxxx'], 1: ['xx..', 'xxx.', '.xxx'], 2: ['..xx', 'xxxx', 'xx..'], 3: ['xx', 'xx', 'xx']};
  function leg(ch, S, Kn, F, far) { const L = layer(), [lt, dk] = ch.tr, pts = Kn ? [...line(...S, ...Kn), ...line(...Kn, F[0], F[1] - 1)] : line(...S, F[0], F[1] - 1), c = far ? dk : lt; for (const [x, y] of pts) for (let q = 0; q < 2; q++) put(L, x + q, y, q || far ? c : lt);
    const [a, b] = ch.sh, k = F[2] || 0, s = SHOE[k], hy = s.length; s.forEach((r, j) => [...r].forEach((q, i) => { if (q === 'x') put(L, F[0] + i - 1, F[1] - hy + j, far || j === hy - 1 ? b : a); })); return outline(L); }

  function compose(ch, K, o = {}) {
    const v = K.v || 'S', V = ch.V[v], B = layer(), [bx, by] = K.b || [0, 0], lean = K.lean || 0, sq = Math.max(-2, Math.min(2, K.sq || 0)), [hx, hy] = K.h || [0, 0], side = v === 'S';
    let still = !sq && !lean && !bx && !by;   // nothing moved: the picture as it is
    /* where every row of the body goes */
    const pos = new Map(), mid = V.y0 + Math.floor(V.th * .45); let yy = V.y1 + by; const off = y => bx + Math.round(lean * (V.y1 - y) / Math.max(1, V.th - 1)), dbl = new Map();
    for (let y = V.y1; y >= V.y0; y--) { if (sq > 0 && y <= mid + (sq > 1 ? 1 : 0) && y > mid + (sq > 1 ? 1 : 0) - sq) { pos.set(y, [off(y), yy + 1]); continue; } pos.set(y, [off(y), yy--]); if (sq < 0 && y === mid) { dbl.set(y, -sq); yy += sq; } }
    const up = yy + 1 - V.y0, sh = off(V.y0), gone = y => sq > 0 && y <= mid + (sq > 1 ? 1 : 0) && y > mid + (sq > 1 ? 1 : 0) - sq;   // up = how far the shoulders moved
    const slab = (M, L, dx = 0, dy = 0) => { for (const [y, r] of M) { if (gone(y)) continue; const [a, b] = pos.get(y); for (let q = 0; q <= (dbl.get(y) || 0); q++) for (const [x, c] of r) put(L, x + a + dx, b - q + dy, c); } };
    const at = s => { const [a, b] = pos.get(s.p[1]) || [sh, V.y0 + up]; return [s.p[0] + a, b]; };

    /* tool and hands */
    let tool = null, tAt = null, dots = null; const arms = {}; if (K.tool && o.tool) { const T = K.tool, a = T.a & 15; dots = typeof o.tool === 'function' ? o.tool(T.a % 1 ? T.a : a, T.p || 0, T.s || 0, T) : o.tool[a];
      if (T.gnd) { const k = side ? T.at === 'f' ? 'f' : 'n' : T.at || 'R', s = side ? V.sN : V['s' + k], y0 = T.gnd > 1 ? s.p[1] : at(s)[1], low = T.gnd > 1 ? T.gnd + 1 : Math.max(...dots.map(q => q[1])), v = K[k], dy = Math.min(v[1], -1 - low - y0); if (dy < v[1]) { const L = s.r.length + .5; K = {...K, [k]: [Math.round(dy * Math.min(1, L / Math.hypot(v[0], dy))) > dy ? Math.sign(v[0]) * Math.floor(Math.sqrt(Math.max(0, L * L - dy * dy))) : v[0], dy, ...v.slice(2)]}; } } }
    if (side) { if (K.n) arms.n = arm(ch, V.sN, at(V.sN), K.n, 0, undefined, K.fist, K.low); } else { if (K.L && K.L.length) arms.L = arm(ch, V.sL, at(V.sL), K.L, 0, false, 1, K.low); if (K.R && K.R.length) arms.R = arm(ch, V.sR, at(V.sR), K.R, 0, true, 1, K.low); }
    const farS = side && [at(V.sN)[0] + (K.sf ?? 3), at(V.sN)[1]]; if (side && K.f && !K.two) arms.f = arm(ch, V.sN, farS, K.f, 1, undefined, 0, K.low);
    if (K.tool && o.tool) { const T = K.tool, a = T.a & 15, d = DIR[a], t = dots, g = T.top !== undefined ? [sh + (T.x || 0), V.top + up + hy - T.top + 13] : T.at === 'f' ? arms.f.hand : (side ? arms.n : arms[T.at || 'R']).hand; tAt = g;
      if (K.two) { const h2 = [g[0] + Math.round(d[0] * K.two), g[1] + Math.round(d[1] * K.two)]; if (side) arms.f = arm(ch, V.sN, farS, [h2[0] - farS[0], h2[1] - farS[1]], 1); else { const s = at(V.sL); arms.L = arm(ch, V.sL, s, [h2[0] - s[0], h2[1] - s[1]], 0, false, 1); } }
      tool = layer(); for (const [x, y, c, s] of t) if (!s) put(tool, g[0] + x, g[1] + y, c); tool = outline(tool); for (const [x, y, c, s] of t) if (s && !tool[I(g[0] + x, g[1] + y)]) put(tool, g[0] + x, g[1] + y, c); }

    const cut = (x, y) => !side && y > V.clip[2] && (arms.L && x < V.clip[0] || arms.R && x > V.clip[1]);
    /* legs */
    const LG = layer(); if (side && (K.nf || K.ff)) { const x = V.lx + bx, hY = V.hip + by - 1, a = K.ff || [1, 0], b = K.nf || [-2, 0]; over(LG, leg(ch, [x + 1, hY], K.fk && [x + K.fk[0], V.hip + by + K.fk[1]], [a[0] + V.lx, a[1], a[2]], 1)); over(LG, leg(ch, [x - 2, hY], K.nk && [x + K.nk[0], V.hip + by + K.nk[1]], [b[0] + V.lx, b[1], b[2]], 0)); }
    else { const mv = [K.lL || [0, 0], K.lR || [0, 0]]; for (const [x, y, c, s] of V.legs) { if (y <= V.hip + 1 && cut(x, y)) continue; const [dx, dy] = mv[s]; put(LG, x + dx, y + dy, c); if (y === V.hip) for (let q = 1; q <= Math.max(0, dy - by); q++) put(LG, x + dx, y + dy - q, c); }
      if (K.run && lum(ch.tr[0]) < 60) { const c = LG.slice(); for (let i = W; i < N - W; i++) if (c[i] && isNavy(c[i]) && c[i - 1] && c[i + 1] && c[i + W] && (c[i - W] || i < W * (OY + V.hip + by + 1))) LG[i] = ch.tr[1]; } }

    /* body */
    const TL = layer(), hemL = layer(); slab(side && arms.n ? V.under : arms.L || arms.R ? new Map([...V.rows].map(([y, r]) => [y, r.filter(q => !cut(q[0], y))])) : V.rows, TL);
    for (const [x, y, c, e] of V.ext) if (!gone(y)) for (let q = 1; q <= (still && !hx && !hy ? e : 2); q++) { const [a, b] = pos.get(y), z = I(x + a, b - q - (dbl.get(y) || 0)); if (!TL[z]) TL[z] = c; }
    if (!still || arms.n || arms.L || arms.R) { const t = close(TL), hem = (V.y1 + by + OY + 1) * W; for (let i = 0; i < N; i++) if (t[i] && !TL[i]) (i >= hem ? hemL : TL)[i] = t[i]; const u = TL.slice(); for (let i = W + 1; i < hem; i++) if (u[i] && isNavy(u[i]) && Math.abs(i % W - OX - sh) > 4) { let k = 0; for (const j of [-1, 1, -W, W, -W - 1, -W + 1, W - 1, W + 1]) if (u[i + j] && !isNavy(u[i + j])) k = 1; if (!k) TL[i] = 0; } }

    /* head: rides on the shoulders, at most a dot of its own. Loose hair and bells come one picture late */
    const HL = layer(), AL = layer(), dx = sh + hx, dy = up + hy, cr = ch.C.nocr ? 0 : K.cr || 0;
    for (const [x, y, c] of V.head) { let k = c; if (K.eye && V.shut.has(x + ',' + y)) k = V.shut.get(x + ',' + y); if (cr < 0 && y === V.crown) continue; const u = y < V.crown ? (cr < 0 ? 1 : -cr) : 0; put(HL, x + dx, y + dy + u, k); if (cr > 0 && y === V.crown) for (let q = 1; q <= cr; q++) put(HL, x + dx, y + dy - q, k); }
    const ac = K.ac ? [Math.max(-1, Math.min(1, K.ac[0])), Math.max(-1, Math.min(1, K.ac[1]))] : [0, 0]; for (let q = ch.C.loose || !(ac[0] || ac[1]) ? 1 : 0; q <= 1; q++) for (const [x, y, c] of V.acc) if (q || !isNavy(c)) put(AL, x + dx + ac[0] * q, y + dy + ac[1] * q, c);

    /* a shield, a bag, a rod: hangs from its hand (or the shoulder) and follows a picture late */
    let PL = null; if (V.prop.length) { PL = layer(); const k = ch.C[v].ph, s = k && V['s' + k], A = k && !tool && arms[k]; let px = sh, py = up; if (A) { px = A.hand[0] - s.p[0] - (k === 'L' ? -1 : 1); py = A.hand[1] - s.p[1] - s.r.length + 2; } else if (k && K[k + 's']) { px += K[k + 's'][0]; py += K[k + 's'][1]; } if (ac[1] && !(still && !K.run)) py -= ac[1]; const low = Math.max(...V.prop.map(p => p[1] + (isNavy(p[2]) ? 0 : 1))); py = Math.min(py, Math.max(0, -1 - low)); for (const [x, y, c] of V.prop) put(PL, x + px, y + py, c); }

    /* put together, back to front */
    const bodyArms = L => { if (side) return; for (const k of ['L', 'R']) if (!arms[k]) { const s = K[k + 's']; if (!s) slab(V.arms[k], L); else { const l = layer(), [ax, ay] = s; for (const [y, r] of V.arms[k]) { if (gone(y)) continue; const [a, b] = pos.get(y), ys = [...V.arms[k].keys()], top = Math.min(...ys); if (ay < 0 && y < top - ay) continue; for (const [x, c] of r) { const nx = x + a + (y - top > 1 ? ax : 0); put(l, nx, b + ay, c); if (ay > 0 && y === top) for (let q = 0; q < ay; q++) put(l, nx, b + q, c); } } over(L, l); } } };
    const ord = (K.ord || (side ? 'far legs body head tool near' : v === 'B' ? 'legs body arms head' : 'legs body arms head tool')).split(' ');
    for (const k of ord) { if (k === 'legs') { over(B, hemL); over(B, LG); } if (k === 'body') { over(B, TL); bodyArms(B); } if (k === 'head') { over(B, AL); over(B, HL); }
      if (k === 'tool' && tool) over(B, tool); if (k === 'far' && arms.f) lay(ch, B, arms.f.L); if (k === 'near' && arms.n) lay(ch, B, arms.n.L); if (k === 'arms') { for (const a of ['L', 'R']) if (arms[a]) lay(ch, B, arms[a].L); if (PL && !tool && ch.C[v].ph && arms[ch.C[v].ph]) { over(B, PL); PL = null; } } if (PL && k === 'body' && !(!tool && ch.C[v].ph && arms[ch.C[v].ph])) { if (ch.C[v].pb) { const b2 = PL.slice(); over(b2, B); B.set(b2); } else over(B, PL); } }
    const moved = !still || hx || hy || cr || K.n || K.f || K.L || K.R || K.Ls || K.Rs || K.nf || K.ff || K.lL || K.lR || ac[0] || ac[1]; let out = moved ? close(B, tool) : B; const nt = i => !tool || !(tool[i - 1] || tool[i + 1] || tool[i - W] || tool[i + W]); if (moved) { const q = out.slice(); for (let i = W; i < N - W; i++) if (!q[i] && q[i - 1] && q[i + 1] && q[i - W] && q[i + W] && nt(i)) out[i] = NV;
      for (let i = W * (OY + V.y0 + up - 4); i < N - W; i++) if (!q[i] && out[i] !== NV) { /* open to one side: no little hole (nearly always; saves a lot) */ if (!(q[i + 1] || q[i + 2] || q[i + 3] || q[i + 4]) || !(q[i - 1] || q[i - 2] || q[i - 3] || q[i - 4])) continue; const s = [i], z = new Set(s); while (s.length && z.size < 5) { const p = s.pop(); for (const d of [-1, 1, -W, W]) if (!q[p + d] && !z.has(p + d)) { z.add(p + d); s.push(p + d); } } if (z.size < 5 && [...z].every(nt)) for (const p of z) out[p] = NV; }
      /* one dot of old outline hanging under a lifted foot */ for (let y = 0; y > -3; y--) for (let x = 1 - OX; x < W - OX - 1; x++) { const i = I(x, y); if (out[i] && isNavy(out[i]) && !out[i - 1] && !out[i + 1] && !out[i + W] && isNavy(out[i - W]) && !(tool && tool[i])) out[i] = 0; }
      /* crumbs of outline beside the feet */ for (let y = -5; y < 1; y++) for (let x = 1 - OX; x < W - OX - 6; x++) { const a = I(x, y); if (!out[a] || out[a - 1]) continue; let n = 0; while (n < 5 && out[a + n] && isNavy(out[a + n])) n++; if (n > 4 || out[a + n]) continue; let free = true; for (let q = -1; q <= n && free; q++) if (out[a + q - W] || y < 0 && out[a + q + W]) free = false; if (free) for (let q = 0; q < n; q++) out[a + q] = 0; } }
    if (o.flash) for (let i = 0; i < N; i++) if (out[i]) out[i] = 0xffffff | ON;
    out.meta = {head: [hx, hy], sh, up, tool: tAt, arms, tl: tool}; return out; }

  const DIR = Array.from({length: 16}, (_, i) => [Math.cos(i * Math.PI / 8), Math.sin(i * Math.PI / 8)]);
  return {W, H, OX, OY, N, ON, NAVY, pic, build, compose, layer, put, over, outline, close, line, DIR, I, inb, hex, lum, isNavy};
})();
/* THE CUTTER: finds where to take a character's picture apart by itself, from the place of the eyes, the hands and the outline. Used for everybody who has no hand-written cut. Rest pose is the original whatever it decides; only moving pictures depend on it */
const AUTO = (R) => { const lum = R.lum, rgb = c => [c >> 16 & 255, c >> 8 & 255, c & 255], navy = c => !c || R.isNavy(c) || lum(c) < 14, hx = c => (c & 0xffffff).toString(16).padStart(6, '0'), dim = (c, k) => { const [r, g, b] = rgb(c); return (r * k << 16 | g * k << 8 | b * k + 6) | R.ON; };
  const skin = c => { const [r, g, b] = rgb(c); return r > 90 && r > g * 1.12 && g > b * .95 && r - b > 40 && r - g < 110 && g > 60; }, top = (list, not) => { const m = new Map(); for (const c of list) if (c && !not(c)) m.set(c, (m.get(c) || 0) + 1); return [...m].sort((a, b) => b[1] - a[1]).map(q => q[0]); };
  /* the eyes, for somebody whose eyes are not in assets/final/eyes.json: short dark runs with light skin on both sides (the game's makeDir looks for them the same way) */
  const guess = P => { const at = (x, y) => x < 0 || x >= P.w ? 0 : P.px[y * P.w + x], L = c => c ? lum(c) : 0, m = new Map(); let first = -1; for (let y = Math.floor(P.h * .3); y < Math.floor(P.h * .58); y++) for (let x = 1; x < P.w; x++) if (at(x, y) && L(at(x, y)) < 70 && at(x - 1, y) && L(at(x - 1, y)) > 110) { let e = x; while (e < P.w && at(e, y) && L(at(e, y)) < 70) e++; if (e - x <= 2 && at(e, y) && L(at(e, y)) > 110 && (skin(at(x - 1, y)) || skin(at(e, y)))) { const k = x + ',' + (e - x); if (!m.has(k)) m.set(k, []); m.get(k).push(y); } }
    const o = []; for (const [k, ys] of m) { const [x, w] = k.split(',').map(Number); let a = ys[0], n = 1; for (let i = 1; i <= ys.length; i++) if (ys[i] === a + n) n++; else { if (n >= 2 && n <= 4) o.push([x, a, w, n]); a = ys[i]; n = 1; } } return o; };
  /* an ear or a lock of hair can look like an eye: two that match, six dots apart; from the side the foremost at the same height */
  const two = L => { let b = null, s = 9; for (const p of L) for (const q of L) if (q[0] > p[0] && q[1] === p[1] && q[2] === p[2] && q[3] === p[3]) { const k = Math.abs(q[0] - p[0] - 6); if (k < s) { s = k; b = [p, q]; } } return s < 3 ? b : L.slice(0, 2); }, one = (L, f) => { const M = f ? L.filter(e => Math.abs(e[1] - f[1]) < 2) : L; return (M.length ? M : L).slice().sort((a, b) => b[0] - a[0]).slice(0, 1); };
  return (id, name, D, eyes, o = {}) => { const C = {id, name, auto: 1, ...o.top}, sk = [], isSk = o.isSkin ? c => o.isSkin.includes(hx(c)) : skin; let lh = 0, Fh = 0, chinF = 0, cloth = [], rowC = {};
    for (const v of ['F', 'S', 'B']) { const P = R.pic(D[v]), h = P.h, at = (x, y) => x < 0 || y < 0 || x >= P.w || y >= h ? 0 : P.px[y * P.w + x], foot = [], oo = (o.v && o.v[v]) || {}; for (let x = 0; x < P.w; x++) if (at(x, h - 1) || at(x, h - 2)) foot.push(x); const cx = Math.round((foot[0] + foot[foot.length - 1]) / 2);
      if (v === 'F') { for (let y = h - 1; y > h - 7; y--) { if (navy(at(cx, y)) && navy(at(cx + 1, y))) lh++; else break; } lh = o.lh || Math.max(3, Math.min(4, lh)); Fh = h; }
      const E = (eyes && eyes[v]) || oo.eyes || (v === 'B' ? [] : v === 'F' ? two(guess(P)) : one(guess(P), C.F && C.F.eyes[0])), chin = oo.chin || (E.length ? E[0][1] + E[0][3] + 3 : v === 'B' ? chinF + h - Fh : Math.round(h * .47) + 4), hip = oo.hip || h - lh; if (v === 'F') chinF = chin;
      const c = C[v] = {cx, legc: cx, split: cx, hip, eyes: E, crown: o.crown, prop: oo.prop, ph: oo.ph, pb: oo.pb, mid: oo.mid, head: oo.head || [[0, cx - 8, chin - 2], [cx - 7, cx - 6, chin - 1], [cx - 5, cx + 6, chin], [cx + 7, P.w, chin - (v === 'S' ? 0 : 1)]]};
      if (v === 'F') { const m = new Map(); for (let y = chin + 3; y < hip; y++) { const q = []; for (let x = cx - 4; x <= cx + 5; x++) { const p = at(x, y); if (p && !navy(p) && !isSk(p)) { q.push(p); m.set(p, (m.get(p) || 0) + 1); } } if (q.length) rowC[hip - y] = top(q, () => 0)[0]; } cloth = [...m].filter(q => q[1] > 2).map(q => q[0]); }
      if (v !== 'S') { let l = 99, r = -1; for (let y = chin + 4; y < hip - 1; y++) for (let x = 0; x < P.w; x++) if (at(x, y)) { l = Math.min(l, x); r = Math.max(r, x); } const a0 = Math.min(cx - 3, l + 4), a1 = Math.max(cx + 3, r - 4); let y1 = 0; for (let y = chin + 5; y < hip; y++) for (let x = 0; x < P.w; x++) if ((x <= a0 || x >= a1) && isSk(at(x, y))) { y1 = y; sk.push(at(x, y)); } y1 = Math.max(chin + 6, Math.min(hip - 1, y1 || hip - 2)); c.arms = oo.arms || [a0, a1, chin + 4, y1, chin + 3]; }
      else { const H = []; for (let y = chin + 5; y <= (oo.last || hip); y++) for (let x = cx - 5; x <= cx + 5; x++) if (isSk(at(x, y))) { H.push([x, y]); sk.push(at(x, y)); } const mx = H.length ? Math.round(H.reduce((a, q) => a + q[0], 0) / H.length) : cx, my = H.length ? Math.max(...H.map(q => q[1])) : hip - 2, x0 = oo.x0 ?? mx - 1; c.sleeve = oo.sleeve || [chin + 3, Math.min(oo.last || hip, Math.max(chin + 8, my)), x0, x0];
        c.paint = []; for (let y = chin + 4; y < hip; y++) { const z = []; for (let x = x0 - 2; x <= x0 + 4; x++) z.push([x, at(x, y)]); const ok = p => p && !navy(p) && !isSk(p), cl = z.map(q => q[1]).filter(ok), m = cl.length ? cl.map(lum).sort((a, b) => a - b)[cl.length >> 1] : 0, good = p => ok(p) && (o.dark || lum(p) > m * .6) && cloth.some(q => { const a = rgb(p), b = rgb(q); return Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]) < 40; }), inside = x => { let l = 0, r = 0; for (let q = 0; q < x; q++) if (at(q, y)) l = 1; for (let q = x + 1; q < P.w; q++) if (at(q, y)) r = 1; return l && r && at(x - 1, y) && at(x + 1, y); };
          for (const [x, p] of z) if (!good(p) && p && inside(x) && !(o.near && ok(p))) { let s = 0; for (let d = 1; d < 8 && !s; d++) for (const X of [x + d, x - d]) if (!s && good(at(X, y))) s = at(X, y); if (o.plain && lum(s) > 90) s = 0; if (!s && o.near) for (let d = 1; d < 9 && !s; d++) for (const X of [x - d, x + d]) if (!s && ok(at(X, y)) && (!o.not || !o.not.includes(hx(at(X, y))))) s = at(X, y); if (!s) s = o.plain ? (parseInt(o.plain, 16) | R.ON) : rowC[hip - y] || rowC[hip - y + 1] || cloth[0]; if (s) c.paint.push([x, y, s]); } } } }
    const P = R.pic(D.F), at = (x, y) => P.px[y * P.w + x] || 0, c = C.F, sl = []; for (let y = c.arms[2]; y < c.arms[3] - 1; y++) for (let x = 0; x < P.w; x++) if (x <= c.arms[0] || x >= c.arms[1]) sl.push(at(x, y));
    const sc = top(sl, q => navy(q) || isSk(q))[0] || 0x333344 | R.ON; C.ct = o.ct || hx(dim(sc, lum(sc) < 50 ? .3 : .5)); C.skin = [...new Set(sk.map(hx))]; const hd = top(sk, () => 0).slice(0, 4).sort((a, b) => lum(b) - lum(a)); C.hand = o.hand || (hd.length ? [hx(hd[0]), hx(hd[1] || dim(hd[0], .75))] : [hx(sc), hx(dim(sc, .7))]); C.cs = hx(dim(parseInt(C.hand[0], 16), .5));
    const leg = [], shoe = []; for (let x = 0; x < P.w; x++) { leg.push(at(x, c.hip + 1)); shoe.push(at(x, P.h - 2), at(x, P.h - 3)); } const lg = top(leg, navy), so = top(shoe, navy); C.legs = o.legs || (lg.length && leg.filter(q => !navy(q)).length > 3 ? [hx(lg[0]), hx(dim(lg[0], .6))] : ['1c2250', '0d1138']); C.shoes = o.shoes || (so.length ? [hx(so[0]), hx(so[1] || dim(so[0], .65))] : ['0a0d30', '060824']); return C; }; };
/* where each character's own picture is taken apart. head = [first column, last column, last row]; arms = [left arm up to column, right arm from column, first row, last row, sleeve starts]; hip = first row of the legs; sleeve = the near arm in the side view; under = the cloth behind that arm */
const CHARS = [
 {id:"beanie",name:"Blue beanie",ct:"373654",cs:"6f5053",skin:["fcd9b5","ef9f8b","f5d3b0","f5af97","dfc2a3","fbc8a6","d4bead"],hand:["fcd9b5","ef9f8b"],F:{cx:10,head:[[0,1,16],[2,3,17],[4,5,17],[6,8,19],[9,16,18],[17,19,18],[20,21,16]],arms:[5,17,22,26,21],hip:27,split:10},S:{cx:10,legc:10,head:[[0,2,15],[3,5,18],[6,8,17],[9,9,18],[10,18,19],[19,21,18]],hip:28,split:10,sleeve:[21,29,9,9],under:[[22,3,"iiiiiiiiiigmf#"],[23,5,"iiiiiiiiimf#"],[24,5,"hiiiiiiioFf#"],[25,6,"iiiiiiiiiEf#"],[26,6,"hiiiiiiiiEf#"],[27,6,"fffffffff##"]]},B:{cx:10,head:[[0,21,18]],arms:[4,17,22,27,22],hip:28,split:10},legs:["1c2250","0d1138"],shoes:["0a0d30","060824"],pal:{i:"75808d",m:"9ea6b1",o:"eff8fc",E:"51566e",h:"6d7389",f:"29294a",F:"5c6179",g:"373654"}},
 {id:"gus",name:"Gus, bearded",ct:"01032e",cs:"01032e",skin:["fcc8a3","e79279","b26659"],hand:["fcc8a3","e79279"],legs:["33527a","263262"],shoes:["875338","603832"],F:{cx:9,head:[[0,4,20],[5,6,21],[7,7,22],[8,8,23],[9,13,23],[14,14,22],[15,19,20]],eyes:[[8,14,2,2],[14,14,2,2]],arms:[4,16,24,29,23],hip:30,split:10},S:{cx:10,legc:10,head:[[0,5,19],[6,8,19],[9,11,20],[12,12,22],[13,13,22],[14,19,23]],eyes:[[15,14,2,2]],hip:30,split:11,sleeve:[23,29,9,9],under:[[23,8,"figif"],[24,8,"ecece"],[25,8,"fgigf"],[26,8,"ecece"],[27,8,"nnnnnn"],[28,8,"noooon"],[29,9,"nooo"]]},B:{cx:10,head:[[0,20,19]],arms:[4,16,24,29,23],hip:30,split:10},pal:{i:"d43439",c:"9c2031",e:"601b25",o:"33527a",f:"8f1f30",g:"d02f35",n:"263262"}},
 {id:"wren",name:"Wren, pigtails",ct:"a75054",cs:"a75054",skin:["a75054","fa9f8c","fecfa4","f99885","fdcb9f"],hand:["fdcb9f","f99885"],legs:["fdcb9f","f99885"],shoes:["f63a45","c01b3d"],F:{cx:15,head:[[0,29,16],[9,22,17]],acc:[[0,2,5,12],[24,2,29,12]],eyes:[[14,12,2,3],[20,12,2,3]],arms:[9,21,21,26,20,25],hip:28,split:15},S:{cx:12,legc:12,head:[[0,22,17],[13,20,18]],acc:[[0,2,5,13]],eyes:[[16,13,2,3]],hip:29,split:12,sleeve:[21,27,9,9],under:[[22,8,"llkll"],[23,8,"lmmmm"],[24,8,"lmmmm"],[25,7,"llmmmm"],[26,7,"llmmmm"],[27,7,"llmmmm"],[28,7,"lllllllmmm"]]},B:{cx:15,head:[[0,29,17]],acc:[[0,2,5,12],[24,2,29,12]],arms:[9,20,21,26,20,25],hip:28,split:15},pal:{l:"2488a0",m:"2db7b6",k:"1888a2"}},
 {id:"farmer",name:"Straw hat",ct:"461d2e",cs:"734a5c",skin:["734a5c","f19d88","fdd1ab","efad95","d39c90","dec3aa","410337","fdddb8"],hand:["fdd1ab","f19d88"],F:{cx:11,head:[[0,24,18],[7,17,19]],arms:[6,18,22,27,21],hip:29,split:11},S:{cx:13,legc:13,head:[[0,24,18],[13,20,19]],hip:29,split:13,sleeve:[21,27,12,12],under:[[24,12,"ggg"],[25,11,"nnnn"],[26,11,"nnnn"],[27,11,"nnnn"],[28,11,"HHHH"]]},B:{cx:13,head:[[0,26,19]],arms:[7,18,24,28,22],hip:30,split:13},legs:["1c2250","0d1138"],shoes:["0a0d30","060824"],pal:{H:"232f66",g:"d14249",n:"4c83bc"}},
 {id:"mafia",name:"Top hat",ct:"010132",cs:"734a5e",skin:["734a5e","e48d7d","f09a8a","fdd1af","fca59e","f4bea3","e0c1b0"],hand:["fdd1af","f09a8a"],F:{cx:11,head:[[0,24,21],[7,20,22],[9,16,23]],arms:[7,18,26,32,24],hip:35,split:11},S:{cx:10,legc:10,head:[[0,18,21],[11,15,22]],hip:34,split:10,sleeve:[24,31,9,9],under:[[26,11,"n"],[27,11,"n"],[28,11,"nn"],[29,12,"n"],[30,7,"nn  nn"],[31,8,"nnnnn"],[32,9,"nnn"]]},B:{cx:11,head:[[0,23,22]],arms:[6,17,27,32,25],hip:35,split:11},legs:["1c2250","0d1138"],shoes:["0a0d30","060824"],pal:{n:"29283d"}},
 {id:"jester",name:"Jester",loose:1,nocr:1,ct:"010130",cs:"734a5e",skin:["734a5e","e6937c","f09c8b","fdd1af","e1989f"],hand:["fdd1af","f09c8b"],F:{cx:14,head:[[0,30,17],[6,22,18],[8,21,20]],acc:[[2,11,5,15],[25,11,29,15]],arms:[9,21,23,29,23],hip:31,split:14},S:{cx:10,legc:10,head:[[0,18,18],[8,17,19],[12,16,20]],hip:31,split:10,sleeve:[23,28,8,8],under:[[24,7,"wFuur"],[25,7,"Fuuuu"],[26,7,"Fuuuu"],[27,7,"wFuuu"],[28,7,"wFuuvv"],[29,7,"oqxx"],[30,8,"wwwww"]]},B:{cx:15,head:[[0,30,19]],arms:[9,21,24,29,23],hip:31,split:15},legs:["1c2250","0d1138"],shoes:["0a0d30","060824"],pal:{o:"182d34",q:"347f61",r:"5c2f78",v:"6b3287",u:"9349ad",w:"431a5d",F:"61298b",x:"6ac054"}},
 {id:"raincoat",name:"Cat raincoat",ct:"c36b26",cs:"734c1a",skin:["fcd1aa","f2a092","f3bfa8","ec9585","faecce"],hand:["fcd1aa","f2a092"],F:{crown:6,cx:11,head:[[0,22,18],[4,18,19],[5,17,20]],arms:[6,17,23,27,22],hip:30,split:11},S:{crown:7,cx:10,legc:10,head:[[0,19,19],[13,18,20]],hip:31,split:10,sleeve:[22,28,7,7],under:[[24,10,"ll"],[25,10,"l"],[26,10,"l"],[27,6,"cllll"],[28,6,"cllll"],[29,6,"cllll"]]},B:{crown:6,cx:12,head:[[0,23,19]],arms:[6,17,23,28,22],hip:30,split:12},legs:["1c2250","0d1138"],shoes:["0a0d30","060824"],pal:{l:"fdd531",c:"e9992b"}},
 {id:"curly",name:"Purple jumper",ct:"3d1b5e",cs:"4b232b",skin:["4b232b","a6634f","7a373d","7c4640","934f45"],hand:["a6634f","7a373d"],F:{cx:10,head:[[0,3,16],[4,18,18],[19,21,16]],arms:[5,17,22,28,21],hip:29,split:10},S:{cx:11,legc:11,head:[[0,20,18],[12,18,19]],hip:29,split:11,sleeve:[21,27,9,10],under:[[24,8,"ihhhhh"],[25,8,"ihhhhh"],[26,7,"hhhhhhhh"],[27,8,"mqnqnq"],[28,9,"gggg"]]},B:{cx:11,head:[[0,21,19]],arms:[5,16,23,29,22],hip:30,split:11},legs:["1c2250","0d1138"],shoes:["0a0d30","060824"],pal:{i:"562283",m:"7a42a5",q:"6f399c",h:"864dae",g:"3d1b5e",n:"4d1e79"}}
];
/* Hands the cutter cannot guess by colour: gloves, mittens, bare bone */
const FIXC = {barkeep: {near: 1, isSkin: ['fcc69f', 'fcc69c', 'e68d71', 'fac298', 'fdc7a1', 'ea9478']}, finn: {shoes: ['925638', '633a27'], near: 1, isSkin: ['f8b885', 'f9bc8b', 'fcc69c', 'fcc69f', 'e08e69', 'e79a72', 'de8862']}, batman: {isSkin: [], hand: ['3d4051', '262836'], plain: '1a1924'}, santa: {isSkin: ['23222c', '33333f'], hand: ['33333f', '23222c'], plain: 'a81a30'}, postman: {noeyes: 1 /* the cap hides them */, isSkin: ['7c7e91', 'b5c0bc'], hand: ['b5c0bc', '7c7e91']}, stag: {isSkin: [], hand: ['c1d7e3', '99a9bb'], v: {F: {mid: 10.5, ph: 'R', prop: [[20, 16, 21], [21, 15, 22], [22, 15, 22], [23, 14, 23], [24, 14, 23], [25, 14, 23], [26, 14, 23], [27, 14, 22], [28, 16, 21], [29, 15, 20]]}, B: {mid: 12.5, ph: 'L', prop: [[20, 2, 2], [21, 1, 4], [22, 1, 4], [23, 0, 3], [24, 0, 3], [25, 0, 3], [26, 0, 4], [27, 1, 5], [28, 2, 6], [29, 3, 7]]}}}, ruth: {legs: ['3d3d45', '2a2a31'], shoes: ['844428', '5a2e1e'], v: {F: {ph: 'L', prop: [[27, 6, 7], [28, 2, 7], [29, 1, 8], [30, 1, 8], [31, 1, 8], [32, 1, 8], [33, 1, 8]]}, B: {ph: 'R', prop: [[28, 18, 22], [29, 18, 22], [30, 18, 22], [31, 17, 22], [32, 17, 22], [33, 17, 22]]}}}, edna: {shoes: ['2f3b6e', '1e264c'], isSkin: ['f5a090', 'fdd2ab'], hand: ['fdd2ab', 'f5a090'], v: {F: {ph: 'L', prop: [[22, 2, 3], [23, 1, 3], [24, 1, 3], [25, 1, 7], [26, 1, 7], [27, 1, 7], [28, 2, 7]]}, B: {ph: 'R', prop: [[22, 23, 24], [23, 24, 25], [24, 23, 25], [25, 22, 25], [26, 22, 25], [27, 22, 25], [28, 20, 24]]}}}, fisher: {shoes: ['347f61', '24594a'], v: {F: {pb: 1, prop: [[16, 1, 3], [17, 0, 3], [18, 0, 4], [19, 1, 5], [20, 1, 5], [21, 2, 4], [22, 3, 4]]}, S: {pb: 1, prop: [[16, 1, 1], [17, 0, 2], [18, 0, 3], [19, 0, 4], [20, 1, 5], [21, 1, 5], [22, 2, 5], [23, 2, 5], [24, 3, 5], [25, 4, 5], [26, 4, 5], [27, 3, 5], [28, 3, 5], [29, 4, 4]]}}}, dad: {legs: ['925840', '6a3d2b'], shoes: ['dfe2e8', 'a3a7b3'], v: {F: {eyes: [[8, 12, 2, 3], [14, 12, 2, 3]]}, S: {last: 27, eyes: [[14, 12, 2, 3]]}}}, bape: {shoes: ['0a0d30', '060824']}, golf: {legs: ['e1c399', 'a58d6c'], shoes: ['f7f7f7', 'b9bcc8']}, agent: {legs: ['2a7f78', '1b5653'], shoes: ['8a4a34', '5e3125']}, odette: {legs: ['107a82', '0c535c'], shoes: ['d08e3a', '94512d']}, jory: {shoes: ['6f3d28', '4a2a1e']}, saffi: {shoes: ['fdcca8', 'c98f76']}, nell: {v: {B: {arms: [-9, 21, 22, 25, 21]}}, shoes: ['78392b', '4f271f']}, dale: {shoes: ['915136', '643425']}, hank: {shoes: ['582e29', '3e2120']}};
const EYES_OF = {"beanie":{"F":[[10,13,2,3],[16,13,2,3]],"S":[[16,13,2,3]]},"farmer":{"F":[[11,13,2,3],[17,13,2,3]],"S":[[17,13,2,3]]},"mafia":{"F":[[11,17,2,3],[17,17,2,3]],"S":[[13,16,2,3]]},"jester":{"F":[[13,14,2,3],[20,14,2,3]],"S":[[13,14,2,3]]},"raincoat":{"F":[[9,13,2,3],[15,13,2,3]],"S":[[14,14,2,3]]},"curly":{"F":[[10,12,2,3],[16,12,2,3]],"S":[[15,12,2,3]]},"alfa":{"F":[],"S":[]},"bape":{"F":[[11,13,2,3],[16,13,2,3]],"S":[[17,13,1,3]]},"batman":{"F":[],"S":[]},"brownhair":{"F":[[10,12,2,3],[16,12,2,3]],"S":[[16,14,2,3]]},"detective":{"F":[[11,15,2,3],[17,15,2,3]],"S":[[17,16,2,3]]},"doctor":{"F":[[9,13,2,3],[15,13,2,3]],"S":[[15,13,2,3]]},"ferrari":{"F":[[11,12,2,3],[17,12,2,3]],"S":[[17,12,1,3]]},"fisher":{"F":[],"S":[]},"golf":{"F":[],"S":[]},"matias":{"F":[],"S":[]},"pinkbob":{"F":[[11,12,2,3],[16,12,2,3]],"S":[]},"ponytail":{"F":[[15,14,2,3],[21,14,2,3]],"S":[[20,13,2,3]]},"redcap":{"F":[[9,12,2,3],[15,12,2,3]],"S":[[15,13,2,3]]},"stag":{"F":[],"S":[]}};
/* THE MOVES: keyed by hand once, played by everybody.
   ms = how long a picture is held. v = which side of the person: S side (right; left is its mirror), F front, B back. b = body (across, down), lean = shoulders ahead of the hips, sq = rows squashed out of the body (minus = stretched), h = the head on the shoulders (never more than a dot).
   side: n / f = where the near and the far hand point from the shoulder; nf / ff = near and far foot [across, height, 1 toe down, 2 heel down, 3 kicked back], nk / fk = knees. Front and back: L / R = where an arm points (a third number: it may stretch), Ls / Rs = slide that arm, lL / lR = slide that leg.
   No entry = the person's own dots. cr = hat, eye 1 = shut, ac = loose hair, tool.a = which of 16 angles (0 right, 4 down, 8 left, 12 up), tool.at = the hand, tool.top = held over the head, that far above the hat; two = the other hand on the handle. ev = something happens (puff, hit, loose) */
const MOVES = (() => {
  const S = 'S', F = 'F', B = 'B', M = {}, neg = a => a && [-a[0], ...a.slice(1)], mir = K => ({...K, b: neg(K.b), lL: neg(K.lR), lR: neg(K.lL), Ls: neg(K.Rs), Rs: neg(K.Ls)});
  M.idleF = {v: F, k: [{ms: 560}, {ms: 920, sq: -1}, {ms: 420}, {ms: 90, eye: 1}, {ms: 90}, {ms: 520}, {ms: 920, sq: -1}, {ms: 480}, {ms: 560}, {ms: 920, sq: -1}, {ms: 300}, {ms: 80, sq: 1, eye: 1}, {ms: 620, v: S, look: 1}, {ms: 80, sq: 1, eye: 1}, {ms: 300}]};
  M.idleS = {v: S, k: [{ms: 560}, {ms: 920, sq: -1}, {ms: 420}, {ms: 90, eye: 1}, {ms: 610}, {ms: 920, sq: -1}, {ms: 700}]};
  M.idleB = {v: B, k: [{ms: 560}, {ms: 920, sq: -1}, {ms: 1100}, {ms: 920, sq: -1}, {ms: 700}]};
  /* running: px = how far the ground goes by in one picture (the picture follows the ground, so a foot never slides) */
  M.runS = {v: S, step: 70, px: 5, k: [
    {b: [0, 0], lean: 2, ff: [6, -1, 2], nf: [-7, -2, 1], nk: [-3, 1], n: [5, 4], f: [-4, 5]},
    {b: [0, 1], lean: 2, sq: 1, ff: [2, 0, 0], nf: [-7, -4, 3], nk: [-2, 1], n: [3, 6], f: [-2, 6], cr: 1, ev: 'puff', ac: [0, -1]},
    {b: [0, -2], lean: 2, h: [0, 1], ff: [-2, 0, 1], nf: [1, -4, 0], nk: [2, 1], n: [-1, 7], ac: [0, 1]},
    {b: [0, 0], lean: 2, nf: [5, -1, 2], ff: [-6, -2, 1], fk: [-2, 1], n: [-5, 4], f: [6, 3], ac: [-1, 1]},
    {b: [0, 1], lean: 2, sq: 1, nf: [1, 0, 0], ff: [-6, -4, 3], fk: [-1, 1], n: [-4, 5], f: [5, 4], cr: 1, ev: 'puff', ac: [0, -1]},
    {b: [0, -2], lean: 2, h: [0, 1], nf: [-3, 0, 1], ff: [2, -4, 0], fk: [3, 1], n: [0, 7], ac: [0, 1]}]};
  const half = [
    {b: [-1, 1], sq: 1, lR: [0, -2], Ls: [0, -2], Rs: [0, 1], cr: 1, ev: 'puff', ac: [0, -1]},
    {b: [-1, -1], h: [0, 1], lR: [0, -3], Ls: [0, -1], Rs: [0, 0], ac: [0, 1]},
    {b: [0, -2], h: [0, 1], lL: [0, 0], lR: [0, -1], Ls: [0, 1], Rs: [0, 0], ac: [0, 1]}], ud = v => [...half, ...half.map(mir)].map(K => ({...K, v, run: 1}));
  M.runF = {v: F, step: 70, px: 5, k: ud(F)}; M.runB = {v: B, step: 70, px: 5, k: ud(B)};

  /* THE PICKAXE. It lands after 312 thousandths of a second, as the game's own swing always did (SW * HIT_AT in mine.js) */
  const up = 'legs tool arms body head', wind = 'legs body tool arms head', front = 'legs body head tool arms', behind = 'tool arms legs body head';
  M.pickS = {v: S, tool: 'pick', k: [
    {ms: 50, sq: 1, b: [0, 1], n: [5, 5], tool: {a: 0}, two: 4, cr: 1},
    {ms: 62, v: F, run: 1, sq: -1, lean: -1, L: [-3, -9, 1], R: [-10, -2, 1], tool: {a: 12, at: 'L'}, ord: wind, cr: -1},
    {ms: 150, v: F, run: 1, sq: -1, lean: -2, b: [-1, 0], L: [-5, -8, 1], R: [-10, -2, 1], tool: {a: 10, at: 'L'}, ord: wind},
    {ms: 50, lean: 2, b: [2, 0], n: [6, -3], tool: {a: 14}, two: 4, cr: 1, nf: [-5, 0, 1], ff: [5, -1, 2], fx: {k: 'cut', a0: 10, h: [-13, -2], w: 8, up: 8, u: 1}, ac: [-1, 0]},
    {ms: 98, sq: 1, lean: 3, b: [2, 1], n: [7, 3], tool: {a: 1}, two: 4, h: [0, 1], nf: [-5, 0, 1], nk: [-1, 1], ff: [5, 0], ev: 'hit', ac: [-1, -1]},
    {ms: 45, lean: 3, b: [1, 0], n: [6, 0], tool: {a: 0}, two: 4, nf: [-5, 0, 1], ff: [5, 0], cr: 1, ac: [0, -1]},
    {ms: 65, sq: 1, lean: 2, b: [1, 1], n: [6, 3], tool: {a: 1}, two: 4, nf: [-4, 0, 1], ff: [5, 0]}]};
  M.pickF = {v: F, tool: 'pick', k: [
    {ms: 50, run: 1, sq: 1, b: [0, 1], L: [4, 5], R: [-4, 4], tool: {a: 3, at: 'L'}, ord: front, cr: 1},
    {ms: 62, run: 1, sq: -1, L: [-2, -7], R: [2, -7], tool: {a: 12, top: 3}, ord: up, cr: -1},
    {ms: 150, run: 1, sq: -1, b: [0, -1], L: [-2, -7], R: [2, -7], tool: {a: 12, top: 5}, ord: up, h: [0, -1]},
    {ms: 50, run: 1, b: [0, 1], L: [5, 0, 1], R: [-5, 0, 1], tool: {a: 4, at: 'L'}, ord: front, cr: 1, fx: {k: 'smear', c: [0, -15], r: [15, 21], a: [-1.7, 1.45], w: 7}, ac: [0, -1]},
    {ms: 98, run: 1, sq: 2, b: [0, 2], L: [6, 4, 1], R: [-6, 3, 1], tool: {a: 4, at: 'L'}, ord: front, h: [0, 1], ev: 'hit', ac: [0, -1]},
    {ms: 45, run: 1, sq: 1, b: [0, 1], L: [6, 2, 1], R: [-6, 1, 1], tool: {a: 4, at: 'L'}, ord: front, cr: 1},
    {ms: 65, run: 1, sq: 1, b: [0, 1], L: [5, 4], R: [-5, 4], tool: {a: 3, at: 'L'}, ord: front}]};
  M.pickB = {v: B, tool: 'pick', k: [
    {ms: 50, run: 1, sq: 1, b: [0, 1], L: [3, 5], R: [-2, 4], tool: {a: 14, at: 'R'}, ord: behind, cr: 1},
    {ms: 62, run: 1, sq: -1, L: [-2, -7], R: [2, -7], tool: {a: 12, top: 1}, ord: 'legs arms body head tool', cr: -1},
    {ms: 150, run: 1, sq: -1, b: [0, 1], L: [-3, -7], R: [3, -7], tool: {a: 12, top: -1}, ord: 'legs arms body head tool', h: [0, 1]},
    {ms: 50, run: 1, b: [0, -1], L: [-1, -6], R: [4, -5], tool: {a: 13, top: 1, x: 5}, ord: behind, cr: 1, fx: {k: 'smear', c: [0, -20], r: [19, 20], a: [-2.5, -.45], w: 7, u: 1}, ac: [0, 1]},
    {ms: 98, run: 1, sq: -1, b: [0, -1], L: [-1, -6], R: [5, -4], tool: {a: 13, top: -2, x: 8}, ord: behind, h: [0, -1], ev: 'hit', ac: [0, 1]},
    {ms: 45, run: 1, b: [0, 0], L: [-1, -5], R: [5, -3], tool: {a: 14, top: -5, x: 8}, ord: behind, cr: 1},
    {ms: 65, run: 1, sq: 1, b: [0, 1], R: [5, 0], tool: {a: 14, at: 'R'}, ord: behind}]};

  /* THE SWORD: one way, then back again */
  const legs = {nf: [-5, 0, 1], ff: [7, 0]};
  M.sword1S = {v: S, tool: 'sword', k: [
    {ms: 110, v: F, run: 1, lean: -2, b: [-1, 0], L: [-5, -4], R: [6, 3], tool: {a: 10, at: 'L'}, ord: wind},
    {ms: 50, lean: 3, b: [3, 0], n: [10, 1], tool: {a: 15}, fx: {k: 'cut', a0: 10.8, h: [-12, -1], w: 9, u: 1, up: 9}, cr: 1, nf: [-5, 0, 1], ff: [7, -1, 2], f: [-6, 1], ac: [-1, 0]},
    {ms: 100, sq: 1, lean: 3, b: [3, 1], n: [6, 3], tool: {a: 2}, fx: {k: 'cut', a0: 13.8, h: [2, -4], w: 7, u: 1}, h: [0, 1], nf: [-5, 0, 1], nk: [0, 1], ff: [7, 0], f: [-6, 1], ev: 'hit', ac: [-1, -1]},
    {ms: 70, sq: 1, lean: 3, b: [3, 1], n: [4, 5], tool: {a: 3}, fx: {k: 'cut', a0: 17, h: [1, -3], w: 4}, ...legs, f: [-6, 2]},
    {ms: 90, sq: 1, lean: 2, b: [2, 1], n: [-2, 6], tool: {a: 5}, ...legs, f: [4, 5]}]};
  M.sword2S = {v: S, tool: 'sword', k: [
    {ms: 110, sq: 1, lean: 2, b: [2, 1], n: [-4, 4], tool: {a: 7}, h: [0, 1], nf: [-5, 0], ff: [7, 0], f: [4, 5]},
    {ms: 50, sq: -1, lean: 1, b: [3, -1], n: [8, 1], tool: {a: 0}, fx: {k: 'cut', a0: 7, h: [-8, 4], w: 9}, h: [0, 1], cr: -1, nf: [-4, 0, 1], ff: [7, 0], f: [-4, 4], ac: [0, 1]},
    {ms: 100, sq: -1, b: [3, -1], n: [11, -1], tool: {a: 14}, fx: {k: 'cut', a0: 2.4, h: [0, 3], w: 7, u: 1}, cr: 1, nf: [-4, 0, 1], ff: [6, 0], f: [-5, 4], ev: 'hit', ac: [0, -1]},
    {ms: 70, sq: -1, b: [2, 0], n: [11, 0], tool: {a: 14}, nf: [-4, 0, 1], ff: [5, 0], f: [-4, 4]},
    {ms: 90, sq: 1, b: [1, 1], n: [6, 2], tool: {a: 15}, nf: [-3, 0], ff: [3, 0]}]};
  M.sword1F = {v: F, tool: 'sword', k: [
    {ms: 110, run: 1, lean: -1, sq: -1, L: [-5, -5], R: [5, 3], tool: {a: 11, at: 'L'}, ord: wind},
    {ms: 50, run: 1, b: [0, 1], L: [4, 5], R: [5, 2], tool: {a: 3, at: 'L'}, fx: {k: 'cut', a0: 8.6, h: [-8, -7], w: 9}, ord: front, cr: 1, ac: [-1, 0]},
    {ms: 100, run: 1, sq: 1, b: [1, 1], L: [9, 4, 1], R: [5, 0], tool: {a: 1, at: 'L'}, fx: {k: 'cut', a0: 4.8, h: [-5, 1], w: 7}, ord: front, h: [0, 1], ev: 'hit', ac: [1, -1]},
    {ms: 70, run: 1, sq: 1, b: [1, 1], L: [9, 3, 1], R: [5, 0], tool: {a: 0, at: 'L'}, fx: {k: 'cut', a0: 2.6, h: [0, 1], w: 4}, ord: front},
    {ms: 90, run: 1, b: [1, 0], L: [8, 3, 1], R: [5, 2], tool: {a: 0, at: 'L'}, ord: front}]};
  M.sword2F = {v: F, tool: 'sword', k: [
    {ms: 110, run: 1, sq: 1, b: [1, 1], L: [9, 2, 1], R: [4, 4], tool: {a: 15, at: 'L'}, ord: front},
    {ms: 50, run: 1, b: [0, 1], L: [1, 7], R: [5, 3], tool: {a: 5, at: 'L'}, fx: {k: 'cut', a0: -.6, h: [7, -4], w: 9}, ord: front, cr: 1, ac: [1, 0]},
    {ms: 100, run: 1, sq: 1, b: [-1, 1], L: [-6, 3], R: [5, 3], tool: {a: 7, at: 'L'}, fx: {k: 'cut', a0: 3.4, h: [6, 3], w: 7}, ord: front, h: [0, 1], ev: 'hit', ac: [-1, -1]},
    {ms: 70, run: 1, sq: 1, b: [-1, 1], L: [-6, 1], R: [5, 3], tool: {a: 8, at: 'L'}, fx: {k: 'cut', a0: 5.6, h: [0, 2], w: 4}, ord: front},
    {ms: 90, run: 1, L: [-5, 1], R: [4, 5], tool: {a: 9, at: 'L'}, ord: front}]};
  M.sword1B = {v: B, tool: 'sword', k: [
    {ms: 110, run: 1, lean: 1, sq: 1, b: [0, 1], R: [6, 1], L: [-5, 3], tool: {a: 1, at: 'R'}, ord: behind},
    {ms: 50, run: 1, sq: -1, b: [0, -1], R: [3, -6], L: [-5, 2], tool: {a: 13, at: 'R'}, fx: {k: 'cut', a0: 1.4, h: [3, 6], w: 9, u: 1, up: 3}, ord: behind, cr: 1, ac: [1, 0]},
    {ms: 100, run: 1, sq: -1, b: [-1, -1], R: [-14, -2, 1], L: [-5, 1], tool: {a: 9, at: 'R'}, fx: {k: 'cut', a0: 12.6, h: [8, -8], w: 8, u: 1, up: 7}, ord: behind, h: [0, -1], ev: 'hit', ac: [-1, 1]},
    {ms: 70, run: 1, b: [-1, 0], R: [-14, 0, 1], L: [-5, 2], tool: {a: 8, at: 'R'}, ord: behind},
    {ms: 90, run: 1, b: [-1, 0], R: [-13, 1, 1], L: [-4, 4], tool: {a: 8, at: 'R'}, ord: behind}]};
  M.sword2B = {v: B, tool: 'sword', k: [
    {ms: 110, run: 1, sq: 1, b: [-1, 1], R: [-13, 1, 1], L: [-4, 4], tool: {a: 7, at: 'R'}, ord: behind},
    {ms: 50, run: 1, sq: -1, b: [0, -1], R: [5, -7], L: [-5, 3], tool: {a: 13, at: 'R'}, fx: {k: 'cut', a0: 7, h: [-16, 7], w: 9, u: 1, up: 9}, ord: behind, cr: 1, ac: [-1, 0]},
    {ms: 100, run: 1, sq: -1, b: [1, -1], R: [6, -3], L: [-5, 3], tool: {a: 15, at: 'R'}, fx: {k: 'cut', a0: 11.6, h: [-3, -5], w: 7, u: 1, up: 2}, ord: behind, h: [0, -1], ev: 'hit', ac: [1, 1]},
    {ms: 70, run: 1, b: [1, 0], R: [6, -1], L: [-5, 3], tool: {a: 0, at: 'R'}, ord: behind},
    {ms: 90, run: 1, R: [6, 1], L: [-4, 5], tool: {a: 0, at: 'R'}, ord: behind}]};

  /* THE BOW: drawn (phase 0), held (1, a tremble), let go (2). p = how far the string is back */
  M.bowS = {v: S, tool: 'bow', hold: 4, loose: 6, k: [
    {ms: 110, sq: 1, b: [0, 1], f: [9, 1], n: [5, 4], tool: {a: 0, at: 'f', p: 0}, cr: 1},
    {ms: 120, lean: -1, f: [12, -1, 1], n: [8, -1], tool: {a: 0, at: 'f', p: 1}, nf: [-4, 0], ff: [3, 0]},
    {ms: 110, lean: -1, f: [13, -1, 1], n: [7, -1], tool: {a: 0, at: 'f', p: 3}, nf: [-4, 0], ff: [4, 0]},
    {ms: 110, lean: -2, f: [14, -1, 1], n: [5, -1], tool: {a: 0, at: 'f', p: 5}, nf: [-4, 0], ff: [4, 0]},
    {ms: 90, lean: -2, f: [14, -1, 1], n: [5, -1], tool: {a: 0, at: 'f', p: 5}, nf: [-4, 0], ff: [4, 0]},
    {ms: 60, lean: -2, f: [14, -1, 1], n: [4, -1], tool: {a: 0, at: 'f', p: 6}, nf: [-4, 0], ff: [4, 0]},
    {ms: 60, lean: -1, f: [14, -1, 1], n: [1, 0], tool: {a: 0, at: 'f', p: 0}, nf: [-4, 0], ff: [4, 0], ev: 'loose', cr: 1, ac: [-1, 0]},
    {ms: 120, lean: -2, b: [-1, 0], f: [14, -1, 1], n: [-5, 1], tool: {a: 0, at: 'f', p: 0}, nf: [-4, 0], ff: [4, -1, 2]},
    {ms: 90, sq: 1, b: [0, 1], f: [9, 1], n: [0, 7], tool: {a: 0, at: 'f', p: 0}, nf: [-3, 0], ff: [3, 0]}]};
  /* towards you and away: upright at the side of the body, a little turned (p + 100 / + 200) */
  const bowUD = (v, P, o) => { const l = v === F, m = l ? -1 : 1, A = [m * 7, 1, 1], q = l ? 100 : 200; return {v, tool: 'bow', hold: 4, loose: 6, k: P.map(([ms, p, draw, e]) => ({ms, run: 1, [l ? 'L' : 'R']: A, [l ? 'R' : 'L']: draw, tool: {a: l ? 8 : 0, at: l ? 'L' : 'R', p: q + p}, ord: o, ...e}))}; };
  M.bowF = bowUD(F, [
    [110, 0, [-4, 4], {sq: 1, b: [0, 1], cr: 1}], [120, 2, [-9, 3, 1], {}], [110, 4, [-9, 3, 1], {}], [110, 7, [-8, 3, 1], {sq: -1}], [90, 7, [-8, 3, 1], {sq: -1}], [60, 8, [-7, 3, 1], {sq: -1}],
    [60, 0, [-5, 1, 1], {b: [0, -1], ev: 'loose', cr: 1, ac: [0, -1]}], [120, 0, [4, -2], {b: [0, -1]}], [90, 0, [2, 6], {sq: 1, b: [0, 1]}]], front);
  M.bowB = bowUD(B, [
    [110, 0, [-2, 5], {sq: 1, b: [0, 1], cr: 1}], [120, 2, [2, 2], {}], [110, 4, [3, 1], {}], [110, 7, [4, 0], {sq: -1}], [90, 7, [4, 0], {sq: -1}], [60, 8, [4, 0], {sq: -1}],
    [60, 0, [3, 1], {b: [0, 1], ev: 'loose', cr: 1, ac: [0, 1]}], [120, 0, [-5, 2], {b: [0, 1]}], [90, 0, [-2, 6], {sq: 1, b: [0, 1]}]], behind);

  /* struck: thrown back and up again (X = across, y = up; it ends where it began) */
  M.hurtS = {v: S, k: [
    {ms: 50, flash: 1, X: -1, lean: -1, n: [6, 1], f: [5, 1], eye: 1, ff: [3, -1, 2], nf: [-2, 0], ev: 'ouch'},
    {ms: 60, X: -4, y: 2, sq: -1, lean: -3, n: [6, -2], f: [5, -2], eye: 1, ff: [5, -3, 2], nf: [0, -1, 2], cr: 1, ac: [1, 0]},
    {ms: 70, X: -6, y: 3, lean: -3, h: [-1, 0], n: [6, -1], f: [5, -1], eye: 1, ff: [5, -3, 2], nf: [1, -2, 2], ac: [1, 1]},
    {ms: 90, X: -7, sq: 2, lean: 1, b: [0, 1], n: [4, 5], f: [4, 5], eye: 1, ff: [3, 0], nf: [-5, 0], cr: 1, ev: 'puff2', ac: [0, -1]},
    {ms: 90, X: -5, sq: 1, lean: 1, b: [0, 1], n: [3, 6], f: [3, 6], eye: 1, ff: [3, 0], nf: [-4, 0]},
    {ms: 60, X: -2, h: [0, 1]}]};
  const hud = v => ({v, k: [
    {ms: 50, run: 1, flash: 1, b: [0, -1], L: [-6, 0], R: [6, 0], eye: 1, ev: 'ouch'}, {ms: 60, run: 1, y: 3, sq: -1, L: [-5, -3], R: [5, -3], eye: 1, cr: 1, lL: [0, -1], ac: [0, 1]}, {ms: 70, run: 1, y: 4, sq: -1, L: [-5, -4], R: [5, -4], eye: 1, lR: [0, -1], ac: [0, 1]},
    {ms: 90, run: 1, sq: 2, b: [0, 2], L: [-5, 4], R: [5, 4], eye: 1, ev: 'puff2', cr: 1, ac: [0, -1]}, {ms: 90, sq: 1, b: [0, 1], eye: 1}, {ms: 60, h: [0, 1]}]});
  M.hurtF = hud(F); M.hurtB = hud(B);
  const T = 'legs body head arms';
  M.jumpF = {v: F, k: [
    {ms: 90, sq: 1, b: [0, 1], h: [0, 1], eye: 1}, {ms: 50, sq: 2, b: [0, 2], eye: 1},
    {ms: 60, y: 5, sq: -1, L: [-6, 1], R: [6, 1], ord: T, run: 1, cr: -1, ev: 'puff2', ac: [0, 1]},
    {ms: 60, y: 10, sq: -1, L: [-5, -4], R: [5, -4], ord: T, run: 1, lL: [0, -1], lR: [0, -1], ac: [0, 1], eye: 1},
    {ms: 90, y: 13, L: [-4, -6], R: [4, -6], ord: T, run: 1, lL: [0, -2], lR: [0, -2], eye: 1, ev: 'joy'},
    {ms: 90, y: 13, h: [0, -1], L: [-5, -5], R: [5, -5], ord: T, run: 1, lL: [0, -2], lR: [0, -2], cr: 1, ac: [0, -1], eye: 1},
    {ms: 60, y: 9, sq: -1, L: [-5, -5], R: [5, -5], ord: T, run: 1, cr: 1, ac: [0, -1]},
    {ms: 50, y: 3, sq: -1, L: [-6, -3], R: [6, -3], ord: T, run: 1, cr: 1, ac: [0, -1]},
    {ms: 90, sq: 2, b: [0, 2], h: [0, 1], L: [-6, 2], R: [6, 2], ev: 'puff2', ac: [0, 1]},
    {ms: 70, sq: -1, cr: 1, ac: [0, -1]}, {ms: 90, sq: 1}]};
  /* carrying one, standing or running: laid over idle and run */
  M.carry = {pick: {S: {n: [4, 5], tool: {a: 14}}, F: {L: [-4, 1], tool: {a: 11, at: 'L'}, ord: wind}, B: {R: [4, 1], tool: {a: 13, at: 'R'}, ord: 'legs body tool arms head'}},
    sword: {S: {n: [4, 5], tool: {a: 15}}, F: {L: [-5, 4], tool: {a: 10, at: 'L'}, ord: wind}, B: {R: [5, 4], tool: {a: 14, at: 'R'}, ord: 'legs body tool arms head'}},
    bow: {S: {f: [8, 2], tool: {a: 0, at: 'f', p: 0}}, F: {L: [-7, 2], tool: {a: 8, at: 'L', p: 100}, ord: wind}, B: {R: [7, 2], tool: {a: 0, at: 'R', p: 200}, ord: 'legs body tool arms head'}}};

  /* ---------- THE CALMER RUN (1 Jan 2027): "make the run look less goofy/less bobby or slower", "their arm is down ... the sword pointed to the ground slightly behind them" ----------
     WHO HAS IT: a list of skins, or `true` = everybody. This one line is the switch. */
  M.calm = true;
  /* eight pictures. The standing foot goes back 6 dots a picture, just as fast as the ground (GO in engine.js), so it never slides. The body rises one dot as it leaves the ground, twice in a round; the head sits still on it */
  const run8 = [
    {ff: [6, 0, 2], nf: [-8, -3, 3], nk: [-3, 1], n: [4, 5], f: [-3, 5], ev: 'puff'},
    {ff: [0, 0, 0], nf: [-4, -3, 3], nk: [0, 1], n: [3, 6], f: [-1, 6]},
    {b: [0, -1], ff: [-6, 0, 1], nf: [3, -3, 0], nk: [3, 1], n: [0, 7], f: [2, 6]},
    {b: [0, -1], ff: [-7, -2, 3], fk: [-3, 1], nf: [6, -2, 2], n: [-2, 6], f: [4, 5]}], swap = K => ({b: K.b, nf: K.ff, ff: K.nf, nk: K.fk, fk: K.nk, n: K.f, f: K.n, ev: K.ev}), cl = K => Object.fromEntries(Object.entries({b: [0, 0], low: 1, ...K}).filter(e => e[1] !== undefined));
  M.run2S = {v: S, k: [...run8, ...run8.map(swap)].map(K => cl({...K, b: K.b || [0, 0], lean: 2}))};
  const ud8 = [
    {lR: [0, -1], Ls: [0, -1], ev: 'puff'}, {lR: [0, -2], Ls: [0, -1]}, {b: [0, -1], lR: [0, -2], lL: [0, 0], Rs: [0, 0]}, {b: [0, -1], lR: [0, -1], lL: [0, -1], Rs: [0, 0]}], sw8 = K => ({b: K.b, lL: K.lR, lR: K.lL, Ls: K.Rs, Rs: K.Ls, ev: K.ev}), ud2 = v => ({v, k: [...ud8, ...ud8.map(sw8)].map(K => cl({...K, b: K.b || [0, 0], run: 1}))});
  M.run2F = ud2(F); M.run2B = ud2(B);
  /* strolling: 3 dots a picture, one foot always down */
  const walk8 = [
    {ff: [4, 0, 2], nf: [-5, -1, 1], n: [2, 6], f: [-2, 6]}, {ff: [1, 0, 0], nf: [-3, -2, 1], n: [1, 7], f: [-1, 7]}, {b: [0, -1], ff: [-2, 0, 0], nf: [1, -2, 0], n: [0, 7], f: [0, 7]}, {b: [0, -1], ff: [-4, 0, 1], nf: [4, -1, 2], n: [-1, 7], f: [1, 7]}];
  M.walk2S = {v: S, k: [...walk8, ...walk8.map(swap)].map(K => cl({...K, b: K.b || [0, 0], lean: 1}))};
  const wd8 = [{lR: [0, -1]}, {lR: [0, -1], Ls: [0, -1]}, {b: [0, -1], lR: [0, -1], Ls: [0, -1]}, {b: [0, -1]}], wd2 = v => ({v, k: [...wd8, ...wd8.map(sw8)].map(K => cl({...K, b: K.b || [0, 0], run: 1}))});
  M.walk2F = wd2(F); M.walk2B = wd2(B);
  /* carried: `up` while standing and walking, `run` while running. tool.s = drawn shorter (it points towards you or away), tool.gnd = the hand comes up as far as needed to keep the point off the ground */
  const beh = 'legs tool arms body head';
  /* round 3: "i wanna see some movement or sway to the sword when running". The arm swings once in a stride (eight pictures) and the blade comes after it: its point is a picture and a half late. bl = where the point is, seen from the fist. gnd = the lowest the point ever gets, so the hand stays at one height.
     down / lift = setting off and stopping (one picture each, CARRY_MS), turn = when they turn round */
  const each = (hand, tip, f) => hand.map((h, i) => f(h, tip[i]));
  const sS = (h, b) => ({n: h, fist: 1, tool: {a: 7, bl: b, gnd: b[1] > 0 ? 7 : 0}}), sF = (h, b, o = 'legs body tool arms head', c = 7) => ({L: h, tool: {a: 4, at: 'L', bl: b, cut: c, gnd: c}, ord: o}), sB = (h, b, o = 'legs body tool arms head', c = 7) => ({R: h, tool: {a: 4, at: 'R', bl: b, cut: c, gnd: c}, ord: o});
  const sL = (h, b) => ({n: h, fist: 1, tool: {a: 7, bl: b, len: 17, gnd: Math.max(5, b[1] - 1)}});   // carried low: a little shorter, so it can point at the ground and not touch it
  const sC = (h, b) => ({n: h, fist: 1, tool: {a: 4, bl: b, cut: 7, gnd: 7}});   // passing the leg: seen nearly end on
  const upF = (h, b) => ({L: h, tool: {a: 12, at: 'L', bl: b, gnd: 1}, ord: front}), upB = (h, b) => ({R: h, tool: {a: 12, at: 'R', bl: b, gnd: 1}, ord: beh}), upS = (h, b) => ({n: h, fist: 1, tool: {a: 15, bl: b, gnd: 1}});
  const bS = (h, a) => ({n: h, tool: {a, p: 0, s: 10, gnd: 1}}), bF = (h, a) => ({L: h, tool: {a, at: 'L', p: 100, s: 8, gnd: 1}, ord: 'legs body tool arms head'}), bB = (h, a) => ({R: h, tool: {a, at: 'R', p: 200, s: 8, gnd: 1}, ord: 'legs body tool arms head'});
  const lag = [-.2, 0, .35, .45, .3, 0, -.3, -.4];
  M.carry2 = {
    sword: {up: {S: [upS([4, 5], [16, -7])], F: [upF([-2, 3], [0, -17])], B: [upB([4, 4], [3, -17])]},
      walk: {S: [-7, -6, -6, -6, -7, -8, -8, -8].map(y => upS([4, 5], [16, y])), F: [0, 0, 1, 1, 0, 0, -1, -1].map(x => upF([-2, 3], [x, -17])), B: [3, 3, 4, 4, 3, 3, 2, 2].map(x => upB([4, 4], [x, -17]))},
      run: {S: each([[-4, 7], [-5, 6], [-6, 5], [-7, 5], [-7, 5], [-6, 5], [-5, 6], [-4, 7]], [3, 4, 6, 7, 7, 6, 4, 3], (h, y) => sL(h, [-17, y])),
        F: each([[-1, 3], [-1, 3], [-2, 3], [-2, 3], [-2, 3], [-2, 3], [-1, 3], [-1, 3]], [1, 0, -1, -2, -2, -1, 0, 1], (h, x) => sF(h, [x, 7])),
        B: each([[1, 3], [1, 3], [2, 3], [2, 3], [2, 3], [2, 3], [1, 3], [1, 3]], [-1, 0, 1, 2, 2, 1, 0, -1], (h, x) => sB(h, [x, 7]))},
      down: {S: [sS([3, 5], [14, 5]), sC([-1, 4], [3, 7]), sL([-6, 4], [-17, 1])], F: [upF([-2, 4], [-8, -12]), sF([-2, 3], [-3, 7])], B: [upB([4, 4], [8, -12]), sB([2, 3], [3, 7])]},
      lift: {S: [sC([-2, 4], [-3, 7]), sS([4, 4], [15, 3]), upS([5, 3], [15, -10])], F: [sF([-1, 3], [1, 7]), upF([-3, 3], [-6, -14]), upF([-2, 2], [2, -16])], B: [sB([1, 3], [-1, 7]), upB([5, 4], [8, -13]), upB([4, 3], [1, -17])]},
      turn: {low: {S: [sC([-1, 4], [-2, 7]), sL([-5, 5], [-15, 7])]}, up: {S: [sC([2, 5], [3, 7]), upS([3, 5], [16, 0])]}}},
    bow: {up: {S: [{n: [10, 3, 1], tool: {a: 1, p: 0, s: 11, gnd: 1}}], F: [{L: [-3, 3], tool: {a: 8, at: 'L', p: 100, s: 10, gnd: 1}, ord: front}], B: [{R: [5, 4], tool: {a: 0, at: 'R', p: 200, s: 10, gnd: 1}, ord: beh}]},
      run: {S: each([[0, 6], [0, 6], [-1, 6], [-2, 6], [-2, 6], [-2, 6], [-1, 6], [0, 6]], lag, (h, q) => bS(h, 3 + q)), F: each([[-3, 5], [-3, 5], [-3, 5], [-4, 5], [-4, 5], [-4, 5], [-3, 5], [-3, 5]], lag, (h, q) => bF(h, 8 + q * .8)), B: each([[3, 5], [3, 5], [3, 5], [4, 5], [4, 5], [4, 5], [3, 5], [3, 5]], lag, (h, q) => bB(h, (16 - q * .8) % 16))},
      down: {S: [bS([6, 5], 2)]}, lift: {S: [bS([6, 5], 2)]}}};
  return M; })();
/* TOOLS, by tier. Each is drawn dot by dot for three angles (flat, a sixteenth turn, an eighth turn); mirroring those three gives all sixteen, so nothing is ever turned by the computer. */
const TOOLS = (() => { const ON = 0x1000000, hx = s => parseInt(s, 16) | ON;
  /* the same colours as the buttons' pictures (icons2.js pick-*): light, middle, dark of the head */
  const PICK = ['c0794a f0c088 7d4638', '8a94b0 c8d0e0 566084', '94a0b8 e0e8f0 5a6484', 'c8d0e0 ffffff 7a86a8', 'e8a032 ffd25e a8602a', '58c8f0 b8f4ff 2f80c8', '525da0 7c8ac6 2b2f63', 'e85016 ffa032 a82c4c', 'b8f4ff ffffff 7c8ac6', '9a5fe0 d9a8ff 5c36a0'].map(s => s.split(' '));
  /* swords, drawn dot by dot like their buttons (icons2.js sword-1 to 5) in the same colours: lying flat, and an eighth of a turn round (the button's own dots). Rows: y, first x, dots; 0,0 = the middle of the grip */
  const SWORD = [[{a: 'c8d0e0', b: '8a94b0', c: '566084', d: '7d4638', e: 'c0794a'}, '-3 2 b/-2 2 b/-1 -3 bb...baaaaaaaaaaa/0 -3 bceeecbbbbbbbbbbbba/1 -3 ccdddcccccccccccc/2 2 c/3 2 c', '-1 -2 bb/0 -2 cbd/1 -1 dee..b/2 0 dddbb/3 1 dbb/4 1 ccba/5 0 cc.cba/6 4 cba/7 5 cba/8 6 cba/9 7 cba/10 8 cba/11 9 cb'],
    [{a: 'ffffff', b: 'c8d0e0', c: '8a94b0', d: 'ffd25e', e: 'c0794a', f: 'e8a032', g: '7d4638'}, '-4 3 d/-3 2 dd/-2 2 d/-1 -3 dd...daaaaaaaaaaaaa/0 -3 dfeeefbbbbbbbbbbbbbba/1 -3 ffgggfccccccccccccc/2 2 f/3 2 ff/4 3 f', '-3 -3 dd/-2 -3 fde/-1 -2 ggg..dd/0 -1 geedd/1 0 gdd/2 0 ffba/3 -1 ff.cba/4 -1 f...cba/5 4 cba/6 5 cba/7 6 cba/8 7 cba/9 8 cba/10 9 cba/11 10 cba/12 11 cb'],
    [{a: '5e1a3c', b: 'ffd25e', c: 'fff0a8', d: 'ff9a8f', e: 'e8a032', f: 'e8505a', g: '566084', h: '7d4638', i: 'a82c4c'}, '-4 1 g/-3 1 gg/-2 2 g.dd..dddd/-1 -3 ff...gdbbddbbbbdddd/0 -3 fihhhgbccbccccbbbbbbd/1 -3 iihhhgebbeebbbbeeee/2 2 g.ff..ffff/3 1 gg/4 1 g', '-3 -3 fd/-2 -3 ifh/-1 -2 h....gg/0 0 hhgg/1 0 hddd/2 0 gfdbd/3 -1 ggfecb/4 -1 g..fecb/5 4 ecb/6 5 ecbd/7 6 ecbd/8 6 fecb/9 7 fecbd/10 9 ecb/11 9 fecb/12 11 ec'],
    [{a: 'b8f4ff', b: 'ffffff', c: '58c8f0', d: 'e3e9fb', e: '7c8ac6', f: 'b3bfe6', g: '525da0'}, '-5 4 ddd/-4 2 ddd/-3 1 ddd/-2 1 dd/-1 -3 aa...ddaaaaaaaaaaaaa/0 -3 acgeefbbbbbbbbbbbbbbbb/1 -3 ccggeffccccccccccccc/2 1 ff/3 1 fff/4 2 fff/5 4 fff', '-3 -3 aa/-2 -3 cae/-1 -2 egg..ddd/0 -1 geeddddd/1 0 efd...d/2 0 ffba/3 -1 ff.cba/4 -1 ff..cbaa/5 -1 ff...cbaa/6 0 ff..ccbaa/7 5 ccbaa/8 6 ccbaa/9 7 ccbaa/10 8 ccba/11 9 ccba/12 11 cb'],
    [{a: '1c5450', b: 'b6f08a', c: 'ffffff', d: '5fc46f', e: '2f8a5e', f: 'fff0a8', g: 'ffd25e', h: 'c0794a', i: '7d4638', j: 'e8a032'}, '-5 1 ff/-4 1 fff/-3 2 ff/-2 2 fbbbbbbbbbbbbb/-1 -3 bb...gbbbbbbbbbbbbbbb/0 -3 bdhhhgcccccccccccccccc/1 -3 ddiiijddddddddddddddd/2 2 jeeeeeeeeeeeee/3 2 jj/4 1 jjj/5 1 jj', '-3 -3 db/-2 -3 edh....f/-1 -2 iii..fff/0 -1 ihhff.f/1 0 igg/2 0 jgcbbb/3 -1 jj.dcbbb/4 -2 jj..ddcbbb/5 -1 jj.eddcbbb/6 3 eddcbbb/7 4 eddcbbb/8 5 eddcbbb/9 6 eddcbb/10 7 eddcb/11 8 eddcb/12 11 dc']];
  /* bows: wood light and dark, string, grip; half length, tips turned forward */
  const BOW = [['c0794a 7d4638 e3e9fb 5a2e1c', 10.4, 0], ['f0c088 a8602a e3e9fb e8505f', 13.4, 0], ['b8f4ff 58c8f0 ffffff b3bfe6', 11.4, 1], ['ffd25e e8a032 ffffff 5fc46f', 12.8, 1]].map(([c, ...d]) => [c.split(' '), ...d]);
  const pick = t => { const [b, c, a] = PICK[t - 1] || PICK[2]; return (u, v) => { const r = Math.hypot(u - 1.2, v), w = 3.1 - Math.abs(v) * .27; if (Math.abs(v) < 7.6 && u > 4 && r < 13.2 && r > 13.2 - w) { const k = 13.2 - r; return k < 1 ? c : k < 2 ? b : a; } if (u > -3.4 && u < 13.6 && v > -1 && v <= 1.05) return u > 10 ? 'f0c088' : v < .1 ? 'c0794a' : '7d4638'; return null; }; };
  const rows = (C, s) => s.split('/').flatMap(r => { const [y, x, d] = r.split(' '); return [...d].flatMap((k, i) => k === '.' ? [] : [[+x + i, +y, hx(C[k]), 0]]); });
  /* a sixteenth of a turn: three slides of whole rows and columns, so no dot is lost */
  const sword = (t, b, sh) => { const [C, A, D] = SWORD[t - 1] || SWORD[0]; if (b === 2) return rows(C, D); let L = rows(C, A); if (sh) { /* seen nearly end on: the same hilt and point, less blade between them */ const M = Math.max(...L.map(q => q[0])), n = M - 3 - sh; if (n > 0) L = L.filter(q => q[0] < 4 || q[0] >= 4 + n).map(q => q[0] < 4 ? q : [q[0] - n, q[1], q[2], 0]); } return b ? L.map(([x, y, c]) => { x -= Math.round(y * .199); y += Math.round(x * .383); x -= Math.round(y * .199); return [x, y, c, 0]; }) : L; };
  /* '!' = the string: thin, no outline, and the space behind it stays open */
  /* turned (p from 100 on) = seen from the front or the back: the same tall curve, narrower, the arrow short because it points at you or away */
  const bow = (t, p0, sh) => { const [[h, d, s, g], L0, rec] = BOW[t - 1] || BOW[0], L = sh || L0, q = p0 >= 100 ? p0 >= 200 ? -1 : 1 : 0, p = p0 % 100, lim = L - p * .1, sag = (3.7 + (rec ? 1.3 : 0)) * (sh ? Math.max(.8, sh / L0) : 1) + p * .16, at = v => { const n = Math.abs(v) / lim; return 1.2 - sag * n * n + (rec && n > .84 ? 1.2 : 0); }, tip = at(lim) - .2, pull = q ? p * .5 : p;
    return (u, v) => { const r = at(v), n = Math.abs(v) / lim; if (n <= 1 && u <= r + .5 && u > r - (n < .55 ? 1.5 : .75)) return Math.abs(v) < 1.6 ? g : u > r - .5 ? h : d;
      if (p && !q) { const b = tip - p, e = b + 14 + p * .55; if (Math.abs(v) < .5 && u > b && u <= e) return u > e - 2 ? 'f4f8ff' : '!' + (u < b + 2.5 ? 'd8433f' : 'f0c088'); if (Math.abs(v) < 1.5 && u > e - 3 && u <= e - 1.8) return 'f4f8ff'; }
      if (p && q) { const w = v * q; if (Math.abs(u + 1.2) < .5 && w > -4 && w < 5) return w > 3 ? 'f4f8ff' : '!' + (w < -2.5 ? 'd8433f' : 'f0c088'); if (Math.abs(u + 1.2) < 1.5 && w > 2 && w <= 3) return 'f4f8ff'; }
      const st = tip - pull * (1 - n); if (n <= 1 && Math.abs(u - st) < .5 + pull * .035) return '!' + s; return null; }; };
  const cell = (f, a) => { const o = [], c = Math.cos(a * Math.PI / 8), s = Math.sin(a * Math.PI / 8); for (let y = -21; y <= 21; y++) for (let x = -21; x <= 21; x++) { const k = f(x * c + y * s, -x * s + y * c); if (k) o.push(k[0] === '!' ? [x, y, hx(k.slice(1)), 1] : [x, y, hx(k), 0]); } return o; };
  const K = new Map(), three = (id, f, b) => { const k = id + b; let D = K.get(k); if (!D) K.set(k, D = cell(f, b)); return D; };
  /* THE CARRIED SWORD (1 Jan 2027: "i want the sprite to look better"). Drawn new for every way it points, never turned: the blade is a pencil line with even steps from the fist to its point, three dots thick: light edge, middle, dark edge, then two, then one.
     p = blade (light, middle, dark), g = guard (light, middle, dark), h = grip, k = pommel. n = how long, from the fist to the point. G = guard, K = pommel: [along, across, colour] */
  const SLIM = [
    {p: 'e0e8f4 a9b4cc 6c7798', g: 'c8d0e0 8a94b0 566084', h: 'c0794a 7d4638', n: 18, G: '2,-2,0 2,-1,0 2,0,1 2,1,1 2,2,2', K: '-3,0,1 -3,1,2'},
    {p: 'ffffff c8d0e0 8a94b0', g: 'ffe79a ffd25e e8a032', h: 'c0794a 7d4638', n: 19, G: '2,-2,0 2,-1,1 2,0,1 2,1,2 2,2,2 3,-2,0 3,2,2', K: '-3,0,1 -3,1,2'},
    {p: 'ffd25e fff0a8 e8505a', g: '8a94b0 566084 3f4668', h: '7d4638 5e2a30', n: 19, G: '2,-2,0 2,-1,0 2,0,1 2,1,1 2,2,2', K: '-3,0,3 -3,1,4', x: 'ff9a8f e8505a a82c4c', fire: 1},
    {p: 'b8f4ff ffffff 58c8f0', g: 'e3e9fb b3bfe6 7c8ac6', h: '7c8ac6 525da0', n: 20, G: '2,-2,0 2,-1,0 2,0,1 2,1,1 2,2,2 3,-3,0 3,-2,0 3,2,1 3,3,2', K: '-3,0,3 -3,1,4', x: 'b8f4ff 58c8f0 2f80c8'},
    {p: 'b6f08a ffffff 5fc46f', g: 'fff0a8 ffd25e e8a032', h: 'c0794a 7d4638', n: 20, G: '2,-3,0 2,-2,0 2,-1,1 2,0,4 2,1,1 2,2,2 2,3,2 3,-3,0 3,3,2', K: '-3,0,3 -3,1,4', x: 'b6f08a 5fc46f 2f8a5e', wide: '2f8a5e'}].map(S => ({...S, p: S.p.split(' ').map(hx), g: [...S.g.split(' '), ...(S.x || '').split(' ').slice(0, 2), ''].filter(Boolean).map(hx), h: S.h.split(' ').map(hx), x: (S.x || '').split(' ').filter(Boolean).map(hx), G: S.G.split(' ').map(q => q.split(',').map(Number)), K: S.K.split(' ').map(q => q.split(',').map(Number))}));
  const SL = new Map();
  /* [x, y] = where the point is, seen from the fist (the longest sword; shorter ones stop sooner), cut = nearly end on: only this long. gl = a glint, that far down the blade. far = the reach of a swing, the same as before */
  const blade = (tier, [X, Y], cut = 0, gl = 0, far = 0) => { const k = tier + '|' + X + ',' + Y + ',' + cut + ',' + gl + ',' + far; let o = SL.get(k); if (o) return o; const S = SLIM[tier - 1] || SLIM[0], flat = Math.abs(X) >= Math.abs(Y), M = flat ? X : Y, sg = M < 0 ? -1 : 1, sl = (flat ? Y : X) / Math.abs(M || 1), long = Math.hypot(1, sl), n = Math.round((cut || far || S.n) / long), D = new Map(), q0 = u => Math.round(u * sl), q = u => u > n - 2 && !cut ? q0(n - 2) - (q0(n) < 0 ? 1 : 0) : q0(u);
    const put = (u, v, c) => { const a = u * sg, b = q(u) + v, p = flat ? [a, b] : [b, a]; D.set(p[0] + ',' + p[1], [p[0], p[1], c, 0]); };
    for (let u = -2; u <= 1; u++) { put(u, 0, S.h[0]); put(u, 1, S.h[1]); }
    if (cut) { for (let u = 3; u <= n; u++) { put(u, 0, S.p[u === n ? 0 : 1]); if (u < n) put(u, -1, S.p[0]); if (u < n - 1) put(u, 1, S.p[2]); } [0, 0, 1, 1, 2].forEach((c, v) => put(2, v - 2, S.g[c])); SL.set(k, o = [...D.values()]); return o; }   // nearly end on
    for (let u = 3; u <= n; u++) { const r = n - u; if (r > 1) put(u, -1, S.p[0]); put(u, 0, r < 2 ? S.p[0] : S.p[1]); if (r > 4 && !(r === 5 && q(u) !== q(u - 1))) put(u, 1, S.p[2]); if (S.wide && r > 6 && !(r === 7 && q(u) !== q(u - 1))) put(u, 2, hx(S.wide)); if (S.fire && r > 3) { if (u % 5 === 0) put(u, -2, S.x[0]); if (u % 5 === 2 && r > 5) put(u, 2, S.x[1]); } }
    if (gl) { const u = 2 + Math.round(gl * (n - 3)); for (const v of [-1, 0]) if (u < n - 1) put(u, v, hx('ffffff')); if (u + 1 < n - 1) put(u + 1, -1, hx('ffffff')); }
    for (const [u, v, c] of S.G) put(u, v, S.g[c]); for (const [u, v, c] of S.K) put(u, v, S.g[c] || S.g[2]);
    SL.set(k, o = [...D.values()]); return o; };
  /* dots of a tool: kind, tier (1 = the first), angle 0..15, p = how far a bow is drawn */
  const get = (kind, tier, a, p = 0, sh = 0, T) => { if (T && T.bl && kind === 'sword') return blade(tier, T.bl, T.cut, T.gl, T.sw ? Math.max(...get(kind, tier, 0).map(q => q[0])) : T.len); if (a % 1) return kind === 'bow' ? three(kind + tier + '|' + p + '|' + (sh ? sh + 's' : ''), bow(tier, p, sh), a) : get(kind, tier, Math.round(a), p, sh); let b = a & 15, my = 0, mx = 0, tr = 0; if (b > 8) { b = 16 - b; my = 1; } if (b > 4) { b = 8 - b; mx = 1; } if (b > 2) { b = 4 - b; tr = 1; } const id = kind + tier + '|' + p + '|' + (sh ? sh + 's' : ''); if (kind === 'sword' && !K.has(id + b)) K.set(id + b, sword(tier, b, sh)); const f = kind === 'pick' ? pick(tier) : kind === 'sword' ? null : bow(tier, p, sh); return three(id, f, b).map(([x, y, c, s]) => { if (tr) [x, y] = [y, x]; return [mx ? -x : x, my ? -y : y, c, s]; }); };
  return {get, blade, SLIM, PICK, SWORD, BOW}; })();
/* a smear: a white crescent along the tool's path, thin where it began, fat where the tool is now. Hard edges, two colours. */
const FXS = {smear(put, s, W = 0xffffff, L = 0xc3d4f2, ox = 0, oy = 0) { const [cx, cy] = s.c, [rx, ry] = s.r, [a0, a1] = s.a, cc = a1 > a0, span = Math.abs(a1 - a0);
  for (let y = -ry - 2; y <= ry + 2; y++) for (let x = -rx - 2; x <= rx + 2; x++) { const u = x / rx, v = y / ry, r = Math.hypot(u, v); if (r > 1) continue; let a = Math.atan2(v, u), p = cc ? a - a0 : a0 - a; while (p < 0) p += Math.PI * 2; p /= span; if (p > 1) continue;
    const w = s.w * (s.thin ? Math.sin(p * Math.PI) : Math.pow(p, .7) * (p > .86 ? 1 - (p - .86) * 3 : 1)), d = (1 - r) * (rx + ry) / 2; if (w < .55 || d > w) continue; if (s.thin && d > w * .75 && (x + y & 1)) continue; put(cx + x + ox, cy + y + oy, d > w - 1.6 && w > 2.4 ? L : W); } }  ,
  /* a sword's cut: exactly the way the outer half of the blade came, from where it was (h0, a0) to where it is now (h1, a1 = the tool's own angle, in sixteenths), so it always hangs on the blade and meets its tip. len = grip to tip */
  cut(put, h1, a1, s, len, W, L) { const h0 = [h1[0] + s.h[0], h1[1] + s.h[1]], N = 90; let d = a1 - s.a0; while (d > 8) d -= 16; while (d < -8) d += 16; const M = new Map();
    for (let i = 0; i <= N; i++) { const t = i / N, a = (s.a0 + d * t) * Math.PI / 8, c = Math.cos(a), n = Math.sin(a), x = h0[0] + (h1[0] - h0[0]) * t, y = h0[1] + (h1[1] - h0[1]) * t - (s.up || 0) * Math.sin(Math.PI * t), w = s.w * Math.pow(t, .75); if (w < .7) continue; for (let r = len - w + .5; r <= len + .01; r += .4) M.set(Math.round(x + c * r) + ',' + Math.round(y + n * r), r > len - Math.max(1.4, w * (.3 + .3 * t)) || t > .93 ? W : L); }
    for (const [k, c] of M) { const [x, y] = k.split(','); put(+x, +y, c); } }};
/* ---------- the walk: the run, calmer (somebody strolling through the town) ---------- */
{ const S = (a, k) => a && [Math.round(a[0] * k), Math.round(a[1] * k)], up = b => b > 0 ? 0 : b < 0 ? -1 : 0, foot = f => f && [Math.round(f[0] * .62), Math.trunc(f[1] * .55), f[2] === 3 ? 1 : f[2] || 0], arm = a => a && [Math.round(a[0] * .55), 6];
  MOVES.walkS = {v: 'S', k: MOVES.runS.k.map(K => ({b: [0, up(K.b[1])], lean: 1, nf: foot(K.nf), ff: foot(K.ff), n: arm(K.n), f: arm(K.f)}))};
  for (const v of ['F', 'B']) MOVES['walk' + v] = {v, k: MOVES['run' + v].k.map(K => ({run: 1, b: [0, up(K.b[1])], lL: S(K.lL, .6), lR: S(K.lR, .6), Ls: S(K.Ls, .5), Rs: S(K.Rs, .5)}))}; }

/* ---------- PICTURES: a person's rig, and one picture of a move, as dots. No canvas in here: the islands' own page (Parkville) uses this part too ---------- */
const ART = (() => { const R = RIG, cut = AUTO(R), VS = {F: 'front', S: 'right', B: 'back'}, idn = new Map(), SWEEP = [, [0xffffff, 0xb4c0d8], [0xffffff, 0xc3d4f2], [0xffe884, 0xf68026], [0xf0fcff, 0x7ad6fa], [0xe8ffbe, 0x5fd278]]; let n = 0;   // the sweep of a blade, in its own colours
  /* the dots of the Ember, Moonsteel and Kingstone blades that shine by themselves (the 3D place puts them back after its darkness), 255 = fully */
  const LIGHT = [, null, null, {0xfff0a8: 255, 0xffd25e: 255, 0xff9a8f: 220, 0xe8a032: 215, 0xe8505a: 170}, {0xffffff: 255, 0xb8f4ff: 255, 0x58c8f0: 200}, {0xffffff: 255, 0xb6f08a: 255, 0x5fc46f: 190}];
  const same = (a, b) => { if (a.w !== b.w || a.h !== b.h) return false; for (let i = 0; i < a.px.length; i++) if (a.px[i] !== b.px[i]) return false; return true; };
  const mir = P => { const px = new Int32Array(P.w * P.h); for (let y = 0; y < P.h; y++) for (let x = 0; x < P.w; x++) px[y * P.w + x] = P.px[y * P.w + P.w - 1 - x]; return {w: P.w, h: P.h, px}; };
  /* RGBA dots with y0 empty rows on top -> what the rig reads */
  const dots = (d, w, h, y0 = 0) => { const px = new Int32Array(w * (h - y0)); for (let i = 0, j = y0 * w * 4; i < px.length; i++, j += 4) if (d[j + 3] > 127) px[i] = d[j] << 16 | d[j + 1] << 8 | d[j + 2] | R.ON; return {w, h: h - y0, px}; };
  const hash = P => { let h = P.w * 131 + P.h; for (const p of P.px) h = Math.imul(h ^ p, 16777619) >>> 0; return h.toString(36); };
  /* get(way) = its own picture seen that way (front, right, back, left). null: nobody the scissors can handle */
  function rig(id, get, left) { const D = {F: get('front'), B: get('back')}, r = get('right'), l = left && mir(get('left')); if (left && same(r, l)) return 0; D.S = left ? l : r; for (const v of 'FSB') if (!D[v] || D[v].w > 40 || D[v].h > 50 || D[v].h < 20) return null;
    let E = EYES_OF[id], H = CHARS.find(c => c.id === id); if (left && E && l.w !== r.w) E = {F: E.F}; const c = R.build(D, H || cut(id, id, D, E, FIXC[id]), E); if (!c.V.F.E.length && !H && !E && !(FIXC[id] && FIXC[id].noeyes)) return null; c.wd = {F: D.F.w, S: D.S.w, B: D.B.w}; c.ht = {F: D.F.h, S: D.S.h, B: D.B.h}; return c; }
  /* every picture of every move has a short name of its own; equal pictures share it (a person standing still is seven pictures, not thirty) */
  for (const m in MOVES) if (MOVES[m].k) MOVES[m].k.forEach(K => { const {ms, ev, X, y, look, ...q} = K, v = q.v || MOVES[m].v, s = v + JSON.stringify(q); if (!idn.has(s)) idn.set(s, (n++).toString(36)); K.id = idn.get(s); K.w = v; K.rest = !Object.keys(q).some(k => k !== 'v' && k !== 'run'); });
  /* one picture -> {w, h, px, x, y: its corner from the middle of the feet, sh, up: how far the shoulders went, hx, hy: the head on them} */
  const frame = (rg, K, kind, tier, nofx) => { const L = R.compose(rg, {v: K.w, ...K}, {tool: K.tool && ((a, p, s, T) => TOOLS.get(kind, tier, a, p, s, T)), flash: K.flash}); const own = kind === 'sword' ? LIGHT[tier] : null, TL = L.meta.tl; let G = null; const lit = (i, a) => { (G || (G = new Uint8Array(L.length)))[i] = a; };
    if (own && TL) for (let i = 0; i < L.length; i++) if (TL[i] && L[i] === TL[i]) { const a = own[L[i] & 0xffffff]; if (a) lit(i, a); }
    if (K.fx && !nofx && K.fx.k === 'cut') { if (K.tool && L.meta.tool) { const T = TOOLS.get(kind, tier, 0), S = kind === 'sword' && SWEEP[tier] || SWEEP[2]; FXS.cut((x, y, q) => { if (!R.inb(x, y)) return; const i = R.I(x, y); if (TL[i] || K.fx.u && L[i]) return; L[i] = q | R.ON; lit(i, kind !== 'sword' ? 150 : tier > 2 ? 255 : 190); }, L.meta.tool, K.tool.a, K.fx, Math.max(...T.map(q => q[0])), ...S); } }
    else if (K.fx && !nofx) FXS.smear((x, y, q) => { if (R.inb(x, y) && !(TL && TL[R.I(x, y)]) && !(K.fx.u && L[R.I(x, y)])) { R.put(L, x, y, q | R.ON); lit(R.I(x, y), 150); } }, K.fx, ...(kind === 'sword' ? SWEEP[tier] || [] : []));
    let x0 = R.W, x1 = 0, y0 = R.H, y1 = 0; for (let y = 0, i = 0; y < R.H; y++) for (let x = 0; x < R.W; x++, i++) if (L[i]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } if (x1 < x0) return null;
    const w = x1 - x0 + 1, h = y1 - y0 + 1, px = new Int32Array(w * h); for (let y = 0; y < h; y++) px.set(L.subarray((y + y0) * R.W + x0, (y + y0) * R.W + x0 + w), y * w); let g = null; if (G) { g = new Uint8Array(w * h); for (let y = 0; y < h; y++) g.set(G.subarray((y + y0) * R.W + x0, (y + y0) * R.W + x0 + w), y * w); }
    return {w, h, px, g, x: x0 - R.OX, y: y0 - R.OY, sh: L.meta.sh, up: L.meta.up, hx: L.meta.head[0], hy: L.meta.head[1]}; };
  return {rig, frame, dots, hash, M: MOVES, VS}; })();

/* ---------- WHEN: which picture a person is in now. st = what is remembered about one person ---------- */
const PLAY = (() => { const M = MOVES, TOT = {}, now = () => performance.now(), VW = {front: 'F', back: 'B', right: 'S', left: 'S'}; for (const m in M) if (M[m].k) TOT[m] = M[m].k.reduce((a, k) => a + (k.ms || 0), 0);
  const HIT = {pick: .6, sword: 160 / 420}, BASE = {pick: 520, sword: 420};
  /* a pickaxe swing of any length: the hit always at 6 tenths of it. The white smear stays as quick as it is; a slow one waits longer at the top and leans longer on the blow */
  const pk = new Map(), pickMs = L => { L = Math.round(L); let r = pk.get(L); if (r) return r; const a = L * .6 - 50, b = L * .4, p = Math.min(1, a / 262), q = Math.min(1, b / 208); r = [50 * p, 62 * p, 0, 50, 98 * q, 45 * q, 65 * q]; r[2] = a - r[0] - r[1]; r.more = b - r[4] - r[5] - r[6]; pk.set(L, r); return r; };
  const still = {}, noFx = K => still[K.id] || (still[K.id] = {...K, fx: null, ev: null, id: K.id + 'n'});
  const make = seed => ({t: 0, ph: seed, v: 0, x: null, y: 0, ru: 0, rt: 0, ri: 0, it: 0, mv: '', act: null, sw: 0, swt: 0, hold: null, cur: null, ev: 0, foot: {n: 0, side: 1, f: 0, run: false, t: 0}});
  function play(st, move, o = {}) { let m = move; const t = now(), ms = o.ms || BASE[m]; if (/^(idle|run|walk)$/.test(m)) { st.act = null; return 0; } if (m === 'sword') { st.sw = t - st.swt < 800 ? 3 - (st.sw || 2) : 1; st.swt = t; m = 'sword' + st.sw; }
    st.act = {move, m, t: 0, at: t, ms, tier: o.tier == null ? 1 : o.tier, kind: o.tool || (/^sword/.test(move) ? 'sword' : move), hit: HIT[move] ? ms * HIT[move] : 0, on: o.onHit || null, ph: 0, L: 0, nofx: o.nofx}; return move === 'bow' ? .45 : (ms || TOT[m + 'F'] || 0) / 1000; }
  const pickAt = (K, ms, t) => { let i = 0, a = 0; for (; i < K.length - 1; i++) { a += ms ? ms[i] : K[i].ms; if (t < a) break; } return i; };
  /* dt in ms, dir on the screen, walk, sp = px of the picture a second */
  function step(st, dt, dir, walk, sp, o = {}) { const V = VW[dir] || 'F'; let A = st.act; if (o.side && A && A.move === 'sword') A.m = 'sword' + ((V === 'S' && dir === 'right') === o.side > 0 ? 1 : 2); let K = null, ev = null, y = 0, kind = null, tier = 1, top = '';
    const N = o.calmRun ? '2' : ''; if (!N && st.ri > 5) st.ri = 5;   // the calmer run (moves.js: M.calm)
    const r0 = st.ri, ru0 = st.ru;
    if (walk && N) { const slow = sp < (st.mv === 'walk' ? 54 : 47), ms = slow ? Math.max(62, Math.min(150, 3000 / Math.max(20, sp))) : Math.max(44, Math.min(125, 6000 / sp)); if (!st.ru) { st.ru = 1; st.rt = 0; st.ri = 1; } st.rt += dt; if (st.rt >= ms) { const s = Math.min(3, Math.floor(st.rt / ms)); st.ri = (st.ri + s) % 8; st.rt %= ms; ev = M['run2' + V].k[st.ri].ev && !slow ? 'puff' : null; } st.mv = slow ? 'walk' : 'run'; st.it = 0; }
    else if (walk) { const slow = sp < 50, ms = slow ? Math.max(95, Math.min(150, 4600 / Math.max(20, sp))) : Math.max(48, Math.min(115, 5500 / sp)); if (!st.ru) { st.ru = 1; st.rt = 0; st.ri = 5; } st.rt += dt; if (st.rt >= ms) { const s = Math.min(3, Math.floor(st.rt / ms)); st.ri = (st.ri + s) % 6; st.rt %= ms; ev = M['run' + V].k[st.ri].ev && !slow ? 'puff' : null; } st.mv = slow ? 'walk' : 'run'; st.it = 0; } else { st.ru = 0; st.mv = 'idle'; st.it += dt; }
    const leg = walk ? M[st.mv + N + V].k[st.ri] : null; if (walk) land(st, N, V, dir, r0, ru0, !!A && /hurt|jump/.test(A.move));
    if (A) { if (A.k != null) { A.t = A.move === 'bow' ? A.k < 1 ? A.k * 449 : 450 + (now() - A.at) % 3000 : A.k * A.ms; if (now() - A.seen > 140) A = st.act = null; } else if (!o.freeze) A.t += dt; }
    if (A && A.move === 'bow') { const B = M['bow' + V], k = B.k; if (A.ph < 2) { const T = TOT.bowS - 0, d = 450; if (A.t < d) K = k[pickAt(k.slice(0, 4), null, A.t)]; else { K = k[(A.t - d) % 150 < 90 ? 4 : 5]; if (A.t > 9000) A = st.act = null; } } else { const t = A.t - A.L; if (t > 270) A = st.act = null; else K = k[6 + pickAt(k.slice(6), null, t)]; } if (K && A && A.a != null) K = aim(K, V, dir, A.a); }
    else if (A) { const B = M[A.m + V] || M[A.m + 'F'], ms = A.move === 'pick' ? pickMs(A.ms) : null, T = A.ms || TOT[A.m + V] || TOT[A.m + 'F'], s = ms ? 1 : T / (TOT[A.m + V] || T); if (A.t >= T) { A = st.act = null; } else if (ms) { let t = A.t, h = A.ms * .6 + ms[4]; if (ms.more > 0 && t >= h) { if (t < h + ms.more) K = noFx(B.k[4]); else t -= ms.more; } K = K || B.k[pickAt(B.k, ms, t)]; } else K = B.k[pickAt(B.k, null, A.t / s)]; if (K) y = K.y || 0; }
    if (A && A.on && A.hit && A.t >= A.hit) { const f = A.on; A.on = null; try { f(); } catch (e) {} }
    if (A && K) { if (st.cw) st.cw.off = 1; kind = K.tool ? A.kind : null; tier = A.tier; if (leg && K.w !== 'x' && !/hurt|jump/.test(A.move)) { const G = K.w === V ? leg : M[st.mv + N + K.w].k[st.ri], id = K.id + '.' + G.id; K = LEG.get(id) || LEG.set(id, K.w === 'S' ? {...K, nf: G.nf, ff: G.ff, nk: G.nk, fk: G.fk, b: [(K.b || [0])[0], G.b[1]], sq: 0, id, rest: 0} : {...K, lL: G.lL, lR: G.lR, run: 1, id, rest: 0}).get(id); } if (N && kind === 'sword') { const id = K.id + '_'; K = LEG.get(id) || LEG.set(id, {...K, tool: {...K.tool, bl: TIP[K.tool.a & 15], sw: 1}, id, rest: 0}).get(id); } return {K, y, kind, tier, ev, nofx: A.nofx && K.fx ? 1 : 0}; }
    if (leg) K = leg; else { const B = M['idle' + V]; let t = (st.it + st.ph) % TOT['idle' + V], i = pickAt(B.k, null, t); K = B.k[i]; if (K.look && (o.calm || st.hold)) K = M.idleF.k[0]; }
    if (st.hold && N && M.carry2[st.hold.kind]) { const q = carry(st, dt, M.carry2[st.hold.kind], K, leg, dir, o.plain), g = st.hold.kind === 'sword' && !o.plain ? glint(st, dt) : 0, id = K.id + q[0] + st.hold.kind + (g || ''); K = LEG.get(id) || LEG.set(id, {...K, ...q[1], ...(g ? {tool: {...q[1].tool, gl: g / 6}} : null), id, rest: 0}).get(id); kind = st.hold.kind; tier = st.hold.tier; }
    else if (st.hold) { const C = M.carry[st.hold.kind][K.w], id = K.id + '+' + st.hold.kind; K = LEG.get(id) || LEG.set(id, {...K, ...C, id, rest: 0}).get(id); kind = st.hold.kind; tier = st.hold.tier; }
    return {K, y, kind, tier, ev, nofx: 0}; }
  /* the bow held at any angle (a: 0 = right, a quarter turn = down the screen), in sixteenths: from the side both hands turn about the shoulder, from the front and the back the bow leans until its arrow points there */
  const TAU = Math.PI * 2, aim = (K, V, dir, a) => { if (!K.tool) return K; const mid = V === 'S' ? 0 : V === 'F' ? Math.PI / 2 : -Math.PI / 2; if (dir === 'left') a = Math.PI - a; let d = ((a - mid + Math.PI) % TAU + TAU) % TAU - Math.PI; const m = V === 'S' ? 2 : 1, n = Math.max(-m, Math.min(m, Math.round(d * 8 / Math.PI))); if (!n) return K; const id = K.id + 'a' + n; let Q = LEG.get(id); if (Q) return Q; const T = K.tool, t16 = (T.a + n + 16) & 15; Q = {...K, id, rest: 0};
    if (V !== 'S') Q.tool = {...T, a: t16, p: T.p % 100 + (V === 'F' ? n > 0 ? 200 : 100 : n < 0 ? 100 : 200)}; else { const c = Math.cos(n * Math.PI / 8), s = Math.sin(n * Math.PI / 8), f = K.f, L = Math.min(f[0], 13), w = (x, y) => [Math.round(x * c - y * s), Math.round(x * s + y * c)]; Q.tool = {...T, a: t16}; Q.f = [...w(L, f[1]), 1]; if (K.n && f[2]) Q.n = w(K.n[0], K.n[1]); } LEG.set(id, Q); return Q; };
  /* the carried weapon: up or low, and the few pictures between them (setting off, stopping, turning round). Gives a short name and what to lay over the picture */
  const CARRY_MS = 52; function carry(st, dt, C, K, leg, dir, plain) { const w = K.w, low = !!leg && st.mv === 'run', c = st.cw || (st.cw = {low, kind: C, dir, go: '', t: 0}); if (c.kind !== C || c.off) { c.go = c.off && low ? 'down' : ''; c.t = CARRY_MS - dt; c.kind = C; c.low = low; c.off = 0; c.dir = dir; }   // after a swing: on from the low half of the way back
    if (c.low !== low) { c.low = low; c.go = low ? 'down' : 'lift'; c.t = 0; } else if (c.dir !== dir) { if (!c.go) { c.go = 'turn'; c.t = 0; } } else c.t += dt; c.dir = dir;
    if (plain) c.go = '';   // the others: straight up or straight low (each of these pictures would be made for a twentieth of a second)
    if (c.go) { const L = ((c.go === 'turn' ? (C.turn || {})[low ? 'low' : 'up'] : C[c.go]) || {})[w], i = Math.floor(c.t / CARRY_MS); if (L && i < L.length) return [c.go[0] + (low ? 1 : 0) + i, L[i]]; c.go = ''; }
    const k = low ? 'run' : leg && C.walk ? 'walk' : 'up', L = C[k][w], i = leg ? st.ri % L.length : 0; return [k[0] + i, L[i]]; }
  /* now and then a little light runs down the blade */
  const glint = (st, dt) => { st.gl = (st.gl == null ? st.ph % 3800 : st.gl) + dt; if (st.gl > 4200) st.gl = 0; return st.gl < 270 ? 1 + Math.floor(st.gl / 45) : 0; };
  /* the same new sword in a swing: where the point is, for each sixteenth of a turn */
  const TIP = Array.from({length: 16}, (_, a) => { const q = (a & 3) === 0 ? [20, 0] : (a & 3) === 2 ? [14, 14] : (a & 7) === 1 || (a & 7) === 7 ? [18, 7] : [7, 18], t = a * Math.PI / 8, c = Math.cos(t), n = Math.sin(t); return [Math.abs(c) < .01 ? 0 : Math.sign(c) * (a & 3 || (a & 7) === 0 ? q[0] : q[1]), Math.abs(n) < .01 ? 0 : Math.sign(n) * (a & 3 ? q[1] : 20)]; });
  /* A FOOT LANDS: counted at the very picture where it first touches the ground (the calm run and the stroll: pictures 0 and 4; the older ones as they were drawn), also when a slow frame jumped over that picture, and for the first step of all the moment they set off. st.foot is what ANIM.foot gives away */
  const LAND = {run2: [0, 4], walk2: [0, 4], S: [1, 4], x: [0, 3]}, land = (st, N, V, dir, r0, ru0, up) => { const L = LAND[st.mv + N] || LAND[V === 'S' ? 'S' : 'x'], k = M[st.mv + N + V].k, F = st.foot, t = now(); let a = -1;
    if (!ru0) { if (N && t - F.t > 200) a = 0; } else if (st.ri !== r0) for (let i = r0; i !== st.ri;) { i = (i + 1) % k.length; if (i === L[0]) a = 0; else if (i === L[1]) a = 1; }
    if (a < 0 || up) return; const p = ru0 ? k[L[a]] : k[st.ri]; F.n++; F.t = t; F.run = st.mv === 'run';   // a = 0: the far foot from the side, the one on the left of the picture from the front and the back
    F.side = V === 'S' ? (dir === 'left' ? 1 : -1) * (a ? -1 : 1) : (V === 'F' ? 1 : -1) * (a ? -1 : 1); F.f = V === 'S' ? (a ? p.nf : p.ff)[0] : 0; };
  const LEG = new Map(), calm = id => M.calm === true || !!id && M.calm.includes(id.replace(/^npc_/, ''));
  return {make, play, step, calm, VW, HIT, BASE, now, pickMs, hitAt: (m, ms) => (ms || BASE[m] || 0) * (HIT[m] || 0) / 1000}; })();
/* ---------- IN THE GAME: drawChar (index.html) asks key() / draw(). The islands' page has its own small part at the end ---------- */
const ANIM = (() => { const NO = /^(creep|sheik|ufo|car|godfather|stag|brinekin|ghostpirate|joe|king|pip|smith|dale0)$/, IN = typeof SP !== 'undefined', now = PLAY.now, ST = new WeakMap(), NM = new Map(), RG = new Map(); let sc = null, sx = null, bud = 0, budT = 0, sweepT = 0, count = 0;
  const api = {on: true, ART, PLAY, count: () => [RG.size, count]};
  const inGame = () => typeof WL !== 'undefined' && WL.me;
  /* who can: a person with four pictures of their own */
  const bad = new Set(), can = n => !!n && !NO.test(n) && !bad.has(n) && !!SP[n] && !(typeof STACK !== 'undefined' && STACK[n]) && !(typeof FLY !== 'undefined' && FLY[n]) && !(typeof WARD !== 'undefined' && WARD[n]) && !!(SP[n].front && SP[n].front.frames && SP[n].back && SP[n].right && SP[n].left);
  /* its own picture as it lies in memory (makeDir's first frame: untouched, PAD rows under the top), read through one little sheet so the game's canvases stay where they are */
  function own(n, dir) { const d = SP[n][dir], im = d.frames[0][0]; if (!sc) { sc = document.createElement('canvas'); sc.width = 48; sc.height = 60; sx = sc.getContext('2d', {willReadFrequently: true}); } if (im.width > 48 || im.height > 60) return {w: 99, h: 99, px: new Int32Array(1)}; sx.clearRect(0, 0, 48, 60); if (d.flip) { sx.save(); sx.translate(im.width, 0); sx.scale(-1, 1); sx.drawImage(im, 0, 0); sx.restore(); } else sx.drawImage(im, 0, 0); return ART.dots(sx.getImageData(0, 0, im.width, im.height).data, im.width, im.height, PAD); }
  const room = me => { const t = now(); if (t - budT > 7) { budT = t; bud = 0; } return me || bud < 1; };
  function person(n, left, me) { let r = RG.get(n); if (!r || r.sp !== SP[n]) { if (!room(me)) return null; bud++; let g = null; try { g = ART.rig(n.replace(/^npc_/, ''), d => own(n, d)); } catch (e) { console.warn('anim', n, e); } if (!g) { bad.add(n); return null; } RG.set(n, r = {sp: SP[n], S: g, L: undefined, P: new Map(), used: 0}); }
    if (left && r.L === undefined) { if (!room(me)) return null; bud++; let g = 0; try { g = ART.rig(n.replace(/^npc_/, ''), d => own(n, d), 1); } catch (e) {} r.L = g || null; } r.used = now(); return r; }
  const paint = (F, g) => { const c = document.createElement('canvas'); c.width = F.w; c.height = F.h; const x = c.getContext('2d'), I = x.createImageData(F.w, F.h), d = new Uint32Array(I.data.buffer); for (let i = 0; i < d.length; i++) { const p = F.px[i]; if (p && (!g || g[i])) d[i] = (g ? g[i] : 255) << 24 | (p & 255) << 16 | p & 0xff00 | p >> 16 & 255; } x.putImageData(I, 0, 0); return c; };
  /* pictures nobody used for a while go (yours stay a little longer) */
  function sweep(t) { sweepT = t; const me = inGame() && WL.me && ST.get(WL.me), mine = me && me.name; let all = []; count = 0; for (const [n, r] of RG) { for (const [k, p] of r.P) if (t - p.used > (n === mine ? 30000 : 9000)) r.P.delete(k); else { count++; if (n !== mine) all.push([p.used, r, k]); } if (t - r.used > 60000 && !r.P.size) RG.delete(n); }
    if (count > 340) { all.sort((a, b) => a[0] - b[0]); for (const [, r, k] of all.slice(0, count - 300)) { r.P.delete(k); count--; } } }
  const who = c => { const o = c.e || c.p; if (o && typeof o === 'object') { let s = ST.get(o); if (!s) ST.set(o, s = PLAY.make(Math.random() * 4000)); return s; } if (c.phase == null || !inGame()) return null; const k = c.name + c.phase; let s = NM.get(k); if (!s) { if (NM.size > 60) NM.clear(); NM.set(k, s = PLAY.make(Math.random() * 4000)); } return s; };
  const at = m => { let s = ST.get(m); if (!s) ST.set(m, s = PLAY.make(Math.random() * 4000)); return s; };
  const armed = m => { if (!window.ARMS || m !== WL.me || !ARMS.hand) return null; const h = ARMS.hand(); if (h !== 'sword' && h !== 'bow' || ARMS.drawn && !ARMS.drawn(m)) return null; if (!(typeof MINE !== 'undefined' && m.loc === MINE || typeof FOREST !== 'undefined' && m.loc === FOREST || typeof SOUTH !== 'undefined' && m.loc === SOUTH)) return null; return {kind: h, tier: (GOLD.kit && GOLD.kit[h === 'sword' ? 'sw' : 'bw']) | 0 || 1}; };
  const ph = typeof document !== 'undefined' && document.getElementById('phone');
  /* what c looks like now: a short name, or null = the game's own old picture. Once a frame for each person */
  api.key = c => { if (!api.on || !c || c.pose || c.head || c.cover || c.sleep || c.seaW || c.w3cut || c.w3t || c.fly || !can(c.name) || c.e && (c.e.car || c.e.fly === 'm' || c.e.ab || c.e.seat || c.e.ko || c.e.fish)) return null; const st = who(c); if (!st) return null; const t = now(), o = c.e, me = !!o && inGame() && o === WL.me; if (me) glad(t); if (me && typeof FISH !== 'undefined' && FISH.on && !(st.act && st.act.move === 'jump')) return null; if (!me && inGame() && (Math.abs(c.x - WL.me.x) > 300 || Math.abs(c.y - WL.me.y) > 330)) return null;
    let dt = st.t ? t - st.t : 0; if (dt > 400) { dt = 0; st.x = null; st.act = st.act && st.act.move !== 'bow' && t - st.act.at < 300 ? st.act : null; } st.t = t; st.name = c.name; const x = o ? o.x : c.x, y = o ? o.y : c.y;
    if (st.x != null && dt > 0) { const d = Math.hypot(x - st.x, y - st.y); if (d < 30) st.v += (d / dt * 1000 - st.v) * Math.min(1, dt / 90); } st.x = x; st.y = y; if (!c.walk) st.v = 0; else if (st.v < 15 && !st.ru) st.v = 70;
    if (me) { st.hold = armed(o); if (st.act && st.act.move === 'bow' && st.act.ph < 2 && window.ARMS && ARMS.S && !ARMS.S.B && st.act.k == null && st.act.t > 60) st.act = null; }
    const big = o && typeof MINE !== 'undefined' && o.loc === MINE ? 2 : 1, q = PLAY.step(st, dt, c.dir, !!c.walk, st.v * big, {calmRun: PLAY.calm(c.name), plain: !me /* the little light on the blade is for your own sword: six more pictures of every step for everybody was too much */, calm: ph && ph.classList.contains('hasTalk'), side: me && window.ARMS && ARMS.S && ARMS.S.A && !ARMS.S.A.pk ? ARMS.S.A.side : 0, freeze: me && window.ARMS && ARMS.still && ARMS.still()}), left = c.dir === 'left', r = person(c.name, left, me); if (!r) return null; if (q.ev && o) dust(o, me);
    const g = left && r.L || r.S, id = (left && r.L ? 'L' : '') + q.K.id + (q.kind ? q.kind[0] + q.tier : '') + (q.nofx ? 'x' : ''); let P = r.P.get(id); if (!P) { if (!room(me)) return st.cur && st.cur.n === c.name ? st.cur.k : null; bud++; let F = null; try { F = ART.frame(g, q.K, q.kind, q.tier, q.nofx); } catch (e) { console.warn('anim', c.name, q.K.id, e); } if (!F) { bad.add(c.name); return null; } P = {c: paint(F), G: F.g ? paint(F, F.g) : null, x: F.x, y: F.y, w: F.w, h: F.h, sh: F.sh, up: F.up, hx: F.hx, hy: F.hy, T: null, used: t}; r.P.set(id, P); } P.used = t; if (t - sweepT > 1000) sweep(t);
    const v = q.K.w, L = st.cur || (st.cur = {}); L.n = c.name; L.P = P; L.g = g; L.v = v; L.mir = left; L.y = q.y; L.act = !!st.act || !!st.hold; L.k = id + (left ? '<' : '>') + q.y + (L.act ? '!' : ''); L.at = t; return L.k; };
  /* draws it at c's feet; the same answer drawChar gives, and an: where head and shoulders are now (for a hat) */
  api.draw = c => { if (!api.on || c.an === 0) return null; if (c.an == null && !api.key(c)) return null; const st = who(c), L = st && st.cur; if (!L || L.n !== c.name) return null; const P = L.P, g = L.g, v = L.v, w = g.wd[v], cx = g.V[v].cx, s = SP[c.name][c.dir] || SP[c.name].front, W0 = s.w, H0 = s.h, fx = XP(c.x), fy = YP(c.y), al = c.alpha ?? 1, lift = Math.round(c.lift || 0), by = fy - H0 + 1 - lift, x0 = fx - Math.floor(w / 2), X = L.mir ? x0 + w - 1 - cx - P.x - P.w + 1 : x0 + cx + P.x, Y = fy - lift - L.y + P.y;
    if (!c.noShadow) shadow(fx, fy, Math.max(3, W0 * .3), Math.max(1.5, W0 * .09), .35 * al); let im = P.c; if (c.tint) { if (!P.T || P.T.k !== c.tint) { const [col, a] = c.tint.split('|'), q = document.createElement('canvas'); q.width = P.w; q.height = P.h; const x = q.getContext('2d'); x.drawImage(im, 0, 0); x.globalCompositeOperation = 'source-atop'; x.globalAlpha = +a; x.fillStyle = col; x.fillRect(0, 0, P.w, P.h); P.T = {k: c.tint, c: q}; } im = P.T.c; }
    lx.globalAlpha = al; if (L.mir) { lx.save(); lx.translate(X + P.w, Y); lx.scale(-1, 1); lx.drawImage(im, 0, 0); lx.restore(); } else lx.drawImage(im, X, Y); lx.globalAlpha = 1; const m = L.mir ? -1 : 1, bx = fx - Math.floor(W0 / 2);
    return {top: by + PAD, cx: fx, lit: P.G ? {c: P.G, x: X, y: Y, mir: L.mir} : null, box: L.act ? [fx - 34, by - 16, fx + 34, fy + 14] : [bx, by, bx + W0, by + H0], an: {dir: v === 'S' ? L.mir ? 'left' : 'right' : v === 'F' ? 'front' : 'back', top: by + PAD, bot: by + H0 - 1, x: (P.sh + P.hx) * m, y: P.up + P.hy - L.y, bx: Math.round(P.sh * .6) * m, up: P.up, ly: L.y}}; };
  /* dust from the feet: bits in the 3D world, the old little puffs in the flat one. Out of doors only */
  let dn = 0, dT = 0; const DUST = [[196, 178, 146], [222, 208, 178]], SNOW = [[214, 232, 248], [240, 248, 255]], ROCK = [[120, 112, 128], [150, 142, 158]];
  function dust(e, me) { if (!inGame() || e.air || e.fly || e.loc !== WL.me.loc || !me && (Math.abs(e.x - WL.me.x) > 130 || Math.abs(e.y - WL.me.y) > 110) || !(window.P3 && P3.on())) return; const mine = typeof MINE !== 'undefined' && e.loc === MINE, out = e.loc === -1 || mine || typeof SOUTH !== 'undefined' && e.loc === SOUTH || typeof FOREST !== 'undefined' && e.loc === FOREST; if (!out) return; const H = W3D.cur && W3D.cur.H; if (me && H && H.me && H.me.y === H.WADE) return; const t = now(); if (t - dT > 1000) { dT = t; dn = 0; } if (++dn > 16) return;
    const D = {front: [0, 1], back: [0, -1], left: [-1, 0], right: [1, 0]}[e.dir] || [0, 1], C = mine ? ROCK : DUST, u = mine ? .5 : 1; for (let i = 0; i < 2; i++) P3.part(e.x - D[0] * 4 * u + (Math.random() - .5) * 5 * u, e.y - D[1] * 3 * u + (Math.random() - .5) * 3 * u, 1, {vx: -D[0] * 9 + (Math.random() - .5) * 10, vz: -D[1] * 9 + (Math.random() - .5) * 6, vy: 9 + Math.random() * 9, g: 18, l: .34 + Math.random() * .14, f: .3, s: i ? 1 : 2, c: C[i]}); }

  /* a prize, a fish, a win on the wheel: when its card is put away you jump for joy */
  let joyAt = 0, joyN = 0, joyOn = 0; const JOY_FN = {fishCard: i => typeof FISHES === 'undefined' || !FISHES[i] || FISHES[i].rar !== 'junk', showWin: () => 1, wheelShow: () => 1, itemGot: () => 1};
  function glad(t) { if (joyOn < 2) { joyOn++; for (const n in JOY_FN) { const f = window[n]; if (typeof f !== 'function' || f.joy) continue; const w = window[n] = function (...a) { try { if (JOY_FN[n](...a)) joyAt = now(); } catch (e) {} return f.apply(this, a); }; w.joy = 1; } }
    if (!joyAt || t < joyN) return; joyN = t + 150; if (t - joyAt > 40000) { joyAt = 0; return; } if (t - joyAt < 300 || document.querySelector('.modal.on,#winFx.on,#wheelWin.on') || typeof FISH !== 'undefined' && FISH.on || ph && ph.classList.contains('hasTalk')) return; joyAt = 0; api.play(WL.me, 'jump'); }
  /* the others see it too: only the move's name goes with your place (netM / the roster, index.html), and only when somebody is where you are */
  let mvN = 0, mvO = null; const near = () => { try { if (!NET.on) return false; for (const e of NET.ents.values()) if (e.loc === WL.me.loc) return true; } catch (e) {} return false; };
  api.tell = (m, tier) => { if (!near()) return; mvO = {m, t: tier | 0, n: mvN = mvN % 999 + 1}; if (typeof netMove === 'function') netMove(); };
  api.out = () => { if (!api.on || !inGame()) return null; const h = armed(WL.me); return h || mvO ? {h: h ? h.kind[0] + h.tier : '', ...(mvO || {m: '', t: 0, n: 0})} : null; };
  api.in = (e, v) => { if (!e) return; const s = at(e), H = {s: 'sword', b: 'bow'}[v && v.h && String(v.h)[0]]; s.hold = H ? {kind: H, tier: Math.max(1, Math.min(5, +String(v.h).slice(1) || 1))} : null; const n = v && +v.n || 0, was = e.mvn; e.mvn = n; if (was == null || !n || n === was || !api.on) return; const T = Math.max(0, Math.min(10, v.t | 0));
    if (v.m === 'loose') { if (!s.act || s.act.move !== 'bow') PLAY.play(s, 'bow', {tier: T || 1}); s.act.ph = 2; s.act.L = s.act.t; } else if (v.m === 'pick') { let ms = 520; try { ms = MR.swing[T - 1] || 520; } catch (q) {} PLAY.play(s, 'pick', {tier: T || 1, ms}); } else if (/^(sword|bow|jump|hurt)$/.test(v.m)) PLAY.play(s, v.m, {tier: T || 1}); };

  /* ---------- the moves, for the rest of the game ---------- */
  api.can = can; api.ok = m => !!(api.on && m && can(m.name && SP[m.name] ? m.name : typeof PEOPLE !== 'undefined' && PEOPLE[m.i] ? PEOPLE[m.i].skin : ''));
  api.play = (m, move, o) => { if (!api.on || !m) return 0; o = o || {}; const kind = o.tool || move, s = at(m); let tier = o.tier; if (kind === 'pick') tier = (tier == null ? typeof GOLD !== 'undefined' ? GOLD.pick | 0 : 0 : tier) + 1; const r = PLAY.play(s, move, {...o, tier, ms: o.ms || (move === 'pick' && inGame() && m === WL.me && typeof SW === 'function' ? SW() * 1000 : 0)}); if (inGame() && m === WL.me && /^(sword|bow|jump|hurt)$/.test(move) && api.tell) api.tell(move, tier); return r; };
  /* a move whose clock somebody else keeps (the mine's pickaxe): k = 0..1, every frame */
  api.sync = (m, move, k, o = {}) => { if (!api.on || !m || !api.ok(m)) return false; const s = at(m), a = s.act, t = now(), T = move === 'pick' ? (o.tier | 0) + 1 : o.tier | 0 || 1, bow = move === 'bow'; if (bow && a && a.move === move && a.ph === 2) return true; if (inGame() && m === WL.me && (!a || a.move !== move || a.k == null || k < a.k - .3)) api.tell(move, T); if (!a || a.move !== move || a.k == null) { if (a && /hurt/.test(a.move)) return true; PLAY.play(s, move, {tier: T, ms: o.ms, tool: o.tool}); } if (o.a != null) s.act.a = o.a; s.act.k = k; s.act.seen = t; s.act.ms = o.ms || s.act.ms; s.act.tier = T; return true; };
  /* where a bow that is being drawn (play) points: every frame, a = 0 right, a quarter turn = down the screen */
  api.aim = (m, a) => { const s = m && ST.get(m); if (s && s.act && s.act.move === 'bow') { s.act.a = a; return true; } return false; };
  api.stop = m => { const s = m && ST.get(m); if (s) s.act = null; }; api.phase = (m, p) => { const s = m && ST.get(m); if (s && s.act && s.act.move === 'bow' && p === 'loose') { if (s.act.k != null) { s.act.k = null; if (!(s.act.t >= 0)) s.act.t = 0; } s.act.ph = 2; s.act.L = s.act.t; if (m === (inGame() && WL.me) && api.tell) api.tell('loose', s.act.tier); } };
  api.hold = (m, kind, tier) => { if (m) at(m).hold = kind === 'sword' || kind === 'bow' || kind === 'pick' ? {kind, tier: tier || 1} : null; };
  /* when a foot comes down (the sound of it, the print it leaves). m = the person (e), or the thing that is drawn (c) when there is none. null = not drawn here in the last moment; else always the same little object: n = feet down so far, side = -1 their left, 1 their right, f = how far ahead of their feet point it came down (dots of the picture, along the way they go; 0 from the front and the back, where the picture keeps both feet under them), run, t = when (performance.now) */
  api.foot = m => { if (!api.on || !m) return null; const s = ST.get(m) || m.p && typeof m.p === 'object' && ST.get(m.p) || m.phase != null && NM.get(m.name + m.phase); return !s || !s.cur || now() - s.cur.at > 300 || m.car || m.seat || m.fish || m.ko || m.ab || m.fly === 'm' ? null : s.foot; };
  api.busy = (m, move) => { const s = m && ST.get(m); return !!(s && s.act && now() - s.t < 300 && (!move || s.act.move === move)); };
  api.hitAt = (m, ms) => PLAY.hitAt(m, ms || (m === 'pick' && typeof SW === 'function' && typeof GOLD !== 'undefined' ? SW() * 1000 : 0)); api.drawn = m => { if (!api.ok(m)) return false; const s = ST.get(m); return !s || !s.t || !!(s.cur && now() - s.cur.at < 400); };
  if (!IN) { api.on = false; }
  return api; })();
if (typeof window !== 'undefined') window.ANIM = ANIM;
}
