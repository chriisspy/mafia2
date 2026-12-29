/* MAFIA 2 island builder test: Parkville (22 Dec 2026). Chris: "now build parkville with the estate agent and hourly bus".
   lab-world.html?parkville=1 is the suburb. The tavern page (?town=1) is where the agent finds you and the bus picks you up.
   Inside the game (INGAME, w3bus.js) the coins and who owns the land are the server's (functions/park.js); on the test page alone they are pretend.
   What your block looks like is kept on this phone, ?fresh=1 forgets it. */

/* ---------- the map ----------
   29 Dec 2026, Chris: "let's make the streets laid out a lot nicer ... make Parkville look way nicer and lively, maybe more trees on the streets ... feel like more of a suburb rather than just one street".
   Three streets and an avenue. The avenue runs down the middle with blossom trees between its two lanes, from a little square with a fountain to the bottom street. The top street is quiet: it ends in a
   turning circle on both sides, and a footpath behind each one leads to the main street. The main street is the bus's, which has a bay of its own to wait in. Trees stand in the grass by every kerb.
   A block keeps its number for ever (functions/park.js, and every saved house), so only where it lies has changed. All of them are there from the start, however many of you live here. */
const PRICE=typeof PARKSHOP==='undefined'?35000:PARKSHOP.LOT,PURSE=150000,LOTS=[{ox:34,oz:4},{ox:94,oz:34},{ox:71,oz:4},{ox:34,oz:34},{ox:71,oz:34,show:1},{ox:11,oz:34},{ox:11,oz:4},{ox:94,oz:4},{ox:34,oz:67},{ox:71,oz:67},{ox:11,oz:67},{ox:94,oz:67}];   /* 3 is the park, 4 the show home. Which ones are for sale: lotsSet (estate.js) */
const inLot=(l,x,z,m=0)=>x>=l.ox+3-m&&x<=l.ox+24+m&&z>=l.oz+1-m&&z<=l.oz+17+m;
let LOT=null,COINS=PURSE,DISP=[];
const PKEY=QS.get('live')?'m2_parkville_g1':'m2_parkville_v1';
/* the turning circles, the middle of the avenue, and where the bus waits */
const ENDS=[[7,27],[125,27]],AVE=66,BUSBAY={x:97*16+8,z:987,lane:936};
/* every street is five wide: room for two cars and for you to swing one about. The avenue has two lanes of two */
const roadCell=(x,z)=>{for(const[a,b]of ENDS){const d=Math.hypot(x-a,z-b);if(d<4.9)return d>1.5;}
  if(z>=55&&z<=59)return true;if(z>=25&&z<=29)return x>7&&x<125;if(z>=88&&z<=92)return x>=5&&x<=127;
  if(z>59&&z<88&&(x>=5&&x<=9||x>=123&&x<=127))return true;if(z>29&&z<88&&x>=63&&x<=69&&(x<65||x>67))return true;
  return z===60&&x>=88&&x<=106||z===61&&x>=90&&x<=104||z===62&&x>=92&&x<=102;};
/* who lives in the houses nobody has bought. They all look different */
const NPCS={0:[1,{base:'Red brick',wall:'Cream render',roof:'Tiles',tree:'Autumn tree',tree2:'Tree',plain:1,path:'Paving'},1],2:[0,{base:'Stone',wall:'Sage boards',roof:'Slate',tree:'Blossom tree',tree2:'Tree',beds:'Sunflowers',empty:1,old:1},2],
  7:[1,{base:'Stone',wall:'Pink boards',roof:'Plum tiles',tree:'Blossom tree',tree2:'Blossom tree',path:'Paving'},4],8:[0,{base:'Sandstone',wall:'Plaster and timber',roof:'Green tiles',tree:'Tree',tree2:'Autumn tree',beds:'Sunflowers'},0],
  9:[1,{base:'Night brick',wall:'White boards',roof:'Slate',tree:'Pine',tree2:'Tree',nocar:1},1],10:[0,{base:'Red brick',wall:'White boards',roof:'Tiles',tree:'Autumn tree',tree2:'Autumn tree',plain:1,path:'Paving'},3],
  11:[1,{base:'Red brick',wall:'Blue boards',roof:'Charcoal shingle',tree:'Tree',tree2:'Blossom tree',beds:'Sunflowers'},4],1:[0,{base:'Stone',wall:'Cream render',roof:'Plum tiles',tree:'Tree',tree2:'Blossom tree'},2],5:[1,{base:'Sandstone',wall:'Sage boards',roof:'Tiles',tree:'Tree',tree2:'Tree',nocar:1},0],6:[0,{base:'Night brick',wall:'Pink boards',roof:'Slate',tree:'Blossom tree',tree2:'Tree',path:'Paving'},1]};
