/* MAFIA 2 island builder test: THE CRAB KING'S ARENA in 3D (23 Dec 2026), ?town=crabpit. mafia2-art/town3d/make_crabpit.py makes it out of the game's own arena (crab.js, assets/crab), one dot = one cube.
   World x = his x + 144, world z = his y + 424. The floor lies at 20, flat; the ring of water round it at 10. Where you can walk is his own mask, dot for dot (crabpit.json: walk).
   HERE_.game(s): s.pil = the four crystal pillars in the order of the game's own list (C_PIL): 1 = it stands, 0 = broken, between = it grows back. No fight, no people, nothing earned: that is the game's own. */
let CPIT=null;
function cpInit(){const J=TWN.J,FL=20,FH=new Uint8Array(MX*MZ),[OX,OZ]=J.off,st=[3,3,3,3],up=[true,true,true,true];
  J.walk.forEach((q,z)=>{for(let i=0;i<q.length;i+=2)FH.fill(FL,(z+OZ)*MX+q[i]+OX,(z+OZ)*MX+q[i+1]+OX);});
  const at_=(x,z)=>x<0||z<0||x>=MX||z>=MZ?-1:(z|0)*MX+(x|0),ga=groundAt,inPil=(x,z)=>{for(let i=0;i<4;i++){const[a,b]=J.pil[i];if(up[i]&&((x-a)/14)**2+((z-b)/5)**2<=1)return true;}return false;};
  groundAt=function(x,z,y){const i=at_(x,z);return i>=0&&FH[i]||ga(x,z,y);};
  tryMove=function(x,z){const i=at_(x,z);if(i<0||!FH[i]||inPil(x,z)&&!inPil(me.x,me.z))return false;me.x=x;me.z=z;me.y=FL;return true;};
  waterNear=function(){return null;};
  /* the pillars: whole as the maker set them; broken ones wait 27 blocks further south in the dark, and are taken away from there now. One that grows is the whole one, sunk a block or more */
  const[x0,z0,x1,z1]=J.store.map(v=>v>>4),DZ=27,PC=J.pil.map(([px,pz])=>{const L=[];for(let z=pz-13>>4;z<=pz+12>>4;z++)for(let x=px-26>>4;x<=px+26>>4;x++){const A=[],B=[];for(let y=1;y<GY;y++){A.push(W[ci(x,y,z)]);B.push(W[ci(x,y,z+DZ)]);}L.push({x,z,A,B});}return L;});
  for(let z=z0;z<z1;z++)for(let x=x0;x<x1;x++)for(let y=0;y<GY;y++)W[ci(x,y,z)]=W[ci(x0-3,y,z)];
  const lamp=J.pil.map(([px,pz])=>[LIGHTS,J.lights].map(a=>a.filter(l=>l[4]===5&&l[0]===px&&Math.abs(l[2]-pz)<20)).flat());
  function set(s){const P=s.pil||[1,1,1,1],ch=[];for(let i=0;i<4;i++){const g=+P[i],k=g>=1?3:g<=0?-1:Math.min(2,g*3|0);up[i]=g>0;if(k===st[i])continue;st[i]=k;
      for(const{x,z,A,B}of PC[i])for(let y=1;y<GY;y++){const v=k<0?B[y-1]:y===1?A[0]:A[y-1+3-k]||0,c=ci(x,y,z);if(W[c]!==v){W[c]=v;ch.push([c]);}}
      for(const l of lamp[i])l[3]=k<0?42:46+k*7;}
    if(ch.length){const b=boxOf(ch);b[6]=70;V3.patch(b,()=>V3.touch(false));}}
  CPIT={J,st,up,set,FH,at_};}
/* no fireflies down here */
{const f=parts.push;parts.push=function(q){return q&&q.life?0:f.apply(parts,arguments);};}
HERE_.build=()=>{cpInit();const s=CPIT.J.start;me.x=s[0];me.z=s[1];me.y=groundAt(s[0],s[1],20);me.hx=0;me.hz=-1;reshapeAll();cabinsInit();};
HERE_.game=s=>CPIT.set(s);
/* its own small life: sparks where the fire lands, embers in the air, violet motes at the pillars that stand */
HERE_.step=dt=>{if(!CPIT||blk())return;const J=CPIT.J;
  for(const f of J.falls){const x=(f[0]+f[3])/2,z=f[5];if(Math.random()<dt*8)parts.push({x:x+(Math.random()-.5)*12,y:22+Math.random()*3,z:z+Math.random()*4,vx:(Math.random()-.5)*34,vy:16+Math.random()*34,vz:6+Math.random()*16,g:80,l:.5+Math.random()*.7,f:.35,c:Math.random()<.5?[255,196,84]:[255,104,28],s:Math.random()<.3?2:1,em:1,bias:26});
    if(Math.random()<dt*3)parts.push({x:x+(Math.random()-.5)*60,y:24+Math.random()*30,z:z+Math.random()*40,vx:(Math.random()-.5)*8,vy:7+Math.random()*10,vz:(Math.random()-.5)*6,l:1.6+Math.random()*1.6,f:.8,c:[255,138,52],s:1,em:1,bias:20});}
  if(Math.random()<dt*5){const i=Math.random()*4|0,[x,z]=J.pil[i];if(CPIT.st[i]>=0)parts.push({x:x+(Math.random()-.5)*34,y:26+Math.random()*50,z:z+Math.random()*8,vx:(Math.random()-.5)*4,vy:3+Math.random()*6,vz:(Math.random()-.5)*3,l:1.4+Math.random()*1.6,f:.7,c:Math.random()<.6?[214,146,255]:[246,214,255],s:1,em:1,bias:20});}};
