/* MAFIA 2 island builder test: the things you can buy for your place, in 3D (22 Dec 2026).
   Chris: "make sure ALL buildings, objects, interiors, etc are made to this new 3D style and detail". Every picture in assets/decor, sculpted, under its own name. Left out: the snowman
   (snow), and the snow and fairy lights on his bushes and pines. projects3d.js uses the tools at the top of this file too. */

/* ---------- colours: the nearest one there already is, and only a new one if nothing comes close (both boxes hold 256, and others need room as well) ---------- */
const HUES=new Map();let hueNew=0;
/* once a place has unpacked its own colours ours sit behind them, and no more can be added */
function hue(h,f=0,tol=26){const back=PAL2.length>=1024?1024:0;const k=h+'|'+f;if(HUES.has(k))return HUES.get(k);const r=h>>16,g=h>>8&255,b=h&255;let v=null,bd=1e9;
  const see=(P_,own)=>P_.forEach((c,k)=>{const i=own?k-back:k;if(i<1||i>255||c[3]!==f||own&&TX2[i])return;const m=(c[0]+r)/2,d=Math.sqrt((2+m/256)*(c[0]-r)**2+4*(c[1]-g)**2+(2+(255-m)/256)*(c[2]-b)**2)/1.7;if(d<bd){bd=d;v=own?[i,FB]:i;}});
  see(PAL,false);see(PAL2,true);if(bd>tol&&!back&&PAL2.length<226){v=P2(h,f);hueNew++;}HUES.set(k,v);return v;}
const hues=(...h)=>h.map(c=>hue(c)),glows=(...h)=>h.map(c=>hue(c,F_CO));

/* ---------- the chisel: shapes put into a box of cubes ---------- */
function chisel(w,h,d){const V=new Uint16Array(w*h*d),K={V,w,h,d,
  get(x,y,z){return x<0||y<0||z<0||x>=w||y>=h||z>=d?0:V[x+w*(z+d*y)];},
  put(x,y,z,c){x=Math.round(x);y=Math.round(y);z=Math.round(z);if(x<0||y<0||z<0||x>=w||y>=h||z>=d)return;if(typeof c==='function')c=c(x,y,z);if(c===undefined)return;V[x+w*(z+d*y)]=!c?0:typeof c==='number'?c:c[0]|c[1]<<8;},
  /* a box, both ends counted */
  b(x0,x1,y0,y1,z0,z1,c){for(let y=y0;y<=y1;y++)for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++)K.put(x,y,z,c);},
  /* an egg */
  e(cx,cy,cz,rx,ry,rz,c){for(let y=Math.floor(cy-ry);y<=cy+ry;y++)for(let z=Math.floor(cz-rz);z<=cz+rz;z++)for(let x=Math.floor(cx-rx);x<=cx+rx;x++)if(((x-cx)/rx)**2+((y-cy)/ry)**2+((z-cz)/rz)**2<=1)K.put(x,y,z,c);},
  /* something round standing up: r is a number or how wide it is at each height. sq: how deep for its width. ri: hollow inside that */
  c(cx,cz,y0,y1,r,c,sq=1,ri=0){for(let y=y0;y<=y1;y++){const R=typeof r==='function'?r(y):r;for(let z=Math.floor(cz-R*sq);z<=cz+R*sq;z++)for(let x=Math.floor(cx-R);x<=cx+R;x++){const q=Math.hypot(x-cx,(z-cz)/sq);if(q<=R&&q>=ri)K.put(x,y,z,c);}}},
  /* a rod from here to there */
  l(x0,y0,z0,x1,y1,z1,r,c,r1=r){const n=Math.ceil(Math.hypot(x1-x0,y1-y0,z1-z0)*2)+1;for(let i=0;i<=n;i++){const t=i/n,R=r+(r1-r)*t,X=x0+(x1-x0)*t,Y=y0+(y1-y0)*t,Z=z0+(z1-z0)*t;if(R<.8){K.put(X,Y,Z,c);continue;}for(let a=-Math.ceil(R);a<=R+1;a++)for(let b=-Math.ceil(R);b<=R+1;b++)for(let e=-Math.ceil(R);e<=R+1;e++){const x=Math.round(X)+a,y=Math.round(Y)+b,z=Math.round(Z)+e;if((x-X)**2+(y-Y)**2+(z-Z)**2<=R*R)K.put(x,y,z,c);}}},
  /* a leaf that comes up out of the middle and bends over. C: edge, middle, dark, light */
  leaf(x,y,z,an,len,up,fall,wd,C){const dx=Math.cos(an),dz=Math.sin(an);for(let t=0;t<=1;t+=.25/len){const w=wd*Math.sin(Math.PI*Math.min(1,.12+t*.9)**.8),px=x+dx*len*t,pz=z+dz*len*t,py=y+up*t-fall*t*t;for(let k=-w;k<=w;k+=.5)K.put(px-dz*k,py-Math.abs(k)*.3,pz+dx*k,Math.abs(k)<.6?C[1]:t>.7?C[3]:k<-w+1?C[2]:C[0]);}},
  /* leaves in clumps: B = [x,y,z,r]..., C = middle, light, dark, lightest. dot: a berry here and there */
  bushy(B_,C,sd,dot,often=.03,flat=1.1){let a=[1e9,1e9,1e9,-1e9,-1e9,-1e9];for(const q of B_)for(let i=0;i<3;i++){a[i]=Math.min(a[i],q[i]-q[3]);a[i+3]=Math.max(a[i+3],q[i]+q[3]);}
    for(let y=Math.max(0,Math.floor(a[1]));y<=a[4];y++)for(let z=Math.floor(a[2]);z<=a[5];z++)for(let x=Math.floor(a[0]);x<=a[3];x++){let m=9,bi=0;for(let i=0;i<B_.length;i++){const q=B_[i],e=Math.hypot(x-q[0],(y-q[1])*(y<q[1]?.8:flat),z-q[2])/q[3];if(e<m){m=e;bi=i;}}const n=hs((x>>1)+sd,y>>1,z>>1);if(m+n*.36>1.13)continue;
      const q=B_[bi],t=(y-q[1])/q[3]*.8+(n-.5)*1.7-(x-q[0])/q[3]*.22,f=dot&&m>.7&&hs((x+sd)>>1,y>>1,z>>1)>1-often;K.put(x,y,z,f?dot[(hs(x>>1,y>>1,sd)*dot.length)|0]:t>.5?C[3]:t>.08?C[1]:t>-.42?C[0]:C[2]);}},
  /* a fir: tiers of drooping branches, shadow under each */
  fir(cx,cz,y0,y1,R,tier,C,sd){for(let y=y0;y<=y1;y++){const k=((y-y0)%tier)/tier,bs=R*(1-(y-y0)/(y1-y0+3)),r=bs*(1-k*.5)+.8;for(let z=Math.floor(cz-r-2);z<=cz+r+2;z++)for(let x=Math.floor(cx-r-2);x<=cx+r+2;x++){const dx=x-cx,dz=z-cz,q=Math.hypot(dx,dz),a=Math.atan2(dz,dx);if(q>r*(1+.15*Math.sin(a*7+((y-y0)/tier|0)*1.9+sd)))continue;const n=hs((x>>1)+sd,y>>1,z>>1);K.put(x,y,z,k<.2?C[2]:n>.72?C[3]:n>.36?C[1]:C[0]);}}}};return K;}

/* ---------- a sculpted thing for the drawer. It is only worked out when somebody looks at it ----------
   w, h, d: how many blocks. occ: which of them hold anything (occOf(name) in the console works it out again after a change). opt.lights, .fire, .smk are in the thing's own cubes and turn with it.
   Slopes: a cube that says [colour, 1 to 4] is lit as a roof (1 to you, 4 away, 2 left, 3 right), so that mark has to turn as well */
const OLD_=[],oldIds=it=>it.bigs?it.bigs.flatMap(g=>g.cells.map(c=>c[3])):it.big?it.big.cells.map(c=>c[3]):it.vars||it.ids;
const SCULPTS={},TURN4=[[0,1,2,3,4],[0,3,1,4,2],[0,4,3,2,1],[0,2,4,1,3]];
function sculpt(n,cat,[w,h,d],occ,fill,opt,o={}){let V=null;const W3=w*16,D3=d*16,vol=()=>{if(!V){const K=chisel(W3,h*16,D3);fill(K);V=K.V;}return V;},one=o.one;
  const calc=()=>{const v=vol(),L=[];for(let b=0;b<h;b++)for(let c=0;c<d;c++)for(let a=0;a<w;a++){let any=0;for(let i=0;i<4096&&!any;i++)any=v[a*16+(i&15)+W3*(c*16+(i>>4&15)+D3*(b*16+(i>>8)))];L.push(any?1:0);}return L.join('').replace(/.{1,4}/g,q=>parseInt(q.padEnd(4,'0'),2).toString(16));};
  if(!occ)occ=calc();SCULPTS[n]={calc,occ,fill};const bits=[...occ].map(q=>parseInt(q,16).toString(2).padStart(4,'0')).join(''),cs=[];for(let i=0;i<w*h*d;i++)if(bits[i]==='1')cs.push([i%w,i/(w*d)|0,(i/w|0)%d]);
  /* you tap where its middle goes, on the row that touches the floor */
  const fl=cs.filter(c=>!c[1]),mid=fl.reduce((m,c)=>{const q=Math.abs(c[0]-(w-1)/2-.1)+Math.abs(c[2]-(d-1)/2+.1);return!m||q<m[0]?[q,c]:m;},null)[1],[ox,,oz]=mid;
  const spin=(p,r,c)=>{let x=p[0]-c[0]*16-7.5,z=p[2]-c[2]*16-7.5;for(let k=0;k<r;k++)[x,z]=[z,-x];return[x+7.5,p[1]-c[1]*16,z+7.5,...p.slice(3)];};
  const make=r=>cs.map((c,i)=>{const[a,b,e]=c,[p,q]=RT(a-ox,e-oz,r),T=TURN4[r],g=(x,y,z)=>{const v=vol()[a*16+x+W3*(e*16+z+D3*(b*16+y))];if(!v)return 0;const m=v>>8;return m>0&&m!==FB&&(m&7)>0&&(m&7)<5?[v&255,m&8|T[m&7]]:[v&255,m];},ex={};
    if(!i){if(opt.lights)ex.lights=opt.lights.map(l=>spin(l,r,c));if(opt.fire)ex.fire=spin(opt.fire,r,c);if(opt.smk){ex.smoke=1;ex.smk=spin(opt.smk,r,c);}if(opt.jet)ex.jet=opt.jet.map(l=>spin(l,r,c));if(opt.dial)ex.dial=opt.dial.map(l=>{let n=[l[4],l[5]];for(let k=0;k<r;k++)n=[n[1],-n[0]];return{p:spin(l,r,c),n};});}
    return[p,b,q,model(rotY(g,r),{mat:opt.mat,mount:opt.mount,...ex,rot:r})];});
  const B0={cells:make(0),w:W3,h:h*16,d:D3,at:(x,y,z)=>vol()[x+W3*(z+D3*y)]};
  if(opt.ico)Object.defineProperty(B0,'spr',{get(){return icoSpr(opt.ico);}});
  const it={big:B0,step:Math.max(w,d),mat:opt.mat,from:'shop',...(one?{bigs:[B0,B0,B0,B0],round:1}:{bigs:[B0,...[1,2,3].map(r=>({cells:make(r)}))],auto:'back'}),...o};delete it.one;
  const was=IT(n);if(was){OLD_.push([was,oldIds(was)]);(it.bigs||[B0]).forEach((g,r)=>g.cells.forEach((c,i)=>{const k='big:'+n+'+:'+r+':'+i;KEY[c[3]]=k;BYKEY.set(k,c[3]);}));for(const k of['vars','bigs','auto','V'])delete was[k];was.ids=[0];Object.assign(was,it);if(cat!==null)was.cat=cat;}else item(n,cat,it);}