const npcHouse=l=>{const n=NPCS[l.i];(n[0]?tallOn:houseOn)(l.ox,l.oz,n[1]);};
function buildPark(){const K=kit(0,0),{S,put,V}=K,far=new Uint8Array(GX*GZ).fill(9),D=(x,z)=>x<0||z<0||x>=GX||z>=GZ?9:far[x+GX*z];
  /* how many blocks from the road everything is: 1 the kerb, 2 grass with the trees and lamps in it, 3 the footpath */
  for(let z=-4;z<GZ+4;z++)for(let x=0;x<GX;x++)if(roadCell(x,z))for(let b=-3;b<=3;b++)for(let a=-3;a<=3;a++){const X=x+a,Z=z+b,d=Math.max(Math.abs(a),Math.abs(b));if(X>=0&&Z>=0&&X<GX&&Z<GZ&&d<far[X+GX*Z])far[X+GX*Z]=d;}
  const isl=(x,z)=>x>=65&&x<=67&&z>29&&z<88||ENDS.some(e=>Math.hypot(x-e[0],z-e[1])<=1.5),bay=(x,z)=>z>60&&z<66&&x>=89&&x<=105,cross=(x,z)=>z>54&&z<60&&(x===59||x===60||x===72||x===73);
  const mid=(x,z)=>z===27&&(x>12&&x<63||x>69&&x<120||x>63&&x<69)||z===57&&!(x>4&&x<10||x>122&&x<128||x>62&&x<70)||z===90&&x>=7&&x<=125||(x===7||x===125)&&z>59&&z<90;
  for(let z=0;z<GZ;z++)for(let x=0;x<GX;x++){const d=D(x,z);if(!d)V(cross(x,z)?'Crossing':mid(x,z)?'Road line':'Road',x,0,z);
    else if(d===1){const r=roadCell(x,z+1)?0:roadCell(x,z-1)?2:roadCell(x+1,z)?3:roadCell(x-1,z)?1:roadCell(x+1,z+1)||roadCell(x-1,z+1)?0:2;V('Kerb',x,0,z,r);}
    else V(d===3&&x>1&&x<GX-2||d===2&&bay(x,z)?'Paving':'Grass',x,0,z);}
  /* who lives here */
  lotsSet();for(const l of LOTS)if(l.npc)npcHouse(l);houseOn(LOTS[4].ox,LOTS[4].oz,{});
  /* the drives run out over the path to the road, and a slab over the grass to every front gate */
  LOTS.forEach((l,i)=>{if(i===3)return;for(let x=18;x<=20;x++)for(const z of[18,19])V('Concrete',l.ox+x,0,l.oz+z);V('Paving',l.ox+13,0,l.oz+19);});
  /* the empty blocks: long grass, a sign. A friend's or your own starts as one of those too, and the house goes on it */
  for(const l of LOTS)if(l.sale||l.who||l.me)emptyLot(l);const FC=[];for(const l of LOTS)if(l.who)FC.push([l,layFriend(l)]);
  const GI=ITEMS.indexOf(IT('Grass')),free=(x,z)=>{const g=at(x,0,z);return!!g&&ITEM_OF[baseOf(g)]===GI;},bare=(x,z)=>free(x,z)&&!at(x,1,z);
  /* the park: a pond, a playground, benches, the name of the place out the front, a gate to each street */
  {const k=kit(26,3),{S,put,V}=k,E=33;for(let z=31;z<=48;z++){if(!W[ci(36,1,z+3)])V('Iron fence',10,1,z);if(z<39||z>41)V('Iron fence',E,1,z);}for(let x=10;x<=E;x++){V('Iron fence',x,1,31);if(x<18||x>21)V('Iron fence',x,1,48);}
  for(let z=33;z<46;z++)for(let x=11;x<27;x++){const d=Math.hypot((x-16.5)/4.7,(z-37)/3.4)+(hs(x,z,93)-.5)*.1;if(d<1)S(x,0,z,0);else if(d<1.32)V('Sand',x,0,z);}
  for(let z=41;z<=49;z++)for(const x of[19,20])V('Path',x,0,z);for(let x=19;x<=E;x++)V('Path',x,0,40);for(let x=19;x<23;x++)V('Path',x,0,41);V('Path',E+1,0,40);for(let z=33;z<41;z++)V('Path',23,0,z);
  for(const[x,z]of[[11,35],[12,34],[21,40],[12,40],[20,34]])put('Reeds',x,1,z);for(const[x,z]of[[11,39],[21,35],[17,33]])put('Boulder',x,1,z);put('Bench',14,1,42,2);put('Bench',22,1,36,1);put('Bench',26,1,42);
  put('Slide',30,1,36);put('Swings',27,1,45);put('Blossom tree',12,1,45);put('Tree',25,1,33);put('Pine',32,1,33);put('Lamp post',18,1,44);put('Lamp post',24,1,39);put('Bin',22,1,42);put('Parkville sign',14,1,47);put('Autumn tree',31,1,43);
  for(let z=32;z<48;z++)for(let x=11;x<E;x++)if(hs(x,z,94)>.93&&bare(x+26,z+3))put(hs(x,z,95)>.5?'Flowers':'Bush',x,1,z);}
  /* the square at the top of the avenue: a fountain, seats all round it, blossom in the corners */
  for(let z=3;z<=22;z++)for(let x=AVE-5;x<=AVE+5;x++){const r=Math.max(Math.abs(x-AVE),Math.abs(z-10));if(r<4||z>13&&Math.abs(x-AVE)<2)V('Brick path',x,0,z);}
  put('Fountain',AVE,1,10);for(const s of[-1,1]){put('Bench',AVE+4*s,1,10,s<0?3:1);put('Flower pot',AVE+4*s,1,8);put('Flower pot',AVE+4*s,1,12);put('Lamp post',AVE+2*s,1,15);put('Blossom tree',AVE+4*s,1,4);put('Blossom tree',AVE+4*s,1,17);for(let z=15;z<=20;z++)if(z!==17)put(z&1?'Flowers':'Bush',AVE+3*s,1,z);for(let z=2;z<21;z++)if(bare(AVE+6*s,z))V('Hedge',AVE+6*s,1,z);}
  put('Bench',AVE-2,1,5);put('Bench',AVE+2,1,5);put('Bin',AVE+3,1,13);for(let x=AVE-4;x<=AVE+4;x++)if(bare(x,2))V('Hedge',x,1,2);
  /* the avenue: blossom down the middle, flowers between */
  for(const[a,b]of[[31,53],[61,86]])for(let z=a;z<=b;z++){const k=(z-a)%6;if(k===2)put('Blossom tree',AVE,1,z);else if(k===5)put('Lamp post',AVE,1,z);else put(k&1?'Flowers':'Bush',AVE,1,z);}
  /* the bits of green behind the turning circles: a path through the trees, somewhere to sit */
  for(const[m,a]of[[0,1],[1,-1]]){const X=x=>m?GX-1-x:x;for(let z=31;z<=52;z++)if(free(X(6),z)||free(X(7),z)){const w=z>38&&z<47?5:6;V('Path',X(w),0,z);V('Path',X(w+1),0,z);}
    for(const[n,x,z]of[['Tree',10,37],['Pine',3,36],['Blossom tree',10,43],['Autumn tree',2,43],['Tree',10,49],['Tree',3,50],['Pine',2,18],['Tree',9,17],['Blossom tree',4,12],['Tree',10,10],['Autumn tree',4,5]])put(n,X(x),1,z);
    put('Bench',X(8),1,40,m?3:1);put('Lamp post',X(4),1,40);put('Table',X(2),1,47);put('Chair',X(1),1,47,m?1:3);put('Chair',X(3),1,47,m?3:1);put('Bin',X(8),1,46);
    put('Blossom tree',ENDS[m][0],1,ENDS[m][1]);}
  /* THE STREET TREES AND LAMPS, in the grass by the kerb. Not in front of a drive, a gate, the crossing or the bus */
  const gate=(x,z)=>LOTS.some((l,i)=>i!==3&&z>l.oz+17&&z<l.oz+20&&(x>=l.ox+16&&x<=l.ox+22||Math.abs(x-l.ox-13)<2))||z>52&&z<63&&(x>56&&x<63||x>69&&x<76)||z<25&&x>62&&x<70||z===53&&x>43&&x<49||z>59&&z<67&&x>84&&x<109||z>38&&z<47&&x>59&&x<63;
  const grown=[],row=(L,kinds,step,at0,lamp)=>{let n=0,last=-9;for(const[x,z]of L){n++;if(gate(x,z)||D(x,z)!==2||!bare(x,z))continue;if(((n+at0)%step===0||last>0&&n-last>step+3)&&!grown.some(q=>Math.hypot(q[0]-x,q[1]-z)<4.5)){put(kinds[hs(x,z,96)*kinds.length|0],x,1,z);last=n;grown.push([x,z]);}else if(lamp&&(n+at0)%step===(step>>1))put('Lamp post',x,1,z);}};
  const H=(z,a=14,b=118)=>Array.from({length:b-a+1},(_,i)=>[a+i,z]),U=(x,a,b)=>Array.from({length:b-a+1},(_,i)=>[x,a+i]),PK_='Blossom tree',GR='Tree',OR='Autumn tree';
  row(H(23),[PK_,PK_,GR],7,2,1);row(H(31),[PK_,GR],9,5);row(H(53,0,132),[GR,GR,OR],7,4,1);row(H(61,0,132),[GR],9,1);row(H(86,11,121),[OR,OR,GR],7,2,1);row(H(94,2,130),[OR,GR],9,6);
  row(U(61,32,52),[GR],8,3);row(U(71,32,52),[GR],8,3);row(U(61,62,85),[OR],8,2);row(U(71,62,85),[OR],8,2);row(U(3,60,88),[GR,'Pine'],8,4,1);row(U(11,62,85),[GR,OR],8,1);row(U(129,60,88),[GR,'Pine'],8,4,1);row(U(121,62,85),[GR,OR],8,1);
  /* the bus: its stop, a seat, a bin, a lamp */
  put('Bus stop',91,1,64);put('Bench',88,1,65);put('Bin',90,1,65);put('Lamp post',102,1,65);for(let x=73;x<=119;x++)if(bare(x,66))V('Hedge',x,1,66);for(let x=13;x<=59;x++)if(bare(x,64)&&x%9>1)V('Hedge',x,1,64);for(let x=18;x<=59;x+=9)put(x%2?GR:PK_,x,1,64);
  /* round the edges */
  for(let x=14;x<119;x+=4)if(x<59||x>72)put(['Pine',GR,'Pine',OR,PK_,GR][hs(x,1,96)*6|0],x+(hs(x,2,96)*2|0),1,1+(hs(x,3,96)*2|0));for(let x=2;x<GX-2;x+=5)put([GR,'Pine',OR,PK_][hs(x,4,96)*4|0],x+(hs(x,5,96)*2|0),1,97+(hs(x,6,96)*2|0));
  for(let z=0;z<GZ;z++)for(let x=0;x<GX;x++){if(!bare(x,z)||LOTS.some(l=>inLot(l,x,z,1))||isl(x,z)&&x>64&&x<68)continue;const h=hs(x,z,98),v=D(x,z)===2;if(h>(v?.95:.93))put('Bush',x,1,z);else if(h<(v?.12:.09))put(hs(x,z,99)>.2?'Flowers':'Tall grass',x,1,z);}
  reshapeAll();loadPark();const moved=wakeCars();const car=(l,p)=>{for(const v of VEH)if(v.car&&inLot(l,v.x>>4,v.z>>4))v.pal=p;};for(const l of LOTS)if(l.npc)car(l,NPCS[l.i][2]);car(LOTS[4],3);for(const[l,s]of FC){car(l,l.i%PAINTS.length);lotCars(l,s);}if(LOT){car(LOT,0);for(const v of VEH)if(v.car&&inLot(LOT,v.x>>4,v.z>>4))v.mine=1;}if(moved.length)reshapeAll();
  me.x=94*16+8;me.z=65*16;me.y=16;busInit(BUSBAY.x,BUSBAY.z,BUSBAY.lane);}

