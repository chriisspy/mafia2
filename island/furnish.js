/* MAFIA 2 island builder test: everything for the inside of a house (22 Dec 2026).
   Chris: "a whole new scene inside where they can change the interior, edit it how they like, change the wallpaper, the tiles, the paint, furniture, everything."
   Paint and wallpaper are skins worn by one side of a wall. Floors are blocks. Rugs are worn by the top of the floor, so furniture can stand on them.
   Furniture that belongs together joins up by itself: sofas, kitchen counters, cupboards, beds, shelves, tables, rugs. */

/* a second box of 255 colours (the first is nearly full) */
if(!PAL2)PAL2=[[0,0,0,0]];
const P2=(h,f=0)=>{PAL2.push([h>>16,h>>8&255,h&255,f]);return[PAL2.length-1,FB];},set2=(...h)=>h.map(c=>P2(c));
TXN.push('parquet','paleoak','marble','terrazzo','bluetile','terracotta','carpet','hextile','roses','damask','fern','subway','stars','deco','cherries','walnut');
const T2=(h,n)=>{const v=P2(h);TX2[v[0]]=TXN.indexOf(n)+1;return v;};

/* ---------- skins: paint and wallpaper for walls (f: across, up, which row of the wall), rugs for floors ---------- */
const SK=[null],SKN=new Map(),skin=(n,f,o)=>{SK.push({n,f,...o});SKN.set(n,SK.length-1);return SK.length-1;};
const paint=(n,a,b)=>{const c=set2(a,b);skin(n,(u,v,l)=>hs(u,v+l*16,17)>.965?c[1]:c[0]);};
paint('Cream paint',0xf6ead2,0xfaf1de);paint('White paint',0xf4f2ee,0xffffff);paint('Sage paint',0xa9c4a0,0xb4cdab);paint('Sky paint',0x9fcfe6,0xacd8ed);paint('Navy paint',0x3c4f7c,0x465a89);
paint('Blush paint',0xf2bfc0,0xf6cccc);paint('Lemon paint',0xf8dd86,0xfbe59b);paint('Clay paint',0xd78a66,0xde9775);paint('Lilac paint',0xc3b0e0,0xcdbce7);paint('Mint paint',0xa3dcc4,0xb1e4cf);paint('Charcoal paint',0x565468,0x605e73);paint('Teal paint',0x3f8f8c,0x499a97);
const PNL=set2(0xfbfaf6,0xe6e2da,0xcfc9c0),panel=(n,h)=>{const c=set2(h);skin(n,(u,v,l)=>{const y=(l-1)*16+v;if(y>=20||l<1)return c[0];if(y>=18)return y===19?PNL[0]:PNL[2];const e=Math.min(u,15-u);return e===0?PNL[1]:e===2&&y>4&&y<16?PNL[2]:(y===5||y===15)&&e>2?(y===5?PNL[0]:PNL[2]):PNL[0];});};
panel('Blue panelling',0x7fb0cf);panel('Green panelling',0x86ad84);panel('Pink panelling',0xf0b1b6);
const stripe=(n,a,b,w)=>{const c=set2(a,b);skin(n,u=>((u/w)|0)&1?c[1]:c[0]);};stripe('Candy stripes',0xf9e7e3,0xf0a9ae,4);stripe('Mint stripes',0xf3f6ec,0xa9d6bd,4);stripe('Navy stripes',0xf4efe2,0x465a89,2);
{const c=set2(0xfdf3d8,0xef8f6a,0x6fb7b2);skin('Spots',(u,v)=>{const k=((u>>3)+(v>>3))&1,d=Math.hypot((u&7)-3.5,(v&7)-3.5);return d<2.2?c[k?1:2]:c[0];});}
const papers=[['Rose wallpaper','roses',0xf3dfcb],['Teal damask','damask',0x2d6b70],['Fern wallpaper','fern',0xdfe6d2],['Starry wallpaper','stars',0x4b5f9a],['Deco wallpaper','deco',0x26305a],['Cherry wallpaper','cherries',0xf6e4a3],['Subway tiles','subway',0xf0f1ef],['Walnut panels','walnut',0x7a4a30]];
for(const[n,t,h]of papers){const c=T2(h,t);skin(n,()=>c);}
skin('Brick wall',()=>X_RBR);skin('White planks',()=>[WB,8]);
/* rugs know which of the 8 tiles round them are the same rug: e = how far in from the edge */
const rugEdge=(m,x,z)=>{let e=99;const a=x,b=15-x,c=z,d=15-z;if(!(m&1))e=Math.min(e,a);if(!(m&2))e=Math.min(e,b);if(!(m&4))e=Math.min(e,c);if(!(m&8))e=Math.min(e,d);if((m&5)===5&&!(m&16))e=Math.min(e,Math.max(a,c));if((m&6)===6&&!(m&32))e=Math.min(e,Math.max(b,c));if((m&9)===9&&!(m&64))e=Math.min(e,Math.max(a,d));if((m&10)===10&&!(m&128))e=Math.min(e,Math.max(b,d));return e;};
const rug=(n,B,mid)=>skin(n,(x,z,m)=>{const e=rugEdge(m,x,z);return e<B.length?B[e]:mid(x,z,e);},{rug:1});
{const c=set2(0xb23a48,0x7d2436,0xf2c15c,0xf6e3bd,0x2d5b78);rug('Red rug',[c[1],c[2],c[1]],(x,z,e)=>{const d=Math.abs((x&7)-3.5)+Math.abs((z&7)-3.5);return e===4?c[3]:d<1.2?c[2]:d<2.2?c[4]:d>5.8?c[1]:c[0];});}
{const c=set2(0x3f6fa8,0x2d5288,0xf4efe2,0x8fb8dc);rug('Blue rug',[c[1],c[2],c[2],c[1]],(x,z)=>(z&7)<2?c[2]:(z&7)===4?c[3]:c[0]);}
{const c=set2(0xf1e8d8,0xd9ccb6,0xb7a78d,0xfaf4e8);rug('Cream rug',[c[1],c[0]],(x,z)=>(x+z)%8===0||(x-z+16)%8===0?c[2]:hs(x,z,5)>.8?c[3]:c[0]);}
{const c=set2(0x5a9a78,0x3f7a5c,0xf6e3bd,0x8bc4a0);rug('Green rug',[c[1],c[1],c[2]],(x,z)=>{const d=Math.hypot((x&7)-3.5,(z&7)-3.5);return d<1.6?c[2]:d<3?c[3]:c[0];});}
{const c=set2(0xf2b5c4,0xd98aa2,0xfdeef0,0xf9d6de);rug('Pink rug',[c[2],c[1],c[2]],(x,z)=>((x>>2)+(z>>2))&1?c[0]:c[3]);}
{const c=set2(0x8a6a44,0x6b4f30,0xa8875c);rug('Door mat',[c[1],c[0]],(x,z)=>(x+z)&1?c[0]:c[2]);}
/* the piece of a skinned side: a white board along the floor, a white moulding at the top (only in a room) */
const skinAt=(s,u,v,l)=>l===1&&v<3?(v===2?WBL:WB2):l===3&&v>=14?(v===14?WBD:WBL):SK[s].f(u,v,l);
const SK_SIDES=(c)=>c[0]||c[1]||c[2]||c[3];
/* does this block have sides that can be painted? */
const paintable=id=>{const m=id&&M[id];return!!m&&(m.wall!==undefined||!!m.op);};
/* a window or door with its wall painted, or a door part of the way open (st 1 to 3, minus = hinged on the back face) */
function openGen(op,c,l,st){const w=WALLS[op.m],sd=op.ax?[c[1],c[0]]:[c[3],c[2]],mk=s=>{const T=(x,y,z)=>z===15&&s?skinAt(s,x,y,l):w.tex(x,y,z);return op.d?gDoor(T,w.fr,w.dr,op.top):op.st===3?(op.q?gWide(T,w.fr,op.q):gBig(T,w.fr)):op.st===2?gRound(T,w.fr):gWin(T,w.fr,op.st);},F=mk(sd[0]),K=mk(sd[1]);
  let g=(x,y,z)=>z>7?F(x,y,z):K(x,y,15-z);
  if(st){const g0=g,A=Math.abs(st)*Math.PI/6,ca=Math.cos(A),sa=Math.sin(A),D=gDoor(w.tex,w.fr,w.dr,op.top);g=(x,y,z)=>{if(x<2||x>13||(op.top&&y>13)||(!op.top&&y<2&&(z>=13||z<=2)))return g0(x,y,z);const Z=st>0?z:15-z,rx=x-2.2,rz=13.6-Z,u=rx*ca+rz*sa,d=-rx*sa+rz*ca;if(Math.abs(d)>.85||u<-.4||u>11.4)return 0;return D(Math.max(2,Math.min(13,2+Math.round(u))),op.top?y:Math.max(2,y),13)||w.dr[0];};}
  return op.ax?turnZ(g):g;}
