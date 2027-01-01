/* MAFIA 2 island builder test: SOUND.
   Real recordings (sfx/, made by mafia2-art/sfx/make_sfx.py from free ones; SOURCES.md there says whose). all.mp3 is every short sound in a row, all.json says where each one is.
   Every sound has a few takes and never plays the same one twice running; each time it is a hair higher or lower. Things that happen somewhere are quieter and duller the further off they are, and come from their side.
   The made-up beeps in play.js are only there until the files have come down. NO TYRE SCREECH, ever (his call) */
const SND={raw:{},map:null,buf:null,off:0,last:{},at:{},n:0,loop:{},wait:{}},SFXD='island/sfx/';
/* HOW LOUD each one comes out, in dB (his rule, 22 Dec 2026: never too loud, well tuned). Every take has been measured (the third number in all.json), so this is what you hear, whatever the recording was like.
   The game's own footstep is about -36. Everyday things sit around it, breaking things above it, and only a real smash gets near -20 */
const LOUD={place_wood:-31,place_stone:-31,place_leaf:-34,place_earth:-31,place_glass:-34,place_metal:-34,break_wood:-29,break_stone:-29,break_leaf:-32,break_earth:-30,break_glass:-32,break_metal:-32,
  fence:-24,fence_more:-30,wood_hit:-26,wood_big:-24,metal_hit:-28,metal_big:-25,stone_hit:-25,crash:-21,glass:-30,pot:-28,bush:-30,plant:-37,tree_crack:-26,tree_fall:-24,body:-27,tap_wood:-38,tap_metal:-39,tap_stone:-38,tap_leaf:-40,tap_earth:-39,tap_glass:-40,
  car_open:-33,car_shut:-29,car_start:-32,horn:-28,horn_bus:-27,bus_open:-32,bus_shut:-31,bus_air:-35,door_open:-31,door_shut:-30,locked:-32,tab:-37,pick:-36,turn:-36,undo:-35,redo:-35,bad:-35,coins:-30,bought:-31,switch:-35,splash:-26,boost:-34,
  /* going all the time */engine:-31,day:-49,night:-56,water:-46,can:-41},lin=d=>Math.pow(10,d/20),loopVol=n=>lin(LOUD[n]-((SND.map&&SND.map.loops||{})[n]??-20));
