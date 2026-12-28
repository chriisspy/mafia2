/* MAFIA 2 island builder test: blocks that join themselves (22 Dec 2026).
   Chris: "we need to make adaptive blocks. if a roof is going over blocks like this, the white blocks need to cut off where the roof is" and "like Minecraft placing a block
   of stairs next to the stair block on the right. It naturally or dynamically turns into a corner stairs block ... I shouldn't have to rotate every block. This rule needs
   to apply to any block that needs this."
   A block in the world remembers what it was built as (M[id].base) and wears a shape worked out from what is round it. SHAPER[kind] works that shape out; it is asked again
   whenever something beside it changes. Shapes are made the first time they are needed and kept (derive). Saved islands only hold the plain block. */

/* ---------- things that slope: roofs (r), porch roofs (p), stairs (s), kerbs (k) ----------
   rr = which way it was built: 0 to 3 climbs towards the back, the right, the front, the left. 4 and 5 are a roof's top ridge, running front to back and left to right. */
const HD=[[0,-1],[1,0],[0,1],[-1,0]],HF=[(x,z)=>15-z,x=>x,(x,z)=>z,x=>15-x];
const famOk=(a,b)=>a===b||((a==='r'||a==='p')&&(b==='r'||b==='p'));
const famAt=(x,y,z,f)=>{const id=at(x,y,z),m=id&&M[id];return m&&m.fam&&famOk(f,m.fam)?m:null;};
/* the corner rule: look at the block up the slope and the one down the slope. If it runs the other way this is a corner, outside or inside */
function joint(x,y,z,f,r){const H=HD[r],nb=(a,b)=>famAt(x+a,y,z+b,f),same=(a,b)=>{const n=nb(a,b);return n&&n.rr===r;};
  let n=nb(H[0],H[1]);if(n&&n.rr<4&&((n.rr^r)&1)){const h=HD[n.rr];if(!same(-h[0],-h[1]))return{m:'o',r:n.rr,f:n.fam};}
  n=nb(-H[0],-H[1]);if(n){if(n.rr<4&&((n.rr^r)&1)){const h=HD[n.rr];if(!same(h[0],h[1]))return{m:'i',r:n.rr,f:n.fam};}else if(n.rr===(r&1?5:4))return{m:'k'};}
  return null;}
/* a ridge: which ways it runs from here. It turns corners, meets other ridges in a T or a cross, and slopes down at an end that has a roof under it */
const ADIR=[[-1,0],[1,0],[0,-1],[0,1]];
function ridgeArms(x,y,z,r){const pk=(d)=>{const m=famAt(x+d[0],y,z+d[1],'r');return m&&m.rr>=4&&m.rr<6?m.rr:0;},own=r===4?[2,3]:[0,1],oth=r===4?[0,1]:[2,3],cross=oth.filter(i=>pk(ADIR[i])===(r===4?5:4));
  let a=0;for(const i of cross)a|=1<<i;for(const i of own){const d=ADIR[i];if(pk(d)){a|=1<<i;continue;}const u=famAt(x+d[0],y-1,z+d[1],'r'),hip=u&&u.rr<4&&HD[u.rr][0]===-d[0]&&HD[u.rr][1]===-d[1],hit=famAt(x+d[0],y,z+d[1],'r');if(hip||(cross.length&&!hit))continue;a|=1<<i;}
  return a;}
