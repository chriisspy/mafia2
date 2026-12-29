/* MAFIA 2 island builder test: going inside (22 Dec 2026).
   Chris: "when you walk to the door opens, there's an animation, the player walks inside, and then there's a whole new scene inside where they can change the interior".
   The inside is the real inside of whatever was built: the same walls, windows and doors, seen on their own with the roof off and the near walls cut low.
   So any house anybody builds, big or small, has an inside the moment it has walls, a roof and a door. */

const SOLIDK=id=>{const m=id&&M[id];return!!m&&!!(m.full||m.op||m.fam==='r'||m.fam==='p'||m.wall!==undefined);};
const COLS=GX*GZ,cc=(x,z)=>x+GX*z,E8=[[-1,0],[1,0],[0,-1],[0,1],[-1,-1],[1,-1],[-1,1],[1,1]];
/* is there something over this spot? */
const covered=(x,y,z)=>{for(let k=y+1;k<GY;k++)if(at(x,k,z))return true;return false;};
/* the room on one side of a door: every spot you can get to without going through a door. It is only a room if all of it has a roof over it */
function floodRoom(x,y,z,out){if(x<0||z<0||x>=GX||z>=GZ||out.has(cc(x,z)))return true;const seen=new Set(),st=[[x,z]];
  while(st.length){const[a,b]=st.pop(),k=cc(a,b);if(seen.has(k))continue;const id=at(a,y,b);if(id&&SOLIDK(id))continue;if(a<=0||b<=0||a>=GX-1||b>=GZ-1||!covered(a,y,b)||seen.size>500)return false;seen.add(k);for(let i=0;i<4;i++)st.push([a+E8[i][0],b+E8[i][1]]);}
  if(!seen.size)return false;for(const k of seen)out.add(k);return true;}
const isDoor=id=>!!id&&!!M[id].op&&!!M[id].op.d;
const doorBase=(x,y,z)=>{while(y>0&&isDoor(at(x,y,z))&&M[at(x,y,z)].op.top)y--;return y;};
/* the whole inside, through its inner doors too */
function findRoom(x,y,z,dx,dz){const plan=new Set();if(!floodRoom(x+dx,y,z+dz,plan))return null;const f=y-1;grow(plan,f);return{f,plan};}
function grow(plan,f){for(let again=true;again;){again=false;for(const k of[...plan])for(let i=0;i<4;i++){const x=k%GX+E8[i][0],z=(k/GX|0)+E8[i][1];if(!isDoor(at(x,f+1,z)))continue;const X=x+E8[i][0],Z=z+E8[i][1];if(plan.has(cc(X,Z)))continue;if(floodRoom(X,f+1,Z,plan))again=true;}}}