(()=>{/* inside the game: first the place itself, then its sounds (1.6 MB), and never the same ones twice */const go=()=>{const g=f=>fetch(SFXD+f+(window.HOSTQ?'?v='+VER_:''),window.HOSTQ?undefined:{cache:'no-cache'}).then(r=>{if(!r.ok)throw f;return r;});g('all.json').then(r=>r.json()).then(j=>{SND.map=j;}).catch(()=>{});for(const n of['all','engine','day','night','water','can'])g(n+'.mp3').then(r=>r.arrayBuffer()).then(b=>{SND.raw[n]=b;if(AC)unpack();}).catch(()=>{});};if(!window.HOSTQ)go();else{const t=setInterval(()=>{if(typeof HOST!=='undefined'&&HOST&&HOST.ready&&HOST.full){clearInterval(t);setTimeout(go,900);}},250);}})();
/* a file can only be unpacked once there has been a tap, which is when a page may make sound at all */
function unpack(){for(const n in SND.raw){const b=SND.raw[n];delete SND.raw[n];new Promise((a,e)=>AC.decodeAudioData(b,a,e)).then(d=>{if(n!=='all'){SND.loop[n]=d;return;}
    /* the file opens with a click at a tenth of a second: how late it is here is how far this phone's decoder shifted everything */
    const c=d.getChannelData(0),m=Math.floor(d.sampleRate*.24);let i=0;while(i<m&&Math.abs(c[i])<.3)i++;SND.off=i<m?i/d.sampleRate-.1:0;SND.buf=d;}).catch(()=>{});}}
{const a0=audio;audio=()=>{const was=AC,r=a0();if(r&&!was){/* one gentle limiter at the end, so a big smash is big and never crackles */const l=AC.createDynamicsCompressor();l.threshold.value=-8;l.knee.value=0;l.ratio.value=12;l.attack.value=.003;l.release.value=.18;const back=AC.createGain();back.gain.value=lin(-8*(1-1/12)*.6);/* a limiter turns everything up by itself; this turns it back */SND.out=AC.createGain();SND.out.connect(l);l.connect(back);back.connect((ACOUT||AC.destination));unpack();}return r;};}
const ears=()=>DRV||me;
/* n: which. o: vol, rate, x and z (where it happens), wait (seconds), take */
function snd(n,o){if(n.startsWith('step_'))return gameStep(n,o);if(!AC||!SND.buf||!SND.map)return false;const L=SND.map[n];if(!L)return false;o=o||{};const now=performance.now();if(now-(SND.at[n]||-99)<(o.wait?0:28)||SND.n>26)return true;
  let v=o.vol??1,pan=0,far=0;if(o.x!==undefined){const e=ears(),dx=o.x-e.x,dz=o.z-e.z,d=Math.hypot(dx,dz);if(d>460)return true;far=d/460;v*=(1-far)*(1-far);pan=clamp((yaw.c*dx+yaw.s*dz)/260,-.75,.75);}if(v<.004)return true;SND.at[n]=now;
  let k=o.take??Math.random()*L.length|0;if(o.take===undefined&&L.length>1&&k===SND.last[n])k=(k+1)%L.length;SND.last[n]=k;
  try{const[s,d,l_]=L[k],t=AC.currentTime+(o.wait||0),q=AC.createBufferSource(),g=AC.createGain(),r=(o.rate||1)*(.97+Math.random()*.06);q.buffer=SND.buf;q.playbackRate.value=r;g.gain.value=v*lin((LOUD[n]??-32)-l_);q.connect(g);let e=g;
    if(far>.12){const f=AC.createBiquadFilter();f.type='lowpass';f.frequency.value=900+13000*Math.pow(1-far,3);e.connect(f);e=f;}if(pan&&AC.createStereoPanner){const p=AC.createStereoPanner();p.pan.value=pan;e.connect(p);e=p;}e.connect(SND.out);SND.n++;q.onended=()=>{SND.n--;e.disconnect();};q.start(t,Math.max(0,s+SND.off),d);}catch(e){}return true;}

/* bits coming down: a few of them heard, never a rattle of all of them */
let tapN=0;function tapSnd(n,o){const t=performance.now();if(t<tapN)return;tapN=t+110+Math.random()*130;snd(n,o);}
/* ---------- blocks and buttons ---------- */
{const s0=sfx;let run=0,rt=0;sfx=(kind,mat)=>{if(!AC)return;if(kind==='step')return foot(me,1);if(!SND.buf||!SND.map)return s0(kind,mat);
  if(kind==='place'){/* quick ones one after another climb a little */const n=performance.now();run=n-rt<650?run+1:0;rt=n;snd('place_'+(mat||'wood'),{rate:Math.pow(2,SCALE[run%SCALE.length]/60)});}
  else if(kind==='break')snd('break_'+(mat||'wood'));else snd(kind);};}
/* ---------- feet ---------- THE GAME'S OWN WALKING SOUNDS (his ask, 22 Dec 2026): the same recipes, numbers and loudness as SFX.step_* in index.html. Change them there and here together */
let feetOut=null;const STEPS={grass(T,H){H(.2,.06,'lowpass',3200,.045);H(.16,.045,'bandpass',900,.04);},stone(T,H){T(105,62,.055,.14);H(.022,.06,'bandpass',1200);},snow(T,H){H(.2,.11,'lowpass',1300,.045);},wood(T,H){T(150,95,.06,.1);H(.03,.03,'lowpass',600);},wade(T,H){H(.16,.045,'bandpass',1300,.02);T(300,560,.05,.02);}};
function gameStep(n,o){const f=STEPS[n.slice(5)];if(!AC||!f)return false;o=o||{};let v=o.vol??1;if(o.x!==undefined){const e=ears(),d=Math.hypot(o.x-e.x,o.z-e.z);v*=Math.max(0,1-d/300)**2;}if(v<.02)return true;
  try{if(!feetOut){feetOut=AC.createGain();feetOut.gain.value=.5;feetOut.connect((ACOUT||AC.destination));}const t=AC.currentTime;
    f((a,b,dur,vol)=>{const s=AC.createOscillator(),g=AC.createGain();s.type='triangle';s.frequency.setValueAtTime(a,t);s.frequency.exponentialRampToValueAtTime(b,t+dur);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol*v,t+.006);g.gain.exponentialRampToValueAtTime(.0008*v,t+dur);s.connect(g);g.connect(feetOut);s.start(t);s.stop(t+dur+.02);},
      (dur,vol,type,hz,att)=>{const s=AC.createBufferSource(),g=AC.createGain(),q=AC.createBiquadFilter();s.buffer=noiseBuf;q.type=type;q.frequency.value=hz;if(att){g.gain.setValueAtTime(.0008*v,t);g.gain.linearRampToValueAtTime(vol*v,t+att);}else g.gain.setValueAtTime(vol*v,t);g.gain.exponentialRampToValueAtTime(.0008*v,t+dur);s.connect(q);q.connect(g);g.connect(feetOut);s.start(t,Math.random()*.5,dur+.02);});}catch(e){}return true;}
