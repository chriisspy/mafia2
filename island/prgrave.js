/* loose things in 3D (props3.js): the graveyard, the Gravedigger's crypt and the mine (24 Dec 2026) */
{const d=PR3.def;
/* ---------- the Gravedigger ---------- */
const EA=[0x231a16,0x33271f,0x44352a,0x594739,0x6f5c4b],BN=[0x5a5040,0x81765f,0xa89c82,0xc8bca0,0xe6dcc2];
/* a heap of fresh earth, a stone and a knuckle in it */
d('gvmound',21,8,17,(put,C,K)=>{const E=EA.map(h=>C(h)),S=C(0x8e948a),SL=C(0xc4c8bc),B=C(BN[3]);
  for(let x=0;x<21;x++)for(let z=0;z<17;z++){const e=Math.hypot((x-10)/9.6,(z-8)/7.6),n=K.n(x>>1,3,z>>1),h=(1-e*e)*5.4+(n-.5)*2.6*(1-e*.4);if(e>1.02||h<.3)continue;const H=Math.min(7,Math.round(h));for(let y=0;y<=H;y++){const q=K.n(x>>1,y,z>>1);put(x,y,z,y===H?(n>.66?E[4]:n>.25?E[3]:E[2]):q>.6?E[2]:q<.25?E[0]:E[1]);}}
  K.ball(14,3,11,1.7,1.5,1.6,(a,b)=>b>.2?SL:S);K.ball(5,3,12,1.4,1.3,1.4,(a,b)=>b>.2?SL:S);K.line([8,5,12],[11,4,13],.5,B);put(8,6,12,B);});
/* one spadeful of it, in the air */
d('gvclod',10,9,10,(put,C,K)=>{const E=EA.map(h=>C(h)),S=C(0x8e948a),R=C(0x2a1c10);K.ball(4.5,4,4.5,4.4,3.9,4.3,(a,b,c,e,x,y,z)=>{const n=K.n(x>>1,y>>1,z>>1);if(e>.7&&n<.3)return 0;return n>.93?S:b>.4?E[n>.5?4:3]:n<.25?E[1]:b<-.4?E[1]:E[2];});K.line([1,2,4],[0,0,6],.4,R);K.line([7,3,7],[9,1,8],.4,R);});
/* the hands that come up out of the ground: open, and closed round your leg. The left one is the right one turned over */
const hand=(L,shut)=>(put0,C)=>{const B=BN.map(h=>C(h)),D=C(0x2c2420),put=(x,y,z,c)=>put0(L?15-x:x,y,z,c),
  /* one bone: two wide, two thick, knuckles pale, a dark line where it meets the next */
  bone=(x,y0,y1,z,q=0)=>{for(let y=y0;y<=y1;y++){const zz=z+Math.round((y-y0)*q),e=y===y1,k=y===y0;for(let u=0;u<2;u++)for(let v=0;v<2;v++)put(x+u,y,zz+v,k?D:e?B[4]:u?B[2]:B[3]);}};
  for(const x of[4,8])for(let y=0;y<5;y++)for(let u=0;u<2;u++)for(let v=0;v<2;v++)put(x+u,y,3+v,y===4?B[4]:u?B[1]:B[3]);
  for(let x=2;x<13;x++)for(let y=5;y<10;y++){if((x===2||x===12)&&y<7)continue;for(let z=3;z<6;z++)put(x,y,z,y===9?B[4]:(x-2)%3===2&&y>5?D:x>9?B[2]:B[3]);}
  if(!shut){[[2,3],[5,5],[8,4],[11,2]].forEach(([x,l],i)=>{const o=i===0?-1:i===3?1:0;bone(x,10,13,4);bone(x+o,14,13+l,5,.35);});bone(13,7,9,4);bone(14,10,12,5);}
  else{for(const x of[2,5,8,11]){bone(x,10,12,4);for(let z=5;z<11;z++)for(let u=0;u<2;u++){put(x+u,12,z,z===8?D:B[4]);put(x+u,11,z,B[2]);}for(let y=6;y<11;y++)for(let u=0;u<2;u++){put(x+u,y,10,y===9?D:y===6?B[4]:u?B[2]:B[3]);put(x+u,y,9,B[1]);}}bone(13,6,8,5);for(let z=6;z<11;z++)put(13,8,z,B[3]),put(13,7,z,B[2]);}};
for(const[n,L,q]of[['gvhandR',0,0],['gvhandL',1,0],['gvgripR',0,1],['gvgripL',1,1]])d(n,16,20,14,hand(L,q));
/* the earth they tore open: a ring of broken floor */
d('gvtorn',25,5,19,(put,C,K)=>{const E=EA.map(h=>C(h)),S=C(0x5c5a66),SL=C(0x8a8890);for(let i=0;i<13;i++){const a=i/13*6.283,r=1+K.n(i,3,1)*.16,x=12+Math.cos(a)*9.4*r,z=9+Math.sin(a)*6.6*r,h=1.4+K.n(i,5,2)*2.2,st=i%4===1;K.ball(x,0,z,2.3,h,2,(p,q)=>st?(q>.4?SL:S):q>.5?E[4]:q>.1?E[2]:E[1]);}});
/* spikes of bone, as many in a row as stand together: s apart */
for(const s of[5,6])for(let n=1;n<5;n++)d('gvspk'+s+n,s*(n-1)+7,15,7,(put,C,K)=>{const B=BN.map(h=>C(h)),D=C(0x2a1c14),E=C(EA[2]);for(let i=0;i<n;i++){const cx=3+i*s,l=K.n(i,n,s),h=12+(l*3|0),lx=(l-.5)*2,lz=(K.n(i,n,s+3)-.5)*2;for(let y=0;y<h;y++){const t=y/h,r=2.1*(1-t)**.75+.2,X=cx+lx*t*t,Z=3+lz*t*t;for(let z=-2;z<3;z++)for(let x=-2;x<3;x++){if(Math.hypot(x,z)>r)continue;put(Math.round(X+x),y,Math.round(Z+z),y<2?B[0]:t>.8?B[4]:x-z*.4<-.6?B[1]:x+z>.8?B[2]:y%5===3?B[1]:B[3]);}}
    for(const[x,z]of[[-3,0],[3,1],[0,3],[-1,-3]])put(cx+x,0,3+z,K.n(x,i,z)>.5?E:D);}},{pv:[s*(n-1)/2+3.5,0,3.5]});
/* his spade: ash handle, a cross grip, a worn blade. G: gone ghost green, it shines */
const spade=G=>(put,C,K)=>{const g=G?7:0,o=C(G?0x2a7a4a:0x7a5634),ol=C(G?0x3fa868:0x9a7248),u=C(G?0x1c5434:0x3a2a1c),m=C(G?0x9dffb0:0x9aa4b2,g),h=C(G?0xeaffef:0xe8eef4,g),n=C(G?0x2f8a50:0x5a6270);
  for(let y=9;y<24;y++){put(4,y,1,y%5===2?u:ol);put(5,y,1,y%5===2?u:o);put(4,y,2,o);put(5,y,2,u);}for(let x=2;x<8;x++){put(x,24,1,x<4?ol:o);put(x,24,2,o);put(x,25,1,ol);put(x,25,2,u);}
  for(let y=0;y<9;y++){const w=y===0?1:y<2?2:y<3?3:4;for(let x=-w;x<w;x++){const e=x===-w||x===w-1;put(5+x,y,e?2:1,e?n:x===-1||x===0?(y>5?n:h):m);if(!e)put(5+x,y,0,n);}}for(let x=1;x<9;x++)put(x,8,2,n);};
d('gvspade',10,26,3,spade(0),{pv:'mid'});d('gvspadeG',10,26,3,spade(1),{pv:'mid'});
/* broken flagstones: of the crypt's floor */
const flag=i=>(put,C,K)=>{const S=[0x45424a,0x5e5a5e,0x78736f,0x958e85,0xb0a99e].map(h=>C(h)),w=[7,10,13][i],e=[6,8,9][i];for(let x=0;x<w;x++)for(let z=0;z<e;z++){const cut=x+z<K.n(i,2,1)*4||w-x+e-z<2+K.n(i,4,1)*4||x-z>w-2-i;if(cut)continue;for(let y=0;y<4;y++)put(x,y,z,y===3?(x===0||z===0?S[4]:K.n(x>>1,i,z>>1)>.75?S[2]:S[3]):y===0?S[0]:S[1+(K.n(x,y,z)>.6?1:0)]);}};
for(let i=0;i<3;i++)d('gvflag'+i,[7,10,13][i],4,[6,8,9][i],flag(i),{pv:'mid'});
/* the Postman's chain: two links of pale ghost iron, end to end (it runs along z from its own beginning) */
d('gvchain',5,5,10,(put,C)=>{const e=C(0xc8fff0,7),E=C(0x7fd8c0,7),q=C(0x3a7a70);for(let z=0;z<6;z++){const end=z===0||z===5;for(const x of end?[2]:[1,3]){put(x,2,z,end?e:x===1?e:E);}if(end){put(1,2,z,E);put(3,2,z,q);}}for(let z=4;z<10;z++){const end=z===4||z===9;for(const y of end?[2]:[1,3])put(2,y,z,y===3?e:q);if(end){put(2,1,z,q);put(2,3,z,e);}}},{pv:[2.5,2.5,0]});
/* ---------- the mine ---------- */
/* the spikes that come up out of three holes: one block of steel tips, sunk by the game as deep as they are not out yet */
d('mnpop',17,20,9,(put,C)=>{const S=[0x3c4256,0x666e84,0xa4aec2,0xe2e8f2].map(h=>C(h)),W=C(0xffffff);[[-5,17,-1],[0,20,0],[5,17,1]].forEach(([x0,h,l])=>{for(let y=0;y<h;y++){const t=y/h,r=2.1*(1-t)+.2,cx=8+x0+l*1.4*t,cz=4+(l?-.4:.5)*t;for(let z=-2;z<3;z++)for(let x=-2;x<3;x++)if(Math.hypot(x,z)<=r)put(Math.round(cx+x),y,Math.round(cz+z),y>h-3?W:y<3?S[0]:x<0?S[3]:x>0?S[1]:S[2]);}});},{pv:[8.5,0,4.5]});
/* a stone that comes off the roof, point down: grey, the game gives it the level's own colour */
d('mnstal',17,30,17,(put,C,K)=>{const S=[0x4a4650,0x726c78,0x9a94a0,0xc6c0c8].map(h=>C(h));for(let y=0;y<30;y++){const t=y/24,r=t<1?.4+6.4*Math.pow(t,1.15):6.9,bx=Math.sin(y*.45)*.4;for(let z=-8;z<9;z++)for(let x=-8;x<9;x++){const e=Math.hypot(x-bx,z),th=Math.atan2(z,x),n=K.n(Math.round(th*2.2),3,1),rib=.82+.26*n;if(e>r*rib+.2||y>23+K.n(x>>1,7,z>>1)*7)continue;const top=y>22,L=x*-.75+z*.55;put(8+x,y,8+z,y<4?S[3]:e<r*rib-1.2&&!top?S[1]:n<.22?S[0]:top?S[3]:L>r*.3?S[3]:L<-r*.4?S[1]:S[2]);}}},{pv:[8.5,0,8.5]});
/* the signal at a cart tunnel: an iron post, a hood over a round red glass on two sides */
const sig=on=>(put,C,K)=>{const D=C(0x1d1f2c),I=C(0x343a4e),M=C(0x59627a),L=C(0x8f99b0),R=on?C(0xff3a2c,7):C(0x4a2030),W=on?C(0xffd8c0,7):C(0x6c3444);K.lathe(6,5,[[0,4.4,D],[1,4.2,I],[2,3,M]]);for(let y=3;y<20;y++)for(let x=5;x<8;x++)for(let z=4;z<7;z++)put(x,y,z,y===10?L:x===5?L:x===7||z===4?I:M);
  K.box(1,20,2,11,30,8,(x,y,z,e)=>e>1?D:y===30?L:x===1?M:I);K.box(0,31,1,12,32,10,(x,y,z,e)=>y===32?M:I);for(const z of[9,1])for(let y=-4;y<5;y++)for(let x=-4;x<5;x++){const r=Math.hypot(x,y);if(r>4.3)continue;put(6+x,25+y,z,r>3.2?D:x<0&&y>0&&r<2.6?W:R);}};
d('mnsig0',13,33,11,sig(0));d('mnsig1',13,33,11,sig(1));
/* the brass hand lantern (Lily's on the bus, the miner's down the mine): a ring to hold, a warm flame that flickers (two pictures) */
const lan=f=>(put,C,K)=>{const N=C(0x1a1430),D=C(0x8a5f26),b=C(0xc9973f),B=C(0xf0cf78),g=C(0x7a4a1c),y_=C(0xffb84a,7),Y=C(0xffe08a,7),W=C(0xfffbe0,7),br=(x,y,z,q)=>x<-1.6?B:x>1.6||z<-2?D:b;
  K.lathe(4,4,[[0,3.2,N],[1,4.1,D],[2,4.4,br]]);for(let y=3;y<9;y++)K.lathe(4,4,[[y,3.7,(x,h,z,q)=>Math.abs(x)>2.4&&Math.abs(z)>2.4?g:Math.hypot(x,z)<2.6?W:y===3||y===8?y_:Math.min(Math.abs(x),Math.abs(z))<1+(f&&y===7?-.5:0)?W:Y]]);
  K.lathe(4,4,[[9,4.1,br],[10,2.9,br],[11,1.6,D]]);for(let i=0;i<=16;i++){const a=i/16*3.1416;put(Math.round(4+Math.cos(a)*2.4),11+Math.round(Math.sin(a)*3),4,i<7?D:b);}};
d('nxlan0',9,15,9,lan(0));d('nxlan1',9,15,9,lan(1));
d('nxpeb',17,3,13,(put,C,K)=>{const S=[C(0x3a3248),C(0x5a5068),C(0x7c7290)];for(const[x,z,r]of[[1.5,6,1.6],[15,5,1.8],[3,10,1.2],[13.6,9.5,1.3],[4,2,1.2],[12,1.6,1]])K.ball(x,.4,z,r,r*.85,r,(a,b,e)=>b>.45?S[2]:a+e>.5?S[0]:S[1]);});
/* the bride's ring: a gold band standing in the sand, a pale blue stone on it */
d('nxring',11,14,5,(put,C,K)=>{const G=C(0xffd76a),g=C(0xb8842a),L=C(0xfff0a8),n=C(0x7a4a1c),W=C(0xffffff,7),c=C(0x9be8ff,7),e=C(0x4aa8d8);for(let y=0;y<11;y++)for(let x=0;x<11;x++){const r=Math.hypot(x-5,y-5);if(r>5.4||r<3.5)continue;for(let z=1;z<4;z++)if(z===2||r<5&&r>3.9)put(x,y,z,r<4?n:x<4&&y>4?L:y<3||x>8?g:G);}
  for(let y=10;y<14;y++)for(let x=3;x<8;x++)for(let z=0;z<5;z++){const w=[1.2,2.3,2.4,1.4][y-10];if(Math.hypot(x-5,z-2)<=w)put(x,y,z,y===10?g:x<5&&y>11?W:x>6||z<1?e:c);}});
/* a small warm light that floats by itself (two pictures: its tip blows about) */
const wis=f=>(put,C,K)=>{const o=C(0xffb84a,7),Y=C(0xffe08a,7),W=C(0xfffbe0,7);[[.8,o],[2.1,o],[3,Y],[3.3,W],[3,W],[2.3,Y],[1.6,Y],[1,o],[.5,o]].forEach(([r,c],y)=>{const s=y>5?(y-5)*.5*(f?1:-1):0;K.lathe(3+s,3,[[y,r,c]]);});};
d('nxwisp0',7,9,7,wis(0),{pv:'mid'});d('nxwisp1',7,9,7,wis(1),{pv:'mid'});
/* a wink of light: a little star, white (the game gives it its colour) */
for(let n=1;n<4;n++)d('mnglint'+n,n*2+1,n*2+1,n*2+1,(put,C)=>{const W=C(0xffffff,7);for(let i=0;i<=n*2;i++){put(i,n,n,W);put(n,i,n,W);if(n<2)put(n,n,i,W);}},{pv:'mid'});
/* eyes in the dark: one, and one that looks to a side (its pupil) */
d('mneye',2,2,1,(put,C)=>{const W=C(0xffffff,7);for(let i=0;i<4;i++)put(i&1,i>>1,0,W);},{pv:'mid'});d('mndot',1,1,1,(put,C)=>put(0,0,0,C(0xffffff,7)),{pv:'mid'});
}
