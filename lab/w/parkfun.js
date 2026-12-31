/* MAFIA 2 PARKVILLE: THE THINGS THAT MOVE, AND THE ONES YOU COME ACROSS (29 Dec 2026).
   Chris: "Let's obviously improve the water fountain. It's just frozen right now. Just animate that." And: "I want a lot more Easter eggs and things that start quests".
   Every loose thing here is a model of tiny cubes (props3.js); funStep says what is where, every picture. What you find is yours once, for ever: the server keeps the list and pays (pkFind in functions/park.js).
   The words are mine. The man who says it is not a lake is in parkmad.js */
const FUN={B:[],L:[],t:0,got:{}};
const funGot=k=>!!(FUN.got[k]||INGAME&&(INGAME.wallet().pf||{})[k]);
/* found something. say: what to do when it is written down */
function funFind(k){if(funGot(k))return false;FUN.got[k]=1;if(INGAME)INGAME.buy('pkFind',{k}).then(r=>{if(r&&r.got){snd('coins');}},()=>{delete FUN.got[k];});else snd('coins');return true;}
const sayMe=(L,end)=>say(me,L,end),near2=(x,z,d)=>Math.hypot(me.x-x,me.z-z)<d,cx_=v=>v*16+8;
const nightNow=()=>T>.84||T<.22;
/* soft, in the game's own old way: a note that swells and goes */
function hush_(f0,f1,dur,vol,type,wait){if(!AC||AC.state!=='running')return;try{const t=AC.currentTime+(wait||0),o=AC.createOscillator(),g=AC.createGain();o.type=type||'sine';o.frequency.setValueAtTime(f0,t);if(f1!==f0)o.frequency.exponentialRampToValueAtTime(f1,t+dur);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+dur*.35);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g);g.connect(ACOUT||AC.destination);o.start(t);o.stop(t+dur+.05);}catch(e){}}

/* ---------- THE FOUNTAIN ---------- the threads of water run, rings go out over the water, and a jet stands on top of it. Six pictures, over and over */
for(let f=0;f<6;f++)PR3.def('fount'+f,80,76,80,(put,C)=>{const W=[C(0x4a9ee0),C(0x8fd0f5),C(0xd8f2ff),C(0x2f74bc)],X=39.5,at_=(x,z)=>(Math.atan2(z-X,x-X)/Math.PI/2+1)%1;
  const fall=(y1,y0,r,n,o)=>{for(let i=0;i<n;i++){const a=(i+o)/n*6.2832,c=Math.cos(a),s=Math.sin(a);for(let y=y0;y<=y1;y++){const R=r+.9+Math.min(2,(y1-y)*.32),p=(y+f+i*2)%6;for(const e of[-.6,.4])put(X+c*R-s*e,y,X+s*R+c*e,y>y1-1||p<2?W[2]:p<4?W[1]:W[0]);}
      for(let k=0;k<10;k++){const b=k/10*6.283,q=1.2+((f+i)%3);if(hs(i*7+k,f>>1,o*9|0)>.35)put(X+c*(r+2.6)+Math.cos(b)*q,y0+(k+f)%2,X+s*(r+2.6)+Math.sin(b)*q,k&1?W[2]:W[1]);}}};
  fall(28,14,17.2,12,.3);fall(43,28,10.8,8,.1);
  /* rings, from where it lands out to the wall */
  for(let z=0;z<80;z++)for(let x=0;x<80;x++){const d=Math.hypot(x-X,z-X),a=at_(x,z);if(d>14.8&&d<26.6){const p=((d+Math.sin(a*37.7)*.5-f*.9)%5.4+5.4)%5.4;if(p<.95&&hs(a*22|0,(d-f*.9)/5.4|0,61)>.3)put(x,14,z,p<.5?W[2]:W[1]);}if(d>5&&d<13.6){const p=((d-f*.7)%4.2+4.2)%4.2;if(p<.9&&hs(a*14|0,3,62)>.35)put(x,29,z,W[1]);}}
  /* the jet: straight up, and it falls over all round */
  const top=69+[0,1,1,0,-1,-1][f];for(let y=57;y<=top;y++)for(const[a,b]of[[0,0],[1,0],[0,1],[1,1]])put(39+a,y,39+b,(y+a-f+12)%5<2?W[2]:W[1]);
  for(let i=0;i<8;i++){const a=(i+.5)/8*6.283;for(let k=0;k<26;k++){const t=k/25,r=t*9.4,y=top+t*7-t*t*(top-38);if((k+i*3-f*1+60)%6<4)put(39.5+Math.cos(a)*r,y,39.5+Math.sin(a)*r,(k-f+60)%6<2?W[2]:W[1]);}}});
