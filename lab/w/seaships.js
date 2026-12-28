/* MAFIA 2 island builder test: THE PIRATE SHIPS IN 3D (23 Dec 2026). Chris: "remove pirate ship battles with just the small ship, they should only be for the big pirate ships.
   we will need to make the pirate ships a lot smaller so it doesnt lag as bad".
   Three small models of tiny cubes (mafia2-art/town3d/make_seaships.py): the big ship you sail, a brig and a sloop that hunt her. The fight is the game's own (naval.js): the same hull points, harm, reload,
   the same tempers (broadside, across your bow, under your stern, the limp), made for the smaller ships. Nobody ever hunts your little boat. Nothing here pays anything: the server does that in the game. */
(()=>{
const S3=SEA3,W_=S3.wldTop,rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0];
const KIND_={
  blight:{v:86,acc:.75,coast:.35,turn:1,slide:1.7,ro:.42,stiff:3.2,hp:240,dmg:20,reload:3},
  sloop:{v:98,acc:.8,coast:.4,turn:1.55,slide:1.9,ro:.55,stiff:3.8,hp:420,keep:108,gap:5,dmg:6,round:3,heavy:4},
  brig:{v:80,acc:.6,coast:.35,turn:1.05,slide:1.6,ro:.42,stiff:3.2,hp:720,keep:122,gap:5.6,dmg:7,round:5,heavy:7}};
const F={ballV:225,ballT:.8,arc:15,rake:1.6,warn:1.25,range:190,his:182,keepOut:96,life:300,pairHp:300};
let SH=null,HOME_=null,next=0,kind=null,reload=0,hp=0,slow=0,lost=null,fled=false,sank=0,shots=[],th=0,hold=null,zoomed=0,puffT=0,kinds=null;
const foes=[],balls=[],flot=[],Q=new URLSearchParams(location.search).get('hunt');

/* ---------- the models ---------- */
const png=u=>new Promise((ok,no)=>{const im=new Image();im.onerror=no;im.onload=()=>{const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0);ok([x.getImageData(0,0,im.width,im.height).data,im.width]);};im.src=u+'?v='+VER_;});
/* The first three are here from the start. Every other ship (ships.json) is fetched the first time somebody asks for her (FLEET.KIND_.tide), made ready a little each time so nothing stops, and until then
   she is not there: whoever asked draws a cousin. The numbers of how she sails are her cousin's.
   THE RECKONING comes in parts, all in one picture: reck = as she is at the end, or reck-<hull><guns><rest>
     hull  o old planks, pale boards nailed on | p new planks | n new planks, copper bottom, gun ports | i the same with iron straps
     guns  0 to 4, in the order the game fits them
     rest  r iron ram, h harpoon gun, s golden spyglass, x no masts and sails, b black sails (in this order; leave out what she has not got)
   While hers is made ready Captain Blight's ship stands in.
   BLIGHT'S SHIP WHEN THE KRAKEN HAS BROKEN HER MASTS: blight-x = her with two stumps, blight-rig = only what came off, on the same spot (a second boat that tips over: B.s3={heel}) */
const FIRST_=['blight','brig','sloop'],LIKE_={tide:'blight',dead:'blight',reck:'blight',slip1:'blight',slip2:'blight',widow:'brig'},RECK_=/^reck-([opni])([0-4])(r?h?s?x?)(b?)$/,OFF_=/^blight-(x|rig)$/,ASKED=new Set();let SHEET_=null,RAW_=null;
const rest_=()=>new Promise(ok=>setTimeout(ok,12));
/* a picture into cubes. slow = a few thousandths of a second at a time */
async function cubes(k,j,slow){const[d,iw]=await png('island/ship-'+k+'.png'),T=new Uint8Array(j.w*j.h*j.d),row=[null],K=new Map(),wid=[];let t0=performance.now();
  const col=(r,g,b,f)=>{const key=((r<<16|g<<8|b)*4)+f;let n=K.get(key);if(!n){n=row.length;K.set(key,n);row.push([r,g,b,f===2?8:f===3?7:f]);   /* 1 shines warm, 7 in its own colour, 8 inside: no sea there */}return n;};
  for(let y=0;y<j.h;y++){const fx=y%j.cols*j.w,fy=(y/j.cols|0)*j.d;for(let z=0;z<j.d;z++)for(let x=0;x<j.w;x++){const o=((fy+z)*iw+fx+x)*4,a=d[o+3];if(!a)continue;T[x+j.w*(y+j.h*z)]=col(d[o],d[o+1],d[o+2],255-a);
      if(y>=j.water&&y<j.water+12)wid[z]=Math.max(wid[z]||0,Math.abs(x+.5-j.w/2));}
    if(slow&&performance.now()-t0>3){await rest_();t0=performance.now();}}
  /* her loose parts, under the floors: two dots for each run of cubes: which cube, how many and what to do, then the colour */
  const parts={};for(const p in j.parts||{}){const[at,n]=j.parts[p],L=new Uint32Array(n*3);for(let i=0;i<n;i++){const o=(j.at*iw+(at+i)*2)*4,u=d[o]<<16|d[o+1]<<8|d[o+2],how=u>>19&3;L[i*3]=u&0x7ffff;L[i*3+1]=(u>>21&7)+1;L[i*3+2]=how===3?0:col(d[o+4],d[o+5],d[o+6],how);if(slow&&i%4000===3999){await rest_();}}parts[p]=L;}
  return{T,row,wid,parts};}
