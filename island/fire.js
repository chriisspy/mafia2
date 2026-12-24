/* EVERY FIRE MOVES (23 Dec 2026). Chris: "make the fire actually animated (do this for all fire)".
   A fire is the glowing cubes of its model. Ten pictures of it are worked out from those (the tongues stretch, sway and tear off at the tips, brighter cubes climb), going round for ever.
   Only the blocks the fire is in are sent to the graphics chip again, and only that corner of the kept picture is drawn again (V3.flame), eleven times a second and only for fires you can see.
   Nothing you could bump into changes: M stays as it is. */
const FLM=(()=>{const N=10,HAS=/fireplace|stove$|campfire|^torch$|fire barrel|^candles$|barbecue/i;let S=[],at_=0,f=0;
  /* the fires sculpted into the special rooms, [from, to]. A 1 behind it: a wall of fire, where only the colours move */
  const BOX={smithy:[[281,40,583,322,65,608,1]],south:[[119,24,380,159,52,396,1]],shack:[[329,27,589,340,33,589,1],[507,43,617,509,47,619]],hutup:[[321,88,622,323,92,624]],hutdown:[[327,28,582,343,37,582,1]],tavern:[[291,38,628,293,44,630],[366,38,598,368,44,600],[475,38,631,477,44,633],[482,38,553,484,44,555]],
    crypt:[[335,48,567,336,52,569],[336,46,673,337,49,674],[341,41,571,343,45,572],[342,39,676,344,43,677],[445,40,676,447,44,677],[445,41,570,447,46,572],[452,47,672,453,50,673],[452,48,567,454,53,569]],
    ossuary:[[363,61,551,367,72,555],[434,61,551,438,72,555]],bigcay:[[384,18,902,404,33,922]],throne:[],camp:[[383,17,644,417,47,669]],grave:[[59,31,123,69,39,133],[91,31,123,101,39,133]]};
  for(const[x,z]of[[144,327],[245,394],[625,327],[328,157],[566,428],[282,515],[159,139],[655,515],[435,207]])BOX.grave.push([x-3,18,z-4,x+4,23,z+3]);
  BOX.evildown=BOX.hutdown;BOX.evilup=BOX.hutup;
  for(const z of[573,689])for(const[a,b,y]of[[323,325,64],[330,331,58],[469,470,58],[475,477,64]])BOX.ossuary.push([a,y,z,b,y+5,z+(a===330||a===475||a===469?2:1)]);for(const z of[569,685])for(const a of[327,472])BOX.ossuary.push([a,55,z,a+1,59,z+1]);
  for(const z of[481,514,576,645,717,789])for(const x of[366,428])BOX.throne.push([x,34,z,x+6,47,z+6]);
  const col=(n,c)=>inBox(n)?pal2At(n,c):PAL[c],hot=(n,c)=>c&&(col(n,c)[3]&(F_EM|F_CO));
  /* the fire of these blocks: where its cubes are, which colours it has from dark to bright */
  function site(cells,b,wall){const c0=cells.map(([x,y,z])=>{const id=WS[ci(x,y,z)];need(id);return{x:x*16,y:y*16,z:z*16,id,m:M[id]};}).filter(q=>q.id),K=new Map(),hue=new Map();let x0=1e9,y0=1e9,z0=1e9,x1=-1,y1=-1,z1=-1;
    for(const q of c0)for(let v=0;v<4096;v++){const c=q.m.c[v],n=q.m.n[v];if(!hot(n,c))continue;const x=q.x+(v&15),y=q.y+(v>>8),z=q.z+(v>>4&15);if(b&&(x<b[0]||y<b[1]||z<b[2]||x>b[3]||y>b[4]||z>b[5]))continue;K.set(x+y*4096+z*1048576,[c,n]);const p=col(n,c);hue.set(c|n<<8,p[0]*.35+p[1]*.55+p[2]*.1);x0=Math.min(x0,x);y0=Math.min(y0,y);z0=Math.min(z0,z);x1=Math.max(x1,x);y1=Math.max(y1,y);z1=Math.max(z1,z);}
    if(K.size<5)return null;const R=[...hue].sort((a,b_)=>a[1]-b_[1]).map(q=>[q[0]&255,q[0]>>8]),rk=new Map(R.map((q,i)=>[q[0]|q[1]<<8,i]));
    return{c0:c0.filter(q=>q.x<=x1&&q.x+15>=x0&&q.y<=y1+3&&q.y+15>=y0&&q.z<=z1&&q.z+15>=z0),K,R,rk,b:[x0-1,y0,z0,x1+2,y1+4,z1+1],wall,F:[],h:y1-y0+1,w:Math.max(3,Math.min(6,(x1-x0+1)/3))};}
  /* picture number t of it */
  function pic(s,t){const T=t/N*Math.PI*2,[x0,y0]=s.b,big=s.h>9,G=(x,y,z)=>s.K.get(x+y*4096+z*1048576);const tall=new Map(),up=k=>{let v=tall.get(k);if(v===undefined){const o=hs(k,7,3)*6.28,g=hs(k,5,9)>.5?2:3;v=1+(big?.2:.24)*Math.sin(T*g+o)+.12*Math.sin(T*(5-g)+o*2);tall.set(k,v);}return v;};
    return s.c0.map(q=>{const c=q.m.c.slice(),n=q.m.n.slice();for(let v=0;v<4096;v++){const x=q.x+(v&15),y=q.y+(v>>8),z=q.z+(v>>4&15),own=G(x,y,z);if(!own&&(s.wall||c[v]||x<s.b[0]||x>s.b[3]||y<y0||y>s.b[4]||z<s.b[2]||z>s.b[5]))continue;
        const h=y-y0;if(h<1&&own&&!s.wall)continue;const k=Math.floor((x-x0)/s.w),way=(Math.sin(T*2-h*.42+k*2.1)*.16+Math.sin(T-h*.2+k)*.09)*Math.min(h,12),X=Math.round(x-way),Y=y0+Math.round(h/up(k));
        let g=G(X,Y,z)||(s.wall?own:null);if(g&&!s.wall&&h>s.h*.55&&hs(x>>1,(y>>1)-t*2+(y>>1<t*2?N*4:0),z>>1)<(h/s.h-.5)*.7)g=null;
        if(!g&&!s.wall){if(own){c[v]=0;n[v]=0;}continue;}
        let i=g?s.rk.get(g[0]|g[1]<<8):0;const r=hs((x+k)>>1,((h>>1)-t*2+N*20)%(N*2),k+(z>>2)),e=s.R.length;i+=r>.8?1:r<(s.wall?.34:.2)?-1:0;if(s.wall&&r<.12)i-=1;const p=s.R[Math.max(0,Math.min(e-1,i))];c[v]=p[0];n[v]=p[1];}
      return[q.id,c,n];});}
  /* where they are: looked for again whenever something is built or changed */
  const find=()=>{S=[];const done=new Set();for(let i=0;i<WS.length;i++){const id=WS[i];if(!id||done.has(i)||!M[id]||M[id].isOff)continue;const nm=nameIn(i);if(!nm||!HAS.test(nm))continue;let L=OBJ[i]?wholeOf(i):[i];if(!L||!L.length)L=[i];for(const j of L)done.add(j);const s=site(L.map(j=>[j%GX,j/(GX*GZ)|0,(j/GX|0)%GZ]));if(s)S.push(s);}
    const P=TOWN&&BOX[FAR];if(P)for(const b of P){const L=[];for(let y=b[1]>>4;y<=b[4]+3>>4&&y<GY;y++)for(let z=b[2]>>4;z<=b[5]>>4;z++)for(let x=b[0]-1>>4;x<=b[3]+1>>4;x++)L.push([x,y,z]);const s=site(L,b,b[6]);if(s)S.push(s);}};
  let stale=true;{const g=findLights;findLights=function(){g();stale=true;};}
  const seen_=s=>{const p=proj((s.b[0]+s.b[3])/2,s.b[1]+4,(s.b[2]+s.b[5])/2);return p[0]>cam.rx-40&&p[0]<cam.rx+VW+40&&p[1]>cam.ry-20&&p[1]<cam.ry+VH+50;};
  return{get S(){return S;},step(t){if(stale){stale=false;try{find();}catch(e){S=[];console.warn('fire',e);}}if(!S.length||t-at_<90)return;at_=t;f=(f+1)%N;let made=0;
    S.forEach((s,i)=>{if(!seen_(s))return;const k=(f+i*3)%N;if(!s.F[k]){if(made>1)return;made++;s.F[k]=pic(s,k);}V3.flame(s.F[k],s.b);});}};})();
