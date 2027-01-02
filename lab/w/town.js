/* MAFIA 2 island builder test: his whole town in blocks (22 Dec 2026). Chris: "let's build the rest of the town to see if this will look good", and
   "build the cabins and town to be without snow, i will be updating it to not be christmas themed". lab-world.html?town=1. Nothing built here is saved.
   mafia2-art/town3d/make_town.py does the work: his ten huts, the Tavern, the Casino, the square, the stage, the posts and the strings of bulbs, the ponds and the lake, all
   where they stand in the game. town.png = every different block once, then which block goes where, then the colours. town-map.png = the ground, painted.
   town.json = the lamps, the chimneys that smoke, and where there is room for a tree. The trees, the road and the benches are ordinary blocks, put in here. */
let TWN=null,TMAP=null;
/* a cube of the town says [colour, which box of colours]. PAL2 holds the three boxes one after another */
const BOXN=[13,15,5];
/* Parkville uses none of those three: there they hold the colours of people's photos (photos.js) */
const PHC=[];
const pal2At=(n,c)=>PARK&&n!==15?PHC[(n===13?0:n===5?256:n===7?512:768)+c]||PAL[1]:PAL2&&PAL2[(n===13?256:n===5?512:n===7?768:n===14?1024:0)+c]||PAL[1];
const inBox=n=>n===15||(TOWN||PARK)&&(n===13||n===5||n===7||n===14);
function loadTown(then){const px=(url,f)=>{const im=new Image();im.onerror=()=>f(null);im.onload=()=>{const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0);f(x.getImageData(0,0,im.width,im.height).data);};im.src=url+'?v='+VER_;};
  let J=null,A=null,G=null,Q=null,n=4;const one=()=>{if(--n)return;if(!(J&&A))return oops();if(J&&A){TMAP=G;townUnpack(J,A);TWN.Q=Q;}then();};const TN=FAR||'town';px('island/'+TN+'-parts.png',d=>{Q=d;one();});
  fetch('island/'+TN+'.json?v='+VER_).then(r=>r.json()).then(j=>{J=j;one();},one);px('island/'+TN+'.png',d=>{A=d;one();});px('island/'+TN+'-map.png',d=>{G=d;one();});}
function townUnpack(J,A){const b=new Uint8Array(A.length/4*3);for(let i=0,k=0;i<A.length;i+=4){b[k++]=A[i];b[k++]=A[i+1];b[k++]=A[i+2];}
  let o=J.n*4096;const cells=GX*GY*GZ+GX*PZ,ids=new Uint16Array(cells);for(let i=0;i<cells;i++)ids[i]=b[o+i*2]|b[o+i*2+1]<<8;o+=cells*2;const bank=b.slice(o,o+J.n);o+=J.n;
  const F=PAL2||[];PAL2=[];for(const k of[1,0,2])for(let i=0;i<256;i++){const q=o+(k*256+i)*4;PAL2.push([b[q],b[q+1],b[q+2],b[q+3]]);}
  while(PAL2.length<1024)PAL2.push([0,0,0,0]);PAL2.push(...F);
  TWN={J,ids,bl:b,bank};}
const far2=(A,w,h)=>{const g=(x,z)=>x<0||z<0||x>=w||z>=h?250:A[z*w+x];for(let z=0;z<h;z++)for(let x=0;x<w;x++){const i=z*w+x;if(A[i])A[i]=Math.min(A[i],g(x-1,z)+2,g(x,z-1)+2,g(x-1,z-1)+3,g(x+1,z-1)+3);}for(let z=h-1;z>=0;z--)for(let x=w-1;x>=0;x--){const i=z*w+x;if(A[i])A[i]=Math.min(A[i],g(x+1,z)+2,g(x,z+1)+2,g(x+1,z+1)+3,g(x-1,z+1)+3);}};

/* ---------- THE FOREST ----------
   Chris: "the trees are all too perfectly lined up right now, let's add natural randomness and add bigger bushes into the forest to make them more populated and natural".
   Trees of many sizes, no two standing in a row, and low green stuff filling the gaps between them. */
