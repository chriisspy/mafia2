/* MAFIA 2 island builder test. Part 3 of 3: changing the world, the island you start with, you, the camera, your fingers, sound, the buttons.
   Chris, 22 Dec 2026: "i want the island builder to feel absolutely immersive and the camera to move when building smoothly.
   i want the interaction to feel creative and impressive." */

/* ---------- changing the world ---------- */
const undo=[],redo=[];
const freeAt=i=>!W[i]||!!M[W[i]].soft;
for(const id of ID.flowers)M[id].soft=1;M[ID.tall].soft=1;   /* flowers and long grass give way to whatever you build on them */
function setCell(i,id,ob,op){if(op)op.push([i,W[i],OBJ[i],COV.get(i)]);W[i]=need(id);OBJ[i]=ob||0;if(COV.has(i)&&!paintable(id))COV.delete(i);}
function cellRect(i,R){const x=i%GX,z=((i/GX)|0)%GZ,y=(i/(GX*GZ))|0,sx=x*16,sy=z*16-(y+1)*16+MY;R[0]=Math.min(R[0],sx);R[1]=Math.min(R[1],sy);R[2]=Math.max(R[2],sx+16);R[3]=Math.max(R[3],sy+32);}
/* the blocks that changed and what is close to them are drawn again at once; the long shadows a moment later */
function refresh(cells,quiet){if(!cells.length)return;cells=cells.slice();const R=[1e9,1e9,-1e9,-1e9];let shore=false;
  /* everything beside a block that changed looks round again, and if that changes it, so does everything beside it */
  for(let k=0;k<cells.length&&k<4000;k++){const i=cells[k],x=i%GX,z=((i/GX)|0)%GZ,y=(i/(GX*GZ))|0;if(y===0)shore=true;for(let dy=-1;dy<=1;dy++)for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++)if(reshape(x+dx,y+dy,z+dz))cells.push(ci(x+dx,y+dy,z+dz));}
  if(ROOM){shore=false;roomFix();}else if(quiet)shore=false;if(shore)landField();if(G3){findLights();V3.touch(shore);if(!quiet)saveSoon();return;}for(const i of cells)cellRect(i,R);gRect(R[0],R[1],R[2],R[3]);findLights();shadeRect(R[0]-56,R[1]-56,R[2]+56,R[3]+56,Ucur,lit);relight();V3.touch();saveSoon();}
let objN=1;
function pickId(it,x,y,z,r){return shapeOf(it.vars?it.vars[(hs(x,y*7+3,z)*it.vars.length)|0]:it.ids[r%it.ids.length],x,y,z);}
const doorIds=(x,y,z,r)=>{const w=Math.max(0,wallNear(x,y,z,1)),ax=wallAx(x,y,z,r&1);return[DOORB[ax][w],DOORT[ax][w]];};
/* in a house: only where you can see, and nothing solid up where the ceiling was */
const roomOk=(it,x,y,z)=>!ROOM||(inRoomCell(x,y,z)&&y>ROOM.f&&(ROOM.plan.has(cc(x,z))?y<ROOM.f+3||!it.vars&&!(it.ids[0]&&M[it.ids[0]].full):true));
function canPlace(it,x,y,z,r){if(!inG(x,y,z)||!freeAt(ci(x,y,z))||!roomOk(it,x,y,z))return false;if(it.bigs)return it.bigs[(r|0)&3].cells.every(c=>inG(x+c[0],y+c[1],z+c[2])&&freeAt(ci(x+c[0],y+c[1],z+c[2]))&&roomOk(it,x+c[0],y+c[1],z+c[2]));return!it.door||(inG(x,y+1,z)&&freeAt(ci(x,y+1,z)));}
function place(it,x,y,z,r,op){const out=[];if(!canPlace(it,x,y,z,r))return null;
  if(it.big){const o=objN++;for(const[dx,dy,dz,id]of(it.bigs?it.bigs[(r|0)&3]:it.big).cells){if(!inG(x+dx,y+dy,z+dz))continue;const i=ci(x+dx,y+dy,z+dz);if(freeAt(i)){setCell(i,id,o,op);out.push(i);}}}
  else if(it.door){const o=objN++,[a,b]=doorIds(x,y,z,r);setCell(ci(x,y,z),a,o,op);setCell(ci(x,y+1,z),b,o,op);out.push(ci(x,y,z),ci(x,y+1,z));}
  else{const i=ci(x,y,z);setCell(i,pickId(it,x,y,z,r),0,op);out.push(i);}
  if(COV.size&&op)for(const i of out)inherit(i);return out;}
function breakAt(i,op){const out=[];if(!W[i])return out;const o=OBJ[i];if(o){for(let k=0;k<W.length;k++)if(OBJ[k]===o){setCell(k,0,0,op);out.push(k);}}else{setCell(i,0,0,op);out.push(i);}return out;}

/* ---------- the island you start with ---------- */
function build(){const S=(x,y,z,id)=>{if(inG(x,y,z))W[ci(x,y,z)]=need(id);},put=(n,x,y,z,r)=>place(IT(n),x,y,z,r||0),V=(n,x,y,z)=>S(x,y,z,pickId(IT(n),x,y,z,0));
  for(let z=0;z<GZ;z++)for(let x=0;x<GX;x++){const d=Math.hypot((x-13.5)/10.6,(z-12.2)/9)+(hs(x,z,11)-.5)*.12;if(d<.66)S(x,0,z,ID.grass);else if(d<1)S(x,0,z,ID.sand);}
  /* a rock hill with grass on top and a cave mouth */
  for(const[x,z,h]of[[6,6,1],[7,6,1],[5,7,1],[6,7,2],[7,7,3],[8,7,1],[5,8,2],[6,8,3],[7,8,3],[8,8,2],[5,9,1],[6,9,2],[7,9,2],[8,9,1]])for(let y=1;y<=h;y++)S(x,y,z,y===h&&h>1?ID.grass:ID.rock);
  S(7,1,9,ID.cave);
  /* the cabin: log corners, board walls, cottage windows, a thatched roof with dark gable ends, a stone chimney */
  const x0=13,x1=17,z0=8,z1=12;
  for(let y=1;y<=3;y++)for(let x=x0;x<=x1;x++)for(let z=z0;z<=z1;z++)if(x===x0||x===x1||z===z0||z===z1)V((x===x0||x===x1)&&(z===z0||z===z1)?'Log':'Plank',x,y,z);
  S(14,2,z1,WIN[1][0][0]);S(16,2,z1,WIN[1][0][0]);S(15,1,z1,0);S(15,2,z1,0);put('Door',15,1,z1);
  for(let z=z0;z<=z1;z++){S(12,3,z,ID.thatch[1]);S(18,3,z,ID.thatch[3]);S(13,4,z,ID.thatch[1]);S(17,4,z,ID.thatch[3]);S(14,5,z,ID.thatch[1]);S(16,5,z,ID.thatch[3]);S(15,6,z,ID.thatch[4]);
    for(const[x,y]of[[14,4],[15,4],[16,4],[15,5]])V('Dark boards',x,y,z);}
  for(let y=1;y<=4;y++)V('Stone',17,y,9);S(17,5,9,ID.chim);S(17,6,9,ID.chim);
  /* the front garden, the path, the jetty */
  for(const x of[13,14,16,17])V('Flowers',x,1,13);for(const x of[12,13,14,16,17,18])S(x,1,14,FENCE[0]);S(12,1,13,FENCE[0]);S(18,1,13,FENCE[0]);
  for(let z=13;z<=19;z++)S(15,0,z,ID.path);S(14,0,19,ID.path);S(16,0,19,ID.path);
  for(let z=21;z<=24;z++)S(15,0,z,ID.deck);S(14,0,24,ID.deck);S(16,0,24,ID.deck);S(16,1,24,ID.lantern);S(14,1,24,ID.barrel);S(14,1,20,ID.torch);S(16,1,20,ID.torch);
  /* a fire with a bench, and bits and pieces */
  S(10,1,16,ID.fire);S(10,1,14,ID.bench[0]);S(8,1,15,ID.crate);S(18,1,12,ID.barrel);S(19,1,12,ID.crate);S(16,1,17,ID.lantern);S(12,1,12,ID.pot);
  put('Palm',22,1,8);put('Palm',4,1,14);put('Palm',21,1,18);put('Palm',8,1,20);put('Tree',10,1,10);put('Tree',20,1,11);
  for(const[x,z]of[[11,12],[19,14],[9,18],[13,17]])V('Bush',x,1,z);for(const[x,z]of[[23,14],[6,17],[12,21],[3,10],[18,21]])V('Boulder',x,1,z);
  for(const[x,z]of[[9,12],[10,13],[19,16],[12,18],[8,11],[20,13]])S(x,1,z,ID.tall);for(const[x,z]of[[12,16],[18,16],[9,13],[11,18]])V('Flowers',x,1,z);
  reshapeAll();}

/* what you build is kept on this phone: by name, so it still opens after new blocks are added */
const SAVE='m2_island_v2',QS=new URLSearchParams(location.search);   /* ?fresh=1 = the first island again, ?test=1 = the first island and nothing is saved */
let saveT=0,mode='play';
function saveNow(){clearTimeout(saveT);saveT=0;if(QS.get('test')||LAND||QS.get('town'))return;const cells=[];for(let i=0;i<W.length;i++)if(W[i])cells.push([i,KEY[W[i]],OBJ[i]]);try{localStorage.setItem(SAVE,JSON.stringify({v:2,objN,cells,cov:[...COV].map(([i,c])=>[i,...c.map(s=>s?SK[s].n:0)])}));}catch(e){unsaved();}}
function saveSoon(){if(!saveT)saveT=setTimeout(saveNow,900);}
addEventListener('pagehide',()=>{if(saveT)saveNow();});
function load(){try{if(QS.get('fresh')||QS.get('test')||LAND||QS.get('town'))return false;const s=JSON.parse(localStorage.getItem(SAVE)||'null');if(!s||!s.cells||!s.cells.length)return false;for(const[i,k,o]of s.cells){const id=BYKEY.get(k);if(id&&i<W.length){W[i]=need(id);OBJ[i]=o||0;}}objN=Math.max(1,s.objN|0,...s.cells.map(c=>c[2]|0))+1;
  for(const[i,...c]of s.cov||[]){const v=c.map(n=>n?SKN.get(n)|0:0);if(v.some(Boolean))COV.set(i,v);}reshapeAll();return true;}catch(e){return false;}}

