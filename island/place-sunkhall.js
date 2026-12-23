/* MAFIA 2 island builder test: the Sunken Hall in 3D (23 Dec 2026), ?town=sunkhall. mafia2-art/town3d/make_int_sunkhall.py makes the hall out of his own picture of it.
   World x = the game's x + 112, world z = its y + 264, the floor is at 32. You come in at [288, 652] of the game.
   Here: everything in it that changes. The four braziers, the five lamps, the three light-stones, the door with its four sockets (it sinks into the floor), the pearl in its shell, the rot that shuts the way north,
   the seven mirrors on their round stones, and the kelp that sways. HERE_.game(s) puts it as the game says; on this page it goes by itself, so there is something to see. Nothing is earned.
   s = {lit: [4 of 0/1, b1 to b4], lamps: [5 of 0/1], node: [3 of 0/1], mir: [7 of 0 to 3], order: how many sockets shine, door: 0 shut to 1 sunk, nest: 1 whole to 0 burnt away, pearl: 1 = taken, altar: 1 = the lantern hangs over it, 0 = taken}. Leave a field out and it stays. */
const SUNK=(()=>{
  const X0=112,Z0=264,FY=32,K={cells:new Map(),G:[],s:{lit:[0,0,0,0],lamps:[0,0,0,0,0],node:[0,0,0],mir:[2,3,3,2,3,3,3],order:0,door:0,nest:1,pearl:0,altar:1},ok:false,mine:!window.HOSTQ};
  const BR=[[348,584],[77,146],[470,486],[496,144]],LA=[[80,420],[58,318],[96,224],[462,214],[532,170]],cell=(c,r)=>[470+22*c,330+26*r],NO=[cell(1,1),cell(3,3),cell(3,5)],MI=[[3,1],[1,2],[3,6],[2,2],[1,0],[3,2],[2,0]].map(q=>cell(...q)),SOL=[2,1,3,0,1,1,3],SH=[[288,648,30],[206,392,24],[372,446,24]],N=15;
  K.BR=BR;K.LA=LA;K.MI=MI;let J=null,DU=new Map();
  const vi=(x,y,z)=>(y&15)<<8|(z&15)<<4|(x&15),h3=(x,y,z)=>hs(x,y*3+1,z*7+5);
  /* a group: a box of the world that changes, and how it is painted over what the file has there. paint(put, get): put(x,y,z,colour) */
  function group(b,paint,skip){const g={b,paint,L:[],sway:skip};for(let y=b[1]>>4;y<=b[4]>>4;y++)for(let z=b[2]>>4;z<=b[5]>>4;z++)for(let x=b[0]>>4;x<=b[3]>>4;x++){const i=ci(x,y,z);let q=K.cells.get(i);
      if(!q){const m=W[i]?M[need(W[i])]:null,id=model(null,{mat:'stone'});q={i,id,x:x*16,y:y*16,z:z*16,c0:m&&m.c?m.c.slice():new Uint8Array(4096),n0:m&&m.n?m.n.slice():new Uint8Array(4096),g:[]};M[id].c=q.c0.slice();M[id].n=q.n0.slice();M[id].tw=1;K.cells.set(i,q);}
      q.g.push(g);g.L.push(q);}K.G.push(g);return g;}
  const inB=(b,x,y,z)=>x>=b[0]&&x<=b[3]&&y>=b[1]&&y<=b[4]&&z>=b[2]&&z<=b[5];
  /* cells painted again from the file's own cubes, group after group */
  function redo(Q){const T=new Map();for(const q of Q)T.set(q.i,{q,c:q.c0.slice(),n:q.n0.slice()});const gs=new Set();for(const q of Q)for(const g of q.g)gs.add(g);
    const get=(x,y,z)=>{const t=T.get(ci(x>>4,y>>4,z>>4));return t?t.c[vi(x,y,z)]:0;},put=(x,y,z,c)=>{const t=T.get(ci(x>>4,y>>4,z>>4));if(!t)return;const v=vi(x,y,z);t.c[v]=c;t.n[v]=c?N:0;};
    for(const g of gs)g.paint(put,get,g.b);for(const{q,c,n}of T.values()){M[q.id].c=c;M[q.id].n=n;}}
  function show(gs){const Q=new Set();for(const g of gs)for(const q of g.L)Q.add(q);redo(Q);const sw=[];for(const q of Q)if(W[q.i]!==q.id){W[q.i]=q.id;sw.push(q);}
    if(!K.ok)return;V3.repaint([...Q].map(q=>q.id),grow(gs));if(sw.length)V3.patch([...grow(gs),0],()=>V3.touch(false));}
  const grow=gs=>{const b=[1e9,1e9,1e9,-1e9,-1e9,-1e9];for(const g of gs)for(let k=0;k<3;k++){b[k]=Math.min(b[k],g.b[k]-2);b[k+3]=Math.max(b[k+3],g.b[k+3]+3);}return b;};
  /* what glows goes dull */
  const dull=on=>(put,get,b)=>{if(on())return;for(let y=b[1];y<=b[4];y++)for(let z=b[2];z<=b[5];z++)for(let x=b[0];x<=b[3];x++){const d=DU.get(get(x,y,z));if(d)put(x,y,z,d);}};
  let DOOR=null,ROT=null;
  const slab=(px,py,pz)=>{const dx=px+.5-288-X0;return Math.abs(dx)<18&&(py-FY<22||Math.hypot(dx,py+.5-FY-22)<18);};
  function init(){J=TWN.J.hall;J.dull.forEach(q=>DU.set(q[0],q[1]));const S=K.s,G=K.g={};
    {const off=BR.map((q,i)=>dull(()=>S.lit[i]));G.lit=BR.map(([x,z],i)=>group([x+X0-14,FY+20,z+Z0-16,x+X0+14,FY+48,z+Z0+13],(put,get,b)=>{off[i](put,get,b);if(S.lit[i])fire(i,0,put,get);}));}
    G.lamps=LA.map(([x,z],i)=>group([x+X0-7,FY+7,z+Z0-9,x+X0+8,FY+26,z+Z0+6],dull(()=>S.lamps[i])));
    G.node=NO.map(([x,z],i)=>group([x+X0-7,FY+3,z+Z0-9,x+X0+8,FY+26,z+Z0+7],dull(()=>S.node[i])));
    {const[a,b,y0,y1,z0,z1]=J.door,B=[a+X0,y0,z0+Z0,b+X0-1,y1,z1+Z0-1],at_=(x,y,z)=>{const m=M[W[ci(x>>4,y>>4,z>>4)]];return m&&m.c?m.c[vi(x,y,z)]:0;};DOOR=[];for(let y=B[1];y<=B[4];y++)for(let z=B[2];z<=B[5];z++)for(let x=B[0];x<=B[3];x++)if(slab(x,y,z)){const c=at_(x,y,z);if(c)DOOR.push([x,y,z,c]);}
      G.door=[group(B,(put,get,q)=>{const d=Math.round(S.door*42);for(const[x,y,z]of DOOR)put(x,y,z,0);for(const[x,y,z,c]of DOOR){if(y-d<FY)continue;let k=c;if(DU.has(c)){let j=0,e=99;J.sock.forEach((s,n)=>{const w=Math.abs(x-X0-s);if(w<e){e=w;j=n;}});if(j>=S.order)k=DU.get(c);}put(x,y-d,z,k);}})];}
    {const P=new Set(J.pearl);G.pearl=[group([288+X0-4,FY+18,606+Z0-5,288+X0+5,FY+26,606+Z0+4],(put,get,b)=>{if(!S.pearl)return;for(let y=b[1];y<=b[4];y++)for(let z=b[2];z<=b[5];z++)for(let x=b[0];x<=b[3];x++)if(P.has(get(x,y,z)))put(x,y,z,0);})];}
    {const R=new Set(J.rot),hot=J.coal;G.nest=[group([468+X0,FY-1,240+Z0,538+X0,FY+34,292+Z0],(put,get,b)=>{const k=1-S.nest;if(k<=0)return;for(let y=b[1];y<=b[4];y++)for(let z=b[2];z<=b[5];z++)for(let x=b[0];x<=b[3];x++){if(!R.has(get(x,y,z)))continue;
        const e=Math.hypot((x-X0-503)/34,(z-Z0-266)/24),v=.2*h3(x>>2,y>>2,z>>2)+.06*h3(x>>1,y>>1,z>>1)+.74*Math.min(1,e*1.1),t=k*1.02;if(v<t)put(x,y,z,0);else if(v<t+.05)put(x,y,z,hot[t+.05-v>.042?2:t+.05-v>.026?1:0]);}})];}
    G.mir=MI.map(([x,z],i)=>group([x+X0-9,FY+4,z+Z0-9,x+X0+9,FY+23,z+Z0+9],(put,get)=>{const a=S.mir[i]*Math.PI/4,c=Math.cos(a),s=Math.sin(a),P=J.pane,T=J.stone;
      for(let dz=-9;dz<=9;dz++)for(let dx=-9;dx<=9;dx++){const u=dx*c+dz*s,v=dz*c-dx*s,au=Math.abs(u),av=Math.abs(v);if(au>7.7||av>1.75)continue;const top=21-(au>5.4?(au-5.4)*2.2:0)-(av>1?1:0);
        if(au>6.4&&av<1.75)for(let y=4;y<9-(au>7.2?2:0);y++)put(x+X0+dx,FY+y,z+Z0+dz,T[y>7?5:3]);if(av<1.75)for(let y=4;y<6;y++)put(x+X0+dx,FY+y,z+Z0+dz,T[y>4?5:2]);if(au>7.2||av>1.2)continue;
        for(let y=6;y<=top;y++){const e=top-y<1.2||au>6.3,w=Math.floor(u+y*.55+40)%9;put(x+X0+dx,FY+y,z+Z0+dz,e?J.crys[5]:P[w<2?4:w<4?3:y<9?0:y<13?1:2]);}}}));
    /* kelp, where the game has it: the same dice. (Not the strands it has in the two doorways: here they would stand in the way) */
    {const RO={E:[196,560,380],G:[150,330,426],W:[34,120,120],M:[456,300,548],N:[444,118,548],S:[222,128,354]};let sd=11;const rnd=()=>(sd=sd*16807%2147483647)/2147483647;K.kelp=[];
      for(const k of['E','G','W','M','N','S']){const r=RO[k],n=Math.round((r[2]-r[0])/26);for(let i=0;i<n;i++){const x=r[0]+6+rnd()*(r[2]-r[0]-12);if(k==='G'&&Math.abs(x-288)<26)continue;if(k==='S'&&Math.abs(x-288)<30)continue;const hh=rnd(),ph=rnd(),cc=rnd();if(k==='E'&&x>260&&x<316||k==='M'&&x>478&&x<528)continue;K.kelp.push({x:Math.round(x)+X0,z:r[1]+Z0+1,h:12+Math.floor(hh*10)*1.5|0,ph:ph*6.28,c:cc<.5?0:1});}}
      for(const k of K.kelp){k.g=group([k.x-6,FY,k.z-1,k.x+7,FY+k.h,k.z+1],(put,get)=>leaf(k,0,put,get),true);k.F=[];}}
    show(K.G);K.ok=true;lamps(true);}
  /* one strand of it in picture f of 12: a ribbon two wide, leaves to both sides, a second shorter ribbon behind */
  function leaf(k,f,put,get){const C=J.kelp[k.c],T=f/12*6.283,dot=(x,y,z,c)=>{if(!get(x,y,z))put(x,y,z,c);};for(const[ox,oh,oz]of[[0,1,0],[3,.62,1],[-3,.5,0]]){const h=Math.floor(k.h*oh);for(let y=0;y<h;y++){const s=Math.round(Math.sin(T+k.ph-y*.24+ox)*(y/k.h)*3.4),x=k.x+ox+s,z=k.z+oz;dot(x,FY+y,z,C[y<2?0:y>h-3?3:1]);dot(x+1,FY+y,z,C[y<2?0:y>h-3?3:2]);if(y>2&&y%4===2){const q=y%8===2?2:-1;dot(x+q,FY+y,z,C[2]);dot(x+q+(q>0?1:-1),FY+y+1,z,C[3]);}}}}
  /* the violet fire in a bowl, picture f of 10: tongues that lean, stretch and tear off at the tip, white at the heart */
  const TNG=[[0,0,20,4.6],[-4.6,1.5,13,3.4],[4.8,.6,14.5,3.4],[-1.4,4.2,11,3.2],[1.8,-4.4,12.5,3.2]];
  function fire(i,f,put,get){const[bx,bz]=BR[i],C=J.coal,T=f/10*6.283,B=new Map();for(let n=0;n<TNG.length;n++){const[ox,oz,h0,r0]=TNG[n],o=n*2.1+i,h=h0*(1+.2*Math.sin(T*(n%2+1)+o)+.1*Math.sin(T*3+o*2));
      for(let y=0;y<h+3;y++){const u=y/h,tear=u>.72&&Math.sin(y*1.3-T*2+o)>.35;if(u>1.12||tear)continue;const r=r0*Math.pow(Math.max(0,1.12-u),.62)*(y<2?.8:1),lx_=ox+Math.sin(T-y*.36+o)*u*2.6,lz_=oz+Math.cos(T*2-y*.3+o)*u*1.5;
        for(let dz=-5;dz<=5;dz++)for(let dx=-5;dx<=5;dx++){const x=Math.round(ox*(1-u*.35)+lx_-ox+dx),z=Math.round(oz*(1-u*.35)+lz_-oz+dz),e=Math.hypot(dx,dz)/Math.max(.6,r);if(e>1)continue;const k=(x+16)+(z+16)*32+y*1024,w=u*.95+Math.sin(dx*1.9+n+T+y*.35)*.13+(dz<0?.12:0);B.set(k,Math.min(B.has(k)?B.get(k):9,w));}}}
    for(const[k,w]of B){const x=(k&31)-16+bx+X0,z=(k>>5&31)-16+bz+Z0-1,y=(k>>10)+FY+25;if(y>FY+47||get(x,y,z))continue;put(x,y,z,w<.2?C[3]:w<.5?C[2]:w<.84?C[1]:C[0]);}}
  const FF=[[],[],[],[]];let ft=0,ff=0;
  function fires(dt){if((ft-=dt)>0)return;ft=.095;ff=(ff+1)%10;let made=0;BR.forEach(([bx,bz],i)=>{if(!K.s.lit[i])return;const x=bx+X0,z=bz+Z0,p=proj(x,FY+30,z);if(p[0]<cam.rx-30||p[0]>cam.rx+VW+30||p[1]<cam.ry-30||p[1]>cam.ry+VH+50)return;const f=(ff+i*3)%10;
      if(!FF[i][f]){if(made>0)return;made++;const T=new Map();for(const q of K.g.lit[i].L)if(q.y+15>=FY+25)T.set(q.i,{q,c:q.c0.slice(),n:q.n0.slice()});fire(i,f,(x,y,z,c)=>{const t=T.get(ci(x>>4,y>>4,z>>4));if(t){t.c[vi(x,y,z)]=c;t.n[vi(x,y,z)]=N;}},(x,y,z)=>{const t=T.get(ci(x>>4,y>>4,z>>4));return t?t.c[vi(x,y,z)]:1;});FF[i][f]=[...T.values()].map(t=>[t.q.id,t.c,t.n]);}
      V3.flame(FF[i][f],[x-12,FY+22,z-12,x+13,FY+48,z+12]);});}
  let kt=0,kf=0;
  function kelp(dt){if((kt-=dt)>0)return;kt=.14;kf=(kf+1)%12;let made=0;for(const k of K.kelp){if(Math.abs(k.x-me.x)>210||me.z-k.z>330||k.z-me.z>190)continue;const p=proj(k.x,FY+8,k.z);if(p[0]<cam.rx-20||p[0]>cam.rx+VW+20||p[1]<cam.ry-20||p[1]>cam.ry+VH+40)continue;
      const f=(kf+(k.ph*2|0))%12;if(!k.F[f]){if(made>2)continue;made++;const T=new Map();for(const q of k.g.L)T.set(q.i,{q,c:q.c0.slice(),n:q.n0.slice()});const get=(x,y,z)=>{const t=T.get(ci(x>>4,y>>4,z>>4));return t?t.c[vi(x,y,z)]:1;},put=(x,y,z,c)=>{const t=T.get(ci(x>>4,y>>4,z>>4));if(t){t.c[vi(x,y,z)]=c;t.n[vi(x,y,z)]=N;}};
        for(const o of K.kelp)if(o.g.L.some(q=>T.has(q.i)))leaf(o,o===k?f:(f-(k.ph*2|0)+(o.ph*2|0)+24)%12,put,get);k.F[f]=[...T.values()].filter(t=>t.q.g.every(g=>g.sway)).map(t=>[t.q.id,t.c,t.n]);}
      V3.flame(k.F[f],[k.x-9,FY,k.z-2,k.x+11,FY+k.h+2,k.z+3]);}}
  /* the lamps follow */
  const want=([k,i])=>{const S=K.s;return k==='lit'?S.lit[i]:k==='lamp'?S.lamps[i]:k==='node'?S.node[i]:k==='pearl'?!S.pearl:k==='altar'?(S.altar?1:.45):k==='nest'?S.nest>.4:k==='sock'?(S.order>0&&S.door<.8?.55+S.order*.12:0):1;};
  function lamps(first){J.lk.forEach((k,n)=>{const o=TWN.J.lights[n];if(o.r0==null)o.r0=o[3];const v=want(k),r=v?Math.round(o.r0*(v===true||v===1?1:v)):1;if(o[3]===r&&!first)return;const f=()=>{for(const l of LIGHTS)if(l!==o&&l[0]===o[0]&&l[1]===o[1]&&l[2]===o[2])l[3]=r;o[3]=r;V3.touch(false);};first?f():V3.patch([o[0]-8,o[1]-8,o[2]-8,o[0]+8,o[1]+8,o[2]+8,o.r0],f);});}
  const same=(a,b)=>Array.isArray(a)?a.every((v,i)=>v===b[i]):a===b;
  K.set=s=>{if(!K.ok){Object.assign(K.s,s);return;}const S=K.s,ch=[];for(const k in s){if(!(k in S)||s[k]==null)continue;let v=Array.isArray(s[k])?s[k].map(Number):Number(s[k]);if(k==='nest')v=Math.round(v*12)/12;if(k==='door')v=Math.round(v*42)/42;if(same(v,S[k]))continue;
      if(Array.isArray(v))v.forEach((q,i)=>{if(q!==S[k][i])ch.push(K.g[k][i]);});else ch.push(...(K.g[k==='order'?'door':k]||[]));S[k]=v;}if(ch.length)show(ch);lamps();};
  K.init=init;K.step=dt=>{if(K.ok){kelp(dt);fires(dt);}};K.SOL=SOL;K.SH=SH;K.X0=X0;K.Z0=Z0;K.FY=FY;return K;})();
