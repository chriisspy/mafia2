/* MAFIA 2 island builder test: THE REAL FISHING (22 Dec 2026). His words: "make sure the fishing is the animation and fishing game we have now,
   and you can only fish in the bigger ponds/lakes, not any pond."
   This is the lake's own game (fishing.js) on the water of the block world. The numbers, the sounds, the bar, the "!", the shadows, the splash and the rod
   pictures are its own; only where things are is new: a cast lies on the water, the fish swim inside the real shape of that pond, and banks and walls hide them.
     1. CAST   hold on the water (or the round rod button): the ring runs out and back. Slide to aim. Let go and the float lands on it
     2. WAIT   a shadow swims over, nibbles, then bites: the "!"
     3. HOOK   tap in time
     4. REEL   hold to pull, let go when the bar turns red
   A test world: no server, no coins, no bait, nothing is saved. Everybody has the Twig Rod. The deep sea, the shark, the Glimmer Koi and the bottle stay in the game.
   ROD = FS while you are fishing, else null (life.js, use.js and place-lake.js look at it). */
let ROD=null;
const FS_ROD={id:'twig',ten:1.45,reel:.85,win:.7,luck:0,range:.55};   /* RODS[0] of fishing.js */
/* cell in fish.png = the place in this list */
const FS_L=[
  {name:'Old Boot',rar:'junk',min:28,max:28,str:0,win:1.2,s:1},{name:'Tin Can',rar:'junk',min:12,max:12,str:0,win:1.2,s:0},{name:'Minnow',rar:'common',min:5,max:12,str:.35,win:1,s:0},{name:'Perch',rar:'common',min:15,max:32,str:.5,win:1,s:0},
  {name:'Carp',rar:'common',min:30,max:62,str:.6,win:1,s:1},{name:'Sunfish',rar:'common',min:10,max:24,str:.45,win:1,s:0},{name:'Rainbow Trout',rar:'rare',min:30,max:66,str:.8,win:.85,s:1},{name:'Pike',rar:'rare',min:50,max:112,str:.95,win:.85,s:2},
  {name:'Catfish',rar:'rare',min:60,max:130,str:.9,win:.85,s:2},{name:'Koi',rar:'epic',min:40,max:82,str:1.15,win:.7,s:1},{name:'Baby Ice Whale',rar:'epic',min:90,max:160,str:1.25,win:.7,s:2},{name:'Golden Fish',rar:'legendary',min:20,max:40,str:1.45,win:.55,s:1},
  {name:'The Codfather',rar:'legendary',min:70,max:120,str:1.6,win:.55,s:2},{name:'Bass',rar:'common',min:25,max:55,str:.55,win:1,s:1},{name:'Salmon',rar:'rare',min:50,max:100,str:.85,win:.85,s:2},{name:'Pufferfish',rar:'rare',min:15,max:35,str:.7,win:.85,s:0},
  {name:'Anglerfish',rar:'epic',min:30,max:70,str:1.2,win:.7,s:1},{name:'Sturgeon',rar:'epic',min:100,max:200,str:1.3,win:.7,s:2},{name:'Blobfish',rar:'rare',min:20,max:40,str:.6,win:.85,s:1},{name:'Loan Shark',rar:'legendary',min:120,max:220,str:1.55,win:.55,s:2},
  {name:'Sleeps With The Fishes',rar:'epic',min:30,max:60,str:1,win:.7,s:1},{name:'Clown Fish',rar:'rare',min:10,max:20,str:.75,win:.85,s:0},{name:'Movie Star',rar:'epic',min:15,max:30,str:1.05,win:.7,s:0},{name:'Battered Fish',rar:'common',min:12,max:25,str:.45,win:1,s:0},
  {name:'Electric Eel',rar:'rare',min:60,max:120,str:.9,win:.85,s:2},{name:'Sword Fish',rar:'epic',min:150,max:280,str:1.35,win:.7,s:2},{name:'Bream',rar:'common',min:20,max:45,str:.5,win:1,s:0},{name:'Flathead',rar:'common',min:30,max:80,str:.55,win:1,s:1},
  {name:'Mackerel',rar:'common',min:25,max:55,str:.6,win:1,s:1},{name:'Snapper',rar:'rare',min:30,max:90,str:.85,win:.85,s:1},{name:'Murray Cod',rar:'rare',min:50,max:120,str:.95,win:.85,s:2},{name:'Yellowfin Tuna',rar:'epic',min:80,max:200,str:1.35,win:.7,s:2},
  {name:'Barramundi',rar:'rare',min:55,max:120,str:.9,win:.85,s:2},{name:'Shopping Trolley',rar:'junk',min:95,max:95,str:0,win:1.2,s:2},{name:'Single Thong',rar:'junk',min:27,max:27,str:0,win:1.2,s:0},{name:'Singing Bass',rar:'rare',min:30,max:36,str:.65,win:.85,s:1},
  {name:'Cannon Salmon',rar:'rare',min:50,max:100,str:1,win:.85,s:2},{name:'Hammerhead',rar:'rare',min:90,max:180,str:.95,win:.85,s:2},{name:'Friendly Floatee',rar:'epic',min:7,max:9,str:.9,win:.7,s:0},{name:'Rave Crab',rar:'epic',min:10,max:22,str:1.1,win:.7,s:0},
  {name:'Baby Nessie',rar:'legendary',min:100,max:180,str:1.5,win:.55,s:2},{name:'Megalodon Tooth',rar:'legendary',min:14,max:18,str:1.4,win:.55,s:0},{name:'The Kraken',rar:'legendary',min:200,max:400,str:1.65,win:.55,s:2}];
const FS_ODDS=[{common:82,rare:17,epic:1,legendary:0},{common:64,rare:28,epic:7,legendary:1},{common:50,rare:32,epic:15,legendary:3}],FS_JUNK=[8,5,3];
const FS_TOUGH={rare:1.4,epic:1.55,legendary:1.7},FS_RC={junk:'#9a8f86',common:'#7bc96f',rare:'#6fb5ff',epic:'#c58bff',legendary:'#ffcf4a'};
/* the rod's tip in each of the 9 pictures, from the feet (rods.json, beanie with the Twig Rod) */
const FS_TIP={back:[[14,-38],[9,-39],[9,-39],[-8,-41],[-19,-31],[-21,-27],[-4,-42],[17,-39],[18,-37]],side:[[16,-31],[6,-39],[-5,-42],[-17,-41],[-19,-40],[-16,-42],[-10,-41],[19,-20],[22,-21]]};
const FS={ph:'idle',t:0,held:false,press:false,fw:[0,0],pow:0,pdir:1,tg:null,bob:null,shad:[],rip:[],spl:[],dr:[],cand:null,hook:null,land:null,d:1,ten:0,burst:0,nextB:2,spawnT:0,dip:0,reelT:0,warnT:0,log:{},fr:0,u:[0,-1],near:[0,0],X:0,Z:0,cx:0,cy:0,pid:null};

/* ---------- which water is big enough ----------
   Every piece of water is measured once: how many blocks of open water hang together. The garden ponds, the fountain and the cave pool are 11 blocks or less,
   the real ponds and lakes 49 or more, so 24 lies well between them. A pond somebody digs goes by the same rule. */
const FS_BIG=24,WATER={N:GX*4,H:GZ*4,id:new Uint8Array(GX*GZ*16),sm:new Uint8Array(GX*GZ*16),list:[],edge:0,old:1,n:0};
const wetAt=(x,z)=>{if(!inG(x>>4,0,z>>4))return!TOWN&&!LAND;if(at(x>>4,1,z>>4))return false;return groundAt(x,z,18)<=SEA;};
function fsMeasure(){for(const _ of fsSteps());}
/* (24 Dec 2026, Chris: "when on the seas look like they they stutter. There's like a frame jump") at sea every new island was measured in one go in the very frame it came in, 60 ms on a phone. There it is done a few rows at a time (place-sea.js, bring) */
function*fsSteps(){const{N,H,id}=WATER,w=new Uint8Array(N*H),st=[];WATER.old=0;WATER.n++;WATER.list=[];WATER.edge=0;id.fill(0);WATER.sm.fill(0);
  for(let j=0;j<H;j++){for(let i=0;i<N;i++)w[j*N+i]=wetAt(i*4+2,j*4+2)?1:0;if(j%8===7)yield;}
  for(let p=0;p<N*H;p++){if(p%8192===8191)yield;if(w[p]!==1)continue;const L=[p];let e=0;w[p]=2;st.push(p);while(st.length){const q=st.pop(),x=q%N,z=q/N|0;if(!x||!z||x===N-1||z===H-1)e=1;
      if(x&&w[q-1]===1){w[q-1]=2;st.push(q-1);L.push(q-1);}if(x<N-1&&w[q+1]===1){w[q+1]=2;st.push(q+1);L.push(q+1);}if(z&&w[q-N]===1){w[q-N]=2;st.push(q-N);L.push(q-N);}if(z<H-1&&w[q+N]===1){w[q+N]=2;st.push(q+N);L.push(q+N);}}
    const big=L.length/16>=FS_BIG&&WATER.list.filter(b=>b.id).length<250,k=big?WATER.list.filter(b=>b.id).length+1:0;WATER.list.push({id:k,blocks:L.length/16,at:[(p%N)>>2,p/N>>2]});if(k){for(const q of L)id[q]=k;if(e)WATER.edge=k;}else if(!e&&L.length>7&&!(TOWN&&HERE==='1'&&p%N>168))for(const q of L)for(const r of[0,1,-1,N,-N])if(q+r>=0&&q+r<N*H)WATER.sm[q+r]=1;}
  FS.shad=[];if(ROD)fsOff();}
/* which big water this spot is in: 0 = none. Round the island the sea simply goes on */
function waterId(x,z){const i=x>>2,j=z>>2;if(i<0||j<0||i>=WATER.N||j>=WATER.H)return!TOWN&&!LAND&&x>-200&&z>-200&&x<MX+200&&z<MZ+200?WATER.edge:0;return WATER.id[j*WATER.N+i];}
/* a small pond: you can wade in it. Not the bits of the town's lake the ship cuts off (x over 672), nor anything indoors */
pondAt=(x,z)=>{if(PLC.in||ROOM||HERE==='temple')return 0;if(WATER.wait)return 0;if(WATER.old)fsMeasure();const i=x>>2,j=z>>2;return i<0||j<0||i>=WATER.N||j>=WATER.H?0:WATER.sm[j*WATER.N+i];};
const fsWet=(x,z,b)=>{const i=waterId(x,z);return i>0&&(!b||i===b);};
{const lf=landField;landField=function(){lf();WATER.old=1;FLO.m.clear();};}

