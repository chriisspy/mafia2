/* MAFIA 2 island builder test: driving hard, and what it does (22 Dec 2026). Chris: "add the same car drift, physics and noise mechanics like we had in the race track"
   and "hitting into fences, walls, trees, etc. damages the car but also can break the objects ... fences are way less sturdy than trees ... hitting a house can just display
   some damage to the blocks that got hit but the car gets damaged, hitting a tree can sometimes hit it over if the tree is small/brittle. hitting bushes and plants destroys
   them, hitting light posts knock them over. the light goes out". The stick alone drives: no pedals ("remove the go and brake function").
   Everything that got broken, and the cars, are quietly mended once nobody has been looking at them for a while. */

/* ---------- what each thing is made of: how fast you have to be going to break it ---------- */
const SOFT_=new Set(['Flowers','Tall grass','Reeds','Sunflowers','Mushrooms','Vase of flowers']);
const LIGHT_={'Bush':22,'Flower pot':25,'Letterbox':40,'Bin':40,'Wheelie bin':40,'Garden gnome':25,'Chair':30,'Table':45,'Barbecue':45,'Bench':60,'For sale sign':50,'Hedge':45,'Pumpkin':20,'Cactus':35,'Lantern':20,'Torch':20,'Crate':40,'Barrel':50,'Log pile':90,'Tyre':25,'Parasol':50,'Washing line':60,'Buoy':40,'Treasure chest':60,'Stool':25,'Campfire':40,'Mine cart':90,'Porch post':95,'Rope fence':35};
const FENCE_={'Fence':42,'Tall fence':58,'Iron fence':105};
const POST_={'Lamp post':62,'Bus stop':62,'Blossom tree':105,'Autumn tree':105,'Tree':110,'Pine':190,'Palm':190,'Giant mushroom':80};
const LEAFY=new Set(['Tree','Blossom tree','Autumn tree','Pine','Palm','Bush','Hedge']);
const nameAt=i=>{const id=W[i];if(!id)return'';const it=ITEMS[ITEM_OF[baseOf(id)]];return it?it.n:'';};
const cellAt=(x,y,z)=>inG(x>>4,y>>4,z>>4)?ci(x>>4,y>>4,z>>4):-1;
const xyz=i=>[i%GX,(i/(GX*GZ))|0,((i/GX)|0)%GZ];
/* some trees are young and thin, some are not. It is always the same ones */
const sturdy=(n,i)=>n==='Tree'&&(()=>{const o=OBJ[i];return hs(o||i,7,71)>.6;})();

/* ---------- colours of the loose bits: the world's own, a painted texture counted as its middle colour ---------- */
const JROW=VPAL.length,JOFF=JROW+1;VPAL.push([],[]);
const NEW_=(h,f=0)=>{const i=K_(h,f);VPAL.forEach((r,j)=>{if(j<JROW)r[i]=ACOL[i];});return i;};
const BARE=NEW_(0x9aa0ac),BARD=NEW_(0x5c6070),CRK=NEW_(0xdfeef6),DEADL=NEW_(0x3a3640);
{const g=go;go=()=>{const avg=l=>{let r=0,q=0,b=0;for(let i=0;i<4096;i++){const o=(l<<12|i)<<2;r+=TD[o];q+=TD[o+1];b+=TD[o+2];}return[r/4096|0,q/4096|0,b/4096|0];};
  PAL.forEach((c,i)=>{if(!i)return;const l=TX[i],k=l&&TD?avg(l-1):c,f=c[3]&F_EM?7:c[3]&F_CO?7:c[3]&F_GL?2:0;VPAL[JROW][i]=[k[0],k[1],k[2],f];VPAL[JOFF][i]=c[3]&F_EM?[86,78,96,0]:[k[0],k[1],k[2],f===7?0:f];});g();};}
const colNow=(id,i)=>{const m=M[id],c=m.c[i];if(!inBox(m.n[i]))return c;const q=pal2At(m.n[i],c);let b=1,bd=1e9;for(let k=1;k<PAL.length;k++){const p=PAL[k],d=Math.abs(p[0]-q[0])+Math.abs(p[1]-q[1])+Math.abs(p[2]-q[2]);if(d<bd){bd=d;b=k;}}return b;};
/* cells of the world -> one shape that can fly about. cut: [which, of how many] slices along its long side */
const JV=new Map();
function shapeFrom(key,cells,cut){if(JV.has(key))return JV.get(key);const P_=[];let a=[1e9,1e9,1e9],b=[-1e9,-1e9,-1e9];const all=[];
  for(const[x,y,z,id]of cells){const m=M[need(id)];for(let i=0;i<4096;i++)if(m.c[i])all.push([x*16+(i&15),y*16+(i>>8),z*16+(i>>4&15),colNow(id,i)]);}
  if(cut){let lo=[1e9,0,1e9],hi=[-1e9,0,-1e9];for(const p of all)for(const k of[0,2]){lo[k]=Math.min(lo[k],p[k]);hi[k]=Math.max(hi[k],p[k]);}const ax=hi[0]-lo[0]>=hi[2]-lo[2]?0:2,n=hi[ax]-lo[ax]+1;for(const p of all)if(Math.min(cut[1]-1,Math.floor((p[ax]-lo[ax])/n*cut[1]))===cut[0])P_.push(p);}else P_.push(...all);
  if(!P_.length){JV.set(key,null);return null;}for(const p of P_)for(let k=0;k<3;k++){a[k]=Math.min(a[k],p[k]);b[k]=Math.max(b[k],p[k]);}
  const w=b[0]-a[0]+1,h=b[1]-a[1]+1,d=b[2]-a[2]+1,T_=new Uint8Array(w*h*d);for(const p of P_)T_[p[0]-a[0]+w*(p[1]-a[1]+h*(p[2]-a[2]))]=p[3];VMOD.push({w,h,d,T:T_,hw:w/2,hd:d/2});const o={m:VMOD.length-1,o:[a[0]+w/2,a[1]+h/2,a[2]+d/2],n:P_.length};JV.set(key,o);return o;}
const LOGV=(()=>{VMOD.push({w:6,h:6,d:15,hw:3,hd:7.5,T:(()=>{const T_=new Uint8Array(540);for(let z=0;z<15;z++)for(let y=0;y<6;y++)for(let x=0;x<6;x++){const r=Math.hypot(x-2.5,y-2.5);if(r<3.1)T_[x+6*(y+6*z)]=z===0||z===14?(r<1.4?PLD:PLL):(x+z*3)%5<2?TRK2:TRK;}return T_;})()});return VMOD.length-1;})();

/* ---------- bits that tumble: a stiff box that knocks about on its corners until it lies still ---------- */
const EYE3=()=>[1,0,0,0,1,0,0,0,1],MAXJ=26;
function toss(m,x,y,z,vx,vy,vz,o){const b=VMOD[m],q={m,x,y,z,R:EYE3(),pv:[b.w/2,b.h/2,b.d/2],vx,vy,vz,wx:(Math.random()-.5)*14,wy:(Math.random()-.5)*12,wz:(Math.random()-.5)*14,I:(b.w*b.w+b.h*b.h+b.d*b.d)/12*1.3+2,pal:JROW,ph:0,t:0,still:0,rad:Math.hypot(b.w,b.d)/2,...o};JUNK.push(q);
  if(JUNK.length>MAXJ){let k=JUNK.findIndex(j=>!j.tp&&j.sl);if(k<0)k=JUNK.findIndex(j=>!j.tp);if(k>=0)JUNK.splice(k,1);}return q;}