const DOPEN=new Map();   /* doors that are open right now: cell -> how far */
const Z5=[0,0,0,0,0];
dress=(n,x,y,z)=>{const i=ci(x,y,z),c=COV.get(i),st=DOPEN.get(i)|0,m=M[n],l=ROOM?Math.max(1,Math.min(3,y-ROOM.f)):0;
  if(m.op){if(!st&&!(c&&SK_SIDES(c)))return n;const C=c||Z5;return derive('O'+n+'|'+C.slice(0,4)+'|'+l+'|'+st,n,openGen(m.op,C,l,st),{});}
  if(c&&m.full){let mk=0;const s=c[4];if(s&&SK[s].rug)[[-1,0],[1,0],[0,-1],[0,1],[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,b],k)=>{const q=inG(x+a,y,z+b)&&COV.get(ci(x+a,y,z+b));if(q&&q[4]===s)mk|=1<<k;});
    return derive('V'+n+'|'+c+'|'+l+'|'+mk,n,(X,Y,Z)=>Z===15&&c[3]?skinAt(c[3],X,Y,l):Z===0&&c[2]?skinAt(c[2],X,Y,l):X===0&&c[0]?skinAt(c[0],Z,Y,l):X===15&&c[1]?skinAt(c[1],Z,Y,l):Y===15&&s?SK[s].f(X,Z,mk):m.gen(X,Y,Z),{});}
  /* small things stand on whatever is under them, however low it is: the table draws their feet, they draw the rest */
  if(m.small){const u=at(x,y-1,z),t=u?M[baseOf(u)].top:0;if(t&&t<16)return derive('H'+n+'|'+t,n,(X,Y,Z)=>Y+16-t>15?0:m.gen(X,Y+16-t,Z),{drop:16-t});}
  else if(m.top&&m.top<16){const u=at(x,y+1,z),b=u?baseOf(u):0;if(b&&M[b].small)return derive('T'+n+'|'+b,n,(X,Y,Z)=>Y>=m.top?M[b].gen(X,Y-m.top,Z):m.gen(X,Y,Z),{});}
  return n;};

/* ---------- drawers and helpers ---------- */
CATS.push('paint','floors','living','kitchen','bedroom','deco');
const icoRug=s=>model((x,y,z)=>y<2?SK[s].f(x,z,0):0,{mat:'leaf'});
SK.forEach((s,i)=>{if(!s)return;const id=s.rug?icoRug(i):model((x,y,z)=>z<13?0:y===15?WBL:s.f(x,y,2),{mat:'wood'});item(s.n,s.rug?9:8,{ids:[id],skin:i,rug:s.rug,mat:s.rug?'leaf':'earth',from:'shop'});});
/* floors */
const floorB=(n,c,mat,side)=>{const id=model((x,y,z)=>y===15?c(x,z):y>=12?side:DIRT2,{mat,full:1});ID[n]=id;item(n,9,{ids:[id],ico:model((x,y,z)=>y===3?c(x,z):y<3?side:0,{mat}),floor:1,mat,from:'shop'});};
for(const n of['Floor boards','Checker floor'])IT(n).floor=1;
{const c={};for(const[n,t,h,m]of[['Parquet','parquet',0xc68a4c,'wood'],['Pale oak','paleoak',0xe3cda6,'wood'],['Marble tiles','marble',0xeceae8,'stone'],['Terrazzo','terrazzo',0xeadfcd,'stone'],['Blue pattern tiles','bluetile',0xb9cbe0,'stone'],['Terracotta tiles','terracotta',0xc97a50,'stone'],['Hexagon tiles','hextile',0xeeeeee,'stone'],['Cream carpet','carpet',0xeadfc8,'leaf']]){const v=T2(h,t);floorB(n,()=>v,m,PLD);}
 for(const[n,a,b,d]of[['Blue carpet',0x5b7fb4,0x6a8dc0,0x4d6fa2],['Pink carpet',0xe9a3b3,0xf0b3c0,0xdb92a4],['Green carpet',0x6fa07c,0x7dad89,0x608f6d]]){const v=set2(a,b,d);floorB(n,(x,z)=>{const h=hs(x,z,31);return h>.7?v[1]:h<.25?v[2]:v[0];},'leaf',PLD);}}