/* an old lamp or chest that already stands somewhere stays what it was */
{const nm=names;names=()=>{nm();for(const[it,L]of OLD_)for(const id of L)if(id)ITEM_OF[id]=ITEMS.indexOf(it);};}
/* round things look the same from every side: no turning button for them */
{const st=setTool;setTool=k=>{st(k);if(k==='build'&&ITEMS[cur].round)document.getElementById('tTurn').style.visibility='hidden';};}
/* a drawer picture drawn by hand, for things that turn to mush when they are made that small. rows: what it looks like from the front, one letter a pixel. half: the other side is the same */
function icoSpr(o){if(o.S)return o.S;const C=o.c(),R=o.rows.map(r=>o.half?r+[...r].reverse().join(''):r),w=Math.max(...R.map(r=>r.length)),h=R.length;return o.S=mkSprite((x,y,z)=>{const c=C[(R[h-1-y]||'')[x]];return!c?0:typeof c==='number'?c:c[0]|c[1]<<8;},w,h,1);}
/* for whoever changes one of these: what its second line should say now */
const occOf=n=>SCULPTS[n].calc();

/* ---------- the colours of his pictures ---------- */
const D_RED=hues(0xa93443,0xcf5a62,0x7a2338,0xe78a8a),D_WOOD=hues(0xb9773f,0xd79a5c,0x8a5233,0x5c3428),D_BRN=hues(0x7c452f,0x9c5f3c,0x57302a,0x3b2230),D_GOLD=hues(0xf0b414,0xffd84a,0xc07a12,0xfff0a0,0x8a4a14),
  D_STN=hues(0x77747f,0x9a97a0,0x55525f,0xc3c0c8,0x3a3745),D_NAVY=hues(0x35608f,0x4f8fc8,0x243d66,0x182742,0x86c4ee),D_PUR=hues(0x7a3cc0,0x9a5ae0,0x56288e,0x33204e),
  D_FELT=hues(0x2f8a4c,0x3a9c58,0x23703c),D_CAR=hues(0x232a3c,0x394560,0x141826,0x6d7690,0x0c0e18),D_CYAN=glows(0x3fe4ff,0xa8f6ff,0x22b0d8,0xffffff),D_PNK=glows(0xff5fe0,0xffb0f4,0xc83cb4),D_GRN=glows(0x7fd070,0xc4f08a,0x3fae63),
  D_WAT=hues(0x4a9ee0,0x8fd0f5,0xd8f2ff,0x2f74bc),D_LEAF=hues(0x2b7a52,0x3f9a5e,0x1c5244,0x74c878),D_LIL=[hue(0x8d86b4,0,12),hue(0xb6b0d6,0,14),...hues(0x5d5886,0x3a3660,0xe6e2f6)],D_STEEL=hues(0x6d7488,0x98a0b4,0x474c60,0xc8d0de),D_INK=hue(0x1c1628),D_CARD=hue(0xf6f2ea);

/* the ones asked for inside a thing, asked for now: later there is no room for a new one */
for(const q of[[0xc8642c],[0xe08a38],[0x9c3f2a],[0xffe9b0,F_CO],[0x8a4a30],[0xb06a3e],[0x5c2f2c],[0x74423a],[0x9a6248],[0x4c2a30],[0xc08a5c],[0x5e4448],[0x9a7a78],[0xc9764a],[0xe39a63],[0x8f4a3a],[0x2c1830],[0x43253f],[0xe45ac0],[0x2a6fd0,F_CO],[0xffd84f,F_CO],[0x4f4d62],[0x6b697e],[0x37354a],[0x8a889c],[0xe0b23c],[0xffe28a],[0x8f6426],[0x6f83c0],[0x9ab0e4],[0x3f4470],[0x2a2c4c],[0x7f9fd0],[0xa8c4ec],[0x5a78b4],[0x2c3f7a],[0x6fb6e0],[0x74e2ff],[0xe4faff],[0x5e1c26],[0x7c2a30],[0x3a1018],[0xc88870],[0xe8b49c],[0x7a5c4c],[0x9a7a62],[0x54404a],[0x9a7060],[0x7c5648],[0x5c4040],[0x342630],[0xb08464],[0x9ab8d0],[0xd0e0ec],[0x6c88a4],[0x8f7360],[0xb99a7c],[0xc89868],[0x8a8a90],[0x6c6c76],[0x4e4e5c],[0x2a2838],[0xb0c4d4],[0x4f0f2a],[0xbc4a26],[0x7c8488],[0x50505f]])hue(...q);

/* ---------- plants ---------- */
sculpt('Sprout',4,[1,2,1],'c',K=>{K.c(7.5,7.5,0,4,y=>y>2?5.2:3.6+y*.4,(x,y,z)=>y===4&&Math.hypot(x-7.5,z-7.5)<4?SOIL[0]:y>2?(x<6?D_STN[3]:D_STN[1]):y===2?D_STN[2]:x<6?D_STN[1]:D_STN[0]);K.b(7,8,4,8,7,8,TIM);K.fir(7.5,7.5,7,21,5.2,4,D_LEAF,2);K.b(7,8,22,23,7,7,D_LEAF[3]);},{mat:'leaf'},{one:1});
const potOf=(K,cx,cz,y0,h,r0,r1,C)=>{K.c(cx,cz,y0,y0+h,y=>{const t=(y-y0)/h;return y-y0>h-3?r1+.9:r0+(r1-r0)*Math.sin(t*1.75);},(x,y,z)=>{const k=y-y0;return k>h-3?(k===h-2?C[2]:C[1]):k===h-3?C[3]||C[2]:(k%4===1)?C[1]:k<1?C[2]:C[0];});K.c(cx,cz,y0+h-1,y0+h,r1-.9,(x,y,z)=>y<y0+h?(hs(x,1,z)>.6?SOIL[2]:SOIL[0]):0);};
sculpt('Pot plant',10,[1,2,1],'c',K=>{const P_=[D_RED[2],hue(0xbc4a26),hue(0x4f0f2a)],C=[[LIME[1],1],[LIME[3],1],[LIME[2],1]],X=7.5;
  /* a wide dark red pot with two bands of clay showing */
  K.c(X,X,0,12,y=>y>9?7:4.4+2.2*Math.sin(y/9*1.6),(x,y,z)=>y===12?(Math.hypot(x-X,z-X)<6?SOIL[0]:P_[0]):y>9?(y===10?P_[2]:P_[0]):y===3||y===4||y===7?P_[1]:y<1?P_[2]:P_[0]);
  /* big leaves: broad, dark at the edge, light down the middle. up: how high, out: how far, dr: how much the tip hangs */
  const lf=(an,out,up,dr,wd,y0)=>{const dx=Math.cos(an),dz=Math.sin(an);for(let t=0;t<=1;t+=.012){const w=wd*Math.sin(Math.PI*(.1+t*.9))**.7,r=1.2+out*t,py=y0+up*t-dr*t*t;for(let k=-w;k<=w;k+=.4){const a=Math.abs(k),c=t<.12?[LIME[2],1]:a<w*.56?C[1]:a>w-.6?C[2]:C[0];K.put(X+dx*r-dz*k,py-a*.3,X+dz*r+dx*k,c);}}};
  for(let i=0;i<4;i++)lf(i*1.5708+.75,6.6,[19,14,18,15][i],[4,3,3,3][i],3.8,11);lf(2.4,.6,16,0,3,11);for(let i=0;i<4;i++)lf(i*1.5708+1.13,6.5,8,12.5,2.6,12);},{mat:'leaf'},{also:13,one:1});
sculpt('Round bush',4,[2,2,2],'ff',K=>K.bushy([[15,11,16,13.5],[10,18,15,9.5],[21,17,18,9.5],[16,22,13,8.5],[16,9,21,10.5]],D_LEAF,3,[BERRY],.03),{mat:'leaf'},{one:1});
sculpt('Wide bush',4,[3,2,2],'fff',K=>K.bushy([[13,11,16,12],[34,11,16,12],[24,15,15,14],[17,20,15,9],[31,20,17,9],[24,9,21,10]],D_LEAF,9,[BERRY],.03),{mat:'leaf'});
sculpt('Small pine',4,[2,3,2],'fff',K=>{K.c(15.5,15.5,0,16,y=>y<2?3.6-y*.4:2.5,(x,y,z)=>(x+z+(y>>2))%3?TIM2:TIMD);K.fir(15.5,15.5,13,44,12.2,8,D_LEAF,1);K.b(15,16,45,46,15,16,D_LEAF[3]);},{mat:'leaf'},{one:1});
sculpt('Tall pine',4,[3,5,3],'4d7fffefa080',K=>{K.c(23.5,23.5,0,34,y=>y<4?6.4-y*.6:4,(x,y,z)=>{const k=(x*3+z*5+(y>>2)*2)%7;return k<2?TIMD:k===4?TIM2:TIM;});for(let i=0;i<6;i++){const a=i*1.05+.4;K.l(23.5+Math.cos(a)*3,3,23.5+Math.sin(a)*3,23.5+Math.cos(a)*8,0,23.5+Math.sin(a)*8,1.2,i&1?TIM:TIMD);}
  K.fir(23.5,23.5,24,75,20,11,D_LEAF,4);K.b(23,24,76,78,23,24,D_LEAF[3]);},{mat:'leaf'},{one:1});
/* his flower pot: a peach pot, a red one, a big yellow one and an orange one. The same item as before */
{const C=[...hues(0xdc9670,0xf0b896,0x9c5a4c),TCD];M[ID.pot].gen=(()=>{let V=null;return(x,y,z)=>{if(!V){const K=chisel(16,16,16);K.c(7.5,7.5,0,6,y=>y>4?5.4:3.4+y*.42,(x,y,z)=>y>4?(y===6?C[1]:C[0]):y===4?C[2]:x<5?C[1]:x>10?C[2]:C[0]);K.c(7.5,7.5,6,6,4.2,SOIL[0]);
  for(const[a,b,h]of[[4,9,12],[8,6,14],[12,9,12],[7,11,10]])K.l(7.5,6,7.5,a,h,b,.5,FO[2]);for(const[a,b,c]of[[4,7,5],[10,8,10],[11,7,6],[5,8,11],[8,8,8]])K.e(a,b,c,1.8,1,1.6,(x,y,z)=>hs(x,y,z)>.5?FO[1]:FO[0]);
  const fl=(x,y,z,r,c,m)=>{K.e(x,y,z,r,r*.8,r,c);K.b(x-1,x,y,y+1,z-1,z+1,m);K.put(x,y+r*.8,z,m);};fl(3,12,9,1.9,FLR,FLY2);fl(8,14,6,2.1,FLY,AUT[0]);fl(12,12,9,1.9,AUT[1],FLY);fl(7,10,12,1.7,FLR,FLY);V=K.V;}const v=V[x+16*(z+16*y)];return v>255?[v&255,v>>8]:v;};})();}