/* ---------- your land ---------- */
function savePark(){if(!LOT||LOT.tmp||HIN||QS.get('test'))return;mend(0,1);const l=LOT,cells=[],cov=[];for(let y=0;y<GY;y++)for(let z=0;z<=17;z++)for(let x=2;x<=25;x++){const i=ci(l.ox+x,y,l.oz+z);if(W[i])cells.push([x,y,z,KEY[W[i]],OBJ[i]]);const c=COV.get(i);if(c)cov.push([x,y,z,...c.map(s=>s?SK[s].n:0)]);}
  /* the car in the drive is part of the place */
  const cars=VEH.filter(v=>v.mine&&v.home).map(v=>[v.home[0]-l.ox*16,v.home[1]-l.oz*16,v.pal]);try{localStorage.setItem(PKEY,JSON.stringify(esKeep('o',PKEY,{v:1,lot:LOTS.indexOf(l),coins:COINS,purse:PURSE,objN,car:cars.length?1:0,cars,cells,cov},lotPack)));}catch(e){unsaved();}}
function loadPark(){if(QS.get('test'))return;try{if(QS.get('fresh')){localStorage.removeItem(PKEY);history.replaceState(null,'','lab-world.html?parkville=1');return;}
    /* in the game: whether it is yours, and which block, is what the server says (estate.js). The lab lets you keep one from before it had a bank */
    let s=null;if(INGAME){const own=INGAME.own();if(own===undefined)return;s=esRead(PKEY);let k=own?INGAME.lots().me:null;if(!own){if(!INGAME.lab||!s||s.u!==undefined||!LOTS[s.lot])return;INGAME.keep(s.lot);k=s.lot;}else if(esPull('o',PKEY,lotOpen))s=esRead(PKEY);
      if(s&&s.u!==undefined&&s.u!==INGAME.uid())s=null;if(!LOTS[k])return;LOT=LOTS[k];LOT.tmp=!s&&!esKnown()?1:0;lotsSet();if(!s||!Array.isArray(s.cells))s=null;}
    else{s=esRead(PKEY);if(!s||!LOTS[s.lot])return;LOT=LOTS[s.lot];COINS=s.coins+(s.purse?0:PURSE-25000);}
    layLot(LOT,s);reshapeAll();lotCars(LOT,s,1);}catch(e){console.warn('parkville save',e);}}
