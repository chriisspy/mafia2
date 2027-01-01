/* MAFIA 2 PARKVILLE: who lives where, houses that are the same on every phone, your friends in the street, and what a house has to be paid for (24 Dec 2026).
   Chris: "make friends visible in Parkville, and save how you build your house online", "we need to make buying a house 35000 coins, you need to unlock or buy props/objects to add to the
   house it shouldnt all be free". Only in the game (INGAME, w3bus.js). On the test page alone everything is free and nobody else is there.
     functions/park.js   the coins, whose block is whose in this world, and the houses, kept on the server
     island/parkshop.js  what every thing costs and which quest gives it */
const EST={sig:'',got:0,t:0,own:new Set(),cars:new Map()};

/* ---------- a house as one short piece of text, for the server ---------- */
/* c: [[where, name, belongs to]...] in order, v: [[where, five names]...]. Neighbours that are the same are written once, with how many */
const E36=n=>n.toString(36),D36=s=>parseInt(s||'0',36);
function esPack(c,v,x){const N=[],ni=new Map(),no=k=>{if(!ni.has(k)){ni.set(k,N.length);N.push(k);}return ni.get(k);},ob=new Map(),oo=o=>o?ob.get(o)||ob.set(o,ob.size+1).get(o):0;
  const run=L=>{const R=[];let last=-1,r=null;for(const[q,k,o]of L){if(r&&q===last+1&&k===r[1]&&o===r[3])r[2]++;else{r=[q-last-1,k,1,o];R.push(r);}last=q;}return R.map(([g,k,n,o])=>{const a=[g,k,n,o].map(E36);if(!o){a.pop();if(n===1)a.pop();}if(a[0]==='0')a[0]='';return a.join('.');}).join(' ');};
  const P=[],pi=new Map();const cs=run(c.slice().sort((a,b)=>a[0]-b[0]).map(([q,k,o])=>[q,no(k),oo(o)])),vs=run(v.slice().sort((a,b)=>a[0]-b[0]).map(([q,s])=>{const k=s.map(n=>n?no(n)+1:0).join();if(!pi.has(k)){pi.set(k,P.length);P.push(k);}return[q,pi.get(k),0];}));
  return JSON.stringify({f:1,n:N,c:cs,p:P,v:vs,...x}).replace(/[^\x20-\x7e]/g,a=>'\\u'+a.charCodeAt(0).toString(16).padStart(4,'0'));}
/* and back. It may have been written by anybody, so nothing in it is believed: null when it is not a house */
function esOpen(str,max){try{const s=JSON.parse(str);if(!s||s.f!==1||!Array.isArray(s.n)||!Array.isArray(s.p)||typeof s.c!=='string'||typeof s.v!=='string')return null;
    const un=(t,f)=>{let q=0;if(t)for(const w of t.split(' ')){const a=w.split('.'),k=D36(a[1]),n=a[2]?D36(a[2]):1,o=D36(a[3]);q+=D36(a[0]);if(!(q>=0&&n>0&&q+n<=max))throw 0;for(let i=0;i<n;i++)f(q++,k,o);}},c=[],v=[],nm=i=>typeof s.n[i]==='string'?s.n[i]:0;
    un(s.c,(q,k,o)=>{if(nm(k))c.push([q,nm(k),o]);});const P=s.p.map(p=>String(p).split(',').slice(0,5).map(i=>i>0?nm(i-1):0));un(s.v,(q,k)=>{if(P[k]&&P[k].length===5)v.push([q,P[k]]);});return{c,v,s};}catch(e){return null;}}
const LQ=24*18;
function lotPack(s){return esPack(s.cells.map(([x,y,z,k,o])=>[x-2+24*z+LQ*y,k,o|0]),s.cov.map(([x,y,z,...c])=>[x-2+24*z+LQ*y,c]),{a:s.cars});}
function lotOpen(str){const r=esOpen(str,LQ*GY);if(!r)return null;const pos=q=>[q%24+2,q/LQ|0,(q%LQ)/24|0],num=n=>typeof n==='number'&&n>=0&&n<=27*16;
  return{v:1,coins:0,purse:1,objN:1,cells:r.c.map(([q,k,o])=>[...pos(q),k,o]),cov:r.v.map(([q,c])=>[...pos(q),...c]),cars:(Array.isArray(r.s.a)?r.s.a:[]).filter(a=>Array.isArray(a)&&num(a[0])&&num(a[1])).slice(0,4).map(a=>[a[0],a[1],clamp(a[2]|0,0,PAINTS.length-1)])};}