/* the ship as the game wants her: her shape, her colours, her outline at the water, from the model itself */
function born(k,j,T,row,wid,guns,like){VMOD.push({w:j.w,h:j.h,d:j.d,T,hw:Math.max(...wid.filter(Boolean)),hd:j.d/2-3});VPAL.push(row);
  const rim=[];for(let z=0;z<j.d;z++)if(wid[z]&&(z%11===0||!wid[z-1]||!wid[z+1]))rim.push([wid[z],z-j.d/2],[-wid[z],z-j.d/2]);const zs=[...wid.keys()].filter(z=>wid[z]),hw=Math.max(...wid.filter(Boolean));
  KIND_[k]=Object.assign(KIND_[k]||{...KIND_[like],m:0},{k,m:VMOD.length-1,pal:VPAL.length-1,rim,hs:[7,12,18,26],low:j.water-2,L:j.d*.36,R:hw,w:hw*.8,hw,bow:zs[zs.length-1]-j.d/2,stern:j.d/2-zs[0],top:j.h,cy:22,seat:[j.wheel[0]-j.w/2,j.wheel[1],j.wheel[2]-j.d/2],pose:'',
    guns:guns.map(g=>[g[0]-j.w/2,g[1],g[2]-j.d/2,g[3]]),lamp:j.lamps[0]?[j.lamps[0][0]-j.w/2,j.lamps[0][1],j.lamps[0][2]-j.d/2,110,j.hue||0]:null});}
async function load(){SHEET_=await fetch('island/ships.json?v='+VER_).then(r=>r.json());
  for(const k of FIRST_){const j=SHEET_[k],c=await cubes(k,j);born(k,j,c.T,c.row,c.wid,j.guns);}
  loot_();kinds=KIND_;if(window.FLEET)FLEET.ready=true;}
/* WHAT A BEATEN SHIP LEAVES FLOATING (24 Dec 2026, Chris: "make them drop coins, make them drop loot"): a coin on its edge that turns, a crate with iron corners. They ride the waves like any boat (w3ship.js, loot) */
function loot_(){const row=[null,[122,61,18,0],[184,116,30,0],[224,160,44,0],[255,201,61,0],[255,219,107,7],[255,242,168,7],[62,39,49,0],[115,62,57,0],[150,98,58,0],[184,111,80,0],[214,150,98,0],[90,105,136,0],[139,155,180,0],[192,203,220,0]];VPAL.push(row);const pal=VPAL.length-1,
  S_=(k,m,o)=>{KIND_[k]={k,m,pal,rim:[],hs:[],guns:[],lamp:null,hp:1,v:1,acc:1,coast:1,turn:1,seat:[0,4,0],pose:'',cy:8,ro:1.6,stiff:9,w:4,bow:5,stern:5,...o};};
  S_('lcoin',volOf(13,13,3,6,1,put=>{for(let y=0;y<13;y++)for(let x=0;x<13;x++){const r=Math.hypot(x-6,y-6);if(r>6.4)continue;for(let z=0;z<3;z++)put(x,y,z,z===1?(r>5.3?2:3):r>5.3?(y>x?5:3):r>4.3?2:Math.abs(x-6)<=1&&Math.abs(y-6)<=3||Math.abs(y-6)>1&&Math.abs(y-6)<=3&&Math.abs(x-6)<=2?6:4);}}),{low:3,L:4,R:4});
  S_('lcrate',volOf(16,14,16,8,8,put=>{for(let y=0;y<14;y++)for(let z=0;z<16;z++)for(let x=0;x<16;x++){const ex=x===0||x===15,ey=y===0||y===13,ez=z===0||z===15;if(!(ex||ey||ez))continue;
    const a=ez?x:z,b=ey?z:y,n=ey?15:13,A=ey?x:a,edge=(x<2||x>13)+(y<2||y>11)+(z<2||z>13)>=2,corner=(x<3||x>12)&&(y<3||y>10)&&(z<3||z>12);
    put(x,y,z,corner?((x+y+z)%5===0?14:y>6?13:12):edge?(y>11?11:y<2?8:10):!ey&&Math.abs(A-2-(b-2)*11/9)<1.2?11:(b%4===0)?7:((A*3+b*7)%11===0?8:b%4===3?10:9));}}),{low:6,L:7,R:7,w:8,bow:8,stern:8});}
function reck_(k){const j=SHEET_.reck,q=RECK_.exec(k)||['','i','4','rhs',''],T=RAW_.T.slice(),lay=p=>{const L=RAW_.parts[p];if(L)for(let i=0;i<L.length;i+=3)T.fill(L[i+2],L[i],L[i]+L[i+1]);};
  if(q[1]!=='i')lay(q[1]);for(let i=1;i<=+q[2];i++)lay(i);if(q[3].includes('x'))lay('x');for(const f of q[3])if(f!=='x'&&!(f==='s'&&q[3].includes('x')))lay(f);
  born(k,j,T,q[4]?dye_(RAW_.row):RAW_.row,RAW_.wid,j.guns.slice(0,+q[2]),'blight');}
async function snap_(){const j=SHEET_['blight-x'],[d]=await png('island/ship-blight-x.png'),B=KIND_.blight,G=VMOD[B.m],row=VPAL[B.pal].slice(),X=G.T.slice(),off=new Uint8Array(X.length);
  for(let i=0;i<j.n;i++){const o=i*8,u=d[o]<<16|d[o+1]<<8|d[o+2],p=u&0x7ffff,l=(u>>21&7)+1,c=[d[o+4],d[o+5],d[o+6],[0,1,8][u>>19&3]];let v=0;if((u>>19&3)!==3){v=row.findIndex(q=>q&&q.join()===c.join());if(v<0)v=row.push(c)-1;}else off.set(G.T.subarray(p,p+l),p);X.fill(v,p,p+l);}
  VPAL.push(row);const pal=VPAL.length-1;for(const[k,T,o]of[['blight-x',X,{pal}],['blight-rig',off,{rim:[],guns:[],lamp:null}]]){VMOD.push({...G,T,deck:null});KIND_[k]={...B,k,m:VMOD.length-1,...o};}}
async function want(k){if(OFF_.test(k)){ASKED.add('blight-x').add('blight-rig');return snap_().catch(()=>setTimeout(()=>{ASKED.delete('blight-x');ASKED.delete('blight-rig');},8000));}const b=k.startsWith('reck')?'reck':k;ASKED.add(k);try{if(b==='reck'){if(!RAW_)RAW_=cubes('reck',SHEET_.reck,1);RAW_=await RAW_;reck_(k);}else{const j=SHEET_[k],c=await cubes(k,j,1);born(k,j,c.T,c.row,c.wid,j.guns,LIKE_[k]);}}
  catch(e){if(b==='reck')RAW_=null;setTimeout(()=>ASKED.delete(k),8000);}}
