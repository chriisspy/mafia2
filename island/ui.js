/* MAFIA 2 island builder test. The buttons (22 Dec 2026).
   Chris: "make all UI/buttons pixel style like how we have now, in the game. i have made all custom icons and buttons so recreate them in the same style".
   The square button is his own 16 x 16 art copied pixel for pixel (outline, stepped corners, light line, lip; pressed = one row down). The hammer, undo, turn, X and
   anchor are the game's own icons. The pickaxe and the drawer pictures are new, drawn on the same 10 x 10 grid with the same colours and dark outline. */
const UP_={K:'#161220',W:'#ffffff',P:'#f6dfae',p:'#e9c88a',R:'#e4544f',r:'#a92b2c',G:'#ffd25e',g:'#d39b2a',Y:'#fff2a8',B:'#4a7bd0',b:'#2b4a8a',L:'#9fd0ff',E:'#5fc46f',e:'#2f7a3f',S:'#b8c2d4',s:'#6f7b92',O:'#c58a4a',o:'#7a4a2a',T:'#ff9a8f',F:'#9be8a4'};
const E_='..........',ICO={
  hammer:[E_,'.KKKKKKKK.','KWWWWWWWSK','KSSSSSSSsK','.KKKOoKKK.','...KOoK...','...KOoK...','...KOoK...','...KOoK...','...KKKK...'],
  pick:['..KKKKKK..','.KWWWSSSK.','..KKKKSSsK','....KOKSsK','...KOoKSsK','..KOoK.KsK','.KOoK..KsK','KOoK....K.','KoK.......','.K........'],
  undo:['..........','...K......','..KK......','.KGKKKK...','KGGGGGGK..','.KGKKKGGK.','..KK..KGK.','...K..KGK.','.....KGK..','....KKK...'],
  turn:['..........','...KKKK...','..KBBBBK.K','.KBKKKKBKK','.KBK..KBBK','.KK..KBBBK','.....KKKKK','.KBK......','.KBBKKKBK.','..KBBBBK..'],
  tick:['........KK','.......KFK','......KFEK','KK...KFEK.','KFK.KFEK..','KEEKFEK...','.KEEEK....','..KeK.....','...K......',E_],eye:[E_,'..KKKKKK..','.KWWWWWWK.','KWWKBBKWWK','KWKBLKBKWK','KWKBKKBKWK','KSWKBBKWSK','.KSSSSSSK.','..KKKKKK..',E_],
  cross:[E_,'.KK....KK.','KTRK..KTRK','.KRRKKRRK.','..KRRRRK..','..KRRrrK..','.KRrKKrrK.','KRrK..KrrK','.KK....KK.',E_],
  c0:['KKKKKKKKKK','KTTTKTTTTK','KRRRKRRRRK','KKKKKKKKKK','KTTTTTKTTK','KRRRRRKRRK','KKKKKKKKKK','KTTTKTTTTK','KRRRKRRRRK','KKKKKKKKKK'],
  c1:['KKKKKKKKKK','KPPPPPPPPK','KPLWPPLLPK','KPWLPPLLPK','KPPPPPPPPK','KPLLPPLLPK','KPLLPPLLPK','KPPPPPPPPK','KppppppppK','KKKKKKKKKK'],
  c2:['....KK....','...KTTK...','..KTRRrK..','.KTRRRRrK.','KTRRRRRRrK','KKKKKKKKKK','.KPPKKPpK.','.KPPKoKpK.','.KPPKoKpK.','.KKKKKKKK.'],
  c3:['...KKKK...','..KSSSsK..','..KKKKKK..','..KYGGYK..','..KGWYGK..','..KGYYGK..','..KgGGgK..','..KKKKKK..','..KSSSsK..','..KKKKKK..'],
  c4:['...KKKK...','..KFFEEK..','.KFFEEEEK.','KFEEEEEEeK','KEEEEEEeeK','.KeEEeeeK.','..KKOoKK..','...KOoK...','..KOOooK..','..KKKKKK..'],
  c5:['KKKKKKKKKK','KFFFFFFFFK','KEEEEEEEEK','KeEEeeEEeK','KOeeOOeeOK','KOOOOOooOK','KOooOOOOOK','KOOOOoOOOK','KooooooooK','KKKKKKKKKK'],
  c6:[E_,'..KKKKKK..','.KLWWLLBK.','KLWLLLBBbK','KKKKKKKKKK','.KLLLBBbK.','..KLLBbK..','...KLbK...','....KK....',E_],
  c7:['...KKKK...','...KSsK...','...KKKK...','.KKKWSKKK.','.KSSSSssK.','.KKKWsKKK.','KK.KWsK.KK','KSKKWsKKsK','.KSSSSssK.','..KKKKKK..']};