/* ---------- the screen ---------- */
const view=document.getElementById('view'),cv=document.getElementById('c'),cx=cv.getContext('2d'),pc=document.getElementById('pc'),pcx=pc.getContext('2d');
/* the everyday zoom. Chris, 24 Dec 2026, after playing on his phone: "zoom out the default camera view in the town by 1. And 2 in the deep seas". So out of doors it is the everyday size, at sea one step further off
   (on foot on an island the everyday size again: "im concerned you made things a little too zoomed out"); the caves stay one step closer, as he asked on 22 Dec.
   1 Jan 2027: "zoom out interior default camera by 1 level": the rooms of a building are the everyday size too now. Later that day: "zoom in the town and south camera by one": those two one step closer */
const ROOMY=/^(tavern|casino|smithy|oriel|shack|cabin|hutdown|hutup|evildown|evilup)$/.test(FAR),ZB=!TOWN||PARK?0:PLC.sea&&FAR==='seaship'?-1:PLC.in&&!ROOMY||!FAR||FAR==='south'?1:0;let ZOOM0=ZB+HOME.z;
/* how far out and in it may go: one step out from the everyday size, three in. Building may go one step further out */
const zLo=()=>ROOM?Math.max(1,SC0-2):Math.max(2,SC0-1+(mode==='build'?0:ZB)),zHi=()=>SC0+ZB+3;
let dpr=1,vw=200,vh=300,SC=3,SC0=3,zoom=ZOOM0,offX=0,offY=0,pim=null;
const dock=document.querySelector('.dock');
const gcv=document.getElementById('g');
function size(){dpr=window.devicePixelRatio||1;view.style.bottom=(mode==='build'?dock.offsetHeight:0)+'px';const HW=window.HOSTW||view.clientWidth,HH=window.HOSTH||view.clientHeight,pw=HW*dpr,ph=(window.HOSTH||innerHeight)*dpr;   /* inside the real game: the game says how big */let s=Math.max(2,Math.round(Math.min(pw/257,ph/280)));if(pw>ph)s=Math.max(2,Math.round(ph/300));SC0=s;SC=Math.max(zLo(),Math.min(zHi(),SC0+zoom));zoom=SC-SC0;
  vw=pw/SC;vh=HH*dpr/SC;VW=Math.ceil(vw)+1;VH=Math.ceil(vh)+1;if(!G3){VW=Math.min(BW,VW);VH=Math.min(BH,VH);}cv.width=VW;cv.height=VH;cv.style.width=VW*SC/dpr+'px';cv.style.height=VH*SC/dpr+'px';gcv.style.width=cv.style.width;gcv.style.height=cv.style.height;cx.imageSmoothingEnabled=false;
  offX=!G3&&BW<vw?Math.round((pw-BW*SC)/2)/dpr:0;offY=!G3&&BH<vh?Math.round((vh-BH)*SC/2)/dpr:0;fb=cx.createImageData(VW,VH);FD=fb.data;pc.style.width=pc.width*SC/dpr+'px';pc.style.height=pc.height*SC/dpr+'px';}
addEventListener('resize',size);

/* ---------- you (one of the game's own people) ---------- */
const SPR_ME={};let sprReady=false;
/* me.png: the four pictures and eight steps of each, made by mafia2-art/parkville/make_me.py */
/* lamplight on a person: a little less strong than on the ground */
const LM_=PLC.lamp?PLC.lamp.slice(0,3).map(v=>v+(1-v)*.4):[1.12,.95,.7];
const me={x:15*16+8,y:16,z:15*16+8,dir:'front',hx:0,hz:1,walk:0,dx:0,dz:0,step:0,off:false,cv:pc,cx:pcx,im:null,spr:null,k:''};BODY.push(me);
function meLoad(){sheet('me',(S,w,h)=>{Object.assign(SPR_ME,S);pc.width=w+(w&1);pc.height=h+1;me.im=pim=pcx.createImageData(pc.width,pc.height);me.spr=SPR_ME;sprReady=true;size();});}
/* which of your four pictures shows, from where the camera is */
function facing(p){p=p||me;const v=yaw.c*p.hx+yaw.s*p.hz,w=-yaw.s*p.hx+yaw.c*p.hz;return Math.abs(v)>Math.abs(w)+.02?(v<0?'left':'right'):(w<0?'back':'front');}
/* SMALL PONDS (Chris, 23 Dec 2026: "make it so you can walk in the small ponds but not the big ponds"): in one you stand at WADE, a little under the water. Which ones are small: fish.js, pondAt */
const WADE=6;let pondAt=()=>0,noWade=false;
function groundAt(x,z,py){x|=0;z|=0;let y=Math.min(MY-1,py+8);if(solidW(x,y,z)){while(y<MY-1&&solidW(x,y+1,z))y++;return y+1;}while(y>=0&&!solidW(x,y,z))y--;return y+1>SEA||noWade||!pondAt(x,z)?y+1:WADE;}
/* big water: both feet stay on the bank, you never stand out over it. If you are over it already you can still walk away */
const FEET_=[[0,0],[-5,0],[5,0],[0,3],[0,-4]],overBig=(x,z)=>{let n=0;for(const[a,b]of FEET_){const g=groundAt(x+a,z+b,me.y);if(g<=SEA&&g!==WADE)n++;}return n;},bankOk=(x,z)=>{if(PLC.in||ROOM||TRIP||HERE==='temple')return true;const n=overBig(x,z);return!n||n<=overBig(me.x,me.z);};
/* a bush or a tree is not a staircase: you never walk up onto leaves */
const CLIMBNO=/bush|tree|pine|palm|hedge|fern|flower/i,leafAt=(x,y,z)=>{const m=M[W[ci((x|0)>>4,(y-1)>>4,(z|0)>>4)]];return m&&m.mat==='leaf'&&(TOWN||CLIMBNO.test(m.n));};
/* (up to the level of the lawn, 16, it is only a bank: those soft little slopes round the ponds held you, 23 Dec 2026) */
/* nor is a rock or a trunk (Chris, 23 Dec 2026): out of doors you only step up onto something flat, a porch, a stair, a stage */
const lumpy=(x,y,z,nx,nz)=>{const m=M[W[ci((x|0)>>4,(y-1)>>4,(z|0)>>4)]];if(!m)return false;if(!m.tw&&typeof m.n==='string'&&m.n&&/rock|boulder|bench|chair|stool|sofa|crate|barrel|bin|letterbox|fence|hedge/i.test(m.n))return true;if(typeof nameIn==='function'&&/bench|chair|stool|sofa|crate|barrel|\bbin|letterbox|gnome|flower pot/i.test(nameIn(ci((x|0)>>4,(y-1)>>4,(z|0)>>4))))return true;if(!m.tw&&typeof m.n==='string'&&m.n)return false;if(PLC.in)return false;let a=nx-me.x,b=nz-me.z;const l=Math.hypot(a,b);if(l<.01)return false;a/=l;b/=l;
  /* flat a little further on */
  let k=0;for(const[f,t]of[[2,0],[5,0],[5,5],[5,-5],[8,0]])if(Math.abs(groundAt(x+a*f-b*t,z+b*f+a*t,y)-y)>1)k++;if(k<2)return false;
  /* or a stair: level all the way along, seen from the front or from the side */
  for(const ax of[0,1]){const s=Math.sign(ax?a:b);if(!s||Math.abs(ax?a:b)<.3)continue;let bad=0;for(const f of[1,4,7]){const h=t=>ax?groundAt(x+s*f,z+t,y+f):groundAt(x+t,z+s*f,y+f),c=h(0);let w=0;for(const t of[-5,5])if(Math.abs(h(t)-c)>0)w++;if(w>1||w&&f<2||c-y>f+7)bad++;}if(!bad)return false;}
  return true;};
/* WHAT IS A FLOOR (Chris, 23 Dec 2026: "im sick of finding these little bugs"). Half a lamp post's foot or a rock could be climbed from one side and held you on the other. Now, out of doors, a thing higher
   than 2 is either a floor (a big flat piece you can walk about on: the stage, a porch, a jetty, stairs) or it is solid from every side. Worked out once for each piece, when somebody first comes to it */
const FLO={m:new Map(),box:[],up:[]},easyUp=(x,z)=>{for(const u of FLO.up)if(Math.hypot(x-u[0],z-u[1])<u[2])return true;return false;},floorAt=(x,z)=>{const S=2,W_=MX/S|0,i0=x/S|0,j0=z/S|0,k0=j0*W_+i0;for(const b of FLO.box)if(x>=b[0]&&x<=b[2]&&z>=b[1]&&z<=b[3])return false;const was=FLO.m.get(k0);if(was!==undefined)return was;
  const H=k=>{const X=k%W_*S+1,Z=(k/W_|0)*S+1,y=groundAt(X,Z,24);return y>(PLC.sea?19:17)/* (the lawn of the cay lies at 18: it is not part of the thing standing on it) */&&y<=32&&!leafAt(X,y,Z)&&!solidW(X,y+10,Z)&&!solidW(X,y+18,Z)?y:0;},Y=new Map([[k0,H(k0)]]),q=[k0],Q_=new Set(q);let flat=0,n=0;if(!Y.get(k0)){/* its rim: the middle of this little square is just off it, the spot itself is on it. Every second porch and the stage held you there (23 Dec 2026) */const g=groundAt(x,z,24);let ok=false;for(const r of[-W_,W_,-1,1])if(!ok&&g&&H(k0+r)===g)ok=floorAt((k0+r)%W_*S+1,((k0+r)/W_|0)*S+1);FLO.m.set(k0,ok);return ok;}
  for(;n<q.length&&n<900;n++){const k=q[n],y=Y.get(k);let same=0;for(const r of[1,-1,W_,-W_]){const e=k+r;if(!Y.has(e))Y.set(e,H(e));const v=Y.get(e);if(v===y)same++;if(v&&Math.abs(v-y)<=5&&!Q_.has(e)){Q_.add(e);q.push(e);};}if(same>2)flat++;}
  const ok=n>=250&&flat/n>.6;for(const k of q)FLO.m.set(k,ok);return ok;};
