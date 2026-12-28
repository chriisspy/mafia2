/* MAFIA 2 island builder test: the Throne Hall in 3D (22 Dec 2026), ?town=throne. mafia2-art/town3d/make_int_throne.py makes the room. World x = his picture's x + 290, z = its y + 352.
   Here: the King, his chair, the blue fires, the water, the crystals and the rings in the floor. */
const TH_X=290,TH_Z=352,TH_FIRE=[],TH_RING=[],TH_S={sat:0,on:-1};
for(const z of[132,165,227,296,368,440])for(const x of[79,141])TH_FIRE.push([TH_X+x,46,TH_Z+z]);
for(const z of[240,312,384,453])for(const x of[58,162])TH_RING.push([TH_X+x,TH_Z+z]);
/* the two falls run: the streaks of colour in them move down, one block pattern after another */
const TH_FALL={cells:[],F:[],k:0,t:0};
function thFallInit(){const L=[],hv=(i,y)=>hs(i,Math.floor((y+i*i*7%23)/11),4);for(const c of[38,182])for(let y=0;y<4;y++)for(let x=TH_X+c-7>>4;x<=TH_X+c+7>>4;x++)for(let z=TH_Z+20>>4;z<=TH_Z+31>>4;z++)if(W[ci(x,y,z)])L.push([ci(x,y,z),x,y,z,TH_X+c]);
  for(let f=0;f<8;f++)TH_FALL.F.push(L.map(([i,X,Y,Z,cx_])=>{const m=M[W[i]];if(!m.c)return W[i];const c=m.c.slice();let hit=0;for(let y=0;y<16;y++)for(let z=0;z<16;z++)for(let x=0;x<16;x++){const k=y<<8|z<<4|x,wx=X*16+x-cx_,wy=Y*16+y-16,wz=Z*16+z-TH_Z;if(c[k]<6||c[k]>9||m.n[k]!==15||Math.abs(wx)>6||wy>40||wz<20||wz>31||wy<-4)continue;
      const i_=wx+6,yy=(wy+6+f*6)%48-6,g=hv(i_,yy);c[k]=g>.86?9:g>.62?8:g<.22?6:7;hit=1;}
    if(!hit)return W[i];const id=model(null,{mat:'stone'});M[id].c=c;M[id].n=m.n;return id;}));
  TH_FALL.cells=L.filter((q,j)=>TH_FALL.F[0][j]!==W[q[0]]);TH_FALL.F=TH_FALL.F.map(a=>a.filter((v,j)=>TH_FALL.F[0][j]!==W[L[j][0]]));}
function thFall(dt){const T=TH_FALL;if(me.z>TH_Z+250||(T.t-=dt)>0)return;T.t=.11;T.k=(T.k+1)%8;for(const s of[0,1]){const q=[];T.cells.forEach((c,j)=>{if((c[4]>400?1:0)===s){W[c[0]]=T.F[T.k][j];q.push(c);}});V3.patch(boxOf(q),()=>V3.touch(false));}}
HERE_.build=()=>{me.x=400;me.z=868;me.y=groundAt(400,868,20);me.hx=0;me.hz=-1;thFallInit();reshapeAll();cabinsInit();};
/* nobody wades in here, nobody climbs the crystals by the door, and nobody fishes */
const thWet=(x,z)=>{const a=x-TH_X,b=z-TH_Z;return b<42&&(a<54||a>166)||b<499&&(a<31||a>189);};
const thIn=(x,z)=>x>306&&x<494&&z>375&&z<880||x>388&&x<412&&z>879&&z<912;
{const tm=tryMove;tryMove=function(x,z){return thWet(x,z)&&!thWet(me.x,me.z)||!thIn(x,z)&&thIn(me.x,me.z)||groundAt(x,z,me.y)>26||z>TH_Z+140&&me.y<20&&[-4,0,4].some(d=>groundAt(x+d,z-(d?0:2),me.y)>19||groundAt(x+d,z,me.y)>19)?false:tm(x,z);};waterNear=function(){return null;};}

/* King Olloran, by his chair. His lines are the ones he has in the game */
const TH_SAY=[['Ah. The tall one returns.','Sit a while. These halls have been quiet for too long.'],['Pip tells the story of you every night.','You grow taller each time he tells it.'],['The stones are home. They sleep easier now.','So do I, friend.'],['Do you hear it? The forest is humming again.','It had forgotten the tune.'],['I have ruled for nine hundred winters.','You are the first guest who wiped their feet.'],['I gave you all I had to give.','Except my chair. The chair stays.']];
JOBS.thKing=(p,dt)=>{p.y=groundAt(p.x,p.z,40);if(Math.hypot(me.x-p.x,me.z-p.z)<120)lookAt(p,me);else{p.hx=0;p.hz=1;}};
HERE_.folk=()=>{FOLK_OUT.king=[-1,2];LINES.king=TH_SAY;addFolk('king',TH_X+90,TH_Z+63,'thKing');};