/* things with a front: rot 0 looks at you, its back is at z 0. RT turns "one to the right, one forward" into the grid */
const RT=(dx,dz,r)=>r===0?[dx,dz]:r===1?[dz,-dx]:r===2?[-dx,-dz]:[-dz,dx];
let KN=42;
/* a row of the same thing: joined on the left (1), on the right (2), and round a corner to the left (4) or right (8) */
const rowKind={};
function rowUp(fk){if(rowKind[fk])return rowKind[fk];const k=rowKind[fk]=KN++;SHAPER[k]=(x,y,z,b)=>{const m=M[b],r=m.rot,nb=(a,c,h=0)=>{const[p,q]=RT(a,c,r),id=at(x+p,y+h,z+q);return id&&M[id].fk===fk&&M[id].part===m.part?M[id]:null;},L=nb(-1,0),R=nb(1,0),F=nb(0,1);
  let q=(L&&((L.rot^r)!==2)?1:0)|(R&&((R.rot^r)!==2)?2:0);if(!m.part&&F){if(F.rot===((r+1)&3))q|=4;else if(F.rot===((r+3)&3))q|=8;}if(m.stack){if(nb(0,0,1)&&nb(0,0,1).rot===r)q|=16;if(nb(0,0,-1)&&nb(0,0,-1).rot===r)q|=32;q|=(hs(x,y+3,z)*3|0)<<6;}
  return q?derive('F'+b+'|'+q,b,rotY(m.g0(q),r),{}):b;};return k;}
const rows4=(n,cat,fk,g,opt,o)=>{const k=rowUp(fk),ids=four(n,cat,'shop',g(0),{...opt,fk,g0:g},o);for(const id of ids)KIND[id]=k;return ids;};
/* bigger than one block, and it turns. cells: across, up, forward, shape, extras. The back left block goes where you tap */
function multi(n,cat,cells,opt,o){const bigs=[0,1,2,3].map(r=>({cells:cells.map(([a,h,c,g,e])=>{const[p,q]=RT(a,c,r),id=model(rotY(g,r),{...opt,...e,rot:r});if(e&&e.fk)KIND[id]=rowUp(e.fk);return[p,h,q,id];})})),R=k=>1+Math.max(...cells.map(c=>c[k])),B0=bigs[0],w=R(0),h=R(1),d=R(2);
  B0.w=w*16;B0.h=h*16;B0.d=d*16;const mp=new Map(B0.cells.map(c=>[c[0]+','+c[1]+','+c[2],c[3]]));B0.at=(x,y,z)=>{const id=mp.get((x>>4)+','+(y>>4)+','+(z>>4));return id?cubeOf(need(id),x&15,y&15,z&15):0;};
  item(n,cat,{big:B0,bigs,auto:'back',step:1,mat:opt.mat,from:'shop',...o});}
const slab3=(w,h,d,f,ex)=>{const out=[];for(let c=0;c<d;c++)for(let b=0;b<h;b++)for(let a=0;a<w;a++){const g=(x,y,z)=>f(a*16+x,b*16+y,c*16+z);let any=0;for(let i=0;i<4096&&!any;i++)any=g(i&15,i>>8,i>>4&15);if(any)out.push([a,b,c,g,ex&&ex(a,b,c)]);}return out;};

/* ---------- living room ---------- */
const sofa=(n,h)=>{const C=set2(...h);rows4(n,10,'sofa',q=>(x,y,z)=>{const l=q&1,r=q&2,cl=q&4,cr=q&8,bk=z<=4||(cl&&x<=4)||(cr&&x>=11),al=!l&&!cl&&x<=2,ar=!r&&!cr&&x>=13,zf=cl||cr?15:14;if(z<1||z>zf||(!l&&!cl&&x<1&&y>9)||(!r&&!cr&&x>14&&y>9))return 0;
    if(y<2)return((!l&&x<=2)||(!r&&x>=13))&&(z<=3||z>=12&&!cl&&!cr)?TIMD:0;
    if(bk)return y>12?0:y===12?C[1]:(z===4&&y>7&&((cl||cr)?0:(x===0&&l)||(x===15&&r)))?C[2]:z===1&&y<11?C[2]:C[0];
    if(al||ar)return y>9?0:y===9?C[1]:z===zf?C[0]:C[2];
    if(y>7)return 0;if(y===7)return(x===15&&r)||(z===5)?C[2]:hs(x>>1,z>>1,3)>.8?C[0]:C[1];return y===4?C[2]:z===zf?(y>4?C[0]:C[2]):C[0];},{mat:'leaf'});};
