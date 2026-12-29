/* hoarder.js: THE BOTTOM OF THE MINE (24 Dec 2026, his ask: "level 20 has a chest to open which has 7500 coins players can only get once. once the player gets the coins and opens the chest, a gold hoarder comes out with a quest").
   The chest stands on level 20's island of gold (MN.deep.chest, functions/minegen.js). THE QUEST, "The Crown": kit.hq = {s, p} on the server (functions/mine.js mhq): 1 find the three pieces (p: 1 the worm on 17, 2 the cart on 18,
   4 the stone man on 19: minedeep.js asks HOARD.wants and tells HOARD.broke), 2 the Blacksmith melts them together (500 gold chunks), 3 bring it back, 4 done (his ring: 10% more gold for good, 10 crystals, a golden chest for a cabin).
   His pictures: assets/mine/hoarder (tools/make_hoarder.py). The chest: island/prmine.js. The Quest button: next.js, quest 'hq' */
window.HOARD = (() => {
  const K = () => GOLD.kit, Q = () => K().hq || {s: 0, p: 0}, qs = () => Q().s | 0, BIT = {worm: 1, cart: 2, guard: 4}, LV = {worm: 17, cart: 18, guard: 19}, NO = {worm: 1, cart: 2, guard: 3};
  const S = {st: '', t: 0, lid: 0, x: 0, y: 0, an: 'idle', at: 0, talk: null, ask: false, cool: 0, key: ''}; let A = null, sheet = null; const CUT = {};
  load('hoarder', 'assets/mine/hoarder/hoarder.png').then(() => { sheet = IMG.hoarder; }).catch(() => {}); fetch('assets/mine/hoarder/hoarder.json?v=' + (typeof av === 'function' ? av('assets/mine/hoarder/hoarder.json') : BUILD)).then(r => r.json()).then(j => { A = j; }).catch(() => {});
  for (const k of ['crown', 'crown1', 'crown2', 'crown3', 'hoardring']) load('mitem/' + k, `assets/mine/items/${k}.png`).catch(() => {});
  const cut = n => { if (CUT[n]) return CUT[n]; const f = A && A.hoarder[n]; if (!f || !sheet) return null; const c = mk(f[2], f[3]); c.getContext('2d').drawImage(sheet, f[0], f[1], f[2], f[3], 0, 0, f[2], f[3]); return CUT[n] = {c, ax: f[4], h: f[3]}; };
  const C = () => MN.lv === 20 && !MN.den && MN.deep && MN.deep.chest || null, here = () => { const m = WL.me; return !!m && m.loc === MINE && !!C(); };
  const side = () => { const c = C(); return c[2]; }, stand = () => { const c = C(); return [c[0] + side() * 10, c[1] + 14]; }, home = () => { const c = C(); return [c[0] - side() * 9, c[1] + 13]; };   // where you stand | where he stands, both in front of the chest
  const anim = (n, now) => { const L = A && A.anim[n]; if (!L) return 'front'; let T = 0; for (const f of L) T += f[1]; let u = (now - S.at) % T; for (const [f, d] of L) { if (u < d) return f; u -= d; } return L[0][0]; };
  const play = n => { if (S.an !== n) { S.an = n; S.at = performance.now(); } };

  /* ---------- what he says ---------- */
  const FIRST = [['talk', 'Who is in my GOLD?!'], ['talk', 'Oh. Only a person. I thought it was the worm again.'], ['hug', 'I have slept in this chest for forty years. You just took my blanket.'], ['talk', 'Fine. Keep the coins. It is my crown that I miss.'], ['point', 'The roof came down and it broke in three. The big worm on 17 swallowed one bit.'], ['point', 'A runaway cart on 18 carried off the next. And a stone man on 19 wears the last one like a hat.'], ['talk', 'Bring them back and I will pay you well. I never say that. It hurts to say it.']],
    LEFT = {worm: 'The worm on 17 still has my gold in its belly.', cart: 'The cart on 18 never stops. Stand in a gap and swing as it goes by.', guard: 'The stone man on 19 looks silly in my crown. Knock it off him.'},
    ALL3 = [['cheer0', 'All three! Let me see. Let me SEE.'], ['grumpy', 'Hm. A crown in bits is only sharp.'], ['point', 'The Blacksmith in the South can melt it whole. Take him some gold. Not mine.']],
    BACK = [['talk', 'Is that... give it here. Give it HERE.'], ['cheer', 'It still fits! Look at me. LOOK at me!'], ['crown_talk', 'Here, take my ring. Gold likes whoever wears it.'], ['crown_talk', 'And a little chest for your cabin. Do not sleep in it. I tried. It is small.']],
    AFTER = [['crown_talk', 'You jingle when you walk. I like that in a person.'], ['crown_talk', 'There is always more gold. That is the good part. It is the bad part too.'], ['crown_talk', 'Mind the steam. It ruins a good coat.'], ['crown_talk', 'I counted it all again last night. I am up by one.']]; let aft = 0;
  const lines = () => { const s = qs(), p = Q().p | 0; return s >= 4 ? [AFTER[aft++ % AFTER.length]] : s === 3 ? BACK : s === 2 ? ALL3 : s === 1 ? [['grumpy', LEFT[Object.keys(BIT).find(k => !(p & BIT[k]))] || '']] : FIRST; };
  function line() { const T = S.talk, [a, txt] = T.L[T.i]; play(a === 'cheer0' ? 'hug' : a); try { sfx('pip'); } catch (e) {} sayLine(txt, 'hoarder'); }
  function talk() { const m = WL.me; if (S.talk || S.ask || !here() || S.st !== 'stand' || performance.now() < S.cool) return; m.path = []; m.todo = null; m.walk = false; MN.busy = true; DIG.on = null; const h = home(); m.dir = dirFrom(h[0] - m.x, h[1] - m.y); S.talk = {L: lines(), i: 0, s: qs()}; line(); }
  function hush() { S.talk = null; S.cool = performance.now() + 600; sayOff(); play(qs() >= 4 ? 'crown' : 'idle'); if (MN.busy && !S.ask) MN.busy = false; MN.inv = Math.max(MN.inv, 1); }
  const ask = d => mop('mhq', {do: d}).then(r => { K().hq = {s: r.s, p: r.p}; if (r.gold != null) { GOLD.n = r.gold; GOLD.cry = r.cry; goldChip(); } return r; });
  const mine1 = () => { try { localStorage.setItem('m2_q_pick', 'hq'); } catch (e) {} };   // the Quest button speaks for him now (next.js)
  function next() { const T = S.talk; if (!T) return; if (sayTyping()) { sayFinish(); return; } if (++T.i < T.L.length) { line(); return; } const s = T.s; hush();
    if (s === 0) { S.ask = true; ask('start').then(mine1).catch(e => wlSay(e.message, 'bad')).then(() => { S.ask = false; }); }
    else if (s === 3) { S.ask = true; ask('end').then(() => { K().ring = 1; WALLET.dec = WALLET.dec || {}; if (!WALLET.dec.goldchest) WALLET.dec.goldchest = 1; play('cheer'); itemGot('THE HOARDER\'S RING', IMG['mitem/hoardring'], '255,214,90', () => itemGot('10 CRYSTALS', CRY_ICON, '120,220,255', () => itemGot('GOLDEN CHEST', IMG['decor/goldchest'] || IMG['mitem/crown'], '255,214,90'))); }).catch(e => wlSay(e.message, 'bad')).then(() => { S.ask = false; }); } }

  /* ---------- the chest ---------- */
  function open() { const m = WL.me; if (S.st !== 'shut' || S.ask || MN.busy || !here()) return; S.ask = true; MN.busy = true; DIG.on = null; m.path = []; m.todo = null; m.walk = false; const c = C(); m.dir = dirFrom(c[0] - m.x, c[1] - 4 - m.y);
    mop('mchest').then(r => { K().ch20 = 1; S.st = 'open'; S.t = 0; S.coins = r.coins | 0; sfx('door'); }, e => { MN.busy = false; wlSay(e.message, 'bad'); }).then(() => { S.ask = false; }); }
  function sync() { const k = here() ? MN.lv + '|' + MN.gs : ''; if (k === S.key) return; S.key = k; if (S.talk) { S.talk = null; sayOff(); } if (k) { const o = !!K().ch20; S.st = o ? 'stand' : 'shut'; S.lid = o ? 1 : 0; [S.x, S.y] = home(); play(qs() >= 4 ? 'crown' : 'idle'); } else S.st = ''; }
  const on3 = () => typeof on3m === 'function' && on3m(), GC = [[255, 210, 94], [255, 242, 184], [224, 160, 46]];
  function tick(dt) {
    sync(); if (!S.st) return; const c = C(), m = WL.me, now = performance.now(); S.t += dt; if (S.talk || S.st === 'open' || S.st === 'climb' || S.st === 'step') MN.busy = true;
    if (S.st === 'shut' && !K().ch20 === false) { S.key = ''; return; }   // (opened on another phone meanwhile)
    if (S.st === 'open') { S.lid = Math.min(1, 1 - Math.pow(1 - Math.min(1, S.t / .9), 2)); if (!S.burst && S.t > .35) { S.burst = true; sfx('cas_win'); MN.shake = .12; if (on3()) for (let i = 0; i < 70; i++) P3.part(c[0] + (Math.random() - .5) * 16, c[1] - 5, 22, {vx: (Math.random() - .5) * 80, vz: (Math.random() - .3) * 50, vy: 80 + Math.random() * 110, g: 210, b: 1, l: 1.6, s: 2 + i % 2, em: 1, c: GC[i % 3]}); headSay(m, `${ic('coin', 2)} <b>+${(S.coins || 7500).toLocaleString('en-US')}</b>`, {t: 3.2, cls: 'res'}); }
      if (S.t > 2.1) { S.st = 'climb'; S.t = 0; S.burst = false; S.at = now; sfx('pip'); } }
    else if (S.st === 'climb') { let T = 0; for (const f of (A ? A.anim.climb : [])) T += f[1]; if (S.t * 1000 >= T) { S.st = 'step'; S.t = 0; } }
    else if (S.st === 'step') { if (S.t >= .5) { S.st = 'stand'; S.t = 0; [S.x, S.y] = home(); sfx('step'); S.cool = 0; MN.busy = false; talk(); } }
    if (S.st === 'stand' && !S.talk && S.an === 'cheer' && now - S.at > 2600) play('crown'); if (S.st === 'stand' && !S.talk && qs() >= 4 && S.an === 'idle') play('crown');
    if (S.talk && (m.loc !== MINE || MN.out)) hush(); }
  function guy(objs, n, x, y, up) { const f = cut(n); if (!f) return; if (!up && on3()) P3.mark('shade', x, y, 13, {a: .8}); objs.push({img: f.c, w3k: 'hoard', x: Math.round(x) - f.ax, y: Math.round(y - up) - f.h, base: y, w3f: [x, y]}); }
  function draw(objs, t) { if (!S.st || !here()) return; const c = C(), [x, y] = c, now = performance.now(), full = !K().ch20 || S.st === 'open' && !S.burst;
    if (on3()) { P3.prop(full ? 'goldchest' : 'goldchestE', x, y, 0, {key: 'gch', hide: 1}); const q = 1.9 * S.lid, k = 27 * Math.cos(q) - 13; P3.prop('goldchestlid', x, y, 22, {key: 'gcl', pit: -q, off: [0, 27 * Math.sin(q), k]}); P3.prop('coinheap0', x + side() * 15, y - 4, 0, {key: 'gh0'}); P3.prop('coinheap1', x - side() * 15, y, 0, {key: 'gh1'});
      P3.light(x, y + 2, 26, S.lid > .1 ? 76 : 44, 0, .75 + .2 * S.lid + .05 * Math.sin(t * .003)); if (Math.random() < .05) P3.part(x + (Math.random() - .5) * 30, y + 6, 4 + Math.random() * 20, {vy: 5, l: .8, em: 1, s: 1, c: GC[1]}); }
    else { const f = S.flat || (S.flat = (() => { const g = mk(24, 18), q = g.getContext('2d'), F = (o, a, b, w, h) => { q.fillStyle = o; q.fillRect(a, b, w, h); }; F('#1a1430', 0, 0, 24, 18); F('#7a4e32', 1, 1, 22, 16); F('#5c3a28', 1, 8, 22, 9); for (const a of [0, 6, 16, 22]) F('#e0a02e', a, 0, 2, 18); F('#ffd25e', 0, 7, 24, 2); F('#ffd25e', 10, 6, 4, 5); return g; })()); objs.push({img: f, x: x - 12, y: y - 18, base: y}); }
    if (S.st === 'climb') { let u = now - S.at, n = 'climb_8'; for (const [f, d] of (A ? A.anim.climb : [])) { if (u < d) { n = f; break; } u -= d; } guy(objs, n, x, y + 11, 28); }
    else if (S.st === 'step') { const h = home(), k = Math.min(1, S.t / .5); guy(objs, 'walk_front_' + Math.floor(k * 7), x + (h[0] - x) * k, y + 11 + (h[1] - y - 11) * k, 28 * (1 - k * k) + Math.sin(k * Math.PI) * 7); }
    else if (S.st === 'stand') guy(objs, anim(S.an, now), S.x, S.y, 0); }

  /* ---------- getting to him: the stick, a tap, the one round button ---------- */
  const close = () => { const m = WL.me, h = S.st === 'stand' ? [S.x, S.y] : [C()[0], C()[1] + 6]; return Math.hypot(m.x - h[0], m.y - h[1]) < 25; }, act = () => { if (S.talk) next(); else if (S.st === 'shut') open(); else talk(); };
  function joy(m, J) { if (!S.st || !here() || S.talk || !close() || MN.busy) return false; const h = S.st === 'stand' ? [S.x, S.y] : [C()[0], C()[1]], dx = h[0] - m.x, dy = h[1] - m.y, l = Math.hypot(dx, dy) || 1, j = Math.hypot(J.x, J.y) || 1; if (l < 21 && (dx * J.x + dy * J.y) / (l * j) > .8 && performance.now() > S.cool + 500) { act(); return true; } return false; }
  cv.addEventListener('pointerdown', e => { if (!S.talk || !here() || document.querySelector('.modal.on')) return; e.stopImmediatePropagation(); next(); }, true);
  function tap(m, x, y) { if (!S.st || !here()) return false; const c = C(); if (Math.abs(x - c[0]) > 20 || y < c[1] - 34 || y > c[1] + 16) return false; const s = stand(); if (close()) act(); else wlGo(m, s[0], s[1], act); return true; }
  if (window.M2_ICONS && !M2_ICONS.gchest) M2_ICONS.gchest = ['..KKKKKKKK..', '.KOOYYYYOOK.', 'KOOOYYYYOOOK', 'KOOOYYYYOOOK', 'KKKKKYYKKKKK', 'KOOOYKKYOOOK', 'KOOOYYYYOOOK', 'KOOOYYYYOOOK', 'KKKKKKKKKKKK'];
  const btn = rndBtn('hoardBtn', 'chat', 'Talk'); btn.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); act(); });
  function btnTick() { const on = !!S.st && here() && !document.querySelector('.modal.on') && !WL.fading && (S.talk || S.st === 'shut' || S.st === 'stand') && close(); if (btn.classList.contains('on') !== !!on) btn.classList.toggle('on', !!on); if (!on) return; rndIcon(btn, S.st === 'shut' ? 'gchest' : 'chat'); const p = $('#pickBtn'), v = p.style.getPropertyValue('--pb'); if (v && btn.style.getPropertyValue('--pb') !== v) btn.style.setProperty('--pb', v);
    const b = (parseFloat(p.style.bottom) || 143) + ($('#beltBtn') && $('#beltBtn').classList.contains('on') ? 164 : 94) + 'px'; if (btn.style.bottom !== b) btn.style.bottom = b; }
  { const fr = scenes.town.frame; scenes.town.frame = function (dt, t) { try { tick(Math.min(dt, .05)); } catch (e) { console.error(e); } const r = fr.call(this, dt, t); try { btnTick(); } catch (e) {} return r; }; }

  /* ---------- the three pieces (minedeep.js) ---------- */
  const wants = k => qs() === 1 && !((Q().p | 0) & BIT[k]) && MN.lv === LV[k];
  function broke(k, x, y) { if (!wants(k) || S.ask) return; S.ask = true; const im = IMG['mitem/crown' + NO[k]]; if (im) MN.fx.push({k: 'fly', img: im, x, y, t: -.35, l: .9}); if (on3()) P3.burst(x, y, 10, 14, {v: 40, up: 80, c: GC, l: .8});
    ask(k).then(r => { MN.inv = Math.max(MN.inv, 1.5); setTimeout(() => { if (WL.me.loc === MINE) itemGot('PIECE OF THE CROWN', im, '255,214,90'); }, 900); }, e => wlSay(e.message, 'bad')).then(() => { S.ask = false; }); }

  /* ---------- the Blacksmith melts it whole (keystones.js does the walk, the hammer and the sparks) ---------- */
  const mendOn = () => qs() === 2 && typeof KEYS !== 'undefined' && !KEYS.mend;
  { const b = document.createElement('button'); b.className = 'btn go wide'; b.id = 'crownYes'; b.style.display = 'none'; b.style.marginTop = '14px'; $('#smithModal').appendChild(b); b.onclick = () => { if (GOLD.n < MR.hoard.mend) { wlSay(`You need ${MR.hoard.mend} gold chunks.`, 'bad'); return; } mendGo({crown: 1}); };
    const su = smithUI; smithUI = function () { su.apply(this, arguments); const on = mendOn(); b.style.display = on ? '' : 'none'; if (on && !b.dataset.ok) { b.dataset.ok = 1; b.innerHTML = `Mend the crown ${goldImg(2)} ${MR.hoard.mend}`; } }; }
  const mended = done => ask('mend').then(() => { done(true); setTimeout(() => itemGot('THE CROWN', IMG['mitem/crown'], '255,214,90'), 500); }, e => { wlSay(e.message, 'bad'); done(false); });
  return {S, C, wants, broke, mended, draw, joy, tap, open, talk, next, act, stage: qs, bits: () => Q().p | 0, cut, img: k => IMG['mitem/' + k]};
})();