function junkStep(q,dt){q.t+=dt;if(q.tp)return fallStep(q,dt);if(q.sl)return;const b=VMOD[q.m],R=q.R,hx=b.w/2,hy=b.h/2,hz=b.d/2,h=dt/2;let on=0,hard=0;
  for(let s=0;s<2;s++){q.vy-=390*h;q.x+=q.vx*h;q.y+=q.vy*h;q.z+=q.vz*h;
    for(let i=0;i<9;i+=3){const x=R[i],y=R[i+1],z=R[i+2];R[i]+=(q.wy*z-q.wz*y)*h;R[i+1]+=(q.wz*x-q.wx*z)*h;R[i+2]+=(q.wx*y-q.wy*x)*h;}
    {let l=Math.hypot(R[0],R[1],R[2]);R[0]/=l;R[1]/=l;R[2]/=l;const d=R[0]*R[3]+R[1]*R[4]+R[2]*R[5];R[3]-=d*R[0];R[4]-=d*R[1];R[5]-=d*R[2];l=Math.hypot(R[3],R[4],R[5]);R[3]/=l;R[4]/=l;R[5]/=l;R[6]=R[1]*R[5]-R[2]*R[4];R[7]=R[2]*R[3]-R[0]*R[5];R[8]=R[0]*R[4]-R[1]*R[3];}
    let pen=0;for(let k=0;k<8;k++){const a=k&1?hx:-hx,c=k&2?hy:-hy,e=k&4?hz:-hz,rx=a*R[0]+c*R[3]+e*R[6],ry=a*R[1]+c*R[4]+e*R[7],rz=a*R[2]+c*R[5]+e*R[8],y=q.y+ry;let g=groundAt(q.x+rx,q.z+rz,Math.max(16,y));if(g>y+13){g=16;if(solidW((q.x+rx)|0,Math.max(17,y)|0,(q.z+rz)|0)&&!q.wall){q.wall=6;q.vx*=-.35;q.vz*=-.35;}}if(y>=g)continue;
      pen=Math.max(pen,g-y);on++;const ux=q.vx+q.wy*rz-q.wz*ry,uy=q.vy+q.wz*rx-q.wx*rz,uz=q.vz+q.wx*ry-q.wy*rx;if(uy>=0)continue;hard=Math.max(hard,-uy);
      const j=-(uy<-55?1.28:1)*uy/(1+(rx*rx+rz*rz)/q.I);q.vy+=j;q.wx-=rz*j/q.I;q.wz+=rx*j/q.I;const ul=Math.hypot(ux,uz);if(ul>.5){const f=Math.min(.62*j,ul/(1+(rx*rx+ry*ry+rz*rz)/q.I)),fx=-ux/ul*f,fz=-uz/ul*f;q.vx+=fx;q.vz+=fz;q.wx+=ry*fz/q.I;q.wy+=(rz*fx-rx*fz)/q.I;q.wz-=ry*fx/q.I;}}
    if(pen>0)q.y+=Math.min(pen,3)*.6;if(q.wall)q.wall--;}
  const k1=Math.exp(-.35*dt),k2=Math.exp(-(on?3.2:.5)*dt);q.vx*=k1;q.vz*=k1;q.wx*=k2;q.wy*=k2;q.wz*=k2;
  if(hard>85&&q.t-(q.snd||0)>.12){q.snd=q.t;tapSnd('tap_'+(q.mat||'wood'),{vol:Math.min(.55,hard/420),x:q.x,z:q.z,rate:.9+Math.random()*.3});}
  if(on&&Math.hypot(q.vx,q.vy,q.vz)<16&&Math.hypot(q.wx,q.wy,q.wz)<1.1){if((q.still+=dt)>.22)q.sl=1;}else q.still=0;if(q.y<0)q.sl=1;}

/* ---------- a whole tree or lamp post going over: it turns about its foot until something stops it ---------- */
function topple(i,n,dx,dz,sp){const cells=take(i),C=cells.map(([k,id])=>{const p=xyz(k);return[p[0],p[1],p[2],id];}),x0=Math.min(...C.map(c=>c[0])),y0=Math.min(...C.map(c=>c[1])),z0=Math.min(...C.map(c=>c[2])),rel=C.map(c=>[c[0]-x0,c[1]-y0,c[2]-z0,c[3]]),S=shapeFrom('big:'+rel.map(c=>c.join()).join(';'),rel);if(!S)return;
  const b=VMOD[S.m];
  /* its foot: the middle of the lowest layer */
  let fx=0,fz=0,k=0;for(let z=0;z<b.d;z++)for(let x=0;x<b.w;x++)if(b.T[x+b.w*(b.h*z)]){fx+=x+.5;fz+=z+.5;k++;}fx=k?fx/k:b.w/2;fz=k?fz/k:b.d/2;const ox=x0*16+S.o[0]-b.w/2,oz=z0*16+S.o[2]-b.d/2,l=Math.hypot(dx,dz)||1,tree=LEAFY.has(n)||n==='Giant mushroom';
  JUNK.push({m:S.m,tp:1,n,tree,x:ox+fx,y:y0*16,z:oz+fz,pv:[fx,0,fz],dx:dx/l,dz:dz/l,th:.02,om:.7+sp/150,H:b.h,cr:tree?Math.min(b.w,b.d)*.42:n==='Bus stop'?5:4,cy:tree?b.h*.45:b.h*.7,R:EYE3(),pal:JROW,ph:0,t:0,lamp0:n==='Lamp post'?1:0});
  if(tree){snd('tree_crack',{x:ox+fx,z:oz+fz,vol:1});leaves(ox+fx,40,oz+fz,26,n);}else snd('metal_big',{x:ox+fx,z:oz+fz,vol:1});}
function fallStep(q,dt){/* the bulb stutters, then dies */if(q.lamp0){q.pal=q.t>.75||Math.random()<.45?JOFF:JROW;if(q.t<.8&&Math.random()<.5){const u=q.up||[0,1,0];spark(q.x+u[0]*40,q.y+u[1]*40,q.z+u[2]*40);}if(q.t>.8){q.pal=JOFF;q.lamp0=0;}}
  if(q.sl){return;}q.om+=Math.sin(q.th)*(330/(q.H*.62))*dt;let th=q.th+q.om*dt,stop=false;const s=Math.sin(th),c=Math.cos(th),ux=q.dx*s,uz=q.dz*s;q.up=[ux,c,uz];
  for(let y=q.H*.3;y<=q.H&&!stop;y+=5){const x=q.x+ux*y,Y=q.y+c*y,z=q.z+uz*y,r=y>q.cy-6?q.cr:2.5;if(Y-r*s*.86<16.5&&q.om>0){stop=true;break;}
    if(y>12&&th>.25){const k=cellAt(x,Y-r*.5,z);if(k>=0&&W[k]&&solidW(x|0,(Y-r*.5)|0,z|0)&&Math.hypot(x-q.x,z-q.z)>12){const n=nameAt(k);if(LIGHT_[n]||FENCE_[n]){smashCell(k,n,[ux*40,uz*40],90);}else{stop=true;}}}}
  if(stop||th>1.56){if(q.om>.5){if(!q.hit){q.hit=1;const nr=Math.hypot(q.x-me.x,q.z-me.z);if(nr<260){cam.kick.v+=50;cam.sh=Math.max(cam.sh||0,.5);}snd(q.tree?'tree_fall':'metal_big',{x:q.x,z:q.z,vol:.9,rate:q.tree?1:.8});for(let k=0;k<4;k++){const y=q.H*(.45+k*.17);dust((q.x+ux*y-8)/16,1,(q.z+uz*y-8)/16,5);if(q.tree)leaves(q.x+ux*y,24,q.z+uz*y,9,q.n);}if(!q.tree&&q.n==='Lamp post'){snd('glass',{x:q.x,z:q.z,vol:.7});glass(q.x+ux*q.H,18,q.z+uz*q.H,12);}}q.om*=-.17;}else{q.sl=1;q.om=0;}}else q.th=th;q.R=tiltR(q.dx,q.dz,q.th);}
