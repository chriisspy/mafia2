/* MAFIA 2 island builder test: YOUR HOME (23 Dec 2026). Chris: "make the interior of the parkville house and the island house bigger. have options to expand the room as + buttons on each side of the
   empty space of the interiors to extend the space. pressing + will confirm if they want to spend 7500 coins to extend, then it makes a new empty room. the house should also be double story so add stairs".
   The door of the island house, the suburban house and the show home leads to a place of its own, the way a town cabin's does (cabins.js): the world is put away and the rooms stand where it was.
   A home is a grid of three by three rooms on each of two floors. The middle one is there from the start, with stairs between the floors; the others can be bought, one at a time.
   Any other house somebody builds still has its real inside. In play.js, inside.js and park.js a home is just another ROOM; HIN (park.js) is the home you are in right now. */

/* the walls run along these lines; the rooms are what is between them. HMX0, HMZ0: the first floor square of the middle room */
/* THE ISLAND HUT (hut.js, 24 Dec 2026) has a shape of its own, the square of the hut outside. HMOLD: the shape the home on the island had before that, and Parkville's still has */
const HUT_=typeof HUTL!=='undefined'?HUTL:null,HMOLD=[[0,7,20,27],[0,7,18,25],8,8,12,10,7],HMH=9,HMPRICE=7500,HMMID=4;
let[HMX,HMZ,HMX0,HMZ0,HMW,HMD,HMDOOR]=HUT_?[HUT_.HMX,HUT_.HMZ,HUT_.HMX[1]+1,HUT_.HMZ[1]+1,HUT_.W,HUT_.D,HUT_.door]:HMOLD;
const HMKEY0='m2_home_island_v1',HMKEY=PARK?(QS.get('live')?'m2_home_park_g1':'m2_home_park_v1'):LAND?'':HUT_?'m2_home_island_v2':HMKEY0,HMV=HUT_?2:1;
/* what the first rooms look like */
const HMLOOK={
  sub:{base:'White boards',win:'Window',wall:'Green panelling',floor:'Parquet',kwall:'Subway tiles',kfloor:'Terracotta tiles',rug:'Red rug',rug2:'Cream rug',sofa:'Red sofa',seat:'Classic armchair',pic:'Sunset picture',
    up:'Rose wallpaper',ufloor:'Pale oak',bed:'Blue bed',urug:'Cream rug',upic:'Shapes picture',desk:'Classic desk',dchair:'Classic desk chair',bwall:'Blue panelling',bfloor:'Hexagon tiles'},
  isl:{base:'Plank',win:'Cottage window',wall:'Walnut panels',floor:'Pale oak',kwall:'White planks',kfloor:'Terracotta tiles',rug:'Green rug',rug2:'Red rug',sofa:'Teal sofa',seat:'Captain armchair',pic:'Fish picture',
    up:'Sage paint',ufloor:'Floor boards',bed:'Yellow bed',urug:'Blue rug',upic:'Fish picture',desk:'Captain desk',dchair:'Captain desk chair',bwall:'Subway tiles',bfloor:'Marble tiles'},...(HUT_?{hut:HUT_.look}:{})},HMISL=HUT_?'hut':'isl';
/* your own home as it was last kept; the show home is always the same */
let HMS=null,HMRISE=null,HMFIT=0,HMASK=null;
const hmRect=k=>[HMX[k%3],HMX[k%3+1],HMZ[k/3|0],HMZ[(k/3|0)+1]];
const hmHas=(fl,x,z)=>{for(const k of HIN.R[fl]){const q=hmRect(k);if(x>=q[0]&&x<=q[1]&&z>=q[2]&&z<=q[3])return true;}return false;};
/* the outside of the home: walls with nothing behind them */
const hmShell=(fl,x,z)=>hmHas(fl,x,z)&&!E8.every(([a,b])=>hmHas(fl,x+a,z+b));
const hmFl=()=>ROOM&&ROOM.f?1:0;if(HUT_){HUT_.rect=hmRect;HUT_.shell=hmShell;}

/* ---------- the stairs ---------- two wide along the left wall of the middle room, up towards the back, and the hole they come up through */
const HMBOX_=model((x,y,z)=>x===15?(y===15?PLL:z%5===4?PLD:hs(z/5|0,y>>3,5)>.6?PL2:PL):PL2,{mat:'wood'}),HMCAP_=model((x,y,z)=>y===15?CAPC:x===15?(z%5===4?PLD:hs(z/5|0,y>>3,5)>.6?PL2:PL):PL2,{mat:'wood'});
/* the rail round the hole. m: 1 along its right side, 2 along its front. The posts are a square apart, so it is the same wherever it is seen from */
const hmRail=m=>model((x,y,z)=>{const s=(m&1)&&x>12,f=(m&2)&&z>12;if(!s&&!f||y>13)return 0;const c=s&&f;if(y>=12)return y===13?PLL:PLD;if(c)return x>13||z>13?PL:0;if(y<2)return PLD;const u=s?z:x,v=s?x:z;return v===14&&(u&3)<2?((u&3)?WB2:WB):0;},{mat:'wood',pass:1}),HMRL_=[0,hmRail(1),hmRail(2),hmRail(3)];
const hmStair=(x,y,z)=>{const a=x-HMX0,b=z-HMZ0;return a>=0&&a<2&&b>=0&&(y<4?y>0&&b<5:y===4?b>0&&b<4:b<4&&y<8);};
/* and the squares you step on and off them from, which stay clear */
const hmKeep=(x,y,z)=>{const a=x-HMX0,b=z-HMZ0;return hmStair(x,y,z)||(y<3?b===5&&a>=0&&a<2:b===0&&a===2&&(y===5||y===6));};
const hmHole=k=>{const a=k%GX-HMX0,b=(k/GX|0)-HMZ0;return a>=0&&a<2&&b>0&&b<5;};
function hmStairs(){const S=(a,y,b,id)=>{const i=ci(HMX0+a,y,HMZ0+b);W[i]=id?need(id):0;OBJ[i]=0;COV.delete(i);},s=HUT_?HUT_.stair:ID.stairs[0],HMBOX=HUT_?HUT_.box:HMBOX_,HMCAP=HUT_?HUT_.cap:HMCAP_,HMRL=HUT_?HUT_.rail:HMRL_;
  for(let a=0;a<2;a++){for(let b=0;b<5;b++)for(let y=1;y<8;y++)if(hmStair(HMX0+a,y,HMZ0+b))S(a,y,b,0);for(let q=0;q<4;q++)S(a,1+q,4-q,s);
    S(a,1,3,HMBOX);for(let y=1;y<3;y++)for(const b of[0,1,2])S(a,y,b,HMBOX);S(a,3,1,HMCAP);S(a,3,0,HMCAP);S(a,5,3,HMRL[a?3:2]);}
  S(1,5,1,HMRL[1]);S(1,5,2,HMRL[1]);}

/* ---------- building ---------- */
const hmPut=(n,x,y,z,r)=>place(IT(n),HMX0+x,y,HMZ0+z,r||0),hmSet=(n,x,y,z)=>{const i=ci(x,y,z);W[i]=need(pickId(IT(n),x,y,z,0));OBJ[i]=0;};
/* the floor, the walls and what is over a room, wherever there is nothing yet. base: what the walls are made of; floor: a new floor, or none to leave the one that is there */
function hmBuild(fl,k,base,floor){const[x0,x1,z0,z1]=hmRect(k),Y=fl*4;for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++){const e=x===x0||x===x1||z===z0||z===z1;
    if(e){if(!W[ci(x,Y,z)])hmSet('Plank',x,Y,z);if(floor||hmShell(fl,x,z))for(let y=1;y<4;y++)if(!W[ci(x,Y+y,z)])hmSet(base,x,Y+y,z);}
    else if(floor||!W[ci(x,Y,z)])hmSet(floor||'Floor boards',x,Y,z);
    if(!W[ci(x,Y+4,z)])hmSet('Plank',x,Y+4,z);}}
/* paint: every side of a wall that looks into these squares */
function hmPaint(fl,x0,x1,z0,z1,n){for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++)SDIR.forEach(([a,b],d)=>{const X=x+a,Z=z+b;if(X>=x0&&X<=x1&&Z>=z0&&Z<=z1)return;for(let y=1;y<4;y++){const i=ci(X,fl*4+y,Z);if(!W[i]||!paintable(W[i]))continue;const c=(COV.get(i)||Z5).slice();c[d^1]=SKN.get(typeof n==='function'?n(X,Z,d):n)|0;COV.set(i,c);}});}
function hmRug(fl,x0,x1,z0,z1,n){for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++){const i=ci(HMX0+x,fl*4,HMZ0+z),c=(COV.get(i)||Z5).slice();c[4]=SKN.get(n)|0;COV.set(i,c);}}
const hmWin=(n,x,y,z)=>{const i=ci(HMX0+x,y,HMZ0+z);W[i]=0;hmPut(n,x,y,z);};
/* the middle room of both floors, empty: walls, floors, windows, the front door */
function hmShells(L){hmBuild(0,HMMID,L.base,L.floor);hmBuild(1,HMMID,L.base,L.ufloor);hmStairs();for(let y=1;y<3;y++)W[ci(HMX0+HMDOOR,y,HMZ0+HMD)]=0;hmPut('Door',HMDOOR,1,HMD);if(L.hut){HUT_.wins.forEach((w,fl)=>w.forEach(([x,z])=>hmWin(L.win,x,fl*4+2,z)));return;}
  for(const[x,z]of[[6,-1],[9,-1],[-1,6],[3,HMD],[10,HMD],[HMW,4]])hmWin(L.win,x,2,z);for(const[x,z]of[[3,-1],[9,-1],[-1,5],[-1,8],[2,HMD],[8,HMD],[HMW,7]])hmWin(L.win,x,6,z);}
