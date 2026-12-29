/* MAFIA 2 island builder test: the neighbours and the traffic of Parkville (22 Dec 2026). Chris: "add NPCs walking around, waiting at the bus stop, watering plants,
   driving, etc to Parkville". Ten people (his chibi cast style, his own characters' feet; nora, omar, kim and ava are
   four of the first six in other clothes and hair, 29 Dec 2026) and five cars. Who they are and what they say is mine. */
const FOLK=[],TRAF=[];
/* WHEN THEY ARE OUT (his ask, 22 Dec 2026: "the NPCs should start to go home like the town. less cars the later it gets, less people out"). Not all at once: from about six the
   street empties one by one, the last car is in by ten, and it fills up again the same way after six in the morning. The bus runs all night, with nobody on it */
const FOLK_OUT={jogger:[.258,.752],grandpa:[.29,.772],gardener:[.275,.79],dad:[.31,.822],worker:[.265,.80],student:[.265,.80],nora:[.28,.81],omar:[.3,.835],kim:[.295,.785],ava:[.262,.77]},CARS_OUT=[[.27,.915],[.262,.845],[.3,.785],[.31,.81],[.28,.88]];
const upNow=h=>T>h[0]&&T<h[1],isUp=p=>upNow(FOLK_OUT[p.name]);
const NIGHT={gardener:[["That's them watered. Kettle's on, I'm off in."]],jogger:[["Last bit home. Then I'm not moving till morning."]],dad:[["Right. Bed. If the kids are asleep.","The kids are never asleep."]],grandpa:[["Getting dark. I like to be in before the lamps come on."]],
  worker:[["Long day. Home time."]],student:[["I said I'd be home before dark.","It's a bit dark."]],nora:[["Is that the time? Right, inside."]],omar:[["Grill's off, plates are done. Goodnight!"]],kim:[["Five more minutes. That's what I told them an hour ago."]],ava:[["Last lap. For real this time."]]};
const LINES={gardener:[["Don't mind me, just giving these a drink."],["The ones over the road are doing better than mine.","I'm not happy about it."]],
  worker:[["The bus just waits here now.","Best thing that ever happened to this place."],["I could drive. But then I'd have to park."]],
  nora:[["The blossoms are out all down the avenue.","My car is pink now. I've made peace with it."],["We used to be one street, you know.","Now I get lost on the way to my own house."]],
  omar:[["Barbecue at mine on Saturday.","And the Saturday after that. I really like barbecues."],["If you see a frisbee on a roof, that's my roof.","And my frisbee."]],
  kim:[["I'm meeting friends at the fountain.","They're late. They're always late."],["The turning circle is the best place to ride a bike.","I don't have a bike."]],
  ava:[["Other way round than the other jogger.","We high five in the middle."],["I live for hills. This place has no hills."]],
  jogger:[["Can't stop!","Well. I've stopped now."],["Three laps down. Or two. I lost count."]],
  dad:[["I came out for milk an hour ago.","It's nice out, alright?"],["If you're moving in, please don't own a drum kit."]],
  student:[["I've got an exam today. Haven't studied.","It's fine. It's fine."],["Do you know if the bus has wifi?"]],
  grandpa:[["I've been here since this was all fields."],["That pond used to have a duck.","We don't talk about the duck."]]};
const OUCH=[["You ran me over!"],["Oi! There's a whole road just there!"],["My back. My good back."]];

