/* MAFIA 2 island builder test: BLIGHT'S ROTTEN DOCK in 3D (23 Dec 2026), ?town=bldock. mafia2-art/town3d/make_int_bldock.py makes it out of the game's own picture (blight.js, assets/blight/dock.png), one dot = one cube.
   World x = his x + 160, world z = his y + 314. The sea stands at 10, the dock is walked on at 22, the deck of THE BLACK TIDE at 38, the gangplank comes down from her at his x 226 to 256.
   Where you can walk is his own mask, dot for dot (bldock.json: walk). In the real game the little pier south of it can be stepped on too (the ending puts you there).
   HERE_.game(s): s.fires = the purple fires that burn: a number (the first so many of BL_FIRES) or a list of 16 (true or false). No people, no fight, nothing earned: that is the game's own. */
const BLDK=(()=>{const OX=160,OZ=314,w=480,h=620,FM=new Uint8Array(w*h);let J=null,on=null,QC=null;
  function open(){J=TWN.J;on=J.fires.map(()=>true);let i=0,v=0;for(const n of J.walk){if(v)FM.fill(1,i,i+n);i+=n;v^=1;}
  if(window.HOSTQ)for(let z=314;z<434;z++)FM.fill(1,z*w+209,z*w+272);}
  window.LANDB=[168,338,654,754];window.LANDH=158;
  const at_=(x,z)=>{x=Math.floor(x)-OX;z=Math.floor(z)-OZ;return x<0||z<0||x>=w||z>=h?0:FM[z*w+x];},ga=groundAt,tm=tryMove;
  groundAt=function(x,z,y){return at_(x,z)?22:ga(x,z,y);};
  tryMove=function(x,z){if(at_(x,z)){me.x=x;me.z=z;me.y=22;return true;}return at_(me.x,me.z)?false:tm(x,z);};
  waterNear=function(){return null;};
  /* ---------- the purple fires, lit and put out: the glowing cubes over each spot, and its light ---------- */
  function init(){QC=new Map();J.fires.forEach(([fx,fy,fz],k)=>{for(let y=fy>>4;y<=fy+18>>4;y++)for(let z=fz-6>>4;z<=fz+6>>4;z++)for(let x=fx-6>>4;x<=fx+6>>4;x++){const i=ci(x,y,z),m=W[i]&&M[need(W[i])];if(!m||!m.c)continue;const L=[];
      for(let v=0;v<4096;v++){if(!m.c[v])continue;const X=x*16+(v&15)-fx,Y=y*16+(v>>8)-fy,Z=z*16+(v>>4&15)-fz;if(X<-6||X>6||Z<-6||Z>6||Y<0||Y>18)continue;if((inBox(m.n[v])?pal2At(m.n[v],m.c[v]):PAL[m.c[v]])[3]&F_CO)L.push(v);}
      if(!L.length)continue;if(!QC.has(i))QC.set(i,{a:W[i],f:[],m:new Map()});QC.get(i).f.push([k,L]);}});}
  const look=q=>{const key=q.f.map(f=>on[f[0]]?1:0).join('');if(!key.includes('0'))return q.a;if(!q.m.has(key)){const s=M[q.a],c=s.c.slice(),n=s.n.slice();for(const[k,L]of q.f)if(!on[k])for(const v of L)c[v]=n[v]=0;const id=model(null,{mat:'wood'});M[id].c=c;M[id].n=n;q.m.set(key,id);}return q.m.get(key);};
  function set(s){if(!s||s.fires===undefined)return;const F=s.fires,nw=on.map((v,k)=>Array.isArray(F)?!!F[k]:k<F);if(nw.every((v,k)=>v===on[k]))return;if(!QC)init();const was=on;on=nw;
    nw.forEach((v,k)=>{if(v===was[k])return;const[fx,fy,fz]=J.fires[k],ch=[];for(const[i,q]of QC)if(q.f.some(f=>f[0]===k)){W[i]=look(q);ch.push([i]);}
      let r=0;for(const L of new Set([LIGHTS,J.lights]))for(const l of L)if(l[4]===5&&l[0]===fx&&l[2]===fz+5){if(l.r0===undefined)l.r0=l[3];r=l.r0;l[3]=v?r:1;}
      const b=ch.length?boxOf(ch):[fx-8,fy,fz-8,fx+8,fy+16,fz+8,0];b[6]=r+4;V3.patch(b,()=>V3.touch(false));});}
  return{get J(){return J;},open,set,at_,get on(){return on;}};})();
HERE_.build=()=>{BLDK.open();const s=BLDK.J.start;for(let i=0;i<GX*GZ*2;i++)if(W[i]&&M[W[i]])M[W[i]].mat='wood';me.x=s[0];me.z=s[1];me.y=groundAt(s[0],s[1],24);me.hx=0;me.hz=-1;reshapeAll();cabinsInit();BLDK.set({fires:window.HOSTQ?0:7});};
HERE_.game=s=>BLDK.set(s);
/* its small life: the fires lick and spark, the rot breathes, a pale glint on the black water */
HERE_.step=dt=>{if(blk())return;const F=BLDK.J.fires,R=Math.random;
  for(let k=0;k<F.length;k++){const[x,y,z,s]=F[k];if(!BLDK.on[k]||Math.abs(x-me.x)>230||Math.abs(z-me.z)>330)continue;
    if(R()<dt*(12+s*6))parts.push({x:x+(R()-.5)*(4+s*2),y:y+2+R()*(5+s*2),z:z+2+R()*2,vx:(R()-.5)*4,vy:16+R()*(12+s*5),vz:0,drag:.4,l:.26+R()*.3,f:.2,c:R()<.4?[240,196,255]:R()<.6?[190,96,240]:[132,52,200],s:R()<.55?2:1,em:1,bias:24});
    if(R()<dt*1.6)parts.push({x,y:y+8+s*4,z:z+2,vx:(R()-.5)*12,vy:24+R()*20,vz:(R()-.5)*8,drag:.6,l:.9+R()*.8,f:.5,c:[214,140,255],s:1,em:1,bias:24});}
  if(R()<dt*3){const m=[[278,465],[430,464],[310,514],[490,564]][R()*4|0];parts.push({x:m[0]+(R()-.5)*16,y:26+R()*5,z:m[1]+(R()-.5)*12,vx:(R()-.5)*4,vy:5+R()*6,vz:0,l:1.2+R(),f:.6,c:[186,110,236],s:1,em:1,bias:20});}
  for(let i=parts.length;i--;)if(parts[i].life)parts.splice(i,1);};