/* ---------- little things other places use too: a dot, rings on the water, drops ---------- */
const dot=(x,y,z,c,s,dt)=>parts.push({x,y,z,vx:0,vy:0,vz:0,g:0,l:dt*1.6+.004,f:.0001,c,s,bias:26,em:1});
function ripple(x,z,n,v){for(let k=0;k<n;k++){const a=k/n*6.283+Math.random()*.4;parts.push({x:x+Math.cos(a)*2,y:SEA+1,z:z+Math.sin(a)*2,vx:Math.cos(a)*v,vy:0,vz:Math.sin(a)*v,drag:2.4,g:0,l:.5+Math.random()*.25,f:.4,c:[214,242,255],s:1,bias:12});}}
/* somebody wading (k = who): rings where they step, a drop or two, and a lazy ring now and then when they stand still. Call it every picture they are in the water */
const WADERS=new Map();function wadeFx(k,x,z){const t=performance.now();let w=WADERS.get(k);if(!w||t-w.t>500){if(WADERS.size>40)WADERS.clear();WADERS.set(k,{x,z,t,d:0,i:0});ring_(x,z,16,20);wadeDrops(x,z,4);return;}
  w.d+=Math.hypot(x-w.x,z-w.z);w.i=w.d>1?0:w.i+t-w.t;w.x=x;w.z=z;w.t=t;if(w.d>12){w.d=0;ring_(x,z,14,15);if(Math.random()<.7)wadeDrops(x,z,1+(Math.random()*2|0));}else if(w.i>1500){w.i=0;w.d=0;ring_(x,z,14,9);}}
function ring_(x,z,n,v){const a0=Math.random()*6.283;for(let k=0;k<n;k++){const a=a0+k/n*6.283;parts.push({x:x+Math.cos(a)*6,y:SEA+1,z:z+Math.sin(a)*6,vx:Math.cos(a)*v,vy:0,vz:Math.sin(a)*v,wet:1,drag:1.6,g:0,l:.62,f:.5,c:[206,238,250],s:1,bias:12});}}
function wadeDrops(x,z,n){for(let k=0;k<n;k++){const a=Math.random()*6.283,r=8+Math.random()*12;parts.push({x:x+Math.cos(a)*4,y:SEA+2,z:z+Math.sin(a)*4,vx:Math.cos(a)*r,vy:24+Math.random()*18,vz:Math.sin(a)*r,g:190,l:.3+Math.random()*.1,f:.1,c:[214,242,252],s:1,bias:16});}}
function splashAt(x,z,n){for(let k=0;k<n;k++){const a=Math.random()*6.283,r=6+Math.random()*20;parts.push({x,y:SEA+2,z,vx:Math.cos(a)*r,vy:34+Math.random()*42,vz:Math.sin(a)*r,g:210,l:.45+Math.random()*.2,f:.1,c:Math.random()<.5?[159,215,240]:[236,250,255],s:Math.random()<.4?2:1,bias:16});}ripple(x,z,10,22);}

/* ---------- the game's own sounds, note for note ---------- */
let fsOut=null;const fsLast={};
function fsTone(f,dur,o={}){const c=AC,t=c.currentTime+(o.at||0),os=c.createOscillator(),g=c.createGain();os.type=o.type||'square';os.frequency.setValueAtTime(f,t);
  if(o.to)os.frequency.exponentialRampToValueAtTime(Math.max(20,o.to),t+dur);
  if(o.vib){const l=c.createOscillator(),lg=c.createGain();l.frequency.value=o.vib[0];lg.gain.value=o.vib[1];l.connect(lg);lg.connect(os.frequency);l.start(t);l.stop(t+dur+.02);}
  const v=o.vol??.16;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.006);g.gain.exponentialRampToValueAtTime(.0008,t+dur);
  os.connect(g);g.connect(fsOut);os.start(t);os.stop(t+dur+.02);}
function fsHiss(dur,o={}){const c=AC,t=c.currentTime+(o.at||0),s=c.createBufferSource(),g=c.createGain(),f=c.createBiquadFilter();s.buffer=noiseBuf;f.type=o.bp?'bandpass':o.hp?'highpass':'lowpass';f.frequency.value=o.bp||o.hp||o.lp||1200;
  const v=o.vol??.2;if(o.att){g.gain.setValueAtTime(.0008,t);g.gain.linearRampToValueAtTime(v,t+o.att);}else g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0008,t+dur);s.connect(f);f.connect(g);g.connect(fsOut);s.start(t,Math.random()*.5,dur+.02);}
const fsArp=(notes,step,o={})=>notes.forEach((f,i)=>fsTone(f,o.len||step*1.6,{...o,at:(o.at||0)+i*step}));
function fsSnd(f){if(!AC)return;try{if(!fsOut){fsOut=AC.createGain();fsOut.gain.value=.5;fsOut.connect(ACOUT||AC.destination);}f();}catch(e){}}
function fsSfx(n){const now=performance.now();if(now-(fsLast[n]||0)<25)return;fsLast[n]=now;fsSnd(FSX[n]);}
const FSX={
  cast(){fsHiss(.2,{vol:.11,bp:2400});fsTone(650,.18,{type:'sine',vol:.05,to:1500});},
  plop(){fsTone(520,.1,{type:'sine',vol:.15,to:170});fsHiss(.09,{vol:.06,lp:1800,at:.03});},
  nib(){fsTone(880,.04,{type:'triangle',vol:.07});},
  bite(){fsTone(988,.07,{vol:.12});fsTone(1319,.07,{vol:.12,at:.08});fsTone(1760,.13,{vol:.12,at:.16});},
  hook(){fsTone(300,.09,{type:'triangle',vol:.2,to:620});fsHiss(.14,{vol:.1,lp:2500});},
  reel(){fsTone(1150+Math.random()*250,.014,{type:'square',vol:.028});},
  warn(){fsTone(1480,.05,{type:'square',vol:.05});},
  snap(){fsTone(900,.06,{type:'square',vol:.13,to:190});fsHiss(.1,{vol:.12,hp:3000});},
  splash(){fsHiss(.26,{vol:.12,bp:1500});fsHiss(.12,{vol:.07,lp:900,at:.05});},
  up(){[523,659,784].forEach((f,i)=>fsTone(f,.09,{type:'triangle',vol:.11,at:i*.07}));},
  set(){fsTone(150,.13,{type:'triangle',vol:.24,to:62});fsHiss(.09,{vol:.13,lp:1600});fsTone(560,.05,{type:'square',vol:.05,to:900,at:.015});},
  perfect(){[784,1175,1568,2093].forEach((f,i)=>fsTone(f,.07,{type:'triangle',vol:.08,at:.03+i*.04}));},
  thrash(){fsHiss(.2,{vol:.15,bp:950});fsHiss(.08,{vol:.08,hp:2600,at:.04});fsTone(130,.1,{type:'sine',vol:.15,to:72});},
  thud(){fsTone(68,.3,{type:'sine',vol:.3,to:36});fsHiss(.26,{vol:.11,lp:520});fsHiss(.12,{vol:.07,bp:1100,at:.06});},
  near(){fsTone(1046,.05,{type:'triangle',vol:.08});fsTone(1318,.05,{type:'triangle',vol:.08,at:.05});fsTone(1568,.09,{type:'triangle',vol:.08,at:.1});},
  out(){fsHiss(.34,{vol:.17,bp:1300});fsHiss(.14,{vol:.1,lp:700,at:.02});fsTone(260,.16,{type:'sine',vol:.13,to:110});},
  open(){fsTone(520,.07,{vol:.1,to:820});},
  close(){fsHiss(.03,{vol:.1,lp:1500});fsTone(150,.07,{type:'triangle',vol:.2,to:80});},
  click(){fsHiss(.022,{vol:.13,lp:2200});fsTone(190,.045,{type:'triangle',vol:.2,to:105});},
  nope(){fsTone(220,.12,{type:'triangle',vol:.15,to:160});fsTone(150,.22,{type:'triangle',vol:.15,to:95,at:.13});},
  prize(){fsArp([784,988,1175,1568],.07,{vol:.12});},
  rare(){fsArp([523,659,784,1047,1319],.08,{vol:.13});fsTone(1568,.5,{type:'triangle',vol:.14,at:.42});}};
/* an epic or legendary catch */
function fsWin(rar,d){if(!AC)return;const chord=(fs,dur,vol,at,type)=>fs.forEach((f,i)=>{fsTone(f,dur,{type:type||'square',vol,at});fsTone(f*1.004,dur,{type:'triangle',vol:vol*.8,at});});
  const bells=(n,from,span,vol)=>{for(let i=0;i<n;i++){const f=[2093,2349,2637,3136,3520,4186,4699][Math.floor(Math.random()*7)],at=from+i/n*span+Math.random()*.05;fsTone(f,.5,{type:'sine',vol:vol*(1-i/n*.6),at});fsTone(f*2.76,.18,{type:'sine',vol:vol*.3,at});}};
  if(rar==='epic'){fsTone(90,.6,{type:'sine',vol:.45,to:38,at:d});fsHiss(.3,{vol:.2,lp:900,at:d});fsArp([392,523,659,784,1047,1319],.06,{vol:.12,at:d});
    chord([523,784,1047,1319,1568],1.1,.045,d+.36);fsHiss(.2,{vol:.14,hp:3000,at:d+.36});bells(7,d+.5,1.2,.035);}
  else{
    if(d>.2){fsTone(110,d,{type:'sawtooth',vol:.07,to:880});fsTone(220,d,{type:'triangle',vol:.08,to:1760});
      const c=AC,t0=c.currentTime,s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=noiseBuf;s.loop=true;f.type='bandpass';f.frequency.setValueAtTime(500,t0);f.frequency.exponentialRampToValueAtTime(7000,t0+d);
      g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(.16,t0+d);g.gain.linearRampToValueAtTime(0,t0+d+.05);s.connect(f);f.connect(g);g.connect(fsOut);s.start(t0);s.stop(t0+d+.1);}

    fsTone(70,.9,{type:'sine',vol:.55,to:30,at:d});fsHiss(.5,{vol:.3,lp:1400,at:d});fsHiss(.35,{vol:.22,hp:5000,at:d});

    chord([523,659,784],.22,.06,d+.05);chord([587,740,880],.22,.06,d+.27);chord([784,988,1175,1568],1.6,.055,d+.5);fsTone(196,1.6,{type:'triangle',vol:.2,at:d+.5});fsTone(98,1.6,{type:'sine',vol:.22,at:d+.5});
    fsArp([1568,1976,2349,3136],.07,{type:'triangle',vol:.08,at:d+.5});

    bells(22,d+.3,2.6,.05);
    fsTone(3136,2.4,{type:'sine',vol:.035,at:d+.5,vib:[7,14]});fsTone(3148,2.4,{type:'sine',vol:.035,at:d+.5});fsTone(4186,2,{type:'sine',vol:.02,at:d+.7,vib:[9,18]});fsHiss(1.8,{vol:.05,hp:7500,at:d+.5});}}

/* ---------- the feel: a jolt, a flash, a buzz, drops of water ---------- */
function fsShake(a){FS.shk=Math.max(FS.shk||0,a);}
function fsFlash(a,c){const F=FS;if(a>=(F.fl||0)){F.fl=a;F.flC=c||'255,255,255';}}
function fsBuzz(p){try{navigator.vibrate&&navigator.vibrate(p);}catch(e){}}
function fsDrops(x,z,n,pw,big){const D=FS.dr;for(let i=0;i<n&&D.length<90;i++){const a=Math.random()*6.283,s=.35+Math.random()*.9;
  D.push({x,z,h:1+Math.random()*2,vx:Math.cos(a)*s*16*pw,vz:Math.sin(a)*s*11*pw,vh:(26+Math.random()*34)*pw,c:Math.random()<.35?'#8fc4ff':'#ffffff',b:big&&Math.random()<.45?2:1});}}
