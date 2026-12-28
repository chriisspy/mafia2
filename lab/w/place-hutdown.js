/* MAFIA 2 island builder test: the Postman's Hut, downstairs, in 3D (22 Dec 2026), ?town=hutdown. After his own picture; mafia2-art/town3d/make_int_hut.py makes both floors.
   The stairs are real steps: walk up them and through the gap at the top to the room above (hutup). The door goes to the town */
const PDX=300,PDZ=480,pdAt=(x,z)=>[x+PDX,z+PDZ],PD3={hot:0,L:0};
HERE_.build=()=>{[me.x,me.z]=pdAt(100,186);me.y=groundAt(me.x,me.z,20);me.hx=0;me.hz=-1;reshapeAll();cabinsInit();};
WAYS.hutdown=[['1',()=>Math.abs(me.x-PDX-100)<14&&me.z>PDZ+203,0,1],['hutup',()=>Math.abs(me.x-PDX-134)<14&&me.z<PDZ+82&&me.y>56,0,-1]];
ARRIVE.hutdown={1:[PDX+100,PDZ+208,0,-1,26],hutup:[PDX+134,PDZ+76,0,1,58]};
HERE_.folk=()=>{};
const pdFace=(x,z)=>{const q=pdAt(x,z);lookAt(me,{x:q[0],z:q[1]});};
const pdSit=(x,z,h,fx,fz)=>{if(SIT)return;const q=pdAt(x,z);SIT={i:0,id:WS[0],x:(q[0]-8)/16,y:1,z:(q[1]-8)/16,fx,fz,from:[me.x,me.y,me.z],t:0,to:[q[0],16+h-3,q[1]]};me.walk=false;me.hx=fx;me.hz=fz;snd('step_wood',{});};
const PD_LET=[["\"Dear Postman. Still no letter.\"","\"Dear Postman. Never mind.\""],["\"To whoever lives there now.\""],["\"You owe me a goat.\"","No name on it."],["This one is addressed to the crow."]];
const pdRead=(x,z)=>()=>{pdFace(x,z);snd('place_leaf',{vol:.6});say(null,PD_LET[PD3.L++%PD_LET.length]);};
SPOTS.hutdown=[
  [...pdAt(48,116),18,'fire',()=>{pdFace(35,100);PD3.hot=1.8;snd('place_wood',{vol:.5});const[x,z]=pdAt(35,110);for(let k=0;k<12&&!blk();k++)bit(x+(Math.random()-.5)*14,30,z+1,{vx:(Math.random()-.5)*18,vy:14+Math.random()*24,vz:4+Math.random()*12,l:.6+Math.random()*.4,em:1,c:[255,180,76]});}],
  [...pdAt(84,102),26,'post',pdRead(84,84)],[...pdAt(66,154),20,'sit',()=>pdSit(57.5,152,10,-1,0)],[...pdAt(152,158),20,'read',pdRead(172,156)],[...pdAt(164,116),16,'post',pdRead(180,114)]];
HERE_.step=dt=>{for(let i=parts.length;i--;)if(parts[i].life)parts.splice(i,1);if(blk())return;PD3.hot=Math.max(0,PD3.hot-dt*.6);const[x,z]=pdAt(35,104),h=1+PD3.hot*1.6;
  if(Math.random()<dt*20*h)bit(x+(Math.random()-.5)*14,28+Math.random()*3,z+1+Math.random()*3,{vy:12+Math.random()*14*h,vx:(Math.random()-.5)*5,l:.24+Math.random()*.24,f:.24,s:Math.random()<.5?2:1,em:1,bias:6,c:Math.random()<.35?[255,232,150]:Math.random()<.6?[255,176,66]:[240,104,44]});};
/* the floor is flat: nothing that stands on it is climbed (the near walls are low, and a small box would be a step up to them); only the stairs go up and down, and no stepping over the banisters */
{const t=tryMove;tryMove=(nx,nz)=>{const[x,y,z]=[me.x,me.y,me.z];if(nz<PDZ+121&&nx>PDX+111&&nx<PDX+157&&Math.abs(nx-PDX-134)>9)return false;if(!t(nx,nz))return false;if(me.y>y+2&&!(Math.abs(nx-PDX-134)<14&&nz<PDZ+127)){me.x=x;me.y=y;me.z=z;return false;}return true;};}
