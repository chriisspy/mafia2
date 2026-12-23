/* MAFIA 2 island builder test: Parkville (22 Dec 2026). Chris: "now build parkville with the estate agent and hourly bus".
   island-test.html?parkville=1 is the suburb. The tavern page (?town=1) is where the agent finds you and the bus picks you up.
   Coins here are pretend: in the game the server holds them. Your block of land is kept on this phone, ?fresh=1 forgets it. */

/* ---------- the map: a ring of road, two rows of three blocks of land ---------- */
const PRICE=20000,PURSE=150000,LOTS=[{ox:8,oz:4},{ox:31,oz:4,sale:1},{ox:54,oz:4},{ox:8,oz:31},{ox:31,oz:31,show:1},{ox:54,oz:31,sale:1}];
const inLot=(l,x,z,m=0)=>x>=l.ox+3-m&&x<=l.ox+24+m&&z>=l.oz+1-m&&z<=l.oz+17+m;
let LOT=null,COINS=PURSE,DISP=[];
const PKEY='m2_parkville_v1';
const roadCell=(x,z)=>(z>=51&&z<=55)||(x>=3&&x<=86&&z>=24&&z<=55&&(z<=28||x<=7||x>=82));
function buildPark(){const K=kit(0,0),{S,put,V}=K,nb=(x,z,f)=>{for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++)if(f(x+a,z+b))return true;return false;},kerb=(x,z)=>!roadCell(x,z)&&nb(x,z,roadCell);
  for(let z=0;z<GZ;z++)for(let x=0;x<GX;x++){if(roadCell(x,z)){const mid=(z===53&&x!==51&&x!==52)||(z===26&&x>=5&&x<=84)||((x===5||x===84)&&z>=26&&z<=48);V((x===51||x===52)&&z>50?'Crossing':mid?'Road line':'Road',x,0,z);}
    else if(kerb(x,z)){const r=roadCell(x,z+1)?0:roadCell(x,z-1)?2:roadCell(x+1,z)?3:roadCell(x-1,z)?1:roadCell(x+1,z+1)||roadCell(x-1,z+1)?0:2;V('Kerb',x,0,z,r);}
    else V(nb(x,z,kerb)?'Paving':'Grass',x,0,z);}
  /* who lives here */
  tallOn(8,4,{base:'Red brick',wall:'Cream render',roof:'Tiles',tree:'Autumn tree',tree2:'Tree',plain:1,path:'Paving'});
  houseOn(54,4,{base:'Stone',wall:'Sage boards',roof:'Slate',tree:'Blossom tree',tree2:'Tree',beds:'Sunflowers',empty:1,old:1});
  houseOn(31,31,{});
  /* the drives run out over the path to the road */
  const drive=(l)=>{const z0=l.oz===4?22:49;for(let x=18;x<=20;x++)for(const z of[z0,z0+1])V('Concrete',l.ox+x,0,z);};LOTS.forEach((l,i)=>{if(i!==3)drive(l);});
  /* the empty blocks: long grass, a sign */
  for(const l of LOTS)if(l.sale){for(let x=2;x<=25;x++)V('Tall fence',l.ox+x,1,l.oz);for(let z=1;z<=9;z++)V('Tall fence',l.ox+25,1,l.oz+z);for(let z=10;z<=17;z++)V('Fence',l.ox+25,1,l.oz+z);
    for(let z=1;z<17;z++)for(let x=3;x<25;x++){const h=hs(l.ox+x,l.oz+z,91);if(h>.93)put('Tall grass',l.ox+x,1,l.oz+z);else if(h<.035)put('Flowers',l.ox+x,1,l.oz+z);}for(const[x,z]of[[12,16],[13,16],[14,16],[11,16]])S(l.ox+x,1,l.oz+z,0);put('For sale sign',l.ox+13,1,l.oz+16);}
  /* the park: a pond, a playground, benches, the name of the place out the front */
  for(let z=31;z<=48;z++)if(!W[ci(10,1,z)])V('Iron fence',10,1,z);for(let x=10;x<33;x++)V('Iron fence',x,1,31);for(let x=10;x<33;x++)if(x<18||x>21)V('Iron fence',x,1,48);
  for(let z=33;z<46;z++)for(let x=11;x<27;x++){const d=Math.hypot((x-16.5)/4.7,(z-37)/3.4)+(hs(x,z,93)-.5)*.1;if(d<1)S(x,0,z,0);else if(d<1.32)V('Sand',x,0,z);}
  for(let z=41;z<=48;z++)for(const x of[19,20])V('Path',x,0,z);for(let x=19;x<31;x++)V('Path',x,0,41);for(let z=33;z<41;z++)V('Path',23,0,z);
  for(const[x,z]of[[11,35],[12,34],[21,40],[12,40],[20,34]])put('Reeds',x,1,z);for(const[x,z]of[[11,39],[21,35],[17,33]])put('Boulder',x,1,z);put('Bench',14,1,42,2);put('Bench',22,1,36,1);put('Bench',26,1,42);
  put('Slide',30,1,36);put('Swings',27,1,45);put('Blossom tree',12,1,45);put('Tree',25,1,33);put('Pine',31,1,33);put('Lamp post',18,1,44);put('Lamp post',24,1,40);put('Bin',22,1,42);put('Parkville sign',14,1,47);
  for(let z=32;z<48;z++)for(let x=11;x<33;x++)if(hs(x,z,94)>.94&&at(x,0,z)&&!at(x,1,z)&&ITEM_OF[baseOf(at(x,0,z))]===ITEMS.indexOf(IT('Grass')))put(hs(x,z,95)>.5?'Flowers':'Bush',x,1,z);
  /* along the streets */
  for(const x of[13,24,36,47,62,74])put('Lamp post',x,1,22);for(const x of[12,40,60,76])put('Lamp post',x,1,30);for(const x of[36,48,64,75])put('Lamp post',x,1,49);for(const x of[8,30,56,70,86])put('Lamp post',x,1,57);for(const z of[33,43])for(const x of[1,88])put('Lamp post',x,1,z);
  put('Bin',35,1,49);put('Bus stop',41,1,57);put('Bench',38,1,57);put('Bin',36,1,57);
  /* round the edges */
  for(let x=1;x<GX;x+=4)put(['Pine','Tree','Pine','Autumn tree','Blossom tree','Tree'][hs(x,1,96)*6|0],x+(hs(x,2,96)*2|0),1,1+(hs(x,3,96)*2|0));for(let z=26;z<48;z+=6)put(hs(z,1,97)>.5?'Tree':'Pine',89,1,z);
  for(let x=1;x<GX;x++)for(let z=59;z<GZ;z++){const h=hs(x,z,98);if(h>.95)put('Bush',x,1,z);else if(h<.07)put('Flowers',x,1,z);}
  reshapeAll();loadPark();const moved=wakeCars();const car=(l,p)=>{for(const v of VEH)if(v.car&&inLot(l,v.x>>4,v.z>>4))v.pal=p;};car(LOTS[0],1);car(LOTS[2],2);car(LOTS[4],3);if(LOT)car(LOT,0);if(moved.length)reshapeAll();
  me.x=48*16+8;me.z=57*16+6;me.y=16;busInit(44*16+8+38,880);}