/* ---------- what is on show: W is the world, WS is what you see of it. Outside they are the same thing ---------- */
const WR=new Uint16Array(W.length);let sig='';
/* which sides of a room are between you and it, from where the camera is */
const nearDirs=()=>{const tx=-yaw.s,tz=yaw.c;return[[-1,0],[1,0],[0,-1],[0,1]].map(d=>d[0]*tx+d[1]*tz>.12);};
/* a house nobody has laid a floor in shows plain boards, not grass */
const RAW=new Set();for(const n of['Grass','Sand','Dirt','Path'])try{const it=IT(n);for(const id of(it.vars||[]).concat(it.ids))if(id)RAW.add(baseOf(id));}catch(e){}
function roomShow(){const R=ROOM,f=R.f,H=R.h||3,N=nearDirs();sig=N.join();WR.fill(0);const ring=R.ring=new Set(),inn=(x,z)=>x>=0&&z>=0&&x<GX&&z<GZ&&R.plan.has(cc(x,z));
  /* while you hold the paint, a wall between two rooms stands up so you can get at it */
  const pt=mode==='build'&&ITEMS[cur].skin&&!ITEMS[cur].rug;
  for(const k of R.plan){const x=k%GX,z=k/GX|0;for(const[a,b]of E8){const q=cc(x+a,z+b);if(!R.plan.has(q))ring.add(q);}for(let y=f;y<=f+H&&y<GY;y++){const id=W[ci(x,y,z)];WR[ci(x,y,z)]=y===f+H&&id&&SOLIDK(id)?0:y===f&&id&&RAW.has(baseOf(id))&&!(COV.get(ci(x,y,z))||Z5)[4]?need(ID['Floor boards']||IT('Floor boards').ids[0]):id;}}
  const hide=new Set(),wall=new Map(),mid=new Map();
  for(const k of ring){const x=k%GX,z=k/GX|0;let near=false,far=false,top=0;
    for(let i=0;i<4;i++)if(inn(x-E8[i][0],z-E8[i][1])){if(N[i])near=true;else far=true;}
    if(!near&&!far)for(let i=4;i<8;i++)if(inn(x-E8[i][0],z-E8[i][1])&&(N[E8[i][0]<0?0:1]||N[E8[i][1]<0?2:3]))near=true;
    for(let y=f+H;y>f&&!top;y--){const id=at(x,y,z);if(id&&SOLIDK(id)&&M[id].fam===undefined)top=y;}if(!top)continue;wall.set(k,top);if(near&&!(far&&pt))hide.add(k);mid.set(k,E8.slice(0,4).some(([a,b])=>inn(x+a,z+b)));}
  /* where walls meet, the piece in the middle does what the pieces on both sides of it do */
  const low=(x,z)=>!wall.has(cc(x,z))||hide.has(cc(x,z)),flip=[];for(const k of wall.keys()){const x=k%GX,z=k/GX|0;for(const[a,b]of[[1,0],[0,1]]){const u=low(x+a,z+b),v=low(x-a,z-b),side=wall.has(cc(x+a,z+b))&&wall.has(cc(x-a,z-b));if(side&&u&&v&&!hide.has(k)&&!pt)flip.push([k,1]);else if(!u&&!v&&hide.has(k)&&!mid.get(k))flip.push([k,0]);}}
  for(const[k,h]of flip)h?hide.add(k):hide.delete(k);
  /* whatever hangs on a wall that is cut away goes with it */
  for(const k of R.plan){const x=k%GX,z=k/GX|0;for(let y=f+1;y<=f+H;y++){const i=ci(x,y,z),id=WR[i];if(!id)continue;const b=baseOf(id);if(!M[b].mount)continue;const d=BACK[M[b].rot|0];if(hide.has(cc(x+d[0],z+d[1])))WR[i]=0;}}
  for(const[k,top]of wall){const x=k%GX,z=k/GX|0,door=isDoor(at(x,f+1,z));WR[ci(x,f,z)]=need(X_BASE);
    if(hide.has(k)){if(door){let out=true;for(let i=0;i<4;i++)if(inn(x+E8[i][0],z+E8[i][1])&&inn(x-E8[i][0],z-E8[i][1]))out=false;WR[ci(x,f,z)]=out?need(X_STEP):W[ci(x,f,z)]||need(X_BASE);}else{const id=bareId(x,f+1,z);if(id)WR[ci(x,f+1,z)]=need(stubOf(id));}continue;}
    if(door&&W[ci(x,f,z)])WR[ci(x,f,z)]=W[ci(x,f,z)];
    /* the ends where it meets a wall that is cut away are sliced clean, like its top */
    let e=0;for(let i=0;i<4;i++){const q=cc(x+E8[i][0],z+E8[i][1]);if(N[i]&&!inn(x+E8[i][0],z+E8[i][1])&&(!wall.has(q)||hide.has(q)))e|=1<<i;}
    for(let y=f+1;y<=top;y++){const id=bareId(x,y,z);if(id)WR[ci(x,y,z)]=need(capOf(id,e|(y===top?16:0)));}}}
