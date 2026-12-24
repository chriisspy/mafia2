/* THE GRAVEDIGGER'S SHOVEL DIGS (12 Dec 2026, his ask: "make it so the gravediggers shovel sometimes can find buried coins as well").
   Whoever holds the shovel (the Kill ending's keepsake, kit.qi 'ynshovel') finds a few small mounds of turned earth about the town each day
   (Sydney's day, as every daily). Walk to one: the round shovel button comes up (or tap the mound). Dig it: sometimes coins, sometimes only dirt.
   Only you see your mounds. The mound is the Gravedigger fight's own (gravedig.js), so it is the same earth.
   THE COINS ARE THE SERVER'S (functions/yn.js ynDig): it counts the day's digs (DIGS a day) and rolls what was under each one. Where the mounds
   are is only this phone's business: nothing is gained by knowing or moving them. In the lab the same thing happens on this phone alone.
   Lab: shovelLab('on'|'off') gives or takes the shovel, shovelLab('new') fills today's mounds again, shovelLab() tells. */
(() => {
  if (typeof scenes === 'undefined' || typeof decorObjs !== 'function' || typeof rndBtn !== 'function') return;
  const DIGS = 3, NEAR = 13;
  const lsG = k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, lsS = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) {} };
  const lab = () => typeof LABLOCAL !== 'undefined' && !!LABLOCAL;
  const today = () => { try { return dayKey(); } catch (e) { return ''; } };
  const D = {k: '', n: 0, busy: false, dig: null, fx: [], spots: null, spotK: '', want: -1};
  const has = () => { try { return lab() ? lsG('m2_yn_shovel') === '1' || (window.questItemHas && questItemHas('ynshovel')) : !!(window.questItemHas && questItemHas('ynshovel')); } catch (e) { return false; } };
  const done = () => { if (lab()) { const v = (lsG('m2_yn_dig') || '').split('|'); return v[0] === today() ? +v[1] || 0 : 0; } return D.k === today() ? D.n : 0; };
  /* the earth: the Gravedigger fight's own mound, and its clods */
  const K = '#1a1430', P = {K, d: '#6b4a2e', D: '#8a6440', b: '#3e2a1a', s: '#9aa096'};
  const pi = rows => { const c = mk(rows[0].length, rows.length), x = c.getContext('2d'); rows.forEach((r, y) => [...r].forEach((ch, i) => { if (P[ch]) { x.fillStyle = P[ch]; x.fillRect(i, y, 1, 1); } })); return c; };
  const MOUND = pi(['....KKKKK....', '..KKdDDDdKK..', '.KdDDdDdDDdK.', 'KdDdddsdddDdK', 'KddbdddddbddK', '.KbbbbbbbbbK.', '..KKKKKKKKK..']);
  const LOW = pi(['...KKKKKKK...', '.KKdDdDDdDKK.', 'KdDdddsdddDdK', '.KbbbbbbbbbK.', '..KKKKKKKKK..']);
  const CLOD = pi(['.KK.', 'KdDK', 'KdbK', '.KK.']);
  /* where today's mounds are: the same all day on this phone, somewhere you can stand, not on top of each other */
  function spots() { const in3 = !!(window.W3Q && W3Q.free(0, 0) != null), k = (in3 ? '3|' : '') + today() + '|' + (typeof NET !== 'undefined' && NET.uid || '') + '|' + (typeof XMAS !== 'undefined' && XMAS ? 1 : 0); if (D.spots && D.spotK === k) return D.spots;
    let s = 7; for (const ch of k.replace('3|', '')) s = (s * 31 + ch.charCodeAt(0)) % 2147483647; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const out = [], X0 = 40 - MAPX, X1 = MAPW - MAPX - 40, Y0 = 200, Y1 = MAPH - 70;
    for (let a = 0; a < (in3 ? 900 : 200) && out.length < DIGS; a++) { const x = Math.round(X0 + rnd() * (X1 - X0)), y = Math.round(Y0 + rnd() * (Y1 - Y0));
      let ok = false; try { ok = wlOk(-1, x, y) && wlOk(-1, x - 8, y) && wlOk(-1, x + 8, y) && wlOk(-1, x, y - 6) && wlOk(-1, x, y + 8); } catch (e) {}
      if (ok && in3) ok = W3Q.free(x, y);   /* (3D: nothing in front of it, dry ground you can get to) */
      if (!ok || out.some(q => Math.hypot(q[0] - x, q[1] - y) < 90)) continue;
      try { if (TOWN.cabins.some(c => Math.abs(c.cx - x) < 66 && y > c.top - 150 && y < c.top + 80)) continue;   /* not on a doorstep, and never behind a hut where you could not see it */
        if (BUILDINGS.some(b => { const im = IMG['bld/' + b.k], w = im ? im.width : 120, h = im ? im.height : 120; return x > b.x - 16 && x < b.x + w + 16 && y > b.y - 30 && y < b.y + h + 24; })) continue; } catch (e) {}
      out.push([x, y]); }
    D.spots = out; D.spotK = k; return out; }
  const left = () => has() ? spots().map((p, i) => ({p, i})).filter(q => q.i >= done()) : [];
  const nearest = () => { const m = WL.me; if (!m || m.loc >= 0) return null; let b = null, bd = NEAR; for (const q of left()) { const d = Math.hypot(q.p[0] - m.x, q.p[1] + 3 - m.y); if (d < bd) { bd = d; b = q; } } return b; };

  function result(q, got) { D.dig = null; const [x, y] = q.p; for (let i = 0; i < 7; i++) D.fx.push({x, y: y - 2, y0: y, vx: (Math.random() - .5) * 46, vy: -40 - Math.random() * 45, t: 0});
    if (got > 0) { try { sfx('coin'); setTimeout(() => sfx('coin'), 110); } catch (e) {} wlSay('+' + nf(got) + ' coins', 'ynpill'); } else { try { sfx('step'); } catch (e) {} wlSay('Only dirt.'); } }
  function dig(q) { const m = WL.me; if (!q || D.busy || D.dig || !m || m.ko || m.seat) return; D.busy = true; D.dig = {i: q.i, t: 0}; m.path = []; m.todo = null; m.walk = false; m.dir = q.p[0] < m.x - 2 ? 'left' : q.p[0] > m.x + 2 ? 'right' : m.dir; try { if (typeof netMove === 'function') netMove(); } catch (e) {}
    const thud = () => { try { sfx('punch'); } catch (e) {} }; thud(); setTimeout(thud, 330); setTimeout(thud, 660);
    const wait = new Promise(r => setTimeout(r, 950));
    if (lab()) { wait.then(() => { const n = done() + 1; lsS('m2_yn_dig', today() + '|' + n); D.busy = false; result(q, Math.random() < .6 ? 40 + Math.floor(Math.random() * 81) : 0); }); return; }
    Promise.all([Promise.resolve(srv('ynDig', {})), wait]).then(([r]) => { D.k = (r && r.day) || today(); D.n = (r && r.n) | 0; result(q, (r && r.got) | 0); })
      .catch(e => { D.dig = null; if (e && /left to dig/.test(e.message)) { D.k = today(); D.n = DIGS; } else wlSay((e && e.message) || 'Try again.', 'bad'); }).then(() => { D.busy = false; }); }

  /* the mounds, sorted with the people; the earth that flies */
  const earth3 = (x, y, n, k = 1) => { const C = P3.PAL.earth; for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, v = (12 + Math.random() * 30) * k; P3.part(x + Math.cos(a) * 4, y + Math.sin(a) * 3, 4, {vx: Math.cos(a) * v, vz: Math.sin(a) * v, vy: (40 + Math.random() * 50) * Math.sqrt(k), g: 240, b: 1, l: .6 + Math.random() * .5, s: Math.random() < .45 ? 3 : 2, c: C[Math.random() * 3 | 0]}); } };
  { const dob = decorObjs; decorObjs = function (where) { const r = dob.apply(this, arguments) || [];
      try { if (where === 'out') { const t = performance.now();
          const in3 = !!(window.P3 && P3.on());
          for (const q of left()) { const dg = D.dig && D.dig.i === q.i;
            if (in3 && P3.prop(dg && D.dig.t > .45 ? 'moundlow' : 'mound', q.p[0], q.p[1], 0, {a: q.i * 1.7, rol: dg ? Math.sin(t / 45) * .05 : 0, key: q.i})) { if (dg) { const n = Math.floor((D.dig.t + .02) / .33); if (D.dig.th !== n) { D.dig.th = n; earth3(q.p[0], q.p[1], 7); } } continue; }   /* a real heap of earth: every thrust of the shovel throws some */
            const im = dg && D.dig.t > .45 ? LOW : MOUND, sh = dg ? Math.round(Math.sin(t / 45)) : 0; r.push({img: im, x: q.p[0] - 6 + sh, y: q.p[1] - im.height + 2, base: q.p[1] + 1, k: 'yndig' + q.i}); }
          for (const f of D.fx) if (in3) { if (!f.p3) { f.p3 = 1; earth3(f.x, f.y0, 2, 1.5); } } else r.push({img: CLOD, x: Math.round(f.x) - 2, y: Math.round(f.y) - 2, base: window.W3D && W3D.on ? Math.max(f.y0, f.y) + 2 : f.y + 30, flat: true, k: 'ynclod'}); } } catch (e) {}
      return r; }; }
  const btn = rndBtn('shovelBtn', 'chat', 'Dig'); btn.dataset.ic = 'shovel'; btn.innerHTML = ic('shovel', 5, 'solo');
  btn.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); dig(nearest()); });
  function tick(dt) { const m = WL.me; if (D.dig) D.dig.t += dt;
    for (let i = D.fx.length - 1; i >= 0; i--) { const f = D.fx[i]; f.t += dt; f.vy += 260 * dt; f.x += f.vx * dt; f.y += f.vy * dt; if (f.t > .55) D.fx.splice(i, 1); }
    if (D.dig && m && m.path && m.path.length) { m.path = []; m.walk = false; }   /* both hands on the shovel */
    const q = !D.dig && m && !m.ko && !m.seat && nearest(); if (D.want >= 0 && q && q.i === D.want && !m.path.length) { D.want = -1; dig(q); return; }
    const show = !!q && !document.querySelector('.modal.on') && !(typeof GAME !== 'undefined' && GAME.on) && !(typeof FISH !== 'undefined' && FISH.on);
    if (btn.classList.contains('on') !== show) btn.classList.toggle('on', show); if (!show) return;
    if (!btn.style.getPropertyValue('--pb')) { const v = $('#punchBtn').style.getPropertyValue('--pb'); if (v) btn.style.setProperty('--pb', v); }
    const pb = $('#punchBtn'); if (pb && getComputedStyle(pb).display !== 'none') { const b = parseFloat(pb.style.bottom || getComputedStyle(pb).bottom); if (b === b) btn.style.bottom = (b + 94) + 'px'; } }
  { const fr = scenes.town.frame; scenes.town.frame = function (dt, t) { const r = fr.call(this, dt, t); try { tick(Math.min(.1, dt || 0)); } catch (e) {} return r; }; }
  setInterval(() => { if (scene !== scenes.town || !WL.me || WL.me.loc >= 0) { if (btn.classList.contains('on')) btn.classList.remove('on'); D.want = -1; } }, 400);
  /* a tap on a mound walks you to it and digs */
  { const st = window.southTownTap; window.southTownTap = function (m, x, y) { try { for (const q of left()) if (Math.abs(x - q.p[0]) < 10 && y > q.p[1] - 10 && y < q.p[1] + 6) { D.want = q.i; wlGo(m, q.p[0], q.p[1] + 4); return true; } } catch (e) {} return st ? st.apply(this, arguments) : false; }; }
  if (typeof walletApply === 'function') { const wa = walletApply; walletApply = function (w) { wa.apply(this, arguments); try { const g = w && w.yn && w.yn.dg; D.k = (g && g.k) || ''; D.n = (g && g.n) | 0; } catch (e) {} }; }
  window.shovelLab = k => { if (k === 'on') lsS('m2_yn_shovel', '1'); else if (k === 'off') lsS('m2_yn_shovel', null); else if (k === 'new') lsS('m2_yn_dig', null); return {has: has(), done: done(), spots: has() ? spots() : [], near: !!nearest()}; };
})();
