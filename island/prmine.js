/* THE BOTTOM OF THE MINE IN 3D (24 Dec 2026): the Gold Hoarder's royal chest, the coins round it, his broken crown, the kingstone, the little gold chest for a cabin. How it works: props3.js; who asks for them: p3d.js.
   THE CHEST: 'goldchest' (full) or 'goldchestE' (looted) = the box, its foot in the middle of its bottom. 'goldchestlid': k 0 = shut .. 1 = wide open, at the same spot x, y, the chest turned by a:
     const q = 1.9 * k, S = 27 * Math.cos(q) - 13; P3.prop('goldchestlid', x, y, 22, {a, pit: -q, off: [S * Math.sin(a), 27 * Math.sin(q), S * Math.cos(a)]})
   (its foot is its front edge, not its hinge: things are put in order by their foot, so a shut lid lies over the gold and an open one stands behind it) */
(()=>{const d=PR3.def,h2=(x,y,z,s=0)=>hs(x+s*17,y+s*5,z+s*29);
/* dark royal wood, iron, gold, the red cloth inside, gems. Few tones, used by all of them */
const tones=C=>({W:[0x2c1a1e,0x4a2a22,0x5c3a28,0x7a4e32].map(h=>C(h)),I:[0x2a2838,0x3a3a48,0x565666,0x7a7a8c].map(h=>C(h)),G:[0x7a4a18,0xa86a1c,0xe0a02e,0xffd25e,0xfff2b8].map(h=>C(h)),V:[0x4a1020,0x7a1c30,0xa62a3c].map(h=>C(h)),D:C(0x1a1220),
  R:[0x8f1a2a,0xe23b4e,0xffa8a2].map(h=>C(h)),B:[0x1f4f96,0x2f86c4,0x9fe6ff].map(h=>C(h)),E:[0x12683a,0x2fb36a,0xa5f7bf].map(h=>C(h))});
/* a cut gem, light in its top left corner */
const gem=(put,x,y,z,P,r=1)=>{for(let b=-r;b<=r;b++)for(let a=-r;a<=r;a++){if(r>1&&Math.abs(a)+Math.abs(b)>r+1)continue;put(x+a,y+b,z,a-b<-(r-1)-.5&&b>=0?P[2]:a-b>0?P[0]:P[1]);}};
/* one coin lying down (tipped a little by n) */
const coin=(put,G,x,y,z,r,n)=>{const R=Math.ceil(r),tx=((n*7|0)%3-1)*.34,tz=((n*31|0)%3-1)*.34;for(let b=-R;b<=R;b++)for(let a=-R;a<=R;a++){const q=Math.hypot(a,b);if(q>r)continue;const Y=Math.round(y+a*tx+b*tz);put(x+a,Y,z+b,q>r-.95?(a+b<-2?G[4]:a+b<0?G[3]:G[2]):q<.8?G[1]:G[3]);put(x+a,Y-1,z+b,q>r-.95?G[1]:G[0]);}};
/* one standing on its edge */
const edge=(put,G,x,y,z,r)=>{for(let b=-3;b<=3;b++)for(let a=-3;a<=3;a++){const q=Math.hypot(a,b);if(q>r)continue;put(x+a,y+b,z,q>r-1?(b>0?G[4]:G[2]):q<1?G[1]:G[3]);put(x+a,y+b,z-1,G[1]);}};
/* gold that lies heaped: ht(x, z) = how high, then coins strewn over it */
const heap=(put,C,G,x0,x1,z0,z1,y0,ht,n,s)=>{for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++){const H=ht(x,z);for(let y=y0;y<=H;y++){const v=h2(x>>1,y,z>>1,s);put(x,y,z,y<H-2?G[0]:v>.7?G[3]:v>.3?G[2]:G[1]);}}
  for(let i=0;i<n;i++){const x=x0+2+Math.floor(h2(i,1,2,s)*(x1-x0-3)),z=z0+2+Math.floor(h2(i,2,3,s)*(z1-z0-3)),H=ht(x,z);if(H<y0)continue;coin(put,G,x,Math.round(H)+1,z,h2(i,3,1,s)>.5?2.5:2.1,h2(i,4,4,s)*9);}};
/* ---------- the royal chest: 46 wide, 31 deep, the box 22 high ---------- */
const BX0=2,BX1=43,BZ0=2,BZ1=27,BH=21,bandAt=x=>x>=11&&x<=14||x>=31&&x<=34;
/* a plank's own look: long grain, a dark seam, a worn light edge */
const plank=(T,u,v,s)=>{const r=v%6;if(r===0)return T.W[0];const g=h2(u>>3,v,s,3);return r===5?T.W[3]:h2(u>>4,v/6|0,s,5)>.985?T.W[0]:g>.8?T.W[1]:g>.34?T.W[2]:T.W[1+(r===4?1:0)];};
const box_=full=>(put,C,K)=>{const T=tones(C),G=T.G,I=T.I;
  for(let y=1;y<=BH;y++)for(let z=BZ0;z<=BZ1;z++)for(let x=BX0;x<=BX1;x++){const o=Math.min(x-BX0,BX1-x,z-BZ0,BZ1-z);
    if(o>2){if(y<=3)put(x,y,z,y===3?(z%5===0?T.V[0]:h2(x>>2,1,z>>1)>.7?T.V[1]:T.V[0]):T.W[1]);continue;}
    if(o===2){put(x,y,z,y>=BH-1?G[2]:y%5===2&&(x+z)%6===0?G[1]:(x+z)%6<1?T.V[0]:h2(x,y>>1,z)>.75?T.V[2]:T.V[1]);continue;}
    const sd=x-BX0<2||BX1-x<2,u=sd?z:x;put(x,y,z,o===1?T.W[1]:plank(T,u,y-1,sd?2:1));}
  /* iron round it, studs in it; a gold foot and a gold lip */
  const iron=(x,y,z,e,st)=>put(x,y,z,st?G[4]:e?I[1]:h2(x>>1,y>>1,z>>1)>.72?I[3]:I[2]);
  for(let y=1;y<BH-1;y++)for(const[a,b]of[[11,14],[31,34]])for(let x=a;x<=b;x++){const st=(x===a+1||x===a+2)&&(y%6===3||y%6===4);iron(x,y,BZ1+1,x===a||x===b,st&&y%6===4);iron(x,y,BZ0-1,x===a||x===b,st&&y%6===4);if(st)put(x,y,BZ1+2,y%6===4&&x===a+1?G[4]:y%6===4?G[3]:G[1]);}
  for(let y=1;y<BH-1;y++)for(const s of[0,1])for(let z=12;z<=17;z++)iron(s?BX1+1:BX0-1,y,z,z===12||z===17,0);
  const lip=(y,t)=>{for(let z=BZ0-1;z<=BZ1+1;z++)for(let x=BX0-1;x<=BX1+1;x++){const o=Math.min(x-BX0,BX1-x,z-BZ0,BZ1-z);if(o>(y>=BH?2:-1))continue;put(x,y,z,t(x,z,o));}};
  lip(BH,(x,z,o)=>o===2?G[1]:o<0?G[3]:G[(x+z)%9===0?4:3]);lip(BH-1,(x,z)=>(x+z)%4===0?G[1]:G[2]);lip(1,()=>G[1]);lip(2,(x,z)=>(x+z)%7===0?G[4]:G[3]);lip(3,()=>G[1]);
  /* gold corners with a flower on them, and four claws to stand on */
  for(const cx of[0,1])for(const cz of[0,1])for(let y=1;y<BH;y++){const w=y<8?6-(y>>2):y>14?3+((y-14)>>1):3,X=cx?BX1+1:BX0-1,Z=cz?BZ1+1:BZ0-1,sx=cx?-1:1,sz=cz?-1:1;for(let i=0;i<w;i++){const c=i===w-1?G[1]:i===0?G[4]:h2(i,y>>1,cx,7)>.7?G[3]:G[2];put(X+sx*i,y,Z,c);if(i<w-1)put(X,y,Z+sz*i,c);}if(y===5||y===17){put(X+sx*2,y,Z-sz,G[4]);put(X+sx*2,y-1,Z-sz,G[2]);}}
  for(const x of[3,42])for(const z of[3,26])K.ball(x,1,z,3.2,2.4,3.2,(a,b)=>b>.3?G[3]:b<-.3?G[1]:G[2]);
  /* a ring on each end to carry it */
  for(const s of[0,1])for(let i=0;i<40;i++){const a=i/40*6.283,z=14.5+Math.cos(a)*4,y=11+Math.sin(a)*4;for(let k=0;k<2;k++)put((s?BX1+2:BX0-2)+(s?-k+0:k),Math.round(y),Math.round(z),Math.sin(a)>.3?G[4]:Math.sin(a)<-.4?G[1]:G[3]);}
  /* the lock is a crown */
  const cr=[[0,3],[0,6],[0,9],[0,5],[0,6],[0,8],[0,11],[0,8],[0,6],[0,5],[0,9],[0,6],[0,3]];
  for(let i=0;i<13;i++){const X=16.5+i|0,top=i===0||i===12?8:i===1||i===11?6:i===2||i===10?5:i===3||i===9?7:i===4||i===8?6:i===5||i===7?8:11;for(let y=0;y<=top;y++){const ed=y===top||i===0||i===12,c=y===0?G[1]:y===3?G[1]:ed?G[4]:i>8?G[2]:G[3];put(X,6+y,BZ1+1,G[0]);put(X,6+y,BZ1+2,c);put(X,6+y,BZ1+3,y===0||y===top&&top<11?G[1]:c);}}
  gem(put,22,14,BZ1+4,T.R);gem(put,18,8,BZ1+4,T.B,0);gem(put,26,8,BZ1+4,T.E,0);put(18,7,BZ1+4,T.B[0]);put(26,7,BZ1+4,T.E[0]);for(const[x,y]of[[22,9],[22,8],[21,9],[23,9],[22,7]])put(x,y,BZ1+3,T.D);
  if(full){heap(put,C,G,BX0+3,BX1-3,BZ0+3,BZ1-3,4,(x,z)=>{const a=(x-22.5)/20,b=(z-14.5)/13;return 18.5+7*(1-a*a)*(1-b*b)+(h2(x>>2,1,z>>2,4)-.5)*1.6;},62,1);
    edge(put,G,14,25,20,3);edge(put,G,31,25,18,3);edge(put,G,24,27,13,2.6);gem(put,19,24,23,T.R,2);gem(put,35,22,22,T.E);gem(put,10,22,22,T.B);
    /* a cup and a bar half under it */
    K.lathe(29,11,[[24,1,G[1]],[25,1,G[2]],[26,1,G[2]],[27,2.4,(x)=>x<0?G[4]:G[2]],[28,3,(x)=>x<0?G[4]:G[2]],[29,3.3,(x)=>x<-1?G[4]:G[3]],[30,3.3,(x,y,z,q)=>q<.66?G[0]:x<0?G[4]:G[3]]]);K.box(9,22,10,17,25,14,(x,y,z,e)=>y===25?(e>1?G[4]:G[3]):e>1?G[2]:G[1]);}
  else{for(const[x,z,n]of[[12,20,1],[28,9,5],[33,21,3],[31,19,7]])coin(put,G,x,5,z,2.3,0);}};
d('goldchest',46,32,32,box_(1),{pv:[23,0,15.5]});d('goldchestE',46,24,32,box_(0),{pv:[23,0,15.5]});
/* the lid: a round roof of planks, iron over it, gold round its rim, red cloth under it */
d('goldchestlid',46,18,33,(put,C,K)=>{const T=tones(C),G=T.G,I=T.I,z0=1,z1=28,cz=14.5,R=13.5;
  const H=z=>{const t=Math.min(1,Math.abs(z-cz)/R);return 3+Math.round(10.5*Math.pow(1-t*t,.55));};
  for(let x=BX0-1;x<=BX1+1;x++){const end=x<BX0+2||x>BX1-2,rim=x<BX0+1||x>BX1-1;for(let z=z0;z<=z1;z++){const h=H(z);for(let y=0;y<=h;y++){const sk=Math.min(h-y,z-z0,z1-z);let c;
      if(y<3&&sk<2)c=y===2?G[1]:y===1?((x+z)%7===0?G[4]:G[3]):G[2];
      else if(end){c=rim&&sk<2?(sk<1?G[4]:G[2]):rim&&y<3?(y===1?G[3]:G[1]):plank(T,z,y-3+6,4);}
      else if(sk<1||y===h)c=plank(T,x,Math.round(Math.atan2(y-1,z-cz)*9.6)+60,6);
      else if(sk<2)c=T.W[1];else if(sk<3)c=(x+z)%6<1?T.V[0]:h2(x,y,z)>.75?T.V[2]:T.V[1];else continue;
      if(bandAt(x)&&sk<1&&y>2)c=x===11||x===14||x===31||x===34?I[1]:I[2];
      if(c)put(x,y,z,c);}
    if(bandAt(x)){const e=x===11||x===14||x===31||x===34,st=!e&&(z%5===1||z%5===2);put(x,h+1,z,e?I[1]:st?G[z%5===2?3:4]:h2(x,z>>1,3)>.6?I[3]:I[2]);if(z===z1)for(let y=3;y<=h;y++)put(x,y,z+1,e?I[1]:I[2]);}}}
  /* gold along its ridge, a red stone on its brow, the tongue that comes down behind the crown, the hinges */
  for(let x=17;x<=28;x++)for(let z=11;z<=18;z++){const q=Math.abs(x-22.5)/6+Math.abs(z-14.5)/4;if(q<1.05)put(x,H(z)+1,z,q>.72?G[4]:G[2]);}for(let x=20;x<=25;x++)for(let z=13;z<=16;z++){const q=Math.abs(x-22.5)/2.6+Math.abs(z-14.5)/1.6;if(q<1.2)put(x,16,z,x<22?T.R[2]:x<24?T.R[1]:T.R[0]);}
  for(let y=0;y<8;y++)for(let x=20;x<=24;x++){const e=x===20||x===24||y===7;if(y===7&&(x===20||x===24))continue;put(x,y,z1+1,e?G[4]:G[2]);put(x,y,z1+2,e?G[2]:y===4&&x===22?T.R[1]:G[3]);}
  for(const a of[11,31])for(let x=a;x<a+4;x++)for(let y=0;y<3;y++)put(x,y,0,y===1?G[4]:G[1]);
  for(const x of[BX0-1,BX1+1])for(const z of[z0,z0+1,z1-1,z1])for(let y=0;y<7;y++)put(x,y,z,y===6?G[4]:G[3]);},{pv:[23,0,29.5]});
/* ---------- coins that fell out of it ---------- */
const stack=(put,G,x,z,n,s)=>{for(let i=0;i<n;i++){const o=(h2(i,s,1,8)*3|0)-1;for(let b=-2;b<=2;b++)for(let a=-2;a<=2;a++){const q=Math.hypot(a,b);if(q>2.5)continue;const t=i===n-1;put(x+a+(i>1?o:0),i,z+b,t?(q>1.6?(a+b<0?G[4]:G[2]):q<.8?G[1]:G[3]):(i&1?(a<0?G[3]:G[2]):G[1]));}}};
d('coinheap0',24,11,20,(put,C,K)=>{const T=tones(C),G=T.G;heap(put,C,G,3,20,3,16,0,(x,z)=>{const q=Math.hypot((x-11.5)/8.5,(z-9.5)/6.5);return q>1?-1:Math.round(6.4*(1-q*q)+(h2(x>>2,1,z>>2,9)-.5));},20,2);stack(put,G,4,15,3,1);coin(put,G,20,1,16,2.3,0);coin(put,G,15,1,17,2.3,0);edge(put,G,14,7,12,2.6);gem(put,8,4,15,T.R);});
d('coinheap1',19,7,15,(put,C,K)=>{const T=tones(C),G=T.G;stack(put,G,6,6,4,3);stack(put,G,11,8,2,5);coin(put,G,13,1,4,2.3,0);coin(put,G,4,1,11,2.3,0);coin(put,G,15,1,11,2.3,0);coin(put,G,9,1,12,2.1,0);gem(put,14,2,14,T.E,1);});
/* ---------- the kingstone: green, cut, gold run through it ---------- */
d('kingstone3',11,10,11,(put,C,K)=>{const S=[0x0a4a2c,0x12683a,0x1f9455,0x2fb36a,0xa5f7bf].map(h=>C(h)),G=tones(C).G,q=.7071,F=[];
  for(let i=0;i<6;i++){const a=i*Math.PI/3+.26,c=Math.cos(a),e=Math.sin(a);F.push([c,0,e,4.7],[c*.75,.66,e*.75,4.5],[c*.8,-.6,e*.8,4.6]);}F.push([0,1,0,4.4],[0,-1,0,4.4]);
  for(let y=0;y<10;y++)for(let z=0;z<11;z++)for(let x=0;x<11;x++){const X=x-5,Y=y-4.5,Z=z-5;let m=-9,m2=-9,f=0;F.forEach((n,i)=>{const v=X*n[0]+Y*n[1]+Z*n[2]-n[3];if(v>m){m2=m;m=v;f=i;}else if(v>m2)m2=v;});if(m>.3)continue;
    const n=F[f],l=n[1]*.62-n[0]*.55+n[2]*.22,v=X*.75+Z*.5-Y*.3-.6+(h2(z>>1,y>>1,2)-.5)*1.3;
    put(x,y,z,Math.abs(v)<.75?(l>.5?G[4]:l>0?G[3]:G[2]):v>0&&v<1.5?G[1]:m-m2<.3&&l>.35?S[4]:l>.6?(X<-1&&Z<0?S[4]:S[3]):l>.3?S[3]:l>0?S[2]:l>-.35?S[1]:S[0]);}});
/* ---------- the golden crown, whole and in three ---------- */
/* nine points, the one in front the tallest, a stone under each; i: 0 whole, 1 left, 2 middle, 3 right: that third of it, turned to look at you, torn at both ends */
const crown=i=>(put,C,K)=>{const T=tones(C),G=T.G,c=7.5,R=6.6,TAU=6.2832,mid=i?(i-2)*TAU/3:0,cz=i?1:c;
  for(let z=0;z<16;z++)for(let x=0;x<16;x++){const X=x-c,Z=z-cz,q=Math.hypot(X,Z);if(q>R+.45)continue;if(q<R-1.35){if(!i){const h=4+(q<4.4?1:0)+(q<2.4?1:0);for(let y=1;y<=h;y++)put(x,y,z,y<h?T.V[0]:h2(x>>1,z>>1,3)>.72||X+Z<-4?T.V[2]:T.V[1]);}continue;}const b=Math.atan2(X,Z),out=q>R-.55;if(i&&Z<0)continue;
    const a=b+mid,u=((a/TAU*9)%1+1.5)%1-.5,pk=Math.abs(u)*2,n=Math.round(((a%TAU+TAU)%TAU)/TAU*9)%9,top=5+Math.round((n===0?6.4:4.6)*Math.pow(1-pk,1.1));
    for(let y=0;y<=top;y++){if(i&&Math.abs(b)>1.02-(h2(y>>1,b>0?1:2,i,5)*.42))continue;
      put(x,y,z,y===0||y===4?G[1]:y===1?G[4]:!out?(y===top?G[3]:G[1]):y===top||pk<.16&&y>8?G[4]:X>3.4?G[2]:y===3?G[3]:u<0?G[3]:G[2]);}
    if(q>R-.2&&pk<.42&&out&&(!i||Math.abs(b)<.5)){const P=[T.R,T.B,T.E][i?[0,1,2][i-1]:n%3];put(x,2,z,P[1]);put(x,3,z,pk<.2?P[2]:P[1]);if(n===0){put(x,6,z,T.R[1]);put(x,7,z,T.R[2]);}}}};
d('crown3',16,13,16,crown(0));[1,2,3].forEach(i=>d('crownpiece'+i,16,13,9,crown(i),{pv:[8,0,5]}));
/* ---------- a little gold chest for a cabin ---------- */
for(const n of ['goldchesttrophy','d_goldchest'])d(n,22,20,17,(put,C,K)=>{const T=tones(C),G=T.G,D=T.D;
  K.box(1,0,1,20,1,15,(x,y,z,e)=>y?(e>0?T.W[3]:T.W[2]):T.W[1]);K.box(2,2,2,19,2,14,(x,y,z,e)=>T.W[e>1?3:1]);
  K.box(3,3,3,18,9,13,(x,y,z,e)=>{const b=x===6||x===7||x===14||x===15;return e>1?(y===9?G[4]:G[3]):y===3?G[1]:y===9?G[3]:x===3||x===18||z===3||z===13?(b?(y%3===0?G[4]:G[1]):y===6?G[1]:h2(x>>1,y,z>>1)>.7?G[3]:G[2]):G[1];});
  heap(put,C,G,4,17,4,12,9,(x,z)=>10+Math.round(2*(1-Math.pow((x-10.5)/7,2))),7,5);
  /* its lid stands open behind */
  for(let x=3;x<=18;x++)for(let i=0;i<=10;i++){const h=Math.round(Math.sin(i/10*Math.PI)*2.4);for(let k=0;k<=h+1;k++){const ed=x===3||x===18||i===0||i===10,b=x===6||x===7||x===14||x===15;put(x,9+i,3-k+1,ed?(i===10&&k===0?G[4]:i===0?G[1]:G[3]):k===0?(T.V[h2(x,i,1)>.6?2:1]):b?G[1]:G[2]);}}
  for(const[x,y]of[[9,5],[10,5],[11,5],[12,5],[9,6],[10,6],[11,6],[12,6],[9,7],[12,7],[10,8],[11,8],[10,7],[11,7]])put(x,y,14,y===5?G[1]:G[4]);put(10,6,15,T.R[2]);put(11,6,15,T.R[1]);put(10,5,15,T.R[1]);put(11,5,15,T.R[0]);
  for(const x of[3,18])for(const z of[3,13]){put(x,2,z,G[4]);put(x,2,z+(z>8?1:-1),G[2]);}});
})();