const footBox=(x,z)=>{for(const b of FLO.box)if(x>=b[0]&&x<=b[2]&&z>=b[1]&&z<=b[3])return true;return false;};   /* the wheel's foot has a gap in it that caught you: the whole of it is solid */
function tryMove(nx,nz){if(FLO.box.length&&footBox(nx,nz)&&!footBox(me.x,me.z))return false;let g=0,gx=0,gz=0;for(const[a,b]of[[0,0],[-4,0],[4,0],[0,-2]]){const q=groundAt(nx+a,nz+b,me.y);if(q>g){g=q;gx=nx+a;gz=nz+b;}}
  if(g>me.y&&((g&15)>3||g-me.y>3)&&inG(gx>>4,0,gz>>4)&&leafAt(gx,g,gz))return false;
  /* Parkville is a town too: no hopping onto its fences and signs. Only on your own lot, where you build, you climb what you like */
  if((TOWN?!PLC.in:PARK&&!ROOM&&!(LOT&&inLot(LOT,gx>>4,gz>>4,2)))&&g>me.y&&g>18&&g<=32&&!TRIP&&inG(gx>>4,0,gz>>4)){if(!floorAt(gx,gz))return false;}else if(TOWN&&g>me.y&&g>18&&!TRIP&&inG(gx>>4,0,gz>>4)&&(g-me.y>1||g>18&&groundAt(nx+(nx-me.x)*5,nz+(nz-me.z)*5,g)-me.y>3)&&!(me.y===WADE&&g<17)&&lumpy(gx,g,gz,nx,nz))return false;
  if(g<=SEA&&g!==WADE||g-(me.y===WADE?SEA:me.y)>8&&!(g-me.y<=11&&easyUp(gx,gz))||me.y-g>16||(!TRIP&&doorAt(nx|0,nz|0)&&!doorAt(me.x|0,me.z|0)))return false;for(const h of[10,18,26])for(let a=-3;a<4;a++)if(solidW((nx+a)|0,g+h,nz|0))return false;if(VEH.length&&vehSolid(nx,nz,g))return false;if(!bankOk(nx,nz))return false;me.x=nx;me.z=nz;me.y=g;return true;}
/* drawn on a little layer of its own, so it can glide between pixels while the camera does; still hidden pixel by pixel behind whatever is nearer */
function drawPeople(t,rx,ry){const L=BODY.filter(p=>{let s=p.spr&&!p.off&&!(ROOM&&p!==me&&!p.in);if(s&&p!==me&&G3){const q=proj(p.x,p.y,p.z);s=q[0]>rx-30&&q[0]<rx+VW+30&&q[1]>ry-10&&q[1]<ry+VH+50;}p.cv.style.visibility=s?'':'hidden';return s;}).sort((a,b)=>toView(a.x,a.z)[1]-toView(b.x,b.z)[1]);L.forEach((p,i)=>{if(L.length>1&&p.zi!==i)p.cv.style.zIndex=p.zi=i;drawBody(p,t,rx,ry);});}
function drawBody(p,t,rx,ry){const fc=facing(p),fr=p.fr&&p.spr[p.fr]?p.fr:p.walk?'walk_'+fc+'_'+(Math.floor(t/(p===BODY[0]?68:85))%8):fc,s=p.spr[fr]||p.spr[fc],PW=p.cv.width,PH=p.cv.height,P=proj(p.x,p.y,p.z),bob=0,VN=ROOM?[]:VEH.filter(v=>Math.hypot(v.x-p.x,v.z-p.z)<(v.car?70:110)),vk=VN.map(v=>v.x.toFixed(1)+v.z.toFixed(1)+v.a.toFixed(3)+v.m).join(),me=p,sunk=p.y===WADE?Math.round((SEA-WADE)*tilt.b):0,key=[fr,p.x.toFixed(1),p.y,p.z.toFixed(1),yaw.p,tilt.p,tilt.s,V3.ver,Ucur.T.toFixed(3),vk].join();
  if(sunk&&G3&&!blk())wadeFx(p,p.x,p.z);
  if(key!==p.k){p.k=key;const D=p.im.data,U=Ucur,ix=(PW-s.w)>>1,iy=PH-s.h-bob,so=(a,b)=>occl(me.x+a,me.y+b,me.z,U.L[0],U.L[1],U.L[2],200)||VN.length&&vehHides(VN,me.x+a,me.y+b,me.z,U.L[0],U.L[1],U.L[2])?1:0,sh=U.kd>.12&&so(-4,8)+so(4,8)+so(0,22)>1,tn=sh?U.tone[0].map((v,i)=>v+(U.tone[2][i]-v)*(me.desk||me.soft?.8:.32)):U.tone[2],wl=U.kd<.9?Math.max(me.desk?.72:me.ride===2?.55:0,lightAt(me.x,me.y+10,me.z+1,1,1,0)):0,tx_=-yaw.s*tilt.k,tz=yaw.c*tilt.k,bx=Math.round(P[0]),by=Math.round(P[1]);D.fill(0);
    /* a pixel of you is hidden if any cube stands between it and the camera: then only a faint checker of it shows */
    for(let j=0;j<s.h;j++)for(let i=0;i<s.w;i++){const q=(j*s.w+i)<<2;if(s.d[q+3]<128)continue;const px=ix+i,py=iy+j;if(py<0)continue;const o=(py*PW+px)<<2,h=(s.h-1-j)/tilt.b+.6,r_=(px-(PW>>1))/tilt.s;
      const X_=me.x+yaw.c*r_+tx_*2.5,Y_=me.y+h+2.5,Z_=me.z+yaw.s*r_+tz*2.5;if(rayHit(X_,Y_,Z_,tx_,1,tz)===2||VN.length&&vehHides(VN,X_,Y_,Z_,tx_,1,tz)){if(!me.desk&&!me.ride&&(bx+px+by+py)&1){D[o]=24;D[o+1]=28;D[o+2]=72;D[o+3]=214;}continue;}
      const r=s.d[q],g=s.d[q+1],b=s.d[q+2];let nr=r*U.night[0],ng=g*U.night[1],nb=b*U.night[2];if(wl>0){nr+=(r*LM_[0]-nr)*wl;ng+=(g*LM_[1]-ng)*wl;nb+=(b*LM_[2]-nb)*wl;}
      D[o]=nr+(r*tn[0]-nr)*U.kd;D[o+1]=ng+(g*tn[1]-ng)*U.kd;D[o+2]=nb+(b*tn[2]-nb)*U.kd;D[o+3]=s.h-1-j<sunk?90:255;if(s.d[q+3]===253){/* a dot that is never dark */D[o]=r;D[o+1]=g;D[o+2]=b;}}
    p.cx.putImageData(p.im,0,0);}
  /* standing in front of where the block goes: you turn see-through so the yellow square shows */
  let o=1;if(mode==='build'&&ghost){const G=proj(ghost.x*16+8,ghost.y*16+8,ghost.z*16+8);if(Math.abs(G[0]-P[0])<24&&G[1]>P[1]-50&&G[1]<P[1]+16)o=.4;}if(o!==p.o)p.cv.style.opacity=p.o=o;const st=PW*SC/dpr;if(p.st!==st){p.st=st;p.cv.style.width=st+'px';p.cv.style.height=PH*SC/dpr+'px';}
  p.cv.style.transform=`translate3d(${offX+Math.round((P[0]-(PW>>1)-rx)*SC)/dpr}px,${offY+Math.round((P[1]-PH-ry)*SC)/dpr}px,0)`;}
function drawPlayer(t,rx,ry){if(!sprReady)return;const s=SPR_ME[me.dir],PW=pc.width,PH=pc.height,D=pim.data;D.fill(0);
  const bob=me.walk&&Math.floor(t/140)%2?1:0,mx=Math.round(me.x),x0=mx-(PW>>1),yb=Math.round(me.z-me.y)+MY-1,y0=yb-PH+1,ix=(PW-s.w)>>1,iy=PH-s.h-bob;
  const U=Ucur,sh=U.kd>.12&&occl(me.x,me.y+2,me.z,U.L[0],U.L[1],U.L[2],200),tn=U.tone[sh?0:2],wl=U.kd<.9?lightAt(me.x,me.y+10,me.z+1,1,1,0):0,ky=Math.round(me.z)+Math.round(me.y);
  for(let j=0;j<3;j++)for(let i=-6;i<=5;i++){if((j===0||j===2)&&(i<-4||i>3))continue;const bx=mx+i,by=yb-1+j;if(bx<0||by<0||bx>=BW||by>=BH)continue;const p=by*BW+bx;if(gF[p]!==0||Math.abs(gY[p]+1-Math.round(me.y))>1)continue;const fx=bx-camX,fy=by-camY;if(fx<0||fy<0||fx>=VW||fy>=VH)continue;const o=(fy*VW+fx)<<2;FD[o]*=.72;FD[o+1]*=.7;FD[o+2]*=.84;}
  for(let j=0;j<s.h;j++)for(let i=0;i<s.w;i++){const q=(j*s.w+i)<<2;if(s.d[q+3]<128)continue;const px=ix+i,py=iy+j;if(py<0)continue;const bx=x0+px,by=y0+py,o=(py*PW+px)<<2,hgt=s.h-1-j;
    if(bx>=0&&by>=0&&bx<BW&&by<BH){const p=by*BW+bx;if(ky+hgt+3<gY[p]+gZ[p]){if((bx+by)&1){D[o]=24;D[o+1]=28;D[o+2]=72;D[o+3]=214;}continue;}}
    const r=s.d[q],g=s.d[q+1],b=s.d[q+2];let nr=r*U.night[0],ng=g*U.night[1],nb=b*U.night[2];if(wl>0){nr+=(r*LM_[0]-nr)*wl;ng+=(g*LM_[1]-ng)*wl;nb+=(b*LM_[2]-nb)*wl;}
    D[o]=nr+(r*tn[0]-nr)*U.kd;D[o+1]=ng+(g*tn[1]-ng)*U.kd;D[o+2]=nb+(b*tn[2]-nb)*U.kd;D[o+3]=255;}
  pcx.putImageData(pim,0,0);
  pc.style.transform=`translate3d(${offX+Math.round((me.x-(PW>>1)-rx)*SC)/dpr}px,${offY+Math.round((me.z-me.y+MY-PH-ry)*SC)/dpr}px,0)`;}

/* ---------- the camera ----------
   It never jumps. It trails you on a soft spring and looks a little ahead of where you walk. When you build it lets go of you and
   glides so the spot you are working on sits in the calm middle of the screen. Two fingers drag it, a pinch or the wheel zooms in whole steps.
   A block landing gives it the smallest thump. It moves by screen pixels, not art pixels, so the slide is smooth and the grid stays even. */
