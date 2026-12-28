/* MAFIA 2 island builder test: Blight's Workshop in 3D (23 Dec 2026), ?town=rotw. mafia2-art/town3d/make_int_rotw.py makes the room out of his own picture of it.
   World x = the game's x + 250, world z = its y + 508, the floor is at 32. You come in at [150, 206] of the game.
   Here: what lives in it. The candle flames, the rot turning over in its jar, the wax that bubbles, the embers under it. His hoard (the chest at [150, 102]) stays the game's own: its spot is clear.
   HERE_.game(s): s = {gold: 0 to 1}, the gold light on the hoard's spot while it stands open. Nothing is earned here. */
const ROTWS=(()=>{
  const X0=250,Z0=508,FY=32,N=15,K={s:{gold:0},A:[],ok:false};let J=null;const vi=(x,y,z)=>(y&15)<<8|(z&15)<<4|(x&15),TAU=Math.PI*2;
  /* a corner of the room that moves: a box, how many pictures, how long each stands, and how picture f is painted over what the file has there. Only colours and light: nothing you could bump into */
  const cells=new Map();
  function anim(b,n,every,paint){const a={b,n,every,paint,F:[],t:Math.random()*every,f:Math.random()*n|0,L:[]};for(let y=b[1]>>4;y<=b[4]>>4;y++)for(let z=b[2]>>4;z<=b[5]>>4;z++)for(let x=b[0]>>4;x<=b[3]>>4;x++){const i=ci(x,y,z);let q=cells.get(i);
      if(!q){if(!W[i])continue;const m=M[need(W[i])],id=model(null,{mat:'wood'});q={id,i,c0:m.c.slice(),n0:m.n.slice(),A:[]};M[id].c=q.c0.slice();M[id].n=q.n0.slice();M[id].tw=1;cells.set(i,q);W[i]=id;}
      q.A.push(a);a.L.push(q);}K.A.push(a);return a;}
  function picture(a,f){const T=new Map();for(const q of a.L)T.set(q.i,{q,c:q.c0.slice(),n:q.n0.slice()});const at=(x,y,z)=>T.get(ci(x>>4,y>>4,z>>4)),get=(x,y,z)=>{const t=at(x,y,z);return t?t.c[vi(x,y,z)]:1;},put=(x,y,z,c)=>{const t=at(x,y,z);if(t){t.c[vi(x,y,z)]=c;t.n[vi(x,y,z)]=c?N:0;}};
    const o=new Set();for(const q of a.L)for(const e of q.A)o.add(e);for(const e of o)e.paint(e===a?f:e.f%e.n,put,get,e.b);return[...T.values()].map(t=>[t.q.id,t.c,t.n]);}
  const h3=(x,y,z)=>hs(x,y*3+1,z*7+5);
  function init(){J=TWN.J.shop;const C=J.fl,FS=new Set(C),RS=J.rot,RI=new Map(RS.map((c,i)=>[c,i])),RW=J.rw,WS_=new Set(RW),EI=new Map(J.ember.map((c,i)=>[c,i]));
    /* a flame: a fat foot, a tip that leans and stretches */
    J.fire.forEach(([x,y,z],i)=>anim([x-2,y,z-2,x+2,y+8,z+2],10,.09,(f,put,get,b)=>{for(let Y=b[1];Y<=b[4];Y++)for(let Z=b[2];Z<=b[5];Z++)for(let X=b[0];X<=b[3];X++)if(FS.has(get(X,Y,Z)))put(X,Y,Z,0);
      const T=f/10*TAU,h=5.6+Math.sin(T+i)*.9+Math.sin(T*2+i*2)*.7,sx=Math.sin(T+i*1.7)*.75,sz=Math.cos(T*2+i)*.4;
      for(let k=0;k<h;k++){const u=k/h,r=u<.3?1.05+u*1.2:1.5*(1-u)+.28,cx=x+sx*u*u*1.8,cz=z+sz*u*u*1.5;for(let a=-2;a<=2;a++)for(let e=-2;e<=2;e++){const X=x+a,Z=z+e,d=Math.hypot(X-cx,Z-cz);if(d>r||get(X,y+k,Z)&&!FS.has(get(X,y+k,Z)))continue;put(X,y+k,Z,d<r*.55&&u>.08&&u<.62?C[2+(k&1)]:u<.16||u>.72?C[0]:C[1]);}}}));
    /* the rot: light goes through it, slowly, from ball to ball */
    {const[jx,jy,jz]=J.jar;anim([jx-8,jy,jz-8,jx+7,jy+15,jz+7],16,.15,(f,put,get,b)=>{const T=f/16*TAU;for(let y=b[1];y<=b[4];y++)for(let z=b[2];z<=b[5];z++)for(let x=b[0];x<=b[3];x++){const c=get(x,y,z),i=RI.get(c);if(i===undefined)continue;const p=h3(x>>2,y>>2,z>>2)*TAU,v=Math.sin(T+p)*.95+Math.sin(T-(y-jy)*.35)*.55;put(x,y,z,RS[clamp(i+Math.round(v),0,RS.length-1)]);}});}
    /* the wax: bubbles come up, swell and go */
    {const[kx,ky,kz]=J.pot;anim([kx-7,ky,kz-7,kx+6,ky+3,kz+6],18,.12,(f,put,get,b)=>{for(let y=b[1];y<=b[4];y++)for(let z=b[2];z<=b[5];z++)for(let x=b[0];x<=b[3];x++)if(WS_.has(get(x,y,z)))put(x,y,z,0);
      [[-3,1,2.3],[2.6,3.4,1.8],[.6,-3.6,2],[4.4,-.4,1.5],[-.6,4.6,1.4]].forEach(([a,c,R],n)=>{const u=((f/18*(n%2+1)+n*.37)%1),r=u<.8?R*Math.sqrt(u/.8):0;if(!r){for(let k=0;k<8;k++){const A=k*TAU/8;put(Math.floor(kx+a+Math.cos(A)*R),ky,Math.floor(kz+c+Math.sin(A)*R),RW[4]);}return;}
        for(let y=0;y<3;y++)for(let z=-3;z<=3;z++)for(let x=-3;x<=3;x++){const d=Math.hypot(x,z,y*1.25);if(d<r){const X=Math.floor(kx+a+x),Y=ky+y,Z=Math.floor(kz+c+z);if(!get(X,Y,Z)||WS_.has(get(X,Y,Z)))put(X,Y,Z,RW[x<0&&y>0&&d>r-1.1?5:y>0?4:3]);}}});});
    /* and the embers under it */
      anim([kx-7,FY,kz-7,kx+7,FY+4,kz+7],12,.2,(f,put,get,b)=>{for(let y=b[1];y<=b[4];y++)for(let z=b[2];z<=b[5];z++)for(let x=b[0];x<=b[3];x++){const i=EI.get(get(x,y,z));if(i!==undefined)put(x,y,z,J.ember[clamp(i+Math.round(Math.sin(f/12*TAU+h3(x>>1,y>>1,z>>1)*TAU)*1.3),0,3)]);}});}
    gold(true);K.ok=true;}
  function gold(first){const n=J.lk.indexOf('gold'),o=TWN.J.lights[n];if(!o)return;if(o.r0==null)o.r0=o[3];const r=K.s.gold>0?Math.round(o.r0*K.s.gold):1;if(o[3]===r&&!first)return;const f=()=>{for(const l of LIGHTS)if(l!==o&&l[0]===o[0]&&l[1]===o[1]&&l[2]===o[2])l[3]=r;o[3]=r;V3.touch(false);};first?f():V3.patch([o[0]-8,o[1]-8,o[2]-8,o[0]+8,o[1]+8,o[2]+8,o.r0],f);}
  const seen=b=>{const p=proj((b[0]+b[3])/2,b[1]+4,(b[2]+b[5])/2);return p[0]>cam.rx-30&&p[0]<cam.rx+VW+30&&p[1]>cam.ry-30&&p[1]<cam.ry+VH+40;};
  K.set=s=>{if(!s||s.gold==null)return;const v=Math.round(clamp(+s.gold,0,1)*8)/8;if(v===K.s.gold)return;K.s.gold=v;if(K.ok)gold();};
  K.step=dt=>{if(!K.ok)return;let made=0;for(const a of K.A){if((a.t-=dt)>0)continue;a.t=a.every;a.f=(a.f+1)%a.n;if(!seen(a.b))continue;if(a.L.length&&a.L.some(q=>q.A.length>1)){if(made>2)continue;made++;V3.flame(picture(a,a.f),a.b);continue;}if(!a.F[a.f]){if(made>1)continue;made++;a.F[a.f]=picture(a,a.f);}V3.flame(a.F[a.f],a.b);}};
  K.init=init;K.X0=X0;K.Z0=Z0;K.FY=FY;K.J=()=>J;return K;})();
