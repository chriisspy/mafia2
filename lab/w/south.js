/* MAFIA 2 island builder test: the South in 3D (22 Dec 2026), ?town=south. Chris: "we need to make the south, the bus stop, forgotten forest, cave, etc in this style too".
   You walk there: over the crossing at the bottom of the town and down the path into the trees. The road and the bus stop stay where they are.
   The ground, the Blacksmith, the mine and the stalls come out of mafia2-art/town3d/make_south.py, out of his own pictures. The people and what they say are the ones from his market
   (marketfolk.js): the keepers stand behind their own stalls, the shoppers walk about. The hammer leaves his buildings alone, like in the town. */
function buildSouth(F){const S=(x,y,z,id)=>{if(inG(x,y,z))W[ci(x,y,z)]=need(id);},put=(n,x,y,z,r)=>place(IT(n),x,y,z,r||0);
  const free=(x,z)=>F&&x>=0&&z>=0&&x<GX&&z<GZ&&F[z][x]==='1'&&!W[ci(x,1,z)];
  /* the way into the Glowwood (2 Jan 2027: where the road to the race track was): trees close in on both sides of it, the nearer the wood the thicker */
  const trod=(x,z)=>TWN.J.trail[z]&&TWN.J.trail[z][x]==='1',by=(x,z,r)=>{for(let a=-r;a<=r;a++)for(let b=-r;b<=r;b++)if(trod(x+a,z+b))return true;return false;},inWay=(x,z)=>x>33&&z>33&&z<46;
  const roomy=(x,z)=>{for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)if(!free(x+a,z+b))return false;return true;};
  /* the mine: things people left lying about (its rails, cart, crates and rocks come out of make_south.py) */
  const G=TWN.J.gravel,gr=(x,z)=>G[z]&&G[z][x]==='1'&&!W[ci(x,1,z)];
  for(const[x,z,n]of[[12,54,'Barrel'],[3,53,'Log pile']])if(gr(x,z))put(n,x,1,z);
  /* round the pond, by the paths */
  for(const[x,z]of[[36,52],[35,55],[45,53],[45,57],[37,59],[43,59]])if(free(x,z))put('Reeds',x,1,z);
  for(const[x,z,r]of[[38,49,0],[42,49,0],[22,23,0]])if(free(x,z))put('Bench',x,1,z,r);
  for(const[x,z,n]of[[30,20,'Tree'],[37,24,'Autumn tree'],[42,29,'Tree'],[45,20,'Pine'],[3,42,'Blossom tree'],[0,41,'Tree'],[6,40,'Pine'],[12,44,'Tree'],[19,56,'Tree'],[30,58,'Blossom tree'],[20,64,'Pine'],[33,62,'Tree'],[46,49,'Tree'],[38,63,'Autumn tree'],[13,29,'Pine']])if(roomy(x,z))put(n,x,1,z);
  if(F){const lane=(x,z)=>x>=22&&x<=27&&z<16||x<2&&z>31&&z<36,edge=(x,z)=>Math.min(x,z-6,GX-1-x,GZ-8-z);
    wildWood(0,0,GX,GZ,41,(x,z)=>free(x,z)&&!lane(x,z)&&!(inWay(x,z)&&(x<37||by(x,z,1)||x>41&&z>36&&z<41))&&!(z>20&&z<28&&x>35&&x<46)&&!(z>25&&z<37&&x>35&&x<46)&&!(z>28&&z<(x>1&&x<6?42:39)&&x>(z>36?1:0)&&x<8),(x,y,z)=>at(x,y,z),(x,y,z,id,o)=>{const i=ci(x,y,z);W[i]=need(id);OBJ[i]=o;},(x,z)=>inWay(x,z)?clamp((x-36)/9,.12,1):clamp((6.5-edge(x,z)-(hs(x>>2,z>>2,9)-.5)*3)/4,.035,1));
    const og=(x,y,z)=>OUTW[x+GX*(z+PZ*y)],os=(x,y,z,id)=>{OUTW[x+GX*(z+PZ*y)]=need(id);},of=(x,z)=>F[GZ+z][x]==='1',full_=(x,z)=>.55+.45*hs(x>>2,z>>2,19);
    for(let t=0;t<6;t++)wildWood(t%3*16,(t/3|0)*16,16,16,20+t,of,og,os,full_);wildWood(48,0,2,32,31,of,og,os,full_);wildWood(0,32,48,2,32,of,og,os,full_);}
  me.x=400;me.z=300;me.y=groundAt(400,300,20);me.hx=0;me.hz=1;reshapeAll();cabinsInit();}

