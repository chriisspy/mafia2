/* MAFIA 2 island builder test: the doors of all the buildings (23 Dec 2026). Chris: "i want the doors to open and the player walks inside the building".
   You walk up to a door: it swings open, you go through it into the dark, the circle closes on you, the next place loads. There you come out of a door that is already open, and it shuts behind you.
   Outside, the door is the one in his own picture: its cubes are lifted out of the building and turned on the hinge, and behind it stands a dark hall with boards on the floor.
   Inside, the wall nearest to you is cut low, so its door is cut low too. An arch or a cave mouth has no door: there you walk a little way into the dark.
   Ways with nothing of the kind (the road, a trail, a jetty, the bus) are as they were, in south.js. The ten town cabins open by themselves (cabins.js); only the two Postman's Huts are driven from here. */
const DOR={L:[],on:null,N:6,pal:new Map(),free:null,dim:0};
/* where they are. to: the place behind it. x0 x1 y0 y1: the door itself; mid: where the right-hand leaf begins (none = one leaf, hinged on the left); z0: its back, T: how thick (with its handles); fl: the floor behind it.
   at: where you stand while it opens (z), end: how far in you go, x: the middle. near: you are at it (only where the old spot in WAYS will not do) */
const DR_ALL={
  1:[{to:'tavern',x:153,x0:140,x1:166,mid:154,y0:27,y1:56,z0:923,T:4,fl:26,at:930,end:908},
    {to:'casino',x:632,x0:619,x1:645,mid:632,y0:25,y1:50,z0:913,T:4,fl:24,at:920,end:898},
    {to:'hutdown',hut:1},{to:'evildown',hut:1}],
  south:[{to:'smithy',x:184,x0:167,x1:201,mid:184,y0:16,y1:62,z0:409,T:5,fl:15,at:419,end:392},
    {to:'shack',x:660,x0:651,x1:669,y0:18,y1:49,z0:487,T:4,fl:17,at:494,end:471},
    {to:'temple',x:657,at:338,end:321,z0:338},{to:'cave',x:128,at:846,end:826,z0:842}],
  cave:[{to:'south',x:344,at:488,end:473,z0:485}],
  grave:[{to:'crypt',x:80,at:108,end:95,z0:104}],
  temple:[{to:'throne',x:408,at:548,end:528,z0:538,lit:1,slow:1}],
  camp:[{to:'mine',x:400,at:738,end:758,z0:736,dz:1}],
  crypt:[{to:'grave',x:400,at:734,end:742,z0:732,dz:1}],
  wood:[{to:'oriel',x:604,at:434,end:418,z0:421,lit:1}],oriel:[{to:'wood',x:400,at:727,end:739,z0:726,dz:1,lit:1}],
  /* the rooms. cut: the low wall it stands in, from z to z; c: line, dark, middle, light, sliced top, metal, post, top of the post; f: the boards you walk over; n: the foot of the wall, in the dark */
  tavern:[{to:'1',dz:1,x:401,x0:389,x1:412,mid:401,y0:16,y1:25,z0:688,T:3,fl:15,at:680,end:704,near:680,c:[0x1e0d2d,0x5c2a2c,0x70322f,0x8e4832,0xc67c44,0x53756d],folk:[401,660,712]}],
  casino:[{to:'1',dz:1,x:391,x0:377,x1:405,mid:391,y0:16,y1:25,z0:709,T:3,fl:15,cut:[699,711],n:0x1a0a22,at:690,end:708,c:[0x370d21,0x4d0d27,0x5d1b2a,0x7d3a30,0xc05a40,0xe2993c,0x9e5b38,0xe2993c],f:[0x791231,0x5d0f2d]}],
  smithy:[{to:'south',dz:1,x:368,x0:355,x1:381,mid:368,y0:16,y1:25,z0:748,T:3,fl:15,cut:[743,750],n:0x141228,at:732,end:749,c:[0x1e223d,0x3a1520,0x58252f,0x804134,0xc0683c,0x7c8494,0x8f4a33,0xe08a4c],f:[0x4a2c2c,0x38222a]}],
  shack:[{to:'south',dz:1,x:400,x0:391,x1:409,y0:16,y1:25,z0:733,T:3,fl:15,cut:[728,735],n:0x141228,near:711,at:711,end:734,c:[0x41292e,0x603e34,0x714534,0x7f5137,0xa8714a,0x5a5660,0x7f5137,0xb07848],f:[0x4a3230,0x3a2628]}],
  hutdown:[{to:'1',dz:1,x:400,x0:392,x1:408,y0:16,y1:25,z0:698,T:3,fl:15,cut:[693,700],n:0x0c1220,near:678,at:678,end:699,c:[0x4a2c28,0x6a4432,0x7a5038,0x9a6c48,0xc89a68,0xf0b848,0x9a6c48,0xd8b080],f:[0x5a3c34,0x442c2c]}],
  evildown:[{to:'1',dz:1,x:400,x0:392,x1:408,y0:16,y1:25,z0:698,T:3,fl:15,cut:[693,700],n:0x0c090d,near:678,at:678,end:699,c:[0x231519,0x4a3026,0x5c3c2c,0x7c5438,0xa07a4c,0xd0a038,0x7c5438,0xa8844c],f:[0x3a2828,0x2a1c20]}],
  throne:[{to:'temple',dz:1,x:400,x0:387,x1:412,mid:400,y0:17,y1:25,z0:892,T:3,fl:16,at:884,end:904,near:884,slide:1,lit:1,c:[0x5a5f7a,0x828a9c,0xa8b4b0,0xc8ccb8,0xf0eccc,0xb8f0ff]}]};

