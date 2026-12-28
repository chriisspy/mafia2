/* MAFIA 2 island builder test: the Crypt in 3D (22 Dec 2026), ?town=crypt. mafia2-art/town3d/make_int_crypt.py makes the room out of his own picture of it.
   Here: the lids that scrape aside, whoever is left in the chains, the grate that leads down to the bones, and the candles. Nothing is earned. */
const CY={lid:[[303,566],[303,626],[473,566],[473,626]].map(q=>({x:q[0],z:q[1],s:0,k:0,to:0,t:0,F:[]})),jig:{t:0,k:0,F:null},down:false,
  cand:[[336,51.5,568.5],[342.5,44.5,572],[453.5,51.5,568.5],[446.5,44.5,571.5],[337,49.5,674],[343.5,42.5,677],[453,50.5,673],[446.5,43.5,677]]};
/* the cubes in a box, moved along by dx: the blocks they are in are made again, once for each step, and kept */
function cyMove(X0,Y0,Z0,w,h,d,L,dx,sk){const g=(x,y,z)=>{const m=M[L.get(ci(x>>4,y>>4,z>>4))],i=(y&15)<<8|(z&15)<<4|(x&15);return m&&m.c?[m.c[i],m.n[i]]:[0,0];},N=new Map(),out=new Map();
  const set=(x,y,z,v)=>{const i=ci(x>>4,y>>4,z>>4);let m=N.get(i);if(!m){const o=M[L.get(i)];m={c:o&&o.c?o.c.slice():new Uint8Array(4096),n:o&&o.n?o.n.slice():new Uint8Array(4096)};N.set(i,m);}const k=(y&15)<<8|(z&15)<<4|(x&15);m.c[k]=v[0];m.n[k]=v[1];};
  const all=[];for(let y=0;y<h;y++)for(let z=0;z<d;z++)for(let x=0;x<w;x++){const v=g(X0+x,Y0+y,Z0+z);if(v[0]&&!(sk&&sk(x,y,z)))all.push([x,y,z,v]);}
  for(const q of all)set(X0+q[0],Y0+q[1],Z0+q[2],[0,0]);for(const q of all)set(X0+q[0]+dx,Y0+q[1],Z0+q[2],q[3]);
  for(const[i,m]of N){const id=model(null,{mat:'stone'});M[id].c=m.c;M[id].n=m.n;out.set(i,id);}return out;}
/* the blocks a box touches, as they are now */
function cyCells(x0,y0,z0,x1,y1,z1){const L=new Map();for(let y=y0>>4;y<=y1>>4;y++)for(let z=z0>>4;z<=z1>>4;z++)for(let x=x0>>4;x<=x1>>4;x++){const i=ci(x,y,z);L.set(i,W[i]);}return L;}
function cyPut(L,N){const ch=[];for(const[i,id]of L){const n=N&&N.has(i)?N.get(i):id;if(W[i]!==n){W[i]=n;ch.push([i,n]);}}if(ch.length)V3.patch(boxOf(ch),()=>V3.touch(false));}
function cyLidPut(q,k){if(k===q.k)return;if(!q.L)q.L=cyCells(q.x-12,43,q.z,q.x+26,47,q.z+50);if(k&&!q.F[k])q.F[k]=cyMove(q.x,43,q.z,26,5,50,q.L,-k*2);q.k=k;cyPut(q.L,k?q.F[k]:null);}
function cyJig(k){const J=CY.jig;if(k===J.k)return;if(!J.L){J.L=cyCells(380,38,564,420,60,574);J.F=[null,-1,1].map(d=>d&&cyMove(382,38,564,38,22,10,J.L,d));}J.k=k;cyPut(J.L,J.F[k]);}
const CYL=[['Occupied.'],['Asleep. Sort of.'],['Still smiling. Good for them.'],['No room. Two sets of feet.']];
const cyGrit=(x,y,z,n)=>{for(let i=0;i<n&&!blk();i++)parts.push({x:x+(Math.random()-.5)*4,y,z:z+Math.random()*46,vx:(Math.random()-.5)*10,vy:Math.random()*10,vz:(Math.random()-.5)*8,g:90,l:.4+Math.random()*.5,f:.3,c:Math.random()<.5?[150,146,126]:[104,102,90],s:1,bias:20});};
ACT_ICO.cylid=['..........','.KKKKKK...','KSSSSSSKK.','KWWWWWWSSK','.KKKKKKKKK','KSSSSSSSSK','KSOOOOOOSK','KSOOOOOOSK','KSSSSSSSSK','KKKKKKKKKK'];
ACT_ICO.cybone=['..KKKKKK..','.KWWWWWWK.','KWWWWWWWWK','KWKKWWKKWK','KWKKWWKKWK','KWWWKKWWWK','.KWWWWWWK.','..KWKWKK..','..KWKWKK..','...KKKK...'];
ACT_ICO.cydown=['KKKKKKKKKK','KSSSSSSSSK','KSKSKKSKSK','KSKSKKSKSK','KSSSSSSSSK','KKKKWWKKKK','..KKWWKK..','.KWWWWWWK.','..KWWWWK..','...KWWK...'];
SPOTS.crypt=[...CY.lid.map((q,i)=>[q.x+13,q.z+25,36,'cylid',()=>{if(q.to||q.s)return;lookAt(me,{x:q.x+13,z:q.z+25});q.to=1;q.t=0;q.said=0;buzz(12);}]),
  [400,574,34,'cybone',()=>{if(CY.jig.t>0)return;CY.jig.t=1.15;CY.jig.n=0;lookAt(me,{x:400,z:570});buzz(14);}],
  [400,614,17,'cydown',()=>{if(CY.down)return;CY.down=true;snd('metal_big',{vol:.35,rate:.8});cam.kick.v+=6;}]];
