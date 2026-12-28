/* MAFIA 2 island builder test: the ten cabins of the town, in and out (22 Dec 2026). Chris: "let's now work on the complete customisation of the cabins, making the interior 3d,
   door entrance animation, customisation UI, etc." Only with ?town=1.
   Outside: walk up to a cabin, tap the paint brush, pick a colour for its walls, roof, door, shutters and porch. The cabins are his own pictures (make_town.py), which say for every
   tiny cube what part of the cabin it is and how light or dark, so new paint keeps his boards and shingles.
   Inside: walk into the door. It swings open, you go in, and there is a real room made of blocks: every wall, floor and thing in it can be changed with the hammer.
   The room is built where the town stands while you are in it, and the town is put back when you leave. What you change is kept on this phone. */
const CKEY=FAR?'m2_'+FAR+'_v1':'m2_cabins_v1';
/* sixteen paints, five shades each, dark to light */
const CPAINT=[['white',0x7d6a72,0xb7a7a2,0xe0d6ca,0xf1ebe0,0xffffff],['cream',0x8a5d48,0xc59468,0xe6c593,0xf3dcb0,0xfdf0d2],['peach',0x713a34,0xa86149,0xd18a62,0xe5a87e,0xf6cba4],['rose',0x7a3850,0xb05f74,0xd98c98,0xeaacb1,0xf9d0cf],
  ['lemon',0x7d4a16,0xbb8020,0xe6b32c,0xf6d04c,0xfdeb8e],['orange',0x662618,0x9e4524,0xcc6b30,0xe58d45,0xf6b871],['red',0x4c1024,0x7f2030,0xb03a38,0xcb5748,0xe5836a],['maroon',0x2e0a1c,0x521426,0x771f30,0x95353b,0xb5584f],
  ['brown',0x34191d,0x5c332b,0x865238,0xa66f49,0xc99667],['dark',0x1c1018,0x33202a,0x4e343a,0x67484a,0x8a6860],['sage',0x3f5148,0x688066,0x95ab82,0xb1c49a,0xd3e0bb],['green',0x0a2c33,0x0f5247,0x1b7a57,0x3a9b68,0x74c088],
  ['teal',0x062737,0x0a4a55,0x137073,0x33928c,0x72bdac],['blue',0x101f42,0x1b3b68,0x2d5f94,0x4b84b5,0x86b4d3],['plum',0x24123a,0x40245a,0x5e3a78,0x7d5694,0xa885b4],['grey',0x25222f,0x413f4d,0x62616d,0x83838c,0xb0b0b4]];
/* whole cabins, one tap: walls, roof, door, shutters, porch. The first is always the cabin as he drew it */
const WHOLE=[null,[1,12,11,11,8],[0,13,13,13,0],[10,8,2,2,8],[14,9,14,9,14],[6,7,7,7,8],[15,6,13,5,8],[2,4,4,4,4],[1,5,8,8,8],[0,3,3,0,1],[13,0,4,0,0],[8,11,4,1,8],[9,6,6,1,9],[4,8,12,12,8],[3,14,14,0,0],[12,1,5,1,1]];
let CAB=null,PAINT=null,CSAVE={look:{},rooms:{},yard:[]};const HUTS=[];let TW0=null;
const pTex=()=>{let i=774;for(const f of[0,48,64])for(const p of CPAINT)for(let t=1;t<6;t++)PAL2[i++]=[p[t]>>16,p[t]>>8&255,p[t]&255,f];};

/* ---------- the shell: his cabin, wearing other paint, with a door that opens ---------- */
/* cells of a cabin that have paint on them: its own copy of each block, made the first time it changes */
function hutInit(m,parts){pTex();TWN.J.huts.forEach(([wx,wz],i)=>{const H={i,wx,wz,cells:[],look:[-1,-1,-1,-1,-1],st:0};
    for(let y=0;y<8;y++)for(let z=(wz-80)>>4;z<=(wz+24)>>4;z++)for(let x=(wx-54)>>4;x<=(wx+54)>>4;x++){const j=ci(x,y,z),k=TWN.ids[j],p=k&&parts.get(k);if(p||(x>=(wx-10)>>4&&x<=(wx+10)>>4&&y>0&&y<4&&z>=(wz-18)>>4&&z<=wz>>4))H.cells.push({x,y,z,j,b:k?m[k]:0,p:p||null,id:0});}
    HUTS.push(H);});}
