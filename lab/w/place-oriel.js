/* INSIDE THE MYSTIC'S HUT (2 Jan 2027), ?town=oriel. Oriel the Lightkeeper's round room, out of the Glowwood. mafia2-art/town3d/make_int_oriel.py makes the room.
   TWN.J.alt: the fifteen jars have two looks each, empty and full of light; the second looks lie hidden in the top layer of the world till they are read here (as in place-wood.js).
   HERE_.game([1, 0, ... 15 of them], how much day falls in at the door 0..1): what the game says. The more jars are full, the brighter and warmer it is in here. */
{const OX=288,OZ=544,at=(x,z)=>[x+OX,z+OZ],OR={alt:[],s:[],n:0,day:-1,jl:[],door:null,base:[],want:[],soft:0};
HERE_.build=()=>{const J=TWN.J;[me.x,me.z]=at(112,166);me.y=groundAt(me.x,me.z,20);me.hx=0;me.hz=-1;OR.alt=[];
  for(const L of J.alt)OR.alt.push(L.map(([x,y,z,k])=>{const h=ci(k%GX,9,k/GX|0),i=ci(x,y,z),b=W[h];W[h]=0;return[i,W[i],b];}));
  /* the lights: those that always burn, the one at the door, one for each jar */
  const n=J.lights.length-15;J.lights.forEach((l,i)=>{l.r0=l[3];if(i>=n||i===n-2||i===n-3)l[3]=0;});OR.door=n-1;OR.jl=n;reshapeAll();cabinsInit();};
WAYS.oriel=[['wood',()=>Math.abs(me.x-OX-112)<14&&me.z>OZ+186,0,1]];
ARRIVE.oriel={wood:[OX+112,OZ+190,0,-1,26]};
SPOTS.oriel=[];HERE_.folk=()=>{};
/* never black: the corners are violet, and lighter with every jar */
{const u0=uni;uni=T=>{const U=u0(T),k=OR.soft/15;U.night=[.60+.15*k,.53+.12*k,.80+.02*k];return U;};}
/* the floor is flat: nothing that stands on it is climbed (the rug and the ends of the roots are no higher than a hand) */
{const t=tryMove;tryMove=(nx,nz)=>{const[x,y,z]=[me.x,me.y,me.z];if(nz>OZ+200||!t(nx,nz))return false;if(me.y>y&&(me.y>y+1.2&&me.y>17.2||me.y>18.2)){me.x=x;me.y=y;me.z=z;return false;}return true;};}
/* a light gets another reach: in the list of the place and in the one the picture is made from */
const reach=(i,r,hue)=>{const l=TWN.J.lights[i];if(!l||l[3]===r&&(hue==null||(l[4]||0)===hue))return 0;const set=o=>{o[3]=r;if(hue!=null)o[4]=hue;};set(l);for(const o of LIGHTS)if(o!==l&&o[0]===l[0]&&o[1]===l[1]&&o[2]===l[2])set(o);return 1;};
HERE_.game=(s,day)=>{let ch=[],lit=0;OR.alt.forEach((L,n)=>{const v=s[n]?1:0;if((OR.s[n]||0)===v)return;OR.s[n]=v;for(const[i,a,b]of L){W[i]=v?b:a;CUTS.push([i,W[i]]);ch.push(i);}lit+=reach(OR.jl+n,v?TWN.J.lights[OR.jl+n].r0:0);});OR.n=OR.s.filter(Boolean).length;
  /* and both sides together light the floor below them and the tree: columns 0 to 3 and 8 to 11 stand on the left, the rest on the right */
  for(const b of[0,1]){let k=0;for(let i=0;i<15;i++)if(OR.s[i]&&((i>>2)%2)===b)k++;lit+=reach(OR.jl-3+b,k?Math.round(36+(TWN.J.lights[OR.jl-3+b].r0-36)*k/(b?7:8)):0);}
  const d=day==null?OR.day<0?0:OR.day:Math.round(day*4)/4;if(d!==OR.day){OR.day=d;lit+=reach(OR.door,d>.1?34+38*d:26,d>.1?0:5);}
  if(ch.length)flush();if(lit||OR.soft!==OR.n){OR.soft=OR.n;relight();V3.touch&&V3.touch(false);}};
/* slow gold motes that drift up through the room, and now and then a glint at a full jar */
const R=Math.random,GC=[[255,174,52],[255,198,86],[224,138,28]];
HERE_.step=dt=>{for(let i=parts.length;i--;)if(parts[i].life)parts.splice(i,1);if(blk())return;
  if(R()<dt*(1.1+OR.n*.09)){const[x,z]=at(36+R()*152,60+R()*104);bit(x,20+R()*44,z,{vx:(R()-.5)*3.4,vy:1.6+R()*2.6,vz:(R()-.5)*2.4,g:0,l:3.6+R()*2.4,f:1.6,s:1,em:1,c:GC[R()*3|0]});}
  if(OR.n&&R()<dt*(.5+OR.n*.16)){const F=[];for(let i=0;i<15;i++)if(OR.s[i])F.push(i);const q=TWN.J.jars[F[R()*F.length|0]];bit(q[0]+(R()-.5)*9,q[1]-4+R()*9,q[2]+8,{vy:3+R()*4,l:.5+R()*.5,f:.35,s:1,em:1,c:[255,226,160]});}
  if(R()<dt*1.6){const[x,z]=at(27,125);bit(x+(R()-.5)*3,16+37,z,{vx:(R()-.5)*2,vy:6+R()*4,l:1.3,f:.9,s:1,grow:1,soft:1,c:[150,128,170]});}};
window.ORI3=OR;}
