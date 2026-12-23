/* MAFIA 2 island builder test: the small suburban house people would start with (22 Dec 2026). Chris: "show me the suburban house now".
   island-test.html?house=1. Every bit of it is a block out of the drawer, so whoever lives there can change it. Nothing built on that page is saved.
   The first half is the new suburb blocks (they are in the drawers everywhere), the second half is the house. */

/* the low roof over a porch, a white gutter along its front edge. smart.js turns its corners and runs it into bigger roofs */
{const S={m:[ASP[1],ASP[0],P(0x363642),P(0x7b7b8c)],i:-1},g=r=>{const A=[(x,z)=>z,(x,z)=>15-x,(x,z)=>15-z,x=>x][r];return(x,y,z)=>{const u=A(x,z),h=15-(u*7/15|0);if(u>=14)return y>=4&&y<=8?(y===8?WBL:y===4?WBD:WB):0;return y>h||y<h-3?0:y===h-3?WB2:[ASP[1],8|[1,2,4,3][r]];};},ids=[0,1,2,3].map(r=>model(g(r),{mat:'stone',fam:'p',rr:r,rs:S}));
 for(const id of ids)KIND[id]=30;ID['Porch roof']=ids;item('Porch roof',2,{ids,auto:'porch',mat:'stone',from:'Parkville'});}
const postCol=(m,x,y,z)=>{if(x<5||x>10||z<5||z>10)return 0;const in4=x>=6&&x<=9&&z>=6&&z<=9,ft=!(m&1)&&y<3,cp=!(m&2)&&y>=13;if(!ft&&!cp&&!in4)return 0;return(ft&&y===2)||(cp&&y===15)?WBL:(!(m&1)&&y===3)||(!(m&2)&&y===12)?WBD:x<=6?WBL:x>=9?WB2:WB;};
one('Porch post',3,'Parkville',(x,y,z)=>postCol(0,x,y,z),{mat:'wood'});
one('Brick chimney',2,'Parkville',(x,y,z)=>{const lip=y>=11&&y<14,pot=y>=14,a=pot?5:lip?2:3,b=pot?10:lip?13:12;if(x<a||x>b||z<a||z>b)return 0;if(pot)return x>5&&x<10&&z>5&&z<10&&y===15?CAVE:y===15?TC:TCD;if(lip)return y===13?CON[2]:CON[1];return X_RBR;},{mat:'stone',smoke:1});
one('White garage door',1,'Parkville',face((u,v,top)=>top?CON[0]:v%8===7?GRV[0]:v%8===6?WB:(u%8===1&&v%8<6&&v%8>0)||(v%8===5&&u%8>0&&u%8<7)?GRV[2]:(u%8===6&&v%8>0&&v%8<6)||(v%8===1&&u%8>0&&u%8<7)?WB:CON[0]),FULLW({mat:'metal'}));

/* ---------- the yard ---------- */
joinSet('Tall fence',21,m=>(x,y,z)=>{m=m||3;const mid=x>=7&&x<=8&&z>=7&&z<=8,a=mid?0:arms(m,x,z);if(!mid&&(!a||(a===1?z<7||z>8:x<7||x>8)))return 0;const u=mid?(m&3?x:z):a===1?x:z,b=u>>2,top=14+(b&1);if(y>top)return 0;
  if((u&3)===3)return y===top?0:PLD;if(y===top)return PLL;if(y===3||y===11)return PLD;return hs(b,m&3?1:2,y>>2)>.72?PL2:b&1?PL:PL2;},3,'Parkville','wood');
four('Wheelie bin',3,'Parkville',(x,y,z)=>{if(y<3&&z<=5&&(x===3||x===4||x===11||x===12))return z>=2?IRON2:0;const g=y>10?0:(10-y)>>2;if(y<11)return y>=1&&x>=3+(g>1)&&x<=12-(g>1)&&z>=3&&z<=12-g?(x===3||x===12?SHUD:y%5===4?SHUD:z>=11-g&&y>5&&y<9&&x>5&&x<10?WB2:SHU):0;
  if(y===11)return x>=2&&x<=13&&z>=2&&z<=13?FLY2:0;if(y===12)return x>=3&&x<=12&&z>=3&&z<=12?FLY:0;return y===13&&z===3&&x>=4&&x<=11?FLY2:0;},{mat:'metal'});