/* ---------- your land ---------- */
function savePark(){if(!LOT||HIN||QS.get('test'))return;mend(0,1);const l=LOT,cells=[],cov=[];for(let y=0;y<GY;y++)for(let z=0;z<=17;z++)for(let x=2;x<=25;x++){const i=ci(l.ox+x,y,l.oz+z);if(W[i])cells.push([x,y,z,KEY[W[i]],OBJ[i]]);const c=COV.get(i);if(c)cov.push([x,y,z,...c.map(s=>s?SK[s].n:0)]);}
  /* the car in the drive is part of the place */
  const cars=VEH.filter(v=>v.mine&&v.home).map(v=>[v.home[0]-l.ox*16,v.home[1]-l.oz*16,v.pal]);try{localStorage.setItem(PKEY,JSON.stringify({v:1,lot:LOTS.indexOf(l),coins:COINS,purse:PURSE,objN,car:cars.length?1:0,cars,cells,cov}));}catch(e){unsaved();}}
function loadPark(){if(QS.get('test'))return;try{if(QS.get('fresh')){localStorage.removeItem(PKEY);history.replaceState(null,'','island-test.html?parkville=1');return;}const s=JSON.parse(localStorage.getItem(PKEY)||'null');if(!s||!LOTS[s.lot])return;LOT=LOTS[s.lot];COINS=s.coins+(s.purse?0:PURSE-25000);wipeLot(LOT);const l=LOT,up=objN;let hi=0;
    for(const[x,y,z,k,o]of s.cells){const id=BYKEY.get(k);if(!id)continue;const i=ci(l.ox+x,y,l.oz+z);W[i]=need(id);OBJ[i]=o?o+up:0;hi=Math.max(hi,o|0);}objN=up+hi+1;for(const[x,y,z,...c]of s.cov||[]){const v=c.map(n=>n?SKN.get(n)|0:0);if(v.some(Boolean))COV.set(ci(l.ox+x,y,l.oz+z),v);}
    reshapeAll();for(const[x,z,p]of s.cars||(s.car?[[19*16+8,14*16+8,0]]:[])){const v=newCar(l.ox*16+x,l.oz*16+z,0,p);v.mine=1;v.home=[v.x,v.z,0];}}catch(e){console.warn('parkville save',e);}}
