/* MAFIA 2 island builder test: the Midnight Bus Stop in 3D (22 Dec 2026), ?town=stop. After his own picture of it (assets/next/stop.png), without the snow; mafia2-art/town3d/make_stop.py makes the ground, the shelter, the lamp and his bus.
   It is always midnight here, so the bus is always in, doors open. The ghosts are the game's own (assets/next/ghosts.png). Nothing here pays or costs anything */

/* ---------- the night woods (place-grave.js has the same part) ----------
   Black pines, bare old trees like his two, dead bushes and stiff grass, all plain dull green: no frost, no snow */
let NW_=null;function nwMake(){const cl=(...h)=>h.map(q=>{const i=PAL2.findIndex((c,k)=>k<256&&k>5&&!c[3]&&(c[0]<<16|c[1]<<8|c[2])===q);return[i<0?2:i,15];});view.style.zIndex=0;const PD_=cl(0x2a4638,0x365641,0x1b3029,0x4a6c50),PF_=cl(0x30503c,0x41644a,0x1f382c,0x567a56),BK_=cl(0x4a3a3c,0x5e4a48,0x2e2428,0x7c645c),DB=cl(0x5a4a40,0x6e5a48,0x3a2e2c,0x7e6a54),GR=cl(0x4a624a,0x5a7454,0x35483a,0x6c8660);
  const pine=(w,h,th,R,sd,C)=>bigModel(w,h,w,put=>{const m=w/2-.5;for(let y=0;y<h-8;y++){const r=y<4?3.4-y*.3:y<th+6?2.2:1.2;for(let a=-4;a<=4;a++)for(let b=-4;b<=4;b++)if(a*a+b*b<=r*r)put(m+a,y,m+b,BK_[a<0?1:b>0?0:2]);}
    for(let y=th;y<h-1;y++){const tier=(y-th)%12/12,base=R*Math.pow(1-(y-th)/(h-th+2),.86),r=base*(1-tier*.56)+.7,dr=Math.sin((y-th)/12+sd)*1.2;for(let x=0;x<w;x++)for(let z=0;z<w;z++){const dx=x-m-dr,dz=z-m,q=Math.hypot(dx,dz),a=Math.atan2(dz,dx),k=((y-th)/12|0);if(q>r*(1+.2*Math.sin(a*6+k*2.1+sd)+.08*Math.sin(a*13+k)))continue;const n=hs((x>>1)+sd,y>>1,z>>1);put(x,y,z,tier<.16?C[2]:tier>.5&&q>r*.55&&n>.42?C[3]:n>.45?C[1]:C[0]);}}},'leaf');
  /* a bare tree: every branch is a tapering tube that forks. lo: where the first branches leave, sp: how wide it spreads, hole: his hollow one */
  const bare=(w,h,sd,r0,lo,sp,hole)=>bigModel(w,h,w,put=>{let k=0;const R=()=>hs(sd,++k,sd*3+1),m=w/2-.5,dot=(x,y,z,r)=>{const q=Math.ceil(r);for(let a=-q;a<=q;a++)for(let b=-q;b<=q;b++)for(let c=-q;c<=q;c++)if(a*a+b*b+c*c<=r*r+.3){const l=(-a*.7+b*.5+c*.35)/(r+.3),n=hs(Math.round(x+a)+sd,Math.round(y+b)>>2,Math.round(z+c));put(x+a,Math.max(0,y+b),z+c,BK_[l>.62?3:l>.1||n>.8?1:l<-.45||n<.12?2:0]);}};
    const grow=(x,y,z,dx,dy,dz,r,L,d)=>{const n=L*1.3|0;for(let i=0;i<n;i++){const t=i/n;dx+=(R()-.5)*.16;dz+=(R()-.5)*.16;dy+=(d?.03:0)+(R()-.5)*.1;const l=Math.hypot(dx,dy,dz);x+=dx/l*.78;y+=dy/l*.78;z+=dz/l*.78;if(x<2||z<2||x>w-3||z>w-3||y>h-3)return;const q=r*(1-t*.55);dot(x,y,z,Math.max(.35,q));
        if(d<3&&i>n*.3&&i%Math.max(3,(n/(d?3.4:5))|0)===0){const a=R()*6.283,u=.5+R()*.5;grow(x,y,z,dx*.45+Math.cos(a)*sp*(.7+R()*.5),dy*.4+u*.55,dz*.45+Math.sin(a)*sp*(.7+R()*.5),q*.66,L*(.42+R()*.2),d+1);}}
      if(d<3)for(const s of[-1,1]){const a=R()*6.283;grow(x,y,z,dx*.7+Math.cos(a)*s*.6,dy*.8+.2,dz*.7+Math.sin(a)*s*.6,r*.42,L*.42,d+1);}};
    grow(m,0,m,(R()-.5)*.14,1,(R()-.5)*.14,r0,lo,0);for(let i=0;i<6;i++){const a=i*1.05+R()*.6;for(let t=0;t<1;t+=.08)dot(m+Math.cos(a)*(r0*.6+t*r0*2),r0*.8*(1-t)*(1-t),m+Math.sin(a)*(r0*.6+t*r0*2),r0*.5*(1-t*.75));}
    if(hole)for(let a=-2;a<=2;a++)for(let b=-3;b<=3;b++)if(a*a*1.4+b*b<9)for(let c=0;c<4;c++)put(m+a,h*.24+b,m+r0-c+1,BK_[2]);},'wood');
  const B1=bare(48,80,3,3.6,58,.95),B2=bare(64,64,8,5.4,34,1.25,1),B3=bare(48,96,14,3.4,66,.8),B4=bare(32,64,21,2.4,44,.8),B5=bare(64,80,29,4.6,48,1.15);
  const P1=pine(48,112,16,20,1,PD_),P2=pine(48,96,12,19,4,PF_),P3=pine(32,80,10,14,9,PD_),P4=pine(32,64,8,13.5,13,PF_),P5=pine(32,96,16,13.5,17,PD_);
  /* low things: stiff grass, a dead bush, a green one, a broken bough */
  const tuft=(s,C,n,h)=>model((()=>{const K=[];for(let i=0;i<n;i++)K.push([2+hs(i,s,1)*12,2+hs(i,s,2)*12,h*(.5+hs(i,s,3)*.6),(hs(i,s,4)-.5)*.5,(hs(i,s,5)-.5)*.5]);return(x,y,z)=>{for(const q of K)if(y<q[2]&&Math.abs(x-q[0]-q[3]*y)<.6&&Math.abs(z-q[1]-q[4]*y)<.6)return y>q[2]-2?C[3]:y>q[2]*.45?C[1]:C[2];return 0;};})(),{mat:'leaf',pass:1});
  const T1=[tuft(1,GR,13,7),tuft(2,GR,9,5),tuft(3,DB,11,9),tuft(4,GR,15,9),tuft(5,DB,7,6)];
  const twig=s=>bigModel(16,16,16,put=>{for(let i=0;i<9;i++){const a=i*.7+hs(i,s,6),u=.35+hs(i,s,7)*.5,L=7+hs(i,s,8)*6;for(let t=0;t<L;t+=.6){const x=7.5+Math.cos(a)*t*u,z=7.5+Math.sin(a)*t*u;put(x,t*.95,z,DB[t>L-2?3:t>3?1:2]);if(t>L*.5&&i%2)put(x+(t-L*.5)*.7,t*.95,z-(t-L*.5)*.4,DB[1]);}}},'leaf').cells[0][3];
  const TW=[twig(1),twig(2),twig(3)],BU=[wildBush(32,32,[[15,8,16,12.5],[18,13,13,9]],PD_,71,0),wildBush(48,32,[[15,8,16,12],[31,7,15,12],[23,12,14,9]],PF_,75,0),wildBush(32,32,[[14,7,15,11.5],[20,8,19,9]],PF_,79,0)];
  const BIG=[[P1,3,3,.7],[P2,3,3,.7],[P3,2,2,.75],[P4,2,2,.6],[P5,2,2,.8],[B1,3,3,.5],[B3,3,3,.45],[B4,2,2,.6],[B5,4,4,.3],[B2,4,4,.2]],LOW=[[BU[0]],[BU[1]],[BU[2]]];
  /* fills a piece of land. q(x,z): how thick, 0 to 1. big(x,z): may a tall tree stand here */
  const wood=(x0,z0,w,d,sd,ok,get,set_,q,big,low)=>{let k=0;const rnd=()=>hs(sd,++k,sd*7+3),IN=(x,z)=>x>=x0&&z>=z0&&x<x0+w&&z<z0+d,fits=(m,cx_,cz)=>m.cells.every(([a,b,c])=>{const x=cx_+a,z=cz+c;return IN(x,z)&&1+b<GY&&ok(x,z)&&!get(x,1+b,z);}),stand=(m,cx_,cz)=>{const o=objN++;for(const[a,b,c,id]of m.cells)set_(cx_+a,1+b,cz+c,need(id),o);},near=[];
    for(let n=0;n<w*d*2;n++){const x=x0+rnd()*w|0,z=z0+rnd()*d|0,t=BIG[rnd()*BIG.length|0];if(rnd()>t[3]*q(x,z)||big&&!big(x,z))continue;if(near.some(p=>Math.abs(p[0]-x)<8&&Math.abs(p[1]-z)<8&&(p[0]===x||p[1]===z)))continue;if(fits(t[0],x,z)){stand(t[0],x,z);near.push([x,z]);}}
    for(let n=0;n<w*d*.3;n++){const x=x0+rnd()*w|0,z=z0+rnd()*d|0,m=LOW[rnd()*LOW.length|0][0];if(rnd()>q(x,z))continue;if(fits(m,x,z))stand(m,x,z);}
    for(let z=z0;z<z0+d;z++)for(let x=x0;x<x0+w;x++){if(!ok(x,z)||get(x,1,z))continue;const h=hs(x,z,88+sd),t=Math.max(low||.2,q(x,z));if(h<.10*t)set_(x,1,z,need(TW[hs(x,z,4)*3|0]),0);else if(h<.62*t)set_(x,1,z,need(T1[hs(x,z,6)*5|0]),0);}};
  /* the land past the edge (view3d.js deals its six squares out for ever) */
  const beyond=F=>{const og=(x,y,z)=>OUTW[x+GX*(z+PZ*y)],os=(x,y,z,id)=>{OUTW[x+GX*(z+PZ*y)]=need(id);},of=(x,z)=>F[GZ+z][x]==='1',full_=(x,z)=>.5+.5*hs(x>>2,z>>2,19);for(let t=0;t<6;t++)wood(t%3*16,(t/3|0)*16,16,16,20+t,of,og,os,full_);wood(48,0,2,32,31,of,og,os,full_);wood(0,32,48,2,32,of,og,os,full_);};
  const inside=(F,sd,okk,q,big,low)=>wood(0,0,GX,GZ,sd,(x,z)=>x>=0&&z>=0&&x<GX&&z<GZ&&F[z][x]==='1'&&!W[ci(x,1,z)]&&okk(x,z),(x,y,z)=>at(x,y,z),(x,y,z,id,o)=>{const i=ci(x,y,z);W[i]=id;OBJ[i]=o;},q,big,low);
  const one=(m,x,z)=>{if(m.cells.some(([a,b,c])=>!inG(x+a,1+b,z+c)||at(x+a,1+b,z+c)))return false;const o=objN++;for(const[a,b,c,id]of m.cells){const i=ci(x+a,1+b,z+c);W[i]=need(id);OBJ[i]=o;}return true;};

  /* ---------- the fog: the game's own (next.js fogTile, fogDraw), three soft banks sliding over each other, thinned out with a checker of pixels ---------- */
  let tile=null;const fogTile_=()=>{if(tile)return tile;const w=512,h=256,c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d'),d=g.createImageData(w,h);let sd=4242;const R=()=>{sd=(sd*16807)%2147483647;return sd/2147483647;},grid=(nx,ny)=>{const a=[];for(let i=0;i<nx*ny;i++)a.push(R());return{a,nx,ny};},OCT=[[grid(3,4),.5],[grid(6,8),.27],[grid(12,16),.15],[grid(24,32),.08]],
      smp=(G,x,y)=>{const fx=x/w*G.nx,fy=y/h*G.ny,x0=Math.floor(fx),y0=Math.floor(fy),u=fx-x0,v=fy-y0,a=u*u*(3-2*u),b=v*v*(3-2*v),q=(X,Y)=>G.a[(Y%G.ny)*G.nx+(X%G.nx)];return(q(x0,y0)*(1-a)+q(x0+1,y0)*a)*(1-b)+(q(x0,y0+1)*(1-a)+q(x0+1,y0+1)*a)*b;},BY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){let v=0;for(const[G,wt]of OCT)v+=smp(G,x,y)*wt;let k=clamp((v-.47)/.25,0,1);k=k*k*(3-2*k);const f=k*5,l=Math.min(5,Math.floor(f)+((f-Math.floor(f))*16>BY[(y&3)*4+(x&3)]+.5?1:0)),i=(y*w+x)*4;d.data[i]=150;d.data[i+1]=176;d.data[i+2]=206;d.data[i+3]=Math.round(l/5*180);}
    g.putImageData(d,0,0);return tile=c;};
  const fc=document.createElement('canvas'),fx=fc.getContext('2d');fc.style.cssText='position:absolute;left:0;top:0;pointer-events:none;z-index:28;image-rendering:pixelated';view.appendChild(fc);
  const fog=(t,k)=>{if(fc.width!==VW||fc.height!==VH){fc.width=VW;fc.height=VH;}fc.style.width=cv.style.width;fc.style.height=cv.style.height;fc.style.transform=cv.style.transform;fc.style.display=ROOM?'none':'';fx.clearRect(0,0,VW,VH);const f=fogTile_(),wr=(v,n)=>((v%n)+n)%n-n;
    for(const[sp,dy,al,par]of[[.0045,0,.6,1],[-.0028,97,.48,1],[.009,171,.36,1.15]]){const ox=wr(Math.round(-camX*par+t*sp),512),oy=wr(Math.round(-camY*par+dy+Math.sin(t*.00023+dy)*6),256);fx.globalAlpha=al*k*(.88+.12*Math.sin(t*.0004+dy));for(let y=oy;y<VH;y+=256)for(let x=ox;x<VW;x+=512)fx.drawImage(f,x,y);}fx.globalAlpha=1;};
  /* low scraps of mist that creep along the ground */
  const mist=(dt,n,x,z,r)=>{if(Math.random()<dt*n&&parts.length<260){const a=Math.random()*6.283,q=Math.sqrt(Math.random())*r,l=5+Math.random()*4;parts.push({x:x+Math.cos(a)*q,y:18+Math.random()*5,z:z+Math.sin(a)*q,vx:5+Math.random()*5,vy:.3,vz:(Math.random()-.5)*2,l,L:l,f:2.4,c:[118,140,176],s:2,grow:3,soft:1,mix:.4,bias:16});}};

  /* ---------- the dead: the game's own ghosts, half there ---------- */
  const cells=(url,rows,cols,then)=>{const im=new Image();im.onload=()=>{const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0);then((r,k)=>{const d=x.getImageData(k*40,r*40,40,40).data;let y1=-1;for(let y=39;y>=0&&y1<0;y--)for(let q=0;q<40;q++)if(d[(y*40+q)*4+3]>127){y1=y;break;}return{w:40,h:y1+1,d:d.slice(0,(y1+1)*160)};});};im.src='assets/next/'+url;};
  const body=(x,z)=>{const p={x,y:16,z,hx:0,hz:1,dir:'front',walk:0,off:true,spr:null,cv:document.createElement('canvas')};p.cv.style.cssText='position:absolute;left:0;top:0;transform-origin:0 0;will-change:transform;pointer-events:none';view.insertBefore(p.cv,pc);p.cx=p.cv.getContext('2d');p.cv.width=40;p.cv.height=41;p.im=p.cx.createImageData(40,41);BODY.push(p);return p;};
  const four=(get,r)=>({front:get(r,0),right:get(r,1),back:get(r,2),left:get(r,3)});
  return{B1,B2,B3,B4,B5,P1,P2,P3,P4,P5,BU,TW,T1,beyond,inside,one,fog,mist,cells,body,four};}

