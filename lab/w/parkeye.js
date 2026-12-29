/* MAFIA 2 PARKVILLE: THE STONE ON THE BEACH (29 Dec 2026).
   Chris: "There's also a random stone block on the beach ... let's actually change that to be some ancient relic that the players can find or pick up, and which will basically start making things a bit weird in
   Parkville for them ... over time, there's people that are staring at them ... There's an ancient being that has eyes on the player over time. Sometimes it will activate cutscenes of the person staring, the player
   confused or scared. And then eventually it will lead to a whole ancient being storyline that they can follow."
   Only you see any of it: it is your stone. How far it has gone (eyeAt) is on the server (pkEye in functions/park.js), one step at a time:
     0  it lies on the beach          1  you kept it: now and then somebody stops, stares, and says something a little off      2  one of them said what it can see: at night something stands far off
     3  all of them at once, asking for it back: the old stones in the woods hum      4  you put it back, and met it, and it gave you a message for the old man who threw it in the lake sixty years ago      5  he has the message
   (29 Dec, later, his ask: "work on the story line and the dialogue ... make sure [the hints are] not too obvious or stupid".) What holds it together: the stone is its eye. It sees what is round the stone, so while you carry it, it sees the inside of your pocket, and whoever
   it looks through says so. Nobody explains that. What it wants is not told yet: that part is his to tell.    The words are mine */
const EYE={s:0,n:0,t:22,who:null,all:0,cam:null,bang:0,w:null,wt:30,dark:0,st:null};
{try{EYE.n=+localStorage.getItem('m2_pk_eyen')||0;if(!INGAME)EYE.s=+QS.get('eye')||0;}catch(e){}}
function eyeAt(){return Math.max(EYE.s,INGAME?INGAME.wallet().eye|0:0);}
function eyeSet(s){EYE.s=s;eyeN(0);if(INGAME)INGAME.buy('pkEye',{s}).catch(()=>{if(EYE.s===s)EYE.s=s-1;});}
function eyeN(n){EYE.n=n;try{localStorage.setItem('m2_pk_eyen',n);}catch(e){}}
const eyeFree=()=>!CUT&&!TALK&&!DRV&&!me.off&&!ROOM&&!TRIP&&!SIT&&!ROD&&!RISE&&!TUN_&&mode==='play';

/* ---------- shapes ---------- all of it cut from the same old rock as the standing stones (rockCut, parkeast.js) */
const RKC=C=>RK_HEX.map(h=>C(h));
/* the look of an eye, for the small one and the big one: u, v from the middle, rx and ry of its iris, op: how far open (0 to 1), lx: where it looks */
const eyeTone=(u,v,W_,H_,op,lx)=>{const e=1-(u/W_)**2;if(e<=0||Math.abs(v)>H_*e*op)return-1;const r=Math.hypot(u-lx,v),I=H_*.98;if(r>I)return Math.abs(v)>H_*e*op-1.2?0:1;if(Math.abs(u-lx)<I*.17&&Math.abs(v)<I*.8)return 0;if(u-lx<-I*.3&&u-lx>-I*.62&&v>I*.28&&v<I*.62)return 5;const n=hs(Math.atan2(v,u-lx)*9/Math.PI|0,(r/I*3)|0,3);return r>I*.86?2:r>I*.55?(n>.5?2:3):n>.3?4:3;};
const EYE_C=C=>[C(0x07060e,7),C(0x123a40,7),C(0x1f8f80,7),C(0x59d6c0,7),C(0xb6f7e4,7),C(0xf4fffb,7)];
/* THE STONE: it fits in your hand. Shut, half open, open. A ring of old gold is let into it, most of it gone */
for(let f=0;f<3;f++)PR3.def('relic'+f,20,18,12,(put,C)=>{const K=RKC(C),E=EYE_C(C),G=[C(0xd9a441),C(0x9a6a2c),C(0xf6d98a)],ins=(x,y,z)=>{const a=(x-9.5)/9.2,b=(y-8.5)/7.9,c=(z-5.5)/5.4;return Math.abs(a)**2.4+Math.abs(b)**2.4+Math.abs(c)**2.4+(soft3(x,y,z,4,5)-.5)*.28<1?1:0;},R=rockCut(20,18,12,ins,{n:11,crack:9,moss:.3,base:3.4});
  for(let y=0;y<18;y++)for(let x=0;x<20;x++){let zf=11;while(zf>=0&&!ins(x,y,zf))zf--;if(zf<0)continue;const u=x-9.5,v=y-8.5,q=eyeTone(u,v,6.4,4.6,[.0,.5,1][f],0),lid=1-(u/7.4)**2,rim=Math.hypot(u/7.7,v/6.3);
    for(let z=0;z<=zf;z++){if(!ins(x,y,z))continue;let c=K[R(x,y,z)];if(z>=zf-1){if(q>=0){if(z===zf)continue;c=E[q];}else if(lid>0&&Math.abs(v)<5.6*lid)c=!f&&Math.abs(v+.5)<.6?K[0]:Math.abs(v)>5.6*lid-1.1?K[1]:K[v>0?5:4];else if(z===zf&&Math.abs(rim-1)<.085){const n=hs(Math.floor(Math.atan2(v,u)*2.4),4,9);c=n>.28?G[n>.85?2:n>.62?0:1]:K[1];}}put(x,y,z,c);}}},{pv:'mid'});
