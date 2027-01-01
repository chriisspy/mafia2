/* MAFIA 2 island builder test: Parkville (22 Dec 2026). Chris: "now build parkville with the estate agent and hourly bus".
   island-test.html?parkville=1 is the suburb. The tavern page (?town=1) is where the agent finds you and the bus picks you up.
   Inside the game (INGAME, w3bus.js) the coins and who owns the land are the server's (functions/park.js); on the test page alone they are pretend.
   What your block looks like is kept on this phone, ?fresh=1 forgets it. */

/* ---------- the map ----------
   29 Dec 2026, Chris: "it still feels small especially with the boundaries/invisible walls on the edges of the map. i want this to feel creative, authentic and well laid out".
   A suburb between a river and a lake, with woods round it. The main street bends through the middle, over a bridge, and goes through a hill: out of the tunnel you are in the new half (29 Dec 2026, "a lot more expansion to
   this map too. It's basically like a second map where people can live"): two loops of streets with a creek, a hedge maze, a ball court, a drive-in cinema and a lighthouse. A boardwalk goes round the hill as well.
   Off it: the crescent under blossom trees, round the park; the avenue down to the lake, straight at the jetty; the lake road under palms with the beach across the street. The oval, the village square where the bus waits,
   the garden everybody shares, the farm over the bridge, a trail through the woods and along the river. What stops you is always something you can see: a bank with trees on it, water, rocks. Past the edge it all simply goes on (view3d.js, over).
   A block keeps its number for ever (functions/park.js, and every saved house), so only where it lies has changed. All of them are there from the start, however many of you live here. */
const PRICE=typeof PARKSHOP==='undefined'?35000:PARKSHOP.LOT,PURSE=150000,LOTS=[{ox:22,oz:29},{ox:90,oz:114},{ox:100,oz:30},{ox:59,oz:62},{ox:88,oz:70,show:1},{ox:74,oz:27},{ox:22,oz:67},{ox:48,oz:29},{ox:50,oz:114},{ox:117,oz:112},{ox:158,oz:65},{ox:22,oz:112},
  {ox:218,oz:21},{ox:244,oz:19},{ox:270,oz:22},{ox:296,oz:20},{ox:218,oz:65},{ox:244,oz:65},{ox:296,oz:62},{ox:218,oz:109},{ox:244,oz:112},{ox:296,oz:111}];   /* 3 is the park, 4 the show home. Which ones are for sale: lotsSet (estate.js) */
const inLot=(l,x,z,m=0)=>x>=l.ox+3-m&&x<=l.ox+24+m&&z>=l.oz+1-m&&z<=l.oz+17+m;
let LOT=null,COINS=PURSE,DISP=[];
const PKEY=QS.get('live')?'m2_parkville_g1':'m2_parkville_v1';
/* where the middle of each street runs: the main street, the crescent, the lake road, and how far the river and the lake reach. In front of a house a street is always straight; it bends in between */
const bends_=(z,...L)=>{const R=L.map(q=>ramp_(...q));return x=>{let v=z;for(const r of R)v+=r(x);return v;};},
  MAINf=bends_(90,[50,3],[113,-5],[267,-3]),CRESf=bends_(52,[72,-2],[97,3]),LAKEf=bends_(135,[47,2],[114,-2]),NORTHf=bends_(44,[241,-2],[266,3],[293,-2]),SOUTHf=bends_(132,[240,3],[270,-1]),
  MAIN_=x=>Math.round(MAINf(x)),CRES_=x=>Math.round(CRESf(x)),LAKE_=x=>Math.round(LAKEf(x)),NORTH_=x=>Math.round(NORTHf(x)),SOUTH_=x=>Math.round(SOUTHf(x)),
  RIV_=z=>150+2*Math.sin(z*.09)*ease_(12,26,z)+15*ease_(100,133,z),SHORE_=(x,q=Math.max(10,Math.min(GX-11,x)))=>152.5+1.8*Math.sin(q*.075)+1.2*Math.sin(q*.21+1);
/* the turning circles, the middle of the avenue, the streets that run north and south, the hill with the tunnel in it, and where the bus waits */
const ENDS=[[17,52],[147,135]],AVE=82,CW_=54,CE_=134,SW_=16,WW_=211,EE_=328,HILL_=196,BX_=103,BUSBAY={x:BX_*16+8,z:MAIN_(BX_)*16+75,lane:x=>MAINf(Math.max(26,Math.min(EE_,x/16-.5)))*16+24};
/* every street is five wide: room for two cars and for you to swing one about. The avenue has two lanes of two */
{const m0=MAINf(BX_)*16+8,bx=BX_*16+8,E_=ENDS.map(e=>rdC(e[0],e[1]));
 RDS=[[rdX(MAINf,26,EE_),rdQ(26,100,-1,-1),rdZ(SW_,100,125),rdQ(26,125,-1,1),rdX(LAKEf,26,147)],[rdX(CRESf,18,124),rdQ(124,63,1,-1),rdZ(CE_,63,MAIN_)],[rdZ(CW_,CRES_,MAIN_)],[rdZ(AVE,MAIN_,LAKE_,56)],
  [rdX(NORTHf,221,318),rdQ(318,53,1,-1),rdZ(EE_,53,124),rdQ(318,124,1,1),rdX(SOUTHf,221,318),rdQ(221,122,-1,1),rdZ(WW_,54,122),rdQ(221,54,-1,-1)],[E_[0]],[E_[1]],
  [{k:'c',w:99,flat:()=>false,on:()=>false,d(X,Z){const s=Z-m0,a=Math.abs(X-bx);return Math.max(s-88,8-s,(a-88-(88-s)*1.25)*.62);}}]];
 /* the grass down the middle of the avenue, and the middle of each turning circle */
 const a0=mid16(MAIN_(AVE))+56,a1=mid16(LAKE_(AVE))-56,ax=mid16(AVE);RDI.push((X,Z)=>24-Math.hypot(X-ax,Math.max(0,a0+24-Z,Z-a1+24)));for(const e of ENDS)RDI.push((X,Z)=>24-Math.hypot(X-mid16(e[0]),Z-mid16(e[1])));
 RDX.push([MAINf,71,72],[MAINf,90,91],[LAKEf,87,88],[CRESf,73,74],[MAINf,281,282],[MAINf,244,245],[NORTHf,244,245],[SOUTHf,262,263]);}
let ROADS_=null;const roadCell=(x,z)=>{if(!ROADS_){ROADS_=new Uint8Array(GX*GZ);for(let c=0;c<GZ;c++)for(let a=0;a<GX;a++){const d=rdDist(a*16+8,c*16+8);ROADS_[a+GX*c]=d<0?0:Math.min(9,1+Math.floor(d/16));}}return x>=0&&x<GX&&z>=0&&z<GZ&&!ROADS_[x+GX*z];};
const wetCell=(x,z)=>Math.abs(x-RIV_(z))<5+.5*Math.sin(z*.31)||z>SHORE_(x)+(hs(x>>1,z>>1,71)-.5)*.8;
/* who lives in the houses nobody has bought. They all look different */
const NPCS={0:[1,{base:'Red brick',wall:'Cream render',roof:'Tiles',tree:'Autumn tree',tree2:'Tree',plain:1,path:'Paving'},1],2:[0,{base:'Stone',wall:'Sage boards',roof:'Slate',tree:'Blossom tree',tree2:'Tree',beds:'Sunflowers'},2],
  7:[1,{base:'Stone',wall:'Pink boards',roof:'Plum tiles',tree:'Blossom tree',tree2:'Blossom tree',path:'Paving'},4],8:[0,{base:'Sandstone',wall:'Plaster and timber',roof:'Green tiles',tree:'Tree',tree2:'Autumn tree',beds:'Sunflowers'},0],
  9:[1,{base:'Night brick',wall:'White boards',roof:'Slate',tree:'Pine',tree2:'Tree',nocar:1},1],10:[0,{base:'Red brick',wall:'White boards',roof:'Tiles',tree:'Autumn tree',tree2:'Autumn tree',plain:1,path:'Paving'},3],
  11:[1,{base:'Red brick',wall:'Blue boards',roof:'Charcoal shingle',tree:'Tree',tree2:'Blossom tree',beds:'Sunflowers'},4],1:[0,{base:'Stone',wall:'Cream render',roof:'Plum tiles',tree:'Tree',tree2:'Blossom tree'},2],5:[1,{base:'Sandstone',wall:'Sage boards',roof:'Tiles',tree:'Tree',tree2:'Tree',nocar:1},0],6:[0,{base:'Night brick',wall:'Pink boards',roof:'Slate',tree:'Blossom tree',tree2:'Tree',path:'Paving'},1],
  12:[1,{base:'Sandstone',wall:'White boards',roof:'Slate',tree:'Autumn tree',tree2:'Tree'},1],13:[0,{base:'Red brick',wall:'Sage boards',roof:'Charcoal shingle',tree:'Tree',tree2:'Blossom tree',beds:'Sunflowers'},2],14:[0,{base:'Stone',wall:'Blue boards',roof:'Tiles',tree:'Blossom tree',tree2:'Autumn tree',path:'Paving'},3],
  15:[1,{base:'Night brick',wall:'Cream render',roof:'Green tiles',tree:'Tree',tree2:'Tree',plain:1},4],16:[0,{base:'Sandstone',wall:'Pink boards',roof:'Plum tiles',tree:'Tree',tree2:'Autumn tree'},0],17:[1,{base:'Red brick',wall:'White boards',roof:'Green tiles',tree:'Blossom tree',tree2:'Tree',path:'Paving'},1],
  18:[0,{base:'Night brick',wall:'White boards',roof:'Charcoal shingle',tree:'Autumn tree',tree2:'Blossom tree',beds:'Sunflowers'},2],19:[0,{base:'Red brick',wall:'Cream render',roof:'Slate',tree:'Pine',tree2:'Tree',plain:1,path:'Paving'},3],20:[1,{base:'Stone',wall:'Blue boards',roof:'Slate',tree:'Tree',tree2:'Blossom tree'},4],
  21:[1,{base:'Sandstone',wall:'Plaster and timber',roof:'Tiles',tree:'Blossom tree',tree2:'Tree',beds:'Sunflowers'},0]};