const FTN=[104.5*16,106.5*16];
/* a wish. It costs nothing */
const WISH=[["I wish for a boat.","A big one."],["I wish somebody would mow my lawn."],["I wish the mine had a lift that went faster."],["I wish for more wishes.","Worth a try."],["I wish I could remember my last wish."],["I wish for a sandwich."],["...","Something down there winked at me."]];
PR3.def('wishcoin',7,7,2,(put,C)=>{const G=[C(0xffd25e),C(0xe0a02e),C(0xfff2b8)];for(let y=0;y<7;y++)for(let x=0;x<7;x++){const d=Math.hypot(x-3,y-3);if(d<3.4)for(const z of[0,1])put(x,y,z,d>2.4?G[1]:x+y<5?G[2]:G[0]);}},{pv:'mid'});
let WISH_=null,wishN=0;function wish(){const a=Math.atan2(FTN[1]-me.z,FTN[0]-me.x);WISH_={t:0,x:me.x,z:me.z,a};me.walk=false;lookAt(me,{x:FTN[0],z:FTN[1]});snd('pick');}
function wishStep(dt){const q=WISH_;if(!q)return;q.t+=dt/.75;const d=Math.hypot(FTN[0]-q.x,FTN[1]-q.z)-21,k=Math.min(1,q.t);FUN.B.push({m:'wishcoin',x:q.x+Math.cos(q.a)*d*k,y:32+Math.sin(k*Math.PI)*30-k*1,z:q.z+Math.sin(q.a)*d*k,a:q.t*9,pit:q.t*5});
  if(q.t>=1){WISH_=null;const x=q.x+Math.cos(q.a)*d,z=q.z+Math.sin(q.a)*d;snd('splash',{vol:.35,rate:1.5,x,z});for(let i=0;i<9;i++)parts.push({x,y:32,z,vx:(Math.random()-.5)*34,vy:26+Math.random()*30,vz:(Math.random()-.5)*34,g:150,l:.5,f:.2,c:[216,242,255],s:1,bias:16});sayMe(WISH[wishN++%WISH.length]);}}

/* ---------- THE FILM at the drive-in, once it gets dark ---------- eight pictures: a little ship, a big squid. Now and then there is one picture in it that is not from this film */
for(let f=0;f<9;f++)PR3.def('film'+f,224,64,2,(put,C)=>{const P_=[0x0e0c16,0x2c2a38,0x6a6878,0xb4b2c0,0xeceaf4].map(h=>C(h,7));for(let y=0;y<64;y++)for(let x=0;x<224;x++){let c=1;
    if(f===8){/* two rows of houses, the same ones: the second hangs upside down under a line of water */const v=y>32?y-33:31-y,u=x%37-6,h=u>=0&&u<25,rf=v>=12&&v<22&&u>=v-13&&u<38-v,w=Math.abs(y-32+Math.sin(x*.12)*1.4)<1;c=w?4:h&&v<12?(u>3&&u<9||u>15&&u<21)&&v>3&&v<9?4:u>10&&u<14&&v<7?0:2:rf?3:y>32?1:0;}
    else{const w=Math.sin(x*.07+f*.785)*2.6+Math.sin(x*.19-f*1.57)*1.2+15,moon=Math.hypot(x-176,y-50);c=y<w-6?0:y<w-1?1:y<w?3:moon<8?4:moon<8.8?3:hs(x>>1,y>>1,63)>.986?3:1;
      /* the ship, rocking; the squid's arms, closing in */
      const r=Math.sin(f*.785)*.07,sx=74+f*1.2,u=(x-sx)*Math.cos(r)+(y-16)*Math.sin(r),v=(y-16)*Math.cos(r)-(x-sx)*Math.sin(r);if(y>w-3){if(v>-1&&v<8&&Math.abs(u)<20-Math.max(0,6-v)*1.3)c=v>6.4?3:v>3&&v<4?2:0;if(Math.abs(u)<1&&v>7&&v<40)c=0;for(const[m,h,b]of[[0,12,13],[0,26,9]])if(v>h&&v<h+11&&u-m>-b+(v-h)*.25&&u-m<b-(v-h)*.25)c=4;if(v>38&&v<42&&u>0&&u<8)c=0;}
      for(let k=0;k<4;k++){const bx=118+k*19,h=30+k*4+Math.sin(f*.785+k*1.7)*5,q=y-w+6;if(q>0&&q<h){const X=bx-Math.sin(q*.075+f*.4+k)*7-q*q*.012*(k<2?1:.4),t=4.6*(1-q/h)+1;if(Math.abs(x-X)<t)c=Math.abs(x-X)>t-1?2:0;}}const hd=Math.hypot((x-150)/20,(y-w-2)/15);if(hd<1&&y>w-1)c=hd>.93?2:Math.hypot(x-141,y-w-8)<2.6||Math.hypot(x-155,y-w-8)<2.6?4:0;}
    if(f<8&&(x+f*53)%211===7&&y%3)c=Math.min(4,c+1);put(x,y,0,P_[c]);put(x,y,1,P_[c]);}});