/* rows: where its own x, y and z sides point once it leans th towards (dx, dz) */
function tiltR(dx,dz,th){const c=Math.cos(th),s=Math.sin(th),k=1-c,ax=dz,az=-dx,rot=(x,y,z)=>{const d=(ax*x+az*z)*k;return[x*c+(0*z-az*y)*s+ax*d,y*c+(az*x-ax*z)*s,z*c+(ax*y-0*x)*s+az*d];};return[...rot(1,0,0),...rot(0,1,0),...rot(0,0,1)];}
/* driven into again while it is lying there: that is the end of it */
function shatter(q,vx,vz){const k=JUNK.indexOf(q);if(k>=0)JUNK.splice(k,1);const u=q.up||[0,1,0];if(q.tree){snd('tree_fall',{x:q.x,z:q.z,vol:.8,rate:1.2});for(let i=0;i<4;i++){const y=q.H*(.2+i*.22),x=q.x+u[0]*y,z=q.z+u[2]*y;if(i<3)toss(LOGV,x,22,z,vx*.5+(Math.random()-.5)*70,70+Math.random()*70,vz*.5+(Math.random()-.5)*70,{mat:'wood'});leaves(x,24,z,16,q.n);}}
  else{snd('metal_hit',{x:q.x,z:q.z});const b=VMOD[q.m];toss(q.m,q.x+u[0]*b.h/2,24,q.z+u[2]*b.h/2,vx*.8,60,vz*.8,{pal:JOFF,mat:'metal',R:q.R.slice(),wx:0,wz:0,wy:(Math.random()-.5)*6});}}

/* ---------- little sprays ---------- */
const LEAFC={'Blossom tree':[[245,143,181],[255,190,214],[226,104,150]],'Autumn tree':[[226,120,48],[242,165,46],[190,80,40]],Pine:[[47,125,60],[61,148,80],[42,115,64]]},GREENS=[[84,180,85],[63,154,69],[134,212,122]];
const blk=()=>parts.length>330;
function leaves(x,y,z,n,k){const C=LEAFC[k]||GREENS;for(let i=0;i<n&&!blk();i++)parts.push({x:x+(Math.random()-.5)*26,y:y+(Math.random()-.5)*20,z:z+(Math.random()-.5)*26,vx:(Math.random()-.5)*90,vy:10+Math.random()*70,vz:(Math.random()-.5)*90,g:70,drag:2.4,b:1,wob:4+Math.random()*3,ph:Math.random()*9,wa:60,l:1+Math.random()*1.3,f:.4,c:C[i%C.length],s:Math.random()<.4?2:1,bias:14});}
function chips(x,y,z,n,C,vx,vz){for(let i=0;i<n&&!blk();i++)parts.push({x:x+(Math.random()-.5)*10,y:y+Math.random()*10,z:z+(Math.random()-.5)*10,vx:(vx||0)*.5+(Math.random()-.5)*110,vy:30+Math.random()*100,vz:(vz||0)*.5+(Math.random()-.5)*110,g:340,b:1,l:.7+Math.random()*.7,f:.25,c:C[i%C.length],s:Math.random()<.35?2:1,bias:14});}
const glass=(x,y,z,n)=>chips(x,y,z,n,[[214,240,250],[159,207,220],[255,255,255]]);
function spark(x,y,z){for(let i=0;i<3&&!blk();i++)parts.push({x,y,z,vx:(Math.random()-.5)*120,vy:Math.random()*80,vz:(Math.random()-.5)*120,g:240,l:.2+Math.random()*.3,f:.1,c:[[255,240,170],[255,190,90]][i&1],s:1,em:1,bias:30});}
const MATC={wood:[[241,238,230],[219,160,94],[179,176,192]],metal:[[74,74,88],[120,124,140],[51,51,63]],stone:[[185,179,168],[141,135,125],[207,201,190]],leaf:GREENS,glass:[[214,240,250],[159,207,220]],earth:[[154,106,62],[134,88,47]]};

/* ---------- taking things out of the world, and putting them back ---------- */
const BROKE=[],CUTS=[];
/* the whole thing this cell belongs to goes. The picture is put right once, at the end of the step */
function take(i){const o=OBJ[i],out=[];if(o){for(let k=0;k<W.length;k++)if(OBJ[k]===o)out.push(k);}else out.push(i);const old=out.map(k=>[k,W[k],OBJ[k],COV.get(k)]);for(const k of out){W[k]=0;OBJ[k]=0;COV.delete(k);}CUTS.push(...old);const p=xyz(i);BROKE.push({old,t:0,x:p[0]*16+8,z:p[2]*16+8});return old;}
function boxOf(cells){const b=[1e9,1e9,1e9,-1e9,-1e9,-1e9,0];for(const c of cells){const p=xyz(c[0]),m=M[c[1]];b[0]=Math.min(b[0],p[0]*16-16);b[1]=Math.min(b[1],p[1]*16);b[2]=Math.min(b[2],p[2]*16-16);b[3]=Math.max(b[3],p[0]*16+32);b[4]=Math.max(b[4],p[1]*16+16);b[5]=Math.max(b[5],p[2]*16+32);if(m)for(const l of m.lights||[m.light,m.light2])if(l)b[6]=Math.max(b[6],l[3]);}return b;}
function flush(){if(!CUTS.length)return;const c=CUTS.splice(0);V3.patch(boxOf(c),()=>refresh(c.map(q=>q[0]),1));}
const nobody=(x,z,r)=>{for(const p of BODY)if(!p.off&&Math.hypot(p.x-x,p.z-z)<r)return false;for(const v of VEH)if(!v.ghost&&inVeh(v,x,z,r-4))return false;return true;};
const seen=(x,z,m=30)=>{const p=proj(x,24,z);return p[0]>camX-m&&p[0]<camX+VW+m&&p[1]>camY-m&&p[1]<camY+VH+m+40;};
function putBack(b){if(b.scar!==undefined){DMG.delete(b.scar);CUTS.push([b.scar,W[b.scar]]);return true;}for(const[i,id,o,c]of b.old)if(!W[i]){W[i]=id;OBJ[i]=o;if(c)COV.set(i,c);CUTS.push([i,id]);}return true;}
/* mend: all of it (all=1: right now, before the place is saved or built on), or whatever has been out of sight a good while */
function mend(dt,all){let n=0;for(let k=BROKE.length-1;k>=0;k--){const b=BROKE[k];b.t=seen(b.x,b.z)?Math.min(b.t,28):b.t+dt;if(all||b.t>42&&n<2&&(b.scar!==undefined||nobody(b.x,b.z,20))){putBack(b);BROKE.splice(k,1);n++;}}
  for(let k=JUNK.length-1;k>=0;k--){const q=JUNK[k];q.un=seen(q.x,q.z)?0:(q.un||0)+dt;if(all||q.un>14||q.t>150&&q.sl&&!q.tp)JUNK.splice(k,1);}
  for(const v of VEH)if(v.dmg){v.un=v===DRV||seen(v.x,v.z)?0:(v.un||0)+dt;if(v.un>45)fixCar(v);}if(all)flush();}