/* camera up, camera down: his gold arrow, pointing up and down */
ICO.up=['....KK....','...KYGK...','..KYGGGK..','.KYGGGGgK.','KKKKGGKKKK','...KGGK...','...KGGK...','...KGgK...','...KKKK...',E_];ICO.down=[E_,'...KKKK...','...KYGK...','...KGGK...','...KGGK...','KKKKGGKKKK','.KGGGGGgK.','..KGGGgK..','...KGgK...','....KK....'];
ICO.redo=ICO.undo.map(r=>[...r].reverse().join(''));
const FACE={navy:{A:'#181425',C:'#3b4367',E:'#3a4467',G:'#252b43',H:'#505978'},gold:{A:'#181425',C:'#ffd25e',E:'#ffd25e',G:'#d39b2a',H:'#ffe797'}};
const F_ROW='AEEEEEEEEEEEEEEA',F_UP=['..AAAAAAAAAAAA..','.ACCCCCCCCCCCCA.','.AEEEEEEEEEEEEA.',...Array(9).fill(F_ROW),'AGHHHHHHHHHHHHGA','AGGGGGGGGGGGGGGA','.AGGGGGGGGGGGGA.','..AAAAAAAAAAAA..'],
  F_DN=['................','..AAAAAAAAAAAA..','.ACCCCCCCCCCCCA.','.AEEEEEEEEEEEEA.',...Array(9).fill(F_ROW),'AGHHHHHHHHHHHHGA','.AGGGGGGGGGGGGA.','..AAAAAAAAAAAA..'];
const px=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')];};
const rows=(x,R,pal,ox,oy)=>R.forEach((r,j)=>[...r].forEach((k,i)=>{if(pal[k]){x.fillStyle=pal[k];x.fillRect(ox+i,oy+j,1,1);}}));
/* one button = one picture: navy up, navy down, gold up, gold down */
function artBtn(el,ic){if(window.UILOOK){UILOOK.btn(el,ic);return;}/* (31 Dec 2026: the new look, uilook.js) */el.classList.add('ab');if(window.HOSTQ&&!artBtn.go){artBtn.q=artBtn.q||[];if(artBtn.q.push([el,ic])===1){/* inside the game these are the building buttons, not on the screen yet: painted one by one once the place stands */const t=setInterval(()=>{if(typeof HOST==='undefined'||!HOST||!HOST.ready)return;const q=artBtn.q.shift();if(q){artBtn.go=1;artBtn(...q);artBtn.go=0;}else clearInterval(t);},140);}return;}const[c,x]=px(16,64);[['navy',F_UP],['navy',F_DN],['gold',F_UP],['gold',F_DN]].forEach(([f,R],k)=>{rows(x,R,FACE[f],0,k*16);rows(x,ICO[ic],UP_,3,k*16+2+(k&1));});el.style.backgroundImage=`url(${c.toDataURL()})`;}
/* the stick and the round button: the game's own discs (joyArt in index.html) */
const disc=(n,fn)=>{const[c,x]=px(n,n),m=(n-1)/2,R=n/2-.15;for(let y=0;y<n;y++)for(let i=0;i<n;i++){const k=fn(Math.hypot(i-m,y-m),R);if(k){x.fillStyle=k;x.fillRect(i,y,1,1);}}return c;};
if(window.UILOOK){UILOOK.discs();document.getElementById('goBuild').onclick=()=>{audio();enterBuild();};}else{const base=disc(26,(d,R)=>d>R?null:d>R-1?'#181425':'#3a4467'),b=base.getContext('2d');b.fillStyle='#6776a4';for(const[cx_,cy,ux,uy]of[[12.5,5,0,1],[12.5,20,0,-1],[5,12.5,1,0],[20,12.5,-1,0]])for(let k=0;k<3;k++)for(let w=-k;w<=k;w++)b.fillRect(Math.round(cx_+(uy?w:k*ux)-(uy?0:ux)),Math.round(cy+(ux?w:k*uy)-(ux?0:uy)),1,1);
  joyEl.style.backgroundImage=`url(${base.toDataURL()})`;nub.style.backgroundImage=`url(${disc(12,(d,R)=>d>R?null:d>R-1?'#181425':'#f1f3f6').toDataURL()})`;
  const go=document.getElementById('goBuild');go.style.setProperty('--pb',`url(${disc(17,(d,R)=>d>R?null:d>R-1?'#181425':'#3a4467').toDataURL()})`);const[c,x]=px(10,10);rows(x,ICO.hammer,UP_,0,0);go.appendChild(c);go.onclick=()=>{audio();enterBuild();};}