/* everything on a block goes, down to the ground. Anything that starts there but hangs over goes too */
function wipeLot(l){const out=new Set(),obs=new Set();for(let y=0;y<GY;y++)for(let z=1;z<=17;z++)for(let x=3;x<=24;x++){const i=ci(l.ox+x,y,l.oz+z);if(y&&W[i]){out.add(i);if(OBJ[i])obs.add(OBJ[i]);}}for(let i=0;i<W.length;i++)if(OBJ[i]&&obs.has(OBJ[i]))out.add(i);for(const i of out){W[i]=0;OBJ[i]=0;COV.delete(i);}return[...out];}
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
if(PARK){const td=tryDoor;let kn=0;tryDoor=(jx,jz)=>{if(!TRIP&&mode==='play'&&!ROOM){let d=null;for(const q of[0,-6,6]){d=doorAt((me.x+jx*7-jz*q)|0,(me.z+jz*7+jx*q)|0);if(d)break;}if(d&&LOT&&mine(d.x,d.z)&&!esKnown())return false;const fl=d&&INGAME&&LOTS.find(l=>l.who&&inLot(l,d.x,d.z));if(fl){if(INGAME.inside(fl.who)===undefined)return false;}else if(d&&!inLot(LOTS[4],d.x,d.z)&&!mine(d.x,d.z)){const n=performance.now();if(n-kn>1600){kn=n;snd('locked');}return false;}}return td(jx,jz);};}
/* the car in the drive is a block again while you build, so it can be moved or taken away; when you stop building it is a car */
if(LAND){const eb=enterBuild;enterBuild=()=>{const was=mode;eb();if(mode!=='build'||was==='build'||ROOM)return;const cs=[];for(let k=VEH.length-1;k>=0;k--){const v=VEH[k];if(!v.car||!v.home||v===DRV||Math.hypot(v.x-v.home[0],v.z-v.home[1])>1||(PARK&&!v.mine))continue;VEH.splice(k,1);const c=place(IT('Family car'),(v.x-8)/16,Math.round(v.y/16),(v.z-8)/16,0);if(c)cs.push(...c);else VEH.push(v);}if(cs.length)refresh(cs,1);};
  const xb=exitBuild;exitBuild=()=>{const was=mode;xb();if(was!=='build')return;const n=VEH.length,c=wakeCars();for(let i=n;i<VEH.length;i++){VEH[i].pal=0;VEH[i].mine=1;}if(c.length)refresh(c,1);if(PARK)savePark();};}

