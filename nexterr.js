/* ================= YOU'RE NEXT: THE THREE ERRANDS (10 Dec 2026, his notes: "make the quest slightly harder so the player has to go do some stuff
   around the town at night, then it leads back to going to the grave digger ... more advanced in story telling and objectives" and "let's get the deep
   seas involved with this quest as well. maybe some item got lost out at sea or washed up on an island") =================
   The graves are empty. Each ghost says where its keepsake really is (next.js sets m2_yn_e_<id> when it speaks); this file is the going and getting.
     LILY'S RIBBON   THE TOWN, AT NIGHT. A small warm light (her will-o-wisp) waits on the west snow. Walk up to it and it drifts off along the paths,
                     stopping at five places round the town, waiting for you when you fall behind; the last is the far top-right corner among the pines.
                     While you follow it the man in the long coat (daynight.js's own art, SP.creep) fades in a way off and walks at you, slower than you,
                     never stopping. A heartbeat (next.js's heart.mp3) rises as he comes, his drone (assets/creep/eerie.mp3) hangs round him, his steps when
                     he is close. If he reaches you: a jolt, the screen goes dark, he is gone, and her light is back where it started.
     THE BRIDE'S RING   THE DEEP SEA. It washed up on the west beach of Coconut Cay (the deep sea's first island, open to anyone who can sail out):
                     a small gold ring in the sand, a glint and a pale light, there only at night. Walk onto it.
     THE MINER'S LAMP   THE MINE, LEVEL 6 (the iron pickaxe's deeper level, the elevator goes straight there). A warm glow at the foot of the rock, on the
                     floor furthest from the way in. Walk onto it.
   Everything here is this player's alone and on this phone only: nobody else sees the light, the man or the things, nothing is sent to the server
   (the keepsake itself is given by next.js NX.keepGot, the quest's own way). No words are drawn: the quest's next-step line is YNE.hint() (next.js).
   Hooks, all wraps from here: drawScene (the town's light and the man), present (their light in the night's wash, the dark flash), window.seaExtra
   (the ring), liftObjs and mineGlow (mine.js: the lamp and its light). */
