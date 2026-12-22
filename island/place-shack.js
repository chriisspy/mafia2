/* MAFIA 2 island builder test: inside the old shack in the South's woods, in 3D (22 Dec 2026), ?town=shack. After his own picture; mafia2-art/town3d/make_int_shack.py makes the room.
   Dark on purpose. The board is the one from "You're Next": eight people crossed out, and you in the middle. What the book says is the game's own diary (next.js) */
const SKX=245,SKZ=500,skAt=(x,z)=>[x+SKX,z+SKZ],SK3={hot:0};
HERE_.build=()=>{[me.x,me.z]=skAt(155,196);me.y=groundAt(me.x,me.z,20);me.hx=0;me.hz=-1;reshapeAll();cabinsInit();};
WAYS.shack=[['south',()=>Math.abs(me.x-SKX-155)<14&&me.z>SKZ+215,0,1]];
ARRIVE.shack={south:[SKX+155,SKZ+221,0,-1,30]};
HERE_.folk=()=>{};
const skFace=(x,z)=>{const q=skAt(x,z);lookAt(me,{x:q[0],z:q[1]});};
/* a chair that is part of the room, not an item: life.js does the sitting. x, z: the middle of the seat, h: how high, fx, fz: which way you face */
const skSit=(x,z,h,fx,fz)=>{if(SIT)return;const q=skAt(x,z);SIT={i:0,id:WS[0],x:(q[0]-8)/16,y:1,z:(q[1]-8)/16,fx,fz,from:[me.x,me.y,me.z],t:0,to:[q[0],16+h-3,q[1]]};me.walk=false;me.hx=fx;me.hz=fz;snd('step_wood',{});};
/* it is always night in here, so only the hour outside goes on */
const skSleep=()=>{if(NAP)return;NAP=1;me.walk=false;napEl.style.pointerEvents='auto';napEl.style.opacity=1;setTimeout(()=>{REAL.t=REAL.t>.72||REAL.t<.25?.3:.84;},900);setTimeout(()=>{napEl.style.opacity=0;napEl.style.pointerEvents='none';NAP=0;say(null,["I dreamt about a bus."]);},1700);};
let skB=0;
SPOTS.shack=[
  [...skAt(155,84),30,'read',()=>{skFace(155,70);const L=[["Eight faces, all crossed out.","The one in the middle is me."],["The string all goes to the middle."],["That photo of me is from today."]];say(null,L[skB++%L.length]);}],
  [...skAt(264,146),20,'sit',()=>skSit(279.5,142,10,0,-1)],
  [...skAt(252,114),19,'read',()=>{skFace(278,122);say(null,["\"I only carry the notes.\"","\"I do not write them.\""]);}],
  [...skAt(90,94),28,'fire',()=>{skFace(90,80);SK3.hot=1.8;snd('place_wood',{vol:.5});const[x,z]=skAt(90,94);for(let k=0;k<9&&!blk();k++)bit(x+(Math.random()-.5)*10,30,z+1,{vx:(Math.random()-.5)*16,vy:14+Math.random()*22,vz:4+Math.random()*12,l:.6+Math.random()*.4,em:1,c:[255,170,70]});}],
  [...skAt(66,112),24,'bed',skSleep],[...skAt(116,92),22,'open',()=>{skFace(115,88);snd('place_leaf',{vol:.6});say(null,["Letters. None of them were ever posted."]);}]];
HERE_.step=dt=>{for(let i=parts.length;i--;)if(parts[i].life)parts.splice(i,1);if(blk())return;const[x,z]=skAt(263,118),[a,b]=skAt(90,94);
  /* the candle breathes, the stove ticks over */
  if(Math.random()<dt*9)bit(x+.5+(Math.random()-.5),46+Math.random()*2,z+.5,{vy:9+Math.random()*7,l:.22+Math.random()*.2,f:.12,em:1,c:Math.random()<.5?[255,236,160]:[255,186,86]});
  if(Math.random()<dt*.5)bit(x+.5,50,z,{vy:10,l:1.2,s:1,grow:1,soft:1,c:[120,112,124]});
  SK3.hot=Math.max(0,SK3.hot-dt*.6);if(Math.random()<dt*(1.6+SK3.hot*12))bit(a+(Math.random()-.5)*10,29+Math.random()*4,b-2,{vy:7+Math.random()*8,l:.3+Math.random()*.3,f:.2,em:1,c:Math.random()<.5?[255,150,60]:[226,84,40]});
  /* dust in the moonlight */
  if(Math.random()<dt*1.4)bit(SKX+62+Math.random()*44,24+Math.random()*30,SKZ+96+Math.random()*50,{vx:(Math.random()-.5)*4,vy:-1.5+Math.random()*2,l:2.6,f:1,c:[150,176,226]});};
/* the floor is flat: nothing that stands on it is climbed (the near walls are low, and a small box would be a step up to them) */
{const t=tryMove;tryMove=(nx,nz)=>{const[x,y,z]=[me.x,me.y,me.z];if(!t(nx,nz))return false;if(me.y>y+2){me.x=x;me.y=y;me.z=z;return false;}return true;};}