const armH=a=>(x,z)=>{const p=x-7.5,q=z-7.5,X=Math.abs(p),Z=Math.abs(q);let d=Math.max(X,Z);if(a&1)d=Math.min(d,Math.max(Z,p));if(a&2)d=Math.min(d,Math.max(Z,-p));if(a&4)d=Math.min(d,Math.max(X,q));if(a&8)d=Math.min(d,Math.max(X,-q));return 7.5-d;};
/* which way a spot on a roof faces, so the shingles run down it and the sun lights it right */
const slopeN=(h,x,z)=>{const gx=h(x+.5,z)-h(x-.5,z),gz=h(x,z+.5)-h(x,z-.5);return Math.abs(gz)>=Math.abs(gx)?(gz<0?1:4):(gx>0?2:3);};
const roofCol=(S,n,x,z)=>{if(TX[S.m[0]])return[S.m[0],8|n];const q=S.t(n===1?z:n===2?15-x:n===4?15-z:x,n===1||n===4?x:z);return[typeof q==='number'?q:q[0],n];};
/* the end of a roof: the wall under it carries on up, with a painted edge board right under the shingles */
const gmCol=(gm,x,y,z)=>gm<0?X_DARK:WALLS[gm].tex(x,y,z),edgeBoard=(gm,k)=>gm<0?TIMD:WALLS[gm].fr[k];
function gmFind(x,y,z,r){const of=(X,Y,Z)=>{const id=at(X,Y,Z);if(!id)return-1;const m=M[id];return m.wall!==undefined?m.wall:m.wm!==undefined?m.wm:m.gm!==undefined?m.gm:-1;};let g=of(x,y-1,z);if(g<0&&r<4)g=of(x+HD[r][0],y,z+HD[r][1]);return g;}
/* and it wears the paint of that wall too, on every side. Chris: "if a block gets painted or changed thats supposed to be the material connecting to the roof, it should change that
   connection material to the roof also" */
const NO4=[0,0,0,0];
function gmSkin(x,y,z,r){const of=(X,Y,Z)=>{const id=at(X,Y,Z);if(!id)return null;const m=M[id];if(m.wall!==undefined||m.wm!==undefined){const c=COV.get(ci(X,Y,Z));return c?c.slice(0,4):NO4;}return m.gm!==undefined?m.gs||NO4:null;};return of(x,y-1,z)||(r<4&&of(x+HD[r][0],y,z+HD[r][1]))||NO4;}
const gmPaint=(gm,g,X,Y,Z)=>{const s=X===0&&g[0]||X===15&&g[1]||Z===0&&g[2]||Z===15&&g[3];return s?skinAt(s,X===0&&g[0]||X===15&&g[1]?Z:X,Y,0):gmCol(gm,X,Y,Z);};
KIND[0]=0;
SHAPER[30]=(x,y,z,b)=>{const m=M[b],S=m.rs,r=m.rr;if(r===6)return b;
  if(m.fam==='p')return porchShape(x,y,z,b,r);
  const gm=gmFind(x,y,z,r),gs=gmSkin(x,y,z,r);let h,k,cap=null;
  if(r>=4){const a=ridgeArms(x,y,z,r);h=armH(a);k='a'+a;cap=(X,Z,H)=>H>=6;}
  else{const j=joint(x,y,z,'r',r),A=HF[r];if(!j){h=A;k='s'+r;}else if(j.m==='k'){h=(X,Z)=>Math.max(A(X,Z),7.5-Math.abs((r&1?Z:X)-7.5));k='k'+r;}
    else{const B2=HF[j.r],o=j.m==='o';h=o?(X,Z)=>Math.min(A(X,Z),B2(X,Z)):(X,Z)=>Math.max(A(X,Z),B2(X,Z));k=j.m+r+j.r;if(o)cap=(X,Z)=>Math.abs(A(X,Z)-B2(X,Z))<1.1;}}
  return derive('R'+b+k+'g'+gm+(gs===NO4?'':'|'+gs),b,(X,Y,Z)=>{const H=Math.floor(h(X,Z)+.01);if(Y>H)return 0;if(Y<H-3)return Y===H-4?edgeBoard(gm,0):Y===H-5?edgeBoard(gm,1):gmPaint(gm,gs,X,Y,Z);const n=slopeN(h,X,Z);return cap&&Y>=H-1&&cap(X,Z,H)?[S.m[3],n]:roofCol(S,n,X,Z);},{hf:h,sk:k,gm,gs,strt:k[0]==='s'||k==='a12'||k==='a3'});};