function homePack(h){return esPack(h.c.map(([q,k,o])=>[q,h.n[k],o|0]),h.cov.map(([q,...c])=>[q,c]),{r:h.rooms});}
function homeOpen(str){const r=esOpen(str,728*HMH);if(!r)return null;const n=[],at_=new Map(),R=[0,1].map(f=>[...new Set([HMMID,...((r.s.r&&Array.isArray(r.s.r[f])?r.s.r[f]:[]).filter(k=>Number.isInteger(k)&&k>=0&&k<9&&!(!f&&k===HMMID+3)))])]);
  return{v:HMV,rooms:R,n,c:r.c.map(([q,k,o])=>{if(!at_.has(k)){at_.set(k,n.length);n.push(k);}return[q,at_.get(k),o];}),cov:r.v.map(([q,c])=>[q,...c])};}
const esHash=s=>{let h=5381;for(let i=0;i<s.length;i++)h=Math.imul(h,33)^s.charCodeAt(i);return(h>>>0).toString(36)+s.length.toString(36);};

/* ---------- yours: on this phone and on the server ---------- */
/* what is kept on this phone also says whose it is (u), what it was when it was written (h), which one of the server's it is (at), and whether the server still has to get it (d, t) */
const esRead=k=>{try{return JSON.parse(localStorage.getItem(k)||'null');}catch(e){return null;}};
function esKeep(k,KEY,o,pack){if(!INGAME)return o;const u=INGAME.uid();if(INGAME.lab)return{...o,u};const str=pack(o),h=esHash(str),was=esRead(KEY);if(was&&was.u===u&&was.h===h)return{...o,u,h,at:was.at,d:was.d,t:was.t};INGAME.save(k,str,h);return{...o,u,h,at:was&&was.u===u?was.at:0,d:1,t:Date.now()};}
/* the newer one of the two goes on this phone. true: it was the server's */
function esPull(k,KEY,open){if(!INGAME||INGAME.lab)return false;try{const u=INGAME.uid(),r=INGAME.house();let s=esRead(KEY);if(s&&s.u!==u){localStorage.removeItem(KEY);s=null;}
    const up=esRead('m2_pk_up');if(s&&s.d&&up&&up.u===u&&up[k]&&up[k][1]===s.h){s.d=0;s.at=up[k][0];localStorage.setItem(KEY,JSON.stringify(s));}
    if(!r||!r[k]){if(r!==undefined&&s&&s.h)INGAME.save(k,(k==='o'?lotPack:homePack)(s),s.h);return false;}
    const at_=+r[k+'a']||0;if(s&&(s.d?s.t>=at_:s.at>=at_)){if(s.d)INGAME.save(k,(k==='o'?lotPack:homePack)(s),s.h);return false;}
    const q=open(r[k]);if(!q)return false;localStorage.setItem(KEY,JSON.stringify({...q,u,h:esHash(r[k]),at:at_,d:0,t:at_}));return true;}catch(e){console.warn('house',e);return false;}}
/* has the server said what your house looks like? Until then nothing may be written over it */
const esKnown=()=>!INGAME||INGAME.lab||INGAME.house()!==undefined;

/* ---------- whose block is whose ---------- */
const ORDER_=[1,5,6,7,8,9,10,11,0,2,12,13,14,15,16,17,18,19,20,21];
function lotsSet(){const N=INGAME?INGAME.lots():{L:[]},me_=LOT?LOTS.indexOf(LOT):INGAME&&INGAME.own()&&N.me!=null?N.me:-1,who=new Map(N.L.map(([u,l])=>[l,u]));LOTS.forEach((l,i)=>{l.i=i;l.who=i!==me_&&who.get(i)||null;l.me=i===me_;});
  /* every house nobody lives in is for sale (29 Dec 2026, his word: "Let's just keep the show home") */
  LOTS.forEach(l=>{l.sale=0;l.npc=0;});for(const i of ORDER_){const l=LOTS[i];if(!l.who&&!l.me)l.sale=1;}}