/* the block as it is without the roof cutting into it */
const bareId=(x,y,z)=>{const id=at(x,y,z);return id?shapeOf(baseOf(id),x,y,z,1):0;};
/* a wall sliced off at the top or at an end, and one cut right down so you can see over it */
const capOf=(id,e)=>e?derive('Q'+id+'|'+e,id,(x,y,z)=>{const c=M[id].gen(x,y,z);return c&&((e&16&&y===15)||(e&1&&x===0)||(e&2&&x===15)||(e&4&&z===0)||(e&8&&z===15))?CAPC:c;},{}):id;
const stubOf=id=>derive('Z'+id,id,(X,Y,Z)=>Y>3?0:Y===3?CAPC:M[id].gen(X,Y,Z),{});
const inRoomCell=(x,y,z)=>ROOM&&x>=0&&z>=0&&x<GX&&z<GZ&&y>=ROOM.f&&y<=ROOM.f+(ROOM.h||3)&&(ROOM.plan.has(cc(x,z))||(ROOM.ring.has(cc(x,z))&&y>ROOM.f));
/* something was built or broken in here: a new wall takes its spot out of the room, a broken one gives it back */
function roomFix(){const R=ROOM;if(!R)return;const f=R.f,all=new Set([...R.plan,...(R.was||[])]);for(const k of R.ring){const x=k%GX,z=k/GX|0,id=at(x,f+1,z);if(!id&&covered(x,f+1,z)&&E8.slice(0,4).some(([a,b])=>R.plan.has(cc(x+a,z+b))))all.add(k);}
  const p=new Set();for(const k of all){const id=at(k%GX,f+1,k/GX|0);if(!(id&&SOLIDK(id)))p.add(k);}R.plan=p;R.was=all;grow(R.plan,f);roomShow();}
function roomBounds(){let x0=99,z0=99,x1=0,z1=0;for(const k of ROOM.plan){const x=k%GX,z=k/GX|0;x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,z);z1=Math.max(z1,z);}const f=ROOM.f,P=[];for(const x of[x0-1,x1+2])for(const z of[z0-1,z1+2])for(const y of[f,f+(ROOM.h||3)+1])P.push(proj(x*16,y*16,z*16));
  return[Math.min(...P.map(p=>p[0])),Math.max(...P.map(p=>p[0])),Math.min(...P.map(p=>p[1])),Math.max(...P.map(p=>p[1]))];}

/* ---------- in and out ---------- */
let TRIP=null,OUT=null;
const irisC=document.createElement('canvas');irisC.id='iris';view.appendChild(irisC);irisC.style.cssText='position:absolute;left:0;top:0;pointer-events:none;display:none;z-index:30';
/* a round window of light that closes on you and opens again, in the game's own pixels */
function iris(k){if(k>=1){irisC.style.display='none';return;}const w=Math.ceil(vw)+1,h=Math.ceil(vh)+1;if(irisC.width!==w||irisC.height!==h){irisC.width=w;irisC.height=h;irisC.style.width=w*SC/dpr+'px';irisC.style.height=h*SC/dpr+'px';}irisC.style.display='block';
  const x=irisC.getContext('2d'),p=proj(me.x,me.y+12,me.z),X=Math.round(p[0]-cam.rx),Y=Math.round(p[1]-cam.ry),R=Math.hypot(Math.max(X,w-X),Math.max(Y,h-Y))+2,r=k*k*(3-2*k)*R;x.clearRect(0,0,w,h);x.fillStyle='#000';
  for(let y=0;y<h;y++){const d=y-Y+.5;if(Math.abs(d)>=r){x.fillRect(0,y,w,1);continue;}const a=Math.round(Math.sqrt(r*r-d*d));x.fillRect(0,y,X-a,1);x.fillRect(X+a,y,w,1);}}