/* porch roofs lie flatter, are open underneath and have a gutter. In a corner with a proper roof the two run into each other */
const pH=u=>15-(u*7/15|0);
function porchShape(x,y,z,b,r){const S=M[b].rs,j=joint(x,y,z,'p',r),A=HF[r];let U=(X,Z)=>15-A(X,Z),k='s'+r,big=null;
  if(j&&j.m!=='k'){const B2=HF[j.r];k=j.m+r+j.r+j.f;if(j.f==='r'&&j.m==='i')big=B2;else U=j.m==='o'?(X,Z)=>15-Math.min(A(X,Z),B2(X,Z)):(X,Z)=>15-Math.max(A(X,Z),B2(X,Z));}
  const h=(X,Z)=>pH(U(X,Z)),gm=big?gmFind(x,y,z,j.r):-1,gs=big?gmSkin(x,y,z,j.r):NO4;
  return derive('P'+b+k+'g'+gm+(gs===NO4?'':'|'+gs),b,(X,Y,Z)=>{const u=U(X,Z),H=h(X,Z);if(big){const G=big(X,Z);if(Y<=G)return Y<G-3?gmPaint(gm,gs,X,Y,Z):roofCol(S,slopeN(big,X,Z),X,Z);if(G>H)return 0;}
    if(u>=14)return Y>=4&&Y<=8?(Y===8?WBL:Y===4?WBD:WB):0;return Y>H||Y<H-3?0:Y===H-3?WB2:roofCol(S,slopeN((a,c)=>-U(a,c),X,Z),X,Z);},{});}
/* stairs */
SHAPER[31]=(x,y,z,b)=>{const r=M[b].rr,j=joint(x,y,z,'s',r);if(!j||j.m==='k')return b;const A=HF[r],B2=HF[j.r],f=j.m==='o'?Math.min:Math.max;
  return derive('S'+b+j.m+j.r,b,(X,Y,Z)=>{const h=4*(f(A(X,Z),B2(X,Z))>>2)+3;return Y>h?0:Y===h?PLL:Y===h-1?PL:PLD;},{});};
ID.stairs.forEach((id,r)=>{KIND[id]=31;M[id].fam='s';M[id].rr=r;});
/* kerbs: the gutter side is the low side */
SHAPER[33]=(x,y,z,b)=>{const r=M[b].rr,j=joint(x,y,z,'k',r);if(!j||j.m==='k')return b;const A=HF[r],B2=HF[j.r],f=j.m==='o'?Math.min:Math.max;return derive('K'+b+j.m+j.r,b,(X,Y,Z)=>kerbCol(15-f(A(X,Z),B2(X,Z)),X,Y,Z),{});};
ID.Kerb.forEach((id,r)=>{KIND[id]=33;M[id].fam='k';M[id].rr=r;});
/* autoRot in core.js: where a slope goes when there is another slope along the way it climbs. It turns the corner the way the row is going */
function rowTurn(f,x,y,z){for(let k=0;k<4;k++){const d=HD[k],n=famAt(x+d[0],y,z+d[1],f);if(!n||n.rr>3||n.fam!==f)continue;if((n.rr^k)&1)return n.rr;}
  for(let k=0;k<4;k++){const d=HD[k],n=famAt(x+d[0],y,z+d[1],f);if(!n||n.rr>3||n.fam!==f)continue;const up=HD[n.rr],low=d[0]===up[0]&&d[1]===up[1],X=x+d[0],Z=z+d[1];
    for(const e of[(n.rr+1)&3,(n.rr+3)&3]){const s=famAt(X+HD[e][0],y,Z+HD[e][1],f);if(s&&s.rr===n.rr)return low?(e+2)&3:e;}return n.rr;}
  return -1;}

/* which way a new slope climbs: carry on the row beside it, step up from the roof below, lean on the wall it touches, come in from over the edge of a wall,
   and with nothing to go by, away from you */