function hmBelow(L){const p=hmPut,x=HMX0,z=HMZ0;if(L.hut){hmPaint(0,x,x+HMW-1,z,z+HMD-1,L.wall);return HUT_.below();}hmPaint(0,x,x+HMW-1,z,z+HMD-1,(X,Z,d)=>d===2&&X>x+7?L.kwall:L.wall);for(let b=0;b<3;b++)for(let a=8;a<12;a++)hmSet(L.kfloor,x+a,0,z+b);
  /* the fire, with a chair in front of it */
  p('Bookshelf',3,1,0);p('Bookshelf',3,2,0);p('Fireplace',4,1,0);p(L.pic,4,3,0);hmRug(0,3,5,1,3,L.rug2);p(L.seat,5,1,4,2);
  /* the kitchen */
  p('Fridge',8,1,0);p('Kitchen sink',9,1,0);p('Cooker',10,1,0);p('Kitchen drawers',11,1,0);p('Wall cupboard',11,2,0);p('Teapot',11,2,0);
  /* somewhere to eat */
  p('Table',8,1,4);p('Table',9,1,4);p('Vase of flowers',9,2,4);p('Chair',8,1,3,0);p('Chair',9,1,3,0);p('Chair',8,1,5,2);p('Chair',9,1,5,2);
  /* the telly, and a sofa for two */
  p('Telly',0,1,8,1);hmRug(0,2,4,7,8,L.rug);p(L.sofa,4,1,7,3);p(L.sofa,4,1,8,3);p('Big plant',0,1,9);p('Floor lamp',4,1,9);p('Fish tank',11,1,5,3);p('Fish tank',11,1,6,3);p('Pot plant',11,1,9);hmRug(0,HMDOOR,HMDOOR,9,9,'Door mat');}
function hmAbove(L){const p=hmPut,x=HMX0,z=HMZ0;if(L.hut){hmPaint(1,x,x+HMW-1,z,z+HMD-1,L.up);return HUT_.above();}
  /* the bathroom in the corner */
  for(let y=5;y<8;y++){for(let b=0;b<4;b++)hmSet(L.base,x+7,y,z+b);for(let a=8;a<12;a++)hmSet(L.base,x+a,y,z+3);}for(let y=5;y<7;y++)W[ci(x+9,y,z+3)]=0;p('Door',9,5,3);
  hmPaint(1,x,x+HMW-1,z,z+HMD-1,L.up);hmPaint(1,x,x+6,z,z+3,L.up);hmPaint(1,x+7,x+11,z+4,z+4,(X,Z,d)=>L.up);hmPaint(1,x+8,x+11,z,z+2,L.bwall);for(let b=0;b<3;b++)for(let a=8;a<12;a++)hmSet(L.bfloor,x+a,4,z+b);
  p('Bath',8,5,0);p('Basin',10,5,0);p('Mirror',10,6,0);p('Toilet',11,5,0);
  /* the bed, the wardrobe, a desk */
  p('Bedside table',0,5,4,1);p('Table lamp',0,6,4);p(L.bed,0,5,5,1);p(L.bed,0,5,6,1);p('Bedside table',0,5,7,1);p('Pile of books',0,6,7);hmRug(1,2,4,5,6,L.urug);p('Wardrobe',5,5,0);p(L.upic,4,7,0);
  p('Bookshelf',11,5,4,3);p('Bookshelf',11,6,4,3);p(L.desk,11,5,5,3);p('Laptop',11,6,5,3);p(L.dchair,10,5,5,1);p('Big plant',11,5,9);p('Chest of drawers',5,5,9,2);p('Vase of flowers',5,6,9);p('Floor lamp',4,5,9);}

/* ---------- keeping it ---------- */
/* names once, then a number for each block: where it is, which name, what it belongs to */
function hmKept(){const n=[],at_=new Map(),c=[],cov=[];for(let y=0;y<HMH;y++)for(let z=0;z<26;z++)for(let x=0;x<28;x++){const i=ci(x,y,z),q=x+28*(z+26*y),k=W[i]&&!hmStair(x,y,z)?KEY[W[i]]:0;if(k){if(!at_.has(k)){at_.set(k,n.length);n.push(k);}c.push([q,at_.get(k),OBJ[i]]);}const v=COV.get(i);if(v&&v.some(Boolean))cov.push([q,...v.map(s=>s?SK[s].n:0)]);}
  return{v:HMV,rooms:HIN.R.map(r=>[...r]),n,c,cov};}
function hmBack(s){const up=objN;let hi=0;HIN.R=s.rooms.map(r=>new Set(r));const pos=q=>ci(q%28,q/728|0,(q/28|0)%26);for(const[q,k,o]of s.c){const id=BYKEY.get(s.n[k]);if(!id)continue;const i=pos(q);W[i]=need(id);OBJ[i]=o?o+up:0;hi=Math.max(hi,o|0);}objN=up+hi+1;
  for(const[q,...c]of s.cov){const v=c.map(n=>n?SKN.get(n)|0:0);if(v.some(Boolean))COV.set(pos(q),v);}
  /* a block that is not in the game any more never leaves a hole in the house */
  HIN.R.forEach((r,fl)=>{for(const k of r)hmBuild(fl,k,'Plank',0);});hmStairs();if(!isDoor(at(HMX0+HMDOOR,1,HMZ0+HMD))){for(let y=1;y<3;y++){const i=ci(HMX0+HMDOOR,y,HMZ0+HMD);W[i]=0;OBJ[i]=0;}hmPut('Door',HMDOOR,1,HMD);}}
/* every coin here is pretend. In Parkville the purse is kept with the block of land */
function hmWrite(){if(!HMKEY||QS.get('test')||!HMS)return true;try{const o={...HMS};if(PARK)o.lot=LOTS.indexOf(LOT);else o.coins=COINS;localStorage.setItem(HMKEY,JSON.stringify(PARK?esKeep('i',HMKEY,o,homePack):o));if(PARK&&HIN){const p=JSON.parse(localStorage.getItem(PKEY)||'null');if(p&&p.coins!==COINS){p.coins=COINS;p.purse=PURSE;localStorage.setItem(PKEY,JSON.stringify(p));}}return true;}catch(e){unsaved();return false;}}
function hmLoad(){if(HMS||!HMKEY||QS.get('test'))return;try{if(PARK)esPull('i',HMKEY,homeOpen);const s=JSON.parse(localStorage.getItem(HMKEY)||'null');if(!s||s.v!==HMV||!Array.isArray(s.rooms)||!s.c||!s.n||PARK&&(INGAME&&s.u!==undefined?s.u!==INGAME.uid():s.lot!==LOTS.indexOf(LOT)))return hmOld();HMS=s;if(!PARK&&s.coins>=0)COINS=s.coins;}catch(e){console.warn('home',e);}}

/* ---------- the world makes way, and comes back ---------- */
function hmStash(){const s={W:W.slice(),O:OBJ.slice(),C:new Map(COV),V:VEH.splice(0)};W.fill(0);OBJ.fill(0);COV.clear();DOPEN.clear();return s;}
function hmRestore(s){W.set(s.W);OBJ.set(s.O);COV.clear();for(const[k,v]of s.C)COV.set(k,v);VEH.splice(0,VEH.length,...s.V);DOPEN.clear();}
/* do something with nothing there, and put it all back */
function hmAside(f){const s=hmStash(),n=objN;try{return f();}finally{hmRestore(s);objN=Math.max(n,objN);}}
const hmSettle=()=>{for(let k=0;k<2;k++)for(let y=0;y<HMH;y++)for(let z=0;z<26;z++)for(let x=0;x<28;x++)reshape(x,y,z);};
/* every square of a floor you can be on */
function hmPlan(f){const p=new Set(),all=new Set(),fl=f?1:0;for(const k of HIN.R[fl]){const[x0,x1,z0,z1]=hmRect(k);for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++){const id=at(x,f+1,z),q=cc(x,z);if(hmShell(fl,x,z))continue;if(id&&SOLIDK(id)){if(x>x0&&x<x1&&z>z0&&z<z1)all.add(q);}else p.add(q);}}
  for(const q of p)all.add(q);return[p,all];}