sofa('Red sofa',[0xc84b50,0xdc6a68,0x963343]);sofa('Teal sofa',[0x3f8f8c,0x58aca6,0x2b6a6c]);sofa('Cream sofa',[0xe9dbc0,0xf7edd8,0xc8b594]);sofa('Pink sofa',[0xea9fb0,0xf6bcc8,0xc67a90]);
smart(one('Coffee table',10,'shop',(x,y,z)=>0,{mat:'wood',top:7}),40,(x,y,z)=>maskOf(x,y,z,40)&51,m=>(x,y,z)=>{const L=m&1,R=m&2,K=m&16,F=m&32,x0=L?0:1,x1=R?15:14,z0=K?0:2,z1=F?15:13;if(y>6||x<x0||x>x1||z<z0||z>z1)return 0;if(y<5)return((!L&&x<=2)||(!R&&x>=13))&&((!K&&z<=3)||(!F&&z>=12))?LGD:y===2&&x>x0+1&&x<x1-1?PLD:0;return y===5?PLD:(z&3)===3?PL2:hs(x>>2,z>>2,4)>.6?PL:PLL;});
SHAPER[40]=(f=>(x,y,z,b)=>f(x,y,z,b))(SHAPER[40]);M[ID['Coffee table']].gen=(x,y,z)=>{if(y>6||x<1||x>14||z<2||z>13)return 0;if(y<5)return(x<=2||x>=13)&&(z<=3||z>=12)?LGD:0;return y===5?PLD:(z&3)===3?PL2:PLL;};
M[ID.Table].top=11;
const BKS=set2(0xc0504d,0x4f7fb5,0x5d9c66,0xe0b04a,0x8a62a8,0xe58a5a,0xf0ead8,0x3e4a6b);
const books=(x,y,h0,v)=>{const s=(x+v*5)>>1,k=hs(s,v,h0+5),t=4+(hs(s,v,h0+9)*3|0);return k<.1||y>=t?0:y===t-2?BKS[6]:BKS[k*7.9|0];};
rows4('Bookshelf',10,'shelf',q=>{const l=q&1,r=q&2,up=q&16,dn=q&32,v=(q>>6)*3+1;return(x,y,z)=>{if(z>8)return 0;if((!l&&x===0)||(!r&&x===15))return LGD;if(z===0)return TIMD;const b=y===0||y===1||y===8||(!up&&y===15);if(b)return z===8?LGL:LG2;if(x===(l?0:-1)&&l&&z>6)return LG;const h=y<8?y-2:y-9,sh=y<8?0:1;if(z>7||z<2)return 0;if(sh===1&&v===4&&x>8)return h<3&&x>10&&x<14&&z>3?TC:h<6&&x>9&&x<15&&z>3&&hs(x,h,z)>.4?FO[1]:0;return books(x,h,sh+v*2,v);};},{mat:'wood',stack:1,top:16});
/* the telly */
{const S=[P2(0x79d0f0,F_CO),P2(0x4aa9e0,F_CO),P2(0xf6dd8e,F_CO),P2(0x64c46a,F_CO),P2(0xffffff,F_CO),P2(0xff9a5c,F_CO)],K=set2(0x2b2b38,0x3b3b4b);
 multi('Telly',10,slab3(2,2,1,(x,y,z)=>{if(y<8){if(z<3||z>13)return 0;if(y<1)return(x<3||x>28)&&(z<5||z>11)?LGD:0;if(y===7)return PLL;if(z===13)return x===0||x===31||x===15||x===16||y===1?PLD:(x%16>6&&x%16<9&&y===4)?KNOB:PL;return PL2;}
   if(y<10)return x>=12&&x<=19&&z>=6&&z<=10&&(y===8||(x>14&&x<17))?K[1]:0;if(y>26||x<3||x>28||z<7||z>9)return 0;const e=x===3||x===28||y===10||y===26;if(z<9)return K[0];if(e)return K[1];const u=x-4,v=y-11,hill=4+3*Math.sin(u*.32+1);return Math.hypot(u-18,v-11)<2.4?S[4]:v<hill-3?S[2]:v<hill&&u>4&&u<20?S[3]:v<4?S[1]:v===9&&u>3&&u<9?S[4]:S[0];},(a,b)=>b===1&&a===0?{light:[15,6,14,40]}:null),{mat:'metal'});}
/* the fireplace */
multi('Fireplace',10,slab3(2,2,1,(x,y,z)=>{const e=Math.min(x,31-x);if(y>=24){const u=Math.abs(x-15.5),v=y-24;if(u<4&&z>3&&z<8){const d=Math.hypot(u,v-3.5);return z===7&&d<2.6?(d<1&&v>3||(u<1&&v===4)?LGD:WBL):v===0||d<3.9||(v<4&&u<3)?PLD:0;}if((e===4||e===5)&&(z===5||z===6))return v===0?GOLD[2]:v<5?WBL:v===5&&e===4&&z===5?LGD:0;return 0;}if(y>=21){return z<=12?(y===23?PLL:y===22?PL:PLD):0;}if(e<1)return 0;const a=e<8||y>14-(e<9?1:0);if(y===0&&z<=14)return z>10?CON[0]:e>=8?ASH:CON[1];if(z>10)return 0;if(a)return e===1&&z===10?RBR[1]:X_RBR;if(z<2)return CAVE;
   if(y<4&&z>3&&z<9&&((y<3&&(z===5||z===7))||(y===3&&z===6)))return e<10?LGL:(x&3)===0?LGD:LG;const fy=y-3,f=5-Math.abs(x-15.5)*.9+hs(x,3,z)*3-fy*.55;return fy>0&&z>3&&z<9&&f>0&&fy<8?(f>3?FIRE1:f>1.4?FIRE2:FIRE3):0;},(a,b)=>b===0&&a===0?{light:[16,8,16,92],fire:[16,10,8,1.4]}:null),{mat:'stone'},{step:2});
rows4('Fish tank',10,'tank',q=>{const l=q&1,r=q&2,Q=(q>>6)*7;return(x,y,z)=>{if(z<2||z>13||(!l&&x<1)||(!r&&x>14))return 0;if(y<6)return y===5?PLL:z===13?((x===7||x===8)&&y===3?KNOB:PL):PL2;const e=(!l&&x===1)||(!r&&x===14),fz=z===13||z===2;if(y===15)return e||fz?IRON2:TNK[1];if(y===6)return TNK[4];if((e&&fz))return IRON2;if(y===7&&hs(x,z,2)>.3)return TNK[4];
  const f=(X,Y,c)=>{const a=x-X,b=y-Y;return(a*a/5+b*b/1.6<1)?c:a===-3&&Math.abs(b)<2?c:0;};return f(10,11,TNK[2])||f(5,13,TNK[3])||(x%5===3&&y<9+hs(x,1,Q)*5?TNK[5]:(x+y*2)%13===0?TNK[1]:TNK[0]);};},{mat:'glass',stack:1,light:[8,11,16,34],top:16});
