/* MAFIA 2 island builder test: AMETHYST CAY ON FOOT in 3D (23 Dec 2026), ?town=bigcay. mafia2-art/town3d/make_bigcay.py makes it out of the game's own island (amethyst.js, assets/amethyst), one dot = one cube.
   World x = his x + 14, world z = his y - 52. The four heights: 18, 42, 66, 90. The jetty and the lowest ground: 18. The volcano stands on 90 and ends at 212.
   Where you can walk is his own mask, dot for dot, with the height of the floor in it (bigcay.json: walk). HERE_.game(s): s.rocks = how many of the seven rocks have come down in front of the cave (0 to 7),
   s.fire = the camp fire burns (false until the survivors have their camp). No people, no fight, nothing earned: that is the game's own. */
let BCAY=null;
function bcInit(){const J=TWN.J,FH=new Uint8Array(MX*MZ),HI=new Uint8Array(MX*MZ),LVH=[18,42,66,90],st={fire:1,rocks:0};
  /* the floor: a height where you can walk, and how high the ground is where you cannot */
  let bx=[1e9,1e9,-1,-1];J.walk.forEach((s,z)=>{let x=0;for(let i=0;i<s.length;i+=3){const k=s.charCodeAt(i),n=s.charCodeAt(i+1)-35+50*(s.charCodeAt(i+2)-35),w=k===126?68:k<115?k-24:0,h=w||(k<119?LVH[k-115]:0);if(h){FH.fill(w,z*MX+x,z*MX+x+n);HI.fill(h,z*MX+x,z*MX+x+n);bx=[Math.min(bx[0],x),Math.min(bx[1],z),Math.max(bx[2],x+n),Math.max(bx[3],z)];}x+=n;}});
  window.LANDB=bx;window.LANDH=224;
  const at_=(x,z)=>x<0||z<0||x>=MX||z>=MZ?-1:(z|0)*MX+(x|0),ga=groundAt;
  groundAt=function(x,z,y){const i=at_(x,z);return i<0?ga(x,z,y):FH[i]||HI[i]||ga(x,z,y);};
  tryMove=function(x,z){const i=at_(x,z),h=i<0?0:FH[i];if(!h||Math.abs(h-me.y)>7&&FH[at_(me.x,me.z)])return false;me.x=x;me.z=z;me.y=h;return true;};
  waterNear=function(){return null;};
  /* ---------- the things that change: the rocks that shut the cave, the camp fire ---------- */
  const cl=(...h)=>h.map(q=>{let b=6,bd=1e9;for(let k=6;k<256;k++){const c=PAL2[k];if(c[3]||!(c[0]+c[1]+c[2]))continue;const d=Math.abs(c[0]-(q>>16))+Math.abs(c[1]-(q>>8&255))+Math.abs(c[2]-(q&255));if(d<bd){bd=d;b=k;}}return b;});
  const[X0,Y0,Z0]=[J.cave[0]+1,J.cave[1],J.cave[2]+3],RK=[[-14,7,1,10.5],[13,7,2,10.5],[-2,8,3,11.5],[23,6,2,8.5],[-23,6,2,8.5],[8,20,0,10],[-8,21,0,10.5]];let QR=null,QF=null;
  function rockInit(){const C_=cl(0x393548,0x4b4760,0x2f2b3d,0x1b1624,0x625d7a),P=new Map();
    RK.forEach(([a,b,c,r],k)=>{const L=[];for(let i=0;i<16;i++){const u=-.9+1.85*hs(i,k,31),t=i*2.4+hs(i,k,32),q=Math.sqrt(1-u*u);L.push([Math.cos(t)*q,u,Math.sin(t)*q,r*(.74+.26*hs(i,k,33))]);}const R=Math.ceil(r);
      for(let y=-R;y<=R;y++)for(let z=-R;z<=R;z++)for(let x=-R;x<=R;x++){let m=99,n=99,w=0;for(let i=0;i<16;i++){const d=L[i][3]-L[i][0]*x-L[i][1]*y-L[i][2]*z;if(d<m){n=m;m=d;w=i;}else if(d<n)n=d;}if(m<0||b+y<0)continue;
        const l=L[w][1]*.8-L[w][0]*.45+L[w][2]*.12+(hs(x>>1,y>>1,(z>>1)+k*9)-.5)*.2,X=X0+a+x,Y=Y0+b+y,Z=Z0+c+z,key=X+Y*4096+Z*1048576;if(!P.has(key))P.set(key,[]);P.get(key).push([k,m>2.5?C_[2]:n-m<1?(l>.15?C_[4]:C_[3]):l>.45?C_[1]:l>0?C_[0]:l>-.45?C_[2]:C_[3]]);}});
    const by=new Map();for(const[key,v]of P){const X=key%4096,Y=(key/4096|0)%256,Z=key/1048576|0,i=ci(X>>4,Y>>4,Z>>4);if(!by.has(i))by.set(i,[]);by.get(i).push([(Y&15)<<8|(Z&15)<<4|X&15,v]);}
    QR=[...by].map(([i,L])=>{const m=W[i]?M[need(W[i])]:null,F=[W[i]];for(let n=1;n<8;n++){const c=m?m.c.slice():new Uint8Array(4096),b=m?m.n.slice():new Uint8Array(4096);let any=false;for(const[v,q]of L){if(c[v])continue;let h=null;for(const e of q)if(e[0]<n)h=e;if(h){c[v]=h[1];b[v]=15;any=true;}}if(!any){F.push(F[n-1]);continue;}const id=model(null,{mat:'stone'});M[id].c=c;M[id].n=b;F.push(id);}return[i,F];});}
  function fireInit(){const[fx,fz]=J.fire;QF=[];for(let y=1;y<3;y++)for(let z=fz-8>>4;z<=fz+8>>4;z++)for(let x=fx-9>>4;x<=fx+9>>4;x++){const i=ci(x,y,z),m=M[W[i]];if(!m||!m.c)continue;const c=m.c.slice(),b=m.n.slice();let any=false;for(let v=0;v<4096;v++)if(c[v]&&(inBox(b[v])?pal2At(b[v],c[v]):PAL[c[v]])[3]&F_EM){c[v]=0;b[v]=0;any=true;}if(!any)continue;const id=model(null,{mat:'stone'});M[id].c=c;M[id].n=b;QF.push([i,W[i],id]);}}
  function set(s){const ch=[];if(!QR){rockInit();fireInit();}const n=clamp(s.rocks|0,0,7),f=s.fire?1:0;
    if(n!==st.rocks){for(const[i,F]of QR)if(F[n]!==F[st.rocks]){W[i]=F[n];ch.push([i,W[i]]);}st.rocks=n;}
    if(f!==st.fire){for(const[i,a,b]of QF){W[i]=f?a:b;ch.push([i,W[i]]);}st.fire=f;for(const L of[LIGHTS,J.lights])for(const l of L)if(l[0]===J.fire[0]&&l[2]===J.fire[1]+8)l[3]=f?86:1;}
    if(ch.length){const L=ch.map(q=>[q[0]]),b=boxOf(L);b[6]=100;V3.patch(b,()=>V3.touch(false));}}
  BCAY={J,st,set,FH,HI,at_};}