HERE_.build=()=>{for(let i=0;i<GX*GZ*2;i++)if(W[i]&&M[W[i]])M[W[i]].mat='wood';me.x=400;me.z=714;me.y=groundAt(me.x,me.z,40);me.hx=0;me.hz=-1;ROTWS.init();reshapeAll();cabinsInit();};
HERE_.game=s=>ROTWS.set(s);
/* nobody climbs on his things or walks out over the doorstep; and no fireflies in here */
{const tm=tryMove;tryMove=function(x,z){const X=me.x,Z=me.z,Y=me.y;if(z>ROTWS.Z0+226||!tm(x,z))return false;if(me.y>37&&me.y>Y){me.x=X;me.z=Z;me.y=Y;return false;}return true;};}
{const f=parts.push;parts.push=function(q){return q&&q.life?0:f.apply(parts,arguments);};}
{const R=Math.random,P=q=>{if(!blk())parts.push(q);};
  HERE_.step=dt=>{ROTWS.step(dt);const J=ROTWS.J();if(!J)return;const[jx,jy,jz]=J.jar,[kx,ky,kz]=J.pot;
    /* a thread of smoke off a candle, dust in its light, a breath of rot over the jar, a spark from the embers, a drop off the pot */
    if(R()<dt*3){const f=J.fire[R()*J.fire.length|0];P({x:f[0]+.5,y:f[1]+7,z:f[2]+.5,vx:(R()-.5)*2,vy:9+R()*5,vz:0,drag:.3,l:1.1+R()*.8,f:.8,c:[96,84,92],s:1,bias:16});}
    if(R()<dt*4){const f=J.fire[R()*J.fire.length|0],a=R()*6.28,q=10+R()*34;P({x:f[0]+Math.cos(a)*q,y:ROTWS.FY+8+R()*34,z:f[2]+8+Math.sin(a)*q*.6,vx:(R()-.5)*3,vy:-1.5+R()*2,vz:(R()-.5)*2,l:2.5+R()*2,f:1,c:[214,168,104],s:1,bias:14});}
    if(R()<dt*2.2)P({x:jx+(R()-.5)*12,y:jy+20+R()*4,z:jz+6,vx:(R()-.5)*3,vy:5+R()*5,vz:0,l:1.4+R(),f:.7,c:R()<.4?[216,164,255]:[140,72,214],s:1,em:1,bias:22});
    if(R()<dt*1.6)P({x:kx+(R()-.5)*12,y:ROTWS.FY+3,z:kz+7,vx:(R()-.5)*10,vy:10+R()*12,vz:4,drag:.8,l:.5+R()*.5,f:.3,c:[255,150,60],s:1,em:1,bias:22});
    if(R()<dt*.5)P({x:kx-1+R()*5,y:ky-8,z:kz+11,vx:0,vy:-2,vz:.5,g:60,l:.5,f:.1,c:[190,40,56],s:2,bias:22});};}