for(const[id,ic,fn]of[['tBuild','hammer',()=>setTool('build')],['tBreak','pick',()=>setTool('break')],['tTurn','turn',turn],['tUndo','undo',doUndo],['tRedo','redo',doRedo],['tExit','tick',exitBuild],['tUp','up',()=>{}],['tDown','down',()=>{}]]){const b=document.getElementById(id);artBtn(b,ic);b.onclick=()=>{audio();fn();};}

/* camera up and down: hold to move it, let go to stop. A quick tap is one small step */
for(const[id,d]of[['tUp',1],['tDown',-1]]){const b=document.getElementById(id);let t0=0;b.onpointerdown=e=>{audio();b.setPointerCapture(e.pointerId);tiltDir=d;t0=performance.now();};for(const k of['pointerup','pointercancel'])b.addEventListener(k,()=>{if(!t0)return;if(performance.now()-t0<180)tilt.t=clamp(tilt.t+d*.05,TILT_LO,TILT_HI);t0=0;tiltLet();});}

/* the drawers */
const tabs=document.getElementById('tabs'),bar=document.getElementById('bar');
/* paint roller, floor tiles, sofa, cooking pot, bed, picture */
Object.assign(ICO,{c8:['KKKKKKKKK.','KRRRRRRRK.','KTRRRRRRKK','KRRRRRRRKK','KKKKKKKKKK','....KKKKK.','....KSK...','....KBK...','....KBK...','....KKK...'],
  c9:['KKKKKKKKKK','KPPPKOOOOK','KPPPKOOOOK','KPppKOoooK','KKKKKKKKKK','KOOOOKPPPK','KOOOOKPPPK','KOoooKPppK','KKKKKKKKKK',E_],
  c10:[E_,'..KKKKKK..','.KTTRRTRK.','.KRRRRRRK.','KKKRRRRKKK','KTKKKKKKTK','KRKTTTTKRK','KRRRRRRRrK','KKKKKKKKKK','.KK....KK.'],
  c11:['....KK....','.KKKSSKKK.','KWSSSSSSsK','KKKKKKKKKK','KBBBBBBBbK','KLBBBBBBbK','KLBBBBBBbK','KBBBBBBBbK','.KbbbbbbK.','..KKKKKK..'],
  c12:[E_,'KK........','KOK.......','KOKKKKKKK.','KOKWWKTTTK','KOKWWKRRRK','KOOOOOOOOK','KoooooooOK','KKKKKKKKOK','KK.....KKK'],
  c13:['KKKKKKKKKK','KGGGGGGGGK','KGLLLLYYGK','KGLLLLYYGK','KGLFLLLLGK','KGFEFLFFGK','KGEEEFEEGK','KGGGGGGGgK','KKKKKKKKKK',E_]});
