/* MAFIA 2 island builder test: what the whole town builds together, in 3D (22 Dec 2026).
   The six pictures of assets/projects, true to people size: the Bakery, the Fishing Hut, the Fountain, the Clock Tower, the Miner's Statue and the Crystal Monument. No snow, no garlands,
   no wreaths. They are hollow. Made with sculpt() from decor3d.js, only when somebody puts one down. None is more than nine blocks high: a place has ten. */

/* ---------- boards, stones, shingles: C = light, middle, dark, gap ---------- */
const jBoards=(C,h=6,L=34)=>(u,y,sd)=>{const r=y%h,w=y/h|0,o=(hs(w,sd,1)*L)|0,n=hs(w,(u+o)/L|0,sd);return r===0||(u+o)%L===0?C[3]:r===h-1?C[0]:hs((u+o)>>3,y,sd+2)>.88?C[2]:n>.72?C[0]:n<.2?C[2]:C[1];};
const jStones=(C,w=12,h=7)=>(u,y,sd)=>{const r=y%h,v=y/h|0,o=((v&1)*w>>1)+((hs(v,sd,4)*4)|0),k=(u+o)%w,n=hs(v,(u+o)/w|0,sd+7);return r===0||k===0?C[3]:r===h-1&&k>1?C[0]:n>.7?C[0]:n<.3?C[2]:C[1];};
const jUp=(C,w=6)=>(u,y,sd)=>{const k=u%w,n=hs(u/w|0,sd,9);return k===0?C[3]:k===1?C[0]:hs(u,y>>3,sd)>.9?C[2]:n>.6?C[0]:n<.25?C[2]:C[1];};
/* a roof with its ridge running to you. f: how high it is that far from the middle. R = colours from the first box (they are the ones that can be lit as a slope) */
function jRoof(K,cx,half,f,z0,z1,th,R,trim){for(let x=Math.ceil(cx-half);x<=cx+half;x++){const dx=Math.abs(x-cx),y1=f(dx),s=Math.round(dx*1.12),row=s/7|0,r=s%7,side=x<cx?2:3;for(let z=z0;z<=z1;z++){const o=(row&1)*4,n=hs(row,(z+o)>>3,x<cx?3:8),top=Math.round(y1)+(r>4?1:0),end=z>z1-3||z<z0+3;
    if(end&&trim){for(let y=Math.round(y1)-th-1;y<=top;y++)K.put(x,y,z,y===top?trim[1]:y<y1-th+1?trim[2]:trim[0]);continue;}
    for(let y=Math.round(y1)-th;y<=top;y++)K.put(x,y,z,y<top-1?R[3]:[r===6||(z+o)%8===0?R[2]:n>.66?R[0]:n<.16?R[2]:R[1],side]);}}
  /* the cap along the ridge */
  const y=Math.round(f(0));for(let z=z0;z<=z1;z++)K.b(Math.ceil(cx)-3,Math.floor(cx)+3,y-1,y+1,z,z,(x,Y)=>Y>y&&Math.abs(x-cx)>2?undefined:z%9===0?R[2]:Y>y?R[0]:R[1]);}
/* a window with a cross in it. face: 'z' looks to you or away, 'x' to the sides. d: which way is out */
function jWindow(K,x0,x1,y0,y1,at,face,d,T_,lit){const p=(u,y,o,c)=>face==='z'?K.put(u,y,at+d*o,c):K.put(at+d*o,y,u,c),mx=(x0+x1)/2,my=(y0+y1)/2;for(let y=y0-2;y<=y1+2;y++)for(let u=x0-2;u<=x1+2;u++){const fr=u<x0||u>x1||y<y0||y>y1,bar=Math.abs(u-mx)<.8||Math.abs(y-my)<.8;for(let o=-2;o<=1;o++)p(u,y,o,fr?(y>y1+1||u<x0-1?T_[1]:y<y0-1?T_[2]:T_[0]):o>-1?(bar&&o<1?T_[0]:0):o<-1?T_[3]:lit);}
  for(let u=x0-4;u<=x1+4;u++)for(let o=0;o<4;o++)for(let y=y0-4;y<y0-1;y++)p(u,y,o,y===y0-2?T_[1]:T_[2]);}

const J_TRIM=[...hues(0x95492e),hue(0xb8683c,0,14),...hues(0x68302a,0x3a1626)],J_TAN=hues(0xf2b46c,0xdb985c,0xc07c4c,0x8a4c36),J_DRIFT=[hue(0x8c8070,0,14),hue(0x746a5e,0,14),...hues(0x5c5048,0x3c3038)],J_GREY=[hue(0x8b9896,0,14),hue(0x6c7c7a,0,14),...hues(0x55625f,0x2c3440)],J_BRICK=hues(0xb0603c,0x9a4a34,0x7a3830,0x4a2430),
  J_CRUST=hues(0xe8a854,0xc87a3a,0x96502a,0xf4d08c),J_BRONZE=[hue(0xb0a594,0,14),hue(0x877b6e,0,14),hue(0x5f564f,0,14),...hues(0x38303c)],J_ICE=glows(0x00a4fc,0x0b84f0,0x1c50b8,0x55c8fa,0xb4eafc,0xf2fcff),J_WARM=CUR;