const LIME=set(0x5aa648,0x7cc658,0x3f8440,0xa6dc6e),DEEPG=set(0x2f8050,0x459a58,0x216546,0x66b566),BARK=set(0xe6dfd2,0xcfc6b8),PETL=set(0xfff2f6,0xf7a6c4);
/* one tree: how big its box is, how tall and thick its trunk, its clumps of leaves, its greens */
const wildTree=(w,h,d,tx_,tz,th,tr,BL,C,TK,sd,fr)=>bigModel(w,h,d,put=>{for(let y=0;y<th;y++){const r=y<3?tr+1.5-y*.5:tr;for(let a=-7;a<=7;a++)for(let b=-7;b<=7;b++)if(a*a+b*b<=r*r)put(tx_+a,y,tz+b,(a+b+(y>>2))%3===0?TK[1]:TK[0]);}
  for(let y=6;y<h;y++)for(let z=0;z<d;z++)for(let x=0;x<w;x++){let best=9,bi=0;for(let i=0;i<BL.length;i++){const b=BL[i],q=Math.hypot(x-b[0],(y-b[1])*1.14,z-b[2])/b[3];if(q<best){best=q;bi=i;}}
    const n=hs((x>>1)+sd,y>>1,z>>1);if(best+n*.26>1.08)continue;const b=BL[bi],t=(y-b[1])/b[3]+(n-.5)*.9-(x-b[0])/b[3]*.3;put(x,y,z,fr&&best>.8&&hs(x+sd,y,z)>.985?fr:t>.5?C[3]:t>.08?C[1]:t>-.45?C[0]:C[2]);}},'leaf');
const wildPine=(w,h,th,R,sd,C)=>bigModel(w,h,w,put=>{const m=w/2-.5;for(let y=0;y<th+4;y++)for(let a=-2;a<=3;a++)for(let b=-2;b<=3;b++)if((a-.5)**2+(b-.5)**2<=5)put(m-.5+a,y,m-.5+b,(a+b+(y>>2))%3===0?TIMD:TIM2);
  for(let y=th;y<h-1;y++){const tier=(y-th)%11/11,base=R*(1-(y-th)/(h-th+3)),r=base*(1-tier*.5)+1;for(let x=0;x<w;x++)for(let z=0;z<w;z++){const dx=x-m,dz=z-m,q=Math.hypot(dx,dz),a=Math.atan2(dz,dx);if(q>r*(1+.14*Math.sin(a*7+(y-th)/11+sd)))continue;const n=hs((x>>1)+sd,y>>1,z>>1);put(x,y,z,tier<.18?C[2]:n>.7?C[3]:n>.35?C[1]:C[0]);}}},'leaf');
const wildBush=(w,d,BL,C,sd,fr,k)=>bigModel(w,32,d,put=>{for(let y=0;y<31;y++)for(let z=0;z<d;z++)for(let x=0;x<w;x++){let best=9,bi=0;for(let i=0;i<BL.length;i++){const b=BL[i],q=Math.hypot(x-b[0],(y-b[1])*(y<b[1]?.6:1.05),z-b[2])/b[3];if(q<best){best=q;bi=i;}}
  const n=hs((x>>1)+sd,y>>1,(z>>1)+3);if(best+n*.3>1.1||x<1||z<1||x>w-2||z>d-2)continue;const b=BL[bi],t=(y-b[1])/b[3]+(n-.5)*.8-(x-b[0])/b[3]*.25,f=fr&&best>.72&&y>5&&hs((x+sd)>>1,y>>1,z>>1)>1-(k||.03);put(x,y,z,f?fr:t>.45?C[3]:t>.1?C[1]:t>-.3?C[0]:C[2]);}},'leaf');
