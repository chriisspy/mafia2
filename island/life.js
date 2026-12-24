/* MAFIA 2 island builder test: things you can use (22 Dec 2026). Chris: "right now theres benches you cant sit on, ponds/lakes you cant fish on, the hammer button is out in the town, things like this".
   Rule from now on: if it looks like you can use it, you can. */

/* ---------- the hammer ----------
   In the town, the South, the forest and the mine it only shows inside a cabin: that is the only place there that is yours to build in */
const canBuild=()=>!TOWN||!!ROOM;
{const eb=enterBuild;enterBuild=function(){if(TOWN&&!canBuild()||SIT||ROD||document.body.classList.contains('nobuild'))return;eb();};
 if(TOWN){document.body.classList.add('nobuild');const ps=parkStep;parkStep=dt=>{ps(dt);const n=!(mode==='build'||canBuild());if(n!==canBuild.n){canBuild.n=n;document.body.classList.toggle('nobuild',n);}};}}

/* ---------- sitting down ----------
   Benches, chairs, stools and sofas, outdoors and in. The back of a seat is where it is tallest, so you always face the right way. Walk off with the stick */
let SIT=null;const SEATS=/bench|chair|sofa|stool/i,nameIn=i=>{const id=WS[i];if(!id)return'';const it=ITEMS[ITEM_OF[baseOf(id)]];return it?it.n:'';};
function seatOf(id){const m=M[id];if(m.seat)return m.seat;need(id);let sx=0,sz=0,n=0,top=0;const H=(x,z)=>{for(let y=15;y>=0;y--)if(m.c[y<<8|z<<4|x])return y+1;return 0;},L=[];for(let z=0;z<16;z++)for(let x=0;x<16;x++){const h=H(x,z);if(h){L.push([x,z,h]);}}
  const mid=L.filter(q=>q[0]>4&&q[0]<11&&q[1]>4&&q[1]<11).map(q=>q[2]).sort((a,b)=>a-b);top=mid[mid.length>>1]||8;for(const[x,z,h]of L)if(h>top+2){sx+=x-7.5;sz+=z-7.5;n++;}let fx=0,fz=0;if(n>5){sx/=n;sz/=n;if(Math.abs(sx)>Math.abs(sz))fx=sx>0?-1:1;else fz=sz>0?-1:1;}return m.seat={h:top,fx,fz};}
function seatNear(){let b=null,bd=25;const X=me.x>>4,Z=me.z>>4,Y0=Math.round(me.y/16);for(let a=-1;a<2;a++)for(let c=-1;c<2;c++)for(const y of[Y0,Y0-1]){const x=X+a,z=Z+c;if(!inG(x,y,z))continue;const i=ci(x,y,z),n=nameIn(i);if(!n||!SEATS.test(n))continue;const d=Math.hypot(x*16+8-me.x,z*16+8-me.z);if(d<bd&&!BODY.some(p=>p!==me&&!p.off&&Math.hypot(p.x-x*16-8,p.z-z*16-8)<9)){bd=d;b={i,x,y,z};}}return b;}
function sitDown(s){const q=seatOf(WS[s.i]);let fx=q.fx,fz=q.fz;if(!fx&&!fz){const dx=me.x-s.x*16-8,dz=me.z-s.z*16-8;if(Math.abs(dx)>Math.abs(dz))fx=Math.sign(dx);else fz=Math.sign(dz)||1;}
  SIT={...s,fx,fz,id:WS[s.i],from:[me.x,me.y,me.z],t:0,to:[s.x*16+8+fx*3,s.y*16+q.h-3,s.z*16+8+fz*3]};me.walk=false;me.hx=fx;me.hz=fz;snd('step_wood',{});}