/* everything on a block goes, down to the ground. Anything that starts there but hangs over goes too */
function wipeLot(l){const out=new Set(),obs=new Set();for(let y=0;y<GY;y++)for(let z=1;z<=17;z++)for(let x=3;x<=24;x++){const i=ci(l.ox+x,y,l.oz+z);if(y&&W[i]){out.add(i);if(OBJ[i])obs.add(OBJ[i]);}}for(let i=0;i<W.length;i++)if(OBJ[i]&&obs.has(OBJ[i]))out.add(i);for(const i of out){W[i]=0;OBJ[i]=0;COV.delete(i);}return[...out];}
/* inside a home (homes.js) its own rooms are yours, not the street outside */
let HIN=null;const mine=(x,z)=>HIN?HIN.own:!!LOT&&inLot(LOT,x,z);
/* the edge of your land lights up for a moment when you try to build past it */
function lotGlow(){const l=LOT;for(let k=0;k<=88;k++)for(const[x,z]of[[3+k/4,1],[3+k/4,18],[3,1+k*17/88],[25,1+k*17/88]])parts.push({x:(l.ox+x)*16,y:18,z:(l.oz+z)*16,vx:0,vy:3,vz:0,g:0,l:.9,f:.5,c:[255,226,120],s:2,bias:20,em:1});}
if(PARK){saveNow=()=>{clearTimeout(saveT);saveT=0;savePark();};
  const cp=canPlace;canPlace=(it,x,y,z,r)=>{if(!cp(it,x,y,z,r))return false;if(!PK.on)return true;const B=it.bigs?it.bigs[(r|0)&3]:it.big,C=B?B.cells.map(c=>[x+c[0],y+c[1],z+c[2]]):[[x,y,z]];return C.every(([a,b,c])=>(b>2||mine(a,c))&&!(b<3&&VEH.some(v=>!v.ghost&&carOn(v,a,c))));};
  const db=doBreak;doBreak=(x,y,z,op)=>{if(!mine(x,z)&&!(LOT&&y>2&&inLot(LOT,x,z,2))){if(!stroke||!stroke.paint)sfx('bad');return false;}return db(x,y,z,op);};
  const dc=doCoat;doCoat=(it,L,op)=>{const q=HIN?(HIN.own?L:[]):L.filter(c=>inLot(LOT,c.x,c.z,1));return q.length?dc(it,q,op):false;};const du=doCut;doCut=(it,x,y,z,op)=>mine(x,z)&&du(it,x,y,z,op);}
