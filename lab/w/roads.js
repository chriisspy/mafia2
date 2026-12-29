/* MAFIA 2 PARKVILLE: THE STREETS, DRAWN SMOOTH (29 Dec 2026). Chris, with a picture of a jagged kerb: "it looks like the edges of the road blocks that aren't connecting, and we need to fix that to look seamless.
   Make the lines go diagonal if the road is diagonal."
   A street is not a row of blocks any more but a line with a width: roadD(px,pz) says how far any tiny cube is from the edge of the road (less than 0: on it). The kerb, the strip of grass, the footpath and the
   white lines all go by that. Where a street is straight the ordinary blocks do; everywhere else each square of ground gets a block of its own, cut the way the edge runs through it. Two squares that look the same share one. */
const ease_=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t);};
/* a street that moves over by h blocks from x = a on: it leans into it, goes one across for every four along, and straightens out again. They all bend alike, so the bends share their blocks */
const ramp_=(a,h)=>{const n=Math.abs(h),L=4*n+2,g=Math.sign(h);return x=>{const t=x-a;return g*(t<=0?0:t>=L?n:t<2?t*t/16:t>L-2?n-(L-t)*(L-t)/16:.25+(t-2)/4);};};
const RD_H=40;   /* half a street, in tiny cubes */
/* the streets. Each one is a chain of pieces that run into one another; two streets that meet get a rounded corner between them. f: where the middle is, in blocks */
const mid16=v=>v*16+8,far_=(o,c)=>c<=0?Math.max(o,c):o<=0?c:Math.hypot(o,c);   /* far_: o past its side, c past its end */
const rdX=(f,a,b,w=RD_H)=>({k:'x',f,a,b,w,off:(X,Z)=>{const x=(X-8)/16,s=f(x+.5)-f(x-.5);return(Z-mid16(f(x)))/Math.sqrt(1+s*s);},d(X,Z){return far_(Math.abs(this.off(X,Z))-w,Math.max(a*16-X,X-b*16-16));},u:X=>X,flat:x=>f(x-1.5)===f(x+1.5)&&f(x)===f(x+1.5)&&Number.isInteger(f(x)),on:(X,Z)=>X>=a*16&&X<b*16+16});
const rdZ=(c,a,b,w=RD_H)=>({k:'z',a,b,w,off:X=>X-mid16(c),d(X,Z){const lo=typeof a==='function'?mid16(a(c)):a*16,hi=typeof b==='function'?mid16(b(c)):b*16+16;return far_(Math.abs(X-mid16(c))-w,Math.max(lo-Z,Z-hi));},u:(X,Z)=>Z,flat:()=>true,on:(X,Z)=>Z>=(typeof a==='function'?mid16(a(c)):a*16)&&Z<(typeof b==='function'?mid16(b(c)):b*16+16)});
/* a quarter turn about (x, z), ten blocks round. sx, sz: which quarter */
const rdQ=(x,z,sx,sz,r=160)=>{const X0=mid16(x),Z0=mid16(z),in_=(X,Z)=>(X-X0)*sx>=0&&(Z-Z0)*sz>=0;return{k:'q',off:(X,Z)=>Math.hypot(X-X0,Z-Z0)-r,d(X,Z){return far_(Math.abs(Math.hypot(X-X0,Z-Z0)-r)-RD_H,Math.max(-(X-X0)*sx,-(Z-Z0)*sz));},u:(X,Z)=>Math.atan2(Z-Z0,X-X0)*r+4000,flat:()=>false,on:in_};};
const rdC=(x,z,r=78)=>({k:'c',d:(X,Z)=>Math.hypot(X-mid16(x),Z-mid16(z))-r,flat:()=>false});
let RDS=null;   /* [[piece, ...], ...], park.js */
const RDI=[];   /* the islands in the middle of a street: how far inside one (more than 0: on it) */
const smin_=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25;};
/* the pieces that can matter round here */
function rdNear(X,Z,r){const L=[];for(const g of RDS){const q=g.filter(p=>p.d(X,Z)<r);if(q.length)L.push(q);}return L;}
function rdDist(X,Z,L){let d=1e4;for(const g of L||RDS){let e=1e4;for(const p of g){const v=p.d(X,Z);if(v<e)e=v;}d=d>9e3?e:smin_(d,e,30);}for(const i of RDI){const v=i(X,Z);if(v>-60&&v>d)d=v;}return d;}
/* what is painted on the road: the dashes down the middle, and the bars where you cross. RDX: [street function, from, to] */
const RDX=[];
function rdMark(X,Z,L){for(const[f,a,b]of RDX)if(X>=a*16&&X<b*16+16){const x=(X-8)/16,s=f(x+.5)-f(x-.5),o=(Z-mid16(f(x)))/Math.sqrt(1+s*s);if(Math.abs(o)<RD_H)return(Math.floor(o+RD_H)&7)<5&&Math.abs(o)<38?1:0;}
  for(const g of L)for(const p of g){if(p.k==='c'||p.w>RD_H||!p.on(X,Z)||Math.abs(p.off(X,Z))>=1)continue;const u=Math.floor(p.u(X,Z))&15;if(u<2||u>13)return 0;for(const h of L)if(h!==g)for(const q of h)if(q.d(X,Z)<14)return 0;return 1;}return 0;}
