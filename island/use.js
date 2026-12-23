/* MAFIA 2 island builder test: everything that looks usable does something (22 Dec 2026). Chris: "right now theres benches you cant sit on ... things like this".
   Sitting, sleeping and fishing are in life.js. Here: lights, fires, the telly, the radio, the piano, water, doors of things, the slide, the swings, the bus sign, the stage.
   Of everything in reach, the round button is for the one you are facing. Nothing here pays or costs anything. */
const OFFS=new Map(),emOf=c=>PAL[c]&&PAL[c][3]&F_EM;
/* the same thing switched off: its glowing cubes go dull (or go away: a fire), and it gives no light. Saved as itself, so it is on again next time */
function offOf(id,k){id=baseOf(id);need(id);const key='off'+k+id;if(OFFS.has(key))return OFFS.get(key);const m=M[id];const gen=(x,y,z)=>{const v=y<<8|z<<4|x,c=m.c[v],n=m.n[v];if(!c)return 0;if(!inBox(n)&&emOf(c))return k?k:0;return[c,n];};
  const o=derive(key,id,gen,{light:0,light2:0,lights:0,fire:0,smoke:0});M[o].isOff=1;OFFS.set(key,o);return o;}
/* all the cells of the thing at i */
const wholeOf=i=>{if(!OBJ[i])return[i];const L=[];for(let k=0;k<W.length;k++)if(OBJ[k]===OBJ[i])L.push(k);return L;};
function flick(i,k){const L=wholeOf(i),off=!L.some(j=>M[W[j]].isOff);for(const j of L)W[j]=off?offOf(W[j],k):baseOf(W[j]);refresh(L,1);return!off;}
const midOf=i=>{const L=wholeOf(i);let x=0,y=0,z=0;for(const j of L){x+=j%GX;y+=j/(GX*GZ)|0;z+=(j/GX|0)%GZ;}const n=L.length;return{x:x/n*16+8,y:y/n*16+8,z:z/n*16+8,top:Math.max(...L.map(j=>j/(GX*GZ)|0))*16+16};};
const bit=(x,y,z,o)=>parts.push({x,y,z,vx:0,vy:0,vz:0,g:0,l:.6,f:.3,s:1,bias:24,c:[255,255,255],...o});
const USE_T={};   /* what is going on for a little while: name -> [seconds left, what to do each frame] */
function forA(name,s,f){USE_T[name]=[s,f];}
const wet=(q,n,up)=>{for(let k=0;k<n;k++)bit(q.x+(Math.random()-.5)*8,q.y+up,q.z+(Math.random()-.5)*6,{vx:(Math.random()-.5)*10,vy:Math.random()*16,vz:(Math.random()-.5)*10,g:150,l:.45,c:[186,226,246]});};
const NOTES=[262,294,330,392,440,523,587,659];let pianoN=0;
const note=(f,v,d)=>{if(AC)tone('triangle',f,f,.34,v,d);};
const noteUp=q=>bit(q.x+(Math.random()-.5)*12,q.top+2,q.z+4,{vx:(Math.random()-.5)*8,vy:17,l:1,f:.4,s:2,c:[[255,226,120],[159,208,255],[255,154,143]][Math.random()*3|0]});
const TUNES=[[0,2,4,5,4,2,0,2,4,2,0],[4,5,6,5,4,2,4,2,1,0],[2,2,4,5,5,4,2,1,0,0]];
/* which things, their button, and what happens. i: the cell, q: the middle of it */
const USES=[
  [/lamp|lantern|candles|torch/i,'lamp',(i,q)=>{flick(i,WB2);snd('switch',{});}],
  [/^(fireplace|campfire)$/i,'fire',(i,q)=>{const on=flick(i,0);snd(on?'place_wood':'break_leaf',{vol:.6});if(!on)for(let k=0;k<9;k++)bit(q.x+(Math.random()-.5)*8,q.y,q.z+4,{vy:16+Math.random()*10,l:1.1,s:2,grow:2,soft:1,c:[150,146,156]});}],
  [/^telly$/i,'telly',(i,q)=>{flick(i,IRON2);snd('switch',{});}],
  [/^radio$/i,'music',(i,q)=>{if(USE_T.radio){delete USE_T.radio;snd('switch',{});return;}snd('switch',{});const T_=TUNES[Math.random()*TUNES.length|0];let t=0,k=0;forA('radio',T_.length*.3+.3,dt=>{t-=dt;if(t<=0&&k<T_.length){t=.3;note(NOTES[T_[k++]],.016);noteUp(q);}});}],
  [/^piano$/i,'music',(i,q)=>{const T_=TUNES[0];note(NOTES[T_[pianoN++%T_.length]],.03);note(NOTES[0]/2,.012);noteUp(q);}],
  [/^(basin|kitchen sink|bath|shower)$/i,'water',(i,q)=>{const sh=nameIn(i)==='Shower';snd('splash',{vol:.16,rate:1.5});forA('tap',1.4,()=>{if(Math.random()<.7)wet(sh?{...q,x:q.x,y:q.top-8}:q,sh?3:1,sh?0:7);});}],
  [/^toilet$/i,'water',(i,q)=>{snd('splash',{vol:.24,rate:.8});forA('tap',.8,()=>{if(Math.random()<.5)wet(q,1,3);});}],
  [/^(fridge|wardrobe|chest of drawers|wall cupboard|bedside table|kitchen drawers)$/i,'open',(i,q)=>{snd('door_open',{vol:.4,rate:1.5});snd('door_shut',{vol:.35,rate:1.5,wait:.55});if(nameIn(i)==='Fridge')for(let k=0;k<10;k++)bit(q.x+(Math.random()-.5)*10,q.y+6,q.z+9,{vy:-9,vz:5,l:.8,s:2,grow:1,soft:1,c:[214,238,250]});}],
  [/^cooker$/i,'fire',(i,q)=>{snd('switch',{});forA('cook',3,()=>{if(Math.random()<.2)bit(q.x+(Math.random()-.5)*6,q.top,q.z,{vy:13,l:1.2,s:2,grow:2,soft:1,c:[236,238,244]});});}],
  [/^barbecue$/i,'fire',(i,q)=>{snd('place_metal',{});forA('bbq',6,()=>{if(Math.random()<.25)bit(q.x+(Math.random()-.5)*7,q.top,q.z,{vy:18,vx:4,l:1.3,s:2,grow:3,soft:1,c:[196,196,206]});if(Math.random()<.12)bit(q.x+(Math.random()-.5)*7,q.top-2,q.z,{vy:22,l:.5,em:1,c:[255,170,60]});});}],
  [/^treasure chest$/i,'open',(i,q)=>{snd('door_open',{vol:.6,rate:.9});for(let k=0;k<18;k++)bit(q.x+(Math.random()-.5)*10,q.top-3,q.z+(Math.random()-.5)*5,{vx:(Math.random()-.5)*20,vy:20+Math.random()*26,g:60,l:.9,em:1,c:[255,220,96]});}],
  [/^letterbox$/i,'post',()=>{snd('place_metal',{vol:.7});say(null,[["Empty. Not even a bill.","Just a flyer for the Tavern.","Nothing today."][Math.random()*3|0]]);}],
  [/^mirror$/i,'eye',()=>{let a=0;const h=[me.hx,me.hz];forA('spin',.9,(dt,left)=>{a+=dt/.9*6.283;const c=Math.cos(a),s=Math.sin(a);me.hx=h[0]*c-h[1]*s;me.hz=h[0]*s+h[1]*c;if(left<=dt){me.hx=h[0];me.hz=h[1];}});}],
  [/^bus stop$/i,'clock',()=>{const n=mins();say(null,[here()?"The bus is here.":n===1?"Next bus in 1 minute.":"Next bus in "+n+" minutes."]);}],
  [/^slide$/i,'slide',i=>slideGo(i)],
  [/^swings$/i,'swing',i=>swingGo(i)],
];
/* the slide: up the ladder at the back, across, and down. The ride is a line of points in the slide's own cubes */
let RIDE=null;
const cornerOf=i=>{const L=wholeOf(i);return[Math.min(...L.map(j=>j%GX))*16,Math.min(...L.map(j=>j/(GX*GZ)|0))*16,Math.min(...L.map(j=>(j/GX|0)%GZ))*16];};
function slideGo(i){const o=cornerOf(i),P=[[me.x-o[0],me.y-o[1],me.z-o[2]],[16,0,-6],[16,25,2],[16,25,15]];for(let k=0;k<=8;k++)P.push([16,Math.round(25-22*Math.min(1,k/8*1.12)*(1-.12*Math.max(0,k/8-.7))),18+k*5.5]);P.push([16,0,72]);RIDE={o,P,k:0,u:0,n:'slide'};me.walk=false;}
/* the swings: you go to and fro, and the seat goes with you in your hands */
/* the seat you are on really swings: its cubes are painted again at every slant, and when you get off it goes on by itself for a bit and comes to rest */
const SW={a:[0,0],at:[0,0],on:-1,v:0,o:null,was:[new Map(),new Map()],id:new Map(SWING.cells.map(c=>[(c[0]+2)+4*((c[2]+1)+2*c[1]),c[3]]))};
function swPaint(k,a){const was=SW.was[k],set=(x,y,z,v)=>{x=Math.round(x);y=Math.round(y);z=Math.round(z);if(x<0||y<0||z<0||x>63||y>47||z>31)return;const id=SW.id.get((x>>4)+4*((z>>4)+2*(y>>4)));if(id===undefined)return;const m=M[need(id)],j=(y&15)<<8|(z&15)<<4|x&15,key=id*4096+j;if(!was.has(key)){if(m.c[j])return;was.set(key,1);}m.c[j]=typeof v==='number'?v:v[0];m.n[j]=typeof v==='number'?0:v[1];};
  if(!was.size)swSeat(k,SW.at[k],(x,y,z)=>{x=Math.round(x);y=Math.round(y);z=Math.round(z);const id=SW.id.get((x>>4)+4*((z>>4)+2*(y>>4)));if(id!==undefined&&y<39){need(id);was.set(id*4096+((y&15)<<8|(z&15)<<4|x&15),1);}});
  for(const key of was.keys()){const m=M[key/4096|0],j=key&4095;m.c[j]=0;m.n[j]=0;}was.clear();swSeat(k,a,set);SW.at[k]=a;const o=SW.o;V3.redo([...SW.id.values()]);V3.patch([o[0],o[1],o[2]-2,o[0]+64,o[1]+48,o[2]+34],()=>V3.touch(false));}
