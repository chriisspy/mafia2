/* MAFIA 2 island builder test. The second box of blocks (22 Dec 2026).
   Chris: "add a bunch more blocks to build with and that you can collect in the mines, in the world, etc."
   Every item here says where it would come from in the game (from). On this test page they are all open. */

/* ---------- colours ---------- */
const set=(...h)=>h.map(c=>P(c));
const RBR=set(0xb5523f,0xa24535,0xc9694f,0xd9c3a8),DBR=set(0x55506a,0x474259,0x686383,0x34304a),SAGE=set(0x9dbb94,0x8dac86,0x67866a,0xbad2ae),PINK=set(0xeeb0b4,0xe2a0a8,0xb87786,0xfacdca);
const DRF=set(0xa79f95,0x968d84,0x6e6763,0xc0b9ad),TAR=set(0x5d463d,0x4f3a34,0x34262a,0x73584a),MRK=set(0x5c5670,0x4c4660,0x716b88,0x37324a),MBK=set(0x8b809e,0x7a6f8f,0xa399b4,0x4b4462);
const MOSS=set(0x6d9a48,0x587f3d,0x8ab75a),SNOW=set(0xf4f8ff,0xdfe8f7,0xc3d0ea),GRV=set(0x9d979a,0x858086,0xb7b2b2,0x6c6870),SOIL=set(0x6b4630,0x57372a,0x80583d);
const GOLD=set(0xf5c33f,0xffe382,0xc98a22,0xfff6c4),IRN=set(0xaeb8c6,0xd3dbe6,0x7d8799,0xf1f5fa);
const gem=(a,b,c,d)=>[P(a,F_CO),P(b,F_CO),P(c,F_CO),P(d,F_CO)];
const EME=gem(0x2fbf6b,0x7cf0a4,0x1b8a55,0xd9ffe4),RUB=gem(0xe0364e,0xff8390,0xa31f42,0xffdfe0),DIA=gem(0x5cc8f2,0xb3efff,0x3190cf,0xf4feff),AME=gem(0x9a55d8,0xcf9bff,0x6b34a8,0xf1dcff);
const LAVA=[P(0xffd24a,F_EM),P(0xff8a2b,F_EM),P(0xe5482a,F_EM)],COP=set(0xf07f86,0xffb0a8,0xc55573),COB=set(0x4fa9d9,0x93dcf0,0x3377b5);
const ASP=set(0x565663,0x4a4a57,0x666674),CON=set(0xcfcac4,0xbcb7b3,0xe1ddd6),PNK=set(0xf4a8c4,0xffcfde,0xd57fa6,0xffe9f0),AUT=set(0xe08a35,0xf4b14a,0xb85f2a,0xffd370),PIN=set(0x2f7f58,0x3f9a66,0x215f49,0x60b87c);
const CAPR=P(0xe0453f),CAPD=P(0xb0303a),STEM=P(0xf3e4c8),STEMD=P(0xd8c3a0),PUM=set(0xf08c2e,0xd46f1f,0xffb052),CAC=set(0x57a05a,0x438549,0x7cc070),REED=set(0x8fa548,0x6f8a3c,0x7a4a2a),RED=P(0xe2473f),REDD=P(0xb02e3a),BLU3=set(0x3f78cc,0x2d5aa6),WHT2=P(0xfafafa);
const SGL=P(0x9ff5e0,F_EM),P_SKIN=P(0xf3bd95);

/* which spot on a block's side (or top) is this? the same picture then goes on every side */
let U_=0,V_=0;const uv=(x,y,z)=>{if(y===15){U_=x;V_=15-z;}else if((x===0||x===15)&&z>0&&z<15){U_=z;V_=y;}else{U_=x;V_=y;}};
const X_RBR=tx(RBR[0],'redbrick'),X_MRK=tx(MRK[0],'minerock'),X_ROAD=tx(ASP[0],'road');tx(SAGE[0],'sage');tx(PINK[0],'pink');tx(TAR[0],'tar');tx(DRF[0],'drift');tx(DBR[0],'nightbrick');tx(SANDS,'sandstone');tx(MBK[0],'minebrick');tx(BAM,'bamboo');tx(SHELL,'shell');tx(MOSS[1],'mossy');tx(MOSS[0],'moss');
const face=f=>(x,y,z)=>{uv(x,y,z);return f(U_,V_,y===15,x,y,z);};