const USED={};{const s0=select;select=function(i,q){s0(i,q);USED[cat]=i;turnable();};}
CATS.forEach((n,i)=>{const b=document.createElement('button');artBtn(b,'c'+i);b.title=n;b.onclick=()=>{audio();const L=USED[i],in_=it=>it.cat===i||it.also===i,f=PARK?ITEMS.findIndex(it=>in_(it)&&!lockOf(it)):-1,k=L!==undefined?L:f>=0?f:ITEMS.findIndex(in_);cat=i;shown=-1;if(k>=0){cur=k;rot=0;manual=false;setTool('build');if(ROOM){roomShow();V3.touch(false);}}drawTabs();bar.scrollLeft=0;drawBar(true);sfx('tab');};tabs.appendChild(b);});
/* in a house the drawers for the inside come first, and the ones for outdoors are away */
const hasCat=i=>ROOM?i>=8||i<2:i<8||(i===8&&!QS.get('town'));
function drawTabs(){[...tabs.children].forEach((b,i)=>{b.classList.toggle('on',i===cat);b.style.display=hasCat(i)?'':'none';b.style.order=ROOM&&i<8?1:0;});if(window.UILOOK)UILOOK.tabs(tabs);turnable();const b=tabs.children[cat];if(b&&tabs.scrollWidth>tabs.clientWidth)tabs.scrollTo({left:b.offsetLeft-tabs.clientWidth/2+24,behavior:'smooth'});}
/* a slot: the same frame, taller */
const slot=(f)=>{if(window.UILOOK)return'none';const[c,x]=px(26,42),q=FACE[f];x.fillStyle=q.A;x.fillRect(2,0,22,42);x.fillRect(1,1,24,40);x.fillRect(0,3,26,36);x.fillStyle=q.E;x.fillRect(2,1,22,38);x.fillRect(1,3,24,34);x.fillStyle=q.H;x.fillRect(2,37,22,1);x.fillStyle=q.G;x.fillRect(1,38,24,1);x.fillRect(2,39,22,2);x.fillRect(1,37,1,1);x.fillRect(24,37,1,1);return`url(${c.toDataURL()})`;};
bar.style.setProperty('--s0',slot('navy'));bar.style.setProperty('--s1',slot('gold'));
function iconOf(S){let x0=S.w,y0=S.h,x1=0,y1=0;for(let q=0;q<S.w*S.h;q++)if(S.c[q]||S.o[q]===2){const x=q%S.w,y=(q/S.w)|0;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;}
  const w=x1-x0+1,h=y1-y0+1,[c,g]=px(w,h),im=g.createImageData(w,h),D=im.data;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const q=(y+y0)*S.w+x+x0,o=(y*w+x)<<2;if(S.c[q]){const to=texAt(S.c[q],S.n[q],S.f[q],q%S.w-1,S.ly[q],S.lz[q]),p=to<0?(inBox(S.n[q])?pal2At(S.n[q],S.c[q]):PAL[S.c[q]]):[TD[to],TD[to+1],TD[to+2],0],e=p[3]&(F_EM|F_GL|F_CO),k=e?1:(S.f[q]?.84:1.05)*(S.o[q]===1?.58:1);D[o]=p[0]*k;D[o+1]=p[1]*k;D[o+2]=p[2]*(e?1:S.f[q]?.93:1.02)*(S.o[q]===1?.72:1);D[o+3]=255;}else if(S.o[q]===2){D[o]=22;D[o+1]=18;D[o+2]=32;D[o+3]=255;}}
  g.putImageData(im,0,0);
  /* two screen pixels to one art pixel; anything too big for the slot is shrunk by whole steps so its pixels stay even */
  const k=Math.max(1,Math.ceil(Math.max(w/22,h/35)));if(k===1){c.style.width=w*2+'px';c.style.height=h*2+'px';return c;}
  const W2=Math.ceil(w/k),H2=Math.ceil(h/k),[c2,g2]=px(W2,H2);for(let y=0;y<H2;y++)for(let x=0;x<W2;x++){let n=0,r=0,gg=0,b=0;for(let j=0;j<k;j++)for(let i=0;i<k;i++){const X=x*k+i,Y=y*k+j;if(X>=w||Y>=h)continue;const o=(Y*w+X)<<2;if(D[o+3]){n++;r+=D[o];gg+=D[o+1];b+=D[o+2];}}if(n>=k*k*.45){g2.fillStyle=`rgb(${r/n|0},${gg/n|0},${b/n|0})`;g2.fillRect(x,y,1,1);}}
  c2.style.width=W2*2+'px';c2.style.height=H2*2+'px';return c2;}
