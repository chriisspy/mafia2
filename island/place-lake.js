/* MAFIA 2 island builder test: Fisherman Joe's lake in 3D (22 Dec 2026), ?town=lake. After his own picture (assets/fishing/lake.png); mafia2-art/town3d/make_lake.py makes it.
   His pines and bushes stand where he put them with the map builder (assets/fishing/layout.json). You get here off the end of the jetty in the town, as in the game, and leave by the path at the bottom.
   Fishing is the ordinary fishing of life.js: anywhere by the water, and off the jetty. Nothing pays or costs anything here. */
const LK_X=-25,LK_Z=384,lkAt=(x,z)=>[x+LK_X,z+LK_Z];
HERE_.build=F=>{const free=(x,z)=>F&&x>=0&&z>=0&&x<GX&&z<GZ&&F[z][x]==='1',hi=(x,z)=>x>=0&&z>=0&&x<GX&&z<GZ&&TWN.J.high[z][x]==='1',o_=[0];
  /* one big thing, standing on the grass (level 1) or up on the high ground (level 3) */
  const fits=(m,x,z,l)=>m.cells.every(([a,b,c])=>{const X=x+a,Z=z+c;return X>=0&&Z>=0&&X<GX&&Z<GZ&&(b||l>1?(l>1?hi(X,Z)||b>0:1):1)&&(l>1?b>0||hi(X,Z):free(X,Z))&&l+b<GY&&!W[ci(X,l+b,Z)];}),stand=(m,x,z,l)=>{const o=objN++;for(const[a,b,c,id]of m.cells){const i=ci(x+a,l+b,z+c);W[i]=need(id);OBJ[i]=o;}};
  const near_=[[0,0],[0,-1],[1,0],[-1,0],[0,1],[1,-1],[-1,-1],[1,1],[-1,1],[0,-2],[2,0],[-2,0],[0,2],[2,-1],[-2,1]];
  const pines=[WILD[6][0],WILD[10][0],WILD[11][0],WILD[5][0],WILD[10][0],WILD[11][0]],wide=[WILDB[0][0],WILDB[1][0],WILDB[5][0]],round_=[WILDB[2][0],WILDB[3][0],WILDB[4][0]];
  if(TWN&&TWN.J.props)TWN.J.props.forEach(([k,px,pz],n)=>{const X=px>>4,Z=pz>>4,L=k===0?[pines[n*7%6],pines[1+n%2]]:k===1?[wide[n%3],round_[n%3]]:k===2?[round_[n%3]]:null;
    if(!L){for(const[a,b]of near_)if(free(X+a,Z+b)&&!W[ci(X+a,1,Z+b)]){const i=ci(X+a,1,Z+b);W[i]=need(n%3?pickId(IT('Bush'),X+a,1,Z+b,0):ID.tall);break;}return;}
    for(const m of L)for(const[a,b]of near_){const x=X+a,z=Z+b,l=hi(x,z)?3:1;if(fits(m,x,z,l)){stand(m,x,z,l);return;}}});
  /* grass, flowers and small bushes on the high ground */
  for(let z=0;z<GZ;z++)for(let x=0;x<GX;x++)if(hi(x,z)&&!W[ci(x,3,z)]){const h=hs(x,z,61);const id=h<.2?pickId(IT('Bush'),x,3,z,0):h<.42?ID.tall:h>.88?pickId(IT('Flowers'),x,3,z,0):0;if(id)W[ci(x,3,z)]=need(id);}
  for(const[x,z,r]of[[15,41,1],[34,47,3]])if(free(x,z)&&!W[ci(x,1,z)])place(IT('Bench'),x,1,z,r);
  /* the wood closes in all round, further out than his picture goes */
  if(F){const deep=(x,z)=>Math.hypot((x*16+8-415)/1.02,(z*16+8-629)*.98)-300+(hs(x>>1,z>>1,9)-.5)*46;
    wildWood(0,0,GX,GZ,47,(x,z)=>free(x,z),(x,y,z)=>at(x,y,z),(x,y,z,id,o)=>{const i=ci(x,y,z);W[i]=need(id);OBJ[i]=o;},(x,z)=>deep(x,z)>0?clamp(deep(x,z)/70,.12,1):.035);
    const og=(x,y,z)=>OUTW[x+GX*(z+PZ*y)],os=(x,y,z,id)=>{OUTW[x+GX*(z+PZ*y)]=need(id);},of=(x,z)=>F[GZ+z][x]==='1',full_=(x,z)=>.55+.45*hs(x>>2,z>>2,19);
    for(let t=0;t<6;t++)wildWood(t%3*16,(t/3|0)*16,16,16,20+t,of,og,os,full_);wildWood(48,0,2,32,31,of,og,os,full_);wildWood(0,32,48,2,32,of,og,os,full_);}
  [me.x,me.z]=lkAt(432,446);me.y=groundAt(me.x,me.z,20);me.hx=0;me.hz=-1;reshapeAll();cabinsInit();};