/* ---------- this place ---------- */
const ST_={bus:[397,694],shel:[286,741],lamp:[488,728],puff:0};
HERE_.build=F=>{NW_=nwMake();
  for(const[k,x,z]of[['B2',10,52],['B1',33,49],['B4',38,47],['B4',8,46],['B5',41,33]])NW_.one(NW_[k],x,z);
  NW_.inside(F,61,(x,z)=>!(z>44&&z<50&&x>12&&x<33),(x,z)=>{const n=z<36?(34.5-z-(hs(x>>2,z>>2,9)-.5)*4)/3:Math.max((z-(Math.abs(x-25)<9?57:51)-(hs(x>>2,z>>2,9)-.5)*3)/6,(Math.abs(x-24.5)-15)/5);return clamp(n,0,1);},(x,z)=>z<36||Math.abs(x-24.5)>(z>73?3.4:z>66?4.4:6)&&z>50);
  NW_.beyond(F);me.x=399;me.z=800;me.y=groundAt(399,800,20);me.hx=0;me.hz=-1;reshapeAll();cabinsInit();ST_.li=ci(488>>4,4,728>>4);ST_.on=W[ST_.li];};
/* at the foot of the path you are back at the top of the town, as in the game; the bus takes you to the ride */
WAYS.stop=[['1',()=>Math.abs(me.x-399)<48&&me.z>1012,0,1],['bus',()=>Math.abs(me.x-397)<9&&me.z<694&&me.z>670,0,-1]];
ARRIVE.stop={1:[399,1006,0,-1,60],south:[399,1006,0,-1,60],bus:[397,694,0,1,26],grave:[397,694,0,1,26]};

