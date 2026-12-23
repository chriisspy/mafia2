/* WINDOWS THAT FOLLOW THE TOWN'S TIME (10 Dec 2026, his ask: "cut out the window mask and make it react to the time in the town. do this for all cabins as well").
   Each room's window glass is found once (its dark blue pixels inside the window's own rectangle: the frame, the bars and the snow on the sill stay),
   and the sky for the hour is painted through that mask onto a copy of the room picture. Night = the picture as drawn. Only in the town: a Mafia
   match night is always night. The clock is the town's (daynight.js: DN.nk, 0 day .. 1 night); with no clock nothing changes. */
(() => {
  if (typeof mk !== 'function' || typeof roomSet !== 'function') return;
  const nk = () => { try { if (typeof scene === 'undefined' || scene !== scenes.town) return 1; if (window.gameClock) { const f = gameClock().f, sm = (a, b, v) => { const q = Math.max(0, Math.min(1, (v - a) / (b - a))); return q * q * (3 - 2 * q); }; return Math.max(0, Math.min(1, 1 - sm(.2, .27, f) + sm(.775, .86, f))); } }   /* the town's own dawn and dusk (daynight.js); read from the clock, as DN.nk only moves while you are outdoors */ catch (e) {} return 1; };
  const dark = (r, g, b) => (b > r + 8 && r + g + b < 330) || (b > r + 20 && r + g + b < 560);   // night glass, and the paler rain streaks drawn on it
  const inside = (r, g, b) => Math.min(r, g, b) < 200;   // a room clipped to the classic window: all of it but the white snow on a sill                       // night glass in the rooms he has
  const DEF = [[54, 20, 15, 30], [127, 20, 15, 30]], CAP = [[55, 26, 33, 26], [110, 26, 33, 26]];
  const DAY = [[104, 178, 236], [190, 228, 250]], DUSK = [[226, 132, 92], [250, 198, 140]], NIGHT = [[14, 22, 48], [30, 44, 84]];
  const mix = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k));
  /* a room picture with live windows: {c: the canvas to draw, ...}. rects = [x, y, w, h] of each window, test(r, g, b) = is this pixel glass */
  function make(src, rects, test, clip) { const w = src.width, h = src.height, c = mk(w, h), x = c.getContext('2d'); x.drawImage(src, 0, 0);
    const cd = clip && clip.m && clip.m.width === w && clip.m.height === h ? clip.m.getContext('2d').getImageData(0, 0, w, h).data : null;   /* clip: another room's glass; dark walls would pass the glass test, the classic window's own shape keeps the sky inside the frame */
    const d = x.getImageData(0, 0, w, h).data, m = mk(w, h), mx = m.getContext('2d'), md = mx.createImageData(w, h);
    for (const r of rects) for (let py = r[1]; py < r[1] + r[3]; py++) for (let px = r[0]; px < r[0] + r[2]; px++) { const i = (py * w + px) * 4;
      if (d[i + 3] > 0 && (!cd || cd[i + 3]) && test(d[i], d[i + 1], d[i + 2])) { md.data[i] = md.data[i + 1] = md.data[i + 2] = md.data[i + 3] = 255; } }
    /* stray specks (a wall pixel in the rectangle's corner) are not glass: drop any patch under 6 pixels */
    { const M = md.data, seen = new Uint8Array(w * h); for (const r of rects) for (let py = r[1]; py < r[1] + r[3]; py++) for (let px = r[0]; px < r[0] + r[2]; px++) { const i0 = py * w + px; if (!M[i0 * 4 + 3] || seen[i0]) continue;
        const st = [i0], got = []; seen[i0] = 1; while (st.length) { const i = st.pop(); got.push(i); for (const j of [i - 1, i + 1, i - w, i + w]) if (j >= 0 && j < w * h && M[j * 4 + 3] && !seen[j]) { seen[j] = 1; st.push(j); } }
        if (got.length < 6) for (const i of got) M[i * 4] = M[i * 4 + 1] = M[i * 4 + 2] = M[i * 4 + 3] = 0; } }
    mx.putImageData(md, 0, 0); return {c, src, m, rects, s: mk(w, h), b: -1}; }
  function paint(S) { const k = nk(), b = Math.round(k * 16); if (b === S.b) return; S.b = b; const x = S.c.getContext('2d');
    x.globalAlpha = 1; x.clearRect(0, 0, S.c.width, S.c.height); x.drawImage(S.src, 0, 0); if (b >= 16 && !S.night) return;
    const q = b / 16, sx = S.s.getContext('2d'), warm = Math.min(1, q * 2), late = S.night ? Math.max(0, q * 2 - 1) : 0, top = mix(mix(DAY[0], DUSK[0], warm), NIGHT[0], late), bot = mix(mix(DAY[1], DUSK[1], warm), NIGHT[1], late);   /* S.night: glass drawn pale in the art gets its own night sky too */
    sx.globalCompositeOperation = 'source-over'; sx.clearRect(0, 0, S.s.width, S.s.height);
    for (const r of S.rects) for (let j = 0; j < r[3]; j++) { const cc = mix(top, bot, Math.floor(j / 3) * 3 / Math.max(1, r[3] - 1)); sx.fillStyle = `rgb(${cc[0]},${cc[1]},${cc[2]})`; sx.fillRect(r[0], r[1] + j, r[2], 1); }
    sx.globalCompositeOperation = 'destination-in'; sx.drawImage(S.m, 0, 0); sx.globalCompositeOperation = 'source-over';
    x.globalAlpha = S.night || q < .5 ? 1 : 1 - (q - .5) * 2; x.drawImage(S.s, 0, 0); x.globalAlpha = 1; }
  window.WINSKY = {make, paint, nk, dark};
  /* every cabin's room */
  const wrap = (S, id) => { if (S && !S.ws && S.room) { try { const C = ROOMSET.r_classic, own = id === 'r_captain' || id === 'r_classic'; if (!own && C && !C.ws) wrap(C, 'r_classic'); S.ws = make(S.room, id === 'r_captain' ? CAP : DEF, id === 'r_captain' ? (r, g, b) => r < b + 15 : own || !(C && C.ws) ? dark : inside, own ? null : C && C.ws);   /* the Captain's panes: all that is not the warm wood of the bars */ S.room = S.ws.c; } catch (e) { S.ws = {none: 1}; } } return S; };
  { const rs = roomSet; roomSet = function (id) { return wrap(rs.apply(this, arguments), id); }; }
  { const ur = useRoom; useRoom = function (id) { const C = ROOMSET.r_classic; if (C && !C.ws) { wrap(C, 'r_classic'); if (ROOM_NOW === 'r_classic' && C.ws.c) IMG.room = C.ws.c; }
      const r = ur.apply(this, arguments), S = ROOMSET[ROOM_NOW]; if (S && S.ws && S.ws.c) { if (IMG.room === S.ws.src) IMG.room = S.ws.c; paint(S.ws); } return r; }; }
})();
