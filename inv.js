/* ================= THE INVENTORY (4 Dec 2026, his plan: the Collection becomes the INVENTORY) =================
   The Collection's window (#collModal) is now the INVENTORY, with two tabs:
     BACKPACK  you, big, wearing your outfit: drag to turn round, through the four ways a flat outfit faces or all the way round a
               3D one (stackFrame). Tap yourself (no drag) to pick from the outfits you own (8 Dec, his ask: no arrows, no skin slot). Your name, and under it a row kept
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
  /* (31 Dec 2026) creature parts (wildparts.js): each kind is a material of its own, 'pt_' + id, 32 a slot. PT = the wallet's kit.pt = {id: how many} */
  let PT = {}; const PRC = {}; window.invPt = v => v ? (PT = v) : PT;
  window.invMore = (k, name, many, rar, rc) => { R.STACK[k] = 32; MATS.push(k); NAMES[k] = ONE[k] = name; MANY[k] = many; PRC[k] = [rar, rc]; };
  const isLab = () => typeof LABLOCAL !== 'undefined' && LABLOCAL;
  let LABI = {}; try { LABI = JSON.parse(localStorage.getItem('m2lab_inv') || 'null') || {}; } catch (e) {}
  const labSave = () => { try { localStorage.setItem('m2lab_inv', JSON.stringify(LABI)); } catch (e) {} };
  const I = {iu: 0, tab: 'bag', badges: [], ang: 0, to: null, drag: null, raf: 0, sig: '', pop: null};
  if (isLab() && LABI.iu != null) I.iu = LABI.iu | 0;
  window.invLabIu = v => { if (isLab() && v != null && v !== I.iu) { I.iu = LABI.iu = v; labSave(); I.sig = ''; } return I.iu; };   // (labsrv.js: how big the lab's backpack is, asked or set)
  { const wa = walletApply; walletApply = function (w) { wa(w); const was = I.iu; if (!(isLab() && LABI.iu != null)) I.iu = Math.max(0, Math.min(R.UPG.length, ((w && w.kit && w.kit.iu) | 0))); PT = Object.assign({}, w && w.kit && w.kit.pt); I.sig = '';
      if (I.iu > was && I.seen && typeof fresh === 'function') fresh(R.START + R.STEP * was); I.seen = 1; }; }   /* (7 Dec) the upgrade landed (even if the answer was lost on the way): the new slots light up */

  /* ---------- the slot math (the same as functions/inv.js) ---------- */
  const have = () => ({...Object.fromEntries(Object.keys(PT).map(k => ['pt_' + k, PT[k] | 0])), gold: typeof GOLD !== 'undefined' ? GOLD.n | 0 : 0, stone: window.matHave ? matHave().stone | 0 : 0, wood: window.matHave ? matHave().wood | 0 : 0,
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
  window.invLayout = layout; window.invHave = have; window.invRepaint = () => { I.sig = ''; if (MD.classList.contains('on')) paint(); };   /* for drops.js (7 Dec) */

  /* ---------- the window ---------- */
  const st = document.createElement('style');
  st.textContent = `
#collModal .mhead .invWal{display:inline-flex;align-items:center;gap:4px;margin-left:auto;margin-right:8px;font:700 15px 'Pixelify Sans';color:#fff}
#collModal .mhead .invWal img{image-rendering:pixelated}
#collCount{display:none}
#invBag{position:relative;display:flex;flex-direction:column;gap:10px}
#invMe{position:relative;background:#1b1532;border:3px solid #0f0b1e;border-radius:8px;padding:8px 8px 6px;min-width:0}
#invWho{text-align:center;min-height:20px}#invWho b{display:block;font:700 18px 'Pixelify Sans';color:#fff;letter-spacing:.5px;line-height:1.1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#invBadges{display:flex;justify-content:center;flex-wrap:wrap;gap:4px;min-height:6px;margin-top:3px}#invBadges:empty{min-height:0}
#invBadges button{background:none;border:0;padding:0;cursor:pointer;line-height:0}#invBadges img,#invBadges canvas{width:32px;height:32px;image-rendering:pixelated}
#invBadges.off button{opacity:.4}
#invBdgRow{display:flex;justify-content:center;align-items:center;flex-wrap:wrap;gap:4px 10px;margin-top:3px}#invBdgRow #invBadges{margin-top:0}
#invBdgT{display:none;align-items:center;gap:8px;margin:0;font-size:13px;padding:3px 9px 6px;background-color:#3a4467;color:#fff}#invBdgT.on{display:inline-flex}
#invWho #invBdgT b{display:inline-block;font:700 12px 'Pixelify Sans';line-height:1.2;letter-spacing:1px;padding:1px 5px;border-radius:3px;background:#0f0b1e;color:#fff;opacity:.85}#invWho #invBdgT b.y{background:#ffd25e;color:#4a2a00;opacity:1}
#invStage{position:relative;height:222px;margin-top:2px;display:flex;align-items:flex-end;justify-content:center;touch-action:none;cursor:pointer;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent;outline:0}
#invStage.drag{cursor:grabbing}#invCv{image-rendering:pixelated;display:block;transform-origin:50% 100%;transition:transform .14s cubic-bezier(.3,1.6,.5,1),filter .14s}
#invStage.press #invCv{transform:scale(1.04,.94);filter:brightness(1.18);transition-duration:.06s}#invStage:focus-visible #invCv{filter:brightness(1.18)}
#invRight{min-width:0}
#invGrid{display:grid;grid-template-columns:repeat(4,minmax(0,62px));gap:6px;justify-content:center}
.invS{position:relative;aspect-ratio:1;min-width:0;background:#1f1a38;border:3px solid #0f0b1e;border-radius:6px;padding:0;display:flex;align-items:center;justify-content:center;box-shadow:inset 0 3px 0 #0003;cursor:default}
.invS.f{background:#332b57;cursor:pointer;box-shadow:inset 0 -3px 0 #2a2346}.invS.f:active{transform:translateY(2px)}
.invS.over{border-color:#c0303c;background:#3d2040}
.invS img,.invS canvas{image-rendering:pixelated;display:block;max-width:100%}
.invS b{position:absolute;right:3px;bottom:0;font:700 14px 'Pixelify Sans';color:#fff;text-shadow:2px 0 #0f0b1e,-2px 0 #0f0b1e,0 2px #0f0b1e,0 -2px #0f0b1e,2px 2px #0f0b1e,-2px -2px #0f0b1e,2px -2px #0f0b1e,-2px 2px #0f0b1e}
.invS.fish{--rc:#7bc96f}.invS.fish:after{content:"";position:absolute;left:4px;top:4px;width:6px;height:6px;background:var(--rc);border:2px solid #0f0b1e}
#invUp{width:100%;margin-top:10px;display:flex;align-items:center;justify-content:center;gap:6px;font-size:16px}
#invPop,#invPick{position:absolute;inset:0;background:rgba(15,11,30,.72);display:none;align-items:center;justify-content:center;z-index:5;border-radius:4px;padding:10px}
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
#phone.land #invMe{padding:8px 6px 4px}#phone.land #invWho b{font-size:16px}
#phone.land #invGrid{grid-template-columns:repeat(8,minmax(0,52px))}#phone.land .invS{aspect-ratio:auto;height:62px;flex-direction:column;gap:1px}#phone.land .invS b{position:static;font-size:12px;line-height:1;text-shadow:none;color:#fff}#phone.land .invS.fish:after{left:2px;top:2px}   /* landscape: the count sits UNDER the picture (the pictures keep their own pixel size) */
.invOwnH{margin:14px 0 8px}
.invRod{display:flex;flex-direction:column;align-items:center;gap:4px;background:#332b57;border:3px solid #0f0b1e;border-radius:6px;padding:6px 4px 7px;font:700 13px 'Pixelify Sans';color:#fff;text-align:center}
.invRod img{height:40px;image-rendering:pixelated}.invRod.on{border-color:#ffd25e}.invRod em{font-style:normal;font-size:12px;letter-spacing:1px;color:#4a2a00;background:#ffd25e;border-radius:2px;padding:1px 5px}
.invRod canvas{image-rendering:pixelated}.invRod .btn{width:100%;font-size:13px;padding:3px 2px 7px}
.invDec{position:relative}.invDec img{max-height:44px;max-width:90%}.invDec b.n{position:absolute;right:6px;top:4px;font:700 13px 'Pixelify Sans'}
#collModal .stT.lock{display:none}
/* ===== (8 Dec 2026, his ask: "make it look way better and nicer to navigate") =====
   The name and the two tabs stay where they are; each tab scrolls on its own (#invBag, #invOwn). The tabs are one dark track with the picked one gold.
   Sideways: the tabs sit in the title row, you and the slots side by side, each its own height; the window sits over the corner buttons. */
#collModal.on{display:flex;flex-direction:column;overflow:hidden}
#collModal>.mhead{flex:none;flex-wrap:wrap;row-gap:10px;margin-bottom:10px}
#collModal>.mhead>b{flex:1 1 auto;min-width:0}
#collModal #invTabs{order:9;flex:1 0 100%;display:grid;grid-template-columns:1fr 1fr;gap:4px;margin:0;padding:4px;background:#1b1532;border:3px solid #0f0b1e;border-radius:8px}
#collModal #invTabs .btn{display:flex;align-items:center;justify-content:center;gap:6px;margin:0;font-size:15px;padding:7px 4px 10px;background-color:#2a2346;color:#c9c2e6;min-height:42px}
#collModal #invTabs .btn.sel{background-color:#ffd25e;color:#4a2a00}
#invBag,#invOwn{flex:1 1 auto;min-height:0;overflow-y:auto;overflow-x:hidden;overscroll-behavior:contain;scrollbar-width:none;-webkit-overflow-scrolling:touch}
#invBag::-webkit-scrollbar,#invOwn::-webkit-scrollbar,#invRight::-webkit-scrollbar{display:none}
#collModal:not(.invBagOn) #invBag{display:none!important}#collModal.invBagOn #invOwn{display:none!important}
#invBag{padding-bottom:4px}#invUp{margin-top:12px}
#invOwn{padding:0 2px 8px;text-align:left}
#invOwn>.small,#invOwn .invOwnH,#kpSets>.small{display:flex;align-items:center;gap:8px;margin:18px 0 10px!important;font-size:0!important;opacity:1;text-align:left}
#invOwn>.small:first-child{margin-top:2px!important}
#invOwn>.small b,#invOwn .invOwnH b,#kpSets>.small b{flex:none;font:700 13px 'Pixelify Sans';letter-spacing:2px;color:#ffd25e}
#invOwn>.small:after,#invOwn .invOwnH:after,#kpSets>.small:after{content:"";flex:1;height:3px;background:#3d3466;border-bottom:1px solid #0f0b1e}
#invOwn #kpSets{margin:0}#invOwn .stG{margin-top:0}
#kpSets:not(:has(.stT:not(.lock))){display:none}
#invOwn>.small:has(+.ogrid:empty){display:none}#invOwn>.row:has(#collAll){margin-top:18px}
#invOwn .ogrid{gap:10px 8px;padding-top:8px}
#phone.land #collModal{z-index:25!important;width:min(780px,calc(100% - 20px - var(--sl) - var(--sr)))!important;height:calc(100% - 16px)!important;max-height:none!important;padding:10px 14px 12px!important;overflow:hidden!important}
#phone.land #collModal>.mhead{flex-wrap:nowrap;gap:12px;margin-bottom:8px}
#phone.land #collModal>.mhead>b{flex:none;order:1}
#phone.land #collModal #invTabs{order:2;flex:1 1 280px;max-width:340px;margin:0 auto}
#phone.land #collModal .mhead .invWal{order:3}#phone.land #collModal #collX{order:4}
#phone.land #collModal #invTabs .btn{min-height:36px;padding:5px 4px 8px;font-size:14px}
#phone.land #collModal .mhead .invWal{margin-left:0;margin-right:0}
#phone.land #collModal.invBagOn #invBag{display:grid;grid-template-columns:minmax(220px,36%) minmax(0,1fr);gap:10px;overflow:hidden;padding:0}
#phone.land #invMe{display:flex;flex-direction:column;min-height:0}
#phone.land #invStage{flex:1 1 auto;height:auto;min-height:110px}
#phone.land #invRight{min-height:0;overflow-y:auto;overscroll-behavior:contain;scrollbar-width:none;padding:0 2px 4px}
#phone.land #invUp{margin-top:10px}
#phone.land #invOwn .ogrid{grid-template-columns:repeat(auto-fill,minmax(112px,1fr))}
#invBag.more,#invOwn.more,#invRight.more{-webkit-mask-image:linear-gradient(#000 calc(100% - 22px),#0000);mask-image:linear-gradient(#000 calc(100% - 22px),#0000)}`;   /* (his rule) a title you have not earned is not shown */
  document.head.appendChild(st);

  const MD = $('#collModal'), head = MD.querySelector('.mhead');
  head.querySelector('b').textContent = 'COLLECTION';   // (8 Dec 2026, his call: the title reads COLLECTION)
  head.querySelector('#collX').insertAdjacentHTML('beforebegin', `<span class="invWal"><i data-ic="aCoin" data-s="2" data-c="solo"></i><span class="coinN">0</span><span id="invCry"></span></span>`);
  { const i = head.querySelector('.invWal i'); if (i && typeof ic === 'function') i.outerHTML = ic('aCoin', 2, 'solo'); }
  head.insertAdjacentHTML('afterend', `<div id="invTabs"><button class="btn" data-t="bag">${ic('bag', 2, 'solo')}Backpack</button><button class="btn" data-t="own">${ic('hanger', 2, 'solo')}Owned</button><button class="btn" data-t="qst" id="invQstT" title="Quest items" aria-label="Quest items"></button></div>
<div id="invBag"><div id="invMe"><div id="invWho"><b id="invName"></b><div id="invBdgRow"><div id="invBadges"></div><button class="btn dark" id="invBdgT">Show badges<b></b></button></div></div>
<div id="invStage" role="button" tabindex="0" aria-label="Outfits"><canvas id="invCv" width="40" height="48"></canvas></div></div>
<div id="invRight"><div id="invGrid"></div><button class="btn go" id="invUp"></button></div>
<div id="invPop"></div><div id="invPick"><div class="invCard"><div class="ih"><b style="flex:1">OUTFITS</b><button class="btn" id="invPickX">${ic('cross', 2, 'solo')}</button></div><div class="ogrid" id="invPickG"></div></div></div></div>`);
  // the Owned tab: rods, pets and decorations join what the Collection listed (all of it only what you own)
  ($('#ckGrid') || head).insertAdjacentHTML('afterend', '<div id="invOwnPets"></div><div id="invOwnRods"></div><div id="invOwnArms"></div><div id="invOwnDec"></div>');
  /* (8 Dec 2026) the window's parts: title row (+ the tabs), #invBag (Backpack), #invOwn (Owned: everything the Collection listed, and whatever another
     file adds to the window later), the two pop-ups over all of it */
  head.appendChild($('#invTabs'));
  const OWN = document.createElement('div'); OWN.id = 'invOwn'; $('#invBag').after(OWN);
  const QST = document.createElement('div'); QST.id = 'invQst'; OWN.after(QST);
  MD.appendChild($('#invPop')); MD.appendChild($('#invPick'));
  const KEEPS = new Set(['invBag', 'invOwn', 'invQst', 'invPop', 'invPick']);
  const tidy = () => { for (const c of [...MD.children]) if (!c.classList.contains('mhead') && !KEEPS.has(c.id)) OWN.appendChild(c); };
  tidy(); new MutationObserver(tidy).observe(MD, {childList: true});
  // a soft edge at the bottom while there is more below (none once you reach the end)
  const more = el => el && el.classList.toggle('more', el.scrollHeight - el.scrollTop - el.clientHeight > 4);
  for (const id of ['invBag', 'invOwn', 'invRight']) $('#' + id).addEventListener('scroll', e => more(e.currentTarget), {passive: true});
  const moreAll = () => ['invBag', 'invOwn', 'invRight'].forEach(id => more($('#' + id)));

  new MutationObserver(() => { if (!MD.classList.contains('on') && MD.classList.contains('invWas')) MD.classList.remove('invWas'); }).observe(MD, {attributes: true, attributeFilter: ['class']});
  function tab(t) { I.tab = t === 'own' ? 'own' : t === 'qst' ? 'qst' : 'bag'; MD.classList.toggle('invBagOn', I.tab === 'bag'); MD.classList.toggle('invQstOn', I.tab === 'qst'); document.querySelectorAll('#invTabs .btn').forEach(b => b.classList.toggle('sel', b.dataset.t === I.tab));
    if (I.tab === 'own') ownPaint(); else if (I.tab === 'qst') qstPaint(); else { I.sig = ''; paint(); } }
  /* QUEST ITEMS (9 Dec 2026, his ask: "whatever quest/world items you collect or pick up can go into your collection in quest items. make the quest
     items button be the quest button icon"): a third tab, its button the Quest button's own art (assets/pirate/quest-btn.png, pressed while it is open).
     In it: every quest or world thing you hold, tap one to look at it again. Two sources:
       the pirate quest's own things (pirate.js PQ_ITEMS: riddle, Seeing Stone, Blight's island, fog chart, lantern, ghost crew, harpoon gun), held or not by the quest's own state;
       the Glimmerkin hunt's (Moon Snips, Moonmoss, the torn map, Glow Bait, the four Keystones), from the hunt's own step and flags (QUEST);
       anything another file hands over: questItemDef(id, {name, img (address or canvas), view}) says what it is, questItemGive(id) puts it in, questItemHas(id).
     WHERE IT IS KEPT (his call the same day: "save the quest items on the server. i want all quest items old or new to be in that collection"): every
     quest's own things come from that quest's step, which the server already keeps, so old ones show at once on any phone. A handed-over thing goes
     to the wallet (op qiGive -> kit.qi, functions/inv.js; only ids the server knows) and comes back with the wallet. It is also kept on this device
     (m2_qitems) so it shows at once and in the lab; whatever was only on this device is sent up the next time the wallet arrives. */
  const QD = {}; let QH = []; try { QH = JSON.parse(localStorage.getItem('m2_qitems') || '[]') || []; } catch (e) {}
  window.questItemDef = (id, d) => { QD[id] = d; if (I.tab === 'qst' && MD.classList.contains('on')) qstPaint(); };
  window.questItemHas = id => QH.includes(id);
  const qSave = () => { try { localStorage.setItem('m2_qitems', JSON.stringify(QH)); } catch (e) {} if (I.tab === 'qst' && MD.classList.contains('on')) qstPaint(); };
  let QSRV = null; const qUp = id => { if (isLab() || typeof srv !== 'function' || (QSRV && QSRV.includes(id))) return; srv('qiGive', {id}).then(r => { if (r && Array.isArray(r.qi)) QSRV = r.qi; }, () => {}); };
  window.questItemLabSet = ids => { if (!isLab()) return; QH = ids.slice(); qSave(); };   // the lab only (10 Dec, the GRAVE test menu in next.js): what you hold, set outright
  window.questItemGive = id => { const had = QH.includes(id); if (!had) { QH.push(id); qSave(); } qUp(id); return !had; };
  { const wa2 = walletApply; walletApply = function (w) { wa2(w); try { if (isLab()) return; const q = w && w.kit && w.kit.qi; QSRV = Array.isArray(q) ? q.slice() : []; let ch = false;
        for (const id of QSRV) if (!QH.includes(id)) { QH.push(id); ch = true; } if (ch) qSave(); for (const id of QH) if (!QSRV.includes(id)) qUp(id); } catch (e) {} }; }
  function qstList() { const out = [];
    try { if (typeof PQ !== 'undefined' && typeof PQ_ITEMS !== 'undefined' && PQ.s >= 1) { const s = PQ.s | 0;
        for (const [k, ok] of [['note', true], ['stone', s >= 5], ['skull', s >= 7], ['chart', true], ['lantern', true], ['ghost', true], ['harpoon', true]]) { if (!ok) continue; let it = null; try { it = PQ_ITEMS[k](); } catch (e) {} if (it) out.push(it); } } } catch (e) {}
    try { if (typeof QUEST !== 'undefined' && QUEST.s >= 1) { const s = QUEST.s | 0, G = v => { try { return v(); } catch (e) { return null; } };
        const L = [[s >= 2, 'Moon Snips', () => SNIPS_ICON], [s >= 3, 'Moonmoss', () => MOSS_ICON], [s >= 4 && s < 7, 'Torn map', () => MAP_ICON], [s >= 4, 'Glow Bait', () => BAIT_ICON],
          [QUEST.moon, 'Moon Keystone', () => ksImg('moon')], [QUEST.fang, 'Fang Keystone', () => ksImg('fang')], [QUEST.hearth, 'Hearth Keystone', () => ksImg('hearth')], [QUEST.ember, 'Ember Keystone', () => ksImg('ember')]];
        for (const [ok, name, ic] of L) { if (!ok) continue; const cv = G(ic); out.push({name, cv: cv && cv.width ? cv : null}); } } } catch (e) {}
    /* (24 Dec 2026) what the deep mine gives: the ores for the pickaxes, the pieces of the Hoarder's crown, his ring */
    try { const K = GOLD.kit, pic = k => IMG['mitem/' + k]; for (const [k, q] of Object.entries(ORE_IT)) { const n = (K.or && K.or[k]) | 0; if (n) out.push({name: `${q[1]} x${n}`, cv: pic(k)}); }
      const h = window.HOARD ? HOARD.stage() : 0; if (h === 1 || h === 2) [1, 2, 4].forEach((b, i) => { if (HOARD.bits() & b) out.push({name: 'Crown piece', cv: pic('crown' + (i + 1))}); }); if (h === 3) out.push({name: 'The Crown', cv: pic('crown')}); if (K.ring) out.push({name: 'Hoarder\'s Ring', cv: pic('hoardring')}); } catch (e) {}
    try { if (window.lakeItems) out.push(...lakeItems()); } catch (e) {}   /* (31 Dec 2026) the lake in Parkville: next.js */
    for (const id of QH) if (QD[id]) out.push(QD[id]);
    return out; }
  function qstPaint() { QST.innerHTML = ''; const g = document.createElement('div'); g.className = 'qgrid'; QST.appendChild(g);
    const QL = qstList(); if (!QL.length) for (let i = 0; i < 6; i++) { const e = document.createElement('div'); e.className = 'qit qe'; g.appendChild(e); }   /* nothing yet: empty places, not an empty page */
    for (const it of QL) { const b = document.createElement(it.view ? 'button' : 'div'); b.className = (it.view ? 'btn dark ' : '') + 'qit'; const src = it.cv || it.img;
      if (src && src.width) { const c = document.createElement('canvas'), sc = it.sc || (Math.max(src.width, src.height) <= 32 ? 2 : 1); c.width = src.width; c.height = src.height; c.getContext('2d').drawImage(src, 0, 0); c.style.width = src.width * sc + 'px'; c.style.height = src.height * sc + 'px'; b.appendChild(c); }
      else if (typeof src === 'string') { const im = new Image(); im.onload = () => { im.style.width = im.naturalWidth * 2 + 'px'; im.style.height = im.naturalHeight * 2 + 'px'; }; im.src = src; b.appendChild(im); }
      const t = document.createElement('span'); t.textContent = it.name; b.appendChild(t);
      if (it.view) b.onclick = () => { sfx('click'); MD.classList.remove('on'); it.view(); };
      g.appendChild(b); } }
  { const qs = document.createElement('style'), qa = 'assets/pirate/quest-btn.png?v=' + (typeof av === 'function' ? av('assets/pirate/quest-btn.png') : BUILD);
    qs.textContent = `#invTabs#invTabs{grid-template-columns:1fr 1fr 40px}
#collModal #invTabs #invQstT#invQstT{min-height:0;width:32px;height:32px;padding:0!important;margin:auto;border:0!important;background:url(${qa}) 0 0/32px 64px no-repeat!important;clip-path:none!important;box-shadow:none!important;image-rendering:pixelated;transform:none!important}
#collModal #invTabs #invQstT#invQstT.sel{background-position:0 -32px!important}
#invQst{display:none;flex:1 1 auto;min-height:0;overflow-y:auto;overscroll-behavior:contain;scrollbar-width:none;padding:2px 2px 8px}
#collModal.invQstOn #invQst{display:block}#collModal.invQstOn #invOwn{display:none!important}
#invQst .qgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:6px}
#invQst .qit{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;min-height:84px;margin:0;padding:8px 4px 10px;background-color:#2a2346;border-radius:6px;color:#fff;font-size:13px;text-align:center}
#invQst .qit canvas,#invQst .qit img{image-rendering:pixelated;flex:none}`; document.head.appendChild(qs); }
  $('#invTabs').addEventListener('click', e => { const b = e.target.closest('.btn'); if (!b) return; sfx('click'); tab(b.dataset.t); });
  { const oc = openColl; openColl = function (t) { const r = oc.apply(this, arguments); if (!MD.classList.contains('invWas')) { I.ang = 0; I.to = null; }   // opened afresh: you face the front
      if (!MD.classList.contains('invWas')) { $('#invBag').scrollTop = 0; OWN.scrollTop = 0; const r = $('#invRight'); if (r) r.scrollTop = 0; }   // opened afresh: both tabs from the top
      MD.classList.add('invWas');
      const myB = window.myBadgesOwned || window.myBadges;
      if (typeof myB === 'function') try { window.invBadges(myB().map(b => ({id: b.id, name: b.name, desc: b.line, img: b.img}))); } catch (er) {}   /* the quest badges you own (badges.js), if it is there; shown even when hidden from the others */
      tab(t === 'own' ? 'own' : I.tab === 'own' && t === undefined && openColl.keep ? 'own' : 'bag'); openColl.keep = false; loop(); return r; };
    document.querySelectorAll('button').forEach(b => { if (b.onclick === oc) b.onclick = () => openColl(); }); }
  // (tapping an outfit or a room in the Owned tab opens the Collection again to repaint it: it stays on Owned)
  MD.addEventListener('click', e => { if (I.tab === 'own' && e.target.closest('#collGrid .ocard,#hutGrid .ocard,#roomGrid .ocard,#ckGrid .ocard')) openColl.keep = true; }, true);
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
    const F = I.fresh && performance.now() - I.fresh.t < 1600 ? I.fresh : null;
    const sig = JSON.stringify([L, S, cry, I.iu, coins >= (R.UPG[I.iu] || 1e12), F && F.t]); if (sig === I.sig) return; I.sig = sig;
    $('#invCry').innerHTML = cryPic(2) + ' ' + cry;
    let h = ''; for (let i = 0; i < n; i++) { const s = L[i], over = i >= S ? ' over' : '';
      if (!s) { h += `<div class="invS${over}"></div>`; continue; }
      if (s.k === 'fish') h += `<button class="invS f fish${over}" data-i="${i}" style="--rc:${(typeof FISH_RC !== 'undefined' && FISH_RC[fishRar(s.f)]) || '#7bc96f'}"><canvas width="48" height="32" data-f="${s.f}"></canvas><b>${s.n}</b></button>`;
      else h += `<button class="invS f${PRC[s.k] ? ' fish' : ''}${over}" data-i="${i}"${PRC[s.k] ? ` style="--rc:${PRC[s.k][1]}"` : ''}>${matPic(s.k)}<b>${s.n}</b></button>`; }
    $('#invGrid').innerHTML = h;
    if (F) [...$('#invGrid').children].slice(F.from, S).forEach((e, k) => { e.classList.add('nw'); e.style.setProperty('--d', k * 40 + 'ms'); });   // (7 Dec) the slots you just bought pop in, one after another
    document.querySelectorAll('#invGrid canvas[data-f]').forEach(c => { if (typeof fishPic === 'function' && IMG['fish/sheet']) fishPic(c, +c.dataset.f, 1); });
    const u = $('#invUp'), p = R.UPG[I.iu];
    if (p == null) { u.style.display = 'none'; } else { u.style.display = ''; u.innerHTML = `${ic('bag', 2, 'solo')} +${R.STEP} SLOTS &nbsp;·&nbsp; ${ic('coin', 2)} ${p.toLocaleString('en-AU')}`; u.disabled = coins < p; }
  }
  // (7 Dec 2026, his friend: "pressed the buy inventory slots button and nothing happened") the 8 new slots were added at the END of the grid, out of
  // sight below the fold, and the button just made a sound. Now they pop in with a gold flash, the grid scrolls to them and "+8 SLOTS" rises over them.
  function fresh(from) { I.fresh = {from, t: performance.now()}; I.sig = ''; if (!MD.classList.contains('on') || I.tab !== 'bag') return; paint();
    const first = $('#invGrid').children[from]; if (!first) return; const last = $('#invUp').style.display !== 'none' ? $('#invUp') : $('#invGrid').lastElementChild;
    try { last.scrollIntoView({block: 'nearest', behavior: 'smooth'}); } catch (e) {}   // down to the button under them, so every new slot is on the screen
    const f = document.createElement('div'); f.className = 'invPlus'; f.innerHTML = `${ic('bag', 2, 'solo')}+${R.STEP} SLOTS`; $('#invRight').appendChild(f);
    const G = $('#invGrid'); f.style.left = (G.offsetLeft + G.offsetWidth / 2) + 'px'; f.style.top = (G.offsetTop + first.offsetTop - 2) + 'px';   // over the new row, in the middle setTimeout(() => f.remove(), 1700);
    setTimeout(() => { I.sig = ''; if (MD.classList.contains('on')) paint(); }, 1700); }
  const popAt = P => P.classList.add('on');   // (8 Dec) over the whole window, in the middle: the window itself never scrolls now
  /* (7 Dec 2026, his ask: "you cant drop anything in your backpack either. add a drop and a Destroy feature") a slot's card has an amount (- slider +,
     the whole stack to start with; fish: tap one in the list for just that one), DROP (it lands on the ground in front of you: drops.js) and DESTROY
     (asked again first, red: "This can't be undone."). The server does both (functions/inv.js invDrop, invDestroy). Coins and crystals have no slot. */
  const A = {};
  const ONE = {gold: 'gold chunk', stone: 'stone', wood: 'wood', iron: 'iron plate'}, MANY = {gold: 'gold chunks', stone: 'stone', wood: 'wood', iron: 'iron plates'};
  const thing = (k, f, n) => k === 'fish' ? fishName(f) : (n === 1 ? ONE : MANY)[k];
  function slotPop(i) { const s = layout()[i]; if (!s) return; let body;
    A.i = i; A.k = s.k; A.f = s.f; A.sel = null; A.n = s.n;
    if (s.k === 'fish') { const all = have().bag.map((b, j) => [b, j]).filter(([b]) => b && (b[0] | 0) === s.f), rar = fishRar(s.f), pay = v => (typeof fishPay === 'function' ? fishPay(v) : v);
      const tot = all.reduce((a, [b]) => a + pay(b[2] | 0), 0), rc = (typeof FISH_RC !== 'undefined' && FISH_RC[rar]) || '#fff'; A.max = all.length;
      body = `<div class="ih"><span class="ip"><canvas width="48" height="32" data-f="${s.f}"></canvas></span><div><b>${fishName(s.f)}</b><small style="color:${rc}">${rar.toUpperCase()}</small><div class="small">${all.length} in your backpack</div></div></div>
<div class="il">${all.slice().sort((a, b) => b[0][2] - a[0][2]).map(([b, j]) => `<button class="invFi" data-bi="${j}">${b[1]} cm<em style="font-style:normal">${ic('coin', 2)} ${pay(b[2] | 0)}</em></button>`).join('')}</div>
<div class="it">Joe pays ${ic('coin', 2)} ${tot.toLocaleString('en-AU')}</div>`; }
    else { const tot = have()[s.k] | 0; A.max = tot; body = `<div class="ih"><span class="ip">${matPic(s.k)}</span><div><b>${NAMES[s.k]}</b>${PRC[s.k] ? `<small style="color:${PRC[s.k][1]}">${PRC[s.k][0].toUpperCase()}</small>` : ''}<div class="small">${tot.toLocaleString('en-AU')} in your backpack</div></div></div>`; }
    A.n = Math.min(A.n, A.max);
    const drop = typeof window.dropCan === 'function' && dropCan();
    const act = A.max >= 1 ? `<div class="invAmt"><button class="btn" data-a="-1">-</button><input type="range" id="invAmtR" min="1" max="${A.max}" step="1" value="${A.n}"><button class="btn" data-a="1">+</button><b id="invAmtN"></b></div>
<div class="invBtns">${drop ? `<button class="btn" id="invDropB">Drop</button>` : ''}<button class="btn red" id="invDelB">Destroy</button><button class="btn dark" id="invPopX">OK</button></div>` : '';
    const P = $('#invPop'); P.innerHTML = `<div class="invCard">${body}${act || '<button class="btn dark" id="invPopX">OK</button>'}</div>`; popAt(P); amtPaint();
    P.querySelectorAll('canvas[data-f]').forEach(c => { if (typeof fishPic === 'function') fishPic(c, +c.dataset.f, 1); }); sfx('click'); }
  function amtPaint() { const r = $('#invAmtR'); if (!r) return; r.value = A.n; $('#invAmtN').textContent = A.n;
    document.querySelectorAll('#invPop .invFi').forEach(b => b.classList.toggle('sel', A.sel != null && +b.dataset.bi === A.sel)); }
  const actSel = () => A.k === 'fish' ? (A.sel != null ? {k: 'fish', i: A.sel, f: A.f, n: 1} : {k: 'fish', f: A.f, n: A.n}) : {k: A.k, n: A.n};
  async function actGo(op, b) { const d = actSel(), fn = op === 'drop' ? window.dropDo : window.destroyDo; if (typeof fn !== 'function') return;
    const done = btnBusy(b);
    try { await fn(d); done(); $('#invPop').classList.remove('on'); I.sig = ''; paint();
      if (op === 'drop') MD.classList.remove('on');   // the window shuts so you see it land in front of you
      else { sfx('mbreak'); toast(`Destroyed ${d.n} ${thing(d.k, A.f, d.n)}`); } }
    catch (er) { done(); toast(er.message); sfx('nope'); } }
  $('#invPop').addEventListener('input', e => { if (e.target.id === 'invAmtR') { A.n = Math.max(1, Math.min(A.max, e.target.value | 0)); A.sel = null; amtPaint(); } });
  $('#invPop').addEventListener('click', e => { const t = e.target;
    const pm = t.closest('.invAmt .btn'); if (pm) { A.n = Math.max(1, Math.min(A.max, A.n + (+pm.dataset.a))); A.sel = null; amtPaint(); sfx('click'); return; }
    const fi = t.closest('.invFi'); if (fi) { const j = +fi.dataset.bi; if (A.sel === j) { A.sel = null; } else { A.sel = j; A.n = 1; } amtPaint(); sfx('click'); return; }
    if (t.closest('#invDropB')) { actGo('drop', t.closest('#invDropB')); return; }
    if (t.closest('#invDelB')) { const d = actSel(), P = $('#invPop'); A.ask = d; const pic = d.k === 'fish' ? `<canvas width="48" height="32" data-f="${A.f}"></canvas>` : matPic(d.k);
      P.innerHTML = `<div class="invCard invSure"><div class="ih"><span class="ip">${pic}</span><div><b>Destroy ${d.n} ${thing(d.k, A.f, d.n)}?</b><div class="small">This can't be undone.</div></div></div>
<div class="invBtns"><button class="btn dark" id="invDelNo">Cancel</button><button class="btn red" id="invDelYes">Destroy</button></div></div>`;
      P.querySelectorAll('canvas[data-f]').forEach(c => { if (typeof fishPic === 'function') fishPic(c, +c.dataset.f, 1); }); sfx('click'); return; }
    if (t.closest('#invDelNo')) { slotPop(A.i); return; }
    if (t.closest('#invDelYes')) { const b = t.closest('#invDelYes'), done = btnBusy(b), d = A.ask;
      (async () => { try { await window.destroyDo(d); done(); $('#invPop').classList.remove('on'); I.sig = ''; paint(); sfx('mbreak'); toast(`Destroyed ${d.n} ${thing(d.k, A.f, d.n)}`); }
        catch (er) { done(); toast(er.message); sfx('nope'); } })(); return; } });
  { const st2 = document.createElement('style'); st2.textContent = '#invRight{position:relative}'
      + '.invS.nw{animation:invNw .55s var(--d,0ms) both cubic-bezier(.2,1.5,.4,1)}@keyframes invNw{0%{transform:scale(.3);opacity:0;border-color:#ffd25e}55%{border-color:#ffd25e;box-shadow:0 0 0 3px #ffd25e}100%{transform:scale(1);opacity:1}}'
      + ".invPlus{position:absolute;transform:translate(-50%,-100%);display:flex;align-items:center;gap:4px;white-space:nowrap;font:700 18px 'Pixelify Sans';color:#ffd25e;pointer-events:none;z-index:2;animation:invPlus 1.6s ease-out both;text-shadow:2px 0 #0f0b1e,-2px 0 #0f0b1e,0 2px #0f0b1e,0 -2px #0f0b1e}"
      + '@keyframes invPlus{0%{opacity:0;margin-top:8px}15%{opacity:1;margin-top:0}75%{opacity:1}100%{opacity:0;margin-top:-22px}}'
      + '.invCard .invFi{display:flex;justify-content:space-between;gap:6px;background:#1f1a38;border:2px solid transparent;border-radius:4px;padding:1px 5px;color:#fff;font:600 14px \'Pixelify Sans\';cursor:pointer;text-align:left}'
      + '.invCard .invFi.sel{border-color:#ffd25e;background:#3a3166}'
      + '.invAmt{display:flex;align-items:center;gap:8px;margin-top:12px}.invAmt .btn{flex:none;width:38px;margin:0;font-size:20px;line-height:1;padding:4px 0 7px}.invAmt b{flex:none;min-width:34px;font:700 18px \'Pixelify Sans\';text-align:right}'
      + '#invAmtR{flex:1;min-width:0;height:26px;margin:0;background:none;-webkit-appearance:none;appearance:none;touch-action:none}#invAmtR::-webkit-slider-runnable-track{height:8px;background:#0f0b1e;box-shadow:inset 0 3px 0 #3a3052}#invAmtR::-moz-range-track{height:8px;background:#0f0b1e}'
      + '#invAmtR::-webkit-slider-thumb{-webkit-appearance:none;width:16px;height:22px;margin-top:-7px;background:#ffd25e;border:3px solid #0f0b1e;border-radius:3px}#invAmtR::-moz-range-thumb{width:12px;height:18px;background:#ffd25e;border:3px solid #0f0b1e;border-radius:3px}'
      + '.invBtns{display:flex;gap:8px;margin-top:10px}.invBtns .btn{flex:1;margin:0;display:flex;align-items:center;justify-content:center;gap:6px}.invCard .invBtns .btn{width:auto;margin-top:0}'
      + '.invCard .btn.red{background-color:#c0303c;color:#fff}.invSure .ih b{font-size:17px}.invCard{scrollbar-width:none}.invCard::-webkit-scrollbar{display:none}'
      + '#phone.land .invAmt{margin-top:8px}#phone.land .invBtns{margin-top:8px}#phone.land .invCard .ih .ip{width:52px;height:52px}'
      + '#phone.land .invCard .il{max-height:58px;overflow-y:auto;scrollbar-width:none;margin-top:6px}#phone.land .invCard .il::-webkit-scrollbar{display:none}#phone.land .invCard .it{margin-top:6px}';
    document.head.appendChild(st2); }
  $('#invGrid').addEventListener('click', e => { const b = e.target.closest('.invS.f'); if (b) slotPop(+b.dataset.i); });
  $('#invPop').addEventListener('click', e => { if (e.target.id === 'invPop' || e.target.closest('#invPopX')) { $('#invPop').classList.remove('on'); } });
  $('#invUp').onclick = async () => { const b = $('#invUp'); if (b.disabled) return; const done = btnBusy(b), s0 = slots(); I.seen = 1;
    try { if (isLab()) { const p = R.UPG[I.iu]; if (p == null) throw new Error('Your backpack is as big as it gets.'); if (coins < p) throw new Error('Not enough coins.'); coins -= p; paintCoins(); I.iu++; LABI.iu = I.iu; labSave(); }
      else { const r = await srv('invUp'); I.iu = Math.max(I.iu, r.iu | 0); }
      sfx('rare'); } catch (er) { toast(er.message); sfx('nope'); }
    done(); I.sig = ''; paint(); if (slots() > s0 && !(I.fresh && performance.now() - I.fresh.t < 1600)) fresh(s0); };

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
    if (!I.fit) { const st = $('#invStage'), sw = st.clientWidth - 16, sh = st.clientHeight - 4; if (sw > 0 && sh > 0) { const k = Math.max(1, Math.min(7, Math.floor(Math.min(sw / W, sh / H)))); cv.style.width = W * k + 'px'; cv.style.height = H * k + 'px'; I.fit = 1; } }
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
      if (now - (I.mt || 0) > 250) { I.mt = now; moreAll(); }
      I.raf = requestAnimationFrame(step); }; I.raf = requestAnimationFrame(step); }
  const isStack = () => typeof STACK !== 'undefined' && STACK[skin()] && IMG['stack/' + skin()];
  const snap = () => { const n = isStack() ? 8 : 4; I.to = Math.round(I.ang * n) / n; };
  const stage = $('#invStage');
  // (8 Dec, his ask) a TAP on you opens your outfits; a DRAG (past 6 px) turns you round instead. Squish while pressed.
  stage.addEventListener('pointerdown', e => { if (e.button > 0) return; I.drag = {x: e.clientX, y: e.clientY, a: I.ang, d: isStack() ? 230 : 150, mv: 0}; I.to = null; stage.classList.add('press'); try { stage.setPointerCapture(e.pointerId); } catch (er) {} });
  stage.addEventListener('pointermove', e => { const D = I.drag; if (!D) return;
    if (!D.mv) { if (Math.abs(e.clientX - D.x) < 6 && Math.abs(e.clientY - D.y) < 6) return; D.mv = 1; D.x = e.clientX; stage.classList.remove('press'); stage.classList.add('drag'); }
    const was = Math.round(I.ang * 4); I.ang = D.a + (e.clientX - D.x) / D.d; if (!isStack() && Math.round(I.ang * 4) !== was) sfx('click'); });
  const up = e => { const D = I.drag; if (!D) return; I.drag = null; stage.classList.remove('drag', 'press'); if (D.mv) snap(); else if (e.type === 'pointerup') pick(); };
  stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up);
  stage.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(); } });
  // your name, the badges under it
  function who() { const nm = typeof myName !== 'undefined' ? myName : ''; if ($('#invName').textContent !== nm) $('#invName').textContent = nm; bdgT(); }
  // (8 Dec, his ask) SHOW BADGES: on / off for everyone (badges.js badgesShow -> op badgeShow). Only there when you own one.
  function bdgT() { const t = $('#invBdgT'), has = I.badges.length > 0 && typeof window.badgesShown === 'function', on = has && badgesShown();
    t.classList.toggle('on', has); t.setAttribute('aria-pressed', on ? 'true' : 'false'); $('#invBadges').classList.toggle('off', has && !on);
    const b = t.querySelector('b'), w = on ? 'ON' : 'OFF'; if (b.textContent !== w) { b.textContent = w; b.classList.toggle('y', on); } }
  $('#invBdgT').onclick = () => { if (I.bdgBusy || typeof window.badgesShow !== 'function') return; const on = !badgesShown(); sfx('click'); I.bdgBusy = 1;
    badgesShow(on).catch(er => wlSay((er && er.message) || 'Try again.', 'bad')).finally(() => { I.bdgBusy = 0; bdgT(); }); bdgT(); };
  window.invBadges = list => { I.badges = Array.isArray(list) ? list : []; const box = $('#invBadges'); box.innerHTML = '';
    for (const b of I.badges) { const bt = document.createElement('button'); bt.dataset.id = b.id || ''; bt.title = b.name || '';
      let el; if (b.img && b.img.getContext) { el = document.createElement('canvas'); el.width = b.img.width; el.height = b.img.height; el.getContext('2d').drawImage(b.img, 0, 0); } else { el = new Image(); el.src = b.img || ''; el.alt = ''; }
      bt.appendChild(el); box.appendChild(bt); } bdgT(); };
  $('#invBadges').addEventListener('click', e => { const bt = e.target.closest('button'); if (!bt) return; const b = I.badges.find(q => (q.id || '') === bt.dataset.id); if (!b) return;
    const P = $('#invPop'); P.innerHTML = `<div class="invCard"><div class="ih"><span class="ip" id="invBdgPic"></span><div><b>${esc(b.name || '')}</b>${b.desc ? `<div class="small">${esc(b.desc)}</div>` : ''}</div></div><button class="btn dark" id="invPopX">OK</button></div>`;
    const c = bt.firstChild.cloneNode(true); if (c.getContext) c.getContext('2d').drawImage(bt.firstChild, 0, 0); c.style.cssText = 'width:48px;height:48px;image-rendering:pixelated'; $('#invBdgPic').appendChild(c); popAt(P); sfx('click'); });
  // YOUR OUTFITS (tap yourself): the outfits you own, nothing else
  function pick() { const g2 = $('#invPickG'), me = skin();
    g2.innerHTML = SKINS.filter(s => OWNED.has(s.id)).map(s => `<div class="ocard${s.id === me ? ' sel' : ''}" data-id="${s.id}" style="--rc:${RAR_COL[s.rar]}"><img src="${face(s.id)}" alt=""><span>${s.name}</span><em>${rarName(s.rar)}</em></div>`).join('');
    popAt($('#invPick')); sfx('click'); }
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
    const arms = window.ARMS ? ARMS.list() : [], held = arms.length ? ARMS.hand() : '';   // (31 Dec) the sword, the bow and the armour (arms.js)
    $('#invOwnArms').innerHTML = arms.length ? `<div class="small invOwnH"><b>WEAPONS AND ARMOUR</b></div><div class="ogrid">${arms.map(q => `<div class="invRod${q.hand === held ? ' on' : ''}"><img src="${q.src}" alt="" style="width:48px;height:48px">${q.name}${q.hand === held ? '<em>IN USE</em>' : ''}</div>`).join('')}</div>` : '';
    const dec = typeof WALLET !== 'undefined' ? Object.entries(WALLET.dec || {}).filter(([k, n]) => n > 0 && k[0] !== '@' && typeof DECOR !== 'undefined' && DECOR.by && DECOR.by[k]) : [];
    $('#invOwnDec').innerHTML = dec.length ? `<div class="small invOwnH"><b>DECORATIONS</b></div><div class="ogrid">${dec.map(([k, n]) => `<div class="invRod invDec"><img src="${typeof decorSrc === 'function' ? decorSrc(k) : ''}" alt="">${esc(DECOR.by[k].name)}${n > 1 ? `<b class="n">x${n}</b>` : ''}</div>`).join('')}</div>` : '';
    petTick(); }
  function petTick() { if (I.tab !== 'own' || !MD.classList.contains('on')) return; const t = performance.now();
    document.querySelectorAll('#invOwnPets canvas[data-pet]').forEach(c => { if (window.petDraw) petDraw(c, c.dataset.pet, t); });
    clearTimeout(I.pt); I.pt = setTimeout(petTick, 90); }
  $('#invOwnPets').addEventListener('click', async e => { const b = e.target.closest('button[data-pet]'); if (!b || !window.petFollow) return; const id = b.dataset.pet, on = b.textContent !== 'Following', done = btnBusy(b);
    try { await petFollow(on ? id : null); sfx('click'); } catch (er) { toast(er.message); } done(); ownPaint(); });
  addEventListener('m2arms', () => { if (I.tab === 'own' && MD.classList.contains('on')) ownPaint(); });
  addEventListener('m2pets', () => { if (I.tab === 'own' && MD.classList.contains('on')) ownPaint(); });

  /* ---------- THE LAB ---------- */
  window.invLab = k => { if (!isLab()) { toast('Only in the lab on this computer'); return; }
    const set = window.invLabSet;
    const fishOf = (k, n) => Array.from({length: n}, (_, i) => [k, 20 + (i * 7) % 30, 8 + (i * 5) % 40]);
    if (k === 'big') set({gold: 3000, stone: 500, wood: 1000, iron: 20, bag: [...fishOf(1, 30), ...fishOf(3, 5), ...fishOf(46, 3)]});   // 145+ slots' worth, from before the backpack
    else if (k === 'full') set({gold: 600, stone: 32, wood: 32 * 10 + 31, iron: 0, bag: [...fishOf(1, 16), ...fishOf(2, 16)]});   // 16 slots, the last wood stack one short of full
    else if (k === 'empty') set({gold: 0, stone: 0, wood: 0, iron: 0, bag: []});
    else if (k === 'reset') { LABI.iu = 0; I.iu = 0; labSave(); }
    I.sig = ''; if (MD.classList.contains('on')) paint(); };
  // the lab's own copy of what you carry (drops.js uses it too): each thing lives where its own file keeps the lab's copy
  window.invLabSet = H => { if (!isLab()) return;
    { const set = H => {
      if (H.gold != null && typeof LABM !== 'undefined') { GOLD.local = true; if (LABM.cry == null) { LABM.cry = GOLD.cry; LABM.pick = GOLD.pick; } LABM.gold = GOLD.n = H.gold; try { localStorage.setItem('m2lab_mine', JSON.stringify(LABM)); } catch (e) {} if (typeof goldChip === 'function') goldChip(); }
      if (H.wood != null && window.matLab) matLab(true, H.stone | 0, H.wood | 0);
      if (H.iron != null && typeof NVL !== 'undefined') { NVL.iron = NV.iron = H.iron; if (typeof nvSave === 'function') nvSave(); }
      if (H.bag && typeof LABF !== 'undefined') { LABF.bag = H.bag; KIT.bag = H.bag.map(b => [...b]); try { localStorage.setItem('m2lab_fish', JSON.stringify(LABF)); } catch (e) {} } };
      set(H); for (const k in H) if (k.startsWith('pt_') && ((H[k] | 0) || k.slice(3) in PT)) PT[k.slice(3)] = H[k] | 0; } I.sig = ''; };
  if (typeof LAB !== 'undefined' && LAB) { const add = () => { const gl = document.querySelector('#seaLabModal .slg'); if (!gl) return false;
      for (const [k, n] of [['big', 'Backpack: huge old wallet'], ['full', 'Backpack: almost full'], ['empty', 'Backpack: empty'], ['reset', 'Backpack: 16 slots again']]) {
        const b = document.createElement('button'); b.className = 'btn'; b.textContent = n; b.onclick = () => { invLab(k); toast(n); }; gl.appendChild(b); } return true; };
    if (!add()) { const t = setInterval(() => { if (add()) clearInterval(t); }, 1000); setTimeout(() => clearInterval(t), 60000); } }
})();

