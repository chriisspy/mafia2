/* loose things of THE ARMORY (31 Dec 2026): the swords in the rack, the bows on their pegs, the armour on the stands, the daylight in the bowyer's windows; the straw men and the butts of the training yard.
   The game (w3arms.js) says which of them are dark (not yours yet) and which one glints. Sizes are the real thing's: a better one is longer and broader */
{/* one row of 256 colours for the whole world: a colour that is as good as there already is used again */
 const near=(C,h,f=0)=>{let b=0,bd=f?16:26;PR3.ROW.forEach((c,i)=>{if(!c||c[3]!==f)return;const e=Math.abs(c[0]-(h>>16))+Math.abs(c[1]-(h>>8&255))+Math.abs(c[2]-(h&255));if(e<bd){bd=e;b=i;}});return b||C(h,f);},
  d=(n,w,h,e,f,o)=>PR3.def(n,w,h,e,(put,C,K)=>f(put,(a,b)=>near(C,a,b),K),o),
  ST=[0x4b5068,0x6d7389,0x959bb0,0xc3c8d8,0xeef0f8];
 /* a sword, point down. B: how far the blade goes down, w: half its width at the guard, G: half the guard. bl(u, y, z): the colour of a spot of the blade, u across */
 const sword=(n,{B,w,G,grip=8,bl,gd,gp,pm,horn=0,pmr=1.6})=>d(n,G*2+3,B+grip+6,5,(put,C,K)=>{const cx=G+1,y0=B,gy=y0+2,g=gd.map(h=>C(h)),q=gp.map(h=>C(h)),p=pm.map(([h,f])=>C(h,f)),bc=bl(C);
   for(let y=0;y<y0;y++){const t=Math.min(1,(y+1)/5),r=y<5?w*t:w*(.86+.14*y/y0);for(let x=-Math.ceil(r);x<=Math.ceil(r);x++){if(Math.abs(x)>r+.2)continue;for(let z=1;z<4;z++){const e=Math.abs(x)>r-.9;if(z!==2&&e)continue;put(cx+x,y,z,bc(x,y,z,e,r));}}}
   for(let x=-G;x<=G;x++){const u=horn?-Math.round(horn*Math.pow(Math.abs(x)/G,2)):0;for(let y=0;y<2;y++)for(let z=(Math.abs(x)<G?1:2);z<(Math.abs(x)<G?4:3);z++)put(cx+x,y0+y+u,z,y===1?g[2]:x<0?g[1]:g[0]);}
   for(let y=0;y<grip;y++)for(let x=-1;x<=1;x++)for(let z=1;z<4;z++){if(x&&z!==2)continue;put(cx+x,gy+y,z,(y+(x+1))%3===0?q[0]:x<0?q[2]:q[1]);}
   K.ball(cx,gy+grip+1,2,pmr,pmr,1.6,(a,b)=>b>.3||a<-.3?p[1]:p[0]);},{pv:[G+1.5,B,0]});
 sword('awsw1',{B:21,w:1.6,G:4,gd:[0x3b4057,0x555b74,0x7d859c],gp:[0x3a2418,0x5e3826,0x7e4e34],pm:[[0x3b4057,0],[0x7d859c,0]],bl:C=>{const[a,b,c]=[0x4b5068,0x6d7389,0x868ca2].map(h=>C(h));return(x,y,z,e)=>x>0?a:x<0?c:(y*7)%11===0?a:b;}});
 sword('awsw2',{B:25,w:2,G:5,gd:[0x7a4c1c,0xb67c2a,0xe0aa42],gp:[0x24305e,0x32427c,0x5c70ac],pm:[[0xb67c2a,0],[0xf8d676,0]],bl:C=>{const[a,b,c,h]=[ST[1],ST[2],ST[3],ST[4]].map(h=>C(h));return(x,y,z)=>x===0&&z===3&&y>7?a:x<0?h:x>0?b:c;}});
 sword('awsw3',{B:27,w:2.4,G:6,horn:-2,gd:[0x2a1e2c,0x46303c,0x6a4450],gp:[0x4a1420,0x7c2230,0x9c2f38],pm:[[0xe8662a,7],[0xffc868,7]],bl:C=>{const D=[0x2c2030,0x46303c].map(h=>C(h)),F=[0xbf3f22,0xe8662a,0xfb9838,0xffdc84].map(h=>C(h,7));return(x,y,z,e,r)=>e?F[x<0?2:1]:z===3&&x===[0,0,1,0,-1,0][y%6]&&y%6!==1?F[0]:D[x<0?1:0];}});
 sword('awsw4',{B:29,w:2.4,G:6,horn:3,gd:[0x5f7cb4,0x8fa8d8,0xc4d8f4],gp:[0x24305e,0x32427c,0x5c70ac],pm:[[0x7fd4ff,7],[0xe8fbff,7]],pmr:2,bl:C=>{const S=[0x6f8cc4,0x9fbce8,0xd4e6ff].map(h=>C(h)),L=[C(0x8fd6ff,7),C(0xe8fbff,7)];return(x,y,z,e)=>x===0&&z===3?L[y%6===2?1:0]:e?(x<0?S[2]:S[0]):S[1];}});
 sword('awsw5',{B:31,w:3.2,G:7,horn:-3,grip:9,gd:[0x7a4c1c,0xe0aa42,0xf8d676],gp:[0x4a2418,0x7a3a26,0xa05a34],pm:[[0x3ec98a,7],[0xb8ffd0,7]],pmr:2.4,bl:C=>{const S=[0x12683a,0x2a9a50,0x56c45c,0xb4f2a0].map(h=>C(h)),L=[C(0xa8f0a0,7),C(0xf4ffe8,7)];return(x,y,z,e,r)=>{const f=(y*2+x*3+99)%9;return x===0&&z===3&&y>4?L[f<2?1:0]:e?(x<0?S[3]:S[1]):x<0?S[2]:(f<3?S[0]:S[1]);};}});
 const dot=(put,x,y,z,r,f)=>{for(let Y=Math.floor(y-r);Y<=y+r+.5;Y++)for(let Z=Math.floor(z-r);Z<=z+r+.5;Z++)for(let X=Math.floor(x-r);X<=x+r+.5;X++)if(Math.hypot(X-x,Y-y,Z-z)<=r)put(X,Y,Z,f(X,Y,Z));};
 /* a bow on its pegs: upright, the belly to the left, strung. H tall, b how deep the bend, r how thick; tip: how the ends turn back */
 const bow=(n,{H,b,r,tip=0,wd,gp,wr,str,ends,gem})=>d(n,b+tip+8,H+2,5,(put,C,K)=>{const W=wd.map(h=>C(h)),G=gp.map(h=>C(h)),S=C(...str),E=ends.map(([h,f])=>C(h,f)),w2=wr?C(...wr):0,sx=b+3;const N=H*3;
   for(let i=0;i<=N;i++){const t=i/N*2-1,a=Math.abs(t),y=H*(t+1)/2,re=a>.8?tip*Math.pow((a-.8)/.2,1.6):0,x=sx-b*(1-Math.pow(a,2.1))+re,q=a<.13?r+.55:r*(1-.42*a);dot(put,x,y,2,q,(X,Y,Z)=>a<.13?(Y%2?G[0]:G[1]):a>.93?E[X<=x?1:0]:w2&&(Math.round(a*H/2)%7)===3?w2:X<x-.2?W[2]:X>x+.3?W[0]:W[1]);}
   const y0=Math.round(H*.05),y1=Math.round(H*.95);for(let y=y0;y<=y1;y++)put(sx+(tip?1:0),y,2,S);if(gem){const x=Math.round(sx-b);for(const s of[-1,1])K.ball(x,H/2+s*5.4,3,1.5,1.5,1.5,C(...gem));}},{pv:[b+3,H/2,0]});
 bow('awbw1',{H:27,b:6,r:1.1,wd:[0x6a4228,0x8f5c36,0xb98350],gp:[0x5e2628,0x7f3a2b],str:[0x9a8a70],ends:[[0x3a2418,0],[0x5e3826,0]]});
 bow('awbw2',{H:41,b:7,r:1.2,wd:[0x8a5a30,0xb07c44,0xe6c48a],gp:[0x2a463a,0x3c6450],wr:[0x5a3420,0],str:[0xa89878],ends:[[0xc4b290,0],[0xfff6de,0]]});
 bow('awbw3',{H:38,b:9,r:1.35,tip:4,wd:[0x5f7cb4,0x8fa8d8,0xd4e6ff],gp:[0x24305e,0x32427c],wr:[0x8fd6ff,7],str:[0x8fa8d8],ends:[[0x8fd6ff,7],[0xe8fbff,7]]});
 bow('awbw4',{H:43,b:10,r:1.6,tip:5,wd:[0x9a5a20,0xd8932e,0xf8cc5a],gp:[0x12683a,0x2fb36a],wr:[0x46c46a,7],str:[0xb8c0e0],ends:[[0xe0aa42,0],[0xf8d676,0]],gem:[0x5ee08a,7]});
 /* what the stands wear: from the hips to the shoulders, the front to +z. T tones dark to light; f(x, y, z, a, front): a colour, or 0 to leave the tone */
 const body=(n,T,o)=>d(n,21,o.H||23,13,(put,C,K)=>{const c=T.map(h=>C(h)),q=o.k(C),cx=10,cz=6;for(let y=0;y<19;y++){const rx=y<5?6.4-y*.22+(o.skirt||0)*(5-y)*.16:y<9?5.3:y<16?5.3+(y-9)*.24:6.9-(y-15)*1.1,rz=y<9?3.9:y<16?4.6:4.6-(y-15)*.6;
    for(let z=-6;z<=6;z++)for(let x=-10;x<=10;x++){const e=(x/rx)**2+(z/rz)**2;if(e>1||e<.34&&y>0)continue;if(y>16&&Math.abs(x)<3&&z>-2)continue;const t=x<-2.4?3:x>2.8?1:2;put(cx+x,y,cz+z,q(x,y,z,z>0)||c[t]);}}
   for(const s of[-1,1])K.ball(cx+s*6.6,15,cz,o.sh,o.sv||2.8,3.6,(a,b,e,_,x,y,z)=>q(x-cx,y,z-cz,z>=cz,1)||(b>.35?c[s<0&&a<.2?4:3]:b<-.4?c[1]:s<0?c[2]:c[1]));},{pv:[10.5,0,6.5]});
 body('awarm1',[0x4a2a22,0x6e4030,0x8c5a40,0xa8744e,0xc6966a],{sh:2.5,sv:2.2,skirt:1,k:C=>{const D=C(0x4a2a22),S=C(0xe0c89a),B=C(0x3a2418),G=C(0xc98f35),Q=[0x5a3428,0x774836,0x8c5a40].map(h=>C(h));return(x,y,z,f,sh)=>sh?0:y===6||y===7?(f&&Math.abs(x)<2?G:B):f&&x===0?D:f&&y>8&&Math.abs(x)===1&&y%3===0?S:(x+y+40)%4===0||(x-y+60)%4===0?(x<-2?Q[2]:x>2?Q[0]:Q[1]):0;}});
 body('awarm2',[0x3b4057,0x6d7389,0x959bb0,0xc3c8d8,0xeef0f8],{sh:3.5,sv:3.2,skirt:.6,k:C=>{const D=C(0x4b5068),G=C(0xe0aa42),g=C(0x8a5a22),W=C(0xeef0f8);return(x,y,z,f,sh)=>sh?(y===13?D:y===15&&f?G:0):y===5||y===2?D:y===6?g:y===18||y===17?G:f&&x===0&&y>7?W:f&&y===12&&Math.abs(x)>2?D:0;}});
 body('awarm3',[0x24305e,0x5f7cb4,0x8fa8d8,0xb4ccf0,0xe6f2ff],{sh:3.3,sv:3,skirt:1.2,k:C=>{const D=C(0x4a649c),L=C(0x8fd6ff,7),W=C(0xe8fbff,7),N=C(0x24305e),S=C(0xc4d8f4);const M=['.WL..','LL...','L....','LL...','.WL..'];return(x,y,z,f,sh)=>{if(sh)return y===13?N:y===16?L:0;if(f&&z>2&&y>9&&y<15&&x>-3&&x<3){const m=M[14-y][x+2];if(m==='L')return L;if(m==='W')return W;}return y===6?N:y===18?S:y===0?N:(x+(y>>1&1)+40)%2===0&&y%2===0?D:0;};}});
 /* the daylight on the panes: eight little diamonds of glass in lead, on the left wall */
 d('armwin',2,24,28,(put,C)=>{const G=[C(0xffe9b4,7),C(0xfff6da,7),C(0xf4cf8c,7)],P=C(0x5a5a72);for(let y=0;y<24;y++)for(let z=0;z<28;z++){const l=(y+z)%8===0||(y-z+64)%8===0;put(0,y,z,l?P:G[(y>>2)+(z>>2)&1?0:y>12?1:2]);}},{pv:[0,0,14]});
 /* ---------- the training yard ---------- */
 const SW=[0x8a6a34,0xb08c48,0xd0ac60,0xe8cc84];
 /* the straw man: a sack head, straw at the cuffs, an old red shirt with a white spot on it, on a post. He is turned round his foot when he is hit */
 d('strawman',27,40,13,(put,C,K)=>{const S=SW.map(h=>C(h)),R=[0x5a1a24,0x7c2230,0x9c2f38,0xb84446].map(h=>C(h)),B=[0x7a6242,0xa08458,0xc4a876].map(h=>C(h)),W=[0x3a1626,0x5e2628,0x7f3a2b].map(h=>C(h)),r=C(0x4a3022),wh=C(0xe8dcc0),dk=C(0x1c1420),cx=13,cz=6;
   for(let y=0;y<12;y++)for(let x=-1;x<2;x++)for(let z=-1;z<2;z++)put(cx+x,y,cz+z,x<0?W[2]:x>0?W[0]:W[1]);
   for(let y=8;y<26;y++){const rx=y<11?5.6+(11-y)*.5:y<22?5.4+(y-11)*.12:6.4-(y-21)*.7,rz=rx*.74;for(let z=-6;z<=6;z++)for(let x=-8;x<=8;x++){const e=(x/rx)**2+(z/rz)**2;if(e>1)continue;if(y<11){if(e>.3&&K.n(x>>1,y>>1,z)<.86)put(cx+x,y,cz+z,S[K.n(x,y>>2,z)*4|0]);continue;}
     const o=Math.hypot(x,y-17.5);put(cx+x,y,cz+z,y===12||y===13?r:z>1&&o<4.1?(o<1.5?R[2]:o<2.9?wh:R[0]):K.n(x>>1,y>>1,z>>1)<.1?R[1]:x<-2?R[3]:x>3?R[1]:R[2]);}}
   for(const s of[-1,1])for(let i=0;i<9;i++){const x=cx+s*(5+i),q=i>6?2.3:1.9;for(let y=-2;y<=2;y++)for(let z=-2;z<=2;z++)if(y*y+z*z<=q*q)put(x,21+y,cz+z,i>5?S[K.n(x,y+3,z+3)*4|0]:i===5?r:y>0?R[3]:y<-1?R[1]:R[2]);}
   K.ball(cx,31,cz,5,5,4.6,(a,b,e,q,x,y,z)=>b<-.8?r:(e>.55&&((Math.abs(a)>.22&&Math.abs(a)<.48&&b>.0&&b<.26)))?dk:e>.5&&Math.abs(b+.34)<.12&&Math.abs(a)<.5?((x&1)?dk:B[1]):b>.5||a<-.4?B[2]:a>.45||b<-.5?B[0]:K.n(x>>1,y>>1,z>>1)<.16?B[0]:B[1]);
   for(let i=0;i<9;i++){const a=i*.7;K.line([cx+Math.cos(a)*1.4,35,cz+Math.sin(a)*1.4],[cx+Math.cos(a)*4,37+i%3,cz+Math.sin(a)*3],.4,S[i%4]);}},{pv:[13.5,0,6.5]});
 /* the butt: a round of coiled straw on three legs, painted rings, the front to +z. It leans back a little */
 d('strawbutt',33,38,17,(put,C,K)=>{const S=SW.map(h=>C(h)),W=[0x3a1626,0x5e2628,0x7f3a2b,0x9c4d2c].map(h=>C(h)),P=[C(0xf2ce4a),C(0xb8343c),C(0x3f66ac),C(0xe8dcc0)],cx=16,cy=20;
   for(const s of[-1,1])K.line([cx+s*12,0,13],[cx+s*3,34,4],1.2,(t,x,y)=>x<cx?W[3]:W[2]);K.line([cx,0,1],[cx,30,5],1.1,W[1]);for(let x=-8;x<=8;x++)for(const y of[6,7])put(cx+x,y,11,W[y-4]);
   for(let y=-14;y<=14;y++)for(let x=-14;x<=14;x++){const r=Math.hypot(x,y);if(r>14.2)continue;const z0=Math.round(8-(y+14)*.12);for(let z=0;z<5;z++){if(r>13.2&&(z===0||z===4))continue;const k=Math.round(r*1.1-Math.atan2(y,x)*.35+9)%3===0;put(cx+x,cy+y,z0+z,z<4?S[k?0:1+(K.n(x>>1,y>>1,z)*2|0)]:r<2.4?P[0]:r<5.4?P[1]:r<8.4?P[2]:r<11.2?P[3]:S[k?0:K.n(x,y>>1,1)<.4?1:2]);}}},{pv:[16.5,0,8]});
 /* an arrow that stuck: it points away from you, the feathers are at the near end */
 d('arrowin',3,3,13,(put,C)=>{const W=C(0xb07c44),L=C(0xe6c48a),F=C(0xe8dcc0),R=C(0xb8343c);for(let z=0;z<13;z++)put(1,1,z,z%4?W:L);for(let z=8;z<12;z++){put(0,1,z,F);put(2,1,z,F);put(1,2,z,R);}},{pv:[1.5,1.5,0]});
}