/* ---------- walls ---------- */
const brickP=(p,mort,rh,rw)=>v=>(a,b)=>{const row=Math.floor(b/rh),k=b%rh,o=(row&1)*(rw>>1),l=(a+o)%rw;if(k===rh-1||l===rw-1)return mort;const h=hs((a+o)/rw|0,row,61+v);if(k===rh-2&&h>.4)return p[2];if(h>.93&&l===1)return mort;return h>.72?p[1]:p[0];};
const nw=(n,mat,f,t,nv,fr,dr,cat,from)=>{const m=WALLS.length,w=wallMat(n,mat,f,t,nv,fr,dr);openings(m);item(n,cat,{vars:w.ids,mat,from});};
const wood=(n,p,fr,dr,cat,from)=>nw(n,'wood',all([p[0],8]),all([p[0],8]),4,fr,dr,cat,from);
const bk=(n,p,mort,fr,dr,cat,from,rh=4,rw=8)=>{const b=TX[p[0]]?all([p[0],8]):brickP(p,mort,rh,rw);nw(n,'stone',b,b,3,fr,dr,cat,from);};
bk('Red brick',RBR,RBR[3],[WBL,WBD],[DR,DR2],0,'shop');
bk('Night brick',DBR,DBR[3],[GOLD[0],GOLD[2]],[DR,DR2],0,'shop');
wood('Sage boards',SAGE,[WBL,WBD],[WB2,WBL],0,'shop');wood('Pink boards',PINK,[WBL,WBD],[WB2,WBL],0,'shop');
nw('Cream render','stone',all(X_PLA),all(X_PLA),3,[WBL,WBD],[SHU,SHUL],0,'shop');
bk('Sandstone',[SANDS,SANDS2,SAND+2],SANDS2,[TIM2,TIMD],[DR,DR2],0,'beach',8,16);
nw('Bamboo','wood',all([BAM,8]),all([BAM,8]),3,[TIM2,TIMD],[DR,DR2],0,'forest');
{nw('Mossy stone','stone',all([MOSS[1],8]),all([MOSS[1],8]),4,[TIM2,TIMD],[DR,DR2],0,'forest');}
/* from the mine */
bk('Mine brick',MBK,MBK[3],[TIM2,TIMD],[IRN[2],IRN[0]],6,'mine',8,8);
bk('Gold brick',GOLD,GOLD[2],[WBL,WBD],[DR,DR2],6,'mine');
bk('Amethyst brick',AME,AME[2],[GOLD[0],GOLD[2]],[DR,DR2],6,'mine');
/* from the sea */
wood('Ship planks',TAR,[GOLD[0],GOLD[2]],[DR,DR2],7,'sea');wood('Driftwood',DRF,[WBL,WBD],[BB2,BBL],7,'beach');
nw('Shell wall','stone',all([SHELL,8]),all([SHELL,8]),3,[WBL,WBD],[BB2,BBL],7,'beach');

const one=(n,cat,from,gen,opt,o)=>{const id=model(gen,opt);ID[n]=id;item(n,cat,{ids:[id],mat:opt.mat,from,...o});return id;};
const four=(n,cat,from,gen,opt,o)=>{const ids=[0,1,2,3].map(r=>model(rotY(gen,r),{...opt,rot:r}));ID[n]=ids;item(n,cat,{ids,auto:'back',mat:opt.mat,from,...o});return ids;};
const two=(n,cat,from,gen,opt)=>{const ids=[model(gen,opt),model(turnZ(gen),opt)];ID[n]=ids;item(n,cat,{ids,mat:opt.mat,from});};
const FULLW=o=>({full:1,...o});

/* ---------- glass and a garage door ---------- */
one('Glass wall',1,'beach',face((u,v)=>u===0||u===15||v===0||v===15?WB2:(u-v+32)%11<2&&u>1&&v>1?GLH:GL),FULLW({mat:'glass'}));
one('Garage door',1,'shop',face((u,v,top)=>top?IRN[0]:v%8===7?IRON2:v%8===6?IRN[3]:(u%8===0||u%8===7||v%8===0)?IRN[2]:(u%8===1||v%8===5)?IRN[1]:IRN[0]),FULLW({mat:'metal'}));

/* ---------- roofs ---------- */
const roofs=(n,p,kind,mat,from)=>{const ids=roofSet(p,kind,mat);ID[n]=ids;item(n,2,{ids,auto:'roof',mat,from});};
tx(ASP[1],'charcoal');
roofs('Charcoal shingle',[ASP[1],ASP[0],P(0x363642),P(0x7b7b8c)],1,'stone','shop');
roofs('Green tiles',[tx(P(0x5fa07a),'green')[0],P(0x4f8d6b),P(0x35694f),P(0x86c49a)],1,'stone','shop');
roofs('Plum tiles',[tx(P(0x8a5a86),'plum')[0],P(0x774a75),P(0x563352),P(0xb07fa9)],1,'stone','shop');
roofs('Gold tiles',[GOLD[0],GOLD[0],GOLD[2],GOLD[1]],1,'metal','mine');