/* ---------- the house goes up ---------- */
let RISE=null;
function riseHouse(l,then){const first=wipeLot(l);refresh(first,1);const w0=W.slice(),o0=OBJ.slice(),c0=new Map(COV);houseOn(l.ox,l.oz,{wall:'White boards',base:'Red brick'});reshapeAll();const D=[];for(let i=0;i<W.length;i++)if(W[i]!==w0[i]||OBJ[i]!==o0[i])D.push([i,W[i],OBJ[i],COV.get(i)]);
  for(const[i,c]of COV)if(!c0.has(i)&&W[i]===w0[i])D.push([i,W[i],OBJ[i],c]);W.set(w0);OBJ.set(o0);COV.clear();for(const[i,c]of c0)COV.set(i,c);
  const cx_=l.ox+11,cz=l.oz+9;D.sort((a,b)=>K(a)-K(b));function K(d){const i=d[0],x=i%GX,z=(i/GX|0)%GZ,y=i/(GX*GZ)|0;return y*100+Math.hypot(x-cx_,z-cz)+(OBJ[i]||d[2]?14:0);}
  RISE={D,i:0,t:0,l,then};}
function riseStep(dt){const R=RISE;if(!R)return;R.t+=dt;const want=Math.min(R.D.length,Math.floor(R.t/4.2*R.D.length));if(want-R.i<8&&want<R.D.length)return;const cs=[];let big=null;for(;R.i<want;R.i++){const[i,id,ob,cv]=R.D[R.i];W[i]=need(id);OBJ[i]=ob;if(cv)COV.set(i,cv);cs.push(i);big=big||i;}
  if(cs.length){refresh(cs,1);const i=cs[cs.length>>1],x=i%GX,z=(i/GX|0)%GZ,y=i/(GX*GZ)|0;dust(x,y,z,7);if((R.s=(R.s||0)+1)%2)sfx('place',M[W[i]]?M[W[i]].mat:'wood');}
  if(R.i>=R.D.length){RISE=null;reshapeAll();const c=wakeCars();for(const v of VEH)if(v.car&&inLot(R.l,v.x>>4,v.z>>4)){v.pal=0;v.mine=1;}refresh(c.length?c:[R.D[0][0]],1);savePark();cam.kick.v+=40;snd('bought');R.then();}}