/* the campfire, as he drew it: grey-purple stones round dark logs. The same item as before */
{let V=null;const S_=[D_STN[0],D_STN[1],D_STN[2],D_STN[4]],lg=[D_BRN[2],D_BRN[0],D_BRN[3]];M[ID.fire].gen=(x,y,z)=>{if(!V){const K=chisel(16,16,16);K.c(7.5,7.5,0,0,5.4,(x,y,z)=>hs(x>>1,1,z>>1)>.5?ASH:lg[2]);for(let i=0;i<9;i++){const a=i*.698+.2;K.e(7.5+Math.cos(a)*5.9,1.2,7.5+Math.sin(a)*5.9,2,2+hs(i,1,2)*.8,2,(x,y,z)=>y>2?S_[1]:y<1?S_[2]:hs(i,2,3)>.5?S_[0]:S_[2]);}
  K.l(3.5,1,5,11.5,3,10,1,lg[0]);K.l(4,1,11,11,3.4,4.5,1,lg[1]);K.l(7.5,1,12,7.5,4,4,1,lg[0]);for(let y=3;y<16;y++)for(let z=2;z<14;z++)for(let x=2;x<14;x++){const t=(y-3)/12,q=Math.hypot(x-7.5+Math.sin(y*.8)*t*1.4,z-7.5+Math.cos(y*.9)*t),r=3.9*(1-t)**.75*(.8+hs(x>>1,y>>1,z>>1)*.4);if(q<r)K.put(x,y,z,t<.3?FIRE1:t<.62?FIRE2:FIRE3);}V=K.V;}const v=V[x+16*(z+16*y)];return v>255?[v&255,v>>8]:v;};}
/* ---------- the oval rug ----------
   A rug like the others (it lies on the floor, things stand on it), but round, and as big as you make it: it looks at how far the whole rug reaches. One tap lays one three squares wide */
{const C=[hue(0x855628,0,12),hue(0xb06228,0,16),...hues(0x8e4a28,0x5f3420)];skin('Rug',(x,z)=>{const d=Math.hypot(x-7.5,z-7.5);return d>7.4?C[3]:(d/1.6|0)&1?C[1]:C[0];},{rug:1,oval:C});
  const me_=SK.length-1,mine_=(x,y,z)=>{if(!inG(x,y,z))return false;const c=COV.get(ci(x,y,z));return!!c&&c[4]===me_;},reach=(x,y,z,a,b)=>{let k=0;while(k<9&&mine_(x+a*(k+1),y,z+b*(k+1)))k++;return k;};
  const d0=dress;dress=(n,x,y,z)=>{const c=COV.get(ci(x,y,z));if(!c||c[4]!==me_||!M[n].full)return d0(n,x,y,z);const l=reach(x,y,z,-1,0),r=reach(x,y,z,1,0),b=reach(x,y,z,0,-1),f=reach(x,y,z,0,1),m=M[n],a=(l+r+1)*8,e=(b+f+1)*8;
    return derive('OV'+n+'|'+[l,r,b,f],n,(X,Y,Z)=>{if(Y<15)return m.gen(X,Y,Z);const u=l*16+X+.5-a,v=b*16+Z+.5-e,q=Math.hypot(u/a,v/e);if(q>.985)return m.gen(X,Y,Z);const s=(1-q)*Math.min(a,e);return s<1.3?C[3]:s<2.6?C[1]:Math.floor(s/2.1)%3===0?C[2]:Math.floor(s/2.1)%3===1?C[0]:C[1];},{});};
  const id=model((x,y,z)=>{if(y>1)return 0;const q=Math.hypot(x-7.5,(z-7.5)*1.08),s=8-q;return s<.4?0:y<1?C[3]:s<1.3?C[3]:(s/1.4|0)%3===0?C[1]:(s/1.4|0)%3===1?C[0]:C[2];},{mat:'leaf'});item('Rug',9,{ids:[id],skin:me_,rug:1,mat:'leaf',from:'shop'});
  const cf=coatFill;coatFill=(it,c)=>{if(it.skin!==me_)return cf(it,c);const out=[c];for(let b=-1;b<2;b++)for(let a=-1;a<2;a++){const x=c.x+a,z=c.z+b;if((a||b)&&inG(x,c.y,z)&&M[at(x,c.y,z)].full&&(!ROOM||ROOM.plan.has(cc(x,z)))&&!(at(x,c.y+1,z)&&M[at(x,c.y+1,z)].full))out.push({...c,x,z});}return out;};}

/* ---------- signs ---------- */
{const F={O:'.111.|11111|11.11|11.11|11.11|11.11|11111|.111.',P:'1111.|11111|11.11|11111|1111.|11...|11...|11...',E:'11111|11111|11...|1111.|1111.|11...|11111|11111',N:'11.11|111.1|111.1|11111|11111|11.11|11.11|11.11'},R=k=>F[k].split('|'),L=['O','P','E','N'].map(R);
 sculpt('Open sign',3,[2,2,1],'f',K=>{for(const x of[3,25]){K.b(x,x+3,0,25,6,9,(X,y,z)=>X===x||z===9?D_BRN[1]:D_BRN[0]);K.b(x-1,x+4,0,1,4,11,(X,y,z)=>y?D_BRN[0]:D_BRN[2]);}
  K.b(4,27,7,20,7,8,(x,y,z)=>y===7||y===20?D_BRN[2]:D_BRN[0]);K.b(4,27,8,18,7,8,(x,y)=>(y-8)%4===3?D_BRN[2]:hs(x>>2,y>>2,3)>.6?RBR[1]:RBR[0]);
  for(const s of[0,1])for(let i=0;i<4;i++)for(let v=0;v<8;v++)for(let u=0;u<5;u++)if(L[i][v][u]==='1'){const x=5+i*6+u-(i>1?1:0);K.put(s?31-x:x,17-v,s?6:9,v<4?D_GOLD[1]:D_GOLD[0]);}
  for(let z=5;z<11;z++){const y=27-Math.floor(Math.abs(z-7.5)*.5);K.b(1,30,y-1,y,z,z,(x,Y)=>Y<y?D_BRN[2]:x%7===3?D_BRN[2]:hs(x/7|0,z>>2,5)>.5?D_WOOD[2]:D_BRN[1]);}},{mat:'wood'});
 /* the wanted board: his poster on the front, plain planks behind */
 const PO=['.KKKKK..','KKKKKKK.','.KNNNK..','.NNNNN..','.NKNKN..','.NNNNN..','..NKN...'];
 sculpt('Wanted board',3,[2,2,1],'f',K=>{const C=D_BRN;for(const x of[3,26])K.b(x,x+2,0,31,6,9,(X,y,z)=>y===31?C[1]:X===x?C[1]:z===9&&(y%9)===4?C[2]:C[0]);
  K.b(5,26,14,28,7,8,(x,y,z)=>(y-14)%4===3?C[3]:hs(x>>3,y>>2,z)>.6?C[2]:C[0]);for(const y of[27,13])K.b(1,30,y,y+2,6,9,(x,Y,z)=>Y===y+2?C[1]:Y===y?C[2]:C[0]);
  K.b(9,22,14,28,9,9,(x,y)=>x===9||x===22||y===14||y===28?D_WOOD[2]:D_WOOD[0]);K.b(10,21,15,27,9,9,(x,y)=>x===10||x===21||y===15||y===27?D_WOOD[1]:STEM);for(let v=0;v<7;v++)for(let u=0;u<8;u++){const q=PO[v][u];if(q!=='.')K.put(12+u,25-v,9,q==='K'?C[3]:SANDS);}K.b(12,19,17,17,9,9,x=>x%3===2?STEM:C[2]);K.b(13,18,16,16,9,9,CAPD);
  for(const[x,y]of[[10,27],[21,27]])K.put(x,y,10,IRN[0]);},{mat:'wood'});
 /* the neon glass */
 sculpt('Neon sign',3,[2,3,1],'fc',K=>{const N=new Map(),k=(x,y)=>x+','+y,put=(x,y,c)=>N.set(k(Math.round(x),Math.round(y)),c);
  for(let y=26;y<41;y++){const w=(y-25)*.72;for(let x=15-Math.floor(w);x<=16+Math.floor(w);x++){const e=x<16-w+1.2||x>15+w-1.2;put(x,y,y>38?D_CYAN[3]:e?(y>33?D_CYAN[3]:D_PNK[1]):y>36?D_PNK[0]:y>34?D_PNK[1]:y>31?D_PNK[0]:D_PNK[2]);}}
  for(let y=9;y<27;y++)for(const x of[15,16])put(x,y,x===15?D_CYAN[1]:D_CYAN[0]);for(let x=9;x<=22;x++){put(x,8,D_CYAN[0]);put(x,7,x>11&&x<20?D_CYAN[1]:D_CYAN[0]);}
  for(const[q]of N){const[a,b]=q.split(',').map(Number);for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++)if(i*i+j*j<=10)K.b(a+i,a+i,b+j,b+j,7,8,Math.hypot(i,j)>2.4?D_CAR[1]:D_CAR[0]);}
  for(const[q,c]of N){const[a,b]=q.split(',').map(Number);K.put(a,b,9,c);K.put(a,b,6,c);}for(const x of[14,15,16,17])K.b(x,x,0,5,6,9,(X,y,z)=>X===14||z===9?IRN[0]:IRN[2]);K.b(11,20,0,1,4,11,(x,y)=>y?IRN[2]:IRON);},{mat:'glass',lights:[[16,34,16,70,3],[16,34,-1,56,3]]},{also:13});}

/* ---------- lamps ---------- */
sculpt('Lamp table',10,[1,2,1],'c',K=>{const C=[...hues(0xc8642c,0xe08a38,0x9c3f2a),D_RED[2]];for(const x of[2,12])for(const z of[2,11])K.b(x,x+1,0,3,z,z+1,z>9?C[2]:C[3]);
  K.b(1,14,3,13,1,13,(x,y,z)=>{if(z===13)return x===1||x===14||y===3||y===13||y===8?C[2]:(y===6||y===11)&&x>6&&x<9?KNOB:y===4||y===9?C[2]:C[0];return y===3?C[3]:C[2];});K.b(0,15,14,15,0,14,(x,y,z)=>y===15?(z%5===4?C[0]:C[1]):C[2]);
  K.c(7.5,7,16,16,3.2,C[2]);K.c(7.5,7,17,19,y=>[2.2,2.8,1.8][y-17],y=>C[1]);K.c(7.5,7,20,30,y=>y<22?4.6+(y-20)*.5:y<26?5.6:Math.sqrt(Math.max(1,31-(y-26)**2*1.35)),(x,y,z)=>{const a=((Math.atan2(z-7,x-7.5)/Math.PI*5+10)%1)<.3;return y===20?FIRE2:y<23?(a?FIRE2:LAMP):y>27?hue(0xffe9b0,F_CO):a?LAMP:FIRE1;});},{mat:'wood',lights:[[8,24,8,78],[8,9,24,46]]},{also:12});