/* the people */
const S_KEEP=[['pia',272,324],['odette',320,324],['bram',432,324],['hank',480,324],['saffi',320,500],['vesper',432,500]];
Object.assign(JOBS,{stall(p,dt){if(!isUp(p))return goHome(p,dt);if(p.out)return comeOut(p);if(p.way.length){walkBody(p,dt,40);return;}if(dist(p,p.at)>3){if(goTo(p,p.at[0],p.at[1]-28))p.way.push(p.at);return;}
  p.y=23;const o=FOLK.concat([me]).find(q=>q!==p&&!q.off&&Math.hypot(q.x-p.x,q.z-p.z-30)<26);if(o)lookAt(p,o);else{p.hx=0;p.hz=1;}}});
function southFolk(){const E=(x,z,ox,oz)=>offMap(x,z,ox,oz);
  Object.assign(HOMES,{pia:E(25,2,0,-6),odette:E(24,2,0,-6),bram:E(25,2,0,-6),hank:E(24,2,0,-6),saffi:E(25,2,0,-6),vesper:E(24,2,0,-6),jory:E(25,2,0,-6),edna:E(24,2,0,-6),ruth:E(25,2,0,-6),dale:E(24,2,0,-6),toby:E(25,2,0,-6)});
  Object.assign(FOLK_OUT,{pia:[.27,.80],odette:[.285,.81],bram:[.262,.785],hank:[.275,.82],saffi:[.30,.845],vesper:[.32,.87],jory:[.265,.79],edna:[.31,.75],ruth:[.30,.765],dale:[.28,.80],toby:[.35,.86]});
  Object.assign(LINES,{pia:[["I'm Pia. Everything here I grew myself.","Except the pots. I bought the pots."],["I talk to the seedlings before I sell them.","They take it well."],["Mud under my nails since I was six.","It's part of me now."]],
    odette:[["Odette. I find nice things for people's homes.","I have opinions about rugs."],["A lamp changes a whole room.","A bad lamp changes it too."],["My own cabin is a mess.","Don't tell anybody."]],
    bram:[["Bram. Bait's fresh.","Don't ask how fresh."],["I dig the worms myself, by the mine.","Best soil for miles."],["Fish bite best before rain.","So do I, my wife says."]],
    hank:[["Hank. Wood, stone, a bit of gold.","If it's heavy, I sell it."],["A good plank is worth more than a bad friend.","I have plenty of planks."],["The smith and I argue about nails.","Twenty years now."]],
    saffi:[["Saffi. I sell the things nobody needs.","Those are the best things."],["Every thing on this stall has a story.","Some of them are true."],["My father sold spice. I sell wonder.","It keeps longer."]],
    vesper:[["Vesper.","One a day. No more."],["They hum, if you hold them to your ear.","Don't. It is rude."],["It is quiet at this end of the market.","I chose it."]],
    jory:[["I'm Jory! I run errands!","Can't stop long!"],["I'm the fastest in the South.","Nobody else is racing."],["Hank pays me in planks.","I don't know what to do with them."]],
    edna:[["Edna, dear. I'm only looking.","I've been only looking for an hour."],["I come for the walk, not the shopping.","Then I shop."],["My basket gets heavier every year.","Same basket."]],
    ruth:[["Ruth. I've got a list and no time.","Go on, quickly."],["I came for bread. There is no bread stall.","I check every week."],["This coat has deep pockets.","I have lost a sandwich in there."]],
    dale:[["Dale. Farm's up the road.","Came for nails, staying for the chat."],["The hens are off laying again.","I think they are doing it on purpose."],["Hank and I went to school together.","He had hair then."]],
    toby:[["Toby. I'm not buying anything.","I just like it here."],["Mum says get a job.","Dale says the same, but louder."],["Vesper scares me a bit.","Don't tell her."]]});
  PLACES.splice(0,PLACES.length,cel(18,37),cel(22,37),cel(28,37),cel(31,37),cel(21,40),cel(26,41),cel(29,48),cel(21,48),cel(25,33),cel(25,45),cel(12,27),cel(18,26),cel(25,52),cel(9,40),cel(39,50));
  for(const[n,x,z]of S_KEEP){const p=addFolk(n,x+OZ_K,z+224,'stall');p.at=[x+24,z+224];p.sp=40;p.desk=true;if(!isUp(p)){p.off=true;p.out=1;}}
  for(const[n,x,z,sp]of[['jory',25,40,58],['edna',18,37,22],['ruth',28,37,32],['dale',21,40,28],['toby',30,42,34]]){const p=addFolk(n,...cel(x,z),'stroll');p.sp=sp;if(!isUp(p)){p.off=true;p.out=1;}}}