/* ---------- the yard ---------- */
const joinSet=(n,k,gen,cat,from,mat)=>{const a=[];for(let m=0;m<16;m++){const id=model(gen(m),{mat});KIND[id]=k;a.push(id);}JOIN[k]=a;item(n,cat,{ids:[a[3]],all:a,mat,from});};
const arms=(m,x,z)=>(x<7&&(m&1))||(x>8&&(m&2))?1:(z<7&&(m&4))||(z>8&&(m&8))?2:0;
joinSet('Iron fence',18,m=>(x,y,z)=>{m=m||3;const mid=x>=7&&x<=8&&z>=7&&z<=8;if(mid)return y<13?IRON2:y===13?IRON:0;const a=arms(m,x,z);if(!a||(a===1?z!==8:x!==8))return 0;const u=a===1?x:z;return y===3||y===10?IRON2:u%3===1?(y<12?IRON:y===12?IRN[2]:0):0;},3,'mine','metal');
joinSet('Garden wall',19,m=>{const b=()=>X_RBR;return(x,y,z)=>{m=m||3;const mid=x>=5&&x<=10&&z>=5&&z<=10,a=arms(m,x,z),on=a===1?z>=5&&z<=10:a===2?x>=5&&x<=10:0;if(!mid&&!on)return 0;if(y>8)return 0;if(y===8)return CON[2];if(y===7)return CON[1];return b(a===2||((x===5||x===10)&&z<10)?z:x,y);};},3,'shop','stone');
joinSet('Rope fence',20,m=>(x,y,z)=>{m=m||3;const dx=x-7.5,dz=z-7.5;if(dx*dx+dz*dz<5)return y<12?(y===9||y===10?SANDS:y%4===3?LGD:LG2):0;const a=arms(m,x,z);if(!a||(a===1?z!==8:x!==8))return 0;const u=a===1?x:z,h=7+(u<8?u:15-u)*.35|0;return y===h||y===h-1?((u+y)&1?SANDS:SANDS2):0;},7,'beach','wood');
const X_HDG=tx(FO[0],'hedge');
one('Hedge',3,'shop',(x,y,z)=>{const e=(x===0||x===15?1:0)+(z===0||z===15?1:0)+(y===15?1:0);if(e>1&&hs(x,y,z)>.45)return 0;if(e&&hs(x>>1,y>>1,(z>>1)+3)>.86)return 0;return X_HDG;},{mat:'leaf'});
four('Letterbox',3,'shop',(x,y,z)=>{if(y<7)return x>=7&&x<=8&&z>=7&&z<=8?(x===7?TIM2:TIM):0;if(x<5||x>10||z<3||z>12||y>12)return 0;if(y===12&&(x===5||x===10))return 0;if(z===12)return y===9&&x>=6&&x<=9?IRON2:y===12?BBL:BLU3[0];return y===12?BB:(y+z)%9===0?BLU3[1]:BLU3[0];},{mat:'metal'});
four('Chair',3,'shop',(x,y,z)=>{if(x<4||x>11||z<4||z>11)return 0;if(y<6)return(x===4||x===5||x===10||x===11)&&(z===4||z===5||z===10||z===11)?LGD:0;if(y<=7)return y===7?(z%3===0?PL2:PLL):PLD;return z<=5&&y<14?(x<=5||x>=10||y===13||y===10?PL:0):0;},{mat:'wood'},{face:41});
one('Table',3,'shop',(x,y,z)=>{if(y<9)return(x>=2&&x<=3||x>=12&&x<=13)&&(z>=2&&z<=3||z>=12&&z<=13)?(x&1?LG:LGD):0;if(y===9)return x>=1&&x<=14&&z>=1&&z<=14?PLD:0;return y===10?(z%4===3?PLD:((z>>2)&1)?PLL:PL):0;},{mat:'wood'});
four('Barbecue',3,'shop',(x,y,z)=>{if(y<7){const l=(x===3||x===12)&&(z===5||z===10);return l?IRON2:y===2&&x>=3&&x<=12&&z>=5&&z<=10?IRON:0;}if(x<2||x>13||z<3||z>12)return 0;if(y<=9)return z===12&&y===8&&(x===5||x===10)?RED:y===9?IRON:IRON2;if(y===10)return z<4?IRON2:x%2?IRON2:FIRE3;return z<=4&&y<=14?(y===14?IRON:IRON2):0;},{mat:'metal',light:[8,13,8,30]});
one('Bin',3,'town',(x,y,z)=>{if(y>13)return 0;const d=(x-7.5)**2+(z-7.5)**2;if(d>(y>=12?36:29))return 0;return y>=12?(y===13&&d<4?IRON:IRN[1]):[y%4===3?IRN[2]:(x&1)?IRN[0]:GRV[0],6];},{mat:'metal'});
four('Log pile',3,'forest',(z,y,x)=>{const R=y<5?0:y<10?1:2,n=3-R,o=R*2.6;const cy=R*4.6+2.4;for(let i=0;i<n;i++){const cz=2.7+o+i*5.2,d=Math.hypot(z-cz,y-cy);if(d<2.7)return x===0||x===15?(d<.9?LGL:d<1.9?PLL:LG):[d>2?LG2:LG,hs(x>>2,i,R)>.6?0:6];}return 0;},{mat:'wood'});
one('Tyre',3,'town',(x,y,z)=>{const d=Math.hypot(x-7.5,z-7.5);if(y>11||d>7.4||d<3)return 0;return y%4===3?(d>6.6?0:ASP[1]):[(Math.atan2(z-7.5,x-7.5)*6|0)%2?IRON2:ASP[1],6];},{mat:'leaf'});
one('Garden gnome',3,'quest',(x,y,z)=>{const d=Math.hypot(x-7.5,z-7.5);if(y<2)return d<3.4?(z>7?TIM:TIMD):0;if(y<7)return d<3.5?(y===4?GOLD[0]:BLU3[z>8?0:1]):0;if(y<10)return d<2.9?(z>=9&&Math.abs(x-7.5)<2.5&&y<9?WHT2:z>8?(y===9&&(x===6||x===9)?IRON2:P_SKIN):P_SKIN):0;const r=(15.5-y)*.62;return d<r?(y===10?REDD:RED):0;},{mat:'stone'});
const lampPost=bigModel(16,48,16,put=>{for(let y=0;y<34;y++)for(let x=6;x<=9;x++)for(let z=6;z<=9;z++)if((y<4)||(x>=7&&x<=8&&z>=7&&z<=8)||(y>=30&&y<32))put(x,y,z,y%16===8?IRON:IRON2);
  for(let y=34;y<43;y++)for(let x=4;x<=11;x++)for(let z=4;z<=11;z++){const e=(x===4||x===11?1:0)+(z===4||z===11?1:0);put(x,y,z,y===34||y===42?IRON2:e===2?IRON2:LAMP);}for(let y=43;y<47;y++)for(let x=4;x<=11;x++)for(let z=4;z<=11;z++){const r=46.5-y;if(Math.abs(x-7.5)<=r+.6&&Math.abs(z-7.5)<=r+.6)put(x,y,z,IRON);}},'metal',(cx,cy)=>cy===1?{light:[8,13,8,84]}:0);
