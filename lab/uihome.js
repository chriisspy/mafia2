/* THE NEW LOOK (31 Dec 2026), uihome: see mafia2-art/ui2/BRIEF.md and book.js, which it follows.
   The loader, the home screen, the worlds, the small windows (name, join, note, message), every screen of a Mafia round, the chat, the players, the notes, the messages that come and go.
   Only looks: no id, class or handler of the game is changed. The pieces are drawn with uiart.js (1 art pixel = 2 css pixels); each picture is written once, as a variable --h-<name>. */
(() => {
  const U = UIART, {K, N, G, PG, RAMP, cv, box, R, grid, piece} = U, D = Math.max(1, Math.round((window.devicePixelRatio || 1) * 4) / 4);
  const P = '#phone'.repeat(14), L = '#phone.land' + '#phone'.repeat(13), UP = '#phone:not(.land)' + '#phone'.repeat(13);

  /* ---------- pieces ---------- */
  /* a page that lies on the world: a white line, a dark line, the navy cover, one page */
  piece('hp', 31, 31, [9, 9, 9, 9], (x, w, h) => { box(x, N[8], 0, 0, w, h, 4); box(x, K, 1, 1, w - 2, h - 2, 3); box(x, N[4], 2, 2, w - 4, h - 4, 2); R(x, N[6], 4, 2, w - 8, 1); R(x, N[5], 2, 4, 1, h - 8); R(x, N[2], 4, h - 3, w - 8, 1); R(x, N[3], w - 3, 4, 1, h - 8);
    box(x, K, 4, 4, w - 8, h - 8, 1); box(x, PG.a, 5, 5, w - 10, h - 10, 1); R(x, PG.hi, 6, 5, w - 12, 1); R(x, PG.b, 6, h - 6, w - 12, 1); for (const a of [3, w - 4]) for (const b of [3, h - 4]) R(x, N[7], a, b, 1, 1); });
  /* a button that lies on the world: the same white line round it */
  for (const n of ['navy', 'gold', 'green', 'red']) { const r = RAMP[n];
    piece('t-' + n, 17, 19, [6, 6, 8, 6], (x, w, h) => { box(x, N[8], 0, 0, w, h, 3); box(x, K, 1, 1, w - 2, h - 2, 2); box(x, r[4], 2, 2, w - 4, h - 4, 1); box(x, r[3], 2, 2, w - 4, h - 6, 1); box(x, r[2], 2, 2, w - 4, h - 7, 1); R(x, r[0], 3, 2, w - 6, 1); R(x, r[1], 2, 3, 1, h - 10); });
    piece('t-' + n + '-d', 17, 19, [8, 6, 6, 6], (x, w, h) => { box(x, N[8], 0, 2, w, h - 2, 3); box(x, K, 1, 3, w - 2, h - 4, 2); box(x, r[4], 2, 4, w - 4, h - 6, 1); box(x, r[2], 2, 4, w - 4, h - 7, 1); }); }
  /* a picture's frame: nothing in the middle */
  const frame = (n, a, b, c) => piece(n, 15, 15, [4, 4, 4, 4], (x, w, h) => { box(x, K, 0, 0, w, h, 2); box(x, a, 1, 1, w - 2, h - 2, 1); R(x, b, 2, 1, w - 4, 1); R(x, c, 2, h - 2, w - 4, 1); box(x, K, 2, 2, w - 4, h - 4, 1); x.clearRect(3, 3, w - 6, h - 6); });
  frame('frame', N[5], N[7], N[3]); frame('frame-g', G[1], G[0], G[2]);
  /* little plates that are not buttons */
  const plate = (n, a, hi, lo) => piece(n, 11, 11, [3, 3, 4, 3], (x, w, h) => { box(x, K, 0, 0, w, h, 2); box(x, a, 1, 1, w - 2, h - 2, 1); R(x, hi, 2, 1, w - 4, 1); R(x, lo, 2, h - 2, w - 4, 1); });
  plate('p-red', '#a82c4c', '#e8505a', '#5e1a3c'); plate('p-green', '#2f8a5e', '#5fc46f', '#1c5450'); plate('p-gold', G[1], G[0], G[2]); plate('p-navy', N[3], N[5], N[2]);
  /* what somebody says: white paper, and the little tail under it */
  piece('say', 13, 13, [4, 4, 5, 4], (x, w, h) => { box(x, K, 0, 0, w, h, 3); box(x, '#ffffff', 1, 1, w - 2, h - 2, 2); R(x, N[7], 3, h - 2, w - 6, 1); });
  const pics = {
    tail: [9, 5, x => { for (let i = 0; i < 5; i++) { R(x, K, i, i, 9 - 2 * i, 1); R(x, i ? N[7] : N[7], i + 1, i, 7 - 2 * i, 1); } R(x, '#ffffff', 1, 0, 7, 1); }],
    /* the twinkle: four little pictures in a row */
    twk: [28, 7, x => { const s = (o, r, c) => { R(x, c, o + 3 - r, 3, 2 * r + 1, 1); R(x, c, o + 3, 3 - r, 1, 2 * r + 1); }; s(7, 1, '#fff'); s(14, 3, G[0]); s(14, 2, '#fff'); s(21, 2, G[0]); s(21, 1, '#fff'); }],
    /* three diamonds, lit one after the other: the loader */
    dia: [96, 7, x => { const d = (X, on) => { const a = on ? '#ffffff' : N[4], b = on ? N[7] : N[3]; for (let i = 0; i < 7; i++) { const w = 7 - 2 * Math.abs(3 - i); R(x, K, X + 3 - (w >> 1) - 1, i, w + 2, 1); } for (let i = 1; i < 6; i++) { const w = 5 - 2 * Math.abs(3 - i); R(x, i < 4 ? a : b, X + 3 - (w >> 1), i, w, 1); } }; for (let f = 0; f < 3; f++) for (let k = 0; k < 3; k++) d(f * 32 + 1 + k * 11, k === f); }],
    stud: [5, 5, x => { for (let i = 0; i < 5; i++) { const w = 5 - 2 * Math.abs(2 - i); R(x, i < 2 ? G[0] : i > 2 ? G[2] : G[1], 2 - (w >> 1), i, w, 1); } }],
    on: [6, 6, x => { box(x, K, 0, 0, 6, 6, 1); R(x, '#5fc46f', 1, 1, 4, 4); R(x, '#b6f08a', 1, 1, 2, 1); }],
    tick: [9, 8, x => grid(x, ['.......KK', '......KgK', '.K...KgGK', 'KgK.KgGK.', 'KGgKgGK..', '.KGgGK...', '..KGK....', '...K.....'], {K, g: '#b6f08a', G: '#5fc46f'}, 0, 0)],
    bar: [2, 4, x => { R(x, G[0], 0, 0, 2, 1); R(x, G[1], 0, 1, 2, 2); R(x, G[2], 0, 3, 2, 1); }]};
  const V = {}, W = {}; const url = n => U.big((() => { const [w, h, f] = pics[n], c = cv(w, h); f(c.getContext('2d')); return c; })());
  const lay = n => { V[n] = 1; const e = U.P[n].e; return `border-image:var(--h-${n}) ${e.map(v => v * 6).join(' ')} fill/${e.map(v => v * 2 + 'px').join(' ')} stretch!important;border-radius:0!important;box-shadow:none!important;background:none!important;clip-path:none!important;image-rendering:pixelated`; };
  const src = n => { V[n] = 1; return `border-image-source:var(--h-${n})!important`; }, pic = n => { W[n] = 1; return `var(--i-${n})`; };
  const line = c => `2px 0 ${c},-2px 0 ${c},0 2px ${c},0 -2px ${c},2px 2px ${c},-2px 2px ${c},2px -2px ${c},-2px -2px ${c}`;
  /* a line across the page with the diamond in its middle (the picture is book.js's) */
  const rule = `background:var(--u-rule) 50% 0/42px 10px no-repeat,linear-gradient(${PG.l},${PG.l}) 0 4px/calc(50% - 25px) 2px no-repeat,linear-gradient(${PG.l},${PG.l}) 100% 4px/calc(50% - 25px) 2px no-repeat;image-rendering:pixelated`;
  const T = (sel, n, ink) => `${sel}{border:2px solid transparent!important;${lay('t-' + n)};color:${ink || '#fff'}!important}${sel}:active:not(:disabled){border-width:6px 2px 0!important;${src('t-' + n + '-d')};transform:none!important}`;
  /* the one thing to press on a screen is red (31 Dec, his call) */
  const GO = ':is(#homeCreate,#worldNewOk,#wbYes,#wmSend,#plInvite,#townStart,#chatGo,#chatSend,#dawnGo,#overBack,#unOk,#ldAgain,#lockBtn,#sleepBtn,#homeAgain,#homeWorlds [data-a=yes],#wmFriends [data-finv])';
  const BOX = ':is(#howModal,#playersModal,#worldModal,#mafiaModal,#ghostModal,#spyModal)', FORM = ':is(#nameModal,#joinModal,#worldNewModal,#unameModal,#noteModal,#notesModal,#dmModal,#pnModal,#giftModal)',
    PANEL = ':is(#voteHud .bottom>.panel,#limboHud .bottom>.panel,#overHud .bottom>.panel,#ghostHud .bottom>.panel,#lobbyHud .bottom>.panel,#talkPanel,#sheet,#chatBox,#homeHud .hpanel:nth-child(2))';

  const css = `
/* ---------- buttons ---------- */
${P} ${GO}:not(:disabled){border-image-source:var(--u-b-red)!important;color:#fff!important;text-shadow:0 2px 0 #7c2244!important}${P} ${GO}:active:not(:disabled){border-image-source:var(--u-b-red-d)!important}
/* ---------- the loader (his runners, his colours, one dot = a whole number of the phone's own) ---------- */
${P} #loader{background:${K};gap:12px}${P} #loader.ldDim{background:#0d0b1fb8}
${P} #loader canvas{width:${104 * Math.round(1.5 * D) / D}px;height:${78 * Math.round(1.5 * D) / D}px}
${P} #loader>span{color:#fff;font-size:16px;letter-spacing:4px}
${P} #loader:not(.ldFail):not(.off)>span:after{content:"";display:block;width:64px;height:14px;margin:12px auto 0;transform:translateX(-2px);background:${pic('dia')} 0 0/192px 14px;image-rendering:pixelated;animation:hDia 1.05s steps(3) infinite}@keyframes hDia{to{background-position:-192px 0}}
${P} #loader .ldTry{border:10px solid transparent;border-image:var(--u-win) 108 fill/36px stretch;padding:14px 18px;gap:8px}${P} #loader .ldTry .btn{min-width:180px;min-height:44px;font-size:18px}
/* ---------- a page on the world ---------- */
${P} ${PANEL}{border:10px solid transparent!important;${lay('hp')};color:#fff;padding:6px}
${P} :is(.small,.panel .small){color:${N[7]};opacity:1}
/* ---------- a sign on the world: where you are, what happens now ---------- */
${P} :is(#townHud,#talkHud,#voteHud,#ghostHud,#limboHud,#overHud) .title.banner,${P} #cabinHud .title.timer{left:0;right:0;margin:0 auto;width:max-content;max-width:calc(100% - 20px);box-sizing:border-box;border:4px solid transparent;${lay('hud')};padding:4px 26px 8px;color:#fff;font-size:22px;line-height:1.05;letter-spacing:1px;text-shadow:0 2px 0 ${K}}
${P} :is(.title.banner,.title.timer) small{color:${G[1]};font-size:16px;letter-spacing:2px;line-height:1.1;text-shadow:none}
${P} .title.banner:before,${P} .title.banner:after{content:"";position:absolute;left:8px;top:50%;margin-top:-6px;width:10px;height:10px;background:${pic('stud')} 0 0/10px 10px;image-rendering:pixelated}${P} .title.banner:after{left:auto;right:8px}
${P} :is(#talkHud,#voteHud,#ghostHud,#limboHud) .title.banner{top:calc(10px + env(safe-area-inset-top))}
${P} #overHud .title.banner{top:calc(66px + env(safe-area-inset-top));font-size:33px;padding:8px 30px 12px;animation:hSign .4s steps(5) both}@keyframes hSign{0%{transform:translateY(-120px)}70%{transform:translateY(8px)}100%{transform:none}}
${P} #townHud .title.banner{top:calc(66px + env(safe-area-inset-top))}${P} #townHud :is(#townCode,#townCount){display:none}
${P} #talkHud .tclock,${P} #cabinHud .title.timer{font-variant-numeric:tabular-nums}
${P} #talkHud .title.banner{padding-bottom:6px}${P} #talkHud .tclock{border:2px solid transparent;${lay('well')};margin:4px auto 0;padding:2px 12px 4px 8px;font-size:22px;gap:6px;color:#fff}${P} #talkHud .tclock img{width:32px;height:32px;margin:-4px 0}
${P} #cabinHud .title.timer{top:calc(12px + env(safe-area-inset-top));display:flex;align-items:center;gap:6px;height:44px;padding:0 12px 4px;text-align:left}${P} #cabinHud .timer small{display:block;margin-right:4px;color:${N[7]}}${P} #cabinHud .timer img{margin:0}
${L} #cabinHud .title.timer{left:calc(66px + var(--sl));right:auto;top:10px}
${L} :is(#talkHud,#voteHud,#ghostHud,#limboHud,#overHud,#townHud) .title.banner{top:10px!important}
${L} :is(#talkHud,#voteHud,#ghostHud,#limboHud,#overHud) .title.banner{left:calc(66px + var(--sl));right:auto;margin:0}
/* the X, notes and hide buttons of a round, and the three over a head */
${P} :is(#hideBtn,#spyBtn){left:10px;width:48px;height:48px;padding:0 0 4px}${T(`${P} :is(#hideBtn,#spyBtn,#talkMenu .btn,#introSkip,#watchSkip,#talkSkip)`, 'navy')}
${P} #hideBtn{top:calc(64px + env(safe-area-inset-top))}${P} #spyBtn{top:calc(118px + env(safe-area-inset-top))}${P} #hideBtn:not(.on)+#spyBtn{top:calc(64px + env(safe-area-inset-top))}
${P} #talkMenu{gap:2px}${P} #talkMenu .btn{width:48px;height:48px;padding:0 0 4px}${P} #talkMenu .btn.sel{${src('t-red')}}${P} #talkMenu.on{animation:hPop .16s steps(3) both}@keyframes hPop{0%{margin-top:12px;opacity:0}100%{margin-top:0;opacity:1}}
${P} :is(#introSkip,#watchSkip,#talkSkip){font-size:16px;min-height:44px;padding:0 12px 6px;align-items:center;gap:6px}${P} #watchSkip{display:flex}${P} #talkSkip{${src('t-red')}}${P} #talkSkip:active{${src('t-red-d')}}
/* ---------- the home screen ---------- */
${P} #homeHud .hpanel:is(:nth-child(1),:nth-child(3)){background:none!important;border:0!important;box-shadow:none!important;padding:0!important}
${P} #homeHud .bottom>*+*{margin-top:8px!important}${P} #homeHud .bottom{animation:hRise .32s .3s steps(6) both}@keyframes hRise{0%{transform:translateY(110%)}80%{transform:translateY(-6px)}100%{transform:none}}
${P} #homeHud .hpanel:nth-child(1) .row{gap:6px;align-items:stretch}
${P} #homeName{border:4px solid transparent;${lay('hud')};min-height:52px;padding:2px 6px 4px 4px;gap:8px;color:#fff}${P} #homeName:active{transform:translateY(2px)}
${P} #homeName #homeFace{width:36px;height:36px;border:2px solid transparent;${lay('slot-f')};box-sizing:border-box;padding:1px}${P} #homeName small{display:none}${P} #homeName span{min-width:0;flex:1}${P} #homeName b{display:block;font-size:20px;line-height:1.2;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
${P} #homeName .hnt{flex:1 1 auto}${P} #homeName .hedit{flex:0 0 24px;width:24px;min-width:0;margin:0;padding:0;border:0!important;border-image:none!important;background:none!important;box-shadow:none!important}${P} #homeName .hedit img{display:block;width:24px;height:24px}
${P} #homeHud .hwal{border:4px solid transparent;${lay('hud')};color:#fff;padding:0 8px 2px 4px;font-size:18px;gap:4px}
${P} #homeWorlds{gap:6px}${P} #homeWorlds:not(:empty){margin-bottom:0;max-height:340px;overflow-y:auto;scrollbar-width:none}${P} #homeWorlds:not(:empty)+.hrow:not(:has(.gone)){margin-top:8px}
${P} #homeCreate{min-height:52px;font-size:22px;letter-spacing:1px;padding:4px 8px 10px;margin:0}
${P} #homeMsg{color:${N[7]};margin:6px 0 2px;font-size:16px}${P} #homeMsg.bad{color:#ff9a8f}${P} #homeMsg.good{color:#b6f08a}${P} #homeBots{color:${N[7]};opacity:1;margin:8px auto 2px;text-decoration:none;font-size:16px}
/* a world: its picture in a frame, its name on a plate under it */
${P} .wcard{border:6px solid transparent;border-radius:0;color:#fff;font-size:18px}
${P} .wcard.shot{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:8px;min-height:0;height:122px;padding:68px 2px 0 8px;overflow:visible;text-align:left;background:none;box-shadow:none;border-image:var(--h-frame) 24/8px stretch${(V.frame = 1, '')}}
${P} .wcard.shot.mine{border-image-source:var(--h-frame-g)${(V['frame-g'] = 1, '')}}
${P} .wcard.shot:before{inset:0 0 44px;opacity:1;background-position:center 42%;border-bottom:2px solid ${K}}${P} .wcard.shot:after{content:"";position:absolute;inset:auto 0 0;height:42px;z-index:-1;background:${PG.a};border-top:2px solid ${PG.hi};box-shadow:inset 0 -2px 0 ${PG.b}}
${P} .wcard.shot .wt{max-width:none}${P} .wcard.shot .wt b{font-size:18px;line-height:1.05;color:#fff;text-shadow:0 2px 0 ${K}}${P} .wcard.shot small{color:${N[7]};opacity:1;text-shadow:none;line-height:1}
${P} .wcard .wgo{border:2px solid transparent;border-image:var(--u-b-red) 30 30 42 fill/10px 10px 14px stretch;border-radius:0;background:none;box-shadow:none;color:#fff;font-size:18px;line-height:20px;padding:4px 16px 10px;text-shadow:0 2px 0 #7c2244}
${P} .wcard.shot:active{transform:none}${P} .wcard.shot:active .wgo{border-image:var(--u-b-red-d) 42 30 30 fill/14px 10px 10px stretch;padding:8px 16px 6px}
${P} .wcard.inv{border:2px solid transparent;${lay('card-blue')};padding:6px 8px 10px 10px;gap:6px}${P} .wcard.inv b{color:#fff;font-size:18px;line-height:1.1}${P} .wcard.inv small{color:#d4f8ff;opacity:1;line-height:1.1}${P} .wcard.inv .btn{min-height:40px;min-width:40px;font-size:18px;padding:2px 10px 8px}
/* the four things to open, in one row */
${P} #homeHud .hpanel:nth-child(3){display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px}${P} #homeHud .hpanel:nth-child(3) .row{display:contents}${P} #homeHud :is(.gspk,.gshine){display:none!important}
${T(`${P} #homeHud .btn.lob`, 'navy')}${T(`${P} #homeHud #homeCoins`, 'gold', '#4a2418')}
${P} #homeHud .btn.lob{flex-direction:column;justify-content:flex-start;gap:2px;height:72px;padding:6px 0 0;margin:0;font-size:16px;line-height:18px;letter-spacing:0;white-space:nowrap;position:relative}${P} #homeHud .btn.lob:active{padding-top:6px}${P} #homeHud .btn.lob>img{width:32px;height:32px;margin:0}
${P} #homeCoins:after{content:"";position:absolute;right:4px;top:0;width:14px;height:14px;background:${pic('twk')} 0 0/56px 14px;image-rendering:pixelated;animation:hTw 3.6s steps(1) infinite}@keyframes hTw{0%,72%{background-position:0 0}76%{background-position:-14px 0}80%{background-position:-28px 0}86%{background-position:-42px 0}90%{background-position:-14px 0}94%,100%{background-position:0 0}}
${P} #homeHud .hunder{gap:4px}${T(`${P} #homeHud :is(#homeAcct,.hsq)`, 'navy')}${P} #homeHud :is(#homeAcct,.hsq){min-height:48px;margin:0;padding:0 8px 4px;font-size:18px}${P} #homeHud .hsq{width:48px;flex:0 0 48px;padding:0 0 4px}${P} #homeAcct small{color:${N[7]};opacity:1}${P} #homeAcct.sure{${src('t-red')}}
${P} #homeAcct .gph{width:28px;height:28px;border-radius:0}
${L} #homeHud .bottom{padding:8px 10px 6px 0;display:flex;flex-direction:column;justify-content:flex-end;max-height:calc(100% - var(--lb) + 4px)}${L} #homeHud .bottom>*{flex:none}${L} #homeHud .bottom>*+*{margin-top:4px!important}${L} #homeHud .hpanel:nth-child(2){flex:0 1 auto;min-height:0;display:flex;flex-direction:column;padding:2px}${L} #homeHud .hpanel:nth-child(2)>*{flex:none}${L} #homeHud #homeWorlds{flex:0 1 auto;min-height:0}
${L} .wcard .wgo{font-size:16px;line-height:18px;padding:2px 12px 8px;align-self:center}${L} .wcard.shot{height:44px;flex:none;padding:0 0 0 72px}${L} .wcard.shot small{line-height:15px;margin:0}${L} .wcard.shot .wt b{line-height:16px}${L} .wcard.shot:before{inset:0 auto 0 0;width:64px;border:0;border-right:2px solid ${K};background-position:center}${L} .wcard.shot:after{inset:0 0 0 66px;height:auto}
${L} #homeWorlds:not(:empty){max-height:none;gap:2px;scrollbar-width:none}${L} .wcard.inv{padding:3px 6px 7px 10px}${L} #homeHud .btn.lob{height:62px;font-size:14px;padding:2px 0 0;gap:0}${L} #homeHud :is(#homeAcct,.hsq){min-height:44px;font-size:16px}${L} #homeName b{font-size:18px}${L} #homeHud .hwal{font-size:16px;padding-right:4px}
/* ---------- small windows with a thing to type or read ---------- */
${P} :is(${FORM.slice(4, -1)},#worldBackModal) :is(h3,#wbName){color:#fff;font-size:22px;letter-spacing:1px;line-height:1.1;text-align:center;text-shadow:${line(K)},0 4px 0 ${K};margin:8px 0 0;display:block;overflow:visible}${P} ${FORM} h3{text-transform:uppercase}${P} ${FORM} h3 img{width:32px;height:32px;margin:-6px 8px -6px 0;vertical-align:middle}
${P} ${FORM} h3:after,${P} #wbName:after{content:"";display:block;height:10px;margin:10px 0 8px;${rule}}
${P} ${FORM} .small{font-size:16px;margin:0 0 6px}${P} ${FORM} .small:empty{display:none}${P} ${FORM} .small.bad{color:#ff9a8f;margin:8px 0 0}
${P} ${FORM} :is(input,textarea){box-sizing:border-box;width:100%;margin:0;padding:8px 12px 10px;font-size:18px;min-height:48px;text-align:left}${P} ${FORM} textarea{min-height:92px;line-height:1.3}${UP} :is(#worldModal,#ghostModal){bottom:auto;max-height:calc(100% - 110px - env(safe-area-inset-top) - env(safe-area-inset-bottom))}${P} #joinModal #joinIn.hin.code{text-align:center!important;font-size:33px!important;letter-spacing:12px;text-indent:12px}
${P} .unAt{border:2px solid transparent!important;${lay('well')};padding:0 0 0 12px;display:flex;align-items:center;gap:2px;min-height:48px;box-sizing:border-box;margin:0}${P} .unAt b{color:${N[6]};font-size:20px}${P} .unAt input{border:0!important;border-image:none!important;background:none!important;padding:8px 8px 10px 2px!important;min-width:0;flex:1;color:#fff;font-size:18px}
${P} ${FORM} .row,${P} #wbRow{display:flex;gap:8px;margin:12px 0 0;justify-content:stretch}${P} ${FORM} .row .btn,${P} #wbRow .btn{flex:1 1 0;width:auto;margin:0;min-height:48px;font-size:18px;padding:2px 8px 8px}${P} ${FORM} .row .btn:is(.go,.red),${P} #wbRow #wbYes{flex:2 1 0;order:2}
${UP} :is(#nameModal,#joinModal,#worldNewModal,#unameModal,#dmModal,#pnModal,#noteModal,#giftModal){top:calc(132px + env(safe-area-inset-top));bottom:auto!important;transform:none}
${P} #worldBackModal{border:10px solid transparent;border-image:var(--u-win) 108 fill/36px stretch;background:none;box-shadow:none;border-radius:0;padding:6px 10px 10px;width:min(340px,calc(100% - 24px));text-align:center;box-sizing:border-box;top:0;bottom:0!important;margin:auto;height:fit-content;transform:none}
${P} #wbShot{border:6px solid transparent;border-image:var(--h-frame) 24/8px stretch;border-radius:0;height:140px;background-clip:padding-box;margin-top:4px}${P} #wbSub{color:${N[8]};font-size:16px;margin:0}${L} #wbShot{height:96px}
${P} ${BOX}{box-sizing:border-box}${P} ${BOX}>.mhead b{color:#fff}${P} :is(input,textarea)::placeholder{color:${N[6]}}
/* ---------- your notes on people ---------- */
${P} .note{border:2px solid transparent;${lay('card')};color:#fff;padding:6px 10px 10px 8px;gap:8px;font-size:16px;line-height:1.2}${P} .note img{width:36px;height:36px;border:2px solid transparent;${lay('slot')};box-sizing:border-box}${P} .note b{color:#ff9a8f}${P} .note.ok b{color:#b6f08a}
${P} #spyList small,${P} .modal.panel h4{display:flex;align-items:center;gap:8px;color:${N[7]};text-shadow:none;font-size:16px;letter-spacing:1px;margin:10px 0 6px;font-weight:600}${P} #spyList small{margin:6px 0 0}${P} #spyList small:after,${P} .modal.panel:is(#howModal,#worldModal,#ghostModal) h4:after{content:"";flex:1;height:2px;background:${PG.l}}
/* ---------- a world and its people ---------- */
${P} .wmem{border:2px solid transparent;${lay('card')};padding:4px 6px 8px 8px;gap:8px;margin:0 0 4px;min-height:52px;box-sizing:border-box}${P} .wmem img:not(.btn img){width:36px;height:36px;border:2px solid transparent;${lay('slot')};box-sizing:border-box}
${P} .wmem .wn{font-size:18px;line-height:1.05;color:#fff}${P} .wmem .wn small{color:${N[7]};opacity:1;font-size:16px;line-height:1.1}${P} .wmem .seen{color:${N[7]};opacity:1;font-size:14px;line-height:1.05}
${P} .wmem .on{width:12px;height:12px;border-radius:0;box-shadow:none;background:${pic('on')} 0 0/12px 12px;image-rendering:pixelated;margin-right:6px}${P} .wmem .btn{min-height:40px;min-width:40px;padding:0 0 6px;font-size:16px}${P} #wmFriends .btn{padding:0 12px 6px}
${P} .wmRow{gap:6px}${P} .wmRow .unAt{flex:1;min-width:0}${P} #wmSend{min-height:48px;padding:0 16px 6px;font-size:18px}${P} #wmLeave{color:#ff9a8f;margin-top:12px;text-decoration:none;opacity:1;font-size:16px}
${L} #worldModal.on{display:grid;grid-template-columns:1fr 1fr;column-gap:20px;align-content:start;align-items:start}${L} #worldModal>.mhead{grid-column:1/-1}${L} #worldModal>*{grid-column:2}${L} #worldModal>#wmMembers{grid-column:1;grid-row:2/9}${L} #worldModal h4:first-child{margin-top:0}
/* ---------- who is here ---------- */
${P} #plList .plr{padding:4px 10px 8px 8px;gap:8px;margin-bottom:4px;min-height:52px;box-sizing:border-box}${P} #plList .plr>img{width:36px;height:36px;border:2px solid transparent;${lay('slot')};box-sizing:border-box}${P} #plList .plr b{font-size:18px;line-height:1.05;color:#fff}${P} #plList .plr small{color:${N[7]};opacity:1;font-size:16px;line-height:1.1}${P} #plList .plr.off{opacity:1;${src('card-off')}}${P} #plList .plr.off :is(img,.pt){opacity:.55}
${P} #plInvite{width:100%;min-height:48px;margin-top:6px;font-size:18px}
/* ---------- the Mafia game's set-up ---------- */
${P} #townRoles{display:grid;grid-template-columns:repeat(6,1fr);gap:6px;margin:0}${P} #townHud #mafiaModal .rtog{grid-column:span 2;border:2px solid transparent!important;${lay('card-off')};color:${N[6]};opacity:1;min-height:72px;padding:6px 2px 10px!important;gap:4px!important;font-size:16px;position:relative;flex-direction:column}
${P} #townHud #mafiaModal .rtog:nth-child(n+4){grid-column:span 3}${P} #townHud #mafiaModal .rtog img{width:32px;height:32px;margin:0;opacity:.45}${P} #townHud #mafiaModal .rtog.sel{${src('card-blue')};color:#fff}${P} #townHud #mafiaModal .rtog.sel img{opacity:1}
${P} #mafiaModal .rtog.sel:after{content:"";position:absolute;right:4px;top:4px;width:18px;height:16px;background:${pic('tick')} 0 0/18px 16px;image-rendering:pixelated}${P} #mafiaModal .rtog:active:not(:disabled){transform:translateY(2px)}
${P} #townMaf{border:2px solid transparent;${lay('well')};padding:6px 10px 8px;margin-top:8px;gap:8px}${P} #townMaf .mlbl{color:#ff9a8f;font-size:18px;letter-spacing:1px}${P} #townMaf .btn{width:40px;height:40px;font-size:22px;padding:0 0 6px}${P} #townMaf b{font-size:22px;min-width:24px;color:#fff}${P} #townMaf small{color:${N[7]};opacity:1;font-size:16px}
${P} #townStart{min-height:52px;font-size:20px;margin-top:10px!important;padding:2px 8px 8px}
${L} #mafiaModal.on{width:min(540px,calc(100% - 32px))!important}${L} #townRoles{grid-template-columns:repeat(5,1fr)}${L} #townHud #mafiaModal .rtog.rtog.rtog{grid-column:auto}
${L} #playersModal.on{width:min(600px,calc(100% - 32px))!important}${L} #plList{display:grid;grid-template-columns:1fr 1fr;gap:4px;max-height:none}${L} #plList .plr{margin:0}${L} #plInvite{grid-column:1/-1}
${P} .cap>span:not(.tkf){border:8px solid transparent;${lay('hp')};border-radius:0;background:none;box-shadow:none;color:#fff;font-size:22px;padding:4px 12px 8px;text-shadow:0 2px 0 ${K}}${P} .cap>span:not(.tkf).bad{color:${RAMP.red[0]}}${P} .cap>span:not(.tkf).good{color:${RAMP.green[0]}}
${P} #townCodeBox{border:4px solid transparent;${lay('hud')};padding:2px 18px 8px;color:#fff}${P} #townCodeBox small{color:${N[7]};opacity:1;font-size:14px;letter-spacing:2px}${P} #townCodeBox b{color:#fff;font-size:33px;letter-spacing:6px;margin-right:-6px}${P} #townCodeBox.ok b{color:#b6f08a;font-size:22px}${P} #townCodeBox:active{transform:translate(-50%,2px)}
${L} #townCodeBox b{font-size:22px}
/* ---------- the chat: a small page, words in cards, a well to type in ---------- */
${P} #chatBox.on,${P} #chatBox.on:not(.solid){display:flex;flex-direction:column;box-sizing:border-box;left:8px;right:8px;top:calc(8px + env(safe-area-inset-top));bottom:auto;max-height:min(272px,40%);height:auto;padding:0 2px 2px;${lay('hp')};animation:hDown .16s steps(3) both}@keyframes hDown{0%{transform:translateY(-24px);opacity:0}100%{transform:none;opacity:1}}
${P} #chatBox .chHead{position:absolute;right:2px;top:2px;margin:0;z-index:2}${P} #chatX{width:40px;height:40px;padding:0 0 6px}
${P} #chatLog,${P} #chatBox.on:not(.solid) #chatLog{flex:0 1 auto;min-height:44px;max-height:none;margin:2px 0 6px;padding:0 44px 0 0;overflow-y:auto;scrollbar-width:none;display:flex;flex-direction:column;gap:4px;font-size:16px;line-height:1.15;color:#fff;text-shadow:none}
${P} #chatLog:empty{display:flex}
${P} #chatLog>div{position:relative;flex:none;align-self:flex-start;max-width:100%;box-sizing:border-box;margin-left:34px;border:2px solid transparent;${lay('card')};padding:3px 8px 7px;overflow-wrap:anywhere}${P} #chatLog>div:before{content:"";position:absolute;left:-36px;top:-2px;width:32px;height:32px;background:var(--f,none) 50% 50%/32px 32px no-repeat;image-rendering:pixelated}
${P} #chatLog b{color:${G[1]};font-weight:600}${P} #chatLog>div.me{align-self:flex-end;margin-left:44px;${src('card-blue')}}${P} #chatLog>div.me b,${P} #chatLog>div.me:before{display:none}
${P} #chatLog>div.new{animation:hNew .16s steps(3) both}@keyframes hNew{0%{transform:translateY(8px);opacity:0}100%{transform:none;opacity:1}}
${P} #chatTyping{color:${N[7]};opacity:1;font-size:16px;margin:0 0 4px 34px}${P} .chRow,${P} .chatrow{gap:6px;align-items:stretch}${P} :is(#chatTxt,.chatrow input){flex:1;min-width:0;min-height:44px;box-sizing:border-box;padding:6px 10px 8px;font-size:18px}${P} :is(#chatGo,#chatSend){min-height:44px;padding:0 16px 6px;font-size:18px}
${L} #chatBox.on,${L} #chatBox.on:not(.solid){left:calc(64px + var(--sl));right:auto;width:min(400px,50%);top:8px;max-height:min(210px,58%)}
${P} #chatPop{border:4px solid transparent;${lay('hud')};left:calc(var(--uL) + 54px);top:calc(66px + env(safe-area-inset-top));max-width:min(300px,calc(100% - 176px));padding:3px 8px 6px;color:#fff;font-size:16px;line-height:1.15;white-space:normal;display:none}${P} #chatPop.on{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;animation:hSide .16s steps(3) both}@keyframes hSide{0%{transform:translateX(-16px);opacity:0}100%{transform:none;opacity:1}}${P} #chatPop b{color:${G[1]}}
${L} #chatPop{top:62px}${L} #townToast{top:104px}
/* over a head */
${P} .hb{border:4px solid transparent;${lay('hud')};font-size:16px;padding:2px 6px 5px;color:#fff}${P} .hb small{color:${N[7]};opacity:1;font-size:14px}${P} .hb b.up{color:#b6f08a}${P} .hb b.dn{color:#ff9a8f}
${P} .hb.say{border:2px solid transparent;${lay('say')};color:${N[1]};font-size:16px;line-height:1.15;padding:4px 10px 8px;margin-top:-8px}${P} .hb.say:after{left:50%;bottom:-10px;margin-left:-9px;width:18px;height:10px;border:0;background:${pic('tail')} 0 0/18px 10px;image-rendering:pixelated}
/* ---------- messages that come and go ---------- */
${P} :is(.toast.panel,#townToast){border:4px solid transparent;padding:4px 12px 8px;font-size:18px;line-height:1.2;color:#fff;text-shadow:0 2px 0 ${K}}${P} .toast.panel{transition:none;transform:translateX(-50%)}${P} .toast.panel.on{animation:hToast .18s steps(3) both}@keyframes hToast{0%{transform:translate(-50%,12px);opacity:0}100%{transform:translate(-50%,0);opacity:1}}
${P} #townToast{transition:none}${P} #townToast.on{animation:hToast .18s steps(3) both}${P} #townToast.bad{color:#ff9a8f}${P} #townToast.good{color:#b6f08a}
${P} #netChip{border:4px solid transparent;${lay('hud')};padding:2px 10px 6px 8px;font-size:16px;color:#fff}${P} #netChip i{width:10px;height:10px;background:${pic('stud')} 0 0/10px 10px;image-rendering:pixelated}
${P} #nightOne{background:${K}}${P} #nightOne b{position:relative;font-size:44px;color:#fff;text-shadow:0 4px 0 ${N[4]},0 6px 0 ${K};padding:0 0 26px}${P} #nightOne b:after{content:"";position:absolute;left:0;right:0;bottom:0;height:10px;${rule}}
/* ---------- the night ---------- */
${P} #sheet{left:8px;right:8px;padding:4px}${P} #sheet .head{display:grid;grid-template-columns:52px minmax(0,1fr) auto auto;gap:0 8px;align-items:center}${P} #sheet .portrait{width:52px;height:52px;border:2px solid transparent;${lay('slot-f')};box-sizing:border-box;padding:2px}
${P} #sheet .rname{color:#fff;font-size:22px;line-height:1.1;letter-spacing:1px;display:flex;align-items:center;gap:6px;text-shadow:0 2px 0 ${K}}${P} #sheet .rname img{margin:0}${P} #sheet .rline{font-size:16px;line-height:1.15;color:${N[8]};margin-top:2px}
${P} #sheet .fold{width:44px;height:44px;margin:0!important;padding:0 0 6px;display:flex;align-items:center;justify-content:center}${P} #sheet .fold img{margin:0}
${L} #sheet{left:auto;right:calc(var(--sr) + 6px)}${L} #sheet .head{grid-template-columns:52px minmax(0,1fr) auto}${L} #sheet .head>#noteBtn{grid-column:3;grid-row:1}${L} #sheet .head>#fold{grid-column:3;grid-row:2;margin-top:2px!important}${L} #sheet .head>:nth-child(-n+2){grid-row:1/3}${L} #sheet.collapsed .head{grid-template-columns:52px minmax(0,1fr) auto auto}${L} #sheet.collapsed .head>#fold{grid-column:4;grid-row:1;margin:0!important}
${P} .cards{gap:4px;margin-top:8px}
${P} .card{border:2px solid transparent;${lay('card')};color:#fff;font-size:16px;line-height:18px;padding:4px 0 8px}${P} .card img{width:40px;height:40px;margin:0 auto}${P} .card:active{transform:translateY(2px)}
${P} .card.sel{${src('card-on')};color:#4a2418;animation:hHop .2s steps(1)}@keyframes hHop{0%{transform:translateY(-4px)}50%{transform:translateY(-2px)}100%{transform:none}}${P} .card>span:not(.stamp):not(.mate){display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;padding:0 2px}${P} .cards:has(.card:nth-child(9)){grid-template-columns:repeat(5,minmax(0,1fr))}${P} .cards{grid-template-columns:repeat(4,minmax(0,1fr))}
${P} .card.none{${src('card-off')};color:${N[7]}}${P} .card.none.sel{${src('card-on')};color:#4a2418}
${P} .card .stamp{transform:none;left:-2px;right:-2px;top:-8px;margin:0 auto;width:max-content;border:2px solid transparent;${lay('p-red')};color:#fff;font-size:14px;line-height:14px;letter-spacing:0;padding:0 6px 3px}${P} .card .stamp:empty{display:none}
${P} .card .mate{border:2px solid transparent;${lay('p-navy')};top:-10px;right:-4px;font-size:14px;line-height:14px;padding:0 4px 3px 6px;z-index:1}${P} .card .mate img.ic{width:auto;height:12px}
${L} #sheet .cards{gap:4px 2px}${L} #sheet .fold{width:40px;height:40px}${L} #sheet .subtabs{margin-top:6px}${L} #sheet .subtabs .btn{min-height:40px}${L} #sheet .msgs{height:130px}
${P} .subtabs{gap:4px;margin-top:8px}${P} .subtabs .btn{min-height:44px;font-size:16px;padding:0 4px 6px;display:flex;align-items:center;justify-content:center;gap:4px}${P} .subtabs .badge{border:2px solid transparent;${lay('p-red')};color:#fff;font-size:14px;line-height:14px;padding:0 5px 3px}
${P} :is(#lockBtn,#sleepBtn){width:100%;min-height:48px;font-size:18px;margin-top:8px;padding:0 8px 6px}
${P} .msgs{border:2px solid transparent;${lay('well')};padding:8px;height:148px;gap:6px;scrollbar-width:none}${P} .msg img{width:32px;height:32px}${P} .msg .bub{border:2px solid transparent;${lay('card')};color:#fff;font-size:16px;line-height:1.15;padding:3px 8px 7px}${P} .msg .who{color:${G[1]};opacity:1;font-size:14px;margin:0}${P} .msg.me .bub{${src('card-blue')}}${P} .msg.me :is(.who,.me>img),${P} .msg.me>img{display:none}
${P} #specChip{border:4px solid transparent;${lay('hud')};color:#fff;font-size:16px;padding:2px 10px 6px}
/* the films */
${P} :is(#watchTag,#nightTag){border:4px solid transparent;${lay('hud')};left:66px;top:calc(12px + env(safe-area-inset-top))!important;height:40px;box-sizing:border-box;display:flex;align-items:center;gap:4px;padding:0 12px 4px 8px;color:#fff;opacity:1;font-size:16px;letter-spacing:1px;text-shadow:0 2px 0 ${K}}${P} :is(#watchTag,#nightTag) img{margin:0}${L} :is(#watchTag,#nightTag){left:calc(66px + var(--sl))}
/* ---------- the morning ---------- */
${P} #dawnCard{left:0;right:0;width:min(358px,calc(100% - 20px));box-sizing:border-box;border:10px solid transparent!important;border-image:var(--u-win) 108 fill/36px stretch!important;background:none!important;box-shadow:none!important;border-radius:0!important;padding:10px 12px 12px;transform:none;top:0;bottom:0;margin:auto;height:fit-content;max-height:calc(100% - 84px)}
${P} #dawnCard h2{font-size:33px;line-height:1;letter-spacing:1px;color:#ff9a8f;text-shadow:${line(K)},0 4px 0 ${K}}${P} #dawnCard h2.safe{color:#b6f08a}${P} #dawnCard h2 b{animation:none}${P} #dawnCard h2:after{content:"";flex:0 0 100%;height:10px;margin:12px 0 4px;${rule}}
${P} #dawnCard .dport{width:112px;height:112px;margin:6px auto 0;border:2px solid transparent;${lay('slot-f')};box-sizing:border-box;animation:hHop .24s steps(1)}${P} #dawnCard .dport img.big{width:96px;height:96px}
${P} #dawnCard .dchip{border:2px solid transparent;${lay('p-red')};color:#fff;font-size:16px;line-height:18px;letter-spacing:1px;padding:1px 10px 4px;top:-12px;margin-bottom:-6px;text-shadow:0 2px 0 ${K}}${P} #dawnCard.safe .dchip{${src('p-green')}}
${P} #dawnCard .story{border:2px solid transparent;${lay('well')};color:#fff;font-size:18px;line-height:1.25;padding:8px 12px 10px;margin:4px 0 0}
${P} #dawnNote{border:2px solid transparent;${lay('paper')};color:${N[1]};transform:none;margin:8px 0 0;padding:8px 12px 12px;font-size:18px;line-height:1.2;text-shadow:none}${P} #dawnNote b{color:${N[5]};font-size:14px;letter-spacing:1px}
${P} #dawnCard .spy:not(:empty){margin-top:8px}${P} #spyGo{width:100%;min-height:48px;font-size:16px}${P} #dawnCard .row{margin:10px 0 0}${P} #dawnGo{min-height:48px;font-size:18px;padding:0 8px 6px}
${P} #dawnSun{border:4px solid transparent;${lay('hud')};left:0;right:0;margin:0 auto;width:max-content;top:calc(12px + env(safe-area-inset-top));height:40px;box-sizing:border-box;padding:0 14px 4px 8px;color:${G[1]};font-size:16px;letter-spacing:1px;text-shadow:0 2px 0 ${K}}${P} #dawnSun img{margin:0}
${L} #dawnSun{left:auto;right:calc(10px + var(--sr));margin:0;top:10px}${L} #dawnCard{bottom:calc(var(--lb) - 12px)}
${L} #dawnCard:not(.quiet){width:min(540px,calc(100% - 32px));display:grid;grid-template-columns:140px minmax(0,1fr);column-gap:16px;padding:8px 14px 10px;max-height:calc(100% - var(--lb) - 4px);align-content:center}${L} #dawnCard:not(.quiet)>*{grid-column:2}${L} #dawnCard:not(.quiet)>h2{grid-column:1/3}${L} #dawnCard:not(.quiet)>.dport{grid-column:1;grid-row:2/6;align-self:start}${L} #dawnCard:not(.quiet)>.dchip{grid-column:1;grid-row:2/6;align-self:start;justify-self:center;top:0;margin:104px 0 0;white-space:nowrap;z-index:1}${L} #dawnCard .row{align-self:end}
/* ---------- the talk, the vote ---------- */
${P} #talkPanel{padding:4px 8px 6px!important}${P} #talkPanel b{font-size:18px}
${P} :is(#voteHud,#limboHud,#overHud) .bottom>.panel{padding:4px!important}${P} #voteMsg{font-size:18px;font-weight:700;text-align:center;display:flex;align-items:center;justify-content:center;gap:4px;flex-wrap:wrap}${P} #voteMsg img{margin:0 2px}${P} #voteSub{text-align:center}
${P} #voteScore{gap:4px;margin-top:6px}${P} .vs{border:2px solid transparent;${lay('p-navy')};color:#fff;font-size:16px;padding:1px 6px 4px 4px}${P} .vs img.face{width:24px;height:24px}${P} .vs b{color:${G[1]};font-size:18px}${P} .vs.top{${src('p-red')}}${P} .vs.top b{color:#fff}${P} .vs.none{opacity:1;color:${N[7]}}
${P} #votePick>div:first-child{font-size:20px!important;margin-top:8px;text-shadow:0 2px 0 ${K}}${P} #voteScore:empty+#votePick>div:first-child{margin-top:0}
${P} #voteBar{height:16px;border:4px solid transparent;${lay('well')};box-sizing:border-box;margin-top:8px;border-image-width:6px!important;overflow:hidden}${P} #voteBar i{background:${pic('bar')} 0 0/4px 8px repeat-x;image-rendering:pixelated}
${P} .verdict{left:0;right:0;margin:0 auto;width:max-content;max-width:calc(100% - 24px);box-sizing:border-box;border:4px solid transparent;${lay('hud')};padding:10px 24px 16px;font-size:33px;line-height:1.05;color:#fff;text-shadow:0 4px 0 ${K};transition:none;transform:none}${P} .verdict small{color:${G[1]};font-size:18px;margin-top:4px;text-shadow:none}${P} .verdict.on{animation:hSlam .24s steps(4) both}@keyframes hSlam{0%{transform:translateY(-60px);opacity:0}75%{transform:translateY(6px);opacity:1}100%{transform:none;opacity:1}}
/* ---------- the dead, and the end ---------- */
${P} .rlist{display:grid;grid-template-columns:1fr 1fr;gap:4px;margin-top:8px;max-height:none;overflow:visible}${L} :is(#limboHud,#overHud) .bottom{width:372px}${L} #overHud .title.banner{font-size:22px;padding:4px 26px 8px}
${P} .rl{border:2px solid transparent;${lay('card')};display:grid;grid-template-columns:32px minmax(0,1fr);column-gap:6px;padding:2px 4px 6px 4px;align-content:center;min-height:44px;box-sizing:border-box;line-height:1.05;font-size:16px}
${P} .rl img{grid-row:1/3;width:32px;height:32px;align-self:center}${P} .rl span{align-self:end;margin:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}${P} .rl em{align-self:start;font-size:14px;letter-spacing:0;line-height:1;filter:brightness(1.5)}${P} .rl.dead{opacity:1;${src('card-off')}}${P} .rl.dead>*{opacity:.6}
${P} #limboHud .thead b{font-size:20px}${P} #limboClock{border:2px solid transparent;${lay('well')};color:#fff;font-size:22px;padding:2px 10px 6px}
${P} #overLine{display:flex;align-items:center;justify-content:center;gap:8px;font-size:22px!important;text-shadow:0 2px 0 ${K}}${P} #overLine .wal{border:2px solid transparent;${lay('well')};padding:2px 8px 4px 4px;font-size:18px;color:${G[1]}}${P} #overNames{color:${G[1]};font-size:18px;letter-spacing:0;margin:2px 0 0;white-space:normal}
${P} #overHud .bottom{animation:hRise .32s .7s steps(6) both}${P} #overHud .bottom .row{margin-top:8px!important}${P} #overBack{width:100%;min-height:48px;font-size:18px;padding:0 8px 6px}${P} #overWait:empty{display:none}
${P} #mini{border:0;border-radius:0;box-shadow:0 0 0 2px ${K},0 0 0 4px ${N[4]},0 0 0 6px ${K},0 0 0 8px ${N[8]};right:18px;top:calc(96px + env(safe-area-inset-top))}${L} #mini{right:auto;left:calc(74px + var(--sl));top:18px}${L} #ghostHud .title.banner{left:calc(204px + var(--sl))}
${P} .gtop{gap:8px}${P} #ghostFace{width:44px;height:44px;border:2px solid transparent;${lay('slot-f')};box-sizing:border-box;padding:2px}${P} .gtop b{font-size:18px}${P} #ghostFree{width:44px;height:44px;padding:0 0 6px}
${P} .gcards{display:grid;grid-template-columns:repeat(auto-fit,minmax(56px,1fr));gap:4px;padding:0;margin-top:10px;overflow:visible}${P} .gcards .gc{width:auto;border:2px solid transparent;${lay('card')};color:#fff;font-size:16px;line-height:16px;padding:4px 0 8px}${P} .gcards .gc img.hd{width:32px;height:32px}${P} .gcards .gc img.rk{width:auto;height:auto;right:-2px;top:-6px}${P} .gcards .gc.sel{${src('card-on')};color:#4a2418}${P} .gcards .gc.dead{${src('card-off')};color:${N[6]}}
${P} .gbar{margin-top:8px}${P} #ghostAll{width:100%;min-height:44px;font-size:16px;padding:0 8px 6px}${P} .gdid div{border:2px solid transparent;${lay('well')};font-size:16px;padding:4px 10px 8px}${P} :is(.gdid,.gl) small{color:${N[7]};font-size:14px}
${P} .haunts{gap:4px;margin-top:10px}${P} .haunts button{flex:1 1 0;width:auto;height:40px;border:2px solid transparent;${lay('b-navy')}}${P} .haunts button:active{transform:none;${src('b-navy-d')};padding-top:4px}
${P} #ghostList{display:grid;gap:4px}${P} #ghostList .gl{border:2px solid transparent;${lay('card')};display:grid;grid-template-columns:44px minmax(0,1fr);gap:0 10px;padding:6px 8px 10px;font-size:16px;line-height:1.1}${P} #ghostList .gl img.f{grid-row:1/4;width:44px;height:44px;padding:2px;border:2px solid transparent;${lay('slot')};box-sizing:border-box}${P} #ghostList .gl .who{color:#fff;font-size:18px;display:flex;justify-content:space-between;align-items:baseline;gap:8px}${P} #ghostList .gl .who small{color:${G[1]};letter-spacing:0}${P} #ghostList .gl .col{grid-column:2;display:flex;gap:6px;align-items:baseline;white-space:nowrap}${P} #ghostList .gl .col small{letter-spacing:0;flex:0 0 84px}${P} #ghostList .gl .col img{width:auto;height:14px;margin:0 2px 0 0}
${L} #ghostList{grid-template-columns:1fr 1fr}
/* ---------- how to play ---------- */
${P} #howModal p{font-size:16px;line-height:1.3;color:${N[8]};margin:0}${P} #howModal h4{margin:12px 0 4px;color:#fff;font-size:18px}${P} #howModal h4 img{margin:0}${P} #howRoles{display:grid;gap:4px}${P} #howModal .hr{border:2px solid transparent;${lay('card')};padding:6px 10px 10px 8px;gap:10px;font-size:16px;line-height:1.2;color:${N[8]}}${P} #howModal .hr b{font-size:18px;filter:brightness(1.35)}${P} #howModal .hr>img{flex:none;margin:2px 0 0}
${L} #howModal.on{display:grid;grid-template-columns:1fr 1fr;grid-template-rows:repeat(12,min-content) 1fr;column-gap:24px}${L} #howModal>*{grid-column:1}${L} #howModal>.mhead{grid-column:1/-1}${L} #howModal>h4:last-of-type{grid-column:2;grid-row:2;align-self:start;margin-top:0}${L} #howModal>#howRoles{grid-column:2;grid-row:2/14;margin-top:28px}${L} #howModal .hr{break-inside:avoid;margin-bottom:4px}${L} #howModal h4{break-after:avoid}
/* ---------- the lab's old lobby ---------- */
${P} #lobbyHud .logo small,${P} #homeHud .logo small{background:none;border:2px solid transparent;${lay('p-navy')};border-radius:0;font-size:14px;letter-spacing:3px;padding:1px 9px 4px 12px}
@media (prefers-reduced-motion:reduce){${P} :is(#loader>span:after,#homeCoins:after,#homeHud .bottom,#overHud .bottom,.title.banner:not(.place),.verdict,.card,.toast,#townToast,#chatBox,#chatLog>div,#chatPop,#talkMenu,.dport){animation:none!important}}
`;
  const st = document.createElement('style'); st.id = 'uihome';
  st.textContent = `#phone{${Object.keys(V).map(n => `--h-${n}:url(${U.url(n)})`).join(';')};${Object.keys(W).map(n => `--i-${n}:url(${url(n)})`).join(';')}}` + css; document.head.appendChild(st);

  /* ---------- who says it: a face beside each line of the chat, your own lines on the right ---------- */
  const skinOf = n => { try { for (const p of Object.values(NET.players || {})) if (p && p.n === n && SP[p.skin]) return p.skin; const p = PEOPLE.find(q => q.n === n); return p && p.skin; } catch (e) { return ''; } };
  const log = $('#chatLog'); let lines = 0;
  if (log) new MutationObserver(() => { const L_ = [...log.children]; L_.forEach((d, i) => { const n = (d.firstChild && d.firstChild.textContent || '').replace(/:$/, ''); if (n === 'You') d.classList.add('me'); else { const s = skinOf(n), f = s && face(s); if (f) d.style.setProperty('--f', `url(${f})`); } if (i === L_.length - 1 && L_.length !== lines) d.classList.add('new'); }); lines = L_.length; log.scrollTop = log.scrollHeight; }).observe(log, {childList: true});

  /* ---------- how to play: a picture beside each heading ---------- */
  const HI = {NIGHT: 'moon', DAWN: 'sun', DAY: 'chat', VOTE: 'vote', WINNING: 'trophy', ROLES: 'mafia'};
  document.querySelectorAll('#howModal h4').forEach(h => { const n = HI[h.textContent.trim()]; if (n && !h.querySelector('img')) h.insertAdjacentHTML('afterbegin', ic(n, 2, 'solo')); });

  /* ---------- life in the pictures: one plays when you touch it, and now and then one of the home screen's by itself ---------- */
  const still = matchMedia('(prefers-reduced-motion:reduce)'), home = $('#homeHud');
  if (window.icAnim && home) { const four = () => [...home.querySelectorAll('.btn.lob')]; home.addEventListener('pointerdown', e => { const b = e.target.closest('.btn,.hname,.gbtn'); if (b && !still.matches) icAnim(b); });
    let k = 0; setInterval(() => { if (still.matches || document.hidden || !home.classList.contains('on') || document.querySelector('.modal.on')) return; const L_ = four(); if (L_.length) icAnim(L_[k++ % L_.length]); }, 3400); }
})();
