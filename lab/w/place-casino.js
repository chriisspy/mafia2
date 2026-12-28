/* MAFIA 2 island builder test: inside the Casino in 3D (22 Dec 2026), ?town=casino. The room itself, out of his own picture, is mafia2-art/town3d/make_int_casino.py.
   Here is everything that moves and everything you can use: the reels and levers of the five slot machines, the coins in the two coin machines, the card the dealer turns over, the stools.
   It is all just for fun: nothing is paid in and nothing is won. The dealers are the game's own (casDealers in index.html: the Mafia outfit behind each table). */
const CZ={slots:[],flips:[],tabs:[],all:[],t:0,next:3,bulb:0},CZ_=(x,y)=>x+(y-x)*Math.random();

/* ---------- the moving shapes ---------- */
const CZC=[null],CZK=new Map(),CZROW=VPAL.length,czc=(h,f)=>{const k=h+'|'+(f|0);if(!CZK.has(k)){CZC.push([h>>16,h>>8&255,h&255,f|0]);CZK.set(k,CZC.length-1);}return CZK.get(k);};VPAL.push(CZC);
/* a lamp makes a colour warmer: take that off first, so it comes out as he drew it */
const czl=h=>czc(Math.min(255,(h>>16)/1.16)<<16|Math.min(255,(h>>8&255)/.95)<<8|Math.min(255,(h&255)/.66)),cz7=h=>czc(h,7);
const CZSYM=[['.RRR.','...R.','..R..','..R..'],['...G.','..G..','.RRR.','.RR..'],['..Y..','.YYY.','.YYY.','.OOO.'],['.KKK.','.KKK.','.WWW.','.KKK.'],['..T..','.TLT.','.TTT.','..T..'],['.G.G.','.GGG.','.GGG.','..G..']],
  CZP={R:cz7(0xe0302e),G:cz7(0x2f9a4c),Y:cz7(0xf5b22c),O:cz7(0x9a5a16),K:cz7(0x2a1a44),W:cz7(0xfff0c0),T:cz7(0x2f9fc4),L:cz7(0x9ae6f0)};
/* one reel: a drum, six pictures round it */
const CZREEL=[0,2,4].map(o=>volOf(5,12,12,3,6,put=>{for(let y=0;y<12;y++)for(let z=0;z<12;z++){const a=y-5.5,b=z-5.5,r=Math.hypot(a,b);if(r>6||r<3.6)continue;const u=((Math.atan2(-a,b)/6.28319+1.5+1/12)%1)*6,k=u|0,v=(u-k)*6-1;
  for(let x=0;x<5;x++){const c=v>=0&&v<4?CZSYM[(k*(o===2?5:1)+o)%6][v|0][x]:'';put(x,y,z,CZP[c]||cz7(x===4?0xe8c88a:0xfdeec0));}}}));
/* the lever: a steel rod and a red ball */
const CZLEV=volOf(5,14,5,3,3,put=>{for(let y=0;y<10;y++)for(const x of[2,3])put(x,y,2,czl(x===2?0xc9c2cc:0x805460));for(let y=8;y<14;y++)for(let x=0;x<5;x++)for(let z=0;z<5;z++){const d=Math.hypot(x-2,y-10.8,z-2);if(d<2.5)put(x,y,z,cz7(x+z<3&&y>10?0xff8a78:x>3||y<10?0xa8182c:0xe0342f));}});
/* the coin: a crown on one side, a clover on the other */
const CZCOIN=volOf(13,13,3,7,2,put=>{const A=['...........','...........','..G..G..G..','..GG.G.GG..','..GGGGGGG..','..GGGGGGG..','..GGGGGGG..','...........','..GGGGGGG..','...........','...........'],B_=['...........','...GG.GG...','..GGGGGGG..','..GGGGGGG..','...GGGGG...','..GGGGGGG..','..GGGGGGG..','...GG.GG...','.....G.....','....GG.....','...........'];
  for(let x=0;x<13;x++)for(let y=0;y<13;y++)for(let z=0;z<3;z++){const r=Math.hypot(x-6,y-6);if(r>6.4)continue;const m=(z===2?A:B_)[11-y],on=m&&m[(z===2?x:12-x)-1]==='G';put(x,y,z,z===1?cz7(0xb8701c):r>5.2?cz7(x+(12-y)<11?0xfff3b0:0xe89a2c):cz7(on?0xc67a1e:x+(12-y)<8?0xffe48a:0xfcc445));}});