const DX0=-6,DX1=6,DY0=24,DY1=49,LEAF=13;   /* the door in his picture: 13 wide, its foot on the porch */
function hutCell(H,c){const L=H.look,x0=c.x*16,y0=c.y*16,z0=c.z*16,on=c.p&&L.some(v=>v>=0),X=H.wx,Z=H.wz,dr=H.st>0&&x0<=X+9&&x0+15>=X-9&&y0<52&&y0+15>=16&&z0<=Z&&z0+15>=Z-17;if(!on&&!dr){if(W[c.j]!==c.b)W[c.j]=c.b;return 0;}
  if(!c.id){c.id=model(null,{mat:'wood'});M[c.id].c=new Uint8Array(4096);M[c.id].n=new Uint8Array(4096);}const m=M[c.id],b=c.b?M[c.b]:null;if(b){m.c.set(b.c);m.n.set(b.n);}else{m.c.fill(0);m.n.fill(0);}
  if(on)for(let v=0;v<4096;v++){const p=c.p[v];if(!p||!m.c[v])continue;const l=L[(p>>3)-1],t=(p&7)-1;if(l<0||t<0)continue;const f=pal2At(m.n[v],m.c[v])[3]>>4;m.c[v]=6+l*5+t+(f===3?80:f===4?160:0);m.n[v]=7;}
  c.on=m;if(dr)c.dr=1;W[c.j]=c.id;return c.id;}
/* the colour of a cube of the shut door */
function doorCube(H,x,y){const q=H.wx+x>>4,r=y>>4,s=H.wz>>4,c=H.dc.get(q+','+r+','+s);if(!c)return 0;const v=(y&15)<<8|(H.wz&15)<<4|(H.wx+x&15),b=M[c.b];let k=b.c[v],n=b.n[v];if(!k)return 0;const p=c.p?c.p[v]:0,l=p?H.look[(p>>3)-1]:-1;if(l>=0&&(p&7)){k=6+l*5+(p&7)-1;n=7;}return[k,n];}
function doorHole(H,ch){const X=H.wx,Z=H.wz,set=(x,y,z,c,n)=>{const e=H.dc.get((x>>4)+','+(y>>4)+','+(z>>4));if(!e||!e.on)return;const v=(y&15)<<8|(z&15)<<4|x&15;e.on.c[v]=c;e.on.n[v]=n||0;};
  /* a dark hall behind it with boards on the floor, so you never see into an empty shell */
  for(let y=16;y<52;y++)for(let x=-9;x<=9;x++)for(let z=-17;z<=-4;z++){const e=x===-9||x===9||z===-17||y>50;set(X+x,y,Z+z,y<DY0?(y===DY0-1?(x%4===0?TIMD:TIM2):TIMD):e?CAVE:0);}
  const A=H.st*Math.PI/6.4,cs=Math.cos(A),sn=Math.sin(A),leaf=[];for(let u=0;u<LEAF;u++)for(let y=DY0;y<=DY1;y++)leaf.push([u,y,doorCube(H,DX0+u,y)]);
  for(let y=DY0;y<=DY1;y++)for(let x=DX0;x<=DX1;x++)for(let z=-3;z<=0;z++)set(X+x,y,Z+z,0);
  for(const[u,y,c]of leaf)if(c)for(let k=0;k<2;k+=.5)set(Math.round(X+DX0+u*cs+k*sn),y,Math.round(Z-1-u*sn+k*cs-1),c[0],c[1]);}
function hutDraw(H,want){const ch=[];for(const c of H.cells){if(want&&!want(c))continue;const id=hutCell(H,c);if(id)ch.push(id);}if(H.st>0)doorHole(H);V3.redo(ch);V3.touch(false);}
const inDoor=(H,c)=>c.x*16<=H.wx+9&&c.x*16+15>=H.wx-9&&c.y<4&&c.z*16<=H.wz&&c.z*16+15>=H.wz-17;
function hutDoor(H,st){st=Math.abs(st);if(H.st===st)return;H.st=st;hutDraw(H,c=>inDoor(H,c));}

