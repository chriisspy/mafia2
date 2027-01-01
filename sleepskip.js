/* SLEEP THROUGH THE NIGHT (12 Dec 2026, his ask: "if majority of people in the town sleep, it skips the night. for example if 8 people are playing
   and 5 go to sleep, the night skips and there is a quick moon going down and sun coming up animation to show the night skipped, then it fades to
   them in bed. if they choose to sleep during the day, it skips to just before midnight").
   THE RULE   more than half of the players in the town are in a bed -> the town's clock jumps: from the night to the morning (06:30), from the day
              to just before midnight (23:30). One jump per lie-down: whoever is still in bed afterwards does not set off another; somebody has to
              get into a bed again.
   THE CLOCK  the game clock is the server's (daynight.js). A town that slept is AHEAD of it by clk.o seconds: one small node beside the town's
              players ({o, at}; database.rules.json: members only, only forwards, a day at most, stamped by the server). Every phone in the town
              listens to it; the server reads the same number for its own night checks (functions/index.js skewOf: the Market's hours, the Glimmer Bait).
   THE FILM   over the whole screen, on the game's own pixel grid: the sky turns, the moon goes down and the sun comes up (or the other way), the
              clock is moved while it covers the screen, and it fades back to you in bed. Everyone in the town sees it.
   Alone (no town joined: the lab) the same thing happens on your own clock. Lab: sleepLab('night'|'day') plays a skip now; sleepLab() tells. */
