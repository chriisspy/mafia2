/* MAFIA 2 island builder test: things that move about by themselves (22 Dec 2026). Chris: "make that car driveable".
   Cars and the bus are little models of tiny cubes that turn any way they like (view3d.js draws them over the kept picture), people are flat sprites.
   Here: their shapes, bumping into things, driving, the hourly bus, people walking about and the round button that does whatever is close by. */

/* ---------- shapes ---------- */
/* one row of colours for all of them. The fourth number: 1 lit window, 2 glass, 3 headlight, 4 tail light, 5 and 6 turning wheel, 7 always bright */
const ACOL=[null],AKEY=new Map(),K_=(h,f=0)=>{const k=h+'|'+f;if(!AKEY.has(k)){ACOL.push([h>>16,h>>8&255,h&255,f]);AKEY.set(k,ACOL.length-1);}return AKEY.get(k);};
const volOf=(w,h,d,hw,hd,fill)=>{const T=new Uint8Array(w*h*d);fill((x,y,z,c)=>{x=Math.round(x);y=Math.round(y);z=Math.round(z);if(x>=0&&y>=0&&z>=0&&x<w&&y<h&&z<d)T[x+w*(y+h*z)]=c;},(x,y,z)=>T[x+w*(y+h*z)]);VMOD.push({w,h,d,T,hw,hd});return VMOD.length-1;};
const hexOf=i=>PAL[i][0]<<16|PAL[i][1]<<8|PAL[i][2];
/* the family car: the very same one that is in the drawer */
const BODYC=[SHU,SHUD,SHUL].map(i=>K_(hexOf(i)));
const V_CAR=volOf(26,24,48,12,23,put=>{const C=CAR;for(let z=0;z<48;z++)for(let y=0;y<24;y++)for(let x=0;x<26;x++){const v=C.V[x+11+C.w*(z+C.d*y)]&255;if(!v)continue;
  const near=Math.min(Math.abs(z-10),Math.abs(z-37)),wz=Math.abs(z-10)<Math.abs(z-37)?10:37,hub=(x===1||x===24)&&Math.hypot(z-wz,y-4)<2.4&&near<4;
  put(x,y,z,hub?K_(hexOf(IRN[0]),((z>=wz?1:0)^(y>=4?1:0))?5:6):K_(hexOf(v),v===PUM[0]?3:(v===RED||v===REDD)&&z<4?4:v===AUG||v===AUGL?2:0));}});
/* the Parkville bus: sunny yellow, white roof, doors on the kerb side (they drive on the left here) */
const YL=K_(0xf7c63f),YLL=K_(0xffdc72),YLD=K_(0xd79a2b),CR=K_(0xf6f1e4),CRD=K_(0xd9d2c6),NV=K_(0x2b3560),NVD=K_(0x1d2442),DKK=K_(0x33333f),DKL=K_(0x4a4a58),GLS=K_(0x5b87a0,2),GLL=K_(0x9fcfdc,2),GW=K_(0x6d9db4,1),GWL=K_(0xa9d6e0,1),AMB=K_(0xffd25e,7),CHR=K_(0xd3dbe6),TY=K_(0x3b3b47),HL=K_(0xfff0b8,3),TLR=K_(0xd8403a,4),IND=K_(0xf08c2e),INS=K_(0x3d4a6b,1),INF=K_(0x6b7390),SEAT=K_(0xe4544f),SEAD=K_(0xa92b2c);
/* a bus that has worked for years (Chris, 23 Dec 2026: "make sure you get all props that are too simple like the bus"): ribs, rivets and hatches on the roof, seams and road dirt on the sides */
const CRE=K_(0xb9ae9d),CRL=K_(0xfffdf6),YDT=K_(0xb98a3c),YLP=K_(0xeab63a);
const busTop=(x,z)=>{const sx=Math.min(x-2,41-x),r=(z+4)%12;for(const h of[13,80])if(x>14&&x<29&&z>=h&&z<h+13){const ex=x===15||x===28,ez=z===h||z===h+12;return ex&&ez?CR:ex||ez?CRE:(x===17||x===26)&&(z===h+2||z===h+10)?CRE:x>19&&x<24&&z===h+9?DKL:z===h+1||x===16?CRL:hs(x>>1,z>>1,3)<.2?CRE:CRD;}
  if(sx===3||sx===4)return sx===3?CRE:CRL;if(r===0)return CRE;if(r===1)return hs(x>>2,z,5)<.75?CRL:CR;if((r===3||r===10)&&x%4===1)return CRD;if(hs(x,z>>3,6)<.09)return CRE;const n=hs(x>>2,z>>2,7);return n<.2?CRD:n>.9?CRL:CR;};
