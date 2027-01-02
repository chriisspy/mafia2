/* THE GHOST BUS at the town's own bus stop (2 Jan 2027). Chris: "move the midnight bus ... to be in the bus stop at the bottom of the map. So if you go at midnight and the quest is active, then it shows up
   as the ghost bus. And then it takes you to the graveyard."
   His midnight bus in little cubes (../mafia2-art/town3d/make_ghostbus.py), on the road like the yellow one: solid, lit, throwing a shadow, people behind it are hidden.
   The game (w3quest.js, THE GHOST BUS) fetches this file the first time somebody in the town may ride, and says for every picture what the bus is doing: HOST.ghost({x, door, fade, sp, near, hold}).
   Only that player's own page ever hears of it, so nobody else sees it. */
if(HOST)(()=>{const W_=54,H_=52,D_=124,N_=W_*H_*D_,Z_=1136;let B=null,shut=0,open=0,S=null;
  /* the yellow bus stays away while this one is due, unless you are sitting in it or it is standing here already. And when nobody is looking (S.away: you come into the town just now, or are far from the stop) it has left already */
  const bs=busStep;busStep=function(dt){const b=BUS;if(b&&b.ride)b.rt=performance.now();if(S&&S.away&&b&&!b.ghost&&!b.ride&&!(performance.now()-b.rt<30000)){b.ghost=true;const i=VEH.indexOf(b);if(i>=0)VEH.splice(i,1);}/* the one that brought you home from Parkville does not stand here its whole time: it makes room */
    if(S&&S.hold&&b&&!b.ghost&&!b.ride&&busNow()>0&&b.s>.6&&b.s<B_WAIT&&performance.now()-b.rt>3500)b.s=B_WAIT;
    if(S&&S.hold&&b&&b.ghost&&!b.ride){b.s=b.was=busNow();b.k=1;}else bs(dt);if(B){B.lamp=Ucur.kd<.55?1:0;B.ph+=B.sp*dt/8;}};
  /* ---------- the street lamps beside it: a bad bulb, steady, then it stutters, then it is dead for a moment ---------- */
  const LP=[[34,0],[18,4.3]].map(([x,o])=>({x:x*16+8,z:73*16+8,o,c:null,on:true}));
  const lit=(t,o)=>{const p=(t/1000+o)%9,n=Math.floor(t/90),r=(v=>v-Math.floor(v))(Math.sin(n*91.7+o)*43758.5);return p<3?true:p<3.9?r>.45:p<6.4?true:p<6.75?false:p<7.1?r>.5:true;};
  function cells(L){if(L.c)return L.c;L.c=[];const X=L.x>>4,Z=L.z>>4;for(let y=1;y<4;y++){const i=ci(X,y,Z),d=W[i]?dullOf(W[i]):0;if(d&&d!==W[i])L.c.push([i,W[i],d]);}return L.c;}
  function lamp(L,on){if(L.on===on)return;const C=cells(L);if(!C.length||C.some(([i,a,b])=>W[i]!==a&&W[i]!==b))return;L.on=on;V3.patch([L.x-9,16,L.z-9,L.x+9,66,L.z+9,112],()=>{for(const[i,a,b]of C)W[i]=on?a:b;refresh(C.map(q=>q[0]),1);});}
  const ready=(im)=>{const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0);const d=g.getImageData(0,0,im.width,im.height).data,at=k=>d[k*4];
    const vol=o=>{const T=new Uint8Array(N_);let k=o*N_;for(let z=0;z<D_;z++)for(let y=0;y<H_;y++)for(let x=0;x<W_;x++,k++)T[x+W_*(y+H_*z)]=at(k);VMOD.push({w:W_,h:H_,d:D_,T,hw:20,hd:60});return VMOD.length-1;};
    shut=vol(0);open=vol(1);const row=[null];for(let i=1;i<256;i++){const k=N_*2+i*4;row.push(at(k)||at(k+1)||at(k+2)?[at(k),at(k+1),at(k+2),at(k+3)]:null);}VPAL.push(row);VPAL.v=(VPAL.v||0)+1;
    B={m:shut,x:0,y:16,z:Z_,a:-Math.PI/2,pal:VPAL.length-1,sp:0,ph:0,pit:0,rol:0,lamp:1,by:1};
    /* -> is the lamp beside it alight right now */
    HOST.ghost=s=>{const was=S;S=s;const i=VEH.indexOf(B);if(!s||s.x==null){if(i>=0)VEH.splice(i,1);}else{B.x=s.x;B.fade=s.fade>.02?s.fade:0;B.sp=s.sp;B.pit=s.pit||0;B.brake=s.brake?1:0;B.m=s.door?open:shut;if(i<0)VEH.push(B);
        if(H.sfx&&was&&was.x!=null){if(s.door&&!was.door){H.sfx('bus_air',{x:B.x,z:Z_});H.sfx('bus_open',{x:B.x-44,z:Z_});}else if(!s.door&&was.door)H.sfx('bus_shut',{x:B.x-44,z:Z_});}}
      const k=s&&s.near>.05,t=performance.now();let on=true;for(const L of LP){const q=!k||lit(t,L.o);lamp(L,q);if(L===LP[0])on=q;}return on;};
    HOST.ghostHit=(x,z)=>!!B&&VEH.indexOf(B)>=0&&vehHides([B],x,17,z,-yaw.s*tilt.k,1,yaw.c*tilt.k);};
  const H=HOST,im=new Image();im.onload=()=>{try{ready(im);}catch(e){console.warn('ghost bus',e);}};im.onerror=()=>{HOST.ghostBad=1;};im.src='island/ghostbus.png?v='+VER_;})();