/* what jumps up over your head. Small */
PR3.def('bang',5,11,2,(put,C)=>{const Y=C(0xffe08a,7),O=C(0xf0a93c,7),k=C(0x1a1430,7),I=['','.X.','.X.','','.X.','.X.','.X.','XXX','XXX','XXX',''];for(let y=0;y<11;y++)for(let x=0;x<5;x++){const on=(a,b)=>(I[b]||'')[a-1]==='X';if(on(x,y))put(x,y,1,y<6&&y!==5?O:Y),put(x,y,0,k);else if([-1,0,1].some(a=>[-1,0,1].some(b=>on(x+a,y+b))))put(x,y,0,k);}});
/* WHAT STANDS THERE AT NIGHT: as tall as a lamp. A long torn cloak that hangs in folds, arms down past its knees, a bowed head. One eye, and once it shuts */
for(const sh of[0,1])PR3.def('watcher'+sh,30,68,20,(put,C,K)=>{const B=[0x08070f,0x11101c,0x1b192b,0x2a2742,0x40406a].map(h=>C(h)),E=EYE_C(C),bend=y=>Math.sin(y*.05+.4)*1.6+(y>50?(y-50)*.12:0);
  for(let y=0;y<62;y++){const cx=14.5+bend(y),cz=9.5+(y>46?(y-46)*.14:0),rx=y<44?7.4-y*.045:y<50?6.6-(y-44)*.5:y<60?3.9-Math.max(0,y-57)*.5:2,rz=y<44?5.4-y*.03:y<50?4.6-(y-44)*.2:3.7;for(let z=0;z<20;z++)for(let x=0;x<30;x++){const a=(x-cx)/rx,b=(z-cz)/rz,r=Math.hypot(a,b);if(r>1)continue;const an=Math.atan2(b,a),fold=Math.sin(an*7+Math.sin(y*.09)*1.3);
      /* the hem: torn to strips */
      if(y<11&&y<5+fold*4.5+hs(an*5+20|0,3,5)*3)continue;if(r>.8&&fold<-.75&&y<44)continue;let t=fold>.72?3:fold>.1?2:fold>-.5?1:0;if(y>44)t=b>.1&&y<59?0:a<-.55?3:2;if(a<-.72&&t)t=Math.min(4,t+1);if(y>58&&y<61&&r>.5)t=3;put(x,y,z,B[t]);}}
  /* shoulders, and the arms with their long hands */
  for(const s of[-1,1]){const X=14.5+bend(44);K.line([X+s*3,46,9.5],[X+s*7,43,9.5],2.1,(t,x,y)=>B[y>44?3:2]);K.line([X+s*7.4,43,9.5],[X+s*9.6,25,10.5],[1.5,1],(t,x)=>B[s<0&&x<X-8?3:1]);K.line([X+s*9.6,25,10.5],[X+s*9,13,12],[1,.8],B[2]);for(const q of[-1,0,1])K.line([X+s*9+q*1.1,13,12],[X+s*8.6+q*1.7,5+Math.abs(q)*1.5,13],.5,B[q?2:3]);}
  const X=Math.round(14.5+bend(54));for(let x=-4;x<=4;x++)for(let y=-3;y<=3;y++){if(sh){if(Math.abs(x)<4&&y===0)put(X+x,54,15,E[2]);continue;}const q=eyeTone(x,y,4.4,2.7,1,0);if(q>=0)put(X+x,54+y,15,E[q]);}});
/* THE ANCIENT ONE. It has lain under this hill so long that things grow on it: a head like one of the standing stones, wearing a ring of small ones; a heavy brow; no eye, only where it was; roots for a beard; a sapling on its shoulder */
PR3.def('ancient',104,120,56,(put,C,K)=>{const c_=RKC(C),G=[C(0x59d6c0,7),C(0x1f8f80,7)],W_=[C(0x5c4030),C(0x7a5840),C(0x41304a)],GR=[C(0x35863d),C(0x49a84a),C(0x6cc85a),C(0x8ade6a)],F=[C(0xf6f0ff),C(0xf2b8d8),C(0xffd25e)];
  /* the pieces: middle, half size, how square, how it narrows upward */
  const P_=[[52,12,27,23,13,18,4,0],[52,40,27,31,17,20,3.4,-.12],[52,80,27,23,25,18,4.4,.16],[52,91,33,24,5,16,4,.05],[52,61,30,17,5,15,4,-.1],[18,46,27,13,13,13,2.8,.1],[86,47,27,12.5,12,13,2.8,.12],[35,105,25,4.2,10,4,3,.4],[45,108,23,4.6,11,4.2,3,.35],[57,109,24,4.8,11,4.2,3,.42],[68,105,25,4.2,9,4,3,.35]];
  const ins=(x,y,z)=>{for(let i=0;i<P_.length;i++){const p=P_[i],b=(y-p[1])/p[4];if(b<-1.15||b>1.15)continue;const s=1-b*p[7],a=(x-p[0])/(p[3]*s),e=(z-p[2])/(p[5]*s);if(Math.abs(a)>1.15||Math.abs(e)>1.15)continue;if(Math.abs(a)**p[6]+Math.abs(b)**p[6]+Math.abs(e)**p[6]+(soft3(x,y,z,7,i+3)-.5)*.6<1){
        /* where its eye was */
        if((i===2||i===3)&&z>38){const u=(x-52)/17.5,v=(y-78)/(12.5*Math.max(.04,1-u*u));if(Math.abs(u)<1&&Math.abs(v)<1)return 0;}return i+1;}}return 0;};
  const R=rockCut(104,120,56,ins,{n:21,crack:17,moss:.4,base:3.9});for(let y=0;y<120;y++)for(let z=0;z<56;z++)for(let x=0;x<104;x++)if(ins(x,y,z))put(x,y,z,c_[R(x,y,z)]);
  const front=(x,y)=>{let z=55;while(z>=0&&!ins(x,y,z))z--;return z;},cut=(x,y,c)=>{const z=front(x,y);if(z>20)put(x,y,z,c);};
  /* inside of the eye socket: black, and a worn lip round it */
  for(let y=62;y<94;y++)for(let x=32;x<73;x++){const u=(x-52)/17.5,k=Math.max(.04,1-u*u),v=(y-78)/(12.5*k);if(Math.abs(u)<1&&Math.abs(v)<1)put(x,y,front(x,y),c_[0]);else if(Math.abs(u)<1.1&&Math.abs(y-78)<12.5*k+2.4)cut(x,y,c_[y>78?2:6]);}
  /* the ring on its chest, the same as on the stone in the clearing: an eye in the middle, marks all round it */
  for(let y=24;y<58;y++)for(let x=34;x<71;x++){const u=x-52,v=y-40,r=Math.hypot(u,v*1.05),an=(Math.atan2(v,u)/Math.PI/2+1)*10%10,k=an|0;if(eyeCut(u,v))cut(x,y,G[0]);else if(Math.abs(r-7.4)<.55||Math.abs(r-14.6)<.55)cut(x,y,c_[1]);else if(glyph(k*5+2,Math.round((an-k-.5)*6.6)+1,Math.round(r-8.6)))cut(x,y,G[1]);else if(r<15.4&&R(x,y,front(x,y))>7)cut(x,y,c_[4]);}
  for(const s of[-1,1])for(let k=0;k<3;k++)for(let u=0;u<3;u++)for(let v=0;v<5;v++)if(glyph(k*2+(s>0?1:0),u,v))cut(52+s*34+u-1,38+k*7+v-1,c_[1]);
  /* roots under its chin */
  for(let i=0;i<13;i++){const x=39+i*2.2,l=3+hs(i,1,2)*5+Math.abs(i-6)*1.5,z=front(Math.round(x),62)+1;K.line([x,62,z],[x+(hs(i,4,4)-.5)*4,62-l,z+1+hs(i,3,3)*2],[1.1,.5],W_[i%3]);if(i%4===1)K.ball(x,62-l*.5,z+2,1.8,1.4,1.4,()=>GR[1]);}
  /* what grows on it: grass along the tops, a few flowers, a young tree on one shoulder */
  for(let z=8;z<48;z++)for(let x=2;x<102;x++){let y=119;while(y>=0&&!ins(x,y,z))y--;if(y<44||y>118||R(x,y,z)<8)continue;const h=hs(x,z,31);if(h>.86&&(y<70||z<30))for(let q=1;q<2+(h-.86)*15;q++)put(x,y+q,z,GR[Math.min(3,q)]);if(h<.012){put(x,y+1,z,GR[0]);put(x,y+2,z,GR[1]);for(const[a,b]of[[0,0],[1,0],[-1,0],[0,1]])put(x+a,y+3+(a?0:b),z,a||b?F[(x+z)%2]:F[2]);}}
  K.line([86,58,26],[88,72,26],[1.6,1],W_[1]);K.line([87,66,26],[93,72,27],.7,W_[0]);for(const[x,y,z,r]of[[88,77,26,6.4],[93,74,28,4.6],[83,74,25,4.4]])K.ball(x,y,z,r,r*.82,r,(a,b,e,q,X,Y,Z)=>q>.62&&hs(X>>1,Y>>1,Z>>1)<.22?0:GR[b>.35?3:b>-.1?(a<0?2:1):0]);});