/* ---------- LOOSE THINGS: a gnome that will not stay put, the duck, a dog, a ball ---------- */
PR3.def('gnome',14,24,12,(put,C,K)=>{const R=[C(0xd23c3c),C(0xa62a3c)],B=[C(0x3b6bd6),C(0x2f54a8)],S=C(0xf6b98c),W=[C(0xf2f0ea),C(0xcfc9c2)],k=C(0x1a1430),o=C(0x5a3a2c);for(const x of[3,8])K.box(x,0,3,x+2,2,8,o);K.lathe(6.5,5.5,[[3,4.6,B[1]],[4,4.8,B[0]],[5,4.8,B[0]],[6,4.7,k],[7,4.6,B[0]],[8,4.2,B[0]],[9,3.9,B[1]],[10,3.8,S],[11,4,S],[12,4,S],[13,3.9,S],[14,4.6,R[1]],[15,4,R[0]],[16,3.4,R[0]],[17,2.9,R[0]],[18,2.3,R[0]],[19,1.8,R[0]],[20,1.2,R[0]],[21,.8,R[1]]]);
  for(let y=6;y<12;y++)for(let x=3;x<11;x++)if(Math.abs(x-6.5)<y-4.5)put(x,y,9,(x+y)%4?W[0]:W[1]);put(6,12,10,S);put(7,12,10,S);for(const x of[4,8])put(x,13,9,k),put(x+1,13,9,k);});
PR3.def('duck',12,14,18,(put,C,K)=>{const G=[C(0x2f7a4a),C(0x1f5a3c)],B=[C(0xb8a78a),C(0x8f7d64),C(0x5c4a3c)],W=C(0xf2f0ea),Y=C(0xf0a030),k=C(0x120e1c);K.ball(5.5,3,8,5,4,7.5,(a,b,e,d)=>b>.3?(hs(a*6|0,e*7|0,3)>.5?B[1]:B[2]):e>.55?B[2]:B[0]);K.box(4,5,13,7,6,15,W);K.ball(5.5,9.5,14,2.9,3.2,3,(a,b)=>b<-.7?W:a<0?G[0]:G[1]);K.box(4,8,16,7,8,17,Y);put(3,10,15,k);put(8,10,15,k);K.box(5,6,0,6,7,2,W);});
for(let f=0;f<4;f++)PR3.def('dog'+f,12,20,26,(put,C,K)=>{const B=[C(0xb87a44),C(0x96602f),C(0xd59a60)],W=C(0xf4ead8),k=C(0x1a1430),R=C(0xd23c3c),Y=C(0xffd25e),s=[0,2,0,-2][f],w=[-2,0,2,0][f];for(const[x,z,q]of[[2,6,s],[8,6,-s],[2,17,-s],[8,17,s]])for(let y=0;y<6;y++)K.box(x,y,Math.round(z+q*(1-y/6)),x+1,y,Math.round(z+q*(1-y/6))+2,y<2?W:B[0]);
  K.ball(5.5,8,12,4.6,3.8,8.6,(a,b)=>b<-.55?W:b>.45?B[1]:B[0]);K.ball(5.5,13.5,19.5,4.3,3.9,3.8,(a,b,e)=>e>.2&&Math.abs(a)<.25?W:b>.4?B[1]:B[0]);K.box(4,10.6|0,22,7,12,25,W);K.box(5,12,25,6,13,25,k);put(3,14,23,k);put(8,14,23,k);for(const x of[1,9])K.box(x,11,17,x+1,16,19,B[1]);K.box(2,10,15,9,10,17,R);put(5,9,18,Y);for(let i=0;i<6;i++)K.box(5+Math.round(w*i/6),9+i,3-(i>>1),6+Math.round(w*i/6),9+i,4-(i>>1),i>4?W:B[2]);});
