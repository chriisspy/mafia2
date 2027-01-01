/* ================= WHAT IS ON THE PAGES OF THE BOOK (31 Dec 2026) =================
   book.js makes the book; this lays out its chapters: Backpack, Quests, Map, Shop, Daily, Leaderboard, Social, Menu. Upright one page, sideways one wide one, in two columns.
   Looks only: what the game puts in these windows, and what its buttons do, is untouched. */
(() => {
  const U = UIART, {K, N, G, PG, cv, box, R} = U, Q = '#phone'.repeat(12), L = Q + '.land', ph = $('#phone');
  const pic = {}, P = (n, w, h, fn, fr) => { const c = cv(w, h * (fr || 1)), x = c.getContext('2d'); fn(x, w, h); pic[n] = U.big(c); };
  const lay = (n, o) => { const e = U.P[n].e; return `border:2px solid transparent;border-image:var(--u-${n}) ${e.map(v => v * 6).join(' ')} fill/${e.map(v => v * 2 + 'px').join(' ')} stretch!important;border-radius:0!important;box-shadow:none!important;background:none!important;clip-path:none!important`; };
  const edge = c => `2px 0 ${c},-2px 0 ${c},0 2px ${c},0 -2px ${c},2px 2px ${c},-2px 2px ${c},2px -2px ${c},-2px -2px ${c}`;
  /* the slot a face sits in (27 x 27), and the same for one you do not have */
  P('face', 27, 27, x => { box(x, N[1], 0, 0, 27, 27, 2); box(x, PG.L, 1, 1, 25, 25, 1); box(x, '#434c8c', 2, 2, 23, 23, 1); });
  P('faceno', 27, 27, x => { box(x, N[1], 0, 0, 27, 27, 2); box(x, '#262a58', 1, 1, 25, 25, 1); box(x, '#1d1f48', 2, 2, 23, 23, 1); });
  /* a switch */
  const sw = on => x => { box(x, K, 0, 0, 25, 13, 3); box(x, on ? '#3c9a6a' : '#1a1b40', 1, 1, 23, 11, 2); R(x, on ? '#2c6e58' : '#131431', 3, 1, 19, 1); const X = on ? 12 : 0; box(x, K, X, 0, 13, 13, 3); box(x, on ? '#ffffff' : N[6], X + 1, 1, 11, 11, 2); R(x, on ? N[7] : N[5], X + 2, 10, 9, 1); R(x, on ? N[7] : N[5], X + 3, 11, 7, 1); R(x, on ? '#3c9a6a' : N[3], X + 5, 4, 1, 4); R(x, on ? '#3c9a6a' : N[3], X + 7, 4, 1, 4); };
  P('on', 25, 13, sw(1)); P('off', 25, 13, sw(0));
  /* behind you in the backpack: a round pool of light and the stone you stand on */
  P('stage', 150, 112, x => { const D = (r, c, d) => { x.fillStyle = c; for (let y = -r; y <= r; y++) for (let i = -r; i <= r; i++) { const q = Math.hypot(i, y); if (q <= r - .3 && (!d || q < r - 3 || (i + y) & 1)) x.fillRect(75 + i, 54 + y, 1, 1); } };
    D(56, '#2f3570', 1); D(44, '#383f80', 1); D(32, '#444c92', 1); const E = (cy, rx, ry, c) => { x.fillStyle = c; for (let y = -ry; y <= ry; y++) { const w = Math.round(rx * Math.sqrt(1 - y * y / (ry * ry + .5))); x.fillRect(75 - w, cy + y, w * 2, 1); } };
    E(105, 40, 6, K); E(104, 39, 6, N[3]); E(100, 40, 7, K); E(99, 39, 6, N[5]); E(99, 36, 5, N[4]); E(100, 24, 3, N[3]); for (const [a, b] of [[40, 101], [52, 104], [96, 104], [108, 101], [74, 105]]) R(x, N[2], a, b, 1, 3);
    for (const [a, b, s] of [[16, 20, 1], [128, 14, 1], [22, 70, 0], [134, 62, 0], [8, 44, 0], [142, 36, 0], [30, 8, 0], [112, 6, 0]]) { R(x, s ? N[8] : N[6], a, b, 1, 1); if (s) { R(x, N[6], a - 1, b, 1, 1); R(x, N[6], a + 1, b, 1, 1); R(x, N[6], a, b - 1, 1, 1); R(x, N[6], a, b + 1, 1, 1); } } });
  /* a full bar: lit on top */
  P('fill', 4, 4, x => { R(x, '#a8ecb0', 0, 0, 4, 1); R(x, '#5fc46f', 0, 1, 4, 2); R(x, '#3c9a6a', 0, 3, 4, 1); }); P('fillb', 4, 4, x => { R(x, '#c4f6ff', 0, 0, 4, 1); R(x, '#46d8f2', 0, 1, 4, 2); R(x, '#2a9ac8', 0, 3, 4, 1); });
  P('tick', 11, 11, x => { box(x, K, 0, 0, 11, 11, 2); box(x, '#3c9a6a', 1, 1, 9, 9, 1); R(x, '#5fc46f', 2, 1, 7, 1); for (const [a, b] of [[2, 5], [3, 6], [4, 7], [5, 6], [6, 5], [7, 4], [8, 3]]) R(x, '#fff', a, b - 1, 1, 2); });
  P('box', 11, 11, x => { box(x, K, 0, 0, 11, 11, 2); box(x, '#1a1b40', 1, 1, 9, 9, 1); });
  const BK = ['collModal', 'pqQuest', 'tmapModal', 'shopModal', 'dailyModal', 'boardModal', 'friendsModal', 'menuModal'], ALL = ':is(' + BK.map(i => '#' + i).join() + ')';
  const css = `#phone{${Object.entries(pic).map(([k, u]) => `--g-${k}:url(${u})`).join(';')}}
${Q} ${ALL}>.mhead .ukI{display:none!important}
${Q} ${ALL}>.mhead b{font-size:22px!important}
/* the little labels under a title: the one you are on is a slip of white paper */
${Q} :is(#invTabs,#shopTabs,#tmapTabs){display:flex!important;gap:4px!important;margin:0 0 10px!important;padding:0!important;border:0!important;background:none!important;box-shadow:none!important;width:auto;max-width:none!important}
${Q} :is(#invTabs,#shopTabs,#tmapTabs)>.btn{flex:1 1 auto!important;min-height:34px!important;height:36px;padding:0 8px 4px!important;font-size:16px;justify-content:center;align-items:center;display:flex;gap:6px;${lay('card-off')};color:${N[7]};text-shadow:none!important}
${Q} :is(#invTabs,#shopTabs,#tmapTabs)>.btn.sel{${lay('paper')};color:${N[2]}!important}
${Q} :is(#invTabs,#shopTabs,#tmapTabs)>.btn:active{border-width:4px 2px 0!important}
/* ---------- backpack ---------- */
${Q} #collModal>.mhead{display:flex;flex-wrap:wrap;row-gap:12px}${Q}:not(.land) #collModal #invTabs{flex:1 0 100%;order:9;margin:8px 0 0!important}${Q}:not(.land) #collModal>.mhead:after{bottom:49px}${Q}:not(.land) #collModal>.mhead{padding-bottom:2px!important;margin-bottom:8px!important}
${Q} #collModal .invWal{display:flex;align-items:center;gap:5px;font-size:14px}${Q} #invCry{display:inline-flex;align-items:center;gap:3px;line-height:1}
${Q} #collModal #invQstT{flex:0 0 44px!important}
${Q} #invMe{${lay('slot')};background:none!important;overflow:hidden;position:relative}${Q} #invMe:before{content:"";position:absolute;inset:0;background:var(--g-stage) 50% 100%/300px 224px no-repeat;image-rendering:pixelated}${Q} #invMe .ukRay{display:none}${Q} #invMe>*{position:relative}
${Q} #invName{font-size:18px}
/* ---------- owned ---------- */
${Q} .ocard img{width:69px;height:69px;image-rendering:pixelated}${Q} .ocard{padding:6px 4px 8px;color:#fff}${Q} .ocard.sel{padding-top:20px;color:#4a2418!important}${Q} .ocard.sel span{color:#4a2418}
${Q} #invOwn .small{color:${N[7]};opacity:1}${Q} #invOwn .small b{color:#fff}
/* ---------- shop: a page of a catalogue for each case ---------- */
${Q} .ccard{border:0!important;background:none!important;box-shadow:none!important;padding:0!important;margin:0 0 18px!important}
${Q} .ccard .ctop{${lay('slot')};margin:0 0 10px;padding:10px 8px}${Q} .ccard .ctop .ukRay{opacity:.34;inset:4px;width:calc(100% - 8px);height:calc(100% - 8px)}
${Q} .ccard .cinfo b{color:var(--cc);font-size:22px;line-height:1.05}${Q} .ccard .cinfo .small{color:${N[8]};opacity:1;margin-top:6px}
${Q} .cin{border:0!important;box-shadow:none!important;padding:0!important;margin-top:12px}${Q} .cin>small{color:${N[7]}!important;letter-spacing:2px}
${Q} .crow{flex-wrap:wrap;gap:4px!important;margin-top:8px}${Q} .crow .rar{flex:0 0 100%;border:0;border-left:6px solid var(--rc,#7fd06a);background:none!important;color:var(--rc,#7fd06a)!important;padding:0 0 0 8px;text-align:left;font-size:14px;text-shadow:none;letter-spacing:1px;box-shadow:none}
${Q} .rar{--rc:#7fd06a}${Q} .rar.rare{--rc:#58a8e8}${Q} .rar.epic{--rc:#c07af0}${Q} .rar.legendary{--rc:#ffd25e}${Q} .rar.mythic{--rc:#5ff0d0}
${Q} .crow img{box-sizing:border-box;width:54px;height:54px;padding:4px;border:0!important;background:var(--g-face) 0 0/54px 54px no-repeat!important;image-rendering:pixelated;object-fit:contain}${Q} .crow img.lock{background-image:var(--g-faceno)!important}${Q} .crow img.rm{padding:8px}
/* ---------- daily ---------- */
${Q} #dailyModal .kpD{${lay('card-off')};color:${N[7]};padding:7px 0 9px;animation:none}${Q} #dailyModal .kpD.now{${lay('card-on')};color:#4a2418!important;animation:ukNow 1s steps(2) infinite}${Q} #dailyModal .kpD.done{${lay('card-done')};color:#c8f0d0}${Q} #dailyModal .kpD:last-child:not(.done):not(.now){${lay('card-blue')};color:#fff}
${Q} .kpB{height:12px;border:2px solid ${K};background:#141532!important}${Q} .kpB i{background:var(--g-fill) 0 0/8px 8px repeat-x!important;box-shadow:none!important;image-rendering:pixelated}${Q} .kpT.all .kpB i{background-image:var(--g-fillb)!important}
${Q} :is(.dcard,.kpT){padding:8px 10px 11px;margin-top:8px}${Q} .kpH{color:${N[7]};letter-spacing:2px}
/* ---------- quests: what to do next is written on a slip of paper ---------- */
${Q} #pqQuest .pqqg{${lay('paper')};color:${N[1]}!important;font-size:18px;line-height:1.3;padding:12px 14px 16px;margin:0 0 12px;text-shadow:none}
${Q} #pqQuest .pqit{${lay('slot-f')};background:none!important;padding:6px 10px}${Q} #pqQuest .pqqs div,${Q} #pqQuest .pqqk{font-size:16px!important;opacity:1!important;gap:10px;color:${N[8]}}
${Q} #pqQuest .pqqs .bx{width:22px;height:22px;border:0;box-shadow:none;background:var(--g-box) 0 0/22px 22px}${Q} #pqQuest .pqqk .ic,${Q} #pqQuest .pqqs .ic{width:0;height:22px;padding-left:22px;box-sizing:border-box;background:var(--g-tick) 0 0/22px 22px no-repeat;image-rendering:pixelated;flex:none}
${Q} #pqQuest .pqqd{border-top:2px solid ${PG.l}!important;padding-top:12px;gap:9px}
/* ---------- map: pinned to the page with a white edge ---------- */
${Q} #tmapW{outline:0}${Q} #tmapIn{border:4px solid ${N[4]};box-shadow:0 0 0 2px ${K},0 6px 0 2px ${N[1]};box-sizing:border-box;margin:2px 2px 8px;width:auto!important}${Q} #tmapInfo{${lay('card')};padding:10px 12px 12px;scrollbar-width:none}${Q}:not(.land) #tmapModal:not(.pk) #tmapIn{margin-top:12px}${Q} #tmapInfo h4{color:#fff;font-size:20px}${Q} .tmI{border-top:2px solid ${PG.l}!important;padding:6px 0}
/* ---------- leaderboard ---------- */
${Q} #lbPrize{margin-bottom:10px;color:${N[8]};font-size:14px}${Q} #lbSkin{${lay('card-blue')};margin:0 0 14px;padding:8px 16px 4px 10px}${Q} #lbSkin span{color:#fff}
${Q} #lbMonth2{border:2px solid transparent;${lay('well')};color:${N[8]};font-size:14px;padding:4px 10px 6px}
/* ---------- social ---------- */
${Q} .unAt{border:2px solid transparent;${lay('well')};padding:0 10px}${Q} .unAt b{color:${N[6]}}${Q} .unAt input{border:0!important;border-image:none!important;color:#fff}
${Q} .frow{padding:6px 10px 9px;margin-top:6px}${Q} .frow img{background:#1a1b40!important;border-radius:0!important}
/* ---------- menu ---------- */
${Q} #menuModal .mrow{justify-content:flex-start;height:44px;margin-top:8px;padding:0 12px 5px 12px;font-size:18px;gap:12px}${Q} #menuModal .mrow:before{content:"";flex:none;width:32px;height:32px;background:var(--ri) 50%/32px 32px no-repeat;image-rendering:pixelated}${Q} #menuModal .mrow.red{justify-content:center}${Q} #menuModal .mrow.red:before{display:none}${Q} #menuModal .mrow b{margin-left:auto}
${Q} #menuModal .mrow b[data-sw]{width:50px;height:26px;font-size:0;opacity:1;background:var(--g-off) 0 0/50px 26px no-repeat;image-rendering:pixelated}${Q} #menuModal .mrow b[data-sw=ON]{background-image:var(--g-on)}
${Q} #menuModal .mrow:active:before{animation:upWig .3s steps(3)}@keyframes upWig{33%{transform:translateY(-4px) rotate(-8deg)}66%{transform:translateY(0) rotate(8deg)}}
${Q} #menuCode{${lay('paper')};color:${N[2]};margin-bottom:12px}
/* ================= SIDEWAYS: two columns ================= */
${L} #menuModal.on{display:grid;grid-template-columns:1fr 1fr;column-gap:24px;align-content:start}${L} #menuModal :is(.mhead,#menuCode,#menuVer){grid-column:1/-1}
${L} #collModal>.mhead{gap:12px}${L} #collModal #invTabs{flex:0 1 300px!important;margin:0 auto!important}${L} #collModal.invBagOn #invBag{grid-template-columns:1fr 1fr!important;gap:24px!important}
${Q} #collModal #invQstT .ic{width:32px;height:32px;margin:0;display:block}
${L} .ccard .ctop{padding:0 8px;margin-bottom:6px;height:120px;box-sizing:border-box}${L} .ccard .ctop canvas:not(.ukRay){height:112px!important;width:128px!important}${L} #invGrid{grid-template-columns:repeat(5,minmax(0,1fr))!important;gap:6px!important}
${L} #invOwn .ogrid{grid-template-columns:repeat(6,1fr)!important}
${L} #shopModal .ccard{display:grid;grid-template-columns:1fr 1fr;column-gap:24px;grid-auto-rows:min-content;margin-bottom:26px!important}${L} #shopModal .ccard .cin{grid-column:2;grid-row:1/5;margin:0}${L} #shopModal .ccard>:not(.cin){grid-column:1}
${L} #dailyModal.on{display:grid;grid-template-columns:1fr 1fr;column-gap:24px;align-content:start;align-items:start;grid-template-rows:repeat(4,max-content)}${L} #dailyModal>.mhead{grid-column:1/-1}${L} #dailyModal>:is(#kpCal,.dcard){grid-column:1}${L} #dailyModal>.kpH{grid-column:2;grid-row:2;margin-top:0}${L} #dailyModal>#kpTasks{grid-column:2;grid-row:3/9;margin-top:-58px}${L} #dailyModal #kpCal{grid-row:2}${L} #dailyModal #dcCoins{grid-row:3}${L} #dailyModal #dcSpin{grid-row:4}
${L} #pqQuest.on{display:grid;grid-template-columns:1fr 1fr;column-gap:24px;align-content:start;align-items:start}${L} #pqQuest>*{grid-column:1}${L} #pqQuest>.mhead{grid-column:1/-1}${L} #pqQuest>.pqqd{grid-column:2;grid-row:2/9;border:0!important;padding:0}
${L} #tmapModal.on.on{display:grid;grid-template-columns:1fr 1fr!important;grid-template-rows:auto auto minmax(0,1fr)!important;column-gap:24px}${L} #tmapModal>.mhead{grid-column:1/-1!important}${L} #tmapModal #tmapTabs{grid-column:2!important;grid-row:2;flex-wrap:wrap}${L} #tmapModal #tmapIn{grid-column:1;grid-row:2/4;justify-self:center}${L} #tmapModal #tmapInfo{grid-column:2;grid-row:3}${L} #tmapModal:not(.long) #tmapCv{height:calc(100cqh - 172px)}
${L} #boardModal.on{display:grid;grid-template-columns:1fr 1fr;grid-template-rows:auto auto auto 1fr;column-gap:24px;justify-items:center}${L} #boardModal>.mhead{grid-column:1/-1;justify-self:stretch}${L} #boardModal>:is(#lbPrize,#lbSkin,#lbLast){grid-column:1}${L} #boardModal>#lbScroll{grid-column:2;grid-row:2/5;max-width:none;height:100%}
${L} #friendsModal.on{display:grid;grid-template-columns:1fr 1fr;column-gap:24px;align-content:start;align-items:start}${L} #friendsModal>*{grid-column:1}${L} #friendsModal>.mhead{grid-column:1/-1}${L} #friendsModal>:is(#frReq,#frList,#frDev){grid-column:2}
`;
  const st = document.createElement('style'); st.id = 'uipages'; st.textContent = css; document.head.appendChild(st);
  { const b = $('#collModal .mhead b'); if (b && b.textContent === 'COLLECTION') b.textContent = 'BACKPACK'; }
  { const b = $('#invQstT'); if (b && window.ICO2) { b.innerHTML = ic('quest', 3, 'solo'); } }   // the third tab: quest things
  /* the menu's rows: a picture each, and the two that go on and off are switches */
  const RI = {menuBoard: 'trophy', menuPeople: 'friends', menuMus: 'music', menuSnd: 'sound', menuFriends: 'friends', menuHow: 'book', menuCam: 'camera', menuNew: 'star', wnMenu: 'star'}, got = {};
  const uri = n => { if (got[n]) return got[n]; const e = BOOK.icon(n); if (e.tagName === 'CANVAS') return got[n] = e.toDataURL(); const i = e.tagName === 'IMG' ? e : e.querySelector && e.querySelector('img'); return i ? i.src : ''; };
  const rows = () => { document.querySelectorAll('#menuModal .mrow').forEach(b => { const t = b.textContent, n = RI[b.id] || (/camera/i.test(t) ? 'camera' : /new/i.test(t) ? 'star' : ''); if (n && !b.style.getPropertyValue('--ri')) { const u = uri(n); if (u) b.style.setProperty('--ri', `url(${u})`); } const s = b.querySelector('b'); if (s && (s.textContent === 'ON' || s.textContent === 'OFF')) s.dataset.sw = s.textContent; }); };
  { const mp = menuPaint; menuPaint = function () { const r = mp.apply(this, arguments); rows(); return r; }; }
  window.UIPAGES = {uri, pic};
})();