function swStep(dt){for(const k of[0,1]){if(SW.on!==k&&SW.a[k]){SW.t[k]+=dt;SW.amp[k]*=Math.exp(-dt*1.3);SW.a[k]=SW.amp[k]<.03?0:Math.sin(SW.t[k]*2.5)*SW.amp[k];}
  const q=Math.round(SW.a[k]*36)/36;if(q!==SW.at[k])swPaint(k,q);}}
SW.t=[0,0];SW.amp=[0,0];
function swingGo(i){const o=cornerOf(i),X=Math.abs(me.x-o[0]-19)<Math.abs(me.x-o[0]-45)?19:45;SW.o=o;SW.on=X===19?0:1;RIDE={o,n:'swing',X,t:0,from:[me.x,me.y,me.z]};me.walk=false;me.hx=0;me.hz=1;}
function rideStep(dt,jx,jz){const R=RIDE;if(!R&&SW.on>=0)SW.on=-1;swStep(dt);if(!R)return false;me.walk=false;
  if(R.n==='swing'){R.t+=dt;if(R.t>.4&&Math.hypot(jx,jz)>.45||mode!=='play'){me.fr=null;RIDE=null;SW.on=-1;me.x=R.o[0]+R.X;me.z=R.o[2]+38;me.y=groundAt(me.x,me.z,20);return false;}
    const k_=SW.on,am=Math.min(.44,R.t*.16),a=Math.sin(R.t*2.5)*am;SW.t[k_]=R.t;SW.amp[k_]=am;SW.a[k_]=a||.001;me.hx=0;me.hz=1;me.x=R.o[0]+R.X;me.z=R.o[2]+16+Math.sin(a)*27;me.y=R.o[1]+39-Math.cos(a)*27-3;me.fr='sit_'+facing(me);return true;}
  const A=R.P[R.k],B=R.P[R.k+1],l=Math.max(1,Math.hypot(B[0]-A[0],B[1]-A[1],B[2]-A[2])),v=R.k<1?70:R.k===1?34:R.k===2?40:R.k>10?70:52+R.k*9;R.u+=dt*v/l;const u=Math.min(1,R.u);[me.x,me.y,me.z]=[0,1,2].map(q=>R.o[q]+A[q]+(B[q]-A[q])*u);
  const dx=B[0]-A[0],dz=B[2]-A[2];if(Math.hypot(dx,dz)>2&&R.k!==1){me.hx=dx/l;me.hz=dz/l;}else{me.hx=0;me.hz=1;}me.walk=R.k===0||R.k===2;me.fr=R.k>=3&&R.k<11?'sit_'+facing(me):null;
  if(R.u>=1){R.u=0;if(++R.k>=R.P.length-1){me.fr=null;me.x=Math.round(me.x);me.z=Math.round(me.z);me.y=groundAt(me.x,me.z,20);RIDE=null;}else if(R.k===3)snd('boost',{vol:.3,rate:.8});else if(R.k===1)snd('step_wood',{});}return true;}

