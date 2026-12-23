/* MAFIA 2 island builder test: the Hidden Temple in 3D (22 Dec 2026), ?town=temple. mafia2-art/town3d/make_temple.py makes the ground, the court, the temple (his own sprite stack, slice for slice),
   the altar and the glowing trees. Here: the wood round it, the doors that slide apart as you walk up, the altar, the crystals, and little Pip. */
const TP_X=408,TP_Z=538,TP_D={s:0,k:0,cells:null,go:0};
/* the two leaves of the door slide into the wall. The cubes in the doorway are moved along, and each step is kept as a block of its own */
function tpDoorInit(){const X0=394,Y0=27,Z0=536,L=[];for(let y=Y0>>4;y<=(Y0+41)>>4;y++)for(let x=X0>>4;x<=(X0+27)>>4;x++)L.push([ci(x,y,Z0>>4),x,y]);
  const g=(x,y,z)=>{const m=M[W[ci(x>>4,y>>4,z>>4)]],i=(y&15)<<8|(z&15)<<4|(x&15);return m&&m.c?[m.c[i],m.n[i]]:[0,0];},A=[];for(let y=0;y<42;y++)for(let x=0;x<28;x++)for(let z=0;z<3;z++)A.push(g(X0+x,Y0+y,Z0+z));
  const F_=[L.map(q=>W[q[0]])];for(let s=2;s<=14;s+=2)F_.push(L.map(([i,cx_,cy])=>{const m=M[W[i]];if(!m)return 0;const c=m.c.slice(),n=m.n.slice();
    for(let y=0;y<42;y++)for(let x=0;x<28;x++)for(let z=0;z<3;z++){const wx=X0+x,wy=Y0+y;if(wx>>4!==cx_||wy>>4!==cy)continue;const k=(wy&15)<<8|(Z0+z&15)<<4|(wx&15),q=x<14?x+s:x-s,ok=x<14?q<14:q>=14,v=ok?A[(y*28+q)*3+z]:[0,0];c[k]=v[0];n[k]=v[1];}
    const id=model(null,{mat:'stone'});M[id].c=c;M[id].n=n;return id;}));
  TP_D.cells=L;TP_D.F=F_;}
function tpDoorPut(k){const D=TP_D;if(k===D.k)return;D.k=k;D.cells.forEach((q,j)=>{W[q[0]]=D.F[k][j];});V3.patch(boxOf(D.cells),()=>V3.touch(false));}
function tpDust(n){for(let i=0;i<n&&!blk();i++)parts.push({x:TP_X+(Math.random()-.5)*30,y:68,z:TP_Z+3,vx:(Math.random()-.5)*6,vy:-6-Math.random()*16,vz:2+Math.random()*5,l:.9+Math.random()*.8,f:.4,c:Math.random()<.5?[150,178,220]:[104,128,176],s:1,bias:20});}
/* nobody climbs the altar, the pillars or the trees */
{const tm=tryMove;tryMove=function(x,z){return groundAt(x,z,me.y)>28||z<545&&z<me.z&&z>500&&Math.abs(x-TP_X)<18?false:tm(x,z);};}
HERE_.build=F=>{const free=(x,z)=>F&&x>=0&&z>=0&&x<GX&&z<GZ&&F[z][x]==='1'&&!W[ci(x,1,z)],trail=(x,z)=>TWN.J.trail[z]&&TWN.J.trail[z][x]==='1';
  if(F){const near_=(x,z)=>{for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)if(trail(x+a,z+b))return true;return false;},gl=(x,z)=>Math.hypot((x*16+8-TP_X)/184,(z*16+8-685)/268)+(hs(x>>1,z>>1,9)-.5)*.16;
    wildWood(0,0,GX,GZ,73,(x,z)=>free(x,z)&&!near_(x,z)&&!(z>56&&Math.abs(x*16+8-TP_X)<34)&&(gl(x,z)>1||hs(x>>1,z>>1,5)<.4),(x,y,z)=>at(x,y,z),(x,y,z,id,o)=>{const i=ci(x,y,z);W[i]=need(id);OBJ[i]=o;},(x,z)=>gl(x,z)>1.04?clamp((gl(x,z)-.98)*5,.2,1):.03);
    const og=(x,y,z)=>OUTW[x+GX*(z+PZ*y)],os=(x,y,z,id)=>{OUTW[x+GX*(z+PZ*y)]=need(id);},of=(x,z)=>F[GZ+z][x]==='1',full_=(x,z)=>.55+.45*hs(x>>2,z>>2,19);
    for(let t=0;t<6;t++)wildWood(t%3*16,(t/3|0)*16,16,16,20+t,of,og,os,full_);wildWood(48,0,2,32,31,of,og,os,full_);wildWood(0,32,48,2,32,of,og,os,full_);}
  tpDoorInit();me.x=TP_X;me.z=860;me.y=groundAt(me.x,me.z,20);me.hx=0;me.hz=-1;reshapeAll();cabinsInit();
  if(QS.get('from')==='throne'){TP_D.s=14;TP_D.k=7;TP_D.cells.forEach((q,j)=>{W[q[0]]=TP_D.F[7][j];});}};