function fsRipple(x,z,max,life){FS.rip.push({x,z,t:0,life:life||.9,max:max||9});}
function fsSplash(x,z){FS.spl.push({x,z,t:0});fsSfx('splash');}
/* the picture jolts by whole art pixels */
{const cs=camStep;camStep=function(dt){cs(dt);const F=FS;if(!(F.shk>0))return;const a=F.shk,ox=Math.round((Math.random()*2-1)*a),oy=Math.round((Math.random()*2-1)*a*.7);F.shk=Math.max(0,a-dt*(2.5+a*5));camX+=ox;camY+=oy;cam.rx+=ox;cam.ry+=oy;};}

/* the estate agent waits until you have put the rod down */
{const g=agentTalk;agentTalk=function(){if(!ROD)g();};}

/* ---------- where you can fish from, and which way ----------
   The same four ways as the game, as you see them: up the screen, across it, or down it. The way you face first, then whichever has water */
const fsWay=f=>f==='right'?[yaw.c,yaw.s]:f==='left'?[-yaw.c,-yaw.s]:f==='front'?[-yaw.s,yaw.c]:[yaw.s,-yaw.c];
/* how far the water lies open from a spot, that way */
function fsOpen(x,z,ux,uz,b,max){let d=0;while(d<max&&fsWet(x+ux*(d+4),z+uz*(d+4),b))d+=4;return d;}
function waterNear(pref){if(ROOM||me.off||me.y>44||WATER.wait)return null;if(WATER.old)fsMeasure();
  for(const far of[44,28])for(const f of[pref,facing(me),'back','right','left','front']){if(!f)continue;const[ux,uz]=fsWay(f),reach=f==='right'||f==='left'?40:34;
    for(let d=6;d<=reach;d+=3){const x=me.x+ux*(d+5),z=me.z+uz*(d+5),b=waterId(x,z);if(!b||!fsWet(me.x+ux*d,me.z+uz*d,b))continue;
      if([0,.3,-.3,.6,-.6].some(a=>fsOpen(x,z,ux*Math.cos(a)-uz*Math.sin(a),uz*Math.cos(a)+ux*Math.sin(a),b,far)>=far))return{x,z,ux,uz,face:f,body:b};break;}}
  return null;}
/* free to fish at all: on your feet, out of doors, nobody talking */
const fsFree=()=>mode==='play'&&!ROOM&&!TRIP&&!CUT&&!DRV&&!TALK&&!SIT&&!NAP&&!me.off&&!me.fly&&!(typeof RIDE!=='undefined'&&RIDE)&&!(typeof DANCE!=='undefined'&&DANCE);

/* ---------- starting and stopping ---------- */
const FS_SAY={idle:'Hold on the water to cast',charge:'Let go to cast',fly:'Wait for a bite...',wait:'Wait for a bite...',bite:'TAP NOW!',fight:'Hold to reel. Let go on red.'};
const fsEl=(t,id,h)=>{const e=document.createElement(t);e.id=id;e.innerHTML=h||'';document.body.append(e);return e;};
const fsLineE=fsEl('div','fsLine'),fsToastE=fsEl('div','fsToast'),fsCardE=fsEl('div','fsCard','<div class="hd"><b>YOU CAUGHT</b><button id="fsX" title="Close"></button></div><div class="st"><canvas width="96" height="64"></canvas><i></i></div><h3></h3><p></p><button id="fsAgain">Cast again</button>');fsCardE.className='panel';
const fsCardOn=()=>fsCardE.classList.contains('on');
function fsToast(a){if(fsReal()){INGAME.say(a);return;}/* said where the game says it */fsToastE.textContent=a;fsToastE.className='';void fsToastE.offsetWidth;fsToastE.className='on';clearTimeout(fsToast.t);fsToast.t=setTimeout(()=>fsToastE.classList.remove('on'),2600);}
function fsPh(p){const F=FS;F.ph=p;F.t=0;fsLineE.textContent=FS_SAY[p]||'';
  if(p==='bite'){F.bang0=F.fr;const B=F.bob,rare=!!(F.cand&&FS_TOUGH[FS_L[F.cand.kind].rar]);fsShake(rare?1.6:1.1);fsBuzz(rare?[40,30,110]:[30,30,70]);fsDrops(B.x,B.z,rare?12:8,1);}}
function fsStart(pref){const F=FS;if(ROD||!fsFree())return false;const w=waterNear(pref);if(!w)return false;
  Object.assign(F,{held:false,press:false,bob:null,cand:null,hook:null,land:null,tg:null,near:[w.x,w.z],u:[w.ux,w.uz],body:w.body,X:Math.round(me.x),Z:Math.round(me.z),Y:me.y,});{const p=fsProj(F.X,F.Y,F.Z);F.cx=cam.x.p+vw/2-p[0];F.cy=cam.y.p+vh/2-p[1];}
  ROD=F;me.walk=false;me.hx=w.ux;me.hz=w.uz;cam.mode='follow';document.body.classList.add('fishing');fsPh('idle');fsSfx('open');fsStand(0);return true;}
function fsOff(){const F=FS;if(!ROD)return;ROD=null;F.held=F.press=false;F.bob=F.hook=F.land=F.tg=null;for(const s of F.shad)if(s.st!=='swim'&&s.st!=='flee'){s.st='flee';s.t=0;}F.cand=null;me.fr=null;if(Math.hypot(me.x-F.X,me.z-F.Z)<4){me.x=F.X;me.z=F.Z;}
  document.body.classList.remove('fishing');fsLineE.textContent='';fsCardE.classList.remove('on');}
/* IN PARKVILLE, INSIDE THE GAME (24 Dec 2026): a real cast. The server picks the fish, takes the bait and puts the catch in your bag, as at the lake (fishing.js); the rod is your own (park.js, look) */
const fsReal=()=>typeof INGAME!=='undefined'&&!!INGAME,fsDrop=()=>{const F=FS;if(fsReal()&&F.sk!=null){F.sk=null;INGAME.fish('flose').catch(()=>{});}};
function fsAsk(z){const F=FS,n=F.no=(F.no||0)+1;INGAME.fish('fcast',{z,rod:FS_ROD.id,gb:0,deep:0,...(fsPond(F.body)?{pond:1}:null)}).then(r=>{if(n===F.no&&F.ph==='wait')F.sk=r.k;},e=>{if(n===F.no&&F.ph==='wait')fsLose(e.message);});}
function fsBring(){const F=FS,no=m=>{F.land=null;F.sk=null;fsToast(m);fsPh('idle');};F.land.ask=1;INGAME.fish('fland').then(r=>{if(!F.land){INGAME.fishGot(r);return;}if(r.full)return no('Backpack full');F.land=null;F.sk=null;F.log[r.k]=INGAME.fishLog(r.k);fsPh('card');fsCard(r.k,r.cm);const w=document.createElement('span');w.className='fsW';w.innerHTML='worth '+INGAME.icon('coin',2)+INGAME.fishGot(r).toLocaleString('en-AU');fsCardE.querySelector('p').append(w);},e=>{if(F.land)no(e.message);});}
function fsLose(msg){const F=FS;fsDrop();if(F.cand){F.cand.st='flee';F.cand.t=0;F.cand=null;}if(F.hook){F.hook.st='flee';F.hook.t=0;F.hook=null;}F.bob=null;fsToast(msg);fsPh('idle');}

/* ---------- your finger ----------
   One finger on the water holds the rod. Anywhere else, or two fingers, is the camera's (free.js), so this listens before it. While something is on the line a tap anywhere counts */
const fsAt=(cx_,cy_)=>{const p=artPos({clientX:cx_,clientY:cy_});return unproj(p[0]+.5,p[1]+.5,SEA);};
function fsHold(w){const F=FS;F.held=F.press=true;F.fw=w||[me.x+F.u[0]*60,me.z+F.u[1]*60];}
/* the round button and the keys */
function fsPush(){if(fsCardOn()){if(FS.t>.5)fsAgain();return;}if(!ROD&&!fsStart())return;if(FS.ph!=='land'&&FS.ph!=='card')fsHold(null);}
function fsWaterTap(e){const p=artPos(e),r=cast(rayAt(p[0],p[1]));if(!r||r.c!==0)return null;const w=unproj(p[0]+.5,p[1]+.5,SEA),b=waterId(w[0],w[1]);return b&&Math.hypot(w[0]-me.x,w[1]-me.z)<230?[w[0],w[1],b]:null;}
addEventListener('pointerdown',e=>{const F=FS;if(e.fsPass||mode!=='play')return;
  if(e.target===actB||actB.contains(e.target)){if(!ACT_||!ACT_.rod||F.pid!==null)return;audio();F.pid=e.pointerId;F.btn=[e.clientX,e.clientY];try{actB.setPointerCapture(e.pointerId);}catch(x){}fsPush();return;}
  if(e.target!==cv||e.button>0)return;
  if(F.pid!==null){   /* a second finger: it is the camera they want. The cast is put away and the first finger is handed over */
    if(F.btn||F.ph!=='charge')return;const q=new PointerEvent('pointerdown',{pointerId:F.pid,pointerType:e.pointerType,clientX:F.xy[0],clientY:F.xy[1],bubbles:true,cancelable:true});q.fsPass=1;F.pid=null;F.held=false;fsPh('idle');cv.dispatchEvent(q);return;}
  let w;if(ROD){if(F.ph==='card'||F.ph==='land')return;w=F.ph==='idle'||F.ph==='wait'?fsWaterTap(e):fsAt(e.clientX,e.clientY);if(!w)return;}
  else{if(!fsFree()||me.walk||Math.hypot(joy.x,joy.y)>.15)return;w=fsWaterTap(e);if(!w)return;const dx=w[0]-me.x,dz=w[1]-me.z,a=yaw.c*dx+yaw.s*dz,b=-yaw.s*dx+yaw.c*dz;if(!fsStart(Math.abs(a)>Math.abs(b)*1.2?(a>0?'right':'left'):b>0?'front':'back'))return;}
  e.stopPropagation();audio();F.pid=e.pointerId;F.btn=null;F.xy=[e.clientX,e.clientY];try{cv.setPointerCapture(e.pointerId);}catch(x){}fsHold(w);},true);
addEventListener('pointermove',e=>{const F=FS;if(e.pointerId!==F.pid)return;e.stopPropagation();F.xy=[e.clientX,e.clientY];if(!ROD||!F.held)return;
  if(F.btn){const dx=(e.clientX-F.btn[0])*dpr/SC/tilt.s,dz=(e.clientY-F.btn[1])*dpr/SC/tilt.a;F.fw=[me.x+F.u[0]*60+yaw.c*dx-yaw.s*dz,me.z+F.u[1]*60+yaw.s*dx+yaw.c*dz];}else F.fw=fsAt(e.clientX,e.clientY);},true);
