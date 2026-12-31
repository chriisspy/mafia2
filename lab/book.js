/* ================= THE BOOK (31 Dec 2026) =================
   Chris: "completely overhaul the UI ... I really want it to feel handcrafted ... all buttons, all icons, dialog boxes, menus, everything. Keep the same color scheme, the navies, the whites ... try something like the book chapter thing".
   The big menus are chapters of ONE navy book: tabs stand out of its top, a page turns when you go to another. Every other window is the same book, shut round one page.
   All of it is drawn by uiart.js at one size: 1 art pixel = 2 css pixels. Loaded right after uikit.js (whose layout it keeps). Its rules carry the id three times, so they win.
   A window becomes a chapter by a line in CH below. */
(() => {
  const U = UIART, {K, N, G, PG, cv, box, R} = U, ph = $('#phone'), Q = '#phone#phone#phone', Q9 = '#phone'.repeat(12);
  /* the picture of a piece laid over an element without changing its size (the element keeps its own border and padding) */
  const skin = n => { const e = U.P[n].e; return `border-image:url(${U.url(n)}) ${e.map(v => v * 6).join(' ')} fill/${e.map(v => v * 2 + 'px').join(' ')} stretch!important;border-radius:0!important;box-shadow:none!important;background:none!important;clip-path:none!important;image-rendering:pixelated`; };
  const V = {}; const S = (n, k) => { V[n] = 1; return `border-image-source:var(--u-${n})${k || ''}`; };   // each picture is written once, as a variable
  const lay = n => { const e = U.P[n].e; return `border-image:var(--u-${n}) ${e.map(v => v * 6).join(' ')} fill/${e.map(v => v * 2 + 'px').join(' ')} stretch!important;border-radius:0!important;box-shadow:none!important;background:none!important;clip-path:none!important;image-rendering:pixelated` + (V[n] = 1, ''); };
  const edge = (c, d) => `${d || 2}px 0 ${c},-${d || 2}px 0 ${c},0 ${d || 2}px ${c},0 -${d || 2}px ${c},${d || 2}px ${d || 2}px ${c},-${d || 2}px ${d || 2}px ${c},${d || 2}px -${d || 2}px ${c},-${d || 2}px -${d || 2}px ${c}`;
  const BK = ['collModal', 'pqQuest', 'tmapModal', 'shopModal', 'dailyModal', 'boardModal', 'friendsModal', 'menuModal'], B = Q9 + ' :is(' + BK.map(i => '#' + i).join() + ').bk', HB = ':is(#menuBtn,#playersBtn,#chatBtn,#boardBtn,#pqBtn,#mapBtn,#invSideBtn,#fishBookBtn,#fishStopBtn,#punchBtn,#townDecor,#townMafia,.rndBtn,.tpanel .tbtn)', BT = `:is(.btn,.hbig,.tbtn,.coinbtn,.gbtn,.bprice):not(${HB})`;
  const W = Q9 + ' .modal.panel:not(.bk):not(#flipModal):not(#slotModal):not(#bjModal):not(#knifeModal)';
  const css = `
/* ---------- buttons ---------- */
${Q} ${BT}{border:2px solid transparent!important;${lay('b-navy')};color:#fff;text-shadow:0 2px 0 ${N[1]};transition:none}
${Q} ${BT}:is(.sel,.gold){${S('b-gold', '!important')};color:#4a2418;text-shadow:0 2px 0 #fff0a8}
${Q} ${BT}:is(.go,.red,.wide){justify-content:center;align-items:center}${Q} ${BT}.go{${S('b-red', '!important')};color:#fff;text-shadow:0 2px 0 #7c2244}${Q} ${BT}.red{${S('b-red', '!important')};color:#fff;text-shadow:0 2px 0 #7c2244}
${Q} ${BT}:disabled{${S('b-off', '!important')};color:#a3a9c8;text-shadow:none;opacity:1}
${Q} ${BT}:active:not(:disabled){border-width:6px 2px 0!important;${S('b-navy-d', '!important')};transform:none!important}${Q} ${BT}:is(.sel,.gold):active:not(:disabled){${S('b-gold-d', '!important')}}${Q} ${BT}.go:active:not(:disabled){${S('b-red-d', '!important')}}${Q} ${BT}.red:active:not(:disabled){${S('b-red-d', '!important')}}
/* ---------- small windows: the book's cover round one page ---------- */
${W}{border:10px solid transparent!important;border-image:var(--u-win) 108 fill/36px stretch!important;background:none;filter:drop-shadow(0 6px 0 #0d0b1f80);padding:0 12px 12px}
${W}>.mhead{background:${PG.a};box-shadow:none;margin:0 -12px 10px!important;padding:8px 6px 14px 12px}
/* ---------- the title of a page: white, a line under it with a diamond in the middle ---------- */
${Q} .modal.panel>.mhead:after{content:"";position:absolute;left:12px;right:12px;bottom:0;height:10px;background:var(--u-rule) 50% 0/42px 10px no-repeat,linear-gradient(${PG.l},${PG.l}) 0 4px/calc(50% - 25px) 2px no-repeat,linear-gradient(${PG.l},${PG.l}) 100% 4px/calc(50% - 25px) 2px no-repeat;image-rendering:pixelated;pointer-events:none}
${Q} .modal.panel>.mhead b{color:#fff;font-size:22px;letter-spacing:1px;text-shadow:${edge(K)},0 4px 0 ${K}}
${Q} .mhead .wal:has(.coinN),${Q} .mhead .invWal,${Q} #fishBookN{border:2px solid transparent;${lay('well')};color:#fff;clip-path:none;padding:4px 8px 5px 6px}
/* ---------- the book ---------- */
${B}{left:var(--bx,6px)!important;right:auto!important;width:var(--bwpx)!important;top:calc(54px + env(safe-area-inset-top))!important;bottom:calc(var(--bb,64px) + env(safe-area-inset-bottom))!important;height:auto!important;max-height:none!important;margin:0!important;transform:none;box-sizing:border-box;
  border:0 solid transparent!important;border-width:6px 18px 18px 16px!important;border-image:none!important;border-radius:0;box-shadow:none;filter:none;padding:0 20px 16px!important;image-rendering:pixelated;color:#fff;
  background:var(--bk) 0 0/var(--bw) var(--bh) no-repeat border-box!important}
#phone.game{--bb:12px}
#phone.land .bk.bk{--bb:calc(var(--lb) + 2px)}
${Q9}.land :is(${BK.map(i => '#' + i).join()}).bk{top:8px!important;bottom:calc(var(--lb) + 4px)!important}
#bkTabs.side{flex-direction:column;height:auto;align-items:flex-start}#bkTabs.side button{height:auto}#bkTabs.side button canvas{bottom:auto;top:0}#bkTabs.side button .i{left:6px;margin:0;top:50%;bottom:auto;transform:translateY(-50%)}#bkTabs.side button.on .i{left:14px}#bkTabs.side.in button{animation-name:bkTabR}@keyframes bkTabR{0%{transform:translateX(-28px)}100%{transform:none}}
${B}.bkIn{animation:bkIn .2s steps(4) both}@keyframes bkIn{0%{transform:translateY(28px);opacity:.3}60%{transform:translateY(-4px)}100%{transform:none}}
${B}>.mhead{position:sticky;top:0;z-index:7;margin:0 -20px 10px!important;padding:12px 24px 14px!important;min-height:0;justify-content:center;background:${PG.a}!important;box-shadow:none!important}
${B}>.mhead:after{left:20px;right:20px}${B}>.mhead .btn[id$=X]{display:none!important}${B}>.mhead b{flex:1 1 auto!important;text-align:left}
#bkTabs{position:absolute;display:none;align-items:flex-end;gap:0;height:50px;pointer-events:none}#bkTabs.on{display:flex}
#bkTabs button{position:relative;display:block;border:0;padding:0;margin:0;background:none;pointer-events:auto;cursor:pointer;-webkit-tap-highlight-color:transparent;height:48px;image-rendering:pixelated}#bkTabs button canvas{position:absolute;left:0;bottom:0;image-rendering:pixelated;display:block}
#bkTabs button .i{position:absolute;left:50%;bottom:8px;margin-left:-16px;width:32px;height:32px;image-rendering:pixelated;pointer-events:none}#bkTabs button .i>*{display:block;width:32px;height:32px}
#bkTabs button.on{z-index:2}#bkTabs button.on .i{bottom:8px}#bkTabs button:not(.on) .i{filter:brightness(.82)}#bkTabs button:not(.on):active{transform:translateY(4px)}
#bkTabs .dot{position:absolute;right:2px;top:4px;width:12px;height:12px;background:var(--u-dot) 0 0/12px 12px;image-rendering:pixelated}
#bkTabs.in button{animation:bkTab .16s steps(3) both;animation-delay:calc(var(--n)*24ms)}@keyframes bkTab{0%{transform:translateY(28px)}100%{transform:none}}
${Q9}:has(.bk.on) #floatX{display:none!important}
#bkLeaf{position:absolute;pointer-events:none;image-rendering:pixelated}
/* the quest page and the leaderboard get the same title as the rest */
${B}>.pqqh{display:none!important}${B}#pqQuest{overflow-y:auto}${B}#pqQuest .pqqg{color:#fff;font-size:22px}
${B}#boardModal{overflow:hidden}${B}#boardModal :is(.bhead,#lbTitle){display:none!important}${B}#boardModal>.mhead{width:auto;align-self:stretch}
${Q9} .lbRow{border:2px solid transparent;border-radius:0;${lay('card')};background:none;color:#fff;box-shadow:none}${Q9} .lbRow.me{${S('card-blue', '!important')}}${Q9} .lbRow.r1{${S('card-on', '!important')};color:#4a2418}${Q9} .lbRow:is(.r2,.r3){color:#fff}${Q9} .lbRow .lbRank{color:${N[7]};text-shadow:none}${Q9} .lbRow.r1 .lbRank{color:#8a4a20}${Q9} .lbRow.r2 .lbRank{color:#e3e9fb}${Q9} .lbRow.r3 .lbRank{color:#f0a070}
/* ---------- buttons on the world: a white line round them, like a sticker, so they stand off the grass ---------- */
${Q9} ${HB}:not(.rndBtn):not(#punchBtn){width:48px!important;height:48px!important;flex:0 0 48px!important;border:0!important;padding:0!important;background:var(--u-hb) 0 0/48px 96px no-repeat!important;clip-path:none!important;box-shadow:none!important;image-rendering:pixelated;font-size:0!important}
#phone.bkOpen :is(#menuBtn,#playersBtn,#chatBtn,#boardBtn,#pqBtn,#mapBtn,#invSideBtn,#hudClock,#hudCoins,#townHud .thud){visibility:hidden}
${Q9} ${HB}:not(.rndBtn):not(#punchBtn):active{background-position:0 -48px!important}${Q9} ${HB}:not(.rndBtn):not(#punchBtn)>:is(img,canvas,svg,.ic):not(.hi){display:none!important}
.hi{position:absolute;left:8px;top:6px;width:32px;height:32px;pointer-events:none;image-rendering:pixelated;display:block}.hi>*{display:block!important;width:32px!important;height:32px!important}:active>.hi{transform:translateY(4px)}
/* ---------- the clock: a little round sky ---------- */
${Q9} #hudClock{height:32px;padding:0 6px 2px 40px;margin-top:6px;font-size:18px;overflow:visible}${Q9} #hudClock canvas{position:absolute;left:-14px;top:-10px;width:50px;height:50px;margin:0}
/* ---------- things on a page ---------- */
${Q} :is(.dcard,.kpT,.jrod,.drow,.invRod,.plr,.frow,.ocard){border:2px solid transparent;${lay('card')};background:none!important}
${Q} :is(.jrod.on,.ocard.sel){${S('card-on', '!important')};color:#4a2418}${Q} :is(.dcard.done,.kpT.paid){${S('card-done', '!important')}}${Q} .kpT.all{${S('card-blue', '!important')}}${Q} .ocard.lock{${S('card-off', '!important')}}
${Q} .kpH,${Q} .modal h4{color:${N[7]};text-shadow:none}${Q} .kpH:after{height:2px;background:${PG.l};box-shadow:none}
${Q} .invS{border:2px solid transparent;${lay('slot-0')};aspect-ratio:1}${Q} .invS.f{${lay('slot-f')}}
${Q} :is(.dcard .dic,.crow img,.invCard .ih .ip){border:2px solid transparent;${lay('slot')}}
${Q} .kpB{height:12px;border:2px solid ${K};background:#141532}
${Q} :is(input:not([type=range]):not([type=checkbox]),textarea){border:2px solid transparent;${lay('well')};color:#fff}
/* ---------- on the world ---------- */
#phone:has(.modal.on) .rndBtn{filter:brightness(.42);pointer-events:none}   /* a window is open: the round button is behind it, like the rest */
${Q} :is(#hudClock,.lchip,#townToast,#wheelPop,#casePop,.toast.panel){${lay('hud')};border:2px solid transparent}
`;
  U.piece('dot', 6, 6, [1, 1, 1, 1], x => { box(x, K, 0, 0, 6, 6, 1); R(x, '#e8505a', 1, 1, 4, 4); R(x, '#ff9a8f', 1, 1, 2, 1); }); V.dot = 1;
  U.piece('rule', 21, 5, [1, 1, 1, 1], x => { for (const [a, b, w, c] of [[10, 0, 1, PG.L], [9, 1, 3, PG.L], [8, 2, 5, PG.L], [9, 3, 3, PG.l], [10, 4, 1, PG.l], [10, 2, 1, N[7]], [5, 2, 2, PG.l], [14, 2, 2, PG.l], [0, 2, 4, PG.l], [17, 2, 4, PG.l]]) R(x, c, a, b, w, 1); }); V.rule = 1; V.win = 1;
  { const c = cv(24, 48), x = c.getContext('2d'); for (const d of [0, 1]) { const y = d * 24, o = d * 2; box(x, N[8], 0, y + o, 24, 24 - o, 4); box(x, K, 1, y + 1 + o, 22, 22 - o, 3); box(x, N[2], 2, y + 2 + o, 20, 20 - o, 2); box(x, N[4], 2, y + 2 + o, 20, d ? 18 : 17, 2); R(x, N[6], 4, y + 2 + o, 16, 1); R(x, N[5], 2, y + 4 + o, 1, 12); if (!d) R(x, N[3], 3, y + 18, 18, 1); }
    U.P.hb = {c, e: [0, 0, 0, 0], u: null}; V.hb = 1; }
  const st = document.createElement('style'); st.id = 'bookCss'; st.textContent = `#phone{${Object.keys(U.P).map(n => `--u-${n}:url(${U.url(n)})`).join(';')}}` + css; document.head.appendChild(st);

  /* ---------- LETTERS ON THE GRID ----------
     The font is drawn in dots, 11 to a line. Only at a size where one dot is a whole number of the phone's own pixels do the letters come out sharp and even; the game used some twenty sizes, most of them in between, which is what made it look smudged.
     Every size in the stylesheets is moved to the nearest good one for this screen (an iPhone has 3 pixels to a css pixel: 14.67, 18.33, 22, 25.67 ...) */
  const D = Math.max(1, Math.round((window.devicePixelRatio || 1) * 4) / 4), unit = 11 / D, snap = v => { if (v < 11) return v; const k = Math.max(D >= 2 ? Math.ceil(12.4 / unit) : 1, Math.round(v / unit)); return Math.round(k * unit * 1000) / 1000; };
  window.pxFont = snap;
  const done = new WeakSet(), walk = L => { for (const r of L) { if (r.cssRules && r.cssRules.length && !r.style) { walk(r.cssRules); continue; } const s = r.style; if (!s || !s.fontSize || !/px$/.test(s.fontSize)) continue; const v = parseFloat(s.fontSize), n = snap(v); if (Math.abs(n - v) > .01) s.setProperty('font-size', n + 'px', s.getPropertyPriority('font-size')); } };
  const fonts = () => { if (D < 2) return; for (const s of document.styleSheets) { if (done.has(s)) continue; try { const L = s.cssRules; if (!L) continue; done.add(s); walk(L); } catch (e) {} } };
  fonts(); setInterval(fonts, 1500);

  /* ---------- THE CHAPTERS ---------- */
  const vis = q => { const e = $(q); return !!e; }, inTown = () => typeof WL !== 'undefined' && WL.me && scene === scenes.town;
  const CH = [
    {k: 'bag', m: 'collModal', ic: 'backpack', t: 'Backpack', open: () => openColl(), if: () => 1},
    {k: 'quest', m: 'pqQuest', ic: 'quest', t: 'Quests', open: () => { pqQuest(); $('#pqBtn').classList.remove('new'); }, if: () => inTown() && $('#pqQuest') && hasQ, dot: () => { const b = $('#pqBtn'); return b && b.classList.contains('new'); }},
    {k: 'map', m: 'tmapModal', ic: 'map', t: 'Map', open: () => tmapOpen(), if: () => inTown() && window.tmapOpen},
    {k: 'shop', m: 'shopModal', ic: 'shop', t: 'Shop', open: () => openShop(), if: () => 1},
    {k: 'daily', m: 'dailyModal', ic: 'gift', t: 'Daily', open: () => $('#townDaily').onclick(), if: () => inTown(), dot: () => $('#townDaily').classList.contains('new')},
    {k: 'board', m: 'boardModal', ic: 'trophy', t: 'Leaderboard', open: () => $('#boardBtn').click(), if: () => { const b = $('#boardBtn'); return inTown() && b && b.style.display !== 'none'; }},
    {k: 'friends', m: 'friendsModal', ic: 'friends', t: 'Friends', open: () => { const b = $('#menuFriends') || $('#homeFriends'); if (b) b.click(); }, if: () => $('#friendsModal') && ($('#menuFriends') || $('#homeFriends'))},
    {k: 'menu', m: 'menuModal', ic: 'gear', t: 'Menu', open: () => { menuPaint(); $('#menuModal').classList.add('on'); }, if: () => 1}];
  let bar = null, cur = null, turning = 0, hasQ = 0; setInterval(() => { const b = $('#pqBtn'); if (b && !cur) hasQ = b.classList.contains('on'); }, 400);
  const T = document.createElement('div'); T.id = 'bkTabs'; const icon = n => { if (window.ICO2 && ICO2.has(n)) { const d = document.createElement('div'); d.innerHTML = ic(n, 3, 'solo'); return d.firstChild; } const d = document.createElement('div'); d.innerHTML = ic({backpack: 'bag', quest: 'notes', shop: 'case', gift: 'giftbig', trophy: 'crown', friends: 'players', gear: 'menu'}[n] || n, 2, 'solo'); return d.firstChild || d; };
  const calm = matchMedia('(prefers-reduced-motion:reduce)');
  const land = () => ph.classList.contains('land');
  function rect(m) { const W0 = ph.clientWidth, L_ = land(), w = Math.min(W0 - (L_ ? 100 : 12), L_ ? 740 : 420) & ~1, x = L_ ? (W0 - w - 44) >> 1 : (W0 - w) >> 1; m.style.setProperty('--bwpx', w + 'px'); m.style.setProperty('--bx', x + 'px'); return [x, w]; }
  const PIC = {};   // the painted books, by size
  function paint(m) { const w = m.offsetWidth >> 1, h = m.offsetHeight >> 1; if (w < 40 || h < 40) return; const k = w + 'x' + h + (land() ? 'L' : ''); if (m.dataset.bk === k) return; m.dataset.bk = k; if (!PIC[k]) { for (const o in PIC) if (Object.keys(PIC).length > 3) delete PIC[o]; PIC[k] = U.big(U.book(w, h, land()), 2); }
    m.style.setProperty('--bk', `url(${PIC[k]})`); m.style.setProperty('--bw', w * 2 + 'px'); m.style.setProperty('--bh', h * 2 + 'px'); }
  const tabR = (w, h, on) => { const c = cv(w, h), x = c.getContext('2d'); box(x, K, -6, 0, w + 6, h, 3); box(x, N[4], -6, 1, w + 5, h - 2, 2); box(x, N[3], -6, 2, w + 4, h - 4, 1); R(x, N[2], 0, h - 3, w - 3, 1); R(x, N[2], w - 3, 3, 1, h - 6); R(x, N[1], 0, 2, 2, h - 4); R(x, K, 0, 1, 1, h - 2); return c; };
  const cross = (x, X0, Y0) => { for (let i = 0; i < 7; i++) for (const X of [X0 + i, X0 + 6 - i]) { R(x, K, X - 1, Y0 + i, 3, 1); R(x, K, X, Y0 - 1 + i, 1, 3); } for (let i = 0; i < 7; i++) for (const X of [X0 + i, X0 + 6 - i]) R(x, '#fff', X, Y0 + i, 1, 1); };
  function tabs(c, m) { if (land()) return tabsR(c, m); T.classList.remove('side'); const L = CH.filter(q => { try { return q.if(); } catch (e) { return 0; } }), w = m.offsetWidth >> 1, tw = Math.min(24, Math.floor((w - 31 - 24) / Math.max(L.length - 1, 1))); T.textContent = ''; m.parentElement.appendChild(T);
    T.style.cssText = `left:${m.offsetLeft + 18}px;top:${m.offsetTop - 44}px;width:${m.offsetWidth - 24}px;z-index:${getComputedStyle(m).zIndex}`;
    L.forEach((q, i) => { const on = q === c, b = document.createElement('button'), p = U.tab(on ? 24 : tw, on ? 24 : 21, on), s = document.createElement('span'); b.className = on ? 'on' : ''; b.title = q.t; b.setAttribute('aria-label', q.t); b.style.width = (on ? 24 : tw) * 2 + 'px'; b.style.setProperty('--n', i); p.style.cssText = `width:${p.width * 2}px;height:${p.height * 2}px`; if (on) p.style.left = -U.TF * 2 + 'px'; s.className = 'i'; s.appendChild(icon(q.ic)); b.append(p, s); if (!on) p.style.bottom = '4px'; else p.style.bottom = '-2px';
      if (!on && q.dot && q.dot()) { const d = document.createElement('i'); d.className = 'dot'; b.appendChild(d); } b.onclick = e => { e.stopPropagation(); go(q); }; T.appendChild(b); });
    const x = document.createElement('button'), p = cv(18, 19), g = p.getContext('2d'); box(g, K, 0, 0, 18, 25, 3); box(g, N[7], 1, 1, 16, 25, 2); box(g, N[5], 1, 3, 16, 25, 1); R(g, N[8], 3, 1, 12, 1); R(g, N[3], 1, 16, 16, 2); R(g, K, 0, 18, 18, 1); cross(g, 5, 5);   /* navy, the same cross as on every window */ 
    p.style.cssText = 'width:36px;height:38px;bottom:4px'; x.style.cssText = 'width:36px;margin-left:auto'; x.className = 'x'; x.title = 'Close'; x.appendChild(p); x.onclick = e => { e.stopPropagation(); shut(); }; T.appendChild(x); }
  function tabsR(c, m) { const L = CH.filter(q => { try { return q.if(); } catch (e) { return 0; } }), th = Math.min(20, Math.floor(((m.offsetHeight >> 1) - 10) / (L.length + 1))); T.classList.add('side'); T.textContent = ''; m.parentElement.appendChild(T); T.style.cssText = `left:${m.offsetLeft + m.offsetWidth - 2}px;top:${m.offsetTop + 10}px;width:48px;z-index:${getComputedStyle(m).zIndex}`;
    const add = (p, cl, t, fn, i) => { const b = document.createElement('button'); b.className = cl; b.title = t; b.setAttribute('aria-label', t); b.style.cssText = `width:${p.width * 2}px;height:${p.height * 2}px`; b.style.setProperty('--n', i); p.style.cssText = `width:${p.width * 2}px;height:${p.height * 2}px`; b.appendChild(p); b.onclick = e => { e.stopPropagation(); fn(); }; T.appendChild(b); return b; };
    { const p = tabR(20, th, 0), x = p.getContext('2d'); box(x, N[7], -6, 1, 25, th - 2, 2); box(x, N[5], -6, 2, 25, th - 3, 1); R(x, N[3], 0, th - 3, 18, 1); R(x, K, 0, 1, 1, th - 2); cross(x, 6, (th >> 1) - 3); add(p, 'x', 'Close', shut, 0); }
    L.forEach((q, i) => { const on = q === c, b = add(on ? U.tabSide(26, th) : tabR(20, th), on ? 'on' : '', q.t, () => go(q), i + 1), s = document.createElement('span'); if (on) { b.style.marginLeft = '-4px'; b.style.height = th * 2 + 'px'; b.firstChild.style.top = -U.TF * 2 + 'px'; } s.className = 'i'; s.appendChild(icon(q.ic)); b.appendChild(s); if (!on && q.dot && q.dot()) { const d = document.createElement('i'); d.className = 'dot'; b.appendChild(d); } }); }
  function shut() { const m = cur && $('#' + cur.m); if (!m) return; const x = m.querySelector('.btn[id$=X]'); if (x) x.click(); m.classList.remove('on'); }
  /* the page turns: over to the spine when you go on, back from it when you go back */
  function go(c) { if (turning || !cur || c === cur) return; const m = $('#' + cur.m), a = CH.indexOf(cur), fwd = CH.indexOf(c) > a, still = matchMedia('(prefers-reduced-motion:reduce)').matches, w = m.offsetWidth >> 1, h = m.offsetHeight >> 1, two = land(), sp = two ? w >> 1 : 8, pw = w - sp - 9;
    const swap = () => { document.querySelectorAll('.modal.on').forEach(q => q.classList.remove('on')); swapT = 1; try { c.open(); } catch (e) { console.error(e); } look(); swapT = 0; };
    sfx('paper'); if (still) { swap(); return; } turning = 1; const lf = document.createElement('canvas'); lf.id = 'bkLeaf'; lf.width = pw; lf.height = h; lf.style.cssText = `left:${m.offsetLeft + sp * 2}px;top:${m.offsetTop - 2}px;width:${pw * 2}px;height:${h * 2}px;z-index:${(+getComputedStyle(m).zIndex || 9) + 1}`; m.parentElement.appendChild(lf);
    const draw = k => { const x = lf.getContext('2d'); x.clearRect(0, 0, pw, h); x.drawImage(U.leaf(pw, h, k), 0, 0); }, Kf = fwd ? [.06, .16, .26, .35, .43, .49] : [.49, .43, .35, .26, .16, .06]; let i = 0; draw(Kf[0]); if (fwd) { swap(); const n = $('#' + c.m); if (n && n.parentElement !== lf.parentElement) { n.parentElement.appendChild(lf); } }
    const t = setInterval(() => { if (++i >= Kf.length) { clearInterval(t); if (!fwd) swap(); lf.remove(); turning = 0; return; } draw(Kf[i]); }, 42); }
  let swapT = 0;
  /* which chapter is open? The windows open and close by their own code all over the game: this only watches */
  function look() { if (typeof GAME !== 'undefined' && GAME.on) { if (cur) { T.classList.remove('on'); cur = null; } return; }
    let c = null; for (const q of CH) { const m = $('#' + q.m); if (m && m.classList.contains('on')) c = q; if (m) m.classList.toggle('bk', !!(m && m.classList.contains('on'))); }
    ph.classList.toggle('bkOpen', !!c);   // the buttons on the world step aside for the book
    if (c === cur) { if (c && bar) { const m = $('#' + c.m); rect(m); paint(m); } return; } const was = cur; cur = c; if (!c) { T.classList.remove('on'); return; }
    const m = $('#' + c.m); rect(m); m.dataset.bk = ''; paint(m); tabs(c, m); T.classList.add('on'); bar = m; { const t = T.querySelector('.on img.ic'); if (t && window.icAnim && !calm.matches) icAnim(t); } if (!was && !swapT) { m.classList.add('bkIn'); T.classList.add('in'); setTimeout(() => { m.classList.remove('bkIn'); T.classList.remove('in'); }, 420); } else T.classList.remove('in'); if (ro) { ro.disconnect(); ro.observe(m); } }
  const ro = new ResizeObserver(() => { if (cur) { const m = $('#' + cur.m); rect(m); const k = m.dataset.bk; paint(m); if (k !== m.dataset.bk) tabs(cur, m); } });
  new MutationObserver(look).observe(ph, {subtree: true, attributes: true, attributeFilter: ['class']}); addEventListener('resize', () => setTimeout(() => { if (cur) { const m = $('#' + cur.m); rect(m); m.dataset.bk = ''; paint(m); tabs(cur, m); } }, 150));
  /* ---------- ON THE WORLD ---------- */
  /* the pictures move when you press them (the home screen has its own: uihome.js) */
  ph.addEventListener('pointerdown', e => { const b = e.target.closest('button,.btn,.tbtn,.gbtn'); if (b && window.icAnim && !calm.matches && !b.closest('#homeHud') && b.querySelector('img.ic')) icAnim(b.querySelector('.hi img.ic') || b); }, true);
  const HUDI = {menuBtn: 'menu', chatBtn: 'chat', pqBtn: 'quest', mapBtn: 'forestmap', townDecor: 'hammer', townMafia: 'mafia', fishBookBtn: 'book', fishStopBtn: 'cross'}, dress = (b, n) => { if (!b || b.querySelector('.hi')) return; const s = document.createElement('span'); s.className = 'hi'; s.appendChild(icon(n)); b.appendChild(s); };
  const hud = () => { for (const k in HUDI) dress($('#' + k), HUDI[k]); for (const [q, n] of [['coll', 'backpack'], ['map', 'map'], ['shop', 'shop'], ['daily', 'gift'], ['deco', 'hammer']]) document.querySelectorAll('#townHud .tbtn.' + q).forEach(b => dress(b, n)); }; hud(); setInterval(hud, 700);
  const disc = (n, fn) => { const c = cv(n, n), x = c.getContext('2d'), m = (n - 1) / 2; for (let y = 0; y < n; y++) for (let i = 0; i < n; i++) { const k = fn(Math.hypot(i - m, y - m), n / 2, i - m, y - m); if (k) { x.fillStyle = k; x.fillRect(i, y, 1, 1); } } return c; };
  const round = (n, face, hi, lo, lip) => disc(n, (d, r, dx, dy) => d > r ? null : d > r - 1.1 ? N[8] : d > r - 2.2 ? K : Math.hypot(dx, dy + lip) > r - 2.4 ? lo : Math.hypot(dx, dy - 1) > r - 3 + (dy > 0 ? 9 : 0) ? hi : face);
  joyArt = function () { const base = disc(65, (d, r, dx, dy) => d > r ? null : d > r - 1.1 ? N[8] : d > r - 2.2 ? K : d > r - 4 ? (dy < -4 ? N[3] : N[5]) : d > r - 5 ? N[1] : (d < 17 ? N[2] : N[3])), x = base.getContext('2d'), A = (cx, cy, ux, uy) => { for (let k = 0; k < 5; k++) for (let w = -k; w <= k; w++) { x.fillStyle = k === 4 ? N[4] : N[6]; x.fillRect(cx + (uy ? w : ux * -k), cy + (ux ? w : uy * -k), 1, 1); } }; A(32, 7, 0, -1); A(32, 57, 0, 1); A(7, 32, -1, 0); A(57, 32, 1, 0);
    const knob = round(30, N[7], N[8], N[5], 3); $('#joy').style.backgroundImage = `url(${U.big(base)})`; $('#joy i').style.backgroundImage = `url(${U.big(knob)})`; const pb = `url(${U.big(round(42, N[4], N[6], N[2], 3))})`; document.querySelectorAll('#punchBtn,#fishRodBtn,#pickBtn,.rndBtn,[data-pb]').forEach(b => b.style.setProperty('--pb', pb)); ph.style.setProperty('--pb', pb); };   // on the phone too: some round buttons are made later
  joyArt();
  /* the sun goes over by day, the moon by night */
  let ckT = ''; const dial = cv(25, 25); { const o = window.ukClock; window.ukClock = c => { const el = $('#hudClock'); if (!el) return o && o(c); if (!el.contains(dial)) { el.textContent = ''; el.append(dial, document.createElement('span')); ckT = ''; } if (c.text === ckT) return; ckT = c.text; el.lastChild.textContent = c.text;
      const h = c.f * 24, day = h >= 6 && h < 18, p = day ? (h - 6) / 12 : ((h + 6) % 24) / 12, dusk = Math.abs(h - 18) < 1 || Math.abs(h - 6) < 1, sky = dusk ? ['#6a4a9a', '#e8705a', '#ffb060'] : day ? ['#3a86d8', '#58a8e8', '#9ad8f8'] : ['#141a4a', '#20286a', '#2f3a88'], x = dial.getContext('2d'); x.clearRect(0, 0, 25, 25); x.drawImage(disc(25, (d, r, dx, dy) => d > r ? null : d > r - 1.1 ? N[8] : d > r - 2.2 ? K : d > r - 3.2 ? (dy < 0 ? G[1] : G[2]) : d > r - 4.2 ? K : dy > 5 ? (day ? '#4fae5a' : '#1f4a5a') : dy > 4 ? (day ? '#7fd06a' : '#2f6a70') : dy < -4 ? sky[0] : dy < 1 ? sky[1] : sky[2]), 0, 0);
      if (!day) for (const [a, b] of [[8, 9], [15, 6], [18, 11], [11, 13], [7, 14]]) R(x, '#e3e9fb', a, b, 1, 1); const X = Math.round(12 - Math.cos(p * Math.PI) * 6), Y = Math.round(14 - Math.sin(p * Math.PI) * 7); if (day) { box(x, '#ffd25e', X - 2, Y - 2, 5, 5, 1); R(x, '#fff0a8', X - 1, Y - 2, 2, 2); } else { box(x, '#e3e9fb', X - 2, Y - 2, 5, 5, 1); R(x, sky[0], X, Y - 2, 3, 3); } }; }
  { const b = $('#boardModal'); if (b) b.insertAdjacentHTML('afterbegin', '<div class="mhead"><b>LEADERBOARD</b><span class="lbMonth" id="lbMonth2"></span></div>'); const q = $('#pqQuest'); const hd = () => { const q = $('#pqQuest'); if (q && !q.querySelector('.mhead')) q.insertAdjacentHTML('afterbegin', '<div class="mhead"><b>QUESTS</b></div>'); const a = $('#lbMonth'), c = $('#lbMonth2'); if (a && c && c.textContent !== a.textContent) c.textContent = a.textContent; }; setInterval(hd, 500); }
  window.BOOK = {CH, go: k => { const c = CH.find(q => q.k === k); if (c) go(c); }, look, icon, get cur() { return cur && cur.k; }};
})();