const OZ_K=24;

/* ---------- the Forgotten Forest ----------
   Laid out like his own picture of it: the round glade, the pond, the bare square, Moonmoss (no big stone plaque: his call), and always night. mafia2-art/town3d/make_forest.py */
const REAL={t:.45};   /* what the time really is outside: in the forest and down the mine it is always dark */
function buildForest(F){const free=(x,z)=>F&&x>=0&&z>=0&&x<GX&&z<GZ&&F[z][x]==='1'&&!W[ci(x,1,z)],trail=(x,z)=>TWN.J.trail[z]&&TWN.J.trail[z][x]==='1';
  if(F){const lane=(x,z)=>z>36&&z<42&&x>40,near_=(x,z)=>{for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)if(trail(x+a,z+b))return true;return false;},edge=(x,z)=>Math.min(x-4,z-20,45-x,60-z);
    wildWood(0,0,GX,GZ,61,(x,z)=>free(x,z)&&!lane(x,z)&&!near_(x,z)&&!(z>35&&z<44&&x>44)&&!(edge(x,z)>1&&hs(x>>1,z>>1,5)>.5),(x,y,z)=>at(x,y,z),(x,y,z,id,o)=>{const i=ci(x,y,z);W[i]=need(id);OBJ[i]=o;},(x,z)=>clamp((2.5-edge(x,z)-(hs(x>>2,z>>2,9)-.5)*3)/4,.05,1));
    const og=(x,y,z)=>OUTW[x+GX*(z+PZ*y)],os=(x,y,z,id)=>{OUTW[x+GX*(z+PZ*y)]=need(id);},of=(x,z)=>F[GZ+z][x]==='1',full_=(x,z)=>.55+.45*hs(x>>2,z>>2,19);
    for(let t=0;t<6;t++)wildWood(t%3*16,(t/3|0)*16,16,16,20+t,of,og,os,full_);wildWood(48,0,2,32,31,of,og,os,full_);wildWood(0,32,48,2,32,of,og,os,full_);}
  me.x=700;me.z=625;me.y=groundAt(700,625,20);me.hx=-1;me.hz=0;reshapeAll();cabinsInit();}
/* blue fireflies, over the round glade and all about you (his words: "glowing blue trees, blue fireflies, the moss") */
function flies(dt){if(Math.random()<dt*15&&!blk()){const a=Math.random()*6.283,o=Math.random()<.45,r=Math.sqrt(Math.random())*(o?120:190);parts.push({x:(o?208:me.x)+Math.cos(a)*r,y:20+Math.random()*32,z:(o?506:me.z)+Math.sin(a)*r,vx:(Math.random()-.5)*12,vy:(Math.random()-.3)*7,vz:(Math.random()-.5)*12,l:2.4+Math.random()*2,f:.7,c:Math.random()<.6?[120,220,255]:[190,244,255],s:Math.random()<.35?2:1,em:1,bias:20});}}

/* ---------- down the mine ----------
   One level of it, in the browns of his own mine (make_cave.py). Stand by a rock and the pickaxe button shows; three hits and it breaks, and it is back after a while. Nothing is earned here: gold and crystals are the server's */