/* a home, on its way in: d = the door you came through and which way */
function hmRoom(d,dx,dz,own,look,who){return{f:0,plan:null,home:1,
  swap(){landAll();if(saveT)saveNow();const s=hmStash();HIN={own:true,who,look:HMLOOK[look],R:[new Set([HMMID]),new Set([HMMID])],s};undo.length=redo.length=0;
    let kept=own?HMS:null;if(who){const i=INGAME.inside(who);HIN.seen=i;kept=i?homeOpen(i):null;}
    if(kept)hmBack(kept);else{hmShells(HIN.look);hmBelow(HIN.look);hmAbove(HIN.look);}hmSettle();[this.plan,this.was]=hmPlan(0);if(own&&!HMS){HMS=hmKept();hmWrite();}HIN.own=own;
    document.body.classList.toggle('nobuild',!own);const e={x:HMX0+HMDOOR,y:1,z:HMZ0+HMD};me.x=e.x*16+8;me.z=e.z*16+5;me.y=16;if(TRIP){TRIP.dx=0;TRIP.dz=-1;TRIP.st=1;TRIP.next=e;}},
  back(){landAll();hmShut();if(HMRISE)hmRiseEnd();if(own){HMS=hmKept();hmWrite();}const s=HIN.s;HIN=null;hmRestore(s);undo.length=redo.length=0;clearTimeout(saveT);saveT=0;
    me.x=d.x*16+8-dx*3;me.z=d.z*16+8-dz*3;me.y=d.y*16;if(TRIP){TRIP.dx=-dx;TRIP.dz=-dz;TRIP.st=(dx?dx:dz)>0?1:-1;TRIP.next={x:d.x,y:d.y,z:d.z};}}};}

/* ---------- which doors lead to it ---------- */
/* where the house stands that the place started with: x0 x1 z0 z1, and whose it is */
const hmHouses=()=>PARK?[...(LOT?[[LOT.ox+6,LOT.ox+16,LOT.oz+3,LOT.oz+12,1]]:[]),[LOTS[4].ox+6,LOTS[4].ox+16,LOTS[4].oz+3,LOTS[4].oz+12,0],...LOTS.filter(l=>l.who||l.sale).map(l=>[l.ox+6,l.ox+16,l.oz+3,l.oz+12,0,l.who||0])]:LAND?[[HX+6,HX+16,3,12,1]]:[[13,17,8,12,1]];
const hmDoorIn=q=>{for(let z=q[2];z<=q[3];z++)for(let x=q[0];x<=q[1];x++)for(let y=0;y<GY-1;y++)if(isDoor(at(x,y,z)))return true;return false;};
/* 0: an ordinary door. Otherwise the house it is the door of. If the house has gone, the next house you walk into is your home, so what is in it is never lost */
let HMALT=null;
function hmOf(d,dx,dz){const H=hmHouses(),X=d.x+dx,Z=d.z+dz,inn=q=>d.x>=q[0]&&d.x<=q[1]&&d.z>=q[2]&&d.z<=q[3];const h=H.find(q=>inn(q)&&X>=q[0]&&X<=q[1]&&Z>=q[2]&&Z<=q[3]);if(h)return h;if(H.some(inn))return 0;
  /* a friend who built another house on their block: the way into that one is the way into their home */
  if(PARK){const l=LOTS.find(l=>l.who&&inLot(l,d.x,d.z));if(l){const f=H.find(q=>q[5]===l.who);return f&&!hmDoorIn(f)?f:0;}}
  const o=H.find(q=>q[4]);if(!o||hmDoorIn(o)||PARK&&!mine(d.x,d.z))return 0;const a=HMALT&&isDoor(at(...HMALT))?HMALT:null;if(!a){HMALT=[d.x,d.y,d.z];return o;}return a[0]===d.x&&a[1]===d.y&&a[2]===d.z?o:0;}
if(!TOWN){const td0=tryDoor;let kn=0;tryDoor=(jx,jz)=>{
    /* a door on the top floor with nothing outside it stays shut */
    if(HIN&&!TRIP&&mode==='play'&&ROOM&&ROOM.f){for(const q of[0,-6,6]){const d=doorAt((me.x+jx*7-jz*q)|0,(me.z+jz*7+jx*q)|0);if(d&&hmShell(1,d.x,d.z)){const n=performance.now();if(n-kn>1600){kn=n;snd('locked');}return false;}}}
    if(HMRISE)return false;const r=td0(jx,jz);if(r&&TRIP&&!ROOM&&typeof MADDOOR!=='undefined'&&TRIP.d.x===MADDOOR[0]&&TRIP.d.z===MADDOOR[1]){TRIP.to='in';TRIP.d.room=madRoom(TRIP.d,TRIP.dx,TRIP.dz);return r;}if(r&&TRIP&&!ROOM){const T_=TRIP,d=T_.d,h=T_.to==='in'||covered(d.x+T_.dx,d.y,d.z+T_.dz)?hmOf(d,T_.dx,T_.dz):0;if(h){T_.to='in';d.room=hmRoom(d,T_.dx,T_.dz,!!h[4],LAND?'sub':HMISL,h[5]);}}return r;};
  /* the street, the bus, the neighbours and the cars wait outside */
  const w0=wreckStep,b0=busStep,f0=folkStep,p0=parkStep,m0=mend,k0=wakeCars;wreckStep=dt=>{if(!HIN)return w0(dt);airStep(dt);if(cam.sh>0)cam.sh=Math.max(0,cam.sh-dt*1.8);};busStep=dt=>{if(!HIN)b0(dt);};folkStep=dt=>{if(!HIN)f0(dt);};parkStep=dt=>{if(!HIN)p0(dt);};mend=(dt,all)=>HIN?0:m0(dt,all);wakeCars=()=>HIN?[]:k0();
  const sn0=saveNow;saveNow=()=>{if(!HIN)return sn0();clearTimeout(saveT);saveT=0;if(!HIN.own||HMRISE)return;HMS=hmKept();hmWrite();};
  /* the paper's white edges go by the floor each wall is on, not by the floor you are on */
  const d0=dress;dress=(n,x,y,z)=>{if(!HIN||!ROOM)return d0(n,x,y,z);const f=ROOM.f;ROOM.f=y>=4?4:0;try{return d0(n,x,y,z);}finally{ROOM.f=f;}};
  /* the stairs and the outside walls stay */
  const cp0=canPlace;canPlace=(it,x,y,z,r)=>{if(!cp0(it,x,y,z,r))return false;if(!HIN||!ROOM)return true;const B=it.bigs?it.bigs[(r|0)&3]:it.big,C=B?B.cells:it.door?[[0,0,0],[0,1,0]]:[[0,0,0]];return C.every(c=>!hmKeep(x+c[0],y+c[1],z+c[2]));};
  const db0=doBreak;doBreak=function(x,y,z,op){if(HIN&&ROOM){const m=M[at(x,y,z)],door=isDoor(at(x,y,z))&&x===HMX0+HMDOOR&&z===HMZ0+HMD;if(m&&y>ROOM.f&&(hmStair(x,y,z)||door||m.wall!==undefined&&hmShell(hmFl(),x,z))||HMRISE){if(!stroke||!stroke.paint)sfx('bad');return false;}}return db0.apply(null,arguments);};
  const dc0=doCut;doCut=(it,x,y,z,op)=>!(HIN&&ROOM&&(HMRISE||it.door&&ROOM.f&&hmShell(1,x,z)||hmStair(x,y,z)))&&dc0(it,x,y,z,op);
  /* the rail: from the stairs you bump along it, from the room you stop at it. The only way onto them upstairs is from the back */
  const tm0=tryMove;tryMove=(nx,nz)=>{if(!HIN||!ROOM||HIN.mad)return tm0(nx,nz);const X=HMX0*16,Z=HMZ0*16,a=nx-X,b=nz-Z,oa=me.x-X,ob=me.z-Z;if(oa<31&&ob>14&&ob<66&&(ROOM.f||me.y>16)){if(a>26&&b<65)nx=X+(oa>26?Math.max(26,oa-1.5):26);}else if(ROOM.f&&a<35&&b>17&&b<69)return false;return tm0(nx,nz);};
  /* never over the hole */
  const fs0=freeSpot;freeSpot=(x,z)=>{if(!HIN||HIN.mad)return fs0(x,z);const R=ROOM,P=R.plan;R.plan=new Set([...P].filter(k=>!hmHole(k)));try{return fs0(x,z);}finally{R.plan=P;}};
  const us0=unstick;unstick=()=>{if(HIN&&!HIN.mad&&hmHole(cc(me.x>>4,me.z>>4))&&Math.abs(groundAt(me.x,me.z,me.y)-me.y)<2)return;us0();};
}

/* ---------- up and down ---------- */
/* a friend's home, while you stand in it: what they put down or take away shows (24 Dec 2026). Looked at every 4 seconds, drawn again only when it is not the same */
function hmGuest(){const i=INGAME.inside(HIN.who,6000);if(!i||i===HIN.seen)return;HIN.seen=i;const s=homeOpen(i);if(!s)return;const f=ROOM.f;W.fill(0);OBJ.fill(0);COV.clear();DOPEN.clear();hmBack(s);hmSettle();[ROOM.plan,ROOM.was]=hmPlan(f);
  /* something now stands where you stand: to the nearest free square */
  const X=me.x>>4,Z=me.z>>4;if(!ROOM.plan.has(cc(X,Z))){let b=null,bd=1e9;for(const q of ROOM.plan){const x=q%GX,z=q/GX|0,d=Math.hypot(x-X,z-Z);if(d<bd){bd=d;b=[x,z];}}if(b){me.x=b[0]*16+8;me.z=b[1]*16+8;}}
  roomShow();findLights();V3.touch(false);}
