/* loose things in 3D (props3.js): the Crab King's stones and his jewel, the Kraken's wreckage, gulls, the shark, the sea's chests, the Brinekin Lantern, the harpoon */
{const d=PR3.def,cl=(v,a,b)=>v<a?a:v>b?b:v;
/* ---------- the Crab King ---------- */
/* a lump of his roof coming down: dark stone, amethyst grown into it */
const lump=s=>(put,C,K)=>{const T=[0x1c1a2c,0x34324a,0x4a4862,0x7c7a98].map(h=>C(h)),V=[C(0x7a2fc0,7),C(0xaa4cff,7),C(0xeabcff,7)];
  K.ball(9,8,9,7.4,6.2,7.4,(a,b,c,e,x,y,z)=>{const f=Math.max(Math.abs(a*.92+b*.3),Math.abs(b*1.02-c*.3),Math.abs(c*.94+a*.34),Math.abs(a*.62-c*.6+b*.4))+(K.n(x>>2,y>>2,(z>>2)+s*9)-.5)*.2;if(f>.76)return 0;const v=Math.abs(K.n(x>>2,(y>>1)+s*5,z>>2)-.5)<.045&&f>.5;return v?V[0]:b>.42?T[3]:K.n(x>>1,y>>1,z>>1)>.82?T[0]:a+c<-.5?T[1]:b<-.4?T[0]:T[2];});
  for(const[x,y,z,X,Y,Z,l]of[[12,11,12,15,15,14,2.1],[5,9,13,2,12,16,1.7],[8,12,5,7,16,3,1.7],[13,5,7,17,5,6,1.5]])K.line([x,y,z],[X,Y,Z],[l,.5],(t,a,b,c)=>t>.8?V[2]:(a+b+c+s)%4===0?V[2]:t<.3?V[0]:V[1]);};
for(let i=0;i<2;i++)d('cblump'+i,19,18,19,lump(i),{pv:'mid'});
/* the jewel in his brow: cut like the picture, a flat table, eight sides, a point */
d('cbjewel',19,19,19,(put,C,K)=>{const T=[0x4a1290,0x6d1fc2,0x9a3cec,0xc470ff].map(h=>C(h,7)),W=C(0xf6dcff,7),R=y=>y<9?1+y*.86:y<11?8.6:8.6-(y-10)*.95;
  for(let y=0;y<16;y++){const r=R(y);for(let z=-9;z<=9;z++)for(let x=-9;x<=9;x++){let m=-1,f=0,m2=-1;for(let i=0;i<8;i++){const a=i*Math.PI/4+.39,q=x*Math.cos(a)+z*Math.sin(a);if(q>m){m2=m;m=q;f=i;}else if(q>m2)m2=q;}if(m>r)continue;const top=y===15,ed=m-m2<.7&&m>r-1.1;put(9+x,y+1,9+z,top?(m>r-1?W:x-z>2?T[3]:T[2]):y===10&&m>r-1.1?(f&1?W:T[3]):ed?T[3]:y>10?[T[3],T[1],T[2],T[1]][f&3]:[T[2],T[0],T[1],T[0]][f&3]);}}});
/* a star that goes round a dizzy head */
d('cbstar',9,9,3,(put,C)=>{const A=C(0xffd25e,7),B=C(0xd8902e,7),W=C(0xffffff,7);for(let y=-4;y<=4;y++)for(let x=-4;x<=4;x++){const a=Math.atan2(x,y),q=Math.hypot(x,y),r=2+2.6*Math.pow(Math.abs(Math.cos(a*2.5)),1.4);if(q>r)continue;put(4+x,4+y,1,q<1.5?W:A);if(q<r-.9){put(4+x,4+y,0,B);put(4+x,4+y,2,A);}}},{pv:'mid'});
/* ---------- birds of the sea: sitting, wings up, wings level, wings down ---------- */
const gull=k=>(put,C,K)=>{const W=C(0xf4f4ee),S=C(0xc9ccd6),G=C(0x9a9aac),D=C(0x747486),B=C(0x2c2740),Y=C(0xf0b232),R=C(0xd86a3a),E=C(0x1a1626),fly=k>0;
  K.ball(12,5,9,2.5,2.2,4.3,(a,b,c)=>b>.35&&!fly?S:b<-.45?S:W);for(let i=0;i<4;i++)for(let x=-1;x<2;x++)put(12+x,5+(fly?0:i>>1),5-i,i===3?S:W);
  K.ball(12,fly?6:8.4,fly?13.6:12.6,1.9,1.8,1.9,(a,b)=>W);const hy=fly?6:8,hz=fly?15:14;if(!fly)K.ball(12,7,11,1.7,1.7,1.7,W);put(12,hy,hz+1,Y);put(12,hy,hz+2,Y);put(12,hy-1,hz+2,R);put(10,hy+1,hz-1,E);put(14,hy+1,hz-1,E);
  if(!fly){for(const s of[-1,1])for(let z=2;z<13;z++)for(let y=4;y<8;y++){if(z-2<(7-y)*1.1)continue;put(12+s*3,y,z,z<5?B:y===7?S:G);}for(const x of[11,13]){put(x,2,9,R);put(x,1,9,R);put(x,0,9,R);put(x,0,10,R);}}
  else for(const s of[-1,1])for(let i=0;i<10;i++){const y=k===1?6+(i<5?i*.9:4.5+(i-5)*.35)|0:k===2?6+(i<5?i*.25:1-(i-5)*.2)|0:6-(i<4?0:(i-3)*.55)|0,z0=6+(i>5?(i-5)*.5|0:0),z1=12-(i>6?(i-6)*.8|0:i<1?1:0);for(let z=z0;z<z1;z++)put(12+s*(2+i),y,z,i>7?B:z===z1-1?W:z===z0?D:i>5&&z<z0+2?B:G);}};
['gull','gullUp','gullMid','gullDn'].forEach((n,k)=>d(n,25,14,19,gull(k),k?{pv:[12.5,6,9.5]}:{}));
/* ---------- the shark: its back and fin; and jaws up out of the water ---------- */
const SHK=(C)=>[0x2a3450,0x3d4c6e,0x54668c,0x7488ad,0xb8c4d4].map(h=>C(h));
d('shark',19,26,46,(put,C,K)=>{const T=SHK(C),G=C(0x1c1a2c);K.ball(9,8,24,5.4,5.2,20,(a,b,c,e,x,y,z)=>b<-.25?T[4]:b>.5?(K.n(x,y>>1,z>>2)>.75?T[2]:T[1]):K.n(x>>1,y,z>>2)>.7?T[1]:T[0]);
  for(let y=0;y<14;y++){const z0=17+y*.12-(y>9?(y-9)*.3:0),z1=30-y*1.0;for(let z=Math.ceil(z0-y*.35);z<=z1-0;z++)for(let x=-1;x<=1;x++){if(x&&y>8)continue;if(x&&(z<z0+1||z>z1-2))continue;put(9+x,12+y,z,z>z1-2?T[3]:x?T[2]:y>10?T[2]:T[1]);}}
  for(let y=-6;y<=9;y++){const c=5-Math.abs(y)*.45;for(let z=Math.floor(c-2);z<=c+1.5;z++)if(z>=0)put(9,9+y,z,y>5?T[2]:T[1]);}
  for(const s of[-1,1]){for(let i=0;i<5;i++)for(let z=26-i;z<32-i*1.7;z++)put(9+s*(5+i),6-(i>>1),z|0,i>3?T[0]:T[1]);put(9+s*4,10,38,G);put(9+s*4,9,34,T[0]);put(9+s*5,8,33,T[0]);put(9+s*5,8,31,T[0]);}},{pv:[9.5,13,23]});
d('sharkBite',19,30,26,(put,C,K)=>{const T=SHK(C),M=C(0x9a2438),M2=C(0x5a1424),W=C(0xfffaf0),G=C(0x1c1a2c);
  for(let y=0;y<16;y++){const r=6.6-Math.max(0,y-9)*.12;for(let z=-7;z<=7;z++)for(let x=-7;x<=7;x++){const q=Math.hypot(x,z*.95);if(q>r)continue;put(9+x,y,11+z,z>r*.45?T[4]:z>r*.2?T[3]:K.n(x>>1,y,z>>1)>.7?T[1]:T[0]);}}
  for(let i=0;i<13;i++){const w=6.4-i*.36;for(let x=-Math.floor(w);x<=w;x++)for(let k=0;k<4;k++){put(9+x,15+i,6+(i*.55|0)+k,k===3?(Math.abs(x)>w-1.4?((i+x)&1?W:M):M2):k===0&&Math.abs(x)<w-1?T[2]:T[1]);}}
  for(let i=0;i<8;i++){const w=5.6-i*.5;for(let x=-Math.floor(w);x<=w;x++)for(let k=0;k<3;k++)put(9+x,14+(i*.75|0)+k,15+i,k===2?(Math.abs(x)>w-1.4||i===7?((i+x)&1?W:M):M):T[4]);}
  for(const s of[-1,1]){put(9+s*5,20,9,G);put(9+s*5,21,9,W);for(let i=0;i<4;i++)for(let y=2;y<7-i;y++)put(9+s*(7+i),y+(i>>1),11,T[1]);}});
/* ---------- the chests on the islands: gold bands, a lock; open, with what is in it ---------- */
const chest=o=>(put,C,K)=>{const B=[0x6b482e,0x8a5a2e,0xa8602c,0xc98a4a].map(h=>C(h)),Y=C(0xffd25e),Y2=C(0xd8902e),YH=C(0xfff6cf,7),Y7=C(0xffd25e,7),D=C(0x3a2418),z0=o?8:2;
  K.box(1,0,z0,20,8,z0+12,(x,y,z,e)=>{const bx=x-1,band=bx<2||bx>17||bx===5||bx===14||y===0,out=x===1||x===20||z===z0||z===z0+12;if(!out&&y>0){if(o&&y>5)return K.n(x,z,y)>.8?YH:K.n(x>>1,z>>1,y)>.45?Y7:Y2;return o?Y2:0;}if(y===8)return Y;if(band)return e>1?Y:Y2;return y%3===2?D:K.pick([B[1],B[2],B[3]],bx,y/3|0,z,1);});
  const lid=(put2)=>{for(let x=0;x<22;x++)for(let a=0;a<13;a++){const h=Math.round(Math.sin(a/12*Math.PI)*5.4);for(let y=0;y<=h;y++){const ed=y>=h-1||a===0||a===12||x===0||x===21;if(!ed)continue;const band=x<2||x>19||x===6||x===15;put2(x,y,a,band?(y>3?Y:Y2):y===h?B[3]:a%3===2?D:B[y>2?2:1]);}}};
  if(!o)lid((x,y,a,c)=>put(x,9+y,z0+a,c));else lid((x,y,a,c)=>put(x,8+a,z0-1-y,c));
  for(let y=5;y<9;y++)for(let x=9;x<13;x++)put(x,y,z0+13,y===6&&(x===10||x===11)?D:y===8?YH:Y);};
d('schest',22,16,17,chest(0));d('schestO',22,24,23,chest(1),{pv:[11,0,14]});
d('goldcoin',8,8,3,(put,C)=>{const Y=C(0xffd25e,7),D=C(0xd8902e,7),H=C(0xfff6cf,7);for(let y=0;y<8;y++)for(let x=0;x<8;x++){const q=Math.hypot(x-3.5,y-3.5);if(q>4)continue;for(let z=0;z<3;z++)put(x,y,z,q>3?(y>4?H:Y):z===1?D:x===3&&y>1&&y<6?D:x+y<6?Y:H);}},{pv:'mid'});
/* ---------- wreckage: what the sea and the kraken left of her ---------- */
const WD=C=>[0x6b482e,0x7a5436,0x8c6240,0x996d48,0xb08558].map(h=>C(h)),DK=C=>C(0x4a3022);
const board=(put,C,K,x0,x1,y,z0,z1,s,ax)=>{const W=WD(C),D=DK(C);for(let z=z0;z<=z1;z++){const a=x0+(K.n(z,s,1)*4|0),b=x1-(K.n(z,s,2)*4|0);for(let x=a;x<=b;x++)for(let q=0;q<2;q++){const g=K.n(x>>3,z,s),c=q===0?W[0]:z===z1||z===z0?W[1]:x===a||x===b?W[4]:g>.72?D:g>.45?W[3]:W[2];ax?put(z,y+q,x,c):put(x,y+q,z,c);}}};
d('wplank',48,5,11,(put,C,K)=>{board(put,C,K,0,47,1,1,9,3);const N=C(0x3a3a48);for(const x of[8,38]){put(x,3,3,N);put(x,3,7,N);}},{pv:'mid'});
d('wraft',30,7,28,(put,C,K)=>{for(let i=0;i<4;i++)board(put,C,K,(i*5)%3,27+(i*7)%3,2,i*7,i*7+5,i+5);board(put,C,K,0,27,4,6,9,11,1);board(put,C,K,0,27,4,20,23,12,1);const N=C(0x7a7a8c);for(let i=0;i<4;i++)for(const x of[8,21])put(x,6,i*7+3,N);},{pv:'mid'});
d('wmast',46,20,20,(put,C,K)=>{const W=WD(C),D=DK(C),S=[0xb0a488,0xcfc4a4,0xe8dcc0].map(h=>C(h)),R=C(0xb88a58);for(let x=0;x<46;x++)for(let y=-4;y<=4;y++)for(let z=-4;z<=4;z++){const r=3.6-(x>40?(x-40)*.3*K.n(y,z,4):0),q=Math.hypot(y,z);if(q>r)continue;put(x,14+y,6+z,x<1||x>44?W[4]:(x===12||x===13||x===30||x===31)&&q>r-1.2?R:y>1.5?W[3]:K.n(x>>2,y,z)>.75?D:y<-1?W[0]:W[2]);}
  for(let x=14;x<30;x++){const l=9+K.n(x>>1,3,3)*7|0;for(let z=0;z<l;z++){const y=Math.max(9,17-z)|0;put(x,y-(z>8?1:0),9+z,(x+z)%7===0?S[0]:z%5===4?S[1]:S[2]);if(z<7)put(x,y-1,9+z,S[0]);}}},{pv:[23,13,8]});
d('wbarrel',30,23,23,(put,C,K)=>{const W=WD(C),D=DK(C),I=[C(0x565666),C(0x747486),C(0x9a9aac)];for(let x=0;x<30;x++){const u=(x-14.5)/14.5,r=10.8-u*u*3;for(let y=-11;y<=11;y++)for(let z=-11;z<=11;z++){const q=Math.hypot(y,z);if(q>r)continue;const cap=x<1||x>28;if(!cap&&q<r-1.6){if(x>1&&x<28)continue;}const band=x===4||x===5||x===6||x===23||x===24||x===25,a=Math.atan2(z,y),st=Math.abs(((a+7)*3.2)%1);put(x,11+y,11+z,cap?(q>r-1.6?W[4]:(z+11)%4===0?D:W[1]):band?(y>5?I[2]:y>-3?I[1]:I[0]):st<.16?D:y>5?W[3+(K.n(x>>2,a*3|0,2)>.6?1:0)]:y<-4?W[0]:W[1+(K.n(x>>2,a*3|0,1)*2|0)]);}}},{pv:'mid'});
d('wrope',26,9,26,(put,C,K)=>{const R=[0x8a6240,0xb88a58,0xd8b078].map(h=>C(h));for(let l=0;l<3;l++)for(let i=0;i<220;i++){const a=i/220*6.2832,r=9.4-(l&1)*.7+Math.sin(a*2+l)*.6,x=12.5+Math.cos(a)*r,z=12.5+Math.sin(a)*r;for(let y=0;y<3;y++)for(let k=-1;k<=1;k++){if(k&&y===2&&k>0)continue;put(Math.round(x+Math.cos(a)*k),l*2+y,Math.round(z+Math.sin(a)*k),(i>>2)%3===0?R[0]:y===2?R[2]:R[1]);}}for(let i=0;i<9;i++)for(let y=0;y<2;y++)put(22+(i>>2),y,17+i>25?25:17+i,R[1+(i&1)]);});
d('wlamp',13,23,13,(put,C,K)=>{const I=[0x3a3a48,0x565666,0x747486,0x9a9aac].map(h=>C(h)),G=C(0xb8d8e0),GD=C(0x6f8a98),B=C(0x4a3022);K.lathe(6,6,[[0,5.4,I[1]],[1,5.4,I[2]],[2,4.6,I[1]]]);for(let y=3;y<13;y++)for(let i=0;i<4;i++){const a=i*Math.PI/2+.78;put(Math.round(6+Math.cos(a)*4.4),y,Math.round(6+Math.sin(a)*4.4),I[2]);}
  for(let y=3;y<13;y++)for(let i=0;i<24;i++){const a=i/24*6.283;if(K.n(i>>1,y>>1,4)>(y<6?.8:.34))continue;put(Math.round(6+Math.cos(a)*3.6),y,Math.round(6+Math.sin(a)*3.6),i%5===0?G:GD);}put(6,3,6,B);put(6,4,6,B);K.lathe(6,6,[[13,5.2,I[1]],[14,4.6,I[2]],[15,3.4,I[2]],[16,2.2,I[3]],[17,1.2,I[2]]]);for(const[x,y]of[[4,18],[4,19],[5,20],[6,20],[7,20],[8,19],[8,18]])put(x,y,6,I[3]);});
d('whull',36,28,9,(put,C,K)=>{const W=WD(C),D=DK(C),I=[C(0x565666),C(0x747486),C(0x9a9aac)];for(let y=0;y<26;y++){const a=2+(K.n(y>>2,1,1)*4|0)+(y<8?(8-y)*.5|0:0),b=33-(K.n(y>>2,2,2)*5|0)-(y<8?(8-y)*.9|0:0),bz=Math.round(3*Math.sin(y/26*1.6));for(let x=a;x<=b;x++)for(let z=0;z<3;z++)put(x,y,1+bz+z,y%5===4?D:x===a||x===b?W[4]:z===2?K.pick([W[2],W[3],W[1]],x,y/5|0,1,2):W[0]);}
  for(let y=2;y<28;y++){const bz=Math.round(3*Math.sin(Math.min(25,y)/26*1.6));for(let x=20;x<25;x++)put(x,y,4+bz,y%6===3&&x===22?I[2]:x===20?I[0]:I[1]);}for(let x=2;x<33;x++)for(let z=0;z<5;z++)if(K.n(x>>2,5,5)<.86)put(x,26,3+z,z===4?I[2]:I[1]);},{pv:[18,12,5]});
d('wrail',38,4,13,(put,C,K)=>{board(put,C,K,0,37,1,0,2,21);board(put,C,K,0,37,1,10,12,22);const W=WD(C);for(let i=0;i<6;i++)for(let z=1;z<12;z++)for(let x=0;x<2;x++)put(4+i*6+x,x?2:1,z,x?W[3]:W[1]);});
d('wwheel',30,16,5,(put,C,K)=>{const W=WD(C),D=DK(C),Y=C(0xd8902e);for(let y=0;y<16;y++)for(let x=-15;x<15;x++){const q=Math.hypot(x+.5,y),a=Math.atan2(y,x+.5)/Math.PI*8,sp=Math.abs(a-Math.round(a))*q*.39;for(let z=1;z<4;z++){let c=0;if(q>8.4&&q<11.6)c=q>10.6?W[3]:q<9.2?W[0]:W[2];else if(sp<.8&&q<15)c=q>11?W[4]:W[1];else if(q<3.2)c=z===3?Y:D;if(c)put(15+x,y,z,c);}}});
d('wstack',36,9,26,(put,C,K)=>{for(let i=0;i<3;i++)board(put,C,K,i*3,28+i*2,0,i*8,i*8+6,31+i);for(let i=0;i<2;i++)board(put,C,K,2+i*4,33,2,3+i*9,9+i*9,35+i);board(put,C,K,4,30,4,8,14,39);});
/* ---------- on her deck, in the kraken's grip ---------- */
/* a hole stamped through her planks: dark inside, the ends of the boards torn up round it */
d('khole',17,9,17,(put,C,K)=>{const D=C(0x0d0a1c),D2=C(0x241814),W=WD(C),P=C(0xe8c078);for(let z=0;z<17;z++)for(let x=0;x<17;x++){const q=Math.hypot(x-8,(z-8)*1.15),a=Math.atan2(z-8,x-8),r=5.4+K.n(a*3+9|0,1,7)*2;if(q<r)put(x,0,z,q>r-1.4?D2:D);}
  for(let i=0;i<9;i++){const a=i/9*6.283+K.n(i,2,3)*.5,h=3+K.n(i,4,4)*5,r=5.6;K.line([8+Math.cos(a)*r,0,8+Math.sin(a)*r],[8+Math.cos(a)*(r+1.8),h,8+Math.sin(a)*(r+1.8)],[1,.5],t=>t>.82?P:t>.4?W[3]:W[1]);}});
/* where a blow is coming: a red ring on the planks (nine wide each way) and what fills it */
d('kring',21,3,21,(put,C)=>{const R=C(0xff5a46,7),O=C(0xfff2dc,7),D=C(0xff3a2e,7);for(let z=0;z<21;z++)for(let x=0;x<21;x++){const q=Math.hypot(x-10,z-10);if(q>10.2||q<7.6)continue;put(x,0,z,q>9.4?D:q>8.3?O:R);if(q<=9.4&&q>8.3){put(x,1,z,O);put(x,2,z,O);}}});
d('kfill',21,1,21,(put,C)=>{const R=C(0xff4a3a,7),D=C(0xe0202a,7);for(let z=0;z<21;z++)for(let x=0;x<21;x++){const q=Math.hypot(x-10,z-10);if(q>10)continue;if(q<8.6&&(x+z)&1)continue;put(x,0,z,q>8.6?R:D);}});
/* sea water lying on the planks */
d('kpool',31,1,31,(put,C,K)=>{const A=C(0x2e689e),B=C(0x4a8cc0),H=C(0xbfe4f2);for(let z=0;z<31;z++)for(let x=0;x<31;x++){const a=Math.atan2(z-15,x-15),q=Math.hypot(x-15,z-15),r=11.5+Math.sin(a*3+1)*1.7+Math.sin(a*5)*1.3;if(q>r)continue;put(x,0,z,q>r-1.1?H:q>r-2.4?B:K.n(x>>2,z>>1,5)>.8?B:K.n(x>>2,z,8)>.93?H:A);}});
/* a crack in the boards, one step of it */
d('kcrack',3,2,8,(put,C)=>{const D=C(0x0d0a1c),P=C(0xe8c078);for(let z=0;z<8;z++){put(z>4?2:1,0,z,D);put(z>4?2:1,1,z,D);if(z%4===1)put(0,1,z,P);}},{pv:[1.5,1,0]});
/* a whole crack, from where the blow landed outward */
d('kcrackL',13,2,20,(put,C,K)=>{const D=C(0x0d0a1c),D2=C(0x2c1a18),P=C(0xe8c078);let x=6;for(let z=0;z<20;z++){if(z%3===2)x+=K.n(z,3,5)>.5?1:-1;x=Math.max(3,Math.min(9,x));for(let y=0;y<2;y++){put(x,y,z,D);if(z<12)put(x+1,y,z,z<7?D:D2);}if(z%4===1)put(x-1,1,z,P);if(z===8)for(let i=1;i<5;i++)for(let y=0;y<2;y++)put(x+1+i,y,z+(i>>1),i<4?D:D2);if(z===13)for(let i=1;i<4;i++)for(let y=0;y<2;y++)put(x-i,y,z+(i>>1),i<3?D:D2);}},{pv:[6.5,1,0]});
/* a ball out of her guns */
d('kball',7,7,7,(put,C,K)=>K.ball(3,3,3,3.4,3.4,3.4,(a,b,c)=>b>.5&&a<.1?C(0x9a9aac):b>0?C(0x565666):C(0x2a2838)),{pv:'mid'});
/* ---------- the Brinekin Lantern: green old copper, iron posts, violet fire behind glass ---------- */
d('brlamp',15,25,15,(put,C,K)=>{const G=[0x3f6a30,0x5a9a36,0x8fd14f].map(h=>C(h)),S=[0x4a5a6c,0x6f8a98,0xb8d8e0].map(h=>C(h)),P=C(0xb45cf0,7),Q=C(0xf0c8ff,7),V=C(0x7a2fc0,7);
  const met=(x,y,z,q)=>q>.7&&K.n(x>>1,y,z>>1)>.6?G[1]:q>.85&&K.n(x,y,z)>.8?G[2]:x+z<0?S[2]:x+z>6?S[0]:S[1];K.lathe(7,7,[[0,6.8,met],[1,6.8,met],[2,6,met],[3,5.4,S[0]]]);
  K.lathe(7,7,Array.from({length:11},(_,i)=>[4+i,4.5-Math.abs(i-5)*.08,(x,y,z,q)=>q<.72?0:(K.n(x+20>>1,(y>>1),z+20>>1)>.55?Q:P)]));for(let y=4;y<15;y++)K.lathe(7,7,[[y,2.2-Math.abs(y-8)*.14,(x,Y_,z)=>y<11?Q:P]]);
  for(let i=0;i<6;i++){const a=i*Math.PI/3+.26;for(let y=4;y<15;y++)put(Math.round(7+Math.cos(a)*5.1),y,Math.round(7+Math.sin(a)*5.1),y%5===0?S[2]:S[0]);}
  K.lathe(7,7,[[9,5.5,(x,y,z,q)=>q>.9?S[1]:0],[15,6.4,met],[16,6.8,met],[17,5.6,(x,y,z,q)=>K.n(x>>1,y,z)>.4?G[1]:G[2]],[18,4.2,(x,y,z)=>x+z<0?G[2]:G[1]],[19,2.8,G[1]],[20,1.6,S[1]]]);for(const[x,y]of[[5,21],[5,22],[6,23],[7,24],[8,23],[9,22],[9,21]])put(x,y,7,S[2]);});
/* the pearl that lights your way down there */
d('brpearl',9,9,9,(put,C,K)=>K.ball(4,4,4,4.3,4.3,4.3,(a,b,c)=>b>.45&&a<-.05?C(0xffffff,7):b<-.45||a>.6?C(0xc8a8f0,7):C(0xf2e6ff,7)),{pv:'mid'});
/* the harpoon out of her bow gun: it flies point first (+z) */
d('harpoon',9,9,34,(put,C,K)=>{const W=WD(C),I=[C(0x565666),C(0x9a9aac),C(0xd6dbe6)];K.line([4,4,0],[4,4,22],1.1,(t,x,y,z)=>z%7===0?W[0]:y>4?W[4]:W[2]);K.line([4,4,20],[4,4,33],[1.6,.5],(t,x,y)=>y>4?I[2]:t<.2?I[0]:I[1]);for(const[x,y]of[[1,0],[-1,0],[0,1],[0,-1]])for(let i=1;i<4;i++)put(4+x*i,4+y*i,30-i*2,I[2]),put(4+x*i,4+y*i,29-i*2,I[0]);},{pv:[4.5,4.5,30]});
/* what the lost crew left behind, catching the light */
d('glint',9,9,9,(put,C)=>{const W=C(0xffffff,7),Y=C(0xfff2a8,7);for(let i=-4;i<=4;i++){put(4+i,4,4,Math.abs(i)<2?W:Y);put(4,4+i,4,Math.abs(i)<2?W:Y);put(4,4,4+i,Math.abs(i)<2?W:Y);}},{pv:'mid'});
}
