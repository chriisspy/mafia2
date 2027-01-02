/* MAFIA 2 island builder test. Part 2 of 3: drawing.
   The whole island is kept as one lit picture at art size. Every frame the bit you can see is copied out, the sea is moved,
   and the things that move (you, a block on its way down, the ghost of the block you are about to place, dust, smoke, sparks)
   are drawn into it pixel by pixel, each tested against how far away the world is at that pixel, so they go behind things properly. */

/* ---------- looking up one tiny cube ---------- */
function vox(x,y,z){if(x<0||y<0||z<0||x>=MX||y>=MY||z>=MZ)return 0;const id=WS[(x>>4)+GX*((z>>4)+GZ*(y>>4))];return id?M[id].c[(y&15)<<8|(z&15)<<4|(x&15)]:0;}
function solidW(x,y,z){if(!W||x<0||y<0||z<0||x>=MX||y>=MY||z>=MZ)return 0;const id=W[(x>>4)+GX*((z>>4)+GZ*(y>>4))];if(!id||M[id].pass)return 0;const c=M[id].c[(y&15)<<8|(z&15)<<4|(x&15)];return c&&y>15&&y<28&&SOFTG&&grassy(x,y,z)?0:c;}
/* SHORT GRASS IS SOFT (Chris, 23 Dec 2026: "walk through the short grass on the island instead of walking on top of it. the player keeps bobbing up and down"). In the places made from pictures the blades are
   cubes like the rest, so each one was a step. A blade: green, up to 8 above the lawn round it, and nothing taller and green beside it (that is a bush, a tree). Each spot is worked out once and remembered */
let SFTV=-1;const SOFTG=TOWN&&!PLC.in,SFT=SOFTG?new Uint8Array(MX*MZ):null;
function grassy(x,y,z){if(SFTV!==V3.ver){SFTV=V3.ver;SFT.fill(0);}const k=z*MX+x;let b=SFT[k];if(!b){b=1;
    const raw=(X,Y,Z)=>{if(X<0||Z<0||X>=MX||Z>=MZ)return null;const id=W[(X>>4)+GX*((Z>>4)+GZ*(Y>>4))];if(!id||M[id].pass)return null;const v=(Y&15)<<8|(Z&15)<<4|(X&15),c=M[id].c[v];return c?inBox(M[id].n[v])?pal2At(M[id].n[v],c):PAL[c]:null;},
      top=(X,Z)=>{for(let Y=31;Y>10;Y--)if(raw(X,Y,Z))return Y+1;return 0;},green=c=>c&&c[1]>c[0]+8&&c[1]>=c[2]*.85,t=top(x,z);
    if(t>16&&t<28&&green(raw(x,t-1,z))|green(raw(x,Math.max(16,t-2),z))){const N={};let g=0,n=0,tall=false;for(let j=-4;j<=4;j++)for(let i=-4;i<=4;i++){const h=top(x+i,z+j);if(h>t+8||h>g+9&&g&&h>t+4)tall=tall||Math.abs(i)<3&&Math.abs(j)<3&&!!green(raw(x+i,h-1,z+j));if(h<14||h>t)continue;N[h]=(N[h]||0)+1;if(N[h]>n||N[h]===n&&h<g){n=N[h];g=h;}}
      if(!tall&&g&&t>g&&t-g<=8&&green(raw(x,g,z)))b=g;}
    SFT[k]=b;}
  return b>1&&y>=b;}
/* does anything stand between a point and a light? walks along the line a cube at a time, jumping across empty blocks */
function occl(x,y,z,dx,dy,dz,steps){const m=Math.max(Math.abs(dx),Math.abs(dy),Math.abs(dz));dx/=m;dy/=m;dz/=m;
  for(let i=0;i<steps;i++){x+=dx;y+=dy;z+=dz;if(y>=MY||y<0||x<0||x>=MX||z<0||z>=MZ)return false;const xi=x|0,yi=y|0,zi=z|0,id=WS[(xi>>4)+GX*((zi>>4)+GZ*(yi>>4))];
    if(!id){let k=99;if(dx>0)k=Math.min(k,(16-(x%16))/dx);else if(dx<0)k=Math.min(k,(x%16)/-dx);if(dy>0)k=Math.min(k,(16-(y%16))/dy);else if(dy<0)k=Math.min(k,(y%16)/-dy);if(dz>0)k=Math.min(k,(16-(z%16))/dz);else if(dz<0)k=Math.min(k,(z%16)/-dz);
      k=Math.floor(k)-1;if(k>0){x+=dx*k;y+=dy*k;z+=dz*k;i+=k;}continue;}
    if(M[id].c[(yi&15)<<8|(zi&15)<<4|(xi&15)])return true;}
  return false;}