var TNK=[P2(0x3fa9d8,F_CO),P2(0x9fe2f4,F_CO),P2(0xff8a3c,F_CO),P2(0xffd84f,F_CO),P2(0xf0d79a,F_CO),P2(0x3fae63,F_CO)];
multi('Floor lamp',10,slab3(1,2,1,(x,y,z)=>{const d=Math.hypot(x-7.5,z-7.5);if(y<2)return d<4.4-y?IRON2:0;if(y<19)return d<1?IRON:0;if(y<28){const r=5.8-(y-19)*.28;return d<r?(y===19||y===27?FRD:LAMP):0;}return 0;},(a,b)=>b?{light:[8,8,8,92]}:null),{mat:'metal'});
const POT2=set2(0xf0ebe2,0xd4ccc0,0x9ea7b5);
multi('Big plant',10,slab3(1,2,1,(x,y,z)=>{const dx=x-7.5,dz=z-7.5,d=Math.hypot(dx,dz);if(y<9){const r=3.6+y*.22;return d<r?(y===8&&d<r-1.2?SOIL[1]:y===5||y===6?POT2[2]:y<1?POT2[1]:POT2[0]):0;}for(let i=0;i<9;i++){const a=i*2.4,h=13+i*1.9,R=3+((i*5)%4),cx=Math.cos(a)*R,cz=Math.sin(a)*R,t=(y-9)/(h-9);if(t<1&&t>0&&Math.hypot(dx-cx*t*t,dz-cz*t*t)<.7)return FO[2];const u=(dx-cx)*Math.cos(a)+(dz-cz)*Math.sin(a),w=-(dx-cx)*Math.sin(a)+(dz-cz)*Math.cos(a),Y=h-u*u*.12-(u>0?u*.35:0);if(Math.abs(y-Y)<.7&&u*u/13+w*w/7<1)return Math.abs(w)<.6?FO[1]:(i&1)?FO[0]:TF[3];}return 0;}),{mat:'leaf'});
{const K=set2(0x3a2b3a,0x4a3848,0x2a1f2c);multi('Piano',10,slab3(2,2,1,(x,y,z)=>{if(z<1||z>13)return 0;const e=x<2||x>29;if(z>7){if(y<8)return e&&z>10&&z<13?K[0]:0;if(y===8||y===9)return K[0];if(y===10)return e?K[1]:z>8?(z<11&&[1,2,4,5,6].includes((x>>1)%7)&&(x&1)?K[2]:WHT2):K[0];return e&&y<12?K[1]:0;}if(y>19)return 0;return y===19?K[1]:z===7&&y>12&&y<17&&x>8&&x<23?(y===13?KNOB:x%5<3?WB:K[1]):z===7&&!e&&y===12?GOLD[2]:K[0];}),{mat:'wood'});}

/* ---------- kitchen: counters run on, turn corners, one long worktop ---------- */
const KT=set2(0xf7f3ea,0xe2dccf,0xc4bcae,0xc99258,0xb47d45,0xdcaa72,0x2f2f3b,0x45455a),MINT=set2(0x9fd6c2,0xb9e6d6,0x74ae9c),OVG=P2(0xffa947,F_CO);
const counter=(n,front,top)=>rows4(n,11,'counter',q=>{const cl=q&4,cr=q&8,in_=(x,z,e)=>z>=0&&(z<=e||(cl&&x<=e)||(cr&&x>=15-e));return(x,y,z)=>{if(y<2)return in_(x,z,10)?KT[6]:0;if(y>13)return top?top(x,y,z)||0:0;if(y>=12){if(!in_(x,z,13))return 0;const t=y===13&&top&&!cl&&!cr?top(x,y,z):undefined;if(t!==undefined&&t!==null)return t;return y===12?KT[4]:(z&3)===3&&hs(x>>2,z>>2,6)>.4?KT[3]:hs(x>>2,z>>1,8)>.7?KT[5]:KT[3];}
  if(!in_(x,z,12))return 0;if(z===12&&!cl&&!cr)return front(x,y-2);return(cl&&x===12)||(cr&&x===3)||z===12?KT[1]:KT[0];};},{mat:'wood',top:14});
