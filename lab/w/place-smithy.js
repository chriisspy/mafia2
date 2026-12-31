/* MAFIA 2 island builder test: inside THE ARMORY, in 3D (22 Dec 2026, three trades since 31 Dec), ?town=smithy. The bowyer on the left, the armorer in the middle, the Blacksmith on the right; mafia2-art/town3d/make_int_armory.py makes the room, prarms.js what hangs in it.
   The smith is the game's own (assets/final/smith/work.png): he stands behind his counter, and between customers he works the way he does in the game: the forge, the water, the anvil, and back.
   A, B: a spot of his picture (its x and y) as a spot in the world. Nothing here pays or costs anything */
const SMX=134,SMZ=500,smAt=(x,z)=>[x+SMX,z+SMZ],SM3={hot:0,air:0};
HERE_.build=()=>{[me.x,me.z]=smAt(234,214);me.y=groundAt(me.x,me.z,20);me.hx=0;me.hz=-1;reshapeAll();cabinsInit();};
WAYS.smithy=[['south',()=>Math.abs(me.x-SMX-234)<14&&me.z>SMZ+231,0,1]];
ARRIVE.smithy={south:[SMX+234,SMZ+237,0,-1,30]};

/* ---------- fire, sparks, steam ---------- */
const smSpark=(x,y,z,n,up,o)=>{for(let k=0;k<n&&!blk();k++){const a=Math.random()*6.283,r=16+Math.random()*46;bit(x,y,z,{vx:Math.cos(a)*r,vy:up*(.4+Math.random()*.8),vz:Math.sin(a)*r,g:190,l:.3+Math.random()*.35,f:.15,em:1,c:Math.random()<.4?[255,246,190]:[255,176,72],...o});}};
const smSteam=(x,y,z)=>bit(x+(Math.random()-.5)*14,y,z+(Math.random()-.5)*8,{vy:15+Math.random()*12,vx:(Math.random()-.5)*5,l:1.1+Math.random()*.5,f:.8,s:2,grow:2,soft:1,mix:.5,c:[226,234,244]});
function smFire(dt){if(blk())return;const h=1+SM3.hot*2.2;SM3.hot=Math.max(0,SM3.hot-dt*.7);const[x,z]=smAt(483,98);
  /* flames licking behind the bars, and embers that ride up the chimney */
  if(Math.random()<dt*26*h)bit(x+(Math.random()-.5)*32,42+Math.random()*8,z+4+Math.random()*7,{vy:16+Math.random()*18*h,vx:(Math.random()-.5)*8,l:.32+Math.random()*.3,f:.3,s:2,em:1,bias:10,c:Math.random()<.35?[255,232,150]:Math.random()<.6?[255,170,70]:[240,110,50]});
  if(Math.random()<dt*2.2*h)bit(x+(Math.random()-.5)*28,46,z+14,{vy:18+Math.random()*16,vx:(Math.random()-.5)*12,vz:6+Math.random()*8,g:-4,l:.8+Math.random()*.7,f:.4,em:1,c:[255,190,90]});}

/* ---------- him ---------- */
const SM_HOME=smAt(380,117),SM_WORK=[
  {to:[[431,117],[433,134],[483,134]],face:[0,-1],t:7,do(p,dt){const k=p.wt%3;p.fr=k<2.1?'pour_back_'+Math.min(7,k/2.1*8|0):'back';if(k>1&&k<1.4)SM3.hot=1;}},
  {to:[[498,146],[505,160]],face:[0,1],t:5,do(p,dt){const k=p.wt%5;p.fr=k<1.6?'pour_front_'+Math.min(7,k/1.6*8|0):'front';if(k>.8&&k<3.4&&seen(p.x,p.z)&&Math.random()<dt*22){const[x,z]=smAt(505,180);smSteam(x,40,z);}if(k>.8&&!p.hiss){p.hiss=1;snd('splash',{vol:.3,rate:1.5,x:p.x,z:p.z});}}},
  {to:[[478,152],[421,154],[421,170]],face:[1,0],t:11,do(p,dt){const k=p.wt%1.15,f=Math.min(7,k/.8*8|0);p.fr=k<.8?'hammer_'+f:'right';if(f===4&&!p.hitn){p.hitn=1;const[x,z]=smAt(443,179);if(seen(p.x,p.z))smSpark(x,34,z,9,70);snd('metal_hit',{x,z,vol:.5,rate:1.25});}if(f<3||k>.8)p.hitn=0;}},
  {to:[[425,154],[431,146],[431,117],[380,117]],face:[0,1],t:0}];
