/* ================= THE WINDOWS (23 Dec 2026) =================
   Chris: "Let's make the UI better... the UI to buy it looks really dull and amateur... catching a fish, all of these pop-ups, the map, the daily, the collection, the shop.
   I'd like to see what you can do to make the UI look really, really good with our pixel art style."
   One look for every window, built from his coin shop and his buttons: a metal frame with a gem in each corner, a coloured title plate that stays put while you scroll,
   a dark dithered inside, and cards with a lit edge. Everything sits on the buttons' own grid (one art pixel = 3 css pixels). The frame's pictures: tools/make_uikit.py.
   Then the Town Wheel (the big one in its window, its prizes, the show when you win) and the light rays behind a prize or a fish.
   Loaded right after theme.js. Its rules carry the id twice so they win over the navy theme, which always moves itself to the end of the page. */
(() => {
  const A = n => `url(assets/ui/${n}.png?v=${typeof JSV === 'undefined' ? 1 : JSV})`, K = '#0f0b1e';
  // the windows that fill the whole screen have their own looks
  const W = '#phone#phone .modal.panel:not(#flipModal):not(#slotModal):not(#bjModal):not(#knifeModal):not(#boardModal)';
  const card = (c, hi) => `border:2px solid ${K};border-radius:0;box-shadow:inset 0 0 0 2px ${c},inset 0 4px 0 ${hi || '#ffffff14'},inset 0 -4px 0 #0000002e;clip-path:polygon(2px 0,calc(100% - 2px) 0,calc(100% - 2px) 2px,100% 2px,100% calc(100% - 2px),calc(100% - 2px) calc(100% - 2px),calc(100% - 2px) 100%,2px 100%,2px calc(100% - 2px),0 calc(100% - 2px),0 2px,2px 2px)`;
  const st = document.createElement('style'); st.id = 'uikit';
  st.textContent = `
${W}{border:8px solid transparent!important;border-image:${A('frame-steel')} 60 fill/20px stretch!important;border-radius:0;background:#1d1639 ${A('inside')} 0 0/8px 176px repeat-x padding-box;box-shadow:none;filter:drop-shadow(0 6px 0 #0007);padding:0 12px 14px;image-rendering:pixelated}
${W}:is(#wheelModal,#shopModal,#dailyModal){border-image-source:${A('frame-gold')}!important}
#phone#phone .modal.panel{--pc:#5a48b0}#phone#phone #wheelModal{--pc:#c42f3c}#phone#phone #dailyModal{--pc:#2f8f52}#phone#phone #shopModal{--pc:#8b3fc4}#phone#phone #collModal{--pc:#2f6fc8}#phone#phone :is(#fishModal,#joeModal,#fishBookModal){--pc:#1b86ab}#phone#phone #questModal{--pc:#b8662a}
/* the title plate */
${W}>.mhead{position:sticky;top:0;z-index:6;margin:0 -12px 12px!important;padding:4px 8px 6px 12px;min-height:50px;box-sizing:border-box;align-items:center;gap:8px;background:var(--pc) ${A('plate')} 0 0/8px 38px repeat-x;box-shadow:0 3px 0 ${K},inset 0 2px 0 #ffffff3d,inset 0 -2px 0 #0000004d}
${W}>.mhead b{font:700 21px/1 "Pixelify Sans";letter-spacing:.5px;white-space:nowrap;color:#fff4c8;text-shadow:2px 0 ${K},-2px 0 ${K},0 2px ${K},0 -2px ${K},2px 2px ${K},-2px 2px ${K},2px -2px ${K},-2px -2px ${K},0 4px 0 ${K}}
${W}>.mhead .wal:has(.coinN),${W}>.mhead .invWal,#phone#phone #fishBookN{background:${K};color:#ffe9a8;padding:5px 9px 6px 7px;box-shadow:0 0 0 3px #00000040;clip-path:polygon(2px 0,calc(100% - 2px) 0,calc(100% - 2px) 2px,100% 2px,100% calc(100% - 2px),calc(100% - 2px) calc(100% - 2px),calc(100% - 2px) 100%,2px 100%,2px calc(100% - 2px),0 calc(100% - 2px),0 2px,2px 2px)}
.ukI{flex:none;display:flex;margin-right:2px;filter:drop-shadow(0 3px 0 ${K})}.ukI img{image-rendering:pixelated}
${W}>h3:first-child{margin-top:12px}${W}>.mhead b{text-align:left}
/* THE DARK BEHIND A WINDOW (his ask: "darken the background slightly when it shows the card, so it focuses on the card. Fade the background a bit darker and then fade back out when you cancel. Do this for any pop-up") */
.ukDim{position:absolute;inset:0;z-index:8;background:#070512;opacity:0;transition:opacity .26s ease-out;pointer-events:none}.hasUp.hasUp>.ukDim:not(.w){opacity:.52}
.ukDim.w{z-index:29}:is(.hasWinFx,#_x._x)>.ukDim.w{opacity:.9}#phone#phone #winFx{background:none}
/* nothing of the walking screen shows over a window */
#phone#phone:is(.hasWin,#_x._x._x) :is(#menuBtn,#chatBtn,#lakeCoins,#hallBar,#pqBtn,#mapBtn){visibility:hidden}
#phone#phone:not(.land) .modal.panel{max-height:calc(100% - 84px - env(safe-area-inset-top) - env(safe-area-inset-bottom))}#phone#phone.game:not(.land) .modal.panel{max-height:calc(100% - 28px - env(safe-area-inset-top) - env(safe-area-inset-bottom))}
#phone#phone #collModal .mhead{row-gap:6px}#phone#phone:not(.land) #collModal .mhead .ukI{display:none}#phone#phone:not(.land) #collModal .mhead{column-gap:5px}#phone#phone #collModal .mhead b{font-size:17px;letter-spacing:0}#phone#phone #collModal .mhead .invWal{margin:0 0 0 auto;font-size:13px;gap:2px;padding:4px 4px 5px;align-items:center}
#phone#phone .kpT .btn{min-height:40px;padding:4px 8px 8px}#phone#phone .dcard b{font-size:17px}
/* small headings: gold words and a line that runs out to the edge */
#phone#phone .kpH{display:flex;align-items:center;gap:9px;margin:16px 0 0;color:#ffd25e;opacity:1;font-size:14px;letter-spacing:2px}#phone#phone .kpH:after{content:"";flex:1;height:3px;background:#ffffff24;box-shadow:0 3px 0 ${K}}
/* cards */
#phone#phone :is(.dcard,.kpT,.jrod,.drow,.invRod,.plr){background-color:#3a2f6b;${card('#5a4b98')};padding:8px 10px}
#phone#phone :is(.dcard,.kpT,.jrod){margin-top:7px}
#phone#phone .jrod.on{background-color:#ffd25e;box-shadow:inset 0 0 0 2px #fff2a8,inset 0 -4px 0 #d39b2a}
#phone#phone :is(.dcard.done,.kpT.paid){background-color:#251d47;box-shadow:inset 0 0 0 2px #3a2f6b}
#phone#phone .kpT.all{background-color:#23467a;box-shadow:inset 0 0 0 2px #7fe0ff,inset 0 -4px 0 #00000033;color:#fff}
#phone#phone .kpT .kpB,#phone#phone .kpB{height:12px;border:2px solid ${K};border-radius:0;background:#16112b;overflow:hidden}#phone#phone .kpT .kpB i{background:#5fc46f;box-shadow:inset 0 2px 0 #a5e8a0}#phone#phone .kpT.all .kpB i{background:#46d8f2;box-shadow:inset 0 2px 0 #c4f6ff}
#phone#phone .dcard .dic{border:2px solid ${K};border-radius:0;background:#1f1842;box-shadow:inset 0 0 0 2px #4a3c85}
#phone#phone .ocard{background-color:#2f2658;${card('var(--rc,#5a4b98)')};padding:10px 6px 8px}
#phone#phone .ocard.lock{background-color:#1f1842;box-shadow:inset 0 0 0 2px #40366b}#phone#phone .ocard.lock em{background:#40366b;color:#a79fcb}
#phone#phone .ocard.sel{background-color:#4a3c85;box-shadow:inset 0 0 0 2px #ffd25e,inset 0 0 0 4px #ffffff30;padding-top:20px}
#phone#phone .ocard.sel:after{top:3px;left:3px;right:3px;transform:none;background:#ffd25e;color:#1a1430;border-radius:0;font-size:12px;line-height:15px;padding:0}
#phone#phone .ocard em{border-radius:0;margin:4px 0 0}
#phone#phone .rar{border-radius:0;border-width:3px;padding:1px 6px 2px}
#phone#phone .invS{background:#1a1437;${card('#2f2658', '#0000')}}#phone#phone .invS.f{background:#43367c;${card('#6a59ad')}}
#phone#phone #invMe{border:2px solid ${K};border-radius:0;background:#1a1437;box-shadow:inset 0 0 0 2px #4a3c85;overflow:hidden;flex:none}#phone#phone #invMe>:not(.ukRay){z-index:1}
#phone#phone #collModal #invTabs{border-radius:0;border-color:${K};background:#16112b;box-shadow:inset 0 0 0 2px #2f2658;padding:6px}
/* the light behind a prize */
.ukRay{position:absolute;inset:0;width:100%;height:100%;image-rendering:pixelated;pointer-events:none}
/* DAILY: seven days in a row, today lit up, the last one the big one */
#phone#phone #dailyModal .kpD{border:2px solid ${K};border-radius:0;background:#2f2658;box-shadow:inset 0 0 0 2px #4a3c85;opacity:1;padding:7px 0 8px;gap:4px}
#phone#phone #dailyModal .kpD.lock{color:#b7aede}#phone#phone #dailyModal .kpD.lock .pic{filter:brightness(.72)}
#phone#phone #dailyModal .kpD.done{background:#2a6b45;box-shadow:inset 0 0 0 2px #5fc46f}
#phone#phone #dailyModal .kpD.now{background:#ffd25e;color:#1a1430;box-shadow:inset 0 0 0 2px #fff6cf,inset 0 -4px 0 #d39b2a;animation:ukNow 1s steps(2) infinite}@keyframes ukNow{50%{transform:translateY(-3px)}}
#phone#phone #dailyModal .kpD:last-child:not(.done):not(.now){background:#5a2f8f;box-shadow:inset 0 0 0 2px #ffc93d;color:#ffe9a8}#phone#phone #dailyModal .kpD:last-child .pic{filter:none}
/* THE SHOP: a case stands in a pool of its own light */
#phone#phone .ccard{--cc:#ffc93d;border:2px solid ${K};border-radius:0;background:#241c44;box-shadow:inset 0 0 0 2px var(--cc),inset 0 -9px 0 #0000002e;padding:15px;margin-top:12px}
#phone#phone #ccCabin{--cc:#d98a45}#phone#phone .ccard.neon{--cc:#58e07a}
#phone#phone .ccard .ctop{position:relative;margin:-9px -9px 12px;padding:12px;background:#3a2f6b;box-shadow:0 3px 0 ${K};overflow:hidden}#phone#phone .ccard .ctop>*:not(.ukRay){position:relative;z-index:1}
#phone#phone .ccard .cinfo b{font-size:22px;text-shadow:2px 0 ${K},-2px 0 ${K},0 2px ${K},0 -2px ${K},0 4px 0 ${K}}
#phone#phone .cin{border-top:3px solid ${K};box-shadow:inset 0 2px 0 #ffffff14;padding-top:12px}#phone#phone .cin>small{color:#ffd25e;opacity:1}
#phone#phone .crow img{border:2px solid var(--rc);border-radius:0;background:#1a1437;box-shadow:0 0 0 0 #000}
/* A FISH ON THE LINE */
#phone#phone #fishModal{text-align:center}#phone#phone #fishModal .mhead{text-align:left}
#phone#phone #fcStage{width:auto;margin:0 0 12px;padding:18px 0 15px;border:2px solid ${K};border-radius:0;background:#1c4f8a;box-shadow:inset 0 0 0 2px var(--rc),inset 0 0 0 4px ${K};overflow:hidden}
#phone#phone #fcStage #fcCv{position:relative;z-index:1;filter:drop-shadow(0 6px 0 #0b1c3c80)}
#phone#phone #fcTag{right:12px;top:12px;z-index:2;transform:none;border:2px solid ${K};border-radius:0;box-shadow:inset 0 2px 0 #ff9a92;font-size:15px;padding:3px 9px 4px;animation:ukNow .8s steps(2) infinite}
#phone#phone #fcName{font-size:30px;line-height:1;margin:0 0 10px;text-shadow:2px 0 ${K},-2px 0 ${K},0 2px ${K},0 -2px ${K},2px 2px ${K},-2px 2px ${K},0 4px 0 ${K}}
#phone#phone #fcInfo{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin:0 0 4px}
.fcC{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;min-height:54px;background:#2f2658;box-sizing:border-box;${card('#4a3c85')};padding:7px 4px 8px}
.fcC small{font:700 12px/1 "Pixelify Sans";letter-spacing:1px;color:#b7aede}.fcC b{display:flex;align-items:center;gap:4px;font:700 18px/1 "Pixelify Sans";color:#fff}
#phone#phone #fishModal .row .btn{flex:1;font-size:19px;padding:9px 8px 13px}
#phone#phone .fcard.lock canvas{opacity:.75}
/* THE MAP */
#phone#phone #tmapModal{--pc:#2f8f52}#phone#phone #tmapInfo{background:#2f2658;${card('#5a4b98')};padding:9px 11px}
/* THE TALK BOX and everything that shares its look: notices, who won what, the counters, the clock ("the dialog box and whatever uses that box... even the time, even when someone wins something on the wheel, the gold counter, the crystal counter") */
#phone#phone .cap span{border:8px solid transparent;border-image:${A('plate-gold-2')} 24 fill/8px stretch;border-radius:0;background:none;box-shadow:none;padding:4px 11px 7px;color:#fff;text-shadow:0 2px 0 ${K}}
#phone#phone .cap span.bad{border-image-source:${A('plate-red-2')}}#phone#phone .cap span.good{border-image-source:${A('plate-green-2')}}
#phone#phone #townToast{border:6px solid transparent;border-image:${A('plate-gold')} 18 fill/6px stretch;border-radius:0;background:none;box-shadow:none;padding:1px 8px 4px;text-shadow:0 2px 0 ${K}}#phone#phone #townToast.bad{border-image-source:${A('plate-red')}}#phone#phone #townToast.good{border-image-source:${A('plate-green')}}#phone#phone #townToast.ynpill{color:#ffd25e}
#phone#phone :is(#wheelPop,#casePop){border:6px solid transparent;border-image:${A('plate-gold')} 18 fill/6px stretch;border-radius:0;background:none;box-shadow:none;padding:2px 9px 5px 3px;gap:9px;text-shadow:0 2px 0 ${K}}#phone#phone :is(#wheelPop,#casePop) small{letter-spacing:2px;margin-bottom:2px}
#phone#phone .lchip{border:6px solid transparent;border-image:${A('plate-steel')} 18 fill/6px stretch;border-radius:0;background:none;box-shadow:none;height:38px;min-width:38px;padding:0 5px 3px;box-sizing:border-box;justify-content:center;color:#ffe9a8;text-shadow:0 2px 0 ${K}}
#phone#phone #hudClock{border:6px solid transparent;border-image:${A('plate-steel')} 18 fill/6px stretch;border-radius:0;background:none;box-shadow:none;right:9px;top:calc(9px + env(safe-area-inset-top));height:36px;box-sizing:border-box;display:flex;align-items:center;gap:5px;padding:0 5px 2px 2px;font-size:18px;line-height:1;text-shadow:0 2px 0 ${K}}#hudClock canvas{width:22px;height:22px;margin:-6px 0;image-rendering:pixelated}
#phone#phone .toast.panel{border:6px solid transparent;border-image:${A('plate-gold')} 18 fill/6px stretch;border-radius:0;background:none;box-shadow:none!important;padding:4px 10px 7px;color:#fff}
/* THE TOWN WHEEL */
#phone#phone #wheelModal{overflow-y:auto}
#wheelStage{position:relative;width:333px;max-width:100%;margin:-3px auto 3px;overflow:hidden}
#phone#phone #wheelCv{display:block;width:100%;height:auto;margin:0;image-rendering:pixelated}
#phone#phone #wheelRes{min-height:0;margin:0 0 8px}#phone#phone #wheelRes:empty{display:none}
#phone#phone #wheelOdds{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin:0}
.whP{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:3px;min-height:66px;min-width:0;box-sizing:border-box;background:var(--b,#2f2658);${card('var(--rc)')};padding:8px 3px 8px}
.whP .a{height:30px;display:flex;align-items:center;justify-content:center}.whP img{image-rendering:pixelated;display:block}.whP .a img.h{width:36px;height:36px;object-fit:contain;margin:-6px 0 0}
.whP b{font:700 13px/1 "Pixelify Sans";color:#fff;white-space:nowrap}.whP i{font:700 12px/1 "Pixelify Sans";font-style:normal;color:var(--rc)}
.whP.jk{grid-column:span 2;--b:#7a1f36;flex-direction:row;gap:9px;justify-content:center;overflow:hidden}.whP.jk>*:not(.ukRay){position:relative;z-index:1}.whP.jk .t{display:flex;flex-direction:column;gap:5px;align-items:flex-start}.whP.jk b{font-size:24px;color:#ffd25e;text-shadow:2px 0 ${K},-2px 0 ${K},0 2px ${K},0 -2px ${K},0 4px 0 ${K}}.whP.jk small{font:700 12px/1 "Pixelify Sans";letter-spacing:2px;color:#ffe9a8}
.whP.won{animation:whWon .9s steps(2) 3}@keyframes whWon{50%{box-shadow:inset 0 0 0 4px #fff}}
#phone#phone #wheelModal>.row{position:sticky;bottom:-14px;z-index:5;margin:10px -12px -14px!important;padding:9px 12px 12px;background:#1d1639;box-shadow:0 -3px 0 ${K};gap:8px}
#phone#phone #wheelSpin{flex:1;font-size:23px;min-height:54px;padding:8px 10px 13px}
#wheelWin{position:absolute;inset:0;display:none;align-items:center;justify-content:center;flex-direction:column;background:#120d26ec;cursor:pointer}#wheelWin.on{display:flex}
#wheelWin>*:not(.ukRay){position:relative;z-index:1}#wheelWin .big{height:96px;display:flex;align-items:center;animation:whPop .5s steps(6) both}#wheelWin .big img{image-rendering:pixelated}
#wheelWin .amt{font:700 54px/1 "Pixelify Sans";color:#ffd25e;text-shadow:3px 0 ${K},-3px 0 ${K},0 3px ${K},0 -3px ${K},3px 3px ${K},-3px 3px ${K},0 8px 0 ${K};margin-top:6px;animation:whPop .5s .12s steps(6) both}
#wheelWin .wd{font:700 21px/1 "Pixelify Sans";letter-spacing:3px;color:#fff;text-shadow:2px 0 ${K},-2px 0 ${K},0 2px ${K},0 -2px ${K},0 4px 0 ${K};margin-top:12px;animation:whPop .5s .2s steps(6) both}
@keyframes whPop{0%{transform:scale(0)}65%{transform:scale(1.25)}100%{transform:scale(1)}}
/* sideways */
#phone.land#phone #wheelModal.on{display:grid;grid-template-columns:auto minmax(0,1fr);grid-template-rows:auto auto auto 1fr;column-gap:15px;overflow:hidden auto}
#phone.land#phone #wheelModal .mhead{grid-column:1/3;grid-row:1}#phone.land#phone #wheelStage{grid-column:1;grid-row:2/5;width:222px;margin:0}
#phone.land#phone #wheelOdds{grid-column:2;grid-row:2;grid-template-columns:repeat(6,1fr)}#phone.land#phone #wheelRes{grid-column:2;grid-row:3}#phone.land#phone #wheelModal>.row{grid-column:2;grid-row:4;align-self:start;position:static;background:none;box-shadow:none;margin:9px 0 0!important;padding:0}
#phone.land#phone #fishModal.on{display:grid;grid-template-columns:1fr 1fr;grid-template-rows:auto auto auto 1fr;column-gap:14px;width:min(620px,calc(100% - 28px))!important}#phone.land#phone #fishModal .mhead{grid-column:1/3}#phone.land#phone #fcStage{grid-row:2/5;margin:0;display:flex;align-items:center;justify-content:center}#phone.land#phone #fishModal>:not(.mhead):not(#fcStage){grid-column:2}
#phone.land#phone:not(.game) .modal.panel:not(#collModal){bottom:46px!important;max-height:calc(100% - 56px)}
@media (prefers-reduced-motion:reduce){#phone#phone #dailyModal .kpD.now,#phone#phone #fcTag{animation:none}}`;
  document.head.appendChild(st);

  /* ---------- the dark sheet: one in every box that holds windows (some windows are made later) ---------- */
  const dims = () => { for (const m of document.querySelectorAll('.modal')) { const p = m.parentElement; if (p && !p.querySelector(':scope>.ukDim:not(.w)')) { const d = document.createElement('div'); d.className = 'ukDim'; p.prepend(d); } } }; dims(); setTimeout(dims, 1500); setInterval(dims, 5000);
  { const w = document.querySelector('#winFx'); if (w) { const d = document.createElement('div'); d.className = 'ukDim w'; w.before(d); } }

  /* ---------- WHAT IS OPEN, AS CLASSES (23 Dec 2026) ----------
     The styles used to ask the page itself: "is there an open window anywhere inside?" (:has). The browser then looked through the whole page again at every little change, a third of all the work on a phone.
     Now the answer is written on #phone once, when a class changes. (In the styles :is(.hasX,#_x._x) weighs exactly what the :has it replaced did, so nothing else shifts) */
  { const ph = document.querySelector('#phone'), hud = document.querySelector('#townHud'), hall = document.querySelector('#hallLine'), set = (e, c, on) => { if (e && e.classList.contains(c) !== on) e.classList.toggle(c, on); };
    const Q = [['hasChat', () => on('chatBox')], ['hasModal', () => any(MD)], ['hasWin', () => any(MD, 'menuModal')], ['hasPq', () => on('pqBtn')], ['hasLoad', () => { const e = id('loader'); return !!e && ph.contains(e) && !e.classList.contains('off'); }], ['hasHbar', () => on('hbarT')],
      /* (1 Jan 2027, Chris: "a lot of frame stuttering now in this new update ... mostly in the town") the new menus had asked #phone:has(...) again, and a name or a toast coming up cost 37 times what it did. NEVER :has() on #phone: write it here.
         hasBk = the book is open, hasHd = one of the game's own screens (not the town's), hasFx = a big show */
      ['hasBk', () => any(BK)], ['hasHd', () => ['home', 'lobby', 'cabin', 'vote', 'talk', 'night', 'dawn', 'watch', 'over', 'limbo', 'ghost'].some(k => top(k + 'Hud'))], ['hasFx', () => ['winFx', 'buyFx', 'caseFx'].some(top)]];
    /* looked up by name and by class, never by a search of the whole page: this runs all the time (1 Jan 2027, it was a hiccup every 0.7 s). Each line of Q is now: the class, and how to tell */
    const id = k => document.getElementById(k), on = k => { const e = id(k); return !!e && e.classList.contains('on'); }, top = k => { const e = id(k); return !!e && e.parentElement === ph && e.classList.contains('on'); }, MD = ph.getElementsByClassName('modal'), BK = ph.getElementsByClassName('bk'), any = (L, no) => { for (let i = 0; i < L.length; i++) if (L[i].classList.contains('on') && L[i].id !== no) return true; return false; }, DIM = document.getElementsByClassName('ukDim');
    const kid = (p, t) => { for (let e = p.firstElementChild; e; e = e.nextElementSibling) if (t(e)) return true; return false; };
    const look = () => { for (const [c, t] of Q) set(ph, c, t()); for (let i = 0; i < DIM.length; i++) { const d = DIM[i], p = d.parentElement; if (!p) continue; if (d.classList.contains('w')) set(p, 'hasWinFx', kid(p, e => e.id === 'winFx' && e.classList.contains('on'))); else set(p, 'hasUp', kid(p, e => e.classList.contains('modal') && e.classList.contains('on'))); } };
    const words = () => { set(hud, 'hasHall', !!(hall && hall.firstChild)); set(ph, 'hasCap', [...document.querySelectorAll('.cap span')].some(e => e.firstChild));
      /* somebody is talking: the stick goes away until they are done (29 Dec 2026, his ask). A hint you read while you walk (SAY.free) leaves it */
      const tc = document.querySelector('#talkCap'); set(ph, 'hasTalk', !!(tc && tc.firstChild) && !(typeof SAY !== 'undefined' && SAY.free)); };
    /* only when something on the list above opened or closed, not for every class anywhere (1 Jan 2027, the stutter) */
    const ONE = /^(chatBox|pqBtn|loader|hbarT|winFx|buyFx|caseFx|\w+Hud)$/, big = e => e !== ph && (e.classList.contains('modal') || e.classList.contains('bk') || ONE.test(e.id));
    new MutationObserver(L => { if (L.some(m => big(m.target))) look(); }).observe(ph, {subtree: true, attributes: true, attributeFilter: ['class']});
    const wo = new MutationObserver(words), seen = new Set(), watch = () => { for (const e of [hall, ...document.querySelectorAll('.cap')]) if (e && !seen.has(e)) { seen.add(e); wo.observe(e, {childList: true, subtree: true, characterData: true}); } look(); words(); };
    watch(); setInterval(watch, 700); window.uiFlags = watch; }

  /* ---------- a little picture on each title plate ---------- */
  const ICON = {wheelModal: 'wheel', dailyModal: 'giftbig', shopModal: 'case', collModal: 'bag', fishModal: 'rod', joeModal: 'rod', fishBookModal: 'notes', questModal: 'note', tmapModal: 'map', playersModal: 'players', spyModal: 'notes', friendsModal: 'players'};
  for (const [id, n] of Object.entries(ICON)) { const b = document.querySelector('#' + id + '>.mhead>b'); if (b && typeof ic === 'function') b.insertAdjacentHTML('beforebegin', '<span class="ukI">' + ic(n, 2, 'solo') + '</span>'); }

  /* ---------- the title makes room: a full purse never pushes the closing cross out of the window (Joe, the Blacksmith; small phones: the wheel) ---------- */
  { const st = document.createElement('style'); st.textContent = '.mhead.two{flex-wrap:wrap;row-gap:6px}.mhead.two>b{order:1;flex:1 1 calc(100% - 110px)}.mhead.two>.btn{order:2}.mhead.two>:not(b):not(.btn):not(.ukI){order:3}.mhead>.btn{flex:none}'; document.head.appendChild(st);
    const fit = h => { const b = h.querySelector(':scope>b'), x = [...h.querySelectorAll(':scope>.btn')].pop(); if (!b || !x || !h.clientWidth) return; const over = () => x.offsetLeft + x.offsetWidth > (x.offsetParent === h ? h.clientWidth : h.offsetLeft + h.offsetWidth) - 6;
      h.classList.remove('two'); b.style.removeProperty('font-size'); for (const s of [19, 17, 15]) { if (!over()) return; b.style.setProperty('font-size', s + 'px', 'important'); } if (over()) { b.style.removeProperty('font-size'); h.classList.add('two'); } };
    const ro = new ResizeObserver(L => new Set(L.map(e => e.target.closest('.mhead'))).forEach(h => h && fit(h))), seen = new WeakSet(), add = () => document.querySelectorAll('.modal>.mhead').forEach(h => { if (seen.has(h)) return; seen.add(h); ro.observe(h); for (const c of h.children) if (c.tagName !== 'B') ro.observe(c); });
    add(); new MutationObserver(add).observe(document.querySelector('#phone'), {childList: true}); }

  /* ---------- light rays in blocks: they turn one small step at a time ---------- */
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  function rays(cv, hex, turn, cy) { const w = Math.max(8, Math.round(cv.clientWidth / 3)), h = Math.max(8, Math.round(cv.clientHeight / 3)); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    const x = cv.getContext('2d'), im = x.createImageData(w, h), d = im.data, [r, g, b] = rgb(hex), X = w / 2 - .5, Y = h * (cy || .5) - .5, far = Math.hypot(X, Math.max(Y, h - Y));
    for (let py = 0; py < h; py++) for (let px = 0; px < w; px++) { const dx = px - X, dy = py - Y, q = Math.hypot(dx, dy), a = ((Math.atan2(dy, dx) + turn) / (Math.PI * 2) * 12 % 1 + 1) % 1, on = a < .5, dit = (px + py) & 1, k = q / far, o = (py * w + px) * 4;
      const v = q < h * .2 ? .5 : q < h * .27 ? (dit ? .5 : .28) : on ? (k < .55 ? .3 : k < .8 ? (dit ? .3 : .1) : .1) : 0; d[o] = r; d[o + 1] = g; d[o + 2] = b; d[o + 3] = v * 255; }
    x.putImageData(im, 0, 0); }
  window.ukRays = rays;
  const LIVE = [];   // [the canvas, its colour, where its middle is]
  const ray = (box, hex, cy) => { const c = document.createElement('canvas'); c.className = 'ukRay'; box.prepend(c); const o = {c, hex, cy}; LIVE.push(o); return o; };
  let step = 0; setInterval(() => { step++; for (const o of LIVE) if (o.c.isConnected && o.c.offsetParent) rays(o.c, typeof o.hex === 'function' ? o.hex() : o.hex, step * .035, o.cy); }, 110);
  { const s = $('#fcStage'); if (s) ray(s, () => { const c = s.style.getPropertyValue('--rc'); return /^#[0-9a-f]{6}$/i.test(c) ? c : '#7ec4ff'; }); }
  for (const [id, c] of [['ccMafia', '#ffc93d'], ['ccCabin', '#ff9a4a'], ['ccClick', '#58e07a']]) { const t = $('#' + id + ' .ctop'); if (t) ray(t, c); }
  { const t = $('#invMe'); if (t) ray(t, '#6a59ff', .58); }

  /* ---------- the clock: a little sun or moon beside the time ---------- */
  { const el = $('#hudClock'); if (el) { const cv = mk(11, 11), t = document.createElement('span'); el.textContent = ''; el.append(cv, t); window.ukClock = c => { if (t.textContent !== c.text) t.textContent = c.text; const n = c.night ? 1 : 0; if (ukClock.n === n) return; ukClock.n = n; const x = cv.getContext('2d'); x.clearRect(0, 0, 11, 11);
    const S = n ? ['...KKKKK...', '..KWWWKK...', '.KWWWK.....', 'KWWWK......', 'KWWWK......', 'KWWWK......', 'KWWWWK...K.', 'KVWWWWKKKWK', '.KVWWWWWVK.', '..KVVVVVK..', '...KKKKK...'] : ['....KYK....', '.KK.KYK.KK.', '.KYKKKKKYK.', '..KKYYYKK..', 'KKKYWWYYKKK', 'YYKYWYYGKYY', 'KKKYYYYGKKK', '..KKGGGKK..', '.KYKKKKKYK.', '.KK.KYK.KK.', '....KYK....'];
    S.forEach((r, y) => [...r].forEach((h, i) => { const k = {K, Y: '#ffd25e', W: '#fffbe0', G: '#e08a1e', V: '#a9b6f0'}[h]; if (k) { x.fillStyle = k; x.fillRect(i, y, 1, 1); } })); }; } }

  /* ---------- the fish card: what it is, how long, what it is worth ---------- */
  if (typeof fishCard === 'function') { const f0 = fishCard; fishCard = function (i, cm, gain) { const R = f0.apply(this, arguments), F = FISHES[i], c = F.rar === 'junk' ? '#c9c2e6' : FISH_RC[F.rar];
    $('#fcInfo').innerHTML = `<div class="fcC"><small>TYPE</small><b style="color:${c}">${F.rar === 'secret' ? 'Secret' : F.rar[0].toUpperCase() + F.rar.slice(1)}</b></div><div class="fcC"><small>SIZE</small><b>${cm} cm</b></div><div class="fcC"><small>WORTH</small><b>${ic('coin', 2)}${nf(fishPay(gain))}</b></div>`; return R; }; }

  /* ---------- THE TOWN WHEEL, big ---------- */
  const TAU = Math.PI * 2, R = 52, CX = 55, CY = 63, IM = {};
  const cryI = () => typeof CRY_ICON !== 'undefined' ? CRY_ICON : null;
  const img = src => { if (!src) return null; if (!IM[src]) { IM[src] = new Image(); IM[src].src = src; } return IM[src].complete && IM[src].width ? IM[src] : null; };
  const spr = (rows, C) => { const c = mk(rows[0].length, rows.length), x = c.getContext('2d'); rows.forEach((r, y) => [...r].forEach((h, i) => { if (C[h]) { x.fillStyle = C[h]; x.fillRect(i, y, 1, 1); } })); return c; };
  const CROWN = spr(['.K...K...K.', 'KYK.KYK.KYK', 'KYYKYYYKYYK', 'KYYYYYYYYYK', 'KYRYYWYYRYK', 'KGGGGGGGGGK', 'KKKKKKKKKKK'], {K: '#1a1430', Y: '#ffe45c', G: '#e08a1e', R: '#e23b4e', W: '#ffffff'});
  const STAR = spr(['....K....', '...KYK...', '...KYK...', 'KKKYYYKKK', 'KYYWYYYYK', '.KYYYYGK.', '.KYYGYGK.', 'KYGK.KGYK'.replace('.', 'K'), 'KKK...KKK'], {K: '#1a1430', Y: '#ffe45c', G: '#e08a1e', W: '#ffffff'});
  const SHARDI = spr(['..KK.', '.KWCK', 'KWCDK', 'KCDK.', '.KK..'], {K: '#1a1430', W: '#eaffff', C: '#6fe3ff', D: '#2f9fd6'});
  /* who stands for each kind of outfit: one you do not have yet, if there is one */
  const who = rar => { const L = SKINS.filter(s => s.rar === rar), n = L.find(s => !OWNED.has(s.id)) || L[0]; return n ? n.id : null; };
  let REP = {}; const reps = () => { for (const r of ['common', 'rare', 'epic', 'legendary']) REP[r] = who(r); };
  const out = (x, s, X, Y, c) => { x.fillStyle = '#1a1430'; for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, -1], [-1, 1], [1, 1]]) pxText(x, s, X + a, Y + b); x.fillStyle = c; pxText(x, s, X, Y); };
  const lit = (c, k) => c.map(v => Math.max(0, Math.min(255, Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k)))));
  const SH = new Map(); let bul = 0, tik = 0, lastSeg = 0;
  function paint(a) {
    const n = 2 * R + 1, c = paint.c || (paint.c = mk(n, n)), x = c.getContext('2d'), id = paint.id || (paint.id = x.createImageData(n, n)), d = id.data, KK = [26, 20, 48];
    if (!paint.g) { paint.g = new Float32Array(n * n * 2); for (let y = 0; y < n; y++) for (let i = 0; i < n; i++) { const j = (y * n + i) * 2; paint.g[j] = Math.hypot(i - R, y - R); paint.g[j + 1] = Math.atan2(y - R, i - R) / TAU; }
      for (const s of WSEG) SH.set(s, [s.rgb, lit(s.rgb, .22), lit(s.rgb, -.2), lit(s.rgb, .45)]); }
    const a1 = a / TAU, G = paint.g, L = WSEG.length;
    for (let j = 0, p = 0; p < n * n; p++, j += 4) { const r = G[p * 2]; let q;
      if (r > R + .3) { d[j + 3] = 0; continue; }
      if (r > R - .9 || (r > R - 7.6 && r <= R - 6.6)) q = KK;
      else if (r > R - 6.6) { const up = (p % n) + (p / n | 0) < n; q = r > R - 2 ? (up ? [255, 236, 150] : [214, 140, 40]) : r < R - 5.6 ? (up ? [176, 104, 28] : [122, 66, 22]) : [232, 164, 44]; }
      else if (r < 10) { q = r > 8.9 ? KK : r > 7.6 ? [255, 226, 120] : r > 3.4 ? [232, 164, 44] : r > 2.3 ? KK : [255, 246, 200]; }
      else { const f = ((G[p * 2 + 1] - a1) % 1 + 1) % 1; let s = WSEG[L - 1]; for (let k = 0; k < L; k++) if (f < WSEG[k].s1) { s = WSEG[k]; break; } const C = SH.get(s), e0 = (f - s.s0) * TAU * r, e1 = (s.s1 - f) * TAU * r;
        q = Math.min(e0, e1) < .55 ? KK : r > R - 9.4 ? C[2] : e0 < 1.7 ? C[3] : r > 30 ? C[1] : r > 27 && ((p % n) + (p / n | 0)) % 2 ? C[1] : C[0]; }
      d[j] = q[0]; d[j + 1] = q[1]; d[j + 2] = q[2]; d[j + 3] = 255; }
    x.putImageData(id, 0, 0);
    const at = (m, r, im, dy) => { if (im) x.drawImage(im, Math.round(R + Math.cos(m) * r - im.width / 2), Math.round(R + Math.sin(m) * r - im.height / 2 + (dy || 0))); };
    for (const g of WSEG.slice().sort((p, q) => (q.kind === 'o') - (p.kind === 'o'))) { const m = a + TAU * (g.s0 + g.s1) / 2, ca = Math.cos(m), sa = Math.sin(m);
      if (g.kind === 'c' && g.v >= 2500) at(m, 37, CROWN);
      else if (g.kind === 'c') { const s = String(g.v), X = R + ca * 33, Y = R + sa * 33; const im = icImg('coin'); if (im.complete && im.width) x.drawImage(im, Math.round(X - 5), Math.round(Y - 9), 10, 10); out(x, s, Math.round(X - (s.length * 4 - 1) / 2), Math.round(Y + 2), '#fff'); }
      else if (g.kind === 'y') at(m, 36, cryI());
      else if (g.kind === 's') at(m, 34, SHARDI);
      else if (g.kind === 'b') { const im = img('assets/fishing/bait.png?v=' + BUILD); if (im) at(m, 33, im); }
      else if (g.v === 'legendary') at(m, 36, STAR);
      else { const im = img(face(REP[g.v])); if (im) { const k = im.width > 24 ? im.width / Math.round(im.width / 20) : im.width, w = Math.min(20, im.width), h = Math.round(im.height * w / im.width); x.imageSmoothingEnabled = false; x.drawImage(im, Math.round(R + ca * 33 - w / 2), Math.round(R + sa * 33 - h / 2), w, h); } } }
    return c; }
  window.wheelBig = dt => { const cv = $('#wheelCv'), x = cv.getContext('2d'), Wh = WL.wheel, t = performance.now(); if (!REP.common) reps(); x.clearRect(0, 0, cv.width, cv.height);
    x.fillStyle = '#0f0b1e66'; for (let y = -R; y <= R; y++) { const w = Math.floor(Math.sqrt(R * R - y * y)); x.fillRect(CX - w, CY + y + 3, w * 2 + 1, 1); }
    x.drawImage(paint(Wh.a), CX - R, CY - R);
    // the bulbs stay where they are; while it spins the light runs round, else every other one is lit
    const N = 20, run = Wh.busy ? Math.floor(t / 60) : Math.floor(t / 450); for (let i = 0; i < N; i++) { const b = i / N * TAU - Math.PI / 2 + TAU / N / 2, X = Math.round(CX + Math.cos(b) * (R - 3.6)), Y = Math.round(CY + Math.sin(b) * (R - 3.6)), on = Wh.busy ? (i - run % N + N) % N % 5 < 2 : (i + run) % 2 === 0;
      x.fillStyle = on ? '#fffbe0' : '#a8651f'; x.fillRect(X - 1, Y, 3, 1); x.fillRect(X, Y - 1, 1, 3); if (on) { x.fillStyle = '#fff'; x.fillRect(X, Y, 1, 1); } }
    // the pointer: it is knocked up a pixel by every slice that goes past
    const seg = WSEG.findIndex(s => (((-.25 - Wh.a / TAU) % 1 + 1) % 1) < s.s1); if (seg !== lastSeg) { lastSeg = seg; tik = .07; } tik = Math.max(0, tik - (dt || .016)); const u = Wh.busy && tik > 0 ? -2 : 0;
    x.fillStyle = '#1a1430'; for (let r = 0; r < 12; r++) { const w = r < 5 ? 8 : 8 - (r - 4); x.fillRect(CX - w, 2 + r + u, w * 2 + 1, 1); } x.fillRect(CX - 1, 14 + u, 3, 1);
    for (let r = 0; r < 11; r++) { const w = r < 4 ? 7 : 7 - (r - 3); if (w < 0) break; x.fillStyle = r === 0 ? '#ff9a92' : '#e23b4e'; x.fillRect(CX - w, 3 + r + u, w * 2 + 1, 1); x.fillStyle = '#a3203a'; x.fillRect(CX + w - 1, 3 + r + u, 2, 1); }
    x.fillStyle = '#ffd25e'; x.fillRect(CX - 1, 5 + u, 3, 3); x.fillStyle = '#fff'; x.fillRect(CX - 1, 5 + u, 1, 1); };

  /* the prizes, with how often each one comes */
  const sum = f => WHEEL.filter(f).reduce((t, w) => t + w[2], 0), col = f => { const s = WSEG.find(f); return 'rgb(' + lit(s.rgb, .25).join(',') + ')'; };
  let RAYJ = null;
  function prizes() { reps(); const cI = n => ic('coin', n, 'solo'), P = [];
    const p = (k, f, wf, art, name) => P.push(`<div class="whP" data-k="${k}" style="--rc:${col(wf)}"><span class="a">${art}</span><b>${name}</b><i>${sum(f)}%</i></div>`), coin = v => p('c' + v, w => w[0] === 'c' && w[1] === v, s => s.kind === 'c' && s.v === v, cI(v > 250 ? 3 : 2), nf(v));
    const J = Math.max(...WHEEL.filter(w => w[0] === 'c').map(w => w[1]));
    P.push(`<div class="whP jk" data-k="c${J}" style="--rc:#ffc93d"><span class="a"><img src="${CROWN.toDataURL()}" style="width:44px" alt=""></span><span class="t"><small>JACKPOT</small><b>${nf(J)}</b></span><i>${sum(w => w[1] === J)}%</i></div>`);
    p('y', w => w[0] === 'y', s => s.kind === 'y', cryImg(3), 'Crystal');
    for (const r of ['legendary', 'epic', 'rare', 'common']) p('o' + r, w => w[1] === r, s => s.v === r, `<img class="h" src="${face(REP[r])}" alt="">`, r[0].toUpperCase() + r.slice(1));
    coin(500); coin(250); coin(100);
    p('s', w => w[0] === 's', s => s.kind === 's', window.shardImg ? shardImg(5) : '', 'Shard'); p('b', w => w[0] === 'b', s => s.kind === 'b', FISH_BAIT_IMG, 'x' + WHEEL.find(w => w[0] === 'b')[1]);
    const box = $('#wheelOdds'); box.innerHTML = P.join(''); if (RAYJ) LIVE.splice(LIVE.indexOf(RAYJ), 1); RAYJ = ray(box.querySelector('.jk'), '#ffc93d'); }
  const u0 = wheelUI; wheelUI = function () { u0(); const box = $('#wheelOdds'), sig = [...OWNED].length + ''; if (!box.querySelector('.whP') || prizes.sig !== sig) prizes.sig = sig; prizes(); };

  /* you won: the prize jumps out of the wheel */
  let shut = 0; const WW = $('#wheelWin'); window.wheelShut = () => { clearTimeout(shut); WW.classList.remove('on'); WW.innerHTML = ''; }; WW.onclick = () => wheelShut();
  window.wheelShow = g => { const J = g.kind === 'c' && g.v >= 2500, c = J || g.kind === 'c' ? '#ffc93d' : g.kind === 'b' ? '#ff9a4a' : '#7fe0ff';
    const art = J ? `<img src="${CROWN.toDataURL()}" style="width:132px" alt="">` : g.kind === 'c' ? ic('coinbig', g.v >= 500 ? 5 : 4, 'solo') : g.kind === 'y' ? cryImg(9) : g.kind === 's' ? shardImg(15) : FISH_BAIT_IMG.replace('class="bic"', 'style="width:96px"');
    WW.innerHTML = `<span class="big">${art}</span><span class="amt">+${nf(g.v)}</span>${J ? '<span class="wd">JACKPOT</span>' : g.kind === 'y' ? '<span class="wd">CRYSTAL</span>' : g.kind === 's' ? '<span class="wd">CRYSTAL SHARD</span>' : g.kind === 'b' ? '<span class="wd">BAIT</span>' : ''}`;
    while (LIVE.some(o => o.win)) LIVE.splice(LIVE.findIndex(o => o.win), 1); ray(WW, c).win = 1; WW.classList.add('on'); if (J || g.kind === 'y') winSound('legendary', .1);
    const t = document.querySelector(`.whP[data-k="${g.kind === 'c' ? 'c' + g.v : g.kind}"]`); if (t) t.classList.add('won'); clearTimeout(shut); shut = setTimeout(wheelShut, J ? 5200 : 2800); };

  /* ================= ONE HOME FOR EVERY BUTTON (23 Dec 2026) =================
     Chris: "clean up the buttons... the ones on the side with the chat and the leaderboard, and then the bottom. Some scenes have it mixed up, even horizontal... use psychology to use the best placements."
     The same places in every scene, upright and sideways:
       top left      Menu, Chat, Quest (the forest map under it)      who and what next
       top right     the clock, then coins and whatever you carry
       bottom row    Inventory, Map, Shop, Daily                      places to go; the ends are the ones you notice first
       beside it     left: Decorate; right: Mafia, or at the water the fish book / stop
       right thumb   A = what you can do right here; a second one goes above it (B), the car and jetpack always there
     The Leaderboard and Players moved into the Menu. A button never moves once it is showing. */
  const hs = document.createElement('style'); hs.id = 'ukHud';
  const ON = '#phone#phone:not(.seaFight):not(.krCut):not(.pqCut):not(.smCut):not(.bossCut):not(.ukBusy)', SQ = 'width:48px!important;height:48px!important;flex:none!important;margin:0!important;padding:0!important;border:0!important;image-rendering:pixelated;font-size:0!important';
  hs.textContent = `
#phone{--dk:calc(68px + env(safe-area-inset-bottom,0px));--sA:calc(165px + env(safe-area-inset-bottom,0px));--uL:10px;--uR:9px}#phone.game{--dk:calc(16px + env(safe-area-inset-bottom,0px));--sA:calc(113px + env(safe-area-inset-bottom,0px))}
#phone.land.land{--dk:calc(var(--lb) + 4px);--sA:calc(var(--lb) + 14px);--uL:calc(10px + var(--sl));--uR:calc(9px + var(--sr))}
#phone#phone :is(#playersBtn,#boardBtn,#invSideBtn,#townFold,#townFlip){display:none!important}
#phone#phone #menuBtn{top:calc(16px + env(safe-area-inset-top))}#phone#phone #chatBtn{top:calc(73px + env(safe-area-inset-top))}#phone#phone #pqBtn#pqBtn{left:var(--uL);top:calc(130px + env(safe-area-inset-top))}
#phone#phone #mapBtn#mapBtn{left:var(--uL);top:calc(130px + env(safe-area-inset-top));border:0;border-radius:0;box-shadow:none;image-rendering:pixelated;background:url(data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAgCAYAAAAbifjMAAABPklEQVR42u2UsUvDQBjFf3dkdWiR1qm0SodiCS7OgYLgX+Df0CE4dpWsHYND/gzHYEFwFkSC4mARKYIEh4Jdw8XB5rhgbRrsmDflvrv37su7xyca9Q4AUlopJaBUIgCs5TrdPxqU4TO9v04BIfZ2u5r8+nCjD6yqmfVszzIXt5cnetNxJwBctZrURjbzcURtZOO4k5yI9VeLplhGzuqmiCz614w8H0e6M7ODnMDz44v+9vwQzw/1zWYHpi/SNGcYvOVuvzg/LXyNnInBsI3nh2vJhSaeDQ7o9bs47oRg2Aag1+/mXsbE2hysy8CvHKw6sEk6LYDPjymH9nGpKD9Fdz8CSiUIlC5sCoFCqQQJiK/4nbJYckTmgVjEs7SkhmAbENVAqQZKNVC2M1BEo95BSivdabZKCSziGUol/58H36Wo2f+5p1gNAAAAAElFTkSuQmCC) 0 0/48px 96px no-repeat}#phone#phone:is(.hasPq,#_x._x) #mapBtn#mapBtn{top:calc(187px + env(safe-area-inset-top))}#phone#phone #mapBtn>:not(.hi){display:none}
#phone#phone.land #menuBtn{top:10px}#phone#phone.land #chatBtn{top:67px}#phone#phone.land #pqBtn#pqBtn,#phone#phone.land #mapBtn#mapBtn{top:124px}#phone#phone.land:is(.hasPq,#_x._x) #mapBtn#mapBtn{left:calc(var(--uL) + 57px);top:124px}
#phone#phone #townHud#townHud .bottom{position:static;width:auto;max-height:none;padding:0;overflow:visible}
#phone#phone #townHud#townHud .tpanel{display:none!important}
/* decorating (28 Dec 2026, his note: "the decoration prop panel is on the top of the screen behind the buttons, move it below"): at the bottom, where the row of buttons is the rest of the time */
#phone#phone #townHud#townHud #decorBar{position:absolute;left:10px;right:10px;bottom:var(--dk);z-index:9;pointer-events:auto}#phone#phone.land #townHud#townHud #decorBar{left:auto;right:var(--uR);width:min(420px,52%);bottom:calc(var(--dk) + 2px)}
${ON} #townHud#townHud:not(.decorating) .tpanel{display:flex!important;flex-flow:row nowrap!important;justify-content:center;align-items:flex-end;gap:9px!important;position:absolute;left:0;right:0;bottom:var(--dk);width:auto;padding:0!important;pointer-events:none;background:none!important;border:0!important;box-shadow:none!important}
#phone#phone #townHud#townHud .tpanel .row{display:contents!important}#phone#phone #townHud#townHud .tpanel>*,#phone#phone #townHud#townHud .tpanel .tbtn{pointer-events:auto}
#townHud .tbtn.coll{order:1}#townHud .tbtn.map{order:2}#townHud .tbtn.shop{order:3}#townHud .tbtn.daily{order:4}
#phone#phone #townHud#townHud .tpanel :is(#townMafia,#townDecor){position:absolute!important;bottom:0;${SQ}}#phone#phone #townHud#townHud .tpanel #townMafia{left:min(calc(50% + 138px),calc(100% - 57px));display:flex;align-items:center;justify-content:center}#phone#phone #townHud#townHud .tpanel #townMafia[style*="none"]{display:none!important}
#phone#phone #townHud#townHud .tpanel #townDecor{left:max(calc(50% - 186px),9px)}
#phone#phone #townHud#townHud .tpanel .thead{position:absolute;left:0;right:0;bottom:62px;display:flex;justify-content:center}#phone#phone #townHud#townHud .tpanel .thead.quiet,#phone#phone.land #townHud#townHud .tpanel .thead{display:none!important}
#phone#phone #townHud#townHud.lake .tpanel #townMafia{display:none!important}
/* a film between two black bars: nothing on top of it */
#phone#phone:is(.hasHbar,#_x._x) :is(#menuBtn,#chatBtn,#hudClock,#fishBookBtn){visibility:hidden}
/* the name of the place fades in under the mine's LEVEL line, not on it */
#phone#phone #townHud:is(.hasHall,#_x._x) .banner.banner{top:calc(96px + env(safe-area-inset-top))!important}#phone#phone.land #townHud:is(.hasHall,#_x._x) .banner.banner{top:50px!important}
/* the counters: one column under the clock, everywhere */
#phone#phone #townHud #hallBar .lrow,#phone#phone #lakeCoins{position:absolute;right:var(--uR)!important;top:calc(51px + env(safe-area-inset-top))!important;display:flex;flex-direction:column;align-items:flex-end;gap:4px;z-index:6}#phone#phone.land #townHud #hallBar .lrow,#phone#phone.land #lakeCoins{top:51px!important}
#phone#phone #townHud.hall #lakeCoins,#phone#phone #townHud.decorating #lakeCoins,#phone.ukBusy#phone #lakeCoins,#phone#phone #townHud:not(.lake) #lakeCoins .bt{display:none}
#phone#phone #hudClock{right:var(--uR)}
#phone .ukBait{display:flex;flex-direction:column;align-items:flex-end;gap:4px}#phone.land .ukBait{flex-direction:row-reverse}#phone#phone #lakeBar{padding:0}#phone#phone #fishLine{position:absolute;left:0;right:0;bottom:calc(var(--dk) + 62px);margin:0;pointer-events:none}
#phone#phone #lakeBar :is(#fishBookBtn,#fishStopBtn){position:absolute;left:min(calc(50% + 138px),calc(100% - 57px));bottom:var(--dk);${SQ};background:${A('btn-fish')} 0 0/48px 96px no-repeat!important;clip-path:none!important;box-shadow:none!important}#phone#phone #lakeBar #fishStopBtn{background-image:${A('btn-stop')}!important}#phone#phone #lakeBar :is(#fishBookBtn,#fishStopBtn):active{background-position:0 -48px!important}
#phone#phone #townHud.fishing #fishBookBtn{display:none}
/* the right thumb */
#phone#phone :is(.rndBtn,#fishRodBtn,#pickBtn){right:calc(22px + var(--sr,0px))!important;bottom:var(--sA)!important}#phone#phone :is(#carBtn,#raceBtn,#jetBtn),#phone#phone#phone#phone .uk1{right:calc(22px + var(--sr,0px))!important;bottom:calc(var(--sA) + 92px)!important}#phone#phone#phone#phone .uk2{right:calc(22px + var(--sr,0px))!important;bottom:calc(var(--sA) + 184px)!important}
/* (never seen before it has its place) */
#phone#phone .rndBtn:not(.ukS){visibility:hidden}
#phone#phone.land #joy{bottom:calc(var(--lb) + 8px)!important}
/* upright, the talk box sits clear above the stick (130 px tall), never touching it */
#phone#phone:not(.land) #townHud #talkCap{bottom:calc(var(--joyb,120px) + 130px + 16px)}
/* (29 Dec 2026, his ask: "the dialogue box is covering them. hide the joystick temporarily when theres dialogue") while somebody talks the stick and the round buttons are away, and the box sits where the stick was. A tap anywhere is the next line */
#joy{transition:opacity .16s}#phone#phone.hasTalk :is(#joy,.rndBtn,#beltBtn,#beltRow,#pickBtn,#fishRodBtn,#carBtn,#raceBtn,#jetBtn){opacity:0!important;visibility:hidden!important}
#phone#phone:not(.land).hasTalk #townHud #talkCap{bottom:calc(var(--joyb,136px) + 6px)}
/* in a film there is no stick: the words sit low, right on top of the lower black bar, so they never lie over the people (24 Dec 2026, his phone test: "the subtitles were blocking too much of the screen ... move it down") */
#phone#phone#phone:not(.land):is(.hasHbar,.jwCut,.pqCut,.krCut,.smCut,.bossCut) #townHud #talkCap{bottom:calc(13% + 12px);z-index:21}
#phone#phone.land:is(.hasHbar,.jwCut,.pqCut,.krCut,.smCut,.bossCut) #townHud #talkCap{bottom:calc(var(--lb) + 6px);z-index:21}
/* sideways the talk box takes the row's place */
#phone#phone.land:is(.hasCap,._x._x i) #townHud#townHud .tpanel{visibility:hidden}
#phone#phone #chatPop{left:calc(var(--uL) + 56px);right:auto;max-width:min(300px,calc(100% - 180px));top:calc(73px + env(safe-area-inset-top))}#phone#phone.land #chatPop{top:67px}
#phone#phone #pqBan{top:calc(112px + env(safe-area-inset-top))}#phone#phone.land #pqBan{top:52px}`;
  document.head.appendChild(hs);
  // the bait joins the coins at the top right; the two that moved into the Menu
  setTimeout(() => { const box = $('#lakeCoins'), n = $('#fishBaitN'); if (box && n) { const c = n.closest('.lchip'); const w = document.createElement('span'); w.className = 'bt ukBait'; w.append(c); const g = $('#glimChip'); if (g) w.append(g); box.append(w); } }, 60);   // (24 Dec) the Glimmer Bait too: it was left behind under the menu button
  { const how = $('#menuMus'); if (how) { how.insertAdjacentHTML('beforebegin', '<button class="btn mrow" id="menuBoard">Leaderboard</button><button class="btn mrow" id="menuPeople">Players</button>');
    const go = q => () => { $('#menuModal').classList.remove('on'); const b = $(q); if (b) b.click(); }; $('#menuBoard').onclick = go('#boardBtn'); $('#menuPeople').onclick = go('#playersBtn');
    const mp = menuPaint; menuPaint = function () { const r = mp.apply(this, arguments), sh = q => { const b = $(q); return b && b.style.display !== 'none' ? '' : 'none'; }; $('#menuBoard').style.display = sh('#boardBtn'); $('#menuPeople').style.display = sh('#playersBtn'); return r; }; } }
  // who has which place under the right thumb: the first to show takes the lowest one that is free and keeps it until it goes
  const slot = new Map(), QUICK = ['carBtn', 'raceBtn', 'jetBtn'],
    /* in the mine the lowest place is the pickaxe's and the one above it the belt's (its potions), also while they are away for a talk: a Talk button that came first used to push the pickaxe up onto the belt (his catch, 24 Dec 2026) */
    low = m => m && typeof MINE !== 'undefined' && m.loc === MINE ? (!LAND && window.MGEAR && MGEAR.belt && MGEAR.belt() ? 2 : 1) : 0, live = $('#phone').getElementsByClassName('rndBtn'); let all = [], alN = -1, alT = 0;   /* (the list of round buttons is only made again when one was added, or once a second) */
  setInterval(() => { try { const m = typeof WL !== 'undefined' && WL.me, busy = !!(m && scene === scenes.town && window.hudBusy && hudBusy(m)); $('#phone').classList.toggle('ukBusy', busy);
    if (live.length !== alN || performance.now() - alT > 1000) { alN = live.length; alT = performance.now(); all = [...document.querySelectorAll('#phone .rndBtn,#fishRodBtn,#pickBtn,#carBtn,#raceBtn,#jetBtn')]; }
    const up = all.filter(e => getComputedStyle(e).display !== 'none'); for (const e of slot.keys()) if (!up.includes(e)) { slot.delete(e); e.classList.remove('uk1', 'uk2', 'ukS'); }
    for (const e of up) if (!slot.has(e)) { const used = [...slot.values()]; let k = QUICK.includes(e.id) || /Wheel$/.test(e.id) ? 1 : 0; if (e.id === 'pickBtn') { k = 0; used.length = 0; } else k = Math.max(k, low(m)); while (used.includes(k)) k++; slot.set(e, k); e.classList.add('ukS'); e.classList.toggle('uk1', k === 1); e.classList.toggle('uk2', k > 1); } } catch (e) { console.error(e); } }, 100);
})();
