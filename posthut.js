/* THE POSTMAN'S HUT (10 Dec 2026): a "You're Next" reward. A two storey cabin you wear in the town, with its own inside: a mail room downstairs,
   an attic bedroom upstairs, real stairs between them. TOWN ONLY (his call): a Mafia match night keeps the room you sleep in.
   His rule for the inside: anything you can walk behind, or that stands above the floor, is its own picture and sorts with you
   (assets/posthut/<floor>-<n>.png, cut by Nano Banana 3 from the room, placed back by hut.json). The stove, the wall shelf, the rugs and the
   mail piles in the bottom corners are part of the room picture and are simply walled off.
   The hut stands 40 rows taller than the cabin frame: CABIN_THEMES.postman.up (index.html cabUp).
   His second round (10 Dec): you WALK the stairs (the steps are floor, the floor changes at the top / at the bottom of the well), you sit on the stool
   at the computer desk, you get into the bed, the stove's fire burns, the windows follow the town's time (winsky.js), and your feet stop short of the walls. */
(() => {
  if (typeof HALLS === 'undefined' || typeof wlDoor !== 'function') return;
  const lsG = k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, lsS = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) {} };
  /* who has the hut: on the account, whoever took the Help ending and won (wallet.yn, functions/yn.js); in the lab, this phone's own switch */
  const lab = () => typeof LABLOCAL !== 'undefined' && !!LABLOCAL, ACC = {live: false, m: '', busy: false};
  const on = () => lab() ? lsG('m2_yn_hut') === '1' : ACC.live;
  const PD = 100 + HALLS.length;
  HALLS.push({k: 'pdown', name: "The Postman's Hut", step: 'wood', door: [100, 203], spawn: [100, 196, 'back'], spots: [], hint: ' '});
  const PU = 100 + HALLS.length;
  HALLS.push({k: 'pup', name: "The Postman's Hut", step: 'wood', door: [-999, -999], spawn: [140, 97, 'left'], spots: [], hint: ' '});
  const HD = HALLS[PD - 100], HU = HALLS[PU - 100];
  const FOOT = [135, 126], TOP = [135, 58], WELL_IN = [140, 97];   // the foot of the stairs | where you come out at their top | where you come up, upstairs
  const STAIRS = [104, 15, 168, 122], WELL = [124, 60, 181, 130];  // what you tap to climb | to go down
  const STOOL = {hit: [15, 104, 64, 170], zone: [48, 147, 64, 159], stand: [72, 158], sit: [53, 155]};
  const BED = {hit: [37, 61, 73, 126], zone: [40, 82, 72, 126], stand: [55, 131], x: 55, fold: 83};
  /* where your feet can go: [floor rects], [walled off]. The floor stops short of the side walls (your body is wider than your feet: his catch).
     A loose piece is walled off by its foot only, so you can stand behind the rest of it. The stairs and the well keep a lane of floor. */
  const WALK = {
    down: [[[26, 84, 175, 198], [88, 197, 113, 208], [125, 50, 145, 124]],
      [[15, 60, 53, 104], [53, 60, 118, 100], [104, 60, 125, 122], [145, 60, 169, 122], [150, 84, 170, 99], [169, 60, 186, 138], [161, 150, 186, 201], [15, 114, 47, 171], [50, 151, 62, 158], [15, 171, 72, 201], [128, 180, 162, 201]]],
    up: [[[26, 80, 171, 195], [124, 91, 158, 102]],
      [[17, 80, 39, 100], [39, 80, 73, 126], [73, 80, 90, 98], [124, 60, 181, 91], [124, 102, 181, 130], [158, 91, 181, 102], [15, 120, 31, 148], [15, 148, 43, 198], [154, 142, 181, 176], [74, 183, 125, 198]]]};
  const OB = {down: [], up: []};
  /* a piece sorts by its foot unless said here: the hanging lanterns are overhead, the stairs lie under whoever climbs them, the far railing of the well is behind you */
  const BASE = {down: {0: 300, 2: 300, 1: 40, 3: 138, 4: 99}, up: {1: 88, 4: 130}};
  const inR = (r, x, y) => x >= r[0] && x < r[2] && y >= r[1] && y < r[3];

  /* ---------- the stove's fire: the classic spreading heat, one cell = one art pixel, behind the stove door's own shape ---------- */
  const FIRE = {x: 28, y: 77, w: 15, h: 10, g: null, c: null, shape: null, acc: 0};
  function fireMake(room) { const F = FIRE, c = mk(F.w, F.h), x = c.getContext('2d'); x.drawImage(room, -F.x, -F.y); const d = x.getImageData(0, 0, F.w, F.h).data; F.shape = new Uint8Array(F.w * F.h);
    for (let i = 0; i < F.w * F.h; i++) F.shape[i] = d[i * 4] > 150 && d[i * 4] > d[i * 4 + 2] + 60 ? 1 : 0;      // the fire the picture shows = the hole it burns in
    for (let y = 0; y < F.h; y++) { let a = -1, b = -1; for (let x2 = 0; x2 < F.w; x2++) if (F.shape[y * F.w + x2]) { if (a < 0) a = x2; b = x2; } if (a >= 0) for (let x2 = a; x2 <= b; x2++) F.shape[y * F.w + x2] = 1; }
    F.g = new Uint8Array(F.w * F.h); F.c = c; }
  function fireStep(dt) { const F = FIRE; if (!F.g) return; F.acc += dt || 0; let n = 0; while (F.acc > .07 && n++ < 3) { F.acc -= .07; const W = F.w, H = F.h, G = F.g;
      for (let x = 0; x < W; x++) G[(H - 1) * W + x] = x > 1 && x < W - 2 ? 12 : 7;
      for (let y = 1; y < H; y++) for (let x = 0; x < W; x++) { const v = G[y * W + x], r = Math.random() * 3 | 0, dx = Math.max(0, Math.min(W - 1, x - r + 1)); G[(y - 1) * W + dx] = Math.max(0, v - (Math.random() < .6 ? 1 : 0) - (Math.random() < .25 ? 1 : 0)); } }
    if (F.acc > .3) F.acc = 0; const x = F.c.getContext('2d'), P = window.FPAL_O; x.clearRect(0, 0, F.w, F.h);
    for (let i = 0; i < F.w * F.h; i++) { if (!F.shape[i]) continue; const v = F.g[i]; x.fillStyle = v && P ? `rgba(${P[v]})` : '#1a0b07'; x.fillRect(i % F.w, i / F.w | 0, 1, 1); } }

  /* ---------- the two floors ---------- */
  HD.objs = (t, dt) => { const m = WL.me; fireStep(dt); if (SKY.down) WINSKY.paint(SKY.down);
    if (m && m.loc === PD && !m.seat && !WL.fading && m.y <= 52 && m.x > 120 && m.x < 150) wlDoor(PU);          // the top of the stairs
    return OB.down; };
  HU.objs = (t, dt) => { const m = WL.me; if (SKY.up) WINSKY.paint(SKY.up);
    if (m && m.loc === PU && !m.seat && !WL.fading && m.x >= 153 && m.y > 88 && m.y < 104) wlDoor(PD);           // down the well
    return OB.up; };
  HD.from = was => was === PU ? [TOP[0], TOP[1], 'front'] : null;
  HU.from = was => was === PD ? [WELL_IN[0], WELL_IN[1], 'left'] : null;
  HD.joy = (m, J) => { if (!m.seat && inR(STOOL.zone, m.x + J.x * 6, m.y + J.y * 6)) { wlSit(m, 'tvpS'); return true; } return false; };
  HU.joy = (m, J) => { if (!m.seat && m.bedArm !== false && inR(BED.zone, m.x + J.x * 6, m.y + J.y * 6)) { m.bedArm = false; wlSit(m, 'tvpB'); return true; } if (!inR([34, 76, 78, 132], m.x, m.y)) m.bedArm = true; return false; };
  HD.tap = (e, m, x, y) => { if (m.seat) return false;
    if (inR(STOOL.hit, x, y)) { wlGo(m, STOOL.stand[0], STOOL.stand[1], () => wlSit(m, 'tvpS')); return true; }
    if (inR(STAIRS, x, y)) { wlGo(m, FOOT[0], FOOT[1], () => wlGo(m, TOP[0], 50)); return true; } return false; };
  HU.tap = (e, m, x, y) => { if (m.seat) return false;
    if (inR(BED.hit, x, y)) { wlGo(m, BED.stand[0], BED.stand[1], () => wlSit(m, 'tvpB')); return true; }
    if (inR(WELL, x, y)) { wlGo(m, 126, 97, () => wlGo(m, 156, 97)); return true; } return false; };
  /* the door downstairs opens onto your own cabin's step */
  HD.enter = () => { try { const c = TOWN.cabins[CABIN_OF[0]]; if (c) HD.back = [c.cx, c.top + 38]; } catch (e) {} };

  /* ---------- the stool and the bed: two seats of the town's own kind (wlSeat; the 'tv' start is what lets a seat be in a place) ---------- */
  { const ws = wlSeat; wlSeat = function (k, e) {
      if (k === 'tvpS') return {stand: STOOL.stand, sit: STOOL.sit, hop: STOOL.sit, din: 'left', dout: 'right', lift: 5, sortY: 158, dur: .38, hall: true};
      if (k === 'tvpB') { const sp = e && PEOPLE[e.i] && SP[PEOPLE[e.i].skin], d = sp && sp.front; return {stand: BED.stand, sit: [BED.x, d ? BED.fold - (d.eyeBot + 3) + d.h - 1 : BED.fold + 16], din: 'back', dout: 'front', lift: 6, sortY: 100, dur: .6, hall: true}; }
      return ws.apply(this, arguments); }; }
  { const wsit = wlSit; wlSit = function (e, k) { const r = wsit.apply(this, arguments);
      if (k === 'tvpS' && e === WL.me) setTimeout(() => { if (scene === scenes.town && e.seat && e.seat.k === 'tvpS' && !e.seat.out) $('#pcModal').classList.add('on'); }, 450);   // at the computer: the clicker, as at any cabin's desk
      return r; }; }
  { const wd = wlDraw; wlDraw = function (e, t) { const o = wd.apply(this, arguments), a = e.seat;
      if (a && a.k === 'tvpB' && o) { o.sortY = 100; o.noShadow = true; if (a.t >= .6 && !a.out) { o.pose = null; o.dir = 'front'; o.walk = false; } }   // asleep: your head on the pillow, the quilt (its own piece) over the rest
      return o; }; }

  /* your own cabin's door leads here while the hut is on */
  { const wd = wlDoor; wlDoor = function (ci) { if (ci >= 0 && ci < 100 && on() && ready && typeof CABIN_OF !== 'undefined' && ci === CABIN_OF[0]) ci = PD; return wd.call(this, ci); }; }

  /* the hut in the town: one more CABIN_THEMES entry (the Crystal Cabin's way, powers.js): the game's own copy of the picture is in before the theme exists */
  let ready = false; const SKY = {};
  const art = () => (typeof XMAS !== 'undefined' && XMAS ? 'assets/cabins/postman-x.png' : 'assets/cabins/postman.png');
  const refresh = () => { try { if (typeof CABMASK !== 'undefined') delete CABMASK['cab/postman']; loadCabins().then(() => { if (scene === scenes.town) buildTown(); }); } catch (e) {} };
  { const ct = cabinTheme; cabinTheme = function (ci) { if (ready && CABIN_THEMES.postman && IMG['cab/postman'] && CABIN_OF.indexOf(ci) === 0 && on()) return 'postman'; return ct(ci); }; }

  const mask = (fl, k) => { const g = IMG['hall/' + k]; if (!g) return; IMG['hallw/' + k] = maskCanvas(g.width, g.height, WALK[fl][0], WALK[fl][1]); (fl === 'down' ? HD : HU).g = null; };
  const part = (im, y0, y1) => { const c = mk(im.width, y1 - y0); c.getContext('2d').drawImage(im, 0, -y0); return c; };
  window.hutLoad = () => fetch('assets/posthut/hut.json?v=' + (typeof BUILD !== 'undefined' ? BUILD : 1)).then(r => r.json()).then(J => {
    const jobs = [load('hall/pdown', 'assets/posthut/down.png'), load('hall/pup', 'assets/posthut/up.png'), load('cab/postman', art())];
    jobs.push(load('ph/mailbox', 'assets/posthut/mailbox.png').catch(() => {})); jobs.push(load('ph/mailbox0', 'assets/posthut/mailbox-0.png').catch(() => {})); jobs.push(load('ph/letter', 'assets/posthut/letter.png').catch(() => {}));
    for (const fl of ['down', 'up']) for (const p of J[fl]) jobs.push(load('ph/' + fl + p.n, 'assets/posthut/' + fl + '-' + p.n + '.png'));
    return Promise.all(jobs).then(() => {
      for (const fl of ['down', 'up']) OB[fl] = J[fl].map(p => ({img: IMG['ph/' + fl + p.n], x: p.x, y: p.y, base: BASE[fl][p.n] ?? p.y + p.h}));
      /* the bed is two pieces: headboard and pillow under whoever sleeps, the quilt and the foot over them */
      { const i = J.up.findIndex(p => p.n === 2), p = J.up[i], im = IMG['ph/up2'], cut = BED.fold - (p ? p.y : 0);
        if (i >= 0 && im) OB.up.splice(i, 1, {img: part(im, 0, cut), x: p.x, y: p.y, base: BED.fold}, {img: part(im, cut, im.height), x: p.x, y: p.y + cut, base: p.y + p.h}); }
      /* the fire: a small live picture over the stove's mouth, under everybody */
      try { fireMake(IMG['hall/pdown']); OB.down.push({img: FIRE.c, x: FIRE.x, y: FIRE.y, base: 60}); } catch (e) {}
      /* the windows follow the town's time (winsky.js): the arched one downstairs, the round one upstairs */
      if (window.WINSKY) try { const glass = (r, g, b) => !(r >= b + 15 || (r >= b - 2 && r + g + b < 400));   // all that is not the warm wood, the red seal or their dark outlines
        SKY.down = WINSKY.make(IMG['hall/pdown'], [[64, 22, 19, 29]], glass); IMG['hall/pdown'] = SKY.down.c;
        SKY.up = WINSKY.make(IMG['hall/pup'], [[86, 31, 23, 23]], glass); SKY.up.night = true;
        /* the round window's hub (the little ring where the bars cross) is part of the frame, not glass: his catch */
        { const S = SKY.up, w = S.m.width, h = S.m.height, mx = S.m.getContext('2d'), M = mx.getImageData(0, 0, w, h), sc = mk(w, h), sx = sc.getContext('2d'); sx.drawImage(S.src, 0, 0); const d = sx.getImageData(0, 0, w, h).data;
          for (let y = 37; y <= 47; y++) for (let x = 92; x <= 102; x++) { const i = (y * w + x) * 4, q = Math.hypot(x - 97, y - 42); if (q <= 4.3 && d[i] + d[i + 1] + d[i + 2] < 600) M.data[i] = M.data[i + 1] = M.data[i + 2] = M.data[i + 3] = 0; }
          mx.putImageData(M, 0, 0); S.b = -1; } IMG['hall/pup'] = SKY.up.c; } catch (e) { console.warn('posthut sky', e); }
      mask('down', 'pdown'); mask('up', 'pup');
      /* its lights in the town at night (his note: "accurate to the colour, positioning and shape of this cabin"): the cold blue of its own glass.
         fill = exactly the lit pixels of the picture; glow = one soft light on the attic seal, each window, each lantern and the pane over the door */
      let lights = null; try { const im = IMG['cab/postman'], c = mk(im.width, im.height), x = c.getContext('2d'); x.drawImage(im, 0, 0); const D = x.getImageData(0, 0, c.width, c.height), d = D.data;
        for (let i = 0; i < d.length; i += 4) { const lit = d[i + 3] > 0 && d[i + 1] > 150 && d[i + 2] > 180 && d[i + 2] >= d[i] + 10; if (lit) { d[i] = 120; d[i + 1] = 205; d[i + 2] = 255; d[i + 3] = 255; } else d[i + 3] = 0; }
        x.putImageData(D, 0, 0); const o = im.width > 116 ? 10 : 0, col = '120,200,255', G = (gx, gy, r, a) => ({x: gx + o, y: gy, r, col, a});
        lights = {fill: c, spot: '170,215,255', glow: [G(58, 79, 12, .42), G(36, 109, 11, .36), G(80, 109, 11, .36), G(36, 131, 13, .5), G(80, 131, 13, .5), G(58, 134, 9, .34), G(36, 146, 11, .36), G(80, 146, 11, .36)]}; } catch (e) {}
      CABIN_THEMES.postman = {name: "Postman's Hut", rarity: 'secret', art, up: J.tall || 40, lights}; ready = true; if (on()) refresh(); }); }).catch(e => console.warn('posthut', e));
  /* THE MAILBOX (his pick A, Nano Banana 3 at the cast's pixel size): it stands on the grass by the hut's path, sorted with the people.
     Once a day (Sydney's day, as every daily) its flag is up: walk into it or tap it and it pays 150 coins (his number, 10 Dec; ynMail, functions/yn.js). */
  const today = () => { try { return new Intl.DateTimeFormat('en-CA', {timeZone: 'Australia/Sydney', year: 'numeric', month: '2-digit', day: '2-digit'}).format(new Date()); } catch (e) { return ''; } };
  const mailAt = () => { const c = TOWN.cabins[CABIN_OF[0]]; return [c.cx + 27, c.top + 68]; };
  const mailReady = () => (lab() ? lsG('m2_yn_mail') : ACC.m) !== today();
  /* THE LETTER (10 Dec, his ask: "an actual letter from the postman with coins stuck to the letter"; his art call: clean paper, no blood, new art.
     assets/posthut/letter.png is Nano Banana 3 at the cast's pixel size, 115 x 164). It is written to YOU by name, and the day's coins are HIS coin (icons.js), taped on. Tap it to take them. */
  try { const st = document.createElement('style'); st.textContent = '#townToast.ynpill{background:#ffd23a;color:#0b0918}'; document.head.appendChild(st); } catch (e) {}   /* (10 Dec, his ask) the mail's "+150 coins" in a yellow pill */
  const LTR = {el: null}, COINI = new Image(); try { COINI.src = window.M2_COIN || ''; } catch (e) {}
  const toName = () => { try { return String((typeof myName === 'string' && myName) || '').toUpperCase().replace(/[^A-Z0-9 ]/g, '').trim().slice(0, 14); } catch (e) { return ''; } };
  function letterCv() { const p = IMG['ph/letter']; if (!p || !p.width) return null; const c = mk(p.width, p.height), g = c.getContext('2d'); g.drawImage(p, 0, 0); g.fillStyle = '#3a2a3c';
    const L = [[16, 'DEAR ' + (toName() || 'FRIEND')], [34, 'YOU OPENED THE DOOR'], [43, 'AND LET ME GO.'], [64, 'I STILL DO MY ROUND.'], [73, 'THIS ONE IS FOR YOU.'], [92, '- THE POSTMAN']];
    for (const [y, t] of L) pxText(g, t, 11, y);
    if (COINI.width) [[18, 113], [44, 117], [70, 113]].forEach(([x, y]) => { g.drawImage(COINI, x, y); g.fillStyle = 'rgba(255,249,224,.82)'; g.fillRect(x + 3, y - 2, 14, 5); g.fillStyle = 'rgba(190,170,125,.9)'; g.fillRect(x + 3, y - 2, 1, 5); g.fillRect(x + 16, y - 2, 1, 5); });
    return c; }
  function letterShow(done) { const cv = letterCv(); if (!cv || LTR.el) { if (!LTR.el) done(); return; } const c = document.getElementById('c'), r = c.getBoundingClientRect(), k = Math.max(1, Math.floor(Math.min(r.width * .92 / cv.width, r.height * .8 / cv.height)));
    const w = document.createElement('div'); w.style.cssText = 'position:fixed;inset:0;z-index:9000;display:flex;align-items:center;justify-content:center;background:rgba(6,8,24,.72)';
    cv.style.cssText = `width:${cv.width * k}px;height:${cv.height * k}px;image-rendering:pixelated`; w.appendChild(cv); document.body.appendChild(w); LTR.el = w; try { sfx('pq_note'); } catch (e) {}
    const t0 = performance.now(); w.addEventListener('pointerdown', ev => { ev.preventDefault(); ev.stopPropagation(); if (performance.now() - t0 < 350) return; w.remove(); LTR.el = null; done(); }); }
  function mailTake() { if (ACC.busy || LTR.el || !mailReady()) return; const fx = () => { try { sfx('coin'); setTimeout(() => sfx('coin'), 110); } catch (e) {} wlSay('+150 coins', 'ynpill'); };
    if (lab()) { letterShow(() => { lsS('m2_yn_mail', today()); fx(); }); return; }
    ACC.busy = true; Promise.resolve(srv('ynMail', {})).then(r => { ACC.m = (r && r.day) || today(); letterShow(fx); }).catch(e => { if (e && /Already/.test(e.message)) ACC.m = today(); else wlSay((e && e.message) || 'Try again.', 'bad'); }).then(() => { ACC.busy = false; }); }
  /* the ! over the box while today's letter waits (his ask, 10 Dec). It is yours alone: each phone asks about its own account's day. */
  let BANG = null; const bang = () => { if (BANG) return BANG;   /* (10 Dec, his ask) like the fishing bite's "!": a box with the mark in it, here red with a white mark, and a tad smaller (8 x 12 inside its outline) */
    const R = ['KKKKKKKKKK', 'KLLLLLLLLK', 'KRRRWWRRRK', 'KRRRWWRRRK', 'KRRRWWRRRK', 'KRRRWWRRRK', 'KRRRWWRRRK', 'KRRRWWRRRK', 'KRRRRRRRRK', 'KRRRWWRRRK', 'KRRRWWRRRK', 'KRRRRRRRRK', 'KDDDDDDDDK', 'KKKKKKKKKK'], C = {K: '#0f0b1e', L: '#f08a86', R: '#d6383c', D: '#96272f', W: '#ffffff'}, c = mk(10, 14), g = c.getContext('2d');
    R.forEach((row, y) => [...row].forEach((ch, x) => { g.fillStyle = C[ch]; g.fillRect(x, y, 1, 1); })); return BANG = c; };
  if (typeof decorObjs === 'function') { const dob = decorObjs; decorObjs = function (where, loc) { const r = dob.apply(this, arguments) || [];
      try { if (where === 'out' && ready && on()) { const rdy = mailReady(), im = IMG[rdy ? 'ph/mailbox' : 'ph/mailbox0'] || IMG['ph/mailbox']; if (im) { const [mx, fy] = mailAt(), m = WL.me; r.push({img: im, x: mx - 9, y: fy - im.height, base: fy, k: 'ynmailbox'}); if (rdy && !LTR.el) r.push({img: bang(), x: mx - 5, y: fy - im.height - 17 + Math.round(Math.sin(performance.now() / 260) * 1.5), base: 99998, k: 'ynbang'});
            if (rdy && m && m.loc < 0 && !WL.fading && Math.abs(m.x - mx) < 10 && Math.abs(m.y - fy) < 7) mailTake(); } } } catch (e) {}
      return r; }; }
  { const st = window.southTownTap; window.southTownTap = function (m, x, y) { try { if (ready && on()) { const [mx, fy] = mailAt(); if (Math.abs(x - mx) < 11 && y > fy - 32 && y < fy + 3) { wlGo(m, mx, fy + 4, mailTake); return true; } } } catch (e) {} return st ? st.apply(this, arguments) : false; }; }
  if (typeof walletApply === 'function') { const wa = walletApply; walletApply = function (w) { wa.apply(this, arguments); try { const Y = w && w.yn, live = !!(Y && Y.p === 'help' && Y.w); ACC.m = (Y && Y.m) || ''; if (live !== ACC.live) { ACC.live = live; if (!lab()) refresh(); } } catch (e) {} }; }
  /* the Gravedigger's shovel (the Kill ending: functions/yn.js puts 'ynshovel' in kit.qi): what it is in the Quest items tab. assets/posthut/shovel.png is the whole shovel (10 x 38). */
  try { if (window.questItemDef) questItemDef('ynshovel', {name: "Gravedigger's shovel", img: 'assets/posthut/shovel-icon.png'}); } catch (e) {}
  hutLoad();
  window.PH = {DOWN: PD, UP: PU, on, set: v => { lsS('m2_yn_hut', v ? '1' : null); refresh(); }, WALK, remask: () => { mask('down', 'pdown'); mask('up', 'pup'); }};
  /* the lab: hutLab('on') / ('off') puts the hut on your cabin, ('in') walks you in, ('up') upstairs */
  window.hutLab = k => { if (k === 'off') return PH.set(0); PH.set(1); if (k === 'in') wlDoor(PD); else if (k === 'up') wlDoor(PU); };
})();