HERE_.build=()=>{for(let i=0;i<GX*GZ*2;i++)if(W[i]&&M[W[i]])M[W[i]].mat='stone';me.x=400;me.z=916;me.y=groundAt(me.x,me.z,40);me.hx=0;me.hz=-1;SUNK.init();reshapeAll();cabinsInit();};
HERE_.game=s=>SUNK.set(s);
/* nobody climbs on the altar, the bowls or the stones; and no fireflies down here */
{const tm=tryMove;tryMove=function(x,z){const X=me.x,Z=me.z,Y=me.y;if(!tm(x,z))return false;if(me.y>38&&me.y>Y){me.x=X;me.z=Z;me.y=Y;return false;}return true;};}
{const f=parts.push;parts.push=function(q){return q&&q.life?0:f.apply(parts,arguments);};}
{const S=SUNK.s,near=(x,z,r)=>Math.hypot(me.x-x-SUNK.X0,me.z-z-SUNK.Z0)<r,R=Math.random,P=q=>{if(!blk())parts.push(q);};let doorT=-1,nestT=-1,mt=0;
  const bub=(x,y,z)=>P({x,y,z,vx:(R()-.5)*3,vy:14+R()*8,vz:0,l:1.4+R(),f:.3,c:[176,226,244],s:1,em:1,bias:20});
  /* this page only: the lamps and bowls take light as you come by, a mirror turns an eighth at the button, and what follows from that follows */
  function alone(dt){const s={},on=(k,i,v)=>{(s[k]=s[k]||S[k].slice())[i]=v;};if(!S.pearl&&near(288,616,14)){s.pearl=1;snd('tap_glass',{vol:.6,rate:1.3});buzz(10);}
    SUNK.LA.forEach(([x,z],i)=>{if(!S.lamps[i]&&near(x,z+4,16)){on('lamps',i,1);snd('tap_glass',{vol:.4,rate:1+i*.08});}});[0,1,3].forEach(i=>{const[x,z]=SUNK.BR[i];if(!S.lit[i]&&near(x,z+6,20)){on('lit',i,1);snd('tap_glass',{vol:.5,rate:.8});}});
    if(nestT<0&&S.mir.every((v,i)=>v===SUNK.SOL[i])){nestT=0;s.node=[1,1,1];on('lit',2,1);}if(nestT>=0&&nestT<2.6){nestT+=dt;s.nest=Math.max(0,1-nestT/2.4);}
    const n=(s.lit||S.lit).filter(Boolean).length;if(n!==S.order)s.order=n;if(n===4&&doorT<0)doorT=0;if(doorT>=0&&doorT<5){doorT+=dt;const u=clamp((doorT-1)/3.4,0,1);s.door=u*u*(3-2*u);}SUNK.set(s);}
  ACT_ICO.skturn=['...KKKKK..','..KWWWWWK.','.KWKKKKWWK','KWK....KWK','KWK..KKKWK','.K..KWWWWW','.....KWWWK','KWK...KWK.','.KWKKK.K..','..KKK.....'];
  if(SUNK.mine)SPOTS.sunkhall=SUNK.MI.map(([x,z],i)=>[x+SUNK.X0,z+SUNK.Z0,20,'skturn',()=>{const m=S.mir.slice();m[i]=(m[i]+1)%4;SUNK.set({mir:m});snd('tap_stone',{vol:.6,rate:.9});buzz(8);}]);
  const PUR=[[122,54,208],[176,114,248],[230,200,255],[255,255,255]];
  HERE_.step=dt=>{SUNK.step(dt);if(SUNK.mine)alone(dt);const X=SUNK.X0,Z=SUNK.Z0,FY=SUNK.FY;
    /* sparks off the violet fires */
    SUNK.BR.forEach(([x,z],i)=>{if(!S.lit[i]||Math.abs(z+Z-me.z)>280||Math.abs(x+X-me.x)>260)return;if(R()<dt*7){const a=R()*6.28,q=R()*5;P({x:x+X+.5+Math.cos(a)*q,y:FY+36+R()*8,z:z+Z-1.5+Math.sin(a)*q,vx:(R()-.5)*8,vy:20+R()*18,vz:(R()-.5)*6,drag:.5,l:.7+R()*.7,f:.3,c:PUR[R()*3|0],s:R()<.3?2:1,em:1,bias:26});}});
    /* motes going down in the three shafts */
    for(const[x,z,r]of SUNK.SH)if(Math.abs(z+Z-me.z)<240&&Math.abs(x+X-me.x)<220&&R()<dt*7){const a=R()*6.28,q=Math.sqrt(R())*r*.8;P({x:x+X+Math.cos(a)*q-6,y:FY+30+R()*46,z:z+Z+Math.sin(a)*q*.7,vx:1.6,vy:-5-R()*5,vz:(R()-.5)*2,l:3+R()*2,f:1,c:R()<.4?[236,252,255]:[150,220,240],s:1,em:1,bias:18});}
    if(S.nest<1&&S.nest>0&&R()<dt*40)P({x:X+486+R()*34,y:FY+4+R()*22,z:Z+262+R()*16,vx:(R()-.5)*14,vy:12+R()*20,vz:(R()-.5)*8,drag:.6,l:.6+R()*.6,f:.3,c:PUR[R()*3|0],s:R()<.3?2:1,em:1,bias:24});
    if(S.door>0&&S.door<1&&R()<dt*46)P({x:X+270+R()*36,y:FY+1,z:Z+330+R()*3,vx:(R()-.5)*16,vy:5+R()*12,vz:4+R()*9,drag:1.4,l:.7+R()*.8,f:.5,c:R()<.5?[120,138,150]:[86,104,118],s:R()<.4?2:1,bias:20});
    /* a glint on the crystals of the arch */
    if(R()<dt*2.2&&Math.abs(me.z-Z-360)<240){const a=R()*Math.PI;P({x:X+288+Math.cos(a)*23,y:FY+24+Math.sin(a)*24,z:Z+333,vx:0,vy:2,vz:0,l:.5,f:.25,c:[255,244,255],s:R()<.4?2:1,em:1,bias:26});}
    if(SUNK.mine&&R()<dt*2.4)bub(me.x+(R()-.5)*220,FY+2,me.z+(R()-.5)*220);};}
