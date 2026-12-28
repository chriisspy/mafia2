/* MAFIA 2 island builder test: THE INSIDE OF THE ISLAND HUT (24 Dec 2026). Chris: "the interior for the island hut is the same as Parkville ... make the interior feel more like an island hut,
   but decent size. And the size should match the shape of the house".
   The hut outside is a square, five blocks by five, two floors under a steep thatched roof, a chimney on the right near the back, the door in the middle of the front. So is this: eleven by eleven, the door,
   the windows, the cooking fire and the gable where they are outside. homes.js does the rooms, the stairs, the buying and the keeping; this file is what a hut is made of. Only the island page loads it. */
const HUTL=(()=>{if(TOWN||LAND)return null;

/* ---------- colours: the nearest there already is, and only a new one if nothing comes close ---------- */
const HM_=new Map(),hu=(h,f=0,tol=11)=>{const k=h+'|'+f;if(HM_.has(k))return HM_.get(k);const r=h>>16,g=h>>8&255,b=h&255;let v=null,bd=1e9;
  const see=(L,own)=>L.forEach((c,i)=>{if(i<1||i>255||c[3]!==f||own&&TX2[i])return;const m=(c[0]+r)/2,d=Math.sqrt((2+m/256)*(c[0]-r)**2+4*(c[1]-g)**2+(2+(255-m)/256)*(c[2]-b)**2)/1.7;if(d<bd){bd=d;v=own?[i,FB]:i;}});
  see(PAL,false);see(PAL2,true);if(bd>tol&&PAL2.length<242)v=P2(h,f);HM_.set(k,v);return v;},hs_=(...h)=>h.map(c=>hu(c));
/* a painted picture, 64 x 64 cubes, for walls and floors. f(across, down) */
const TILE=[],tile=(h,f)=>{if(TXN.length>251||PAL2.length>250)return hu(h);TXN.push('hut'+TXN.length);const v=P2(h);TX2[v[0]]=TXN.length;TILE.push([TXN.length-1,f]);return v;};
{const g0=go;go=function(){if(TD)for(const[i,f]of TILE)for(let v=0,o=i<<14;v<64;v++)for(let u=0;u<64;u++,o+=4){const h=f(u,v);TD[o]=h>>16;TD[o+1]=h>>8&255;TD[o+2]=h&255;TD[o+3]=255;}g0();};}
const mix=(a,b,t)=>{const m=s=>Math.round((a>>s&255)+((b>>s&255)-(a>>s&255))*t);return m(16)<<16|m(8)<<8|m(0);};
/* light, middle, dark, line */
const dH=[0xd8c6a6,0xbda683,0x967d5f,0x66513e],bH=[0xf3da92,0xdcb566,0xb68a46,0x7f5a2e],pH=[0xe9cf92,0xd2af6c,0xb08a4e,0x7e5c34],rH=[0xefe2c4,0xc9b288,0x9a8058];
const D=hs_(...dH),B=hs_(...bH),P_=hs_(...pH),R=hs_(...rH),TL=hs_(0x4fb3ac,0x8fdacb,0x2f7f86),CR=hs_(0xf0866a,0xf9b08c,0xc65c42),CM=hs_(0xfcf2dc,0xe9d9b8),LF=hs_(0x5aa845,0x86cc58,0x3a7d3c,0xb4e070),SH=hs_(0xf9d6c6,0xeaa894,0xfff4e6),
  CL=hs_(0xcb7450,0xe5996c,0x984c34),IR=hs_(0x4e4c5a,0x6f6d7e,0x35333f),YL=hs_(0xf6c84a,0xfbe08c),ST_=hs_(0xb4aca2,0xcfc8bd,0x8f867e,0x665f5c),DK=hu(0x3a2c2a),WA=hs_(0x5cc0dc,0xa6e6ee);
const th=[TH[0],TH[1],TH[2],TH[3]];

/* ---------- walls ---------- a wall is three blocks: 48 rows. The 16 rows under that are only its picture in the drawer */
const pole=(k,n)=>n?bH[3]:k===0?bH[0]:k===1?bH[1]:bH[2];
const weave=(u,v)=>{const a=u>>2,b=v>>2,x=u&3,y=v&3,k=(a+b)&1,p=k?x:y,q=k?y:x;if(p===3)return pH[3];const n=hs(k?a+40:b,k?b>>1:a>>1,9),c=p===0?mix(pH[0],pH[1],n>.6?0:.4):n>.74?pH[0]:n<.3?pH[2]:pH[1];return q===3||q===0?mix(c,pH[3],.3):c;};
const tWoven=tile(0xd2af6c,(u,v)=>{if(v>47)v-=42;const w=u&31;
  /* a post every other block, rope round it where the poles cross it */
  if(w<5&&v>0){const lash=v>0&&v<7||v>28&&v<36;if(lash)return w===0||w===4?rH[2]:((v+w)&3)===0?rH[2]:(v&1)?rH[0]:rH[1];return w===4?dH[3]:hs(w+(u>>5)*7,v>>3,3)>.72?dH[2]:w===0?mix(dH[0],dH[1],.5):w===1?dH[0]:w===3?dH[2]:dH[1];}
  if(v<1)return bH[3];if(v<5)return v===4?bH[3]:pole(v-1,(u*3+v*0)%47===20);if(v<30)return w===5||v===5?mix(weave(u,v),pH[3],.45):weave(u,v);
  if(v<35)return v===30||v===34?bH[3]:pole(v-31,(u*3)%53===11);const x=u&3,n=(v+(hs(u>>2,4,2)*9|0))%9;if(v>44)return v===45?dH[3]:v===46?dH[1]:dH[2];return x===3?bH[3]:n===0?bH[3]:n===1?bH[0]:x===0?bH[0]:hs(u>>2,1,8)>.6?mix(pole(x),pH[2],.4):pole(x);});
const PW=[5,6,5,5,6,5,5,6,5,5,6,5],PU=[];PW.forEach((w,i)=>{for(let k=0;k<w;k++)PU.push([i,k,w]);});
const tPoles=tile(0xdcb566,(u,v)=>{if(v>47)v-=44;const[i,k,w]=PU[u],h=hs(i,3,5),n=(v+(hs(i,1,2)*16|0))%16;if(v<1||v===47)return bH[3];if(v<4||v>43)return pole(v<4?v-1:v-44,(u*3)%50===13);if(v===4||v===43)return bH[3];
  if(v>8&&v<13||v>33&&v<38){const r=(v>30?v-34:v-9);return k===w-1?rH[2]:r===3?rH[2]:((u+r)&3)===0?rH[1]:rH[0];}if(v===13||v===38)return mix(bH[3],bH[2],.4);
  if(k===w-1)return bH[3];if(n===0)return bH[3];if(n===1)return bH[0];const c=k===0?bH[1]:k===1?bH[0]:k===w-2?bH[2]:bH[1];return h>.72?mix(c,0xb9b45c,.35):h<.24?mix(c,pH[2],.45):c;});
const BP=[0xe8dfca,0xc7b797,0x8fc9c0,0xd9c49a,0xf0e6d0,0xb7a383,0x7dbdb6,0xeab59a];
const tBeach=tile(0xe8dfca,(u,v)=>{if(v>47)v-=36;const r=v/6|0,y=v%6;if(v<1)return dH[3];const o=(hs(r,2,7)*40|0),x=(u+o)&63,cut=30+(hs(r,5,7)*10|0),j=x<cut?0:1,e=j?x-cut:x,l=j?64-cut:cut,h=hs(r*2+j,3,11),c=BP[(r*3+j*5+(h*3|0))&7];if(y===5)return dH[3];if(e===0)return dH[3];
  if((e===2||e===l-2)&&(y===1||y===3))return dH[2];const kn=hs(r,j,17),kx=6+(kn*(l-12)|0);if(kn>.55&&Math.abs(e-kx)<3&&y>0&&y<4)return Math.abs(e-kx)<2&&y===2?dH[3]:dH[2];const g=hs((x+(hs(r,y,1)*9|0))>>2,y+r*6,5);if(hs(x>>2,(y>>1)+r*3,23)>.86)return g>.5?dH[1]:dH[0];return y===0?mix(c,0xffffff,.35):g>.8?mix(c,dH[2],.4):y===4?mix(c,dH[2],.28):g<.14?mix(c,0xffffff,.25):c;});
const own=(n,t)=>{skin(n,()=>t,{own:1});item(n,8,{ids:[model((x,y,z)=>z<13?0:t,{mat:'wood'})],skin:SKN.get(n),mat:'wood',from:'beach'});};
own('Woven palm wall',tWoven);own('Bamboo poles wall',tPoles);own('Beach hut boards',tBeach);

/* ---------- floors and rugs ---------- */
const fH=[0xe6cfa2,0xd6ba8a,0xbd9d6c,0x8f7048],sand=(u,v)=>{let m=0;for(const[a,b,r]of[[12,50,9],[44,14,11],[58,44,7],[27,28,6]]){const x=Math.min(Math.abs(u-a),64-Math.abs(u-a)),y=Math.min(Math.abs(v-b),64-Math.abs(v-b));m=Math.max(m,1-Math.hypot(x,y*1.5)/r);}return m;};
const tSandy=tile(0xd6ba8a,(u,v)=>{const b=u>>3,x=u&7,cut=[hs(b,4,1)*28|0,34+(hs(b,4,2)*24|0)],q=cut.map(c=>(v-c+64)&63),k=q[0]<q[1]?0:1,d=q[k],n=b*2+k,s=sand(u,v),h=hs(u,v,5);if(s>0&&h<s*1.5)return h<.1?0xfbeec6:hs(u>>1,v,2)>.5?0xf4e0ae:0xeed69e;
  if(!x)return hs(b,v>>2,9)>.7?0xeed69e:fH[3];if(!d)return fH[3];const c=hs(n,1,5);let r=c>.68?fH[0]:c<.3?mix(fH[1],fH[2],.55):fH[1];if((d===2||d===62)&&(x===2||x===6))return fH[3];const g=hs(x+n*8,(v+(hs(x,n,3)*13|0))>>3,6);if(x===1)return mix(r,0xffffff,.22);return g>.78?mix(r,fH[3],.26):g<.12?mix(r,0xffffff,.2):x===7?mix(r,fH[3],.16):r;});
const tMat=tile(0xdcc48a,(u,v)=>{const a=u>>5,b=v>>5,x=u&31,y=v&31,k=(a+b)&1,p=k?x:y,q=k?y:x;if(p===0||p===31)return 0x7f5a36;if(p<3||p>28)return p===1||p===30?0x2f8a86:((q>>1)&3)===0?0xf4e6c0:0x3f9f98;if(q===0||q===31)return 0xa98a52;const s=((p>>1)+(q>>1))&1;return s?((q&1)?0xe6d09a:0xdcc48a):((q&1)?0xcbb076:0xd4ba80);});
floorB('Sandy planks',()=>tSandy,'wood',D[2]);floorB('Palm mat floor',()=>tMat,'leaf',P_[2]);
const mkRug=(n,E,mid)=>{rug(n,E,mid);const s=SKN.get(n);item(n,9,{ids:[model((x,y,z)=>y<2?SK[s].f(x,z,0):0,{mat:'leaf'})],skin:s,rug:1,mat:'leaf',from:'beach'});};
/* rings of plaited palm, dyed. The last cubes are its fringe */
const RG=[CM[1],TL[0],TL[0],CM[0],CR[0],CR[0],CM[0],P_[1],TL[2],TL[2],CM[0]];
mkRug('Woven rug',RG.map((c,i)=>(x,z)=>i===0?((x+z)&1?c:R[1]):((x+z)&3)===0?(c===TL[0]?TL[1]:c===CR[0]?CR[1]:c===CM[0]?CM[1]:c):c),(x,z,e)=>e%6===0?CR[0]:((x>>1)+(z>>1))&1?P_[0]:P_[1]);
{const r=SK[SKN.get('Woven rug')],f0=r.f;r.f=(x,z,m)=>{const c=f0(x,z,m);return typeof c==='function'?c(x,z):c;};}
mkRug('Palm mat',[P_[3],P_[1]],(x,z)=>{const k=((x>>2)+(z>>2))&1;return(k?x&3:z&3)===3?P_[2]:k?P_[0]:P_[1];});

/* ---------- the chisel's helpers ---------- */
const solid=(w,h,d,fill)=>{let V=null;return(x,y,z)=>{if(!V){const K=chisel(w,h,d);fill(K);V=K.V;}const v=V[x+w*(z+d*y)];return v>255?[v&255,v>>8]:v;};};
const big=(n,cat,w,h,d,fill,opt,ex,o)=>multi(n,cat,slab3(w,h,d,solid(w*16,h*16,d*16,fill),ex),opt,{from:'beach',...o});
/* driftwood: long pale streaks. gv up and down, gx across, gz front to back */
const gr=(n,C)=>n>.8?C[0]:n<.2?C[2]:C[1],gv=(C=D,s=0)=>(x,y,z)=>gr(hs(x*3+z,(y+(hs(x,s,z)*7|0))>>3,s+1),C),gx=(C=D,s=0)=>(x,y,z)=>gr(hs((x+(hs(y,s,z)*9|0))>>3,y*3+z,s+2),C),gz=(C=D,s=0)=>(x,y,z)=>gr(hs((z+(hs(y,s,x)*9|0))>>3,y*3+x,s+3),C);
/* a bamboo pole: a ring every so often, light on one side */
const bv=(cx,s=0,C=B)=>(x,y)=>{const n=(y+s)%10;return n===0?C[3]:n===1?C[0]:x<cx-.3?C[0]:x>cx+.6?C[2]:C[1];},bx=(cy,s=0,C=B)=>(x,y)=>{const n=(x+s)%11;return n===0?C[3]:n===1?C[0]:y>cy+.3?C[0]:y<cy-.4?C[2]:C[1];},bz=(cy,s=0,C=B)=>(x,y,z)=>{const n=(z+s)%11;return n===0?C[3]:n===1?C[0]:y>cy+.3?C[0]:y<cy-.4?C[2]:C[1];};
const rope=(x,y,z)=>((x+y+z)&1)?R[0]:R[1],lash=(x,y,z)=>((x+z+y*2)&3)===0?R[2]:(y&1)?R[0]:R[1];
/* plaited palm on something round (by its angle) or flat */
const wov=(cx,cz)=>(x,y,z)=>{const a=Math.atan2(z-cz,x-cx)/Math.PI*10|0,k=(a+(y>>1))&1;return k?(y&1?P_[0]:P_[1]):(y&1?P_[1]:P_[2]);},wox=(x,y,z)=>{const a=x+z,k=((a>>1)+(y>>1))&1;return k?(y&1?P_[0]:P_[1]):(a&1?P_[1]:P_[2]);};
const flat=(K,rows,x0,y0,z,C)=>rows.forEach((r,j)=>[...r].forEach((k,i)=>{if(C[k])K.put(x0+i,y0+rows.length-1-j,z,C[k]);}));
const star=(K,cx,cy,cz,r,C,up)=>{for(let k=0;k<5;k++){const a=k/5*6.283+1.57;K.l(cx,cy,cz,cx+Math.cos(a)*r,up?cy+Math.sin(a)*r:cy,up?cz:cz-Math.sin(a)*r,.8,C[0]);}K.put(cx,cy,cz+(up?1:0),C[1]);if(!up)K.put(cx,cy+1,cz,C[1]);};
const conch=(K,x,y,z,s=1)=>{K.e(x,y+2*s,z,3.4*s,2.2*s,2*s,(X,Y,Z)=>((X+Y)%3===0)?SH[1]:Y>y+2?SH[2]:SH[0]);K.e(x-3*s,y+2.4*s,z,1.7*s,1.4*s,1.3*s,(X)=>X&1?SH[1]:SH[2]);K.put(x-4.6*s,y+2.6*s,z,SH[1]);K.b(x+1|0,x+2|0,y+1|0,y+1|0,z+1.6*s|0,z+1.6*s|0,CR[0]);};
const ball=(K,x,y,z,r,C)=>K.e(x,y,z,r,r,r,(X,Y,Z)=>X<x-r*.2&&Y>y+r*.25?C[1]:X-x>r*.45||Y-y<-r*.5?C[2]:C[0]);

/* ---------- to sit, lie and eat at ---------- */
{const id=one('Driftwood table',10,'beach',(x,y,z)=>0,{mat:'wood',top:9}),k=KN++,g=m=>{const L=m&1,Q=m&2,K=m&16,F=m&32;return solid(16,16,16,S=>{const x0=L?0:1,x1=Q?15:14,z0=K?0:1,z1=F?15:14,lg=(x,z)=>{S.c(x,z,0,6,y=>1.9-(y>4?.3:0),gv(D,x));S.c(x,z,5,5,2.2,lash);};
    if(!L&&!K)lg(3.5,3.5);if(!Q&&!K)lg(11.5,3.5);if(!L&&!F)lg(3.5,11.5);if(!Q&&!F)lg(11.5,11.5);
    /* four thick boards, the ends sawn by hand */
    for(let z=z0;z<=z1;z++){const b=z>>2,e=hs(b,2,7)*2|0,q=(z&3)===3&&z<15;for(let x=x0;x<=x1;x++){if(!L&&x<x0+e*(b&1)||!Q&&x>x1-e*(1-(b&1)))continue;S.put(x,7,z,q?D[3]:D[2]);if(!q)S.put(x,8,z,(X,Y,Z)=>{const n=hs((X+b*5)>>2,Z,b+30);return x===x0&&!L||x===x1&&!Q?D[2]:n>.72?D[0]:n<.18?D[2]:hs(b,1,1)>.5?D[0]:D[1];});else S.put(x,8,z,x%7===3?D[2]:0);}}});};
  M[id].gen=g(0);smart(id,k,(x,y,z)=>maskOf(x,y,z,k)&51,g);}
one('Palm stool',10,'beach',solid(16,16,16,K=>{K.c(7.5,7.5,0,6,y=>4.6+(y===0?.5:0)+(y%3===0?.45:0),(x,y,z)=>y%3===0?P_[3]:gv([P_[1],P_[2],P_[3]],2)(x,y,z));K.c(7.5,7.5,7,9,y=>y===9?4.4:5.4,(x,y,z)=>{const d=Math.hypot(x-7.5,z-7.5);return y<8?TL[2]:d<1.4?CM[0]:(d|0)%2?((x+z)&1?TL[1]:TL[0]):TL[0];});}),{mat:'wood'});
big('Rattan chair',10,1,2,1,K=>{const w=wov(7.5,8.5);
  K.c(7.5,8.5,0,6,y=>y===0||y===6?6.4:5.6-Math.sin(y/6*3.14)*1.3,(x,y,z)=>y===6||y===0?B[(x+z)&1?0:1]:w(x,y,z));K.c(7.5,8.8,7,8,y=>y===8?4.8:5.6,(x,y,z)=>y===8&&((x*3+z*5)%11===0)?CM[0]:y===8?CR[0]:CR[2]);
  /* the big round back, plaited with holes in it, a pale rim */
  for(let y=5;y<31;y++)for(let x=0;x<16;x++){const e=((x-7.5)/7.7)**2+((y-17.5)/12.6)**2;if(e>1)continue;const rim=e>.8,z=e>.55?2:1;if(rim)K.b(x,x,y,y,1,3,(X,Y,Z)=>Z===3?B[0]:B[(X+Y)%5===0?2:1]);else if(((x+y)&3)===0&&((x-y)&3)===0)K.b(x,x,y,y,z,z,0);else K.b(x,x,y,y,z,z,((x+y)&3)===0?P_[0]:((x-y)&3)===0?P_[1]:e<.2&&y>12?P_[0]:P_[2]);}
  for(const s of[0,1]){const x=s?13.6:1.4;K.l(x,11,3,x,11,11,1,bz(11,s*4));K.l(x,11,11,s?12.6:2.4,6,12,1,B[1]);}},{mat:'leaf'});
rows4('Bamboo sofa',10,'hutsofa',q=>solid(16,16,16,K=>{const l=q&1,r=q&2,cl=q&4,cr=q&8,zf=cl||cr?15:14,x0=l||cl?0:1,x1=r||cr?15:14,bk=(x,z)=>z<=4||cl&&x<=4||cr&&x>=11;
  for(let z=1;z<=zf;z++)for(let x=x0;x<=x1;x++){const b=bk(x,z),f=z===zf&&!cl&&!cr,al=!l&&!cl&&x<=2,ar=!r&&!cr&&x>=13;
    if(b){const e=cl&&z>4?x:cr&&z>4?15-x:z;/* the cushion leans on a row of poles */if(e===1||e===0)for(let y=1;y<14;y++){const u=e===z?x:z;K.put(x,y,z,y===13?B[0]:y===12?B[2]:(u&3)===3?B[3]:bv((u&~3)+1,(u>>2)*3)(u,y));}else for(let y=e<3?4:5;y<12;y++)K.put(x,y,z,y===11?TL[1]:y<7?TL[2]:((x+z)>>1)%4===1&&y%4===1?CM[0]:TL[0]);continue;}
    if(al||ar){for(let y=0;y<10;y++){if(y<9&&!(z===zf||z===5||z===zf-1)&&y!==4)continue;K.put(x,y,z,y===9?(x===(al?2:13)?B[2]:B[0]):y===8?B[2]:bv(al?1:14,z)(x,y));}continue;}
    K.put(x,3,z,(x+z)%9===0?B[3]:f?B[1]:B[2]);K.put(x,4,z,f?B[0]:B[2]);if(f&&(x&3)===3)K.b(x,x,0,2,z,z,B[2]);
    for(let y=5;y<8;y++)if(z<zf||cl||cr)K.put(x,y,z,y===7?((z-5)%4===3&&!cl&&!cr?CM[0]:(cl?x-5:cr?10-x:0)%4===3?CM[0]:x===15&&r?TL[2]:TL[0]):y===5?TL[2]:TL[0]);}
  if(!cl&&!cr&&!(q&3))flat(K,['.CCC.','CLCLC','CCLCC','CLCLC','.CCC.'],5,7,5,{C:CR[0],L:CM[0]});}),{mat:'wood'});
/* the hammock, striped, between two posts. Its name ends in bed, so you can sleep in it; the button first puts you in it (further down) */
big('Beach hammock bed',12,3,2,1,K=>{for(const s of[0,1]){const x=s?45:2,i=s?-1:1;for(const z of[3,12])K.l(x-i*1,0,z<8?1:14,x,27,z<8?6:9,1.25,gv(D,z+s*5));K.l(x,8,3,x,8,12,1,gz(D,s));K.c(x,7.5,20,23,2.6,lash);K.l(x-i,28,7.5,x-i,29,7.5,1,D[0]);
    for(const z of[1,4,7,8,11,14])K.l(x+i*1,22,7.5,x+i*8,18,z,.5,R[(z&1)]);K.l(x+i*8,18,0,x+i*8,18,15,1,bz(18,3));}
  const C=[CM[0],TL[0],TL[0],CM[0],CR[0],CR[0],CM[0],TL[1],TL[1],CM[0],CR[0],CR[0],CM[0],TL[0],TL[0],CM[0]];
  for(let x=10;x<38;x++)for(let z=0;z<16;z++){const k=(x-23.5)/14,c=(z-7.5)/7.5,y=Math.round(9+8.6*k*k+c*c*(4.4-3*k*k));K.put(x,y,z,((x+z)&7)===0?CM[1]:C[z]);K.put(x,y-1,z,z===0||z===15?C[z]:TL[2]);if((z===0||z===15)&&(x&1))for(let j=2;j<5+(x&2?1:0);j++)K.put(x,y-j,z,j>4?CR[0]:CM[0]);}
  K.e(13,16,7.5,3,2,4.6,(x,y,z)=>y>16&&(z&3)===0?CM[0]:y>16?YL[0]:YL[1]);},{mat:'leaf'},(a,b)=>({ham:1}),{step:3,also:10});
/* the bed upstairs: four bamboo poles, a net, a palm leaf blanket */
big('Canopy bed',12,2,3,3,K=>{const pz=[2,45],px=[2,29];for(const x of px)for(const z of pz){K.c(x,z,0,44,1.6,bv(x,x+z));K.c(x,z,42,43,2.4,lash);}
  for(const z of pz)K.l(0,43,z,31,43,z,1.1,bx(43,z));for(const x of px)K.l(x,44,0,x,44,47,1.1,bz(44,x));
  for(const x of px)K.l(x,5,2,x,5,45,1.4,bz(5,x));for(const z of pz)K.l(2,5,z,29,5,z,1.4,bx(5,z));
  /* the head: a plaited panel between the poles */
  for(let y=6;y<18;y++)for(let x=4;x<28;x++)K.b(x,x,y,y,1,2,y===17||y===6?B[y===17?0:2]:wox(x,y,0));
  K.b(3,28,5,7,3,44,(x,y,z)=>y<7?CM[1]:CM[0]);for(let z=13;z<45;z++)for(let x=2;x<30;x++){const e=x<3||x>28||z>43,t=e?8:9;for(let y=z>43||e?5:7;y<=t;y++)K.put(x,y,z,y===t?TL[0]:TL[2]);}
  /* palm leaves on it */
  for(const[cx,cz,a]of[[9,20,.6],[22,27,-2.2],[10,34,-.5],[23,39,2.4],[22,17,1.2]])for(let k=-3;k<4;k++){const b=a+k*.42;for(let t=1;t<7-Math.abs(k)*.6;t+=.5){const X=Math.round(cx+Math.cos(b)*t),Z=Math.round(cz+Math.sin(b)*t);if(X>3&&X<28&&Z>15&&Z<43)K.put(X,9,Z,k?CM[0]:TL[1]);}}
  K.b(2,29,10,10,13,15,(x,y,z)=>z===14?CR[0]:CM[0]);K.b(2,29,9,9,13,15,CM[1]);
  for(const cx of[9,22])K.e(cx,10,8,5.6,2.4,3.6,(x,y,z)=>y>10&&(x+z)%5===0?CR[1]:y>9?CM[0]:CM[1]);K.e(15.5,11.4,10,3,2.2,1.8,(x,y,z)=>(x&1)?CR[0]:CR[2]);
  /* the net: gathered at each pole, a swag along the top, thin enough to look through */
  for(const[x,z,sx,sz]of[[2,2,1,1],[29,2,-1,1],[2,45,1,-1],[29,45,-1,-1]])for(let y=10;y<43;y++){const w=y>24?1+(y-24)*(y-24)*.02:y>21?.8:1+(21-y)*.17;for(let t=0;t<w+1.4;t+=.5){K.put(x+sx*(1.6+t*.5),y,z+sz*(t>1?1.8:.6),((y+(t*2|0))&1)&&t>1?0:(t*2|0)%3===1?CM[1]:CM[0]);K.put(x+sx*.6,y,z+sz*(1.6+t),((y+(t*2|0))&1)&&t>1?0:(t*2|0)%3===1?CM[1]:CM[0]);}if(y===22||y===23)K.c(x+sx,z+sz,y,y,2.4,CR[0]);}
  for(let x=4;x<28;x++){const d=Math.round(41-4*Math.sin((x-3)/25*Math.PI));for(let y=d;y<43;y++)if(y===d||((x+y)&1))K.put(x,y,2,CM[y===d?1:0]);}
  for(const x of px)for(let z=4;z<44;z++){const d=Math.round(42-4*Math.abs(Math.sin((z-3)/20.5*Math.PI)));for(let y=d;y<44;y++)if(y===d||((z+y)&1))K.put(x,y,z,CM[y===d?1:0]);}},{mat:'wood'},null,{step:2});

/* ---------- to cook with and to keep things in ---------- */
/* the fire: a round stone hearth under the chimney, a pot on three poles over it */
big('Cooking fire',11,2,3,2,K=>{const c=15.5;K.c(c,c,0,8,y=>14.6-(y===0?0:.3)-(y===8?.6:0),(x,y,z)=>{const d=Math.hypot(x-c,z-c);if(d<11&&y>5)return 0;const a=(Math.atan2(z-c,x-c)/Math.PI*9+18),r=y/3|0,o=(r&1)*.5,s=(a+o)%1,n=(a+o)|0,h=hs(n,r,4);if(y%3===2&&y<8||s<.13)return ST_[3];return y===8?(h>.5?ST_[1]:ST_[0]):y%3===1&&h>.4?ST_[1]:h>.66?ST_[0]:h<.3?ST_[2]:ST_[0];});
  K.c(c,c,5,6,11,(x,y,z)=>{const h=hs(x>>1,3,z>>1);return Math.hypot(x-c,z-c)<7?(h>.6?ASH:h<.12?FIRE3:hu(0x6a625f)):h>.6?hu(0xf0dca6):hu(0xdcc188);});
  for(let k=0;k<5;k++){const a=k*1.257+.3;K.l(c+Math.cos(a)*8,7,c+Math.sin(a)*8,c+Math.cos(a)*1.5,10,c+Math.sin(a)*1.5,1.2,(x,y,z)=>Math.hypot(x-c,z-c)<3.6?(hs(x,y,z)>.5?FIRE3:DK):gx([LGL,LG,LGD],k)(x,y,z));}
  for(const[dx,dz,h,w]of[[0,0,9,2.8],[-3,2,6,2],[3,-1.4,6.5,2],[1,3,5,1.7]])for(let y=8;y<8+h;y++){const t=(y-8)/h,r=w*(1-t)*(t<.3?.8+t:1.1)+.25;K.e(c+dx+Math.sin(y*.9+dx)*.6,y,c+dz,r,.6,r,()=>t>.72?FIRE3:t>.3?FIRE2:FIRE1);}
  for(let k=0;k<3;k++){const a=k*2.094+.52;K.l(c+Math.cos(a)*12.4,8,c+Math.sin(a)*12.4,c-Math.cos(a)*1.2,42,c-Math.sin(a)*1.2,1.2,gv(D,k));}K.c(c,c,36,39,2.8,lash);
  /* the pot, black with soot, and what is for supper */
  K.l(c,28,c,c,36,c,.5,(x,y)=>y&1?IR[1]:IR[2]);K.c(c,c,17,26,y=>y<20?4+(y-17)*.9:y>24?6.2:6.6,(x,y,z)=>{const d=Math.hypot(x-c,z-c);if(y>24&&d<4.9)return 0;return y===26?IR[1]:y<19?IR[2]:x<c-3?IR[1]:x>c+3.4?IR[2]:IR[0];});
  K.c(c,c,24,24,5,(x,y,z)=>{const h=hs(x>>1,8,z>>1);return h>.82?LF[1]:h>.62?CR[0]:h<.12?CM[0]:YL[0];});for(const s of[-1,1]){K.l(c+s*6,26,c,c,31,c,.5,IR[1]);}K.l(c+2,25,c+1,c+6,31,c+3,.6,D[0]);},{mat:'stone'},(a,b,e)=>a===0&&b===0&&e===0?{light:[14,17,24,96],fire:[16,16,16,1.2]}:null,{step:2});
big('Woven chest',12,2,1,1,K=>{for(let y=0;y<13;y++)for(let z=1;z<15;z++)for(let x=1;x<31;x++){const e=(x<3||x>28)&&(z<3||z>12),lid=y>8,r=x===1||x===30||z===1||z===14;if(y>=11&&(z<2||z>13||x<2||x>29))continue;if(y===12&&(z<4||z>11||x<4||x>27))continue;
    K.put(x,y,z,e&&y<9?bv(x<9?1.5:29.5,3)(x,y):y===0||y===7?B[2]:y===8?P_[3]:lid&&r&&y===9?B[0]:y===12||y===11?(((x>>1)+(z>>1))&1?P_[0]:P_[1]):wox(x,y,z));}
  for(const x of[8,23])K.b(x-1,x+1,9,10,15,15,(X,Y)=>X===x?R[2]:R[0]);K.l(13,10,15,18,10,15,.5,R[0]);K.b(15,16,7,10,15,15,(x,y)=>y===10?R[2]:YL[0]);},{mat:'leaf'},null,{step:2,also:10});
rows4('Driftwood shelf',13,'hutshelf',q=>solid(16,16,16,K=>{const l=q&1,r=q&2,v=q>>6;K.b(l?0:1,r?15:14,5,6,0,7,(x,y,z)=>z===7?(y===6?D[0]:D[2]):gx(D,4)(x,y,z));if(!l&&!r||(!l))K.l(3,1,1,3,5,5,.9,D[2]);if(!l&&!r||(!r))K.l(12,1,1,12,5,5,.9,D[2]);
  if(v===0){conch(K,5,7,4,.95);ball(K,12,9,3.6,2.5,[TL[0],TL[1],TL[2]]);K.l(12,6.6,5.6,12,11.4,4.4,.5,R[0]);}
  else if(v===1){K.c(4,3.6,7,12,y=>y>10?1.2:2.2,(x,y)=>y===12?R[1]:y===9?CM[0]:x<4?CL[1]:CL[0]);star(K,11,10,2,3.6,CR,1);K.b(8,14,7,7,4,5,D[1]);}
  else{K.e(4.4,9,4,2.7,2.6,2.6,(x,y,z)=>hs(x,y,z)>.6?P_[3]:hu(0x6b4a30));K.b(9,10,7,13,2,5,CR[0]);K.b(11,11,7,12,2,5,TL[2]);K.b(12,13,7,14,2,5,CM[1]);K.b(9,13,9,9,5,5,YL[0]);}}),{mat:'wood',mount:1,stack:1},{also:10,from:'beach'});
four('Clay jars',10,'beach',solid(16,16,16,K=>{const jar=(cx,cz,h,r,C)=>{K.c(cx,cz,0,h,y=>{const t=y/h;return t>.93?r*.72:t>.82?r*.52:r*(.62+.5*Math.sin(Math.min(1,t*1.18)*2.6));},(x,y,z)=>{const d=Math.hypot(x-cx,z-cz);if(y===h&&d<r*.45)return DK;const b=Math.round(h*.5);return y===b?CM[0]:y===b+2?((x+z)&1?CM[0]:C[2]):y===b-2?C[2]:x<cx-r*.35?C[1]:x>cx+r*.5?C[2]:C[0];});};jar(5.6,6,14,5,CL);jar(12,11,7,3.6,TL);K.l(12,8,11,14.5,13,12.4,.6,LF[2]);K.leaf(13,11,11.6,.6,3,3,2,1.2,LF);K.leaf(13,10,11.6,2.4,3,3,2,1.2,LF);}),{mat:'stone'});
four('Shell basin',12,'beach',solid(16,16,16,K=>{K.c(7.5,7,0,7,y=>3.4+(y===0?.7:0)+(y>5?.8:0),gv(D,6));K.c(7.5,7,4,4,4.2,lash);for(let z=0;z<15;z++)for(let x=0;x<16;x++){const dx=(x-7.5)/7.6,dz=(z-7)/6.8,e=dx*dx+dz*dz,a=Math.atan2(dz,dx),w=Math.sin(a*9)*.05;if(e>1+w)continue;const t=Math.sqrt(e),y=Math.round(8+t*t*4.6);for(let j=8;j<=y;j++)K.put(x,j,z,j===y&&t>.8?SH[2]:Math.sin(a*9)>.2?SH[2]:SH[0]);if(t<.8)for(let j=y+1;j<12;j++)K.put(x,j,z,j===11?((x*2+z*3)%9===0?WA[1]:WA[0]):0);}
  K.b(7,8,9,15,0,1,bv(7.5));K.b(7,8,15,15,2,4,B[0]);K.put(7,14,4,B[2]);}),{mat:'stone'});

/* ---------- light ---------- */
const lamp=(K,x,y,z,r,h)=>{K.c(x,z,y,y+h,r,(X,Y,Z)=>{const a=(Math.atan2(Z-z,X-x)/Math.PI*3+9)%1;return Y===y||Y===y+h?B[2]:a<.2?B[3]:Y===y+(h>>1)&&a<.4?B[1]:LAMP;});K.c(x,z,y+h+1,y+h+3,Y=>r+1.2-(Y-y-h-1)*1.5,(X,Y,Z)=>((X+Z)&1)?P_[0]:P_[2]);};
big('Beach lantern',10,1,2,1,K=>{K.c(6,7.5,0,1,y=>4.6-y,(x,y,z)=>hs(x>>1,y,z>>1)>.5?ST_[0]:ST_[2]);K.l(5,1,7.5,4,24,7.5,1.3,gv(D,3));K.l(4,24,7.5,7,29,7.5,1.1,D[1]);K.l(7,29,7.5,11,29,7.5,1,D[0]);K.c(4,7.5,20,21,2,lash);K.l(11,27,7.5,11,29,7.5,.5,R[0]);lamp(K,11,17,7.5,2.7,6);},{mat:'wood'},(a,b)=>b?{light:[11,5,9,100]}:null);
small('Shell lamp',solid(16,16,16,K=>{K.c(7.5,7.5,0,1,3.6,(x,y)=>y?D[0]:D[2]);for(let y=2;y<11;y++)for(let x=0;x<16;x++){const dx=x-7.5,dy=y-1.5,a=Math.atan2(dy,dx),d=Math.hypot(dx*.95,dy);if(d>8.6+Math.abs(Math.sin(a*7))*.8||d<.6)continue;const rib=Math.sin(a*14)>.35;K.b(x,x,y,y,8,8,rib||d>7.6?SH[0]:LAMP);if(d<6.6)K.b(x,x,y,y,7,7,LAMP);}}),{light:[8,6,10,62]});
/* little paper lanterns on a string: put a few beside each other and they are one long string */
rows4('Lantern string',13,'hutlan',q=>solid(16,16,16,K=>{const v=(q>>6),C=[CR,TL,YL.concat(CR[1])][v]||CR;for(let x=0;x<16;x++)K.put(x,Math.round(12+Math.pow((x-7.5)/7.5,2)*2.4),2,((x&1)?R[0]:R[1]));if(!(q&1))K.b(0,1,13,15,0,2,D[2]);if(!(q&2))K.b(14,15,13,15,0,2,D[2]);
  K.b(7,8,10,12,2,2,R[1]);K.e(7.5,6,3.4,3.8,3.9,2.9,(x,y,z)=>y===10||y===2?C[2]||C[0]:(y&1)?LAMP:y===6?C[1]:C[0]);K.b(7,8,0,1,3,3,C[0]);}),{mat:'leaf',mount:1,stack:1,light:[8,6,8,44]},{from:'beach'});

/* ---------- on the wall ---------- */
big('Fishing net',13,3,2,1,K=>{const N=hs_(0x3f8f8c,0x69b3a6,0x2c6a70),top=x=>29.5-4.4*Math.sin(((x%21)/21)*Math.PI),bot=x=>3+7*Math.abs(Math.sin(x*.11+.4))+(x<8||x>39?5:0);
  for(let x=2;x<46;x++){const t=Math.round(top(x-2)),b=Math.round(bot(x));for(let y=b;y<=t;y++){if(y>=t-1)K.b(x,x,y,y,0,1,rope(x,y,0));else if(((x+y)&3)===0||((x-y)&3)===0)K.put(x,y,hs(x>>3,y>>3,2)>.5?1:0,y<b+2?N[2]:((x+y)&7)===0?N[1]:N[0]);}}
  for(const x of[2,23,44]){K.b(x,x+1,28,30,0,3,(X,Y,Z)=>Z===3?D[0]:D[2]);}for(const x of[7,13,18,28,34,39])K.e(x,Math.round(top(x-2)),1.6,2,1.4,1.4,(X,Y,Z)=>x%3?CR[Y>top(x-2)?1:0]:CM[0]);
  ball(K,11,12,3,3.2,TL);ball(K,33,10,3.2,3.6,hs_(0x6fc06a,0xc6eaa0,0x3c8448));ball(K,24,16,2.8,2.7,hs_(0xe9b04a,0xfbe3a0,0xb67a2a));for(const[x,y]of[[11,12],[33,10],[24,16]]){K.l(x,y+4,3,x,y+8,1,.5,R[0]);}star(K,40,19,2,3.4,CR,1);star(K,17,20,2,2.4,YL,1);conch(K,24,5,2,.7);},{mat:'leaf',mount:1},null,{step:3});
{const F=(K,x,L,C)=>{K.b(x,x+1,L+13,L+14,1,3,D[0]);for(let j=0;j<4;j++)K.b(Math.round(x+.5-(3-j)*.8),Math.round(x+.5+(3-j)*.8),L+13-j,L+13-j,2,2,C[2]);K.e(x+.5,L+5.4,2.2,2.9,5,1.5,(X,Y,Z)=>Z>2&&Y===Math.round(L+2)&&X===x+1?DK:Y<L+1.6?C[0]:X<x?C[1]:(X+Y)%4===0?C[1]:Y%3===0?C[2]:C[0]);K.put(x+4,L+6,2,C[2]);K.put(x-3,L+6,2,C[2]);};
 big('Fish drying line',13,3,1,1,K=>{for(let x=1;x<47;x++)K.put(x,Math.round(15-1.6*Math.sin(x/47*Math.PI)),2,rope(x,0,0));for(const x of[0,46])K.b(x,x+1,13,15,0,3,D[2]);F(K,6,0,hs_(0x8fb0cc,0xd6e6ee,0x55789c));F(K,17,0,[CR[0],CR[1],CR[2]]);F(K,28,0,hs_(0xf0c050,0xfbe6a0,0xc08a2c));F(K,39,0,[TL[0],TL[1],TL[2]]);},{mat:'wood',mount:1},null,{step:3,also:11});}
big('Surfboard',13,1,3,1,K=>{for(let y=1;y<47;y++){const t=(y-1)/45,w=6.4*Math.pow(Math.sin(Math.PI*Math.pow(t,.86)),.52)*(t>.9?.92:1);for(let x=0;x<16;x++){const d=Math.abs(x-7.5);if(d>w)continue;const e=w-d<1.1,v=y-28-d*.9;K.b(x,x,y,y,1,e?1:2,(X,Y,Z)=>e?TL[2]:v>0&&v<3.4?CR[0]:v>=3.4&&v<5?CM[0]:v>=5&&v<9?TL[0]:v>=9&&v<10.4?YL[0]:v>-14&&v<-11?TL[0]:v>-10.4&&v<-8.6?CR[0]:d<1?D[1]:CM[hs(X>>1,Y>>2,3)>.85?1:0]);}}
  flat(K,['.R.R.','RRYRR','.RYR.','RRYRR','.R.R.'],5,20,3,{R:CR[0],Y:YL[0]});K.b(2,13,9,9,2,3,rope);K.b(1,2,8,10,0,3,D[2]);K.b(13,14,8,10,0,3,D[2]);},{mat:'wood',mount:1});
big('Crossed oars',13,2,2,1,K=>{for(const s of[0,1]){const X=x=>s?31-x:x,C=s?CR:TL;for(let t=0;t<=1;t+=.012){const x=3+25*t,y=2+27*t,b=t>.68;if(!b){for(const[a,e]of[[0,0],[1,0],[0,1]])K.put(X(Math.round(x))+(s?-a:a),Math.round(y)+e,s?2:1,t<.06?C[0]:hs(t*24|0,s,1)>.7?D[1]:D[0]);continue;}const w=t<.75?1.2+(t-.68)*28:t>.95?2.2:3.1;for(let k=-w;k<=w;k+=.4)K.put(X(Math.round(x-k*.72)),Math.round(y+k*.7),s?2:1,Math.abs(k)>w-.7?D[2]:t>.82&&t<.88?CM[0]:C[t>.88?0:1]);}}
  K.b(14,17,13,16,1,3,(x,y,z)=>z===3||z===1?lash(x,y,z):0);K.b(15,16,17,18,0,3,D[2]);},{mat:'wood',mount:1});
big('Tiki mask',13,1,2,1,K=>{const Q=hs_(0x9c6a3e,0xbc8650,0x74492a);for(let y=3;y<27;y++){const w=y<8?3.4+(y-3)*.55:y<21?6.4:6.4-(y-21)*.32;for(let x=0;x<16;x++){const d=Math.abs(x-7.5);if(d>w)continue;K.b(x,x,y,y,0,d>w-1?1:2,(X,Y)=>d>w-1?Q[2]:hs(X,Y>>2,4)>.75?Q[1]:Q[0]);}}
  for(const s of[-1,1]){const X=k=>Math.round(7.5+s*k);for(let k=1;k<6;k++)K.b(X(k),X(k),19+(k>3?0:k>1?1:0),20+(k>3?0:k>1?1:0),2,4,CR[k&1?0:2]);for(let y=14;y<18;y++)for(let k=1.5;k<5;k++)K.put(X(k),y,3,y===17||y===14||k<2||k>4?CM[0]:DK);K.put(X(3),16,3,CM[0]);for(let k=2;k<6;k++)K.put(X(k),12,3,TL[k&1]);for(let k=3;k<6;k++)K.put(X(k),23,3,YL[0]);}
  K.b(6,9,11,17,2,4,(x,y,z)=>x===6||x===9?(y>12?0:Q[1]):z===4?Q[1]:Q[0]);K.b(4,11,5,9,2,3,(x,y,z)=>y===5||y===9||x===4||x===11?CR[2]:z<3?DK:0);for(let x=5;x<11;x++){K.put(x,8,3,CM[0]);K.put(x,6,3,x&1?CM[0]:DK);}K.b(5,10,7,7,3,3,DK);K.b(5,10,4,4,2,3,Q[1]);
  for(let k=-4;k<5;k++){const a=1.57-k*.3,l=6.2-Math.abs(k)*.35;for(let t=0;t<l;t+=.4)K.b(Math.round(7.5+Math.cos(a)*t*1.25),Math.round(7.5+Math.cos(a)*t*1.25),Math.round(25+Math.sin(a)*t),Math.round(25+Math.sin(a)*t),1,2,t>l-1.4?LF[3]:k&1?LF[0]:LF[1]);}},{mat:'wood',mount:1});
/* a rolled up bamboo blind, over a window. Side by side they are one long one */
rows4('Bamboo blind',13,'hutblind',q=>solid(16,16,16,K=>{const l=q&1,r=q&2,x0=l?0:1,x1=r?15:14;K.b(x0,x1,13,14,0,2,(x,y,z)=>y===14?D[0]:D[2]);K.b(x0,x1,5,12,1,1,(x,y)=>y&1?(x%5===2?R[1]:B[0]):x%5===2?R[2]:B[1]);K.l(x0,4,2.4,x1,4,2.4,2.1,(x,y,z)=>{const d=Math.hypot(y-4,z-2.4);return x%5===2?R[1]:(x===x0&&!l||x===x1&&!r)?(d<1?B[3]:B[1]):y>4.6?B[0]:y<3?B[3]:(y+z)&1?B[1]:B[2];});for(const x of[4,11])K.b(x,x,2,13,x===4?5:5,5,(X,Y)=>Y<2||Y>5?0:R[0]);if(!r)K.b(x1-1,x1-1,0,4,4,4,(x,y)=>y<1?CR[0]:R[0]);}),{mat:'wood',mount:1},{from:'beach'});
big('Ukulele',13,1,2,1,K=>{const Q=hs_(0xb8703a,0xd9944e,0x7e4522);const body=(cy,r)=>{for(let y=Math.floor(cy-r);y<=cy+r;y++)for(let x=0;x<16;x++){const d=Math.hypot(x-7.5,(y-cy)*1.05);if(d<=r)K.b(x,x,y,y,1,3,(X,Y,Z)=>d>r-1&&Z<3?Q[2]:Z===3?(d>r-1?CM[1]:hs(X,Y>>2,4)>.7?Q[1]:Q[0]):Q[2]);}};body(7,5.6);body(14,4.3);
  K.c(7.5,3,0,0,0,0);for(let y=10;y<14;y++)for(let x=6;x<10;x++)if(!((y===10||y===13)&&(x===6||x===9)))K.put(x,y,3,DK);K.b(7,8,15,26,2,4,(x,y,z)=>z===4?(y%3===0?CM[1]:DK):Q[2]);K.b(6,9,26,30,2,3,(x,y)=>y===30?Q[1]:Q[2]);for(const y of[27,29]){K.put(5,y,2,CM[0]);K.put(10,y,2,CM[0]);}K.b(6,9,5,5,4,4,DK);K.b(7,8,6,25,4,4,(x,y)=>y>13?undefined:y%1===0?CM[0]:0);K.l(3,20,1,7,27,1,.5,CR[0]);K.l(12,20,1,8,27,1,.5,CR[0]);},{mat:'wood',mount:1});

/* ---------- green, and small things ---------- */
big('Potted palm',10,1,3,1,K=>{K.c(7.5,7.5,0,9,y=>4.2+Math.sin(Math.min(1,y/9)*2.2)*1.6,(x,y,z)=>{const d=Math.hypot(x-7.5,z-7.5);if(y===9)return d<4.4?SOIL[1]:P_[0];return y===4||y===5?((x+z+y)&1?TL[0]:CM[0]):wov(7.5,7.5)(x,y,z);});
  for(let y=9;y<31;y++){const t=(y-9)/22,cx=7.5+Math.sin(t*2.2)*1.3;K.c(cx,7.5,y,y,1.9-t*.6,(x)=>y%3===0?TRK2:x<cx?TRK:hu(0x9a6c40));}
  for(let k=0;k<9;k++){const a=k*.698+.2,hi=k%3,l=7.4,up=hi===0?9:hi===1?5.5:2.5,fall=hi===0?9:hi===1?11:12,cx=8.3,cz=7.5;for(let t=0;t<=1;t+=.03){const X=cx+Math.cos(a)*l*t,Z=cz+Math.sin(a)*l*t,Y=31+up*t-fall*t*t,w=2.3*Math.sin(Math.PI*Math.min(1,.1+t*.92));K.put(X,Y,Z,LF[3]);for(let j=-w;j<=w;j+=.5){if(Math.abs(j)<.5)continue;/* the leaf is cut into fingers */if(((t*16|0)&1)&&Math.abs(j)>1)continue;K.put(X-Math.sin(a)*j,Y-Math.abs(j)*.6,Z+Math.cos(a)*j,hi===2?LF[2]:j<0?LF[0]:LF[1]);}}}
  for(const[x,z]of[[7,9.4],[9.8,8.4]])K.e(x,29.4,z,1.5,1.5,1.5,(X,Y)=>Y>29?COCO:hu(0x54371f));},{mat:'leaf'});
small('Conch shell',solid(16,16,16,K=>conch(K,8.5,0,7.5,1.35)),{});
small('Pineapple bowl',solid(16,16,16,K=>{K.c(7.5,7.5,0,3,y=>3.4+y*.95,(x,y,z)=>y===3&&Math.hypot(x-7.5,z-7.5)<5.2?0:(y+((x+z)>>1))&1?D[1]:D[2]);K.e(5.4,5,8.6,2.6,2.6,2.6,(x,y)=>y>5?CR[1]:CR[0]);K.e(10.4,4.8,9,2.4,2.4,2.4,(x,y)=>x<10?LF[3]:LF[1]);K.e(7.6,6.6,5.2,2.3,4,2.3,(x,y,z)=>((x+y+z)&1)?YL[0]:hu(0xc98a2c));for(let k=0;k<5;k++)K.leaf(7.6,10,5.2,k*1.26,2.2,4,1.6,.8,LF);for(let k=0;k<7;k++)K.b(8+k*.7|0,8+k*.7|0,5+Math.round(Math.sin(k*.5)*2),6+Math.round(Math.sin(k*.5)*2),11,11,YL[k?0:1]);}),{});
small('Coconut drink',solid(16,16,16,K=>{K.e(7.5,3.4,7.5,3.6,3.7,3.6,(x,y,z)=>y>5?0:hs(x>>1,y,z>>1)>.6?hu(0x7a5434):hu(0x6b4a30));K.c(7.5,7.5,6,6,3.3,(x,y,z)=>Math.hypot(x-7.5,z-7.5)>2.4?CM[0]:WBL);K.l(8.5,6,7.5,10.5,12,7.5,.5,(x,y)=>y&1?CR[0]:CM[0]);K.l(5.6,7,8.4,4.6,10,8.4,.5,D[0]);K.c(4.6,8.4,10,11,y=>y>10?1:2.4,TL[0]);}),{});
/* a trunk from the floor to the thatch, rope round it top and bottom */
big('Hut post',10,1,3,1,K=>{K.c(7.5,7.5,0,47,y=>3.1+(y<2?.6:0)+(hs(1,y>>3,2)>.6?.4:0),gv(D,8));K.c(7.5,7.5,6,9,3.9,lash);K.c(7.5,7.5,36,40,3.9,lash);K.l(8,40,8,14,47,8,1.2,gv(D,1));K.l(7,40,8,1,47,8,1.2,gv(D,2));K.l(9.6,24,9,12.4,27,11,.9,D[2]);},{mat:'wood'},null,{also:3});

ITEMS.sort((a,b)=>a.cat-b.cat);indexItems();names();

/* ---------- what you can do with them ---------- */
const act=(a,b)=>{const u=USES.find(q=>q[0].test(b));USES.push([a,u[1],u[2]]);};
act(/^cooking fire$/i,'Campfire');act(/^shell basin$/i,'Basin');act(/^woven chest$/i,'Wardrobe');act(/^ukulele$/i,'Piano');

/* ---------- the stairs, the shape of the others but made of driftwood ---------- */
const stp=(x,y,z)=>{const h=((15-z)>>2)*4+3;if(y>h)return 0;if(y===h)return x===15||x===0?D[2]:(z&3)===3?D[0]:hs(x>>2,(z>>2)*3,z&3)>.7?D[2]:D[(z>>2)&1?0:1];if(y===h-1)return D[2];return(x&3)===3?B[3]:bv((x&~3)+1,(x>>2)*4)(x,y+(x>>2)*3);};
const bsd=(x,y,z)=>x===15?((z&3)===3?B[3]:bv((z&~3)+1,(z>>2)*4)(z,y)):D[2];
const HS=model(stp,{mat:'wood'}),HB=model((x,y,z)=>y===15&&x===15?D[1]:bsd(x,y,z),{mat:'wood'}),HC=model((x,y,z)=>y===15?D[(z>>2)&1?1:0]:y>12&&x===15?D[z%5===0?2:1]:bsd(x,y,z),{mat:'wood'});
const rail=m=>model((x,y,z)=>{const s=(m&1)&&x>12,f=(m&2)&&z>12;if(!s&&!f||y>14)return 0;const c=s&&f,u=s?z:x,v=s?x:z;if(c||u<1&&!(m===3&&x<13&&z<13)||u===15&&m!==3){if(c&&(x<13||z<13))return 0;return y>10&&y<13?lash(x,y,z):y===14?D[0]:gv(D,4)(x,y,z);}if(v!==14)return 0;const sag=Math.round(1.6*Math.sin((u+.5)/16*Math.PI));if(y===12-sag||y===6-sag)return rope(x,y,z);return y<2?D[y?1:2]:0;},{mat:'wood',pass:1});
const HR=[0,rail(1),rail(2),rail(3)];

/* ---------- the thatch over the walls ---------- only shown, never kept: it hangs a little way into the room, the way the edge of a roof does, and nobody can build on it or bump into it */
const col=(u,d)=>{const n=hs(u,3,d);return n>.82?th[3]:n>.4?th[0]:n>.16?th[1]:th[2];},FAR_=[[-1,0],[1,0],[0,-1],[0,1]];
const EM=new Map(),em=(k,g)=>{if(!EM.has(k))EM.set(k,need(model(g,{mat:'leaf',pass:1,edge:1})));return EM.get(k);};
/* how far into the block from each wall (0 left, 1 right, 2 back, 3 front), and along it */
const DS=[(x,z)=>[x,z],(x,z)=>[15-x,z],(x,z)=>[z,x],(x,z)=>[15-z,x]];
const ovr=(m,v)=>(x,y,z)=>{let b=0;for(let d=0;d<4;d++)if(m>>d&1){const[e,u]=DS[d](x,z),l=4+(hs(u+v*16,1,6)*2|0);if(e<l&&y<(e>l-2?4:6)-(hs(u>>1,v,2)>.6?1:0))b=col(u+v*16,(e+(hs(u,7,1)*5|0))>>2);}return b;},over=(m,v)=>em('o'+m+v,ovr(m,v));
const frng=(m,v)=>em('f'+m+v,(x,y,z)=>{let b=0;for(let d=0;d<4;d++)if(m>>d&1){const[e,u]=DS[d](x,z);if(e>4||e<1)continue;const L=(e>2?1.5:3)+hs(u+v*16,e,4)*(e>2?3.4:4.6);if(15-y<L)b=15-y>L-1.6?th[2]:col(u+v*16,(y>>1)+e);}return b;});
const topp=(ax,v)=>em('t'+ax+v,(x,y,z)=>{const u=ax?z:x,e=ax?x:z;return y<6-(hs(u>>1,v,e>>2)>.6?1:0)?col(u+v*16,(e+(hs(u,7,1)*5|0))>>2):0;});
/* the end of a hut: thatch down both slopes, a beam across, poles in between. n: how many blocks wide, i j: which block of it, s: which way it faces, o: 0 in the wall, 1 hanging into the room, where the thatch of a side wall (m) goes under it */
const gab=(n,i,j,s,o,m=0)=>em(['g',n,i,j,s,o,m].join(),(x,y,z0)=>{const g=gab_(n,i,j,s,o,x,y,z0);return g||!m?g:ovr(m,0)(x,y,z0);}),gab_=(n,i,j,s,o,x,y,z0)=>{const z=s?15-z0:z0,X=i*16+x,Y=j*16+y,H=n*8,q=Math.abs(X-H+.5),T=(H-q)*.62+3,up=Y-T;if(up>7.4+hs(X>>1,1,o)*1.2)return 0;
  if(o){if(z>5)return 0;if(up>-.5)return z<(up>5.4?3:5)?col(X,(Y>>1)+z):0;const L=2+hs(X,z,8)*4.4;return z<4&&z>0&&up>-L?(up<-L+1.4?th[2]:col(X,(Y>>1)+z)):Y<5&&z<2?gx(D,9)(X,Y,z):0;}
  if(up>-.5||i===0||i===n-1)return col(X,(z+(hs(X,7,1)*5|0))>>2);if(up>-6)return z<9?0:gx(D,5)(X,Y-(T|0)+40,z);if(Y<5)return Y===4?D[0]:gx(D,9)(X,Y,z);if(q<3)return gv(D,3)(x,Y,z);if(z<8||z>13)return 0;const k=X&3;return k===3?B[3]:bv((X&~3)+1,(hs(X>>2,2,2)*9|0))(X,Y);};
let EDGE=[];
function edge(){EDGE=[];if(!ROOM||!HIN)return;const R_=ROOM,f=R_.f,fl=f?1:0,N=nearDirs(),inn=(x,z)=>x>=0&&z>=0&&x<GX&&z<GZ&&R_.plan.has(cc(x,z)),far=(x,z)=>{const i=ci(x,f+3,z);return R_.ring.has(cc(x,z))&&!!WR[i]&&M[WR[i]].full!==undefined&&SOLIDK(WR[i])||R_.ring.has(cc(x,z))&&isDoor(at(x,f+1,z))&&!!WR[i];},put=(x,y,z,id)=>{if(!inG(x,y,z))return;const i=ci(x,y,z);/* over the walls whatever is there (the floor above, the ceiling) is not on show */if(!WR[i]&&(y>f+3||!W[i])){WR[i]=id;EDGE.push(i);}};
  const GB=new Set();
  /* the ends of the hut and of each new one beside it, unless there is a floor on top */
  for(const k of HIN.R[fl]){if(!fl&&HIN.R[1].has(k))continue;const q=HUTL.rect(k),n=q[1]-q[0]+1;for(const[z,s]of[[q[2],0],[q[3],1]]){if(N[s?3:2])continue;let ok=true;for(let x=q[0]+1;x<q[1];x++)if(!far(x,z)||!HUTL.shell(fl,x,z))ok=false;if(!ok)continue;for(let i=0;i<n;i++){GB.add(cc(q[0]+i,z));for(let j=0;j<4&&f+4+j<GY;j++){const H=n*8,t=(H-Math.max(0,Math.min(Math.abs(i*16-H+.5),Math.abs(i*16+15-H+.5),i*16<H&&i*16+15>H?0:99)))*.62+12;if(j*16>t)continue;put(q[0]+i,f+4+j,z,gab(n,i,j,s,0));if(i>0&&i<n-1)put(q[0]+i,f+4+j,z+(s?-1:1),gab(n,i,j,s,1,j?0:i===1&&!N[0]&&far(q[0],z+(s?-1:1))?1:i===n-2&&!N[1]&&far(q[1],z+(s?-1:1))?2:0));}}}}
  for(const k of R_.ring){const x=k%GX,z=k/GX|0;if(!far(x,z)||!HUTL.shell(fl,x,z)||GB.has(k))continue;put(x,f+4,z,topp(inn(x-1,z)||inn(x+1,z)?1:0,(x+z)&1));}
  for(const k of[...R_.plan,...R_.ring]){const x=k%GX,z=k/GX|0;/* where a wall between two rooms is cut down to see past it, the thatch goes on over the gap */if(!R_.plan.has(k)&&(WR[ci(x,f+2,z)]||HUTL.shell(fl,x,z)))continue;let m=0;for(let d=0;d<4;d++){const X=x+FAR_[d][0],Z=z+FAR_[d][1];if(!N[d]&&!inn(X,Z)&&inG(X,0,Z)&&far(X,Z)&&HUTL.shell(fl,X,Z)&&!GB.has(cc(X,Z)))m|=1<<d;}if(m){put(x,f+4,z,over(m,(x+z)&1));put(x,f+3,z,frng(m,(x+z)&1));}}}
/* upstairs the panes of glass are four blocks higher up (render.js looks for them on the ground) */
{const f0=findLights;findLights=function(){f0();if(!ROOM||!HIN||!ROOM.f)return;PANES=[];const inn=(x,z)=>x>=0&&z>=0&&x<GX&&z<GZ&&ROOM.plan.has(cc(x,z));for(const k of ROOM.plan){const x=k%GX,z=k/GX|0;for(const[a,b,s]of[[0,-1,0],[-1,0,1]]){if(inn(x+a,z+b)||!inG(x+a,0,z+b))continue;for(let y=5;y<8;y++){const id=W[ci(x+a,y,z+b)];if(id&&M[id].op&&!M[id].op.d&&PANES.length<16)PANES.push([(s?z:x)*16,y*16,(s?x:z)*16,s]);}}}};}
/* a tap goes through the thatch to what is behind it */
{const p0=pick3;pick3=(bx_,by_)=>{if(!EDGE.length||!ROOM)return p0(bx_,by_);const was=EDGE.map(i=>WR[i]);EDGE.forEach((i,k)=>{if(M[was[k]]&&M[was[k]].edge)WR[i]=0;});try{return p0(bx_,by_);}finally{EDGE.forEach((i,k)=>{WR[i]=was[k];});}};}

/* ---------- lying in the hammock ---------- you, on your side, swinging a little, until you walk off. While you are in it the button is sleep */
let LIE=null;const lieArt=()=>{for(const[k,s]of[['lie_l',1],['lie_r',0]])if(!SPR_ME[k]){const f=SPR_ME.front,w=f.h,h=f.w,d=new Uint8ClampedArray(w*h*4);for(let y=0;y<f.h;y++)for(let x=0;x<f.w;x++){const a=(y*f.w+x)*4,X=s?y:w-1-y,Y=s?f.w-1-x:x,b=(Y*w+X)*4;for(let c=0;c<4;c++)d[b+c]=f.d[a+c];}SPR_ME[k]={w,h,d};}};
const hamNear=()=>{let b=null,bd=99;const X=me.x>>4,Z=me.z>>4,Y=Math.round(me.y/16);for(let a=-2;a<3;a++)for(let c=-2;c<3;c++){if(!inG(X+a,Y,Z+c))continue;const i=ci(X+a,Y,Z+c),x=(X+a)*16+8,z=(Z+c)*16+8;if(Math.hypot(x-me.x,z-me.z)>30||!/hammock/i.test(nameIn(i)))continue;const d=pickOf(x,z);if(d<bd){bd=d;b=i;}}return b===null?null:{i:b,s:bd};};
const lieDown=h=>{const q=midOf(h.i),L=wholeOf(h.i),wide=new Set(L.map(j=>j%GX)).size>1;if(sprReady){lieArt();const w=SPR_ME.lie_l.w+2;if(pc.width<w){pc.width=w+(w&1);me.im=pim=pcx.createImageData(pc.width,pc.height);me.st=0;}}LIE={t:0,from:[me.x,me.y,me.z],q,wide,i:h.i,id:WS[h.i],room:ROOM};me.walk=false;snd('step_wood',{});};
const getUp=()=>{const l=LIE;LIE=null;me.fr=null;[me.x,me.y,me.z]=l.from;me.k='';};
{const a=()=>{if(LIE)return LIE.t>.4&&!NAP?{ic:'bed',go:goSleep}:null;if(SIT||ROD||RIDE)return null;const h=hamNear();if(!h)return null;const s=seatNear(),u=useNear();if(s&&pickOf(s.x*16+8,s.z*16+8)<h.s||u&&u.s<h.s)return null;return{ic:'bed',go:()=>lieDown(h)};};a.room=1;ACTS.unshift(a);
 const as=actorsStep;actorsStep=function(dt,jx,jz){const l=LIE;if(l){l.t+=dt;if(ROOM!==l.room||WS[l.i]!==l.id||mode!=='play'||TRIP||l.t>.35&&!NAP&&Math.hypot(jx,jz)>.45)getUp();else{const k=Math.min(1,l.t/.25),e=k*k*(3-2*k),sw=Math.sin(l.t*1.5)*1.1*Math.min(1,l.t),X=l.q.x,Z=l.q.z+(l.wide?sw:0),Y=l.q.y-16+10;me.x=l.from[0]+(X-l.from[0])*e;me.z=l.from[2]+(Z-l.from[2])*e;me.y=l.from[1]+(Y-l.from[1])*e+Math.sin(k*3.14)*4;me.hx=0;me.hz=1;me.walk=false;me.fr=k>.6?'lie_l':null;as(dt,0,0);return true;}}return as(dt,jx,jz);};}

/* the picture on the card of a new room: a wall of the hut under its thatch */
let CARD='';const card=()=>{if(CARD)return CARD;const c=document.createElement('canvas');c.width=104;c.height=70;const g=c.getContext('2d'),h=['#e8b84c','#d9a23c','#c98f34','#f4cf6a'];for(let x=0;x<104;x++){const L=10+hs(x>>1,3,1)*5+hs(x,1,4)*3;for(let y=0;y<70;y++){g.fillStyle=y<L?h[hs(x,y>>2,2)*4|0]:y<L+3?'#5a3f26':'#'+TILE[0][1](x&63,Math.max(6,Math.min(47,y-14))).toString(16).padStart(6,'0');g.fillRect(x,y,1,1);}}return CARD=`url(${c.toDataURL()})`;};

/* ---------- the rooms ---------- a: across, b: from the back, both from the first square of the middle room */
const X0=10,Z0=8;
/* a thing with its back left corner here (each knows its own first block) */
const cor=(n,a,y,b,r=0)=>{const it=IT(n),g=it.bigs?it.bigs[r].cells:null,ax=g?Math.min(...g.map(c=>c[0])):0,az=g?Math.min(...g.map(c=>c[2])):0;return place(it,X0+a-ax,y,Z0+b-az,r);};
/* what a new room looks like, and the walls and floors of the first two */
const LOOK={hut:1,base:'Plank',win:'Cottage window',wall:'Woven palm wall',floor:'Sandy planks',up:'Woven palm wall',ufloor:'Sandy planks',nwall:'Woven palm wall',nfloor:'Sandy planks'};
/* the windows of the hut outside: beside the door, and upstairs one in the middle of each side, two over the door */
const WINS=[[[2,9],[6,9]],[[4,-1],[-1,4],[9,4],[2,9],[6,9]]];
function below(){
  /* cooking, under the chimney, with the catch drying beside it */
  cor('Cooking fire',7,1,0);cor('Fish drying line',4,3,0);cor('Driftwood shelf',4,2,0);cor('Driftwood shelf',5,2,0);cor('Woven chest',4,1,0);
  /* the wall between the stairs and the fire */
  cor('Surfboard',2,1,0);cor('Clay jars',3,1,0);cor('Tiki mask',3,2,0);
  /* round the table */
  hmRug(0,3,6,2,5,'Woven rug');for(const[a,b]of[[4,3],[5,3],[4,4],[5,4]])cor('Driftwood table',a,1,b);cor('Pineapple bowl',4,2,3);cor('Coconut drink',5,2,4);cor('Palm stool',4,1,2);cor('Palm stool',5,1,5);cor('Palm stool',3,1,4);cor('Rattan chair',6,1,3,3);
  /* the hammock by the window, and what is on the other side of the door */
  cor('Beach hammock bed',6,1,7);cor('Shell basin',8,1,3,3);cor('Clay jars',8,1,4,3);cor('Potted palm',8,1,5);
  cor('Fishing net',0,2,6,1);cor('Barrel',0,1,6);cor('Crate',0,1,7);cor('Clay jars',0,1,8,1);cor('Beach lantern',2,1,8);hmRug(0,4,4,8,8,'Palm mat');}
function above(){
  /* the bed, under the end of the roof */
  cor('Canopy bed',6,5,0);cor('Driftwood table',5,5,0);cor('Shell lamp',5,6,0);cor('Driftwood table',8,5,0);cor('Conch shell',8,6,0);cor('Woven chest',6,5,3);
  cor('Bamboo blind',4,7,0);for(const a of[2,3,5])cor('Lantern string',a,7,0);
  /* somewhere to sit, with the oars over it */
  hmRug(1,1,4,6,8,'Woven rug');cor('Bamboo sofa',0,5,6,1);cor('Bamboo sofa',0,5,7,1);cor('Crossed oars',0,6,6,1);cor('Ukulele',0,6,5,1);cor('Driftwood table',2,5,6);cor('Driftwood table',2,5,7);cor('Coconut drink',2,6,7);cor('Rattan chair',4,5,7,3);
  cor('Beach lantern',0,5,8);cor('Potted palm',8,5,8);cor('Clay jars',8,5,5,3);}
return{look:LOOK,HMX:[1,9,19,27],HMZ:[0,7,17,25],W:9,D:9,door:4,wins:WINS,below,above,edge,stair:HS,box:HB,cap:HC,rail:HR,rect:null,shell:null,card,get EDGE(){return EDGE;},get LIE(){return LIE;}};})();