/* a kept house on a block of land. s: null = the one it is sold with */
/* (1 Jan 2027, Chris: "my friend had water on his Parkville property, but when I went to go to his house, I couldn't see it") a pond is a hole in the ground, and only blocks are kept: ground that is not in the list is water.
   LAWN: the ground of every block of land as it was, so a pond goes when whoever dug it leaves (wipeLot, park.js, puts it back) */
function dugOut(l,s){const K=new Set();for(const[x,y,z]of s.cells)if(!y)K.add(x+32*z);if(!K.size)return;for(let z=1;z<=17;z++)for(let x=3;x<=24;x++)if(!K.has(x+32*z)){const i=ci(l.ox+x,0,l.oz+z);W[i]=0;OBJ[i]=0;COV.delete(i);}}
function layLot(l,s){wipeLot(l);if(!s){npcHouse(l,1);return;}
  dugOut(l,s);  const up=objN;let hi=0;for(const[x,y,z,k,o]of s.cells){const id=BYKEY.get(k);if(!id||!inG(l.ox+x,y,l.oz+z))continue;const i=ci(l.ox+x,y,l.oz+z);W[i]=need(id);OBJ[i]=o?o+up:0;hi=Math.max(hi,o|0);}objN=up+hi+1;
  for(const[x,y,z,...c]of s.cov||[]){const v=c.map(n=>n?SKN.get(n)|0:0);if(v.some(Boolean)&&inG(l.ox+x,y,l.oz+z))COV.set(ci(l.ox+x,y,l.oz+z),v);}}
const lotCars=(l,s,mine_)=>{for(const[x,z,p]of(s&&(s.cars||(s.car?[[19*16+8,14*16+8,0]]:[])))||[]){const v=newCar(l.ox*16+x,l.oz*16+z,0,p);v.home=[v.x,v.z,0];if(mine_)v.mine=1;}};
const carsOff=l=>{for(let k=VEH.length-1;k>=0;k--){const v=VEH[k];if(v.car&&v.home&&v!==DRV&&inLot(l,v.home[0]>>4,v.home[1]>>4,1)){VEH.splice(k,1);}}};
/* a friend's place. d: the house as the server has it, or nothing yet */
function layFriend(l){const h=INGAME.house(l.who);l.at=h?h.on:h;const s=h&&h.o?lotOpen(h.o):null;layLot(l,s);return s;}
/* while you are there: somebody bought a block, left, or changed their house. Only when it cannot get in anybody's way */
const esFree=()=>PK.on&&!HIN&&!ROOM&&!RISE&&!CUT&&!TRIP&&!TALK&&!DRV&&mode==='play';
/* which squares of it are water: when that changes, the water itself (its banks, where you can fish) is looked at again too */
const holes=l=>{let q='';for(let z=1;z<=17;z++)for(let x=3;x<=24;x++)if(!W[ci(l.ox+x,0,l.oz+z)])q+=x+'.'+z+' ';return q;};
function reLay(l,f){const was=holes(l);const seen_=seen((l.ox+13)*16,(l.oz+9)*16,220);carsOff(l);f();const n=VEH.length,c=wakeCars();for(let i=n;i<VEH.length;i++)VEH[i].pal=l.i%PAINTS.length;reshapeAll();findLights();const wet_=holes(l)!==was;if(wet_)landField();V3.touch(wet_);undo.length=redo.length=0;if(seen_)dust(l.ox+13,1,l.oz+9,10);if(wedged())freeMe();}
function estStep(dt){if(!INGAME||(EST.t-=dt)>0)return;EST.t=.25;const w=INGAME.wallet();if(w!==EST.w){EST.w=w;if(mode==='build'){shown=-1;drawBar();}}
  if(!esFree())return;
  /* your own: the server has answered at last */
  if(!EST.got&&esKnown()&&(LOT||INGAME.own())){EST.got=1;const a=esPull('o',PKEY,lotOpen),b=esPull('i',HMKEY,homeOpen);if(b){HMS=null;hmLoad();}if(a||!LOT||LOT.tmp){if(LOT)carsOff(LOT);loadPark();lotsSet();if(LOT){LOT.tmp=0;const n=VEH.length,c=wakeCars();for(let i=n;i<VEH.length;i++){VEH[i].pal=0;VEH[i].mine=1;}reshapeAll();findLights();const wet_=!!holes(LOT);if(wet_)landField();V3.touch(wet_);if(wedged())freeMe();}return;}}
  const was=LOTS.map(l=>[l.who,l.sale]);lotsSet();for(const l of LOTS){const[wh,sl]=was[l.i];if(l.me)continue;
    if(l.who){if(l.who!==wh){reLay(l,()=>{const s=layFriend(l);lotCars(l,s);});return;}const h=INGAME.house(l.who);if(h&&h.on!==l.at){reLay(l,()=>{const s=layFriend(l);lotCars(l,s);});return;}}
    else if(l.sale&&(!sl||wh)){reLay(l,()=>{wipeLot(l);saleHouse(l);});return;}}}