const carOn=(v,cx_,cz)=>{for(let j=2;j<16;j+=4)for(let i=2;i<16;i+=4)if(inVeh(v,cx_*16+i,cz*16+j,0))return true;return false;};
/* only the show home and your own place are open. Everybody else's door is locked */
if(PARK){const td=tryDoor;let kn=0;tryDoor=(jx,jz)=>{if(!TRIP&&mode==='play'&&!ROOM){let d=null;for(const q of[0,-6,6]){d=doorAt((me.x+jx*7-jz*q)|0,(me.z+jz*7+jx*q)|0);if(d)break;}if(d&&!inLot(LOTS[4],d.x,d.z)&&!mine(d.x,d.z)){const n=performance.now();if(n-kn>1600){kn=n;snd('locked');}return false;}}return td(jx,jz);};}
/* the car in the drive is a block again while you build, so it can be moved or taken away; when you stop building it is a car */
if(LAND){const eb=enterBuild;enterBuild=()=>{const was=mode;eb();if(mode!=='build'||was==='build'||ROOM)return;const cs=[];for(let k=VEH.length-1;k>=0;k--){const v=VEH[k];if(!v.car||!v.home||v===DRV||Math.hypot(v.x-v.home[0],v.z-v.home[1])>1||(PARK&&!v.mine))continue;VEH.splice(k,1);const c=place(IT('Family car'),(v.x-8)/16,Math.round(v.y/16),(v.z-8)/16,0);if(c)cs.push(...c);else VEH.push(v);}if(cs.length)refresh(cs,1);};
  const xb=exitBuild;exitBuild=()=>{const was=mode;xb();if(was!=='build')return;const n=VEH.length,c=wakeCars();for(let i=n;i<VEH.length;i++){VEH[i].pal=0;VEH[i].mine=1;}if(c.length)refresh(c,1);if(PARK)savePark();};}

/* ---------- the house goes up ---------- */
let RISE=null;
function riseHouse(l,then){const first=wipeLot(l);refresh(first,1);const w0=W.slice(),o0=OBJ.slice(),c0=new Map(COV);houseOn(l.ox,l.oz,{wall:'White boards',base:'Red brick'});reshapeAll();const D=[];for(let i=0;i<W.length;i++)if(W[i]!==w0[i]||OBJ[i]!==o0[i])D.push([i,W[i],OBJ[i],COV.get(i)]);
  for(const[i,c]of COV)if(!c0.has(i)&&W[i]===w0[i])D.push([i,W[i],OBJ[i],c]);W.set(w0);OBJ.set(o0);COV.clear();for(const[i,c]of c0)COV.set(i,c);
  const cx_=l.ox+11,cz=l.oz+9;D.sort((a,b)=>K(a)-K(b));function K(d){const i=d[0],x=i%GX,z=(i/GX|0)%GZ,y=i/(GX*GZ)|0;return y*100+Math.hypot(x-cx_,z-cz)+(OBJ[i]||d[2]?14:0);}
  RISE={D,i:0,t:0,l,then};}
function riseStep(dt){const R=RISE;if(!R)return;R.t+=dt;const want=Math.min(R.D.length,Math.floor(R.t/4.2*R.D.length));if(want-R.i<8&&want<R.D.length)return;const cs=[];let big=null;for(;R.i<want;R.i++){const[i,id,ob,cv]=R.D[R.i];W[i]=need(id);OBJ[i]=ob;if(cv)COV.set(i,cv);cs.push(i);big=big||i;}
  if(cs.length){refresh(cs,1);const i=cs[cs.length>>1],x=i%GX,z=(i/GX|0)%GZ,y=i/(GX*GZ)|0;dust(x,y,z,7);if((R.s=(R.s||0)+1)%2)sfx('place',M[W[i]]?M[W[i]].mat:'wood');}
  if(R.i>=R.D.length){RISE=null;reshapeAll();const c=wakeCars();for(const v of VEH)if(v.car&&inLot(R.l,v.x>>4,v.z>>4)){v.pal=0;v.mine=1;}refresh(c.length?c:[R.D[0][0]],1);savePark();cam.kick.v+=40;snd('bought');R.then();}}

/* ---------- the card with the price ---------- */
const deal=document.createElement('div');deal.id='deal';deal.className='panel';
const coinCv=()=>{const c=document.createElement('canvas');c.width=c.height=10;rows(c.getContext('2d'),['..KKKKKK..','.KYYYGGGK.','KYYGGGGGgK','KYGGKKGGgK','KYGGKGGGgK','KGGGKGGGgK','KGGGKKGGgK','KGGGGGGggK','.KGgggggK.','..KKKKKK..'],UP_,0,0);return c;};
/* the sign from the front, drawn for the card so the words can be read */
function signCv(){const c=document.createElement('canvas');c.width=28;c.height=26;const x=c.getContext('2d'),R=(k,a,b,w,h)=>{x.fillStyle=k;x.fillRect(a,b,w,h);};for(const X of[3,22]){R(UP_.K,X,0,3,26);R(UP_.W,X+1,1,1,24);R(UP_.S,X+1,20,1,5);}R(UP_.K,0,2,28,19);R(UP_.W,1,3,26,17);R(UP_.R,2,4,24,7);R(UP_.B,2,12,24,7);
  const T=(t,a,b)=>{for(let v=0;v<5;v++)for(let u=0;u<t.length*4;u++)if(word(t,u,v))R(UP_.W,a+u,b+v,1,1);};T('FOR',8,5);T('SALE',6,13);return c;}
