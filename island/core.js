/* MAFIA 2 island builder test (22 Dec 2026). Part 1 of 3: the world, its colours, every block's shape, the things you can build.
   The world is a real 3D grid of blocks, each block a 16x16x16 model of tiny coloured cubes. x right, y up, z towards you.
   Not part of the game. Chris, 22 Dec: "make it more detailed, look better, function better, feel better ... i want the building to be detailed". */
const PARK=/[?&]parkville=/.test(location.search);   /* the whole suburb (park.js) */
const LAND=PARK||/[?&]house=/.test(location.search);   /* a street, not an island: the ground at the edges carries on for ever, there is no sea (house.js) */
/* EVERY PLACE THAT IS NOT THE TOWN (?town=<name>). in: a room, nothing but black round it. dark: always night in there, so only the lamps light it. road: a road runs on to the right.
   lamp: what the lamps do to a colour (times r,g,b, then plus r,g,b). A place's own things to do are in island/place-<name>.js and hang on HERE_: HERE_.build(free), HERE_.folk(), HERE_.step(dt), WAYS[HERE], ARRIVE[HERE] */
const PLACE_={sea:{sea:1},/* the places of the pirate story (23 Dec 2026). size = blocks wide, high, deep when 50 x 10 x 78 does not fit */bigcay:{sea:1,size:[58,14,72]},crabpit:{dark:1},sunkhall:{in:1,dark:1},rotw:{in:1,dark:1},bldock:{sea:1,dark:1},blpit:{dark:1},/* the islands of the Deep Seas, one file each (place-sea.js) */seakey:{sea:1},searock:{sea:1},seacove:{sea:1},seaamethyst:{sea:1},seareef:{sea:1},searot:{sea:1},seasmug:{sea:1},seadeep:{sea:1},seaship:{sea:1},south:{road:1},forest:{road:1,dark:1,lamp:[.5,.92,1.4,0,8,40]},cave:{in:1,dark:1},tavern:{in:1,dark:1},casino:{in:1,dark:1},smithy:{in:1,dark:1},shack:{in:1,dark:1},hutdown:{in:1,dark:1},hutup:{in:1,dark:1},evildown:{in:1,dark:1,lamp:[1.2,.95,.71,0,0,0]},evilup:{in:1,dark:1,lamp:[1.2,.95,.71,0,0,0]},stop:{road:2,dark:1},bus:{in:1,dark:1},
  grave:{road:2,dark:1,lamp:[1,1.06,.68,0,4,2]},crypt:{in:1,dark:1},ossuary:{in:1,dark:1,lamp:[.8,1.16,.8,0,11,4]},temple:{dark:1,lamp:[.6,.98,1.36,0,8,30]},throne:{in:1,dark:1,lamp:[.86,1.02,1.2,0,4,14]},mine:{in:1,dark:1},camp:{in:1,dark:1,lamp:[1.12,1.03,.88,0,0,0]},lake:{},cabin:{in:1}},HERE_={};
const TOWN=/[?&]town=/.test(location.search),FAR=(n=>PLACE_[n]?n:'')((location.search.match(/[?&]town=([a-z]+)/)||[])[1]),PLC=PLACE_[FAR]||{},SOUTH=FAR==='south',FORE=FAR==='forest',INCAVE=FAR==='cave',DARK=!!PLC.dark,LAMP3=PLC.lamp||[1.16,.95,.66,0,0,0],RUN=PARK||TOWN;   /* RUN: the clock goes round by itself there, at the game's own speed, so the bus can come on the hour */
/* PARKVILLE GROWS (24 Dec 2026): a street of three more blocks, and one more after that, when enough people in your world have bought one (w3bus.js counts them; ?rows= on the test page) */
const ROWS=PARK?Math.max(0,Math.min(2,(()=>{try{const r=/[?&]ingame=/.test(location.search)&&parent!==window&&parent.PARKBUS;return r?r.rows():+(location.search.match(/[?&]rows=(\d)/)||[])[1];}catch(e){return 0;}})()|0)):0;
const B=16,GX=PARK?91:PLC.size?PLC.size[0]:LAND?40:TOWN?50:28,GY=PLC.size?PLC.size[1]:TOWN?10:12,GZ=PARK?62+27*ROWS+(ROWS?6:0):PLC.size?PLC.size[2]:LAND?34:TOWN?78:26,MX=GX*B,MY=GY*B,MZ=GZ*B,BW=MX,BH=MZ+MY,SEA=FAR==='mine'?0:10;   /* the mine: no water, so its ladder holes can go all the way down */
const PZ=TOWN?66:0;let OUTW=null,OUTF=null;   /* what lies round the town, for ever: blocks, and how far its water is from land (town.js) */
const W=new Uint16Array(GX*GY*GZ),OBJ=new Int32Array(GX*GY*GZ);
const ci=(x,y,z)=>x+GX*(z+GZ*y),inG=(x,y,z)=>x>=0&&y>=0&&z>=0&&x<GX&&y<GY&&z<GZ;
const hs=(x,y,z)=>{let n=Math.imul(x|0,374761393)+Math.imul(y|0,668265263)+Math.imul(z|0,1274126177)|0;n=Math.imul(n^(n>>>13),1274126177);return((n^(n>>>16))>>>0)/4294967296;};
const at=(x,y,z)=>inG(x,y,z)?W[ci(x,y,z)]:0;
/* WS: what you see of the world. The same as W, but in a house it is only that house, cut open (inside.js). COV: paint, wallpaper and rugs, by cell: left, right, back, front, top */
let WS=W,ROOM=null;const COV=new Map();