const TK1=[TRK,TRK2],TK2=[TIM2,TIM],TF4=TF;
/* [model, how many blocks wide, deep, how often] big ones first */
/* (made the first time somebody asks: at sea, down the mine and in every room nobody does, and it takes a quarter of a second) */
const lazy_=(n,f)=>{let v=null;Object.defineProperty(window,n,{get:()=>v||(v=f())});};
lazy_('WILD',()=>!TOWN&&!PARK?[]:[
  [wildTree(64,96,64,31,32,44,4.2,[[31,62,32,20],[18,55,29,14],[45,56,34,14],[31,78,30,13],[27,54,46,12],[40,56,18,12]],TF4,TK2,3,0),4,4,.3],
  [wildTree(64,80,64,33,31,36,3.8,[[33,52,31,18],[20,47,36,13],[46,48,28,13],[35,66,30,12],[38,47,46,11]],DEEPG,TK1,11,0),4,4,.3],
  [wildTree(48,80,48,22,25,38,3,[[23,56,24,15],[13,49,27,10],[34,51,21,11],[24,68,23,10],[27,50,36,10]],LIME,TK1,23,0),3,3,.5],
  [wildTree(48,64,48,26,22,26,2.7,[[25,38,23,14],[14,34,21,9.5],[35,35,27,10],[24,49,24,10],[22,33,35,9]],DEEPG,TK2,31,0),3,3,.5],
  [TREE,3,3,.35],[PINE,3,3,.5],
  [wildPine(48,96,12,20,1,DEEPG),3,3,.4],
  [wildTree(32,64,32,15,16,34,1.8,[[15,44,16,12],[17,55,14,8.5],[11,36,19,7.5]],LIME,BARK,41,0),2,2,.5],
  [wildTree(32,48,32,16,15,20,2,[[16,30,15,12.5],[11,26,20,8],[20,38,14,8]],TF4,TK1,53,BERRY),2,2,.6],
  [wildTree(32,64,32,17,16,26,2.1,[[16,38,16,13],[20,50,15,9]],DEEPG,TK2,61,0),2,2,.5],
  [wildPine(32,64,8,14,4,PIN),2,2,.7],[wildPine(32,80,10,14.5,9,DEEPG),2,2,.5]]);
lazy_('WILDB',()=>!TOWN&&!PARK?[]:[
  [wildBush(48,32,[[15,9,16,13],[32,8,15,12.5],[24,15,14,11]],TF4,5,0),3,2],
  [wildBush(32,48,[[15,9,15,12.5],[16,8,32,13],[17,15,23,10.5]],DEEPG,15,PETL[1],.05),2,3],
  [wildBush(32,32,[[15,9,16,13],[17,16,14,10]],LIME,25,0),2,2],
  [wildBush(32,32,[[16,10,15,13],[11,12,19,9]],TF4,35,BERRY,.035),2,2],
  [wildBush(32,32,[[15,8,15,12.5],[20,11,19,9.5]],DEEPG,45,PETL[0],.05),2,2],
  [wildBush(48,48,[[16,9,17,13.5],[32,9,30,13.5],[25,17,23,13],[31,7,15,9.5]],DEEPG,55,0),3,3]]);
/* fills a piece of land with it. w x d blocks; ok(x,z): may anything stand here; get, set: the blocks; q(x,z): how thick it is there, 0 to 1 */
function wildWood(x0,z0,w,d,sd,ok,get,set_,q){const rnd=(()=>{let k=0;return()=>hs(sd,++k,sd*7+3);})(),IN=(x,z)=>x>=x0&&z>=z0&&x<x0+w&&z<z0+d;
  const fits=(m,cx_,cz)=>m.cells.every(([a,b,c])=>{const x=cx_+a,z=cz+c;return IN(x,z)&&1+b<GY&&ok(x,z)&&!get(x,1+b,z);}),stand=(m,cx_,cz)=>{const o=objN++;for(const[a,b,c,id]of m.cells)set_(cx_+a,1+b,cz+c,id,o);};
  const near=[];
  for(let n=0;n<w*d*2;n++){const x=x0+rnd()*w|0,z=z0+rnd()*d|0,k=WILD[rnd()*WILD.length|0];if(rnd()>k[3]*q(x,z))continue;
    /* not in line with a tree close by: never the same row or column */
    if(near.some(p=>Math.abs(p[0]-x)<9&&Math.abs(p[1]-z)<9&&(p[0]===x||p[1]===z)))continue;if(fits(k[0],x,z)){stand(k[0],x,z);near.push([x,z]);}}
  for(let n=0;n<w*d*.55;n++){const x=x0+rnd()*w|0,z=z0+rnd()*d|0,k=WILDB[rnd()*WILDB.length|0];if(rnd()>q(x,z))continue;if(fits(k[0],x,z))stand(k[0],x,z);}
  for(let z=z0;z<z0+d;z++)for(let x=x0;x<x0+w;x++){if(!ok(x,z)||get(x,1,z))continue;const h=hs(x,z,88+sd),t=q(x,z);if(h<.30*t)set_(x,1,z,pickId(IT('Bush'),x,1,z,0),0);else if(h<.62*t)set_(x,1,z,ID.tall,0);else if(h>.93)set_(x,1,z,pickId(IT('Flowers'),x,1,z,0),0);}}
