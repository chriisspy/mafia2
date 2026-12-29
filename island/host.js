/* THE GAME'S WORLD (23 Dec 2026). Chris: "make sure everything is implemented to the game perfectly with functions from the original game and this new world working perfectly".
   island-test.html?host=1 is this same 3D world without any life of its own: it sits unseen behind the real game (w3d.js), which says where you stand, what time it is and when to draw,
   takes the picture and puts its own people, quests and shops on top. So there is one game, and this is what it looks like.
   Nothing here saves, makes a sound, shows a button or walks anywhere by itself. */
const HOST=!window.HOSTQ?null:(()=>{
  const H={ready:false,err:null,look:null,bodies:[],lead:0,n:0},Q=window.HOSTQ;
  /* one picture: everything that was waiting for the next one */
  H.tick=t=>{const L=Q.splice(0);BODY.length=0;BODY.push(...H.bodies.slice(0,24));H.n++;for(const f of L)f(t);H.lead=0;return Q.length>0;};
  audio=()=>null;saveNow=()=>{clearTimeout(saveT);saveT=0;};footTrip=()=>{};footIn=()=>{};tryDoor=()=>false;drawPeople=()=>{};delete HERE_.folk;auto=false;
  /* nobody in here talks or fishes: the game does. (The estate agent said hello to nobody when the town opened, and every touch went to turning HIS page: two fingers did nothing for the first seconds, 23 Dec 2026) */
  say=()=>{};TALK=null;fsWaterTap=()=>null;
  for(const n of['folkStep','townFolk'])try{(0,eval)(`${n}=()=>{}`);}catch(e){}
  /* the game says where the camera looks: you, or something else for a moment */
  {const h=camHome;camHome=function(){if(!H.look)return h();const k=[me.x,me.y,me.z];[me.x,me.z]=H.look;me.y=groundAt(me.x,me.z,k[1]);const r=h();[me.x,me.y,me.z]=k;return r;};}
  {const cs=camStep;camStep=dt=>{const w=me.walk;me.walk=H.lead;cs(dt);me.walk=w;};}
  /* the time of day comes from the game too */
  H.time=f=>{if(DARK)return;const d=Math.abs(f-T);T=f;H.tq=(H.tq||0)+1;if(d>.003||H.tq>600){H.tq=0;relight();}};
  H.snap=()=>{camSnap();};
  /* the very edge of the water: you stand at the height of the wet sand, never on the bottom of the sea (from there no step up is small enough) */
  const dry=y=>y>SEA||y===WADE?y:SEA+1;
  H.put=(x,z,y)=>{const far=Math.hypot(x-me.x,z-me.z)>90;me.x=x;me.z=z;me.y=dry(groundAt(x,z,y===undefined?far?24:me.y:y));if(far)camSnap();return me.y;};
  H.gy=(x,z,y)=>groundAt(x,z,y===undefined?24:y);
  /* one step in the world (a, b). The same rules as walking on the test page */
  H.walk=(x,z,a,b,d,dt)=>{if(Math.abs(me.x-x)>.01||Math.abs(me.z-z)>.01)H.put(x,z);
    if(!glide(a,b,d)){if((me.wd=(me.wd||0)+dt)>4){me.wd=0;if(wedged())freeMe();}}else me.wd=0;return[me.x,me.z,me.y];};
  /* only asking, nothing moves (putting you there and back once left you standing on the sea floor): could you walk on from (x, z), on about the same level? */
  const asIs=f=>{const o=[me.x,me.y,me.z,me.wd];try{return f();}finally{[me.x,me.y,me.z,me.wd]=o;}},run=(x,z,y,a,b,n)=>{me.x=x;me.z=z;me.y=y;for(let i=0;i<n;i+=2)if(!tryMove(me.x+a*2,me.z+b*2))return false;return true;};
  H.probe=(x,z,a,b,d)=>asIs(()=>{const y=groundAt(x,z,me.y);return(y>SEA||y===WADE)&&Math.abs(y-me.y)<6&&run(x,z,y,a,b,d);});
  /* stuck (unstuck.js): in how many of eight directions there is room to walk, and the nearest spot with plenty of it */
  const roomAt=(x,z,y)=>{let n=0;for(let k=0;k<8;k++)if(run(x,z,y,Math.cos(k*Math.PI/4),Math.sin(k*Math.PI/4),12))n++;return n;};
  H.ways=()=>asIs(()=>roomAt(me.x,me.z,me.y));
  H.nook=may=>asIs(()=>{const x0=me.x,z0=me.z,y0=me.y,K=new Set(['0,0']),Q=[[x0,z0,y0,0,0]];
    for(let i=0;i<Q.length&&i<700;i++){const[x,z,y,a,b]=Q[i],d=Math.hypot(x-x0,z-z0);if(d>=6&&may(x,z)&&roomAt(x,z,y)>=6)return[x,z,y];if(d>44)continue;for(const[p,q]of[[1,0],[-1,0],[0,1],[0,-1]]){const k=(a+p)+','+(b+q);if(K.has(k)||!run(x,z,y,p,q,4))continue;K.add(k);Q.push([me.x,me.z,me.y,a+p,b+q]);}}
    for(const min of[6,3])for(let r=6;r<=90;r+=3)for(let k=0;k<24;k++){const x=x0+Math.cos(k*Math.PI/12)*r,z=z0+Math.sin(k*Math.PI/12)*r;if(x<4||z<4||x>MX-5||z>MZ-5)continue;const y=groundAt(x,z,y0>SEA?y0:18);if(y<=SEA||y0>SEA&&y-y0>14||!may(x,z)||solidW(x|0,y+10,z|0)||solidW(x|0,y+22,z|0)||roomAt(x,z,y)<min)continue;return[x,z,y];}
    return null;});
  /* the stick on the screen, turned to the world */
  /* where the sun stands (x, up, z) and how much of a day it is (0 night, 1 day) */
  H.sky=()=>[Ucur.L,Ucur.kd];
  H.turn=(jx,jz)=>[yaw.c*jx-yaw.s*jz,yaw.s*jx+yaw.c*jz];
  H.lean=(jx,jz)=>{H.lead=1;me.dx=jx;me.dz=jz;cam.mode='follow';camBack();};
  /* a spot in the world on the screen, and how near it is to you */
  H.at=(x,y,z)=>{const p=proj(x,y,z);return[p[0]-cam.rx,p[1]-cam.ry];};
  H.deep=(x,z)=>toView(x,z)[1];
  /* what is under a finger: [x, z, how high] */
  H.touch=(sx,sy)=>{const h=cast(rayAt(Math.floor(sx+cam.rx),Math.floor(sy+cam.ry)));return[h.x,h.z,h.c?h.y+1:16];};
  /* how the light falls on somebody there: what to times red, green and blue by */
  /* the ship's own lamps light the people aboard too (23 Dec) */
  const shipLamp=(x,y,z)=>{let k=0;if(typeof VEH!=='undefined')for(const v of VEH){const g=v.glow;if(!g)continue;const t=Math.hypot(g[0]-x,g[1]-y,g[2]-z)/(g[3]%1024),w=t<.3?1:t<.58?.62:t<.9?.3:0;if(w>k)k=w;}return k;};
  H.light=(x,y,z)=>{const U=Ucur;let sh=0;if(U.kd>.12)for(const[a,b]of[[-4,8],[4,8],[0,22]])sh+=occl(x+a,y+b,z,U.L[0],U.L[1],U.L[2],200)?1:0;const tn=sh>1?U.tone[0].map((v,i)=>v+(U.tone[2][i]-v)*.32):U.tone[2],wl=U.kd<.9?Math.max(lightAt(x,y+10,z+1,1,1,0),shipLamp(x,y+10,z)):0;
    let fh=null,fw=0;if(U.kd<.9)for(const l of FX3.L){const t=Math.hypot(l[0]-x,l[1]-y-12,l[2]-z)/l[3],w=t<.3?1:t<.58?.66:t<.9?.33:0;if(w>fw){fw=w;fh=LHUE[l[4]|0]||[255,140,120];}}
    return[0,1,2].map(i=>{let n=U.night[i]+(LM_[i]-U.night[i])*wl;if(fh)n=Math.max(n,n+(fh[i]/255*1.05-n)*fw);return n+(tn[i]-n)*U.kd;});};
  /* HOW HIGH THE WORLD IS AT EACH DOT OF THE SCREEN, remembered (Chris, 23 Dec 2026: "a lot of frame lag in the town and south"). Along the line of sight through a dot everything lower than the first thing you
     see is hidden, everything higher is not. So a dot is looked up once, coming down from the sky, and then known for everybody who walks past it. SEE_ = tiles of 64 x 64 dots: [0] how high the first thing is, [1] how high the first block near it is (a square of 4 x 2 dots) */
  let seeK='';const SEE_=new Map();
  const downTo=(x,y,z,tx,tz,block)=>{let u=MY-.01-y;if(tx>0)u=Math.min(u,(MX-.01-x)/tx);else if(tx<0)u=Math.min(u,(x-.01)/-tx);if(tz>0)u=Math.min(u,(MZ-.01-z)/tz);else if(tz<0)u=Math.min(u,(z-.01)/-tz);if(!(u>0))return-9;
    const X0=x+tx*u,Y0=y+u,Z0=z+tz*u;let t=0;for(let n=0;n<900;n++){const X=X0-tx*t,Y=Y0-t,Z=Z0-tz*t;if(Y<0||X<0||X>=MX||Z<0||Z>=MZ)return-9;const xi=X|0,yi=Y|0,zi=Z|0,id=WS[(xi>>4)+GX*((zi>>4)+GZ*(yi>>4))];let m=15;if(id){if(block||M[id].c[(yi&15)<<8|(zi&15)<<4|(xi&15)])return Y;m=0;}
      let k=Y-(yi&~m);if(tx<0)k=Math.min(k,((xi|m)+1-X)/-tx);else if(tx>0)k=Math.min(k,(X-(xi&~m))/tx);if(tz<0)k=Math.min(k,((zi|m)+1-Z)/-tz);else if(tz>0)k=Math.min(k,(Z-(zi&~m))/tz);t+=k+.002;}return-9;};
  const still=()=>{if(yaw.p!==yaw.t||tilt.p!==tilt.t)return false;const k=V3.ver+'|'+yaw.p+'|'+tilt.p+'|'+tilt.s+'|'+tilt.a+'|'+MX+'|'+(ROOM?1:0);if(k!==seeK||SEE_.size>900){seeK=k;SEE_.clear();}return true;};
  const seeT=(px,py)=>{const tk=(py>>6)*4096+(px>>6);let q=SEE_.get(tk);if(!q){q=[new Float32Array(4096).fill(-99),new Float32Array(512).fill(-99)];SEE_.set(tk,q);}return q;};
  const seeAt=(px,py,X,Y,Z,tx,tz)=>{const q=seeT(px,py)[0],i=(py&63)<<6|px&63;if(q[i]===-99)q[i]=downTo(X,Y,Z,tx,tz,false);return Y<=q[i]?2:0;};
  /* is there any block at all near the line through this little square of 4 x 2 dots? */
  const nearAt=(px,py,X,Y,Z,tx,tz)=>{const q=seeT(px,py)[1],i=(py&63)>>1<<4|(px&63)>>2;if(q[i]===-99)q[i]=downTo(X,Y,Z,tx,tz,true);return Y<=q[i]?1:0;};
  /* which dots of a picture w x h are behind something. Its foot is at (ax, ay) in it and stands at x, y, z. null = none of them */
  H.hide=(x,y,z,w,h,ax,ay)=>{const tx=-yaw.s*tilt.k,tz=yaw.c*tilt.k,VN=(ROOM?[]:VEH.filter(v=>!v.ghost&&Math.hypot(v.x-x,v.z-z)<130)).concat(PROPS.filter(v=>v.hd&&Math.hypot(v.x-x,v.z-z)<130)),one=(i,j)=>{const r=(i-ax)/tilt.s,d=ay-j,up=d>0?d/tilt.b+.6:.6,f=d<0?-d/tilt.a:0;const X_=x+yaw.c*r-yaw.s*f+tx*2.5,Y_=y+up+2.5,Z_=z+yaw.s*r+yaw.c*f+tz*2.5;if(Y_<0)return 1;/* down a hole, under all there is */return VN.length&&vehHides(VN,X_,Y_,Z_,tx,1,tz)?2:rayHit(X_,Y_,Z_,tx,1,tz);};
    if(still()){const O=proj(x,y,z),px=Math.floor(O[0]-ax),py=Math.floor(O[1]-ay),a0=px>>2,b0=py>>1,cw=(px+w-1>>2)-a0+2,ch=(py+h-1>>1)-b0+4,N=new Uint8Array(cw*ch);let m=null,any=false;
      const at_=(i,j,F)=>{const d=ay-j,Y_=y+(d>0?d/tilt.b+.6:.6)+2.5,f=d<0?-d/tilt.a:0,r=(i-ax)/tilt.s;return F(px+i,py+j,x-yaw.s*f+tx*2.5+yaw.c*r,Y_,z+yaw.c*f+tz*2.5+yaw.s*r,tx,tz);};
      for(let b=0;b<ch;b++)for(let a=0;a<cw;a++)if(at_((a0+a)*4-px,(b0+b-1)*2-py,nearAt)){N[b*cw+a]=1;any=true;}
      /* a bus or a car: only the dots it covers on the screen are looked at (standing beside the bus cost 4 ms a frame) */
      const CV=[];for(const v of VN){const g=VMOD[v.m],c=Math.cos(v.a),s=Math.sin(v.a);let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const a of[-g.w/2,g.w/2])for(const e of[-g.d/2,g.d/2])for(const u of[0,g.h]){const q=proj(v.x+a*c+e*s,v.y+u,v.z-a*s+e*c);x0=Math.min(x0,q[0]);x1=Math.max(x1,q[0]);y0=Math.min(y0,q[1]);y1=Math.max(y1,q[1]);}
        x0=Math.floor(x0)-2;y0=Math.floor(y0)-2;x1=Math.ceil(x1)+2;y1=Math.ceil(y1)+2;if(x1>=px&&x0<px+w&&y1>=py&&y0<py+h)CV.push({x0,y0,x1,y1,g,c,s,x:v.x,y:v.y,z:v.z,d0:tx*c-tz*s,d2:tx*s+tz*c});}
      const slab=(o,d,S,r)=>{const q=Math.abs(d)<1e-6?1e-6:d,a=-o/q,b=(S-o)/q;r[0]=Math.max(r[0],Math.min(a,b));r[1]=Math.min(r[1],Math.max(a,b));},RR=[0,0];
      const car=(X,Y,x_,y_,z_)=>{for(const v of CV){if(X<v.x0||X>v.x1||Y<v.y0||Y>v.y1)continue;const g=v.g,X1=x_-v.x,Z1=z_-v.z,o0=X1*v.c-Z1*v.s+g.w/2,o1=y_-v.y,o2=X1*v.s+Z1*v.c+g.d/2;RR[0]=0;RR[1]=1e9;slab(o0,v.d0,g.w,RR);slab(o1,1,g.h,RR);slab(o2,v.d2,g.d,RR);if(RR[0]>=RR[1])continue;
        const st=.8/Math.max(Math.abs(v.d0),1,Math.abs(v.d2));for(let t=RR[0]+st*.3;t<RR[1];t+=st){const a=o0+v.d0*t|0,b=o1+t|0,e=o2+v.d2*t|0;if(a>=0&&b>=0&&e>=0&&a<g.w&&b<g.h&&e<g.d&&g.T[a+g.w*(b+g.h*e)])return true;}}return false;};
      const V=CV.length,see=(X,Y,X_,Y_,Z_)=>seeAt(X,Y,X_,Y_,Z_,tx,tz)||V&&car(X,Y,X_,Y_,Z_);if(!any&&!V)return null;
      for(let b=0;b<ch-3;b++)for(let a=0;a<cw-1;a++){if(!V){let n=0;for(let v=0;v<4;v++)n+=N[(b+v)*cw+a]+N[(b+v)*cw+a+1];if(!n)continue;}
        const i0=Math.max(0,(a0+a)*4-px),i1=Math.min(w,(a0+a)*4-px+4),j0=Math.max(0,(b0+b)*2-py),j1=Math.min(h,(b0+b)*2-py+2);for(let j=j0;j<j1;j++)for(let i=i0;i<i1;i++)if(at_(i,j,see)){if(!m)m=new Uint8Array(w*h);m[j*w+i]=1;}}
      return m;}
    /* the camera is turning: first every fourth dot of every second row; then only the squares with a block near them are looked at dot by dot (a thin wire slips between the first dots) */
    const cw=(w+6)>>2,ch=(h+2)>>1,G=new Uint8Array(cw*ch);let any=false;for(let b=0;b<ch;b++)for(let a=0;a<cw;a++)if(G[b*cw+a]=one(a*4,b*2))any=true;if(!any)return null;any=false;
    const m=new Uint8Array(w*h),g=(a,b)=>G[Math.min(ch-1,Math.max(0,b))*cw+Math.min(cw-1,Math.max(0,a))];
    for(let b=0;b*2<h;b++)for(let a=0;a*4<w;a++){let n=0;for(let v=-1;v<3;v++)for(let u=0;u<2;u++)n+=g(a+u,b+v);if(!n)continue;const full=n===16;for(let j=b*2;j<Math.min(h,b*2+2);j++)for(let i=a*4;i<Math.min(w,a*4+4);i++)if(full||one(i,j)===2){m[j*w+i]=1;any=true;}}
    return any?m:null;};
  /* where you can walk, in squares of g: found by walking there from the spots given. C = the middle of a square in the world */
  H.grid=(gw,gh,C,from)=>{noWade=true;try{return grid_(gw,gh,C,from);}finally{noWade=false;}};   /* the town's people walk round the ponds */
  const grid_=(gw,gh,C,from)=>{const o=[me.x,me.y,me.z],G=new Uint8Array(gw*gh),Y=new Uint8Array(gw*gh),q=[];
    for(const[i,j]of from){for(let r=0;r<9;r++){let ok=false;for(let b=-r;b<=r&&!ok;b++)for(let a=-r;a<=r&&!ok;a++){const I=i+a,J=j+b,k=J*gw+I;if(I<0||J<0||I>=gw||J>=gh||Math.max(Math.abs(a),Math.abs(b))!==r)continue;const[X,Z]=C(I,J),y=groundAt(X,Z,24);if(y<=SEA||solidW(X|0,y+10,Z|0)||solidW(X|0,y+22,Z|0)||!waysOut(X,Z,y))continue;ok=true;if(!G[k]){G[k]=1;Y[k]=y;q.push(k);}}if(ok)break;}}
    for(let n=0;n<q.length;n++){const k=q[n],i=k%gw,j=(k/gw)|0,[X,Z]=C(i,j);for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const I=i+a,J=j+b,e=J*gw+I;if(I<0||J<0||I>=gw||J>=gh||G[e])continue;const[X1,Z1]=C(I,J);me.x=X;me.z=Z;me.y=Y[k];if(!tryMove((X+X1)/2,(Z+Z1)/2)||!tryMove(X1,Z1))continue;G[e]=1;Y[e]=me.y;q.push(e);}}
    [me.x,me.y,me.z]=o;return G;};
  H.pic=()=>({c:gcv,cx:camX,cy:camY,X:cam.rx-camX,Y:cam.ry-camY,x:Math.round((cam.rx-camX)*SC),y:Math.round((cam.ry-camY)*SC),w:VW*SC,h:VH*SC,s:SC,z:cam.zs});
  for(const[k,f]of Object.entries({me:()=>me,yaw:()=>yaw.p,tilt:()=>tilt.p,cv:()=>cv,busy:()=>!!job,full:()=>V3.full,lost:()=>V3.lost}))Object.defineProperty(H,k,{get:f});
  /* snap: at once, for a place you have only just come into. Otherwise it glides there */
  /* behind the loader the whole picture is made at once, so the first steps in a place are not slow */
  H.hurry=n=>{V3.hurry=n;};H.drop=()=>V3.drop();
  H.cam=(k,y,t,z,snap)=>{if(k==='orig')ORIG=true;HOME.k=k;[HOME.yaw,HOME.tilt]=k==='day'?[D_YAW,D_TILT]:k==='orig'?[0,O_TILT]:[y,t];HOME.z=z||0;ZOOM0=ZB+HOME.z;camBack();if(zoomAt()!==ZOOM0)setZoom(ZOOM0-zoomAt());if(snap&&G3){if(cam.zt){zoomTo(cam.zt);cam.zt=0;}cam.zs=1;yaw.p=yaw.t=HOME.yaw;tilt.p=tilt.t=HOME.tilt;yaw.v=tilt.v=0;setView(yaw.p,tilt.p);camSnap();}};
  /* WHICH CABIN STANDS OUTSIDE (Chris, 29 Dec 2026: "I'm trying to change my hut, the exterior, and it's not changing. And also make sure other players can see it too"). The town drew the ten plain ones whatever anybody had picked.
     L = for each of the ten: null, or which special one (SPN in cabins3d.js). w3d.js says it again whenever somebody's pick changes */
  {let run=0;H.huts=L=>{if(HERE!=='1'||typeof SPC==='undefined'||!SPC)return Promise.resolve();const n=++run;return Promise.all([...new Set(Array.from(L).filter(k=>SPN.includes(k)))].map(spLoad)).then(()=>{if(n!==run)return;let any=false;
    for(const C of HUTS){const s=L[C.i]||null;if((C.sp||null)===s||s&&!SPV[s])continue;C.sp=s;hutDraw(C);any=true;}if(any){findLights();V3.touch(false);}});};}
  /* the door to another place: where it is, how far in you go, and a way to open it. hut = one of the ten cabins */
  /* every doorway of this place, for the game: where you stand, its own plane, which way in (w3d.js: nobody walks round inside a building's shell any more, 24 Dec 2026) */
  H.doors=()=>[...DOR.L.filter(D=>!D.hut).map(D=>({to:D.to,x:D.x,at:D.at,z0:D.z0,s:D.dz||-1,ex:D.ex,end:D.end,w:D.hw||(D.x0!==undefined?(D.x1-D.x0)/2+3:14)})),...(HERE==='1'?HUTS.map(C=>({to:'',hut:C.i,x:C.wx,at:C.wz+7,z0:C.wz-1,s:-1,w:10})):[])];
  H.door=(to,hut)=>{const near=()=>HUTS.slice().sort((a,b)=>Math.hypot(a.wx-me.x,a.wz-me.z)-Math.hypot(b.wx-me.x,b.wz-me.z))[0],D=hut>=0?null:DOR.L.find(d=>d.to===to),C=hut>=0?HUTS.find(h=>h.i===hut):D&&D.hut?near():null;
    if(C)return{x:C.wx,at:C.wz+7,end:C.wz-9,s:-1,open(k){hutDoor(C,Math.round(k*3));}};if(!D)return null;return{x:D.x,at:D.at,end:D.end,s:D.dz||-1,sp:D.sp||0,ex:D.ex,open(k){D.want=k>.5?1:0;}};};
  /* a seat you are beside, or the one under a finger (w3sit.js): where you sit, how high, which way you look, where you get up */
  const seatIs=s=>{if(!s)return null;let q;if(s.h!==undefined)q={x:s.x,z:s.z,top:s.h,fx:s.fx,fz:s.fz};else{const o=seatOf(WS[s.i]);let fx=o.fx,fz=o.fz;if(!fx&&!fz)fz=1;q={x:s.x*16+8+fx*3,z:s.z*16+8+fz*3,top:s.y*16+o.h,fx,fz};}
    const cx=s.h!==undefined?s.x:s.x*16+8,cz=s.h!==undefined?s.z:s.z*16+8;for(const r of[14,18,24])for(const[a,b]of[[q.fx,q.fz],[q.fz,q.fx],[-q.fz,-q.fx],[-q.fx,-q.fz]]){const x=cx+a*r,z=cz+b*r,y=groundAt(x,z,me.y);if(Math.abs(y-me.y)<7&&y>SEA&&!solidW(x|0,y+10,z|0)&&!solidW(x|0,y+22,z|0)&&waysOut(x,z,y)>2){q.by=[x,z];return q;}}return null;};
  H.seat=()=>seatIs(HERE==='lake'&&typeof lkNear==='function'&&lkNear()||seatNear());
  H.seatAt=(x,z)=>{for(const y of[1,2])for(const[a,b]of[[0,0],[0,6],[0,-6]]){const X=x+a>>4,Z=z+b>>4;if(inG(X,y,Z)&&SEATS.test(nameIn(ci(X,y,Z))))return seatIs({i:ci(X,y,Z),x:X,y,z:Z});}return null;};
  /* THE PARKVILLE BUS (w3bus.js): where it is, its door, whether you can get on; off it goes with you; back it comes. Solid, and in front of whoever is behind it (Chris, 23 Dec 2026: "i cant get on the bus. it just makes me walk on top of it") */
  H.vk=(x,z)=>{let k='';for(const v of VEH)if(!v.ghost&&Math.hypot(v.x-x,v.z-z)<130)k+=v.x.toFixed(1)+v.m+(v.boat?v.a.toFixed(2)+v.y.toFixed(1)+v.z.toFixed(1):'')+',';for(const v of PROPS)if(v.hd&&Math.hypot(v.x-x,v.z-z)<130)k+=v.x.toFixed(1)+v.m+v.y.toFixed(1)+v.z.toFixed(1)+v.a.toFixed(2)+',';return k;};
  /* loose things and effects, for the next picture (p3d.js) */
  H.fx=PR3;
  H.bus=()=>{const b=BUS;if(!b||b.ghost)return null;const D=busDoor();return{x:b.x,z:b.z,door:D,open:!!b.open,on:!!b.open&&!b.ride&&b.s<B_WAIT-2.5,s:b.s};};
  H.bump=(x,z)=>{for(const v of VEH)if(!v.ghost&&inVeh(v,x,z,3)){const l=locOf(v,x,z),m=VMOD[v.m],a=m.hw+4.5-Math.abs(l[0]),b=m.hd+4.5-Math.abs(l[1]);return a<b?wldOf(v,(l[0]>0?1:-1)*(m.hw+4.5),l[1]):wldOf(v,l[0],(l[1]>0?1:-1)*(m.hd+4.5));}return null;};
  H.busHit=(x,z)=>!!BUS&&!BUS.ghost&&vehHides([BUS],x,17,z,-yaw.s*tilt.k,1,yaw.c*tilt.k);
  H.busGo=()=>{const b=BUS;b.ride=1;b.shut=1;b.s=B_WAIT-.7;b.k=1;};
  H.busCome=()=>{const b=BUS;b.ride=1;b.shut=0;b.ghost=false;b.s=-2.4;b.k=1;b.x=b.stop+busAt(b.s);if(VEH.indexOf(b)<0)VEH.push(b);};
  H.busFree=()=>{if(BUS)BUS.ride=BUS.shut=0;};
  /* its doors and its air, through the game's own sound */
  H.hear=(ctx,n,o)=>{const a=AC;AC=ctx;try{if(!SND.out){SND.out=ctx.createGain();SND.out.connect(ctx.destination);}unpack();return snd(n,o);}catch(e){return false;}finally{AC=a;}};H.sfx=null;
  busDoors=(b,o)=>{if(H.sfx)H.sfx(o?'bus_open':'bus_shut',{x:b.x,z:b.z});};busAir=b=>{if(H.sfx)H.sfx('bus_air',{x:b.x,z:b.z});};
  H.sea=window.SEAH||null;
  /* WHAT THE TOWN HAS BUILT TOGETHER (build.js: the fountain, the bakery and the rest), as real blocks out of projects3d.js (24 Dec 2026: the 3D town had left them out). L = [{id, x, z (the middle of its front edge), k (how much of it is paid for)}].
     It stands on the blocks' own grid, as near to its spot as there is room: trees and bushes make way, houses, water and lamps do not, and nobody's door may end up shut in. Everybody has the same town, so it stands in the same place for all.
     Gives back how far each one moved */
  {const PN={fountain:'Town fountain',bakery:'Bakery',fishhut:'Fishing Hut',clock:'Clock Tower',miner:"Miner's Statue",monument:'Crystal Monument'},BX=new Map(),FRM=new Map();let ops=[],base=null;
    const box=id=>{let b=BX.get(id);if(b)return b;const it=IT(PN[id]);if(!it)return null;const L=(it.bigs?it.bigs[0]:it.big).cells,mn=i=>Math.min(...L.map(c=>c[i])),mx=i=>Math.max(...L.map(c=>c[i])),x0=mn(0),z0=mn(2);b={L:L.map(c=>[c[0]-x0,c[1],c[2]-z0,c[3]]),w:mx(0)-x0+1,d:mx(2)-z0+1,h:mx(1)+1};BX.set(id,b);return b;};
    const land=(x,z)=>inG(x,1,z)&&z<65&&!(x<10&&z>27&&z<39)&&[[1,1],[14,1],[1,14],[14,14],[8,8]].every(([a,b])=>solidW(x*16+a,14,z*16+b)&&!pondAt(x*16+a,z*16+b)),leafy=id=>!id||!!M[id].soft||M[id].mat==='leaf';
    const room=(b,X,Z)=>{for(let z=Z;z<Z+b.d;z++)for(let x=X;x<X+b.w;x++){if(!land(x,z))return false;for(let y=1;y<=b.h;y++)if(inG(x,y,z)&&!leafy(W[ci(x,y,z)]))return false;}
      for(const D of H.doors())if(D.x+20>X*16&&D.x-20<(X+b.w)*16&&D.at+44>Z*16&&D.at-8<(Z+b.d)*16)return false;return true;};
    /* the squares you can walk to from the square in the middle of town; b, X, Z: with that building there */
    const reach=(b,X,Z)=>{const G=new Uint8Array(GX*GZ),q=[17+31*GX],go=(x,z)=>x>=0&&z>=0&&x<GX&&z<GZ&&!G[x+z*GX]&&!(b&&x>=X&&x<X+b.w&&z>=Z&&z<Z+b.d)&&W[ci(x,0,z)]&&leafy(W[ci(x,1,z)])&&leafy(W[ci(x,2,z)]);G[q[0]]=1;for(let n=0;n<q.length;n++){const x=q[n]%GX,z=q[n]/GX|0;for(const[a,c]of[[1,0],[-1,0],[0,1],[0,-1]])if(go(x+a,z+c)){G[x+a+(z+c)*GX]=1;q.push(x+a+(z+c)*GX);}}return{G,n:q.length};};
    const open=(b,X,Z)=>{base=base||reach();const r=reach(b,X,Z);let in_=0;for(let z=Z;z<Z+b.d;z++)for(let x=X;x<X+b.w;x++)in_+=base.G[x+z*GX];const fx=X+(b.w>>1),fz=Z+b.d;return r.n>base.n-in_-8&&fz<GZ&&!!r.G[fx+fz*GX];};
    /* how much of the wood would have to go for it: open ground a little further off is better */
    const wood=(b,X,Z)=>{let n=0;for(let z=Z-1;z<=Z+b.d;z++)for(let x=X-1;x<=X+b.w;x++)if(inG(x,2,z)&&(W[ci(x,2,z)]||W[ci(x,1,z)]&&!M[W[ci(x,1,z)]].soft))n++;return n;};
    const cell=(b,x,z)=>[Math.round((x-b.w*8)/16),Math.round(z/16)-b.d];
    const spot=(b,x,z)=>{const[cx,cz]=cell(b,x,z),L=[];for(let j=-20;j<=20;j++)for(let i=-20;i<=20;i++)if(room(b,cx+i,cz+j))L.push([Math.hypot((cx+i+b.w/2)*16-x,(cz+j+b.d)*16-z)+wood(b,cx+i,cz+j)*5,cx+i,cz+j]);L.sort((p,q)=>p[0]-q[0]);for(const[,X,Z]of L)if(open(b,X,Z))return[X,Z];return null;};
    /* not paid for yet: a wooden frame as big as it will be. m: which edges (1 left, 2 right, 4 back, 8 front), t: beams along the top */
    const frame=(m,t)=>{const k=m+(t?16:0);let id=FRM.get(k);if(!id){id=model((x,y,z)=>{const l=(m&1)&&x<4,r=(m&2)&&x>11,b=(m&4)&&z<4,f=(m&8)&&z>11,p=(l||r)&&(b||f);if(!(p||t&&y>11&&(l||r||b||f)))return 0;const e=p?(x&3)===0||(z&3)===3:y===15;return p&&y%8===7?TIMD:e?TIM2:TIM;},{mat:'wood'});FRM.set(k,id);}return id;};
    H.projFit=(id,x,z)=>{const b=box(id);if(!b)return null;base=null;const[X,Z]=cell(b,x,z);return{ok:room(b,X,Z)&&open(b,X,Z),x:(X+b.w/2)*16,z:(Z+b.d)*16,d:b.d*16};};
    H.proj=L=>{const cells=new Set(),out={};for(let i=ops.length-1;i>=0;i--){const[c,w,o,v]=ops[i];W[c]=w;OBJ[c]=o;v?COV.set(c,v):COV.delete(c);cells.add(c);}ops=[];
      for(const q of L){const b=box(q.id);if(!b)continue;base=null;const s=spot(b,q.x,q.z);if(!s){console.warn('no room for',q.id);continue;}const[X,Z]=s,op=[],o=objN++,n=q.k>=1?b.h:Math.floor(q.k*b.h),put=(x,y,z,id)=>{const c=ci(x,y,z);setCell(c,id,o,op);cells.add(c);};
        for(let y=1;y<=b.h&&y<GY;y++)for(let z=Z;z<Z+b.d;z++)for(let x=X;x<X+b.w;x++){const c=ci(x,y,z);if(W[c])for(const e of breakAt(c,op))cells.add(e);}
        for(const[x,y,z,id]of b.L)if(y<n&&inG(X+x,1+y,Z+z))put(X+x,1+y,Z+z,id);
        if(n<b.h){for(let y=n;y<b.h&&1+y<GY;y++)for(let z=0;z<b.d;z++)for(let x=0;x<b.w;x++){const m=(x?0:1)|(x===b.w-1?2:0)|(z?0:4)|(z===b.d-1?8:0),t=y===b.h-1||(y-n)%3===2;if(m&&(t||(m&3)&&(m&12)))put(X+x,1+y,Z+z,frame(m,t));}
          if(!n)for(const[x,z,k]of[[1,1,'Crate'],[2,1,'Barrel'],[b.w-2,1,'Crate']])if(b.w>3)put(X+x,1,Z+z,pickId(IT(k),X+x,1,Z+z,0));}
        for(const e of op)ops.push(e);out[q.id]=[(X+b.w/2)*16-q.x,(Z+b.d)*16-q.z,b.d*16];}
      if(cells.size)refresh([...cells],true);return out;};
    /* and as one loose thing, for whoever is looking for a place for it */
    H.projModel=id=>{const n='pj_'+id,it=IT(PN[id]);if(!it)return null;if(PR3.has(n))return n;const B=it.bigs?it.bigs[0]:it.big;PR3.def(n,B.w,B.h,B.d,(put,C)=>{for(let y=0;y<B.h;y++)for(let z=0;z<B.d;z++)for(let x=0;x<B.w;x++){const v=B.at(x,y,z);if(!v)continue;const m=v>>8,c=inBox(m)?pal2At(m,v&255):PAL[v&255];put(x,y,z,C((c[0]&240)<<16|(c[1]&240)<<8|c[2]&240));}});return n;};}
  H.world=[MX,MZ];H.WADE=WADE;H.wade=wadeFx;
  {const g=go;go=()=>{g();if(!G3)H.err='no 3D';H.ready=true;};}
  return H;})();