/* ---------- colours ---------- */
const F_EM=1,F_GL=2,F_VAR=4,F_CO=8;   /* glows warm, window glass, speckled ground, glows in its own colour (gems) */
const PAL=[[0,0,0,0]],P=(h,f=0)=>{PAL.push([h>>16,h>>8&255,h&255,f]);return PAL.length-1;};
const GRASS=P(0x6fbf4a,F_VAR);P(0x62b043);P(0x82d058);const GRASSD=P(0x4f9a3a),GRASSK=P(0x3c8636),GRASSL=P(0x9ade66);
const DIRT=P(0x9a6a3e),DIRT2=P(0x86582f),DIRT3=P(0xa9784a);
const SAND=P(0xf0d79a,F_VAR);P(0xe7ca86);P(0xf8e6b6);const SANDS=P(0xd9b874),SANDS2=P(0xc9a561);
const PATH=P(0xd3b78c,F_VAR);P(0xc6a87a);P(0xdfc7a0);const PATHD=P(0xa98c62);
const ST=P(0xb9b3a8),ST2=P(0xcfc9be),STM=P(0x8d877e),ST3=P(0xa7a196);
const RK=P(0x9aa0a8),RK2=P(0x80868f),RK3=P(0xb6bcc4),CAVE=P(0x15132a);
const CB=P(0xa9a59c),CB2=P(0x8f8b83),CB3=P(0xc4c0b6),CBD=P(0x6d6a64);
const PL=P(0xc98a4b),PL2=P(0xb97a3f),PLD=P(0x8f5a2c),PLL=P(0xdba05e);
const LG=P(0x8a5a33),LG2=P(0x9c6a3c),LGD=P(0x6e4526),LGL=P(0xb07c48);
const WB=P(0xf1eee6),WB2=P(0xe3dfd6),WBD=P(0xb3b0c0),WBL=P(0xffffff);
const BB=P(0x6fb2c8),BB2=P(0x60a2ba),BBD=P(0x437c97),BBL=P(0x92cbdd);
const PLA=P(0xf2e6cf),PLA2=P(0xe6d6b8),PLAD=P(0xcdb994);
const TIM=P(0x6b4429),TIM2=P(0x7f5333),TIMD=P(0x51321e);
const TH=[P(0xe6bc5c),P(0xd3a548),P(0xb5873a),P(0xf4d684)],TL=[P(0xe2663c),P(0xcc5330),P(0xa53f24),P(0xf08a5c)],SL=[P(0x6f86a6),P(0x5e7595),P(0x435876),P(0x90a6c4)];
const FR=P(0xf4ead2),FRD=P(0xd6cab0),GL=P(0x7fc4e8,F_GL),GLH=P(0xc9ecfb,F_GL),CUR=P(0xf3dfb2,F_GL);
const DR=P(0x7a4a2a),DR2=P(0x8f5a33),KNOB=P(0xf2c94c),SHU=P(0x3f937c),SHUD=P(0x2e6f5f),SHUL=P(0x56ad95);
const IRON=P(0x4a4a58),IRON2=P(0x33333f),LAMP=P(0xffd778,F_EM);
const FIRE1=P(0xffe88a,F_EM),FIRE2=P(0xffa63a,F_EM),FIRE3=P(0xf0602a,F_EM),ASH=P(0x3a3640);
const FO=[P(0x3f9a45),P(0x54b455),P(0x2f7d3c)],BERRY=P(0xe2504a);
const TF=[P(0x3d9450),P(0x58b862),P(0x2a7340),P(0x86d47a)];
const PF=[P(0x49a84a),P(0x6cc85a),P(0x35863d)],TRK=P(0xa9794a),TRK2=P(0x8e6238),COCO=P(0x6a4526);
const FLW=P(0xfdfdf5),FLY=P(0xffd94a),FLY2=P(0xf2a52e),FLP=P(0xf58fb5),FLR=P(0xe2504a),FLB=P(0x7aa7f0);
const SHELL=P(0xfbe6dc),STAR=P(0xf08a4b),PEB=P(0xbfa780);
const TC=P(0xc8683f),TCD=P(0xa24e2c),BAM=P(0xd9c36a),BAMD=P(0xb09a48);

/* ---------- painted textures (22 Dec 2026, Nano Banana 3: "is there a way we can generate some stuff ... to make the quality or textures a bit better") ----------
   tex.png holds them, 64 x 64 art pixels each, eight to a row (made by mafia2-art/textures/make_tex.py). A tiny cube that says [colour, 8] wears the texture that
   belongs to its colour, read off by where the cube is in the world, so boards and stones run on from one block to the next. */
const TXN=['grass','sand','path','dirt','plank','log','white','dark','stone','cobble','mossy','floor','thatch','tiles','slate','drift','redbrick','bamboo','rock','minerock','gravel','road','paving','brickpath','sandstone','minebrick','snow','moss','plaster','hedge','shell','soil','blue','sage','pink','tar','nightbrick','charcoal','green','plum'];
const TX=new Uint8Array(256),TX2=new Uint8Array(256);let TD=null,PAL2=null;const FB=TOWN?14:15;   /* FB: the mark of the furniture's box of colours. The town has its own box 15 */
   /* PAL2: the colours of a painted building (town.js). A cube says [colour, 15] to use them */
const tx=(c,n)=>{TX[c]=TXN.indexOf(n)+1;return[c,8];};
/* where in TD the colour of this cube's face is (-1 = plain colour). f: 0 top, 1 and 2 front and back, 3 and 4 the sides. n 1 to 4: a roof, the texture runs down the slope */
function texAt(c,n,f,x,y,z){const own=n===FB;if(TOWN&&!own&&(n===15||n===13||n===5||n===7))return -1;const l=own?TX2[c]:TX[c];if(!l||!TD||!(n&8))return -1;const s=own?0:n&7;let u,v;if(s>=1&&s<=4){u=s===1||s===4?x:z;v=2*(s===1?z:s===4?-1-z:s===3?x:-1-x)+(f?1:0);}else if(!f){u=x;v=z;}else{u=f<3?x:z;v=191-y;}return((l-1)<<12|(v&63)<<6|(u&63))<<2;}
const X_GRASS=tx(GRASS,'grass'),X_SAND=tx(SAND,'sand'),X_PATH=tx(PATH,'path'),X_DIRT=tx(DIRT,'dirt'),X_RK=tx(RK,'rock'),X_ST=tx(ST,'stone'),X_CB=tx(CB,'cobble'),X_LG=tx(LG,'log'),X_DARK=tx(TIM,'dark'),X_FLOOR=tx(PLL,'floor'),X_PLA=tx(PLA,'plaster');
tx(PL,'plank');tx(WB,'white');tx(BB,'blue');tx(TH[0],'thatch');tx(TL[0],'tiles');tx(SL[0],'slate');