const busSide=(y,z)=>{const near=Math.min(Math.abs(z-22),Math.abs(z-78)),d=hs(z>>1,y,8);if(y<=8&&d<(9-y)*.13+(near<13?.18:0))return y<7&&d<.12?DKL:YDT;if(y<13&&(z+3)%15===0)return YLD;if((y===12||y===7)&&(z+1)%5===0)return YLD;if(y>33&&y<38&&(z+1)%5===0&&y===36)return YLD;return hs(z>>2,y,9)<.16?YLP:0;};
const BW_=44,BD=112,BDR=[88,101];   /* the door: from here to here along the side */
const busVol=open=>volOf(BW_,48,BD,20,55,(put,get)=>{const X0=2,X1=41,W1=[22,78];
  for(let z=0;z<BD;z++)for(let y=2;y<43;y++)for(let x=X0;x<=X1;x++){const sx=Math.min(x-X0,X1-x),sz=Math.min(z,BD-1-z);if(sx+sz<3||(y>=41&&(sx<2||sz<2))||(y===42&&(sx<4||sz<4)))continue;const e=sx===0||sz===0||(sx+sz===3);if(!e&&y<41&&!(sx<3||sz<3))continue;
    const wd=Math.min(Math.hypot(z-W1[0],y-6),Math.hypot(z-W1[1],y-6));if(sx<7&&wd<8.2)continue;const side=sx<=sz,left=x>22,f=z>BD/2;let c;
    if(y>=38)c=y===38?CRD:CR;else if(y<5)c=DKK;else if(y===5)c=YLD;else if(y===13||y===14)c=CR;else if(y===17||y===33)c=YLD;else c=y>33?YL:y===16?YLL:YL;
    if(side){if(y>=18&&y<=32&&z>5&&z<BD-4){const k=(z-6)%15;c=k<2?YL:y===32?NVD:(k-y+60)%13<3?GWL:GW;}}
    else if(f){if(y>=17&&y<=32&&x>4&&x<39)c=x===21||x===22?NVD:y===17?NVD:(x+y)%15<3?GLL:GLS;else if(y>=34&&y<=40&&x>2&&x<41)c=NV;else if(y>=7&&y<=11&&(x<10||x>33)&&x>3&&x<40)c=(x===4||x===39||y===7)?CHR:HL;else if(y>=7&&y<=11&&x>13&&x<30)c=y&1?DKK:DKL;else if(y<5&&y>1)c=CHR;}
    else{if(y>=20&&y<=32&&x>7&&x<36)c=(x+y)%15<3?GLL:GLS;else if(y>=8&&y<=12&&(x<8||x>35)&&x>3&&x<40)c=y>10?IND:TLR;else if(y>=6&&y<=11&&x>14&&x<29)c=y&1?DKK:DKL;else if(y>=34&&y<=39&&x>12&&x<31)c=NV;else if(y<5)c=CHR;}
    if(y>=41)c=busTop(x,z);else if(y===38)c=(side?z:x)%6===2?CRE:CRD;else if(y>38)c=hs((side?z:x)>>1,y,4)<.2?CRD:c;else if(side&&c===YL)c=busSide(y,z)||c;else if(c===YL&&hs(x>>2,y,9)<.16)c=YLP;
    put(x,y,z,c);}
  /* where it goes, in lights: along the side over the windows, and on the front */
  for(let z=62;z<101;z++)for(let y=34;y<39;y++){put(X1,y,z,NV);}const T=(w,u,v)=>word(w,u,v);
  for(let i=0;i<36;i++)for(let j=0;j<5;j++)if(T('PARKVILLE',i,j))put(4+i,39-j,BD-1,AMB);
  /* and big along both sides, between the wheels */
  for(const X of[X0,X1])for(let z=30;z<=70;z++)for(let y=13;y<15;y++)put(X,y,z,YL);for(let i=0;i<36;i++)for(let j=0;j<8;j++)if(tall8('PARKVILLE',i,j)){put(X1,15-j,68-i,NV);put(X0,15-j,33+i,NV);}
  /* a row of little amber lights in the sign over the windows */
  for(let z=66;z<97;z+=3)put(X1,36,z,AMB);
    for(let i=0;i<12;i++)for(let j=0;j<5;j++)if(T('BUS',i,j))put(27-i,39-j,0,AMB);
  /* the box on the roof */
  for(let z=34;z<66;z++)for(let x=12;x<32;x++)for(let y=42;y<46;y++){if((x===12||x===31||z===34||z===65)&&y===45)continue;const lv=x>14&&x<29&&z>36&&z<63,gr=lv&&Math.hypot(x-21.5,(z-50)*1)<6.4;put(x,y,z,y===45?(gr?(Math.hypot(x-21.5,z-50)<1.6?CHR:(x-z+80)%3===0?DKL:DKK):lv&&(z<43||z>57)&&z%2?CRE:x===13||z===35?CRL:x===30||z===64?CRE:CR):y===42?CRE:(x+z)%7===0?CRE:CRD);}
  /* wheels, mirrors */
  for(const wz of W1)for(const s of[0,1])for(let a=0;a<6;a++)for(let y=0;y<13;y++)for(let z=wz-7;z<=wz+7;z++){const d=Math.hypot(z-wz,y-6),x=s?X1-a:X0+a;if(d>6.6)continue;put(x,y,z,a===0&&d<3.7?(d<1.2?DKL:((z>=wz?1:0)^(y>=6?1:0))?K_(0xd3dbe6,5):K_(0xd3dbe6,6)):d>5.2?DKK:TY);}
  for(const s of[0,1]){for(let y=24;y<32;y++)for(let z=106;z<109;z++)put(s?43:0,y,z,z===108?CHR:DKK);for(const a of[1,42])if((a===42)===!!s)put(a,30,107,DKK);}
  /* the door */
  const[z0,z1]=BDR;for(let z=z0;z<=z1;z++)for(let y=4;y<33;y++){const ed=z===z0||z===z1||y===32||y===4;if(!open){put(X1,y,z,ed||z===((z0+z1)>>1)||z===((z0+z1)>>1)+1?NVD:y<9?NV:(z+y)%11<3?GWL:GW);}
    else{for(let x=X1;x>X1-9;x--)put(x,y,z,0);if(z===z0||z===z1||y===32)for(let x=X1;x>X1-9;x--)put(x,y,z,z===z0||z===z1?NVD:NV);else put(X1-9,y,z,y<9?INF:INS);if(y===4)for(let x=X1;x>X1-9;x--)put(x,y,z,AMB);if(y===8)for(let x=X1-5;x>X1-9;x--)put(x,y,z,INF);
      if(z===z0+6||z===z0+7)for(const x of[X1-6])if(y>8)put(x,y,z,AMB);}}
  if(open)for(let y=5;y<32;y++)for(let a=0;a<3;a++){put(X1+1,y,z0-1-a,NVD);put(X1+1,y,z1+1+a,NVD);}});