/* IN THE REAL GAME the hall is asleep until your first walk up the carpet (temple.js): w3quest.js says how far it has woken. fire: pairs of fires that burn, from the door on; falls; cry: pairs of crystals; crown */
let TH_G=window.HOSTQ?{fire:0,falls:0,cry:0,crown:0}:null;
if(TH_G){let Q=null,was=null;const spots=[[313,872,0],[487,872,0],[310,428,1],[490,428,1]],em=m=>{for(let v=0;v<4096;v++)if(m.c[v]&&(inBox(m.n[v])?pal2At(m.n[v],m.c[v]):PAL[m.c[v]])[3]&(F_CO|F_EM))return true;return false;};
  const init=()=>{Q=[[],[],[]];const add=(k,x0,x1,y0,y1,z0,z1)=>{for(let y=y0;y<=y1;y++)for(let z=z0>>4;z<=z1>>4;z++)for(let x=x0>>4;x<=x1>>4;x++){const i=ci(x,y,z),m=M[W[i]];if(m&&m.c&&m.c.length===4096&&!TH_FALL.cells.some(c=>c[0]===i)&&em(m))Q[k].push([i,W[i],dullOf(W[i])]);}};
    for(const[x,z,k]of spots)add(k,x-15,x+15,1,4,z-14,z+8);add(2,378,422,1,6,366,430);};
  HERE_.game=s=>{if(!Q)init();TH_G=s;const ch=[],on=[s.cry>0,s.cry>1,s.crown];for(let k=0;k<3;k++)if(!was||was[k]!==on[k])for(const[i,a,b]of Q[k]){W[i]=on[k]?a:need(b);ch.push([i,W[i]]);}was=on;
    for(const L of new Set([LIGHTS,TWN.J.lights]))for(const l of L){if(l.r0===undefined)l.r0=l[3];const p=l.r0===132?5-[491,524,586,655,727,799].indexOf(l[2]):-1;l[3]=p>=0?(p<s.fire?132:1):l.r0===300?110+s.fire*32:l.r0===60?(s.falls?60:30):l.r0===76?(s.cry>0?76:14):l.r0===70?(s.cry>1?70:14):l.r0===120?(s.crown?120:30):l.r0;}
    const b=ch.length?boxOf(ch):[306,0,494,136,370,892,0];if(ch.length){V3.patch(b,()=>V3.touch(false));}V3.patch([306,0,494,136,370,892,300],()=>V3.touch(false));};}

const thGlint=(x,y,z,n,r)=>{for(let k=0;k<n&&!blk();k++){const a=Math.random()*6.283;parts.push({x:x+Math.cos(a)*r*Math.random(),y:y+Math.random()*8,z:z+Math.sin(a)*r*Math.random(),vx:Math.cos(a)*8,vy:12+Math.random()*24,vz:Math.sin(a)*8,drag:.8,l:.8+Math.random()*.9,f:.5,c:Math.random()<.5?[150,228,255]:[232,250,255],s:Math.random()<.3?2:1,em:1,bias:26});}};
const TH_N=[523,587,659,784,880,1047,1175,1319],thChime=(k,v)=>{snd('tap_glass',{rate:1+k*.08,vol:.7});note(TH_N[k&7],v||.011);note(TH_N[k&7]*2,(v||.011)*.45,.07);};
const thSit=()=>{if(SIT)return;const i=ci(25,1,24);SIT={i,x:24.5,y:2,z:23.95,fx:0,fz:1,id:WS[i],from:[me.x,me.y,me.z],t:0,to:[400,38,TH_Z+40]};me.walk=false;me.hx=0;me.hz=1;TH_S.sat=1;LINES.king=[TH_SAY[5]];snd('place_stone',{vol:.4,rate:.8});};
SPOTS.throne=[[400,TH_Z+54,22,'sit',thSit]];
[[25,517],[195,517],[21,30],[199,30]].forEach(([x,z],i)=>SPOTS.throne.push([TH_X+x,TH_Z+z,i<2?30:40,'gem',()=>{thGlint(TH_X+x,34,TH_Z+z+4,16,9);thChime(i);thChime(i+3,.007);}]));
for(const[x,z]of[[34,100],[186,100],[34,194],[186,194],[34,260],[186,260],[34,332],[186,332],[34,404],[186,404],[34,470],[186,470]])SPOTS.throne.push([TH_X+x,TH_Z+z,24,'water',()=>{const X=TH_X+(x<100?21:199);ripple(X,TH_Z+z,3);splashAt(X,TH_Z+z,5);snd('splash',{vol:.3,rate:1.25});}]);
ACT_ICO.gem=['...KKKK...','..KWLLBK..','.KWLLBBbK.','KWLLLBBBbK','KKKKKKKKKK','KLLWLBBbbK','.KLLWBBbK.','..KLLBbK..','...KLbK...','....KK....'];