PR3.def('ball',9,9,9,(put,C,K)=>{const O=[C(0xe07a34),C(0xc05c22)],k=C(0x3a2418);K.ball(4,4,4,4.4,4.4,4.4,(a,b,e,d,x,y,z)=>x===4||y===4||Math.abs(Math.abs(a)-.62)<.09&&d>.7?k:b<-.2?O[1]:O[0]);},{pv:'mid'});
PR3.def('mound',22,8,22,(put,C,K)=>{const S=[C(0xf0d690),C(0xe2c47a),C(0xcfae66)];K.ball(10.5,0,10.5,10,4,9,(a,b,e,d,x,y,z)=>S[hs(x>>1,y,z>>1)*3|0]);const D=C(0x8a5c36);for(let i=0;i<15;i++){put(4+i*.9,3+(i>4&&i<11?2:0),5+i*.75,D);put(17-i*.9,3+(i>4&&i<11?2:0),5+i*.75,D);}});
PR3.def('mchest',20,18,16,(put,C,K)=>{const W=[C(0x7a4e32),C(0x5c3a28),C(0x966040)],G=[C(0xe0a02e),C(0xffd25e)],P=C(0xf4ead8),k=C(0x2c1a1e);K.box(1,0,2,18,8,13,(x,y,z,n)=>x===1||x===18||y===0||y===8?G[0]:y%3===0?W[1]:hs(x>>1,y,z)>.7?W[2]:W[0]);K.box(3,8,4,16,8,11,k);for(let y=9;y<17;y++)K.box(1,y,Math.max(0,3-(y>>2)),18,y,3,(x)=>x===1||x===18||y===16?G[0]:y%3?W[0]:W[1]);K.box(8,5,14,11,8,14,G[1]);K.box(6,9,6,13,9,10,P);for(let x=7;x<13;x+=2)put(x,10,8,k);});

const GN={x:0,z:0,n:0,a:0,t:0},GNOME=[["That gnome was facing the other way a second ago."],["You again.","Didn't I just see you on the other street?"],["Okay. Who keeps moving this?"],["It's not moving. It's a gnome.","Gnomes don't move."],["It's holding my place in a queue, I think."],["Fine. You win.","There were coins under its hat."]];
function gnomeStep(dt){if(!GN.x||(GN.t-=dt)<0&&!seen(GN.x,GN.z,60)){GN.t=14;const M_=walkMap();for(let k=0;k<30;k++){const a=Math.random()*6.283,r=(GN.x?230:420)+Math.random()*160,x=me.x+Math.cos(a)*r,z=me.z+Math.sin(a)*r;if(x<200||z<300||x>MX-200||z>SHORE_(x/16)*16-60)continue;const c=(x>>4)+GX*(z>>4);if(!M_[c]||M_[c]===6||M_[c]===2||seen(x,z,50))continue;GN.x=cx_(x>>4);GN.z=cx_(z>>4);break;}}
  if(GN.x&&seen(GN.x,GN.z,40)){if(!GN.on){GN.on=1;GN.a=Math.random()*6;}FUN.B.push({m:'gnome',x:GN.x,y:16,z:GN.z,a:GN.a});}else if(GN.on){GN.on=0;}if(GN.x&&!GN.on)GN.a=Math.atan2(me.x-GN.x,me.z-GN.z);}
/* (in front of the everyday ones: a bench, a tap, the bus times) */
ACTS.unshift(()=>GN.on&&near2(GN.x,GN.z,24)?{ic:'eye',go(){lookAt(me,GN);const k=Math.min(GN.n++,GNOME.length-1),d=k===GNOME.length-1;sayMe(d&&funGot('gnome')?["Still here. Still smiling."]:GNOME[k],()=>{if(d)funFind('gnome');GN.t=0;});}}:null);

