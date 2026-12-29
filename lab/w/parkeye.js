/* MAFIA 2 PARKVILLE: THE STONE ON THE BEACH (29 Dec 2026).
   Chris: "There's also a random stone block on the beach ... let's actually change that to be some ancient relic that the players can find or pick up, and which will basically start making things a bit weird in
   Parkville for them ... over time, there's people that are staring at them ... There's an ancient being that has eyes on the player over time. Sometimes it will activate cutscenes of the person staring, the player
   confused or scared. And then eventually it will lead to a whole ancient being storyline that they can follow."
   Only you see any of it: it is your stone. How far it has gone (eyeAt) is on the server (pkEye in functions/park.js), one step at a time:
     0  it lies on the beach          1  you picked it up: now and then somebody stops and stares      2  one of them spoke: at night something stands far off and watches
     3  you saw all of them at once: the old stones in the woods hum      4  you put it back, and met it. To be continued: the next part is his to tell
   The words are mine */
const EYE={s:0,n:0,t:22,who:null,all:0,cam:null,bang:0,w:null,wt:30,dark:0,st:null};
{try{EYE.n=+localStorage.getItem('m2_pk_eyen')||0;if(!INGAME)EYE.s=+QS.get('eye')||0;}catch(e){}}
function eyeAt(){return Math.max(EYE.s,INGAME?INGAME.wallet().eye|0:0);}
function eyeSet(s){EYE.s=s;eyeN(0);if(INGAME)INGAME.buy('pkEye',{s}).catch(()=>{if(EYE.s===s)EYE.s=s-1;});}
function eyeN(n){EYE.n=n;try{localStorage.setItem('m2_pk_eyen',n);}catch(e){}}
const eyeFree=()=>!CUT&&!TALK&&!DRV&&!me.off&&!ROOM&&!TRIP&&!SIT&&!ROD&&!RISE&&!TUN_&&mode==='play';

/* ---------- shapes ---------- */
PR3.def('relic',20,22,8,(put,C)=>{const S=[C(0x6f7b84),C(0x5b6670),C(0x8d9aa0),C(0x3c4450)],G=[C(0x59d6c0,7),C(0xd6fff2,7)],k=C(0x0c0914),M_=C(0x5f8a4e);for(let y=0;y<22;y++)for(let x=0;x<20;x++){const a=(x-9.5)/9.6,b=(y-10.5)/10.6,q=Math.abs(a)**2.5+Math.abs(b)**2.5;if(q>1||y>17&&x>14||y<4&&x<4)continue;
    /* a slab: a worn rim, a sunk face, and an eye cut into it */
    for(let z=0;z<8;z++){const e=q>.8?1:0;if((z<1||z>6)&&q>.9)continue;const face=z===7||z===6&&e;if(z===7&&e)continue;const u=(x-9.5)/7,v=(y-10.5)/(4.6*Math.max(.05,1-u*u)),d=Math.hypot(x-9.5,y-10.5);let c=hs(x>>2,y>>2,z>>2)<.25?S[1]:S[0];if(q>.72)c=b>.2||a<-.6?S[2]:S[1];if(b>.7&&hs(x>>1,z>>1,5)>.5)c=M_;
      if(face&&q<.72){if(Math.abs(u)<1&&Math.abs(v)<1.35)c=Math.abs(v)>.86?S[3]:d<1.6?k:d<3.4?G[1]:G[0];else if((y===4||y===17)&&x>5&&x<14&&x%2)c=S[3];}put(x,y,z,c);}}});