/* any list of her colours with her sails dyed black */
const dye_=row=>row.map(c=>{const t=c&&SHEET_.reck.dye[(c[0]<<16|c[1]<<8|c[2]).toString(16).padStart(6,'0')];return t?[parseInt(t.slice(0,2),16),parseInt(t.slice(2,4),16),parseInt(t.slice(4),16),c[3]]:c;});
/* what the game reads: asking is what fetches her */
const KINDS_=new Proxy(KIND_,{get(t,k){const o=t[k];if(o||typeof k!=='string'||!SHEET_)return o;if(OFF_.test(k)){if(SHEET_['blight-x']&&t.blight.m&&!ASKED.has(k))want(k);return k==='blight-x'?t.blight:o;}const r=RECK_.test(k);if(!r&&!SHEET_[k]||r&&!SHEET_.reck||!r&&!LIKE_[k])return o;if(!ASKED.has(k))want(k);return r||k==='reck'?t.blight:o;}});
const make=(k,x,z,a)=>{const S=KIND_[k];return{m:S.m,pal:S.pal,S,boat:1,x,y:SEA-S.low,z,a,sp:0,av:0,kx:0,kz:0,ph:0,pit:0,rol:0,hp:0,hr:0,out:()=>null};};

/* ---------- aboard, and off again ---------- */
ACT_ICO.ship=['....RRR...','....KRR...','.WWWKWWW..','.WWWKWWWW.','.WWWKWWWW.','.SSSKSSS..','O...K....O','OOOOOOOOOO','.oOOOOOOo.','..oooooo..'];
const gapTo=(v,x,z)=>{const l=locOf(v,x,z),S=v.S;return Math.hypot(Math.max(0,Math.abs(l[0])-S.w),Math.max(0,l[1]-S.bow,-S.stern-l[1]));};
function board(){const B=S3.B;audio();buzz(8);sfx('step');cam.mode='follow';DRV=null;S3.hop(()=>W_(SH),()=>{DRV=SH;me.ride=2;SH.sp=0;SH.av=0;const i=VEH.indexOf(B);if(i>=0)VEH.splice(i,1);B.kx=B.kz=B.sp=0;hp=KIND_.blight.hp;sfx('step');if(!next)soon(Q?3:20,Q?4:32);if((cam.zt||SC)>zLo()){zoomed=1;ZOOM0--;setZoom(-1);}});}
/* her little boat is let down at her side */
function beside(){if(!SH||Math.abs(SH.sp)>26||foes.length)return null;for(const s of[1,-1]){const p=wldOf(SH,s*(SH.S.hw+16),-12);if(!S3.hitB(p[0],p[1],SH.a))return p;}return null;}
function leave(){const p=beside(),B=S3.B;if(!p)return;B.x=p[0];B.z=p[1];B.a=SH.a;B.y=8;B.sp=B.kx=B.kz=B.av=0;if(!VEH.includes(B))VEH.push(B);DRV=null;SH.sp=0;SH.glow=null;S3.hop(()=>W_(B),()=>{DRV=B;me.ride=2;splashAt(B.x,B.z,8);snd('splash',{vol:.2,rate:1.3,x:B.x,z:B.z});if(zoomed){zoomed=0;ZOOM0++;setZoom(1);}});}

/* ---------- sounds: the game's own cannon, layered: a deep thump, the body, the crack, a long tail ---------- */
const far=(x,z)=>clamp(1-Math.hypot(x-me.x,z-me.z)/520,0,1);
const boom=(v,low)=>{if(!AC||v<=.02)return;const d=rnd(-4,4);tone('sine',(low?44:52)+d,22,.7,.17*v);tone('sawtooth',74+d,28,.42,.04*v);hiss(.5,.12*v,'lowpass',low?480:760);if(!low)hiss(.09,.06*v,'highpass',2800);hiss(1.3,.03*v,'lowpass',260,.8,.07);};
const crack=v=>{if(!AC||v<=.02)return;tone('sine',42,24,.32,.12*v);tone('square',115,40,.18,.035*v);hiss(.26,.09*v,'bandpass',1400);if(!snd('wood_hit',{vol:.5*v,rate:.8}))hiss(.06,.05*v,'highpass',3600);};
const horn=n=>{if(!AC)return;for(const[f,t]of n?[[55,0],[41,0],[52,1.7],[39,1.7]]:[[73,0],[69,.9]])tone('sawtooth',f,f*.97,1.4,.028,t);};
const drum=()=>{if(AC)for(let i=0;i<6;i++)tone('triangle',66,50,.14,.035+i*.008,i*.16);};

/* ---------- smoke, fire, splinters ---------- */
const room=()=>parts.length<300;
const smoke=(x,y,z,n,dk,v)=>{for(let i=0;i<n&&room();i++){const c=dk?pick([[64,60,78],[88,84,100],[46,44,60]]):pick([[214,214,224],[238,238,242],[178,180,196]]),l=.7+Math.random()*.7;parts.push({x:x+rnd(-3,3),y:y+rnd(-2,2),z:z+rnd(-3,3),vx:(v?v[0]:0)*rnd(.4,1.1)+rnd(-5,8),vy:rnd(4,14),vz:(v?v[1]:0)*rnd(.4,1.1)+rnd(-5,5),drag:2.2,g:0,l,L:l,f:.4,c,s:3,grow:4,soft:1,mix:.85,bias:14});}};
const fire=(x,y,z,n)=>{for(let i=0;i<n&&room();i++)parts.push({x:x+rnd(-3,3),y,z:z+rnd(-3,3),vx:rnd(-4,4),vy:rnd(16,34),vz:rnd(-4,4),g:-20,l:rnd(.25,.5),f:.1,c:pick([[255,214,94],[255,150,60],[228,84,60]]),s:Math.random()<.5?2:1,bias:16,em:1});};
const chips=(x,y,z,n)=>{for(let i=0;i<n&&room();i++)parts.push({x,y,z,vx:rnd(-46,46),vy:rnd(24,74),vz:rnd(-46,46),g:180,l:rnd(.4,.8),f:.1,c:pick([[150,98,58],[196,140,86],[92,58,42],[255,214,140]]),s:Math.random()<.4?2:1,bias:14});};

