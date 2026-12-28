/* the first loose things (props3.js): what stands on Blight's dock, his crows, stones that fall */
{const d=PR3.def;
/* a crate of old planks, nailed at the corners */
d('crate',18,15,18,(put,C,K)=>{const W=[0x7a5436,0x8c6240,0x6b482e,0x996d48].map(h=>C(h)),D=C(0x4a3022),L=C(0xb08558),N=C(0x3a3a48),NL=C(0x7a7a8c);
  K.box(0,0,0,17,14,17,(x,y,z,e)=>{const fx=x===0||x===17,fz=z===0||z===17;if(y===14||y===0){const g=x%4===3;if(e>=2)return L;if(y===14&&g)return D;return W[(x>>2)%4+0]||W[0];}if(!fx&&!fz)return 0;const u=fx?z:x,post=u<3||u>14,rail=y<3||y>11;if(post&&rail&&(u===1||u===16)&&(y===1||y===13))return NL;if(post||rail)return e>=2||u===2||u===15||y===11?W[2]:W[3];
    const g=y%3===2;if(g)return D;const di=Math.abs((u-3)-(y-3)*1.33);return di<1.4?L:K.n(u>>1,y/3|0,fx?1:2)<.3?W[2]:W[0];});K.box(3,14,3,3,14,3,N);});
/* his bottles: thick green glass, a cork, and something in it that shines */
const bottle=(g0,g1,g2,l0,l1)=>(put,C,K)=>{const A=C(g0),B=C(g1),H=C(g2),Q=C(l0,7),R=C(l1,7),CK=C(0xb88a58),CD=C(0x8a6240);
  const body=(x,y,z,r)=>r>.72?(x<-1&&z>0&&y%7!==3?H:y<6?((x+z+y)%5===0?R:Q):B):y<6?Q:0;K.lathe(4,4,[[0,2.6,A],[1,3.4,body],[2,3.6,body],[3,3.6,body],[4,3.6,body],[5,3.5,body],[6,3.2,body],[7,2.4,A],[8,1.5,B],[9,1.5,B],[10,1.5,H],[11,2,A],[12,1.2,CK],[13,1.2,CD]]);};
d('bottle',9,14,9,bottle(0x1f4a34,0x2f7048,0x9fe0a0,0x8fd04a,0xd8ff8a));
d('bottleP',9,14,9,bottle(0x33205a,0x4c3184,0xc6a4f4,0xa04cf0,0xe8c0ff));
d('candle',7,8,7,(put,C,K)=>{const W=C(0xe8dcc0),S=C(0xc4b290),H=C(0xfff6de),B=C(0x6a5a48);K.lathe(3,3,[[0,3.3,B],[1,2.9,(x,y,z)=>x+z>1?S:W],[2,1.9,(x)=>x>0?S:W],[3,1.9,(x)=>x>0?S:H],[4,1.9,(x)=>x>0?S:W],[5,1.7,H]]);put(5,2,3,W);put(1,3,4,H);put(3,6,3,C(0x2a2028));put(3,7,3,C(0x2a2028));},{pv:[3.5,0,3.5]});
/* a crow: sitting, pecking, wings up, wings down */
const crow=k=>(put,C,K)=>{const B=C(0x1a1626),L=C(0x2c2740),H=C(0x4a4468),P=C(0x6a6478),E=C(0xf0e8ff,7),F=C(0x3a3440),fly=k>1,pe=k===1;
  K.ball(9,4,8,2.4,2.1,3.6,(a,b,c)=>b>.45?H:a*c>0?L:B);for(let i=0;i<4;i++)for(let x=-1;x<2;x++)put(9+x,4-(i>>1)+(fly?1:0),4-i,x?B:L);
  const hy=pe?3:7,hz=pe?13:11;K.ball(9,hy,hz,1.9,1.8,1.9,(a,b)=>b>.4?H:B);put(9,hy,hz+2,P);put(9,hy-(pe?1:0),hz+3,P);put(7,hy+1,hz+1,E);put(11,hy+1,hz+1,E);if(!pe)K.ball(9,6,10,1.4,1.4,1.4,B);
  if(!fly){for(const s of[-1,1])for(let z=3;z<11;z++)for(let y=3;y<6;y++)if(z-3>(5-y))put(9+s*3,y,z,y===5?H:L);put(8,1,8,F);put(10,1,8,F);put(8,0,9,F);put(10,0,9,F);put(8,0,8,F);put(10,0,8,F);}
  else for(const s of[-1,1])for(let i=0;i<7;i++){const y=k===2?5+(i*.8|0):4-(i*.5|0);for(let z=5+(i>>1);z<11-(i>4?1:0);z++)put(9+s*(2+i),y,z,z===10-(i>4?1:0)?H:i>4?B:L);}};
['crow','crowPeck','crowUp','crowDn'].forEach((n,k)=>d(n,19,12,17,crow(k)));
/* stones, three of them, broken all over. rock/amrock: grey / of the purple island */
const stone=(s,T)=>(put,C,K)=>{const L=T.map(h=>C(h));K.ball(7,5,7,6.4,5.2,6.2,(a,b,c,e,x,y,z)=>{const f=Math.max(Math.abs(a*.9+b*.3),Math.abs(b*1.05-c*.25),Math.abs(c*.95+a*.35),Math.abs(a*.6-c*.6+b*.4))+(K.n(x>>2,y>>2,(z>>2)+s*9)-.5)*.2;if(f>.7)return 0;return b>.45?L[3]:K.n(x>>1,y>>1,z>>1)>.8?L[0]:a+c<-.5?L[1]:L[2];});};
for(let i=0;i<3;i++){d('rock'+i,15,11,15,stone(i,[0x3a3a48,0x565666,0x747486,0x9a9aac]),{pv:'mid'});d('amrock'+i,15,11,15,stone(i,[0x2c2040,0x45335e,0x5e4a7c,0x8a72ac]),{pv:'mid'});}
/* THE VISION (jewel.js, w3cay.js). his bottles sealed with red wax, one still open; the crate they stand in; the Seeing Stone; what is left of those he betrayed */
const vial=(seal,full)=>(put,C,K)=>{const A=C(0x1f5552),B=C(0x2f7a74),H=C(0x9fe8d8),P=C(0xf0e0b4),PD=C(0xc6a262),R=C(0xb42a34),RD=C(0x7e1c2c),RL=C(0xec5a58),CK=C(0xb88a58),Q=C(0x74c8b0),I=full?C(0x8a4ce0,7):0;
  const body=(x,y,z,r)=>r<.72?y<6?I:0:z>1&&y>1&&y<6?Math.abs(x)<1&&y>2&&y<5?R:y===2?PD:P:x<-1&&y>5?H:(x+y)%6===0?Q:B;K.lathe(4,4,[[0,2.7,A],[1,3.5,body],[2,3.7,body],[3,3.7,body],[4,3.7,body],[5,3.6,body],[6,3.2,body],[7,2.5,B],[8,1.6,(x)=>x<0?H:B],[9,1.6,(x)=>x<0?H:B],[10,2.1,seal?R:A],[11,seal?2.1:1.3,seal?(x,y,z)=>x<0&&z>0?RL:R:CK],[12,seal?1.6:1.3,seal?RL:CK]]);if(seal){put(6,9,5,RD);put(6,8,5,R);put(2,9,6,R);}};
d('vial',9,13,9,vial(1,1));d('vialO',9,13,9,vial(0,1));d('vialE',9,13,9,vial(1,0));
d('crateOpen',20,12,16,(put,C,K)=>{const W=[0x7a5436,0x8c6240,0x6b482e,0x996d48].map(h=>C(h)),D=C(0x4a3022),L=C(0xb08558),NL=C(0x7a7a8c),S=[0xc8a860,0xa88848,0xe0c480].map(h=>C(h));
  for(let y=0;y<12;y++)for(let z=0;z<16;z++)for(let x=0;x<20;x++){const fx=x<2||x>17,fz=z<2||z>13;if(!fx&&!fz){if(y<2)put(x,y,z,D);else if(y<5||y===5&&K.n(x,9,z)<.45)put(x,y,z,S[K.n(x>>1,y,z)*3|0]);continue;}
    const o=x===0||x===19||z===0||z===15,u=x===0||x===19?z:x,w=x===0||x===19?15:19,post=u<3||u>w-3;if(!o){put(x,y,z,y===11?L:D);continue;}if(y===11){put(x,y,z,K.n(x,3,z)<.2?W[1]:L);continue;}if(post){put(x,y,z,(u===1||u===w-1)&&(y===2||y===9)?NL:u===2||u===w-2?W[2]:W[3]);continue;}const b=y%4;if(b===3){if(K.n(x>>1,y,z>>1)<.5)put(x,y,z,D);continue;}put(x,y,z,b===2?W[3]:K.n(u>>1,y>>2,x===0?1:z===0?2:3)<.3?W[2]:W[y>>2&1]);}});
/* a cut stone, widest a third of the way down: every side of it one tone, light on the edges between them */
d('seer',15,19,15,(put,C)=>{const T=[0x5a22b0,0x7430d8,0x9a50f4,0xb87aff,0xd8acff].map(h=>C(h,7)),E=C(0xf4e4ff,7);for(let y=0;y<19;y++){const r=y>12?7*(1-(y-12)/6.6*.72):7*(y+.8)/12.8;for(let z=-7;z<8;z++)for(let x=-7;x<8;x++){let m=-9,m2=-9,k=0;for(let i=0;i<8;i++){const a=i*Math.PI/4+.39,v=x*Math.cos(a)+z*Math.sin(a);if(v>m){m2=m;m=v;k=i;}else if(v>m2)m2=v;}if(m>r*.94)continue;const edge=m-m2<.45&&m>r*.94-1.1,top=y===18;put(x+7,y,z+7,edge||y===12&&m>r*.94-1?E:top?T[4]:T[[1,3,2,4,2,1,0,2][k]+(y>12&&k%2?1:0)>4?4:[1,3,2,4,2,1,0,2][k]+(y>12&&k%2?1:0)]);}}},{pv:'mid'});
d('skull',11,10,12,(put,C,K)=>{const B=C(0xe8dfc4),L=C(0xfbf6e2),S=C(0xb8a88a),D=C(0x2a2030),M=C(0x8a7a66);K.ball(5,5.4,5,4.7,4.4,5,(a,b,c,e,x,y,z)=>b>.45?L:c<-.5?S:K.n(x>>1,y>>1,z>>1)<.14?S:B);for(let x=3;x<8;x++)for(let y=0;y<3;y++)for(let z=6;z<10;z++)put(x,y,z,y===1&&z===9&&x%2?M:y===0?S:B);for(const s of[-1,1])for(let x=0;x<2;x++)for(let y=4;y<7;y++)for(let z=8;z<11;z++)put(5+s*(1+x)+(s>0?0:0),y,z,D);put(5,3,9,D);put(5,4,10,B);put(5,3,10,D);put(8,8,4,D);put(8,9,3,D);put(7,9,2,D);});
d('bone',17,5,6,(put,C,K)=>{const B=C(0xe8dfc4),L=C(0xfbf6e2),S=C(0xb8a88a);K.line([3,2,3],[13,2,3],1.1,(t,x,y)=>y>2?L:y<2?S:B);for(const x of[2,14])for(const z of[1.6,4])K.ball(x,2,z,1.7,1.7,1.6,(a,b)=>b>.3?L:b<-.4?S:B);});
}