item('Lamp post',3,{big:lampPost,step:3,mat:'metal',from:'town'});
const parasol=bigModel(48,48,48,put=>{for(let y=0;y<44;y++)for(let a=0;a<2;a++)for(let b=0;b<2;b++)put(23+a,y,23+b,WB2);for(let z=0;z<48;z++)for(let x=0;x<48;x++){const dx=x-23.5,dz=z-23.5,d=Math.hypot(dx,dz);if(d>20)continue;const s=Math.floor((Math.atan2(dz,dx)+Math.PI)/(Math.PI*2)*8),y=Math.round(43-d*d*.024),c=s&1?RED:WHT2;put(x,y,z,c);put(x,y-1,z,s&1?REDD:WBD);if(d>18.4)put(x,y-2,z,s&1?REDD:WB2);}},'leaf');
item('Parasol',3,{big:parasol,step:3,mat:'leaf',from:'beach'});

/* ---------- nature ---------- */
const TREEP=leafy([PNK[0],PNK[1],PNK[2],PNK[3]],PNK[3],[TIM2,TIM]);item('Blossom tree',4,{big:TREEP,step:3,mat:'leaf',from:'forest'});
const TREEA=leafy(AUT,AUT[2],[TRK,TRK2]);item('Autumn tree',4,{big:TREEA,step:3,mat:'leaf',from:'forest'});
const PINE=bigModel(48,80,48,put=>{for(let y=0;y<16;y++)for(let a=-3;a<=3;a++)for(let b=-3;b<=3;b++)if(a*a+b*b<=6)put(24+a,y,24+b,(a+b+(y>>2))%3===0?TIMD:TIM2);
  for(let y=10;y<78;y++){const tier=(y-10)%14/14,base=20*(1-(y-10)/72),r=base*(1-tier*.55)+1.2;for(let x=2;x<46;x++)for(let z=2;z<46;z++){const dx=x-23.5,dz=z-23.5,d=Math.hypot(dx,dz),a=Math.atan2(dz,dx),rr=r*(1+.13*Math.sin(a*9+(y-10)/14));if(d>rr||d<rr-5&&y<74)continue;const n=hs(x>>1,y>>1,z>>1);put(x,y,z,tier<.16?PIN[2]:n>.7?PIN[3]:n>.35?PIN[1]:PIN[0]);}}},'leaf');