/* ---------- the room ---------- */
const RX=20,RZ=20,RW=8,RD=7;   /* where it is built, and how big it is inside */
/* what is in each cabin the first time you walk in: walls, floor, rug, bed, sofa, picture */
const ROOMS=[['Rose wallpaper','Pale oak','Cream rug','Yellow bed','Pink sofa','Sunset picture'],['Walnut panels','Parquet','Red rug','Red bed','Red sofa','Fish picture'],['Lemon paint','Terracotta tiles','Cream rug','Yellow bed','Cream sofa','Shapes picture'],['Clay paint','Parquet','Red rug','Red bed','Cream sofa','Sunset picture'],['Fern wallpaper','Pale oak','Green rug','Yellow bed','Teal sofa','Fish picture'],
  ['Teal damask','Parquet','Green rug','Blue bed','Teal sofa','Sunset picture'],['Blue panelling','Pale oak','Blue rug','Blue bed','Cream sofa','Fish picture'],['Starry wallpaper','Parquet','Pink rug','Blue bed','Pink sofa','Shapes picture'],['Brick wall','Pale oak','Red rug','Red bed','Red sofa','Shapes picture'],['Navy stripes','Parquet','Blue rug','Blue bed','Teal sofa','Sunset picture']];
function roomShell(){const V=(n,x,y,z)=>{W[ci(x,y,z)]=need(pickId(IT(n),x,y,z,0));};for(let z=RZ;z<=RZ+RD+1;z++)for(let x=RX;x<=RX+RW+1;x++){const e=x===RX||z===RZ||x===RX+RW+1||z===RZ+RD+1;V('Floor boards',x,0,z);if(e)for(let y=1;y<4;y++)V('Plank',x,y,z);V('Plank',x,4,z);}}
function roomFirst(i){const[wall,floor,rug,bed,sofa,pic]=ROOMS[i],ox=RX+1,oz=RZ+1,put=(n,x,y,z,r)=>place(IT(n),ox+x,y,oz+z,r||0),clr=(x,y,z)=>{W[ci(ox+x,y,oz+z)]=0;};roomShell();
  for(let z=0;z<RD;z++)for(let x=0;x<RW;x++)W[ci(ox+x,0,oz+z)]=need(pickId(IT(floor),ox+x,0,oz+z,0));
  const win=(n,x,y,z)=>{clr(x,y,z);put(n,x,y,z);};win('Cottage window',2,2,-1);win('Cottage window',6,2,-1);win('Window',-1,2,4);win('Window',RW,2,3);win('Cottage window',2,2,RD);win('Cottage window',6,2,RD);clr(4,1,RD);clr(4,2,RD);put('Door',4,1,RD);
  const sk=SKN.get(wall);for(let x=0;x<RW;x++)for(let y=1;y<4;y++){for(const[X,Z,s]of[[x,-1,3],[x,RD,2]]){const j=ci(ox+X,y,oz+Z),c=(COV.get(j)||Z5).slice();c[s]=sk;COV.set(j,c);}}for(let z=0;z<RD;z++)for(let y=1;y<4;y++)for(const[X,s]of[[-1,1],[RW,0]]){const j=ci(ox+X,y,oz+z),c=(COV.get(j)||Z5).slice();c[s]=sk;COV.set(j,c);}
  const lay=(n,x0,x1,z0,z1)=>{for(let x=x0;x<=x1;x++)for(let z=z0;z<=z1;z++){const j=ci(ox+x,0,oz+z);COV.set(j,[0,0,0,0,SKN.get(n)]);}};
  /* the bed corner */
  put('Bedside table',0,1,0,1);put('Table lamp',0,2,0);for(const z of[1,2])put(bed,0,1,z,1);put('Chest of drawers',1,1,0);put('Pile of books',1,2,0);
  /* the fire, with a seat by it */
  put('Bookshelf',3,1,0);put('Fireplace',4,1,0);put('Big plant',5,1,0);lay(rug,3,5,2,3);put(pic,1,2,0);
  /* the kitchen along the right */
  put('Fridge',7,1,0,3);put('Kitchen sink',7,1,1,3);put('Cooker',7,1,2,3);put('Kitchen drawers',7,1,3,3);put('Teapot',7,2,3);
  /* a sofa by the window, a table to eat at */
  for(const z of[4,5])put(sofa,0,1,z,1);put('Coffee table',2,1,5);put('Floor lamp',0,1,6);put('Table',6,1,5);put('Vase of flowers',6,2,5);put('Chair',6,1,6,2);put('Chair',5,1,5,1);lay('Door mat',4,4,6,6);}
