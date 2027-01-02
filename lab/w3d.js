/* ================= THE 3D WORLD IN THE GAME (23 Dec 2026) =================
   Chris: "make sure everything is implemented to the game perfectly with functions from the original game and this new world working perfectly".
   The game keeps running everything: coins, quests, players, saving, where everybody stands. The block world (lab-world.html?host=1, island/host.js) is what it LOOKS like:
   it sits unseen in a frame of its own (its names clash with the game's), draws the place, and does the walking (walls, steps, hills). Every person, pet, sign and quest thing is still
   drawn by the game's own code, one at a time, stood on its spot in the 3D world, hidden behind what is in front of it, and lit the way the place is lit.
   W3D.on = this picture is being drawn in 3D. A place with no 3D twin (the Deep Seas) or a phone that cannot do it looks like it always did. ?flat=1 = the old picture, to compare. */
window.W3D = (() => {
  if (/[?&]flat\b/.test(location.search)) return null;
  const W3 = {on: false, F: {}, cur: null, dead: false};
  /* where the 3D market stalls stand (make_south.py): 14 lower than the flat ones. Shoppers queued on the counters (23 Dec 2026) */
  const FLATS = S_STALLS.map(s => [...s]), stalls = on => S_STALLS.splice(0, S_STALLS.length, ...(on ? [284, 460].flatMap(y => [272, 320, 432, 480].map(x => [x, y])) : FLATS)); stalls(true);
  const at = (ox, oz) => ({to: (x, y) => [x + ox, y + oz], from: (x, z) => [x - ox, z - oz]});
  const K = k => { const i = HALLS.findIndex(h => h.k === k); return i < 0 ? null : 100 + i; };
  /* every place that has a 3D twin: its name there, and where the game's map lies on it */
  const PL = {[-1]: {t: '1', ...at(typeof MAPX === 'number' ? MAPX : 120, 64)}};
  /* A PLACE JOINS IN: W3D.use('south', {t: its name in the 3D world, ...W3D.at(how far right, how far down), and if it needs them:
     skip(o): a thing the game draws there that the 3D place has of its own (true = leave it out, 'after' = leave the picture out but still do its o.after)
     foot(o): where a thing stands, [x, y], when that is not the bottom of its picture
     add(): spots you can walk from, for the walk map, [[x, y], ...]
     walk: false = the game's own walking, on masks of its own (the Deep Seas). Then also gy(x, y): how high you stand at a spot of the game's map, and spot(sx, sy): which spot of it a tap means
     wait(f, m): true = not yet, the picture is not the right one (the place shows a loader of its own)})
     A person with up3 stands exactly that high (somebody on a ship); wet3 = no shadow (a swimmer) */
  W3.at2 = at; W3.use = (k, o) => { const l = typeof k === 'number' ? k : K(k); if (l != null) PL[l] = {...PL[l], ...o}; };
  /* y does not run evenly everywhere: pts = [[game y, 3D z], ...], straight lines between them */
  W3.bend = (ox, pts) => { const L = (v, a, b) => { let i = 0; while (i < pts.length - 2 && v > pts[i + 1][a]) i++; const p = pts[i], q = pts[i + 1]; return p[b] + (v - p[a]) * (q[b] - p[b]) / (q[a] - p[a]); }; return {to: (x, y) => [x + ox, L(y, 0, 1)], from: (x, z) => [x - ox, L(z, 1, 0)]}; };
  W3.now = () => R; W3.places = PL; W3.pace = l => !W3.dead && PL[l] && PL[l].pace || 1; W3.big = l => W3.pace(l) !== 1;

  /* ---------- the frames: one for each place you were in lately ---------- */
  let KEEP = 2; const box = document.createElement('div');
  box.style.cssText = 'position:absolute;visibility:hidden;pointer-events:none;overflow:hidden;z-index:0;left:0;top:0;width:100%;height:100%'; box.setAttribute('aria-hidden', 'true');
  const fit = f => { const w = cv.clientWidth, h = cv.clientHeight; if (f.w === w && f.h === h && f.d === DPR) return; f.w = w; f.h = h; f.d = DPR; f.el.style.width = w + 'px'; f.el.style.height = h + 'px'; try { Object.assign(f.el.contentWindow, {HOSTDPR: DPR, HOSTW: w, HOSTH: h}); f.el.contentWindow.dispatchEvent(new Event('resize')); } catch (e) {} };
  /* on the first screen, before you have picked a world: the big files of the 3D town come in quietly, so its door opens at once (23 Dec 2026) */
  W3.fetchTown = () => { if (W3.dead || /^(localhost|127\.)/.test(location.hostname) && !/[?&]ft\b/.test(location.search)) return null; const q = '?v=' + JSV, g = u => fetch(u).then(r => r.arrayBuffer()).catch(() => {});
    return Promise.all(['town.png', 'town-map.png', 'town-parts.png', 'town.json', 'tex.png', 'cabins.json', 'ship3d.png', 'me.png', 'me.json', 'agent.png', 'agent.json', ...'core more house smart furnish render fx3 view3d town play inside actors props3 prbase prblight prcrab prgrave prdaily prmine prarms wreck roads parkeast park folk free cabins south life fish use decor3d projects3d looks3d cabins3d homes places spinwheel fire doors gate host ui camset'.split(' ').map(n => n + '.js')].map(n => g((/\.js$/.test(n) ? 'lab/w/' : 'island/') + n + q))); };
  /* a place is put away: the memory of its picture goes back at once (24 Dec 2026: with the town coming in behind Blight's ending an iPhone held three of them, and took the picture away from the one you were in) */
  /* EVERY PLACE YOU LEFT STAYED IN MEMORY (Chris, 28 Dec 2026: "sometimes when entering a new location, getting a fish, the screen goes white and restarts the game"). One list made inside a place and kept out here holds the
     whole place, 100 MB each, until the phone throws the game out. So never keep a list or an object of a place: copy it (Array.from). And whatever is still held by mistake is emptied here: its blocks, its pictures */
  const BIG = 'TMAP TWN back lit TD gC gN gF gY gZ gT gD OUTF OUTW LD DF SFT FD W OBJ M'.split(' '), left = [];
  function heavy(f) { const L = new Set(), seen = new Set(), w = f.el.contentWindow, go = (v, d) => { if (!v || typeof v !== 'object' || d > 3 || seen.has(v)) return; seen.add(v); if (v.buffer && v.byteLength != null) { if (v.buffer.byteLength > 4000) L.add(v.buffer); return; } if (v.nodeType || v.window === v) return; for (const k in v) go(v[k], d + 1); };
    for (const n of BIG) { let v = null; try { v = w.eval('typeof ' + n + '==="undefined"?null:' + n); } catch (e) { continue; } go(v, 0); } return {L, C: [...w.document.querySelectorAll('canvas'), f.H && f.H.cv, f.H && f.H.pic && f.H.pic().c].filter(Boolean)}; }
  function empty(q) { for (const b of q.L) try { if (b.transfer) b.transfer(0); else structuredClone(b, {transfer: [b]}); } catch (e) {} for (const c of q.C) try { c.width = c.height = 0; } catch (e) {} }
  const drop = W3.drop = f => { f.gone = true; f.ok = false; try { left.push({f, t: performance.now(), ...heavy(f)}); } catch (e) {} try { if (f.H && f.H.drop) f.H.drop(); } catch (e) {} if (bare === f) bare = null; f.el.remove(); if (W3.F[f.t] === f) delete W3.F[f.t]; };
  W3.toss = el => { try { left.push({f: {el}, t: performance.now(), ...heavy({el})}); } catch (e) {} try { el.contentWindow.eval('V3.drop();SND.loop={};SND.buf=null;SND.raw={}'); } catch (e) {} el.remove(); };   /* the same for a page of its own (Parkville) */
  W3.only = f => { for (const o of Object.values(W3.F)) if (o !== f) drop(o); };
  /* A PHONE HAS ROOM FOR ONE BIG PLACE (Chris, 29 Dec 2026: "still getting the white screen and game restarting when entering some locations"). The new place used to be built while the old one still stood: for a second
     there were two or three, and that second threw the game out. On a phone the old place now goes first, once the screen is all black, and only then the new one comes in. Only a small room keeps the place its door is
     in, so you walk out again at once. gap = the place that went: it is not made again, and nothing is drawn, until you are through the door */
  W3.lean = /[?&]lean\b/.test(location.search) || matchMedia('(hover:none) and (pointer:coarse)').matches;
  const ROOMS = new Set('tavern casino smithy shack cabin crypt bus hutdown evildown throne ossuary oriel'.split(' ')); let gap = null;
  W3.clear = loc => { const P = placeOf(loc), m = WL.me; if (!W3.lean || !P || !m || W3.F[P.t] && !W3.F[P.t].bad) return null; const o = placeOf(m.loc), stay = ROOMS.has(P.t) && !W3.fell && o ? o.t : null;
    const L = Object.values(W3.F).filter(f => f.t !== stay); if (W3.leave) W3.leave(loc); if (W3.shut) W3.shut(loc); if (!L.length) return null; if (o && o.t !== stay) { gap = o.t; under(null); }
    for (const f of L) drop(f); return new Promise(ok => setTimeout(() => { while (left.length) empty(left.pop()); setTimeout(ok, 60); }, 40)); };
  /* the phone threw the game out last time all the same (it was open, on the screen, and never said goodbye): then for a day not even a room keeps its place */
  { const k = 'm2_open', d = 'm2_fell', get = q => { try { return JSON.parse(LABSTORE.getItem(q)); } catch (e) { return null; } }, put = (q, v) => { try { v ? LABSTORE.setItem(q, JSON.stringify(v)) : LABSTORE.removeItem(q); } catch (e) {} }, was = get(k), fell = get(d);
    if (was && Date.now() - was.t < 60000) put(d, {t: Date.now(), at: was.at, n: ((fell && fell.n) | 0) + 1}); put(k, null); const f = get(d); W3.fell = !!f && Date.now() - f.t < 864e5; W3.fallen = f;
    const note = () => { const m = WL.me, P = m && scene === scenes.town && placeOf(m.loc); put(k, P && document.visibilityState === 'visible' ? {t: Date.now(), at: P.t} : null); };
    setInterval(note, 4000); addEventListener('pagehide', () => put(k, null)); document.addEventListener('visibilitychange', note); W3.note = note; }
  /* once a second: empty what was put away (never the one that is still on the screen), and put away the oldest place you have been in when there are too many. One that is only got ready stays: somebody is at its door */
  setInterval(() => { const n = performance.now(); for (let i = left.length - 1; i >= 0; i--) if (left[i].f !== W3.cur && n - left[i].t > 700) empty(left.splice(i, 1)[0]);
    const L = Object.values(W3.F); if (L.length <= KEEP) return; const o = L.filter(f => f !== W3.cur && f !== R.hf && f.been && (f.ok || f.bad) && n - f.used > 2500).sort((a, b) => a.used - b.used)[0]; if (o) drop(o); }, 1000);
  /* THE PHONE TOOK THE PICTURE AWAY (Chris, 24 Dec 2026: "this part of the quest just went black and froze"): short of memory, or the game lay in the background. The place comes in again behind the loader while the story waits.
     Every other place goes first, there is no room for them. Three times in a minute: this phone cannot do it, the flat pictures take over */
  const lost = []; function again(f) { const t = performance.now(); lost.push(t); while (t - lost[0] > 60000) lost.shift(); console.warn('w3d', f.t, 'lost', lost.length); for (const o of Object.values(W3.F)) if (o !== f && o.t !== f.t) drop(o); drop(f); KEEP = 1; if (lost.length > 3) { W3.dead = true; if (window.flatsBack) flatsBack(); return; } frame(f.t).again = true; }
  function frame(t) {
    let f = W3.F[t]; if (f) { f.used = performance.now(); return f; }
    f = W3.F[t] = {t, el: document.createElement('iframe'), H: null, ok: false, bad: false, used: performance.now()};
    f.el.style.cssText = 'position:absolute;left:0;top:0;border:0'; f.el.tabIndex = -1; f.el.src = `lab-world.html?host=1&test=1&town=${t}&v=${JSV}`; if (!box.isConnected) cv.parentNode.insertBefore(box, cv); box.appendChild(f.el); fit(f);
    f.p = new Promise((ok, no) => { const t0 = performance.now(), iv = setInterval(() => { if (f.gone) { clearInterval(iv); no(new Error('left')); return; } let H = null; const w = f.el.contentWindow;
      try { Object.assign(w, {HOSTDPR: DPR, HOSTW: f.w || cv.clientWidth, HOSTH: f.h || cv.clientHeight}); H = w.eval('typeof HOST!=="undefined"?HOST:null'); } catch (e) {}
      if (H && H.err) { clearInterval(iv); f.bad = true; W3.dead = true; stalls(false); if (window.flatsBack) flatsBack(); no(new Error(H.err)); return; }
      if (H && H.ready) { try { if (!f.H) { f.H = H; f.w = 0; fit(f); H.time(gameClock().f); if (W3.camFix) W3.camFix(f, true); if (t === '1') { W3.build(f); f.hb = true; W3.huts(f, true).then(() => { f.hb = false; }); } H.hurry(10); } for (let i = 0; i < 3; i++) H.tick(performance.now()); } catch (e) { console.warn('w3d', t, e); } if (H.n > 8 && !H.busy) { f.t1 = f.t1 || performance.now(); if (H.full && !f.hb || performance.now() - f.t1 > 2500) { H.hurry(0); clearInterval(iv); f.ok = true; f.tl = Math.round(performance.now() - f.t1); ok(f); } } return; }
      if (performance.now() - t0 > 25000 || !H && w && w.HOSTFAIL) { clearInterval(iv); f.bad = true; no(new Error('offline')); } }, 60); });
    f.p.catch(() => {});
    const L = Object.values(W3.F).sort((a, b) => b.used - a.used); for (const o of L.slice(KEEP)) if (o !== f && o !== W3.cur && (o.ok || o.bad || L.length > KEEP + 1)) drop(o);   /* (one that is still on its way is kept a little longer: somebody may be at its door) */
    return f; }
  const placeOf = loc => W3.dead ? null : PL[loc] || null;
  W3.ready = loc => { const P = placeOf(loc); if (!P) return null; const f = frame(P.t); return f.ok ? null : f.p.catch(e => { console.warn('w3d', P.t, e); }); };

  /* ---------- one picture ---------- */
  const R = {P: null, H: null, S: 3, hold: null, lift: 0};
  let inTown = false;
  /* STRAIGHT ON THE SCREEN (Chris, 23 Dec 2026: "a lot of frame lag in the town and south. parkville has no frame lag"). Parkville shows its 3D picture as it is and puts the people on a clear sheet over it.
     Here the whole picture was copied into the game's own, and once more for everybody who stood near a post: 6 ms of the 7 a frame took. Now it lies under the game's canvas, which is clear, and what is in front
     of somebody is a hole in the sheet. Only a place with glows of its own (they are added to the picture under them), or a drunk one, is still copied: once. */
  W3.fast = true; let bare = null;
  const under = f => { if (bare === f) return; if (bare) bare.el.style.visibility = ''; bare = f; if (f) f.el.style.visibility = 'visible'; };
  setInterval(() => { if (bare && performance.now() - R.shown > 400) under(null); }, 400);
  /* the picture at art size, for whoever is behind something in a place that is copied. At most once a frame */
  let low = null, lowN = -1; const lowPic = () => { const P = R.pic, w = Math.round(P.w / P.s), h = Math.round(P.h / P.s); if (lowN === R.n) return low; lowN = R.n; if (!low || low.width !== w || low.height !== h) low = mk(w, h); const x = low.getContext('2d'); x.imageSmoothingEnabled = false; x.globalCompositeOperation = 'copy'; x.drawImage(P.c, 0, 0, w, h); return low; };
  { const fr = scenes.town.frame; scenes.town.frame = function (dt, t) { if (gap) { const m = WL.me, P = m && placeOf(m.loc); if (WL.fading && P && P.t === gap) return; gap = null; } if (R.hold && R.hf && R.hf.again && !R.hf.ok) dt = 0; inTown = true; W3.dt = dt; try { return fr.call(this, dt, t); } finally { inTown = false; W3.end(); } }; }
  /* the loader waits for the place you are in, never for one you have left */
  const letGo = () => { if (R.hold) R.hold(); R.hold = R.hf = null; };
  setInterval(() => { if (R.hold) { const m = WL.me, P = m && placeOf(m.loc); if (!P || scene !== scenes.town || W3.F[P.t] !== R.hf) letGo(); } }, 200);
  W3.end = () => { if (W3.on) { W3.on = false; lx = lo.getContext('2d'); ctx.setTransform(1, 0, 0, 1, 0, 0); } };
  W3.take = (img, cx, cy, o) => { const m = WL.me; if (!inTown || !m || scene !== scenes.town || W3.on) return false; const P = placeOf(m.loc); if (!P) return false;
    const f = frame(P.t); if (f.bad) { if (m.loc !== SEA && !f.told && !W3.dead) { f.told = 1; ldFail(() => { f.el.remove(); if (W3.F[P.t] === f) delete W3.F[P.t]; }, () => {}); } return false; }   /* (a file never came: Try again. The sea asks for itself: w3sea.js) */
    if (!f.ok) { if (R.hf !== f) letGo(); if (!R.hold) { R.hf = f; R.hold = ldHold({full: true, after: 0}); f.p.catch(() => {}).then(() => { if (R.hf === f) letGo(); }); } return false; }
    if (f.H.lost && !f.gone) { again(f); return W3.take(img, cx, cy, o); }
    const H = f.H; W3.cur = f; f.been = true; f.used = performance.now(); fit(f); R.P = P; R.H = H; W3.on = true;
    if (P.wait && P.wait(f, m)) { W3.on = false; return false; } const g = P.to(m.x, m.y); H.put(g[0], g[1]); if (P.gy) H.me.y = P.gy(m.x, m.y, m); H.time(gameClock().f);
    H.bodies = casts(P, H, m);
    if (W3.camFix) W3.camFix(f);
    if (P.before) P.before(f, m); const jx = cx - m.x, jy = cy - m.y;
    { const q = WL.fading ? 10 : 0; if (f.hy !== q) H.hurry(f.hy = q); }   /* back in a place where the light has changed since: the new picture is made behind the fade */
    if (window.P3) P3.send(H, P); H.tick(performance.now());
    const p = H.pic(); R.pic = p; if (W3.snap) try { W3.snap(p, look, m); } catch (e) { W3.snap = null; } let q3 = null; { const q = q3 = P.shake ? P.shake(performance.now()) : WL.shake > 0 ? [Math.sin(performance.now() * .09) * 8 * WL.shake, 0] : null; if (q) { p.x += Math.round(q[0]) * p.s; p.y += Math.round(q[1]) * p.s; } } R.S = S = p.s; R.z = p.z; cam.hi = true; cam.img = img; cam.lw = Math.ceil(W / S); cam.lh = Math.ceil(H1() / S); cam.void = '#07060f'; cam.fx = cam.fy = 0;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; R.n = (R.n || 0) + 1; R.fast = W3.fast && !P.glow && !(typeof drunkL === 'function' && drunkL() > 0); R.shown = performance.now();
    if (R.fast) { under(f); const k = q3 ? `translate(${Math.round(q3[0]) * -p.s / DPR}px,${Math.round(q3[1]) * -p.s / DPR}px)` : ''; if (f.sh !== k) f.el.style.transform = f.sh = k; ctx.clearRect(0, 0, W, H1()); }
    else { under(null); ctx.fillStyle = '#07060f'; ctx.fillRect(0, 0, W, H1()); }
    ctx.setTransform(p.z, 0, 0, p.z, W / 2 * (1 - p.z), H1() / 2 * (1 - p.z)); ctx.imageSmoothingEnabled = false; ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; if (!R.fast) ctx.drawImage(p.c, -p.x, -p.y, p.w, p.h);
    lx = ctx; W3.at(m.x, m.y); return true; };
  /* who throws a shadow: everybody drawn in the last picture (players, bots, the town's people, whoever stands in a shop), at the spot they are at now. Nobody who sits or lies down */
  let CAST = [], castAt = null;
  const bulk = p => { const D = STACK[p.name], k = D && D.px === 1 ? 1 : 2; if (D) return [clamp((D.s || 24) * k * .22, 7, 20), clamp((D.n || 16) * k * .8, 8, 34), D.ground ? 0 : (D.hover || 0) + (p.rise || 0) * 40]; const f = SP[p.name] && SP[p.name].front; return [f && f.w ? clamp(f.w * .42, 5, 14) : 8.5, f && f.h ? clamp(f.h * 1.06, 14, 44) : 29, FLY[p.name] ? 4 : 0]; };
  function casts(P, H, m) { const L = W3.aboard ? [] : [H.me], wet = H.me.y === H.WADE && !isFly(m) && !m.seat; H.me.so = !!m.seat; if (wet) H.wade(m, H.me.x, H.me.z); if (castAt !== m.loc) return L;
    for (const c of CAST) { const p = c.p, e = c.e, x = e ? e.x + c.dx : p.x, y = e ? e.y + c.dy : p.y, b = bulk(p); if (e === m && !p.up3) { [H.me.sr, H.me.sh] = b; H.me.up = b[2] + (p.lift || 0) + (isFly(m) ? Math.max(0, high(m) - H.me.y) : 0); H.me.so = !!c.no || wet; continue; } if (c.no) continue;
      const q = P.to(x, y), g = P.gy ? P.gy(x, y, e) : H.gy(q[0], q[1]); if (g === H.WADE && !(e && isFly(e))) { H.wade(e || p, q[0], q[1]); continue; } L.push({x: q[0], y: g, z: q[1], off: false, sr: b[0], sh: b[1], up: b[2] + (p.lift || 0) + (e && isFly(e) ? Math.max(0, high(e) - g) : 0)}); }
    return L; }
  const H1 = () => cv.height;
  const base = (dx, dy) => { const z = R.z, s = R.S; lx.setTransform(s * z, 0, 0, s * z, W / 2 * (1 - z) + dx * s * z, H1() / 2 * (1 - z) + dy * s * z); lx.imageSmoothingEnabled = false; };
  /* where a spot of the game's map is on the screen, in art pixels */
  const look = (x, y, up) => { const q = R.P.to(x, y), h = up != null ? up : R.P.gy ? R.P.gy(x, y) : R.P.floor || R.H.gy(q[0], q[1]); return [...R.H.at(q[0], h, q[1]), q[0], h, q[1]]; };
  /* what is drawn next belongs at this spot */
  W3.at = (x, y, h) => { const p = look(x, y, h), ix = Math.floor(p[0]), iy = Math.floor(p[1]); cam.x = x - ix; cam.y = y - iy; base(p[0] - ix, p[1] - iy); return p; };
  /* is this spot behind something? */
  /* A FOOTPRINT PRESSED INTO THE GROUND (24 Dec 2026, Chris: "make them match and not be like 2D and flat. We need them to actually be imprinted into the ground"): a sole and a heel, turned the way the foot went and laid flat for this
     camera. It has no colour of its own, only shade and light on the ground that is there: the wall next to the sun is dark, the one across from it and the lip that was pushed up catch the light. By night there is hardly any light in it.
     a = which way the foot went (on the map), side = -1 or 1, m = what ground (1 sand, 2 dirt, 3 black sand, 4 ash). Call at(x, y) first and give X(x), Y(y) */
  { const PC = new Map(), DK = ['', '70,36,12', '34,18,6', '0,0,0', '14,8,28'], LT = ['', '255,238,200', '226,190,142', '196,186,240', '190,180,216'], N = 21, M_ = 10;
    const foot = (u, v) => { const s = u / 1.95, w = (v - 1.7) / 3.05, h = u / 1.6, q = (v + 3.2) / 1.75; return s * s + w * w < 1 || h * h + q * q < 1 ? 1 : Math.abs(u - .3) < 1.05 && v > -2.4 && v < 0 ? 2 : 0; };
    W3.print = (sx, sy, a, side, m, al) => { const H = R.H; if (!H || !H.sky) return; const o = H.at(0, 16, 0), ex = H.at(16, 16, 0), ez = H.at(0, 16, 16), [L, kd] = H.sky(), qa = Math.round(a / Math.PI * 12), qs = Math.round(Math.atan2(L[2], L[0]) / Math.PI * 8), qk = Math.round(kd * 4);
      const b = [ex[0] - o[0], ez[0] - o[0], ex[1] - o[1], ez[1] - o[1]].map(v => Math.round(v * 4) / 64), key = b + '|' + qa + '|' + side + '|' + qs + '|' + qk + '|' + m; let c = PC.get(key);
      if (!c) { if (PC.size > 500) PC.clear(); c = mk(N, N); PC.set(key, c); const x = c.getContext('2d'), det = b[0] * b[3] - b[1] * b[2] || 1, ca = Math.cos(qa * Math.PI / 12), sa = Math.sin(qa * Math.PI / 12), lx_ = Math.cos(qs * Math.PI / 8), lz = Math.sin(qs * Math.PI / 8), day = qk / 4;
        const at = (wx, wz) => foot((-wx * sa + wz * ca) * side, wx * ca + wz * sa);
        for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const px = i - M_, py = j - M_, wx = (px * b[3] - py * b[1]) / det, wz = (py * b[0] - px * b[2]) / det, k = at(wx, wz); let d = 0, l = 0;
          if (k) { const nr = at(wx + lx_ * 1.25, wz + lz * 1.25), fr = at(wx - lx_ * 1.25, wz - lz * 1.25); if (!nr) d = .62; else if (!fr) l = .42; else d = k === 2 ? .22 : .4; if (l && day < .5) { d = .26; l = 0; } } else if (at(wx - lx_ * 1.2, wz - lz * 1.2) === 1) l = .34 * (.15 + .85 * day);
          if (d) x.fillStyle = `rgba(${DK[m]},${d * (.7 + .3 * day)})`; else if (l > .02) x.fillStyle = `rgba(${LT[m]},${l})`; else continue; x.fillRect(i, j, 1, 1); } }
      lx.globalAlpha = al; lx.drawImage(c, sx - M_, sy - M_); }; }
  W3.hid = (x, y, h) => { const q = R.P.to(x, y), m = R.H.hide(q[0], h, q[1], 1, 1, 0, 0); return !!(m && m[0]); };
  /* what is drawn next covers the whole screen, or is already counted from its corner */
  W3.whole = () => { cam.x = cam.y = 0; base(0, 0); };
  /* the game's glows belong to its flat pictures; the 3D place has lamps of its own. A place that wants some says which (glow: list => list) */
  { const l0 = lights; lights = function (L, t, mask) { if (!W3.on) return l0.apply(this, arguments); const q = R.P.glow && R.P.glow(L, t); if (!q || !q.length) return; const c = [cam.x, cam.y], T0 = lx.getTransform(), Z = q.map(g => { const p = look(g[0], g[1]); return [p[0], p[1], ...g.slice(2)]; }); W3.whole(); l0(Z, t); [cam.x, cam.y] = c; lx.setTransform(T0); };
    const v0 = vignette; vignette = function (a) { if (!W3.on) return v0.apply(this, arguments); if (R.P.dusk === false) return; const c = [cam.x, cam.y], T0 = lx.getTransform(); W3.whole(); v0(a); [cam.x, cam.y] = c; lx.setTransform(T0); }; }
  W3.show = () => { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; };   /* the picture is on the screen already: only the names go on top now */

  /* ---------- people and things, one at a time ---------- */
  /* these sheets all live on the graphics chip (gmk). mk() keeps small pictures in the computer's own memory: then every person was fetched back FROM the chip and sent to it again, 20 times a second each,
     and with five friends in the town the game waited for that most of the time (Chris, 29 Dec 2026) */
  const TW = 224, TH = 224, AX = 112, AY = 168, gmk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }, T = gmk(TW, TH), tx = T.getContext('2d'), T2 = gmk(TW, TH), t2 = T2.getContext('2d'), HID = new Map(), LIT = new Map();
  let nf = 0;
  /* what is in front of somebody goes over them again, dot for dot where it is in the world's own picture: so a wire one dot thick is all there (Chris, 23 Dec 2026: "standing behind skinny objects like lights doesnt fully show the object") */
  const T3 = gmk(TW + 2, TH + 2), t3 = T3.getContext('2d');
  /* (29 Dec 2026, six friends together in the town) What hides somebody hardly changes from one step to the next. So it is worked out with PAD dots to spare all round, and that one answer is used until they have walked
     further than that (exactly right again as soon as they stand still): a third of the work for everybody who walks about */
  const PAD = 3;
  /* (1 Jan 2027, the stutter) a walking pose is wider or narrower than the one before, and each new size used to do all these sums again: now they are done once for a box that holds every pose so far (foot in the same place) */
  function maskOf(key, p, b0, kx, ky, ax, ay, mist) { let b = b0; { const h = HID.get(key), q = h && h.b; if (q) { const u = [Math.min(q[0], b[0]), Math.min(q[1], b[1]), Math.max(q[2], b[2]), Math.max(q[3], b[3])]; if ((u[2] - u[0]) * (u[3] - u[1]) < (b[2] - b[0]) * (b[3] - b[1]) * 2.2) { kx += u[0] - b[0]; ky += u[1] - b[1]; ax += b[0] - u[0]; ay += b[1] - u[1]; b = u; } } }
    const ox = b0[0] - b[0], oy = b0[1] - b[1], H = R.H, w = b[2] - b[0] + 1, hh = b[3] - b[1] + 1, X = R.pic.cx + kx, Y = R.pic.cy + ky, k = p[3] + '|' + H.yaw.toFixed(3) + '|' + H.tilt.toFixed(3) + '|' + H.vk(p[2], p[4]); let h = HID.get(key);
    if (h && h.k === k && X >= h.X && Y >= h.Y && X + w <= h.X + h.w && Y + hh <= h.Y + h.h) { const d = Math.abs(p[2] - h.x) + Math.abs(p[4] - h.z), still = !mist && p[2] === h.lx && p[4] === h.lz; h.lx = p[2]; h.lz = p[4]; if (d < .02 || d < PAD && !still) { h.n = nf; h.o.x = X - h.X + ox; h.o.y = Y - h.Y + oy; return h.o.c && h.o; } }
    const W_ = w + PAD * 2, H_ = hh + PAD * 2, m = H.hide(p[2], p[3], p[4], W_, H_, ax + PAD, ay + PAD); let c = null;
    if (m) { c = h && h.o.c && h.o.c.width === W_ && h.o.c.height === H_ ? h.o.c : mk(W_, H_); const x = c.getContext('2d'), id = x.createImageData(W_, H_); for (let i = 0; i < m.length; i++) if (m[i]) id.data[i * 4 + 3] = 255; x.putImageData(id, 0, 0); }
    HID.set(key, h = {k, b, x: p[2], z: p[4], lx: p[2], lz: p[4], X: X - PAD, Y: Y - PAD, w: W_, h: H_, n: nf, o: {c, x: PAD + ox, y: PAD + oy}}); return c && h.o; }
  function lightOf(key, p) { const k = p[2].toFixed(0) + '|' + p[4].toFixed(0) + '|' + Math.floor(performance.now() / 700); let l = LIT.get(key); if (l && l.k === k) { l.n = nf; return l.v; } const v = Array.from(R.H.light(p[2], p[3], p[4]), q => Math.round(clamp(q, 0, 1) * 255)); LIT.set(key, {k, v, n: nf}); return v; }
  /* draw = the game's own drawing of it, done at art size with its foot in one place; then hidden, lit and put on the screen */
  /* the Alien, a jetpack or a dragon goes over roofs and trees: up to what is under him, gently */
  const high = e => { const H = R.H, q = R.P.to(e.x, e.y); let h = H.gy(q[0], q[1]); if (R.P.room || R.P.floor) return h; for (const [a, b] of [[0, 0], [-14, 0], [14, 0], [0, -12], [0, 12]]) h = Math.max(h, H.gy(q[0] + a, q[1] + b, 230)); const t = performance.now(), d = Math.min(.1, (t - (e.h3t || 0)) / 1000); e.h3t = t; if (e.h3 == null || d >= .1) return e.h3 = h; const v = h - e.h3; return e.h3 += Math.abs(v) < .4 ? v : v * Math.min(1, d * (v > 0 ? 13 : 6)); };
  const SOFT = p => p.a != null && p.a < 1 || p.alpha != null && p.alpha < 1 || /ghost|gpirate/i.test(p.name || '');
  /* A PERSON IS ONLY PAINTED AGAIN WHEN THEY LOOK DIFFERENT, as in Parkville (Chris, 23 Dec 2026, the lag). Everybody used to go over one shared sheet, and the graphics chip had to copy that sheet for each of them:
     half of a frame. Now each has a little sheet of their own. sig = how they look now (null: paint every frame), life = how long that may stand, for a breath or a step */
  const OWN = new Map(), IDS = new WeakMap(); let idn = 0; const idOf = o => { let i = IDS.get(o); if (!i) IDS.set(o, i = ++idn); return i; };
  const NOSIG = {x: 1, y: 1, t: 1, sortY: 1, e: 1, p: 1, base: 1, w3b: 1, after: 1}, sigOf = c => { let s = ''; for (const k in c) { if (NOSIG[k]) continue; const v = c[k], y = typeof v; if (v == null || y === 'function') continue; s += k + (y === 'number' ? v.toFixed(2) : y === 'object' ? '#' + idOf(v) : v) + ','; } return s; };
  let FK = null;   /* people in a dark place: its `bylight` = {l: the least light on them, rim(sheet, art, x, y, w, h)} (the forest and the mine: wild.js, 31 Dec 2026). A thing can have a least light of its own: o.lo */
  function stand(key, x, y, draw, big, glow, up, soft, sig, life, mist) { const p = look(x, y, up), was = lx; if (p[0] < -110 || p[0] > cam.lw + 110 || p[1] < -60 || p[1] > cam.lh + 150) return null;
    const wet = up == null && p[3] === R.H.WADE, dk = R.P.raw && key && key.dk3 != null ? key.dk3 : null, L0 = glow ? null : FK ? lightOf(key, p).map((v, i) => Math.max(v, (FK.l || FK.lo)[i])) : lightOf(key, p), L = L0 && dk != null ? L0.map(v => Math.round(v * dk)) : L0, now = performance.now(); let O = OWN.get(key); if (!O) OWN.set(key, O = {c: null, x: null, k: null, t: 0, r: null, b: null, n: 0}); O.n = nf;
    const sk = sig == null ? null : sig + '|' + wet + '|' + L + '|' + (wet ? R.H.tilt.toFixed(3) : ''), keep = sk !== null && O.k === sk && now - O.t < life; let r = O.r, b = O.b;
    if (!keep) { const s0 = [cam.x, cam.y, cam.hi]; tx.setTransform(1, 0, 0, 1, 0, 0); tx.globalAlpha = 1; tx.globalCompositeOperation = 'source-over'; tx.clearRect(0, 0, TW, TH); tx.imageSmoothingEnabled = false;
    lx = tx; cam.x = x - AX; cam.y = y - AY; cam.hi = false; r = null; try { r = draw(); } finally { lx = was; cam.hi = true; }
    b = (r && r.box ? [r.box[0] - 6, r.box[1] - 14, r.box[2] + 6, r.box[3] + 5] : big).map((v, i) => clamp(Math.round(v), 0, i & 1 ? TH : TW)); O.k = null; } if (b[2] <= b[0] || b[3] <= b[1]) return null; const w = b[2] - b[0], h = b[3] - b[1];
    const P = R.pic, kx = Math.floor(p[0] - AX + b[0] + P.X), ky = Math.floor(p[1] - AY + b[1] + P.Y), m = maskOf(key, p, b, kx, ky, p[0] + P.X - kx - .5, p[1] + P.Y - ky - .5, mist);
    if (!keep) { tx.setTransform(1, 0, 0, 1, 0, 0); tx.globalAlpha = 1;
    if (wet) { const wl = Math.round(R.H.at(p[2], 6, p[4])[1] - R.H.at(p[2], 10, p[4])[1]); tx.globalCompositeOperation = 'destination-out'; tx.globalAlpha = .66; tx.fillRect(0, AY - wl, TW, TH); tx.globalAlpha = .6; tx.globalCompositeOperation = 'source-atop'; tx.fillStyle = '#c8ecf6'; tx.fillRect(0, AY - wl - 1, TW, 1); tx.globalAlpha = 1; tx.globalCompositeOperation = 'source-over'; }   /* wading: what is under the water shows faintly */
    let src = T; if (L && Math.min(...L) < 250) { t2.globalCompositeOperation = 'copy'; t2.drawImage(T, b[0], b[1], w, h, b[0], b[1], w, h); if (soft) { t2.globalCompositeOperation = 'source-over'; for (let i = 0; i < 3; i++) t2.drawImage(T2, b[0], b[1], w, h, b[0], b[1], w, h); }   /* see-through: full colour first, or the light turns it pale */ t2.globalCompositeOperation = 'multiply'; t2.fillStyle = `rgb(${L})`; t2.fillRect(b[0], b[1], w, h); t2.globalCompositeOperation = 'destination-in'; t2.drawImage(T, b[0], b[1], w, h, b[0], b[1], w, h); if (r && r.lit && !wet) { const l = r.lit; t2.globalCompositeOperation = 'source-atop'; t2.save(); if (l.mir) { t2.translate(l.x + l.c.width, l.y); t2.scale(-1, 1); t2.drawImage(l.c, 0, 0); } else t2.drawImage(l.c, l.x, l.y); t2.restore(); }   /* a blade that shines by itself, and its cut (anim.js): never dark */ if (FK && FK.rim && !wet) FK.rim(t2, T, b[0], b[1], w, h); src = T2; }
    if (!O.c || O.c.width < w || O.c.height < h) { O.c = gmk(Math.ceil(w / 16) * 16, Math.ceil(h / 16) * 16); O.x = O.c.getContext('2d'); } O.x.globalCompositeOperation = 'copy'; O.x.drawImage(src, b[0], b[1], w, h, 0, 0, w, h); O.k = sk; O.t = now; O.r = r; O.b = b; }
    const s = R.S, X0 = Math.round((p[0] - AX + b[0]) * s) / s, Y0 = Math.round((p[1] - AY + b[1]) * s) / s; base(0, 0); lx.globalAlpha = 1; lx.globalCompositeOperation = 'source-over'; lx.drawImage(O.c, 0, 0, w, h, X0, Y0, w, h);
    if (m && R.fast) { lx.globalCompositeOperation = 'destination-out'; lx.drawImage(m.c, m.x, m.y, w, h, kx - P.x / s, ky - P.y / s, w, h); lx.globalCompositeOperation = 'source-over'; }
    else if (m) { t3.imageSmoothingEnabled = false; t3.globalCompositeOperation = 'copy'; t3.drawImage(lowPic(), kx, ky, w + 1, h + 1, 0, 0, w + 1, h + 1); t3.globalCompositeOperation = 'destination-in'; t3.drawImage(m.c, -m.x, -m.y); lx.drawImage(T3, 0, 0, w + 1, h + 1, kx - P.x / s, ky - P.y / s, w + 1, h + 1); }
    const dx = p[0] - AX, dy = p[1] - AY; return r ? {...r, cx: r.cx + dx, top: r.top + dy, box: r.box && [r.box[0] + dx, r.box[1] + dy, r.box[2] + dx, r.box[3] + dy]} : {cx: p[0], top: p[1] + b[1] - AY}; }
  /* which way somebody looks, seen from where the camera is */
  const VEC = {front: [0, 1], back: [0, -1], left: [-1, 0], right: [1, 0]};
  const seen = d => { const v = VEC[d]; if (!v) return d; const a = -R.H.yaw, x = Math.cos(a) * v[0] - Math.sin(a) * v[1], y = Math.sin(a) * v[0] + Math.cos(a) * v[1]; return Math.abs(x) > Math.abs(y) ? (x < 0 ? 'left' : 'right') : y < 0 ? 'back' : 'front'; };
  /* what the 3D place has of its own */
  let own = null; const mine = o => { if (o.img.pj3) return true; if (o.ci != null || (o.fw != null && o.fade != null && o.solid != null)) return true; if (!own) { own = new WeakSet(); for (const b of BUILDINGS) if (IMG['bld/' + b.k]) own.add(IMG['bld/' + b.k]); } return own.has(o.img) || (IMG['fish/stall'] && o.img === IMG['fish/stall'] ? R.P.t === 'lake' ? 'after' : true : R.P.skip ? R.P.skip(o) : false); };
  /* (29 Dec 2026) everybody but you is painted again a little less often, and less again in a crowd. They still move on every frame: only the picture itself waits */
  const oth = p => !!(p.e && p.e !== WL.me && (p.e.remote || p.e.npc));
  W3.scene = (people, objs) => { nf++; const items = [], hits = new Map(), H = R.H, slow = (people || []).length > 5 ? 80 : 50;
    CAST = (people || []).map(p => ({p, e: p.e, dx: p.e ? p.x - p.e.x : 0, dy: p.e ? p.y - p.e.y : 0, no: R.P.raw && p.e && p.e.h3c != null || p.up3 != null || !!p.wet3 || p.pose === 'sit' || p.pose === 'dead' || p.head || !!p.cover || p.a != null && p.a < .5 || p.alpha != null && p.alpha < .7})); castAt = WL.me && WL.me.loc;
    for (const p of people || []) { if (W3.aboard && p.e === WL.me) continue; const q = R.P.to(p.x, p.y); items.push({d: H.deep(q[0], q[1]) + (p.sortY != null ? (p.sortY - p.y) : 0), p}); }
    const bare = W3.bare; W3.bare = null;
    for (let o of objs || []) { if (!o || !o.img || !o.img.width) continue; const sk = mine(o); if (sk && (sk !== 'after' || !o.after)) continue; if (bare && !sk && !o.alphaArt) { const b = bare(o.img); if (b && b !== o.img) o = {...o, img: b}; } const ow = o.w || o.img.width, oh = o.h || o.img.height; let fx = o.x + ow / 2, fy = o.base >= o.y && o.base <= o.y + oh + 60 ? o.base : o.y + oh, top = false;
      if (o.base > o.y + oh + 60) { top = true; let bd = 70; for (const p of people || []) { const d = Math.abs(p.x - fx) * 2 + Math.abs(p.y - (o.y + oh) - 26); if (Math.abs(p.x - fx) < 16 && p.y > o.y && d < bd) { bd = d; fx = p.x; fy = p.y; } } }
      if (R.P.foot) { const q = R.P.foot(o); if (q) { fx = q[0]; fy = q[1]; } } const flat = o.base < o.y + 2; if (flat) fy = o.y + oh / 2; const q = R.P.to(fx, fy); items.push({d: top ? 1e9 : flat ? -1e9 + q[1] : H.deep(q[0], q[1]), o, fx, fy, ow, oh, top, only: sk === 'after'}); }
    items.sort((a, b) => a.d - b.d);
    for (const it of items) { FK = it.p ? R.P.bylight || null : it.o.lo ? it.o : null;
      if (it.p) { const p = it.p, c = {...p, dir: seen(p.dir), noShadow: true}; if (p.ang != null) c.ang = p.ang - H.yaw; c.w3 = -H.yaw; if (window.ANIM && ANIM.on) c.an = ANIM.key(c) || 0; const h = stand(p.e || p.p || p.name + (p.phase || ''), p.x, p.y, () => drawChar(c), [AX - 40, AY - 80, AX + 40, AY + 14], false, p.up3 != null ? p.up3 : R.P.raw && p.e && p.e.h3c != null ? R.P.floor + p.e.h3c : p.e && isFly(p.e) ? high(p.e) : undefined, SOFT(p), !oth(p) && (STACK[p.name] || FLY[p.name]) ? null : sigOf(c), c.an ? 1e9 : oth(p) ? slow : p.walk || p.pose && p.pose !== 'sit' ? 45 : 95); if (h && !(R.P.raw && p.e && p.e.dk3 < .7 && p.e.dk3 != null)) hits.set(p, h); }
      else { const o = it.o, x0 = AX + o.x - it.fx, y0 = AY + o.y - it.fy; if (it.ow > 200 || it.oh > 160) { W3.at(it.fx, it.fy); if (it.only) o.after(); else drawObj(o); continue; }
        stand(o.w3k || o.img, it.fx, it.fy, () => { if (it.only) o.after(); else drawObj(o); return null; }, [x0 - 10, y0 - 14, x0 + it.ow + 10, y0 + it.oh + 8], it.top || o.glow, undefined, false, it.only || o.after ? null : sigOf(o) + (o.x - it.fx).toFixed(2) + ',' + (o.y - it.fy).toFixed(2), o.mist || o.img instanceof HTMLImageElement ? 1e9 : slow, o.mist); } }
    for (const M of [HID, LIT, OWN]) if (M.size > 60) for (const [k, v] of M) if (v.n < nf - 30) M.delete(k);
    const m = WL.me; W3.at(m.x, m.y); return hits; };

  /* ---------- walking and tapping ---------- */
  const live = () => { const m = WL.me, P = m && scene === scenes.town ? placeOf(m.loc) : null, f = P && W3.F[P.t]; return f && f.ok ? {P, H: f.H, m} : null; };
  W3.stick = J => { const l = live(); if (!l) return J; l.H.lean(J.x, J.y); const v = l.H.turn(J.x, J.y); return {...J, x: v[0], y: v[1]}; };
  W3.step = (x, y, J, sp) => { const l = live(); if (!l || isFly(l.m) || l.P.walk === false) return null;
    if (l.m.loc < 0 && J.x > .35 && x > 545 && x < 604 && Math.abs(y - 450) < 17) J = {...J, y: Math.max(-1, Math.min(1, (450 - y) / 5))};   /* on to the jetty: drawn in between its posts */
    if (l.H.me.y === l.H.WADE) sp *= .74;   /* wading is slower */
    if (l.m.loc < 0 && y > PATH.y - 34 && Math.abs(x - 280) < 36) { if (J.y > .5) J = {...J, x: Math.max(-1, Math.min(1, (280 - x) / 12)) * .8};   /* down the path: led to the middle of it, for the camera is turned and straight down drifts off to the grass */
      if ((y > PATH.y || y > PATH.y - 4 && J.y > 0) && x > PATH.x0 - 3 && x < PATH.x1 + 3) return [Math.max(PATH.x0, Math.min(PATH.x1, x + J.x * sp)), Math.min(PATH.end, y + J.y * sp)]; }
    const a = l.P.to(x, y), b = l.P.to(x + J.x, y + J.y), dt = W3.dt || .016, S = l.P.stairs, up = S && S(a[0], a[1], b[0] - a[0], b[1] - a[1]), dx = up ? up[0] : b[0] - a[0], dz = up ? up[1] : b[1] - a[1], go = (u, v, q) => l.H.walk(a[0], a[1], u, v, q, dt); let r = go(dx, dz, sp);
    /* stopped dead by a small corner (a post, a door frame, the end of a fence): slip round it to the side that is open within 9 px, instead of standing there pushing */
    if (sp > 0 && Math.hypot(r[0] - a[0], r[1] - a[1]) < sp * .2) { const n = Math.hypot(dx, dz) || 1, ux = dx / n, uz = dz / n; let best = 0;
      for (const o of [3, 6, 9]) { for (const sd of [1, -1]) { const X = a[0] - uz * o * sd, Z = a[1] + ux * o * sd; if (l.H.probe(X, Z, ux, uz, 4)) { best = sd; break; } } if (best) break; }
      if (best) r = go(-uz * best, ux * best, sp * .8); }
    return l.P.from(r[0], r[1]); };
  W3.spot = e => { const r = cv.getBoundingClientRect(), s = R.S; if (R.P.spot) return R.P.spot((e.clientX - r.left) * DPR / s, (e.clientY - r.top) * DPR / s); const h = R.H.touch((e.clientX - r.left) * DPR / s, (e.clientY - r.top) * DPR / s), q = R.P.from(h[0], h[1]); return [q[0], q[1] - (h[2] > 26 && !R.P.raw ? h[2] - 16 : 0)]; };

  /* the way round for a tap, the town people and the practice players: found by walking the 3D place itself, once */
  /* the 3D town goes on past the bottom of the flat map: over the road and down the path to the South (Chris, 23 Dec 2026: "walking on the path below the bus stop should take the player to the south") */
  /* (1 Jan 2027, his red line) a bit further down that path: 9 px past the last block. The ground there is only drawn, so the last steps are walked here (W3.step: PATH) */
  const PATH = {x0: 266, x1: 294, y: 1172, end: 1211}; W3.town = {rows: Math.ceil(1178 / TG), end: PATH.end, way: PATH.y - 10};
  W3.grid = (loc, gw, gh, gs, X0) => { if (loc === -1) gh = W3.town.rows; if (PL[loc] && PL[loc].walk === false) return null; const P = placeOf(loc), f = P && W3.F[P.t]; if (!f || !f.ok) return null; if (f.g && f.g.length === gw * gh) return f.g; const m = WL.me;
    const C = (i, j) => P.to(i * gs + gs / 2 - X0, j * gs + gs / 2), c = (x, y) => [Math.floor((x + X0) / gs), Math.floor(y / gs)], from = (P.add ? P.add() : []).map(q => c(q[0], q[1])); if (m && m.loc === loc) from.push(c(m.x, m.y)); if (!from.length) return null; f.g = f.H.grid(gw, gh, C, from);
    if (P.shut) for (const [a, b, c1, d] of P.shut()) { const [i0, j0] = c(a, b), [i1, j1] = c(c1, d); for (let j = Math.max(0, j0); j <= Math.min(gh - 1, j1); j++) for (let i = Math.max(0, i0); i <= Math.min(gw - 1, i1); i++) f.g[j * gw + i] = 0; }   /* nobody's way goes through here (the market stalls) */
    return f.g; };
  /* can somebody stand there? null = ask the flat map */
  W3.ok = (loc, x, y) => { if (loc >= 0 && loc < 100 || scene !== scenes.town || !WL.me || WL.me.loc !== loc) return null; const H = loc >= 100 ? hallOf(loc) : null, gw = H ? H.gw : TGW, gh = H ? H.gh : W3.town.rows, gs = H ? H.gs || TG : TG, X0 = H ? 0 : MAPX; if (!gw || !gh) return null; const g = W3.grid(loc, gw, gh, gs, X0); if (!g) return null; const i = Math.floor((x + X0) / gs), j = Math.floor(y / gs); return i >= 0 && j >= 0 && i < gw && j < gh && !!g[j * gw + i]; };
  /* what the world has built together (build.js): L = [{id, x, y (the middle of its front edge on the map), k}]. off: how far from there it stands in blocks, and how deep it is */
  W3.pj = {L: [], sig: '[]', off: {}};
  W3.build = f => { const J = W3.pj; if (!f.H || !f.H.proj || (f.pj || '[]') === J.sig) return; f.pj = J.sig; const P = PL[-1]; try { J.off = f.H.proj(J.L.map(q => { const w = P.to(q.x, q.y); return {id: q.id, x: w[0], z: w[1], k: q.k}; })); f.g = null; } catch (e) { console.warn('w3d build', e); } };
  /* the hut each of the ten spots wears (index.html cabinTheme), said to the 3D town when one changes: yours, and everybody's who is here (Chris, 29 Dec 2026) */
  W3.huts = (f, now) => { if (!f.H || !f.H.huts || !now && (f.hn = (f.hn | 0) + 1) % 20) return Promise.resolve(); const L = TOWN.cabins.map((c, i) => { const k = cabinTheme(i); return k === 'postman' ? (window.PH && PH.evil() ? 'evil' : 'postman') : k === 'pmhelp' ? 'postman' : k === 'pmevil' ? 'evil' : k === 'classic' ? null : k; }), s = L.join(); if (f.hs === s) return Promise.resolve(); f.hs = s; return f.H.huts(L).catch(e => { console.warn('w3d huts', e); f.hs = null; }); };
  /* the town in 3D, if that is where you are: for placing one */
  W3.placing = () => { const l = live(); return l && l.P === PL[-1] ? l : null; };
  /* two fingers, the wheel, the right button: the 3D camera's own moves */
  { const ids = new Map(), send = (k, e) => { const l = live(); if (!l) return; const r = cv.getBoundingClientRect(), w = W3.F[l.P.t].el.contentWindow; l.H.cv.dispatchEvent(new w.PointerEvent(k, {pointerId: e.pointerId, clientX: e.clientX - r.left, clientY: e.clientY - r.top, button: 0, buttons: 1, pointerType: e.pointerType})); };
    /* TWO FINGERS ARE THE CAMERA AND NOTHING ELSE (Chris, 23 Dec 2026, on his phone: "when I'm pinching, trying to adjust the camera angle, it's moving my character"). A finger on the world waits a blink
       before it counts as "walk there": a second one makes it a pinch. A pinch that starts on the joystick lets go of the stick and puts you back where you stood */
    const PINCH = 350, BLINK = 150, joy = document.getElementById('joy'), knob = joy.querySelector('i'); let two = false, wait = null, own = false, from = null;
    const busy = () => typeof DECOR !== 'undefined' && DECOR.on || typeof PJ !== 'undefined' && PJ.ghost || FISH.on || !!document.querySelector('.modal.on') || WL.fading, stop = e => { e.stopImmediatePropagation(); if (e.cancelable) e.preventDefault(); };
    const fire = () => { if (!wait) return; const e = wait.e; clearTimeout(wait.t); wait = null; own = true; try { cv.dispatchEvent(new PointerEvent('pointerdown', {bubbles: true, cancelable: true, pointerId: e.pointerId, pointerType: e.pointerType, clientX: e.clientX, clientY: e.clientY, button: 0, buttons: 1, isPrimary: true})); } finally { own = false; } };
    addEventListener('pointerdown', e => { if (own || !live()) return; const on = joy.contains(e.target); if (e.target !== cv && !on || busy()) return; const now = performance.now(), m = WL.me;
      if (two) { stop(e); if (ids.size < 2) { ids.set(e.pointerId, {e, on, t: now}); send('pointerdown', e); } return; }
      const A = [...ids.values()][0];
      if (!A) { ids.set(e.pointerId, {e, on, t: now}); from = [m.x, m.y, m.loc]; if (!on && e.pointerType === 'touch') { stop(e); wait = {e, id: e.pointerId, t: setTimeout(fire, BLINK)}; } return; }
      /* walking with the stick and a finger lands on the world, or the other way round: that is not a pinch, you walk on */
      if ((A.on || on) && now - A.t > PINCH) { if (A.on) stop(e); else { ids.clear(); HOLD = null; m.path = []; ids.set(e.pointerId, {e, on, t: now}); } return; }
      stop(e); two = true; if (wait) { clearTimeout(wait.t); wait = null; } ids.set(e.pointerId, {e, on, t: now});
      if (A.on) { JOY.on = false; JOY.m = 0; JOY.id = null; joy.classList.remove('held'); knob.style.transform = ''; }
      HOLD = null; m.path = []; m.todo = null; m.walk = false; if (now - A.t < PINCH && from && from[2] === m.loc) { m.x = from[0]; m.y = from[1]; }
      for (const q of ids.values()) send('pointerdown', q.e); }, true);
    addEventListener('pointermove', e => { const q = ids.get(e.pointerId); if (!q) return; q.e = e; if (two) { send('pointermove', e); stop(e); } else if (wait && wait.id === e.pointerId) stop(e); }, true);
    for (const k of ['pointerup', 'pointercancel']) addEventListener(k, e => { if (!ids.delete(e.pointerId)) return; if (two) { send(k, e); stop(e); if (!ids.size) two = false; return; } if (wait && wait.id === e.pointerId) { if (k === 'pointerup') fire(); else { clearTimeout(wait.t); wait = null; } } }, true);
    addEventListener('blur', () => { ids.clear(); two = false; if (wait) { clearTimeout(wait.t); wait = null; } });
    cv.addEventListener('wheel', e => { const l = live(); if (!l) return; e.preventDefault(); const w = W3.F[l.P.t].el.contentWindow; l.H.cv.dispatchEvent(new w.WheelEvent('wheel', {deltaY: e.deltaY, cancelable: true})); }, {passive: false}); }
  return W3; })();