/* ---------- block models: a function says what colour each tiny cube is (0 = air) ---------- */
const M=[null];
/* hundreds of shapes, so each is only worked out the first time somebody needs it: need(id) */
function model(gen,opt={}){M.push({c:null,n:null,gen,...opt});return M.length-1;}
function need(id){const m=M[id];if(!m||m.c)return id;const c=new Uint8Array(4096),n=new Uint8Array(4096);for(let y=0;y<16;y++)for(let z=0;z<16;z++)for(let x=0;x<16;x++){const v=m.gen(x,y,z);if(!v)continue;const i=y<<8|z<<4|x;if(typeof v==='number')c[i]=v;else{c[i]=v[0];n[i]=v[1];}}m.c=c;m.n=n;return id;}
/* a shape worked out from a block's neighbours: made once, kept, and still the same block underneath (base) */
const DER=new Map(),SHAPER={};
function derive(key,base,gen,opt){let id=DER.get(key);if(id)return id;const b=M[base],o={...b,...opt};delete o.c;delete o.n;delete o.gen;id=model(gen,o);M[id].base=b.base||base;KIND[id]=KIND[base];ITEM_OF[id]=ITEM_OF[base];KEY[id]=KEY[base];DER.set(key,id);return id;}
const baseOf=id=>M[id].base||id;
const rotY=(g,r)=>r===0?g:r===1?(x,y,z)=>g(15-z,y,x):r===2?(x,y,z)=>g(15-x,y,15-z):(x,y,z)=>g(z,y,15-x);   /* the same thing facing another way */

/* board walls: rows of boards four high, a dark seam under each, joins that never line up, nails by the joins, a knot now and then */
const siding=(p,v,knots)=>(x,y)=>{const r=y>>2,k=y&3,j=(hs(r,v,1)*12|0)+2,b=hs(r,v,2)>.5?p[0]:p[1];
  if(k===3)return p[2];if(x===j)return p[2];if(k===1&&(x===j-2||x===j+2))return p[2];
  if(knots&&hs(r,v,3)>.66){const kx=(hs(r,v,4)*9|0)+3;if(Math.abs(kx-j)>3){if(k===1&&(x===kx||x===kx+1))return p[2];if(k===2&&x===kx)return p[3];}}
  if(k===2&&hs(x>>2,r,v+7)>.5)return p[3];return b;};
const sidingT=(p,v)=>(x,z)=>{const r=z>>2,k=z&3,j=(hs(r,v,5)*12|0)+2;return k===3||x===j?p[2]:(r&1)?p[3]:p[0];};
const logF=v=>(x,y)=>{const r=y>>2,k=y&3;if(k===1&&hs(x>>1,r,v)>.8)return LGD;if(k===2&&hs(x>>2,r,v+3)>.62)return LG2;return[LGD,LG,LGL,LG2][k];};
const logT=()=>(x,z)=>[LGD,LG,LGL,LG2][z&3];
const brick=v=>(a,b)=>{const row=b>>2,k=b&3,o=(row&1)*4,bx=(a+o)>>3;if(k===3||(a+o)%8===7)return STM;const h=hs(bx,row,5+v);
  if(h>.9&&k===1&&(a+o)%8>1&&(a+o)%8<5)return STM;if(k===2&&h>.35&&h<.7)return ST2;if(k===0&&h<.5)return ST3;return h>.7?ST2:h<.25?ST3:ST;};
const cobble=v=>(a,b)=>{const row=Math.floor(b/5),o=(row&1)*3,cx=Math.floor((a+o)/6),lx=(a+o)%6,ly=b%5;if(ly===4||lx===5)return CBD;if((lx===0||lx===4)&&(ly===0||ly===3))return CBD;
  const h=hs(cx,row,11+v);if(ly===3&&lx>0&&lx<4)return CB3;if(ly===0)return CB2;return h>.6?CB3:h<.3?CB2:CB;};
const gable=()=>X_DARK;
const dirt=()=>X_DIRT;

/* the kinds of wall. Windows and doors look at the wall next to them and are cut into the same stuff */
const WALLS=[];
function wallMat(n,mat,front,top,nv,fr,dr){const w={n,mat,fr,dr,ids:[],tex:null},m=WALLS.length;
  for(let v=0;v<nv;v++){const f=front(v),t=top(v),g=(x,y,z)=>y===15?t(x,z):(x===0||x===15)&&z>0&&z<15?f(z,y):f(x,y);if(!v)w.tex=g;w.ids.push(model(g,{mat,wall:m,full:1}));}WALLS.push(w);return w;}
const PLK=[PL,PL2,PLD,PLL],WHT=[WB,WB2,WBD,WBL],BLU=[BB,BB2,BBD,BBL];
/* a wall that is one texture all over */
const all=p=>()=>()=>p;
wallMat('Plank','wood',all([PL,8]),all([PL,8]),4,[FR,FRD],[DR,DR2]);
wallMat('Log','wood',all(X_LG),all(X_LG),3,[FR,FRD],[DR,DR2]);
wallMat('Stone','stone',all(X_ST),all(X_ST),4,[TIM2,TIMD],[DR,DR2]);
wallMat('Cobble','stone',all(X_CB),all(X_CB),3,[TIM2,TIMD],[DR,DR2]);
wallMat('White boards','wood',all([WB,8]),all([WB,8]),4,[WBL,WBD],[SHU,SHUL]);
wallMat('Blue boards','wood',all([BB,8]),all([BB,8]),4,[WBL,WBD],[FR,FRD]);
wallMat('Dark boards','wood',all(X_DARK),all(X_DARK),2,[FR,FRD],[DR,DR2]);   /* the same boards a roof's gable end is made of */
/* plaster with a timber frame: the beams go wherever the wall ends (16 shapes, picked from what is beside, under and over it) */
const gPlaster=m=>(x,y,z)=>{if((x===0||x===15)&&z>0&&z<15)x=z;const pl=(m&1)&&x<3,pr=(m&2)&&x>12,bt=(m&8)&&y>12,bb=(m&4)&&y<3;
  if(bt||bb)return y===13||y===2?TIMD:hs(x>>1,y,3)>.75?TIM2:TIM;if(pl||pr)return x===2||x===13?TIMD:hs(x,y>>1,4)>.75?TIM2:TIM;
  if(((m&8)&&y===12)||((m&1)&&x===3))return PLAD;return X_PLA;};
const KIND=new Uint8Array(16384),ID={};
const PLASTER=[];{const m=WALLS.length;for(let k=0;k<16;k++){const id=model(gPlaster(k),{mat:'stone',wall:m,full:1});KIND[id]=11;PLASTER.push(id);}WALLS.push({n:'Plaster',mat:'stone',fr:[TIM2,TIMD],dr:[DR,DR2],ids:[PLASTER[15]],tex:gPlaster(0)});}
const NW=WALLS.length;