/* the same towards the camera, but it never steps over a corner: a wire one cube thick counts too. 0 = nothing near the line, 1 = blocks near it but it gets through, 2 = something is in front */
function rayHit(x,y,z,dx,dy,dz){let t=0,r=0;for(let n=0;n<900;n++){const X=x+dx*t,Y=y+dy*t,Z=z+dz*t;if(Y>=MY||Y<0||X<0||X>=MX||Z<0||Z>=MZ)return r;const xi=X|0,yi=Y|0,zi=Z|0,id=WS[(xi>>4)+GX*((zi>>4)+GZ*(yi>>4))];let m=15;
    if(id){r=1;if(M[id].c[(yi&15)<<8|(zi&15)<<4|(xi&15)])return 2;m=0;}
    let k=1e9;if(dx>0)k=Math.min(k,((xi|m)+1-X)/dx);else if(dx<0)k=Math.min(k,(X-(xi&~m))/-dx);if(dy>0)k=Math.min(k,((yi|m)+1-Y)/dy);else if(dy<0)k=Math.min(k,(Y-(yi&~m))/-dy);if(dz>0)k=Math.min(k,((zi|m)+1-Z)/dz);else if(dz<0)k=Math.min(k,(Z-(zi&~m))/-dz);t+=k+.002;}
  return r;}

/* ---------- step 1: what is at each pixel (colour, which way it faces, where it is in the world) ---------- */
/* only a phone that cannot draw in 3D needs this picture of the whole place: flatRoom() makes the room for it then (it was 66 MB in Parkville that nobody looked at, 29 Dec 2026) */
let gC=new Uint8Array(0),gN=gC,gF=gC,gY=new Int16Array(0),gZ=gY,gT=gC,gD=gC;
function flatRoom(){const n=BW*BH,u=()=>new Uint8Array(n);gC=u();gN=u();gF=u();gY=new Int16Array(n);gZ=new Int16Array(n);gT=u();gD=u().fill(255);lit=new Uint8ClampedArray(n*4);back=new Uint8ClampedArray(n*4);}
function gRect(x0,y0,x1,y1){x0=Math.max(0,x0);y0=Math.max(0,y0);x1=Math.min(BW,x1);y1=Math.min(BH,y1);
  for(let sy=y0;sy<y1;sy++){const c=sy-MY;for(let sx=x0;sx<x1;sx++){const p=sy*BW+sx;let y,z,f,hc=0,hn=0;
    if(MZ-1-c<=MY-1){y=MZ-1-c;z=MZ-1;f=1;}else{y=MY-1;z=MY+c;f=0;}
    if(y>=SEA)for(;;){if(y<0||z<0)break;const id=W[(sx>>4)+GX*((z>>4)+GZ*(y>>4))];
      if(id){const m=M[id],i=(y&15)<<8|(z&15)<<4|(sx&15),v=m.c[i];if(v){hc=v;hn=m.n[i];break;}}
      if(f===0&&y===SEA-1)break;
      if(!id){const k=Math.min(y&15,z&15,y-SEA);if(k>0){y-=k;z-=k;continue;}}
      if(f===0){z--;f=1;}else{y--;f=0;}}
    if(hc){gC[p]=hc;gN[p]=hn;gF[p]=f;gY[p]=y;gZ[p]=z;}else{gC[p]=0;gN[p]=0;gF[p]=0;gY[p]=SEA-1;gZ[p]=c+SEA;}}}}

/* ---------- step 2: light it ---------- */
let lit=new Uint8ClampedArray(0),back=lit;
const BAY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>v/16-.47);
let LIGHTS=[],SMOKERS=[],FIRES=[];
/* every lamp, and every chimney top and flame (they give off smoke and sparks) */
function findLights(){LIGHTS=[];SMOKERS=[];FIRES=[];for(let y=0;y<GY;y++)for(let z=0;z<GZ;z++)for(let x=0;x<GX;x++){const id=WS[ci(x,y,z)];if(!id)continue;const m=M[id];for(const l of m.lights||[m.light,m.light2])if(l)LIGHTS.push([x*16+l[0],y*16+l[1],z*16+l[2],l[3],l[4]]);
  if(m.smoke&&!(at(x,y+1,z)&&M[at(x,y+1,z)].smoke))SMOKERS.push(m.smk?[x*16+m.smk[0],y*16+m.smk[1],z*16+m.smk[2]]:[x*16+8,y*16+16,z*16+8]);if(m.fire)FIRES.push([x*16+m.fire[0],y*16+m.fire[1],z*16+m.fire[2],m.fire[3]]);}}
const sm=(a,b,v)=>{v=Math.max(0,Math.min(1,(v-a)/(b-a)));return v*v*(3-2*v);};
function uni(T){const a=(T-.25)*Math.PI*2,e=Math.sin(a),kd=sm(-.1,.16,e),wm=1-sm(0,.6,e);let L=[-Math.cos(a)*.8,Math.max(.16,e)*1.1+.12,.44];const l=Math.hypot(L[0],L[1],L[2]);L=L.map(v=>v/l);
  const sun=[1.07,1.01-.2*wm,.95-.44*wm],sh=[.655-.05*wm,.605-.03*wm,.985];   // the shade (23 Dec 2026, his ask: "make the shadows slightly lighter with a bit more of a blue/purple hue"): it was .57, .53, .82
 
  return{T,kd,L,tone:[[sh[0]*.86,sh[1]*.86,sh[2]*.79],[(sun[0]+sh[0])*.43,(sun[1]+sh[1])*.43,(sun[2]+sh[2])*.43],[sun[0]*.93,sun[1]*.93,sun[2]*.93],[sun[0]*1.12,sun[1]*1.12,sun[2]*1.12]],night:[.29,.33,.62]};}
