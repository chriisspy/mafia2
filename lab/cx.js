/* ================= THE CRYSTAL SHOP (28 Nov 2026, his ask; the keep-playing plan's "things only crystals buy") =================
   Things coins can never buy, only crystals: so every crystal is worth chasing. They are all things OTHER PLAYERS SEE on you.
     TRAILS        little pixel sparks left behind you as you walk (drawn in code: solid squares, nothing soft)
     NAME COLOURS  the colour of your name over your head
   PETS are sold here too (4 Dec, his call; pets.js keeps them). The Shop's CRYSTAL SHOP tab: see "THE SHOP'S CRYSTAL SIDE" below.
   The server keeps what you own and what is on (functions/keep.js: cxBuy, cxSet; wallet.cx = {id: 1}, wallet.trail, wallet.nc).
   The others see them: both ride in what you already send about yourself (index.html netM: tr, nc).
   THE BIG ONES (28 Nov, his ask: "WAY more worth it... like how the Godfather has a car and the Alien can abduct people"; his picks):
     POWERS      Banana Peel, Shrink Ray, Jetpack, Dragon (a ride). You own them; you use them out in the town (powers.js).
     ENTRANCES   how you arrive in a world: a lightning bolt, a UFO's beam, or falling out of the sky.
     CABIN       a Crystal Cabin (shown once its picture is in: powers.js says so).
   This file is the shop and what you own; powers.js is everything they DO. */
