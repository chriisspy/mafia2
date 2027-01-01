/* MAFIA 2 PARKVILLE: THE MAN WHO SAYS IT IS NOT A LAKE (29 Dec 2026).
   Chris: "let's have a crazy looking guy that is a mess that tells you about the lake and how its fake and theres a city under there, then a neighbour interrupts and asks if the guy is bothering you to stop him from talking
   and takes him away. i want somewhere on the map to have markings like SIMULATION, Who is CHRISPY?, The gold rocks come back when broken... HOW? ... a run down house with these markings on post it notes, whiteboard, and photos of
   the NPCs circled and the Chrispy skin circled saying CHRISPY??. i want this to look genuinely impressive. also have stuff pointing to the lake with a map of the town drawn and an arrow at the lake".
   (It took the place of the stone that blinked: he did not like that one.) How far you are (madAt) is on the server (pkMad in functions/park.js), one step at a time:
     0  he is down on the beach and he runs up to you      1  a neighbour led him away and he let a note fall: his house      2  you have seen his wall      3  you met him again, combed and shaved. It is a lovely lake
   The walls of his room are painted by mafia2-art/parkville/make_clue.py into clue.png. Nobody ever says that any of it is true. The words are mine */
const MAD={s:0,p:null,t:0,cam:null,shot:null,bang:0,hop:0,note:null,wait:0};
{try{if(!INGAME)MAD.s=+QS.get('mad')||0;}catch(e){}}
function madAt(){let n=0;if(INGAME){const w=INGAME.wallet();n=w.mad|0;if(n===12&&!w.madn)n=11;/* the first ending (31 Dec 2026) stopped at 12: whoever had that one gets the real one */}return Math.max(MAD.s,n);}
function madSet(s){if(madAt()>=s)return;MAD.s=s;/* one after the other: the server takes no step before the one before it */if(INGAME)MAD.q=(MAD.q||Promise.resolve()).then(()=>INGAME.buy('pkMad',{s})).catch(()=>{if(MAD.s===s)MAD.s=s-1;});}
const madFree=()=>!CUT&&!TALK&&!DRV&&!me.off&&!ROOM&&!HIN&&!TRIP&&!SIT&&!ROD&&!RISE&&!TUN_&&mode==='play';

/* ---------- how a scene is told ---------- the camera glides to something and back */
{const h=camHome;camHome=function(){const s=MAD.shot;if(s&&ROOM){const v=proj(s.x,s.y,s.z);return[v[0]-vw/2,v[1]-vh/2];}const c=MAD.cam;if(!c||ROOM&&!ROOM.old)return h();const a=h(),v=proj(c.x,16,c.z),b=[v[0]-vw/2,v[1]-vh*.45],k=c.k*c.k*(3-2*c.k);return[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k];};}
const shotAt=(x,z)=>{MAD.cam={x,z,k:0,on:1};cam.mode='follow';},shotBack=()=>{if(MAD.cam)MAD.cam.on=0;};
function camZoom(d){const was=cam.zt||SC,to=Math.max(zLo(),Math.min(zHi(),was+d));if(to===was)return 0;if(to<SC)zoomTo(to);cam.zt=to===SC?0:to;return to-was;}
const drone=v=>{hush_(55,52,2.6,.05*(v||1),'triangle');hush_(82.5,79,2.4,.026*(v||1),'sine',.1);};
/* a scene is a list: [seconds, what happens when it starts, what goes on all through it]. It waits for the last tap of whatever is said */
function scene_(L,end){let i=-1,t=0;const c=CUT={t:0,held:0,tell:1,n:L.length,step(dt){this.t+=dt;this.held=0;t-=dt;const q=L[i];if(q&&q[2])q[2](dt,1-Math.max(0,t)/q[0]);if(t>0||TALK||LK.wait||LK.up)return;/* (LK: a paper or a thing held up in front of you, parklake.js) */i++;if(i>=L.length){if(CUT===c)CUT=null;if(end)end();return;}t=L[i][0];if(L[i][1])L[i][1]();}};me.walk=false;me.fr=null;joy.on=0;joy.x=joy.y=0;nub.style.transform='';}
const jump=()=>{MAD.bang=1.1;MAD.hop=.3;buzz(30);};
/* what jumps up over your head. Small */
PR3.def('bang',5,11,2,(put,C)=>{const Y=C(0xffe08a,7),O=C(0xf0a93c,7),k=C(0x1a1430,7),I=['','.X.','.X.','','.X.','.X.','.X.','XXX','XXX','XXX',''];for(let y=0;y<11;y++)for(let x=0;x<5;x++){const on=(a,b)=>(I[b]||'')[a-1]==='X';if(on(x,y))put(x,y,1,y<6&&y!==5?O:Y),put(x,y,0,k);else if([-1,0,1].some(a=>[-1,0,1].some(b=>on(x+a,y+b))))put(x,y,0,k);}});

/* ---------- the two of them ---------- the same man twice: before, and after they had a word with him. act: in a scene, so the everyday things wait (folk.js) */
JOBS.mad=()=>{};FOLK_OUT.mad=[-1,2];FOLK_OUT.tidy=[.268,.80];HOMES.tidy=HOMES.omar;const madHold=p=>!!p.act;
LINES.mad=[["Clonk."]];LINES.tidy=[["Lovely day. Isn't it?"],["I used to worry about all sorts.","I've got a cardigan now."],["That lake? It's a lake.","I like how lake it is."],["Somebody keeps knocking on my floor at night.","I expect it's the pipes."]];
const MADP=addFolk('mad',0,0,'mad'),TIDY=addFolk('tidy',0,0,'mad');for(const p of[MADP,TIDY]){p.sp=44;p.off=true;}
const madOff=p=>{p.off=true;p.act=0;p.way=[];p.walk=0;};
/* a sheet that comes in later puts its person on show (actors.js, person): not these */
const madShow=(p,x,z)=>{p.x=x;p.z=z;p.y=groundAt(x,z,18);p.off=!p.spr;p.act=1;p.way=[];p.walk=0;p.out=p.hm=0;};
/* a spot just past the edge of the screen that can be walked to from here, the nearest side first */
function wings(x,z){const M_=walkMap();for(let r=70;r<340;r+=12)for(const s of[1,-1])for(const t of[0,.35,-.35,.7,-.7]){const a=(s>0?0:Math.PI)+t,u=Math.cos(a)*r,v=Math.sin(a)*r,X=x+yaw.c*u-yaw.s*v,Z=z+yaw.s*u+yaw.c*v,c=(X>>4)+GX*(Z>>4);if(!M_[c]||seen(X,Z,14))continue;const w=wayTo(x,z,X,Z);if(!w.length)continue;const e=w[w.length-1];if(Math.hypot(e[0]-X,e[1]-Z)>10||w.length>r/16*1.6+3)continue;return[X,Z,w];}return null;}
const madRun=(p,dt,sp)=>{if(p.way.length){const w=p.way;walkBody(p,dt,sp);if(p.wait>.5){p.wait=0;w.shift();}}else p.walk=0;};

