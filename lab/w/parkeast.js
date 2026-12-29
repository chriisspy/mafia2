/* MAFIA 2 PARKVILLE, THE NEW HALF (29 Dec 2026). Chris: "I would like to add a lot more expansion to this map too. It's basically like a second map where people can live. I want a lot more Easter eggs".
   What stands past the tunnel: the creek, the hedge maze, the ball court, the drive-in cinema, the lighthouse. And on this side of the hill, up the river: the caravans the neighbours moved into, and the ring of old stones.
   buildPark (park.js) lays the ground and the streets and then calls parkEast. What moves or can be used is in parkfun.js, the story of the stone in parkeye.js. */

/* ---------- shapes of our own. Not in the drawer: they only stand here ---------- */
const PKB={};
const pkBig=(n,w,h,d,fill,mat,extra)=>{let m=null;PKB[n]=()=>m||(m=bigModel(w,h,d,fill,mat,extra));};
function pkPut(n,x,y,z){const m=PKB[n](),o=objN++;for(const[a,b,c,id]of m.cells){const X=x+a,Y=y+b,Z=z+c;if(!inG(X,Y,Z))continue;const i=ci(X,Y,Z);W[i]=need(id);OBJ[i]=o;}return o;}
/* a caravan, its door to the front */
const CARV=[[SHU,SHUD,SHUL],[TL[0],TL[2],TL[3]],[BB,BBD,BBL],[TH[0],TH[2],TH[3]]];
CARV.forEach((P_,v)=>pkBig('caravan'+v,80,48,48,put=>{const x0=4,x1=75,z0=8,z1=39,cr=(x,y)=>Math.max(0,(y>33?(y-33)**2*.09:0),x<16?(16-x)**2*.02*(y>20?1:0):0,x>63?(x-63)**2*.02*(y>20?1:0):0);
  for(let y=5;y<41;y++)for(let x=x0;x<=x1;x++)for(let z=z0;z<=z1;z++){const e=Math.min(x-x0,x1-x),f=Math.min(z-z0,z1-z),in_=cr(x,y);if(y>33&&(e<(y-33)*1.1||f<(y-33)*.55))continue;if(y<=33&&y>20&&e<(y-20)*.12)continue;if(e+f<2)continue;const skin=e<3||f<2||y>37||y<7||(y>33&&(e<(y-33)*1.1+3||f<(y-33)*.55+2));if(!skin)continue;
      let c=y===5?IRON2:y<9?P_[1]:y<18?P_[0]:y===18||y===19?WBL:y>35?((x+z)%9===0?WB2:WB):hs(x>>2,y>>1,z>>2+v)<.1?WB2:WB;if(y>12&&y<14)c=P_[2];put(x,y,z,c);}
  /* windows, front and back and at the end, with a frame and a curtain */
  const win=(a,b)=>{for(let x=a;x<=b;x++)for(let y=21;y<=31;y++){const r=x===a||x===b||y===21||y===31;for(const z of[z1,z0])put(x,y,z,r?WBD:y>27&&(x-a)%5<3?CUR:(x-y+60)%7<2?GLH:GL);}};win(9,25);win(56,69);win(29,35);
  /* the door, a step, a little lamp and an awning over it */
  for(let x=39;x<=51;x++)for(let y=7;y<=33;y++){const r=x===39||x===51||y===33;put(x,y,z1,r?WBD:y>21&&y<30&&x>41&&x<49?(y>26?CUR:GL):P_[y===20||y===8?1:0]);}put(48,18,z1+1,KNOB);put(48,17,z1+1,KNOB);for(let x=38;x<=52;x++)for(let z=z1+1;z<z1+7;z++)for(let y=0;y<4;y++)put(x,y,z,y===3?(z%3?PLL:PL):PLD);
  for(let x=35;x<=56;x++)for(let k=0;k<8;k++){put(x,36-(k>>1),z1+k,(x>>2)&1?WBL:P_[0]);}
  /* wheels, the bar it is towed by, legs, a hatch and a chimney on the roof */
  for(const s of[z0,z1-3])for(let a=0;a<4;a++)for(let y=0;y<13;y++)for(let x=22;x<=36;x++){const d=Math.hypot(x-29,y-6);if(d<6.4)put(x,y,s+a,d<2.6?CON[1]:d<3.4?IRON2:IRON);}for(let x=70;x<80;x++)for(const z of[23,24]){put(x,5,z,IRON2);put(x,6,z,IRON);}for(let y=0;y<6;y++)for(const x of[8,9,66,67])for(const z of[12,35])put(x,y,z,IRON);
  for(let x=30;x<44;x++)for(let z=18;z<30;z++)for(let y=41;y<44;y++)put(x,y,z,y===43?WBL:WBD);for(let y=41;y<47;y++)for(let a=0;a<3;a++)for(let b=0;b<3;b++)put(14+a,y,15+b,y===46?IRON:IRON2);},'metal'));