/* the taps and the ends of things come between two pictures: then the last picture still counts */
if (window.W3D) { const w = wxy; wxy = function (e) { const m = WL.me, P = m && scene === scenes.town && W3D.places[m.loc], f = P && W3D.F[P.t]; return f && f.ok ? W3D.spot(e) : w.apply(this, arguments); }; }
/* wading in a small pond sounds as it does by the Deep Seas */
if (window.W3D) { const fs = footstep; footstep = function (e, dt, s) { const H = W3D.on !== undefined && W3D.cur && W3D.cur.H; return fs(e, dt, H && e === WL.me && W3D.places[e.loc] && H.me.y === H.WADE ? 'wade' : s); }; }
/* a door waits for the 3D place behind it as well */
if (window.W3D) { const da = doorArt; doorArt = function (ci) { const a = da.apply(this, arguments), g = W3D.clear(ci), b = g ? g.then(() => W3D.ready(ci)) : W3D.ready(ci); return a && b ? Promise.all([a, b]) : a || b; }; }
/* finding the way: the 3D place's own ground */
if (window.W3D) { const gp = gridPath; gridPath = function (G, gw, gh, gs, ...a) { try { if (scene === scenes.town && WL.me) { const l = G === TOWNG || G === TOWNC ? -1 : WL.me.loc, H = l >= 100 ? hallOf(l) : null; if (l === -1 || (H && H.g === G)) { const g3 = W3D.grid(l, gw, gh, gs, l === -1 ? MAPX : 0); if (g3) { G = g3; if (l === -1) gh = W3D.town.rows; } } } } catch (e) { console.warn('w3d grid', e); } return gp.call(this, G, gw, gh, gs, ...a); }; }