/* the bad bulb (the game's lampLit): steady, then it stutters, then it dies for a moment */
const stLit=t=>{const p=t/1000%9,n=Math.floor(t/55),r=(v=>v-Math.floor(v))(Math.sin(n*91.7)*43758.5);return p<3?1:p<3.9?r>.45?1:0:p<6.4?1:p<6.75?0:p<7.1?r>.5?1:0:1;};
function stDark(){if(ST_.dk)return ST_.dk;const m=M[ST_.on],id=model(null,{...m,gen:null}),q=M[id];q.c=m.c.slice();q.n=m.n;const g=q.c;let dim=0;for(let i=0;i<4096;i++)if(g[i]){const c=pal2At(m.n[i],g[i]);if(!(c[3]&F_EM)&&!dim&&c[0]>90)dim=g[i];}for(let i=0;i<4096;i++)if(g[i]&&pal2At(m.n[i],g[i])[3]&F_EM)g[i]=dim||g[i];return ST_.dk=id;}
function stLamp(){if(!ST_.all)return;/* its lights are not counted yet: the place is still coming in */const on=stLit(frame.t||0);if(on===ST_.was)return;const first=ST_.was===undefined;ST_.was=on;if(first&&on)return;const c=proj(488,70,728);if(c[0]<camX-140||c[0]>camX+VW+140||c[1]<camY-160||c[1]>camY+VH+160){if(on&&W[ST_.li]===ST_.on)return;}
  V3.patch([480,16,720,496,96,736,112],()=>{W[ST_.li]=on?ST_.on:stDark();TWN.J.lights=ST_.all.filter(l=>on||l[0]!==488);refresh([ST_.li],1);});}