/* the duck, at midnight, in the park's pond */
const POND_=[66*16,73*16];let DUCK=0,duckT=0;const duckOut=()=>T>.965||T<.05;
function duckStep(dt){DUCK=clamp(DUCK+(duckOut()?dt:-dt)*.5,0,1);if(!DUCK||!seen(POND_[0],POND_[1],120))return;duckT+=dt*.32;const x=POND_[0]+Math.cos(duckT)*34,z=POND_[1]+Math.sin(duckT)*20;FUN.duck=[x,z];FUN.B.push({m:'duck',x,y:SEA-3+Math.sin(duckT*5)*.6,z,a:Math.atan2(-Math.sin(duckT)*34,Math.cos(duckT)*20),fade:1-DUCK,ns:1});if(Math.random()<dt*2.4&&!blk())parts.push({x:x+(Math.random()-.5)*6,y:SEA+1,z:z+(Math.random()-.5)*6,vx:0,vy:0,vz:0,g:0,l:.8,f:.6,c:[190,226,246],s:1,grow:2,L:.8,bias:3});}
ACTS.unshift(()=>DUCK>.6&&FUN.duck&&near2(...FUN.duck,96)?{ic:'eye',go(){lookAt(me,{x:FUN.duck[0],z:FUN.duck[1]});sayMe(funGot('duck')?["Evening, duck."]:["It's the duck.","...","We don't talk about the duck."],()=>funFind('duck'));}}:null);

/* the caravans: somebody lives in each. By day they are out, at night there is a light on */
const KNOCK=["Nobody's home."],VANF=['gardener','omar','kim','grandpa'],vanDoor=k=>{const[x,z]=SPOT.vans[k];return[(x+2)*16+45,(z+1)*16+54];};
function knock(k){const[x,z]=vanDoor(k);lookAt(me,{x,z:z-30});for(let i=0;i<3;i++)snd('tap_wood',{vol:2.4,wait:i*.17,rate:.8});const p=FOLK.find(q=>q.name===VANF[k]);setTimeout(()=>{if(TALK||CUT)return;if(!p||!p.out)sayMe(KNOCK);else say(null,[["Who is it? It's late!","I'm in my slippers."],["We're full of sausages. Come back tomorrow!"],["Five more minutes!"],["If you're selling something, no.","If it's about the duck, also no."]][k]);},620);}
ACTS.unshift(()=>{for(let k=0;k<4;k++){const[x,z]=vanDoor(k);if(Math.abs(me.x-x)<13&&me.z-z>-8&&me.z-z<16)return{ic:'knock',go:()=>knock(k)};}return null;});
ACT_ICO.knock=['..........','...KKKK...','..KPPPPK..','.KPKPKPKK.','.KPKPKPKPK','.KPPPPPKPK','.KPPPPPPPK','..KPPPPPK.','...KKKKK..','..........'];
/* (31 Dec 2026) Chris: "i have no idea what this button icon is". It was a hand, for stroking the dog in the maze: now it is a dog's paw */
ACT_ICO.paw=['.KPPKKPPK.','.KPPKKPPK.','PPKKKKKKPP','PPKPPPPKPP','KKPPPPPPKK','KPPPPPPPPK','KPPPPPPPPK','KpPPppPPpK','.KKKKKKKK.','..........'];

/* THE TELEPHONE by the square rings on some nights. There is always somebody on it */
const RING_={t:0,on:0,n:0};function ringStep(dt){const[a,b]=SPOT.phone,x=cx_(a),z=cx_(b);if(!nightNow()||ROOM){RING_.on=0;return;}RING_.t-=dt;if(RING_.on){RING_.on-=dt;if((RING_.b=(RING_.b||0)-dt)<0){RING_.b=2.4;const d=Math.hypot(me.x-x,me.z-z);if(d<260&&!TALK&&AC){const v=(1-d/260)**2*.028;for(const w of[0,.42])for(let i=0;i<7;i++)tone('square',i&1?880:740,i&1?880:740,.045,v,w+i*.045);}}if(RING_.on<=0)RING_.t=70+Math.random()*50;}else if(RING_.t<0&&near2(x,z,300)){RING_.on=26;RING_.b=0;}}
ACTS.unshift(()=>{const[a,b]=SPOT.phone;if(!near2(cx_(a),cx_(b)+14,24))return null;return{ic:'phone',go(){lookAt(me,{x:cx_(a),z:cx_(b)});snd('pick');if(!RING_.on){sayMe(["No tone.","It's not even plugged in."]);return;}RING_.on=0;RING_.t=120;say(null,RING_.n++?["...","Is it raining there yet?","...No. No, of course not."]:["...","Lovely day in Parkville. Cue the birds.","...","Who is this?"],()=>{funFind('phone');});}};});
ACT_ICO.phone=['..........','.KKKKKKKK.','KRRRRRRRRK','KRRKKKKRRK','KKKKRRKKKK','..KRRRRK..','.KRRWWRRK.','.KRRWWRRK.','.KRRRRRRK.','.KKKKKKKK.'];