/* where people like to be */
const cel=(x,z)=>[x*16+8,z*16+8],PLACES=[cel(46,47),cel(49,44),cel(54,43),cel(92,65),cel(99,65),cel(60,42),cel(72,42),cel(84,52),cel(66,15),cel(63,12),cel(69,8),cel(47,22),cel(86,22),cel(110,22),cel(24,22),cel(22,52),cel(110,52),cel(60,74),cel(72,76),cel(32,85),cel(90,85),cel(6,42),cel(126,42),cel(42,62)];
/* the jogger's lap: past the park, up the avenue, along the top street, through the trees behind the turning circle and home along the main street */
const RUNS=[cel(60,52),cel(60,38),cel(60,22),cel(42,22),cel(22,22),cel(12,32),cel(6,35),cel(6,50),cel(22,52),cel(38,52)];
/* and the other one's: round the bottom streets */
const RUNS2=[cel(60,85),cel(42,85),cel(22,85),cel(12,83),cel(12,68),cel(22,62),cel(46,62),cel(60,66)];
const HOMES={gardener:[47,13],dad:[47,13],grandpa:[84,13],jogger:[84,13],worker:[84,13],student:[47,13],nora:[47,13],omar:[84,13],kim:[84,13],ava:[47,13]},step0=h=>h.st||cel(h[0],h[1]+1),in0=h=>h.d||cel(...h);   /* the front door each of them goes in at */
let STOP_=null;
function addFolk(n,x,z,job){const p=person(n,x,z);p.name=n;p.job=job;p.way=[];p.idle=Math.random()*2;p.said=0;FOLK.push(p);return p;}
function folkInit(){
  /* the bus waits here all day now, so nobody has to wait for it: the two from the stop are out for a walk like everybody else */
  addFolk('worker',...cel(82,52),'stroll').sp=48;addFolk('student',...cel(66,15),'stroll').sp=46;
  addFolk('gardener',...cel(81,48),'water');addFolk('jogger',...cel(60,46),'run').sp=80;addFolk('dad',...cel(54,47),'stroll').sp=42;addFolk('grandpa',...cel(49,45),'stroll').sp=30;
  addFolk('nora',...cel(72,47),'stroll').sp=44;addFolk('omar',...cel(86,85),'stroll').sp=44;addFolk('kim',...cel(68,14),'stroll').sp=46;{const a=addFolk('ava',...cel(60,76),'run');a.sp=76;a.lap=0;a.runs=RUNS2;}
  TRAF.push(lane(0,1,2900),lane(1,2,900),lane(2,3,700),lane(0,4,500),lane(2,1,3300));TRAF.forEach((v,i)=>{v.hrs=CARS_OUT[i];if(!upNow(v.hrs))gone(v);});
  for(const p of FOLK)if(!isUp(p)){p.off=true;if(HOMES[p.name])p.out=1;else{p.away=1;p.wants=0;}}}
function gone(v){v.inn=1;const i=VEH.indexOf(v);if(i>=0)VEH.splice(i,1);}

/* one long way-finding a frame at most: it is the only slow thing they do */
let thought=false,FT=0;const goTo=(p,x,z)=>{if(thought||FT<(p.tk||0))return false;p.tk=FT+.3;thought=true;p.way=wayTo(p.x,p.z,x,z);p.wait=0;return p.way.length>0;};
const dist=(p,q)=>Math.hypot(p.x-q[0],p.z-q[1]);
/* a plant to water: somebody's front garden, with room to stand at one side of it, side-on to you */
/* so many pixels to the right on your screen, as a step on the ground */
const unproj0=d=>{const a=toView(100,100),b=toView(101,100),c=toView(100,101),ux=b[0]-a[0],uz=c[0]-a[0],l=ux*ux+uz*uz;return[d*ux/l,d*uz/l];};
function plant(p){const L=[],M_=walkMap();for(const{ox,oz}of LOTS.filter(l=>l.show||l.npc))for(let z=oz+11;z<oz+17;z++)for(let x=ox+3;x<ox+18;x++){const n=nameAt(ci(x,1,z));if(n!=='Flowers'&&n!=='Sunflowers'&&n!=='Bush')continue;const X=x*16+8,Z=z*16+8;
    for(const k of[-1,1]){const w=unproj0(k*20);for(const e of[[X+w[0],Z+w[1]]]){const m=M_[(e[0]>>4)+GX*(e[1]>>4)];if(m)L.push([Math.hypot(p.x-X,p.z-Z)*(p.last===x+GX*z?9:1)+Math.random()*60,e,[X,Z],x+GX*z]);}}}
  L.sort((a,b)=>a[0]-b[0]);return L[Math.min(L.length-1,Math.random()*3|0)];}
