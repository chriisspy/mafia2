/* ================= WHAT'S NEW (4 Dec 2026, his ask: "a What's New pop up when people join a world ... call it the Deep Seas update") =================
   A notice board in the game's own navy panel: a wooden sign on top, his BANNER pinned under it, then the update's notes, each pinned on.
   WHEN: once per player per update (UPD.id), the first time they are out in the town after the update, and only when nothing else is up:
         no loader, no fade, no other window (the Daily, the world loader, YOU GOT cards...), no cutscene or boss fight, not fishing or decorating.
         It waits until all of that has been clear for about two seconds, then shows.
   SEEN: kept on the phone (localStorage m2_news = {id: time}) and, when signed in with Google, on the player's own record users/{uid}/news/{id}
         (the one place the player may write; nothing else reads it), so a second phone does not show it again.
   AGAIN: the Menu has a "What's new" button.
   THE BANNER AND THE PICTURES (24 Dec 2026, his ask: "make the banner look cool", "the next update is called The Dimension Update"): real shots out of the 3D game, made by
         mafia2-art/whatsnew/dimension (make_dimension_banner.py: broken glass, a world in every splinter; make_strips.py: the strips in the list, UPD.pics, five under each other).
   A NEW UPDATE LATER: change UPD (id, title, banner, notes). A new id shows it to everyone once more.
   THE LAB: the Sea menu, "What's new: show" / "What's new: reset seen"; window.wnLab('show' | 'reset'). */
