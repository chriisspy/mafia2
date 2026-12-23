/* MAFIA 2 island builder test: the Ossuary, the bone room under the Crypt, in 3D (22 Dec 2026), ?town=ossuary. mafia2-art/town3d/make_int_ossuary.py makes the room out of his own picture of it.
   Here: the green candles, the skulls you can greet, and the ladder back up. No fight in here: that is the game's own. Nothing is earned. */
const OS_={up:false,rat:0,cand:[[324.3,68,574.1,1],[330.9,62,574.7,1],[476.7,68,574.1,1],[470.1,62,574.7,1],[324.3,68,690.1,1],[330.9,62,690.7,1],[476.7,68,690.1,1],[470.1,62,690.7,1],[365.5,70,553.5,2],[436.5,70,553.5,2]]};
const osBit=(x,y,z,n,r)=>{for(let i=0;i<n&&!blk();i++)parts.push({x:x+(Math.random()-.5)*r,y:y+Math.random()*4,z:z+(Math.random()-.5)*r*.5,vx:(Math.random()-.5)*16,vy:8+Math.random()*22,vz:Math.random()*14,g:120,l:.5+Math.random()*.5,f:.3,c:Math.random()<.5?[172,166,138]:[110,106,88],s:1,bias:24});};
const osSkull=(x,y,z,L)=>()=>{lookAt(me,{x,z});snd('tap_wood',{vol:.6,rate:.8,x,z});snd('tap_stone',{vol:.4,rate:1.3,x,z});buzz(8);osBit(x,y,z,7,8);say(null,[L[OS_.rat++%L.length]]);};
ACT_ICO.osup=['...KWWK...','..KWWWWK..','.KWWWWWWK.','..KKWWKK..','KOKKKKKKOK','KOOOOOOOOK','KOKKKKKKOK','KOOOOOOOOK','KOKKKKKKOK','KOKK..KKOK'];
ACT_ICO.osbone=['..KKKKKK..','.KWWWWWWK.','KWWWWWWWWK','KWKKWWKKWK','KWKKWWKKWK','KWWWKKWWWK','.KWWWWWWK.','..KWKWKK..','..KWKWKK..','...KKKK...'];
SPOTS.ossuary=[[351,574,24,'osup',()=>{if(OS_.up)return;OS_.up=true;snd('step_wood',{vol:.8});snd('tap_wood',{vol:.6,rate:.8});}],
  [400,552,30,'osbone',osSkull(400,50,548,['Forty-one of them. None of them blinked.','Somebody bricked up a door with heads.','The third one down looks familiar.'])],
  [492,552,32,'osbone',osSkull(492,40,552,['Bigger than the others. Nobody asks.','It was looking the other way before.'])],
  [310,702,30,'osbone',osSkull(310,40,702,['Good teeth, though.','Still warm. No, that is the candle.'])]];
/* no fireflies down here */
{const f=parts.push;parts.push=function(q){return q&&q.life?0:f.apply(parts,arguments);};}
HERE_.build=()=>{for(let i=0;i<GX*GZ*2;i++)if(W[i]&&M[W[i]])M[W[i]].mat='stone';me.x=400;me.z=632;me.y=groundAt(me.x,me.z,20);me.hx=0;me.hz=1;reshapeAll();cabinsInit();};
/* nobody walks in between the thin legs of the irons, or up on the stones and bones */
{const tm=tryMove;tryMove=function(x,z){for(const a of[365.5,436.5]){const d=Math.hypot(x-a,z-553.5);if(d<13&&d<Math.hypot(me.x-a,me.z-553.5))return false;}const X=me.x,Z=me.z,Y=me.y;if(!tm(x,z))return false;if(me.y>36&&me.y>Y){me.x=X;me.z=Z;me.y=Y;return false;}return true;};}
/* in the real game he snuffs the four stands of candles for the last of the fight (gravedig.js) */
if(window.HOSTQ)HERE_.game=s=>{OS_.lit=s.l;[[327,574],[473,574],[327,690],[473,690]].forEach(([x,z],i)=>{const L=LIGHTS.filter(l=>Math.abs(l[0]-x)<9&&Math.abs(l[2]-z)<9);for(const l of L){if(l.r0==null)l.r0=l[3];const r=s.l[i]?l.r0:12;if(l[3]!==r)V3.patch([l[0]-8,l[1]-8,l[2]-8,l[0]+8,l[1]+8,l[2]+8,l.r0],()=>{l[3]=r;V3.touch(false);});}});};
HERE_.step=dt=>{
  for(let i=0;i<OS_.cand.length;i++){const c=OS_.cand[i];if(OS_.lit&&i<8&&!OS_.lit[i>>1])continue;if(Math.random()<dt*9*c[3]&&!blk())parts.push({x:c[0]+(Math.random()-.5)*1.6*c[3],y:c[1]-1,z:c[2]+1.4,vx:(Math.random()-.5)*3,vy:9+Math.random()*12*c[3],vz:0,l:.2+Math.random()*.3*c[3],f:.2,c:Math.random()<.5?[198,255,196]:[96,214,140],s:Math.random()<.25*c[3]?2:1,em:1,bias:30});}
  /* what the candles give off hangs in the air */
  if(Math.random()<dt*3&&!blk())parts.push({x:300+Math.random()*200,y:38+Math.random()*30,z:560+Math.random()*150,vx:(Math.random()-.5)*5,vy:1+Math.random()*3,vz:(Math.random()-.5)*4,l:2.6+Math.random()*2,f:1,c:Math.random()<.5?[116,190,132]:[86,146,108],s:1,em:1,bias:20});};
WAYS.ossuary=[['crypt',()=>OS_.up||Math.hypot(me.x-351,me.z-570)<8,-.2,-1]];
ARRIVE.ossuary={crypt:[400,622,0,1,18]};