sculpt('Floor lamp',10,[1,3,1],'e',K=>{const C=hues(0x8a4a30,0xb06a3e,0x5c2f2c);K.c(7.5,7.5,0,2,y=>[6,6,4.4][y],(x,y,z)=>y===0?C[2]:y===2?C[1]:(x+z)%5===0?C[1]:C[0]);K.b(6,9,3,3,6,9,C[2]);K.b(7,8,3,31,7,8,(x,y)=>x===7?C[1]:C[0]);K.b(6,9,24,25,6,9,C[2]);
  /* the green glass: ribs, darker at its lip, open at the top so you see the bulb */
  K.c(7.5,7.5,27,40,y=>y<30?6.3+(y-27)*.3:y<35?7.3:Math.max(3.6,7.4-(y-34)*.62),(x,y,z)=>{const a=(Math.atan2(z-7.5,x-7.5)/Math.PI*6+12)%1;return y===27||y===40?D_GRN[2]:a<.24?D_GRN[2]:a>.5&&a<.78?D_GRN[1]:D_GRN[0];},1,0);K.c(7.5,7.5,36,40,2.6,(x,y)=>y>38?0:y===38?FIRE1:0);K.c(7.5,7.5,27,29,4.6,(x,y)=>y<29?0:LAMP);K.b(7,8,27,29,7,8,C[0]);},{mat:'metal',lights:[[8,24,8,96]]},{one:1});
sculpt('Street lamp',3,[1,3,1],'e',K=>{const C=hues(0x74423a,0x9a6248,0x4c2a30,0xc08a5c);K.b(2,13,0,1,2,13,C[2]);K.b(3,12,2,9,3,12,(x,y,z)=>{const e=(x===3||x===12?1:0)+(z===3||z===12?1:0);return y===9?C[1]:e>1?C[2]:y===8||y===3?C[2]:hs(x>>1,y>>1,z>>1)>.75?C[1]:C[0];});K.b(4,11,10,11,4,11,(x,y)=>y===11?C[1]:C[0]);
  K.c(7.5,7.5,12,32,y=>y<14?3:y>20&&y<25?2.7:1.6,(x,y,z)=>y===21||y===24||y===12?C[2]:y===23?C[3]:x<7?C[1]:C[0]);K.b(5,10,32,32,5,10,C[2]);K.b(4,11,33,33,4,11,C[1]);
  K.b(4,11,34,40,4,11,(x,y,z)=>{const e=(x===4||x===11?1:0)+(z===4||z===11?1:0);return e===2?C[2]:e&&(x===7||x===8||z===7||z===8)&&y<35?C[0]:y>38?FIRE1:LAMP;});K.b(3,12,41,41,3,12,C[2]);for(let y=42;y<47;y++){const q=[4,4,3,2,.6][y-42];K.c(7.5,7.5,y,y,q+.5,(x,Y,z)=>Y===42?C[1]:x<7?C[1]:C[0]);}},{mat:'metal',lights:[[8,37,8,88]]},{one:1});

/* ---------- the yard ---------- */
sculpt('Mailbox',3,[1,2,1],'c',K=>{const C=D_RED;K.b(7,8,0,11,6,8,(x,y,z)=>x===7&&z===8?D_WOOD[0]:x===7?D_WOOD[2]:D_BRN[0]);K.b(6,9,0,0,5,9,D_BRN[2]);K.b(3,12,11,23,3,11,(x,y,z)=>{if(y===11)return C[2];if(z===11){if(x===3||x===12||y===12)return C[2];if(y>=20&&y<=21&&x>=5&&x<=10)return y===21?D_BRN[3]:C[2];if(x===4&&y<19)return C[1];if(y===16&&x>6&&x<9)return KNOB;return y===18?C[2]:C[0];}return z===3?C[2]:y===22?C[1]:C[0];});
  K.b(2,13,24,25,2,12,(x,y,z)=>y===24?C[2]:x===2||z===12?C[3]:C[1]);K.b(3,12,26,26,3,11,C[0]);K.b(13,13,14,20,6,7,(x,y,z)=>y>17?FLY:IRN[2]);K.b(13,13,18,20,5,6,FLY);},{mat:'metal'});
/* his bench. Two side by side are one long bench */
{const C=D_WOOD,k=rowUp('bench'),g=q=>{const l=q&1,r=q&2;return(x,y,z)=>{if((!l&&x<1)||(!r&&x>14))return 0;const leg=(!l&&x>=2&&x<=4)||(!r&&x>=11&&x<=13);if(z<3||z>12)return 0;
    if(z<=4&&y>=0&&y<16&&leg)return y>14?C[1]:z===4?C[2]:C[3];if(y<6)return leg&&z>=10&&z<=11?(z===11?C[2]:C[3]):leg&&y===3&&z>4?C[3]:y===5&&z>4&&z<12?C[3]:0;
    if(y<=7)return z===12?(y===7?C[1]:C[0]):y===6?C[2]:z===5||z===8?C[3]:hs(x>>2,z,6)>.7?C[0]:C[1];if(z===5&&((y>=9&&y<=10)||(y>=12&&y<=14)))return y===10||y===14?C[1]:hs(x>>2,y,7)>.75?C[2]:C[0];return 0;};};
 ID.bench.forEach((id,r)=>{Object.assign(M[id],{gen:rotY(g(0),r),rot:r,fk:'bench',g0:g,seat:null});KIND[id]=k;});IT('Bench').auto='back';}
{const R=hues(0x9c3a30,0xc2583c,0x6b2630,0x3f1c26);
 sculpt('Fire barrel',3,[1,2,1],'c',K=>{K.c(7.5,7.5,0,15,y=>y===0||y===5||y===10||y===15?6.2:5.7,(x,y,z)=>{const q=Math.hypot(x-7.5,z-7.5);if(y>13&&q<4.8)return y===14?FIRE2:0;if(y===0||y===15)return R[2];if(y===5||y===10)return x<6?R[1]:R[2];const h=hs((x+z)>>2,y>>2,3);if(q>4.6&&(y===3||y===8)&&(x+z*2)%7===0)return FIRE2;return y===4||y===9?R[2]:h>.8?R[2]:x<5||h<.2?R[1]:R[0];});
  K.l(4,14,6,11,17,9,1,LG);K.l(10,14,4,6,18,10,1,LGD);for(let y=14;y<29;y++)for(let z=1;z<15;z++)for(let x=1;x<15;x++){const t=(y-14)/15,q=Math.hypot(x-7.5+Math.sin(y*.7)*t*1.6,z-7.5),r=(5*(1-t)**.8)*(.8+hs(x>>1,y>>1,z>>1)*.4);if(q<r)K.put(x,y,z,t<.22?FIRE1:t<.5?(hs(x>>1,y>>1,z>>1)>.45?FIRE1:FIRE2):t<.75?FIRE2:FIRE3);}},{mat:'metal',lights:[[8,30,8,92]],fire:[8,24,8,2]},{one:1});}
/* the small fountain: dark stones in a ring, one jet */
sculpt('Fountain',3,[3,3,3],'ff84020',K=>{const C=D_STN,W_=D_WAT,ring=(r0,r1,y0,y1,n,off)=>K.c(23.5,23.5,y0,y1,r1,(x,y,z)=>{const q=Math.hypot(x-23.5,z-23.5),a=((Math.atan2(z-23.5,x-23.5)/Math.PI/2+1)*n+off)%1,b=Math.floor(((Math.atan2(z-23.5,x-23.5)/Math.PI/2+1)*n+off)%n);if(q<r0)return undefined;if(a<.07||a>.95)return C[4];if(y===y1)return q>r1-1.2?C[3]:hs(b,n,1)>.6?C[3]:C[1];return y===y0?C[4]:hs(b,n,y0)>.6?C[0]:C[2];});
  K.c(23.5,23.5,0,1,21,C[2]);ring(15.5,22.8,0,4,14,.3);ring(15.5,21.8,5,8,14,.8);ring(15.5,22.8,9,11,14,.3);K.c(23.5,23.5,1,8,16,(x,y,z)=>{const q=Math.hypot(x-23.5,z-23.5);return y<8?W_[3]:q>14.6?W_[3]:(q>4.5&&q<6)||(q>9.4&&q<10.4&&hs(x>>2,z>>2,4)>.4)?W_[1]:q<4.5?W_[2]:hs(x>>1,z,3)>.86?W_[1]:W_[0];});
  K.c(23.5,23.5,9,36,y=>y<11?4-(y-9)*.7:y>32?3:2.1,(x,y,z)=>x<22.6?W_[2]:x>24.6?W_[0]:W_[1]);K.e(23.5,37,23.5,6,3.4,6,(x,y,z)=>y<36&&Math.hypot(x-23.5,z-23.5)<3?undefined:y>38&&hs(x>>1,1,z>>1)>.35?W_[2]:W_[1]);for(let i=0;i<8;i++){const a=i*.785;K.l(23.5+Math.cos(a)*5,36,23.5+Math.sin(a)*5,23.5+Math.cos(a)*6.6,32,23.5+Math.sin(a)*6.6,.6,i&1?W_[2]:W_[1]);}},{mat:'stone',jet:[[23.5,36,23.5,6,8]]},{one:1});