/* its eye: shut to wide open, looking left, at you, right. The lids are stone */
for(let o=0;o<4;o++)for(let l=0;l<3;l++)PR3.def('aneye'+o+l,40,30,7,(put,C)=>{const E=EYE_C(C),c_=RKC(C),op=o/3;for(let y=0;y<30;y++)for(let x=0;x<40;x++){const u=x-19.5,v=y-14.5,e=1-(u/17.2)**2;if(e<=0||Math.abs(v)>12.2*e)continue;const q=o?eyeTone(u,v,17.2,12.2,op,(l-1)*5):-1;if(q>=0){for(let z=0;z<4;z++)put(x,y,z,E[q]);continue;}const edge=o&&Math.abs(v)<12.2*e*op+1.6;for(let z=0;z<(edge?6:5);z++)put(x,y,z,!o&&Math.abs(v)<.8?c_[0]:edge?c_[v>0?6:5]:c_[Math.max(1,Math.min(6,Math.round((v>0?4.2:3.4)+(soft3(x,y,z,4,9)-.5)*3-(Math.abs(v)%4<1?1:0))))]);}},{pv:'mid'});
/* its hands: a palm and four fingers, each of three stones that do not quite touch */
PR3.def('anhand',34,36,24,(put,C)=>{const c_=RKC(C),G=C(0x59d6c0,7),L=[[17,24,11,13,9,9]];[[6,3.1],[13,3.4],[20.5,3.4],[28,3]].forEach(([x,r],i)=>{const k=i===0||i===3?1.5:0;L.push([x,13+k,13,r,3.2,3.6],[x+(x-17)*.03,7.4+k,15,r*.92,2.6,3.2],[x+(x-17)*.05,2.8+k,17,r*.8,2.2,2.6]);});const ins=(x,y,z)=>{for(let i=0;i<L.length;i++){const p=L[i],q=Math.abs((x-p[0])/p[3])**3.4+Math.abs((y-p[1])/p[4])**3.4+Math.abs((z-p[2])/p[5])**3.4;if(q+(i?0:(soft3(x,y,z,6,4)-.5)*.6)<1)return i+1;}return 0;},R=rockCut(34,36,24,ins,{n:31,crack:12,moss:.5});
  for(let y=0;y<36;y++)for(let x=0;x<34;x++){let zf=23;while(zf>=0&&!ins(x,y,zf))zf--;for(let z=0;z<=zf;z++)if(ins(x,y,z))put(x,y,z,z===zf&&eyeCut(x-17,y-25)?G:c_[R(x,y,z)]);}},{pv:'mid'});
/* the light in the eyes cut into the standing stones: exactly as they are cut */
PR3.def('meneye',9,5,2,(put,C)=>{const G=[C(0x59d6c0,7),C(0xd6fff2,7)];for(let y=0;y<5;y++)for(let x=0;x<9;x++){const e=eyeCut(x-4,y-2);if(e)put(x,y,1,G[e-1]);}},{pv:'mid'});