function dealShow(l){deal.innerHTML='<div class="pic"></div><b>YOUR OWN BLOCK</b><div class="pr"></div><div class="bt"><button id="dNo" title="No thanks"></button><button id="dYes">BUY</button></div><div class="pu"></div>';const c=signCv();c.style.width=c.width*3+'px';c.style.height=c.height*3+'px';deal.querySelector('.pic').appendChild(c);
  const n=v=>v.toLocaleString('en-AU');deal.querySelector('.pr').append(coinCv(),n(PRICE));deal.querySelector('.pu').append('You have ',coinCv(),n(COINS));artBtn(deal.querySelector('#dNo'),'cross');deal.classList.add('on');CUT={deal:1};sfx('tab');
  const shut=()=>{deal.classList.remove('on');CUT=null;};deal.querySelector('#dNo').onclick=()=>{audio();sfx('undo');shut();say(AG,['No worries. Have a think about it.']);};
  const y=deal.querySelector('#dYes');y.disabled=COINS<PRICE;y.onclick=()=>{audio();if(COINS<PRICE)return sfx('bad');shut();buyLot(l);};}
function buyLot(l){COINS-=PRICE;snd('coins');buzz(20);
  /* everybody steps back onto the path first */
  const z=(l.oz===4?22:49)*16+8,x=(l.ox+13)*16+8;CUT={t:0,step(dt){this.t+=dt;walkBody(me,dt,62);walkBody(AG,dt,62);if(!me.way.length&&!AG.way.length||this.t>6){this.step=null;me.walk=0;me.x=Math.round(me.x);me.z=Math.round(me.z);me.hx=0;me.hz=-1;lookAt(AG,{x:x-20,z:z-90});LOT=l;riseHouse(l,()=>{CUT=null;lookAt(AG,me);lookAt(me,AG);say(AG,["And she's all yours!","Have a look inside. Paint it, knock a wall down, whatever you like.","Welcome to Parkville, neighbour."]);});}}};
  me.way=wayTo(me.x,me.z,x,z);AG.way=wayTo(AG.x,AG.z,x-28,z);}

/* ---------- the estate agent ---------- */
let AG=null;
const mins=()=>{const s=busNow();return Math.max(1,Math.ceil((s<0?-s:HOUR-s)/2));},here=()=>BUS&&!BUS.ghost&&BUS.s>-1&&BUS.s<B_WAIT-1;
function agentLines(){const n=AG.talks=(AG.talks||0)+1,l=LOTS.find(q=>q.sale&&!LOT&&inLot(q,me.x>>4,me.z>>4,2));
  if(TOWN){if(n===1)return[["Hey! Got a sec? I sell houses over in Parkville.","Lovely little suburb. Quiet street, big yards, a park with a pond.","The bus goes at the start of every hour, just down there by the road.","Hop on, have a look around. No pressure!"]];
    return[here()?["That's our bus! Come on."]:[["Bus is about "+mins()+" minutes away. Good time to stretch the legs.","You'd get a front yard, you know. With a letterbox and everything."][n&1]]];}
  if(LOT)return[[["How's the new place?","Neighbours are saying nice things about you already."][n&1]]];
  if(!AG.met){AG.met=1;AG.post=[46*16+8,49*16+8];return[["Welcome to Parkville! Good trip?","The blue one over the road's our show home. Door's open, have a poke around.","And if you like the look of an empty block, walk over to it. I'll come to you."]];}
  if(l)return[["Ah, good pick. Nice and sunny.","The house comes with it. You can change the lot once you're in."],()=>dealShow(l)];
  return[[["Been inside the show home yet? Go on, nobody's in the bath.","Two blocks left. They won't hang around."][n&1]]];}