const V_BUS=busVol(false),V_BUSO=busVol(true);
/* the paints you can have a car in */
const PAINTS=[[0x3f937c,0x2e6f5f,0x56ad95],[0xd8483f,0xa32f35,0xef7263],[0xf0b93a,0xc98a28,0xffd873],[0x4f86d6,0x365fa3,0x7cadf0],[0xf2efe8,0xc4c0c8,0xffffff]];
PAINTS.forEach(p=>{const row=ACOL.slice();p.forEach((h,i)=>row[BODYC[i]]=[h>>16,h>>8&255,h&255,0]);VPAL.push(row);});

/* ---------- bumping into things ---------- */
const locOf=(v,x,z)=>{const c=Math.cos(v.a),s=Math.sin(v.a),dx=x-v.x,dz=z-v.z;return[dx*c-dz*s,dx*s+dz*c];},wldOf=(v,x,z)=>{const c=Math.cos(v.a),s=Math.sin(v.a);return[v.x+x*c+z*s,v.z-x*s+z*c];};
const inVeh=(v,x,z,r)=>{const m=VMOD[v.m],R=m.hw+m.hd+r+r;if(Math.abs(v.x-x)>R||Math.abs(v.z-z)>R)return false;const l=locOf(v,x,z);return Math.abs(l[0])<m.hw+r&&Math.abs(l[1])<m.hd+r;};
/* a person cannot walk into a car (but can always walk out of one) */
function vehSolid(x,z,y){for(const v of VEH)if(!v.ghost&&Math.abs(v.y-y)<30&&inVeh(v,x,z,4)&&!inVeh(v,me.x,me.z,3.5))return true;return false;}
/* is the line of sight from a spot on a person to the camera cut by a car? */
function vehHides(L,x,y,z,dx,dy,dz){for(const v of L){const m=VMOD[v.m],c=Math.cos(v.a),s=Math.sin(v.a),X=x-v.x,Z=z-v.z;let o=[X*c-Z*s+m.w/2,y-v.y,X*s+Z*c+m.d/2],d=[dx*c-dz*s,dy,dx*s+dz*c],t0=0,t1=1e9;const S=[m.w,m.h,m.d];
    for(let i=0;i<3;i++){const q=Math.abs(d[i])<1e-6?1e-6:d[i],a=-o[i]/q,b=(S[i]-o[i])/q;t0=Math.max(t0,Math.min(a,b));t1=Math.min(t1,Math.max(a,b));}if(t0>=t1)continue;
    const st=.8/Math.max(Math.abs(d[0]),Math.abs(d[1]),Math.abs(d[2]));for(let t=t0+st*.3;t<t1;t+=st){const a=o[0]+d[0]*t|0,b=o[1]+d[1]*t|0,e=o[2]+d[2]*t|0;if(a>=0&&b>=0&&e>=0&&a<m.w&&b<m.h&&e<m.d&&m.T[a+m.w*(b+m.h*e)])return true;}}return false;}
const EDGE=(()=>{const P=[];for(let z=-23;z<=23;z+=7.66)P.push([-12,z],[12,z]);P.push([-6,23],[0,23],[6,23],[-6,-23],[0,-23],[6,-23]);return P;})();
/* what a car would hit if it stood there: 0 nothing, 1 the world, or the car or person in the way */
let carHits=()=>0;   /* wreck.js */

/* ---------- driving ----------
   Point the stick where you want to go and the car turns that way. Point it straight back and it brakes, then reverses. */