function doorSet(d,st){const i=ci(d.x,d.y,d.z),j=ci(d.x,d.y+1,d.z);if((DOPEN.get(i)|0)===st)return;for(const k of[i,j])st?DOPEN.set(k,st):DOPEN.delete(k);refresh([i,j],1);}
let creak=open=>{if(!AC)return;try{if(open){tone('triangle',150,210,.16,.07);tone('sawtooth',92,128,.2,.018,.02);hiss(.05,.1,'bandpass',1700,1.4);}else{tone('triangle',120,70,.09,.22);hiss(.06,.18,'lowpass',700);}}catch(e){}};
/* standing at a door and walking at it */
function doorAt(x,z){const cx_=x>>4,cz=z>>4,y0=Math.round(me.y)>>4;for(const y of[y0,y0+1])if(isDoor(at(cx_,y,cz)))return{x:cx_,y:doorBase(cx_,y,cz),z:cz};return null;}
function tryDoor(jx,jz){if(TRIP||mode!=='play')return false;let d=null;const X_=me.x+jx*7,Z_=me.z+jz*7;for(const q of[0,-6,6]){d=doorAt((X_-jz*q)|0,(Z_+jx*q)|0);if(d)break;}if(!d)return false;const m=M[at(d.x,d.y,d.z)].op,cx_=d.x*16+8,cz=d.z*16+8;
  /* which way through: across the wall it is in */
  const s=m.ax?Math.sign(cx_-me.x):Math.sign(cz-me.z),dx=m.ax?s:0,dz=m.ax?0:s;if(!s||(m.ax?jx*s:jz*s)<.35)return false;const off=m.ax?Math.abs(me.z-cz):Math.abs(me.x-cx_);if(off>14)return false;
  const X=d.x+dx,Z=d.z+dz;let to=null;if(ROOM){if(ROOM.plan.has(cc(X,Z)))to='through';else to='out';}else{const r=findRoom(d.x,d.y,d.z,dx,dz);to=r?'in':'through';if(r)d.room=r;}
  TRIP={d,dx,dz,to,t:0,ph:0,st:(m.ax?-dx:-dz)>0?1:-1,x0:me.x,z0:me.z};me.walk=false;me.hx=dx;me.hz=dz;creak(1);buzz(8);return true;}
const ease=k=>{k=clamp(k,0,1);return k*k*(3-2*k);};
function walkMe(a,b,k,t){me.x=a[0]+(b[0]-a[0])*k;me.z=a[1]+(b[1]-a[1])*k;me.walk=k<1;const g=groundAt(me.x,me.z,me.y);if(Math.abs(g-me.y)<10)me.y=g;if(me.walk&&(TRIP.sp=(TRIP.sp||0)-t)<=0){TRIP.sp=.24;sfx('step');}}
function stepTrip(dt){const T_=TRIP;if(!T_)return;T_.t+=dt*1.5;const d=T_.d,cx_=d.x*16+8,cz=d.z*16+8,A=[cx_-T_.dx*13,cz-T_.dz*13],B=[cx_+T_.dx*3,cz+T_.dz*3],C=[cx_+T_.dx*17,cz+T_.dz*17];
  /* 0: line up with the door while it swings open  1: walk into it, the light closes  2: the other side: light opens, out you step  3: it shuts behind you */
  if(T_.ph===0){doorSet(d,T_.st*Math.min(3,1+(T_.t/.09|0)));walkMe([T_.x0,T_.z0],A,ease(T_.t/.24),dt);if(T_.t>.32){T_.ph=1;T_.t=0;}return;}
  if(T_.ph===1){const k=T_.t/.36;if(T_.to==='through')walkMe(A,B,clamp(k,0,1),dt);else me.walk=false;if(T_.to==='through'){if(k>=1){T_.ph=2;T_.t=0;}return;}iris(1-clamp((k-.25)/.75,0,1));
    if(k>=1.12){if(T_.to==='in')goIn(d.room);else goOut();if(T_.next){T_.d=T_.next;T_.next=null;}const e=T_.d,Q=[e.x*16+8+T_.dx*17,e.z*16+8+T_.dz*17];doorSet(e,T_.st*3);T_.C=ROOM?freeSpot(Q[0],Q[1]):Q;T_.ph=2;T_.t=0;iris(0);}return;}
  if(T_.ph===2){const k=T_.t/.42;walkMe(B,T_.C||C,clamp(k-.1,0,1),dt);if(T_.to!=='through')iris(clamp(k*.85,0,1));if(k>=1.18){T_.ph=3;T_.t=0;iris(1);creak(0);}return;}
  doorSet(d,T_.st*Math.max(0,2-(T_.t/.07|0)));if(T_.t>.16){doorSet(d,0);TRIP=null;me.walk=false;}}
