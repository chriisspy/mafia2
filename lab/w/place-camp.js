/* THE CAMP, the safe room off level 15 of the mine, in 3D (24 Dec 2026), ?town=camp. mafia2-art/town3d/make_int_camp.py makes the room out of level 15's own rock.
   The people, the talk, the shop and the seats are the game's own: minecamp.js. Here: the fire's sparks, the steam of the pot, and where the way out is. */
{const CX=255,CZ=500,at=(x,z)=>[x+CX,z+CZ];
HERE_.build=()=>{for(let i=0;i<GX*GZ*2;i++)if(W[i]&&M[W[i]])M[W[i]].mat='stone';[me.x,me.z]=at(145,228);me.y=groundAt(me.x,me.z,20);me.hx=0;me.hz=-1;reshapeAll();cabinsInit();};
WAYS.camp=[['mine',()=>Math.abs(me.x-CX-145)<15&&me.z>CZ+246,0,1]];
ARRIVE.camp={mine:[CX+145,CZ+250,0,-1,26]};
SPOTS.camp=[];
HERE_.folk=()=>{};
/* never pitch black in here: the fire gets into every corner */
{const u0=uni;uni=T=>{const U=u0(T);U.night=[.64,.58,.52];return U;};}
/* nobody walks through Otto at the pot, or through Hesta. The floor is flat: nothing that stands on it is climbed */
{const t=tryMove;tryMove=(nx,nz)=>{const[x,y,z]=[me.x,me.y,me.z];for(const[a,b]of[[113,157],[208,99]]){const p=nx-CX-a,q=(nz-CZ-b)*1.5,u=x-CX-a,v=(z-CZ-b)*1.5;if(p*p+q*q<121&&p*p+q*q<u*u+v*v)return false;}if(!t(nx,nz))return false;if(me.y>y+1){me.x=x;me.y=y;me.z=z;return false;}return true;};}
const R=Math.random,[fx,fz]=at(149,156),[px,pz]=at(132,156),LAN=[[112,31,71],[207,32,71],[65,5,96]].map(q=>[q[0]+CX,q[1]+16,q[2]+CZ]);
HERE_.step=dt=>{for(let i=parts.length;i--;)if(parts[i].life)parts.splice(i,1);if(blk())return;
  /* sparks go up with the heat and drift */
  if(R()<dt*6)bit(fx+(R()-.5)*14,30+R()*14,fz+(R()-.5)*6,{vx:(R()-.5)*10,vy:20+R()*26,vz:(R()-.5)*4,g:-6,l:.7+R()*1.1,f:.4,em:1,c:R()<.5?[255,196,90]:[255,130,50]});
  if(R()<dt*1.1)bit(fx+(R()-.5)*6,50+R()*4,fz-2,{vx:(R()-.5)*3,vy:11+R()*5,l:2.2,f:1.4,s:2,grow:2,soft:1,c:[84,80,84]});
  /* the stew steams */
  if(R()<dt*2.6)bit(px+(R()-.5)*10,31,pz+(R()-.5)*8,{vx:(R()-.5)*3,vy:8+R()*5,l:1.3+R()*.6,f:.9,s:1,grow:1,soft:1,c:[196,188,176]});
  if(R()<dt*1.5)bit(px+(R()-.5)*9,28,pz+(R()-.5)*8,{vy:5,g:40,l:.25,f:.1,c:[214,140,70]});
  for(const[x,y,z]of LAN)if(R()<dt*.7)bit(x+(R()-.5)*3,y+2,z+4,{vy:5+R()*5,l:.5,f:.4,em:1,c:[255,220,140]});};}
