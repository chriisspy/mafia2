/* THE TRAINING YARD (31 Dec 2026), on the green to the left of the Armory: two straw men and two archery butts. Hit them with whatever you carry (arms.js reads window.YARD and does the swing, the shot
   and the arrows that stick). A straw man rocks on his post and sheds straw; a butt shudders. No prizes, no counting. Only you see them move: nothing is sent.
   The fence, the feet and the ground are blocks (mafia2-art/town3d/make_armory_out.py: YMAN, YBUTT have the same numbers); the models are island/prarms.js. */
(() => {
  if (typeof SOUTH === 'undefined') return;
  const STRAW = [[232, 204, 132], [208, 172, 96], [176, 140, 72], [242, 220, 156]], FAR = 330;
  const mk1 = (k, x, y, a) => { const o = {k, x, y, a, p: 0, vp: 0, r: 0, vr: 0, n: 0, hit(dmg, from) { let dx = x - (from ? from.x : x), dy = y - (from ? from.y : y + 1); const d = Math.hypot(dx, dy) || 1, f = k === 'dummy' ? 3.4 + Math.min(4, dmg || 1) * .7 : 1.1; dx /= d; dy /= d;
      o.vr += dx * f; o.vp += dy * f; o.n = 1; if (!window.P3) return; const m = k === 'dummy' ? 9 : 5;
      for (let i = 0; i < m; i++) try { P3.part(x + (Math.random() - .5) * 10, y + 3, (k === 'dummy' ? 14 : 16) + Math.random() * 12, {vx: dx * 16 + (Math.random() - .5) * 46, vz: dy * 16 + (Math.random() - .2) * 34, vy: 20 + Math.random() * 40, g: 120, b: .1, l: .8 + Math.random() * .7, f: .3, s: Math.random() < .4 ? 2 : 1, c: STRAW[Math.random() * 4 | 0]}); } catch (e) {} }}; return o; };
  const L = [mk1('butt', 40, 264, .05), mk1('butt', 84, 264, -.05), mk1('dummy', 36, 354, .12), mk1('dummy', 92, 354, -.1)];
  Object.defineProperty(window, 'YARD', {configurable: true, get: () => window.W3D && !W3D.dead && W3D.cur && W3D.cur.t === 'south' ? L : []});   // the flat South has no yard
  /* a stiff spring at the foot: a few quick swings and still again */
  function step(o, dt) { if (!o.n) return; const K = o.k === 'dummy' ? 150 : 420, C = o.k === 'dummy' ? 5.2 : 11, top = o.k === 'dummy' ? .42 : .08; for (let i = 0; i < 2; i++) { const h = dt / 2; o.vp += (-K * o.p - C * o.vp) * h; o.p = clamp(o.p + o.vp * h, -top, top); o.vr += (-K * o.r - C * o.vr) * h; o.r = clamp(o.r + o.vr * h, -top, top); }
    if (Math.abs(o.p) + Math.abs(o.r) + (Math.abs(o.vp) + Math.abs(o.vr)) * .05 < .004) o.p = o.r = o.vp = o.vr = o.n = 0; }
  let last = 0; const ds = drawScene; drawScene = function (people, occ, img, objs) { const m = WL.me;
    if (people && !occ && m && m.loc === SOUTH && scene === scenes.town && Math.abs(m.x - 62) < FAR && Math.abs(m.y - 310) < FAR && window.P3 && P3.on()) try { const now = performance.now(), dt = Math.min(.05, (now - last) / 1000); last = now;
      for (const o of L) { step(o, dt); P3.prop(o.k === 'butt' ? 'strawbutt' : 'strawman', o.x, o.y, 0, {a: o.a, pit: o.p, rol: -o.r, key: 'yd' + o.x + o.y, hide: 1}); } } catch (e) { console.warn('yard', e); }
    return ds.call(this, people, occ, img, objs); };
})();