/* a window: frame, four panes set back a step, curtains, a sill. The cottage kind has shutters and a box of flowers */
const gWin=(T,fr,st)=>(x,y,z)=>{
  if(st&&((x>=1&&x<=2)||(x>=13&&x<=14))&&y>=4&&y<=13)return z===15?(y===13||y===4?SHUD:(y&1)?SHU:SHUL):T(x,y,z);
  if(st&&y>=1&&y<=3&&x>=3&&x<=12&&z>=14){if(y===3)return z===15?[FLR,FO[1],FLY,FO[0],FLP,FO[1],FLR,FO[0],FLW,FLP][x-3]:FO[2];return x===3||x===12||y===1?TIMD:TIM;}
  const fra=x>=3&&x<=12&&y>=4&&y<=13,gl=x>=4&&x<=11&&y>=5&&y<=12,mu=gl&&(x===7||x===8||y===8||y===9);
  if(gl&&!mu){if(z>=14)return 0;if(z===13){if(y===12||((x===4||x===11)&&y>=9)||((x===5||x===10)&&y>=11))return CUR;return(x-y===-3||x-y===-2)?GLH:GL;}return T(x,y,z);}
  if(mu){if(z===15)return 0;return z===14?fr[0]:T(x,y,z);}
  if(fra)return z===15?fr[0]:z===14?fr[1]:T(x,y,z);
  if(!st&&z===15&&y===3&&x>=2&&x<=13)return fr[0];if(!st&&z===15&&y===2&&x>=3&&x<=12)return fr[1];
  return T(x,y,z);};
/* a door, two blocks tall, you walk through it: frame, a stone step, boards with braces, hinges, a knob, a little window up top */
const gDoor=(T,fr,dr,top)=>(x,y,z)=>{if(x<2||x>13||(top&&y>13))return z>=14?(z===15?fr[0]:fr[1]):T(x,y,z);
  if(!top&&y<2&&z>=13)return y===1?(z===15?ST2:ST):STM;if(z===15||z<13)return 0;
  if(top&&x>=5&&x<=10&&y>=4&&y<=10){if(x===5||x===10||y===4||y===10)return dr[0];return z===14?0:(y>=9?CUR:x-y===-1?GLH:GL);}
  if(!top&&(x===10||x===11)&&(y===13||y===14))return KNOB;if(!top&&(x===10||x===11)&&y===12)return IRON2;
  if((x===2||x===3)&&(top?y===11||y===12:y===4||y===5))return IRON;if(top?y===1||y===2:y===7||y===8)return dr[0];
  return x%3===2?dr[0]:dr[1];};
/* a round window, and a wide shop window */
const gRound=(T,fr)=>(x,y,z)=>{const d=Math.hypot(x-7.5,y-8.5);if(d>5.6)return T(x,y,z);if(d>4.1)return z===15?fr[0]:z===14?fr[1]:T(x,y,z);if(x===7||x===8||y===8||y===9)return z===15?0:z===14?fr[0]:T(x,y,z);if(z>=14)return 0;return z===13?((x-y===-3||x-y===-2)?GLH:GL):T(x,y,z);};
const gBig=(T,fr)=>(x,y,z)=>{if(x<1||x>14||y<2||y>14)return T(x,y,z);if(x===1||x===14||y===2||y===14)return z===15?fr[0]:z===14?fr[1]:T(x,y,z);if(x===7||x===8)return z===15?0:z===14?fr[0]:T(x,y,z);if(z>=14)return 0;if(z===13)return y>=12?CUR:(x+20-y)%7<2&&y>4?GLH:GL;return T(x,y,z);};
/* every window and door is the same from inside and outside, and comes in two: in a wall that runs left to right (0), or front to back (1) */
const both=g=>(x,y,z)=>g(x,y,z>7?z:15-z),turnZ=g=>(x,y,z)=>g(z,y,x);
const WIN=[0,1,2,3].map(()=>[[],[]]),WKIND=[12,15,16,17],DOORB=[[],[]],DOORT=[[],[]];
function openings(m){const w=WALLS[m],GS=[gWin(w.tex,w.fr,0),gWin(w.tex,w.fr,1),gRound(w.tex,w.fr),gBig(w.tex,w.fr)].map(both),db=both(gDoor(w.tex,w.fr,w.dr,0)),dt=both(gDoor(w.tex,w.fr,w.dr,1));
  for(const ax of[0,1]){const T=ax?turnZ:g=>g,L=(y,r)=>ax?{light:[19,y,8,r],light2:[-4,y,8,r]}:{light:[8,y,19,r]};
    GS.forEach((g,st)=>{const id=model(T(g),{mat:'glass',...L(8,50),full:1,ax,wm:m,op:{m,ax,st}});KIND[id]=WKIND[st];WIN[st][ax][m]=id;});
    let id=model(T(db),{mat:'wood',pass:1,ax,op:{m,ax,d:1,top:0}});KIND[id]=13;DOORB[ax][m]=id;id=model(T(dt),{mat:'wood',pass:1,ax,op:{m,ax,d:1,top:1},...L(6,34)});KIND[id]=14;DOORT[ax][m]=id;}}
WALLS.forEach((w,m)=>openings(m));

/* roofs: courses four deep, a shadow under each. Thatch is ragged reeds, tiles and slates are scales that sit half a tile over */
const roofTex=(m,kind)=>TX[m[0]]?()=>[m[0],8]:(a,b)=>{const row=a>>2,k=a&3;
  if(!kind){if(k===3)return hs(b,row,4)>.25?m[2]:m[1];if(k===2&&hs(b,row,5)>.7)return m[2];const s=hs(b,row>>1,6);return s>.8?m[3]:s<.22?m[1]:m[0];}
  const o=(row&1)*2,lx=(b+o)&3;if(k===3)return m[2];if(lx===3&&k>=1)return m[2];if(k===2)return hs((b+o)>>2,row,7)>.45?m[3]:m[0];return hs((b+o)>>2,row,8)>.7?m[1]:m[0];};