/* ---------- Joe ----------
   Behind his counter, day and night, as in the game. There is one picture of him, from the front, so he always looks out over his fish. He blinks */
JOBS.joe=(p,dt)=>{p.y=30;/* his picture stops at the belt: the counter hides the rest */p.hx=0;p.hz=1;p.bl=(p.bl??2)-dt;if(p.bl<0)p.bl=2.2+Math.random()*3.4;p.fr=p.bl<.13?'blink':null;};
HERE_.folk=()=>{FOLK_OUT.joe=[-1,2];LINES.joe=[["Mornin'. Or evenin'. The fish don't care which."],["Those were swimming an hour ago.","Well. Two hours. Look at them, though."],["Off the end of the jetty. That's where I'd stand.","I wouldn't tell just anybody."],["Boat's mine. Sit in it if you like.","Don't untie it."],["Somebody pulled a boot out of there last week.","It was mine. I was glad to see it."],["The trick is to wait for the float to go under.","Then don't wait."],["I've been after one fish in there for nine years.","He knows my name by now."]];
  const p=addFolk('joe',SX_JOE,SZ_JOE,'joe');p.post=1;p.desk=true;};
const SX_JOE=536+LK_X+42,SZ_JOE=212+LK_Z-16;
/* over the counter: he is a little further off than other people */
ACTS.splice(1,0,()=>{const p=FOLK[0];if(!p||p.off||p.name!=='joe'||Math.abs(me.x-p.x)>44||me.z-p.z<14||me.z-p.z>44)return null;return{ic:'talk',go:()=>{me.hx=0;me.hz=-1;say(p,LINES.joe[p.said++%LINES.joe.length]);}};});

/* ---------- places to sit that are not ordinary benches: the stool, the edge of the jetty, the boat, the logs ----------
   x, z, how high the seat is, which way you look, how close you must be */
const lkSit=(px,pz,h,fx,fz,r)=>{const[x,z]=lkAt(px,pz);return{x,z,h,fx,fz,r};};
const LK_SEATS=[lkSit(444,335,26,0,-1,13),lkSit(410,389,18,-1,0,10),lkSit(454,389,18,1,0,10),lkSit(381,260,17,1,0,40),lkSit(279,280,25,0,1,17),lkSit(695,151,25,0,1,17),lkSit(608,424,25,0,1,17),lkSit(680,13,25,0,1,17)];
function lkNear(){let b=null,bd=1e9;for(const s of LK_SEATS){const d=Math.hypot(me.x-s.x,me.z-s.z);if(d<s.r&&d<bd){bd=d;b=s;}}return b;}
function lkSitDown(s){const c=[(s.x-8)/16,1,(s.z-8)/16],i=ci(s.x>>4,1,s.z>>4);SIT={i,x:c[0],y:1,z:c[2],fx:s.fx,fz:s.fz,id:WS[i],from:[me.x,me.y,me.z],t:0,to:[s.x,s.h-3,s.z]};me.walk=false;me.hx=s.fx;me.hz=s.fz;snd('step_wood',{});}
ACTS.splice(1,0,()=>{const s=!SIT&&!ROD&&lkNear();return s?{ic:'sit',go:()=>lkSitDown(s)}:null;});

/* ---------- the water is alive: now and then a fish jumps ---------- */
const LKF={t:3,f:null};
function lkFish(dt){const F_=LKF.f;if(!F_){if((LKF.t-=dt)>0||blk())return;LKF.t=4+Math.random()*7;for(let k=0;k<12;k++){const a=Math.random()*6.283,r=60+Math.random()*110,x=me.x+Math.cos(a)*r,z=me.z+Math.sin(a)*r;let ok=1;for(const[u,v]of[[0,0],[14,0],[-14,0],[0,14],[0,-14]])if(!wetAt(x+u,z+v))ok=0;if(!ok||!seen(x,z))continue;
      const s=Math.random()<.5?-1:1;LKF.f={x,z,s,t:0,c:Math.random()<.4?[240,140,60]:[120,170,215]};ripple(x-s*9,z,6,12);return;}return;}
  F_.t+=dt;const u=F_.t/.62;if(u>=1){splashAt(F_.x+F_.s*9,F_.z,7);snd('splash',{vol:.16,rate:1.55,x:F_.x,z:F_.z});LKF.f=null;return;}
  for(let k=0;k<6;k++){const w=clamp(u-k*.045,0,1),h=Math.sin(w*Math.PI)*17;if(h<1)continue;dot(F_.x+F_.s*(w*18-9),SEA+h,F_.z,k===0?[250,246,236]:k>3?F_.c.map(v=>v*.66):F_.c,k>0&&k<4?2:1,dt);}}
HERE_.step=dt=>{lkFish(dt);};

/* the path at the bottom goes back to the town (its jetty, where you came from) */
WAYS.lake=[['1',()=>me.z>1010&&Math.abs(me.x-409)<60,0,1]];
ARRIVE.lake={1:[...lkAt(431,640),0,-1,74]};