/* ---------- 0: DOWN ON THE BEACH ---------- */
const MADAT=[72*16+8,146*16+4],WATER_=()=>({x:me.x,z:me.z+400});
function beachStep(dt){const P=MADP;if(!P.spr)return;if(!P.act)madShow(P,...MADAT);P.walk=0;const d=Math.hypot(me.x-P.x,me.z-P.z);
  if(madFree()&&d<130&&seen(P.x,P.z,-10)&&FUN.t>4){if(!MAD.on){MAD.on=1;MAD.wait=.7;P.way=[];MAD.pb=1.1;lookAt(P,me);snd('step_sand',{vol:.6});}if((MAD.wait-=dt)>0)return;if(d<25){MAD.on=0;meetScene();return;}
    if((P.re=(P.re||0)-dt)<0){P.re=.3;P.way=wayTo(P.x,P.z,me.x,me.z);}madRun(P,dt,132);return;}
  MAD.on=0;/* up and down at the edge of the water, stopping to look at it */
  if(P.way.length){madRun(P,dt,58);return;}if((P.idle-=dt)>0){lookAt(P,{x:P.x+(P.idle%1.2<.6?14:-14),z:P.z+60});return;}P.idle=1.6+Math.random()*2.4;P.side=!P.side;P.way=wayTo(P.x,P.z,MADAT[0]+(P.side?46:-46),MADAT[1]);}
function meetScene(){const P=MADP,D=FOLK.find(q=>q.name==='dad'),was={x:D.x,z:D.z,off:D.off,out:D.out,hm:D.hm,job:D.job},day=nightNow()?'Evening':'Morning';let zm=0,W_=null;P.way=[];
  scene_([[.75,()=>{zm=camZoom(1);/* he comes up beside you, not in front of you */if(Math.abs(P.x-me.x)<22){const free=k=>{for(const a of[12,24])if(at((me.x+k*a)>>4,1,(me.z+2)>>4))return 0;return 1;},k=P.x>=me.x?free(1)?1:-1:free(-1)?-1:1;P.way=[[me.x+k*24,me.z+2]];}lookAt(me,P);},dt=>{if(P.way.length)walkBody(P,dt,62);else{P.walk=0;lookAt(P,me);}lookAt(me,P);}],[.2,()=>{P.way=[];P.walk=0;lookAt(P,me);lookAt(me,P);}],[.1,()=>say(P,["{shock}You're new. You're *new*!","{soft}Good. They haven't got to you yet."])],[.1,()=>say(P,["That lake. Have you looked at it?","{soft}*Properly* looked?"])],
    [1.5,()=>{lookAt(P,WATER_());lookAt(me,WATER_());shotAt((P.x+me.x)/2,Math.max(P.z,me.z)+118);}],[.1,()=>say(P,["{soft}That's not a lake."])],[1,()=>{shotBack();}],[.3,()=>{lookAt(P,me);lookAt(me,P);}],
    [.1,()=>say(P,["There's a *town* down there.","Streets. Lamp posts.","{sad}My mum's letterbox."])],[.1,()=>say(me,["{soft}In the lake?"])],[.1,()=>say(P,["*Under* it.","Has it rained since you got here? Think.","{angry}So who's *filling it up*?"])],
    [.1,()=>say(P,["I threw a brick in.","{soft}You know what a brick does in a lake? Plop.","Mine went..."])],
    [.1,()=>{W_=wings(P.x,P.z)||[P.x+30,P.z,[]];const back=[...W_[2]].reverse();D.pour=0;madShow(D,W_[0],W_[1]);const e=[P.x+(me.x>P.x?-20:20),P.z-2];D.way=[...back.filter(q=>Math.hypot(q[0]-P.x,q[1]-P.z)>22),e];lookAt(D,P);}],
    [.1,()=>say(D,["{happy}"+day+"!"])],[.35,()=>{P.hx=me.x>P.x?-1:1;P.hz=0;lkMark(P,'bang',1);lookAt(me,D);jump();}],
    [2.6,null,(dt)=>{if(D.way.length)madRun(D,dt,78);else lookAt(D,me);}],[.1,()=>{D.way=[];lookAt(D,me);say(D,["{happy}Is he bothering you?"]);}],[.9,()=>{P.hx=0;P.hz=1;P.pose='sad';}],[.1,()=>say(me,["{soft}He was telling me about the lake."])],[.7,()=>lkMark(D,'dots',1.2)],[.1,()=>say(D,["{happy}He does that.","Lovely lake, isn't it?"])],
    [.4,()=>lookAt(D,P)],[.1,()=>say(D,["{soft}Come on, mate. Let's get you home."])],[.5,()=>{P.pose=null;lookAt(P,me);}],[.1,()=>say(P,["{shock}Clonk. It went *CLONK*!"])],[.1,()=>say(D,["{soft}Course it did."])],
    [1.05,()=>{const w=W_[2];P.pose='sad';P.way=w.slice();D.way=w.slice();},dt=>{madRun(P,dt,50);madRun(D,dt,50);}],
    /* he looks round once, and something falls out of his pocket */
    [.75,()=>{P.way=[];P.walk=0;P.pose=null;lookAt(P,me);MAD.note={x:P.x,z:P.z,t:0};snd('pick',{vol:.35});},dt=>{D.walk=0;lookAt(D,P);}],[.1,()=>say(P,["{sad}Nobody ever goes and *looks*."])],
    [3.1,()=>{P.pose='sad';P.way=wayTo(P.x,P.z,W_[0],W_[1]);D.way=wayTo(D.x,D.z,W_[0],W_[1]);},dt=>{madRun(P,dt,66);madRun(D,dt,62);}],
    [.1,()=>{P.pose=null;madOff(P);D.act=0;Object.assign(D,{off:was.off,out:was.out,hm:was.hm,way:[],idle:3});if(was.off||was.out||!seen(was.x,was.z,20)){D.x=was.x;D.z=was.z;D.y=groundAt(was.x,was.z,18);}camZoom(-zm);say(me,["{soft}He dropped something."]);}],
    [1.1,()=>{const n=MAD.note;me.walk=true;lookAt(me,n);n.fx=me.x;n.fz=me.z;},(dt,k)=>{const n=MAD.note,q=Math.min(1,k*1.25);n.up=q;if(q>=1)me.walk=false;}],
    [.1,()=>{MAD.note=null;snd('pick');say(null,["\"Last house on the trail, past the pumpkins.\"","\"Door's open. DON'T KNOCK.\""]);}]],
    ()=>madSet(1)/* (31 Dec 2026, Chris, after playing it: "I'm confused on how players understand what to do next ... We might have to bring back the quest hints": from here on it is on the Quest button, next.js) */);}