/* the boss, all in gold: top hat, a face you can read, a long coat buttoned up, hands in its pockets */
sculpt('Golden boss',3,[2,4,2],'ffff',K=>{const G=D_GOLD,S=D_STN,X=15.5,Z=14.5;
  K.b(3,28,0,2,3,26,(x,y,z)=>y===2?S[3]:S[0]);K.b(5,26,3,8,5,24,(x,y,z)=>y===8||y===3?S[2]:z===24&&x>10&&x<21&&y>3&&y<8?(y===7||y===4||x===11||x===20?G[2]:G[1]):S[0]);K.b(4,27,9,11,4,25,(x,y,z)=>y===11?S[3]:y===9?S[2]:S[1]);
  /* shoes, trousers */
  for(const s of[-1,1]){const x=X+s*3.4;K.e(x,12.6,Z+2.4,2.7,2.2,5,(a,b,c)=>b<13?G[4]:G[0]);K.c(x,Z,13,20,2.7,G[2]);}
  /* the coat: closed, wide at the hem, in at the waist, out to the shoulders */
  K.c(X,Z,18,44,y=>y<31?7.6-(y-18)*.11:y<41?6.2+(y-31)*.17:7.9-(y-40)*1.1,(x,y,z)=>y===18?G[4]:y===19?G[2]:G[0],.74);
  const face=(x,y,c,up=0)=>{for(let z=28;z>10;z--)if(K.get(x,y,z)){K.put(x,y,z+up,c);return;}};
  /* arms: out at the elbow, into the pockets. No hole between them and the coat */
  for(const s of[-1,1]){const sh=[X+s*7.2,40.5,Z],el=[X+s*9.4,33,Z],hd=[X+s*6.6,27.5,Z+3.8];K.l(...sh,...el,2.7,G[0]);K.l(...el,...hd,2.5,G[0]);K.e(...sh,3,2.8,3.2,G[0]);for(let y=29;y<39;y++)for(let x=1;x<4;x++)for(let z=12;z<18;z++){const q=Math.round(X+s*(4+x));if(!K.get(q,y,z))K.put(q,y,z,G[2]);}
    for(let x=0;x<4;x++)face(Math.round(X+s*(4.6+x)),25,G[4]);}
  /* where it closes, three buttons, the collar, shirt and tie */
  for(let y=19;y<36;y++)face(16,y,G[4]);for(const y of[24,29,34])face(14,y,G[3]);
  for(let y=36;y<45;y++){const w=(y-35)*.36;for(const s of[-1,1])for(let k=1;k<4;k++)face(Math.round(X+s*(w+k)),y,k===3?G[2]:G[1],k<3?1:0);for(let x=Math.ceil(X-w);x<=X+w;x++)face(x,y,Math.abs(x-X)<1?G[4]:G[3]);}
  /* the head, a size bigger than life like everyone's: light skin, dark eyes, a nose, a moustache */
  K.c(X,Z,44,46,3.4,G[2]);K.e(X,50.5,Z+.6,5.4,5.6,5.2,(x,y,z)=>z<Z||Math.abs(x-X)>4.7?G[0]:G[1]);for(const s of[-1,1]){K.e(X+s*5.4,50.4,Z,1.1,1.7,1.5,G[0]);const x=Math.round(X+s*2.5);for(const b of[50,51,52])face(x,b,D_INK);for(let k=1;k<5;k++)face(Math.round(X+s*(k-.5)),k>3?47:48,G[4]);}
  K.b(15,16,49,51,20,20,G[3]);
  /* the hat */
  K.c(X,Z,55,56,y=>7.2,(x,y,z)=>y===55?G[4]:Math.hypot(x-X,z-Z)>6?G[1]:G[0]);K.c(X,Z,57,63,5,(x,y,z)=>y<59?G[4]:y===63?G[1]:x<13?G[1]:G[0]);},{mat:'metal'});

/* the getaway car: a 1930s coupe, long bonnet, big round wings, wheels with red hubs. It stands the way he drew it, nose to the left */
sculpt('Getaway car',3,[5,2,3],'fffffffc',K=>{const C=D_CAR,WN=hues(0x5e4448,0x9a7a78),ZM=23.5,wx=[17,62],TAIL=226,prof=x=>x<8?0:x<36?19+(x-8)*.09:x<41?21+(x-36)*1.9:x<56?31:x<74?31-(x-55)**1.55*.24:0;
  /* the body: bonnet, then the cabin, then the round tail. hw: half how wide it is there */
  for(let x=7;x<77;x++)for(let y=6;y<32;y++){const top=Math.min(31,prof(x)),bon=x<37;if(y>top)continue;let hw=bon?7.5+(x-7)*.17:13;if(x>60)hw=13-(x-60)*.22;if(y>20)hw=Math.min(hw,12.4-(y-20)*.24);if(bon&&y>16)hw-=(y-16)*.55;if(top-y<1.4)hw-=1.6;if(y<8)hw-=1;
    for(let z=Math.ceil(ZM-hw);z<=ZM+hw;z++){const sd=Math.min(z-ZM+hw,ZM+hw-z),side=sd<1,t=top-y<1;let c=t?C[1]:side?C[0]:C[2];if(side&&y===20&&x>8&&x<70)c=C[3];if(bon&&side&&y>10&&y<17&&x>14&&x<32&&x%3===0)c=C[4];if(bon&&t&&Math.abs(z-ZM)<1)c=C[3];if(x>56&&!side&&top-y<3)c=[TAIL,3];
      if(side&&(x===38||x===55)&&y<21)c=C[4];if(side&&y===17&&x>=51&&x<=53)c=IRN[3];
      /* the glass: side windows, windscreen, the little one behind */
      if(y>21&&y<29&&side&&x>42&&x<56)c=x===43||x===55?C[1]:y===28||y===22?C[1]:(x+y)%9<2?WN[1]:WN[0];if(x<43&&y>21&&y<29&&x>=36&&!side&&(y>prof(x-1)-1))c=Math.abs(z-ZM)<.6?C[1]:(z+y)%9<2?WN[1]:WN[0];if(x>62&&y>21&&y<27&&Math.abs(z-ZM)<6&&top-y<3)c=WN[0];K.put(x,y,z,c);}}
  /* boot lid */
  for(let y=10;y<20;y++)for(const z of[15,32])for(let x=78;x>60;x--)if(K.get(x,y,z)){K.put(x,y,z,C[4]);break;}
  /* wings and running boards */
  for(const s of[-1,1]){const zo=ZM+s*16;for(const[cx,r]of[[wx[0],11.5],[wx[1],11.5]])for(let x=cx-13;x<=cx+14;x++)for(let y=4;y<18;y++){const q=Math.hypot(x-cx,(y-5)*.98);if(q>r+.6||q<r-2.6||y<5&&x>cx-9&&x<cx+9)continue;for(let k=0;k<8;k++){const z=Math.round(zo-s*(k-1.5)),rd=k<1&&q>r-.6;if(rd)continue;K.put(x,y,z,q>r-.7?(k<2?C[3]:C[1]):k<2?C[0]:C[2]);}}
    for(let x=27;x<52;x++)for(let k=0;k<6;k++)K.b(x,x,4,5,Math.round(zo-s*(k-1)),Math.round(zo-s*(k-1)),(a,y)=>y===5?(k<1?IRN[2]:C[1]):C[4]);
    /* wheels */
    for(const cx of wx)for(let y=0;y<14;y++)for(let x=cx-7;x<=cx+7;x++){const q=Math.hypot(x-cx,y-6.5);if(q>7)continue;for(let k=0;k<5;k++){const z=Math.round(zo-s*k);K.put(x,y,z,q>5?(k<1?IRON2:ASP[1]):q>4?IRN[2]:k<1?(q<1.3?CAPR:q<2.4?IRN[3]:C[1]):C[4]);}}
    /* headlamps on their stalks */
    K.b(9,10,13,16,Math.round(ZM+s*9.5),Math.round(ZM+s*9.5),IRN[2]);K.e(9,18.5,ZM+s*10,2.6,2.6,2.6,(x,y,z)=>x<8?WBL:x<9?IRN[3]:IRN[0]);K.b(74,75,13,14,Math.round(ZM+s*10),Math.round(ZM+s*10)+1,CAPR);}
  /* grille, badge, bumpers */
  for(let y=7;y<21;y++)for(let z=17;z<31;z++){const e=Math.abs(z-ZM);if(e>6.6-(y>17?(y-17)*1.3:0)-(y<9?(9-y)*1.4:0))continue;K.put(6,y,z,e>5-(y>17?(y-17)*1.3:0)||y>18||y<8?IRN[0]:z&1?IRN[2]:C[4]);K.put(5,y,z,e>5.2-(y>17?(y-17)*1.3:0)||y>18?IRN[1]:0);}K.b(6,8,21,23,23,24,IRN[3]);
  for(const x of[2,77])K.b(x,x+1,6,8,8,39,(a,y,z)=>z<10||z>37?IRN[0]:y===8?IRN[3]:y===7?IRN[1]:IRN[2]);for(const z of[14,33]){K.b(3,7,6,7,z,z+1,IRN[2]);K.b(74,77,6,7,z,z+1,IRN[2]);}K.b(8,74,4,6,14,33,C[4]);},{mat:'metal',ico:{half:1,c:()=>({d:D_CAR[0],m:D_CAR[1],b:D_CAR[2],h:D_CAR[3],v:hue(0x5e4448),s:IRN[3],g:IRN[0],w:WBL}),rows:['....mmmmmm','...mhhhhhh','...mmmmmmm','...hvvvvvv','..bhvvvvvv','..bhvvvvvv','..bmmmmmmm','..bmmhmmmb','.bbmmmhmss','.mmsssdsgg','mddswwdsbg','hddswwdsbg','hddsssdsbg','dddddddsbg','ssssssssss','gggggggggg','bbbb......','bbbb......']}});

/* ---------- inside: the fun things ---------- */
/* the poker table: felt, a padded rail, cards and chips out, a hand on the go */
sculpt('Poker table',10,[3,1,2],'fc',K=>{const X=23.5,Z=15.5,sq=.74,R=20.4,q=(x,z)=>Math.hypot(x-X,(z-Z)/sq),W_=[...hues(0xc9764a,0xe39a63,0x8f4a3a),D_INK];K.c(X,Z,0,1,9,D_BRN[2],sq);K.c(X,Z,2,4,y=>8,(x,y,z)=>x<X-4?D_BRN[1]:D_BRN[0],sq);K.c(X,Z,4,10,y=>R-1-(10-y)**1.5*.62,(x,y,z)=>y===10?hue(0x43253f):y===6?hue(0x43253f):hue(0x2c1830),sq);
  K.c(X,Z,11,12,R,(x,y,z)=>{const e=q(x,z);return e>R-3.4?(y===12?(e>R-1.2?W_[0]:e>R-2.4?W_[1]:W_[0]):W_[2]):y===12?(e>R-4.3?D_FELT[2]:hs(x,z,5)>.85?D_FELT[1]:D_FELT[0]):W_[2];},sq);K.c(X,Z,13,13,R-1,(x,y,z)=>q(x,z)>R-3.2?W_[1]:undefined,sq);K.c(X,Z,12,12,9,(x,y,z)=>q(x,z)>8?D_FELT[2]:undefined,sq);
  const card=(x,z,r,c)=>{K.b(x,x+3,13,13,z,z+4,(a,y,b)=>(a===x||a===x+3)&&(b===z||b===z+4)?0:D_CARD);K.put(x+1,13,z+1,c);K.put(x+2,13,z+2,c);if(r)K.b(x+1,x+2,13,13,z+1,z+3,c);};card(8,12,0,D_INK);card(13,13,0,CAPR);card(19,14,0,CAPR);card(24,14,0,D_INK);
  const chip=(x,z,h,a,b)=>{for(let y=13;y<13+h;y++)K.c(x,z,y,y,1.6,(X_,Y,Z_)=>(X_+Z_+y)%3===0?b:a);};chip(33,10,4,BLU3[0],WHT2);chip(28,8,3,CAPR,WHT2);chip(37,15,2,D_INK,WHT2);chip(22,23,3,CAPR,WHT2);},{mat:'wood'},{also:13});