function buildTown(){document.body.classList.add('land');
  const S=(x,y,z,id)=>{if(inG(x,y,z))W[ci(x,y,z)]=need(id);},put=(n,x,y,z,r)=>place(IT(n),x,y,z,r||0);
  if(TWN){const{J,ids,bl,bank}=TWN,m=[0];for(let k=0;k<J.n;k++){const c=bl.slice(k*4096,k*4096+4096),q=BOXN[bank[k]],n=new Uint8Array(4096);for(let i=0;i<4096;i++)if(c[i])n[i]=q;const id=model(null,{mat:'wood'});M[id].c=c;M[id].n=n;M[id].tw=1;m.push(id);}
    for(let i=0;i<W.length;i++)if(ids[i])W[i]=m[ids[i]];
    OUTW=new Uint16Array(GX*PZ*GY);for(let i=0;i<GX*PZ;i++)if(ids[W.length+i])OUTW[i]=m[ids[W.length+i]];
    /* how far the water out there is from its shore */
    const H=PZ*16,A=new Uint8Array(MX*H);for(let z=0;z<H;z++)for(let x=0;x<MX;x++){const id=OUTW[(x>>4)+GX*(z>>4)];A[z*MX+x]=id&&M[id].c[SEA<<8|(z&15)<<4|x&15]?0:250;}far2(A,MX,H);OUTF=new Uint8Array(MX*H*2);for(let i=0;i<A.length;i++)OUTF[i*2]=A[i];
    /* which part of a cabin each cube is (cabins.js) */
    {const b=new Map(),q=TWN.Q;if(q){const g=i=>q[(i/3|0)*4+i%3];for(let k=0;k<J.np;k++){const p=new Uint8Array(4096);for(let i=0,o=J.np*2+k*4096;i<4096;i++)p[i]=g(o+i);b.set(g(k*2)|g(k*2+1)<<8,p);}hutInit(m,b);}}
    TWN.bl=TWN.Q=null;   /* 21 MB that nobody asks for again (29 Dec 2026, the white screen) */
    /* the lamps and the smoke belong to the town, not to one block: the same block may stand in ten places */
    const f=findLights;findLights=()=>{f();if(ROOM)return;const j=TWN&&TWN.J||J;LIGHTS.push(...j.lights);SMOKERS.push(...j.smoke);};}
  if(FAR)return(HERE_.build||(SOUTH?buildSouth:FORE?buildForest:INCAVE?buildCave:()=>{reshapeAll();cabinsInit();}))(TWN&&TWN.J.free);
  /* the road along the bottom: where the bus to Parkville stops */
  for(let x=0;x<GX;x++)for(let z=66;z<74;z++)S(x,0,z,z===66||z===72?ID.Kerb[z===66?0:2]:z===73?pickId(IT('Paving'),x,0,z,0):z===69?pickId(IT('Road line'),x,0,z,0):ID.Road);
  for(let x=0;x<GX;x++)for(let z=74;z<GZ;z++)if(!TWN||!W[ci(x,0,z)])S(x,0,z,ID.grass);   /* (his map's own lawn stays: it goes over into the dark forest floor by itself, no hard edge at the end of the map) */
  /* a crossing, and a path on into the trees: the way to the South (south.js) */
  for(let x=24;x<27;x++)for(let z=67;z<72;z++)S(x,0,z,pickId(IT('Crossing'),x,0,z,0));
  put('Bus stop',28,1,73);put('Bench',31,1,73);put('Lamp post',34,1,73);put('Lamp post',18,1,73);put('Lamp post',8,1,73);put('Lamp post',43,1,73);
  const F=TWN?TWN.J.free:null,free=(x,z)=>F&&x>=0&&z>=0&&x<GX&&z<66&&F[z][x]==='1'&&!W[ci(x,1,z)],roomy=(x,z)=>{for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)if(!free(x+a,z+b))return false;return true;};
  /* inside the town: trees where his picture has them, away from the front doors */
  for(const[x,z,n]of[[7,6,'Tree'],[13,5,'Tree'],[30,5,'Tree'],[41,5,'Tree'],[44,9,'Pine'],[6,11,'Pine'],[6,18,'Tree'],[5,27,'Tree'],[6,32,'Autumn tree'],[5,41,'Tree'],[9,43,'Pine'],[43,17,'Tree'],[44,32,'Tree'],[45,42,'Pine'],[6,47,'Tree'],[19,46,'Blossom tree'],[31,45,'Tree'],[41,46,'Autumn tree'],[20,24,'Tree'],[21,13,'Blossom tree'],[29,13,'Tree'],[21,64,'Tree'],[33,64,'Tree'],[43,63,'Tree'],[5,62,'Tree'],[13,50,'Tree']])if(roomy(x,z))put(n,x,1,z);
  if(F){/* the wood comes in over the edges of the town, thinner the further in it gets. The ways out that people take stay open */
    const lane=(x,z)=>(z>=25&&z<=27||z>=45&&z<=47)&&x<8||(z===33||z===34)&&x<9||z>=11&&z<=13&&x>43,shut=new Set((TWN.J.shut||[]).map(q=>q[0]+GX*q[1]));for(let z=0;z<8;z++)for(let x=20;x<23;x++)shut.add(x+GX*z);const trail=(x,z)=>TWN.J.trail[z]&&TWN.J.trail[z][x]==='1'||shut.has(x+GX*z),deep=(x,z)=>Math.min(x,z,x>43&&(z<18||z>45)?GX-1-x:99);
    const ok=(x,z)=>free(x,z)&&!lane(x,z)&&!trail(x,z);
    wildWood(0,0,GX,66,1,ok,(x,y,z)=>at(x,y,z),(x,y,z,id,o)=>{const i=ci(x,y,z);W[i]=need(id);OBJ[i]=o;},(x,z)=>clamp((6.5-deep(x,z)-(hs(x>>2,z>>2,9)-.5)*3)/4,z<8||x<7||x>43?.03:.02,1));
    /* round the town: six squares of forest, the strips between them, and the land round the rest of the lake */
    const og=(x,y,z)=>OUTW[x+GX*(z+PZ*y)],os=(x,y,z,id)=>{OUTW[x+GX*(z+PZ*y)]=need(id);},of=(x,z)=>F[GZ+z][x]==='1',full_=(x,z)=>.55+.45*hs(x>>2,z>>2,19);
    for(let t=0;t<6;t++)wildWood(t%3*16,(t/3|0)*16,16,16,20+t,of,og,os,full_);wildWood(48,0,2,32,31,of,og,os,full_);wildWood(0,32,48,2,32,of,og,os,full_);wildWood(0,34,48,32,33,of,og,os,full_);
    /* (2 Jan 2027, his ask) where the way up to the old bus stop was, the wood has grown shut: only over those squares and the grass right beside them, so every other tree stands where it stood.
       And along the very top the bushes stand shoulder to shoulder: it is they that stop you, not the end of the map */
    const T_=(x,y,z,id,o)=>{const i=ci(x,y,z);W[i]=need(id);OBJ[i]=o;},by=(x,z)=>{if(!free(x,z)||trail(x,z)&&!shut.has(x+GX*z)||z>14)return false;for(let a=-2;a<3;a++)for(let b=-1;b<2;b++)if(shut.has(x+a+GX*(z+b)))return true;return false;};
    wildWood(16,0,9,15,92,by,(x,y,z)=>at(x,y,z),T_,(x,z)=>z<5?1:z<8?.5:z<11?.16:.07);
    {const thin=(x,z)=>{const i=ci(x,1,z),o=OBJ[i]&&M[W[i]];if(!o||o.pass)return 0;let n=0;for(let k=0;k<256;k++)if(o.c[4<<8|k])n++;return n<150?40:0;},R4=[0,1,2,3];let L=R4.map(z=>({c:z?0:3,p:[z]}));   /* the line goes round the trunks: beside one of those there is room to slip past */
      for(let x=0;x<GX;x++)L=R4.map(z=>{let b=null;for(const q of R4){let c=L[q].c+Math.abs(z-q)*.6+hs(x>>1,z,71)*1.6+(z?0:1);for(let k=Math.min(q,z);k<=Math.max(q,z);k++)c+=thin(x,k);if(!b||c<b.c)b={c,p:[...L[q].p,z]};}return b;});
      const p=L.reduce((a,b)=>b.c<a.c?b:a).p;for(let x=0;x<GX;x++)for(let z=Math.min(p[x],p[x+1]);z<=Math.max(p[x],p[x+1]);z++){const i=ci(x,1,z);if(F[z][x]==='1'&&(!W[i]||M[W[i]].pass))T_(x,1,z,pickId(IT('Bush'),x,1,z,0),0);}}}
  for(let z=74;z<GZ;z++)for(let x=0;x<GX;x++){if(x>21&&x<28)continue;const h=hs(x,z,90);if(h>.87)put(h>.94?'Bush':'Flowers',x,1,z);else if(h<.09)put('Tall grass',x,1,z);}
  /* somewhere to sit: round the pond and by the lake */
  for(const[x,z,r]of[[20,50,0],[29,50,0],[41,30,1],[41,35,1]])if(free(x,z))put('Bench',x,1,z,r);
  me.x=400;me.z=560;me.y=groundAt(400,560,20);me.hx=0;me.hz=1;reshapeAll();cabinsInit();}