const fsLet=e=>{const F=FS;if(e&&e.pointerId!==F.pid)return;if(e&&!F.btn)e.stopPropagation();F.pid=null;F.held=false;};
addEventListener('pointerup',fsLet,true);addEventListener('pointercancel',fsLet,true);addEventListener('blur',()=>fsLet());
{const K=e=>e.key==='e'||e.key==='Enter'||e.key===' ';addEventListener('keydown',e=>{if(!K(e)||e.repeat||mode!=='play'||!ACT_||!ACT_.rod)return;e.preventDefault();audio();fsPush();});addEventListener('keyup',e=>{if(K(e))FS.held=false;});}

/* ---------- the fish under the water ---------- */
function fsSpot(nx,nz,r,b){for(let k=0;k<60;k++){const x=nx+(Math.random()*2-1)*r,z=nz+(Math.random()*2-1)*r,i=waterId(x,z);if(i&&(!b||i===b)&&fsWet(x-9,z,i)&&fsWet(x+9,z,i)&&fsWet(x,z-9,i)&&fsWet(x,z+9,i))return[x,z,i];}return null;}
const fsZone=(x,z)=>{const d=Math.hypot(x-me.x,z-me.z);return Math.min(FS_ROD.range<.85?1:2,d<95?0:d<175?1:2);};
/* the chance of each rarity: B = the odds for that distance, L = the rod's luck */
function fsRar(B,L){const O={common:B.common-7*L,rare:B.rare+3.5*L,epic:B.epic+2.5*L,legendary:B.legendary+L};let r=Math.random()*100;for(const q of['legendary','epic','rare','common']){if(r<O[q])return q;r-=O[q];}return'common';}
/* (24 Dec 2026, Chris: "in the small ponds, you can only catch the smaller to medium fish. the bigger the ocean or the lake the bigger the fish") a pond is anything under 140 blocks of water: nothing in it ever grows past 70 cm (the server has the same rule: functions/index.js fcast) */
const fsPond=b=>{const q=WATER.list.find(q=>q.id&&q.id===b);return !!q&&q.id!==WATER.edge&&q.blocks<140;};
const fsPick=(rar,pond)=>{const P=FS_L.map((f,i)=>i).filter(i=>FS_L[i].rar===rar&&(!pond||FS_L[i].max<=70));return P[Math.floor(Math.random()*P.length)];};
/* the fish this cast brings (the server does this in the game) */
function fsCastRoll(z){return FS.next??(Math.random()*100<Math.max(1,FS_JUNK[z]-FS_ROD.luck)?fsPick('junk',fsPond(FS.body)):fsPick(fsRar(FS_ODDS[z],FS_ROD.luck),fsPond(FS.body)));}
function fsSpawn(){const F=FS,p=fsSpot(me.x,me.z,150,ROD?F.body:0);if(!p||F.bob&&Math.hypot(p[0]-F.bob.x,p[1]-F.bob.z)<50)return;const kind=fsPick(fsRar(FS_ODDS[fsZone(p[0],p[1])],FS_ROD.luck),fsPond(p[2]));
  F.shad.push({x:p[0],z:p[1],b:p[2],hx:p[0],hz:p[1],tx:p[0],tz:p[1],a:Math.random()*6.28,kind,s:FS_L[kind].s,st:'swim',t:Math.random()*3,sp:7+Math.random()*7,wig:Math.random()*9,born:0});}
function fsSwim(dt){const F=FS,n=F.shad.length;F.shad=F.shad.filter(s=>s===F.cand||s===F.hook||s.st!=='swim'||Math.abs(s.x-me.x)<230&&Math.abs(s.z-me.z)<230);if(F.shad.length<n)F.spawnT=Math.min(F.spawnT,.2);
  F.spawnT-=dt;if(F.shad.length<6&&F.spawnT<=0){fsSpawn();F.spawnT=F.shad.length<4?.2:2.5;}
  const dn=fsWay('front');
  for(const s of F.shad){s.t+=dt;s.wig+=dt*(s.st==='swim'?5:11);s.born=Math.min(1,s.born+dt*1.5);let sp=s.sp;
    if(s.st==='swim'){if(s.t>3||Math.hypot(s.tx-s.x,s.tz-s.z)<3){const p=fsSpot(s.hx,s.hz,60,s.b);if(p){s.tx=p[0];s.tz=p[1];}s.t=0;}}
    else if(s.st==='come'){s.tx=F.bob?F.bob.x+dn[0]*3:s.x;s.tz=F.bob?F.bob.z+dn[1]*3:s.z;sp=24;}
    else if(s.st==='flee'){sp=70;if(s.t>1.1)s.gone=true;}
    else sp=0;
    const dx=s.tx-s.x,dz=s.tz-s.z,d=Math.hypot(dx,dz);
    if(s.st==='flee'){s.x+=Math.cos(s.a)*sp*dt;s.z+=Math.sin(s.a)*sp*dt;if(!fsWet(s.x,s.z,s.b))s.gone=true;}
    else if(d>1&&sp){s.a+=clamp(wrap(Math.atan2(dz,dx)-s.a),-dt*4,dt*4);const nx=s.x+Math.cos(s.a)*sp*dt,nz=s.z+Math.sin(s.a)*sp*dt;if(fsWet(nx,nz,s.b)||s.st==='come'){s.x=nx;s.z=nz;}else s.t=9;}}
  F.shad=F.shad.filter(s=>!s.gone);
  for(const r of F.rip)r.t+=dt;F.rip=F.rip.filter(r=>r.t<r.life);for(const s of F.spl)s.t+=dt;F.spl=F.spl.filter(s=>s.t<.5);
  for(const d of F.dr){d.vh-=dt*150;d.h+=d.vh*dt;d.x+=d.vx*dt;d.z+=d.vz*dt;}if(F.dr.length)F.dr=F.dr.filter(d=>d.h>0);}

/* ---------- you and the rod ----------
   While you fish your feet stand on a whole pixel of the picture, so you, the rod and the line share one even grid */
const fsProj=(x,y,z)=>G3?proj(x,y,z):[x,z-y+MY];
const fsFeet=()=>{const p=fsProj(me.x,me.y,me.z);return[Math.round(p[0]),Math.round(p[1])];};
function fsStand(jx){const F=FS;me.x=F.X;me.z=F.Z;if(!G3)return;const p=proj(F.X,me.y,F.Z),w=unproj(Math.round(p[0])+jx,Math.round(p[1]),me.y);me.x=w[0];me.z=w[1];}
/* which of the 9 pictures: 0 standing with the rod, 1-6 the swing back, 7-8 the throw; 8 = holding the line out. null = no picture that way (facing you), the rod is drawn here */
function fsCell(){const F=FS,f=facing(me);if(f==='front'||!me.spr||!me.spr['rod_'+f+'_0'])return null;
  if(F.ph==='charge')return 1+Math.min(5,Math.floor(F.pow*6));if(F.ph==='fly')return F.t<.25?7:8;if(F.ph==='fight')return F.held?7+(Math.floor(F.fr/150)%2):8;return F.ph==='idle'||F.ph==='card'?0:8;}
/* the tip, in pixels from your feet */
function fsTip(){const F=FS,f=facing(me),c=fsCell(),sd=f==='right'?1:f==='left'?-1:0,ch=F.ph==='charge';if(c!==null){const q=FS_TIP[sd?'side':'back'][c];return[(sd<0?-1:1)*q[0],q[1]];}
  if(f==='front')return ch?[-11+22*F.pow,-34+5*F.pow]:[-11,-32];if(sd)return ch?[sd*(16-24*F.pow),-31+4*F.pow]:[sd*16,-30];return ch?[11-22*F.pow,-34+5*F.pow]:F.ph==='fight'&&F.held?[-7,-37]:[11,-34];}
/* the same spot in the world */
const fsTipW=q=>[me.x+yaw.c*q[0]/tilt.s,me.y-q[1]/tilt.b,me.z+yaw.s*q[0]/tilt.s];

/* where a cast that way comes down: as far as asked, or as far as the water goes. [x, z, how far] */
function fsReach(ang,R){const F=FS,[ux,uz]=F.u,f=facing(me),o=f==='back'?12:f==='front'?2:8,cs=Math.cos(ang),sn=Math.sin(ang);
  for(;R>=8;R-=4){const x=me.x+ux*(o+cs*R)-uz*sn*R,z=me.z+uz*(o+cs*R)+ux*sn*R,dx=x-F.near[0],dz=z-F.near[1],n=Math.ceil(Math.hypot(dx,dz)/6)||1;let ok=1;for(let k=0;k<=n&&ok;k++)if(!fsWet(F.near[0]+dx*k/n,F.near[1]+dz*k/n,F.body))ok=0;if(ok)return[x,z,R];}return null;}