/* ---------- where a ball goes ---------- */
const gunsOn=sd=>SH.S.guns.filter(g=>g[3]===sd),sideOf=(v,x,z)=>locOf(v,x,z)[0]>=0?1:-1;
function shotOf(v,g,t){const p=wldOf(v,g[0]+g[3]*2,g[2]),a=v.a+t,c=Math.cos(a)*g[3],s=-Math.sin(a)*g[3];return{p:[p[0],v.y+g[1],p[1]],ux:c,uz:s,vx:c*F.ballV+v.kx,vz:s*F.ballV+v.kz};}
const hgt=(y0,u)=>y0*(1-u)+SEA*u+F.arc*4*u*(1-u);
const onHull=(v,x,z,pad,dx=0,dz=0)=>{const l=locOf(v,x-dx,z-dz),S=v.S;if(l[1]>S.bow+pad||l[1]<-S.stern-pad)return false;const e=l[1]>S.bow*.45?1-(l[1]-S.bow*.45)/(S.bow*.6):1;return Math.abs(l[0])<S.hw*Math.max(.2,e)+pad;};
const live=f=>!f.sink&&!f.leave;
function path(g,t){const q=shotOf(SH,g,t),pts=[];let hit=false;for(let k=1;k<=26;k++){const u=k/26,s=u*F.ballT,x=q.p[0]+q.vx*s,z=q.p[2]+q.vz*s,y=hgt(q.p[1],u);pts.push([x,y,z]);if(u>.1&&y<SEA+30)for(const f of foes)if(live(f)&&onHull(f,x,z,2,f.kx*s,f.kz*s)){hit=true;break;}if(hit)break;}return{pts,hit};}
const nearest=()=>{let b=null,bd=1e9;for(const f of foes)if(live(f)){const d=Math.hypot(f.x-SH.x,f.z-SH.z);if(d<bd){bd=d;b=f;}}return b?{f:b,d:bd}:null;};
const SWING=.65;
/* the guns find him by themselves; hold the button and slide to swing them yourself (naval.js: "a lot easier to use and understand") */
function aim(dt){const N=nearest(),near_=N&&N.d<F.range*1.35,sd=hold?hold.sd:near_?sideOf(SH,N.f.x,N.f.z):0;aim.sd=sd;if(!sd){aim.on=null;th*=.9;return;}const G=gunsOn(sd),g0=G[G.length>>1];
  if(hold&&hold.moved)th=hold.th;else if(N){let best=th,bs=1e9;for(let i=0;i<=14;i++){const t=-SWING+SWING*2*i/14,P=path(g0,t),e=P.pts[P.pts.length-1],s=P.hit?Math.abs(t):10+Math.hypot(e[0]-N.f.x-N.f.kx*F.ballT,e[2]-N.f.z-N.f.kz*F.ballT);if(s<bs){bs=s;best=t;}}th+=(best-th)*Math.min(1,dt*7);}
  const ready=reload<=0;aim.on=sd;for(const g of G){const P=path(g,th),c=P.hit?[255,92,84]:[250,246,226];e=P.pts[P.pts.length-1],q=ready?c:c.map(v=>v*.6);P.pts.forEach((p,i)=>{if(i%3===1)dotA(p[0],p[1],p[2],q,2,dt);});/* where it comes down: a cross on him, or on the water */for(const[a,b]of[[0,0],[-3,-3],[3,3],[-3,3],[3,-3]])dotA(e[0]+a,e[1]+(P.hit?b:0),e[2]+(P.hit?0:b),q,2,dt);}}
const dotA=(x,y,z,c,s,dt)=>{if(parts.length<390)parts.push({x,y,z,vx:0,vy:0,vz:0,g:0,l:dt*1.6+.004,f:.0001,c,s,bias:30,em:1});};
function volley(){if(!SH||DRV!==SH||reload>0||lost||S3.busy||CUT)return;const N=nearest(),sd=hold?hold.sd:N?sideOf(SH,N.f.x,N.f.z):Math.cos(SH.a+HOME.yaw)>=0?1:-1;gunsOn(sd).forEach((g,i)=>shots.push({g,at:i*.13,th}));reload=KIND_.blight.reload;}
function fireBall(v,g,t,mine,to){const q=shotOf(v,g,t),b={x:q.p[0],y:q.p[1],z:q.p[2],y0:q.p[1],vx:q.vx,vz:q.vz,t:0,T:F.ballT,mine,from:v};if(to){b.T=F.warn;b.vx=(to.x-b.x)/b.T;b.vz=(to.z-b.z)/b.T;Object.assign(b,to,{x:q.p[0],z:q.p[2],to:[to.x,to.z]});const l=Math.hypot(b.vx,b.vz)||1;q.ux=b.vx/l;q.uz=b.vz/l;}balls.push(b);
  smoke(b.x+q.ux*5,b.y,b.z+q.uz*5,mine?7:4,false,[q.ux*46,q.uz*46]);if(room())parts.push({x:b.x+q.ux*5,y:b.y,z:b.z+q.uz*5,vx:0,vy:0,vz:0,g:0,l:.1,f:.02,c:[255,232,150],s:6,bias:26,em:1});fire(b.x+q.ux*6,b.y,b.z+q.uz*6,3);v.hr+=-g[3]*.02;}
function ballsStep(dt){for(let i=balls.length-1;i>=0;i--){const b=balls[i];b.t+=dt;const u=Math.min(1,b.t/b.T);b.x+=b.vx*dt;b.z+=b.vz*dt;b.y=hgt(b.y0,u);let gone=u>=1;
    if(b.mine){if(u>.1&&b.y<SEA+30)for(const f of foes)if(!f.sink&&onHull(f,b.x,b.z,2)){hurt(f,b);gone=2;break;}}
    else if(u>=1&&SH&&!lost&&DRV===SH&&onHull(SH,b.x,b.z,1)){ouch(b);gone=2;}
    if(gone){balls.splice(i,1);if(gone===true){splashAt(b.x,b.z,13);snd('splash',{vol:.2,rate:.9,x:b.x,z:b.z});}continue;}
    for(const[o,c,s]of[[0,[34,32,48],3],[.012,[90,88,110],2],[.03,[176,178,194],1]])dotB(b.x-b.vx*o,hgt(b.y0,clamp(u-o/b.T,0,1)),b.z-b.vz*o,c,s,dt);
    /* where his will come down: a ring that closes */
    if(b.to&&(performance.now()/90|0)%2){const r=3+9*(1-u);for(let k=0;k<8;k++){const a=k*.785;dotA(b.to[0]+Math.cos(a)*r,SEA+2+S3.seaH(b.to[0],b.to[1]),b.to[1]+Math.sin(a)*r,[255,108,92],1,dt);}}}}