const JOBS={
  water(p,dt){if(!isUp(p))return goHome(p,dt);if(p.out)return comeOut(p);if(p.pour>0){p.pour-=dt;p.hx=p.pl[0]-p.x;p.hz=p.pl[1]-p.z;const l=Math.hypot(p.hx,p.hz)||1;p.hx/=l;p.hz/=l;if(seen(p.x,p.z)&&Math.random()<dt*44&&!blk()){const f=9+Math.random()*2;parts.push({x:p.x+p.hx*f,y:p.y+9,z:p.z+p.hz*f,vx:p.hx*(20+Math.random()*16)+(Math.random()-.5)*8,vy:14+Math.random()*10,vz:p.hz*(20+Math.random()*16)+(Math.random()-.5)*8,g:190,l:.5,f:.1,c:Math.random()<.5?[159,215,240]:[214,240,250],s:1,bias:16});}if(p.pour<=0)p.idle=.6+Math.random();return;}
    if(p.way.length){walkBody(p,dt,40);if(!p.way.length&&p.pl&&dist(p,p.at)<8)p.pour=3+Math.random()*2.5;return;}if((p.idle-=dt)>0||thought)return;const q=plant(p);if(!q){p.idle=3;return;}p.at=q[1];p.pl=q[2];p.last=q[3];if(!goTo(p,...q[1]))p.idle=1;},
  run(p,dt){if(!isUp(p))return goHome(p,dt);if(p.out)return comeOut(p);if(p.way.length){walkBody(p,dt,p.sp);return;}if(p.puff>0){p.puff-=dt;return;}if(thought)return;const R=p.runs||RUNS,k=((p.lap??10)+1)%R.length;if(k%5===0&&!p.rest){p.rest=1;p.puff=2.5;return;}if(goTo(p,...R[k])||!thought){p.lap=k;p.rest=0;}},
  stroll(p,dt){if(!isUp(p))return goHome(p,dt);if(p.out)return comeOut(p);if(p.way.length){walkBody(p,dt,p.sp);if(!p.way.length)p.idle=2.5+Math.random()*5;return;}
    /* somebody else standing about? turn and have a chat */
    const o=FOLK.find(q=>q!==p&&!q.off&&!q.walk&&Math.hypot(q.x-p.x,q.z-p.z)<34);if(o)lookAt(p,o);if((p.idle-=dt)>0||thought)return;const near_=PLACES.filter(q=>dist(p,q)>40&&dist(p,q)<460);const t=near_[Math.random()*near_.length|0]||PLACES[0];if(!goTo(p,t[0]+(Math.random()*12-6|0),t[1]+(Math.random()*8-4|0)))p.idle=1.5;},
  /* two people who share a bus stop: one is waiting for the bus that the other is on */
  bus(p,dt){const b=BUS,s=STOP_;if(!b||!s)return;const open=!b.ghost&&b.open;
    if(p.away){p.off=true;if(p.away===2&&b.ghost)p.away=1;if(open&&p.away===1&&b.s>1.6&&!CUT&&isUp(p)&&!FOLK.some(q=>q!==p&&q.job==='bus'&&!q.away&&!q.wants)){const D=busDoor();p.away=0;p.off=false;p.x=D[0];p.z=D[1]+2;p.y=16;p.wants=0;p.t=0;p.way=[[D[0],D[1]+12]];p.idle=0;}return;}
    if(p.wants){if(open&&!p.rode&&b.s<B_WAIT-3&&b.s>4){const D=busDoor();if(dist(p,[D[0],D[1]+2])<5){p.off=true;p.away=2;p.wants=0;snd('step_wood',{x:p.x,z:p.z});return;}p.way=[[D[0],D[1]+12],[D[0],D[1]+2]].slice(Math.abs(p.x-D[0])<3?1:0);walkBody(p,dt,48);return;}
      const w=[s[0]+26,s[1]];if(dist(p,w)>5){if(!p.way.length&&!goTo(p,...w))return;walkBody(p,dt,50);}else{p.way=[];p.walk=0;/* looks up the road for it, then back at the street */p.t=(p.t||0)+dt;const k=p.t%9;p.hx=k<5?1:-yaw.s;p.hz=k<5?-.25:yaw.c;}return;}
    /* off the bus: about the place until it is time to wait for one again */
    p.t=(p.t||0)+dt;if(p.t>62||!isUp(p)){p.wants=1;p.way=[];return;}if(p.way.length){walkBody(p,dt,50);return;}if((p.idle-=dt)<0&&!thought){const q=PLACES[Math.random()*6+3|0];goTo(p,...q);p.idle=4+Math.random()*4;}}};