/* the little robot */
sculpt('Robot pal',10,[1,2,1],'c',K=>{const C=D_NAVY;for(const x of[4,9]){K.b(x,x+2,0,1,5,10,(a,y,z)=>z>9?C[1]:C[2]);K.b(x,x+2,2,3,6,8,C[3]);}K.e(7.5,6.4,7.3,4.4,3.7,3.7,(x,y,z)=>y<5?C[3]:C[2]);K.b(6,9,6,7,10,10,(x,y)=>y===7?C[1]:C[0]);
  for(const s of[-1,1]){K.l(7.5+s*4.4,8,7,7.5+s*6.2,4,8,1.1,C[2]);K.e(7.5+s*6.4,3,8.4,1.4,1.2,1.4,C[1]);}K.b(5,10,10,10,5,9,C[3]);K.e(7.5,15,7.5,7,5.2,6,(x,y,z)=>{if(y<=11)return C[2];return x+(20-y)<8&&y>15?C[4]:x<5||y>17?C[1]:x>11?C[2]:C[0];});
  /* two bright eyes */
  for(const[x,y,c]of[[3,14,1],[4,14,1],[5,14,1],[4,15,1],[3,15,1],[5,15,3],[6,14,3],[5,13,3],[4,13,3],[3,13,3],[12,14,1],[11,14,1],[10,14,1],[11,15,1],[12,15,1],[10,15,3],[9,14,3],[10,13,3],[11,13,3],[12,13,3]])for(let z=15;z>5;z--)if(K.get(x,y,z)){K.put(x,y,z,c===3?C[3]:c?D_CYAN[1]:D_CYAN[0]);break;}
  K.b(0,1,14,16,6,8,C[2]);K.b(14,15,14,16,6,8,C[2]);K.b(7,8,20,21,7,8,C[2]);K.b(8,8,22,24,7,7,C[2]);K.b(9,10,24,25,7,8,(x,y)=>y>24?C[4]:C[1]);},{mat:'metal',lights:[[8,15,18,26,1]]},{also:13});
/* the arcade machine: purple sides with a pink edge, a lit sign, the screen set back, a stick and buttons */
{const L=['..YY......WW.WW.','.YYYY..R..WWWWW.','YYYYYY.RR.WWWWW.','.YYYY..R...WWW..','..YY........W...'],S=['................','..P..P....P..P..','..PPPP....PPPP..','.PPWPPP..PPWPPP.','.PPPPPP..PPPPPP.','..P..P....P..P..','.......W........','.......W....K...','..K...RRR...KK..','.KKK.RRRRR.KKKK.'];
 sculpt('Arcade machine',10,[2,3,1],'fc',K=>{const C=D_PUR,Kk=D_INK,pk=hue(0xe45ac0),front=y=>y<2?13:y<13?12:y<17?15:y<19?14:y<31?8-(y-19)*.28:y<32?8:10;
  for(let y=0;y<37;y++)for(let z=0;z<=front(y);z++)for(let x=5;x<=26;x++){const f=z>front(y)-1,side=x<7||x>24,e=y<1||y>35||z<1||f;if(!side&&y>18&&y<31&&z>front(y)-2)continue;
    let c=side?(x===5||x===26?(e?D_PNK[0]:(y<14&&z+y*.8<13)||(y>15&&y<33&&z<5&&(z+y)%16<4)?C[2]:C[0]):f||y>35?pk:C[2]):y>35?(z<1||f?pk:C[2]):z<1?(y>32?BLU3[0]:(y>18&&y<28&&x>9&&x<22&&y%3===0)?Kk:x===7||x===24?C[3]:BLU3[1]):y<2?pk:C[3];
    if(!side&&f&&y>=2&&y<13){c=x>11&&x<20&&y>2&&y<10?(x===12||x===19||y===3||y===9?Kk:y===6&&x>13&&x<18?D_PNK[2]:BLU3[1]):y===12?Kk:C[3];}K.put(x,y,z,c);}
  /* the panel you play on: a stick, four buttons */
  for(let y=13;y<18;y++)K.b(4,27,y,y,7,y>15?14:15,(x,Y,z)=>Y<14?Kk:x<5||x>26?D_PNK[0]:Y>16?BLU3[0]:BLU3[1]);K.b(9,10,18,20,11,11,Kk);K.e(9.5,21.6,11,1.6,1.6,1.6,D_PNK[1]);for(const[x,z,c]of[[15,12,CAPR],[18,11,FLY],[21,12,D_CYAN[0]],[18,13,D_GRN[0]]])K.b(x,x+1,18,18,z,z,c);
  /* the screen, leaning back a little */
  const lit=[hue(0x2a6fd0,F_CO,50),hue(0xffd84f,F_CO)];for(let v=0;v<12;v++){const y=30-v,z=Math.floor(8-(y-19)*.28)-1;K.b(7,24,y,y,z,z,x=>x<8||x>23||v===11?Kk:({'.':lit[0],P:D_PNK[1],W:D_CYAN[3],K:D_CYAN[0],R:D_PNK[0]}[(S[v]||S[0])[x-8]]));}
  /* the sign */
  K.b(7,24,31,35,8,10,(x,y,z)=>z<10?C[3]:({'.':D_PNK[0],Y:lit[1],W:D_CYAN[3],R:D_CYAN[1]}[L[35-y][x-8]]||D_PNK[2]));},{mat:'metal',lights:[[16,25,22,50,3],[16,33,20,36,3]]},{also:13});}
/* the safe */
sculpt('The safe',10,[2,2,1],'f',K=>{const C=hues(0x4f4d62,0x6b697e,0x37354a,0x8a889c),G=hues(0xe0b23c,0xffe28a,0x8f6426);for(const x of[7,21])for(const z of[2,12])K.b(x,x+3,0,1,z,z+1,D_INK);
  K.b(5,26,2,21,1,14,(x,y,z)=>{const e=(x===5||x===26?1:0)+(y===2||y===21?1:0)+(z===1||z===14?1:0);if(e>1)return y===21?C[3]:C[2];const rv=(a,b,p,q)=>(a===7||a===24||a===p)&&(b===4||b===19||b===q);if(y===21)return C[1];if(z===1)return(x===8||x===23)&&(y===5||y===18)?G[0]:C[0];if((x===5||x===26)&&(z===3||z===12)&&(y===4||y===12||y===19))return G[0];return x===5?C[1]:hs(x>>2,y>>2,z>>2)>.8?C[2]:C[0];});
  K.b(7,24,4,19,15,15,(x,y)=>{const a=x===7||x===24,b=y===4||y===19;return a&&b?0:a||b?C[3]:C[1];});K.b(9,22,6,17,15,15,(x,y)=>x===9||x===22||y===6||y===17?C[2]:C[0]);K.b(24,25,6,8,15,15,G[2]);K.b(24,25,15,17,15,15,G[2]);
  for(let y=5;y<19;y++)for(let x=8;x<24;x++){const q=Math.hypot(x-14.5,y-11.5);if(q<5)K.put(x,y,15,q>4?G[0]:q<1.4?G[1]:q<2.4?G[2]:(x+y)%3?C[2]:G[2]);}K.b(20,21,10,14,15,15,G[0]);K.put(20,14,15,G[1]);for(const[x,y]of[[8,18],[23,18],[8,5],[23,5]])K.put(x,y,15,G[0]);},{mat:'metal'},{also:13});
/* the teleporter: a metal ring with lights round it, a glowing pool in the middle */
sculpt('Teleporter',10,[2,2,2],'f0',K=>{const C=D_LIL,X=15.5;K.c(X,X,0,1,15.4,C[3]);K.c(X,X,2,4,y=>y===2?15.6:15.2,(x,y,z)=>{const a=Math.floor((Math.atan2(z-X,x-X)/Math.PI/2+1)*24)%24,q=Math.hypot(x-X,z-X);return q<13?C[2]:y===3&&a%6===0?D_CYAN[0]:a%3===0?C[3]:C[2];});
  K.c(X,X,5,6,15,(x,y,z)=>{const q=Math.hypot(x-X,z-X),a=Math.floor((Math.atan2(z-X,x-X)/Math.PI/2+1)*24)%24;if(q<8)return y===5?D_CYAN[q<4?3:q<6?1:0]:0;if(q<9.2)return D_CYAN[2];return q>14?C[2]:q<10.4?C[3]:a%4===0?C[4]:a%4===2?C[2]:C[0];});K.c(X,X,7,7,12.6,(x,y,z)=>Math.hypot(x-X,z-X)<9.6?undefined:((Math.floor((Math.atan2(z-X,x-X)/Math.PI/2+1)*12)%3)?C[0]:C[4]));},{mat:'metal',lights:[[16,30,16,74,1]],jet:[[15.5,7,15.5,7,-1]]},{also:13,one:1});
/* the hologram: a see-through world over a purple base */
sculpt('Hologram',10,[2,3,2],'ff0',K=>{const C=hues(0x6f83c0,0x9ab0e4,0x3f4470,0x2a2c4c),X=15.5;K.c(X,X,0,6,y=>[12,13,13,12.4,12.6,13,12][y],(x,y,z)=>{const a=Math.floor((Math.atan2(z-X,x-X)/Math.PI/2+1)*16);return y===6?(Math.hypot(x-X,z-X)>10?C[1]:C[0]):y===3?C[3]:y===4?C[0]:(a+(y>3?1:0))%4===0?C[3]:C[2];});K.c(X,X,7,7,9.6,(x,y,z)=>Math.hypot(x-X,z-X)>7.6?D_CYAN[2]:D_CYAN[1]);K.c(X,X,8,10,y=>6-(y-8)*1.4,D_CYAN[1]);
  K.e(X,21,X,9.6,10.2,9.6,(x,y,z)=>{const dx=x-X,dy=y-21,dz=z-X,q=Math.hypot(dx,dy,dz);if(q<8)return D_CYAN[0];const n=Math.sin(dx*.42+dy*.3+1)+Math.sin(dz*.47-dy*.36+2)+Math.sin((dx+dz)*.3+dy*.22);return dx<-3&&dy>3&&n<1.1?D_CYAN[1]:n>.75?D_CYAN[2]:n>.55?D_CYAN[1]:D_CYAN[0];});},{mat:'glass',lights:[[34,27,16,80,1],[-2,27,16,80,1],[16,27,34,80,1],[16,27,-2,80,1]],jet:[[15.5,12,15.5,9,-1]]},{also:13,one:1});
/* his treasure chest stands open, full of gold. It takes the place of the closed one */
{const G=D_GOLD,wd=hues(0x7c4636,0x9a5e46,0x4f2a2a),S=D_STEEL;
 sculpt('Treasure chest',7,[2,2,1],'f',K=>{const band=x=>x<6||x>25||x===15||x===16;K.b(4,27,0,11,3,14,(x,y,z)=>{if(x===4||x===27)return z<5||z>12||y<2||y>9?S[(y>9)?1:0]:y%4===3?wd[2]:wd[0];if(z===14||z===3)return y<2||y>9?(y===11?S[1]:S[0]):band(x)?S[0]:y%4===3?wd[2]:hs(x>>2,y>>2,3)>.6?wd[1]:wd[0];return y>8?0:wd[2];});
  K.b(14,17,6,11,15,15,(x,y)=>x>14&&x<17&&y>6&&y<9?D_INK:y===11?S[3]:S[1]);for(const[x,y]of[[5,10],[26,10],[5,1],[26,1]])K.put(x,y,15,S[3]);
  /* gold up to the brim and over */
  for(let z=4;z<14;z++)for(let x=5;x<27;x++){const h=10+Math.round(4.4*(1-((x-15.5)/11)**2)*(1-((z-9)/9)**2)+hs(x>>1,z>>1,5)*1.8);K.b(x,x,8,h,z,z,(a,y,b)=>{const n=hs(a>>1,y,b>>1);return n>.8?G[3]:n>.45?G[1]:n>.18?G[0]:G[2];});}
  /* the lid, tipped right back: a half barrel with its hollow to you */
  for(let x=4;x<28;x++)for(let y=11;y<28;y++)for(let z=0;z<11;z++){const u=(y-12)*.94+(z-3)*.34,v=-(y-12)*.34+(z-3)*.94,q=Math.hypot(u-6.6,v*1.05);if(v>.2||q>7||u<0||u>13.4)continue;const shell=q>5.4||x<6||x>25;if(!shell)continue;K.put(x,y,z,x<6||x>25||x===15||x===16?S[q>6.2?0:2]:u<1.4||u>12?S[1]:(Math.round(u)%3===0)?wd[2]:q<6.2?wd[2]:wd[0]);}
  for(const[x,z,c]of[[1,13,0],[2,14,1],[3,12,2],[29,13,1],[30,12,0],[28,14,3],[30,14,2],[1,11,1],[29,10,0]])K.c(x,z,0,hs(x,z,1)>.5?1:0,1.3,(a,y,b)=>G[(a+b+c)%3]);},{mat:'wood'},{also:13});}