/* ---------- a wall that took a hit: chips, cracks, broken panes ---------- */
const DMG=new Map(),DARKOF={stone:STM,wood:PLD,glass:IRON2,metal:IRON2,earth:DIRT2,leaf:FO[2]};
{const d0=dress;dress=(n,x,y,z)=>{const r=d0?d0(n,x,y,z):n,L=DMG.size&&DMG.get(ci(x,y,z));if(!L||!r)return r;need(r);const g=M[r],dk=DARKOF[g.mat]||STM;
  return derive('X'+r+'|'+L.map(s=>s.join()).join(';'),r,(X,Y,Z)=>{const i=Y<<8|Z<<4|X,c=g.c[i];if(!c)return 0;const pack=g.n[i]?[c,g.n[i]]:c;
    for(const[a,s,u,v,r_,k]of L){const e=a===0?(s>0?15-X:X):(s>0?15-Z:Z),U=a===0?Z:X,dx=U-u,dy=Y-v,d=Math.hypot(dx,dy)+(hs(U*3+k,Y*5,k)-.5)*3;if(d>r_*2.1||e>5)continue;
      if(PAL[c][3]&F_GL&&g.n[i]!==15){if(d<r_*1.7)return hs(U>>1,Y>>1,k+3)<.62?CAVE:GLH;continue;}
      const cut=d<r_*.42?(r_>7?3:2):d<r_*.75?1:0;if(e<cut)return 0;if(e===cut&&d<r_*.95)return dk;
      if(e<2&&d<r_*2){const an=Math.atan2(dy,dx);for(let q=0;q<5;q++){const A=(q+hs(q,k,9)*.7)*Math.PI*.4,f=Math.abs(wrap(an-A-Math.sin(d*.9+q)*.12));if(f*d<.62)return dk;}}}
    return pack;},{});};}
function scar(i,px,py,pz,nx,nz,sev){const p=xyz(i),a=Math.abs(nx)>Math.abs(nz)?0:2,s=(a===0?nx:nz)>0?1:-1,U=a===0?pz:px,B0=a===0?p[2]:p[0],r=4+sev*6,k=(Math.random()*97)|0;
  for(const y of sev>.75?[p[1],p[1]+1]:[p[1]])for(const d of[-1,0,1]){const x=a===0?p[0]:p[0]+d,z=a===0?p[2]+d:p[2];if(!inG(x,y,z))continue;const c=ci(x,y,z),id=W[c];if(!id||!(M[id].full||M[id].wall!==undefined||M[id].op))continue;const u=Math.round(U-(B0+d)*16),v=Math.round(py-y*16);if(u<-r||u>15+r)continue;
    const L=(DMG.get(c)||[]).slice(-2);L.push([a,s,u,v,+r.toFixed(1),k]);if(!DMG.has(c))BROKE.push({scar:c,t:0,x:x*16+8,z:z*16+8});DMG.set(c,L);CUTS.push([c,id]);if(M[id].op)glass(px,28,pz,10);}}

/* a run of panels is ONE smash and then small cracks as the rest goes, not the whole noise over and over */
let fenceT=0,fenceN=0;function fenceSnd(x,z){const n=performance.now(),d=n-fenceT;if(d>420){fenceT=n;fenceN=n;snd('fence',{x,z});}else if(n-fenceN>85){fenceT=fenceN=n;snd('fence_more',{x,z,vol:.6+Math.random()*.4});}}
/* ---------- a thing got hit. Gives back how much of your speed is left, or 0 if it stands ---------- */
function smashCell(i,n,V_,sp){const p=xyz(i),x=p[0]*16+8,z=p[2]*16+8,id=W[i],mat=M[id].mat||'wood';let vx=V_[0],vz=V_[1];
  if(FENCE_[n]){const k=n==='Iron fence'?2:3;take(i);for(let c=0;c<k;c++){const S=shapeFrom('f'+id+'/'+c+'/'+k,[[0,0,0,id]],[c,k]);if(S)toss(S.m,p[0]*16+S.o[0],p[1]*16+S.o[1]+1,p[2]*16+S.o[2],vx*(.55+Math.random()*.6)+(Math.random()-.5)*70,60+Math.random()*90+sp*.2,vz*(.55+Math.random()*.6)+(Math.random()-.5)*70,{mat:n==='Iron fence'?'metal':'wood'});}
    chips(x,20,z,9,n==='Iron fence'?MATC.metal:MATC.wood,vx,vz);if(n==='Iron fence')snd('metal_hit',{x,z,rate:.92+Math.random()*.18});else fenceSnd(x,z);return n==='Iron fence'?.8:n==='Fence'?.94:.9;}
  if(LEAFY.has(n)||n==='Pumpkin'||n==='Cactus'){take(i);leaves(x,24,z,24,n);snd('bush',{x,z,rate:.9+Math.random()*.2});return .93;}
  /* everything else: off it goes in one piece */
  const old=take(i),C=old.map(q=>[...xyz(q[0]),q[1]]),x0=Math.min(...C.map(c=>c[0])),y0=Math.min(...C.map(c=>c[1])),z0=Math.min(...C.map(c=>c[2])),R=C.map(c=>[c[0]-x0,c[1]-y0,c[2]-z0,c[3]]),S=shapeFrom('o:'+R.map(c=>c.join()).join(';'),R);
  const pot=n==='Flower pot'||n==='Garden gnome';if(pot){chips(x,20,z,18,[[200,104,63],[162,78,46],[84,180,85]],vx,vz);snd('pot',{x,z});return .97;}
  if(S)toss(S.m,x0*16+S.o[0],y0*16+S.o[1]+1,z0*16+S.o[2],vx*(.8+Math.random()*.3),50+sp*.35+Math.random()*30,vz*(.8+Math.random()*.3),{mat,wx:vz*.05,wz:-vx*.05});
  chips(x,20,z,6,MATC[mat]||MATC.wood,vx,vz);snd(mat==='metal'?'metal_hit':mat==='stone'?'stone_hit':'wood_hit',{x,z,rate:.95+Math.random()*.2});return .88;}

/* ---------- the car's own bodywork ---------- */
function dent(v,wx,wz,sev){if(!v.car)return;v.dmg=Math.min(1,(v.dmg||0)+sev*.24);v.un=0;if(!v.own){const b=VMOD[v.m];v.m0=v.m;if(v.sp0)VMOD[v.m=v.sp0].T.set(b.T);else{VMOD.push({...b,T:b.T.slice()});v.sp0=v.m=VMOD.length-1;}v.own=1;}
  const l=locOf(v,wx,wz),m=VMOD[v.m],T_=m.T,side=Math.abs(l[0])/m.hw>Math.abs(l[1])/m.hd,sg=(side?l[0]:l[1])>0?1:-1,N=side?m.w:m.d,cu=(side?l[1]:l[0])+(side?m.d:m.w)/2,cy=6+Math.random()*6,rad=5+sev*8,sd=(Math.random()*99)|0,ix=(p,u,y)=>side?(sg>0?N-1-p:p)+m.w*(y+m.h*u):u+m.w*(y+m.h*(sg>0?N-1-p:p));let lamps=0;
  for(let u=Math.max(0,Math.floor(cu-rad));u<=Math.min((side?m.d:m.w)-1,cu+rad);u++)for(let y=3;y<Math.min(m.h,17);y++){const wz_=side?u:null;if(y<10&&(side?Math.abs(u-10)<6||Math.abs(u-37)<6:u<5||u>20))continue;const d=Math.hypot(u-cu,y-cy)+(hs(u,y,sd)-.5)*3;if(d>rad)continue;
    let p0=0;while(p0<8&&!T_[ix(p0,u,y)])p0++;if(p0>=7)continue;const k=Math.min(6-p0,Math.max(d<rad*.6?1:0,Math.round((1+sev*2.6)*(1-d/rad)+hs(u,y,sd+1)*.7)));
    if(k>0){for(let p=p0+11;p>=p0+k;p--)T_[ix(p,u,y)]=T_[ix(p-k,u,y)];for(let p=p0;p<p0+k;p++)T_[ix(p,u,y)]=0;}
    const s=ix(p0+Math.max(0,k),u,y),f=T_[s]?ACOL[T_[s]][3]:0;if(!T_[s])continue;if(f===3||f===4){if(sev>.25){T_[s]=DEADL;lamps++;}}else if(f===2||f===1){if(hs(u,y,sd+2)<.6)T_[s]=CRK;}else if(f<5&&hs(u>>1,y>>1,sd+4)<.14+sev*.34)T_[s]=hs(u,y,sd+5)<.5?BARE:BARD;}
  if(lamps){glass(wx,24,wz,8);let left=0;for(const c of T_)if(c&&ACOL[c][3]===3)left++;v.blind=left<8;}V3.revol(v.m);}