let hmGt=0;
if(!TOWN){const rs0=roomStep;roomStep=dt=>{if(HIN&&ROOM&&!TRIP&&mode==='play'){const f=ROOM.f?(me.y<=48?0:4):(me.y>=56?4:0);if(f!==ROOM.f){ROOM.f=f;[ROOM.plan,ROOM.was]=hmPlan(f);undo.length=redo.length=0;roomShow();findLights();V3.touch(false);}}rs0(dt);if(HIN){hmRiseStep(dt);hmPlus();if(HIN&&HIN.who&&!HIN.own&&ROOM&&!TRIP&&INGAME&&(hmGt+=dt)>4){hmGt=0;hmGuest();}}};
  /* upstairs you see the stairs going down through the hole */
  const sh0=roomShow;roomShow=()=>{sh0();if(!HIN||!ROOM.f)return;const N=nearDirs();if(N[0]||N[2])return;for(let b=0;b<5;b++)for(let y=1;y<4;y++)for(let a=-1;a<2;a++){const i=ci(HMX0+a,y,HMZ0+b);WR[i]=W[i];}};if(HUT_){const s1=roomShow;roomShow=()=>{s1();HUT_.edge();};}
  /* how much of it is on the screen: walking about the camera stays as close as the first room needs and goes along with you; building, the whole floor is there with room round it */
  const rb0=roomBounds,box=(x0,x1,z0,z1)=>{const f=ROOM.f,P=[];for(const x of[x0,x1])for(const z of[z0,z1])for(const y of[f,f+4])P.push(proj(x*16,y*16,z*16));const a=P.map(p=>p[0]),b=P.map(p=>p[1]);return[Math.min(...a),Math.max(...a),Math.min(...b),Math.max(...b)];};
  roomBounds=()=>{if(!HIN)return rb0();if(HIN.mad){const R_=HIN.box||RM_,q=box(R_[0]+.7,R_[1]+.3,R_[2]+.7,R_[3]+.3);q[2]-=22;return q;}if(HMFIT){const b=box(HMX[1],HMX[2]+1,HMZ[1],HMZ[2]+1);/* the hut is small: a little further back, so all of it is on the screen */if(HUT_){b[0]-=28;b[1]+=28;}return b;}let x0=99,x1=0,z0=99,z1=0;for(const k of HIN.R[hmFl()]){const q=hmRect(k);x0=Math.min(x0,q[0]);x1=Math.max(x1,q[1]+1);z0=Math.min(z0,q[2]);z1=Math.max(z1,q[3]+1);}const b=box(x0,x1,z0,z1);if(mode==='build'&&HIN.own)for(const s of hmSpots()){const p=proj(s.x*16,ROOM.f*16+20,s.z*16);b[0]=Math.min(b[0],p[0]-15);b[1]=Math.max(b[1],p[0]+15);b[2]=Math.min(b[2],p[1]-15);b[3]=Math.max(b[3],p[1]+15);}return b;};
  const v0=viewRoom,ft0=fitRoom;viewRoom=()=>{if(!HIN)return v0();HMFIT=1;try{zoom=bestZoom();}finally{HMFIT=0;}yaw.t=yaw.p=wrap(yaw.p);yaw.v=0;cam.mode='follow';cam.zt=0;size();camSnap();};
  fitRoom=()=>{if(!HIN)return ft0();let d;if(mode==='play'){HMFIT=1;try{d=bestZoom()-zoomAt();}finally{HMFIT=0;}}else{const b=roomBounds();d=clamp(Math.floor(Math.min(view.clientWidth*dpr*1.02/(b[1]-b[0]),view.clientHeight*dpr/(b[3]-b[2]))),Math.max(2,SC0-2),SC0+1)-SC0-zoomAt();}if(d)setZoom(d);const h=camHome();cam.ax=h[0];cam.ay=h[1];if(mode==='build')cam.mode='build';};
}

/* ---------- a new room ---------- */
/* everywhere one can still go on this floor: beside a room you have, never in front of the front door. x, z: where its + floats, in floor squares */
function hmSpots(fl=hmFl()){const L=[],R=HIN.R[fl];for(let k=0;k<9;k++){if(R.has(k)||!fl&&k===HMMID+3)continue;const c=k%3,r=k/3|0,n=[[1,0],[-1,0],[0,1],[0,-1]].map(([a,b])=>[a,b,c+a,r+b]).filter(q=>q[2]>=0&&q[2]<3&&q[3]>=0&&q[3]<3&&R.has(q[2]+3*q[3])).sort((a,b)=>(b[2]+3*b[3]===HMMID)-(a[2]+3*a[3]===HMMID))[0];if(!n)continue;
    const q=hmRect(k),s={k,fl,from:n[2]+3*n[3],dx:-n[0],dz:-n[1],x:(q[0]+q[1]+1)/2,z:(q[2]+q[3]+1)/2};if(n[0])s.x=n[0]>0?q[1]-2.5:q[0]+3.5;else s.z=n[1]>0?q[3]-2.5:q[2]+3.5;L.push(s);}return L;}
/* somewhere in the wall between two rooms with nothing in the way on either side: the nearest to the middle of it. Two squares wide */
/* how far it is on foot from the way in to each square of a floor. Going through a door counts for a lot, so a new room never opens off the bathroom if it can open off the bedroom */
function hmWalk(fl){const f=fl*4,D=new Map(),s=fl?cc(HMX0+2,HMZ0):cc(HMX0+HMDOOR,HMZ0+HMD-1),q=[[s,0]];while(q.length){const[k,d]=q.shift();if(D.has(k)&&D.get(k)<=d)continue;D.set(k,d);const x=k%GX,z=k/GX|0;for(const[a,b]of SDIR){const X=x+a,Z=z+b;if(!hmHas(fl,X,Z)||hmShell(fl,X,Z)||hmHole(cc(X,Z)))continue;const id=at(X,f+1,Z);if(id&&!isDoor(id))continue;q.push([cc(X,Z),d+(id?1000:1)]);}}return D;}
function hmGap(s){const D=hmWalk(s.fl),far=a=>{const d=D.get(cc(...c(a,-1)));return d===undefined?60:d>=1000?25:0;};const q=hmRect(s.k),Y=s.fl*4,L=[],wx=s.dx>0?q[0]:q[1],wz=s.dz>0?q[2]:q[3],a0=(s.dx?q[2]:q[0])+1,a1=(s.dx?q[3]:q[1])-1,m=(a0+a1-1)/2,c=(a,o)=>s.dx?[wx+s.dx*o,wz*0+a]:[a,wz+s.dz*o];
  const clear=a=>{let n=0;for(const o of[-1,1]){const[x,z]=c(a,o);if(HUT_&&hmStair(x,Y+1,z))n+=50;if(!s.fl||!hmHole(cc(x,z)))for(let y=1;y<4;y++){const id=W[ci(x,Y+y,z)];if(id)n++;}else n+=50;}return n;};
  for(let a=a0;a<a1;a++)L.push([(clear(a)+clear(a+1))*200+far(a)+far(a+1)+Math.abs(a-m),a]);L.sort((a,b)=>a[0]-b[0]);const a=L[0][1];return{cells:[a,a+1].map(v=>c(v,0)),front:[a,a+1].flatMap(v=>[c(v,-1),c(v,1)]),ok:L[0][0]<200};}
/* THE ONE PLACE COINS ARE SPENT ON A HOME. side: one of hmSpots (or its number, 0 to 8). floor: 0 or 1. In the game the server takes the coins (functions/park.js pkRoom) and the room goes up when it says yes */
const hmCost=(k,floor)=>{const o=INGAME&&INGAME.own();return o&&o.r&&o.r[(floor?1:0)+'_'+k]?0:HMPRICE;};
function houseBuyRoom(side,floor){const k=typeof side==='number'?side:side.k,s=HIN&&HIN.own&&!HMRISE&&hmSpots(floor).find(q=>q.k===k);if(!s||COINS<hmCost(k,floor))return false;
  if(INGAME){if(PK.pay)return true;PK.pay=1;INGAME.buy('pkRoom',{k,f:floor?1:0}).then(()=>{PK.pay=0;const q=HIN&&HIN.own&&ROOM&&!HMRISE&&hmSpots(floor).find(q=>q.k===k);if(!q)return;snd('coins');buzz(20);hmAdd(q);},e=>{PK.pay=0;sfx('bad');INGAME.say(e.message);});return true;}
  COINS-=HMPRICE;snd('coins');buzz(20);hmAdd(s);return true;}