/* the note: a yellow square, one corner up */
PR3.def('madnote',10,3,10,(put,C)=>{const Y=[C(0xffe066),C(0xf2c94c),C(0xfff0a0)],k=C(0x4a3a50);for(let z=0;z<9;z++)for(let x=0;x<9;x++)put(x,x>6&&z>5?1:0,z,z===0?Y[2]:(z===3||z===5||z===7)&&x>1&&x<7&&(x*z)%5!==1?k:x>6&&z>5?Y[1]:Y[0]);});

/* ---------- HIS HOUSE ---------- nobody has painted it for sixty years. The hole in the roof is new */
const MADH=[182,131],MADDOOR=[182,133];
pkBig('madhouse',128,96,112,put=>{const X0=8,X1=119,Z0=4,Z1=95,ZR=46,sag=x=>5.5*Math.sin(clamp((x-4)/120,0,1)*Math.PI)+(x>84?(x-84)*.05:0),ry=(x,z)=>43+(56-Math.abs(z-ZR))*.7-sag(x),SG=[DBR[0],DBR[1],DBR[2]],WD=[DRF[0],DRF[1],DRF[3]];
  /* boards, with what is left of the paint; here and there one is missing */
  const board=(u,y,s)=>{const r=y/6|0,q=y%6,b=(u+r*23)/27|0;if(hs(b,r,s)<.075)return q===5?TIMD:(u+r)%9<2?TIMD:TAR[2];if(q===0)return DRF[2];if((u+r*23)%27===0)return DRF[2];const n=soft3(u,y*1.7,s*9,13,3)*.7+soft3(u,y,s*9,4,5)*.3;if(n>.53-(y<9?-.2:0))return q===5?SAGE[3]:n<.555?SAGE[2]:hs(u>>1,y>>1,s)<.12?SAGE[1]:SAGE[0];return q===5?WD[2]:hs(u>>2,r,s+4)<.4?WD[1]:WD[0];};
  for(let x=X0;x<=X1;x++){const lean=x;for(const z of[Z1,Z1-1,Z0,Z0+1])for(let y=0;y<ry(x,z)-1;y++)if(!(z>90&&x>=64&&x<80&&y<32))put(x,y,z,board(lean,y,z>50?1:2));}
  for(let z=Z0;z<=Z1;z++)for(const x of[X0,X0+1,X1,X1-1]){const t=ry(x,z)-1;for(let y=0;y<t;y++)put(x,y,z,z===Z0||z===Z1?(y%6?DRF[3]:DRF[2]):board(z,y,x<50?3:4));}
  for(let y=0;y<40;y++)for(const x of[X0-1,X0,X1,X1+1])for(const z of[Z1,Z1+1])put(x,y,z,(y+x)%11?DRF[3]:DRF[2]);
  /* the loft floor, black from above */
  for(let z=Z0+2;z<Z1-1;z++)for(let x=X0+2;x<X1-1;x++)put(x,36,z,x%8===0?TIMD:TAR[2]);
  /* the roof: rows of shingle, some gone; a hole you could drop a piano through; a tarp somebody tied down once */
  const hole=(x,z)=>{const a=(x-93)/17,b=(z-73)/13;return Math.hypot(a,b)+(hs(x>>2,z>>2,71)-.5)*.42+(hs(x,z>>1,72)-.5)*.12<1;};
  for(let z=0;z<=101;z++)for(let x=2;x<=125;x++){const e=56-Math.abs(z-ZR),r=e/5|0,q=e%5,y=ry(x,z),k=(x+r*5)>>3,w=hs(k,r,73);if(e<0)continue;if(hole(x,z)){if((x-4)%11<2)put(x,y-3,z,TIMD);continue;}
      const edge=hole(x-1,z)||hole(x+1,z)||hole(x,z-1)||hole(x,z+1);if(e<3&&hs(x>>2,z>50?1:2,74)<.22)continue;const bald=w<.085;put(x,y-2,z,TIMD);put(x,y-1,z,bald||edge?TIM:SG[1]);if(bald)continue;let c=edge?TIM2:q===0?DBR[3]:(x+r*5)%8===0?DBR[3]:w>.8?SG[2]:w<.3?SG[1]:SG[0];const m=soft3(x,0,z,11,8)*.6+soft3(x,0,z,3,9)*.4;if(!edge&&m>.63&&e>6)c=q===0?MOSS[1]:MOSS[hs(x,z,75)*3|0];put(x,y,z,c);}
  for(let x=2;x<=125;x++){const y=ry(x,ZR);if(hs(x>>3,1,76)<.1)continue;for(const a of[-2,-1,0,1,2])put(x,y+(Math.abs(a)<2?1:0),ZR+a,x%8===0?DBR[3]:SG[2]);}
  for(let z=58;z<=88;z++)for(let x=18;x<=46;x++){const y=ry(x,z)+1,w=(x-18+Math.sin(z*.4)*1.4),f=Math.sin(x*.55+z*.12);if(w<0||x>46-Math.sin(z*.3)*1.6)continue;put(x,y,z,z===58||z===88||x>44?BBD:f>.55?BBL:f<-.75?BBD:BB);if((x===20||x===44)&&(z===60||z===86))put(x,y+1,z,IRON2);}
  /* the chimney has had enough */
  for(let y=48;y<95;y++){const o=(y-48)*.09;for(let z=24;z<37;z++)for(let x=99;x<113;x++){const e=Math.min(x-99,112-x),f=Math.min(z-24,36-z);if(e>2&&f>2&&y>88)continue;if(y>90&&hs(x>>2,z>>2,77)<.45)continue;const r=y>>2,j=y%4===0||((x+z+(r&1)*4)%8===0);put(x+o,y,z,j?RBR[3]:hs((x+(r&1)*4)>>3,r,z>>3)<.3?RBR[1]:RBR[0]);}}
  /* windows behind planks. In the right one somebody left the lamp on */
  const Z=Z1+1,win=(a,lit)=>{for(let x=a;x<a+25;x++)for(let y=11;y<34;y++){const f=x<a+2||x>a+22||y<13||y>31,m=x===a+12||y===22;put(x,y,Z,f?WBD:m?WBD:lit?(y>26&&(x-a)%6<4?TH[1]:CUR):hs(x>>2,y>>2,78)<.3?TAR[2]:(x+y)%9<2?SL[1]:SL[2]);if(f&&(x===a||y===33))put(x,y,Z,WB2);}
    for(let x=a-2;x<a+28;x++)put(x,10,Z+1,DRF[1]),put(x,9,Z,DRF[2]);
    for(const[y0,s]of[[15,.1],[23,-.13],[29,.05]])for(let x=a-4;x<a+29;x++)for(let q=0;q<5;q++)put(x,y0+q+(x-a)*s,Z+1,q===0?TIMD:q===4?TIM2:(x*3+q*7)%19===0?TIMD:TIM);for(const[y0,s]of[[15,.1],[23,-.13],[29,.05]])for(const x of[a-2,a+26])put(x,y0+2+(x-a)*s,Z+2,IRON);};win(18,0);win(90,1);
  /* the doorway, and a bit of roof over it that hangs on by one post */
  for(let y=0;y<35;y++)for(const x of[61,62,63,80,81,82])put(x,y,Z,x===61||x===82?TIMD:TIM);for(let x=61;x<=82;x++)for(let y=32;y<36;y++)put(x,y,Z,y===32?TIMD:TIM2);for(let y=0;y<32;y++)for(let x=62;x<82;x++)put(x,y,76,IRON2);for(let y=0;y<33;y++)for(let z=76;z<Z1;z++)for(const x of[62,81])put(x,y,z,TIMD);
  for(let z=Z;z<Z+11;z++)for(let x=55;x<89;x++){const p=(x-55)/4|0;if(hs(p,3,79)<.16||z>Z+7+hs(p,1,79)*4)continue;const y=41-(z-Z)*.45-(x>74?(x-74)*.28:0);put(x,y,z,(x-55)%4===0?TIMD:hs(p,2,79)>.5?TIM2:TIM);put(x,y-1,z,TIMD);}for(let y=0;y<38;y++)for(const a of[0,1,2])for(const b of[0,1])put(57+a,y,Z+8+b,a?TIM:TIMD);for(let y=0;y<11;y++)for(const a of[0,1,2])put(86+a+y*.3,y,Z+8,y>9?TIM2:TIM);
  /* what he stuck on it: paper squares all round the door, and an arrow in red paint. The lake is that way */
  const note=(x,y,c,d)=>{for(let a=0;a<6;a++)for(let b=0;b<6;b++)put(x+a,y+b,Z,(b===2||b===4)&&a>0&&a<5&&hs(x+a,y+b,80)>.25?IRON2:b===0&&a>3?d:c);};
  for(const[x,y,k]of[[50,27,0],[51,18,1],[45,33,0],[84,29,0],[84,20,2],[50,9,2]])note(x,y,[TH[3],PNK[0],SAGE[3]][k],[TH[1],PNK[2],SAGE[2]][k]);
  /* an aerial with foil on it, so nobody can listen */
  for(let y=0;y<17;y++)put(40,ry(40,ZR)+y,ZR,IRON);for(let a=-7;a<=7;a++){put(40+a,ry(40,ZR)+15,ZR,IRON);if(Math.abs(a)<5)put(40+a,ry(40,ZR)+11,ZR,IRON);}for(let a=-2;a<3;a++)for(let b=-2;b<3;b++)for(let c=-1;c<2;c++)if(hs(a,b,c+81)>.3)put(33+a,ry(40,ZR)+15+b,ZR+c,(a+b)%2?WB2:CON[2]);
  /* weeds up the walls */
  for(let x=X0-3;x<X1+4;x++)if(x<60||x>83){const h=hs(x>>1,5,82)*hs(x>>3,6,82)*15;for(let y=0;y<h;y++)put(x,y,Z+(x%2)+(x<9||x>118?0:1),MOSS[y>h-2?2:(x+y)%3?0:1]);}},'wood');