function fixCar(v){if(v.own){v.m=v.m0;v.own=0;}v.dmg=0;v.un=0;v.blind=false;}

/* ---------- feeling about: what is the car touching? ---------- */
const RIM=(()=>{const P=[];for(let x=-12;x<=12;x+=4)P.push([x,23],[x,-23]);for(let z=-19;z<=19;z+=4.75)P.push([-12,z],[12,z]);return P;})();
/* o: a car or a person. i: a cell of the world. neither: the edge of everything, or water */
function hitAt(v,x,z,a){const q={...v,x,z,a};for(const[ex,ez]of RIM){const p=wldOf(q,ex,ez),X=p[0],Z=p[1];if(X<6||Z<6||X>MX-6||Z>MZ-6)return{x:X,z:Z};for(const h of[3,8,13]){const Y=(v.y+h)|0;if(solidW(X|0,Y,Z|0))return{x:X,y:Y,z:Z,i:cellAt(X,Y,Z)};}for(const o of VEH)if(o!==v&&!o.ghost&&inVeh(o,X,Z,.5))return{x:X,z:Z,o};}
  for(const[ex,ez]of EDGE){const p=wldOf(q,ex,ez),g=groundAt(p[0],p[1],v.y);if(g<=SEA||Math.abs(g-v.y)>7)return{x:p[0],z:p[1],wet:g<=SEA};}
  for(const o of VEH)if(o!==v&&!o.ghost){const m=VMOD[o.m];for(const sx of[-1,1])for(const sz of[-1,1]){const p=wldOf(o,sx*m.hw,sz*m.hd);if(inVeh(q,p[0],p[1],.5))return{x:p[0],z:p[1],o};}}return null;}
carHits=(v,x,z,a)=>{const h=hitAt(v,x,z,a);if(h)return h.o||1;const q={...v,x,z,a};for(const p of BODY)if(!p.off&&!p.fly&&!p.net&&p!==me&&inVeh(q,p.x,p.z,4))return p;return 0;};
/* which way is out of what we hit */
function wayOut(x,z,y){let nx=0,nz=0;for(let k=0;k<16;k++){const a=k*Math.PI/8,c=Math.cos(a),s=Math.sin(a);for(const r of[4,9,15]){const X=x+c*r,Z=z+s*r,out=X<6||Z<6||X>MX-6||Z>MZ-6;if(!out&&!solidW(X|0,(y+6)|0,Z|0)&&groundAt(X,Z,y)>SEA){nx+=c;nz+=s;}}}const l=Math.hypot(nx,nz);return l>.3?[nx/l,nz/l]:null;}
/* the side of a car that was hit, pointing out of it */
function sideOut(o,x,z){const l=locOf(o,x,z),m=VMOD[o.m],fx=Math.abs(l[0])-m.hw,fz=Math.abs(l[1])-m.hd,a=fx>fz?[Math.sign(l[0])||1,0]:[0,Math.sign(l[1])||1],p=wldOf(o,a[0],a[1]);return[p[0]-o.x,p[1]-o.z];}

/* ---------- driving: the race track's own feel ----------
   tv is the way it travels, slip how far the tail has swung out past that, a = tv + slip where the body points. rev builds while you hold the stick and sets the speed.
   Ask for more turn than the tyres give and the tail goes. Hold a slide, leave it cleanly: a boost. Pull the stick straight back: it brakes, then backs up */
const V_TOP=236,V_BASE=52,MARKS=[];let ENGS=null;
const lerp_=(a,b,k)=>a+(b-a)*k;
/* WEIGHT (his ask, 22 Dec 2026: "make the cars look like they have some weight when turning, they feel really fake when turning the car and accelerating").
   Nothing changes at once. The nose takes a moment to come round (yr, how fast it is turning, has to build up and die away), it can never turn on the spot, a corner costs
   speed, and the push builds as well (acc). The body sits on springs: it squats, dives and leans out of a corner, goes a touch too far and settles */
function sway(v,dt,ac,lat){const tp=clamp(ac*.00034,-.085,.07),tr=clamp(lat*.00018+(v.slip||0)*.06,-.11,.11),n=Math.max(1,Math.ceil(dt*90)),h=dt/n;let p=v.pit,q=v.rol,a=v.pq||0,b=v.rq||0;for(let k=0;k<n;k++){a+=((tp-p)*150-a*8)*h;b+=((tr-q)*120-b*7)*h;p+=a*h;q+=b*h;}
  v.pit=clamp(p,-.12,.12);v.rol=clamp(q,-.16,.16);v.pq=a;v.rq=b;if(!ac&&!lat&&!v.slip&&Math.abs(p)+Math.abs(q)<.004&&Math.abs(a)+Math.abs(b)<.04)v.pit=v.rol=v.pq=v.rq=0;}