function slopeRot(it,x,y,z){const roof=it.auto==='roof',f=roof?'r':it.auto==='porch'?'p':'s',F=(dx,dy,dz)=>famAt(x+dx,y+dy,z+dz,f),sol=(dx,dy,dz)=>{const id=at(x+dx,y+dy,z+dz),m=id&&M[id];return m&&m.full&&!m.fam&&(m.wall!==undefined||m.wm!==undefined||!roof||y>1);};
  const own=(k)=>{const d=HD[k],n=F(d[0],0,d[1]);return n&&n.fam===f?n:null;};
  /* a row beside it that is two long, or that leans on something: this is the next one along */
  for(let k=0;k<4;k++){const n=own(k),d=HD[k];if(!n)continue;if(n.rr===4||n.rr===5){if(((n.rr===5)===!!(k&1)))return n.rr;continue;}
    if(n.rr<4&&((n.rr^k)&1)){const h=HD[n.rr],m=famAt(x+2*d[0],y,z+2*d[1],f);if((m&&m.rr===n.rr)||sol(d[0]+h[0],0,d[1]+h[1])||(roof&&(sol(d[0]+h[0],-1,d[1]+h[1])||F(d[0]-h[0],-1,d[1]-h[1]))))return n.rr;}}
  if(roof){const lo=HD.map(d=>!!F(d[0],-1,d[1]));if(lo[1]&&lo[3])return 4;if(lo[0]&&lo[2])return 5;for(const k of[3,1,2,0])if(lo[k])return(k+2)&3;for(let k=0;k<4;k++)if(F(HD[k][0],1,HD[k][1]))return k;}
  const w=HD.map(d=>sol(d[0],0,d[1])),nw=w.filter(Boolean).length;if(nw===1||nw===3)for(let k=0;k<4;k++)if(w[k]&&!w[(k+2)&3])return k;
  /* a roof over the edge of a wall climbs in over it. On top of a wall, it climbs to the side the building is on */
  if(roof){if(!sol(0,-1,0)){for(let k=0;k<4;k++)if(sol(HD[k][0],-1,HD[k][1]))return k;}
    else{const u=HD.map(d=>sol(d[0],-1,d[1])),c=[0,1,2,3].filter(k=>u[k]&&!u[(k+2)&3]),thick=k=>{const s=HD[(k+1)&3];return sol(HD[k][0]+s[0],-1,HD[k][1]+s[1])&&sol(HD[k][0]-s[0],-1,HD[k][1]-s[1]);};if(c.length===2)return c[0];if(c.length===1&&thick(c[0]))return c[0];
      for(let n=2;n<14;n++)for(const k of[0,2,1,3])if(!u[k]&&sol(HD[k][0]*n,-1,HD[k][1]*n))return k;}}
  const q=rowTurn(f,x,y,z);if(q>=0)return q;
  if(nw===2)for(let k=0;k<4;k++)if(w[k]&&!w[(k+2)&3])return k;
  for(const h of roof?[-1,0]:[0])for(const[a,b,k]of[[-1,-1,0],[1,-1,0],[-1,1,2],[1,1,2]])if(sol(a,h,b))return k;
  return -1;}
/* nothing to go by: slopes climb away from you, chairs and lamps look at you */
function camRot(it){const fx=yaw.s,fz=-yaw.c,L=it.auto==='back'?BACK:HD;let b=0,bd=-9;L.forEach((d,r)=>{const q=d[0]*fx+d[1]*fz;if(q>bd+1e-6){bd=q;b=r;}});return b;}

/* ---------- solid blocks right under a roof, or standing in the end of one, are cut off along the roof line ---------- */
function roofCut(id,x,y,z){const m=M[id],u=at(x,y+1,z),A=u&&M[u];
  if(A&&A.fam==='r'&&A.hf){const S=A.rs,h=A.hf,gm=m.wall!==undefined?m.wall:A.gm;return derive('U'+id+'|'+u,id,(X,Y,Z)=>{const c=m.gen(X,Y,Z);if(!c||Y<11)return c;const H=Math.floor(h(X,Z)+.01)+16;return Y>=H-3?roofCol(S,slopeN(h,X,Z),X,Z):Y===H-4?edgeBoard(gm,0):Y===H-5?edgeBoard(gm,1):c;},{});}
  if(!u&&m.wall!==undefined&&y>0){let R=null;for(let k=0;k<4&&!R;k++){const n=famAt(x+HD[k][0],y,z+HD[k][1],'r');if(n&&n.fam==='r'&&n.strt&&n.hf&&(n.rr<4?((n.rr^k)&1):n.rr===(k&1?5:4)))R=n;}
    if(R){const S=R.rs,h=R.hf,gm=m.wall;return derive('C'+id+'|'+R.sk+'|'+S.i,id,(X,Y,Z)=>{const H=Math.floor(h(X,Z)+.01);if(Y>H)return 0;return Y>=H-3?roofCol(S,slopeN(h,X,Z),X,Z):Y===H-4?edgeBoard(gm,0):Y===H-5?edgeBoard(gm,1):m.gen(X,Y,Z);},{full:0});}}
  return id;}