/* the ghosts in the trees: they keep their distance, and are gone when you come near */
const ST_G=[[262,552,0],[500,556,1],[492,836,4],[318,846,2]];
HERE_.folk=()=>{ST_.all=TWN.J.lights.slice();NW_.cells('ghosts.png',10,8,get=>{ST_.gh=ST_G.map(([x,z,r],i)=>{const p=NW_.body(x,z);p.spr=NW_.four(get,r);p.o0=[x,z];p.a=0;p.ph=i*2.1;p.off=true;return p;});});};
function stGhosts(dt){for(const p of ST_.gh||[]){p.ph+=dt*.16;const nx=p.o0[0]+Math.sin(p.ph)*46,nz=p.o0[1]+Math.sin(p.ph*1.7)*14;p.hx=nx-p.x||.01;p.hz=(nz-p.z)*.5;p.x=nx;p.z=nz;p.y=17+Math.round(Math.sin(p.ph*9)*1.5);const d=Math.hypot(me.x-nx,me.z-nz),to=d<64?0:Math.max(0,Math.sin(p.ph*1.3))*.75;p.a+=(to-p.a)*Math.min(1,dt*1.6);p.off=p.a<.03;const o=p.a.toFixed(2);if(o!==p.o){p.o=o;p.cv.style.opacity=o;}p.o=1;p.cv.style.opacity=o;}}