const RDC=new Map();let rdMade=0;
/* the ground of one square, cube by cube. 0 road, 1 white, 2 grass, 3 footpath, 4 sand, 16 and up the kerb */
function rdCube(k,x,y,z){if(k>=16)return kerbCol(k-16,x,y,z);if(k===2)return gGrass(x,y,z);if(k===4)return gSand(x,y,z);if(k===3)return y===15?X_CON:y>=12?CON[1]:dirt(x,y,z);return y===15?k?WHT2:X_ROAD:y>=12?ASP[1]:dirt(x,y,z);}
/* a block of our own for the ground: C = 256 codes, col(code, x, y, z), name: what sort of ground it counts as, rd: 1 road, 2 good to walk on */
function ownGround(key,C,col,name,rd){let id=RDC.get(key);if(id)return id;id=model((x,y,z)=>col(C[z<<4|x],x,y,z),FULLW({mat:name==='Grass'||name==='Sand'?'earth':'stone'}));const it=IT(name);ITEM_OF[id]=ITEMS.indexOf(it);KEY[id]=KEY[it.ids[0]];M[id].rd=rd;RDC.set(key,id);rdMade++;return id;}
/* D: how many blocks from the road each square is. plain(x,z): is this still the ground the street laid there. pave(x,z): footpath right up to the kerb here */
function paintRoads(D,pave){const C=new Uint8Array(256),G=ITEMS.indexOf(IT('Grass')),S_=ITEMS.indexOf(IT('Sand'));
  for(let z=0;z<GZ;z++)for(let x=0;x<GX;x++){const e=D(x,z);if(e>5)continue;const X0=x*16,Z0=z*16,cx=X0+8,cz=Z0+8,L=rdNear(cx,cz,100);if(!L.length)continue;
    /* one straight street and nothing else near it: the ordinary blocks are right */
    const near=L.length===1&&L[0].length===1?L[0][0]:null;if(near&&near.flat(x)&&near.on(cx-24,cz-24)&&near.on(cx+24,cz+24)&&!RDI.some(i=>i(cx,cz)>-70))continue;
    const i=ci(x,0,z),id=W[i];if(!id)continue;const under=ITEM_OF[baseOf(id)]===S_?4:2,pv=pave(x,z);let any=0,all=-1,same=true;
    for(let b=0;b<16;b++)for(let a=0;a<16;a++){const X=X0+a+.5,Z=Z0+b+.5,d=rdDist(X,Z,L),k=d<0?rdMark(X,Z,L):d<16?16+Math.max(0,Math.min(15,15-Math.floor(d))):d<32?pv?3:2:d<48?3:under;C[b<<4|a]=k;if(all<0)all=k;else if(k!==all)same=false;any=1;}
    if(same&&all!==1){const n=['Road','','Grass','Paving','Sand'][all]||'Kerb';if(all<16){W[i]=need(pickId(IT(n),x,0,z,0));continue;}}
    const m=C[8<<4|8],n=m<2?'Road':m===2?'Grass':m===4?'Sand':m===3?'Paving':'Kerb';W[i]=need(ownGround(String.fromCharCode(...C),C.slice(),rdCube,n,m<2?1:m===3||m>=16?2:0));}}