four('Wall lamp',3,'Parkville',(x,y,z)=>{if(x<5||x>10||z>6)return 0;if(z<1)return y>=4&&y<=12&&x>=6&&x<=9?IRON2:0;if(y===12)return z<=5&&x>=6&&x<=9?IRON2:0;if(y===11)return IRON;if(y>=5&&y<11)return x>=6&&x<=9&&z>=1&&z<=5?((x===6||x===9)&&(z===1||z===5)?IRON2:LAMP):0;return y===4&&x>=6&&x<=9&&z>=1&&z<=5?IRON2:0;},{mat:'metal',light:[8,8,9,62]});
/* the washing line that turns: a post, four arms, three rounds of line, the washing */
const HOIST=bigModel(48,48,48,put=>{for(let y=0;y<33;y++)for(let a=0;a<2;a++)for(let b=0;b<2;b++)put(23+a,y,23+b,y%9===4?IRN[2]:a?IRN[0]:IRN[1]);const lift=r=>29+r*.22;
  for(const[dx,dz]of[[1,1],[1,-1],[-1,1],[-1,-1]])for(let r=0;r<=21;r+=.5){const X=23.5+dx*(r+.5),Z=23.5+dz*(r+.5);put(X,lift(r),Z,IRN[0]);put(X,lift(r)-1,Z,IRN[2]);if(r<9)put(23.5+dx*(r+.5),22+r*.95,23.5+dz*(r+.5),IRN[2]);}
  for(const r of[9,15,21])for(let u=-r;u<=r;u++)for(const s of[-1,1]){put(23.5+u,lift(r),23.5+s*(r+.5),IRN[1]);put(23.5+s*(r+.5),lift(r),23.5+u,IRN[1]);}
  const hang=(r,s,side,u0,w,h,f)=>{for(let i=0;i<w;i++)for(let j=0;j<h;j++){const c=f(i,j);if(!c)continue;const u=23.5+u0+i,v=23.5+s*(r+.5),y=lift(r)-1-j;if(side)put(v,y,u,c);else put(u,y,v,c);}};
  const shirt=(a,b)=>(i,j)=>j<4||(i>2&&i<9)?(j===0&&i>4&&i<7?0:i===3||j===10?b:a):0;
  hang(21,1,0,-17,15,17,(i,j)=>j===3||j===4||j===13?BBL:i===14?WBD:WB);hang(21,1,0,3,12,11,shirt(RED,REDD));hang(21,-1,0,-12,16,16,(i,j)=>(i>>1)%3===0?PNK[0]:PNK[1]);hang(21,-1,1,-14,12,11,shirt(BB,BBD));hang(21,-1,1,3,10,15,(i,j)=>j%5<2?FLY:WB);hang(15,1,1,-8,12,11,shirt(SAGE[0],SAGE[2]));hang(21,1,1,-16,11,14,(i,j)=>i>4&&i<6&&j>4?0:BLU3[i%5===0?1:0]);hang(21,1,1,2,14,15,(i,j)=>i===13?WBD:j%6===5?PNK[0]:WB);},'metal');
item('Washing line',3,{big:HOIST,step:3,mat:'metal',from:'Parkville'});
/* the family car */
const AUG=P(0x4b6f86),AUGL=P(0x86b4c4);
const CAR=bigModel(48,32,48,put=>{const X0=12,X1=35,Z0=1,Z1=46,at_=(z,y)=>{const f=y<6?1:0;return[Z0+f,Z1-f];};
  for(let y=2;y<22;y++)for(let z=Z0;z<=Z1;z++)for(let x=X0;x<=X1;x++){const sx=Math.min(x-X0,X1-x),sz=Math.min(z-Z0,Z1-z),front=z>23;let c=0;
    if(y<13){if(sx+sz<3||(sx<1&&y>11)||(y>=12&&(front?z>44:z<3)))continue;const wh=Math.min(Math.hypot(z-10,y-4),Math.hypot(z-37,y-4));if(sx<4&&wh<5.4)continue;if(y<3&&sx<1)continue;
      const hood=z>32;if(hood&&y>11-(z>41?1:0))continue;
      c=y<=3?IRON2:y===8&&sx===0?SHUL:y<=5?SHUD:SHU;if(y>=11&&sx>0)c=hood?SHUL:SHU;if(hood&&y===11&&sx===5)c=SHU;
      if(sx===0&&(z===22||z===33)&&y>3)c=SHUD;if(sx===0&&y===9&&(z===20||z===31))c=IRN[1];
      if(sz===0||(sz===1&&sx<2)){const w=x-X0;if(y>=3&&y<=5)c=y===5?IRN[3]:IRN[0];else if(front){if(y>=7&&y<=9)c=sx<5?(sx===0?PUM[0]:y===7?WB2:WBL):y===8?IRN[1]:IRON2;}else if(y>=7&&y<=9)c=sx<4?(y===9?REDD:RED):y<=8&&w>7&&w<16?FLW:SHU;}
    }else{const a=y-13,zf=33-a*1.1,zb=3+a*.3,ins=1+(a>>2);if(z>zf||z<zb||sx<ins)continue;const es=sx===ins,ef=z>zf-1.2,eb=z<zb+1.2;
      if(y>=20){if(y===21&&(sx<ins+1||z>zf-2||z<zb+2))continue;c=y===21?WB:WB2;}
      else if(ef||eb||es){const post=sx<=ins+(ef||eb?1:0)&&(ef||eb)?1:es&&(z===13||z===23||z===22)?1:0;c=y===13||post?SHU:((x+y+z)%9<2)?AUGL:AUG;}else c=AUG;}
    put(x,y,z,c);}
  for(const wz of[10,37])for(const s of[0,1])for(let a=0;a<4;a++)for(let y=0;y<9;y++)for(let z=wz-5;z<=wz+5;z++){const d=Math.hypot(z-wz,y-4),x=s?X1-a:X0+a;if(d<4.6)put(x,y,z,a===0&&d<2.4?(d<1?IRON:IRN[0]):d>3.6?IRON2:ASP[1]);}
  for(const s of[0,1])for(let a=1;a<3;a++)for(let y=13;y<15;y++)put(s?X1+a-1:X0-a+1,y,30,SHUD);},'metal');