PR3.def('bang',8,20,4,(put,C,K)=>{const Y=C(0xffd25e,7),k=C(0x2a1a10);K.box(1,0,0,6,5,2,k);K.box(2,1,0,5,4,3,Y);K.box(1,6,0,6,19,2,k);K.box(2,7,0,5,18,3,Y);});
/* what stands there at night: as tall as a lamp, no face, one eye */
PR3.def('watcher',22,66,16,(put,C,K)=>{const B=[C(0x15121f),C(0x1e1a2c),C(0x0d0b14),C(0x2a2540)],E=[C(0x7df0d8,7),C(0xe8fff8,7)],k=C(0x05040a);for(let y=0;y<66;y++){const h=y/66,sw=Math.sin(y*.13)*.8,w=y<8?5.5+(8-y)*.35:y<40?5.4-Math.abs(y-22)*.03:y<48?6.6-(y-40)*.32:4.1-Math.max(0,y-60)*.45,d=y<48?4.4:3.8;for(let z=0;z<16;z++)for(let x=0;x<22;x++){const a=(x-10.5-sw)/w,b=(z-7.5)/d;if(a*a+b*b>1)continue;if(y<5&&hs(x>>1,y,z>>1)<.35)continue;put(x,y,z,hs(x>>1,y>>2,z>>1)<.2?B[2]:hs(x,y>>1,z)>.93?B[3]:hs(x>>1,y>>1,z>>1)>.6?B[1]:B[0]);}}
  for(const s of[-1,1])K.line([10.5+s*6,42,7],[10.5+s*7.4,13,8],1.1,B[0]);for(let x=-3;x<4;x++)for(let y=-2;y<3;y++)if(Math.abs(x)/3.4+Math.abs(y)/2.2<=1.05)put(10.5+Math.sin(54*.13)*.8+x,55+y,12,Math.abs(x)<1&&Math.abs(y)<2?k:Math.abs(x)<2?E[1]:E[0]);});
/* THE ANCIENT ONE: stones that float together, moss, and the same scratched rings as on the altar. Its eye is a thing of its own (it turns to you), and so are its hands */
PR3.def('ancient',92,104,48,(put,C)=>{const S=[C(0x59616c),C(0x474d59),C(0x6f7982),C(0x363a48)],M_=[C(0x4d7a46),C(0x6b9a4c)],G=C(0x59d6c0,7),k=C(0x0c0914);const L=[[46,14,24,21,15,17,1],[46,40,24,31,16,20,2],[46,76,24,25,24,19,3],[20,50,24,10,11,12,4],[72,50,24,10,11,12,5],[27,99,23,7,5,8,6],[65,97,23,8,6,8,7]];
  for(const[cx,cy,cz,rx,ry,rz,n]of L)for(let y=Math.floor(cy-ry);y<=cy+ry;y++)for(let z=Math.floor(cz-rz);z<=cz+rz;z++)for(let x=Math.floor(cx-rx);x<=cx+rx;x++){const a=(x-cx)/rx,b=(y-cy)/ry,e=(z-cz)/rz,q=Math.abs(a)**3.4+Math.abs(b)**3.4+Math.abs(e)**3.4+hs(x>>3,y>>3,(z>>3)+n)*.3;if(q>1.05)continue;if(q<.42&&n<4)continue;
      const crack=hs(x>>3,y>>3,(z>>3)+n)-hs((x+1)>>3,y>>3,(z>>3)+n)>.35||hs(x>>3,y>>3,(z>>3)+n)-hs(x>>3,(y+1)>>3,(z>>3)+n)>.4;let c=crack?S[3]:hs(x>>1,y>>1,(z>>1)+n)<.24?S[1]:hs(x,y,z)>.9?S[2]:S[0];if(b>.5&&hs(x>>2,z>>2,n)>.34)c=M_[hs(x,z,n)>.6?1:0];
      if(e>.3){if(n===3){const u=(x-46)/19,v=(y-77)/(14*Math.max(.05,1-u*u));if(Math.abs(u)<1&&Math.abs(v)<1.22)c=Math.abs(v)>1?S[3]:k;}
        if(n===2){const r=Math.hypot(x-46,(y-40)*1.1);if(Math.abs(r-10)<.9||r>10.5&&r<15&&Math.abs((Math.atan2(y-40,x-46)*8/Math.PI+16)%2-1)<.17)c=G;}}put(x,y,z,c);}});