/* in at the front door, and it shuts behind them */
const HDOOR=new Map();function hdoor(h,st){if(h.d)return;const k=h.join();if(st)HDOOR.set(k,.5);else HDOOR.delete(k);doorSet({x:h[0],y:1,z:h[1]},st);const x=h[0]*16+8,z=h[1]*16+8;if(seen(x,z))snd(st?'door_open':'door_shut',{x,z,vol:.8});}
function doorsStep(dt){for(const[k,t]of HDOOR){if(t-dt>0)HDOOR.set(k,t-dt);else hdoor(k.split(',').map(Number),0);}}
function goHome(p,dt){const h=HOMES[p.name];if(p.out)return;p.pour=p.puff=0;const s=step0(h),D=in0(h),far=!seen(p.x,p.z,60)&&!seen(D[0],D[1],20);if(p.inn){if(p.way.length&&dist(p,D)>5){walkBody(p,dt,40);return;}p.inn=0;p.way=[];p.out=1;p.off=true;return;}
  if(far&&Math.random()<dt*.8){p.out=1;p.off=true;p.way=[];return;}if(dist(p,s)<5){p.inn=1;p.way=[D];hdoor(h,1);return;}
  if(!p.hm){p.hm=1;p.way=[];}if(!p.way.length&&!goTo(p,...s))return;walkBody(p,dt,Math.min(p.sp||44,60));}
function comeOut(p){const h=HOMES[p.name],D=in0(h);if(HDOOR.has(h.join())||VEH.some(v=>inVeh(v,...step0(h),6)))return;p.out=0;p.hm=0;p.off=false;p.x=D[0];p.z=D[1];p.y=16;p.hx=0;p.hz=1;p.way=[step0(h)];p.idle=1+Math.random()*2;hdoor(h,1);}
/* about to step off the kerb: anything coming? */
function kerbWait(p){if(!p.way.length)return false;const x=p.x+p.hx*15,z=p.z+p.hz*15;if(!roadCell(x>>4,z>>4)||roadCell(p.x>>4,p.z>>4))return false;for(const v of VEH){const s=Math.abs(v.sp||0);if(s<14||v.ghost)continue;const bx=v===BUS?-1:Math.sin(v.tv??v.a),bz=v===BUS?0:Math.cos(v.tv??v.a),dx=x-v.x,dz=z-v.z,f=dx*bx+dz*bz,l=Math.abs(dx*bz-dz*bx);if(f>-30&&f<s*1.5+50&&l<30)return true;}return false;}
/* a car bearing down on you: jump out of its way */
function dodge(p,dt){if(p.leap>0){p.leap-=dt;const x=p.x+p.lx*120*dt,z=p.z+p.lz*120*dt;if(standOk(x,z)){p.x=x;p.z=z;}p.walk=1;p.hx=p.lx;p.hz=p.lz;p.y=groundAt(p.x,p.z,18)+Math.sin(Math.max(0,p.leap)/.34*Math.PI)*5;if(p.leap<=0){p.y=groundAt(p.x,p.z,18);p.way=[];p.idle=1;}return true;}
  const v=DRV;if(!v||Math.abs(v.sp)<70)return false;const a=v.tv+(v.sp<0?Math.PI:0),bx=Math.sin(a),bz=Math.cos(a),dx=p.x-v.x,dz=p.z-v.z,f=dx*bx+dz*bz,l=dx*bz-dz*bx;if(f<16||f>Math.abs(v.sp)*.42+20||Math.abs(l)>19)return false;if(p.guess!==v.hitN){p.guess=v.hitN;p.quick=Math.random()<.8;}if(!p.quick)return false;const s=l>=0?1:-1;p.lx=bz*s;p.lz=-bx*s;p.leap=.34;return true;}