/* ---------- eyes that shine ---------- where they are on everybody's face: left from, right from, top. 253 in a sprite is a pixel that is never dark (play.js, drawBody) */
const EYES={gardener:[10,16,14],jogger:[9,15,13],dad:[8,14,12],grandpa:[9,15,12],worker:[10,16,13],student:[9,15,13],nora:[10,16,13],omar:[8,14,12],kim:[9,15,13],ava:[9,15,13]};
function eyeGlow(p,on){if(!p.spr)return;if(on&&!p.spr0){const f=p.spr.front,d=new Uint8ClampedArray(f.d),[a,b,y0]=EYES[p.name]||[9,15,13];for(const x0 of[a,b])for(let y=y0;y<y0+3;y++)for(let x=x0;x<x0+2;x++){const q=(y*f.w+x)<<2;d.set(y===y0?[232,255,248,253]:[125,240,216,253],q);}p.spr0=p.spr;p.spr={...p.spr,front:{w:f.w,h:f.h,d}};p.k='';}else if(!on&&p.spr0){p.spr=p.spr0;p.spr0=null;p.k='';}}
const toCam=p=>{p.hx=-yaw.s;p.hz=yaw.c;};
/* the neighbours do nothing else while they stare (folk.js) */
function eyeHold(p){if(EYE.all||EYE.w&&EYE.w.stay)return true;const w=EYE.who;if(w!==p)return false;p.walk=0;if(CUT)return true;lookAt(p,me);return true;}

/* ---------- the camera looks at something else ---------- it glides there and back */
{const h=camHome;camHome=function(){const c=EYE.cam;if(!c||ROOM)return h();const a=h(),v=proj(c.x,16,c.z),b=[v[0]-vw/2,v[1]-vh*.45],k=c.k*c.k*(3-2*c.k);return[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k];};}
const eyeCam=(x,z)=>{EYE.cam={x,z,k:0,on:1};cam.mode='follow';},eyeBack=()=>{if(EYE.cam)EYE.cam.on=0;};
function eyeZoom(d){const was=cam.zt||SC,to=Math.max(zLo(),Math.min(zHi(),was+d));if(to===was)return 0;if(to<SC)zoomTo(to);cam.zt=to===SC?0:to;return to-was;}
/* the light goes strange, only here and only for you */
function eyeDark(t){if(t==null){if(EYE.t0!=null){T=EYE.t0;EYE.t0=null;relight();}}else{if(EYE.t0==null)EYE.t0=T;T=t;relight();}}
const drone=v=>{hush_(55,52,2.6,.05*(v||1),'triangle');hush_(82.5,79,2.4,.026*(v||1),'sine',.1);},sting=()=>{hush_(196,185,1.5,.034,'triangle');hush_(277,262,1.4,.022,'sine',.05);hush_(98,92,1.9,.045,'triangle');};

/* ---------- a scene is a list: [seconds, what happens when it starts, what goes on all through it] ---------- 'say' waits for the last tap */
function scene_(L,end){let i=-1,t=0;const c=CUT={t:0,held:0,eye:1,step(dt){this.t+=dt;this.held=0;t-=dt;const q=L[i];if(q&&q[2])q[2](dt,1-Math.max(0,t)/q[0]);if(t>0||TALK)return;i++;if(i>=L.length){if(CUT===c)CUT=null;if(end)end();return;}t=L[i][0];if(L[i][1])L[i][1]();}};me.walk=false;me.fr=null;joy.on=0;joy.x=joy.y=0;nub.style.transform='';}
const jump=()=>{EYE.bang=1.1;EYE.hop=.3;buzz(30);};

/* PICKING IT UP. It is a rock. Then it looks round, and then it is a rock */
const relicAt=()=>[SPOT.relic[0]*16+8,SPOT.relic[1]*16+8],lidTo=(a,b)=>(dt,k)=>{EYE.lid=a+(b-a)*k;};
function takeRelic(){const[x,z]=relicAt();let zm=0;EYE.lid=0;lookAt(me,{x,z});scene_([[.35,()=>{zm=eyeZoom(1);}],[1.2,()=>{EYE.up=0;EYE.tk=1;snd('pick');},(dt,k)=>{EYE.up=k;}],[.1,()=>say(me,["Huh. It's warm."])],[.9,null],
  [.5,()=>{hush_(98,104,1.6,.04,'triangle');},lidTo(0,1)],[.5,()=>{EYE.all=1;eyeDark(.96);for(const p of FOLK)if(!p.off&&seen(p.x,p.z,0)){p.way=[];lookAt(p,me);}drone();}],[.75,()=>jump()],[.75,null],[.22,null,lidTo(1,0)],[.5,()=>{EYE.all=0;eyeDark();}],
  [.1,()=>say(me,["It blinked.","...","Rocks don't blink."])],[.7,()=>snd('pick'),(dt,k)=>{EYE.up=1-k;}],[.1,()=>{EYE.up=null;eyeZoom(-zm);say(me,["I'm keeping it."]);}]],()=>{eyeSet(1);EYE.tk=0;EYE.t=26;if(INGAME)try{localStorage.setItem('m2_q_pick','eye');}catch(e){}/* (next.js: this one is on the Quest button now) */});}
ACTS.unshift(()=>eyeAt()===0&&near2(...relicAt(),25)?{ic:'hand',go:takeRelic}:null);

