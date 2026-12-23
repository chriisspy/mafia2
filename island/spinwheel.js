/* THE WHEEL ON THE TOWN'S STAGE (23 Dec 2026): his wheel, in cubes. The slices and their colours are the game's own (index.html WSEG: how wide a slice is = its odds), so the slice under the red
   pointer here is the one the game pays. The real game says how far it is turned (w3d.js calls WHEEL3.turn); on the test page it drifts round by itself, as it does in the game.
   It is made of a few blocks of its own that are painted again whenever it has turned one step: 96 steps to a round. */
const WHEEL3=TOWN&&!FAR?(()=>{
  const TAU=Math.PI*2,CX_=400,CZ_=427,FL=25,R=22,HY=FL+R+9,N=96;let S=[[10,'#f6dfae'],[9,'#7bc96f'],[9,'#e9b25a'],[13,'#ff9a4a'],[8,'#6fb5ff'],[10,'#f6dfae'],[9,'#e9b25a'],[5,'#c58bff'],[10,'#f6dfae'],[5,'#e4544f'],[9,'#e9b25a'],[3,'#ffcf4a']];
  const rgb=h=>parseInt(h.slice(1),16),dim=(c,k)=>[16,8,0].reduce((a,s)=>a|Math.min(255,Math.round((c>>s&255)*k))<<s,0),PAIR={};
  /* every slice has a light and a dark of its colour, for its middle and its edge */
  /* the town's own box of colours is full to the last one, so these go in the spare places of its second box (doors.js drCol), once it is there */
  let NV,NV2,G1,G2,G3,W1,W2,W3_,W4,RD,RD2,BULB;
  const paints=()=>{const q=(...h)=>h.map(drCol);for(const[,h]of S)if(!PAIR[h])PAIR[h]=q(rgb(h),dim(rgb(h),.86));[NV,NV2]=q(0x1a1430,0x2c2348);[G1,G2,G3]=q(0xd39b2a,0xa8741c,0xffd873);[W1,W2,W3_,W4]=q(0x46301f,0x6d4e38,0x86634a,0xa27d5a);[RD,RD2]=q(0xe4544f,0xb23a3c);[BULB]=q(0xffe9a8);if(BULB[1]===7)PAL2[768+BULB[0]][3]=F_EM;};
  let B=null,ids=null,last=-1;const box=[CX_-32,FL-2,CZ_-14,CX_+32,HY+R+12,CZ_+12];
  const put=(x,y,z,v)=>{const m=B.get(ci(x>>4,y>>4,z>>4));if(!m)return;const i=(y&15)<<8|(z&15)<<4|x&15;if(typeof v==='number'){m.c[i]=v;m.n[i]=0;}else{m.c[i]=v[0];m.n[i]=v[1];}};
  function init(){paints();B=new Map();ids=[];for(let y=1;y<=5;y++)for(let x=23;x<=26;x++)for(let z=26;z<=27;z++){if(z===27&&y>1)continue;const i=ci(x,y,z),o=W[i]?M[need(W[i])]:null,id=model(null,{mat:'wood'}),m=M[id];m.c=o?o.c.slice():new Uint8Array(4096);m.n=o?o.n.slice():new Uint8Array(4096);B.set(i,m);W[i]=id;ids.push(id);}
    const wd=(x,y,z)=>(x*3+y*5+z*7)%11<2?W1:(x+y)%5===0?W2:W3_;
    /* the foot, two legs that lean together behind the wheel, the axle */
    for(let x=-15;x<=15;x++)for(let z=-7;z<=8;z++)for(let y=0;y<3;y++)if((Math.abs(x)>8||Math.abs(z)<4)&&(y<2||Math.abs(x)<15))put(CX_+x,FL+y,CZ_+z-1,y===2?(x%6===0?W3_:W4):W2);
    for(let y=3;y<=HY-FL+2;y++){const k=1-(y-3)/(HY-FL),q=Math.round(11*k);for(const s of[-1,1])for(let a=0;a<4;a++)for(let z=-7;z<-3;z++)put(CX_+s*q+a-2,FL+y,CZ_+z,a===3?W1:wd(a,y,z));}
    for(let x=-9;x<=9;x++)for(let y=9;y<12;y++)put(CX_+x,FL+y,CZ_-6,W2);
    /* the pointer: a red flag that hangs over the rim */
    for(let y=0;y<11;y++)for(let z=-6;z<5;z++){const w=y<5?Math.floor(y*.7):4;if(z<3&&(y<7||y>9))continue;for(let x=-w;x<=w;x++)put(CX_+x,HY+R-3+y,CZ_+z,y>9?W2:z<3?W1:x===w||y===9?RD2:RD);}
    paint(0);}
  /* the wheel itself. a = one of the 96 steps */
  function paint(k){last=k;const a=k/N*TAU,seg=[];let s=0;for(const[w,h]of S){seg.push([s/100,(s+w)/100,PAIR[h]]);s+=w;}
    for(let dy=-R-1;dy<=R+1;dy++)for(let dx=-R-1;dx<=R+1;dx++){const r=Math.hypot(dx,dy);if(r>R+.35)continue;const f=(((Math.atan2(dy,dx)-a)/TAU)%1+1)%1,X=CX_+dx,Y=HY-dy;let v,g=seg[seg.length-1];for(const q of seg)if(f<q[1]){g=q;break;}
      const rim=r>R-3.2,edge=Math.min(f-g[0],g[1]-f)*TAU*r;
      if(rim){const b=((f*16)%1+1)%1,on=Math.abs(b-.5)*TAU*r/16<.8&&Math.abs(r-(R-1.4))<.9;v=on?BULB:r>R-.7?G2:G1;for(let z=-2;z<4;z++)put(X,Y,CZ_+z,z===3?v:r>R-.9?(z===2?G3:G2):W2);continue;}
      v=r<3.4?(r<1.5?G3:G1):r<4.4?NV:edge<.62?NV2:g[2][r>R-7||r<8?1:0];for(let z=-2;z<4;z++)put(X,Y,CZ_+z,z===3?(r<3.4?v:0):z===2?v:W2);
      if(r<3.4)put(X,Y,CZ_+4,r<2.3?v:0);}
  }
  FLO.box.push([CX_-17,CZ_-9,CX_+17,CZ_+9]);   /* nobody climbs the wheel's foot */
  FLO.up.push([400,430,46]);   /* the stage: you step up onto it from any side, not only at its two little steps (Chris, 23 Dec 2026, on his phone: "I'm getting stuck on things like the town podium") */
  const old=buildTown;buildTown=function(){old.apply(this,arguments);init();
    /* the bench on the grass south of the square, where the game's own people sit (npcs.js BENCH) */
    if(!W[ci(21,1,36)]&&!W[ci(22,1,36)])place(IT('Bench'),21,1,36,0);};
  const turn=a=>{if(!B)return;const k=((Math.round(a/TAU*N)%N)+N)%N;if(k===last||Math.abs(me.x-CX_)>330||Math.abs(me.z-CZ_)>420)return;paint(k);V3.redo(ids);V3.patch(box,()=>V3.touch(false));};
  return{turn,at:[CX_,HY,CZ_],colours(L){S=L.map(q=>[q[0],PAIR[q[1]]?q[1]:'#e9b25a']);last=-1;}};})():null;