/* ---------- what a thing costs ---------- */
const lockOf=it=>it&&INGAME&&PARK&&!EST.own.has(it.n)?PARKSHOP.lock(INGAME.wallet(),it.n):null;
/* on its button in the drawer: a coin and the price, or a padlock when a quest gives it */
function lockMark(b,it){const L=lockOf(it),k=L?L.p?'p'+L.p:'q':'';if(b.lk===k)return;b.lk=k;b.classList.toggle('lk',!!L);let t=b.querySelector('.lkt');if(!L){if(t)t.remove();return;}if(!t){t=document.createElement('span');t.className='lkt';}t.innerHTML=L.p?INGAME.icon('coin',1)+'<em>'+(L.p>=10000?(L.p/1000)+'k':L.p.toLocaleString('en-AU'))+'</em>':INGAME.icon('lock',1);b.append(t);}
/* the card: what it is, and what it costs or which quest gives it */
function lockCard(i){const it=ITEMS[i],L=lockOf(it);if(!L||HMASK||PK.pay)return;if(stroke)endStroke(false);HMASK={it:i};const n=v=>v.toLocaleString('en-AU'),nm=(SAYN[it.n]||it.n).toUpperCase();
  deal.innerHTML='<div class="pic shop">'+(L.p?'':'<i>QUEST PRIZE</i>')+'</div><b></b>'+(L.p?'<div class="pr"></div>':'<small class="qn"></small>')+'<div class="bt"><button id="dNo" title="'+(L.p?'No thanks':'Close')+'"></button>'+(L.p?'<button id="dYes">BUY</button>':'')+'</div>'+(L.p?'<div class="pu"></div>':'');
  const src=itemIcon(it,0),p=document.createElement('canvas');p.width=src.width;p.height=src.height;p.getContext('2d').drawImage(src,0,0);const k=Math.max(1,Math.min(6,Math.floor(Math.min(250/p.width,150/p.height))));p.style.width=p.width*k+'px';p.style.height=p.height*k+'px';deal.querySelector('.pic').append(p);deal.querySelector('b').textContent=nm;
  const no=()=>{audio();sfx('undo');hmShut();};artBtn(deal.querySelector('#dNo'),'cross');deal.querySelector('#dNo').onclick=no;cover.onclick=()=>{if(HMASK)no();};
  if(L.p){COINS=INGAME.coins();deal.querySelector('.pr').append(coinCv(),n(L.p));deal.querySelector('.pu').append('You have ',coinCv(),n(COINS));const y=deal.querySelector('#dYes');y.disabled=COINS<L.p;y.onclick=()=>{audio();if(y.disabled)return;y.disabled=true;PK.pay=1;
      INGAME.buy('pkBuy',{n:it.n}).then(()=>{PK.pay=0;EST.own.add(it.n);hmShut();snd('coins');buzz(20);shown=-1;if(mode==='build')select(i);},e=>{PK.pay=0;hmShut();sfx('bad');INGAME.say(e.message);});};}
  else deal.querySelector('.qn').textContent=L.n;
  deal.classList.add('on');cover.classList.add('on','dim');sfx('tab');}

