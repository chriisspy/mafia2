/* MAFIA 2 island builder test: the Postman's Hut, upstairs, in 3D (22 Dec 2026), ?town=hutup. After his own picture; mafia2-art/town3d/make_int_hut.py makes both floors.
   This floor lies higher than the ground of other places (64, not 16), so the stairs can go down into it. Walk down them for the room below (hutdown) */
const PUX=300,PUZ=480,puAt=(x,z)=>[x+PUX,z+PUZ],PU3={L:0,c:0};
HERE_.build=()=>{[me.x,me.z]=puAt(106,128);me.y=groundAt(me.x,me.z,80);me.hx=0;me.hz=1;reshapeAll();cabinsInit();};
WAYS.hutup=[['hutdown',()=>me.x>PUX+150&&me.y<44,1,0]];
ARRIVE.hutup={hutdown:[PUX+158,PUZ+102,-1,0,44]};
HERE_.folk=()=>{};
const puFace=(x,z)=>{const q=puAt(x,z);lookAt(me,{x:q[0],z:q[1]});};
const PU_LET=[["\"I waited at the stop all night.\"","\"You drove straight past.\""],["\"Return to sender.\"","The sender lives here."],["\"Happy birthday. Sorry it is late.\"","Eleven years late."]];
const puRead=(x,z)=>()=>{puFace(x,z);snd('place_leaf',{vol:.6});say(null,PU_LET[PU3.L++%PU_LET.length]);};
/* it is always night in here, so only the hour outside goes on */
const puSleep=()=>{if(NAP)return;NAP=1;me.walk=false;napEl.style.pointerEvents='auto';napEl.style.opacity=1;setTimeout(()=>{REAL.t=REAL.t>.72||REAL.t<.25?.3:.84;},900);setTimeout(()=>{napEl.style.opacity=0;napEl.style.pointerEvents='none';NAP=0;},1700);};
SPOTS.hutup=[
  [...puAt(82,112),20,'bed',puSleep],[...puAt(52,158),22,'read',puRead(30,158)],[...puAt(144,156),22,'open',()=>{puFace(166,156);snd('door_open',{vol:.3,rate:1.4});say(null,["Full of letters, right to the bottom."]);}],
  [...puAt(42,130),18,'eye',()=>{puFace(27,126);const[x,z]=puAt(26,126);snd('break_leaf',{vol:.4,rate:1.5});for(let k=0;k<4&&!blk();k++)bit(x+(Math.random()-.5)*8,86,z+2,{vx:(Math.random()-.5)*20,vy:8+Math.random()*10,vz:6+Math.random()*8,g:26,l:1.2,c:[40,50,78]});const L=[["It looks at you.","Then at the letters. Then at you."],["The crow has a letter in its foot.","It is not for you."]];say(null,L[PU3.c++%L.length]);}]];
HERE_.step=dt=>{for(let i=parts.length;i--;)if(parts[i].life)parts.splice(i,1);if(blk())return;const[x,z]=puAt(22,143);
  /* the candle breathes; dust drifts in the light of the round window */
  if(Math.random()<dt*9)bit(x+.5+(Math.random()-.5),64+28+Math.random()*2,z+.5,{vy:9+Math.random()*7,l:.22+Math.random()*.2,f:.12,em:1,c:Math.random()<.5?[255,236,160]:[255,186,86]});
  if(Math.random()<dt*1.6)bit(PUX+80+Math.random()*40,70+Math.random()*30,PUZ+90+Math.random()*36,{vx:(Math.random()-.5)*4,vy:-1.5+Math.random()*2,l:2.6,f:1,c:[150,226,232]});};
/* the floor is flat: nothing that stands on it is climbed (the near walls are low, and a small box would be a step up to them); only the stairs go up and down, and no stepping over the railings */
{const t=tryMove;tryMove=(nx,nz)=>{const[x,y,z]=[me.x,me.y,me.z];if(nx>PUX+125&&nz>PUZ+83&&nz<PUZ+120&&Math.abs(nz-PUZ-101.5)>10)return false;if(!t(nx,nz))return false;if(me.y>y+2&&nx<PUX+124){me.x=x;me.y=y;me.z=z;return false;}return true;};}