item('Family car',3,{big:CAR,step:3,mat:'metal',from:'Parkville'});
/* a sign on an empty block of land */
const SALE=bigModel(32,32,16,put=>{const F=['111 111 11.','1.. 1.1 1.1','11. 1.1 11.','1.. 1.1 1.1','1.. 111 1.1'],L=['111 111 1.. 111','1.. 1.1 1.. 1..','111 111 1.. 11.','..1 1.1 1.. 1..','111 1.1 111 111'];
  for(let y=0;y<27;y++)for(const x of[6,7,24,25])for(const z of[7,8])put(x,y,z,y>24?WBL:x&1?WB2:WB);
  for(let y=8;y<25;y++)for(let x=5;x<=26;x++){const e=x===5||x===26||y===8||y===24;for(const s of[0,1]){const u=s?31-x:x,t=y>=17&&y<=21?F[21-y][u-11]:y>=10&&y<=14?L[14-y][u-8]:0;put(x,y,s?6:9,e?(y===8?WBD:WBL):t==='1'?WHT2:y>15?RED:BLU3[0]);}for(const z of[7,8])put(x,y,z,WB2);}},'wood');
item('For sale sign',3,{big:SALE,step:3,mat:'wood',from:'Parkville'});
/* ---------- the street ---------- */
slab('Concrete','Parkville',(x,z)=>x===15||z===15?CON[1]:hs(x,z,71)>.93?CON[1]:hs(x>>1,z>>1,72)>.9?CON[2]:CON[0]);
const kerbCol=(u,x,y,z)=>{if(y<12)return dirt(x,y,z);if(u===9||u===10)return y>13?0:GRV[3];if(y<15)return u<9?CON[1]:GRV[0];if(u<9)return u===8?CON[2]:(x+z===0?GRV[0]:hs(x,z,73)>.9?CON[1]:CON[0]);return hs(x,z,74)>.85?GRV[0]:GRV[1];};
{const ids=[(x,z)=>z,(x,z)=>15-x,(x,z)=>15-z,x=>x].map(A=>model((x,y,z)=>kerbCol(A(x,z),x,y,z),FULLW({mat:'stone'})));ID.Kerb=ids;item('Kerb',5,{ids,auto:'kerb',mat:'stone',from:'Parkville'});}

/* where you cross: white bars the way the cars go */
slab('Crossing','Parkville',(x,z)=>(z&7)<5&&z<15?(hs(x,z,75)>.92?CON[1]:WHT2):X_ROAD,'stone',ASP[1]);
/* little letters, five high */
const LT={P:'111,1.1,111,1..,1..',A:'.1.,1.1,111,1.1,1.1',R:'11.,1.1,11.,1.1,1.1',K:'1.1,1.1,11.,1.1,1.1',V:'1.1,1.1,1.1,.1.,.1.',I:'111,.1.,.1.,.1.,111',L:'1..,1..,1..,1..,111',E:'111,1..,11.,1..,111',B:'11.,1.1,11.,1.1,11.',U:'1.1,1.1,1.1,1.1,111',S:'111,1..,111,..1,111',F:'111,1..,11.,1..,1..',O:'111,1.1,1.1,1.1,111'};
/* is this spot (u across from the left, v down from the top) part of the word? k: how big */
const word=(w,u,v,k=1)=>{u=Math.floor(u/k);v=Math.floor(v/k);if(u<0||v<0||v>4)return false;const c=w[u>>2],i=u&3;return!!c&&i<3&&LT[c].split(',')[v][i]==='1';};
/* the same letters eight high with thick bars across, for writing on small upright things: seen from above, a thin bar can fall between two rows */
const tall8=(w,u,v)=>v>=0&&v<8&&word(w,u,[0,0,1,2,2,3,4,4][v]);
const busPic=(u,v)=>{const c=['..........','WWWWWWWWWW','WBBWBBWBBW','WBBWBBWBBW','WWWWWWWWWW','WWWWWWWWWY','WWWWWWWWWW','.KK....KK.','.KK....KK.','..........'][v];return{W:WHT2,B:BLU3[1],Y:FLY,K:IRON2}[c&&c[u]]||0;};
const BSTOP=bigModel(16,48,16,put=>{for(let y=0;y<44;y++)for(let x=7;x<9;x++)for(let z=6;z<8;z++)put(x,y,z,y<2?IRON2:x===7?IRN[1]:IRN[2]);
  for(let y=31;y<45;y++)for(let x=1;x<15;x++){const e=x===1||x===14||y===31||y===44;if((x===1||x===14)&&(y===31||y===44))continue;for(const z of[8,9])put(x,y,z,e?WHT2:z===9?(busPic(x-3,42-y)||BLU3[0]):BLU3[1]);}
  for(let y=16;y<24;y++)for(let x=4;x<12;x++)put(x,y,8,x===4||x===11||y===16||y===23?IRON2:(y&1)&&x>5&&x<10?GRV[0]:WHT2);},'metal');