/* ---------- the paths through grass and sand, with a soft edge ----------
   How far each corner of a square is from the edge of the path is kept in steps of a few cubes, and the edge is drawn straight across from one side to the other. Two squares share their corners, so it always meets,
   and there are not many different ones */
let TRD=null;const TR_=x=>Math.max(-3,Math.min(3,Math.round(x/4.5)));
function trailAdd(P_){if(!TRD)TRD=new Float32Array((GX+1)*(GZ+1)).fill(99);for(let i=1;i<P_.length;i++){const a=(P_[i-1][0]+1)*16,b=(P_[i-1][1]+1)*16,c=(P_[i][0]+1)*16-a,d=(P_[i][1]+1)*16-b,l=c*c+d*d||1,x0=Math.max(0,Math.min(a,a+c)/16-3|0),x1=Math.min(GX,Math.max(a,a+c)/16+4|0),z0=Math.max(0,Math.min(b,b+d)/16-3|0),z1=Math.min(GZ,Math.max(b,b+d)/16+4|0);
    for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++){const X=x*16-a,Z=z*16-b,t=Math.max(0,Math.min(1,(X*c+Z*d)/l)),q=Math.hypot(X-c*t,Z-d*t)-15.5+(hs(x,z,121)-.5)*5,j=x+(GX+1)*z;if(q<TRD[j])TRD[j]=q;}}}
function trCube(k,x,y,z){return k===5?gPathG(x,y,z):k===4?gSand(x,y,z):gGrass(x,y,z);}
function paintTrails(was,ok){const G=ITEMS.indexOf(IT('Grass')),S_=ITEMS.indexOf(IT('Sand')),C=new Uint8Array(256);for(let z=0;z<GZ;z++)for(let x=0;x<GX;x++){const j=x+(GX+1)*z,q=[TRD[j],TRD[j+1],TRD[j+GX+1],TRD[j+GX+2]];if(Math.min(...q)>=0||Math.min(...q)>13)continue;
    const i=ci(x,0,z),id=W[i],n=id?ITEM_OF[baseOf(id)]:-1,path=was[x+GX*z];if(!path&&(n!==G&&n!==S_||M[id].rd!==undefined||!ok(x,z)))continue;const v=q.map(TR_),u=(path||n+1)===S_+1?4:2,key='t'+u+v;let m=0;
    for(let b=0;b<16;b++)for(let a=0;a<16;a++){const s=(a+.5)/16,t=(b+.5)/16,e=(v[0]*(1-s)+v[1]*s)*(1-t)+(v[2]*(1-s)+v[3]*s)*t;C[b<<4|a]=e<.2?5:u;if(e<.2)m++;}
    if(m===256)W[i]=need(pickId(IT('Path'),x,0,z,0));else if(!m)W[i]=need(pickId(IT(u===4?'Sand':'Grass'),x,0,z,0));else W[i]=need(ownGround(key,C.slice(),trCube,path?'Path':u===4?'Sand':'Grass',path?0:undefined));}}

/* ---------- the village square ----------
   Chris: "Let's just improve the brick where the water fountain is." Rings of bricks laid round the fountain, two colours in turn like the points of a star, a pale stone edge; then slabs, with a brick edge of their own */