driveStep=(dt,jx,jz)=>{const v=DRV,l=Math.min(1,Math.hypot(jx,jz)),road=roadAt(v.x,v.z),steer=l>.15;if(v.tv===undefined){v.tv=v.a;v.slip=v.rev=v.kx=v.kz=v.dT=v.boost=0;}v.yr=v.yr||0;v.acc=v.acc||0;
  let d=0,gas=false,brake=false;if(steer){d=wrap(along(Math.atan2(jx,jz))-v.tv);if(v.bk?Math.abs(d)>1.45:Math.abs(d)>2.7){if(v.rev>.05&&!v.bk)brake=true;else{v.bk=1;d=wrap(d+Math.PI);}}else{v.bk=0;gas=true;}}
  const cap=(l>.9?1:l)*(1-.2*(v.dmg||0));if(gas)v.rev=v.rev>cap?Math.max(cap,v.rev-dt*.9):Math.min(cap,v.rev+dt/1.7*(road?1:.55));else v.rev=Math.max(0,v.rev-dt*(brake?2.6:v.bk?4:.62));if(!road&&v.rev>.36)v.rev=Math.max(.36,v.rev-dt*2.4);
  const asp=Math.abs(v.sp),fast=clamp(asp/V_TOP,0,1);
  /* the wheel: what you ask for, no tighter than the car can go round, and it takes the nose a moment to get there */
  let ask=0;if(steer&&!brake){const lim=v.bk?Math.min(2.1,asp/18):Math.min(asp/21,lerp_(5.2,2.7,fast))*(v.drift?1.3:1)*(road?1:.8);ask=clamp(d*7,-lim,lim);}
  const J=lerp_(34,16,fast)*dt;v.yr+=clamp(ask-v.yr,-J,J);const turn=v.yr*dt;v.tv=wrap(v.tv+turn);
  if(!v.bk){v.slip+=turn*.2*clamp(asp/120,0,1);const over=Math.abs(d)-.5;if(steer&&!brake&&over>0&&v.rev>.45)v.slip=clamp(v.slip+Math.sign(d)*Math.min(1.2,over)*dt*3.6*v.rev*(road?1:1.5),-.8,.8);}
  v.slip*=Math.exp(-dt*2.3);
  const was=v.drift;v.drift=steer&&!v.bk&&Math.abs(v.slip)>.34&&v.rev>.5;if(v.drift)v.dT+=dt;else if(v.dT){if(v.dT>.28&&road&&performance.now()-(v.hitT||0)>1200){v.boost=Math.min(1.9,.7+v.dT*.7);snd('boost',{vol:.8});cam.sh=Math.max(cam.sh||0,.25);}v.dT=0;}if(v.boost>0)v.boost-=dt;
  const want=(v.bk&&steer?-54*l:(v.rev<.08?v.rev/.08*V_BASE:V_BASE+(V_TOP-V_BASE)*(v.rev-.08)/.92)*(v.boost>0?1.2:1))*(1-.2*clamp(Math.abs(v.yr)/2.7,0,1)*fast),osp=v.sp;
  /* the push: strong from low down, less and less near the top, and it builds rather than switches on */
  const push=v.bk?170:lerp_(250,105,fast)*(road?1:.75)*(v.boost>0?2.2:1),hold=brake?470:v.bk?190:150,to=clamp((want-v.sp)*6,-hold,push);v.acc+=(to-v.acc)*Math.min(1,dt*(brake?16:8));v.sp+=v.acc*dt;if(!steer&&!want&&Math.abs(v.sp)<5){v.sp=0;v.acc=0;}v.brake=brake||(v.bk&&osp>6);
  const kd=Math.exp(-dt*6);v.kx*=kd;v.kz*=kd;const n=Math.max(1,Math.ceil(Math.hypot(v.sp,v.kx,v.kz)*dt/4)),h=dt/n;for(let k=0;k<n;k++)driveBit(v,h);flush();
  /* leaning, wheels, riding the bumps */
  sway(v,dt,v.sp||v.acc?v.acc:0,v.yr*v.sp);v.ph+=v.sp*dt/5;
  let y=0;for(const[a,b]of[[-9,-14],[9,-14],[-9,14],[9,14]]){const p=wldOf(v,a,b);y+=Math.min(24,groundAt(p[0],p[1],v.y));}v.y+=(y/4-v.y)*Math.min(1,dt*16);if(!road&&asp>20)v.y+=Math.sin(v.ph*2)*.05;
  me.x=v.x;me.z=v.z;me.y=16;me.hx=Math.sin(v.a);me.hz=Math.cos(v.a);const q=toView(v.x+Math.sin(v.tv)*v.sp,v.z+Math.cos(v.tv)*v.sp),q0=toView(v.x,v.z);me.vx=q[0]-q0[0];me.vz=q[1]-q0[1];
  driveFx(v,dt,{road,gas,brake,asp});carEngine(v,gas&&!brake,dt);cam.mode='follow';};
/* one small move. It turns about its front wheels, so only the tail steps out */
const PIV=15;
function driveBit(v,dt){const tv=v.tv,na=v.bk?tv:wrap(tv+v.slip),px=v.x+Math.sin(v.a)*PIV,pz=v.z+Math.cos(v.a)*PIV;let vx=Math.sin(tv)*v.sp+v.kx,vz=Math.cos(tv)*v.sp+v.kz;
  const nx=px+vx*dt-Math.sin(na)*PIV,nz=pz+vz*dt-Math.cos(na)*PIV;
  for(let t=0;t<7;t++){const h=hitAt(v,nx,nz,na);if(!h){v.x=nx;v.z=nz;v.a=na;return under(v,vx,vz);}
    const sp=Math.hypot(vx,vz);if(h.i>=0){const n=nameAt(h.i),need_=LIGHT_[n]||FENCE_[n];if(SOFT_.has(n)){take(h.i);continue;}
      if(need_&&sp>need_){const k=smashCell(h.i,n,[vx,vz],sp);v.sp*=k;v.rev*=k;bump(v,h,sp*(FENCE_[n]?.32:.22),n);continue;}
      if(POST_[n]&&sp>POST_[n]*(sturdy(n,h.i)?1.75:1)){topple(h.i,n,vx,vz,sp);const k=n==='Lamp post'||n==='Bus stop'?.66:.42;v.sp*=k;v.rev*=k;bump(v,h,sp*.75,n);continue;}}
    /* already inside something: ease out rather than get stuck */
    if(hitAt(v,v.x,v.z,v.a)){const o=h.o?sideOut(h.o,h.x,h.z):wayOut(v.x,v.z,v.y)||[-Math.sin(v.a),-Math.cos(v.a)];v.x+=o[0]*70*dt;v.z+=o[1]*70*dt;v.sp*=.9;return;}
    if(h.o)return carBump(v,h,vx,vz);
    /* it stands. Off it you go */
    const o=wayOut(h.x,h.z,v.y)||[-vx/(sp||1),-vz/(sp||1)],dot=vx*o[0]+vz*o[1];if(dot<-1){const hard=Math.min(1,-dot/190),rx=vx-1.45*dot*o[0],rz=vz-1.45*dot*o[1];
        if(hard<.2){/* a scrape along it */v.kx+=o[0]*26;v.kz+=o[1]*26;const s=v.sp<0?-1:1,ta=Math.atan2(rx*s,rz*s);v.tv+=clamp(wrap(ta-v.tv),-.12,.12);v.sp*=.985;if(sp>40&&Math.random()<.3)spark(h.x,20,h.z);}
        else{const s=v.sp<0?-1:1;if(-dot<sp*.86)v.tv=Math.atan2(rx*s,rz*s);v.rev*=1-.75*hard;v.sp*=(-dot>=sp*.86?-.18:1-.6*hard);v.kx=o[0]*(46+105*hard);v.kz=o[1]*(46+105*hard);v.slip*=.4;v.boost=0;v.bk=0;crashInto(v,h,o,hard,sp);}}
    else{v.x+=o[0]*30*dt;v.z+=o[1]*30*dt;}
    /* whatever is left of the move, if there is room for it */
    const ax=v.x+v.kx*dt,az=v.z+v.kz*dt;if(!hitAt(v,ax,az,v.a)){v.x=ax;v.z=az;}return;}}