/* in the real game it is the Postman who stands in the chains: no bones there */
function cyBare(){if(!window.HOSTQ)return;const L=cyCells(378,33,558,424,64,591),N=new Map();for(const[i,id]of L){const m=M[id];if(!m||!m.c||m.c.length!==4096)continue;const c=m.c.slice(),x0=(i%GX)*16;let hit=0;for(let v=0;v<4096;v++)if(c[v]){const y=(i/GX/GZ|0)*16+(v>>8),z=((i/GX|0)%GZ)*16+(v>>4&15),x=x0+(v&15);if(x>377&&x<425&&y>=33&&y<64&&z>563&&z<591){c[v]=0;hit=1;}}if(hit){const n=model(null,{mat:'stone'});M[n].c=c;M[n].n=m.n;N.set(i,n);}}cyPut(L,N);}
HERE_.build=()=>{for(let i=0;i<GX*GZ*2;i++)if(W[i]&&M[W[i]])M[W[i]].mat='stone';me.x=400;me.z=650;me.y=groundAt(me.x,me.z,20);me.hx=0;me.hz=-1;cyBare();reshapeAll();cabinsInit();};
/* you stand on the bars of the grate, not between them */
{const ga=groundAt;groundAt=function(x,z,y){const h=ga(x,z,y);return h<30&&x>385&&x<417&&z>602&&z<628?32:h;};}
/* no fireflies down here */
{const f=parts.push;parts.push=function(q){return q&&q.life?0:f.apply(parts,arguments);};}
/* nobody climbs on the coffins, the candles or the walls */
{const tm=tryMove;tryMove=function(x,z){const X=me.x,Z=me.z,Y=me.y;if(!tm(x,z))return false;if(me.y>35&&me.y>Y||z>(window.HOSTQ?698:745)||x<330||x>471||z>694&&Math.abs(x-400)>14){me.x=X;me.z=Z;me.y=Y;return false;}return true;};}
HERE_.step=dt=>{
  /* the flames */
  for(const c of CY.cand)if(Math.random()<dt*10&&!blk())parts.push({x:c[0]+(Math.random()-.5)*1.4,y:c[1]-1,z:c[2]+1.2,vx:(Math.random()-.5)*3,vy:9+Math.random()*12,vz:0,l:.18+Math.random()*.34,f:.2,c:Math.random()<.5?[255,226,130]:[255,158,62],s:1,em:1,bias:30});
  /* dust, turning over in the light */
  if(Math.random()<dt*2.2&&!blk())parts.push({x:315+Math.random()*170,y:40+Math.random()*34,z:572+Math.random()*110,vx:(Math.random()-.5)*4,vy:-1.5-Math.random()*2,vz:(Math.random()-.5)*3,l:3+Math.random()*2,f:1,c:[150,140,112],s:1,bias:20});
  /* the lids: aside, a word, and shut again by themselves */
  CY.lid.forEach((q,i)=>{if(!q.to&&!q.s)return;const was=q.s;if(q.to){if(q.s<11){q.s=Math.min(11,q.s+dt*9);q.g=(q.g||0)-dt;if(q.g<=0){q.g=.24;snd('stone_hit',{vol:.3,rate:.5+Math.random()*.1,x:q.x,z:q.z});cyGrit(q.x+26-q.s,43,q.z+2,5);}
      if(i>1&&me.z>q.z-7&&me.z<q.z+57&&me.x<q.x&&me.x>q.x-q.s-9)me.x=q.x-q.s-9;}
    else{if(!q.said){q.said=1;snd('place_stone',{vol:.4,rate:.7});say(null,CYL[i]);}if(!TALK&&(q.t+=dt)>1.6){q.to=0;q.g=0;}}}
    else{q.s=Math.max(0,q.s-dt*7);q.g=(q.g||0)-dt;if(q.g<=0){q.g=.3;snd('stone_hit',{vol:.24,rate:.45,x:q.x,z:q.z});}if(!q.s){snd('place_stone',{vol:.5,rate:.6,x:q.x,z:q.z});cyGrit(q.x+26,43,q.z+2,9);}}
    if(was!==q.s)cyLidPut(q,Math.round(q.s/2));});
  const J=CY.jig;if(J.t>0){J.t-=dt;J.n-=dt;if(J.n<=0){J.n=.09;J.i=(J.i||0)+1;snd(J.i%2?'tap_metal':'tap_wood',{vol:.45,rate:1.2+Math.random()*.4,x:400,z:570});cyJig(J.t<=.08?0:1+J.i%2);}if(J.t<=0)cyJig(0);}};
WAYS.crypt=[['grave',()=>me.z>734&&Math.abs(me.x-400)<20,0,1],['ossuary',()=>CY.down,0,0]];
ARRIVE.crypt={grave:[400,739,0,-1,62],ossuary:[400,630,0,1,22]};