/* a playing card: its face on top, a red back underneath */
const CZCARD=[[0,0],[1,1],[2,0],[3,1],[0,2],[2,3]].map(([s,n])=>volOf(7,2,10,4,6,put=>{const G_=[['.#.','###','###','.#.'],['#.#','###','###','.#.'],['.#.','###','###','#.#'],['.#.','###','.#.','###']][s],P_=[[1,1],[1,2],[5,8],[5,7]];for(let j=0;j<4;j++)for(let i=0;i<3;i++)if(G_[j][i]==='#')P_.push([2+i,3+j]);const q=czl(n&1?0x2a1230:0xd8262e);
  for(let x=0;x<7;x++)for(let z=0;z<10;z++){if((x===0||x===6)&&(z===0||z===9))continue;const e=x===0||x===6||z===0||z===9;put(x,1,z,P_.some(p=>p[0]===x&&p[1]===z)?q:czl(z===9?0xe6cf86:0xfff3c4));put(x,0,z,czl(e?0xfded92:(x+z)%2?0xd8262e:0x8a0f28));}}));
/* turned about one of its own three sides */
const czR=(ax,a)=>{const c=Math.cos(a),s=Math.sin(a);return ax===0?[1,0,0,0,c,s,0,-s,c]:ax===1?[c,0,-s,0,1,0,s,0,c]:[c,s,0,-s,c,0,0,0,1];};
function czPut(m,x,y,z,pv,R){const q={m,x,y,z,pv,R,pal:CZROW,ph:0,t:0,sl:1,un:0,a:0};CZ.all.push(q);return q;}

/* ---------- the room ---------- */
HERE_.build=()=>{const S=TWN.J.spot;
  for(const[x,z]of S.slot){const m={x,z,go:-1,lv:0,r:[0,1,2].map(i=>({k:i*2+(x&1),a:0,q:czPut(CZREEL[i],x-5.5+i*6,36.5,z+13,[2.5,6,6],null)})),lev:czPut(CZLEV,x+13.5,33,z+12.5,[2.5,0,2.5],czR(0,-.12))};for(const r of m.r){r.a=r.k*Math.PI/3-.2;r.q.R=czR(0,r.a);}CZ.slots.push(m);}
  for(const[x,z]of S.flip)CZ.flips.push({x,z,go:-1,a:0,to:0,q:czPut(CZCOIN,x+.5,43.5,z+16.5,[6.5,6.5,1.5],czR(1,0))});
  for(const[x,z]of S.table)CZ.tabs.push({x,z,go:-1,up:0,q:czPut(CZCARD[0],x-3.5,32,z+14,[3.5,1,5],czR(2,Math.PI))});
  me.x=391;me.z=648;me.y=groundAt(me.x,me.z,20);me.hx=0;me.hz=-1;reshapeAll();cabinsInit();czKeep();};
/* they live on the list of loose things (wreck.js), which would otherwise tidy them away */
function czKeep(){for(const q of CZ.all){q.t=0;q.un=0;if(!JUNK.includes(q))JUNK.push(q);}}