const ICN=new Map();
/* a sofa is shown two seats wide, so it looks like one */
const duo=it=>it.duo||(it.duo=(()=>{const g=M[it.ids[0]].g0,L=g(2),R=g(1);return iconOf(mkSprite((x,y,z)=>{const v=x<16?L(x,y,z):R(x-16,y,z);return!v?0:typeof v==='number'?v:v[0]|v[1]<<8;},32,16,16));})());
function itemIcon(it,r){if(/sofa$/i.test(it.n))return duo(it);const id=it.big?0:it.ico?it.ico:it.vars?it.vars[0]:it.ids[(r||0)%it.ids.length]||it.ids[0],k=it.n+':'+id;if(!ICN.has(k))ICN.set(k,iconOf(it.big?sprBig(it.big):it.door?sprPair(DOORB[0][0],DOORT[0][0]):sprOf(id)));return ICN.get(k);}
let shown=-1;
/* what a block is called when its saved name would be unclear next to its neighbours */
const SAYN={Cobweb:'Left cobweb',Mailbox:'Red mailbox',Letterbox:'House letterbox',Fountain:'Big fountain','Street lamp':'Old street lamp',Rug:'Fireside rug'};
function drawBar(pop){if(shown!==cat){shown=cat;bar.innerHTML='';/* what you can use comes first (Parkville, estate.js) */const LK=PARK?ITEMS.map(it=>it.cat===cat||it.also===cat?(q=>q?q.p?1:2:0)(lockOf(it)):0):null,IX=ITEMS.map((it,i)=>i);if(LK)IX.sort((a,b)=>LK[a]-LK[b]||a-b);IX.forEach(i=>{const it=ITEMS[i];if(it.cat!==cat&&it.also!==cat)return;const b=document.createElement('button');b.className='it';b.dataset.i=i;b.title=SAYN[it.n]||it.n;b.onclick=()=>{audio();select(i);};bar.appendChild(b);});}
  for(const b of bar.children){const i=+b.dataset.i,on=i===cur,ic=itemIcon(ITEMS[i],on?rot:0);b.classList.toggle('on',on);if(b.firstChild!==ic){b.innerHTML='';b.lk='';b.appendChild(ic);}if(PARK)lockMark(b,ITEMS[i]);
    if(on&&pop){b.classList.remove('pop');void b.offsetWidth;b.classList.add('pop');const l=b.offsetLeft,W_=bar.clientWidth;if(l<bar.scrollLeft+30||l+82>bar.scrollLeft+W_)bar.scrollTo({left:l-W_/2+26,behavior:'smooth'});}}}
/* the test clock */
const timeEl=document.getElementById('time'),clk=document.getElementById('clk');
function clock(){const m=Math.floor(T*1440);clk.textContent=String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');}
timeEl.oninput=()=>{T=timeEl.value/1000;clock();if(!job)relight();};
document.getElementById('auto').onclick=e=>{auto=!auto;e.currentTarget.classList.toggle('on',auto);};
/* undo and redo go dim when there is nothing to undo */
setInterval(()=>{if(mode!=='build')return;tUndo.style.opacity=undo.length?1:.4;tRedo.style.opacity=redo.length?1:.4;},150);
/* the clock is a little chip. Tap it for the time slider and the camera arrows (for trying things out) */
clk.onclick=()=>{audio();document.body.classList.toggle('tuning');sfx('tab');};
/* one bad frame must never freeze everything */
/* the loader goes once the world has been drawn a few times */
let SEEN_=0;
{const f0=frame;frame=function(t){if(SEEN_<5&&++SEEN_===5)loading(false);try{f0(t);}catch(e){console.error(e);if((frame.bad=(frame.bad||0)+1)<600)requestAnimationFrame(frame);}};Object.assign(frame,f0);}
addEventListener('pageshow',e=>{if(e.persisted)location.reload();});
start();