/* what a house looks like when nobody has changed it yet: for sale, or just bought. car: it comes with one */
const npcHouse=(l,car)=>{const n=NPCS[l.i];(n[0]?tallOn:houseOn)(l.ox,l.oz,{...n[1],nocar:!car});};
/* where its sign stands: on the front lawn, beside the path */
const signAt=l=>[l.ox+15,l.oz+15];
function saleHouse(l){npcHouse(l);const[x,z]=signAt(l);for(const a of[-1,0,1])S0(x+a,1,z);place(IT('For sale sign'),x,1,z,0);}
const S0=(x,y,z)=>{const i=ci(x,y,z);W[i]=0;OBJ[i]=0;};
function buildPark(){roadCell(0,0);const K=kit(0,0),{S,put,V}=K,far=ROADS_,D=(x,z)=>x<0||z<0||x>=GX||z>=GZ?9:far[x+GX*z];
  /* how many blocks from the road everything is (roads.js): 1 the kerb, 2 grass with the trees and lamps in it, 3 the footpath */
  const isl=(x,z)=>x>=81&&x<=83&&z>MAIN_(x)&&z<LAKE_(x)||ENDS.some(e=>Math.hypot(x-e[0],z-e[1])<=1.5),bay=(x,z)=>z-MAIN_(x)>2&&z-MAIN_(x)<9&&Math.abs(x-BX_)<11,inHill=x=>Math.abs(x-HILL_)<=9,water=new Uint8Array(GX*GZ),wet=(x,z)=>x>=0&&z>=0&&x<GX&&z<GZ&&water[x+GX*z]===1;
  const cross=(x,z)=>RDX.some(([f,a,b])=>x>=a&&x<=b&&Math.abs(z-Math.round(f(x)))<3);
  /* a white dash in the middle of every square of a street that runs straight. Near a corner there are none */
  const mid=(x,z)=>{const X=x*16+8,Z=z*16+8;for(const g of RDS)for(const p of g)if(p.off&&!(p.w>RD_H)&&p.k!=='q'&&p.on(X,Z)&&Math.abs(p.off(X,Z))<8)return!RDS.some(h=>h!==g&&h.some(q=>q.d(X,Z)<14));return false;};
  for(let z=0;z<GZ;z++)for(let x=0;x<GX;x++)if(wetCell(x,z)&&D(x,z)>3)water[x+GX*z]=1;
  const pave=(x,z)=>bay(x,z)||Math.abs(z-MAIN_(x))<6&&(Math.abs(x-RIV_(z))<6||inHill(x));
  for(let z=0;z<GZ;z++)for(let x=0;x<GX;x++){const d=D(x,z);if(wet(x,z)){S(x,0,z,0);continue;}if(!d)V(cross(x,z)?'Crossing':mid(x,z)?'Road line':'Road',x,0,z);
    else if(d===1){const r=roadCell(x,z+1)?0:roadCell(x,z-1)?2:roadCell(x+1,z)?3:roadCell(x-1,z)?1:roadCell(x+1,z+1)||roadCell(x-1,z+1)?0:2;V('Kerb',x,0,z,r);}
    else if(d===3||d===2&&pave(x,z))V('Paving',x,0,z);
    else{/* the beach, and a strip of sand along the river */const s=SHORE_(x)-z,r=Math.abs(x-RIV_(z))-5;V(s<8.2+1.3*Math.sin(x*.17)&&z>140||r<.9+hs(x>>1,z>>1,72)*1.3?'Sand':'Grass',x,0,z);}}
  paintRoads(D,pave);
  /* THE WOODS ROUND IT ALL: a bank you cannot climb, with trees on it. And the hill between the two halves, from the woods down to the lake: the main street goes through it */
  const hill=new Uint8Array(GX*GZ),HL=(x,z)=>x<0||z<0||x>=GX||z>=GZ?0:hill[x+GX*z],bend=(a,s)=>1.6+1.3*Math.sin(a*.19+s)+.9*Math.sin(a*.47+s*3),T_=(x,z)=>Math.abs(z-MAIN_(x));
  for(let z=0;z<GZ;z++)for(let x=0;x<GX;x++){if(wet(x,z)&&z<SHORE_(x)-3)continue;const e=Math.min(x,GX-1-x),r=Math.abs(x-HILL_),dz=T_(x,z),w=9.5+bend(z,x<60?1:4)-e,n=12+bend(x,2)-z,m=7.6+bend(z,x<HILL_?5:8)*.9-r,k=Math.max(w,n,m),sea=z-SHORE_(x);let h=0;
    if(r<9&&dz<6)h=6;else if(k>0&&(D(x,z)>3||e<9)){h=k>3.4+2.2*Math.sin(x*.31+z*.23)?2:1;if(m>0)h=Math.max(h,Math.min(4,1+Math.floor(m*.62+.5*Math.sin(z*.27))),dz<17?Math.min(6,Math.floor(7.8-(dz-5)*.42),1+Math.floor((m+1)*1.2)):0);}
    /* rocks close off both ends of the beach, and the foot of the hill stands in the water */
    if(sea>-9){const q=Math.min(e,r+2.5);h=q<10-Math.max(0,sea)*1.1+bend(z,7)*.5?sea>1?1:r<5?3:2:0;}if(sea>3.5)h=0;hill[x+GX*z]=h;}
  for(let z=0;z<GZ;z++)for(let x=0;x<GX;x++){const h=HL(x,z);if(!h)continue;const r=Math.abs(x-HILL_),dz=T_(x,z),rock=z>SHORE_(x)-9;if(r<9&&dz<6){for(let y=1;y<=6;y++)if(dz===5||y>4)V(y===6&&r<8?'Grass':r>6?'Cobble':'Stone',x,y,z);if(r===8)V('Stone',x,7,z);continue;}
    if(wet(x,z))water[x+GX*z]=2;for(let y=wet(x,z)||rock?0:1;y<=h;y++)V(rock?(y===h&&z<SHORE_(x)-4?'Grass':'Rock'):y===h||h<3?'Grass':'Rock',x,y,z);}
  /* who lives here */
  lotsSet();for(const l of LOTS)if(l.sale)saleHouse(l);houseOn(LOTS[4].ox,LOTS[4].oz,{});
  /* the drives run out over the path to the road, and a slab over the grass to every front gate */
  LOTS.forEach((l,i)=>{if(i===3)return;for(let x=18;x<=20;x++)for(let z=18;z<24;z++){const d=D(l.ox+x,l.oz+z);if(d===2||d===3)V('Concrete',l.ox+x,0,l.oz+z);}V('Paving',l.ox+13,0,l.oz+19);});
  const FC=[];for(const l of LOTS)if(l.who)FC.push([l,layFriend(l)]);
  const GI=ITEMS.indexOf(IT('Grass')),SI=ITEMS.indexOf(IT('Sand')),is_=(x,z,i)=>{const g=at(x,0,z);return!!g&&ITEM_OF[baseOf(g)]===i;},free=(x,z)=>is_(x,z,GI),bare=(x,z)=>free(x,z)&&!at(x,1,z),dry=(x,z)=>is_(x,z,SI)&&!at(x,1,z);
  const trails=new Uint8Array(GX*GZ),tWas=new Uint8Array(GX*GZ),nearT=(x,z,r)=>{for(let b=-r;b<=r;b++)for(let a=-r;a<=r;a++)if(x+a>=0&&x+a<GX&&trails[x+a+GX*(z+b)])return true;return false;};
  /* a footpath that wanders: from point to point, two wide */
  const trail=(P_,n='Path')=>{trailAdd(P_);for(let i=1;i<P_.length;i++){const[a,b]=P_[i-1],[c,d]=P_[i],L=Math.ceil(Math.hypot(c-a,d-b)*2);for(let k=0;k<=L;k++){const t=k/L,x=Math.round(a+(c-a)*t),z=Math.round(b+(d-b)*t);for(const[u,v]of[[0,0],[1,0],[0,1],[1,1]]){const X=x+u,Z=z+v;if(inG(X,0,Z)&&!at(X,1,Z)&&(free(X,Z)||is_(X,Z,SI))&&!LOTS.some((l,i)=>i!==3&&inLot(l,X,Z,1))){tWas[X+GX*Z]=is_(X,Z,SI)?SI+1:GI+1;V(n,X,0,Z);trails[X+GX*Z]=1;}}}}};
  const many=(L)=>{for(const[n,x,z,r]of L)if(!at(x,1,z))put(n,x,1,z,r||0);},PK_='Blossom tree',GR='Tree',OR='Autumn tree';

  /* THE PARK: a pond, a playground, benches, the name of the place out the front, a gate to each street */
  {const k=kit(49,36),{S,put,V}=k,N=25,E=37;for(let z=N;z<=48;z++){V('Iron fence',10,1,z);if(z<39||z>41)V('Iron fence',E,1,z);}for(let x=10;x<=E;x++){if(x<23||x>25)V('Iron fence',x,1,N);if(x<21||x>24)V('Iron fence',x,1,48);}
  for(let z=33;z<46;z++)for(let x=11;x<28;x++){const d=Math.hypot((x-16.8)/5,(z-37)/3.6)+.1*Math.sin(Math.atan2(z-37,x-16.8)*3+1);if(d<1){S(x,0,z,0);water[x+49+GX*(z+36)]=1;}else if(d<1.32)V('Sand',x,0,z);}
  const P=(L,n)=>trail(L.map(q=>[q[0]+49,q[1]+36]),n);P([[22,50],[22,44],[24,40],[24,33],[23,28],[23,22]]);P([[24,40],[30,39],[39,39]]);P([[23,28],[15,29],[12,33]]);P([[24,33],[31,30],[34,34],[31,39]]);
  many([['Reeds',60,71],['Reeds',61,70],['Reeds',69,77],['Reeds',60,76],['Reeds',69,70],['Boulder',60,75],['Boulder',70,71],['Bench',63,78,2],['Bench',71,69,1],['Bench',78,76,0],['Bench',66,63,0],['Slide',79,71],['Swings',77,82],[PK_,61,81],[GR,65,82],['Pine',84,63],[OR,83,81],[PK_,69,63],[GR,61,62],[PK_,78,63],[OR,75,68],
    ['Lamp post',69,80],['Lamp post',75,75],['Lamp post',75,65],['Lamp post',81,73],['Bin',70,78],['Parkville sign',62,83],['Barbecue',80,65],['Table',82,66],['Chair',81,66,3],['Chair',83,66,1]]);
  for(let z=N+1;z<48;z++)for(let x=11;x<E;x++)if(hs(x,z,94)>.93&&bare(x+49,z+36))put(hs(x,z,95)>.5?'Flowers':'Bush',x,1,z);}

  /* THE VILLAGE SQUARE: where the bus waits. A fountain, stalls, tables under parasols */
  paintSquare(104,106,200,122,(x,z)=>D(x,z)>=4&&free(x,z));
  put('Town fountain',104,1,106);const stall=(x,z,wall,top,sells)=>{for(let a=0;a<5;a++){V(wall,x+a,1,z);V(a===2?'Window':wall,x+a,2,z);V(top,x+a,3,z);V(top,x+a,3,z+1);if(a%4)V('Plank',x+a,1,z+1);else{V('Porch post',x+a,1,z+1);V('Porch post',x+a,2,z+1);}}sells.forEach((n,i)=>V(n,x+1+i,2,z+1));};
  stall(93,101,'Mint paint','Mint stripes',['Teapot','Pile of books','Fruit bowl']);stall(111,101,'Cream paint','Candy stripes',['Fruit bowl','Pumpkin','Fruit bowl']);
  many([['Crate',99,101],['Pumpkin',110,103],['Sunflowers',116,103],['Flower pot',98,102],['Parasol',96,107],['Parasol',112,107],['Bench',99,106,3],['Bench',109,106,1],['Bench',104,111,0],['Flower pot',101,109],['Flower pot',107,109],['Lamp post',100,112],['Lamp post',108,112],['Lamp post',99,103],['Lamp post',109,103],['Bin',107,112],[PK_,92,111],[PK_,115,111],[PK_,117,106]]);
  for(let x=90;x<=117;x++)if(bare(x,113))V('Hedge',x,1,113);

  /* the avenue: blossom down the middle, flowers between */
  for(let z=97;z<=LAKE_(AVE)-4;z++){const k=(z-97)%6;if(k===2)put(PK_,AVE,1,z);else if(k===5)put('Lamp post',AVE,1,z);else if(!at(AVE,1,z))put(k&1?'Flowers':'Bush',AVE,1,z);}

  /* THE OVAL: a boundary fence, goals at both ends */
  {const ox=48,oz=104;for(let z=97;z<=111;z++)for(let x=24;x<=74;x++){const in_=(a,b)=>Math.abs((a-ox)/23.4)**2.6+Math.abs((b-oz)/6.7)**2.6<1;if(!bare(x,z)||!in_(x,z)||x>46&&x<50&&z<oz||Math.abs(z-oz)<2&&x>ox)continue;let e=0;for(let b=-1;b<2;b++)for(let a=-1;a<2;a++)if(!in_(x+a,z+b))e=1;if(e)V('Fence',x,1,z);}
    for(const x of[ox-19,ox+19])for(const[z,h]of[[101,2],[103,4],[105,4],[107,2]])for(let y=1;y<=h;y++)V('Porch post',x,y,z);
    many([['Bench',43,97,0],['Bench',53,97,0],[GR,24,99],[OR,26,110],[GR,71,110],[OR,73,99],[PK_,37,97],['Bin',45,97],['Lamp post',58,97],['Lamp post',38,111]]);}

  /* THE GARDEN EVERYBODY SHARES, between the show home and the crescent */
  {for(let z=66;z<=81;z++)for(let x=117;x<=127;x++)if(free(x,z))V('Gravel',x,0,z);for(let x=117;x<=127;x++){if(bare2(x,65))V('Hedge',x,1,65);if(x<121||x>123)V('Fence',x,1,81);}for(let z=66;z<81;z++){V('Hedge',117,1,z);if(z<72||z>74)V('Hedge',127,1,z);}
    const C_=['Sprout','Sunflowers','Pumpkin','Tall grass','Sprout','Flowers'];let i=0;for(const z of[67,70,73,76])for(const x of[119,123]){for(let a=0;a<3;a++)for(let b=0;b<2;b++){V('Vegetable patch',x+a,0,z+b);if(b||C_[i%6]!=='Sprout')put(C_[i%6],x+a,1,z+b);}i++;}
    many([['Log pile',118,79],['Barrel',126,79],['Bench',125,80,0],['Crate',126,66]]);}
  function bare2(x,z){return!!at(x,0,z)&&!at(x,1,z);}

  /* THE BEACH: the avenue runs straight out onto the jetty */
  for(let z=LAKE_(AVE)+6;z<149;z++)for(let x=80;x<=84;x++)if(at(x,0,z)||wet(x,z))V('Brick path',x,0,z);
  /* (not into the outermost blocks: what is there goes on for ever) */
  for(let z=148;z<=164;z++)for(let x=(z>160?77:81);x<=(z>160?87:83);x++){V('Deck',x,0,z);water[x+GX*z]=2;}
  for(const[x,z]of[[77,164],[87,164],[77,161],[87,161]])V('Ship lantern',x,1,z);many([['Bench',82,164,2],['Barrel',78,164],['Crate',86,164],['Lamp post',79,147],['Lamp post',85,147],['Buoy',90,146],['Anchor',75,147]]);
  stall(89,145,'Pink boards','Candy stripes',['Fruit bowl','Little cactus','Fruit bowl']);
  {let n=0;for(let x=14;x<GX-14;x+=5){const s=Math.floor(SHORE_(x));if(x>70&&x<96||Math.abs(x-RIV_(s))<11)continue;const z=s-3-(hs(x,1,73)*3|0),k=n++%5;if(!dry(x,z)||HL(x,z))continue;if((k===0||k===3)&&Math.abs(x-300)>6){put('Parasol',x,1,z);}else if(k===1)put('Palm',x,1,z-2);else if(k===2||Math.abs(x-300)<7)put('Tall grass',x,1,z);}
    many([['Campfire',60,147],['Log',58,147],['Log',62,147],['Log',60,149]]);}
  for(let x=12;x<GX-12;x++)for(let z=144;z<154;z++)if(dry(x,z)&&hs(x,z,74)>.985)put('Tall grass',x,1,z);

  /* THE TRAIL: from the end of the crescent through the woods, down along the river to the bridge, and over a footbridge to the other side */
  trail([[16,46],[14,40],[17,32],[15,24],[22,19],[36,21],[50,18],[64,21],[78,18],[92,20],[106,18],[120,21],[134,19],[141,24],[141,33],[142,44],[140,54],[141,66],[142,78],[142,83]]);
  trail([[141,33],[143,33]]);trail([[157,33],[164,34],[172,32]]);trail([[158,56],[157,66],[158,76],[158,83]]);
  for(let x=142;x<=158;x++)for(let z=33;z<=34;z++)if(wet(x,z)||at(x,0,z)&&Math.abs(x-RIV_(z))<7){V('Deck',x,0,z);water[x+GX*z]=2;trails[x+GX*z]=1;}
  for(let x=142;x<=158;x++)for(const z of[32,35])if(Math.abs(x-RIV_(z))<6.4){if(wet(x,z)){V('Deck',x,0,z);water[x+GX*z]=2;}V('Rope fence',x,1,z);}
  many([['Bench',49,16,0],['Bench',93,18,0],['Lamp post',39,20],['Lamp post',66,19],['Lamp post',95,19],['Lamp post',122,20],['Lamp post',143,46],['Lamp post',143,70],['Bench',144,60,1],['Lamp post',160,53],['Table',107,16],['Chair',106,16,3],['Chair',108,16,1],['Stump',30,18],['Giant mushroom',70,17]]);

  /* THE FARM over the bridge: sunflowers, pumpkins, greens */
  {const field=(x0,z0,x1,z1,crop,gx)=>{for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++){if(!free(x,z)||HL(x,z))continue;const e=x===x0||x===x1||z===z0||z===z1;if(e){if(!at(x,1,z)&&!(z===z0&&(x===gx||x===gx+1)))V('Fence',x,1,z);}else if((z-z0)%3!==0){V('Vegetable patch',x,0,z);if(hs(x,z,75)<.86)put(crop[(z-z0)/3|0]||crop[0],x,1,z);}}};
    field(162,97,182,107,['Sunflowers','Sunflowers','Sunflowers'],170);field(170,111,183,123,['Pumpkin','Sprout','Pumpkin','Sprout'],175);trail([[170,95],[170,96]]);trail([[183,95],[184,102],[183,109],[176,109],[166,109],[166,118],[172,126],[174,136],[176,144]]);
    many([['Log pile',164,109],['Barrel',168,110],['Crate',167,111],['Crate',168,112],['Mine cart',167,113]]);}

  parkEast(K,{trail,many,free,bare,is_,water,HL,D,stall,GI});

  /* THE STREET TREES AND LAMPS, in the grass by the kerb: blossom on the crescent, palms on the lake road, big green and golden ones everywhere else. Not in front of a drive, a gate, a crossing or the bus */
  const gate=(x,z)=>LOTS.some((l,i)=>i!==3&&z>l.oz+17&&z<l.oz+23&&(x>=l.ox+16&&x<=l.ox+22||Math.abs(x-l.ox-13)<2))||bay(x,z)||nearT(x,z,1)||Math.abs(x-RIV_(z))<8&&T_(x,z)<8||HL(x,z)>0||[-2,-1,0,1,2].some(a=>[-3,-2,2,3].some(b=>cross(x+a,z+b)));
  {const grown=[],lamps=[],kinds=(x,z)=>z<64?[PK_,PK_,PK_,GR]:(Math.abs(z-LAKE_(x))<6&&x<142||x>221&&x<318&&Math.abs(z-SOUTH_(x))<6)?['Palm','Palm',GR]:x>72&&x<92&&z>97?[OR,OR,GR]:[GR,GR,OR];
    for(let x=0;x<GX;x++)for(let z=0;z<GZ;z++){if(D(x,z)!==2||!bare(x,z)||gate(x,z)||hs(x,z,96)<.4)continue;if(!grown.some(q=>Math.hypot(q[0]-x,q[1]-z)<6.6)){const k=kinds(x,z);put(k[hs(x,z,97)*k.length|0],x,1,z);grown.push([x,z]);}}
    for(let x=0;x<GX;x++)for(let z=0;z<GZ;z++)if(D(x,z)===2&&bare(x,z)&&!gate(x,z)&&!lamps.some(q=>Math.hypot(q[0]-x,q[1]-z)<13)&&!grown.some(q=>Math.hypot(q[0]-x,q[1]-z)<3)){put('Lamp post',x,1,z);lamps.push([x,z]);}
    for(const e of ENDS)put(PK_,e[0],1,e[1]);}
  /* the bus: its stop, a seat, a bin, a lamp */
  {const z=MAIN_(BX_);put('Bus stop',BX_-6,1,z+7);put('Bench',BX_-9,1,z+8);put('Bin',BX_-7,1,z+8);put('Lamp post',BX_+5,1,z+8);}
  /* the bridge: a wall on both sides */
  for(let x=140;x<=160;x++)for(const s of[-1,1]){const z=MAIN_(x)+6*s;if(Math.abs(x-RIV_(z))<7){if(wet(x,z)){V('Stone',x,0,z);water[x+GX*z]=2;}V('Garden wall',x,1,z);}}

  /* THE TREES: on the banks thick as a wood, along the trail and behind the houses with room between. The outermost blocks are a piece of their own, because they are what goes on for ever */
  const open=(x,z)=>!LOTS.some((l,i)=>i!==3&&inLot(l,x,z,2))&&!(x>57&&x<88&&z>58&&z<86)&&!(z>95&&z<114&&x>21&&x<118)&&!(x>115&&x<129&&z>63&&z<83)&&!(z>112&&x>74&&x<90)&&!(z>95&&z<126&&x>160&&x<187)&&!CLEARED.some(r=>x>=r[0]&&z>=r[1]&&x<=r[2]&&z<=r[3])&&z<140;
  const CX=[0,EDGE_];for(let x=EDGE_+16;x<GX-EDGE_;x+=16)CX.push(x);CX.push(GX-EDGE_,GX);const CZ=[0,EDGE_];for(let z=EDGE_+16;z<GZ-EDGE_;z+=16)CZ.push(z);CZ.push(GZ-EDGE_,GZ);
  for(let j=0;j<CZ.length-1;j++)for(let i=0;i<CX.length-1;i++){const x0=CX[i],x1=CX[i+1],z0=CZ[j],z1=CZ[j+1],lv=new Set();for(let z=z0;z<z1;z++)for(let x=x0;x<x1;x++)lv.add(HL(x,z));
    for(const h of lv){const ok=(x,z)=>x>=x0&&x<x1&&z>=z0&&z<z1&&HL(x,z)===h&&(h?z<SHORE_(x)-2&&!!at(x,h,z)&&!at(x,7,z):free(x,z)&&D(x,z)>3&&open(x,z)&&!nearT(x,z,1)),get=(x,y,z)=>y+h>=GY?1:at(x,y+h,z),set_=(x,y,z,id,o)=>{const c=ci(x,y+h,z);W[c]=need(id);OBJ[c]=o;};
      wildWood(x0,z0,x1-x0,z1-z0,500+i*31+j*7+h,ok,get,set_,(x,z)=>h?1:z<28||x>157&&z<62||x>139&&x<147&&z<80?.42:.3);}}
  for(let z=0;z<GZ;z++)for(let x=0;x<GX;x++){const r=Math.abs(x-RIV_(z))-5;if(dry(x,z)&&r<3&&T_(x,z)>8&&!nearT(x,z,1)){const h=hs(x,z,76);if(h>.72)put('Reeds',x,1,z);else if(h<.06&&z<140)put('Boulder',x,1,z);}
    if(!bare(x,z)||HL(x,z)||LOTS.some(l=>inLot(l,x,z,1))||isl(x,z)&&x>80&&x<84||z>97&&z<111&&Math.hypot((x-48)/23,(z-104)/6.6)<1.1)continue;const h=hs(x,z,98),v=D(x,z)===2;if(h>(v?.95:.93))put('Bush',x,1,z);else if(h<(v?.12:.09))put(hs(x,z,99)>.2?'Flowers':'Tall grass',x,1,z);}
  paintTrails(tWas,(x,z)=>!at(x,1,z)||!SOLIDK(at(x,1,z)));reshapeAll();loadPark();const moved=wakeCars();const car=(l,p)=>{for(const v of VEH)if(v.car&&inLot(l,v.x>>4,v.z>>4))v.pal=p;};car(LOTS[4],3);for(const[l,s]of FC){car(l,l.i%PAINTS.length);lotCars(l,s);}if(LOT){car(LOT,0);for(const v of VEH)if(v.car&&inLot(LOT,v.x>>4,v.z>>4))v.mine=1;}if(moved.length)reshapeAll();
  me.x=(BX_-3)*16+8;me.z=(MAIN_(BX_)+8)*16;me.y=16;busInit(BUSBAY.x,BUSBAY.z,BUSBAY.lane);}
