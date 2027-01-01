/* LOOSE THINGS IN THREE DIMENSIONS (24 Dec 2026). Chris: "they are still 2D and they aren't 3D in the world. They're just 2D pasted ... Even the small props".
   Models of tiny cubes for whatever the game puts down, throws or lets fall. The game says what is where for every picture (p3d.js -> PR3.frame), nothing here moves by itself.
   PR3.def(name, wide, high, deep, (put, C, K) => { put(x, y, z, C(0xrrggbb)) }, {pv: 'mid'}): made the first time it is asked for. C(colour, flag): flag 7 = always bright, 1 = a lit window. K: helpers for round and rough shapes.
   Its foot is the middle of its bottom, or its own middle with pv 'mid'. Front looks to +z. A cube of a model is as big as a cube of the world */
const PR3=(()=>{
  const ROW=[null],KEY=new Map(),PAL_=VPAL.length;VPAL.push(ROW);VPAL.v=1;
  const C=(h,f=0)=>{const k=h+'|'+f;let i=KEY.get(k);if(!i){if(ROW.length>255){let b=1,bd=1e9;ROW.forEach((c,j)=>{if(!c||c[3]!==f)return;const d=Math.abs(c[0]-(h>>16))+Math.abs(c[1]-(h>>8&255))+Math.abs(c[2]-(h&255));if(d<bd){bd=d;b=j;}});i=b;}else{ROW.push([h>>16,h>>8&255,h&255,f]);i=ROW.length-1;VPAL.v++;}KEY.set(k,i);}return i;};
  /* {own: 1}: a model with its own 255 colours (somebody's photo on a wall), so it takes none of everybody's */
  const OWN=new Map(),ownRow=n=>{let o=OWN.get(n);if(!o){const R=[null],K=new Map();VPAL.push(R);VPAL.v++;o={i:VPAL.length-1,C:(h,f=0)=>{const k=h+'|'+f;let i=K.get(k);if(!i){if(R.length>255)return 255;R.push([h>>16,h>>8&255,h&255,f]);i=R.length-1;K.set(k,i);VPAL.v++;}return i;}};OWN.set(n,o);}return o;};
  const D=new Map(),N=(x,y,z)=>hs(x,y,z);
  /* K.lathe: turned on a wheel, L = [[height, radius, (x, y, z, d) => colour or colour], ...]; K.ball; K.box with worn edges; K.pick: one of some tones, by a rough pattern */
  const mkK=put=>({n:N,pick:(L,x,y,z,s=1)=>L[Math.min(L.length-1,N(x>>s,y>>s,z>>s)*L.length|0)],
    lathe(cx,cz,L){for(const[y,r,c]of L){const q=Math.ceil(r);for(let z=-q-1;z<=q+1;z++)for(let x=-q-1;x<=q+1;x++){const X=Math.round(cx+x),Z=Math.round(cz+z),d=Math.hypot(X-cx,Z-cz);if(d>r)continue;const k=typeof c==='function'?c(X-cx,y,Z-cz,d/r):c;if(k)put(X,y,Z,k);}}},
    ball(cx,cy,cz,rx,ry,rz,c){for(let y=Math.floor(cy-ry);y<=cy+ry;y++)for(let z=Math.floor(cz-rz);z<=cz+rz;z++)for(let x=Math.floor(cx-rx);x<=cx+rx;x++){const a=(x-cx)/rx,b=(y-cy)/ry,e=(z-cz)/rz,d=a*a+b*b+e*e;if(d>1)continue;const k=typeof c==='function'?c(a,b,e,d,x,y,z):c;if(k)put(x,y,z,k);}},
    box(x0,y0,z0,x1,y1,z1,c){for(let y=y0;y<=y1;y++)for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++){const k=typeof c==='function'?c(x,y,z,(x===x0||x===x1)+(y===y0||y===y1)+(z===z0||z===z1)):c;if(k)put(x,y,z,k);}},
    line(a,b,r,c){const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])*2);for(let i=0;i<=n;i++){const t=i/n,R=Array.isArray(r)?r[0]+(r[1]-r[0])*t:r,p=[0,1,2].map(j=>a[j]+(b[j]-a[j])*t),q=Math.ceil(R);for(let y=-q;y<=q;y++)for(let z=-q;z<=q;z++)for(let x=-q;x<=q;x++){const X=Math.round(p[0]+x),Y=Math.round(p[1]+y),Z=Math.round(p[2]+z);if(Math.hypot(X-p[0],Y-p[1],Z-p[2])>Math.max(R,.5))continue;const k=typeof c==='function'?c(t,X,Y,Z):c;if(k)put(X,Y,Z,k);}}}});
  const def=(n,w,h,d,f,o={})=>{if(D.has(n)&&D.get(n).m!=null&&window.V3)V3.free(D.get(n).m);D.set(n,{w,h,d,f,o,m:null});};
  const get=n=>{const q=D.get(n);if(!q)return null;if(q.m==null){const own=q.o.own?ownRow(n):null;q.pal=own?own.i:PAL_;q.m=volOf(q.w,q.h,q.d,q.w/2,q.d/2,put=>q.f(put,own?own.C:C,mkK(put)));q.pv=q.o.pv==='mid'?[q.w/2,q.h/2,q.d/2]:q.o.pv||[q.w/2,0,q.d/2];}return q;};
  /* turned: a round the upright, then tipped forward (pit), then over to the side (rol) */
  const turn=(a=0,p=0,r=0)=>{const c=Math.cos(a),s=Math.sin(a),cp=Math.cos(p),sp=Math.sin(p),cr=Math.cos(r),sr=Math.sin(r),X=[c,0,-s],Z=[s,0,c],Y=[0,1,0],mix=(A,B,u,v)=>[A[0]*u+B[0]*v,A[1]*u+B[1]*v,A[2]*u+B[2]*v],Z2=mix(Z,Y,cp,-sp),Y2=mix(Z,Y,sp,cp),X3=mix(X,Y2,cr,sr),Y3=mix(X,Y2,-sr,cr);return[...X3,...Y3,...Z2];};
  const old=new Map(),miss=new Set();
  function frame(B,M,V,L){PROPS.length=0;const seen_=new Map();for(const b of B){const q=get(b.m);if(!q){if(!miss.has(b.m)){miss.add(b.m);console.warn('no model',b.m);}continue;}if(PROPS.length>=72)break;const i=(seen_.get(b.m)||0)+1;seen_.set(b.m,i);const k=b.key!=null?b.m+'~'+b.key:b.m+i;let v=old.get(k);if(!v||v.m!==q.m)old.set(k,v={m:q.m,pal:q.pal,ph:0,t:0,un:0,gl:0});
      const st=v.x===b.x&&v.y===b.y&&v.z===b.z&&v.qa===b.a;v.sl=st?1:0;v.qa=b.a;v.x=b.x;v.y=b.y;v.z=b.z;v.a=b.a||0;v.R=b.R||turn(b.a,b.pit,b.rol);v.pv=q.pv;v.k3=b.s||1;v.tint=b.tint;v.fade=b.fade||0;v.ns=b.ns;v.un=b.un|0;v.lamp=b.lamp|0;v.hd=b.hide;v.n_=H_.n;PROPS.push(v);}
    if(H_.n++%120===0)for(const[k,v]of old)if(v.n_<H_.n-240)old.delete(k);FX3.M=M;FX3.V=V;FX3.L=L;}
  const H_={n:0};
  const part=o=>{if(parts.length<390)parts.push(o);};
  return{def,get,C,turn,frame,part,has:n=>D.has(n),names:()=>[...D.keys()],ROW};})();