/* boards on a post, and one word */
pkBig('madsign',48,48,16,put=>{const A=['XXX','X..','XX.','X..','X..'],L=[A,['.X.','X.X','XXX','X.X','X.X'],['X.X','XX.','X..','XX.','X.X'],['XXX','X..','XX.','X..','XXX']];for(let y=0;y<30;y++)for(const x of[23,24,25])for(const z of[6,7,8])put(x,y,z,x===23?TIMD:TIM);
  for(let r=0;r<3;r++)for(let x=3;x<45;x++)for(let q=0;q<8;q++){const y=20+r*8+q+(x-24)*[.05,-.04,.03][r],n=r===1?0:2;if(x<3+n+hs(r,1,83)*3||x>44-n)continue;for(const z of[9,10])put(x,y,z,q===0?TIMD:q===7?DRF[3]:(x*5+q*3+r)%23===0?DRF[2]:hs(x>>3,r,84)<.5?DRF[1]:DRF[0]);}
  L.forEach((g,i)=>g.forEach((row,j)=>[...row].forEach((c,k)=>{if(c==='X')for(let a=0;a<2;a++)for(let b=0;b<2;b++)put(9+i*8+k*2+a,42-j*2-b,11,RED);})));for(let x=8;x<40;x++)for(let y=24;y<27;y++)put(x,y,11,RED);for(let k=0;k<8;k++)for(const s of[-1,1])for(const w of[0,1,2])put(7+k+w,25+s*k,11,RED);});