item('Pine',4,{big:PINE,step:3,mat:'leaf',from:'forest'});
const SHROOM=bigModel(48,48,48,put=>{for(let y=0;y<30;y++){const r=y<4?6.2-y*.4:4.3-y*.03;for(let a=-7;a<=7;a++)for(let b=-7;b<=7;b++)if(a*a+b*b<=r*r)put(23.5+a,y,23.5+b,hs(a+9,y>>2,b+9)>.7?STEMD:STEM);}
  for(let y=22;y<46;y++)for(let x=2;x<46;x++)for(let z=2;z<46;z++){const d=((x-23.5)/20)**2+((z-23.5)/20)**2+((y-23)/20)**2;if(d>1||(d<.72&&y>24))continue;if(y<24)put(x,y,z,STEMD);else{const cx=Math.round(x/11),cy=Math.round(y/9),cz=Math.round(z/11);put(x,y,z,Math.hypot(x-cx*11,y-cy*9,z-cz*11)<3.4&&hs(cx,cy,cz)>.35?WHT2:y<27?CAPD:CAPR);}}},'leaf',(cx,cy,cz)=>cx===1&&cz===1&&cy===1?{light:[8,2,20,56]}:0);
item('Giant mushroom',4,{big:SHROOM,step:3,mat:'leaf',from:'forest'});
{const ids=[0,1,2].map(v=>model((x,y,z)=>{for(let i=0;i<3+v;i++){const cx=3+hs(i,v,81)*9,cz=3+hs(i,v,82)*9,h=2+hs(i,v,83)*4,r=2+hs(i,v,84)*1.6,d=Math.hypot(x-cx,z-cz);if(y<h&&d<1.1)return STEM;if(y>=h&&y<h+r&&d<r*(1-(y-h)/r*.55)+.2)return[hs(x,y,z+v)>.86?WHT2:i&1?CAPR:AUT[0],6];}return 0;},{mat:'leaf',pass:1,soft:1}));item('Mushrooms',4,{vars:ids,mat:'leaf',from:'forest'});}
one('Stump',4,'forest',(x,y,z)=>{const d=Math.hypot(x-7.5,z-7.5),r=y<3?7-y*.5:5.4;if(y>8||d>r)return 0;return y===8?(d>4.5?LGD:(d*1.5|0)&1?PLL:PL):[(x+z)%4===0?LGD:LG,6];},{mat:'wood'});
one('Pumpkin',4,'farm',(x,y,z)=>{const d=((x-7.5)/7)**2+((y-4.5)/5.4)**2+((z-7.5)/7)**2;if(y>=9&&y<13&&Math.hypot(x-7.5,z-7.5)<1.5)return y===12?FO[1]:FO[2];if(d>1)return 0;const a=(Math.atan2(z-7.5,x-7.5)/Math.PI*5+10)%1;return[a<.2?PUM[1]:a>.45&&a<.7?PUM[2]:PUM[0],6];},{mat:'wood'});
one('Cactus',4,'far away',(x,y,z)=>{const c=(X,Z,r)=>Math.hypot(x-X,z-Z)<r;let on=y<15&&c(7.5,7.5,3.3)||(x<=5&&x>=1&&y>=5&&y<=7&&Math.abs(z-7.5)<1.8)||(y>=5&&y<12&&c(2.2,7.5,1.8))||(x>=10&&x<=14&&y>=8&&y<=10&&Math.abs(z-7.5)<1.8)||(y>=8&&y<14&&c(13,7.5,1.8));if(!on)return 0;if(y===14)return hs(x,z,3)>.6?FLP:CAC[2];return[(x+y*3+z)%7===0?WB2:(x+z)%3===0?CAC[1]:CAC[0],6];},{mat:'leaf'});
one('Reeds',4,'lake',(x,y,z)=>{if(hs(x>>1,z>>1,90)<.62||(x&1)||(z&1))return 0;const h=8+hs(x,z,91)*8|0;return y<h?(y>=h-4&&hs(x,z,92)>.4?REED[2]:y&1?REED[0]:REED[1]):0;},{mat:'leaf',pass:1,soft:1});
one('Sunflowers',4,'farm',(x,y,z)=>{for(const[cx,cz,h]of[[4,5,12],[11,8,14],[5,12,9]]){if(x===cx&&z===cz&&y<h)return FO[2];if(y===4&&Math.abs(x-cx)===1&&z===cz)return FO[1];const d=Math.hypot(x-cx,y-h);if(z===cz+1&&d<2.7)return d<1.3?TIM2:FLY;if(z===cz&&d<2.2)return FLY2;}return 0;},{mat:'leaf',pass:1,soft:1});

