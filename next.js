/* ================= YOU'RE NEXT (9 Dec 2026): the quest the creepy man's note starts =================
   His plan (9 Dec): the creepy man is a ghost WARNING you (the town's old Postman). The note starts it. This file is PART 2, "the road there":
     1  you hold the note            at NIGHT, bloody footprints in the South lead to an old shack in the woods (its door only opens with the note)
        inside: the wall of crossed-out photos (yours circled) and the diary page on the desk
     2  you hold the diary page      it says where the midnight bus stops
     THE BUS STOP (his call: "make the bus stop be a new scene when you walk all the way up at the town through that walk way. it should fade and
        work the same as the south"): a place of its own, north of the town. At 00:00 on the game clock (daynight.js, the same for everyone) the old
        bus pulls in, waits an hour of game time and drives off. Everyone there sees the same bus.
   STILL TO BUILD: the ride (the dead passengers), the Graveyard, the Gravedigger, the choice, the endings.
   Where you are in the quest is only the quest items you hold (inv.js questItemHas -> the server's kit.qi): creepnote, yndiary.
   The Quest button, its "!" and the line at the top are pirate.js's (PQ_STEPS, pqGuide...): on land this quest speaks through them, at sea the pirate
   quest keeps them. Same method as the South for the art (tools/make_next.py). */