/* PETE'S TREASURE, on the far beach. X marks the spot */
const CH_={t:-1};function chestStep(dt){const x=cx_(SPOT.chest[0]),z=cx_(SPOT.chest[1]);if(!seen(x,z,40))return;if(CH_.t>=0)CH_.t=Math.min(1,CH_.t+dt*1.4);const k=CH_.t<0?funGot('chest')?1:0:CH_.t;if(k<1)FUN.B.push({m:'mound',x,y:14-k*6,z,a:0});if(k>0)FUN.B.push({m:'mchest',x,y:2+14*k*(2-k),z,a:.2});}
ACTS.unshift(()=>{const x=cx_(SPOT.chest[0]),z=cx_(SPOT.chest[1]);return near2(x,z,26)&&CH_.t<0?{ic:funGot('chest')?'read':'hand',go(){lookAt(me,{x,z});if(funGot('chest')){sayMe(["\"I.O.U. one treasure.\"","Signed, Pete."]);return;}CH_.t=0;dust(SPOT.chest[0],1,SPOT.chest[1],14);snd('break_earth');me.walk=false;CUT={t:0,step(dt){this.t+=dt;if(this.t>1.3){CUT=null;sayMe(["A real treasure chest!","...","There's a note in it.","\"I.O.U. one treasure. Signed, Pete.\"","At least he left some change."],()=>funFind('chest'));}}};}}:null;});

/* BISCUIT. A poster, a dog in the middle of the maze, and somebody in the town who misses him (npcs.js, Gus) */
const DOG={x:cx_(SPOT.mazeMid[0]),z:cx_(SPOT.mazeMid[1]),y:16,a:0,ph:0,on:0,way:[],t:0};
function dogStep(dt){if(funGot('dog')&&!DOG.on)return;const D=DOG;if(DOG.on===2)return;if(!DOG.on){if(seen(D.x,D.z,40)){D.t+=dt;FUN.B.push({m:'dog'+(D.t*6&2?0:2),x:D.x,y:16,z:D.z,a:Math.atan2(me.x-D.x,me.z-D.z)});if(near2(D.x,D.z,110)&&(D.wf=(D.wf||0)-dt)<0){D.wf=5+Math.random()*4;woof(D);}}return;}
  const px=DRV?DRV.x:me.x,pz=DRV?DRV.z:me.z,d=Math.hypot(px-D.x,pz-D.z);if(d>420){D.x=px-20;D.z=pz+8;D.way=[];}D.t-=dt;if(d>30&&D.t<0&&!thought){D.t=.35;thought=true;D.way=wayTo(D.x,D.z,px,pz);if(D.way.length>1)D.way.pop();}if(d<22)D.way=[];walkBody(D,dt,clamp(d*1.9,40,170));if(D.walk){D.ph+=dt*11;D.a=Math.atan2(D.hx,D.hz);}else D.a+=clamp(wrap(Math.atan2(px-D.x,pz-D.z)-D.a),-dt*6,dt*6);
  FUN.B.push({m:'dog'+(D.walk?(D.ph|0)&3:(performance.now()/160|0)&2),x:D.x,y:D.y||16,z:D.z,a:D.a});}