item('Bus stop',3,{big:BSTOP,step:3,mat:'metal',from:'Parkville'});
/* painted planks in a white frame between two brick posts with stone caps, a brick bed of flowers along the foot (23 Dec 2026, his word on the plain one: "too simple") */
const PSIGN=bigModel(80,32,16,put=>{
  const plk=(x,y)=>{const r=(y-7)>>2,u=(y-7)&3,q=(x+r*19)%31;if(u===3||q===0)return SHUD;if((q===2||q===29)&&u===1)return SHUD;const h=hs((x+r*11)>>2,y,61);return u===2&&h<.5?SHUL:h<.13?SHUD:h>.92?SHUL:SHU;};
  for(let x=1;x<79;x++)for(let y=0;y<30;y++)for(let z=2;z<14;z++){const L=x<8,post=L||x>71,px=L?x-1:71-x+7;
    if(post){if(y<24){if(z<4||z>11)continue;const w=y===3||y===2;put(x,y,z,w?CON[y===3?2:1]:X_RBR);}else if(y<26){if(z<3||z>12)continue;put(x,y,z,CON[y===25?2:hs(x>>1,z>>1,62)<.3?1:0]);}else if(y<28){if(px<1||px>5||z<4||z>11)continue;put(x,y,z,CON[y===27&&hs(x,z,63)>.25?2:1]);}else if(px>1&&px<5&&z>5&&z<10)put(x,y,z,CON[y===29?2:0]);continue;}
    /* the bed along the foot */
    if(y<5){if(z<4)continue;if(y===4){if(z===4||z===13)put(x,y,z,CON[hs(x>>1,0,64)<.3?1:2]);else put(x,y,z,SOIL[(x*7+z*3)%3]);}else if(z===4||z===13)put(x,y,z,X_RBR);else put(x,y,z,SOIL[0]);continue;}
    if(z>9&&z<13&&y<9){const h=hs(x>>1,z,65);if(h<.62&&y<=5+(h*5|0))put(x,y,z,y===5+(h*5|0)&&h>.12?[FLR,FLY,FLW,FLP][(x>>1)*7+z&3]:FO[hs(x,y,66)<.5?0:1]);continue;}
    if(z<5||z>9||y>23||y<6)continue;const fr=y>21||y<8;
    if(fr){put(x,y,z,y===23||y===7?WBL:y===22||y===6?WB2:hs(x>>2,y,67)<.2?WB2:WB);continue;}if(z===9)continue;
    const u=x-9,v=20-y,q=u%7>>1;put(x,y,z,z===8?(plk(x,y)):SHUD);
    if(z===8&&u>=0&&u<62&&q<3&&word('PARKVILLE',(u/7|0)*4+q,v>>1))put(x,y,9,y&1&&hs(x,y,68)<.12?WB2:WHT2);}},'stone');
item('Parkville sign',3,{big:PSIGN,step:5,mat:'stone',from:'Parkville'});
/* the playground */
/* one seat on its two chains, hanging at the slant a. It is its own piece because it is painted again as it goes to and fro (use.js swPaint) */
function swSeat(k,a,put){const X=[8,34][k],s=[BLU3,[FLY,FLY2]][k],c=Math.cos(a),n=Math.sin(a),at=(x,l,w,v)=>put(x,39-l*c+w*n,15.5+l*n+w*c,v);
  for(const x of[X,X+20])for(let l=1;l<27;l+=.5)for(const w of[-.5,.5])at(x,l,w,(l|0)&1?IRN[0]:IRN[2]);
  for(let x=X-1;x<X+22;x++)for(let w=-3;w<4;w+=.5)for(const l of[27,27.5,28])at(x,l,w,s[l===27?0:1]);}