/* SOMEBODY STARES. Walk up to them and what they say is nearly right. The first is for the first days, the second for after one of them has spoken: what it has seen is leaking into them */
const SLIP={gardener:[["I've been watering this one all morning.","I think I drowned it."],["All the roses turned round in the night.","They're facing the woods."]],jogger:[["My legs just stopped.","They've never done that."],["I ran past you twice.","You didn't move.","Did you?"]],
  dad:[["Sorry. What was I saying?","What were YOU saying?"],["My youngest drew you.","She's never met you. It's very good."]],worker:[["I was on my way somewhere.","It'll come to me."],["I dreamt about the inside of a pocket.","That was all. Just the pocket."]],
  student:[["Can you hear a fridge?","Like a fridge, but old."],["There's an eye in all my notebooks.","I don't take art."]],nora:[["Oh! You made me jump.","Which is odd. I was looking right at you."],["It's so bright out here.","...","Compared to what?"]],
  omar:[["I forgot how to blink for a minute there.","It came back."],["We've all been sleeping with the curtains open.","Nobody decided it."]],kim:[["You look taller from down here.","Down where? I'm standing next to you."],["I went for a walk past the vans last night.","I don't remember the walk home."]],
  ava:[["Are you cold? You look cold.","No. That's me."],["You know when a tooth's gone, and you can't leave the gap alone?","It's like that. But it's a hill."]]};
/* the old man. He knows. He would sooner not */
const OLD=[null,[["That's a funny lump in your pocket.","...","No. Don't show me."],["I found a stone on that beach once.","I had a good arm back then. It went a long way out."]],
  [["You're not sleeping.","No. You don't, at first."],["If the tall one turns up, don't wave.","I waved."]],
  [["They asked you for it. All together.","They did that to me when I was nine.","I didn't like it, so I threw it in the lake."],["Up past the vans, where nothing's been planted.","Off you go. I'm not coming."]],null,
  [["Best sleep I've had in sixty years.","I don't trust it."],["It hasn't come down yet.","It's a long way, for something that size."]]];
function eyeLine(p){const s=eyeAt(),st=EYE.who===p;if(st){EYE.who=null;eyeGlow(p,0);}if(p.name==='grandpa'&&s){if(s===4){setTimeout(goodMorning,0);return["Morning."];}if(p.eyS!==s){p.eyS=s;p.eyN=0;}const L=OLD[s];return p.eyN<L.length?L[p.eyN++]:p.said%3===0?L[p.said%L.length]:null;}
  return st&&SLIP[p.name]?SLIP[p.name][s>1&&s<4?1:0]:null;}
function pickOne(d0,d1){let b=null,bd=1e9;for(const p of FOLK){if(p.off||p.fly||p.inn||p.sore>0||!p.spr||!EYES[p.name])continue;const d=Math.hypot(p.x-me.x,p.z-me.z);if(d<d0||d>d1||!seen(p.x,p.z,-14)||d>bd)continue;bd=d;b=p;}return b;}
function stareStep(dt){const p=EYE.who;if(p){EYE.wt_-=dt;const d=Math.hypot(p.x-me.x,p.z-me.z);if(EYE.wt_<=0||d>250||p.off||p.fly){eyeGlow(p,0);EYE.who=null;p.way=[];p.idle=1;}return;}
  if((EYE.t-=dt)>0||!eyeFree())return;const s=eyeAt(),q=pickOne(38,185);if(!q){EYE.t=2;return;}EYE.t=s>3?120+Math.random()*120:38+Math.random()*34;
  if(s===1&&EYE.n>=3&&q.name!=='grandpa'){speakScene(q);return;}if(s===2&&EYE.n>=4){allScene();return;}
  EYE.who=q;EYE.wt_=6+Math.random()*3;q.way=[];q.pour=0;lookAt(q,me);if(s<4)eyeN(EYE.n+1);if(s>1&&s<4&&EYE.n%2)eyeGlow(q,1);hush_(110,104,2.2,.03,'triangle');if(EYE.n===1&&s===1)EYE.oh=2.6;}

/* THE FIRST ONE WHO SPEAKS. In the middle of saying something else */
function speakScene(p){let zm=0;const day=nightNow()?'night':'day';EYE.who=p;EYE.wt_=99;p.way=[];p.pour=0;scene_([[.9,()=>{eyeCam(p.x,p.z);toCam(p);}],[.1,()=>say(p,["Lovely "+day+" for a..."])],[.7,()=>{zm=eyeZoom(1);eyeDark(.965);drone();}],[1.1,()=>{eyeGlow(p,1);sting();}],[.1,()=>say(p,["It is dark in your pocket."])],[.7,()=>{eyeBack();lookAt(me,p);}],[.9,()=>jump()],
  [.6,()=>{eyeDark();eyeGlow(p,0);eyeZoom(-zm);lookAt(p,me);}],[.1,()=>say(p,["...walk. Lovely "+day+" for a walk."])],[.1,()=>say(me,["What did you say about my pocket?"])],[.1,()=>say(p,["Your what?","...","You look awful, by the way."])]],()=>{EYE.who=null;p.idle=2;eyeSet(2);EYE.t=50;EYE.wt=8;});}

/* AT NIGHT something stands a little way off. Go nearer and it is not there */
function watchSpot(){const M_=walkMap();for(let k=0;k<24;k++){const a=-Math.PI/2+(Math.random()-.5)*2.2,r=125+Math.random()*55,u=Math.cos(a)*r,v=Math.sin(a)*r,x=me.x+yaw.c*u-yaw.s*v,z=me.z+yaw.s*u+yaw.c*v,c=(x>>4)+GX*(z>>4);let hid=0;for(let j=0;j<4&&!hid;j++)for(let i=-1;i<2;i++)if(W[c+i+GX*j+GX*GZ]&&(j||i===0))hid=1;if(!hid&&M_[c]&&M_[c]!==6&&seen(x,z,-22)&&!LIGHTS.some(l=>Math.hypot(l[0]-x,l[2]-z)<30)&&!FOLK.some(p=>!p.off&&Math.hypot(p.x-x,p.z-z)<44))return[cx_(x>>4),cx_(z>>4)];}return null;}
function watchStep(dt,B){const w=EYE.w;if(w){w.t+=dt;const d=Math.hypot(w.x-me.x,w.z-me.z);if(!w.go&&(d<84||w.t>9||DRV||!nightNow()&&!CUT)&&!w.stay){w.go=1;hush_(70,48,1.4,.05,'triangle');}w.f=clamp((w.f??1)+(w.go?dt*2.4:-dt*1.1),0,1);if(w.go&&w.f>=1){EYE.w=null;EYE.wt=55+Math.random()*50;return;}
    B.push({m:'watcher'+(w.shut||!w.stay&&w.t%4.3<.16?1:0),key:'w',x:w.x,y:16+Math.sin(w.t*1.1)*1.5,z:w.z,a:Math.atan2(me.x-w.x,me.z-w.z),fade:w.f});return;}
  if(eyeAt()!==2||!nightNow()||!eyeFree()||(EYE.wt-=dt)>0)return;const q=watchSpot();if(!q){EYE.wt=3;return;}EYE.w={x:q[0],z:q[1],t:0,f:1};if(!EYE.saw){EYE.saw=1;watchScene();}else{hush_(98,92,2.4,.035,'triangle');eyeN(EYE.n+1);}}