function folkStep(dt){thought=false;FT+=dt;if(!FOLK.length)return;for(const p of FOLK){if(!p.spr||p.fly)continue;if(p.off&&!p.away&&!p.out){continue;}p.walk=0;if(!p.off){if(TALK&&TALK.who===p){lookAt(p,me);continue;}if(p.sore>0){p.hurt=1;if(!me.off||DRV)lookAt(p,DRV||me);continue;}if(dodge(p,dt))continue;if(kerbWait(p)){p.hold=(p.hold||0)+dt;if(p.hold<9)continue;}else p.hold=0;}
    JOBS[p.job](p,dt);if(p.wait>1.6){p.wait=0;p.way=[];p.idle=.5;}
    if(p.walk&&seen(p.x,p.z)&&(p.ft=(p.ft||0)-dt)<0){p.ft=(p.sp>70)?.28:.42;foot(p,.5);}}
  doorsStep(dt);for(const v of TRAF)laneStep(v,dt);hum();}
ACTS.push(()=>{let b=null,bd=26;for(const p of FOLK){if(p.off||p.fly||p.sore>0||p.leap>0)continue;const d=Math.hypot(p.x-me.x,p.z-me.z);if(d-(p.post||p.desk?10:0)<bd){bd=d-(p.post||p.desk?10:0);b=p;}}return b?{ic:'talk',go:()=>{const L=!isUp(b)&&NIGHT[b.name]||LINES[b.name];lookAt(me,b);const l=b.hurt?OUCH[Math.random()*OUCH.length|0]:L[b.said++%L.length];b.hurt=0;b.way=[];b.pour=0;b.idle=1.5;say(b,l);}}:null;});

/* ---------- traffic ----------
   Five cars, on the left: two loops round the bottom streets, one each way, and one up the avenue and along the top street, round both of its turning circles. They slow for corners, wait for whatever
   is in front of them, go round a car that has been left in the road, and if you knock one off its line it finds its own way back to it */
const RING=(()=>{const c=[ENDS[0][0]*16+8,ENDS[1][0]*16+8],r=50,e=r*.71,z=ENDS[0][1]*16+8;return[[[136,936],[136,1432],[1992,1432],[1992,936]],[[2024,904],[2024,1464],[104,1464],[104,904]],
  [[1104,936],[1024,936],[1024,456],[c[0]+88,456],[c[0]+e,z+e],[c[0],z+r],[c[0]-e,z+e],[c[0]-r,z],[c[0]-e,z-e],[c[0],z-r],[c[0]+e,z-e],[c[0]+88,424],[c[1]-88,424],[c[1]-e,z-e],[c[1],z-r],[c[1]+e,z-e],[c[1]+r,z],[c[1]+e,z+e],[c[1],z+r],[c[1]-e,z+e],[c[1]-88,456],[1104,456]]];})();
/* corner to corner, every corner rounded as far as there is room for it */
function track(C){const P_=[],n=C.length,un=(a,b)=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return[(b[0]-a[0])/l,(b[1]-a[1])/l,l];},RR=C.map((b,i)=>Math.min(30,un(C[(i+n-1)%n],b)[2]*.45,un(b,C[(i+1)%n])[2]*.45));for(let i=0;i<n;i++){const a=C[(i+n-1)%n],b=C[i],c=C[(i+1)%n],u=un(a,b),w=un(b,c),R=RR[i],m=R>20?12:4,s=[b[0]-u[0]*R,b[1]-u[1]*R],e=[b[0]+w[0]*R,b[1]+w[1]*R];for(let k=0;k<=m;k++){const t=k/m,q=1-t;P_.push([q*q*s[0]+2*q*t*b[0]+t*t*e[0],q*q*s[1]+2*q*t*b[1]+t*t*e[1]]);}
    const L=w[2]-R-RR[(i+1)%n];for(let k=8;k<L-4;k+=8)P_.push([e[0]+w[0]*k,e[1]+w[1]*k]);}
  let len=0;const S=[0];for(let i=1;i<=P_.length;i++){const a=P_[i-1],b=P_[i%P_.length];len+=Math.hypot(b[0]-a[0],b[1]-a[1]);S.push(len);}return{P:P_,S,len};}