/* INDOORS (a cabin, a house): the sun does not shine through the ceiling. Soft daylight from above, so the walls throw nothing over the floor and things only have a small shadow under them
   (Chris, 23 Dec 2026: "why do the cabins have the outdoor lighting during the day?") */
{const u0=uni;uni=T=>{const U=u0(T);U.ind=!!ROOM;if(!ROOM)return U;const l=Math.hypot(.1,1,.34);U.L=[-.1/l,1/l,.34/l];const t=U.tone,m=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k),day=m(t[2],[.98,.96,.92],.6);U.tone=[m(t[0],day,.5),m(day,t[0],.22),day.map(v=>v*.95),day.map(v=>v*1.04)];return U;};
 const f0=findLights;findLights=function(){f0();if(!!Ucur.ind!==!!ROOM){Ucur=uni(Ucur.T);}
  /* the panes of glass in the back wall and the left wall: each lets a patch of light into the room (view3d.js pane_). Chris: "in the cabin we can add some light reflection being casted from the windows" */
  PANES=[];if(!ROOM)return;const inn=(x,z)=>x>=0&&z>=0&&x<GX&&z<GZ&&ROOM.plan.has(cc(x,z)),y0=(ROOM.f||0)*4;for(const k of ROOM.plan){const x=k%GX,z=k/GX|0;for(const[a,b,s]of[[0,-1,0],[-1,0,1]]){if(inn(x+a,z+b)||!inG(x+a,0,z+b))continue;for(let y=1;y<4;y++){const id=W[ci(x+a,y,z+b)];if(id&&/window/i.test((ITEMS[ITEM_OF[baseOf(id)]]||{}).n||'')&&PANES.length<16)PANES.push([(s?z:x)*16,y*16,(s?x:z)*16,s]);}}}};}
var PANES=[];
/* how far the light leans over to the side, how steeply it comes down, how strong */
const paneSun=T=>{const d=Math.max(0,Math.sin((T-.25)*Math.PI*2));return[-.42+(.5-T)*1.3,.5+.3*d];};
const WAT={deep:[40,116,206],deep2:[58,138,222],mid:[58,160,216],shal:[98,208,214],shal2:[86,196,206],foam:[238,250,255]};
/* how far every bit of sea is from land, and every bit of land from the sea (worked out again whenever the shore changes):
   the shallows, the foam that rolls in, the dark wet sand at the water's edge */
/* (31 Dec 2026) Parkville keeps it at half size, FH_ = 1: it was 31 MB here and 31 MB more on the graphics chip, and Parkville is mostly dry land. The view reads between the dots (view3d.js, fld) */
const FH_=PARK?1:0,FX_=MX>>FH_,FZ_=MZ>>FH_,DF=new Uint8Array(FX_*FZ_),LD=new Uint8Array(FX_*FZ_),dfAt=(A,x,z)=>A[(z>>FH_)*FX_+(x>>FH_)];
function chamfer(A){const MX=FX_,MZ=FZ_,a=2<<FH_,b=3<<FH_;for(let z=0;z<MZ;z++)for(let x=0;x<MX;x++){const i=z*MX+x;let d=A[i];if(x>0)d=Math.min(d,A[i-1]+a);if(z>0){d=Math.min(d,A[i-MX]+a);if(x>0)d=Math.min(d,A[i-MX-1]+b);if(x<MX-1)d=Math.min(d,A[i-MX+1]+b);}A[i]=d;}
  for(let z=MZ-1;z>=0;z--)for(let x=MX-1;x>=0;x--){const i=z*MX+x;let d=A[i];if(x<MX-1)d=Math.min(d,A[i+1]+a);if(z<MZ-1){d=Math.min(d,A[i+MX]+a);if(x<MX-1)d=Math.min(d,A[i+MX+1]+b);if(x>0)d=Math.min(d,A[i+MX-1]+b);}A[i]=d;}}
function landField(){for(let z=0;z<FZ_;z++)for(let x=0;x<FX_;x++){const l=vox(x<<FH_,SEA,z<<FH_)?1:0;DF[z*FX_+x]=l?0:250;LD[z*FX_+x]=l?250:0;}chamfer(DF);chamfer(LD);}
function lightAt(x,y,z,sx,sy,self){let w=0;for(let i=0;i<LIGHTS.length;i++){const l=LIGHTS[i],dx=l[0]-x,dy=l[1]-y,dz=l[2]-z,R=l[3];if(dx>R||dx<-R||dz>R||dz<-R||dy>R||dy<-R)continue;const d=Math.sqrt(dx*dx+dy*dy+dz*dz);if(d>=R)continue;
    const t=d/R+BAY[(sx&3)+((sy&3)<<2)]*.16,k=t<.3?1:t<.58?.62:t<.9?.3:0;if(k<=w)continue;if(d>5&&!self&&occl(x,y,z,dx,dy,dz,Math.floor(Math.max(Math.abs(dx),Math.abs(dy),Math.abs(dz)))-(dy>d*.7?16:8)))continue;w=k;}return w;}   /* the last 8: a lamp never blocks its own light */