const gSlope=(t,r)=>(x,y,z)=>{const h=r===0?15-z:r===1?x:r===2?z:15-x;if(y>h)return 0;if((r&1)&&y<h-3)return gable(x,y);if(!(r&1)&&y<h-3&&(x===0||x===15))return gable(z,y);const q=t(r===0?z:r===1?15-x:r===2?15-z:x,(r&1)?z:x),n=[1,2,4,3][r];return typeof q==='number'?[q,n]:[q[0],8|n];};
const gPeak=(t,m,r)=>(x,y,z)=>{const u=r?z:x,h=Math.min(u,15-u);if(y>h)return 0;if(!r&&y<h-3)return gable(x,y);if(r&&y<h-3&&(x===0||x===15))return gable(z,y);if(h>=6&&y>=h-1)return[m[3],r?(z<8?4:1):(x<8?2:3)];const q=t(r?(z<8?z:15-z):(x<8?15-x:x),r?x:z),n=r?(z<8?4:1):(x<8?2:3);return typeof q==='number'?[q,n]:[q[0],8|n];};
const gRoofFull=t=>(x,y,z)=>y===15?t(z,x):t(15-y,x);
const RSETS=[];
function roofSet(m,kind,mat){const t=roofTex(m,kind),ids=[],S={m,t,i:RSETS.length};RSETS.push(S);for(let r=0;r<4;r++)ids.push(model(gSlope(t,r),{mat,roof:r}));for(let r=0;r<2;r++)ids.push(model(gPeak(t,m,r),{mat,roof:4+r}));ids.push(model(gRoofFull(t),{mat,roof:6,full:1}));ids.forEach((id,r)=>{KIND[id]=30;M[id].fam='r';M[id].rr=r;M[id].rs=S;});return ids;}
ID.thatch=roofSet(TH,0,'leaf');ID.tile=roofSet(TL,1,'stone');ID.slate=roofSet(SL,1,'stone');

/* natural ground rounds its own outer corners: 16 shapes of each (which of its 4 corners are cut), picked from its neighbours */
const TERR=[null];
function terr(k,gen,mat){const a=[];for(let m=0;m<16;m++){const id=model((x,y,z)=>{const R=6,p=x<8?R-.5-x:x-(15.5-R),q=z<8?R-.5-z:z-(15.5-R),bit=(x<8?0:1)+(z<8?0:2);if((m>>bit&1)&&p>0&&q>0&&p*p+q*q>R*R)return 0;return gen(x,y,z);},{mat,full:1});KIND[id]=k;a.push(id);}TERR[k]=a;return a[0];}
const gGrass=(x,y,z)=>{if(y===15)return X_GRASS;const f=12-(hs(x+z,2,0)*3|0);return y>=f?(y===f?GRASSK:GRASSD):dirt(x,y,z);};
const gSand=(x,y,z)=>y===15?X_SAND:y>=13?SANDS:hs((x+z)>>1,y>>1,4)>.7?SANDS2:SANDS;
const gRock=()=>X_RK;
const gPathG=(x,y,z)=>y===15?X_PATH:y===14?PATHD:dirt(x,y,z);
const gCave=(x,y,z)=>{const inA=y<13-((x-7.5)*(x-7.5))/3.4&&x>2&&x<13;if(inA&&z>5)return 0;if(inA)return CAVE;return gRock(x,y,z);};
ID.grass=terr(1,gGrass,'earth');ID.sand=terr(2,gSand,'earth');ID.rock=terr(3,gRock,'stone');ID.path=terr(4,gPathG,'earth');ID.cave=model(gCave,{mat:'stone',full:1});KIND[ID.cave]=9;

/* fences join up by themselves: a post, and pickets on rails towards every fence or wall beside it (16 shapes) */
const PKT=[0,1,2,0,1,2,0,0,0,0,1,2,0,1,2,0];
const gFence=m=>(x,y,z)=>{if(!m)m=3;if(x>=7&&x<=8&&z>=7&&z<=8)return y<13?(y===12||x===7?FR:FRD):0;
  if((x<7&&(m&1))||(x>8&&(m&2))){if(z===8&&PKT[x]&&y<12)return y===11&&PKT[x]===2?0:PKT[x]===1?FR:FRD;if(z===7&&(y===4||y===5||y===9))return FRD;}
  if((z<7&&(m&4))||(z>8&&(m&8))){if(x===8&&PKT[z]&&y<12)return y===11&&PKT[z]===2?0:FR;if(x===7&&(y===4||y===5||y===9))return FRD;}return 0;};
const FENCE=[];for(let m=0;m<16;m++){const id=model(gFence(m),{mat:'wood'});KIND[id]=10;FENCE.push(id);}

/* outdoor things */
const gDeck=(x,y,z)=>y>=12?(y===15?X_FLOOR:PLD):((x===1||x===2||x===13||x===14)&&z>=11&&z<=13?(y%5===4?LGD:x&1?LGD:LG):0);
const gStairs=r=>(x,y,z)=>{const u=r===0?15-z:r===1?x:r===2?z:15-x,h=4*(u>>2)+3;return y>h?0:y===h?PLL:y===h-1?PL:PLD;};
const gLantern=(x,y,z)=>{const c=x>=7&&x<=8&&z>=7&&z<=8;if(y<2)return x>=6&&x<=9&&z>=6&&z<=9?IRON2:0;if(y<9)return c?IRON:0;const bx=x>=5&&x<=10&&z>=5&&z<=10;
  if(y<=13)return bx?((x===5||x===10)&&(z===5||z===10)?IRON2:LAMP):0;if(y===14)return bx?IRON2:0;return x>=6&&x<=9&&z>=6&&z<=9?IRON:0;};
const gTorch=(x,y,z)=>{const c=x>=7&&x<=8&&z>=7&&z<=8;if(y<10)return c?(y%4===3?BAMD:BAM):0;if(y<12)return x>=6&&x<=9&&z>=6&&z<=9?(y===11?TIM2:TIM):0;
  const fy=y-12,rr=[2.2,2,1.2,.6][fy],dx=x-7.5,dz=z-7.5;if(dx*dx+dz*dz>rr*rr)return 0;return fy<2?(Math.abs(dx)<1&&Math.abs(dz)<1?FIRE1:FIRE2):FIRE3;};
const gFire=(x,y,z)=>{const dx=x-7.5,dz=z-7.5,d=Math.sqrt(dx*dx+dz*dz);
  if(y<3&&d>4.6&&d<7.3){const q=(Math.atan2(dz,dx)+Math.PI)/(Math.PI*2)*8+.5,m=q%1;if(m<.13||m>.87)return 0;return y===2?[RK3,6]:[(q|0)&1?RK:RK2,6];}
  if(y<1)return d<4.6?ASH:0;if(y<=3&&((Math.abs(dx)<1.2&&Math.abs(dz)<4.4)||(Math.abs(dz)<1.2&&Math.abs(dx)<4.4)))return y===3?LGL:(x+z)&1?LG:LGD;
  const fy=y-3;if(fy<0||fy>9)return 0;const fr=3.5*(1-fy/10)*(.8+hs(x,y,z)*.4);if(d>fr)return 0;return d<fr*.45?FIRE1:d<fr*.8?FIRE2:FIRE3;};
