/* ================= THE INVENTORY (4 Dec 2026, his plan: the Collection becomes the INVENTORY) =================
   The Collection's window (#collModal) is now the INVENTORY, with two tabs:
     BACKPACK  you, big, wearing your outfit: drag (or the arrows) to turn round, through the four ways a flat outfit faces or all the way round a
               3D one (stackFrame). The CURRENT SKIN slot beside you: tap it to pick from the outfits you own. Your name, and under it a row kept
               for QUEST BADGES (window.invBadges([{id, img, name}]) fills it: img = a canvas or a picture's address, 16 px art, shown at 2x).
               On the right (below, upright) the SLOTS: what you have gathered, in stacks. Tap one for what it is (fish: each one's size and worth).
     OWNED     everything the Collection listed, but ONLY what you own (his rule, 4 Dec: a locked outfit is never shown anywhere any more; the fish
               book is the one exception and stays as it was): outfits, titles, pets, rooms, clicker themes, cosmetics, rods, decorations.
   THE SLOTS are the server's (functions/inv.js, read its top): 16 to start, +8 a time for 3,000 / 8,000 / 15,000 / 30,000 / 50,000 coins (op invUp),
   56 at most. Gold chunks stack 500 to a slot (his call), stone, wood and iron plates 32; fish 16 to a slot, one kind to a slot, each fish keeping its own size and
   worth. Coins and crystals are money: on the top bar, never in a slot. Which slot holds what is worked out from what you have, the same way the
   server does it (layout), so the two always agree. A wallet holding more than its slots (from before the backpack) loses nothing: it shows the
   extra slots in red and may fill its stacks, but starts no new one until it is back under.
   For the other files: invFits(add), invRoom(kind, extra), invAnyFish(), invFull() (says "Backpack full"). add = {gold, stone, wood, iron, fish: [kind]}.
   THE LAB: window.invLab('big' | 'full' | 'empty' | 'reset'): a huge old wallet (to see nothing is lost), a backpack one wood short of full,
   nothing, and the slot upgrades taken back. The lab keeps its own upgrades (m2lab_inv). */
