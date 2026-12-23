/* MAFIA 2 island builder test: inside the Midnight Bus in 3D (22 Dec 2026), ?town=bus. mafia2-art/town3d/make_int_bus.py makes it out of his own pictures (the bus, the seats, the lanterns).
   Here: the benches you can sit on, the driver's place with its horn, somebody's case, and the lantern that will not stay lit. It does not go anywhere: the ride and the ghosts are the game's own. */
const MB_={lit:1,t:4,n:0,said:0,lamp:[400,641],seats:[]};
for(let r=0;r<5;r++)for(const x of[336,358,442,464])if(!(r===3&&x===336))MB_.seats.push([x,535+33*r]);
const mbSit=(x,y,z,drv)=>{if(SIT||TRIP)return;const i=ci(x>>4,1,z>>4);SIT={i,id:WS[i],x:(x-8)/16,y:1,z:(z-8)/16,fx:0,fz:1,drv,from:[me.x,me.y,me.z],t:0,to:[x,y-3,z]};me.walk=false;me.hx=0;me.hz=1;snd('step_wood',{});};
const mbSeat=()=>{let b=null,bd=25;for(const q of MB_.seats){const d=Math.hypot(q[0]-me.x,(q[1]+3-me.z)*1.15);if(d<bd){bd=d;b=q;}}return b;};
/* in the real game the lanterns die one after the other on the ride (next.js) */
if(window.HOSTQ)HERE_.game=s=>{MB_.off=s.a+s.b<1;[[400,559,s.a],[400,641,s.b]].forEach(([x,z,on])=>{const L=LIGHTS.filter(l=>l[0]===x&&l[2]===z&&l[3]!==(on?165:20));if(L.length)V3.patch([x-8,40,z-8,x+8,80,z+8,165],()=>{for(const l of L)l[3]=on?165:20;V3.touch(false);});});};
const mbBlink=n=>{MB_.n=n;MB_.t=0;};
/* the lantern goes low for a moment: only the picture round it is done again */
function mbLamp(on){if(on===MB_.lit)return;MB_.lit=on;const[x,z]=MB_.lamp;V3.patch([x-8,40,z-8,x+8,80,z+8,165],()=>{for(const l of LIGHTS)if(l[0]===x&&l[2]===z)l[3]=on?165:58;V3.touch(false);});}
ACT_ICO.mbhorn=['.......KK.','.....KKYYK','KKKKKYYYYK','KGGGYYYYYK','KGGGYYYYYK','KGGGYYYYYK','KKKKKYYYYK','.KRK.KKYYK','.KRRK..KK.','..KK......'];
ACT_ICO.mbcase=['..........','...KKKK...','..KK..KK..','.KKKKKKKK.','KOOGOOGOOK','KOOGOOGOOK','KKKKGGKKKK','KOOGOOGOOK','KOOGOOGOOK','.KKKKKKKK.'];
ACT_ICO.mblever=['......KRRK','......KRRK','.....KWKK.','.....KWK..','....KWK...','....KWK...','...KWK....','..KKKKK...','.KSSSSSK..','.KKKKKKK..'];
ACT_ICO.mbbox=['..........','.KKKKKKKK.','.KGGGGGGK.','.KGKKKKGK.','.KGGGGGGK.','.KOOOOOOK.','.KOOYYOOK.','.KOOOOOOK.','.KKKKKKKK.','...KSSK...'];
ACTS.unshift(()=>SIT&&SIT.drv&&SIT.t>.5?{ic:'mbhorn',go:()=>{snd('horn_bus',{vol:.3,rate:.8});buzz(20);cam.kick.v+=5;mbBlink(3);if(!MB_.said++)say(null,['Nobody was in the way. It felt right.']);}}:null);
ACTS.push(()=>{if(SIT||Math.hypot(me.x-345,me.z-690)>27)return null;return{ic:'sit',go:()=>{mbSit(345,46,684,1);if(!MB_.d){MB_.d=1;say(null,['The seat is warm.']);}}};});
ACTS.push(()=>{const q=SIT?null:mbSeat();return q?{ic:'sit',go:()=>mbSit(q[0],44,q[1])}:null;});
SPOTS.bus=[[432,692,21,'mbbox',()=>{lookAt(me,{x:436,z:689});snd('tap_metal',{vol:.6});say(null,['Exact fare only. It doesn\'t say how much.']);}],[329,634,24,'mbcase',()=>{lookAt(me,{x:329,z:630});snd('locked',{vol:.5});say(null,['Locked. Something in it is ticking.']);}],
  [378,704,13,'mblever',()=>{lookAt(me,{x:368,z:699});snd('switch',{vol:.8});snd('bus_air',{vol:.3,rate:.8});mbBlink(4);}]];
/* no fireflies in here, and nobody climbs on the benches */
{const f=parts.push;parts.push=function(q){return q&&q.life?0:f.apply(parts,arguments);};}
{const tm=tryMove;tryMove=function(x,z){const X=me.x,Z=me.z,Y=me.y;if(!tm(x,z))return false;if(me.y>36&&me.y>Y||x>486||x>444&&z>684&&(z<688||z>717)||me.y<20){me.x=X;me.z=Z;me.y=Y;return false;}return true;};}
HERE_.build=()=>{me.x=400;me.z=676;me.y=groundAt(me.x,me.z,20);me.hx=0;me.hz=-1;reshapeAll();cabinsInit();};
HERE_.step=dt=>{
  if(!window.HOSTQ&&(MB_.t-=dt)<0){/* (in the real game its own lamps die: next.js) */if(MB_.n>0){MB_.n--;mbLamp(MB_.lit?0:1);MB_.t=MB_.lit?.1+Math.random()*.5:.05+Math.random()*.09;}else if(!MB_.lit){mbLamp(1);MB_.t=9+Math.random()*12;}else{MB_.n=1+(Math.random()*2|0)*2;MB_.t=6+Math.random()*10;}}
  /* the green breath of the lanterns, and dust in what light there is */
  if(Math.random()<dt*3&&!blk()&&!MB_.off){const z=Math.random()<.5?559:641;parts.push({x:400+(Math.random()-.5)*4,y:73,z:z+5,vx:(Math.random()-.5)*3,vy:4+Math.random()*5,vz:1,l:.6+Math.random()*.6,f:.5,c:[176,226,150],s:1,em:1,bias:26});}
  if(Math.random()<dt*2&&!blk())parts.push({x:330+Math.random()*140,y:44+Math.random()*36,z:530+Math.random()*180,vx:(Math.random()-.5)*4,vy:-1-Math.random()*2,vz:(Math.random()-.5)*3,l:3+Math.random()*2,f:1,c:[150,136,104],s:1,bias:20});};
WAYS.bus=[['stop',()=>me.x>477&&me.z>684&&me.z<720,1,0]];
ARRIVE.bus={stop:[481,702,-1,0,64]};