const ROCKS={'Loose rock':null,'Gold rock':[GOLD[0],GOLD[1],GOLD[2],GOLD[3]],'Emerald rock':EME,'Ruby rock':RUB,'Diamond rock':DIA,'Small rock':null,'Small gold rock':[GOLD[0],GOLD[1],GOLD[2],GOLD[3]]},CRACK=new Map();
/* like his own (assets/mine/ore1 to ore4): a lump of grey stones grown together, dark joints between them, and in some of the joints a thick vein with a dark edge. Two blocks wide, four shapes of each */
if(INCAVE)for(const n in ROCKS){const p=ROCKS[n],sm=/^Small/.test(n),N=sm?16:32,h_=N/2-.5,j_=sm?.6:1,SZ=sm?[[8.2,12.4,7.4],[8.3,11.8,7],[7.4,13,7.8],[8.2,12,8]]:p?[[13.4,19,12.4],[14.4,15.5,12.8],[12.6,20.5,12],[13.8,17,13]]:[[11.4,15,10.6],[13,14,10.8],[10.4,17,10],[11.8,14.5,11.4]],one_=v=>bigModel(N,N,N,(put,V)=>{const R=SZ[v],L=[[0,R[1]*.8,-1]];for(let i=0;i<6;i++){const a=i*1.047+v*.6+hs(i,v,31)*.6;L.push([Math.cos(a)*R[0]*.74,R[1]*(.3+hs(i,v,32)*.3),Math.sin(a)*R[2]*.74]);}for(let i=0;i<4;i++){const a=i*1.571+v*.9+.5;L.push([Math.cos(a)*R[0]*.8,R[1]*.02,Math.sin(a)*R[2]*.8]);}
  for(let y=0;y<N-1;y++)for(let z=0;z<N;z++)for(let x=0;x<N;x++){const X=x-h_,Z=z-h_,e=(Math.abs(X/R[0])**3+Math.abs(Z/R[2])**3+Math.abs(y/R[1])**3.6)**.32;if(e>1.1)continue;
    let a=99,b=99,i=0,k=0;L.forEach((l,q)=>{const d=Math.hypot(X-l[0],(y-l[1])*1.05,Z-l[2]);if(d<a){b=a;k=i;a=d;i=q;}else if(d<b){b=d;k=q;}});const s=(b-a)/j_+(sm&&!p?.35:0),vein=p&&(v!==1&&i&&k&&i<7&&k<7&&hs(i+k,v,36)>.35||hs(Math.min(i,k)+v*13,Math.max(i,k),33)>(v===1?.62:.48)),deep=vein?0:Math.max(0,1.6-s)*.045;
    if(e+deep-Math.min(s,5)*.034+(hs(i,v,37)-.5)*.13>.86)continue;const t=y/R[1]-X/R[0]*.3-Z/R[2]*.06+(hs(i,v,35)-.5)*.16,j=y===0?IRON2:s<.8?GRV[3]:t>.86?GRV[2]:t>.42?GRV[0]:t>.02?GRV[1]:GRV[3];
    put(x,y,z,vein&&y>0&&s<2.5?(t>.74?p[1]:t>.1?p[0]:p[2]):vein&&s<3.7?(p[0]===GOLD[0]?TIM:IRON2):s<.8&&t<.8?IRON2:j);}
  /* its sides go straight up: nobody walks up a rock */
  for(let z=0;z<N;z++)for(let x=0;x<N;x++){let t=N-1;while(t>=0&&!V[x+N*(z+N*t)])t--;if(t<(sm?9:10))for(;t>=0;t--)V[x+N*(z+N*t)]=0;}},'stone'),bigs=[0,1,2,3].map(one_);item(n,6,{big:bigs[0],bigs,step:2,mat:'stone',from:'mine'});}