function agentTalk(){const[L,end]=agentLines();AG.way=[];AG.walk=0;lookAt(AG,me);lookAt(me,AG);me.walk=false;say(AG,L,end);}
function agentStep(dt){const p=AG;if(!p||p.off||p.fly)return;const d=Math.hypot(p.x-me.x,p.z-me.z);if(CUT&&CUT.step)return;
  if(TALK||CUT){p.walk=0;return;}
  p.th=(p.th||0)-dt;const near_=!me.off&&!ROOM&&!TRIP;let go2=null,auto_=false;
  if(TOWN)go2=!p.talks&&!p.hush?(auto_=true,[me.x,me.z]):p.post;
  else{const l=!LOT&&LOTS.find(q=>q.sale&&inLot(q,me.x>>4,me.z>>4,0));if(!l)p.offer=null;if(!p.met){go2=[me.x,me.z];auto_=true;}else if(l&&p.offer!==l){go2=[me.x,me.z];auto_=true;}else if(!l)go2=p.post;}
  if(!near_&&auto_){go2=null;auto_=false;}
  if(auto_&&d<27){if(!me.walk){const l=LOTS.find(q=>q.sale&&inLot(q,me.x>>4,me.z>>4,0));p.offer=l;agentTalk();}p.walk=0;lookAt(p,me);return;}
  if(go2){if(p.th<=0){p.th=.45;const e=Math.hypot(p.x-go2[0],p.z-go2[1]);p.way=e>(auto_?24:6)&&!(d<44&&near_&&!auto_)?wayTo(p.x,p.z,go2[0],go2[1]):[];if(auto_&&p.way.length>1)p.way.pop();}}else p.way=[];
  walkBody(p,dt,auto_&&(d>140||PARK&&d>40)?92:54);if(!p.walk){if(d<70&&near_)lookAt(p,me);else{p.hx=yaw.s*-1;p.hz=yaw.c;}}}

/* ---------- getting on, getting off ---------- */
function board(){const D=busDoor(),ag=TOWN&&AG&&!AG.off&&AG.talks;BUS.ride=1;me.way=[[D[0],D[1]+2]];CUT={t:0,look:0,step(dt){this.t+=dt;if(ag&&!this.agIn)AG.way=AG.way&&AG.way.length?AG.way:[[D[0]+16,D[1]+8]];
    if(!this.in){walkBody(me,dt,62);if(!me.way.length||this.t>1.4){this.in=this.t;me.off=true;me.walk=0;thunk();}return;}
    if(ag&&!this.agIn){walkBody(AG,dt,80);if(this.t-this.in>.6){this.agIn=1;AG.off=true;AG.walk=0;thunk();}return;}
    if(!this.go){this.go=this.t;BUS.shut=1;BUS.s=B_WAIT-.7;BUS.k=1;this.look=1;}
    me.x=BUS.x-20;me.z=BUS.z+20;me.vx=-BUS.sp;me.vz=0;const t=this.t-this.go;if(t>1.4)iris(1-clamp((t-1.4)/.5,0,1));if(t>2&&!this.gone){this.gone=1;if(INGAME){INGAME.home();return;}setTimeout(()=>loading(true),200);const was=QS.get('at');location.href='island-test.html?'+(TOWN?'parkville=1':'town=1')+(QS.get('test')?'&test=1':'')+'&by=bus&at='+((T+.0005)%1).toFixed(4);}}};}
function arrive(){me.off=true;const b=BUS;b.ride=1;b.ghost=false;b.s=-2.4;b.k=1;b.x=b.stop+busAt(b.s);VEH.push(b);iris(0);me.x=b.x-20;me.z=b.z+20;cam.mode='follow';camSnap();
  CUT={t:0,look:1,step(dt){this.t+=dt;iris(clamp(this.t/.5,0,1));if(!this.out){me.x=b.x-20;me.z=b.z+20;me.vx=-b.sp;me.vz=0;if(b.s>.75){this.out=this.t;this.look=0;const D=busDoor();me.off=false;me.x=D[0];me.z=D[1]+2;me.y=groundAt(me.x,me.z,18);me.way=[[D[0]-34,D[1]+20]];thunk();}return;}
    walkBody(me,dt,78);if(this.t-this.out>.4&&!this.ag){this.ag=1;if(PARK&&AG){const D=busDoor();AG.x=D[0];AG.z=D[1]+2;AG.y=16;AG.off=!AG.spr;AG.way=[];}}
    if(!me.way.length&&this.t-this.out>.45||this.t-this.out>2){me.way=[];me.walk=0;me.hx=1;me.hz=0;me.x=Math.round(me.x);me.z=Math.round(me.z);b.ride=0;CUT=null;}}};}
