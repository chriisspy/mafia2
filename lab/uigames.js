/* THE NEW LOOK (31 Dec 2026), uigames: see mafia2-art/ui2/BRIEF.md and book.js, which it follows.
   The games, the shops and the prizes: wheel, coin flip, slots, blackjack, knives, duel, clicker, the case film, Tavern, Blacksmith, pickaxes, camp stall, elevator, Joe, the fish book, the market, the coin shop, What's New, the ship yards.
   Looks and small movements only: every id, class and handler belongs to the file that made the window. */
(() => {
  const U = UIART, {K, N, G, PG, cv, box, R, grid} = U, ph = $('#phone'), Z = '#phone'.repeat(14);
  const lay = n => { const e = U.P[n].e; return `border-image:var(--u-${n}) ${e.map(v => v * 6).join(' ')} fill/${e.map(v => v * 2 + 'px').join(' ')} stretch!important;border-radius:0!important;box-shadow:none!important;background:none!important;clip-path:none!important;image-rendering:pixelated`; };
  const src = n => `border-image-source:var(--u-${n})!important`;
  const edge = (c, d = 2) => `${d}px 0 ${c},-${d}px 0 ${c},0 ${d}px ${c},0 -${d}px ${c},${d}px ${d}px ${c},-${d}px ${d}px ${c},${d}px -${d}px ${c},-${d}px -${d}px ${c}`;
  /* windows with a title bar and a page / the ones that fill the screen with their own picture */
  const PAGES = ['wheelModal', 'duelModal', 'pcModal', 'bjAskModal', 'beerModal', 'smithModal', 'campModal', 'liftModal', 'itemModal', 'baitModal', 'fishModal', 'joeModal', 'fishBookModal', 'wnModal', 'coinPop', 'krShop', 'nvModal', 'swPick', 'smShop', 'mkRef', 'dlvModal'],
    ART = ['flipModal', 'bjModal', 'slotModal', 'knifeModal', 'mkModal', 'clk', 'buyModal'], FX = ['winFx', 'buyFx', 'caseFx'], ALL = [...PAGES, ...ART, ...FX], is = a => ':is(' + a.map(i => '#' + i).join() + ')';
  const P_ = Z + ' ' + is(PAGES), A_ = Z + ' ' + is(ART), M_ = Z + ' ' + is([...PAGES, ...ART]);

  /* one close cross for every window in the game */
  const XB = Z + ' :is(.mhead .btn[id$=X],' + ART.map(i => '#' + i + ' .btn[id$=X]').join() + ',#beerNo,#dlvX,#wnX,#chatX,#invPickX):not(.bk>.mhead .btn)';
  /* ---------- the pieces only these windows need ---------- */
  const X7 = (x, X0, Y0) => { for (let i = 0; i < 7; i++) for (const X of [X0 + i, X0 + 6 - i]) { R(x, K, X - 1, Y0 + i, 3, 1); R(x, K, X, Y0 + i - 1, 1, 3); } for (let i = 0; i < 7; i++) for (const X of [X0 + i, X0 + 6 - i]) R(x, '#fff', X, Y0 + i, 1, 1); };
  for (const d of [0, 1]) for (const w of [0, 1]) U.piece('gx' + (w ? 'w' : '') + (d ? '-d' : ''), 21 + 2 * w, 21 + 2 * w, [1, 1, 1, 1], x => { if (w) { box(x, N[8], 0, 0, 23, 23, 3); x.translate(1, 1); } box(x, K, 0, 0, 21, 21, 2); box(x, N[1], 1, 1, 19, 19, 1); const y = d ? 2 : 0; if (d) R(x, K, 1, 1, 19, 1);
    box(x, N[3], 1, 1 + y, 19, 17 - (d ? 0 : 0), 1); box(x, d ? N[4] : N[7], 1, 1 + y, 19, 16, 1); R(x, N[5], 2, 3 + y, 17, 13); R(x, N[5], 1, 3 + y, 19, 12); if (!d) R(x, N[8], 3, 2, 15, 1); X7(x, 7, 6 + y); });
  /* a control board laid over a game's own picture: the cover, a page, a little gold tip on each corner */
  U.piece('gp', 25, 25, [9, 9, 9, 9], (x, w, h) => { box(x, K, 0, 0, w, h, 3); box(x, N[4], 1, 1, w - 2, h - 2, 2); R(x, N[6], 3, 1, w - 6, 1); R(x, N[2], 3, h - 2, w - 6, 1); R(x, K, 4, 4, w - 8, h - 8); R(x, PG.a, 5, 5, w - 10, h - 10); R(x, PG.hi, 5, 5, w - 10, 1); R(x, PG.b, 5, h - 6, w - 10, 1);
    const g = ['.KKKKKK', 'KhhhhgK', 'KhGGgK.', 'KhGgK..', 'KhgK...', 'KgK....', 'KK.....'], p = {K, h: G[0], G: G[1], g: G[2]}; for (const a of [0, 1]) for (const b of [0, 1]) grid(x, g, p, a ? w - 7 : 0, b ? h - 7 : 0, a, b); });
  /* the frame round a prize or a scene: dark, gold, dark; nothing inside */
  U.piece('gf', 17, 17, [6, 6, 6, 6], (x, w, h) => { box(x, K, 0, 0, w, h, 2); box(x, G[2], 1, 1, w - 2, h - 2, 1); R(x, G[0], 2, 1, w - 4, 1); R(x, G[1], 1, 2, 1, h - 4); R(x, G[1], w - 2, 2, 1, h - 4); R(x, G[3], 2, h - 2, w - 4, 1); box(x, K, 2, 2, w - 4, h - 4, 1); x.clearRect(3, 3, w - 6, h - 6); });
  U.piece('gn', 17, 17, [6, 6, 6, 6], (x, w, h) => { box(x, K, 0, 0, w, h, 2); box(x, N[5], 1, 1, w - 2, h - 2, 1); R(x, N[7], 2, 1, w - 4, 1); R(x, N[4], 2, h - 2, w - 4, 1); box(x, K, 2, 2, w - 4, h - 4, 1); x.clearRect(3, 3, w - 6, h - 6); });
  /* a small tag: DEAL, VALUE, NEW */
  U.piece('gt', 11, 11, [3, 3, 4, 3], (x, w, h) => { box(x, K, 0, 0, w, h, 1); R(x, N[1], 1, h - 3, w - 2, 2); R(x, N[5], 1, 1, w - 2, h - 4); R(x, N[7], 1, 1, w - 2, 1); });
  /* the coin shop's wallpaper: coins and little stars in the page's own shade */
  U.piece('gw', 48, 48, [1, 1, 1, 1], x => { const a = N[2], b = '#25265a'; R(x, a, 0, 0, 48, 48); const c = (X, Y) => { box(x, b, X, Y, 12, 12, 3); box(x, a, X + 1, Y + 1, 10, 10, 3); box(x, b, X + 3, Y + 3, 6, 6, 2); R(x, a, X + 5, Y + 4, 2, 4); }, s = (X, Y) => { R(x, b, X + 2, Y, 1, 5); R(x, b, X, Y + 2, 5, 1); }; c(6, 6); c(30, 30); s(33, 10); s(9, 34); R(x, b, 24, 2, 1, 1); R(x, b, 2, 24, 1, 1); R(x, b, 26, 24, 1, 1); });
  /* the empty slot again: uiart's has a gap at the middle of its left line, which stretches into a line that is not there */
  U.piece('g0', 13, 13, [4, 4, 4, 4], (x, w, h) => { box(x, PG.l, 0, 0, w, h, 2); box(x, '#22254f', 1, 1, w - 2, h - 2, 1); });
  const OWN = ['g0', 'gx', 'gx-d', 'gxw', 'gxw-d', 'gp', 'gf', 'gn', 'gt', 'gw'];

  const css = `
/* ---------- the way out: navy, because the one red thing in a window is what you came to press ---------- */
${XB}{flex:none!important;width:42px!important;height:42px!important;min-width:0!important;min-height:0!important;padding:0!important;margin:0;border:0!important;border-image:none!important;box-shadow:none!important;clip-path:none!important;background:var(--u-gx) 0 0/42px 42px no-repeat!important;image-rendering:pixelated;transform:none!important}
${XB}:active{background-image:var(--u-gx-d)!important}${XB}>*{display:none!important}
${A_} .btn[id$=X]{width:46px!important;height:46px!important;background-image:var(--u-gxw)!important;background-size:46px 46px!important}${A_} .btn[id$=X]:active{background-image:var(--u-gxw-d)!important}

/* ---------- where a window stands: upright in the middle, as tall as what is in it; a game's own room fills the screen ---------- */
${Z}:not(.land) ${is(PAGES.filter(i => i !== 'wnModal' && i !== 'dlvModal'))}{left:0!important;right:0!important;top:0!important;bottom:0!important;margin:auto!important;width:358px;max-width:calc(100% - 28px);box-sizing:border-box;height:fit-content!important;max-height:calc(100% - 28px - env(safe-area-inset-top) - env(safe-area-inset-bottom))!important;transform:none!important}
${Z} :is(#flipModal,#bjModal,#slotModal,#knifeModal,#mkModal){bottom:0!important;max-height:none!important}${Z} #coinPop{animation:none}

/* ---------- a page's title bar ---------- */
${P_}>.mhead{gap:8px;min-height:42px;padding:8px 8px 14px 12px!important;align-items:center}${P_}>.mhead b{white-space:nowrap;color:#fff!important}
${P_}>.mhead .wal{border:2px solid transparent;${lay('well')};color:#fff;padding:0 8px 2px 6px;margin:0;font-size:15px;gap:5px;opacity:1;min-height:36px;box-sizing:border-box;display:inline-flex;align-items:center}
${P_}>.mhead.two{padding-bottom:16px!important}

/* ---------- over a game's own picture: plates with a white line round them, no ruled line ---------- */
${Z} :is(#flipModal,#bjModal,#slotModal,#knifeModal)>.mhead:after{display:none!important}
${Z} :is(#flipModal,#bjModal,#slotModal,#knifeModal)>.mhead{margin:0!important;background:none!important;gap:8px;align-items:center;padding:calc(10px + env(safe-area-inset-top)) 10px 8px!important}
${Z} :is(#flipModal,#bjModal,#slotModal,#knifeModal)>.mhead b,${A_} .wal:has(.coinN){flex:0 1 auto!important;border:2px solid transparent;${lay('hud')};color:#fff!important;text-shadow:0 2px 0 ${K}!important;font-size:18px;line-height:1;min-height:42px;box-sizing:border-box;padding:0 12px 3px!important;display:inline-flex;align-items:center;letter-spacing:1px;white-space:nowrap}
${Z} :is(#flipModal,#bjModal,#slotModal,#knifeModal)>.mhead b{margin-right:auto}${A_} .wal:has(.coinN){letter-spacing:0;gap:6px;padding:0 12px 2px 10px!important}
${Z}.land :is(#flipModal,#bjModal,#slotModal,#knifeModal)>.mhead{padding:8px calc(10px + var(--sr)) 6px calc(10px + var(--sl))!important}${Z}.land :is(#flipModal,#bjModal,#slotModal)>.mhead b{visibility:hidden}

/* ---------- what you put up: one row of keys, the picked one gold, your own number in a well ---------- */
${M_} .stakes{gap:4px!important;margin:0 0 8px!important}${Z}.land #bjModal.done #bjStakes{margin:0!important}
${M_} .stakes button{flex:1 1 0!important;min-width:0!important;min-height:40px!important;height:40px;border:2px solid transparent!important;${lay('b-navy')};color:#fff!important;text-shadow:0 2px 0 ${N[1]}!important;font-size:15px!important;padding:0 0 5px!important;transition:none;opacity:1!important}
${M_} .stakes button.sel{${src('b-gold')};color:#4a2418!important;text-shadow:0 2px 0 #fff0a8!important}
${M_} .stakes button:disabled:not(.sel){${src('b-off')};color:#a3a9c8!important;text-shadow:none!important}
${M_} .stakes button:active:not(:disabled){${src('b-navy-d')};border-image-slice:42 30 30 30 fill!important;border-image-width:14px 10px 10px!important;padding:4px 0 1px!important}${M_} .stakes button.sel:active:not(:disabled){${src('b-gold-d')}}
${M_} .stakes input{flex:1.15 1 0!important;min-width:0!important;width:0;height:40px;min-height:40px!important;box-sizing:border-box;border:2px solid transparent!important;${lay('well')};color:#ffd25e!important;font-size:15px!important;text-align:center;padding:0 4px 2px!important}${M_} .stakes input::placeholder{color:${N[6]}}
${M_} .stakes input.sel{color:#ffd25e;outline:2px solid #ffd25e;outline-offset:-4px}

/* ---------- the big key of a window ---------- */
#phone .btn.wide{display:flex;width:100%}   /* low on purpose: a game hides its own keys (blackjack while a hand is played) */
${M_} .btn.wide{align-items:center;justify-content:center;gap:6px;box-sizing:border-box;min-height:48px;padding:0 8px 6px!important;font-size:18px;line-height:1.1}
${Z} :is(#bjDeal,#mkBuy,#flipGo,#wheelSpin).btn:not(:disabled){${src('b-red')};color:#fff!important;text-shadow:0 2px 0 #7c2244!important}${Z} :is(#bjDeal,#mkBuy,#flipGo,#wheelSpin).btn:active:not(:disabled){${src('b-red-d')}}

/* ---------- the crystal shop, in the book's own colours ---------- */
${Z} .cxW{border:2px solid transparent;${lay('well')};padding:4px 10px 6px}${Z} .cxW small{color:${N[7]}}
${Z} .cxHow{border:2px solid transparent;${lay('card')};padding:6px 8px 10px}${Z} .cxHowR small{color:${N[7]}}
${Z} #shopModal .cxCats{background:${PG.a};box-shadow:none;top:58px;margin:0 0 6px;padding:4px 0 6px}
${Z} .cxC{border:2px solid transparent;${lay('card')};padding:4px 4px 8px}${Z} .cxC.on{${src('card-on')}}
${Z} .cxC.on .cxN{color:#4a2418}${Z} .cxC .cxD{color:${N[7]}}${Z} .cxC.on .cxD{color:#8a4a20}
${Z} .cxPic{${lay('slot')}}${Z} .cxTg{${lay('gt')};color:#fff;padding:2px 6px 5px;left:0;top:0}${Z} .cxC.on .cxTg{${src('card-on')};border-image-slice:24 24 30 24 fill!important;border-image-width:8px 8px 10px!important;color:#4a2418}
${Z} .cxC .cxB:not(.eq):not(.dk):not(.poor):not(:disabled){${src('b-red')};color:#fff;text-shadow:0 2px 0 #7c2244}${Z} .cxC .cxB:not(.eq):not(.dk):not(.poor):active:not(:disabled){${src('b-red-d')}}${Z} .cxC .cxB.poor{${src('b-off')};color:#a3a9c8;text-shadow:none}
${Z} #invQst .qit.qe{${lay('g0')};min-height:104px}
${Z} #flipSides .fside :is(.ab,img){background:none!important}
/* quest things: a card you can tap, a slot for what you only have */
${Z} #invQst .qit{border:2px solid transparent;${lay('slot')};min-height:104px;padding:8px 4px 10px}${Z} #invQst .qit.btn{${lay('card')}}
/* the round button belongs to the town: never over the home page, the lobby or a round of Mafia */
#phone#phone#phone:has(>:is(#homeHud,#lobbyHud,#cabinHud,#voteHud,#talkHud,#nightHud,#dawnHud,#watchHud,#overHud,#limboHud,#ghostHud).on) :is(.rndBtn,#armSwap,#fishRodBtn,#carBtn){display:none!important}
/* papers and maps you hold up: the frame hugs what is on it, in the middle of the screen, every dot a whole number */
${Z} :is(#pqNote,#pqIsle,#smChart,#mapModal,#ksModal){border:10px solid transparent!important;${lay('win')};background:none!important;border-radius:0!important;box-shadow:none!important;box-sizing:border-box;left:0;right:0;top:0!important;bottom:0!important;margin:auto!important;width:max-content!important;height:max-content;max-width:calc(100% - 12px);max-height:calc(100% - 24px);padding:2px!important;filter:drop-shadow(0 6px 0 #0d0b1f80)}
${Z} #pqNote .pqp{width:300px;max-width:100%;box-sizing:border-box;margin:4px;border:0!important;border-radius:0!important;background:#f4e3b0;box-shadow:inset 0 0 0 2px #0d0b1f,inset 0 0 0 4px #c9a35a,inset 0 0 0 6px #fff0c8;padding:20px 16px 18px}
${Z} #pqIsle canvas{display:block;width:222px;height:210px;margin:12px}${Z} #smChart canvas{width:336px;max-width:none;height:224px;margin:0}${Z} #mapModal canvas{width:288px;height:216px;margin:4px}
${Z} #ksRow{padding:8px;gap:8px}${Z} .ksB{border:2px solid transparent!important;${lay('card')};background:none!important;border-radius:0!important;box-shadow:none!important;padding:10px 10px 14px}
/* the town's little messages wait behind a prize */
#phone:has(>:is(#winFx,#buyFx,#caseFx).on) #townToast{visibility:hidden!important}
/* the Postman's map, upright: a window as tall as its map, not a whole empty screen */
${Z}:not(.land) #dlvModal{left:0!important;right:0!important;top:0!important;bottom:0!important;margin:auto!important;width:378px;max-width:calc(100% - 12px);box-sizing:border-box;height:max-content!important;max-height:calc(100% - 28px - env(safe-area-inset-top) - env(safe-area-inset-bottom))!important;background:none!important;border:10px solid transparent!important;${lay('win')};padding:6px 6px 8px!important;filter:drop-shadow(0 6px 0 #0d0b1f80)}${Z}:not(.land) #dlvModal #dlvScroll{flex:0 1 auto}
/* the little window over the backpack (how many to drop, what a thing is, which outfit), and the line that says what to do next: navy, square dots */
${Z} :is(#invPop,#invPick) .invCard{border:10px solid transparent!important;${lay('win')};background:none!important;border-radius:0!important;box-shadow:none!important;padding:6px 8px 8px}${Z} :is(#invPop,#invPick){border-radius:0;background:#0d0b1fb8}
${Z} #pqTop{border:2px solid transparent;${lay('well')};background:none;border-radius:0;padding:2px 10px 5px 8px}
/* a window is open: the chat waits behind it (it lay over the title and the cross) */
#phone#phone#phone:has(.modal.on) #chatBox{display:none!important}
/* the leaderboard on a narrow phone: the last clock was cut in half */
@media (max-width:389px){${Z}:not(.land) #boardModal .lbCats{gap:4px;font-size:11px;letter-spacing:0;margin-left:-8px;margin-right:-6px}${Z}:not(.land) #boardModal .lbCats :is(img,canvas,svg){margin-right:1px}}
${Z} #shopTabs .cxTI canvas,${Z} #shopTabs .cxTI img{margin-top:0!important;margin-bottom:0!important;max-height:28px;width:auto}${Z} #shopTabs .cxTI{position:relative;top:2px}
/* sideways: the outfits window stays under the page's title, its cross with it; only the outfits scroll */
${Z}.land :is(#invPop,#invPick){padding:58px 10px 8px}${Z}.land #invPick .invCard{display:flex;flex-direction:column;max-height:100%;width:min(460px,100%);overflow:hidden}${Z}.land #invPick .ih{flex:none}${Z}.land #invPick .ogrid{flex:1 1 auto;min-height:0;max-height:none;grid-template-columns:repeat(4,minmax(0,1fr))}
/* sideways: the frame round the map ends where the map ends */
${Z}.land #tmapModal #tmapIn{align-self:start;height:max-content;max-height:100%}
/* the ship's yard on a narrow phone: three prices on one line */
@media (max-width:389px){${Z}:not(.land) #krShop .jrod>.btn{min-width:70px}${Z}:not(.land) #krShop .jrod{gap:7px}}
${Z}.land #krShop .jrod>.btn{min-width:70px}${Z}.land #krShop .jrod{gap:7px}
${Z}.land #bjWord{display:flex;flex-direction:row;justify-content:center;align-items:center;gap:20px}${Z}.land #bjWord>*{flex:0 0 auto!important;width:auto!important;margin:0!important}
/* the decorating drawer (decor.js): what you can put down, and the thing in your hand */
${Z}#phone #decorBar{border:10px solid transparent!important;${lay('win')};background:none!important;border-radius:0!important;box-shadow:none!important;padding:0 2px 2px;color:#fff}
${Z} #decorTray{gap:6px;padding:0 0 4px}${Z} #decorTray .dit{box-sizing:border-box;width:70px;height:84px;border:2px solid transparent!important;${lay('slot')};background:none!important;border-radius:0!important;padding:4px 0 8px;gap:2px;font-size:14px;color:#fff;box-shadow:none!important}
${Z} #decorTray .dit:active{transform:translateY(2px)}${Z} #decorTray .dit.mk{${lay('card')}}${Z} #decorTray .dit .pic{flex:1;height:auto;align-items:center}${Z} #decorTray .dit img.d{max-height:48px;max-width:60px;object-fit:contain}${Z} #decorTray .dit em{color:${N[8]};line-height:16px;gap:3px}${Z} #decorTray .dit em img,${Z} #dpName small img{width:20px;height:20px}${Z} #decorTray .dit em.poor,${Z} #dpName small.poor{color:#ff9a8f}
${Z} #decorPick>.row{align-items:center;margin-top:6px!important}${Z} #decorPick .wal{border:2px solid transparent;${lay('well')};color:#fff;padding:0 10px 2px 6px;gap:5px;min-height:36px;box-sizing:border-box;display:inline-flex;align-items:center;font-size:16px}${Z} #decorDone.btn{min-width:120px;min-height:44px;font-size:17px;${lay('b-red')};color:#fff;justify-content:center}
${Z}.land #propModal{row-gap:6px!important;padding-bottom:4px!important}${Z}:not(.land) #propModal{height:max-content!important;max-height:100%;margin:auto 0!important;box-sizing:border-box}${Z} #decorPlace :is(#decorNo,#decorYes)>*{filter:grayscale(1) brightness(2.3)}${Z} #decorPlace{gap:6px;padding:0 0 0 4px}${Z} #dpPic{max-height:48px;max-width:56px;object-fit:contain}${Z} #dpName{color:#fff}${Z} #dpName small{opacity:1;color:${N[8]}}${Z} #decorPlace .dpb.btn{width:44px;height:44px;min-width:0;padding:0 0 6px;${lay('b-navy')}}${Z} #decorPlace #decorYes.btn{${lay('b-red')}}${Z} #decorPlace .dpb.btn:disabled{${lay('b-off')}}
/* sending coins */
${Z} #giftModal .stakes{display:flex;gap:4px;margin:0 0 8px}${Z} #giftModal .stakes button{flex:1 1 0;min-width:0;height:40px;border:2px solid transparent;${lay('b-navy')};color:#fff;font-size:15px;padding:0 0 5px}${Z} #giftModal .stakes button.sel{${src('b-gold')};color:#4a2418;text-shadow:0 2px 0 #fff0a8}
${Z} #giftModal .stakes input{flex:1.15 1 0;min-width:0;width:0;height:40px;min-height:0;box-sizing:border-box;border:2px solid transparent;${lay('well')};color:#ffd25e;font-size:15px;text-align:center;padding:0 4px 2px;margin:0}${Z} #giftModal #gfMsg:empty{display:none}

/* ---------- Town Wheel ---------- */
${Z} #wheelModal #wheelWin{background:#0d0b1ff0}
${Z} #wheelOdds .whP{position:relative;box-sizing:border-box;border:2px solid transparent!important;${lay('slot')};padding:7px 0 13px!important;gap:4px;min-width:0;height:80px;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;overflow:visible}
${Z} #wheelOdds .whP:after{content:"";position:absolute;left:2px;right:2px;bottom:4px;height:4px;background:var(--rc)}
${Z} #wheelOdds .whP .a{height:26px}${Z} #wheelOdds .whP b{color:#fff;font-size:13px;letter-spacing:0}${Z} #wheelOdds .whP i{color:${N[7]};font-size:12px;line-height:9px}
${Z} #wheelOdds .whP.jk{${lay('card-on')};flex-direction:row;align-items:center;justify-content:center;gap:8px;padding:0 4px 4px!important;overflow:hidden}${Z} #wheelOdds .whP.jk:after,${Z} #wheelOdds .whP.jk .ukRay{display:none!important}
${Z} #wheelOdds .whP.jk small{color:#8a4a20;font-size:12px;letter-spacing:1px}${Z} #wheelOdds .whP.jk b{color:#4a2418;font-size:22px;text-shadow:0 2px 0 #fff0a8}${Z} #wheelOdds .whP.jk .a{height:auto}
${Z} #wheelOdds .whP.jk i{color:#8a4a20;position:absolute!important;right:8px;bottom:12px}
${Z}.land #wheelOdds .whP.jk{gap:4px}${Z}.land #wheelOdds .whP.jk small{letter-spacing:0}
${Z}:not(.land) #wheelStage{width:296px;margin:0 auto 6px}@media (max-height:779px){${Z}:not(.land) #wheelStage{width:222px}${Z}:not(.land) #wheelModal>.row{margin-top:4px!important}${Z}:not(.land) #wheelOdds{row-gap:4px}${Z}:not(.land) #wheelOdds .whP{height:75px}${Z}:not(.land) #wheelModal>.mhead{padding-bottom:12px!important}}
${Z} #wheelModal>.row{margin:10px 0 0!important;padding:0!important;position:static;background:none;box-shadow:none}
${Z}.land #wheelModal>.row{margin:8px 0 0!important}${Z}.land #wheelOdds{gap:6px}

/* ---------- coin flip ---------- */
${Z} #flipModal{background:${N[1]}!important}
${Z} #flipCtl{left:8px;right:8px;bottom:calc(8px + env(safe-area-inset-bottom));box-sizing:border-box;border:2px solid transparent!important;${lay('gp')};padding:16px 16px 16px!important}
${Z}.land #flipCtl{left:auto;right:calc(10px + var(--sr));width:min(330px,42%);top:50%;bottom:auto;transform:translateY(-38%)}
${Z} #flipSides{gap:8px!important;margin:0 0 8px!important;padding:0!important;border:0!important;border-image:none!important;background:none!important}
${Z} #flipSides .fside{flex:1 1 0;filter:none!important;border:2px solid transparent!important;${lay('b-navy')};min-height:52px;color:#fff!important;font-size:18px!important;padding:0 6px 7px!important;gap:8px;transform:none!important;opacity:1!important}
${Z} #flipSides .fside.sel{${src('b-gold')};color:#4a2418!important;text-shadow:0 2px 0 #fff0a8!important}${Z} #flipSides .fside:active:not(:disabled){${src('b-navy-d')};border-image-slice:42 30 30 30 fill!important;border-image-width:14px 10px 10px!important;padding:4px 6px 3px!important}${Z} #flipSides .fside.sel:active:not(:disabled){${src('b-gold-d')}}
${Z} #flipSub{color:${N[7]}!important;margin:0 2px 8px!important;min-height:20px!important;font-size:14px!important}${Z} #flipSub .fwin{color:#ffd25e!important}${Z} #flipSub .fbad{color:#ff9a8f}${Z} #flipSub:empty{display:none}
${Z} :is(#flipVs,#bjActs){padding:0!important;border:0!important;border-image:none!important;background:none!important}${Z} #flipVs{gap:8px;margin:0 0 8px}${Z} #flipVs .fvs{border:2px solid transparent;${lay('card')};color:#fff;padding:8px 6px 10px}${Z} #flipVs .fvs.me{${src('card-on')};color:#4a2418}
/* ---------- duel ---------- */
${Z} #duelMsg{font-size:14px;color:${N[7]};opacity:1;min-height:0;margin:0;padding:10px 0 14px}${Z} #duelMsg:empty{display:none}
${Z} #duelList .drow{padding:6px 6px 8px 8px;margin:0 0 6px;gap:8px}${Z} #duelList .drow img{border:2px solid transparent;${lay('slot')};width:36px;height:36px}${Z} #duelList .drow .btn{min-width:104px;min-height:40px!important}
${Z} #duelSolo{min-height:52px}${Z} #duelSolo span{line-height:1.1}${Z} #duelSolo small{opacity:1;color:${N[7]};font-size:12px}
${Z} #duelAsk #daYes img{filter:grayscale(1) brightness(1.9)}${Z} #duelAsk #daNo{${src('b-navy')};text-shadow:0 2px 0 ${N[1]}}${Z} #duelAsk #daNo:active{${src('b-navy-d')}}${Z} #duelAsk #daYes{${src('b-red')};text-shadow:0 2px 0 #7c2244}${Z} #duelAsk #daYes:active{${src('b-red-d')}}
${Z} #duelAsk{border:10px solid transparent!important;${lay('win')};padding:2px 4px;gap:8px;color:#fff}

/* ---------- blackjack, slots, knives: their own rooms, our keys ---------- */
${Z} #bjSub{color:#fff!important;opacity:1!important;text-shadow:${edge(K)}!important;font-size:14px;margin-top:8px}
${Z} #bjActs{gap:6px;margin:0 0 6px}${Z} #bjActs .btn{min-height:60px;font-size:15px;gap:2px;padding:4px 2px 9px!important}${Z} #bjActs .btn[data-a=hit]:not(:disabled){${src('b-red')};text-shadow:0 2px 0 #7c2244}${Z} #bjActs .btn[data-a=stand]:not(:disabled){${src('b-navy')};text-shadow:0 2px 0 ${N[1]}}
${Z}.land #bjActs .btn{min-height:46px;padding:0 4px 6px!important}${Z}.land #bjModal.done #bjStakes button{height:36px;min-height:36px!important}${Z}.land #bjModal.done #bjStakes input{width:auto!important}${Z}.land #bjModal.done #bjDeal{width:178px!important;white-space:nowrap}

/* ---------- Chrispy Clicker ---------- */
${Z} #clk{background:var(--u-gw) 50% 0/96px 96px ${N[2]}!important;image-rendering:pixelated;color:#fff}
${Z} #clk .clkStage{border:6px solid transparent!important;border-image:var(--u-gn) 36 /12px stretch!important;border-radius:0;box-shadow:none;overflow:visible;box-sizing:content-box;background:#142063 padding-box}
${Z} #clk .clkTop,${Z} #clk .clkStats{border:2px solid transparent;${lay('hud')};padding:6px 14px 9px;letter-spacing:1px;font-size:15px;line-height:1;text-shadow:0 2px 0 ${K};min-height:36px;box-sizing:border-box;display:flex;align-items:center;gap:8px}
${Z} #clk .clkStats{color:${N[7]}}${Z} #clk .clkStats i{color:#ffd25e;font-size:18px}${Z} #clkMsg{text-shadow:${edge(K)}}${Z} #clkSub{color:${N[7]};opacity:1}
${Z}:not(.land) #clk{padding-top:calc(12px + env(safe-area-inset-top));gap:8px}${Z}:not(.land) #clk .clkTop{align-self:flex-start;min-height:42px}
${Z}.gxClk :is(#menuBtn,#chatBtn,#pqBtn,#mapBtn,#boardBtn,#townHud,#hudClock,#lakeCoins,#joy){visibility:hidden!important}
${Z}:not(.land) #clkX{top:calc(10px + env(safe-area-inset-top))!important;right:10px}
/* ---------- a question ---------- */
${Z} :is(#pcModal,#bjAskModal){text-align:center;padding:16px 12px 10px!important}${Z} :is(#pcModal,#bjAskModal) h3{color:#fff;font-size:22px;margin:0 0 8px;text-shadow:${edge(K)},0 4px 0 ${K}}${Z} :is(#pcModal,#bjAskModal) .small{color:${N[7]};opacity:1;font-size:14px}
${Z} :is(#pcModal,#bjAskModal) .row{gap:8px;margin-top:16px}${Z} :is(#pcModal,#bjAskModal) .row .btn{flex:1 1 0;min-height:48px;font-size:18px;padding:0 6px 6px;justify-content:center}${Z} :is(#pcModal,#bjAskModal) .row .btn.red{${src('b-red')};text-shadow:0 2px 0 #7c2244}${Z} :is(#pcModal,#bjAskModal) .row .btn.red:active{${src('b-red-d')}}

/* ---------- Tavern ---------- */
${Z} #beerModal{border:10px solid transparent!important;${lay('win')};color:#fff;padding:0 12px 12px!important;width:min(358px,calc(100% - 28px));box-sizing:border-box;filter:drop-shadow(0 6px 0 #0d0b1f80)}
${Z} #beerModal .tvHead{position:relative;margin:0 -12px 12px;padding:8px 4px 14px 12px;gap:8px}${Z} #beerModal .tvHead:after{content:"";position:absolute;left:12px;right:12px;bottom:0;height:10px;background:var(--u-rule) 50% 0/42px 10px no-repeat,linear-gradient(${PG.l},${PG.l}) 0 4px/calc(50% - 25px) 2px no-repeat,linear-gradient(${PG.l},${PG.l}) 100% 4px/calc(50% - 25px) 2px no-repeat;image-rendering:pixelated}
${Z} #beerModal .tvHead b{color:#fff;font-size:22px;text-shadow:${edge(K)},0 4px 0 ${K}}${Z} #beerModal .tvWal{border:2px solid transparent;${lay('well')};color:#fff;font-size:15px;padding:4px 8px 5px 6px}
${Z} #beerModal .tvRow{gap:8px}${Z} #beerModal .tvC{border:2px solid transparent;${lay('card')};padding:10px 8px 12px;gap:4px;transform:none!important}
${Z} #beerModal .tvC .pic{width:100%;height:96px;border:2px solid transparent;${lay('slot')};box-sizing:border-box}${Z} #beerModal .tvC .pic>*{transform:scale(1.5);image-rendering:pixelated}
${Z} #beerModal .tvC b{font-size:18px;margin-top:6px;letter-spacing:0}${Z} #beerModal .tvC small{color:${N[7]};font-size:14px;min-height:34px;line-height:1.15}
${Z} #beerModal .tvC .pr{width:100%;box-sizing:border-box;justify-content:center;min-height:44px;border:2px solid transparent;${lay('b-red')};color:#fff;font-size:18px;padding:0 0 6px;text-shadow:0 2px 0 #7c2244}
${Z} #beerModal .tvC:active:not(:disabled) .pr{${src('b-red-d')};border-image-slice:42 30 30 30 fill!important;border-image-width:14px 10px 10px!important;padding:4px 0 2px}${Z} #beerModal .tvC:disabled .pr{${src('b-off')};color:#a3a9c8;text-shadow:none}${Z} #beerModal .tvC.have .pr{${src('card-done')};color:#d8ffb4;text-shadow:none}

/* ---------- headings on a page: words, then a line to the edge ---------- */
${Z} :is(#smithModal,#joeModal)>.small{display:flex;align-items:center;flex-wrap:nowrap;gap:6px;color:${N[7]};opacity:1;font-size:14px;margin:14px 0 6px!important;break-after:avoid}${Z} :is(#smithModal,#joeModal)>.mhead+.small{margin-top:2px!important}
${Z} :is(#smithModal,#joeModal)>.small:has(b):after{content:"";flex:1;height:2px;min-width:8px;background:${PG.l}}${Z} :is(#smithModal,#joeModal)>.small b{color:#fff;letter-spacing:1px}
${Z} #joeRods .jgrp{display:flex;align-items:center;gap:8px;color:${N[7]};opacity:1;font-size:14px;margin:8px 0 2px;padding:0;border:0}
/* ---------- one thing for sale on a line: its picture in a slot, its name, the price on the key ---------- */
${M_} .jrod{gap:10px;padding:6px 6px 8px 6px!important;margin:0 0 6px!important;min-height:52px;box-sizing:border-box}${M_} .jrod .jt{min-width:0;line-height:1.15}${M_} .jrod .jt b{font-size:18px;color:#fff;display:block}${M_} .jrod .small{color:${N[7]};opacity:1;font-size:14px;line-height:1.15;margin:2px 0 0}
${M_} .jrod :is(.jimg,.cic){box-sizing:content-box;border:2px solid transparent;${lay('slot')};margin:0!important;flex:none;display:flex;align-items:center;justify-content:center;overflow:hidden}${M_} .jrod>.jimg{padding:0}
${M_} .jrod .own{opacity:1;color:${N[7]};font-size:14px}
#phone .jrod>.btn{display:flex}${M_} .jrod>.btn{flex:none;min-width:88px;min-height:44px;padding:0 6px 6px;font-size:15px;gap:5px;line-height:1.05;align-items:center;justify-content:center}
${M_} .jrod.on{${src('card-on')}}${M_} .jrod.on :is(.jt b,.small,.own){color:#4a2418}
/* yours already: words, not a dead key */
${Z} #joeRods .jrod>.btn:disabled:not(.go){border-image:none!important;background:none!important;color:#8ade80;text-shadow:0 2px 0 ${N[1]};padding:0 4px;opacity:1}${Z} #joeRods .jrod.on>.btn:disabled:not(.go){color:#4a2418;text-shadow:0 2px 0 #fff0a8}
${Z}.land #smShop{width:min(660px,calc(100% - 28px - var(--sl) - var(--sr)))!important}${Z}.land :is(#krItems,#joeRods,#smItems){display:grid;grid-template-columns:1fr 1fr;gap:6px 8px;align-items:stretch}${Z}.land :is(#krItems,#joeRods,#smItems) .jrod{margin:0!important}${Z}.land :is(#joeRods .jgrp,#krItems .krGo){grid-column:1/-1}
/* ---------- Blacksmith ---------- */
${Z} #smeltPick{display:flex;align-items:center;gap:8px;margin:0 0 6px}${Z} #smeltPick .btn{width:44px;min-height:44px;padding:0 0 5px;font-size:22px}
${Z} #smeltN{flex:1;min-width:0;height:44px;margin:0;background:none!important;-webkit-appearance:none;appearance:none}${Z} #smeltN::-webkit-slider-runnable-track{height:12px;background:#141532;border:2px solid ${K};box-shadow:0 2px 0 ${PG.l}}${Z} #smeltN::-webkit-slider-thumb{-webkit-appearance:none;width:20px;height:28px;margin-top:-10px;border:2px solid ${K};border-radius:0;background:linear-gradient(#fff0a8 0 2px,#ffd25e 2px 18px,#e8a032 18px 24px)}
${Z} #smithModal .btn.wide{margin:0 0 6px!important}${Z} #smeltYes .smT{opacity:1;font-size:14px;margin-left:4px}
${Z} #smithModal .btn:empty{display:none!important}${Z}.land #smithModal{columns:2;column-gap:16px}${Z}.land #smithModal>.mhead{column-span:all}${Z}.land #smithModal>*{break-inside:avoid}
/* ---------- camp stall ---------- */
${Z} #campModal .subtabs{margin:0 0 10px;gap:6px}${Z} #campModal .subtabs .btn{min-height:44px;font-size:15px;padding:0 4px 6px}${Z} #campModal .cic{width:52px;height:52px}
${Z}.land #campRows{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);gap:8px}${Z}.land #campRows .jrod{flex-direction:column;align-items:center;text-align:center;margin:0!important;padding:8px 8px 10px!important;gap:3px}${Z}.land #campModal .subtabs{margin-bottom:8px}${Z}.land #campModal .subtabs .btn{min-height:40px!important}${Z}.land #campRows .jrod .btn{width:100%}
/* ---------- elevator ---------- */
${Z} #liftList{grid-template-columns:repeat(4,1fr);gap:4px}${Z} #liftList .btn{font-size:14px;min-height:44px;padding:0 0 6px;letter-spacing:0}${Z} #liftList .btn.wide{min-height:48px;margin-bottom:4px;font-size:18px}${Z}.land #liftList{grid-template-columns:repeat(5,1fr)}

/* ---------- YOU GOT, bait, a gift, a fish: one framed scene, the prize in the middle ---------- */
${Z} :is(#itStage,#gbStage,#cpStage,#fcStage){position:relative;box-sizing:border-box;border:6px solid transparent!important;border-image:var(--u-gf) 36 /12px stretch!important;border-radius:0!important;box-shadow:none!important;background:${N[1]} padding-box!important;overflow:hidden}
${Z} :is(#itStage,#gbStage){width:264px;height:176px;padding:0;margin:4px auto 10px;display:flex;align-items:center;justify-content:center;background:${N[2]} padding-box!important}${Z} :is(#itStage,#gbStage) .gxR{position:absolute;left:0;top:0;width:100%;height:100%;image-rendering:pixelated}${Z} :is(#itCv,#gbCv){position:relative;margin:0}
${Z} #itName{color:#fff!important;text-transform:uppercase;font-size:22px;text-shadow:${edge(K)}!important;margin:0 0 12px}${Z} :is(#itemModal,#coinPop) .row{margin:0!important}${Z} :is(#itOk,#cpOk).btn{flex:1;min-height:48px;font-size:18px;padding:0 8px 6px;justify-content:center;${src('b-red')};color:#fff;text-shadow:0 2px 0 #7c2244}
${Z} #gbHave{position:absolute;right:8px;bottom:6px;color:#fff;font-size:15px;text-shadow:${edge(K)}}${Z} #baitModal .row{margin:0!important}${Z} #gbBuy.btn{flex:1;justify-content:center;display:flex;min-height:48px;padding:0 8px 6px;font-size:18px;gap:6px}
${Z} #coinPop{text-align:center}${Z} #cpLine{color:#fff;font-size:18px}${Z} #cpAmt{color:#ffd25e;font-size:29px;text-shadow:${edge(K)};margin-bottom:12px}
${Z} #fcTag{border:2px solid transparent;${lay('gt')};border-radius:0;transform:none;right:6px;top:6px;padding:1px 6px 4px;font-size:14px;z-index:3}
${Z} #fcInfo{gap:6px;margin:0 0 10px;align-items:stretch}${Z} #fcInfo .fcC b{min-height:20px}${Z} #fcInfo .fcC{border:2px solid transparent!important;${lay('slot')};padding:8px 2px 9px;gap:6px;min-width:0}${Z} #fcInfo .fcC small{color:${N[7]};font-size:12px;letter-spacing:1px}${Z} #fcInfo .fcC b{font-size:18px}
${Z} #fishModal .row{gap:8px;margin:0!important}${Z} #fishModal .row .btn{min-height:48px;font-size:18px;padding:0 6px 6px}
/* ---------- Fisherman Joe ---------- */
${Z} #joeModal>.small:not(:has(span)){font-size:0}${Z} #joeModal>.small:not(:has(span)) b{font-size:14px}${Z} #joeModal>.small .wal{font-size:14px;color:#fff}
${Z} #joeBag{gap:4px;margin:0 0 8px;min-height:0}${Z} #joeBag .small{color:${N[7]};opacity:1;font-size:14px;padding:4px 0}${Z} #joeBag canvas{border:2px solid transparent;border-radius:0;box-sizing:content-box;${lay('slot-f')}}
${Z} #joeRods .jimg{width:64px;height:64px}${Z}.land #joeRods .jrod{align-content:center}
/* ---------- the fish book ---------- */
${Z} #fishBookModal>.small{display:none}${Z} #fishBookGrid{gap:6px}
${Z} #fishBookGrid .fcard{border:2px solid transparent!important;${lay('slot-f')};padding:8px 4px 18px!important;color:#fff!important;position:relative;font-size:14px}${Z} #fishBookGrid .fcard em{position:absolute;left:4px;right:4px;bottom:4px;margin:0;padding:0;line-height:15px;font-size:12px;background:var(--rc);color:${K};opacity:1}
${Z} #fishBookGrid .fcard.lock{${lay('g0')};color:${N[5]}!important}${Z} #fishBookGrid .fcard.lock em{background:none;color:${N[5]}}${Z} #fishBookGrid .fcard.lock canvas{opacity:1;filter:brightness(0) invert(.27) sepia(1) hue-rotate(195deg) saturate(1.6)}
${Z} #fishBookGrid .fcard.sec:not(.lock){${lay('slot')}}${Z} #fishBookGrid .fdeep{color:#fff;font-size:18px;padding:12px 2px 2px;text-shadow:${edge(K)}}

/* ---------- market ---------- */
${Z} #mkModal{background:${N[1]}!important}${Z} #mkFoot{left:8px;right:8px;bottom:calc(8px + env(safe-area-inset-bottom));box-sizing:border-box;border:2px solid transparent;${lay('gp')};padding:16px;gap:0}
${Z}.land :is(#mkModal,#dlvModal){left:0!important;right:0!important;top:0!important;bottom:0!important;width:auto!important;height:auto!important;max-height:none!important;margin:0!important;overflow:hidden!important}
${Z}.land #mkFoot{left:0;right:0;margin:0 auto;width:min(480px,70%);padding:14px 16px}${Z}.land #mkInfo{flex-direction:row;align-items:center}${Z}.land #mkInfo>*{flex:1 1 0;width:auto}${Z}.land #mkTop{left:calc(10px + var(--sl));right:calc(10px + var(--sr));top:8px!important}
${Z} #mkTop{left:10px;right:10px;top:calc(10px + env(safe-area-inset-top))!important}${Z} #mkInfo{gap:10px}${Z} .mkLine{gap:8px;min-height:24px}${Z} .mkNm{font-size:22px;color:#fff;text-shadow:${edge(K)}}
${Z} .mkDeal,${Z} .btag{border:2px solid transparent;${lay('gt')};color:#fff;font-size:14px;letter-spacing:1px;padding:1px 7px 5px;line-height:1.1;text-shadow:0 2px 0 ${N[1]}}
${Z} .mkPr{color:#fff;font-size:18px}${Z} .mkPr s{opacity:1;color:#c8f0c0;font-size:14px}${Z} .mkSold{border:2px solid transparent;${lay('card-off')};color:${N[6]};letter-spacing:2px;display:block;padding:14px 0 16px;font-size:18px}${Z} .mkOut{padding:0}
${Z} :is(#mkMsg,#mkRefMsg){color:#ff9a8f;opacity:1;font-size:14px}
${Z} #mkRef .mkReq{border:2px solid transparent;${lay('card')};color:#fff;padding:10px 12px 12px;font-size:14px;line-height:1.3}${Z} #mkRef .mkSub{color:${N[7]};opacity:1;font-size:14px}
${Z} #mkRef .mkCard{border:2px solid transparent;${lay('card')};color:#fff;padding:8px 6px 10px;gap:6px}${Z} #mkRef .mkCard .mkPic{border:2px solid transparent;${lay('slot')};padding:6px}${Z} #mkRef .mkCard .mkRow{width:100%;gap:4px}${Z} #mkRef .mkCard .btn{min-height:40px!important;height:40px;padding:0 0 5px}${Z} #mkRef .btn[data-take]{${src('b-red')};text-shadow:0 2px 0 #7c2244}${Z} #mkRef .btn[data-take]:active{${src('b-red-d')}}

/* ---------- coin shop ---------- */
${Z} #buyModal{background:var(--u-gw) 50% 0/96px 96px ${N[2]}!important;image-rendering:pixelated}${Z} #buyTw{display:none}
${Z} #buyModal .bhead{left:10px;right:10px}${Z}.land #buyModal .bhead{left:calc(10px + var(--sl));right:calc(10px + var(--sr));top:8px}
${Z} #buyPacks{gap:6px;align-items:end;max-width:420px;padding:0 8px;box-sizing:border-box}
${Z} .bpack{position:relative;border:2px solid transparent!important;${lay('gp')};animation:none!important;padding:16px 8px 14px!important;overflow:visible;opacity:1;min-width:0}${Z} .bpack.mid{${src('card-on')};border-image-slice:24 24 30 24 fill!important;border-image-width:8px 8px 10px!important;padding:30px 10px 12px!important}
${Z}.land .bpack{flex:0 0 124px!important;width:124px}${Z}.land .bpack.mid{flex:0 0 142px!important;width:142px}${Z}:not(.land) .bpack{flex:0 0 106px!important;width:106px}${Z}:not(.land) .bpack.mid{flex:0 0 122px!important;width:122px}${Z} #buyTitle .logoCv{width:282px!important}${Z} #fishBookModal .fcard canvas{width:96px!important;max-width:none!important;margin-left:calc(50% - 48px)!important}${Z} .bpack .btag{box-sizing:border-box;width:74px;left:calc(50% - 37px)!important;right:auto;transform:none!important;text-align:center;padding:1px 0 5px 1px}${Z} .bpack .bglint{display:none}${Z} .bpack .bart img{filter:drop-shadow(0 4px 0 #0d0b1f80)}${Z} .bpack .bart span{animation:none}${Z} .bpack .bart{box-sizing:content-box;border:6px solid transparent;${lay('slot')};width:72px;height:66px}${Z} .bpack .bart:has(>:only-child) span{left:12px!important;top:9px!important}${Z} .bpack.mid .bart span:nth-child(1){left:2px!important;top:17px!important}${Z} .bpack.mid .bart span:nth-child(2){left:23px!important;top:3px!important}${Z} .bpack .bart:has(>:nth-child(3)) span:nth-child(1){left:-1px!important;top:19px!important}${Z} .bpack .bart:has(>:nth-child(3)) span:nth-child(2){left:26px!important;top:19px!important}${Z} .bpack .bart:has(>:nth-child(3)) span:nth-child(3){left:12px!important;top:0!important}
${Z} .bpack b{font-size:22px;text-shadow:${edge(K)};margin-top:8px;letter-spacing:0}${Z} .bpack small{color:${N[7]};font-size:14px;letter-spacing:1px;margin-bottom:10px}
${Z} .bpack.mid b{font-size:29px;color:#fff;text-shadow:${edge(K)}}${Z} .bpack.mid small{color:#8a4a20}
${Z} .bpack .bprice{width:100%;box-sizing:border-box;min-height:44px;padding:0 0 6px;display:flex;align-items:center;justify-content:center;border:2px solid transparent!important;${lay('b-red')};color:#fff;font-size:18px;text-shadow:0 2px 0 #7c2244}
${Z} .bpack:active:not(:disabled) .bprice{${src('b-red-d')};border-image-slice:42 30 30 30 fill!important;border-image-width:14px 10px 10px!important;padding:4px 0 2px}${Z} .bpack:disabled .bprice{${src('b-off')};color:#a3a9c8;text-shadow:none}
${Z} .btag{top:-12px;letter-spacing:1px;padding:3px 10px 6px}${Z} #buyTerms{color:${N[7]};font-size:14px}
${Z} #buyBig img{filter:drop-shadow(0 6px 0 #0d0b1f)}${Z} #buyAmt{text-shadow:${edge(K, 4)},0 8px 0 ${K};color:#ffd25e;font-size:55px}${Z} #buyFx{background:#0d0b1ff2}

/* ---------- What's New ---------- */
${Z} #wnModal{border:10px solid transparent!important;${lay('win')}}${Z} #wnSignCv,${Z} .wnPin,${Z} #wnFoot::before{display:none!important}
${Z} #wnSign{height:auto;margin:0;padding:10px 60px 18px 14px}${Z} #wnSign :is(small,b){position:static;display:block;text-align:left}${Z} #wnSign small{color:${N[7]};font-size:14px;letter-spacing:1px;margin:0 0 6px;text-shadow:none;opacity:1}${Z} #wnSign b{color:#fff;font-size:18px;letter-spacing:0;text-shadow:${edge(K)},0 4px 0 ${K};white-space:nowrap}
${Z} #wnSign:after{content:"";position:absolute;left:12px;right:12px;bottom:0;height:10px;background:var(--u-rule) 50% 0/42px 10px no-repeat,linear-gradient(${PG.l},${PG.l}) 0 4px/calc(50% - 25px) 2px no-repeat,linear-gradient(${PG.l},${PG.l}) 100% 4px/calc(50% - 25px) 2px no-repeat;image-rendering:pixelated}
${Z} #wnX{right:4px!important;top:8px!important}${Z} #wnBody{padding:10px 10px 4px}
${Z} :is(.wnBan,.wnPic){position:relative;border:6px solid transparent!important;border-image:var(--u-gn) 36 /12px stretch!important;border-radius:0!important;box-shadow:none;background-clip:padding-box;background-origin:padding-box}${Z} .wnBan{padding:0;background:none;border-image-source:var(--u-gf)!important}${Z} .wnBan img{border-radius:0}
${Z} .wnNote{border:2px solid transparent;${lay('card')};padding:10px 10px 14px;margin-top:8px}${Z} .wnNote .wnPic{margin:0 0 10px}
${Z} .wnTx b{color:#fff;font-size:18px;letter-spacing:0}${Z} .wnTx p,${Z} .wnCh{color:#dfe5fa;font-size:14px;line-height:1.3}${Z} .wnCh{border-top:2px solid ${N[5]};margin-top:10px;padding-top:10px}${Z} .wnShow+.wnL .wnCh:first-child,${Z} .wnTop+.wnL .wnCh:first-child{margin-top:10px}${Z} .wnCh b{color:#fff}
${Z} :is(.wnIc,.wnShow){border:2px solid transparent;${lay('slot')}}${Z} .wnIc{box-sizing:border-box}${Z} .wnShow{padding:8px 4px}${Z} .wnShow>div{color:${N[7]}}
${Z} #wnFoot{border:0;padding:8px 10px 10px;background:none;position:relative}${Z} #wnFoot:after{content:"";position:absolute;left:10px;right:10px;top:0;height:2px;background:${PG.l}}${Z} #wnGo.btn{min-height:48px;font-size:18px!important;padding:0 8px 6px!important;${src('b-red')};color:#fff;text-shadow:0 2px 0 #7c2244}${Z} #wnGo.btn:active{${src('b-red-d')}}

/* ---------- the ship yards ---------- */
${Z} :is(#krItems,#nvParts,#smItems) .jimg{width:48px;height:48px;overflow:hidden}${Z} :is(#krItems,#nvParts,#smItems,#krHave,#nvModal) img[style*="width:38px"]:not(.jimg img){width:19px!important;height:18px!important}
${Z} #krHave{border:2px solid transparent;${lay('well')};padding:4px 8px 5px}${Z} .krLock{opacity:1!important}${Z} .krLock :is(.jt,.jimg){opacity:.5}${Z} .jrod.krLock{${src('card-off')}}${Z} #krItems .krGo{min-height:48px;font-size:18px;margin:0}
${Z} :is(#krItems,#nvParts,#smItems) .jt .small img{vertical-align:middle!important;margin-right:2px}${Z} :is(#krItems,#nvParts,#smItems) .jt .small{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
${Z} #nvPrev{border:6px solid transparent;border-image:var(--u-gn) 36 /12px stretch;border-radius:0;background-clip:padding-box;box-sizing:border-box}
${Z} #swCards{gap:6px}${Z} #swCards button{border:2px solid transparent!important;${lay('card')};color:#fff;padding:8px 6px 12px;font-size:14px}${Z} #swCards button:active{${src('card-on')};color:#4a2418}
${Z} #beltRow{border:6px solid transparent;${lay('hud')};padding:2px}${Z} #beltRow :is(button,span){border:2px solid transparent;${lay('slot-f')}}${Z} #beltRow span{${lay('g0')}}${Z} #beltRow b{text-shadow:${edge(K)}}
${Z} #dlvModal{background:${PG.a}!important;border-width:10px!important}${Z} #dlvModal .mhd b{color:#fff;font-size:22px;text-shadow:${edge(K)},0 4px 0 ${K}}${Z} #dlvTabs .btn{min-height:44px}${Z} #dlvTabs .btn.sel{filter:none;${src('b-gold')};color:#4a2418;text-shadow:0 2px 0 #fff0a8}
${Z} #dlvScroll{flex:0 1 auto;border:6px solid transparent;border-image:var(--u-gn) 36 /12px stretch;border-radius:0;background:${K} padding-box}${Z} .dlvP{border:2px solid transparent;${lay('paper')};width:36px;height:36px;padding:2px}${Z} .dlvP.me{${src('card-on')}}${Z} .dlvP span{border:0;border-radius:0;background:${K};font-size:12px}

/* ---------- the case film and the prize ---------- */
${Z} #reelBox{border:6px solid transparent!important;border-image:var(--u-gf) 36 /12px stretch!important;border-radius:0;box-shadow:none;background:${N[1]} padding-box;box-sizing:content-box}${Z} #reelBox.on{animation:gxDrop .24s steps(5)}
${Z} #reel .rc{border-radius:0;background:${N[2]}}${Z} #reelBox .mark{width:4px;margin-left:-2px;background:#ffd25e;box-shadow:0 0 0 2px ${K}}${Z} #caseSkip{color:${N[7]};opacity:1}
${Z} #caseSnd{width:46px;height:46px;padding:0 0 4px}
${Z} #winFx{background:#0d0b1fe8}${Z} #winFx .rays{display:none!important}${Z} #winFx .gxR{position:absolute;inset:0;width:100%;height:100%;image-rendering:pixelated}${Z} #winFx .wcard{width:208px;box-sizing:border-box;border:6px solid var(--rc);border-radius:0;background:${PG.a};color:#fff;text-align:center;padding:20px 10px 16px;overflow:visible;box-shadow:inset 0 0 0 2px ${K},0 0 0 2px ${K},0 8px 0 2px #0d0b1f90}
${Z} #winFx .wcard:after{content:"";position:absolute;inset:-14px;border:2px solid transparent;border-image:var(--u-pick) 42/14px stretch;image-rendering:pixelated;pointer-events:none}${Z} #winFx .glint{display:none}
${Z} #winFx.on .wcard{animation:gxCard .3s steps(6) var(--delay,0s) backwards}${Z} #winFx.on #winImg{animation:gxBob 1s steps(2) calc(var(--delay,0s) + .4s) infinite}
${Z} #winName{font-size:22px;text-shadow:${edge(K)}}${Z} #winFx .rar{border:0;border-radius:0;padding:3px 10px 4px;font-size:14px;letter-spacing:1px;color:${K};background:var(--rc);box-shadow:0 0 0 2px ${K}}${Z} #winFx .rar:is(.ultra,.secret){background:${K};color:#eaf6ff}
${Z} #winSub{color:${N[7]};font-size:14px;margin-top:12px}${Z} #winFx .wbtns{margin-top:26px;gap:8px;padding:0 16px}${Z} #winFx .wbtns .btn{min-height:48px;font-size:18px;padding:0 16px 6px;justify-content:center}${Z} #winFx .wtap{color:${N[7]};opacity:1}
${Z} #winAgain.btn.red{${src('b-gold')};color:#4a2418;text-shadow:0 2px 0 #fff0a8}${Z} #winAgain.btn.red:active{${src('b-gold-d')}}

${Z}.land #winWord{margin-bottom:4px;min-height:0}${Z}.land #winFx .wcard{padding:8px 10px 10px}${Z}.land #winSub{margin-top:6px}${Z}.land #winFx .wbtns{margin-top:12px}${Z}.land #winFx .wbtns .btn{min-height:44px}${Z}.land #winWord{line-height:1!important}${Z}.land #winFx .wcard{padding:4px 10px 8px!important}${Z}.land #winFx .wtap{display:none}${Z}.land #winFx .wwrap{top:50%}

/* ---------- small movements: a few steps, never a slide ---------- */
@keyframes gxDrop{0%{transform:translateY(-40px)}100%{transform:none}}
@keyframes gxCard{0%{transform:scale(.2,1.3)}60%{transform:scale(1.12,.92)}100%{transform:none}}
@keyframes gxBob{0%{transform:none}50%{transform:translateY(-4px)}100%{transform:translateY(-4px)}}
@keyframes gxPop{0%{translate:0 12px;opacity:0}70%{translate:0 -4px;opacity:1}100%{translate:0 0;opacity:1}}
@keyframes gxUp{0%{translate:0 24px}70%{translate:0 -4px}100%{translate:0 0}}
@keyframes gxWig{0%,100%{rotate:0deg}20%{rotate:-14deg}40%{rotate:12deg}60%{rotate:-8deg}80%{rotate:6deg}}
@keyframes gxCoin{0%{scale:1 1;translate:0 0}14%{scale:.5 1;translate:0 -4px}28%{scale:.15 1;translate:0 -6px}42%{scale:-.5 1;translate:0 -8px}56%{scale:-1 1;translate:0 -6px}70%{scale:-.5 1;translate:0 -4px}84%{scale:.5 1;translate:0 -2px}100%{scale:1 1;translate:0 0}}
@media (prefers-reduced-motion:no-preference){
${P_}.gxIn{animation:gxUp .2s steps(4)}
${M_}.gxIn :is(#wheelOdds .whP,.jrod,.tvC,.bpack,.wnNote,.fcard,.mkCard,.drow,#liftList .btn,.fcC){animation:gxPop .18s steps(4) backwards;animation-delay:calc(var(--gi,0)*26ms)}
${Z} .gxw>:is(img,canvas,svg,.ic,.ab),${Z} .gxw .bart,${Z} .gxw .pic>*{animation:gxWig .32s step-end}
${Z} .gxc>:is(img,canvas,svg,.ic){animation:gxCoin .42s step-end}
}
@media (prefers-reduced-motion:reduce){${Z} #winFx.on :is(.wcard,#winImg),${Z} #reelBox.on{animation:none}}
`;
  const st = document.createElement('style'); st.id = 'gamesCss'; st.textContent = `#phone{${OWN.map(n => `--u-${n}:url(${U.url(n)})`).join(';')}}` + css; document.head.appendChild(st);

  /* ---------- the last purple rooms: the case film's stage and the coin machine's table are painted on a canvas, so their colours are changed on the brush ---------- */
  const brush = (id, map) => { const c = $(id); if (!c) return; const x = c.getContext('2d'), d = Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype, 'fillStyle'); Object.defineProperty(x, 'fillStyle', {configurable: true, get() { return d.get.call(this); }, set(v) { d.set.call(this, map[v] || v); }}); };
  brush('#caseCv', {'#3a3270': '#3a427d', '#4a4096': '#434c8c', '#5d52b4': '#525da0', '#2b2558': '#20204a', '#221d48': '#2b2f63', '#17132e': '#0d0b1f'});
  brush('#flipCv', {'#140c24': '#171534', '#3b3468': '#525da0', '#221a44': '#20204a'});

  const calm = matchMedia('(prefers-reduced-motion:reduce)'), mine = ALL.map(i => '#' + i).join() + ',#duelAsk';
  /* a key's picture shakes when you press it */
  ph.addEventListener('pointerdown', e => { const b = e.target.closest && e.target.closest('button'); if (!b || b.disabled || calm.matches || !b.closest(mine)) return; b.classList.remove('gxw'); void b.offsetWidth; b.classList.add('gxw'); setTimeout(() => b.classList.remove('gxw'), 340); }, {passive: true, capture: true});
  /* the coin on the purse turns over when the number changes */
  { const o = paintCoins; let was = null; paintCoins = function () { o.apply(this, arguments); const e = document.querySelector('.coinN'), v = e && e.textContent; if (was !== null && v !== was && !calm.matches) document.querySelectorAll('.modal.on .coinN').forEach(n => { const w = n.parentElement; if (!w.closest(mine)) return; w.classList.remove('gxc'); void w.offsetWidth; w.classList.add('gxc'); setTimeout(() => w.classList.remove('gxc'), 440); }); was = v; }; }
  /* the price stands on the key that spends it */
  { const o = flipUI; flipUI = function () { o.apply(this, arguments); const g = $('#flipGo'); if (g && FLIP.mode !== 'duel' && !FLIP.busy) g.innerHTML = 'Flip ' + ic('coin', 2, 'solo') + ' ' + nf(FLIP.price); }; }
  let mkW = 0; const wrapMk = () => { if (mkW || typeof mkPaint !== 'function') return; mkW = 1; const o = mkPaint; mkPaint = function () { const r = o.apply(this, arguments), b = $('#mkBuy'), p = $('#mkInfo .mkPr'); if (b && p) b.append(p);
    /* sideways the stall is as wide as the screen, 2 css pixels to a dot (the maker's own sum gives 9, and nothing fits) */
    if (ph.classList.contains('land')) { const M = $('#mkModal'), c = $('#mkScene'), w = M.clientWidth, h = M.clientHeight; if (w && h) { c.width = Math.ceil(w / 2); c.height = Math.ceil(h / 2); c.style.width = c.width * 2 + 'px'; c.style.height = c.height * 2 + 'px'; MK.foot = c.height - 10 - Math.floor((h - $('#mkFoot').offsetHeight - 8) / 2); mkScene(); } } return r; }; };

  /* ---------- when a window opens: its things come up one after another ---------- */
  const seen = new WeakMap(), rayN = {itemModal: '#itStage', baitModal: '#gbStage'};
  // the backpack's little windows close with it: they were still there, over another page, the next time you opened the book
  { const c = $('#collModal'); if (c) new MutationObserver(() => { if (!c.classList.contains('on')) for (const i of ['#invPop', '#invPick']) { const e = $(i); if (e) e.classList.remove('on'); } }).observe(c, {attributes: true, attributeFilter: ['class']}); }
  function opened(m) { if (m.id === 'winFx') { requestAnimationFrame(() => { const i = $('#winSub img'); if (!i || i.closest('.gxN')) return; const n = document.createElement('span'); n.className = 'gxN'; n.style.cssText = 'display:block;white-space:nowrap;margin-top:4px'; i.before(n); while (n.nextSibling) n.append(n.nextSibling); }); return prizeRays(m); }   /* the coins you get back stay on one line */
    if (m.id === 'clk') ph.classList.add('gxClk'); const q = rayN[m.id] && $(rayN[m.id]); if (q && !q.querySelector('.gxR')) { const c = document.createElement('canvas'); c.className = 'gxR'; q.prepend(c); } if (q && window.ukRays) requestAnimationFrame(() => ukRays(q.firstChild, '#58c8f0', .4));
    if (calm.matches || FX.includes(m.id)) return; const T = m.querySelectorAll('.whP,.jrod,.tvC,.bpack,.wnNote,.fcard,.mkCard,.drow,#liftList .btn,.fcC'); T.forEach((e, i) => e.style.setProperty('--gi', Math.min(i, 14))); m.classList.add('gxIn'); clearTimeout(m._gx); m._gx = setTimeout(() => m.classList.remove('gxIn'), 640); }
  /* the light behind a prize: blocks, turned one notch at a time, only while the prize is up */
  function beams(c, hex, turn) { const w = Math.max(8, c.clientWidth >> 2), h = Math.max(8, c.clientHeight >> 2); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } const x = c.getContext('2d'), im = x.createImageData(w, h), d = im.data, C = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)), X = w / 2 - .5, Y = h * .44, far = Math.min(w, h) * .95 + 20;
    for (let j = 0, o = 0; j < h; j++) for (let i = 0; i < w; i++, o += 4) { const dx = i - X, dy = j - Y, k = Math.hypot(dx, dy) / far, a = ((Math.atan2(dy, dx) + turn) / (Math.PI * 2) * 14 % 1 + 1) % 1, dit = (i + j) & 1; if (a > .5 || k > 1) continue; d[o] = C[0]; d[o + 1] = C[1]; d[o + 2] = C[2]; d[o + 3] = k < .55 ? 120 : k < .75 ? (dit ? 120 : 62) : k < .9 ? 62 : dit ? 62 : 0; } x.putImageData(im, 0, 0); }
  let prT = 0; function prizeRays(m) { let c = m.querySelector('.gxR'); if (!c) { c = document.createElement('canvas'); c.className = 'gxR'; m.prepend(c); } clearInterval(prT); if (!window.ukRays) return; let a = 0; const go = () => { if (!m.classList.contains('on')) { clearInterval(prT); return; } const h = (m.style.getPropertyValue('--rc') || getComputedStyle(m).getPropertyValue('--rc')).trim(); beams(c, /^#[0-9a-f]{6}$/i.test(h) ? h : '#b3bfe6', a); a += .06; }; requestAnimationFrame(go); if (!calm.matches) prT = setInterval(go, 180); }
  const mo = new MutationObserver(L => { for (const m of new Set(L.map(r => r.target))) { const on = m.classList.contains('on'); if (on === seen.get(m)) continue; seen.set(m, on); if (on) { opened(m); snap(m); } else { m.classList.remove('gxIn'); if (m.id === 'clk') ph.classList.remove('gxClk'); } } });
  /* centred things land on halves of a pixel, and then their dots come out uneven: put them back on whole ones, once things have settled */
  const snapT = new WeakMap(); function snap(m) { clearTimeout(snapT.get(m)); snapT.set(m, setTimeout(() => { if (!m.classList.contains('on')) return; const bad = q => q.getAnimations && q.getAnimations({subtree: true}).some(a => a.playState === 'running' && a.effect.getComputedTiming().iterations !== Infinity);
    if (bad(m)) return snap(m);
    if (m.id === 'winFx') { const W = m.querySelector('.wwrap'), even = v => Math.ceil(v / 2 - .01) * 2; W.style.minHeight = W.style.marginTop = ''; m.querySelectorAll('.wbtns .btn').forEach(e => { e.style.minWidth = ''; e.style.minWidth = even(e.getBoundingClientRect().width) + 'px'; e.style.boxSizing = 'border-box'; }); W.style.minHeight = even(W.offsetHeight + .5) + 'px'; const t = W.getBoundingClientRect().top; W.style.marginTop = (Math.round(t) - t).toFixed(3) + 'px'; return; }
    const E = [...m.querySelectorAll('.btn,.stakes button,img,canvas')].filter(e => e.offsetParent), S = new Map(), R = E.map(e => { const r = e.getBoundingClientRect(), o = (e.style.translate || '0 0').split(' ').map(parseFloat); return [r.left - o[0], r.top - (o[1] || 0), r.width]; });
    E.forEach((e, i) => { let p = e.parentElement, a = [0, 0], w = R[i]; while (p && p !== m) { if (S.has(p)) { a = S.get(p); break; } p = p.parentElement; } const own = [Math.round(w[0]) - w[0], Math.round(w[1]) - w[1]], was = p && p !== m && S.has(p) ? S.get(p) : [0, 0], d = [own[0] - was[0], own[1] - was[1]]; S.set(e, own);
      const t = Math.abs(d[0]) < .02 && Math.abs(d[1]) < .02 ? '' : d[0].toFixed(3) + 'px ' + d[1].toFixed(3) + 'px'; if (e.style.translate !== t) e.style.translate = t; }); }, 180)); }
  const so = new MutationObserver(L => { for (const m of new Set(L.map(r => (r.target.closest || (() => null)).call(r.target, '.modal.on')))) if (m && ALL.includes(m.id)) snap(m); });
  /* the soft round glow behind a find is a smooth fade: the blocky rays do that job here */
  const noGlow = id => { const c = document.getElementById(id); if (!c || c._gx) return; c._gx = 1; const x = c.getContext('2d'), P = CanvasRenderingContext2D.prototype; x.createRadialGradient = function () { const g = P.createRadialGradient.apply(this, arguments); g.addColorStop = o => CanvasGradient.prototype.addColorStop.call(g, o, '#0000'); return g; }; };
  const hook = () => { wrapMk(); noGlow('itCv'); noGlow('gbCv'); for (const id of ALL) { const m = document.getElementById(id); if (!m || seen.has(m)) continue; seen.set(m, false); mo.observe(m, {attributes: true, attributeFilter: ['class']}); if (!ART.includes(m.id) && !FX.includes(m.id)) so.observe(m, {childList: true, subtree: true}); if (m.classList.contains('on')) { seen.set(m, true); opened(m); } } };
  hook(); { let n = 0; const t = setInterval(() => { hook(); if (++n > 60) clearInterval(t); }, 1000); }
})();