/* Pip has come up out of the mine to see it open. His own words from the game */
JOBS.tpStand=(p,dt)=>{p.y=groundAt(p.x,p.z,24);const d=Math.hypot(me.x-p.x,me.z-p.z);if(d<90)lookAt(p,me);else{p.hx=p.at_[0];p.hz=p.at_[1];}if(p.hop>0){p.hop-=dt;p.y+=Math.abs(Math.sin(p.hop*9))*5;}else if(d<90&&Math.random()<dt*.5)p.hop=.35;};
HERE_.folk=()=>{FOLK_OUT.pip=[-1,2];LINES.pip=[['The door is open? Then go up! He wants to see you.'],['All four Keystones! I can feel them humming from here.','Go on. My King is waiting behind his door.'],["Oh. Oh! It doesn't hurt. Look, look, I can hop!"]];
  const p=addFolk('pip',470,664,'tpStand');p.at_=[-.4,.9];};

/* the altar: the four stones light one after another. The crystals: one soft note each */
const tpGlint=(x,y,z,n,r,c)=>{for(let k=0;k<n&&!blk();k++){const a=Math.random()*6.283;parts.push({x:x+Math.cos(a)*r*Math.random(),y:y+Math.random()*6,z:z+Math.sin(a)*r*Math.random(),vx:Math.cos(a)*9,vy:12+Math.random()*22,vz:Math.sin(a)*9,drag:.8,l:.8+Math.random()*.9,f:.5,c:c||(Math.random()<.5?[150,228,255]:[232,250,255]),s:Math.random()<.3?2:1,em:1,bias:26});}};
const tpChime=(k,v)=>{snd('tap_glass',{rate:1.1+k*.12,vol:.8});note([523,587,659,784,880,1047][k%6],v||.011);note([1047,1175,1319,1568,1760,2093][k%6],(v||.011)*.45,.07);};
SPOTS.temple=[[TP_X,626,34,'gem',()=>{if(USE_T.altar)return;let t=0,k=0;forA('altar',2,dt=>{t-=dt;if(t<=0&&k<4){t=.42;tpGlint(TP_X-14+k*9,38,604,9,3);tpChime(k);k++;}});}],
  ...[[336,605],[480,605]].map(([x,z],i)=>[x,z,30,'gem',()=>{tpGlint(x,34,z,16,10);tpChime(i*2);tpChime(i*2+2,.007);}])];
ACT_ICO.gem=['...KKKK...','..KWLLBK..','.KWLLBBbK.','KWLLLBBBbK','KKKKKKKKKK','KLLWLBBbbK','.KLLWBBbK.','..KLLBbK..','...KLbK...','....KK....'];

/* IN THE REAL GAME (host.js) the temple is as far as you are in the hunt: asleep, its stones out, its doors shut, until the game says otherwise (w3quest.js).
   awake: its signs shine. slide: how far the doors are, 0 to 14. n: how many Keystones are home. blaze: they burn */