const cam={x:{p:0,v:0},y:{p:0,v:0},mode:'follow',ax:0,ay:0,lx:0,ly:0,kick:{p:0,v:0},zs:1,rx:0,ry:0};
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
function spring(s,target,om,dt){const d=s.p-target,a=(s.v+om*d)*dt,e=Math.exp(-om*dt);s.p=target+(d+a)*e;s.v=(s.v-om*a)*e;}
function camHome(){const v=proj(me.x,me.cy??me.y,me.z);if(ROOM){const b=roomBounds(),fit=(a,c,n,p)=>c-a<=n*1.12?(a+c-n)/2:clamp(p,a-8,c+8-n);return[fit(b[0],b[1],vw,v[0]-vw/2),fit(b[2],b[3],vh*.96,v[1]-vh*.5)];}return[v[0]+cam.lx-vw/2,v[1]-12+cam.ly-vh*.45];}
function camSnap(){const E=G3?camEdge():[0,Math.max(0,BW-VW),0,Math.max(0,BH-VH)],h=camHome();cam.x.p=clamp(h[0],E[0],E[1]);cam.y.p=clamp(h[1],E[2],E[3]);cam.x.v=cam.y.v=0;}
const turned=()=>G3;
/* how far the camera may go: the edges of the island's square of sea, as it lies from here (turned, the corners stick out further) */
function camEdge(){if(PLC.sea&&!ROOM)return[-1e6,1e6,-1e6,1e6];const E=camEdge0(),mx=vw*(FREE?.45:.12),my=vh*(FREE?.45:.22);   /* the sea goes on past the square, so the camera may look a bit further */
  if(ROOM){const b=roomBounds(),q=(a,c,n)=>{const k=n*.3;return c-a<n?[(a+c-n)/2-k,(a+c-n)/2+k]:[a-k,c-n+k];};return[...q(b[0],b[1],VW),...q(b[2],b[3],VH)];}return[E[0]-mx,E[1]+mx,E[2]-my,E[3]+my];}
function camEdge0(){const a=Math.abs(yaw.c),b=Math.abs(yaw.s),hx=tilt.s*(a*MX+b*MZ)/2,hz=(b*MX+a*MZ)/2,x0=PVX-hx,x1=PVX+hx-VW;let y0=PVZ-tilt.a*hz+(1-tilt.b)*(MY-16),y1=PVZ+tilt.a*hz+16*tilt.b-16+MY-VH;if(y1<y0)y0=y1=(y0+y1)/2;return x1<x0?[(x0+x1)/2,(x0+x1)/2,y0,y1]:[x0,x1,y0,y1];}
/* turn the world about a spot on the screen: whatever is under your fingers stays under your fingers */
function camYaw(n,ax,ay,e){const rx=cam.x.p+ax,ry=cam.y.p+ay,w=unproj(rx,ry,16);setView(n,e===undefined?tilt.p:e);const v=proj(w[0],16,w[1]),dx=v[0]-rx,dy=v[1]-ry;cam.x.p+=dx;cam.y.p+=dy;cam.ax+=dx;cam.ay+=dy;}
let tiltDir=0;
/* a finger is moving the camera right now */
const LOOK={on:0};
/* home again: his ask, "when moving the camera, it should go back to the default camera position when the person lets go or walks". Look round as long as you stand still; walk, and it glides back */
function camBack(){if(!G3)return;if(yaw.t!==HOME.yaw){yaw.p=HOME.yaw-wrap(HOME.yaw-yaw.p);yaw.t=HOME.yaw;}tilt.t=HOME.tilt;}
function tiltStep(dt){if(tiltDir)tilt.t=clamp(tilt.t+tiltDir*dt*.55,TILT_LO,TILT_HI);if(tilt.p===tilt.t)return;const s={p:tilt.p,v:tilt.v};spring(s,tilt.t,14,dt);tilt.v=s.v;let n=s.p;if(!tiltDir&&Math.abs(n-tilt.t)<.0015){n=tilt.t;tilt.v=0;tiltSave();}camYaw(yaw.p,vw/2,vh*.5,n);}
/* let go near the everyday tilt and it settles on it. */
function tiltLet(){tiltDir=0;if(Math.abs(tilt.t-HOME.tilt)<.035)tilt.t=HOME.tilt;tiltSave();}
function tiltSave(){}
function yawStep(dt){if(!G3)return;tiltStep(dt);if(gest&&gest.rot)return;if(yaw.p===yaw.t)return;const s={p:yaw.p,v:yaw.v};spring(s,yaw.t,FREE?16:mode==='build'?11:8,dt);yaw.v=s.v;let n=s.p;if(Math.abs(n-yaw.t)<.0015&&Math.abs(yaw.v)<.02){n=yaw.t;yaw.v=0;}camYaw(n,vw/2,vh*.46);}
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
/* let go: it carries on a touch, and settles square if it is nearly square */
function yawLet(v){let n=yaw.p+clamp(v||0,-3,3)*.12;const H=Math.PI/2,q=Math.round(n/H)*H,d=HOME.yaw+Math.round((n-HOME.yaw)/H)*H;if(Math.abs(n-d)<.13)n=d;else if(Math.abs(n-q)<.13)n=q;yaw.v=v||0;yaw.t=n;}
function camStep(dt){zoomStep(dt);yawStep(dt);const E=camEdge(),mx=E[1],my=E[3];let tx,ty,om;
  const k=1-Math.exp(-dt*3);const drv=DRV||CUT&&CUT.look;cam.lx+=((drv?clamp(me.vx*.42,-vw*.2,vw*.2):me.walk?me.dx*20:0)-cam.lx)*k;cam.ly+=((drv?clamp(me.vz*.3,-vh*.12,vh*.12):me.walk?me.dz*14:0)-cam.ly)*k;
  if(cam.mode==='follow'){const h=camHome();tx=h[0];ty=h[1];om=7.5;}else{if(mode==='play'&&!ROOM&&!TRIP&&!DRV){/* never further than you can still find yourself */const h=camHome();cam.ax=clamp(cam.ax,h[0]-vw*.8,h[0]+vw*.8);cam.ay=clamp(cam.ay,h[1]-vh*.7,h[1]+vh*.7);}tx=cam.ax=clamp(cam.ax,E[0],mx);ty=cam.ay=clamp(cam.ay,E[2],my);om=cam.mode==='free'?26:5;}
  spring(cam.x,clamp(tx,E[0],mx),om,dt);spring(cam.y,clamp(ty,E[2],my),om,dt);
  const K=cam.kick;K.v+=(-480*K.p-24*K.v)*dt;K.p+=K.v*dt;
  const sh_=cam.sh>0?cam.sh*cam.sh*5:0;const rx=turned()?cam.x.p+(Math.random()-.5)*sh_:clamp(cam.x.p,0,Math.max(0,mx)),ry=turned()?cam.y.p+K.p+(Math.random()-.5)*sh_:clamp(cam.y.p+K.p,0,my);camX=Math.floor(rx);camY=Math.floor(ry);cam.rx=rx;cam.ry=ry;
  cv.style.transform=`translate3d(${offX-Math.round((rx-camX)*SC)/dpr}px,${offY-Math.round((ry-camY)*SC)/dpr}px,0)`;gcv.style.transform=cv.style.transform;}
/* the spot you just built on is brought inside the calm middle of the screen, and no further */
function camBuild(x,y,z){const v=proj(x*16+8,y*16+8,z*16+8),wx=v[0],wy=v[1];if(cam.mode!=='build'){cam.ax=cam.x.p;cam.ay=cam.y.p;cam.mode='build';}
  const rx=wx-cam.ax,ry=wy-cam.ay,ax0=vw*.34,ax1=vw*.66,ay0=vh*.27,ay1=vh*.53;if(rx<ax0)cam.ax-=ax0-rx;else if(rx>ax1)cam.ax+=rx-ax1;if(ry<ay0)cam.ay-=ay0-ry;else if(ry>ay1)cam.ay+=ry-ay1;}
function camFree(dx,dy){if(cam.mode!=='free'){cam.ax=cam.x.p;cam.ay=cam.y.p;cam.mode='free';}cam.ax-=dx;cam.ay-=dy;}
/* The picture may only ever be blown UP while it glides, never shrunk: shrunk, the bare background showed as bars down the edges (his catch, 22 Dec 2026).
   So going in, the old picture grows first and the new size takes over at the end; going out, the new size comes at once and settles back from too big. zt = the size it is on its way to */
function zoomTo(sc){const old=SC,cxw=cam.x.p+vw/2,cyw=cam.y.p+vh/2,axw=cam.ax+vw/2,ayw=cam.ay+vh/2;zoom=sc-SC0;size();if(SC===old)return;cam.x.p=cxw-vw/2;cam.y.p=cyw-vh/2;cam.ax=axw-vw/2;cam.ay=ayw-vh/2;cam.zs*=old/SC;}
const zoomAt=()=>(cam.zt||SC)-SC0;   /* where the zoom is, or is going */
function setZoom(d){const was=cam.zt||SC,to=Math.max(zLo(),Math.min(zHi(),was+d));if(to===was)return;sfx('turn');if(to<SC)zoomTo(to);cam.zt=to===SC?0:to;}
function zoomStep(dt){const go_=cam.zt?cam.zt/SC:1;if(cam.zs===1&&go_===1)return;cam.zs+=(go_-cam.zs)*(1-Math.exp(-dt*13));if(Math.abs(cam.zs-go_)<.006*go_){if(cam.zt){zoomTo(cam.zt);cam.zt=0;}cam.zs=1;}view.style.transform=cam.zs===1?'':`scale(${cam.zs})`;}

/* ---------- sound: all made on the spot, no files ----------
   Each stuff has its own knock. Blocks placed quickly one after another climb a little tune and come back down. The sea is always there, quietly. */
let AC=null,master=null,noiseBuf=null,combo=0,comboT=0;
/* inside the game (Parkville) the sound goes through the game's own: it is awake already, and the game's sound switch works here too. ACOUT: where everything here ends */
let ACOUT=null;function audio(){if(AC){if(AC.state==='suspended')AC.resume();return AC;}try{const g=QS.get('ingame')&&parent!==window&&parent.PARKBUS;AC=g&&g.ctx&&g.ctx()||new(window.AudioContext||window.webkitAudioContext)();ACOUT=AC.createGain();ACOUT.connect(AC.destination);master=AC.createGain();master.gain.value=.55;master.connect(ACOUT);
  noiseBuf=AC.createBuffer(1,AC.sampleRate*2,AC.sampleRate);const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  }catch(e){AC=null;}return AC;}
