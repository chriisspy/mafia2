/* ================= THE ROOMS IN THE 3D WORLD (23 Dec 2026) ================= how it works: w3d.js
   The Tavern, the Casino, the Blacksmith's, the Shack and the Postman's Hut (both of them). Everything they do is still the game's own code; this file only says where things lie in the
   3D rooms, which 2D pictures those rooms already have as blocks, and what the 3D room has to show of the game's own state. */
if (window.W3D) (() => {
  const P = W3D.places, ix = k => 100 + HALLS.findIndex(h => h.k === k), all = () => true;
  const TAV = ix('tavern'), CAS = ix('casino'), SMI = ix('smithy'), SHK = ix('shack'), PDN = ix('pdown'), PUP = ix('pup');
  /* room: where its floor is in the 3D world (x from, to, z from, to) and how high its back wall is */
  W3D.use('tavern', {t: 'tavern', to: (x, y) => [x + 248, y * 1.5 + 357], from: (x, z) => [x - 248, (z - 357) / 1.5], add: () => [[152, 201]], skip: o => o.base < 1e8, room: [256, 544, 464, 680, 60]});
  W3D.use('casino', {t: 'casino', to: (x, y) => [224 + (x - 9) * 1.159, 480 + (y - 57) * 1.263], from: (x, z) => [9 + (x - 224) / 1.159, 57 + (z - 480) / 1.263], add: () => [[153, 200]], skip: all, room: [224, 560, 480, 674, 58]});
  W3D.use('smithy', {t: 'smithy', ...W3D.at2(134, 500), add: () => [[234, 219]], ...smithy3(), room: [148, 652, 582, 728, 70]});
  W3D.use('shack', {t: 'shack', ...W3D.at2(245, 500), add: () => [[152, 202]], skip: all, room: [257, 543, 576, 708, 56]});
  /* (1 Jan 2027, his catch: "i cant walk up the steps in my postman hut cabin theres like a stop ledge") the camera is turned, so straight up on the stick drifts to the left, into the post at the foot of the
     stairs. Pushed towards the stairs, and on them, you are led to their middle. mid: the middle of the stairs, near: how far to the side it still counts, foot/top: from where to where */
  const lead = (off, v) => Math.max(-1, Math.min(1, -off / 5)) * Math.abs(v);
  const upStairs = (x, z, dx, dz) => { const o = x - 434, r = z - 480; return r > 72 && r < 144 && Math.abs(o) < 23 && Math.abs(dz) > Math.abs(dx) * (r < 122 ? .15 : .6) /* on the stairs a thumb that is far off still goes up or down */ && (dz < 0 || r < 124) ? [lead(o, dz), dz] : null; };
  const downStairs = (x, z, dx, dz) => { const o = z - 581.5, r = x - 300; return r > 104 && r < 168 && Math.abs(o) < 23 && Math.abs(dx) > Math.abs(dz) * (r > 128 ? .15 : .6) && (dx > 0 || r > 126) ? [dx, lead(o, dx)] : null; };
  W3D.use('pdown', {stairs: upStairs, ...W3D.bend(300, [[46, 542], [90, 570], [210, 690]]),   /* the 3D stairs are steeper: their top is the top of the flat ones */
    add: () => [[100, 196]], skip: all, room: [315, 485, 560, 680, 58]});
  W3D.use('pup', {stairs: downStairs, ...W3D.at2(300, 480), add: () => [[140, 97]], skip: all, room: [315, 485, 560, 680, 58]});
  for (const [k, g, e] of [[PDN, 'hutdown', 'evildown'], [PUP, 'hutup', 'evilup']]) if (P[k]) Object.defineProperty(P[k], 't', {enumerable: true, configurable: true, get: () => window.PH && PH.evil() ? e : g});
  const locOf = () => WL.me ? WL.me.loc : -1, on3 = l => { const p = P[l], f = p && W3D.F[p.t]; return f && f.ok ? f : null; };

  /* ---------- THE CAMERA IN A ROOM: the room stays between the top bar and the buttons, as in the 2D game (view: topCss). You are only let out of the middle when there would be
     nothing but dark beside the room. In the frame itself: it bends the 3D camera's own idea of where to look (island/play.js camHome) ---------- */
  const CAM = `{const h=camHome;camHome=function(){const r=h(),B=HOST.room;if(!B)return r;const mx=Math.max(B[0],Math.min(B[1],me.x)),mz=Math.max(B[2],Math.min(B[3],me.z)),e=(x,z,a,b)=>{a=a===undefined?mx:a;b=b===undefined?mz:b;let t=1e9;if(x>1e-6)t=Math.min(t,(B[1]-a)/x);if(x<-1e-6)t=Math.min(t,(B[0]-a)/x);if(z>1e-6)t=Math.min(t,(B[3]-b)/z);if(z<-1e-6)t=Math.min(t,(B[2]-b)/z);return Math.max(0,t);},
    /* how far the floor goes to a side: the furthest of a few rows above and below you, for the room lies turned */
    dn=e(-yaw.s,yaw.c),upw=e(yaw.s,-yaw.c),side=d=>{let m=0;for(const k of[-80,-40,0,40,80]){const t=Math.max(-upw,Math.min(dn,k));m=Math.max(m,e(d*yaw.c,d*yaw.s,mx-yaw.s*t,mz+yaw.c*t));}return m;},
    v=proj(me.x,me.y,me.z),x=v[0]-r[0],y=v[1]-r[1],put=(a,b,lo,hi)=>{const p=b-hi,q=a-lo;return q>p?(p+q)/2:Math.max(q,Math.min(p,0));};
    return[r[0]+put(x-side(-1)*tilt.s,x+side(1)*tilt.s,vw*B[5],vw*(1-B[5])),r[1]+put(y-upw*tilt.a-B[4]*tilt.b,y+dn*tilt.a,vh*B[6],vh*B[7])];};}`;
  /* on a turned phone the round buttons lie over the foot of the picture: the room ends above them, or you come in at the door hidden behind them (23 Dec 2026). Measured now and then, not every picture */
  const LO = {t: 0, h: 0, v: .98}, low = h => { const n = performance.now(); if (LO.h !== h || n - LO.t > 1000) { const e = document.querySelector('#townShop'), r = e && e.offsetParent && e.getBoundingClientRect(), k = cv.getBoundingClientRect(); LO.t = n; LO.h = h; if (r && r.height && k.height) LO.v = Math.max(.6, Math.min(.98, (r.top - 6 - k.top) / k.height)); } return LO.v; };
  const roomCam = () => { const l = locOf(), p = P[l], f = on3(l); if (!p || !p.room || !f) return; const h = cv.clientHeight || 800;
    if (!f.camR) { f.camR = 1; f.el.contentWindow.eval(CAM); } const n = [...p.room, .05, LAND ? .02 : 96 / h, LAND ? low(h) : .64], was = f.H.room; f.H.room = n; if (!was) { const g = p.to(WL.me.x, WL.me.y); f.H.put(g[0], g[1]); f.H.snap(); } };
  { const tk = W3D.take; W3D.take = function () { try { roomCam(); } catch (e) { console.warn('w3 room', e); } return tk.apply(this, arguments); }; }


  /* ---------- SITTING: on the 3D stool, at its own height ----------
     at = the stool in the 3D world, top = how high its seat is, by = where you get on and off (the game's map) */
  const S3 = (x, z, bx, bz) => ({at: [x, z], top: 25, by: [bx, bz]}), SEAT = {[TAV]: {}, [CAS]: {}, [PDN]: {}, [PUP]: {tvpB: {bed: [356, 78, 577], foot: [55, 132]}}};
  [[281, 549, 281, 565], [344, 549, 344, 565], [457, 558, 442, 560], [508, 558, 523, 560], [343, 604, 328, 604], [394, 604, 409, 604], [267, 630, 267, 646], [317, 638, 332, 640], [284, 660, 299, 664], [450, 646, 435, 648]].forEach((q, i) => { SEAT[TAV]['tv' + i] = S3(...q); });
  [[336, 622, 352, 624], [274, 646, 274, 662], [294, 646, 294, 662], [314, 646, 314, 662]].forEach((q, i) => { SEAT[CAS]['bj0_' + i] = S3(...q); });
  [[450, 622, 434, 624], [472, 646, 472, 662], [492, 646, 492, 662], [512, 646, 512, 662]].forEach((q, i) => { SEAT[CAS]['bj1_' + i] = S3(...q); });
  /* the ten cabins: the bed in the middle of the back wall, the chair at the desk, the armchair by the door */
  const CAB3 = {bed: {bed: [400, 27, 509], foot: [90, 120], by: [400, 551]}, chair: {at: [472, 585], top: 25, by: [456, 587]}, arm: {at: [338, 608], top: 23, by: [362, 606]}}; for (let l = 0; l < 10; l++) SEAT[l] = CAB3;
  const bedFoot = l => lookOf(l).look === 'Captain' ? [114, 100] : CAB3.bed.foot;   /* his chest stands at the foot of the Captain's bed: there you get in from the side */
  SEAT[PDN].tvpS = {at: [357.5, 632], top: 26, by: [372, 638]};
  { const ws = wlSeat; wlSeat = function (k, e) { const s = ws.apply(this, arguments), l = e && e.loc, q = SEAT[l] && SEAT[l][k]; if (!q || !on3(l) || scene !== scenes.town) return s; if (q === CAB3.bed) return {...s, stand: bedFoot(l), sit: [90, 108]}; if (q.bed) return s; const a = P[l].from(...q.at), b = P[l].from(...q.by); return {...s, stand: b, sit: a, hop: a, sortY: a[1], w3: q}; }; }
  /* how a sat picture lies on the seat: the players' own has its feet in front of the stool (9 across, 10 down); the regulars' is the whole body, on the seat itself */
  const face = d => { const v = {front: [0, 1], back: [0, -1], left: [-1, 0], right: [1, 0]}[d]; if (!v) return d; const a = -W3D.cur.H.yaw, x = Math.cos(a) * v[0] - Math.sin(a) * v[1], y = Math.sin(a) * v[0] + Math.cos(a) * v[1]; return Math.abs(x) > Math.abs(y) ? (x < 0 ? 'left' : 'right') : y < 0 ? 'back' : 'front'; };
  { const dc = drawChar; drawChar = function (c) { if (!c || !W3D.on || !(c.w3dx || c.w3cut)) return dc.apply(this, arguments); const o = {...c, x: c.x + (c.w3dx || 0)}; if (!c.w3cut) return dc.call(this, o);
    lx.save(); lx.beginPath(); lx.rect(0, 0, 400, YP(c.y) - Math.round(c.lift || 0) - c.w3cut); lx.clip(); try { return dc.call(this, o); } finally { lx.restore(); } }; }   /* w3dx: so far to the side of its spot. w3cut: this much of its feet left off (under a quilt) */
  /* in bed: your head on the pillow, the quilt over the rest. Drawn from a spot at the foot of the bed, so the light and what is in front are right */
  function abed(p, l, a, q) { if (q === CAB3.bed) q = {...q, foot: bedFoot(l)}; const H = W3D.cur.H, g = P[l].to(...q.foot), u = H.at(...q.bed), v = H.at(g[0], H.gy(g[0], g[1]), g[1]), n = clamp(a.t / wlSeat(a.k, p.e).dur, 0, 1), w = a.out ? 1 - n : n, f = w * w * (3 - 2 * w), r = {...p, x: q.foot[0], y: q.foot[1], sortY: q.foot[1], w3dx: Math.round((u[0] - v[0]) * f)}, up = v[1] - u[1];
    const d = SP[p.name] && SP[p.name].front; if (w < 1 || !d) { r.lift = (up - 14) * f + Math.sin(f * 3.14) * 5; return r; } const cut = d.h - 1 - Math.min(d.h - 1, d.eyeBot + 5); r.lift = up - cut; r.w3cut = cut; r.dir = 'front'; return r; }
  function sat(p, l) { const H = W3D.cur.H, folk = p.p && p.p.w && p.p.w.seat != null, a = folk ? null : p.e && p.e.seat, k = folk ? 'tv' + p.p.w.seat : a && a.k, q = k && SEAT[l] && SEAT[l][k]; if (!q) return p; if (q.bed) return abed(p, l, a, q);
    const st = folk ? p.p.st : null; if (folk && !/^(in|hop|off)$/.test(st)) return p; const c = P[l].from(...q.at), b = P[l].from(...q.by);
    const in_ = folk ? st === 'in' : p.pose === 'sit' || p.pose === 'drinksit'; let f = 1;
    if (!in_) { const s = folk ? null : wlSeat(k, p.e), n = folk ? Math.min(1, p.p.t / .38) : clamp(a.t / s.dur, 0, 1), o = folk ? st === 'off' : a.out, v = o ? 1 - n : n; f = v * v * (3 - 2 * v); }
    const x = b[0] + (c[0] - b[0]) * f, y = b[1] + (c[1] - b[1]) * f, g = P[l].to(x, y), r = {...p, x, y, sortY: y}, gy = H.gy(g[0], g[1]);
    r.lift = (p.lift || 0) + (16 + (q.top - 16) * f) - gy; if (in_) { const d = face(p.dir), side = d === 'left' || d === 'right'; r.lift -= folk ? 4 : side ? 10 : 4; if (!folk && side) r.w3dx = d === 'left' ? -9 : 9; } return r; }
  { const sc = W3D.scene; W3D.scene = function (people, objs) { const l = locOf(), H = W3D.cur.H; if (P[l] && P[l].game) [people, objs] = P[l].game(people, objs, performance.now());
    if (SEAT[l]) { const back = new Map(), L = (people || []).map(p => { let r = sat(p, l); if (inCab(l) && nCab & 1) r = {...r, x: r.x + .1}; if (r !== p) back.set(r, p); return r; }), h = sc.call(this, L, objs); for (const [r, p] of back) if (h.has(r)) { const q = h.get(r); h.set(p, r.w3dx && q.box ? {...q, cx: Math.round((q.box[0] + q.box[2]) / 2)} : q); h.delete(r); } return h; } return sc.apply(this, arguments); }; }

  /* ---------- THE TEN CABINS (Chris: "the cabin interiors are the old ones") ----------
     One 3D room for all of them (island/place-cabin.js). Which style it is in is the game's own: roomOf. Told to the 3D world while the door is still dark, and again when you change your room */
  const LOOK3 = {r_classic: 'Classic', r_christmas: 'Classic', r_eggshell: 'Eggshell', r_candy: 'Candy', r_midnight: 'Midnight', r_royal: 'Royal', r_haunted: 'Haunted', r_temple: 'Temple', r_captain: 'Captain'};
  const inCab = l => l >= 0 && l < 10, cab3 = l => inCab(l) && scene === scenes.town ? on3(l) : null, lookOf = l => { const r = roomOf(CABIN_OF.indexOf(l)); return {look: LOOK3[r] || 'Classic', red: r === 'r_christmas' ? 1 : 0}; };
  let nCab = 0;   /* other furniture: a hair's breadth to the side, so that what hides somebody is looked at afresh (w3d.js keeps it for a spot) */
  const furnish = (f, l) => { const S = lookOf(l), k = S.look + S.red; if (f.cab === k) return false; f.cab = k; f.g = null; nCab++; f.el.contentWindow.eval('HERE_').game({...S, key: k}); return true; };
  /* where things of the flat room lie in the 3D one, for a tap: the game asks its own room, so for one tap it has the 3D one's numbers */
  const HIT3 = {bed: {hit: [74, 65, 106, 114], stand: [90, 120]}, chair: {hit: [154, 146, 170, 162], stand: [146, 156]}, pc: {hit: [138, 129, 170, 145]}, arm: {hit: [10, 161, 42, 193], stand: [52, 175]}, door: {hit: [88, 190, 108, 240]}};
  cv.addEventListener('pointerdown', () => { if (!cab3(locOf())) return; HIT3.bed.stand = bedFoot(locOf()); const was = {}; for (const k in HIT3) { was[k] = {}; for (const q in HIT3[k]) { was[k][q] = ROOM[k][q]; ROOM[k][q] = HIT3[k][q]; } } setTimeout(() => { for (const k in was) Object.assign(ROOM[k], was[k]); }, 0); }, true);
  /* things on a wall hang on the 3D wall, and the squares you decorate on lie on the 3D floor: only where something can stand */
  const wallPic = (img, gx, L, z, al, more) => { const w = img.width, h = img.height; return {img, x: gx, y: 57 - L - h, w, h: h + L + 10, base: 67, w3cab: 1, ...more, after() { const H = W3D.cur.H, X3 = gx + 310, m = X3 + w / 2, p = H.at(m, H.gy(m, 498), 498), cx = X(gx + w / 2) - p[0], cy = Y(67) - p[1]; lx.save(); lx.globalAlpha *= al;
    const x0 = Math.round(cx + H.at(X3, 16, z)[0]), n = Math.round(cx + H.at(X3 + w, 16, z)[0]) - x0; for (let i = 0; i < n; i++) { const sx = Math.min(w - 1, Math.floor((i + .5) * w / n)), t = Math.round(cy + H.at(X3 + sx, 16 + L + h, z)[1]), b = Math.round(cy + H.at(X3 + sx, 16 + L, z)[1]); lx.drawImage(img, sx, 0, 1, h, x0 + i, t, 1, b - t); } lx.restore(); }}; };   /* flat on the wall, column by column, as the wall runs */
  const onWall = o => { if (o.p3 && o.p3[0][0] === '#' && o.p3[3] === 1) { if (window.decor3) decor3.wall(o, 320, 16 + Math.max(3, 70 - o.p3[2]), 480 + o.p3[1]); return null; } const L = Math.max(3, 70 - (o.y + o.img.height)); return window.decor3 && decor3.wall(o, o.x + 310 + o.img.width / 2, 16 + L, 496) ? null : wallPic(o.img, o.x, L, 497, o.alpha == null ? 1 : o.alpha, {w3k: 'wall' + nCab + o.x + ',' + o.y}); };
  /* the windows follow the town's time, as in the flat rooms (winsky.js, Chris's ask): the same sky, in the glass of the 3D windows */
  const GLASS = {1: (x, y) => { const e = Math.min(Math.min(x, 15 - x) - 1, Math.min(y - 1, 30 - y)); return e > 2 || (e === 2 && !(x < 8 || y > 20)); }, 2: (x, y) => Math.min(Math.min(x, 31 - x) - 1, y - 2) > 1 && y < 23 && !(x === 15 || x === 16 || x === 9 || x === 22 || y === 9 || y === 16)}, SKY = new Map();
  /* where a plaque hangs in front of a window: that piece of the sky is left out */
  const cutSky = (im, x, L, objs) => { const w = (objs || []).filter(o => o && o.p3 && (DECOR.by[o.p3[0]] || {}).wall && !(o.p3[0][0] === '#' && o.p3[3] === 1)); if (!w.length || !window.decor3 || !window.P3 || !P3.on()) return im; const c = mk(im.width, im.height), g = c.getContext('2d'), H = W3D.cur.H, a = H.at(400, 40, 497), b = H.at(400, 40, 500), u = H.at(410, 40, 497), v = H.at(400, 50, 497), dx = (b[0] - a[0]) * 10 / (u[0] - a[0]), dy = ((b[1] - a[1]) - (u[1] - a[1]) * dx / 10) * 10 / (v[1] - a[1]); g.drawImage(im, 0, 0);
    for (const o of w) { const up = Math.max(3, 70 - (o.y + o.img.height)); for (const k of [0, .5, 1]) g.clearRect(Math.round(o.x + dx * k - x + 1), Math.round(L + im.height - up - dy * k - o.img.height + 2), o.img.width - 2, o.img.height - 2); } return c; };
  const skies = (l, objs) => { if (!window.WINSKY) return []; const q = Math.round(WINSKY.nk() * 16) / 16; if (q >= 1) return []; const c = lookOf(l).look === 'Captain' ? 2 : 1, k = c + '|' + q; let im = SKY.get(k);
    if (!im) { im = mk(c * 16, 32); const g = im.getContext('2d'), mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t)), wm = Math.min(1, q * 2), a = mix([104, 178, 236], [226, 132, 92], wm), b = mix([190, 228, 250], [250, 198, 140], wm); for (let y = 0; y < 32; y++) { g.fillStyle = `rgb(${mix(a, b, Math.floor(y / 3) * 3 / 31)})`; for (let x = 0; x < c * 16; x++) if (GLASS[c](x, 31 - y)) g.fillRect(x, y, 1, 1); } SKY.set(k, im); }
    return (c === 2 ? [2, 6] : [3, 6]).map(n => wallPic(cutSky(im, 10 + n * 16, 16, objs), 10 + n * 16, 16, 494, q < .5 ? 1 : 1 - (q - .5) * 2, {w3k: 'sky' + nCab + n, glow: true})); };
  /* where on the 3D back wall a finger is, in the flat room's numbers (decor.js, photo.js): the wall is flat, so three points of it say where all the others are */
  window.wall3 = () => !!cab3(locOf());   /* and with side 1 the left wall, from the back corner to the front */
  window.wallXY = (e, side) => { const l = locOf(); if (!cab3(l)) return null; const H = side ? {at: (x, y, z) => W3D.cur.H.at(321, y, 496 + x - 326)} : W3D.cur.H, r = cv.getBoundingClientRect(), px = (e.clientX - r.left) * DPR / S, py = (e.clientY - r.top) * DPR / S, o = H.at(310, 16, 497), a = H.at(410, 16, 497), b = H.at(310, 66, 497), ax = a[0] - o[0], ay = a[1] - o[1], bx = b[0] - o[0], by = b[1] - o[1], D = ax * by - ay * bx || 1, x = px - o[0], y = py - o[1]; return [(x * by - y * bx) / D * 100, 70 - (ax * y - ay * x) / D * 50]; };
  const grid3 = l => () => { const H = W3D.cur.H, [x0, y0, x1, y1] = decorZone(), g = DECOR.ghost, wall = decorWall(), N = 8, at = wall && decorPh() && g.r === 1 ? (x, y) => H.at(321, 16 + Math.max(3, 70 - y), 480 + x) : wall ? (x, y) => H.at(x + 310, 16 + Math.max(3, 70 - y), 497) : (x, y) => { const q = P[l].to(x, y); return H.at(q[0], 16.5, q[1]); };
    const G = W3D.grid(l, GW, GH, GS, 0), ok = (x, y) => wall || !G || G[clamp(Math.floor(y / GS), 0, GH - 1) * GW + clamp(Math.floor(x / GS), 0, GW - 1)], sq = (x, y, c) => { const i = .5, a = [at(x + i, y + i), at(x + N - i, y + i), at(x + N - i, y + N - i), at(x + i, y + N - i)]; lx.fillStyle = c; lx.beginPath(); a.forEach((p, k) => k ? lx.lineTo(p[0], p[1]) : lx.moveTo(p[0], p[1])); lx.fill(); };
    W3D.whole(); for (let y = y0; y < y1; y += N) for (let x = x0; x < x1; x += N) if (ok(x + 4, y + 4)) sq(x, y, (x - x0 + y - y0) / N & 1 ? 'rgba(255,255,255,.13)' : 'rgba(255,255,255,.2)'); if (g && !decorPh()) sq(g.x - 4, g.y - 8, decorOk(DECOR.where, g.x, g.y) ? 'rgba(95,196,111,.6)' : 'rgba(228,84,79,.6)'); };
  const cabThings = l => (people, objs) => [people, [...skies(l, objs), ...(objs || []).map(o => { if (!o || !o.img) return o; if (o.img === DBLANK) return {...o, w: 300, w3cab: 1, after: grid3(l)}; return o.base === o.y - 40 || (o.base === 1e6 && DECOR.on && DECOR.ghost && decorWall()) ? onWall(o) : o; }).filter(Boolean)]];
  for (let l = 0; l < 10; l++) W3D.use(l, {t: 'cabin', ...W3D.at2(310, 431), add: () => [[98, 185]], room: [320, 480, 496, 624, 58], before: f => furnish(f, l), game: cabThings(l), skip: o => o.w3cab ? 'after' : ROOM_OBJS.some(q => q === o || q.img === o.img)});
  { const rd = W3D.ready; W3D.ready = function (l) { const w = rd.apply(this, arguments); if (!inCab(l)) return w; const f = W3D.F.cabin, set = () => { if (!f.ok || !furnish(f, l)) return; const q = P[l].to(98, 190); f.H.put(q[0], q[1]); f.H.snap(); for (let i = 0; i < 12 && (i < 3 || f.H.busy); i++) f.H.tick(performance.now()); }; if (w) return w.then(set); set(); return w; }; }
  /* the flat room draws your head in the bed and the chair's back over you by itself: here the bed and the chair are really in front */
  { const wd = wlDraw; wlDraw = function (e) { const o = wd.apply(this, arguments); if (o && e && cab3(e.loc)) { o.head = false; o.cover = null; if (!e.seat) { o.sortY = null; o.noShadow = false; } } return o; }; }
  /* a decoration goes on the bare floor, never inside the bed or the desk */
  { const dk = decorOk; decorOk = function (where, x, y) { if (!dk.apply(this, arguments)) return false; const l = locOf(); if (!cab3(l) || decorWall() || !W3D.cur) return true; const H = W3D.cur.H, P0 = W3D.places[l];
      for (const [a, b] of [[0, 0], [-5, 0], [5, 0], [-5, -5], [5, -5]]) { const q = P0.to(x + a, y + b); if (H.gy(q[0], q[1], 60) > 19) return false; } return true; }; }
  { const rn = rain; rain = function () { return W3D.on && inCab(locOf()) ? undefined : rn.apply(this, arguments); }; }
  { const fp = findPath; findPath = function (sx, sy, tx, ty) { const l = locOf(), G = cab3(l) ? W3D.grid(l, GW, GH, GS, 0) : null; return G ? gridPath(G, GW, GH, GS, sx, sy, tx, ty) : fp.apply(this, arguments); };
    const cs = canStand; canStand = function (x, y) { const l = locOf(), G = cab3(l) ? W3D.grid(l, GW, GH, GS, 0) : null; return G ? !!G[clamp(Math.floor(y / GS), 0, GH - 1) * GW + clamp(Math.floor(x / GS), 0, GW - 1)] : cs.apply(this, arguments); }; }
  /* walking into the bed from any side is lying down (the game does the rest: m.y, m.x in the middle of it), and you get up beside it, on the side you push to */
  { const BED = [74, 65, 106, 113], stp = W3D.step; W3D.step = function (x, y, J, sp) { const m = WL.me; if (!m || !cab3(m.loc)) return stp.apply(this, arguments);
      if (x > BED[0] && x < BED[2] && y < BED[3]) { const q = Math.abs(J.x) > Math.abs(J.y) || J.y < 0 ? J.x > 0 ? [114, 98] : [66, 98] : bedFoot(m.loc); const g = P[m.loc].to(...q); W3D.cur.H.put(g[0], g[1]); return q; }
      const r = stp.apply(this, arguments); if (m.bedArm !== false && r && Math.hypot(r[0] - x, r[1] - y) < sp * .5) { const a = r[0] + J.x * 8, b = r[1] + J.y * 8; if (a > BED[0] && a < BED[2] && b > BED[1] + 10 && b < BED[3] && !seatTaken(m, 'bed')) return [90, 110]; } return r; }; }

  /* ---------- A TAP ON A THING: the 3D machines are taller than the pictures were, so a tap anywhere on one is a tap on its spot ----------
     [x from, to, z from, to] in the 3D world, and which of the room's spots (hallTap) it is, or the spot of the game's map */
  const TAPS = {[CAS]: [...[255, 285, 316, 346, 377].map((x, i) => [x - 15, x + 15, 470, 502, 'slot', i]), [421, 452, 470, 502, 'flip', 0], [453, 484, 470, 502, 'flip', 1], [485, 512, 470, 502, 'atm'], [262, 326, 584, 632, 'bj', 0], [460, 524, 584, 632, 'bj', 1]],
    [SMI]: [[466, 556, 596, 654, 'smith'], [510, 580, 566, 582, 'picks'], [208, 282, 634, 664, 'bowyer'], [194, 270, 570, 586, 'bowyer'], [330, 406, 630, 662, 'armorer'], [296, 352, 570, 588, 'armorer'], [370, 436, 588, 610, 'armorer']],
    [SHK]: [[368, 434, 566, 584, [155, 46]], [500, 548, 604, 662, [278, 128]]], [PUP]: [[424, 487, 550, 606, [156, 97]]]};
  for (let l = 0; l < 10; l++) TAPS[l] = [[384, 416, 496, 545, [90, 90]], [448, 481, 560, 577, [154, 137]], [464, 481, 577, 593, [162, 154]], [320, 353, 592, 625, [26, 177]]];
  { const sp = W3D.spot; W3D.spot = function (e) { const q = sp.apply(this, arguments), l = locOf(), T = TAPS[l]; if (!T || !on3(l)) return q; const r = cv.getBoundingClientRect(), h = W3D.cur.H.touch((e.clientX - r.left) * DPR / S, (e.clientY - r.top) * DPR / S);
      if (!(h[2] > 18)) return q; const b = T.find(t => h[0] >= t[0] && h[0] <= t[1] && h[1] >= t[2] && h[1] <= t[3]); if (b && Array.isArray(b[4])) return b[4]; const o = b && hallOf(l).spots.find(s => s.k === b[4] && (b[5] == null || s.i === b[5])); if (!o) return q;
      const H = o.hit; if (!o.seats) return [(H[0] + H[2]) / 2, H[1] + 6]; const g = P[l].from(h[0], h[1]); return [clamp(g[0], H[0] + 1, H[2] - 1), clamp(g[1], H[1] + 1, H[3] - 1)]; }; }

  /* ---------- THE BLACKSMITH'S: the furniture is there in blocks. What the game still shows there: him (behind his counter, or at work), the gold on the anvil and in his hands,
     your coins on the counter, the stone he mends, and which pickaxes are yours (the ones too good for you yet are dark, the next one has blinking corners) ---------- */
  function smithy3() {
    const bk = {}, dark = t => { const s = IMG['pick/' + PICK_ART[t]]; if (!s) return null; if (bk[t]) return bk[t]; const d = mk(24, 24), x = d.getContext('2d'); x.drawImage(s, 0, 0); x.clearRect(0, 22, 24, 2); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#4a2812'; x.fillRect(0, 0, 24, 24); return bk[t] = d; };
    const slot = t => [378 + t % 3 * 21, 29 - Math.floor(t / 3) * 21], blank = mk(30, 30);   /* where pickaxe t hangs on the 3D board: its left edge and its foot */
    /* a spot on the board, from its left edge and its foot up, as a dot beside the foot of what is drawn */
    const on = (t, f) => { const H = W3D.cur.H, [x, y] = slot(t), q = H.at(...f), at = (i, j, z) => { const p = H.at(134 + x + i, 16 + y + j, 500 + z); return [p[0] - q[0], p[1] - q[1]]; }; return at; };
    const hang = (t, draw) => { const [x, y] = slot(t), cx = x + 12, fz = 84; return {img: blank, w3k: 'pick' + t + draw.name, w3f: [cx, fz], x: cx - 15, y: fz - y - 32, base: fz, glow: draw === next, after: () => draw(t, on(t, [134 + cx, 16, 500 + fz]), X(cx), Y(fz))}; };
    function shade(t, at, X0, Y0) { const d = dark(t); if (!d) return; const T0 = lx.getTransform(); for (const z of [76, 77, 78]) { const o = at(0, 24, z), a = at(24, 24, z), b = at(0, 0, z); lx.setTransform((a[0] - o[0]) / 24, (a[1] - o[1]) / 24, (b[0] - o[0]) / 24, (b[1] - o[1]) / 24, X0 + o[0], Y0 + o[1]); lx.drawImage(d, 0, 0); } lx.setTransform(T0); }
    function next(t, at, X0, Y0) { lx.fillStyle = '#ffd25e'; for (const [i, j, sx, sy] of [[1, 24, 1, 1], [23, 24, -1, 1], [1, 2, 1, -1], [23, 2, -1, -1]]) { const p = at(i, j, 78), x = Math.round(X0 + p[0]), y = Math.round(Y0 + p[1]); lx.fillRect(x, y, 1, 1); lx.fillRect(x + sx, y, 1, 1); lx.fillRect(x, y + sy, 1, 1); } }
    const by = (dx, dy, f) => () => { cam.x -= dx; cam.y -= dy; try { f(); } finally { cam.x += dx; cam.y += dy; } };   /* drawn a little further right or down than the flat picture had it */
    const own = o => SMITHY_OBJS.some(q => o.img === IMG['sm/' + q.k]) || o.img === pickWall.c;
    /* at the water and at the anvil he stands a little to the side of where the flat picture had him: seen from here they are not straight below or beside him */
    const spot3 = S => { let x = S.x, y = S.y; for (const [q, dx, dy] of []) { const k = clamp(1 - Math.hypot(S.x - q[0], S.y - q[1]) / 28, 0, 1); x += dx * k; y += dy * k; } return [x, y]; };
    /* (24 Dec 2026) what he works with, in the 3D world (p3d.js, models: island/prdaily.js): the gold that goes in the fire, the crucible, the pour into the barrel and its steam, the bar that turns into coins under the hammer, the Keystone he mends */
    const AV = [443, 180, 31.4], BAR = [505, 180, 39], GOLDC = [[255, 178, 74], [255, 240, 160], [255, 214, 110]], K = {hit: false};
    const hand = (q, dx, dy, z) => { const p = fish3.rise(q[0], q[1], null, dx, dy); return [p[0], p[1] + (z == null ? 4 : z), p[2]]; };
    const hot3 = (x, y, h, n, o) => { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, v = 14 + Math.random() * 44; P3.part(x, y, h, {abs: 1, vx: Math.cos(a) * v, vz: Math.sin(a) * v, vy: 34 + Math.random() * 54, g: 230, b: 1, l: .35 + Math.random() * .4, s: Math.random() < .25 ? 2 : 1, em: 1, c: GOLDC[Math.random() * 3 | 0], ...o}); } };
    const puff = (x, y, h, w) => P3.part(x + (Math.random() - .5) * w, y + (Math.random() - .5) * w * .6, h, {abs: 1, vy: 14 + Math.random() * 12, vx: (Math.random() - .5) * 5, l: 1 + Math.random() * .5, f: .8, s: 2, grow: 2, soft: 1, mix: .5, c: [226, 234, 244]});
    function work3(S, q, t) {
      if (S.st === 'forge') { P3.light(483, 112, 30, 46, 0, .22); if (S.anim === 'pour' && S.k > .35 && S.k < .85) for (let i = 0; i < 4; i++) { const g = (S.k - .35) / .4 * 1.5 - i * .17; if (g > 0 && g < 1) P3.prop('goldbit', 478 + i * 3.4, 124 - g * 26, 30 + g * 15 + Math.sin(g * 3.14) * 9, {abs: 1, s: .42, a: g * 5 + i, pit: g * 4, key: 'gb' + i, ns: 1}); }
        if (S.se > 3 && Math.random() < .1) P3.part(476 + Math.random() * 14, 100, 46, {abs: 1, vy: 14 + Math.random() * 10, l: .5, s: 1, em: 1, c: GOLDC[Math.random() * 3 | 0]}); }
      if (S.st === 'carry') { const p = hand(q, 0, -12); P3.prop('crucible', p[0], p[1], p[2], {abs: 1, hide: 1, key: 'cru', a: t * .0002}); P3.light(p[0], p[1], 14, 34, 0, .8); if (Math.random() < .12) puff(p[0], p[1], p[2] + 4, 3); }
      if (S.st === 'barrel') { const c = [BAR[0], BAR[1] - 2, BAR[2] + 8]; if (S.anim === 'pour') { const tip = clamp((S.k - .15) / .15, 0, 1) * clamp((1 - S.k) / .1, 0, 1); P3.prop('crucible', c[0], c[1], c[2], {abs: 1, hide: 1, pit: tip * 1.25, key: 'cru'}); P3.light(c[0], c[1] + 6, 20, 36, 0, .8);
          if (S.k > .3 && S.k < .85) { const w = P[SMI].to(c[0], c[1] + 6), e = P[SMI].to(c[0], BAR[1]); for (const [o, r, col] of [[0, 1.5, GOLDC[0]], [.2, .8, GOLDC[1]]]) P3.vol('cord', c[0], c[1] + 5, c[2] + 1, r, {abs: 1, k: 1, g: 1, c: [col, col, col], d: [w[0], c[2] - 1, w[1] + 3, 0], e: [e[0], BAR[2], e[1], 0]}); if (Math.random() < .5) hot3(BAR[0], BAR[1], BAR[2], 1, {vx: Math.random() * 30 - 15, vz: Math.random() * 30 - 15, vy: 40}); } }
        const a = S.se < 26 ? 1 : clamp(1 - (S.se - 26) / 20, 0, 1); if (Math.random() < a * .4) puff(BAR[0], BAR[1], BAR[2] + 1, 13); }
      if (S.st === 'bar') { const p = hand(q, 7, -13); P3.prop('hotbar', p[0], p[1], p[2], {abs: 1, hide: 1, a: -W3D.cur.H.yaw, key: 'hbar'}); P3.light(p[0], p[1], 14, 28, 0, .7); }
      const blow = S.anim === 'hammer' && S.k > .55; if (S.st === 'anvil') { const k = clamp((S.se - 30) / 80, 0, 1), warm = clamp(1 - (S.se - 30) / 30, 0, 1); if (k < 1) { P3.prop(S.se < 45 ? 'hotbar' : 'goldbar', AV[0], AV[1], AV[2], {abs: 1, key: 'abar', a: .12, tint: S.se >= 45 && blow && S.k < .75 ? [255, 236, 150, .5] : null}); }
        for (let i = 0; i < Math.floor(k * 4); i++) P3.prop('coin', AV[0] + 9 + i * 1.6, AV[1] - 3 + (i % 2) * 5, AV[2] + 1.2 + (i >> 1) * 2.2, {abs: 1, pit: Math.PI / 2, a: i, s: .62, key: 'ac' + i}); if (warm > 0) P3.light(AV[0], AV[1] + 3, 18, 34, 0, .4 + warm * .5);
        if (blow && !K.hit) hot3(AV[0], AV[1], AV[2] + 3, 11); }
      if (S.st === 'mendgo' && KEYS.mend && KEYS.mend.from) { const D = KEYS.mend, k = clamp((D.t - MEND.toss[0]) / (MEND.toss[1] - MEND.toss[0]), 0, 1), e = [AV[0], AV[1] + 5, AV[2] + 1.4], x = D.from[0] + (e[0] - D.from[0]) * k, y = D.from[1] + (e[1] - D.from[1]) * k, h = 34 + (e[2] - 34) * k + Math.sin(k * Math.PI) * 26, o = {abs: 1, a: .5 + (1 - k) * 5, key: 'ms'};   /* it goes over to the anvil by itself: nothing in his hands */
        if (D.crown ? P3.prop('crownpiece1', x, y, h, k < 1 ? o : {a: .5, key: 'ms'}) : KS3.put('hearth-cracked', x, y, h, {...o, s: .55, pit: -Math.PI / 2})) P3.light(x, y + 3, k < 1 ? h - 6 : 18, 26, 1, .4); if (k < 1 && Math.random() < .5) P3.part(x, y, h, {abs: 1, vy: 6, l: .45, s: 1, em: 1, c: [170, 226, 255]}); if (k >= 1 && !D.pop) { D.pop = 1; for (let i = 0; i < 8; i++) hot3(e[0], e[1], e[2] + 2, 1, {c: [170, 226, 255]}); } }
      if (S.st === 'mend') { const D = KEYS.mend; if (D) { if (D.crown ? P3.prop(D.n >= MEND.blows ? 'crown3' : 'crownpiece' + (1 + D.n % 3), AV[0], AV[1] + 5, AV[2] + 1.4, {a: .5, key: 'ms'}) : KS3.put(D.n >= MEND.blows ? 'hearth' : 'hearth-cracked', AV[0], AV[1] + 5, AV[2] + 1.4, {abs: 1, s: .55, pit: -Math.PI / 2, a: .5, key: 'ms'})) P3.light(AV[0], AV[1] + 3, 18, 26 + D.n * 6, 1, .4 + D.n * .14); if (blow && !K.hit && S.se < MEND.blows * MEND.beat) for (let i = 0; i < 14; i++) hot3(AV[0], AV[1], AV[2] + 3, 1, {c: [[232, 251, 255], [110, 226, 255], [143, 214, 255]][i % 3]}); } }
      K.hit = blow; }
    let hot = 0;
    return {skip: o => o.w3f ? !o.w3s && 'after' : own(o), foot: o => o.w3f || null,
      before: f => { const S = smithNow(), t = performance.now(); if (S.st === 'forge' && S.anim === 'pour' && t > hot) { hot = t + 300; f.el.contentWindow.eval('SM3.hot=1'); } },   /* the fire flares while the gold goes in */
      game(people, objs, t) { const in3 = !!(window.P3 && P3.on()), S = smithNow(), L = (objs || []).map(o => o && o.img && o.img === IMG['sm/anvil'] ? {img: blank, w3k: 'anvil', w3f: [444, 186], x: 426, y: 149, base: 186, glow: true, after: in3 ? null : by(3, 3, o.after)} : o);
        const him = S.home ? -1 : L.findIndex(o => o && o.img && o.img.width === SMW.cell && o.img.height === SMW.cell); if (him >= 0) { const o = L[him], q = spot3(S), H = W3D.cur.H, a = H.at(134 + q[0], 16, 500 + q[1]), b = H.at(134 + 505, 16, 696);
          L[him] = {...o, x: q[0] - SMW.cell / 2, y: q[1] - 52, base: q[1], w3s: 1, w3f: q, after: S.st === 'barrel' || in3 ? null : by(q[0] - S.x, q[1] - S.y, o.after)};
          if (in3) work3(S, q, t); else if (S.st === 'barrel') L.push({img: blank, w3k: 'pour', w3f: [505, 196], x: 490, y: 154, base: 196, glow: true, after: by(505 - S.x + a[0] - b[0], 196 - S.y + a[1] - b[1] - 12, o.after)}); }   /* what he pours goes into the barrel, on this side of its rim */
        smithSet(); if (S.home && SP.smith) { for (const d of ['left', 'right', 'back']) SP.smith[d] = SP.smith[d] || SP.smith.front; people = (people || []).concat({name: 'smith', dir: 'front', x: SMITH_AT[0], y: SMITH_AT[1], t: performance.now(), phase: 400}); }
        const c = IMG['sm/coins']; if (S.ready && in3) { P3.prop('coinpile', 366, 140, 0, {a: .2, key: 'pay'}); if (Math.random() < .03) P3.part(360 + Math.random() * 12, 144, 4 + Math.random() * 10, {vy: 4, l: .5, s: Math.random() < .4 ? 2 : 1, em: 1, c: [255, 246, 200]}); } else if (S.ready && c) L.push({img: c, w3s: 1, w3f: [366, 142], x: 366 - (c.width >> 1), y: 142 - c.height, base: 142});
        for (let i = GOLD.pick + 2; i < 6; i++) L.push(hang(i, shade)); const n = GOLD.pick + 1; if (n < 6 && !(Math.floor(t / 450) % 2)) L.push(hang(n, next));
        return [people, L]; }};
  }

  /* ---------- DRUNK (index.html present): the room sways and doubles, everywhere the 3D world is drawn ---------- */
  { let c = null; const sh = W3D.show; W3D.show = function () { const r = sh.apply(this, arguments), L = typeof drunkL === 'function' && scene === scenes.town ? drunkL() : 0; if (!L) return r;
      if (!c) c = mk(W, H); if (c.width !== cv.width || c.height !== cv.height) { c.width = cv.width; c.height = cv.height; } const x = c.getContext('2d'); x.globalCompositeOperation = 'copy'; x.drawImage(cv, 0, 0);
      const q = performance.now() / 1000, A = 1.6 + L * .9, sx = Math.round(Math.sin(q * 1.1) * A) * S, sy = Math.round(Math.sin(q * .83) * A * .45) * S; ctx.imageSmoothingEnabled = false; ctx.drawImage(c, sx, sy);
      ctx.globalAlpha = Math.min(.5, .3 + .04 * L); ctx.drawImage(c, sx + Math.round(Math.sin(q * .9 + 1) * (2 + L * 1.3) + 2 + L) * S, sy + Math.round(Math.cos(q * .7) * (1 + L * .5)) * S); ctx.globalAlpha = 1; return r; }; }

  /* ---------- THE TAVERN AND THE CASINO: their picture without the 2D lamps, embers, bulbs and reels (the 3D rooms have their own) ---------- */
  const DEAL = [[295, 594], [493, 594]];
  const room3 = H => { H.frame = function (m, people, dt, t, HH, img) { view(img, m.x, m.y, 190, {hi: true, topCss: 96, void: '#000', novig: true}); const cas = HH.k === 'casino';
      if (!W3D.on) { const f = HH.frame; HH.frame = null; try { return hallFrame(m, people, dt, t); } finally { HH.frame = f; } }
      const D = cas ? casDealers(t).map((d, i) => { const q = P[CAS].from(...DEAL[i]); return {...d, x: q[0], y: q[1]}; }) : [], hits = drawScene(D.length ? people.concat(D) : people, null, img, null); for (const d of D) hits.delete(d);
      for (const [p, h] of hits) if (p.e && p.e.drink && h) drawDrink(p, h, dt);
      wlFx(dt, m.loc); drawPuffs(dt); wlCases(dt, m.loc); hallAmb(HH, dt); return hits; }; };
  room3(HALLS[TAV - 100]); room3(HALLS[CAS - 100]);
})();