/* THROUGH THE HILL. 29 Dec 2026, Chris: "I walked through a tunnel and it just teleported me to the left of the map". It used to join the two ends of the street. Now it is one tunnel in one hill: in on this side, dark for a moment,
   out on the other, on foot or at the wheel, and you keep your speed */
let TUN_=null;function tunnelStep(dt){const v=DRV||me;if(!TUN_){if(ROOM||TRIP||CUT||me.off&&!DRV||mode!=='play')return;const q=v.x/16-HILL_,k=q>-7&&q<0?1:q>=0&&q<7?-1:0;if(!k||Math.abs((v.z>>4)-MAIN_(HILL_))>5)return;TUN_={k,t:0,d:0};}
  const q=TUN_;q.t+=dt;if(!q.d){iris(1-clamp(q.t/.22,0,1));if(q.t<.24)return;q.d=1;q.t=0;v.x=(HILL_+q.k*7.4)*16;if(DRV){me.x=v.x;me.z=v.z;}camSnap();return;}
  if(q.t>.3)iris(clamp((q.t-.3)/.3,0,1));if(q.t>.64){iris(1);TUN_=null;}}

/* ---------- your land ---------- */
function savePark(){if(!LOT||LOT.tmp||HIN||QS.get('test'))return;mend(0,1);const l=LOT,cells=[],cov=[];for(let y=0;y<GY;y++)for(let z=0;z<=17;z++)for(let x=2;x<=25;x++){const i=ci(l.ox+x,y,l.oz+z);if(W[i])cells.push([x,y,z,KEY[W[i]],OBJ[i]]);const c=COV.get(i);if(c)cov.push([x,y,z,...c.map(s=>s?SK[s].n:0)]);}
  /* the car in the drive is part of the place */
  const cars=VEH.filter(v=>v.mine&&v.home).map(v=>[v.home[0]-l.ox*16,v.home[1]-l.oz*16,v.pal]);try{localStorage.setItem(PKEY,JSON.stringify(esKeep('o',PKEY,{v:1,lot:LOTS.indexOf(l),coins:COINS,purse:PURSE,objN,car:cars.length?1:0,cars,cells,cov},lotPack)));}catch(e){unsaved();}}