function goIn(r){OUT={yaw:yaw.t,tilt:tilt.t,zoom,mode:cam.mode,cx:cam.x.p-proj(me.x,me.y,me.z)[0],cy:cam.y.p-proj(me.x,me.y,me.z)[1]};if(r.swap)r.swap();ROOM=r;WS=WR;document.body.classList.add('inroom');roomShow();trims();viewRoom();parts.length=0;setCat(8);}
const bestZoom=()=>{const b=roomBounds(),pw=view.clientWidth*dpr,ph=view.clientHeight*dpr;return clamp(Math.floor(Math.min(pw*1.3/(b[1]-b[0]),ph*.9/(b[3]-b[2]))),Math.max(FREE?1:2,SC0-2),SC0+2)-SC0;};
/* as close as it can be with the whole room still on the screen */
function viewRoom(){yaw.t=yaw.p=wrap(yaw.p);yaw.v=0;cam.mode='follow';cam.zt=0;zoom=bestZoom();size();camSnap();}
function fitRoom(){const d=bestZoom()-zoomAt();if(d)setZoom(d);const h=camHome();cam.ax=h[0];cam.ay=h[1];if(mode==='build')cam.mode='build';}
/* somewhere to stand that is not inside the sofa */
const roomy=(x,z,y)=>{for(let h=2;h<26;h+=4)for(const a of[-4,0,4])if(solidW((x+a)|0,y+h,z|0))return false;return true;};
function freeSpot(x,z){const y=(ROOM.f+1)*16;if(ROOM.plan.has(cc(x>>4,z>>4))&&roomy(x,z,y))return[x,z];let b=null,bd=1e9;for(const k of ROOM.plan){const X=k%GX*16+8,Z=(k/GX|0)*16+8,d=Math.hypot(X-x,Z-z);if(d<bd&&roomy(X,Z,y)){bd=d;b=[X,Z];}}return b||[x,z];}
function unstick(){const p=freeSpot(me.x,me.z);if(p[0]!==me.x||p[1]!==me.z){me.x=p[0];me.z=p[1];me.y=groundAt(me.x,me.z,(ROOM.f+1)*16);}}
function goOut(){if(ROOM.back)ROOM.back();ROOM=null;WS=W;sig='';document.body.classList.remove('inroom');trims();cam.zt=0;zoom=OUT.zoom;setView(OUT.yaw,OUT.tilt);yaw.t=yaw.p;yaw.v=0;tilt.t=tilt.p;size();cam.mode=OUT.mode==='free'?'free':'follow';const p=proj(me.x,me.y,me.z);cam.x.p=cam.ax=p[0]+OUT.cx;cam.y.p=cam.ay=p[1]+OUT.cy;cam.x.v=cam.y.v=0;parts.length=0;setCat(0);if(saveT)saveNow();}
/* the white boards along the floor and the ceiling only show in a room: every painted side looks again */
function trims(){for(const i of COV.keys())reshape(i%GX,(i/COLS)|0,((i/GX)|0)%GZ);if(ROOM)roomShow();findLights();V3.touch(false);}
function setCat(c){cat=c;if(typeof drawTabs==='function'){drawTabs();if(ITEMS[cur].cat!==c&&ITEMS[cur].also!==c){let i=PARK?ITEMS.findIndex(it=>it.cat===c&&!lockOf(it)):-1;if(i<0)i=ITEMS.findIndex(it=>it.cat===c);if(i>=0){cur=i;rot=0;manual=false;}}shown=-1;}}
/* every frame: turn the camera past a corner and the walls that are now in the way go down, the others come up */
function roomStep(dt){stepTrip(dt);if(ROOM&&nearDirs().join()!==sig){roomShow();V3.touch(false);}
  /* walked out through a hole in the wall */
  if(ROOM&&!TRIP&&mode==='play'&&!inRoomCell(me.x>>4,ROOM.f+1,me.z>>4))goOut();}

/* ---------- painting: walls, floors, rugs ----------
   One tap fills the whole wall or the whole floor. Hold and drag and only the squares you touch change. */