function tone(type,f0,f1,dur,vol,delay){const t=AC.currentTime+(delay||0),o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);if(f1!==f0)o.frequency.exponentialRampToValueAtTime(f1,t+dur);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g);g.connect(master);o.start(t);o.stop(t+dur+.02);}
function hiss(dur,vol,type,freq,q,delay){const t=AC.currentTime+(delay||0),n=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();n.buffer=noiseBuf;f.type=type;f.frequency.value=freq;f.Q.value=q||.8;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);n.connect(f);f.connect(g);g.connect(master);n.start(t,Math.random()*1.5);n.stop(t+dur+.02);}
const SCALE=[0,2,4,7,9,12,14,16,19,21,24,21,19,16,14,12,9,7,4,2];
function sfx(kind,mat){if(!AC)return;try{const now=performance.now();
  if(kind==='place'){combo=now-comboT<650?combo+1:0;comboT=now;const k=Math.pow(2,SCALE[combo%SCALE.length]/12)*(1+(Math.random()-.5)*.02);
    if(mat==='stone'){tone('triangle',196*k,118*k,.09,.24);hiss(.07,.2,'highpass',2600);}
    else if(mat==='leaf'){hiss(.17,.17,'bandpass',3400,.7);tone('sine',523*k,392*k,.07,.07);}
    else if(mat==='earth'){hiss(.11,.24,'lowpass',720);tone('sine',147*k,88*k,.1,.22);}
    else if(mat==='glass'){tone('sine',784*k,776*k,.2,.11);tone('sine',1176*k,1170*k,.13,.05);hiss(.03,.08,'highpass',5200);}
    else if(mat==='metal'){tone('square',659*k,650*k,.06,.035);tone('sine',988*k,980*k,.22,.08);}
    else{tone('triangle',330*k,196*k,.09,.24);hiss(.04,.13,'bandpass',1900,1.2);}}
  else if(kind==='break'){hiss(.16,.3,'lowpass',mat==='stone'?1500:mat==='leaf'?2600:950);tone('triangle',150,52,.14,.26);if(mat==='wood')hiss(.05,.16,'highpass',3000,1,.02);if(mat==='glass'){tone('sine',1500,900,.12,.08);hiss(.12,.14,'highpass',6000);}}
  else if(kind==='pick'){tone('sine',660,660,.06,.11);tone('sine',990,990,.1,.11,.06);}
  else if(kind==='turn')tone('triangle',520,640,.05,.12);
  else if(kind==='undo'){tone('sine',440,262,.12,.13);hiss(.1,.06,'bandpass',1200);}
  else if(kind==='redo'){tone('sine',262,440,.12,.13);hiss(.1,.06,'bandpass',1600);}
  else if(kind==='step')hiss(.045,.03,'lowpass',520);
  else if(kind==='tab')tone('triangle',392,440,.04,.07);
  else tone('square',110,92,.08,.045);}catch(e){}}
const buzz=ms=>{try{navigator.vibrate&&navigator.vibrate(ms);}catch(e){}};

/* ---------- building ----------
   Tap a face and the block goes on that face. Hold and drag and you paint: along the ground if you started on the ground, up a wall if you started on a wall.
   The block you are about to place floats there as a ghost and throws a shadow where it will land. Let go and it drops in, lands with a puff of dust,
   a flash, a knock and the smallest thump of the camera. Press and hold on a block to pick that block up as your brush. */
let cur=0,rot=0,manual=false,tool='build',cat=0,ghost=null;
const falls=[],flashes=[];
const rotFor=(it,x,y,z)=>{if(manual||!it.auto)return rot;const a=autoRot(it,x,y,z);return a<0?camRot(it):a;};
function sprFor(it,x,y,z,r){const o=G3?{ox:x*16,oy:y*16,oz:z*16}:sprFor0(it,x,y,z,r);o.L=it.big?(it.bigs?it.bigs[(r|0)&3]:it.big).cells.map(c=>[(x+c[0])*16,(y+c[1])*16,(z+c[2])*16,c[3]]):it.door?doorIds(x,y,z,r).map((id,k)=>[x*16,(y+k)*16,z*16,id]):[[x*16,y*16,z*16,pickId(it,x,y,z,r)]];return o;}
function sprFor0(it,x,y,z,r){if(it.big){const g=it.big;return{S:sprBig(g),ox:(x-((g.w>>4)>>1))*16,oy:y*16,oz:(z-((g.d>>4)>>1))*16};}
  if(it.door){return{S:sprPair(...doorIds(x,y,z,r)),ox:x*16,oy:y*16,oz:z*16};}return{S:sprOf(pickId(it,x,y,z,r)),ox:x*16,oy:y*16,oz:z*16};}
function artPos(ev){const r=cv.getBoundingClientRect();return[Math.floor((ev.clientX-r.left)/r.width*VW)+camX,Math.floor((ev.clientY-r.top)/r.height*VH)+camY];}
/* what is under your finger while the camera is turned: follow the line of sight into the world */
function pick3(bx,by){const h=cast(rayAt(bx,by));if(!h.c){const x=Math.floor(h.x/16),z=Math.floor(h.z/16);return inG(x,0,z)?{hit:null,tg:{x,y:0,z},a:1,s:1}:null;}
  const hit={x:h.x>>4,y:h.y>>4,z:h.z>>4},m=M[WS[ci(hit.x,hit.y,hit.z)]],nc=m.n[(h.y&15)<<8|(h.z&15)<<4|(h.x&15)]&7;if(m.soft)return{hit,tg:{...hit},a:1,s:1};
  const a=nc>=1&&nc<=4?1:h.ax,s=a===1?1:h.s,tg={...hit};tg['xyz'[a]]+=s;return{hit,tg,a,s};}
function pick(ev){const[bx,by]=artPos(ev);if(turned())return pick3(bx,by);if(bx<0||by<0||bx>=BW||by>=BH)return null;const p=by*BW+bx,z=gZ[p],y=gY[p];if(z<0||z>=MZ)return null;const c=gC[p],cxl=bx>>4,cz=z>>4,cy=c?y>>4:0,hit=c?{x:cxl,y:cy,z:cz}:null;
  let tg,face;if(!c){tg={x:cxl,y:0,z:cz};face=1;}else if(M[W[ci(cxl,cy,cz)]]&&M[W[ci(cxl,cy,cz)]].soft){tg={x:cxl,y:cy,z:cz};face=1;}
  else if(gF[p]===0||(gN[p]&7)===2||(gN[p]&7)===3){tg={x:cxl,y:cy+1,z:cz};face=1;}else{tg={x:cxl,y:cy,z:cz+1};face=2;}return{hit,tg,a:face,s:1};}
function aim(ev,t){const k=pick(ev);t=t||tool;if(!k){ghost=null;return null;}
  if(t==='break'){ghost=k.hit?{...k.hit,brk:1,ok:true}:null;return k;}
  const g=k.tg,it=ITEMS[cur];if(it.skin||(it.floor&&ROOM)){const c=coat(it,k);ghost=c?{...c,coat:1,ok:true,a:c.s===4?1:k.a,s:c.s===4?1:k.s}:null;return k;}
  if(it.win||it.door){const c=cutIn(it,k);if(c){ghost={...c,cut:1,ok:true,r:0,a:k.a,s:k.s};return k;}}
  const r=rotFor(it,g.x,g.y,g.z);ghost={...g,ok:canPlace(it,g.x,g.y,g.z,r),r,a:k.a,s:k.s};if(it.bigs&&!ghost.ok)nudge(it,g);return k;}
/* a big thing that does not fit just there shuffles along, or turns, until it does (it always still covers the square you tapped) */
function nudge(it,g){for(let q=0;q<(manual?1:4);q++){const r=(ghost.r+q)&3;for(const c of it.bigs[r].cells){if(c[1])continue;const x=g.x-c[0],z=g.z-c[2];if(canPlace(it,x,g.y,z,r)){Object.assign(ghost,{x,z,r,ok:true});return;}}}}
function doPlace(x,y,z,op,R_){const it=ITEMS[cur],r=R_===undefined?rotFor(it,x,y,z):R_,sp=canPlace(it,x,y,z,r)?sprFor(it,x,y,z,r):null,cells=sp&&place(it,x,y,z,r,op);if(!cells)return false;
  /* a wall inside a house goes all the way up in one go */
  if(ROOM&&it.vars&&y===ROOM.f+1&&ROOM.plan.has(cc(x,z)))for(let k=1;k<3;k++){const i=ci(x,y+k,z);if(W[i])break;setCell(i,pickId(it,x,y+k,z,r),0,op);inherit(i);cells.push(i);if(sp.L)sp.L.push([x*16,(y+k)*16,z*16,W[i]]);}
  falls.push({...sp,cells,t:0,x,y,z,mat:it.mat,big:!!it.big});return true;}
function doBreak(x,y,z,op){if(!inG(x,y,z))return false;const i=ci(x,y,z),id=W[i];if(!id)return false;landAll();
  /* a rug comes up before the floor does. In a house the floor itself stays, and a window or a door you take out leaves the wall */
  const cv_=COV.get(i);if(cv_&&cv_[4]){op.push([i,W[i],OBJ[i],cv_]);const v=cv_.slice();v[4]=0;v.some(Boolean)?COV.set(i,v):COV.delete(i);refresh([i]);sfx('break','leaf');buzz(8);return true;}
  if(ROOM&&y<=ROOM.f){if(!stroke||!stroke.paint)sfx('bad');return false;}if(ROOM&&M[id].op&&ROOM.ring.has(cc(x,z)))return unCut(i,op);const o=OBJ[i],mat=M[id].mat,list=[];
  if(o){for(let k=0;k<W.length;k++)if(OBJ[k]===o)list.push([k,W[k]]);}else list.push([i,id]);
  if(innerWall(x,y,z)){const cs=[];for(let k=ROOM.f+1;k<=ROOM.f+3;k++){const j=ci(x,k,z);if(W[j]&&M[W[j]].wall!==undefined&&!OBJ[j])cs.push(j);}for(const j of cs){debris(x,(j/(GX*GZ))|0,z,W[j],8);setCell(j,0,0,op);COV.delete(j);}refresh(cs);sfx('break',mat);buzz(10);cam.kick.v+=30;return true;}
  const n=Math.max(5,Math.min(20,Math.round(110/list.length)));for(const[k,kid]of list)debris(k%GX,(k/(GX*GZ))|0,((k/GX)|0)%GZ,kid,n);
  const cells=breakAt(i,op);refresh(cells);sfx('break',mat);buzz(10);cam.kick.v+=list.length>2?34:20;return true;}