/* the room itself: plain walls, plain boards, a window or two and an open doorway. It is kept at once; what you see is it going up */
function hmMake(s){const L=HIN.look,[x0,x1,z0,z1]=hmRect(s.k),Y=s.fl*4;HIN.R[s.fl].add(s.k);
  /* a window that looked out on the garden is a wall now */
  for(const n of HIN.R[s.fl])if(n!==s.k)for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++)if((x===x0||x===x1||z===z0||z===z1)&&!hmShell(s.fl,x,z))for(let y=1;y<4;y++){const i=ci(x,Y+y,z),m=M[W[i]];if(m&&m.op&&!m.op.d){OBJ[i]=0;W[i]=need(WALLS[m.op.m].ids[0]);}}
  hmBuild(s.fl,s.k,L.base,L.nfloor||'Floor boards');if(s.fl)hmStairs();hmPaint(s.fl,x0+1,x1-1,z0+1,z1-1,L.nwall||'Cream paint');
  const mx=(x0+x1)>>1,mz=(z0+z1)>>1;for(const[x,z]of[[mx,z0],[mx,z1],[x0,mz],[x1,mz]])if(hmShell(s.fl,x,z)&&M[W[ci(x,Y+2,z)]].wall!==undefined){W[ci(x,Y+2,z)]=0;place(IT(L.win),x,Y+2,z,0);}
  const g=hmGap(s);if(!g.ok)hmMove(g.front,s.fl);for(const[x,z]of g.cells){for(let y=1;y<4;y++){const i=ci(x,Y+y,z);if(OBJ[i])breakAt(i);W[i]=0;OBJ[i]=0;COV.delete(i);}hmSet(L.nfloor||'Floor boards',x,Y,z);COV.delete(ci(x,Y,z));}
  for(const[x,z]of g.cells)hmPaint(s.fl,x,x,z,z,L.nwall||'Cream paint');
  return g;}
function hmAdd(s){landAll();const w0=W.slice(),o0=OBJ.slice(),c0=new Map(COV),[x0,x1,z0,z1]=hmRect(s.k),Y=s.fl*4;undo.length=redo.length=0;const R=ROOM;ROOM=null;let g;try{g=hmMake(s);}finally{ROOM=R;}hmSettle();HMS=hmKept();hmWrite();
  /* then back to how it was, and block by block to how it will be */
  const D=[];for(let i=0;i<W.length;i++)if(W[i]!==w0[i]||OBJ[i]!==o0[i]||COV.get(i)!==c0.get(i)&&String(COV.get(i))!==String(c0.get(i)))D.push([i,W[i],OBJ[i],COV.get(i)]);W.set(w0);OBJ.set(o0);COV.clear();for(const[i,c]of c0)COV.set(i,c);
  const e=g.cells[0],key=d=>{const i=d[0];return((i/COLS)|0)*100+Math.hypot(i%GX-e[0],((i/GX|0)%GZ)-e[1])*3+(d[1]?0:-60);};D.sort((a,b)=>key(a)-key(b));HMRISE={D,i:0,t:0,s};
  for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++)if(!hmShell(s.fl,x,z)&&!W[ci(x,Y+1,z)])ROOM.plan.add(cc(x,z));cover.classList.add('on');hmPlus();fitRoom();}
function hmRiseStep(dt){const R=HMRISE;if(!R)return;R.t+=dt;const want=Math.min(R.D.length,Math.floor(ease(Math.max(0,R.t-.25)/1.5)*R.D.length));if(want<=R.i||want-R.i<6&&want<R.D.length&&R.t<1.8)return;const cs=[];for(;R.i<want;R.i++){const[i,id,o,c]=R.D[R.i];W[i]=need(id);OBJ[i]=o;c?COV.set(i,c):COV.delete(i);cs.push(i);}
  if(R.i>=R.D.length){hmRiseEnd();return;}refresh(cs,1);const i=cs[cs.length>>1],x=i%GX,z=(i/GX|0)%GZ,y=(i/COLS)|0;dust(x,y,z,5);if((R.p=(R.p||0)-1)<0){R.p=4;sfx('place',M[W[i]]?M[W[i]].mat:'wood');}}
function hmRiseEnd(){const R=HMRISE;if(!R)return;HMRISE=null;for(;R.i<R.D.length;R.i++){const[i,id,o,c]=R.D[R.i];W[i]=need(id);OBJ[i]=o;c?COV.set(i,c):COV.delete(i);}hmSettle();cover.classList.remove('on');if(!ROOM)return;[ROOM.plan,ROOM.was]=hmPlan(ROOM.f);roomShow();findLights();V3.touch(false);
  const q=hmRect(R.s.k);for(let n=0;n<3;n++)dust(q[0]+2+Math.random()*(q[1]-q[0]-3)|0,R.s.fl*4+1,q[2]+2+Math.random()*(q[3]-q[2]-3)|0,8);sfx('place','wood');snd('bought');cam.kick.v+=24;buzz(12);}
/* things standing where the doorway goes: they move to the nearest free floor */
function hmMove(cells,fl){const Y=fl*4,seen=new Set();for(const[x,z]of cells)for(let y=1;y<4;y++){const i=ci(x,Y+y,z);if(!W[i]||seen.has(i)||hmStair(x,Y+y,z))continue;const G=[];if(OBJ[i]){for(let j=0;j<W.length;j++)if(OBJ[j]===OBJ[i])G.push(j);}else G.push(i);
    const g=G.map(j=>[j%GX,j/COLS|0,(j/GX|0)%GZ,W[j]]);for(const j of G){seen.add(j);W[j]=0;OBJ[j]=0;}hmFind(g,cells);}}
/* put a thing (its blocks, where they were) down again: where it was if it fits, or the nearest place that is free. shut: squares it may not go on */
function hmFits(g,a,b,c,shut){const lo=Math.min(...g.map(q=>q[1]))+b,fl=lo>4?1:0,mt=M[baseOf(g[0][3])].mount;for(const[x,y,z,id]of g){const X=x+a,Y=y+b,Z=z+c;if(!inG(X,Y,Z)||Y<=fl*4||Y>fl*4+3||W[ci(X,Y,Z)]||hmKeep(X,Y,Z)||!hmHas(fl,X,Z)||hmShell(fl,X,Z)||!M[at(X,fl*4,Z)]||!M[at(X,fl*4,Z)].full||shut&&shut.some(q=>q[0]===X&&q[1]===Z)||fl===0&&X===HMX0+HMDOOR&&Z>HMZ0+HMD-3)return false;
    if(HMX.includes(X)||HMZ.includes(Z))return false;}
  if(mt){const d=BACK[M[baseOf(g[0][3])].rot|0],n=at(g[0][0]+a+d[0],g[0][1]+b,g[0][2]+c+d[1]);return!!n&&M[n].wall!==undefined;}if(!a&&!b&&!c)return lo===fl*4+1||!!at(g[0][0],lo-1,g[0][2]);return lo===fl*4+1;}
function hmLay(g,a,b,c){const n=new Map(),o=new Map();for(const q of g)n.set(q[4],(n.get(q[4])||0)+1);for(const[x,y,z,id,k]of g){const i=ci(x+a,y+b,z+c);W[i]=need(baseOf(id));OBJ[i]=n.get(k)>1?o.get(k)||o.set(k,objN++).get(k):0;}}
function hmFind(g,shut,ok){if(hmFits(g,0,0,0,shut)&&(!ok||ok(g,0,0,0))){hmLay(g,0,0,0);return true;}const mt=M[baseOf(g[0][3])].mount,lo=Math.min(...g.map(q=>q[1])),L=[];for(const fl of[0,1])for(let c=-26;c<27;c++)for(let a=-28;a<29;a++){const b=mt?fl*4+2-g[0][1]:fl*4+1-lo;L.push([Math.hypot(a,c)+(Math.abs(b)>3?40:0),a,b,c]);}L.sort((a,b)=>a[0]-b[0]);
  for(const[,a,b,c]of L)if(hmFits(g,a,b,c,shut)&&(!ok||ok(g,a,b,c))){hmLay(g,a,b,c);return true;}return false;}

/* ---------- the + buttons ---------- one in the empty space on every side a room can still go, only while you build */
const cover=document.createElement('div');cover.id='hmCover';const HMB=[];document.body.append(cover);
{const st=document.createElement('style');st.textContent=`.hplus{position:absolute;left:0;top:0;width:51px;height:51px;margin:-25px 0 0 -25px;background-size:100% 100%;image-rendering:pixelated;z-index:6;will-change:transform}.hplus:active{filter:brightness(1.25)}
#hmCover{position:fixed;inset:0;z-index:7;display:none}#hmCover.on{display:block}#hmCover.dim{background:#0b091873}#deal #dYes{display:grid;place-items:center}#deal #dYes canvas{width:30px;height:30px}#dYes:disabled canvas{filter:grayscale(1) brightness(.75)}`;document.head.append(st);}
let hmPic='';const hmPlusArt=()=>{if(hmPic)return hmPic;const c=disc(17,(d,R)=>d>R?null:d>R-1?'#181425':'#3a4467'),x=c.getContext('2d'),R=(k,a,b,w,h)=>{x.fillStyle=k;x.fillRect(a,b,w,h);};R(UP_.K,6,3,5,11);R(UP_.K,3,6,11,5);R(UP_.G,7,4,3,9);R(UP_.G,4,7,9,3);R(UP_.Y,7,4,3,1);R(UP_.Y,4,7,3,1);R(UP_.Y,10,7,3,1);R(UP_.g,7,12,3,1);R(UP_.g,4,9,3,1);R(UP_.g,10,9,3,1);return hmPic=`url(${c.toDataURL()})`;};
function hmPlus(){const L=HIN&&HIN.own&&ROOM&&mode==='build'&&!HMRISE&&!HMASK&&!TRIP?hmSpots():[];while(HMB.length<L.length){const b=document.createElement('button');b.className='hplus';b.title='New room';b.style.backgroundImage=hmPlusArt();b.onclick=()=>{audio();if(b.s)hmAsk(b.s);};view.append(b);HMB.push(b);}
  HMB.forEach((b,i)=>{const s=L[i];b.s=s;if(!s){if(b.on!==0){b.on=0;b.style.display='none';}return;}if(b.on!==1){b.on=1;b.style.display='';}const p=proj(s.x*16,ROOM.f*16+20,s.z*16),w=view.clientWidth,h=view.clientHeight;let X=offX+Math.round((p[0]-cam.rx)*SC)/dpr,Y=offY+Math.round((p[1]-cam.ry)*SC)/dpr;
    /* one that is only just off the screen stays at its edge, clear of the buttons there */
    if(X>-70&&X<w+70&&Y>-70&&Y<h+70){Y=clamp(Y,30,h-30);X=clamp(X,Y<195?82:30,w-(Y<82||Y>h-195&&Y<h-40?82:30));}b.style.transform=`translate3d(${X}px,${Y}px,0)`;});}
