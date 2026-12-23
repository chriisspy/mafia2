/* MAFIA 2 island builder test: A SMALL PIECE OF THE DEEP SEAS IN 3D (23 Dec 2026), ?town=sea. Chris: "try a small patch of the deep seas in 3d".
   Coconut Cay from his own picture (mafia2-art/town3d/make_sea3d.py makes it), real waves all round it (SEAW in view3d.js) and his little boat, which rides them.
   Nothing pays or costs anything here, and the game itself does not use any of it. */
(()=>{
/* how high the water stands here, right now: the very same sum as wv() in view3d.js */
const WX=[.0497,.0171,-.0962,.241],WZ=[.0402,.0893,.1180,-.0911],WO=[1.68,2.0,2.62,3.4],WA=[2.45,1.55,.8,.36],now=()=>(frame.t||0)*.001%4096;
const calm=(x,z)=>{x|=0;z|=0;const d=x<0||z<0||x>=MX||z>=MZ?125:Math.min(254,DF[z*MX+x])*.5,k=clamp((Math.min(30,d)-3)/26,0,1);return k*k*(3-2*k);};
/* q: something that floats on the water and hardly moves (a dot of foam): how the rows bend there is worked out once and kept on it */
const seaH=(x,z,q)=>{const t=now(),S=Math.sin,px=x+ORG[0],pz=z+ORG[1]-(window.SEARUN||0);let g=q&&q.G;if(!g||t-g[4]>1||t<g[4]){g=[24*S(pz*.0113+t*.06+1.9*S(px*.0047+.6)),20*S(px*.0091-t*.05+1.7*S(pz*.0061+2.1)),.72+.42*S(px*.0153-pz*.0067-t*.11+1.6*S(pz*.0103+t*.07)),.8+.45*S(px*.0079+pz*.0171+t*.09+1.4*S(px*.0127)),t];if(q)q.G=g;}
  const X=px+g[0],Z=pz+g[1],h=WA[0]*g[2]*S(X*WX[0]+Z*WZ[0]-t*WO[0])+WA[1]*g[3]*S(X*WX[1]+Z*WZ[1]-t*WO[1])+WA[2]*S(X*WX[2]+Z*WZ[2]-t*WO[2])+WA[3]*S(X*WX[3]+Z*WZ[3]-t*WO[3]);return calm(x,z)*(h+h*h*.07);};

/* what the maker of an island says about it: start = where you stand first, boat = where the boat lies, box = what nobody climbs */
HERE_.build=()=>{const J=TWN.J,s=J.start||[402,640];if(J.boat&&B)[B.x,B.z]=J.boat;if(J.box)FLO.box.push(...J.box);me.x=s[0];me.z=s[1];me.y=groundAt(s[0],s[1],24);me.hx=0;me.hz=1;reshapeAll();cabinsInit();setTimeout(landBox);};
HERE_.folk=()=>{};
/* nobody climbs the logs, the crates or a palm's foot (numbers from make_sea3d.py) */
if(FAR==='sea')for(const[x0,z0,x1,z1]of[[441,561,484,587],[434,532,449,560],[379,756,392,767],...[[100,112],[348,106],[76,214],[372,212],[150,206],[300,72],[330,226]].map(([x,z])=>[x+175,z+415,x+185,z+425])])FLO.box.push([x0-3,z0-1,x1+3,z1+2]);

/* ---------- THE WHOLE SEA (Chris, 23 Dec 2026: "let's make it so whatever is on screen is whats loading. if you are approaching an island, the loader pops up and waits until its finished loading in") ----------
   Only ONE island is here at a time. Between them there is nothing but water, and that costs nothing (view3d.js, gA). When the next one is about to come onto the screen the loader comes up, the old island makes
   room for the new one, and you sail on. Where they lie: the game's own sea map (sea.js), every middle 1.35 times as far from the centre, so two are never on one screen. at = its middle there, wh = its size */
const FAR_=1.35,PAD_=460,MAPW=Math.round(5200*FAR_)+2*PAD_,MAPH=Math.round(4000*FAR_)+2*PAD_,ISL={};
for(const[k,n,x,y,w,h]of[['','Coconut Cay',3502,965,446,390],['rock','Gull Rock',3728,2953,385,375],['key','Castaway Key',608,2981,444,392],['cove','Dead Calm Cove',1955,633,481,395],['amethyst','Amethyst Cay',715,709,381,393],['reef','Wreck Reef',2060,2950,480,400],['rot','Rot Island',2695,330,560,470],['smug',"Smuggler's Cove",2706,1834,489,432],['deep','Brinekin Deep',4130,1950,340,300],['ship','the big ship',1714,2041,122,218]]){
  const cx=(x+w/2)*FAR_+PAD_,cy=(y+h/2)*FAR_+PAD_,ox=k?(800-w)>>1:180,oz=k?(1248-h)>>1:420;ISL['sea'+k]={k:'sea'+k,n,w,h,ox,oz,org:[Math.round(cx-w/2)-ox,Math.round(cy-h/2)-oz],at:[cx,cy]};}
let NOW=ISL[FAR],SIDE=null,busy=0;const ORG=NOW.org.slice(),GOT=new Map(),HAVE=new Map(),HOSTED=!!window.HOSTQ;
/* (in the real game the fog begins where the game's own hands turn you back: sea.js, SEA_NUDGE) */
const FOG_=HOSTED?280:0,edges=()=>{window.SEAORG=[ORG[0],ORG[1]];window.SEAF=[FOG_-ORG[0],FOG_-ORG[1],MAPW-FOG_-ORG[0],MAPH-FOG_-ORG[1]];};edges();
/* where its land is, for the kept picture */
function landBox(){let a=1e9,b=1e9,c=-1,d=-1;for(let z=0;z<MZ;z+=2)for(let x=0;x<MX;x+=2)if(!DF[z*MX+x]){if(x<a)a=x;if(x>c)c=x;if(z<b)b=z;if(z>d)d=z;}window.LANDB=c<0?[380,600,420,640]:[a,b,c+2,d+2];let y=GY-1;for(;y>0;y--){let any=false;for(let i=y*GX*GZ;i<(y+1)*GX*GZ;i++)if(W[i]){any=true;break;}if(any)break;}window.LANDH=(y+1)*16;}
/* fetch one. Asked for a good while before you see it. Its pictures are opened by the browser on the side (createImageBitmap), so nothing stops for it */
function get(k){if(GOT.has(k))return GOT.get(k);const px=u=>window.createImageBitmap?fetch(u).then(r=>{if(!r.ok)throw r.status;return r.blob();}).then(b=>createImageBitmap(b)):new Promise((ok,no)=>{const im=new Image();im.onerror=no;im.onload=()=>ok(im);im.src=u;}),q='?v='+VER_;
  const p=Promise.all([fetch('island/'+k+'.json'+q).then(r=>{if(!r.ok)throw r.status;return r.json();}),px('island/'+k+'.png'+q),px('island/'+k+'-map.png'+q)]);p.then(d=>{if(GOT.get(k)===p)HAVE.set(k,d);},()=>{if(GOT.get(k)===p)GOT.delete(k);});GOT.set(k,p);
  for(const o of[...GOT.keys()])if(GOT.size>3&&o!==k&&!(JOB&&JOB.k===o))drop(o);return p;}
function drop(k){const d=HAVE.get(k);if(d)for(const b of[d[1],d[2]])if(b.close)b.close();GOT.delete(k);HAVE.delete(k);}

/* ---------- AN ISLAND COMES IN WHILE YOU SAIL (Chris, 23 Dec 2026: "simple versions of the islands as the render ... would this help fps and lag?") ----------
   Nothing ever waits for it: it is made ready a little at a time, a few thousandths of a second in every picture, while the one before is still there and whole. Then they change places in one go.
   The one before stays on the screen as a picture (view3d.js, side) for as long as you can still see it. Two sets of shapes and of sheets are used by turns, so an hour of sailing takes no more room than two islands */
const POOLS=[null,[]];let turn_=0,JOB=null,RAW=null,ROWC=null,SHF=null;const NW=new Uint16Array(W.length),ND=new Uint8Array(MX*MZ),NL=new Uint8Array(MX*MZ);let NG=null;
/* rows y to y+h of a picture */
function rowsAt(im,y,h){if(!ROWC)ROWC=document.createElement('canvas').getContext('2d',{willReadFrequently:true});const c=ROWC.canvas;if(c.width!==im.width||c.height<h){c.width=im.width;c.height=Math.max(h,64);}ROWC.clearRect(0,0,im.width,h);ROWC.drawImage(im,0,y,im.width,h,0,0,im.width,h);return ROWC.getImageData(0,0,im.width,h).data;}
function*bring(k,[J,A,G]){
  /* its shapes and where they go */
  const n3=A.width*A.height*3;if(!RAW||RAW.length<n3)RAW=new Uint8Array(n3);const b=RAW;let o=0;for(let y=0;y<A.height;y+=16){const h=Math.min(16,A.height-y),d=rowsAt(A,y,h),e=A.width*h*4;for(let i=0;i<e;i+=4){b[o++]=d[i];b[o++]=d[i+1];b[o++]=d[i+2];}yield;}
  const cells=GX*GY*GZ+GX*PZ,q0=J.n*4096,bank=q0+cells*2,pal=[];{const c0=bank+J.n;for(const kk of[1,0,2])for(let i=0;i<256;i++){const q=c0+(kk*256+i)*4;pal.push([b[q],b[q+1],b[q+2],b[q+3]]);}while(pal.length<1024)pal.push([0,0,0,0]);}
  if(!POOLS[0]){POOLS[0]=[];for(let i=1;i<M.length;i++)if(M[i].tw)POOLS[0].push(i);}const P=POOLS[turn_^1];
  for(let i=0;i<J.n;i++){let id=P[i];if(id===undefined){id=model(null,{mat:'wood'});P.push(id);M[id].tw=2;}const m=M[id];if(!m.c||m.c.length!==4096){m.c=new Uint8Array(4096);m.n=new Uint8Array(4096);}const c=m.c,n=m.n,q=BOXN[b[bank+i]];c.set(b.subarray(i*4096,i*4096+4096));for(let v=0;v<4096;v++)n[v]=c[v]?q:0;V3.pre(id);if(i%6===5)yield;}
  NW.fill(0);let top=0;for(let i=0;i<NW.length;i++){const v=b[q0+i*2]|b[q0+i*2+1]<<8;if(v){NW[i]=P[v-1];top=i;}}yield;
  /* where its land is, and how far every spot of water is from it (and of land from the water) */
  ND.fill(250);NL.fill(0);let a0=1e9,b0=1e9,a1=-1,b1=-1;for(let z=0;z<GZ;z++){for(let x=0;x<GX;x++){const id=NW[ci(x,0,z)];if(!id)continue;const c=M[id].c;for(let w=0;w<16;w++)for(let u=0;u<16;u++)if(c[(SEA&15)<<8|w<<4|u]){const X=x*16+u,Z=z*16+w,i=Z*MX+X;ND[i]=0;NL[i]=250;if(X<a0)a0=X;if(X>a1)a1=X;if(Z<b0)b0=Z;if(Z>b1)b1=Z;}}if(z%3===2)yield;}
  const empty=a1<0;if(!empty){const X0=Math.max(1,a0-127),X1=Math.min(MX-1,a1+128),Z0=Math.max(1,b0-127),Z1=Math.min(MZ-1,b1+128);
    for(let z=Z0;z<Z1;z++){for(let i=z*MX+X0,e=z*MX+X1;i<e;i++){if(ND[i])ND[i]=Math.min(ND[i],ND[i-1]+2,ND[i-MX]+2,ND[i-MX-1]+3,ND[i-MX+1]+3);else NL[i]=Math.min(NL[i],NL[i-1]+2,NL[i-MX]+2,NL[i-MX-1]+3,NL[i-MX+1]+3);}if(z%10===0)yield;}
    for(let z=Z1-1;z>=Z0;z--){for(let e=z*MX+X0,i=z*MX+X1-1;i>=e;i--){if(ND[i])ND[i]=Math.min(ND[i],ND[i+1]+2,ND[i+MX]+2,ND[i+MX+1]+3,ND[i+MX-1]+3);else NL[i]=Math.min(NL[i],NL[i+1]+2,NL[i+MX]+2,NL[i+MX+1]+3,NL[i+MX-1]+3);}if(z%10===0)yield;}}
  /* the ground's own colours, and the shores, onto the spare sheets */
  if(!NG)NG=new Uint8ClampedArray(TMAP.length);
  for(let z=0;z<MZ;z+=16){const h=Math.min(16,MZ-z),d=rowsAt(G,z,h).subarray(0,MX*h*4);NG.set(d,z*MX*4);V3.strip(z,h,new Uint8Array(NG.buffer,z*MX*4,MX*h*4));if(!SHF)SHF=new Uint8Array(MX*16*2);const f=SHF.length===MX*h*2?SHF:new Uint8Array(MX*h*2);for(let i=0,j=z*MX;i<f.length;i+=2,j++){f[i]=ND[j];f[i+1]=NL[j];}V3.shoal(z,h,f);yield;}
  /* the picture of the last one has to be whole before it can stay behind */
  for(let i=0;i<240&&!V3.done&&V3.onScr(4)&&!busy;i++)yield'wait';
  /* and now they change places */
  const O=ISL[k],dx=ORG[0]-O.org[0],dz=ORG[1]-O.org[1],p0=proj(0,16,0),p1=proj(dx,16,dz),g0=TMAP;W.set(NW);OBJ.fill(0);COV.clear();DF.set(ND);LD.set(NL);TMAP=NG;NG=g0;PAL2=pal.concat(PAL2.slice(1024));TWN={J,ids:null,bl:null,bank:null,Q:TWN.Q};turn_^=1;
  FLO.m.clear();FLO.box.length=0;if(J.box)FLO.box.push(...J.box);if(typeof WATER!=='undefined'){WATER.old=true;WATER.wait=1;}window.LANDB=empty?[380,600,420,640]:[a0&~1,b0&~1,(a1&~1)+2,(b1&~1)+2];window.LANDH=((top/(GX*GZ)|0)+1)*16;
  const was=NOW;NOW=O;ORG[0]=O.org[0];ORG[1]=O.org[1];edges();shift(dx,dz);findLights();V3.flip(!busy,p1[0]-p0[0],p1[1]-p0[1],dx,dz);SIDE=was;drop(k);
  /* which of its ponds you can wade in: a few rows at a time, there is no hurry (fish.js) */
  if(typeof WATER!=='undefined'){yield;yield*fsSteps();WATER.wait=0;}}
const good=o=>o===NOW||o===SIDE&&V3.sideGood();
/* ms = how long it may take of this picture */
function work(ms){const t=performance.now();while(JOB){const q=JOB.g.next();if(q.done){JOB=null;return;}if(q.value==='wait'||performance.now()-t>ms)return;}}
const start=k=>{JOB={k,g:bring(k,HAVE.get(k))};};
function shift(dx,dz){const a=proj(0,16,0),b=proj(dx,16,dz),X=b[0]-a[0],Y=b[1]-a[1];for(const o of[me,...VEH.filter(v=>v!==me)]){o.x+=dx;o.z+=dz;}for(const q of TR){q.x+=dx;q.z+=dz;}for(const q of parts){q.x+=dx;q.z+=dz;}cam.x.p+=X;cam.y.p+=Y;cam.ax+=X;cam.ay+=Y;for(const f of SHIFT)f(dx,dz);}
const SHIFT=[];
/* this one, now: behind the loader (you were put down somewhere else, or the signal was so bad that you got there first) */
async function swap(k){if(NOW.k===k&&!JOB)return true;busy=1;if(!HOSTED)loading(true);const wait=ms=>new Promise(r=>setTimeout(r,ms));try{while(JOB)work(30);if(NOW.k!==k){await get(k).catch(()=>wait(900).then(()=>get(k)));if(!HAVE.get(k))throw 0;V3.noSide();start(k);while(JOB){work(24);await wait(0);}}}catch(e){lost(k);busy=0;if(!HOSTED)loading(false);return false;}
  V3.hurry=10;const t1=performance.now();if(!HOSTED)while(!V3.full&&performance.now()-t1<9000)await wait(30);V3.hurry=0;busy=0;if(!HOSTED)loading(false);return true;}
/* how far off the screen a piece of the map is, in art pixels. 0 = some of it is on it */
function offScr(o){let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;const a=o.org[0]+o.ox-ORG[0],b=o.org[1]+o.oz-ORG[1];for(const x of[a-20,a+o.w+20])for(const z of[b-20,b+o.h+20])for(const y of[10,110]){const p=proj(x,y,z);x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1]);}return Math.max(0,x0-camX-VW,camX-x1,y0-camY-VH,camY-y1);}
/* one that would not come (no signal): the sea goes on, and it is asked for again a little later */
let lookT=0;const GONE=new Map(),lost=k=>GONE.set(k,performance.now()+(HOSTED?4000:15000)),gone=k=>performance.now()<(GONE.get(k)||0);
const gapTo=(o,X,Z)=>Math.hypot(Math.max(0,Math.abs(X-o.at[0])-o.w/2),Math.max(0,Math.abs(Z-o.at[1])-o.h/2));
function lookOut(dt){if(busy)return;if(JOB){work(V3.onScr(4)?3:4);return;}if((lookT-=dt)>0)return;lookT=.1;
  const X=me.x+ORG[0],Z=me.z+ORG[1],L=Object.values(ISL).map(o=>[offScr(o),gapTo(o,X,Z),o]).filter(l=>l[0]<1000).sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
  for(const l of L.slice(0,2)){const k=l[2].k;if(l[2]!==NOW&&!GOT.has(k)&&!gone(k))get(k).catch(()=>lost(k));}
  /* the one in blocks stays until another is truly about to be seen, or is a good deal nearer than it (two islands just off the screen took turns for ever) */
  const off0=offScr(NOW),gap0=gapTo(NOW,X,Z),near=L.filter(l=>l[0]<460&&l[2]!==NOW).slice(0,2);let go=near.find(l=>!good(l[2])&&(l[0]<60||l[0]<off0-90));if(!go)go=near.find(l=>l[1]<130&&l[1]<gap0-30);
  if(go&&HAVE.has(go[2].k)){start(go[2].k);return;}
  /* so close that you would sail into it, and it is not there: only now does the loader come up */
  if(!HOSTED&&go&&go[1]<70&&!gone(go[2].k))swap(go[2].k);}

