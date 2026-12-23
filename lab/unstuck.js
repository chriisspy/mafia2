/* STUCK (23 Dec 2026). Chris: "add an unstuck feature that pushes you a few pixels away from an object or building once you're stuck for a few seconds".
   You push and push and get nowhere: after 2 seconds (1 when there is no way out at all) you glide to the nearest open ground beside you.
   Leaning on a wall is not being stuck: only a spot with hardly any way out, or one you have tried to leave in different directions. Every place, 3D or flat. */
window.UNSTUCK = {n: 0, last: null};
{ let A = null, S = null;
  const three = m => { const W = window.W3D, P = W && !W.dead && W.places[m.loc], f = P && P.walk !== false && W.F[P.t]; return f && f.ok ? {P, H: f.H} : null; };
  /* the same on a flat map: ok(x, y) says where you can stand */
  const flat = (ok, x, y) => { const room = (a, b) => { let n = 0; for (let k = 0; k < 8; k++) { const c = Math.cos(k * Math.PI / 4), s = Math.sin(k * Math.PI / 4); let i = 1; while (i < 8 && ok(a + c * i, b + s * i)) i++; if (i >= 8) n++; } return n; };
    return {room: () => room(x, y), nook: () => { for (let r = 4; r <= 40; r += 2) for (let k = 0; k < 16; k++) { const a = x + Math.cos(k * Math.PI / 8) * r, b = y + Math.sin(k * Math.PI / 8) * r; if (!ok(a, b) || room(a, b) < (r < 16 ? 6 : 3)) continue; let far = 0; for (let i = 0; i < r; i++) if (!ok(x + (a - x) * i / r, y + (b - y) * i / r)) far++; if (far <= 14) return [a, b]; } return null; }}; };
  const js = joyStep; joyStep = function (x, y, J, sp, ok) { const m = WL.me; if (S) return [x, y];
    const r = js.apply(this, arguments); if (!m || m.x !== x || m.y !== y || scene !== scenes.town || isFly(m)) return r;
    const now = performance.now(), d = Math.hypot(r[0] - x, r[1] - y), n = Math.hypot(J.x, J.y) || 1, u = [J.x / n, J.y / n];
    if (!A || A.loc !== m.loc || Math.hypot(r[0] - A.x, r[1] - A.y) > 6 || now - A.at > 5000) A = {loc: m.loc, x: r[0], y: r[1], t: 0, at: now, u: null, turn: false, next: 1};
    const dt = Math.min(.05, (now - (A.was || now)) / 1000); A.was = now; if (d > sp * .35) return r;
    A.t += dt; A.at = now; if (!A.u) A.u = u; else if (A.u[0] * u[0] + A.u[1] * u[1] < .5) A.turn = true;
    if (A.t < A.next) return r; A.next += .5;
    const w = three(m), q = w ? w.P.to(r[0], r[1]) : null, F = w ? {room: () => w.H.ways(), nook: () => { const c = w.H.nook((a, b) => { const g = w.P.from(a, b); return W3D.ok(m.loc, g[0], g[1]) !== false; }); return c && [...w.P.from(c[0], c[1]), c[2]]; }} : flat(ok, r[0], r[1]);
    if (w && Math.hypot(w.H.me.x - q[0], w.H.me.z - q[1]) > 1) w.H.put(q[0], q[1]);
    const R = F.room(); if (R > 0 && (A.t < 2 || (!A.turn && R > 2))) return r;
    const to = F.nook(); if (!to) return r; UNSTUCK.n++; UNSTUCK.last = [m.loc, r[0], r[1], to[0], to[1]]; S = {m, loc: m.loc, a: r, to, t: 0, T: Math.max(.16, Math.min(.4, Math.hypot(to[0] - r[0], to[1] - r[1]) / 60))}; A = null; return r; };
  const ws = wlStep; wlStep = function (e, dt) { const s = S; if (s && e === s.m) { if (WL.me !== s.m || e.loc !== s.loc || WL.fading || e.seat || e.ko) S = null; else { s.t += dt; const k = Math.min(1, s.t / s.T), q = 1 - (1 - k) * (1 - k); e.x = s.a[0] + (s.to[0] - s.a[0]) * q; e.y = s.a[1] + (s.to[1] - s.a[1]) * q;
      if (k >= 1) { S = null; const w = three(e); if (w) { const g = w.P.to(e.x, e.y); w.H.put(g[0], g[1], s.to[2]); } netMove(); } } } return ws.apply(this, arguments); }; }