/* the way the hammer swings is to the right of the picture, whatever way the camera looks */
JOBS.smithy=(p,dt)=>{p.fr=null;const o=Math.hypot(me.x-p.x,me.z-p.z);
  if(p.stage===undefined){p.post=1;if(o<70&&Math.abs(me.x-p.x)<60)lookAt(p,me);else{p.hx=0;p.hz=1;}if(o>=50)p.rest-=dt;if(p.rest<0){p.stage=0;p.way=SM_WORK[0].to.map(q=>smAt(...q));p.wt=0;}return;}
  p.post=0;const s=SM_WORK[p.stage];if(p.way.length){walkBody(p,dt,34);if(p.way.length)return;p.wt=0;p.hiss=0;}
  if(p.stage<3){p.hx=s.face[0];p.hz=s.face[1];p.wt+=dt;s.do(p,dt);if(p.wt<s.t)return;p.fr=null;p.stage++;p.way=SM_WORK[p.stage].to.map(q=>smAt(...q));return;}
  p.stage=undefined;p.rest=16+Math.random()*12;p.hx=0;p.hz=1;};
HERE_.folk=()=>{FOLK_OUT.smith=[-1,2];LINES.smith=[["Pick's blunt already?","It's the rock's fault. It's always the rock's fault."],["Hank says nails cost too much.","Hank can make his own nails, then."],["Mind the forge. It's hot.","You'd think I wouldn't have to say that."],["That's a gold one, top of the board. Don't touch it.","You touched it. I saw."],["Bring me gold and I'll make you something of it.","Mostly coins. People like coins."],["Hammer's older than I am.","New head. New handle. Same hammer."]];
  const p=addFolk('smith',...SM_HOME,'smithy');p.post=1;p.desk=true;p.rest=9;p.sp=34;};

/* ---------- what you can use ---------- */
Object.assign(ACT_ICO,{smhit:ICO0_HAMMER(),smair:['...KK.....','..KOOKK...','.KOOOOOKK.','KOOoOoOOOK','KOoOoOoOK.','KOOoOoOOOK','.KOOOOOKK.','..KOOKK...','...KK.....','..........'],smgrind:['...KKKK...','..KSSSSK..','.KSWWSSSK.','KSWSSSSsSK','KSWSKKSsSK','KSSSKKSsSK','KSSSSSssSK','.KSsssssK.','..KSSSsK..','...KKKK...']});
function ICO0_HAMMER(){return['..........','.KKKKKKKK.','KWWWWWWWSK','KSSSSSSSsK','.KKKOoKKK.','...KOoK...','...KOoK...','...KOoK...','...KOoK...','...KKKK...'];}
const smFace=(x,z)=>{const q=smAt(x,z);lookAt(me,{x:q[0],z:q[1]});};
SPOTS.smithy=[
  [...smAt(446,180),30,'smhit',()=>{if(USE_T.clink)return;smFace(446,180);const[x,z]=smAt(444,179);let k=0,t=0;forA('clink',.95,dt=>{t-=dt;if(t<=0&&k<3){t=.32;k++;smSpark(x,34,z,k===3?16:8,80);snd('metal_hit',{vol:k===3?.6:.4,rate:1.15+k*.07});buzz(8);cam.kick.v+=k===3?14:7;}});}],
  [...smAt(420,104),30,'smair',()=>{if(USE_T.puff)return;smFace(428,95);let k=0,t=0;forA('puff',1.5,dt=>{t-=dt;if(t<=0&&k<2){t=.75;k++;SM3.hot=1.6;snd('bus_air',{vol:.35,rate:.9});const[x,z]=smAt(483,104);smSpark(x,46,z+4,14,60,{g:-10,l:.9});}});}],
  [...smAt(360,202),32,'smgrind',()=>{if(USE_T.grind)return;smFace(360,202);const[x,z]=smAt(353,209);let t=0,s=0;forA('grind',1.7,dt=>{t-=dt;s-=dt;if(s<=0&&!blk()){s=.03;for(let i=0;i<2;i++)bit(x,46,z,{vx:-26-Math.random()*44,vy:16+Math.random()*34,vz:8+Math.random()*20,g:170,l:.35+Math.random()*.25,f:.15,em:1,c:Math.random()<.4?[255,250,206]:[255,190,84]});}if(t<=0){t=.13;snd('tap_metal',{vol:.6,rate:1.7+Math.random()*.2});}});}],
  [...smAt(505,180),30,'water',()=>{smFace(505,180);const[x,z]=smAt(505,180);snd('splash',{vol:.26,rate:1.25});for(let k=0;k<12&&!blk();k++)bit(x+(Math.random()-.5)*14,39,z+(Math.random()-.5)*10,{vx:(Math.random()-.5)*26,vy:26+Math.random()*30,vz:(Math.random()-.5)*20,g:190,l:.5,c:[160,206,240]});}],
  [...smAt(483,122),32,'fire',()=>{smFace(483,110);SM3.hot=1.4;snd('place_wood',{vol:.5});const[x,z]=smAt(483,110);smSpark(x,48,z,12,60,{g:-10,l:.8});}]];