const cupF=(x,y)=>{const u=x&7;return u===0||u===7||y===0||y===9?KT[2]:u===1||y===8?KT[1]:(x===6||x===9)&&y>5&&y<8?KNOB:KT[0];};
counter('Kitchen counter',cupF);counter('Kitchen drawers',(x,y)=>x===0||x===15||y===0||y===3||y===6||y===9?KT[2]:x>5&&x<10&&(y===2||y===5||y===8)?KNOB:KT[0]);
counter('Kitchen sink',cupF,(x,y,z)=>{if(y===13)return x>=3&&x<=12&&z>=4&&z<=11?(x===3||x===12||z===4||z===11?IRN[1]:0):undefined;if(x<7||x>8)return 0;return z>=1&&z<=2||(y===15&&z<=6)||(y===14&&z===6)?IRN[z&1?0:1]:0;});
counter('Cooker',(x,y)=>x===0||x===15?IRN[2]:y>=8?(y===8?IRON2:x%4===2?IRN[3]:IRN[0]):y===7?IRN[3]:x<2||x>13||y<1?IRN[0]:x===2||x===13||y===1||y===6?IRON2:y<4?OVG:KT[7],(x,y,z)=>{if(y>13)return 0;if(z>12||x<1||x>14)return IRN[1];const d=Math.hypot((x&7)-3.5,((z-1)%6)-2.5);return d<1.2?IRON2:d<2.6?(x<8&&z<7?FIRE3:KT[7]):KT[6];});
counter('Washing machine',(x,y)=>{const d=Math.hypot(x-7.5,y-4);return x===0||x===15?KT[2]:y>=8?(x>10&&x<14?IRN[0]:x<5&&x>1?BB:KT[1]):d<2.4?(x+y&1?BB:BBL):d<3.5?IRN[2]:KT[0];});
rows4('Wall cupboard',11,'upper',q=>{const cl=q&4,cr=q&8,in_=(x,z,e)=>z<=e||(cl&&x<=e)||(cr&&x>=15-e);return(x,y,z)=>{if(y<4||!in_(x,z,7))return 0;if(y===15||y===4)return KT[1];const u=x&7;if(z===7&&!cl&&!cr)return u===0||u===7||y===5||y===14?KT[2]:u===1||y===13?KT[1]:(x===6||x===9)&&y>6&&y<9?KNOB:KT[0];return KT[0];};},{mat:'wood',mount:1});
multi('Fridge',11,slab3(1,2,1,(x,y,z)=>{if(x<1||x>14||z<1||z>13||y>28)return 0;const e=(x===1||x===14?1:0)+(y===28?1:0)+(z===13?1:0);if(y===28&&(x<3||x>12))return 0;if(y<2)return z<12?IRON2:0;if(z===13)return y===17?MINT[2]:x===1||x===14||y===2||y===28?MINT[2]:(x===3&&((y>10&&y<16)||(y>18&&y<23)))?IRN[3]:y>22&&y<25&&x>8&&x<12?IRN[1]:x===12||y===27?MINT[1]:MINT[0];return y===28?MINT[1]:e?MINT[2]:MINT[0];}),{mat:'metal'});
four('Stool',11,'shop',(x,y,z)=>{const d=Math.hypot(x-7.5,z-7.5);if(y>9)return 0;if(y>=8)return d<4.6?(y===9?(d<3.4?RED:REDD):REDD):0;return(Math.abs(Math.abs(x-7.5)-(4.2-y*.2))<.6&&Math.abs(Math.abs(z-7.5)-(4.2-y*.2))<.6)?LGD:y===3&&Math.abs(d-3.6)<.6?LG:0;},{mat:'wood',top:10});

/* ---------- bedroom and bathroom ---------- */
const bed=(n,C)=>{const g=p=>q=>{const l=q&1,r=q&2;return(x,y,z)=>{const sl=!l&&x===0,sr=!r&&x===15;if(p===0&&z<2)return y<12&&!(y===11&&((!l&&x<2)||(!r&&x>13)))?(y===10?LGL:z===1&&(y===9||(x&3)===0)?LGD:LG):0;if(p===1&&z>13)return y<8?(z===15&&y===7?LGL:(x&3)===0?LGD:LG):0;
  if(y<4){if(y<2)return(sl||sr)&&((p===0&&z<4)||(p===1&&z>11))?LGD:0;return sl||sr?(y===3?LGL:LG):y===3?PLD:0;}if(sl||sr)return 0;if(y<7)return(!l&&x===1)||(!r&&x===14)?(p===0&&z<9?WB2:C[2]):WB;
  if(p===0&&z<8){if(z>2&&z<7&&x>2&&x<13&&y<9)return y===8?(x===3||x===12||z===3||z===6?0:WBL):WB;return y===7?WB2:0;}if(y===7)return p===0&&z<10?WBL:p===0&&z===10?C[2]:C[3]?C[3](x,z,C):(hs(x>>1,z>>1,p+3)>.85?C[1]:C[0]);return 0;};};
 multi(n,12,[0,1].map(p=>[0,0,p,g(p)(0),{fk:'bed',part:p+1,g0:g(p)}]),{mat:'wood'});};
bed('Red bed',[...set2(0xc84b50,0xdc6a68,0x963343),(x,z,C)=>(x%8<2)!==(z%8<2)?C[1]:x%8<2?C[2]:C[0]]);bed('Blue bed',[...set2(0x5b8cc8,0x7ba7da,0x416aa0),(x,z,C)=>z%5===0?WB:C[0]]);bed('Yellow bed',[...set2(0xf4cc62,0xfbe08c,0xd2a340),(x,z,C)=>Math.hypot(x%8-3.5,z%8-3.5)<1.6?WBL:C[0]]);
const cab=(n,w,k,o)=>four(n,12,'shop',(x,y,z)=>{const e=Math.min(x,15-x)-w;if(e<0||z>11||y>k)return 0;if(y<2)return e<2&&(z<2||z>9)?LGD:0;if(y===k)return PLL;if(y===k-1)return PLD;if(z===11){const h=(k-3)>>1,v=(y-2)%h;return e===0||v===h-1?LGD:x>=7&&x<=8&&v===(h>>1)?KNOB:LG2;}return LG;},{mat:'wood',top:k+1},o);
cab('Bedside table',2,10);cab('Chest of drawers',0,14);
multi('Wardrobe',12,slab3(2,2,1,(x,y,z)=>{if(z>12||y>27)return 0;const e=Math.min(x,31-x);if(y<2)return e<3&&(z<3||z>9)?LGD:0;if(y>25)return y===27?PLL:PLD;if(e===0)return LGD;if(z<12)return LG;const u=x<16?x:31-x;return u===15||y===2||y===25||u===1?LGD:u===13&&y>11&&y<16?KNOB:u===3||u===12||y===5||y===22||y===10||y===12?(u>=3&&u<=12&&y>=5&&y<=22?LG2:LGL):LGL;}),{mat:'wood'},{step:2});
const TB=set2(0xfbfbfd,0xe4e8ef,0xc3cad6),WTR=set2(0x8fd8ee,0xc6f0f9);
multi('Bath',12,slab3(2,1,1,(x,y,z)=>{const e=Math.min(x,31-x),f=Math.min(z-1,14-z);if(f<0||(e+f<2)||y>13)return 0;if(y<2)return(e===3||e===4)&&(f===2||f===3)?GOLD[0]:0;if(y>10)return x===2&&z>=7&&z<=8?IRN[1]:x<5&&x>2&&y===13&&z>=7&&z<=8?IRN[1]:0;if(y===10)return e<2||f<2||e+f<5?TB[0]:0;if(e<1||f<1||(y<4&&(e<2||f<2)))return y<4?0:TB[1];if(e<2||f<2||y<4)return y<4?TB[2]:TB[1];return y>8?0:y===8?((x*3+z*5)%11===0?WBL:(x+z)%7===0?WTR[1]:WTR[0]):TB[1];}),{mat:'stone'},{step:2});
four('Toilet',12,'shop',(x,y,z)=>{const dx=Math.abs(x-7.5);if(z<5)return dx<5&&y>=5&&y<14&&z>0?(y===13?TB[0]:y===12?TB[2]:z===4&&x===4&&y===10?IRN[0]:TB[1]):dx<3&&y<5&&z>1?TB[2]:0;const d=Math.hypot(dx*1.05,(z-8.5)*.92);if(y<5)return d<3-(y<2?0:.4)?TB[1]:0;if(y<7)return d<4.8?TB[1]:0;if(y===7)return d<5.1?(d<2.9?WTR[0]:TB[0]):0;return 0;},{mat:'stone'});
four('Basin',12,'shop',(x,y,z)=>{const dx=Math.abs(x-7.5);if(y<9)return dx<2&&z>2&&z<7?TB[1]:0;const d=Math.hypot(dx*.8,(z-5.5)*.95);if(y<12)return d<5.4&&z>0?(y===11?(d<4&&z>2?WTR[0]:TB[0]):TB[1]):0;return dx<1&&(z===1||(y===14&&z<5)||(y===13&&z===4))&&y<15?IRN[1]:0;},{mat:'stone'});
multi('Shower',12,slab3(1,2,1,(x,y,z)=>{const ex=x===0||x===15,ez=z===0||z===15;if(y<2)return y===1&&!ex&&!ez?((x+z)%5===0?TB[2]:TB[0]):TB[1];if(y>30)return 0;if((ex&&ez)||((ex||ez)&&(y===30||y===2)))return IRN[1];if(z<2&&x>=7&&x<=8)return y>8&&y<28?IRN[0]:0;if(y===27&&x>=5&&x<=10&&z>1&&z<8)return IRN[1];if(z===0)return(x-y+64)%13===0?BBL:0;return y<26&&z>3&&z<7&&x>5&&x<10&&(x+z)%2===0&&(y+x)%4!==0?WTR[1]:0;}),{mat:'glass'});