const dotB=(x,y,z,c,s,dt)=>{if(parts.length<395)parts.push({x,y,z,vx:0,vy:0,vz:0,g:0,l:dt*1.6+.004,f:.0001,c,s,bias:10});};
const along=(v,x,z)=>Math.abs(Math.cos(Math.atan2(x-v.x,z-v.z)-v.a))>.82;
function hurt(f,b){const rk=along(f,SH.x,SH.z);f.hull-=KIND_.blight.dmg*(rk?F.rake:1);chips(b.x,b.y+3,b.z,rk?16:10);smoke(b.x,b.y+2,b.z,4,true);crack(far(b.x,b.z)*(rk?1:.75));cam.sh=Math.max(cam.sh||0,rk?.5:.28);f.hr+=sideOf(f,b.x,b.z)*-.05;f.shown=4;if(f.burn.length<3){const l=locOf(f,b.x,b.z);f.burn.push([l[0]*.5,l[1]*.8]);}
  if(f.hull<=0){f.sink=.001;sank++;f.heelTo=Math.random()<.5?-1:1;boom(.8,1);chips(f.x,24,f.z,22);smoke(f.x,26,f.z,9,true);cam.sh=.8;for(let i=0;i<16;i++){const p=wldOf(f,rnd(-14,14),rnd(-f.S.stern,f.S.bow)*.8);flot.push({x:p[0],z:p[1],vx:rnd(-9,9),vz:rnd(-9,9),l:rnd(9,15),n:1+(Math.random()*4|0),a:Math.random()*3.1,c:pick([[150,98,58],[112,72,50],[196,140,86]])});}}}
function ouch(b){const rk=b.from&&along(SH,b.from.x,b.from.z);hp-=b.dmg*(rk?F.rake:1);chips(b.x,20,b.z,rk?15:10);smoke(b.x,20,b.z,4,true);crack(1);cam.sh=Math.max(cam.sh||0,b.heavy?.7:.45);buzz(b.heavy?40:18);SH.hr+=sideOf(SH,b.x,b.z)*-.05;if(b.chain)slow=6;if(!SH.burn)SH.burn=[];if(SH.burn.length<3){const l=locOf(SH,b.x,b.z);SH.burn.push([l[0]*.5,l[1]*.7]);}if(hp<=0)lost={t:0};}

/* ---------- the hunters ---------- */
const soon=(a,b)=>{next=performance.now()+rnd(a,b)*1000;};
const isle=(x,z,m)=>{for(const k in S3.ISL){const o=S3.ISL[k],dx=x+S3.ORG[0]-o.at[0],dz=z+S3.ORG[1]-o.at[1];if(Math.abs(dx)<o.w/2+m&&Math.abs(dz)<o.h/2+m)return[dx,dz];}return null;};
const inFog=(x,z,m)=>{const X=x+S3.ORG[0],Z=z+S3.ORG[1];return X<m||Z<m||X>S3.MAPW-m||Z>S3.MAPH-m;};
function spawn(k){let x,z,a0=0;for(let n=0;n<24;n++){const a=Math.random()*6.283;x=SH.x+Math.sin(a)*400;z=SH.z+Math.cos(a)*400;a0=a+Math.PI;if(!isle(x,z,120)&&!inFog(x,z,640))break;if(n===23)return soon(8,14);}
  kind=k;sank=0;fled=false;const sh=k==='brig'?'brig':'sloop',one=(dx,dz,h)=>{const f=make(sh,x+dx,z+dz,a0);Object.assign(f,{foe:1,hull:h,hull0:h,mode:'close',modeT:4,age:0,fire:rnd(3,5),wind:0,burn:[],bt:0,shown:3,sp:40});f.el=bar();foes.push(f);VEH.push(f);};
  if(k==='pair'){const c=Math.cos(a0)*52,s=-Math.sin(a0)*52;one(c,s,F.pairHp);one(-c,-s,F.pairHp);foes[1].fire+=1.3;}else one(0,0,KIND_[sh].hp);horn(k!=='sloop');}
function steer(f,tx,tz,vm,dt,face){const S=f.S;/* round an island, never through it, and out of the fog at the edge */if(!f.leave){const I=isle(f.x,f.z,96);if(I){const l=Math.hypot(I[0],I[1])||1,sg=I[0]*(tz-f.z)-I[1]*(tx-f.x)>0?1:-1;tx=f.x+(I[0]/l*1.1-I[1]/l*sg)*160;tz=f.z+(I[1]/l*1.1+I[0]/l*sg)*160;face=null;}
    const X=clamp(tx+S3.ORG[0],620,S3.MAPW-620)-S3.ORG[0],Z=clamp(tz+S3.ORG[1],620,S3.MAPH-620)-S3.ORG[1];if(X!==tx||Z!==tz){tx=X;tz=Z;face=null;}}
  const want=face!=null?face:Math.atan2(tx-f.x,tz-f.z),da=wrap(want-f.a),tn=S.turn*(.45+.55*Math.min(1,Math.abs(f.sp)/50));f.av+=(clamp(da*3,-tn,tn)-f.av)*Math.min(1,dt*5);const vt=vm*Math.max(.35,Math.cos(da));f.sp+=(vt-f.sp)*(1-Math.exp(-dt*(vt>f.sp?S.acc:S.coast)));}
