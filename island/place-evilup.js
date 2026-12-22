/* MAFIA 2 island builder test: the EVIL Postman's Hut, upstairs, in 3D (22 Dec 2026), ?town=evilup. After his own evil picture; mafia2-art/town3d/make_int_evil.py makes both floors.
   This floor lies higher than the ground of other places (64, not 16), so the stairs can go down into it. Walk down them for the room below (evildown) */
const VUX=300,VUZ=480,vuAt=(x,z)=>[x+VUX,z+VUZ],VU3={L:0,c:0,t:2,e:1};
HERE_.build=()=>{[me.x,me.z]=vuAt(106,128);me.y=groundAt(me.x,me.z,80);me.hx=0;me.hz=1;reshapeAll();cabinsInit();};
WAYS.evilup=[['evildown',()=>me.x>VUX+150&&me.y<44,1,0]];
ARRIVE.evilup={evildown:[VUX+158,VUZ+102,-1,0,44]};
HERE_.folk=()=>{};
const vuFace=(x,z)=>{const q=vuAt(x,z);lookAt(me,{x:q[0],z:q[1]});};
const VU_LET=[["\"Where is my letter?\"","There are forty more like it."],["\"Return to sender.\"","The sender has moved out."],["\"I know what you did at the stop.\"","The ink is still wet."]];
const vuRead=(x,z)=>()=>{vuFace(x,z);snd('place_leaf',{vol:.6});say(null,VU_LET[VU3.L++%VU_LET.length]);};
/* it is always night in here, so only the hour outside goes on */
const vuSleep=()=>{if(NAP)return;NAP=1;me.walk=false;napEl.style.pointerEvents='auto';napEl.style.opacity=1;setTimeout(()=>{REAL.t=REAL.t>.72||REAL.t<.25?.3:.84;},900);setTimeout(()=>{napEl.style.opacity=0;napEl.style.pointerEvents='none';NAP=0;},1700);};
SPOTS.evilup=[
  [...vuAt(82,112),20,'bed',vuSleep],[...vuAt(52,158),22,'read',vuRead(30,158)],[...vuAt(144,156),22,'open',()=>{vuFace(166,156);snd('door_open',{vol:.3,rate:1.4});say(null,["Letters. None of them were delivered."]);}],
  [...vuAt(42,130),18,'eye',()=>{vuFace(27,126);const[x,z]=vuAt(26,126);snd('break_leaf',{vol:.4,rate:1.5});for(let k=0;k<4&&!blk();k++)bit(x+(Math.random()-.5)*8,86,z+2,{vx:(Math.random()-.5)*20,vy:8+Math.random()*10,vz:6+Math.random()*8,g:26,l:1.2,c:[38,30,36]});const L=[["It looks at you.","Then at the floor. Then at you."],["The crow saw everything.","It is not saying a word."]];say(null,L[VU3.c++%L.length]);}]];
const vuDim=document.createElement('div');vuDim.style.cssText='position:absolute;inset:0;pointer-events:none;z-index:27;background:rgba(6,0,3,.34);display:none';view.appendChild(vuDim);
HERE_.step=dt=>{for(let i=parts.length;i--;)if(parts[i].life)parts.splice(i,1);VU3.t+=dt;const p=VU3.t%6.3,d=p<.09||p>.17&&p<.23||p>3.9&&p<3.96;if(d!==VU3.d){VU3.d=d;vuDim.style.display=d?'':'none';}
  if(blk())return;const[x,z]=vuAt(22,143);
  /* the candle breathes; dust drifts in the red light of the round window; the crow's eye burns up now and then */
  if(Math.random()<dt*9)bit(x+.5+(Math.random()-.5),64+28+Math.random()*2,z+.5,{vy:9+Math.random()*7,l:.22+Math.random()*.2,f:.12,em:1,c:Math.random()<.5?[255,236,160]:[255,186,86]});
  if(Math.random()<dt*2)bit(VUX+80+Math.random()*40,70+Math.random()*30,VUZ+90+Math.random()*36,{vx:(Math.random()-.5)*4,vy:-1.5+Math.random()*2,l:2.6,f:1,c:[214,84,66]});
  if((VU3.e-=dt)<0){VU3.e=2.5+Math.random()*4;bit(VUX+33,64+29,VUZ+131,{vy:3,l:.5,f:.4,em:1,c:[255,90,60]});}
  if(Math.random()<dt*7&&parts.length<150){const l=4+Math.random()*3;bit(VUX+30+Math.random()*120,66+Math.random()*3,VUZ+128+Math.random()*60,{vx:3+Math.random()*4,vy:.3,vz:(Math.random()-.5)*2,l,L:l,f:2,c:[128,112,120],s:2,grow:3,soft:1,mix:.3,bias:12});}};
/* the floor is flat: nothing that stands on it is climbed; only the stairs go up and down, and no stepping over the railings */
{const t=tryMove;tryMove=(nx,nz)=>{const[x,y,z]=[me.x,me.y,me.z];if(nx>VUX+125&&nz>VUZ+83&&nz<VUZ+120&&Math.abs(nz-VUZ-101.5)>10)return false;if(!t(nx,nz))return false;if(me.y>y+2&&nx<VUX+124){me.x=x;me.y=y;me.z=z;return false;}return true;};}