/* THE TOWN'S OWN PEOPLE: the six from the game (npcs.js, assets/npc), their own words, minus the ones about snow. When it gets dark they each walk out of town their own way,
   as they do in the game (his ask, 11 Dec), and walk back in in the morning */
const offMap=(x,z,ox,oz)=>Object.assign([x,z],{st:cel(x,z),d:cel(x+ox,z+oz)});
function townFolk(){if(FAR)return HERE_.folk?HERE_.folk():SOUTH&&southFolk();Object.assign(HOMES,{mabel:offMap(21,8,0,-14),gus:offMap(1,26,-7,0),wren:offMap(48,66,7,0),otis:offMap(1,66,-7,0),nell:offMap(1,46,-7,0),barnaby:offMap(47,12,8,0)});
  Object.assign(FOLK_OUT,{mabel:[.262,.80],gus:[.255,.782],wren:[.285,.765],otis:[.31,.835],nell:[.27,.79],barnaby:[.258,.85]});
  Object.assign(LINES,{mabel:[["I've been up since four. The dough doesn't care if I'm tired."],["I only came out for flour.","That was two hours ago."],["Barnaby tells the same storm story every week.","The waves get bigger each time. I let him."]],
    gus:[["I'm not grumpy.","This is just my face."],["Pine burns fast. Oak burns right.","Nobody listens."],["Mabel left a loaf on my step.","Didn't ask for it. Ate all of it."]],
    wren:[["I lost a tooth! Look.","Actually don't look. It's gross."],["Mabel gives me the ends of the bread.","Ends are the best bit."],["I'm not allowed in the tavern.","I've been in the tavern."]],
    otis:[["A mayor's work is never done.","Mostly because I haven't started it."],["I counted the cobbles on the square once.","Got bored at six hundred. There are more."],["I wave at everyone. Some wave back.","I keep a list of the ones who don't."]],
    nell:[["Sage for throats. Thyme for chests.","Mint for when you just want something nice."],["Careful where you step.","That's not a weed. Well, it is. But it's mine."],["I talk to the plants a little. They're good listeners.","Don't tell the mayor."]],
    barnaby:[["Just watching the water.","It's not the sea. But it's wet."],["My knees were fine till I came ashore.","Land's bad for you."],["I wrestled a shark once.","Well. It was a big cod. It was very angry."]]});
  Object.assign(NIGHT,{mabel:[["That's me done. Home, feet up.","The oven goes on at four."]],gus:[["Too dark to swing an axe.","I'm for my bed."]],wren:[["Mum says in when the lamps come on.","The lamps are on. I checked. Twice."]],otis:[["A mayor needs his sleep.","Eight hours. Nine, on a hard day."]],nell:[["Can't tell a leaf from a weed in this light.","I'm away home."]],barnaby:[["Turning in. Old habit, early nights.","The bed still doesn't rock."]]});
  PLACES.splice(0,PLACES.length,cel(19,26),cel(30,28),cel(20,34),cel(29,33),cel(25,15),cel(18,48),cel(31,48),cel(20,59),cel(31,59),cel(13,46),cel(37,46),cel(42,34),cel(41,30),cel(10,28),cel(25,63),cel(9,60),cel(40,60));
  for(const[n,x,z,sp]of[['mabel',18,48,30],['gus',9,46,32],['wren',22,33,56],['otis',30,29,25],['nell',37,47,32],['barnaby',42,34,27]]){const p=addFolk(n,...cel(x,z),'stroll');p.sp=sp;if(!isUp(p)){p.off=true;p.out=1;}}}