function his(f,type){const S=f.S,sd=sideOf(f,SH.x,SH.z),G=S.guns.filter(g=>g[3]===sd),n=type==='heavy'?S.heavy:type==='chain'?2:S.round,px=SH.x+SH.kx*F.warn*.9,pz=SH.z+SH.kz*F.warn*.9,wide=type==='heavy'?1.4:1;
  for(let i=0;i<n;i++){const v=rnd(-SH.S.stern+12,SH.S.bow-12),x=px+Math.sin(SH.a)*v+rnd(-7,7)*wide,z=pz+Math.cos(SH.a)*v+rnd(-7,7)*wide;fireBall(f,G[i%G.length],0,false,{x,z,dmg:type==='chain'?3:S.dmg+(type==='heavy'?2:0),chain:type==='chain',heavy:type==='heavy'});}
  boom(far(f.x,f.z)*.7,1);}
function hunt(f,dt){const S=f.S,k=f.hull/f.hull0;f.age+=dt;f.shown=Math.max(0,f.shown-dt);
  if(f.sink){f.sink+=dt;f.sp*=1-dt*.8;f.av*=1-dt;f.sunk=Math.min(70,Math.max(0,f.sink-.5)**1.7*5.2);f.heel=f.heelTo*Math.min(.62,f.sink*.2);f.dive=-Math.min(.34,f.sink*.1);if((f.bt-=dt)<0){f.bt=.11;const p=wldOf(f,rnd(-S.hw,S.hw),rnd(-S.stern,S.bow));if(f.sink<3.4){smoke(p[0],22,p[1],1,true);fire(p[0],20,p[1],1);}splashAt(p[0],p[1],3);}
    if(f.sink>2.6&&!f.burst){f.burst=1;splashAt(f.x,f.z,26);snd('splash',{vol:.4,rate:.55,x:f.x,z:f.z});}return f.sink<5.6;}
  if((f.bt-=dt)<0&&k<.7&&f.burn.length){f.bt=f.mode==='limp'?.09:.15;const b=pick(f.burn),p=wldOf(f,b[0],b[1]);smoke(p[0],24,p[1],1,k<.45);if(k<.45)fire(p[0],22,p[1],1);}
  const d=Math.hypot(SH.x-f.x,SH.z-f.z);if(!f.leave&&(DRV!==SH&&!CUT||f.age>F.life||lost)){f.leave=.001;fled=true;}
  if(f.leave){f.leave+=dt;steer(f,f.x*2-SH.x,f.z*2-SH.z,S.v,dt);return!(d>430||f.leave>14);}
  if(!f.limped&&k<.3){f.limped=1;f.mode='limp';f.modeT=rnd(6,8.5);}
  f.modeT-=dt;if(f.modeT<=0){const r=Math.random(),br=S.k==='brig'?.65:.45;f.mode=f.mode==='limp'?'broad':r<br?'broad':r<br+(1-br)/2?'cross':'stern';f.modeT=rnd(7,12);}
  const fx=Math.sin(SH.a),fz=Math.cos(SH.a),lx=SH.x+SH.kx*.8,lz=SH.z+SH.kz*.8,sd=sideOf(SH,f.x,f.z),sx=Math.cos(SH.a)*sd,sz=-Math.sin(SH.a)*sd;let px,pz,vm=S.v,face=null;
  if(f.mode==='limp'){px=f.x*2-SH.x;pz=f.z*2-SH.z;vm*=.5;}else if(f.mode==='cross'||f.mode==='stern'){const q=f.mode==='cross'?1:-1;px=lx+fx*S.keep*1.15*q+sx*22;pz=lz+fz*S.keep*1.15*q+sz*22;if(Math.hypot(px-f.x,pz-f.z)<42){f.mode='broad';f.modeT=rnd(5,8);}}
  else{px=lx+sx*S.keep;pz=lz+sz*S.keep;const dp=Math.hypot(px-f.x,pz-f.z);if(dp<48){/* the way round that is nearer */face=Math.cos(f.a-SH.a)>=0?SH.a:SH.a+Math.PI;vm=Math.max(36,Math.abs(SH.sp)+6);}else if(f.mode==='close'&&d<S.keep*1.6){f.mode='broad';f.modeT=rnd(6,10);}}
  for(const o of foes)if(o!==f&&!o.sink&&Math.hypot(o.x-f.x,o.z-f.z)<92){px+=(f.x-o.x)*.9;pz+=(f.z-o.z)*.9;}
  if(d<F.keepOut&&f.mode!=='limp')steer(f,f.x+(f.x-SH.x)*2,f.z+(f.z-SH.z)*2,S.v*.75,dt);else steer(f,px,pz,vm,dt,face);
  /* his guns, when you are off his side and in reach. Before a heavy volley: smoke along his side, and a drum */
  if(f.wind>0){f.wind-=dt;if(Math.random()<dt*14){const G=S.guns.filter(g=>g[3]===sideOf(f,SH.x,SH.z)),g=pick(G),p=wldOf(f,g[0],g[2]);smoke(p[0],f.y+g[1],p[1],1);fire(p[0],f.y+g[1],p[1],1);}if(f.wind<=0)his(f,'heavy');return true;}
  f.fire-=dt;if(f.fire<=0&&d<F.his&&Math.abs(Math.cos(Math.atan2(SH.x-f.x,SH.z-f.z)-f.a))<.5&&f.mode!=='limp'&&!lost){const r=Math.random();if(r<.22){f.wind=1.15;f.fire=S.gap*1.4+rnd(0,1.2);drum();}else{his(f,r<.42&&slow<=0?'chain':'round');f.fire=S.gap+rnd(0,1.2);}if(kind==='pair')f.fire*=1.4;}
  return true;}