/* ---------- your friends ---------- */
/* where somebody is: the street, the show home, or a home by whose it is */
const roomId=()=>!HIN?'':HIN.own?INGAME.uid()||'me':HIN.who||HIN.id||'show';
const carKey=v=>{if(v.key)return v.key;if(!v.home)return null;const l=LOTS.find(l=>inLot(l,v.home[0]>>4,v.home[1]>>4,1));return l?l.i+'_'+Math.round(v.home[0]-l.ox*16)+'_'+Math.round(v.home[1]-l.oz*16):null;};
let LASTC=null;const PALS=new Map();
/* what the others get to know about you, a few times a second and only when something changed */
function meOut(){if(CUT&&CUT.paint||!isFinite(me.x+me.y+me.z))return null;const r=Math.round;if(DRV&&DRV.car&&!HIN){const k=DRV.ck||(DRV.ck=carKey(DRV)||'x_'+(INGAME.uid()||'me'));LASTC={v:DRV,k};}if(LASTC&&!HIN&&!VEH.includes(LASTC.v))LASTC=null;const c=LASTC&&LASTC.v;
  return{x:r(me.x),y:r(me.y),z:r(me.z),h:r(Math.atan2(me.hx,me.hz)*100),w:me.walk?1:0,f:/^(sit|lie)_/.test(me.fr||'')?me.fr:null,r:roomId(),o:me.off&&!DRV?1:0,c:c?{k:LASTC.k,x:r(c.x),z:r(c.z),a:r(c.a*100),p:c.pal|0,d:DRV===c?1:0}:null};}
const num_=(v,a,b)=>typeof v==='number'&&v>=a&&v<=b?v:null;
function palNew(f){const p={x:0,y:16,z:0,hx:0,hz:1,dir:'front',walk:0,off:true,spr:null,net:f.uid,q:[],s:-1,cv:document.createElement('canvas'),tag:null};p.cv.style.cssText='position:absolute;left:0;top:0;transform-origin:0 0;will-change:transform;pointer-events:none';view.insertBefore(p.cv,pc);p.cx=p.cv.getContext('2d');BODY.push(p);PALS.set(f.uid,p);return p;}
function palGone(p){p.cv.remove();if(p.tag)p.tag.remove();const i=BODY.indexOf(p);if(i>=0)BODY.splice(i,1);PALS.delete(p.net);if(p.car)carBack(p.car);}
/* a car that nobody drives any more: back on its own drive, when no one is looking */
function carBack(v){v.by=null;v.sp=0;if(v===DRV)return;if(v.home){v.lost=1;}else v.lost=2;}
function palLook(p,f){if(p.sk===f.sk||(p.lt||0)>performance.now())return;p.lt=performance.now()+400;const S=INGAME.look(f.uid);if(!S)return;p.sk=f.sk;p.spr={...S};{const F=S.front,w=F.h,h=F.w,d=new Uint8ClampedArray(w*h*4);for(let y=0;y<F.h;y++)for(let x=0;x<F.w;x++){const a=(y*F.w+x)*4,b=((F.w-1-x)*w+y)*4;for(let c=0;c<4;c++)d[b+c]=F.d[a+c];}p.spr.lie_l={w,h,d};}
  p.cv.width=Math.max(64,S.front.w,S.front.h+2);p.cv.height=Math.max(66,S.front.h+1);p.im=p.cx.createImageData(p.cv.width,p.cv.height);p.k='';p.st=null;p.up=headTop(S.front);}