PR3.def('aneye',24,24,8,(put,C)=>{const E=[C(0x2fa894,7),C(0x7df0d8,7),C(0xe8fff8,7)],k=C(0x05040a);for(let y=0;y<24;y++)for(let x=0;x<24;x++){const r=Math.hypot(x-11.5,y-11.5);if(r<11.6)for(let z=0;z<8-r*.35;z++)put(x,y,z,Math.abs(x-11.5)<2.1&&Math.abs(y-11.5)<8?k:r>10.4?E[0]:r>6.4?(hs(Math.atan2(y-11.5,x-11.5)*5|0,r>>1,3)>.5?E[0]:E[1]):E[2]);}},{pv:'mid'});
PR3.def('anhand',28,26,20,(put,C)=>{const S=[C(0x59616c),C(0x474d59),C(0x6f7982),C(0x363a48)],G=C(0x59d6c0,7);for(const[cx,cy,cz,rx,ry,rz]of[[14,16,10,11,8,8],[5,6,11,2.8,6,3.2],[11,5,12,2.8,6,3.2],[17,5,12,2.8,6,3.2],[23,7,11,2.6,6,3.2]])for(let y=0;y<26;y++)for(let z=0;z<20;z++)for(let x=0;x<28;x++){const q=Math.abs((x-cx)/rx)**3+Math.abs((y-cy)/ry)**3+Math.abs((z-cz)/rz)**3+hs(x>>2,y>>2,z>>2)*.25;if(q>1.05)continue;put(x,y,z,z>14&&Math.abs(Math.hypot(x-14,y-16)-4)<.8?G:hs(x>>1,y>>1,z>>1)<.26?S[1]:hs(x,y,z)>.9?S[2]:S[0]);}},{pv:'mid'});
PR3.def('meneye',14,10,2,(put,C)=>{const G=[C(0x59d6c0,7),C(0xd6fff2,7)];for(let y=0;y<10;y++)for(let x=0;x<14;x++){const e=Math.hypot((x-6.5)/1.7,y-4.5);if(Math.abs(e-3)<.62||e<.9)put(x,y,0,e<1?G[1]:G[0]);}},{pv:'mid'});

/* ---------- eyes that shine ---------- where they are on everybody's face: left from, right from, top. 253 in a sprite is a pixel that is never dark (play.js, drawBody) */
const EYES={gardener:[10,16,14],jogger:[9,15,13],dad:[8,14,12],grandpa:[9,15,12],worker:[10,16,13],student:[9,15,13],nora:[10,16,13],omar:[8,14,12],kim:[9,15,13],ava:[9,15,13]};
function eyeGlow(p,on){if(!p.spr)return;if(on&&!p.spr0){const f=p.spr.front,d=new Uint8ClampedArray(f.d),[a,b,y0]=EYES[p.name]||[9,15,13];for(const x0 of[a,b])for(let y=y0;y<y0+3;y++)for(let x=x0;x<x0+2;x++){const q=(y*f.w+x)<<2;d.set(y===y0?[232,255,248,253]:[125,240,216,253],q);}p.spr0=p.spr;p.spr={...p.spr,front:{w:f.w,h:f.h,d}};p.k='';}else if(!on&&p.spr0){p.spr=p.spr0;p.spr0=null;p.k='';}}
const toCam=p=>{p.hx=-yaw.s;p.hz=yaw.c;};
/* the neighbours do nothing else while they stare (folk.js) */
function eyeHold(p){if(EYE.all){return true;}const w=EYE.who;if(w!==p)return false;p.walk=0;if(CUT)return true;lookAt(p,me);return true;}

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

/* PICKING IT UP */
const relicAt=()=>[SPOT.relic[0]*16+8,SPOT.relic[1]*16+8];
function takeRelic(){const[x,z]=relicAt();let zm=0;lookAt(me,{x,z});scene_([[.35,()=>{zm=eyeZoom(1);}],[.1,()=>say(me,["What's this?"])],[1.5,()=>{EYE.up=0;EYE.tk=1;snd('pick');drone();},(dt,k)=>{EYE.up=k;}],[.2,()=>say(me,["It's warm.","...","Is it humming?"])],
  [1.7,()=>{EYE.open=1;sting();cam.sh=.6;for(const p of FOLK)if(!p.off&&seen(p.x,p.z,0)){p.way=[];lookAt(p,me);}EYE.all=1;eyeDark(.965);jump();}],[.5,()=>{EYE.all=0;eyeDark();EYE.up=null;EYE.open=0;}],[.1,()=>say(me,["...","Did everything just go dark?","I should put this in my pocket."])],[.1,()=>{eyeZoom(-zm);}]],()=>{eyeSet(1);EYE.tk=0;EYE.t=26;if(INGAME)try{localStorage.setItem('m2_q_pick','eye');}catch(e){}/* (next.js: this one is on the Quest button now) */});}
ACTS.unshift(()=>eyeAt()===0&&near2(...relicAt(),25)?{ic:'eye',go:takeRelic}:null);