/* ---------- ground ---------- */
const ground=(n,k,gen,mat,from,cat=5)=>{terr(k,gen,mat);ID[n]=TERR[k][0];item(n,cat,{ids:[TERR[k][0]],all:TERR[k],mat,from});};
const X_SNOW=tx(SNOW[0],'snow'),X_GRV=tx(GRV[0],'gravel'),X_CON=tx(CON[0],'paving'),X_BP=tx(RBR[2],'brickpath'),X_SOIL=tx(SOIL[0],'soil');
ground('Snow',5,(x,y,z)=>{const f=10-(hs(x+z,5,0)*3|0);return y===15?X_SNOW:y>=f?(y===f?SNOW[2]:SNOW[1]):dirt(x,y,z);},'earth','far away');
ground('Gravel',6,()=>X_GRV,'stone','lake');
ground('Moss',7,(x,y,z)=>y>=11?[MOSS[0],8]:X_RK,'leaf','forest');
const slab=(n,from,top,mat='stone',side)=>one(n,5,from,(x,y,z)=>y===15?top(x,z):y>=12?(side||CON[1]):dirt(x,y,z),FULLW({mat}));
slab('Paving','shop',()=>X_CON);
slab('Brick path','shop',()=>X_BP,'stone',RBR[1]);
slab('Road','Parkville',()=>X_ROAD,'stone',ASP[1]);
{const t=ax=>(x,y,z)=>{if(y===15){const u=ax?z:x,v=ax?x:z;return v>=7&&v<=8&&u>=2&&u<=13?WHT2:X_ROAD;}return y>=12?ASP[1]:dirt(x,y,z);};const ids=[model(t(0),FULLW({mat:'stone'})),model(t(1),FULLW({mat:'stone'}))];item('Road line',5,{ids,mat:'stone',from:'Parkville'});}
slab('Floor boards','shop',()=>X_FLOOR,'wood',PLD);
slab('Checker floor','shop',(x,z)=>((x>>3)+(z>>3))&1?(hs(x,z,9)>.95?ASP[2]:ASP[1]):hs(x,z,9)>.95?WB2:WB);
one('Vegetable patch',5,'farm',(x,y,z)=>{if(y<13)return y>=11?SOIL[1]:dirt(x,y,z);const r=x>>2,k=x&3;if(y===13)return k===3?SOIL[1]:X_SOIL;if((z&3)===1&&k===1)return y===14?PUM[0]:FO[1];if((z&3)<3&&k<3&&y===15&&hs(x,z,11)>.55)return FO[0];return 0;},{mat:'earth'});