/* an old standing stone, taller than you, and the flat one in the middle with a hollow in it */
for(const v of[0,1,2])pkBig('menhir'+v,32,64,32,put=>{const H=[52,44,57][v];for(let y=0;y<H;y++){const k=y/H,rx=7.4-k*2.2-(k>.86?(k-.86)*22:0)+Math.sin(y*.3+v*2)*.5,rz=4.8-k*1.2-(k>.86?(k-.86)*14:0),lx=16+(v-1)*k*3.4;for(let z=6;z<26;z++)for(let x=3;x<29;x++){const a=(x-lx)/rx,b=(z-16)/rz,q=Math.abs(a)**3+Math.abs(b)**3+hs(x>>2,y>>2,(z>>2)+v)*.24;if(q>1)continue;
    /* moss up from the ground, and an eye scratched in the front of it */
    const n=hs(x>>1,y>>1,(z>>1)+v),e=Math.hypot((x-lx)/1.7,y-H*.62),f=b>.45&&(Math.abs(e-3)<.62||e<.9);put(x,y,z,f?CAVE:n+k*.9<.42?FO[n<.2?2:0]:[MRK[2],6][0]===undefined?RK2:n>.78?RK3:n<.3?RK2:RK);}}},'stone');
pkBig('altar',48,16,48,put=>{for(let y=0;y<13;y++)for(let z=2;z<46;z++)for(let x=2;x<46;x++){const d=Math.hypot(x-23.5,(z-23.5)*1.08),r=(y<3?20:y<9?16:21)+hs(x>>2,y>>1,z>>2)*1.6;if(d>r)continue;const top=y===12;if(top&&d<6.5)continue;if(y>9&&d<5)continue;
    const an=Math.atan2(z-23.5,x-23.5),cut=top&&(Math.abs(d-9.5)<.6||Math.abs(d-17)<.6||d>10&&d<16.4&&Math.abs(((an*8/Math.PI+16)%1)-.5)<.09);const n=hs(x>>1,y,z>>1);put(x,y,z,cut?CAVE:n<.1?FO[2]:top?n>.7?RK3:RK:n>.6?RK:RK2);}},'stone');
/* the net at the end of the court. The board looks along the court */
for(const s of[0,1])pkBig('hoop'+s,48,64,48,put=>{const X=x=>s?47-x:x;for(let y=0;y<52;y++)for(let a=0;a<3;a++)for(let b=0;b<3;b++)put(X(8+a),y,22+b,y%13===12?IRON2:IRN[a]);for(let x=10;x<17;x++)for(const y of[46,47])for(const z of[22,23,24])put(X(x),y,z,IRN[1]);
  for(let y=36;y<59;y++)for(let z=8;z<40;z++){const e=y===36||y===58||z===8||z===39,q=y>40&&y<52&&z>17&&z<30&&(y===41||y===51||z===18||z===29);for(const x of[16,17])put(X(x),y,z,e?RED:q?RED:WB);}
  for(let a=0;a<48;a++){const t=a/48*6.283,c=Math.cos(t),n=Math.sin(t);put(X(26+c*6),40,23.5+n*6,TL[0]);for(let y=31;y<40;y++)if((a+(y&1)*2)%4===0)put(X(26+c*(6-(40-y)*.24)),y,23.5+n*(6-(40-y)*.24),WBL);}},'metal');