let DRV=null,CUT=null;   /* the car you are in; and a moment when you are not in charge (getting on the bus) */
const newCar=(x,z,a,pal)=>{const v={m:V_CAR,x,z,y:16,a,pal:pal|0,sp:0,ph:0,pit:0,rol:0,lamp:0,car:1};VEH.push(v);return v;};
/* the streets run straight and the camera is turned, so "nearly along the street" is along the street. Right in between you still get a proper diagonal */
const along=a=>{const q=Math.PI/2,b=Math.round(a/q)*q,d=a-b,m=Math.abs(d);return b+Math.sign(d)*(m<.52?0:(m-.52)/(q/2-.52)*q/2);};
let driveStep=()=>{};   /* wreck.js */
/* tarmac, paving, a drive: anywhere that is not a garden */
const SMOOTH=new Set();function roadAt(x,z){if(!SMOOTH.size)for(const n of['Road','Road line','Crossing','Kerb','Paving','Concrete','Brick path']){const it=IT(n);for(const a of[it.ids,it.vars,it.all&&typeof it.all!=='function'?it.all:0])if(a)for(const i of a)SMOOTH.add(baseOf(i));}const id=at(x>>4,0,z>>4);return!!id&&(SMOOTH.has(baseOf(id))||!!M[id].rd);}
function honk(big){if(!AC)return;try{for(const[t,d]of big?[[0,.32]]:[[0,.09],[.14,.16]])for(const f of big?[233,294]:[392,494]){const o=AC.createOscillator(),g=AC.createGain(),q=AC.createBiquadFilter(),n=AC.currentTime+t;o.type='sawtooth';o.frequency.value=f;q.type='lowpass';q.frequency.value=1500;g.gain.setValueAtTime(.0001,n);g.gain.linearRampToValueAtTime(.075,n+.015);g.gain.setValueAtTime(.075,n+d);g.gain.linearRampToValueAtTime(.0001,n+d+.05);o.connect(q);q.connect(g);g.connect(master);o.start(n);o.stop(n+d+.08);}}catch(e){}}
/* a motor: one low note through a soft filter, higher the faster it goes */
let carDoor=()=>{},busDoors=()=>{},busAir=()=>{};   /* sound.js */
let motor=()=>{const o=AC.createOscillator(),o2=AC.createOscillator(),q=AC.createBiquadFilter(),g=AC.createGain();o.type='sawtooth';o2.type='square';q.type='lowpass';q.frequency.value=260;g.gain.value=0;o.connect(q);o2.connect(q);q.connect(g);g.connect(master);o.start();o2.start();return{o,o2,q,g};};
let BENG=null;let setMotor=(m,f,v,q)=>{const n=AC.currentTime;m.o.frequency.setTargetAtTime(f,n,.06);m.o2.frequency.setTargetAtTime(f*.502,n,.06);m.q.frequency.setTargetAtTime(q,n,.08);m.g.gain.setTargetAtTime(v,n,.09);};
function engineOff(m){if(m&&AC)try{m.g.gain.setTargetAtTime(0,AC.currentTime,.12);}catch(e){}}
let thunk=()=>{if(!AC)return;hiss(.07,.3,'lowpass',600);tone('triangle',130,62,.09,.26);};
function getIn(v){if(DRV||CUT||TRIP||mode!=='play')return;audio();carDoor(0);buzz(8);DRV=v;me.off=true;me.walk=false;v.sp=0;v.tv=v.a;v.slip=v.rev=v.boost=v.dT=v.kx=v.kz=v.av=0;v.bk=0;v.shove=0;v.lane=null;v.quiet=1.1;v.yr=v.acc=0;v.rq=-.55;}
/* out on the driver's side if there is room, else the other side, else behind */
function getOut(){const v=DRV;if(!v)return;const m=VMOD[v.m];for(const[a,b]of[[-m.hw-7,4],[m.hw+7,4],[-m.hw-7,-12],[m.hw+7,-12],[0,-m.hd-8],[0,m.hd+8]]){const p=wldOf(v,a,b);if(standOk(p[0],p[1])){me.x=Math.round(p[0]);me.z=Math.round(p[1]);me.y=groundAt(me.x,me.z,18);DRV=null;me.off=false;v.sp=0;v.brake=0;v.yr=v.acc=v.slip=0;v.rq=.5;v.ph|=0;me.hx=Math.sin(v.a);me.hz=Math.cos(v.a);carDoor(1);engineOff(ENGS);if(ENGS)ENGS.p=0;v.rev=v.slip=v.boost=v.dT=0;v.kx=v.kz=0;v.bk=0;v.drift=false;buzz(8);return;}}honk(0);}
const standOk=(x,z)=>{const g=groundAt(x,z,18);if(g<=SEA||g>24)return false;for(const h of[4,12,22])for(const a of[-4,0,4])if(solidW((x+a)|0,g+h,z|0))return false;for(const v of VEH)if(!v.ghost&&inVeh(v,x,z,4.5))return false;return!doorAt(x|0,z|0);};
/* any family car out of the drawer comes alive when you stop building */
function wakeCars(){const at0=new Set(CAR.cells.map(c=>c[3])),seen=new Map();for(let i=0;i<W.length;i++)if(W[i]&&OBJ[i]&&at0.has(baseOf(W[i])))(seen.get(OBJ[i])||seen.set(OBJ[i],[]).get(OBJ[i])).push(i);
  const out=[];for(const cells of seen.values()){let x0=1e9,z0=1e9,y0=1e9;for(const i of cells){x0=Math.min(x0,i%GX);z0=Math.min(z0,(i/GX|0)%GZ);y0=Math.min(y0,i/(GX*GZ)|0);}const ax=Math.min(...CAR.cells.map(c=>c[0])),az=Math.min(...CAR.cells.map(c=>c[2])),ox=(x0-ax-1)*16,oz=(z0-az-1)*16;for(const i of cells){W[i]=0;OBJ[i]=0;out.push(i);}const v=newCar(ox+24,oz+24,0,carPaint++%PAINTS.length);v.y=y0*16;v.home=[v.x,v.z,0];}return out;}