/* ---------- on the wall ---------- */
sculpt('Keystone Plaque',13,[3,2,1],'fc',K=>{const C=hues(0x7f9fd0,0xa8c4ec,0x5a78b4,0x2c3f7a),G=[hue(0x6fb6e0),hue(0x74e2ff,0,14),hue(0xe4faff)];K.b(1,46,4,24,0,0,C[3]);K.b(1,46,4,24,1,1,(x,y)=>{const e=Math.min(x-1,46-x,y-4,24-y);return e<1?C[3]:e<2?(y>22||x<3?C[1]:C[2]):e===2?C[2]:C[0];});K.b(1,46,4,24,2,2,(x,y)=>{const e=Math.min(x-1,46-x,y-4,24-y);return e===1?(y>22||x<3?C[1]:C[2]):undefined;});
  const sh=[(u,v)=>Math.hypot(u,v)-4.6,(u,v)=>Math.max(-v-4,Math.abs(u)-(4.8-(v+4)*.52)),(u,v)=>Math.max(Math.abs(u),Math.abs(v))-4,(u,v)=>(Math.abs(u)+Math.abs(v)-6.2)*.75];sh.forEach((f,i)=>{const cx=8.5+i*10,cy=14;for(let y=5;y<24;y++)for(let x=Math.floor(cx-6);x<=cx+6;x++){const q=f(x-cx,y-cy);if(q>1.05)continue;K.put(x,y,1,C[3]);if(q>0)continue;K.put(x,y,2,q>-1.1?(y>cy&&x<cx?G[2]:G[1]):G[0]);}});
  for(const[x,y]of[[40,24],[41,25],[42,24],[43,25],[44,24],[45,23],[46,22],[45,25],[46,24],[44,25],[46,21],[42,25]])K.b(x,x,y,y,1,3,(a,b,c)=>MOSS[(a+b+c)%3]);},{mat:'stone',mount:1,ico:{c:()=>({l:hue(0xa8c4ec),m:hue(0x5a78b4),k:hue(0x2c3f7a),c:hue(0x74e2ff,0,14),w:hue(0xe4faff),n:MOSS[1],o:MOSS[0]}),rows:['llllllllllllllllllonno','lmmmmmmmmmmmmmmmmmmnok','lmkkkkkkkkkkkkkkkkkkmk','lkwwkkwkkkwwwwkkkwkkmk','lwccckckkkcccckkccckmk','lwcccccckkcccckcccccmk','lcccckccckcccckkccckmk','lkcckccccccccckkkckkmk','lmmkkkkkkkkkkkkkkkkmmk','lmmmmmmmmmmmmmmmmmmmmk','kkkkkkkkkkkkkkkkkkkkkk']}});
sculpt('Gold Fish Plaque',13,[2,2,1],'f',K=>{const C=hues(0x5e1c26,0x7c2a30,0x3a1018),E=hues(0xc88870,0xe8b49c),G=D_GOLD;K.b(1,30,3,26,0,0,C[2]);K.b(1,30,3,26,1,1,(x,y)=>{const e=Math.min(x-1,30-x,y-3,26-y);return e<1?E[y>24||x<3?1:0]:(y-3)%5===0?C[2]:hs(x>>3,y/5|0,2)>.6?C[1]:C[0];});K.b(1,30,3,26,2,2,(x,y)=>Math.min(x-1,30-x,y-3,26-y)<1?E[y>24||x<2?1:0]:undefined);
  for(const[x,y]of[[3,5],[28,5],[3,24],[28,24]])K.put(x,y,2,G[3]);
  /* the fish stands out of the wood: a round body, fins, a forked tail */
  K.e(12.5,16,1.6,9,4.8,3.6,(x,y,z)=>z<1?undefined:x<8&&x>6&&Math.abs(y-15.5)<4?G[2]:y>18?G[1]:y<13?G[2]:(x*2+y*3)%7===0?G[2]:y>16&&x<15?G[1]:G[0]);for(let i=0;i<6;i++){K.b(20+i,20+i,Math.round(15.5-i*.8),Math.round(16.5+i*.8),2,3,(x,y)=>i>3&&Math.abs(y-16)<i-2.4?0:y>16?G[1]:G[2]);}
  for(let i=0;i<8;i++)K.b(9+i,9+i,20,[20,21,22,23,23,22,21,20][i],2,3,(x,y)=>i%3===2?G[2]:G[0]);for(const[x,h]of[[10,3],[15,2]])K.b(x,x+2,12-h,11,2,3,G[2]);K.b(6,7,17,18,5,5,D_INK);K.put(6,18,5,G[3]);K.b(4,4,14,14,3,4,G[4]);K.b(11,20,5,7,2,2,(x,y)=>y===7?G[3]:y===5?G[2]:G[1]);},{mat:'wood',mount:1});

/* ---------- the pond ----------
   It is a hole in the ground: the water that is under everything shows, with its banks, squares join by themselves, and you can fish in it like in any other. One tap digs a small round one, the next one beside it makes it bigger */
{const C=[hue(0x3a2a22),DIRT2];item('Pond',5,{ids:[model((x,y,z)=>{const q=Math.max(Math.abs(x-7.5)-4,0)**2+Math.max(Math.abs(z-7.5)-4,0)**2;if(q>13||y>3)return 0;if(q>5.5)return y===3?(q>9?GRASS:C[1]):y>1?DIRT:C[1];return y===1?((x+z*2)%9===0||(z%5===2&&x>4&&x<8)?D_WAT[1]:D_WAT[0]):y<1?D_WAT[3]:0;},{mat:'earth'})],pond:1,mat:'earth',from:'shop'});
 const it_=IT('Pond'),BANKS=[0],lawn=M[IT('Grass').ids[0]];for(let m=1;m<16;m++){const id=model((x,y,z)=>{for(let k=0;k<4;k++)if(m>>k&1){const u=k===1||k===2?15-x:x,v=k>1?15-z:z;if(u<13&&v<13&&Math.hypot(13-u,13-v)>12.6)return lawn.gen(x,y,z);}return 0;},{mat:'earth'});BANKS.push(id);KEY[id]='pond:'+m;BYKEY.set(KEY[id],id);}OLD_.push([it_,BANKS]);
 const hole=(x,y,z)=>y===1&&!ROOM&&inG(x,y,z)&&freeAt(ci(x,1,z))&&KIND[at(x,0,z)]>0&&KIND[at(x,0,z)]<9;
 const cp=canPlace;canPlace=(it,x,y,z,r)=>it===it_?hole(x,y,z)&&(!PARK||cp(IT('Crate'),x,y,z,0)):cp(it,x,y,z,r);
 const pl=place;place=function(it,x,y,z,r,op){if(it!==it_)return pl(it,x,y,z,r,op);if(!canPlace(it,x,y,z,r))return null;const out=[],dug=new Set();for(let k=0;k<9;k++){const X=x+k%3-1,Z=z+(k/3|0)-1;if(k!==4&&!hole(X,1,Z))continue;const a=ci(X,1,Z),b=ci(X,0,Z);if(W[a])setCell(a,0,0,op);setCell(b,0,0,op);dug.add(b);out.push(b,a);}
    /* its corners are round */
    if(!LAND)for(let Z=z-2;Z<z+3;Z++)for(let X=x-2;X<x+3;X++){if(!inG(X,0,Z))continue;const i=ci(X,0,Z),was=BANKS.indexOf(W[i]);if(was<1&&!dug.has(i))continue;const dry=(X,Z)=>inG(X,0,Z)&&W[ci(X,0,Z)]&&BANKS.indexOf(W[ci(X,0,Z)])<1;let m=0;[[-1,-1],[1,-1],[1,1],[-1,1]].forEach(([p,q],k)=>{if(dry(X+p,Z)&&dry(X,Z+q))m|=1<<k;});if(m!==Math.max(0,was)){setCell(i,m?need(BANKS[m]):0,0,op);out.push(i);}}
    return out;};
 const sf=sprFor;sprFor=function(it,x,y,z,r){const o=sf(it,x,y,z,r);if(o.L.length>SEE_)o.L=seenFirst(o.L);return o;};}
/* only so many blocks of a thing can be shown while it floats over the ground (56): the ones that face you go first, so a whole building still looks like one */
const SEE_=56;
function seenFirst(L){const has=new Set(L.map(l=>l[0]+','+l[1]+','+l[2])),sx=yaw.s>0?-1:1,X=yaw.s*tilt.k,Z=yaw.c*tilt.k,k=l=>{let h=0;for(let t=1;t<7;t++)if(has.has((l[0]+Math.round(-X*t)*16)+','+(l[1]+t*16)+','+(l[2]+Math.round(Z*t)*16)))h++;return has.has(l[0]+','+l[1]+','+(l[2]+16))&&has.has(l[0]+','+(l[1]+16)+','+l[2])?9+h:h;};
  return L.map(l=>[k(l)*1e4-(l[1]*.3-yaw.s*l[0]+yaw.c*l[2]),l]).sort((a,b)=>a[0]-b[0]).map(q=>q[1]).slice(0,SEE_);}

/* ---------- what they do ---------- */
/* switched off: everything in it that glows goes dull, whichever box of colours it is from. Drawn once for each block, kept */
const DULL=new Map();
/* a lamp that is off: its own colour, gone pale and greyish, not black. Only colours that are there already */
const unlit=p=>{const g=p[0]*.3+p[1]*.59+p[2]*.11,f=k=>Math.max(0,Math.min(255,Math.round((p[k]*.6+g*.4)*.92)));return hue(f(0)<<16|f(1)<<8|f(2),0,999);};
function dullOf(id){id=baseOf(id);if(DULL.has(id))return DULL.get(id);need(id);const m=M[id],gl=v=>{const c=m.c[v],n=m.n[v];return(inBox(n)?pal2At(n,c)[3]:PAL[c][3])&(F_EM|F_CO);};
  const o=derive('dull'+id,id,(x,y,z)=>{const v=y<<8|z<<4|x,c=m.c[v];return!c?0:gl(v)?unlit(inBox(m.n[v])?pal2At(m.n[v],c):PAL[c]):[c,m.n[v]];},{light:0,light2:0,lights:0,fire:0,smoke:0,jet:0});M[o].isOff=1;DULL.set(id,o);return o;}