/* little things drawn on the ground itself: tufts and flowers in the grass, pebbles, shells and the odd starfish on the sand */
const D_TUFT=[2,0,0,2,0,2,1,0,0,1,1,0,0,0,0,0],D_FLOW=[0,1,0,0,1,2,1,0,0,1,0,0,0,3,0,0],D_PEB=[0,0,0,0,0,1,1,0,0,2,2,0,0,0,0,0],D_SHELL=[0,1,1,0,1,1,2,0,0,3,3,0,0,0,0,0],D_STAR=[0,1,0,0,1,2,1,0,0,1,0,0,1,0,1,0];
function detail(c,sx,z){const cx=sx>>3,cz=z>>3,h=hs(cx,cz,21);if(h>.3)return 0;const lx=(sx&7)-(hs(cx,cz,22)*4|0),lz=(z&7)-(hs(cx,cz,23)*4|0);if(lx<0||lz<0||lx>3||lz>3)return 0;const q=lz*4+lx;
  if(c===GRASS){if(h<.17){const t=D_TUFT[q];return t===1?GRASSK:t===2?GRASSL:0;}if(h<.23){const t=D_FLOW[q];return t===1?[FLW,FLY,FLP,FLB][hs(cx,cz,24)*4|0]:t===2?FLY2:t===3?GRASSK:0;}return 0;}
  if(c===SAND){if(h<.07){const t=D_PEB[q];return t===1?PEB:t===2?SANDS2:0;}if(h<.1){const t=D_SHELL[q];return t===1?SHELL:t===2?FLP:t===3?SANDS2:0;}if(h<.112){const t=D_STAR[q];return t===1?STAR:t===2?FLY:0;}return 0;}
  if(c===PATH&&h<.2){const t=D_PEB[q];return t===1?PATH+2:t===2?PATHD:0;}return 0;}