/* ---------- the card with the price ---------- */
const deal=document.createElement('div');deal.id='deal';deal.className='panel';
const coinCv=()=>{const c=document.createElement('canvas');c.width=c.height=10;rows(c.getContext('2d'),['..KKKKKK..','.KYYYGGGK.','KYYGGGGGgK','KYGGKKGGgK','KYGGKGGGgK','KGGGKGGGgK','KGGGKKGGgK','KGGGGGGggK','.KGgggggK.','..KKKKKK..'],UP_,0,0);if(INGAME){const s=document.createElement('span');s.className='gcoin';s.innerHTML=INGAME.icon('coin',2);return s;}return c;};
function dealShow(l){deal.innerHTML='<div class="pic"><i>FOR SALE</i></div><b>YOUR OWN BLOCK</b><small>House, garage and a big yard</small><div class="pr"></div><div class="bt"><button id="dNo" title="No thanks"></button><button id="dYes">BUY</button></div><div class="pu"></div>';
  const n=v=>v.toLocaleString('en-AU');deal.querySelector('.pr').append(coinCv(),n(PRICE));deal.querySelector('.pu').append('You have ',coinCv(),n(COINS));artBtn(deal.querySelector('#dNo'),'cross');deal.classList.add('on');CUT={deal:1};sfx('tab');
  const shut=()=>{deal.classList.remove('on');CUT=null;};deal.querySelector('#dNo').onclick=()=>{audio();sfx('undo');shut();say(AG,['No worries. Have a think about it.']);};
  const y=deal.querySelector('#dYes');y.disabled=COINS<PRICE;y.onclick=()=>{audio();if(COINS<PRICE)return sfx('bad');if(!INGAME){shut();buyLot(l);return;}
    if(y.disabled)return;y.disabled=true;INGAME.buy('pkLot',{i:LOTS.indexOf(l)}).then(()=>{shut();buyLot(l);},e=>{sfx('bad');shut();INGAME.say(e.message);});};}
function buyLot(l){if(!INGAME)COINS-=PRICE;else{HMS=null;try{localStorage.removeItem(HMKEY);}catch(e){}}snd('coins');buzz(20);
  /* everybody steps back onto the path first */
  const z=(l.oz+18)*16+8,x=(l.ox+13)*16+8;CUT={t:0,step(dt){this.t+=dt;walkBody(me,dt,62);walkBody(AG,dt,62);if(!me.way.length&&!AG.way.length||this.t>6){this.step=null;me.walk=0;me.x=Math.round(me.x);me.z=Math.round(me.z);me.hx=0;me.hz=-1;lookAt(AG,{x:x-20,z:z-90});LOT=l;EST.got=1;lotsSet();riseHouse(l,()=>{CUT=null;lookAt(AG,me);lookAt(me,AG);say(AG,["And she's all yours!","Have a look inside. Paint it, knock a wall down, whatever you like.","Welcome to Parkville, neighbour."]);});}}};
  me.way=wayTo(me.x,me.z,x,z);AG.way=wayTo(AG.x,AG.z,x-28,z);}

/* ---------- the estate agent ---------- */
let AG=null;
const mins=()=>{const s=busNow();return Math.max(1,Math.ceil((s<0?-s:HOUR-s)/2));},here=()=>BUS&&!BUS.ghost&&BUS.s>-1&&BUS.s<B_WAIT-1;
function agentLines(){const n=AG.talks=(AG.talks||0)+1,l=LOTS.find(q=>q.sale&&!LOT&&inLot(q,me.x>>4,me.z>>4,2));
  if(TOWN){if(n===1)return[["Hey! Got a sec? I sell houses over in Parkville.","Lovely little suburb. Quiet street, big yards, a park with a pond.","The bus goes at the start of every hour, just down there by the road.","Hop on, have a look around. No pressure!"]];
    return[here()?["That's our bus! Come on."]:[["Bus is about "+mins()+" minutes away. Good time to stretch the legs.","You'd get a front yard, you know. With a letterbox and everything."][n&1]]];}
  if(LOT)return[[["How's the new place?","Neighbours are saying nice things about you already."][n&1]]];
  if(!AG.met){AG.met=1;AG.post=[86*16+8,52*16+8];return[["Welcome to Parkville! Good trip?","The blue one over the road's our show home. Door's open, have a poke around.","And if you like the look of an empty block, walk over to it. I'll come to you."]];}
  if(l)return[["Ah, good pick. Nice and sunny.","The house comes with it. You can change the lot once you're in."],()=>dealShow(l)];
  return[[["Been inside the show home yet? Go on, nobody's in the bath.",(n=>(n===1?'One block':['','','Two','Three','Four','Five'][n]?['','','Two','Three','Four','Five'][n]+' blocks':'A few blocks')+" left. "+(n===1?"It won't":"They won't")+' hang around.')(LOTS.filter(q=>q.sale).length)][n&1]]];}