function standUp(jx,jz){const s=SIT;SIT=null;me.fr=null;const tries=[[jx,jz],[s.fx,s.fz],[-s.fx,-s.fz],[s.fz,s.fx],[-s.fz,-s.fx]];for(const[a,b]of tries){const l=Math.hypot(a,b);if(l<.3)continue;const x=s.x*16+8+a/l*15,z=s.z*16+8+b/l*15,y=groundAt(x,z,s.y*16+2);if(Math.abs(y-s.from[1])<9&&y>SEA&&!solidW(x|0,y+10,z|0)&&!solidW(x|0,y+22,z|0)&&waysOut(x,z,y)>1){me.x=x;me.z=z;me.y=y;return;}}[me.x,me.y,me.z]=s.from;}
function sitStep(dt,jx,jz){const s=SIT;if(!s)return false;if(ROOM!==(s.room??(s.room=ROOM))||WS[s.i]!==s.id||mode!=='play'){standUp(0,0);return false;}s.t+=dt;if(s.t>.25&&Math.hypot(jx,jz)>.45){standUp(jx,jz);return false;}
  const k=Math.min(1,s.t/.2),e=k*k*(3-2*k);me.x=s.from[0]+(s.to[0]-s.from[0])*e;me.z=s.from[2]+(s.to[2]-s.from[2])*e;me.y=s.from[1]+(s.to[1]-s.from[1])*e+Math.sin(k*Math.PI)*4;if(k>=1)[me.x,me.y,me.z]=s.to;me.hx=s.fx;me.hz=s.fz;me.fr=k>.6?'sit_'+facing(me):null;return true;}
ACT_ICO.sit=['..KK......','.KOOK.....','.KOOK.....','.KOOK.....','.KOOKKKKK.','.KOOOOOOOK','.KYYYYYYYK','.KKKKKKKK.','.KoK..KoK.','.KKK..KKK.'];

/* ---------- going to bed ----------
   At night you wake up in the morning; by day it is a nap until the evening */
let NAP=0;const napEl=document.createElement('div');napEl.style.cssText='position:fixed;inset:0;background:#0b0918;opacity:0;pointer-events:none;z-index:40;transition:opacity .7s';document.body.append(napEl);
function bedNear(){const X=me.x>>4,Z=me.z>>4,Y=Math.round(me.y/16);for(let a=-1;a<2;a++)for(let c=-1;c<2;c++)for(const y of[Y,Y-1])if(inG(X+a,y,Z+c)&&/ bed$/i.test(nameIn(ci(X+a,y,Z+c)))&&Math.abs((X+a)*16+8-me.x)+Math.abs((Z+c)*16+8-me.z)<30)return true;return false;}
function goSleep(){if(NAP)return;NAP=1;me.walk=false;if(INGAME){INGAME.sleep(true);return;}/* the town's own night: sleepskip.js shows the moon go down */napEl.style.pointerEvents='auto';napEl.style.opacity=1;setTimeout(()=>{T=T>.72||T<.25?.3:.84;timeEl.value=Math.round(T*1000);clock();relight();},900);setTimeout(()=>{napEl.style.opacity=0;napEl.style.pointerEvents='none';NAP=0;},1700);}
ACT_ICO.bed=['..........','.....KKKK.','.....KBBK.','......KBK.','KK...KBKK.','KOK..KBBK.','KOKKKKKKK.','KOWWBBBBBK','KOOOOOOOOK','KKK....KKK'];

/* fishing is fish.js: the real game, on the bigger water only */
{const sitAct=()=>{if(SIT)return{ic:'out',go:()=>standUp(0,0)};if(ROD)return rodAct();const s=seatNear();return s?{ic:'sit',go:()=>sitDown(s)}:null;};sitAct.room=1;ACTS.unshift(sitAct);const bedAct=()=>ROOM&&!NAP&&bedNear()?{ic:'bed',go:goSleep}:null;bedAct.room=1;ACTS.push(bedAct);}
{const as=actorsStep;actorsStep=function(dt,jx,jz){const l=as(dt,jx,jz);if(NAP)return true;if(l){if(SIT&&(CUT||DRV))standUp(0,0);return l;}return sitStep(dt,jx,jz);};}
addEventListener('keydown',e=>{if((e.key==='e'||e.key==='Enter'||e.key===' ')&&!e.repeat&&mode==='play'&&ACT_){e.preventDefault();audio();ACT_.go();}});
