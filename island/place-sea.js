/* MAFIA 2 island builder test: A SMALL PIECE OF THE DEEP SEAS IN 3D (23 Dec 2026), ?town=sea. Chris: "try a small patch of the deep seas in 3d".
   Coconut Cay from his own picture (mafia2-art/town3d/make_sea3d.py makes it), real waves all round it (SEAW in view3d.js) and his little boat, which rides them.
   Nothing pays or costs anything here, and the game itself does not use any of it. */
(()=>{
/* how high the water stands here, right now: the very same sum as wv() in view3d.js */
const WX=[.0546,.0325,-.1053,.265],WZ=[.0410,.1033,.1333,-.0656],WO=[1.75,2.2,2.75,3.5],WA=[2.6,1.55,.75,.36],now=()=>(frame.t||0)*.001%4096;
const calm=(x,z)=>{x|=0;z|=0;const d=x<0||z<0||x>=MX||z>=MZ?125:Math.min(254,DF[z*MX+x])*.5,k=clamp((Math.min(30,d)-3)/26,0,1);return k*k*(3-2*k);};
const seaH=(x,z)=>{const t=now();let h=0;for(let i=0;i<4;i++)h+=WA[i]*Math.sin(x*WX[i]+z*WZ[i]-t*WO[i]);return calm(x,z)*(h+h*h*.07);};

HERE_.build=()=>{me.x=402;me.z=640;me.y=groundAt(402,640,24);me.hx=0;me.hz=1;reshapeAll();cabinsInit();};
HERE_.folk=()=>{};
/* nobody climbs the logs, the crates or a palm's foot (numbers from make_sea3d.py) */
for(const[x0,z0,x1,z1]of[[441,561,484,587],[434,532,449,560],[379,756,392,767],...[[100,112],[348,106],[76,214],[372,212],[150,206],[300,72],[330,226]].map(([x,z])=>[x+175,z+415,x+185,z+425])])FLO.box.push([x0-3,z0-1,x1+3,z1+2]);

/* ---------- his boat, in cubes ---------- */
let B=null;const JX=458,JZ=742,W3=30,H3=26,D3=62;
{const im=new Image();im.onload=()=>{const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0);const d=x.getImageData(0,0,im.width,im.height).data;
  /* (253 in the picture: the inside of the hull, where the sea never shows) */
  const m=volOf(W3,H3,D3,13,29,put=>{for(let y=0;y<H3;y++)for(let z=0;z<D3;z++)for(let X=0;X<W3;X++){const o=(z*im.width+y*W3+X)*4;if(d[o+3])put(X,y,z,K_(d[o]<<16|d[o+1]<<8|d[o+2],{253:8,254:1}[d[o+3]]||0));}});
  VPAL.push(ACOL.slice());   /* its own row of colours */
  B={m,x:JX,y:7,z:JZ,a:0,pal:VPAL.length-1,sp:0,ph:0,pit:0,rol:0,boat:1,av:0,kx:0,kz:0,hp:0,hr:0,out:offB};VEH.push(B);};im.src='island/seaboat.png?v='+VER_;}

/* ---------- on and off ---------- */
/* the numbers of the boat in the game (sea.js): how fast, how it picks up, lets go and turns */
const VMAX=165,ACC=1.9,COAST=.6,TURN=3.6,SEAT=[0,-9];
const seat=()=>{const p=wldOf(B,SEAT[0],SEAT[1]);return[p[0],B.y+9.6-Math.sin(B.pit)*9,p[1]];};
/* the nearest spot you can stand on */
function shore(){let b=null,bd=1e9;for(let r=20;r<48;r+=3)for(let k=0;k<20;k++){const a=k*Math.PI/10,x=B.x+Math.cos(a)*r,z=B.z+Math.sin(a)*r;if(x<8||z<8||x>MX-8||z>MZ-8)continue;const l=locOf(B,x,z),d=Math.hypot(Math.max(0,Math.abs(l[0])-13),Math.max(0,Math.abs(l[1])-29));if(d>bd||d>26||d<5)continue;const g=groundAt(x,z,18);if(g<12||g>19||!standOk(x,z))continue;bd=d;b=[Math.round(x),g,Math.round(z)];}return b;}
function hop(to,then){const from=[me.x,me.y,me.z],q=typeof to==='function'?to:()=>to;let t=0;me.walk=false;me.fr=null;me.ride=1;CUT={t:0,step(dt){t+=dt/.42;const k=Math.min(1,t),p=q();me.x=from[0]+(p[0]-from[0])*k;me.z=from[2]+(p[2]-from[2])*k;me.y=from[1]+(p[1]-from[1])*k+Math.sin(k*Math.PI)*13;me.hx=p[0]-from[0];me.hz=p[2]-from[2];if(k>=1){CUT=null;then();}}};}
function onB(){audio();buzz(8);sfx('step');cam.mode='follow';hop(seat,()=>{DRV=B;me.ride=2;B.sp=0;B.av=0;B.hp=-.16;me.cy=14;ripple(B.x,B.z,12,26);snd('splash',{vol:.2,rate:1.3,x:B.x,z:B.z});});}
function offB(){const s=shore();if(!s||Math.abs(B.sp)>40)return null;return{ic:'out',go(){const q=shore();if(!q)return;DRV=null;me.fr=null;me.cy=undefined;B.sp=0;B.hr=.1;hop(q,()=>{[me.x,me.y,me.z]=q;me.ride=0;me.walk=false;sfx('step');});}};}
ACT_ICO.boat=['....KK....','....KWK...','....KWWK..','....KWWWK.','....KWWWWK','....KKKKK.','KKKKKKKKKK','KROOOOOOrK','.KoOOOOoK.','..KKKKKK..'];
ACTS.splice(1,0,()=>{if(!B||SIT||ROD)return null;const l=locOf(B,me.x,me.z),d=Math.hypot(Math.max(0,Math.abs(l[0])-13),Math.max(0,Math.abs(l[1])-29));return d<24?{ic:'boat',go:onB}:null;});

/* ---------- sailing ---------- */
/* the outline of the hull, and what it would hit */
const RIMB=[[0,30],[7,24],[-7,24],[11,14],[-11,14],[13,2],[-13,2],[12,-14],[-12,-14],[9,-28],[-9,-28],[0,-29]];
function hitB(x,z,a){const c=Math.cos(a),s=Math.sin(a);for(const[u,v]of RIMB){const X=x+u*c+v*s,Z=z-u*s+v*c;for(const h of[7,10,14,18,23])if(solidW(X|0,h,Z|0))return[X,Z];}return null;}
const EDGE_=46;let putt=0,wash=0;
{const d0=driveStep;driveStep=(dt,jx,jz)=>{if(DRV!==B)return d0(dt,jx,jz);const l=Math.min(1,Math.hypot(jx,jz)),go=l>.15,v0=B.sp;
  if(go){const d=wrap(Math.atan2(jx,jz)-B.a),lim=TURN*(.35+.65*Math.min(1,Math.abs(B.sp)/70));B.av+=(clamp(d*5,-lim,lim)-B.av)*Math.min(1,dt*7);const want=VMAX*l*(Math.abs(d)>2?.18:1-.5*Math.min(1,Math.abs(d)/1.6));B.sp+=(want-B.sp)*Math.min(1,dt*ACC);}
  else{B.sp*=Math.exp(-dt*COAST*1.6);B.av*=Math.exp(-dt*4);if(Math.abs(B.sp)<2)B.sp=0;}
  B.acc=(B.sp-v0)/Math.max(dt,.001);
  /* a boat slides: it goes on the old way for a moment while the nose comes round */
  const g=1-Math.exp(-dt*3.4),tx=Math.sin(B.a)*B.sp,tz=Math.cos(B.a)*B.sp;B.kx+=(tx-B.kx)*g;B.kz+=(tz-B.kz)*g;
  /* the end of this small piece: the sea leans on you, softly, until you turn round */
  for(const[k,p,e]of[['kx','x',MX],['kz','z',MZ]]){const o=B[p]<EDGE_?EDGE_-B[p]:B[p]>e-EDGE_?e-EDGE_-B[p]:0;if(o)B[k]+=o*dt*16;}
  move(dt);me.vx=0;me.vz=0;const q=toView(B.x+B.kx,B.z+B.kz),q0=toView(B.x,B.z);me.vx=(q[0]-q0[0])*.8;me.vz=(q[1]-q0[1])*.8;cam.mode='follow';me.hx=Math.sin(B.a);me.hz=Math.cos(B.a);
  const k=Math.min(1,Math.abs(B.sp)/VMAX);if(Math.abs(B.sp)>6&&(putt-=dt)<0){putt=.25-.13*k;if(AC){tone('triangle',58+k*30,44,.07,.035+k*.02);hiss(.05,.012+k*.014,'lowpass',500);}}};}
function move(dt){const a=wrap(B.a+B.av*dt),n=Math.max(1,Math.ceil(Math.hypot(B.kx,B.kz)*dt/2));for(let i=0;i<n;i++){const x=B.x+B.kx*dt/n,z=B.z+B.kz*dt/n,h=hitB(x,z,B.a);if(!h){B.x=x;B.z=z;continue;}
    /* a soft knock: it comes off the side it touched */
    const ox=B.x-h[0],oz=B.z-h[1],L=Math.hypot(ox,oz)||1,s=Math.hypot(B.kx,B.kz),into=-(B.kx*ox+B.kz*oz)/L;if(into>30&&performance.now()-(B.kt||0)>350){B.kt=performance.now();snd('wood_hit',{vol:clamp(into/150,.25,.8),x:h[0],z:h[1]});spray(h[0],h[1],6);B.hr+=(Math.random()-.5)*.2;buzz(10);}
    const f=Math.max(into,0)*1.25+8;B.kx+=ox/L*f;B.kz+=oz/L*f;B.sp*=into>s*.6?.35:.94;const x2=B.x+ox/L*.6,z2=B.z+oz/L*.6;if(!hitB(x2,z2,B.a)){B.x=x2;B.z=z2;}break;}
  if(!hitB(B.x,B.z,a))B.a=a;else B.av*=-.2;}

/* ---------- riding the waves ---------- */
function ride(dt){const s=Math.sin(B.a),c=Math.cos(B.a),at_=(u,v)=>seaH(B.x+u*c+v*s,B.z-u*s+v*c),f=at_(0,24),b=at_(0,-24),r=at_(11,0),l=at_(-11,0),m=seaH(B.x,B.z),k=1-Math.exp(-dt*7),v=B===DRV?Math.abs(B.sp)/VMAX:0;
  B.y+=(SEA-3.2+(f+b+r+l+m*2)/6+v*1.5-B.y)*(1-Math.exp(-dt*9));
  B.hp+=(clamp((f-b)/48*1.25+v*.07+clamp((B===DRV?B.acc||0:0)/900,-.09,.1),-.3,.34)-B.hp)*k;B.hr+=(clamp((r-l)/22*.8+(B===DRV?B.av*v*.075:0),-.32,.32)-B.hr)*k;B.pit=B.hp;B.rol=B.hr;
  /* the lantern on the nose, lit while somebody is aboard */
  if(DRV===B){const q=wldOf(B,0,23);window.BLAMP3=B.glow=[q[0],B.y+25+Math.sin(B.pit)*23,q[1],92];}else window.BLAMP3=B.glow=null;
  if(DRV===B){[me.x,me.y,me.z]=seat();me.y+=.013;me.cy=14;me.walk=false;me.fr='sit_'+facing(me);}}

/* ---------- white water: a trail that spreads, and spray off the nose ---------- */
const TR=[];let left=0,sprT=0;
const spray=(x,z,n)=>{for(let k=0;k<n;k++){const a=Math.random()*6.283,r=8+Math.random()*24;parts.push({x,y:SEA+seaH(x,z)+2,z,vx:Math.cos(a)*r+B.kx*.35,vy:26+Math.random()*34,vz:Math.sin(a)*r+B.kz*.35,g:170,l:.4+Math.random()*.25,f:.12,c:Math.random()<.5?[178,220,240]:[240,250,255],s:Math.random()<.3?2:1,bias:8});}};
function wake(dt){const sp=Math.hypot(B.kx,B.kz);if(DRV===B&&sp>14){left+=sp*dt;const st=3.2;while(left>st){left-=st;const k=Math.min(1,sp/VMAX);
      /* the churn behind the motor */
      for(let i=0;i<4;i++){const p=wldOf(B,(Math.random()-.5)*(7+k*8),-28-Math.random()*4);TR.push({x:p[0],z:p[1],vx:(Math.random()-.5)*11,vz:(Math.random()-.5)*11,t:0,l:(.7+k*1.3)*(.5+Math.random()*.8),s:Math.random()<.4?2:1});}
      /* the two long lines that run out from the nose */
      for(const s of[-1,1])for(let i=0;i<2;i++){const p=wldOf(B,s*(10+Math.random()*2.5),13-Math.random()*5),c=Math.cos(B.a)*s,q=-Math.sin(B.a)*s,v=(17+k*20)*(i?.86:1);TR.push({x:p[0],z:p[1],vx:c*v+B.kx*.1,vz:q*v+B.kz*.1,t:0,l:(1+k*1.3)*(.65+Math.random()*.5),s:i?1:2});}}
    if(sp>85&&(sprT-=dt)<0){sprT=.05;for(const s of[-1,1]){const p=wldOf(B,s*7,25);parts.push({x:p[0],y:SEA+seaH(p[0],p[1])+3,z:p[1],vx:Math.cos(B.a)*s*(18+Math.random()*16)+B.kx*.5,vy:20+Math.random()*26*(sp/VMAX),vz:-Math.sin(B.a)*s*(18+Math.random()*16)+B.kz*.5,g:170,l:.34+Math.random()*.2,f:.1,c:Math.random()<.5?[190,226,242]:[242,251,255],s:Math.random()<.35?2:1,bias:8});}}
    /* a slap when she comes down off a wave */
    if(sp>90&&(wash-=dt)<0){wash=1.1+Math.random()*.9;snd('splash',{vol:.13,rate:.8,x:B.x,z:B.z});spray(...wldOf(B,0,27),5);}}
  for(let i=TR.length-1;i>=0;i--){const q=TR[i];if((q.t+=dt)>q.l){TR[i]=TR[TR.length-1];TR.pop();continue;}const d=Math.exp(-dt*.7);q.vx*=d;q.vz*=d;q.x+=q.vx*dt;q.z+=q.vz*dt;}
  while(TR.length>1250)TR.shift();}
window.WAKE3=function*(){for(const q of TR){const k=q.t/q.l;yield[q.x,SEA+seaH(q.x,q.z)+1,q.z,k>.6?1:q.s,k<.5?.9:.62,k>.72?1:0];}};

/* ---------- a fish jumps, now and then ---------- */
const FJ={t:3,f:null};
function fish(dt){const F_=FJ.f;if(!F_){if((FJ.t-=dt)>0||blk())return;FJ.t=3+Math.random()*6;for(let k=0;k<12;k++){const a=Math.random()*6.283,r=60+Math.random()*110,x=me.x+Math.cos(a)*r,z=me.z+Math.sin(a)*r;if(x<20||z<20||x>MX-20||z>MZ-20||DF[(z|0)*MX+(x|0)]<70||!seen(x,z))continue;FJ.f={x,z,s:Math.random()<.5?-1:1,t:0,c:Math.random()<.4?[240,140,60]:[120,170,215]};return;}return;}
  F_.t+=dt;const u=F_.t/.62;if(u>=1){splashAt(F_.x+F_.s*9,F_.z,7);snd('splash',{vol:.14,rate:1.55,x:F_.x,z:F_.z});FJ.f=null;return;}
  for(let k=0;k<6;k++){const w=clamp(u-k*.045,0,1),h=Math.sin(w*Math.PI)*17;if(h<1)continue;dot(F_.x+F_.s*(w*18-9),SEA+h,F_.z,k===0?[250,246,236]:k>3?F_.c.map(v=>v*.66):F_.c,k>0&&k<4?2:1,dt);}}

HERE_.step=dt=>{if(B&&dt){ride(dt);wake(dt);}fish(dt);};
window.SEA3={get B(){return B;},seaH,onB,offB,shore,TR,hitB};

/* ---------- how fast it runs, in the corner. Only with ?fps=1: this page is here to find out ---------- */
if(QS.get('fps')){const e=document.createElement('div');e.id='fps';e.style.cssText='position:fixed;left:calc(10px + env(safe-area-inset-left));top:calc(64px + env(safe-area-inset-top));z-index:30;font:600 18px/1 "Pixelify Sans",ui-monospace,Consolas,monospace;color:#fff;background:#262b44;padding:6px 8px;pointer-events:none';document.body.append(e);let n=0,t0=0;const f=t=>{n++;if(t-t0>1000){e.textContent=Math.round(n*1000/(t-t0))+' fps';n=0;t0=t;}requestAnimationFrame(f);};requestAnimationFrame(f);}
})();