function buildCave(F){const put=(n,x,z,y)=>place(IT(n),x,y||1,z,hs(x,z,72)*4|0),ok=(x,z)=>F&&F[z]&&F[z][x]==='1'&&!W[ci(x,1,z)],rail=(x,z)=>TWN.J.rail[z]&&TWN.J.rail[z][x]==='1',L=[];
  /* a rock stands on four blocks: the one it is put on and those to the left of it and behind it */
  const room=(x,z)=>ok(x,z)&&ok(x-1,z)&&ok(x,z-1)&&ok(x-1,z-1),lone=(x,z)=>{for(let a=-2;a<2;a++)for(let b=-2;b<2;b++)if(!rail(x+a,z+b)&&W[ci(x+a,1,z+b)]&&OBJ[ci(x+a,1,z+b)])return false;return true;};
  for(let z=31;z<48;z++)for(let x=12;x<39;x++)if(room(x,z)&&!(Math.abs(x-21)<4&&z<37))L.push([hs(x,z,71),x,z]);L.sort((a,b)=>a[0]-b[0]);
  const wall=(x,z)=>{let n=0;for(let a=-3;a<3;a++)for(let b=-3;b<3;b++)if(!(F[z+b]&&F[z+b][x+a]==='1')&&!rail(x+a,z+b))n++;return n;},K=['Loose rock','Ruby rock','Emerald rock','Gold rock','Gold rock','Diamond rock','Emerald rock','Gold rock','Loose rock','Gold rock','Gold rock','Loose rock','Gold rock','Loose rock','Gold rock','Loose rock','Loose rock'];
  for(const[x,z,n]of[[24,33,'Crate'],[25,33,'Barrel'],[18,33,'Crate']])if(ok(x,z))put(n,x,z);
  for(const[,x,z]of L){if(!K.length)break;if(!room(x,z)||wall(x,z)<3||!lone(x,z)||TWN.J.lights.some(l=>l[0]>x*16-10&&l[0]<x*16+36&&l[2]>z*16+12&&l[2]<z*16+58))continue;/* nor right behind a lamp */put(K.shift(),x,z);}
  /* small ones by the walls */
  let few=12;for(const[,x,z]of L.length?[...Array(28*18)].map((_,i)=>[hs(i,3,73),11+i%28,30+(i/28|0)]).sort((a,b)=>a[0]-b[0]):[]){if(!few)break;if(!ok(x,z)||Math.abs(x-21)<4&&z<37||wall(x,z)<8)continue;let q=0;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)if(!rail(x+a,z+b)&&OBJ[ci(x+a,1,z+b)])q++;if(q>1)continue;put(few--%4?'Small rock':'Small gold rock',x,z);}
  me.x=344;me.z=545;me.y=groundAt(344,545,20);me.hx=0;me.hz=1;reshapeAll();cabinsInit();}
function rockNear(){let b=-1,bd=27;const X=me.x>>4,Z=me.z>>4;for(let a=-2;a<3;a++)for(let c=-2;c<3;c++){const x=X+a,z=Z+c;if(!inG(x,1,z))continue;const i=ci(x,1,z);if(!W[i]||!(nameAt(i)in ROCKS))continue;const dx=x*16+8-me.x,dz=z*16+8-me.z,d=Math.hypot(dx,dz)-(dx*me.hx+dz*me.hz>0?5:0);if(d<bd){bd=d;b=i;}}return b;}
function hitRock(i){if(!W[i]||(hitRock.t||0)>performance.now())return;hitRock.t=performance.now()+260;const p=xyz(i),o=OBJ[i]||-i,n=(CRACK.get(o)||0)+1,id=W[i];lookAt(me,{x:p[0]*16+8,z:p[2]*16+8});debris(p[0],1,p[2],id,n>2?26:7);buzz(n>2?14:7);cam.kick.v+=n>2?34:14;
  if(n<3){CRACK.set(o,n);sfx('place','stone');return;}CRACK.delete(o);sfx('break','stone');const q=take(i).map(k=>k[0]),f=q.filter(k=>k<GX*GZ*2).map(xyz),b=BROKE[BROKE.length-1],m=a=>f.reduce((s,k)=>s+k[a]*16+8,0)/f.length;if(f.length){b.x=m(0);b.z=m(2);}refresh(q);dust(p[0],1,p[2],12);}
if(INCAVE){ACT_ICO.pick=['..KKKKK...','.KSSSSSKK.','..KKKKSSSK','....KOKSSK','...KOOKKSK','..KOOK.KSK','.KOOK..KSK','KOOK...KKK','KOK.......','.K........'];ACTS.push(()=>{const i=rockNear();return i>=0?{ic:'pick',go:()=>hitRock(rockNear())}:null;});}

/* ---------- from one place to the next, on foot ----------
   Over the crossing at the bottom of the town and down the path to the South; through the little gap in the trees on the town's left to the Forgotten Forest; into the mouth of the mine and the lift back up.
   WAYS: where I am, where it goes, the spot you walk into, and which way you are walking. ARRIVE: where you come out, and how far you walk */
const HERE=FAR||'1',WAYS={1:[['south',()=>Math.abs(me.x-400)<30&&me.z>GZ*16-26,0,1],['forest',()=>me.x<24&&Math.abs(me.z-544)<20,-1,0]],
  south:[['1',()=>Math.abs(me.x-400)<30&&me.z<26,0,-1],['cave',()=>Math.abs(me.x-128)<18&&me.z<846&&me.z>790,0,-1]],forest:[['1',()=>me.x>GX*16-24&&Math.abs(me.z-625)<44,1,0]],cave:[['south',()=>Math.abs(me.x-344)<17&&me.z<488,0,-1]]};