(() => {
  /* id: [name, crystals, ...]. The prices are mine (he gave none): the same list as the server's CX. */
  const TRAILS = {sparkle: ['Sparkle', 3], frost: ['Frost', 4], hearts: ['Hearts', 4], ember: ['Ember', 6], rainbow: ['Rainbow', 10]};
  const NAMES = {gold: ['Gold', 2, '#ffd25e'], ice: ['Ice', 2, '#7fe3ff'], pink: ['Pink', 2, '#ff8ad0'], lime: ['Lime', 2, '#8dff8a'], ruby: ['Ruby', 3, '#ff5a6a']};
  const POWERS = {peel: ['Banana Peel', 4], shrink: ['Shrink Ray', 6], jet: ['Jetpack', 10], mount: ['Dragon', 15]};
  const ENTS = {bolt: ['Lightning', 5], beam: ['UFO Beam', 5], fall: ['Sky Fall', 5]}, CABS = {crystal: ['Crystal Cabin', 12]};
  const DEF = {t: TRAILS, n: NAMES, p: POWERS, e: ENTS, c: CABS}, FLD = {t: 'trail', n: 'nc', e: 'ent', c: 'cab'};   // FLD: the kinds you switch on, and where the wallet keeps the one that is on
  const CX = {own: {}, trail: null, nc: null, ent: null, cab: null};
  window.cxOwn = key => !!CX.own[key]; window.cxSel = f => CX[f] || null;   // powers.js asks these
  window.cxWear = (kind, id) => { const f = FLD[kind]; if (!f || (CX[f] || null) === (id || null) || (id && !CX.own[kind + '_' + id])) return; CX[f] = id || null; if (!CX.lab) sendQ = sendQ.then(() => srv('cxSet', {k: kind, id: id || ''}).catch(er => wlSay(er.message, 'bad'))); $('#cxShop').dataset.h = ''; redo(); };   // (18 Dec) the Collection's cabin picker switches the Crystal Cabin on and off
  const cryIc = () => typeof CRY_ICON !== 'undefined' ? `<img src="${CRY_ICON.toDataURL()}" alt="" style="width:${CRY_ICON.width * 2}px;height:${CRY_ICON.height * 2}px;image-rendering:pixelated">` : 'crystals';
  const cryHave = () => typeof GOLD !== 'undefined' ? GOLD.cry | 0 : 0;
  window.cxOut = () => ({t: CX.trail, n: CX.nc});   // what netM() tells the others

  /* ---------- TRAILS: each walker keeps its own sparks (e.tp); one is dropped every few steps while it moves ---------- */
  const RAIN = ['#ff5a6a', '#ffb24a', '#ffe45c', '#7dff9a', '#7fe3ff', '#b78cff'];
  const MAKE = {   // (x, y at the feet, n = a counter) -> a spark {x, y, vx, vy, life, c: colours it goes through, s: size, h: 1 = a heart}
    sparkle: (x, y, n) => ({x: x + (n * 7 % 9) - 4, y: y - (n * 5 % 6), vx: 0, vy: -7, life: .7, c: ['#ffffff', '#ffe45c', '#e5ae58'], s: n % 3 ? 1 : 2}),
    frost: (x, y, n) => ({x: x + (n * 7 % 11) - 5, y: y - 6 - (n * 3 % 5), vx: ((n * 13 % 7) - 3) * 2, vy: 9, life: .9, c: ['#ffffff', '#c8f4ff', '#7fe3ff'], s: n % 4 ? 1 : 2}),
    ember: (x, y, n) => ({x: x + (n * 5 % 7) - 3, y: y - 1, vx: ((n * 11 % 5) - 2) * 3, vy: -16, life: .8, c: ['#fff2a8', '#ffb24a', '#e8562a', '#9e2835'], s: n % 3 ? 1 : 2}),
    hearts: (x, y, n) => ({x: x + (n * 7 % 9) - 4, y: y - 4, vx: ((n * 3 % 3) - 1) * 3, vy: -11, life: 1, c: ['#ff8ad0', '#ff5a9a'], s: 1, h: 1}),
    rainbow: (x, y, n) => ({x: x + (n * 5 % 5) - 2, y: y - 1 - (n % 3), vx: 0, vy: -3, life: .85, c: [RAIN[n % 6]], s: 2})};
  function trailObj(e, kind, t) { const mk1 = MAKE[kind]; if (!mk1) return null; const tp = e.tp || (e.tp = []), dt = Math.min(.05, (t - (e.tpT || t)) / 1000 || 0); e.tpT = t;
    const moved = Math.hypot(e.x - (e.tpX ?? e.x), e.y - (e.tpY ?? e.y)); e.tpD = (e.tpD || 0) + moved; e.tpX = e.x; e.tpY = e.y;
    if (moved > 40) { tp.length = 0; e.tpD = 0; }                                    // it went through a door: no sparks drawn across the map
    while (e.tpD >= 3.5 && tp.length < 28) { e.tpD -= 3.5; e.tpN = (e.tpN | 0) + 1; tp.push(Object.assign(mk1(e.x, e.y, e.tpN), {t: 0})); }
    for (let i = tp.length - 1; i >= 0; i--) { const p = tp[i]; p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.t >= p.life) tp.splice(i, 1); }
    if (!tp.length) return null;
    return {x: 0, y: 0, img: BLANK, base: Math.round(e.y) - 2, after() { for (const p of tp) { const k = p.t / p.life; lx.fillStyle = p.c[Math.min(p.c.length - 1, Math.floor(k * p.c.length))]; const sx = Math.round(X(p.x)), sy = Math.round(Y(p.y));
        if (p.h) { lx.fillRect(sx - 1, sy - 1, 1, 1); lx.fillRect(sx + 1, sy - 1, 1, 1); lx.fillRect(sx - 1, sy, 3, 1); lx.fillRect(sx, sy + 1, 1, 1); } else if (k < .85 || p.s === 1) lx.fillRect(sx, sy, p.s, p.s); else lx.fillRect(sx, sy, 1, 1); } }}; }
  const BLANK = mk(1, 1);
  { const ds = drawScene; drawScene = function (people, occ, img, objs) { const m = WL.me;
      if (m && people && people.includes && scene === scenes.town) { const t = performance.now(), add = [];
        if (CX.trail) { const o = trailObj(m, CX.trail, t); if (o) add.push(o); }
        for (const e of WL.bots || []) if (e && e.remote && e.tr && e.loc === m.loc) { const o = trailObj(e, e.tr, t); if (o) add.push(o); }
        if (add.length) objs = [...(objs || []), ...add]; }
      return ds.call(this, people, occ, img, objs); }; }

  /* ---------- NAME COLOURS: your name over your head, and each other player's over theirs ---------- */
  { const nt = nameTag; nameTag = function (hit, txt, col) { let c = col;
      if (txt === 'You') { if (CX.nc && NAMES[CX.nc]) c = NAMES[CX.nc][2]; }
      else { const e = (WL.bots || []).find(b => b && b.remote && b.nc && b.n === txt); if (e && NAMES[e.nc]) c = NAMES[e.nc][2]; }
      return nt.call(this, hit, txt, c); }; }

  // the wallet says what you own and what is on
  { const wa = walletApply; walletApply = function (w) { wa(w); const was = [CX.trail, CX.nc, CX.ent, CX.cab].join(); CX.own = (w && w.cx) || {}; for (const k in FLD) CX[FLD[k]] = w && DEF[k][w[FLD[k]]] ? w[FLD[k]] : null; paint();
      if (was !== [CX.trail, CX.nc, CX.ent, CX.cab].join()) { if (window.pwChanged) pwChanged(); if (typeof netMove === 'function') netMove(); } }; }

  /* ---------- THE SHOP'S CRYSTAL SIDE (4 Dec 2026, his ask: "move the pets to the shop and clean up the crystal store to make it better organised
     and easier to understand") ----------
     The Shop has two tabs at the top: CASES (coins: the three cases, as they were) and CRYSTAL SHOP. The crystal side shows how many crystals you
     have and a Get crystals button (where they come from; the Daily screen's Crystal Challenge), then ONE category at a time:
       PETS (pets.js window.PETSHOP; the egg you carry sits first) · POWERS · RIDES · ENTRANCES · STYLE (trails, name colours) · CABINS
     Every thing is the same card: its picture moving, its name, what it does in plain words, and one button: Buy (tap it, then tap Confirm),
     Equip / Unequip, or Owned (a power: you use it in the town). Cheapest first in every category. Prices and the server's ops are as they were. */
  const SAY = {p_peel: 'Tap yourself in town to drop a peel. Whoever steps on it goes flying.', p_shrink: 'Tap a player in town and zap them tiny for 10 seconds.',
    p_jet: 'Tap yourself in town to put it on. Hold Boost to fly over everything.', p_mount: 'Tap yourself in town to ride a crystal dragon that breathes blue fire.',
    e_bolt: 'Arrive in a world with a lightning strike.', e_beam: 'A UFO beams you down when you arrive in a world.', e_fall: 'Drop out of the sky when you arrive in a world.',
    t_sparkle: 'Gold sparkles behind you as you walk.', t_frost: 'Snowflakes drift behind you as you walk.', t_hearts: 'Little hearts float up behind you as you walk.',
    t_ember: 'Hot embers rise behind you as you walk.', t_rainbow: 'A rainbow behind you as you walk.', c_crystal: 'Your cabin in the ring, built of crystal.'};
  const CATS = [{id: 'pets', name: 'Pets'}, {id: 'pow', name: 'Powers', rows: [['', 'p', ['peel', 'shrink']]]}, {id: 'ride', name: 'Rides', rows: [['', 'p', ['jet', 'mount']]]},
    {id: 'ent', name: 'Entrances', rows: [['', 'e']]}, {id: 'style', name: 'Style', rows: [['TRAILS', 't'], ['NAME COLOURS', 'n']]}, {id: 'cab', name: 'Cabins', rows: [['', 'c']], need: () => !!window.pwCabin}];
  const PIC = {pet: [120, 104], egg: [120, 104], p: [120, 104], e: [120, 104], t: [40, 32], c: [130, 158]};   // shown 120 x 104: things drawn 1:1 by fitPic (each at its own whole zoom), trails 3x; the cabin whole at 1x in a taller box (made smaller it went blurry)
  Object.assign(CX, {mode: 'cases', cat: 'pets', how: false, arm: null, note: null});
  const st = document.createElement('style');
  st.textContent = `#shopTabs{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:0 0 10px}#shopTabs .btn{display:flex;align-items:center;justify-content:center;gap:6px;font-size:15px;padding:6px 4px 9px;background-color:#3a4467;color:#fff}
#shopTabs .btn.sel{background-color:#ffd25e;color:#4a2a00}
#shopModal.cxOn>:not(.mhead):not(#shopTabs):not(#cxShop){display:none!important}#shopModal:not(.cxOn)>#cxShop{display:none}
#cxShop{text-align:left}
.cxBal{display:flex;align-items:center;gap:8px;margin-bottom:8px}.cxW{flex:1;display:flex;align-items:center;gap:6px;font:700 20px 'Pixelify Sans';color:#fff;background:#1b1532;border:3px solid #0f0b1e;border-radius:6px;padding:4px 10px 5px;min-width:0}
.cxW small{font:700 12px 'Pixelify Sans';color:#7fe3ff;letter-spacing:1px}.cxBal .btn{font-size:13px;padding:5px 10px 8px;background-color:#3a4467;color:#fff;white-space:nowrap}.cxBal .btn.sel{background-color:#ffd25e;color:#4a2a00}
.cxHow{background:#1b1532;border:3px solid #0f0b1e;border-radius:6px;padding:6px 8px;margin-bottom:8px;display:flex;flex-direction:column;gap:6px}
.cxHowR{display:flex;align-items:center;gap:8px;font:700 13px 'Pixelify Sans';color:#fff}.cxHowR span{flex:1;min-width:0}.cxHowR small{display:block;font:700 12px 'Pixelify Sans';color:#b9a8e0;margin-top:1px}
.cxHowR .btn{font-size:12px;padding:3px 10px 6px;background-color:#3f86e0;color:#fff}
.cxCats{display:grid;grid-template-columns:repeat(3,1fr);gap:5px;margin:-6px -12px 4px;padding:6px 12px;position:sticky;top:-12px;z-index:3;background:#2a2346}.cxCats.stuck{padding-right:62px;box-shadow:0 3px 0 #0f0b1e}#phone.land .cxCats{grid-template-columns:repeat(6,1fr)}
.cxCats .btn{font-size:13px;padding:5px 2px 8px;background-color:#3a4467;color:#fff;white-space:nowrap;min-width:0}.cxCats .btn.sel{background-color:#ffd25e;color:#4a2a00}
.cxSec{font:700 12px 'Pixelify Sans';letter-spacing:1.5px;color:#ffd25e;margin:12px 0 6px}.cxSec:first-child{margin-top:0}
.cxGrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:6px}
.cxC{position:relative;display:flex;flex-direction:column;gap:4px;background:#332b57;border:3px solid #0f0b1e;border-radius:6px;padding:5px 5px 6px;min-width:0;font-family:'Pixelify Sans';color:#fff}
.cxC.on{border-color:#ffd25e}
.cxPic{position:relative;height:104px;background:#1b1532;border-radius:4px;display:flex;align-items:center;justify-content:center;overflow:hidden}
.cxPic canvas{width:120px;height:104px;image-rendering:pixelated;flex:none}.cxPic canvas[data-pic^=t_]{height:96px}.cxPic.tall{height:162px}.cxPic.tall canvas{width:130px;height:158px}
.cxPic .cxNm{font:700 15px 'Pixelify Sans';max-width:100%;padding:0 6px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;text-shadow:0 2px 0 #0f0b1e}
.cxTg{position:absolute;left:4px;top:4px;font:700 12px 'Pixelify Sans';letter-spacing:1px;padding:2px 5px 3px;border-radius:3px;background:#3a4467;color:#fff}.cxC.on .cxTg{background:#ffd25e;color:#4a2a00}
.cxC b.cxN{font:700 14px 'Pixelify Sans';line-height:1.1}.cxC .cxD{flex:1;font:700 12px 'Pixelify Sans';line-height:1.3;color:#c9c2e6;margin:0}
.cxC .cxB{width:100%;display:inline-flex;align-items:center;justify-content:center;gap:4px;font-size:13px;padding:4px 2px 8px;background-color:#ffd25e;color:#4a2a00;white-space:nowrap}
.cxC .cxB .cxP{font-size:16px;margin-right:1px}.cxC .cxB.eq{background-color:#3f86e0;color:#fff}.cxC .cxB.dk{background-color:#3a4467;color:#fff}.cxC .cxB.ok{background-color:#5fc46f;color:#0f2a12}
.cxC .cxB.poor{background-color:#3a4467;color:#c9c2e6}.cxC .cxB.poor img{opacity:.6}.cxC .cxB:disabled{opacity:1}
#phone.land #shopTabs{margin-bottom:6px}#phone.land #shopTabs .btn{padding:3px 4px 6px}#phone.land .cxBal{margin-bottom:6px}#phone.land .cxW{font-size:17px;padding:2px 10px 3px}#phone.land .cxBal .btn{padding:3px 10px 6px}#phone.land .cxCats{margin-bottom:4px}#phone.land .cxCats .btn{padding:3px 2px 6px}`;   /* landscape: less height to spare */
  document.head.appendChild(st);
  $('#shopModal .mhead').insertAdjacentHTML('afterend', `<div id="shopTabs"><button class="btn" data-m="cases">${typeof ic === 'function' ? ic('coin', 2, 'solo') : ''}Cases</button><button class="btn" data-m="cry"><span class="cxTI">${typeof ic === 'function' ? ic('crystal', 2, 'solo') : ''}</span>Crystal shop</button></div><div id="cxShop"></div>`);
  function mode(m) { CX.mode = m === 'cry' ? 'cry' : 'cases'; $('#shopModal').classList.toggle('cxOn', CX.mode === 'cry'); document.querySelectorAll('#shopTabs .btn').forEach(b => b.classList.toggle('sel', b.dataset.m === CX.mode));
    const ti = $('#shopTabs .cxTI'); if (ti && !ti.firstChild && typeof CRY_ICON !== 'undefined') ti.innerHTML = cryIc(); if (CX.mode === 'cry') paint(); }
  const cryN = n => `<span class="cxP">${n}</span>` + cryIc();   // the price, a size up: the font's digits are small
  /* every thing in a category, cheapest first: {key, kind, id, name, price, desc, own, on, eq (it can be switched on)} */
  function items(cat) { if (cat.id === 'pets') return [['', (window.PETSHOP ? PETSHOP.list() : []).map(p => ({key: 'pet_' + p.id, kind: 'pet', id: p.id, name: p.name, price: p.price, desc: p.desc, own: p.own, on: p.out, eq: true}))]];
    return cat.rows.map(([h, kind, ids]) => [h, (ids || Object.keys(DEF[kind])).map(id => { const D = DEF[kind][id], f = FLD[kind];
      return {key: kind + '_' + id, kind, id, name: D[0], price: D[1], desc: SAY[kind + '_' + id] || (kind === 'n' ? 'Your name over your head in ' + D[0].toLowerCase() + '.' : ''), own: !!CX.own[kind + '_' + id], on: f ? CX[f] === id : false, eq: !!f, col: D[2]}; })
      .sort((a, b) => a.price - b.price)]); }
  function card(it, have) { const arm = CX.arm === it.key, note = CX.note && CX.note.key === it.key ? CX.note.text : '';
    const [w, h] = PIC[it.kind] || PIC.p, nm = typeof myName !== 'undefined' && myName ? myName : 'Your name';
    const pic = it.kind === 'n' ? `<span class="cxNm" style="color:${it.col}">${esc(nm)}</span>` : `<canvas width="${w}" height="${h}" data-pic="${it.kind === 'pet' ? 'pet:' + it.id : it.key}"></canvas>`;
    let btn;
    if (note) btn = `<button class="btn cxB poor" data-a="note">${note}</button>`;
    else if (it.own) btn = !it.eq ? `<button class="btn cxB dk" data-a="none" disabled>Owned</button>` : it.on ? `<button class="btn cxB dk" data-a="off">Unequip</button>` : `<button class="btn cxB eq" data-a="on">Equip</button>`;
    else if (have < it.price) btn = `<button class="btn cxB poor" data-a="poor">${cryN(it.price)}</button>`;
    else btn = arm ? `<button class="btn cxB ok" data-a="buy">Confirm · ${cryN(it.price)}</button>` : `<button class="btn cxB" data-a="arm">Buy · ${cryN(it.price)}</button>`;
    return `<div class="cxC${it.on ? ' on' : ''}" data-key="${it.key}" data-k="${it.kind}" data-id="${it.id}"><div class="cxPic${it.kind === 'c' ? ' tall' : ''}">${pic}${it.own ? `<em class="cxTg">${it.on ? 'EQUIPPED' : 'OWNED'}</em>` : ''}</div><b class="cxN">${it.name}</b><p class="cxD">${it.desc}</p>${btn}</div>`; }
  function eggCard() { const E = window.PETSHOP && PETSHOP.egg(); if (!E) return ''; const m = Math.ceil(E.left / 60000), when = m >= 60 ? Math.floor(m / 60) + 'h ' + (m % 60) + 'm' : m + 'm';
    return `<div class="cxC" data-key="egg" data-k="egg"><div class="cxPic"><canvas width="120" height="104" data-pic="egg"></canvas><em class="cxTg">YOURS</em></div><b class="cxN">Pet egg</b><p class="cxD">Hatches into a pet you do not have yet.</p>`
      + (E.left ? `<button class="btn cxB dk" data-a="none" disabled>Hatches in ${when}</button>` : `<button class="btn cxB" data-a="hatch">Hatch</button>`) + '</div>'; }
  function paint() { const box = $('#cxShop'); if (!box || CX.mode !== 'cry') return; const have = cryHave(), cats = CATS.filter(c => !c.need || c.need());
    if (!cats.some(c => c.id === CX.cat)) CX.cat = 'pets'; const cat = cats.find(c => c.id === CX.cat);
    const how = CX.how ? `<div class="cxHow"><div class="cxHowR"><span>Crystal Challenge<small>The hard task on the Daily screen pays 1 crystal.</small></span><button class="btn" data-a="daily">Daily</button></div>`
      + `<div class="cxHowR"><span>The mine<small>Deep levels hide crystals in the rock.</small></span></div><div class="cxHowR"><span>The Blacksmith<small>Forges 5 crystal shards into 1 crystal.</small></span></div></div>` : '';
    const h = `<div class="cxBal"><span class="cxW">${cryIc()}<span>${have}</span><small>CRYSTALS</small></span><button class="btn${CX.how ? ' sel' : ''}" data-a="how">Get crystals</button></div>${how}`
      + `<div class="cxCats">${cats.map(c => `<button class="btn${c.id === CX.cat ? ' sel' : ''}" data-cat="${c.id}">${c.name}</button>`).join('')}</div>`
      + items(cat).map(([hd, L], i) => `${hd ? `<div class="cxSec">${hd}</div>` : ''}<div class="cxGrid">${i === 0 && cat.id === 'pets' ? eggCard() : ''}${L.map(it => card(it, have)).join('')}</div>`).join('');
    if (box.dataset.h !== h) { box.dataset.h = h; box.innerHTML = h; drawPics(performance.now()); stuckChk(); } }
  /* the pictures move while the crystal side is open: pets walk and turn (pets.js), powers turn (powers.js pwCard), sparks run across the trails */
  const PV = {};
  function trailPic(c, id, t) { const S2 = PV[id] || (PV[id] = {tp: [], n: 0, d: 0, x: null}), x = c.getContext('2d'), mk1 = MAKE[id], W = c.width, H = c.height; if (!mk1) return;
    const dt = Math.min(.1, (t - (S2.t || t)) / 1000); S2.t = t; const nx = (t * .03) % (W + 6) - 3; S2.d += S2.x == null || nx < S2.x ? 0 : Math.min(6, nx - S2.x); S2.x = nx;   // across and round again; a spark every 2 px (the town drops one every 3.5: denser here so the card reads)
    while (S2.d >= 2) { S2.d -= 2; S2.n++; S2.tp.push(Object.assign(mk1(S2.x, H - 9, S2.n), {t: 0})); }
    x.clearRect(0, 0, W, H); for (let i = S2.tp.length - 1; i >= 0; i--) { const p = S2.tp[i]; p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.t >= p.life) { S2.tp.splice(i, 1); continue; }
      x.fillStyle = p.c[Math.min(p.c.length - 1, Math.floor(p.t / p.life * p.c.length))]; const sx = Math.round(p.x), sy = Math.round(p.y);
      if (p.h) { x.fillRect(sx - 1, sy - 1, 1, 1); x.fillRect(sx + 1, sy - 1, 1, 1); x.fillRect(sx - 1, sy, 3, 1); x.fillRect(sx, sy + 1, 1, 1); } else x.fillRect(sx, sy, p.s, p.s); } }
  function cabPic(c) { if (c.dataset.done) return; const im = IMG['cab/crystal'], x = c.getContext('2d'); if (!im) return; x.clearRect(0, 0, c.width, c.height); x.imageSmoothingEnabled = false;
    x.drawImage(im, Math.round((c.width - im.width) / 2), Math.max(0, c.height - 2 - im.height)); c.dataset.done = 1; }   // a still picture, whole, at its own pixel size
  /* EVERY PICTURE AT A SIMILAR SIZE (4 Dec, the main helper's note: the peel looked huge beside the shrink ray, the jetpack tiny beside the dragon, the egg
     big beside the pets). Each thing is first drawn at its OWN art size (1 art pixel = 1 pixel: powers.js's card picture is drawn and its own zoom taken
     back off), then shown at the one WHOLE-number zoom that keeps all of it inside the box (a typical frame then fills about three quarters), centred on everything it does while it moves
     (all 48 turns and its frames, worked out once), so it never jumps about. Never a fractional zoom. */
  const ZOOM = {p_peel: 3, p_jet: 2, p_shrink: 2};   // how big powers.js's pwCard draws each one (everything else 1); the egg is drawn 2x by pets.js
  const FIT = {}, BOX = [120, 104], FILL = .95, LOOK = .78, cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d', {willReadFrequently: true}); return c; };   // read back on the CPU (bbox), never the GPU
  function native(key, t, F) { const N = F.N || (F.N = cv(...(key.startsWith('pet:') ? [48, 48] : key === 'egg' ? [30, 24] : [80, 80]))), x = N.getContext('2d'); x.imageSmoothingEnabled = false;
    if (key.startsWith('pet:')) { if (!window.PETSHOP || !PETSHOP.draw(N, key.slice(4), t)) x.clearRect(0, 0, N.width, N.height); return N; }
    const k = key === 'egg' ? 2 : ZOOM[key] || 1, O = F.O || (F.O = cv(N.width * k, N.height * k));
    if (key === 'egg') { if (window.PETSHOP) PETSHOP.drawEgg(O, t); } else if (window.pwCard) pwCard(O, key, t);
    x.clearRect(0, 0, N.width, N.height); x.drawImage(O, 0, 0, O.width, O.height, 0, 0, N.width, N.height); return N; }   // k x k blocks back to single pixels (one sample lands in each block)
  function bbox(c, b) { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) if (d[(y * c.width + x) * 4 + 3] > 8) {
      if (!b) b = [x, y, x, y]; else { if (x < b[0]) b[0] = x; if (y < b[1]) b[1] = y; if (x > b[2]) b[2] = x; if (y > b[3]) b[3] = y; } } return b; }
  const CAP = key => key.startsWith('pet:') ? 2 : key === 'egg' ? 5 : key[0] === 'e' ? 6 : 99;   // the pets all at 2x, so Blob, Don Cluck, Crag and Shard keep their true sizes side by side (the egg to match them); the three entrances share one zoom
  function fitOf(key) { const F = FIT[key] || (FIT[key] = {}); if (F.s) return F; const now = performance.now(); if (now < (F.retry || 0) || FIT.busy) return null; F.retry = now + 600; FIT.busy = 1;   // one new picture worked out per tick: no hitch when the Shop opens
    const b0 = bbox(native(key, 0, F)); if (!b0) return null;   // its picture is not in yet: look again in a moment (one cheap try, not the whole turn)
    let b = null; const n = key.startsWith('pet:') || key[0] === 'p' ? 12 : 1, dt = key.startsWith('pet:') ? 360 : 440;
    for (let i = 0; i < n; i++) b = bbox(native(key, i * dt + (key === 'p_mount' ? (i % 8) * 190 : 0), F), b);   // every 4th turn of 48, and the dragon's wing frames
    if (!b) return null; b = [b[0] - 1, b[1] - 1, b[2] + 1, b[3] + 1];   // room for the turns in between
    const bw = b[2] - b[0] + 1, bh = b[3] - b[1] + 1; const tw = b0[2] - b0[0] + 1, th = b0[3] - b0[1] + 1; F.bw = bw; F.bh = bh;
    F.s = Math.max(1, Math.min(CAP(key), Math.floor(Math.min(BOX[0] * FILL / bw, BOX[1] * FILL / bh)), Math.floor(Math.min(BOX[0] * LOOK / tw, BOX[1] * LOOK / th))));   // all of its moves inside the box, and one frame of it about three quarters of the box
    F.mx = (b[0] + b[2] + 1) / 2; F.my = (b[1] + b[3] + 1) / 2; return F; }
  window.cxFitLab = () => Object.fromEntries(Object.entries(FIT).filter(([k, F]) => F && F.s).map(([k, F]) => [k, [F.s, F.bw, F.bh]]));   // the lab: which zoom each picture got
  function fitPic(c, key, t) { const F = fitOf(key), x = c.getContext('2d'); x.imageSmoothingEnabled = false; x.clearRect(0, 0, c.width, c.height); if (!F) return;
    const N = native(key, t, F); x.drawImage(N, Math.round(c.width / 2 - F.mx * F.s), Math.round(c.height / 2 - F.my * F.s), N.width * F.s, N.height * F.s); }
  function drawPics(t) { FIT.busy = 0; document.querySelectorAll('#cxShop canvas[data-pic]').forEach(c => { const k = c.dataset.pic;
    if (k[0] === 't') trailPic(c, k.slice(2), t); else if (k[0] === 'c') cabPic(c); else fitPic(c, k, t); }); }
  setInterval(() => { if (!$('#shopModal').classList.contains('on') || CX.mode !== 'cry') return; paint(); drawPics(performance.now()); }, 60);
  window.addEventListener('m2pets', () => { if (CX.mode === 'cry') paint(); });
  /* the category tabs stay at the top while you scroll (sticky); once they are stuck they leave room on the right for the game's floating close X (index.html floatX) */
  function stuckChk() { const c = $('#cxShop .cxCats'); if (!c) return; const m = $('#shopModal'), on = CX.mode === 'cry' && m.scrollTop > 0 && c.getBoundingClientRect().top <= m.getBoundingClientRect().top + m.clientTop + 1;
    if (c.classList.contains('stuck') !== on) c.classList.toggle('stuck', on); }
  $('#shopModal').addEventListener('scroll', stuckChk, {passive: true});
  const say = (key, text) => { CX.arm = null; CX.note = {key, text}; clearTimeout(CX.noteT); CX.noteT = setTimeout(() => { CX.note = null; paint(); }, 2400); paint(); };
  const redo = () => { paint(); if (window.pwChanged) pwChanged(); if (typeof netMove === 'function') netMove(); };
  let sendQ = Promise.resolve();
  $('#shopTabs').addEventListener('click', e => { const b = e.target.closest('.btn[data-m]'); if (!b) return; sfx('click'); CX.arm = null; mode(b.dataset.m); });
  $('#cxShop').addEventListener('click', async e => { const t = e.target.closest('.btn'); if (!t || t.dataset.busy) return;
    if (t.dataset.cat) { CX.cat = t.dataset.cat; CX.arm = null; CX.how = false; sfx('click'); paint(); $('#shopModal').scrollTop = 0; return; }
    const a = t.dataset.a;
    if (a === 'how') { CX.how = !CX.how; sfx('click'); paint(); return; }
    if (a === 'daily') { const d = $('#townDaily'); if (d && d.onclick) d.onclick(); return; }
    const C = t.closest('.cxC'); if (!C) return; const key = C.dataset.key, kind = C.dataset.k, id = C.dataset.id;
    if (a === 'poor') { const D = kind === 'pet' ? (PETSHOP.list().find(p => p.id === id) || {}).price : DEF[kind][id][1]; say(key, 'Need ' + Math.max(1, D - cryHave()) + ' more'); return; }
    if (a === 'arm') { CX.arm = key; sfx('click'); clearTimeout(CX.armT); CX.armT = setTimeout(() => { if (CX.arm === key) { CX.arm = null; paint(); } }, 4000); paint(); return; }
    if (a !== 'buy' && a !== 'on' && a !== 'off' && a !== 'hatch') return;
    t.dataset.busy = '1'; const free = btnBusy(t, true); CX.arm = null;
    try {
      if (kind === 'egg') await PETSHOP.hatch();
      else if (kind === 'pet') { if (a === 'buy') await PETSHOP.buy(id); else await PETSHOP.set(a === 'on' ? id : null); }
      else if (a === 'buy') { const r = await srv('cxBuy', {k: kind, id}); CX.own[key] = 1; if (FLD[kind]) CX[FLD[kind]] = id; if (kind === 'c' && window.hutFromShop) hutFromShop(id); if (r && typeof r.cry === 'number' && typeof GOLD !== 'undefined' && !GOLD.local) GOLD.cry = r.cry; sfx('rare'); }
      else { const f = FLD[kind], nv = a === 'on' ? id : null; CX[f] = nv; if (kind === 'c' && window.hutFromShop) hutFromShop(nv); sfx('click');   // shown at once, the server told after
        if (!CX.lab) sendQ = sendQ.then(() => srv('cxSet', {k: kind, id: nv || ''}).catch(er => wlSay(er.message, 'bad'))); }
    } catch (er) { free(); delete t.dataset.busy; say(key, /crystal/i.test(er.message) ? 'Not enough' : 'Try again'); wlSay(er.message, 'bad'); return; }
    $('#cxShop').dataset.h = ''; redo(); });
  mode('cases');
  window.cxOpen = cat => { if (cat) CX.cat = cat; CX.how = false; openShop(); mode('cry'); };   // open the Shop on the crystal side (cat: pets, pow, ride, ent, style, cab)
  window.cxLabAll = () => { const o = {}; for (const k in DEF) for (const id in DEF[k]) o[k + '_' + id] = 1; return o; };   // (labsrv.js: everything the crystal shop sells)
  window.cxLab = (trail, nc) => { CX.lab = true; for (const k in DEF) for (const id in DEF[k]) CX.own[k + '_' + id] = 1; CX.trail = trail || null; CX.nc = nc || null; $('#cxShop').dataset.h = ''; paint(); };   // the lab: try them without buying
})();