/* the house from above, one small square to each piece of floor: what you have, and the new room in gold */
function hmMap(s){const c=document.createElement('canvas');c.width=28;c.height=26;const x=c.getContext('2d'),R=HIN.R[s.fl],box=(k,a,b)=>{const q=hmRect(k);x.fillStyle=UP_.K;x.fillRect(q[0],q[2],q[1]-q[0]+1,q[3]-q[2]+1);x.fillStyle=a;x.fillRect(q[0]+1,q[2]+1,q[1]-q[0]-1,q[3]-q[2]-1);x.fillStyle=b;x.fillRect(q[0]+1,q[3]-1,q[1]-q[0]-1,1);};
  for(const k of R)box(k,UP_.S,UP_.s);box(s.k,UP_.G,UP_.g);const q=hmRect(s.k);x.fillStyle=UP_.K;const X=(q[0]+q[1])>>1,Z=(q[2]+q[3])>>1;x.fillRect(X-1,Z,4,2);x.fillRect(X,Z-1,2,4);if(R.has(HMMID)){x.fillStyle=UP_.O;for(let b=0;b<4;b++)x.fillRect(HMX0,HMZ0+(s.fl?0:1)+b,2,1);x.fillStyle=UP_.o;x.fillRect(HMX0,HMZ0+2,2,1);x.fillRect(HMX0,HMZ0+4,2,1);}let a=28,b=0,d=26,e=0;for(const k of[...R,s.k]){const v=hmRect(k);a=Math.min(a,v[0]);b=Math.max(b,v[1]);d=Math.min(d,v[2]);e=Math.max(e,v[3]);}const o=document.createElement('canvas');o.width=b-a+1;o.height=e-d+1;o.getContext('2d').drawImage(c,-a,-d);return o;}
function hmAsk(s){if(HMASK||HMRISE)return;endStroke(false);HMASK=s;deal.innerHTML='<div class="pic"></div><b>NEW ROOM</b><div class="pr"></div><div class="bt"><button id="dNo" title="No thanks"></button><button id="dYes" title="Yes"></button></div><div class="pu"></div>';const c=hmMap(s),n=v=>v.toLocaleString('en-AU');c.style.width=c.width*4+'px';c.style.height=c.height*4+'px';deal.querySelector('.pic').append(c);if(HUT_){const p=deal.querySelector('.pic');p.style.background=HUT_.card()+' 50% 0/312px 210px';c.style.cssText+=';position:absolute;left:50%;top:56%;transform:translate(-50%,-50%);filter:drop-shadow(0 4px 0 #0007)';}
  deal.querySelector('.pr').append(coinCv(),n(hmCost(s.k,s.fl)));deal.querySelector('.pu').append('You have ',coinCv(),n(COINS));artBtn(deal.querySelector('#dNo'),'cross');const y=deal.querySelector('#dYes'),t=document.createElement('canvas');t.width=t.height=10;rows(t.getContext('2d'),ICO.tick,UP_,0,0);y.append(t);y.disabled=COINS<hmCost(s.k,s.fl);deal.classList.add('on');cover.classList.add('on','dim');sfx('tab');
  const no=()=>{audio();sfx('undo');hmShut();};deal.querySelector('#dNo').onclick=no;cover.onclick=()=>{if(HMASK)no();};y.onclick=()=>{audio();if(COINS<hmCost(s.k,s.fl))return sfx('bad');hmShut();houseBuyRoom(s,s.fl);};}
function hmShut(){if(!HMASK)return;HMASK=null;deal.classList.remove('on');cover.classList.remove('on','dim');}
if(!TOWN){const x0=exitBuild;exitBuild=()=>{hmShut();if(HMRISE)hmRiseEnd();x0();};const e0=enterBuild;enterBuild=()=>{if(HIN&&(!HIN.own||HMRISE))return;e0();};}
/* ---------- a place from before there were homes ----------
   Whoever changed the inside of the first house keeps it: the floors, the paint, the walls in between and every thing in it move into the new middle room, where they were if they fit and as near as they can if not.
   The outside gets its second floor only if nobody touched it. */
/* the inside of a house as it stands in the world: q = where the house is */
function hmInside(q){let r=null;for(let z=q[2];z<=q[3]&&!r;z++)for(let x=q[0];x<=q[1]&&!r;x++)for(let y=1;y<4&&!r;y++)if(isDoor(at(x,y,z))&&!M[at(x,y,z)].op.top)for(const[a,b]of SDIR){const X=x+a,Z=z+b;if(X<=q[0]||X>=q[1]||Z<=q[2]||Z>=q[3])continue;r=findRoom(x,y,z,a,b);if(r)break;}
  if(!r)return null;const f=r.f,P=r.plan,c={f,plan:P,x0:99,x1:0,z0:99,z1:0,floor:[],walls:[],things:new Map(),paint:[{},{},{},{}],raw:[]},key=(i,x,y,z)=>c.raw.push([x,y-f,z,W[i]?KEY[W[i]]:0,(COV.get(i)||Z5).map(n=>n?SK[n].n:0)].join());
  for(const k of P){const x=k%GX,z=k/GX|0;c.x0=Math.min(c.x0,x);c.x1=Math.max(c.x1,x);c.z0=Math.min(c.z0,z);c.z1=Math.max(c.z1,z);}
  for(let z=c.z0-1;z<=c.z1+1;z++)for(let x=c.x0-1;x<=c.x1+1;x++){if(!inG(x,f,z))continue;if(P.has(cc(x,z))){for(let y=f;y<=f+3&&y<GY;y++){const i=ci(x,y,z),id=W[i];if(y===f){key(i,x,y,z);c.floor.push([x,z,id,(COV.get(i)||Z5)[4]]);}else if(id&&!(y===f+3&&SOLIDK(id))){key(i,x,y,z);const o=OBJ[i]||'c'+i;(c.things.get(o)||c.things.set(o,[]).get(o)).push([x,y-f,z,id]);}}continue;}
    const nb=SDIR.map(([a,b])=>P.has(cc(x+a,z+b)));if(!nb.some(Boolean))continue;const inner=SDIR.every(([a,b],d)=>nb[d]||SOLIDK(at(x+a,f+1,z+b)||0))&&(nb[0]&&nb[1]||nb[2]&&nb[3]);
    for(let y=f+1;y<=f+3;y++){const i=ci(x,y,z),v=COV.get(i);if(!W[i])continue;if(inner){key(i,x,y,z);c.walls.push([x,y-f,z,W[i],OBJ[i],v]);}SDIR.forEach((q_,d)=>{if(!nb[d])return;const n=v?v[d]:0;c.raw.push([x,y-f,z,d,n?SK[n].n:0].join());if(n&&!inner)c.paint[d^1][n]=(c.paint[d^1][n]||0)+1;});}}
  c.raw=c.raw.sort().join(';');return c;}
/* into the middle room with it, its back and right walls against the new ones */
function hmCarry(c,L){const ax=HMX0+HMW-1-c.x1,bz=HMZ0-c.z0,inn=(x,z)=>x>=HMX0&&x<HMX0+HMW&&z>=HMZ0&&z<HMZ0+HMD,top=o=>Object.keys(o).sort((a,b)=>o[b]-o[a])[0]|0,P=c.paint.map(top),any=P.find(Boolean)||SKN.get(L.wall),left=[];
  hmPaint(0,HMX0,HMX0+HMW-1,HMZ0,HMZ0+HMD-1,(x,z,d)=>SK[P[d]||any].n);
  /* the floor they had most of goes everywhere */
  const fl={};for(const q of c.floor)if(q[2]&&!RAW.has(baseOf(q[2]))){const it=ITEMS[ITEM_OF[baseOf(q[2])]];if(it&&M[baseOf(q[2])].full)fl[it.n]=(fl[it.n]||0)+1;}const most=Object.keys(fl).sort((a,b)=>fl[b]-fl[a])[0];if(most)for(let z=HMZ0;z<HMZ0+HMD;z++)for(let x=HMX0;x<HMX0+HMW;x++)hmSet(most,x,0,z);
  for(const[x,z,id,rug]of c.floor){const X=x+ax,Z=z+bz;if(!inn(X,Z)||!id||RAW.has(baseOf(id)))continue;const i=ci(X,0,Z);W[i]=need(baseOf(id));if(rug&&!hmKeep(X,1,Z))COV.set(i,[0,0,0,0,rug]);}
  const ob=new Map();for(const[x,y,z,id,o,v]of c.walls){const X=x+ax,Z=z+bz;if(X<HMX0+3||X>=HMX0+HMW||Z<HMZ0||Z>=HMZ0+8||W[ci(X,y,Z)])continue;const i=ci(X,y,Z);W[i]=need(baseOf(id));OBJ[i]=o?ob.get(o)||ob.set(o,objN++).get(o):0;if(v)COV.set(i,v.slice());}
  for(const g of[...c.things.values()].map(g=>g.map(([x,y,z,id])=>[x+ax,y,z+bz,id])).sort((a,b)=>Math.min(...a.map(q=>q[1]))-Math.min(...b.map(q=>q[1])))){if(!hmFind(g))left.push(g);}return left;}
