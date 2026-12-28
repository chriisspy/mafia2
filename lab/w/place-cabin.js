/* THE INSIDE OF THE TOWN'S CABINS, FOR THE REAL GAME (23 Dec 2026), ?town=cabin. Chris: "the cabin interiors are the old ones".
   One room for all ten cabins: the game (w3rooms.js) says which cabin and which of his room styles, HERE_.game({key, look, red}) builds it, out of the very things of the test cabins
   (looks3d.js: his own wallpapers, floors, beds, desks), seen the way those are seen: the near walls cut low (inside.js roomShow).
   The game's map of a cabin lies on it 1:1: 3D x = game x + 310, z = game y + 431. The floor is 10 blocks wide and 8 deep, the door block in the middle of the front wall. */
const CBN={x:20,z:31,w:10,d:8,door:5,key:null,look:'Classic'};
const CBN_PIC={Classic:'Fish picture',Midnight:'Shapes picture'};
WAYS.cabin=[];ARRIVE.cabin={};
goOut=()=>{};doorAt=()=>null;   /* the way out is the game's own door */
{const RED=()=>{const L=LOOKS.find(r=>r.n==='Classic').S;return{a:L.P[4][0],b:L.P[4][1],c:L.B[0],d:L.A[2]};};
 /* his Classic bed under a red checked blanket. X, Z: across and along the bed */
 const redBed=(ox,oz)=>{const q=RED(),B=IT('Classic bed').bigs[0].cells;for(const[a,h,c,id]of B){const i=ci(ox+a,1+h,oz+c),b=need(W[i]);W[i]=need(derive('CbR'+b,b,(x,y,z)=>{const v=M[b].c[y<<8|z<<4|x],n=M[b].n[y<<8|z<<4|x],X=a*16+x,Z=c*16+z,Y=h*16+y;if(!v)return 0;const px=Math.min(X,31-X);
   if(Z<14||Z>42||Y<5||px<2&&Y<9)return[v,n];const u=X%10,w=Z%10,p=u<4,r=w<4;return u===7||w===7?q.c:p&&r?q.d:p||r?q.b:Y<9?q.b:q.a;},{}));}};
 /* the town's own bookshelf and drawers, in the wood of this style: every brown cube takes the shade of his furniture that is as light as it is */
 const wooden=(L,R)=>{const S=R.S.W.map(c=>Array.isArray(c)?c:[c,0]);for(const i of L||[]){const id=need(W[i]),m=M[id];W[i]=need(derive('CbW'+R.n+'|'+id,id,(x,y,z)=>{const v=y<<8|z<<4|x,c=m.c[v],n=m.n[v];if(!c)return 0;const p=inBox(n)?pal2At(n,c):PAL[c],[a,g,b]=p;if(emOf(c)||a<g+12||g<b-4||a-b<34)return[c,n];const l=a*.3+g*.59+b*.11;return S[l>150?0:l>112?1:l>74?2:3];},{}));}};
 const dressCabin=(n,red)=>{const R=LOOKS.find(r=>r.n===n)||LOOKS[0];n=R.n;const ox=CBN.x,oz=CBN.z,w=CBN.w,d=CBN.d,cap=n==='Captain',tem=n==='Temple',hau=n==='Haunted',put=(s,x,y,z,r)=>{const it=IT(s);if(!it||!place(it,ox+x,y,oz+z,r||0))console.warn('cabin',n,s,x,y,z);},my=(s,...a)=>put(n+' '+s,...a);
  const tint=[];W.fill(0);OBJ.fill(0);COV.clear();ROOM=null;WS=W;const V=(s,x,y,z)=>{W[ci(ox+x,y,oz+z)]=need(pickId(IT(s),ox+x,y,oz+z,0));},fl=n+' floor';
  for(let z=-1;z<=d;z++)for(let x=-1;x<=w;x++){const e=x<0||z<0||x===w||z===d;V(e?'Floor boards':fl,x,0,z);if(e)for(let y=1;y<4;y++)V('Plank',x,y,z);}
  const win=(x,z,r)=>{for(let a=0;a<(cap?2:1);a++)for(let y=2;y<4;y++)W[ci(ox+x+a,y,oz+z)]=0;my('wall window',r===2&&cap?x+1:x,2,z,r);},wx=cap?[2,6]:[3,6];for(const x of wx)win(x,-1,0);
  for(let y=1;y<3;y++)W[ci(ox+CBN.door,y,oz+d)]=0;put('Door',CBN.door,1,d);
  const side=(X,Z,s)=>{for(let y=1;y<4;y++){const j=ci(ox+X,y,oz+Z),c=(COV.get(j)||Z5).slice();c[s]=R.wall;COV.set(j,c);}};for(let x=0;x<w;x++){side(x,-1,3);side(x,d,2);}for(let z=0;z<d;z++){side(-1,z,1);side(w,z,0);}
  const lay=(s,x0,x1,z0,z1)=>{for(let x=x0;x<=x1;x++)for(let z=z0;z<=z1;z++)COV.set(ci(ox+x,0,oz+z),[0,0,0,0,s]);};
  /* along the back, where his pictures have them */
  my(cap?'stove':'fireplace',0,1,0);my('bedside table',3,1,0);my(cap?'lantern':'lamp',3,2,0);my('bed',4,1,0);my('bedside table',6,1,0);my(cap?'lantern':'lamp',6,2,0);
  const wood=(...q)=>tint.push(...place(IT(q[0]),ox+q[1],1,oz+q[2],q[3]||0)||[]);
  if(cap){put('Barrel',2,1,0);my('floor lantern',7,1,0);wood('Chest of drawers',8,0);put('Barrel',9,1,0);put('Sea map',8,2,0);put('Captain chest',4,1,3);put('Captain side table',9,1,2,3);put('Ship in a bottle',9,2,2,3);put('Hammock bed',6,1,7);put('Ship wheel',0,2,5,1);}
  else{my('floor lamp',7,1,0);my('plant',9,1,0);wood('Bookshelf',2,0);wood('Chest of drawers',8,0);put(hau?'Candles':tem?'Little crystals':'Vase of flowers',8,2,0);
    if(tem){put('Temple crystal',9,1,2);put('Little crystals',8,2,4);}else put('Pile of books',9,1,2,3);
    if(hau){put('Haunted portrait',0,2,5,1);put('Right cobweb',9,3,0);put('Cobweb',2,3,0);}else if(!tem)put(CBN_PIC[n]||'Sunset picture',0,2,5,1);}
  /* his wardrobe on the left, the desk on the right, the armchair by the door */
  my('wardrobe',0,1,3,1);my('desk',8,1,4);put({Haunted:'Haunted computer',Temple:'Temple computer',Captain:'Captain computer'}[n]||'Old computer',9,2,4);my('desk chair',9,1,5,2);my('armchair',0,1,7,1);
  lay(red?SKN.get('Green rug'):R.rug,3,6,4,5);lay(R.mat,4,6,7,7);
  for(let k=0;k<2;k++)for(let y=0;y<5;y++)for(let z=-1;z<=d;z++)for(let x=-1;x<=w;x++)reshape(ox+x,y,oz+z);
  wooden(tint,R);if(red)redBed(ox+4,oz);   /* last: a block that looks round again goes back to its own colours */
  const plan=new Set();for(let z=0;z<d;z++)for(let x=0;x<w;x++)plan.add(cc(ox+x,oz+z));
  ROOM={f:0,plan,was:null,lamp0:hau?[.7,1.12,.68,0,0,0]:tem?[.7,1.02,1.24,0,0,0]:0};WS=WR;roomShow();for(const i of COV.keys())reshape(i%GX,(i/COLS)|0,((i/GX)|0)%GZ);roomShow();findLights();V3.touch(false);};
 {const f=findLights;findLights=function(){f();if(ROOM)ROOM.lamp=ROOM.lamp0;};}
 HERE_.build=()=>{me.x=CBN.x*16+88;me.z=621;me.y=16;me.hx=0;me.hz=-1;cabinsInit();dressCabin(CBN.look);};
 /* what the game says is in there: built again only when it is another cabin or another style */
 HERE_.game=S=>{if(CBN.key===S.key)return;CBN.key=S.key;CBN.look=S.look;parts.length=0;dressCabin(S.look,S.red);};}
HERE_.folk=()=>{};
/* the floor is flat: nothing that stands on it is climbed, and the low walls are walls. Pushed against the wall right beside the door you slip into it */
{const t=tryMove;tryMove=(nx,nz)=>{const[x,y,z]=[me.x,me.y,me.z];const q=408-x,b=()=>nz>z+.2&&z>615&&Math.abs(q)>.5&&Math.abs(q)<15&&t(x+Math.sign(q)*Math.min(1.2,Math.abs(q)),z);if(!t(nx,nz))return b();if(me.y>y+2||me.y<y-4){me.x=x;me.y=y;me.z=z;return b();}return true;};}