function shadeRect(x0,y0,x1,y1,U,out){x0=Math.max(0,x0);y0=Math.max(0,y0);x1=Math.min(BW,x1);y1=Math.min(BH,y1);const L=U.L,kd=U.kd,day=kd>.12,nt=U.night,TN=U.tone;
  for(let sy=y0;sy<y1;sy++)for(let sx=x0;sx<x1;sx++){const p=sy*BW+sx,c=gC[p],y=gY[p],z=gZ[p],f=gF[p];let r,g,b,band=2,em=0,wl=0,wt=0,dd=255;
    if(!c){ /* the sea: deep, or shallow over the sand shelf, a thin line of foam on the shore, and a faint mirror of whatever stands behind */
      let col=((z+((sx>>3)&1)*3)%9===0&&hs(sx>>2,z,1)>.5)?WAT.deep2:WAT.deep;wt=1;
      if(z>=0&&z<MZ){const df=dfAt(DF,sx,z),d=df/2,wv=d+Math.sin((sx+z*1.7)*.23)*1.6+(hs(sx>>1,z>>1,8)-.5)*3.2;dd=Math.min(254,df);
        if(d<1.4){col=WAT.foam;wt=3;}else if(wv<11||(wv<13&&((sx+z)&1))){col=hs(sx>>2,z>>1,6)>.84?WAT.shal2:WAT.shal;wt=2;}else if(wv<24){col=((sx+z)&1)&&wv>21?WAT.deep:WAT.mid;wt=2;}else if(wv<27&&((sx+z)&1))col=WAT.mid;}
      r=col[0];g=col[1];b=col[2];
      if(wt!==3){const wx=sx+[0,1,0,-1][(z>>1)&3];for(let k=1;k<70;k++){const v=vox(wx,SEA+k,z-k)||vox(wx,SEA+k,z-k+1);if(v){const q=PAL[v];r=r*.6+q[0]*.4*.8;g=g*.6+q[1]*.4*.8;b=b*.6+q[2]*.4*.86;wt=4;break;}}}
      if(day&&occl(sx+.5,SEA+.5,z+.5,L[0],L[1],L[2],200))band=0;
      if(kd<.9)wl=lightAt(sx+.5,SEA+1,z+.5,sx,sy,0)*.7;
    }else{let q=PAL[c],wet=0;const fl=q[3];
      if((fl&F_VAR)&&f===0){let cc=c;
        if(c===GRASS){const lx=sx&15,lz=z&15,gx=sx>>4,gy=y>>4,gz=z>>4,sd=(dx,dz)=>inG(gx+dx,gy,gz+dz)&&KIND[W[ci(gx+dx,gy,gz+dz)]]===2,n=hs(sx,z,5)*4.4;if((lx<4&&n>lx+.6&&sd(-1,0))||(lx>11&&n>15.6-lx&&sd(1,0))||(lz<4&&n>lz+.6&&sd(0,-1))||(lz>11&&n>15.6-lz&&sd(0,1)))cc=SAND;}
        q=PAL[cc];const o=texAt(cc,gN[p],0,sx,y,z);if(o>=0){let k=1;if(cc===GRASS){const w=Math.sin(sx*.071+Math.sin(z*.052)*2.1)+Math.sin(z*.093+sx*.031)+(hs(sx>>1,3,z>>1)-.5)*.5;k=w>.95?1.05:w<-.95?.94:1;}q=[TD[o]*k,TD[o+1]*k,TD[o+2]*k];}   /* soft patches of lighter and darker grass */
        if((y&15)===15){const dq=detail(cc,sx,z);if(dq)q=PAL[dq];
          if(cc===SAND&&y===15&&z>=0&&z<MZ&&dfAt(LD,sx,z)/2+(hs(sx>>1,z>>1,31)-.5)*3<5.5)wet=1;}}
      else{const o=texAt(c,gN[p],f,sx,y,z);if(o>=0)q=[TD[o],TD[o+1],TD[o+2]];}
      r=q[0];g=q[1];b=q[2];if(wet){r*=.84;g*=.83;b*=.86;}
      let nx=0,ny=0,nz=0;const nc=gN[p]&7;if(nc===1){ny=.707;nz=.707;}else if(nc===4){ny=.707;nz=-.707;}else if(nc===2&&f===0){nx=-.707;ny=.707;}else if(nc===3&&f===0){nx=.707;ny=.707;}
      else if(nc===6){nx=(sx&15)-7.5;ny=(y&15)-4;nz=(z&15)-7.5;const l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;if(ny<.1){ny=.1;}}else if(f===0)ny=1;else nz=1;
      const px=sx+.5+nx*1.6,py=y+.5+ny*1.6,pz=z+.5+nz*1.6;
      if(fl&F_EM)em=1;else if(fl&F_GL)em=2;else if(fl&F_CO)em=3;
      if(day&&!em){const nd=nx*L[0]+ny*L[1]+nz*L[2];band=nd<=.03?0:nd>.6?3:nd>.27?2:1;if(band&&occl(px,py,pz,L[0],L[1],L[2],220))band=0;}
      /* a soft dark band where a thing meets the ground, and under anything that hangs over */
      if(f===0){if(vox(sx,y+1,z-1)||vox(sx,y+1,z-2)||vox(sx-1,y+1,z)||vox(sx+1,y+1,z)){r*=.84;g*=.82;b*=.9;}}
      else if(vox(sx,y+1,z+1)||vox(sx,y+2,z+1)||vox(sx,y+3,z+2)){r*=.8;g*=.78;b*=.88;}
      if(kd<.9&&!em)wl=lightAt(px,py,pz,sx,sy,0);
    }
    /* day colour, night colour, and how far between the two the clock is */
    let dr,dg,db,nr,ng,nb;const t=TN[band];
    if(em===1){dr=r*.97;dg=g*.95;db=b*.86;nr=255;ng=g*1.02;nb=b*1.25;}
    else if(em===2){const tt=TN[Math.max(2,band)];dr=r*tt[0];dg=g*tt[1];db=b*tt[2];nr=255;ng=212;nb=128;}
    else if(em===3){dr=nr=r;dg=ng=g;db=nb=b;}
    else{dr=r*t[0];dg=g*t[1];db=b*t[2];if(!c&&band===0){const u=TN[2];dr=r*(t[0]*.5+u[0]*.5);dg=g*(t[1]*.5+u[1]*.5);db=b*(t[2]*.5+u[2]*.5);}const fk=f===0?1:.86;nr=r*nt[0]*fk;ng=g*nt[1]*fk;nb=b*nt[2]*fk;if(wl>0){nr+=(r*1.16-nr)*wl;ng+=(g*.95-ng)*wl;nb+=(b*.66-nb)*wl;}}
    r=nr+(dr-nr)*kd;g=ng+(dg-ng)*kd;b=nb+(db-nb)*kd;
    /* the dark line round every object: any pixel right next to something that stands nearer */
    const key=y+z;let ol=0;
    if(sx>0&&gY[p-1]+gZ[p-1]-key>6)ol=1;else if(sx<BW-1&&gY[p+1]+gZ[p+1]-key>6)ol=1;else if(sy>0&&gY[p-BW]+gZ[p-BW]-key>6)ol=1;else if(sy<BH-1&&gY[p+BW]+gZ[p+BW]-key>6)ol=1;
    if(ol&&em!==1){r*=.52;g*=.48;b*=.66;}
    const o=p<<2;out[o]=r;out[o+1]=g;out[o+2]=b;out[o+3]=255;gT[p]=wt;gD[p]=dd;}}
/* ---------- the clock: a change of light is worked out a few rows a frame on a spare picture, then swapped in ---------- */
let G3=false;   /* the graphics chip draws the island (view3d.js). Without one, the flat picture below does */
let T=.4,Ucur=uni(T),job=null,auto=false;
function relight(){if(G3){Ucur=uni(RUN&&!auto?Math.round(T*192)/192:T);return;}job={U:uni(T),y:0};}
function runJob(ms){if(!job)return;const t0=performance.now();while(job.y<BH&&performance.now()-t0<ms){shadeRect(0,job.y,BW,job.y+10,job.U,back);job.y+=10;}if(job.y>=BH){lit.set(back);Ucur=job.U;job=null;if(Math.abs(Ucur.T-T)>1e-4)relight();}}