function agentTalk(){const[L,end]=agentLines();AG.way=[];AG.walk=0;lookAt(AG,me);lookAt(me,AG);me.walk=false;say(AG,L,end);}
function agentStep(dt){const p=AG;if(!p||p.off||p.fly)return;const d=Math.hypot(p.x-me.x,p.z-me.z);if(CUT&&CUT.step)return;
  if(TALK||CUT){p.walk=0;return;}
  p.th=(p.th||0)-dt;const near_=!me.off&&!ROOM&&!TRIP;let go2=null,auto_=false;
  if(TOWN)go2=!p.talks&&!p.hush?(auto_=true,[me.x,me.z]):p.post;
  else{const l=!LOT&&LOTS.find(q=>q.sale&&inLot(q,me.x>>4,me.z>>4,0));if(!l)p.offer=null;if(!p.met){go2=[me.x,me.z];auto_=true;}else if(l&&p.offer!==l){go2=[me.x,me.z];auto_=true;}else if(!l)go2=p.post;}
  if(!near_&&auto_){go2=null;auto_=false;}
  if(auto_&&d<27){if(!me.walk){const l=LOTS.find(q=>q.sale&&inLot(q,me.x>>4,me.z>>4,0));p.offer=l;agentTalk();}p.walk=0;lookAt(p,me);return;}
  if(go2){if(p.th<=0){p.th=.45;const e=Math.hypot(p.x-go2[0],p.z-go2[1]);p.way=e>(auto_?24:6)&&!(d<44&&near_&&!auto_)?wayTo(p.x,p.z,go2[0],go2[1]):[];if(auto_&&p.way.length>1)p.way.pop();}}else p.way=[];
  walkBody(p,dt,auto_&&(d>140||PARK&&d>40)?92:54);if(!p.walk){if(d<70&&near_)lookAt(p,me);else{p.hx=yaw.s*-1;p.hz=yaw.c;}}}

/* ---------- getting on, getting off ---------- */
function board(){const D=busDoor(),ag=TOWN&&AG&&!AG.off&&AG.talks;BUS.ride=1;me.way=[[D[0],D[1]+2]];CUT={t:0,look:0,step(dt){this.t+=dt;if(ag&&!this.agIn)AG.way=AG.way&&AG.way.length?AG.way:[[D[0]+16,D[1]+8]];
    if(!this.in){walkBody(me,dt,62);if(!me.way.length||this.t>1.4){this.in=this.t;me.off=true;me.walk=0;thunk();}return;}
    if(ag&&!this.agIn){walkBody(AG,dt,80);if(this.t-this.in>.6){this.agIn=1;AG.off=true;AG.walk=0;thunk();}return;}
    if(!this.go){this.go=this.t;BUS.shut=1;BUS.s=B_WAIT-.7;BUS.k=1;this.look=1;}
    me.x=BUS.x-20;me.z=BUS.z+20;me.vx=-BUS.sp;me.vz=0;const t=this.t-this.go;if(t>1.4)iris(1-clamp((t-1.4)/.5,0,1));if(t>2&&!this.gone){this.gone=1;if(INGAME){INGAME.home();return;}setTimeout(()=>loading(true),200);const was=QS.get('at');location.href='lab-world.html?'+(TOWN?'parkville=1':'town=1')+(QS.get('test')?'&test=1':'')+'&by=bus&at='+((T+.0005)%1).toFixed(4);}}};}