/* SOMEBODY STARES. Walk up to them and they do not know why */
const HUH=[["Hm? Sorry. Miles away."],["Was I staring? How odd."],["What? I was just going home. I think."],["...","Oh! Hello. Didn't see you there."]];
function eyeLine(p){if(EYE.who===p){EYE.who=null;eyeGlow(p,0);return HUH[Math.random()*HUH.length|0];}const s=eyeAt();if(p.name!=='grandpa'||s<1||p.said%2)return null;return s===3?["Those stones in the woods, up past the caravans.","They hum when something's missing."]:s===4?["You put it back, didn't you.","I slept like a baby. First time in sixty years."]:["You found something on the beach, didn't you.","My grandad threw it in the lake once.","It always comes back."];}
function pickOne(d0,d1){let b=null,bd=1e9;for(const p of FOLK){if(p.off||p.fly||p.inn||p.sore>0||!p.spr||!EYES[p.name])continue;const d=Math.hypot(p.x-me.x,p.z-me.z);if(d<d0||d>d1||!seen(p.x,p.z,-14)||d>bd)continue;bd=d;b=p;}return b;}
function stareStep(dt){const p=EYE.who;if(p){EYE.wt_-=dt;const d=Math.hypot(p.x-me.x,p.z-me.z);if(EYE.wt_<=0||d>250||p.off||p.fly){eyeGlow(p,0);EYE.who=null;p.way=[];p.idle=1;}return;}
  if((EYE.t-=dt)>0||!eyeFree())return;const s=eyeAt(),q=pickOne(38,185);if(!q){EYE.t=2;return;}EYE.t=s===4?120+Math.random()*120:38+Math.random()*34;
  if(s===1&&EYE.n>=3){speakScene(q);return;}if(s===2&&EYE.n>=4){allScene();return;}
  EYE.who=q;EYE.wt_=5+Math.random()*2.5;q.way=[];q.pour=0;lookAt(q,me);if(s<4)eyeN(EYE.n+1);if(s>1&&s<4&&EYE.n%2)eyeGlow(q,1);hush_(110,104,2.2,.03,'triangle');if(EYE.n===1&&s===1)EYE.oh=2.6;}

/* THE FIRST ONE WHO SPEAKS */
function speakScene(p){let zm=0;EYE.who=p;EYE.wt_=99;p.way=[];p.pour=0;scene_([[.9,()=>{eyeCam(p.x,p.z);toCam(p);drone();}],[.7,()=>{zm=eyeZoom(1);eyeDark(.965);}],[1.2,()=>{eyeGlow(p,1);sting();}],[.2,()=>say(p,["It sees you."])],[.7,()=>{eyeBack();lookAt(me,p);},],[.9,()=>{jump();me.fr=null;}],[.1,()=>say(me,["What did you just say?"])],
  [.7,()=>{eyeDark();eyeGlow(p,0);eyeZoom(-zm);lookAt(p,me);}],[.1,()=>say(p,["Hm? I said lovely weather.","Are you alright? You've gone white."])]],()=>{EYE.who=null;p.idle=2;eyeSet(2);EYE.t=50;EYE.wt=8;});}

/* AT NIGHT something stands a little way off. Go nearer and it is not there */
function watchSpot(){const M_=walkMap();for(let k=0;k<24;k++){const a=-Math.PI/2+(Math.random()-.5)*2.2,r=125+Math.random()*55,u=Math.cos(a)*r,v=Math.sin(a)*r,x=me.x+yaw.c*u-yaw.s*v,z=me.z+yaw.s*u+yaw.c*v,c=(x>>4)+GX*(z>>4);let hid=0;for(let j=0;j<4&&!hid;j++)for(let i=-1;i<2;i++)if(W[c+i+GX*j+GX*GZ]&&(j||i===0))hid=1;if(!hid&&M_[c]&&M_[c]!==6&&seen(x,z,-22)&&!LIGHTS.some(l=>Math.hypot(l[0]-x,l[2]-z)<30))return[cx_(x>>4),cx_(z>>4)];}return null;}
function watchStep(dt,B){const w=EYE.w;if(w){w.t+=dt;const d=Math.hypot(w.x-me.x,w.z-me.z);if(!w.go&&(d<84||w.t>9||DRV||!nightNow()&&!CUT)&&!w.stay){w.go=1;hush_(70,48,1.4,.05,'triangle');}w.f=clamp((w.f??1)+(w.go?dt*2.4:-dt*1.1),0,1);if(w.go&&w.f>=1){EYE.w=null;EYE.wt=55+Math.random()*50;return;}
    B.push({m:'watcher',x:w.x,y:16+Math.sin(w.t*1.1)*1.5,z:w.z,a:Math.atan2(me.x-w.x,me.z-w.z),fade:w.f});return;}
  if(eyeAt()!==2||!nightNow()||!eyeFree()||(EYE.wt-=dt)>0)return;const q=watchSpot();if(!q){EYE.wt=3;return;}EYE.w={x:q[0],z:q[1],t:0,f:1};if(!EYE.saw){EYE.saw=1;watchScene();}else{hush_(98,92,2.4,.035,'triangle');eyeN(EYE.n+1);}}