/* ---------- the machines ---------- */
const czNear=(L,w,z0,z1)=>L.find(m=>Math.abs(me.x-m.x)<w&&me.z>m.z+z0&&me.z<m.z+z1);
function pullSlot(m,quiet){if(m.go>=0)return;m.go=0;m.quiet=quiet;m.hit=0;const same=Math.random()<.18,k=Math.random()*6|0;m.r.forEach((r,i)=>{r.from=r.a;const w=same?k:Math.random()*6|0;const t=[w,w*5%6,w][i];r.stop=.75+i*.3;let to=t*Math.PI/3-.2;while(to<r.a+6.283*(2+i))to+=6.28319;r.to=to;});if(!quiet){lookAt(me,{x:m.x,z:m.z});snd('switch',{});buzz(8);}}
function slotStep(m,dt){if(m.go<0)return;const t0=m.go;m.go+=dt;const t=m.go,L=m.lev;/* the lever comes down and swings back by itself */const l=t<.16?t/.16:t<.28?1:Math.max(0,1-(t-.28)/.34);L.R=czR(0,-.12+(l*l*(3-2*l))*1.75);
  for(const r of m.r){const u=clamp((t-.1)/r.stop,0,1),o=u<1?u*(1.55-.55*u):1,over=u>=1?Math.sin(Math.min(1,(t-.1-r.stop)/.16)*Math.PI)*.12:0;r.a=r.from+(r.to-r.from)*o+over;r.q.R=czR(0,r.a);if(t-.1>=r.stop&&t0-.1<r.stop&&!m.quiet){snd('tap_metal',{rate:1.1});buzz(5);}}
  if(!m.quiet&&t<1.1&&Math.floor(t/.09)!==Math.floor(t0/.09))snd('tap_wood',{vol:.35,rate:1.8});
  if(t>1.75){m.go=-1;for(const r of m.r)r.a=r.to%6.28319;}}
function flipCoin(m){if(m.go>=0)return;m.go=0;m.from=m.a;m.to=m.a-m.a%Math.PI+Math.PI*(10+(Math.random()*2|0));lookAt(me,{x:m.x,z:m.z});snd('tap_glass',{rate:1.3});buzz(8);}
function coinStep(m,dt){if(m.go<0){/* now and then it turns over by itself */if((m.w=(m.w??CZ_(2,7))-dt)<0){m.w=CZ_(5,11);m.slow=1;m.go=0;m.from=m.a;m.to=m.a+Math.PI*2;}return;}
  const T_=m.slow?1.6:1.5,u=Math.min(1,(m.go+=dt)/T_),e=m.slow?u*u*(3-2*u):1-Math.pow(1-u,2.4);m.a=m.from+(m.to-m.from)*e;m.q.y=43.5+(m.slow?0:Math.sin(Math.min(1,u*1.25)*Math.PI)*2.4);m.q.R=czR(1,m.a);
  if(u>=1){m.go=-1;m.a=m.to%6.28319;m.q.y=43.5;if(!m.slow){snd('tap_metal',{rate:1.5});for(let k=0;k<7;k++){const a=k/7*6.283;parts.push({x:m.x+.5+Math.cos(a)*6,y:43+Math.sin(a)*6,z:m.z+20,vx:Math.cos(a)*16,vy:Math.sin(a)*16,vz:0,g:0,drag:3,l:.5,f:.3,c:[255,240,170],s:1,em:1,bias:14});}}m.slow=0;}}
/* the dealer turns a card over */
function dealCard(m){if(m.go>=0)return;m.go=m.up?0:.3;const D=m.who;if(D)D.nod=.5;snd('pick',{});}
function cardStep(m,dt){if(m.go<0)return;const t0=m.go,t=m.go+=dt,q=m.q;let a,h=0;if(t<.3){const u=t/.3;a=u*Math.PI;h=Math.sin(u*Math.PI)*5;}else{if(t0<.3||!m.sw){m.sw=1;let k;do k=Math.random()*CZCARD.length|0;while(CZCARD[k]===q.m);q.m=CZCARD[k];}const u=clamp((t-.42)/.36,0,1),e=u*u*(3-2*u);a=Math.PI*(1+e);h=Math.sin(e*Math.PI)*7;if(u>=1){m.go=-1;m.sw=0;m.up=1;a=0;snd('tab',{});}}
  q.y=32+h;q.R=czR(2,a);}