/* ---------- the Bakery ---------- */
sculpt('Bakery',3,[11,7,6],'',K=>{const T_=J_TRIM,B=jBoards(J_TAN),up=jUp([T_[1],T_[0],T_[2],T_[3]]),X=87.5,ry=d=>104-d*.46,bk=jStones(J_BRICK,8,4);
  /* the deck, its steps */
  K.b(8,167,0,11,6,84,(x,y,z)=>{if(x>10&&x<165&&z>8&&z<82&&y<11)return 0;if(y===11)return z%7===0?T_[3]:hs(x>>4,z/7|0,3)>.6?T_[1]:(x+(z/7|0)*23)%41===0?T_[3]:T_[0];if(y>8)return y===10?T_[1]:T_[2];return z>82?up(x,y,1):up(z,y,2);});
  for(const[y,z]of[[7,88],[3,93]])K.b(70,105,0,y,85,z,(x,Y,Z)=>Y===y?(Z===z?T_[1]:T_[0]):Y===y-1?T_[3]:x%9===0?T_[3]:T_[2]);
  /* walls: boards, corner posts, and the triangle under the roof */
  for(let y=12;y<104;y++)for(let x=12;x<=163;x++){const d=Math.abs(x-X);if(y>ry(d)-3)continue;for(let o=0;o<3;o++){K.put(x,y,64+o,B(x,y,1));K.put(x,y,8+o,B(x,y,5));}}for(let y=12;y<62;y++)for(let z=8;z<=66;z++)for(let o=0;o<3;o++){K.put(12+o,y,z,B(z,y,3));K.put(163-o,y,z,B(z,y,4));}
  for(const x of[10,159])for(const z of[6,62])K.b(x,x+6,12,64,z,z+6,(a,y,c)=>a===x||c===z+6&&a<x+2?T_[1]:a===x+6?T_[2]:(y%17===0)?T_[2]:T_[0]);
  K.b(17,158,60,65,67,69,(x,y)=>y===65?T_[1]:y===60?T_[3]:hs(x>>3,y,2)>.75?T_[2]:T_[0]);for(const x of[53,118])K.b(x,x+5,66,86,67,69,(a,y)=>y>ry(Math.abs(a-X))-3?0:a===x?T_[1]:a===x+5?T_[2]:T_[0]);
  /* the sign with the loaf */
  K.b(72,103,69,86,68,70,(x,y)=>(x===72||x===103)&&(y%5===0||y===69||y===86)?0:y===86?T_[1]:y===69?T_[3]:x<74||x>101?T_[2]:(y-69)%6===0?T_[2]:T_[0]);K.e(87.5,77.5,71,11,6,3,(x,y,z)=>y<74?J_CRUST[2]:y>80?J_CRUST[0]:J_CRUST[1]);for(const x of[81,86,91])K.l(x,80,73,x+3,76,74,.6,J_CRUST[3]);for(const x of[77,98])K.b(x,x+1,86,92,69,69,IRON);
  /* the way in: two doors with warm glass */
  K.b(68,107,12,53,65,68,(x,y)=>x<72||x>103||y>49?(x===68||y===53?T_[1]:x===107?T_[2]:T_[0]):0);for(const s of[72,88])K.b(s,s+15,12,49,66,67,(x,y,z)=>{const u=x-s;if(u===0||u===15)return T_[3];if(u<3||u>12||y>46||y<15||(y>27&&y<30))return u<3?T_[1]:T_[0];if(y>=30)return z>66?0:J_WARM;return y===15||y===27||u===3||u===12?T_[2]:T_[3];});for(const x of[85,89])K.b(x,x+1,26,32,68,69,J_CRUST[3]);
  /* the awning: seven stripes and a frilled edge */
  for(let z=67;z<79;z++){const y=62-Math.round((z-67)*.6);for(let x=60;x<=115;x++){const c=((x-60)>>3)&1?[WHT2,STM]:[CAPR,CAPD];K.b(x,x,y-1,y,z,z,(a,Y)=>Y===y?c[0]:c[1]);if(z===78){const q=(x-60)%8;K.b(x,x,y-(q>0&&q<7?5:4),y-2,z,z,c[1]);}}}
  /* two show windows, three shelves of bread each */
  const loaf=(x,y,z,k)=>{const e=(a,b,c,l)=>K.e(x+a,y+b,z,c,l,2.2,(p,q)=>q>y+b+l*.35?J_CRUST[0]:q<y+b-l*.4?J_CRUST[2]:J_CRUST[1]);if(k===0){K.b(x-3,x+3,y,y+5,z-2,z+1,(p,q)=>q>y+4?J_CRUST[2]:p===x-3||p===x+3?J_CRUST[1]:J_CRUST[3]);}else if(k===1){e(0,2,6,2.4);for(const p of[-3,0,3])K.put(x+p,y+4,z+1,J_CRUST[3]);}else if(k===2){e(0,2,3.6,3);K.b(x-1,x+1,y+4,y+4,z,z+1,J_CRUST[3]);}else if(k===3){e(-2,1.5,2.4,2);e(2,1.5,2.4,2);K.put(x,y+3,z+1,CAPR);K.put(x-2,y+3,z+1,WHT2);}else{K.b(x-3,x+3,y,y+3,z-2,z+1,(p,q)=>q>y+2?WHT2:(p+q)&1?J_CRUST[3]:WHT2);K.put(x,y+4,z,CAPR);}};
  for(const[x0,ks]of[[20,[1,3,4,1,2,2,0,0,0]],[119,[2,2,2,3,3,2,3,2,3]]]){const x1=x0+36;K.b(x0-3,x1+3,17,55,64,68,(x,y,z)=>x<x0||x>x1||y<20||y>52?(y>53||x===x0-3?T_[1]:y<18||x===x1+3?T_[2]:T_[0]):0);K.b(x0,x1,20,52,60,60,(x,y)=>(y-20)%11>8?J_WARM:J_WARM);K.b(x0,x1,19,19,61,67,T_[2]);for(const x of[x0-1,x1+1])K.b(x,x,20,52,60,64,T_[2]);
    for(let r=0;r<3;r++){const y=20+r*11;if(r)K.b(x0,x1,y-1,y,61,66,(x,Y,z)=>z===66?T_[1]:Y===y?T_[0]:T_[2]);for(let i=0;i<3;i++)loaf(x0+6+i*12,y+(r?1:0),64,ks[r*3+i]);}K.b(x0-5,x1+5,14,16,64,71,(x,y,z)=>y===16?T_[1]:z===71?T_[0]:T_[2]);}
  /* the low fences at the front of the deck */
  for(const x0 of[8,128])K.b(x0,x0+39,12,23,81,84,(x,y,z)=>y>21?(y===23?T_[1]:T_[2]):(x-x0)%5===4?0:z<82||z>83?undefined:(x-x0)%5===0?T_[1]:T_[0]);for(const x of[8,45,128,165])K.b(x,x+2,12,25,81,84,(a,y)=>y===25?T_[1]:a===x?T_[1]:T_[2]);
  /* flour, and a basket of long loaves */
  /* one flat sack leaning by the door: a seam along the top with two ears, a red label */
  for(let y=12;y<30;y++){const h=y-12,w=h<1?5.6:h<12?6.6:h<15?6.6-(h-11)*.45:5,d=h<13?3.2-Math.abs(h-5)*.08:h<15?1.6:.8;for(let x=Math.ceil(59-w);x<=59+w;x++)for(let z=Math.ceil(75.5-d);z<=75.5+d;z++){const e=Math.abs(x-59);if(h>15&&e<3.4)continue;K.put(x,y,z,z>75.5+d-1&&e<4&&h>3&&h<11?(h===7&&e<3?WHT2:CAPR):h===14?SANDS:h===15?J_CRUST[3]:x<55&&h<14||h<2?J_CRUST[3]:hs(x>>1,y>>2,4)>.86?J_CRUST[3]:STEM);}}
  K.c(116,76,12,21,y=>5.6+(y-12)*.24,(x,y,z)=>y===21||y===12?J_CRUST[2]:((Math.round(Math.atan2(z-76,x-116)*5)+y)&1)?J_CRUST[1]:J_CRUST[2]);K.c(116,76,20,21,6.2,J_CRUST[2]);for(const[a,b,h,c]of[[-4,-2,31,-2],[0,-3,33,0],[4,-1,32,2],[-2,2,30,-3],[2,3,31,3],[5,2,28,5]])K.l(116+a*.6,18,76+b*.6,116+a+c,h,76+b,1.9,(x,y,z)=>y%5===0?J_CRUST[3]:x<116+a?J_CRUST[0]:J_CRUST[1]);
  /* the sides and the back */
  jWindow(K,28,44,28,46,12,'x',-1,T_,J_WARM);jWindow(K,28,44,28,46,163,'x',1,T_,J_WARM);jWindow(K,112,130,28,46,8,'z',-1,T_,J_WARM);K.b(44,69,12,50,6,8,(x,y,z)=>x<47||x>66||y>47?(y===50?T_[1]:T_[0]):z<7?0:(x-47)%5===0?T_[3]:y===20||y===38?T_[2]:T_[0]);K.b(63,64,29,31,5,6,J_CRUST[3]);
  /* the roof, the brick chimney */
  jRoof(K,X,84,ry,2,75,3,[71,70,50,52],T_);K.b(122,135,78,111,28,41,(x,y,z)=>{const e=x<124||x>133||z<30||z>39;if(y>106)return x>125&&x<132&&z>31&&z<38?(y>108?0:26):y===111?J_BRICK[0]:y===107?J_BRICK[3]:J_BRICK[1];return e&&x>122&&x<135&&z>28&&z<41||x===123||x===134?bk(z<30||z>39?x:z,y,2):x===122||x===135||z===28||z===41?bk(z===28||z===41?x:z,y,2):bk(x,y,2);});},
 {mat:'wood',lights:[[38,36,76,58],[137,36,76,58],[88,40,78,54]],smk:[128.5,112,34.5]});