/* ---------- the town and the South ---------- */
if (window.W3D) {
  /* the town's own: the wheel turns there in blocks (island/spinwheel.js), the bench stands there already */
  JETTY[0] = 610;   /* the 3D jetty is shorter: the ship lies past its end */
  W3D.use(-1, {add: () => [[280, 436]], skip: o => o.img === IMG['fish/stall'] || o.img && o.img === IMG['npc/bench'] || o.x === WHEEL_AT[0] - 21 && o.y === WHEEL_AT[1] - 51,
    before(f) { const w = f.el.contentWindow; W3D.build(f); W3D.huts(f); if (f.wh === undefined) f.wh = w.eval('WHEEL3'); if (!f.wh) return; f.el.contentWindow.eval('SHIP3').mine(typeof tbMine === 'function' && tbMine()); if (!f.wc) { f.wc = 1; f.wh.colours(WSEG.map(s => [s.w, '#' + s.rgb.map(v => v.toString(16).padStart(2, '0')).join('')])); } f.wh.turn(WL.wheel.a); }});
  W3D.use('south', {t: 'south', ...W3D.at2(0, 224), add: () => [[400, 60]], shut: () => S_STALLS.map(([x, y]) => [x - 2, y + 24, x + 50, y + 57]), skip: o => { const n = i => IMG[i] && o.img === IMG[i]; if (n('bld/blacksmith') || n('s/mine') || n('s/sign') || n('s/rocks') || n('s/rocks-shut') || n('nx/shack')) return true;
    for (const c of S_STALL_COL) { const im = IMG['s/stall-' + c]; if (im && (o.img === im || o.img === im.__sh)) return o.after ? 'after' : true; } return !!S_PROPS.some(q => propImg(q) === o.img); }});
  if (window.wood3) wood3();   // the Glowwood (glowwood.js)
  W3D.use('forest', {t: 'forest', ...W3D.at2(0, 224), add: () => [[770, 394]], skip: o => o.img === IMG['f/mural'] || F_PROPS.some(q => propImg(q) === o.img)});
}

