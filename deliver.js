/* ================= SPECIAL DELIVERY: THE POSTMAN'S POWER (10 Dec 2026, his pick) =================
   "lets do 2, but you can pick to fast travel to a player or location on the map"
   Only while you WEAR The Postman (SKINS 'postman', the Kill ending of "You're Next": functions/yn.js grant). Out in the town or the South:
     the round button (icons.js grid 'deliver', added here) opens the map. TOWN / THE SOUTH at the top. Tap a player's head: you land beside them.
     Tap anywhere else on the map: you land there (the nearest ground you can stand on).
     You fold into a black letter with a red seal, it flies there SIDEWAYS over its own shadow (the camera rides with it), and you step out of it.
     To the other map (his ask): the letter flies to the road out of the map you are on, the screen fades to black, and you stand where you tapped.
     EVERYONE SEES IT (his ask): the event 'dlv' in the world's ev list; their phones hide your body and fly the same letter.
   It only ever moves YOU, to ground you could have walked to, so nothing here asks the server (your phone already says where you stand).
   One delivery every DL.CD. Not in a round of Mafia, not while sitting, fishing, in the car, in a duel or with a window open.
   THE LAB (?lab): deliverLab('wear') puts the outfit on you, deliverLab('open'), deliverLab('to', x, y, loc), deliverLab('reset'). */