function woof(p){const d=Math.hypot(me.x-p.x,me.z-p.z),v=Math.max(0,1-d/260)**2*.06;if(v<.002||!AC)return;for(const w of[0,.19]){tone('triangle',430,190,.09,v,w);tone('square',300,150,.05,v*.25,w);}}
ACTS.unshift(()=>{if(!DOG.on&&!funGot('dog')&&near2(DOG.x,DOG.z,26))return{ic:'paw',go(){lookAt(me,DOG);woof(DOG);sayMe(FUN.lost?["Biscuit? Is that you?","Good boy! Come on. Let's get you on the bus home."]:["Hello, you.","His collar says Biscuit. And Gus.","Come on, Biscuit. Let's get you on the bus home."],()=>{DOG.on=1;woof(DOG);});}};
  for(const[a,b]of SPOT.poster)if(near2(cx_(a),cx_(b)+8,20))return{ic:'read',go(){lookAt(me,{x:cx_(a),z:cx_(b)});FUN.lost=1;sayMe(funGot('dog')?["LOST: one dog.","Somebody has written FOUND on it."]:["LOST: one dog. Answers to Biscuit.","Likes hedges. Best worker I ever had.","Ask for Gus, in the town."]);}};return null;});
/* he gets on with you, and that is him home */
{const b0=board;board=function(){if(DOG.on===1){DOG.on=2;woof(me);if(funFind('dog'))try{localStorage.setItem('m2_pk_dog','1');}catch(e){}}return b0.apply(this,arguments);};}

/* THE BALL on the court. Stand anywhere, throw */
const BALL={x:283.5*16,y:21,z:71*16,vx:0,vy:0,vz:0,held:0,t:0,hoop:0,run:0},HOOPS=[[(SPOT.court[0]+1)*16+26,(72)*16+24],[(SPOT.court[2]-1)*16+21,(72)*16+24]];
const onCourt=()=>me.x>SPOT.court[0]*16&&me.x<(SPOT.court[2]+1)*16&&me.z>SPOT.court[1]*16&&me.z<(SPOT.court[3]+1)*16&&!me.off&&!ROOM;
function throwBall(){const h=HOOPS[me.x<cx_(283)?0:1],d=Math.hypot(h[0]-me.x,h[1]-me.z),B=BALL;B.held=0;B.hit=Math.random()<clamp(1.12-d/230,.22,.96);const off=B.hit?0:9+Math.random()*5,a=Math.random()*6.283,tx=h[0]+Math.cos(a)*off,tz=h[1]+Math.sin(a)*off,t=.55+d/330,G=300;lookAt(me,{x:h[0],z:h[1]});B.x=me.x;B.z=me.z;B.y=42;B.vx=(tx-B.x)/t;B.vz=(tz-B.z)/t;B.vy=(56-B.y+G*t*t/2)/t;B.fly=t;B.h=h;snd('step_grass',{vol:.7});}
function ballStep(dt){const B=BALL;if(!seen(cx_(283),cx_(72),260)&&!B.held)return;if(B.held){if(!onCourt()||DRV){B.held=0;B.vx=B.vz=0;B.vy=0;}else{B.x=me.x+me.hx*7;B.z=me.z+me.hz*7;B.y=me.y+16;}}
  else{B.vy-=300*dt;B.x+=B.vx*dt;B.y+=B.vy*dt;B.z+=B.vz*dt;if(B.fly>0){B.fly-=dt;if(B.fly<=0){if(B.hit){B.x=B.h[0];B.z=B.h[1];B.vx=B.vz=0;B.vy=-70;snd('bush',{vol:.9,rate:1.4,x:B.x,z:B.z});B.run++;for(let i=0;i<8;i++)parts.push({x:B.x,y:54,z:B.z,vx:(Math.random()-.5)*50,vy:20+Math.random()*30,vz:(Math.random()-.5)*50,g:120,l:.6,f:.3,c:[255,226,120],s:1,em:1,bias:20});if(B.run===3&&funFind('hoops'))setTimeout(()=>{if(!TALK&&!CUT)sayMe(["Three in a row!","Did anybody see that?","...Nobody saw that."]);},500);}else{B.run=0;B.vx*=-.35;B.vz=B.vz*.4+(Math.random()-.5)*60;B.vy=70;snd('tap_metal',{vol:3,x:B.x,z:B.z});}}}
    if(B.y<21){B.y=21;if(B.vy<-30){B.vy*=-.62;snd('step_stone',{x:B.x,z:B.z,vol:Math.min(1,-B.vy/60+.3)});}else B.vy=0;B.vx*=.72;B.vz*=.72;}const x0=(SPOT.court[0]+.4)*16,x1=(SPOT.court[2]+.6)*16,z0=(SPOT.court[1]+.4)*16,z1=(SPOT.court[3]+.6)*16;if(B.x<x0||B.x>x1){B.x=clamp(B.x,x0,x1);B.vx*=-.6;}if(B.z<z0||B.z>z1){B.z=clamp(B.z,z0,z1);B.vz*=-.6;}
    /* walk into it and it rolls */const d=Math.hypot(B.x-me.x,B.z-me.z);if(d<9&&B.y<24&&!me.off&&me.walk){B.vx+=(B.x-me.x)*9;B.vz+=(B.z-me.z)*9;}}
  B.r=(B.r||0)+Math.hypot(B.vx,B.vz)*dt/4.5;FUN.B.push({m:'ball',x:B.x,y:B.y,z:B.z,a:Math.atan2(B.vx,B.vz)||0,pit:B.r});}