/* the lighthouse: white and red, a gallery with a rail, glass all round the lamp, a dome */
pkBig('lighthouse',80,176,80,put=>{const C0=39.5;for(let y=0;y<176;y++){const r=y<8?31-(y>>2)*2:y<118?25-(y-8)*.082:0;if(r)for(let z=0;z<80;z++)for(let x=0;x<80;x++){const d=Math.hypot(x-C0,z-C0);if(d>r||d<r-3&&y>1&&y!==117&&y!==7)continue;if(y<8){put(x,y,z,hs(x>>2,y>>1,z>>2)>.6?RK3:y===7?RK:RK2);continue;}
      const an=(Math.atan2(z-C0,x-C0)/6.28318+1)%1,row=y>>3,j=(an*26+(row&1)*.5)%1,red=((y-8)/22|0)%2===1,seam=(y&7)===0||j<.05;put(x,y,z,red?(seam?REDD:hs(an*26|0,row,5)>.8?REDD:RED):(seam?WBD:hs(an*26|0,row,5)>.75?WB2:x<C0-8?WBL:WB));}
    /* the gallery, the rail */
    if(y>=114&&y<119)for(let z=0;z<80;z++)for(let x=0;x<80;x++){const d=Math.hypot(x-C0,z-C0);if(d<=(y>116?24:21)&&d>8)put(x,y,z,y===118?((x+z)%5?CON[0]:CON[1]):y>116?WBL:WBD);}
    if(y>=119&&y<130)for(let a=0;a<160;a++){const t=a/160*6.28318,on=y===129||y===124||a%10===0;if(on)put(C0+Math.cos(t)*22.6,y,C0+Math.sin(t)*22.6,y===129?RED:IRON2);}
    /* the lamp room */
    if(y>=119&&y<144)for(let z=0;z<80;z++)for(let x=0;x<80;x++){const d=Math.hypot(x-C0,z-C0),an=(Math.atan2(z-C0,x-C0)/6.28318+1)%1;if(d<=13&&d>11.2)put(x,y,z,y<122||y>141?IRON2:an*8%1<.12?IRON2:(y+(an*60|0))%9<2?GLH:GL);else if(d<5.5&&y>121&&y<140)put(x,y,z,LAMP);}
    if(y>=144&&y<164)for(let z=0;z<80;z++)for(let x=0;x<80;x++){const d=Math.hypot(x-C0,z-C0),R=15.5*Math.sqrt(Math.max(0,1-((y-144)/17)**2));if(d<=R)put(x,y,z,(Math.atan2(z-C0,x-C0)*8/3.1416+16)%2<.22?REDD:x<C0-3&&y>148?TL[3]:RED);}
    if(y>=160&&y<174)for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)if(y<165||!a&&!b)put(C0+a,y,C0+b,IRON2);}
  /* windows up the front, each in its frame */
  for(const y0 of[36,66,94])for(let y=0;y<12;y++)for(let x=-4;x<5;x++){const e=Math.abs(x)===4||y===0||y>10-(Math.abs(x)>2?1:0);const r=25-(y0+y-8)*.082,z=C0+Math.sqrt(r*r-x*x);for(let k=0;k<2;k++)put(C0+x,y0+y,z+k-.4,e?WBD:k?0:(x+y)%5<2?GLH:GL);}},'stone',(cx,cy,cz)=>cy===8&&cz===3&&cx===2?{light:[8,8,30,170]}:0);
/* a red telephone box */
pkBig('phone',32,48,32,put=>{for(let y=0;y<46;y++)for(let z=6;z<26;z++)for(let x=6;x<26;x++){const a=Math.min(x-6,25-x),b=Math.min(z-6,25-z),e=Math.min(a,b);if(y>42&&e<(y-42)*2)continue;const c=a<2&&b<2;if(y<3){put(x,y,z,y===2?RED:IRON2);continue;}if(y>36){put(x,y,z,y>38&&y<42&&e===0&&!c?(a>3||b>3?(((a>b?a:b)*3+y)%4<2?IRON2:WBL):WBL):y===37||y===42?REDD:RED);continue;}
    if(e>1){continue;}if(e===1&&!c)continue;const u=a>b?a:b,f=c||y<9||y===35||y===36;put(x,y,z,f?(c&&a===0&&b===0?REDD:RED):(u%4===1||(y-9)%6===0)?RED:(x+z-y+60)%8<2?GLH:GL);}
  for(let y=16;y<28;y++)for(let x=12;x<20;x++)put(x,y,9,y>24?IRON:IRON2);for(let y=18;y<26;y++)put(13,y,10,IRON);for(let x=9;x<23;x++)for(let z=9;z<23;z++)put(x,36,z,LAMP);},'metal',(cx,cy,cz)=>cy===2&&!cx&&!cz?{light:[16,2,16,40]}:0);