const brk0=()=>X_ST;
const gChim=(x,y,z)=>{const lip=y>=12,a=lip?2:3,b=lip?13:12;if(x<a||x>b||z<a||z>b)return 0;if(y===15)return x>=5&&x<=10&&z>=5&&z<=10?CAVE:ST2;if(y===12)return STM;return brk0(x+z+1,y);};
const gCrate=(x,y,z)=>{if(x<2||x>13||z<2||z>13||y>11)return 0;const e=v=>v===2||v===13,ed=(e(x)?1:0)+(e(z)?1:0)+(y===0||y===11?1:0);return ed>=2?PLD:y===11?(z%4===1?PLD:PLL):(x+y)%8===0||x-y===1?PLD:PL2;};
const gBarrel=(x,y,z)=>{if(y>13)return 0;const dx=x-7.5,dz=z-7.5,rr=y>2&&y<11?6.6:5.8,d=dx*dx+dz*dz;if(d>rr*rr)return 0;if(y===13)return d>24?PLD:((x+z)&3)===0?PL2:PLL;
  if(y===2||y===3||y===10||y===11)return[IRON,6];return[(x&3)===3?PLD:(x&3)===1?PL:PL2,6];};
const gBench=(x,y,z)=>{if(x<1||x>14)return 0;const leg=x===2||x===3||x===12||x===13;if(y<5)return leg&&z>=6&&z<=10?(z===10?LG:LGD):0;
  if(y<=6)return z>=5&&z<=11?(y===6?(z%2?PLL:PL):PLD):0;if(y<=11)return z>=5&&z<=6&&(leg||y===8||y===9||y===11)?(y===11?PLL:PL2):0;return 0;};
const gPot=(x,y,z)=>{const dx=x-7.5,dz=z-7.5,d=dx*dx+dz*dz;if(y<6){const r=3.2+y*.3;return d<=r*r?[y===5?TC:y===4?TCD:TC,6]:0;}
  if(d/22+((y-9.5)*(y-9.5))/16+hs(x,y,z)*.25>1)return 0;return hs(x,y,z+3)>.88?[FLR,6]:[hs(x>>1,y,z>>1)>.55?FO[1]:FO[0],6];};
/* nature */
const gBush=s=>(x,y,z)=>{const d=((x-7.5)/7.6)**2+((y-5)/6.6)**2+((z-7.5)/7.6)**2+hs(x>>1,y>>1,(z>>1)+s)*.28;if(d>1)return 0;const k=hs(x>>1,y+s,z>>1);return[hs(x,y,z+s)>.965?BERRY:k>.62?FO[1]:k<.25?FO[2]:FO[0],6];};
const gBoulder=s=>(x,y,z)=>{const d=((x-7.5)/(7-s))**2+((y-2.5)/(7.2-s*2))**2+((z-8)/(6.4-s*.6))**2+hs(x>>2,y>>2,(z>>2)+s)*.2;if(d>1)return 0;const k=hs(x>>2,y>>1,(z>>2)+s);return[k>.66?RK3:k<.3?RK2:RK,6];};
const gFlowers=v=>(x,y,z)=>{const cx=x>>2,cz=z>>2,h=hs(cx,cz,40+v);if(h<.36)return 0;const px=(cx<<2)+1+(hs(cx,cz,41+v)*2|0),pz=(cz<<2)+1+(hs(cx,cz,42+v)*2|0),ht=3+(hs(cx,cz,43+v)*5|0);
  if(x===px&&z===pz&&y<ht)return FO[y&1?0:2];const dd=Math.abs(x-px)+Math.abs(z-pz),col=[[FLR,FLY,FLP],[FLW,FLW,FLY],[FLB,FLP,FLW]][v][(h*30|0)%3];
  if(y===ht)return dd===1?col:dd===0?FLY2:0;if(y===ht+1&&dd===0)return col;return 0;};
const gTall=(x,y,z)=>{if(hs(x,z,50)<.55)return 0;const ht=2+(hs(x,z,51)*8|0);if(y>=ht)return 0;return y===ht-1?GRASSL:y>ht-4?FO[1]:GRASSD;};

ID.deck=model(gDeck,{mat:'wood'});ID.stairs=[0,1,2,3].map(r=>model(gStairs(r),{mat:'wood'}));
ID.lantern=model(gLantern,{mat:'metal',light:[8,11,8,62]});ID.torch=model(gTorch,{mat:'wood',light:[8,13,8,58],fire:[8,15,8,1]});ID.fire=model(gFire,{mat:'stone',light:[8,7,8,80],fire:[8,11,8,3]});
ID.chim=model(gChim,{mat:'stone',smoke:1});ID.crate=model(gCrate,{mat:'wood'});ID.barrel=model(gBarrel,{mat:'wood'});ID.bench=[0,1,2,3].map(r=>model(rotY(gBench,r),{mat:'wood'}));ID.pot=model(gPot,{mat:'stone'});
ID.bush=[0,1,2].map(s=>model(gBush(s*7),{mat:'leaf'}));ID.boulder=[0,1,2].map(s=>model(gBoulder(s),{mat:'stone'}));
ID.flowers=[0,1,2].map(v=>model(gFlowers(v),{mat:'leaf',pass:1}));ID.tall=model(gTall,{mat:'leaf',pass:1});

/* big things are one shape worked out across several blocks, then cut into block models */
function bigModel(w,h,d,fill,mat,extra){const V=new Uint16Array(w*h*d),put=(x,y,z,c)=>{x=Math.round(x);y=Math.round(y);z=Math.round(z);if(x>=0&&y>=0&&z>=0&&x<w&&y<h&&z<d)V[x+w*(z+d*y)]=typeof c==='number'?c:c[0]|c[1]<<8;};fill(put,V);
  return bigCut(w,h,d,V,mat,extra);}
