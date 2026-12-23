/* THE MINE IN 3D, FOR THE REAL GAME (23 Dec 2026), ?town=mine. Chris: "the cave/mines should have levels", "do the mines work like the original mines with the pickaxe animation, gold chunks, crystals, etc?"
   Nothing is decided here. mine.js (the game) says what the level is: which squares are rock, where the gold, the crystals, the lamps, the ladders, the lift and the dangers are, and how hurt every
   rock is. HERE_.game(S) builds exactly that, out of the level's own stone (the very colours of the cave he loves: mafia2-art/town3d/make_mine3d.py), and builds a corner again when something in it changes.
   A square of the game's mine is two blocks wide here, so a level has the big open rooms and the big rocks of the cave he loves (make_cave.py, south.js). The walls are lumps of stone, tall behind you and low in front, so you always see in. */
const MI={ox:48,oz:480,w:22,h:17,W:704,H:576,Y:64,S:null,V:null,ids:new Map(),lights:[],sig:'',C:null};
const MIn=15,MIo=13,MIr=5;   /* the three boxes of colours: the level's stone, everything else, the rocks you break */
(()=>{let bz0=0,bz1=0;const {W:LW,H:LH,Y:LY}=MI,BH=128,V=new Uint16Array(LW*BH*LY),vi=(x,y,z)=>x+LW*(z-bz0+BH*y),J3=(a,b,c)=>hs(a+911,b*3+17,c+401);
/* ---------- the shape of it ---------- */
const FL=new Uint8Array(LW*LH),DS=new Uint8Array(LW*LH),TOP=new Uint8Array(LW*LH),JT=new Uint8Array(LW*LH),JS=new Int16Array(LW*LH),BL=new Float32Array(LW*LH),TM=new Float32Array(LW*LH),FD=new Uint8Array(LW*LH);
const box=(A,B,r,sx,sy,n,m)=>{for(let j=0;j<m;j++){let s=0;const o=j*sy;for(let i=-r;i<=r;i++)s+=A[o+Math.min(n-1,Math.max(0,i))*sx];for(let i=0;i<n;i++){B[o+i*sx]=s/(2*r+1);s+=A[o+Math.min(n-1,i+r+1)*sx]-A[o+Math.max(0,i-r)*sx];}}};
const nz=(x,z,g,k)=>{const X=x/g,Z=z/g,a=Math.floor(X),b=Math.floor(Z);let u=X-a,v=Z-b;u=u*u*(3-2*u);v=v*v*(3-2*v);const q=(i,j)=>hs(a+i,k,b+j);return(q(0,0)*(1-u)+q(1,0)*u)*(1-v)+(q(0,1)*(1-u)+q(1,1)*u)*v;};
/* the flat stones on top: one spot in every 13 x 13, and how high that stone stands */
const g2=(a,b)=>[a*13+hs(a,61,b)*8,b*13+hs(a,62,b)*8,(hs(a,63,b)-.5)*7];
const TG={w:Math.ceil(LW/13)+2,h:Math.ceil(LH/13)+2};TG.p=[];for(let b=-1;b<TG.h;b++)for(let a=-1;a<TG.w;a++)TG.p.push(g2(a,b));
TG.p.forEach((q,i)=>q.i=i);const tgi=(a,b)=>(b+1)*(TG.w+1)+a+1;
/* the lumps in the face of a wall */
const PW=Math.ceil(LW/17)+3,PH=7,PD=Math.ceil(LH/17)+3,PP_=new Float32Array(PW*PH*PD*5);for(let y=0;y<PH;y++)for(let z=0;z<PD;z++)for(let x=0;x<PW;x++){const o=(x+PW*(z+PD*y))*5;PP_[o]=(x-1)*17+J3(x,y,z)*13;PP_[o+1]=(y-1)*13+J3(x+50,y,z)*9;PP_[o+2]=(z-1)*17+J3(x,y+50,z)*13;PP_[o+3]=(J3(x,y,z+50)-.5)*9;PP_[o+4]=J3(x+9,y+9,z);}
let v0=0,v1=0,vk=0,vj=0;const vor=(x,y,z)=>{const a=(x/17|0)+1,b=(y/13|0)+1,c=(z/17|0)+1;v0=v1=1e9;for(let j=b-1;j<=b+1;j++)for(let k=c-1;k<=c+1;k++)for(let i=a-1;i<=a+1;i++){const o=(i+PW*(k+PD*j))*5,X=PP_[o]-x,Y=(PP_[o+1]-y)*1.2,Z=PP_[o+2]-z,d=X*X+Y*Y+Z*Z;if(d<v0){v1=v0;vj=vk;v0=d;vk=o;}else if(d<v1){v1=d;vj=o;}}v0=Math.sqrt(v0);v1=Math.sqrt(v1);};
const cellOf=(x,z)=>(x>>5)+MI.w*(z>>5),open_=(gx,gy)=>{const S=MI.S;if(gy>=MI.h)return S.way&&gx===S.entry[0];return gx>=0&&gy>=0&&gx<MI.w&&!S.cell[gx+MI.w*gy];};
/* rock with floor all round it stands lower than the rock at the edge of the cave, as in the cave he loves */
const BORD=new Uint8Array(MI.w*MI.h);function isles(){BORD.fill(0);const Q=[];const go=(x,y)=>{if(x<0||y<0||x>=MI.w||y>=MI.h)return;const i=x+MI.w*y;if(BORD[i]||!MI.S.cell[i])return;BORD[i]=1;Q.push([x,y]);};for(let x=0;x<MI.w;x++){go(x,0);go(x,MI.h-1);}for(let y=0;y<MI.h;y++){go(0,y);go(MI.w-1,y);}while(Q.length){const[x,y]=Q.pop();go(x+1,y);go(x-1,y);go(x,y+1);go(x,y-1);}}
function shape(){for(let z=0;z<LH;z++)for(let x=0;x<LW;x++)BL[z*LW+x]=open_(x>>5,z>>5)?1:0;
  for(let k=0;k<2;k++){box(BL,TM,10,1,LW,LW,LH);box(TM,BL,10,LW,1,LH,LW);}
  for(let z=0;z<LH;z++)for(let x=0;x<LW;x++){const i=z*LW+x,o=open_(x>>5,z>>5),b=BL[i]+(nz(x,z,17,71)-.5)*.42+(nz(x,z,7,72)-.5)*.16;/* the middle of an open square always stays open */const m=o&&(x&31)>5&&(x&31)<26&&(z&31)>4&&(z&31)<27;FL[i]=m||b>.5?1:0;DS[i]=FL[i]?0:60;FD[i]=FL[i]?60:0;}const near=D=>{
  /* how far each bit of rock is from the open cave */
  for(let z=0;z<LH;z++)for(let x=0;x<LW;x++){const i=z*LW+x;let d=D[i];if(!d)continue;if(x)d=Math.min(d,D[i-1]+2);if(z){d=Math.min(d,D[i-LW]+2);if(x)d=Math.min(d,D[i-LW-1]+3);if(x<LW-1)d=Math.min(d,D[i-LW+1]+3);}D[i]=d;}
  for(let z=LH-1;z>=0;z--)for(let x=LW-1;x>=0;x--){const i=z*LW+x;let d=D[i];if(!d)continue;if(x<LW-1)d=Math.min(d,D[i+1]+2);if(z<LH-1){d=Math.min(d,D[i+LW]+2);if(x<LW-1)d=Math.min(d,D[i+LW+1]+3);if(x)d=Math.min(d,D[i+LW-1]+3);}D[i]=d;}};near(DS);near(FD);
  /* how high a stone may be before it hides the floor behind it. The view goes up and a little to the left */
  const sx=Math.sin(HOME.yaw),sz=-Math.cos(HOME.yaw);for(const p of TG.p){const I=clamp(p[1]>>5,0,MI.h-1)*MI.w+clamp(p[0]>>5,0,MI.w-1),base=MI.S.cell[I]&&!BORD[I]?25:46;let h=base+p[2];for(let k=3;k<46;k+=3){const X=p[0]+sx*k|0,Z=p[1]+sz*k|0;if(X<0||Z<0||X>=LW||Z>=LH)break;if(FL[Z*LW+X]||X>6&&FL[Z*LW+X-7]&&k<40){h=13.4+p[2]*.16;break;}}p[3]=h;}}
/* a column of rock: how high it is there, and whether it is in a joint between two stones */
let jt=0,js=null;const topAt=(x,z)=>{const a=x/13|0,b=z/13|0;let d0=1e9,d1=1e9,s=null;for(let j=b-1;j<=b+1;j++)for(let i=a-1;i<=a+1;i++){const p=TG.p[tgi(i,j)];if(!p)continue;const d=(p[0]-x)**2+(p[1]-z)**2;if(d<d0){d1=d0;d0=d;s=p;}else if(d<d1)d1=d;}jt=Math.sqrt(d1)-Math.sqrt(d0);js=s;const low=s[3]<20?.25:1,d=DS[z*LW+x]/2;return s[3]-(jt<1.3?1.2*low:0)-Math.max(0,5-d)*.8*low;};

/* ---------- putting a corner of it together: x0..x1, z0..z1 in tiny cubes ---------- */
let bx0=0,bx1=0,o_=[0,0,0];
const put=(x,y,z,c,n)=>{x=Math.round(x+o_[0]);y=Math.round(y+o_[1]);z=Math.round(z+o_[2]);if(x<bx0||x>=bx1||z<bz0||z>=bz1||y<0||y>=LY)return;V[vi(x,y,z)]=c?c|n<<8:0;},got=(x,y,z)=>{x=Math.round(x+o_[0]);y=Math.round(y+o_[1]);z=Math.round(z+o_[2]);return x<0||z<bz0||x>=LW||z>=bz1||y<0||y>=LY?0:V[vi(x,y,z)];};
const K=(k,i)=>MI.C[k]+i,at_=(x,y,z,f)=>{o_=[x,y,z];f();o_=[0,0,0];};
function tops(){for(let z=Math.max(0,bz0-1);z<Math.min(LH,bz1+1);z++)for(let x=Math.max(0,bx0-1);x<Math.min(LW,bx1+1);x++){const i=z*LW+x;TOP[i]=0;if(FL[i]||DS[i]>=35)continue;TOP[i]=Math.max(0,Math.round(Math.min(47,topAt(x,z))));JT[i]=Math.min(255,jt*20);JS[i]=js.i;}}
function ground(){const S=MI.S,B=6;for(let z=bz0;z<bz1;z++)for(let x=bx0;x<bx1;x++){for(let y=0;y<LY;y++)V[vi(x,y,z)]=0;const i=z*LW+x,d=DS[i]/2;
    /* the floor: trodden earth, a bit darker along the walls, pebbles */
    const g=Math.sin(x*.09+Math.sin(z*.07)*2)+Math.sin(z*.11+x*.04)+(hs(x,81,z)-.5)*1.2;let c=g>1?1:g<-1?2:0;const h=hs(x,83,z);if(h>.975)c=3;else if(h<.02)c=2;
    {/* flat little stones trodden into it */const cx=x>>3,cz=z>>3;if(hs(cx,3,cz)<.3){const w=2+(hs(cx,6,cz)*3|0),X=(x&7)-(hs(cx,4,cz)*5|0),Z=(z&7)-(hs(cx,5,cz)*5|0);if(X>=0&&Z>=0&&X<=w&&Z<w)c=X===w?2:Z===w-1?1:3;}}
    c+=12+4*Math.min(5,Math.max(0,Math.round(FD[i]/3.6+(hs(x,84,z)-.5)*.7)));
    if(FL[i])V[vi(x,15,z)]=B+c|MIn<<8;else V[vi(x,15,z)]=1|MIn<<8;
    for(let y=11;y<15;y++)V[vi(x,y,z)]=FL[i]?B+14|MIn<<8:1|MIn<<8;
    if(FL[i]||d>=17.5)continue;
    const hurt=S.hurt.get(cellOf(x,z))|0,top=TOP[i],e=JT[i]/20,s=TG.p[JS[i]];if(top<1)continue;
    for(let y=0;y<top;y++){let c=10,sol=true;if(d<8||y>top-3){vor(x,y,z);const ed=v1-v0,b=PP_[vk+3],q0=Math.min(1,ed/6),bul=(1-(1-q0)*(1-q0))*3.4+b*.2,face=d<7;
        sol=d+bul-hurt*(hs(vk,86,1)>.45?1.6:.1)>3.6;
        if(y>=top-1&&!(face&&ed<1.1)){const q=d+s[2]*.35;c=e<1.3?(d>5?10:9):q<3.4?6:q<6?7:q<9?8:q<12.5?9:q<15?10:11;}else c=stone(x,y,z,ed+0,hurt);}
      if(sol)V[vi(x,16+y,z)]=B+c|MIn<<8;}}}
/* THE GOLD IN A WALL: chunks of it, stuck in the rock and half out of it (Chris, 23 Dec 2026: "look more like gold chunks in the wall rather than gold lines/veins"). Each is one lump cut in flat planes, every plane one tone,
   in a dark socket. A big one or two, then smaller ones round them. A rich wall has more. A hit wall has lost a few */
const hsf=(x,z)=>{const g=(a,b)=>{const X=clamp(x+a,0,LW-1),Z=clamp(z+b,0,LH-1);return DS[Z*LW+X]/2;};return[g(3,0)-g(-3,0),g(0,3)-g(0,-3)];};
const chunksOf=(gx,gy,k)=>{const rich=k==='R'||k==='r',L=[],big=rich?4:3,all=rich?13:9,i0=gx+MI.w*gy;for(let n=0;n<150&&L.length<all;n++){const x=gx*32+1+hs(i0,n,301)*30|0,z=gy*32+1+hs(i0,n,302)*30|0,d=DS[z*LW+x]/2;if(!d||d<3||d>5.5)continue;const t=topAt(x,z),low=t<20,r=L.length<big?(rich?5.6:5)+hs(i0,n,303)*1.6:2.4+hs(i0,n,303)*1.5,hi=Math.min(t-r*(low?.2:1.1),27);if(!low&&hi<r+3)continue;const y=low?t-r*.45:r+1+hs(i0,n,304)*(hi-r-1);
    if(L.some(q=>Math.hypot(q[0]-x,q[1]-y,q[2]-z)<(q[3]+r)*(r<4.2&&q[3]>4.2?.86:1.12)))continue;const g=hsf(x,z),l=Math.hypot(g[0],g[1])||1;L.push([x-g[0]/l*1.1,y,z-g[1]/l*1.1,r,n]);}return L;};
const PLN=(n,s)=>{const P=[];for(let i=0;i<11;i++){const y=1-2*(i+.5)/11,a=i*2.4+hs(n,i,s)*1.1,q=Math.sqrt(1-y*y);P.push([Math.cos(a)*q,y,Math.sin(a)*q,.8+hs(n,i,s+1)*.24]);}return P;};
function gold(){const S=MI.S,B=6;for(const[i,k]of S.vein){const gx=i%MI.w,gy=i/MI.w|0;if(!S.cell[i]||!touch(gx*32+16,gy*32+16,28))continue;const hurt=S.hurt.get(i)|0;
  for(const[cx,cy,cz,r,n]of chunksOf(gx,gy,k)){if(hurt&&r<4.2&&hs(n,i,305)<hurt*.3)continue;const P=PLN(n,i),R=Math.ceil(r+2);
    for(let y=Math.max(1,Math.floor(cy-R));y<cy+R;y++)for(let z=Math.max(bz0,Math.floor(cz-R));z<Math.min(bz1,cz+R);z++)for(let x=Math.max(bx0,Math.floor(cx-R));x<Math.min(bx1,cx+R);x++){const X=x-cx,Y=y-cy,Z=z-cz;let m=-9,b=-9,w=0;for(let q=0;q<11;q++){const p=P[q],e=(p[0]*X+p[1]*Y+p[2]*Z)/p[3];if(e>m){b=m;m=e;w=q;}else if(e>b)b=e;}
      if(m>r+1.5)continue;const o=vi(x,16+y,z);if(m>r){if(V[o]&&V[o]>>8===MIn)V[o]=B+36|MIn<<8;continue;}
      const p=P[w],t=p[1]*.8-p[0]*.3+p[2]*.22+(m-b<.7&&p[1]>-.2?.28:0);V[o]=K('chunk',t>.62?3:t>.16?2:t>-.32?1:0)|MIo<<8;}}}}
/* one cube of the face of a wall: every stone is cut in a few flat planes, light on top, dark underneath, darkest in the gaps */
function stone(x,y,z,ed,hurt){const X=x-PP_[vk],Y=y-PP_[vk+1],Z=z-PP_[vk+2],a=hs(vk,91,2)*3.14,k=PP_[vk+4];if(ed<.9+hurt*.8)return 36;
  let t=3+(k>.72?1:k<.22?-1:0)+(Y>4?1:0)+(Y<-4?-1:0)+((X+Z*.7)*Math.cos(a)+Y*Math.sin(a)>(k-.5)*5?0:-1);if(ed<2.4)t+=Y>0?1:-1;if(ed>5&&Y>0&&hs(x>>2,y>>1,z>>2)>.93)t--;if(y<4)t--;return 36+clamp(t,1,7);}
/* the sides of a high stone that stick up above the one next to it */
function sides(){const B=6;for(let z=Math.max(1,bz0);z<Math.min(LH-1,bz1);z++)for(let x=Math.max(1,bx0);x<Math.min(LW-1,bx1);x++){const i=z*LW+x,t=TOP[i];if(!t||DS[i]<11)continue;const m=Math.min(TOP[i-1],TOP[i+1],TOP[i+LW],TOP[i-LW]);for(let y=Math.max(0,m);y<t-1;y++){vor(x,y,z);V[vi(x,16+y,z)]=B+(DS[i]>24?10:Math.max(36,stone(x,y,z,v1-v0,0)-2))|MIn<<8;}}}

/* ---------- the things in it ---------- */
/* a rock to break. st: how hurt it is, 0 to 2 */
function rock(r){const L4=6,v=(r.a||0)&3,gem='eud'.includes(r.k),p=r.k!=='s',R=(p?[[13.4,19,12.4],[14.4,15.5,12.8],[12.6,20.5,12],[13.8,17,13]]:[[11.4,15,10.6],[13,14,10.8],[10.4,17,10],[11.8,14.5,11.4]])[v],rich=r.k==='r'?.22:0,L=[[0,R[1]*.8,-1]];
  for(let i=0;i<6;i++){const a=i*1.047+v*.6+hs(i,v,31)*.6;L.push([Math.cos(a)*R[0]*.74,R[1]*(.3+hs(i,v,32)*.3),Math.sin(a)*R[2]*.74]);}for(let i=0;i<4;i++){const a=i*1.571+v*.9+.5;L.push([Math.cos(a)*R[0]*.8,R[1]*.02,Math.sin(a)*R[2]*.8]);}
  at_(r.gx*32+15.5,16,r.gy*32+16.5,()=>{for(let y=0;y<31;y++)for(let Z=-15.5;Z<16;Z++)for(let X=-15.5;X<16;X++){const e=(Math.abs(X/R[0])**3+Math.abs(Z/R[2])**3+Math.abs(y/R[1])**3.6)**.32;if(e>1.1)continue;
      let a=99,b=99,i=0,k=0;L.forEach((l,q)=>{const d=Math.hypot(X-l[0],(y-l[1])*1.05,Z-l[2]);if(d<a){b=a;k=i;a=d;i=q;}else if(d<b){b=d;k=q;}});const s=b-a,vein=p&&(v!==1&&i&&k&&i<7&&k<7&&hs(i+k,v,36)>.35-rich||hs(Math.min(i,k)+v*13,Math.max(i,k),33)>(v===1?.62:.48)-rich);
      if(r.st>0&&hs(i,v+r.gx,41)<(r.st>1?.42:.2)&&y>R[1]*.42)continue;/* bits of it are gone */
      const dp=vein?0:Math.max(0,1.6-s)*(.045+r.st*.03);if(e+dp-Math.min(s,5)*.034+(hs(i,v,37)-.5)*.13>.86)continue;
      const t=y/R[1]-X/R[0]*.3-Z/R[2]*.06+(hs(i,v,35)-.5)*.16;
      if(vein&&y>0&&s<2.5+rich*4){put(X,y,Z,K(gem?r.k:'gold',t>.74?2:t>.1?1:0),MIo);continue;}if(vein&&s<3.7+rich*4){put(X,y,Z,L4+(gem?4:5),MIr);continue;}
      put(X,y,Z,L4+(y===0?4:s<.8+r.st*.7?(t<.8?4:3):t>.86?0:t>.42?1:t>.02?2:3),MIr);}});}
/* his cave's own lamp, on a post by the wall */
function lantern(x,y,z){at_(x,y,z,()=>{for(let i=-3;i<4;i++)for(let j=-3;j<4;j++)for(let b=0;b<9;b++){const e=Math.max(Math.abs(i),Math.abs(j)),c=(b===0||b===7)&&e<3?K('iron',0):b>0&&b<7&&e<2?K('fl0',1):b>0&&b<7&&Math.abs(i)===2&&Math.abs(j)===2?K('iron',0):b===8&&e<1?K('iron',1):0;if(c)put(i,b,j,c,MIo);}});}
const post=(x,z)=>{at_(x,16,z,()=>{for(let a=-2;a<3;a++)for(let b=-2;b<3;b++)for(let y=0;y<(Math.max(Math.abs(a),Math.abs(b))<2?24:2);y++)put(a,y,b,K('w3',(a+3)%6),MIo);});lantern(x,40,z);};
function lamp(i){const gx=i%MI.w,gy=i/MI.w|0,x=gx*32+16;let z=gy*32+44;while(z>gy*32+20&&FL[(z-1)*LW+x])z--;post(x,z+3);}
/* dk(y) = how far into the dark it is there, 0 (plain) to 7 (black) */
const inky=(x,y,v)=>clamp(Math.floor(v+BAY[(x+32&3)+4*(y&3)]+.5),0,7);
const rungs=(x,z,y0,y1,dk)=>at_(x,0,z,()=>{const c=(a,y,n)=>{const s=inky(a,y,dk(y));return s>6?MI.C.dark:MI.C.lad+s*3+n;};for(let y=y0;y<y1;y++){for(const s of[-8,6])for(let a=0;a<3;a++)for(let d=0;d<3;d++)put(s+a,y,d,c(s+a,y,a===1?0:a?1:2),MIo);if((y-y0)%7===3)for(let a=-6;a<7;a++)for(let d=0;d<2;d++)for(let q=0;q<2;q++)put(a,y+q,d,c(a,y+q,q?0:1),MIo);}});
function wayDown(){const[gx,gy]=MI.S.shaft,x=gx*32+15.5,z=gy*32+16.5;at_(x,0,z,()=>{for(let X=-15;X<16;X++)for(let Z=-15;Z<16;Z++){const d=Math.hypot(X,Z)+(hs(X>>2,5,Z>>2)-.5)*1.6;if(d>14.6)continue;for(let y=0;y<17;y++)put(X,y,Z,0);if(d>12.6)for(let y=0;y<16;y++){const s=inky(X+Z,y,(15-y)*.52);/* the sides of it: stones, going black */put(X,y,Z,y>14?13:s>6?MI.C.dark:MI.C.pit+s*3+(hs(Math.round(Math.atan2(Z,X)*5),y/5|0,8)*3|0),y>14?MIn:MIo);}else put(X,0,Z,MI.C.dark,MIo);}});rungs(gx*32+16,gy*32+7.5,1,42,y=>y>17?0:(17-y)*.52);}
/* two posts and a beam, as in his cave */
function frame(x,z,w,h,lit){at_(x,16,z,()=>{for(const s of[-1,1]){for(let i=0;i<6;i++)for(let y=0;y<h;y++)for(let d=-5;d<1;d++)put(s*(w-i),y,d,K('w3',y%15===7?6:i),MIo);for(let i=0;i<8;i++)for(let j=0;j<4;j++)for(let d=-4;d<-1;d++)put(s*(w-6-i),h-9+i+j,d,K('w3',j+1),MIo);}
  for(let X=-w-5;X<w+6;X++)for(let j=0;j<7;j++)for(let d=-6;d<2;d++)put(X,h+j,d,K('w3',(X+60)%19===0?6:j===0||j===6?0:1+(j>>1)%4),MIo);});if(lit)lantern(x,h+6,z+4);}
/* the way up: a ladder in a dark opening in the rock */
function wayUp(){const[gx,gy]=MI.S.entry,x=gx*32+16,z=gy*32+3;at_(x,16,z,()=>{for(let X=-14;X<15;X++)for(let y=0;y<44;y++)for(let d=-14;d<2;d++)put(X,y,d,d<-12||Math.abs(X)>12?MI.C.dark:0,MIo);});rungs(x,z-8,16,62,y=>y<36?0:(y-36)*.34);frame(x,z+1,18,38,0);}
/* the lift: the cage of his cave in its timber frame */
function lift(){const[gx,gy]=MI.S.lift,x=gx*32+16,z=gy*32+30;at_(x,16,z,()=>{for(let X=-19;X<20;X++)for(let y=0;y<48;y++)for(let d=-27;d<1;d++)put(X,y,d,0);
    for(let X=-16;X<17;X++)for(let d=-26;d<0;d++)put(X,-1,d,K('w3',(X+40)%5?1+((X+40)/5|0)%3:6),MIo);
    for(let X=-16;X<17;X++)for(let y=0;y<41;y++)for(let d=-26;d<0;d++){const a=Math.abs(X),b=d===-26,f=d===-1,s=a===16;if(!b&&!f&&!s&&y<39)continue;if(f&&a<13&&y<37)continue;const e=y>38||s&&(b||f)||a>14&&(b||f);if(e?(y<40||(X+d)%3):(s?((y+d+80)%8===0||(y-d)%8===0):((X+y+80)%8===0||(X-y+80)%8===0)))put(X,y,d,K('mesh',e?y%2:0),MIo);}
    for(let X=-20;X<21;X++)for(let d=-27;d<-5;d++)for(let y=41;y<44;y++)put(X,y,d,K('w3',(d+40)%6===0?6:y===43?1+((d+40)/6|0)%3:0),MIo);});frame(x,z+3,22,41,1);}
/* the way out at the bottom of level 1: the timber mouth, the day behind it */
function mouth(){const S=MI.S,x=S.entry[0]*32+16,red=S.den;at_(x,0,512,()=>{for(let X=-15;X<16;X++)for(let d=-34;d<64;d++){const k=(d+34)/98,z=512+d;if(z<LH&&FL[z*LW+x+X]&&red){if(BAY[(X+16&3)+4*(d+36&3)]+.47<k*k*.7)put(X,15,d,K('lava',1),MIo);}else if(z<LH&&FL[z*LW+x+X]){/* the light of outside on the floor: plain grey, no colour of its own, so it is right by day and by night. It fades in, softer at the sides */
      const w=1-(X/19)**2*.7,l=clamp((k-.12)*1.12,0,1)**1.5*w*7*clamp((63-d)/20,0,1)+BAY[(X+16&3)+4*(d+36&3)]*.9-.2;if(l>=0)put(X,15,d,K('day',Math.min(6,l|0)),MIo);}}});if(!red)frame(x,514,20,36,0);}
function lava(){const S=MI.S,L=S.lava,on=(x,z)=>x>=0&&z>=0&&L.has(cellOf(x,z));for(const i of L){const gx=i%MI.w,gy=i/MI.w|0;if(!touch(gx*32+16,gy*32+16,18))continue;const w=L.has(i-1),e=L.has(i+1),n=L.has(i-MI.w),s=L.has(i+MI.w);for(let Z=0;Z<32;Z++)for(let X=0;X<32;X++){const x=gx*32+X,z=gy*32+Z,dx=Math.min(w?9:X,e?9:31-X),dz=Math.min(n?9:Z,s?9:31-Z),wb=nz(x,z,9,95)*4,d=Math.min(dx,dz,dx<6&&dz<6?6-Math.hypot(6-dx,6-dz):9)-wb+.6;if(d<0)continue;
      const u=Math.sin(x*.42+nz(x,z,9,96)*5)+Math.sin(z*.5+nz(x,z,11,97)*5);for(let y=13;y<17;y++)put(x,y,z,0);put(x,12,z,K('lava',1),MIo);if(d<1.1)put(x,13,z,K('lava',0),MIo);else put(x,13,z,K('lava',d<2.2?1:u>1.15?5:u>.55?4:u<-1.1?1:u<-.4?2:3),MIo);}}}
function spike(x,z,h,r,hi){at_(x,16,z,()=>{for(let y=0;y<h;y++){const q=r*(1-y/h)+.35;for(let X=-6;X<7;X++)for(let Z=-6;Z<7;Z++)if(Math.hypot(X,Z)<=q)put(X,y,Z,y>h-3?K('bone',2):6+(X<0?0:X>0?2:1),y>h-3?MIo:MIr);}});}
function spikes(i,v){const x=i%MI.w*32,z=(i/MI.w|0)*32;[[[7,8,14,4],[24,9,12,4],[15,20,21,5.4]],[[24,8,15,4.2],[8,11,12,3.8],[17,21,20,5.4]],[[7,9,15,4.2],[25,11,11,3.6],[17,21,21,5.4]]][v|0].forEach(q=>spike(x+q[0],z+q[1],q[2],q[3]));}
function pops(i){const x=i%MI.w*32+8,z=(i/MI.w|0)*32+8;for(const a of[3,8,13])for(let X=-2;X<3;X++)for(let Z=-2;Z<3;Z++){const e=Math.max(Math.abs(X),Math.abs(Z));if(e===2&&Math.abs(X)===Math.abs(Z))continue;if(e<2){for(let y=9;y<17;y++)put(x+a+X-.5,y,z+10+Z,0);put(x+a+X-.5,9,z+10+Z,MI.C.dark,MIo);}else put(x+a+X-.5,15,z+10+Z,K('iron',Z<0?1:3),MIo);}}
function shroom(x,z,t){for(const[a,b,h,r]of[[0,0,7,3.4],[5,2,4,2.4],[-4,3,5,2.2]])at_(x+a,16,z+b,()=>{for(let y=0;y<h;y++)put(0,y,0,K('bone',2),MIo);for(let y=0;y<4;y++)for(let X=-4;X<5;X++)for(let Z=-4;Z<5;Z++)if(Math.hypot(X,Z,y*1.5)<=r)put(X,h+y,Z,K('sh'+t,y===0?0:hs(X+9,y,Z)>.8?2:1),MIo);});}
function crack(){const C=MI.S.crack,x=C.gx*32+16;let z=C.gy*32+44;while(z>C.gy*32+20&&FL[(z-1)*LW+x])z--;if(C.open){for(let y=0;y<34;y++){const w=y>24?11-(y-24)*.9:11;for(let X=-13;X<14;X++)for(let d=-24;d<6;d++){if(Math.abs(X)>w+hs(X,y>>1,5)*1.6)continue;put(x+X,16+y,z+d,d<-21?(y<12?K('crack',0):MI.C.dark):0,MIo);}}for(let X=-11;X<12;X++)for(let d=-21;d<1;d++)put(x+X,15,z+d,MI.C.dark+1,MIo);return;}
  let X=0;for(let y=2;y<34;y++){if(y%3===0)X+=hs(y,7,1)>.5?1:-1;X=clamp(X,-4,4);for(let d=3;d>-7;d--)for(const a of[0,1,...(y%7===3?[2,3,4]:y%9===5?[-1,-2,-3]:[])])if(got(x+X+a,16+y,z+d))put(x+X+a,16+y,z+d,K('crack',a>1||a<0?0:y%5<2?2:1),MIo);}}
function slab(q){const x=q[0]*32+15.5,z=q[1]*32+16;at_(x,0,z,()=>{for(let X=-12;X<13;X++)for(let Z=-11;Z<12;Z++){if(Math.abs(X)+Math.abs(Z)>17)continue;for(let y=12;y<(q[2]?16:14);y++)put(X,y,Z,q[2]?6+(y===15?(hs(X>>1,4,Z>>1)>.7?1:0):3):y<13?K('lava',0):K('lava',1),q[2]?MIr:MIo);}});}
/* Pip's den: the bent bars, the crystals, his nest, the little pool */
function den(){const D=MI.S.den,[cx,cy]=D.cage,x=cx*32-2,z=cy*32+16;if(touch(x+50,z,60))at_(x,16,z,()=>{for(let i=0;i<20;i++){const X=i*5+1,L=i===8,R=i===11;if(i===9||i===10)continue;for(let y=0;y<38;y++){const k=20-y,off=(L||R)&&k>0?Math.min(6,Math.round(k*.42))*(L?-1:1):0;if((L||R)&&y<3)continue;for(let a=0;a<2;a++)for(let d=0;d<2;d++)put(X+off+a,y,d,K('iron',a?1:d?3:2),MIo);}}
    for(let X=-2;X<102;X++)for(let y=0;y<4;y++)for(let d=-1;d<3;d++)put(X,36+y,d,K('iron',y===3?3:y===0?1:2),MIo);for(let X=0;X<100;X++)if(X<36||X>62)for(let y=0;y<3;y++)for(let d=0;d<2;d++)put(X,y,d,K('iron',y===2?3:1),MIo);});
  for(const[gx,gy,a]of D.gems)if(touch(gx*32+16,gy*32+16,18))rock({gx,gy,k:'d',a,st:0});const px=D.pip[0]*2,pz=D.pip[1]*2;if(touch(px,pz,30))for(let X=-25;X<26;X++)for(let Z=-18;Z<19;Z++){const d=Math.hypot(X/24,Z/17);if(d>1.02)continue;const h=d>.76?3+(hs(X,8,Z)>.5?1:0):1;for(let y=0;y<h;y++)put(px+X,16+y,pz-2+Z,d>.76?K('nest',hs(X,y,Z)*3|0):K('nest',hs(X>>1,9,Z>>1)>.5?4:3),MIo);}
  const ux=D.pool[0]*2,uz=D.pool[1]*2;if(touch(ux,uz,20))for(let X=-17;X<18;X++)for(let Z=-9;Z<10;Z++){const d=Math.hypot(X/16.6,Z/8.4);if(d>1)continue;put(ux+X,15,uz+Z,0);put(ux+X,14,uz+Z,K('water',d>.88?0:hs(X>>2,6,Z>>1)>.86?2:1),MIo);}}

/* the rails: from the lift, by the widest way, to the far end of the level. The game only knows floor, so nothing is in the way */
MI.rail=[];MI.end=null;MI.more=[];function layRail(){const S=MI.S,R=MI.rail=[];MI.end=null;if(S.den||!S.lift)return;const n=MI.w*MI.h,bad=new Set([...S.lava,...S.spikes.map(q=>q[0]),...S.pops,...S.rocks.map(r=>r.gx+MI.w*r.gy)]);if(S.shaft)bad.add(S.shaft[0]+MI.w*S.shaft[1]);const s=S.lift[0]+MI.w*(S.lift[1]+1);
  const ok=i=>i>=0&&i<n&&!S.cell[i]&&!bad.has(i),D=new Float32Array(n).fill(1e9),F=new Int32Array(n).fill(-1),N=[1,-1,MI.w,-MI.w],Q=[s];if(!ok(s))return;D[s]=0;while(Q.length){let b=0;for(let j=1;j<Q.length;j++)if(D[Q[j]]<D[Q[b]])b=j;const i=Q.splice(b,1)[0];for(const d of N){const k=i+d;if(!ok(k))continue;let w=1;for(const e of[...N,MI.w+1,MI.w-1,1-MI.w,-1-MI.w])if(S.cell[k+e])w+=.45;if(F[i]>=0&&i-F[i]!==d)w+=.7;if(D[i]+w<D[k]){D[k]=D[i]+w;F[k]=i;if(!Q.includes(k))Q.push(k);}}}
  /* it ends in the back wall, in an old drift with the cart standing in it */
  const drift=i=>{const w=MI.w;for(const k of[i-w,i-2*w])for(const e of[-1,0,1])if(!S.cell[k+e]||S.vein.has(k+e))return false;return i>3*w&&!S.lamps.includes(i-w)&&!(S.crack&&S.crack.i===i-w)&&!(S.up&&i%w===S.entry[0]);};
  let e=-1,b=0;for(let i=0;i<n;i++)if(D[i]<1e8&&D[i]+(drift(i)?4:0)>b){b=D[i]+(drift(i)?4:0);e=i;}if(e<0)return;let P=[];for(let i=e;i>=0;i=F[i])P.push([i%MI.w*32+16,(i/MI.w|0)*32+16]);P.reverse();P.unshift([S.lift[0]*32+16,S.lift[1]*32+30]);
  if(drift(e)&&P.length>3){MI.end=e;const q=P[P.length-1];P.push([q[0],q[1]-26],[q[0],q[1]-46]);}
  for(let t=0;t<3;t++){const O=[P[0]];for(let i=0;i<P.length-1;i++){const[a,b_]=[P[i],P[i+1]];O.push([a[0]*.75+b_[0]*.25,a[1]*.75+b_[1]*.25],[a[0]*.25+b_[0]*.75,a[1]*.25+b_[1]*.75]);}O.push(P[P.length-1]);P=O;}
  let l=0;for(let i=0;i<P.length-1;i++){const[a,b_]=[P[i],P[i+1]],L=Math.hypot(b_[0]-a[0],b_[1]-a[1]);if(!L)continue;const tx=(b_[0]-a[0])/L,tz=(b_[1]-a[1])/L;for(let q=l?1-l%1:0;q<L;q+=.5)R.push([a[0]+tx*q,a[1]+tz*q,tx,tz,l+q]);l+=L;}}
function rails(){for(const[x,z,tx,tz,l]of MI.rail){if(!touch(x,z,13))continue;const n=l/8|0,k=l%8|0,in_=MI.end!=null&&z<(MI.end/MI.w|0)*32+4&&Math.abs(x-MI.end%MI.w*32-16)<3;for(let o=-10.5;o<=10.5;o+=.5){const X=Math.floor(x+tz*o),Z=Math.floor(z-tx*o),a=Math.abs(o);if(X<0||Z<0||X>=LW||Z>=LH||!FL[Z*LW+X]&&!in_)continue;const rl=a>=5&&a<7;if(k<5&&a<=10-(hs(n,o>0?1:0,4)>.6?1:0)&&!rl)put(X,16,Z,K('tie',k===4?4:((hs(n,1,1)*4|0)+(hs(n,o>>1,k)>.8?1:0))%4),MIo);if(rl){put(X,16,Z,K('mesh',0),MIo);put(X,17,Z,K('rail',a<6?0:1),MIo);}}}}

/* the old drift: dark, darker the further in, and his cart full of rock and gold */
function drift(){const x=MI.end%MI.w*32+16,z=(MI.end/MI.w|0)*32;if(!touch(x,z-14,36))return;at_(x,0,z,()=>{for(let X=-17;X<18;X++)for(let d=-38;d<8;d++){for(let y=16;y<54;y++){const e=Math.abs(X)>14||d<-36||y>16+37-Math.max(0,Math.abs(X)-8);if(!e)put(X,y,d,0);else if(d<0&&y<54)put(X,y,d,d>-6?14:d>-14?15:16,MIn);}if(Math.abs(X)<15)put(X,15,d,d>-8?21:d>-18?18:17,MIn);}});frame(x,z+3,20,37,0);}
function cart(){const x=MI.end%MI.w*32+16,z=(MI.end/MI.w|0)*32-3;if(!touch(x,z,20))return;const G=[[-6,-2,19,4.4],[1,1,20,4.8],[7,-2,19,4.2],[-3,3,18.4,3.8],[5,3,18.4,3.8],[-9,2,18,3.2]],T=i=>[K('tub',i),MIo];
  at_(x,16,z,()=>{for(let u=-16;u<17;u++)for(let v=-12;v<13;v++)for(let y=1;y<26;y++){const a=Math.abs(u),b=Math.abs(v),hl=11.4+(y-6)*.24,hw=7.4+(y-6)*.2;let c=null;if(y<=8&&b>4&&b<8&&y>1){const q=Math.min(Math.hypot(u-7,y-4.6),Math.hypot(u+7,y-4.6));if(q<3.3)c=b===5?T(8):q<1.2?T(4):q<2.3?[K('iron',1),MIo]:T(5);}
    if(y>4&&y<7&&a<=13&&b<=5)c=a>11?[K('iron',1),MIo]:T(8);if(y>6&&y<18&&a<=hl&&b<=hw){const wl=a>hl-2||b>hw-2;if(y<8||wl){const co=a>hl-3.2&&b>hw-3.2,bd=a<1.6||co;c=y===17?T(4):y===16?T(5):bd?(y%5===2&&a%2===0?T(6):T(7)):(y-7)%3===0?T(0):T(1+(hs((y-7)/3|0,u>0?1:0,v>0?1:0)*3|0));}else if(y<16)c=T(9);}
    if(!c&&y>13){let bi=-1,m=9;G.forEach((g,n)=>{const d=Math.sqrt((u-g[0])**2+(v-g[1])**2+((y-g[2]+2)*1.1)**2)/g[3];if(d<m){m=d;bi=n;}});if(m<1&&a<hl-1&&b<hw-1){const t=(y-G[bi][2]+2)/G[bi][3]-u*.02;c=bi===1||bi===3||bi===5?[K('gold',t>.62?2:t>.05?1:0),MIo]:[6+(t>.62?0:t>.05?1:3),MIr];}}
    if(c)put(v,y,u,c[0],c[1]);}});}
/* his cave has a lamp in every corner: posts along the walls where the game has none */
function moreLamps(){const S=MI.S,w=MI.w,O=MI.more=[],L=[...S.lamps.map(i=>[i%w*32+16,(i/w|0)*32+40]),...(S.lift?[[S.lift[0]*32+16,S.lift[1]*32+40]]:[])];if(S.den)return;const no=new Set([...S.lava,...S.spikes.map(q=>q[0]),...S.pops,...S.rocks.map(r=>r.gx+w*r.gy)]);if(S.shaft)no.add(S.shaft[0]+w*S.shaft[1]);if(MI.end!=null)no.add(MI.end);if(S.up)no.add(S.entry[0]+w*S.entry[1]);
  const wall=(x,y)=>S.cell[x+w*y]&&!(S.lift&&x===S.lift[0]&&y===S.lift[1]),C=[];for(let y=2;y<MI.h-2;y++)for(let x=1;x<w-1;x++){const i=x+w*y;if(S.cell[i]||no.has(i)||S.lift&&Math.abs(x-S.lift[0])<2&&y===S.lift[1]+1)continue;const o=hs(x,y,77);if(wall(x,y-1)&&!S.vein.has(i-w)&&!(S.crack&&S.crack.i===i-w))C.push([o,x,y,0]);if(wall(x-1,y)&&!S.vein.has(i-1))C.push([o+1,x,y,1]);if(wall(x+1,y)&&!S.vein.has(i+1))C.push([o+1,x,y,2]);if(wall(x,y+1))C.push([o+2,x,y,3]);}
  C.sort((p,q)=>p[0]-q[0]);const fl=(x,z)=>FL[z*LW+x];for(const[,gx,gy,k]of C){let x=gx*32+16,z=gy*32+16;if(L.some(q=>Math.hypot(q[0]-x,q[1]-z)<112))continue;if(k===0)while(z>gy*32&&fl(x,z-1))z--;if(k===1)while(x>gx*32&&fl(x-1,z))x--;if(k===2)while(x<gx*32+31&&fl(x+1,z))x++;if(k===3)while(z<gy*32+31&&fl(x,z+1))z++;x+=k===1?3:k===2?-3:0;z+=k===0?3:k===3?-3:0;
    if(MI.rail.some(q=>Math.abs(q[0]-x)<11&&Math.abs(q[1]-z)<11))continue;L.push([x,z]);O.push([x,z,gx+w*gy+[-w,-1,1,w][k]]);}}

/* ---------- all of a corner, then into blocks ---------- */
const touch=(x,z,r)=>x+r>bx0&&x-r<bx1&&z+r>bz0&&z-r<bz1;
function raster(){const S=MI.S;tops();ground();sides();gold();const T=(i,q)=>touch(i%MI.w*32+16,(i/MI.w|0)*32+16,q||24),E=S.entry[0]*32+16,cart_=MI.end!=null&&S.cell[MI.end-MI.w];
  if((S.way||S.den)&&touch(E,544,90))mouth();if(cart_)drift();rails();if(cart_)cart();lava();for(const q of S.slabs)if(touch(q[0]*32+16,q[1]*32+16,20))slab(q);
  if(S.up&&touch(E,S.entry[1]*32,36))wayUp();if(S.shaft&&touch(S.shaft[0]*32+16,S.shaft[1]*32+16,24))wayDown();if(S.crack&&T(S.crack.i,44))crack();
  for(const i of S.lamps)if(S.cell[i]&&!S.cell[i+MI.w]&&T(i,36))lamp(i);for(const q of MI.more)if(S.cell[q[2]]&&touch(q[0],q[1],6))post(q[0],q[1]);for(const[i,v]of S.spikes)if(T(i))spikes(i,v);for(const i of S.pops)if(T(i))pops(i);for(const q of S.deco)if(touch(q[1]*2,q[2]*2,14))shroom(q[1]*2,q[2]*2,q[3]);
  if(S.den)den();for(const r of S.rocks)if(touch(r.gx*32+16,r.gy*32+16,17))rock(r);if(S.lift&&touch(S.lift[0]*32+16,S.lift[1]*32+16,44))lift();}
function blocks(ids){const X0=bx0>>4,X1=Math.ceil(bx1/16),Z0=bz0>>4,Z1=Math.ceil(bz1/16);
  for(let by=0;by<LY>>4;by++)for(let bz=Z0;bz<Z1;bz++)for(let bx=X0;bx<X1;bx++){const k=bx+64*(bz+64*by),j=ci(bx+(MI.ox>>4),by,bz+(MI.oz>>4));let id=MI.ids.get(k),any=false,full=!by,m=id&&M[id],c=null,n=null;
      for(let y=0;y<16;y++)for(let z=0;z<16;z++){let o=vi(bx*16,by*16+y,bz*16+z);for(let x=0;x<16;x++,o++){const v=V[o];if(!v){continue;}if(!any){any=true;c=new Uint8Array(4096);n=new Uint8Array(4096);}if(full&&(v&255)!==1&&!(v>>8===MIn&&(v&255)===1))full=false;c[y<<8|z<<4|x]=v&255;n[y<<8|z<<4|x]=v>>8;}}
      if(!any){W[j]=0;continue;}if(full){W[j]=MI.blk;continue;}if(!id){id=model(null,{mat:'stone'});MI.ids.set(k,id);m=M[id];}m.c=c;m.n=n;W[j]=id;ids.push(id);}
  return ids;}
function lampsOf(){const S=MI.S,L=[],P=(x,y,z,r,c)=>L.push([MI.ox+x,y,MI.oz+z,r,c||0]),c_=(g,o)=>g*32+16+(o||0);
  for(const i of S.lamps)if(S.cell[i]&&!S.cell[i+MI.w])P(c_(i%MI.w),44,c_(i/MI.w|0,20),104);for(const q of MI.more)if(S.cell[q[2]])P(q[0],44,q[1],104);if(S.lift)P(c_(S.lift[0]),48,c_(S.lift[1],22),104);if(S.up)P(c_(S.entry[0]),50,c_(S.entry[1],4),90);if(S.way)P(c_(S.entry[0]),40,544,130);
  for(const p of S.pools)P(p[0]*2,26,p[1]*2,80+p[2]*9,2);if(S.crack)P(c_(S.crack.gx),34,c_(S.crack.gy,24),S.crack.open?90:60,1);for(const q of S.deco)P(q[1]*2,26,q[2]*2+3,56,4);if(S.den){for(const g of S.den.gems)P(c_(g[0]),36,c_(g[1],8),90,1);P(S.den.pip[0]*2,50,S.den.pip[1]*2+20,140,1);P(c_(S.entry[0]),30,520,110,2);}
  MI.lights=L;}
/* the game says what is there now. A new level: all of it. Otherwise only the squares that are different */
MI.build=S=>{const O=MI.S,f=!O||O.key!==S.key;MI.C=TWN.J.col;for(const k of['vein','hurt'])S[k]=new Map(S[k]);S.lava=new Set(S.lava);MI.S=S;let R=[0,0,LW,LH];
  if(!f){const D=[],d=(x,z,a,b)=>D.push([x-a,z-b,x+a,z+b]),cell=i=>d(i%MI.w*32+16,(i/MI.w|0)*32+16,40,40);let dug=false;for(let i=0;i<S.cell.length;i++)if(S.cell[i]!==O.cell[i]){const x=i%MI.w*32+16,z=(i/MI.w|0)*32+16;D.push([x-46,z-46,x+66,z+100]);dug=true;}
    for(const k of['vein','hurt'])for(const i of new Set([...S[k].keys(),...O[k].keys()]))if(S[k].get(i)!==O[k].get(i))cell(i);
    const key=r=>[r.gx,r.gy,r.k,r.st].join(),a=new Set(O.rocks.map(key)),b=new Set(S.rocks.map(key));for(const[L,o]of[[O.rocks,b],[S.rocks,a]])for(const r of L)if(!o.has(key(r)))d(r.gx*32+16,r.gy*32+16,17,17);
    const js_=JSON.stringify;if(js_(S.slabs)!==js_(O.slabs))for(const q of S.slabs)d(q[0]*32+16,q[1]*32+16,18,18);if(js_(S.crack)!==js_(O.crack)&&S.crack)cell(S.crack.i);if(js_(S.lamps)!==js_(O.lamps))for(const i of new Set([...S.lamps,...O.lamps]))cell(i);
    if(!D.length)return;R=[Math.min(...D.map(q=>q[0])),Math.min(...D.map(q=>q[1])),Math.max(...D.map(q=>q[2])),Math.max(...D.map(q=>q[3]))];if(dug)shape();}
  else{isles();shape();layRail();moreLamps();}
  if(!MI.blk)MI.blk=W[ci(0,0,0)];bx0=clamp(R[0]>>4,0,LW>>4)*16;bx1=clamp(Math.ceil(R[2]/16),0,LW>>4)*16;const z0=clamp(R[1]>>4,0,LH>>4)*16,z1=clamp(Math.ceil(R[3]/16),0,LH>>4)*16,ids=[];if(bx1<=bx0||z1<=z0)return;
  for(bz0=z0;bz0<z1;bz0+=BH){bz1=Math.min(z1,bz0+BH);raster();blocks(ids);}lampsOf();V3.redo(ids);
  if(f){findLights();V3.touch(false);}else V3.patch([MI.ox+bx0,0,MI.oz+z0,MI.ox+bx1,64,MI.oz+z1,60],()=>{findLights();V3.touch(false);});};})();
HERE_.build=()=>{const f=findLights;findLights=()=>{f();LIGHTS.push(...MI.lights);};me.x=MI.ox+368;me.z=MI.oz+480;me.y=16;me.hx=0;me.hz=-1;cabinsInit();};
HERE_.game=S=>MI.build(S);
