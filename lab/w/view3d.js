/* MAFIA 2 island builder test. The view (22 Dec 2026).
   Chris: "the game looks so bloody sick at this angle ... maybe for the towns, islands, etc this can be default? maybe also make it so you can lower the camera
   angle slightly and raise it slightly". So the island is always seen a little from the side now, and the camera turns and tilts.
   The phone's graphics chip draws the blocks: one ray per art pixel, the painted textures, three tones of light, dark outlines, so it stays pixel art.
   Walking about, the whole island is drawn once and kept (a few tiles a frame), and each frame only copies the bit you can see: that is easy on the battery. */

/* ---------- turning and tilting ---------- */
/* the everyday angle: Chris found it himself with the free camera (22 Dec 2026, his second pick, once the stretching was gone). His exact numbers.
   SX sizes the picture so that one art pixel up a wall is one pixel on the screen: planks, bricks and window bars stay even */
const FREE=true;   /* the free camera (free.js) is everywhere now, inside its limits (22 Dec 2026) */
/* (24 Dec 2026) the angle Chris set on his phone and asked for everywhere the camera is turned: 12 degrees round, 43 high (it was 23.55 and 31.55). S_TILT is the old height: it only says how big the picture is, so no zoom changed */
const D_TILT=.7544,D_YAW=-12*Math.PI/180,S_TILT=.55065,SX=1/Math.cos(S_TILT),TILT_LO=.36,TILT_HI=1.04,O_TILT=42*Math.PI/180;
/* the camera everybody goes back to. Chosen in the camera settings (camset.js): his everyday angle, "Mafia Original", or your own */
const HOME={k:'day',yaw:D_YAW,tilt:D_TILT,z:0};
{const f=n=>typeof n==='number'&&isFinite(n);let s=null;const q=/[?&]cam=orig/.test(location.search);try{s=/[?&]test=/.test(location.search)?null:JSON.parse(localStorage.getItem('m2_cam'));}catch(e){}if(q)s={k:'orig',z:0};
  if(s){if(s.k==='orig')Object.assign(HOME,{k:'orig',yaw:0,tilt:O_TILT});else if(s.k==='own'&&f(s.yaw)&&f(s.tilt))Object.assign(HOME,{k:'own',yaw:s.yaw,tilt:Math.max(TILT_LO,Math.min(TILT_HI,s.tilt))});if(f(s.z))HOME.z=Math.max(-1,Math.min(2,Math.round(s.z)));}}
/* "Mafia Original": the flat map's own view. Straight on. It was 16 wide, 16 deep and 16 tall like the old picture, but that made the houses look stretched (Chris, 23 Dec 2026: "make the mafia original view less stretched"), and a true camera made them squat ("less squished and extend it vertically a bit more"), so it stands in between: O_S wide, O_A deep, and one art pixel up a wall is still one on the screen */
const O_S=1.14,O_A=.92;
let ORIG=HOME.k==='orig';
const PVX=MX/2,PVZ=MZ/2,yaw={p:0,t:0,v:0,c:1,s:0},tilt={p:D_TILT,t:D_TILT,v:0,a:1,b:1,k:1,s:1};
/* a: how tall a step back looks on the screen, b: how tall a step up looks, s: how wide a step across looks.
   A true camera: a and b shrink and grow the way they really do, so nothing is ever stretched (Chris spotted that it was, 22 Dec 2026) */
function setView(n,e){yaw.p=n;yaw.c=n?Math.cos(n):1;yaw.s=n?Math.sin(n):0;tilt.p=e;tilt.s=SX;tilt.a=SX*Math.sin(e);tilt.b=Math.abs(e-S_TILT)<1e-6?1:SX*Math.cos(e);if(ORIG){const d=Math.hypot(Math.atan2(yaw.s,yaw.c),e-O_TILT);if(d<.4){const q=1-d/.4,f=q*q*(3-2*q),mx=(a,b)=>a+(b-a)*f;tilt.s=mx(SX,O_S);tilt.a=mx(tilt.a,O_A);tilt.b=d<1e-6?1:mx(tilt.b,1);}else if(HOME.k!=='orig')ORIG=false;}tilt.k=tilt.b/tilt.a;}
const toView=(x,z)=>[yaw.c*(x-PVX)+yaw.s*(z-PVZ)+PVX,-yaw.s*(x-PVX)+yaw.c*(z-PVZ)+PVZ];
const fromView=(a,b)=>{a-=PVX;b-=PVZ;return[yaw.c*a-yaw.s*b+PVX,yaw.s*a+yaw.c*b+PVZ];};
/* a spot in the world -> where it is on the picture, and back again if you say how high up it is. The ground (16 up) in the middle never moves */
const proj=(x,y,z)=>{const v=toView(x,z);return[PVX+tilt.s*(v[0]-PVX),PVZ+tilt.a*(v[1]-PVZ)-tilt.b*(y-16)-16+MY];};
const unproj=(bx,by,y)=>fromView(PVX+(bx-PVX)/tilt.s,PVZ+(by-PVZ+16-MY+tilt.b*(y-16))/tilt.a);
/* the line of sight through a spot on the picture: where it starts (top of the world) and which way it goes */
function rayAt(bx,by){const w=unproj(bx+.5,by+.5,MY);return{x:w[0],y:MY,z:w[1],dx:yaw.s*tilt.k,dy:-1,dz:-yaw.c*tilt.k};}
/* the first tiny cube along it. null = nothing, c 0 = the sea */
function cast(r){const e=v=>Math.abs(v)<1e-6?1e-6:v,dx=e(r.dx),dy=e(r.dy),dz=e(r.dz);let t=0;
  for(const[o,d,m]of[[r.x,dx,MX],[r.z,dz,MZ]]){const a=(0-o)/d,b=(m-o)/d;t=Math.max(t,Math.min(a,b));if(Math.max(a,b)<0)t=1e9;}
  const ts=MY-SEA,sea={x:r.x+dx*ts,y:SEA-1,z:r.z+dz*ts,c:0,ax:1};if(t>=ts)return sea;t+=1e-4;
  let x=Math.floor(r.x+dx*t),y=Math.min(MY-1,Math.floor(r.y+dy*t)),z=Math.floor(r.z+dz*t),ax=1;const sx=dx>0?1:-1,sz=dz>0?1:-1;
  let tx=((x+(sx>0?1:0))-r.x)/dx,ty=(y-r.y)/dy,tz=((z+(sz>0?1:0))-r.z)/dz;const ix=Math.abs(1/dx),iy=1,iz=Math.abs(1/dz);
  for(let n=0;n<1400;n++){const c=vox(x,y,z);if(c)return{x,y,z,c,ax,s:ax===0?-sx:ax===2?-sz:1};
    if(tx<ty&&tx<tz){t=tx;tx+=ix;x+=sx;ax=0;}else if(ty<tz){t=ty;ty+=iy;y--;ax=1;}else{t=tz;tz+=iz;z+=sz;ax=2;}
    if(t>=ts)return sea;if((x<0&&sx<0)||(x>=MX&&sx>0)||(z<0&&sz<0)||(z>=MZ&&sz>0))return sea;}
  return sea;}

/* what drives about (actors.js): VMOD the shapes, VPAL their colours, VEH the ones that are here. BODY: everybody with feet */
const VMOD=[],VPAL=[],VEH=[],BODY=[];
/* JUNK: what got knocked loose (wreck.js). It tumbles, so it carries a whole turning of its own: R, nine numbers, the way its own three sides point in the world */
const JUNK=[];
/* PROPS: the loose things the game puts down, picture by picture (props3.js) */
const PROPS=[];
const rowsOf=v=>{if(v.R)return v.R;const c=Math.cos(v.a),s=Math.sin(v.a),p=v.pit||0,q=v.rol||0;return[c,q,-s,-p*s-q*c,1,-p*c+q*s,s,p,c];};