/* IN THE REAL GAME the bus is only in from midnight to one (next.js): w3quest.js says when. While it drives, the game draws it */
ST_.in=1;if(window.HOSTQ){let Q=null;HERE_.game=s=>{if(s.bus===ST_.in)return;ST_.in=s.bus;
    if(!Q){Q=[];for(let y=1;y<5;y++)for(let z=39;z<45;z++)for(let x=16;x<27;x++){const i=ci(x,y,z),m=M[W[i]];if(!m||!m.c||m.c.length!==4096)continue;const c=m.c.slice();let hit=0,left=0;for(let v=0;v<4096;v++)if(c[v]){if((z*16+(v>>4&15)<690||y*16+(v>>8)>23&&x*16+(v&15)>376&&x*16+(v&15)<420)&&(y>1||(v>>8)>1||m.n[v]!==0)){c[v]=0;hit=1;}else left=1;}if(!hit)continue;let id=0;if(left){id=model(null,{mat:'stone'});M[id].c=c;M[id].n=m.n;}Q.push([i,W[i],id]);}
      Q.l=[...new Set([...LIGHTS,...TWN.J.lights,...ST_.all||[]])].filter(l=>l[0]>290&&l[0]<540&&l[2]>655&&l[2]<705&&l[1]<=32).map(l=>[l,l[3]]);}
    for(const[i,a,b]of Q)W[i]=s.bus?a:b;for(const[l,r]of Q.l)l[3]=s.bus?r:1;V3.patch([256,0,540,624,96,704,90],()=>V3.touch(!!s.bus));};}/* (touch(true) when it comes: the view skips over ground it takes for empty) */