let carPaint=0;

/* ---------- people ---------- */
/* a sheet of somebody: front, back, left, right and eight steps each way */
function sheet(url,then){fetch('island/'+url+'.json?v='+VER_).then(r=>r.json()).then(m=>{const im=new Image();im.onload=()=>{const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0);const S={};let w=0,h=0;for(const k in m){const[a,b,q,r]=m[k];S[k]={w:q,h:r,d:x.getImageData(a,b,q,r).data};w=Math.max(w,q);h=Math.max(h,r);}then(S,w,h);};im.src='island/'+url+'.png?v='+VER_;}).catch(()=>{});}
function person(url,x,z){const p={x,y:16,z,hx:0,hz:1,dir:'front',walk:0,off:true,spr:null,cv:document.createElement('canvas')};p.cv.style.cssText='position:absolute;left:0;top:0;transform-origin:0 0;will-change:transform;pointer-events:none';view.insertBefore(p.cv,pc);p.cx=p.cv.getContext('2d');
  sheet(url,(S,w,h)=>{p.cv.width=w+(w&1);p.cv.height=h+1;p.im=p.cx.createImageData(p.cv.width,p.cv.height);p.spr=S;p.off=!!(p.out||p.away);p.k='';});BODY.push(p);return p;}
/* the way from one spot to another, round whatever is in the way: along the paths rather than the road */
/* (29 Dec 2026) Parkville is big now: when something there changed (a fence got knocked over) the map is gone over a few rows a frame (walkSome), not all at once, which made the car hitch */
let WK=null,WKV=-1,WKR=1;const walkSome=()=>{if(WK&&WKR<GZ-1){walkRows(WKR,Math.min(GZ-1,WKR+8));WKR+=8;}};
function walkMap(){if(WK&&WKV===V3.ver)return WK;WKV=V3.ver;if(PARK&&WK){WKR=1;return WK;}WK=new Uint8Array(GX*GZ);walkRows(1,GZ-1);WKR=GZ;return WK;}
function walkRows(z0,z1){for(let z=z0;z<z1;z++)for(let x=1;x<GX-1;x++){const X=x*16+8,Z=z*16+8,g=groundAt(X,Z,18);let ok=g>SEA&&Math.abs(g-16)<6&&!isDoor(at(x,1,z));if(ok)for(const h of[3,9,16,24])for(const a of[-5,0,5])if(solidW(X+a,g+h,Z)||solidW(X,g+h,Z+a)){ok=false;break;}if(ok){const id=at(x,0,z),r=id&&(M[id].rd===1||baseOf(id)===ID.Road||IT('Road line').ids.includes(baseOf(id)));WK[x+GX*z]=r?6:roadAt(X,Z)?2:3;}else WK[x+GX*z]=0;}}
const WD=new Float32Array(GX*GZ),WP=new Int32Array(GX*GZ);
function wayTo(ax,az,bx,bz){const M_=walkMap(),s=(ax>>4)+GX*(az>>4),e=(bx>>4)+GX*(bz>>4);if(s===e)return[[bx,bz]];const D=WD.fill(1e9),P=WP.fill(-1),K=[0],V=[s],ex=bx>>4,ez=bz>>4;D[s]=0;let best=s,bd=1e9;
  const push=(k,c)=>{let i=K.length;K.push(k);V.push(c);while(i>0){const p=i-1>>1;if(K[p]<=k)break;K[i]=K[p];V[i]=V[p];i=p;}K[i]=k;V[i]=c;},pop=()=>{const c=V[0],k=K.pop(),v=V.pop(),n=K.length;if(n){let i=0;for(;;){let a=2*i+1;if(a>=n)break;if(a+1<n&&K[a+1]<K[a])a++;if(K[a]>=k)break;K[i]=K[a];V[i]=V[a];i=a;}K[i]=k;V[i]=v;}return c;},H=new Uint8Array(GX*GZ);
  while(V.length){const c=pop();if(H[c])continue;H[c]=1;const x=c%GX,z=c/GX|0,d=D[c],far=Math.hypot(x-ex,z-ez);if(far<bd){bd=far;best=c;}if(c===e)break;
    for(const[a,b]of E8){const X=x+a,Z=z+b;if(X<1||Z<1||X>=GX-1||Z>=GZ-1)continue;const n=X+GX*Z;if(H[n]||!M_[n]||(a&&b&&(!M_[x+a+GX*z]||!M_[x+GX*(z+b)])))continue;const v=d+M_[n]*(a&&b?1.42:1);if(v<D[n]){D[n]=v;P[n]=c;push(v+2*Math.hypot(X-ex,Z-ez),n);}}}
  const out=[];for(let c=best;c>=0&&c!==s;c=P[c])out.push([c%GX*16+8,(c/GX|0)*16+8]);out.reverse();if(best===e&&out.length)out[out.length-1]=[bx,bz];return out;}