const SWING=bigModel(64,48,32,put=>{for(const X of[4,58])for(let y=0;y<40;y++){const o=Math.round((39-y)*.33);for(let a=0;a<2;a++)for(let b=0;b<2;b++){put(X+a,y,15-o+b,y%12===11?WHT2:RED);put(X+a,y,15+o+b,y%12===11?WHT2:REDD);}}
  for(let x=3;x<61;x++)for(let a=0;a<2;a++)for(let b=0;b<2;b++)put(x,39+a,15+b,a?RED:REDD);
  swSeat(0,0,put);swSeat(1,0,put);},'metal');
item('Swings',3,{big:SWING,step:4,mat:'metal',from:'Parkville'});
const SLIDE=bigModel(32,48,64,put=>{for(const X of[8,22])for(const Z of[4,15])for(let y=0;y<(Z<9?36:36);y++)for(let a=0;a<2;a++)for(let b=0;b<2;b++)put(X+a,y,Z+b,a?BLU3[1]:BLU3[0]);
  for(let x=8;x<24;x++)for(let z=4;z<17;z++)for(const y of[23,24])put(x,y,z,y===24?PL:PLD);for(let y=4;y<23;y+=5)for(let x=10;x<22;x++){put(x,y,4,IRN[0]);put(x,y,3,IRN[2]);}
  for(let x=10;x<22;x++){put(x,35,4,BLU3[0]);put(x,34,4,BLU3[1]);}for(let z=6;z<15;z++)for(const x of[8,23]){put(x,35,z,BLU3[0]);put(x,30,z,BLU3[1]);}
  for(let z=17;z<62;z++){const k=(z-17)/44,y=Math.round(24-22*Math.min(1,k*1.12)*(1-.12*Math.max(0,k-.7)));for(let x=10;x<22;x++)for(let a=0;a<2;a++)put(x,y-a,z,a?PUM[1]:(x===11?PUM[2]:FLY));for(const x of[9,22])for(let a=-1;a<4;a++)put(x,y+a,z,a===3?PUM[2]:PUM[0]);}},'metal');
item('Slide',3,{big:SLIDE,step:4,mat:'metal',from:'Parkville'});

/* ---------- the house ---------- */
const HX=6;   /* how far across the block of land starts */
/* the tools for building something at a spot: everything after that is counted from there */
const kit=(ox,oz)=>{const S=(x,y,z,id)=>{x+=ox;z+=oz;if(inG(x,y,z))W[ci(x,y,z)]=need(id);};return{ox,oz,S,put:(n,x,y,z,r)=>place(IT(n),x+ox,y,z+oz,r||0),V:(n,x,y,z,r)=>S(x,y,z,pickId(IT(n),x+ox,y,z+oz,r||0)),clear:(x,y,z)=>S(x,y,z,0)};};
/* the garden: the drive, the path to the door, fences, flowers. o.side: leave the fence on the right to the neighbour */
function yardOn(K,o){const{S,put,V,clear}=K;
  for(let z=12;z<18;z++)for(let x=18;x<=20;x++)V('Concrete',x,0,z);for(let z=11;z<18;z++)V(o.path||'Brick path',13,0,z);for(let x=11;x<=16;x++)V('Floor boards',x,0,10);V('Floor boards',13,0,9);V('Terracotta tiles',11,0,3);
  o.late=()=>{
  /* fences: tall round the back, white pickets out the front */
  for(let x=2;x<=25;x++)V('Tall fence',x,1,0);for(let z=1;z<=9;z++){V('Tall fence',2,1,z);V('Tall fence',25,1,z);}for(const x of[3,4,5,24])V('Tall fence',x,1,9);
  for(let z=10;z<=17;z++){V('Fence',2,1,z);V('Fence',25,1,z);}for(let x=2;x<=25;x++)if(x!==13&&(x<18||x>20))V('Fence',x,1,17);
  /* the front garden */
  clear(12,1,17);put('Letterbox',12,1,17);for(const x of[6,10])put('Bush',x,1,13);for(const x of[7,8,9])put('Flowers',x,1,13);put('Flower pot',12,1,11);put('Flower pot',14,1,11);
  put(o.tree||'Tree',4,1,15);put(o.tree2||'Blossom tree',23,1,15);if(!o.plain)put('Garden gnome',11,1,14);if(!o.nocar)put('Family car',19,1,14);put('Wheelie bin',22,1,11);put('Wheelie bin',22,1,9);
  for(const[x,z]of[[8,16],[15,16],[16,16],[10,16],[22,16]])put(o.beds||'Flowers',x,1,z);put('Bush',16,1,12);put('Bush',3,1,12);put('Tall grass',3,1,11);
  /* the back garden */
  if(o.plain){put('Parasol',20,1,3);put('Chair',18,1,3,3);for(let x=8;x<=11;x++)S(x,0,1,ID['Vegetable patch']);put(o.back||'Tree',4,1,3);}
  else{put('Washing line',20,1,3);put('Barbecue',9,1,2);put('Table',6,1,2);put('Chair',5,1,2,3);put('Chair',7,1,2,1);for(let x=13;x<=15;x++)S(x,0,1,ID['Vegetable patch']);put('Pine',3,1,3);put('Sunflowers',16,1,1);put('Sunflowers',17,1,1);}};}