/* ---------- one step of the game ---------- */
function fsTick(dt,t){const F=FS;F.t+=dt;F.dip=Math.max(0,F.dip-dt*5);const press=F.press,[ux,uz]=F.u;F.press=false;
  if(F.ph==='idle'){if(press){F.pow=0;F.pdir=1;cam.mode='follow';fsPh('charge');}}
  else if(F.ph==='charge'){F.pow+=F.pdir*dt*.85;if(F.pow>=1){F.pow=1;F.pdir=-1;}if(F.pow<=0){F.pow=0;F.pdir=1;}
    /* slide your finger across the way you face to swing the aim */
    const ang=clamp(((F.fw[0]-me.x)*-uz+(F.fw[1]-me.z)*ux)/95,-.62,.62),R=38+F.pow*190*FS_ROD.range;let best=null;
    /* the ring stops at the far bank, and at anything the line could not come home past. Something right in front of you (a boat, a rock)? then it lands beside it */
    for(const o of[0,.15,-.15,.3,-.3,.45,-.45,.6,-.6]){const q=fsReach(ang+o,R);if(q&&(!best||q[2]>best[2]))best=q;if(best&&best[2]>=38)break;}
    const ok=!!best,tx=ok?best[0]:0,tz=ok?best[1]:0;
    F.tg=ok?[tx,tz]:null;
    if(!F.held){if(F.pow<.06||!ok)fsPh('idle');else{const w=fsTipW(fsTip());F.bob={x:w[0],y:w[1],z:w[2],x0:w[0],y0:w[1],z0:w[2],x1:tx,z1:tz,lx:tx,lz:tz};fsSfx('cast');fsPh('fly');}}}
  else if(F.ph==='fly'){const k=Math.min(1,F.t/.55),B=F.bob;B.x=B.x0+(B.x1-B.x0)*k;B.z=B.z0+(B.z1-B.z0)*k;B.y=B.y0+(SEA-B.y0)*k+Math.sin(k*Math.PI)*34;
    if(k>=1){B.y=SEA;fsSfx('plop');fsRipple(B.x,B.z,9,.8);fsRipple(B.x,B.z,5,.5);F.dip=1;F.lure=1+Math.random()*2.4;F.cand=null;
      for(const s of F.shad)if(s.st==='swim'&&Math.hypot(s.x-B.x,s.z-B.z)<11){s.st='flee';s.t=0;s.a=Math.atan2(s.z-B.z,s.x-B.x);}   /* land it ON a fish and it bolts */
      F.sk=fsReal()?null:fsCastRoll(fsZone(B.x,B.z));fsPh('wait');if(fsReal())fsAsk(fsZone(B.x,B.z));}}
  else if(F.ph==='wait'){const B=F.bob;
    if(press){if(F.cand&&F.cand.st==='nib')fsLose('You pulled too early. It swam off.');else{if(F.cand){F.cand.st='swim';F.cand=null;}F.bob=null;fsPh('idle');}return;}
    if(!F.cand&&F.t>F.lure){let best=null,bd=1e9;for(const s of F.shad){if(s.st!=='swim'||s.b!==F.body)continue;const d=Math.hypot(s.x-B.x,s.z-B.z);if(d<bd){bd=d;best=s;}}
      if(best&&F.sk!=null&&(bd<95||F.t>F.lure+2.5)){best.st='come';best.kind=F.sk;best.s=FS_L[F.sk].s;F.cand=best;}}
    const c=F.cand,dn=fsWay('front');if(c&&c.st==='come'&&Math.hypot(c.x-B.x-dn[0]*3,c.z-B.z-dn[1]*3)<4){c.st='nib';c.nibs=Math.floor(Math.random()*3);c.nt=.5+Math.random()*.6;c.a=Math.atan2(-dn[1],-dn[0]);}
    if(c&&c.st==='nib'){c.nt-=dt;if(c.nt<=0){if(c.nibs-->0){F.dip=.6;fsSfx('nib');fsRipple(B.x,B.z,5,.5);c.nt=.55+Math.random()*.7;fsBuzz(12);fsDrops(B.x,B.z,2,.5);}
        else{F.dip=2.2;fsSfx('bite');fsSplash(B.x,B.z);fsRipple(B.x,B.z,10,.7);fsRipple(B.x,B.z,16,1);fsPh('bite');}}}}
  else if(F.ph==='bite'){const c=F.cand,K=FS_L[c.kind],win=K.win*FS_ROD.win,B=F.bob;F.dip=Math.max(F.dip,1.2);
    if(press){const perfect=F.t<=Math.max(.32,win*.38);   /* THE HOOK SET: a quick tap is a perfect hook (gold flash, a chime, the line starts a little looser) */
      c.st='hook';F.hook=c;F.cand=null;F.d=1;F.ten=perfect?.15:.25;F.tenG=0;F.burst=0;F.nextB=1.2+Math.random()*1.5;B.lx=B.x;B.lz=B.z;F.nearOn=0;F.crT=0;F.wasB=0;
      fsSfx('hook');fsSnd(FSX.set);if(perfect){fsSnd(FSX.perfect);fsFlash(.28,'255,226,120');}else fsFlash(.12);
      fsShake(perfect?2.4:1.8);fsBuzz(perfect?[25,25,70]:50);fsSplash(B.x,B.z);fsDrops(B.x,B.z,perfect?16:11,1.1);fsRipple(B.x,B.z,14,.8);fsPh('fight');}
    else if(F.t>win)fsLose('Too slow. It got away.');}
  else if(F.ph==='fight'){const s=F.hook,K=FS_L[s.kind],B=F.bob,RD=FS_ROD;
    F.nextB-=dt;if(F.burst>0)F.burst-=dt;else if(F.nextB<=0&&K.str>0){F.burst=.6+Math.random()*.7;F.nextB=F.burst+(1.3+Math.random()*2.2/K.str)/RD.ten;fsSplash(s.x,s.z);}
    const pull=K.str*(FS_TOUGH[K.rar]||1)*Math.max(.4,1-F.t/45)*(F.burst>0?1.5:.35);   /* it tires as the fight goes on, so no tug of war lasts for ever */
    const prog=clamp(1-F.d,0,1);
    if(F.held){F.d-=dt*(F.burst>0?.09:.34)*RD.reel/(1+K.str*.25);F.ten+=dt*(.5+pull*.75)*RD.ten;F.reelT-=dt;if(F.reelT<=0){fsSnd(()=>fsTone(1050+700*prog+Math.random()*180,.016,{type:'square',vol:.03}));F.reelT=.085-.042*prog;}}
    else{F.ten-=dt*.95;F.d+=dt*pull*.085*RD.ten;}
    F.ten=Math.max(0,F.ten);F.warnT-=dt;if(F.ten>.8&&F.warnT<=0){fsSfx('warn');F.warnT=.16;}
    /* a pull jolts the picture and throws water; a line under strain creaks; near the snap everything trembles; nearly in, a rising chime */
    {const B0=F.burst>0,str=K.str*(FS_TOUGH[K.rar]||1);if(B0&&!F.wasB){fsShake(.7+str*.9);fsDrops(s.x,s.z,5+Math.round(str*6),.9+str*.35,str>1.5);fsSnd(str>1.6?FSX.thud:FSX.thrash);fsBuzz(Math.round(18+24*str));}F.wasB=B0;
      if(F.held&&F.ten>.6){F.crT-=dt;if(F.crT<=0){const q=(F.ten-.6)/.4;fsSnd(()=>{fsTone(150+q*140,.12,{type:'sawtooth',vol:.018+q*.03,vib:[34,22+q*30],to:120+q*90});fsHiss(.07,{vol:.02+q*.03,bp:2400+q*1500});});F.crT=.3-.17*q;if(F.ten>.84)fsBuzz(9);}}else F.crT=0;
      if(F.ten>.86)fsShake(.5);
      if(F.d<.25&&!F.nearOn){F.nearOn=1;fsSnd(FSX.near);fsBuzz(15);}}
    const ex=F.near[0],ez=F.near[1],k=clamp(F.d,0,1.3),mx=ex+(B.lx-ex)*k,mz=ez+(B.lz-ez)*k;let side=Math.sin(t*.004+s.wig*.2)*(8+14*K.str)*Math.min(1,k*1.5)*(F.burst>0?1.5:1);
    /* it swings from side to side as you see it, but never up the bank */
    for(let q=0;q<4&&!fsWet(mx+yaw.c*side,mz+yaw.s*side,F.body);q++)side*=.5;const nx=mx+yaw.c*side,nz=mz+yaw.s*side;
    s.a=Math.atan2(nz-s.z,nx-s.x)+(F.held?Math.PI:0);s.x=nx;s.z=nz;if(Math.random()<dt*(F.burst>0?12:5))fsRipple(s.x,s.z,F.burst>0?8:6,.5);if(F.burst>0&&Math.random()<dt*10)fsDrops(s.x,s.z,1,.6);
    if(F.ten>=1){fsSfx('snap');fsShake(2.8);fsFlash(.22,'228,84,79');fsBuzz([60,30,120]);fsDrops(s.x,s.z,10,1.1);F.hook=null;s.st='flee';s.t=0;s.a=Math.atan2(uz,ux);F.bob=null;fsDrop();fsToast('The line snapped!');fsPh('idle');}
    else if(F.d>=1.3){fsDrops(s.x,s.z,6,.8);fsLose('It got away.');}
    else if(F.d<=0){s.gone=true;F.hook=null;fsSplash(s.x,s.z);fsSfx('up');fsSnd(FSX.out);const rr=K.rar,big=rr==='legendary'||rr==='epic';fsDrops(s.x,s.z,big?22:15,1.3,true);fsShake(big?2.2:1.4);fsBuzz(big?[30,30,30,30,90]:[25,25,50]);
      F.land={kind:s.kind,x0:s.x,z0:s.z,t:0,rar:rr};F.bob=null;fsPh('land');}}
  else if(F.ph==='land'){F.land.t+=dt;if(F.land.t>=.6&&!F.land.ask){const rr=F.land.rar,rgb=[1,3,5].map(i=>parseInt(FS_RC[rr].slice(i,i+2),16)).join(','),K=FS_L[F.land.kind],pct=Math.random();   /* it lands in your hands: a rare one or better flashes in its colour, the best shake the screen */
      if(rr==='legendary'){fsFlash(.42,rgb);fsShake(2.6);fsBuzz([40,30,40,30,160]);}else if(rr==='epic'){fsFlash(.3,rgb);fsShake(1.6);fsBuzz([30,30,90]);}else if(rr==='rare'){fsFlash(.18,rgb);fsBuzz(40);}else fsBuzz(20);
      if(fsReal()){fsBring();return;}
      const kind=F.land.kind;F.land=null;fsPh('card');fsCard(kind,Math.round(K.min+(K.max-K.min)*(pct*pct*.6+pct*.4)));}}}
/* every frame, before the picture is drawn. true = your legs are busy */
function fsStep(dt,jx,jz,busy){const F=FS,t=F.fr=frame.t||0;if(mode!=='play'||ROOM||TRIP){if(ROD)fsOff();if(mode==='build')WATER.old=1;F.show=0;return false;}
  F.show=1;if(WATER.old&&!WATER.wait)fsMeasure();
  if(ROD&&(busy||!fsFree()||Math.hypot(jx,jz)>.45||Math.hypot(me.x-F.X,me.z-F.Z)>6||Math.abs(me.y-F.Y)>4))fsOff();
  fsSwim(dt);if(!ROD)return false;fsTick(dt,t);F.dtl=dt;
  const fight=F.ph==='fight',jerk=fight&&F.held&&(F.burst>0||F.ten>.84)?(Math.floor(t/45)%2?1:-1):0;me.hx=F.u[0];me.hz=F.u[1];me.walk=false;fsStand(jerk);   /* a hard pull yanks you about */
  const c=fsCell();me.fr=c===null?null:'rod_'+facing(me)+'_'+c;
  const h=fsFocus(),p=fsProj(F.X,me.y,F.Z);F.cx+=(h[0]-p[0]-F.cx)*Math.min(1,dt*3);F.cy+=(h[1]-p[1]-F.cy)*Math.min(1,dt*3);return true;}
{const as=actorsStep;actorsStep=function(dt,jx,jz){const l=as(dt,jx,jz);return fsStep(dt,jx,jz,l)||l;};}

/* ---------- the camera on a cast ----------
   What to look at while you fish: the middle of you and what is out, pulled toward it only as far as it must to stay on the screen, clear of the top and of the stick */
const fsCamHome=camHome;
function fsFocus(){const F=FS,m=fsProj(F.X,me.y,F.Z),B=F.bob,w=F.ph==='fight'&&F.hook?[F.hook.x,F.hook.z]:F.ph==='charge'&&F.tg?F.tg:B&&F.ph==='fly'?[B.x1,B.z1]:B&&F.ph!=='idle'?[B.x,B.z]:null;
  if(!w){const h=fsCamHome();return[h[0]+vw/2,h[1]+vh/2];}
  const T_=fsProj(w[0],SEA,w[1]),mx=Math.min(20,vw*.12),top=Math.min(60,vh*.16),bot=vw>vh?Math.min(44,vh*.16):vh*.3;
  return[clamp((m[0]+T_[0])/2,T_[0]-vw/2+mx,T_[0]+vw/2-mx),clamp((m[1]-14+T_[1])/2,T_[1]-vh/2+bot,T_[1]+vh/2-top)];}