function plazaCube(k,x,y,z){if(k<2)return rdCube(k?3:2,x,y,z);if(y<12)return dirt(x,y,z);const c=[RBR[0],RBR[1],RBR[2],RBR[3],GRV[3],CON[2],CON[0],CON[1],PNK[1]][k-2];return y<15?RBR[1]:c;}
function paintSquare(cx,cz,ax,az,ok){const C=new Uint8Array(256),X0=cx*16+8,Z0=cz*16+8;for(let z=cz-9;z<=cz+9;z++)for(let x=cx-14;x<=cx+14;x++){if(!ok(x,z))continue;let any=0;
    for(let b=0;b<16;b++)for(let a=0;a<16;a++){const X=x*16+a+.5-X0,Z=z*16+b+.5-Z0,r=Math.hypot(X,Z),e=Math.hypot((X+8)/ax,(Z+16)/az),an=(Math.atan2(Z,X)/6.28318+1)%1;let k;
      if(r<84){if(r>=76){const t=an*32%1;k=t<.035||r>=83||r<77?6:t>.9||r>81?9:8;}else if(r>=72)k=((an*120|0)&1)?3:2;else if(r>=71||r<39)k=6;else{const w=Math.floor((r-39)/5.4),f=(r-39)/5.4-w,n=[22,26,32,36,42,48][w]||48,t=(an*n+(w&1)*.5)%1,q=Math.floor(an*n+(w&1)*.5)%n;if(f<.19||t<1.1/(6.28318*r/n))k=6;else{const h=hs(q,w,123);k=w===2?(q%2?4:6):w===5?h>.5?4:6:h>.82?5:h>.42?2:3;}}}
      else if(e<1){const g=(1-e)*Math.min(ax,az);k=g<5?((an*150|0)&1)?3:2:g<6?6:1;}else k=0;C[b<<4|a]=k;if(k)any=1;}
    if(!any)continue;let same=true;for(let i=1;i<256&&same;i++)same=C[i]===C[0];W[ci(x,0,z)]=need(same&&C[0]===1?pickId(IT('Paving'),x,0,z,0):ownGround('p'+String.fromCharCode(...C),C.slice(),plazaCube,C[136]?'Brick path':'Grass',2));}}
/* any ground drawn cube by cube: f(X, Z) gives a colour, for a court or the like */
function paintGround(x0,z0,x1,z1,f,name='Paving'){const C=new Uint8Array(256);for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++){for(let b=0;b<16;b++)for(let a=0;a<16;a++)C[b<<4|a]=f((x-x0)*16+a+.5,(z-z0)*16+b+.5);W[ci(x,0,z)]=need(ownGround('g'+String.fromCharCode(...C),C.slice(),(k,x,y,z)=>y===15?k:y>=12?CON[1]:dirt(x,y,z),name,2));}}
/* the ground inside the old stones (parkeast.js) */
function ringCube(k,x,y,z){if(!k)return rdCube(2,x,y,z);if(y<12)return dirt(x,y,z);return k>3?gPathG(x,y,z):MOSS[k-1];}
function paintRing(cx,cz,HL){const C=new Uint8Array(256),X0=cx*16+8,Z0=cz*16+8,nz=(a,b,s,q)=>{const x=a/s,z=b/s,i=Math.floor(x),j=Math.floor(z),u=x-i,v=z-j,e=u*u*(3-2*u),f=v*v*(3-2*v),h=(p,r)=>hs(p,r,q);return(h(i,j)*(1-e)+h(i+1,j)*e)*(1-f)+(h(i,j+1)*(1-e)+h(i+1,j+1)*e)*f;};
  for(let z=cz-9;z<=cz+9;z++)for(let x=cx-10;x<=cx+10;x++){if(HL(x,z)||!at(x,0,z)||!/Grass|Moss|Path/.test(nameAt(ci(x,0,z))||''))continue;let any=0;for(let b=0;b<16;b++)for(let a=0;a<16;a++){const X=x*16+a+.5-X0,Z=z*16+b+.5-Z0,r=Math.hypot(X,Z)+(nz(X+900,Z+900,13,141)-.5)*34,h=hs(a>>1,(b>>1)+(x+z&1)*8,142);let k=0;if(r<112)k=r<58+h*8?h<.2?5:h>.8?6:4:h<.24?2:h>.76?3:1;C[b<<4|a]=k;if(k)any=1;}
    if(any)W[ci(x,0,z)]=need(ownGround('o'+String.fromCharCode(...C),C.slice(),ringCube,'Moss',2));}}