function watchScene(){const w=EYE.w;w.stay=1;w.f=1;if(!nightNow())eyeDark(.96);scene_([[1.1,()=>{lookAt(me,w);eyeCam(w.x,w.z);drone();}],[1.5,null],[.8,()=>eyeBack()],[.1,()=>say(me,["Was there always a lamp there?"])],[1,()=>eyeCam(w.x,w.z)],[.35,()=>{w.shut=1;}],[.9,()=>{w.shut=0;sting();}],[.8,()=>{w.stay=0;w.go=1;eyeBack();hush_(70,48,1.4,.05,'triangle');}],[.8,()=>jump()],[.1,()=>say(me,["That wasn't a lamp."])]],()=>{eyeDark();eyeN(EYE.n+2);});}

/* ALL OF THEM. You blink, and they are standing round you */
function allScene(){const was=[],IN=[],one=i=>IN[i%Math.max(1,IN.length)]||null;let zm=0;const M_=walkMap();EYE.who=null;scene_([[.55,()=>drone(1.3),(dt,k)=>iris(1-k)],[.75,()=>{iris(0);eyeDark(.985);let k=0;const L=FOLK.filter(p=>p.spr&&!p.fly&&EYES[p.name]);EYE.ag=!AG.off;AG.off=true;for(const p of L){was.push([p,p.x,p.z,p.y,p.off,p.way,p.hx,p.hz]);p.off=true;}for(let i=0;i<15&&k<L.length;i++){const a=-Math.PI/2+(i%2?1:-1)*Math.ceil(i/2)*.42,r=52+(i%3)*9,u=Math.cos(a)*r,v=Math.sin(a)*r,x=me.x+yaw.c*u-yaw.s*v,z=me.z+yaw.s*u+yaw.c*v;if(!M_[(x>>4)+GX*(z>>4)])continue;const p=L[k++];IN.push(p);p.x=x;p.z=z;p.y=groundAt(x,z,18);p.off=false;p.walk=0;p.way=[];if(v<-8)toCam(p);else lookAt(p,me);eyeGlow(p,1);}EYE.all=1;me.hx=yaw.s;me.hz=-yaw.c;}],
  [.5,()=>{sting();},(dt,k)=>iris(k)],[1.3,()=>{iris(1);zm=eyeZoom(1);}],[.1,()=>say(one(0),["You have carried it a long way."])],[.8,()=>jump()],[.1,()=>say(one(1),["It would like to see now."])],[.4,null],[.1,()=>say(one(2),["Up the hill. Where the grass gave up."])],[.9,()=>{cam.sh=.8;sting();}],[.1,()=>say(null,["Bring it home."])],[.4,null,(dt,k)=>iris(1-k)],[.8,()=>{iris(0);for(const[p,x,z,y,o,w,hx,hz]of was){eyeGlow(p,0);Object.assign(p,{x,z,y,off:o,way:w,hx,hz,idle:1});}EYE.all=0;if(EYE.ag)AG.off=false;eyeDark();eyeZoom(-zm);toCam(me);}],
  [.5,null,(dt,k)=>iris(k)],[.4,()=>iris(1)],[.1,()=>say(me,["...","I never told anyone I had it."])]],()=>{eyeSet(3);EYE.t=60;});}