/* cx, cy: from your feet to the middle of the screen, so turning the camera keeps you where you are */
camHome=function(){if(!ROD)return fsCamHome();const p=fsProj(FS.X,me.y,FS.Z);return[p[0]+FS.cx-vw/2,p[1]+FS.cy-vh/2];};

/* ---------- the picture ----------
   Two sheets the size of the world's own, on the same grid: one lies on the water (under the people), one is over everything */
const fsSheet=()=>{const c=document.createElement('canvas');c.width=c.height=2;c.style.cssText='position:absolute;left:0;top:0;transform-origin:0 0;pointer-events:none;image-rendering:pixelated;display:none';return c;};
const fsWc=fsSheet(),fsTc=fsSheet(),fsA=fsWc.getContext('2d'),fsT=fsTc.getContext('2d'),fsMk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c;};
gcv.after(fsWc);fsTc.style.zIndex=27;view.append(fsTc);
const fsFishIm=new Image(),fsSplIm=new Image();fsFishIm.src='assets/fishing/fish.png';fsSplIm.src='assets/fishing/splash.png';
const fsMix=(a,b,k)=>{const p=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)),A=p(a),B=p(b);return'#'+A.map((v,i)=>Math.round(v+(B[i]-v)*k).toString(16).padStart(2,'0')).join('');};
/* the line's colour from its tension: white, then gold, orange and red; flashing white when it is about to go */
function fsTenCol(ten,t){if(ten>.86&&Math.floor(t/60)%2)return'#ffffff';return ten<.5?'#eef6ff':ten<.66?fsMix('#eef6ff','#ffd25e',(ten-.5)/.16):ten<.8?fsMix('#ffd25e','#ff8a3d',(ten-.66)/.14):fsMix('#ff8a3d','#e4544f',Math.min(1,(ten-.8)/.1));}
/* the fish in the bar: a little pixel fish in its rarity's colour, facing your reel. fr 1 = its tail flicked up. big = a big fish (bigger icon) */
const FS_IC={};
function fsIcon(col,fr,big){const k=col+fr+(big?'b':'');if(FS_IC[k])return FS_IC[k];const L=big?11:8,Hh=big?7:5,T=big?4:3,w=L+T+2,h=Hh+4,on=new Set(),add=(x,y)=>on.add(x+','+y),cy=(Hh-1)/2;
  for(let y=0;y<Hh;y++)for(let x=0;x<L;x++){const u=(x-(L-1)/2)/(L/2),v=(y-cy)/(Hh/2);if(u*u+v*v<=1.08)add(x,y);}
  const ty=Math.round(cy)-(fr?1:0);for(let i=0;i<T;i++)for(let j=-i;j<=i;j++)if(i<T-1||Math.abs(j)===i||!i)add(L-1+i,ty+j);
  const c=fsMk(w,h),x=c.getContext('2d'),pts=[...on].map(s=>s.split(',').map(Number));x.fillStyle='#0f0b1e';
  for(const[px,py]of pts)for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]])if(!on.has((px+dx)+','+(py+dy)))x.fillRect(px+dx+1,py+dy+2,1,1);
  const dk=fsMix(col,'#0f0b1e',.35),lt=fsMix(col,'#ffffff',.45);for(const[px,py]of pts){x.fillStyle=py<cy-1?dk:py>cy+.6&&px<L?lt:col;x.fillRect(px+1,py+2,1,1);}
  x.fillStyle='#0f0b1e';x.fillRect(big?3:2,Math.round(cy)+1,1,1);x.fillStyle='#ffffff';if(big)x.fillRect(2,Math.round(cy)+1,1,1);
  return FS_IC[k]=c;}
/* THE FIGHT'S BAR: the fish on its line coming in towards your reel (the red end is where it gets away), and the line's tension under it.
   Past the mark it flashes and the whole box trembles; a white ghost shows what you just let off. Nearly in, the box and your reel turn gold */
function fsBar(cx,top,t){const F=FS,s=F.hook;if(!s)return;const K=FS_L[s.kind]||FS_L[0],deep=false,W=66,Hb=22,ten=clamp(F.ten,0,1),hot=ten>.8,near=F.d<.25,fl=Math.floor(t/60)%2,dtl=F.dtl||.016;
  F.tenG=Math.max(ten,(F.tenG||0)-dtl*.7);
  let x0=Math.round(clamp(cx-W/2,3,VW-W-4)),y0=Math.round(clamp(top,Math.min(26,VH*.12),VH-Hb-4))-(near&&Math.floor(t/130)%2?1:0);   /* always on the screen: at sea you may stand at its very edge */
  if(hot){x0+=Math.round(Math.random()*2-1);y0+=Math.round(Math.random()*2-1);}
  fsT.globalAlpha=.5;fsT.fillStyle='#0f0b1e';fsT.fillRect(x0+1,y0+Hb,W,2);fsT.globalAlpha=1;   /* its hard shadow */
  fsT.fillStyle=hot&&fl?'#e4544f':near?'#ffd25e':'#0f0b1e';fsT.fillRect(x0,y0,W,Hb);
  fsT.fillStyle='#2a2346';fsT.fillRect(x0+1,y0+1,W-2,Hb-2);fsT.fillStyle=near?'#fff1b8':'#3d3466';fsT.fillRect(x0+1,y0+1,W-2,1);fsT.fillStyle='#1b1532';fsT.fillRect(x0+1,y0+Hb-3,W-2,2);
  /* row 1: the line */
  const tx=x0+3,tw=W-6,ty=y0+3,th=8,mid=ty+4;fsT.fillStyle='#0f0b1e';fsT.fillRect(tx-1,ty-1,tw+2,th+2);fsT.fillStyle='#16112b';fsT.fillRect(tx,ty,tw,th);
  const rx=tx+1,lo=tx+8,hi=tx+tw-5,pos=clamp(F.d/1.3,0,1),fx=Math.round(lo+(hi-lo)*pos),ex=Math.round(lo+(hi-lo)*(1.15/1.3));
  fsT.fillStyle=deep?'#0e2a5c':'#1f4f9a';fsT.fillRect(fx,ty,tx+tw-fx,th);   /* the water it has been pulled in over */
  fsT.fillStyle=deep?'#2a5ea8':'#6fb5ff';for(let x=fx+1;x<tx+tw;x++){const w=(x+Math.floor(t/(F.held?55:140)))%7;if(w===0)fsT.fillRect(x,ty+2,1,1);if(w===3)fsT.fillRect(x,ty+5,1,1);}
  const esc=F.d>1.15;for(let y=ty;y<ty+th;y++)for(let x=ex;x<tx+tw;x++)if(((x+y)&1)===0){fsT.fillStyle=esc&&fl?'#e4544f':'#5a1830';fsT.fillRect(x,y,1,1);}   /* the far end: where it gets away */
  const lc=near?(fl?'#ffd25e':'#fff1b8'):fsTenCol(ten,t),off=F.held?Math.floor(t/45):0;fsT.fillStyle=lc;for(let x=rx+6;x<fx-1;x++)if(((x+off)&3)<2)fsT.fillRect(x,mid,1,1);   /* the line, running in while you reel */
  /* your reel */
  fsT.fillStyle='#0f0b1e';fsT.fillRect(rx,ty+1,6,6);fsT.fillStyle=near&&fl?'#ffd25e':'#c9c2e6';fsT.fillRect(rx+1,ty+2,4,4);fsT.fillStyle='#16112b';fsT.fillRect(rx+2,ty+3,2,2);
  {const q=F.held?Math.floor(t/70)%4:0;fsT.fillStyle=near?'#ffffff':'#ffd25e';fsT.fillRect(rx+[2,3,3,2][q],ty+[3,3,4,4][q],1,1);}   /* its handle spins while you reel */
  /* the fish: faces your reel; on a pull it turns and runs, thrashing (a stronger fish thrashes harder) */
  {const str=K.str||.5,big=(K.s|0)>=2,burst=F.burst>0,run=burst&&Math.floor(t/(170-60*Math.min(1,str)))%3===0,fr=Math.floor(t/(burst?55:150))%2,
     col=K.rar==='junk'?'#9a8f86':FS_RC[K.rar]||'#7bc96f',im=fsIcon(col,fr,big),amp=burst?Math.min(2,Math.round(.6+str)):hot?1:0,
     jx=amp?Math.round((Math.random()*2-1)*amp):0,jy=amp?Math.round((Math.random()*2-1)*Math.min(1,amp)):0,ix=fx-(im.width>>1)+jx,iy=mid-(im.height>>1)+jy;
    if(run){fsT.save();fsT.translate(ix+im.width,iy);fsT.scale(-1,1);fsT.drawImage(im,0,0);fsT.restore();}else fsT.drawImage(im,ix,iy);
    if(burst&&fl){fsT.fillStyle='#ffffff';fsT.fillRect(fx+(run?-7:6),ty+1+(Math.floor(t/90)%3),1,1);fsT.fillRect(fx+(run?-5:4),ty+th-2,1,1);}   /* spray off it */
    if((K.rar==='legendary'||K.rar==='secret')&&Math.floor(t/120)%5===0){fsT.fillStyle=K.rar==='secret'?'#bfe9ff':'#fff7c2';fsT.fillRect(fx-2+Math.floor(t/120)%4,ty+1,1,1);}}
  /* row 2: the tension */
  const my=ty+th+3,mh=5,mw=tw,mk8=tx+Math.round(mw*.8);fsT.fillStyle='#0f0b1e';fsT.fillRect(tx-1,my-1,mw+2,mh+2);fsT.fillStyle='#16112b';fsT.fillRect(tx,my,mw,mh);fsT.fillStyle='#3a1428';fsT.fillRect(mk8,my,tx+mw-mk8,mh);
  const fw=Math.round(mw*ten),gw=Math.round(mw*F.tenG),c=hot&&fl?'#ffffff':ten<.55?fsMix('#4f9cff','#8fc4ff',ten/.55):ten<.7?fsMix('#8fc4ff','#ffd25e',(ten-.55)/.15):ten<.82?fsMix('#ffd25e','#ff8a3d',(ten-.7)/.12):'#e4544f';
  if(gw>fw){fsT.globalAlpha=.45;fsT.fillStyle='#ffffff';fsT.fillRect(tx+fw,my,gw-fw,mh);fsT.globalAlpha=1;}
  if(fw>0){fsT.fillStyle=c;fsT.fillRect(tx,my,fw,mh);fsT.fillStyle=fsMix(c,'#ffffff',.5);fsT.fillRect(tx,my,fw,1);fsT.fillStyle=fsMix(c,'#0f0b1e',.3);fsT.fillRect(tx,my+mh-1,fw,1);fsT.fillStyle='#ffffff';fsT.fillRect(tx+fw-1,my,1,mh-1);}
  fsT.fillStyle=hot&&!fl?'#ffffff':'#c9c2e6';for(let y=my;y<my+mh;y+=2)fsT.fillRect(mk8,y,1,1);}   /* the mark: past it, the line is about to go */