function onTrack(t,s,o){s=((s%t.len)+t.len)%t.len;let a=0,b=t.S.length-1;while(b-a>1){const m=a+b>>1;if(t.S[m]<=s)a=m;else b=m;}const p=t.P[a],q=t.P[(a+1)%t.P.length],k=(s-t.S[a])/(t.S[a+1]-t.S[a]||1),dx=q[0]-p[0],dz=q[1]-p[1],l=Math.hypot(dx,dz)||1;return[p[0]+dx*k-dz/l*(o||0),p[1]+dz*k+dx/l*(o||0),Math.atan2(dx,dz)];}
function lane(k,pal,s){const t=track(RING[k]),q=onTrack(t,s),v=newCar(q[0],q[1],q[2],pal);v.lane=t;v.s=s;v.off=v.offT=0;v.sp=60;v.stuck=0;return v;}
/* put it back on its road where nobody is looking */
function park0(v){const t=v.lane;for(let k=0;k<12;k++){const s=Math.random()*t.len,p=onTrack(t,s);if(!seen(p[0],p[1],120)&&!hitAt(v,p[0],p[1],p[2])){v.s=s;v.x=p[0];v.z=p[1];v.a=p[2];v.off=v.offT=0;v.stuck=v.lostT=0;v.yr=0;fixCar(v);return true;}}return false;}
function laneStep(v,dt){if(!v.lane)return;const t=v.lane;if(v.inn){if(upNow(v.hrs)&&(v.tk=(v.tk||0)-dt)<0){v.tk=.5;if(park0(v)){v.inn=0;v.sp=50;VEH.push(v);}}return;}if(!upNow(v.hrs)&&!v.shove&&!seen(v.x,v.z,70)){gone(v);return;}if(v.shove){v.dizzy=1.1;v.sp=0;return;}if(v.dizzy>0){v.dizzy-=dt;v.sp=0;return;}
  /* how far along am I? */
  let bs=v.s,bd=1e9;for(let k=-24;k<=48;k+=4){const q=onTrack(t,v.s+k,v.off),d=Math.hypot(q[0]-v.x,q[1]-v.z);if(d<bd){bd=d;bs=v.s+k;}}v.s=bs;
  const lost=bd>26,look_=lost?46:26+v.sp*.1,q=onTrack(t,v.s+look_,v.off),q2=onTrack(t,v.s+70,0),bend=Math.abs(wrap(q2[2]-onTrack(t,v.s,0)[2]));
  let want=bend>.3?46:92,block=null;if(lost)want=34;
  for(let d=28;d<44+v.sp*.55&&!block;d+=8){const p=lost?[v.x+Math.sin(v.a)*d,v.z+Math.cos(v.a)*d]:onTrack(t,v.s+d,v.off);for(const o of VEH)if(o!==v&&!o.ghost&&inVeh(o,p[0],p[1],9)){block=o;break;}if(!block)for(const b of BODY)if(!b.off&&Math.hypot(b.x-p[0],b.z-p[1])<14){block=b;break;}if(!block)for(const j of JUNK)if(j.tp){const u=j.up||[0,1,0];for(let y=0;y<j.H;y+=8)if(Math.hypot(j.x+u[0]*y-p[0],j.z+u[2]*y-p[1])<13&&16+u[1]*y<44){block=j;break;}}if(block)want=Math.min(want,Math.max(0,(d-34)*1.6));}
  /* each waiting for the other (two at a corner, or three in a ring): one of them backs up a bit and lets the rest go */
  v.blk=block;if(block&&block.lane&&v.stuck>1.1&&!(v.back>0)){let q=block,n=0,top=true;const me_=TRAF.indexOf(v);while(q&&q!==v&&q.lane&&n++<6){if(TRAF.indexOf(q)>me_)top=false;q=q.blk;}if(q===v&&top){v.back=1.1;v.stuck=.3;}}
  if(block&&v.sp<6){v.stuck+=dt;if(v.stuck>1.8&&performance.now()-(v.hk||0)>4200&&!(block===BUS)&&block.th===undefined&&!(block.lane)){v.hk=performance.now();honk(0,v);}
    if(v.stuck>4.5&&block!==BUS&&!block.lane&&!v.offT){/* nothing coming the other way? round it */let clear=true;for(let d=10;d<150;d+=12){const p=onTrack(t,v.s+d,34);for(const o of VEH)if(o!==v&&!o.ghost&&inVeh(o,p[0],p[1],12))clear=false;}if(clear){v.offT=34;v.offS=v.s+130;}else v.stuck=3;}}
  else if(!block)v.stuck=0;
  if(v.offT&&v.s>v.offS){v.offT=0;}v.off+=clamp(v.offT-v.off,-dt*30*(v.sp>4?1:0)-0,dt*30*(v.sp>4||v.offT?1:0));
  /* boxed in and nobody looking: start again somewhere else */
  if((v.stuck>14||lost&&(v.lostT=(v.lostT||0)+dt)>16)&&!seen(v.x,v.z,80)){park0(v);}if(!lost)v.lostT=0;
  const osp=v.sp;let rev=false;if(v.back>0){v.back-=dt;rev=true;want=-30;}v.sp+=clamp(want-v.sp,-190*dt,70*dt);v.brake=want<osp-6&&!rev;
  const ta=Math.atan2(q[0]-v.x,q[1]-v.z),d=wrap(ta-v.a),r=Math.abs(v.sp)/(lost?17:20);const yw=clamp((rev?-d:d)*7,-r,r);v.yr=(v.yr||0)+clamp(yw-(v.yr||0),-12*dt,12*dt);v.a=wrap(v.a+v.yr*dt);const nx=v.x+Math.sin(v.a)*v.sp*dt,nz=v.z+Math.cos(v.a)*v.sp*dt,h=Math.abs(v.sp)>.5?hitAt(v,nx,nz,v.a):null;
  if(!h){v.x=nx;v.z=nz;}else if(!h.o){v.sp=0;const n=nameAt(h.i>=0?h.i:0);if(h.i>=0&&(LIGHT_[n]||FENCE_[n]||SOFT_.has(n))){if(SOFT_.has(n))take(h.i);else smashCell(h.i,n,[Math.sin(v.a)*50,Math.cos(v.a)*50],50);}else if(!rev)v.back=1.1;else v.back=0;}else{v.sp*=.3;if(lost&&!rev&&(v.stuck+=dt)>2)v.back=.9;}
  v.ph+=v.sp*dt/5;sway(v,dt,(v.sp-osp)/Math.max(dt,.004)*1.2,v.yr*v.sp*2.6);v.y=16;}
/* the nearest one you can hear */
let HUM=null;function hum(){if(!AC)return;try{let b=null,bd=300;for(const v of TRAF)if(v.lane&&!v.inn){const d=Math.hypot(v.x-me.x,v.z-me.z);if(d<bd){bd=d;b=v;}}if(!HUM){if(!b)return;HUM=motor();}const lo=b?1-bd/300:0,k=b?Math.abs(b.sp)/92:0;setMotor(HUM,46+k*42,lo*lo*(.018+k*.03),220+k*420);}catch(e){}}
{const g=go;go=()=>{g();if(PARK)folkInit();else if(TOWN&&TWN)townFolk();};}
Object.defineProperties(window.TEST,Object.getOwnPropertyDescriptors({FOLK,TRAF,folkStep,laneStep}));