HERE_.build=()=>{bcInit();const s=BCAY.J.start;me.x=s[0];me.z=s[1];me.y=groundAt(s[0],s[1],20);me.hx=0;me.hz=-1;reshapeAll();cabinsInit();if(window.HOSTQ)BCAY.set({rocks:0,fire:0});};
HERE_.game=s=>BCAY.set(s);
/* its own small life: sparks out of the crater, the camp fire, mist on the jungle floor, violet motes and fireflies in the dark */
HERE_.step=dt=>{if(!BCAY||blk())return;const J=BCAY.J,[vx,vy,vz]=J.vol,near=(x,z,d)=>Math.hypot(me.x-x,me.z-z)<d,night=1-Ucur.kd;
  if(near(vx,vz,420)){if(Math.random()<dt*7)parts.push({x:vx+(Math.random()-.5)*26,y:vy-2,z:vz+(Math.random()-.5)*12,vx:(Math.random()-.4)*22,vy:26+Math.random()*34,vz:(Math.random()-.3)*14,g:34,l:1.2+Math.random()*1.2,f:.5,c:Math.random()<.5?[255,190,80]:[255,110,30],s:Math.random()<.3?2:1,em:1,bias:26});}
  if(BCAY.st.fire&&near(J.fire[0],J.fire[1],300)&&Math.random()<dt*9)parts.push({x:J.fire[0]+(Math.random()-.5)*7,y:26+Math.random()*4,z:J.fire[1]+(Math.random()-.5)*6,vx:(Math.random()-.5)*5,vy:14+Math.random()*16,vz:(Math.random()-.5)*4,l:.5+Math.random()*.9,f:.4,c:Math.random()<.5?[255,206,110]:[255,138,42],s:1,em:1,bias:24});
  if(Math.random()<dt*(2+night*7)){const a=Math.random()*6.283,r=40+Math.random()*190,x=me.x+Math.cos(a)*r,z=me.z+Math.sin(a)*r,i=BCAY.at_(x,z),h=i<0?0:BCAY.HI[i];if(h&&Math.abs(h-me.y)<30)parts.push({x,y:h+4+Math.random()*26,z,vx:(Math.random()-.5)*9,vy:(Math.random()-.35)*6,vz:(Math.random()-.5)*9,l:2.2+Math.random()*2.4,f:.8,c:Math.random()<.62?[206,140,255]:[190,255,150],s:1,em:1,bias:20});}};