function madHouse(K,o){const{S,put,V}=K,{trail,many,is_}=o,[hx,hz]=MADH;pkPut('madhouse',hx,1,hz);V('Door',MADDOOR[0],1,MADDOOR[1]);for(let z=hz-3;z<=hz+3;z++)for(let x=hx-4;x<=hx+3;x++)if(is_(x,z,o.GI))V('Floor boards',x,0,z);
  trail([[173,137],[177,138],[181,137],[182,135]]);pkPut('madsign',175,1,136);
  many([['Tall grass',177,135],['Tall grass',179,135],['Tall grass',186,134],['Tall grass',187,131],['Tall grass',177,129],['Tall grass',177,132],['Tall grass',180,139],['Tall grass',185,137],['Barrel',179,134],['Tyre',185,135],['Telly',186,136,0],['Bin',184,135],['Crate',177,131],['Stump',178,139],['Boulder',188,136],['Tall grass',184,138],['Reeds',187,138]]);}

/* ---------- INSIDE ---------- one room. Its walls stand higher than anybody else's: he needed the space (inside.js, ROOM.h) */
const MADRECT=[MADH[0]-4,MADH[0]+3,MADH[1]-3,MADH[1]+2];
const RM_=[HMX0-2,HMX0+HMW+1,HMZ0-1,HMZ0+HMD],RMH=6;/* its walls: two squares wider than anybody's room and six blocks high (29 Dec, Chris: "the walls are too small right now and everything seems cluttered") */
function madRoom(d,dx,dz){const r=hmRoom(d,dx,dz,0,'sub');r.h=RMH;const back=r.back;
  r.swap=function(){landAll();const s=hmStash();HIN={own:true,id:'mad',mad:1,look:HMLOOK.sub,R:[new Set([HMMID]),new Set()],s};undo.length=redo.length=0;const[x0,x1,z0,z1]=RM_,p=new Set();
    for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++){const e=x===x0||x===x1||z===z0||z===z1;hmSet(e?'Plank':'Driftwood',x,0,z);if(e)for(let y=1;y<=RMH;y++)hmSet('Dark boards',x,y,z);else p.add(cc(x,z));hmSet('Plank',x,RMH+1,z);}
    for(let y=1;y<3;y++)W[ci(HMX0+HMDOOR,y,HMZ0+HMD)]=0;hmPut('Door',HMDOOR,1,HMD);hmSettle();HIN.own=false;this.plan=p;this.was=new Set(p);document.body.classList.add('nobuild');
    const e={x:HMX0+HMDOOR,y:1,z:HMZ0+HMD};me.x=e.x*16+8;me.z=e.z*16+5;me.y=16;if(TRIP){TRIP.dx=0;TRIP.dz=-1;TRIP.st=1;TRIP.next=e;}};
  r.back=function(){MAD.shot=null;back.call(this);};return r;}
/* the paintings: colour on the left, how far each dot stands out of the wall on the right */
const CLUE=(()=>{const im=new Image(),S={cluewall:[0,224,96],clueleft:[96,160,96],clueboard:[192,84,46]};im.onload=()=>{const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0);const D=x.getImageData(0,0,c.width,c.height).data,W_=c.width;
    for(const n in S){const[y0,w,h]=S[n],bd=n==='clueboard';PR3.def(n,w,bd?h+18:h,bd?20:12,(put,C)=>{const o=bd?18:0,zb=bd?8:0;for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=((y0+y)*W_+x)<<2;if(!D[i+3])continue;const c=C(D[i]<<16|D[i+1]<<8|D[i+2]),z=2+Math.round(D[i+224*4]/10);for(let q=0;q<=z;q++)put(x,o+h-1-y,zb+q,c);}
        if(bd){const m=[C(0x8d93a8),C(0x6a6f86)];for(const u of[8,74])for(let y=0;y<o+6;y++)for(const a of[0,1,2]){put(u+a,y,zb,m[a>>1]);if(y<3)for(let z=0;z<20;z++)put(u+a,y,z,m[y<2?1:0]);}}});}CLUE.ok=1;};im.src='island/clue.png?v='+VER_;return{ok:0};})();
/* on the floor: an old rug, a few sheets that came off the wall, a mattress; a telescope at the window and one work lamp that shines at it all */
PR3.def('madfloor',192,2,120,(put,C)=>{const G=[C(0x7c3440),C(0x68293a),C(0x93484a)],O=[C(0xb08a54),C(0x94703f)],N_=[C(0x3f4468),C(0x333754)],P_=[C(0xf4ecd6),C(0xe2d6b8),C(0xffe066)],k=C(0x7a6a78),r=C(0xd0242e);
  for(let z=30;z<92;z++)for(let x=46;x<150;x++){const u=(x-98)/52,v=(z-61)/31,d=Math.max(Math.abs(u)*52-52,Math.abs(v)*31-31),e=-d;if(e<=1&&(z&1))continue;if(hs(x>>2,z>>2,93)<.02&&e>4)continue;const w=Math.abs(Math.abs(x-98)/30+Math.abs(z-61)/17-1)<.13,n=hs(x>>1,z>>1,94);put(x,0,z,e<4?O[e<2?1:0]:e<9?N_[(x+z)%7<2?1:0]:e<11?O[1]:w?O[n<.3?1:0]:n<.18?G[1]:n>.86?G[2]:G[0]);}
  [[20,16,.3,0],[41,22,-.5,1],[31,40,.9,0],[62,14,.1,2],[150,20,-.4,0],[128,12,.6,1],[166,44,.2,0],[52,84,-.2,1],[140,96,.5,0],[84,100,-.6,2]].forEach(([X,Z,a,K],i)=>{const w=11,h=13,c=Math.cos(a),s=Math.sin(a);for(let v=0;v<h;v+=.5)for(let u=0;u<w;u+=.5){const x=X+u*c-v*s,z=Z+u*s+v*c;put(x,1,z,v>1.5&&v<h-2&&(v|0)%2===0&&u>1&&u<w-2&&hs(u|0,v|0,i)>.3?(i%4===0?r:k):P_[K]);}});});