const ARRIVE={1:{south:[400,GZ*16-20,0,-1,62],forest:[16,544,1,0,120]},south:{1:[400,20,0,1,62],cave:[122,842,0,1,46]},forest:{1:[GX*16-18,625,-1,0,74]},cave:{south:[344,484,0,1,56]}};
function footTrip(){if(CUT||TRIP||ROOM||TALK||DRV||mode!=='play'||me.off||PK.gone)return;const w=(WAYS[HERE]||[]).find(q=>q[1]());if(!w)return;
  /* you stop right there, at the door or the edge, and the light closes on you (Chris, 23 Dec 2026: "make the person stop at the door/edge") */
  me.way=[];me.walk=0;if(w[2]||w[3]){me.hx=w[2];me.hz=w[3];}CUT={t:0,foot:1,step(dt){this.t+=dt;me.walk=0;iris(1-clamp(this.t/.32,0,1));if(this.t>.36)footLeave(w[0]);}};}
/* gone: the next place loads (doors.js uses this too, once you are through a door) */
function footLeave(to){if(PK.gone)return;PK.gone=1;setTimeout(()=>loading(true),200);saveNow();location.href='lab-world.html?town='+to+(QS.get('test')?'&test=1':'')+'&by=foot&from='+HERE+'&at='+(((DARK?REAL.t:T)+.0002)%1).toFixed(4);}
/* you come in with the last few steps already walking, under half a second, and then you are free: "walking into a new scene makes the player stuck for a sec". Timed by the clock, not by frames */
function footIn(){const q=ARRIVE[HERE][QS.get('from')]||Object.values(ARRIVE[HERE])[0],n=Math.min(q[4],28),ex=q[0]+q[2]*q[4],ez=q[1]+q[3]*q[4],sx=ex-q[2]*n,sz=ez-q[3]*n;let t0=0;const at=k=>{me.x=ex-(ex-sx)*(1-k);me.z=ez-(ez-sz)*(1-k);me.y=groundAt(me.x,me.z,me.y+12);};
  me.y=groundAt(ex,ez,20);at(0);me.hx=q[2];me.hz=q[3];me.way=[];iris(0);cam.mode='follow';camSnap();
  CUT={t:0,foot:1,step(){t0=t0||frame.t;const t=(frame.t-t0)/1000;iris(clamp(t/.32,0,1));at(clamp(t/.36,0,1));me.walk=1;if(t>=.36){at(1);me.x=Math.round(me.x);me.z=Math.round(me.z);me.walk=0;iris(1);CUT=null;}}};}
if(TOWN){const ps3=parkStep;parkStep=dt=>{ps3(dt);if(HERE_.step)HERE_.step(dt);if(DARK){REAL.t=(REAL.t+dt/2880)%1;if(!auto&&Math.abs(T-.95)<.02)T=.95;}if(FORE)flies(dt);if(!CAB)footTrip();};const g=go;go=()=>{g();if(QS.get('by')==='foot')setTimeout(footIn,0);};}

/* CHOPPING WOOD (23 Dec 2026). The game keeps the wood (build.js: which of your trees are down, the logs, the axe in your hands); the tree itself is one of these. A tree here is felled whole, the way a car knocks one over
   (wreck.js: topple), and leaves a stump until it has grown back. Every tree you can walk up to is one of the game's 89 */