/* two hulls never share the same water */
function apart(a,b,dt){const l=locOf(b,a.x,a.z),W=a.S.hw*(.6+.8*Math.abs(Math.sin(a.a-b.a)))+b.S.hw+2,H=(a.S.bow+a.S.stern)/2*(.35+.6*Math.abs(Math.cos(a.a-b.a)))+(b.S.bow+b.S.stern)/2;if(Math.abs(l[0])>=W||Math.abs(l[1])>=H)return;const u=W-Math.abs(l[0]),v=H-Math.abs(l[1]),k=Math.min(1,dt*6),p=u<v?wldOf(b,l[0]+Math.sign(l[0]||1)*u*k,l[1]):wldOf(b,l[0],l[1]+Math.sign(l[1]||1)*v*k);if(!S3.hitB(p[0],p[1],a.a,a.S)){a.x=p[0];a.z=p[1];}a.sp*=1-Math.min(.5,dt*3);if(a===DRV&&performance.now()-(a.kt||0)>600&&Math.hypot(a.kx,a.kz)>20){a.kt=performance.now();snd('wood_hit',{vol:.4,x:a.x,z:a.z});}}

/* in the real game only the models and the smoke are used: who fights whom, and what it costs, is the game's own (naval.js, w3sea.js) */
if(window.HOSTQ){window.FLEET={ready:false,KIND_:KINDS_,dye:dye_,fx:{smoke,fire,chips,dotA,dotB,splashAt}};load().catch(e=>console.warn('ships',e));return;}

/* ---------- how much hull is left: a small bar over each of them, and over you, only in a fight ---------- */
const css=document.createElement('style');css.textContent='.hull{position:absolute;left:0;top:0;image-rendering:pixelated;pointer-events:none;z-index:40}#gun{position:fixed;right:22px;bottom:calc(113px + env(safe-area-inset-bottom));width:84px;height:84px;display:none;place-items:center;z-index:5;touch-action:none}#gun.on{display:grid}#gun canvas{position:relative;width:60px;height:60px;image-rendering:pixelated}#gun::before{content:"";position:absolute;inset:0;background:var(--pb) 0 0/100% 100%;image-rendering:pixelated;opacity:.8}@media (max-height:480px){#gun{bottom:calc(22px + env(safe-area-inset-bottom))}}';document.head.append(css);
function bar(){const c=document.createElement('canvas');c.className='hull';c.width=30;c.height=5;document.getElementById('view').append(c);return c;}
function barDraw(el,v,k,c,on){if(!on){if(el.k!==-1){el.k=-1;el.style.visibility='hidden';}return;}const n=Math.max(0,Math.min(28,Math.ceil(k*28)));if(el.k!==n){el.k=n;el.style.visibility='';const x=el.getContext('2d');x.fillStyle='#181425';x.fillRect(0,0,30,5);x.fillStyle='#3a3558';x.fillRect(1,1,28,3);x.fillStyle=c[0];x.fillRect(1,1,n,3);x.fillStyle=c[1];x.fillRect(1,1,n,1);}
  const p=proj(v.x,v.y+v.S.top*.98,v.z);el.style.width=30*SC/dpr+'px';el.style.height=5*SC/dpr+'px';el.style.transform=`translate3d(${offX+Math.round((p[0]-15-cam.rx)*SC)/dpr}px,${offY+Math.round((p[1]-10-cam.ry)*SC)/dpr}px,0)`;}
let mine=null;

/* ---------- the cannon button ---------- */
const gun=document.createElement('button');gun.id='gun';gun.setAttribute('aria-label','Fire');const gc=document.createElement('canvas');gc.width=gc.height=14;gun.append(gc);(actB.parentNode||document.body).append(gun);
const CAN=['..........KKK.','........KKLSK.','......KKLSSSK.','....KKLSSSSK..','..KKLSSSSKK...','.KLSSSSsK.....','KSSSSssK......','KSSssKKKK.....','.KKKKOOooK....','..KOOKKKooK...','..KOKLSsKoK...','...KKSSsKK....','....KKKK......','..............'];
function gunDraw(){const k=reload>0?Math.floor((1-reload/KIND_.blight.reload)*14):14;if(gun.k===k)return;gun.k=k;const x=gc.getContext('2d');x.clearRect(0,0,14,14);rows(x,CAN,{K:'#161220',L:'#c4cce0',S:'#7d86a8',s:'#4a5070',O:'#c58a4a',o:'#7a4a2a'},0,0);if(k<14){x.globalCompositeOperation='source-atop';x.fillStyle='rgba(24,20,37,.62)';x.fillRect(0,0,14,14-k);x.globalCompositeOperation='source-over';}}
gun.addEventListener('pointerdown',e=>{e.preventDefault();audio();if(!SH||DRV!==SH)return;const N=nearest();hold={id:e.pointerId,x:e.clientX,th0:th,th,sd:N?sideOf(SH,N.f.x,N.f.z):aim.sd||(Math.cos(SH.a+HOME.yaw)>=0?1:-1)};try{gun.setPointerCapture(e.pointerId);}catch(_){}});
gun.addEventListener('pointermove',e=>{if(!hold||e.pointerId!==hold.id)return;const d=e.clientX-hold.x;if(Math.abs(d)>12)hold.moved=1;if(hold.moved){/* slide right, and they swing to the right of the screen */const w=toView(Math.cos(SH.a)*hold.sd,-Math.sin(SH.a)*hold.sd),o=toView(0,0),s=w[1]-o[1]>0?1:-1;hold.th=clamp(hold.th0+d/110*SWING*s,-SWING,SWING);}});
const letGo=e=>{if(!hold||e.pointerId!==hold.id)return;if(hold.moved)th=hold.th;volley();hold=null;};gun.addEventListener('pointerup',letGo);gun.addEventListener('pointercancel',()=>{hold=null;});
addEventListener('keydown',e=>{if((e.key===' '||e.key==='f')&&!e.repeat&&DRV===SH&&SH&&!TALK){e.preventDefault();audio();volley();}});

/* the camera holds the fight: her middle, a third of the way to the nearest of them */
{const h0=camHome;camHome=function(){if(!SH||DRV!==SH||ROOM)return h0();const v=proj(SH.x,26,SH.z),N=nearest();let x=v[0]+cam.lx*.7,y=v[1]+cam.ly*.7;camHome.k=(camHome.k||0)+((N&&N.d<330?.5*Math.min(1,(330-N.d)/110):0)-(camHome.k||0))*.03;if(N){camHome.p=proj(N.f.x,26,N.f.z);}if(camHome.p&&camHome.k>.002){x+=(camHome.p[0]-v[0])*camHome.k;y+=(camHome.p[1]-v[1])*camHome.k;}return[x-vw/2,y-vh*.47];};}