function watchScene(){const w=EYE.w;w.stay=1;w.f=1;if(!nightNow())eyeDark(.96);scene_([[1.1,()=>{lookAt(me,w);eyeCam(w.x,w.z);drone();}],[1.7,()=>sting()],[.8,()=>eyeBack()],[.5,()=>jump()],[.1,()=>say(me,["Who's that?"])],[.8,()=>{w.stay=0;w.go=1;hush_(70,48,1.4,.05,'triangle');}],[.1,()=>say(me,["...","There was somebody there.","There WAS."])]],()=>{eyeDark();eyeN(EYE.n+2);});}

/* ALL OF THEM. You blink, and they are standing round you */
function allScene(){const was=[];let zm=0;const M_=walkMap();EYE.who=null;scene_([[.55,()=>drone(1.3),(dt,k)=>iris(1-k)],[.75,()=>{iris(0);eyeDark(.985);let k=0;const L=FOLK.filter(p=>p.spr&&!p.fly&&EYES[p.name]);EYE.ag=!AG.off;AG.off=true;for(const p of L){was.push([p,p.x,p.z,p.y,p.off,p.way,p.hx,p.hz]);p.off=true;}for(let i=0;i<15&&k<L.length;i++){const a=-Math.PI/2+(i%2?1:-1)*Math.ceil(i/2)*.42,r=52+(i%3)*9,u=Math.cos(a)*r,v=Math.sin(a)*r,x=me.x+yaw.c*u-yaw.s*v,z=me.z+yaw.s*u+yaw.c*v;if(!M_[(x>>4)+GX*(z>>4)])continue;const p=L[k++];p.x=x;p.z=z;p.y=groundAt(x,z,18);p.off=false;p.walk=0;p.way=[];if(v<-8)toCam(p);else lookAt(p,me);eyeGlow(p,1);}EYE.all=1;me.hx=yaw.s;me.hz=-yaw.c;}],
  [.5,()=>{sting();},(dt,k)=>iris(k)],[1.3,()=>{iris(1);zm=eyeZoom(1);}],[.1,()=>say(null,["BRING IT BACK."])],[1.1,()=>{jump();cam.sh=1;sting();}],[.1,()=>say(null,["BRING IT BACK TO THE STONES."])],[.4,null,(dt,k)=>iris(1-k)],[.8,()=>{iris(0);for(const[p,x,z,y,o,w,hx,hz]of was){eyeGlow(p,0);Object.assign(p,{x,z,y,off:o,way:w,hx,hz,idle:1});}EYE.all=0;if(EYE.ag)AG.off=false;eyeDark();eyeZoom(-zm);toCam(me);}],
  [.5,null,(dt,k)=>iris(k)],[.4,()=>iris(1)],[.1,()=>say(me,["...","They were all here. All of them.","What stones?"])]],()=>{eyeSet(3);EYE.t=60;});}