/* no fireflies in a room (render.js makes them wherever it is dark) */
/* over the counter: he is a little further off than other people */
ACTS.splice(1,0,()=>{const p=FOLK[0];if(!p||p.off||!p.post||Math.abs(me.x-p.x)>46||me.z-p.z<28||me.z-p.z>52)return null;return{ic:'talk',go:()=>{lookAt(me,p);lookAt(p,me);p.rest=Math.max(p.rest,5);say(p,LINES.smith[p.said++%LINES.smith.length]);}};});
/* ---------- the two wheels of candles, and what hangs on the walls when the page is by itself (in the game the game says it: w3arms.js) ---------- */
const SM_CANDLE=[];for(const[x,z]of[[157,90],[310,90]])for(let k=0;k<6;k++)SM_CANDLE.push([Math.round(x+Math.cos(k*1.047+.26)*7.4)+.5,z+Math.round(Math.sin(k*1.047+.26)*7.4)+.5]);
function smCandles(dt){if(blk())return;for(const[a,b]of SM_CANDLE)if(Math.random()<dt*9){const[x,z]=smAt(a,b);bit(x,67,z,{vy:5+Math.random()*5,vx:(Math.random()-.5)*2,l:.18+Math.random()*.2,f:.1,em:1,c:Math.random()<.5?[255,232,150]:[255,190,90]});}}
const SM_HANG={sw:[173,182,191,200,208].map((x,i)=>['awsw'+(i+1),x,79,33]),bw:[66,86,106,126].map((x,i)=>['awbw'+(i+1),x+3,80,39]),arm:[248,268,288].map((x,i)=>['awarm'+(i+1),x+.5,99.5,14])};
function smHang(){if(window.HOSTQ)return;const B=[],n=+((location.search.match(/[?&]own=(\d)/)||[])[1]||2);for(const k in SM_HANG)SM_HANG[k].forEach(([m,x,z,y],i)=>{const q=smAt(x,z);B.push({m,x:q[0],y:16+y,z:q[1],key:m,tint:i<n?null:[26,18,34,.74]});});PR3.frame(B,[],[],[]);}
HERE_.step=dt=>{smFire(dt);smCandles(dt);smHang();for(let i=parts.length;i--;)if(parts[i].life)parts.splice(i,1);};
/* the floor is flat: nothing that stands on it is climbed (the near walls are low, and a small box would be a step up to them) */
{const t=tryMove;tryMove=(nx,nz)=>{const[x,y,z]=[me.x,me.y,me.z];if(!t(nx,nz))return false;if(me.y>y+2){me.x=x;me.y=y;me.z=z;return false;}return true;};}