/* ---------- pictures and small things ---------- */
const pic3=(n,f,cl=[GOLD[0],GOLD[2]])=>four(n,13,'shop',(x,y,z)=>{if(z>1||x<1||x>14||y<3||y>14)return 0;const e=Math.min(x-1,14-x,y-3,14-y);return e===0?(z?(y===14||x===1?cl[0]:cl[1]):cl[1]):z?0:f(x-2,y-4);},{mat:'wood',mount:1});
{const S=set2(0xffc48a,0xff9a78,0xf6718a,0x4a7fbf,0x7fb8e0,0xfff0b8,0x3c5a4a);pic3('Sunset picture',(u,v)=>Math.hypot(u-7,v-4)<2.2&&v>3?S[5]:v<4?(u===7||(u+v)%5===0?S[5]:v&1?S[3]:S[4]):v<5&&u<5?S[6]:v>7?S[2]:v>5?S[1]:S[0]);
 const F=set2(0xbfe4ee,0x9ccfe0,0xf08a3c,0xffb866,0x2a2f45,0xd86a28);pic3('Fish picture',(u,v)=>{const d=((u-5)/4)**2+((v-4.5)/2.6)**2;return u===3&&v===5?F[4]:d<1?(v>5?F[3]:(u&3)===2?F[5]:F[2]):u>8&&u<12&&Math.abs(v-4.5)<(u-8)*.9?F[5]:(u*3+v*5)%17===0?WBL:v<3?F[1]:F[0];},[WBL,WBD]);
 const A=set2(0xf4ead6,0xe06a4e,0x3f8f8c,0xf0b840,0x2f3a5c);pic3('Shapes picture',(u,v)=>Math.hypot(u-3.5,v-6)<2.7?A[1]:u>5&&v<5&&u<11&&v>0?A[2]:Math.abs(u-9)+Math.abs(v-7)<2.4?A[3]:u-v===1?A[4]:A[0],[IRON,IRON2]);
 const MR=set2(0xcfeaf2,0xe9f8fb,0xa9d2de);four('Mirror',13,'shop',(x,y,z)=>{if(z>1)return 0;const d=((x-7.5)/5.6)**2+((y-7.5)/7.2)**2;return d>1?0:d>.66?(z?(x<8?GOLD[1]:GOLD[2]):GOLD[2]):z?0:(x-y+20)%9<2?MR[1]:y<5?MR[2]:MR[0];},{mat:'glass',mount:1});}