/* a piece of paper nailed to a post: LOST */
pkBig('poster',16,32,16,put=>{for(let y=0;y<26;y++)for(let a=7;a<9;a++)for(let b=6;b<8;b++)put(a,y,b,y>24?TIM2:a===7?TIM:TIMD);for(let y=10;y<24;y++)for(let x=2;x<14;x++){const u=x-2,v=23-y;let c=PLA;if(v<4&&v>0&&u>0&&u<11)c=(u*7+v)%4<2?RED:PLA;else if(v>4&&v<11&&u>2&&u<9)c=(v===5&&(u===3||u===8))||(v>5&&v<10)?(v===7&&(u===4||u===7)?IRON2:v===8&&(u===5||u===6)?IRON2:LG2):PLA;else if(v===12)c=u>1&&u<10&&u%3?IRON:PLA;put(x,y,8,c);}put(8,23,9,IRN[3]);},'wood');

/* the hedge maze: always the same one. W_ x H_ rooms of two squares, a hedge between */
function mazeOf(w,h,sd){const open=new Set(),seen=new Set([0]),st=[0];let k=0;while(st.length){const c=st[st.length-1],x=c%w,z=c/w|0,L=[[1,0],[-1,0],[0,1],[0,-1]].filter(([a,b])=>x+a>=0&&x+a<w&&z+b>=0&&z+b<h&&!seen.has(x+a+w*(z+b)));if(!L.length){st.pop();continue;}const[a,b]=L[hs(c,++k,sd)*L.length|0],n=x+a+w*(z+b);seen.add(n);st.push(n);open.add(Math.min(c,n)+(a?'r':'d'));}return open;}
const MAZE={x:220,z:95,w:13,h:4};
/* where things are, for parkfun.js and parkeye.js */
const SPOT={court:[273,65,292,79],ring:[172,21],film:[275,107],light:[300,159],phone:[96,99],relic:[72,148],chest:[331,149],poster:[[98,99],[214,85],[86,139]],vans:[[163,37,0],[177,37,1],[177,45,2],[163,45,3]],mazeMid:[MAZE.x+3*6+1,MAZE.z+4]};
/* where nothing grows by itself */
const CLEARED=[[269,62,296,84],[268,104,297,131],[217,94,262,109],[161,35,184,51],[163,13,181,31]];
function parkEast(K,o){const{S,put,V}=K,{trail,many,free,bare,is_,water,HL,D,stall}=o;
  /* THE CREEK, from the rocks at the foot of the hill to a pond, with two footbridges */
  {const cz=x=>56+1.7*Math.sin(x*.12)+.9*Math.sin(x*.31+1),wet=(x,z)=>x>220&&x<303&&Math.abs(z-cz(x))<1.25+.35*Math.sin(x*.5)||Math.hypot((x-306)/7.4,(z-56)/3.7)<1;
    for(let z=50;z<63;z++)for(let x=218;x<318;x++){if(!is_(x,z,o.GI)||at(x,1,z))continue;if(wet(x,z)){S(x,0,z,0);water[x+GX*z]=1;}else if([[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>wet(x+a,z+b))&&hs(x>>1,z,131)<.62)V('Sand',x,0,z);}
    for(const x0 of[244,281])for(let z=52;z<61;z++)for(let x=x0;x<x0+2;x++)if(!at(x,0,z)){V('Deck',x,0,z);water[x+GX*z]=2;}
    many([['Boulder',220,55],['Boulder',220,57],['Boulder',221,58],['Reeds',299,53],['Reeds',313,55],['Reeds',312,59],['Reeds',302,59],['Bench',306,61,0],['Bench',262,51,2],['Bench',228,51,2],['Lamp post',246,51],['Lamp post',283,51],['Lamp post',304,62],['Lamp post',230,61]]);
    trail([[216,52],[230,52],[244,51],[262,52],[281,51],[300,51],[316,52],[322,52]]);trail([[244,50],[244,52]]);trail([[244,61],[244,72],[244,83]]);trail([[244,61],[262,61],[281,61],[298,61],[306,62]]);trail([[244,108],[244,118],[244,129]]);}

  /* THE BALL COURT */
  {const[a,b,c,d]=SPOT.court,w=(c-a+1)*16,h=(d-b+1)*16,F=BB2,KY=TL[0],E=SHU;paintGround(a,b,c,d,(X,Z)=>{const u=Math.min(X,w-X),v=Math.min(Z,h-Z),m=Math.abs(Z-h/2),x0=20,e=Math.min(u-x0,v-14);if(Math.abs(e)<1.5)return WHT2;if(e<0)return hs(X&15,Z&15,133)>.96?SHUD:E;if(Math.abs(X-w/2)<1.2)return WHT2;const r=Math.hypot(X-w/2,Z-h/2);if(Math.abs(r-26)<1.2)return WHT2;
      const k=u-x0;if(k<62&&Math.abs(m-26)<1.2||Math.abs(k-62)<1.2&&m<27)return WHT2;if(k>60&&Math.abs(Math.hypot(k-62,m)-26)<1.1)return WHT2;if(k<62&&m<26)return hs(X&15,Z&15,134)>.96?TL[1]:KY;if(r<26)return KY;return hs(X&15,Z&15,132)>.965?BB:F;});
    pkPut('hoop0',a+1,1,72);pkPut('hoop1',c-1,1,72);for(let x=a-1;x<=c+1;x++){if(x<281||x>284)V('Iron fence',x,1,b-1);if(x<279||x>286)V('Iron fence',x,1,d+1);}for(let z=b-1;z<=d+1;z++){V('Iron fence',a-1,1,z);V('Iron fence',c+1,1,z);}for(let x=279;x<=286;x++)for(let z=d+1;z<83;z++)if(is_(x,z,o.GI))V('Paving',x,0,z);for(let x=281;x<=284;x++)for(let z=62;z<b;z++)if(is_(x,z,o.GI))V('Paving',x,0,z);
    many([['Bench',276,81,2],['Bench',289,81,2],['Bin',287,81],['Lamp post',278,82],['Lamp post',287,63],['Lamp post',272,63]]);}

  /* THE HEDGE MAZE. In at the street, and something in the middle of it */
  {const{x:X0,z:Z0,w,h}=MAZE,O=mazeOf(w,h,41);for(let z=0;z<=h*3;z++)for(let x=0;x<=w*3;x++){const X=X0+x,Z=Z0+z;if(!at(X,0,Z))continue;V('Gravel',X,0,Z);for(let y=1;y<4;y++){W[ci(X,y,Z)]=0;OBJ[ci(X,y,Z)]=0;}const cx=x/3|0,cz=z/3|0,a=x%3===0,b=z%3===0;let on=a||b;
      if(a&&!b&&x>0&&x<w*3)on=!O.has(cx-1+w*cz+'r');else if(b&&!a&&z>0&&z<h*3)on=!O.has(cx+w*(cz-1)+'d');if(!z&&(cx===1||cx===w-2)&&!a)on=false;if(cx===6&&(cz===1||cz===2)&&!a&&(b?cz===2:1))on=false;if(on)V('Hedge',X,1,Z);}
    for(const x of[X0+4,X0+3*(w-2)+1])for(let z=93;z<95;z++)for(let a=0;a<2;a++)if(is_(x+a,z,o.GI))V('Gravel',x+a,0,z);many([['Lamp post',X0+2,93],['Lamp post',X0+w*3-1,94]]);}

  /* THE DRIVE-IN: a big white screen, a yard to park in, a stall. What is on it is in parkfun.js */
  {const[x0,z0]=SPOT.film;for(let z=z0+2;z<=126;z++)for(let x=271;x<=294;x++)if(D(x,z)>3)V('Gravel',x,0,z);for(let z=126;z<131;z++)for(let x=281;x<=284;x++){const d=D(x,z);if(d>1)V('Concrete',x,0,z);}
    for(let x=x0;x<x0+16;x++)for(let y=1;y<=6;y++)V(y===1||y===6||x===x0||x===x0+15?'Dark boards':'White paint',x,y,z0);for(const x of[x0-1,x0+16])for(let y=1;y<=7;y++)V('Dark boards',x,y,z0);
    for(let x=270;x<=295;x++)if(x<x0-1||x>x0+16)V('Hedge',x,1,z0);for(let z=z0;z<=126;z++){V('Hedge',270,1,z);V('Hedge',295,1,z);}for(let x=270;x<=295;x++)if(x<280||x>285)V('Hedge',x,1,126);
    for(const x of[275,280,285,290])for(const z of[114,119])put('Lantern',x,1,z);stall(288,123,'Clay paint','Candy stripes',['Teapot','Fruit bowl','Teapot']);many([['Bin',287,124],['Bench',273,124,0],['Neon sign',278,127]]);}

  /* THE LIGHTHOUSE on its rock, a plank walk out to it */
  {const[a,b]=SPOT.light;for(let z=b-7;z<=Math.min(GZ-EDGE_-1,b+5);z++)for(let x=a-7;x<=a+7;x++){const r=Math.hypot(x-a,(z-b)*1.1)+(hs(x>>1,z>>1,135)-.5)*1.6;if(r<5.6){V('Rock',x,0,z);water[x+GX*z]=2;if(r>4.3&&z>b-3&&hs(x,z,136)>.4)put('Boulder',x,1,z);}}
    for(let z=147;z<=b-4;z++)for(let x=a-1;x<=a+1;x++){if(at(x,1,z)){W[ci(x,1,z)]=0;OBJ[ci(x,1,z)]=0;}V('Deck',x,0,z);water[x+GX*z]=2;}pkPut('lighthouse',a,1,b);many([['Ship lantern',a-1,b-5],['Ship lantern',a+1,b-9],['Barrel',a+4,b-3],['Crate',a-4,b-3],['Anchor',a+5,b],['Buoy',a-9,b+1]]);}

  /* ROUND THE FOOT OF THE HILL: planks over the water, from one beach to the other */
  {const L=[[180,148],[182,153],[184,158],[190,159],[202,159],[208,158],[210,153],[212,148]];for(let i=1;i<L.length;i++){const[a,b]=L[i-1],[c,d]=L[i],n=Math.ceil(Math.hypot(c-a,d-b)*2);for(let k=0;k<=n;k++){const t=k/n,x=Math.round(a+(c-a)*t),z=Math.round(b+(d-b)*t);for(const[u,v]of[[0,0],[1,0],[0,1],[1,1]]){const X=x+u,Z=z+v;for(let y=1;y<4;y++){W[ci(X,y,Z)]=0;OBJ[ci(X,y,Z)]=0;}V('Deck',X,0,Z);water[X+GX*Z]=2;}}}
    many([['Ship lantern',190,161],['Ship lantern',203,161],['Bench',196,161,2]]);for(let x=188;x<206;x++)if(!at(x,0,161)){V('Deck',x,0,161);water[x+GX*161]=2;}}

  /* THE CARAVANS: this is where everybody lives now that their houses are for sale. A fire in the middle */
  {trail([[172,32],[173,38],[173,50],[166,53],[158,56]]);for(const[x,z,v]of SPOT.vans){pkPut('caravan'+v,x+2,1,z+1);trail([[x+2,z+3],[173,z+3]]);for(let a=1;a<4;a++)V('Paving',x+a,0,z+3);}
    put('Campfire',169,1,43);many([['Log',167,43],['Log',171,43],['Log',169,45],['Washing line',181,51],['Parasol',182,42],['Chair',181,42,3],['Lamp post',171,36],['Lamp post',175,49],['Barrel',168,38],['Crate',183,46],['Flower pot',163,41],['Flower pot',181,41],['Flower pot',177,49],['Bin',171,51],['Barbecue',167,49],['Garden gnome',164,49]]);}

  /* THE OLD STONES, up in the woods where the path stops */
  {const[a,b]=SPOT.ring;for(let z=b-7;z<=b+7;z++)for(let x=a-8;x<=a+8;x++){const r=Math.hypot(x-a,z-b);if(r<6.6&&!HL(x,z)&&at(x,0,z)){V('Moss',x,0,z);for(let y=1;y<3;y++){W[ci(x,y,z)]=0;OBJ[ci(x,y,z)]=0;}}}
    for(let k=0;k<7;k++){const t=(k+.5)/7*6.28318-Math.PI/2;pkPut('menhir'+k%3,Math.round(a+Math.cos(t)*5),1,Math.round(b+Math.sin(t)*4.6));}pkPut('altar',a,1,b);trail([[172,32],[171,29],[172,26]]);
    /* the ground in the ring: worn earth in the middle, moss, then grass, with no edge you could lay a ruler on */
    paintRing(a+1,b+1,HL);}

  /* odds and ends */
  for(const[x,z]of SPOT.poster)pkPut('poster',x,1,z);pkPut('phone',SPOT.phone[0],1,SPOT.phone[1]);}