/* ================= (7 Dec 2026, his note: "cant check inventory when in mines, deep fishing, regular fishing, etc. fix that to show the inventory button to the side")
   THE SIDE BUTTON: wherever the town's bottom row is not on the screen (the mine, the lake, the Deep Seas, the islands, the forest, the halls), the
   Inventory's own button art (the bottom row's) sits in the left column, under the last button there (chat, trophy, quest scroll, map). On a short
   landscape screen, where that would sit on the stick, it goes beside the trophy instead. It hides in fights, cutscenes and while a window is open.
   Fishing: shown while the rod is idle or the float is out, never while you charge, hook or reel. The window is the same one (openColl). */
(() => {
  const b = document.createElement('button'); b.id = 'invSideBtn'; b.className = 'btn dark'; b.title = 'Inventory';
  const ref = $('#mapBtn') || $('#pqBtn') || $('#boardBtn') || $('#fishRodBtn'); ref.after(b);
  const st = document.createElement('style');
  st.textContent = '#invSideBtn{position:absolute;left:10px;top:calc(216px + env(safe-area-inset-top));z-index:23;display:none;pointer-events:auto;cursor:pointer;touch-action:none}#invSideBtn.on{display:flex}'
    + '#phone #invSideBtn#invSideBtn{width:48px;height:48px;flex:0 0 48px;padding:0!important;border:0!important;background:var(--art-collection) 0 0/48px 96px no-repeat!important;background-origin:border-box!important;background-clip:border-box!important;clip-path:none!important;image-rendering:pixelated;font-size:0!important;transform:none!important;box-shadow:none!important}'
    + '#phone #invSideBtn#invSideBtn:active{background-position:0 -48px!important}'
    + '#phone:not(.land):is(.hasChat,#_x._x) #invSideBtn,#phone:is(.bossCut,.krCut,.pqCut,.smCut,.jwCut,.jwRing,.seaFight) #invSideBtn{display:none!important}';
  document.head.appendChild(st);
  b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); });
  b.addEventListener('click', e => { e.stopPropagation(); if (!b.classList.contains('on') || document.querySelector('.modal.on')) return; sfx('click'); openColl(); });
  const vis = e => { if (!e || !e.offsetParent) return false; const s = getComputedStyle(e); return s.display !== 'none' && s.visibility !== 'hidden' && e.getBoundingClientRect().height > 4; };
  function busy(m) { const loc = m.loc;
    if (m.ko || WL.fading) return true;
    const bar = $('#hbarT'); if (bar && bar.classList.contains('on')) return true;   // a cutscene's black bars (hallBars)
    if (typeof PQ !== 'undefined' && (PQ.trap || PQ.fix || PQ.cb || (PQ.surv && PQ.surv.cut))) return true;
    if (typeof OC !== 'undefined' && OC.cut) return true;
    if (typeof AMETHYST !== 'undefined' && loc === AMETHYST && typeof AM !== 'undefined' && (AM.trap || AM.fight || (AM.surv && AM.surv.cut) || AM.stoneT >= 0)) return true;
    if (window.jwBusy && jwBusy()) return true;
    if (typeof FISH !== 'undefined' && FISH.on && FISH.ph !== 'idle' && FISH.ph !== 'wait') return true;   // charging, the float in the air, a bite, reeling, the catch
    return false; }
  window.hudBusy = busy;   // uikit.js: when the row of buttons gets out of the way
  // under the last button of the left column; on a short landscape screen, beside the trophy instead
  function place() { const ph = $('#phone'), j = $('#joy'); let col = null, bot = 0;
    for (const q of ['#menuBtn', '#playersBtn', '#chatBtn', '#boardBtn', '#pqBtn', '#mapBtn']) { const e = $(q); if (!vis(e) || e.classList.contains('side')) continue;
      if (col == null) col = e.offsetLeft; if (Math.abs(e.offsetLeft - col) < 12) bot = Math.max(bot, e.offsetTop + e.offsetHeight); }
    if (col == null) return; let x = col, y = bot + 2;
    const jt = j && vis(j) ? j.offsetTop : 1e9;
    if (ph.classList.contains('land') && y + 48 > jt - 4) { const tr = $('#boardBtn'), side = [...document.querySelectorAll('#pqBtn.side,#mapBtn')].filter(e => vis(e) && e.offsetLeft > col + 20);
      x = col + 50; y = vis(tr) ? tr.offsetTop : 160; for (const e of side) y = Math.max(y, e.offsetTop + e.offsetHeight + 2); }
    if (b.style.left !== x + 'px') b.style.left = x + 'px'; if (b.style.top !== y + 'px') b.style.top = y + 'px'; }
  function tick() { const m = WL.me;
    const show = !!(m && scene === scenes.town && !vis($('#townHud .tpanel')) && ($('#joy').classList.contains('on') || (typeof FISH !== 'undefined' && FISH.on)) && !document.querySelector('.modal.on') && !busy(m));
    if (b.classList.contains('on') !== show) b.classList.toggle('on', show); if (show) place(); }
  setInterval(() => { try { tick(); } catch (e) { console.error(e); } }, 150);
})();