HERE_.step=dt=>{stLamp();stGhosts(dt);NW_.fog(frame.t||0,.46);NW_.mist(dt,9,me.x,me.z,190);
  if(ST_.in&&Math.random()<dt*8&&!blk())parts.push({x:290,y:21+Math.random()*3,z:664+(Math.random()-.5)*8,vx:-9-Math.random()*8,vy:4+Math.random()*5,vz:(Math.random()-.5)*4,l:2.2,L:2.2,f:1.1,c:[150,160,172],s:2,grow:3,soft:1,mix:.55,bias:20,drag:.5});};

/* the bench in the shelter */
{const seats=[272,300],sn=seatNear;seatNear=function(){if(!ROOM)for(const x of seats)if(Math.abs(me.x-x)<14&&Math.abs(me.z-744)<18)return{i:ci(x>>4,1,733>>4),x:(x-7.5)/16,y:1,z:(733-7.5)/16,st:{h:9,fx:0,fz:1}};return sn();};
  const sd=sitDown;sitDown=function(s){if(s.st)M[WS[s.i]].seat=s.st;sd(s);};}
/* get on the bus */
ACTS.push(()=>!CUT&&!TRIP&&Math.hypot(me.x-397,me.z-704)<22?{ic:'bus',go:()=>{snd('bus_air',{vol:.5});me.way=[];const a=[me.x,me.z];CUT={t:0,step(dt){this.t+=dt;me.walk=true;const l=Math.hypot(397-me.x,686-me.z);me.hx=(397-me.x)/(l||1);me.hz=(686-me.z)/(l||1);const k=Math.min(l,46*dt);me.x+=me.hx*k;me.z+=me.hz*k;me.y=groundAt(me.x,me.z,24);if(l<2||this.t>3){CUT=null;}}};}}:null);