/* ---------- his boat, in cubes ---------- */
let B=null;const JX=458,JZ=742,W3=30,H3=26,D3=62;
/* the outline of the hull, and what it would hit */
const RIMB=[[0,30],[7,24],[-7,24],[11,14],[-11,14],[13,2],[-13,2],[12,-14],[-12,-14],[9,-28],[-9,-28],[0,-29]];
/* each kind of boat has a sheet S of its own (the big ships: seaships.js). v acc coast turn: how fast, how it picks up, lets go and turns (the numbers of the game, sea.js). seat: across, up, along. L R: where the waves lift her.
   low: how deep she lies. bow stern w: her ends and half her width, for the foam. ro: how much she gives to a wave. motor: she putts */
const SMALL={v:165,acc:1.9,coast:.6,turn:3.6,seat:[0,9.6,-9],pose:'sit_',cy:14,rim:RIMB,hs:[7,10,14,18,23],L:24,R:11,low:3.2,bow:25,stern:28,w:10,ro:1,stiff:7,motor:1,lamp:[0,25,23,92]};
{const im=new Image();im.onload=()=>{const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0);const d=x.getImageData(0,0,im.width,im.height).data;
  /* (253 in the picture: the inside of the hull, where the sea never shows) */
  const m=volOf(W3,H3,D3,13,29,put=>{for(let y=0;y<H3;y++)for(let z=0;z<D3;z++)for(let X=0;X<W3;X++){const o=(z*im.width+y*W3+X)*4;if(d[o+3])put(X,y,z,K_(d[o]<<16|d[o+1]<<8|d[o+2],{253:8,254:1}[d[o+3]]||0));}});
  VPAL.push(ACOL.slice());   /* its own row of colours */
  {const b=TWN&&TWN.J.boat||[JX,JZ];B={m,x:b[0],y:7,z:b[1],a:0,pal:VPAL.length-1,sp:0,ph:0,pit:0,rol:0,boat:1,av:0,kx:0,kz:0,hp:0,hr:0,out:offB,S:SMALL};}if(!HOSTED)VEH.push(B);};im.src='island/seaboat.png?v='+VER_;}