/* the subtitles' tick: the game's own (SFX.type in index.html), same recipe and loudness */
function talkTick(){if(!AC||AC.state!=='running')return;try{if(!feetOut){feetOut=AC.createGain();feetOut.gain.value=.5;feetOut.connect((ACOUT||AC.destination));}const t=AC.currentTime,o=AC.createOscillator(),g=AC.createGain();
  o.type='square';o.frequency.value=TALK&&TALK.low?150:760;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.06,t+.006);g.gain.exponentialRampToValueAtTime(.0008,t+.024);o.connect(g);g.connect(feetOut);o.start(t);o.stop(t+.044);}catch(e){}}
/* what they are walking on */
const GROUND={},nm=id=>(ITEMS[ITEM_OF[id]]||ITEMS[ITEM_OF[baseOf(id)]]||{}).n||'';function groundOf(p){if(p.y===WADE)return'wade';const x=Math.floor(p.x)>>4,z=Math.floor(p.z)>>4;let y=Math.max(0,Math.round(p.y)-1>>4),id=at(x,y,z);const top=at(x,y+1,z);if(top&&/carpet|rug/i.test(nm(top)))id=top;if(!id)return'grass';if(GROUND[id])return GROUND[id];const n=nm(id),m=(M[id]||{}).mat;
  return GROUND[id]=/carpet|rug/i.test(n)?'wood':/snow/i.test(n)?'snow':m==='wood'?'wood':m==='earth'||m==='leaf'?'grass':'stone';}
/* 1 Jan 2027 (his ask: "make footsteps match the foot placement"): is it time for p's next step? When p is drawn with moving legs (moves.js) the answer is the foot itself touching the ground; else the old clock (k = where it is kept, gap = seconds) */
function stepNow(p,dt,k,gap){let F=null;try{F=window.MOVE3&&MOVE3.foot?MOVE3.foot(p):null;}catch(e){}if(F){p[k]=gap;if(p.stepN===F.n)return false;p.stepN=F.n;return performance.now()-F.t<160;}if((p[k]=(p[k]??gap)-dt)>0)return false;p[k]=gap;return true;}
function foot(p,v){if(!AC)return;const o={vol:v===undefined?1:v};if(p!==me){o.x=p.x;o.z=p.z;}try{snd('step_'+groundOf(p),o);}catch(e){}}