/* THE BITE'S "!": it pops out big, settles, bobs, and throws out a ring of sparks */
function fsBang(x,y,t,col){const s=t<.04?1:t<.11?3:2,bob=t>.11?Math.round(Math.sin(t*15)):0,gw=6*s,gh=9*s,bx=Math.round(x-gw/2),by=Math.max(3,Math.round(y-gh)+bob),fl=Math.floor(t*11)%2;
  if(t<.34){const r=Math.round(gh*.5+t*70),cx=bx+gw/2,cy=by+gh/2;fsT.fillStyle=t<.2?'#ffffff':col;for(let i=0;i<8;i++){const a=i*Math.PI/4+.39,ax=Math.round(cx+Math.cos(a)*r),ay=Math.round(cy+Math.sin(a)*r*.8);fsT.fillRect(ax-1,ay-1,2,2);}}
  fsT.fillStyle=fl?'#ffffff':'#0f0b1e';fsT.fillRect(bx-1,by-1,gw+2,gh+2);fsT.fillStyle=col;fsT.fillRect(bx,by,gw,gh);fsT.fillStyle=fsMix(col,'#ffffff',.5);fsT.fillRect(bx,by,gw,s);fsT.fillStyle=fsMix(col,'#0f0b1e',.3);fsT.fillRect(bx,by+gh-s,gw,s);
  fsT.fillStyle='#0f0b1e';fsT.fillRect(bx+2*s,by+s,2*s,4*s);fsT.fillRect(bx+2*s,by+6*s,2*s,2*s);
  fsT.globalAlpha=.5;fsT.fillRect(bx,by+gh+1,gw+1,1);fsT.globalAlpha=1;}
/* is this pixel of water really in sight? it must be water, with nothing between it and the camera */
function fsSee(bx,by){const w=G3?unproj(bx+.5,by+.5,SEA):[bx,by+SEA-MY],x=w[0],z=w[1];if(!waterId(x,z))return false;return!occl(x,SEA+.5,z,-yaw.s*tilt.k,1,yaw.c*tilt.k,300);}
const fsVis=(x,y,z)=>!occl(x-yaw.s*tilt.k*1.5,y+1.5,z+yaw.c*tilt.k*1.5,-yaw.s*tilt.k,1,yaw.c*tilt.k,300);
/* a fish from above, lying flat on the water: its pixels, for 16 ways it can swim. The same body and tail as the game's */
const FS_SH=new Map(),FS_RG=new Map();
function fsShape(s,ang,wig){const q=Math.round(ang/(Math.PI/8))&15,k=s+'|'+q+'|'+wig+'|'+yaw.p.toFixed(2)+'|'+tilt.p.toFixed(2);let o=FS_SH.get(k);if(o)return o;if(FS_SH.size>500)FS_SH.clear();o=[];
  const L=[8,11,15][s],B=[2.1,2.9,3.9][s],R=Math.ceil((L/2+5)*tilt.s),a=q*Math.PI/8,ca=Math.cos(a),sa=Math.sin(a);
  for(let py=-R;py<=R;py++)for(let px=-R;px<=R;px++){const e=px/tilt.s,f=py/tilt.a,dx=yaw.c*e-yaw.s*f,dz=yaw.s*e+yaw.c*f,u=dx*ca+dz*sa,v=-dx*sa+dz*ca,tu=-L/2-u;
    if((u*u)/((L/2)*(L/2))+(v*v)/(B*B)<=1||(tu>-1.5&&tu<4&&Math.abs(v-(wig?1:-1)*tu*.35)<=.6+tu*.75))o.push(px,py);}
  FS_SH.set(k,o);return o;}
/* a ring lying on the water, one pixel thick all the way round */
function fsRing(r){const k=tilt.s/tilt.a,id=r+'|'+k.toFixed(2);let o=FS_RG.get(id);if(o)return o;if(FS_RG.size>300)FS_RG.clear();o=[];const q=(x,y)=>Math.hypot(x,y*k)<=r+.4;for(let y=-r;y<=r;y++)for(let x=-r;x<=r;x++)if(q(x,y)&&!(q(x-1,y)&&q(x+1,y)&&q(x,y-1)&&q(x,y+1)))o.push(x,y);FS_RG.set(id,o);return o;}
/* at night the water things go as dark as the water */
const fsDim=h=>{const k=i=>Math.round(parseInt(h.slice(i,i+2),16)*clamp(DTOP[(i-1)/2]*.8+.2,0,1));return`rgb(${k(1)},${k(3)},${k(5)})`;};
function fsWater(t){const F=FS;fsA.clearRect(0,0,VW,VH);
  for(const s of F.shad){const p=fsProj(s.x,SEA,s.z),x=Math.round(p[0]),y=Math.round(p[1]),X=x-camX,Y=y-camY;if(X<-16||Y<-16||X>VW+16||Y>VH+16)continue;const o=fsShape(s.s,s.a,Math.floor(s.wig)%2);fsA.globalAlpha=.44*s.born;fsA.fillStyle=fsDim('#14296a');
    for(let i=0;i<o.length;i+=2)if(fsSee(x+o[i],y+o[i+1]))fsA.fillRect(X+o[i],Y+o[i+1],1,1);fsA.globalAlpha=1;
    if(FS_L[s.kind].rar==='legendary'&&s.st!=='hook'&&Math.floor(t/140+s.wig)%9===0){const a=x+Math.round(Math.cos(s.wig)*3),b=y+Math.round(Math.sin(s.wig)*2);if(fsSee(a,b)){fsA.fillStyle='#ffe98a';fsA.fillRect(a-camX,b-camY,1,1);}}}
  fsA.fillStyle=fsDim('#d6ecff');for(const r of F.rip){const k=r.t/r.life,o=fsRing(Math.max(2,Math.round(2+k*r.max))),p=fsProj(r.x,SEA,r.z),x=Math.round(p[0]),y=Math.round(p[1]);for(let i=0;i<o.length;i+=2)if((k<=.55||((o[i]+o[i+1])&1))&&fsSee(x+o[i],y+o[i+1]))fsA.fillRect(x+o[i]-camX,y+o[i+1]-camY,1,1);}
  fsA.globalAlpha=.45+.55*DKD;for(const s of F.spl){const p=fsProj(s.x,SEA,s.z),x=Math.round(p[0]),y=Math.round(p[1]);if(fsSplIm.complete&&fsVis(s.x,SEA+3,s.z))fsA.drawImage(fsSplIm,Math.min(4,Math.floor(s.t/.1))*48,0,48,48,x-camX-24,y-camY-28,48,48);}fsA.globalAlpha=1;
  /* where the float will land. Where a bank hides it only every other pixel shows, so you never lose it */
  if(ROD&&F.ph==='charge'&&F.tg){const q=Math.floor(t/120)%2,o=fsRing(5+q),p=fsProj(F.tg[0],SEA,F.tg[1]),x=Math.round(p[0]),y=Math.round(p[1]);fsA.fillStyle=q?'#ffffff':'#8fc4ff';for(let i=0;i<o.length;i+=2)if(((o[i]+o[i+1])&1)||fsSee(x+o[i],y+o[i+1]))fsA.fillRect(x+o[i]-camX,y+o[i+1]-camY,1,1);fsA.fillStyle='#ffffff';fsA.fillRect(x-camX,y-camY,1,1);}}
/* a line of single pixels between two spots in the world; off(k) bends it (pixels down, pixels sideways). What stands in front of it hides it */
function fsLn(A,B,col,off){const a=fsProj(...A),b=fsProj(...B),n=Math.max(2,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])*1.2));let qx=null,qy=null;fsT.fillStyle=col;
  for(let i=0;i<=n;i++){const k=i/n,o=off?off(k):[0,0],x=Math.round(a[0]+(b[0]-a[0])*k+o[0]),y=Math.round(a[1]+(b[1]-a[1])*k+o[1]);if(x===qx&&y===qy)continue;qx=x;qy=y;if(fsVis(A[0]+(B[0]-A[0])*k,A[1]+(B[1]-A[1])*k,A[2]+(B[2]-A[2])*k))fsT.fillRect(x-camX,y-camY,1,1);}}