const sideOf=(a,s)=>a===0?(s<0?0:1):a===2?(s<0?2:3):4,SDIR=[[-1,0],[1,0],[0,-1],[0,1]];
function coat(it,k){const h=k&&k.hit;if(!h)return null;let{x,y,z}=h;const id=at(x,y,z);if(!id)return null;
  if(it.skin&&!it.rug){if(k.a===1||!paintable(id)||ROOM&&y===ROOM.f)return null;return{x,y,z,s:sideOf(k.a,k.s)};}
  /* rugs and floors: the floor under your finger, or under the thing you tapped */
  while(y>0&&!M[at(x,y,z)].full)y--;if(ROOM&&y!==ROOM.f)return null;const m=M[at(x,y,z)];if(!m.full||(!ROOM&&(k.a!==1||m.wall!==undefined&&!it.rug)))return null;if(ROOM&&!ROOM.plan.has(cc(x,z)))return null;return{x,y,z,s:4};}
const covAt=(x,y,z,s)=>{const c=COV.get(ci(x,y,z));return c?c[s]:0;};
const wears=(it,c)=>it.skin?covAt(c.x,c.y,c.z,c.s)===it.skin:baseOf(at(c.x,c.y,c.z))===it.ids[0];
/* everywhere one tap reaches */
function coatFill(it,c){if(it.rug||(!it.skin&&!ROOM))return[c];const out=[],seen=new Set(),st=[c],was=it.skin?covAt(c.x,c.y,c.z,c.s):baseOf(at(c.x,c.y,c.z));
  const open=q=>{const[dx,dz]=SDIR[q.s],id=at(q.x+dx,q.y,q.z+dz);return ROOM?ROOM.plan.has(cc(q.x+dx,q.z+dz)):!(id&&M[id].full);};
  while(st.length&&out.length<400){const q=st.pop(),k=ci(q.x,q.y,q.z);if(!inG(q.x,q.y,q.z)||seen.has(k))continue;seen.add(k);const id=at(q.x,q.y,q.z);if(!id)continue;
    if(it.skin){if(!paintable(id)||covAt(q.x,q.y,q.z,q.s)!==was||!open(q)||(ROOM&&(q.y<=ROOM.f||q.y>ROOM.f+3)))continue;out.push(q);const u=q.s<2?[0,1]:[1,0];for(const[a,b,e]of[[u[0],0,u[1]],[-u[0],0,-u[1]],[0,1,0],[0,-1,0]])st.push({...q,x:q.x+a,y:q.y+b,z:q.z+e});}
    else{if(!ROOM.plan.has(cc(q.x,q.z))||baseOf(id)!==was)continue;out.push(q);for(let i=0;i<4;i++)st.push({...q,x:q.x+E8[i][0],z:q.z+E8[i][1]});}}
  return out;}
function doCoat(it,list,op){const cells=[];for(const c of list){if(wears(it,c))continue;const i=ci(c.x,c.y,c.z);op.push([i,W[i],OBJ[i],COV.get(i)]);
    if(it.skin){const v=(COV.get(i)||Z5).slice();v[c.s]=it.skin;COV.set(i,v);}else W[i]=need(it.ids[0]);cells.push(i);}
  if(!cells.length)return false;refresh(cells);sfx('place',it.mat);buzz(6);
  for(const c of list.slice(0,40)){const i=ci(c.x,c.y,c.z);flashes.push({S:null,L:[[c.x*16,c.y*16,c.z*16,WS[i]||W[i]]],ox:0,oy:0,oz:0,a:.34});}return true;}