function roomKeep(){const cells=[],cov=[];for(let y=0;y<5;y++)for(let z=0;z<=RD+1;z++)for(let x=0;x<=RW+1;x++){const j=ci(RX+x,y,RZ+z);if(W[j])cells.push([x,y,z,KEY[W[j]],OBJ[j]]);const c=COV.get(j);if(c)cov.push([x,y,z,...c.map(s=>s?SK[s].n:0)]);}return{cells,cov};}
function roomBack(r){const up=objN;let hi=0;for(const[x,y,z,k,o]of r.cells){const id=BYKEY.get(k);if(!id)continue;const j=ci(RX+x,y,RZ+z);W[j]=need(id);OBJ[j]=o?o+up:0;hi=Math.max(hi,o|0);}objN=up+hi+1;for(const[x,y,z,...c]of r.cov){const v=c.map(n=>n?SKN.get(n)|0:0);if(v.some(Boolean))COV.set(ci(RX+x,y,RZ+z),v);}}
const cabWrite=()=>{if(QS.get('test'))return;try{localStorage.setItem(CKEY,JSON.stringify({v:1,...CSAVE}));}catch(e){unsaved();}};
/* in: the town is put away and the room stands in its place. out: the other way round */
function cabRoom(H){return{f:0,plan:null,swap(){landAll();hutDoor(H,0);CAB={H,W:W.slice(),O:OBJ.slice(),C:new Map(COV)};W.fill(0);OBJ.fill(0);COV.clear();const s=CSAVE.rooms[H.i];if(s)roomBack(s);else roomFirst(H.i);undo.length=redo.length=0;
      const d={x:RX+5,y:1,z:RZ+RD+1};for(let k=0;k<2;k++)for(let y=0;y<5;y++)for(let z=RZ;z<=RZ+RD+1;z++)for(let x=RX;x<=RX+RW+1;x++)reshape(x,y,z);this.plan=findRoom(d.x,1,d.z,0,-1)?.plan||new Set(Array.from({length:RW*RD},(q,k)=>cc(RX+1+k%RW,RZ+1+(k/RW|0))));this.was=null;me.x=d.x*16+8;me.z=d.z*16+5;me.y=16;TRIP.next=d;},
    back(){landAll();CSAVE.rooms[H.i]=roomKeep();cabWrite();W.set(CAB.W);OBJ.set(CAB.O);COV.clear();for(const[k,v]of CAB.C)COV.set(k,v);CAB=null;undo.length=redo.length=0;hutDoor(H,3);me.x=H.wx;me.z=H.wz+3;me.y=24;if(TRIP){TRIP.dx=0;TRIP.dz=1;TRIP.st=-1;}if(TRIP)TRIP.next={hut:H,x:(H.wx-8)/16,y:1,z:(H.wz-8)/16};}};}

