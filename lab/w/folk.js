/* MAFIA 2 island builder test: the neighbours and the traffic of Parkville (22 Dec 2026). Chris: "add NPCs walking around, waiting at the bus stop, watering plants,
   driving, etc to Parkville". Ten people (his chibi cast style, his own characters' feet; nora, omar, kim and ava are
   four of the first six in other clothes and hair, 29 Dec 2026) and five cars. Who they are and what they say is mine. */
const FOLK=[],TRAF=[];
/* WHEN THEY ARE OUT (his ask, 22 Dec 2026: "the NPCs should start to go home like the town. less cars the later it gets, less people out"). Not all at once: from about six the
   street empties one by one, the last car is in by ten, and it fills up again the same way after six in the morning. The bus runs all night, with nobody on it */
const FOLK_OUT={jogger:[.258,.752],grandpa:[.29,.772],gardener:[.275,.79],dad:[.31,.822],worker:[.265,.80],student:[.265,.80],nora:[.28,.81],omar:[.3,.835],kim:[.295,.785],ava:[.262,.77]},CARS_OUT=[[.27,.915],[.262,.845],[.3,.785],[.31,.81],[.28,.88],[.29,.9],[.265,.83],[.32,.8]];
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
const cel=(x,z)=>[x*16+8,z*16+8],PLACES=[[97,109],[106,102],[111,109],[101,99],[94,99],[72,72],[82,75],[66,64],[78,65],[72,79],[77,100],[87,110],[77,124],[87,130],[80,145],[84,147],[66,146],[54,147],[104,147],[118,146],[262,85],[286,85],[240,86],[224,92],[262,52],[306,62],[244,62],[276,82],[290,82],[321,72],[321,100],[232,48],[262,50],[290,49],[304,86],[225,128],[250,128],[270,127],[288,128],[283,116],[244,120],[280,146],[250,146],[230,146],[304,146],[122,73],[125,78],[48,97],[58,97],[36,97],[60,104],[36,57],[66,57],[92,45],[112,48],[129,76],[36,95],[36,130],[62,132],[104,132],[128,130],[36,20],[64,20],[92,19],[120,20],[141,40],[141,58],[150,94],[170,95],[172,83],[164,33],[174,42]].map(q=>cel(...q));
/* the jogger's lap: past the park, round the crescent and home along the main street */
const RUNS=[[80,88],[60,87],[59,72],[59,58],[76,55],[92,55],[110,58],[126,60],[129,74],[128,84],[112,87],[96,88]].map(q=>cel(...q));
/* and the other one's: down the avenue, along the lake road, up past the oval */
const RUNS2=[[77,102],[77,118],[76,132],[58,132],[40,130],[22,130],[21,114],[21,97],[40,95],[60,97]].map(q=>cel(...q));
/* and a third one's: round the new half, past the tunnel */
const RUNS3=[[240,86],[262,84],[284,84],[304,85],[321,88],[322,104],[321,120],[306,129],[284,128],[262,128],[240,129],[224,126],[217,112],[217,98]].map(q=>cel(...q));
/* their own houses are for sale now (29 Dec 2026, Chris: "let's just keep the show home"), so they live in the four caravans up the river (parkeast.js) */
const VAN_=k=>{const[x,z]=SPOT.vans[k],X=(x+2)*16+45,h=[x+4,z+3];h.st=[X,(z+1)*16+64];h.d=[X,(z+1)*16+50];return h;},HOMES=TOWN||!PARK?{}:{gardener:VAN_(0),dad:VAN_(0),nora:VAN_(0),omar:VAN_(1),student:VAN_(1),worker:VAN_(1),kim:VAN_(2),ava:VAN_(2),grandpa:VAN_(3),jogger:VAN_(3)},step0=h=>h.st||cel(h[0],h[1]+1),in0=h=>h.d||cel(...h);   /* the front door each of them goes in at */
let STOP_=null;
function addFolk(n,x,z,job){const p=person(n,x,z);p.name=n;p.job=job;p.way=[];p.idle=Math.random()*2;p.said=0;FOLK.push(p);return p;}
function folkInit(){
  /* something stands where they like to stop: the nearest open ground will do */
  if(PARK){const M_=walkMap(),free_=q=>{if(!q||M_[(q[0]>>4)+GX*(q[1]>>4)])return;for(let r=1;r<8;r++)for(let k=0;k<r*8;k++){const t=k/(r*8)*6.283,x=(q[0]>>4)+Math.round(Math.cos(t)*r),z=(q[1]>>4)+Math.round(Math.sin(t)*r);if(M_[x+GX*z]&&M_[x+GX*z]!==6){q[0]=x*16+8;q[1]=z*16+8;return;}}};for(const L of[PLACES,RUNS,RUNS2,RUNS3])L.forEach(free_);for(const h of Object.values(HOMES))free_(h.st);}
  /* the bus waits here all day now, so nobody has to wait for it: the two from the stop are out for a walk like everybody else */
  addFolk('worker',...cel(96,88),'stroll').sp=48;addFolk('student',...cel(250,146),'stroll').sp=46;
  addFolk('gardener',...cel(100,87),'water');addFolk('jogger',...cel(80,88),'run').sp=80;addFolk('dad',...cel(78,79),'stroll').sp=42;addFolk('grandpa',...cel(66,64),'stroll').sp=30;
  addFolk('nora',...cel(97,109),'stroll').sp=44;addFolk('omar',...cel(286,85),'stroll').sp=44;addFolk('kim',...cel(262,128),'stroll').sp=46;{const a=addFolk('ava',...cel(284,128),'run');a.sp=76;a.lap=8;a.runs=RUNS3;}
  TRAF.push(lane(0,1,1400),lane(1,2,900),lane(2,3,1000),lane(3,4,500),lane(2,1,2600),lane(4,0,900),lane(5,2,700),lane(4,4,3600));for(const p of FOLK)p.base=[p.x,p.z];TRAF.forEach((v,i)=>{v.hrs=CARS_OUT[i];if(!upNow(v.hrs))gone(v);});
  for(const p of FOLK)if(!isUp(p)){p.off=true;if(HOMES[p.name])p.out=1;else{p.away=1;p.wants=0;}}}
