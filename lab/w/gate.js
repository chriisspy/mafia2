/* THE WAY INTO THE FORGOTTEN FOREST (28 Dec 2026). Chris: "make the walk into the forgotten forest look better. right now im trying to walk in and sometimes nothing happens".
   Until you carry the Moon Snips the west edge of the town is trees like any other (it is a secret, nothing gives it away). Then they part: two old leaning trees grown together over the end of the trail,
   the blue leaves of the other side hanging through, glowing vines and mushrooms, and a dark way in that faces you. It is a doorway like all the others (doors.js, "mouth" in w3d.js): whoever stands in it goes through.
   HERE_.game({gate: 1 or 0}) from w3quest.js opens and closes it. The fireflies and the mist in front of it are drawn there too.    (later that day) "rotate this to be facing to the right and its covered with trees around it not dispersed trees": the way in looks out along the trail, to the right, and a thick wood stands all round it.
*/
const GATE={A:28*Math.PI/180,P:[68,540],on:0,ops:[],m:null};
if(HERE==='1'){
  const col=(h,f=0)=>{if(PAL2.length<1280){PAL2.push([h>>16,h>>8&255,h&255,f]);return[PAL2.length-1025,14];}return drCol(h);};
  function gateMake(){const BK=[0x2e2430,0x4a3a42,0x665058,0x86706e].map(h=>col(h)),BL=[0x15325e,0x1f5490,0x2f7fc4,0x62b8f0].map(h=>col(h)),TL=[0x123c40,0x1c5e56,0x2c8470].map(h=>col(h)),GL=col(0x9ae8ff,F_CO),GD=col(0x3fa4e8,F_CO),DK=col(0x0d1024),ST=col(0xc8d4dc);
    const LB=[BL[1],BL[2],BL[0],BL[3]],LT=[TL[1],TL[2],TL[0],DEEPG[1]],LG=DEEPG,LV=TF;
    const GL_=[[18,11,74,42],[95,12,73,42],[56,38,60,48],[50,20,36,30]],S=Math.sin(GATE.A),C=Math.cos(GATE.A),V=new Uint16Array(112*96*80);
    return bigModel(144,96,160,PUT=>{
      /* drawn looking straight at you, then turned: put = the big things (looked up dot by dot), spot = small things, which keep their shape */
      const put=(x,y,z,c)=>{x=Math.round(x);y=Math.round(y);z=Math.round(z);if(x>=0&&y>=0&&z>=0&&x<112&&y<96&&z<80)V[x+112*(z+80*y)]=typeof c==='number'?c:c[0]|c[1]<<8;},small=[],spot=(x,z,f)=>small.push([x,z,f]);const n3=(x,y,z,s)=>hs((x>>1)+s,y>>1,z>>1);
      const ball=(x,y,z,r,f)=>{const q=Math.ceil(r);for(let a=-q;a<=q;a++)for(let b=-q;b<=q;b++)for(let c=-q;c<=q;c++)if(a*a+b*b+c*c<=r*r)put(x+a,y+b,z+c,f(a/r,b/r,c/r,Math.round(x+a),Math.round(y+b),Math.round(z+c)));};
      /* a clump of leaves: light on top and to the left, dark below, ragged at the edge; a few leaves of the blue ones shine */
      const leaf=(cx_,cy,cz,r,C,s,glow)=>{const q=Math.ceil(r)+1;for(let b=-q;b<=q;b++)for(let c=-q;c<=q;c++)for(let a=-q;a<=q;a++){const x=cx_+a,y=cy+b,z=cz+c,n=n3(x,y,z,s),d=Math.hypot(a,b*1.12,c)/r;if(d+n*(glow?.42:.26)>(glow?1.16:1.06)||y<1)continue;const t=b/r+(n-.5)*.9-a/r*.3;put(x,y,z,glow&&d>.74&&b>-r*.3&&n3(x,y,z,s+40)>.955?GL:t>.5?C[3]:t>.08?C[1]:t>-.45?C[0]:C[2]);}};
      const bark=(a,b,c,x,y,z)=>{const g=(x*2+z*3+(y>>1))%7,n=n3(x,y,z,3);return b>.45&&n>.42||c>.2&&a<0&&n>.8?(n>.74?LV[1]:LV[0]):g===0||c<-.3||a>.6?BK[0]:a<-.45&&g>4?BK[3]:g>3?BK[2]:BK[1];};
      const limb=(P,r0,r1,f)=>{for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],L=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])*1.2);for(let k=0;k<=L;k++){const t=(i-1+k/L)/(P.length-1);ball(a[0]+(b[0]-a[0])*k/L,a[1]+(b[1]-a[1])*k/L,a[2]+(b[2]-a[2])*k/L,r0+(r1-r0)*t,f||bark);}}};
      /* the dark behind it: walls and a roof of leaves nobody has cut for a hundred years, darker the further in */
      for(let z=0;z<58;z++)for(let y=0;y<50;y++)for(let x=16;x<97;x++){const e=Math.abs(x-56),w=18+(n3(x,y,z,7)-.5)*4-(58-z)*.05,top=42+(n3(x,y,z,9)-.5)*5-(58-z)*.12,inn=e<w&&y<top;if(inn&&z>5)continue;if(!inn&&(e>w+4&&y<top||y>top+4)&&z>5)continue;
        const g=z/58+(n3(x,y,z,11)-.5)*.35;put(x,y,z,e>w+1||y>top+1?(n3(x,y,z,13)>.55?TL[1]:n3(x,y,z,14)>.5?LG[0]:TL[0]):z<=5||g<.3?DK:g<.55?TL[0]:g<.8?(n3(x,y,z,13)>.6?BL[0]:TL[0]):n3(x,y,z,13)>.5?TL[1]:TL[0]);}
      /* leaves over it and beside it: the town's green outside, teal, then the forest's own blue round the way in */
      for(const[x,y,z,r,C,s,g]of[[12,18,30,17,LV,1],[8,38,20,14,LG,2],[24,44,22,17,LG,3],[100,20,28,16,LG,4],[104,42,20,13,LV,5],[88,46,20,17,LV,6],[22,20,44,13,LT,8],[91,18,42,13,LT,9],[24,62,34,15,LT,7],[88,64,32,15,LT,10],[56,74,18,17,LG,11],[38,72,28,16,LT,12],[74,74,28,15,LT,13],[56,70,42,17,LB,16,1],[42,65,50,13,LB,14,1],[71,66,48,14,LB,15,1],[30,57,52,9,LB,17,1],[85,58,50,9,LB,18,1],[57,64,57,9,LB,19,1],[47,78,34,11,LB,20,1],[67,79,32,10,LB,21,1],[36,53,60,6,LB,22,1],[78,54,61,6,LB,23,1],[22,50,55,6,LT,24],[94,52,54,7,LT,25],[50,60,63,6,LT,26],[66,59,63,5,LT,27]])leaf(x,y,z,r,C,s,g);
      /* the two trees: they lean out, come back and hold on to each other over the middle */
      limb([[27,0,58],[24,12,59],[24,26,60],[30,40,60],[42,51,60],[54,57,59],[64,60,57]],7.4,4.2);limb([[86,0,56],[90,14,57],[89,29,59],[82,42,61],[70,52,62],[58,55,62],[46,59,61]],7.6,4);
      limb([[28,28,60],[18,42,58],[12,54,54]],3.6,1.6);limb([[86,32,58],[96,46,56],[101,58,52]],3.4,1.6);limb([[42,51,60],[38,66,60],[42,78,56]],2.8,1.2);limb([[72,51,61],[78,66,59],[75,80,56]],2.6,1.2);
      /* roots, gripping the ground, never in the way in */
      for(const[a,b,c,d,r]of[[27,58,11,70,3.4],[27,60,21,76,3.2],[26,56,7,58,3],[29,62,33,71,2.4],[86,58,101,70,3.4],[87,60,93,76,3.2],[87,56,106,57,3],[84,61,80,70,2.4]])limb([[a,5,b],[(a+c)/2,3.4,(b+d)/2],[c,.6,d]],r,1.2);
      /* a hollow with an eye of light in it, one on each tree */
      for(const[x,y,z]of[[22,24,66],[91,26,66]])for(let a=-2;a<=2;a++)for(let b=-3;b<=3;b++)if(a*a/5+b*b/10<=1)for(let c=-3;c<4;c++)put(x+a,y+b,z+c,Math.abs(a)<2&&Math.abs(b)<2&&c<0?GD:c<2?DK:0);
      /* vines out of the leaves, each with a drop of light at its end, higher than anybody's head */
      for(const[x,z,l,g]of[[38,65,12,1],[43,66,18,0],[47,64,12,1],[52,66,8,0],[56,65,15,1],[61,66,10,0],[65,64,16,1],[70,66,12,0],[74,65,17,1],[20,62,20,1],[95,60,22,1]]){const y0=x<30||x>90?48:54;spot(x,z,(X,Z)=>{for(let i=0;i<l;i++){const q=Math.round(Math.sin(i*.45+x)*.8);PUT(X+q,y0-i,Z,i%3===0?TL[2]:TL[1]);if(i%5===2)PUT(X+q+(i%2?1:-1),y0-i,Z,LV[1]);}if(g)for(let a=0;a<2;a++)for(let b=0;b<3;b++)for(let c=0;c<2;c++)PUT(X+Math.round(Math.sin(l*.45+x)*.8)+a,y0-l-b,Z+c,b===0?GD:GL);});}
      /* mushrooms by the roots and a few small ones that lead in */
      for(const[x,z,h,r]of[[18,74,7,4],[12,70,4,2.6],[25,78,3,2],[95,73,8,4.4],[102,71,4,2.8],[89,78,3,2],[41,50,3,2],[72,46,4,2.2],[42,32,3,1.8],[70,26,3,1.8]])spot(x,z,(X,Z)=>{for(let y=0;y<h;y++)for(let a=0;a<2;a++)for(let b=0;b<2;b++)PUT(X+a,y,Z+b,y%3===2?BL[3]:ST);for(let a=-5;a<=5;a++)for(let b=-5;b<=5;b++)for(let c=0;c<4;c++){const d=Math.hypot(a-.5,b-.5);if(d<=r-c*c*.45&&(c||d>r-1.6))PUT(X+a,h+c,Z+b,c===0?BL[2]:hs(x+a,c,b+5)>.78?ST:(d>r-1.2&&a>0)?GD:GL);}});
      for(let Z=0;Z<160;Z++)for(let X=0;X<144;X++){const u=X-GATE.P[0],v=Z-GATE.P[1]+464,x=Math.round(56+u*S-v*C),z=Math.round(62+u*C+v*S);if(x<0||z<0||x>111||z>79)continue;for(let y=0;y<96;y++){const c=V[x+112*(z+80*y)];if(c)PUT(X,y,Z,c);}}
      for(const[x,z,f]of small)f(Math.round(GATE.P[0]+(x-56)*S+(z-62)*C),Math.round(GATE.P[1]-464-(x-56)*C+(z-62)*S));
    },'leaf',(a,b,c)=>{for(const[x,y,z,r]of GL_){const X=GATE.P[0]+(x-56)*S+(z-62)*C,Z=GATE.P[1]-464-(x-56)*C+(z-62)*S;if((X>>4)===a&&(y>>4)===b&&(Z>>4)===c)return{light:[X&15,y&15,Z&15,r,1]};}return 0;});}
  const make=()=>{const m=gateMake();V3.pal();return m;};
  /* the ground: the trail bends into the way in and gets mossy, then dark. TMAP is painted (the way it was is kept, for when it closes) */
  const IN=[-Math.cos(GATE.A),-Math.sin(GATE.A)],[PX,PZ_]=GATE.P,along=(x,z)=>(x-PX)*IN[0]+(z-PZ_)*IN[1],across=(x,z)=>(x-PX)*IN[1]-(z-PZ_)*IN[0];
  /* the wood round it (blocks): never on the trail or in front of the way in */
  const wood=(x,z)=>x>=0&&z>21&&z<47&&x<(z<28?8:z<33?7:z<37?2:z<40?7:9)&&!(along(x*16+8,z*16+8)<14&&along(x*16+8,z*16+8)>-90&&Math.abs(across(x*16+8,z*16+8))<34);
  function gatePaint(open){if(!TMAP||!V3.ground)return;const Z0=336,w=176,h=432,I=(x,z)=>(z*MX+x)*4;
    if(!GATE.map){GATE.map=new Uint8Array(w*h*4);for(let z=0;z<h;z++)GATE.map.set(TMAP.subarray(I(0,Z0+z),I(0,Z0+z)+w*4),z*w*4);}
    const set=(x,z,c,k)=>{const i=I(x,z);for(let j=0;j<3;j++)TMAP[i+j]=TMAP[i+j]*(1-k)+c[j]*k;};
    for(let z=0;z<h;z++)TMAP.set(GATE.map.subarray(z*w*4,(z+1)*w*4),I(0,Z0+z));
    if(open){const S=[];for(let z=0;z<16;z++)for(let x=0;x<16;x++){const i=I(168+x,576+z);S.push([TMAP[i],TMAP[i+1],TMAP[i+2]]);}S.sort((a,b)=>a[0]+a[1]+a[2]-b[0]-b[1]-b[2]);
      const Q=[],P=[[134,564],[114,560],[94,553],[PX,PZ_],[PX+IN[0]*70,PZ_+IN[1]*70]],MS=[[52,92,62],[40,76,56],[66,112,70]],DD=[[16,20,38],[13,16,32]],FL=[[36,74,48],[44,86,52],[30,62,46],[58,70,44]];for(let i=1;i<P.length;i++)for(let k=0;k<14;k++)Q.push([P[i-1][0]+(P[i][0]-P[i-1][0])*k/14,P[i-1][1]+(P[i][1]-P[i-1][1])*k/14]);
      for(let z=0;z<h;z++)for(let X=0;X<w;X++){const Z=Z0+z,n=hs(X>>1,Z>>1,5),m=hs(X>>2,Z>>2,8),al=along(X,Z),ac=Math.abs(across(X,Z));let d=99;if(Z>490&&Z<600)for(const p of Q)d=Math.min(d,Math.hypot(p[0]-X,p[1]-Z));const wd=11+(m-.5)*5+(n-.5)*3;
        /* no grass grows under trees this thick: moss and old leaves, ragged at the edge */
        let t=0;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)if(wood((X>>4)+a,(Z>>4)+b)){const q=Math.max(0,((X>>4)+a)*16-X,X-((X>>4)+a)*16-15),r=Math.max(0,((Z>>4)+b)*16-Z,Z-((Z>>4)+b)*16-15);t=Math.max(t,1-Math.hypot(q,r)/13);}
        const i=I(X,Z),old=TMAP[i]>TMAP[i+1];if(old&&X<100&&d>wd){const g=I(X,Math.max(0,Z-128));set(X,Z,[TMAP[g],TMAP[g+1],TMAP[g+2]],1);}
        t*=clamp((X+6)/46,0,1);if(t>0&&t+(n-.5)*.7+(m-.5)*.5>.45)set(X,Z,FL[(hs(X>>1,Z>>1,31)*(hs(X>>1,Z>>1,32)>.93?4:3))|0],.86);
        if(d<wd)set(X,Z,S[Math.min(255,40+(n*170|0))],1);
        /* moss creeps over the trail towards the trees, and past them it is dark */
        const g=(al+34)/28+(m-.5)*.7;if(ac<32+m*8&&al>-40&&al<20&&n<g*.75)set(X,Z,MS[(n*30|0)%3],1);if(al>4&&al<76&&ac<21){const k=clamp((al-2)/44,0,1);set(X,Z,MS[(m*30|0)%3],1);set(X,Z,DD[n>.5?1:0],clamp(k*1.35+(n-.5)*.18,.12,1));}}
      /* flat old stones, set in the moss */
      for(const[k,o,a,b]of[[-46,3,6,4],[-31,-4,6,4],[-17,3,7,4],[-3,-3,7,4],[11,3,6,4],[25,-2,6,3]]){const x=Math.round(PX+IN[0]*k+IN[1]*o),z=Math.round(PZ_+IN[1]*k-IN[0]*o);for(let u=-a;u<=a;u++)for(let v=-b;v<=b;v++){const q=(u/a)**2+(v/b)**2+hs((x+u)>>1,(z+v)>>1,4)*.2;if(q>1.05)continue;const dk=clamp((k-2)/34,0,.7),s=q>.82?[44,50,62]:v<-b*.3?[150,160,166]:hs(x+u,z+v,3)>.8?[86,128,92]:[116,124,134];set(x+u,z+v,s,1);if(dk)set(x+u,z+v,[13,16,32],dk);}}}
    V3.ground(0,Z0,w,h);}
  const tall=(o,k)=>{let y=0;for(const i of GATE.objs.get(o)||[])y=Math.max(y,i/(GX*GZ)|0);return y>k;};
  HERE_.game=s=>{const on=s&&s.gate?1:0;if(on===GATE.on)return;GATE.on=on;const cells=new Set();
    if(!on){for(let i=GATE.ops.length-1;i>=0;i--){const[c,w,o,v]=GATE.ops[i];W[c]=w;OBJ[c]=o;v?COV.set(c,v):COV.delete(c);cells.add(c);}GATE.ops=[];DOR.L=DOR.L.filter(d=>d!==GATE.D);gatePaint(0);refresh([...cells],true);return;}
    const op=GATE.ops=[],m=GATE.m=GATE.m||make(),gone=[];GATE.objs=new Map();for(let i=0;i<W.length;i++)if(OBJ[i]){const L=GATE.objs.get(OBJ[i]);L?L.push(i):GATE.objs.set(OBJ[i],[i]);}
    const away=(x,y,z)=>{const c=ci(x,y,z);if(!W[c])return;const o=OBJ[c];for(const i of o&&GATE.objs.get(o)||[c]){if(!W[i])continue;setCell(i,0,0,op);cells.add(i);gone.push(i);}};
    const base=[];for(const[a,b,c,id]of m.cells){const x=4+a,z=34+c;if(x>=0)base.push([x,1+b,z,id]);}
    for(const[x,y,z]of base)away(x,y,z);
    /* nothing in front of the way in, and nothing nearer to you that is tall enough to hide it */
    for(let z=33;z<46;z++)for(let x=0;x<11;x++)for(let y=1;y<GY;y++)if(W[ci(x,y,z)]&&(along(x*16+8,z*16+8)<14&&Math.abs(across(x*16+8,z*16+8))<30||tall(OBJ[ci(x,y,z)],z<38?2:z<40?4:5)))away(x,y,z);
    const o=objN++;for(const[x,y,z,id]of base){const i=ci(x,y,z);setCell(i,id,o,op);cells.add(i);}
    /* thick trees, as close together as they go: big ones first, then what fits between them, then bushes and long grass */
    const free=(x,z)=>wood(x,z)&&!W[ci(x,1,z)],stand=(k,x,z)=>{const L=k[0].cells;let top=0;for(const[a,b,c]of L){const X=x+a,Z=z+c;if(!inG(X,1+b,Z)||!wood(X,Z)||W[ci(X,1+b,Z)])return 0;top=Math.max(top,b+1);}
      if(z>33&&z*16+8-top*17<(x>3?590:548))return 0;const t=objN++;for(const[a,b,c,id]of L){const i=ci(x+a,1+b,z+c);setCell(i,id,t,op);cells.add(i);}return 1;};
    for(const sz of[4,3,2])for(let n=0;n<(sz===2?5:3);n++){const L=[];for(let z=21;z<48;z++)for(let x=0;x<11;x++)L.push([hs(x,z,sz*31+n),x,z]);L.sort((a,b)=>a[0]-b[0]);for(const[h,x,z]of L){const K=WILD.filter(k=>k[1]===sz);stand(K[h*997*K.length%K.length|0],x,z);}}
    for(let n=0;n<2;n++)for(let z=21;z<48;z++)for(let x=0;x<11;x++)if(free(x,z)||free(x+1,z))stand(WILDB[hs(x,z,55+n)*WILDB.length|0],x,z);
    for(let z=21;z<48;z++)for(let x=0;x<11;x++){if(!free(x,z))continue;const i=ci(x,1,z);setCell(i,pickId(IT(hs(x,z,77)<.62?'Bush':'Tall grass'),x,1,z,0),0,op);cells.add(i);}
    GATE.D={to:'forest',x:PX-IN[0]*4,at:PZ_-IN[1]*4,ex:PX+IN[0]*36,end:PZ_+IN[1]*36,z0:PZ_,hw:20,sp:56};DOR.L.push(GATE.D);GATE.objs=null;gatePaint(1);refresh([...cells],true);};
}