const headTop=S=>{let y=0;out:for(;y<S.h;y++)for(let i=0;i<S.w;i++)if(S.d[(y*S.w+i)*4+3]>40)break out;return S.h-y;};
/* a name, drawn the way the game draws it (label in index.html) */
function nameCv(t,n,col){const f='600 '+12*dpr+'px "Pixelify Sans"',x=t.getContext('2d');x.font=f;const w=t.width=Math.ceil(x.measureText(n).width+10*dpr),h=t.height=Math.ceil(20*dpr);t.style.width=w/dpr+'px';t.style.height=h/dpr+'px';x.font=f;x.textAlign='center';x.lineJoin='round';x.lineWidth=Math.max(2,12*dpr/3.2);x.strokeStyle='#1a1430';x.strokeText(n,w/2,14*dpr);x.fillStyle=col;x.fillText(n,w/2,14*dpr);}
const PLAG=300;
function between(p,n){const q=p.q;while(q.length>2&&q[1].t<=n)q.shift();const a=q[0],b=q[1];if(!a)return null;if(!b||n<=a.t)return{...a,w:0,go:0};const k=clamp((n-a.t)/Math.max(1,b.t-a.t),0,1);return{a,b,k,x:a.x+(b.x-a.x)*k,y:a.y+(b.y-a.y)*k,z:a.z+(b.z-a.z)*k,h:b.h,w:k<1&&Math.hypot(b.x-a.x,b.z-a.z)>1.5?1:0};}
function palStep(p,f,n){const v=f.pv;if(p.s!==f.s){p.s=f.s;const x=num_(v.x,0,MX),y=num_(v.y,0,MY),z=num_(v.z,0,1e5);if(x!==null&&y!==null&&z!==null){const L=p.q[p.q.length-1],r=String(v.r||'').slice(0,60),c=v.c&&typeof v.c==='object'&&num_(v.c.x,-200,MX+200)!==null&&num_(v.c.z,-200,1e5)!==null&&typeof v.c.a==='number'?{x:v.c.x,z:v.c.z,a:v.c.a/100,p:clamp(v.c.p|0,0,PAINTS.length-1),d:!!v.c.d,k:String(v.c.k||'').slice(0,60)}:null;
      const S={t:n,x,y,z,h:(+v.h||0)/100,w:v.w,f:typeof v.f==='string'?v.f:null,r,o:!!v.o,c};
      /* through a door, or a long way at once: there, not walking there. After standing still the walk starts now, not when they last moved */
      if(!L||L.r!==r||Math.hypot(L.x-x,L.z-z)>120)p.q=[S];else{if(n-L.t>450)p.q=[{...L,t:n-230}];p.q.push(S);}}}
  const T_=p.q[p.q.length-1];if(!T_){p.off=true;return;}const m=between(p,n-PLAG),drives=T_.c&&T_.c.d;
  p.in=!!ROOM&&(HIN?T_.r===roomId()&&(m.y>=64)===!!ROOM.f:!T_.r&&ROOM.plan.has(cc(m.x>>4,m.z>>4)));p.off=!p.spr||T_.o||drives||m.z>=MZ||(ROOM?!p.in:!!T_.r);p.here=!p.off||drives&&!ROOM;
  p.x=m.x;p.y=T_.y===m.y||Math.abs(T_.y-m.y)<20?m.y:T_.y;p.z=m.z;p.walk=m.w;p.hx=Math.sin(m.h);p.hz=Math.cos(m.h);p.fr=m.w?null:T_.f;
  /* the car */
  const c=T_.c;if(HIN)return;if(!c||!c.k){if(p.car){carBack(p.car);p.car=null;}return;}
  let V=p.car;if(!V||V.ck_!==c.k){if(V)carBack(V);V=VEH.find(q=>q.car&&!q.lane&&q!==DRV&&!q.by&&carKey(q)===c.k);if(!V){if(DRV&&(DRV.ck||carKey(DRV))===c.k)return;V=newCar(c.x,c.z,c.a,c.p);V.key=c.k+'#'+p.net;}V.ck_=c.k;p.car=V;}
  if(V===DRV){p.car=null;return;}if(!VEH.includes(V))VEH.push(V);V.lost=0;V.by=c.d?p.net:null;if(c.d&&LASTC&&LASTC.v===V)LASTC=null;/* they have it now: where it is, is theirs to tell */const A=m.a&&m.a.c,B=m.b&&m.b.c,X=A&&B?A.x+(B.x-A.x)*m.k:c.x,Z=A&&B?A.z+(B.z-A.z)*m.k:c.z,a=A&&B?A.a+wrap(B.a-A.a)*m.k:c.a;
  if(c.d||V.set!==c.x+','+c.z){const d=Math.hypot(X-V.x,Z-V.z);V.x=X;V.z=Z;V.a=a;V.tv=a;V.ph=(V.ph||0)+d*.16;V.shove=0;V.sp=0;V.y=16;if(!c.d)V.set=X===c.x&&Z===c.z?c.x+','+c.z:'';}
  if(c.d){p.x=V.x;p.z=V.z;p.y=30;}}