PR3.def('madheap',22,20,20,(put,C)=>{const P_=[C(0xf4ecd6),C(0xe2d6b8),C(0xcfc0a0),C(0xffe066)],B=[C(0x8d6a4a),C(0x3f74c4),C(0xb4483a)];for(let y=0;y<18;y++){const a=(hs(y>>1,1,91)-.5)*3.4,b=(hs(y>>1,2,91)-.5)*3,c=y%6===5?B[(y/6|0)%3]:P_[y%4===3?2:y&1];for(let z=2;z<17;z++)for(let x=3;x<19;x++)put(x+a,y,z+b,c);}for(let x=6;x<12;x++)for(let z=5;z<11;z++)put(x,18,z,P_[3]);});
PR3.def('madbed',30,12,56,(put,C,K)=>{const M_=[C(0xcfc4ae),C(0xb3a68e),C(0x9a8c78)],G=[C(0x6a7a4a),C(0x57663c),C(0x7f9058)],W_=[C(0xefe9dc),C(0xd2cabb)];for(let y=0;y<6;y++)for(let z=1;z<55;z++)for(let x=1;x<29;x++){if((x<3||x>26)&&(z<3||z>52)&&y>3)continue;put(x,y,z,y===5?(x+z)%8===0||hs(x>>2,z>>2,92)<.12?M_[1]:M_[0]:y===2?M_[2]:M_[1]);}K.ball(14.5,7,9,10,3,5.5,(a,b)=>b<-.2?W_[1]:W_[0]);
  for(let z=22;z<54;z++)for(let x=0;x<30;x++){const h=6.5+Math.sin(x*.5+z*.23)*1.2+Math.sin(z*.41-x*.2)*1.3+(z<26?2:0);if(x+z*.35>39)continue;for(let y=x<1||x>28?0:5;y<h;y++)put(x,y,z,y>h-1.1?(Math.sin(x*.5+z*.23)>.4?G[2]:G[0]):G[1]);}});
PR3.def('madscope',34,40,26,(put,C,K)=>{const B=[C(0xd9a441),C(0x9a6a2c),C(0xf6d98a)],I=[C(0x3a3550),C(0x5a5474)],W_=[C(0x7a4e32),C(0x5c3a28)],G=C(0x9adcf4,7);for(const[a,b]of[[20,3],[26,21],[10,16]])K.line([18,24,12.5],[a,0,b],1.1,(t,x)=>W_[x&1]);K.ball(18,25,12.5,2.6,2.6,2.6,()=>I[1]);
  K.line([4,33,12.5],[26,25,12.5],[4.2,2.8],(t,x,y,z)=>t<.08||t>.46&&t<.52||t>.95?B[y>29-(t*8)?2:0]:y>32-t*8.4?I[1]:I[0]);K.line([26,25,12.5],[31,23,12.5],1.7,()=>B[1]);K.ball(1.5,34,12.5,1.5,3.2,3.2,()=>G);});
PR3.def('madwork',22,17,16,(put,C,K)=>{const Y=[C(0xf0b63c),C(0xc98a26),C(0xffd878)],k=[C(0x2c2a40),C(0x4a4864)],L_=C(0xfff2b8,7);for(const x of[2,19])for(let z=2;z<14;z++)put(x,0,z,k[0]),put(x,1,z,k[1]);for(const x of[2,19])for(let y=1;y<9;y++)put(x,y,8,k[1]);
  for(let y=4;y<16;y++)for(let x=3;x<19;x++)for(let z=5;z<12;z++){const e=x===3||x===18||y===4||y===15;if(z===5&&!e)put(x,y,z,L_);else if(z>5||e)put(x,y,z,z===11&&!e?(y%3===0?Y[1]:Y[0]):y===15?Y[2]:Y[e?0:1]);}for(let x=8;x<14;x++)put(x,16,8,k[0]);});
