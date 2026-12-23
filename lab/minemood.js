/* ================= WHAT MOVES IN THE MINE'S THEMES (23 Dec 2026) =================
   Chris: "i want there to be different theme every 2 levels that gets creepier and creepier". The stone, the lamps and the small things are blocks (island/place-mine.js, mafia2-art/town3d/mine_themes.py).
   Here is what a block can not do, all of it small and without a sound: eyes in the dark that look at you and shut when you come near, the stone faces of 19 and 20 that open theirs while your back is turned,
   water that drips into the puddles, the lamps that sink for a moment (more the deeper you are), and the veins of 17 and 18 that beat (HERE_.pulse).
   MN.mood = what the 3D mine said about this level: at [[what, x, how high, z]], eye [[x, how high, z]] where it is dark enough, and the colours of its rocks and walls. */
window.MMOOD = (() => {
  const LOOK = [null, null, ['#ffe9a0', 4], ['#ecd6ff', 6], ['#ff6a4a', 8], ['#ff4a3a', 10], ['#e8f0a0', 10], ['#b4ffd8', 14], ['#ffb0b8', 10], ['#dcecff', 10]];   // a theme's eyes: their colour, how many on a level
  let of = null, E = [], F = [], P = [], dip = {t: 9, l: 0};
  function set(d) { const M = MN; M.mood = d; if (d.rock) { STONE3[0] = d.rock; STONE3[1] = d.wall; if (window.MDEEP) MDEEP.tint(d.rock, d.wall); }
    const key = [M.den, M.lv, M.gs, M.seed].join(), th = (M.lv - 1) >> 1; if (key !== of) { of = key; dip = {t: 5 + Math.random() * 9, l: 0}; }
    const at = (q, i) => ({x: q[q.length - 3] / 2, y: q[q.length - 1] / 2, h: q[q.length - 2], s: hash(i * 13 + M.seed), k: 0}), C = LOOK[th];
    E = []; if (C && !M.den && M.lv > 5) { const L = d.eye.map((q, i) => [hash(i * 17 + M.seed), q]).sort((a, b) => a[0] - b[0]); for (const [s, q] of L) { if (E.length >= C[1]) break; const e = at(q, s % 997); if (E.every(o => Math.hypot(o.x - e.x, o.y - e.y) > 34)) E.push(e); } }
    F = d.at.filter(q => q[0] === 'face').map(at); P = d.at.filter(q => q[0] === 'drip').map(at); }
  const near = (e, m, r) => Math.abs(e.x - m.x) < r && Math.abs(e.y - m.y) < r, R = (c, x, y, w, h) => { lx.fillStyle = c; lx.fillRect(x, y, w, h); };
  function draw(dt, t, m) { const M = MN; if (!M.mood || !E.length && !F.length && !P.length || LIFT.ride) return; const th = (M.lv - 1) >> 1, s = t / 1000, C = LOOK[th];
    for (const e of E) { if (!near(e, m, 86)) continue; const cyc = 7 + e.s % 6, p = (s + e.s % 97) % cyc, d = Math.hypot(m.x - e.x, m.y - e.y); if (p > 3.6 || p > 1.7 && p < 1.82 || d < 27) continue; const q = W3D.at(e.x, e.y, e.h); if (!q) continue;
      const x = X(e.x), y = Y(e.y), sl = p < .1 || p > 3.5, side = m.x > e.x + 7 ? 1 : m.x < e.x - 7 ? 0 : -1;
      if (th === 7) { for (const [a, b] of [[0, 0], [3, 0], [-2, -1], [5, -1], [1, -2], [2, -2]].slice(0, 4 + e.s % 3)) R(C[0], x + a, y + b, 1, 1); continue; }   // the webs' owner has more than two
      const w = e.s % 3 ? 2 : 1, g = w + 2 + (e.s >> 3) % 2; for (const a of [0, g]) { R(C[0], x + a, y, w, sl || w < 2 ? 1 : 2); if (w > 1 && !sl && side >= 0) R('#07060f', x + a + side, y + 1, 1, 1); } }
    for (const e of F) { if (!near(e, m, 86)) { e.k = 0; continue; } const d = Math.hypot(m.x - e.x, m.y - e.y), on = d > 17 && m.dir !== 'back' && !(m.dir === 'left' && e.x < m.x - 16) && !(m.dir === 'right' && e.x > m.x + 16);   // not while you look at it
      e.k = clamp(e.k + (on ? dt * .8 : -dt * 7), -1.2 - e.s % 3 * .4, 1); if (e.k <= 0) continue; const p = (s + e.s % 31) % 5; if (p < .12) continue; W3D.at(e.x, e.y, e.h); const x = X(e.x), y = Y(e.y), side = clamp(Math.round((m.x - e.x) / 18), -1, 1), a = e.k > .5 ? '#eaf4ff' : '#7f93b8'; R(a, x - 4 + side, y, 1, 1); R(a, x + 3 + side, y, 1, 1); }
    for (const e of P) { if (!near(e, m, 86) || Math.abs(e.x - m.x) < 7 && m.y > e.y - 2 && m.y < e.y + 18) continue; const p = (s + e.s % 53) % (3.4 + e.s % 4); if (p > .85) continue; W3D.at(e.x, e.y, 16); const x = X(e.x), y = Y(e.y), c = '#a8d8ff';
      if (p < .5) R(c, x, Math.round(y - 40 * (1 - p * p * 4)), 1, 2); else { const r = Math.round((p - .5) * 16); R(c, x - r - 1, y, 1, 1); R(c, x + r + 1, y, 1, 1); if (r < 3) R(c, x - r, y - 1, r * 2 + 1, 1); } } }
  /* the lamps sink and come back: once in a while, deeper and more often further down, never quick enough to flash */
  function dark(dt) { const M = MN; if (M.den || M.lv < 5 || LIFT.ride) return; const D = dip; D.t -= dt; if (D.t <= 0) { D.l = .9 + Math.random() * .7; D.L = D.l; D.a = .1 + M.lv * .013 + Math.random() * .08; D.t = 26 - M.lv * .75 + Math.random() * 14; } if (!(D.l > 0)) return; D.l -= dt; const k = 1 - D.l / D.L, a = D.a * Math.min(1, k * 5, (1 - k) * 2.4) * (k > .4 && k < .55 ? .55 : 1);
    if (a > .01) { W3D.whole(); lx.fillStyle = `rgba(5,4,12,${(Math.round(a * 24) / 24).toFixed(3)})`; lx.fillRect(0, 0, cam.lw, cam.lh); } }
  if (typeof mineAmb === 'function') { const a0 = mineAmb; mineAmb = function (dt, t, m) { const r = a0.apply(this, arguments); if (in3() && MN.mood) { draw(dt, t, m); dark(dt); } return r; }; }
  return {set, get e() { return E; }, get f() { return F; }, dip: () => { dip.t = 0; }};
})();