HERE_.step=dt=>{thFall(dt);if(TH_S.sat===1&&TALK)TH_S.sat=2;else if(TH_S.sat===2&&!TALK){TH_S.sat=0;LINES.king=TH_SAY;}for(let i=parts.length;i--;)if(parts[i].life)parts.splice(i,1);
  /* the blue fires */
  for(const f of TH_FIRE)if((!TH_G||5-(TH_FIRE.indexOf(f)>>1)<TH_G.fire)&&Math.abs(f[2]-me.z)<260&&Math.random()<dt*15&&!blk()){const s=Math.random()<.18;parts.push({x:f[0]+(Math.random()-.5)*5,y:f[1]-7+Math.random()*4,z:f[2]+(Math.random()-.5)*4+1,vx:(Math.random()-.5)*(s?10:4),vy:s?30+Math.random()*16:15+Math.random()*12,vz:(Math.random()-.5)*3,drag:.5,l:s?.9:.32+Math.random()*.25,f:.25,c:s?[142,228,255]:Math.random()<.4?[220,248,255]:[76,184,248],s:s?1:2,em:1,bias:22});}
  /* the water coming down, and where it lands */
  if(me.z<TH_Z+330)for(const x of[38,182]){if(Math.random()<dt*34&&!blk())parts.push({x:TH_X+x+(Math.random()-.5)*11,y:52-Math.random()*8,z:TH_Z+30.5,vx:0,vy:-14,vz:.5,g:70,l:.72,f:.1,c:Math.random()<.5?[200,246,255]:[126,218,255],s:1,em:1,bias:20});
    if(Math.random()<dt*22&&!blk())parts.push({x:TH_X+x+(Math.random()-.5)*16,y:12,z:TH_Z+31+Math.random()*5,vx:(Math.random()-.5)*16,vy:12+Math.random()*16,vz:Math.random()*10,g:60,l:.5,f:.2,c:[220,250,255],s:1,em:1,bias:20});if(Math.random()<dt*1.6)ripple(TH_X+x+(Math.random()-.5)*8,TH_Z+36,1);}
  /* light carried down the two channels */
  if(Math.random()<dt*9&&!blk())parts.push({x:TH_X+(Math.random()<.5?15+Math.random()*11:193+Math.random()*11),y:11,z:clamp(me.z-150+Math.random()*260,TH_Z+44,TH_Z+470),vx:0,vy:0,vz:13,l:1.6,f:.6,c:[190,244,255],s:1,em:1,bias:12});
  if(Math.random()<dt*5&&!blk())parts.push({x:clamp(me.x+(Math.random()-.5)*200,322,478),y:24+Math.random()*40,z:clamp(me.z+(Math.random()-.5)*240,TH_Z+50,TH_Z+500),vx:(Math.random()-.5)*4,vy:2+Math.random()*3,vz:(Math.random()-.5)*4,l:3+Math.random()*2,f:.8,c:[170,232,255],s:1,em:1,bias:16});
  /* a ring in the floor hums when you step into it */
  const k=TH_RING.findIndex(r=>Math.hypot(me.x-r[0],me.z-r[1])<11);if(k!==TH_S.on){TH_S.on=k;if(k>=0){thChime(k);for(let i=0;i<18&&!blk();i++){const a=i/18*6.283;parts.push({x:TH_RING[k][0]+Math.cos(a)*11,y:17,z:TH_RING[k][1]+Math.sin(a)*11,vx:0,vy:10+Math.random()*12,vz:0,drag:.6,l:1+Math.random()*.5,f:.6,c:[120,220,255],s:1,em:1,bias:20});}}}};
WAYS.throne=[['temple',()=>me.z>TH_Z+541&&Math.abs(me.x-400)<14,0,1]];
ARRIVE.throne={temple:[400,TH_Z+546,0,-1,38]};