/* ---------- things that join up with the ones beside them ---------- */
const N6=[[-1,0,0],[1,0,0],[0,-1,0],[0,1,0],[0,0,-1],[0,0,1]];
const maskOf=(x,y,z,k)=>{let m=0;N6.forEach((d,i)=>{if(KIND[at(x+d[0],y+d[1],z+d[2])]===k)m|=1<<i;});return m;};
/* how many bare edges of the whole thing this cube is on: 2 or more is its outside rim */
const rim=(m,x,y,z)=>(x===0&&!(m&1)?1:0)+(x===15&&!(m&2)?1:0)+(y===0&&!(m&4)?1:0)+(y===15&&!(m&8)?1:0)+(z===0&&!(m&16)?1:0)+(z===15&&!(m&32)?1:0);
const smart=(ids,k,key,gen,o)=>{for(const id of[].concat(ids))KIND[id]=k;SHAPER[k]=(x,y,z,b)=>{const q=key(x,y,z,b);return q===null?b:derive('J'+b+'|'+q,b,gen(q,b),o||{});};};
/* glass: one big sheet, the frame only goes round the outside */
smart(ID['Glass wall'],36,(x,y,z)=>maskOf(x,y,z,36),m=>face((u,v,t,x,y,z)=>rim(m,x,y,z)>1?WB2:(u-v+32)%11<2?GLH:GL));
/* garage doors: one door however wide, little windows along the top row, a handle at the bottom */
{const AG=P(0x5d8298),dr=(id,c)=>smart(id,37,(x,y,z)=>maskOf(x,y,z,37),(m,b)=>{const C=b===ID['White garage door']?[CON[0],GRV[2],WB,GRV[0]]:[IRN[0],IRN[2],IRN[1],IRON2];return face((u,v,t,x,y,z)=>{if(t)return C[1];if(rim(m,x,y,z)>1)return C[2];if(!(m&8)&&v>=8&&v<=13){const q=u&7;if(q>0&&q<7)return v===8||v===13||q===1||q===6?C[1]:AG;return C[0];}
  if(!(m&4)&&v>=3&&v<=4&&u>=6&&u<=9)return v===4?IRON:IRON2;const V=v&7,q=u&7;if(V===7)return C[3];if(V===6)return C[2];return(q===1&&V>0)||(V===5&&q>0&&q<7)?C[1]:(q===6&&V>0)||(V===1&&q>0&&q<7)?C[2]:C[0];});});dr([ID['Garage door'],ID['White garage door']]);}
