/* A COPY of ../uiart.js, made by tools/make_uiart.py. Change uiart.js, then run that. */
/* ================= THE UI'S PIXELS (31 Dec 2026) =================
   Chris: "completely overhaul the UI ... I really want it to feel handcrafted ... keep the same color scheme that we have with the navies, the whites ... try something like the book chapter thing".
   Everything the menus are made of is drawn here, dot by dot, in code: the navy book, the frames, the buttons, the slots, the plates. One art pixel = 2 css pixels, everywhere, no other size.
   Nothing is fetched (a lost file once left buttons empty on his phone). Shared by the game (book.js) and the 3D places (island/uiarts.js is a copy, tools/make_uiart.py). Rules and palette: mafia2-art/ui2/BRIEF.md */
window.UIART = (() => {
  const K = '#0d0b1f', N = ['#0d0b1f', '#171534', '#20204a', '#2b2f63', '#3a427d', '#525da0', '#7c8ac6', '#b3bfe6', '#e3e9fb', '#ffffff'], G = ['#fff0a8', '#ffd25e', '#e8a032', '#a8602a', '#5e3020'];
  const RAMP = {navy: ['#7c8ac6', '#4a5599', '#3a427d', '#2b2f63', '#1c1d45'], gold: ['#fff6cc', '#ffe48a', '#ffd25e', '#e8a032', '#a8602a'], red: ['#ffc0b4', '#f77a78', '#e8505a', '#c23a50', '#7c2244'], green: ['#d8ffb4', '#8ade80', '#5fc46f', '#3da263', '#1f6a56'],
    blue: ['#d4f8ff', '#86dcf8', '#4fb8ec', '#2f80c8', '#264a8a'], off: ['#6a7092', '#4c5178', '#434869', '#363a5a', '#25284a'], white: ['#ffffff', '#ffffff', '#e3e9fb', '#b3bfe6', '#7c8ac6']};
  const cv = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, w | 0); c.height = Math.max(1, h | 0); return c; };
  const R = (x, c, a, b, w, h) => { if (w > 0 && h > 0) { x.fillStyle = c; x.fillRect(a, b, w, h); } };
  const CUT = [[], [1], [2, 1], [3, 1, 1], [4, 2, 1, 1], [5, 3, 2, 1, 1]];
  /* a filled box with stepped corners */
  const box = (x, c, a, b, w, h, k = 2) => { const q = CUT[k]; for (let i = 0; i < q.length; i++) { R(x, c, a + q[i], b + i, w - 2 * q[i], 1); R(x, c, a + q[i], b + h - 1 - i, w - 2 * q[i], 1); } R(x, c, a, b + q.length, w, h - 2 * q.length); };
  const grid = (x, rows, pal, ox, oy, fx, fy) => rows.forEach((r, j) => [...r].forEach((ch, i) => { const c = pal[ch]; if (c) { x.fillStyle = c; x.fillRect(ox + (fx ? r.length - 1 - i : i), oy + (fy ? rows.length - 1 - j : j), 1, 1); } }));
  /* a picture as an address, made 6 times bigger so that a border image stays sharp on every phone */
  const big = (c, k = 6) => { const b = cv(c.width * k, c.height * k), x = b.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(c, 0, 0, b.width, b.height); return b.toDataURL(); };

  /* ---------- THE BOOK ---------- */
  const PG = {a: '#282c5e', b: '#22254f', c: '#1c1e43', hi: '#363c78', l: '#454e8e', L: '#6472b4'};   // the page, its shade by the fold, its lines
  const ORN = ['.......lllll', '.......l....', '..lLl..l....', '..LLL..l....', '..lLl..l....', '.......l....', '.......l....', 'llllllll....', 'l...........', 'l...........', 'l...........', 'l...........'];
  const GC = ['...KKKKKKK..', '.KKhhhhhgKK.', '.KhGGGGGGgdK', 'KhGGGGGGgdK.', 'KhGGhhGgdK..', 'KhGGhKgdK...', 'KhGGGgdK....', 'KhGGgdK.....', 'KgGgdK......', 'KKgdK.......', '.KdK........', '..K.........'];
  const gcPal = {K, h: G[0], G: G[1], g: G[2], d: G[3]};
  function page(x, a, b, w, h, fold) {   // one page: fold = 'l' or 'r' (where it goes into the spine)
    R(x, PG.a, a, b, w, h); R(x, PG.hi, a, b, w, 1);
    const s = fold === 'n' ? [] : [[4, PG.c], [5, 'd'], [5, PG.b], [6, 'e']]; let o = 0; for (const [n, c] of s) { for (let i = 0; i < n; i++, o++) { const X = fold === 'l' ? a + o : a + w - 1 - o; if (c === 'd' || c === 'e') { const A = c === 'd' ? PG.c : PG.b, B = c === 'd' ? PG.b : PG.a; R(x, B, X, b, 1, h); x.fillStyle = A; for (let y = b + ((i + 0) % 2 ? 1 : 0); y < b + h; y += 2) if (i < 2 || (y >> 1) % 2) x.fillRect(X, y, 1, 1); } else R(x, c, X, b, 1, h); } }
    const q = 4, e = 5, X = a + (fold === 'l' ? e : q), W = w - q - e, Y = b + q, H = h - 2 * q;   // the line round the page, a flourish in each corner
    R(x, PG.l, X + 12, Y, W - 24, 1); R(x, PG.l, X + 12, Y + H - 1, W - 24, 1); R(x, PG.l, X, Y + 12, 1, H - 24); R(x, PG.l, X + W - 1, Y + 12, 1, H - 24);
    for (const fx of [0, 1]) for (const fy of [0, 1]) grid(x, ORN, {l: PG.l, L: PG.L}, fx ? X + W - 12 : X, fy ? Y + H - 12 : Y, fx, fy);
  }
  function edges(x, a, b, w, h, side) {   // the other pages, seen from the side: white paper. side: -1 left, 1 right
    const c = [N[7], N[8], N[6], N[8]]; for (let i = 0; i < 4; i++) { const X = side > 0 ? a + w - 1 - i : a + i; R(x, c[i], X, b + 1 + i, 1, h - 1 - 2 * i + 1); } for (let i = 0; i < 4; i++) R(x, c[i], a + (side < 0 ? i : 0), b + h - 1 - i, w - i, 1); }
  /* w, h in art pixels. two: both pages (sideways), else the right-hand page with the spine on the left */
  function book(w, h, two) { const c = cv(w, h), x = c.getContext('2d');
    box(x, K, 0, 0, w, h, 3); box(x, N[4], 1, 1, w - 2, h - 2, 2); R(x, N[5], 3, 1, w - 6, 1); R(x, N[3], 3, h - 3, w - 6, 1); R(x, N[2], 3, h - 2, w - 6, 1);
    const cover = (a, b2) => { for (let i = a; i < b2; i += 3) R(x, N[3], i, h - 3, 1, 1); }; cover(4, w - 4);
    if (!two) { const sp = 8; R(x, N[5], 1, 3, 1, h - 6); R(x, K, sp - 1, 2, w - sp - 3 + 1, h - 6); edges(x, sp, 3, w - sp - 4, h - 7, 1); R(x, K, sp, 3, w - sp - 8, h - 11 + 0); page(x, sp, 3, w - sp - 9, h - 12, 'l');
      R(x, K, w - 4, 4, 1, h - 8); R(x, N[2], 5, 2, 2, h - 4); R(x, N[3], 4, 2, 1, h - 4); R(x, N[6], 2, 4, 1, h - 9); for (const y of [16, h - 22]) { R(x, K, 1, y - 1, sp - 2, 6); R(x, G[1], 1, y, sp - 2, 1); R(x, G[2], 1, y + 1, sp - 2, 2); R(x, G[3], 1, y + 3, sp - 2, 1); R(x, G[0], 2, y, 2, 1); }
      grid(x, GC, gcPal, w - 12, 0, 1, 0); grid(x, GC, gcPal, w - 12, h - 12, 1, 1); }
    else { R(x, N[5], w - 2, 3, 1, h - 6); R(x, K, 3, 2, w - 6, h - 6); edges(x, 4, 3, w >> 1, h - 7, -1); edges(x, w >> 1, 3, w - (w >> 1) - 4, h - 7, 1); R(x, K, 8, 3, w - 16, h - 11); page(x, 9, 3, w - 18, h - 12, 'n');   /* (31 Dec 2026, his note: no seam in the middle) one wide page */
      for (const fx of [0, 1]) for (const fy of [0, 1]) grid(x, GC, gcPal, fx ? w - 12 : 0, fy ? h - 12 : 0, fx, fy); }
    return c; }
  /* a chapter's tab, standing out of the top of the book. on: part of the page */
  function tab(w, h, on, tint) { if (on) return tabOn(w, h); const c = cv(w, h), x = c.getContext('2d'), f = tint || N[4];
    box(x, K, 0, 0, w, h + 6, 3); box(x, N[5], 1, 1, w - 2, h + 6, 2); box(x, f, 2, 2, w - 4, h + 6, 1); R(x, N[3], w - 3, 3, 1, h - 3); R(x, N[2], 1, h - 2, w - 2, 2); R(x, K, 0, h - 1, w, 1); return c; }
  /* THE OPEN TAB (31 Dec 2026, his note: "make it curve at the bottom and connect with the top line of the page, so it looks all flush"): its three lines (dark, light, dark) bend out at the foot and
     run on as the book's own top lines. TF: how far the foot stands out on each side. The last 4 rows lie on the book's first 4 */
  const TR = 5, TF = TR - 1;
  const foot = (x, X, Y, flip, cols) => { for (let j = 0; j <= TR + 1; j++) for (let i = 0; i <= TR + 1; i++) { const d = Math.hypot(i, j), k = d < TR - 1.5 ? null : d < TR - .5 ? cols[0] : d < TR + .5 ? cols[1] : d < TR + 1.5 ? cols[2] : cols[3], a = flip ? X - i : X + i; x.clearRect(a, Y + j, 1, 1); if (k) R(x, k, a, Y + j, 1, 1); } };
  function tabOn(w, h) { const W = w + 2 * TF, c = cv(W, h), x = c.getContext('2d'), Y = h - 3 - TR, q = [K, N[5], K, PG.a]; box(x, K, TF, 0, w, h + 6, 3); box(x, N[5], TF + 1, 1, w - 2, h + 6, 2); box(x, K, TF + 2, 2, w - 4, h + 6, 1); R(x, PG.a, TF + 3, 3, w - 6, h);
    foot(x, 0, Y, 0, q); foot(x, W - 1, Y, 1, q); x.clearRect(0, h - 1, W, 1); R(x, PG.a, TF + 2, h - 1, w - 4, 1); return c; }
  /* the same for the sideways book, whose tabs stand out of its right side: a tongue of the cover. Column 0 to 2 lie on the cover's last three */
  function tabSide(w, h) { const H = h + 2 * TF, c = cv(w, H), x = c.getContext('2d'), q = [K, N[5], N[4], N[4]]; box(x, K, -6, TF, w + 6, h, 3); box(x, N[5], -6, TF + 1, w + 5, h - 2, 2); box(x, N[4], -6, TF + 2, w + 4, h - 4, 1); R(x, N[3], 0, TF + h - 3, w - 3, 1);
    const Y = [TF + 1 - TR, TF + h - 2 + TR]; for (const f of [0, 1]) for (let j = 0; j <= TR + 1; j++) for (let i = 0; i <= TR + 1; i++) { const d = Math.hypot(i, j), k = d < TR - 1.5 ? null : d < TR - .5 ? K : d < TR + .5 ? N[5] : N[4], a = 1 + TR - i, b = f ? Y[1] - j : Y[0] + j; if (a < 0) continue; x.clearRect(a, b, 1, 1); if (k) R(x, k, a, b, 1, 1); } return c; }
  /* the page that turns: k 0..1 */
  function leaf(w, h, k) { const c = cv(w, h), x = c.getContext('2d'), f = Math.cos(k * Math.PI), W = Math.max(2, Math.round(Math.abs(f) * w)), lift = Math.round(Math.sin(k * Math.PI) * 7); if (f < 0) return c;
    for (let i = 0; i < W; i++) { const u = i / W, d = Math.round(lift * u * u), s = u > .9 ? N[8] : u > .8 ? N[7] : k < .1 ? PG.a : u > .55 ? '#38407c' : u > .25 ? '#2e3369' : PG.b; R(x, s, i, Math.max(0, 7 - lift) + lift - d, 1, h - 14 + d); } R(x, K, W - 1, Math.max(0, 7 - lift), 1, h - 14 + lift); return c; }

  /* ---------- the pieces that stretch: [picture, how many art pixels of it are edge] ---------- */
  const P = {};
  const piece = (n, w, h, e, fn) => { const c = cv(w, h); fn(c.getContext('2d'), w, h); P[n] = {c, e, u: null}; };
  /* a button: dark line, lit top, a lip along the bottom. -d = held down (one row lower, the lip gone in) */
  for (const [n, r] of Object.entries(RAMP)) {
    piece('b-' + n, 15, 17, [5, 5, 7, 5], (x, w, h) => { box(x, K, 0, 0, w, h, 2); box(x, r[4], 1, 1, w - 2, h - 2, 1); box(x, r[3], 1, 1, w - 2, h - 5, 1); box(x, r[1], 1, 1, w - 2, h - 6, 1); R(x, r[2], 2, 3, w - 4, h - 9); R(x, r[2], 1, 3, 1, h - 9); R(x, r[2], w - 2, 3, 1, h - 9); R(x, r[0], 3, 2, w - 6, 1); R(x, r[1], 2, 2, 1, 1); R(x, r[1], w - 3, 2, 1, 1); R(x, r[1], 2, 3, 1, 1); });
    piece('b-' + n + '-d', 15, 17, [7, 5, 5, 5], (x, w, h) => { box(x, K, 0, 2, w, h - 2, 2); box(x, r[4], 1, 3, w - 2, h - 4, 1); box(x, r[3], 1, 3, w - 2, h - 5, 1); R(x, r[2], 2, 5, w - 4, h - 8); });
  }
  /* a thing on the page: raised card, sunk slot, a line-only slot (nothing in it), a white paper label, a round-shouldered well for bars and typing */
  const card = (n, f, hi, lo, ln) => piece(n, 13, 14, [4, 4, 5, 4], (x, w, h) => { box(x, ln || N[1], 0, 0, w, h, 2); box(x, hi, 1, 1, w - 2, h - 3, 1); box(x, f, 1, 2, w - 2, h - 4, 1); R(x, lo, 2, h - 3, w - 4, 1); R(x, lo, 1, h - 4, 1, 1); R(x, lo, w - 2, h - 4, 1, 1); });
  card('card', '#383f7a', '#525da0', '#2d3268'); card('card-on', '#ffd25e', '#fff0a8', '#e8a032', '#5e3020'); card('card-done', '#2c5a5e', '#4f9a80', '#23474f'); card('card-off', '#25284f', '#2f3463', '#1f2146'); card('card-blue', '#2f5fa0', '#58a8e8', '#264a8a'); card('paper', '#e3e9fb', '#ffffff', '#b3bfe6', '#171534');
  piece('slot', 13, 13, [4, 4, 4, 4], (x, w, h) => { box(x, PG.L, 0, 1, w, h - 1, 2); box(x, N[1], 0, 0, w, h - 1, 2); box(x, '#1a1b40', 1, 1, w - 2, h - 3, 1); R(x, '#131431', 2, 1, w - 4, 1); });
  piece('slot-f', 13, 13, [4, 4, 4, 4], (x, w, h) => { box(x, N[1], 0, 0, w, h, 2); box(x, PG.L, 1, 1, w - 2, h - 2, 1); box(x, '#434c8c', 2, 2, w - 4, h - 4, 1); R(x, '#343b74', 3, h - 3, w - 6, 1); });
  piece('slot-0', 13, 13, [4, 4, 4, 4], (x, w, h) => { box(x, PG.l, 0, 0, w, h, 2); box(x, '#22254f', 1, 1, w - 2, h - 2, 1); });
  piece('pick', 17, 17, [7, 7, 7, 7], (x, w, h) => { const g = ['KKKKKKK', 'KhGGGgK', 'KGGGgKK', 'KGGKKK.', 'KGgK...', 'KgKK...', 'KKK....']; for (const a of [0, 1]) for (const b of [0, 1]) grid(x, g, gcPal, a ? w - 7 : 0, b ? h - 7 : 0, a, b); });
  piece('well', 11, 11, [3, 3, 3, 3], (x, w, h) => { box(x, PG.l, 0, 1, w, h - 1, 2); box(x, K, 0, 0, w, h - 1, 2); box(x, '#141532', 1, 1, w - 2, h - 3, 1); });
  /* on the world: a white line round everything, so it stands off the grass, then the dark line */
  piece('hud', 17, 17, [6, 6, 6, 6], (x, w, h) => { box(x, N[8], 0, 0, w, h, 3); box(x, K, 1, 1, w - 2, h - 2, 2); box(x, N[4], 2, 2, w - 4, h - 4, 1); box(x, N[2], 3, 3, w - 6, h - 6, 1); R(x, N[3], 4, 3, w - 8, 1); });
  /* small windows: the book's cover shut round one page */
  piece('win', 45, 45, [18, 18, 18, 18], (x, w, h) => { box(x, K, 0, 0, w, h, 3); box(x, N[4], 1, 1, w - 2, h - 2, 2); R(x, N[6], 3, 1, w - 6, 1); R(x, N[5], 1, 3, 1, h - 6); R(x, N[2], 3, h - 2, w - 6, 1); R(x, N[3], w - 2, 3, 1, h - 6); R(x, K, 4, 4, w - 8, h - 8); R(x, PG.a, 5, 5, w - 10, h - 10); R(x, PG.hi, 5, 5, w - 10, 1); R(x, PG.b, 5, h - 6, w - 10, 1);
    for (const fx of [0, 1]) for (const fy of [0, 1]) grid(x, GC, gcPal, fx ? w - 12 : 0, fy ? h - 12 : 0, fx, fy); });
  /* THE TALK BOX (31 Dec 2026, his notes: "it looks like there's no detail or shading like we have for the rest of the UI" and the face "in a square, clipped into the square, and have a frame around them").
     T: four stand-in colours that talkbox.js swaps for the speaker's own (light, dark, darkest, the colour itself) */
  const T = {h: '#f0b431', g: '#f0b432', d: '#f0b433', G: '#f0b434'};
  const rim = (x, a, b, w, h, k) => { box(x, T.g, a, b, w, h, k); R(x, T.h, a + k, b, w - 2 * k, 1); R(x, T.h, a, b + k, 1, h - 2 * k); R(x, T.d, a + k, b + h - 1, w - 2 * k, 1); R(x, T.d, a + w - 1, b + k, 1, h - 2 * k); R(x, T.G, a + k, b + 1, w - 2 * k, 1); R(x, T.G, a + 1, b + k, 1, h - 2 * k); };
  piece('talk', 33, 33, [14, 14, 14, 14], (x, w, h) => { box(x, K, 0, 0, w, h, 3); rim(x, 1, 1, w - 2, h - 2, 2); R(x, K, 4, 4, w - 8, h - 8); R(x, PG.a, 5, 5, w - 10, h - 10); R(x, PG.hi, 5, 5, w - 10, 1); R(x, PG.b, 5, h - 7, w - 10, 2); R(x, PG.b, w - 6, 6, 1, h - 12);
    R(x, PG.l, 13, 7, w - 26, 1); R(x, PG.l, 13, h - 8, w - 26, 1); R(x, PG.l, 7, 13, 1, h - 26); R(x, PG.l, w - 8, 13, 1, h - 26);
    for (const a of [0, 1]) for (const b of [0, 1]) grid(x, GC, b ? {K, h: T.G, G: T.G, g: T.g, d: T.d} : {K, ...T}, a ? w - 12 : 0, b ? h - 12 : 0, a, b); });
  /* the frame round the face */
  piece('face', 15, 15, [4, 4, 4, 4], (x, w, h) => { box(x, K, 0, 0, w, h, 2); rim(x, 1, 1, w - 2, h - 2, 1); R(x, K, 3, 3, w - 6, h - 6); x.clearRect(4, 4, w - 8, h - 8); });
  /* the name on it: a small plate with a lip */
  piece('name', 13, 14, [4, 4, 6, 4], (x, w, h) => { box(x, K, 0, 0, w, h, 2); box(x, T.d, 1, 1, w - 2, h - 2, 1); box(x, T.g, 1, 1, w - 2, h - 3, 1); box(x, T.G, 1, 1, w - 2, h - 4, 1); R(x, T.h, 2, 1, w - 4, 1); });
  const url = n => P[n].u || (P[n].u = big(P[n].c));
  /* css for a piece: how it goes round an element (2 css pixels an art pixel) */
  const css = (n, imp) => { const e = P[n].e, i = imp ? '!important' : ''; return `border-style:solid${i};border-color:transparent${i};border-width:${e.map(v => v * 2 + 'px').join(' ')}${i};border-image:url(${url(n)}) ${e.map(v => v * 6).join(' ')} fill/${e.map(v => v * 2 + 'px').join(' ')} stretch${i};border-radius:0${i};box-shadow:none${i};background-color:transparent${i};background-image:none${i};clip-path:none${i};image-rendering:pixelated`; };
  /* the same, but laid under the padding as a background so nothing moves: for elements that keep their own border sizes */
  return {K, N, G, RAMP, PG, cv, box, R, grid, big, book, tab, tabSide, TF, leaf, page, P, url, css, piece};
})();