/* things that are part of a place's own picture (the stage, a signpost): SPOTS[place] = [[x, z, how near, button, what happens]...] */
const SPOTS={};let DANCE=null;
function dance(){DANCE={t:0};me.walk=false;for(let k=0;k<8;k++)note(NOTES[[0,2,4,2,5,4,2,0][k]],.014,k*.26);}
function danceStep(dt,jx,jz){const D=DANCE;if(!D)return false;D.t+=dt;if(D.t>2.2||D.t>.2&&Math.hypot(jx,jz)>.45||mode!=='play'){DANCE=null;me.y=groundAt(me.x,me.z,me.y);return false;}const b=D.t/.26|0,F_=[[0,1],[1,0],[0,-1],[-1,0]][b&3];me.hx=yaw.c*F_[0]-yaw.s*F_[1];me.hz=yaw.s*F_[0]+yaw.c*F_[1];const g=D.g??(D.g=me.y);me.y=g+Math.abs(Math.sin(D.t/.26*Math.PI))*5;if(b!==D.b){D.b=b;bit(me.x+(Math.random()-.5)*14,g+34,me.z,{vy:14,l:.9,s:2,c:[255,226,120]});}return true;}

/* ---------- the button ---------- */
Object.assign(ACT_ICO,{lamp:['...KKKK...','..KYGGgK..','.KYGGGGgK.','.KGGGGGgK.','KYGGGGGGgK','KKKKKKKKKK','....KOK...','....KOK...','..KKKOKKK.','..KOOOOoK.'],fire:['....K.....','...KRK....','...KRRK.K.','.K.KRRKRK.','KRKRGGRRK.','KRRGGYGRRK','KRGYYYYGRK','KRGYWWYGRK','.KRGYYGRK.','..KKKKKK..'],
  telly:['..K....K..','...K..K...','KKKKKKKKKK','KOOOOOOOOK','KOLLLLLOGK','KOLWLLLOOK','KOLLLLBOGK','KOOOOOOOOK','KKKKKKKKKK','.KK....KK.'],music:['...KKKKKKK','...KLLLLLK','...KLKKKLK','...KLK.KLK','...KLK.KLK','.KKKLKKKLK','KLLLLKLLLK','KLLLKKLLLK','.KKK..KKK.','..........'],
  water:['....KK....','....KLK...','...KLLK...','..KLWLLK..','..KLWLLK..','.KLWLLLBK.','.KLLLLLBK.','.KLLLLBBK.','..KBBBBK..','...KKKK...'],open:['KKKKKKKKKK','KOOOOOOOOK','KOKKKKKKOK','KOKOOOOKOK','KOKOGGOKOK','KOKKKKKKOK','KOKOGGOKOK','KOKOOOOKOK','KooooooooK','KKKKKKKKKK'],
  post:['..........','KKKKKKKKKK','KWKPPPPKWK','KPWKPPKWPK','KPPWKKWPPK','KPPPWWPPPK','KPPKPPKPPK','KPKPPPPKPK','KKKKKKKKKK','..........'],clock:['..KKKKKK..','.KWWWWWWK.','KWWWKWWWWK','KWWWKWWWWK','KWWWKWWWWK','KWWWKKKWWK','KWWWWWWWWK','KSWWWWWWSK','.KSSSSSSK.','..KKKKKK..'],
  slide:['KKK.......','KGGK......','KKGGK.....','KSKGGK....','KKKKGGK...','KSK.KGGK..','KKK..KGGKK','KSK...KGGG','KKK....KKK','KSK.......'],swing:['KKKKKKKKKK','KRRRRRRRRK','KKKKKKKKKK','..KS..SK..','..KS..SK..','..KS..SK..','..KS..SK..','.KKKKKKKK.','.KLLLLLLK.','.KKKKKKKK.'],
  eye:['..........','..KKKKKK..','.KWWWWWWK.','KWWKBBKWWK','KWKBLKBKWK','KWKBKKBKWK','KSWKBBKWSK','.KSSSSSSK.','..KKKKKK..','..........'],dance:['......KKK.','.....KGGK.','..KKKKKGK.','.KRRRRKK..','KRKRRK....','KK.KRRK...','...KRKRK..','..KRK.KRK.','.KRK..KRK.','.KK....KK.'],
  read:['KKKKKKKKKK','KOOOOOOOOK','KOWWKWKWOK','KOWKWWKWOK','KOOOOOOOOK','KKKKKKKKKK','....KoK...','....KoK...','....KoK...','....KKK...']});