/* blocks on their way down land: the world is drawn again with them in it, then dust, a flash, the knock */
function land(list){const cells=[];for(const f of list){for(const c of f.cells)cells.push(c);}refresh(cells);
  for(const f of list){flashes.push({S:f.S,L:f.L,ox:f.ox,oy:f.oy,oz:f.oz,a:.75});dust(f.x,f.y,f.z,f.big?16:10,f.mat==='leaf'?[190,226,150]:f.mat==='earth'?[232,214,170]:null);sfx('place',f.mat);cam.kick.v+=f.big?30:15;}buzz(6);}
function landAll(){if(falls.length){const l=falls.splice(0);land(l);}}
function stepFalls(dt){let done=null;for(let i=falls.length-1;i>=0;i--){const f=falls[i];f.t+=dt/.1;if(f.t>=1){(done=done||[]).push(f);falls.splice(i,1);}}if(done)land(done);}
function applyOp(o,to,snd){landAll();const inv=[],cells=[];for(let k=o.length-1;k>=0;k--){const[i,id,ob,cv]=o[k];inv.push([i,W[i],OBJ[i],COV.get(i)]);W[i]=need(id);OBJ[i]=ob;cv?COV.set(i,cv):COV.delete(i);cells.push(i);}to.push(inv);refresh(cells);sfx(snd);
  const i=cells[0],x=i%GX,z=((i/GX)|0)%GZ,y=(i/(GX*GZ))|0;dust(x,y,z,8);camBuild(x,y,z);}
function doUndo(){const o=undo.pop();if(!o)return sfx('bad');applyOp(o,redo,'undo');}
function doRedo(){const o=redo.pop();if(!o)return sfx('bad');applyOp(o,undo,'redo');}
function turn(){const it=ITEMS[cur];if(it.ids.length<2&&!it.bigs)return sfx('bad');if(!manual&&ghost&&ghost.r!==undefined)rot=ghost.r;manual=true;rot=(rot+1)%(it.bigs?4:it.ids.length);sfx('turn');if(ghost)ghost.r=rot;drawBar();}
function setTool(k){tool=k;document.getElementById('tBuild').classList.toggle('on',k==='build');document.getElementById('tBreak').classList.toggle('on',k==='break');ghost=null;turnable();}
/* the turn button is only there for things that turn */
const turnable=()=>{const it=ITEMS[cur];document.getElementById('tTurn').style.visibility=tool==='build'&&(it.bigs||it.ids.length>1&&!it.vars)?'':'hidden';};
function select(i,quiet){if(PARK&&lockOf(ITEMS[i])){lockCard(i);return;}cur=i;rot=0;manual=false;if(ITEMS[i].also!==cat)cat=ITEMS[i].cat;if(ROOM){roomShow();V3.touch(false);}setTool('build');drawTabs();drawBar(true);if(!quiet)sfx('tab');}
/* press and hold on a block: that block becomes your brush */
function eyedrop(ev){const k=pick(ev);if(!k||!k.hit)return false;const wn=covAt(k.hit.x,k.hit.y,k.hit.z,sideOf(k.a,k.s));if(wn){const j=ITEMS.findIndex(q=>q.skin===wn);if(j>=0){if(PARK&&lockOf(ITEMS[j])){lockCard(j);return true;}select(j,true);sfx('pick');buzz(12);return true;}}const id=W[ci(k.hit.x,k.hit.y,k.hit.z)],i=id?ITEM_OF[baseOf(id)]:-1;if(i<0)return false;if(PARK&&lockOf(ITEMS[i])){lockCard(i);return true;}select(i,true);
  const r=ITEMS[i].bigs?M[id].rot|0:ITEMS[i].door||M[id].ax!==undefined?M[id].ax|0:ITEMS[i].ids.indexOf(baseOf(id));if(r>0){rot=r;manual=true;drawBar();}flashes.push({S:G3?null:sprOf(id),L:[[k.hit.x*16,k.hit.y*16,k.hit.z*16,id]],ox:k.hit.x*16,oy:k.hit.y*16,oz:k.hit.z*16,a:.9});sfx('pick');buzz(12);return true;}

/* fingers */
const ptr=new Map();let stroke=null,gest=null,lastEv=null,edge=null;
/* the flat sheet you are painting on: the ground, or a wall whichever way it runs */
function planeCell(ev,pl){const[bx,by]=artPos(ev),r=rayAt(bx,by),o=[r.x,r.y,r.z],d=[r.dx,r.dy,r.dz];if(Math.abs(d[pl.a])<.08)return null;const t=(pl.v-o[pl.a])/d[pl.a],q=[0,1,2].map(k=>Math.floor((o[k]+d[k]*t)/16));q[pl.a]=pl.c;return{x:clamp(q[0],-1,GX),y:clamp(q[1],-1,GY),z:clamp(q[2],-1,GZ)};}
function strokeCell(c){const s=stroke;if(s.tool==='break'){if(doBreak(c.x,c.y,c.z,s.op))s.end=c;return;}
  const it=ITEMS[cur];if(s.coat!==undefined){const q={...c,s:s.coat},id=at(c.x,c.y,c.z);if(id&&(it.skin&&!it.rug?paintable(id):M[id].full&&(!ROOM||ROOM.plan.has(cc(c.x,c.z))))&&doCoat(it,[q],s.op))s.end=c;return;}if(s.cut){if(doCut(it,c.x,c.y,c.z,s.op))s.end=c;return;}if(it.step&&s.end&&Math.max(Math.abs(c.x-s.end.x),Math.abs(c.y-s.end.y),Math.abs(c.z-s.end.z))<it.step)return;if(doPlace(c.x,c.y,c.z,s.op))s.end=c;}
function paintTo(ev){const s=stroke,c=planeCell(ev,s.plane),a=s.last;if(!c||(a.x===c.x&&a.y===c.y&&a.z===c.z))return;
  const[U,V]=s.plane.a===1?['x','z']:s.plane.a===2?['x','y']:['z','y'];let u0=a[U],v0=a[V];const u1=c[U],v1=c[V],du=Math.abs(u1-u0),dv=Math.abs(v1-v0),su=u0<u1?1:-1,sv=v0<v1?1:-1;let err=du-dv,n=0;
  while((u0!==u1||v0!==v1)&&n++<40){const e2=2*err;if(e2>-dv){err-=dv;u0+=su;}else if(e2<du){err+=du;v0+=sv;}strokeCell({...a,[U]:u0,[V]:v0});}
  s.last=c;ghost=null;}
function startPaint(){const s=stroke,k=s.k0;if(!k||(s.tool==='break'&&!k.hit)){s.done=true;return;}
  if(s.tool!=='break'){const it=ITEMS[cur],w=it.skin||(it.floor&&ROOM)?coat(it,k):null,u=!w&&(it.win||it.door)?cutIn(it,k):null;if(it.skin&&!w||it.floor&&ROOM&&!w){s.done=true;return;}
    if(w||u){const q=w||u,a=w&&w.s===4?1:k.a,S=w&&w.s===4?1:k.s;if(w)s.coat=w.s;else s.cut=1;s.plane={a,c:q['xyz'[a]],v:(q['xyz'[a]]+(S>0?1:0))*16};s.paint=true;s.last=q;strokeCell(q);ghost=null;if(it.door)s.done=true;return;}}
  const c=s.tool==='break'?k.hit:k.tg;s.plane={a:k.a,c:c['xyz'[k.a]],v:(c['xyz'[k.a]]+((k.s>0)===(s.tool==='break')?1:0))*16};s.paint=true;s.last=c;strokeCell(c);ghost=null;}
/* it cannot go there: it shows red for a moment */
function nope(g){sfx('bad');buzz([6,40,6]);const it=ITEMS[cur];if(!g||g.coat||g.cut)return;for(const l of sprFor(it,g.x,g.y,g.z,g.r||0).L)flashes.push({S:null,L:[l.slice(0,4)],ox:0,oy:0,oz:0,a:.8,no:1});if(typeof LOT!=='undefined'&&LOT&&!mine(g.x,g.z))lotGlow();}
function endStroke(commit){const s=stroke;if(!s)return;clearTimeout(s.hold);stroke=null;edge=null;
  if(commit&&!s.paint&&!s.done&&ghost){const g=ghost;if(s.tool==='break'){if(doBreak(g.x,g.y,g.z,s.op))s.end=g;}else if(g.coat){const it=ITEMS[cur];if(doCoat(it,coatFill(it,{x:g.x,y:g.y,z:g.z,s:sideOf(g.a,g.s)}),s.op))s.end=g;else nope(g);}else if(g.cut?doCut(ITEMS[cur],g.x,g.y,g.z,s.op):doPlace(g.x,g.y,g.z,s.op,g.r))s.end=g;else nope(g);}
  ghost=null;if(s.op.length){undo.push(s.op);if(undo.length>80)undo.shift();redo.length=0;}
  if(s.end)camBuild(s.end.x,s.end.y,s.end.z);}
function dropStroke(){const s=stroke;if(!s)return;clearTimeout(s.hold);stroke=null;edge=null;ghost=null;if(s.op.length){landAll();const cells=[];for(let k=s.op.length-1;k>=0;k--){const[i,id,ob,cv]=s.op[k];W[i]=id;OBJ[i]=ob;cv?COV.set(i,cv):COV.delete(i);cells.push(i);}refresh(cells);}}
cv.addEventListener('pointerdown',e=>{audio();try{cv.setPointerCapture(e.pointerId);}catch(x){}ptr.set(e.pointerId,{x:e.clientX,y:e.clientY});lastEv=e;
  if(ptr.size===2){dropStroke();const[a,b]=[...ptr.values()];gest={x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.hypot(a.x-b.x,a.y-b.y)||1,an:Math.atan2(b.y-a.y,b.x-a.x),tw:0,rot:false,w:0,t:performance.now()};return;}
  if(ptr.size>2||gest)return;if(e.button===1){gest={x:e.clientX,y:e.clientY,d:0,mid:1};e.preventDefault();return;}
  if(mode!=='build')return;if(PARK&&e.button===0&&tool==='build'&&lockOf(ITEMS[cur])){lockCard(cur);return;}
  /* a mouse: hold the right button and move to turn the camera, just click it to break */
  if(e.button===2){gest={x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,d:0,mid:1,rb:1,rot:false,w:0,t:performance.now()};return;}
  const t=tool;stroke={id:e.pointerId,x0:e.clientX,y0:e.clientY,t0:performance.now(),tool:t,paint:false,done:false,moved:false,op:[],last:null,end:null,plane:null,k0:aim(e,t)};
  stroke.hold=setTimeout(()=>{if(stroke&&!stroke.paint&&!stroke.moved&&!stroke.done&&eyedrop(lastEv)){stroke.done=true;ghost=null;}},430);});