/* THE OLD STONES */
const altarAt=()=>[SPOT.ring[0]*16+8,SPOT.ring[1]*16+8],menEyes=()=>{const[a,b]=SPOT.ring,L=[];for(let k=0;k<7;k++){const t=(k+.5)/7*6.28318-Math.PI/2,v=k%3,y=menEyeY(v);L.push([Math.round(a+Math.cos(t)*5)*16+Math.round(menLean(v,y))-16+.5,16+y+.5,Math.round(b+Math.sin(t)*4.6)*16+4.6]);}return L;};
function putBack(){const[x,z]=altarAt();EYE.lit=0;EYE.lid=0;EYE.op=0;EYE.look=1;let zm=0;scene_([[.4,()=>{lookAt(me,{x,z});}],[1.2,()=>{EYE.put=0;},(dt,k)=>{EYE.put=k;}],[.5,()=>{snd('place_stone',{vol:.8});}],[.1,()=>say(me,["It fits."])],[1.5,null],[.1,()=>say(me,["Well. That's that."])],[1.1,()=>{drone(1.2);cam.sh=.4;}],[.7,()=>jump()],
  [.45,null,(dt,k)=>iris(1-k)],[.7,()=>{iris(0);/* (made while it is black: on a telephone that takes a moment) */PR3.get('ancient');PR3.get('anhand');eyeDark(.99);const s=freeBy(x+28,z+52);zm=eyeZoom(1);me.x=s[0];me.z=s[1];me.hx=yaw.s;me.hz=-yaw.c;eyeCam(x,z-20);EYE.cam.k=1;}],[.5,null,(dt,k)=>iris(k)],
  [2.9,()=>iris(1),(dt,k)=>{const n=Math.min(7,(k*7.6)|0);if(n>EYE.lit){EYE.lit=n;hush_(130*[1,1.125,1.2,1.5,1.6,1.8,2][n-1],130*[1,1.125,1.2,1.5,1.6,1.8,2][n-1],1.5,.035,'triangle');cam.sh=.3;}}],
  [3.4,()=>{EYE.rise=0;drone(1.5);snd('crash',{vol:.35,rate:.5});},(dt,k)=>{EYE.rise=k;cam.sh=.55*(1-k)+.1;if(Math.random()<dt*30&&!blk()){const a=Math.random()*6.283;parts.push({x:x+Math.cos(a)*38,y:17,z:z-42+Math.sin(a)*14,vx:Math.cos(a)*14,vy:26+Math.random()*26,vz:8,g:60,l:.9,f:.4,c:[120,112,104],s:2,bias:14});}}],
  /* there is a hole where its eye should be, and the stone goes home */
  [.9,()=>{cam.sh=0;}],[.6,null,lidTo(0,1)],[1.9,()=>{hush_(196,392,1.9,.04,'triangle');},(dt,k)=>{EYE.fly=k;}],[.7,()=>{EYE.fly=null;EYE.put=null;EYE.in_=1;snd('place_stone',{vol:.6,rate:.7});}],[1.4,()=>{EYE.awake=.7;drone(1.2);}],[.6,()=>{EYE.look=0;}],[.6,()=>{EYE.look=2;}],[.7,()=>{EYE.look=1;EYE.awake=1;sting();}],
  [.1,()=>low(["GOOD MORNING."])],[.6,null],[.1,()=>say(me,["...","Morning."])],[.3,null],[.1,()=>low(["I HAVE SEEN THE BOTTOM OF A LAKE.","THEN A BEACH.","THEN YOUR POCKET."])],[.1,()=>say(me,["Sorry about the crumbs."])],[.9,()=>{EYE.awake=.4;}],[.1,()=>low(["A BOY THREW ME AWAY.","HE WILL BE OLD NOW."])],[.7,()=>{EYE.awake=1;cam.sh=.5;}],[.1,()=>low(["TELL HIM I SAID GOOD MORNING."])],
  [2.2,()=>{EYE.awake=.34;drone(1.4);},(dt,k)=>{EYE.rise=1-k*.9;cam.sh=.35;}],[.45,null,(dt,k)=>iris(1-k)],[.8,()=>{iris(0);EYE.rise=null;EYE.in_=0;EYE.awake=0;EYE.cam=null;eyeDark();eyeZoom(-zm);}],[.5,null,(dt,k)=>iris(k)],[.2,()=>iris(1)],[.1,()=>say(me,["...","I should have left it on the beach."])]],()=>{EYE.put=null;EYE.lit=0;eyeSet(4);EYE.t=90;});}
/* its voice: the same letters, a long way down (sound.js, talkTick) */
const low=L=>{say(null,L);TALK.low=1;};

/* THE MESSAGE. He was nine. He is seventy now, and he has been waiting for this */
function goodMorning(){TALK=null;sayDraw();const p=FOLK.find(q=>q.name==='grandpa');if(!p||p.off||CUT)return;p.way=[];EYE.who=p;EYE.wt_=99;lookAt(p,me);lookAt(me,p);const old=(a)=>say(p,a);let zm=0,w=null;scene_([[.3,()=>{zm=eyeZoom(1);}],[.1,()=>say(me,["Somebody asked me to tell you good morning."])],[.1,()=>old(["That's nice. Who?"])],[1.3,null],[.1,()=>old(["How tall?"])],[.1,()=>say(me,["Tall."])],[1.4,()=>{p.hx=0;p.hz=-1;p.hx=yaw.s;p.hz=-yaw.c;}],[.1,()=>old(["I was nine.","It wouldn't stop looking at me.","So I took its eye out and threw it as far as I could."])],[.8,()=>{lookAt(p,me);}],[.1,()=>old(["Sixty years, and it says good morning."])],
  [1.1,()=>{const k=watchSpot();if(k){eyeDark(.955);w=EYE.w={x:k[0],z:k[1],t:0,f:1,stay:1};lookAt(p,w);lookAt(me,w);eyeCam(w.x,w.z);drone();}else eyeDark(.955);}],[1.7,null],[.8,()=>{if(w){w.stay=0;w.go=1;}eyeBack();hush_(70,48,1.4,.05,'triangle');}],[.6,()=>{eyeDark();lookAt(p,me);}],[.1,()=>old(["Go home. Lock your door.","It never did use doors. But I'd feel better."])],[.1,()=>eyeZoom(-zm)]],()=>{EYE.who=null;p.idle=2;eyeSet(5);EYE.t=90;});}
const freeBy=(x,z)=>{for(let r=0;r<60;r+=6)for(let k=0;k<8;k++){const a=k*.785,X=x+Math.cos(a)*r,Z=z+Math.sin(a)*r;if(standOk(X,Z)&&Z>altarAt()[1]+30)return[X,Z];}return[me.x,me.z];};
ACTS.unshift(()=>{const s=eyeAt(),[x,z]=altarAt();if(!near2(x,z,44))return null;return s===3?{ic:'hand',go:putBack}:{ic:'eye',go(){lookAt(me,{x,z});sayMe(s>3?["Empty.","The ground's warm, though."]:s?["Somebody took something out of here.","They were in a hurry."]:["Old. Really old.","Nothing grows here. Not even weeds."]);}};});