/* ---------- the Fishing Hut ---------- */
sculpt('Fishing Hut',3,[7,7,6],'fffffffffd7fc183fffe5ff060fffe03fe3c7fff80ffdfbfffe00e1e3c70e0000081000000',K=>{const D=J_DRIFT,B=jBoards(D,6,28),S=jStones(J_GREY,11,5),X=55.5,ry=d=>94-d*.72,T_=[...hues(0x7a5c4c,0x9a7a62,0x54404a),D[3]],bk=jStones(hues(0x9a7060,0x7c5648,0x5c4040,0x342630),8,4),up=jUp([D[0],D[1],D[2],D[3]],6);
  K.b(8,103,0,10,6,65,(x,y,z)=>x>10&&x<101&&z>8&&z<63&&y<10?0:y===10?J_GREY[0]:S(z>62||z<9?x:z,y,2));
  for(let y=11;y<92;y++)for(let x=11;x<=100;x++){if(y>ry(Math.abs(x-X))-2)continue;for(let o=0;o<3;o++){K.put(x,y,60+o,B(x,y,1));K.put(x,y,9+o,B(x,y,5));}}for(let y=11;y<55;y++)for(let z=9;z<=62;z++)for(let o=0;o<3;o++){K.put(11+o,y,z,B(z,y,3));K.put(100-o,y,z,B(z,y,4));}
  for(const x of[9,97])for(const z of[7,59])K.b(x,x+5,11,56,z,z+5,(a,y,c)=>a===x?T_[1]:a===x+5?T_[2]:y%13===0?T_[2]:T_[0]);
  /* the door, its little roof, the step */
  K.b(37,66,11,53,61,65,(x,y)=>x<41||x>62||y>49?(x===37||y===53?T_[1]:x===66?T_[2]:T_[0]):0);K.b(41,62,11,49,63,64,(x,y,z)=>z===64&&(y===17||y===40)?T_[2]:up(x-41,y,3));K.b(59,60,29,33,65,66,IRN[1]);for(let z=63;z<76;z++){const y=58-((z-63)>>1);K.b(34,69,y-2,y,z,z,(x,Y)=>Y===y?(x%8===0?132:z%5===4?131:x%16<8?133:130):T_[3]);}for(const x of[35,67])K.l(x,44,64,x,51,73,1,T_[0]);
  K.b(34,69,0,7,66,78,(x,y,z)=>y===7?(z%6===0?T_[2]:T_[1]):y===6?T_[3]:x%11===0?T_[3]:T_[0]);K.b(34,69,8,10,66,71,(x,y)=>y===10?T_[1]:T_[2]);
  jWindow(K,16,31,24,42,62,'z',1,T_,J_WARM);K.b(12,35,45,47,62,66,(x,y)=>y===47?T_[1]:T_[2]);
  /* the sign with the fish */
  K.b(38,73,62,78,64,66,(x,y)=>(x<40||x>71)&&(y%4===0||y===62||y===78)?0:y===78?hue(0xb08464):(y-62)%6===0?D_BRN[0]:hs(x>>3,y/6|0,5)>.6?D_WOOD[1]:D_WOOD[0]);const F_=hues(0x9ab8d0,0xd0e0ec,0x6c88a4);K.e(53,70,67,8.5,4.4,2.4,(x,y)=>y>71?F_[1]:y<68?F_[2]:x>50&&x<53?F_[2]:F_[0]);for(let i=0;i<6;i++)K.b(61+i,61+i,Math.round(69.5-i*.8),Math.round(70.5+i*.8),67,67,i>3?F_[2]:F_[0]);K.b(52,56,74,75,67,67,F_[2]);K.put(47,71,69,D_INK);for(const x of[43,68])K.b(x,x+1,78,82,65,65,IRON);
  /* two poles with a net between them, and today's catch */
  K.l(77,0,86,70,49,67,1.2,(x,y)=>y%9===0?T_[2]:T_[1]);K.l(97,0,84,101,49,69,1.2,(x,y)=>y%9===0?T_[2]:T_[1]);K.l(74,24,77,98,26,77,.9,T_[2]);for(let x=71;x<=100;x++){const u=(x-71)/29,top=47-Math.round(Math.sin(u*3.14)*5),bot=26-Math.round(Math.sin(u*3.14)*13);for(let y=bot;y<=top;y++){const z=68+Math.round((47-y)*.16+Math.sin(u*3.14)*2);if(y===top||y===bot||(x+y)%4===0||(x-y+100)%4===0)K.put(x,y,z,y===top?T_[1]:(x+y)%8===0?hue(0xb99a7c):hue(0x8f7360));}}
  for(const[x,y]of[[82,31],[91,33]]){K.e(x,y,74,1.9,4.2,1.6,(a,b)=>a<x?F_[1]:F_[0]);K.b(x-2,x+2,y-6,y-5,74,74,F_[2]);K.put(x,y+3,75,D_INK);}
  /* barrel, bucket */
  K.c(18,78,0,16,y=>6+Math.sin(y/16*3.14)*1.4,(x,y,z)=>y===3||y===4||y===12||y===13?IRON2:y===16?(Math.hypot(x-18,z-78)>5?T_[2]:x%4===0?T_[2]:T_[1]):(Math.round(Math.atan2(z-78,x-18)*4)&1)?T_[0]:T_[1]);K.c(32,80,0,9,y=>3.8+y*.14,(x,y,z)=>{const q=Math.hypot(x-32,z-80);if(q<3.8&&y>7)return y===8?D_WAT[1]:0;return y===2||y===7?IRN[2]:(Math.round(Math.atan2(z-80,x-32)*4)&1)?D[0]:D[1];});
  /* sides and back */
  jWindow(K,26,42,26,42,11,'x',-1,T_,J_WARM);jWindow(K,26,42,26,42,100,'x',1,T_,J_WARM);jWindow(K,44,62,26,42,9,'z',-1,T_,J_WARM);for(let i=0;i<3;i++)for(let j=0;j<3-i;j++)K.l(72+j*7+i*3.5,3+i*6,2,72+j*7+i*3.5,3+i*6,8,3,(x,y,z)=>z<3?hue(0xc89868):(x+y)&1?T_[0]:T_[2]);
  jRoof(K,X,54,ry,2,71,3,[133,130,131,132],T_);K.b(80,91,56,105,26,37,(x,y,z)=>{if(y>100)return x>83&&x<88&&z>29&&z<34?(y>102?0:26):y===105?hue(0x9a7060):hue(0x7c5648);return x===80||x===91||z===26||z===37?bk(z===26||z===37?x:z,y,2):bk(x,y,2);});},
 {mat:'wood',lights:[[24,34,74,52],[52,46,80,44]],smk:[85.5,106,31.5],ico:{c:()=>({e:hue(0x9a7a62),R:131,r:130,a:J_DRIFT[1],A:J_DRIFT[0],q:J_DRIFT[3],B:D_WOOD[0],f:hue(0xd0e0ec),F:hue(0x9ab8d0),K:D_INK,T:hue(0x9a7a62),D:J_DRIFT[2],Y:J_WARM,n:hue(0xb99a7c),S:J_GREY[0],s:J_GREY[1],b:hue(0x9a7060),c:hue(0x5c4040),P:D_WOOD[1]}),rows:['..........ee...bbb....','.........eRRe..cbc....','........eRrRRe.bbb....','.......eRRRRrRebcb....','......eRRqqqqRRebb....','.....eRrqaaaaqRRe.....','....eRRqBBBBBBqRRe....','...eRrqBfffFBfBqRRe...','..eRRqBfKffffFBBqrRe..','.eRrqaBBfffFBfBBaqRRe.','eRRqaaBBBBBBBBBBaaqRRe','eeqaaaaaaaaaaaaaaaaqee','..qaaaaaaTTTTTTaaaaq..','..qTTTTTaTDDDDTnnnnn..','..qTYTYTaTDqDDTanana..','..qTYTYTaTDqDDTnFnFn..','..qTTTTTaTDqDYTaFaFa..','..qAAAAAaTDqDDTnfnfn..','..qaaaaaaTDqDDTanana..','..SSsSSsSTDDDDTSsSSs..','..sSSSsSPPPPPPPPSSsS..','..SSsSSSBBBBBBBBsSSS..']}});