function loadPark(){if(QS.get('test'))return;try{if(QS.get('fresh')){localStorage.removeItem(PKEY);history.replaceState(null,'','island-test.html?parkville=1');return;}
    /* in the game: whether it is yours, and which block, is what the server says (estate.js). The lab lets you keep one from before it had a bank */
    let s=null;if(INGAME){const own=INGAME.own();if(own===undefined)return;s=esRead(PKEY);let k=own?INGAME.lots().me:null;if(!own){if(!INGAME.lab||!s||s.u!==undefined||!LOTS[s.lot])return;INGAME.keep(s.lot);k=s.lot;}else if(esPull('o',PKEY,lotOpen))s=esRead(PKEY);
      if(s&&s.u!==undefined&&s.u!==INGAME.uid())s=null;if(!LOTS[k])return;LOT=LOTS[k];LOT.tmp=!s&&!esKnown()?1:0;lotsSet();if(!s||!Array.isArray(s.cells))s=null;}
    else{s=esRead(PKEY);if(!s||!LOTS[s.lot])return;LOT=LOTS[s.lot];COINS=s.coins+(s.purse?0:PURSE-25000);}
    layLot(LOT,s);reshapeAll();lotCars(LOT,s,1);}catch(e){console.warn('parkville save',e);}}
/* everything on a block goes, down to the ground. Anything that starts there but hangs over goes too */
const LAWN=new Map();
function wipeLot(l){const out=new Set(),obs=new Set();for(let y=0;y<GY;y++)for(let z=1;z<=17;z++)for(let x=3;x<=24;x++){const i=ci(l.ox+x,y,l.oz+z);if(y&&W[i]){out.add(i);if(OBJ[i])obs.add(OBJ[i]);}}for(let i=0;i<W.length;i++)if(OBJ[i]&&obs.has(OBJ[i]))out.add(i);for(const i of out){W[i]=0;OBJ[i]=0;COV.delete(i);}
  /* the ground as it was before anybody dug in it (estate.js, dugOut) */
  const G=LAWN.get(l)||LAWN.set(l,new Map()).get(l),first=!G.size;for(let z=1;z<=17;z++)for(let x=3;x<=24;x++){const i=ci(l.ox+x,0,l.oz+z);if(first)G.set(i,W[i]);else if(W[i]!==G.get(i)){W[i]=G.get(i);OBJ[i]=0;COV.delete(i);out.add(i);}}return[...out];}