if(TOWN){
  /* the doors: the same walk in and out as any house (inside.js), but the door is the one in his picture */
  const ds=doorSet;doorSet=(d,st)=>d.hut?hutDoor(d.hut,st):ds(d,st);
  const td2=tryDoor;tryDoor=(jx,jz)=>{if(TRIP||mode!=='play'||CUT)return false;if(!ROOM&&jz<-.35)for(const H of HUTS)if(Math.abs(me.x-H.wx)<9&&me.z-H.wz>0&&me.z-H.wz<9){TRIP={d:{hut:H,x:(H.wx-8)/16,y:1,z:(H.wz-8)/16,room:cabRoom(H)},dx:0,dz:-1,to:'in',t:0,ph:0,st:1,x0:me.x,z0:me.z};me.walk=false;me.hx=0;me.hz=-1;creak(1);buzz(8);return true;}return td2(jx,jz);};
  /* the town waits while you are inside: its streets are put away */
  const fs2=folkStep;folkStep=dt=>{if(!CAB)fs2(dt);};const ps2=parkStep;parkStep=dt=>{if(!CAB)ps2(dt);};
  /* his cabins, his square, the Tavern: the hammer cannot break those. Trees and what you put down yourself, yes */
  const db2=doBreak;doBreak=function(x,y,z){if(CAB&&ROOM&&y>0){const e=x===RX||z===RZ||x===RX+RW+1||z===RZ+RD+1,id=W[ci(x,y,z)];if(e&&id&&!(M[id].op&&!(x===RX+5&&z===RZ+RD+1&&y<3))){if(!stroke||!stroke.paint)sfx('bad');return false;}}if(!ROOM&&TWN&&TWN.ids[ci(x,y,z)]){if(!stroke||!stroke.paint)sfx('bad');return false;}return db2.apply(null,arguments);};
  const sn2=saveNow;saveNow=()=>{clearTimeout(saveT);saveT=0;if(CAB)CSAVE.rooms[CAB.H.i]=roomKeep();else if(TW0){const y=[];for(let i=0;i<W.length;i++)if(W[i]!==TW0[i]&&!HCELL.has(i)&&(W[i]&&baseOf(W[i]))!==(TW0[i]&&baseOf(TW0[i])))y.push([i,W[i]?KEY[W[i]]:0,OBJ[i]]);CSAVE.yard=y;}cabWrite();};
}
const HCELL=new Set();
/* once the town stands (town.js) */
function cabinsInit(){for(const H of HUTS){H.dc=new Map();for(const c of H.cells){HCELL.add(c.j);if(inDoor(H,c))H.dc.set(c.x+','+c.y+','+c.z,c);}}
  TW0=W.slice();if(QS.get('test'))return;try{if(QS.get('fresh')){localStorage.removeItem(CKEY);return;}const s=JSON.parse(localStorage.getItem(CKEY)||'null');if(!s)return;CSAVE={look:s.look||{},rooms:s.rooms||{},yard:s.yard||[]};let hi=0;const up=objN;
    for(const[i,k,o]of CSAVE.yard){if(HCELL.has(i))continue;const id=k?BYKEY.get(k):0;if(k&&!id)continue;W[i]=id?need(id):0;OBJ[i]=o?o+up:0;hi=Math.max(hi,o|0);}objN=up+hi+1;
    for(const H of HUTS){const l=CSAVE.look[H.i];if(l){H.look=l.map(v=>v>=0&&v<16?v:-1);for(const c of H.cells)hutCell(H,c);}}}catch(e){console.warn('cabins',e);}}

/* ---------- the paint menu ---------- */
const lookEl=document.createElement('div');lookEl.className='dock';lookEl.id='look';lookEl.innerHTML='<div class="tabs"></div><div class="bar"></div>';document.body.appendChild(lookEl);
const lookX=document.createElement('button');lookX.id='lookX';lookX.title='Done';document.body.appendChild(lookX);
{const st=document.createElement('style');st.textContent='#look{transform:translateY(105%)!important}.painting #look{transform:none!important}#look .bar{height:93px}#lookX{position:fixed;right:8px;top:calc(5px + env(safe-area-inset-top));display:none;z-index:3}.painting #lookX{display:block}.painting .top{right:64px}.painting #joy,.painting #goBuild,.painting #act,.painting .tilt{display:none!important}';document.head.appendChild(st);}
const hx6=h=>'#'+h.toString(16).padStart(6,'0');
/* a little picture of the part in that paint, 20 x 32 art pixels, drawn with the same five shades */
const PICS=[null,
  (p,D)=>{for(let y=3;y<29;y++)for(let x=1;x<19;x++){const r=(y-3)%6,j=((y-3)/6|0)*7;D(x,y,r===5?p[1]:(x+j)%13===0?p[2]:r===0?p[5]:hs(x>>2,y,3)>.7?p[3]:p[4]);}},
  (p,D)=>{for(let y=3;y<29;y++)for(let x=1;x<19;x++){const r=(y-3)%6,w=((y-3)/6|0),k=(x+w*4)%8;D(x,y,r===5||k===0?p[1]:r===0?p[5]:r===4?p[2]:hs((x+w*4)>>3,w,5)>.5?p[4]:p[3]);}},
  (p,D)=>{for(let y=3;y<29;y++)for(let x=3;x<17;x++){const e=x<5||x>14||y<5,g=y>=8&&y<14&&x>=8&&x<12,k=(x===6||x===13)&&y>16&&y<27||(y===16||y===26)&&x>5&&x<14;D(x,y,x===3||x===16||y===3?p[1]:e?p[3]:g?(y===8||x===8?'#bfe3f2':'#7fb4cf'):k?p[2]:x===5||y===5?p[5]:x===12&&y===19?'#ffd25e':p[4]);}},
  (p,D)=>{for(let y=6;y<26;y++)for(let x=1;x<19;x++){const s=x<5||x>14,f=x===6||x===13||y===6||y===25||y===15||x===9||x===10&&0;D(x,y,s?(y===6||y===25||x===1||x===18?p[1]:y%3===0?p[2]:p[4]):x===5||x===14?p[1]:f?p[3]:y<11&&x<9?'#cfeaf5':'#7fb4cf');}},
  (p,D)=>{for(let y=5;y<27;y++)for(let x=1;x<19;x++){const st=y>19;if(st&&(x<4||x>15))continue;D(x,y,y===19||y===23?p[1]:y===5||y===20||y===24?p[5]:!st&&(y===9||y===14)?p[2]:!st&&(x+((y/5|0)*5))%11===0?p[2]:st?p[4]:p[3]);}}];