function bigCut(w,h,d,V,mat,extra){
  const cells=[],nx=w>>4,nz=d>>4;for(let cy=0;cy<h>>4;cy++)for(let cz=0;cz<nz;cz++)for(let cx=0;cx<nx;cx++){const g=(x,y,z)=>V[cx*16+x+w*(cz*16+z+d*(cy*16+y))];let any=0;for(let i=0;i<4096&&!any;i++)any=g(i&15,i>>8,i>>4&15);if(any)cells.push([cx-(nx>>1),cy,cz-(nz>>1),model((x,y,z)=>{const v=g(x,y,z);return v>255?[v&255,v>>8]:v;},{mat,...(extra?extra(cx,cy,cz):0)})]);}
  return{cells,V,w,h,d};}
const PALM=bigModel(48,80,48,put=>{const TOP=54,tx=y=>24+5*Math.sin(y/TOP*1.25);
  for(let y=0;y<TOP;y++)for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++)if(a*a+b*b<=(y<4?6.5:4.6))put(tx(y)+a,y,24+b,y%4===3?TRK2:TRK);
  const X0=tx(TOP);for(let i=0;i<9;i++){const an=i/9*Math.PI*2+.3,dx=Math.cos(an),dz=Math.sin(an),len=19+hs(i,1,1)*5;
    for(let t=0;t<=1;t+=.012){const px=X0+dx*t*len,pz=24+dz*t*len,py=TOP+6*Math.sin(t*2.7)-13*t*t,wd=1+2.6*Math.sin(Math.min(1,t*1.5)*Math.PI*.62);
      for(let k=-wd;k<=wd;k+=.5){const c=Math.abs(k)<.6?PF[2]:t>.72?PF[1]:PF[0];put(px-dz*k,py-Math.abs(k)*.45,pz+dx*k,c);put(px-dz*k,py-1-Math.abs(k)*.45,pz+dx*k,PF[2]);}}}
  for(const[a,b]of[[2,2],[-2,1],[0,-2]])for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(let k=-1;k<=1;k++)if(i*i+j*j+k*k<=2)put(X0+a+i,TOP-3+j,24+b+k,COCO);},'leaf');
/* a round leafy tree: a trunk with roots, a crown of five clumps, lighter up and to the left, a few red apples */
const leafy=(C,FR_,TK)=>bigModel(48,64,48,put=>{for(let y=0;y<30;y++){const r=y<3?4.2-y*.5:2.7;for(let a=-4;a<=4;a++)for(let b=-4;b<=4;b++)if(a*a+b*b<=r*r)put(24+a,y,24+b,(a+b+(y>>2))%3===0?TK[1]:TK[0]);}
  const BL=[[24,42,24,14],[15,37,22,9.5],[33,38,25,9.5],[24,50,21,9],[21,36,31,8.5],[29,45,30,8]];
  for(let y=24;y<64;y++)for(let z=4;z<44;z++)for(let x=4;x<44;x++){let best=9,bi=0;for(let i=0;i<BL.length;i++){const b=BL[i],d=Math.hypot(x-b[0],(y-b[1])*1.12,z-b[2])/b[3];if(d<best){best=d;bi=i;}}
    const n=hs(x>>1,y>>1,z>>1);if(best+n*.26>1.08)continue;const b=BL[bi],t=(y-b[1])/b[3]+(n-.5)*.9-(x-b[0])/b[3]*.3;put(x,y,z,best>.8&&hs(x,y,z)>.985?FR_:t>.5?C[3]:t>.08?C[1]:t>-.45?C[0]:C[2]);}},'leaf');
const TREE=leafy(TF,BERRY,[TRK,TRK2]);

/* ---------- which shape a self-shaping block takes where it stands ---------- */
const isTerr=id=>{if(!id)return false;const k=KIND[id];return(k>=1&&k<=9)||!!M[id].full;};   /* any solid block beside it keeps the ground's corner square */
const wallOf=id=>id?M[id].wall:undefined;
const N_SIDE=[[-1,0,0],[1,0,0],[0,0,-1],[0,0,1]],N_ALL=N_SIDE.concat([[0,-1,0],[0,1,0]]);
function wallNear(x,y,z,sides){for(const[dx,,dz]of N_SIDE){const w=wallOf(at(x+dx,y,z+dz));if(w!==undefined)return w;}
  /* windows in a row: the middle ones follow the window beside them */
  if(!sides)for(const[dx,,dz]of N_SIDE){const id=at(x+dx,y,z+dz),w=id?M[id].wm:undefined;if(w!==undefined&&wallOf(at(x+2*dx,y,z+2*dz))===w)return w;}
  for(const[dx,dy,dz]of sides?N_SIDE:N_ALL){const w=wallOf(at(x+dx,y+dy,z+dz));if(w!==undefined)return w;}return -1;}
/* which way the wall runs here: 0 left to right, 1 front to back. If it cannot tell, it stays as it was */
function wallAx(x,y,z,cur){const w=(dx,dz)=>{const id=at(x+dx,y,z+dz);return id&&(M[id].wall!==undefined||M[id].ax!==undefined)?1:0;},X=w(-1,0)+w(1,0),Z=w(0,-1)+w(0,1);return X>Z?0:Z>X?1:cur||0;}
const JOIN={10:FENCE};
function shapeId(k,x,y,z,cur){
  if(k>=1&&k<=8){const N=(dx,dz)=>LAND&&!inG(x+dx,0,z+dz)||isTerr(at(x+dx,y,z+dz)),l=N(-1,0),r=N(1,0),b=N(0,-1),f=N(0,1);return TERR[k][(!l&&!b?1:0)|(!r&&!b?2:0)|(!l&&!f?4:0)|(!r&&!f?8:0)];}
  if(JOIN[k]){const C=(dx,dz)=>{const id=at(x+dx,y,z+dz);return id&&(JOIN[KIND[id]]||M[id].wall!==undefined)?1:0;};return JOIN[k][C(-1,0)|C(1,0)<<1|C(0,-1)<<2|C(0,1)<<3];}
  if(k===11){const S=(dx,dy)=>KIND[at(x+dx,y+dy,z)]===11?0:1;return PLASTER[S(-1,0)|S(1,0)<<1|S(0,-1)<<2|S(0,1)<<3];}
  const st=WKIND.indexOf(k);if(st>=0){const w=wallNear(x,y,z),ax=w<0?M[cur].ax:wallAx(x,y,z,M[cur].ax),id=w<0?cur:WIN[st][ax][w];if(st!==3)return id;const q=wideOf(x,y,z,ax),wl=WALLS[M[id].wm];return q?derive('W'+id+'|'+q,id,ax?turnZ(both(gWide(wl.tex,wl.fr,q))):both(gWide(wl.tex,wl.fr,q)),{wide:q,op:{...M[id].op,q}}):id;}
  if(k===13||k===14){const w=wallNear(x,y,z,1);return w<0?cur:(k===13?DOORB:DOORT)[wallAx(x,y,z,M[cur].ax)][w];}
  return cur;}