/* ---------- the frame: the bit of the lit picture you can see, plus everything that moves ---------- */
let fb=null,FD=null,VW=0,VH=0,camX=0,camY=0;
const DTOP=[1,1,1],DFRONT=[1,1,1];let DKD=1;
function fbBegin(){for(let j=0;j<VH;j++){const s=((j+camY)*BW+camX)<<2;FD.set(lit.subarray(s,s+(VW<<2)),(j*VW)<<2);}tones();}
function tones(){const U=Ucur,kd=U.kd,bt=U.L[1]>.6?3:U.L[1]>.27?2:1,bf=U.L[2]>.6?3:U.L[2]>.27?2:U.L[2]>.03?1:0;DKD=kd;
  for(let c=0;c<3;c++){DTOP[c]=U.night[c]+(U.tone[bt][c]-U.night[c])*kd;DFRONT[c]=U.night[c]*.86+(U.tone[bf][c]-U.night[c]*.86)*kd;}}
/* the sea moves: it laps up the shore and slides back, long thin lines of foam roll in, and the open water glints */
function seaAnim(t){const tt=t*.001,k=.34+.66*DKD,fr=238*k*(.6+.4*DKD),fg=250*k*(.66+.34*DKD),fbl=255*k;
  for(let j=0;j<VH;j++){let p=(j+camY)*BW+camX,o=(j*VW)<<2;for(let i=0;i<VW;i++,p++,o+=4){const d=gD[p];if(d>46)continue;const sx=i+camX,z=gZ[p],dp=d*.5;let a=0;
    if(dp<1.5+(1+Math.sin(tt*1.25+sx*.045+z*.07))*1.5)a=.92;
    else if(dp>3.5){const m=(((dp-tt*3.1+Math.sin((sx+z*.6)*.11+tt*.8)*1.8)%9)+9)%9;if(m<1.15){a=(1-dp/23)*.8;if(a<.36&&((sx+z)&1))a=0;}}
    if(a>0){FD[o]+=(fr-FD[o])*a;FD[o+1]+=(fg-FD[o+1])*a;FD[o+2]+=(fbl-FD[o+2])*a;}}}
  const tk=Math.floor(t/460),ph=(t%460)/460,al=.6*Math.sin(ph*Math.PI)*(.3+.7*DKD);
  for(let i=0;i<Math.round(VW*VH/460);i++){const x=(hs(i,tk,1)*VW)|0,y=(hs(i,tk,2)*VH)|0,w=gT[(y+camY)*BW+x+camX];if(w!==1&&w!==2)continue;
    for(let e=0;e<(w===1?3:2)&&x+e<VW;e++){const o=(y*VW+x+e)<<2;FD[o]+=(255-FD[o])*al;FD[o+1]+=(255-FD[o+1])*al;FD[o+2]+=(255-FD[o+2])*al;}}}

/* a block (or a tree, or a door) as a little picture that still knows how deep each of its pixels is */
function mkSprite(get,w,h,d){const SW=w+2,SH=h+d+2,n=SW*SH,c=new Uint8Array(n),nn=new Uint8Array(n),f=new Uint8Array(n),ly=new Int16Array(n),lz=new Int16Array(n),o=new Uint8Array(n);
  for(let sy=0;sy<h+d;sy++)for(let sx=0;sx<w;sx++){const cc=sy-h;let y,z,fc;if(d-1-cc<=h-1){y=d-1-cc;z=d-1;fc=1;}else{y=h-1;z=h+cc;fc=0;}
    while(y>=0&&z>=0){const v=get(sx,y,z);if(v){const q=(sy+1)*SW+sx+1;c[q]=v&255;nn[q]=v>>8;f[q]=fc;ly[q]=y;lz[q]=z;break;}if(fc===0){z--;fc=1;}else{y--;fc=0;}}}
  for(let q=SW;q<n-SW;q++){const x=q%SW;if(x===0||x===SW-1)continue;const nb=[q-1,q+1,q-SW,q+SW];
    if(!c[q]){let best=-1,bk=0;for(const k of nb)if(c[k]&&ly[k]+lz[k]>best){best=ly[k]+lz[k];bk=k;}if(best>=0){o[q]=2;ly[q]=ly[bk];lz[q]=lz[bk];}}
    else{const key=ly[q]+lz[q];for(const k of nb)if(c[k]&&ly[k]+lz[k]-key>6){o[q]=1;break;}}}
  return{w:SW,h:SH,H:h,c,n:nn,f,ly,lz,o};}