/* the whole cabin, small */
function minHouse(D,q){const[w,r,d,t,p]=q;for(let y=3;y<28;y++)for(let x=0;x<20;x++){const a=Math.abs(x-9.5),e=4+a*1.02;if(y>=e-1&&y<e+5&&y<19){D(x,y,y<e?r[1]:y<e+1?r[5]:(x+y)%4===0?r[2]:r[4]);continue;}
    if(y>=e+5&&y<24&&a<8){const dr=a<2.2&&y>16,win=a>3.4&&a<6.6&&y>15&&y<20;D(x,y,dr?(a>1.6||y===17?d[1]:d[4]):win?(a<4.4||a>5.8||y===16||y===19?t[4]:'#8cc3da'):y%3===0?w[2]:w[4]);continue;}
    if(y>=24&&y<27)D(x,y,y===24?p[5]:y===26?p[1]:p[3]);if(y===27&&a<4)D(x,y,p[2]);}}
const LOOK_ICO={house:['....KK....','...KRRKKK.','..KTRRRKOK','.KTRRRRRKK','KTRRRRRRRK','KKKKKKKKKK','.KPLPPKoK.','.KPLPPKoK.','.KpppppoK.','.KKKKKKKK.'],
  wall:['KKKKKKKKKK','KPPPPPPPPK','KppppppppK','KKKKKKKKKK','KPPPPPPPPK','KppppppppK','KKKKKKKKKK','KPPPPPPPPK','KppppppppK','KKKKKKKKKK'],roof:['....KK....','...KTTK...','..KTRRTK..','.KTRKKRTK.','KTRRKKRRTK','KRRKKKKRRK','KrKKTTKKrK','KKKTRRTKKK','.KTRrrRTK.','.KKKKKKKK.'],
  door:['.KKKKKKKK.','.KOOOOOOK.','.KOLLLLOK.','.KOLLBBOK.','.KOOOOOOK.','.KOooooOK.','.KOoOOYOK.','.KOooooOK.','.KOOOOOOK.','.KKKKKKKK.'],trim:['KKKKKKKKKK','KEKPPPPKEK','KeKLKLLKeK','KEKLKLLKEK','KeKKKKKKeK','KEKLKLBKEK','KeKLKBBKeK','KEKPPPPKEK','KKKKKKKKKK','..........'],
  porch:['..........','KKKKKKKKKK','KOOOOOOOOK','KooooooooK','KKKKKKKKKK','.KKKKKKKK.','.KOOOOOOK.','.KooooooK.','.KKKKKKKK.','..........'],
  brush:['.......KKK','......KOOK','.....KOoK.','....KOoK..','...KSoK...','..KSSK....','.KRSsK....','KTRRK.....','KRRK......','KKK.......']};
let lookTab=0;
function lookOpen(H){if(PAINT||TRIP||CUT||mode!=='play')return;PAINT={H,zoom,q:null};CUT={paint:1};document.body.classList.add('painting');me.walk=false;joy.on=0;joy.x=joy.y=0;nub.style.transform='';size();
  /* the camera comes round to the cabin */
  const P=proj(H.wx,50,H.wz-28);cam.mode='build';cam.ax=P[0]-vw/2;cam.ay=P[1]-(vh-150*dpr/SC)*.52;lookDraw();sfx('redo');buzz(8);}