function flickAll(i){const L=wholeOf(i),off=!L.some(j=>M[W[j]].isOff);for(const j of L)W[j]=off?need(dullOf(W[j])):baseOf(W[j]);refresh(L,1);return!off;}
const oneOf=L=>L[Math.random()*L.length|0],nameIs=(n,f)=>WS.reduce((a,id,i)=>{if(id&&ITEM_OF[baseOf(id)]===ITEMS.indexOf(IT(n)))a.push(i);return a;},[]);
/* water and light that never stand still: droplets round a fountain, motes over the teleporter. Only near you, and only a few */
let JETS=[],DIALS=[];{const f=findLights;findLights=()=>{f();JETS=[];DIALS=[];for(let i=0;i<WS.length;i++){const m=WS[i]&&M[WS[i]];if(!m||!m.jet&&!m.dial)continue;const x=i%GX*16,z=((i/GX|0)%GZ)*16,y=(i/(GX*GZ)|0)*16;for(const j of m.jet||[])JETS.push([x+j[0],y+j[1],z+j[2],j[3],j[4]]);for(const d of m.dial||[])DIALS.push({x:x+d.p[0],y:y+d.p[1],z:z+d.p[2],R:d.p[3],n:d.n});}};}
function jetStep(dt){for(const j of JETS){if(Math.hypot(j[0]-me.x,j[2]-me.z)>230)continue;const a=Math.random()*6.283;if(j[4]<0){if(Math.random()<dt*7)bit(j[0]+Math.cos(a)*j[3]*Math.random(),j[1],j[2]+Math.sin(a)*j[3]*Math.random(),{vy:10+Math.random()*10,l:1.1,f:.7,em:1,s:1,c:Math.random()<.4?[255,255,255]:[110,232,255]});}
  else if(Math.random()<dt*16)bit(j[0]+Math.cos(a)*2,j[1]+1,j[2]+Math.sin(a)*2,{vx:Math.cos(a)*(5+Math.random()*j[4]),vz:Math.sin(a)*(5+Math.random()*j[4]),vy:12+Math.random()*10,g:96,l:.75,f:.12,s:Math.random()<.3?2:1,c:Math.random()<.5?[236,248,255]:[159,215,245]});}}
/* the hands of a tower clock, on the side you can see: they show the real time of day */
function dialStep(dt){for(const d of DIALS){const[nx,nz]=d.n;if(Math.hypot(d.x-me.x,d.z-me.z)>420||-yaw.s*nx+yaw.c*nz<.12)continue;const h=T*24;for(const[a,l,w]of[[h/12,d.R*.52,1],[h%1,d.R*.78,0]]){const u=Math.sin(a*6.2832),v=Math.cos(a*6.2832);for(let k=-1;k<=l;k+=.8)for(let e=-w;e<=w;e++){const q=u*k+v*e*.7;parts.push({x:d.x+nz*q+nx,y:d.y+v*k-u*e*.7,z:d.z-nx*q+nz,vx:0,vy:0,vz:0,g:0,l:dt*1.6+.004,f:.0001,c:w?[122,54,38]:[92,38,30],s:1,bias:5,em:kdNow()});}}}}
const kdNow=()=>T>.28&&T<.74?0:1;
{const as=actorsStep;actorsStep=function(dt,jx,jz){if(DIALS.length&&!ROOM)dialStep(dt);if(JETS.length&&!ROOM)jetStep(dt);else if(JETS.length&&ROOM)jetStep(dt*.6);return as(dt,jx,jz);};}
USES.unshift(
  [/^(neon sign|hologram|lamp table|floor lamp|street lamp)$/i,'lamp',i=>{flickAll(i);snd('switch',{});}],
  [/^fire barrel$/i,'fire',(i,q)=>{const on=flick(i,0);snd(on?'place_wood':'break_leaf',{vol:.6});if(!on)for(let k=0;k<9;k++)bit(q.x+(Math.random()-.5)*7,16+q.y-q.y%16,q.z+2,{vy:16+Math.random()*10,l:1.1,s:2,grow:2,soft:1,c:[150,146,156]});}],
  [/^mailbox$/i,'post',()=>{snd('place_metal',{vol:.7});say(null,[oneOf(["Nothing. Not even a threat.","One letter. It's for next door.","A bill. Back it goes."])]);}],
  [/^wanted board$/i,'read',()=>say(null,[oneOf(["Wanted: a man in a hat. That's everyone.","The reward's been crossed out twice.","Nice drawing. Bad nose."])])],
  [/^open sign$/i,'read',()=>say(null,[oneOf(["It's open.","It says open. Good enough."])])],
  /* the arcade: a few quiet beeps, the picture jumps about */
  [/^arcade machine$/i,'telly',(i,q)=>{if(USE_T.arcade)return;const T_=[4,5,7,5,6,7];let t=0,k=0;forA('arcade',1.5,dt=>{if((t-=dt)<=0&&k<T_.length){t=.2;note(NOTES[T_[k++]]*2,.007);const c=[[255,95,224],[63,228,255],[255,216,74]][k%3];for(let n=0;n<5;n++)bit(q.x+(Math.random()-.5)*14,q.top-20+Math.random()*8,q.z+8,{vx:(Math.random()-.5)*22,vy:16+Math.random()*20,g:60,l:.6,em:1,s:Math.random()<.4?2:1,c});}});}],
  /* a card goes up, turns over twice, and you see what it was */
  [/^poker table$/i,'cards',(i,q)=>{if(USE_T.cards)return;snd('pick',{});const red=Math.random()<.5,w=oneOf(["Two of clubs. Of course.","A seven. Fold.","An ace. Pity nobody bet.","The queen. She's marked.","A pair of fours. Don't smile."]);let t=0;forA('cards',1.1,(dt,left)=>{t+=dt;const h=Math.sin(Math.min(1,t/1.05)*Math.PI)*17,c=Math.cos(t*8.6),hw=Math.max(.5,Math.abs(c)*4);for(let v=0;v<9;v++)for(let u=-4;u<=4;u++){const x=u*Math.abs(c);if(Math.abs(x)>hw)continue;const e=Math.abs(u)===4||v===0||v===8;dot(q.x+yaw.c*x,q.top+2+h+v,q.z+yaw.s*x,c<0?(e?[246,242,234]:[176,48,58]):(!e&&Math.abs(u)<2&&v>2&&v<6?(red?[214,56,56]:[40,34,52]):[246,242,234]),1,dt);}if(left<=dt)say(null,[w]);});}],
  [/^robot pal$/i,'eye',(i,q)=>{const n=[5,7,4];n.forEach((k,j)=>note(NOTES[k]*2,.006,j*.13));const c=wholeOf(i);let t=0;forA('robot',.7,dt=>{t+=dt;if(Math.random()<.5)bit(q.x+(Math.random()-.5)*4,q.top-6,q.z+(Math.random()-.5)*4,{vy:15,l:.5,em:1,c:[120,236,255]});});}],
  [/^the safe$/i,'safe',(i,q)=>{if(USE_T.safe)return;let k=0,t=0;forA('safe',1.1,(dt,left)=>{if((t-=dt)<=0&&k<4){t=.22;k++;snd('switch',{rate:.8+k*.07});}if(left<=dt){snd('locked',{});say(null,[oneOf(["Four numbers. You know none of them.","Locked. That's the point of it."])]);}});}],
  /* step on one, come out of the other. With only one there is nowhere to go */
  [/^teleporter$/i,'port',(i,q)=>{if(USE_T.port)return;const all=[...new Set(nameIs('Teleporter').map(j=>OBJ[j]))],to=all.length>1?all[(all.indexOf(OBJ[i])+1)%all.length]:0;const ring=p=>{for(let k=0;k<26;k++){const a=k/26*6.283;bit(p.x+Math.cos(a)*9,p.y-6,p.z+Math.sin(a)*9,{vy:26+Math.random()*34,l:.7,f:.4,em:1,s:k&1?1:2,c:k%3?[110,232,255]:[255,255,255]});}};ring(q);snd('boost',{vol:.35,rate:1.5});
    if(!to){say(null,["It hums. It needs another one to send you to."]);forA('port',.6,()=>{});return;}let gone=false;const t=midOf(OBJ.indexOf(to));forA('port',.8,(dt,left)=>{me.walk=false;if(!gone&&left<.45){gone=true;const X=me.x-q.x,Z=me.z-q.z,l=Math.hypot(X,Z)||1;for(const[a,b]of[[X/l,Z/l],[0,1],[1,0],[-1,0],[0,-1]]){const x=t.x+a*25,z=t.z+b*25,y=groundAt(x,z,t.top);if(y>SEA&&!solidW(x|0,y+10,z|0)&&!solidW(x|0,y+22,z|0)&&(!ROOM||inRoomCell(x>>4,ROOM.f+1,z>>4))){me.x=x;me.z=z;me.y=y;break;}}ring(t);}});}],
  [/^fountain$/i,'water',(i,q)=>{snd('splash',{vol:.2,rate:1.3});const a=Math.atan2(me.z-q.z,me.x-q.x),x=q.x+Math.cos(a)*11,z=q.z+Math.sin(a)*11,y=(i/(GX*GZ)|0)*16+9;let t=0,n=0;forA('ripple',.9,dt=>{if((t-=dt)<=0&&n<3){t=.26;n++;for(let k=0;k<12;k++){const b=k/12*6.283;bit(x+Math.cos(b),y,z+Math.sin(b),{vx:Math.cos(b)*13,vz:Math.sin(b)*13,drag:2.6,l:.5,f:.35,bias:12,c:[226,246,255]});}}});}],
  [/^getaway car$/i,'horn',(i,q)=>{snd('horn',{vol:.6,rate:.86});}]);
Object.assign(ACT_ICO,{cards:['....KKKKK.','.KKKWWWWK.','KWWKWRWWK.','KWKWRRRWK.','KWKWRRRWK.','KWKWWRWWK.','KWKWWWWWK.','KWWKKKKKK.','KWWWWK....','.KKKK.....'],safe:['KKKKKKKKKK','KSSSSSSSSK','KSKKKKKKSK','KSKKGGKKSK','KSKGYYGKSK','KSKGYYGKSK','KSKKGGKKSK','KSKKKKKKSK','KSSSSSSSSK','KKK....KKK'],
  port:['....KK....','...KLLK...','...KLWK...','..KLWWLK..','..KLWWLK..','.KKLWWLKK.','KSKLLLLKSK','KSSKKKKSSK','.KSSSSSSK.','..KKKKKK..'],horn:['..........','.......KK.','..KKKKKYK.','KKGGGGYYK.','KGGGGGYYK.','KKGGGGYYK.','..KKKKKYK.','...KSK.KK.','...KKK....','..........']});
ITEMS.sort((a,b)=>a.cat-b.cat);indexItems();names();
if(window.TEST)Object.assign(window.TEST,{SCULPTS,occOf});