/* what stands in there, and what you walk round: x0 x1 z0 z1 */
const MRX=(RM_[0]+1)*16,MRZ=(RM_[2]+1)*16,MADSOLID=[[142,220,92,108],[0,31,92,150],[17,44,56,82],[204,224,136,156],[102,124,24,38]];
function madRoomDraw(B,L){if(!CLUE.ok)return;const h=MAD.shot,bf=MAD.bf=clamp((MAD.bf||0)+(h&&!h.bd?.07:-.07),0,1);/* the board stands aside while you look at the wall behind it */
  B.push({m:'cluewall',x:MRX+112,y:16,z:MRZ+6,a:0,ns:1,un:2},{m:'clueleft',x:MRX+6,y:16,z:MRZ+80,a:Math.PI/2,ns:1,un:2},{m:'madfloor',x:MRX+112,y:16,z:MRZ+84,a:0,ns:1,un:1},{m:'madbed',x:MRX+16,y:16,z:MRZ+122,a:0},{m:'madscope',x:MRX+30,y:16,z:MRZ+72,a:0},{m:'madheap',key:1,x:MRX+212,y:16,z:MRZ+146,a:-.2},{m:'madwork',x:MRX+113,y:16,z:MRZ+32,a:0});
  if(bf<.98)B.push({m:'clueboard',x:MRX+181,y:16,z:MRZ+100,a:-.14,fade:bf});
  const f=1+Math.sin(FUN.t*7.3)*.02+Math.sin(FUN.t*17)*.015;L.push([MRX+66,64,MRZ+38,130*f,0],[MRX+160,64,MRZ+38,130*f,0],[MRX+34,56,MRZ+80,86*f,0],[MRX+178,52,MRZ+122,74,0]);}
{const tm=tryMove;tryMove=(nx,nz)=>{if(inMad()){const a=nx-MRX,b=nz-MRZ,oa=me.x-MRX,ob=me.z-MRZ,in_=(q,x,z)=>x>q[0]-4&&x<q[1]+4&&z>q[2]-2&&z<q[3]+3;for(const q of MADSOLID)if(in_(q,a,b)&&!in_(q,oa,ob))return false;}return tm(nx,nz);};}
/* LOOK CLOSER: the camera goes right up to the wall and along it. where, turned how far, how low, how near (steps of zoom), seconds */
const MADLOOK=[[112,54,0,0,.40,0,2.4],[42,44,0,0,.40,2,1.9,()=>["Mabel. Gus. Otis.","That's half the town."]],[36,20,0,0,.40,2,1.7,()=>["...","They do come back."]],[120,42,0,0,.40,1,2.2,()=>["He's drawn streets.","Under the water."]],[176,38,0,0,.40,1,2.2,()=>madIsHim()?["...","That's me."]:["Who's Chrispy?"]],[6,50,80,-1.22,.42,0,3],[181,42,100,-.14,.42,1,2.2,()=>["Right.","I'm going to walk out of here very normally."]]];
const madIsHim=()=>{try{return INGAME?INGAME.skin()==='golf':false;}catch(e){return false;}};
function lookWall(){const y0=yaw.t,t0=tilt.t,first=madAt()<2,L=[];let z0=cam.zt||SC,s=null;const go=q=>{s=MAD.shot;const to=[MRX+q[0],16+q[1],MRZ+q[2]],fr=s?[s.x,s.y,s.z]:[me.x,me.y+16,me.z];MAD.shot={x:fr[0],y:fr[1],z:fr[2],fr,to,bd:q===MADLOOK[MADLOOK.length-1]};yaw.t=q[3];tilt.t=q[4];const z=clamp(z0+q[5],2,zHi()+2);if(z<SC)zoomTo(z);cam.zt=z===SC?0:z;cam.mode='follow';},mv=(dt,k)=>{const h=MAD.shot;if(!h)return;const e=Math.min(1,k*1.5),f=e*e*(3-2*e);h.x=h.fr[0]+(h.to[0]-h.fr[0])*f;h.y=h.fr[1]+(h.to[1]-h.fr[1])*f;h.z=h.fr[2]+(h.to[2]-h.fr[2])*f;};
  const out=()=>{MAD.shot=null;yaw.t=y0;tilt.t=t0;if(z0<SC)zoomTo(z0);cam.zt=z0===SC?0:z0;};
  MADLOOK.forEach(q=>{L.push([q[6],()=>{go(q);if(first)hush_(110,104,2.2,.022,'triangle');},mv]);if(first&&q[7])L.push([.1,()=>say(me,q[7]())]);});L.push([.6,out]);me.hx=0;me.hz=-1;scene_(L,()=>{if(first)madSet(2);});/* seen it before: walk off whenever you like */if(!first)CUT.free=out;}
/* (31 Dec 2026) .room: actors.js leaves out every button that does not say it is for indoors. Without it this one never showed, and his house did nothing */
const roomAct=f=>{f.room=1;ACTS.unshift(f);},inMad=()=>!!(HIN&&HIN.mad===1&&ROOM);
roomAct(()=>inMad()&&!CUT&&madAt()<3&&(me.z<MRZ+60||me.x<MRX+58&&me.z<MRZ+92)?{ic:'eye',go:lookWall}:null);
/* and the telescope */
roomAct(()=>inMad()&&!CUT&&madAt()<3&&Math.hypot(me.x-MRX-46,me.z-MRZ-76)<22?{ic:'eye',go(){me.hx=-1;me.hz=0;sayMe(["It's pointed at the lake.","...","The ducks go round. Same five ducks. Same way round."]);}}:null);

/* ---------- 2: OUTSIDE HIS DOOR ---------- they are standing there when you come out */
const YARD=()=>[[MADH[0]*16-16,137*16+6],[MADH[0]*16+29,137*16+6]];
function yardStep(){const D=FOLK.find(q=>q.name==='dad');if(!TIDY.spr||!D||!D.spr)return;const[x,z]=[MADDOOR[0]*16+8,MADDOOR[1]*16+20];if(!MAD.yd){if(Math.hypot(me.x-x,me.z-z)>120)return;MAD.yd={x:D.x,z:D.z,off:D.off,out:D.out,hm:D.hm};const[a,b]=YARD();D.pour=0;madShow(D,...a);madShow(TIDY,...b);for(const p of[D,TIDY])lookAt(p,{x,z});}
  if(madFree()&&Math.hypot(me.x-x,me.z-z)<60)yardScene();}