/* ---------- out of the mine ---------- */
const mrk=()=>X_MRK;
ground('Mine rock',8,mrk,'stone','mine',6);
const ore=(n,p)=>one(n,6,'mine',(x,y,z)=>{const c=hs(x>>2,(y>>2)+7,z>>2),lx=x&3,ly=y&3,lz=z&3,d=Math.abs(lx-1.5)+Math.abs(ly-1.5)+Math.abs(lz-1.5);if(c>.7&&d<3.6){return ly>=2&&lx<2?p[3]:ly>=2?p[1]:lx<2?p[0]:p[2];}return mrk(x,y,z);},FULLW({mat:'stone'}));
ore('Gold ore',[GOLD[0],GOLD[1],GOLD[2],GOLD[3]]);ore('Iron ore',[PUM[1],PNK[1],RBR[1],WHT2]);ore('Emerald ore',EME);ore('Ruby ore',RUB);ore('Diamond ore',DIA);
const cut=(p)=>face((u,v)=>{const a=Math.min(u,v,15-u,15-v);if(a===0)return v===15||u===0?p[1]:p[2];if(a===1)return v===14||u===1?p[3]:p[2];if(a===2)return p[0];const s=(u+15-v);return s>=9&&s<=11?p[3]:s===13?p[1]:(u>9&&v<6)?p[2]:p[0];});
one('Gold block',6,'mine',cut(GOLD),FULLW({mat:'metal'}));
one('Iron block',6,'mine',face((u,v)=>{const a=Math.min(u,v,15-u,15-v);if(a===0)return IRN[2];if((u===2||u===13)&&(v===2||v===13))return IRN[2];return v===14||u===1?IRN[3]:hs(u>>2,v,3)>.72?IRN[1]:IRN[0];}),FULLW({mat:'metal'}));
for(const[n,p]of[['Emerald block',EME],['Ruby block',RUB],['Diamond block',DIA]])one(n,6,'mine',cut(p),FULLW({mat:'glass',light:[8,8,20,26]}));
const cluster=(n,p,s)=>one(n,6,'mine',(x,y,z)=>{if(y<2&&Math.hypot(x-7.5,z-7.5)<6.4-y)return MRK[y];for(let i=0;i<7;i++){const a=i*1.05+s,q=i?3.6:0,bx=7.5+Math.cos(a)*q,bz=7.5+Math.sin(a)*q,h=i?6+hs(i,s,3)*5:15,t=y/h,X=bx+Math.cos(a)*t*(i?3:0),Z=bz+Math.sin(a)*t*(i?3:0),r=(i?1.7:2.4)*(t>.7?(1-t)/.3:1);if(y<h&&Math.abs(x-X)+Math.abs(z-Z)*.9<r+.5)return t>.82?p[3]:x<X?p[1]:x>X+.8?p[2]:p[0];}return 0;},{mat:'glass',light:[8,10,8,44]});
cluster('Amethyst crystals',AME,1);cluster('Blue crystals',DIA,4);
one('Lava rock',6,'volcano',(x,y,z)=>{const n=Math.abs(Math.sin(x*.55+Math.sin(z*.4+y*.3)*1.6)+Math.sin(y*.5+z*.45+x*.12));return n<.16?LAVA[0]:n<.3?LAVA[1]:n<.4?LAVA[2]:hs(x>>1,y>>1,z>>1)>.7?ASP[0]:IRON2;},FULLW({mat:'stone',light:[8,18,18,40]}));
two('Mine beam',6,'mine',(x,y,z)=>{if(z<4||z>11)return 0;if(y>=11)return y===15||y===11?TIMD:(x>>1)%5===4?TIM:TIM2;if((x<4||x>11)&&z>=5&&z<=10)return x===3||x===12?TIMD:y%5===4?TIM:TIM2;const k=x<8?x-3:12-x;return y===10-1+k-3&&k<4&&k>0&&z>=6&&z<=9?TIMD:0;},{mat:'wood'});
two('Rail',6,'mine',(x,y,z)=>{if(y>2)return 0;const r=z===4||z===11;if(r&&y>=1)return y===2?IRN[1]:IRN[2];if(y===0&&x%5<3&&z>=2&&z<=13)return x%5===2?TIMD:TIM2;return 0;},{mat:'metal',pass:1});
two('Mine cart',6,'mine',(x,y,z)=>{if(y<3){const w=(x>=3&&x<=5||x>=10&&x<=12)&&(z===3||z===12);return w?(y===1&&(x===4||x===11)?IRN[1]:IRON2):0;}if(x<1||x>14||z<3||z>12)return 0;if(y<11){const wall=x<3||x>12||z<5||z>10||y<5;if(wall)return y===10?IRN[1]:(x===4||x===11)&&(z===3||z===12)?IRN[2]:y===4?IRON2:(y===7&&x%4===2)?IRN[1]:IRON;return y<10?(hs(x>>1,y>>1,z>>1)>.7?GOLD[1]:hs(x,y,z)>.6?GOLD[2]:GOLD[0]):0;}return y<13&&Math.hypot(x-7.5,(z-7.5)*1.6)<5.5-(y-11)*2?(hs(x>>1,y,z>>1)>.6?GOLD[1]:GOLD[0]):0;},{mat:'metal'});