function bump(v,h,sp,n){const sev=clamp((sp-14)/150,0,1);v.pq=(v.pq||0)-.25-sev*.9;v.acc=0;if(sp>18)dent(v,h.x,h.z,sev);v.hitT=performance.now();cam.sh=Math.max(cam.sh||0,.16+sev*.6);cam.kick.v+=10+sev*40;buzz(8+sev*18);}
/* a knock goes through the springs too: the end that was hit goes down, and it rocks */
function jolt(v,h,hard){const l=locOf(v,h.x,h.z),m=VMOD[v.m];v.pq=(v.pq||0)-clamp(l[1]/m.hd,-1,1)*1.7*hard;v.rq=(v.rq||0)-clamp(l[0]/m.hw,-1,1)*.9*hard;v.acc=0;v.yr=(v.yr||0)*.3;}
function crashInto(v,h,o,hard,sp){const t=performance.now();if(t-(v.crT||0)<160)return;v.crT=v.hitT=t;jolt(v,h,hard);const sev=clamp((hard-.14)/.7,0,1);cam.sh=Math.max(cam.sh||0,.3+.6*hard);cam.kick.v+=30+60*hard;buzz(10+hard*30);dent(v,h.x,h.z,.18+sev*.82);
  if(h.wet){snd('splash',{});chips(h.x,14,h.z,22,[[98,208,214],[238,250,255]]);return;}snd('crash',{vol:.35+.65*hard,rate:1.12-.2*hard});chips(h.x,20,h.z,6+hard*12,[[154,160,172],[92,96,112],[223,238,246]]);
  if(h.i>=0){const n=nameAt(h.i),id=W[h.i],m=M[id];if(LEAFY.has(n)){snd('bush',{vol:.7,rate:.8});leaves(h.x,52,h.z,10+hard*26,n);return;}const mat=m.mat||'stone';chips(h.x,22,h.z,8+hard*14,m.mat==='wood'?MATC.wood:MATC[mat]||MATC.stone);
    if(hard>.24&&h.y>=16){snd(mat==='wood'?'wood_big':'stone_hit',{vol:.4+hard*.5});scar(h.i,h.x,h.y+2,h.z,o[0],o[1],clamp((hard-.2)*1.2,.05,1));}}}
/* into another car: both feel it, and one that is parked gets shoved along */
function carBump(v,h,vx,vz){const o=h.o,n=sideOut(o,h.x,h.z),ox=o===BUS?-Math.abs(o.sp):o.kx||0,oz=o===BUS?0:o.kz||0,ax=o.lane?Math.sin(o.a)*o.sp:0,az=o.lane?Math.cos(o.a)*o.sp:0,rel=-((vx-ox-ax)*n[0]+(vz-oz-az)*n[1]);
  if(rel>4){const hard=Math.min(1,rel/190),big=o===BUS;if(!big){o.kx=(o.kx||0)-n[0]*rel*.72;o.kz=(o.kz||0)-n[1]*rel*.72;const rx=h.x-o.x,rz=h.z-o.z;o.av=clamp((o.av||0)+(rx*n[1]-rz*n[0])*rel*.0011*-1,-4,4);o.shove=1;}
    v.kx+=n[0]*rel*(big?.7:.34);v.kz+=n[1]*rel*(big?.7:.34);v.rev*=1-(big?.8:.5)*hard;v.sp*=1-(big?.9:.5)*Math.min(1,hard+.15);v.slip*=.6;v.boost=0;
    if(rel>26&&performance.now()-(v.crT||0)>200){v.crT=v.hitT=performance.now();const sev=clamp((hard-.1)/.8,0,1);snd('crash',{vol:.3+.6*hard,rate:1.05-.15*hard});jolt(v,h,hard);if(!big)jolt(o,h,hard);cam.sh=Math.max(cam.sh||0,.25+.6*hard);cam.kick.v+=50*hard;buzz(10+hard*25);dent(v,h.x,h.z,.15+sev*.8);dent(o,h.x,h.z,.15+sev*.8);chips(h.x,22,h.z,6+hard*12,[[154,160,172],[223,238,246]]);if(o.lane||big)setTimeout(()=>honk(big?1:0,o),260);}}
  const x=v.x+n[0]*1.2+v.kx*.016,z=v.z+n[1]*1.2+v.kz*.016;if(!hitAt(v,x,z,v.a)||rel<0){v.x=x;v.z=z;}}
/* what you roll over: flowers, long grass, bits lying about, and people get out of the way or go for a tumble */
function under(v,vx,vz){const sp=Math.hypot(vx,vz);if(sp<6)return;for(const ez of[-20,-10,0,10,20])for(const ex of[-9,0,9]){const p=wldOf(v,ex,ez),i=cellAt(p[0],20,p[1]);if(i>=0&&W[i]&&M[W[i]].pass){const n=nameAt(i);if(SOFT_.has(n)){const q=xyz(i);chips(q[0]*16+8,19,q[2]*16+8,10,[[84,180,85],[245,143,181],[255,217,74],[253,253,245]],vx,vz);take(i);snd('plant',{rate:.9+Math.random()*.3});}}}
  for(const q of JUNK.slice()){if(q.tp){if(q.t<.5)continue;const u=q.up||[0,1,0];for(let y=6;y<q.H;y+=6)if(q.y+u[1]*y<34&&inVeh(v,q.x+u[0]*y,q.z+u[2]*y,2)){shatter(q,vx,vz);v.sp*=.8;v.rev*=.8;bump(v,{x:v.x+Math.sin(v.a)*22,z:v.z+Math.cos(v.a)*22},sp*.25);break;}}
    else if(q.t>.25&&q.y<34&&inVeh(v,q.x,q.z,Math.min(5,q.rad*.5))){if(sp>30&&(q.kt||0)<q.t){q.kt=q.t+.3;q.sl=0;q.still=0;const l=locOf(v,q.x,q.z)[0]>0?1:-1,c=Math.cos(v.a),s=Math.sin(v.a);q.vx=vx*.9+c*l*sp*.35;q.vz=vz*.9-s*l*sp*.35;q.vy=40+sp*.4;q.wx=(Math.random()-.5)*16;q.wz=(Math.random()-.5)*16;tapSnd('tap_'+(q.mat||'wood'),{vol:.5});}}}
  for(const p of BODY)if(!p.off&&!p.fly&&!p.net&&p!==me&&inVeh(v,p.x,p.z,3.5)){const l=locOf(v,p.x,p.z)[0]>0?1:-1,c=Math.cos(v.a),s=Math.sin(v.a);if(sp<62){const x=p.x+c*l*3,z=p.z-s*l*3;if(standOk(x,z)){p.x=x;p.z=z;}else{v.sp*=.5;v.rev*=.5;}if(p.way)p.way.length=0;}else{p.fly={t:0,vx:vx*.75+c*l*50,vz:vz*.75-s*l*50,vy:95+sp*.35};p.way=[];p.walk=0;v.sp*=.9;v.rev*=.9;snd('body',{x:p.x,z:p.z});buzz(20);cam.sh=Math.max(cam.sh||0,.3);}}}
/* knocked flying: up, over, down, a moment on the grass, then up again and off */
function flyStep(p,dt){const f=p.fly;f.t+=dt;if(!f.down){f.vy-=390*dt;let x=p.x+f.vx*dt,z=p.z+f.vz*dt;const g=groundAt(x,z,18);if(x<20||z<20||x>MX-20||z>MZ-20||solidW(x|0,24,z|0)||g<=SEA||g>26){f.vx*=-.3;f.vz*=-.3;x=p.x;z=p.z;}p.x=x;p.z=z;p.y+=f.vy*dt;p.fr='lie';if(p.y<=16&&f.vy<0){p.y=16;if(f.vy<-90){f.vy*=-.3;f.vx*=.5;f.vz*=.5;snd('body',{x:p.x,z:p.z,vol:.5});dust((p.x-8)/16,1,(p.z-8)/16,6);}else{f.down=f.t;f.vy=0;}}}
  else{const k=Math.exp(-dt*8);p.x+=f.vx*dt*.5;p.z+=f.vz*dt*.5;f.vx*=k;f.vz*=k;if(f.t-f.down>1.5){p.fr=null;p.fly=null;p.x=Math.round(p.x);p.z=Math.round(p.z);p.y=groundAt(p.x,p.z,18);p.sore=3;}}}