/* ---------- the Fountain of the square: a round basin with water going round in it, two bowls one over the other, thin water falling between them ---------- */
sculpt('Town fountain',3,[5,4,5],'ffffffffffffc0e7380001000',K=>{const C=[hue(0x7c8488),hue(0x6c6c76),hue(0x50505f),hue(0x2a2838)],lt=hue(0x9aa2a6),W_=D_WAT,X=39.5,at_=(x,z)=>(Math.atan2(z-X,x-X)/Math.PI/2+1)%1,q=(x,z)=>Math.hypot(x-X,z-X),blk=(n,o)=>(x,y,z)=>{const a=(at_(x,z)*n+o)%n,k=a%1,b=hs(a|0,n,o*9|0);return k<.05?C[3]:b>.62?C[1]:C[2];};
  const ring=(r,y0,y1,n,o,top)=>{const f=blk(n,o);K.c(X,X,y0,y1,r,(x,y,z)=>{const d=q(x,z);if(d<27.5)return undefined;if(y===y0)return C[3];if(top&&y===y1){const k=(at_(x,z)*n+o)%1;return k<.035?C[3]:d>r-1.3?lt:d<28.7?C[2]:C[0];}return f(x,y,z);});};K.c(X,X,0,1,37,C[2]);ring(37.4,0,6,16,.5);ring(37.4,7,13,16,0);ring(38.4,14,16,16,.5,1);
  /* the water: a dark ring under the bowl, light lines going round */
  K.c(X,X,2,13,28.2,(x,y,z)=>{if(y<13)return y<11?undefined:W_[3];const d=q(x,z),a=at_(x,z);if(d>26.8)return W_[3];const arc=(r,n,sd,wv)=>Math.abs(d-r-Math.sin(a*6.2832*wv+sd)*.7)<.62&&hs(a*n|0,sd,4)>.42;return arc(25,13,1,3)?W_[2]:arc(22.6,11,2,2)||arc(16.4,8,5,2)?W_[1]:arc(19.6,9,3,3)?W_[3]:d<14.6?W_[3]:W_[0];});
  /* a bowl: a thick pale lip, dark under it, water inside */
  const bowl=(y,h,r,r0,lip)=>{K.c(X,X,y,y+h,k=>k>y+h-3?r:r0+(r-1.4-r0)*((k-y)/(h-2))**.6,(x,Y,z)=>{const d=q(x,z);if(Y===y+h)return d<r-lip?0:d>r-1.1?lt:C[0];return Y===y+h-1?(d<r-lip?((x*3+z*5+(d|0)*2)%11<2?W_[1]:W_[0]):C[0]):Y===y+h-2?C[1]:Y===y+h-3?C[3]:C[2];});};
  const drum=(y0,y1,r,n)=>K.c(X,X,y0,y1,r,(x,y,z)=>(at_(x,z)*n%1)<.1?C[3]:C[1]);
  K.c(X,X,12,16,y=>y>14?12:12.8,(x,y,z)=>y===16?C[0]:y===15?lt:y===14?C[1]:C[2]);drum(17,21,9.4,12);bowl(22,7,17,9.6,3);
  K.c(X,X,29,31,6.6,(x,y,z)=>y===31?C[0]:C[1]);K.e(X,35,X,6.2,4,6.2,(x,y,z)=>y>36?C[0]:y<33?C[2]:C[1]);bowl(38,6,10.6,5,2.4);
  K.c(X,X,43,49,y=>y===45||y===46?4.4:3,(x,y,z)=>y===46?lt:C[1]);K.e(X,53,X,4.2,4.4,4.2,(x,y,z)=>y>54?lt:y<51?C[2]:C[0]);K.b(39,40,57,58,39,40,lt);
  /* thin threads of water over each lip, and the foam where they land */
  const fall=(y1,y0,r,n,o)=>{for(let i=0;i<n;i++){const a=(i+o)/n*6.2832,c=Math.cos(a),s=Math.sin(a);for(let y=y0;y<=y1;y++){const R=r+Math.min(1.8,(y1-y)*.3);for(const e of i&1?[0]:[-.5,.5])K.put(X+c*R-s*e,y,X+s*R+c*e,y>y1-1?W_[2]:(y+i*3)%6<2?W_[2]:W_[1]);}for(let k=0;k<7;k++){const b=k/7*6.283;if(hs(i,k,o*9|0)>.25)K.put(X+c*(r+1.8)+Math.cos(b)*2,y0,X+s*(r+1.8)+Math.sin(b)*2,k&1?W_[2]:W_[1]);}}};
  fall(28,14,17.2,12,.3);fall(43,28,10.8,8,.1);},
 {mat:'stone',jet:[[39.5,45,39.5,7,4],[39.5,14,39.5,20,2]]},{one:1});