/* hedges are only ragged on the outside */
smart(ID.Hedge,38,(x,y,z)=>maskOf(x,y,z,38),m=>(x,y,z)=>{const e=rim(m,x,y,z);if(e>1&&hs(x,y,z)>.45)return 0;if(e&&hs(x>>1,y>>1,(z>>1)+3)>.86)return 0;return X_HDG;});
/* chimneys: only the top one has a lip */
smart([ID.chim,ID['Brick chimney']],32,(x,y,z)=>KIND[at(x,y+1,z)]===32?1:null,(q,b)=>(x,y,z)=>M[b].gen(x,y>8?5:y,z));
/* porch posts: a foot on the bottom one, a cap on the top one */
smart(ID['Porch post'],35,(x,y,z)=>(KIND[at(x,y-1,z)]===35?1:0)|(KIND[at(x,y+1,z)]===35?2:0),m=>(x,y,z)=>postCol(m,x,y,z));
/* tables push together into one, with legs only at the ends */
smart(ID.Table,41,(x,y,z)=>maskOf(x,y,z,41)&51,m=>(x,y,z)=>{const L=m&1,R=m&2,K=m&16,F=m&32,x0=L?0:1,x1=R?15:14,z0=K?0:1,z1=F?15:14;if(y<9){const lx=!L&&x>=2&&x<=3||!R&&x>=12&&x<=13,lz=!K&&z>=2&&z<=3||!F&&z>=12&&z<=13;return lx&&lz?(x&1?LG:LGD):0;}if(x<x0||x>x1||z<z0||z>z1||y>10)return 0;return y===9?PLD:z%4===3?PLD:((z>>2)&1)?PLL:PL;});
/* road lines and rails run to the ones beside them: straight, round a bend, or a crossing. b1 = the one that runs front to back */
const armsOf=(ids,k)=>(x,y,z,b)=>{let a=0;ADIR.forEach((d,i)=>{if(KIND[at(x+d[0],y,z+d[1])]===k)a|=1<<i;});const v=ids.indexOf(b)===1;if(!a)a=v?12:3;else if(a===1||a===2)a=3;else if(a===4||a===8)a=12;return a;};
const bend=(a,x,z)=>Math.hypot((a&2?15.5:-.5)-x,(a&8?15.5:-.5)-z);
{const L=IT('Road line').ids;smart(L,34,armsOf(L,34),a=>{const st=(a&3)===3&&!(a&12),sv=(a&12)===12&&!(a&3),n=(a&1)+(a>>1&1)+(a>>2&1)+(a>>3&1);return(x,y,z)=>{if(y<12)return dirt(x,y,z);if(y<15)return ASP[1];const c=v=>v>=7&&v<=8,g=u=>u>=2&&u<=13;let on;if(st)on=c(z)&&g(x);else if(sv)on=c(x)&&g(z);else if(n===2){const d=bend(a,x,z);on=d>7&&d<=9;}else on=(c(z)&&(a&3)&&((a&1)&&x<5||(a&2)&&x>10))||(c(x)&&((a&4)&&z<5||(a&8)&&z>10));return on?WHT2:X_ROAD;};});
 const R=ID.Rail;smart(R,39,armsOf(R,39),a=>{const n=(a&1)+(a>>1&1)+(a>>2&1)+(a>>3&1),S=(u,v,y)=>{const r=v===4||v===11;if(r&&y>=1)return y===2?IRN[1]:IRN[2];return y===0&&u%5<3&&v>=2&&v<=13?(u%5===2?TIMD:TIM2):0;};
  return(x,y,z)=>{if(y>2)return 0;if(n===2&&a!==3&&a!==12){const d=bend(a,x,z),t=Math.abs(Math.atan2(z-(a&8?15.5:-.5),x-(a&2?15.5:-.5)));if(y>=1&&((d>11&&d<=12)||(d>4&&d<=5)))return y===2?IRN[1]:IRN[2];return y===0&&d>2&&d<14&&(t*5.1%1.6)<.8?TIM2:0;}return((a&3)&&S(x,z,y))||((a&12)&&S(z,x,y))||0;};});}
/* big windows side by side become one long window */
const gWide=(T,fr,m)=>(x,y,z)=>{if(y<2||y>14||(x<1&&!(m&1))||(x>14&&!(m&2)))return T(x,y,z);if(y===2||y===14||(x===1&&!(m&1))||(x===14&&!(m&2)))return z===15?fr[0]:z===14?fr[1]:T(x,y,z);if((x===0&&(m&1))||(x===15&&(m&2)))return z===15?0:z===14?fr[0]:T(x,y,z);if(z>=14)return 0;if(z===13)return y>=12?CUR:(x+20-y)%7<2&&y>4?GLH:GL;return T(x,y,z);};
const wideOf=(x,y,z,ax)=>{const q=(a,b)=>KIND[at(x+a,y,z+b)]===17&&M[at(x+a,y,z+b)].ax===ax?1:0;return ax?q(0,-1)|q(0,1)<<1:q(-1,0)|q(1,0)<<1;};
ITEMS.sort((a,b)=>a.cat-b.cat);indexItems();names();
/* blocks that used to be their own thing and now happen by themselves */
for(let r=0;r<7;r++)BYKEY.set('id:White gable roof:'+r,ID['Charcoal shingle'][r]);[0,1,2,3].forEach(r=>{BYKEY.set('id:Roof corner:'+r,ID['Charcoal shingle'][r]);BYKEY.set('id:Porch roof corner:'+r,ID['Porch roof'][r]);BYKEY.set('id:Porch roof corner:'+(r+4),ID['Porch roof'][r]);});for(const y of[0,1])BYKEY.set('big:Porch post:'+y,ID['Porch post']);
