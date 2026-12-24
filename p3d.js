/* THE GAME'S LOOSE THINGS AND EFFECTS, IN THE 3D WORLD (24 Dec 2026). Chris: "Even the small props, even the small effects. We just need to make it new and not use the 2D props anymore."
   Whoever used to draw a little picture says here instead what is where, again for every picture: P3.prop, P3.mark (on the ground), P3.vol (in the air), P3.light, P3.part (one bit that flies by itself from then on).
   Everything goes to the 3D place just before its next picture (w3d.js) and is really there: lit, throwing a shadow, behind what stands in front of it. Models and kinds: island/props3.js, island/fx3.js.
   x, y: a spot of the game's map. h: how high over the ground there ({abs: 1}: how high in the world). Without the 3D world every one of them says false, and the old picture is drawn:  if (!P3.prop(...)) lx.drawImage(...) */
window.P3 = (() => { let H0 = null, P0 = null, L = {B: [], M: [], V: [], G: []};
  const on = () => { const R = window.W3D && W3D.on && W3D.now(); return R && R.H && R.H.fx ? R : null; };
  const own = R => { if (H0 !== R.H || P0 !== R.P) { H0 = R.H; P0 = R.P; L = {B: [], M: [], V: [], G: []}; } };
  const gy = (R, x, y, q) => R.P.gy ? R.P.gy(x, y) : R.P.floor || R.H.gy(q[0], q[1]);
  const spot = (R, x, y, h, abs) => { const q = R.P.to(x, y); return [q[0], (abs ? 0 : gy(R, x, y, q)) + (h || 0), q[1]]; };
  const PAL = {rot: [[34, 58, 30], [92, 150, 52], [196, 236, 96]], violet: [[58, 22, 110], [140, 62, 226], [228, 176, 255]], fire: [[176, 44, 26], [246, 128, 38], [255, 232, 132]], ghost: [[24, 92, 110], [72, 196, 206], [214, 255, 246]], blood: [[70, 12, 22], [160, 28, 36], [236, 92, 84]],
    water: [[44, 104, 160], [112, 184, 224], [238, 252, 255]], dust: [[118, 100, 92], [178, 158, 138], [226, 212, 188]], smoke: [[52, 48, 62], [98, 92, 108], [156, 150, 166]], earth: [[52, 36, 32], [98, 70, 54], [148, 112, 82]], ink: [[14, 12, 30], [40, 34, 74], [104, 92, 160]], gold: [[150, 92, 24], [240, 178, 50], [255, 240, 168]], ice: [[60, 110, 180], [130, 196, 244], [236, 250, 255]], steam: [[150, 164, 180], [204, 216, 226], [248, 252, 255]], warn: [[120, 20, 30], [232, 60, 50], [255, 190, 120]], bone: [[128, 112, 104], [204, 190, 166], [246, 238, 218]]};
  const col = c => typeof c === 'string' ? PAL[c] : c || PAL.dust;
  const api = {on: () => !!on(), PAL,
    /* o: {a: which way it looks (P3.yaw), pit, rol, R, s: size, tint: [r, g, b, how much], fade: 0..1 falls apart, key, ns: 1 = no shadow, hide: 1 = people can stand behind it, abs, off: [x, up, z] in the world} */
    prop(m, x, y, h, o = {}) { const R = on(); if (!R) return false; own(R); const p = spot(R, x, y, h, o.abs), f = o.off; L.B.push({...o, m, x: p[0] + (f ? f[0] : 0), y: p[1] + (f ? f[1] : 0), z: p[2] + (f ? f[2] : 0)}); return true; },
    /* o: {k, a, s, n, d, g, c, h: how far up and down it reaches} */
    mark(t, x, y, r, o = {}) { const R = on(); if (!R) return false; own(R); if (L.M.length < 40) { const d = o.d ? o.d.slice() : [0, 0, 0]; d[3] = o.reach || 14; L.M.push({...o, t, p: spot(R, x, y, o.h || 0, o.abs), r, d, c: col(o.c)}); } return true; },
    /* to: [x, y, h] another end (beam, tube), via: [x, y, h] the bend of a tube */
    vol(t, x, y, h, r, o = {}) { const R = on(); if (!R) return false; own(R); if (L.V.length < 40) { const q = {...o, v: 1, t, p: spot(R, x, y, h, o.abs), r, d: o.d || [0, 0, 0, 0], e: o.e || [0, 0, 0, 0], c: col(o.c)}; if (o.to) { const p = spot(R, o.to[0], o.to[1], o.to[2], o.abs); if (t === 'tube') { const v = spot(R, o.via[0], o.via[1], o.via[2], o.abs); q.d = [...v, o.tip == null ? .3 : o.tip]; q.e = [...p, o.bands || 0]; } else q.d = [...p, o.jag || 0]; } L.V.push(q); } return true; },
    /* hue: 0 warm, 1 ice, 2 red, 3 pink, 4 green, 5 violet. It lights the ground, people and things */
    light(x, y, h, r, hue = 0, k = 1) { const R = on(); if (!R) return false; own(R); const p = spot(R, x, y, h), c = [[255, 196, 104], [122, 214, 255], [255, 96, 80], [255, 150, 220], [150, 250, 140], [204, 128, 255]][hue]; if (L.G.length < 10) L.G.push([...p, r * Math.min(1, .4 + .6 * k), hue]); if (L.M.length < 40) L.M.push({t: 'light', p, r, a: k, d: [0, 0, 0, r], c: [c, c, c]}); return true; },
    /* one bit that flies on its own from now on: {vx, vy (up), vz, g: pull, l: seconds, s: size, c: [r, g, b], em: 1 shines, grow, drag, b: 1 bounces, soft} */
    part(x, y, h, o) { const R = on(); if (!R) return false; const p = spot(R, x, y, h, o.abs); R.H.fx.part({vx: 0, vy: 0, vz: 0, l: .6, f: .2, s: 1, c: [255, 255, 255], bias: 6, ...o, x: p[0], y: p[1], z: p[2], L: o.l || .6}); return true; },
    /* n bits thrown out all round: v how hard, up how high, c: colours to pick from */
    burst(x, y, h, n, o = {}) { if (!on()) return false; const C = Array.isArray(o.c) ? Array.isArray(o.c[0]) ? o.c : [o.c] : col(o.c); for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, v = (o.v || 60) * (.35 + Math.random() * .65), c = C[Math.random() * C.length | 0]; api.part(x, y, h, {vx: Math.cos(a) * v, vz: Math.sin(a) * v, vy: (o.up || 70) * (.4 + Math.random() * .7), g: o.g == null ? 260 : o.g, b: o.b == null ? 1 : o.b, l: (o.l || .7) * (.6 + Math.random() * .6), s: Math.random() < .35 ? 2 : 1, em: o.em, drag: o.drag || 0, c}); } return true; },
    /* a way on the map (dx, dy) as a turn of a model; and as a turn of a mark or a blade */
    yaw: (dx, dy) => Math.atan2(dx, dy), ang: (dx, dy) => Math.atan2(dy, dx),
    at: (x, y, h) => { const R = on(); return R ? spot(R, x, y, h) : null; },
    model: (n, w, h, d, f, o) => { const R = on(); if (R && !R.H.fx.has(n)) R.H.fx.def(n, w, h, d, f, o); },
    send(H, P) { const q = L, ok = H0 === H && P0 === P; L = {B: [], M: [], V: [], G: []}; H0 = H; P0 = P; if (H.fx) H.fx.frame(ok ? q.B : [], ok ? q.M : [], ok ? q.V : [], ok ? q.G : []); }};
  return api; })();