/* the new home, made out of the old inside. false: it could not be kept, so nothing else may change */
function hmAdopt(c,L){hmAside(()=>{HIN={own:true,look:L,R:[new Set([HMMID]),new Set([HMMID])]};try{hmShells(L);const left=hmCarry(c,L);hmAbove(L);for(const g of left)while(!hmFind(g)){const s=hmSpots(1)[0]||hmSpots(0)[0];if(!s)break;hmMake(s);}hmSettle();HMS=hmKept();}finally{HIN=null;}});return hmWrite();}
/* ---------- a home on the island from before it was a hut (24 Dec 2026) ----------
   It is carried over once. What is kept under the old name is only read, never touched, so nothing can be lost. The coins and every room that was bought come along. On a floor that still had most of what it came
   with, the hut's own things take the place of those, with whatever somebody added or moved put in between; on a floor somebody made their own, there is what they had there and nothing else. Their paint, floors, rugs,
   windows and walls come too, everything as near to where it was as it fits. */
function hmOld(){if(!HUT_)return;const o=JSON.parse(localStorage.getItem(HMKEY0)||'null');if(!o||o.v!==1||!Array.isArray(o.rooms)||!o.c||!o.n)return;if(o.coins>=0)COINS=o.coins;try{const s=hmAside(()=>{try{return hmTurn(o);}finally{HIN=null;}});if(s){HMS=s;hmWrite();}}catch(e){console.warn('old home',e);}}
function hmTurn(o){const NEW=[HMX,HMZ,HMX0,HMZ0,HMW,HMD,HMDOOR],shape=g=>{[HMX,HMZ,HMX0,HMZ0,HMW,HMD,HMDOOR]=g;},wipe=()=>{W.fill(0);OBJ.fill(0);COV.clear();},ids=[0,1].map(fl=>o.rooms[fl].filter(k=>k!==HMMID&&k>=0&&k<9&&!(k===HMMID+3&&!fl))),
    /* the rooms that were bought, in the order they were: one can only be made beside another */
    more=()=>{for(const fl of[0,1])for(let L=ids[fl].slice(),n=1;L.length&&n;){n=0;for(const k of L.slice()){const s=hmSpots(fl).find(q=>q.k===k);if(s){hmMake(s);L.splice(L.indexOf(k),1);n++;}}}},
    top=q=>[...q].sort((a,b)=>b[1]-a[1]).map(a=>a[0])[0]||'',add=(q,k)=>q.set(k,(q.get(k)||0)+1),nm=id=>{const it=id?ITEMS[ITEM_OF[baseOf(id)]]:null;return it?it.n:'';},sk=n=>n?SK[n].n:'';
  /* a room the way it stands: in blocks from the wall that is nearest, so it fits a room of another size */
  const to=(A,B,k,a,b)=>(a+b)/2-A[k]<=A[k+1]-(a+b)/2?B[k]-A[k]:B[k+1]-A[k+1],
  read=()=>[0,1].map(fl=>[...HIN.R[fl]].map(k=>{const[x0,x1,z0,z1]=hmRect(k),Y=fl*4,u={k,fl,floor:new Map(),paint:[0,1,2,3].map(()=>new Map()),rug:new Map(),F:new Map(),G:new Map(),wall:new Map(),win:new Map()},X=(a,b)=>to(HMX,NEW[0],k%3,a,b),Z=(a,b)=>to(HMZ,NEW[1],k/3|0,a,b);
      for(let z=z0+1;z<z1;z++)for(let x=x0+1;x<x1;x++){const i=ci(x,Y,z),q=[x+X(x,x),z+Z(z,z)].join();if(!hmHole(cc(x,z))||!fl){const n=nm(W[i]),v=COV.get(i);add(u.floor,n);if(!u.F.has(q))u.F.set(q,n);if(v&&v[4])u.rug.set(q,sk(v[4]));}
        for(let y=1;y<4;y++){const j=ci(x,Y+y,z),id=W[j];if(!id||hmStair(x,Y+y,z))continue;const m=M[id];if(m.wall!==undefined||m.op){if(!u.wall.has(q))u.wall.set(q,[]);u.wall.get(q).push([y,baseOf(id),OBJ[j],(COV.get(j)||Z5).map(sk)]);continue;}const g=OBJ[j]||'c'+j;(u.G.get(g)||u.G.set(g,[]).get(g)).push([x,Y+y,z,baseOf(id),g]);}}
      SDIR.forEach(([a,b],d)=>{const n=a?z1-z0-1:x1-x0-1;for(let t=1;t<=n;t++){const x=a?(a>0?x1:x0):x0+t,z=a?z0+t:(b>0?z1:z0);for(let y=1;y<4;y++){const j=ci(x,Y+y,z),id=W[j],v=COV.get(j);if(id&&paintable(id))add(u.paint[d],sk(v?v[d^1]:0));if(id&&M[id].op&&hmShell(fl,x,z)&&(!M[id].op.d||!fl)&&!(x===HMX0+HMDOOR&&z===HMZ0+HMD)){const g=OBJ[j]||'c'+j,q=[a?(a>0?NEW[0][k%3+1]:NEW[0][k%3]):x+X(x,x),Y+y,a?z+Z(z,z):b>0?NEW[1][(k/3|0)+1]:NEW[1][k/3|0],baseOf(id)];(u.win.get(g)||u.win.set(g,[]).get(g)).push(q);}}}});
      u.key=g=>g.map(c=>c.slice(0,4).join()).sort().join(';');u.has=new Set([...u.G.values()].map(u.key));u.ops=new Set([...u.win.values()].map(g=>g.map(c=>c.join()).sort().join(';')));
      for(const g of u.G.values()){const xs=g.map(c=>c[0]),zs=g.map(c=>c[2]);g.at=[X(Math.min(...xs),Math.max(...xs)),Z(Math.min(...zs),Math.max(...zs))];}return u;}));
  let was,had;try{shape(HMOLD);HIN={own:true,look:HMLOOK.isl,R:[new Set([HMMID]),new Set([HMMID])]};hmShells(HIN.look);hmBelow(HIN.look);hmAbove(HIN.look);more();hmSettle();was=read();
    wipe();HIN.R=[new Set([HMMID]),new Set([HMMID])];hmBack(o);hmSettle();had=read();}finally{shape(NEW);}
  wipe();const L=HMLOOK.hut,all=[];HIN={own:true,look:L,R:[new Set([HMMID]),new Set([HMMID])]};hmShells(L);
  for(const fl of[0,1]){const a=was[fl].find(u=>u.k===HMMID),b=had[fl].find(u=>u.k===HMMID),left=b?[...a.has].filter(k=>b.has.has(k)).length:0;if(left*2>=a.has.size)(fl?hmAbove:hmBelow)(L);else{hmPaint(fl,HMX0,HMX0+HMW-1,HMZ0,HMZ0+HMD-1,fl?L.up:L.wall);if(b)b.mine=1;}}more();
  /* what is under their feet and on the walls */
  for(const fl of[0,1])for(const b of had[fl]){if(!HIN.R[fl].has(b.k))continue;const a=was[fl].find(u=>u.k===b.k)||{floor:new Map(),paint:b.paint.map(()=>new Map()),rug:new Map(),F:new Map(),has:new Set(),ops:new Set(),wall:new Map()},[x0,x1,z0,z1]=hmRect(b.k),Y=fl*4,f=top(b.floor),full=n=>{const it=IT(n);return it&&M[pickId(it,x0+1,Y,z0+1,0)].full;};
    if(f&&f!==top(a.floor)&&full(f))for(let z=z0+1;z<z1;z++)for(let x=x0+1;x<x1;x++)if(!fl||!hmHole(cc(x,z)))hmSet(f,x,Y,z);
    for(const[q,n]of b.F){const[x,z]=q.split(',').map(Number);if(n&&n!==a.F.get(q)&&full(n)&&(!fl||!hmHole(cc(x,z))))hmSet(n,x,Y,z);}
    SDIR.forEach(([p,r],d)=>{const n=top(b.paint[d]);if(!n||n===top(a.paint[d])||!SKN.get(n))return;for(let t=1;t<(p?z1-z0:x1-x0);t++)for(let y=1;y<4;y++){const i=ci(p?(p>0?x1:x0):x0+t,Y+y,p?z0+t:r>0?z1:z0);if(W[i]&&paintable(W[i])){const c=(COV.get(i)||Z5).slice();c[d^1]=SKN.get(n);COV.set(i,c);}}});
    for(const[q,n]of b.rug)if(b.mine||n!==a.rug.get(q)){const[x,z]=q.split(',').map(Number);if(!hmKeep(x,Y+1,z)&&SKN.get(n)){const i=ci(x,Y,z),c=(COV.get(i)||Z5).slice();c[4]=SKN.get(n);COV.set(i,c);}}
    /* a window or a door they made in an outside wall */
    for(const g of b.win.values()){if(a.ops.has(g.map(c=>c.join()).sort().join(';'))||!g.every(([x,y,z])=>hmShell(fl,x,z)&&W[ci(x,y,z)]&&M[W[ci(x,y,z)]].wall!==undefined&&!HMX.includes(x)!==!HMZ.includes(z)))continue;const n=g.length>1?objN++:0;for(const[x,y,z,id]of g){const i=ci(x,y,z);W[i]=need(id);OBJ[i]=n;}}
    /* walls of their own, if you can still get everywhere */
    const mine=[...b.wall].filter(([q,w])=>b.mine||!a.wall.has(q)),free=()=>[...hmWalk(fl).keys()].length,n0=free(),put=[],ob=new Map();for(const[q,w]of mine){const[x,z]=q.split(',').map(Number);if(w.some(([y])=>W[ci(x,Y+y,z)]||hmKeep(x,Y+y,z)))continue;const down=w.some(([y,id])=>y===1&&!isDoor(id));for(const[y,id,g,c]of w){const i=ci(x,Y+y,z);W[i]=need(id);OBJ[i]=g?ob.get(g)||ob.set(g,objN++).get(g):0;const v=c.map(n=>n?SKN.get(n)|0:0);if(v.some(Boolean))COV.set(i,v);put.push(i);}if(down)put.n=(put.n||0)+1;}
    if(put.length&&free()<n0-(put.n||0))for(const i of put){W[i]=0;OBJ[i]=0;COV.delete(i);}
    /* and the things: one that stands on another goes with it */
    const G=[...b.G.values()].filter(g=>b.mine||!a.has.has(b.key(g))).sort((p,q)=>Math.min(...p.map(c=>c[1]))-Math.min(...q.map(c=>c[1]))),pile=[];for(const g of G){const lo=Math.min(...g.map(c=>c[1])),on=M[g[0][3]].mount?0:pile.find(p=>!M[p[0][3]].mount&&g.some(c=>c[1]===lo&&p.some(e=>e[0]===c[0]&&e[2]===c[2]&&e[1]===lo-1)));if(on)on.push(...g);else{const p=g.slice();p.at=g.at;pile.push(p);}}
    for(const p of pile){p.forEach((c,i)=>{p[i]=[c[0]+p.at[0],c[1],c[2]+p.at[1],c[3],c[4]];});all.push(p);}}
  /* a thing may stand anywhere that leaves the way to everything else open */
  const open=(g,a,b,c)=>{const fl=g[0][1]+b>4?1:0,S=new Set(g.filter(q=>q[1]+b===fl*4+1).map(q=>ci(q[0]+a,q[1]+b,q[2]+c)));if(!S.size)return true;const n=hmWalk(fl).size;let on=0;for(const i of S)if(!W[i])on++;for(const i of S)W[i]=need(baseOf(g[0][3]));const m=hmWalk(fl).size;for(const i of S)W[i]=0;return m>=n-on;};
  /* the big ones first. If the hut is full, another room is made for them */
  all.sort((p,q)=>q.length-p.length);for(const p of all){const one=[p];for(let t=0;one.length&&t<14;t++){if(hmFind(one[0],null,open)){one.shift();continue;}const s=hmSpots(1)[0]||hmSpots(0)[0];if(s)hmMake(s);else if(one[0].some(c=>c[4]!==one[0][0][4])){const w=one.shift(),k=w[0][4];one.unshift(w.filter(c=>c[4]===k),w.filter(c=>c[4]!==k));}else if(hmFind(one[0]))one.shift();else break;}}
  hmSettle();return hmKept();}