(function () {
  const av2 = f => f + '?v=' + (typeof av === 'function' ? av(f) : BUILD);
  const L = (k, src) => load(k, av2(src).split('?')[0]).catch(() => {});
  const has = id => !!(window.questItemHas && questItemHas(id));
  /* ---------- THE SOUNDS (10 Dec 2026, his notes: "eerie sound effects added to the midnight bus and the surrounding area, like a spooky forest",
     "sound effects inside the bus, when all of the ghosts turn to the character there should be a sudden spook sound", "the lights/lanterns turning
     on and off should also have sound effects") ----------
     assets/next/sfx/*.mp3 (Mirelo SFX through Higgsfield, like the creepy man's drone): forest (the Bus Stop and the Graveyard, a loop), bus (inside the
     bus, a loop: quiet while it waits, loud once it drives), spook (the moment every ghost turns), flicker + out (a lantern stuttering, a lantern dying),
     heart + steps (the choice in the crypt). Loops are cross-faded into themselves here (nsSeam) so the join cannot be heard. All of it obeys the
     game's sound switch, and a quarter-second tick decides which loop plays from where you stand, so leaving any way at all stops them. */
  const NS = {buf: {}, ask: {}, lp: {}, seam: {}, bz: 0, idle: 0};
  function nsBuf(k) { if (NS.buf[k]) return NS.buf[k]; if (NS.ask[k] || !SND.on) return null; const c = typeof sndCtx === 'function' && sndCtx(); if (!c) return null; NS.ask[k] = 1;
    fetch(av2('assets/next/sfx/' + k + '.mp3')).then(r => r.arrayBuffer()).then(a => c.decodeAudioData(a)).then(b => { NS.buf[k] = b; }).catch(() => { NS.ask[k] = 0; }); return null; }
  function nsSeam(c, b, sec) { const n = Math.min(Math.floor(sec * b.sampleRate), b.length >> 2), L = b.length - n, o = c.createBuffer(b.numberOfChannels, L, b.sampleRate);
    for (let ch = 0; ch < b.numberOfChannels; ch++) { const d = b.getChannelData(ch), q = o.getChannelData(ch); q.set(d.subarray(0, L)); for (let i = 0; i < n; i++) { const k = i / n; q[i] = d[i] * k + d[L + i] * (1 - k); } } return o; }
  function nsPlay(k, vol, rate) { try { if (!SND.on) return; const b = nsBuf(k), c = SND.ctx; if (!b || !c) return; const s = c.createBufferSource(), g = c.createGain(); s.buffer = b; if (rate) s.playbackRate.value = rate; g.gain.value = vol == null ? 1 : vol; s.connect(g); g.connect(SND.out); s.start(); } catch (e) {} }
  function nsLoop(k, on, vol, rate) { try { const P = NS.lp[k]; vol = vol == null ? 1 : vol; on = !!on && SND.on;
      if (on) { if (P) { const c = SND.ctx; if (P.v !== vol) { P.v = vol; P.g.gain.setTargetAtTime(vol, c.currentTime, .4); } if (rate && P.r !== rate) { P.r = rate; P.s.playbackRate.setTargetAtTime(rate, c.currentTime, .3); } return; }
        const b = nsBuf(k), c = SND.ctx; if (!b || !c) return; const lb = NS.seam[k] || (NS.seam[k] = nsSeam(c, b, .6)), s = c.createBufferSource(), g = c.createGain(); s.buffer = lb; s.loop = true; if (rate) s.playbackRate.value = rate;
        g.gain.setValueAtTime(.0001, c.currentTime); g.gain.linearRampToValueAtTime(vol, c.currentTime + 1); s.connect(g); g.connect(SND.out); s.start(); NS.lp[k] = {s, g, v: vol, r: rate || 1}; }
      else if (P) { const c = SND.ctx; P.g.gain.cancelScheduledValues(c.currentTime); P.g.gain.setValueAtTime(P.g.gain.value, c.currentTime); P.g.gain.linearRampToValueAtTime(.0001, c.currentTime + .8); P.s.stop(c.currentTime + .9); delete NS.lp[k]; } } catch (e) {} }
  /* a lamp's electric stutter, made here: n short buzzes (the flicker file is one glass tick; this is the hum that goes with each blink) */
  function nsBuzz(n, vol) { try { if (!SND.on || !sndCtx()) return; const c = SND.ctx, now = performance.now(); if (now - NS.bz < 110) return; NS.bz = now; const t0 = c.currentTime;
      for (let i = 0; i < (n || 1); i++) { const o = c.createOscillator(), g = c.createGain(), at = t0 + i * .085 + Math.random() * .03, len = .03 + Math.random() * .045; o.type = 'sawtooth'; o.frequency.value = 96 + Math.random() * 24;
        g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(vol || .2, at + .004); g.gain.linearRampToValueAtTime(0, at + len); o.connect(g); g.connect(SND.out); o.start(at); o.stop(at + len + .02); } } catch (e) {} }
  setInterval(() => { try { const m = typeof WL !== 'undefined' && WL.me, inW = m && typeof scene !== 'undefined' && scene === scenes.town, Lc = inW ? m.loc : -99;
      if (inW && Lc !== STOP && Lc !== GRAVE && Lc !== BUSIN && Lc !== CRYPT) { if (NS.buf.bus && !Object.keys(NS.lp).length && ++NS.idle > 80) { NS.buf = {}; NS.seam = {}; NS.ask = {}; } } else NS.idle = 0;   /* 40 MB of sound, let go 20 seconds after you leave (29 Dec 2026, the white screen) */
      if ((Lc === STOP || Lc === GRAVE || Lc === BUSIN || Lc === CRYPT) && SND.on) for (const k of ['forest', 'bus', 'spook', 'flicker', 'out', 'heart', 'steps']) nsBuf(k);
      nsLoop('forest', Lc === STOP || Lc === GRAVE, Lc === GRAVE ? .6 : .85); nsLoop('bus', Lc === BUSIN, RIDE.t > 3.2 ? 1 : .4);
      const ch = Lc === CRYPT && CR.s === 2, pr = ch ? crProg() : 0; nsLoop('heart', ch, 1, 1 + .7 * pr); nsLoop('steps', ch, .5 + .5 * pr); crHud(ch || (EN.s > 0 && EN.s < 5 && Lc === GRAVE)); } catch (e) {} }, 250);
  const stage = () => !has('creepnote') ? 0 : !has('yndiary') ? 1 : 2;
  const night = () => window.gameClock ? gameClock().night : false;

  /* ---------- the places (added last, so every place before them keeps its number) ---------- */
  const STOP = 100 + HALLS.length;
  HALLS.push({k: 'stop', name: 'The Bus Stop', step: 'snow', door: [-999, -999], spawn: [341, 664, 'back'], out: true, spots: [], hint: ' ', back: [280, 70]});
  const SHACK = 100 + HALLS.length;
  HALLS.push({k: 'shack', name: 'The Shack', step: 'wood', door: [152, 216], spawn: [152, 202, 'back'], spots: [], exit: SOUTH, hint: ' '});
  const BUSIN = 100 + HALLS.length;
  HALLS.push({k: 'busin', name: 'The Midnight Bus', step: 'wood', door: [148, 268], spawn: [124, 252, 'left'], spots: [], exit: STOP, hint: ' '});
  const GRAVE = 100 + HALLS.length;
  HALLS.push({k: 'grave', name: 'The Graveyard', step: 'grass', door: [-999, -999], spawn: [341, 638, 'front'], out: true, spots: [], hint: ' ', back: [280, 70]});
  const CRYPT = 100 + HALLS.length;
  HALLS.push({k: 'crypt', name: 'The Crypt', step: 'stone', door: [-999, -999], spawn: [119, 150, 'back'], spots: [], hint: ' '});
  const CRH = HALLS[CRYPT - 100];
  const STH = HALLS[STOP - 100], SKH = HALLS[SHACK - 100], BIH = HALLS[BUSIN - 100], GVH = HALLS[GRAVE - 100];
  window.NX = {STOP, SHACK, BUSIN, GRAVE, CRYPT, stage, snd: NS, w3: () => ({BUS, RIDE, CR, EN, GV, DG, YT, KEEP, busCv, fogTile, gvPlate, kTold, digAt, gvHome})};
  /* a spot of the map on the screen, for what is drawn over the whole picture: foot = where it stands, up = how high above that. In the 3D world: w3quest.js */
  const is3 = () => !!(window.W3D && W3D.cur && W3D.cur.ok);   // (is this place a 3D one: any time. in3: only while a picture is being drawn)
  const in3 = () => !!(window.W3D && W3D.on), P3 = (x, foot, up) => in3() ? W3Q.scr(x, foot, up || 0) : [X(x), Y(foot - (up || 0))];

  /* ---------- THE SHACK, in the South's woods ---------- */
  const S_SHACK = {x: 612, y: 168};                                   // its picture's top left (91 x 94); the door is the middle of its foot
  const shDoor = () => [S_SHACK.x + 45, S_SHACK.y + 98];
  const FP = {cv: null, x: 0, y: 0, tried: false};
  function footprints() {   // one picture of the whole trail, made once: from the square to the shack's door, a left and a right boot in turn
    if (FP.cv || FP.tried) return FP.cv; const H = hallOf(SOUTH); if (!IMG['hallw/south']) return null; FP.tried = true; hallGrid(H);
    const d = shDoor(), p = gridPath(H.g, H.gw, H.gh, H.gs, 404, 396, d[0], d[1] + 2); if (!p || !p.length) return null; p.unshift([404, 396]);
    const pr = []; let acc = 0, side = 1;
    for (let i = 1; i < p.length; i++) { const a = p[i - 1], b = p[i], len = Math.hypot(b[0] - a[0], b[1] - a[1]); if (!len) continue; const ux = (b[0] - a[0]) / len, uy = (b[1] - a[1]) / len;
      for (acc += len; acc >= 8; acc -= 8) { const k = (len - (acc - 8)) / len, x = a[0] + (b[0] - a[0]) * k, y = a[1] + (b[1] - a[1]) * k; pr.push([Math.round(x - uy * 2.5 * side), Math.round(y + ux * 2.5 * side), Math.abs(ux) > Math.abs(uy)]); side = -side; } }
    const x0 = Math.min(...pr.map(q => q[0])) - 3, y0 = Math.min(...pr.map(q => q[1])) - 3, c = mk(Math.max(...pr.map(q => q[0])) - x0 + 4, Math.max(...pr.map(q => q[1])) - y0 + 4), g = c.getContext('2d');
    pr.forEach(([x, y, flat], i) => { x -= x0; y -= y0; g.fillStyle = i % 5 === 3 ? '#a3182a' : '#c8202e'; if (flat) { g.fillRect(x - 1, y, 3, 2); g.fillStyle = '#e8404c'; g.fillRect(x + 1, y, 1, 1); } else { g.fillRect(x, y - 1, 2, 3); g.fillStyle = '#e8404c'; g.fillRect(x, y - 1, 1, 1); }
      if (i % 7 === 2) { g.fillStyle = '#c8202e'; g.fillRect(x + (flat ? 0 : 3), y + (flat ? 3 : 1), 1, 1); } });   // a drip now and then
    FP.cv = c; FP.x = x0; FP.y = y0; FP.pr = pr; return c;
  }
  window.nxPrints = () => stage() === 1 && night() && footprints() ? FP.pr : null;   // (w3quest.js lays them on the 3D ground, one by one)
  function shackBlock() { const w = IMG['hallw/south']; if (!w || w.__nx) return; const x = w.getContext('2d'); x.fillStyle = '#000'; x.fillRect(S_SHACK.x + 3, S_SHACK.y + 44, 85, 50); w.__nx = 1; HALLS[SOUTH - 100].g = null; FP.cv = null; FP.tried = false; }
  { const sm = southMasks; southMasks = function () { const r = sm.apply(this, arguments); shackBlock(); return r; }; }
  { const so = southObjs; southObjs = function (m, dt) { const out = so.apply(this, arguments), im = IMG['nx/shack'];
      if (im) { const o = {img: im, x: S_SHACK.x, y: S_SHACK.y, base: S_SHACK.y + 90}, hid = m.y < S_SHACK.y + 44 && m.y > S_SHACK.y + 6 && m.x > S_SHACK.x + 3 && m.x < S_SHACK.x + im.width - 3;
        S_SHACK.a = clamp((S_SHACK.a ?? 1) + (hid ? -1 : 1) * (dt || 0) * 4, .45, 1); if (S_SHACK.a < 1) o.alpha = S_SHACK.a; out.push(o); }
      if (stage() === 1 && night() && m.x > -999) { const c = footprints(); if (c && !in3()) out.push({img: c, x: FP.x, y: FP.y, base: -1e9, alphaArt: true}); }   // (not on the map's picture of the South)
      return out; }; }
  { const f = SH.from; SH.from = was => was === SHACK ? [shDoor()[0], shDoor()[1] + 3, 'front'] : (f ? f(was) : null); }
  const atShack = m => Math.abs(m.x - shDoor()[0]) < 11 && Math.abs(m.y - shDoor()[1]) < 9;
  { const j = SH.joy; SH.joy = (m, J) => { if (J.y < -.5 && stage() >= 1 && atShack(m)) { wlDoor(SHACK); return true; } return j(m, J); }; }
  { const tp = SH.tap; SH.tap = (e, m, x, y) => { const im = IMG['nx/shack'];
      if (im && !m.seat && x > S_SHACK.x + 8 && x < S_SHACK.x + im.width - 8 && y > S_SHACK.y + 40 && y < S_SHACK.y + im.height + 4) { const d = shDoor(); wlGo(m, d[0], d[1], () => { m.dir = 'back'; if (stage() >= 1) wlDoor(SHACK); }); return true; }
      return tp(e, m, x, y); }; }

  /* ---------- inside the shack: the photo wall and the diary ---------- */
  const R_BOARD = {x: 152, y: 84, hit: [124, 26, 186, 66]}, R_DESK = {x: 248, y: 132, hit: [254, 96, 302, 160]};   // where you stand | what you tap
  function shackMask() { const g = IMG['hall/shack']; if (!g) return;
    IMG['hallw/shack'] = maskCanvas(g.width, g.height, [[12, 76, 298, 208], [144, 206, 162, 228]], [[10, 60, 58, 140], [76, 60, 104, 92], [102, 70, 132, 96], [256, 104, 302, 160]]); SKH.g = null; }
  SKH.objs = () => [];
  SKH.tap = (e, m, x, y) => { const inR = (r) => x > r[0] && x < r[2] && y > r[1] && y < r[3];
    if (inR(R_BOARD.hit)) { wlGo(m, R_BOARD.x, R_BOARD.y, () => { m.dir = 'back'; wallOpen(); }); return true; }
    if (inR(R_DESK.hit)) { wlGo(m, R_DESK.x, R_DESK.y, () => { m.dir = 'right'; diaryTake(); }); return true; }
    return false; };
  SKH.joy = (m, J) => { if (J.y < -.5 && Math.abs(m.x - R_BOARD.x) < 22 && m.y < R_BOARD.y + 4) { wallOpen(); return true; }
    if (J.x > .5 && Math.abs(m.y - R_DESK.y) < 14 && m.x > R_DESK.x - 4) { diaryTake(); return true; } return false; };

  /* a picture held up to the screen, on the game's own pixel grid (whole-number zoom); tap to put it away */
  const SHOW = {el: null};
  function show(cv, done) { if (SHOW.el || !cv || !cv.width) return; const c = document.getElementById('c'), r = c.getBoundingClientRect(), k = Math.max(1, Math.floor(Math.min(r.width * .92 / cv.width, r.height * .8 / cv.height)));
    const w = document.createElement('div'); w.style.cssText = 'position:fixed;inset:0;z-index:9000;display:flex;align-items:center;justify-content:center;background:rgba(6,8,24,.72)';
    const v = document.createElement('canvas'); v.width = cv.width; v.height = cv.height; v.getContext('2d').drawImage(cv, 0, 0); v.style.cssText = `width:${cv.width * k}px;height:${cv.height * k}px;image-rendering:pixelated`;
    w.appendChild(v); document.body.appendChild(w); SHOW.el = w; try { sfx('pq_note'); } catch (e) {}
    const shut = ev => { ev.preventDefault(); ev.stopPropagation(); if (performance.now() - t0 < 350) return; w.remove(); SHOW.el = null; try { sfx('close'); } catch (e) {} if (done) done(); }, t0 = performance.now();
    w.addEventListener('pointerdown', shut); }
  /* THE WALL: nine photographs pinned to cork, joined with red string. Eight are people of the town, crossed out. The one in the middle is YOU, ringed. */
  const WALL_WHO = ['farmer', 'doctor', 'fisher', 'mechanic', 'detective', 'redcap', 'ponytail', 'curly', 'brownhair', 'beanie', 'raincoat'];
  function wallOpen() { if (SHOW.el) return; const W = 118, Hh = 124, c = mk(W, Hh), g = c.getContext('2d'), F = (col, x, y, w, h) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
    F('#2a1420', 0, 0, W, Hh); F('#5a3226', 1, 1, W - 2, Hh - 2); F('#7a4a30', 2, 2, W - 4, 2); F('#9c6b3f', 5, 5, W - 10, Hh - 10);
    for (let i = 0; i < 260; i++) { const r = Math.sin(i * 12.9898) * 43758.5453, q = Math.sin(i * 78.233) * 12543.11; F(i % 3 ? '#8a5c36' : '#ad7b4b', 6 + Math.floor((r - Math.floor(r)) * (W - 13)), 6 + Math.floor((q - Math.floor(q)) * (Hh - 13)), 1, 1); }
    const me = looksLike(0), others = WALL_WHO.filter(n => SP[n] && n !== me).slice(0, 8), spots = [];
    for (let i = 0; i < 9; i++) { const cx = 9 + (i % 3) * 36 + [0, 2, -1, 1, 0, -2, 2, -1, 1][i], cy = 9 + Math.floor(i / 3) * 38 + [1, -1, 2, 0, 0, 1, -1, 2, 0][i]; spots.push([cx, cy]); }
    const line = (a, b) => { let [x0, y0] = a, [x1, y1] = b; const dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1; let err = dx - dy; g.fillStyle = '#b3202e';
      for (;;) { g.fillRect(x0, y0, 1, 1); if (x0 === x1 && y0 === y1) break; const e2 = 2 * err; if (e2 > -dy) { err -= dy; x0 += sx; } if (e2 < dx) { err += dx; y0 += sy; } } };
    const pin = ([x, y]) => [x + 13, y + 1];
    spots.forEach(([x, y], i) => { const who = i === 4 ? me : others[i > 4 ? i - 1 : i], d = who && SP[who] && SP[who].front; F('rgba(20,10,20,.35)', x + 1, y + 2, 26, 31); F('#e9e2d0', x, y, 26, 31); F('#cfc6b0', x, y + 30, 26, 1); F('#3b4a66', x + 2, y + 2, 22, 21);
      if (d) { const s = d.frames[0][0], pad = typeof PAD !== 'undefined' ? PAD : 0, w = Math.min(22, s.width); g.drawImage(s, Math.floor((s.width - w) / 2), pad, w, 21, x + 2 + Math.floor((22 - w) / 2), y + 2, w, 21); }
      if (i !== 4) { g.fillStyle = '#c8202e'; for (let k = 0; k < 19; k++) { g.fillRect(x + 4 + k, y + 3 + k, 2, 1); g.fillRect(x + 22 - k, y + 3 + k, 2, 1); } } });
    [[0, 4], [1, 4], [2, 4], [3, 4], [5, 4], [6, 4], [7, 4], [8, 4], [0, 1], [2, 5], [6, 7]].forEach(([a, b]) => line(pin(spots[a]), pin(spots[b])));
    { const [x, y] = spots[4]; g.fillStyle = '#e02a38'; const cx = x + 13, cy = y + 12.5; for (let a = 0; a < 200; a++) { const t = a / 200 * 6.2832, r = 13.5 + Math.sin(t * 3) * .6; g.fillRect(Math.round(cx + Math.cos(t) * r), Math.round(cy + Math.sin(t) * (r - 1)), 1, 1); g.fillRect(Math.round(cx + Math.cos(t) * (r + 1)), Math.round(cy + Math.sin(t) * r), 1, 1); } }
    spots.forEach(s => { const [x, y] = pin(s); F('#1a1430', x - 1, y - 1, 3, 3); F('#e8c15a', x, y, 1, 1); });
    show(c); }
  /* THE DIARY PAGE: the note's own paper, his last entry in the game's small pixel letters */
  const DIARY = ['I ONLY CARRY THE NOTES.', 'I DO NOT WRITE THEM.', '', 'WHOEVER GETS ONE IS', 'TAKEN BY THE BUS.', 'MIDNIGHT. NORTH OF TOWN.', '', 'TONIGHT THE NAME WAS', 'YOURS. I AM SORRY.', '', 'RIDE IT. FIND ME FIRST.', '', 'FORGIVE ME LILY.'];   // (10 Dec, his note: the story was confusing) it now says plainly: someone else writes the notes, the bus takes whoever gets one, go and find him
  function diaryCv() { const p = IMG['nx/page']; if (!p) return null; const c = mk(p.width, p.height), g = c.getContext('2d'); g.drawImage(p, 0, 0); g.fillStyle = '#2a1c2e';
    const dot = (x, y) => g.fillRect(x, y + 4, 1, 1), y0 = Math.round((p.height - DIARY.length * 9) / 2);
    DIARY.forEach((l, i) => { let x = Math.round((p.width - l.length * 4) / 2), y = y0 + i * 9; for (const ch of l) { if (ch === '.' && !CK_FONT['.']) dot(x + 1, y); else pxText(g, ch, x, y); x += 4; } });
    return c; }
  const diaryOpen = done => show(diaryCv(), typeof done === 'function' ? done : null);
  function diaryTake() { if (SHOW.el || stage() < 1) return; const first = !has('yndiary');
    if (first) { questItemGive('yndiary'); const ic = IMG['nx/diary']; if (window.itemGot && ic) { itemGot('A DIARY PAGE', ic, '255,220,170', () => diaryOpen()); return; } }
    diaryOpen(); }

  /* ---------- THE WAY UP: the walkway at the very top of the town ---------- */
  const N_GATE = {x0: 256, x1: 304, y: 62};   // game x of the walkway; the town's own walk grid stops at y = 58
  function gateGrid() { if (typeof TOWNG === 'undefined' || !TOWNG || TOWNG.__nx || !XMAS) return; TOWNG.__nx = 1;
    for (let gy = 0; gy <= Math.floor(N_GATE.y / TG); gy++) for (let gx = Math.floor((N_GATE.x0 + MAPX) / TG); gx <= Math.floor((N_GATE.x1 + MAPX) / TG); gx++) { TOWNG[gy * TGW + gx] = 1; if (TOWNC) TOWNC[gy * TGW + gx] = 1; } }
  { const g = southGate, tp = southTownTap;
    southGate = (m, J) => { if (XMAS && J.y < -.5 && m.y < 12 && m.x > N_GATE.x0 - 4 && m.x < N_GATE.x1 + 4) { wlDoor(STOP); return true; } return g(m, J); };
    southTownTap = (m, x, y) => { if (XMAS && y < 34 && x > N_GATE.x0 - 8 && x < N_GATE.x1 + 8) { wlGo(m, 280, 6, () => wlDoor(STOP)); return true; } return tp(m, x, y); }; }
  { const fr = scenes.town.frame; scenes.town.frame = function (dt, t) { gateGrid(); return fr.call(this, dt, t); }; }

  /* ---------- THE BUS STOP ---------- */
  const ROAD = {y0: 307, y1: 375}, PAD_X = 341, SHEL = {x: 180, y: 366};
  const PINES = [[20, 160], [70, 172], [120, 156], [170, 174], [222, 160], [276, 174], [330, 156], [384, 172], [436, 160], [490, 174], [544, 160], [596, 172], [640, 156],
    [-6, 206], [48, 216], [98, 204], [150, 218], [204, 206], [258, 218], [312, 206], [366, 218], [420, 204], [474, 218], [528, 206], [582, 218], [634, 208],
    [-8, 410], [30, 450], [-4, 500], [36, 548], [0, 596], [84, 420], [70, 500], [96, 590], [140, 470], [150, 560], [200, 610], [240, 520],
    [650, 410], [612, 452], [646, 502], [606, 550], [642, 598], [560, 424], [572, 504], [548, 592], [500, 472], [490, 562], [440, 612], [404, 524]];
  const BUS = {x: -400, on: false, door: false};
  /* the bus's hour: 00:00 to 01:00 on the game clock (120 real seconds). ts = real seconds since midnight */
  /* (9 Dec, his ask: "make the bus 3d and make it the same amount of detail as right now") a sprite stack like the Getaway Car: tools/make_bus3d.py carves it from the flat
     bus (its side, pixel for pixel) and three more views. The game's own stackFrame turns it; it only ever drives to the right here, so that one picture is kept. */
  function busCv() { if (BUS.cv) return BUS.cv; if (typeof STACK === 'undefined' || !STACK.nx_bus || !IMG['stack/nx_bus']) return null; const f = stackFrame('nx_bus', 0, 36); if (!f) return null;
    const d = f.getContext('2d').getImageData(0, 0, f.width, f.height).data; let x0 = f.width, x1 = 0, y0 = f.height, y1 = 0;
    for (let y = 0; y < f.height; y++) for (let x = 0; x < f.width; x++) if (d[(y * f.width + x) * 4 + 3]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    const c = document.createElement('canvas'); c.width = x1 - x0 + 1; c.height = y1 - y0 + 1; c.getContext('2d').drawImage(f, -x0, -y0); return BUS.cv = c; }
  function busTick() { const f = window.gameClock ? gameClock().f : .5, ts = f * 2880, im = busCv(), stopX = PAD_X - 105, ease = k => 1 - (1 - k) * (1 - k);
    if (ts < 7) { BUS.x = -170 + (stopX + 170) * ease(ts / 7); BUS.on = true; BUS.door = false; }
    else if (ts < 112) { BUS.x = stopX; BUS.on = true; BUS.door = true; }
    else if (ts < 120) { const k = (ts - 112) / 8; BUS.x = stopX + (700 - stopX) * k * k; BUS.on = true; BUS.door = false; }
    else { BUS.on = false; BUS.door = false; }
    return im; }
  /* (9 Dec, his last word on it, after trying strands, puffs and plumes: "just remove it in general, just have exhaust smoke and add headlights in front lighting up the road")
     EXHAUST: small grey puffs out of the tailpipe, low at the back, that swell, drift back and fade. Nothing else comes off the bus. */
  const SM = {cv: null, W: 110, H: 70, ox: 90, oy: 50, disc: {}};
  function disc(r) { if (SM.disc[r]) return SM.disc[r]; const c = document.createElement('canvas'), n = r * 2 + 1; c.width = c.height = n; const g = c.getContext('2d'); g.fillStyle = '#fff';
    for (let y = -r; y <= r; y++) { const w = Math.round(Math.sqrt(r * r - y * y)); g.fillRect(r - w, y + r, w * 2 + 1, 1); } return SM.disc[r] = c; }
  const PUFF = []; (() => { let sd = 7; const R = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
    for (let i = 0; i < 9; i++) PUFF.push({vx: -26 - R() * 22, vy: -10 - R() * 16, r1: 4 + R() * 4, per: 1.5 + R() * .9, ph: i / 9 + R() * .05, w: R() * 6.28}); })();
  function smoke(t, lean) { if (!SM.cv) { SM.cv = document.createElement('canvas'); SM.cv.width = SM.W; SM.cv.height = SM.H; }
    const g = SM.cv.getContext('2d'), T = t / 1000; g.clearRect(0, 0, SM.W, SM.H);
    for (const P of PUFF) { const q = (T / P.per + P.ph) % 1, e = 1 - (1 - q) * (1 - q), r = Math.max(1, Math.round(1 + P.r1 * e)), x = Math.round(SM.ox + P.vx * e * (1 + lean * 1.5) + Math.sin(T * 1.4 + P.w) * 2 * q), y = Math.round(SM.oy + P.vy * e + Math.cos(T * 1.1 + P.w) * 1.5 * q);
      g.globalAlpha = .5 * Math.min(1, q * 8) * (1 - q); g.drawImage(disc(r), x - r, y - r); }
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-in'; g.fillStyle = '#aeb6c6'; g.fillRect(0, 0, SM.W, SM.H); g.globalCompositeOperation = 'source-over'; return SM.cv; }
  /* HEADLIGHTS: a cold beam that opens out along the road ahead of the bus (the night lights it too: GLOWS, below). Flat bands, no blur. */
  const BEAM = {cv: null, W: 150, H: 44};
  function beam() { if (BEAM.cv) return BEAM.cv; const c = document.createElement('canvas'); c.width = BEAM.W; c.height = BEAM.H; const g = c.getContext('2d'); g.fillStyle = '#e2f1ff';
    for (let x = 0; x < BEAM.W; x++) { const k = x / BEAM.W, h = 2 + x * .13;
      for (const [f, al] of [[1, .07], [.62, .08], [.3, .1]]) { g.globalAlpha = Math.round(al * (1 - k) * (1 - k) * 40) / 40; const hh = Math.max(1, Math.round(h * f)); g.fillRect(x, BEAM.H / 2 - hh, 1, hh * 2); } }
    return BEAM.cv = c; }
  /* (9 Dec, his asks: "lets make the bus map foggy", then "make the fog look much better") long low banks of fog that slide across the bus stop at three depths, thick in the middle and
     thinning to nothing at the edges. The thinning is DITHERED (a checker of pixels), the pixel-art way to fade, so there are no hard blotch edges and no blur. */
  const FOG = {cv: null, W: 512, H: 256};
  function fogTile() { if (FOG.cv) return FOG.cv; const W = FOG.W, H = FOG.H, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), d = g.createImageData(W, H); let sd = 4242;
    const R = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; }, grid = (nx, ny) => { const a = []; for (let i = 0; i < nx * ny; i++) a.push(R()); return {a, nx, ny}; };
    const OCT = [[grid(3, 4), .5], [grid(6, 8), .27], [grid(12, 16), .15], [grid(24, 32), .08]];   /* few cells across, many down: every bank is long and flat */
    const smp = (G, x, y) => { const fx = x / W * G.nx, fy = y / H * G.ny, x0 = Math.floor(fx), y0 = Math.floor(fy), u = fx - x0, v = fy - y0, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), at = (X, Y) => G.a[(Y % G.ny) * G.nx + (X % G.nx)];
      return (at(x0, y0) * (1 - a) + at(x0 + 1, y0) * a) * (1 - b) + (at(x0, y0 + 1) * (1 - a) + at(x0 + 1, y0 + 1) * a) * b; };
    const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], LV = 5;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let v = 0; for (const [G, wt] of OCT) v += smp(G, x, y) * wt;
      let k = Math.max(0, Math.min(1, (v - .47) / .25)); k = k * k * (3 - 2 * k);
      const f = k * LV, lv = Math.min(LV, Math.floor(f) + ((f - Math.floor(f)) * 16 > BAYER[(y & 3) * 4 + (x & 3)] + .5 ? 1 : 0)), i = (y * W + x) * 4;
      d.data[i] = 222; d.data[i + 1] = 234; d.data[i + 2] = 246; d.data[i + 3] = Math.round(lv / LV * 180); }
    g.putImageData(d, 0, 0); return FOG.cv = c; }
  function fogDraw(t, k) { if (in3()) { W3Q.fog(fogTile(), t, k); return; } const f = fogTile(), W = lx.canvas.width, Hh = lx.canvas.height, x0 = Math.round(X(0)), y0 = Math.round(Y(0)), wrap = (v, n) => ((v % n) + n) % n - n;
    for (const [sp, dy, al, par] of [[.0045, 0, .6, 1], [-.0028, 97, .48, 1], [.009, 171, .36, 1.15]]) {   /* the third is nearer the camera: faster, and it slides a little more as you walk */
      const ox = wrap(Math.round(x0 * par + t * sp), FOG.W), oy = wrap(Math.round(y0 * par + dy + Math.sin(t * .00023 + dy) * 6), FOG.H); lx.globalAlpha = al * k * (.88 + .12 * Math.sin(t * .0004 + dy));
      for (let y = oy; y < Hh; y += FOG.H) for (let x = ox; x < W; x += FOG.W) lx.drawImage(f, x, y); }
    lx.globalAlpha = 1; }
  /* (9 Dec, his ask: "add a street light to the right of the waiting pad that flickers") the town's own street lamp; a bad bulb: steady, then it stutters, then it dies for a moment */
  const LAMP = {x: 421, foot: 404};
  function lampLit(t) { const p = (t / 1000) % 9, r = n => { const v = Math.sin(n * 91.7) * 43758.5; return v - Math.floor(v); }, n = Math.floor(t / 55);
    if (p > 3 && p < 3.9) return r(n) > .45 ? 1 : .08;
    if (p > 6.4 && p < 6.75) return .04;
    if (p > 6.75 && p < 7.1) return r(n) > .6 ? .9 : .15;
    return .9 + r(Math.floor(t / 110)) * .1; }
  /* the 3D world: while it drives it is his bus in blocks, made from the same 52 slices as the parked one (the parked one is a part of that place) */
  function bus3(Q) { const im = IMG['stack/nx_bus']; if (!im) return false; if (!BUS.px3) { const c = mk(im.width, im.height), g = c.getContext('2d', {willReadFrequently: true}); g.drawImage(im, 0, 0); BUS.px3 = g.getImageData(0, 0, im.width, im.height).data; }
    Q.model('nxbus', 124, 52, 44, (put, C) => { const D = BUS.px3, H_ = [0xa2cdaf, 0x8db9a0, 0x77a790, 0x6c9382, 0x628c7d, 0x567569, 0x435a56, 0x2c3a3b, 0x1a212a], K = H_.map(h => C(h)), L = [0xa9ead0, 0x86cfb6, 0x5fa893].map(h => C(h, 7)), F = C(0xfff4cc, 7);
      for (let z = 0; z < 124; z++) for (let y = 0; y < 52; y++) for (let x = 41; x < 83; x++) { const i = ((z * 52 + y) * 124 + x) * 4; if (D[i + 3] <= 128) continue; const r = D[i], g = D[i + 1], b = D[i + 2]; if (z < 14 && y < 14 && (r + g + b > 420 || y < 8)) continue;   // (the puff behind it: that is real smoke)
        let c; if (z > 112 && y > 12 && y < 22 && r + g + b > 690 && (x < 52 || x > 71)) c = F; else if (y > 26 && y < 43 && g - r >= 34 && g >= 205) c = g > 244 ? L[0] : g > 230 ? L[1] : L[2];
        else { const R = r * .8, G = g * .93, B = b * .8; let bd = 1e9; H_.forEach((h, k) => { const d = Math.abs((h >> 16) - R) + Math.abs((h >> 8 & 255) - G) + Math.abs((h & 255) - B); if (d < bd) { bd = d; c = K[k]; } }); }
        put(z, y, 83 - x, c); } });
    return true; }
  function driveIn3(Q, t, dt) { if (!bus3(Q)) return; const x = BUS.x + 63, y = W3D.now().P.from(0, 666)[1]; Q.prop('nxbus', x, y, Math.sin(t * .03) * .5, {pit: Math.sin(t * .011) * .006, key: 'nxbus'});
    const y2 = W3D.now().P.from(0, 700)[1]; for (const dx of [-48, -4, 40]) Q.light(x + dx, y2, 20, 44, 0, .32); for (const [dx, r, k] of [[76, 24, .8], [104, 34, .6], [140, 42, .35]]) Q.light(x + dx, y, 12, r, 0, k);
    if (Math.random() < dt * 9) Q.part(x - 63, y, 6 + Math.random() * 3, {vx: -14 - Math.random() * 22, vz: (Math.random() - .5) * 6, vy: 5 + Math.random() * 6, l: 1.9, f: 1, c: [150, 160, 172], s: 2, grow: 3, soft: 1, mix: .55, drag: .5}); }
  function stopObjs(m, dt, t) { const out = [], sh = IMG['nx/shelter'], lp = IMG['nx/lamp'];
    if (lp) out.push({img: lp, x: LAMP.x, y: LAMP.foot - lp.height, base: LAMP.foot});
    for (const [x, y] of PINES) { const q = {lib: 'tallpine', x, y}, im = propImg(q); if (im) out.push({img: im, x, y, base: y + im.base}); }
    if (sh) out.push({img: sh, x: SHEL.x, y: SHEL.y, base: SHEL.y + sh.height - 1, prof: true});   /* (9 Dec, his note: "fix the shadow to be on the base of this bus stop seat") sorted and shadowed from the very foot of its posts: it was 3 px up, so its shadow began above the ground */
    const b = busTick(), Q = T3();
    if (b && BUS.on && Q) { if (!BUS.door) driveIn3(Q, t, dt); } else if (b && BUS.on) out.push({img: b, x: Math.round(BUS.x), y: ROAD.y1 - 14 - b.height + Math.round(BUS.door ? 0 : Math.sin(t * .03) * .6), base: ROAD.y1 - 14, alpha: .9});   /* a ghost: the road shows through it a little */
    /* solid while it stands at the stop (it is not while it drives in or out: a wall sliding over you would trap you). Whoever is standing where it parks is put on the kerb. */
    { const bw = b ? b.width : 126, want = b && BUS.on && BUS.door ? [Math.round(BUS.x) + 3, ROAD.y1 - 14 - 24, Math.round(BUS.x) + bw - 3, ROAD.y1 - 13] : null;
      if (!!want !== !!BUS.solid) { BUS.solid = want; stopMask();
        if (want && m && m.loc === STOP && m.x > want[0] - 3 && m.x < want[2] + 3 && m.y > want[1] - 2 && m.y < want[3] + 3) { m.y = want[3] + 5; m.path = []; m.todo = null; } } }
    if (b && BUS.on && !Q) { const v = BUS.x - (BUS.px == null ? BUS.x : BUS.px); BUS.px = BUS.x; BUS.lean = (BUS.lean || 0) + (Math.max(0, Math.min(1.2, v * .5)) - (BUS.lean || 0)) * .1;
      out.push({img: smoke(t, BUS.lean), x: Math.round(BUS.x) + 3 - SM.ox, y: ROAD.y1 - 14 - 9 - SM.oy, base: ROAD.y1 - 13, flat: true});
      if (window.gameClock && gameClock().night) out.push({flat: true, img: beam(), x: Math.round(BUS.x) + b.width - 4, y: ROAD.y1 - 14 - 13 - BEAM.H / 2, base: ROAD.y1 - 15}); } else BUS.px = null;
    /* night lights (daynight.js lights whatever is in GLOWS for this place): the shelter's lamp; the bus's cold windows and headlight, so it glows in the dark */
    if (typeof GLOWS !== 'undefined') { const G = [{x: SHEL.x + 40, y: SHEL.y + 34, r: 20, col: '255,190,120', a: .22}];
      if (lp) { const k = lampLit(t); G.push({x: LAMP.x + 5, y: LAMP.foot - 40, r: 26, col: '255,225,150', a: .3 * k}); G.push({x: LAMP.x + 5, y: LAMP.foot - 2, r: 34, col: '255,215,140', a: .16 * k}); }
      if (b && BUS.on) { const bx = Math.round(BUS.x), by = ROAD.y1 - 14 - b.height; for (const dx of [27, 43, 58, 73, 88]) G.push({x: bx + dx, y: by + b.height - 35, r: 14, col: '150,255,225', a: .3}); G.push({x: bx + 119, y: by + b.height - 15, r: 16, col: '170,220,255', a: .32}); G.push({x: bx + 60, y: by + b.height - 26, r: 46, col: '150,235,225', a: .12});
        for (const [dx, r, al] of [[8, 14, .34], [26, 18, .3], [50, 24, .25], [80, 30, .19], [114, 36, .13], [150, 40, .08]]) G.push({x: bx + b.width + dx, y: by + b.height - 11, r, col: '205,230,255', a: al}); }   /* the headlights on the road ahead */
      GLOWS.stop = G; }
    return out; }
  function stopMask() { const g = IMG['nx/stopwalk']; if (!g) return; const blocks = [[SHEL.x + 4, SHEL.y + 46, SHEL.x + 80, SHEL.y + 72], [SHEL.x + 84, SHEL.y + 66, SHEL.x + 92, SHEL.y + 74], [LAMP.x + 1, LAMP.foot - 5, LAMP.x + 9, LAMP.foot]];
    for (const [x, y] of PINES) { const f = propFoot({lib: 'tallpine', x, y}); if (f) blocks.push(f); }
    if (BUS.solid) blocks.push(BUS.solid);   /* (9 Dec, his ask: "make the bus have some collision and not able to walk through it") the parked bus's footprint on the road */
    IMG['hallw/stop'] = maskCanvas(g.width, g.height, null, blocks, g); STH.g = null; }
  STH.frame = (m, people, dt, t, H, img) => {
    view(img, m.x, m.y + (LAND ? 2 : 24), 190, {hi: true});
    if (WL.sel && WL.sel.loc === m.loc) { W3at(WL.sel.x, WL.sel.y); const q = Math.floor(t / 200) % 2; lx.strokeStyle = q ? '#ffd25e' : '#fff2a8'; lx.lineWidth = 1; lx.beginPath(); lx.ellipse(X(WL.sel.x) + .5, Y(WL.sel.y) + .5, 9 + q, 3 + q * .5, 0, 0, 7); lx.stroke(); }
    const hits = drawScene(people, null, img, stopObjs(m, dt, t)); fogDraw(t, 1); wlFx(dt, m.loc); drawPuffs(dt); wlCases(dt, m.loc);
    if (typeof plMarks === 'function') plMarks(t);
    return hits; };
  /* (9 Dec, his ask: "make it so the person can sit on the seat") the shelter's bench: two places. They are Tavern-stool seats by name (tv90, tv91), so the game's own sitting,
     the little hop, "someone is already there" and what other players see all just work. */
  const BENCH = [33, 53].map(dx => ({k: 'tv' + (dx === 33 ? 90 : 91), sit: [SHEL.x + dx, SHEL.y + 67], stand: [SHEL.x + dx, SHEL.y + 80]}));
  { const ws = wlSeat; wlSeat = function (k, e) { if (k === 'tv92') { const [x, y] = seatXY(MY.r, MY.c); return {stand: [104, y], sit: [x, y], hop: [x, y], din: 'front', dout: 'front', lift: 4, sortY: y, dur: .34, hall: true}; }   // your seat on the bus: the cast's own sitting pose (his word, 9 Dec: "Yes, make me sit")
      const b = BENCH.find(b => b.k === k); if (!b) return ws.apply(this, arguments);
      return {stand: b.stand, sit: b.sit, hop: b.sit, din: 'front', dout: 'front', lift: 4, sortY: SHEL.y + 76, dur: .34, hall: true}; }; }
  const benchSit = (m, x) => { const free = BENCH.filter(b => !seatTaken(m, b.k)); if (!free.length) { wlSit(m, BENCH[0].k); return; } const b = free.sort((a, c) => Math.abs(a.sit[0] - x) - Math.abs(c.sit[0] - x))[0]; wlGo(m, b.stand[0], b.stand[1], () => wlSit(m, b.k)); };
  STH.joy = (m, J) => { if (J.y > .5 && m.y > 664 && Math.abs(m.x - PAD_X) < 30) wlDoor(-1);
    if (J.y < -.5 && !m.seat && Math.abs(m.y - BENCH[0].stand[1]) < 6) { const b = BENCH.find(b => Math.abs(m.x - b.stand[0]) < 9 && !seatTaken(m, b.k)); if (b) wlSit(m, b.k); }   /* walk up into the bench: sit */
    return true; };
  STH.tap = (e, m, x, y) => { if (m.seat) { wlUp(m); return true; }
    if (y > 650 && Math.abs(x - PAD_X) < 40) { wlGo(m, PAD_X, 672, () => wlDoor(-1)); return true; }
    if (x > SHEL.x + 16 && x < SHEL.x + 70 && y > SHEL.y + 40 && y < SHEL.y + 78) { benchSit(m, x); return true; }
    wlGo(m, x, y + 6); holdWalk(e, scenes.town, (x, y) => { const m = WL.me; if (m.loc === STOP && !m.ko) wlGo(m, x, y + 6); });
    return true; };

  /* ---------- THE MIDNIGHT BUS, inside (9 Dec, his call: "midnight bus only. i liked that idea of the dead people on that bus") ----------
     No words. The ones crossed out on the shack's wall sit here, pale and still. A driver with no face. Lily and her lantern by a window. One seat is empty, and it has
     your name on it. Sit in it: every head turns to you, the bus pulls away, the lamps die one by one until only her lantern is left. */
  const doorSpot = () => [Math.round(BUS.x) + 105, ROAD.y1 - 9];
  const canBoard = () => BUS.on && BUS.door && stage() >= 2;
  { const j = STH.joy; STH.joy = (m, J) => { const d = doorSpot(); if (J.y < -.5 && canBoard() && !m.seat && Math.abs(m.x - d[0]) < 12 && Math.abs(m.y - d[1]) < 8) { wlDoor(BUSIN); return true; } return j(m, J); };
    const tp = STH.tap; STH.tap = (e, m, x, y) => { const b = BUS.solid; if (b && canBoard() && !m.seat && x > b[0] && x < b[2] && y > b[1] - 50 && y < b[3] + 6) { const d = doorSpot(); wlGo(m, d[0], d[1], () => { m.dir = 'back'; if (canBoard()) wlDoor(BUSIN); }); return true; } return tp(e, m, x, y); };
    STH.from = was => was === BUSIN ? [PAD_X, ROAD.y1 - 6, 'front'] : null; }
  const ROWY = [79, 112, 145, 177, 210], COLX = [21, 43, 129, 151];             // a seated pair of feet: five rows, two places each side of the aisle
  const MY = {r: 1, c: 2}, LILY = {r: 2, c: 0};                                  // your seat (by the aisle, right side) | Lily (by the left window)
  const SEATS = [[0, 0], [0, 3], [1, 1], [2, 3], [3, 0], [3, 2], [4, 1], [4, 3]]; // where the eight sit
  const DRIVER = [30, 249];
  const RIDE = {t: -1, cv: null, me: null, dark: null};
  /* (9 Dec, his ask: "make the base of the bus plain, then place over the seats and the lights separately so the player can walk behind and in front of them")
     the floor is plain; the ten benches and the two lamps are pieces (tools/make_busparts.py), each sorted at its own foot. You can walk in between the rows:
     only a strip under each bench is solid. */
  function busMask() { const g = IMG['hall/busin']; if (!g) return; const bl = [[12, 216, 52, 272], [138, 222, 166, 238]]; for (const ry of ROWY) bl.push([7, ry - 9, 57, ry + 5], [115, ry - 9, 165, ry + 5]);
    IMG['hallw/busin'] = maskCanvas(g.width, g.height, [[10, 74, 162, 240], [46, 236, 162, 270]], bl); BIH.g = null; }
  const PARTS = {}; function part(k) { const q = PARTS.meta && PARTS.meta[k], im = IMG['nx/busparts']; if (!q || !im) return null; if (!q.cv) { q.cv = mk(q.w, q.h); q.cv.getContext('2d').drawImage(im, q.sx, 0, q.w, q.h, 0, 0, q.w, q.h); } return q; }
  /* the dead (9 Dec, his ask: "make all new ghost characters to be in the bus just make them the same chibi style"): ten of their own. v1 (PixelLab, eye-level view) he threw out: "the characters are front on and do not look like our character style at all".
     v2 = the cast itself repainted (tools/make_ghosts.py), so the head, the body and the view from a little above are the cast's own.
     assets/next/ghosts.png: a row each (GHOSTS order), four 40 px cells: front, right, back, left; feet on the cell's bottom. */
  const GHOSTS = ['lily', 'driver', 'oldwoman', 'fisherman', 'schoolboy', 'bride', 'miner', 'nurse', 'baker', 'farmer'], GDIR = {front: 0, right: 1, back: 2, left: 3};
  function ghost(name, dir, sit) { const k = name + dir + (sit ? 's' : '');   // sit: the seated pose (cells 4 to 7), his note 9 Dec: "make the people in a sitting pose since they're on the seats"
    RIDE.cv = RIDE.cv || {}; if (RIDE.cv[k]) return RIDE.cv[k]; const im = IMG['nx/ghosts'], r = GHOSTS.indexOf(name); if (!im || r < 0) return null;
    const c = mk(40, 40); c.getContext('2d').drawImage(im, (GDIR[dir] + (sit ? 4 : 0)) * 40, r * 40, 40, 40, 0, 0, 40, 40); return RIDE.cv[k] = c; }
  /* Lily's lantern (his note, 9 Dec: "make the girl's lantern look better"): a small brass hand lantern, a ring to hold, a warm flame that flickers (two frames) */
  function lantern(t) { const f = Math.floor((t || 0) / 220) % 2; RIDE.lan = RIDE.lan || []; if (RIDE.lan[f]) return RIDE.lan[f];
    const rows = ['...nnn...', '..n...n..', '..n...n..', '..nnnnn..', '.nBbbbdn.', 'nBbbbbbdn', 'ngyyYyygn', 'ngyYWYygn', 'ngYWWWYgn', 'ngyYWYygn', 'nBbbbbbdn', '.ndddddn.', '..nnnnn..'],
      col = {n: '#1a1430', B: '#f0cf78', b: '#c9973f', d: '#8a5f26', g: '#7a4a1c', y: '#ffb84a', Y: '#ffe08a', W: '#fffbe0'}, c = mk(9, 13), g = c.getContext('2d');
    rows.forEach((r, y) => [...r].forEach((ch, x) => { if (ch !== '.') { g.fillStyle = col[ch]; g.fillRect(x, y, 1, 1); } }));
    if (f) { g.fillStyle = col.y; g.fillRect(4, 6, 1, 1); g.fillStyle = col.Y; g.fillRect(3, 8, 1, 1); g.fillRect(5, 8, 1, 1); g.fillStyle = col.W; g.fillRect(4, 6 + 3, 1, 1); g.fillStyle = col.Y; g.fillRect(4, 7, 1, 1); }
    return RIDE.lan[f] = c; }
  const seatXY = (r, c) => [COLX[c], ROWY[r]];
  function busPeople() { return GHOSTS.slice(2).map((n, i) => ({n, r: SEATS[i][0], c: SEATS[i][1]})); }
  /* the 3D world (window.P3: here P3 is a spot on the screen). at3b = a spot of the 3D bus as one of this map */
  const T3 = () => in3() && window.P3 && window.P3.on() ? window.P3 : null, at3b = (x, z) => W3D.now().P.from(x, z);
  function lampOn(i, t, rt) { const v = Math.sin((Math.floor(t / 70) + i * 9) * 91.7) * 43758.5, die = 7 + i * 2.2; return rt < 0 || rt < die ? (v - Math.floor(v) > (rt > die - 2 ? .45 : .06) ? 1 : .25) : 0; }
  function busThings(Q, t) { const rt = RIDE.t, lf = .85 + .15 * Math.sin(t * .006), lily = rt < 0 ? 1 : Math.max(0, Math.min(1, (14.5 - rt) / 1.5)), L = at3b(354, 612);
    LAMPS.forEach(([x], i) => { const k = lampOn(i, t, rt), z = [111, 193][i]; if (k > 0) Q.light(x, z, 42, 30, 4, .5 * k); });
    if (lily > 0) Q.light(L[0], L[1], 28, 32, 0, .42 * lf * lily);
    Q.prop('nxlan' + (lily > .5 ? Math.floor(t / 220) % 2 : 0), L[0], L[1], 21, {rol: Math.sin(t * .0017) * .08, tint: lily < 1 ? [30, 24, 40, (1 - lily) * .7] : undefined, key: 'nxlan'});
    const n = RIDE.me && ICON3(RIDE.me, 'nxme' + RIDE.nm, {thick: 1, plain: 1}); if (n) { const p = at3b(442, 565); Q.prop(n, p[0], p[1], 27, {key: 'nxme'}); } }
  BIH.objs = (t, dt) => { const out = [], m = WL.me, Q = T3(), rt = RIDE.t, turn = rt > 1.6, [mx, my] = seatXY(MY.r, MY.c);
    const put = (cv, x, y, al) => { if (cv) out.push({img: cv, x: Math.round(x - cv.width / 2), y: y - cv.height + 1, base: y, alpha: al, flat: true}); };
    for (const k in PARTS.meta || {}) { const q = part(k); if (q) out.push({img: q.cv, x: q.x, y: q.y, base: q.base, flat: true}); }   // the benches and the lamps
    for (const P of busPeople()) { const [x, y] = seatXY(P.r, P.c), dir = !turn ? 'front' : (P.r === MY.r ? (x < mx ? 'right' : 'left') : P.r < MY.r ? 'front' : 'back'), fl = .82 + .06 * Math.sin(t * .002 + P.r * 2 + P.c);
      put(ghost(P.n, dir, 1), x, y, fl); }
    { const [x, y] = seatXY(LILY.r, LILY.c), _ = 0; put(ghost('lily', turn ? 'right' : 'front', 1), x, y, .9); if (!Q) out.push({img: lantern(t), x: x + 7, y: y - 13, base: y + 1, flat: true}); }
    put(ghost('driver', turn && rt > 2.4 && rt < 4.2 ? 'back' : 'front', 1), DRIVER[0], DRIVER[1], 1);
    /* your seat: a small brass plate on its backrest, your name on it */
    { if (!RIDE.me) { const nm = String(typeof myName === 'string' && myName ? myName : 'YOU').toUpperCase().replace(/[^A-Z0-9 ]/g, '').slice(0, 9) || 'YOU', w = nm.length * 4 + 3, c = mk(w, 9), g = c.getContext('2d');
        g.fillStyle = '#1a1430'; g.fillRect(0, 0, w, 9); g.fillStyle = '#b8923c'; g.fillRect(1, 1, w - 2, 7); g.fillStyle = '#e8c15a'; g.fillRect(1, 1, w - 2, 1); g.fillStyle = '#2a1a10'; pxText(g, nm, 2, 2); RIDE.me = c; RIDE.nm = nm; }
      if (Q) busThings(Q, t); else out.push({img: RIDE.me, x: Math.round(mx - RIDE.me.width / 2), y: my - 26, base: my - 1, flat: true}); }
    /* the rear window, the dark and the lamps: one layer over everything */
    out.push({img: lantern(), x: -99, y: -99, base: 1e9, flat: true, after() { busLight(t, dt); }});
    return out; };
  const LAMPS = [[86, 80], [86, 162]];   // the flame of each hanging lantern (his note, 9 Dec: "redo the lights": brass lanterns on chains, tools/make_busparts.py)
  const GLOWQ = [];
  function busLight(t, dt) { const rt = RIDE.t, W = lx.canvas.width, Hh = lx.canvas.height, going = rt > 3.2;
    if (rt >= 0) { RIDE.t += dt; if (going) WL.shake = Math.max(WL.shake || 0, .5); rideSnd(rt); }
    /* out of the back window: the road running away behind, pines going by */
    if (!in3()) { const x0 = 46, y0 = 23, w = 82, h = 17; lx.save(); lx.beginPath(); lx.rect(X(x0), Y(y0), w, h); lx.clip(); lx.fillStyle = '#0b1230'; lx.fillRect(X(x0), Y(y0), w, h);
      const sp = going ? Math.min(1, (rt - 3.2) / 3) : 0, T = (RIDE.roll = (RIDE.roll || 0) + dt * sp);
      lx.fillStyle = '#141b3c'; lx.fillRect(X(x0), Y(y0 + 11), w, 6);                                                   // the road
      for (let i = 0; i < 5; i++) { const q = (T * .9 + i / 5) % 1, yy = y0 + 16 - Math.round(q * 5); lx.fillStyle = `rgba(200,205,225,${.5 * (1 - q)})`; lx.fillRect(X(x0 + 40), Y(yy), q < .5 ? 2 : 1, 1); }
      for (let i = 0; i < 8; i++) { const q = (T * .5 + i / 8) % 1, side = i & 1 ? 1 : -1, hgt = Math.round(11 * (1 - q) + 2), xx = x0 + 41 + side * Math.round(40 - 34 * q); lx.fillStyle = '#050818';   // pines: tall at the edges, small as they fall behind
        for (let k = 0; k < hgt; k++) { const hw = Math.max(0, Math.round(k * .45)); lx.fillRect(X(xx - hw), Y(y0 + 12 - hgt + k), hw * 2 + 1, 1); } }
      lx.restore(); }
    /* the dark, with a hole of light at each lamp. They stutter, then go out one by one. Her lantern is the last. */
    const D = RIDE.dark || (RIDE.dark = mk(1, 1)); if (D.width !== W || D.height !== Hh) { D.width = W; D.height = Hh; } const g = D.getContext('2d');
    const base = rt < 0 ? in3() ? .3 : .5 : Math.min(.97, (in3() ? .3 : .5) + Math.max(0, rt - 5) * .09), rnd = n => { const v = Math.sin(n * 91.7) * 43758.5; return v - Math.floor(v); };
    g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, W, Hh); g.fillStyle = `rgba(5,7,20,${base})`; g.fillRect(0, 0, W, Hh); g.globalCompositeOperation = 'destination-out';
    const hole = (wx, wy, r, a, up) => { if (a <= 0) return; const [x, y] = P3(wx, wy, up), gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(0,0,0,${a})`); gr.addColorStop(.5, `rgba(0,0,0,${a * .55})`); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); };
    LAMPS.forEach(([x, y], i) => { const die = 7 + i * 2.2, on = rt < 0 || rt < die ? (rnd(Math.floor(t / 70) + i * 9) > (rt > die - 2 ? .45 : .06) ? 1 : .25) : 0; const f3 = in3() ? [111, 193][i] : 0; hole(x, f3 || y + 6, 58, .8 * on, f3 ? 30 : 0); if (on < 1 && on > 0 && RIDE['p' + i] === 1) nsBuzz(1, rt < 0 ? .09 : .2); RIDE['p' + i] = on;   /* (10 Dec) every blink of a lamp can be heard */
      if (on > 0 && !f3) { const [gx, gy] = P3(x, f3 || y + 4, f3 ? 42 : 0), gr = lx.createRadialGradient(gx, gy, 0, gx, gy, 26); gr.addColorStop(0, `rgba(190,255,200,${.26 * on})`); gr.addColorStop(1, 'rgba(190,255,200,0)'); GLOWQ.push([gr, gx, gy]); } });
    const [lxx, lyy] = seatXY(LILY.r, LILY.c), lf = .85 + .15 * Math.sin(t * .006), lilyOn = rt < 0 ? 1 : Math.max(0, Math.min(1, (14.5 - rt) / 1.5)); hole(lxx + 10, lyy, 30, .9 * lf * lilyOn, in3() ? 18 : 8);
    lx.drawImage(D, 0, 0);
    lx.globalCompositeOperation = 'lighter'; for (const [gr, gx, gy] of GLOWQ) { lx.fillStyle = gr; lx.fillRect(gx - 26, gy - 26, 52, 52); } lx.globalCompositeOperation = 'source-over'; GLOWQ.length = 0;
    if (!in3()) { const [x, y] = P3(lxx + 10, lyy, in3() ? 18 : 8), gr = lx.createRadialGradient(x, y, 0, x, y, 22); gr.addColorStop(0, `rgba(255,200,110,${.3 * lf * lilyOn})`); gr.addColorStop(1, 'rgba(255,200,110,0)'); lx.globalCompositeOperation = 'lighter'; lx.fillStyle = gr; lx.fillRect(x - 22, y - 22, 44, 44); lx.globalCompositeOperation = 'source-over'; }
    if (rt > 15.5 && !RIDE.done) { RIDE.done = true; rideEnd(); } }
  /* the Graveyard is not built yet: for now the ride ends in the dark and you are back at the stop */
  /* the ride's sounds, each once: every ghost turns to you (the spook), each lamp stutters and then dies, her lantern last */
  function rideSnd(rt) { const E = RIDE.ev || (RIDE.ev = {}), once = (k, at, f) => { if (rt >= at && !E[k]) { E[k] = 1; f(); } };
    once('turn', 1.6, () => { nsPlay('spook', 1); WL.shake = Math.max(WL.shake || 0, .7); });
    LAMPS.forEach((_, i) => { const die = 7 + i * 2.2; once('fl' + i, die - 2, () => nsPlay('flicker', .9)); once('out' + i, die, () => nsPlay('out', .9)); });
    once('lily', 13.7, () => nsPlay('out', .55, .8)); }
  function rideEnd() { try { localStorage.setItem('m2_yn_rode', '1'); } catch (e) {} WL.me.seat = null; wlDoor(GRAVE); setTimeout(() => { RIDE.t = -1; RIDE.done = false; RIDE.roll = 0; }, 600); }
  function sitMine(m) { if (RIDE.t >= 0) return; const [x, y] = seatXY(MY.r, MY.c); m.path = []; m.todo = null; m.walk = false; m.x = 104; m.y = y; m.seat = null; wlSit(m, 'tv92'); if (!m.seat) { m.x = x; m.y = y; m.dir = 'front'; } RIDE.t = 0; RIDE.ev = null; RIDE.done = false; RIDE.roll = 0; try { sfx('sit'); } catch (e) {} }
  BIH.joy = (m, J) => { if (RIDE.t >= 0) return true; const [x, y] = seatXY(MY.r, MY.c); if (J.x > .5 && m.x > 98 && Math.abs(m.y - y) < 9) { sitMine(m); return true; } return false; };
  BIH.tap = (e, m, x, y) => { if (RIDE.t >= 0) return true; const [sx, sy] = seatXY(MY.r, MY.c); if (x > 112 && x < 166 && y > sy - 30 && y < sy + 4) { wlGo(m, 104, sy, () => sitMine(m)); return true; } return false; };
  BIH.from = () => { RIDE.t = -1; RIDE.ev = null; RIDE.done = false; RIDE.me = null; return null; };

  /* ---------- THE GRAVEYARD (9 Dec, his call: a new map the midnight bus takes you to; "then continue the next batch") ----------
     The bus lets you off on the road. A gate, rows of old graves, bare trees, fog. In the middle: a fresh open grave, and the stone has your name.
     The Gravedigger's hut is at the end of the right-hand path (its door is Part 3). The bus waits on the road: get back on to go home.
     Art: tools/make_grave.py (ground assets/next/grave.png; every standing thing is a piece of assets/next/graveparts.png, so you walk behind and in front). */
  const GV = {meta: null, cv: {}, road: [547, 643], gate: [311, 551], hut: [572, 98], pit: [325, 298], bus: 236, things: null, found: false};
  try { GV.found = localStorage.getItem('m2_yn_grave') === '1'; } catch (e) {}
  function gpart(k) { if (GV.cv[k]) return GV.cv[k]; const im = IMG['nx/graveparts'], q = GV.meta && GV.meta[k]; if (!im || !q) return null; const c = mk(q.w, q.h); c.getContext('2d').drawImage(im, q.sx, 0, q.w, q.h, 0, 0, q.w, q.h); return GV.cv[k] = c; }
  /* everything that stands in the graveyard: [piece, left x, foot y, the solid strip under it or null, flat?] */
  function gvThings() { if (GV.things) return GV.things; const M = GV.meta; if (!M) return []; const T = [], W = k => M[k].w, add = (k, cx, foot, half, deep, flat) => T.push({k, x: Math.round(cx - W(k) / 2), foot, solid: half ? [Math.round(cx - half), foot - (deep || 5), Math.round(cx + half), foot] : null, flat});
    const KIND = ['round', 'cross', 'tall', 'broken', 'slab', 'wood', 'urn'];
    (M._plots || []).forEach(([x, y, w, h], i) => { if (x > 500 && y < 110) return; add(KIND[(i * 5 + 2) % 7], x + w / 2, y + 4, 8); });   // a stone at the head of each plot (the two under the hut are skipped)
    for (const [k, cx, foot] of [['tree1', 40, 330], ['tree2', 655, 330], ['tree2', 190, 250], ['tree1', 500, 140], ['tree1', 310, 62], ['tree1', 640, 522], ['tree2', 30, 536], ['tree2', 250, 522]]) add(k, cx, foot, 5, 6);
    add('angel', 46, 94, 9, 7); add('hut', GV.hut[0] + W('hut') / 2, GV.hut[1], W('hut') / 2 - 3, 34);
    T.push({k: 'gate', x: GV.gate[0], foot: GV.gate[1], solid: null});
    for (let x = GV.gate[0] - 41; x > -42; x -= 41) T.push({k: 'fence', x, foot: GV.gate[1], solid: null});
    for (let x = GV.gate[0] + W('gate') - 1; x < 683; x += 41) T.push({k: 'fence', x, foot: GV.gate[1], solid: null});
    T.push({k: 'pit', x: GV.pit[0], foot: GV.pit[1] + M.pit.h, solid: [GV.pit[0] + 3, GV.pit[1] + 4, GV.pit[0] + M.pit.w - 3, GV.pit[1] + M.pit.h - 2], ground: true});   // your grave: a hole in the ground, under everyone's feet
    add('mound', GV.pit[0] - 24, GV.pit[1] + 38, 15, 8); add('round', GV.pit[0] + M.pit.w / 2, GV.pit[1] - 2, 8);
    return GV.things = T; }
  function gvPlate() { if (GV.plate) return GV.plate; const nm = String(EN.named ? 'POSTMAN' : typeof myName === 'string' && myName ? myName : 'YOU').toUpperCase().replace(/[^A-Z0-9 ]/g, '').slice(0, 9) || 'YOU', w = nm.length * 4 + 5, c = mk(w, 11), g = c.getContext('2d');
    g.fillStyle = '#1a1430'; g.fillRect(0, 0, w, 11); g.fillStyle = '#8d9390'; g.fillRect(1, 1, w - 2, 9); g.fillStyle = '#b4bab6'; g.fillRect(1, 1, w - 2, 1); g.fillStyle = '#6c7370'; g.fillRect(1, 9, w - 2, 1); g.fillStyle = '#2b2f3a'; pxText(g, nm, 3, 3); return GV.plate = c; }
  function gvBus() { const b = busCv(); return b ? {b, x: GV.bus, y: GV.road[1] - 14 - b.height, base: GV.road[1] - 14, door: [GV.bus + 105, GV.road[1] - 9]} : null; }
  function graveMask() { const g = IMG['hall/grave']; if (!g || !GV.meta) return; GV.things = null; const bl = [[0, GV.gate[1] - 7, GV.gate[0] + 12, GV.gate[1]], [GV.gate[0] + 47, GV.gate[1] - 7, 683, GV.gate[1]]];   // the fence: the gate's gap is the only way in
    for (const q of gvThings()) if (q.solid) bl.push(q.solid);
    const B = gvBus(); if (B) bl.push([B.x + 3, B.base - 24, B.x + B.b.width - 3, B.base + 1]);
    IMG['hallw/grave'] = maskCanvas(g.width, g.height, [[6, 12, 677, 662]], bl); GVH.g = null; GV.masked = !!B; }
  function graveObjs(m, dt, t) { const out = [];
    for (const q of gvThings()) { const im = gpart(q.k); if (im) out.push({img: im, x: q.x, y: q.foot - im.height, base: q.ground ? -1e6 : q.foot, flat: !!q.ground || q.k === 'fence' || q.k === 'gate'}); }
    { const p = gvPlate(), M = GV.meta; if (M) out.push({img: p, x: Math.round(GV.pit[0] + M.pit.w / 2 - p.width / 2), y: GV.pit[1] + M.pit.h + 2, base: -1e6 + 1, flat: true}); }   // the name, on a slab at the grave's foot
    const B = gvBus(); if (B) { out.push({img: B.b, x: B.x, y: B.y, base: B.base, alpha: .9}); if (!GV.masked) graveMask(); }
    if (typeof GLOWS !== 'undefined') { const G = [{x: GV.hut[0] + 71, y: GV.hut[1] - 28, r: 16, col: '255,200,120', a: .3}, {x: GV.hut[0] + 49, y: GV.hut[1] - 30, r: 12, col: '255,190,110', a: .26}, {x: GV.pit[0] + 16, y: GV.pit[1] + 16, r: 44, col: '170,255,230', a: .3}, {x: GV.gate[0] + 5, y: GV.gate[1] - 30, r: 22, col: '255,200,130', a: .3}, {x: GV.gate[0] + 53, y: GV.gate[1] - 30, r: 22, col: '255,200,130', a: .3}, {x: 46, y: 70, r: 26, col: '190,210,255', a: .22}];
      if (B) for (const dx of [27, 43, 58, 73, 88]) G.push({x: B.x + dx, y: B.y + B.b.height - 35, r: 14, col: '150,255,225', a: .3});
      GLOWS.grave = G; }
    digObjs(out, m, t); endObjs(out, m, t, dt);
    /* you reach your grave: the ground gives a jolt, once */
    if (!GV.found && m && m.loc === GRAVE && Math.abs(m.x - (GV.pit[0] + 16)) < 34 && Math.abs(m.y - (GV.pit[1] + 30)) < 34) { GV.found = true; try { localStorage.setItem('m2_yn_grave', '1'); } catch (e) {} WL.shake = 1.1; try { sfx('omen'); } catch (e) {} }
    return out; }
  GVH.frame = (m, people, dt, t, H, img) => {
    view(img, m.x, m.y + (LAND ? 2 : 24), 190, {hi: true});
    if (WL.sel && WL.sel.loc === m.loc) { W3at(WL.sel.x, WL.sel.y); const q = Math.floor(t / 200) % 2; lx.strokeStyle = q ? '#ffd25e' : '#fff2a8'; lx.lineWidth = 1; lx.beginPath(); lx.ellipse(X(WL.sel.x) + .5, Y(WL.sel.y) + .5, 9 + q, 3 + q * .5, 0, 0, 7); lx.stroke(); }
    const hits = drawScene(people, null, img, graveObjs(m, dt, t)); fogDraw(t, .5); wlFx(dt, m.loc); drawPuffs(dt); wlCases(dt, m.loc);
    if (typeof plMarks === 'function') plMarks(t);
    return hits; };
  /* ---------- THE GRAVEDIGGER (9 Dec, his pick: the Gravedigger is the real killer and the end boss; my pitch: he "seems friendly and helps you find the graves, then the twist") ----------
     Part 3a: you knock, he comes out, all smiles, and sends you for what three of the dead were buried with (Lily's ribbon, the bride's ring, the miner's lamp).
     Their ghosts stand at their graves until you take it. Bring all three back. The twist, the choice and the fight are the next batch.
     Art: tools/make_digger.py (the cast's detective repainted, the cast's own size). The words are mine. */
  const lsG = k => { try { return localStorage.getItem(k) === '1'; } catch (e) { return false; } }, lsS = k => { try { localStorage.setItem(k, '1'); } catch (e) {} };
  const DG = {out: lsG('m2_yn_dig'), met: lsG('m2_yn_dig'), done: lsG('m2_yn_dug'), t0: 0, cv: {}};
  const KEEP = [{id: 'ynribbon', name: "LILY'S RIBBON", who: 'lily', plot: [143, 332, 56, 23], col: '255,170,200', say: 'Papa tied that for me. He carries the letters. He cries when he does.', ask: ["My ribbon isn't here. I lost it the night I ran.", 'I hid from the man in the long coat. All over town.', 'My light still walks there at night. Follow it.']}, {id: 'ynring', name: 'A WEDDING RING', who: 'bride', plot: [553, 265, 56, 21], col: '255,225,140', say: 'My grave was already dug. Before my note even came.', ask: ['They buried an empty box. I never came home.', 'Our boat went down on my wedding night.', 'My ring washed up on an island, out in the deep sea.']}, {id: 'ynlamp', name: "A MINER'S LAMP", who: 'miner', plot: [228, 93, 57, 24], col: '255,200,120', say: "Someone picks the names. It isn't the one who brings them.", ask: ['Nobody carried me out. My lamp stayed where I fell.', 'Deep in the mine. It still burns.']}];   // say (10 Dec): what its ghost tells you as you take it
  /* (10 Dec 2026, his note: the quest was "way too easy and simple ... the player has to go do some stuff around the town at night, then it leads back to going to the grave digger",
     and "let's get the deep seas involved") The graves are EMPTY now: each ghost tells you where its thing was lost (ask), you fetch it (nexterr.js: the town at night,
     an island in the deep sea, the mine), and it says its line (say) when you bring it back. Flags: m2_yn_e_<id> the errand is on, m2_yn_t_<id> its ghost has seen it. */
  const kOn = K => lsG('m2_yn_e_' + K.id), kTold = K => lsG('m2_yn_t_' + K.id);
  const keepN = () => KEEP.filter(K => has(K.id) && kTold(K)).length;
  /* (10 Dec 2026, his note: "we need to clear up the dialogue ... helping the gravedigger get the items from the dead peoples graves felt really random
     and pointless. we need to make the story a lot stronger and clearer") The story, said plainly, one step at a time:
       the note = a WARNING from the Postman (a ghost chained to carry the Gravedigger's death notes);
       the Gravedigger (all smiles) blames the Postman and gives the three keepsakes A REASON: they "open the crypt" where he hides;
       each ghost says one line as you take its keepsake, and each line points away from the Postman;
       the hand-in is the twist, and why he asked: it was a TEST of whether you would do as you are told. He wants you as his next postman.
     The words are mine. */
  const DIG_FIRST = ["A living one! You got a note, didn't you. 'You're next.'", "That's the Postman's doing. The ghost in the long coat.", 'Everyone he hands a note to ends up in my ground. That open grave is yours.', 'I can stop him. He hides in the crypt under my hut. But its door only opens for the dead.', 'Three he took lie here. Lily, the bride, the miner. Each died holding something dear.', 'Ask them where it is. Bring me all three, and the crypt opens. Then we end him, and you live.'],
    DIG_AGAIN = ["Three keepsakes. Lily's, the bride's, the miner's.", 'Their graves glow. Ask the dead where they left them.'], DIG_DONE = ['All three. The town, the sea, the mine. All because a stranger asked you to.', "You do as you're told. You'll make a fine postman.", 'Oh, the notes? He only carries them.', 'I write them.'], DIG_WAIT = ['Patience. The dead have plenty.'];
  function digCv(dir) { if (DG.cv[dir]) return DG.cv[dir]; const im = IMG['nx/digger']; if (!im) return null; const c = mk(40, 40); c.getContext('2d').drawImage(im, GDIR[dir] * 40, 0, 40, 40, 0, 0, 40, 40); return DG.cv[dir] = c; }
  const digAt = () => { const d = hutDoor(); return [d[0], d[1] + 6]; };
  /* its own little talk (pirate.js hushes its own the moment you are not at sea): the game's caption line, a tap for the next one */
  const YT = {talk: null, cool: 0};
  function ynLine() { const T = YT.talk, l = T.L[T.i]; YT.who = typeof l === 'string' ? null : l[0]; try { sfx('pip'); } catch (e) {} sayLine(typeof l === 'string' ? l : l[1], {p: 'postman', d: 'digger'}[YT.who] || YT.who || 'digger'); }
  function ynSay(L, end) { const m = WL.me; m.path = []; m.todo = null; m.walk = false; YT.talk = {L, i: 0, end}; ynLine(); }
  function ynNext() { const T = YT.talk; if (!T) return; if (sayTyping()) { sayFinish(); return; } if (++T.i < T.L.length) { ynLine(); return; } YT.talk = null; YT.who = null; YT.cool = performance.now() + 700; sayOff(); if (T.end) T.end(); }
  function digTalk() { if (typeof sayLine !== 'function' || YT.talk || performance.now() < YT.cool) return; const pqSay = ynSay, n = keepN();
    if (!DG.met) pqSay(DIG_FIRST, () => { DG.met = true; lsS('m2_yn_dig'); }, 'digger'); else if (n < 3) pqSay(DIG_AGAIN, null, 'digger');
    else if (!DG.done) pqSay(DIG_DONE, () => { DG.done = true; lsS('m2_yn_dug'); setTimeout(() => { if (WL.me.loc !== GRAVE) return; WL.shake = 1.8; try { sfx('punch'); } catch (e) {} try { sfx('omen'); } catch (e) {} setTimeout(() => { if (WL.me.loc === GRAVE) wlDoor(CRYPT); }, 550); }, 1100); }, 'digger'); }   // the twist: he goes for the shovel, and it finds the back of your head
  function digKnock() { if (DG.done) { try { sfx('door'); } catch (e) {} wlDoor(CRYPT); return; } if (DG.out) { digTalk(); return; } try { sfx('knock'); } catch (e) {} if (!GV.found || DG.busy) return; DG.busy = true;
    setTimeout(() => { try { sfx('door'); } catch (e) {} DG.out = true; DG.t0 = performance.now(); setTimeout(() => { DG.busy = false; if (WL.me.loc === GRAVE) digTalk(); }, 650); }, 800); }
  /* the three keepsakes: 16 px quest badges, drawn here */
  function keepIcon(id) { GV.ic = GV.ic || {}; if (GV.ic[id]) return GV.ic[id]; const c = mk(16, 16), g = c.getContext('2d'), put = (rows, col, ox, oy) => rows.forEach((r, y) => [...r].forEach((ch, x) => { if (col[ch]) { g.fillStyle = col[ch]; g.fillRect(ox + x, oy + y, 1, 1); } }));
    if (id === 'ynribbon') put(['.nn......nn.', 'nPpn....npPn', 'nPppn..nppPn', 'nPpppnnpppPn', '.npppnddnppn', '.npppnddnppn', 'nPpppnnpppPn', 'nPppn..nppPn', 'nPpn.nn.npPn', '.nn.nppn.nn.', '...nppnppn..', '...npn.npn..', '....n...n...'], {n: '#1a1430', P: '#ffc4dc', p: '#f08ab4', d: '#c05a8a'}, 2, 1);
    else if (id === 'ynring') put(['....nnnn....', '...nWCCcn...', '...nCCccn...', '..nnnccnnn..', '.nGGnnnnGGn.', 'nGgn....ngGn', 'nGn......nGn', 'nGn......nGn', 'nGn......nGn', 'nGgn....ngGn', '.nGGnnnnGGn.', '..nnGGGGnn..', '....nnnn....'], {n: '#1a1430', W: '#ffffff', C: '#9be8ff', c: '#4aa8d8', G: '#ffd76a', g: '#b8842a'}, 2, 1);
    else g.drawImage(lantern(0), 3, 1);
    return GV.ic[id] = c; }
  function keepTake(K) { if (YT.talk || performance.now() < YT.cool) return;
    if (has(K.id)) { if (kTold(K)) return; lsS('m2_yn_t_' + K.id); try { sfx('rare'); } catch (e) {} GV.tell = K.who; ynSay([[K.who, K.say]], () => { GV.tell = null; }); return; }
    const on = kOn(K); lsS('m2_yn_e_' + K.id); GV.tell = K.who; ynSay((on ? K.ask.slice(-1) : K.ask).map(l => [K.who, l]), () => { GV.tell = null; }); }
  /* nexterr.js hands a keepsake over where it was lost */
  function keepGot(id) { const K = KEEP.find(k => k.id === id); if (!K || has(id)) return; questItemGive(id); try { sfx('rare'); } catch (e) {} if (window.itemGot) itemGot(K.name, keepIcon(id), K.col, () => {}); }
  window.NX.keepGot = keepGot; window.NX.keepIcon = keepIcon; window.NX.keeps = KEEP;
  function digObjs(out, m, t) { const G = (typeof GLOWS !== 'undefined' && GLOWS.grave) || [];
    if (DG.out && !DG.done) { const [x, y] = digAt(), dx = m.x - x, dy = m.y - y, dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'front' : 'back', cv = digCv(dir), al = DG.t0 ? Math.min(1, (performance.now() - DG.t0) / 400) : 1;
      if (cv) out.push({img: cv, x: x - 20, y: y - 39, base: y, alpha: al}); }
    if (DG.met) for (const K of KEEP) { if (kTold(K) && YT.who !== K.who && GV.tell !== K.who) continue;   /* (it stays while it speaks) */ const [px, py, pw, ph] = K.plot, cv = ghost(K.who, 'front'), gx = px + pw - 6, gy = py + ph - 2;
      if (cv) out.push({img: cv, x: gx - 20, y: gy - 39, base: gy, alpha: .5 + .08 * Math.sin(t * .003 + px), flat: true});
      const Q = T3(); if (Q) Q.light(px + pw / 2, py + 4, 12, 36, 4, .55 + .1 * Math.sin(t * .003 + px)); else G.push({x: px + pw / 2, y: py + 4, r: 30, col: '170,255,230', a: .3}); } }
  /* ---------- THE CRYPT (9 Dec, his pick: "Build the crypt") under the graveyard: the twist, the Postman's side of it, and the choice ----------
     His calls: the Postman "really was doing bad stuff but it was not his fault", then a TIMED choice of two (help him take the Gravedigger down, or kill him),
     final, one ending per account. The pick is kept in localStorage for now (m2_yn_pick): it goes on the account with the fight and the rewards.
     (10 Dec 2026, his notes) "making the decision should be 1 on 1 with the Postman, not with both of them there. and make the decision screen way
     cooler and cinematic", and the story clearer. So now:
       you wake ALONE with the Postman. He says it plainly: the note was a warning, the Gravedigger writes the names, he wants you as his next postman,
       and what the two ways out are. Then THE CHOICE (crCine): the room goes dark, one light on the Postman, one on you; two round emblems, each with
       its two words (FREE HIM / TAKE HIS COAT); a heartbeat that quickens, the red edges closing in, and the clock itself is the Gravedigger: his
       shape coming down the stairs behind you, a step at a time, boots and shovel louder each step. The buttons and the stick are put away for it.
       Too slow: the Postman begs you to choose and the steps go on from over half way. Only AFTER the pick does the Gravedigger walk in, and say why
       he turns on you either way. The words are mine. */
  const CR = {won: lsG('m2_yn_won'), s: 9, t: 0, left: 0, max: 10, p0: 0, ck: 0, fl: 0, fk: '', step: -1, pick: (() => { try { return localStorage.getItem('m2_yn_pick') || ''; } catch (e) { return ''; } })(), a: 0};
  const P_AT = [119, 93], D_END = [158, 146], EMB = {help: [79, 128], kill: [159, 128]};
  const CR_1 = [['p', "You're awake. Listen. We don't have long."], ['p', 'My note was never a threat. It was a warning. I was telling you to run.'], ['p', 'The Gravedigger picks who dies. He writes the names. I am chained to carry them.'], ['p', 'He took my Lily to make me. Thirty years I have walked for him.'], ['p', 'Now I am worn out. He wants a new postman, and he picked you.'], ['p', 'His deal: finish me and wear my coat. You live, and carry his notes forever.'], ['p', 'Or break my chain. Then I am free, and we fight him together.'], ['p', 'He is on the stairs. Choose.']],
    CR_SLOW = [['p', 'He is nearly here. Choose. Now!']], CR_HELP = [['p', 'Thirty years. Thank you.']], CR_KILL = [['p', "It's all right. I'm tired. Tell Lily I came."]],
    CR_HELP_D = [['d', 'You broke my postman.'], ['d', "Then I'll bury the pair of you."]], CR_KILL_D = [['d', 'Good. You do as you are told.'], ['d', 'One thing I left out. My postman has to be dead first.']];
  function cryptMask() { const g = IMG['hall/crypt']; if (!g) return; IMG['hallw/crypt'] = maskCanvas(g.width, g.height, [[48, 88, 190, 207], [103, 205, 135, 252]], [[P_AT[0] - 9, 86, P_AT[0] + 9, 97]]); CRH.g = null; }
  const crProg = () => clamp(CR.p0 + (1 - CR.p0) * (1 - CR.left / CR.max), 0, 1);   // how far down the stairs he is: 0 to 1
  /* the buttons and the stick step aside for the choice (a class on the phone; the quarter-second tick above takes it off again whatever happens) */
  function crHud(on) { on = !!on; if (CR.hud === on) return; CR.hud = on; const ph = document.getElementById('phone'); if (!ph) return;
    if (!CR.css) { CR.css = 1; const st = document.createElement('style'); st.textContent = CINE_HIDE.split(',').map(q => '#phone.ynCine ' + q.trim()).join(',') + '{opacity:0!important;pointer-events:none!important;transition:opacity .35s}'; document.head.appendChild(st); }
    ph.classList.toggle('ynCine', on); }
  const CINE_HIDE = '#joy, #chatBtn, #boardBtn, #pqBtn, #invSideBtn, #menuBtn, #top, #townToast, #hallBar .lchip';
  function crAsk(n, p0) { CR.s = 2; CR.max = n || 10; CR.left = CR.max; CR.p0 = p0 || 0; CR.step = -1; CR.t = 0; }
  function crPick(k) { if (CR.s !== 2 || CR.ck < .95 || CR.t < .9) return;   // (not on the tap that put the last line away)
    CR.s = 3; CR.t = 0; CR.pick = k; CR.fl = 1; CR.fk = k; try { localStorage.setItem('m2_yn_pick', k); } catch (e) {} ynSrv('ynPick', {k}).then(r => { if (r && r.p && r.p !== CR.pick) { CR.pick = r.p; try { localStorage.setItem('m2_yn_pick', r.p); } catch (e) {} } }); WL.shake = k === 'help' ? .9 : .6;
    if (k === 'help') { try { sfx('knock'); sfx('rare'); } catch (e) {} } else { nsPlay('spook', .8); try { sfx('omen'); } catch (e) {} }
    setTimeout(() => { if (WL.me.loc === CRYPT && CR.s === 3) ynSay(k === 'help' ? CR_HELP : CR_KILL, () => { CR.s = 4; CR.t = 0; try { sfx('door'); } catch (e) {} }); }, 750); }
  /* the two emblems: the game's own round button, at the game's own pixel size, with icons.js's open hand and skull */
  const EMB_ICON = {help: ['..K.K.K...', '.KPKPKPK..', '.KPKPKPK..', '.KPKPKPKK.', '.KPPPPPKPK', '.KPPPPPPPK', '.KPPPPPPpK', '.KPPPPPppK', '..KPPPppK.', '...KKKKK..'], kill: ['..KKKKKK..', '.KWWWWWSK.', 'KWWWWWWWSK', 'KWKKWWKKSK', 'KWKKWWKKSK', 'KWWWKKWSSK', '.KSWWWSSK.', '..KWKKSK..', '..KKKKKK..', '..........']},
    EMB_PAL = {K: '#1a1430', W: '#ffffff', P: '#f6dfae', p: '#e9c88a', S: '#b8c2d4'}, EMB_TXT = {help: ['FREE HIM', 'FIGHT TOGETHER'], kill: ['TAKE HIS COAT', 'BE THE POSTMAN']}, EMB_COL = {help: '150,230,255', kill: '255,60,70'};
  function embCv(k) { CR.em = CR.em || {}; if (CR.em[k]) return CR.em[k]; const c = mk(25, 25), g = c.getContext('2d');
    for (let y = 0; y < 25; y++) for (let x = 0; x < 25; x++) { const d = Math.hypot(x - 12, y - 12); if (d <= 12.4) { g.fillStyle = d > 10.4 ? '#ffffff' : d > 9.4 ? '#1a1430' : '#181425'; g.fillRect(x, y, 1, 1); } }
    EMB_ICON[k].forEach((r, y) => [...r].forEach((ch, x) => { if (EMB_PAL[ch]) { g.fillStyle = EMB_PAL[ch]; g.fillRect(8 + x - (k === 'help' ? 0 : 0), 7 + y + (k === 'kill' ? 1 : 0), 1, 1); } })); return CR.em[k] = c; }
  /* THE CHOICE, drawn over the whole crypt (one layer, after everything): k = how far in it is (0 to 1) */
  function crCine(t) { const k = CR.ck, W = lx.canvas.width, Hh = lx.canvas.height, Wv = Math.min(W, cam.lw);
    if (k > 0) { const pr = CR.s === 2 ? crProg() : 1, per = 1.05 - .55 * pr, ph = (t / 1000 / per) % 1, beat = ph < .12 ? 1 - ph / .12 * .4 : ph < .3 && ph > .18 ? .7 : Math.max(0, .5 - ph), m = WL.me;
      const D = CR.dk || (CR.dk = mk(1, 1)); if (D.width !== W || D.height !== Hh) { D.width = W; D.height = Hh; } const g = D.getContext('2d');
      g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, W, Hh); g.fillStyle = `rgba(4,3,14,${.88 * k})`; g.fillRect(0, 0, W, Hh); g.globalCompositeOperation = 'destination-out';
      const hole = (wx, wy, r, a, up) => { const [x, y] = P3(wx, wy, up), gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(0,0,0,${a})`); gr.addColorStop(.55, `rgba(0,0,0,${a * .6})`); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); };
      hole(P_AT[0], P_AT[1], 46, .96, 14); hole(m.x, m.y, 26, .75, 12); hole(EMB.help[0], EMB.help[1], 30, .7); hole(EMB.kill[0], EMB.kill[1], 30, .7); hole(119, 236, 26, .3 + .45 * pr);
      lx.drawImage(D, 0, 0);
      const glow = (wx, wy, r, col, a, up) => { if (a <= 0) return; const [x, y] = P3(wx, wy, up), gr = lx.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(${col},${a})`); gr.addColorStop(1, `rgba(${col},0)`); lx.fillStyle = gr; lx.fillRect(x - r, y - r, r * 2, r * 2); };
      lx.globalCompositeOperation = 'lighter';
      glow(P_AT[0], P_AT[1], 40, '170,255,225', .16 * k, 16); glow(EMB.help[0], EMB.help[1], 36, EMB_COL.help, (.2 + .22 * beat) * k); glow(EMB.kill[0], EMB.kill[1], 36, EMB_COL.kill, (.2 + .22 * beat) * k); glow(119, 232, 34, '255,40,50', (.08 + .4 * pr) * (.55 + .45 * beat) * k);
      lx.globalCompositeOperation = 'source-over';
      /* the red closing in from both sides, harder with every beat as he gets near */
      { const a = (.12 + .5 * pr) * (.5 + .5 * beat) * k, wE = 30; for (const sd of [0, 1]) { const gr = lx.createLinearGradient(sd ? Wv : 0, 0, sd ? Wv - wE : wE, 0); gr.addColorStop(0, `rgba(170,10,24,${a})`); gr.addColorStop(1, 'rgba(170,10,24,0)'); lx.fillStyle = gr; lx.fillRect(sd ? Wv - wE : 0, 0, wE, Hh); } }
      lx.globalAlpha = k;
      for (const id of ['help', 'kill']) { const [ex, ey] = EMB[id], e = embCv(id), up = beat > .8 ? 1 : 0, T = EMB_TXT[id], q = P3(ex, ey), y = q[1], hw = Math.max(T[0].length, T[1].length) * 2 + 4, x = in3() ? clamp(q[0], hw, Wv - hw) : q[0];   // (3D: the words never run off the side)
        lx.drawImage(e, x - 12, y - 12 - up);
        lx.fillStyle = '#1a1430'; pxText(lx, T[0], x - T[0].length * 2 + 1, y + 18); lx.fillStyle = '#ffffff'; pxText(lx, T[0], x - T[0].length * 2, y + 17);
        lx.fillStyle = `rgb(${EMB_COL[id]})`; pxText(lx, T[1], x - T[1].length * 2, y + 26); }
      lx.globalAlpha = 1; }
    if (CR.fl > 0) { lx.fillStyle = `rgba(${CR.fk === 'help' ? '200,245,255' : '255,40,50'},${Math.min(.92, CR.fl * 1.2)})`; lx.fillRect(0, 0, W, Hh); } }
  /* the fight is gravedig.js's (window.digBoss): it draws him and the Postman while it runs (window.DGB.on) and calls back when he is beaten */
  const crFighting = () => !!(window.DGB && DGB.on);
  function crFight() { if (CR.won || crFighting() || typeof window.digBoss !== 'function') return; ynSrv('ynStart'); window.digBoss(CR.pick, won => { if (won) { CR.won = true; lsS('m2_yn_won'); if (ynLive()) ynSrv('ynWin').then(r => { EN.pay = r && r.got ? r.coins | 0 : 0; }); else EN.pay = YN_COINS; endGo(CR.pick); } }); }   // (10 Dec) the win is the account's, and the ending follows
  CRH.from = () => { CR.t = 0; CR.a = 0; CR.ck = 0; CR.fl = 0; CR.s = CR.pick ? 9 : 0; return null; };
  CRH.objs = (t, dt) => { const out = [], m = WL.me, bob = w => YT.who === w && Math.floor(t / 260) % 2 ? 1 : 0; dt = dt || 0; CR.t += dt;
    if (m.loc !== CRYPT) return out;
    if (crFighting()) return out;
    if (CR.s === 9 && CR.pick && !CR.won && CR.t > 1.2) crFight();   // you came back down (or lost): he is waiting
    if (CR.s === 0 && CR.t > 1.5) { CR.s = 1; ynSay(CR_1, () => crAsk(10, 0)); }                              // alone with the Postman: he tells it, then the choice
    if (CR.s === 2) { CR.left -= dt; const st = Math.floor(crProg() * 8); if (st !== CR.step) { CR.step = st; if (st > 0) WL.shake = Math.max(WL.shake || 0, .22 + st * .05); }   // every step of his shakes the room a little more
      if (CR.left <= 0) { CR.s = 6; WL.shake = .8; ynSay(CR_SLOW, () => crAsk(7, .6)); } }
    if (CR.s === 4 && CR.t > 1.9) { CR.s = 5; ynSay(CR.pick === 'help' ? CR_HELP_D : CR_KILL_D, () => { CR.s = 9; CR.t = 0; crFight(); }); }   // only now does he walk in, and say why he turns on you either way
    CR.ck = clamp(CR.ck + (CR.s === 2 ? dt / .7 : -dt / .45), 0, 1); CR.fl = Math.max(0, CR.fl - dt * 1.5);
    if (YT.who) m.dir = YT.who === 'p' ? 'back' : 'right'; else if (CR.s === 2) m.dir = 'back';
    /* the Postman on his chain (gone once you have put him out) */
    const gone = (CR.pick === 'kill' && CR.s !== 3) || CR.won; CR.pa = clamp((CR.pa ?? .66) + (gone ? -dt : dt), 0, .66); const pim = IMG['nx/postman'];
    if (pim && CR.pa > 0) out.push({img: pim, x: P_AT[0] - 15, y: P_AT[1] - 31 - bob('p'), base: P_AT[1], alpha: CR.pa + .05 * Math.sin(t * .003)});
    /* the Gravedigger. During the choice: his shape on the stairs behind you, a step lower each time. After it: he walks in and round to your side */
    if ((CR.s === 2 || CR.s === 6 || CR.s === 3) && !CR.won) { const pr = CR.s === 2 ? crProg() : 1, sy = 262 - Math.floor(pr * 8) * 2.75, cv = digCv('back'); if (cv) out.push({img: cv, x: 119 - 20, y: Math.round(sy) - 39, base: sy, alpha: clamp(.2 + pr, 0, 1)}); }
    const seen = (CR.s === 4 || CR.s === 5 || (CR.s === 9 && CR.pick)) && !CR.won; if (seen) { const k = CR.s === 4 ? clamp(CR.t / 1.8, 0, 1) : 1, a = [119, 240], b = [150, 200], c = D_END, q = k < .5 ? k * 2 : (k - .5) * 2, f = k < .5 ? a : b, g = k < .5 ? b : c, x = f[0] + (g[0] - f[0]) * q, y = f[1] + (g[1] - f[1]) * q, cv = digCv(k < 1 ? 'back' : 'left');
      if (cv) out.push({img: cv, x: Math.round(x) - 20, y: Math.round(y) - 39 - bob('d'), base: y, alpha: 1}); }
    if (CR.ck > 0 || CR.fl > 0) out.push({img: CR.px || (CR.px = mk(1, 1)), x: -99, y: -99, base: 1e9, flat: true, after() { crCine(t); }});
    return out; };
  CRH.joy = (m, J) => { if (CR.s < 9 || YT.talk) return true; if (crFighting()) return false; if (J.y > .5 && m.y > (is3() ? 213 : 242)) { wlDoor(GRAVE); return true; } return false; };
  CRH.tap = (e, m, x, y) => { if (YT.talk) { ynNext(); return true; }
    if (CR.s === 2) { for (const k of ['help', 'kill']) { const [ex, ey] = EMB[k]; if (Math.abs(x - ex) < 32 && y > ey - 22 && y < ey + 36) { crPick(k); break; } } return true; }
    if (CR.s < 9) return true; if (y > (is3() ? 206 : 236) && x > 96 && x < 142) { wlGo(m, 119, is3() ? 215 : 246, () => wlDoor(GRAVE)); return true; } return false; };
  { const f = GVH.from; GVH.from = was => was === CRYPT ? [hutDoor()[0] + 20, hutDoor()[1] + 10, 'front'] : f ? f(was) : null; }
  const gvHome = () => { WL.me.seat = null; wlDoor(STOP); };
  const hutDoor = () => [GV.hut[0] + 26, GV.hut[1] + 4];
  GVH.joy = (m, J) => { if (YT.talk) return true; const B = gvBus(); if (B && J.y < -.5 && Math.abs(m.x - B.door[0]) < 12 && Math.abs(m.y - B.door[1]) < 8) gvHome(); return true; };   // walk up into the bus door: home
  GVH.tap = (e, m, x, y) => { const B = gvBus();
    if (B && x > B.x && x < B.x + B.b.width && y > B.y && y < B.base + 6) { wlGo(m, B.door[0], B.door[1], () => { m.dir = 'back'; gvHome(); }); return true; }
    if (YT.talk) { ynNext(); return true; }   // he is talking: a tap is the next line (no Next button, his rule)
    if (x > GV.hut[0] && x < GV.hut[0] + 104 && y > GV.hut[1] - 96 && y < GV.hut[1] + 14) { const d = hutDoor(); wlGo(m, d[0] + 20, d[1] + 10, () => { m.dir = 'left'; digKnock(); }); return true; }   // the Gravedigger's door, or the man himself
    for (const K of KEEP) { const [px, py, pw, ph] = K.plot; if (DG.met && !kTold(K) && x > px - 8 && x < px + pw + 8 && y > py - 30 && y < py + ph + 8) { wlGo(m, px + pw / 2, py + ph + 8, () => { m.dir = 'back'; keepTake(K); }); return true; } }
    wlGo(m, x, y + 6); holdWalk(e, scenes.town, (x, y) => { const m = WL.me; if (m.loc === GRAVE && !m.ko) wlGo(m, x, y + 6); });
    return true; };
  /* ---------- THE TWO ENDINGS (10 Dec 2026, his ask: "build the two endings and the rewards") ----------
     The Gravedigger falls under the ground (gravedig.js says so once). The screen fades and you are back up in the Graveyard, and the ending you chose plays:
       YOU FREED HIM   by Lily's grave. The Postman, off his chain, and Lily at last. He says it is over and what he leaves you, hands you one last
                       letter, and the two of them rise and go, the bride and the miner with them, as a first warm light comes over the graves.
       YOU TOOK HIS COAT   at your own open grave. Lily finds you in her father's coat and works out why. The notes are yours now. She goes; the ground
                       jolts and the name on your grave is not yours any more: POSTMAN. The red closes in.
     Letterbox bars, the buttons put away (the same class as the choice), taps only turn the lines. The words are mine.
     ON THE ACCOUNT (functions/yn.js; never in the lab): ynPick as you choose (final), ynStart as the fight begins, ynWin as he falls: the server keeps
     the pick and the win, refuses a win that came too fast, and pays the coins once. The wallet brings both back on any phone (walletApply below).
     Whether you have SEEN the ending is this phone's own (m2_yn_end): win and close the game, and it plays the next time you stand in the Graveyard. */
  const YN_COINS = 10000;   // (the lab's card only: the real number is functions/yn.js COINS)
  const ynLive = () => !(typeof isLab === 'function' && isLab()) && typeof srv === 'function', ynSrv = (op, d) => ynLive() ? Promise.resolve(srv(op, d || {})).catch(() => null) : Promise.resolve(null);
  const EN = {k: '', s: 0, t: 0, a: 0, w: 0, rdy: false, pay: 0, done: lsG('m2_yn_end')}; EN.named = EN.done && CR.pick === 'kill';
  const EN_AT = {help: {me: [172, 386], p: [150, 358], lily: [193, 353]}, kill: {me: [374, 366], lily: [298, 370]}};
  const EN_HELP = [['p', 'It is over. His book burned with him. No more names.'], ['lily', 'Papa?'], ['p', 'Lily. I came. I am sorry I am so late.'], ['lily', "You're not late. I waited."], ['p', 'You gave me that. So what I have is yours.'], ['p', 'One last letter. This one is for you.']],
    EN_KILL = [['lily', "That's Papa's coat."], ['lily', 'Where is Papa?'], ['lily', '...Oh.'], ['lily', 'Then the notes are yours now. Somebody always has to carry them.'], ['lily', "The bus comes at midnight. Don't be late. He never was."]];
  function endGo(k) { EN.k = k || CR.pick || 'help'; EN.s = 1; EN.t = 0; EN.a = 0; EN.w = 0; EN.rdy = false;
    setTimeout(() => { try { if (window.DGB && DGB.on && DGB.stop) DGB.stop(); } catch (e) {} const go = () => { if (WL.fading) { setTimeout(go, 150); return; } wlDoor(GRAVE); }; go(); }, 900); }
  function endIcon(k) { EN.ic = EN.ic || {}; if (EN.ic[k]) return EN.ic[k]; if (k === 'coin' && window.coinArt) return EN.ic[k] = coinArt(32); const c = mk(16, 16), g = c.getContext('2d'), P = {n: '#1a1430', W: '#ffffff', w: '#d9deea', r: '#c8324a', G: '#ffd76a', g: '#b8842a', Y: '#fff0a8'};
    const R = k === 'letter' ? ['................', '................', '.nnnnnnnnnnnnnn.', '.nWWWWWWWWWWWWn.', '.nwWWWWWWWWWWwn.', '.nWwWWWWWWWWwWn.', '.nWWwWWrrWWwWWn.', '.nWWWwrrrrwWWWn.', '.nWWWWwrrwWWWWn.', '.nWWWwWwwWwWWWn.', '.nWWwWWWWWWwWWn.', '.nWwWWWWWWWWwWn.', '.nnnnnnnnnnnnnn.', '................', '................', '................']
      : ['................', '.....nnnnnn.....', '...nnGGGGGGnn...', '..nGGYYYYGGGGn..', '..nGYGGGGGGGgn..', '.nGYGGnnnGGGGgn.', '.nGYGnGGGGGGGgn.', '.nGYGnGGGGGGGgn.', '.nGYGnGGGGGGGgn.', '.nGGGnGGGGGGGgn.', '.nGGGGnnnGGGGgn.', '..nGGGGGGGGGgn..', '..nGGGGGGGgggn..', '...nngggggnn....', '.....nnnnnn.....', '................'];
    R.forEach((r, y) => [...r].forEach((ch, x) => { if (P[ch]) { g.fillStyle = P[ch]; g.fillRect(x, y, 1, 1); } })); return EN.ic[k] = c; }
  function endDone() { EN.s = 5; EN.t = 0; EN.done = true; lsS('m2_yn_end'); const pay = EN.pay | 0; EN.pay = 0;
    if (pay && window.itemGot) setTimeout(() => { try { itemGot(pay.toLocaleString('en-AU') + ' COINS', endIcon('coin'), '255,215,106'); } catch (e) {} }, 1500); }
  function endObjs(out, m, t, dt) { if (m.loc !== GRAVE || WL.fading) return;
    if (!EN.s) { if (!CR.won || EN.done || YT.talk) return; EN.k = CR.pick || 'help'; EN.s = 1; EN.t = 0; EN.a = 0; EN.w = 0; EN.rdy = false; }   // (won, but never saw the ending: it plays now)
    const A = EN_AT[EN.k], help = EN.k === 'help';
    if (!EN.rdy) { EN.rdy = true; m.x = A.me[0]; m.y = A.me[1]; m.path = []; m.todo = null; m.walk = false; }
    dt = dt || 0; EN.t += dt; EN.a = clamp(EN.a + (EN.s === 5 ? -dt / 1.2 : dt / 1.2), 0, 1); const T = EN.t;
    if (EN.s === 5 && T > 1.6) { EN.s = 0; EN.a = 0; EN.w = 0; return; }
    if (EN.s < 5) m.dir = help ? 'back' : 'left';
    if (EN.s === 1 && T > 1.8) { EN.s = 2; ynSay(help ? EN_HELP : EN_KILL, () => { EN.s = 3; EN.t = 0; }); }
    if (help) {
      if (EN.s === 3) { EN.s = 31; try { sfx('rare'); } catch (e) {} const nx = () => { EN.s = 4; EN.t = 0; try { sfx('rare'); } catch (e) {} }; if (window.itemGot) itemGot('THE LAST LETTER', endIcon('letter'), '255,235,190', nx); else nx(); }
      if (EN.s === 4) { EN.w = clamp((T - 3.4) / 1.4, 0, 1); if (T > 5) endDone(); }
      if (EN.s === 5) EN.w = clamp(1 - EN.t / 1.4, 0, 1);
      const up = EN.s === 4 ? T * T * 3.2 : 0, al = EN.s === 5 ? 0 : EN.s === 4 ? clamp(1 - T / 3.6, 0, 1) : clamp(T / 1.2 + (EN.s > 1 ? 1 : 0), 0, 1), pim = IMG['nx/postman'], bob = w => YT.who === w && Math.floor(t / 260) % 2 ? 1 : 0;
      if (al > 0) { if (pim) out.push({img: pim, x: A.p[0] - 15, y: Math.round(A.p[1] - 31 - up) - bob('p'), base: A.p[1], alpha: .8 * al});
        const lc = ghost('lily', 'front'); if (lc) out.push({img: lc, x: A.lily[0] - 20, y: Math.round(A.lily[1] - 39 - up * 1.15) - bob('lily'), base: A.lily[1], alpha: .7 * al, flat: true});
        if (EN.s >= 4) for (const K of KEEP) { if (K.who === 'lily') continue; const [px, py, pw, ph] = K.plot, cv = ghost(K.who, 'front'); if (cv) out.push({img: cv, x: px + pw - 26, y: Math.round(py + ph - 41 - up), base: py + ph - 2, alpha: .6 * al, flat: true}); }
        const Q = T3(); if (Q) { Q.light((A.p[0] + A.lily[0]) / 2, A.p[1], 16 + up, 56, 0, .5 * al);   // (3D: a real light, and the sparks that go up with them)
          if (EN.s === 4 && Math.random() < dt * 11) { const o = Math.random() < .3; Q.part((o ? KEEP[1 + (Math.random() * 2 | 0)].plot[0] + 30 : (A.p[0] + A.lily[0]) / 2) + (Math.random() - .5) * 44, A.p[1] + (Math.random() - .5) * 26, 6, {vy: 30 + Math.random() * 26, vx: (Math.random() - .5) * 8, vz: (Math.random() - .5) * 8, l: 3.4, f: 1.4, em: 1, s: Math.random() < .25 ? 2 : 1, c: [255, 245, 210]}); } }
        else if (typeof GLOWS !== 'undefined' && GLOWS.grave) GLOWS.grave.push({x: (A.p[0] + A.lily[0]) / 2, y: A.p[1] - 16 - up, r: 46, col: '255,235,190', a: .34 * al}); } }
    else {
      if (EN.s === 3 && T > 1.7) { EN.s = 4; EN.t = 0; WL.shake = 1.4; try { sfx('punch'); sfx('omen'); } catch (e) {} nsPlay('spook', .9); EN.named = true; GV.plate = null; }
      if (EN.s === 4) { EN.w = clamp((EN.t - 2.4) / 1.2, 0, 1); if (EN.t > 4) endDone(); }
      if (EN.s === 5) EN.w = clamp(1 - EN.t / 1.4, 0, 1);
      const al = EN.s >= 4 ? 0 : EN.s === 3 ? clamp(1 - T / 1.5, 0, 1) : clamp(T / 1.2 + (EN.s > 1 ? 1 : 0), 0, 1), lc = ghost('lily', 'front');
      if (lc && al > 0) out.push({img: lc, x: A.lily[0] - 20, y: A.lily[1] - 39 - (YT.who === 'lily' && Math.floor(t / 260) % 2 ? 1 : 0), base: A.lily[1], alpha: .7 * al, flat: true});
      const Q = T3(); if (Q) { if (EN.s === 4) Q.light(GV.pit[0] + 16, GV.pit[1] + 16, 10, 62, 2, 1.1 * clamp(EN.t / .6, 0, 1)); }
      else if (typeof GLOWS !== 'undefined' && GLOWS.grave && EN.s === 4) GLOWS.grave.push({x: GV.pit[0] + 16, y: GV.pit[1] + 16, r: 54, col: '255,50,60', a: .4 * clamp(EN.t / .6, 0, 1)}); }
    out.push({img: EN.px || (EN.px = mk(1, 1)), x: -99, y: -99, base: 1e9, flat: true, after() { endCine(t); }}); }
  /* over the whole screen: the bars, the light of each ending, the last fade */
  function endCine(t) { const W = cam.lw, Hh = cam.lh, a = EN.a, help = EN.k === 'help', T = EN.t, A = EN_AT[EN.k];
    if (help) { const k = EN.s === 4 ? clamp(T / 3.5, 0, 1) : EN.s === 5 ? 1 : 0; lx.globalCompositeOperation = 'lighter';
      const gr = lx.createLinearGradient(0, 0, 0, Hh); gr.addColorStop(0, `rgba(255,190,120,${(.05 + .3 * k) * a})`); gr.addColorStop(1, `rgba(255,150,110,${(.02 + .12 * k) * a})`); lx.fillStyle = gr; lx.fillRect(0, 0, W, Hh);
      lx.globalCompositeOperation = 'source-over';
      if (EN.s === 4 && !in3()) for (let i = 0; i < 30; i++) { const ph = (t * .00018 * (1 + (i % 5) * .22) + i * .137) % 1, [ax, ay] = P3((i % 3 === 0 ? KEEP[1 + (i % 2)].plot[0] + 30 : (A.p[0] + A.lily[0]) / 2) + Math.sin(i * 7.1 + t * .0011) * (14 + (i % 7) * 3), A.p[1], 8), x = Math.round(ax), y = Math.round(ay - ph * 130);
          lx.fillStyle = `rgba(255,245,210,${(1 - ph) * .9 * clamp(T / .8, 0, 1)})`; lx.fillRect(x, y, 1, i % 4 === 0 ? 2 : 1); } }
    else { lx.fillStyle = `rgba(10,0,8,${.3 * a})`; lx.fillRect(0, 0, W, Hh);
      if (EN.s === 4) { const k = clamp(T / 2.6, 0, 1), beat = .6 + .4 * Math.abs(Math.sin(t * .006)), wE = Math.round(20 + 50 * k); for (const sd of [0, 1]) { const gr = lx.createLinearGradient(sd ? W : 0, 0, sd ? W - wE : wE, 0); gr.addColorStop(0, `rgba(170,10,24,${(.25 + .6 * k) * beat})`); gr.addColorStop(1, 'rgba(170,10,24,0)'); lx.fillStyle = gr; lx.fillRect(sd ? W - wE : 0, 0, wE, Hh); } } }
    const bh = Math.round(18 * a); if (bh > 0) { lx.fillStyle = '#000'; lx.fillRect(0, 0, W, bh); lx.fillRect(0, Hh - bh, W, bh); }
    if (EN.w > 0) { lx.fillStyle = help ? `rgba(255,246,226,${EN.w})` : `rgba(0,0,0,${EN.w})`; lx.fillRect(0, 0, W, Hh); } }
  { const f = GVH.from; GVH.from = was => EN.s && EN.s < 5 ? [EN_AT[EN.k].me[0], EN_AT[EN.k].me[1], 'back'] : f ? f(was) : null; }
  { const j = GVH.joy, tp = GVH.tap; GVH.joy = (m, J) => EN.s && EN.s < 5 ? true : j(m, J); GVH.tap = (e, m, x, y) => { if (EN.s && EN.s < 5) { if (YT.talk) ynNext(); return true; } return tp(e, m, x, y); }; }
  /* the account's own pick and win, on any phone (never the lab's) */
  if (typeof walletApply === 'function') { const wa = walletApply; walletApply = function (w) { wa.apply(this, arguments); try { if (!ynLive()) return; const Y = w && w.yn; if (!Y) return;
        if (Y.p && CR.pick !== Y.p) { CR.pick = Y.p; try { localStorage.setItem('m2_yn_pick', Y.p); } catch (e) {} } if (Y.w && !CR.won) { CR.won = true; lsS('m2_yn_won'); } } catch (e) {} }; }
  { const fr = STH.from; STH.from = was => was === GRAVE ? [PAD_X, ROAD.y1 - 6, 'front'] : fr ? fr(was) : null; }

  /* ---------- the Quest button (pirate.js's): on land it speaks for this quest ---------- */
  const SEA_K = ['sea', 'amethyst', 'crabpit', 'deep', 'rotw', 'bldock', 'blpit'];
  /* WHICH QUEST THE BUTTON SPEAKS FOR: 'yn' (this one), 'pip' (the Glimmerkin hunt) or 'pq' (the pirate quest: pirate.js, untouched).
     (10 Dec) the ending seen: this quest has no more to say. (14 Dec, his friend's catch: he never fished the bottle up, yet at sea the panel read "Find who
     sent the bottle") pqReal is the pirate quest's REAL step: the other two borrow its panel with the step held at 1 (as(), below).
     (14 Dec, his words: "let's allow players to select which quest they want to be active in the quest button") the one picked in the Quest panel wins. Nothing
     picked: the pirate quest out at sea, but ("ring hunt wins") this one at sea too while the bride's ring is still out there; Pip's in Pip's own places; then this one; then Pip's.
     (18 Dec, his catch: "when doing the pip quest the quest button doesn't update") Pip's hunt was never on the button at all (his first rule for it was no tracker); now it is. */
  const pipS = () => (typeof QUEST !== 'undefined' ? QUEST.s | 0 : 0);
  const hqS = () => (window.HOARD ? HOARD.stage() : 0);
  const madS = () => { const w = typeof WALLET !== 'undefined' && WALLET.raw; return !w ? 0 : (w.mad | 0) === 12 && !w.madn ? 11 : w.mad | 0; };   /* (31 Dec: whoever finished the first, short ending stood at 12: they get the new one, from Ted on) */   // (29 Dec 2026) mad: the man on Parkville's beach who says it is not a lake (island/parkmad.js)
  const qLive = () => ({yn: stage() >= 1 && !EN.done, pq: typeof PQ !== 'undefined' && pqReal() >= 1, pip: pipS() >= 1 && pipS() < 7, hq: hqS() >= 1 && hqS() < 4, lake: madS() >= 1 && madS() < 14});   // (31 Dec 2026) lake: the lake in Parkville, from the moment you have talked to the man on the beach (LAKEQ below)   // (24 Dec) hq: the Gold Hoarder's crown (hoarder.js)
  let pipSoft = false, lakeSoft = false; const inPark = () => !!(window.PARKBUS && WL.me && WL.me.loc === PARKBUS.loc);
  function which() { const m = WL.me; if (!m) return ''; const A = qLive(), pk = qPick(), H0 = m.loc >= 100 ? hallOf(m.loc) : null; if (lakeSoft && A.lake && !(A.pq && H0 && SEA_K.includes(H0.k))) return 'lake'; if (pipSoft && A.pip && !(A.pq && H0 && SEA_K.includes(H0.k))) return 'pip'; if (pk && A[pk]) return pk;
    const L = m.loc, H = L >= 100 ? hallOf(L) : null;
    if (A.pq && H && SEA_K.includes(H.k)) { if (A.yn) try { const K = KEEP.find(k => k.id === 'ynring'); if (DG.met && K && kOn(K) && !has('ynring')) return 'yn'; } catch (e) {} return 'pq'; }
    if (A.hq && (L === MINE && MN.lv >= 13 || typeof CAMP !== 'undefined' && L === CAMP)) return 'hq';
    if (A.pip && (L === MINE || L === FOREST || L === HOLLOW || L === THRONE)) return 'pip';
    if (A.lake && inPark()) return 'lake';
    return A.yn ? 'yn' : A.hq ? 'hq' : A.pip ? 'pip' : A.pq ? 'pq' : A.lake ? 'lake' : ''; }
  if (typeof LABLOCAL !== 'undefined' && LABLOCAL) window.qPickLab = k => { pipSoft = lakeSoft = false; try { localStorage.setItem('m2_q_pick', k); } catch (e) {} };   // (labgo.js: a jump into a quest puts that quest on the button)
  const mine = () => { const w = which(); return w === 'yn' || w === 'pip' || w === 'hq' || w === 'lake' ? w : ''; };
  const qPick = () => { try { const v = localStorage.getItem('m2_q_pick'); return v === 'yn' || v === 'pq' || v === 'pip' || v === 'hq' || v === 'lake' ? v : ''; } catch (e) { return ''; } };
  let PQ_REAL = null; const pqReal = () => (PQ_REAL != null ? PQ_REAL : PQ.s | 0);
  if (typeof PQ_STEPS !== 'undefined') {
    const pile = new Image(); pile.src = av2('assets/creep/pile.png');
    PQ_ITEMS.ynnote = () => ({name: 'Note', cv: pile, view: () => window.DN && DN.note && DN.note()});
    PQ_ITEMS.yndiary = () => ({name: 'Diary page', cv: IMG['nx/diary'], view: () => diaryOpen()});
    PQ_STEPS.yn1 = {goal: () => night() ? 'Something left a trail in the dark' : 'The South is not the same after dark', items: () => [['ynnote']],
      at: {yn: () => { const L = WL.me.loc; return L === SOUTH ? (night() ? 'Something left a trail' : 'Nothing stirs here by day') : L === SHACK ? 'Somebody was living here' : null; }}};
    KEEP.forEach(K => { PQ_ITEMS[K.id] = () => ({name: K.name[0] + K.name.slice(1).toLowerCase(), cv: keepIcon(K.id)}); });
    PQ_STEPS.yn2 = {goal: () => !DG.met ? 'The diary speaks of a midnight bus' : keepN() < 3 ? 'The dead are missing something' : !DG.done ? 'The Gravedigger is waiting' : CR.won ? 'The air is clearer above' : CR.pick ? 'He will not let you leave' : 'Somebody is down here', items: () => [['ynnote'], ['yndiary'], ...KEEP.filter(K => has(K.id)).map(K => [K.id])],
      at: {yn: () => WL.me.loc === STOP ? (BUS.on && BUS.door ? 'The doors are open' : 'It only comes at midnight') : WL.me.loc === BUSIN ? (RIDE.t >= 0 ? null : 'One seat is yours') : WL.me.loc === CRYPT ? (CR.won ? null : CR.pick ? 'He will not let you leave' : CR.s === 2 ? null : 'Somebody is down here') : WL.me.loc === GRAVE ? (CR.won ? null : !GV.found ? 'One of these stones is new' : !DG.met ? 'A light is on in the hut' : keepN() < 3 ? (KEEP.some(K => !kOn(K)) ? 'Some of the graves are glowing' : KEEP.some(K => has(K.id) && !kTold(K)) ? 'A ghost would know this' : 'What they lost is still out there') : !DG.done ? 'The Gravedigger is waiting' : 'The crypt stands open') : DG.met && keepN() < 3 && window.YNE && YNE.hint ? YNE.hint() : null}};
    /* PIP'S HUNT (18 Dec): the steps of functions/quest.js. Hints, never directions (his rule) */
    const Q = QUEST, stones = () => ['moon', 'fang', 'hearth', 'ember'], left = () => stones().filter(k => !Q[k]).length;
    PQ_ITEMS.pipsnips = () => ({name: 'Moon Snips', cv: SNIPS_ICON}); PQ_ITEMS.pipmoss = () => ({name: 'Moonmoss', cv: MOSS_ICON}); PQ_ITEMS.pipmap = () => ({name: 'Torn map', cv: MAP_ICON, view: () => mapOpen()});
    PQ_ITEMS.pipbait = () => ({name: 'Glow Bait', cv: BAIT_ICON}); PQ_ITEMS.pipcrack = () => ({name: 'Cracked stone', cv: ksImg('hearth-cracked')});
    const at = (o, d) => ({pip: () => { const L = WL.me.loc; for (const [k, v] of o) if (L === k) { const x = v(); return x || null; } return d || null; }});
    PQ_STEPS.pip1 = {goal: 'Something is alive behind the broken rock', at: at([[MINE, () => (MN.lv === MR.pipLv && !MN.den ? 'Something moved behind the rock' : null)]])};
    PQ_STEPS.pip2 = {goal: 'Moonmoss grows where the trees forget to grow', items: () => [['pipsnips']], at: at([[FOREST, () => 'Something in here is glowing']])};
    PQ_STEPS.pip3 = {goal: 'Pip is still waiting in the dark', items: () => [['pipmoss']]};
    PQ_STEPS.pip4 = {goal: () => (Q.hc && !Q.hearth ? 'The cracked Keystone needs a hammer and an anvil' : left() === 4 ? 'Four Keystones fell where the torn map shows' : left() === 1 ? 'One Keystone is still lost' : `${left()} Keystones are still lost`),
      ticks: () => [['moon', 'Moon'], ['fang', 'Fang'], ['hearth', 'Hearth'], ['ember', 'Ember']].map(([k, n]) => [n + ' Keystone', !!Q[k]]),
      items: () => [['pipmap'], ...(Q.moon ? [] : [['pipbait']]), ...(Q.hc && !Q.hearth ? [['pipcrack']] : [])],
      at: at([[FOREST, () => (!Q.fang ? 'The fireflies are trying to show you something' : !Q.hc && !Q.hearth ? 'Something else fell in here' : null)], [LAKE, () => (!Q.moon ? 'Something sank out past the jetty' : null)],
        [SMITHY, () => (Q.hc && !Q.hearth ? 'He has mended worse than this' : null)], [MINE, () => (!Q.ember && MN.ember ? 'Something waits across the lava' : null)]])};
    PQ_STEPS.pip5 = {goal: 'The Keystones hum louder in the South', at: at([[SOUTH, () => 'The old boulders are humming back'], [HOLLOW, () => 'Four stones, one order']])};
    PQ_STEPS.pip6 = {goal: 'An old King is waiting behind his doors'};
    /* THE CROWN (24 Dec 2026): the Gold Hoarder's three pieces */
    const HB = () => (window.HOARD ? HOARD.bits() : 0), HP3 = [['hq1', 'crown1', 'Crown piece', 1], ['hq2', 'crown2', 'Crown piece', 2], ['hq3', 'crown3', 'Crown piece', 4]]; for (const [k, i, n] of HP3) PQ_ITEMS[k] = () => ({name: n, cv: IMG['mitem/' + i]}); PQ_ITEMS.hqcrown = () => ({name: 'The Crown', cv: IMG['mitem/crown']});
    const hat = o => ({hq: () => { const m = WL.me; if (m.loc === MINE && !MN.den && o[MN.lv]) return o[MN.lv]() || null; if (m.loc === SMITHY && o.smith) return o.smith(); return null; }});
    PQ_STEPS.hq1 = {goal: 'The Gold Hoarder\'s crown is in three pieces', ticks: () => [['The worm on level 17', 1], ['The cart on level 18', 2], ['The stone man on level 19', 4]].map(([l, b]) => [l, !!(HB() & b)]), items: () => HP3.filter(q => HB() & q[3]).map(q => [q[0]]),
      at: hat({17: () => HB() & 1 ? null : 'The worm has gold in its belly', 18: () => HB() & 2 ? null : 'Swing at the cart as it goes by', 19: () => HB() & 4 ? null : 'One stone man wears a crown'})};
    PQ_STEPS.hq2 = {goal: 'The Blacksmith can melt the crown whole', items: () => HP3.map(q => [q[0]]), at: hat({smith: () => 'Ask him to mend the crown'})};
    PQ_STEPS.hq3 = {goal: 'Bring the crown back to level 20', items: () => [['hqcrown']], at: hat({20: () => 'He is waiting by his chest'})};
    /* THE LAKE IN PARKVILLE (31 Dec 2026). Chris: "this lake thing, after you talk to the man, shouldn't show up as a quest update. It should just be, that's it, and you can find the hint or the note that you
       picked up or whatever it may be in the quest tab ... I want this to be a really secretive storyline for players to figure out". What you found lies in the quest items of the inventory (inv.js).
       THEN, after playing it (31 Dec): "I'm confused on how players understand what to do next ... We might have to bring back the quest hints or the quest updates for this." So it is on the Quest button
       after all, like the others: LAKEQ below, a line for each step. The story is island/parkmad.js and island/parklake.js; how far you are is the wallet's own number (pkMad) */
    { const pic = R => { const c = document.createElement('canvas'); c.width = c.height = 16; const x = c.getContext('2d'), C = {k: '#1a1626', y: '#ffe066', d: '#d9a93c', l: '#fff3b0', i: '#6b5330', r: '#d0242e', w: '#f6efdc', c: '#d8cbb0', b: '#4a86d8', n: '#2f5aa8', g: '#5aa84e', t: '#9aa3b8', s: '#c9d1e0', u: '#6a7288', p: '#ff9ab8', o: '#b06a34', m: '#8a4f28'};
        R.forEach((r, b) => [...r].forEach((q, a) => { if (C[q]) { x.fillStyle = C[q]; x.fillRect(a, b, 1, 1); } })); return c; };
      const I = {note: ['', '..kkkkkkkkkkkk', '..klllllllllyk', '..kyyyyyyyyyyk', '..kyiiyiiiyiyk', '..kyyyyyyyyyyk', '..kyiiiiyiiyyk', '..kyyyyyyyyyyk', '..kyrryrrryryk', '..kyyyyyyyyyyk', '..kyyyyyyyyddk', '..kyyyyyyydkk', '..kddddddddk', '..kkkkkkkkk'],
        draw: ['', '..kkkkkkkkkkkk', '..kwwwwwwwwwck', '..kwyywwwwwwck', '..kwyywwrrwwck', '..kwwwwrrrrwck', '..kwwwrrrrrrck', '..kwwwwbbbbwck', '..kwrwwbkbbwck', '..kwbwrbkbbwck', '..kwbwbbkbbwck', '..kgggggggggck', '..kccccccccckk', '..kkkkkkkkkkk'],
        log: ['', '..kkkkkkkkkkkk', '..kbwwwwwwwwck', '..kbwkkwkkwwck', '..kbwwwwwwwwck', '..kbwkkkwkkwck', '..kbwwwwwwwwck', '..kbwkkwkkkwck', '..kbwwwwwwwwck', '..kbwkkkkwkwck', '..kbwwwwwwwwck', '..knwwwwwckkkk', '..knccccck', '..kkkkkkkk'],
        tin: ['', '', '..kkkkkkkkkkkk', '.kssssssssssttk', '.ksttttttttttuk', '.kttttttttttuuk', '.kkkkkkkkkkkkkk', '.kskyyksk.kyyuk'.replace('.', 't'), '.kskyiktkyiktuk', '.kskyyktkyyktuk', '.kttttttttttuuk', '.ktuuuuuuuuuuuk', '..kkkkkkkkkkkk'],
        ted: ['', '.kkkkkkkkkkkkkk', '.kwwwwwwwwwwwck', '.kwnnnwnnwnnwck', '.kwwwwwwwwwwwck', '.kwnnwnnnnwwwck', '.kwwwwwwwwwwwck', '.kwnnnnwnnwnwck', '.kwwwwwwwwwwwck', '.kwnnwnnwwwwwck', '.kwwwwwwwwwwwck', '.kccccccccccckk', '.kkkkkkkkkkkkk'],
        music: ['', '......kkkkkkkk', '....kkmoooooomk', '...kmmmmmmmmmmk', '...kkkkkkkkkkkk', '....yy....k', '...yyyyk..kk', '..kbyybykkwkk', '.kkkkkkkkkkkkkk', '.kooooooooooomk', '.kokyykoooookmk', '.kooyyoooooommk', '.kmmmmmmmmmmmmk', '..kkkkkkkkkkkk'],
        map: ['', '.kkkkkkkkkkkkkk', '.kwwwwwcwwwwwwk', '.kwggwwcwwrrwwk', '.kwggwwcwwrrwwk', '.kiiiiiiiiiiiik', '.kwwwwicwwwwwwk', '.kwrrwicwppwwwk', '.kwrrwicpppppwk', '.kwwwwicwpppwwk', '.kwwwwicwwpwwwk', '.kiiiiiiiiiiiik', '.kccccccccccckk', '.kkkkkkkkkkkkk'],
        key: ['', '..kkkkk..kkkkk', '.kyyyyyk.klllyk'.replace('.klll', 'kylll').slice(0, 15), '.kylkkyykyykkyk', '.kyk..kyyyk.kyk', '.kyykkyyyykkydk', '..kyyyydyyyddk', '...kkkkydkkkk', '......kyk', '......kyk', '......kyk', '......kykk', '......kyyk', '......kykk', '......kkk'],
        card: ['', '..kkkkkkkkkkkk', '..kpppppppppwk', '..kpwpppppwpwk', '..kpppyppppppk', '..kppprpppppwk', '..kppprpppppwk', '..kpwwwwwwwpwk', '..kpwpwpwpwpwk', '..kpoooooooppk', '..kpooooooopwk', '..kppppppppppk', '..kwwwwwwwwwwk', '..kkkkkkkkkkkk']}, K = {}, ic = k => K[k] || (K[k] = pic(I[k]));
      /* a paper, held up: every dot of it a whole number of the screen's, a tap puts it away */
      const look = f => () => { const im = new Image(); im.onload = () => { const r = $('#phone').getBoundingClientRect(), d = document.createElement('div'), n = Math.max(1, Math.floor(Math.min(r.width * .92 / im.naturalWidth, r.height * .78 / im.naturalHeight) * devicePixelRatio)) / devicePixelRatio; d.className = 'lakeLook'; d.style.cssText = `position:fixed;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;z-index:9000;display:flex;align-items:center;justify-content:center;background:rgba(4,2,12,.76);opacity:0;transition:opacity .2s;touch-action:none;cursor:pointer`;
          im.style.cssText = `width:${im.naturalWidth * n}px;height:${im.naturalHeight * n}px;image-rendering:pixelated;transform:translateY(14px);transition:transform .25s`; d.append(im); d.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); d.style.opacity = 0; setTimeout(() => d.remove(), 220); }); document.body.append(d); requestAnimationFrame(() => { d.style.opacity = 1; im.style.transform = ''; }); try { sfx('paper'); } catch (e) {} }; im.src = `assets/lake/${f}.webp?v=${typeof av === 'function' ? av(`assets/lake/${f}.webp`) : BUILD}`; };
      const there = k => { try { const w = document.getElementById('parkFrame'), I = w && w.contentWindow.PARKIN; return I && I.lake && I.state === 'play' && I.lake(k, 1) ? () => I.lake(k) : null; } catch (e) { return null; } };
      window.lakeItems = () => { const s = madS(), F = lakeF(), L = [];
        if (s >= 1) L.push({lk: 'note', name: 'His note', cv: ic('note'), view: look('note')}); if (s >= 4 || s === 3 && F.includes('draw')) L.push({lk: 'draw', name: 'A drawing', cv: ic('draw'), view: look('draw')}); if (s >= 4 || s === 3 && F.includes('log')) L.push({lk: 'log', name: 'A page of a diary', cv: ic('log'), view: look('log')});
        if (s === 4 || s === 5) L.push({lk: 'tin', name: 'A tin with three dials', cv: ic('tin'), view: there('tin')}); if (s >= 6) L.push({lk: 'ted', name: 'What was in the tin', cv: ic('ted'), view: look('ted')}); if (s >= 6) L.push({lk: 'music', name: s >= 9 ? 'The music box' : 'A music box, no key', cv: ic('music'), view: s >= 9 ? there('music') : null}); if (s >= 7) L.push({lk: 'map', name: 'A map in crayon', cv: ic('map'), view: look('map')}); if (s >= 9) L.push({lk: 'key', name: 'A brass key', cv: ic('key')}); if (s === 11) L.push({lk: 'card', name: 'A birthday card', cv: ic('card'), view: look('card')}); return L; }; }
    /* THE LAKE MAN ON THE QUEST BUTTON. LAKEQ[step] = [what to try, the same said plainer once you have been in Parkville on it for three minutes, what you hold for it]; 3b, 4b, 9b and 10b: half way through that step.
       Roughly where and when, never the answer (not the numbers, not which duck, not the levers), and nothing of the story before its own scene. The last thing said in each step points the same way (island/parklake.js) */
    const LAKEQ = {1: ['Last house on the trail, past the pumpkins', 'Over the bridge, then down the trail past the pumpkins. His door is open', 'note'], 2: ['Walk out of his house. Very normally', 'Go back out through his front door', 'note'],
      3: ['They only painted the walls. Look round his house again', 'Search his house on the trail. The bed, the papers, the floor', 'note draw log'], '3b': ['His secret place is where Mum dances', 'Walk about on the rug in his house. Listen to the floor', 'draw log'],
      4: ['Something knocks under the park near midnight. Listen', 'Be by the pond in the park at 11:52 at night. Count the knocks, then knock back', 'tin log'], '4b': ['The tin opens with what she knocks', 'Open the tin from here. Turn the dials to her three numbers', 'tin log'], 5: ['The tin opens with what she knocks', 'Open the tin from here. Turn the dials to her three numbers', 'tin log'],
      6: ['He is in the middle of the maze, after dark', 'The maze is through the tunnel. Go at night, and keep out of the torchlight', 'ted music'], 7: ['Something on his map is not in the town', 'Number fourteen should be in the park. Look by the pond', 'map'],
      8: ['The spare key. Ask the ducks', 'One of the five ducks has the key. Try them from the jetty on the lake', 'music'], 9: ['The lighthouse knows the tune. Somebody lights it after dark', 'The lighthouse is on the far beach, through the tunnel. Go at night', 'music key'], '9b': ['The levers in the lighthouse want the tune', 'Play the music box. Pull the levers in the colours it lights', 'music'],
      10: ['A ladder goes down at the end of the jetty', 'The lake is open. Climb down from the end of the jetty', 'map'], '10b': ['One lamp down there never went out', 'Down the ladder, then follow the lamps to the old bus stop', 'map'], 11: ['Take the card up to Ted', 'Ted is standing on the jetty by the lake. Take him the card', 'card'],
      12: ['June is on the jetty. It is nearly morning', 'June and Ted are on the jetty at the lake. Go and stand with them', 'map'], 13: ['Somebody is in at number fourteen. Knock', 'Number fourteen stands by the park, where the pond was. Knock on the door', 'map']};
    const lakeNow = () => { try { const w = document.getElementById('parkFrame'), I = w && w.contentWindow.PARKIN; return I && I.lakeNow ? {...I.lakeNow(), st: I.state} : null; } catch (e) { return null; } };
    const lakeF = () => { let F = []; try { F = JSON.parse(localStorage.getItem('m2_lake_f') || '[]'); } catch (e) {} const n = lakeNow(); return n ? [...new Set([...F, ...n.f])] : F; };   // (what you found is kept on this phone by Parkville's own page; the lab's copy of the game has other keys, so it is asked too)
    const LKB = {3: 'draw', 4: 'knock', 9: 'lh', 10: 'old'}, lakeKey = () => { const s = madS(); return s + (LKB[s] && lakeF().includes(LKB[s]) ? 'b' : ''); };
    const LKW = {k: '', t: 0, n: 0, at: 0, was: null}; try { const q = (localStorage.getItem('m2_lake_w') || '').split('|'); LKW.k = q[0]; LKW.t = +q[1] || 0; } catch (e) {}
    const lakeTick = () => { const now = performance.now(), dt = now - LKW.n; if (dt < 250 || !(WALLET.ok || (typeof LABLOCAL !== 'undefined' && LABLOCAL))) return; LKW.n = now; const s = madS(); if (LKW.was !== null && LKW.was !== s) { lakeSoft = s >= 1 && s < 14; if (lakeSoft) pipSoft = false; } LKW.was = s;   /* a step done now, in front of you, takes the button (as Pip's do) */
      if (s < 1 || s > 13) return; const k = lakeKey(); if (k !== LKW.k) { LKW.k = k; LKW.t = 0; LKW.at = 0; } if (LKW.t >= 180 || !inPark()) return; const n = lakeNow(); if (!n || n.st !== 'play' || n.cut) return; LKW.t += Math.min(1000, dt) / 1000; if (LKW.t - LKW.at > 5 || LKW.t >= 180) { LKW.at = LKW.t; try { localStorage.setItem('m2_lake_w', k + '|' + Math.round(LKW.t)); } catch (e) {} } };
    for (const k of ['note', 'draw', 'log', 'tin', 'ted', 'music', 'map', 'key', 'card']) PQ_ITEMS['lk_' + k] = () => lakeItems().find(q => q.lk === k) || null;
    for (let i = 1; i < 14; i++) PQ_STEPS['lake' + i] = {goal: () => { const k = lakeKey(), L = LAKEQ[k] || LAKEQ[i]; return L[LKW.k === k && LKW.t >= 180 ? 1 : 0]; }, items: () => { const L = LAKEQ[lakeKey()] || LAKEQ[i]; return L[2].split(' ').map(k => ['lk_' + k]); }};
    /* the banner waits for the end of a scene in Parkville as well */
    { const cn = pqCutNow; pqCutNow = function () { if (inPark()) { const n = lakeNow(); if (!n || n.st !== 'play' || n.cut) return true; } return cn.apply(this, arguments); }; }
    /* WHAT JUNE AND TED GIVE YOU (31 Dec 2026). His words: "there needs to be a resolve, a purpose ... a huge reward for figuring this quest out". One YOU GOT card after another, as Blight's treasure was (loot.js). The server
       has given it all already (functions/park.js pkMad, step 14); the badge is asked for here (functions/badges.js). Parkville calls this when the last scene is over (island/parklake.js giftScene) */
    window.lakeReward = () => { if (!window.itemGot && typeof itemGot !== 'function') return; const w = WALLET.raw || {}, pay = w.madn === 2 ? 15000 : 20000, bd = new Image(), go = () => {
        let duck = null; try { const f = window.petDraw && mk(40, 44); if (f && petDraw(f, 'duck', 90 * 42)) { const x = f.getContext('2d'), D = x.getImageData(0, 0, f.width, f.height).data; let a = f.width, b = f.height, c = -1, e = -1; for (let y = 0; y < f.height; y++) for (let i = 0; i < f.width; i++) if (D[(y * f.width + i) * 4 + 3]) { a = Math.min(a, i); c = Math.max(c, i); b = Math.min(b, y); e = Math.max(e, y); } if (c >= 0) { duck = mk(c - a + 1, e - b + 1); duck.getContext('2d').drawImage(f, -a, -b); } } } catch (er) {}
        const box = (lakeItems().find(q => q.lk === 'music') || {}).cv, L = [[pay.toLocaleString('en-AU') + ' COINS', endIcon('coin'), '255,215,106'], duck && ['CLOCKWORK DUCK', duck, '120,230,150'], box && ['THE MUSIC BOX', box, '255,170,190'], bd.naturalWidth && ['THE KEPT LAMP', bd, '255,214,96']].filter(Boolean);
        const next = i => () => { if (i < L.length) itemGot(L[i][0], L[i][1], L[i][2], next(i + 1)); }; next(0)(); };
      bd.onload = bd.onerror = go; bd.src = 'assets/badges/lake.png?v=' + BUILD; if (!(typeof LABLOCAL !== 'undefined' && LABLOCAL)) srv('badges').catch(() => {}); };
    if (typeof LABLOCAL !== 'undefined' && LABLOCAL) window.lakeLab = {w: LKW, key: lakeKey, lines: LAKEQ};
    const DONE = {hq: ['Opened the chest on level 20', 'Found all three pieces', 'The crown is whole again'], yn: ['Found a note in a pool of blood', 'Found the shack and the diary page'], pip: ['Broke through the rock', 'Met Pip', 'Cut the Moonmoss', 'Mended Pip', 'Found all four Keystones', 'Opened the temple'],
      lake: ['Met a man on the beach', 'Saw the wall in his house', 'Met him again, combed', 'Found the tin', 'Knocked back', 'Opened the tin', 'Met Ted in the maze', 'Found number fourteen', 'Got the key off a duck', 'Opened the lake', 'Met June', 'Brought Ted down to her', 'Built number fourteen']}, nOf = {yn: stage, pip: pipS, hq: hqS, lake: madS};
    /* a step of Pip's hunt done now, in front of you: it takes the button, so the update is seen, until another quest is tapped in the panel (never out at sea while the pirate quest is on; not on loading: only a change from a step already known) */
    let pipWas = null; const pipTick = () => { if (!(WALLET.ok || (typeof LABLOCAL !== 'undefined' && LABLOCAL))) return; const s = pipS(), g = [s, Q.moon, Q.fang, Q.hc, Q.hearth, Q.ember].map(v => v | 0).join(); if (g === pipWas) return; const first = pipWas === null; pipWas = g;
      if (!first && s >= 1 && s < 7) { pipSoft = true; lakeSoft = false; } };
    const st = pqStage; pqStage = function () { const w = mine(); return w ? w + nOf[w]() : st.apply(this, arguments); };
    const wh = pqWhere; pqWhere = function (m) { return mine() || wh.apply(this, arguments); };
    /* its own "seen" marks, so the two quests' "!" do not fight over one */
    const rd = k => { let r = '', b = ''; try { r = localStorage.getItem(`m2_${k}_read`) || ''; b = localStorage.getItem(`m2_${k}_ban`) || ''; } catch (e) {} return {read: r, ban: b}; }, RDS = {yn: rd('yn'), pip: rd('pip'), hq: rd('hq'), lake: rd('lake')};
    const as = fn => function () { const w = mine(); if (!w) return fn.apply(this, arguments); const RD = RDS[w], s0 = PQ.s, r0 = PQG.read, b0 = PQG.ban, real0 = PQ_REAL; if (PQ_REAL == null) PQ_REAL = s0 | 0; PQ.s = Math.max(1, s0 | 0); PQG.read = RD.read; PQG.ban = RD.ban;
      try { return fn.apply(this, arguments); } finally { RD.read = PQG.read; RD.ban = PQG.ban; try { localStorage.setItem(`m2_${w}_read`, RD.read); localStorage.setItem(`m2_${w}_ban`, RD.ban); } catch (e) {}
        PQ.s = s0; PQ_REAL = real0; PQG.read = r0; PQG.ban = b0; pqGSave(); } };
    /* in the lake story's films it is another hour than it really is: the round clock shows the film's */
    { let F = null; const say = () => { const m = Math.floor(F * 1440); return {f: F, night: F >= .75 || F < .25, text: String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0')}; };
      setInterval(() => { const n = document.getElementById('parkFrame') ? lakeNow() : null, was = F, el = document.getElementById('hudClock'); F = n && n.clk != null ? n.clk : null; if (F === null && was === null || !window.ukClock || !el) return;
        if (!ukClock.lake) { const u = window.ukClock; window.ukClock = c => u(F === null ? c : say()); window.ukClock.lake = 1; } ukClock(gameClock()); el.style.color = F === null || say().night ? '' : '#fff'; }, 100); }
    { const bt = as(pqBtnTick); pqBtnTick = function () { pipTick(); lakeTick(); return bt.apply(this, arguments); }; }
    const pq = as(pqQuest); pqQuest = function () { const r = pq.apply(this, arguments), q = $('#pqQuest'), on = mine(), tick = typeof ic === 'function' ? ic('check', 2) : ''; if (!q) return r;
      q.querySelector('.pqqt').style.display = on ? 'none' : '';
      if (on) q.querySelector('.pqqd').innerHTML = DONE[on].slice(0, nOf[on]()).map(l => `<div class="pqqk">${tick}<span>${l}</span></div>`).join('');
      /* two or three quests on the go: a button each, the active one lit; a tap makes that one the active quest */
      let row = q.querySelector('.pqqp'); if (!row) { row = document.createElement('div'); row.className = 'pqqp'; row.style.cssText = 'display:none;flex-wrap:wrap;gap:8px;margin:0 0 10px'; q.querySelector('.pqqh').after(row);
        row.addEventListener('click', e => { const b = e.target.closest('button[data-q]'); if (!b) return; pipSoft = lakeSoft = false; try { localStorage.setItem('m2_q_pick', b.dataset.q); } catch (e2) {} try { sfx('tap'); } catch (e2) {} pqQuest(); }); }
      const A = qLive(), L = [['yn', "You're Next"], ['pip', 'Pip'], ['hq', 'The Crown'], ['lake', 'The Lake Man'], ['pq', 'The Bottle']].filter(([k]) => A[k]); const many = L.length > 1 || on === 'lake'; row.style.display = many ? 'flex' : 'none';   // (the lake's own name shows when it is the only one too)
      row.innerHTML = many ? L.map(([k, l]) => `<button class="btn ${(on || 'pq') === k ? 'go' : 'dark'}" data-q="${k}" style="flex:1;font-size:13px;padding:6px 4px">${l}</button>`).join('') : '';
      return r; };
  }

  /* ---------- the Quest items tab ---------- */
  const defs = () => { if (!window.questItemDef) return; try { questItemDef('yndiary', {name: 'Diary page', img: 'assets/next/diary-icon.png', view: () => diaryOpen()}); } catch (e) { console.warn(e); } };

  window.nextLoad = () => Promise.all([L('hall/stop', 'assets/next/stop.png'), L('nx/stopwalk', 'assets/next/stop-walk.png'), L('nx/shelter', 'assets/next/shelter.png'), L('nx/lamp', 'assets/decor/streetlamp.png'), L('stack/nx_bus', 'assets/next/bus3d.png'), fetch('assets/next/bus3d.json?v=' + av('assets/next/bus3d.json')).then(r => r.json()).then(J => { STACK.nx_bus = {s: J.s, n: J.n, squash: J.squash, hover: 0, ground: 1, px: 1, rows: 1}; }),
    L('nx/shack', 'assets/next/shack.png'), L('hall/shack', 'assets/interiors/shack.png'), L('hall/busin', 'assets/interiors/busin.png'), L('nx/busparts', 'assets/next/busparts.png'), L('nx/ghosts', 'assets/next/ghosts.png'), L('hall/grave', 'assets/next/grave.png'), L('nx/digger', 'assets/next/digger.png'), L('hall/crypt', 'assets/interiors/crypt.png'), L('nx/postman', 'assets/creep/front.png'), L('nx/graveparts', 'assets/next/graveparts.png'), fetch(av2('assets/next/graveparts.json')).then(r => r.json()).then(j => { GV.meta = j; }).catch(() => {}),
    fetch(av2('assets/next/busparts.json')).then(r => r.json()).then(j => { PARTS.meta = j; }).catch(() => {}), L('nx/page', 'assets/next/page.png'), L('nx/diary', 'assets/next/diary-icon.png'), L('sp/tallpine', 'assets/builder/props/tallpine.png')])
    .then(() => { nextMasks(); defs(); });
  window.nextMasks = () => { stopMask(); shackMask(); busMask(); graveMask(); cryptMask(); shackBlock(); };
  /* the lab on this computer: nextLab('note') hands you the note, nextLab('stop') / ('shack') / ('south') walks you there */
  /* THE LAB'S "GRAVE" BUTTON (10 Dec 2026, his ask: "add these to a new button called Grave to the lab with everything i need to see each step of the quest").
     On the test bar, next to CREEP. It opens a list of every step of this quest in order; a tap sets what you hold, what you have done and the hour to
     exactly what that step needs, and puts you there. Lab only (LABLOCAL): none of it exists on the live game. */
  const LABQ = {el: null, btn: null};
  const labItems = n => ['creepnote', 'yndiary', 'ynribbon', 'ynring', 'ynlamp'].slice(0, n);
  function labState(o) { const ls = (k, v) => { try { if (v) localStorage.setItem(k, v === true ? '1' : v); else localStorage.removeItem(k); } catch (e) {} }, m = WL.me;
    try { if (window.DGB && DGB.on && DGB.stop) DGB.stop(); } catch (e) {}
    if (YT.talk) { YT.talk = null; YT.who = null; try { sayOff(); } catch (e) {} } document.querySelectorAll('.modal.on').forEach(q => q.classList.remove('on'));
    ls('m2_yn_grave', o.g); ls('m2_yn_dig', o.d); ls('m2_yn_dug', o.u); ls('m2_yn_pick', o.pick || ''); ls('m2_yn_won', o.won); ls('m2_yn_rode', false);
    GV.found = !!o.g; GV.tell = null; DG.out = DG.met = !!o.d; DG.done = !!o.u; DG.busy = false; DG.t0 = 0; CR.pick = o.pick || ''; CR.won = !!o.won; CR.s = 9; CR.t = 0; CR.ck = 0; CR.fl = 0;
    EN.s = 0; EN.a = 0; EN.w = 0; EN.pay = 0; EN.done = false; EN.named = false; GV.plate = null; ls('m2_yn_end', false);
    RIDE.t = -1; RIDE.ev = null; RIDE.done = false; RIDE.roll = 0; if (m) { m.seat = null; m.path = []; m.todo = null; m.walk = false; }
    for (const K of KEEP) { ls('m2_yn_e_' + K.id, o.e || (o.n | 0) >= 5); ls('m2_yn_t_' + K.id, (o.n | 0) >= 5 && !o.show); }
    if (window.questItemLabSet) questItemLabSet(labItems(o.n | 0));
    if (o.f != null && window.DN) { DN.hold = o.f; const rg = document.getElementById('dnRange'); if (rg) rg.value = Math.round(o.f * 1000); } }
  const labWait = (ok, then, ms) => { const t0 = performance.now(), iv = setInterval(() => { if (ok()) { clearInterval(iv); then(); } else if (performance.now() - t0 > (ms || 9000)) clearInterval(iv); }, 120); };
  const labDoor = (loc, then) => labWait(() => !WL.fading, () => { wlDoor(loc); labWait(() => WL.me.loc === loc && !WL.fading, () => setTimeout(() => { if (then) then(); }, 450)); });
  const labHut = (dir) => { const d = hutDoor(), m = WL.me; m.x = d[0] + 20; m.y = d[1] + 10; m.dir = dir || 'left'; };
  const NIGHT = .95, MIDNIGHT = .008, ALL = {n: 5, g: 1, d: 1, u: 1, f: MIDNIGHT};
  const LAB_STEPS = [
    ['THE SOUTH'],
    ['1  The creepy man', {n: 0, f: NIGHT}, () => labDoor(SOUTH, () => { try { DN.creep(); } catch (e) {} })],
    ['2  His note', {n: 1, f: NIGHT}, () => labDoor(SOUTH, () => { try { DN.note(); } catch (e) {} })],
    ['3  The footprints', {n: 1, f: NIGHT}, () => labDoor(SOUTH)],
    ['4  The shack (wall + diary)', {n: 1, f: NIGHT}, () => labDoor(SHACK)],
    ['THE MIDNIGHT BUS'],
    ['5  The bus stop', {n: 2, f: MIDNIGHT}, () => labDoor(STOP)],
    ['6  On the bus (find your seat)', {n: 2, f: MIDNIGHT}, () => labDoor(BUSIN)],
    ['7  The ride (sat down)', {n: 2, f: MIDNIGHT}, () => labDoor(BUSIN, () => sitMine(WL.me))],
    ['THE GRAVEYARD'],
    ['8  Arrive (find your grave)', {n: 2, f: MIDNIGHT}, () => labDoor(GRAVE)],
    ['9  Meet the Gravedigger', {n: 2, g: 1, f: MIDNIGHT}, () => labDoor(GRAVE, () => { labHut(); digKnock(); })],
    ['10  The three ghosts ask', {n: 2, g: 1, d: 1, f: MIDNIGHT}, () => labDoor(GRAVE, () => labHut('front'))],
    ['10a  Lily: her light in town', {n: 2, g: 1, d: 1, e: 1, f: MIDNIGHT}, () => window.YNE && YNE.lab('ribbon')],
    ['10b  The bride: ring at sea', {n: 2, g: 1, d: 1, e: 1, f: MIDNIGHT}, () => window.YNE && YNE.lab('ring')],
    ['10c  The miner: lamp in the mine', {n: 2, g: 1, d: 1, e: 1, f: MIDNIGHT}, () => window.YNE && YNE.lab('lamp')],
    ['10d  Show the ghosts', {n: 5, g: 1, d: 1, e: 1, show: 1, f: MIDNIGHT}, () => labDoor(GRAVE, () => labHut('front'))],
    ['11  Hand them in (the twist)', {n: 5, g: 1, d: 1, f: MIDNIGHT}, () => labDoor(GRAVE, () => { labHut(); digTalk(); })],
    ['THE CRYPT'],
    ['12  The Postman tells you', ALL, () => labDoor(CRYPT)],
    ['13  The choice', ALL, () => labDoor(CRYPT, () => { CR.ck = 0; crAsk(10, 0); })],
    ['THE GRAVEDIGGER'],
    ['14  Fight (you freed him)', {...ALL, pick: 'help'}, () => digLab('fight')],
    ['15  Fight (you took the coat)', {...ALL, pick: 'kill'}, () => digLab('fight-kill')],
    ['16  Fight, harder stage', {...ALL, pick: 'help'}, () => digLab('p2')],
    ['17  He throws you down', {...ALL, pick: 'help'}, () => digLab('throw')],
    ['18  Underground: the potion', {...ALL, pick: 'help'}, () => digLab('fight2')],
    ['19  Underground: the fight', {...ALL, pick: 'help'}, () => digLab('f2')],
    ['20  Underground: last stage', {...ALL, pick: 'help'}, () => digLab('p3')],
    ['21  The win', {...ALL, pick: 'help'}, () => digLab('win')],
    ['THE ENDINGS'],
    ['22  Ending: you freed him', {...ALL, pick: 'help', won: 1}, () => { EN.pay = YN_COINS; endGo('help'); }],
    ['23  Ending: you took the coat', {...ALL, pick: 'kill', won: 1}, () => { EN.pay = YN_COINS; endGo('kill'); }],
    ["24  Reward: the Postman's Hut (in town)", {...ALL, won: 1}, () => { if (window.hutLab) { hutLab('on'); wlDoor(-1); } }],
    ["24a  Postman's Hut: downstairs", {...ALL, won: 1}, () => window.hutLab && hutLab('in')],
    ["24b  Postman's Hut: upstairs", {...ALL, won: 1}, () => window.hutLab && hutLab('up')],
    [''],
    ['Start over (wipe the quest)', {n: 0}, null]];
  function labRun(S) { labMenu(false); const run = () => { labState(S[1]); if (S[2]) S[2](); }, inT = () => typeof scene !== 'undefined' && scene === scenes.town && WL.me && WL.me.loc != null;
    if (inT()) run(); else { try { go('town'); } catch (e) {} labWait(inT, () => setTimeout(run, 1200), 15000); } }
  window.YNLAB = {steps: LAB_STEPS, run: S => labRun(S instanceof RegExp ? LAB_STEPS.find(q => S.test(q[0])) : S)};   // for labgo.js, the lab's GO TO menu
  function labMenu(on) { if (!LABQ.el) { const el = LABQ.el = document.createElement('div'); el.id = 'ynLabMenu';
      el.style.cssText = 'position:fixed;left:50%;top:32px;transform:translateX(-50%);z-index:99999;display:none;flex-direction:column;gap:3px;width:250px;max-height:82vh;overflow:auto;background:#0b0f2af2;border:2px solid #2a3470;border-radius:6px;padding:6px;font:600 12px "Pixelify Sans",monospace;color:#fff';
      for (const S of LAB_STEPS) { if (S.length === 1) { const h = document.createElement('div'); h.textContent = S[0]; h.style.cssText = 'color:#8fa0e8;font-size:10px;letter-spacing:1px;margin:5px 2px 1px;min-height:4px'; el.appendChild(h); continue; }
        const b = document.createElement('button'); b.textContent = S[0]; b.style.cssText = 'font:inherit;text-align:left;background:#2a3470;color:#fff;border:0;border-radius:4px;padding:5px 8px;cursor:pointer'; b.addEventListener('click', () => labRun(S)); el.appendChild(b); }
      ['pointerdown', 'pointerup', 'touchstart', 'mousedown', 'click', 'wheel'].forEach(ev => el.addEventListener(ev, e => e.stopPropagation())); document.body.appendChild(el); }
    LABQ.on = on == null ? !LABQ.on : on; LABQ.el.style.display = LABQ.on ? 'flex' : 'none'; if (LABQ.btn) LABQ.btn.style.background = LABQ.on ? '#5468d8' : '#2a3470'; }
  { let tries = 0; const add = () => { if (typeof LABLOCAL === 'undefined' || !LABLOCAL) return; let bar = document.getElementById('dnBar');
      if (!bar && ++tries < 40) { setTimeout(add, 250); return; }
      if (!bar) { bar = document.createElement('div'); bar.style.cssText = 'position:fixed;left:50%;top:2px;transform:translateX(-50%);z-index:99999;background:#0b0f2ae0;border:2px solid #2a3470;border-radius:6px;padding:3px 8px'; document.body.appendChild(bar); ['pointerdown', 'touchstart', 'mousedown', 'click'].forEach(ev => bar.addEventListener(ev, e => e.stopPropagation())); }
      const b = LABQ.btn = document.createElement('button'); b.id = 'ynLabBtn'; b.textContent = 'GRAVE'; b.style.cssText = 'font:600 12px "Pixelify Sans",monospace;background:#2a3470;color:#fff;border:0;border-radius:4px;padding:2px 6px;cursor:pointer'; b.addEventListener('click', () => labMenu()); bar.appendChild(b); };
    setTimeout(add, 600); }
  window.nextLab = k => { if (k === 'note') questItemGive('creepnote'); else if (k === 'diary') { questItemGive('creepnote'); questItemGive('yndiary'); } else if (k === 'stop') wlDoor(STOP); else if (k === 'shack') wlDoor(SHACK); else if (k === 'south') wlDoor(SOUTH); else if (k === 'bus') wlDoor(BUSIN); else if (k === 'grave') wlDoor(GRAVE); else if (k === 'ynreset') { for (const q of ['m2_yn_grave', 'm2_yn_dig', 'm2_yn_dug', 'm2_yn_rode', 'm2_yn_pick', 'm2_yn_won', 'm2_yn_e_ynribbon', 'm2_yn_e_ynring', 'm2_yn_e_ynlamp', 'm2_yn_t_ynribbon', 'm2_yn_t_ynring', 'm2_yn_t_ynlamp']) localStorage.removeItem(q); GV.found = DG.out = DG.met = DG.done = false; CR.pick = ''; CR.won = false; } else if (k === 'crypt') wlDoor(CRYPT); };
})();