/* the garage on the right */
function garageOn(K,wall,roof){const{S,V}=K;for(let y=1;y<=2;y++)for(let x=17;x<=21;x++)for(let z=6;z<=11;z++)if(x===17||x===21||z===6||z===11)wall(x,y,z);for(let x=18;x<=20;x++)for(let z=7;z<=10;z++)V('Concrete',x,0,z);
  for(let z=6;z<=11;z++){roof(17,3,z,1);roof(18,4,z,1);roof(19,5,z,4);roof(20,4,z,3);roof(21,3,z,3);roof(22,2,z,3);for(const[x,y]of[[18,3],[19,3],[20,3],[19,4]])V('White boards',x,y,z);}}
/* the starter house, two floors (Chris, 23 Dec 2026: "the house should also be double story"): the front room and the garage are low, the main part has a floor on top.
   o: colours (wall, base, roof). o.old = the low house from before, still there to compare an old save with. o.main = only the main part, for putting a second floor on a house that stands already.
   What is inside is a place of its own (homes.js), so this is only a shell */
function houseOn(ox,oz,o){o=o||{};const K=kit(ox,oz);if(!o.main)yardOn(K,o);if(o.old)lowBody(K,o);else tallBody(K,o);if(!o.main)o.late();if(o.old&&!o.empty&&typeof SK!=='undefined')furnishHouse(K);return K;}
function tallBody(K,o){const{S,put,V,clear}=K,R=IT(o.roof||'Charcoal shingle').ids,roof=(x,y,z,r)=>S(x,y,z,R[r]),wall=(x,y,z)=>V(y===1?(o.base||'Red brick'):(o.wall||'Blue boards'),x,y,z),win=(n,x,y,z)=>{clear(x,y,z);put(n,x,y,z);};
  for(let y=1;y<=6;y++)for(let x=6;x<=16;x++)for(let z=3;z<=9;z++)if(x===6||x===16||z===3||z===9)wall(x,y,z);
  for(let y=1;y<=3;y++)for(let x=6;x<=10;x++)for(let z=10;z<=12;z++)if(x===6||x===10||z===12)wall(x,y,z);
  for(let x=7;x<=15;x++)for(let z=4;z<=11;z++)if(z<9||x<10)V('Parquet',x,0,z);
  /* the big roof along the street, the little one over the front room */
  for(let x=6;x<=16;x++){for(let k=0;k<4;k++){roof(x,6+k,2+k,2);roof(x,6+k,10-k,0);}roof(x,10,6,5);for(let y=7;y<=9;y++)for(let z=y-3;z<=15-y;z++)V('White boards',x,y,z);}
  for(let z=10;z<=12;z++){roof(5,3,z,1);roof(6,4,z,1);roof(7,5,z,1);if(z>10)roof(8,6,z,4);roof(9,5,z,3);roof(10,4,z,3);if(z>10)roof(11,3,z,3);for(const x of[7,8,9])V('White boards',x,4,z);V('White boards',8,5,z);}for(let x=6;x<=10;x++)V('White boards',x,3,12);
  if(!o.main)garageOn(K,wall,roof);
  for(let x=11;x<=16;x++)S(x,3,10,ID['Porch roof'][0]);for(const x of[12,16])for(const y of[1,2])V('Porch post',x,y,10);
  for(let y=8;y<=9;y++)V('Red brick',14,y,5);S(14,10,5,ID['Brick chimney']);
  for(const x of[7,8,9])win('Shop window',x,2,12);win('Round window',8,4,12);win('Window',15,2,9);win('Window',6,2,5);win('Window',6,2,10);win('Window',8,2,3);win('Window',13,2,3);
  for(const x of[12,14])win('Window',x,4,9);for(const x of[6,16])for(const z of[5,7])win('Window',x,5,z);for(const x of[8,11,14])win('Window',x,5,3);for(const x of[6,16])win('Round window',x,8,6);
  clear(13,1,9);clear(13,2,9);put('Door',13,1,9);clear(11,1,3);clear(11,2,3);put('Door',11,1,3);
  if(!o.main){win('Window',21,2,8);for(let y=1;y<=2;y++)for(let x=18;x<=20;x++)S(x,y,11,ID['White garage door']);put('Wall lamp',17,2,12);}put('Wall lamp',14,2,10);put('Wall lamp',12,2,2,2);}