/* the low house as it was built, and the high one, as lists of blocks: [where, what, belongs to] */
const hmBody=f=>hmAside(()=>{f();const L=[];for(let i=0;i<W.length;i++)if(W[i])L.push([i,baseOf(W[i]),OBJ[i]]);return L;});
/* the cabin of the island: one floor becomes two. L: its blocks */
function hmCabin(L){const out=[],S=(n,x,y,z)=>out.push([ci(x,y,z),baseOf(pickId(IT(n),x,y,z,0)),0]);for(const[i,id,o]of L){const y=i/COLS|0;out.push([y>2?i+3*COLS:i,id,o]);}
  for(let y=3;y<6;y++)for(let z=8;z<=12;z++)for(let x=13;x<=17;x++){if(x>13&&x<17&&z>8&&z<12)continue;const c=(x===13||x===17)&&(z===8||z===12);S(x===17&&z===9?'Stone':c?'Log':y===4?'Dark boards':y===5&&(z===12&&x!==15||z===10||z===8&&x===15)?'Cottage window':'Plank',x,y,z);}return out;}
const hmInCabin=i=>{const x=i%GX,z=(i/GX|0)%GZ,y=i/COLS|0;return z>=8&&z<=12&&y>0&&(y<3?x>=13&&x<=17:x>=12&&x<=18);};
let hmBuild0=null;
/* the second floor on a house that stands already. A: the house as it was built, B: the new one, plan: its inside */
function hmTaller(A,B,c){const same=(a,b)=>a===b||!!(M[a].op&&M[b].op&&M[a].op.d&&M[b].op.d&&!M[a].op.top===!M[b].op.top);
 const was=new Map(A.map(q=>[q[0],q[1]])),inn=new Set();if(c){for(const k of c.plan)for(let y=1;y<4;y++)inn.add(k+COLS*(c.f+y));for(const[x,y,z]of c.walls)inn.add(ci(x,c.f+y,z));}
  for(const[i,id]of was){if(inn.has(i))continue;if(!W[i]||!same(baseOf(W[i]),id))return false;const v=COV.get(i),x=i%GX,z=(i/GX|0)%GZ;if(v&&SDIR.some(([a,b],d)=>v[d]&&!(c&&c.plan.has(cc(x+a,z+b)))))return false;}
  for(const[i]of B)if(!was.has(i)&&!inn.has(i)&&W[i])return false;
  for(const i of new Set([...was.keys(),...inn])){W[i]=0;OBJ[i]=0;COV.delete(i);}const ob=new Map();for(const[i,id,o]of B){W[i]=need(id);OBJ[i]=o?ob.get(o)||ob.set(o,objN++).get(o):0;}return true;}
/* once, when a kept place has loaded */
function hmArrive(){try{hmLoad();const q=hmHouses().find(h=>h[4]);if(!q)return;const isl=!PARK,L=HMLOOK[isl?HMISL:'sub'],col={wall:'White boards',base:'Red brick'},c=hmInside(q);
    /* only a house from before the rooms had a place of their own has things standing in it. A new one is a shell: taken for an old one, its downstairs was carried in empty (24 Dec 2026) */
    if(c&&!HMS&&[...c.things].length){const was=hmAside(()=>{if(isl)hmBuild0();else furnishHouse(houseOn(LOT.ox,LOT.oz,{...col,old:1,empty:1}));const d=hmInside(q);return d&&d.raw;});if(c.raw!==was&&!hmAdopt(c,L))return;}
    let A,B;if(isl){A=hmBody(hmBuild0).filter(k=>hmInCabin(k[0]));B=hmCabin(A);}else{const mid=k=>k[0]%GX<=LOT.ox+16&&k[0]>=COLS,K=()=>kit(LOT.ox,LOT.oz);A=hmBody(()=>{const k=K();lowBody(k,col);furnishHouse(k);}).filter(mid);B=hmBody(()=>tallBody(K(),{...col,main:1})).filter(k=>k[0]>=COLS);}
    if(hmTaller(A,B,c))reshapeAll();}catch(e){console.warn('home',e);}}
if(!TOWN){hmBuild0=build;build=()=>{hmBuild0();const L=[];for(let i=0;i<W.length;i++)if(W[i]&&hmInCabin(i))L.push([i,baseOf(W[i]),OBJ[i]]);hmTaller(L,hmCabin(L),null);reshapeAll();hmLoad();};
  const l0=load;load=()=>{const r=l0();if(r)hmArrive();return r;};const lp0=loadPark;loadPark=()=>{lp0();if(LOT)hmArrive();};
  if(HMKEY&&QS.get('fresh')&&!QS.get('test'))try{localStorage.removeItem(HMKEY);if(HUT_)localStorage.removeItem(HMKEY0);}catch(e){}}
Object.defineProperties(window.TEST,Object.getOwnPropertyDescriptors({get HIN(){return HIN;},get HMS(){return HMS;},get COINS(){return COINS;},set COINS(v){COINS=v;},houseBuyRoom,hmSpots,hmAsk,get RISING(){return HMRISE;}}));