/* ---------- the Clock Tower ---------- */
sculpt('Clock Tower',3,[5,9,5],'ffffffffeafff7f57ffffefffdff7fffffffffffdffee739ce2108420',K=>{const T_=J_TRIM,S=jStones(J_GREY,12,6),X=39.5,ry=d=>99+35*Math.max(0,1-d/33)**1.36,cob=(u,y,sd)=>{const v=y/5|0,o=(v&1)*5,k=(u+o)%10,r=y%5;return r===0||k===0||(k===1||k===9)&&(r===1||r===4)?J_GREY[3]:hs(v,(u+o)/10|0,sd)>.5?J_GREY[0]:J_GREY[1];},beam=(x0,x1,y0,y1,z0,z1,long)=>K.b(x0,x1,y0,y1,z0,z1,(x,y,z)=>long?(y===y1?T_[1]:y===y0?T_[2]:hs((x+z)>>3,y,6)>.82?T_[2]:T_[0]):x===x0?T_[1]:x===x1?T_[2]:hs(x+z,y>>3,6)>.85?T_[2]:T_[0]);
  /* cobbles, steps, the shaft */
  K.b(13,66,0,11,13,66,(x,y,z)=>x>15&&x<64&&z>15&&z<64&&y<11?0:y===11?J_GREY[0]:cob(z>64||z<15?x:z,y,2));for(const[h,z]of[[3,75],[7,71]])K.b(25,54,0,h,67,z,(x,y,Z)=>y===h?J_GREY[0]:y===h-1||x%13===0?J_GREY[3]:J_GREY[1]);
  for(let y=12;y<86;y++)for(let a=17;a<=62;a++)for(let o=0;o<2;o++){K.put(a,y,61-o,S(a,y,1));K.put(a,y,18+o,S(a,y,2));K.put(17+o,y,a,S(a,y,3));K.put(62-o,y,a,S(a,y,4));}
  for(const x of[15,60])for(const z of[15,60])beam(x,x+4,12,86,z,z+4);for(const x of[22,54])for(const z of[17,61])beam(x,x+3,12,84,z,z+1);for(const z of[22,54])for(const x of[16,62])beam(x,x+1,12,84,z,z+3);for(const y of[48,82]){beam(17,62,y,y+4,61,63,1);beam(17,62,y,y+4,16,18,1);beam(16,18,y,y+4,17,62,1);beam(61,63,y,y+4,17,62,1);}
  /* the door: an arch of wood, boards, a ring to pull */
  for(let y=11;y<48;y++)for(let x=26;x<=53;x++){const d=Math.abs(x-X),a=y>34?Math.hypot(d,y-34):d;if(a>13)continue;if(a>10){K.b(x,x,y,y,61,64,(p,q,z)=>a>12?T_[1]:T_[0]);continue;}K.b(x,x,y,y,61,62,(p,q,z)=>z>61&&(y===18||y===32)?T_[3]:(x-29)%5===0?T_[3]:hs(x,y>>3,2)>.8?T_[3]:(x-29)%5===1?T_[0]:T_[2]);}K.c(46,63,25,28,1.4,IRN[1]);
  /* two small lit windows over it, one behind, louvres at the sides */
  const arch=(cx,y0,z,d)=>{for(let y=y0;y<y0+10;y++)for(let x=cx-6;x<=cx+5;x++){const e=Math.abs(x-cx+.5),a=y>y0+4?Math.hypot(e,y-y0-4):e;if(a>5.4)continue;for(let o=0;o<(a>3.6?3:1);o++)K.put(x,y,z+d*o,a>3.6?(x<cx-3||y>y0+8?T_[1]:T_[0]):e<.8?T_[0]:J_WARM);}K.b(cx-7,cx+6,y0-1,y0-1,Math.min(z,z+d*3),Math.max(z,z+d*3),T_[1]);};arch(40,54,61,1);arch(40,70,61,1);arch(40,58,18,-1);arch(40,24,18,-1);
  for(const[x,d]of[[17,-1],[62,1]]){K.b(Math.min(x,x+d*2),Math.max(x,x+d*2),56,76,31,48,(a,y,z)=>z<33||z>46||y<58||y>74?(y>74?T_[1]:T_[0]):a===x+d*2?0:y%3===0?T_[3]:T_[2]);}
  /* the clock's own floor, wider than the shaft */
  for(let y=86;y<134;y++)for(let x=14;x<=65;x++){if(y>ry(Math.abs(x-X))-2)continue;for(let o=0;o<2;o++){K.put(x,y,64-o,S(x,y,7));K.put(x,y,15+o,S(x,y,8));}}for(let y=86;y<100;y++)for(let z=15;z<=64;z++)for(let o=0;o<2;o++){K.put(14+o,y,z,S(z,y,9));K.put(65-o,y,z,S(z,y,11));}
  beam(12,67,84,88,63,67,1);beam(12,67,84,88,12,16,1);beam(12,15,84,88,13,66,1);beam(64,67,84,88,13,66,1);K.b(18,61,84,84,18,61,T_[3]);for(const x of[12,64])for(const z of[12,64])beam(x,x+3,89,102,z,z+3);
  /* the face, before and behind: cream, twelve marks. The hands move by themselves (dialStep in decor3d.js) */
  for(const[z,d]of[[65,1],[14,-1]])for(let y=88;y<118;y++)for(let x=24;x<=55;x++){const u=x-X,v=y-102.5,r=Math.hypot(u,v);if(r>14.6)continue;for(let o=0;o<3;o++){if(r>12.4){K.put(x,y,z+d*o,r>13.7?T_[2]:v-u>4?T_[1]:T_[0]);continue;}if(o>1)continue;const a=Math.atan2(u,v)/6.2832*12,k=Math.abs(a-Math.round(a))*r*.52,m=((Math.round(a)%3)+3)%3===0;K.put(x,y,z+d*o,r<1.3?T_[3]:r>(m?8.6:10)&&r<11.4&&k<(m?.75:.5)?T_[0]:r>11.6?SANDS:PLA);}}
  /* slates, the wooden point */
  jRoof(K,X,33.5,ry,7,72,3,[61,62,62,63],T_);K.b(33,46,130,134,33,46,(x,y,z)=>Math.max(Math.abs(x-X),Math.abs(z-X))>6.6-(y-130)*.5?undefined:y===130?T_[2]:x<X-3?T_[1]:T_[0]);K.c(X,X,135,143,y=>4.6-(y-135)*.52,(x,y,z)=>y%3===0?T_[2]:x<X?T_[1]:T_[0]);
  /* a lantern on an arm at the side */
  K.b(63,70,74,75,28,29,IRON);K.b(70,70,71,74,28,29,IRON);K.b(67,72,62,71,26,31,(x,y,z)=>{const e=(x===67||x===72?1:0)+(z===26||z===31?1:0);return y===71||y===62?T_[2]:y===70?T_[1]:e>1?T_[2]:FIRE1;});},
 {mat:'stone',lights:[[70,66,29,62],[40,62,72,40],[40,102,76,46],[40,30,80,40]],dial:[[39.5,102.5,66.5,12,0,1],[39.5,102.5,12.5,12,0,-1]]});