/* a cube with its texture mark, in one number */
const cubeOf=(id,x,y,z)=>{const m=M[id],i=(y&15)<<8|z<<4|x;return m.c[i]|m.n[i]<<8;};
const SPR=[];
const sprOf=id=>SPR[id]||(SPR[id]=mkSprite((x,y,z)=>cubeOf(need(id),x,y,z),16,16,16));
const SPR2=new Map();   /* two blocks, one on the other (a door) */
const sprPair=(a,b)=>{const k=a*65536+b;if(!SPR2.has(k))SPR2.set(k,mkSprite((x,y,z)=>cubeOf(need(y<16?a:b),x,y,z),16,32,16));return SPR2.get(k);};
const sprBig=g=>g.spr||(g.spr=mkSprite((x,y,z)=>g.at?g.at(x,y,z):g.V[x+g.w*(z+g.d*y)],g.w,g.h,g.d));
/* draw one, its corner cube at (ox,oy,oz) in the world. mode 0 = solid, 1 = flashed white by a, 2 = a see-through ghost (red if it cannot go there) */
function blit(S,ox,oy,oz,mode,a,bad){const x0=ox-1-camX,y0=oz-oy+MY-S.H-1-camY,SW=S.w;
  for(let j=0;j<S.h;j++){const fy=y0+j;if(fy<0||fy>=VH)continue;for(let i=0;i<SW;i++){const fx=x0+i;if(fx<0||fx>=VW)continue;const q=j*SW+i,c=S.c[q],ot=S.o[q];if(!c&&!ot)continue;
    const p=(fy+camY)*BW+fx+camX,key=oy+S.ly[q]+oz+S.lz[q],wk=gY[p]+gZ[p],o=(fy*VW+fx)<<2;
    if(!c){if(key-wk>6){const k=mode===2?1-.45*a:1;FD[o]*=.52*k+(1-k);FD[o+1]*=.48*k+(1-k);FD[o+2]*=.66*k+(1-k);}continue;}
    if(key<wk){if(mode===2&&((fx+fy)&3)===0){FD[o]=FD[o]*.5+110;FD[o+1]=FD[o+1]*.5+110;FD[o+2]=FD[o+2]*.5+120;}continue;}
    const to=texAt(c,S.n[q],S.f[q],ox+i-1,oy+S.ly[q],oz+S.lz[q]),pq=to<0?PAL[c]:[TD[to],TD[to+1],TD[to+2],0],T=S.f[q]?DFRONT:DTOP;let r,g,b;
    if(pq[3]&(F_EM|F_CO)){r=pq[0];g=pq[1];b=pq[2];}else if(pq[3]&F_GL){r=pq[0]+(255-pq[0])*(1-DKD);g=pq[1]+(212-pq[1])*(1-DKD);b=pq[2]+(128-pq[2])*(1-DKD);}else{r=pq[0]*T[0];g=pq[1]*T[1];b=pq[2]*T[2];}
    if(ot===1){r*=.52;g*=.48;b*=.66;}
    if(mode===1){r+=(255-r)*a;g+=(255-g)*a;b+=(255-b)*a;FD[o]=r;FD[o+1]=g;FD[o+2]=b;}
    else if(mode===2){if(bad){r=r*.45+140;g*=.4;b*=.4;}FD[o]+=(r-FD[o])*a;FD[o+1]+=(g-FD[o+1])*a;FD[o+2]+=(b-FD[o+2])*a;}
    else{FD[o]=r;FD[o+1]=g;FD[o+2]=b;}}}}

/* ---------- bits that fly about: all in world space, so they fall on the real ground and go behind real walls ---------- */
const parts=[];
function drawParts(dt,hide){for(let i=parts.length-1;i>=0;i--){const q=parts[i];q.l-=dt;if(q.l<=0){parts[i]=parts[parts.length-1];parts.pop();continue;}
  if(q.wet&&(!pondAt(q.x,q.z)||groundAt(q.x,q.z,18)>SEA))q.l=0;   /* a ring stops at the bank */
  if(q.g)q.vy-=q.g*dt;if(q.drag){const k=Math.exp(-q.drag*dt);q.vx*=k;q.vz*=k;if(!q.g)q.vy*=k;}
  if(q.wob){q.vx+=Math.sin(q.l*q.wob+q.ph)*q.wa*dt;q.vz+=Math.cos(q.l*q.wob*.8+q.ph)*q.wa*dt;q.vy+=Math.sin(q.l*q.wob*1.3+q.ph)*q.wa*.5*dt;}
  q.x+=q.vx*dt;q.y+=q.vy*dt;q.z+=q.vz*dt;
  if(q.b&&q.vy<0&&solidW(q.x|0,(q.y-1)|0,q.z|0)){q.y=Math.ceil(q.y);q.vy*=-.38;q.vx*=.55;q.vz*=.55;if(q.vy<26){q.vy=0;q.g=0;q.vx=q.vz=0;q.b=0;}}
  if(hide||(q.blink&&Math.sin(q.l*3.3+q.ph)<-.25))continue;   /* hide: view3d.js draws them while the camera is turned */
  const a=q.f?Math.min(1,q.l/q.f):1;let s=q.s;if(q.grow)s=Math.round(q.s+(1-q.l/q.L)*q.grow);if(q.flap)s=((q.l*q.flap)&1)?2:1;
  const fx0=Math.round(q.x)-camX-(s>>1),fy0=Math.round(q.z-q.y)+MY-camY-(s>>1),key=q.y+q.z+(q.bias||3);
  let r=q.c[0],g=q.c[1],b=q.c[2];if(!q.em){r*=DTOP[0];g*=DTOP[1];b*=DTOP[2];}
  for(let dy=0;dy<(q.flap?1:s);dy++)for(let dx=0;dx<s;dx++){const fx=fx0+dx,fy=fy0+dy;if(fx<0||fy<0||fx>=VW||fy>=VH)continue;if(a<.55&&((fx+fy)&1))continue;if(q.soft&&((fx+fy+(q.L*40|0))&1))continue;
    const p=(fy+camY)*BW+fx+camX;if(key<gY[p]+gZ[p])continue;const o=(fy*VW+fx)<<2,k=q.mix||1;FD[o]+=(r-FD[o])*k;FD[o+1]+=(g-FD[o+1])*k;FD[o+2]+=(b-FD[o+2])*k;}}}