let TP_G=window.HOSTQ?{awake:0,slide:0,n:0,blaze:0}:null;
if(TP_G){const Q_={cells:null,altar:null,now:{awake:1,n:4}},inA=(x,z)=>x>383&&x<433&&z>597&&z<634,
    /* which of the four stones a cube on the altar's top belongs to */
    whose=(x,z)=>{for(let i=0;i<4;i++)if(Math.abs(x-(384+Math.floor(8.5+i*10.4)))<6&&Math.abs(z-615)<7)return i;return 9;};
  const init=()=>{const T=[],A=[],em=m=>{for(let v=0;v<4096;v++)if(m.c[v]&&(inBox(m.n[v])?pal2At(m.n[v],m.c[v]):PAL[m.c[v]])[3]&(F_CO|F_EM))return true;return false;};
    for(let y=1;y<9;y++)for(let z=458>>4;z<=600>>4;z++)for(let x=346>>4;x<=470>>4;x++){const i=ci(x,y,z),m=M[W[i]];if(m&&m.c&&m.c.length===4096&&em(m))T.push([i,W[i],dullOf(W[i])]);}
    for(let y=1;y<3;y++)for(let z=598>>4;z<=634>>4;z++)for(let x=383>>4;x<=433>>4;x++){const i=ci(x,y,z),m=M[W[i]];if(!m||!m.c||m.c.length!==4096||!em(m))continue;const F=[],d=M[need(dullOf(W[i]))],X=x*16,Z=z*16;
      for(let n=0;n<5;n++){if(n===4){F.push(W[i]);continue;}const c=m.c.slice(),b=m.n.slice();for(let v=0;v<4096;v++){if(!c[v])continue;const wx=X+(v&15),wz=Z+(v>>4&15);if(!inA(wx,wz)||whose(wx,wz)<n)continue;c[v]=d.c[v];b[v]=d.n[v];}const id=model(null,{mat:'stone'});M[id].c=c;M[id].n=b;F.push(id);}A.push([i,F]);}
    Q_.cells=T;Q_.altar=A;};
  const lamp=(x,z,r)=>{for(const L of[LIGHTS,TWN.J.lights])for(const l of L)if(l[0]===x&&l[2]===z)l[3]=r;};
  HERE_.game=s=>{if(!Q_.cells)init();const o=Q_.now,ch=[];TP_G=s;
    if(s.awake!==o.awake){const dc=new Set(TP_D.cells.map(q=>q[0]));for(const[i,a,b]of Q_.cells)if(!dc.has(i)){W[i]=s.awake?a:need(b);ch.push([i,W[i]]);}TP_D.F[0]=TP_D.cells.map(([i],j)=>{const q=Q_.cells.find(c=>c[0]===i);return q?(s.awake?q[1]:need(q[2])):TP_D.F[0][j];});TP_D.k=-1;}
    if(s.n!==o.n)for(const[i,F]of Q_.altar){W[i]=F[s.n];ch.push([i,W[i]]);}
    if(ch.length||s.blaze!==o.blaze){lamp(408,560,s.awake?96:36);lamp(408,532,s.awake?60:1);lamp(408,528,s.awake?74:26);lamp(408,616,s.blaze?96:16+s.n*12);const b=ch.length?boxOf(ch):[380,16,596,436,48,636,0];b[6]=100;V3.patch(b,()=>V3.touch(false));}
    Q_.now=s;};}

HERE_.step=dt=>{const D=TP_D;if(!D.cells)return;
  /* blue fireflies, all about you and over the court */
  if(Math.random()<dt*15&&!blk()){const a=Math.random()*6.283,o=Math.random()<.45,r=Math.sqrt(Math.random())*(o?130:190);parts.push({x:(o?TP_X:me.x)+Math.cos(a)*r,y:20+Math.random()*34,z:(o?640:me.z)+Math.sin(a)*r,vx:(Math.random()-.5)*12,vy:(Math.random()-.3)*7,vz:(Math.random()-.5)*12,l:2.4+Math.random()*2,f:.7,c:Math.random()<.6?[120,220,255]:[190,244,255],s:Math.random()<.35?2:1,em:1,bias:20});}
  /* motes of light, drifting out of the open door and up off the crystal on the roof */
  if(D.s>5&&Math.random()<dt*9&&!blk())parts.push({x:TP_X+(Math.random()-.5)*22,y:30+Math.random()*32,z:TP_Z-8,vx:(Math.random()-.5)*5,vy:(Math.random()-.3)*4,vz:12+Math.random()*12,l:1.6+Math.random(),f:.6,c:[206,244,255],s:1,em:1,bias:20});
  if(Math.random()<dt*2.4&&!blk())tpGlint(TP_X,126,533,1,5);
  if(TP_G){D.s=TP_G.slide;tpDoorPut(Math.min(7,Math.round(D.s/2)));return;}
  const near_=Math.abs(me.x-TP_X)<52&&me.z<652&&me.z>515,want=near_||CUT&&me.z<560?14:0,was=D.s;
  if(want!==D.s){if(!D.go){D.go=1;snd('stone_hit',{vol:.35,rate:.55,x:TP_X,z:TP_Z});tpDust(26);cam.kick.v+=5;}D.s=clamp(D.s+(want?1:-1)*dt*10,0,14);if(Math.random()<dt*14)tpDust(1);if(D.s===want){D.go=0;snd('place_stone',{vol:.6,rate:.6,x:TP_X,z:TP_Z});}
    tpDoorPut(Math.round(D.s/2));}else D.go=0;};
WAYS.temple=[['south',()=>me.z>1000&&Math.abs(me.x-TP_X)<46,0,1],['throne',()=>Math.abs(me.x-TP_X)<14&&me.z<550&&me.z>515&&TP_D.s>9,0,-1]];
ARRIVE.temple={south:[TP_X,1012,0,-1,74],throne:[TP_X,527,0,1,62]};