function walkBody(p,dt,sp){p.walk=0;while(p.way&&p.way.length){const[a,b]=p.way[0],dx=a-p.x,dz=b-p.z,l=Math.hypot(dx,dz);if(l<2){p.way.shift();continue;}const nx=p.x+dx/l*sp*dt,nz=p.z+dz/l*sp*dt;for(const v of VEH)if(!v.ghost&&(inVeh(v,nx,nz,6)&&!inVeh(v,p.x,p.z,6)||inVeh(v,nx,nz,2)&&!inVeh(v,p.x,p.z,2))){p.wait=(p.wait||0)+dt;return;}p.wait=0;p.x=nx;p.z=nz;p.hx=dx/l;p.hz=dz/l;p.walk=1;p.y=TOWN&&!inG(p.x>>4,0,p.z>>4)?16:groundAt(p.x,p.z,18);return;}}
const lookAt=(p,q)=>{const l=Math.hypot(q.x-p.x,q.z-p.z)||1;p.hx=(q.x-p.x)/l;p.hz=(q.z-p.z)/l;};

/* ---------- the bus ----------
   It comes at the start of every hour on the clock, waits, and goes. Where it is comes from the clock alone, so everybody sees the same bus */
const HOUR=2880/24,B_WAIT=20,B_V=120;   /* one hour of the game's day = 120 real seconds */
/* IN PARKVILLE IT STAYS (29 Dec 2026, Chris: "make the bus stay there so people can come back to the town and not have to wait an hour for the next bus"): it waits in a bay beside the road with its
   door open (lane: the road it pulls in from) until you get on. In the town it still comes on the hour */