function fsTop(t){const F=FS;fsT.clearRect(0,0,VW,VH);
  if(ROD){const ft=fsFeet(),px=ft[0]-camX,py=ft[1]-camY,q=fsTip(),tw=fsTipW(q),tx=ft[0]+q[0],ty=ft[1]+q[1],B=F.bob,c=fsCell(),R_='#a36a35',pl=(x0,y0,x1,y1,col)=>{const n=Math.ceil(Math.hypot(x1-x0,y1-y0))||1;fsT.fillStyle=fsDim(col);for(let i=0;i<=n;i++)fsT.fillRect(Math.round(x0+(x1-x0)*i/n)-camX,Math.round(y0+(y1-y0)*i/n)-camY,1,1);};
    if(c===null){const f=facing(me),hx=ft[0]+(f==='front'?-8:f==='back'?8:f==='right'?5:-5),hy=ft[1]-9;pl(hx,hy,tx,ty,'#3a2413');pl(hx+1,hy,tx+1,ty,R_);}
    if(F.ph==='charge'&&F.tg){const g=fsProj(F.tg[0],SEA,F.tg[1]);for(let i=1;i<9;i++){const k=i/9;fsT.fillStyle=i%2?'#8fc4ff':'#ffffff';fsT.fillRect(Math.round(tx+(g[0]-tx)*k)-camX,Math.round(ty+(g[1]-ty)*k-Math.sin(k*Math.PI)*10)-camY,1,1);}}
    if(B&&F.ph!=='fight'){const dip=Math.round(Math.min(2,F.dip)),fly=F.ph==='fly',b=fsProj(B.x,B.y,B.z),dy=fly?0:dip+Math.round(Math.sin(t*.004)*.6),bx=Math.round(b[0])-camX,by=Math.round(b[1])-camY+dy;
      fsLn(tw,[B.x,B.y+2/tilt.b,B.z],'#eef6ff',k=>[0,fly?0:Math.sin(k*Math.PI)*5+dy*k]);
      if(fsVis(B.x,B.y,B.z)){if(dip<2){fsT.fillStyle='#14203c';fsT.fillRect(bx-2,by-3,4,5);fsT.fillStyle='#e4544f';fsT.fillRect(bx-1,by-2,2,2);fsT.fillStyle='#fff';fsT.fillRect(bx-1,by,2,1);}
        else if(F.ph==='bite'){fsT.fillStyle='#ffffff';const z=Math.floor(t/70)%3;fsT.fillRect(bx-2+z,by-1-z,1,1);fsT.fillRect(bx+1-z,by-3+z%2,1,1);}}   /* it has gone under: bubbles where it was */
      if(F.ph==='bite')fsBang(bx,by-16,Math.max(0,(t-(F.bang0||t))/1000),F.cand&&FS_TOUGH[FS_L[F.cand.kind].rar]?'#ff7ac8':'#ffd25e');}   /* yellow, or PINK when what is on the hook is rare or better */
    if(F.ph==='fight'&&F.hook){const h=F.hook,ten=clamp(F.ten,0,1),slack=F.held?0:clamp(1-ten*1.4,0,1),g=fsProj(h.x,SEA,h.z),L=Math.hypot(g[0]-tx,g[1]-ty)||1,bend=F.held?1+Math.round(ten*2.4):0,t0=[q[0]+(g[0]-tx)/L*bend,q[1]+(g[1]-ty)/L*bend+bend*.6],wob=ten>.6?(ten-.6)*4.5:0,ph=t*.045,nx=-(g[1]-ty)/L,ny=(g[0]-tx)/L,sg=ny<0?-1:1;
      if(bend)pl(tx,ty,ft[0]+t0[0],ft[1]+t0[1],R_);   /* the rod's tip bows toward the fish */
      /* the line in a fight: slack it bows, taut it runs straight, and under real strain it buzzes */
      fsLn(fsTipW(t0),[h.x,SEA,h.z],fsTenCol(ten,t),k=>{const e=Math.sin(k*Math.PI),o=sg*(e*slack*6+Math.sin(k*Math.PI*6-ph)*wob*e);return[nx*o,ny*o+e*slack*3.6];});
      const fz=Math.floor(t/80)%3,hx=Math.round(g[0])-camX,hy=Math.round(g[1])-camY;fsT.fillStyle='#ffffff';if(F.burst>0){fsT.fillRect(hx-3+fz,hy-2-fz,1,1);fsT.fillRect(hx+2-fz,hy-3+(fz&1),1,1);}
      fsBar(px,py-68,t);}
    if(F.land&&fsFishIm.complete){const L=F.land,k=Math.min(1,L.t/.6),p=fsProj(L.x0,SEA,L.z0),fx=p[0]-camX+(px-p[0]+camX)*k,fy=p[1]-camY+(py-52-p[1]+camY)*k-Math.sin(k*Math.PI)*30,gx=Math.round(clamp(fx,25,VW-25)),gy=Math.round(Math.max(fy,18));   /* it comes out flapping */
      fsT.save();fsT.translate(gx,0);if(Math.floor(L.t/.08)%2)fsT.scale(-1,1);fsT.drawImage(fsFishIm,L.kind*48,0,48,32,-24,gy-16,48,32);fsT.restore();
      const n={rare:4,epic:6,legendary:9}[L.rar]||0,col=FS_RC[L.rar];for(let i=0;i<n;i++){const a0=Math.floor(t/90+i*2.3)%4;if(a0===3)continue;const a=i*2.39+t*.0016,r=16+((i*7+Math.floor(t/60))%9),sx=gx+Math.round(Math.cos(a)*r*1.2),sy=gy+Math.round(Math.sin(a)*r*.8);fsT.fillStyle=a0===1?'#ffffff':col;fsT.fillRect(sx,sy,1,1);if(a0===1){fsT.fillRect(sx-1,sy,3,1);fsT.fillRect(sx,sy-1,1,3);}}}}
  for(const d of F.dr){const p=fsProj(d.x,SEA+d.h,d.z);fsT.fillStyle=fsDim(d.c);fsT.fillRect(Math.round(p[0])-camX,Math.round(p[1])-camY,d.b,d.b);}
  if(F.fl>0){fsT.globalAlpha=Math.min(.55,F.fl);fsT.fillStyle='rgb('+F.flC+')';fsT.fillRect(0,0,VW,VH);fsT.globalAlpha=1;F.fl=Math.max(0,F.fl-(F.dtl||.016)*2.4);}}
function fsLay(c,on){if(c.on!==on){c.on=on;c.style.display=on?'block':'none';}if(!on)return;if(c.width!==VW||c.height!==VH){c.width=VW;c.height=VH;}if(c.w_!==cv.style.width||c.h_!==cv.style.height){c.w_=c.style.width=cv.style.width;c.h_=c.style.height=cv.style.height;}c.style.transform=cv.style.transform;}
function fsDraw(t){const F=FS,w=!!F.show&&(F.shad.length+F.rip.length+F.spl.length>0||!!ROD),o=!!F.show&&(!!ROD||F.dr.length>0||F.fl>0);fsLay(fsWc,w);fsLay(fsTc,o);if(w)fsWater(t);if(o)fsTop(t);}
{const dp=drawPeople;drawPeople=function(t,rx,ry){dp(t,rx,ry);fsDraw(t);};}

/* ---------- what you caught ---------- */
function fsCard(i,cm){const F=FS,K=FS_L[i],L=F.log[i]||(F.log[i]={n:0,best:0}),isNew=!L.n,rec=!isNew&&cm>L.best&&K.rar!=='junk',[hd,st,h,p]=fsCardE.children,x=st.firstChild.getContext('2d'),tag=st.lastChild;L.n++;L.best=Math.max(L.best,cm);
  x.imageSmoothingEnabled=false;x.clearRect(0,0,96,64);x.drawImage(fsFishIm,i*48,0,48,32,0,0,96,64);st.style.setProperty('--rc',FS_RC[K.rar]);h.textContent=K.name;h.style.color=K.rar==='junk'?'':FS_RC[K.rar];tag.textContent=isNew?'NEW':'RECORD';tag.style.display=isNew||rec?'':'none';
  p.innerHTML=`<b style="color:${FS_RC[K.rar]}">${K.rar.toUpperCase()}</b> · ${cm} cm`;fsCardE.classList.toggle('hot',K.rar==='epic'||K.rar==='legendary');fsCardE.classList.add('on');
  if(K.rar==='epic'||K.rar==='legendary')fsSnd(()=>fsWin(K.rar,.1));else fsSfx(K.rar==='junk'?'nope':K.rar==='rare'?'rare':'prize');}
function fsAgain(){fsCardE.classList.remove('on');fsSfx('click');if(ROD)fsPh('idle');}
document.getElementById('fsAgain').onclick=()=>fsAgain();
{const b=document.getElementById('fsX');b.onclick=()=>{fsSfx('close');fsOff();};addEventListener('load',()=>artBtn(b,'cross'));}

/* ---------- the round button: hold it to cast, tap it on the bite, hold it to reel ---------- */
ACT_ICO.rod=['.......KK.','......KOOK','.....KOKSK','....KOK.S.','...KOK..S.','..KOK...S.','.KOK...KRK','KOK....KWK','KK......K.','..........'];
ACT_ICO.hook=['...KKKK...','..KGGGGK..','..KGYGGK..','..KGYGGK..','..KGGGGK..','...KGGK...','....KK....','...KGGK...','...KGGK...','....KK....'];
const rodAct=()=>({ic:FS.ph==='bite'?'hook':'rod',rod:1,go(){}});   /* go: nothing, the hold does it (fsPush) */
/* last of all the things a button can be for */
ACTS.push(()=>!ROD&&fsFree()&&waterNear()?rodAct():null);

{const o='2px 0 #0f0b1e,-2px 0 #0f0b1e,0 2px #0f0b1e,0 -2px #0f0b1e,2px 2px #0f0b1e,-2px 2px #0f0b1e,2px -2px #0f0b1e,-2px -2px #0f0b1e,0 4px #0f0b1e',s=document.createElement('style');s.textContent=`
.fishing #goBuild,.fishing #talkCap{display:none!important}#act{touch-action:none}
#fsLine{position:fixed;left:0;right:0;bottom:calc(176px + env(safe-area-inset-bottom));z-index:5;text-align:center;font-size:21px;font-weight:700;letter-spacing:.5px;padding:0 10px;pointer-events:none;text-shadow:${o}}
#fsToast{position:fixed;left:50%;top:calc(118px + env(safe-area-inset-top));z-index:9;width:max-content;max-width:calc(100% - 40px);font-size:18px;font-weight:700;line-height:1.2;text-align:center;color:#ffd9d6;background:#0b0918f0;border:3px solid #e4544f;border-radius:6px;box-shadow:0 0 0 3px #0b0918,0 5px 0 #0009;padding:4px 12px 6px;opacity:0;transform:translate(-50%,10px);transition:opacity .22s ease-out,transform .22s ease-out;pointer-events:none}#fsToast.on{opacity:1;transform:translate(-50%,0)}
#fsCard{position:fixed;left:50%;top:46%;transform:translate(-50%,-50%);width:290px;padding:12px 14px 14px;display:none;z-index:8;text-align:center}#fsCard.on{display:block}
#fsCard .hd{display:flex;align-items:center;justify-content:space-between;margin-bottom:18px}#fsCard .hd b{font-size:22px;color:#ffd25e;text-shadow:0 2px 0 #0f0b1e}
#fsCard .st{position:relative;width:240px;margin:0 auto 10px;padding:14px 0;border:3px solid var(--rc);border-radius:6px;background:#2b4f9c;box-shadow:inset 0 0 0 3px #1a1430}#fsCard .st canvas{display:block;width:192px;height:128px;margin:0 auto}
#fsCard .st i{position:absolute;right:-9px;top:-5px;background:#e4544f;color:#fff;border:2px solid #0f0b1e;border-radius:5px;font-style:normal;font-size:14px;font-weight:700;padding:3px 7px 4px;transform:rotate(6deg)}#fsCard,#fsLine,#fsToast{font-variant-ligatures:none;font-feature-settings:"liga" 0}
#fsCard .fsW{display:flex;justify-content:center;align-items:center;gap:5px;margin-top:8px}#fsCard.on{box-shadow:0 0 0 200vmax rgba(6,4,18,.55)}#fsCard h3{margin:0 0 8px;font-size:22px;text-shadow:0 2px 0 #0f0b1e}#fsCard p{margin:0 0 14px;font-size:17px}
#fsAgain{width:100%;height:48px;font-size:21px;color:#181425;background:#ffd25e;border:3px solid #181425;box-shadow:inset 0 3px 0 #ffe797,inset 0 -6px 0 #d39b2a;padding-bottom:4px}#fsAgain:active{transform:translateY(2px);box-shadow:inset 0 3px 0 #ffe797,inset 0 -3px 0 #d39b2a}
#fsCard.on .st{animation:fsDrop .42s both}#fsCard.on.hot .st{animation:fsDrop .42s both,fsGlow .24s .42s 4 both}
@keyframes fsDrop{0%{transform:translateY(-24px);animation-timing-function:steps(1,end)}15%{transform:translateY(-12px);animation-timing-function:steps(1,end)}30%{transform:translateY(0);animation-timing-function:steps(1,end)}45%{transform:translateY(4px);animation-timing-function:steps(1,end)}62%{transform:translateY(-2px);animation-timing-function:steps(1,end)}80%,100%{transform:translateY(0)}}
@keyframes fsGlow{0%,49%{box-shadow:inset 0 0 0 3px #1a1430,0 0 0 3px #fff}50%,100%{box-shadow:inset 0 0 0 3px #1a1430,0 0 0 3px var(--rc)}}
@media (max-height:480px){#fsLine{bottom:calc(16px + env(safe-area-inset-bottom));padding:0 120px;font-size:20px}#fsToast{top:calc(14px + env(safe-area-inset-top))}#fsCard{top:50%;padding:8px 14px 12px}#fsCard .hd{margin-bottom:12px}#fsCard .st{padding:8px 0;margin-bottom:8px}#fsCard .st canvas{width:144px;height:96px}#fsCard h3{margin-bottom:6px}#fsCard p{margin-bottom:10px}}`;document.head.append(s);}