/* ---------- THROUGH A DOOR (his words: "i want the doors to open and the player walks inside the building") ----------
   The door swings open, you walk in, and only then it gets dark. On the other side you come walking out of the door there. Everything else about a door is the game's own (wlDoor). */
if (window.W3D) { const W3 = W3D, SP_ = 84; let tr = null; const mid = (a, b, k) => a + (b - a) * k;
  const door = (l, o) => { const P = W3.places[l], f = P && !W3.dead && W3.F[P.t], q = W3.places[o]; if (!f || !f.ok || !f.H.door) return null; try { const D = f.H.door(q ? q.t : '', l === -1 && o >= 0 && o < 10 ? o : -1); return D && {...D, P, l}; } catch (e) { console.warn('door3', e); return null; } };
  const shut = D => { let k = 1; const iv = setInterval(() => { k -= .34; try { D.open(Math.max(0, k)); } catch (e) {} if (k <= 0) clearInterval(iv); }, 90); };
  W3.walking = () => !!tr;   // someone is still on their way through a door (labquest.js waits for it)
  const wd = wlDoor; wlDoor = function (ci) { const m = WL.me; if (WL.fading || (WL.noDoor && WL.noDoor[0] === ci && performance.now() < WL.noDoor[1])) return; const D = m && scene === scenes.town && !m.ko && !isFly(m) && !m.car && door(m.loc, ci); if (!D) return wd.apply(this, arguments);
    const g = D.P.to(m.x, m.y); if (Math.hypot(g[0] - D.x, g[1] - D.at) > 70) return wd.apply(this, arguments);
    WL.fading = true; m.path = []; m.todo = null; if (D.ex !== undefined) { if ((g[0] - D.x) * (D.ex - D.x) + (g[1] - D.at) * (D.end - D.at) > 0) { D.x = g[0]; D.at = g[1]; } } else if ((g[1] - D.at) * D.s > 0) D.at = g[1]; const T1 = Math.max(.16, Math.min(.34, Math.hypot(g[0] - D.x, g[1] - D.at) / 95)); tr = {D, ci, m, go: true, t: 0, g, T1, T2: Math.hypot(D.ex !== undefined ? D.ex - D.x : 0, D.end - D.at) / (D.sp || SP_), sent: false}; };
  const wi = wlDoorIn; wlDoorIn = function (ci) { const m = WL.me, was = m && m.loc; if (tr && tr.go) { shut(tr.D); tr = null; } const r = wi.apply(this, arguments), D = m && m.loc === ci && door(ci, was); if (D) { const g = D.P.to(m.x, m.y); const X1 = D.ex !== undefined ? D.ex : D.x; if (Math.hypot(g[0] - X1, g[1] - D.end) < 110) { const far = Math.hypot(D.ex !== undefined ? g[0] - X1 : 0, g[1] - D.end); tr = {D, m, go: false, t: 0, g, T2: Math.max(.22, Math.min(D.ex !== undefined ? .9 : .44, far / SP_)), end: [m.x, m.y]}; D.open(1); const q = D.P.from(X1, D.end); m.x = q[0]; m.y = q[1]; } } return r; };
  const put = (m, D, x, z, s, w) => { const q = D.P.from(x, z); m.x = q[0]; m.y = q[1]; m.dir = D.ex !== undefined ? ((D.ex < D.x) === (s === D.s) ? 'left' : 'right') : s < 0 ? 'back' : 'front'; m.walk = w; m.moving = w; };
  /* THE DOORWAY ITSELF DECIDES (24 Dec 2026). Chris: "some buildings im walking into, the doors open but it doesnt load the interior, im just walking around in the building". The game's own door spots are a strip
     ten dots deep that only counts a push almost straight at it: come in aslant and you were past it. Now whoever stands in a doorway goes through it, whichever way they came; a door that does not let you in is shut: you stay in front of it */
  const enter = (D, P, m, g) => { const q = P.from(D.x, D.at), was = [m.x, m.y, m.dir];   // from where you stand, through this door
      m.x = q[0]; m.y = q[1]; m.path = []; m.todo = null; WL.bldT = 0; const J = {x: 0, y: D.s, m: 1};
      if (D.hut >= 0) wlDoor(D.hut); else if (m.loc < 0 && D.to === 'forest') wlDoor(FOREST); else if (m.loc < 0) { const b = BUILDINGS.find(b => !b.proj && b.k === D.to); if (b) bldEnter(b); } else hallJoy(m, J);
      if (tr && tr.go && tr.m === m) { m.x = was[0]; m.y = was[1]; m.dir = was[2]; tr.g = g; return null; } return WL.fading ? null : was; };   // null = on your way; else it did not open, and that is where you stood
  /* A TAP ON YOURSELF AT A DOOR IS THE DOOR (31 Dec 2026): you stand right in front of it, so your own figure is what a finger on the door hits. Every building in the town and the South.
     The powers' own menu (powers.js) keeps its taps: with powers of your own, a tap on the figure is the menu and a tap on what you see of the door round it is the door */
  const doorBy = m => { if (!m || W3.dead || WL.fading || tr || m.seat || m.ko || m.car || m.fly || isFly(m) || !(m.loc < 0 || m.loc === SOUTH)) return null; const P = W3.places[m.loc], f = P && W3.F[P.t]; if (!f || !f.ok || W3.cur !== f || !f.H.doors) return null; const g = P.to(m.x, m.y); if (!f.dl || !f.dl.length) f.dl = f.H.doors();
    for (const D of f.dl) { if (D.ex !== undefined) continue; const k = (g[1] - D.at) * D.s; if (k > -26 && k < 4 && Math.abs(g[0] - D.x) <= D.w + 4) return {D, P, g, f}; } return null; };
  W3.onMe = (m, px, py) => { const q = WL.pos.get(m), P = W3.places[m.loc], f = P && W3.F[P.t]; if (!q || !f || !f.ok) return false; const g = P.to(m.x, m.y), y1 = f.H.at(g[0], f.H.me.y, g[1])[1] * S / DPR, h = y1 - q.y; return py > q.y - 2 && py < y1 + 3 && Math.abs(px - q.x) < h * .34; };   // on the figure as it is drawn
  W3.doorBy = m => !!doorBy(m);
  W3.selfDoor = (m, px, py) => { const q = WL.pos.get(m); if (!q || !(Math.hypot(q.x - px, q.y + 18 - py) < 22 || W3.onMe(m, px, py))) return false; const T = doorBy(m); if (!T) return false; const no = enter(T.D, T.P, m, T.g); if (no) [m.x, m.y, m.dir] = no; return !no; };
  const mouth = (f, m) => { if (WL.fading || m.seat || m.ko || m.car || isFly(m) || !f.H.doors) return; const P = W3.places[m.loc], g = P.to(m.x, m.y); if (!f.dl || !f.dl.length) f.dl = f.H.doors();
    for (const D of f.dl) { if (D.ex !== undefined) {   /* a way in that looks another way than south (island/gate.js): how far in, and how far to the side */ const u = D.ex - D.x, v = D.end - D.at, n = Math.hypot(u, v), a = ((g[0] - D.x) * u + (g[1] - D.at) * v) / n; if (a < 0 || a > 90 || Math.abs((g[0] - D.x) * v - (g[1] - D.at) * u) / n > D.w) continue; wlDoor(D.to === 'forest' ? FOREST : D.hut); return; }
      const k = (g[1] - D.at) * D.s; /* only as deep as the doorway goes: it was 90, and a hut is not that deep, so the grass behind it counted as its doorway (1 Jan 2027) */ if (k < Math.max(3, Math.abs(D.at - D.z0) - 2) || k > (isFinite(D.end) ? Math.abs(D.end - D.at) + 14 : 26) || Math.abs(g[0] - D.x) > D.w) continue; enter(D, P, m, g); return; } };
  const tk = W3.take; W3.take = function () { { const m = WL.me, P = m && scene === scenes.town && !W3.dead && W3.places[m.loc], f = P && W3.F[P.t]; if (f && f.ok && !tr) try { mouth(f, m); } catch (e) { console.warn('doorway', e); } }
    const T = tr, m = WL.me; if (T) { if (T.m !== m || m.loc !== T.D.l) tr = null; else { T.t += Math.min(.05, W3.dt || .016); const D = T.D, t = T.t;
      if (T.go) { D.open(Math.min(1, t / .16)); if (t < T.T1) { const k = t / T.T1; put(m, D, mid(T.g[0], D.x, k), mid(T.g[1], D.at, k), D.s, Math.hypot(T.g[0] - D.x, T.g[1] - D.at) > 2); } else { const k = Math.min(1, (t - T.T1) / T.T2); put(m, D, D.ex !== undefined ? mid(D.x, D.ex, k) : D.x, mid(D.at, D.end, k), D.s, k < 1); }
        if (!T.sent && t > T.T1 + T.T2 * .3) { T.sent = true; WL.fading = false; wd(T.ci); } else if (T.sent && !WL.fading) { shut(D); tr = null; m.x = D.P.from(T.g[0], T.g[1])[0]; m.y = D.P.from(T.g[0], T.g[1])[1]; } }   /* (the place behind it did not load: back out you come) */
      else { const k = Math.min(1, t / T.T2); put(m, D, mid(D.ex !== undefined ? D.ex : D.x, T.g[0], k), mid(D.end, T.g[1], k), -D.s, k < 1); if (k >= 1) { [m.x, m.y] = T.end; m.walk = false; tr = null; shut(D); } } } }
    return tk.apply(this, arguments); }; }