(() => {
  if (!window.DN) return;
  const LEN = DN.len, MORN = .27, LATE = .98, HOLD = 1200;   /* where a skip lands (06:30, 23:30) | ms the majority must hold before the town sleeps */
  const SK = {ref: null, cb: null, o: 0, at: 0, first: true, bed: 0, since: 0, busy: false, film: null, local: 0};
  const sNow = () => { try { return serverNow(); } catch (e) { return Date.now(); } };
  const fAt = o => (((sNow() / 1000 + o) % LEN) + LEN) % LEN / LEN;
  const isNight = f => f >= .75 || f < .25;   /* (31 Dec) the same night as everything else: from sundown */
  const jump = o => { const f = fAt(o), to = isNight(f) ? MORN : LATE; return {from: f, to, d: Math.round((((to - f) % 1) + 1) % 1 * LEN)}; };
  window.sleepCp = () => { try { if (SK.ref && SK.o > 0 && typeof NET !== 'undefined' && NET.on) return {cp: SK.ref.toString().replace(/^https?:\/\/[^/]+\//, '').replace(/\/clk$/, '')}; } catch (e) {} return {}; };   /* (18 Dec 2026, his catch: "the glimmer bait isnt working at night some times") the TOWN's address: this sent the clock's own (.../clk), which the server does not know (functions/index.js skewOf), so in a town that had slept it still went by the unslept clock and refused the bait */

  /* ---------- the town's own number ---------- */
  function listen() { let r = null; try { r = typeof NET !== 'undefined' && NET.on && NET.ref ? NET.ref.child('clk') : null; } catch (e) {}
    if ((r && SK.ref && r.toString() === SK.ref.toString()) || (!r && !SK.ref)) return;
    if (SK.ref && SK.cb) { try { SK.ref.off('value', SK.cb); } catch (e) {} }
    SK.ref = r; SK.cb = null; SK.first = true; SK.o = 0; SK.at = 0; if (!SK.film) DN.skew = SK.local;
    if (!r) return;
    SK.cb = r.on('value', s => { const v = s.val() || {}, o = +v.o || 0, at = +v.at || 0, was = SK.o;
      if (SK.first || at <= SK.at || o <= was) { SK.first = false; SK.o = o; SK.at = Math.max(SK.at, at); if (!SK.film) DN.skew = o; return; }   /* joined a town that had already slept: just its time */
      SK.o = o; SK.at = at; film(fAt(was), fAt(o), o); }, () => {}); }
  /* (15 Dec, his word: "trying to sleep in my new cabin but its not changing") the Evil Postman's Hut has its own bed seat ('tvpB', posthut.js): a bed like any other */
  const isBed = a => !!a && (a.k === 'bed' || a.k === 'tvpB');
  function sleepers() { let all = 0, bed = 0; for (const e of wlAll()) { if (e !== WL.me && !e.remote) continue; all++; if (e === WL.me && SK.pk || isBed(e.seat) && !e.seat.out && (e === WL.me ? SK.zz : e.zz)) bed++; } return {all, bed}; }
  function check() { listen(); if (SK.film || SK.busy || typeof scene === 'undefined' || scene !== scenes.town || !WL.me) { SK.since = 0; return; }
    const m = WL.me, mine = !!(isBed(m.seat) && !m.seat.out) || !!SK.pk;
    if (!mine || !SK.zz) { SK.bed = 0; SK.since = 0; if (!mine && SK.zz) { SK.zz = false; try { netMove(); } catch (e) {} } return; } if (!SK.bed) SK.bed = sNow();
    const c = sleepers(); if (!(c.bed * 2 > c.all) || SK.bed <= SK.at) { SK.since = 0; return; }
    if (!SK.since) { SK.since = performance.now(); return; } if (performance.now() - SK.since < HOLD) return;
    SK.since = 0;
    if (!SK.ref) { const j = jump(SK.local), was = SK.local; SK.local += j.d; SK.at = sNow(); film(fAt(was), fAt(SK.local), SK.local); return; }   /* nobody else here: your own clock */
    SK.busy = true; const bedAt = SK.bed;
    SK.ref.transaction(cur => { const o = (cur && +cur.o) || 0, at = (cur && +cur.at) || 0; if (at >= bedAt) return; return {o: o + jump(o).d, at: firebase.database.ServerValue.TIMESTAMP}; })
      .catch(() => {}).then(() => { SK.busy = false; }); }
  setInterval(() => { try { check(); } catch (e) {} }, 400);
  /* THE SLEEP BUTTON (12 Dec, his word: "when going into bed at any time there should be Sleep button"): in a bed, a round button; pressing it is
     choosing to sleep. Only those who pressed it count towards the town's majority (m.z tells the others). Getting out of bed takes it back. */
  /* a bed in Parkville (24 Dec 2026): it stands in a frame of its own (w3bus.js), so it says so here. sleepPark(true) = to bed, (false) = up again, () = still asleep? */
  window.sleepPark = on => { if (on === undefined) return !!SK.pk; if (on && !SK.film) { SK.pk = 1; SK.zz = true; SK.bed = sNow(); SK.since = 0; } else if (!on && SK.pk) { SK.pk = 0; SK.zz = false; } try { netMove(); } catch (e) {} return !!SK.pk; };
  window.sleepZ = () => (SK.zz ? 1 : 0);
  try { const btn = rndBtn('sleepZBtn', 'sleep', 'Sleep');
    btn.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); const m = WL.me; if (!m || !isBed(m.seat) || m.seat.out || SK.zz || SK.film) return; SK.zz = true; SK.bed = sNow(); SK.since = 0; try { sfx('sit'); } catch (e2) {} try { netMove(); } catch (e2) {} });
    const tick = () => { const m = WL.me, show = !!(m && isBed(m.seat) && !m.seat.out && (m.seat.t === undefined || m.seat.t > .35) && !SK.zz && !SK.film) && !document.querySelector('.modal.on');
      if (btn.classList.contains('on') !== show) btn.classList.toggle('on', show); if (!show) return;
      const pb = $('#punchBtn'); if (pb) { const v = pb.style.getPropertyValue('--pb'); if (v && !btn.style.getPropertyValue('--pb')) btn.style.setProperty('--pb', v); } };
    const fr = scenes.town.frame; scenes.town.frame = function (dt, t) { const r = fr.call(this, dt, t); try { tick(); } catch (e) {} return r; }; } catch (e) { console.warn('sleep button', e); }

  /* ---------- the film ---------- */
  const mix = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k)), rgb = c => `rgb(${c[0]},${c[1]},${c[2]})`;
  const sm = (a, b, v) => { const k = Math.max(0, Math.min(1, (v - a) / (b - a))); return k * k * (3 - 2 * k); };
  /* the sky for a day part: [top, middle, low] */
  const SKY = [[.0, [[10, 14, 40], [20, 28, 70], [40, 50, 104]]], [.2, [[10, 14, 40], [22, 30, 74], [46, 56, 110]]], [.245, [[52, 50, 110], [150, 96, 136], [244, 150, 122]]], [.29, [[96, 150, 222], [168, 204, 242], [255, 226, 186]]],
    [.36, [[84, 160, 232], [140, 198, 244], [198, 230, 250]]], [.66, [[84, 160, 232], [140, 198, 244], [198, 230, 250]]], [.74, [[104, 132, 206], [236, 170, 130], [255, 208, 140]]], [.8, [[60, 52, 120], [190, 96, 110], [250, 140, 96]]],
    [.86, [[20, 22, 62], [52, 44, 104], [110, 70, 120]]], [.92, [[10, 14, 40], [20, 28, 70], [40, 50, 104]]], [1, [[10, 14, 40], [20, 28, 70], [40, 50, 104]]]];
  const skyAt = f => { for (let i = 1; i < SKY.length; i++) if (f <= SKY[i][0]) { const a = SKY[i - 1], b = SKY[i], k = (f - a[0]) / (b[0] - a[0] || 1); return [0, 1, 2].map(j => mix(a[1][j], b[1][j], k)); } return SKY[0][1]; };
  const dark = f => Math.max(0, Math.min(1, 1 - sm(.2, .27, f) + sm(.775, .86, f)));
  const cv2 = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  function disc(r, cols, craters) { const c = cv2(r * 2 + 1, r * 2 + 1), g = c.getContext('2d');
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) { const d = Math.hypot(x, y); if (d > r + .3) continue; const lit = Math.hypot(x + r * .35, y + r * .35);
      g.fillStyle = d > r - .8 ? cols[3] : lit < r * .55 ? cols[0] : lit < r * 1.05 ? cols[1] : cols[2]; g.fillRect(x + r, y + r, 1, 1); }
    if (craters) { g.fillStyle = cols[2]; for (const [x, y, w] of craters) { g.fillRect(r + x, r + y, w, w - 1 || 1); g.fillRect(r + x + 1, r + y - 1, Math.max(1, w - 2), 1); } }
    return c; }
  function sunImg() { if (SK.sun) return SK.sun; const r = 9, R = 17, c = cv2(R * 2 + 1, R * 2 + 1), g = c.getContext('2d');
    g.fillStyle = '#ffd866'; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; for (let d = r + 3; d <= r + 6 + (i % 2 ? 0 : 2); d++) g.fillRect(Math.round(R + Math.cos(a) * d) - (i % 2 ? 0 : 1), Math.round(R + Math.sin(a) * d) - (i % 2 ? 0 : 1), i % 2 ? 1 : 2, i % 2 ? 1 : 2); }
    g.drawImage(disc(r, ['#fff7c4', '#ffe066', '#ffb938', '#f08a24']), R - r, R - r); return SK.sun = c; }
  const moonImg = () => SK.moon || (SK.moon = disc(8, ['#ffffff', '#e6ecff', '#b9c4ee', '#8894cc'], [[-4, -1, 3], [2, 3, 3], [1, -5, 2], [-2, 4, 2]]));
  /* the land along the bottom: far pines and a few roofs, the same from every phone */
  function land(w, h) { const k = w + 'x' + h; if (SK.land && SK.landK === k) return SK.land; const c = cv2(w, h), g = c.getContext('2d'), base = h - 22;
    const hill = x => Math.round(base - 6 * Math.sin(x * .045 + 1) - 4 * Math.sin(x * .11 + 2.2));
    g.fillStyle = '#fff'; for (let x = 0; x < w; x++) g.fillRect(x, hill(x), 1, h);
    for (let x = 3; x < w; x += 7) { const t = hill(x), hh = 7 + ((x * 37) % 6); for (let i = 0; i < hh; i++) { const ww = 1 + Math.floor(i / 2); g.fillRect(x - ww, t - hh + i, ww * 2 + 1, 1); } }
    SK.roofs = []; for (const fx of [.2, .52, .8]) { const x = Math.round(w * fx), t = hill(x) - 3; g.fillRect(x - 7, t - 6, 15, 10); for (let i = 0; i < 6; i++) g.fillRect(x - 9 + i, t - 7 - i, 19 - i * 2, 1); SK.roofs.push([x - 3, t - 2], [x + 2, t - 2]); }
    SK.land = c; SK.landK = k; return c; }
  function stars(w, h) { if (SK.st && SK.stK === w) return SK.st; const a = []; let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < Math.round(w * h / 150); i++) a.push([Math.floor(rnd() * w), Math.floor(rnd() * h * .7), rnd()]); SK.st = a; SK.stK = w; return a; }
  function paint(g, w, h, f, k, toNight, t) { const c = skyAt(f), dk = dark(f), b1 = Math.round(h * .34), b2 = Math.round(h * .62);
    g.fillStyle = rgb(c[0]); g.fillRect(0, 0, w, b1); g.fillStyle = rgb(c[1]); g.fillRect(0, b1, w, b2 - b1); g.fillStyle = rgb(c[2]); g.fillRect(0, b2, w, h - b2);
    for (let x = 0; x < w; x += 2) { g.fillStyle = rgb(c[1]); g.fillRect(x + ((b1 >> 1) & 1), b1 - 2, 1, 2); g.fillStyle = rgb(c[2]); g.fillRect(x, b2 - 2, 1, 2); }   /* a dithered row where two bands meet */
    if (dk > .05) for (const [x, y, p] of stars(w, h)) { const tw = .55 + .45 * Math.sin(t * .004 + p * 40); g.globalAlpha = dk * tw; g.fillStyle = p > .8 ? '#fff' : '#c8d4ff'; g.fillRect(x, y, 1, 1); if (p > .93) { g.fillRect(x - 1, y, 3, 1); g.fillRect(x, y - 1, 1, 3); } } g.globalAlpha = 1;
    const hz = h - 30, top = Math.round(h * .16), arc = (side, up) => [Math.round(w * (side < 0 ? .5 - .3 * (1 - up) : .5 + .3 * (1 - up))), Math.round(hz + 14 - (hz + 14 - top) * Math.sin(up * Math.PI / 2))];
    /* the one leaving sinks on the left, the one coming climbs on the right */
    const out = toNight ? sunImg() : moonImg(), inn = toNight ? moonImg() : sunImg(), a = arc(-1, 1 - sm(0, .62, k)), b = arc(1, sm(.38, 1, k));
    g.drawImage(out, a[0] - (out.width >> 1), a[1] - (out.height >> 1)); g.drawImage(inn, b[0] - (inn.width >> 1), b[1] - (inn.height >> 1));
    const L = land(w, h), lc = mix([44, 62, 84], [8, 10, 30], dk), tmp = SK.tmp || (SK.tmp = cv2(1, 1)); if (tmp.width !== w || tmp.height !== h) { tmp.width = w; tmp.height = h; }
    const tg = tmp.getContext('2d'); tg.globalCompositeOperation = 'source-over'; tg.clearRect(0, 0, w, h); tg.drawImage(L, 0, 0); tg.globalCompositeOperation = 'source-in'; tg.fillStyle = rgb(lc); tg.fillRect(0, 0, w, h); g.drawImage(tmp, 0, 0);
    if (dk > .3) { g.globalAlpha = Math.min(1, (dk - .3) * 2); g.fillStyle = '#ffc878'; for (const [x, y] of SK.roofs || []) g.fillRect(x, y, 2, 2); g.globalAlpha = 1; } }
  function film(from, to, skew) { SK.pk = 0; if (SK.zz) { SK.zz = false; SK.bed = 0; try { netMove(); } catch (e) {} }   /* the night is slept: the Sleep button is there again */
    if (SK.film) { DN.skew = skew; SK.film.skew = skew; return; }
    const host = (document.querySelector('#xfade') || document.body).parentNode, el = document.createElement('canvas'), r = host.getBoundingClientRect();
    let u = 3; try { u = Math.max(1, S / DPR); } catch (e) {}
    const w = Math.ceil(r.width / u), h = Math.ceil(r.height / u); el.width = w; el.height = h;
    el.style.cssText = `position:absolute;left:0;top:0;width:${w * u}px;height:${h * u}px;z-index:29;image-rendering:pixelated;opacity:0;pointer-events:auto;transition:opacity .45s`;
    host.appendChild(el); const g = el.getContext('2d'), toNight = isNight(to) && !(to > .2 && to < .3), F = SK.film = {el, skew, t0: performance.now(), set: false};
    const IN = 450, RUN = 2600, STAY = 350, OUT = 450;
    requestAnimationFrame(() => { el.style.opacity = '1'; });
    const step = () => { const t = performance.now() - F.t0, k = Math.max(0, Math.min(1, (t - IN * .6) / RUN)), e = k * k * (3 - 2 * k);
      paint(g, w, h, toNight ? .62 + .3 * e : .16 + .14 * e, e, toNight, t);   /* the sky keeps step with the sun and the moon on screen: dark while the moon is up, dawn as the sun clears the hills (or the day, dusk, the night) */
      if (!F.set && t > IN) { F.set = true; DN.skew = F.skew; }   /* the clock moves while the film covers the screen */
      if (t > IN + RUN + STAY && !F.out) { F.out = true; el.style.opacity = '0'; }
      if (t > IN + RUN + STAY + OUT + 60) { DN.skew = F.skew; el.remove(); SK.film = null; return; }
      requestAnimationFrame(step); };
    step(); }
  window.sleepLab = k => { if (k && !SK.film) { const want = k === 'day' ? .5 : .95, o0 = (DN.skew || 0) + Math.round((((want - fAt(DN.skew || 0)) % 1) + 1) % 1 * LEN), j = jump(o0); SK.local = o0 + j.d; film(want, j.to, SK.local); }
    return {skew: DN.skew || 0, town: SK.ref ? SK.ref.toString() : null, o: SK.o, at: SK.at, bed: SK.bed, count: (() => { try { return sleepers(); } catch (e) { return null; } })(), film: !!SK.film, f: fAt(DN.skew || 0)}; };
})();
