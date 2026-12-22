/* MAFIA 2 island builder test: the EVIL Postman's Hut, downstairs, in 3D (22 Dec 2026), ?town=evildown. After his own evil picture; mafia2-art/town3d/make_int_evil.py makes both floors.
   The same rooms as the Postman's Hut (place-hutdown.js): the door to the town, real steps up to the room above (evilup). Like in the game the red lanterns gutter now and then and a thin mist lies on the boards */
const VDX=300,VDZ=480,vdAt=(x,z)=>[x+VDX,z+VDZ],VD3={hot:0,L:0,t:2};
HERE_.build=()=>{[me.x,me.z]=vdAt(100,186);me.y=groundAt(me.x,me.z,20);me.hx=0;me.hz=-1;reshapeAll();cabinsInit();};
WAYS.evildown=[['1',()=>Math.abs(me.x-VDX-100)<14&&me.z>VDZ+203,0,1],['evilup',()=>Math.abs(me.x-VDX-134)<14&&me.z<VDZ+82&&me.y>56,0,-1]];
ARRIVE.evildown={1:[VDX+100,VDZ+208,0,-1,26],evilup:[VDX+134,VDZ+76,0,1,58]};
HERE_.folk=()=>{};
const vdFace=(x,z)=>{const q=vdAt(x,z);lookAt(me,{x:q[0],z:q[1]});};
const vdSit=(x,z,h,fx,fz)=>{if(SIT)return;const q=vdAt(x,z);SIT={i:0,id:WS[0],x:(q[0]-8)/16,y:1,z:(q[1]-8)/16,fx,fz,from:[me.x,me.y,me.z],t:0,to:[q[0],16+h-3,q[1]]};me.walk=false;me.hx=fx;me.hz=fz;snd('step_wood',{});};
const VD_LET=[["\"Dear Postman. Are you still there?\"","Nobody opened this one."],["\"To whoever has his keys now.\""],["\"We know.\"","No name on it."],["This one is addressed to you.","You put it back."]];
const vdRead=(x,z)=>()=>{vdFace(x,z);snd('place_leaf',{vol:.6});say(null,VD_LET[VD3.L++%VD_LET.length]);};
SPOTS.evildown=[
  [...vdAt(48,116),18,'fire',()=>{vdFace(35,100);VD3.hot=1.8;snd('place_wood',{vol:.5});const[x,z]=vdAt(35,110);for(let k=0;k<12&&!blk();k++)bit(x+(Math.random()-.5)*14,30,z+1,{vx:(Math.random()-.5)*18,vy:14+Math.random()*24,vz:4+Math.random()*12,l:.6+Math.random()*.4,em:1,c:[255,180,76]});}],
  [...vdAt(54,136),15,'music',()=>{if(USE_T.horn)return;vdFace(24,133);let t=0,k=0;forA('horn',1.7,dt=>{t-=dt;if(t<=0&&k<4){t=[.24,.24,.5,9][k];note([392,392,523,494][k++]/2,.022);const[x,z]=vdAt(32,125);bit(x,34,z,{vy:15,vx:5,l:1,f:.4,s:2,c:[246,192,64]});}});}],
  [...vdAt(84,102),26,'post',vdRead(84,84)],[...vdAt(66,154),20,'sit',()=>vdSit(57.5,152,10,-1,0)],[...vdAt(152,158),20,'read',vdRead(172,156)],[...vdAt(164,116),16,'post',vdRead(180,114)]];
/* the lanterns gutter: the whole room goes a little darker for a blink (the game's own numbers, posthut.js airIn) */
const vdDim=document.createElement('div');vdDim.style.cssText='position:absolute;inset:0;pointer-events:none;z-index:27;background:rgba(6,0,3,.34);display:none';view.appendChild(vdDim);
HERE_.step=dt=>{for(let i=parts.length;i--;)if(parts[i].life)parts.splice(i,1);VD3.t+=dt;const p=VD3.t%6.3,d=p<.09||p>.17&&p<.23||p>3.9&&p<3.96;if(d!==VD3.d){VD3.d=d;vdDim.style.display=d?'':'none';}
  if(blk())return;VD3.hot=Math.max(0,VD3.hot-dt*.6);const[x,z]=vdAt(35,104),h=1+VD3.hot*1.6;
  if(Math.random()<dt*20*h)bit(x+(Math.random()-.5)*14,28+Math.random()*3,z+1+Math.random()*3,{vy:12+Math.random()*14*h,vx:(Math.random()-.5)*5,l:.24+Math.random()*.24,f:.24,s:Math.random()<.5?2:1,em:1,bias:6,c:Math.random()<.35?[255,232,150]:Math.random()<.6?[255,176,66]:[240,104,44]});
  /* the mist, thin and low */
  if(Math.random()<dt*7&&parts.length<150){const l=4+Math.random()*3;bit(VDX+30+Math.random()*130,18+Math.random()*3,VDZ+100+Math.random()*95,{vx:3+Math.random()*4,vy:.3,vz:(Math.random()-.5)*2,l,L:l,f:2,c:[128,112,120],s:2,grow:3,soft:1,mix:.3,bias:12});}
  /* red sparks come off the lanterns */
  if(Math.random()<dt*2.4){const q=[[96,40,89],[174,36,87],[174,22,137]][Math.random()*3|0];bit(VDX+q[0]+(Math.random()-.5)*5,16+q[1],VDZ+q[2]+4,{vy:5+Math.random()*6,vx:(Math.random()-.5)*3,l:.6+Math.random()*.5,f:.4,em:1,c:Math.random()<.6?[240,72,48]:[255,170,110]});}};
/* the floor is flat: nothing that stands on it is climbed; only the stairs go up and down, and no stepping over the banisters */
{const t=tryMove;tryMove=(nx,nz)=>{const[x,y,z]=[me.x,me.y,me.z];if(nz<VDZ+121&&nx>VDX+111&&nx<VDX+157&&Math.abs(nx-VDX-134)>9)return false;if(!t(nx,nz))return false;if(me.y>y+2&&!(Math.abs(nx-VDX-134)<14&&nz<VDZ+127)){me.x=x;me.y=y;me.z=z;return false;}return true;};}