/* ---------- the Miner's Statue ---------- */
sculpt("Miner's Statue",3,[3,5,3],'ffffd7cba580',K0=>{const C=J_BRONZE,[L,M_,D,Q]=C,X=23.5,Z=21,
    /* he stands seven lower than he was carved */
    low=f=>typeof f==='function'?(x,y,z)=>f(x,y+7,z):f,K={get:(x,y,z)=>K0.get(x,y-7,z),put:(x,y,z,c)=>K0.put(x,y-7,z,c),b:(a,b,c,d,e,f,g)=>K0.b(a,b,c-7,d-7,e,f,low(g)),e:(x,y,z,a,b,c,g)=>K0.e(x,y-7,z,a,b,c,low(g)),c:(x,z,a,b,r,g,q)=>K0.c(x,z,a-7,b-7,typeof r==='function'?y=>r(y+7):r,low(g),q),l:(a,b,c,d,e,f,r,g)=>K0.l(a,b-7,c,d,e-7,f,r,low(g))};
  K0.b(5,42,0,3,4,41,(x,y,z)=>y===3?L:y===0?Q:M_);K0.b(7,40,4,14,6,39,(x,y,z)=>y===4||y===14?Q:x===7||y===13?L:M_);K0.b(6,41,15,17,5,40,(x,y,z)=>y===17?L:y===15?D:M_);K0.b(14,33,5,13,40,40,(x,y)=>x===14||x===33||y===5||y===13?Q:y===12?L:(y===10&&x>16&&x<31)||(y===8&&x>18&&x<29)?D:M_);
  /* boots, trousers, belt, jacket */
  for(const s of[-1,1]){const x=X+s*5.6;K.e(x,26.6,Z+2.6,4.6,3,6.8,(a,b,c)=>b<26?Q:c>Z+6?L:M_);K.c(x,Z,26,37,y=>y<30?4.6:5,(a,y,c)=>y===30?Q:a<x-2?L:a>x+3?D:M_);}K.c(X,Z,36,41,10.4,(x,y,z)=>y>38?(z>Z+4&&Math.abs(x-X)<2.6?(Math.abs(x-X)<1.4&&y===40?Q:L):Q):M_,.72);
  K.c(X,Z,42,56,y=>y<53?10.4+(y-42)*.1:11.4-(y-52)*1.5,(x,y,z)=>z>Z+3&&Math.abs(x-X)<.8?Q:y===42?D:x<X-5?L:z<Z-3?D:M_,.72);for(const y of[45,49])K.put(26,y,Z+7,L);
  /* the arm with the lantern */
  K.l(X+9.4,52,Z,X+12.6,43,Z+2,3.6,(x,y,z)=>x>X+13?D:M_);K.l(X+12.6,43,Z+2,X+12.8,38,Z+5,2.9,(x,y)=>y<40?L:M_);K.b(34,39,37,37,Z+5,Z+6,Q);for(const x of[34,39])K.b(x,x,34,36,Z+5,Z+6,Q);K.b(33,40,24,34,Z+2,Z+9,(x,y,z)=>{const e=(x===33||x===40?1:0)+(z===Z+2||z===Z+9?1:0);return y>32||y<26?(y===34||y===25?L:D):e>1?D:e?J_WARM:J_WARM;});
  /* the arm that holds the pick on his shoulder */
  K.l(X-9.4,52,Z,X-13.4,44,Z+1,3.7,(x,y)=>x<X-13?L:M_);K.l(X-13.4,44,Z+1,X-8.6,47,Z+8,3,M_);K.e(X-8,48,Z+9,2.8,2.8,2.6,(x,y)=>y>48?L:M_);K.l(X-7,41,Z+10,X-13,79,Z-1,1.5,(x,y,z)=>y>74?Q:x<X-10?M_:D);for(let i=-10;i<=10;i+=.5){const z=Z-1,x=X-13+i,y=81-i*i*.09,h=Math.max(.9,2.5-Math.abs(i)*.16);K.e(x,y,z,1.2,h,1.6,(a,b)=>Math.abs(i)>8.6?Q:b>y-.4?L:D);}K.b(8,13,78,83,Z-3,Z+1,(x,y)=>y===83?L:x===8||x===13?D:M_);
  /* the head: a big beard, moustache, nose, ears, the helmet with its lamp */
  K.e(X,62,Z+2.2,7.4,7,7.4,(x,y,z)=>z>Z+3?L:M_);K.e(X,56,Z+5.6,7.2,6.8,5,(x,y,z)=>y<51?D:M_);K.b(19,28,57,57,Z+10,Z+10,Q);for(const s of[-1,1]){K.e(X+s*3,59,Z+10,3.4,1.5,1.7,L);K.b(Math.round(X+s*5.4)-1,Math.round(X+s*5.4),57,58,Z+10,Z+10,D);}K.b(22,25,60,60,Z+11,Z+11,D);K.e(X,62.2,Z+10,1.9,2,2,L);for(const s of[-1,1]){{const q=s<0?19:27;K.b(q,q+1,62,64,Z+7,Z+8,Q);K.b(q-(s<0?1:0),q+(s<0?1:2),65,66,Z+7,Z+9,L);}K.e(X+s*7,62,Z,1.4,2.2,1.6,D);}
  K.c(X,Z-2,68,69,y=>y===68?9:8.6,(x,y,z)=>y===68?D:z>Z+3?L:M_);K.e(X,68,Z-2,8,8.4,8,(x,y,z)=>y<70?undefined:Math.abs(x-X)<1?L:x<X-3?L:x>X+5?D:M_);for(let y=67;y<77;y++)for(let x=18;x<29;x++){const r=Math.hypot(x-X,y-72);if(r<4.3)K.b(x,x,y,y,Z+2,Z+(r<3?6:7),r<3?J_WARM:y>74||x<21?L:Q);}},
 {mat:'stone',lights:[[37,30,30,42]],ico:{c:()=>({L:J_BRONZE[0],M:J_BRONZE[1],D:J_BRONZE[2],Q:J_BRONZE[3],Y:J_WARM}),rows:['.........LLLLL......','.......LLLLLLLMM....','..QQQ..LLMQQQMMMD...','.QLLLQQLMQYYYQMMD...','QLLQLLQLMQYYYQMMD...','QLQ.QLQMMMQQQMMMD...','QQ..QLLLLLLLLLLLLLD.','....QLQQQQQQQQQQQQ..','....QLQLLMMMMLLMD...','....QLQMQQMMQQMMD...','....QLQMQQLLQQMMD...','....QLQLLMLLMLLLD...','....QLQLLLLLLLLLD...','...QQLQLLQQQQLLLDQ..','..QLLLQQLLLLLLLDQLMQ','..QLMMLQLLLLLLMDQLMQ','..QMMMLQQLLLLMDQQMMQ','..QMMMMQMQMMQMMDQMMQ','...QQQQQMMQQMMMDQMDQ','.......QQQQLLQQQ.QQ.','.......QLMMMMMMDQLLQ','.......QLMMMMMMDQQQQ','.......QLMDQQMMDQYYQ','.......QMMDQQMMDQYYQ','......QQLMDQQLMDQYYQ','......QLLLQQLLLDQQQQ','..QQQQQQQQQQQQQQQQQQ','..LLLLLLLLLLLLLLLLLL','..MMMMMMMMMMMMMMMMMD','..MMQQQQQQQQQQQQMMMD','..MMQLLDDDDDDLLQMMMD','..MMQQQQQQQQQQQQMMMD','.LLLLLLLLLLLLLLLLLLL','.MMMMMMMMMMMMMMMMMMD']}});

