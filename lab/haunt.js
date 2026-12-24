/* ================= HAUNT: THE GHOST PIRATE'S POWER (3 Dec 2026, his ask) =================
   "lets also give players ... a pirate ghost skin like the dead pirates that help you. the power is you can choose to haunt someone for 10 seconds
   and you take over their controls."
   Only while you WEAR the Ghost Pirate (SKINS 'ghostpirate', a pirate quest reward: functions/pqrewards.js grant). Out in the town, in a lobby or a world:
     the round HAUNT button (icons.js 'haunt') arms it: everyone near enough gets a cold ring under their feet. Tap one of them.
     For 10 s YOUR joystick steers THEIR character. Your own body stays where it was, faded; your ghost flies out of it into them and a wisp joins
     the two of you. The camera drifts over to them and back.
     On THEIR phone: their controls are locked (the screen takes no taps), a cold purple-teal vignette with wisps at the edges, a wail.
     On EVERY phone: a ghost face hangs over their head, a cold ring and rising wisps round their feet.
   FAIR PLAY (the main helper's calls): the server checks it (functions/haunt.js hauntGo): you own AND wear the outfit, both outside in the town
   (loc -1: never a cabin, the lake, the sea, the South or a quest place), within HN.RANGE, the world not in a round of Mafia, one haunt every
   5 minutes, nobody haunted again within 60 s of the last one ending, a ghost busy haunting can't be haunted. Their phone also says no if it is
   busy (a modal or shop, fishing, a fight or a duel, a cutscene, sitting, the car, flying...), and lets go the moment that changes.
   Haunting is MOVEMENT ONLY: their phone moves them itself with joyStep over open ground, never through the town frame's joystick code, so no door,
   shop, counter, boat or button can ever be triggered by a ghost. Their phone stays the authority for where they are; the haunter sends only its
   stick (~10 a second, events 'hntj'), smoothed on arrival. Leaving, dropping off or either phone going away ends it at once.
   Their phone believes a haunt only if the server wrote it (haunt/{their uid}, database.rules.json: readable by that player only).
   Events in the world's ev list: hnt {to, end} (it starts: every phone draws it), hntj {to, j:[x, y, m]}, hntx {to} (it is over).
   THE LAB (this computer, ?lab): the server is stood in for here (labGo: the same checks); with no lobby the town's bots are the other phones
   (a bot's "phone" runs the victim's code on the bot). Sea lab menu: "Haunt: try on a lab player", "Haunt: a lab ghost haunts you";
   window.hauntLab('try' | 'me' | 'reset' | 'at', uid). Two tabs on one port (?lab and ?lab&p=2) in one lobby run the real event path. */