four('Wall clock',13,'shop',(x,y,z)=>{const dx=x-7.5,dy=y-9,d=Math.hypot(dx,dy);if(z>1||d>5.6)return 0;if(d>4.4)return z?TIM2:TIMD;if(z)return 0;if((Math.abs(dx)<1&&dy>-1&&dy<4)||(Math.abs(dy)<1&&dx>-1&&dx<3))return IRON2;return Math.abs(d-3.8)<.5&&(Math.abs(dx)<1||Math.abs(dy)<1)?RED:WBL;},{mat:'wood',mount:1});
rows4('Wall shelf',13,'wshelf',q=>(x,y,z)=>{const v=q>>6;if(z>6)return 0;if(y===5||y===4)return y===5?PLL:z<6?PLD:PL;if(y<4)return z===0||(z<4&&y>1+z&&0)?((x===3||x===12)?IRON2:0):(x===3||x===12)&&z<4-(3-y)?IRON2:0;if(z<1||z>5)return 0;const h=y-6;if(v===1)return Math.hypot(x-4,z-3)<2.2&&h<4?(h===3?TC:TCD):Math.hypot(x-4,z-3,(h-6)*.9)<3&&h>3?FO[hs(x,h,z)>.5?1:0]:x>8&&x<13&&h<3?BKS[h]:0;return x<(v?11:15)&&x>0?books(x,h,3+v,v+2):0;},{mat:'wood',mount:1,stack:1});
const small=(n,g,opt)=>{const id=one(n,13,'shop',g,{mat:'wood',small:1,...opt});return id;},R0=(x,z,c=7.5)=>Math.hypot(x-c,z-c);
small('Vase of flowers',(x,y,z)=>{const d=R0(x,z);if(y<6)return d<[1.8,2.4,2.7,2.4,1.7,2][y]?(y===3?KT[0]:BLU3[0]):0;const pts=[[7,11,7,FLR],[4,9,8,FLP],[11,9,7,FLY],[8,10,11,FLW],[8,9,4,FLP],[5,12,6,FLW],[10,12,9,FLR]];for(const[a,b,c,q]of pts){const e=Math.hypot(x-a,y-b,z-c);if(e<1.7)return e<.8?FLY2:q;}return y<10&&d<2.6&&hs(x,y,z)>.45?FO[1]:0;});
small('Table lamp',(x,y,z)=>{const d=R0(x,z);return y<1?(d<3?GOLD[2]:0):y<6?(d<1?GOLD[0]:0):y<13?(d<5-(y-6)*.34?(y===6||y===12?FRD:LAMP):0):0;},{light:[8,9,8,66],mat:'metal'});
small('Pile of books',(x,y,z)=>{const k=y>>1,o=[0,1,-1][k];if(k>2)return 0;const a=x-3-o,b=z-4+(k&1);return a>=0&&a<10-k&&b>=0&&b<8?((a>8-k||b===7&&0)?WB:(y&1)?BKS[[1,0,3][k]]:a===0?BKS[[1,0,3][k]]:b===7?WB:BKS[[1,0,3][k]]):0;});
small('Teapot',(x,y,z)=>{const d=Math.hypot(x-6,(y-3)*1.1,z-7);if(d<3.4&&y<7)return y===3?WBL:MINT[0];if(y===7&&Math.hypot(x-6,z-7)<1.2)return MINT[2];if(z>=6&&z<=7&&((x===10&&y>2&&y<6)||(x===11&&y===5)))return MINT[2];const c=Math.hypot(x-12,z-11);return y<3&&c<2.1?(y===2&&c<1.3?TIM:WBL):0;});
small('Laptop',(x,y,z)=>{if(x<2||x>13)return 0;if(y===0)return z>4&&z<13?(z>5&&z<9&&x>3&&x<12&&(x&1)?IRON:IRN[0]):0;return z===4&&y<8?(x===2||x===13||y===7?IRN[2]:0):z===3&&y<8?(x>2&&x<13&&y>0&&y<7?LPT[(y+x)%5===0?1:0]:IRN[2]):0;},{light:[8,4,9,24],mat:'metal'});
var LPT=[P2(0x7fd4f5,F_CO),P2(0xe8fbff,F_CO)];
small('Radio',(x,y,z)=>{if(x<2||x>13||z<5||z>10)return y===10&&x===11&&z===7?IRN[1]:0;if(y>7)return x===11&&z===7&&y<11?IRN[1]:0;if(z===10&&y>0&&y<7){if(x<8&&x>2)return(x+y)&1?TIMD:FR;if(x>8&&x<13)return y>3?(y===5?FLY:FR):Math.hypot(x-10.5,y-2)<1.2?GOLD[0]:RED;}return y===7?PNK[1]:RED;});
small('Fruit bowl',(x,y,z)=>{const d=R0(x,z);if(y<4)return d<2.5+y*1.1&&(y===0||d>1.3+y*1.1||y<2)?(y===3?WBL:KT[1]):y>1&&0;for(const[a,b,c,q]of[[5,4,6,RED],[9,4,6,PUM[0]],[7,4,10,EM2[0]],[8,6,8,FLY],[10,5,9,RED]])if(Math.hypot(x-a,y-b,z-c)<2)return q;return 0;});
var EM2=set2(0x7cc05a,0x5da040);
small('Candles',(x,y,z)=>{for(const[a,b,h]of[[5,8,6],[9,6,9],[10,10,4]]){const d=Math.hypot(x-a-.5,z-b-.5);if(y<h&&d<1.5)return y===h-1?WBL:STEM;if(y>=h&&y<h+3&&d<(y===h?.8:y===h+1?1.2:.8))return y>h?FIRE1:FIRE2;}return y===0&&R0(x,z)<6?GOLD[2]:0;},{light:[8,9,8,50]});
small('Little cactus',(x,y,z)=>{const d=R0(x,z);if(y<4)return d<2.4+y*.3?(y===3?TC:TCD):0;if(y<11&&d<2.1)return(x+z+y)%4===0?WB2:CAC[(x+z)&1];if(y===11&&d<1.6)return FLP;return((y===7||y===8)&&Math.abs(z-7.5)<1&&x>9&&x<12)?CAC[0]:0;});
small('Rubber duck',(x,y,z)=>{const b=((x-7.5)/4.2)**2+((y-2.6)/2.7)**2+((z-7.5)/3.2)**2,h=Math.hypot(x-10,y-6.6,z-7.5);if(h<2.5)return x>=11&&y===7&&(z===6||z===9)?IRON2:FLY;if(y===6&&x>12&&x<15&&z>6&&z<9)return PUM[0];return b<1?(x<5&&y>3?FLY2:FLY):x===3&&y===5&&z>6&&z<9?FLY:0;});
/* chairs, tables and lamps are for inside too */
Object.assign(IT('Table'),{also:11});Object.assign(IT('Chair'),{also:11});Object.assign(IT('Wall lamp'),{also:13});for(const id of ID['Wall lamp'])M[id].mount=1;
Object.assign(IT('Floor boards'),{also:9});Object.assign(IT('Checker floor'),{also:9});
ITEMS.sort((a,b)=>a.cat-b.cat);indexItems();names();
/* the blocks a cut-open house is drawn with: dark where the walls are sliced, a bright step where a door leads out */
const CAPC=P2(0x2c2a48),VOIDC=P2(0x1b1a2e),STEP2=P2(0xffe9b0,F_CO),X_BASE=model(()=>VOIDC,{mat:'stone',full:1}),X_STEP=model((x,y,z)=>y===15?STEP2:VOIDC,{mat:'stone',full:1});
