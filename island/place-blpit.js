/* MAFIA 2 island builder test: THE CRATER in 3D (23 Dec 2026), ?town=blpit, where the monster is fought. mafia2-art/town3d/make_int_blpit.py makes it out of the game's own picture (blight.js, assets/blight/pit.png), one dot = one cube.
   World x = his x + 160, world z = his y + 424. The land stands at 16, the black plate you fight on at 26, the rot round it at 16. The crags are tall behind and low in front.
   Where you can walk is his own mask, dot for dot (blpit.json: walk).
   HERE_.game(s): s.fires = the purple fires that burn: a number (the first so many of BL_PFIRES) or a list of 9 (true or false). No monster, no fight, nothing earned: that is the game's own. */
const BLPT=(()=>{const OX=160,OZ=424,w=480,h=400,FL=26,FM=new Uint8Array(w*h);let J=null,on=null,QC=null;
  function open(){J=TWN.J;on=J.fires.map(()=>true);let i=0,v=0;for(const n of J.walk){if(v)FM.fill(1,i,i+n);i+=n;v^=1;}}
  const at_=(x,z)=>{x=Math.floor(x)-OX;z=Math.floor(z)-OZ;return x<0||z<0||x>=w||z>=h?0:FM[z*w+x];},ga=groundAt,tm=tryMove;
  groundAt=function(x,z,y){return at_(x,z)?FL:ga(x,z,y);};
  tryMove=function(x,z){if(at_(x,z)){me.x=x;me.z=z;me.y=FL;return true;}return at_(me.x,me.z)?false:tm(x,z);};
  waterNear=function(){return null;};
  /* ---------- the purple fires, lit and put out: the glowing cubes over each spot, and its light ---------- */
  function init(){QC=new Map();J.fires.forEach(([fx,fy,fz],k)=>{for(let y=fy>>4;y<=fy+26>>4;y++)for(let z=fz-8>>4;z<=fz+8>>4;z++)for(let x=fx-8>>4;x<=fx+8>>4;x++){const i=ci(x,y,z),m=W[i]&&M[need(W[i])];if(!m||!m.c)continue;const L=[];
      for(let v=0;v<4096;v++){if(!m.c[v])continue;const X=x*16+(v&15)-fx,Y=y*16+(v>>8)-fy,Z=z*16+(v>>4&15)-fz;if(X<-8||X>8||Z<-8||Z>8||Y<0||Y>26)continue;if((inBox(m.n[v])?pal2At(m.n[v],m.c[v]):PAL[m.c[v]])[3]&F_CO)L.push(v);}
      if(!L.length)continue;if(!QC.has(i))QC.set(i,{a:W[i],f:[],m:new Map()});QC.get(i).f.push([k,L]);}});}
  const look=q=>{const key=q.f.map(f=>on[f[0]]?1:0).join('');if(!key.includes('0'))return q.a;if(!q.m.has(key)){const s=M[q.a],c=s.c.slice(),n=s.n.slice();for(const[k,L]of q.f)if(!on[k])for(const v of L)c[v]=n[v]=0;const id=model(null,{mat:'stone'});M[id].c=c;M[id].n=n;q.m.set(key,id);}return q.m.get(key);};
  function set(s){if(!s||s.fires===undefined)return;const F=s.fires,nw=on.map((v,k)=>Array.isArray(F)?!!F[k]:k<F);if(nw.every((v,k)=>v===on[k]))return;if(!QC)init();const was=on;on=nw;
    nw.forEach((v,k)=>{if(v===was[k])return;const[fx,fy,fz]=J.fires[k],ch=[];for(const[i,q]of QC)if(q.f.some(f=>f[0]===k)){W[i]=look(q);ch.push([i]);}
      let r=0;for(const L of new Set([LIGHTS,J.lights]))for(const l of L)if(l[4]===5&&l[0]===fx&&l[2]===fz+5){if(l.r0===undefined)l.r0=l[3];r=l.r0;l[3]=v?r:1;}
      const b=ch.length?boxOf(ch):[fx-8,fy,fz-8,fx+8,fy+27,fz+8,0];b[6]=r+4;V3.patch(b,()=>V3.touch(false));});}
  /* past the edge the same black land goes on: a few of the loose rocks stand there too */
  function beyond(){for(const[sx,sz,b,x,z]of J.rk)for(let y=1;y<4;y++)for(let c=0;c<b;c++)for(let a=0;a<b;a++){const id=W[ci(sx+a,y,sz+c)];if(id)OUTW[x+a+GX*(z+c+PZ*y)]=need(id);}}
  return{get J(){return J;},open,set,beyond,at_,get on(){return on;}};})();