(() => {
  const HN = {DUR: 10000, CD: 5 * 60000, REST: 60000, RANGE: 140, SEND: 100, SKIN: 'ghostpirate'};   // THE SAME NUMBERS LIVE IN functions/haunt.js
  const H = {arm: false, armT: 0, me: null, vic: null, labVic: null, labGhost: null, cdUntil: 0, restUntil: 0, fx: [], camK: 0, camTg: null, busy: false, J: null};
  const NOW = () => performance.now(), TAU = Math.PI * 2;
  const isLab = () => typeof LABLOCAL !== 'undefined' && LABLOCAL;
  const sNow = () => (typeof serverNow === 'function' ? serverNow() : Date.now());
  const online = () => typeof NET !== 'undefined' && NET.on;
  const inRound = () => typeof GAME !== 'undefined' && !!GAME.on;
  const wears = e => !!(e && typeof PEOPLE !== 'undefined' && PEOPLE[e.i] && PEOPLE[e.i].skin === HN.SKIN);
  const owns = () => typeof OWNED !== 'undefined' && OWNED.has(HN.SKIN);
  const BLANK = mk(1, 1);
  const px = (R, C) => { const c = mk(R[0].length, R.length), x = c.getContext('2d'); R.forEach((r, y) => [...r].forEach((ch, i) => { if (C[ch]) { x.fillStyle = C[ch]; x.fillRect(i, y, 1, 1); } })); return c; };
  /* the ghost face that hangs over a haunted player's head: Captain Hale's crew (assets/reef/ghosts.png) cut down to a face, tricorn on, mouth open */
  const FACE = [0, 1].map(f => px(['...KKKKK...', '.KKHhhhHKK.', 'KHhhhhhhhHK', '.KKKKKKKKK.', '.KMMMMMMMK.', 'KMWWMMMWWMK', 'KMKWMMMKWMK', 'KMMMMMMMMMK', f ? 'KMMMKKKMMMK' : 'KMMMKKMMMMK', '.KMMKkKMMK.', f ? '.KM.KKK.MK.' : '.KMMKKKMMK.', f ? '..K.....K..' : '.K..K.K..K.', f ? '...........' : '..K.....K..'],
    {K: '#0b2a33', H: '#245e66', h: '#1a4650', M: '#9ff0dc', W: '#ffffff', k: '#3a1f6e'}));
  const WISP = ['#eafff8', '#9ff0dc', '#5fc9c0', '#b49cff', '#7a5cd6'];
  const PURP = [58, 31, 110], TEAL = [31, 110, 106], BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  SFX.hnt = () => { tone(620, 1.5, {type: 'sine', vol: .09, to: 250, vib: [5, 26]}); tone(930, 1.3, {type: 'triangle', vol: .04, to: 370, vib: [6, 40], at: .12}); hiss(1.3, {vol: .07, bp: 700}); tone(110, 1.1, {type: 'sawtooth', vol: .035, to: 70, at: .05}); };
  SFX.hntx = () => { tone(260, .5, {type: 'sine', vol: .07, to: 820}); hiss(.45, {vol: .06, bp: 1800}); };
  SFX.hntarm = () => { tone(880, .12, {type: 'sine', vol: .05, to: 660}); tone(440, .25, {type: 'triangle', vol: .04, to: 330, vib: [7, 20], at: .06}); };

  /* ---------- who can do it, and to whom ---------- */
  function busy(e) {   // this phone's OWN player can't haunt or be haunted right now (the victim's phone and the haunter's both ask)
    if (!e || e.loc !== -1 || e.ko || e.seat || e.car || e.fly || e.air || e.ab || e.abTg || e.drink || e.caseFx || e.shr) return true;
    if (typeof scenes === 'undefined' || scene !== scenes.town || inRound() || (typeof WL !== 'undefined' && WL.fading)) return true;
    if (document.querySelector('.modal.on') || document.querySelector('#phone.krCut') || ($('#clk') && $('#clk').classList.contains('on'))) return true;
    if (typeof FISH !== 'undefined' && FISH.on) return true;
    if (typeof DUEL !== 'undefined' && (DUEL.out || DUEL.ask)) return true;
    if (typeof DECOR !== 'undefined' && DECOR.on) return true;
    if (WL.wheel && WL.wheel.busy && WL.wheel.by === e) return true;
    return false; }
  function canTake(tg) { const m = WL.me;   // a target, as the haunter's phone sees them
    if (!tg || tg === m || tg.loc !== -1 || m.loc !== -1 || tg.ko || tg.seat || tg.car || tg.fly || tg.air || tg.ab || tg.abTg || tg.hnt || tg.hntOut) return false;
    if ((tg.hntRest || 0) > NOW()) return false;
    return Math.hypot(tg.x - m.x, tg.y - m.y) <= HN.RANGE; }
  const cdLeft = () => Math.max(0, H.cdUntil - Date.now());
  const canArm = () => { const m = WL.me; return !!(m && wears(m) && owns() && !H.me && !H.vic && !busy(m) && (online() || isLab())); };

  /* ---------- the wire: the world's event list, or in the lab with no lobby, the bots' stand-in phones ---------- */
  function send(k, tgUid, more) {
    if (online()) { NET.ref.child('ev').push(Object.assign({k, by: NET.uid, to: tgUid || null, ts: TS()}, more || {})).catch(() => {}); return; }
    if (!isLab()) return;
    const v = Object.assign({k, by: '@me', to: tgUid}, more || {});
    setTimeout(() => botPhone(v), 70); }
  function sendAsBot(bot, k, more) { const v = Object.assign({k, by: '@bot', to: '@me'}, more || {}); setTimeout(() => recv(v, bot), 70); }
  const uidOf = e => (e === WL.me ? (online() ? NET.uid : '@me') : e.uid || '@bot');
  const entOf = u => (online() ? (u === NET.uid ? WL.me : NET.ents.get(u)) : u === '@me' ? WL.me : (H.labBot || null));

  /* ---------- the server: the real one, or the lab's stand-in with the same rules ---------- */
  function labGo(tg) { const m = WL.me;
    if (!owns()) throw new Error('Not yours.'); if (!wears(m)) throw new Error('Wear the Ghost Pirate.');
    if (inRound()) throw new Error('Not during a game.'); if (m.loc !== -1 || tg.loc !== -1) throw new Error('Only out in the town.');
    if (Math.hypot(tg.x - m.x, tg.y - m.y) > HN.RANGE) throw new Error('Too far.');
    if (cdLeft()) throw new Error('Not yet.'); if (tg.hnt || (tg.hntRest || 0) > NOW()) throw new Error('Not yet.'); if (tg.hntOut) throw new Error('They are haunting someone.');
    return {end: sNow() + HN.DUR, cd: HN.CD}; }
  const goSrv = tg => (isLab() ? Promise.resolve().then(() => labGo(tg)) : srv('hauntGo', {to: tg.uid, path: NET.path}));

  /* ---------- the haunter ---------- */
  async function start(tg) { const m = WL.me; H.arm = false; btnPaint();
    if (H.busy || H.me || !canArm()) return;
    if (!canTake(tg)) { wlSay(tg && Math.hypot(tg.x - m.x, tg.y - m.y) > HN.RANGE ? 'Too far.' : 'Not now.', 'bad'); return; }
    H.busy = true; let r;
    try { r = await goSrv(tg); } catch (e) { H.busy = false; wlSay(e.message || 'Not now.', 'bad'); return; }
    H.busy = false; if (!r || !r.end) return;
    H.cdUntil = Date.now() + (r.cd || HN.CD);
    H.me = {tg, uid: uidOf(tg), endS: r.end, t0: NOW(), sendT: 0, last: '', keepT: 0};
    mark(m, tg, r.end); H.camTg = tg; sfx('hnt'); WL.sel = null; wlMenu();
    send('hnt', H.me.uid, {end: r.end}); }
  function stop(early, quiet) { const M = H.me; if (!M) return; H.me = null; const m = WL.me, tg = M.tg;
    unmark(m, tg); if (tg) flight(tg, m, true); if (!quiet) sfx('hntx');
    send('hntx', M.uid, {});
    if (early && online() && !isLab()) srv('hauntEnd', {to: M.uid}).catch(() => {});
    btnPaint(); }
  function mark(by, tg, endS) { const n = NOW(); by.hntOut = {t0: n, tg}; tg.hnt = {by, t0: n, endS}; flight(by, tg, false); }
  function unmark(by, tg) { if (by && by.hntOut && (!tg || by.hntOut.tg === tg)) by.hntOut = null; if (tg) { if (tg.hnt) tg.hntRest = NOW() + HN.REST; tg.hnt = null; } }

  /* ---------- the victim: on a real phone its own player (H.vic); in the lab, a bot's stand-in phone (H.labVic) ---------- */
  function vc(self, by, endS) { return {self, by, endS, inp: {x: 0, y: 0, m: 0}, tgt: {x: 0, y: 0, m: 0}, lastIn: NOW(), t0: NOW(), mv: false}; }
  async function haunted(by, endS) { const m = WL.me;   // this phone's player is being haunted by `by`
    const no = tell => { unmark(by, m); if (tell) { send('hntx', uidOf(m), {}); if (online() && !isLab()) srv('hauntEnd', {}).catch(() => {}); } };
    if (H.vic || H.me || busy(m) || NOW() < H.restUntil) return no(true);
    if (online() && !isLab()) { try { const s = (await NET.db.ref('haunt/' + NET.uid).get()).val(); if (!s || s.by !== by.uid || sNow() >= +s.end) return no(false); endS = +s.end; } catch (e) { return no(false); } }
    if (H.vic || busy(m)) return no(true);
    H.vic = vc(m, by, endS); JOY.on = false; JOY.m = 0; m.path = []; m.todo = null; m.act = null; WL.sel = null; wlMenu(); H.arm = false;
    vigOn(); sfx('hnt'); WL.shake = .25; btnPaint(); }
  function release(V, early, tell) { if (!V) return; const e = V.self, by = V.by;
    if (V === H.vic) { H.vic = null; H.restUntil = NOW() + HN.REST; vigOff(); sfx('hntx'); e.joyT = null; e.walk = false; if (typeof netMove === 'function') netMove(); }
    else if (V === H.labVic) H.labVic = null;
    unmark(by, e); if (by) flight(e, by, true);
    if (tell) { if (V.self === WL.me) send('hntx', uidOf(e), {}); else recv({k: 'hntx', by: '@bot', to: '@bot'}, e); }
    if (early && tell && V.self === WL.me && online() && !isLab()) srv('hauntEnd', {}).catch(() => {});
    btnPaint(); }
  function steer(V, dt) { const e = V.self, q = V.inp, g = V.tgt;   // move them with the haunter's stick: open ground only, nothing else
    if (NOW() - V.lastIn > 1500) { g.x = g.y = g.m = 0; }                                         // the stick went quiet: they stand still
    const f = Math.min(1, dt * 12); q.x += (g.x - q.x) * f; q.y += (g.y - q.y) * f; q.m += (g.m - q.m) * f;
    V.mv = false; if (q.m < .18) { return; }
    const l = Math.hypot(q.x, q.y) || 1, J = {x: q.x / l, y: q.y / l, m: q.m};
    const [nx, ny] = joyStep(e.x, e.y, J, wlSpd(e) * Math.min(1, .35 + J.m) * dt, (x, y) => wlOk(-1, x, y));
    const moved = Math.hypot(nx - e.x, ny - e.y) > .01; e.x = nx; e.y = ny; e.dir = dirFrom(J.x, J.y); e.walk = moved; V.mv = moved; e.path = []; e.todo = null;
    if (moved) footstep(e, dt, groundAt(e.x, e.y));
    if (e === WL.me) { e.joyT = [e.x + J.x * 14, e.y + J.y * 14]; netMove(); } else { e.wait = 2; } }
  function vicTick(V, dt) { if (!V) return; const e = V.self, by = V.by;
    const gone = V === H.vic ? (online() ? !by || !NET.ents.has(by.uid) || by.loc !== -1 : !by || !(WL.bots || []).includes(by)) : !(WL.bots || []).includes(e);
    if (sNow() >= V.endS + 250) { release(V, false, true); return; }
    if (gone) { release(V, true, false); return; }
    if (V === H.vic && busy(e)) { release(V, true, true); return; }                       // a modal, a fight, a cutscene...: they have their phone back at once
    if (V === H.labVic && (e.ko || e.loc !== -1)) { release(V, true, true); return; }
    if (e !== WL.me) { e.wait = 2; e.act = null; }                                          // (a lab bot: its own wandering waits)
    steer(V, dt); }

  /* ---------- the events (index.html netEvent hands town events to pwNet first: we sit in front of powers.js) ---------- */
  function recv(v, e) { const k = v.k; if (k !== 'hnt' && k !== 'hntj' && k !== 'hntx') return false;
    const tg = entOf(v.to); if (!tg) return true;
    if (k === 'hnt') { if (tg.hnt && tg.hnt.by === e) return true; mark(e, tg, +v.end || sNow() + HN.DUR); if (tg === WL.me) haunted(e, +v.end || sNow() + HN.DUR); return true; }
    if (k === 'hntj') { const V = H.vic; if (tg === WL.me && V && V.by === e && Array.isArray(v.j)) { V.tgt = {x: clamp(+v.j[0] || 0, -1, 1), y: clamp(+v.j[1] || 0, -1, 1), m: clamp(+v.j[2] || 0, 0, 1)}; V.lastIn = NOW(); } return true; }
    // hntx: it is over (from either end)
    if (tg === WL.me && H.vic) { release(H.vic, false, false); return true; }
    if (H.me && H.me.tg === tg) { stop(false); return true; }
    const by = tg.hnt && tg.hnt.by; unmark(by || e, tg); if (by) flight(tg, by, true); return true; }
  function botPhone(v) {   // THE LAB'S STAND-IN PHONE: what the bot's own phone would do with what the haunter sent it
    const bot = H.labBot; if (!bot) return;
    if (v.k === 'hnt') { if (H.labVic || bot.ko || bot.seat || bot.loc !== -1) { sendAsBot(bot, 'hntx'); return; } H.labVic = vc(bot, WL.me, +v.end); bot.path = []; bot.todo = null; bot.act = null; bot.walk = false; return; }
    if (v.k === 'hntj' && H.labVic && Array.isArray(v.j)) { H.labVic.tgt = {x: +v.j[0] || 0, y: +v.j[1] || 0, m: +v.j[2] || 0}; H.labVic.lastIn = NOW(); return; }
    if (v.k === 'hntx' && H.labVic) { H.labVic.self.wait = .5; release(H.labVic, false, false); } }
  function hook() { const p = window.pwNet; if (p && p.hn) return; const f = (v, e) => recv(v, e) || (p ? p(v, e) : false); f.hn = 1; window.pwNet = f; }
  hook(); setInterval(hook, 3000);   // (powers.js may load after this file: sit in front of it again)

  /* ---------- every frame ---------- */
  { const fr = scenes.town.frame; scenes.town.frame = function (dt, t) {
      let saved = null; H.J = null;
      if (H.me) { const J = joyVec(); H.J = J ? {x: J.x, y: J.y, m: J.m} : null; saved = JOY.m; JOY.m = 0; }   // the haunter's stick steers THEM: their own body stays put
      if (H.vic) { JOY.on = false; JOY.m = 0; }
      let r; try { r = fr.call(this, dt, t); } finally { if (saved != null) JOY.m = saved; }
      try { tick(dt); } catch (e) { console.error(e); }
      return r; }; }
  // leaving the town (home, a game, the lobby gone) ends it at once on this phone, even though the town's frame stops running
  { const lv = scenes.town.leave; scenes.town.leave = function () { try { if (H.me) stop(true, true); if (H.vic) release(H.vic, true, true); } catch (e) {} return lv.apply(this, arguments); }; }
  setInterval(() => { try { if (scene !== scenes.town) { if (H.me) stop(true, true); if (H.vic) release(H.vic, true, true); } } catch (e) {} }, 500);
  function tick(dt) { const m = WL.me; if (!m) return;
    if (scene !== scenes.town) { if (H.me) stop(true, true); if (H.vic) release(H.vic, true, true); }
    // the haunter: the clock, the target still there, the stick out ~10 times a second
    const M = H.me;
    if (M) { const tg = M.tg, gone = online() ? !NET.ents.has(M.uid) : !(WL.bots || []).includes(tg);
      if (sNow() >= M.endS) stop(false);
      else if (gone || tg.loc !== -1 || m.loc !== -1 || inRound() || m.ko) stop(true);
      else { const J = H.J, j = J ? [+J.x.toFixed(2), +J.y.toFixed(2), +J.m.toFixed(2)] : [0, 0, 0], s = j.join(','), n = NOW();
        if (n - M.sendT >= HN.SEND && (s !== M.last || n - M.keepT > 400)) { M.sendT = n; M.keepT = n; M.last = s; send('hntj', M.uid, {j}); } } }
    vicTick(H.vic, dt); vicTick(H.labVic, dt); ghostTick();
    if (H.arm && (NOW() - H.armT > 9000 || !canArm())) { H.arm = false; }
    H.camK = clamp(H.camK + (H.me ? dt * 2.6 : -dt * 3.2), 0, 1); if (!H.me && H.camK <= 0) H.camTg = null;
    btnPaint(); if (H.vic) vigDraw(); }

  /* ---------- THE LAB GHOST: a bot haunts YOU (your phone is the victim; the bot's stick wanders) ---------- */
  function ghostTick() { const G = H.labGhost; if (!G) return; const n = NOW();
    if (!H.vic) { if (G.bot.hntOut) G.bot.hntOut = null; H.labGhost = null; return; }
    if (n - G.sendT < HN.SEND) return; G.sendT = n; const a = (n - G.t0) / 1000;
    const j = [Math.cos(a * 1.3) * .9, Math.sin(a * .9 + 1) * .8, a % 3 < 2.3 ? .9 : 0];
    sendAsBot(G.bot, 'hntj', {j: j.map(v => +v.toFixed(2))}); }

  /* ---------- the button: round, across from the stick (rndBtn), his ghost-pirate icon ---------- */
  const st = document.createElement('style');
  st.textContent = `#hauntBtn.sel::before{opacity:1}#hauntBtn.sel img{animation:hnPulse .5s steps(2) infinite}@keyframes hnPulse{50%{filter:brightness(1.6) drop-shadow(0 0 0 #9ff0dc)}}
#hntVig{position:absolute;inset:0;width:100%;height:100%;z-index:60;display:none;image-rendering:pixelated;pointer-events:auto;touch-action:none}#hntVig.on{display:block}`;
  document.head.appendChild(st);
  const btn = rndBtn('hauntBtn', 'haunt', 'Haunt');
  btn.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation();
    if (H.me) { stop(true); return; }
    if (H.arm) { H.arm = false; btnPaint(); return; }
    if (!canArm() || cdLeft()) return; H.arm = true; H.armT = NOW(); sfx('hntarm'); WL.sel = null; wlMenu(); btnPaint(); });
  function btnPaint() { const m = WL.me, show = !!(m && scene === scenes.town && m.loc === -1 && wears(m) && owns() && !inRound() && !H.vic && (online() || isLab()) && !m.car && !m.fly);
    rndShow(btn, show); if (!show) { if (H.arm) H.arm = false; return; }
    const pb = $('#punchBtn'); if (pb && pb.offsetParent && btn.dataset.up !== '1') { btn.dataset.up = '1'; }
    if (pb && getComputedStyle(pb).display !== 'none') { const b = parseFloat(pb.style.bottom || getComputedStyle(pb).bottom); if (b === b) btn.style.bottom = (b + 94) + 'px'; }   // above the punch button when both show
    const dis = !H.me && (!!cdLeft() || busy(m)); if (btn.disabled !== dis) btn.disabled = dis;
    btn.classList.toggle('sel', !!(H.arm || H.me)); }
  // armed: a tap on someone near enough haunts them (in front of the town's own tap: their menu does not open)
  cv.addEventListener('pointerdown', e => { if (!H.arm || scene !== scenes.town) return; const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    let best = null, bd = 26; for (const [o, p] of WL.pos) { if (o === WL.me) continue; const d = Math.hypot(p.x - x, p.y + 18 - y); if (d < bd) { bd = d; best = o; } }
    e.stopImmediatePropagation(); if (best) start(best); else { H.arm = false; btnPaint(); } }, true);

  /* ---------- the camera drifts over to them while you have them ---------- */
  window.hntCam = () => { const m = WL.me, tg = H.camTg; if (!(tg && H.camK > 0 && m && m.loc === -1 && tg.loc === -1)) return null; const k = H.camK * H.camK * (3 - 2 * H.camK); return [m.x + (tg.x - m.x) * k, m.y + (tg.y - m.y) * k]; };   // (w3quest.js: the 3D camera does the same)
  { const v0 = view; view = function (img, cx, cy, ...rest) { const m = WL.me, tg = H.camTg;
      if (tg && H.camK > 0 && m && scene === scenes.town && m.loc === -1 && tg.loc === -1) { const k = H.camK * H.camK * (3 - 2 * H.camK); cx += (tg.x - m.x) * k; cy += (tg.y - m.y) * k; }
      return v0.call(this, img, cx, cy, ...rest); }; }

  /* ---------- how they are drawn ---------- */
  { const wd = wlDraw; wlDraw = function (e, t) { const o = wd(e, t);
      if (e.hntOut) o.alpha = (o.alpha ?? 1) * .55;                                   // the haunter's empty body, left behind
      const V = e === WL.me ? H.vic : H.labVic && H.labVic.self === e ? H.labVic : null; if (V) o.walk = V.mv;   // (the town frame stops them walking: we moved them)
      return o; }; }
  // THE GHOST PIRATE himself: a little see-through, with a faint cold glow round him (his tails drift and he bobs: STACK.ghostpirate rows 0/1, no ground)
  const TOPS = new WeakMap();   // how far above their feet each person's head was drawn last frame (the ghost face hangs over THAT, whatever they wear)
  { const dc = drawChar; drawChar = function (c) { if (!c || c.name !== HN.SKIN) { const r = dc(c); if (r && c && c.e && r.top != null) TOPS.set(c.e, r.top - YP(c.y)); return r; }
      const al = c.alpha ?? 1, fx = XP(c.x), fy = YP(c.y);
      if (c.pose !== 'dead') { lx.save(); lx.globalCompositeOperation = 'lighter'; lx.globalAlpha = .15 * al * (.85 + .15 * Math.sin((c.t || 0) * .004)); lx.drawImage(xGlow('110,255,215', 20), Math.round(fx - 20), Math.round(fy - 46)); lx.restore(); }
      const r = dc(Object.assign({}, c, {alpha: al * .8})); if (r && c.e && r.top != null) TOPS.set(c.e, r.top - fy); return r; }; }
  function flight(a, b, back) { if (!a || !b) return; H.fx.push({a, b, t0: NOW(), back, loc: a.loc}); if (WL.me && a.loc === WL.me.loc && !back) sfx('hntarm'); }
  const ease = k => k * k * (3 - 2 * k);
  /* the 3D world (w3quest.js): ST = a thing standing at (x, y) and the room it needs; what goes from one body to another is drawn over the picture, A3 = where a spot is on the screen */
  const in3 = () => !!(window.W3D && W3D.on && window.W3Q), ST = (x, y, w, h) => ({w3b: [x - w, y - h, w * 2, h + 8]}), OVER = () => in3() ? {x: -99, y: -99, base: 1e9} : {}, A3 = (e, up) => in3() ? W3Q.scr(e.x, e.y, up) : [X(e.x), Y(e.y) - up];
  /* in the 3D world: the ring lies on the ground, the wisps are bits that rise by themselves, the face is a thing over the head, the ghost flies as a light with a tail */
  const TINT = c => [1, 3, 5].map(i => parseInt(c.substr(i, 2), 16)), G3 = [[122, 92, 214], [95, 201, 192], [234, 255, 248]], RND = v => (Math.random() - .5) * v;
  const every = (o, k, t, ms) => { if (t < (o[k] || 0)) return false; o[k] = t + ms; return true; };
  function objs3(m, t) { const n = NOW(), yaw = -W3D.now().H.yaw;
    for (const e of [m, ...(WL.bots || [])]) { if (!e || e.loc !== m.loc) continue;
      if (e.hnt) { const h = e.hnt, el = (n - h.t0) / 1000, k = Math.min(1, el * 2.5), top = -(TOPS.get(e) ?? -40);
        P3.light(e.x, e.y, 16, 30, 1, .5 * k); P3.mark('spook', e.x, e.y, 13, {c: G3, k: 1, a: .9 * k}); if (every(h, 'w3', t, 110)) P3.part(e.x + RND(16), e.y + RND(12), 2, {vx: RND(10), vz: RND(10), vy: top / 1.25, l: 1.3, f: .5, em: 1, s: Math.random() < .5 ? 2 : 1, c: TINT(WISP[Math.random() * 5 | 0])});
        const f = Math.floor(t / 260) % 2, i3 = window.ICON3 && ICON3(FACE[f], 'hntface' + f, {fat: 3}); if (i3) P3.prop(i3, e.x, e.y, (top + 12) * 1.2 + Math.sin(t * .005) * 2 + (1 - k) * 8, {a: yaw + Math.sin(t * .0016) * .3, ns: 1, tint: [159, 240, 220, .16], fade: 1 - k, key: 'hnt' + (e.uid || e.name || 'me')}); }
      if (e.hntOut && e.hntOut.tg && e.hntOut.tg.loc === e.loc) { const b = e.hntOut.tg, s = Math.sin(t * .003) * 5; P3.vol('tube', e.x, e.y, 18, 1.2, {c: G3, k: 1, a: .6, via: [(e.x + b.x) / 2 + s, (e.y + b.y) / 2 - s * .6, 34 + Math.min(40, Math.hypot(b.x - e.x, b.y - e.y) * .3) + Math.cos(t * .004) * 4], to: [b.x, b.y, 22], tip: .8, bands: 6}); } }
    for (let i = H.fx.length - 1; i >= 0; i--) { const f = H.fx[i], el = (n - f.t0) / 1000, T = f.back ? .5 : .65; if (el > T + .35) { H.fx.splice(i, 1); continue; } if (f.loc !== m.loc) continue; const q = ease(Math.min(1, el / T)), x = f.a.x + (f.b.x - f.a.x) * q, y = f.a.y + (f.b.y - f.a.y) * q, h = 20 + Math.sin(q * Math.PI) * 30;
      if (el < T) { P3.prop('nxwisp' + Math.floor(t / 90) % 2, x, y, h, {ns: 1, a: t * .01, s: 1.1, tint: [200, 255, 240, .85], key: 'hfl' + i}); P3.light(x, y, h, 26, 1, .8); if (every(f, 'w3', t, 22)) P3.part(x + RND(3), y + RND(3), h + RND(3), {vx: RND(8), vz: RND(8), vy: RND(8), l: .6, f: .4, em: 1, s: 2, c: TINT(WISP[Math.random() * 5 | 0])}); }
      else if (!f.b3) { f.b3 = 1; P3.burst(f.b.x, f.b.y, 20, 12, {v: 60, up: 20, g: 20, l: .5, em: 1, c: [[159, 240, 220], [255, 255, 255], [180, 156, 255]]}); } }
    if (H.arm) for (const e of WL.bots || []) if (e && e.loc === m.loc && canTake(e)) P3.mark('spook', e.x, e.y, 11, {c: G3, k: 1, a: .9}); }
  function objs(m, t, add) { if (in3() && window.P3 && P3.on()) { objs3(m, t); return; } const n = NOW();
    for (const e of [m, ...(WL.bots || [])]) { if (!e || e.loc !== m.loc) continue;
      if (e.hnt) { const h = e.hnt, el = (n - h.t0) / 1000, k = Math.min(1, el * 2.5);
        add.push({img: BLANK, x: 0, y: 0, base: e.y - .5, glow: true, ...ST(e.x, e.y - .5, 18, 12), after() { ring(e.x, e.y, t, k, 13, 5); }});
        add.push({img: BLANK, x: 0, y: 0, base: e.y + 1.5, glow: true, ...ST(e.x, e.y + 1.5, 24, 90), after() { const fx = X(e.x), fy = Y(e.y);
          const top = TOPS.get(e) ?? -40;
          for (let i = 0; i < 10; i++) { const p = ((t / 1300) + i / 10) % 1, wx = Math.round(fx + Math.sin(i * 2.3 + t / 420) * (7 + p * 6)), wy = Math.round(fy - 2 + p * (top + 6));
            lx.globalAlpha = k * Math.min(1, (1 - p) * 1.6) * .95; lx.fillStyle = WISP[(i + (p > .5 ? 2 : 0)) % WISP.length]; const s = p < .55 ? 2 : 1; lx.fillRect(wx, wy, s, s); }
          const fc = FACE[Math.floor(t / 260) % 2], hy = Math.round(fy + top - 12 - fc.height + Math.sin(t * .005) * 2 - (1 - k) * 8);   // over their name
          lx.globalAlpha = .88 * k; lx.drawImage(fc, Math.round(fx - fc.width / 2), hy); lx.globalAlpha = 1; }}); }
      if (e.hntOut && e.hntOut.tg && e.hntOut.tg.loc === e.loc) { const a = e, b = e.hntOut.tg;   // the wisp that joins the empty body to the one it has
        add.push({img: BLANK, x: 0, y: 0, base: Math.max(a.y, b.y) + 1, ...OVER(), after() { const [ax, ay] = A3(a, 18), [bx, by] = A3(b, 22), L = Math.hypot(bx - ax, by - ay), N = Math.max(3, Math.floor(L / 3));
          for (let i = 1; i < N; i++) { const q = i / N, s = Math.sin(q * Math.PI), w = Math.sin(q * 9 - t * .008) * 3 * s; if ((i + Math.floor(t / 90)) % 3 === 0) continue;
            lx.globalAlpha = .6 * s + .3; lx.fillStyle = i % 4 ? '#9ff0dc' : '#b49cff'; lx.fillRect(Math.round(ax + (bx - ax) * q + w * .6), Math.round(ay + (by - ay) * q - s * 10 + w), 1, 1); }
          lx.globalAlpha = 1; }}); } }
    // the ghost flying out of one body into the other (and home again)
    for (let i = H.fx.length - 1; i >= 0; i--) { const f = H.fx[i], el = (n - f.t0) / 1000, T = f.back ? .5 : .65; if (el > T + .35) { H.fx.splice(i, 1); continue; } if (f.loc !== m.loc) continue;
      add.push({img: BLANK, x: 0, y: 0, base: 1e5, ...OVER(), after() { const [ax, ay] = A3(f.a, 20), [bx, by] = A3(f.b, 20), cx = (ax + bx) / 2, cy = Math.min(ay, by) - 34;
          const at = q => [(1 - q) * (1 - q) * ax + 2 * (1 - q) * q * cx + q * q * bx, (1 - q) * (1 - q) * ay + 2 * (1 - q) * q * cy + q * q * by];
          const head = ease(Math.min(1, el / T));
          for (let j = 0; j < 16; j++) { const q = head - j * .035; if (q < 0 || el > T + .3) continue; const [x, y] = at(q), wob = Math.sin(j * 1.7 + n * .02) * (j * .25);
            lx.globalAlpha = Math.max(0, 1 - j / 16) * (el > T ? Math.max(0, 1 - (el - T) / .3) : 1); lx.fillStyle = WISP[Math.min(4, j >> 2)]; const s = j < 3 ? 3 : j < 8 ? 2 : 1; lx.fillRect(Math.round(x + wob) - (s >> 1), Math.round(y) - (s >> 1), s, s); }
          if (el > T) { const p = (el - T) / .35; for (let j = 0; j < 10; j++) { const a2 = j / 10 * TAU, d = 4 + p * 14; lx.globalAlpha = 1 - p; lx.fillStyle = j % 2 ? '#9ff0dc' : '#ffffff'; lx.fillRect(Math.round(bx + Math.cos(a2) * d), Math.round(by + Math.sin(a2) * d * .6), 1, 1); } }
          lx.globalAlpha = 1; }}); }
    // armed: a cold ring under everyone you could haunt
    if (H.arm) for (const e of WL.bots || []) if (e && e.loc === m.loc && canTake(e)) add.push({img: BLANK, x: 0, y: 0, base: e.y - .5, glow: true, ...ST(e.x, e.y - .5, 16, 11), after() { ring(e.x, e.y, t, 1, 11, 4); }}); }
  function ring(wx, wy, t, k, rx, ry) { const fx = X(wx), fy = Y(wy), N = 44, sp = t * .004;   // a dotted ring on the ground, purple and teal chasing round
    for (let i = 0; i < N; i++) { const a = i / N * TAU; if ((i + Math.floor(t / 110)) % 4 === 3) continue; lx.globalAlpha = .85 * k; lx.fillStyle = Math.sin(a * 2 + sp * 3) > 0 ? '#5fc9c0' : '#7a5cd6';
      lx.fillRect(Math.round(fx + Math.cos(a) * rx), Math.round(fy + Math.sin(a) * ry), 1, 1); }
    lx.globalAlpha = 1; }
  { const ds = drawScene; drawScene = function (people, occ, img, o) { const m = WL.me;
      if (m && scene === scenes.town && m.loc === -1 && (H.fx.length || H.arm || [m, ...(WL.bots || [])].some(e => e && (e.hnt || e.hntOut)))) { const add = []; try { objs(m, NOW(), add); } catch (er) { console.error(er); } if (add.length) o = [...(o || []), ...add]; }
      return ds.call(this, people, occ, img, o); }; }

  /* ---------- THE VICTIM'S SCREEN: a cold purple-teal vignette, dithered in the game's own pixels, wisps curling in from the edges. It takes every tap ---------- */
  const VG = {cv: null, x: null, W: 0, H: 0, P: [], on: false, t0: 0, off: 0, id: null};
  function vigOn() { if (!VG.cv) { VG.cv = document.createElement('canvas'); VG.cv.id = 'hntVig'; $('#phone').appendChild(VG.cv); VG.x = VG.cv.getContext('2d');
      for (const k of ['pointerdown', 'pointerup', 'click', 'touchstart']) VG.cv.addEventListener(k, e => { e.preventDefault(); e.stopPropagation(); }, {passive: false}); }
    VG.on = true; VG.t0 = NOW(); VG.off = 0; VG.P = []; VG.cv.classList.add('on'); vigDraw(); }
  function vigOff() { VG.off = NOW(); setTimeout(() => { if (VG.off && VG.cv) { VG.cv.classList.remove('on'); VG.on = false; } }, 420); }
  function vigDraw() { if (!VG.cv) return; const ph = $('#phone'), G = typeof S !== 'undefined' && typeof DPR !== 'undefined' && S / DPR > 0 ? S / DPR : 2, W = Math.ceil(ph.clientWidth / G), Hh = Math.ceil(ph.clientHeight / G);   // one dot = one of the game's own pixels
    if (VG.W !== W || VG.H !== Hh) { VG.W = VG.cv.width = W; VG.H = VG.cv.height = Hh; VG.cv.style.width = W * G + 'px'; VG.cv.style.height = Hh * G + 'px'; VG.id = VG.x.createImageData(W, Hh); }
    const n = NOW(), t = n / 1000, kin = Math.min(1, (n - VG.t0) / 450), kout = VG.off ? Math.max(0, 1 - (n - VG.off) / 400) : 1, K = kin * kout, d = VG.id.data;
    d.fill(0); const cx = W / 2, cy = Hh / 2;
    for (let y = 0; y < Hh; y++) for (let x = 0; x < W; x++) { const dx = (x - cx) / cx, dy = (y - cy) / cy, r = Math.sqrt(dx * dx * .9 + dy * dy * 1.1);
      const wob = .04 * Math.sin(Math.atan2(dy, dx) * 5 + t * 2.2) + .03 * Math.sin(y * .21 + t * 3), v = (r - .66 + wob) / .5 * K; if (v <= 0) continue;
      const b = (BAYER[(y & 3) * 4 + (x & 3)] + .5) / 16; if (v < b) continue;
      const deep = v > b + .45, mixT = .5 + .5 * Math.sin(Math.atan2(dy, dx) * 2 - t * 1.4 + r * 3), C = mixT > .5 ? TEAL : PURP, i = (y * W + x) * 4;
      d[i] = deep ? C[0] * .55 : C[0]; d[i + 1] = deep ? C[1] * .55 : C[1]; d[i + 2] = deep ? C[2] * .6 : C[2]; d[i + 3] = deep ? 235 : 170; }
    VG.x.putImageData(VG.id, 0, 0);
    // wisps: born at the edges, drifting in and curling, fading
    if (K > .5 && VG.P.length < 26 && Math.random() < .5) { const s = Math.floor(Math.random() * 4), u = Math.random();
      VG.P.push({x: s === 0 ? 0 : s === 1 ? W - 1 : u * W, y: s === 2 ? 0 : s === 3 ? Hh - 1 : u * Hh, a: 0, l: 1.2 + Math.random() * 1.4, ph: Math.random() * 6, c: Math.floor(Math.random() * 5)}); }
    const x = VG.x; for (let i = VG.P.length - 1; i >= 0; i--) { const p = VG.P[i]; p.a += 1 / 60; if (p.a > p.l) { VG.P.splice(i, 1); continue; }
      const dx = cx - p.x, dy = cy - p.y, L = Math.hypot(dx, dy) || 1, sw = Math.sin(p.a * 4 + p.ph); p.x += (dx / L * 9 - dy / L * sw * 14) / 60; p.y += (dy / L * 9 + dx / L * sw * 14) / 60;
      x.globalAlpha = Math.min(1, p.a * 3, (p.l - p.a) * 2) * K; x.fillStyle = WISP[p.c]; x.fillRect(Math.round(p.x), Math.round(p.y), 1, 1); if (p.c < 2) x.fillRect(Math.round(p.x - dx / L), Math.round(p.y - dy / L), 1, 1); }
    x.globalAlpha = 1; }

  /* ---------- the lab ---------- */
  function labBot(near) { const m = WL.me, bots = (WL.bots || []).filter(b => b && !b.remote && !b.ko && !b.seat); if (!bots.length) return null;
    bots.sort((a, b) => Math.hypot(a.x - m.x, a.y - m.y) - Math.hypot(b.x - m.x, b.y - m.y)); const b = bots[0];
    if (near && (b.loc !== -1 || Math.hypot(b.x - m.x, b.y - m.y) > 70)) { const q = nearOk(-1, m.x + 46, m.y + 6); b.loc = -1; b.x = q[0]; b.y = q[1]; b.path = []; b.todo = null; b.act = null; }
    b.wait = 3; return b; }
  window.hauntLab = (k, uid) => { if (!isLab()) { toast('Only in the lab on this computer'); return; }
    if (scene !== scenes.town) { toast('Go out into the town first'); return; }
    const m = WL.me; if (m.loc !== -1) { toast('Go outside first'); return; }
    if (k === 'at') { const tg = online() ? NET.ents.get(uid) : null; if (!tg) { toast('Nobody with that id here'); return; } H.cdUntil = 0; start(tg); return H; }   // two tabs: haunt that player now
    if (k === 'reset') { H.cdUntil = 0; H.restUntil = 0; for (const e of [m, ...(WL.bots || [])]) if (e) e.hntRest = 0; toast('Haunt clocks reset'); return H; }
    if (online()) { toast('In a lobby: use a second tab (?lab&p=2) as the other phone'); }
    if (k === 'try') { if (window.lootLab) lootLab('ghost'); H.cdUntil = 0; const b = online() ? null : labBot(true); if (!online()) { if (!b) { toast('No lab players here'); return; } b.hntRest = 0; H.labBot = b; b.uid = '@bot'; setTimeout(() => start(b), 350); } else { H.arm = true; H.armT = NOW(); btnPaint(); } return H; }
    if (k === 'me') { if (online()) return; const b = labBot(true); if (!b) { toast('No lab players here'); return; } H.labBot = b; b.uid = '@bot'; H.restUntil = 0;
      const end = sNow() + HN.DUR; recv({k: 'hnt', by: '@bot', to: '@me', end}, b); H.labGhost = {bot: b, t0: NOW(), sendT: 0}; return H; }
    return H; };
  window.hauntState = () => H;
  if (typeof LAB !== 'undefined' && LAB) { const add = () => { const g = document.querySelector('#seaLabModal .slg'); if (!g) return false;
      for (const [n, k] of [['Haunt: try on a lab player', 'try'], ['Haunt: a lab ghost haunts you', 'me'], ['Haunt: reset clocks', 'reset']]) { const b = document.createElement('button'); b.className = 'btn dark'; b.textContent = n;
        b.onclick = () => { document.querySelectorAll('.modal.on').forEach(q => q.classList.remove('on')); try { hauntLab(k); } catch (e) { console.error(e); toast(e.message); } }; g.appendChild(b); } return true; };
    if (!add()) { const iv = setInterval(() => { if (add()) clearInterval(iv); }, 500); } }
})();