/* ---------- every picture (parkfun.js) ---------- */
window.eyeStep=(dt,B,L)=>{const s=eyeAt(),c=EYE.cam;if(c){c.k=clamp(c.k+(c.on?dt*1.5:-dt*1.9),0,1);if(!c.on&&c.k<=0)EYE.cam=null;if(!CUT)c.on=0;}
  /* a scene that never came to its end leaves nothing behind */
  if(!CUT&&(EYE.t0!=null||EYE.all||EYE.rise!=null)){eyeDark();EYE.all=EYE.tk=0;EYE.rise=EYE.fly=null;EYE.in_=EYE.lid=0;EYE.up=EYE.put=null;for(const p of FOLK)eyeGlow(p,0);}
  const now=FUN.t,pulse=.5+.5*Math.sin(now*2.1);
  const rl=()=>'relic'+Math.round(clamp(EYE.lid||0,0,1)*2),fc=-Math.atan2(tilt.a,tilt.b),fy_=Math.atan2(-yaw.s,yaw.c);if(s===0&&EYE.up==null&&!EYE.tk){const[x,z]=relicAt();if(seen(x,z,30)){B.push({m:'relic0',key:'r',x,y:20,z,a:.35,rol:.3,pit:-.55});L.push([x,26,z+10,28+pulse*12,1]);if(Math.random()<dt*3.5&&!blk())parts.push({x:x+(Math.random()-.5)*14,y:22+Math.random()*8,z:z+5,vx:0,vy:7,vz:0,g:0,l:1.3,f:.9,c:[125,240,216],s:1,em:1,bias:14});}}
  if(EYE.up!=null){const k=EYE.up,e=k*k*(3-2*k);B.push({m:rl(),key:'r',x:me.x,y:me.y+12+e*43+Math.sin(now*3)*1.2,z:me.z+4,a:fy_+(1-e)*5,pit:fc*.8});if(EYE.lid>.3)L.push([me.x,me.y+50,me.z+12,70,1]);}
  if(EYE.bang>0){EYE.bang-=dt;const k=1.1-EYE.bang;const o=EYE.up!=null?17:0;if(EYE.bang>.25)B.push({m:'bang',x:me.x+yaw.c*o,y:me.y+31+Math.max(0,Math.sin(Math.min(1,k/.2)*Math.PI*.8))*5,z:me.z+yaw.s*o,a:fy_,pit:fc,ns:1});}
  if(EYE.hop>0){EYE.hop-=dt;me.y=groundAt(me.x,me.z,18)+Math.max(0,Math.sin(EYE.hop/.3*Math.PI))*5;if(EYE.hop<=0)me.y=groundAt(me.x,me.z,18);}
  if(EYE.oh>0&&(EYE.oh-=dt)<=0&&!TALK&&!CUT&&EYE.who)sayMe(["Do I have something on my face?"]);
  if(s>0)stareStep(dt);watchStep(dt,B);
  const[x,z]=altarAt();if(seen(x,z,170)){const lit=EYE.lit||(s===3?(nightNow()?7:pulse>.2?7:0):s>3&&nightNow()?7:0);menEyes().forEach((q,k)=>{if(k<lit)B.push({m:'meneye',key:'e'+k,x:q[0],y:q[1],z:q[2],a:0,ns:1});});if(lit&&DKD<.9)L.push([x,34,z,60+lit*8,1]);
    if(s===3&&!CUT&&near2(x,z,220)&&(EYE.hm=(EYE.hm||0)-dt)<0){EYE.hm=3.2;const v=1-Math.hypot(me.x-x,me.z-z)/220;hush_(110,110,2.8,.03*v,'triangle');hush_(165,165,2.6,.015*v,'sine',.2);}
    if(EYE.put!=null){const k=EYE.put,Y=25+Math.sin(k*Math.PI)*22;let X=x+(me.x-x)*(1-k)*(EYE.lit?0:1),Y_=Y,Z=z+2+(me.z-z)*(1-k)*(EYE.lit?0:1),t=-1.1*k;if(EYE.fly!=null){const f=EYE.fly,e=f*f*(3-2*f);X=x;Y_=25+(94-25)*e+Math.sin(f*Math.PI)*10;Z=z+2+(-52+16)*e;t=-1.1*(1-e);}B.push({m:rl(),key:'r',x:X,y:Y_,z:Z,a:(EYE.fly||0)*6.283,pit:t});L.push([X,Y_+8,Z+20,EYE.lid>.3?90:40,1]);}
    if(EYE.rise!=null){const k=EYE.rise,e=k*k*(3-2*k),y=-122+e*138+Math.sin(now*.9)*2.5*e,X=x,Z=z-52;B.push({m:'ancient',x:X,y,z:Z,a:0});
      /* its lids are heavy. Now and then it blinks */
      if(EYE.in_){let to=EYE.awake||0;if(to>.6&&now%5.1<.17)to=0;EYE.op=(EYE.op||0)+(to-(EYE.op||0))*Math.min(1,dt*(to?6:22));B.push({m:'aneye'+Math.round(clamp(EYE.op,0,1)*3)+(EYE.look??1),key:'e',x:X,y:y+78,z:Z+16.5,a:0});}
      for(const u of[-1,1])B.push({m:'anhand',key:'h'+u,x:X+u*(66+Math.sin(now*.8+u)*3),y:y+34+Math.sin(now*1.1+u*2)*5,z:Z+20,a:u*-.25,rol:u*.12});L.push([X,y+80,Z+44,(EYE.in_?56+40*(EYE.op||0):44)*e+10,1]);L.push([X,y+30,Z+50,60*e+4,0]);}}};
Object.defineProperties(window.TEST,Object.getOwnPropertyDescriptors({EYE,me,camSnap,hushAg(){if(AG)AG.met=1;if(TALK&&!CUT){TALK=null;sayDraw();}},bring(n,x,z){const p=FOLK.find(q=>q.name===n);if(p){p.x=x*16+8;p.z=z*16+8;p.y=16;p.off=false;p.out=p.hm=0;p.way=[];}return p;},eyeAt,eyeSet,eyeN,eyeFree,get CUT(){return CUT;},takeRelic,speakScene,allScene,putBack,goodMorning,watchScene,watchSpot,pickOne}));