/* THE OLD STONES */
const altarAt=()=>[SPOT.ring[0]*16+8,SPOT.ring[1]*16+8],menEyes=()=>{const[a,b]=SPOT.ring,L=[];for(let k=0;k<7;k++){const t=(k+.5)/7*6.28318-Math.PI/2,v=k%3;L.push([Math.round(a+Math.cos(t)*5)*16+(v-1)*2.1,16+[52,44,57][v]*.62,Math.round(b+Math.sin(t)*4.6)*16+5.6]);}return L;};
function putBack(){const[x,z]=altarAt();EYE.lit=0;let shook=0;scene_([[.5,()=>{lookAt(me,{x,z});}],[1.2,()=>{EYE.put=0;snd('place_stone',{vol:.8});},(dt,k)=>{EYE.put=k;}],[.9,()=>drone(1.2)],[.45,null,(dt,k)=>iris(1-k)],[.8,()=>{iris(0);eyeDark(.995);const s=freeBy(x,z+58);me.x=s[0];me.z=s[1];me.hx=yaw.s;me.hz=-yaw.c;eyeCam(x,z-20);EYE.cam.k=1;}],[.5,null,(dt,k)=>iris(k)],
  [2.9,()=>iris(1),(dt,k)=>{const n=Math.min(7,(k*7.6)|0);if(n>EYE.lit){EYE.lit=n;hush_(130*[1,1.125,1.2,1.5,1.6,1.8,2][n-1],130*[1,1.125,1.2,1.5,1.6,1.8,2][n-1],1.5,.035,'triangle');cam.sh=.35;}}],
  [3.2,()=>{EYE.rise=0;drone(1.5);snd('crash',{vol:.35,rate:.5});},(dt,k)=>{EYE.rise=k;cam.sh=.55*(1-k)+.1;if(Math.random()<dt*30&&!blk()){const a=Math.random()*6.283;parts.push({x:x+Math.cos(a)*34,y:17,z:z-40+Math.sin(a)*14,vx:Math.cos(a)*14,vy:26+Math.random()*26,vz:8,g:60,l:.9,f:.4,c:[120,112,104],s:2,bias:14});}}],
  [1,()=>{EYE.awake=1;sting();}],[.1,()=>say(null,["SMALL ONE.","YOU CARRIED MY EYE A LONG WAY."])],[.7,()=>{jump();}],[.1,()=>say(me,["I thought it was a rock."])],[.6,null],[.1,()=>say(null,["I HAVE BEEN UNDER THIS PLACE SINCE BEFORE THE LAKE.","NOW I AM AWAKE.","AND I AM NOT THE ONLY ONE."])],[.7,()=>{cam.sh=.8;drone(1.4);}],[.1,()=>say(null,["GO HOME. LOCK YOUR DOOR.","WE WILL SPEAK AGAIN."])],
  [1.8,()=>{EYE.awake=0;},(dt,k)=>{EYE.rise=1-k;cam.sh=.4;}],[.45,null,(dt,k)=>iris(1-k)],[.8,()=>{iris(0);EYE.rise=null;EYE.cam=null;eyeDark();}],[.5,null,(dt,k)=>iris(k)],[.2,()=>iris(1)],[.1,()=>say(me,["...","Lock my door. Right.","Not the only one?"])]],()=>{EYE.put=null;EYE.lit=0;eyeSet(4);EYE.t=90;});}
const freeBy=(x,z)=>{for(let r=0;r<60;r+=6)for(let k=0;k<8;k++){const a=k*.785,X=x+Math.cos(a)*r,Z=z+Math.sin(a)*r;if(standOk(X,Z)&&Z>altarAt()[1]+30)return[X,Z];}return[me.x,me.z];};
ACTS.unshift(()=>{const s=eyeAt(),[x,z]=altarAt();if(!near2(x,z,44))return null;return s===3?{ic:'hand',go:putBack}:{ic:'eye',go(){lookAt(me,{x,z});sayMe(s===4?["It's asleep.","I think it's asleep."]:s?["There's a hollow in the middle.","It's the same shape as the thing in my pocket."]:["Somebody carved this a very long time ago.","There's a hollow in the middle. Something is missing."]);}};});