/* ---------- cubes ---------- */
/* a colour for a cube of a door inside: one the place has already if it is as good as the same, a spare one if not */
function drCol(h){if(DOR.pal.has(h))return DOR.pal.get(h);const c=[h>>16,h>>8&255,h&255];let v=null;
  if(!DOR.free){DOR.free=[];for(let i=1;i<256;i++){const q=PAL2[768+i];if(!q||!(q[0]||q[1]||q[2]||q[3]))DOR.free.push(i);}}
  if(DOR.free.length){const i=DOR.free.shift();PAL2[768+i]=[...c,0];v=[i,7];}
  else{let bd=1e9;for(let i=1;i<768;i++){const q=PAL2[i];if(!(i&255)||q[3]||!(q[0]||q[1]||q[2]))continue;const d=Math.abs(q[0]-c[0])+Math.abs(q[1]-c[1])+Math.abs(q[2]-c[2]);if(d<bd){bd=d;v=i<256?[i,15]:i<512?[i-256,13]:[i-512,5];}}}
  DOR.pal.set(h,v||[1,0]);return DOR.pal.get(h);}
const drOne=c=>typeof c==='number'?[c,0]:c;
/* the blocks a door stands in, each with a shape of its own to draw in while it is not shut */
function drCells(D){const h=D.cut?D.cut[0]:D.z0,deep=D.c?0:D.deep=26,M0=[D.x0-3,Math.min(D.y0,D.fl),(D.slide?D.z0:Math.min(h,D.z0-(D.mid?Math.max(D.mid-D.x0,D.x1+1-D.mid):D.x1+1-D.x0)))-deep-1],M1=[D.x1+3,D.y1+2,Math.max(D.z0+D.T-1,D.cut?D.cut[1]:0)];
  D.cells=[];D.map=new Map();for(let y=M0[1]>>4;y<=M1[1]>>4;y++)for(let z=M0[2]>>4;z<=M1[2]>>4;z++)for(let x=M0[0]>>4;x<=M1[0]>>4;x++){if(!inG(x,y,z))continue;const i=ci(x,y,z),c={i,b:W[i],id:0,m:null};D.cells.push(c);D.map.set(i,c);HCELL.add(i);}
  const g=(x,y,z)=>{const c=D.map.get(ci(x>>4,y>>4,z>>4)),m=c&&c.b&&M[need(c.b)],k=(y&15)<<8|(z&15)<<4|x&15;return m&&m.c[k]?[m.c[k],m.n[k]]:0;};
  /* the leaves: [hinge, which way it goes from there, how wide, its cubes] */
  const leaf=(a,b,s)=>{const w=b-a+1,H=D.y1-D.y0+1,L=new Array(w*H*D.T).fill(0);for(let u=0;u<w;u++)for(let y=0;y<H;y++)for(let k=0;k<D.T;k++)L[(u*H+y)*D.T+k]=D.c?drMade(D,u,y,k,w,H):g(s>0?a+u:b-u,D.y0+y,D.z0+k);return{h:s>0?a:b+1,s,w,H,L};};
  D.leaf=D.mid?[leaf(D.x0,D.mid-1,1),leaf(D.mid,D.x1,-1)]:[leaf(D.x0,D.x1,1)];}