let BUS=null;const busHeld=b=>PARK&&!b.shut;
function busInit(x,z,lane){BUS={m:V_BUS,x:0,z,bz:z,lane:lane||z,y:16,a:-Math.PI/2,pal:0,sp:0,ph:0,pit:0,rol:0,lamp:1,stop:x,ghost:true,s:PARK?8:0,k:1,door:0};}
const busNow=()=>{const s=(T*24%1)*HOUR;return s>HOUR/2?s-HOUR:s;};
const busAt=s=>{const f=(t,b)=>{const t1=B_V/b;return t<t1?b*t*t/2:B_V*t1/2+(t-t1)*B_V;};return s<0?f(-s,60):s>B_WAIT?-f(s-B_WAIT,45):0;};
const busDoor=()=>wldOf(BUS,30,94-VMOD[V_BUS].d/2);
function busStep(dt){const b=BUS;if(!b)return;const now=busNow();
  /* somebody moved the clock: the bus is wherever the clock says */
  if(!PARK&&!b.ride&&(auto||Math.abs(wrap((now-(b.was??now))/HOUR*Math.PI*2))>.12)){b.s=now;b.k=1;}b.was=now;
  let hold=false;if(!b.ghost&&(b.s<0||b.s>B_WAIT)){const reach=b.s<0&&b.s>-1?14:34;for(const p of BODY)if(!p.off&&ahead(b,p.x,p.z,6,reach))hold=true;for(const v of VEH)if(v!==b)for(const[a,c]of[[-12,-23],[12,-23],[-12,23],[12,23],[0,0]]){const q=wldOf(v,a,c);if(ahead(b,q[0],q[1],2,reach+10))hold=true;}}
  b.heldT=hold?(b.heldT||0)+dt:0;if(b.heldT>1.3&&performance.now()-(b.hk||0)>4500){b.hk=performance.now();honk(1,b);}b.k+=clamp((hold?0:1)-b.k,-dt*5,dt*1.4);
  /* out of sight it falls back in step with the clock */
  if(busHeld(b))b.s=Math.min(8,b.s+dt*b.k);else if(b.ghost&&!b.ride)b.s=now;else b.s+=dt*b.k;
  const x=b.stop+busAt(b.s),gone=x>MX+330||x<-330;if(gone!==b.ghost){b.ghost=gone;const i=VEH.indexOf(b);if(gone&&i>=0)VEH.splice(i,1);else if(!gone&&i<0)VEH.push(b);}
  const ox=b.x;b.x=x;if(b.lane!==b.bz){/* the street it comes along may bend (Parkville): lane is a number, or where the lane is at each x */const f=typeof b.lane==='function'?u=>{let n=0;for(let i=-3;i<=3;i++)n+=b.lane(u+i*16);return n/7;}:()=>b.lane,L=f(x),q=clamp((Math.abs(x-b.stop)-14)/150,0,1),k=q*q*(3-2*q),z=b.bz+(L-b.bz)*k,sl=(L-b.bz)*6*q*(1-q)/150*(x>b.stop?1:-1)+(f(x+16)-f(x-16))/32*k;b.z=z;b.a=Math.atan2(-1,-sl);}const v=gone?0:(ox-x)/Math.max(dt,.004);b.sp=v>400?0:v;b.ph+=b.sp*dt/8;b.pit+=((b.s>-2&&b.s<0?-.012:b.s>B_WAIT&&b.s<B_WAIT+2.6?.01:0)-b.pit)*Math.min(1,dt*6);b.brake=b.s>-2.6&&b.s<B_WAIT;
  const open=b.s>.5&&b.s<B_WAIT-1&&!b.shut;if(open!==!!b.open){b.open=open;b.m=open?V_BUSO:V_BUS;if(!gone)busDoors(b,open);}
  if(b.s>-.15&&!b.psh&&b.s<1){b.psh=1;if(!gone)busAir(b);}if(b.s<-1||b.s>2)b.psh=0;
  if(AC)try{const d=Math.hypot(b.x-me.x,b.z-me.z),lo=gone||busHeld(b)&&b.s>3?0:Math.max(0,1-d/520);if(!BENG&&lo>0)BENG=motor();if(BENG)setMotor(BENG,36+Math.abs(b.sp)*.2,lo*lo*(.03+Math.min(.04,Math.abs(b.sp)*.0003)),170+Math.abs(b.sp)*1.4);}catch(e){}
  /* it never runs you over: you are nudged to the side */
  if(!gone&&!me.off&&inVeh(b,me.x,me.z,3)){const l=locOf(b,me.x,me.z),sd=l[0]>0?1:-1,p=wldOf(b,sd*(VMOD[b.m].hw+4.5),l[1]);me.x=p[0];me.z=p[1];}
  if(!gone&&b.sp>30&&(b.pf=(b.pf||0)-dt)<0){b.pf=.12;const p=wldOf(b,-14,-56);parts.push({x:p[0],y:20,z:p[1],vx:10,vy:8,vz:0,drag:2,l:.9,L:.9,f:.7,c:[210,210,222],s:2,grow:2,soft:1,mix:.4,bias:20});}}
const near=(v,d)=>Math.hypot(v.x-me.x,v.z-me.z)<d;
const ahead=(b,x,z,r,far)=>{const l=locOf(b,x,z),m=VMOD[b.m];return Math.abs(l[0])<m.hw+r&&l[1]>m.hd-10&&l[1]<m.hd+far;};

/* ---------- talking ----------
   The same plate as the subtitles in the game. A tap anywhere says the rest of the line, or goes to the next one */
let TALK=null;const talkEl=document.createElement('div');talkEl.id='talkCap';
function say(who,L,end){audio();const M=TALKF.read?L.map(TALKF.read):null;   /* moods and heavy words: talkbox.js */if(M)L=M.map(q=>q.t);else L=L.map(q=>q.replace(/^\s*\{\w+\}\s*/,'').replace(/\*/g,''));TALK={who,L,M,i:0,end,n:0,t:0};me.walk=false;joy.on=0;joy.x=joy.y=0;nub.style.transform='';sayDraw();}
/* whose face and colour go on the box (talkface.js). You: cut from the outfit you have on. Nobody (a sign, a letter): the plain box */
const sprPic=S=>{const c=document.createElement('canvas');c.width=S.w;c.height=S.h;c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(S.d),S.w,S.h),0,0);return c;};
function whoSays(p){if(!p)return null;const n=p===me?'me':p===AG?'agent':p.name==='pip'?'pipw':p.name;if(TALKF.keys.includes(n))return n;const S=p.spr&&p.spr.front;try{return S?{key:n||'?',img:sprPic(S)}:null;}catch(e){return null;}}
function sayDraw(){const K=TALK;document.body.classList.toggle('talking',!!K);if(!K){talkEl.textContent='';return;}
  if(!K.w||!K.w.isConnected||(K.di!==K.i&&!K.f)){K.di=K.i;K.w=TALKF.make(talkEl,whoSays(K.who),K.M?K.M[K.i]:K.L[K.i]);K.f=!!K.w;if(!K.w){talkEl.textContent='';K.w=document.createElement('span');talkEl.appendChild(K.w);}}
  if(K.M&&K.w.className==='tkw'){TALKF.put(K.w,K.M[K.i],K.n);return;}
  const s=K.w,a=document.createTextNode(K.L[K.i].slice(0,K.n)),b=document.createElement('i');b.textContent=K.L[K.i].slice(K.n);s.textContent='';s.append(a,b);}