cv.addEventListener('pointermove',e=>{const q=ptr.get(e.pointerId);lastEv=e;
  if(gest){if(!q)return;if(gest.rb){if(!gest.rot&&Math.hypot(e.clientX-gest.x0,e.clientY-gest.y0)>6&&G3){gest.rot=true;gest.x=e.clientX;gest.y=e.clientY;ghost=null;}if(gest.rot){gestTurn((gest.x-e.clientX)*.0085,vw/2,vh*.46);tilt.t=clamp(tilt.t+(e.clientY-gest.y)*.004,TILT_LO,TILT_HI);gest.x=e.clientX;gest.y=e.clientY;}return;}
    if(gest.mid){camFree((e.clientX-gest.x)*dpr/SC,(e.clientY-gest.y)*dpr/SC);gest.x=e.clientX;gest.y=e.clientY;q.x=e.clientX;q.y=e.clientY;return;}
    q.x=e.clientX;q.y=e.clientY;if(ptr.size<2)return;const[a,b]=[...ptr.values()],mx=(a.x+b.x)/2,my=(a.y+b.y)/2,d=Math.hypot(a.x-b.x,a.y-b.y)||1;camFree((mx-gest.x)*dpr/SC,(my-gest.y)*dpr/SC);gest.x=mx;gest.y=my;
    
    /* twist two fingers and the island turns with them */
    const an=Math.atan2(b.y-a.y,b.x-a.x),da=wrap(an-gest.an);gest.an=an;if(mode==='build'&&d>40){gest.tw+=da;if(!gest.rot&&Math.abs(gest.tw)>.14&&G3)gest.rot=true;else if(gest.rot)gestTurn(-da,mx*dpr/SC,my*dpr/SC);}
    if(d/gest.d>1.3){setZoom(1);gest.d=d;}else if(d/gest.d<.77){setZoom(-1);gest.d=d;}return;}
  if(q){q.x=e.clientX;q.y=e.clientY;}const s=stroke;
  if(s&&e.pointerId===s.id){if(Math.hypot(e.clientX-s.x0,e.clientY-s.y0)>9)s.moved=true;if(s.done)return;
    if(!s.paint&&s.moved&&performance.now()-s.t0>80)startPaint();if(s.paint){paintTo(e);edge=e;}else aim(e,s.tool);}
  else if(!s&&mode==='build'&&e.pointerType==='mouse'&&!ptr.size)aim(e);});
function gestTurn(d,ax,ay){const n=performance.now(),dt=Math.max(.004,(n-gest.t)/1000);gest.t=n;gest.w=gest.w*.7+d/dt*.3;yaw.v=0;camYaw(yaw.p+d,ax,ay);yaw.t=yaw.p;}
function pointerEnd(e,commit){ptr.delete(e.pointerId);if(gest){const g=gest;if(g.rot&&(g.mid||ptr.size<2)){g.rot=false;if(g.rb)tiltLet();yawLet(performance.now()-g.t>90?0:g.w);}if(g.mid||!ptr.size){gest=null;if(g.rb&&commit&&Math.hypot(e.clientX-g.x0,e.clientY-g.y0)<=6&&mode==='build'&&yaw.p===yaw.t){const k=pick(e),op=[];if(k&&k.hit&&doBreak(k.hit.x,k.hit.y,k.hit.z,op)){undo.push(op);redo.length=0;camBuild(k.hit.x,k.hit.y,k.hit.z);}}}return;}if(stroke&&e.pointerId===stroke.id){if(commit&&!stroke.paint&&!stroke.done)aim(e,stroke.tool);endStroke(commit);}}
cv.addEventListener('pointerup',e=>pointerEnd(e,true));cv.addEventListener('pointercancel',e=>pointerEnd(e,false));
cv.addEventListener('pointerleave',()=>{if(!stroke)ghost=null;});cv.addEventListener('contextmenu',e=>e.preventDefault());
cv.addEventListener('wheel',e=>{e.preventDefault();audio();if(!cv._wz||performance.now()-cv._wz>180){cv._wz=performance.now();setZoom(e.deltaY<0?1:-1);}},{passive:false});
const keys={};addEventListener('keydown',e=>{const k=e.key.length===1?e.key.toLowerCase():e.key;keys[k]=1;if(e.repeat)return;if(k==='b'){mode==='build'?exitBuild():enterBuild();}if(mode!=='build')return;if(k==='Escape')exitBuild();if((k===','||k==='.')&&G3)yaw.t=HOME.yaw+Math.round((yaw.t-HOME.yaw)/(Math.PI/4)+(k===','?1:-1))*Math.PI/4;if(k==='r')turn();if(k==='z')doUndo();if(k==='y')doRedo();if(k==='q'&&lastEv)eyedrop(lastEv);if(k==='1')setTool('build');if(k==='2')setTool('break');});
{const off=()=>{for(const k in keys)keys[k]=0;if(joy.on){joy.on=0;joy.x=joy.y=0;nub.style.transform='';}};addEventListener('blur',off);document.addEventListener('visibilitychange',()=>{if(document.hidden)off();});}
addEventListener('keyup',e=>{keys[e.key.length===1?e.key.toLowerCase():e.key]=0;});
const joy={x:0,y:0},joyEl=document.getElementById('joy'),nub=document.getElementById('nub');
function joyMove(e){const r=joyEl.getBoundingClientRect();let x=(e.clientX-r.left-r.width/2)/34,y=(e.clientY-r.top-r.height/2)/34;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l;}joy.x=x;joy.y=y;nub.style.transform=`translate(${x*28}px,${y*28}px)`;}
joyEl.addEventListener('pointerdown',e=>{audio();joyEl.setPointerCapture(e.pointerId);joy.on=1;joyMove(e);});joyEl.addEventListener('pointermove',e=>{/* still held from the place you came from */if(!joy.on&&e.buttons&1&&!TALK&&mode==='play'){try{joyEl.setPointerCapture(e.pointerId);}catch(x){}joy.on=1;}if(joy.on)joyMove(e);});
for(const k of['pointerup','pointercancel'])joyEl.addEventListener(k,()=>{joy.on=0;joy.x=joy.y=0;nub.style.transform='';});

/* ---------- in and out of build mode ----------
   Out of it you walk about at the everyday angle and the island is one kept picture. In it you can turn it, and touch it. */
function enterBuild(){if(mode==='build'||TRIP||DRV||CUT||TALK)return;mode='build';document.body.classList.add('building');ghost=null;cam.ax=cam.x.p;cam.ay=cam.y.p;cam.mode='build';me.walk=false;joy.on=0;joy.x=joy.y=0;nub.style.transform='';size();drawTabs();drawBar(true);sfx('redo');buzz(8);
  if(ROOM){roomShow();V3.touch(false);fitRoom();}else cam.ay=Math.max(cam.ay,proj(me.x,me.y,me.z)[1]-vh*.62);}
function exitBuild(){if(mode!=='build')return;endStroke(false);landAll();mode='play';document.body.classList.remove('building');ghost=null;gest=null;ptr.clear();
  tiltDir=0;camBack();
  /* if you were built into a wall, you pop up on top of it */
  if(ROOM){unstick();roomShow();V3.touch(false);}let y=Math.round(me.y);while(!ROOM&&y<MY-1&&(solidW(me.x|0,y,me.z|0)||solidW(me.x|0,y+10,me.z|0)))y++;
  if(!ROOM&&y-me.y>16){let b=null,bd=1e9;for(let z=-6;z<7;z++)for(let x=-6;x<7;x++){const X=((me.x>>4)+x)*16+8,Z=((me.z>>4)+z)*16+8;if(!inG(X>>4,0,Z>>4))continue;const g=groundAt(X,Z,16),d=x*x+z*z;if(d<bd&&g>SEA&&Math.abs(g-me.y)<9&&!solidW(X,g+10,Z)&&!solidW(X,g+24,Z)){bd=d;b=[X,Z,g];}}if(b){me.x=b[0];me.z=b[1];y=b[2];}}me.y=y;
  size();cam.mode='follow';if(ROOM)fitRoom();if(saveT)saveNow();sfx('undo');buzz(8);}

/* ROUND THE CORNER (Chris, 23 Dec 2026: "the edges of the pond still have a blocked path in some pixels that i cant walk past"). When something stops you dead but the way on is open a few dots to one side
   (a bump in a bank, a post, the corner of a bench), you slip round it by yourself. Square against a real wall you still just stand there */
/* one step the way you push: straight on; round a corner when you push (nearly) square against it; else along the wall. Pushed dead straight, "along the wall" is no step at all, so that must never count as one */
function glide(a,b,d){const x=me.x,z=me.z,A=Math.abs(a),B=Math.abs(b),sq=Math.min(A,B)<.38*Math.max(A,B);if(tryMove(x+a*d,z+b*d))return true;if(sq&&slip(a,b,d))return true;if(A>.03&&tryMove(x+a*d,z))return true;if(B>.03&&tryMove(x,z+b*d))return true;return !sq&&slip(a,b,d);}
function slip(a,b,d){const l=Math.hypot(a,b);if(l<.2)return false;a/=l;b/=l;const X=me.x,Y=me.y,Z=me.z,w=me.wd;let best=0,bo=99;for(const s of[1,-1]){me.x=X;me.y=Y;me.z=Z;for(let o=1,far=easyUp(X,Z)?24:11;o<=far;o++){if(o>=bo||!tryMove(X-b*s*o,Z+a*s*o)||Math.abs(me.y-Y)>5)break;const x=me.x,y=me.y,z=me.z;let k=0;while(k<3&&tryMove(me.x+a*2.5,me.z+b*2.5))k++;me.x=x;me.y=y;me.z=z;if(k===3){best=s;bo=o;break;}}}
  me.x=X;me.y=Y;me.z=Z;me.wd=w;return !!best&&(tryMove(X-b*best*d*.8,Z+a*best*d*.8)||tryMove(X-b*best*1.5,Z+a*best*1.5));}
/* never stuck: pushing and going nowhere for half a second, with no way out on any side, puts you on the nearest spot you can walk from.
   A gap you can get into but not out of counts too: from there you can only reach a handful of spots (never on your own land: a small room you built is yours) */