function arrive(){me.off=true;const b=BUS;b.ride=1;b.ghost=false;b.s=-2.4;b.k=1;b.x=b.stop+busAt(b.s);VEH.push(b);iris(0);me.x=b.x-20;me.z=b.z+20;cam.mode='follow';camSnap();
  CUT={t:0,look:1,step(dt){this.t+=dt;iris(clamp(this.t/.5,0,1));if(!this.out){me.x=b.x-20;me.z=b.z+20;me.vx=-b.sp;me.vz=0;if(b.s>.75){this.out=this.t;this.look=0;const D=busDoor();me.off=false;me.x=D[0];me.z=D[1]+2;me.y=groundAt(me.x,me.z,18);me.way=[[D[0]-34,D[1]+20]];thunk();}return;}
    walkBody(me,dt,78);if(this.t-this.out>.4&&!this.ag){this.ag=1;if(PARK&&AG){const D=busDoor();AG.x=D[0];AG.z=D[1]+2;AG.y=16;AG.off=!AG.spr;AG.way=[];}}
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
  riseStep(dt);agentStep(dt);if(PARK){walkOn();estStep(dt);}if(PARK&&(PK.t=(PK.t||0)-dt)<0){PK.t=.2;document.body.classList.toggle('nobuild',!(mode==='build'||(LOT&&!CUT&&!DRV&&(ROOM?mine([...ROOM.plan][0]%GX,[...ROOM.plan][0]/GX|0):inLot(LOT,me.x>>4,me.z>>4,1)))));}}
{const g1=go;go=()=>{if(INGAME){document.querySelector('.top.panel').style.display='none';try{audio();}catch(e){}const ml=setInterval(()=>{if(!sprReady)return;clearInterval(ml);PARKIN.look();},50);}if(RUN){const t=parseFloat(QS.get('at'));T=isFinite(t)?t%1:PARK?.40:.4085;if(DARK){REAL.t=T;T=.95;}timeEl.value=Math.round(T*1000);Ucur=uni(T);}g1();document.getElementById('act').style.setProperty('--pb',document.getElementById('goBuild').style.getPropertyValue('--pb'));PK.on=true;
  if(PARK){document.body.classList.add('nobuild');AG=person('agent',95*16,65*16);AG.met=LOT?1:0;AG.post=[86*16+8,52*16+8];if(LOT){me.x=(LOT.ox+13)*16+8;me.z=(LOT.oz+18)*16+8;camSnap();}}
  if(TOWN&&!FAR){busInit(30*16+8+38,71*16);AG=person('agent',29*16,46*16);AG.post=[32*16,73*16+6];}
  if(LAND&&!PARK){const c=wakeCars();VEH.forEach(v=>v.pal=0);if(c.length)refresh(c,1);}
  if(QS.get('by')==='foot'&&AG)AG.hush=1;if(QS.get('by')==='bus'&&TOWN&&AG){AG.hush=1;AG.talks=1;}
  if(QS.get('by')==='bus'&&BUS)setTimeout(()=>{arrive();if(AG&&PARK){const w=setInterval(()=>{if(AG.spr){clearInterval(w);if(CUT&&!CUT.ag)AG.off=true;}},16);}},0);};}
document.body.append(actB,talkEl,deal);
/* THE GAME'S OWN BUTTONS (24 Dec 2026). Chris: "when I'm going to Parkville in the lab, the UI is not there ... add those functions back. Just so the whole game just feels fluid and consistent in all areas".
   Inside the game Parkville lies under the game's buttons, windows, clock and coins, and has none of its own but the round one, the hammer and the building tools, in the places the game keeps for them.
   The game talks to it through this (w3bus.js drive): the stick, the clock, the sound switch, the camera from the menu, your outfit. */
if(INGAME){
  {const st=document.createElement('style');st.textContent=`img.ic{image-rendering:pixelated;display:block}#joy,#goSet,.top.panel{display:none!important}#act{right:var(--pR,22px)!important;bottom:var(--pA,165px)!important}#goBuild,body:not(.nobuild) #goBuild{right:var(--pR,22px)!important;bottom:calc(var(--pA,165px) + 92px)!important}.nobuild #goBuild{display:none!important}#act::before,#goBuild::before{opacity:.72}
#talkCap{bottom:var(--pC,278px)!important}#talkCap span{font-size:var(--pF,23px)}#youTag{position:absolute;left:0;top:0;pointer-events:none;z-index:3;will-change:transform}`;document.head.append(st);}
  const load=document.getElementById('loader');let tag=null,tagN='',tagUp=0;
  window.PARKIN={
    get state(){return !PK.on||!load.classList.contains('off')?'load':mode!=='play'||deal.classList.contains('on')||CUT&&CUT.paint||ROD&&FS.ph==='card'?'away':ROD?'busy':TALK?'talk':'play';},
    stick(x,y){if(!PK.on)return;COINS=INGAME.coins();if(NAP&&(Math.hypot(x,y)>.3||!INGAME.asleep())){NAP=0;INGAME.sleep(false);}if(TALK||NAP||mode!=='play')x=y=0;joy.x=x;joy.y=y;joy.on=x||y?1:0;},
    time(f){if(CUT||TRIP||BUS&&BUS.ride||Math.abs(((f-T+1.5)%1)-.5)<.0015)return;T=f;timeEl.value=Math.round(T*1000);relight();},
    sound(on){if(ACOUT)ACOUT.gain.value=on?1:0;},
    cam(k,y,t,z,snap){if(k==='orig')ORIG=true;HOME.k=k;[HOME.yaw,HOME.tilt]=k==='day'?[D_YAW,D_TILT]:k==='orig'?[0,O_TILT]:[y,t];HOME.z=z||0;ZOOM0=ZB+HOME.z;camBack();if(!ROOM){cam.mode='follow';if(zoomAt()!==ZOOM0)setZoom(ZOOM0-zoomAt());}},
    look(){try{const S=sprReady&&INGAME.look();if(!S)return false;for(const k in SPR_ME)if(/^(lie|rod)_/.test(k))delete SPR_ME[k];for(const k in S)SPR_ME[k]=S[k];pc.width=Math.max(64,S.front.w);pc.height=Math.max(66,S.front.h+1);INGAME.rods(R=>{Object.assign(FS_ROD,R.rod);if(R.S){for(const k in R.S)SPR_ME[k]=R.S[k];Object.assign(FS_TIP,R.tip);}});me.im=pim=pcx.createImageData(pc.width,pc.height);me.k='';me.st=null;tagN='';size();return true;}catch(e){console.warn('look',e);return false;}},
    place(a,r,c,f){const s=document.documentElement.style;s.setProperty('--pA',a+'px');s.setProperty('--pR',r+'px');s.setProperty('--pC',c+'px');s.setProperty('--pF',f+'px');},
    heads(){const R={};for(const[u,p]of PALS)if(p.here&&p.hd)R[u]=[p.hd[0],p.hd[1]+18];if(tag&&tag.on)R.me=[tag.hx,tag.hy+18];return R;},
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