/* a door cut off at the height of the wall: planks, an iron band, a knob, and its sliced top */
function drMade(D,u,y,k,w,H){const c=D.c;if(D.slide)return drCol(y===H-1?(u===w-1?c[1]:c[4]):u===0||u===w-1?c[0]:y===0?c[1]:u>3&&u<w-3&&y>2&&k!==1?(u===4||u===w-4?c[5]:c[1]):u<2?c[3]:c[2]);
  if(y===H-1)return drCol(u===0||u===w-1||u%4===3?c[3]:c[4]);if(k!==1&&y===H-4&&u===w-2)return drCol(c[5]);if(k!==1&&y===3&&u<w-4)return drCol(D.to==='1'&&HERE==='casino'?c[3]:c[5]);return drCol(u===w-1||y===0?c[0]:u%4===3?c[0]:u%4===0?c[3]:hs(u>>2,3,7)>.5?c[2]:c[1]);}
function drPaint(D,k){D.k=k;if(D.hut){const H=drHut(D);if(H){const st=Math.round(k/DOR.N*3);if(H.st!==st)V3.patch([H.wx-20,16,H.wz-34,H.wx+20,64,H.wz+20,0],()=>hutDoor(H,st));}return;}if(!D.cells)return;const ids=[];
  if(!k&&!D.c){for(const c of D.cells)W[c.i]=c.b;V3.patch(drBox(D),()=>V3.touch(false));return;}
  for(const c of D.cells){if(!c.id){c.id=model(null,{mat:'wood'});c.m=M[c.id];c.m.c=new Uint8Array(4096);c.m.n=new Uint8Array(4096);c.m.tw=1;}const b=c.b&&M[c.b];if(b){c.m.c.set(b.c);c.m.n.set(b.n);}else{c.m.c.fill(0);c.m.n.fill(0);}W[c.i]=c.id;ids.push(c.id);}
  const set=(x,y,z,v)=>{const c=D.map.get(ci(x>>4,y>>4,z>>4));if(!c)return;if(v&&D.cut&&z===D.cut[1]&&y<y0+(x&1?6:5))v=drCol(D.n);const i=(y&15)<<8|(z&15)<<4|x&15,q=v?drOne(v):[0,0];c.m.c[i]=q[0];c.m.n[i]=q[1]||0;},{x0,x1,y0,y1,z0,T}=D;
  if(D.cut){const[a,b]=D.cut;for(let z=a;z<=b;z++){for(let x=x0;x<=x1;x++){for(let y=y0;y<=y1+1;y++)set(x,y,z,0);for(let y=y0;y<=D.fl;y++)set(x,y,z,drCol(D.f[1]));set(x,D.fl,z,drCol(D.f[x%5===0?1:0]));}
      /* the posts it hangs between */
      for(const x of[x0-2,x0-1,x1+1,x1+2])for(let y=y0;y<=y1+1;y++)set(x,y,z,drCol(y===y1+1?D.c[7]:z===a||z===b||x===x0-1||x===x1+1?D.c[6]:D.c[0]));}}
  else if(!D.c){/* a dark hall behind it with boards on the floor, so you never see into an empty shell */
    const zb=z0-D.deep;for(let z=zb;z<z0;z++)for(let x=x0-1;x<=x1+1;x++)for(let y=Math.min(16,D.fl);y<=y1+1;y++){const e=x<x0||x>x1||z===zb||y>y1,d=z0-z;set(x,y,z,y===D.fl?(d>15?CAVE:x%5===0||d>8?TIMD:TIM2):y<D.fl?TIMD:e?CAVE:0);}
    for(let z=z0;z<z0+T;z++)for(let x=x0;x<=x1;x++)for(let y=y0;y<=y1;y++)set(x,y,z,0);}
  const A=k/DOR.N*Math.PI*.489,cs=Math.cos(A),sn=Math.sin(A);
  for(const l of D.leaf){if(D.slide){const s=Math.round(k/DOR.N*l.w);for(let u=0;u<l.w-s;u++)for(let y=0;y<l.H;y++)for(let t=0;t<T;t++){const c=l.L[((u+s)*l.H+y)*T+t];if(c)set(l.s>0?l.h+u:l.h-1-u,y0+y,z0+t,c);}continue;}
    /* every cube of the grid asks which cube of the door is there now: no gaps, no cube twice, one even grid */
    for(let a=0;a<l.w+T;a++)for(let b=-l.w-1;b<T;b++){const X=a+.5,Z=b+.5,u=Math.floor(X*cs-Z*sn),t=Math.floor(X*sn+Z*cs);if(u<0||t<0||u>=l.w||t>=T)continue;const x=l.s>0?l.h+a:l.h-1-a;for(let y=0;y<l.H;y++){const c=l.L[(u*l.H+y)*T+t];if(c)set(x,y0+y,z0+b,c);}}}
  V3.redo(ids);V3.patch(drBox(D),()=>V3.touch(false));}