const CHOP3=(()=>{const L=new Map();let made=false;
  /* every tree of the South: its cells, and where its trunk stands */
  const all=()=>{if(made)return L;made=true;const G=new Map();for(let i=0;i<W.length;i++){const o=OBJ[i];if(o&&W[i])(G.get(o)||G.set(o,[]).get(o)).push(i);}
    for(const[o,C]of G){let top=0,x=0,z=0,n=0;for(const i of C)top=Math.max(top,xyz(i)[1]);if(top<3)continue;for(const i of C){const p=xyz(i),m=M[W[i]];if(p[1]!==1)continue;for(let k=0;k<256;k++)if(m.c[k]){x+=p[0]*16+(k&15)+.5;z+=p[2]*16+(k>>4)+.5;n++;}}
      if(n&&n<260)L.set(o,{o,n,i:C[0],x:x/n,z:z/n,h:top*16,cut:null,st:[],q:null});}return L;};
  const open=(x,z)=>{if(x<6||z<6||x>MX-7||z>MZ-7)return false;const y=groundAt(x,z,20);if(y<=SEA||y>21||solidW(x|0,y+10,z|0)||solidW(x|0,y+22,z|0))return false;let n=0;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]])if(HOST.probe(x,z,a,b,4))n++;return n>1;};
  /* the stump: as thick as this tree's own trunk, and right where it stood (that is often over the line between two squares) */
  const ST=new Map(),stump=t=>{const r=clamp(Math.sqrt(t.n/Math.PI)+.9,3.6,7),ox=Math.round(t.x)-8,oz=Math.round(t.z)-8;for(let X=ox>>4;X<=ox+15>>4;X++)for(let Z=oz>>4;Z<=oz+15>>4;Z++){if(!inG(X,1,Z)||W[ci(X,1,Z)])continue;const dx=X*16-ox,dz=Z*16-oz,k=[dx,dz,r.toFixed(1)].join();
      if(!ST.has(k)){const id=model((x,y,z)=>{const a=x+dx,c=z+dz,d=Math.hypot(a+.5-8,c+.5-8);if(y>7||d>r+(y<2?1-y*.5:0))return 0;return y===7?(d>r-1?LGD:(d*1.2|0)&1?PLL:PL):[(a+c)%4===0?LGD:LG,6];},{mat:'wood'});need(id);ST.set(k,M[id].c.some(v=>v)?id:0);}
      const id=ST.get(k);if(!id)continue;const i=ci(X,1,Z);W[i]=need(id);OBJ[i]=0;t.st.push(i);CUTS.push([i,W[i]]);}};
  /* out of the world: into the air (fall) or simply gone (it was down already when you came) */
  const down=(t,f)=>{if(t.cut)return;const k=BROKE.length;if(f)topple(t.i,'Tree',f,0,0);else take(t.i);t.cut=BROKE.splice(k)[0];if(f)t.q=JUNK[JUNK.length-1];stump(t);flush();};
  const back=t=>{if(!t.cut)return;for(const i of t.st){CUTS.push([i,W[i]]);W[i]=0;}t.st=[];putBack(t.cut);t.cut=null;gone(t);flush();};
  const gone=t=>{if(!t.q)return;const k=JUNK.indexOf(t.q);if(k>=0)JUNK.splice(k,1);t.q=null;},of=o=>all().get(o);
  const LG_=[];
  return{/* the pieces: [x, z, how high off the ground, which way it lies], the same logs a felled tree breaks into on the test page */
    logs(Q){while(LG_.length>Q.length){const k=JUNK.indexOf(LG_.pop());if(k>=0)JUNK.splice(k,1);}Q.forEach(([x,z,h,a],n)=>{const c=Math.cos(a),s=Math.sin(a),q=LG_[n]||(LG_[n]={m:LOGV,pv:[3,3,7.5],pal:JROW,ph:0,t:0,sl:1,rad:8,mat:'wood',vx:0,vy:0,vz:0});q.x=x;q.y=19+h;q.z=z;q.R=[c,0,-s,0,1,0,s,0,c];q.un=0;q.t=0;if(!JUNK.includes(q))JUNK.push(q);});},
    list:()=>[...all().values()].map(t=>[t.o,t.x,t.z,t.h]),open,
    /* the axe lands: bits of bark, and leaves come down */
    hit(o,d,last){const t=of(o);if(!t)return;chips(t.x-d*4,24,t.z+3,last?12:8,MATC.wood,-d*60,20);leaves(t.x,52,t.z+6,last?14:6,'Tree');},
    fell(o,d){const t=of(o);if(t)down(t,d);},
    lies(o){const t=of(o);return!t||!t.q||!!(t.q.hit||t.q.sl)||!JUNK.includes(t.q);},
    /* it breaks up where it lies */
    split(o){const t=of(o);if(!t||!t.q)return;const u=t.q.up||[0,1,0],h=t.q.H;for(let k=1;k<5;k++)leaves(t.x+u[0]*h*k/5,18+u[1]*h*k/5,t.z+u[2]*h*k/5,12,'Tree');chips(t.x+u[0]*14,22,t.z+4,8,MATC.wood);gone(t);},
    set(o,cut){const t=of(o);if(!t||!!t.cut===!!cut)return;if(cut)down(t,0);else if(nobody(t.x,t.z,18))back(t);},back(o){const t=of(o);if(t)back(t);}};})();