(() => {
  const R = window.INV_RULES = {START: 16, STEP: 8, UPG: [3000, 8000, 15000, 30000, 50000], STACK: {gold: 500, stone: 32, wood: 32, iron: 32}, FISH: 16};   /* (4 Dec, his call) gold chunks 500 a slot */   // = functions/inv.js
  const MATS = Object.keys(R.STACK), NAMES = {gold: 'Gold chunks', stone: 'Stone', wood: 'Wood', iron: 'Iron plates'};
  const isLab = () => typeof LABLOCAL !== 'undefined' && LABLOCAL;
  let LABI = {}; try { LABI = JSON.parse(localStorage.getItem('m2lab_inv') || 'null') || {}; } catch (e) {}
  const labSave = () => { try { localStorage.setItem('m2lab_inv', JSON.stringify(LABI)); } catch (e) {} };
  const I = {iu: 0, tab: 'bag', badges: [], ang: 0, to: null, drag: null, raf: 0, sig: '', pop: null};
  if (isLab() && LABI.iu != null) I.iu = LABI.iu | 0;
  { const wa = walletApply; walletApply = function (w) { wa(w); if (!(isLab() && LABI.iu != null)) I.iu = Math.max(0, Math.min(R.UPG.length, ((w && w.kit && w.kit.iu) | 0))); I.sig = ''; }; }

  /* ---------- the slot math (the same as functions/inv.js) ---------- */
  const have = () => ({gold: typeof GOLD !== 'undefined' ? GOLD.n | 0 : 0, stone: window.matHave ? matHave().stone | 0 : 0, wood: window.matHave ? matHave().wood | 0 : 0,
    iron: typeof NV !== 'undefined' ? NV.iron | 0 : 0, bag: typeof KIT !== 'undefined' && Array.isArray(KIT.bag) ? KIT.bag : []});
  function count(add, H) { H = H || have(); add = add || {}; const m = {}, f = {};
    for (const k of MATS) m[k] = Math.max(0, (H[k] | 0) + (add[k] | 0));
    for (const b of H.bag) if (b) f[b[0] | 0] = (f[b[0] | 0] | 0) + 1;
    for (const k of add.fish || []) f[k | 0] = (f[k | 0] | 0) + 1;
    return {m, f}; }
  const usedOf = c => { let n = 0; for (const k of MATS) n += Math.ceil(c.m[k] / R.STACK[k]); for (const k in c.f) n += Math.ceil(c.f[k] / R.FISH); return n; };
  const slots = () => R.START + R.STEP * Math.max(0, Math.min(R.UPG.length, I.iu | 0));
  const used = add => usedOf(count(add));
  const limit = () => Math.max(slots(), used());
  const fits = add => used(add) <= limit();
  const room = (kind, extra) => { const c = count(extra), n0 = c.m[kind], others = usedOf(c) - Math.ceil(n0 / R.STACK[kind]); return Math.max(0, (limit() - others) * R.STACK[kind] - n0); };
  const anyFish = () => { const c = count(); if (usedOf(c) < limit()) return true; return Object.keys(c.f).some(k => c.f[k] % R.FISH !== 0); };
  function layout() { const c = count(), out = [];
    for (const k of MATS) for (let n = c.m[k]; n > 0; n -= R.STACK[k]) out.push({k, n: Math.min(n, R.STACK[k])});
    for (const f of Object.keys(c.f).map(Number).sort((a, b) => a - b)) for (let n = c.f[f]; n > 0; n -= R.FISH) out.push({k: 'fish', f, n: Math.min(n, R.FISH)});
    return out; }
  window.invFits = fits; window.invRoom = room; window.invAnyFish = anyFish; window.invUsed = () => ({used: used(), slots: slots()});
  window.invFull = () => { const n = performance.now(); if (n - (window.invFull.t || 0) < 1500) return; window.invFull.t = n; sfx('nope'); wlSay('Backpack full', 'bad'); };

  /* ---------- the window ---------- */
  const st = document.createElement('style');
  st.textContent = `
#invTabs{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:0 0 10px}#invTabs .btn{display:flex;align-items:center;justify-content:center;gap:6px;font-size:15px;padding:6px 4px 9px;background-color:#3a4467;color:#fff}
#invTabs .btn.sel{background-color:#ffd25e;color:#4a2a00}
#collModal.invBagOn>:not(.mhead):not(#invTabs):not(#invBag){display:none!important}#collModal:not(.invBagOn)>#invBag{display:none}
#collModal .mhead .invWal{display:inline-flex;align-items:center;gap:4px;margin-left:auto;margin-right:8px;font:700 15px 'Pixelify Sans';color:#fff}
#collModal .mhead .invWal img{image-rendering:pixelated}
#collCount{display:none}
#invBag{position:relative;display:flex;flex-direction:column;gap:10px}
#invMe{position:relative;background:#1b1532;border:3px solid #0f0b1e;border-radius:8px;padding:8px 8px 6px;min-width:0}
#invWho{text-align:center;min-height:20px}#invWho b{display:block;font:700 18px 'Pixelify Sans';color:#fff;letter-spacing:.5px;line-height:1.1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#invBadges{display:flex;justify-content:center;flex-wrap:wrap;gap:4px;min-height:6px;margin-top:3px}#invBadges:empty{min-height:0}
#invBadges button{background:none;border:0;padding:0;cursor:pointer;line-height:0}#invBadges img,#invBadges canvas{width:32px;height:32px;image-rendering:pixelated}
#invStage{position:relative;height:176px;display:flex;align-items:flex-end;justify-content:center;touch-action:none;cursor:grab;user-select:none;-webkit-user-select:none}
#invStage.drag{cursor:grabbing}#invCv{image-rendering:pixelated;display:block}
#invStage .invArr{position:absolute;bottom:50%;transform:translateY(50%);width:34px;height:34px;padding:0;display:flex;align-items:center;justify-content:center;background-color:#3a4467}
#invStage .invArr.l{left:0}#invStage .invArr.r{right:0}
#invSkin{position:absolute;left:8px;bottom:8px;width:58px;height:58px;padding:0;border-radius:6px;background:#332b57;border:3px solid #ffd25e;cursor:pointer;line-height:0;box-shadow:inset 0 -3px 0 #0f0b1e}
#invSkin img{width:44px;height:44px;image-rendering:pixelated;margin:4px auto 0;display:block}
#invRight{min-width:0}
#invGrid{display:grid;grid-template-columns:repeat(4,minmax(0,62px));gap:6px;justify-content:center}
.invS{position:relative;aspect-ratio:1;min-width:0;background:#1f1a38;border:3px solid #0f0b1e;border-radius:6px;padding:0;display:flex;align-items:center;justify-content:center;box-shadow:inset 0 3px 0 #0003;cursor:default}
.invS.f{background:#332b57;cursor:pointer;box-shadow:inset 0 -3px 0 #2a2346}.invS.f:active{transform:translateY(2px)}
.invS.over{border-color:#c0303c;background:#3d2040}
.invS img,.invS canvas{image-rendering:pixelated;display:block;max-width:100%}
.invS b{position:absolute;right:3px;bottom:0;font:700 14px 'Pixelify Sans';color:#fff;text-shadow:2px 0 #0f0b1e,-2px 0 #0f0b1e,0 2px #0f0b1e,0 -2px #0f0b1e,2px 2px #0f0b1e,-2px -2px #0f0b1e,2px -2px #0f0b1e,-2px 2px #0f0b1e}
.invS.fish{--rc:#7bc96f}.invS.fish:after{content:"";position:absolute;left:4px;top:4px;width:6px;height:6px;background:var(--rc);border:2px solid #0f0b1e}
#invUp{width:100%;margin-top:10px;display:flex;align-items:center;justify-content:center;gap:6px;font-size:16px}
#invPop,#invPick{position:absolute;inset:0;background:rgba(15,11,30,.72);display:none;align-items:flex-start;justify-content:center;z-index:3;border-radius:8px;padding-top:8px}
#invPop.on,#invPick.on{display:flex}
.invCard{background:#2a2346;border:3px solid #0f0b1e;border-radius:8px;padding:12px;width:min(300px,92%);max-height:92%;overflow-y:auto;box-shadow:0 4px 0 #0009;text-align:center;color:#fff}
.invCard .ih{display:flex;align-items:center;gap:10px;text-align:left}.invCard .ih .ip{flex:none;width:64px;height:64px;background:#1f1a38;border:3px solid #0f0b1e;border-radius:6px;display:flex;align-items:center;justify-content:center}
.invCard .ih b{display:block;font:700 18px 'Pixelify Sans';line-height:1.1}.invCard .ih small{font:700 12px 'Pixelify Sans';letter-spacing:1px;opacity:.8}
.invCard .il{margin-top:10px;display:grid;grid-template-columns:1fr 1fr;gap:4px 10px;text-align:left;font:600 14px 'Pixelify Sans'}
.invCard .il span{display:flex;justify-content:space-between;gap:6px;background:#1f1a38;border-radius:4px;padding:2px 6px}
.invCard .it{margin-top:10px;font:700 16px 'Pixelify Sans';display:flex;align-items:center;justify-content:center;gap:6px}
.invCard .btn{margin-top:12px;width:100%}.invCard #invPickX{width:auto;margin:0;flex:none}
#invPick .invCard{width:min(380px,100%);padding:10px 8px}#invPick .ogrid{grid-template-columns:repeat(3,minmax(0,1fr));max-height:52vh;overflow-y:auto;overflow-x:hidden;padding:12px 4px 4px;scrollbar-width:none}#invPick .ogrid::-webkit-scrollbar{display:none}
#phone.land #invPick .ogrid{grid-template-columns:repeat(4,minmax(0,1fr));max-height:58vh}
#phone.land #invBag{display:grid;grid-template-columns:minmax(200px,40%) 1fr;align-items:start}
#phone.land #invStage{height:150px}#phone.land #invMe{padding:6px 6px 4px}#phone.land #invWho b{font-size:16px}#phone.land #invSkin{width:50px;height:50px}#phone.land #invSkin img{width:38px;height:38px;margin-top:3px}
#phone.land #invGrid{grid-template-columns:repeat(8,minmax(0,52px))}#phone.land .invS{aspect-ratio:auto;height:62px;flex-direction:column;gap:1px}#phone.land .invS b{position:static;font-size:11px;line-height:1;text-shadow:none;color:#fff}#phone.land .invS.fish:after{left:2px;top:2px}   /* landscape: the count sits UNDER the picture (the pictures keep their own pixel size) */
.invOwnH{margin:14px 0 8px}
.invRod{display:flex;flex-direction:column;align-items:center;gap:4px;background:#332b57;border:3px solid #0f0b1e;border-radius:6px;padding:6px 4px 7px;font:700 13px 'Pixelify Sans';color:#fff;text-align:center}
.invRod img{height:40px;image-rendering:pixelated}.invRod.on{border-color:#ffd25e}.invRod em{font-style:normal;font-size:10px;letter-spacing:1px;color:#4a2a00;background:#ffd25e;border-radius:2px;padding:1px 5px}
.invRod canvas{image-rendering:pixelated}.invRod .btn{width:100%;font-size:13px;padding:3px 2px 7px}
.invDec{position:relative}.invDec img{max-height:44px;max-width:90%}.invDec b.n{position:absolute;right:6px;top:4px;font:700 13px 'Pixelify Sans'}
#collModal .stT.lock{display:none}`;   /* (his rule) a title you have not earned is not shown */
  document.head.appendChild(st);

  const MD = $('#collModal'), head = MD.querySelector('.mhead');
  head.querySelector('b').textContent = 'INVENTORY';
  head.querySelector('#collX').insertAdjacentHTML('beforebegin', `<span class="invWal"><i data-ic="aCoin" data-s="2" data-c="solo"></i><span class="coinN">0</span><span id="invCry"></span></span>`);
  { const i = head.querySelector('.invWal i'); if (i && typeof ic === 'function') i.outerHTML = ic('aCoin', 2, 'solo'); }
  head.insertAdjacentHTML('afterend', `<div id="invTabs"><button class="btn" data-t="bag">${ic('bag', 2, 'solo')}Backpack</button><button class="btn" data-t="own">${ic('hanger', 2, 'solo')}Owned</button></div>
<div id="invBag"><div id="invMe"><div id="invWho"><b id="invName"></b><div id="invBadges"></div></div>
<div id="invStage"><button class="btn dark invArr l" data-d="-1">${ic('left', 2, 'solo')}</button><canvas id="invCv" width="40" height="48"></canvas><button class="btn dark invArr r" data-d="1">${ic('right', 2, 'solo')}</button>
<button id="invSkin" title="Outfit"><img alt=""></button></div></div>
<div id="invRight"><div id="invGrid"></div><button class="btn go" id="invUp"></button></div>
<div id="invPop"></div><div id="invPick"><div class="invCard"><div class="ih"><b style="flex:1">OUTFITS</b><button class="btn" id="invPickX">${ic('cross', 2, 'solo')}</button></div><div class="ogrid" id="invPickG"></div></div></div></div>`);
  // the Owned tab: rods, pets and decorations join what the Collection listed (all of it only what you own)
  ($('#ckGrid') || head).insertAdjacentHTML('afterend', '<div id="invOwnPets"></div><div id="invOwnRods"></div><div id="invOwnDec"></div>');

  new MutationObserver(() => { if (!MD.classList.contains('on') && MD.classList.contains('invWas')) MD.classList.remove('invWas'); }).observe(MD, {attributes: true, attributeFilter: ['class']});
  function tab(t) { I.tab = t === 'own' ? 'own' : 'bag'; MD.classList.toggle('invBagOn', I.tab === 'bag'); document.querySelectorAll('#invTabs .btn').forEach(b => b.classList.toggle('sel', b.dataset.t === I.tab));
    if (I.tab === 'own') ownPaint(); else { I.sig = ''; paint(); } }
  $('#invTabs').addEventListener('click', e => { const b = e.target.closest('.btn'); if (!b) return; sfx('click'); tab(b.dataset.t); });
  { const oc = openColl; openColl = function (t) { const r = oc.apply(this, arguments); if (!MD.classList.contains('invWas')) { I.ang = 0; I.to = null; }   // opened afresh: you face the front
      MD.classList.add('invWas');
      if (typeof window.myBadges === 'function') try { window.invBadges(window.myBadges().map(b => ({id: b.id, name: b.name, desc: b.line, img: b.img}))); } catch (er) {}   /* the quest badges (badges.js), if it is there */
      tab(t === 'own' ? 'own' : I.tab === 'own' && t === undefined && openColl.keep ? 'own' : 'bag'); openColl.keep = false; loop(); return r; };
    document.querySelectorAll('button').forEach(b => { if (b.onclick === oc) b.onclick = () => openColl(); }); }
  // (tapping an outfit or a room in the Owned tab opens the Collection again to repaint it: it stays on Owned)
  MD.addEventListener('click', e => { if (I.tab === 'own' && e.target.closest('#collGrid .ocard,#roomGrid .ocard,#ckGrid .ocard')) openColl.keep = true; }, true);
  for (const b of [$('#homeColl'), $('#collBtn'), $('#townColl')]) if (b) { const n = [...b.childNodes].find(x => x.nodeType === 3 && /Collection/.test(x.textContent)); if (n) n.textContent = 'Inventory'; }

  /* ---------- the slots ---------- */
  // gold chunks: a little pile of three of the game's own chunk (GOLD_ICON, mine.js), at the same 2x as the wood, stone and iron pictures
  let PILE = null; const pile = () => { if (PILE || typeof GOLD_ICON === 'undefined') return PILE; const w = GOLD_ICON.width, h = GOLD_ICON.height, c = mk(w * 2 - 1, h * 2 - 2), x = c.getContext('2d');
    x.drawImage(GOLD_ICON, (w >> 1), 0); x.drawImage(GOLD_ICON, 0, h - 2); x.drawImage(GOLD_ICON, w - 1, h - 2); return (PILE = c); };
  const goldPic = () => { const c = pile(); return c ? `<img src="${c.toDataURL()}" alt="" style="width:${c.width * 2}px;height:${c.height * 2}px">` : ''; };
  const matPic = (k, sc) => k === 'gold' ? goldPic() : window.itemIcon ? itemIcon(k, sc || 2) : '';
  const fishName = f => (typeof FISHES !== 'undefined' && FISHES[f] ? FISHES[f].name : 'Fish');
  const fishRar = f => (typeof FISHES !== 'undefined' && FISHES[f] ? FISHES[f].rar : 'common');
  const cryPic = sc => typeof CRY_ICON !== 'undefined' ? `<img src="${CRY_ICON.toDataURL()}" alt="" style="width:${CRY_ICON.width * (sc || 2)}px;height:${CRY_ICON.height * (sc || 2)}px">` : '';
  function paint() {
    const L = layout(), S = slots(), n = Math.max(S, L.length), cry = typeof GOLD !== 'undefined' ? GOLD.cry | 0 : 0;
    const sig = JSON.stringify([L, S, cry, I.iu, coins >= (R.UPG[I.iu] || 1e12)]); if (sig === I.sig) return; I.sig = sig;
    $('#invCry').innerHTML = cryPic(2) + ' ' + cry;
    let h = ''; for (let i = 0; i < n; i++) { const s = L[i], over = i >= S ? ' over' : '';
      if (!s) { h += `<div class="invS${over}"></div>`; continue; }
      if (s.k === 'fish') h += `<button class="invS f fish${over}" data-i="${i}" style="--rc:${(typeof FISH_RC !== 'undefined' && FISH_RC[fishRar(s.f)]) || '#7bc96f'}"><canvas width="48" height="32" data-f="${s.f}"></canvas><b>${s.n}</b></button>`;
      else h += `<button class="invS f${over}" data-i="${i}">${matPic(s.k)}<b>${s.n}</b></button>`; }
    $('#invGrid').innerHTML = h;
    document.querySelectorAll('#invGrid canvas[data-f]').forEach(c => { if (typeof fishPic === 'function' && IMG['fish/sheet']) fishPic(c, +c.dataset.f, 1); });
    const u = $('#invUp'), p = R.UPG[I.iu];
    if (p == null) { u.style.display = 'none'; } else { u.style.display = ''; u.innerHTML = `${ic('bag', 2, 'solo')} +${R.STEP} &nbsp;·&nbsp; ${ic('coin', 2)} ${p.toLocaleString('en-AU')}`; u.disabled = coins < p; }
  }
  const popAt = P => { const top = MD.scrollTop - $('#invBag').offsetTop; P.style.paddingTop = Math.max(8, top + 14) + 'px'; P.classList.add('on'); };   // the card where you are looking (the window scrolls)
  function slotPop(i) { const s = layout()[i]; if (!s) return; let body;
    if (s.k === 'fish') { const all = have().bag.filter(b => (b[0] | 0) === s.f), rar = fishRar(s.f), pay = v => (typeof fishPay === 'function' ? fishPay(v) : v);
      const tot = all.reduce((a, b) => a + pay(b[2] | 0), 0), rc = (typeof FISH_RC !== 'undefined' && FISH_RC[rar]) || '#fff';
      body = `<div class="ih"><span class="ip"><canvas width="48" height="32" data-f="${s.f}"></canvas></span><div><b>${fishName(s.f)}</b><small style="color:${rc}">${rar.toUpperCase()}</small><div class="small">${all.length} in your backpack</div></div></div>
<div class="il">${all.slice().sort((a, b) => b[2] - a[2]).map(b => `<span>${b[1]} cm<em style="font-style:normal">${ic('coin', 2)} ${pay(b[2] | 0)}</em></span>`).join('')}</div>
<div class="it">Joe pays ${ic('coin', 2)} ${tot.toLocaleString('en-AU')}</div>`; }
    else { const tot = have()[s.k] | 0; body = `<div class="ih"><span class="ip">${matPic(s.k)}</span><div><b>${NAMES[s.k]}</b><div class="small">${tot.toLocaleString('en-AU')} in your backpack</div></div></div>`; }
    const P = $('#invPop'); P.innerHTML = `<div class="invCard">${body}<button class="btn dark" id="invPopX">OK</button></div>`; popAt(P);
    P.querySelectorAll('canvas[data-f]').forEach(c => { if (typeof fishPic === 'function') fishPic(c, +c.dataset.f, 1); }); sfx('click'); }
  $('#invGrid').addEventListener('click', e => { const b = e.target.closest('.invS.f'); if (b) slotPop(+b.dataset.i); });
  $('#invPop').addEventListener('click', e => { if (e.target.id === 'invPop' || e.target.closest('#invPopX')) { $('#invPop').classList.remove('on'); } });
  $('#invUp').onclick = async () => { const b = $('#invUp'); if (b.disabled) return; const done = btnBusy(b, '…');
    try { if (isLab()) { const p = R.UPG[I.iu]; if (p == null) throw new Error('Your backpack is as big as it gets.'); if (coins < p) throw new Error('Not enough coins.'); coins -= p; paintCoins(); I.iu++; LABI.iu = I.iu; labSave(); }
      else { const r = await srv('invUp'); I.iu = r.iu | 0; }
      sfx('rare'); } catch (er) { toast(er.message); sfx('nope'); }
    done(); I.sig = ''; paint(); };

  /* ---------- you, turning round ---------- */
  const cv = $('#invCv'), g = cv.getContext('2d'), DIRS = ['front', 'right', 'back', 'left'];
  const skin = () => PEOPLE[0].skin;
  // how big the picture is (its own pixels) for an outfit, so the whole of it fits whichever way it faces
  function box(name) { const D = typeof STACK !== 'undefined' && STACK[name];
    if (D && IMG['stack/' + name]) { const k = D.px === 1 ? 1 : 2, S = D.s, W = (S + 4) * k, H = (Math.round(S * D.squash) + D.n + 4) * k; return [W + 4, H + (D.ground ? 0 : D.hover + 4) + 6]; }
    const set = SP[name]; if (!set) return [40, 48]; let w = 0, h = 0; for (const d of DIRS) { const s = set[d] || set.front; w = Math.max(w, s.w); h = Math.max(h, s.h); }
    if (FLY[name] && set.poses) for (const k in set.poses) if (/^walk_/.test(k)) { w = Math.max(w, set.poses[k].img.width); h = Math.max(h, set.poses[k].img.height); }
    return [w + 4, h + 6]; }
  function shadowAt(gx, gy, rx, ry, a) { g.fillStyle = `rgba(1,3,46,${a})`; for (let y = -ry; y <= ry; y++) { const hw = Math.round(rx * Math.sqrt(Math.max(0, 1 - (y / (ry + .5)) ** 2))); if (hw > 0) g.fillRect(gx - hw, gy + y, hw * 2, 1); } }
  function draw(t) {
    const name = skin(), set = SP[name]; if (!set) return;
    const [W, H] = box(name); if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; I.fit = 0; }
    if (!I.fit) { const st = $('#invStage'), sw = st.clientWidth - 80, sh = st.clientHeight - 4; if (sw > 0 && sh > 0) { const k = Math.max(1, Math.min(6, Math.floor(Math.min(sw / W, sh / H)))); cv.style.width = W * k + 'px'; cv.style.height = H * k + 'px'; I.fit = 1; } }
    g.imageSmoothingEnabled = false; g.clearRect(0, 0, W, H);
    const gx = W >> 1, gy = H - 4, D = typeof STACK !== 'undefined' && STACK[name];
    if (D && IMG['stack/' + name]) {
      const ai = ((Math.round(-I.ang * 48) % 48) + 48) % 48, im = stackFrame(name, Math.floor(t / 320) % 2, ai); if (!im) return;
      const hov = D.ground ? 0 : D.hover + Math.sin(t * .004) * 2, w = im.width, h = im.height;
      shadowAt(gx, gy, Math.max(4, Math.round(w * .3)), Math.max(2, Math.round(w * .13)), D.ground ? .4 : .28);
      const bx = gx - (w >> 1), by = Math.round(gy - h + (D.px === 1 ? 2 : 4) - hov) + (D.ground ? Math.round(D.s * D.squash * (D.px === 1 ? .5 : 1)) : 0);
      const fl = typeof WARD !== 'undefined' && WARD[name] && typeof wardFlame === 'function' ? far => { const q = ai / 48 * Math.PI * 2, cs = Math.cos(q), sn = Math.sin(q);   // the Warden's shoulder flames (wardDraw)
        for (const i of [0, 1]) { const x = i ? WSH[0] : -WSH[0], y = WSH[1], sx = x * cs - y * sn, sy = x * sn + y * cs; if ((sy < 3) !== far) continue;
          wardFlame(g, Math.round(gx + sx), Math.round(gy - WSH[2] + sy * D.squash), Math.floor(t / 90) + i * 2, sx > 0); } } : null;
      if (fl) fl(true); g.drawImage(im, bx, by); if (fl) fl(false); return; }
    const dir = DIRS[((Math.round(I.ang * 4) % 4) + 4) % 4];
    if (FLY[name] && set.poses) { const b = dir !== 'back' && (t % 4300) < 130, p = set.poses[`${b ? 'walkb' : 'walk'}_${dir}_${Math.floor(t / 190) % 8}`] || set.poses[`walk_${dir}_0`];
      if (p) { shadowAt(gx, gy, Math.round(set.front.w * .42), Math.max(2, Math.round(set.front.w * .1)), .3); g.drawImage(p.img, gx - Math.round(p.ax), gy - p.img.height + 1); return; } }
    const ds = set[dir] || set.front, o = BREATH[Math.floor((t % 2600) / 200)], bl = dir !== 'back' && (t % 4300) < 130 ? 1 : 0, fr = (ds.frames[o] || ds.frames[0])[bl] || ds.frames[0][0];
    shadowAt(gx, gy, Math.max(3, Math.round(ds.w * .3)), Math.max(2, Math.round(ds.w * .09)), .35);
    const bx = gx - Math.floor(ds.w / 2), by = gy - ds.h + 1;
    if (ds.flip) { g.save(); g.translate(bx + ds.w, by); g.scale(-1, 1); g.drawImage(fr, 0, 0); g.restore(); } else g.drawImage(fr, bx, by); }
  function loop() { if (I.raf) return; const step = now => { if (!MD.classList.contains('on')) { I.raf = 0; return; }
      if (I.tab === 'bag') { if (!I.drag && I.to != null) { const d = I.to - I.ang; I.ang += Math.abs(d) < .004 ? d : d * .25; if (I.ang === I.to) I.to = null; }
        draw(now); if (!(Math.floor(now / 300) % 2) !== I.ps) { I.ps = !I.ps; paint(); } who(); }
      I.raf = requestAnimationFrame(step); }; I.raf = requestAnimationFrame(step); }
  const isStack = () => typeof STACK !== 'undefined' && STACK[skin()] && IMG['stack/' + skin()];
  const snap = () => { const n = isStack() ? 8 : 4; I.to = Math.round(I.ang * n) / n; };
  const stage = $('#invStage');
  stage.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; I.drag = {x: e.clientX, a: I.ang, d: isStack() ? 230 : 150}; I.to = null; stage.classList.add('drag'); try { stage.setPointerCapture(e.pointerId); } catch (er) {} });
  stage.addEventListener('pointermove', e => { const D = I.drag; if (!D) return; const was = Math.round(I.ang * 4); I.ang = D.a + (e.clientX - D.x) / D.d; if (!isStack() && Math.round(I.ang * 4) !== was) sfx('click'); });
  const up = () => { if (!I.drag) return; I.drag = null; stage.classList.remove('drag'); snap(); };
  stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up);
  stage.querySelectorAll('.invArr').forEach(b => b.onclick = () => { const n = isStack() ? 8 : 4; I.to = Math.round(((I.to != null ? I.to : I.ang) + (+b.dataset.d) / n) * n) / n; sfx('click'); });
  // your name, the badges under it, the outfit slot
  function who() { const nm = typeof myName !== 'undefined' ? myName : ''; if ($('#invName').textContent !== nm) $('#invName').textContent = nm;
    const f = typeof face === 'function' ? face(skin()) : ''; const im = $('#invSkin img'); if (f && im.getAttribute('src') !== f) im.src = f; }
  window.invBadges = list => { I.badges = Array.isArray(list) ? list : []; const box = $('#invBadges'); box.innerHTML = '';
    for (const b of I.badges) { const bt = document.createElement('button'); bt.dataset.id = b.id || ''; bt.title = b.name || '';
      let el; if (b.img && b.img.getContext) { el = document.createElement('canvas'); el.width = b.img.width; el.height = b.img.height; el.getContext('2d').drawImage(b.img, 0, 0); } else { el = new Image(); el.src = b.img || ''; el.alt = ''; }
      bt.appendChild(el); box.appendChild(bt); } };
  $('#invBadges').addEventListener('click', e => { const bt = e.target.closest('button'); if (!bt) return; const b = I.badges.find(q => (q.id || '') === bt.dataset.id); if (!b) return;
    const P = $('#invPop'); P.innerHTML = `<div class="invCard"><div class="ih"><span class="ip" id="invBdgPic"></span><div><b>${esc(b.name || '')}</b>${b.desc ? `<div class="small">${esc(b.desc)}</div>` : ''}</div></div><button class="btn dark" id="invPopX">OK</button></div>`;
    const c = bt.firstChild.cloneNode(true); if (c.getContext) c.getContext('2d').drawImage(bt.firstChild, 0, 0); c.style.cssText = 'width:48px;height:48px;image-rendering:pixelated'; $('#invBdgPic').appendChild(c); popAt(P); sfx('click'); });
  // THE OUTFIT SLOT: the outfits you own, nothing else
  function pick() { const g2 = $('#invPickG'), me = skin();
    g2.innerHTML = SKINS.filter(s => OWNED.has(s.id)).map(s => `<div class="ocard${s.id === me ? ' sel' : ''}" data-id="${s.id}" style="--rc:${RAR_COL[s.rar]}"><img src="${face(s.id)}" alt=""><span>${s.name}</span><em>${rarName(s.rar)}</em></div>`).join('');
    popAt($('#invPick')); sfx('click'); }
  $('#invSkin').onclick = pick;
  $('#invPickX').onclick = () => $('#invPick').classList.remove('on');
  $('#invPick').addEventListener('click', e => { if (e.target.id === 'invPick') { $('#invPick').classList.remove('on'); return; } const c = e.target.closest('.ocard'); if (!c) return;
    wear(c.dataset.id); sfx('click'); I.fit = 0; I.ang = 0; I.to = null; $('#invPick').classList.remove('on'); });
  addEventListener('resize', () => { I.fit = 0; I.sig = ''; });

  /* ---------- the Owned tab's own rows: pets, rods, decorations (only what you own) ---------- */
  function ownPaint() {
    const pets = typeof window.petsOwnedList === 'function' ? petsOwnedList() : [];
    $('#invOwnPets').innerHTML = pets.length ? `<div class="small invOwnH"><b>PETS</b></div><div class="ogrid">${pets.map(p => `<div class="invRod${p.out ? ' on' : ''}"><canvas width="33" height="42" data-pet="${p.id}" style="width:66px;height:84px"></canvas>${p.name}<button class="btn ${p.out ? 'dark' : 'go'}" data-pet="${p.id}">${p.out ? 'Following' : 'Follow'}</button></div>`).join('')}</div>` : '';
    const rods = typeof RODS !== 'undefined' && typeof KIT !== 'undefined' ? RODS.filter(r => KIT.rods.includes(r.id)) : [];
    $('#invOwnRods').innerHTML = rods.length ? `<div class="small invOwnH"><b>RODS</b></div><div class="ogrid">${rods.map(r => `<div class="invRod${KIT.rod === r.id ? ' on' : ''}"><img src="assets/fishing/rod-${r.id}.png?v=${BUILD}" alt="">${r.name}${KIT.rod === r.id ? '<em>IN USE</em>' : ''}</div>`).join('')}</div>` : '';
    const dec = typeof WALLET !== 'undefined' ? Object.entries(WALLET.dec || {}).filter(([k, n]) => n > 0 && k[0] !== '@' && typeof DECOR !== 'undefined' && DECOR.by && DECOR.by[k]) : [];
    $('#invOwnDec').innerHTML = dec.length ? `<div class="small invOwnH"><b>DECORATIONS</b></div><div class="ogrid">${dec.map(([k, n]) => `<div class="invRod invDec"><img src="${typeof decorSrc === 'function' ? decorSrc(k) : ''}" alt="">${esc(DECOR.by[k].name)}${n > 1 ? `<b class="n">x${n}</b>` : ''}</div>`).join('')}</div>` : '';
    petTick(); }
  function petTick() { if (I.tab !== 'own' || !MD.classList.contains('on')) return; const t = performance.now();
    document.querySelectorAll('#invOwnPets canvas[data-pet]').forEach(c => { if (window.petDraw) petDraw(c, c.dataset.pet, t); });
    clearTimeout(I.pt); I.pt = setTimeout(petTick, 90); }
  $('#invOwnPets').addEventListener('click', async e => { const b = e.target.closest('button[data-pet]'); if (!b || !window.petFollow) return; const id = b.dataset.pet, on = b.textContent !== 'Following', done = btnBusy(b, '…');
    try { await petFollow(on ? id : null); sfx('click'); } catch (er) { toast(er.message); } done(); ownPaint(); });
  addEventListener('m2pets', () => { if (I.tab === 'own' && MD.classList.contains('on')) ownPaint(); });

  /* ---------- THE LAB ---------- */
  window.invLab = k => { if (!isLab()) { toast('Only in the lab on this computer'); return; }
    const set = H => {   // each thing lives where its own file keeps the lab's copy
      if (H.gold != null && typeof LABM !== 'undefined') { GOLD.local = true; if (LABM.cry == null) { LABM.cry = GOLD.cry; LABM.pick = GOLD.pick; } LABM.gold = GOLD.n = H.gold; try { localStorage.setItem('m2lab_mine', JSON.stringify(LABM)); } catch (e) {} if (typeof goldChip === 'function') goldChip(); }
      if (H.wood != null && window.matLab) matLab(true, H.stone | 0, H.wood | 0);
      if (H.iron != null && typeof NVL !== 'undefined') { NVL.iron = NV.iron = H.iron; if (typeof nvSave === 'function') nvSave(); }
      if (H.bag && typeof LABF !== 'undefined') { LABF.bag = H.bag; KIT.bag = H.bag.map(b => [...b]); try { localStorage.setItem('m2lab_fish', JSON.stringify(LABF)); } catch (e) {} } };
    const fishOf = (k, n) => Array.from({length: n}, (_, i) => [k, 20 + (i * 7) % 30, 8 + (i * 5) % 40]);
    if (k === 'big') set({gold: 3000, stone: 500, wood: 1000, iron: 20, bag: [...fishOf(1, 30), ...fishOf(3, 5), ...fishOf(46, 3)]});   // 145+ slots' worth, from before the backpack
    else if (k === 'full') set({gold: 600, stone: 32, wood: 32 * 10 + 31, iron: 0, bag: [...fishOf(1, 16), ...fishOf(2, 16)]});   // 16 slots, the last wood stack one short of full
    else if (k === 'empty') set({gold: 0, stone: 0, wood: 0, iron: 0, bag: []});
    else if (k === 'reset') { LABI.iu = 0; I.iu = 0; labSave(); }
    I.sig = ''; if (MD.classList.contains('on')) paint(); };
  if (typeof LAB !== 'undefined' && LAB) { const add = () => { const gl = document.querySelector('#seaLabModal .slg'); if (!gl) return false;
      for (const [k, n] of [['big', 'Backpack: huge old wallet'], ['full', 'Backpack: almost full'], ['empty', 'Backpack: empty'], ['reset', 'Backpack: 16 slots again']]) {
        const b = document.createElement('button'); b.className = 'btn'; b.textContent = n; b.onclick = () => { invLab(k); toast(n); }; gl.appendChild(b); } return true; };
    if (!add()) { const t = setInterval(() => { if (add()) clearInterval(t); }, 1000); setTimeout(() => clearInterval(t), 60000); } }
})();