/* the low one. o: colours (wall, base, roof) */
function lowBody(K,o){const{S,put,V,clear}=K,R=IT(o.roof||'Charcoal shingle').ids,roof=(x,y,z,r)=>S(x,y,z,R[r]);
  /* walls: brick at the bottom, boards above. The main part, the front room, the garage */
  const wall=(x,y,z)=>V(y===1?(o.base||'Red brick'):(o.wall||'Blue boards'),x,y,z);
  for(let y=1;y<=3;y++)for(let x=6;x<=16;x++)for(let z=3;z<=12;z++){if(z>9&&x>10)continue;const e=x===6||z===3||(x===16)||(z===9&&x>9)||(z>9&&(x===10||z===12));if(e)wall(x,y,z);}
  for(let x=7;x<=15;x++)for(let z=4;z<=11;z++)if(z<9||x<10)V(x<10&&z<6?'Hexagon tiles':z<6?'Terracotta tiles':x<10?'Pale oak':'Parquet',x,0,z);
  /* the roofs, and the white boards under them */
  for(let x=6;x<=16;x++){for(let k=0;k<4;k++){roof(x,3+k,2+k,2);if(k)roof(x,3+k,10-k,0);}roof(x,7,6,5);for(let y=4;y<=6;y++)for(let z=y;z<=12-y;z++)V('White boards',x,y,z);}
  for(let z=10;z<=12;z++){roof(5,3,z,1);roof(6,4,z,1);roof(10,4,z,3);if(z>10)roof(11,3,z,3);}for(let z=9;z<=12;z++){roof(7,5,z,1);roof(9,5,z,3);for(const x of[7,8,9])V('White boards',x,4,z);}for(let z=8;z<=12;z++){roof(8,6,z,4);V('White boards',8,5,z);}
  for(let x=6;x<=10;x++)V('White boards',x,3,12);
  garageOn(K,wall,roof);
  for(let x=11;x<=16;x++)S(x,3,10,ID['Porch roof'][0]);for(const x of[12,16])for(const y of[1,2])V('Porch post',x,y,10);
  for(let y=6;y<=7;y++)V('Red brick',14,y,5);S(14,8,5,ID['Brick chimney']);
  /* windows and doors */
  const win=(n,x,y,z)=>{clear(x,y,z);put(n,x,y,z);};
  for(const x of[7,8,9])win('Shop window',x,2,12);win('Round window',8,4,12);win('Window',15,2,9);win('Window',6,2,9);win('Window',6,2,5);win('Window',21,2,8);win('Window',8,2,3);win('Window',13,2,3);
  clear(13,1,9);clear(13,2,9);put('Door',13,1,9);clear(11,1,3);clear(11,2,3);put('Door',11,1,3);for(let y=1;y<=2;y++)for(let x=18;x<=20;x++)S(x,y,11,ID['White garage door']);
  put('Wall lamp',14,2,10);put('Wall lamp',17,2,12);put('Wall lamp',12,2,2,2);}
/* the big house: two floors, the roof runs along the street, a little porch over the door */
function tallOn(ox,oz,o){const K=kit(ox,oz),{S,put,V,clear}=K,R=IT(o.roof).ids,roof=(x,y,z,r)=>S(x,y,z,R[r]);yardOn(K,o);const wall=(x,y,z)=>V(y<=3?o.base:o.wall,x,y,z);
  for(let y=1;y<=6;y++)for(let x=6;x<=16;x++)for(let z=3;z<=9;z++)if(x===6||x===16||z===3||z===9)wall(x,y,z);for(let x=7;x<=15;x++)for(let z=4;z<=8;z++){V('Parquet',x,0,z);V('Floor boards',x,3,z);}
  for(let x=6;x<=16;x++){for(let k=0;k<4;k++){roof(x,6+k,2+k,2);roof(x,6+k,10-k,0);}roof(x,10,6,5);for(let y=7;y<=9;y++)for(let z=y-3;z<=15-y;z++)V('White boards',x,y,z);}
  garageOn(K,(x,y,z)=>V(o.base,x,y,z),roof);
  for(let x=12;x<=14;x++)S(x,3,10,ID['Porch roof'][0]);for(const x of[12,14])for(const y of[1,2])V('Porch post',x,y,10);for(let y=8;y<=9;y++)V(o.base,9,y,5);S(9,10,5,ID['Brick chimney']);
  const win=(n,x,y,z)=>{clear(x,y,z);put(n,x,y,z);};for(const x of[8,9])win('Shop window',x,2,9);for(const x of[8,10,13,15])win('Cottage window',x,5,9);for(const y of[2,5]){win('Window',16,y,4);win('Window',6,y,5);win('Window',6,y,8);win('Window',9,y,3);win('Window',13,y,3);}win('Round window',16,8,6);win('Round window',6,8,6);win('Window',21,2,8);
  clear(13,1,9);clear(13,2,9);put('Door',13,1,9);for(let y=1;y<=2;y++)for(let x=18;x<=20;x++)S(x,y,11,ID['White garage door']);put('Wall lamp',11,2,10);put('Wall lamp',17,2,12);
  o.late();return K;}