HERE_.build=()=>{BLPT.open();const s=BLPT.J.start;for(let i=0;i<GX*GY*GZ;i++)if(W[i]&&M[W[i]])M[W[i]].mat='stone';BLPT.beyond();me.x=s[0];me.z=s[1];me.y=groundAt(s[0],s[1],24);me.hx=0;me.hz=-1;reshapeAll();cabinsInit();BLPT.set({fires:window.HOSTQ?0:9});};
HERE_.game=s=>BLPT.set(s);
/* its small life: the rot heaves up a bubble here and there and spits, the fires lick, a crystal glints, ash hangs in the air */
HERE_.step=dt=>{if(blk())return;const J=BLPT.J,R=Math.random,F=J.fires;
  for(let k=0;k<F.length;k++){const[x,y,z,s]=F[k];if(!BLPT.on[k]||Math.abs(x-me.x)>240||Math.abs(z-me.z)>340)continue;
    if(R()<dt*(12+s*6))parts.push({x:x+(R()-.5)*(4+s*2),y:y+2+R()*(5+s*2),z:z+2+R()*2,vx:(R()-.5)*4,vy:16+R()*(14+s*7),vz:0,drag:.4,l:.26+R()*.3,f:.2,c:R()<.4?[240,196,255]:R()<.6?[190,96,240]:[132,52,200],s:R()<.55?2:1,em:1,bias:24});
    if(R()<dt*1.6)parts.push({x,y:y+8+s*4,z:z+2,vx:(R()-.5)*12,vy:24+R()*20,vz:(R()-.5)*8,drag:.6,l:.9+R()*.8,f:.5,c:[214,140,255],s:1,em:1,bias:24});}
  if(R()<dt*5){const b=J.bub[R()*J.bub.length|0];if(Math.abs(b[0]-me.x)<220&&Math.abs(b[1]-me.z)<320)for(let i=0;i<4;i++){const a=R()*6.283;parts.push({x:b[0]+Math.cos(a)*b[2]*.7,y:17+b[2]*.8,z:b[1]+Math.sin(a)*b[2]*.7,vx:Math.cos(a)*(6+R()*8),vy:18+R()*18,vz:Math.sin(a)*(6+R()*8),g:70,l:.45+R()*.3,f:.2,c:R()<.5?[249,220,255]:[214,120,250],s:R()<.4?2:1,em:1,bias:14});}}
  if(R()<dt*3){const c=J.cry[R()*J.cry.length|0];parts.push({x:c[0]+(R()-.5)*14,y:c[1]+6+R()*14,z:c[2]+4,vx:0,vy:3,vz:0,l:.5+R()*.5,f:.4,c:[255,236,255],s:1,em:1,bias:30});}
  if(R()<dt*4)parts.push({x:me.x+(R()-.5)*260,y:30+R()*60,z:me.z+(R()-.5)*300,vx:4+R()*5,vy:3+R()*4,vz:(R()-.5)*3,l:2.4+R()*2,f:1,c:R()<.35?[176,110,226]:[96,82,112],s:1,em:1,bias:20});
  for(let i=parts.length;i--;)if(parts[i].life)parts.splice(i,1);};