/* ---------- the graphics chip's side of it ---------- */
/* a lamp is [x, y, z, how far, colour]: 0 or nothing = the warm light (or the place's own), 1 ice blue, 2 red, 3 pink, 4 green, 5 violet */
/* the colour of a lamp's light on the waves: warm, 1 = ice blue (the Dead Letter), 4 = green, 5 = violet (the Black Tide) */
const LHUE={0:[255,196,104],1:[122,214,255],4:[150,250,140],5:[204,128,255]};
const LT4=l=>[l[0],l[1],l[2],l[3]+(l[4]||0)*1024];
const EDGE_=10,WIDE=TOWN||PARK;
const V3=(()=>{
  const cv=document.getElementById('g');let gl=null,ok=false,dirty=true,fieldDirty=true,AR=0,ver=0;
  const SLOT=new Uint16Array(16384),PER=TOWN?16:8;/* MAXS: room on the chip for so many different blocks, 8 KB each. The town and the sea fill 4096; a room has 450 and the South 1800: they start small and take what they need (fitAll), 24 MB less each (29 Dec 2026, the white screen) */
  let MAXS=TOWN&&(PLC.sea||!FAR)?4096:1024,nsl=1;const MAXO=56,MAXL=TOWN?32:24;
  const HEAD=`#version 300 es
precision highp float;precision highp int;precision highp usampler2D;precision highp isampler2D;
#define GX ${GX}
#define GY ${GY}
#define GZ ${GZ}
uniform float uIn;uniform vec3 uLa,uLb;uniform float uWd;
int lc_=0;vec3 lit_(vec3 c){return lc_==0?c*uLa+uLb:lc_==1?c*vec3(.66,1.04,1.24)+vec3(0.,10.,22.):lc_==2?c*vec3(1.3,.54,.46)+vec3(26.,0.,0.):lc_==3?mix(c,vec3((c.r+c.g+c.b)*.333),.6)*vec3(1.25,.66,1.22)+vec3(26.,0.,24.):lc_==4?c*vec3(.72,1.2,.76)+vec3(0.,16.,6.):c*vec3(.98,.7,1.3)+vec3(12.,0.,28.);}
#define SX uWd
const float SEA=${SEA}.,LAND=${LAND?1:0}.,CZ0=0.,CZ1=0.,MXf=${MX}.,MYf=${MY}.,MZf=${MZ}.;const vec2 PV=vec2(${PVX}.,${PVZ}.);
uniform usampler2D uW,uA,uP,uF;uniform vec2 uR;uniform vec3 uE;uniform ivec2 uCam,uSize;
float hs(int x,int y,int z){uint n=uint(x)*374761393u+uint(y)*668265263u+uint(z)*1274126177u;n=(n^(n>>13))*1274126177u;return float(n^(n>>16))/4294967296.;}
vec2 toV(vec2 p){p-=PV;return vec2(uR.x*p.x+uR.y*p.y,-uR.y*p.x+uR.x*p.y)+PV;}
vec2 frV(vec2 p){p-=PV;return vec2(uR.x*p.x-uR.y*p.y,uR.y*p.x+uR.x*p.y)+PV;}
${TOWN?`uniform sampler2D uMap;
/* THE TOWN HAS NO EDGE. Past it comes forest, for ever, out of six squares of it (16 x 16 blocks, town.js wildWood) that are dealt out like cards, never two the same side by side.
   To the right the lake goes on, and the road runs on both ways. Those pieces lie under the town in the same pictures, from row GZ on. u: 1 = blocks, 16 = tiny cubes */
${PLC.in||PLC.sea?`/* a room, or down the mine: black for ever. The Deep Seas: water for ever */
void over(inout int x,inout int z,int u){if(x>=0&&z>=0&&x<GX*u&&z<GZ*u)return;x=0;z=0;}`:FAR?`/* the South: forest all round. road: one goes on to the right (rows 36 to 43). way [a, b]: a path goes on to the right in those rows, the last four columns there and back, and the forest beside it starts clean at its edge */
void over(inout int x,inout int z,int u){if(x>=0&&z>=0&&x<GX*u&&z<GZ*u)return;int s=u==1?0:4,m=u-1,fx=x&m,fz=z&m,bx=x>>s,bz=z>>s;bool side=bx<0||bx>=GX,R=bx>=GX;int X=R?bx-GX:bx,Z=bz;
  if(${PLC.road===2?'side&&bz>=36&&bz<44':PLC.road?'R&&bz>=36&&bz<44':'false'})bx=(X&3)+(R?GX-4:0);
  else if(${PLC.road?'true':'false'}&&side&&bz>=0&&bz<GZ&&(${PLC.road===2?'true':'R'}?bz>=32&&bz<36||bz>=76:bz>=64)){bx=(X+4800+(bz>>1)*17)%48;bz=GZ+32+(bz&1);}
  ${PLC.way?`else if(R&&bz>=${PLC.way[0]}&&bz<${PLC.way[1]}){int q=X&7;if(q<4)fx=m-fx;else q=7-q;bx=GX-1-q;}`:''}
  else{int J=0;if(bz>=GZ){Z=bz-GZ;J=5;}${PLC.way?`else if(R&&bz>=${PLC.way[1]}){Z=bz-${PLC.way[1]};J=2;}else if(R){Z=bz-${PLC.way[0]};}`:''}else if(${PLC.road===2?'side':PLC.road?'R':'false'}&&bz>=44){Z=bz-44;J=2;}if(!side&&bx>=48)bz=GZ+(Z&31);
    else{int i=(X>>4)+(R?7:0),j=(Z>>4)+J,t=((i+j*2+600)%3)+3*int(hs(i,j,77)*2.);if(i==1&&${SOUTH?'bz<0':'false'})t=5;else if(t==5)t=2;bx=(t%3)*16+(X&15);bz=GZ+(t/3)*16+(Z&15);}}
  x=(bx<<s)+fx;z=(bz<<s)+fz;}`:`void over(inout int x,inout int z,int u){if(x>=0&&z>=0&&x<GX*u&&z<GZ*u)return;int s=u==1?0:4,m=u-1,fx=x&m,fz=z&m,bx=x>>s,bz=z>>s;bool side=bx<0||bx>=GX;int X=bx>=GX?bx-GX:bx,Z=bz;
  if(side&&bz>=66&&bz<74)bx=(X&3)+(bx<0?0:GX-4);
  else if(bx>=GX&&bz>=16&&bz<48){bx=X%48;bz=GZ+18+bz;}
  else if(side&&(bz==64||bz==65)){bx=(X+4800)%48;bz=GZ+bz-32;}
  else{Z=side&&bz>=74?bz-74:bz>=GZ?bz-GZ:bx>=GX&&bz>=48?bz-48:bz;if(!side&&bx>=48)bz=GZ+(Z&31);
    else{int i=(X>>4)+(bx>=GX?7:0),j=(Z>>4)+(bz>=GZ?5:0),t=((i+j*2+600)%3)+3*int(hs(i,j,77)*2.);if(i==1&&bz>=GZ)t=5;else if(t==5)t=2;bx=(t%3)*16+(X&15);bz=GZ+(t/3)*16+(Z&15);}}
  x=(bx<<s)+fx;z=(bz<<s)+fz;}`}
vec3 ground(int x,int z){over(x,z,16);return texelFetch(uMap,ivec2(x,z),0).rgb*255.;}
bool ownOf(uint g){return g==15u||g==13u||g==5u||g==7u||g==14u;}
int rowOf(uint g){return g==15u?2:g==13u?4:g==5u?5:g==7u?6:7;}
`:`${PARK?`/* PARKVILLE HAS NO EDGE EITHER (29 Dec 2026, Chris: "it still feels small especially with the boundaries/invisible walls on the edges of the map"): the outermost EDGE_ blocks go on for ever, the woods as woods, the lake as lake */
void over(inout int x,inout int z,int u){int P=${EDGE_}*u,X=GX*u,Z=GZ*u;if(x<0)x=P-1-((-x-1)%P);else if(x>=X)x=X-P+(x-X)%P;if(z<0)z=P-1-((-z-1)%P);else if(z>=Z)z=Z-P+(z-Z)%P;}
`:''}vec3 ground(int x,int z){return vec3(0.);}
${PARK?`bool ownOf(uint g){return g==15u||g==13u||g==5u||g==7u||g==14u;}
int rowOf(uint g){return g==15u?2:g==13u?4:g==5u?5:g==7u?6:7;}`:`bool ownOf(uint g){return g==15u;}
int rowOf(uint g){return 2;}`}
`}int blk(ivec3 c){${TOWN?'if(c.y<0||c.y>=GY)return 0;over(c.x,c.z,1);if(c.z>=GZ)return int(texelFetch(uW,ivec2(c.x,GZ*GY+c.z-GZ+c.y*'+PZ+'),0).r);':PARK?'if(c.y<0||c.y>=GY||uIn>.5&&(c.x<0||c.z<0||c.x>=GX||c.z>=GZ))return 0;over(c.x,c.z,1);':''}return int(texelFetch(uW,ivec2(c.x,c.z+c.y*GZ),0).r);}
uvec2 cube(int id,ivec3 l){return texelFetch(uA,ivec2((id&${PER-1})*256+l.z*16+l.x,(id/${PER})*16+l.y),0).rg;}
uint vox(ivec3 p){if(${WIDE?'p.y<0||p.y>=GY*16':'p.x<0||p.y<0||p.z<0||p.x>=GX*16||p.y>=GY*16||p.z>=GZ*16'})return 0u;int id=blk(p>>4);return id==0?0u:cube(id,p&15).r;}
vec3 fix(vec3 d){return vec3(abs(d.x)<1e-5?1e-5:d.x,abs(d.y)<1e-5?1e-5:d.y,abs(d.z)<1e-5?1e-5:d.z);}
/* walk through one block's 16 x 16 x 16 cubes */
bool inside(vec3 o,vec3 d,float t,int id,ivec3 org,inout int ax,out ivec3 hit,out uvec2 col){vec3 iv=1./d;ivec3 st=ivec3(sign(d));ivec3 p=clamp(ivec3(floor(o+d*(t+1e-3)))-org,ivec3(0),ivec3(15));vec3 tm=(vec3(org+p+max(st,0))-o)*iv,td=abs(iv);
  for(int i=0;i<48;i++){col=cube(id,p);if(col.r!=0u){hit=p+org;return true;}if(tm.x<tm.y&&tm.x<tm.z){p.x+=st.x;tm.x+=td.x;ax=0;}else if(tm.y<tm.z){p.y+=st.y;tm.y+=td.y;ax=1;}else{p.z+=st.z;tm.z+=td.z;ax=2;}
    if(((p.x|p.y|p.z)&-16)!=0)return false;}return false;}
/* walk through the world a block at a time */
bool trace(vec3 o,vec3 d,float t,float tmax,inout int ax,out ivec3 hit,out uvec2 col){d=fix(d);vec3 iv=1./d;
  /* from the sea outside the island's square: first go to where the square begins */
  if(${WIDE?'false':'o.x<0.||o.z<0.||o.x>MXf||o.z>MZf'}){vec2 a0=-o.xz*iv.xz,a1=(vec2(MXf,MZf)-o.xz)*iv.xz,lo=min(a0,a1);float te=max(lo.x,lo.y);if(te>t)t=te;}
  ivec3 st=ivec3(sign(d));ivec3 c=ivec3(floor((o+d*(t+1e-3))/16.));vec3 tm=(vec3(c+max(st,0))*16.-o)*iv,td=abs(iv)*16.;
  for(int i=0;i<${LAND?96:72};i++){if(${WIDE?'c.y<0||c.y>=GY':'c.x<0||c.y<0||c.z<0||c.x>=GX||c.y>=GY||c.z>=GZ'}||t>tmax)return false;int id=blk(c);if(id!=0){int a=ax;if(inside(o,d,t,id,c*16,a,hit,col)){ax=a;return true;}}
    if(tm.x<tm.y&&tm.x<tm.z){t=tm.x;c.x+=st.x;tm.x+=td.x;ax=0;}else if(tm.y<tm.z){t=tm.y;c.y+=st.y;tm.y+=td.y;ax=1;}else{t=tm.z;c.z+=st.z;tm.z+=td.z;ax=2;}}return false;}
int faceOf(int ax,vec3 d){return ax==1?0:ax==2?(d.z<0.?1:2):(d.x<0.?3:4);}
float keyOf(vec3 v){return uE.x*v.y+uE.y*toV(v.xz+.5).y;}
/* the painted textures: which spot of a 64 x 64 one this face shows (texAt in core.js) */
ivec2 spot(int n,int f,ivec3 p){if(n>=1&&n<=4)return ivec2(n==1||n==4?p.x:p.z,2*(n==1?p.z:n==4?-1-p.z:n==3?p.x:-1-p.x)+(f==0?0:1))&63;return(f==0?p.xz:ivec2(f<3?p.x:p.z,191-p.y))&63;}
int pack(uvec2 c,int f){return int(c.r)|f<<8|(int(c.g)&7)<<11|(int(c.g)>>3&1)<<14;}
`;
  /* OPEN SEA NEVER HAS TO BE KEPT (Chris, 23 Dec 2026: "whatever is on screen is whats loading"). The kept picture is only as big as the one island that is here. Past its edge there is nothing but deep water,
     so what is there is worked out on the spot: gA = which bit of the sea, cA = how it looks. The sea can be as wide as you like and costs nothing */
  const OPEN=PLC.sea?`
uniform highp isampler2D uG2;uniform sampler2D uC2;uniform ivec4 uS2;uniform ivec2 uD2;uniform vec2 uMi;
/* AN ISLAND THAT IS ONLY A PICTURE (Chris, 23 Dec 2026: "simple versions of the islands as the render"): uG2, uC2 = the picture of the other island on the screen, uS2 = where it lies and how big it is, uD2 = how far its world is from this one.
   uMi: how much of each is out of the mist yet (0 to 1) */
bool out_(ivec2 q,float m){if(m>=1.)return false;int x=q.x+uOrg.x&3,y=q.y+uOrg.y&3,a=x^y;return(float(((a&1)<<3)|((y&1)<<2)|((a&2))|((y&2)>>1))+.5)/16.>m;}
bool in1(ivec2 q){return q.x>=0&&q.y>=0&&q.x<uGS.x&&q.y<uGS.y&&!out_(q,uMi.x);}
bool in2(ivec2 q){ivec2 p=q-uS2.xy;return p.x>=0&&p.y>=0&&p.x<uS2.z&&p.y<uS2.w&&!out_(q,uMi.y);}
/* which picture shows here: 1, 2 or none (0). Where both lie over each other the one that has more than deep water */
int whc(ivec2 q){bool a=in1(q);if(uS2.z==0)return a?1:0;bool b=in2(q);if(a&&b)return texelFetch(uC,q,0).a<120./255.||(texelFetch(uG,q,0).w&255)!=0?1:2;return a?1:b?2:0;}
ivec4 gA(ivec2 q){int k=whc(q);if(k==1)return texelFetch(uG,q,0);if(k==2){ivec4 g=texelFetch(uG2,q-uS2.xy,0);g.xz+=uD2;return g;}vec2 b=vec2(q+uOrg)+.5,w=frV(vec2(PV.x+(b.x-PV.x)/SX,PV.y+(b.y-PV.y+16.-MYf+uE.y*(MYf-16.))/uE.x));vec3 s=vec3(w.x,MYf,w.y)+fix(vec3(uR.y*uE.z,-1.,-uR.x*uE.z))*(MYf-SEA);return ivec4(int(floor(s.x)),int(SEA)-1,int(floor(s.z)),0);}
`:`
ivec4 gA(ivec2 q){return texelFetch(uG,clamp(q,ivec2(0),uGS-1),0);}
`,OPENC=PLC.sea?`
vec4 cA(ivec2 q){int k=whc(q);if(k==1)return texelFetch(uC,q,0);if(k==2)return texelFetch(uC2,q-uS2.xy,0);return vec4(mix(vec3(20.,70.,138.)*uNight,min(vec3(20.,70.,138.)*uTone[2],vec3(255.)),uKd),121.)/255.;}
`:`
vec4 cA(ivec2 q){return texelFetch(uC,clamp(q,ivec2(0),uGS-1),0);}
`;
  const SEAW=PLC.sea?`
/* THE DEEP SEAS IN 3D (23 Dec 2026, a test). Real waves: four of them run over each other, and every spot of sea on the screen looks up how high the water stands there. sea.js of the place has the very same sum (seaH), so the boat rides them */
const vec4 WX=vec4(.0497,.0171,-.0962,.241),WZ=vec4(.0402,.0893,.1180,-.0911),WO=vec4(1.68,2.0,2.62,3.4),WA=vec4(2.45,1.55,.8,.36);
/* (24 Dec 2026, Chris: "is there any way we can make the sea look a bit better and not be a repeating pattern in the waves?") The rows of waves bend, and come in groups: high ones, then flat ones. Everything on the water is counted from the
   corner of the WHOLE sea (uOw), not of the island that is loaded: it was counted from there, so every wave jumped at each change of island. wg: how far the rows bend here (xy), how high the first two are (zw) */
uniform vec2 uOw;uniform vec3 uBc;
/* soft noise, from a small picture (one look instead of four sums) */
uniform sampler2D uNz;float vn(vec2 p){vec2 i=floor(p),f=p-i;return textureLod(uNz,(i+f*f*(3.-2.*f)+.5)/128.,0.).r;}
vec4 wg(vec2 p){return vec4(24.*sin(p.y*.0113+uT*.06+1.9*sin(p.x*.0047+.6)),20.*sin(p.x*.0091-uT*.05+1.7*sin(p.y*.0061+2.1)),.72+.42*sin(p.x*.0153-p.y*.0067-uT*.11+1.6*sin(p.y*.0103+uT*.07)),.8+.45*sin(p.x*.0079+p.y*.0171+uT*.09+1.4*sin(p.x*.0127)));}
uniform vec4 uBl,uFg;uniform vec3 uLg;uniform float uRn;const vec3 NF=vec3(92.,126.,178.),DF_=vec3(238.,250.,255.);
/* how high, and how steep each way */
/* uRn: the whole sea runs past (the ride out: the big ship is under way and it is the water that moves) */
vec3 wvg(vec2 p,float a,vec4 g){p+=uOw+g.xy;p.y-=uRn;vec4 q=p.x*WX+p.y*WZ-uT*WO,H_=WA*vec4(g.zw,1.,1.),s=sin(q),c=cos(q)*H_;float h=dot(s,H_),k=a*(1.+h*.14);return vec3(a*(h+h*h*.07),k*dot(c,WX),k*dot(c,WZ));}
vec3 wv(vec2 p,float a){return wvg(p,a,wg(p+uOw-vec2(0.,uRn)));}
/* the same for spots close together: how the rows bend is looked up once */
vec4 gG_;bool gH_=false;vec3 wvq(vec2 p,float a){if(!gH_){gG_=wg(p+uOw-vec2(0.,uRn));gH_=true;}return wvg(p,a,gG_);}
float am_(float dp){return smoothstep(3.,29.,dp);}
vec3 sea_(ivec4 g,ivec2 q0,int e0,vec3 L,out vec3 W,out vec3 w){bool shal=e0>127;float dp=float(e0&127)*.25,A=am_(dp),k=.34+.66*uKd,a=0.;vec2 P0=vec2(g.x,g.z)+.5,d=vec2(uR.y,-uR.x)*uE.z;
  vec2 O_=uOw-vec2(0.,uRn);vec4 G_=wg(P0+O_);w=wvg(P0,A,G_);w=wvg(P0-d*w.x,A,G_);w=wvg(P0-d*w.x,A,G_);vec2 P=P0-d*w.x,K_=P+O_;W=vec3(P.x,SEA+w.x,P.y);int x=int(floor(K_.x)),z=int(floor(K_.y));float X=float(g.x)+uOw.x,Z=float(g.z)+uOw.y,di=float((x*3+z*5)&3)*.25-.37;
  /* what lies under it (the colour of the deep, shade, things mirrored) sways along */
  ivec2 q1=q0+ivec2(int(floor(w.y*9.+.5)),int(floor(w.x*uE.y+.5)));vec4 s1=cA(q1);if(s1.a==0.)s1=cA(q0);vec3 r=s1.rgb*255.;
  /* the deep is not one blue: wide patches of darker and greener water, in clean steps */
  float ro=vn(K_*vec2(.0105,.0152)-uT*vec2(.045,.028));{float D_=vn(K_*.0062+uT*.009)*.65+vn(K_*.0183+17.)*.35;r*=1.+clamp(floor((D_-.47)*9.+di*.9+.5),-2.,2.)*vec3(.035,.075,.05)*A;}
  float n=hs(x>>2,z>>1,7),v=w.x*.12-(w.y*L.x+w.z*L.z)*2.+w.z*.8+(n-.5)*.14;
  /* the light on them, in five clean steps: the side that faces the sun goes pale and green, the back of a wave dark */
  vec3 T_=mix(uNight,uTone[2],uKd);r=v>.74?mix(r,vec3(104.,190.,214.)*T_,.6):v>.46?mix(r,vec3(60.,146.,196.)*T_,.55):v>.2?mix(r,vec3(42.,114.,178.)*T_,.5):v>-.16?r:v>-.5?r*vec3(.84,.87,.92):r*vec3(.7,.75,.84);
  vec3 fc=mix(NF,DF_,uKd);
  /* white on the tops that are about to break, in rags */
  /* (ro: how rough it is here. Rough patches break often and trail a lace of foam behind the top, calm ones hardly ever; they wander with the wind) */
  float ck=vn(vec2(K_.y*.76-K_.x*.65,(K_.x*.76+K_.y*.65)*2.6)*.085+uT*vec2(.05,-.35)),th=mix(6.6,2.1,smoothstep(.12,.88,ro))+ck*2.6,cr=w.x-th,bk=w.y*.76+w.z*.65;
  if(cr>0.&&n>.22){a=cr>.6?.88:((x+z)&1)==0?.7:0.;}else if(ro>.4&&bk>.05&&cr>-2.6&&dp>3.5){float l_=hs(x>>1,z,21)+ck*.35+cr*.17;if(l_>1.02-ro*.28)a=.42;}
  /* on calm water: short pale strokes, here and there, that come and go */
  if(a==0.&&ro<.62&&A>.6){float s_=hs(x/7+(z&1)*3,z>>1,int(uT*.55+hs(x/7,z>>1,5)*9.)&511);if(s_>.972&&(z&1)==0)r=mix(r,vec3(120.,184.,222.)*T_,.3);}
  if(dp<=23.){if(dp<1.5+(1.+sin(uT*1.25+X*.045+Z*.07))*1.5)a=.92;else if(dp>3.5){float m=mod(dp-uT*3.1+sin((X+Z*.6)*.11+uT*.8)*1.8,9.);if(m<1.15){float b=(1.-dp/23.)*.8;if(b<.36&&((x+z)&1)==1)b=0.;a=max(a,b);}}}
  r=mix(r,fc,a);if(!shal&&v>.3){float s=uT/.46;int tk=int(s);if(hs(x>>1,z,tk&1023)>.985)r=mix(r,vec3(255.),.75*sin(fract(s)*3.1416)*(.35+.65*uKd));}
  /* the lantern on the boat shines on the waves round it */
  if(uKd<.9&&uBl.w>0.){vec3 l=uBl.xyz-W;float q=length(l),t=q/uBl.w+(float((x*3+z*5)&3)*.25-.37)*.14,b=(t<.34?.62:t<.62?.38:t<.95?.18:0.)*(1.-uKd)*clamp(.75+dot(normalize(vec3(-w.y,1.,-w.z)),l/q)*.5,.5,1.25);float gs_=hs(x>>1,z,int(uT*2.6)&511);r+=(r*(1.05+uBc/255.*.5)+uBc*.13-r)*b*.8;if(gs_>.84+t*.15)r=mix(r,uBc,min(1.,b*(gs_>.94?1.7:.9)));}
  /* a lagoon that glows from within (uLg = middle and size; Brinekin Deep, from his own picture): teal at the rim, violet in the middle, in clean rings that breathe */
  if(uLg.z>0.){float q=length(P-uLg.xy)/uLg.z+w.x*.03+sin(uT*.7+P.x*.05)*.03+(float((x*3+z*5)&3)*.25-.37)*.1;if(q<1.12){float k_=q<.24?0.:q<.42?1.:q<.6?2.:q<.78?3.:4.;vec3 c_=k_==0.?vec3(200.,146.,246.):k_==1.?vec3(170.,152.,244.):k_==2.?vec3(134.,170.,240.):k_==3.?vec3(112.,192.,222.):vec3(110.,212.,196.);r=mix(r,c_*(v>.46?1.1:v>-.16?1.:.88)*mix(.86,1.,uKd),(q>1.?.3:.66)*(1.-a*.6));if(hs(x>>1,z,int(uT*1.7+hs(x>>1,z,3)*9.)&511)>.992)r=mix(r,vec3(250.,236.,255.),.8);}}
  /* where the map ends: a bank of purple fog, in clean steps, that breathes (uFg = its sides) */
  vec2 e_=min(P-uFg.xy,uFg.zw-P);float f_=min(e_.x,e_.y);if(f_<1240.){/* (24 Dec 2026, his ask: "make the fog a little bit more obvious on the edges") thicker, further in, and in puffs with a light top */
    vec2 m_=K_/vec2(84.,62.)-uT*vec2(.035,.018);float b1=vn(m_),b2=vn(K_/27.+uT*vec2(.05,-.03)),t=1.36-f_/740.+(b1-.5)*.46+(b2-.5)*.2,lt_=b1-vn(m_-vec2(.05,.16))+(b2-.5)*.12;t=clamp(floor(t*6.+di*.8+.3)/5.,0.,1.);
    r=mix(r,mix(vec3(74.,62.,122.),vec3(158.,146.,200.),uKd)*(lt_>.07?1.16:lt_>-.06?1.:.87),t);}
  return r;}
`:'';
  const VS=`#version 300 es
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}`;
  /* a kept picture's two halves, copied as they are (over_) */
  const FCG=`#version 300 es
precision highp float;precision highp int;precision highp isampler2D;uniform isampler2D uG;uniform ivec2 uD;layout(location=0) out ivec4 G;void main(){G=texelFetch(uG,ivec2(gl_FragCoord.xy)+uD,0);}`,FCL=`#version 300 es
precision highp float;precision highp int;precision highp sampler2D;uniform sampler2D uC;uniform ivec2 uD;out vec4 C;void main(){C=texelFetch(uC,ivec2(gl_FragCoord.xy)+uD,0);}`;
  /* pass 1: what is at each art pixel: where in the world, and its colour, side, slope and texture mark. Falling blocks count as real */
  const F1=HEAD+`layout(location=0) out ivec4 G;uniform int uN;uniform vec4 uO[${MAXO}];
void main(){ivec2 px=ivec2(gl_FragCoord.xy);vec2 b=vec2(px+uCam)+.5;vec2 w=frV(vec2(PV.x+(b.x-PV.x)/SX,PV.y+(b.y-PV.y+16.-MYf+uE.y*(MYf-16.))/uE.x));vec3 o=vec3(w.x,MYf,w.y),d=fix(vec3(uR.y*uE.z,-1.,-uR.x*uE.z));float ts=MYf-SEA,t0=0.;
  vec2 a0=(vec2(0)-o.xz)/d.xz,a1=(vec2(MXf,MZf)-o.xz)/d.xz,lo=min(a0,a1),hi=max(a0,a1);float te=max(lo.x,lo.y);int ax=1;if(te>0.){t0=te;ax=lo.x>lo.y?0:2;}
  if(${PARK?'false':'LAND>.5&&uIn<.5'}){vec2 e=o.xz+d.xz*(MYf-16.);if(e.x<0.||e.y<0.||e.x>=MXf||e.y>=MZf)ts=MYf-16.;}
  /* the town's road goes on over the water, both ways (town.js) */
  bool cause=false;vec2 e2=o.xz+d.xz*(MYf-16.);bool sideway=CZ1>0.&&uIn<.5&&(e2.x<0.||e2.x>=MXf);if(sideway&&e2.y>=CZ0&&e2.y<CZ1){ts=MYf-16.;cause=true;}
  ivec3 hit;uvec2 col;bool on=false;${WIDE?'t0=0.;ax=1;':''}if(${WIDE?'true':'min(hi.x,hi.y)>t0&&t0<ts'})on=trace(o,d,t0,ts,ax,hit,col);
  if(on&&hit.y<int(SEA))on=false;
  if(uIn>.5&&!on)G=ivec4(0,-3000,0,0);else{
  /* no sea here: past the edge of the square, the ground at the edge just carries on */
  /* a hole in the ground is a pond */
  bool pond=${PARK};if(LAND>.5&&!on&&!pond){ivec3 q=ivec3(floor(o+d*(MYf-SEA)));if(q.x>=0&&q.z>=0&&q.x<int(MXf)&&q.z<int(MZf))pond=blk(ivec3(q.x>>4,0,q.z>>4))==0;}
  if((LAND>.5||cause)&&uIn<.5&&!on&&!pond){int k=15;vec3 s;for(int n=0;n<2;n++){s=o+d*(MYf-float(k)-1.);ivec3 q=ivec3(floor(s));int id=blk(ivec3(clamp(q.x>>4,0,GX-1),0,clamp(q.z>>4,0,GZ-1)));if(id==0)break;for(k=15;k>9;k--){col=cube(id,ivec3(q.x&15,k,q.z&15));if(col.r!=0u)break;}if(k==15)break;}
    if(col.r==0u){col=uvec2(${DIRT},8);k=int(SEA)-1;}on=true;ax=1;hit=ivec3(int(floor(s.x)),k,int(floor(s.z)));}
  if(!on&&sideway&&e2.y>=CZ1&&e2.y<CZ1+6.*uE.z*uR.x){on=true;hit=ivec3(int(floor(e2.x)),15-int((e2.y-CZ1)/(uE.z*uR.x)),int(CZ1)-1);col=uvec2(${STM},8);ax=2;}
  if(on)G=ivec4(hit,pack(col,faceOf(ax,d)));else{vec3 s=o+d*ts;G=ivec4(int(floor(s.x)),int(SEA)-1,int(floor(s.z)),0);}}
  float bk=keyOf(vec3(G.xyz));
  for(int i=0;i<uN;i++){vec3 org=uO[i].xyz,l0=(org-o)/d,l1=(org+16.-o)/d,ln=min(l0,l1),lx=max(l0,l1);float a=max(max(ln.x,ln.y),ln.z),z=min(min(lx.x,lx.y),lx.z);if(a>=z)continue;
    int k=a==ln.x?0:a==ln.y?1:2;ivec3 h;uvec2 q;if(!inside(o,d,max(a,0.),int(uO[i].w),ivec3(org),k,h,q))continue;float ky=keyOf(vec3(h));if(ky>bk){bk=ky;G=ivec4(h,pack(q,faceOf(k,d)));}}
}`;
  /* the see-through things: the ghost of the block you are about to place, and the flash of one that landed */
  const FH=HEAD+`layout(location=0) out ivec4 H;uniform int uN;uniform vec4 uO[${MAXO}];
void main(){ivec2 px=ivec2(gl_FragCoord.xy);vec2 b=vec2(px+uCam)+.5;vec2 w=frV(vec2(PV.x+(b.x-PV.x)/SX,PV.y+(b.y-PV.y+16.-MYf+uE.y*(MYf-16.))/uE.x));vec3 o=vec3(w.x,MYf,w.y),d=fix(vec3(uR.y*uE.z,-1.,-uR.x*uE.z));H=ivec4(0);float hk=-1e9;
  for(int i=0;i<uN;i++){vec3 org=uO[i].xyz,l0=(org-o)/d,l1=(org+16.-o)/d,ln=min(l0,l1),lx=max(l0,l1);float a=max(max(ln.x,ln.y),ln.z),z=min(min(lx.x,lx.y),lx.z);if(a>=z)continue;
    int k=a==ln.x?0:a==ln.y?1:2;ivec3 h;uvec2 q;if(!inside(o,d,max(a,0.),int(uO[i].w),ivec3(org),k,h,q))continue;float ky=keyOf(vec3(h));if(ky>hk){hk=ky;int f=faceOf(k,d);ivec2 s=spot(int(q.g)&7,f,h);H=ivec4(pack(q,f),int(ky),i+1,s.x|s.y<<6);}}
}`;
  const Cc={GRASS,GRASSK,GRASSL,SAND,SANDS2,PATH,PATHD,FLW,FLY,FLP,FLB,FLY2,PEB,SHELL,STAR};
  /* pass 2: paint and light it, the same sums as render.js. The see-through part of the picture says how near the shore each bit of sea is */
  const F2=HEAD+Object.entries(Cc).map(([k,v])=>`const int ${k}=${v};`).join('')+`
uniform isampler2D uG;uniform mediump sampler2DArray uX;uniform vec3 uL,uTone[4],uNight;uniform float uKd;uniform int uNL,uNW,uNG;uniform ivec2 uGp[8];uniform vec4 uLt[${MAXL}],uWn[16];uniform vec2 uWs;out vec4 C;
const int TU[16]=int[16](2,0,0,2,0,2,1,0,0,1,1,0,0,0,0,0),FO_[16]=int[16](0,1,0,0,1,2,1,0,0,1,0,0,0,3,0,0),PE[16]=int[16](0,0,0,0,0,1,1,0,0,2,2,0,0,0,0,0),SH[16]=int[16](0,1,1,0,1,1,2,0,0,3,3,0,0,0,0,0),SR[16]=int[16](0,1,0,0,1,2,1,0,0,1,0,0,1,0,1,0),BAY[16]=int[16](0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5);
uvec4 pal(int i){return texelFetch(uP,ivec2(i,0),0);}
int lay(int i){return int(texelFetch(uP,ivec2(i,1),0).r);}
uvec4 pal2(int i){return texelFetch(uP,ivec2(i,2),0);}
int lay2(int i){return int(texelFetch(uP,ivec2(i,3),0).r);}
int detail(int c,int x,int z){int cx=x>>3,cz=z>>3;float h=hs(cx,cz,21);if(h>.3)return 0;int lx=(x&7)-int(hs(cx,cz,22)*4.),lz=(z&7)-int(hs(cx,cz,23)*4.);if(lx<0||lz<0||lx>3||lz>3)return 0;int q=lz*4+lx,t;
  if(c==GRASS){if(h<.17){t=TU[q];return t==1?GRASSK:t==2?GRASSL:0;}if(h<.23){t=FO_[q];int k=int(hs(cx,cz,24)*4.);return t==1?(k==0?FLW:k==1?FLY:k==2?FLP:FLB):t==2?FLY2:t==3?GRASSK:0;}return 0;}
  if(c==SAND){if(h<.07){t=PE[q];return t==1?PEB:t==2?SANDS2:0;}if(h<.1){t=SH[q];return t==1?SHELL:t==2?FLP:t==3?SANDS2:0;}if(h<.112){t=SR[q];return t==1?STAR:t==2?FLY:0;}return 0;}
  if(c==PATH&&h<.2){t=PE[q];return t==1?PATH+2:t==2?PATHD:0;}return 0;}
bool occ(vec3 p,vec3 d,float m){int ax=1;ivec3 h;uvec2 c;return trace(p,d,.0,m,ax,h,c)&&dot(vec3(h)+.5-p,d)<m;}
/* WHAT IT IS MADE OF (Chris, 23 Dec 2026: "on a lot of 3d objects you've made the detail is super plain with no texture to it ... the rest of the world has texture and detail"). Wherever a thing is one flat colour, the
   stuff it is made of shows: brown is wood (grain along the long side of the board, a knot here and there), grey is stone or iron (worn patches, chips, scratches), cloth and paint get faint wear. Edges, pictures and lights stay as they are */
vec3 stuff(ivec3 p,int f,int c,vec3 col){float mx=max(col.r,max(col.g,col.b)),mn=min(col.r,min(col.g,col.b)),sat=(mx-mn)/max(mx,1.);if(mx<34.||(col.g>=col.r&&col.g>col.b&&sat>.2))return col;
  ivec3 A=f<3?ivec3(1,0,0):ivec3(0,0,1),B=f==0?ivec3(0,0,1):ivec3(0,1,0);uint u=uint(c);
  #define SM_(q) (vox(p+(q))==u?1:0)
  int a1=SM_(A)+SM_(-A),b1=SM_(B)+SM_(-B);if(a1+b1<3)return col;
  int ra=a1+SM_(A*4)+SM_(-A*4)+SM_(A*7)+SM_(-A*7),rb=b1+SM_(B*4)+SM_(-B*4)+SM_(B*7)+SM_(-B*7);bool al=ra>=rb;if((al?a1:b1)<2)return col;
  int ia=f<3?p.x:p.z,ib=f==0?p.z:p.y,ic=f==0?p.y:f<3?p.z:p.x,s=al?ia:ib,t=al?ib:ia;vec3 dk=vec3(.82,.77,.84),md=vec3(.91,.88,.92),lt=vec3(1.11,1.09,1.03);
  bool wood=col.r>col.b*1.28&&col.g<col.r*.88&&col.g>col.b*.72&&mx<236.;
  if(wood){int kx=s+int(hs(t>>2,ic,51)*24.),ks=((kx%24)+24)%24,kt=t&3;if(hs((kx-ks)/24,t>>2,ic+52)<.26&&ks<5){if((kt==1||kt==2)&&ks>0&&ks<4)return col*(ks==2?dk*.9:dk);if(kt==0&&ks>0&&ks<4)return col*lt;if((kt==3)&&ks>0&&ks<4)return col*md;}
    int o=s+int(hs(t,ic,41)*40.),L=7+int(hs(t,ic,42)*5.),k=o>=0?o/L:-1-(-1-o)/L,m=o-k*L;float h=hs(k,t,ic+43);if(m>=int(hs(k,t,ic+44)*4.)&&m<L-1){if(h<.24)return col*dk;if(h<.46)return col*md;if(h>.9)return col*lt;}return col;}
  if(sat<.24){vec3 w=vec3(1.);float n=hs(ia>>2,ib>>1,ic+61),e=hs((ia+1)>>2,(ib+1)>>1,ic+61);if(n>.72&&e>.5)w=md;else if(n<.16)w=vec3(1.05,1.05,1.04);
    int cx=ia>>3,cy=ib>>2;float h=hs(cx,cy,ic+62);if(h<.3){int lx=(ia&7)-int(hs(cx,cy,63)*5.),ly=(ib&3)-int(hs(cx,cy,64)*2.);bool lng=h<.1;if(ly==1&&lx>=0&&lx<(lng?3:2))w=mx>170.?md:dk;else if(ly==0&&lx>0&&lx<(lng?4:3))w=lt;}return col*w;}
  {int o=s+int(hs(t,ic,71)*40.),k=o>>3;float h=hs(k,t,ic+72);if((o&7)>1&&h<.13)return col*vec3(.93,.92,.95);if((o&7)<3&&h>.93)return col*vec3(1.05,1.04,1.03);}return col;}
float lamp(vec3 p,ivec2 b){float w=0.;for(int i=0;i<uNL;i++){vec3 d=uLt[i].xyz-p;float l=length(d),R=uLt[i].w;int hq=int(R)>>10;R-=float(hq<<10);if(l>=R)continue;float t=l/R+(float(BAY[(b.x&3)+((b.y&3)<<2)])/16.-.47)*.16,k=t<.3?1.:t<.58?.62:t<.9?.3:0.;if(k<=w)continue;float m=d.y>l*.7?16.:8.;if(l>m&&occ(p,d/l,l-m))continue;w=k;lc_=hq;}return w;}
float pane_(vec3 p,vec3 n){float w=0.;for(int i=0;i<uNW;i++){vec4 A=uWn[i];bool s=A.w>.5;vec2 P=s?p.zx:p.xz;float t=P.y-A.z;if(t<.6||t>150.)continue;float u=P.x-t*uWs.x,v=p.y+t*uWs.y,e=min(min(u-A.x-2.,A.x+14.-u),min(v-A.y-1.,A.y+15.-v));if(e<-.4)continue;
    vec3 L=s?vec3(-1.,uWs.y,-uWs.x):vec3(-uWs.x,uWs.y,-1.);float l=length(L);L/=l;float nd=dot(n,L);if(nd<.06)continue;float k=(e<.9?.5:1.)*(1.-t/190.)*min(1.,nd*1.7);if(k<=w||t>30.&&occ(p,L,(t-26.)*l))continue;w=k;}return w;}
${PARK?'float fld(int x,int z,int k){vec2 p=(vec2(float(x),float(z))-.5)*.5;ivec2 a=ivec2(floor(p)),m=textureSize(uF,0)-1;vec2 f=p-vec2(a);vec4 q;for(int i=0;i<4;i++){uvec4 t=texelFetch(uF,clamp(a+ivec2(i&1,i>>1),ivec2(0),m),0);q[i]=float(k==0?t.r:t.g);}return mix(mix(q.x,q.y,f.x),mix(q.z,q.w,f.x),f.y);}':'float fld(int x,int z,int k){uvec4 t=texelFetch(uF,ivec2(x,z),0);return float(k==0?t.r:t.g);}'}
bool sandAt(ivec3 c){return c.x>=0&&c.z>=0&&c.x<GX&&c.z<GZ&&(texelFetch(uW,ivec2(c.x,c.z+c.y*GZ),0).g==2u);}
float key(ivec2 p){ivec4 g=texelFetch(uG,p,0);return keyOf(vec3(g.xyz));}
void main(){ivec2 px=ivec2(gl_FragCoord.xy),b=px+uCam;ivec4 g=texelFetch(uG,px,0);int x=g.x,y=g.y,z=g.z,c=g.w&255,f=g.w>>8&7,nc=g.w>>11&7;bool tx=(g.w>>14&1)!=0,low=false;vec3 col,dy,nt;int band=2,em=0;float wl=0.;bool day=uKd>.12;vec3 T;float dp=99.;int wt=0;if(c==0&&uIn>.5){C=vec4(0.,0.,0.,0.)/255.;return;}
  if(c==0){ivec3 q=((z+((x>>3)&1)*3)%9==0&&hs(x>>2,z,1)>.5)?ivec3(${WAT.deep2}):ivec3(${WAT.deep});wt=1;
    if(${WIDE?'true':'z>=-60&&z<GZ*16+60&&x>=-60&&x<GX*16+60'}){${WIDE?'int fx=x,fz=z;over(fx,fz,16);float df=fld(fx,fz,0),':'ivec2 fc=clamp(ivec2(x,z),ivec2(0),ivec2(GX*16-1,GZ*16-1));float df=float(texelFetch(uF,fc,0).r)+2.*length(vec2(ivec2(x,z)-fc)),'}e=df/2.,wv=e+sin((float(x)+float(z)*1.7)*.23)*1.6+(hs(x>>1,z>>1,8)-.5)*3.2;dp=min(254.,df)*.5;bool ck=((x+z)&1)==1;
      if(e<1.4){q=ivec3(${WAT.foam});wt=3;}else if(wv<11.||(wv<13.&&ck)){q=hs(x>>2,z>>1,6)>.84?ivec3(${WAT.shal2}):ivec3(${WAT.shal});wt=2;}${PLC.sea?'else if(true){float D=wv+(hs(x>>3,z>>2,12)-.5)*5.;bool h2=((x+z)&1)==1;q=D<20.||(D<23.&&h2)?ivec3(64,164,206):D<31.||(D<34.&&h2)?ivec3(44,132,192):D<48.||(D<52.&&h2)?ivec3(32,106,174):D<78.||(D<83.&&h2)?ivec3(25,86,156):ivec3(20,70,138);wt=D<34.?2:1;}':''}else if(wv<24.){q=ck&&wv>21.?ivec3(${WAT.deep}):ivec3(${WAT.mid});wt=2;}else if(wv<27.&&ck)q=ivec3(${WAT.mid});}
    col=vec3(q);vec3 sp=vec3(float(x)+.5,SEA+.5,float(z)+.5);
    if(wt!=3){int ax=1;ivec3 h;uvec2 v;vec2 wob=vec2(uR.x,uR.y)*float(int[4](0,1,0,-1)[(z>>1)&3]);if(trace(sp+vec3(wob.x,.5,wob.y),vec3(uR.y*uE.z,1.,-uR.x*uE.z),0.,70.,ax,h,v)&&h.y>=int(SEA)){vec3 m=vec3((ownOf(v.g)?texelFetch(uP,ivec2(int(v.r),rowOf(v.g)),0):pal(int(v.r))).rgb);if(ownOf(v.g)&&v.r==1u)m=ground(h.x,h.z);int l=lay(int(v.r));if(l>0&&!ownOf(v.g)&&(v.g&8u)!=0u)m=texelFetch(uX,ivec3(spot(int(v.g)&7,1,h),l-1),0).rgb*255.;col=col*.6+m*.4*vec3(.8,.8,.86);wt=4;}}
    if(day&&occ(sp,uL,260.))band=0;if(uKd<.9)wl=lamp(sp+vec3(0,.5,0),b)*.7;T=uTone[band];if(band==0)T=(uTone[0]+uTone[2])*.5;dy=col*T;nt=col*uNight;}
  else{uvec4 p=pal(c);uint gg=uint(nc)|(tx?8u:0u);bool sky_=false;for(int i=0;i<uNG;i++)if(uGp[i]==ivec2(c,int(gg)))sky_=true;if(sky_){sky_=false;for(int i=0;i<uNW;i++){vec4 A=uWn[i];ivec2 P=A.w>.5?ivec2(z,x):ivec2(x,z);if(P.y<int(A.z)&&P.y>=int(A.z)-16&&P.x>=int(A.x)&&P.x<int(A.x)+16&&y>=int(A.y)&&y<int(A.y)+16)sky_=true;}}bool own=ownOf(gg);if(own){p=texelFetch(uP,ivec2(c,rowOf(gg)),0);nc=int(p.a>>4&7u);}low=own&&nc>0;int fl=int(p.a)&15,l=0;bool wet=false;if(tx)l=own?(gg==${FB}u?lay2(c):0):lay(c);float patch_=1.;
    if((fl&4)!=0&&f==0&&!own){int cc=c;if(c==GRASS){int lx=x&15,lz=z&15;ivec3 k=ivec3(x,y,z)>>4;float n=hs(x,z,5)*4.4;if((lx<4&&n>float(lx)+.6&&sandAt(k+ivec3(-1,0,0)))||(lx>11&&n>15.6-float(lx)&&sandAt(k+ivec3(1,0,0)))||(lz<4&&n>float(lz)+.6&&sandAt(k+ivec3(0,0,-1)))||(lz>11&&n>15.6-float(lz)&&sandAt(k+ivec3(0,0,1))))cc=SAND;}
      p=pal(cc);if(l>0)l=lay(cc);if(cc==GRASS){float X=float(x),Z=float(z),w=sin(X*.071+sin(Z*.052)*2.1)+sin(Z*.093+X*.031)+(hs(x>>1,3,z>>1)-.5)*.5;patch_=w>.95?1.05:w<-.95?.94:1.;}
      if((y&15)==15){int q=detail(cc,x,z);if(q!=0){p=pal(q);l=0;patch_=1.;}if(cc==SAND&&y==15&&x>=0&&z>=0&&x<GX*16&&z<GZ*16&&fld(x,z,1)/2.+(hs(x>>1,z>>1,31)-.5)*3.<5.5)wet=true;}}
    col=l>0?texelFetch(uX,ivec3(spot(nc,f,ivec3(x,y,z)),l-1),0).rgb*255.*patch_:vec3(p.rgb);if(l==0&&(fl&15)==0&&!low&&nc==0)col=stuff(ivec3(x,y,z),f,c,col);if(own&&(fl&4)!=0)col=ground(x,z)*(f==0||nc==5?1.:.78);if(wet)col*=vec3(.84,.83,.86);
    vec3 fn=f==0?vec3(0,1,0):f==1?vec3(0,0,1):f==2?vec3(0,0,-1):f==3?vec3(1,0,0):vec3(-1,0,0),n=fn;
    if(nc>=1&&nc<=4){vec3 s=nc==1?vec3(0,.707,.707):nc==4?vec3(0,.707,-.707):nc==2?vec3(-.707,.707,0):vec3(.707,.707,0);if(dot(s,fn)>.3)n=s;}else if(nc==6){n=normalize(vec3(float(x&15)-7.5,float(y&15)-4.,float(z&15)-7.5));n.y=max(n.y,.1);}
    if(nc==5)n=vec3(0.,1.,0.);else if(low)n=nc>2?vec3(nc==3?-.67:.67,.74,0.):vec3(nc==1?-.39:.39,.92,0.);   /* a gentle roof is lit as one smooth sheet, not step by step */
    vec3 q=vec3(float(x),float(y),float(z))+.5+n*(low&&nc<5?3.6:1.6);em=(fl&1)!=0?1:(fl&2)!=0?2:(fl&8)!=0?3:0;bool away=false;
    if(day&&em==0){float nd=dot(n,uL);band=nd<=.03?0:nd>(low&&nc<5?.8:.6)?3:nd>.27?2:1;if(band==0&&f!=0)away=true;else if(band!=0&&occ(q,uL,260.))band=0;}
    ivec3 u=ivec3(x,y,z);
    if(low){}else if(f==0){if((vox(u+ivec3(0,1,-1))|vox(u+ivec3(-1,1,0))|vox(u+ivec3(1,1,0))|vox(u+ivec3(0,1,1)))!=0u)col*=vec3(.84,.82,.9);}
    else{ivec3 m=ivec3(fn);if((vox(u+m+ivec3(0,1,0))|vox(u+m+ivec3(0,2,0))|vox(u+m*2+ivec3(0,3,0)))!=0u)col*=vec3(.8,.78,.88);}
    if(uKd<.9&&em==0)wl=lamp(q,b);T=uTone[band];if(away)T=mix(uTone[0],uTone[1],.62);
    if(em==1){dy=col*vec3(.97,.95,.86);nt=vec3(255.,col.g*1.02,col.b*1.25);}else if(em==2){dy=col*uTone[max(2,band)];nt=uIn>.5?mix(vec3(46.,58.,104.),vec3(104.,122.,176.),clamp((col.g-150.)/100.,0.,1.)):vec3(255.,212.,128.);}else if(em==3){dy=nt=col;}
    else{dy=col*T;nt=col*uNight*(f==0||low?1.:.86);if(wl>0.)nt+=(lit_(col)-nt)*wl;if(uNW>0){float pw=pane_(q,fn);dy+=(col*vec3(.5,.42,.24)+vec3(16.,13.,5.))*pw;nt+=(col*vec3(.13,.17,.3)+vec3(3.,5.,12.))*pw;}if(sky_)dy=mix(vec3(128.,188.,232.),vec3(238.,249.,255.),clamp((col.b-96.)/128.,0.,1.));}}
  if(c==0&&wl>0.)nt+=(lit_(col)-nt)*wl;
  vec3 r=clamp(mix(nt,dy,uKd),0.,255.);
  float ky=keyOf(vec3(g.xyz))+(low?(nc==5?10.:nc>2?44.:16.):6.);if(em!=1&&((px.x>0&&key(px+ivec2(-1,0))>ky)||(px.x<uSize.x-1&&key(px+ivec2(1,0))>ky)||(px.y>0&&key(px+ivec2(0,-1))>ky)||(px.y<uSize.y-1&&key(px+ivec2(0,1))>ky)))r*=vec3(.52,.48,.66);
  C=vec4(clamp(r,0.,255.)/255.,wt>0?float(1+int(min(dp,30.)*4.)+(wt>2?128:0))/255.:0.);}`;
  /* pass 3, onto the screen: the kept picture, the sea moving over it, your shadow, the ghost */
  /* THE LAKE OPENS (31 Dec 2026, Chris: "I want to make sure it has such a cool animation when the lake opens up"; parklake.js moves it). Two steel leaves slide apart under a hand of water, and through the gap you look down,
     with real depth, on a town. uHo: x0 x1 z0 z1 of the way in. uHp: how far open, how many of its lamps are lit, the line of light before it opens, how hard the water shakes. d: how far a look goes sideways for every step down */
  const HOLE=PARK?`
uniform vec4 uHo,uHp;
const float LID=30.,DEEP=330.;
float roofY(vec2 p,out vec2 id,out vec2 q){id=floor(p/vec2(104.,92.));q=p-id*vec2(104.,92.);float h=hs(int(id.x),int(id.y),301);if(h<.1||q.x<38.||q.x>90.||q.y<30.||q.y>68.)return 0.;float two=h>.55?16.:0.;if(q.x>78.)return q.y>40.?20.+(14.-abs(q.y-54.))*.6:0.;return 26.+two+(19.-abs(q.y-49.))*.85;}
vec2 lampAt(vec2 p){vec2 i=floor(p/vec2(104.,92.));return i*vec2(104.,92.)+vec2(29.,25.);}
float isLit(vec2 L){vec2 c=vec2((uHo.x+uHo.y)*.5,uHo.z-DEEP*.62);return step(length(L-c)/520.+hs(int(L.x),int(L.y),302)*.12,uHp.y*1.1-.02);}
bool hole_(ivec3 g,inout vec3 r){vec3 P=vec3(float(g.x)+.5,SEA,float(g.z)+.5);float cx=(uHo.x+uHo.y)*.5,hw=(uHo.y-uHo.x)*.5*uHp.x,ax=abs(P.x-cx),ez=min(P.z-uHo.z,uHo.w-P.z),e=min(hw-ax,ez);float k=.34+.66*uKd;int tk=int(uT*9.);
  /* the seam: a thread of warm light where it is going to part */
  if(uHp.x<.004){if(ez<0.||uHp.z<=0.)return false;float w=1.+uHp.z*2.4,gl=max(0.,1.-ax/(10.+46.*uHp.z))*uHp.z;if(ax<w&&ez>(1.-uHp.z)*(uHo.w-uHo.z)*.5){r=vec3(255.,236.,176.);return true;}float rp=step(.86,fract(ax/13.-uT*1.6))*uHp.w*max(0.,1.-ax/150.);r=mix(r,vec3(214.,240.,255.)*k,rp*.6)+vec3(150.,104.,36.)*gl*gl*.8;return true;}
  if(e<0.){if(e<-17.||ez<-17.)return false;/* the rim of the lid, then water that runs to the edge and over */
    if(e>-6.){float a=(hw-ax<ez)?P.z:P.x;bool rv=mod(a,18.)<3.&&e<-2.&&e>-5.;r=(e>-1.6?vec3(196.,206.,216.):rv?vec3(206.,212.,220.):mod(a,54.)<1.5?vec3(48.,54.,70.):vec3(104.,114.,132.))*k;if(hs(g.x>>1,g.z>>1,tk)>.72)r=mix(r,vec3(210.,236.,248.)*k,.65);return true;}
    float n=hs(int(P.x*.5),int(P.z*.5),tk);if(n>.45+(-e-6.)*.05)r=mix(r,vec3(232.,246.,255.)*k,.72);return true;}
  vec2 d=vec2(uR.y,-uR.x)*uE.z;float tz=(P.z-uHo.z)/max(.02,-d.y),sx=d.x>0.?cx+hw:cx-hw,tx=abs(d.x)<.002?1e5:(sx-P.x)/d.x;float t1=min(tz,tx);vec2 w1=P.xz+d*t1;float along=tz<tx?w1.x:w1.y;
  if(t1<LID){/* how thick it is */float y=t1;bool rib=mod(along,36.)<5.;r=(y<3.?vec3(150.,160.,174.):rib?vec3(88.,96.,114.):mod(y,10.)<1.4?vec3(34.,38.,54.):vec3(60.,66.,84.))*(.5+.5*k);if(rib&&mod(y,10.)>4.&&mod(y,10.)<6.5&&mod(along,36.)>1.5&&mod(along,36.)<4.)r*=1.6;if(hs(int(along*.5),int((y-uT*70.)*.16),303)>.6)r=mix(r,vec3(176.,216.,236.)*k,.5);return true;}
  /* down there */
  vec3 amb=vec3(.105,.15,.25)+vec3(.12,.15,.16)*uKd,c=vec3(0.);float t=DEEP-66.,tt=DEEP;int m=0;vec2 id,q,p;float y=0.,ry=0.;for(int i=0;i<34;i++){p=P.xz+d*t;y=DEEP-t;ry=roofY(p,id,q);if(ry>=y){m=ry-y>4.2?2:1;tt=t;break;}vec2 lp=lampAt(p);if(distance(p,lp)<2.2&&y<25.){m=y>20.?4:3;tt=t;break;}t+=2.;if(t>=DEEP)break;}
  if(m==0){p=P.xz+d*DEEP;y=0.;ry=roofY(p,id,q);bool rd=q.x<20.||q.y<18.;c=rd?((abs(q.x-10.)<1.&&q.y>20.&&mod(q.y,16.)<8.||abs(q.y-9.)<1.&&q.x>22.&&mod(q.x,16.)<8.)?vec3(120.,120.,126.):vec3(52.,54.,66.)):(q.x<24.||q.y<22.)?vec3(104.,104.,112.):hs(int(p.x)>>1,int(p.y)>>1,304)>.8?vec3(64.,86.,72.):vec3(50.,72.,64.);if(q.x>62.&&q.x<68.&&q.y>68.)c=vec3(110.,96.,92.);if(rd&&hs(int(p.x)>>3,int(p.y)>>2,305)>.86)c=c*1.5+vec3(8.,16.,26.);}
  else if(m==1){float h=hs(int(id.x),int(id.y),306);c=h<.3?vec3(150.,72.,66.):h<.55?vec3(82.,98.,136.):h<.78?vec3(74.,112.,98.):vec3(110.,84.,120.);c*=mod(ry,5.)<1.4?.72:1.;c*=q.y>49.?1.08:.78;if(abs(q.y-49.)<1.6&&q.x<78.)c*=1.3;}
  else if(m==2){float a=q.x-38.;bool win=mod(a,13.)>3.5&&mod(a,13.)<10.5&&(y>7.&&y<16.||y>24.&&y<33.)&&a>1.&&a<40.;float hh=hs(int(id.x)*7+int(a/13.),int(id.y)*5+(y>20.?1:0),307);c=mod(y,4.)<1.?vec3(120.,116.,122.):vec3(150.,146.,148.);if(win){bool on=hh<.34&&uHp.y>.35+hh*1.7;c=on?vec3(255.,206.,112.):vec3(30.,38.,62.);if(on){r=c;tt=DEEP;t1=min(t1,9e4);amb=vec3(1.);}}}
  else c=m==4?vec3(255.,232.,170.):vec3(46.,50.,66.);
  vec2 pp=P.xz+d*tt;vec3 li=amb;for(int a=-1;a<2;a++)for(int b=-1;b<2;b++){vec2 L=lampAt(pp+vec2(float(a)*104.,float(b)*92.));float on=isLit(L);if(on<.5)continue;float D=length(vec3(pp-L,(y-12.)*.7));li+=vec3(1.3,.92,.46)*(D<16.?1.5:D<28.?1.05:D<42.?.66:D<56.?.34:D<70.?.14:0.);}
  if(m==4)li=isLit(lampAt(pp))>.5?vec3(1.):amb;
  /* somebody down there is running, with a light */
  if(uHp.y>.98){vec2 h=vec2(cx+62.-mod(cx+62.,104.)+10.,uHo.z-DEEP*.4-mod(uT*21.,420.));float D=distance(pp,h);if(D<2.2&&m==0)c=vec3(255.,240.,190.),li=vec3(1.);else if(D<26.)li+=vec3(.9,.7,.42)*(D<12.?.8:.34);}
  r=min(c*li,vec3(255.));if(m!=4)r=mix(r,vec3(18.,34.,58.)*(.7+.6*uKd),.12);
  /* the lake pours in all round: ropes of water that come apart on the way down */
  if(t1<tt){float dn=t1-LID,cl=floor(along*.5),v=hs(int(cl),3,308),s=fract((dn*.5-uT*(118.+v*50.)+v*97.)/(34.+v*30.)),fd=clamp(1.-dn/(120.+v*120.),0.,1.);float al=(v>.52?(s<.55?.55:.14):(s<.2?.24:0.))*fd*fd;r=mix(r,vec3(150.,202.,232.)*(.42+.5*uKd)+vec3(26.,22.,10.)*uHp.y,al);if(dn<5.)r=mix(r,vec3(214.,238.,250.)*k,.6);}
  /* the drops that fall through the middle */
  float dr=hs(g.x,int((float(g.z)-uT*160.)*.12),309);if(dr>.9965)r=mix(r,vec3(190.,226.,244.),.5);return true;}`:'';
  /* THE AIR OF THE GLOWWOOD (2 Jan 2027, Chris: "it should feel alive or misty ... some atmospheric lighting or fog that won't lag out the game"). Worked out from where every dot of the picture lies in the world, in the one
     pass that puts the picture on the screen anyway, so it costs next to nothing and belongs to the ground, not to the glass. Mist lies low and drifts, the trees stand out of it; far off everything goes soft; by day the sun
     comes down between the crowns. uMs (window.MIST3, place-wood.js): r how golden the light is there, g how thick the mist may lie, b how much sky there is. People are drawn after this, so they always stand clear of it */
  /* A STREAM THAT FLOWS (2 Jan 2027, Chris: "make sure the water is flowing nicely"), only where PLC.mist is. uFl (place-wood.js gwFlow): r how far along the bed this spot lies, counted in time, so the same water is stretched and quick where
     the bed is fast; g how far from its middle; b how wild; a how still (the spring, the pond). Everything on it is a whole cube of the world */
  const FLOWC=PLC.mist?`
uniform sampler2D uFl;
vec3 flow_(vec3 r,ivec3 g,float dp,bool shal){float X=float(g.x)+.5,Z=float(g.z)+.5,t=uT*30.,n=1.-uKd;vec4 F=texture(uFl,vec2(X,Z)/vec2(MXf,MZf));float U=F.r+Z,V=F.g,W=F.b,K=F.a;
  vec3 wh=mix(vec3(176.,178.,255.),vec3(240.,252.,255.),uKd),lt=mix(vec3(140.,150.,250.),vec3(150.,228.,226.),uKd),dk=mix(vec3(46.,44.,142.),vec3(38.,128.,188.),uKd);
  /* long soft streaks, each in its own lane, some quicker than others */
  float v=V+1.6*sin(U*.06+uT*.5)+.9*sin(U*.17-uT*.9);int l=int(floor(v*.55+200.));float h=hs(l,3,401),w=U-t*(.82+.36*h)+h*311.,c=floor(w/44.),m=w-c*44.,e=hs(int(c)+4000,l,402),L=8.+22.*e;
  if(e>mix(.6,.36,W)&&m<L){float q=min(m,L-m)/L;r=mix(r,lt,(1.-K)*(.34+.5*min(1.,q*3.)));if(m>L-3.&&e>.72)r=mix(r,wh,(1.-K)*.8);}else if(e<.3&&m<30.)r=mix(r,dk,(1.-K)*mix(.6,.4,uKd));
  /* bits of foam riding along: a few on quiet water, a boil of them where it is wild */
  float w2=U-t*1.08;ivec2 q2=ivec2(floor(w2*.4)+4000.,int(floor(V*.5+2.*sin(w2*.05))+200.));float f2=hs(q2.x,q2.y,403);if(f2>1.-.035*(1.-K)-.46*W*W)r=mix(r,wh,.55+.45*W);
  float w3=U-t*.72;if(W>.25&&hs(int(floor(w3*.22))+4000,int(floor(V*.34))+200,404)<W*.5)r=mix(r,wh,.5);
  /* along the banks and round every stone: a rim that comes and goes, with pieces torn off it */
  float b=hs(int(floor((U-t*.55)*.16))+4000,V>0.?1:0,405);if(dp<1.1+1.1*b+W*1.4)r=mix(r,wh,.86);else if(dp<2.4+2.2*b&&((g.x+g.z)&1)==0&&b>.35)r=mix(r,wh,.6);
  /* still water: rings that open slowly. The spring wells up quicker */
  if(K>.02){float sp=Z<160.?.62:.2;for(int i=0;i<3;i++){float T_=uT*sp+float(i)*.37,k=floor(T_),f=T_-k;vec2 C_=vec2(X,Z)-.5,cl=floor(C_/vec2(34.,26.)),o=(cl+.5+.5*vec2(hs(int(cl.x)+int(k),int(cl.y),406+i)-.5,hs(int(cl.x),int(cl.y)+int(k),409+i)-.5))*vec2(34.,26.);float d=length((C_-o)*vec2(1.,1.16));if(hs(int(cl.x)+int(k)*3,int(cl.y),412+i)<.62&&abs(d-f*12.)<.62)r=mix(r,wh,(1.-f)*.75*min(1.,K*1.6));}}
  /* glints: white by day, amber and lilac at night, sitting on the water as it goes by */
  float w4=U-t*.9;ivec2 s=ivec2(floor(w4*.5)+4000.,int(floor(V*.5))+200);float gs=hs(s.x,s.y,407);if(gs>mix(.97,.985,uKd)){float tw=.5+.5*sin(uT*3.4+gs*4000.);r=mix(r,uKd>.5?vec3(255.):hs(s.y,s.x,408)>.45?vec3(255.,186.,96.):vec3(206.,166.,255.),tw*(1.-.5*K));}
  return r;}`:'';
  const MISTC=PLC.mist?`
uniform sampler2D uMs;uniform float uDk;
vec3 air_(vec3 r,vec3 P,ivec2 px,vec3 L){vec2 k=uE.z*vec2(-uR.y,uR.x),q=P.xz+k*max(0.,24.-P.y);float t=uT,n=1.-uKd;vec4 m=texture(uMs,q/vec2(MXf,MZf));
  float a=sin(q.x*.019+t*.13+sin(q.y*.016-t*.08)*1.7),b=sin(q.y*.031-q.x*.012+t*.19+a*1.3),c=sin((q.x*.8+q.y)*.061-t*.26+b*1.1),w=smoothstep(.2,.95,.5+.24*a+.17*b+.09*c),
    low=clamp((44.-P.y)/30.,0.,1.);low*=low*(3.-2.*low);/* what glows golden shines through it */float th=m.g*low*(.2+.8*w),gw_=1.-.85*n*smoothstep(.16,.34,(r.r-r.b)/255.)*smoothstep(.6,.85,r.r/255.);th*=gw_;
  float far=clamp((float(uSize.y)*.5-float(px.y)-(P.y-16.)*.55)/300.+.12,0.,1.)*gw_;
  vec3 lil=vec3(150.,126.,232.),gold=vec3(255.,186.,96.),mc=mix(mix(mix(lil,gold,clamp(m.r*1.7,0.,.9)),mix(vec3(196.,224.,208.),vec3(238.,230.,196.),m.b*.6),uKd),mix(vec3(226.,136.,158.),vec3(255.,186.,112.),clamp(m.b*.6+m.r*.6,0.,1.)),uDk*.85);
  float gd=clamp((21.-P.y)/3.,0.,1.)*n*(1.-.8*m.r),gr=dot(r,vec3(.3,.5,.2));r=mix(r,mix(vec3(gr*1.04+8.,gr*.84+4.,gr*1.62+18.),vec3(gr*1.3+12.,gr*.88+4.,gr*1.14+10.),uDk),gd*.62);
  /* what is bright already gets little of it, or gold would bleach to lemon */float mx=1.-.9*max(r.r,max(r.g,r.b))/255.;r+=vec3(196.,128.,52.)*mx*m.r*m.r*n*clamp((70.-P.y)/50.,.25,1.)*(.42+.2*w);
  r=mix(r,mix(mix(vec3(104.,84.,186.),vec3(150.,190.,180.),uKd),vec3(224.,132.,150.),uDk*.85),far*mix(.28,.24,uKd)+.05*n+.04*uDk);
  r=mix(r,mc,th*(mix(.46,.3,uKd)+uDk*.12));
  if(uKd>.3){float s=0.;for(int i=0;i<4;i++){float h=8.+float(i)*17.;if(P.y+h>104.)break;vec3 Q=P+vec3(k.x,1.,k.y)*h;vec2 p=Q.xz-L.xz/max(.2,L.y)*(Q.y-16.);float z=.5+.27*sin(p.x*.047+sin(p.y*.021)*1.9+t*.02)+.23*sin(p.y*.052-p.x*.018+1.3);s+=smoothstep(.74,.96,z)*(1.-h/120.);}r+=mix(vec3(255.,222.,156.),vec3(255.,166.,96.),uDk)*s*m.b*.085*(1.-.8*max(r.r,max(r.g,r.b))/255.)*(uKd-.3)*(1.43+uDk);}
  return r;}`:'';
  const F3=HEAD+`uniform isampler2D uG,uH;uniform sampler2D uC;uniform mediump sampler2DArray uX;uniform ivec2 uOrg,uGS;uniform vec3 uTone[4],uNight;uniform float uKd,uT;uniform vec2 uOm[${MAXO}];uniform int uHas;uniform ivec4 uMark;uniform vec3 uSq,uL;uniform vec4 uMe[16],uMl[32];uniform vec2 uMh[16];uniform int uMn;out vec4 C;${OPEN+OPENC+SEAW+HOLE+FLOWC+MISTC}
bool occ(vec3 p,vec3 d,float m){int ax=1;ivec3 h;uvec2 c;return trace(p,d,.0,m,ax,h,c)&&dot(vec3(h)+.5-p,d)<m;}
/* PEOPLE THROW REAL SHADOWS (Chris, 23 Dec 2026: "the players and NPCs also dont have shadows matching the scene"): a big round head on a small body, in the way of the sun by day and of the nearest lamps by night,
   so it lies the same way, as long and as dark, as the shadow of the post beside them, bends up a wall and stops where there is shade already. uMe: feet and half width, uMh: how tall and how far off the ground, uMl: two lamps each */
bool egg(vec3 p,vec3 d,vec3 c,vec3 R){vec3 o=(p-c)/R,e=d/R;float a=dot(e,e),b=dot(o,e),k=b*b-a*(dot(o,o)-1.);return k>=0.&&sqrt(k)>b;}
bool who(int i,vec3 Q,vec3 d){vec4 m=uMe[i];float h=uMh[i].x;vec3 f=m.xyz+vec3(0.,uMh[i].y,0.),c=f+vec3(0.,h*.5,0.)-Q;float t=dot(c,d);if(t<-h||dot(c,c)-t*t>h*h*.6+m.w*m.w)return false;
  return egg(Q,d,f+vec3(0.,h*.68,0.),vec3(m.w,h*.33,m.w*.9))||egg(Q,d,f+vec3(0.,h*.26,0.),vec3(m.w*.68,h*.36,m.w*.6));}
void main(){ivec2 px=ivec2(int(gl_FragCoord.x),uSize.y-1-int(gl_FragCoord.y)),q0=px+uCam-uOrg;ivec4 g=gA(q0);vec4 s0=cA(q0);vec3 r=s0.rgb*255.;int x=g.x,y=g.y,z=g.z,e0=int(s0.a*255.+.5);
  if(e0>0&&(g.w&255)==0){e0--;${PLC.sea?'vec3 W_,w_;r=sea_(g,q0,e0,uL,W_,w_);}else if(false){':''}${PARK?'if(uHp.x>0.&&hole_(g.xyz,r)){}else{':'{'}bool shal=e0>127;float dp=float(e0&127)*.25,k=.34+.66*uKd,a=0.,X=float(x),Z=float(z);${PLC.mist?'if(true){r=flow_(r,g.xyz,dp,shal);}else':''}{vec3 fc=vec3(238.*k*(.6+.4*uKd),250.*k*(.66+.34*uKd),255.*k);
    if(dp<=23.){if(dp<1.5+(1.+sin(uT*1.25+X*.045+Z*.07))*1.5)a=.92;else if(dp>3.5){float m=mod(dp-uT*3.1+sin((X+Z*.6)*.11+uT*.8)*1.8,9.);if(m<1.15){a=(1.-dp/23.)*.8;if(a<.36&&((x+z)&1)==1)a=0.;}}}
    r=mix(r,fc,a);if(!shal){float s=uT/.46;int tk=int(s);if(hs(x>>1,z,tk&1023)>.9965)r=mix(r,vec3(255.),.6*sin(fract(s)*3.1416)*(.3+.7*uKd));}}}}
  else{int f=g.w>>8&7;vec3 fn=f==0?vec3(0,1,0):f==1?vec3(0,0,1):f==2?vec3(0,0,-1):f==3?vec3(1,0,0):vec3(-1,0,0),Q=vec3(g.xyz)+.5+fn*.7;bool sh=false;float nd=dot(fn,uL);
    vec3 cd=uL,cf=vec3(1.);float cm=0.;
    if(uKd>.12&&nd>.03)for(int i=0;i<uMn;i++)if(who(i,Q,uL)){cm=260.;cf=mix(vec3(1.),uTone[0]/uTone[nd>.6?3:nd>.27?2:1],uKd);sh=true;break;}
    if(uKd<.9&&(!sh||uKd<.5)){float bw=0.;for(int i=0;i<uMn*2;i++){vec4 L=uMl[i];int hq=int(L.w)>>10;float R=L.w-float(hq<<10);if(R<1.)continue;vec4 me_=uMe[i>>1];if(distance(me_.xz,Q.xz)>70.)continue;float H_=me_.y+uMh[i>>1].y+uMh[i>>1].x*4.4;vec3 D=normalize(vec3(L.x,max(L.y,H_),L.z)-Q);float w=1.-smoothstep(.15,.95,distance(L.xyz,me_.xyz+vec3(0.,14.,0.))/R);if(w<=bw+.02||dot(D,fn)<.05||f!=0&&L.y<H_||!who(i>>1,Q,D))continue;
        lc_=hq;vec3 a=lit_(vec3(140.))/140.,g_=(1.-uKd)*max(a-uNight,vec3(0.))*w;bw=w;cf=1.-vec3(.55,.57,.42)*g_/(uKd*(uTone[0]+uTone[2])*.5+(1.-uKd)*uNight+g_);cd=D;cm=max(1.,length(me_.xz-Q.xz)-me_.w);sh=false;}}
    /* one look, whether it is shade already. By a lamp: only whether something stands between this spot and the person, so a post beside you never cuts pieces out of your shadow (seen: who the lamp can see at all) */
    if(cm>0.){if(occ(Q+fn*.9,cd,cm))sh=false;else r*=cf;}
    if(f==0&&!sh)for(int i=0;i<uMn;i++)if(uMh[i].y<4.&&abs(float(y)+1.-uMe[i].y)<1.5){vec2 d=vec2(float(x),float(z))+.5-uMe[i].xz;if(dot(d,d)<uMe[i].w*uMe[i].w*.6){r*=mix(vec3(.71,.68,.9),vec3(.82,.79,.96),uKd);break;}}
    if(f==0&&uMark.w>0&&y==uMark.y&&(x>>4)==uMark.x&&(z>>4)==uMark.z){int i=x&15,j=z&15;if(i>0&&j>0&&i<15&&j<15)r*=vec3(.74,.72,.86);}}
  ${PLC.mist?'r=air_(r,vec3(g.xyz)+.5,px,uL);':''}
  if(uHas>0){ivec4 h=texelFetch(uH,px,0);if(h.z>0){float ky=keyOf(vec3(g.xyz));vec2 m=uOm[h.z-1];bool own=(h.x>>11&15)==15;uint hg=uint(h.x>>11&15);bool ph=${PARK?'!own&&ownOf(hg)':'false'};uvec4 p=texelFetch(uP,ivec2(h.x&255,ph?rowOf(hg):own?2:0),0);int fc=h.x>>8&7,fl=int(p.a)&15,l=ph?0:int(texelFetch(uP,ivec2(h.x&255,own?3:1),0).r);vec3 q=(h.x>>14&1)!=0&&l>0?texelFetch(uX,ivec3(h.w&63,h.w>>6,l-1),0).rgb*255.:vec3(p.rgb);float gk=float(h.y);
    if(gk<ky-1.5){if(m.x>1.5&&((px.x+px.y)&3)==0)r=r*.5+vec3(110.,110.,120.);}
    else{vec3 tt=mix(uNight*(fc==0?1.:.86),fc==0?uTone[2]:fc==1?uTone[2]:uTone[1],uKd);if(!ph&&(fl&9)==0)q*=tt;if(m.x<1.5)q=mix(q,vec3(255.),m.y);else if(m.x>2.5)q=vec3(q.r*.45+140.,q.g*.4,q.b*.4);
      bool ed=(px.x>0&&texelFetch(uH,px+ivec2(-1,0),0).z==0)||(px.x<uSize.x-1&&texelFetch(uH,px+ivec2(1,0),0).z==0)||(px.y>0&&texelFetch(uH,px+ivec2(0,-1),0).z==0)||(px.y<uSize.y-1&&texelFetch(uH,px+ivec2(0,1),0).z==0);if(ed)q*=vec3(.52,.48,.66);
      r=mix(r,q,m.x<1.5?1.:m.y);}}}
  /* the yellow square: the very face the block will sit on, drawn over the ghost ("so it makes it a bit easier to see"). Red if it cannot go there */
  if(uMark.w>0){vec2 b=vec2(px+uCam)+.5,w=frV(vec2(PV.x+(b.x-PV.x)/SX,PV.y+(b.y-PV.y+16.-MYf+uE.y*(MYf-16.))/uE.x));vec3 o=vec3(w.x,MYf,w.y),d=fix(vec3(uR.y*uE.z,-1.,-uR.x*uE.z));int a=int(uSq.x);float t=(uSq.y-o[a])/d[a];vec3 P=o+d*t;ivec3 i=ivec3(floor(P))-ivec3(uMark.x*16,uMark.y+1,uMark.z*16);
    ivec2 e=a==0?i.yz:a==1?i.xz:i.xy;if(e.x>=0&&e.y>=0&&e.x<16&&e.y<16&&(e.x<2||e.y<2||e.x>13||e.y>13))r=mix(r,uSq.z>0.?vec3(255.,210.,94.):vec3(228.,84.,79.),uE.x*P.y+uE.y*toV(P.xz).y>keyOf(vec3(g.xyz))-3.?1.:.6);}
  C=vec4(clamp(r,0.,255.)/255.,1.);}`;
  /* dust, smoke, sparks, bits of broken block: one square each, tested against pass 1 */
  const VP=`#version 300 es
precision highp float;layout(location=0) in vec4 aP;layout(location=1) in vec4 aC;layout(location=2) in vec2 aK;uniform vec2 uR;uniform vec3 uE;uniform float uWd;uniform ivec2 uCam,uSize;const vec2 PV=vec2(${PVX}.,${PVZ}.);out vec4 vC;flat out vec2 vK;
void main(){vec2 p=aP.xz-PV;p=vec2(uR.x*p.x+uR.y*p.y,-uR.y*p.x+uR.x*p.y)+PV;vec2 s=floor(vec2(PV.x+(p.x-PV.x)*uWd,PV.y+uE.x*(p.y-PV.y)-uE.y*(aP.y-16.)-16.+${MY}.)+.5)-vec2(uCam);float k=mod(aP.w,2.)*.5;s+=k;gl_Position=vec4(s.x/float(uSize.x)*2.-1.,1.-s.y/float(uSize.y)*2.,0,1);gl_PointSize=aP.w;vC=aC;vK=vec2(uE.x*aP.y+uE.y*p.y+aK.x,aK.y);}`;
  const FP=HEAD+`uniform isampler2D uG;uniform sampler2D uC;uniform ivec2 uOrg,uGS;in vec4 vC;flat in vec2 vK;out vec4 C;${OPEN}void main(){ivec2 px=ivec2(int(gl_FragCoord.x),uSize.y-1-int(gl_FragCoord.y));if(vK.y>.5&&((px.x+px.y)&1)==1)discard;ivec4 g=gA(px+uCam-uOrg);if(vK.x<keyOf(vec3(g.xyz)))discard;C=vC;}`;

  /* things that drive (actors.js): a little model of tiny cubes turned any way it likes, drawn over the kept picture. It hides behind the world, throws a shadow on it,
     and at night its lamps light the road. So nothing has to be drawn again when a car goes by */
  const FV=HEAD+`uniform isampler2D uG;uniform sampler2D uC;uniform ivec2 uOrg,uGS;uniform highp usampler3D uV;uniform highp usampler2D uQ;uniform vec3 uPos,uL,uTone[4],uNight;uniform vec2 uHd;uniform mat3 uM;uniform float uMine,uFd;uniform vec4 uTi;uniform vec3 uPv;uniform ivec3 uS;uniform float uKd,uLmp,uBr,uJk;uniform int uRow,uPh,uNL,uPt;uniform vec2 uOf;uniform ivec2 uAt,uRg;uniform vec4 uLt[8];out vec4 C;${OPEN+OPENC+(PLC.sea?'uniform float uT;'+SEAW:'')}
const int BAY[16]=int[16](0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5);
vec3 dL(vec3 p){return uM*p;}
vec3 pL(vec3 p){return uM*(p-uPos)+uPv;}
bool vt(vec3 o,vec3 d,out float t,out int ax,out int col){d=fix(d);vec3 S=vec3(uS),iv=1./d,a=-o*iv,b=(S-o)*iv,lo=min(a,b),hi=max(a,b);t=max(max(lo.x,lo.y),max(lo.z,0.));float te=min(hi.x,min(hi.y,hi.z));ax=t==lo.x?0:t==lo.y?1:2;col=0;if(t>=te)return false;
  ivec3 st=ivec3(sign(d)),p=clamp(ivec3(floor(o+d*(t+1e-3))),ivec3(0),uS-1);vec3 tm=(vec3(p+max(st,0))-o)*iv,td=abs(iv);
  for(int i=0;i<240;i++){col=int(texelFetch(uV,p,0).r);if(col!=0)return true;if(tm.x<tm.y&&tm.x<tm.z){t=tm.x;p.x+=st.x;tm.x+=td.x;ax=0;}else if(tm.y<tm.z){t=tm.y;p.y+=st.y;tm.y+=td.y;ax=1;}else{t=tm.z;p.z+=st.z;tm.z+=td.z;ax=2;}
    if(p.x<0||p.y<0||p.z<0||p.x>=uS.x||p.y>=uS.y||p.z>=uS.z)return false;}return false;}
bool occ(vec3 p,vec3 d,float m){int ax=1;ivec3 h;uvec2 c;return trace(p,d,.0,m,ax,h,c)&&dot(vec3(h)+.5-p,d)<m;}
vec3 orgOf(vec2 b){vec2 w=frV(vec2(PV.x+(b.x-PV.x)/SX,PV.y+(b.y-PV.y+16.-MYf+uE.y*(MYf-16.))/uE.x));return vec3(w.x,MYf,w.y);}
float ky(vec3 p){return uE.x*p.y+uE.y*toV(p.xz).y;}
/* uPt 0: what it does to the ground (shadow, lamps). 1: the thing itself, on a small picture of its own whose pixels are fixed to IT, not to the map */
void main(){ivec2 b0=uPt==1?ivec2(gl_FragCoord.xy)-uAt+uRg:ivec2(int(gl_FragCoord.x),uSize.y-1-int(gl_FragCoord.y))+uCam;vec2 b=vec2(b0)+.5+(uPt==1?uOf:vec2(0.));ivec2 q0=ivec2(floor(b))-uOrg;ivec4 g=gA(q0);vec3 r=cA(q0).rgb*255.;float kb=keyOf(vec3(g.xyz));if((g.w&255)==0)kb=min(kb,uE.x*16.+uE.y*toV(vec2(g.x,g.z)+.5).y);
  vec3 d=fix(vec3(uR.y*uE.z,-1.,-uR.x*uE.z)),ld=dL(d),o=orgOf(b);float t=0.;int ax=0,c=0;bool on=uPt==1&&vt(pL(o),ld,t,ax,c);if(on&&uFd>0.){ivec3 i_=ivec3(floor(pL(o)+ld*(t+.01)));if(hs(i_.x,i_.y,i_.z)<uFd)on=false;}vec3 P=o+d*t;float ks=on?ky(P)+.6:-1e9,kn=-1e9;
${PLC.sea?`  /* the sea: what is under the water does not show, and it foams where it meets the boat. Its inside (flag 8) stays dry */
  int se=int(cA(q0).a*255.+.5)-1;bool sea=se>=0&&(g.w&255)==0,drip=false;float A_=sea?am_(float(se&127)*.25):0.;
  if(on&&sea&&texelFetch(uQ,ivec2(c,uRow),0).a!=8u){float u_=P.y-SEA-wvq(P.xz,A_).x;if(u_<0.)on=false;else if(u_<1.5+hs(int(floor(P.x)),int(floor(P.z)),int(uT*5.)&255)*1.3)drip=true;}if(!on)ks=-1e9;
`:''}  if(uPt==1)for(int i=0;i<4;i++){vec3 o2=orgOf(b+vec2(i==0?-1.:i==1?1.:0.,i==2?-1.:i==3?1.:0.));float t2;int a2,c2;if(vt(pL(o2),ld,t2,a2,c2)){${PLC.sea?'vec3 p2=o2+d*t2;if(sea&&p2.y-SEA-wvq(p2.xz,A_).x<0.&&texelFetch(uQ,ivec2(c2,uRow),0).a!=8u)continue;':''}float k2=ky(o2+d*t2);float kk=k2+.6;if(kk>kn)kn=kk;}}
  float B_=(float(BAY[(b0.x&3)+((b0.y&3)<<2)])/16.-.47);bool day=uKd>.12;
  if(on&&ks>kb){uvec4 p=texelFetch(uQ,ivec2(c,uRow),0);int fl=int(p.a);vec3 col=vec3(p.rgb);vec3 n=normalize(vec3(uM[0][ax],uM[1][ax],uM[2][ax]))*-sign(ld[ax]);bool top=n.y>.7;
    if(fl==5||fl==6)col*=(fl-5)==(uPh&1)?1.08:.6;if(fl==4&&uBr>.5)col=vec3(255.,84.,64.);vec3 Q=P+n*1.7;int band=2;
    if(day){float nd=dot(n,uL);band=nd<=.03?0:nd>.6?3:nd>.27?2:1;float t3;int a3,c3;if(band!=0&&(vt(pL(Q),dL(uL),t3,a3,c3)||occ(Q,uL,220.)))band=0;}
    vec3 T=uTone[band];if(band==0&&!top)T=mix(uTone[0],uTone[1],.62);vec3 dy=col*T,nt=col*uNight*(top?1.:.86);float wl=0.;
    for(int i=0;i<uNL;i++){float l=length(uLt[i].xyz-Q),R=uLt[i].w;int hq=int(R)>>10;R-=float(hq<<10);if(l<R){float tt=l/R+B_*.16,k_=tt<.3?1.:tt<.58?.62:tt<.9?.3:0.;if(k_>wl){wl=k_;lc_=hq;}}}
    if(wl>0.)nt+=(lit_(col)-nt)*wl;
    if(fl==1){dy=col*uTone[max(2,band)];nt=vec3(255.,212.,128.)*(col.b>200.?1.:.86);}else if(fl==2){dy=col*uTone[max(2,band)];}else if((fl==3&&uLmp>.5)||fl==7){nt=fl==3?vec3(255.,244.,196.):col;}else if(fl==4&&(uBr>.5||uLmp>.5)){nt=col*vec3(1.1,.9,.9);if(uBr>.5)dy=col;}
    r=mix(nt,dy,uKd);if(uTi.a>0.)r=mix(r,uTi.rgb,uTi.a);${PLC.sea?'if(drip)r=mix(NF*1.15,DF_,uKd);if(fl!=1)':''}if(kn>ks+6.)r*=vec3(.52,.48,.66);C=vec4(clamp(r,0.,255.)/255.,1.);return;}
  if(uPt==1){if(uMine>.5&&on&&kb>ks+9.){if(((b0.x+b0.y)&1)==0)C=vec4(.075,.09,.24,.8);else discard;return;}if(kn>kb+6.)C=vec4(.02,0.,.07,.46);else discard;return;}
${PLC.sea?`  /* on the waves: its shade, and its picture upside down */
  if(sea){vec3 W0,w0;r=sea_(g,q0,se,uL,W0,w0);bool c0=false;vec3 l0=pL(W0+vec3(0.,.4,0.));float t0;int a0,q9;if(day&&vt(l0,dL(uL),t0,a0,q9)&&!occ(W0+vec3(0.,1.5,0.),uL,220.)){r*=mix(vec3(1.),vec3(.7,.74,.84),uKd);c0=true;}
    if(vt(pL(W0+vec3(w0.y*7.,.4,w0.z*7.)),dL(vec3(d.x,-d.y,d.z)),t0,a0,q9)){uvec4 p=texelFetch(uQ,ivec2(q9,uRow),0);r=mix(r,vec3(p.rgb)*mix(uNight,uTone[1],uKd),.42);c0=true;}if(!c0)discard;C=vec4(clamp(r,0.,255.)/255.,1.);return;}
`:''}  bool ch=false;vec3 W_=vec3(g.xyz)+.5;int f=g.w>>8&7;vec3 fn=f==0?vec3(0,1,0):f==1?vec3(0,0,1):f==2?vec3(0,0,-1):f==3?vec3(1,0,0):vec3(-1,0,0);vec3 Q=W_+fn*.7;vec3 l=pL(Q);float t3;int a3,c3;
  if(day){float nd=dot(fn,uL);if(nd>.03&&vt(l,dL(uL),t3,a3,c3)&&!occ(W_+fn*1.6,uL,220.)){r*=mix(vec3(1.),uTone[0]/uTone[nd>.6?3:nd>.27?2:1],uKd);ch=true;}}
  if(uJk<.5&&f==0&&l.x>1.&&l.z>1.&&l.x<float(uS.x)-1.&&l.z<float(uS.z)-1.&&abs(l.y)<3.){r*=mix(vec3(.62,.62,.74),vec3(.9),uKd);ch=true;}
  if(uLmp>.5&&uKd<.9){float a=l.z-float(uS.z),x=abs(l.x-float(uS.x)*.5);if(a>0.&&a<130.&&l.y<34.){float w=float(uS.x)*.42+a*.34,k=a/130.+x/w*.55+B_*.2;float v=x>w?0.:k<.34?.95:k<.62?.6:k<.92?.3:0.;
    if(v>0.){vec3 lamp=uPos+vec3(uHd.y,0,uHd.x)*(float(uS.z)*.5+2.)+vec3(0,uS.x<10?-2.:9.,0),to=lamp-Q;float L=length(to);if(!occ(Q+fn,to/L,L-3.)){r+=(min(r/uNight*vec3(1.12,1.,.74),vec3(255.))-r)*v*(1.-uKd);ch=true;}}}}
  if(!ch)discard;C=vec4(clamp(r,0.,255.)/255.,1.);}`;

  /* THE SHADERS ARE BUILT WHILE THE PAGE GOES ON (23 Dec 2026). The first time on a phone or a computer that takes the graphics chip up to a few seconds, and asking "are you done?" too soon made everything stand still, the loader too.
     warm() hands them all over at once and asks only once they are ready; then(): the ones every place needs are done. The cars' two follow by themselves. Where the browser cannot do that it goes the old way */
  const GLO={alpha:false,antialias:false,depth:false,powerPreference:'low-power'};let WM=null;
  const make=(G,v,f)=>{const p=G.createProgram(),H=[];for(const[t,s]of[[G.VERTEX_SHADER,v],[G.FRAGMENT_SHADER,f]]){const h=G.createShader(t);G.shaderSource(h,s);G.compileShader(h);G.attachShader(p,h);H.push(h);}G.linkProgram(p);return{p,H};};
  function warm(then){if(!WM){WM={m:new Map(),L:[]};try{const G=cv.getContext('webgl2',GLO),X=G&&G.getExtension('KHR_parallel_shader_compile');if(X){WM.G=G;WM.X=X;[[VS,F1],[VS,FH],[VS,F2],[VS,F3],[VP,FP],[VS,FV],[VS,FC],[VS,FXA],[VS,FXB]].forEach(([v,f],i)=>{const q=make(G,v,f);WM.m.set(f,q);if(i<5)WM.L.push(q.p);});}}catch(e){WM={m:new Map(),L:[]};}}
    if(!then)return;const t0=performance.now(),look=()=>{const G=WM.G;if(!G||performance.now()-t0>15000||WM.L.every(p=>G.getProgramParameter(p,WM.X.COMPLETION_STATUS_KHR)))then();else setTimeout(look,15);};look();}
  const prog=(v,f)=>{let q=WM&&WM.m.get(f);if(WM)WM.m.delete(f);if(!q||WM.G!==gl||!gl.isProgram(q.p))q=make(gl,v,f);const p=q.p;if(!gl.getProgramParameter(p,gl.LINK_STATUS)){for(const h of q.H)if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw new Error('shader: '+gl.getShaderInfoLog(h));throw new Error('link: '+gl.getProgramInfoLog(p));}
    const u={},n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const k=gl.getActiveUniform(p,i).name.replace('[0]','');u[k]=gl.getUniformLocation(p,k);}return{p,u};};
  const tex=(unit)=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,t);for(const k of[gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,gl.NEAREST);for(const k of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);return t;};
  let tM=null,PV_=null,tQ=null,P1,PH,P2,P3,PP,PCG,PCL,vao,pvao,pbuf,tW,tA,tP,tF,tX,tH,fH,hw=0,hh=0,live=null,front=null,backC=null,err='';const PD=new Float32Array(1300*10),WD=new Uint16Array(GX*GZ*GY*2),AB=new Uint8Array(256*16*2);
  /* a kept picture: G = what is at each pixel, L = how it looks */
  function mk(w,h){const c={w,h,ox:0,oy:0,key:'',U:null};c.G=tex(4);gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA16I,w,h);c.L=tex(7);gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA8,w,h);
    for(const k of['G','L']){const f=c['f'+k]=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,c[k],0);}return c;}
  const kill=c=>{if(!c)return;gl.deleteTexture(c.G);gl.deleteTexture(c.L);gl.deleteFramebuffer(c.fG);gl.deleteFramebuffer(c.fL);};
  function setup(){if(!gl)gl=cv.getContext('webgl2',GLO);if(!gl)throw new Error('no webgl2');
      P1=prog(VS,F1);PH=prog(VS,FH);P2=prog(VS,F2);P3=prog(VS,F3);PP=prog(VP,FP);PCG=prog(VS,FCG);PCL=prog(VS,FCL);vao=gl.createVertexArray();gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);SLOT.fill(0);nsl=1;dirty=fieldDirty=true;live=front=backC=side=nil=tM2=tF2=null;PC=scr=atl=top_=null;jobC=null;tH=null;hw=hh=0;PV_=QA_=QB_=null;MT.length=0;
      tW=tex(0);gl.texStorage2D(gl.TEXTURE_2D,1,gl.RG16UI,GX,(GZ+PZ)*GY);AR=MAXS/PER*16;tA=tex(1);gl.texStorage2D(gl.TEXTURE_2D,1,gl.RG8UI,PER*256,AR);
      if(PLC.sea){tex(14);const n=new Uint8Array(16384);let s=20261;for(let i=0;i<16384;i++){s=Math.imul(s^s>>>15,1|s);s^=s+Math.imul(s^s>>>7,61|s);s=(s+0x6D2B79F5)|0;n[i]=(s^s>>>14)>>>24;}gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,128,128,0,gl.RED,gl.UNSIGNED_BYTE,n);for(const k of[gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,gl.LINEAR);for(const k of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.REPEAT);}
      tP=tex(2);palIn();if(TOWN){tM=tex(11);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,MX,MZ+PZ*16,0,gl.RGBA,gl.UNSIGNED_BYTE,TMAP?new Uint8Array(TMAP.buffer):new Uint8Array(MX*(MZ+PZ*16)*4).fill(120));}
      tF=tex(3);gl.texStorage2D(gl.TEXTURE_2D,1,gl.RG8UI,FX_,FZ_+PZ*16);fH=gl.createFramebuffer();
      tX=gl.createTexture();gl.activeTexture(gl.TEXTURE6);gl.bindTexture(gl.TEXTURE_2D_ARRAY,tX);for(const k of[gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D_ARRAY,k,gl.NEAREST);gl.texImage3D(gl.TEXTURE_2D_ARRAY,0,gl.RGBA8,64,64,TXN.length,0,gl.RGBA,gl.UNSIGNED_BYTE,TD||new Uint8Array(TXN.length<<14));
      pvao=gl.createVertexArray();gl.bindVertexArray(pvao);pbuf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,pbuf);gl.bufferData(gl.ARRAY_BUFFER,PD.byteLength,gl.DYNAMIC_DRAW);[[0,4,0],[1,4,16],[2,2,32]].forEach(([l,n,o])=>{gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,n,gl.FLOAT,false,40,o);});gl.bindVertexArray(null);ok=true;}
  /* phones take the graphics chip away from a page that has been in the background: set it all up again when it comes back. Inside the real game w3d.js sees lost and brings in a new page */
  let lost=false;
  function init(){if(gl||err)return ok;try{setup();cv.addEventListener('webglcontextlost',e=>{e.preventDefault();ok=false;lost=true;});cv.addEventListener('webglcontextrestored',()=>{try{setup();}catch(e){err=String(e.message||e);}});}catch(e){err=String(e.message||e);ok=false;console.warn('3D view off:',err);}return ok;}
  /* the chip only holds the shapes that are in use. Out of room: start again with what is there now */
  function palIn(){const pd=new Uint8Array(8192);for(let i=0;i<256;i++)pd[3072+i*4]=TD?TX2[i]:0;if(PAL2)PAL2.forEach((c,i)=>{pd.set(c,(i<256?2048:3072)+i*4);});PAL.forEach((c,i)=>{for(let k=0;k<4;k++)pd[i*4+k]=c[k];if(TD)pd[1024+i*4]=TX[i];});if(PARK)PHC.forEach((c,i)=>{if(c)pd.set(c,4096+i*4);});gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8UI,256,8,0,gl.RGBA_INTEGER,gl.UNSIGNED_BYTE,pd);}
  function up(id){if(SLOT[id])return SLOT[id];if(nsl>=MAXS){SLOT.fill(0);nsl=1;dirty=true;}return send(id,SLOT[id]=nsl++);}
  function send(id,sl){need(id);const m=M[id];for(let y=0;y<16;y++)for(let i=0;i<256;i++){const q=(y*256+i)*2;AB[q]=m.c[y<<8|i];AB[q+1]=m.n[y<<8|i];}gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,tA);gl.texSubImage2D(gl.TEXTURE_2D,0,(sl%PER)*256,(sl/PER|0)*16,256,16,gl.RG_INTEGER,gl.UNSIGNED_BYTE,AB);return sl;}
  /* a fire's next picture (fire.js): the blocks as they look now, and the corner of the kept picture they are in */
  let flm=[];const flame=(L,b)=>{if(!ok)return;gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,tA);let any=false;for(const[id,c,n]of L){const sl=SLOT[id];if(!sl)continue;any=true;for(let i=0;i<4096;i++){AB[i*2]=c[i];AB[i*2+1]=n[i];}gl.texSubImage2D(gl.TEXTURE_2D,0,(sl%PER)*256,(sl/PER|0)*16,256,16,gl.RG_INTEGER,gl.UNSIGNED_BYTE,AB);}if(any)flm.push(b);};
  /* room for every different block there is, before any of them gets its place: the town has nearly 4096 by itself, and with the houses people painted and what they built together it had more. The last ones took the
     places of the first, and there was lawn on the roofs (24 Dec 2026). So: count them first; start again if they do not all fit; and a bigger sheet if they never would */
  const USE_=new Uint8Array(16384);
  function fitAll(){USE_.fill(0);let n=0,more=0;const c=id=>{if(id&&!USE_[id]){USE_[id]=1;n++;if(!SLOT[id])more++;}};for(let i=0;i<WS.length;i++)c(WS[i]);if(TOWN&&OUTW)for(let i=0;i<OUTW.length;i++)c(OUTW[i]);
    if(n+160>MAXS){const top=Math.min(16384,gl.getParameter(gl.MAX_TEXTURE_SIZE)/16*PER),m=Math.min(top,Math.ceil((n+500)/1024)*1024);if(m>MAXS){MAXS=m;gl.deleteTexture(tA);AR=MAXS/PER*16;tA=tex(1);gl.texStorage2D(gl.TEXTURE_2D,1,gl.RG8UI,PER*256,AR);SLOT.fill(0);nsl=1;return;}}
    if(nsl+more+100>=MAXS){SLOT.fill(0);nsl=1;}}
  function sync(){if(dirty){dirty=false;ver++;const wait=new Set();for(const f of falls)for(const c of f.cells)wait.add(c);fitAll();for(let i=0,q=0,n=WS.length,w=wait.size;i<n;i++,q+=2){const id=w&&wait.has(i)?0:WS[i];if(id){WD[q]=SLOT[id]||up(id);WD[q+1]=KIND[id];}else WD[q]=WD[q+1]=0;}dirty=false;
      gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tW);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,GX,GZ*GY,gl.RG_INTEGER,gl.UNSIGNED_SHORT,WD);
      if(TOWN&&OUTW){const o=new Uint16Array(OUTW.length*2);for(let i=0;i<OUTW.length;i++)if(OUTW[i]){o[i*2]=up(OUTW[i]);o[i*2+1]=KIND[OUTW[i]];}gl.activeTexture(gl.TEXTURE0);gl.texSubImage2D(gl.TEXTURE_2D,0,0,GZ*GY,GX,PZ*GY,gl.RG_INTEGER,gl.UNSIGNED_SHORT,o);}}
    if(fieldDirty){fieldDirty=false;const a=new Uint8Array(FX_*FZ_*2);for(let i=0;i<FX_*FZ_;i++){a[i*2]=DF[i];a[i*2+1]=LD[i];}gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,tF);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,FX_,FZ_,gl.RG_INTEGER,gl.UNSIGNED_BYTE,a);if(TOWN&&OUTF)gl.texSubImage2D(gl.TEXTURE_2D,0,0,MZ,MX,PZ*16,gl.RG_INTEGER,gl.UNSIGNED_BYTE,OUTF);}}
  const T_U={uW:0,uA:1,uP:2,uF:3,uG:4,uH:5,uX:6,uC:7,uMap:11,uG2:12,uC2:13};
  const use=(p,cx_,cy_,w,h)=>{gl.useProgram(p.p);for(const k in T_U)if(p.u[k])gl.uniform1i(p.u[k],T_U[k]);gl.uniform2f(p.u.uR,yaw.c,yaw.s);gl.uniform3f(p.u.uE,tilt.a,tilt.b,tilt.k);gl.uniform1f(p.u.uWd,tilt.s);gl.uniform2i(p.u.uCam,cx_,cy_);gl.uniform2i(p.u.uSize,w,h);if(p.u.uIn)gl.uniform1f(p.u.uIn,ROOM?1:0);const lc=ROOM&&ROOM.lamp||LAMP3;if(p.u.uLa)gl.uniform3f(p.u.uLa,lc[0],lc[1],lc[2]);if(p.u.uLb)gl.uniform3f(p.u.uLb,lc[3],lc[4],lc[5]);};
  const bind=(u,t)=>{gl.activeTexture(gl.TEXTURE0+u);gl.bindTexture(gl.TEXTURE_2D,t);};
  const list=(p,L)=>{const O=new Float32Array(MAXO*4);L.forEach((o,i)=>{O.set(o.slice(0,3),i*4);O[i*4+3]=up(o[3]);});gl.uniform1i(p.u.uN,L.length);gl.uniform4fv(p.u.uO,O);};
  /* copies part of one kept picture to another by drawing it, not with blitFramebuffer: on iPhone old pieces stayed where that copy should have been (29 Dec 2026) */
  function over_(a,b,part,x0,y0,x1,y1,dx,dy){const p=part?PCL:PCG;gl.bindVertexArray(vao);gl.disable(gl.BLEND);bind(4,part?null:a.G);bind(7,part?a.L:null);bind(5,null);gl.bindFramebuffer(gl.FRAMEBUFFER,part?b.fL:b.fG);gl.viewport(0,0,b.w,b.h);gl.enable(gl.SCISSOR_TEST);gl.scissor(x0-dx,y0-dy,x1-x0,y1-y0);
    gl.useProgram(p.p);gl.uniform1i(part?p.u.uC:p.u.uG,part?7:4);gl.uniform2i(p.u.uD,dx,dy);gl.drawArrays(gl.TRIANGLES,0,3);gl.disable(gl.SCISSOR_TEST);bind(4,null);bind(7,null);}
  /* draw a piece of a kept picture. part 0: what is there. part 1: paint and light */
  function piece(c,part,x,y,w,h,U,L){gl.bindVertexArray(vao);gl.disable(gl.BLEND);gl.enable(gl.SCISSOR_TEST);gl.scissor(x,y,w,h);gl.viewport(0,0,c.w,c.h);bind(4,part?c.G:null);bind(7,null);bind(5,null);gl.bindFramebuffer(gl.FRAMEBUFFER,part?c.fL:c.fG);
    if(!part){use(P1,c.ox,c.oy,c.w,c.h);list(P1,L);}
    else{use(P2,c.ox,c.oy,c.w,c.h);gl.uniform3fv(P2.u.uL,U.L);gl.uniform3fv(P2.u.uTone,U.tone.flat());gl.uniform3fv(P2.u.uNight,U.night);gl.uniform1f(P2.u.uKd,U.kd);{const N=ROOM?PANES:[];gl.uniform1i(P2.u.uNW,N.length);const G_=ROOM&&window.GLASS3||[];gl.uniform1i(P2.u.uNG,G_.length);if(G_.length)gl.uniform2iv(P2.u.uGp,G_.flat());if(N.length){gl.uniform4fv(P2.u.uWn,N.flat());gl.uniform2fv(P2.u.uWs,paneSun(U.T));}}
      const mid=unproj(c.ox+x+w/2,c.oy+y+h/2,24),far=Math.hypot(w,h/tilt.a)/2+90,ls=U.kd<.9?LIGHTS.map(l=>[Math.hypot(l[0]-mid[0],l[2]-mid[1]),l]).filter(l=>l[0]<far+l[1][3]).sort((a,b)=>a[0]-a[1][3]*2-b[0]+b[1][3]*2).slice(0,MAXL).map(l=>LT4(l[1])):[];gl.uniform1i(P2.u.uNL,ls.length);if(ls.length)gl.uniform4fv(P2.u.uLt,ls.flat());}
    gl.drawArrays(gl.TRIANGLES,0,3);gl.disable(gl.SCISSOR_TEST);}
  /* the other island's picture (side): kept from when its world was here, dx dz = how far that world lies from this one */
  let side=null,tM2=null,tF2=null,born=-1e9;const sideOk=S=>side&&side.key&&S!==live&&side.ang===yaw.p+'|'+tilt.p+'|'+tilt.s;
  function orgs(p,S){const u=p.u;gl.uniform2i(u.uOrg,S.ox,S.oy);gl.uniform2i(u.uGS,S.w,S.h);if(!PLC.sea)return;const on=sideOk(S);if(on){bind(12,side.G);bind(13,side.L);}if(u.uS2)gl.uniform4i(u.uS2,on?side.ox-S.ox:0,on?side.oy-S.oy:0,on?side.w:0,on?side.h:0);if(u.uD2)gl.uniform2i(u.uD2,on?side.dx:0,on?side.dz:0);
    if(u.uMi){const t=performance.now();gl.uniform2f(u.uMi,S===front?clamp((t-born)/700,0,1):1,on?1:0);}}
  const lk=U=>U.T.toFixed(4)+(U.ind?'i':'');
  /* the whole island from here, a couple of tiles a frame, on the spare picture; then it is swapped in */
  /* where the island is on the picture, with the shallows and the shadows round it (LANDB: where its land is, place-sea.js) */
  const isleBox=()=>{const L=window.LANDB||[0,0,MX,MZ],m=150;let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const x of[Math.max(0,L[0]-m),Math.min(MX,L[2]+m)])for(const z of[Math.max(0,L[1]-m),Math.min(MZ,L[3]+m)])for(const y of[SEA-1,Math.min(MY,(window.LANDH||100)+8)]){const p=proj(x,y,z);x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1]);}
    return[Math.floor(x0),Math.ceil(x1),Math.floor(y0),Math.ceil(y1)];},onScr=m=>{const E=isleBox();return E[1]>camX-m&&E[0]<camX+VW+m&&E[3]>camY-m&&E[2]<camY+VH+m;};let nil=null;
  const TL_=128;let jobC=null;
  /* PARKVILLE KEEPS ONLY WHAT IS NEAR YOU (29 Dec 2026). The picture of the whole suburb was 170 MB on a phone, and that is what decided how big Parkville could be. Now it is a window round the camera, made of the same tiles.
     When you get near its side it moves along: the tiles that are in the old one too are copied, only the new ones are drawn */
  const winOn=()=>PARK&&!ROOM,room_=(c,m)=>c.ox<=camX-m&&c.oy<=camY-m&&c.ox+c.w>=camX+VW+m&&c.oy+c.h>=camY+VH+m;
  function near_(want,U,n){const w=Math.ceil((VW+512)/TL_)*TL_,h=Math.ceil((VH+512)/TL_)*TL_;
    if(!jobC||jobC.want!==want||jobC.w!==w||jobC.h!==h||!room_(backC,60)){if(!backC||backC.w!==w||backC.h!==h){kill(backC);backC=mk(w,h);}backC.key='';backC.ox=Math.round((camX+(VW-w)/2)/TL_)*TL_;backC.oy=Math.round((camY+(VH-h)/2)/TL_)*TL_;
      const nx=w/TL_,ny=h/TL_,L=[[],[]],b=backC,f=front&&front.key===want&&front.w===w&&front.h===h?front:null,same=f&&f.U===lk(U),dx=f?b.ox-f.ox:0,dy=f?b.oy-f.oy:0;let any=false;
      for(let y=0;y<ny;y++)for(let x=0;x<nx;x++){const X=x*TL_+dx,Y=y*TL_+dy,in_=f&&X>=0&&Y>=0&&X+TL_<=w&&Y+TL_<=h;if(in_)any=true;else L[0].push([x,y]);
        /* (a tile that was the last one on its side did not know what lay next to it: painted once more) */
        if(!in_||!same||dx<0&&X===0||dx>0&&X+TL_===w||dy<0&&Y===0||dy>0&&Y+TL_===h)L[1].push([x,y]);}
      if(any){const x0=Math.max(0,dx),y0=Math.max(0,dy),x1=Math.min(w,w+dx),y1=Math.min(h,h+dy);for(const k of same?[0,1]:[0])over_(f,b,k,x0,y0,x1,y1,dx,dy);}
      jobC={want,w,h,U,i:0,L:L[0].map(q=>[0,q]).concat(L[1].map(q=>[1,q]))};}
    const j=jobC;while(n-->0&&j.i<j.L.length){const[k,q]=j.L[j.i++];piece(backC,k,q[0]*TL_,q[1]*TL_,TL_,TL_,j.U,[]);}
    if(j.i>=j.L.length){backC.key=want;backC.Uo=j.U;backC.U=lk(j.U);backC.T=j.U.T;const f=front,late=j.late;front=backC;backC=f;jobC=null;if(late)for(const b of late)patch(front,b,1);}}
  function whole(want,U,n){if(winOn())return near_(want,U,n);const E=PLC.sea?isleBox():camEdge(),w=PLC.sea?E[1]-E[0]:Math.ceil(Math.max(E[1]-E[0]+VW,VW))+8,h=PLC.sea?E[3]-E[2]:Math.ceil(Math.max(E[3]-E[2]+VH,VH))+8;
    if(!jobC||jobC.want!==want||jobC.w!==w||jobC.h!==h){if(!backC||backC.w!==w||backC.h!==h){kill(backC);backC=mk(w,h);}backC.key='';backC.ox=Math.floor(E[0])-4;backC.oy=Math.floor(E[2])-4;jobC={want,w,h,U,i:0,nx:Math.ceil(w/TL_),ny:Math.ceil(h/TL_)};
      /* only the light is another one (the clock went on): what is there has not moved, so that half is taken over in one go (Chris, 23 Dec 2026, the lag) */
      if(front&&front.key===want&&front.w===w&&front.h===h&&front.ox===backC.ox&&front.oy===backC.oy){over_(front,backC,0,0,0,w,h,0,0);jobC.i=jobC.nx*jobC.ny;}}
    const j=jobC,N=j.nx*j.ny;while(n-->0&&j.i<N*2){const k=j.i%N,x=k%j.nx*TL_,y=(k/j.nx|0)*TL_;piece(backC,j.i<N?0:1,x,y,Math.min(TL_,w-x),Math.min(TL_,h-y),j.U,[]);j.i++;}
    if(j.i>=N*2){backC.key=want;backC.Uo=j.U;backC.U=lk(j.U);backC.T=j.U.T;const f=front,late=j.late;front=backC;backC=f;jobC=null;if(late)for(const b of late)patch(front,b,1);}}

  /* ---------- things that drive ---------- */
  const MT=[],CR=(v,x,y,z)=>{const c=Math.cos(v.a),s=Math.sin(v.a);return[v.x+x*c+z*s,v.y+y,v.z-x*s+z*c];};
  function volume(m){if(MT[m])return MT[m];const v=VMOD[m],t=gl.createTexture();gl.activeTexture(gl.TEXTURE8);gl.bindTexture(gl.TEXTURE_3D,t);for(const k of[gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_3D,k,gl.NEAREST);for(const k of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T,gl.TEXTURE_WRAP_R])gl.texParameteri(gl.TEXTURE_3D,k,gl.CLAMP_TO_EDGE);gl.texImage3D(gl.TEXTURE_3D,0,gl.R8UI,v.w,v.h,v.d,0,gl.RED_INTEGER,gl.UNSIGNED_BYTE,v.T);return MT[m]=t;}
  /* a car got dented: send its shape again */
  function revol(m){if(!MT[m]||!ok)return;const v=VMOD[m];gl.activeTexture(gl.TEXTURE8);gl.bindTexture(gl.TEXTURE_3D,MT[m]);gl.texSubImage3D(gl.TEXTURE_3D,0,0,0,0,v.w,v.h,v.d,gl.RED_INTEGER,gl.UNSIGNED_BYTE,v.T);}
  /* the screen is put together at your screen's own pixels: the map first (scr), then each car's own small picture (atl), then smoke and sparks (top_) */
  const FC=`#version 300 es
precision highp float;precision highp int;uniform sampler2D uA;uniform vec2 uDst;uniform ivec2 uAt;uniform float uSC,uH;uniform int uFl;out vec4 C;
void main(){vec2 p=vec2(gl_FragCoord.x,uH-gl_FragCoord.y);ivec2 k=ivec2(floor((p-uDst)/uSC));if(uFl>0)k.y=uFl-1-k.y;C=texelFetch(uA,uAt+k,0);if(C.a==0.)discard;}`;
  /* effects (fx3.js): what lies on the ground (a), what hangs in the air (b) */
  const FXA=FX3.marks(HEAD,OPEN+OPENC),FXB=FX3.vols(HEAD,OPEN);let QA_=null,QB_=null;
  let PC=null,scr=null,atl=null,top_=null;const AT=1024;
  const flat_=(o,w,h)=>{if(o&&o.w===w&&o.h===h)return o;if(o){gl.deleteTexture(o.t);gl.deleteFramebuffer(o.f);}const t=tex(10),f=gl.createFramebuffer();gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA8,w,h);gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);return{t,f,w,h};};
  const QA=Math.PI/120,step_=(v,q)=>Math.round(v/q)*q;
  function put(o,ax,ay,w,h,dx,dy){const H=VH*SC,x0=Math.max(0,dx),x1=Math.min(VW*SC,dx+w*SC),y0=Math.max(0,dy),y1=Math.min(H,dy+h*SC);if(x1<=x0||y1<=y0)return;gl.scissor(x0,H-y1,x1-x0,y1-y0);gl.uniform2f(PC.u.uDst,dx,dy);gl.uniform2i(PC.u.uAt,ax,ay);gl.drawArrays(gl.TRIANGLES,0,3);}
  let CARS_=[];
  function drive(S,U){CARS_=[];const ALL=ROOM?PROPS.slice():VEH.concat(JUNK,PROPS);if(!ALL.length)return;
    if(!PV_||PV_.np!==VPAL.length+(VPAL.v||0)*1e3){if(!PV_)PV_=prog(VS,FV);if(tQ)gl.deleteTexture(tQ);tQ=tex(9);PV_.np=VPAL.length+(VPAL.v||0)*1e3;const a=new Uint8Array(256*VPAL.length*4);VPAL.forEach((r,j)=>r.forEach((c,i)=>{if(c)a.set(c,(j*256+i)*4);}));gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8UI,256,VPAL.length,0,gl.RGBA_INTEGER,gl.UNSIGNED_BYTE,a);}
    const night=U.kd<.9,L=U.L,q=U.kd>.12?Math.min(3.2,1/Math.max(.1,L[1])):0;gl.enable(gl.SCISSOR_TEST);let used=false;
    /* un: lies under the rest, or hangs on a wall behind it (parkmad.js) */for(const v of ALL.sort((a,b)=>(b.un|0)-(a.un|0)||toView(a.x,a.z)[1]-toView(b.x,b.z)[1])){const m=VMOD[v.m],hw=m.w/2,hd=m.d/2;let R=v.R||rowsOf({a:step_(v.a,QA),pit:step_(v.pit||0,.008),rol:step_(v.rol||0,.008)}),pv=v.pv||[hw,0,hd];if(v.k3&&v.k3!==1){R=R.map(q=>q*v.k3);}let bx0,by0,bx1,by1,x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;const add=(x,y,z)=>{const p=proj(x,y,z);x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1]);};
      if(v.R)for(const a of[-pv[0],m.w-pv[0]])for(const b of[-pv[1],m.h-pv[1]])for(const c of[-pv[2],m.d-pv[2]]){const x=v.x+a*R[0]+b*R[3]+c*R[6],y=v.y+a*R[1]+b*R[4]+c*R[7],z=v.z+a*R[2]+b*R[5]+c*R[8];add(x,y,z);}
      else for(const a of[-hw-3,hw+3])for(const c of[-hd-2,hd+2]){const p=CR(v,a,0,c);add(p[0],p[1]-4,p[2]);add(p[0],p[1]+m.h+4,p[2]);}
      bx0=x0;by0=y0;bx1=x1;by1=y1;if(PLC.sea)y1+=m.h*tilt.b+8;
      if(q&&v.R)for(const a of[-pv[0],m.w-pv[0]])for(const b of[-pv[1],m.h-pv[1]])for(const c of[-pv[2],m.d-pv[2]]){const x=v.x+a*R[0]+b*R[3]+c*R[6],y=v.y+a*R[1]+b*R[4]+c*R[7],z=v.z+a*R[2]+b*R[5]+c*R[8],h=Math.max(0,y-16);add(x-L[0]*q*h,16,z-L[2]*q*h);}
      else if(q)for(const a of[-hw,hw])for(const c of[-hd,hd]){const p=CR(v,a,0,c);add(p[0]-L[0]*q*m.h,p[1],p[2]-L[2]*q*m.h);}
      if(v.lamp&&night)for(const a of[-60,60]){const p=CR(v,a,0,hd+130);add(p[0],p[1],p[2]);add(p[0],p[1]+30,p[2]);}
      const X0=Math.max(0,Math.floor(x0-camX)-2),X1=Math.min(VW,Math.ceil(x1-camX)+2),Y0=Math.max(0,Math.floor(y0-camY)-2),Y1=Math.min(VH,Math.ceil(y1-camY)+2);if(X1<=X0||Y1<=Y0)continue;
      if(!used){used=true;gl.bindVertexArray(vao);use(PV_,camX,camY,VW,VH);gl.uniform1i(PV_.u.uV,8);gl.uniform1i(PV_.u.uQ,9);orgs(PV_,S);gl.uniform3fv(PV_.u.uL,L);gl.uniform3fv(PV_.u.uTone,U.tone.flat());gl.uniform3fv(PV_.u.uNight,U.night);gl.uniform1f(PV_.u.uKd,U.kd);gl.uniform1i(PV_.u.uPt,0);if(PV_.u.uT){gl.uniform1f(PV_.u.uT,frame.t*.001%4096);gl.uniform4fv(PV_.u.uBl,window.BLAMP3||[0,0,0,0]);gl.uniform2fv(PV_.u.uOw,window.SEAORG||[0,0]);if(PV_.u.uNz)gl.uniform1i(PV_.u.uNz,14);if(PV_.u.uBc)gl.uniform3fv(PV_.u.uBc,LHUE[window.BLAMPH|0]||LHUE[0]);gl.uniform1f(PV_.u.uRn,window.SEARUN||0);if(PV_.u.uLg)gl.uniform3fv(PV_.u.uLg,TWN&&TWN.J.lagoon||[0,0,0]);if(PV_.u.uFg)gl.uniform4fv(PV_.u.uFg,window.SEAF||[-1e6,-1e6,1e6,1e6]);}bind(9,tQ);}
      const ls=night?LIGHTS.concat(FX3.L).filter(l=>Math.hypot(l[0]-v.x,l[2]-v.z)<l[3]+hd).slice(0,v.glow?7:8).map(LT4).concat(v.glow?[v.glow]:[]):[],A=proj(v.x,v.y,v.z),fx=A[0]-Math.floor(A[0]),fy=A[1]-Math.floor(A[1]),c={v,m,R,pv,ls,of:[fx,fy],rg:[Math.floor(bx0)-2,Math.floor(by0)-2]};c.w=Math.ceil(bx1)+3-c.rg[0];c.h=Math.ceil(by1)+3-c.rg[1];
      /* standing still it sits on the map's own grid; moving, it glides between the pixels */
      const mv=v.boat||v.R?!v.sl:Math.abs(v.sp||0)>1||v.shove||v===DRV&&Math.hypot(v.kx||0,v.kz||0)>1;v.gl=clamp((v.gl||0)+(mv?.12:-.06),0,1);c.k=v.gl;
      if(!v.ns){body(c);gl.scissor(X0,VH-Y1,X1-X0,Y1-Y0);gl.drawArrays(gl.TRIANGLES,0,3);}if(bx1>camX-4&&bx0<camX+VW+4&&by1>camY-4&&by0<camY+VH+4)CARS_.push(c);}
    gl.disable(gl.SCISSOR_TEST);
    /* now the things themselves, side by side on one sheet */
    if(!CARS_.length)return;atl=flat_(atl,AT,AT);let x=0,y=0,row=0;for(const c of CARS_){if(x+c.w>AT){x=0;y+=row;row=0;}c.at=[x,y];x+=c.w;row=Math.max(row,c.h);}CARS_=CARS_.filter(c=>c.at[1]+c.h<=AT);
    gl.bindFramebuffer(gl.FRAMEBUFFER,atl.f);gl.viewport(0,0,AT,AT);gl.enable(gl.SCISSOR_TEST);gl.scissor(0,0,AT,Math.min(AT,y+row));gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.uniform1i(PV_.u.uPt,1);
    for(const c of CARS_){body(c);gl.uniform2f(PV_.u.uOf,c.of[0],c.of[1]);gl.uniform2i(PV_.u.uAt,c.at[0],c.at[1]);gl.uniform2i(PV_.u.uRg,c.rg[0],c.rg[1]);gl.scissor(c.at[0],c.at[1],c.w,c.h);gl.drawArrays(gl.TRIANGLES,0,3);}
    gl.disable(gl.SCISSOR_TEST);}
  function body({v,m,R,pv,ls}){const night=Ucur.kd<.9,vt_=volume(v.m);gl.activeTexture(gl.TEXTURE8);gl.bindTexture(gl.TEXTURE_3D,vt_);gl.uniform3f(PV_.u.uPos,v.x,v.y,v.z);gl.uniform2f(PV_.u.uHd,Math.cos(v.a),Math.sin(v.a));{const q=v.k3&&v.k3!==1?1/(v.k3*v.k3):1;gl.uniformMatrix3fv(PV_.u.uM,true,q===1?R:R.map(a=>a*q));}gl.uniform4fv(PV_.u.uTi,v.tint||[0,0,0,0]);gl.uniform1f(PV_.u.uFd,v.fade||0);gl.uniform3f(PV_.u.uPv,pv[0],pv[1],pv[2]);gl.uniform1f(PV_.u.uJk,v.R?1:0);gl.uniform3i(PV_.u.uS,m.w,m.h,m.d);gl.uniform1f(PV_.u.uLmp,v.lamp&&night?1:0);gl.uniform1f(PV_.u.uBr,v.brake?1:0);gl.uniform1f(PV_.u.uMine,v===DRV?1:0);gl.uniform1i(PV_.u.uRow,v.pal);gl.uniform1i(PV_.u.uPh,Math.floor(v.ph||0)&1);gl.uniform1i(PV_.u.uNL,ls.length);if(ls.length)gl.uniform4fv(PV_.u.uLt,ls.flat());}
  /* something small in the world changed while you were not building (a fence got smashed): only that bit of the kept picture is drawn again, with its shadow and its lamp light */
  let pend=[],bad=false,soft=false,hurry=0,full_=false,turned=false,isle_=false;
  function patch(c,b,small){const U=c.Uo,q=!small&&U.kd>.12?Math.min(3.2,1/Math.max(.1,U.L[1])):0;let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;const R=U.kd<.9?b[6]||0:0;
    for(const x of[b[0]-R,b[3]+R])for(const y of[b[1],b[4]])for(const z of[b[2]-R,b[5]+R]){const h=Math.max(0,y-16)*q;for(const k of h?[0,h]:[0]){const p=proj(x-U.L[0]*k,k?16:y,z-U.L[2]*k);x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1]);}}
    x0=Math.max(0,Math.floor(x0-c.ox)-3);y0=Math.max(0,Math.floor(y0-c.oy)-3);x1=Math.min(c.w,Math.ceil(x1-c.ox)+3);y1=Math.min(c.h,Math.ceil(y1-c.oy)+3);if(x1<=x0||y1<=y0)return;piece(c,0,x0,y0,x1-x0,y1-y0,U,[]);piece(c,1,x0,y0,x1-x0,y1-y0,U);}
  /* the effects of fx3.js, one by one, each only in the corner of the screen it can be in. air: the ones that hang there, the farthest first */
  function fx(air,S,U){const L=air?FX3.V:FX3.M;if(!L.length||FX3.bad)return false;let P;try{P=air?QB_||(QB_=prog(VS,FXB)):QA_||(QA_=prog(VS,FXA));}catch(e){FX3.bad=String(e.message||e);console.error('fx3',FX3.bad.slice(0,600));return false;}let any=false;if(air)L.sort((a,b)=>toView(a.p[0],a.p[2])[1]-toView(b.p[0],b.p[2])[1]);
    for(const q of L){const b=FX3.box(q);let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const x of[b[0],b[3]])for(const y of[b[1],b[4]])for(const z of[b[2],b[5]]){const p=proj(x,y,z);x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1]);}
      const X0=Math.max(0,Math.floor(x0-camX)-1),X1=Math.min(VW,Math.ceil(x1-camX)+1),Y0=Math.max(0,Math.floor(y0-camY)-1),Y1=Math.min(VH,Math.ceil(y1-camY)+1);if(X1<=X0||Y1<=Y0)continue;const u=P.u;
      if(!any){any=true;gl.bindVertexArray(vao);gl.viewport(0,0,VW,VH);use(P,camX,camY,VW,VH);orgs(P,S);bind(4,S.G);bind(7,S.L);gl.uniform3fv(u.uTone,U.tone.flat());gl.uniform3fv(u.uNight,U.night);gl.uniform3fv(u.uL,U.L);gl.uniform1f(u.uKd,U.kd);gl.uniform1f(u.uT,performance.now()*.001%512);gl.enable(gl.SCISSOR_TEST);gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);}
      const d=q.d||[0,0,0,0],e=q.e||[0,0,0],c=q.c,g=q.g||0,a=q.a==null?1:q.a,k=q.k==null?1:q.k;gl.uniform1i(u.qK,air?FX3.VK[q.t]:FX3.MK[q.t]);gl.uniform4f(u.qA,q.p[0],q.p[1],q.p[2],q.r);gl.uniform4f(u.qB,k,a,q.s||0,air?g:q.n||0);gl.uniform4f(u.qD,d[0]||0,d[1]||0,d[2]||0,air?d[3]||0:d[3]||14);gl.uniform4f(u.qE,e[0]||0,e[1]||0,e[2]||0,air?e[3]||0:g);
      gl.uniform3fv(u.qc1,c[0]);gl.uniform3fv(u.qc2,c[1]);gl.uniform3fv(u.qc3,c[2]);gl.scissor(X0,VH-Y1,X1-X0,Y1-Y0);gl.drawArrays(gl.TRIANGLES,0,3);}
    if(any){gl.disable(gl.SCISSOR_TEST);gl.disable(gl.BLEND);}return any;}
  function dots(n,S){if(!n)return;gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);use(PP,camX,camY,VW,VH);orgs(PP,S);gl.bindVertexArray(pvao);gl.bindBuffer(gl.ARRAY_BUFFER,pbuf);gl.bufferSubData(gl.ARRAY_BUFFER,0,PD,0,n*10);gl.drawArrays(gl.POINTS,0,n);gl.bindVertexArray(null);gl.disable(gl.BLEND);}
  /* the light of a window hangs a little in front of the glass. For the shadows of people it comes out of the wall itself, so nobody can stand behind it and throw their shadow up the house
     (Chris, 23 Dec 2026: "walking up the the cabin makes the light get blocked. but the light is coming from the windows") */
  const OFFW=new WeakMap(),offWall=l=>{let r=OFFW.get(l);if(r&&r.v===LIGHTS)return r.l;const full=(a,b,n)=>{const X=l[0]+a*n,Z=l[2]+b*n;for(const[s,h]of[[0,0],[5,0],[-5,0],[0,-10],[5,-10],[-5,-10]])if(!vox((X+b*s)|0,(l[1]+h)|0,(Z+a*s)|0))return false;return true;};let best=0,bd=17;
    for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]])for(let n=1;n<bd;n++)if(full(a,b,n)){let open=true;for(let k=4;k<14;k+=3)if(vox((l[0]-a*k)|0,l[1]|0,(l[2]-b*k)|0))open=false;if(open){bd=n;best=[a,b];}break;}
    r={v:LIGHTS,l:best?[l[0]+best[0]*(bd+2),l[1],l[2]+best[1]*(bd+2),l[3]+bd,l[4]]:l};OFFW.set(l,r);return r.l;};
  /* can this lamp see this person: past a post is fine, through a house is not */
  const seen=(l,p)=>{const dx=p.x-l[0],dy=p.y+22-l[1],dz=p.z-l[2],n=Math.hypot(dx,dy,dz)||1,h=Math.hypot(dx,dz)||1;for(const s of[0,-9,9]){const ex=dx-dz/h*s,ez=dz+dx/h*s;let ok=true;for(let k=14;k<n-6&&ok;k+=3)if(vox((l[0]+ex*k/n)|0,(l[1]+dy*k/n)|0,(l[2]+ez*k/n)|0))ok=false;if(ok)return true;}return false;};
  const ME4=new Float32Array(64),ME2=new Float32Array(32),ME8=new Float32Array(128);let steady=0,lastU='';
  /* objs: [[x,y,z,id,mode,alpha]...] in tiny cubes. mode 0 solid, 1 flash, 2 ghost, 3 ghost that cannot go there. mark: the square under the ghost */
  function draw(t,objs,mark){if(!ok)return;FLM.step(t);if(cv.width!==VW*SC||cv.height!==VH*SC){cv.width=VW*SC;cv.height=VH*SC;}if(objs.length>MAXO)objs.length=MAXO;for(const o of objs)up(o[3]);const w0=ver+'|'+yaw.p+'|'+tilt.p+'|'+tilt.s;sync();
    bind(0,tW);bind(1,tA);bind(2,tP);bind(3,tF);if(tM)bind(11,tM);gl.activeTexture(gl.TEXTURE6);gl.bindTexture(gl.TEXTURE_2D_ARRAY,tX);
    const U=Ucur,solid=objs.filter(o=>o[4]===0),see=objs.filter(o=>o[4]!==0),want=ver+'|'+yaw.p+'|'+tilt.p+'|'+tilt.s,u=lk(U);if(u!==lastU){lastU=u;steady=0;}else steady++;
    if(pend.length){if(!bad&&front&&front.key===w0){for(const b of pend)patch(front,b);front.key=want;}pend=[];}bad=false;if(flm.length){if(front&&front.key===want)for(const b of flm)patch(front,b,1);if(live)live.key='';flm=[];}
    /* an island that was there when the camera began to turn stays there while its new picture is made */
    if(PLC.sea){if(yaw.p!==yaw.t||tilt.p!==tilt.t){if(isle_)turned=true;}else if(front&&front.key===want)turned=false;}
    let S=null;if(PLC.sea&&!nil){nil=mk(1,1);nil.w=nil.h=0;}
    if(PLC.sea&&!window.LANDB)S=nil;   /* (no island is here at all: nothing but water) */
    else if(PLC.sea&&mode==='play'&&yaw.p===yaw.t&&tilt.p===tilt.t&&!solid.length&&(!onScr(4)||!turned&&(!front||front.key!==want))){/* nothing but water to be seen; or this island's picture is still being made: it comes out of the mist when it is done */S=nil;const on=onScr(4);if(hurry||onScr(400)){if(!front||front.key!==want||front.U!==u&&steady>8){const f0=front;whole(want,U,hurry||(on?5:3));if(front!==f0&&front.key===want){if(front.key!==f0?.key&&on)born=hurry||f0&&f0.w>1&&isle_?-1e9:performance.now();if(on)S=front;}}}full_=!!front&&front.key===want;}
    const old=!front||Math.abs(front.T-U.T)>.02&&Math.abs(front.T-U.T)<.98;
    if(!S&&mode==='play'&&!solid.length&&yaw.p===yaw.t&&tilt.p===tilt.t){/* it must also reach to every side of the screen: one made while the page was still opening was too small, and the ground smeared where it ended */
      const fits=()=>front&&front.key===want&&(PLC.sea||front.ox<=camX&&front.oy<=camY&&front.ox+front.w>=camX+VW&&front.oy+front.h>=camY+VH),good=fits();if(good&&(front.U===u||(auto||RUN)&&!old))S=front;const low=winOn()&&good&&!room_(front,120);if(low)whole(want,old?U:front.Uo,4);else if(!good||front.U!==u)if(auto||steady>8||winOn()&&!good)whole(want,U,good?1:hurry||(PARK?6:TOWN?4:2));full_=fits();if(fits()&&(front.U===u||(auto||RUN)&&Math.abs(front.T-U.T)<.02))S=front;}
    if(!S){if(!live||live.w!==VW||live.h!==VH){kill(live);live=mk(VW,VH);}const k=want+'|'+camX+'|'+camY+'|'+u;
      if(solid.length||live.key!==k){live.ox=camX;live.oy=camY;piece(live,0,0,0,VW,VH,U,solid);piece(live,1,0,0,VW,VH,U);live.key=solid.length?'':k;}S=live;}
    if(see.length){if(hw!==VW||hh!==VH){hw=VW;hh=VH;if(tH)gl.deleteTexture(tH);tH=tex(5);gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA16I,VW,VH);gl.bindFramebuffer(gl.FRAMEBUFFER,fH);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,tH,0);}
      bind(5,null);bind(4,null);gl.bindFramebuffer(gl.FRAMEBUFFER,fH);gl.viewport(0,0,VW,VH);gl.bindVertexArray(vao);gl.disable(gl.BLEND);use(PH,camX,camY,VW,VH);list(PH,see);gl.drawArrays(gl.TRIANGLES,0,3);}
    scr=flat_(scr,VW,VH);gl.bindFramebuffer(gl.FRAMEBUFFER,scr.f);gl.viewport(0,0,VW,VH);gl.disable(gl.BLEND);bind(4,S.G);bind(7,S.L);bind(5,see.length?tH:S.G);gl.bindVertexArray(vao);
    use(P3,camX,camY,VW,VH);orgs(P3,S);gl.uniform3fv(P3.u.uTone,U.tone.flat());gl.uniform3fv(P3.u.uNight,U.night);gl.uniform1f(P3.u.uKd,U.kd);gl.uniform1f(P3.u.uT,t*.001%4096);if(P3.u.uBl){gl.uniform4fv(P3.u.uBl,window.BLAMP3||[0,0,0,0]);gl.uniform2fv(P3.u.uOw,window.SEAORG||[0,0]);gl.uniform1i(P3.u.uNz,14);gl.uniform3fv(P3.u.uBc,LHUE[window.BLAMPH|0]||LHUE[0]);gl.uniform1f(P3.u.uRn,window.SEARUN||0);gl.uniform3fv(P3.u.uLg,TWN&&TWN.J.lagoon||[0,0,0]);gl.uniform4fv(P3.u.uFg,window.SEAF||[-1e6,-1e6,1e6,1e6]);}if(P3.u.uMs&&window.MIST3){const q=window.MIST3;if(!q.t){q.t=gl.createTexture();bind(15,q.t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,q.w,q.h,0,gl.RGBA,gl.UNSIGNED_BYTE,q.a);for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b);}else bind(15,q.t);gl.uniform1i(P3.u.uMs,15);gl.uniform1f(P3.u.uDk,window.MISTD?MISTD():0);}if(P3.u.uFl&&window.FLOW3){const q=window.FLOW3;if(!q.t){q.t=gl.createTexture();bind(14,q.t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA16F,q.w,q.h,0,gl.RGBA,gl.FLOAT,q.a);for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b);}else bind(14,q.t);gl.uniform1i(P3.u.uFl,14);}if(P3.u.uHo){const h=window.LAKEH;gl.uniform4fv(P3.u.uHo,h?h.r:[0,0,0,0]);gl.uniform4fv(P3.u.uHp,h?h.p:[0,0,0,0]);}gl.uniform1i(P3.u.uHas,see.length);
    const Om=new Float32Array(MAXO*2);see.forEach((o,i)=>{Om[i*2]=o[4];Om[i*2+1]=o[5];});gl.uniform2fv(P3.u.uOm,Om);gl.uniform4i(P3.u.uMark,mark?mark[0]:0,mark?mark[1]*16-1:0,mark?mark[2]:0,mark?1:0);gl.uniform3f(P3.u.uSq,mark?mark[3]:1,mark?mark[4]:0,mark&&mark[5]?1:0);{let k=0;for(const p of BODY)if(!p.off&&!p.so&&k<16){const q=proj(p.x,p.y,p.z);if(q[0]<camX-90||q[0]>camX+VW+90||q[1]<camY-70||q[1]>camY+VH+110)continue;ME4.set([p.x,p.y,p.z,p.sr||8.5],k*4);ME2[k*2]=p.sh||29;ME2[k*2+1]=p.up||0;
        if(U.kd<.9){const n=LIGHTS.map(l=>[Math.hypot(l[0]-p.x,l[1]-p.y-14,l[2]-p.z)/l[3],l]).filter(l=>l[0]<.95).sort((a,b)=>a[0]-b[0]).slice(0,5).filter(l=>seen(l[1],p));for(let i=0;i<2;i++)ME8.set(n[i]?LT4(offWall(n[i][1])):[0,0,0,0],k*8+i*4);}k++;}
      gl.uniform1i(P3.u.uMn,k);gl.uniform4fv(P3.u.uMe,ME4);gl.uniform2fv(P3.u.uMh,ME2);gl.uniform4fv(P3.u.uMl,ME8);gl.uniform3fv(P3.u.uL,U.L);}gl.drawArrays(gl.TRIANGLES,0,3);
    /* tyre marks lie on the road, under the cars */
    if(typeof MARKS!=='undefined'&&MARKS.length&&!ROOM){let n=0;const now=performance.now();for(const q of MARKS){if(n>=1300)break;const a=(now-q[2])/5200;PD.set([q[0],16,q[1],2,.07*DTOP[0],.063*DTOP[1],.13*DTOP[2],a>.75?.26:.42,3,a>.9?1:0],n*10);n++;}dots(n,S);}
    if(FX3.M.length){gl.bindFramebuffer(gl.FRAMEBUFFER,scr.f);fx(false,S,U);gl.bindFramebuffer(gl.FRAMEBUFFER,scr.f);gl.viewport(0,0,VW,VH);}
    drive(S,U);
    /* the white water behind a boat: on the sea, under the boat (place-sea.js) */
    if(PLC.sea&&!ROOM&&window.WAKE3){let n=0;gl.bindFramebuffer(gl.FRAMEBUFFER,scr.f);gl.viewport(0,0,VW,VH);const f_=[[92,238],[126,250],[178,255]].map(c=>(c[0]+(c[1]-c[0])*U.kd)/255);for(const q of WAKE3()){if(n>=1300)break;PD.set([q[0],q[1],q[2],q[3],f_[0],f_[1],f_[2],q[4],3,q[5]],n*10);n++;}dots(n,S);}
    let n=0;for(const q of parts){if(n>=400)break;if(q.blink&&Math.sin(q.l*3.3+q.ph)<-.25)continue;const a=q.f?Math.min(1,q.l/q.f):1;let s=q.s;if(q.grow)s=Math.round(q.s+(1-q.l/q.L)*q.grow);const k=q.em?1/255:0;
      PD.set([q.x,q.y,q.z,s,q.c[0]*(k||DTOP[0]/255),q.c[1]*(k||DTOP[1]/255),q.c[2]*(k||DTOP[2]/255),q.mix||1,q.bias||3,q.soft||a<.55?1:0],n*10);n++;}
    const over=CARS_.length&&(n||FX3.V.length);if(over){top_=flat_(top_,VW,VH);gl.bindFramebuffer(gl.FRAMEBUFFER,top_.f);gl.viewport(0,0,VW,VH);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);fx(true,S,U);dots(n,S);}else{gl.bindFramebuffer(gl.FRAMEBUFFER,scr.f);gl.viewport(0,0,VW,VH);fx(true,S,U);dots(n,S);}
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER,scr.f);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,null);gl.blitFramebuffer(0,0,VW,VH,0,0,VW*SC,VH*SC,gl.COLOR_BUFFER_BIT,gl.NEAREST);gl.bindFramebuffer(gl.FRAMEBUFFER,null);
    if(CARS_.length){if(!PC)PC=prog(VS,FC);gl.viewport(0,0,VW*SC,VH*SC);gl.useProgram(PC.p||PC);gl.bindVertexArray(vao);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.enable(gl.SCISSOR_TEST);gl.uniform1i(PC.u.uA,10);gl.uniform1f(PC.u.uSC,SC);gl.uniform1f(PC.u.uH,VH*SC);gl.uniform1i(PC.u.uFl,0);bind(10,atl.t);
      const sx=Math.round((cam.rx-camX)*SC),sy=Math.round((cam.ry-camY)*SC);for(const c of CARS_)put(atl,c.at[0],c.at[1],c.w,c.h,Math.round((c.rg[0]+c.of[0]*c.k-cam.rx)*SC)+sx,Math.round((c.rg[1]+c.of[1]*c.k-cam.ry)*SC)+sy);
      if(over){/* this one is stored bottom up */bind(10,top_.t);gl.uniform1i(PC.u.uFl,VH);put(top_,0,0,VW,VH,0,0);}gl.disable(gl.SCISSOR_TEST);gl.disable(gl.BLEND);}
    draw.kept=S===front;isle_=!!PLC.sea&&S!==nil&&onScr(4);}
  /* THE NEXT ISLAND COMES IN WHILE YOU SAIL (place-sea.js), a little of it every frame, on spare sheets: its shapes (pre), its ground (strip) and where its shores are (shoal). flip: now it is the one that is here, and the
     last one stays as a picture. X Y: how far that picture moves; dx dz: how far its world lies from the new one */
  const spare=()=>{if(tM2)return;tM2=tex(11);gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA8,MX,MZ+PZ*16);tF2=tex(3);gl.texStorage2D(gl.TEXTURE_2D,1,gl.RG8UI,MX,MZ+PZ*16);{const o=new Uint8Array(MX*PZ*16*2);for(let i=0;i<o.length;i+=2)o[i]=250;gl.texSubImage2D(gl.TEXTURE_2D,0,0,MZ,MX,PZ*16,gl.RG_INTEGER,gl.UNSIGNED_BYTE,o);}bind(3,tF);bind(11,tM);};
  const pre=id=>{if(ok){if(SLOT[id])send(id,SLOT[id]);else if(nsl<MAXS)up(id);}};
  const strip=(y,h,a)=>{if(!ok)return;spare();bind(11,tM2);gl.texSubImage2D(gl.TEXTURE_2D,0,0,y,MX,h,gl.RGBA,gl.UNSIGNED_BYTE,a);bind(11,tM);};
  const shoal=(y,h,a)=>{if(!ok)return;spare();bind(3,tF2);gl.texSubImage2D(gl.TEXTURE_2D,0,0,y,MX,h,gl.RG_INTEGER,gl.UNSIGNED_BYTE,a);bind(3,tF);};
  function flip(keep,X,Y,dx,dz){if(!ok)return;[tM,tM2]=[tM2,tM];[tF,tF2]=[tF2,tF];gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,tP);palIn();dirty=true;fieldDirty=false;pend=[];flm=[];jobC=null;full_=turned=isle_=false;if(live)live.key='';if(backC)backC.key='';
    const good=keep&&front&&front.key===ver+'|'+yaw.p+'|'+tilt.p+'|'+tilt.s,o=side;if(good){side=front;side.ox+=Math.round(X);side.oy+=Math.round(Y);side.dx=dx;side.dz=dz;side.ang=yaw.p+'|'+tilt.p+'|'+tilt.s;side.T=front.T;front=o;if(front){front.key='';front.ang='';}}else{if(front)front.key='';if(side)side.key='';}}
  /* is that picture still the right one: the camera has not turned, and it is about the same time of day */
  const sideGood=()=>!!side&&!!side.key&&side.ang===yaw.p+'|'+tilt.p+'|'+tilt.s&&(d=>d<.03||d>.97)(Math.abs((side.T||0)-Ucur.T));
  /* another island took the place of the last one: its shapes, its colours, its ground */
  function anew(){if(side)side.key='';if(!ok)return;SLOT.fill(0);nsl=1;dirty=fieldDirty=true;pend=[];flm=[];jobC=null;gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,tP);palIn();gl.activeTexture(gl.TEXTURE11);gl.bindTexture(gl.TEXTURE_2D,tM);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,MX,MZ+PZ*16,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(TMAP.buffer));if(front)front.key='';if(backC)backC.key='';if(live)live.key='';full_=false;}
  return{init,warm,draw,cv,flame,anew,onScr,pre,strip,shoal,flip,sideGood,noSide(){if(side)side.key='';},get done(){return !!front&&front.key===ver+'|'+yaw.p+'|'+tilt.p+'|'+tilt.s&&!dirty;},pal(){if(ok){gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,tP);palIn();dirty=true;}},redo(ids){if(ok)for(const id of ids)if(SLOT[id])send(id,SLOT[id]);},
    /* only the colours of some blocks changed, not where anything is (the wheel turning): that corner is drawn again and nothing else. touch() made the whole town new, 40 times a second */
    /* the painted ground changed here (gate.js) */
    ground(x,z,w,h){if(!ok||!tM)return;const a=new Uint8Array(w*h*4);for(let i=0;i<h;i++)a.set(TMAP.subarray(((z+i)*MX+x)*4,((z+i)*MX+x+w)*4),i*w*4);bind(11,tM);gl.texSubImage2D(gl.TEXTURE_2D,0,x,z,w,h,gl.RGBA,gl.UNSIGNED_BYTE,a);dirty=true;},
    repaint(ids,box){if(!ok)return;for(const id of ids)if(SLOT[id])send(id,SLOT[id]);flm.push(box);if(jobC)(jobC.late||(jobC.late=new Set())).add(box);},touch(shore){dirty=true;if(!soft)bad=true;if(shore!==false)fieldDirty=true;},patch(box,f){soft=true;try{f();}finally{soft=false;}dirty=true;pend.push(box);},revol,free(m){if(MT[m]&&ok)gl.deleteTexture(MT[m]);MT[m]=null;},set hurry(n){hurry=n;},get full(){return full_;},get kept(){return draw.kept;},get front(){return front&&[front.ox,front.oy,front.w,front.h];},get slots(){return[nsl,MAXS];},get ver(){return ver+(dirty?1:0);},get ok(){return ok;},get err(){return err;},get lost(){return lost;},
    /* this place is being put away: its memory goes back to the phone now, not whenever the browser gets round to it (three places at once was too much for an iPhone, 24 Dec 2026) */
    drop(){if(gl){const x=gl.getExtension('WEBGL_lose_context');ok=false;if(x)x.loseContext();}}};
})();