(function () {
  const ID = {ribbon: 'ynribbon', ring: 'ynring', lamp: 'ynlamp'};
  const has = id => !!(window.questItemHas && questItemHas(id));
  const flag = id => { try { return localStorage.getItem('m2_yn_e_' + id) === '1'; } catch (e) { return false; } };
  const on = id => flag(id) && !has(id);
  const night = () => { try { return !!(window.gameClock && gameClock().night); } catch (e) { return false; } };
  const lab = () => typeof LABLOCAL !== 'undefined' && !!LABLOCAL;   // (the lab on this computer, the same test as inv.js's isLab)
  const inTown = () => typeof scene !== 'undefined' && scene === scenes.town && WL.me && WL.me.loc < 0;
  const at = loc => typeof scene !== 'undefined' && scene === scenes.town && WL.me && WL.me.loc === loc;
  function give(id) { if (has(id)) return; try { if (window.NX && NX.keepGot) NX.keepGot(id); else if (window.questItemGive) questItemGive(id); } catch (e) { console.warn('nexterr give', e); } }
  const px = (rows, col) => { const c = mk(rows[0].length, rows.length), g = c.getContext('2d'); rows.forEach((r, y) => [...r].forEach((ch, x) => { if (col[ch]) { g.fillStyle = col[ch]; g.fillRect(x, y, 1, 1); } })); return c; };

  /* ---------- sounds: next.js's own files (assets/next/sfx), and the creepy man's drone. Our own loops (next.js's tick turns its own 'heart' off every 250 ms) ---------- */
  const AU = {buf: {}, ask: {}, lp: {}};
  const SRC = {heart: 'assets/next/sfx/heart.mp3', steps: 'assets/next/sfx/steps.mp3', spook: 'assets/next/sfx/spook.mp3', flicker: 'assets/next/sfx/flicker.mp3', eerie: 'assets/creep/eerie.mp3'};
  function aBuf(k) { const nb = window.NX && NX.snd && NX.snd.buf; if (nb && nb[k]) return nb[k]; if (AU.buf[k]) return AU.buf[k]; if (AU.ask[k] || !SND.on) return null;
    const c = typeof sndCtx === 'function' && sndCtx(); if (!c) return null; AU.ask[k] = 1; const v = typeof av === 'function' ? av(SRC[k]) : BUILD;
    fetch(SRC[k] + '?v=' + v).then(r => r.arrayBuffer()).then(a => c.decodeAudioData(a)).then(b => { AU.buf[k] = b; }).catch(() => { AU.ask[k] = 0; }); return null; }
  function aPlay(k, vol, rate) { try { if (!SND.on) return; const b = aBuf(k), c = SND.ctx; if (!b || !c) return; const s = c.createBufferSource(), g = c.createGain(); s.buffer = b; if (rate) s.playbackRate.value = rate; g.gain.value = vol == null ? 1 : vol; s.connect(g); g.connect(SND.out); s.start(); } catch (e) {} }
  function aLoop(k, want, vol, rate) { try { const P = AU.lp[k], c = SND.ctx; want = !!want && SND.on && vol > .01;
      if (want) { if (P) { if (Math.abs(P.v - vol) > .02) { P.v = vol; P.g.gain.setTargetAtTime(vol, c.currentTime, .25); } if (rate && Math.abs(P.r - rate) > .02) { P.r = rate; P.s.playbackRate.setTargetAtTime(rate, c.currentTime, .3); } return; }
        const b = aBuf(k); if (!b || !c) return; const s = c.createBufferSource(), g = c.createGain(); s.buffer = b; s.loop = true; if (rate) s.playbackRate.value = rate;
        g.gain.setValueAtTime(.0001, c.currentTime); g.gain.linearRampToValueAtTime(vol, c.currentTime + .8); s.connect(g); g.connect(SND.out); s.start(); AU.lp[k] = {s, g, v: vol, r: rate || 1}; }
      else if (P) { P.g.gain.cancelScheduledValues(c.currentTime); P.g.gain.setValueAtTime(P.g.gain.value, c.currentTime); P.g.gain.linearRampToValueAtTime(.0001, c.currentTime + .7); P.s.stop(c.currentTime + .8); delete AU.lp[k]; } } catch (e) {} }
  const hush = () => { for (const k of ['heart', 'steps', 'eerie']) aLoop(k, false); };

  /* ---------- light: what this file lights this frame, laid into the night's wash (daynight.js reads GLOWS[place]) only while it draws ---------- */
  const GL = {list: [], place: null, flash: 0, ft: 0};
  { const pr = present; present = function () { const L = GL.list, k = GL.place, G = typeof GLOWS !== 'undefined' ? GLOWS : null; let had, old;
      if (GL.flash > 0) { const now = performance.now(), dt = Math.min(.1, (now - (GL.ft || now)) / 1000); GL.ft = now; lx.fillStyle = `rgba(2,2,8,${Math.min(1, GL.flash).toFixed(2)})`; lx.fillRect(0, 0, cam.lw, cam.lh); GL.flash = Math.max(0, GL.flash - dt * .9); } else GL.ft = 0;
      if (G && L.length && k && window.DN && DN.place === k) { had = Object.prototype.hasOwnProperty.call(G, k); old = G[k]; G[k] = (old || []).concat(L); }
      try { return pr.apply(this, arguments); } finally { if (G && had !== undefined) { if (had) G[k] = old; else delete G[k]; } L.length = 0; GL.place = null; } }; }
  const glow = (place, g) => { GL.place = place; GL.list.push(g); };

  /* ================= LILY'S RIBBON: her light in the town at night ================= */
  const SPOTS = [[-60, 300], [-70, 640], [100, 740], [470, 720], [589, 150]];   // the west snow, down the west side, above the old house, the east snow, the pines in the far top-right corner (town game px; every one on the walk grid)
  const WSPD = 78, HSPD = 66, WAIT = 92, NEAR = 13, CATCH = 8;   // her light's pace | his (you walk 94) | how far behind you may fall before she waits | how near to reach her | to be caught
  const W = {i: 0, x: SPOTS[0][0], y: SPOTS[0][1], path: null, a: 0, go: false, hunt: 0, done: false, last: 0, bob: 0};
  const H = {m: null, cool: 0};   // the man: {x, y, a (seen), out (fading away)}
  const WISP = [px(['..y..', '.yYy.', 'yYWYy', 'yYWYy', '.yYy.', '..y..'], {y: '#ffb84a', Y: '#ffe08a', W: '#fffbe0'}),
    px(['.y...', '..yy.', '.yYYy', 'yYWYy', '.yYy.', '..y..'], {y: '#ffb84a', Y: '#ffe08a', W: '#fffbe0'})];
  /* (23 Dec 2026) in the 3D town two of her lights hung behind a house, one of them behind the whole casino: there she waits a little further on, where you can see her */
  function spots3() { if (SPOTS.d3 || !window.W3D || W3D.dead) return; SPOTS.d3 = 1; SPOTS[0] = [-30, 300]; SPOTS[2] = [135, 765]; SPOTS[3] = [400, 820]; if (!W.i && !W.go) [W.x, W.y] = SPOTS[0]; }
  function wispReset() { spots3(); W.i = 0; W.x = SPOTS[0][0]; W.y = SPOTS[0][1]; W.path = null; W.go = false; W.hunt = 0; W.a = 0; }
  function wispNext() { if (W.i >= SPOTS.length - 1) { W.done = true; return; } W.i++; const [x, y] = SPOTS[W.i]; let p = null; try { p = townPath(W.x, W.y, x, y); } catch (e) {} W.path = p && p.length ? p.slice() : [[x, y]]; W.go = true; aPlay('flicker', .35, 1.4); }
  function spawnMan(m) { for (let n = 0; n < 16; n++) { const a = Math.random() * Math.PI * 2, d = 140 + Math.random() * 30, x = m.x + Math.cos(a) * d, y = m.y + Math.sin(a) * d * .8;
      if (typeof townOk === 'function' && !townOk(x, y)) continue; if (Math.hypot(x - W.x, y - W.y) < 50) continue; H.m = {x, y, a: 0, out: 0, t0: performance.now()}; aPlay('flicker', .5, .7); return; } }
  function caught(m) { H.ev = 'caught'; H.m = null; H.cool = performance.now() + 7000; WL.shake = Math.max(WL.shake || 0, 1.2); GL.flash = 1.15; aPlay('spook', 1); try { sfx('punch'); } catch (e) {} hush(); wispReset(); m.path = []; m.todo = null; }
  function townTick(m, dt) { spots3();
    const live = on(ID.ribbon) && night() && !W.done;
    if (!live) { if (H.m || AU.lp.heart || AU.lp.eerie) { H.m = null; H.ev = 'day or done'; hush(); } if (!on(ID.ribbon)) { W.done = false; } W.a = Math.max(0, W.a - dt * 2); return; }
    W.a = Math.min(1, W.a + dt * 1.5);
    const dm = Math.hypot(m.x - W.x, m.y - W.y);
    if (W.go && W.path) {   // she drifts along the paths, and waits whenever you fall behind
      if (dm < WAIT) { let step = WSPD * dt; while (step > 0 && W.path.length) { const [tx, ty] = W.path[0], d = Math.hypot(tx - W.x, ty - W.y); if (d <= step) { W.x = tx; W.y = ty; step -= d; W.path.shift(); } else { W.x += (tx - W.x) / d * step; W.y += (ty - W.y) / d * step; step = 0; } } }
      if (!W.path.length) { W.go = false; W.path = null; } }
    else if (dm < NEAR) { if (W.i >= SPOTS.length - 1) { W.done = true; H.m = null; hush(); give(ID.ribbon); return; } if (!W.hunt) W.hunt = performance.now() + 2500; wispNext(); }
    /* the man: once you follow her */
    const now = performance.now();
    if (!H.m && W.hunt && now > W.hunt && now > H.cool && !WL.fading) spawnMan(m);
    const M = H.m; if (!M) { hush(); return; }
    const dx = m.x - M.x, dy = m.y - M.y, d = Math.hypot(dx, dy) || 1;
    if (M.out) { M.a -= dt * 1.5; if (M.a <= 0) { H.m = null; H.cool = now + 2500; } }
    else { M.a = Math.min(1, M.a + dt * .8); if (d > 280) { M.out = 1; H.ev = 'lost you'; }   // left far behind: he fades, and comes again nearer
      else if (now - M.t0 > 900) { M.x += dx / d * HSPD * dt; M.y += dy / d * HSPD * dt; M.walk = true; }
      if (d < CATCH && M.a > .6) { caught(m); return; } }
    const k = Math.max(0, Math.min(1, (230 - d) / 190)), k2 = Math.max(0, Math.min(1, (150 - d) / 140));
    aLoop('heart', !M.out, .25 + .75 * k, 1 + .75 * k2); aLoop('eerie', !M.out, .35 * M.a); aLoop('steps', !M.out && d < 120, .3 + .5 * k2, .9 + .2 * k2);
  }
  function townDraw(people, objs, t) {
    const m = WL.me; if (!on(ID.ribbon) || W.done || W.a <= 0) return people;
    const f = Math.floor(t / 180) % 2, bob = Math.round(Math.sin(t * .004) * 1.5), lift = 11 + bob, im = WISP[f];
    if (window.P3 && P3.prop('nxwisp' + f, W.x, W.y, lift + 5, {a: t * .002, ns: 1, s: .35 + .65 * W.a, key: 'nxwisp'})) {   // (the 3D world: a real little light, sparks fall off it)
      P3.light(W.x, W.y, lift + 5, 30, 0, .8 * W.a * (.9 + .1 * Math.sin(t * .02))); if (W.a > .5 && t > (W.sp || 0)) { W.sp = t + (W.go ? 70 : 170); P3.part(W.x + (Math.random() - .5) * 5, W.y + (Math.random() - .5) * 5, lift + 3, {vx: (Math.random() - .5) * 8, vz: (Math.random() - .5) * 8, vy: 4 - Math.random() * 12, g: 6, l: .9, f: .5, em: 1, c: Math.random() < .5 ? [255, 184, 74] : [255, 240, 180]}); } }
    else { objs.push({img: im, x: Math.round(W.x) - 2, y: Math.round(W.y) - lift - im.height, base: Math.round(W.y), flat: true, glow: true, alpha: W.a < 1 ? W.a : undefined});
    glow('town', {x: W.x, y: W.y - lift - 3, r: 15, col: '255,196,120', a: .34 * W.a * (.9 + .1 * Math.sin(t * .02))}); }
    const M = H.m; if (M) { const dx = m.x - M.x, dy = m.y - M.y, side = Math.abs(dx) * 1.2 > Math.abs(dy);
      people = people.concat([{name: SP.creep ? 'creep' : 'mafia', dir: side ? (dx < 0 ? 'left' : 'right') : (dy < 0 ? 'back' : 'front'), x: M.x, y: M.y, t, phase: 3.3, walk: !!M.walk && !M.out, noName: true, alpha: Math.max(0, Math.min(1, M.a)), tint: SP.creep ? undefined : (typeof SHADOW_TINT !== 'undefined' ? SHADOW_TINT : undefined)}]); }
    return people; }
  { const ds = drawScene; let last = 0;
    drawScene = function (people, occ, img, objs) {
      try { if (inTown() && typeof DAYIMG !== 'undefined' && img === DAYIMG.ground) { const now = performance.now(), dt = Math.min(.1, last ? (now - last) / 1000 : 0); last = now;
          townTick(WL.me, dt); objs = objs ? objs.slice() : []; people = townDraw(people, objs, now); } } catch (e) { console.warn('nexterr town', e); }
      return ds.call(this, people, occ, img, objs); }; }
  setInterval(() => { if (!inTown() && (H.m || AU.lp.heart || AU.lp.eerie || AU.lp.steps)) { H.m = null; hush(); } }, 400);   // left the town any way at all: he and his sounds go

  /* ================= THE BRIDE'S RING: washed up on Coconut Cay ================= */
  const RING_ISLE = 'cay', RING_AT = [64, 236];   // the island's own px: the west beach, the far side from its chest
  const RING = [px(['...nCn...', '.nGGnGGn.', 'nGn...ngn', '.nGGGGgn.', '..nnnnn..'], {n: '#1a1430', G: '#ffd76a', g: '#b8842a', C: '#9be8ff'}),
    px(['...nWn...', '.nGWnGGn.', 'nGn...ngn', '.nGGGGgn.', '..nnnnn..'], {n: '#1a1430', G: '#ffd76a', g: '#b8842a', W: '#ffffff'})];
  const ringXY = () => { const I = typeof OC !== 'undefined' && OC.J && OC.J.isles && OC.J.isles[RING_ISLE]; return I ? [I.x + RING_AT[0], I.y + RING_AT[1]] : null; };
  const ringName = () => { const I = typeof OC !== 'undefined' && OC.J && OC.J.isles && OC.J.isles[RING_ISLE]; return (I && I.name) || 'Coconut Cay'; };
  { const se = window.seaExtra; window.seaExtra = (out, m, dt, t, onScr) => { if (se) se(out, m, dt, t, onScr);
      try { if (!on(ID.ring) || !night() || !m || m.loc !== SEA) return; const P = ringXY(); if (!P) return; const [x, y] = P, im = RING[Math.floor(t / 160) % 9 === 0 ? 1 : 0];
        if (window.P3 && P3.prop('nxring', x, y, -1, {a: W3D.now().H.yaw * -1 + .35, rol: .22, key: 'nxring'})) { P3.light(x, y + 6, 14, 24, 0, .3 + .06 * Math.sin(t * .004)); const f = (t / 1500) % 1; if (f < .3) P3.prop('mnglint' + (f < .08 || f > .22 ? 1 : f > .12 && f < .18 ? 3 : 2), x, y, 13, {a: -W3D.now().H.yaw, ns: 1, off: [1, 0, 3]}); }
        else { if (onScr(x - 8, y - 8, 16, 16)) out.push({img: im, x: x - 4, y: y - 4, base: y - 3, flat: true, after() { const f = Math.floor(t / 150 + 3) % 10, sx = X(x + 2), sy = Y(y - 6); if (f < 3) { lx.fillStyle = '#ffffff'; lx.fillRect(sx - f, sy, 1 + f * 2, 1); lx.fillRect(sx, sy - f, 1, 1 + f * 2); } }});
        glow('sea', {x, y: y - 2, r: 14, col: '210,235,255', a: .3 + .06 * Math.sin(t * .004)}); }
        if (!OC.sail && !(typeof seaBusy === 'function' && seaBusy()) && !m.ko && Math.hypot(m.x - x, m.y - (y - 1)) < 9) { m.path = []; m.todo = null; m.walk = false; m.dir = 'front'; give(ID.ring); } } catch (e) { console.warn('nexterr sea', e); } }; }

  /* ================= THE MINER'S LAMP: mine level 6 ================= */
  const LAMP_LV = 6, LP = {key: '', spot: null, icon: null};
  /* where it lies: the open floor furthest from the way in that has rock straight behind it, and is no rock's place, no danger, no ladder or elevator. Worked out once a level's shape */
  function lampSpot() { if (typeof MN === 'undefined' || MN.lv !== LAMP_LV || MN.den || !MN.cell0) return null; const key = MN.lv + '|' + MN.gs + '|' + (MN.k || '').length;
    if (LP.key === key) return LP.spot; LP.key = key; LP.spot = null;
    try { const [ex, ey] = MN.entry, d = mineFlood(ex, ey, (x, y) => hazStop(x, y)), busy = new Set();
      for (const s of [...(MN.spot || []), ...(MN.kpos || [])]) if (s && s.gx != null && s.cell == null) busy.add(mci(s.gx, s.gy));
      let best = -1; for (let gy = 4; gy <= MGH - 3; gy++) for (let gx = 2; gx <= MGW - 3; gx++) { const i = mci(gx, gy); if (MN.cell0[i] || !MN.cell0[mci(gx, gy - 1)] || d[i] < 0 || busy.has(i) || nearLadder(gx, gy) || MN.haz.has(i) || (MN.shaft && MN.shaft[0] === gx && MN.shaft[1] === gy)) continue;
        if (d[i] > best) { best = d[i]; LP.spot = [gx, gy]; } } } catch (e) { console.warn('nexterr lamp', e); }
    return LP.spot; }
  const lampXY = () => { const s = lampSpot(); return s ? [s[0] * CS + 8, s[1] * CS + 5] : null; };
  function lampIcon() { if (LP.icon) return LP.icon; const ic = window.NX && NX.keepIcon && NX.keepIcon(ID.lamp); if (ic && ic.width) LP.icon = ic; return ic; }
  /* (mine.js comes in with the South, maybe after this file: the two wraps go on as soon as it is there) */
  function mineHooks() { if (typeof liftObjs !== 'function' || typeof mineGlow !== 'function') return false;
  { const lo = liftObjs; liftObjs = function (objs, dt) { const r = lo.apply(this, arguments);
      try { const m = WL.me; if (on(ID.lamp) && m && m.loc === MINE && !MN.den) { const P = lampXY(), ic = P && lampIcon(); if (P && ic) { const [x, y] = P;
          if (window.P3 && P3.prop('nxlan' + Math.floor(performance.now() / 220) % 2, x, y, 0, {a: .3, s: 1.7, tint: [255, 206, 104, .13], key: 'nxlamp', off: [0, 0, 6]})) { P3.light(x, y + 4, 18, 44, 0, .7); P3.prop('nxpeb', x, y, 0, {s: 1.6, key: 'nxpeb', off: [0, 0, 6]}); }
          else objs.push({img: ic, x: x - 8, y: y - 15, base: y - 4, after() { lx.fillStyle = '#3a3248'; lx.fillRect(X(x - 6), Y(y), 2, 1); lx.fillRect(X(x + 4), Y(y), 3, 1); lx.fillStyle = '#5a5068'; lx.fillRect(X(x - 5), Y(y) - 1, 1, 1); lx.fillRect(X(x + 5), Y(y) - 1, 1, 1); }});   // a few stones round its foot
          if (!MN.busy && !WL.fading && Math.hypot(m.x - x, m.y - (y + 2)) < 10) { m.path = []; m.todo = null; m.walk = false; if (typeof DIG !== 'undefined') DIG.on = null; give(ID.lamp); } } } } catch (e) { console.warn('nexterr mine', e); }
      return r; }; }
  { const mg = mineGlow; mineGlow = function (L, t) { try { const m = WL.me; if (on(ID.lamp) && m && m.loc === MINE && !MN.den) { const P = lampXY(); if (P) L.push([P[0], P[1] - 8, 34, '255,196,120', .34, 777]); } } catch (e) {} return mg.apply(this, arguments); }; }
  return true; }
  if (!mineHooks()) { const iv = setInterval(() => { if (mineHooks()) clearInterval(iv); }, 500); }

  /* ================= the quest's next-step line ================= */
  const LINES = {
    ribbon: here => here ? (night() ? "A small light is out tonight" : "Lily only played after dark") : "Lily used to play in the town",
    ring: here => here && !night() ? 'The tide gives things back at night' : 'The bride was lost at sea',
    lamp: here => here && MN.lv === LAMP_LV ? "Something glows down here" : "The miner never came back up"};
  function hint() { try { const m = WL.me; if (!m) return null; const act = Object.keys(ID).filter(k => on(ID[k])); if (!act.length) return null; if (at(MINE)) return null;   /* the mine's own LEVEL line sits where the hint goes */
      const here = {ribbon: inTown(), ring: at(SEA), lamp: at(MINE)}; for (const k of act) if (here[k]) return LINES[k](true);
      return LINES[act[0]](false); } catch (e) { return null; } }

  /* ================= the lab ================= */
  const lsOn = id => { try { localStorage.setItem('m2_yn_e_' + id, '1'); } catch (e) {} };
  function drop(id) { if (!has(id) || !window.questItemLabSet) return; try { questItemLabSet(JSON.parse(localStorage.getItem('m2_qitems') || '[]').filter(q => q !== id)); } catch (e) {} }
  const toNight = () => { if (!window.DN) return; DN.hold = .95; const rg = document.getElementById('dnRange'); if (rg) rg.value = 950; };
  const wait = (ok, then, ms) => { const t0 = performance.now(), iv = setInterval(() => { if (ok()) { clearInterval(iv); then(); } else if (performance.now() - t0 > (ms || 12000)) clearInterval(iv); }, 150); };
  const goTown = then => { const m = WL.me; if (m && m.loc < 0) { then(); return; } wait(() => !WL.fading, () => { wlDoor(-1); wait(() => WL.me.loc < 0 && !WL.fading, () => setTimeout(then, 300)); }); };
  function labGo(k) { if (!lab()) return 'lab only'; const m = WL.me; if (!m || typeof scene === 'undefined' || scene !== scenes.town) return 'not in the town scene';
    if (k === 'ribbon' || k === 'ribbon-end') { lsOn(ID.ribbon); drop(ID.ribbon); toNight(); wispReset(); W.done = false; H.m = null; H.cool = 0; hush();
      goTown(() => { const m = WL.me; m.path = []; m.todo = null; m.walk = false; if (k === 'ribbon-end') { W.i = SPOTS.length - 1; [W.x, W.y] = SPOTS[W.i]; W.hunt = performance.now() + 2500; } const [x, y] = SPOTS[W.i]; let q = [x + 30, y + 10]; for (const [a, b] of [[30, 10], [-30, 10], [0, 30], [0, -30], [30, -10]]) if (townOk(x + a, y + b)) { q = [x + a, y + b]; break; } m.x = q[0]; m.y = q[1]; m.dir = 'left'; netMove(); });
      return k === 'ribbon' ? 'town at night, first light at ' + SPOTS[0] : 'town at night, last light at ' + SPOTS[SPOTS.length - 1]; }
    if (k === 'ring') { lsOn(ID.ring); drop(ID.ring); toNight(); try { seaLab(RING_ISLE); } catch (e) { return 'seaLab failed: ' + e.message; } return 'at sea beside ' + ringName() + ', ring at ' + ringXY(); }
    if (k === 'lamp') { lsOn(ID.lamp); drop(ID.lamp);
      try { if (typeof LABM !== 'undefined' && (LABM.pick | 0) < mNeed(LAMP_LV)) { LABM.pick = mNeed(LAMP_LV); GOLD.pick = Math.max(GOLD.pick, LABM.pick); localStorage.setItem('m2lab_mine', JSON.stringify(LABM)); } } catch (e) {}
      const down = () => wait(() => !MN.busy && !WL.fading, () => { mineTo(LAMP_LV); wait(() => MN.lv === LAMP_LV && !MN.busy && !WL.fading, () => { const P = lampXY(), m = WL.me; if (!P) return; for (const [a, b] of [[0, 18], [16, 6], [-16, 6], [0, -14]]) if (hallOk(MINE, P[0] + a, P[1] + b)) { m.x = P[0] + a; m.y = P[1] + b; break; } m.path = []; m.dir = 'back'; }); });
      if (m.loc === MINE) down(); else wait(() => !WL.fading, () => { wlDoor(MINE); wait(() => WL.me.loc === MINE && !WL.fading && !MN.busy, down); });
      return 'to mine level ' + LAMP_LV; }
    return "ribbon | ribbon-end | ring | lamp"; }

  window.YNE = {
    on: k => on(ID[k] || k), hint, lab: labGo, LAMP_LV, SPOTS, RING_ISLE,
    state: () => { const m = WL.me, M = H.m; return {on: {ribbon: on(ID.ribbon), ring: on(ID.ring), lamp: on(ID.lamp)}, night: night(), place: m ? m.loc : null,
      wisp: {i: W.i, x: Math.round(W.x), y: Math.round(W.y), moving: W.go, a: +W.a.toFixed(2), done: W.done, distMe: m ? Math.round(Math.hypot(m.x - W.x, m.y - W.y)) : null},
      hunter: M ? {x: Math.round(M.x), y: Math.round(M.y), a: +M.a.toFixed(2), out: !!M.out, dist: Math.round(Math.hypot(m.x - M.x, m.y - M.y))} : null, ev: H.ev || null, huntAt: W.hunt ? Math.round(W.hunt - performance.now()) : null,
      ring: {isle: ringName(), at: ringXY()}, lamp: {lv: LAMP_LV, spot: typeof MN !== 'undefined' && MN.lv === LAMP_LV ? lampSpot() : null, at: typeof MN !== 'undefined' && MN.lv === LAMP_LV ? lampXY() : null}, flash: +GL.flash.toFixed(2), hint: hint(), sounds: Object.keys(AU.lp)}; }};
})();