function sayStep(dt){const K=TALK;if(!K)return;const l=K.L[K.i];if(K.n<l.length){K.t+=dt;let p=0;while(K.t>(p=K.M?TALKF.pace(K.M[K.i],K.n):.03)&&K.n<l.length){K.t-=p;K.n++;if(K.n%2===0&&l[K.n-1]!==' ')talkTick();}sayDraw();}}
function sayNext(){const K=TALK;if(!K)return;if(K.n<K.L[K.i].length){K.n=K.L[K.i].length;sayDraw();return;}if(++K.i<K.L.length){K.n=0;K.t=0;sayDraw();return;}TALK=null;K.who&&(K.who.done=performance.now());sayDraw();if(K.end)K.end();}
addEventListener('pointerdown',e=>{if(!TALK||e.target.closest&&e.target.closest('.top,#deal'))return;e.stopPropagation();e.preventDefault();audio();sayNext();},true);
addEventListener('keydown',e=>{if(TALK&&(e.key==='Enter'||e.key===' '||e.key==='e')&&!e.repeat){e.stopImmediatePropagation();e.preventDefault();sayNext();}else if(!TALK&&e.key==='e'&&!e.repeat&&ACT_)ACT_.go();},true);

/* ---------- the round button: whatever is close enough to use ---------- */
let ACT_=null;const actB=document.createElement('button');actB.id='act';const actC=document.createElement('canvas');actC.width=actC.height=10;actB.appendChild(actC);
const ACT_ICO={car:['..........','..KKKKKK..','.KLWLLLBK.','.KLLLLBBK.','KKKKKKKKKK','KTRRRRRRrK','KYRRRRRRYK','KRrrrrrrRK','.KKKKKKKK.','.KsK..KsK.'],
  bus:['.KKKKKKKK.','KGYGGGGGgK','KKKKKKKKKK','KLWLLKLLBK','KLLLLKLBBK','KKKKKKKKKK','KGGGGGGGgK','KWGGggGGWK','KKKKKKKKKK','.KsK..KsK.'],
  talk:['.KKKKKKKK.','KWWWWWWWWK','KWWWWWWWWK','KWBBWWBBWK','KWBBWWBBWK','KWWWWWWWWK','KSSSSSSSSK','.KKSSKKKK.','..KSK.....','..KK......'],
  out:['KKKKKK....','KOOOOK.K..','KOOOOK.KK.','KOOOKKKKEK','KOOOKEEEEE','KOOYKEEEEE','KOOOKKKKEK','KOOOOK.KK.','KoooooK.K.','KKKKKK....']};
ACT_ICO.out=['KKKKKK.....'.slice(0,10),'KOOOOKKK..','KOOOOKFEK.','KOOKKKKEEK','KOOKFFFEEK','KOYKEEEEEK','KOOKKKKEEK','KOOOOKEEK.','KooooKKK..','KKKKKK....'];
function actTick(){let a=null;if(!TALK&&!CUT&&!TRIP&&mode==='play'){if(DRV)a=DRV.boat?DRV.out():{ic:'out',go:getOut};else{for(const f of ACTS){if(ROOM&&!f.room)continue;a=f();if(a)break;}
      if(!a&&!ROOM){let bd=15,b=null;for(const v of VEH)if(v.car&&!v.lane&&!v.by){const l=locOf(v,me.x,me.z),m=VMOD[v.m],d=Math.hypot(Math.max(0,Math.abs(l[0])-m.hw),Math.max(0,Math.abs(l[1])-m.hd));if(d<bd){bd=d;b=v;}}if(b)a={ic:'car',go:()=>getIn(b)};}}}
  const k=a?a.ic:'';if(k!==actTick.k){actTick.k=k;actB.classList.toggle('on',!!a);if(a){const x=actC.getContext('2d');x.clearRect(0,0,10,10);rows(x,ACT_ICO[k],UP_,0,0);}}ACT_=a;}
const ACTS=[];actB.onclick=()=>{audio();if(ACT_)ACT_.go();};

/* ---------- every frame, before anything is drawn. Gives back true when the stick is not for walking ---------- */
function actorsStep(dt,jx,jz){if(RUN&&!auto){const q=Math.round(T*192);T=(T+dt/2880)%1;if(Math.round(T*192)!==q)relight();if((actorsStep.c=(actorsStep.c||0)-dt)<0){actorsStep.c=.4;timeEl.value=Math.round(T*1000);clock();}}
  const dark=Ucur.kd<.55?1:0;for(const v of VEH)v.lamp=(v===DRV||v===BUS||v.lane||v.by)&&!v.blind?dark:0;busStep(dt);wreckStep(dt);if(typeof parkStep==='function')parkStep(dt);if(typeof folkStep==='function')folkStep(dt);sayStep(dt);actTick();
  const lock=!!(TALK||CUT);if(DRV){if(mode==='play')driveStep(dt,lock?0:jx,lock?0:jz);return true;}return lock;}