/* ---------- on and off ---------- */
const aboard=()=>DRV&&DRV.S?DRV:null;
const seatOf=b=>{const S=b.S.seat,p=wldOf(b,S[0],S[2]);return[p[0],b.y+S[1]+Math.sin(b.pit)*S[2],p[1]];},seat=()=>seatOf(B);
/* the nearest spot you can stand on */
/* you are only ever put down where you can walk on from (not in the gap by a jetty post): steps of 4 from there, 70 of them must be free */
const RM_=new Map();
function roomy(q){const key=NOW.k+q.join();let r=RM_.get(key);if(r!==undefined)return r;const s=[me.x,me.y,me.z],seen=new Set([q[0]+','+q[2]]),Q=[q];for(let i=0;i<Q.length&&Q.length<70;i++)for(const[a,b]of[[4,0],[-4,0],[0,4],[0,-4]]){const x=Q[i][0]+a,z=Q[i][2]+b,n=x+','+z;if(seen.has(n))continue;[me.x,me.y,me.z]=Q[i];let ok=true;for(let k=1;k<5&&ok;k++)ok=tryMove(Q[i][0]+a*k/4,Q[i][2]+b*k/4);if(!ok)continue;seen.add(n);Q.push([x,me.y,z]);}[me.x,me.y,me.z]=s;if(RM_.size>4000)RM_.clear();r=Q.length>=70&&[[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>{[me.x,me.y,me.z]=q;for(let i=0;i<14;i++)if(!tryMove(me.x+a,me.z+b))return false;return true;});[me.x,me.y,me.z]=s;RM_.set(key,r);return r;}
function shore(){let b=null,bd=1e9;for(let r=20;r<48;r+=3)for(let k=0;k<20;k++){const a=k*Math.PI/10,x=B.x+Math.cos(a)*r,z=B.z+Math.sin(a)*r;if(x<8||z<8||x>MX-8||z>MZ-8)continue;const l=locOf(B,x,z),d=Math.hypot(Math.max(0,Math.abs(l[0])-13),Math.max(0,Math.abs(l[1])-29));if(d>bd||d>26||d<5)continue;const g=groundAt(x,z,18);if(g<12||g>19||!standOk(x,z))continue;const q=[Math.round(x),g,Math.round(z)];if(!roomy(q))continue;bd=d;b=q;}return b;}
function hop(to,then){const from=[me.x,me.y,me.z],q=typeof to==='function'?to:()=>to;let t=0;me.walk=false;me.fr=null;me.ride=1;CUT={t:0,step(dt){t+=dt/.42;const k=Math.min(1,t),p=q();me.x=from[0]+(p[0]-from[0])*k;me.z=from[2]+(p[2]-from[2])*k;me.y=from[1]+(p[1]-from[1])*k+Math.sin(k*Math.PI)*13;me.hx=p[0]-from[0];me.hz=p[2]-from[2];if(k>=1){CUT=null;then();}}};}
function onB(){audio();buzz(8);sfx('step');cam.mode='follow';hop(seat,()=>{DRV=B;me.ride=2;B.sp=0;B.av=0;B.hp=-.16;me.cy=14;ripple(B.x,B.z,12,26);snd('splash',{vol:.2,rate:1.3,x:B.x,z:B.z});});}
function offB(){const s=shore();if(!s||Math.abs(B.sp)>40)return null;return{ic:'out',go(){const q=shore();if(!q)return;DRV=null;me.fr=null;me.cy=undefined;B.sp=0;B.hr=.1;hop(q,()=>{[me.x,me.y,me.z]=q;me.ride=0;me.walk=false;sfx('step');});}};}
ACT_ICO.boat=['....KK....','....KWK...','....KWWK..','....KWWWK.','....KWWWWK','....KKKKK.','KKKKKKKKKK','KROOOOOOrK','.KoOOOOoK.','..KKKKKK..'];
if(!HOSTED)ACTS.splice(1,0,()=>{if(!B||SIT||ROD)return null;const l=locOf(B,me.x,me.z),d=Math.hypot(Math.max(0,Math.abs(l[0])-13),Math.max(0,Math.abs(l[1])-29));return d<24?{ic:'boat',go:onB}:null;});

/* ---------- sailing ---------- */
function hitB(x,z,a,S=SMALL){const c=Math.cos(a),s=Math.sin(a);for(const[u,v]of S.rim){const X=x+u*c+v*s,Z=z-u*s+v*c;for(const h of S.hs)if(solidW(X|0,h,Z|0))return[X,Z];}return null;}
const EDGE_=330;let putt=0,wash=0;
{const d0=driveStep;driveStep=(dt,jx,jz)=>{const B=aboard();if(!B)return d0(dt,jx,jz);if(busy)return;const S=B.S,VMAX=S.v*(B.slow||1),l=Math.min(1,Math.hypot(jx,jz)),go=l>.15,v0=B.sp;
  if(go){const d=wrap(Math.atan2(jx,jz)-B.a),lim=S.turn*(.35+.65*Math.min(1,Math.abs(B.sp)/70));B.av+=(clamp(d*5,-lim,lim)-B.av)*Math.min(1,dt*7);const want=VMAX*l*(Math.abs(d)>2?.18:1-.5*Math.min(1,Math.abs(d)/1.6));B.sp+=(want-B.sp)*Math.min(1,dt*S.acc);}
  else{B.sp*=Math.exp(-dt*S.coast*1.6);B.av*=Math.exp(-dt*4);if(Math.abs(B.sp)<2)B.sp=0;}
  B.acc=(B.sp-v0)/Math.max(dt,.001);
  /* a boat slides: it goes on the old way for a moment while the nose comes round */
  const g=1-Math.exp(-dt*(S.slide||3.4)),tx=Math.sin(B.a)*B.sp,tz=Math.cos(B.a)*B.sp;B.kx+=(tx-B.kx)*g;B.kz+=(tz-B.kz)*g;
  /* the end of the map, deep in the fog: the sea leans on you, softly, until you turn round */
  for(const[k,p,i,e]of[['kx','x',0,MAPW],['kz','z',1,MAPH]]){const q=B[p]+ORG[i],o=q<EDGE_?EDGE_-q:q>e-EDGE_?e-EDGE_-q:0;if(o)B[k]+=clamp(o,-60,60)*dt*9;}
  move(B,dt);me.vx=0;me.vz=0;const q=toView(B.x+B.kx,B.z+B.kz),q0=toView(B.x,B.z);me.vx=(q[0]-q0[0])*.8;me.vz=(q[1]-q0[1])*.8;cam.mode='follow';me.hx=Math.sin(B.a);me.hz=Math.cos(B.a);
  const k=Math.min(1,Math.abs(B.sp)/VMAX);if(S.motor&&Math.abs(B.sp)>6&&(putt-=dt)<0){putt=.25-.13*k;if(AC){tone('triangle',58+k*30,44,.07,.035+k*.02);hiss(.05,.012+k*.014,'lowpass',500);}}};}
function move(B,dt){const S=B.S,a=wrap(B.a+B.av*dt),n=Math.max(1,Math.ceil(Math.hypot(B.kx,B.kz)*dt/2));for(let i=0;i<n;i++){const x=B.x+B.kx*dt/n,z=B.z+B.kz*dt/n,h=hitB(x,z,B.a,S);if(!h){B.x=x;B.z=z;continue;}
    /* a soft knock: it comes off the side it touched */
    const ox=B.x-h[0],oz=B.z-h[1],L=Math.hypot(ox,oz)||1,s=Math.hypot(B.kx,B.kz),into=-(B.kx*ox+B.kz*oz)/L;if(into>30&&performance.now()-(B.kt||0)>350){B.kt=performance.now();snd('wood_hit',{vol:clamp(into/150,.25,.8),x:h[0],z:h[1]});spray(h[0],h[1],6,B);B.hr+=(Math.random()-.5)*.2*S.ro;if(B===DRV)buzz(10);}
    const f=Math.max(into,0)*1.25+8;B.kx+=ox/L*f;B.kz+=oz/L*f;B.sp*=into>s*.6?.35:.94;const x2=B.x+ox/L*.6,z2=B.z+oz/L*.6;if(!hitB(x2,z2,B.a,S)){B.x=x2;B.z=z2;}break;}
  if(!hitB(B.x,B.z,a,S))B.a=a;else B.av*=-.2;}

/* ---------- riding the waves ---------- */
function ride(b,dt){const S=b.S,L=S.L,R=S.R,s=Math.sin(b.a),c=Math.cos(b.a),at_=(u,v)=>seaH(b.x+u*c+v*s,b.z-u*s+v*c),f=at_(0,L),k_=at_(0,-L),r=at_(R,0),l=at_(-R,0),m=seaH(b.x,b.z),k=1-Math.exp(-dt*S.stiff),on=b===DRV||!!b.on,v=S.motor?on?Math.min(1.1,Math.abs(b.sp)/S.v):0:0;
  b.y+=(SEA-S.low+(f+k_+r+l+m*2)/6+v*1.5-(b.sunk||0)-b.y)*(1-Math.exp(-dt*(S.stiff+2)));
  b.hp+=(clamp((f-k_)/(2*L)*1.25+v*.07+clamp((on&&S.motor?b.acc||0:0)/900,-.09,.1),-.3*S.ro,.34*S.ro)+(b.dive||0)-b.hp)*k;b.hr+=(clamp((r-l)/(2*R)*.8*S.ro+(on&&S.motor?b.av*v*.075:-(b.av||0)*(b.sp||0)*.0011*(S.motor?0:1)),-.32,.32)+(b.heel||0)-b.hr)*k;b.pit=b.hp;b.rol=b.hr;}
/* you, in the boat that is yours just now, and her lantern */
function crew(){const b=aboard();if(!b){window.BLAMP3=null;for(const v of VEH)if(v.S)v.glow=null;return;}const S=b.S,L=S.lamp;if(L){const q=wldOf(b,L[0],L[2]);window.BLAMP3=b.glow=[q[0],b.y+L[1]+Math.sin(b.pit)*L[2],q[1],L[3]];}
  if(b.adrift)return;[me.x,me.y,me.z]=seatOf(b);me.y+=.013;me.cy=S.cy;me.walk=false;me.fr=S.pose?S.pose+facing(me):null;}

/* ---------- white water: a trail that spreads, and spray off the nose ---------- */
const TR=[];let RUNV=0;
const spray=(x,z,n,b)=>{const kx=b?b.kx||0:0,kz=b?b.kz||0:0;for(let k=0;k<n;k++){const a=Math.random()*6.283,r=8+Math.random()*24;parts.push({x,y:SEA+seaH(x,z)+2,z,vx:Math.cos(a)*r+kx*.35,vy:26+Math.random()*34,vz:Math.sin(a)*r+kz*.35,g:170,l:.4+Math.random()*.25,f:.12,c:Math.random()<.5?[178,220,240]:[240,250,255],s:Math.random()<.3?2:1,bias:8});}};
function wake(b,dt){const S0=b.S,sp=Math.hypot(b.kx||0,b.kz||0);if(sp<=14)return;const S=b.sp<-6?{...S0,bow:12-S0.stern,stern:-S0.bow,back:1}:S0;/* (backing: the white water is at her other end) */const cs=Math.cos(b.a),sn=Math.sin(b.a),big=S.motor?1:1.5;b.left=(b.left||0)+sp*dt;const st=S.motor?3.2:2.6;let n=0;while(b.left>st&&n++<6){b.left-=st;const k=Math.min(1,sp/(S.motor?S.v:95));
      /* the churn behind her */
      for(let i=0;i<4;i++){const p=wldOf(b,(Math.random()-.5)*(S.w*.7+k*8),-S.stern-Math.random()*4);TR.push({x:p[0],z:p[1],vx:(Math.random()-.5)*11,vz:(Math.random()-.5)*11,t:0,l:(.7+k*1.3)*big*(.5+Math.random()*.8),s:Math.random()<.4?2:1});}
      /* the two long lines that run out from the nose */
      for(const s of[-1,1])for(let i=0;i<2;i++){const p=wldOf(b,s*(S.w+Math.random()*2.5),S.bow-12-Math.random()*5),c=cs*s,q=-sn*s,v=(17+k*20)*(i?.86:1);TR.push({x:p[0],z:p[1],vx:c*v+b.kx*.1,vz:q*v+b.kz*.1,t:0,l:(1+k*1.3)*(.65+Math.random()*.5),s:i?1:2});}}
    if(!S.back&&sp>(S.motor?85:52)&&(b.sprT=(b.sprT||0)-dt)<0){b.sprT=S.motor?.05:.07;for(const s of[-1,1]){const p=wldOf(b,s*S.w*.7,S.bow);parts.push({x:p[0],y:SEA+seaH(p[0],p[1])+3,z:p[1],vx:cs*s*(18+Math.random()*16)+b.kx*.5,vy:20+Math.random()*26*Math.min(1,sp/S.v),vz:-sn*s*(18+Math.random()*16)+b.kz*.5,g:170,l:.34+Math.random()*.2,f:.1,c:Math.random()<.5?[190,226,242]:[242,251,255],s:Math.random()<.35?2:1,bias:8});}}
    /* a slap when she comes down off a wave */
    if((b===DRV||b.on)&&sp>(S.motor?90:55)&&(wash-=dt)<0){wash=(S.motor?1.1:2.2)+Math.random()*.9;snd('splash',{vol:.13,rate:S.motor?.8:.6,x:b.x,z:b.z});spray(...wldOf(b,0,S.bow+2),5,b);}}
function foam(dt){
  for(let i=TR.length-1;i>=0;i--){const q=TR[i];if((q.t+=dt)>q.l){TR[i]=TR[TR.length-1];TR.pop();continue;}const d=Math.exp(-dt*.7);q.vx*=d;q.vz*=d;q.x+=q.vx*dt;q.z+=q.vz*dt;if(RUNV)q.z+=RUNV*dt;}
  if(TR.length>1290)TR.splice(0,TR.length-1290);}
window.WAKE3=function*(){for(const q of TR){const k=q.t/q.l;yield[q.x,SEA+seaH(q.x,q.z,q)+1,q.z,k>.6?1:q.s,k<.5?.9:.62,k>.72?1:0];}};

/* ---------- a fish jumps, now and then ---------- */
const FJ={t:3,f:null};
function fish(dt){const F_=FJ.f;if(!F_){if((FJ.t-=dt)>0||blk())return;FJ.t=3+Math.random()*6;for(let k=0;k<12;k++){const a=Math.random()*6.283,r=60+Math.random()*110,x=me.x+Math.cos(a)*r,z=me.z+Math.sin(a)*r;if(x>0&&z>0&&x<MX&&z<MZ&&DF[(z|0)*MX+(x|0)]<70||!seen(x,z))continue;FJ.f={x,z,s:Math.random()<.5?-1:1,t:0,c:Math.random()<.4?[240,140,60]:[120,170,215]};return;}return;}
  F_.t+=dt;const u=F_.t/.62;if(u>=1){splashAt(F_.x+F_.s*9,F_.z,7);snd('splash',{vol:.14,rate:1.55,x:F_.x,z:F_.z});FJ.f=null;return;}
  for(let k=0;k<6;k++){const w=clamp(u-k*.045,0,1),h=Math.sin(w*Math.PI)*17;if(h<1)continue;dot(F_.x+F_.s*(w*18-9),SEA+h,F_.z,k===0?[250,246,236]:k>3?F_.c.map(v=>v*.66):F_.c,k>0&&k<4?2:1,dt);}}

HERE_.step=dt=>{if(busy)return;if(HOSTED){if(dt){SEAH.step(dt);foam(dt);lookOut(dt);}return;}if(B&&dt){if(window.FLEET)FLEET.step(dt);for(const v of VEH)if(v.S){ride(v,dt);wake(v,dt);}crew();foam(dt);}fish(dt);if(aboard()&&dt)lookOut(dt);};
/* ---------- IN THE REAL GAME (w3sea.js) ----------
   The game sails the boats, stops them, lands them and says who is where, on its own map (0 0 = PAD_ in from the corner of this one). Here they only ride the waves, throw their foam and carry their lantern.
   Everything here takes and gives spots of the GAME's map */
if(HOSTED){const FL=new Map(),toW=(x,y)=>[x+PAD_-ORG[0],y+PAD_-ORG[1]],toG=(x,z)=>[x+ORG[0]-PAD_,z+ORG[1]-PAD_];let mineB=null,film=0;
  const kind=k=>k==='boat'?B&&{m:B.m,pal:B.pal,S:SMALL}:window.FLEET&&FLEET.ready&&FLEET.KIND_[k]&&FLEET.KIND_[k].m?{m:FLEET.KIND_[k].m,pal:FLEET.KIND_[k].pal,S:FLEET.KIND_[k]}:null;
  SHIFT.push((dx,dz)=>{for(const b of BODY)if(b!==me){b.x+=dx;b.z+=dz;}const l=HOST.look;if(l){l[0]+=dx;l[1]+=dz;}});
  /* whose lantern shines on the water: your own boat's, or else that of the ship nearest to you */
  const litB=()=>{if(mineB&&mineB.glow)return mineB;let b=null,d=520;for(const e of FL.values())if(e.glow){const q=Math.hypot(e.x-me.x,e.z-me.z);if(q<d){d=q;b=e;}}return b;};
  const drop_=o=>{const e=FL.get(o),i=VEH.indexOf(e);if(i>=0)VEH.splice(i,1);FL.delete(o);};
  /* where a spot on a boat is just now: across her, up from her keel, along her (to the bow). She pitches and rolls with it */
  const on_=(e,u,h,v)=>{const p=wldOf(e,u,v);return[p[0],e.y+h+Math.sin(e.pit)*v-Math.sin(e.rol)*u,p[1]];};
  /* how high her deck is there: the topmost thing under a hand's height above the wheel's floor. Looked up once for each spot */
  const deckY=(e,u,v)=>{const g=VMOD[e.m],S=e.S,D=g.deck||(g.deck=new Map()),i=Math.round(u+g.w/2-.5),k=Math.round(v+g.d/2-.5);if(i<0||k<0||i>=g.w||k>=g.d)return S.seat[1];const q=i+k*g.w;let y=D.get(q);if(y===undefined){y=Math.min(g.h-1,Math.round(S.seat[1])+7);while(y>0&&!g.T[i+g.w*(y+g.h*k)])y--;y++;D.set(q,y);}return y;};
  window.SEAH={ORG,ISL,PAD_,FAR_,
    get now(){return NOW.k;},get busy(){return busy;},get kinds(){return!!(B&&window.FLEET&&FLEET.ready);},
    /* every boat to be seen in this picture: {o: the game's own boat, k: which model, x, y, a: its heading in the game, v: how fast, me: the one you are in, sunk, heel, dive} */
    boats(L,dt){const was=mineB;mineB=null;for(const o of[...FL.keys()])if(!L.some(q=>q.o===o))drop_(o);
      for(const q of L){const K=kind(q.k);if(!K)continue;const[X,Z]=toW(q.x,q.y),a=Math.PI/2-q.a;let e=FL.get(q.o);if(e&&e.m!==K.m){drop_(q.o);e=null;}
        if(!e){e={m:K.m,pal:K.pal,S:K.S,boat:1,x:X,y:SEA-K.S.low+seaH(X,Z),z:Z,a,sp:0,av:0,kx:0,kz:0,ph:0,pit:0,rol:0,hp:0,hr:0,out:()=>null};FL.set(q.o,e);VEH.push(e);}
        const dx=X-e.x,dz=Z-e.z,jump=!dt||Math.hypot(dx,dz)>40||q.still,v0=e.sp,k=.45;e.kx=jump?0:e.kx+(dx/dt-e.kx)*k;e.kz=jump?0:e.kz+(dz/dt-e.kz)*k;e.av=jump?0:wrap(a-e.a)/dt;e.sp=q.v||0;e.acc=dt?(e.sp-v0)/dt:0;e.x=X;e.z=Z;e.a=a;e.on=!!q.me;e.sunk=q.sunk||0;e.heel=q.heel||0;e.dive=q.dive||0;e.ghost=!!q.ghost;e.dry=!!q.dry;if(q.pal!==undefined)e.pal=q.pal;
        if(q.me){mineB=e;if(e!==was)cam.mode='follow';}}
      if(mineB){const e=mineB,p=toView(e.x+e.kx,e.z+e.kz),p0=toView(e.x,e.z);me.vx=(p[0]-p0[0])*.8;me.vz=(p[1]-p0[1])*.8;me.cy=e.S.cy;if(Math.abs(e.sp)>8)cam.mode='follow';}else if(was){me.vx=me.vz=0;}},
    step(dt){for(const e of FL.values()){if(e.dry){/* on a slip: no waves under her */e.y=SEA-e.S.low-e.sunk;e.pit=e.dive;e.rol=e.heel;}else{ride(e,dt);if(!RUNV||e.on)wake(e,dt);}const l=e.S.lamp;e.glow=null;if(l){const q=on_(e,l[0],l[1],l[2]);e.glow=[...q,l[3]+(l[4]||0)*1024];}}{const l=litB();window.BLAMP3=l?[...l.glow.slice(0,3),l.glow[3]%1024]:null;window.BLAMPH=l?l.glow[3]/1024|0:0;}
      if(film){window.SEARUN=((window.SEARUN||0)+film*dt)%4096;}},
    /* where who is on a boat stands: [x, y on the game's map, how high]. No spot given: at her wheel (or on her bench) */
    seat(o,u,v,up){const e=FL.get(o);if(!e)return null;const S=e.S,q=u===undefined?on_(e,S.seat[0],S.seat[1],S.seat[2]):on_(e,u,deckY(e,u,v)+(up||0),v);return[...toG(q[0],q[2]),q[1]];},
    boat:o=>FL.get(o)||null,sheet:k=>{const K=kind(k);return K&&K.S;},
    wave(x,y){const[X,Z]=toW(x,y);return SEA+seaH(X,Z);},
    ring(x,y,n){const[X,Z]=toW(x,y);splashAt(X,Z,n||6);},
    spray(x,y,n,o){const[X,Z]=toW(x,y);spray(X,Z,n||6,FL.get(o));},
    follow(){cam.mode='follow';},
    /* one step nearer or further than the camera you chose (a big ship; coming in to land) */
    zoom(k){const w=ZB+HOME.z+k;if(ZOOM0===w)return;const d=w-ZOOM0;ZOOM0=w;setZoom(w-zoomAt());},
    foam(x,y,vx,vy,l,s){const[X,Z]=toW(x,y);if(TR.length<1290)TR.push({x:X,z:Z,vx,vz:vy,t:0,l,s:s||1});},
    /* the ride out: how fast the sea runs past (0 = it lies still again) */
    run(v){if(!v&&!film)return;film=v;RUNV=v;},
    /* the island you would touch next, if it is not in yet */
    need(x,y,far){const X=x+PAD_,Z=y+PAD_;let b=null,bd=far||90;for(const k in ISL){const g=gapTo(ISL[k],X,Z);if(g<bd){bd=g;b=ISL[k];}}return b&&!good(b)?b.k:null;},
    is:k=>good(ISL[k]),swap,ask(k){if(!GOT.has(k)&&!gone(k))get(k).catch(()=>lost(k));}};}
window.SEA3={get B(){return B;},move,SHIFT,wldTop:seatOf,spray,hop,aboard,FAR_,get now(){return NOW.k;},get busy(){return busy;},ORG,ISL,swap,MAPW,MAPH,seaH,onB,offB,shore,TR,hitB,get at(){return[NOW.k,SIDE&&SIDE.k,JOB&&JOB.k,[...GOT.keys()].join(),[...HAVE.keys()].join(),Object.values(ISL).map(o=>o.k.slice(3)+Math.round(offScr(o))+(good(o)?'+':'')).join(' ')].join(' | ');}};

/* ---------- how fast it runs, in the corner. Only with ?fps=1: this page is here to find out ---------- */
if(QS.get('fps')){const e=document.createElement('div');e.id='fps';e.style.cssText='position:fixed;left:calc(10px + env(safe-area-inset-left));top:calc(64px + env(safe-area-inset-top));z-index:30;font:600 18px/1 "Pixelify Sans",ui-monospace,Consolas,monospace;color:#fff;background:#262b44;padding:6px 8px;pointer-events:none';document.body.append(e);let n=0,t0=0;const f=t=>{n++;if(t-t0>1000){e.textContent=Math.round(n*1000/(t-t0))+' fps';n=0;t0=t;}requestAnimationFrame(f);};requestAnimationFrame(f);}
})();