/* inside a home (homes.js) its own rooms are yours, not the street outside */
let HIN=null;const mine=(x,z)=>HIN?HIN.own:!!LOT&&inLot(LOT,x,z);
/* the edge of your land lights up for a moment when you try to build past it */
function lotGlow(){const l=LOT;for(let k=0;k<=88;k++)for(const[x,z]of[[3+k/4,1],[3+k/4,18],[3,1+k*17/88],[25,1+k*17/88]])parts.push({x:(l.ox+x)*16,y:18,z:(l.oz+z)*16,vx:0,vy:3,vz:0,g:0,l:.9,f:.5,c:[255,226,120],s:2,bias:20,em:1});}
if(PARK){saveNow=()=>{clearTimeout(saveT);saveT=0;savePark();};
  const cp=canPlace;canPlace=(it,x,y,z,r)=>{if(!cp(it,x,y,z,r))return false;if(!PK.on)return true;if(lockOf(it))return false;const B=it.bigs?it.bigs[(r|0)&3]:it.big,C=B?B.cells.map(c=>[x+c[0],y+c[1],z+c[2]]):[[x,y,z]];return C.every(([a,b,c])=>(b>2||mine(a,c))&&!(b<3&&VEH.some(v=>!v.ghost&&carOn(v,a,c))));};
  const db=doBreak;doBreak=(x,y,z,op)=>{if(!mine(x,z)&&!(LOT&&y>2&&inLot(LOT,x,z,2))){if(!stroke||!stroke.paint)sfx('bad');return false;}return db(x,y,z,op);};
  const dc=doCoat;doCoat=(it,L,op)=>{const q=HIN?(HIN.own?L:[]):L.filter(c=>inLot(LOT,c.x,c.z,1));return q.length?dc(it,q,op):false;};const du=doCut;doCut=(it,x,y,z,op)=>mine(x,z)&&du(it,x,y,z,op);}