function gone(v){v.inn=1;const i=VEH.indexOf(v);if(i>=0)VEH.splice(i,1);}

/* one long way-finding a frame at most: it is the only slow thing they do */
let thought=false,FT=0;const goTo=(p,x,z)=>{if(thought||FT<(p.tk||0))return false;p.tk=FT+.3;thought=true;p.way=wayTo(p.x,p.z,x,z);p.wait=0;return p.way.length>0;};
const dist=(p,q)=>Math.hypot(p.x-q[0],p.z-q[1]);
/* a plant to water: somebody's front garden, with room to stand at one side of it, side-on to you */
/* so many pixels to the right on your screen, as a step on the ground */
const unproj0=d=>{const a=toView(100,100),b=toView(101,100),c=toView(100,101),ux=b[0]-a[0],uz=c[0]-a[0],l=ux*ux+uz*uz;return[d*ux/l,d*uz/l];};
function plant(p){const L=[],M_=walkMap();for(const{ox,oz}of LOTS.filter(l=>l.show||l.sale))for(let z=oz+11;z<oz+17;z++)for(let x=ox+3;x<ox+18;x++){const n=nameAt(ci(x,1,z));if(n!=='Flowers'&&n!=='Sunflowers'&&n!=='Bush')continue;const X=x*16+8,Z=z*16+8;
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
function comeOut(p){const h=HOMES[p.name],D=in0(h);/* nobody saw the door open: they have been out for a while already */if(p.base&&!seen(D[0],D[1],60)&&!seen(...p.base,40)){p.out=0;p.hm=0;p.off=false;[p.x,p.z]=p.base;p.y=16;p.way=[];p.idle=1;return;}if(HDOOR.has(h.join())||VEH.some(v=>inVeh(v,...step0(h),6)))return;p.out=0;p.hm=0;p.off=false;p.x=D[0];p.z=D[1];p.y=16;p.hx=0;p.hz=1;p.way=[step0(h)];p.idle=1+Math.random()*2;hdoor(h,1);}
/* about to step off the kerb: anything coming? */
function kerbWait(p){if(!p.way.length)return false;const x=p.x+p.hx*15,z=p.z+p.hz*15;if(!roadCell(x>>4,z>>4)||roadCell(p.x>>4,p.z>>4))return false;for(const v of VEH){const s=Math.abs(v.sp||0);if(s<14||v.ghost)continue;const bx=v===BUS?-1:Math.sin(v.tv??v.a),bz=v===BUS?0:Math.cos(v.tv??v.a),dx=x-v.x,dz=z-v.z,f=dx*bx+dz*bz,l=Math.abs(dx*bz-dz*bx);if(f>-30&&f<s*1.5+50&&l<30)return true;}return false;}
/* a car bearing down on you: jump out of its way */
function dodge(p,dt){if(p.leap>0){p.leap-=dt;const x=p.x+p.lx*120*dt,z=p.z+p.lz*120*dt;if(standOk(x,z)){p.x=x;p.z=z;}p.walk=1;p.hx=p.lx;p.hz=p.lz;p.y=groundAt(p.x,p.z,18)+Math.sin(Math.max(0,p.leap)/.34*Math.PI)*5;if(p.leap<=0){p.y=groundAt(p.x,p.z,18);p.way=[];p.idle=1;}return true;}
  const v=DRV;if(!v||Math.abs(v.sp)<70)return false;const a=v.tv+(v.sp<0?Math.PI:0),bx=Math.sin(a),bz=Math.cos(a),dx=p.x-v.x,dz=p.z-v.z,f=dx*bx+dz*bz,l=dx*bz-dz*bx;if(f<16||f>Math.abs(v.sp)*.42+20||Math.abs(l)>19)return false;if(p.guess!==v.hitN){p.guess=v.hitN;p.quick=Math.random()<.8;}if(!p.quick)return false;const s=l>=0?1:-1;p.lx=bz*s;p.lz=-bx*s;p.leap=.34;return true;}
function folkStep(dt){walkSome();thought=false;FT+=dt;if(!FOLK.length)return;for(const p of FOLK){if(!p.spr||p.fly)continue;if(p.off&&!p.away&&!p.out){continue;}p.walk=0;if(!p.off){if(TALK&&TALK.who===p&&!CUT){lookAt(p,me);continue;}if(PARK&&eyeHold(p))continue;if(p.sore>0){p.hurt=1;if(!me.off||DRV)lookAt(p,DRV||me);continue;}if(dodge(p,dt))continue;if(kerbWait(p)){p.hold=(p.hold||0)+dt;if(p.hold<9)continue;}else p.hold=0;}
    JOBS[p.job](p,dt);if(p.wait>1.6){p.wait=0;p.way=[];p.idle=.5;}
    if(p.walk&&seen(p.x,p.z)&&(p.ft=(p.ft||0)-dt)<0){p.ft=(p.sp>70)?.28:.42;foot(p,.5);}}
  doorsStep(dt);for(const v of TRAF)laneStep(v,dt);hum();}
ACTS.push(()=>{let b=null,bd=26;for(const p of FOLK){if(p.off||p.fly||p.sore>0||p.leap>0)continue;const d=Math.hypot(p.x-me.x,p.z-me.z);if(d-(p.post||p.desk?10:0)<bd){bd=d-(p.post||p.desk?10:0);b=p;}}return b?{ic:'talk',go:()=>{const L=!isUp(b)&&NIGHT[b.name]||LINES[b.name];lookAt(me,b);const e_=PARK&&!b.hurt&&eyeLine(b),l=b.hurt?OUCH[Math.random()*OUCH.length|0]:e_||L[b.said%L.length];b.said++;b.hurt=0;b.way=[];b.pour=0;b.idle=1.5;say(b,l);}}:null;});

/* ---------- traffic ----------
   Five cars, on the left: round by the oval and the lake, one each way, and round the crescent, both ways too. They slow for corners, wait for whatever
   is in front of them, go round a car that has been left in the road, and if you knock one off its line it finds its own way back to it */
const RING=(()=>{if(TOWN)return[];const f=(g,x)=>g(x/16-.5)*16+8,at_=v=>v*16+8,
  /* along a street from x a to x b, s to the side of its middle; the corners at both ends are the crossings with the next street */
  go_=(g,a,b,s)=>{const L=[[a,f(g,a)+s]],d=Math.sign(b-a);for(let x=a+d*80;(b-x)*d>70;x+=d*64)L.push([x,f(g,x)+s]);L.push([b,f(g,b)+s]);return L;},
  bow=(r,up)=>{const L=[];for(let k=1;k<8;k++){const a=(up?8-k:k)/8*Math.PI/2;L.push([at_(124)+Math.sin(a)*r,at_(63)-Math.cos(a)*r]);}return L;},arc=(cx,cz,r,a,b)=>{const L=[];for(let k=0;k<=8;k++){const t=(a+(b-a)*k/8)*Math.PI/180;L.push([at_(cx)+Math.cos(t)*r,at_(cz)+Math.sin(t)*r]);}return L;},ww=at_(WW_),ee=at_(EE_),low=(r,up)=>{const L=[];for(let k=0;k<=8;k++){const a=(up?8-k:k)/8*Math.PI/2;L.push([at_(26)-Math.sin(a)*r,at_(125)+Math.cos(a)*r]);}return L;},av=at_(AVE),sw=at_(SW_),cw=at_(CW_),ce=at_(CE_);
  return[[...arc(26,100,176,180,270),...go_(MAINf,at_(26),av+40,-16).slice(1),...go_(LAKEf,av+40,at_(26),16).slice(0,-1),...low(176,0)],[...go_(MAINf,av-40,at_(26),16).slice(0,-1),...arc(26,100,144,270,180),...low(144,1),...go_(LAKEf,at_(26),av-40,-16).slice(1)],
    [...go_(CRESf,cw-16,at_(124),-16),...bow(176,0),...go_(MAINf,ce+16,cw-16,16)],[...go_(MAINf,cw+16,ce-16,-16),...bow(144,1),...go_(CRESf,at_(124),cw+16,16)],
    /* the new half: once round all of it, and the lower block the other way about */
    [...go_(NORTHf,at_(221),at_(318),-16).slice(0,-1),...arc(318,53,176,270,360),...arc(318,124,176,0,90),...go_(SOUTHf,at_(318),at_(221),16).slice(1,-1),...arc(221,122,176,90,180),...arc(221,54,176,180,270).slice(0,-1)],
    [...go_(SOUTHf,at_(221),at_(318),-16).slice(0,-1),...arc(318,124,144,90,0),...go_(MAINf,ee-16,ww+16,16),...arc(221,122,144,180,90).slice(0,-1)]];})();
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