/* ---------- the Crystal Monument ---------- */
sculpt('Crystal Monument',3,[7,8,7],'7dffffffffdf007cf9f3e7c0001c7cf9f1c0000e3e7cf800000f9f3e38000006cf8f080000000107040000000001000000',K=>{const C=J_GREY,X=55.5,at_=(x,z)=>(Math.atan2(z-X,x-X)/Math.PI/2+1)%1,q=(x,z)=>Math.hypot(x-X,z-X),I=J_ICE,lt=hue(0xb0c4d4);
  [[54,0,14,.2],[44.5,8,12,.6],[35.5,16,10,.1]].forEach(([r,y0,n,o],i)=>K.c(X,X,y0,y0+7,r,(x,y,z)=>{const d=q(x,z);if(d<r-14&&y<y0+7)return undefined;const a=at_(x,z)*n+o,k=a%1,b=hs(a|0,i,5);if(k<.5/r*n/6.28+.012)return C[3];return y===y0+7?(d>r-1.2?lt:b>.6?C[0]:C[1]):y===y0?C[3]:y===y0+6?C[1]:b>.5?C[1]:C[2];}));
  /* the carved drum: arches with a curl in each */
  K.c(X,X,24,41,y=>y<27?28-(y-24)*.5:26,(x,y,z)=>{if(q(x,z)<22)return undefined;if(y<27)return y===26?lt:C[1];const u=(at_(x,z)*10)%1-.5,v=(y-33.5)/6.5,a=Math.hypot(u*2.5,v),w=Math.atan2(v,u*2.5);return y===28||y===40?C[3]:Math.abs(a-.92)<.13?C[3]:a<.7&&Math.abs((a*7+w/1.05+6)%2-1)<.42?C[3]:a>1.05?C[2]:C[1];});K.c(X,X,42,46,y=>y>44?28:27,(x,y,z)=>y===46?(q(x,z)>26.6?lt:q(x,z)>21?C[0]:C[2]):y===42?C[3]:y===45?C[1]:C[2]);
  /* the crystals: six sided, a lighter point, each side its own blue */
  const gem=(bx,bz,ax,az,len,r,tip,tw)=>{const l=Math.hypot(ax,1,az),D_=[ax/l,1/l,az/l],U=[D_[1],-D_[0],0],ul=Math.hypot(...U);U[0]/=ul;U[1]/=ul;const V_=[D_[1]*U[2]-D_[2]*U[1],D_[2]*U[0]-D_[0]*U[2],D_[0]*U[1]-D_[1]*U[0]],ex=bx+D_[0]*len,ez=bz+D_[2]*len;
    for(let y=46;y<=46+len*D_[1]+2;y++)for(let z=Math.floor(Math.min(bz,ez)-r-1);z<=Math.max(bz,ez)+r+1;z++)for(let x=Math.floor(Math.min(bx,ex)-r-1);x<=Math.max(bx,ex)+r+1;x++){const p=[x-bx,y-46,z-bz],t=p[0]*D_[0]+p[1]*D_[1]+p[2]*D_[2],u=p[0]*U[0]+p[1]*U[1]+p[2]*U[2],v=p[0]*V_[0]+p[1]*V_[1]+p[2]*V_[2];if(t<-r||t>len)continue;const R=t>len-tip?r*(len-t)/tip:r;let m=-1,f=0;const a0=tw;for(let k=0;k<6;k++){const a=a0+k*1.0472,d=u*Math.cos(a)+v*Math.sin(a);if(d>m){m=d;f=k;}}if(m>R*.9)continue;
      const an=a0+f*1.0472,nx=U[0]*Math.cos(an)+V_[0]*Math.sin(an),nz=U[2]*Math.cos(an)+V_[2]*Math.sin(an),side=nx*-.45+nz*.55,off=Math.abs(-u*Math.sin(an)+v*Math.cos(an)),edge=off>R*.5-.55,up=t>len-tip,rim=up&&t<len-tip+1.1;K.put(x,y,z,rim||edge&&side>.2&&(up||hs(t>>2,f,r|0)>.25)?I[up?5:3]:up?(side>.3?I[4]:side>-.1?I[3]:side>-.4?I[1]:I[2]):side>.38?I[0]:side>-.02?I[1]:I[2]);}};
  gem(55.5,55.5,0,0,76,11.5,20,.3);gem(43,49,-.62,-.1,44,7.4,13,.1);gem(68,49,.62,-.1,44,7.4,13,.5);gem(46,42,-.3,-.35,48,6.4,11,.7);gem(65,42,.28,-.35,50,6.4,11,.2);gem(63,67,.12,.28,34,6,11,.4);gem(48,68,-.18,.34,24,5,9,.2);gem(38,61,-.85,.3,20,4,8,.6);gem(72,62,.8,.3,24,4.4,8,.1);gem(68,71,.45,.5,13,3.4,6,.3);gem(56,38,0,-.6,28,5.4,9,.5);},
 {mat:'stone',lights:[[56,70,98,96,1],[12,70,56,96,1],[100,70,56,96,1],[56,122,56,60,1]],jet:[[55.5,60,55.5,18,-1]]},{one:1});

/* ---------- what they do ---------- */
USES.unshift(
  [/^bakery$/i,'read',()=>{snd('place_wood',{vol:.5});say(null,[oneOf(["Smells of bread. The door says ring twice.","Sold out of the good ones by nine.","One loaf left. It has a thumb mark."])]);}],
  [/^fishing hut$/i,'read',()=>{snd('place_wood',{vol:.5});say(null,[oneOf(["Gone fishing. Obviously.","It smells like a long Tuesday.","The net's still wet."])]);}],
  [/^clock tower$/i,'clock',(i,q)=>{const m=Math.floor(T*1440),h=Math.floor(m/60),r=m%60;for(let k=0;k<2;k++)note(NOTES[k?0:2],.014,k*.45);say(null,[r<3?'It\'s '+((h+11)%12+1)+' on the dot.':'It\'s '+((h+11)%12+1)+':'+String(r).padStart(2,'0')+(h<12?' in the morning.':h<18?' in the afternoon.':' at night.')]);}],
  [/^town fountain$/i,'water',(i,q)=>{const f=USES.find(u=>u[0].test('Fountain'));f&&f[2](i,q);}]);
ITEMS.sort((a,b)=>a.cat-b.cat);indexItems();names();