const carOn=(v,cx_,cz)=>{for(let j=2;j<16;j+=4)for(let i=2;i<16;i+=4)if(inVeh(v,cx_*16+i,cz*16+j,0))return true;return false;};
/* only the show home and your own place are open. Everybody else's door is locked */
if(PARK){const td=tryDoor;let kn=0;tryDoor=(jx,jz)=>{if(!TRIP&&mode==='play'&&!ROOM){let d=null;for(const q of[0,-6,6]){d=doorAt((me.x+jx*7-jz*q)|0,(me.z+jz*7+jx*q)|0);if(d)break;}if(d&&LOT&&mine(d.x,d.z)&&!esKnown())return false;const fl=d&&INGAME&&LOTS.find(l=>l.who&&inLot(l,d.x,d.z));if(fl){if(INGAME.inside(fl.who)===undefined)return false;}else if(d&&!(typeof MADDOOR!=='undefined'&&d.x===MADDOOR[0]&&d.z===MADDOOR[1])&&!inLot(LOTS[4],d.x,d.z)&&!mine(d.x,d.z)&&!LOTS.some(l=>l.sale&&inLot(l,d.x,d.z))){const n=performance.now();if(n-kn>1600){kn=n;snd('locked');}return false;}}return td(jx,jz);};}
/* the car in the drive is a block again while you build, so it can be moved or taken away; when you stop building it is a car */
if(LAND){const eb=enterBuild;enterBuild=()=>{const was=mode;eb();if(mode!=='build'||was==='build'||ROOM)return;const cs=[];for(let k=VEH.length-1;k>=0;k--){const v=VEH[k];if(!v.car||!v.home||v===DRV||Math.hypot(v.x-v.home[0],v.z-v.home[1])>1||(PARK&&!v.mine))continue;VEH.splice(k,1);const c=place(IT('Family car'),(v.x-8)/16,Math.round(v.y/16),(v.z-8)/16,0);if(c)cs.push(...c);else VEH.push(v);}if(cs.length)refresh(cs,1);};
  const xb=exitBuild;exitBuild=()=>{const was=mode;xb();if(was!=='build')return;const n=VEH.length,c=wakeCars();for(let i=n;i<VEH.length;i++){VEH[i].pal=0;VEH[i].mine=1;}if(c.length)refresh(c,1);if(PARK)savePark();};}

/* ---------- it is yours: the sign goes, and there is a car in the drive ----------
   29 Dec 2026, Chris: "We also need to have more houses for sale ... So if we need to remove some NPC houses, let's do that. Let's just keep the show home." Every other house stands there finished, with a sign on the lawn, and you can walk in and look */
let RISE=null;
function riseHouse(l,then){RISE={t:0,l,then,n:0};}
function riseStep(dt){const R=RISE;if(!R)return;R.t+=dt;const l=R.l,[x,z]=signAt(l);
  if(!R.n&&R.t>.35){R.n=1;const cs=[],o=OBJ[ci(x,1,z)];for(let y=1;y<4;y++)for(let b=-1;b<2;b++)for(let a=-2;a<3;a++){const i=ci(x+a,y,z+b);if(W[i]&&OBJ[i]&&OBJ[i]===o){W[i]=0;OBJ[i]=0;cs.push(i);}}refresh(cs,1);dust(x,1,z,8);snd('break_wood');}
  if(R.n===1&&R.t>1.1){R.n=2;const p=(l.ox+19)*16+8,q=(l.oz+14)*16+8;if(!VEH.some(v=>!v.ghost&&inVeh(v,p,q,20))){const v=newCar(p,q,0,0);v.home=[v.x,v.z,0];v.mine=1;for(let i=0;i<3;i++)dust(l.ox+18+i,1,l.oz+15,5);carDoor(1);}}
  if(R.t>1.9){RISE=null;savePark();cam.kick.v+=40;snd('bought');R.then();}}

/* ---------- the card with the price ---------- */
const deal=document.createElement('div');deal.id='deal';deal.className='panel';
const coinCv=()=>{const c=document.createElement('canvas');c.width=c.height=10;rows(c.getContext('2d'),['..KKKKKK..','.KYYYGGGK.','KYYGGGGGgK','KYGGKKGGgK','KYGGKGGGgK','KGGGKGGGgK','KGGGKKGGgK','KGGGGGGggK','.KGgggggK.','..KKKKKK..'],UP_,0,0);if(INGAME){const s=document.createElement('span');s.className='gcoin';s.innerHTML=INGAME.icon('coin',2);return s;}return c;};
function dealShow(l){deal.innerHTML='<div class="pic"><i>FOR SALE</i></div><b>YOUR OWN HOUSE</b><small>Garage, car and a big yard</small><div class="pr"></div><div class="bt"><button id="dNo" title="No thanks"></button><button id="dYes">BUY</button></div><div class="pu"></div>';
  const n=v=>v.toLocaleString('en-AU');deal.querySelector('.pr').append(coinCv(),n(PRICE));deal.querySelector('.pu').append('You have ',coinCv(),n(COINS));artBtn(deal.querySelector('#dNo'),'cross');deal.classList.add('on');CUT={deal:1};sfx('tab');
  const shut=()=>{deal.classList.remove('on');CUT=null;};deal.querySelector('#dNo').onclick=()=>{audio();sfx('undo');shut();if(dist2(AG,me)<70)say(AG,['No worries. Have a think about it.']);};
  const y=deal.querySelector('#dYes');y.disabled=COINS<PRICE;y.onclick=()=>{audio();if(COINS<PRICE)return sfx('bad');if(!INGAME){shut();buyLot(l);return;}
    if(y.disabled)return;y.disabled=true;INGAME.buy('pkLot',{i:LOTS.indexOf(l)}).then(()=>{shut();buyLot(l);},e=>{sfx('bad');shut();INGAME.say(e.message);});};}
const dist2=(a,b)=>a&&b&&!a.off?Math.hypot(a.x-b.x,a.z-b.z):1e9;
function buyLot(l){const ag=dist2(AG,me)<150;/* he only joins in if he is there */if(!INGAME)COINS-=PRICE;else{HMS=null;try{localStorage.removeItem(HMKEY);}catch(e){}}snd('coins');buzz(20);
  /* everybody steps back onto the path first */
  const z=(l.oz+18)*16+8,x=(l.ox+13)*16+8;CUT={t:0,step(dt){this.t+=dt;walkBody(me,dt,62);if(ag)walkBody(AG,dt,62);if(!me.way.length&&(!ag||!AG.way.length)||this.t>6){this.step=null;me.walk=0;me.x=Math.round(me.x);me.z=Math.round(me.z);me.hx=0;me.hz=-1;if(ag)lookAt(AG,{x:x-20,z:z-90});LOT=l;EST.got=1;lotsSet();riseHouse(l,()=>{CUT=null;if(!ag)return;lookAt(AG,me);lookAt(me,AG);say(AG,["And she's all yours!","Have a look inside. Paint it, knock a wall down, whatever you like.","Welcome to Parkville, neighbour."]);});}}};
  me.way=wayTo(me.x,me.z,x,z);if(ag)AG.way=wayTo(AG.x,AG.z,x-28,z);}

/* ---------- the estate agent ---------- */
let AG=null;
/* (31 Dec 2026) Chris: "make it so the real estate agent doesn't always come with you on the bus and say, welcome to Parkville, good trip ... It should just only happen once. And then after that, if you go to a block of land and he's not there and you want to buy it, you just go up to the sign and then the buy prompt comes up".
   So: he meets you off the bus the very first time and never again (kept on this device; if you own a place or got past the beach he has met you too). After that he stands by the show home. He no longer runs after you in people's yards: the sign sells the house (signStep) */
const agMet=()=>{try{if(localStorage.getItem('m2_pk_agent')==='1')return true;}catch(e){}return !!LOT||!!INGAME&&((INGAME.wallet().mad|0)>0||!!INGAME.wallet().pk);};
let SIGN_=null;
function signStep(){if(LOT||RISE||CUT||TALK||DRV||ROOM||TRIP||SIT||me.off||mode!=='play'||!PK.on)return;let on=null;for(const l of LOTS)if(l.sale){const[x,z]=signAt(l),d=Math.max(Math.abs(me.x-x*16-8),Math.abs(me.z-z*16-8));if(d<(SIGN_===l?46:25))on=l;}
  if(!on){SIGN_=null;return;}if(SIGN_===on||me.walk&&joy.on)return;SIGN_=on;const[x,z]=signAt(on);lookAt(me,{x:x*16+8,z:z*16+8});joy.on=0;joy.x=joy.y=0;dealShow(on);}
const mins=()=>{const s=busNow();return Math.max(1,Math.ceil((s<0?-s:HOUR-s)/2));},here=()=>BUS&&!BUS.ghost&&BUS.s>-1&&BUS.s<B_WAIT-1;
function agentLines(){const n=AG.talks=(AG.talks||0)+1,l=LOTS.find(q=>q.sale&&!LOT&&inLot(q,me.x>>4,me.z>>4,2));
  if(TOWN){if(n===1)return[["Hey! Got a sec? I sell houses over in Parkville.","Lovely little suburb. Quiet street, big yards, a park with a pond.","The bus goes at the start of every hour, just down there by the road.","Hop on, have a look around. No pressure!"]];
    return[here()?["That's our bus! Come on."]:[["Bus is about "+mins()+" minutes away. Good time to stretch the legs.","You'd get a front yard, you know. With a letterbox and everything."][n&1]]];}
  if(LOT)return[[["How's the new place?","Neighbours are saying nice things about you already."][n&1]]];
  if(!AG.met){AG.met=1;AG.post=[BX_*16+8,(MAIN_(BX_)-5)*16+8];return[["Welcome to Parkville! Good trip?","The blue one over the road's our show home. Door's open, have a poke around.","Every house with a sign out the front is for sale. Walk in and look, nobody minds.","See one you like? Walk up to the sign."]];}
  if(l)return[["Ah, good pick. Nice and sunny.","House, garage, car in the drive. You can change the lot once you're in."],()=>dealShow(l)];
  return[[["Been inside the show home yet? Go on, nobody's in the bath.",(n=>(n===1?'One house left. It won\'t hang around.':n<6?'Only a few houses left now.':'Both sides of the tunnel are open now. The far side gets the lake at the bottom of the street.'))(LOTS.filter(q=>q.sale).length)][n&1]]];}