/* how good a pick something is: near, and in front of you */
const pickOf=(x,z)=>{const dx=x-me.x,dz=z-me.z,d=Math.hypot(dx,dz)||1;return d-13*(dx*me.hx+dz*me.hz)/d;};
function useNear(){let b=null,bs=26;const X=me.x>>4,Z=me.z>>4,Y0=Math.round(me.y/16);for(let a=-2;a<3;a++)for(let c=-2;c<3;c++)for(const y of[Y0,Y0+1,Y0-1]){const x=X+a,z=Z+c;if(!inG(x,y,z))continue;const i=ci(x,y,z);if(!WS[i])continue;const n=nameIn(i);if(!n)continue;const X_=x*16+8,Z_=z*16+8,d=Math.hypot(X_-me.x,Z_-me.z);if(d>27||Math.max(Math.abs(X_-me.x),Math.abs(Z_-me.z))>25)continue;const s=pickOf(X_,Z_)+(y===Y0?0:1);if(s>=bs)continue;const u=USES.find(q=>q[0].test(n));if(!u||n==='Lamp post')continue;bs=s;b={i,u,s};}
  for(const q of ROOM?[]:SPOTS[HERE]||[]){const d=Math.hypot(q[0]-me.x,q[1]-me.z);if(d<q[2]){const s=pickOf(q[0],q[1]);if(s<bs||!b){bs=s;b={u:[0,q[3],q[4]],s};}}}return b;}
{const old=ACTS.shift(),f=()=>{if(SIT||ROD)return old();if(RIDE||DANCE)return null;const a=old(),u=useNear();if(!u)return a;if(a){const s=seatNear();if(s&&pickOf(s.x*16+8,s.z*16+8)<=u.s)return a;}if(ROOM&&bedNear()&&u.s>6)return null;
    return{ic:u.u[1],go:()=>u.u[2](u.i,u.i===undefined?null:midOf(u.i))};};f.room=1;
  /* people, the bus and the car first, then things */
  ACTS.unshift(()=>null);const run=()=>f();run.room=1;ACTS[0]=()=>SIT||ROD?old():null;ACTS[0].room=1;ACTS.splice(ACTS.length-1,0,run);}
{const as=actorsStep;actorsStep=function(dt,jx,jz){for(const k in USE_T){const u=USE_T[k];u[1](dt,u[0]);if((u[0]-=dt)<=0)delete USE_T[k];}const l=as(dt,jx,jz);if(l)return l;return rideStep(dt,jx,jz)||danceStep(dt,jx,jz);};}
if(TOWN)SPOTS[1]=[[400,430,44,'dance',dance]];
if(TOWN)Object.defineProperties(window.TEST,Object.getOwnPropertyDescriptors({get RIDE(){return RIDE;},USES,SPOTS}));