/* cars nobody is driving slide to a stop after a shove */
function slideStep(v,dt){if((!v.lane||v.shove||v.dizzy>0)&&(v.pit||v.rol||v.pq||v.rq))sway(v,dt,0,0);if(!v.shove)return;v.kx=v.kx||0;v.kz=v.kz||0;v.av=v.av||0;const s=Math.hypot(v.kx,v.kz);if(s<3&&Math.abs(v.av)<.05){v.shove=0;v.kx=v.kz=v.av=0;v.tv=undefined;return;}const na=v.a+v.av*dt,nx=v.x+v.kx*dt,nz=v.z+v.kz*dt;let h=hitAt(v,nx,nz,na);
  if(h&&h.i>=0){const n=nameAt(h.i),q=LIGHT_[n]||FENCE_[n];if(SOFT_.has(n)){take(h.i);h=null;}else if(q&&s>q){smashCell(h.i,n,[v.kx,v.kz],s);v.kx*=.85;v.kz*=.85;h=null;}flush();}
  if(!h){v.x=nx;v.z=nz;v.a=na;if(s>40&&roadAt(v.x,v.z))tracks(v);}else{if(s>50){snd('crash',{x:v.x,z:v.z,vol:.4});dent(v,h.x,h.z,Math.min(.6,s/260));if(h.o&&h.o.car&&h.o!==DRV){h.o.kx=(h.o.kx||0)+v.kx*.5;h.o.kz=(h.o.kz||0)+v.kz*.5;h.o.shove=1;}}v.kx*=-.3;v.kz*=-.3;v.av*=-.3;if(hitAt(v,v.x,v.z,v.a)){const o=h.o?sideOut(h.o,v.x,v.z):wayOut(v.x,v.z,v.y);if(o){v.x+=o[0]*40*dt;v.z+=o[1]*40*dt;}}}
  const f=Math.max(0,s-210*dt)/(s||1);v.kx*=f;v.kz*=f;v.av*=Math.exp(-dt*3);}

/* ---------- rubber on the road, smoke, turf, flames ---------- */
function tracks(v){for(const s of[-9,9]){const p=wldOf(v,s,-14),k=s<0?'mL':'mR',o=v[k],t=performance.now();if(o&&t-o[2]<90){const l=Math.hypot(p[0]-o[0],p[1]-o[1]),n=Math.min(12,Math.ceil(l/1.8));for(let i=1;i<=n;i++)MARKS.push([o[0]+(p[0]-o[0])*i/n,o[1]+(p[1]-o[1])*i/n,t]);}v[k]=[p[0],p[1],t];}if(MARKS.length>1200)MARKS.splice(0,MARKS.length-1200);}
function driveFx(v,dt,o){const c=Math.sin(v.a),s=Math.cos(v.a),{road,gas,brake,asp}=o,R=()=>Math.random()-.5,back=(x,z)=>wldOf(v,x,z);
  if((v.drift||brake&&asp>30)&&road&&asp>50){tracks(v);for(let k=0;k<2;k++)if(Math.random()<dt*46&&!blk()){const p=back(k?-8:8,-15);parts.push({x:p[0]+R()*5,y:v.y+2,z:p[1]+R()*5,vx:R()*18-c*12,vy:10+Math.random()*10,vz:R()*18-s*12,drag:1.8,l:.75+Math.random()*.4,L:1.1,f:.6,c:[232,232,240],s:2,grow:3.4,soft:1,mix:.62,bias:18});}}
  if(!road&&asp>46)for(let k=0;k<2;k++)if(Math.random()<dt*50&&!blk()){const p=back(k?-8:8,-17);parts.push({x:p[0],y:v.y+1,z:p[1],vx:-c*asp*.35+R()*60,vy:30+Math.random()*55,vz:-s*asp*.35+R()*60,g:230,drag:1,b:1,l:.45+Math.random()*.4,f:.2,c:Math.random()<.55?[96,176,70]:[154,106,62],s:Math.random()<.4?2:1,bias:12});}
  if(v.boost>0)for(let k=0;k<2;k++)if(!blk()){const p=back(k?-6:6,-24);parts.push({x:p[0],y:v.y+5,z:p[1],vx:-c*90+R()*20,vy:R()*14,vz:-s*90+R()*20,l:.12+Math.random()*.14,f:.08,c:[[255,178,74],[255,233,168],[255,120,60]][Math.random()*3|0],s:2,em:1,bias:14});}
  if(gas&&asp<90&&(v.pf=(v.pf||0)-dt)<0){v.pf=.11;const p=back(-7,-23);parts.push({x:p[0],y:v.y+4,z:p[1],vx:-c*10,vy:8,vz:-s*10,drag:2,l:.7,L:.7,f:.5,c:[226,226,234],s:1,grow:1.8,soft:1,mix:.5,bias:20});}}
/* a knocked-about engine smokes, and worse the worse it is */
function smokeStep(v,dt){if(!(v.dmg>.42)||v.ghost||!seen(v.x,v.z))return;if(Math.random()<dt*(6+v.dmg*16)&&!blk()){const p=wldOf(v,(Math.random()-.5)*12,16),b=v.dmg>.78;parts.push({x:p[0],y:v.y+15,z:p[1],vx:WIND[0]+(Math.random()-.5)*8,vy:20+Math.random()*10,vz:WIND[2]+(Math.random()-.5)*8,drag:.4,l:1.5,L:1.5,f:.9,c:b?[92,88,104]:[216,216,226],s:2,grow:3,soft:1,mix:.7,bias:20});}}
/* THE ENGINE is the race track's: four gears, each lower than the last, a gear lasts 3.4 seconds, no gap when it changes, and it comes down them one at a time. No tyre screech, ever (his call) */
function carEngine(v,gas,dt){if(!AC)return;try{if(!ENGS)ENGS={...motor(),p:0};const E=ENGS,top=1.2+2.8*clamp(Math.abs(v.sp)/V_TOP,0,1);E.p=clamp(E.p+(E.p>top?-dt*1.25:gas?dt/3.4:-dt*.8),0,4);const G=Math.min(3,Math.floor(E.p)),k=E.p>=4?1:E.p-G,b=v.boost>0,ro=v.dmg>.5?Math.random()*7*v.dmg:0,hz=([78,70,62,56][G]+k*[82,66,54,44][G])*(b?1.12:1)+Math.sin(performance.now()*.045)*(3-k*2)-ro,n=AC.currentTime;
  /* while the starter turns over, the motor itself comes up behind it */
  if(v.quiet>0)v.quiet-=dt;setMotor(E,hz,(gas?.05+k*.045+G*.004:.028+k*.012)*1.25*(v.quiet>0?.25:1),300+k*900+G*80+(b?500:0));}catch(e){}}

/* ---------- every frame ---------- */
let mendT=0;
function wreckStep(dt){airStep(dt);for(const q of JUNK.slice())junkStep(q,dt);for(const v of VEH)if(v.car){if(v!==DRV)slideStep(v,dt);smokeStep(v,dt);}for(const p of BODY){if(p.fly)flyStep(p,dt);else if(p.sore>0)p.sore-=dt;}if(cam.sh>0)cam.sh=Math.max(0,cam.sh-dt*1.8);if((mendT+=dt)>.5){mend(mendT);mendT=0;}flush();const t=performance.now();while(MARKS.length&&t-MARKS[0][2]>5200)MARKS.shift();}
/* building, or saving: the place is as it was before you drove through it */
{const eb=enterBuild;enterBuild=()=>{mend(0,1);for(const v of VEH)if(v.mine)fixCar(v);eb();};}
Object.defineProperties(window.TEST,Object.getOwnPropertyDescriptors({JUNK,BROKE,DMG,MARKS,mend,hitAt,topple,take,flush,dent,fixCar,smashCell,scar,nameAt}));