(() => {
  const UPD = {id: 'dimension', kicker: "WHAT'S NEW", title: 'THE DIMENSION UPDATE', banner: 'assets/whatsnew/dimension-banner.png', pics: 'assets/whatsnew/dimension-pics.webp'};
  const K = '#1a1430';
  const isLab = () => typeof LABLOCAL !== 'undefined' && LABLOCAL;
  const ver = p => (typeof av === 'function' ? av(p) : (typeof BUILD !== 'undefined' ? BUILD : 1));
  const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  /* a little picture from rows of letters (the game's own way of drawing icons) */
  function px(rows, C) { const c = cv(rows[0].length, rows.length), x = c.getContext('2d');
    rows.forEach((r, y) => [...r].forEach((ch, i) => { if (C[ch]) { x.fillStyle = C[ch]; x.fillRect(i, y, 1, 1); } })); return c; }
  const big = (c, s) => `<img src="${c.toDataURL()}" alt="" width="${c.width * s}" height="${c.height * s}" style="image-rendering:pixelated">`;

  /* ---------- the pictures ---------- */
  // a push pin: round head with a glint, a short steel point
  const PIN = col => px(['.KKK.', 'KWHHK', 'KHHDK', 'KDDDK', '.KKK.', '..S..'], {K, W: '#ffffff', H: col[0], D: col[1], S: '#b8c2d4'});
  const PINS = [PIN(['#e4544f', '#a92b2c']), PIN(['#ffd25e', '#d39b2a']), PIN(['#6fe3ff', '#2f9fd6']), PIN(['#5fc46f', '#2f7a3f'])];
  /* the wooden sign along the top: two nailed planks with grain, the navy outline, corners cut. w, h in art pixels (shown at 3x) */
  function sign(w, h) { const c = cv(w, h), x = c.getContext('2d'); let sd = 7;
    const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647, f = (col, a, b, cw, ch) => { x.fillStyle = col; x.fillRect(a, b, cw, ch); };
    f(K, 1, 0, w - 2, h); f(K, 0, 1, w, h - 2);
    const mid = 9;   // a thin top plank for WHAT'S NEW, a deep one for the title
    for (const [y0, y1] of [[1, mid], [mid + 1, h - 1]]) {
      f('#b77c40', 1, y0, w - 2, y1 - y0); f('#d79a56', 1, y0, w - 2, 1); f('#8a5530', 1, y1 - 1, w - 2, 1);
      for (let k = 0; k < w / 5; k++) { const gx = 2 + Math.floor(rnd() * (w - 12)), gy = y0 + 2 + Math.floor(rnd() * Math.max(1, y1 - y0 - 4)), gl = 3 + Math.floor(rnd() * 8); f(rnd() < .7 ? '#9c6534' : '#c98d4c', gx, gy, gl, 1); }
      for (let k = 0; k < w / 40; k++) { const kx = 8 + Math.floor(rnd() * (w - 16)), ky = y0 + 3 + Math.floor(rnd() * Math.max(1, y1 - y0 - 6)); f('#7a4a2a', kx, ky, 2, 1); f('#9c6534', kx - 1, ky - 1, 4, 1); f('#9c6534', kx - 1, ky + 1, 4, 1); }   // a knot
    }
    f(K, 1, mid, w - 2, 1);                                                    // the gap between the planks
    for (const [nx, ny] of [[3, 3], [w - 5, 3], [3, h - 5], [w - 5, h - 5]]) { f('#6f7b92', nx, ny, 2, 2); f('#e0e6f0', nx, ny, 1, 1); }   // the nails
    return c; }

  /* ---------- the board ---------- */
  const st = document.createElement('style');
  st.textContent = `
#phone #wnModal{padding:0!important;overflow:visible!important;z-index:31;text-align:left;max-width:440px;margin:0 auto}
#phone:not(.land) #wnModal{top:50%;bottom:auto;left:16px;right:16px;transform:translateY(-50%);max-height:min(calc(100% - 40px - env(safe-area-inset-top) - env(safe-area-inset-bottom)),calc(100dvh - 40px))}
#phone #wnModal.on{display:flex;flex-direction:column}
#phone.land #wnModal{max-height:calc(100% - 44px)!important}   /* room above for the sign, which hangs over the top edge */
#wnSign{position:relative;flex:none;height:72px;margin:-14px -9px 0}
#wnSignCv{position:absolute;top:0;height:72px;image-rendering:pixelated}
#wnSign small,#wnSign b{position:absolute;left:8px;right:62px;text-align:center;line-height:1}
#wnSign small{top:9px;font:700 12px 'Pixelify Sans';letter-spacing:2px;color:#fff2a8;text-shadow:-2px 0 ${K},2px 0 ${K},0 -2px ${K},0 2px ${K}}
#wnSign b{top:38px;font:700 20px 'Pixelify Sans';letter-spacing:0;color:#ffd25e;text-shadow:-2px 0 ${K},2px 0 ${K},0 -2px ${K},0 3px ${K};white-space:nowrap}
#wnX{position:absolute!important;right:9px;top:9px;z-index:2}
#wnBody{position:relative;flex:1 1 auto;min-height:0;overflow-y:auto;overscroll-behavior:contain;padding:12px 12px 4px;scrollbar-width:none}#wnBody::-webkit-scrollbar{display:none}
#wnFoot{flex:none;padding:8px 12px 14px;border-top:3px solid #1b1532}
#wnFoot{position:relative}#wnFoot::before{content:'';position:absolute;left:0;right:0;top:-21px;height:18px;pointer-events:none;background:linear-gradient(#2a234600 0 6px,#2a234688 6px 12px,#2a2346cc 12px)}#wnModal.end #wnFoot::before{display:none}
#wnGo{width:100%;font-size:20px!important;padding:8px 10px 12px!important}
.wnBan{position:relative;margin:4px 0 4px;border:3px solid ${K};border-radius:6px;background:#16112b;box-shadow:0 0 0 3px #3d3466}
.wnBan img{display:block;width:100%;height:auto;border-radius:3px}.wnBan img.wait{aspect-ratio:16/9}
.wnBan.gone{display:none}
.wnPin{position:absolute;top:-9px;width:15px;height:18px;background:center/15px 18px no-repeat;image-rendering:pixelated;z-index:1}
.wnBan .wnPin{top:-10px}.wnBan .wnPin.l{left:6px}.wnBan .wnPin.r{right:6px}
.wnNote{position:relative;background:#332b57;border:3px solid #0f0b1e;border-radius:6px;padding:12px 10px 10px;margin-top:16px;box-shadow:inset 0 -4px 0 #2a2346}
.wnNote>.wnPin{left:50%;margin-left:-7px}
.wnTop{display:flex;gap:10px;align-items:flex-start}
.wnIc{flex:none;width:54px;height:54px;display:flex;align-items:center;justify-content:center;background:#1f1a38;border:3px solid #0f0b1e;border-radius:6px}
.wnTx{flex:1;min-width:0}.wnTx b{display:block;font:700 16px 'Pixelify Sans';color:#ffd25e;letter-spacing:.5px;line-height:1.1;margin:1px 0 4px;text-shadow:0 2px 0 #0f0b1e}
.wnTx p{margin:0;font:600 14px/1.3 'Pixelify Sans';color:#ece8ff}
.wnShow{display:flex;justify-content:space-around;align-items:flex-end;margin-top:10px;background:#1f1a38;border:3px solid #0f0b1e;border-radius:6px;padding:6px 4px 6px}
.wnShow>div{display:flex;flex-direction:column;align-items:center;gap:3px;font:700 11px 'Pixelify Sans';letter-spacing:0;color:#c9c2e6;text-align:center;min-width:0}
.wnShow canvas,.wnShow img{image-rendering:pixelated;display:block}
.wnShow .pic{display:flex;align-items:center;justify-content:center;height:52px}
.wnPic{display:block;aspect-ratio:206/88;background-size:100% 500%;border:3px solid #0f0b1e;border-radius:6px;margin-bottom:9px}
.wnCh{display:flex;gap:10px;align-items:center;margin-top:8px;padding-top:8px;border-top:3px solid #2a2346;font:600 14px/1.3 'Pixelify Sans';color:#ece8ff}
.wnL{margin-top:8px}.wnShow+.wnL .wnCh:first-child,.wnTop+.wnL .wnCh:first-child{margin-top:0}
.wnCh .ci{flex:none;width:32px;display:flex;justify-content:center}
.wnCh .ci img{image-rendering:pixelated}
.wnCh b{color:#ffd25e;font-weight:700}
.wnEnd{height:10px}`;
  document.head.appendChild(st);

  const pin = (i, cls) => `<i class="wnPin${cls ? ' ' + cls : ''}" style="background-image:url(${PINS[i % PINS.length].toDataURL()})"></i>`;
  const icn = (n, s) => (typeof ic === 'function' ? ic(n, s || 3) : '');
  const strip = i => `<i class="wnPic" style="background-position:0 ${i * 25}%"></i>`;
  const row = (i, s) => `<div class="wnCh"><span class="ci">${i}</span><span>${s}</span></div>`, rows = L => `<div class="wnL">${L.map(q => row(...q)).join('')}</div>`;
  const file = (f, w, h) => `<img src="${f}?v=${ver(f)}" width="${w}" height="${h || w}" alt="">`, item = k => file(`assets/mine/items/${k}.png`, 32);
  const cry = s => (typeof CRY_ICON !== 'undefined' && CRY_ICON ? big(CRY_ICON, s) : icn('mystery', s));
  const PICKS = [6, 7, 8, 9].map(t => [t, ['OBSIDIAN', 'EMBER', 'MOONSTEEL', 'KINGSTONE'][t - 6]]);
  const NOTES = [
    {t: 'A WHOLE NEW 3D WORLD', pic: 0, p: 'Walk around the town, the South, the islands and the rooms in 3D.',
      more: () => rows([[icn('eye', 2), 'Turn the world with <b>two fingers</b>. Pinch to zoom.'], [icn('menu', 2), 'Miss the old view? Pick <b>Mafia Original</b> under Camera in the Menu.'], [icn('door', 2), 'Doors open, benches are for sitting, and the swing swings.']])},
    {t: 'PARKVILLE', pic: 1, p: 'A brand new suburb. The bus stop is just south of the town.',
      more: () => rows([[icn('coinbig', 2), 'Buy your own two-storey house for <b>35,000 coins</b>.'], [icn('hammer', 2), 'Build it your way, inside and out. <b>Buy</b> new blocks and furniture, or <b>unlock</b> them with quests.'], [icn('car', 2), 'Hop into any parked car and <b>drive</b>.'], [icn('heart', 2), 'Meet your <b>friends</b> there and visit their houses.']])},
    {t: 'NEW SHIPS', pic: 2, p: 'Every ship is rebuilt in 3D, from your little boat to the big pirate brig.',
      more: () => rows([[icn('anchor', 2), 'Your ship now <b>docks</b> when you reach an island.'], [icn('cannon', 2), 'Pirates only hunt your <b>big ship</b>. Sink one and it always drops <b>loot</b>.']])},
    {t: 'DEEP SEAS MAP', pic: 4, p: 'The whole sea on one map. Places you have not found yet are hidden in fog.'},
    {t: 'COMPLETELY NEW MINES', pic: 3, p: 'The mines go down to level 20, with a new look every two levels. It gets creepier the deeper you go.',
      more: () => `<div class="wnShow">${PICKS.map(([t, n]) => `<div><span class="pic"><img src="${typeof pickIcon === 'function' ? pickIcon(t) : ''}" width="48" height="48" alt=""></span>${n}</div>`).join('')}</div>`
        + rows([[item('kingstone'), 'Four new <b>pickaxes</b>, made from four new ores.'], [item('heal'), 'A safe <b>camp</b> on level 15 with food, potions and armour.'], [icn('ghost', 2), 'New <b>creatures</b> and traps below it. Watch your step.'], [icn('giftbig', 2), 'A chest with <b>7,500 coins</b> at the very bottom.'], [cry(2), 'Crystals are easier to find the deeper you go, and gold pays more.'], [icn('mystery', 2), '<b>A secret quest</b>...']])},
    {t: 'ALSO NEW', ic: null, p: '',
      more: () => rows([[icn('wheel', 2), 'Better prizes on the <b>wheel</b>: a 2,500 coin jackpot, crystals and more outfits.'], [icn('rod', 2), '<b>Bigger water, bigger fish.</b> Small ponds only hold small and medium ones.'], [icn('skull', 2), '<b>Boss fights</b> and quests redone in 3D.'], [icn('sun', 2), 'A new <b>home page</b>, and new windows, buttons and icons everywhere.'], [icn('right', 2), 'You walk <b>faster</b>, and lots of bugs are gone.']])}];

  const host = document.querySelector('#townHud') || document.querySelector('#phone');
  host.insertAdjacentHTML('beforeend', `<div class="modal panel" id="wnModal">
  <div id="wnSign"><canvas id="wnSignCv"></canvas><small>${UPD.kicker}</small><b>${UPD.title}</b></div><button class="btn" id="wnX">${typeof ic === 'function' ? ic('cross', 2, 'solo') : 'X'}</button>
  <div id="wnBody">
    <div class="wnBan">${pin(0, 'l')}${pin(1, 'r')}<img class="wait" alt="${UPD.title}"></div>
    ${NOTES.map((n, i) => `<div class="wnNote">${pin(i + 2)}${n.pic != null ? strip(n.pic) : ''}<div class="wnTop">${n.ic ? `<div class="wnIc">${n.ic()}</div>` : ''}<div class="wnTx"><b>${n.t}</b>${n.p ? `<p>${n.p}</p>` : ''}</div></div>${n.more ? n.more() : ''}</div>`).join('')}
    <div class="wnEnd"></div>
  </div>
  <div id="wnFoot"><button class="btn lob gold" id="wnGo">Let's go!</button></div></div>`);
  const M = $('#wnModal');

  /* the banner and the strips are only fetched when the board first opens */
  let drawn = false;
  function paintPics() { if (drawn) return; drawn = true;
    M.querySelectorAll('.wnPic').forEach(e => { e.style.backgroundImage = `url(${UPD.pics}?v=${ver(UPD.pics)})`; });
    const img = M.querySelector('.wnBan img');
    img.onload = () => { img.classList.remove('wait'); sharp(); };
    img.onerror = () => { img.parentNode.classList.add('gone'); };
    img.src = UPD.banner + '?v=' + ver(UPD.banner); }
  // his banner: pixel art scaled up stays sharp; a big picture shrunk to fit is smoothed
  function sharp() { const img = M.querySelector('.wnBan img'); if (!img.naturalWidth || !img.clientWidth) return;
    img.style.imageRendering = img.naturalWidth < img.clientWidth * (window.devicePixelRatio || 1) ? 'pixelated' : 'auto'; }
  // the sign is drawn to the board's width in whole art pixels (3 screen pixels each), centred on whole pixels
  function paintSign() { const box = $('#wnSign'), c = $('#wnSignCv'), cw = box.clientWidth; if (!cw) return;
    const w = Math.floor(cw / 3); if (c.width !== w) { const s = sign(w, 24); c.width = w; c.height = 24; c.getContext('2d').drawImage(s, 0, 0); }
    c.style.width = w * 3 + 'px'; c.style.left = Math.floor((cw - w * 3) / 2) + 'px'; }
  $('#wnBody').addEventListener('scroll', fadeEnd, {passive: true});
  function fadeEnd() { const b = $('#wnBody'); M.classList.toggle('end', b.scrollTop + b.clientHeight >= b.scrollHeight - 4); }   // the stepped fade over the bottom edge goes once you reach the end
  addEventListener('resize', () => { if (M.classList.contains('on')) { paintSign(); sharp(); } });

  /* ---------- seen ---------- */
  const seenAll = () => { try { return JSON.parse(localStorage.getItem('m2_news') || '{}') || {}; } catch (e) { return {}; } };
  const seen = () => !!seenAll()[UPD.id];
  const me = () => { try { const u = typeof acctUser === 'function' && acctUser(); return !isLab() && u && typeof NET !== 'undefined' && NET.db ? u.uid : null; } catch (e) { return null; } };
  function markSeen() { const s = seenAll(); s[UPD.id] = Date.now(); try { localStorage.setItem('m2_news', JSON.stringify(s)); } catch (e) {}
    const uid = me(); if (uid) NET.db.ref('users/' + uid + '/news/' + UPD.id).set(Date.now()).catch(() => {}); }
  function seenElsewhere() { const uid = me(); if (!uid) return Promise.resolve(false);
    return NET.db.ref('users/' + uid + '/news/' + UPD.id).get().then(s => s.exists()).catch(() => false); }

  /* ---------- open / close ---------- */
  function open() { document.querySelectorAll('.modal.on').forEach(q => q.classList.remove('on'));
    paintPics(); M.classList.add('on'); $('#wnBody').scrollTop = 0; paintSign(); requestAnimationFrame(() => { paintSign(); sharp(); fadeEnd(); });
    if (typeof sfx === 'function') sfx('open'); markSeen(); }
  function close() { M.classList.remove('on'); if (typeof sfx === 'function') sfx('close'); }
  $('#wnGo').onclick = close; $('#wnX').onclick = close;
  window.wnOpen = open;

  /* the Menu: "What's new" over "How to play" */
  { const how = $('#menuHow'); if (how) { how.insertAdjacentHTML('beforebegin', '<button class="btn mrow" id="menuNews">What\'s new</button>');
      $('#menuNews').onclick = () => { if (typeof sfx === 'function') sfx('click'); open(); }; } }

  /* ---------- when: out in the town, and nothing else on the screen ---------- */
  const OVER = ['winFx', 'buyFx', 'clk', 'nightOne', 'raceEd', 'hntVig'];
  function busy() {
    if (typeof scene === 'undefined' || typeof scenes === 'undefined' || scene !== scenes.town) return true;
    const L = document.getElementById('loader'); if (L && !L.classList.contains('off')) return true;
    if (document.querySelector('#phone .modal.on, .bar.on, #xfade.on')) return true;
    if (/(Cut|Fight|Mash)\b/.test(document.getElementById('phone').className)) return true;
    const th = document.getElementById('townHud'); if (!th || !th.classList.contains('on') || /fishing|decorating|lake/.test(th.className)) return true;
    for (const id of OVER) { const e = document.getElementById(id); if (e && getComputedStyle(e).display !== 'none') return true; }
    if (typeof WL === 'undefined' || !WL.me || WL.me.loc >= 0 || WL.fading) return true;   // out in the town itself, not in a building, the mine or at sea
    return false; }
  let calm = 0, asking = false;
  setInterval(() => { if (asking || seen() || busy()) { calm = 0; return; }
    if (++calm < 3) return; calm = 0; asking = true;
    seenElsewhere().then(was => { asking = false; if (was) { const s = seenAll(); s[UPD.id] = Date.now(); try { localStorage.setItem('m2_news', JSON.stringify(s)); } catch (e) {} return; }
      if (!seen() && !busy()) open(); }); }, 700);

  /* ================= THE LAB: the Sea menu ================= */
  window.wnLab = k => { if (!isLab()) { if (typeof toast === 'function') toast('Only in the lab on this computer'); return; }
    if (k === 'show') { open(); return; }
    if (k === 'reset') { const s = seenAll(); delete s[UPD.id]; try { localStorage.setItem('m2_news', JSON.stringify(s)); } catch (e) {} M.classList.remove('on');
      if (typeof toast === 'function') toast("What's new: not seen. It shows again in the town"); } };
  if (typeof LAB !== 'undefined' && LAB) { const add = () => { const g = document.querySelector('#seaLabModal .slg'); if (!g) return false;
      for (const [n, k] of [["What's new: show", 'show'], ["What's new: reset seen", 'reset']]) { const b = document.createElement('button'); b.className = 'btn dark'; b.textContent = n; b.onclick = () => { try { wnLab(k); } catch (e) { console.error(e); } }; g.appendChild(b); } return true; };
    if (!add()) { const iv = setInterval(() => { if (add()) clearInterval(iv); }, 500); } }
})();