/* ---------- THE CAMERA, in the game's own menu (23 Dec 2026). Chris: "in settings have camera settings to change the default, and have a "Mafia Original" setting". Everyday, Mafia Original (straight on,
   like the flat map) or your own; the card lies low, so the world changes behind it. Kept on this phone (m2_cam: the island's page uses the same) ---------- */
if (window.W3D) { const NM = {day: 'Everyday', orig: 'Mafia Original', own: 'My own'}, LO = .36, HI = 1.04, D = [-12 * Math.PI / 180, .7544], $1 = s => document.querySelector(s);
  const load = (key, d) => { let q = {yaw: D[0], tilt: D[1], z: 0, own: null, ...d}; try { const s = JSON.parse(LABSTORE.getItem(key)); if (s && NM[s.k]) q = {...q, ...s}; } catch (e) {} if (!Array.isArray(q.own) || !q.own.every(isFinite)) q.own = q.k === 'own' ? [q.yaw, q.tilt] : null; q.key = key; q.n = 0; return q; };
  /* the mines and the camp are ALWAYS seen the Mafia Original way (Chris, 23 Dec 2026: "lets make the default view when entering the mines the mafia original camera"; 24 Dec: "the mine's angle got reset to be the everyday camera angle".
     It could be changed from the menu while you were down there, and then it stayed changed). The menu's Camera is not offered there */
  /* a boss fight is always seen the Mafia Original way, whatever your own camera is, and so are the end of Blight's story on his jetty and his workshop (Chris, 24 Dec 2026: "When in a boss fight, it should go to Mafia original camera view. So you can see a bit more"); your own comes back when it is over */
  const BOSS3 = /^(crabpit|bldock|blpit|ossuary|rotw)$/, boss = W3D.boss = f => !!f && (BOSS3.test(f.t) || /^(grave|crypt)$/.test(f.t) && !!(window.digDbg && digDbg.on) || f.t === 'seaship' && (typeof KRA === 'object' && !!KRA.A && KRA.A.ph !== 'W' || typeof SMG === 'object' && !!SMG.duel)), tag = (f, a) => a.n + (boss(f) ? 'b' : '');
  const all = load('m2_cam', {k: 'day'}), under = f => !!f && (f.t === 'mine' || f.t === 'camp'), of = () => all; let c = all;
  const st = document.createElement('style'); st.textContent = `#camCard{position:absolute;left:10px;right:10px;bottom:calc(10px + env(safe-area-inset-bottom));z-index:60;padding:12px 13px 14px;display:none;background:#1d1a36;border:3px solid #110f22;box-shadow:inset 0 3px 0 #2c2950}
#camCard.on{display:block}#camCard .h{display:flex;align-items:center;justify-content:space-between;margin-bottom:9px;font-size:18px}#camCard .o{display:grid;grid-template-columns:1fr 1.25fr 1fr;gap:7px}#camCard .o .btn{padding:11px 2px 13px;font-size:14px;min-width:0;white-space:nowrap}
#camCard .o .btn:not(.on){filter:saturate(.55) brightness(.72)}#camCard label{display:grid;grid-template-columns:58px 1fr;align-items:center;height:36px;font-size:15px}#camCard label:first-of-type{margin-top:8px}
#camCard input{width:100%;height:34px;margin:0;padding:0;background:none;border:0;box-shadow:none;-webkit-appearance:none;appearance:none;touch-action:none}#camCard input::-webkit-slider-runnable-track{height:10px;background:#34466c;box-shadow:inset 0 0 0 3px #110f22}
#camCard input::-webkit-slider-thumb{-webkit-appearance:none;width:20px;height:26px;margin-top:-8px;border-radius:0;background:#f1f3f6;border:3px solid #110f22;box-shadow:inset 0 -3px 0 #b8c2d4}#camCard input::-moz-range-track{height:10px;background:#34466c;box-shadow:inset 0 0 0 3px #110f22}#camCard input::-moz-range-thumb{width:14px;height:20px;border-radius:0;background:#f1f3f6;border:3px solid #110f22}`; document.head.append(st);
  const el = document.createElement('div'); el.id = 'camCard'; el.innerHTML = `<div class="h"><b>CAMERA</b><button class="btn">${ic('cross', 2, 'solo')}</button></div><div class="o">${Object.keys(NM).map(k => `<button class="btn" data-k="${k}">${NM[k]}</button>`).join('')}</div><label>Turn<input type="range" min="-180" max="180"></label><label>Height<input type="range" min="0" max="100"></label><label>Zoom<input type="range" min="-1" max="2"></label>`; $1('#phone').append(el);
  const row = document.createElement('button'); row.className = 'btn mrow'; row.id = 'menuCam'; row.innerHTML = 'Camera<b></b>'; $1('#menuSnd').after(row);
  const [iT, iH, iZ] = el.querySelectorAll('input');
  const now = (a = c) => a.k === 'orig' ? null : a.k === 'own' && a.own ? a.own : D, put = (f, snap) => { if (f && f.H && f.H.cam) { const a = of(f), k = boss(f) || under(f) ? 'orig' : a.k, q = now(a) || D; f.H.cam(k, q[0], q[1], a.z, snap); f.cam3 = tag(f, a); } };
  /* Parkville is a frame of its own (w3bus.js): the same camera there */
  const other = () => { const I = W3D.alt && W3D.alt(); if (I) { const q = now() || D; I.cam(c.k, q[0], q[1], c.z); } return !!I; };
  const show = () => { row.querySelector('b').textContent = c.k === 'orig' ? 'Original' : NM[c.k]; for (const b of el.querySelectorAll('[data-k]')) b.classList.toggle('on', b.dataset.k === c.k); const q = now() || [0, .733]; iT.value = Math.round(q[0] * 180 / Math.PI); iH.value = Math.round((q[1] - LO) / (HI - LO) * 100); iZ.value = c.z; };
  const save = () => { c.n++; const q = now() || D; try { LABSTORE.setItem(c.key, JSON.stringify({k: c.k, yaw: q[0], tilt: q[1], z: c.z, own: c.own})); } catch (e) {} if (!other()) put(W3D.cur); show(); };
  /* a place you come into is in your camera from its very first picture (Chris, 23 Dec 2026: "going into a new area/scene in mafia original makes the camera start at the angle then moves") */
  let shown = null; W3D.camFix = (f, fresh) => { if (fresh) { put(f, true); return; } if (f !== shown) { shown = f; c = of(f); put(f, true); show(); } else if (f.cam3 !== tag(f, c)) put(f); };
  for (const b of el.querySelectorAll('[data-k]')) b.onclick = () => { sfx('click'); c.k = b.dataset.k; if (c.k === 'own' && !c.own) c.own = [...D]; save(); };
  iT.oninput = iH.oninput = () => { c.k = 'own'; c.own = [iT.value * Math.PI / 180, LO + (HI - LO) * iH.value / 100]; save(); }; iZ.oninput = () => { c.z = +iZ.value; save(); };
  const open = on => { el.classList.toggle('on', on); if (on) show(); }; el.querySelector('.h .btn').onclick = () => { sfx('close'); open(false); };
  row.onclick = () => { sfx('click'); $1('#menuModal').classList.remove('on'); open(true); }; cv.addEventListener('pointerdown', () => open(false));
  setInterval(() => { const on = !W3D.dead && (W3D.alt && W3D.alt() || W3D.cur && !under(W3D.cur)) && scene === scenes.town; row.style.display = on ? '' : 'none'; if (!on) open(false); }, 700); show(); }
