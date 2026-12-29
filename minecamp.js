/* ================= THE CAMP (24 Dec 2026) =================
   Chris: "we need to have people waiting at level 15 to be a checkpoint where they can step aside and stay safe out of the mine, and they can buy some gear that they may need. this includes armour, food, potions, etc."
   A warm room dug into level 15's rock. The way in is a doorway in the mine (mine.js calls wlDoor(CAMP)); the way out is its own doorway, back to the mine.
   Three people, always there: Hesta behind the stall (the shop), Otto at the pot (the shop, open at the food), and Dunstan on the log (what he knows about the levels below).
   The room in 3D: island/place-camp.js + island/camp.png (mafia2-art/town3d/make_int_camp.py, which makes the ?flat pictures too). The people's art: tools/make_camp_people.py.
   What is for sale, what you own and the buying: window.MGEAR (minegear.js). */
(() => {
  if (typeof HALLS === 'undefined' || typeof wlDoor !== 'function') return;
  const CAMP = 100 + HALLS.length, SPAWN = [145, 227, 'back'];
  HALLS.push({k: 'camp', name: 'The Camp', step: 'stone', door: [145, 238], spawn: SPAWN, exit: typeof MINE === 'number' ? MINE : -1, spots: [], hint: ' '});
  const H = HALLS[CAMP - 100]; window.CAMP = CAMP; window.CAMP_IN = SPAWN.slice();
  const lsG = k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, lsS = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
  const inCamp = () => { const m = WL.me; return !!m && scene === scenes.town && m.loc === CAMP; }, in3 = () => !!(window.W3D && !W3D.dead);
  const dirFrom = (dx, dy) => Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : (dy < 0 ? 'back' : 'front');

  /* ---------- the people. at = where you stand to talk to them ---------- */
  const T = {talk: null, cool: 0, want: null, last: 0, crackle: 0};
  const N = [
    {id: 'quarter', x: 208, y: 99, dir: 'front', at: [208, 131], r: 30, shop: 'armour', round: [[208, 99, 'front', 9], [194, 99, 'front', 6], [212, 91, 'back', 4], [224, 99, 'front', 7], [201, 91, 'back', 3]],
      first: ['You made it to fifteen. Most of them turn round at ten.', "I'm Hesta. Nothing from out there comes in here. I see to that.", "Armour, food, potions. Look all you like. It's cheaper than dying."],
      life: [['Back again. Good. That means it works.'], ['What are you short of?'], ['The iron one is heavy. So is a golem.'], ['Buy a rope. Everyone laughs at the rope until they need it.'], ['I counted the bottles this morning. I will count them again tonight.'], ['Mind the vest. I stitched it myself.'], ["Going deeper? Then you're going shopping."], ['No, I do not haggle. Not even with Otto.']]},
    {id: 'cook', x: 113, y: 157, dir: 'right', at: [113, 157], r: 30, shop: 'food', solid: 1,
      first: ["Come in, come in. It's only stew, it doesn't bite.", "Otto. I cook. Hesta sells. Dunstan complains.", 'Take a bowl down with you. A hot one puts a heart back.'],
      life: [['Same stew as yesterday. It gets better every day.'], ['Mushrooms, onions, and something Dunstan found.', "Don't ask Dunstan."], ['The pot has not been empty in six years.'], ['Hungry people dig badly.', 'I have seen the walls. I can tell who skipped lunch.'], ['Sit a while. The mine is not going anywhere.'], ['I dropped my good spoon down the shaft once.', 'Somebody down there is eating well.']]},
    {id: 'oldminer', x: 187, y: 150, dir: 'left', at: [176, 153], r: 27, sit: 25,
      first: ['Sit down before you fall down.', "Dunstan. Forty years I've dug this hole. This is as far as I go now.", 'Two levels under us there are golems. Green ones, with stones growing out of their backs.', "King's Golems. That is Kingstone they carry. You won't find it in any wall."],
      life: [['Seventeen and eighteen. That is where the green ones walk.', 'Look for the stones on their backs.'], ["Kingstone only comes off a King's Golem.", 'It does not come off easy.'], ['There is something locked up at the very bottom. Level twenty.', 'I heard it breathe once. I came straight back up.'], ['That lock on twenty is not there to keep us out.', 'Think about that one on the way down.'], ['A green golem looks slow.', 'I had two good knees when I thought that.'],
        ['My lamp still works.', "I just don't point it down there."], ['I came in to warm my hands.', 'That was nine years ago.'], ['Hesta says I scare the customers.', 'Good. Scared ones buy the armour.'], ['You hear that? No?', 'Good. On twenty you would.']]},
  ].map((p, i) => ({...p, skin: 'camp_' + p.id, ok: false, walk: false, said: [], hit: null, scr: null, k: 0, until: 0, e: {i: 9300 + i, npc: true, phase: i * 1.7}}));
  const [QM, COOK, OLD] = N;

  /* ---------- the pictures: fetched behind the black door the first time (index.html doorArt) ---------- */
  let art = null, ok = false; const FL = {};
  const props = () => FL.p || (FL.p = (async () => { const J = await (await fetch('assets/interiors/camp-props.json?v=' + av('assets/interiors/camp-props.json'))).json(); await load('camp/props', 'assets/interiors/camp-props.png'); const im = IMG['camp/props'];
    FL.o = Object.values(J).map(r => { const c = mk(r[2], r[3]); c.getContext('2d').drawImage(im, r[0], r[1], r[2], r[3], 0, 0, r[2], r[3]); return {img: c, x: r[4], y: r[5], base: r[6]}; }); })().catch(e => { FL.p = null; console.warn('camp props', e); }));
  const getArt = () => art || (art = (async () => { const J = await (await fetch('assets/npc/camp.json?v=' + av('assets/npc/camp.json'))).json();
    await Promise.all([load('hall/camp', 'assets/interiors/camp.png'), load('hallw/camp', 'assets/interiors/camp-walk.png'), window.W3D ? null : props(), ...N.map(async p => { const m = J[p.id]; await load('npc/camp-' + p.id, 'assets/npc/camp-' + p.id + '.png'); const im = IMG['npc/camp-' + p.id];
      const cut = k => { const r = m[k], c = mk(r[2], r[3]); c.getContext('2d').drawImage(im, r[0], r[1], r[2], r[3], 0, 0, r[2], r[3]); return c; }, S = {front: makeDir(cut('front')), back: makeDir(cut('back'), false, []), right: makeDir(cut('right')), left: makeDir(cut('left')), poses: {}};
      for (const k of Object.keys(m)) if (!S[k]) S.poses[k.replace('stirf_', 'chop_right_1').replace('stir_', 'chop_right_')] = {img: cut(k), ax: m[k][4]}; SP[p.skin] = S; p.ok = true; })]); H.g = null; ok = true; })().catch(e => { art = null; throw e; }));
  DOOR_ART.camp = {ok: () => ok, get: getArt};

  /* ---------- the 3D room (no glow: its lamps are its own, and without one the picture is not copied, w3d.js R.fast) ---------- */
  if (window.W3D) W3D.use('camp', {t: 'camp', ...W3D.at2(255, 500), raw: true, room: [268, 532, 548, 762, 60], add: () => [SPAWN], dusk: false});

  /* ---------- in and out ---------- */
  if (!TUNES.camp && TUNES.blcalm) TUNES.camp = Object.assign({}, TUNES.blcalm, {vol: .26});   /* a calm tune the game has already, softer */
  H.from = () => SPAWN;
  H.enter = () => { T.last = 0; T.crackle = 1; T.want = null; if (TUNES.camp && (MUS.want === SCENE_TUNE.town || !MUS.want)) music('camp'); };
  const left = () => { end(); shopOff(); btn.classList.remove('on'); if (MUS.want === 'camp') music(SCENE_TUNE[scene === scenes.town ? 'town' : 'home'] || 'menu'); };

  /* ---------- places to sit: s3_<x>_<z>_<how high>_<which way>_<where you get up> in the 3D world's dots (w3sit.js), so everybody sees you sit there ---------- */
  const SEAT = [[187, 181, 25, 'l', 176, 181], [108, 204, 25, 'b', 108, 194], [132, 204, 25, 'b', 132, 194], [126, 103, 26, 'f', 126, 119], [150, 103, 26, 'f', 150, 119]].map(s => ({x: s[0], y: s[1], top: s[2], d: s[3], by: [s[4], s[5]], k: `s3_${s[0] + 255}_${s[1] + 500}_${s[2]}_${s[3]}_${s[4] + 255}_${s[5] + 500}`}));
  const DN = {l: 'left', r: 'right', f: 'front', b: 'back'};
  { const ws = wlSeat; wlSeat = function (k, e) { if (e && e.loc === CAMP && !in3()) { const s = SEAT.find(s => s.k === k); if (s) { const y = s.y - (s.top - 16) + (s.d === 'l' ? 1 : 3); return {stand: s.by, sit: [s.x, y], hop: [s.x, y], din: DN[s.d], dout: DN[s.d], lift: 5, sortY: s.y + 11, dur: .38, hall: true}; } } return ws.apply(this, arguments); }; }
  const free = m => !WL.fading && !m.ko && !m.seat && !m.car && !m.ab && !isFly(m);
  function sit(s) { const m = WL.me; if (!free(m)) return; if (seatTaken(m, s.k)) { wlSay('Someone is already there.'); return; } if (Math.hypot(s.by[0] - m.x, s.by[1] - m.y) < 24) wlSit(m, s.k); else wlGo(m, s.by[0], s.by[1], () => wlSit(m, s.k)); }

  /* ---------- what they do ---------- */
  const busy = p => T.talk && T.talk.p === p;
  function step(now, dt) { const p = QM;
    if (busy(p)) { p.walk = false; p.dir = 'front'; p.until = now + 3000; }
    else { const g = p.round[p.k], d = Math.hypot(g[0] - p.x, g[1] - p.y); if (d > .4) { const s = Math.min(d, 20 * dt); p.dir = dirFrom(g[0] - p.x, g[1] - p.y); p.x += (g[0] - p.x) / d * s; p.y += (g[1] - p.y) / d * s; p.walk = true; p.until = now + g[3] * 1000; } else { p.walk = false; p.dir = g[2]; if (now > p.until) p.k = (p.k + 1) % p.round.length; } if (p.walk) window.FOLK_MOVE = now; }
    if (now > T.crackle) { if (T.crackle > 1) sfx('tav_pop'); T.crackle = now + 500 + Math.random() * 2400; } }
  /* Otto: a few slow rounds of the pot, a rest, a look up */
  const STIR = [0, 1, 2, 3, 2, 1]; const stir = now => { const t = (now + 900) % 13000; return t < 9600 ? STIR[Math.floor(t / 230) % 6] : t < 11200 ? 1 : -1; };
  function drawOf(p, now) { const o = {e: p.e, p, name: p.skin, dir: p.dir, x: p.x, y: p.y, t: now, phase: p.e.phase, walk: p.walk}, m = WL.me;
    if (p === COOK) { if (busy(p)) o.dir = dirFrom(m.x - p.x, m.y - p.y); else { const f = stir(now); if (f >= 0) { o.pose = 'chop'; o.step = in3() ? f : 10 + f; } else o.dir = 'front'; } }
    if (p === OLD) { o.pose = 'sit'; o.noShadow = true; o.lift = Math.floor((now + 700) / 1300) % 2 ? 0 : -1; if (in3()) o.up3 = p.sit - 4; else { o.y = p.y - (p.sit - 16) + 1; o.sortY = p.y + 9; }
      if (busy(p) && !m.seat && m.y > p.y + 14) o.dir = 'front'; }
    return o; }

  /* ---------- without the 3D world: the pieces you can walk behind, and the fire ---------- */
  const FI = {w: 30, h: 34, g: null, c: null, a: 0}, FC = ['', '#3a1210', '#7c1f12', '#a82a14', '#c83c18', '#e2541a', '#f0701e', '#ff8c26', '#ffa634', '#ffc244', '#ffda72', '#fff0a4'];
  function fire(dt) { const F = FI, W = F.w, G = F.g || (F.g = new Uint8Array(W * F.h)); if (!F.c) F.c = mk(W, F.h); F.a = Math.min(.2, F.a + (dt || .016)); while (F.a > .06) { F.a -= .06; for (let x = 0; x < W; x++) G[(F.h - 1) * W + x] = x > 3 && x < W - 4 ? 11 : 0;
      for (let y = 1; y < F.h; y++) for (let x = 0; x < W; x++) { const v = G[y * W + x], r = Math.random() * 3 | 0, q = Math.max(0, Math.min(W - 1, x - r + 1)); G[(y - 1) * W + q] = Math.max(0, v - (Math.random() < .3 + Math.abs(x - W / 2) * .035 ? 1 : 0)); }
      const g = F.c.getContext('2d'); g.clearRect(0, 0, W, F.h); for (let i = 0; i < W * F.h; i++) if (G[i] > 1 && F.h - 1 - (i / W | 0) >= Math.pow((i % W - W / 2) / (W / 2), 2) * 9) { g.fillStyle = FC[G[i]]; g.fillRect(i % W, i / W | 0, 1, 1); } } return F.c; }
  H.objs = (t, dt) => { if (in3()) return null; if (!FL.o) { props(); return null; } return FL.o.concat({img: fire(dt), x: 134, y: 131, base: 159}); };

  { const ds = drawScene; drawScene = function (people, occ, img, objs) { if (!people || occ || !inCamp()) return ds.apply(this, arguments);
      const now = performance.now(), dt = Math.min(.1, (now - (T.last || now)) / 1000); T.last = now; let mine = []; try { step(now, dt); mine = N.filter(p => p.ok).map(p => drawOf(p, now)); } catch (e) { console.warn('camp', e); }
      const r = ds.call(this, people.concat(mine), occ, img, objs); for (const p of N) p.hit = null; if (r) for (const o of mine) { o.p.hit = r.get(o) || null; r.delete(o); } return r; }; }

  /* ---------- talking ---------- */
  function pick(p) { const n = +lsG('m2_camp_' + p.id) || 0; lsS('m2_camp_' + p.id, String(n + 1)); if (!n) return p.first;
    const c = p.life.map((L, i) => i).filter(i => !p.said.includes(i)), i = p === OLD && n < 4 ? n - 1 : c[Math.floor(Math.random() * c.length)]; p.said.push(i); if (p.said.length > p.life.length - 2) p.said.shift(); return p.life[i]; }   /* what Dunstan knows comes first, the rest after */
  function line() { const K = T.talk; try { sfx('pip'); } catch (e) {} sayLine(K.L[K.i], K.p.id); }
  function talk(p) { const m = WL.me; if (T.talk || performance.now() < T.cool || typeof sayLine !== 'function' || !inCamp() || WL.fading || m.ko || !p.ok) return;
    m.path = []; m.todo = null; m.walk = false; if (!m.seat) { m.dir = dirFrom(p.x - m.x, p.y - m.y); try { netMove(); } catch (e) {} } T.want = null; T.talk = {p, L: pick(p), i: 0}; line(); }
  function end() { if (!T.talk) return; T.talk = null; T.cool = performance.now() + 500; try { sayOff(); } catch (e) {} }
  function next() { const K = T.talk; if (!K) return; if (typeof sayTyping === 'function' && sayTyping()) { sayFinish(); return; } if (++K.i < K.L.length) { line(); return; } end(); if (K.p.shop) shop(K.p.shop); }
  const near = p => { const m = WL.me; return Math.hypot(p.at[0] - m.x, p.at[1] - m.y); };
  function go(p) { const m = WL.me; if (near(p) < p.r || m.seat) { if (near(p) < p.r + 12) talk(p); else if (m.seat) wlUp(m); return; } let a = p.at; if (p.solid) { const s = m.y > p.y + 6 ? [p.x, p.y + 14] : m.y < p.y - 6 ? [p.x, p.y - 12] : [p.x - 17, p.y]; a = s; }
    T.want = p; wlGo(m, a[0], a[1], () => { if (T.want === p) talk(p); }); }
  cv.addEventListener('pointerdown', e => { if (!inCamp() || WL.fading || document.querySelector('.modal.on')) return; if (T.talk) { e.stopImmediatePropagation(); next(); return; }
    const r = cv.getBoundingClientRect(), px = e.clientX - r.left, py = e.clientY - r.top, u = S / DPR; let best = null, bd = 1e9; for (const p of N) { const q = p.scr; if (!q) continue; const dx = Math.abs(q.x - px), dy = Math.abs(q.y + 17 * u - py); if (dx < 13 * u && dy < 20 * u && dx + dy < bd) { bd = dx + dy; best = p; } }
    if (best && !WL.me.ko) { e.stopImmediatePropagation(); WL.sel = null; try { wlMenu(); } catch (x) {} go(best); } else T.want = null; }, true);
  /* a tap on the stall opens it, on a seat sits you down */
  H.tap = (e, m, x, y) => { if (m.seat) { wlUp(m); return true; } if (x > 172 && x < 246 && y > 100 && y < 127) { if (near(QM) < QM.r + 8) talk(QM); else go(QM); return true; }
    if (x > 122 && x < 162 && y > 142 && y < 172 && !(x > 160)) { const a = m.y > 170 ? [145, 180] : [m.x < 142 ? 120 : 172, 160]; wlGo(m, a[0], a[1]); return true; }
    let b = null, bd = 17; for (const s of SEAT) { const d = Math.hypot(s.x - x, (s.y - y) * 1.1); if (d < bd) { bd = d; b = s; } } if (b) { sit(b); return true; } return false; };

  /* ---------- the one round button: talk, or sit ---------- */
  if (window.M2_ICONS && !M2_ICONS.sit) M2_ICONS.sit = ['..KK......', '.KOOK.....', '.KOOK.....', '.KOOK.....', '.KOOKKKKK.', '.KOOOOOOOK', '.KYYYYYYYK', '.KKKKKKKK.', '.KoK..KoK.', '.KKK..KKK.'];
  const btn = rndBtn('campBtn', 'chat', 'Talk'); let aim = null; btn.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); if (T.talk) { next(); return; } if (!inCamp() || !aim) return; if (aim.id) talk(aim); else sit(aim); });
  function look() { const m = WL.me; if (m.ko || WL.fading) return null; let b = null, bd = 1e9; for (const p of N) { const d = near(p); if (p.ok && d < p.r && d - 6 < bd) { bd = d - 6; b = p; } } if (free(m)) for (const s of SEAT) { const d = Math.hypot(s.by[0] - m.x, s.by[1] - m.y); if (d < 15 && d < bd && !seatTaken(m, s.k)) { bd = d; b = s; } } return b; }
  function tick() { const m = WL.me, K = T.talk, on = inCamp(); if (!on) return; if (T.want && !K && near(T.want) < T.want.r && !m.path.length) talk(T.want);
    for (const p of N) { const h = p.hit; p.scr = h ? {x: (h.cx - (cam.fx || 0)) * S / DPR, y: (h.top - (cam.fy || 0)) * S / DPR} : null; } if (K && (near(K.p) > K.p.r + 34 || m.ko)) end();
    aim = document.querySelector('.modal.on') ? null : T.talk ? T.talk.p : look(); const show = !!aim; if (btn.classList.contains('on') !== show) btn.classList.toggle('on', show); if (!show) return; rndIcon(btn, aim.id ? 'chat' : 'sit');
    const pb = $('#punchBtn'), v = pb.style.getPropertyValue('--pb'); if (v && btn.style.getPropertyValue('--pb') !== v) btn.style.setProperty('--pb', v); if (getComputedStyle(pb).display !== 'none') { const b = parseFloat(pb.style.bottom || getComputedStyle(pb).bottom); if (b === b) { const s = (b + 94) + 'px'; if (btn.style.bottom !== s) btn.style.bottom = s; } } }
  { const fr = scenes.town.frame; scenes.town.frame = function (dt, t) { const r = fr.call(this, dt, t); try { tick(); } catch (e) {} return r; }; }
  let was = false; setInterval(() => { const on = inCamp(); if (was && !on) left(); was = on; }, 250);

  /* ---------- THE SHOP: what is in it, what it costs and what you have is MGEAR's ---------- */
  const TABS = {armour: 'Armour', food: 'Food', potion: 'Potions'}; let tab = 'armour';
  { const p = document.createElement('div'); p.className = 'modal big panel'; p.id = 'campModal';
    p.innerHTML = `<div class="mhead"><b>CAMP STALL</b><span class="wal">${ic('coin', 2, 'solo')}<span class="coinN">0</span></span><button class="btn" id="campX">${ic('cross', 2, 'solo')}</button></div><div class="subtabs">${Object.keys(TABS).map(k => `<button class="btn" data-t="${k}">${TABS[k]}</button>`).join('')}</div><div id="campRows"></div>`; const ref = $('#beerModal'); ref.parentNode.insertBefore(p, ref);
    const st = document.createElement('style'); st.textContent = '#campModal{bottom:auto}#phone:not(.land) #campModal{max-height:calc(100% - 154px)}#campModal .mhead{gap:8px}#campModal .cic{flex:none;width:48px;height:48px;display:flex;align-items:center;justify-content:center}#campModal .cic img,#campModal .cic canvas{image-rendering:pixelated}#campModal .jt b{display:block}#campModal .own{font-size:13px;opacity:.75;margin-top:2px}#campModal .jrod .btn{min-width:86px}'; document.head.append(st);
    $('#campX').onclick = () => { sfx('close'); shopOff(); }; for (const b of p.querySelectorAll('[data-t]')) b.onclick = () => { sfx('click'); tab = b.dataset.t; rows(); $('#campRows').scrollTop = 0; }; }
  const shopOff = () => $('#campModal').classList.remove('on'), G = () => window.MGEAR && MGEAR.ITEMS ? MGEAR : null;
  function rows() { const g = G(); if (!g) return; paintCoins(); for (const b of document.querySelectorAll('#campModal [data-t]')) b.classList.toggle('sel', b.dataset.t === tab);
    $('#campRows').innerHTML = g.ITEMS.filter(i => i.kind === tab).map(i => { const n = +g.have(i.id) || 0, arm = i.kind === 'armour', max = i.max || (arm ? 1 : 5), full = n >= max, need = i.needs && !n && !+g.have(i.needs) ? g.ITEMS.find(q => q.id === i.needs) : null;
      return `<div class="jrod${arm && n ? ' on' : ''}"><span class="cic">${g.icon(i.id, 3)}</span><div class="jt"><b>${i.name}</b><div class="small">${i.does}</div>${arm ? need ? `<div class="own">Needs the ${need.name} first</div>` : '' : `<div class="own">You have ${n}/${max}</div>`}</div><button class="btn${full ? '' : ' go'}" data-b="${i.id}"${full || need || coins < i.price ? ' disabled' : ''}>${full ? arm ? 'Owned' : 'Full' : ic('coin', 2) + ' ' + nf(i.price)}</button></div>`; }).join('');
    for (const b of $('#campRows').querySelectorAll('[data-b]')) b.onclick = async () => { if (b.disabled) return; b.disabled = true; try { await g.buy(b.dataset.b); } catch (e) { wlSay(e && e.message || 'That did not work.', 'bad'); } rows(); }; }
  let hooked = false; function shop(t) { const g = G(); if (!g) return; if (!hooked && g.on) { hooked = true; g.on(() => { if ($('#campModal').classList.contains('on')) rows(); }); } tab = t || tab; sfx('click'); document.querySelectorAll('.modal.on').forEach(q => q.classList.remove('on')); rows(); $('#campModal').classList.add('on'); }
  window.campShop = shop;
})();