/* ---------- the stools ---------- */
const czSeat=()=>{let b=null,bd=24;if(ROOM)return null;for(const[x,z,fx,fz]of TWN.J.spot.stool){const d=Math.hypot(x+.5-me.x,z+.5-me.z);if(d<bd){bd=d;b=[x,z,fx,fz];}}if(!b)return null;const[x,z,fx,fz]=b;return{i:ci(x>>4,1,z>>4),x:(x-7.5)/16,y:1,z:(z-7.5)/16,cz:{h:9,fx,fz},tab:CZ.tabs.find(t=>Math.abs(t.x-x)<50)};};
{const sn=seatNear;seatNear=function(){return czSeat()||sn();};const sd=sitDown;sitDown=function(s){if(s.cz)M[WS[s.i]].seat=s.cz;sd(s);if(s.cz)setTimeout(()=>{if(SIT&&SIT.tab)dealCard(SIT.tab);},520);};}
/* a rope is a rope: you go round it */
const czRope=(x,z)=>{for(const[a,b,c,d]of CZ.ropes||(CZ.ropes=czLines())){const l=(c-a)**2+(d-b)**2,t=clamp(((x-a)*(c-a)+(z-b)*(d-b))/l,0,1);if(Math.hypot(x-a-t*(c-a),(z-b-t*(d-b)))<5)return true;}return false;};
function czLines(){const R=TWN.J.spot.rope,L=[];for(const p of R)for(const q of R)if((p[0]===q[0]&&q[1]>p[1]&&q[1]-p[1]<36||p[1]===q[1]&&q[0]>p[0]&&q[0]-p[0]<36)&&!R.some(o=>o!==p&&o!==q&&(p[0]===q[0]?o[0]===p[0]&&o[1]>p[1]&&o[1]<q[1]:o[1]===p[1]&&o[0]>p[0]&&o[0]<q[0])))L.push([...p,...q]);return L;}
/* and a wall is a wall: the low ones in front are no step to climb over, you leave through the door */
const czIn=(x,z)=>x>223&&x<561&&z>479&&z<674&&x+z<1207||Math.abs(x-391)<21&&z>640&&z<706;
{const tm=tryMove;tryMove=function(x,z){if(czRope(x,z)&&!czRope(me.x,me.z)||!czIn(x,z)&&czIn(me.x,me.z))return false;const[X,Y,Z]=[me.x,me.y,me.z];if(!tm(x,z))return false;if(me.y>Y+2&&me.y>17){me.x=X;me.y=Y;me.z=Z;return false;}return true;};}

/* ---------- the dealers: his Mafia, stood behind each table ---------- */
function czDealer(x,z){const p={x,y:16,z,hx:0,hz:1,dir:'front',walk:0,off:true,spr:null,cv:document.createElement('canvas'),name:'dealer',job:'deal',way:[],idle:0,said:0};p.cv.style.cssText='position:absolute;left:0;top:0;transform-origin:0 0;will-change:transform;pointer-events:none';view.insertBefore(p.cv,pc);const real=p.cv.getContext('2d');
  /* the table hides his legs for good: no see-through checker of him on the cards */
  p.cx={putImageData(im,x,y){const D=im.data;for(let i=3;i<D.length;i+=4)if(D[i]===214)D[i]=0;real.putImageData(im,x,y);},createImageData:(w,h)=>real.createImageData(w,h)};
  const S={},N=['front','back','left','right'];let n=4;for(const k of N){const im=new Image();im.onload=()=>{const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0);S[k]={w:im.width,h:im.height,d:g.getImageData(0,0,im.width,im.height).data};if(--n)return;p.cv.width=26;p.cv.height=40;p.im=p.cx.createImageData(26,40);p.spr=S;p.off=false;};im.src='assets/final/mafia/'+k+'.png';}
  BODY.push(p);FOLK.push(p);return p;}
HERE_.folk=()=>{FOLK_OUT.dealer=[-1,2];LINES.dealer=[["Chair's free.","So is the advice. Stand on seventeen."],["I've been standing here since noon.","The hat is heavier than it looks."],["I don't shuffle for luck.","I shuffle for wages."]];JOBS.deal=(p,dt)=>{p.hx=0;p.hz=1;p.y=16;};
  for(const t of CZ.tabs)t.who=czDealer(t.x+1,t.z-7);};