function agentTalk(){if(PARK&&INGAME)try{localStorage.setItem('m2_pk_agent','1');}catch(e){}/* (npcs.js: now the town has things to say about Parkville) */const[L,end]=agentLines();AG.way=[];AG.walk=0;lookAt(AG,me);lookAt(me,AG);me.walk=false;say(AG,L,end);}
function agentStep(dt){const p=AG;if(!p||p.off||p.fly)return;const d=Math.hypot(p.x-me.x,p.z-me.z);if(CUT&&CUT.step)return;
  if(TALK||CUT){p.walk=0;return;}
  p.th=(p.th||0)-dt;const near_=!me.off&&!ROOM&&!TRIP;let go2=null,auto_=false;
  if(TOWN)go2=!p.talks&&!p.hush?(auto_=true,[me.x,me.z]):p.post;
  else{if(!p.met){go2=[me.x,me.z];auto_=true;}else go2=p.post;}
  if(!near_&&auto_){go2=null;auto_=false;}
  if(auto_&&d<27){if(!me.walk){const l=LOTS.find(q=>q.sale&&inLot(q,me.x>>4,me.z>>4,0));if(l)l.off_=1;agentTalk();}p.walk=0;lookAt(p,me);return;}
  if(go2){if(p.th<=0){p.th=.45;const e=Math.hypot(p.x-go2[0],p.z-go2[1]);p.way=e>(auto_?24:6)&&!(d<44&&near_&&!auto_)?wayTo(p.x,p.z,go2[0],go2[1]):[];if(auto_&&p.way.length>1)p.way.pop();}}else p.way=[];
  walkBody(p,dt,auto_&&(d>140||PARK&&d>40)?92:54);if(!p.walk){if(d<70&&near_)lookAt(p,me);else{p.hx=yaw.s*-1;p.hz=yaw.c;}}}

/* ---------- getting on, getting off ---------- */
function board(){const D=busDoor(),ag=TOWN&&AG&&!AG.off&&AG.talks&&!agMet();BUS.ride=1;me.way=[[D[0],D[1]+2]];CUT={t:0,look:0,step(dt){this.t+=dt;if(ag&&!this.agIn)AG.way=AG.way&&AG.way.length?AG.way:[[D[0]+16,D[1]+8]];
    if(!this.in){walkBody(me,dt,62);if(!me.way.length||this.t>1.4){this.in=this.t;me.off=true;me.walk=0;thunk();}return;}
    if(ag&&!this.agIn){walkBody(AG,dt,80);if(this.t-this.in>.6){this.agIn=1;AG.off=true;AG.walk=0;thunk();}return;}
    if(!this.go){this.go=this.t;BUS.shut=1;BUS.s=B_WAIT-.7;BUS.k=1;this.look=1;}
    me.x=BUS.x-20;me.z=BUS.z+20;me.vx=-BUS.sp;me.vz=0;const t=this.t-this.go;if(t>1.4)iris(1-clamp((t-1.4)/.5,0,1));if(t>2&&!this.gone){this.gone=1;if(INGAME){INGAME.home();return;}setTimeout(()=>loading(true),200);const was=QS.get('at');location.href='island-test.html?'+(TOWN?'parkville=1':'town=1')+(QS.get('test')?'&test=1':'')+'&by=bus&at='+((T+.0005)%1).toFixed(4);}}};}
function arrive(){me.off=true;const b=BUS;b.ride=1;b.ghost=false;b.s=-2.4;b.k=1;b.x=b.stop+busAt(b.s);VEH.push(b);iris(0);me.x=b.x-20;me.z=b.z+20;cam.mode='follow';camSnap();
  CUT={t:0,look:1,step(dt){this.t+=dt;iris(clamp(this.t/.5,0,1));if(!this.out){me.x=b.x-20;me.z=b.z+20;me.vx=-b.sp;me.vz=0;if(b.s>.75){this.out=this.t;this.look=0;const D=busDoor();me.off=false;me.x=D[0];me.z=D[1]+2;me.y=groundAt(me.x,me.z,18);me.way=[[D[0]-34,D[1]+20]];thunk();}return;}
    walkBody(me,dt,78);if(this.t-this.out>.4&&!this.ag){this.ag=1;if(PARK&&AG&&!AG.met){const D=busDoor();AG.x=D[0];AG.z=D[1]+2;AG.y=16;AG.off=!AG.spr;AG.way=[];}}
    if(!me.way.length&&this.t-this.out>.45||this.t-this.out>2){me.way=[];me.walk=0;me.hx=1;me.hz=0;me.x=Math.round(me.x);me.z=Math.round(me.z);b.ride=0;CUT=null;}}};}
/* (29 Dec 2026) in Parkville you can also just walk in, as in the town */
const walkOn=()=>{if(!BUS||!BUS.open||BUS.ride||CUT||TALK||DRV||me.off||mode!=='play'||!joy.on||joy.y>-.35)return;const D=busDoor();if(Math.abs(me.x-D[0])<9&&me.z>BUS.z&&me.z-D[1]<8)board();};
ACTS.push(()=>{if(!BUS||!BUS.open||BUS.ride||BUS.s>B_WAIT-2)return null;const D=busDoor();return Math.hypot(me.x-D[0],me.z-D[1])<30&&me.z>BUS.z?{ic:'bus',go:board}:null;},
  ()=>AG&&!AG.off&&!AG.fly&&!AG.walk&&Math.hypot(AG.x-me.x,AG.z-me.z)<27?{ic:'talk',go:agentTalk}:null);

/* ---------- each frame, and the start ---------- */
const PK={on:false};
/* Parkville inside the real game (w3bus.js): the bus takes you back there, you look like you do there, and the test page's clock is not shown */
const INGAME=PARK&&QS.get('ingame')&&parent!==window&&parent.PARKBUS||null;
function parkStep(dt){if(CUT&&CUT.step){const c=CUT;c.step(dt);
    /* a scene that never ends gives you back all the same */
    if(CUT===c&&c.step&&(c.held=(c.held||0)+dt)>10&&!PK.gone&&!c.gone){CUT=null;me.way=[];me.off=false;me.walk=false;if(BUS){BUS.ride=0;if(PARK){BUS.shut=0;BUS.s=8;}}iris(1);me.y=groundAt(me.x,me.z,18);if(wedged())freeMe();}}
  riseStep(dt);agentStep(dt);if(PARK){tunnelStep(dt);walkOn();signStep();estStep(dt);}if(PARK&&(PK.t=(PK.t||0)-dt)<0){PK.t=.2;document.body.classList.toggle('nobuild',!(mode==='build'||(LOT&&!CUT&&!DRV&&(ROOM?mine([...ROOM.plan][0]%GX,[...ROOM.plan][0]/GX|0):inLot(LOT,me.x>>4,me.z>>4,1)))));}}
{const g1=go;go=()=>{if(INGAME){document.querySelector('.top.panel').style.display='none';try{audio();}catch(e){}const ml=setInterval(()=>{if(!sprReady)return;clearInterval(ml);PARKIN.look();},50);}if(RUN){const t=parseFloat(QS.get('at'));T=isFinite(t)?t%1:PARK?.40:.4085;if(DARK){REAL.t=T;T=.95;}timeEl.value=Math.round(T*1000);Ucur=uni(T);}g1();document.getElementById('act').style.setProperty('--pb',document.getElementById('goBuild').style.getPropertyValue('--pb'));PK.on=true;
  if(PARK){document.body.classList.add('nobuild');AG=person('agent',(BX_-2)*16,(MAIN_(BX_)+8)*16);AG.met=agMet()?1:0;if(AG.met){AG.x=BX_*16+8;AG.z=(MAIN_(BX_)-5)*16+8;}AG.post=[BX_*16+8,(MAIN_(BX_)-5)*16+8];if(LOT){me.x=(LOT.ox+13)*16+8;me.z=(LOT.oz+18)*16+8;camSnap();}
    {const q=(QS.get('spot')||'').split(',').map(Number);if(q.length===2&&q[0]>0&&q[1]>0){me.x=q[0]*16+8;me.z=q[1]*16+8;me.y=groundAt(me.x,me.z,24);AG.met=1;camSnap();}}/* (the phone lab: straight to a block) */}
  if(TOWN&&!FAR){busInit(30*16+8+38,71*16);AG=person('agent',29*16,46*16);AG.post=[32*16,73*16+6];}
  if(LAND&&!PARK){const c=wakeCars();VEH.forEach(v=>v.pal=0);if(c.length)refresh(c,1);}
  if(QS.get('by')==='foot'&&AG)AG.hush=1;if(QS.get('by')==='bus'&&TOWN&&AG){AG.hush=1;AG.talks=1;}
  if(QS.get('by')==='bus'&&BUS)setTimeout(()=>{arrive();if(AG&&PARK){const w=setInterval(()=>{if(AG.spr){clearInterval(w);if(CUT&&!CUT.ag&&!AG.met)AG.off=true;}},16);}},0);};}