function yardScene(){const D=FOLK.find(q=>q.name==='dad'),P=TIDY,was=MAD.yd;let zm=0,W_=null;for(const p of[D,P])lookAt(p,me);lookAt(me,D);
  let mz=me.z;scene_([[.45,()=>{jump();}],[1,()=>{shotAt(MADDOOR[0]*16+8,137*16-16);zm=camZoom(1);me.hx=0;me.hz=1;me.walk=true;mz=me.z;},(dt,k)=>{const q=Math.min(1,k*1.1);me.z=mz+(137*16+2-mz)*q;me.x+=(MADDOOR[0]*16+8-me.x)*Math.min(1,dt*8);me.y=groundAt(me.x,me.z,18);if(q>=1)me.walk=false;for(const p of[D,P])lookAt(p,me);}],[.2,()=>{me.walk=false;lookAt(me,D);for(const p of[D,P])lookAt(p,me);}],[.1,()=>say(D,["{happy}There you are!","{soft}We were just passing."])],[.5,()=>lookAt(me,P)],[.1,()=>say(P,["{happy}"+(nightNow()?"Evening":"Morning")+"! Lovely day for it."])],[1.2,()=>lkMark(me,'dots',1.1)],[.1,()=>say(me,["{shock}It's *you*. From the beach.","{soft}You told me about the lake."])],[.5,null],[.1,()=>say(P,["{soft}What about it?","It's a lake."])],
    [.4,()=>lookAt(me,D)],[.1,()=>say(D,["{soft}He had a bit of a lie down.","{happy}Better now. *Aren't* you?"])],[.4,()=>lookAt(P,D)],[1,()=>{P.hx=0;P.hz=1;P.pose='sad';}],[.1,()=>say(P,["{sad}Never better."])],[.6,()=>{P.pose=null;lookAt(P,me);}],[.1,()=>say(D,["Nothing in there but old wallpaper.","{happy}We'll be painting over it."])],
    [1.3,()=>{W_=wings(D.x,D.z);D.way=W_?W_[2].slice():[];},dt=>{madRun(D,dt,56);}],[.9,()=>{P.way=[];lookAt(P,D);lkHush(1);},dt=>madRun(D,dt,56)],[.8,()=>{P.way=wayTo(P.x,P.z,me.x+(P.x>me.x?15:-15),me.z+5);},dt=>{madRun(P,dt,60);madRun(D,dt,56);}],[.6,()=>{P.way=[];P.walk=0;lookAt(P,me);lookAt(me,P);drone(.8);}],
    [.1,()=>say(P,["{soft}...","{soft}*Clonk*.","They only paint the walls.","They never look *under* anything."])],[2.2,()=>{lkHush(0);shotBack();P.way=W_?wayTo(P.x,P.z,W_[0],W_[1]):[];},dt=>{madRun(P,dt,70);madRun(D,dt,60);}],[.1,()=>{camZoom(-zm);say(me,["{sad}He's still *in* there."]);}]],
    ()=>{D.act=0;Object.assign(D,{off:was.off,out:was.out,hm:was.hm,way:[],idle:3});if(was.off||was.out||!seen(was.x,was.z,20)){D.x=was.x;D.z=was.z;D.y=groundAt(was.x,was.z,18);}MAD.yd=null;madSet(3);P.act=0;P.job='stroll';P.idle=1;});}

/* a telescope in his garden as well: from here you can see the whole of it */
const YSC=[176*16+8,141*16+4];ACTS.unshift(()=>!ROOM&&!HIN&&near2(YSC[0],YSC[1]+6,24)?{ic:'eye',go(){me.hx=-1;me.hz=0;scene_([[1.5,()=>shotAt(152*16,146*16)],[.9,null],[.1,()=>say(me,["It's very flat.","...","{angry}Even for a *lake*."])],[.7,()=>shotBack()]]);}}:null);

/* ---------- every picture (parkfun.js) ---------- */
window.madStep=(dt,B,L)=>{const s=madAt(),c=MAD.cam;if(c){c.k=clamp(c.k+(c.on?dt*1.5:-dt*1.9),0,1);if(!c.on&&c.k<=0)MAD.cam=null;if(!CUT)c.on=0;}
  if(MAD.bang>0){MAD.bang-=dt;const k=1.1-MAD.bang,fc=-Math.atan2(tilt.a,tilt.b);if(MAD.bang>.25)B.push({m:'bang',x:me.x,y:me.y+31+Math.max(0,Math.sin(Math.min(1,k/.2)*Math.PI*.8))*5,z:me.z,a:Math.atan2(-yaw.s,yaw.c),pit:fc,ns:1});}
  if(MAD.hop>0){MAD.hop-=dt;me.y=groundAt(me.x,me.z,18)+Math.max(0,Math.sin(MAD.hop/.3*Math.PI))*5;if(MAD.hop<=0)me.y=groundAt(me.x,me.z,18);}
  if(HIN){if(HIN.mad&&ROOM){if(CUT&&CUT.step)CUT.step(dt);if(!HIN||HIN.mad!==1)return;/* (homes.js: nothing of the street goes on in here) */madRoomDraw(B,L);if(CUT&&CUT.free&&joy.on&&Math.hypot(joy.x,joy.y)>.3){const f=CUT.free;CUT=null;f();}}return;}if(ROOM)return;
  if(CUT){}else if(s===0)beachStep(dt);else{if(MADP.act)madOff(MADP);if(s===2)yardStep();else if(s>=3&&TIDY.job!=='stroll'&&TIDY.spr&&!TIDY.act&&s<11){TIDY.job='stroll';TIDY.act=0;TIDY.x=104*16;TIDY.z=100*16;TIDY.off=!isUp(TIDY);TIDY.out=TIDY.off?1:0;TIDY.way=[];}}
  if(!CUT&&s<3&&!TIDY.act)TIDY.off=true;if(!CUT&&s>0&&!MADP.act)MADP.off=true;
  const n=MAD.note;if(n){n.t+=dt;const q=Math.min(1,n.t/.6),u=n.up||0,e=u*u*(3-2*u);let x=n.x,z=n.z+7;if(n.up!=null){me.x=n.fx+(n.x-n.fx)*Math.min(1,e*.82);me.z=n.fz+(n.z+7-n.fz)*Math.min(1,e*.82);if(u>=1){MAD.nu=Math.min(1,(MAD.nu||0)+dt*4);}}B.push({m:'madnote',x,y:groundAt(x,z,18)+(1-q)*14+(u>=1?(MAD.nu||0)*20:0),z,a:.4+(1-q)*4,pit:(1-q)*.6});}
  if(seen(...YSC,40))B.push({m:'madscope',key:'y',x:YSC[0],y:16,z:YSC[1],a:-.25});
  const wx=MADH[0]*16+38,wz=MADDOOR[1]*16+30;if(nightNow()&&seen(wx,wz,60))L.push([wx,38,wz,52,0]);};
Object.defineProperties(window.TEST,Object.getOwnPropertyDescriptors({MAD,MADP,TIDY,me,camSnap,hushAg(){if(AG)AG.met=1;if(TALK&&!CUT){TALK=null;sayDraw();}},bring(n,x,z){const p=FOLK.find(q=>q.name===n);if(p){p.x=x*16+8;p.z=z*16+8;p.y=16;p.off=false;p.out=p.hm=0;p.way=[];}return p;},madAt,madSet,madFree,get CUT(){return CUT;},goMad(){me.y=16;me.x=MADDOOR[0]*16+8;me.z=MADDOOR[1]*16+20;return tryDoor(0,-1);},meetScene,yardScene,lookWall}));
