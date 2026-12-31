/* ================= HOW THE BUTTONS OF THE 3D PLACES LOOK (31 Dec 2026) =================
   Chris: "completely overhaul the UI ... I really want it to feel handcrafted ... keep the same color scheme, the navies, the whites".
   The same look as the game's new menus (book.js), for what this page draws itself: the round buttons, the stick, the building drawers, the buying cards, the camera window, the fish card, the papers.
   The art comes out of uiarts.js (a copy of ../uiart.js). One art pixel = 2 css pixels, everywhere. The icons are the game's new set (icons2.js, ICO2).
   Looks only: which button does what stays where it was. ui.js calls in here (UILOOK). Not loaded when the page is only the picture under the game (?host=1). */
window.UILOOK=(()=>{
const U=UIART,{K,N,G,PG,cv:mkc,box,R}=U,D=document,V={};
/* ---------- icons ----------
   Drawn as in tools/make_icons2.py: only the inside, 14 x 14 at most; the line round it is the darkest tone of the colour beside it */
const PAL={k:'#0d0b1f',1:'#171534',2:'#20204a',3:'#2b2f63',4:'#3a427d',5:'#525da0',6:'#7c8ac6',7:'#b3bfe6',8:'#e3e9fb',W:'#ffffff',Y:'#fff0a8',G:'#ffd25e',O:'#e8a032',o:'#a8602a',x:'#5e3020',T:'#ff9a8f',R:'#e8505a',r:'#a82c4c',q:'#5e1a3c',F:'#b6f08a',E:'#5fc46f',e:'#2f8a5e',d:'#1c5450',L:'#b8f4ff',B:'#58c8f0',b:'#2f80c8',u:'#264a8a',P:'#f0c088',p:'#c0794a',M:'#7d4638',m:'#452536',S:'#c8d0e0',s:'#8a94b0',D:'#566084',c:'#2e3457',A:'#ffdcb8',a:'#e8a888'},
  LINE={};for(const[a,o]of[['k1','k'],['2345678W','1'],['YGOoxPpMmAa','m'],['TRrq','q'],['FEed','d'],['LBbu','1'],['SsDc','1']])for(const c of a)LINE[c]=o;
const MINE={
  use:['.....WW.......','....WWW7......','....WWW7......','....WWW7......','....WWW7WW....','....WWW7W8W8..','.WW.WWW7W8W8W.','WWW7WWWWWWWW87','WWWWWWWWWWWW87','.WWWWWWWWWWW87','..WWWWWWWWW87.','..88WWWWWW887.','...RRRRRRRRr..','...rrrrrrrrr..'],
  x:['WW.....WW','WWW...WWW','.WWW.WWW.','..WWWWW..','...WWW...','..WWWWW..','.WWW.WWW.','WWW...WWW','WW.....WW'],
  ok:['.........WW','........WWW','.......WWW.','WW....WWW..','WWW..WWW...','.WWWWWW....','..WWWW.....','...WW......'],
  more:['....YG....','....YG....','....YG....','....YG....','YYYYGGGGGG','GGGGGGOOOO','....GO....','....GO....','....GO....','....GO....']};
const draw=(rows,line)=>{const c=mkc(16,16),x=c.getContext('2d'),w=Math.max(...rows.map(r=>r.length)),ox=(16-w)>>1,oy=(17-rows.length)>>1,at=(i,j)=>rows[j]&&rows[j][i]&&rows[j][i]!=='.'?rows[j][i]:'',O='k1mqd';
  for(let j=-1;j<=rows.length;j++)for(let i=-1;i<=w;i++){let k=at(i,j);if(!k){for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const q=at(i+a,j+b);if(!q)continue;const l=line||LINE[q];if(!k||O.indexOf(l)<O.indexOf(k))k=l;}if(!k)continue;}R(x,PAL[k],ox+i,oy+j,1,1);}return c;};
const TWICE={cross:'x',tick:'ok'},   /* on a red or a green button these two are white */
  /* the round button (31 Dec 2026, Chris: "is there just a general interact icon we can make instead of having different icons for different interactions"): ONE picture for whatever you can do here. Only a tool in your hand keeps its own */
  TOOL={rod:'rod',hook:'hook',pick:'pick'},actIcon=k=>TOOL[k]||'use';
/* a name of this page (c0, Lroof, cog ...) or of the set. Without the set: the one it had */
const icon=(n,old)=>{const w=TWICE[n];if(w)return draw(MINE[w],n==='cross'?'q':'d');const q=window.ICO2,k=q&&(n==='turn'?n:q.island[n]||n);if(q&&q.has(k))return q.canvas(k,16);if(MINE[n])return draw(MINE[n]);
  const c=mkc(16,16);if(old){const x=c.getContext('2d'),v=old[0].length;old.forEach((r,j)=>[...r].forEach((k,i)=>{if(UP_[k])R(x,UP_[k],((16-v)>>1)+i,((16-old.length)>>1)+j,1,1);}));}return c;};

/* ---------- pieces ---------- */
const uri=c=>`url(${c.toDataURL()})`,S=(n,k)=>{V[n]=1;return`border-image-source:var(--u-${n})${k||''}`;},
  lay=(n,k='!important')=>{V[n]=1;const e=U.P[n].e;return`border-image:var(--u-${n}) ${e.map(v=>v*6).join(' ')} fill/${e.map(v=>v*2+'px').join(' ')} stretch${k};border-style:solid;border-color:transparent;border-radius:0!important;box-shadow:none!important;background:none${k};clip-path:none!important;image-rendering:pixelated`;};
/* the button on the world (the same as in book.js), up and held down, in a colour */
const face=(top,hi,mid,lo)=>{const c=mkc(24,48),x=c.getContext('2d');for(const d of[0,1]){const y=d*24,o=d*2;box(x,N[8],0,y+o,24,24-o,4);box(x,K,1,y+1+o,22,22-o,3);box(x,lo,2,y+2+o,20,20-o,2);box(x,top,2,y+2+o,20,d?18:17,2);R(x,hi,4,y+2+o,16,1);R(x,mid,2,y+4+o,1,12);}return c;};
const disc=(n,fn)=>{const c=mkc(n,n),x=c.getContext('2d'),m=(n-1)/2;for(let y=0;y<n;y++)for(let i=0;i<n;i++){const k=fn(Math.hypot(i-m,y-m),n/2,i-m,y-m);if(k)R(x,k,i,y,1,1);}return c;};
const round=(n,f,hi,lo,lip)=>disc(n,(d,r,dx,dy)=>d>r?null:d>r-1.1?N[8]:d>r-2.2?K:Math.hypot(dx,dy+lip)>r-2.4?lo:Math.hypot(dx,dy-1)>r-3+(dy>0?9:0)?hi:f);
const two=n=>{const c=mkc(n,n*2),x=c.getContext('2d');x.drawImage(round(n,N[4],N[6],N[2],3),0,0);x.drawImage(round(n,N[3],N[4],N[2],1),0,n);return c;};
const ART={hb:face(N[4],N[6],N[5],N[2]),hg:face(G[1],'#fff6cc',G[0],G[2]),hr:face('#e8505a','#ffc0b4','#f77a78','#a82c4c'),hn:face('#5fc46f','#d8ffb4','#8ade80','#2f8a5e'),ho:face('#434869','#6a7092','#4c5178','#25284a'),rb:two(42)};
{const b=disc(65,(d,r,dx,dy)=>d>r?null:d>r-1.1?N[8]:d>r-2.2?K:d>r-4?(dy<-4?N[3]:N[5]):d>r-5?N[1]:(d<17?N[2]:N[3])),x=b.getContext('2d'),A=(cx,cy,ux,uy)=>{for(let k=0;k<5;k++)for(let w=-k;w<=k;w++)R(x,k===4?N[4]:N[6],cx+(uy?w:ux*-k),cy+(ux?w:uy*-k),1,1);};A(32,7,0,-1);A(32,57,0,1);A(7,32,-1,0);A(57,32,1,0);ART.joy=b;ART.nub=round(30,N[7],N[8],N[5],3);}
{const c=two(26),x=c.getContext('2d'),p=draw(MINE.more);x.drawImage(p,5,4);x.drawImage(p,5,31);ART.plus=c;}
{const c=mkc(10,15),x=c.getContext('2d');box(x,K,0,0,10,15,2);box(x,N[5],1,1,8,13,1);box(x,N[8],1,1,8,11,1);R(x,N[9],2,1,6,1);R(x,N[7],1,10,8,2);for(const i of[3,6])R(x,N[6],i,4,1,5);ART.knob=c;}
{const c=mkc(12,12),x=c.getContext('2d');['..KKKKKK..','.KYYYGGGK.','KYYGGGGGOK','KYGOYYGGOK','KYGOGGoGOK','KGGOGGoGOK','KGGGooGGOK','KGGGGGGOOK','.KOOOOOOK.','..KKKKKK..'].forEach((r,j)=>[...r].forEach((k,i)=>{if(k!=='.')R(x,k==='K'?'#5e3020':PAL[k],i+1,j+1,1,1);}));ART.coin=window.ICO2?ICO2.canvas('coin','small'):c;}
U.piece('rib',20,13,[3,8,4,3],(x,w,h)=>{R(x,K,0,0,w,h);R(x,'#e8505a',0,1,w-1,h-2);R(x,'#ff9a8f',0,1,w-1,1);R(x,'#a82c4c',0,h-3,w-1,2);for(let y=0;y<h;y++){const k=6-Math.abs(6-y);x.clearRect(w-k,y,k,1);if(k)R(x,K,w-k-1,y,1,1);}});
U.piece('rule',21,5,[1,1,1,1],x=>{for(const[a,b,w,c]of[[10,0,1,PG.L],[9,1,3,PG.L],[8,2,5,PG.L],[9,3,3,PG.l],[10,4,1,PG.l],[10,2,1,N[7]],[5,2,2,PG.l],[14,2,2,PG.l],[0,2,4,PG.l],[17,2,4,PG.l]])R(x,c,a,b,w,1);});V.rule=1;
/* a drawer's tab: standing out of the top of the page, the open one part of it */
for(const on of[0,1])U.piece('tab'+on,13,24,[4,4,4,4],x=>{const f=on?PG.a:N[4];box(x,K,0,0,13,30,3);box(x,on?N[8]:N[5],1,1,11,30,2);box(x,f,2,2,9,30,1);if(!on){R(x,N[3],10,3,1,21);R(x,K,0,23,13,1);}});
/* the page the drawers stand on: its edge */
U.piece('page',13,13,[5,2,2,2],(x,w,h)=>{R(x,PG.a,0,0,w,h);R(x,K,0,0,w,1);R(x,N[8],0,1,w,1);R(x,N[6],0,2,w,1);R(x,PG.b,0,3,w,1);});

const line=(c,d=2)=>`${d}px 0 ${c},-${d}px 0 ${c},0 ${d}px ${c},0 -${d}px ${c},${d}px ${d}px ${c},-${d}px ${d}px ${c},${d}px -${d}px ${c},-${d}px -${d}px ${c}`,big=':is(#dYes,#fsAgain,#cset .o button)',PN=':is(#deal,#cset,#fsCard)';
const WIN=`border:10px solid transparent!important;border-image:var(--u-win) 108 fill/36px stretch!important;background:none!important;clip-path:none;box-shadow:none!important;border-radius:0;image-rendering:pixelated;filter:drop-shadow(0 6px 0 #0d0b1f80)`;V.win=1;
const RULE=`background:var(--u-rule) 50% 0/42px 10px no-repeat,linear-gradient(${PG.l},${PG.l}) 0 4px/calc(50% - 25px) 2px no-repeat,linear-gradient(${PG.l},${PG.l}) 100% 4px/calc(50% - 25px) 2px no-repeat;image-rendering:pixelated`;
const css=()=>`
/* ---------- the square buttons ---------- */
body .ab{position:relative;width:48px;height:48px;background:var(--hb) 0 0/48px 96px no-repeat;image-rendering:pixelated}body .ab:active{background-position:0 -48px}
body .ab.on{background-image:var(--hg);background-position:0 0}body .ab.on:active{background-position:0 -48px}body .ab.no{background-image:var(--hr)}body .ab.yes{background-image:var(--hn)}
body #tExit,body #goSet,body #lookX{position:fixed}
.ab>.i{position:absolute;left:8px;top:6px;width:32px;height:32px;image-rendering:pixelated;display:block}.ab:active>.i{top:10px}
.ab.hop>.i,#act.hop>.i,#goBuild.hop>.i{animation:uiHop .24s steps(1) both}@keyframes uiHop{0%{translate:0 2px}25%{translate:0 -4px}50%{translate:0 -6px}75%{translate:0 -2px}100%{translate:0 0}}
body #tUndo,body #tRedo{opacity:1!important}body :is(#tUndo,#tRedo)[style*="opacity: 0.4"]{background-image:var(--ho)}:is(#tUndo,#tRedo)[style*="opacity: 0.4"]>.i{filter:grayscale(1) brightness(.72)}
/* ---------- round buttons and the stick ---------- */
#act#act::before,#goBuild#goBuild::before,#gun#gun::before{background:var(--rb) 0 0/84px 168px no-repeat;opacity:.72}
:is(#act,#goBuild,#gun)#act:active,#goBuild#goBuild:active{transform:none}#act#act:active::before,#goBuild#goBuild:active::before,#gun#gun:active::before{background-position:0 -84px}
:is(#act,#goBuild)>:is(canvas,span):not(.i){display:none!important}/* the picture on it is as big as on the game's own round buttons: 48 */:is(#act,#goBuild)>.i{position:absolute!important;left:18px;top:14px;width:48px!important;height:48px!important;image-rendering:pixelated}:is(#act,#goBuild):active>.i{top:18px}
#act.on:not(.hop)>.i.in{animation:uiIn .2s steps(1) both}@keyframes uiIn{0%{translate:0 10px;opacity:0}30%{translate:0 4px;opacity:1}60%{translate:0 -4px}100%{translate:0 0}}
#gun#gun canvas{width:28px;height:28px;margin-top:-6px}
.hplus.hplus{width:52px;height:52px;margin:-26px 0 0 -26px;background:var(--plus) 0 0/52px 104px no-repeat!important;filter:none!important}.hplus.hplus:active{background-position:0 -52px!important}
/* ---------- the building drawers: tabs standing out of the top of a page ---------- */
body .dock{${lay('page','')};border-width:0;padding:10px 0 calc(8px + env(safe-area-inset-bottom));transform:translateY(calc(100% + 60px));transition:transform .2s steps(5)}
.building .dock:not(#look){transform:none}#look#look{transform:translateY(calc(100% + 60px))!important}.painting #look#look{transform:none!important}
body .dock .tabs{position:absolute;left:0;right:0;bottom:100%;height:48px;margin-bottom:-6px;padding:0 6px;gap:0;align-items:flex-end;justify-content:flex-start;pointer-events:none}body .dock .tabs::before,body .dock .tabs::after{display:block;content:'';margin:auto}body .dock .tabs::after{order:2}
body .dock .tabs .ab{pointer-events:auto;flex:none;width:var(--tw,42px);height:38px;margin:0 0 6px;border:0 solid transparent;${lay('tab0','')}}body .dock .tabs .ab.on{height:48px;margin-bottom:0;${S('tab1')};animation:uiTab .15s steps(3) both}@keyframes uiTab{0%{translate:0 10px}100%{translate:0 0}}
body .dock .tabs .ab>.i{left:50%;margin-left:-16px;top:4px}body .dock .tabs .ab.on>.i{top:6px}body .dock .tabs .ab:not(.on)>.i{filter:brightness(.86)}body .dock .tabs .ab:active>.i{top:8px}
body .dock .bar{padding:6px 10px 0;gap:6px;height:92px}
body .it{position:relative;width:52px;height:84px;padding:0;border:0 solid transparent;${lay('slot','')};place-items:center}body .it.on{${S('slot-f')};transform:translateY(-4px)}body .it:active{transform:translateY(2px)}
.it.on::after{content:'';position:absolute;inset:-4px;border:14px solid transparent;border-image:var(--u-pick) 42/14px stretch;image-rendering:pixelated;pointer-events:none;animation:uiPick 1s steps(1) infinite}@keyframes uiPick{0%,100%{inset:-4px}50%{inset:-2px}}
body .it.pop{animation:uiPut .2s steps(1) both}@keyframes uiPut{0%{transform:translateY(4px)}35%{transform:translateY(-8px)}70%{transform:translateY(-6px)}100%{transform:translateY(-4px)}}
body .it.lk:has(.lkt em){width:68px}.it.lk>canvas{margin-bottom:14px;opacity:1!important;filter:brightness(.7) saturate(.7)}#bar#bar .lkt:not(:has(em))>.ic{position:relative;top:-6px;width:32px!important;height:32px!important;background:var(--lock) 0 0/32px 32px no-repeat}.lkt.lkt{bottom:4px;height:18px;gap:3px;color:#fff;font-size:15px;font-weight:600;text-shadow:${line(K)}}
/* ---------- windows: the cover of the book round one page ---------- */
#deal#deal{${WIN};width:324px;max-width:calc(100% - 16px);padding:12px 14px 16px;color:#fff}#cset#cset{${WIN};width:min(372px,calc(100% - 16px));padding:4px 14px 12px}#fsCard#fsCard{${WIN};width:300px;padding:6px 14px 14px}
#deal.on,#fsCard.on,.setting #cset{animation:uiPop .2s steps(1) both}@keyframes uiPop{0%{translate:0 24px;opacity:.4}25%{translate:0 8px;opacity:1}55%{translate:0 -6px}80%{translate:0 -2px}100%{translate:0 0}}
body::after{background:${K};transition:opacity .2s steps(4)}#hmCover.dim{background:#0d0b1f90}
#deal b,#fsCard .hd b,#cset .h{color:#fff!important;font-size:22px;letter-spacing:1px;font-weight:600;text-shadow:${line(K)},0 4px 0 ${K}}
#deal#deal .pic{height:176px;border:8px solid transparent;${lay('slot','')};overflow:visible;margin:0}
#deal .pic:not(.shop)::before{content:'';position:absolute;inset:-4px;background:url(assets/ui/home.webp) 50% 50%/312px 210px;image-rendering:pixelated}
#deal .pic canvas{position:relative;image-rendering:pixelated}#deal .pic:not(.shop):has(canvas)::before{display:none}#deal .pic:not(.shop) canvas{display:block;margin:0 auto}#deal .pic:not(.shop):has(canvas){display:grid;place-items:center}
#deal .pic.shop{display:grid;place-items:center}#deal#deal .pic i{z-index:1}#deal#deal .pic.shop i{top:-14px}
#deal#deal .pic i{left:-14px;top:8px;height:26px;font:600 15px/18px 'Pixelify Sans';letter-spacing:1px;border:0 solid transparent;${lay('rib')};padding:3px 20px 5px 10px}
#deal b{position:relative;margin:16px 0 0;padding-bottom:18px}#deal b::after,#cset .h::after,#fsCard .hd::after{content:'';position:absolute;left:0;right:0;bottom:0;height:10px;${RULE}}
#deal small{color:${N[7]};font-size:16px;font-weight:600;margin-top:8px}#deal#deal small.qn{color:${G[1]};font-size:18px;margin:12px 0 14px}
#deal .pr{font-size:33px;font-weight:600;color:${G[1]};gap:8px;margin:12px 0;text-shadow:${line(K)},0 4px 0 ${K}}#deal .pu,#fsCard .fsW{width:max-content;margin:12px auto 0;font-size:16px;font-weight:600;color:${N[8]};gap:6px;padding:5px 10px 7px;border:0 solid transparent;${lay('well')}}
/* the coin is one picture at one size wherever it stands on a card */
:is(#deal .pr,#deal .pu,#fsCard .fsW,.lkt) :is(.gcoin,.ic),:is(#deal .pr,#deal .pu)>canvas{flex:none;display:block!important;width:24px!important;height:24px!important;background:var(--coin) 0 0/24px 24px no-repeat;object-position:-99px 0;image-rendering:pixelated;margin:0}#deal .pr>:is(canvas,.gcoin){width:32px!important;height:32px!important;background:var(--coinB) 0 0/32px 32px no-repeat}:is(#deal#deal,#fsCard) .gcoin>*{display:none!important}
#deal .pr>:is(canvas,.gcoin){animation:uiCoin 2.6s steps(1) infinite}@keyframes uiCoin{0%,100%{translate:0 0}84%{translate:0 -4px}88%{translate:0 -6px}92%{translate:0 -4px}96%{translate:0 2px}}
#deal .bt{padding:0;gap:10px;align-items:stretch}
body ${big}{border:0 solid transparent;${lay('b-navy')};color:#fff;font-weight:600;text-shadow:0 2px 0 ${N[1]};transform:none!important}
body #dYes#dYes,body #fsAgain#fsAgain{flex:1;height:48px;padding:0 0 6px;font-size:22px;letter-spacing:1px;${S('b-red','!important')};text-shadow:0 2px 0 #7c2244}body #dYes#dYes:active:not(:disabled),body #fsAgain#fsAgain:active{padding:0;${S('b-red-d','!important')}}body #dYes#dYes:disabled{${S('b-off','!important')};color:#a3a9c8;text-shadow:none}
#deal#deal #dYes canvas{width:32px;height:32px;background:var(--ok) 0 0/32px 32px;object-position:-99px 0}#dYes:disabled canvas{filter:grayscale(1) brightness(.75)}
/* in a window a button has no white line round it: that is for the grass */
body ${PN} .ab{border:0 solid transparent;${lay('b-navy','')}}body ${PN} .ab.no{${S('b-red')}}body ${PN} .ab.no:active{${S('b-red-d')}}body #deal#deal .ab.no{${S('b-navy')}}body #deal#deal .ab.no:active{${S('b-navy-d')}}body ${PN} .ab.yes{${S('b-green')}}body ${PN} .ab.yes:active{${S('b-green-d')}}
/* ---------- the camera ---------- */
#cset .h{text-transform:uppercase;position:relative;margin:0 0 12px;padding:4px 0 14px}#cset .o{gap:8px}#cset#cset .o button{height:52px;font-size:16px;padding:0 4px 6px}#cset#cset .o button:active{${S('b-navy-d','!important')}}#cset#cset .o button.on{${S('b-gold','!important')};color:#4a2418;text-shadow:0 2px 0 #fff0a8}
#cset#cset label{font-size:16px;grid-template-columns:78px 1fr;height:40px}:is(#cset#cset,.top) input::-webkit-slider-runnable-track{height:12px;background:#141532;border:2px solid ${K};border-bottom-color:${PG.L};box-shadow:none}
:is(#cset#cset,.top) input::-webkit-slider-thumb{width:20px;height:30px;margin-top:-11px;border:0;border-radius:0;background:var(--knob) 0 0/20px 30px;box-shadow:none;image-rendering:pixelated}
:is(#cset#cset,.top) input::-moz-range-track{height:8px;background:#141532;border:2px solid ${K};box-shadow:none}:is(#cset#cset,.top) input::-moz-range-thumb{width:20px;height:30px;border:0;border-radius:0;background:var(--knob) 0 0/20px 30px}
/* ---------- chips and words ---------- */
.top.panel{border:0 solid transparent;${lay('hud')};height:40px;padding:0 14px 2px;font-size:18px}#clk{line-height:36px}#auto{border:0 solid transparent;${lay('b-navy')};height:30px;font-size:14px;padding:0 9px 4px}#auto.on{${S('b-gold','!important')};color:#4a2418}
#note#note,#fsToast#fsToast{border:0 solid transparent;${lay('hud')};color:#fff;font-weight:600;line-height:1.25;padding:9px 16px 11px;font-size:18px;transition:none}#fsToast.on{animation:uiPopC .18s steps(1) both}@keyframes uiPopC{0%{translate:0 12px;opacity:.4}40%{translate:0 -4px;opacity:1}100%{translate:0 0}}
#fsLine#fsLine{font-size:22px;font-weight:600;text-shadow:${line(K)},0 4px 0 ${K}}
#oops#oops{background:${K};font-weight:600}#oops#oops b{border:0 solid transparent;${lay('b-gold')};color:#4a2418;text-shadow:0 2px 0 #fff0a8;padding:12px 24px 18px;font-weight:600}
/* ---------- the fish you caught ---------- */
#fsCard .hd{position:relative;margin-bottom:14px!important;padding:4px 0 14px}#fsCard#fsCard .st{border:4px solid var(--rc);border-radius:0;background:#2f5fa0;box-shadow:0 0 0 2px ${K},inset 0 0 0 2px ${K}}#fsCard#fsCard .st i{transform:none;right:-10px;top:-10px;border:0 solid transparent;${lay('rib')};padding:4px 18px 6px 8px;font-size:15px}
#fsCard h3{font-size:22px;font-weight:600;letter-spacing:1px;text-shadow:${line(K)},0 4px 0 ${K}}#fsCard p{font-size:16px;color:${N[7]}}body:has(#fsCard.on)::after{opacity:.52}
/* a paper you hold up: the round corner to put it away (a tap anywhere does) */
body>div[style*="z-index: 60"]::after{content:'';position:absolute;right:calc(10px + env(safe-area-inset-right));top:calc(10px + env(safe-area-inset-top));width:48px;height:48px;background:var(--xi) 8px 6px/32px 32px no-repeat,var(--hr) 0 0/48px 96px no-repeat;image-rendering:pixelated}
body:has(>div[style*="z-index: 60"]) .top{visibility:hidden}.hist,.tilt,.tools{gap:8px}#lookX{right:8px;top:calc(8px + env(safe-area-inset-top))}
@media (max-height:480px){body .dock{padding:8px 0 calc(4px + env(safe-area-inset-bottom))}#deal#deal{width:520px;padding:10px 14px 14px}#deal#deal.on{display:grid;grid-template-columns:200px 1fr;column-gap:16px;grid-template-rows:1fr repeat(5,auto) 1fr}#deal b{grid-row:2}#deal small{grid-row:3}#deal .pr{grid-row:4}#deal .bt{grid-row:5}#deal .pu{grid-row:6}#deal#deal .pic{height:200px;grid-row:1/8}#deal b{margin:2px 0 0}#deal .pr{margin:8px 0}#deal .pu{margin-top:10px}#fsCard#fsCard .hd{margin-bottom:10px!important;padding-bottom:12px}}
@media (prefers-reduced-motion:reduce){body .ab,.ab>.i,body .it,.it.on::after,#act>.i,#goBuild>.i,#deal,#deal *,#cset,#fsCard,#fsToast{animation:none!important}body .dock,body::after{transition:none}}
`;
/* ---------- letters on the grid (the same as in book.js): only sizes at which every dot of the font is a whole number of the phone's own pixels ---------- */
const dp=Math.max(1,Math.round((window.devicePixelRatio||1)*4)/4),unit=11/dp,snap=v=>{if(v<11)return v;const k=Math.max(dp>=2?Math.ceil(12.4/unit):1,Math.round(v/unit));return Math.round(k*unit*1000)/1000;},done=new WeakSet();
const walk=L=>{for(const r of L){if(r.cssRules&&r.cssRules.length&&!r.style){walk(r.cssRules);continue;}const s=r.style;if(!s||!s.fontSize||!/px$/.test(s.fontSize))continue;const v=parseFloat(s.fontSize),n=snap(v);if(Math.abs(n-v)>.01)s.setProperty('font-size',n+'px',s.getPropertyPriority('font-size'));}};
const fonts=()=>{if(dp<2)return;for(const s of D.styleSheets){if(done.has(s))continue;try{const L=s.cssRules;if(!L)continue;done.add(s);walk(L);}catch(e){}}};window.pxFont=window.pxFont||snap;
V.pick=1;{const body=css(),st=D.createElement('style');st.id='uiLook';st.textContent=`:root{${Object.keys(V).map(n=>`--u-${n}:url(${U.url(n)})`).join(';')};${Object.entries(ART).map(([n,c])=>`--${n}:${uri(c)}`).join(';')};--ok:${uri(icon('tick'))};--xi:${uri(icon('cross'))};--coinB:${uri(icon('coin'))};--lock:${uri(icon('lock'))}}`+body;D.head.append(st);}
fonts();addEventListener('load',()=>{fonts();setTimeout(fonts,1500);setTimeout(fonts,6000);});

/* ---------- what ui.js asks for ---------- */
const hop=b=>{b.classList.remove('hop');void b.offsetWidth;b.classList.add('hop');clearTimeout(b.hopT);b.hopT=setTimeout(()=>b.classList.remove('hop'),260);};
addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('.ab,#act,#goBuild');if(b)hop(b);},true);
const put=(el,c)=>{const o=el.querySelector('.i');if(o)o.remove();c.classList.add('i');el.append(c);return c;};
const btn=(el,ic)=>{el.classList.add('ab');el.classList.toggle('no',ic==='cross');el.classList.toggle('yes',ic==='tick');el.style.backgroundImage='';put(el,icon(ic,ICO[ic]));};
/* as many tabs as there are, each an even width, all of them on the screen when they fit */
const tabs=el=>{cancelAnimationFrame(el.raf);el.raf=requestAnimationFrame(()=>{const n=[...el.children].filter(b=>b.style.display!=='none').length;if(n)el.style.setProperty('--tw',Math.max(40,Math.min(52,Math.floor((innerWidth-12)/n/2)*2))+'px');});};
const discs=()=>{joyEl.style.backgroundImage=uri(ART.joy);nub.style.backgroundImage=uri(ART.nub);const go=D.getElementById('goBuild');go.style.setProperty('--pb','var(--rb)');put(go,icon('hammer',ICO.hammer));};
/* the round button: comes up with a little hop; the picture changes only when a tool takes over from the hand */
{const a0=actTick;let was='',pic='';actTick=function(){a0.apply(this,arguments);const k=actTick.k||'';if(k===was)return;const up=!was;was=k;if(!k)return;const n=actIcon(k);if(n!==pic){pic=n;put(actB,icon(n,ACT_ICO[k]));}const c=actB.querySelector('.i');c.classList.toggle('in',up);};}
/* a card stands on whole pixels, in the middle */
const mid=el=>{if(!el.classList.contains('on'))return;const w=el.offsetWidth,h=el.offsetHeight,W_=innerWidth,H_=innerHeight;el.style.transform='none';el.style.left=Math.round((W_-w)/4)*2+'px';el.style.top=Math.max(8,Math.round((H_-h)*(H_>W_?.46:.5)/2)*2)+'px';};
const cards=[deal,D.getElementById('fsCard')].filter(Boolean);
/* the little plan of the house with the new room in it, in the menus' own blues and gold, lit from above */
const plan=()=>{const c=deal.querySelector('.pic:not(.shop) canvas');if(!c||c.ok_)return;c.ok_=1;const x=c.getContext('2d'),I=x.getImageData(0,0,c.width,c.height),d=I.data,w=c.width,rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),ink=i=>d[i+3]&&d[i]+d[i+1]+d[i+2]<200,q=[];
  for(let i=0;i<d.length;i+=4){if(!d[i+3])continue;const up=i>=w*4&&ink(i-w*4),dn=i+w*4<d.length&&ink(i+w*4),new_=d[i]>d[i+2]+60;q.push([i,rgb(ink(i)?K:new_?(up?'#fff0a8':dn?G[2]:G[1]):(up?N[8]:dn?N[5]:N[6]))]);}
  for(const[i,v]of q)for(let j=0;j<3;j++)d[i+j]=v[j];x.putImageData(I,0,0);};
/* the thing you are looking at is shown 2 or 4 to a dot, never in between */
const shop=()=>{const c=deal.querySelector('.pic.shop canvas');if(!c||c.ok_)return;c.ok_=1;const k=c.width*4<=230&&c.height*4<=150?4:2;c.style.width=c.width*k+'px';c.style.height=c.height*k+'px';};
for(const el of cards)new MutationObserver(()=>{if(el===deal){shop();plan();}mid(el);}).observe(el,{attributes:true,attributeFilter:['class'],childList:true});
addEventListener('resize',()=>{for(const e of cards)mid(e);for(const t of D.querySelectorAll('.dock .tabs'))tabs(t);});
return{btn,icon,tabs,discs,snap};
})();