/* ---------- every picture (parkfun.js) ---------- */
window.eyeStep=(dt,B,L)=>{const s=eyeAt(),c=EYE.cam;if(c){c.k=clamp(c.k+(c.on?dt*1.5:-dt*1.9),0,1);if(!c.on&&c.k<=0)EYE.cam=null;if(!CUT)c.on=0;}
  /* a scene that never came to its end leaves nothing behind */
  if(!CUT&&(EYE.t0!=null||EYE.all||EYE.rise!=null)){eyeDark();EYE.all=EYE.tk=0;EYE.rise=null;EYE.up=EYE.put=null;for(const p of FOLK)eyeGlow(p,0);}
  const now=FUN.t,pulse=.5+.5*Math.sin(now*2.1);
  if(s===0&&EYE.up==null&&!EYE.tk){const[x,z]=relicAt();if(seen(x,z,30)){B.push({m:'relic',x,y:15,z,a:.35,rol:.16,pit:-.18});L.push([x,26,z+10,34+pulse*16]);if(Math.random()<dt*3.5&&!blk())parts.push({x:x+(Math.random()-.5)*14,y:22+Math.random()*8,z:z+5,vx:0,vy:7,vz:0,g:0,l:1.3,f:.9,c:[125,240,216],s:1,em:1,bias:14});}}
  if(EYE.up!=null){const k=EYE.up,e=k*k*(3-2*k);B.push({m:'relic',x:me.x,y:me.y+14+e*26+Math.sin(now*3)*1.2,z:me.z+3,a:Math.atan2(-yaw.s,yaw.c)+(1-e)*5});L.push([me.x,me.y+50,me.z+12,60+pulse*20]);}
  if(EYE.bang>0){EYE.bang-=dt;const k=1.1-EYE.bang;B.push({m:'bang',x:me.x,y:me.y+38+Math.max(0,Math.sin(Math.min(1,k/.18)*Math.PI*.75))*7,z:me.z,a:Math.atan2(-yaw.s,yaw.c),s:Math.min(1,k/.1)});}
  if(EYE.hop>0){EYE.hop-=dt;me.y=groundAt(me.x,me.z,18)+Math.max(0,Math.sin(EYE.hop/.3*Math.PI))*5;if(EYE.hop<=0)me.y=groundAt(me.x,me.z,18);}
  if(EYE.oh>0&&(EYE.oh-=dt)<=0&&!TALK&&!CUT&&EYE.who)sayMe(["Why are they looking at me?"]);
  if(s>0&&s<5)stareStep(dt);watchStep(dt,B);
  const[x,z]=altarAt();if(seen(x,z,170)){const lit=EYE.lit||(s===3?(nightNow()?7:pulse>.2?7:0):s===4&&nightNow()?7:0);menEyes().forEach((q,k)=>{if(k<lit)B.push({m:'meneye',key:'e'+k,x:q[0],y:q[1],z:q[2],a:0,ns:1});});if(lit&&DKD<.9)L.push([x,34,z,60+lit*8]);
    if(s===3&&!CUT&&near2(x,z,220)&&(EYE.hm=(EYE.hm||0)-dt)<0){EYE.hm=3.2;const v=1-Math.hypot(me.x-x,me.z-z)/220;hush_(110,110,2.8,.03*v,'triangle');hush_(165,165,2.6,.015*v,'sine',.2);}
    if(s===4||EYE.put!=null){const k=EYE.put==null?1:EYE.put;B.push({m:'relic',x:x+(me.x-x)*(1-k)*(EYE.lit?0:1),y:26+Math.sin(k*Math.PI)*22,z:z+4+(me.z-z)*(1-k)*(EYE.lit?0:1),a:0,pit:-.5*k});}
    if(EYE.rise!=null){const k=EYE.rise,e=k*k*(3-2*k),y=-104+e*122+Math.sin(now*.9)*2.5*e,X=x,Z=z-52;B.push({m:'ancient',x:X,y,z:Z,a:0});
      const ex=clamp((me.x-X)*.09,-6,6),open_=EYE.awake?1:.35;B.push({m:'aneye',x:X+ex,y:y+76-1.2,z:Z+16.5,a:0,s:.62+.38*open_});for(const u of[-1,1])B.push({m:'anhand',key:'h'+u,x:X+u*(60+Math.sin(now*.8+u)*3),y:y+36+Math.sin(now*1.1+u*2)*5,z:Z+18,a:u*-.25,rol:u*.12});L.push([X,y+76,Z+40,150*e+10]);}}};
Object.defineProperties(window.TEST,Object.getOwnPropertyDescriptors({EYE,me,camSnap,hushAg(){if(AG)AG.met=1;if(TALK&&!CUT){TALK=null;sayDraw();}},bring(n,x,z){const p=FOLK.find(q=>q.name===n);if(p){p.x=x*16+8;p.z=z*16+8;p.y=16;p.off=false;p.out=p.hm=0;p.way=[];}return p;},eyeAt,eyeSet,eyeN,eyeFree,get CUT(){return CUT;},takeRelic,speakScene,allScene,putBack,watchScene,watchSpot,pickOne}));