const drBox=D=>D.box||(D.box=boxOf(D.cells.map(c=>[c.i,c.b])));
/* the cabin you went into, if it wears the Postman's Hut */
function drHut(D){const q=HUTS.filter(H=>H.sp===(D.to==='hutdown'?'postman':'evil'));let i=-1;try{i=+(sessionStorage.getItem('m2_hutin')||-1);}catch(e){}return q.find(H=>H.i===i)||q[0]||null;}
const drFor=to=>{const D=DOR.L.find(d=>d.to===to);if(!D)return null;if(D.hut){const H=drHut(D);if(!H)return null;D.fl=24;D.x=H.wx;D.at=H.wz+7;D.end=H.wz-9;D.z0=H.wz-1;}return D;};
const drLeaf=D=>D.hut||D.x0!==undefined;

/* ---------- open and shut ---------- */
function drTick(dt){for(const D of DOR.L){if(!drLeaf(D))continue;
    /* the people who drink in the Tavern use its door as well. In the game itself (host.js) doors open as you come near, and one in an open gap of a room is never in your way */
    let w=D.want||0;if(!w&&D.folk&&FOLK.some(p=>!p.off&&Math.abs(p.x-D.folk[0])<20&&p.z>D.folk[1]&&p.z<D.folk[2]))w=1;if(!w&&window.HOSTQ&&!D.hut&&(D.c&&!D.cut||Math.abs(me.x-D.x)<20&&Math.abs(me.z-D.z0)<34))w=1;
    /* it stays open a moment after them, or it would flap */
    if(w&&!D.want)D.hold=.5;else if(!w&&(D.hold=(D.hold||0)-dt)>0)w=1;
    const was=D.s||0;if(was===w)continue;if(!was&&w)drSound(D,1);D.s=clamp(was+(w?1:-1)*dt/.3,0,1);if(!w&&was>.3&&D.s<=.3)drSound(D,0);const k=Math.round(D.s*DOR.N);if(k!==D.k)drPaint(D,k);}}
function drSound(D,o){if(D.slide)snd(o?'stone_hit':'place_stone',{vol:o?.35:.6,rate:.6,x:D.x,z:D.z0});else creak(o);}
function drSnap(D,s){D.s=D.want=s;drPaint(D,Math.round(s*DOR.N));}

/* ---------- through it ---------- */
/* you, in the dark: what the wall hides of you is hidden, and you get darker, in four steps */
{const db=drawBody;drawBody=function(p,t,rx,ry){const k=p.k;db(p,t,rx,ry);if(p!==me||!DOR.on||p.k===k||!p.im)return;const D=DOR.on,d=Math.ceil(clamp(DOR.dim,0,1)*4)/4,f=D.lit?1:1-d*.72,a=p.im.data;if(!d)return;
  for(let i=0;i<a.length;i+=4){if(!a[i+3])continue;if(a[i+3]===214&&a[i]===24&&a[i+2]===72){a[i+3]=0;continue;}a[i]=a[i]*f+16*(1-f);a[i+1]=a[i+1]*f+13*(1-f);a[i+2]=a[i+2]*f+34*(1-f);}p.cx.putImageData(p.im,0,0);};}