function buildHouse(){const K=kit(HX,0),{put,V}=K;
  /* the lawn and the street */
  for(let z=0;z<GZ;z++)for(let x=-HX;x<GX-HX;x++){V(z===18||z===24?'Paving':z===19?'Kerb':z===23?'Kerb':z===21?'Road line':z===20||z===22?'Road':'Grass',x,0,z,z===23?2:0);}
  houseOn(HX,0,{});put('Lamp post',10,1,18);put('Lamp post',22,1,18);put('Bin',24,1,18);
  /* the empty blocks next door and over the road */
  for(const[x,z]of[[-4,4],[30,5],[-3,12],[31,13],[3,30],[24,31],[14,32]])put(z%2?'Tree':'Pine',x,1,z);put('Autumn tree',29,1,28);put('Blossom tree',-3,1,28);
  for(const x of[-3,29])put('For sale sign',x,1,16);put('For sale sign',9,1,26);put('Lamp post',2,1,24);put('Lamp post',16,1,24);put('Lamp post',30,1,24);put('Bench',12,1,24,2);
  for(let x=-HX;x<GX-HX;x++)for(let z=26;z<GZ;z++)if(hs(x,z,88)>.955)put(hs(x,z,89)>.5?'Bush':'Flowers',x,1,z);for(const[x,z]of[[-1,14],[-5,8],[27,9],[32,16],[28,3],[-2,2]])put('Bush',x,1,z);
  me.x=(HX+13)*16+8;me.z=16*16+8;me.y=groundAt(me.x,me.z,20);me.dir='front';reshapeAll();}
/* what is inside it on the day you move in. A big room with the kitchen at the back, a bedroom at the front, a bathroom behind it */
function furnishHouse(K){const{put,V,clear,ox,oz}=K;
  for(let y=1;y<=3;y++){for(let z=4;z<=8;z++)V('White boards',10,y,z);for(let x=7;x<=9;x++)V('White boards',x,y,6);}
  for(let z=4;z<=8;z++)V('Parquet',10,0,z);for(let x=7;x<=9;x++)V('Pale oak',x,0,6);
  clear(10,1,8);clear(10,2,8);put('Door',10,1,8,1);clear(9,1,6);clear(9,2,6);put('Door',9,1,6);
  /* the paint: every side of a wall that looks into the room */
  const coatRoom=(x0,x1,z0,z1,skins)=>{for(let x=x0;x<=x1;x++)for(let z=z0;z<=z1;z++)for(const[dx,dz,s]of[[-1,0,1],[1,0,0],[0,-1,3],[0,1,2]])for(let y=1;y<=3;y++){const a=x+dx+ox,b=z+dz+oz;if(!paintable(at(a,y,b)))continue;const i=ci(a,y,b),c=(COV.get(i)||Z5).slice();c[s]=SKN.get(typeof skins==='function'?skins(x,z,dx,dz):skins);COV.set(i,c);}},
    rug=(n,x0,x1,z0,z1)=>{for(let x=x0;x<=x1;x++)for(let z=z0;z<=z1;z++){const i=ci(x+ox,0,z+oz),c=(COV.get(i)||Z5).slice();c[4]=SKN.get(n);COV.set(i,c);}};
  coatRoom(11,15,4,8,(x,z,dx,dz)=>dz<0?'Subway tiles':'Green panelling');coatRoom(7,9,7,11,'Rose wallpaper');coatRoom(7,9,4,5,'Blue panelling');
  /* kitchen */
  put('Kitchen counter',12,1,4);put('Kitchen sink',13,1,4);put('Cooker',14,1,4);put('Fridge',15,1,4);put('Wall cupboard',12,2,4);put('Wall cupboard',14,2,4);
  /* living room */
  put('Fireplace',11,1,6,1);rug('Red rug',12,13,6,7);put('Red sofa',14,1,6,3);put('Red sofa',14,1,7,3);put('Big plant',15,1,8);put('Bookshelf',11,1,7,1);
  /* bedroom */
  put('Wardrobe',7,1,7);for(const z of[9,10])put('Blue bed',7,1,z,1);put('Bedside table',7,1,11,1);put('Table lamp',7,2,11);put('Bedside table',7,1,8,1);put('Vase of flowers',7,2,8);rug('Cream rug',9,9,9,10);put('Sunset picture',8,3,7);
  /* bathroom */
  put('Bath',7,1,4);put('Basin',9,1,4);put('Toilet',7,1,5,1);put('Mirror',9,2,4);}