ACTS.push(()=>{if(!BUS||!BUS.open||BUS.ride||BUS.s>B_WAIT-2)return null;const D=busDoor();return Math.hypot(me.x-D[0],me.z-D[1])<30&&me.z>BUS.z?{ic:'bus',go:board}:null;},
  ()=>AG&&!AG.off&&!AG.fly&&!AG.walk&&Math.hypot(AG.x-me.x,AG.z-me.z)<27?{ic:'talk',go:agentTalk}:null);

/* ---------- each frame, and the start ---------- */
const PK={on:false};
/* Parkville inside the real game (w3bus.js): the bus takes you back there, you look like you do there, and the test page's clock is not shown */
const INGAME=PARK&&QS.get('ingame')&&parent!==window&&parent.PARKBUS||null;
function parkStep(dt){if(CUT&&CUT.step){const c=CUT;c.step(dt);
    /* a scene that never ends gives you back all the same */
    if(CUT===c&&c.step&&(c.held=(c.held||0)+dt)>10&&!PK.gone&&!c.gone){CUT=null;me.way=[];me.off=false;me.walk=false;if(BUS)BUS.ride=0;iris(1);me.y=groundAt(me.x,me.z,18);if(wedged())freeMe();}}
  riseStep(dt);agentStep(dt);if(PARK&&(PK.t=(PK.t||0)-dt)<0){PK.t=.2;document.body.classList.toggle('nobuild',!(mode==='build'||(LOT&&!CUT&&!DRV&&(ROOM?mine([...ROOM.plan][0]%GX,[...ROOM.plan][0]/GX|0):inLot(LOT,me.x>>4,me.z>>4,1)))));}}
{const g1=go;go=()=>{if(INGAME){document.querySelector('.top.panel').style.display='none';try{audio();}catch(e){}const ml=setInterval(()=>{if(!sprReady)return;clearInterval(ml);try{const S=INGAME.look();if(S){for(const k in S)SPR_ME[k]=S[k];pc.width=S.front.w;pc.height=S.front.h+1;me.im=pim=pcx.createImageData(pc.width,pc.height);me.k='';size();}}catch(e){console.warn('look',e);}},50);}if(RUN){const t=parseFloat(QS.get('at'));T=isFinite(t)?t%1:PARK?.40:.4085;if(DARK){REAL.t=T;T=.95;}timeEl.value=Math.round(T*1000);Ucur=uni(T);}g1();document.getElementById('act').style.setProperty('--pb',document.getElementById('goBuild').style.getPropertyValue('--pb'));PK.on=true;
  if(PARK){document.body.classList.add('nobuild');AG=person('agent',44*16,57*16+8);AG.met=LOT?1:0;AG.post=[46*16+8,49*16+8];if(LOT){me.x=(LOT.ox+13)*16+8;me.z=(LOT.oz===4?22:49)*16+8;camSnap();}}
  if(TOWN&&!FAR){busInit(30*16+8+38,71*16);AG=person('agent',29*16,46*16);AG.post=[32*16,73*16+6];}
  if(LAND&&!PARK){const c=wakeCars();VEH.forEach(v=>v.pal=0);if(c.length)refresh(c,1);}
  if(QS.get('by')==='foot'&&AG)AG.hush=1;if(QS.get('by')==='bus'&&TOWN&&AG){AG.hush=1;AG.talks=1;}
  if(QS.get('by')==='bus'&&BUS)setTimeout(()=>{arrive();if(AG&&PARK){const w=setInterval(()=>{if(AG.spr){clearInterval(w);if(CUT&&!CUT.ag)AG.off=true;}},16);}},0);};}
document.body.append(actB,talkEl,deal);
Object.defineProperties(window.TEST,Object.getOwnPropertyDescriptors({VEH,BODY,PK,LOTS,say,getIn,getOut,board,get DRV(){return DRV;},get CUT(){return CUT;},get BUS(){return BUS;},get AG(){return AG;},get LOT(){return LOT;},get TALK(){return TALK;},get ACT(){return ACT_;},sayNext,dealShow,buyLot,carHits,wayTo,walkMap,get T(){return T;},get RISE(){return RISE;}}));