function palsStep(){if(!INGAME)return;const n=performance.now(),L=INGAME.friends(),on=new Set();for(const f of L){on.add(f.uid);const p=PALS.get(f.uid)||palNew(f);palLook(p,f);palStep(p,f,n);if(p.nm!==f.name+dpr){p.nm=f.name+dpr;if(!p.tag){p.tag=document.createElement('canvas');p.tag.className='palTag';view.append(p.tag);}nameCv(p.tag,f.name,'#fff');}}
  for(const p of[...PALS.values()])if(!on.has(p.net))palGone(p);
  for(let k=VEH.length-1;k>=0;k--){const v=VEH[k];if(v.lost&&!v.by&&v!==DRV&&!seen(v.x,v.z,60)){if(v.lost===2)VEH.splice(k,1);else if(!seen(v.home[0],v.home[1],60)){v.x=v.home[0];v.z=v.home[1];v.a=v.home[2]||0;v.lost=0;v.set='';fixCar(v);}}}
  if(PK.on&&n-(EST.ts||0)>200){EST.ts=n;const o=meOut(),s=JSON.stringify(o);if(s!==EST.sig){EST.sig=s;INGAME.send(o);}}}
/* over whose head what they say goes: on the screen, for the game (w3bus.js) */
const headAt=(p,up)=>{const q=proj(p.x,p.y,p.z);return[offX+Math.round((q[0]-cam.rx)*SC)/dpr,offY+Math.round((q[1]-up-cam.ry)*SC)/dpr];};
/* whose house it is, over the front gate, when you are near it (29 Dec 2026, Chris: "I want to make sure that everyone can see each other's houses") */
const GATES=new Map();
function gateTags(){const L=INGAME&&!ROOM&&mode==='play'&&!(CUT&&CUT.paint)?LOTS.filter(l=>l.who&&Math.abs(me.x-(l.ox+13)*16)<230&&me.z>(l.oz+6)*16&&me.z<(l.oz+29)*16):[];
  for(const l of L){let t=GATES.get(l.i);if(!t){t=document.createElement('canvas');t.className='palTag';view.append(t);GATES.set(l.i,t);}const n=INGAME.nameOf(l.who);if(t.nm!==n+dpr){t.nm=n+dpr;nameCv(t,n+(/s$/i.test(n)?"' house":"'s house"),'#ffe9b0');}const h=headAt({x:(l.ox+13)*16+8,y:16,z:(l.oz+17)*16+8},30);t.style.display='';t.style.transform=`translate3d(${h[0]-t.width/dpr/2}px,${h[1]-18}px,0)`;}
  for(const[i,t]of GATES)if(!L.some(l=>l.i===i))t.style.display='none';}
function palTags(){gateTags();for(const p of PALS.values()){if(!p.tag)continue;const on=p.here&&mode==='play'&&!(CUT&&CUT.paint);if(p.tag.on!==on){p.tag.on=on;p.tag.style.display=on?'':'none';}if(!on)continue;const h=p.hd=headAt(p,p.up||40);p.tag.style.transform=`translate3d(${h[0]-p.tag.width/dpr/2}px,${h[1]-18}px,0)`;}}
{const st=document.createElement('style');st.textContent=`.palTag{position:absolute;left:0;top:0;pointer-events:none;z-index:3;will-change:transform}.it.lk>canvas{opacity:.62}.it{position:relative}.lkt{position:absolute;left:0;right:0;bottom:1px;display:flex;gap:2px;justify-content:center;align-items:center;font:700 13px/1 'Pixelify Sans';color:#ffd25e;text-shadow:1px 0 #0f0b1e,-1px 0 #0f0b1e,0 1px #0f0b1e,0 -1px #0f0b1e,1px 1px #0f0b1e,-1px 1px #0f0b1e,0 2px #0f0b1e;pointer-events:none}.lkt em{font-style:normal}
#deal .pic.shop{display:grid;place-items:center;background:#2b3a72}#deal .pic.shop canvas{image-rendering:pixelated}#deal small.qn{font-size:19px;color:#ffd25e;font-weight:700;margin:4px 0 16px;padding:0 10px}`;document.head.append(st);}
