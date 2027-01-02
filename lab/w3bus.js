/* ================= THE BUS TO PARKVILLE (23 Dec 2026) =================
   Chris: "i cant get on the bus. it just makes me walk on top of it".
   The yellow bus comes to the stop by the town's crossing on the hour (island/actors.js drives it, by the game's clock). Its door open: walk in, tap the bus, or press the round button.
   At midnight the ghost bus has this stop, for the ones who may ride it (w3quest.js): then the yellow one misses that hour and is back at one.
   It takes you off the screen, and you ride into Parkville: the whole suburb (island/park.js) in a frame of its own, with you in your own outfit. Its bus brings you back to this stop.
   24 Dec 2026, his ask ("when I'm going to Parkville the UI is not there ... so the whole game just feels fluid and consistent in all areas"): the frame used to lie on top of everything, so it hid the game's buttons.
   Now it lies under them, like any other place, and the game's own stick, menu, chat, quests, clock, coins, map, shop and daily work there. drive() below is how the two talk. */
if (window.W3D) (() => {
  const W3 = W3D, P = W3.places, PKV = 100 + HALLS.length;
  HALLS.push({k: 'parkville', name: 'Parkville', step: 'stone', door: [-999, -999], spawn: [2, 2, 'front'], out: true, spots: [], hint: ' ', back: [368, 1108]});
  const HP = HALLS[PKV - 100]; Object.assign(HP, {g: new Uint8Array(1), m: new Uint8Array(1), w: 1, h: 1, gs: 4, gw: 1, gh: 1});
  HP.frame = (m, people) => { drive(); lx.fillStyle = '#04040e'; lx.fillRect(0, 0, cam.lw + 2, cam.lh + 2);
    /* what somebody says goes over their head there too: where the heads are, in the game's own numbers */
    const H = new Map(); let L = null; try { const I = el && el.contentWindow.PARKIN; L = I && D0.st !== 'load' && D0.st !== 'away' && I.heads(); } catch (e) {} if (!L) return H;
    for (const p of people || []) { const q = L[p.e === m ? 'me' : p.e.uid]; if (q) H.set(p, {cx: q[0] * DPR / S + (cam.fx || 0), top: q[1] * DPR / S + (cam.fy || 0)}); } return H; }; HP.joy = () => true; HP.tap = () => true;

  /* ---------- whose block is whose, the houses, and the friends who are there ----------
     worlds/{wid}/park = {uid: block} is listened to for as long as you are in that world (it is a few words). The houses, parkhome/{uid}, only while you are in Parkville; yours once, before that.
     Only the server writes either (functions/park.js) */
  const PRK = {wid: null, ref: null, map: null, h: new Map(), out: null, pend: {}, pt: 0, ask: 0, fake: null,
    order: [1, 5, 6, 7, 8, 9, 10, 11, 0, 2, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21],
    get on() { return !LABLOCAL && NET.on && !!NET.db && !!WALLET.uid; },
    watch() { if (LABLOCAL) return; const w = NET.on && NET.world || null; if (PRK.wid !== w) { if (PRK.ref) PRK.ref.off(); PRK.ref = null; PRK.wid = w; PRK.map = null; PRK.ask = 0; if (w) { PRK.ref = NET.db.ref('worlds/' + w + '/park'); PRK.ref.on('value', s => { if (PRK.wid === w) PRK.map = s.val() || {}; }, () => {}); } }
      if (!PRK.on || !WALLET.ok || !WALLET.pk) return; PRK.mine();
      if (w && PRK.map && PRK.map[WALLET.uid] == null && performance.now() > PRK.ask) { PRK.ask = performance.now() + 60000; srvAsk('pkIn', {wid: w}).catch(() => {}); } },
    /* your own house, once: until it has come, nothing may be written over it (house() is undefined) */
    mine() { const u = WALLET.uid, r = PRK.h.get(u); if (r) return; const q = {wait: 1}; PRK.h.set(u, q); NET.db.ref('parkhome/' + u).get().then(s => { q.v = s.val(); q.wait = 0; }, () => { setTimeout(() => PRK.h.delete(u), 5000); }); },
    others() { if (LABLOCAL) return PRK.fake ? PRK.fake.lots() : []; const M = PRK.map || {}, W_ = typeof WORLD !== 'undefined' && WORLD.wid === PRK.wid ? WORLD.members || {} : {}; return Object.keys(M).filter(u => u !== WALLET.uid && W_[u] && PRK.order.includes(M[u])).map(u => [u, M[u]]); },
    lots() { const L = PRK.others(), used = new Set(L.map(q => q[1])), pk = WALLET.pk; let me = null; if (pk) { const m = PRK.map && PRK.map[WALLET.uid]; me = m != null && !used.has(m) ? m : PRK.order.includes(pk.l) && !used.has(pk.l) ? pk.l : PRK.order.find(l => !used.has(l)); } return {me, L}; },
    house(uid) { if (LABLOCAL) return uid ? PRK.fake && PRK.fake.house(uid) : undefined; const r = PRK.h.get(uid || WALLET.uid); return !r || r.wait ? undefined : uid ? r : r.v; },
    go() { PRK.watch(); if (!PRK.on) return; for (const [u] of PRK.others()) PRK.see(u); },
    see(u) { if (PRK.h.has(u)) return; const r = {on: 0, o: null, wait: 1}; r.ref = NET.db.ref('parkhome/' + u + '/o'); PRK.h.set(u, r); r.ref.on('value', s => { r.o = s.val(); r.on++; r.wait = 0; }, () => { r.wait = 0; }); },
    /* what is behind a friend's door: asked for when you walk up to it. undefined = on its way, null = as it was sold */
    inside(u, old = 20000) { if (LABLOCAL) return PRK.fake ? PRK.fake.inside(u) : null; const r = PRK.h.get(u); if (!r) { PRK.see(u); return undefined; } const n = performance.now(); if (!r.ii && (r.it === undefined || n - r.it > old)) { r.ii = 1; NET.db.ref('parkhome/' + u + '/i').get().then(s => { r.i = s.val(); r.it = performance.now(); r.ii = 0; }, () => { if (r.i === undefined) r.i = null; r.it = performance.now(); r.ii = 0; }); } return r.i; },
    /* kept a few seconds after you stop building, and when you leave. What went up is written down, so this phone knows it need not send it again (estate.js esPull) */
    save(k, s, h) { if (!PRK.on) return; PRK.pend[k] = [s, h]; clearTimeout(PRK.pt); PRK.pt = setTimeout(PRK.flush, 4000); },
    flush() { clearTimeout(PRK.pt); const P_ = PRK.pend, u = WALLET.uid, d = {}; PRK.pend = {}; for (const k in P_) d[k] = P_[k][0]; if (!Object.keys(d).length || !PRK.on) return;
      srvAsk('pkSave', d).then(r => { let U = null; try { U = JSON.parse(LABSTORE.getItem('m2_pk_up') || 'null'); } catch (e) {} if (!U || U.u !== u) U = {u}; const own = PRK.h.get(u); for (const k in P_) { U[k] = [r.at, P_[k][1]]; if (own && !own.wait) { own.v = own.v || {}; own.v[k] = P_[k][0]; own.v[k + 'a'] = r.at; } } try { LABSTORE.setItem('m2_pk_up', JSON.stringify(U)); } catch (e) {} },
        e => { console.warn('house', e && e.message); for (const k in P_) if (!PRK.pend[k]) PRK.pend[k] = P_[k]; if (el) PRK.pt = setTimeout(PRK.flush, 15000); }); },
    nameOf(u) { if (LABLOCAL) { const f = PRK.friends().find(q => q.uid === u); return f ? f.name : 'Friend'; } const e = NET.ents.get(u), m = typeof WORLD !== 'undefined' && (WORLD.members || {})[u]; return e ? wlName(e) : typeof plName === 'function' ? plName(u, m && m.n) : m && m.n || 'Friend'; },
    ent: uid => LABLOCAL && PRK.fake ? PRK.fake.ent(uid) : NET.ents.get(uid),
    friends() { if (LABLOCAL) return PRK.fake ? PRK.fake.friends() : []; const L = []; for (const [uid, e] of NET.ents) if (e.loc === PKV && e.pv && typeof e.pv === 'object') L.push({uid, name: wlName(e), pv: e.pv, s: e.ms, sk: (e.skin || '') + '|' + (PEOPLE[e.i] ? PEOPLE[e.i].skin : '')}); if (el) for (const [u] of PRK.others()) PRK.see(u); return L; },
    end() { PRK.flush(); PRK.out = null; for (const [u, r] of PRK.h) if (r.ref) { r.ref.off(); PRK.h.delete(u); } }};
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') PRK.flush(); });
  window.parkOut = () => el && WL.me && WL.me.loc === PKV ? PRK.out : null; window.PRK_ = PRK;

  let R = null, el = null;   // R: getting on ('on') or off ('off') the bus right now
  const live = () => { const m = WL.me, f = W3.F[P[-1].t]; return m && !W3.dead && scene === scenes.town && m.loc === -1 && f && f.ok && f.H ? f.H : null; };
  const door = H => { const b = H.bus(); if (!b) return null; const d = P[-1].from(b.door[0], b.door[1]); return {b, x: d[0], y: d[1]}; };
  const free = m => !R && !WL.fading && !m.ko && !m.seat && !m.car && !m.ab && !isFly(m);
  const near = (m, D, r) => Math.abs(m.x - D.x) < r && m.y > D.y - 4 && m.y < D.y + r;

  /* ---------- on ---------- */
  function board() { const m = WL.me, H = live(), D = H && door(H); if (!D || !D.b.on || !free(m)) return false;
    m.path = []; m.todo = null; m.act = null; WL.sel = null; try { wlMenu(); } catch (e) {} WL.fading = true; R = {k: 'on', t: 0, D, a: [m.x, m.y]}; return true; }
  /* ---------- there ---------- */
  HP.enter = () => { R = null; try { PRK.go(); } catch (e) { console.warn('parkville', e); } W3.aboard = false; close(); W3.only(W3.lean ? null : W3.F[P[-1].t]);   /* (28 Dec 2026: room for Parkville, only the town waits for you) */
    el = document.createElement('iframe'); el.id = 'parkFrame'; el.title = 'Parkville'; el.allow = 'autoplay'; el.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;border:0;z-index:0;background:#04040e'; D0.st = ''; $('#phone').classList.add('parkAway');
    const sp = PRK.spot; PRK.spot = null;   /* (the phone lab's jumps: straight to a block, no bus to wait for) */
    el.src = `lab-world.html?parkville=1&ingame=1&${sp ? 'spot=' + sp : 'by=bus'}${LABLOCAL ? '' : '&live=1'}&at=${((gameClock().f + .0005) % 1).toFixed(4)}&v=${JSV}`; el.onload = () => { try { el.contentWindow.focus(); } catch (e) {} }; $('#c').after(el); };
  const close = () => { if (window.PHOTO) PHOTO.bar(null); if (el) { try { const I = el.contentWindow.PARKIN; if (I) I.bye(); } catch (e) {} W3.toss(el); el = null; PRK.end(); if (window.sleepPark) sleepPark(false); try { window.focus(); } catch (e) {} } $('#phone').classList.remove('parkAway', 'parkBusy', 'parkCap'); };
  /* ---------- and back ---------- */
  /* on a phone Parkville goes before the town comes in (w3d.js, clear). And if the town never came: once more */
  W3.shut = () => { if (el && WL.me && WL.me.loc === PKV) close(); }; setInterval(() => { const m = WL.me; if (m && m.loc === PKV && !el && !WL.fading && scene === scenes.town) wlDoor(-1); }, 2700);
  window.PARKBUS = {loc: PKV, board, get state() { return R && R.k; }, home() { const m = WL.me; if (!m || m.loc !== PKV) { close(); return; } WL.fading = false; wlDoor(-1); }, look: uid => uid ? look(PRK.ent(uid)) : look(WL.me),
    /* who lives there and who is there (island/estate.js) */
    uid: () => LABLOCAL ? 'lab' : WALLET.uid, wallet: () => WALLET.raw || {}, lots: () => PRK.lots(), house: uid => PRK.house(uid), inside: uid => PRK.inside(uid), save: (k, s, h) => PRK.save(k, s, h), friends: () => PRK.friends(), nameOf: u => String(PRK.nameOf(u) || 'Friend').slice(0, 24), send: o => { PRK.out = o; netMove(); },
    /* what Parkville asks the game (island/park.js, INGAME) */
    /* fishing there is the lake's: your rod, your bait, your bag, your book */
    fish: (op, d) => fop(op, d), fishLog: i => { const L = FISH.log[FISHES[i].id]; return L ? {n: L.n, best: L.best} : {n: 0, best: 0}; },
    fishGot: r => { const K = FISHES[r.k], L = FISH.log[K.id] || (FISH.log[K.id] = {n: 0, best: 0}); L.n++; L.best = Math.max(L.best, r.cm); fishSaveLog(); if (r.plaque) { FISH.plaque = 1; setTimeout(fishPlaque, 2600); } try { brag('fish', {fk: r.k, cm: r.cm}); netMove(); } catch (e) {} return fishPay(r.g); },
    rods: then => { const n = fishLook(), id = KIT.rod, {ten, reel, win, luck, range} = fishRod(), rod = {id, ten, reel, win, luck, range}, T = FISH.rods && FISH.rods[n], V = ['', '-side']; if (!T || !V.every(v => T[id + v])) return then({rod});
      Promise.all(V.map(v => new Promise((ok, no) => { const im = new Image(); im.onload = () => ok(im); im.onerror = no; im.src = `assets/fishing/rods/${n}-${id}${v}.png`; }))).then(I => { const S = {}, cut = (im, k, flip) => { const c = mk(64, im.height), x = c.getContext('2d', {willReadFrequently: true}); if (flip) { x.translate(64, 0); x.scale(-1, 1); } x.drawImage(im, -k * 64, 0); return x.getImageData(0, 0, 64, im.height).data; };
        I.forEach((im, v) => { const a = cut(im, 0); let foot = im.height; while (foot > 1 && !a.subarray((foot - 1) * 256, foot * 256).some((q, i) => i % 4 === 3 && q > 40)) foot--; for (let k = 0; k < 9; k++) for (const f of v ? [0, 1] : [0]) S['rod_' + (v ? f ? 'left' : 'right' : 'back') + '_' + k] = {w: 64, h: foot, d: cut(im, k, f)}; });
        then({rod, S, tip: {back: T[id], side: T[id + '-side']}}); }, () => then({rod})); },
    lab: LABLOCAL, icon: (k, s) => ic(k, s, 'solo'), ctx: () => { try { return sndCtx() ? SND.ctx : null; } catch (e) { return null; } }, name: () => wlName(WL.me), coins: () => coins | 0, own: () => WALLET.ok ? WALLET.pk || null : undefined, buy: (op, d) => srv(op, op === 'pkLot' && NET.world ? {...d, wid: NET.world} : d), say: s => wlSay(s, 'bad'),
    /* somebody's photo on a wall (photo.js, island/photos.js): yours, a small one (null while it is fetched), held up big, the window. told: what Parkville does when one comes or goes */
    photo: window.PHOTO ? {me: () => PHOTO.me(), list: () => PHOTO.list(), ok: () => LABLOCAL || !!WALLET.ok, small: n => PHOTO.small(n), size: k => PHOTO.size(k), deep: (k, w, h, x, y) => PHOTO.deep(k, w, h, x, y), have: n => PHOTO.have(n), last: k => PHOTO.last(k), bar: o => PHOTO.bar(o), view: n => PHOTO.view(n), up: () => PHOTO.up(), icon: () => PHOTO.icon(), told: o => { PHOTO.park = o; }} : null,
    keep: l => { if (window.LABBANK) LABBANK.edit(w => { w.pk = {l, t: Date.now(), r: {}}; }); }, sleep: on => { if (window.sleepPark) sleepPark(on); }, asleep: () => !!(window.sleepPark && sleepPark())};
  { const wa = walletApply; walletApply = function (w) { WALLET.pk = (w && w.pk) || null; WALLET.raw = w; return wa.apply(this, arguments); }; }
  /* ---------- the game and Parkville, every picture ---------- */
  const D0 = {st: '', t: 0, sk: '', cam: ''}, css = document.createElement('style'); css.textContent = `#phone#phone#phone.parkAway :is(#townHud,#townHud *,#menuBtn,#chatBtn,#pqBtn,#mapBtn,#joy,#chatPop,.rndBtn){visibility:hidden!important;pointer-events:none!important}#phone#phone#phone.parkBusy #joy{visibility:hidden}#phone#phone#phone.parkCap #joy{opacity:0;visibility:hidden}#phone#phone.land.parkCap #townHud#townHud .tpanel{visibility:hidden}`; document.head.append(css);
  { const hb = window.hudBusy; window.hudBusy = m => (el && D0.st === 'busy') || (hb ? hb(m) : false); }   // fishing: the row of buttons gets out of the way, as at the lake
  /* (1 Jan 2027, Chris: "coming back from Parkville, the HUD disappears in the town") on a phone Parkville is thrown away before the town is in, and one more picture of it used to say "still loading, hide the buttons" with nobody left to take that back */
  function drive() { if (!el) return; let I = null; try { I = el && el.contentWindow.PARKIN; } catch (e) {} const st = I ? I.state : 'load', ph = $('#phone'), n = performance.now();
    if (st !== D0.st) { const was = D0.st; D0.st = st; ph.classList.toggle('parkAway', st === 'load' || st === 'away'); ph.classList.toggle('parkBusy', st === 'busy'); ph.classList.toggle('parkCap', st === 'talk'); if (was === 'load' || was === '') { if (st !== 'load') placeShow(PKV); } D0.t = 0; }
    if (!I) return; const win = document.querySelector('.modal.on,#camCard.on,#chatBox.on'), pe = win ? 'none' : ''; if (el.style.pointerEvents !== pe) el.style.pointerEvents = pe;   // an open window: a tap beside it is the game's
    const J = JOY.on && JOY.m > .18 && (!win || win.id === 'chatBox') && st !== 'load' && st !== 'away' ? JOY : null; I.stick(J ? J.x * J.m : 0, J ? J.y * J.m : 0);
    if (st === 'load' || n - D0.t < 400) return; D0.t = n; if (!WL.me) return; I.time(gameClock().f); I.sound(SND.on);
    const m = WL.me, sk = (m.skin || '') + '|' + (m.i != null && PEOPLE[m.i] ? PEOPLE[m.i].skin : '') + '|' + PEOPLE[0].skin + '|' + KIT.rod + (FISH.rods ? 1 : 0); if (sk !== D0.sk || D0.el !== el) { if (I.look()) { D0.sk = sk; D0.el = el; } }
    const cap = $('#talkCap') || (typeof sayEl === 'function' && sayEl()), pb = probe(), r = ph.getBoundingClientRect(), q = pb.getBoundingClientRect(), up = Math.max(0, r.bottom - el.getBoundingClientRect().bottom); /* (the phone lab's bar: Parkville ends above it, so it counts from there) */ I.place(Math.round(r.bottom - q.bottom - up), Math.round(r.right - q.right), LAND ? Math.max(8, (cap && parseFloat(getComputedStyle(cap).bottom) || 14) - up) : joyFixed() + 6 - up, LAND ? 19 : 23);
    if (!win && !typing() && document.activeElement !== el) { try { el.contentWindow.focus(); } catch (e) {} } }   // the keys of a computer go on working after a button
  const typing = () => { const a = document.activeElement; return !!a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName); };
  let pbE = null; const probe = () => { if (!pbE) { pbE = document.createElement('div'); pbE.style.cssText = 'position:absolute;width:0;height:0;right:calc(22px + var(--sr,0px));bottom:var(--sA);pointer-events:none'; $('#phone').append(pbE); } return pbE; };
  W3.alt = () => { if (!el || !WL.me || WL.me.loc !== PKV) return null; try { return el.contentWindow.PARKIN || null; } catch (e) { return null; } };   // the menu's Camera (w3d.js)
  { const wi = wlDoorIn; wlDoorIn = function (ci) { const was = WL.me && WL.me.loc, r = wi.apply(this, arguments); if (was === PKV && ci !== PKV) { close(); const H = ci === -1 && live(); if (H) { H.busCome(); W3.aboard = true; R = {k: 'off', t: 0}; } } return r; }; }
  setInterval(() => { try { PRK.watch(); } catch (e) {} if (el && (scene !== scenes.town || !WL.me || WL.me.loc !== PKV)) { close(); } if (R && !live()) { R = null; W3.aboard = false; } }, 400);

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
  const btn = rndBtn('busBtn', 'bus', 'Get on'); btn.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); if (window.GHOSTB && GHOSTB.at(WL.me) ? GHOSTB.board() : board()) sfx('click'); });   // (2 Jan 2027: the ghost bus has the same button, w3quest.js)
  { const fr = scenes.town.frame; scenes.town.frame = function () { const r = fr.apply(this, arguments); try { const H = live(), m = WL.me, D = H && door(H), on = !!(H && (D && D.b.on && free(m) && near(m, D, 32) || window.GHOSTB && GHOSTB.at(m)) && !document.querySelector('.modal.on')); if (btn.classList.contains('on') !== on) btn.classList.toggle('on', on);
      if (on) { const pb = $('#punchBtn'); if (!btn.style.getPropertyValue('--pb')) { const v = pb.style.getPropertyValue('--pb'); if (v) btn.style.setProperty('--pb', v); } if (getComputedStyle(pb).display !== 'none') { const b = parseFloat(getComputedStyle(pb).bottom); if (b === b) btn.style.bottom = (b + 94) + 'px'; } } } catch (e) {} return r; }; }

  /* ---------- you, as you look here: four ways round and eight steps of each, for Parkville ---------- */
  function look(m) { const name = m && (m.skin || (m.i != null && PEOPLE[m.i] && PEOPLE[m.i].skin)) || PEOPLE[0].skin, big = !!(STACK[name] || FLY[name]), w = big ? 88 : 56, h = big ? 84 : 60, up = STACK[name] ? 8 : 1; if (!name || !SP[name]) return null;   // the ones built in 3D reach a little below their own feet
    const c = mk(w, h), g = c.getContext('2d', {willReadFrequently: true}), was = lx, s0 = [cam.x, cam.y, cam.hi], S = {}, one = (dir, t, walk, pose) => { g.clearRect(0, 0, w, h); drawChar({name, dir, x: w / 2, y: h - up, t, walk, phase: 0, noShadow: true, an: 0, ...(pose ? {pose} : null)}); return {w, h, d: g.getImageData(0, 0, w, h).data}; };
    lx = g; cam.x = cam.y = 0; cam.hi = false; try { for (const d of ['front', 'back', 'left', 'right']) { S[d] = one(d, 200, false); for (let i = 0; i < 8; i++) S['walk_' + d + '_' + i] = one(d, i * 95 + 10, true); S['sit_' + d] = one(d, 200, false, 'sit'); } } finally { lx = was; [cam.x, cam.y, cam.hi] = s0; } return S; }
})();