/* a new piece of wall, or a window put into one, takes on the paint of the wall it joins */
function inherit(i,op){const x=i%GX,z=((i/GX)|0)%GZ,y=(i/COLS)|0,id=W[i];if(!id||!paintable(id))return;let v=(COV.get(i)||Z5).slice(),ch=false;for(let s=0;s<4;s++){if(v[s])continue;const u=s<2?[0,1]:[1,0];for(const[a,b,e]of[[u[0],0,u[1]],[-u[0],0,-u[1]],[0,1,0],[0,-1,0]]){const q=covAt(x+a,y+b,z+e,s);if(q&&!SK[q].rug){v[s]=q;ch=true;break;}}}if(ch)COV.set(i,v);}
/* windows and doors go into the wall you tap */
function cutIn(it,k){const h=k&&k.hit;if(!h||k.a===1)return null;const id=at(h.x,h.y,h.z);if(!id||!paintable(id))return null;let y=h.y;if(it.door){while(y>0&&(ROOM?y>ROOM.f+1:paintable(at(h.x,y-1,h.z))&&h.y-y<3))y--;if(!paintable(at(h.x,y+1,h.z)||0))return null;}return{x:h.x,y,z:h.z};}
function doCut(it,x,y,z,op){const cs=[ci(x,y,z)];if(it.door)cs.push(ci(x,y+1,z));if(cs.some(i=>!W[i]||!paintable(W[i])||OBJ[i])||(!it.door&&baseOf(W[cs[0]])===baseOf(pickId(it,x,y,z,0))))return false;landAll();const cv_=cs.map(i=>COV.get(i));
  for(const i of cs){op.push([i,W[i],OBJ[i],COV.get(i)]);W[i]=0;COV.delete(i);}const out=place(it,x,y,z,0,null);if(!out){for(let k=0;k<cs.length;k++){const q=op.pop();W[q[0]]=q[1];OBJ[q[0]]=q[2];if(q[3])COV.set(q[0],q[3]);}return false;}
  cs.forEach((i,k)=>{if(cv_[k])COV.set(i,cv_[k]);inherit(i);});refresh(cs);for(const i of cs)flashes.push({S:null,L:[[i%GX*16,((i/COLS)|0)*16,((i/GX)|0)%GZ*16,WS[i]||W[i]]],ox:0,oy:0,oz:0,a:.7});sfx('place',it.mat);buzz(8);cam.kick.v+=15;return true;}
function unCut(i,op){const o=OBJ[i],cs=[];if(o){for(let k=0;k<W.length;k++)if(OBJ[k]===o)cs.push(k);}else cs.push(i);const m=M[W[i]].op.m,w=WALLS[m],mat=M[W[i]].mat;for(const k of cs){const x=k%GX,z=((k/GX)|0)%GZ,y=(k/COLS)|0;debris(x,y,z,W[k],14);op.push([k,W[k],OBJ[k],COV.get(k)]);W[k]=need(w.ids[(hs(x,y*7+3,z)*w.ids.length)|0]);OBJ[k]=0;}refresh(cs);sfx('break',mat);buzz(10);cam.kick.v+=20;return true;}
/* what the wall or floor would look like, shown see-through before you tap */
let seeK='',seeL=[];
function coatSee(it,g){const k=[cur,g.x,g.y,g.z,g.s,V3.ver].join();if(k===seeK)return seeL;seeK=k;const s=sideOf(g.a,g.s),L=coatFill(it,{x:g.x,y:g.y,z:g.z,s});seeL=[];
  for(const c of L){if(seeL.length>=54)break;const i=ci(c.x,c.y,c.z),was=COV.get(i);let id;if(it.skin){const v=(was||Z5).slice();v[s]=it.skin;COV.set(i,v);id=shapeOf(baseOf(W[i]),c.x,c.y,c.z,1);was?COV.set(i,was):COV.delete(i);}else id=pickId(it,c.x,c.y,c.z,0);seeL.push([c.x*16,c.y*16,c.z*16,need(id)]);}return seeL;}
/* a wall with rooms on both sides of it, not one that holds the house up */
function innerWall(x,y,z){if(!ROOM||y<=ROOM.f||y>ROOM.f+3||!ROOM.ring.has(cc(x,z)))return false;const m=M[at(x,y,z)];if(!m||m.wall===undefined)return false;return E8.slice(0,4).every(([a,b])=>ROOM.plan.has(cc(x+a,z+b))||SOLIDK(at(x+a,ROOM.f+1,z+b)||0));}