document.body.append(actB,talkEl,deal);
/* THE GAME'S OWN BUTTONS (24 Dec 2026). Chris: "when I'm going to Parkville in the lab, the UI is not there ... add those functions back. Just so the whole game just feels fluid and consistent in all areas".
   Inside the game Parkville lies under the game's buttons, windows, clock and coins, and has none of its own but the round one, the hammer and the building tools, in the places the game keeps for them.
   The game talks to it through this (w3bus.js drive): the stick, the clock, the sound switch, the camera from the menu, your outfit. */
if(INGAME){
  {const st=document.createElement('style');st.textContent=`img.ic{image-rendering:pixelated;display:block}#joy,#goSet,.top.panel{display:none!important}#act{right:var(--pR,22px)!important;bottom:var(--pA,165px)!important}#goBuild,body:not(.nobuild) #goBuild{right:var(--pR,22px)!important;bottom:calc(var(--pA,165px) + 92px)!important}.nobuild #goBuild{display:none!important}#act::before,#goBuild::before{opacity:.72}
#talkCap{bottom:var(--pC,278px)!important}#talkCap span{font-size:var(--pF,23px)}#youTag{position:absolute;left:0;top:0;pointer-events:none;z-index:3;will-change:transform}`;document.head.append(st);}
  const load=document.getElementById('loader');let tag=null,tagN='',tagUp=0;
  window.PARKIN={
    get state(){return !PK.on||!load.classList.contains('off')?'load':mode!=='play'||deal.classList.contains('on')||CUT&&CUT.paint||ROD&&FS.ph==='card'?'away':ROD||LK.wait||LK.up?'busy':TALK?'talk':'play';},
    stick(x,y){if(!PK.on)return;COINS=INGAME.coins();if(NAP&&(Math.hypot(x,y)>.3||!INGAME.asleep())){NAP=0;INGAME.sleep(false);}if(TALK||NAP||mode!=='play')x=y=0;joy.x=x;joy.y=y;joy.on=x||y?1:0;},
    time(f){if(CUT||TRIP||BUS&&BUS.ride||Math.abs(((f-T+1.5)%1)-.5)<.0015)return;T=f;timeEl.value=Math.round(T*1000);relight();},
    sound(on){if(ACOUT)ACOUT.gain.value=on?1:0;},
    cam(k,y,t,z,snap){if(k==='orig')ORIG=true;HOME.k=k;[HOME.yaw,HOME.tilt]=k==='day'?[D_YAW,D_TILT]:k==='orig'?[0,O_TILT]:[y,t];HOME.z=z||0;ZOOM0=ZB+HOME.z;camBack();if(!ROOM){cam.mode='follow';if(zoomAt()!==ZOOM0)setZoom(ZOOM0-zoomAt());}},
    look(){try{const S=sprReady&&INGAME.look();if(!S)return false;for(const k in SPR_ME)if(/^(lie|rod)_/.test(k))delete SPR_ME[k];for(const k in S)SPR_ME[k]=S[k];pc.width=Math.max(64,S.front.w);pc.height=Math.max(66,S.front.h+1);INGAME.rods(R=>{Object.assign(FS_ROD,R.rod);if(R.S){for(const k in R.S)SPR_ME[k]=R.S[k];Object.assign(FS_TIP,R.tip);}});me.im=pim=pcx.createImageData(pc.width,pc.height);me.k='';me.st=null;tagN='';size();return true;}catch(e){console.warn('look',e);return false;}},
    place(a,r,c,f){const s=document.documentElement.style;s.setProperty('--pA',a+'px');s.setProperty('--pR',r+'px');s.setProperty('--pC',c+'px');s.setProperty('--pF',f+'px');},
    heads(){const R={};for(const[u,p]of PALS)if(p.here&&p.hd)R[u]=[p.hd[0],p.hd[1]+18];if(tag&&tag.on&&!LK.up&&!LK.show)R.me=[tag.hx,tag.hy+18];return R;},
    bye(){try{if(HIN&&HIN.own&&!HMRISE){HMS=hmKept();hmWrite();}else if(saveT)saveNow();}catch(e){}try{if(ACOUT)ACOUT.disconnect();for(const k in AIR)AIR[k].s.stop();}catch(e){}}};
  /* the round button and the hammer wear the game's own pictures, where the game has one */
  const PIC={talk:'chat',sit:'sit',bed:'sleep',bus:'bus',rod:'rod'},setPic=(b,k)=>{const h=k?INGAME.icon(k,5):'';let i=b.querySelector('.gic');if(!i){i=document.createElement('span');i.className='gic';i.style.cssText='position:relative;display:grid';b.append(i);}i.innerHTML=h;i.style.display=h?'grid':'none';b.querySelector('canvas').style.display=h?'none':'';};
  {let was='';const a0=actTick;actTick=function(){a0.apply(this,arguments);const k=actTick.k||'';if(k!==was){was=k;setPic(actB,PIC[k]);}};}
  {const g=document.getElementById('goBuild');if(g&&g.querySelector('canvas'))setPic(g,'hammer');}
  /* your name over your head, drawn the way the game draws it (label in index.html) */
  const tagTick=()=>{if(!sprReady||!SPR_ME.front)return;const n=INGAME.name();if(tagN!==n+dpr){tagN=n+dpr;if(!tag){tag=document.createElement('canvas');tag.id='youTag';view.append(tag);}const f='600 '+12*dpr+'px "Pixelify Sans"',x=tag.getContext('2d');x.font=f;const w=tag.width=Math.ceil(x.measureText(n).width+10*dpr),h=tag.height=Math.ceil(20*dpr);tag.style.width=w/dpr+'px';tag.style.height=h/dpr+'px';
      x.font=f;x.textAlign='center';x.lineJoin='round';x.lineWidth=Math.max(2,12*dpr/3.2);x.strokeStyle='#1a1430';x.strokeText(n,w/2,14*dpr);x.fillStyle='#ffd25e';x.fillText(n,w/2,14*dpr);
      const S=SPR_ME.front;let y=0;out:for(;y<S.h;y++)for(let i=0;i<S.w;i++)if(S.d[(y*S.w+i)*4+3]>40)break out;tagUp=S.h-y;}
    const on=!me.off&&mode==='play'&&!DRV&&!(CUT&&CUT.paint);if(tag.on!==on){tag.on=on;tag.style.display=on?'':'none';}if(!on)return;const p=proj(me.x,me.y,me.z);[tag.hx,tag.hy]=headAt(me,tagUp);tag.style.transform=`translate3d(${offX+Math.round((p[0]-cam.rx)*SC)/dpr-tag.width/dpr/2}px,${offY+Math.round((p[1]-tagUp-cam.ry)*SC)/dpr-18}px,0)`;};
  {const d0=drawPeople;drawPeople=function(){try{palsStep();}catch(e){console.warn('friends',e);}const r=d0.apply(this,arguments);try{tagTick();palTags();}catch(e){}return r;};}
}
Object.defineProperties(window.TEST,Object.getOwnPropertyDescriptors({VEH,BODY,PK,LOTS,say,getIn,getOut,board,get DRV(){return DRV;},get CUT(){return CUT;},get BUS(){return BUS;},get AG(){return AG;},get LOT(){return LOT;},get TALK(){return TALK;},get ACT(){return ACT_;},sayNext,dealShow,buyLot,carHits,wayTo,walkMap,get T(){return T;},get RISE(){return RISE;}}));