(() => {
  const DL = {CD: 10000,   /* (10 Dec, his ask: "make the cooldown less time"; was 30 s) */ SKIN: 'postman', SPD: 330};
  /* D = your own delivery. s: 0 none, 1 folding into the letter, 2 flying, 4 at the way out (the screen fades, the place changes), 6 stepping out.
     FL = other players' letters on this phone (the event 'dlv'): the same flight, drawn only. */
  const D = {s: 0, t: 0, x: 0, y: 0, z: 0, fx: 0, fy: 0, tx: 0, ty: 0, ex: 0, ey: 0, loc: -1, to: -1, dur: 1, hide: false, cd: 0, bits: [], e: null};
  const FL = [];
  const NOW = () => performance.now();
  const online = () => typeof NET !== 'undefined' && NET.on;
  const inRound = () => typeof GAME !== 'undefined' && !!GAME.on;
  const wears = e => !!(e && typeof PEOPLE !== 'undefined' && PEOPLE[e.i] && PEOPLE[e.i].skin === DL.SKIN);
  const owns = () => typeof OWNED !== 'undefined' && OWNED.has(DL.SKIN);
  const hasSouth = () => typeof SOUTH !== 'undefined' && !!IMG['hall/south'];
  const outside = l => l === -1 || (hasSouth() && l === SOUTH);
  const px = (R, C) => { const c = mk(R[0].length, R.length), x = c.getContext('2d'); R.forEach((r, y) => [...r].forEach((ch, i) => { if (C[ch]) { x.fillStyle = C[ch]; x.fillRect(i, y, 1, 1); } })); return c; };
  const LC = {K: '#1a1430', D: '#2a2a32', G: '#5c5c66', E: '#1e1e26', R: '#c82c30', r: '#8c1824'};
  /* the letter, flying SIDEWAYS (his ask): the flat envelope leaned over on whole pixels (each two rows slide one more pixel), nose into the way it flies;
     two frames, the second with its tail end dipped, so it flutters */
  const FLAT = ['.KKKKKKKKKKK.', 'KGDDDDDDDDDGK', 'KDGDDDDDDDGDK', 'KDDGDDRDDGDDK', 'KDDDGRRRGDDDK', 'KDDDDrRrDDDDK', 'KDDDGDDDGDDDK', 'KDDGDDDDDGDDK', 'KEEEEEEEEEEEK', '.KKKKKKKKKKK.'];
  const lean = (rows, k) => { const H = rows.length, n = Math.ceil((H - 1) / k); return rows.map((r, y) => { const sh = Math.floor((H - 1 - y) / k); return '.'.repeat(sh) + r + '.'.repeat(n - sh); }); };
  const flip = rows => rows.map(r => [...r].reverse().join(''));
  const LET = {r: [px(lean(FLAT, 2), LC), px(lean(FLAT, 3), LC)]}; LET.l = [px(flip(lean(FLAT, 2)), LC), px(flip(lean(FLAT, 3)), LC)];
  const SHADOW = [px(['..KKKKKKKKK..', 'KKKKKKKKKKKKK', 'KKKKKKKKKKKKK', '..KKKKKKKKK..'], {K: 'rgba(8,6,20,.5)'}), px(['.KKKKKKK.', 'KKKKKKKKK', '.KKKKKKK.'], {K: 'rgba(8,6,20,.42)'})];   // near the ground, and high up
  const BIT = [px(['W'], {W: '#e8e8f0'}), px(['R'], {R: '#c82c30'}), px(['G'], {G: '#5c5c66'})];
  if (window.M2_ICONS) M2_ICONS.deliver = ['..........', '.KKKKKKKK.', 'KHKhhhhKHK', 'KhhKhhKhhK', 'KhhhKKhhhK', 'KhhhRRhhhK', 'KhhhRrhhhK', 'KhhhhhhhhK', '.KKKKKKKK.', '..........'];

  try { SFX.dlvGo = () => { hiss(.35, {vol: .08, bp: 1800}); tone(420, .3, {type: 'triangle', vol: .06, to: 880}); };
    SFX.dlvLand = () => { tone(700, .16, {type: 'triangle', vol: .07, to: 360}); hiss(.2, {vol: .06, bp: 900}); }; } catch (e) {}
  const snd = k => { try { sfx(k); } catch (e) {} };

  function busy(e) {
    if (!e || !outside(e.loc) || e.ko || e.seat || e.car || e.fly || e.air || e.ab || e.abTg || e.drink || e.caseFx || e.shr || e.hnt || e.hntOut) return true;
    if (scene !== scenes.town || inRound() || WL.fading) return true;
    if (document.querySelector('#phone.krCut') || ($('#clk') && $('#clk').classList.contains('on'))) return true;
    if (typeof FISH !== 'undefined' && FISH.on) return true;
    if (typeof DUEL !== 'undefined' && (DUEL.out || DUEL.ask)) return true;
    if (typeof DECOR !== 'undefined' && DECOR.on) return true;
    return false; }
  const cdLeft = () => Math.max(0, D.cd - Date.now());
  const can = () => { const m = WL.me; return !!(m && wears(m) && owns() && !D.s && !busy(m)); };

  /* where you can land near (x, y) on a map: the end of the walk there from a spot that is surely open ground */
  function landing(loc, x, y) { const m = WL.me; let a = null;
    try { if (loc === -1) { const from = m.loc === -1 ? [m.x, m.y] : [280, TOWNB() - 14]; a = townPath(from[0], from[1], x, y); if (a && !a.length) a = [from]; }
      else { const H = hallOf(loc), from = m.loc === loc ? [m.x, m.y] : H.spawn; a = hallPath(loc, from[0], from[1], x, y); if (a && !a.length) a = [from]; } } catch (e) { a = null; }
    if (!a || !a.length) return null; const p = a[a.length - 1]; return [p[0], p[1]]; }
  /* the way out of a map to the other one: the letter flies here, then the screen fades (his ask) */
  const wayOut = loc => loc === -1 ? [280, TOWNB() - 8] : [(S_ENTRY.x0 + S_ENTRY.x1) / 2, 10];
  const flyTime = (ax, ay, bx, by) => Math.min(2.4, Math.max(.7, Math.hypot(bx - ax, by - ay) / DL.SPD));

  function go(loc, x, y) { const m = WL.me; if (!can() || cdLeft()) return false; const p = landing(loc, x, y); if (!p) { snd('close'); return false; }
    shut(); m.path = []; m.todo = null; m.walk = false; WL.sel = null; try { wlMenu(); } catch (e) {}
    const same = loc === m.loc, E = same ? p : wayOut(m.loc);
    Object.assign(D, {s: 1, t: 0, x: m.x, y: m.y, z: 0, fx: m.x, fy: m.y, tx: p[0], ty: p[1], ex: E[0], ey: E[1], loc: m.loc, to: loc, hide: false, bits: [], e: m});
    D.dur = flyTime(m.x, m.y, E[0], E[1]); D.cd = Date.now() + DL.CD; snd('dlvGo'); puff(D, m.x, m.y - 14, 10); btnPaint();
    tell({fx: Math.round(m.x), fy: Math.round(m.y), ex: Math.round(E[0]), ey: Math.round(E[1]), loc: m.loc, tl: loc}); return true; }
  function puff(F, x, y, n) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, v = 20 + Math.random() * 40; F.bits.push({x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 20, t: 0, life: .35 + Math.random() * .3, k: i % 3}); } }
  const ease = k => k * k * (3 - 2 * k);
  const bitsStep = (F, dt) => { for (const b of F.bits) { b.t += dt; b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 90 * dt; } F.bits = F.bits.filter(b => b.t < b.life); };
  /* the flight itself, the same for your letter and anybody's: up out of the body, across (a low arc, a paper trail), and at the end true */
  function fly(F, dt) {
    if (F.s === 1) { F.hide = F.t > .12; F.z = Math.min(1, F.t / .3) * 20; if (F.t >= .3) { F.s = 2; F.t = 0; } return false; }
    const k = Math.min(1, F.t / F.dur), e = ease(k); F.x = F.fx + (F.ex - F.fx) * e; F.y = F.fy + (F.ey - F.fy) * e; F.z = 20 + Math.sin(k * Math.PI) * 16;
    if (Math.random() < dt * 22) F.bits.push({x: F.x, y: F.y - F.z - 2, vx: (Math.random() - .5) * 14, vy: 8, t: 0, life: .4, k: 0});
    return k >= 1; }
  function step(dt) { const m = WL.me; if (!D.s || !m) { bitsStep(D, dt); return; } D.t += dt; bitsStep(D, dt);
    if (scene !== scenes.town || (D.s < 4 && m.loc !== D.loc) || (D.s === 6 && m.loc !== D.to)) { D.s = 0; D.hide = false; return; }   // something else took you somewhere: let go
    if (D.s === 1 || D.s === 2) { if (fly(D, dt)) { if (D.to === D.loc) { m.x = D.tx; m.y = D.ty; arrive(); } else { D.s = 4; D.t = 0; wlDoor(D.to); } } }
    else if (D.s === 4) { if (D.t > 5) { D.s = 0; D.hide = false; return; }
      if (m.loc === D.to) { m.x = D.tx; m.y = D.ty; m.dir = 'front'; m.path = []; D.hide = false; if (!WL.fading) { D.s = 0; snd('dlvLand'); puff(D, m.x, m.y - 14, 12); try { netMove(); } catch (e) {} btnPaint(); } } }
    else if (D.s === 6) { D.z = Math.max(0, 20 - D.t / .22 * 20); if (D.t >= .1) D.hide = false; if (D.t >= .22) { D.s = 0; btnPaint(); } } }
  function arrive() { const m = WL.me; D.x = D.tx; D.y = D.ty; D.z = 20; D.s = 6; D.t = 0; m.dir = 'front'; m.path = []; m.walk = false; snd('dlvLand'); puff(D, m.x, m.y - 14, 12); try { netMove(); } catch (e) {} }

  /* ---------- everybody else sees it: the event 'dlv' {fx, fy, ex, ey, loc, tl} in the world's ev list (index.html netEv's shape) ---------- */
  function tell(more) { if (!online()) return; try { NET.ref.child('ev').push(Object.assign({k: 'dlv', by: NET.uid, to: null, ts: TS()}, more)).catch(() => {}); } catch (e) {} }
  function other(v, e) { if (!e || e === WL.me) return; const n = k => +v[k] || 0, loc = v.loc | 0;
    for (let i = FL.length - 1; i >= 0; i--) if (FL[i].e === e) { FL[i].e.dlvHide = false; FL.splice(i, 1); }
    const F = {e, s: 1, t: 0, x: n('fx'), y: n('fy'), z: 0, fx: n('fx'), fy: n('fy'), ex: n('ex'), ey: n('ey'), loc, to: v.tl | 0, hide: false, bits: []};
    F.dur = flyTime(F.fx, F.fy, F.ex, F.ey); e.path = []; e.walk = false; puff(F, F.fx, F.fy - 14, 10); FL.push(F);
    const m = WL.me; if (m && m.loc === loc && Math.hypot(m.x - F.fx, m.y - F.fy) < 260) snd('dlvGo'); }
  function others(dt) { for (let i = FL.length - 1; i >= 0; i--) { const F = FL[i], e = F.e; F.t += dt; bitsStep(F, dt);
      if (F.s === 9) { if (!F.bits.length) FL.splice(i, 1); continue; }
      const done = fly(F, dt); e.dlvHide = F.hide; if (F.hide) { e.path = []; e.walk = false; }
      if (done || F.t > 6) { e.dlvHide = false; if (F.to === F.loc && e.loc === F.loc) { e.x = F.ex; e.y = F.ey; e.path = []; e.dir = 'front'; } puff(F, F.ex, F.ey - 14, 10); F.s = 9; F.hide = false; } } }
  { let last = null; const hook = () => { const p = window.pwNet; if (p && p.dl) return; const f = (v, e) => { if (v && v.k === 'dlv') { try { other(v, e); } catch (x) { console.warn(x); } return true; } return p ? p(v, e) : false; };
      f.dl = 1; if (p && p.hn) f.hn = 1; window.pwNet = f; last = f; }; hook(); setInterval(hook, 3000); }   // (powers.js and haunt.js sit in the same chain: stay in it)

  /* what is drawn: the shadow on the ground (its own thing, so the gap shows the letter is in the air: his ask), the letter over everything, the paper bits */
  /* in the 3D world: a real black letter with its red seal, nose first, rocking on the air, its shadow on the ground under it; the paper bits are little sheets that flutter down (p3d.js, island/prdaily.js) */
  const BC3 = [[250, 248, 240], [208, 44, 50], [96, 96, 112]];
  function real3(F) { const g0 = F.s === 9 || !F.s ? (F.ey == null ? null : F.ey + 1) : F.y + 1;
    for (const b of F.bits) if (!b.p3) { b.p3 = 1; const gy = g0 == null ? b.y + 14 : Math.max(b.y, g0); P3.part(b.x, gy, Math.max(2, gy - b.y), {vx: b.vx, vz: (Math.random() - .5) * 40, vy: Math.max(-6, -b.vy), g: 60, drag: 1.6, l: b.life * 2.2, s: 2, b: 1, c: BC3[b.k]}); }
    if (!F.s || F.s === 9 || !F.hide || (F === D && D.s === 4 && WL.me.loc !== D.loc)) return; const t = NOW(), k = F.s === 2 ? Math.cos(Math.min(1, F.t / F.dur) * Math.PI) : 0;
    P3.prop('letter', F.x, F.y, F.z + 8 + Math.sin(t * .006) * 1.4, {a: F.ex === F.fx && F.ey === F.fy ? 0 : P3.yaw(F.ex - F.fx, F.ey - F.fy), pit: -.12 - k * .3 + Math.sin(t * .011) * .08, rol: Math.sin(t * .0085) * .42, hide: 1, key: F === D ? 'me' : 'o' + F.fx}); }
  function draw3(F, out) { if (window.P3 && P3.on()) { real3(F); return; } const add = (x, y, up, im, dy) => out.push({img: BIT[0], x: 0, y: 0, base: y + .5, glow: true, w3b: [x - 20, y - up - 26, 40, up + 30], after() { lx.drawImage(im, Math.round(X(x) - im.width / 2), Math.round(Y(y) - up) - dy); }});   // the 3D world: how high it flies is height, not further up the map
    const gone = !F.s || F.s === 9 || !F.hide || (F === D && D.s === 4 && WL.me.loc !== D.loc); for (const b of F.bits) { const gy = F.s === 9 || !F.s ? Math.max(b.y, (F.ey == null ? b.y : F.ey) + 1) : F.y + 1; add(b.x, gy, Math.max(0, gy - b.y), BIT[b.k], 0); } if (gone) return;
    const s3 = window.W3Q ? W3Q.turnd(F.ex - F.fx, F.ey - F.fy)[0] : F.ex - F.fx, side = Math.abs(s3) < 2 ? (F.side || 'r') : s3 < 0 ? 'l' : 'r'; F.side = side; const f = LET[side][(NOW() / 130 | 0) % 2], sh = SHADOW[F.z > 28 ? 1 : 0];
    out.push({img: sh, x: Math.round(F.x - sh.width / 2), y: Math.round(F.y) - 2, base: F.y - 1}); add(F.x, F.y, F.z, f, 10); }
  window.dlvCam = () => D.s && D.hide && WL.me.loc === D.loc && D.s !== 6 ? [D.x, D.y] : null;   // (w3quest.js: the 3D camera rides with it too)
  function draw(F, out) { if (window.W3D && W3D.on) { draw3(F, out); return; } for (const b of F.bits) out.push({img: BIT[b.k], x: Math.round(b.x), y: Math.round(b.y), base: 99999});
    if (!F.s || F.s === 9 || !F.hide || (F === D && D.s === 4 && WL.me.loc !== D.loc)) return;
    const dx = F.ex - F.fx, side = Math.abs(dx) < 2 ? (F.side || 'r') : dx < 0 ? 'l' : 'r'; F.side = side; const f = LET[side][(NOW() / 130 | 0) % 2], sh = SHADOW[F.z > 28 ? 1 : 0];
    out.push({img: sh, x: Math.round(F.x - sh.width / 2), y: Math.round(F.y) - 2, base: F.y - 1});
    out.push({img: f, x: Math.round(F.x - f.width / 2), y: Math.round(F.y - F.z) - 10, base: 99999}); }
  function objs(loc) { const out = []; if (D.loc === loc || D.bits.length) { if (D.s ? (D.s === 4 || D.s < 4 ? D.loc === loc : D.to === loc) : true) draw(D, out); }
    for (const F of FL) if (F.loc === loc) draw(F, out); return out; }
  if (typeof decorObjs === 'function') { const dob = decorObjs; decorObjs = function (where) { const r = dob.apply(this, arguments) || []; try { const m = WL.me; if (where === 'out' && m && m.loc === -1) r.push(...objs(-1)); } catch (e) {} return r; }; }
  function hookSouth() { if (!hasSouth() || hookSouth.done) return; const H = hallOf(SOUTH); if (!H) return; hookSouth.done = true; const ob = H.objs;
    H.objs = function () { const r = (ob ? ob.apply(this, arguments) : null) || []; try { r.push(...objs(SOUTH)); } catch (e) {} return r; }; }
  { const wd = wlDraw; wlDraw = function (e, t) { const o = wd(e, t); if ((e === WL.me && D.s && D.hide) || e.dlvHide) o.alpha = 0; return o; }; }
  /* the camera rides with your letter (the spot on the ground under it, so the letter itself sits above the middle) */
  { const v0 = view; view = function (img, cx, cy, ...rest) { const m = WL.me;
      if (D.s && D.hide && m && scene === scenes.town && m.loc === D.loc && D.s !== 6) { cx += D.x - m.x; cy += D.y - m.y; }
      return v0.call(this, img, cx, cy, ...rest); }; }
  { const fr = scenes.town.frame; scenes.town.frame = function (dt, t) { hookSouth(); let saved = null;
      if (D.s) { saved = JOY.m; JOY.m = 0; const m = WL.me; if (m) { m.path = []; m.todo = null; } }
      try { return fr.apply(this, arguments); } finally { if (saved != null) JOY.m = saved; const d2 = Math.min(.05, dt || 0); try { step(d2); btnPaint(); } catch (e) { console.warn(e); D.s = 0; D.hide = false; } try { others(d2); } catch (e) { console.warn(e); FL.length = 0; } } }; }
  cv.addEventListener('pointerdown', e => { if (D.s && scene === scenes.town) e.stopImmediatePropagation(); }, true);

  /* ---------- the round button ---------- */
  const btn = rndBtn('deliverBtn', 'deliver', 'Special Delivery');
  btn.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); if (!can() || cdLeft()) return; open(); });
  function btnPaint() { const m = WL.me, show = !!(m && scene === scenes.town && outside(m.loc) && wears(m) && owns() && !inRound() && !m.car && !m.fly);
    rndShow(btn, show); if (!show) return;
    const pb = $('#punchBtn'); if (pb && getComputedStyle(pb).display !== 'none') { const b = parseFloat(pb.style.bottom || getComputedStyle(pb).bottom); if (b === b) btn.style.bottom = (b + 94) + 'px'; }
    const dis = !!D.s || !!cdLeft() || busy(m); if (btn.disabled !== dis) btn.disabled = dis; }

  /* ---------- the map you pick on ---------- */
  const st = document.createElement('style');
  st.textContent = `
#dlvModal{left:0!important;right:0!important;top:0!important;bottom:0!important;max-height:none!important;width:auto;height:auto;margin:0;border-radius:0;z-index:70;overflow:hidden;background:#141a33!important;color:#fff;
  padding:calc(12px + env(safe-area-inset-top)) calc(12px + var(--sr,0px)) calc(10px + env(safe-area-inset-bottom)) calc(12px + var(--sl,0px))}
#dlvModal.on{display:flex;flex-direction:column}
#dlvModal .mhd{display:flex;justify-content:space-between;align-items:center;flex:none;margin-bottom:8px}
#dlvModal .mhd b{font:700 22px 'Pixelify Sans';letter-spacing:1px}
#dlvX{width:40px;height:40px;padding:0;display:flex;align-items:center;justify-content:center}
#dlvTabs{display:flex;gap:8px;flex:none;margin-bottom:8px}#dlvTabs .btn{flex:1}#dlvTabs .btn.sel{filter:brightness(1.35)}
#dlvScroll{flex:1;min-height:0;overflow:auto;border:3px solid #0f0b1e;border-radius:6px;background:#0c0919;scrollbar-width:none}#dlvScroll::-webkit-scrollbar{display:none}
#dlvIn{position:relative;width:100%;cursor:pointer}#dlvCv{display:block;width:100%;height:auto;image-rendering:pixelated}
.dlvP{position:absolute;width:30px;height:30px;transform:translate(-50%,-85%);padding:0;margin:0;background:#fff;border:2px solid #0f0b1e;border-radius:5px;cursor:pointer;-webkit-tap-highlight-color:transparent}
.dlvP img{width:100%;height:100%;object-fit:contain;image-rendering:pixelated;display:block}
.dlvP span{position:absolute;left:50%;top:100%;transform:translate(-50%,1px);font:700 12px 'Pixelify Sans';color:#fff;background:#1a1430;border:2px solid #0f0b1e;border-radius:4px;padding:0 4px 1px;white-space:nowrap;pointer-events:none}
.dlvP.me{background:#ffd25e;pointer-events:none;animation:tmBob 1s steps(2) infinite}`;
  document.head.appendChild(st);
  const ref = $('#beerModal'), d = document.createElement('div'); d.className = 'modal'; d.id = 'dlvModal';
  d.innerHTML = `<div class="mhd"><b>SPECIAL DELIVERY</b><button class="btn dark" id="dlvX">${ic('cross', 2, 'solo')}</button></div>
<div id="dlvTabs"><button class="btn dark" data-k="town">TOWN</button><button class="btn dark" data-k="south">THE SOUTH</button></div>
<div id="dlvScroll"><div id="dlvIn"><canvas id="dlvCv" width="8" height="8"></canvas></div></div>`;
  ref.parentNode.insertBefore(d, ref);
  const M = {which: 'town', W: 1, H: 1, ox: 0};
  const locOf = () => M.which === 'south' ? SOUTH : -1;
  function paint() { const c = $('#dlvCv'), x = c.getContext('2d'); M.ph = window.mapPhoto ? mapPhoto(M.which) : null; c.style.imageRendering = M.ph ? 'auto' : '';
    if (M.ph) { const {P, im} = M.ph, k = M.which; M.W = c.width = P.w; M.H = c.height = P.h; M.ox = 0; x.fillStyle = '#3f8f35'; x.fillRect(0, 0, P.w, P.h); const put = () => { if (M.which === k) x.drawImage(im, 0, 0); }; if (im.complete && im.width) put(); else im.addEventListener('load', put, {once: true}); return; }
    if (M.which === 'south') { const g = IMG['hall/south']; M.W = g.width; M.H = g.height; M.ox = 0; c.width = M.W; c.height = M.H; x.drawImage(g, 0, 0);
      try { southObjs({x: -9999, y: -9999}, 0).sort((a, b) => a.base - b.base).forEach(o => { if (o.img) x.drawImage(o.img, o.x, o.y); }); } catch (e) {} }
    else { const g = dayTown(); M.W = g.width; M.H = g.height; M.ox = g.ox || 0; c.width = M.W; c.height = M.H; x.drawImage(g, 0, 0); try { const w = wheelObj(); if (w && w.img) x.drawImage(w.img, w.x + M.ox, w.y); } catch (e) {} } }
  function heads() { const box = $('#dlvIn'), m = WL.me, L = locOf(); box.querySelectorAll('.dlvP').forEach(e => e.remove());
    for (const e of wlAll()) { if (!e || e.loc !== L || e.ko) continue; const p = PEOPLE[e.i]; if (!p) continue; const src = face(e === m ? looksLike(0) : p.skin); if (!src) continue;
      const b = document.createElement('button'); b.className = 'dlvP' + (e === m ? ' me' : ''); const [bx, by] = M.ph ? M.ph.at(e.x, e.y) : [e.x + M.ox, e.y]; b.style.left = clamp(bx / M.W * 100, 4, 96) + '%'; b.style.top = clamp(by / M.H * 100, 5, 100) + '%';
      b.innerHTML = `<img src="${src}" alt="">` + (e === m ? '' : `<span></span>`); if (e !== m) { b.querySelector('span').textContent = p.n || ''; b.onclick = ev => { ev.stopPropagation(); go(L, e.x + (e.x > m.x || m.loc !== L ? -14 : 14), e.y + 2); }; }
      box.appendChild(b); } }
  function tab(k) { M.which = k === 'south' && hasSouth() ? 'south' : 'town'; d.querySelectorAll('#dlvTabs .btn').forEach(b => b.classList.toggle('sel', b.dataset.k === M.which)); paint(); heads();
    const m = WL.me, sc = $('#dlvScroll'); requestAnimationFrame(() => { sc.scrollTop = m.loc === locOf() ? Math.max(0, (M.ph ? M.ph.at(m.x, m.y)[1] : m.y) / M.H * $('#dlvIn').clientHeight - sc.clientHeight / 2) : 0; }); }
  function open() { const m = WL.me; if (!m) return; document.querySelectorAll('.modal.on').forEach(q => q.classList.remove('on'));
    $('#dlvTabs').style.display = hasSouth() ? '' : 'none'; d.classList.add('on'); tab(m.loc === -1 ? 'town' : 'south'); snd('click'); }
  function shut() { d.classList.remove('on'); }
  $('#dlvX').onclick = () => { shut(); snd('close'); };
  d.querySelectorAll('#dlvTabs .btn').forEach(b => { b.onclick = () => { snd('click'); tab(b.dataset.k); }; });
  $('#dlvIn').addEventListener('click', e => { const r = $('#dlvCv').getBoundingClientRect(); if (!r.width) return; const px = (e.clientX - r.left) / r.width * M.W, py = (e.clientY - r.top) / r.height * M.H; if (M.ph) go(locOf(), ...M.ph.from(px, py)); else go(locOf(), px - M.ox, py); });
  setInterval(() => { if (d.classList.contains('on')) { if (!can()) shut(); else heads(); } }, 700);

  window.deliverLab = (k, x, y, loc) => { if (typeof LABLOCAL === 'undefined' || !LABLOCAL) return;
    if (k === 'wear') { OWNED.add(DL.SKIN); try { if (typeof LABOWN !== 'undefined') { LABOWN.add(DL.SKIN); localStorage.setItem('m2lab_own', JSON.stringify([...LABOWN])); } } catch (e) {} PEOPLE[0].skin = DL.SKIN; }
    else if (k === 'open') open(); else if (k === 'to') return go(loc == null ? WL.me.loc : loc, x, y); else if (k === 'reset') { D.cd = 0; D.s = 0; D.hide = false; }
    else if (k === 'bot') { const b = WL.bots.find(q => q.loc === WL.me.loc) || WL.bots[0]; if (b) other({k: 'dlv', fx: b.x, fy: b.y, ex: x == null ? b.x + 160 : x, ey: y == null ? b.y + 90 : y, loc: b.loc, tl: loc == null ? b.loc : loc}, b); return FL; }   // as if a lab player used it
    return D; };
})();