/* ---------- every frame ---------- */
function step(dt){const B=S3.B;if(!SH){if(!kinds||!TWN||S3.now!=='sea'&&!S3.at0)return;S3.at0=1;/* for this test she lies off the cay's own jetty. In the game she has a place of her own */SH=make('blight',628,800,-.7);SH.out=()=>{const p=beside();return p?{ic:'boat',go:leave}:null;};HOME_=[SH.x+S3.ORG[0],SH.z+S3.ORG[1],SH.a];VEH.push(SH);hp=KIND_.blight.hp;mine=bar();const o0=B.out;B.out=()=>SH&&DRV===B&&Math.abs(B.sp)<70&&gapTo(SH,B.x,B.z)<44?{ic:'ship',go:board}:o0();}
  const at=DRV===SH,now=performance.now();for(const v of VEH)if(v.S&&v!==DRV&&!v.foe){const k=Math.exp(-dt*2);v.kx*=k;v.kz*=k;v.sp*=k;v.av*=k;}
  if(at&&!foes.length&&!CUT&&!lost&&next&&now>next&&!isle(SH.x,SH.z,150)&&!inFog(SH.x,SH.z,700)){const r=Math.random();spawn(Q&&/^(sloop|pair|brig)$/.test(Q)?Q:r<.2?'brig':r<.45?'pair':'sloop');}
  reload=Math.max(0,reload-dt);slow=Math.max(0,slow-dt);SH.slow=(slow>0?.62:1)*(at&&hp<KIND_.blight.hp*.35?.75:1);
  for(let i=shots.length-1;i>=0;i--)if((shots[i].at-=dt)<=0){const s=shots.splice(i,1)[0];fireBall(SH,s.g,s.th+rnd(-.03,.03),true);boom(.9);cam.sh=Math.max(cam.sh||0,.3);}
  for(let i=foes.length-1;i>=0;i--){const f=foes[i];if(!hunt(f,dt)){foes.splice(i,1);const j=VEH.indexOf(f);if(j>=0)VEH.splice(j,1);f.el.remove();continue;}const s=f.sp,g=1-Math.exp(-dt*f.S.slide);f.kx+=(Math.sin(f.a)*s-f.kx)*g;f.kz+=(Math.cos(f.a)*s-f.kz)*g;S3.move(f,dt);if(!f.sink)apart(f,SH,dt);}
  if(kind&&!foes.length){kind=null;if(!lost)hp=KIND_.blight.hp;SH.burn=[];Q?soon(9,14):soon(70,110);}
  if(at&&foes.length)for(const f of foes)if(!f.sink)apart(SH,f,dt*.5);if(DRV===B)apart(B,SH,dt);
  ballsStep(dt);if(at&&!lost&&foes.length)aim(dt);else{aim.on=null;hold=null;}
  if(at&&hp<KIND_.blight.hp*.6&&SH.burn&&SH.burn.length&&(puffT-=dt)<0){puffT=.14;const b=pick(SH.burn),p=wldOf(SH,b[0],b[1]);smoke(p[0],26,p[1],1,true);if(hp<KIND_.blight.hp*.35)fire(p[0],24,p[1],1);}
  /* what is left of them, for a while */
  for(let i=flot.length-1;i>=0;i--){const q=flot[i];if((q.l-=dt)<0){flot.splice(i,1);continue;}const e=Math.exp(-dt*.5);q.vx*=e;q.vz*=e;q.x+=q.vx*dt;q.z+=q.vz*dt;const y=SEA+1+S3.seaH(q.x,q.z)-(q.l<1?(1-q.l)*4:0);for(let k=0;k<q.n;k++)dotB(q.x+Math.cos(q.a)*k*2,y,q.z+Math.sin(q.a)*k*2,q.c,2,dt);}
  /* she goes down: it closes on her, and you are back where she lies at rest, nothing lost */
  if(lost){lost.t+=dt;SH.sunk=Math.min(26,lost.t**1.6*4);SH.heel=Math.min(.35,lost.t*.12);if(Math.random()<dt*16)splashAt(...wldOf(SH,rnd(-20,20),rnd(-46,46)),3);if(lost.t>1.8)iris(1-clamp((lost.t-1.8)/.7,0,1));if(lost.t>2.7){for(const f of foes){const j=VEH.indexOf(f);if(j>=0)VEH.splice(j,1);f.el.remove();}foes.length=balls.length=shots.length=0;kind=null;lost=null;SH.sunk=SH.heel=0;SH.burn=[];SH.x=HOME_[0]-S3.ORG[0];SH.z=HOME_[1]-S3.ORG[1];SH.a=HOME_[2];SH.sp=SH.kx=SH.kz=SH.av=0;hp=KIND_.blight.hp;slow=0;soon(45,80);[me.x,me.y,me.z]=W_(SH);camSnap();iris(1);}}
  const show=at&&!CUT;if(gun.on!==show){gun.on=show;gun.classList.toggle('on',show);if(!show)gun.k=null;else gun.style.setProperty('--pb',document.getElementById('goBuild').style.getPropertyValue('--pb'));}if(show)gunDraw();actB.style.transform=show?'translateY(-94px)':'';
  for(const f of foes)barDraw(f.el,f,f.hull/f.hull0,['#e4544f','#ff9a8f'],!f.sink&&!f.leave);if(mine)barDraw(mine,SH,hp/KIND_.blight.hp,['#5fc46f','#9be8a4'],at&&!lost&&foes.some(live));}
S3.SHIFT.push((dx,dz)=>{for(const b of balls){b.x+=dx;b.z+=dz;if(b.to){b.to[0]+=dx;b.to[1]+=dz;}}for(const q of flot){q.x+=dx;q.z+=dz;}});
window.FLEET={step,foes,balls,get ship(){return SH;},get hp(){return hp;},set hp(n){hp=n;},get reload(){return reload;},spawn,volley,board,leave,get kind(){return kind;},soon,get lost(){return lost;},KIND_:KINDS_};
load().catch(e=>console.warn('ships',e));
})();