ACTS.unshift(()=>{const B=BALL;if(B.held)return{ic:'ball',go:throwBall};return onCourt()&&B.y<30&&near2(B.x,B.z,26)?{ic:'ball',go(){B.held=1;B.fly=0;snd('pick');}}:null;});
ACT_ICO.ball=['...KKKK...','.KKOKOOKK.','.KOOKOOOK.','KOOOKOOOOK','KKKKKKKKKK','KOOOKOOOOK','KOOOKOOOOK','.KOOKOOOK.','.KKOKOOKK.','...KKKK...'];

/* the sign on the lawn is a sign you can use, and so is the coin for the fountain */
ACTS.unshift(()=>{if(LOT||RISE)return null;for(const l of LOTS)if(l.sale){const[x,z]=signAt(l);if(Math.abs(me.x-cx_(x))<22&&Math.abs(me.z-cx_(z))<20)return{ic:'read',go(){lookAt(me,{x:cx_(x),z:cx_(z)});l.off_=1;dealShow(l);}};}return null;},
  ()=>{const d=Math.hypot(me.x-FTN[0],me.z-FTN[1]);return d<56&&!WISH_?{ic:'wish',go:wish}:null;});
ACT_ICO.wish=['..KKKKKK..','.KYYYGGGK.','KYYGGGGGgK','KYGGKKGGgK','KYGKGGKGgK','KGGGGKGGgK','KGGGKGGGgK','KGGGGGGggK','.KGgKgggK.','..KKKKKK..'];

/* ---------- every picture ---------- */
let filmT=0;function funStep(dt){const B=FUN.B=[],L=FUN.L=[];FUN.t+=dt;if(ROOM||mode!=='play'&&mode!=='build'){if(window.madStep)madStep(dt,B,L);PR3.frame(B,[],[],L);return;}
  if(seen(FTN[0],FTN[1],50)){B.push({m:'fount'+((FUN.t*12|0)%6),key:0,x:102*16+40,y:16,z:104*16+40,a:0,ns:1});if(Math.random()<dt*26&&!blk()){const a=Math.random()*6.283;parts.push({x:FTN[0]+Math.cos(a)*3,y:84,z:FTN[1]+Math.sin(a)*3,vx:Math.cos(a)*(16+Math.random()*22),vy:16+Math.random()*26,vz:Math.sin(a)*(16+Math.random()*22),g:150,l:.75,f:.2,c:Math.random()<.5?[216,242,255]:[143,208,245],s:1,bias:16});}}
  wishStep(dt);const fx=cx_(SPOT.film[0]+7)+8,fz=SPOT.film[1]*16+17;if(nightNow()&&seen(fx,fz,130)){filmT+=dt;const f=filmT%23<.34?8:(filmT*5|0)%8;B.push({m:'film'+f,key:0,x:fx,y:36,z:fz,a:0,ns:1});L.push([fx,60,fz+30,120]);}
  gnomeStep(dt);duckStep(dt);chestStep(dt);dogStep(dt);ballStep(dt);ringStep(dt);if(window.madStep)madStep(dt,B,L);PR3.frame(B,[],[],L);}
{const ps=parkStep;parkStep=dt=>{ps(dt);try{funStep(Math.min(dt,.05));}catch(e){if(!FUN.bad){FUN.bad=1;console.error('parkfun',e);}}};}
Object.defineProperties(window.TEST,Object.getOwnPropertyDescriptors({FUN,DOG,GN,BALL,SPOT,PR3}));
