/* ================= THE BUS TO PARKVILLE (23 Dec 2026) =================
   Chris: "i cant get on the bus. it just makes me walk on top of it".
   The yellow bus comes to the stop by the town's crossing on the hour (island/actors.js drives it, by the game's clock). Its door open: walk in, tap the bus, or press the round button.
   It takes you off the screen, and you ride into Parkville: the whole suburb (island/park.js) in a frame of its own over the game, with you in your own outfit. Its bus brings you back to this stop. */
if (window.W3D) (() => {
  const W3 = W3D, P = W3.places, PKV = 100 + HALLS.length;
  HALLS.push({k: 'parkville', name: 'Parkville', step: 'stone', door: [-999, -999], spawn: [2, 2, 'front'], out: true, spots: [], hint: ' ', back: [368, 1108]});
  const HP = HALLS[PKV - 100]; Object.assign(HP, {g: new Uint8Array(1), m: new Uint8Array(1), w: 1, h: 1, gs: 4, gw: 1, gh: 1});
  HP.frame = () => { lx.fillStyle = '#04040e'; lx.fillRect(0, 0, cam.lw + 2, cam.lh + 2); return new Map(); }; HP.joy = () => true; HP.tap = () => true;

  let R = null, el = null;   // R: getting on ('on') or off ('off') the bus right now
  const live = () => { const m = WL.me, f = W3.F[P[-1].t]; return m && !W3.dead && scene === scenes.town && m.loc === -1 && f && f.ok && f.H ? f.H : null; };
  const door = H => { const b = H.bus(); if (!b) return null; const d = P[-1].from(b.door[0], b.door[1]); return {b, x: d[0], y: d[1]}; };
  const free = m => !R && !WL.fading && !m.ko && !m.seat && !m.car && !m.ab && !isFly(m);
  const near = (m, D, r) => Math.abs(m.x - D.x) < r && m.y > D.y - 4 && m.y < D.y + r;

  /* ---------- on ---------- */
  function board() { const m = WL.me, H = live(), D = H && door(H); if (!D || !D.b.on || !free(m)) return false;
    m.path = []; m.todo = null; m.act = null; WL.sel = null; try { wlMenu(); } catch (e) {} WL.fading = true; R = {k: 'on', t: 0, D, a: [m.x, m.y]}; return true; }
  /* ---------- there ---------- */
  HP.enter = () => { R = null; W3.aboard = false; close(); el = document.createElement('iframe'); el.id = 'parkFrame'; el.title = 'Parkville'; el.allow = 'autoplay'; el.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;border:0;z-index:58;background:#04040e';
    el.src = `island-test.html?parkville=1&ingame=1&by=bus&at=${((gameClock().f + .0005) % 1).toFixed(4)}&v=${JSV}`; el.onload = () => { try { el.contentWindow.focus(); } catch (e) {} }; $('#phone').append(el); };
  const close = () => { if (el) { el.remove(); el = null; try { window.focus(); } catch (e) {} } };
  /* ---------- and back ---------- */
  window.PARKBUS = {loc: PKV, board, get state() { return R && R.k; }, home() { const m = WL.me; if (!m || m.loc !== PKV) { close(); return; } WL.fading = false; wlDoor(-1); }, look};
  { const wi = wlDoorIn; wlDoorIn = function (ci) { const was = WL.me && WL.me.loc, r = wi.apply(this, arguments); if (was === PKV && ci !== PKV) { close(); const H = ci === -1 && live(); if (H) { H.busCome(); W3.aboard = true; R = {k: 'off', t: 0}; } } return r; }; }
  setInterval(() => { if (el && (scene !== scenes.town || !WL.me || WL.me.loc !== PKV)) { close(); } if (R && !live()) { R = null; W3.aboard = false; } }, 400);

  /* ---------- each picture of the town ---------- */
  const tk = W3.take; W3.take = function () { try { step(); } catch (e) { console.warn('bus', e); R = null; W3.aboard = false; } return tk.apply(this, arguments); };
  function step() { const H = live(); if (!H) return; const m = WL.me, dt = Math.min(.05, W3.dt || .016);
    if (!H.sfx) H.sfx = (n, o) => { if (SND.on && SND.ctx) H.hear(SND.ctx, n, o); };
    if (!R) { if (!isFly(m) && !m.seat && !WL.fading) { const q = P[-1].to(m.x, m.y), b = H.bump(q[0], q[1]); if (b) { [m.x, m.y] = P[-1].from(b[0], b[1]); m.path = []; m.walk = false; } } return; }
    R.t += dt; const D = door(H);
    if (R.k === 'on') { if (!R.in) { const k = Math.min(1, R.t / .42); m.x = R.a[0] + (R.D.x - R.a[0]) * k; m.y = R.a[1] + (R.D.y + 1 - R.a[1]) * k; m.dir = 'back'; m.walk = k < 1; if (k >= 1) { R.in = R.t; W3.aboard = true; m.walk = false; } return; }
      if (!R.go && R.t - R.in > .4) { R.go = R.t; H.busGo(); }
      if (R.go && !R.sent && R.t - R.go > 2) { R.sent = true; R.x = null; WL.fading = false; wlDoor(PKV); }
      if (R.sent && R.t - R.go > 14) { R = null; W3.aboard = false; H.busFree(); }   /* it never came to anything: you stand at the stop again */
      return; }
    if (!R.out) { m.walk = false; if (D) { m.x = D.x; m.y = D.y + 1; } if (D && D.b.open || R.t > 7) { R.out = R.t; W3.aboard = false; R.a = [m.x, m.y]; m.dir = 'front'; } return; }
    const k = Math.min(1, (R.t - R.out) / .55); m.y = R.a[1] + 17 * k; m.x = R.a[0]; m.dir = 'front'; m.walk = k < 1; if (k >= 1) { R = null; H.busFree(); netMove(); } }
  /* the camera goes with the bus while you are in it, a little way */
  { const c0 = P[-1].cam; W3.use(-1, {cam: m => { if (R && W3.aboard) { const H = live(), b = H && H.bus(), s = P[-1].from(526 - 38, 1150); if (b) { const q = P[-1].from(b.x - 38, b.z + 14); return [Math.max(s[0] - 150, Math.min(s[0] + 150, q[0])), q[1]]; } return R.last || s; } return c0 ? c0(m) : null; }}); }
  /* nobody walks while the bus is busy with them */
  { const js = joyStep; joyStep = function (x, y) { return R ? [x, y] : js.apply(this, arguments); }; }

  /* ---------- the ways on: walk into the open door, tap the bus, the round button ---------- */
  { const g0 = southGate; southGate = function (m, J) { const H = live(), D = H && door(H); if (D && D.b.on && J.y < -.35 && near(m, D, 9) && board()) return true; return g0.apply(this, arguments); }; }
  { const t0 = southTownTap; southTownTap = function (m, x, y) { const H = live(), D = H && door(H); if (D && free(m)) { const q = P[-1].to(x, y); if (H.busHit(q[0], q[1]) || H.bump(q[0], q[1])) { if (near(m, D, 12)) board(); else wlGo(m, D.x, D.y + 7, () => board()); return true; } } return t0.apply(this, arguments); }; }
  if (window.M2_ICONS) M2_ICONS.bus = ['KKKKKKKKKK', 'KWWWWWWWWK', 'KKKKKKKKKK', 'KLWLKLWLLK', 'KLLLKLLLLK', 'KGGGGGGGGK', 'KGGGGGGGgK', 'KgKKggKKgK', 'KKsSKKsSKK', '..KK..KK..'];
  const btn = rndBtn('busBtn', 'bus', 'Get on'); btn.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); if (board()) sfx('click'); });
  { const fr = scenes.town.frame; scenes.town.frame = function () { const r = fr.apply(this, arguments); try { const H = live(), m = WL.me, D = H && door(H), on = !!(D && D.b.on && free(m) && near(m, D, 32) && !document.querySelector('.modal.on')); if (btn.classList.contains('on') !== on) btn.classList.toggle('on', on);
      if (on) { const pb = $('#punchBtn'); if (!btn.style.getPropertyValue('--pb')) { const v = pb.style.getPropertyValue('--pb'); if (v) btn.style.setProperty('--pb', v); } if (getComputedStyle(pb).display !== 'none') { const b = parseFloat(getComputedStyle(pb).bottom); if (b === b) btn.style.bottom = (b + 94) + 'px'; } } } catch (e) {} return r; }; }

  /* ---------- you, as you look here: four ways round and eight steps of each, for Parkville ---------- */
  function look() { const m = WL.me, name = m && (m.skin || (m.i != null && PEOPLE[m.i] && PEOPLE[m.i].skin)) || PEOPLE[0].skin, w = 56, h = 60; if (!name || !SP[name] || STACK[name] || FLY[name]) return null;
    const c = mk(w, h), g = c.getContext('2d', {willReadFrequently: true}), was = lx, s0 = [cam.x, cam.y, cam.hi], S = {}, one = (dir, t, walk) => { g.clearRect(0, 0, w, h); drawChar({name, dir, x: w / 2, y: h - 1, t, walk, phase: 0, noShadow: true}); return {w, h, d: g.getImageData(0, 0, w, h).data}; };
    lx = g; cam.x = cam.y = 0; cam.hi = false; try { for (const d of ['front', 'back', 'left', 'right']) { S[d] = one(d, 200, false); for (let i = 0; i < 8; i++) S['walk_' + d + '_' + i] = one(d, i * 95 + 10, true); } } finally { lx = was; [cam.x, cam.y, cam.hi] = s0; } return S; }
})();