/* ---------- doors, cars, the bus ---------- */
creak=open=>{snd(open?'door_open':'door_shut');};
thunk=()=>{snd('step_wood',{vol:1.3});};
carDoor=(out)=>{if(out){snd('car_open');snd('car_shut',{wait:.42});}else{snd('car_open',{vol:.8});snd('car_shut',{wait:.3});snd('car_start',{wait:.42,take:0});}};
honk=(big,v)=>{const o=v?{x:v.x,z:v.z}:{};if(big)snd('horn_bus',o);else{o.take=Math.random()<.5?0:1;snd('horn',o);}};
busDoors=(b,open)=>snd(open?'bus_open':'bus_shut',{x:b.x,z:b.z});busAir=b=>snd('bus_air',{x:b.x,z:b.z});
/* A MOTOR is a real engine going round and round, faster for higher. ENG_HZ is the note that plays it as it was recorded. m.o, m.q and m.g are set from outside just like the made-up one's */
const ENG_HZ=70;
{const m0=motor;motor=()=>{const b=SND.loop.engine;if(!b)return m0();const s=AC.createBufferSource(),q=AC.createBiquadFilter(),g=AC.createGain();s.buffer=b;s.loop=true;s.loopStart=.12;s.loopEnd=.12+6.8;q.type='lowpass';q.frequency.value=400;g.gain.value=0;s.connect(q);q.connect(g);g.connect(SND.out);s.start(0,Math.random()*5+.2);return{s,q,g,real:1};};
  setMotor=(m,f,v,q)=>{if(!m.real&&SND.loop.engine)swap(m);const n=AC.currentTime;if(m.real){m.s.playbackRate.setTargetAtTime(clamp(f/ENG_HZ,.5,2.9),n,.05);m.q.frequency.setTargetAtTime(q*2.4,n,.08);m.g.gain.setTargetAtTime(v*10*loopVol('engine'),n,.08);}else{m.o.frequency.setTargetAtTime(f,n,.06);m.o2.frequency.setTargetAtTime(f*.502,n,.06);m.q.frequency.setTargetAtTime(q,n,.08);m.g.gain.setTargetAtTime(v,n,.09);}};
  /* the file has come down: the made-up motor hands over */
  function swap(m){try{m.o.stop();m.o2.stop();m.g.disconnect();}catch(e){}Object.assign(m,motor());}}

/* ---------- the air ---------- birds by day, crickets by night, the watering can, and all of it muffled indoors */
const AIR={};
function airLoop(n,sec){const b=SND.loop[n];if(!b)return null;if(AIR[n])return AIR[n];const s=AC.createBufferSource(),q=AC.createBiquadFilter(),g=AC.createGain();s.buffer=b;s.loop=true;s.loopStart=.12;s.loopEnd=.12+sec;q.type='lowpass';q.frequency.value=16000;g.gain.value=0;s.connect(q);q.connect(g);g.connect(SND.out);s.start(0,.12+Math.random()*(sec-1));return AIR[n]={s,q,g};}
/* the crickets sing in bursts, never all night long (his words: "randomise the times you can hear the crickets, its too constant"). A burst is 3 to 9 seconds, some louder than others, then 9 to 40 seconds of nothing */
const CHIRP={on:0,till:0,v:0};
function chirp(n){const c=CHIRP;if(n>=c.till){c.on=c.on?0:1;c.v=c.on?.45+Math.random()*.55:0;c.till=n+(c.on?3+Math.random()*6:9+Math.random()*Math.random()*31);}return c.v;}
let airT=0;function airStep(dt){if(!AC||(airT-=dt)>0)return;airT=.2;try{const n=AC.currentTime,day=clamp(((Ucur&&Ucur.kd)-.5)/.4,0,1),inn=ROOM?1:0,set=(l,v)=>{if(l){l.g.gain.setTargetAtTime(v*(inn?.4:1),n,.7);l.q.frequency.setTargetAtTime(inn?700:16000,n,.3);}};
  set(airLoop('day',44),day*loopVol('day'));set(airLoop('night',22),(PLC.in?0:1-day)*chirp(n)*loopVol('night'));
  /* a watering can near you; on an island, the sea */
  let w=0,p_=null;if(typeof FOLK!=='undefined')for(const p of FOLK)if(p.pour&&!p.off&&!ROOM){const d=Math.hypot(p.x-ears().x,p.z-ears().z);w=Math.max(w,(1-d/200)**1.5||0);}const C_=airLoop('can',6);if(C_)C_.g.gain.setTargetAtTime(w*loopVol('can'),n,w?.09:.16);
  if(!LAND&&!TOWN||PLC.sea){const W_=airLoop('water',7);if(W_){W_.g.gain.setTargetAtTime(loopVol('water')*(1+.5*Math.sin(n*.55))*(inn?.4:1),n,.6);W_.q.frequency.setTargetAtTime(inn?500:1500,n,.3);}}}catch(e){}}