function drMe(D,x,z,dt,go_){me.x=x;me.z=z;me.walk=go_?1:0;const s=D.dz||-1;if(D.fl&&!D.c&&(z-D.z0)*s>-1)me.y=D.fl+1;else{const g=groundAt(x,z,me.y);if(g<=me.y+(D.c?2:12)&&g>me.y-(D.fl&&!D.c&&Math.abs(z-D.z0)<12?1:13))me.y=g;}{const a=D.cut?D.cut[0]-4:D.z0-2*s;DOR.dim=(z-a)*s/Math.max(8,Math.abs(D.end-a));}if(go_&&stepNow(me,dt,'fs',.25))sfx('step');}
function drGo(w,D){const s=D.dz||-1,x0=me.x,z0=me.z,far=(z0-D.at)*s>0,za=far?z0:D.at,T1=clamp(Math.hypot(x0-D.x,z0-za)/90,.06,.3),wait=drLeaf(D)?Math.max(T1,.2):D.slow?T1+.1:T1,T2=Math.abs(D.end-za)/72,T3=wait+T2;
  me.way=[];me.hx=0;me.hz=s;DOR.on=D;D.want=1;DOR.st=0;
  CUT={t:0,foot:1,door:1,step(dt){this.t+=dt;const t=this.t;try{if(t<wait){const k=clamp(t/T1,0,1);drMe(D,x0+(D.x-x0)*k,z0+(za-z0)*k,dt,k<1&&Math.abs(z0-za)+Math.abs(x0-D.x)>2);}else{const k=clamp((t-wait)/T2,0,1);drMe(D,D.x,za+(D.end-za)*k,dt,k<1);}iris(1-clamp((t-T3+.16)/.3,0,1));}catch(e){this.t=99;console.warn('door',e);}
    if(t>T3+.18)footLeave(w[0]);}};}
function drCome(D,q){const s=-(D.dz||-1),ex=q[0]+q[2]*q[4],ez=q[1]+q[3]*q[4],T2=clamp(Math.abs(ez-D.end)/96,.2,.62);let t0=0;me.x=D.x;me.z=D.end;me.y=groundAt(ex,ez,20);{const g=groundAt(me.x,me.z,me.y+4);if(Math.abs(g-me.y)<25)me.y=g;}
  me.hx=0;me.hz=s;me.way=[];DOR.on=D;D.want=1;if(drLeaf(D)&&D.s!==1)drSnap(D,1);drMe(D,D.x,D.end,0,1);iris(0);cam.mode='follow';camSnap();
  const done=()=>{me.x=Math.round(ex);me.z=Math.round(ez);me.y=groundAt(me.x,me.z,me.y+4);me.walk=0;me.k='';DOR.on=null;DOR.dim=0;D.want=0;iris(1);CUT=null;};
  CUT={t:0,foot:1,door:1,step(dt){try{t0=t0||frame.t;const t=(frame.t-t0)/1000,k=clamp((t-.06)/T2,0,1);drMe(D,D.x+(ex-D.x)*k,D.end+(ez-D.end)*k,dt,1);iris(clamp(t/.32,0,1));if(k>=1&&t>.32)done();}catch(e){console.warn('door',e);done();}}};}
if(TOWN){
  {const fi=footIn;footIn=function(){const f=QS.get('from'),D=drFor(f);return D&&ARRIVE[HERE][f]?drCome(D,ARRIVE[HERE][f]):fi();};}
  {const ft=footTrip;footTrip=function(){const D0=DOR.L.find(d=>d.near!==undefined&&(me.z-d.near)*(d.dz||-1)>0&&Math.abs(me.x-d.x)<12);if(D0)return drTrip([D0.to],D0);
    if(CUT||TRIP||ROOM||TALK||DRV||mode!=='play'||me.off||PK.gone)return;const w=(WAYS[HERE]||[]).find(q=>q[1]()),D=w&&drFor(w[0]);return D?drTrip(w,D):ft();};}
  {const ps=parkStep;parkStep=dt=>{ps(dt);if(!CAB)drTick(dt);};}
  /* once the place stands: the doors inside are hung, and the one you are coming out of is already open */
  {const cb=cabinsInit;cabinsInit=function(){cb.apply(this,arguments);try{const by=QS.get('by')==='foot'&&QS.get('from');for(const D of DR_ALL[HERE]||[]){if(!D.hut&&drLeaf(D)){drCells(D);if(D.c)drPaint(D,0);}DOR.L.push(D);if(drLeaf(D)&&!D.hut&&D.to===by){drSnap(D,1);D.k=DOR.N;}}}catch(e){console.warn('doors',e);}};}
  /* nobody walks out of a doorway into nothing */
  {const tm=tryMove;tryMove=function(x,z){for(const D of DOR.L)if(D.c&&(D.cut?z>D.cut[0]-3:z>D.z0+14&&!window.HOSTQ)&&z>me.z&&Math.abs(x-D.x)<40)return false;return tm(x,z);};}
}
function drTrip(w,D){if(CUT||TRIP||ROOM||TALK||DRV||mode!=='play'||me.off||PK.gone)return;drGo(w,D);}
Object.defineProperties(window.TEST,Object.getOwnPropertyDescriptors({DOR,drFor,drPaint,drSnap,drGo,drCome,WAYS,ARRIVE}));