/* what the block built as b looks like standing here */
let dress=null;   /* paint, wallpaper, rugs, open doors: inside.js */
function shapeOf(b,x,y,z,bare){const k=KIND[b];let n=b;if(k){const f=SHAPER[k];n=f?f(x,y,z,b):shapeId(k,x,y,z,b);}
  if(dress)n=dress(n,x,y,z);return M[n].full&&!M[n].roof&&!bare?roofCut(n,x,y,z):n;}
function reshape(x,y,z){if(!inG(x,y,z))return false;const i=ci(x,y,z),id=W[i];if(!id)return false;const n=shapeOf(baseOf(id),x,y,z);if(n===id)return false;W[i]=need(n);return true;}
function reshapeAll(){for(let k=0;k<3;k++){let c=0;for(let y=0;y<GY;y++)for(let z=0;z<GZ;z++)for(let x=0;x<GX;x++)if(reshape(x,y,z))c++;if(!c)break;}}
/* roofs and stairs turn themselves to fit: a roof carries on the roof beside it, climbs from the one a step down, or leans on the wall it touches */
const BACK=[[0,-1],[-1,0],[0,1],[1,0]];   /* which side is the back of a thing built facing 0, 1, 2, 3 */
function autoRot(it,x,y,z){if(!it.auto)return -1;
  if(it.auto==='back'){const T=(d)=>{const id=at(x+d[0],y,z+d[1]);return id?M[id]:null;},my=ITEMS.indexOf(it);
    if(it.face)for(let r=0;r<4;r++){const id=at(x-BACK[r][0],y,z-BACK[r][1]);if(id&&KIND[id]===it.face)return r;}
    for(let r=0;r<4;r++)for(const s of[1,3]){const d=BACK[(r+s)&3],id=at(x+d[0],y,z+d[1]);if(id&&ITEM_OF[id]===my&&M[id].rot===r)return r;}
    /* in a house: the walls you can see come first, and a tall thing does not turn its back on you just to stand at a wall that is cut away */
    const N=ROOM&&nearDirs(),nr=r=>N[[2,0,3,1][r]],od=N?[0,1,3,2].filter(r=>!nr(r)).concat(it.bigs&&it.big.h>16?[]:[0,1,3,2].filter(nr)):[0,1,3,2];
    for(const r of od){const m=T(BACK[r]);if(m&&(m.wall!==undefined||m.wm!==undefined||m.full))return r;}return -1;}
  if(it.auto==='kerb'){const rd=[ID.Road].concat(IT('Road line').ids);for(let r=0;r<4;r++){const id=at(x-HD[r][0],y,z-HD[r][1]);if(id&&rd.includes(baseOf(id))&&famAt(x+HD[(r+1)&3][0],y,z+HD[(r+1)&3][1],'k')===null)return r;}return rowTurn('k',x,y,z);}
  return slopeRot(it,x,y,z);}   /* smart.js */

/* ---------- the things you can build with, in six drawers ---------- */
const CATS=['walls','openings','roofs','outside','nature','ground','mine','sea'];
const ITEMS=[];
const item=(n,cat,o)=>{ITEMS.push({n,cat,ids:[0],...o});};
WALLS.forEach((w,m)=>{if(m<NW-1)item(w.n,0,{vars:w.ids,mat:w.mat});});item('Plaster and timber',0,{ids:[PLASTER[15]],all:PLASTER,mat:'stone'});
['Window','Cottage window','Round window','Shop window'].forEach((n,st)=>item(n,1,{ids:[WIN[st][0][0],WIN[st][1][0]],all:()=>WIN[st].flat(),win:1,mat:'glass'}));
item('Door',1,{ids:[DOORB[0][0],DOORB[1][0]],all:()=>DOORB.flat().concat(DOORT.flat()),door:1,mat:'wood'});
item('Thatch',2,{ids:ID.thatch,auto:'roof',mat:'leaf'});item('Tiles',2,{ids:ID.tile,auto:'roof',mat:'stone'});item('Slate',2,{ids:ID.slate,auto:'roof',mat:'stone'});item('Chimney',2,{ids:[ID.chim],mat:'stone'});
item('Deck',3,{ids:[ID.deck],mat:'wood'});item('Stairs',3,{ids:ID.stairs,auto:'stairs',mat:'wood'});item('Fence',3,{ids:[FENCE[3]],all:FENCE,mat:'wood'});
item('Lantern',3,{ids:[ID.lantern],mat:'metal'});item('Torch',3,{ids:[ID.torch],mat:'wood'});item('Campfire',3,{ids:[ID.fire],mat:'stone'});
item('Crate',3,{ids:[ID.crate],mat:'wood'});item('Barrel',3,{ids:[ID.barrel],mat:'wood'});item('Bench',3,{ids:ID.bench,mat:'wood'});item('Flower pot',3,{ids:[ID.pot],mat:'stone'});
item('Palm',4,{big:PALM,step:3,mat:'leaf'});item('Tree',4,{big:TREE,step:3,mat:'leaf'});item('Bush',4,{vars:ID.bush,mat:'leaf'});item('Flowers',4,{vars:ID.flowers,mat:'leaf'});
item('Tall grass',4,{ids:[ID.tall],mat:'leaf'});item('Boulder',4,{vars:ID.boulder,mat:'stone'});
item('Grass',5,{ids:[ID.grass],all:TERR[1],mat:'earth'});item('Sand',5,{ids:[ID.sand],all:TERR[2],mat:'earth'});item('Rock',5,{ids:[ID.rock],all:TERR[3],mat:'stone'});item('Path',5,{ids:[ID.path],all:TERR[4],mat:'earth'});
/* from a block back to the thing in the drawer it came from (run again by more.js once its things are in) */
const ITEM_OF=new Int16Array(16384).fill(-1);
const indexItems=()=>ITEMS.forEach((it,i)=>{for(let a of[it.ids,it.vars,typeof it.all==='function'?it.all():it.all])if(a)for(const id of a)if(id)ITEM_OF[id]=i;for(const g of it.bigs||[it.big])if(g)for(const c of g.cells)ITEM_OF[c[3]]=i;});
const IT=n=>ITEMS.find(it=>it.n===n);