if(WHEEL3&&!window.HOSTQ){let a=0;addEventListener('load',()=>{(function go_(){a+=.12/60;if(typeof ROOM==='undefined'||!ROOM)try{WHEEL3.turn(a);}catch(e){}requestAnimationFrame(go_);})();});}

/* THE DEEP SEA SHIP (23 Dec 2026). Chris: "let's make a 3D deep sea ship above the fishing lake jetty". His own ship in cubes (mafia2-art/town3d/make_ship3d.py), just above the jetty, bow to the north,
   with a gangplank. Whoever owns The Black Tide sees her there instead (the game says so: w3d.js). Her colours go at the end of the town's box 14, where there is room; one the town has already is shared */
const SHIP3=WHEEL3?(()=>{const AT=[684,3,308],W_=116,D=192,HT=140,COLS=8,FILE=['ship3d','ship3d-tide'],IM=[],K=new Map(),B=new Map();let up=false,now=-1,want=0,base=0;const box=[684,3,308,800,143,500];
  const col=(r,g,b,e)=>{const k=r<<16|g<<8|b|(e?1<<24:0);if(K.has(k))return K.get(k);let v=null,bd=e?1:15;for(let i=1;i<768;i++){const q=PAL2[i];if(!(i&255)||q[3]!==(e?F_EM:0)||!(q[0]||q[1]||q[2]))continue;const t=Math.abs(q[0]-r)+Math.abs(q[1]-g)+Math.abs(q[2]-b);if(t<bd){bd=t;v=i<256?[i,15]:i<512?[i-256,13]:[i-512,5];}}
    if(!v&&PAL2.length<1280){PAL2.push([r,g,b,e?F_EM:0]);v=[PAL2.length-1025,14];}K.set(k,v=v||drCol(k&0xffffff));return v;};
  const pic=t=>{if(IM[t])return;IM[t]=1;const im=new Image();im.onload=()=>{IM[t]=im;put();};im.onerror=()=>{IM[t]=0;};im.src='island/'+FILE[t]+'.png?v='+VER_;};
  function put(){const im=IM[want];if(!up||now===want||!im||im===1)return;const first=now<0;now=want;if(first)base=PAL2.length;PAL2.length=base;K.clear();const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0);const d=g.getImageData(0,0,im.width,im.height).data;for(const q of B.values()){q.m.c.set(q.c);q.m.n.set(q.n);}
    for(let y=0;y<HT;y++)for(let z=0;z<D;z++){let o=(((y/COLS|0)*D+z)*im.width+(y%COLS)*W_)*4;for(let x=0;x<W_;x++,o+=4){if(d[o+3]<200)continue;const X=AT[0]+x,Y=AT[1]+y,Z=AT[2]+z,i=ci(X>>4,Y>>4,Z>>4);let q=B.get(i);
        if(!q){const p=W[i]?M[need(W[i])]:null,id=model(null,{mat:'wood'}),m=M[id];q={id,m,c:p&&p.c?p.c.slice():new Uint8Array(4096),n:p&&p.n?p.n.slice():new Uint8Array(4096)};m.c=q.c.slice();m.n=q.n.slice();B.set(i,q);W[i]=id;}
        const v=col(d[o],d[o+1],d[o+2],d[o+3]===254),j=(Y&15)<<8|(Z&15)<<4|X&15;q.m.c[j]=v[0];q.m.n[j]=v[1];}}
    if(first)TWN.J.lights.push([748,62,485,86],[757,38,454,54],[759,20,502,46]);
    if(G3){V3.pal();V3.redo([...B.values()].map(q=>q.id));V3.patch(box,()=>V3.touch(true));}}
  const old=buildTown;buildTown=function(){old.apply(this,arguments);up=true;put();};pic(0);
  return{mine(t){t=t?1:0;if(t===want)return;want=t;pic(t);put();}};})():null;