/* ---------- out of the sea ---------- */
one('Ship lantern',7,'sea',(x,y,z)=>{const d=Math.hypot(x-7.5,z-7.5);if(y<2)return d<5?GOLD[2]:0;if(y<11)return d<4.6?(d>3.7&&(Math.round(Math.atan2(z-7.5,x-7.5)/Math.PI*4+8)%2===0)?[GOLD[0],6]:SGL):0;if(y<13)return d<5.2-(y-11)?GOLD[0]:0;return d<1.6?GOLD[2]:0;},{mat:'glass',light:[8,7,8,62]});
const coral=(n,p,s)=>one(n,7,'sea',(x,y,z)=>{if(y<2&&Math.hypot(x-7.5,z-7.5)<6)return[y?SANDS:SANDS2,6];for(let i=0;i<8;i++){const a=i*.785+s,b=Math.min(1,y/6),R=1.2+b*3.8+hs(i,s,5)*1.6,X=7.5+Math.cos(a)*R,Z=7.5+Math.sin(a)*R,h=8+hs(i,s,6)*7;if(y<h&&Math.hypot(x-X,z-Z)<1.35)return[y>h-3?p[1]:hs(x,y,z)>.75?p[2]:p[0],6];}return y<6&&Math.hypot(x-7.5,z-7.5)<2.6?p[2]:0;},{mat:'stone'});
coral('Pink coral',COP,1);coral('Blue coral',COB,3);
four('Treasure chest',7,'sea',(x,y,z)=>{if(x<1||x>14||z<3||z>12)return 0;const lid=y>=7;if(lid){const h=Math.hypot(z-7.5,(y-7)*1.0);if(h>5.2)return 0;}const band=x===1||x===2||x===13||x===14||y===6||y===7;if(z>=12&&x>=6&&x<=9&&y>=4&&y<=8)return x>=7&&x<=8&&y===5?IRON2:GOLD[1];if(band)return y===6?GOLD[2]:GOLD[0];return y%3===2&&!lid?TIMD:(x>>2)&1?TIM2:DR2;},{mat:'wood'});
one('Anchor',7,'sea',(x,y,z)=>{if(z<7||z>8)return 0;const dx=x-7.5,a=Math.abs(dx);if(y>=12){const r=Math.hypot(dx,y-13.4);return r<2.3&&r>1?IRN[0]:0;}if(a<1&&y>=1)return dx<0?IRN[1]:IRN[2];if((y===9||y===10)&&a<4.6)return y===10?IRN[1]:IRN[2];const r=Math.hypot(dx,y-7);if(r>5.2&&r<7&&y<5)return dx<0?IRN[0]:IRN[2];return a>5&&a<7.6&&y>=4&&y<7-(7.4-a)*.6?IRN[1]:0;},{mat:'metal'});
one('Buoy',7,'sea',(x,y,z)=>{const d=Math.hypot(x-7.5,z-7.5);if(y<3)return d<6.4-(2-y)*.8?[REDD,6]:0;if(y<12){const r=6.2-(y-3)*.52;return d<r?[y>=6&&y<=8?WHT2:RED,6]:0;}return y<15&&d<1.6?(y===14?LAVA[0]:IRON2):0;},{mat:'metal',light:[8,15,8,30]});
one('Coral stone',7,'sea',face((u,v)=>{const h=hs(u>>1,v>>1,77);return h>.9?COP[2]:h>.72?COP[1]:h<.1?SANDS2:h<.4?SHELL:COP[0];}),FULLW({mat:'stone'}));
/* the things built in the first box, and where they come from */
for(const[n,f]of Object.entries({Log:'forest',Stone:'mine',Cobble:'mine',Palm:'beach',Tree:'forest',Boulder:'mine',Rock:'mine',Sand:'beach',Bush:'forest','Tall grass':'forest',Flowers:'forest'}))IT(n).from=f;
IT('Snow').cat=90;for(const it of ITEMS)it.from=it.from||'shop';
ITEMS.sort((a,b)=>a.cat-b.cat);
indexItems();

/* ---------- a name for every shape, so a saved island survives new blocks being added ---------- */
const KEY=[],BYKEY=new Map();
function names(){const put=(id,k)=>{if(id&&!KEY[id]){KEY[id]=k;BYKEY.set(k,id);}};
  WALLS.forEach((w,m)=>{if(w.n!=='Plaster')w.ids.forEach((id,v)=>put(id,'w:'+w.n+':'+v));for(const ax of[0,1]){WIN.forEach((s,st)=>put(s[ax][m],'win'+st+':'+w.n+':'+ax));put(DOORB[ax][m],'db:'+w.n+':'+ax);put(DOORT[ax][m],'dt:'+w.n+':'+ax);}});
  PLASTER.forEach((id,k)=>put(id,'p:'+k));TERR.forEach((a,k)=>a&&a.forEach((id,m)=>put(id,'t'+k+':'+m)));for(const k in JOIN)JOIN[k].forEach((id,m)=>put(id,'j'+k+':'+m));
  for(const k in ID)[].concat(ID[k]).forEach((id,i)=>put(id,'id:'+k+':'+i));
  for(const it of ITEMS){if(it.bigs)it.bigs.forEach((g,r)=>g.cells.forEach((c,i)=>put(c[3],'big:'+it.n+':'+r+':'+i)));else if(it.big)it.big.cells.forEach((c,i)=>put(c[3],'big:'+it.n+':'+i));for(const a of[it.ids,it.vars])if(a)a.forEach((id,i)=>put(id,'i:'+it.n+':'+i));}}
names();