/* a block breaks into its own cubes */
function debris(x,y,z,id,n){const m=M[id];let tries=0;while(n>0&&tries++<300){const i=(Math.random()*4096)|0,c=m.c[i];if(!c)continue;const vx=i&15,vz=i>>4&15,vy=i>>8,to=texAt(c,inBox(m.n[i])?m.n[i]:m.n[i]&8,0,Math.random()*64|0,0,Math.random()*64|0),q=to<0?(inBox(m.n[i])?pal2At(m.n[i],c):PAL[c]):[TD[to],TD[to+1],TD[to+2],0];
  parts.push({x:x*16+vx+.5,y:y*16+vy+.5,z:z*16+vz+.5,vx:(vx-7.5)*6+(Math.random()-.5)*46,vy:36+Math.random()*96,vz:(vz-7.5)*4+(Math.random()-.5)*30+12,g:340,b:1,l:.6+Math.random()*.5,f:.22,c:q,s:Math.random()<.4?2:1,em:q[3]&F_EM,bias:20});n--;}}
/* a ring of dust kicked out along the ground where a block lands */
function dust(x,y,z,n,col){for(let i=0;i<n;i++){const a=i/n*Math.PI*2+Math.random()*.5,c=Math.cos(a),s=Math.sin(a),sp=24+Math.random()*26;
  parts.push({x:x*16+8+c*8,y:y*16+1+Math.random()*2,z:z*16+8+s*6+3,vx:c*sp,vy:8+Math.random()*16,vz:s*sp*.6+6,drag:5.5,l:.26+Math.random()*.16,f:.16,c:col||[236,226,204],s:2,bias:24});}}
const WIND=[5,0,1.5];
function emitters(dt,t){
  for(const s of SMOKERS)if(Math.random()<dt*7)parts.push({x:s[0]+(Math.random()-.5)*4,y:s[1],z:s[2]+(Math.random()-.5)*3,vx:WIND[0]+(Math.random()-.5)*4,vy:13+Math.random()*5,vz:WIND[2],l:2.1,L:2.1,f:.9,c:[226,224,232],s:2,grow:2.4,soft:1,mix:.78,bias:30,drag:.25});
  for(const s of FIRES){if(Math.random()<dt*9*s[3])parts.push({x:s[0]+(Math.random()-.5)*3*s[3],y:s[1]-2-Math.random()*4*s[3],z:s[2]+1.5,vx:(Math.random()-.5)*12,vy:16+Math.random()*26,vz:0,l:.3+Math.random()*.45,f:.25,c:Math.random()<.5?[255,226,120]:[255,150,60],s:1,em:1,bias:40});
    if(s[3]>1&&Math.random()<dt*3)parts.push({x:s[0],y:s[1]+2,z:s[2],vx:WIND[0]*.6,vy:11,vz:1,l:1.5,L:1.5,f:.8,c:[150,146,160],s:2,grow:1.6,soft:1,mix:.6,bias:30});}
  /* fireflies at night, butterflies by day: a handful, near where you are looking */
  if(ROOM||PLC.in)return;const night=DKD<.25,day=DKD>.7;let nf=0;for(const q of parts)if(q.life)nf++;
  if((night||day)&&nf<(night?14:6)&&Math.random()<dt*2.5){const[x,z]=unproj(camX+Math.random()*VW,camY+VH*(.15+Math.random()*.8),24);const gy=landY(x,z);
    if(gy>SEA)parts.push(night?{life:1,x,y:gy+6+Math.random()*16,z,vx:0,vy:0,vz:0,wob:1.7+Math.random(),ph:Math.random()*9,wa:26,drag:1.5,l:5+Math.random()*4,f:.8,c:[214,255,128],s:1,em:1,blink:1,bias:60}
      :{life:1,x,y:gy+8+Math.random()*12,z,vx:0,vy:0,vz:0,wob:3+Math.random()*2,ph:Math.random()*9,wa:70,drag:2.2,l:6+Math.random()*5,f:.5,c:[[255,236,150],[255,170,205],[176,214,255],[255,255,255]][(Math.random()*4)|0],s:1,flap:14,em:1,bias:60});}}
function landY(x,z){x|=0;z|=0;for(let y=MY-1;y>=0;y--)if(vox(x,y,z))return y+1;return 0;}