/* ---------- every frame ---------- */
const CZGLOW=[[-1,0,[255,214,120],1],[1,0,[255,206,104],1],[0,1,[255,222,136],1],[0,-1,[255,196,92],1],[0,0,[255,246,206],1]];
HERE_.step=dt=>{czKeep();/* no fireflies in here */for(let i=parts.length;i--;)if(parts[i].life)parts.splice(i,1);for(const m of CZ.slots)slotStep(m,dt);for(const m of CZ.flips)coinStep(m,dt);for(const m of CZ.tabs)cardStep(m,dt);
  /* one machine after another rolls by itself, like in the game */
  if((CZ.next-=dt)<0){CZ.next=CZ_(3,6);const m=CZ.slots[Math.random()*5|0];if(m&&m!==czNear(CZ.slots,20,0,60))pullSlot(m,1);}
  /* the bulbs along the wall chase each other */
  if((CZ.t-=dt)<0&&!blk()){CZ.t+=.42;if(CZ.t<0)CZ.t=.42;CZ.bulb=(CZ.bulb+1)%3;const B_=TWN.J.bulb;for(let i=0;i<B_.length;i++)if(i%3===CZ.bulb&&seen(B_[i][0],B_[i][2],60))for(const[a,b,c,s]of CZGLOW)parts.push({x:B_[i][0]+.5+(B_[i][0]<240?0:a),y:16.5+B_[i][1]+b,z:B_[i][2]+1+(B_[i][0]<240?a:0),vx:0,vy:0,vz:0,g:0,l:.42,f:.001,c,s,em:1,bias:10});}};

/* ---------- what the round button does ---------- */
ACT_ICO.slot=['KKKKKKK.KK','KRRRRRKKRR','KKKKKKKKKK','KWKWKWK.KS','KRKGKRKKSK','KWKWKWKKK.','KKKKKKK...','KRRRRRK...','KRKKKRK...','KKKKKKK...'];
ACT_ICO.toss=['...KKKK...','..KGGGGK..','.KGYYGGgK.','KGYGGGGGgK','KGYGYYgGgK','KGGGYYgGgK','KGGGggGGgK','.KGGGGGgK.','..KggggK..','...KKKK...'];
ACT_ICO.card=['..KKKKKKK.','..KWWWWWK.','KKKWRWWWK.','KrKWWWWWK.','KRKWRWRWK.','KrKWRRRWK.','KRKWWRWWK.','KrKWWWWWK.','KKKWWWRWK.','..KKKKKKK.'];
ACT_ICO.cash=['.KKKKKKKK.','.KSSSSSSK.','.KSFFFFSK.','.KSFFFFSK.','.KSSSSSSK.','.KSKKKKSK.','.KKEEEEKK.','..KEFFEK..','..KEEEEK..','..KKKKKK..'];
const czSay=L=>()=>{snd('switch',{});say(null,L);};
ACTS.unshift(()=>SIT&&SIT.tab&&SIT.t>.3?{ic:'card',go:()=>dealCard(SIT.tab)}:null);
ACTS.push(()=>{const m=czNear(CZ.slots,15,18,52);return m?{ic:'slot',go:()=>pullSlot(m)}:null;},()=>{const m=czNear(CZ.flips,16,18,54);return m?{ic:'toss',go:()=>flipCoin(m)}:null;},
  ()=>Math.abs(me.x-492)<12&&me.z>494&&me.z<530?{ic:'cash',go:czSay(['Have a nice day, it says.','It asks for a fee to say it.'])}:null,()=>me.x>494&&me.z>515&&me.z<552?{ic:'talk',go:czSay(['Nobody at the desk.','The safe looks pleased about it.'])}:null);

/* ---------- in and out ---------- */
WAYS.casino=[['1',()=>Math.abs(me.x-391)<21&&me.z>686,0,1]];
ARRIVE.casino={1:[391,694,0,-1,48]};