function lookShut(){if(!PAINT)return;document.body.classList.remove('painting');CUT=null;const H=PAINT.H;while(PAINT.q)sweep(9);PAINT=null;CSAVE.look[H.i]=H.look.slice();cabWrite();cam.mode='follow';sfx('undo');buzz(8);}
lookX.onclick=()=>{audio();lookShut();};
/* new paint runs up the cabin from its foot to its chimney */
function lookPut(L){const P=PAINT,H=P.H;if(P.q)while(P.q)sweep(9);if(L.every((v,k)=>v===H.look[k]))return;P.q={from:H.look.slice(),to:L.slice(),y:0,t:0};H.look=L.slice();CSAVE.look[H.i]=H.look.slice();cabWrite();sfx('place','wood');buzz(6);lookMark();}
function sweep(dt){const P=PAINT,q=P&&P.q;if(!q)return;q.t+=dt;while(q.t>.045&&P.q){q.t-=.045;const y=q.y++;hutDraw(P.H,c=>c.y===y);const H=P.H;if(dt<1&&y>0)for(let k=0;k<7;k++){const a=Math.random();parts.push({x:H.wx-50+a*100,y:y*16+Math.random()*16,z:H.wz+3,vx:(Math.random()-.5)*14,vy:16+Math.random()*16,vz:6,drag:2,l:.5,L:.5,f:.2,c:[255,246,214],s:1,bias:30});}if(q.y>7){P.q=null;}}}
function lookMark(){const H=PAINT.H,b=lookEl.lastChild;[...b.children].forEach((e,i)=>{const on=lookTab===0?(WHOLE[i]||[-1,-1,-1,-1,-1]).every((v,k)=>v===H.look[k]):H.look[lookTab-1]===i-1;e.classList.toggle('on',on);});}
function lookDraw(){const[t,b]=lookEl.children;if(!t.children.length){['house','wall','roof','door','trim','porch'].forEach((n,i)=>{const e=document.createElement('button');ICO['L'+n]=LOOK_ICO[n];artBtn(e,'L'+n);e.onclick=()=>{audio();lookTab=i;lookDraw();sfx('tab');};t.appendChild(e);});artBtn(lookX,'cross');b.style.setProperty('--s0',slot('navy'));b.style.setProperty('--s1',slot('gold'));}
  [...t.children].forEach((e,i)=>e.classList.toggle('on',i===lookTab));b.innerHTML='';b.scrollLeft=0;const H=PAINT.H,own=TWN.J.ramp[H.i].map(r=>[0,...r.map(c=>'rgb('+c+')')]),pc_=i=>['',...CPAINT[i].slice(1).map(hx6)];
  const n=lookTab?17:WHOLE.length;for(let i=0;i<n;i++){const e=document.createElement('button');e.className='it';const[c,g]=px(20,32),D=(x,y,k)=>{g.fillStyle=k;g.fillRect(x,y,1,1);};if(!lookTab)minHouse(D,WHOLE[i]?WHOLE[i].map(pc_):own);else PICS[lookTab](i?pc_(i-1):own[lookTab-1],D);c.style.cssText='width:40px;height:64px';e.appendChild(c);
    e.onclick=()=>{audio();const L=lookTab?H.look.slice():(WHOLE[i]||[-1,-1,-1,-1,-1]);if(lookTab)L[lookTab-1]=i-1;lookPut(L);};b.appendChild(e);}lookMark();const o=[...b.children].find(e=>e.classList.contains('on'));if(o)b.scrollLeft=o.offsetLeft-b.clientWidth/2+26;}
if(TOWN){ACT_ICO.brush=LOOK_ICO.brush;ACTS.push(()=>{let b=null,bd=1e9;for(const H of HUTS){const dx=Math.max(0,Math.abs(me.x-H.wx)-50),dz=me.z-H.wz;if(dz<-2||dz>38||dx>4)continue;const d=dx+dz;if(d<bd){bd=d;b=H;}}return b?{ic:'brush',go:()=>lookOpen(b)}:null;});
  const as2=actorsStep;actorsStep=(dt,a,b)=>{if(PAINT)sweep(dt);return as2(dt,a,b);};
  addEventListener('keydown',e=>{if(PAINT&&e.key==='Escape')lookShut();});}