function bigHere(x,z,y){const o=[me.x,me.y,me.z],K=new Set([x+','+y+','+z]),Q=[[x,y,z]];for(let i=0;i<Q.length&&Q.length<90;i++){const q=Q[i];for(const[a,b]of[[4,0],[-4,0],[0,4],[0,-4]]){me.x=q[0];me.y=q[1];me.z=q[2];if(!tryMove(q[0]+a/2,q[2]+b/2)||!tryMove(q[0]+a,q[2]+b))continue;const k=me.x+','+me.y+','+me.z;if(!K.has(k)){K.add(k);Q.push([me.x,me.y,me.z]);}}}[me.x,me.y,me.z]=o;return Q.length>=90;}
function waysOut(x,z,y){const o=[me.x,me.y,me.z];let n=0;for(let k=0;k<8;k++){me.x=x;me.y=y;me.z=z;if(tryMove(x+Math.cos(k*Math.PI/4)*2.5,z+Math.sin(k*Math.PI/4)*2.5))n++;}[me.x,me.y,me.z]=o;return n;}
const wedged=()=>!waysOut(me.x,me.z,me.y)||TOWN&&!bigHere(me.x,me.z,me.y);
function freeMe(){for(let r=3;r<120;r+=3)for(let k=0;k<24;k++){const x=Math.round(me.x+Math.cos(k*Math.PI/12)*r),z=Math.round(me.z+Math.sin(k*Math.PI/12)*r);if(x<2||z<2||x>MX-3||z>MZ-3)continue;const y=groundAt(x,z,me.y);if(y<=SEA||y-me.y>14||solidW(x,y+10,z)||solidW(x,y+22,z)||waysOut(x,z,y)<5||TOWN&&!bigHere(x,z,y))continue;me.x=x;me.z=z;me.y=y;return true;}return false;}

/* ---------- every frame ---------- */
function frame(t){const dt=Math.max(0,Math.min(.05,(t-(frame.t||t))/1000));frame.t=t;
  if(auto){T=(T+dt/90)%1;timeEl.value=Math.round(T*1000);clock();if(!job)relight();}
  if(mode==='build'){const kx=(keys.d||keys.ArrowRight?1:0)-(keys.a||keys.ArrowLeft?1:0),ky=(keys.s||keys.ArrowDown?1:0)-(keys.w||keys.ArrowUp?1:0);if(kx||ky)camFree(-kx*150*dt,-ky*150*dt);}
  let jx=joy.x+(keys.d||keys.ArrowRight?1:0)-(keys.a||keys.ArrowLeft?1:0),jz=joy.y+(keys.s||keys.ArrowDown?1:0)-(keys.w||keys.ArrowUp?1:0);if(mode==='build'||TRIP)jx=jz=0;{const l=Math.hypot(jx,jz),q=l>1?1/l:1,a=(yaw.c*jx-yaw.s*jz)*q,b=(yaw.s*jx+yaw.c*jz)*q;if(actorsStep(dt,a,b))jx=jz=0;}const jl=Math.hypot(jx,jz),was=me.walk&&!TRIP&&!CUT;/* a scene that walks you itself (the bus, coming into a place) is left alone: on a fast screen its steps are under half a pixel, and rounding them here put you back where you were, for ever */if(!TRIP&&!CUT)me.walk=jl>.15;
  if(me.walk&&!TRIP&&!CUT){if(jl>1){jx/=jl;jz/=jl;}me.dx=jx;me.dz=jz;me.dir=Math.abs(jx)>Math.abs(jz)?(jx<0?'left':'right'):(jz<0?'back':'front');
    /* up on the stick is up on the screen, whichever way the island is turned */
    {const a=yaw.c*jx-yaw.s*jz,b=yaw.s*jx+yaw.c*jz;jx=me.hx=a;jz=me.hz=b;}const sp=78*dt;if(!tryDoor(jx,jz)&&!glide(jx,jz,sp)){if((me.wd=(me.wd||0)+dt)>.5){me.wd=0;if(wedged())freeMe();}}else me.wd=0;
    if(!LOOK.on){cam.mode='follow';camBack();}/* a step is heard when a foot comes down */if(stepNow(me,dt,'fs',.34))sfx('step');me.step-=dt;if(me.step<=0){me.step=.27;parts.push({x:me.x-jx*3,y:me.y+1,z:me.z-jz*2+1,vx:-jx*10+(Math.random()-.5)*10,vy:10,vz:-jz*8,drag:4,l:.24,f:.14,c:[230,222,200],s:1,bias:8});}}
  else if(was){me.x=Math.round(me.x);me.z=Math.round(me.z);}
  stepFalls(dt);runJob(5);roomStep(dt);
  /* painting with your finger near the edge of the screen: the camera slides that way and the row carries on */
  if(edge&&stroke&&stroke.paint){const ex=edge.clientX/view.clientWidth,ey=edge.clientY/view.clientHeight,mx=ex<.1?-1:ex>.9?1:0,my=ey<.12?-1:ey>.9?1:0;if(mx||my){camFree(-mx*70*dt,-my*70*dt);paintTo(edge);}}
  camStep(dt);const tn=turned();if(tn!==frame.tn){frame.tn=tn;document.body.classList.toggle('turned',tn);}
  if(tn){tones();emitters(dt,t);drawParts(dt,1);const O=[];let mark=null;
    for(const f of falls){const h=Math.round(13*(1-f.t*f.t));for(const l of f.L)O.push([l[0],l[1]+h,l[2],l[3],0,1]);}
    for(let i=flashes.length-1;i>=0;i--){const f=flashes[i];for(const l of f.L)O.push([...l,f.no?3:1,f.a]);f.a-=dt*(f.no?2.2:6);if(f.a<=0)flashes.splice(i,1);}
    if(ghost){const g=ghost;if(g.brk){const id=at(g.x,g.y,g.z);if(id)O.push([g.x*16,g.y*16,g.z*16,id,3,.42+.16*Math.sin(t*.009)]);}
      else if(g.coat||g.cut){const a=g.a,c=[g.x,g.y,g.z][a]*16;mark=[g.x,g.y,g.z,a,g.s<0?c:c+16,1];if(g.coat)for(const l of coatSee(ITEMS[cur],g))O.push([...l,2,.5+.12*Math.sin(t*.006)]);else for(const l of sprFor(ITEMS[cur],g.x,g.y,g.z,0).L)O.push([...l,2,.62+.12*Math.sin(t*.006)]);}
      else{const it=ITEMS[cur],sp=sprFor(it,g.x,g.y,g.z,g.r),ph=it.n[0]==='#',h=ph?1:2+Math.round(1.5+1.5*Math.sin(t*.006));if(!ph){const a=g.a===undefined?1:g.a,c=[g.x,g.y,g.z][a]*16;mark=[g.x,g.y,g.z,a,g.s<0?c+16:a===1?Math.max(c,SEA):c,g.ok];}for(const l of sp.L)O.push([l[0],l[1]+h,l[2],l[3],g.ok?2:3,g.ok?ph?.86:.66:.6]);}}
    V3.draw(t,O,mark);drawPeople(t,cam.rx,cam.ry);requestAnimationFrame(frame);return;}
  fbBegin();seaAnim(t);
  for(const f of falls)blit(f.S,f.ox,f.oy+Math.round(13*(1-f.t*f.t)),f.oz,0);
  for(let i=flashes.length-1;i>=0;i--){const f=flashes[i];blit(f.S,f.ox,f.oy,f.oz,1,f.a);f.a-=dt*6;if(f.a<=0)flashes.splice(i,1);}
  emitters(dt,t);drawParts(dt);
  if(ghost){const g=ghost;
    if(g.brk){const id=at(g.x,g.y,g.z);if(id)blit(sprOf(id),g.x*16,g.y*16,g.z*16,2,.42+.16*Math.sin(t*.009),1);}
    else{const it=ITEMS[cur],sp=sprFor(it,g.x,g.y,g.z,g.r),hov=2+Math.round(1.5+1.5*Math.sin(t*.006));
      /* its shadow on the ground it will land on */
      const sx0=g.x*16-camX,sy0=g.z*16-g.y*16+MY-camY;for(let j=1;j<15;j++)for(let i=1;i<15;i++){const fx=sx0+i,fy=sy0+j;if(fx<0||fy<0||fx>=VW||fy>=VH)continue;const p=(fy+camY)*BW+fx+camX;if(gF[p]!==0||gY[p]!==g.y*16-1)continue;const o=(fy*VW+fx)<<2;if(i===1||j===1||i===14||j===14){FD[o]=255;FD[o+1]=210;FD[o+2]=94;continue;}FD[o]*=.74;FD[o+1]*=.72;FD[o+2]*=.86;}
      blit(sp.S,sp.ox,sp.oy+hov,sp.oz,2,g.ok?.66:.6,!g.ok);}}
  cx.putImageData(fb,0,0);drawPlayer(t,cam.rx,cam.ry);
  requestAnimationFrame(frame);}

/* ---------- go ---------- (ui.js calls this once the buttons are there) */
function start(){const im=new Image();im.onload=()=>{const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0);TD=new Uint8Array(TXN.length<<14);for(let i=0;i<TXN.length;i++)TD.set(x.getImageData(i%8*64,(i>>3)*64,64,64).data,i<<14);go();};im.onerror=()=>go();V3.warm();{const g=go;go=QS.get('town')?()=>loadTown(()=>V3.warm(g)):()=>V3.warm(g);}im.src='island/tex.png?v='+VER_;}
function go(){meLoad();if(QS.get('town'))buildTown();else if(PARK){document.body.classList.add('land');buildPark();}else if(LAND){document.body.classList.add('land');buildHouse();}else if(!load())build();findLights();landField();G3=!QS.get('flat')&&V3.init();if(G3){setView(HOME.yaw,HOME.tilt);yaw.t=yaw.p;tilt.t=tilt.p;}else{flatRoom();gRect(0,0,BW,BH);shadeRect(0,0,BW,BH,Ucur,lit);}size();camSnap();clock();drawTabs();requestAnimationFrame(frame);}
window.TEST={get ROOM(){return ROOM;},get TRIP(){return TRIP;},COV,yaw,tilt,proj,unproj,enterBuild,exitBuild,saveNow,V3,W,M,ID,ITEMS,me,cam,place,refresh,ci,uni,parts,falls,doPlace,doBreak,select,setTool,landAll,undo,redo,doUndo,doRedo,setZoom,setT:v=>{T=v;timeEl.value=v*1000;clock();relight();},get mode(){return mode;},get job(){return job;},get ghost(){return ghost;},get SC(){return SC;}};
