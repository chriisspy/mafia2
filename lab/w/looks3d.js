/* MAFIA 2 island builder test: the room styles, in 3D (22 Dec 2026).
   His nine rooms (assets/rooms) as real furniture: Classic, Eggshell, Candy, Midnight, Royal, Haunted, Temple, Captain. Christmas is left out: the town has no Christmas in it.
   Every style has its own wallpaper, floor, rug and mat (a skin or a floor) and its own bed, tables, lamps, fire, armchair, desk, plant, wardrobe and window.
   COLOURS: none are taken from the furniture's box (it is nearly full). Each new colour is a little painted tile of its own (TXN), worn by a cube whose plain colour has no tile yet. */
const LOOKS=[];let LOOKC=-1,wheelG=null,PICW=null;
{
/* ---------- colours that cost nothing ---------- */
const FREE_=[[],[],[]],TILES=[],TMEMO=new Map(),OFFC=new Map(),HOSTH=new Map();   /* hosts: plain, glows in its own colour, glows warm */
/* never a colour of a roof: smart.js looks a roof's first colour up to see if it has a picture (the gold tiles came out purple) */
const ROOFC=new Set(RSETS.flatMap(s=>s.m));
for(let i=PAL.length-1;i>0;i--)if(!TX[i]&&!ROOFC.has(i)){const f=PAL[i][3];if(!f)FREE_[0].push(i);else if(f===F_CO)FREE_[1].push(i);else if(f===F_EM)FREE_[2].push(i);}
const near=h=>{let b=1,bd=1e9;for(let k=1;k<PAL.length;k++){const p=PAL[k];if(p[3])continue;const d=Math.abs(p[0]-(h>>16))+Math.abs(p[1]-(h>>8&255))+Math.abs(p[2]-(h&255));if(d<bd){bd=d;b=k;}}return b;};
/* a painted tile, 64 x 64: f(across, down) = colour. kind 0 plain, 1 glows in its own colour, 2 glows warm */
const paintT=(kind,f,h)=>{if(!FREE_[kind].length||TXN.length>251)return near(h||0x808080);const c=FREE_[kind].shift();HOSTH.set(c,h||0x808080);TXN.push('look'+TXN.length);TX[c]=TXN.length;TILES.push([TXN.length-1,f]);return[c,8];};
const mul=(h,k)=>Math.min(255,(h>>16)*k)<<16|Math.min(255,(h>>8&255)*k)<<8|Math.min(255,(h&255)*k);
const mixc=(a,b,t)=>{const m=s=>Math.round((a>>s&255)+((b>>s&255)-(a>>s&255))*t);return m(16)<<16|m(8)<<8|m(0);};
/* one colour. w: wood (faint streaks along the board). All the colours wanted are looked at together (mixHues) and those that nearly match share a tile */
const REPS=[[],[]],hd=(p,h)=>{const r=h>>16,g=h>>8&255,b=h&255,m=(p[0]+r)/2;return Math.sqrt((2+m/256)*(p[0]-r)**2+4*(p[1]-g)**2+(2+(255-m)/256)*(p[2]-b)**2)/1.7;},rgb_=h=>[h>>16,h>>8&255,h&255];
const repOf=(h,w)=>{let v=null,d=1e9;for(const q of REPS[w]){const e=hd(q[0],h);if(e<d){d=e;v=q[1];}}return[v,d];};
const T_=(h,w=0)=>{const k=h+'|'+w;if(!TMEMO.has(k))TMEMO.set(k,repOf(h,w)[0]||near(h));return TMEMO.get(k);};
const mkTile=(h,w)=>REPS[w].push([rgb_(h),paintT(0,w?(u,v)=>{const q=hs((u+v*5)>>3,v,h&255);return q>.82?mul(h,.91):q<.1?mul(h,1.06):h;}:()=>h,h)]);
/* the colour that is furthest from all we have gets its own tile, then the next, till n are used or every one is close */
function mixHues(L,w,n){L=[...new Set(L)];const D=L.map(h=>repOf(h,w)[1]);for(let i=0;i<n;i++){let b=0,bd=7;for(let k=0;k<L.length;k++)if(D[k]>bd){bd=D[k];b=L[k];}if(!b||!FREE_[0].length||TXN.length>251)return;mkTile(b,w);const q=REPS[w][REPS[w].length-1][0];/* only the new one can have come closer */for(let k=0;k<L.length;k++){const e=hd(q,L[k]);if(e<D[k])D[k]=e;}}}
const GMEMO=new Map(),Tg=(h,off,k=1)=>{if(!GMEMO.has(h)){const t=paintT(k,()=>h,h);if(typeof t!=='number')OFFC.set(t[0]|t[1]<<8,off||0);GMEMO.set(h,t);}return GMEMO.get(h);};
const Ts=(...h)=>h.map(c=>T_(c)),Tw=(...h)=>h.map(c=>T_(c,1));

/* ---------- walls and floors, drawn as he drew them ---------- */
/* his wallpaper, 32 x 29, copied off his picture: a to d the thin vine, e to h the leafy strip */
const PAPER=["ddbbaddbcddbccdcffghffgfhfhgggfh","abcbaddaddddccccfehffgghghffeefe","abbabddaddddccccffhefeehfhhhhgfe","baabbbbadbbabbccfgheeefhhhfhhhhh","ddcbbacadbdddaccffheeeffhhhfhhfh","abddddaddadddaccfehefhhfhfhffffg","aaaabcadbadbbbccfehhhhhehfhhhfff","dddddaaacadcccccfffhhhfehfhhhggf","baddddbababbccccfeefffgfhgggffgf","cdaabddbaaccccccffehhhhhfhffgfeh","cdddbbababcccdccffhffgfhhhhfffeh","aabcccccabcbaadcehefgfffheheeeeh","ccccccccccaaddadehefeeffhefhfeeh","acccccccbacccccaeheefhhhgefhhgfh","cccbbcccbcccaadaegefhhhhhefhhhhf","dbaabccabcccccbafggfghhfhefggeeg","aaccacbbaccccaabfggfffhhhgffgeef","ccccaaabacccaabcfggfeghhgfgffhhh","ccbaabaabccaacccffffeggefgfgffhg","baaaabcaccaabcccfeeggggeegffgghf","accddccccabbccccfegfffggegffghgf","acbbcccccaccccccfheffffggeeeeehf","babbcccccacccbccfgefeefggggghhff","ccdcccbacaccccccfgeeefgfggfgffff","ccccccabbaccccccfgeegggfheegfggf","baaabdbbabccccccfggggfghfgeggggf","accbaccabdcbaabcgeggffgeffggffff","abcbaccabbaaccacgfgfggfefegggffe","cccbabaaabccccacffgfgfeeeegfggfe"];
/* a wall is three blocks: 48 rows. Paper, a rail, boards, a skirting. The 16 rows under that are only for its picture in the drawer */
const paperT=(cl,rail,wain)=>paintT(0,(u,v)=>{if(v>47){v-=48;if(v>10)return v===11||v===15?rail[2]:rail[0];v+=8;}if(v<1)return wain[2];if(v===1)return mixc(cl[2],wain[2],.55);if(v<31)return cl[PAPER[Math.min(28,v-2)].charCodeAt(u&31)-97];if(v===31)return rail[2];if(v<34)return rail[v===32?0:1];if(v===34)return rail[2];if(v>45)return v===46?rail[0]:rail[2];const b=u&3,n=u>>2;return b===3?wain[2]:v===35?wain[2]:b===0?wain[0]:hs(n,v>>1,7)>.86?wain[2]:hs(n,3,1)>.5?wain[1]:mixc(wain[1],wain[0],.4);},cl[2]);
/* his floor: boards that run to the door, each with a rounded cut at its end */
const boardsT=(C,s)=>paintT(0,(u,v)=>{const b=u>>3,x=u&7,cut=[hs(b,s,1)*30|0,32+hs(b,s,2)*26|0],q=cut.map(c=>(v-c+64)&63),k=q[0]<q[1]?0:1,d=q[k],n=b*2+k;if(!x||!d)return C[2];const base=hs(n,s,5)>.6?C[1]:hs(n,s,5)<.25?mixc(C[0],C[2],.16):C[0];if(d===1&&(x===1||x===7))return C[2];
  const arch=2+[3,1,0,0,0,1,3][x-1];if(d===arch&&hs(n,s,8)>.35)return mixc(C[0],C[2],.5);if(x===1||d===1)return mixc(base,C[3],.55);if((x===3||x===5)&&hs(n*7+x,v>>2,s)>.66&&(v&3)<3)return mixc(base,C[2],.32);return x===6&&hs(n,v>>3,s+1)>.8?mixc(base,C[2],.24):base;},C[0]);
/* the temple's blocks, with the row of signs */
const GLY=['#..##.#..#.#','.#.##..#.##.','##.#.##.#..#','#.##.#.##.#.','.##.#..##..#','#..#.##.#.##'],gly=(i,x,y)=>x>=0&&x<4&&y>=0&&y<6&&((n=>n<.62)(hs(i,x+(y>>1)*5,3))&&hs(i,y,x>>1)>.22)&&!(x===0&&y===5);
const stoneT=C=>paintT(0,(u,v)=>{if(v>47)v-=36;const r=v/10|0,y=v%10,o=(r&1)*8,x=(u+o)&15,n=((u+o)>>4)&3;if(v<1)return C[3];if(y===9||x===15)return C[2];const moss=[[9,4,5],[38,11,4],[52,38,5],[21,33,3]].some(([a,b,q])=>{const X=Math.abs(u-a),Y=(v-b)*1.7;return X*X+Y*Y<q*q*(.55+hs(u,v,3)*.7);});if(moss)return hs(u,v,8)>.7?C[6]:C[5];
  if(r===2&&y>1&&y<8){const g=x<7?0:7,gx=x-g-2;if(gly(n*2+(g?1:0),gx,y-2))return C[4];}if(y===0||x===14)return hs(u>>1,r,4)>.25?C[1]:C[0];return hs(u>>1,v,6)>.965?C[2]:hs(n,r,2)>.6?mixc(C[0],C[1],.25):C[0];},C[0]);
const shipT=C=>paintT(0,(u,v)=>{if(v>47)v-=26;if(v<1||v>46)return C[2];const x=u&15,s=x===0||x===5||x===11;if(v>30&&v<36)return v===31||v===35?C[2]:v===32?C[3]:C[1];if(s)return C[2];if(x===1||x===6||x===12)return C[1];return hs(u>>4,x,v>>3)>.8?mixc(C[0],C[2],.5):C[0];},C[0]);

/* a wallpaper goes right up to the ceiling and down to the floor: no white boards (skinAt in furnish.js puts those on) */
const wallS=(n,t)=>{const s=skin(n,()=>t,{own:1}),id=model((x,y,z)=>z<13?0:t,{mat:'wood'});item(n,8,{ids:[id],skin:s,mat:'earth',from:'shop'});return s;};
/* rugs that know how big they are laid: an oval as wide and as long as you make it, or a mat with round corners. f(rings in from the edge, x, z from the middle) */
const rugS=(n,f,o)=>{const s=skin(n,(x,z)=>{const e=o.oval?8-Math.hypot(x-7.5,(z-7.5)*1.15):Math.min(x,z-2,15-x,13-z)+1;return e<=0?0:f(e*1.7,(x-7.5)*2,(z-7.5)*2);},{rug:1,shape:o.oval?1:2}),id=model((x,y,z)=>y<2?SK[s].f(x,z):0,{mat:'leaf'});item(n,9,{ids:[id],skin:s,rug:1,mat:'leaf',from:'shop'});return s;};
/* the floor right beside a rug, a little darker: the rug has a thickness */
const SHM=new Map(),shade_=v=>{const c=typeof v==='number'?v:v[0],two=typeof v!=='number'&&v[1]===FB,k=c|two<<9;if(!SHM.has(k)){const p=two?PAL2[c]:PAL[c],h=!two&&HOSTH.has(c)?HOSTH.get(c):p[0]<<16|p[1]<<8|p[2];SHM.set(k,T_(mul(h,.6)));}return SHM.get(k);};
const runOf=(x,y,z,dx,dz,s)=>{let k=0;while(k<7){const X=x+dx*(k+1),Z=z+dz*(k+1),c=inG(X,y,Z)&&COV.get(ci(X,y,Z));if(!c||c[4]!==s)break;k++;}return k;};
const rugAt=(S,a,b,c,d)=>{const w=(a+b+1)*8,h=(c+d+1)*8;return(X,Z)=>{const x=a*16+X+.5-w,z=c*16+Z+.5-h;let e;if(S.shape===1){/* sewn round and round from the middle, so every ring is as wide as the next: straight along the sides, round at the ends. al: how far along the ring, nx nz: which way is out */
    const rx=w-1.6,rz=h-1.6,wide=rx>=rz,u=wide?x:z,v=wide?z:x,r=Math.min(rx,rz),L=Math.max(rx,rz)-r,q=Math.abs(u)-L,d=q>0?Math.hypot(q,v):Math.abs(v);e=r-d;const al=q>0?Math.sign(u||1)*(L+Math.atan2(q,Math.abs(v))*Math.max(d,1)):u,nu=q>0?Math.sign(u)*q/(d||1):0,nv=v/(d||1);if(e<=0)return e>-1.5&&(wide?nu*.5+nv*.8:nv*.5+nu*.8)>.15?-1:0;return S.f2(e,x,z,[al*(v<0?-1:1),wide?nu:nv,wide?nv:nu]);}
  else{const qx=Math.abs(x)-(w-(w>16?6:1)-3),qz=Math.abs(z)-(h-2-3);e=3-(qx>0&&qz>0?Math.hypot(qx,qz):Math.max(qx,qz));}return e<=0?0:S.f2(e,x,z);};};
{const d0=dress;dress=(n,x,y,z)=>{const c=COV.get(ci(x,y,z));if(!c)return d0(n,x,y,z);const own=(SK[c[0]]||0).own||(SK[c[1]]||0).own||(SK[c[2]]||0).own||(SK[c[3]]||0).own,r=SK[c[4]],m=M[n];if(!own&&!(r&&r.shape))return d0(n,x,y,z);
  const l=ROOM?Math.max(1,Math.min(3,y-ROOM.f)):0;if(m.op){const st=DOPEN.get(ci(x,y,z))|0;return derive('Lo'+n+'|'+c.slice(0,4)+'|'+l+'|'+st,n,openGen(m.op,c,l+1e-6,st),{});}if(!m.full)return d0(n,x,y,z);const pn=m.pane;
  let R=null,k='';if(r&&r.shape){const q=[runOf(x,y,z,-1,0,c[4]),runOf(x,y,z,1,0,c[4]),runOf(x,y,z,0,-1,c[4]),runOf(x,y,z,0,1,c[4])];R=rugAt(r,...q);k=q.join('');}
  const S=(s,u,v)=>SK[s].own?SK[s].f(u,v,l):skinAt(s,u,v,l);return derive('Lv'+n+'|'+c+'|'+l+'|'+k,n,(X,Y,Z)=>{if(pn){const q=pn(X,Y,Z);if(q!==undefined)return q;}if(Z===15&&c[3])return S(c[3],X,Y);if(Z===0&&c[2])return S(c[2],X,Y);if(X===0&&c[0])return S(c[0],Z,Y);if(X===15&&c[1])return S(c[1],Z,Y);if(Y===15&&R){const q=R(X,Z);if(q===-1)return shade_(m.gen(X,Y,Z));if(q)return q;}else if(Y===15&&r)return r.f(X,Z,0);return m.gen(X,Y,Z);},{});};}

/* ---------- a shape that is worked out once ---------- */
const vol=(w,h,d,fill)=>{let V=null;return(x,y,z)=>{if(!V){V=new Uint16Array(w*h*d);fill((a,b,c,q)=>{a=Math.round(a);b=Math.round(b);c=Math.round(c);if(a>=0&&b>=0&&c>=0&&a<w&&b<h&&c<d)V[a+w*(c+d*b)]=typeof q==='number'?q:q[0]|q[1]<<8;});}const v=V[x+w*(z+d*y)];return v>255?[v&255,v>>8]:v;};};
/* a crystal: six sides, a point, light on one side */
const crystal=(put,x,y,z,dx,dy,dz,len,r,C)=>{const l=Math.hypot(dx,dy,dz);dx/=l;dy/=l;dz/=l;for(let a=-r-1;a<=r+1;a+=.5)for(let b=-r-1;b<=r+1;b+=.5)for(let t=0;t<=len;t+=.5){const q=t/len,R=r*(q<.12?.75+q*2:q>.68?(1-q)/.32:1);if(Math.max(Math.abs(a),Math.abs(a)*.5+Math.abs(b)*.87)>R+.15)continue;let ux=1-dx*dx,uy=-dx*dy,uz=-dx*dz;const ul=Math.hypot(ux,uy,uz)||1;ux/=ul;uy/=ul;uz/=ul;const vx=dy*uz-dz*uy,vy=dz*ux-dx*uz,vz=dx*uy-dy*ux;put(x+dx*t+ux*a+vx*b,y+dy*t+uy*a+vy*b,z+dz*t+uz*a+vz*b,q>.86?C[3]:a<-r*.25?C[1]:a>r*.4?C[2]:C[0]);}};

/* a cobweb, 16 x 16, its corner at the top left */
const WEB=['###.#####.###.#.','##....#....#....','#.#...#....#....','#..#..#...#.....','#...##....#.....','....##...#......','####..#.#.......','#......##.......','#.....#..#......','#....#....#.....','....#......#....','#####...........','#...............','#...............','................','#...............'],webAt=(u,v)=>u>=0&&v>=0&&u<16&&v<16&&WEB[v|0][u|0]==='#';
/* ---------- the furniture. S: the style's own colours. W wood: light, middle, dark, very dark; t: the line along its edges ---------- */
/* the carving on the head of the bed, half of it, from the middle out */
const CARVE=['##....###...','..#..#...#..','#..#.#.#..##','.##...#.....'],carve=(u,v)=>v>=0&&v<4&&u<12&&CARVE[v][u|0]==='#';
const LOW=['...###...##.','#..#.#..#...','.##..####...'],low=(u,v)=>v>=0&&v<3&&u<12&&LOW[v][u|0]==='#';
const gBed=S=>{const W=S.W,B=S.B,t=S.t||W[0];return(x,y,z)=>{const px=Math.min(x,31-x),u=Math.abs(x-15.5),k=u/13;
  /* the four posts, with a ball on each */
  for(const[z0,h]of[[1,24],[43,12]]){if(px<=2&&Math.abs(z-z0)<=1&&y<h)return y<1?W[3]:px===0||z===z0+1&&px===1?W[1]:y===h-1?t:W[2];const d=Math.hypot(px-1,y-h-1.2,z-z0);if(d<2.1)return y>h+1?t:S.t?S.t2:W[0];}
  if(z<2){const T=22.6-4.6*k*k;if(px<3||y<4||y>T)return 0;if(y>T-1.2)return t;if(y>T-2.4)return W[1];if(z===0)return W[2];return carve(u,Math.round(T-3.4-y))?(S.t||W[0]):y<9?W[3]:W[2];}
  if(z>=43){const T=11.4-2.6*k*k;if(z>44||px<3||y>T||y<2.4+1.8*k*k*-1+1.6)return 0;if(y>T-1.2)return t;if(z===43)return W[2];if(S.glow)return y>3&&y<9&&u<11?(gly(((x-4)/6|0)+3,(x-4)%6,8-y)?S.glow:W[2]):W[2];return low(u,Math.round(T-3.2-y))?(S.t||W[0]):y<5?W[2]:W[1];}
  if(z===2&&px>2&&y>8)return 0;
  if(px<2&&y<9){if(y<4)return 0;if(y<6||px===0&&y<7)return y===6?t:px===0?W[1]:W[2];}
  if(y<4)return 0;if(y===4)return px>1?W[3]:0;
  /* the blanket: puffed up, light in the middle, tucked in at the foot */
  const zz=z-12,ed=Math.pow(u/15.6,6)+Math.pow(Math.max(0,(z-30)/13),6),H=8.4+2.6*(1-Math.min(1,ed));
  if(z>=11){if(y>H+.01||px<1&&y>8)return 0;const side=y<H-1||px<1;if(z<14)return z===11&&y>9?0:side?S.sh[1]:S.sh[0];const e=(u/15)**2+((z-24)/17)**2+(hs(x>>1,3,z>>1)-.5)*.16;
    const row=z>=31&&z<=39;if(row&&S.P){const n=(x+1)/7|0,p=S.P[n%S.P.length],lx=(x+1)%7,lz=z-31;if(p)return side&&px<2?p[1]||p[0]:p[2]&&(lx&1)&&(lz&1)&&((lx+lz)>>1&1)?p[2]:lx===0||lz===0?p[1]||p[0]:p[0];}
    if(S.P&&S.P.one&&z>=24&&z<31&&x>=4&&x<10&&!side){const p=S.P.one;return((x+z)&1)&&(z&1)?p[1]:p[0];}
    if(S.stripeB&&!side&&z>40)return S.stripeB;return side?B[px<1||y<7?2:e>.7?2:1]:e<.36?B[0]:e<.92?B[1]:B[2];}
  if(y<9)return px<1?0:y===8?S.sh[0]:S.sh[1];
  /* two pillows and a small one between them */
  const pl=(cx,rx,cz,rz,P)=>{const a=Math.abs(x-cx)/rx,b=Math.abs(z-cz)/rz,c=(y-9)/3.6,q=a**3+b**3+c*c;return q<1?(S.stripe&&P===S.sp?((x&3)<2?P[0]:P[1]):q>.72&&y<11||a>.8?P[1]:P[0]):0;};
  return pl(15.5,4.6,8,2.6,S.sp||S.sh)||pl(8.2,5.9,6.2,3.8,S.pl)||pl(22.8,5.9,6.2,3.8,S.pl);};};
/* a table by the bed: legs, a drawer, a lip all round the top */
const gSide=S=>{const W=S.N||S.W,t=S.t||W[0];return(x,y,z)=>{const px=Math.min(x,15-x);if(y>11||px<1||z<1||z>13)return 0;if(y===11)return px===1||z===13||z===1?t:hs(x>>2,z,4)>.7?W[1]:W[0];if(y===10)return W[2];if(px<2||z>12)return 0;if(y<3)return(px<4)&&(z<4||z>10)?W[3]:0;
  if(z===12){if(px===2||y===3||y===9)return y===9?W[1]:W[2];if(px===3||y===4||y===8)return W[y===8?0:2];return y===6&&px>6?S.knob:W[1];}return px===2?W[1]:W[2];};};
/* the shade of a lamp: pleats, a wavy hem. L: light, middle, dim */
const shade=(d,a,r,L,n)=>{const s=(a/(Math.PI*2)*n+n)%1;return s<.5?L[0]:s<.8?L[1]:d>r-.7&&s>.88?L[2]:L[1];};
const gLamp=S=>(x,y,z)=>{const dx=x-7.5,dz=z-7.5,d=Math.hypot(dx,dz);if(y<1)return d<3.4?S.lb[1]:0;if(y<2)return d<2.6?S.lb[0]:0;if(y<6)return d<(y===3?1.9:1.2)?S.lb[y&1]:0;if(y>13)return 0;if(y===13)return d<2.2?(S.L===LIT.dim&&d<1.4?WG3:S.L[2]):0;const r=5.3-(y-6)*(y-6)*.05;if(d>=r)return 0;const a=Math.atan2(dz,dx);if(y===6&&((a/(Math.PI*2)*9+9)%1)>.55)return 0;if(y===6&&d<r-1.4)return S.L[0];return shade(d,a,r,S.L,9);};
const gStand=(S,L)=>(x,y,z)=>{const dx=x-7.5,dz=z-7.5,d=Math.hypot(dx,dz);if(y<3)return d<6-y*1.1?(y===0?S.po[2]:d>4.6-y?S.po[0]:S.po[1]):0;if(y<31)return d<1.5?(dx<0?S.po[0]:S.po[1]):0;if(y>43)return 0;const r=7.6-(y-31)*.2-((y-31)**2)*.007;if(d>=r)return 0;const a=Math.atan2(dz,dx);if(y===31&&((a/(Math.PI*2)*10+10)%1)>.55)return 0;if(y>41&&d<r-2)return y===43?0:L[2];if(y<34&&d<r-1.6)return y===32?L[0]:0;return y===43?L[0]:shade(d,a,r,L,10);};
/* the fire: chunky stones, an arch of long ones, a chimney up to the ceiling */
const flame=(F,x,y,z,y0)=>{let b=0;for(const[cx,h]of[[10.5,8],[15.5,11],[20.5,8.5]]){const t=(y-y0)/h;if(t<0||t>=1)continue;const w=(1-t)*(t<.3?1.6+t*4.5:3)+.2,q=Math.hypot(x-cx-Math.sin(t*5+cx)*.7,(z-6)*1.15)/w;if(q<1)b=Math.max(b,q<.42&&t<.7?3:q<.75?2:1);}return b?F[3-b]:0;};
const gHearth=S=>{const R=S.R,F=S.F;return(x,y,z)=>{const u=Math.abs(x-15.5),px=Math.min(x,31-x);
  if(y>=28){if(S.web&&px<6&&z===0&&webAt(px,47-y))return S.web[px+47-y>13?1:0];if(px<6||z>9)return 0;if(y>45&&px>7&&z>2&&z<8)return R[3];const fr=z===9,h=fr?x:z,r=(y-28)/3|0,k=(y-28)%3,o=(r&1)*3;if(k===2||(h+o)%6===5)return R[3];const c=hs((h+o)/6|0,r,fr?21:22);return px===6&&k===1?R[0]:c>.66?R[0]:c<.3?R[2]:R[1];}
  if(y<2)return z>14?0:y===1?(z>11?R[0]:R[1]):R[2];if(z>13)return 0;
  if(y>=26)return z>12&&px<1?0:y===27?(z>11?R[0]:R[1]):R[2];
  if(z>12){const a=Math.hypot(u,(y-14)*1.1);return y>13&&a>=9&&a<12.6?arch(u,x,y):y>23&&u<14?(y===25?R[0]:(x+2)%5===4?R[3]:R[1]):0;}
  const A=y<14?u<9:Math.hypot(u,(y-14)*1.1)<9;if(A&&z>1){const f=flame(F,x,y,z,3);if(z>2&&z<10&&f)return f;if(y<5&&z>3&&z<9&&u<7.4&&((y<4&&(z===5||z===7))||(y===4&&z===6)))return hs(x>>1,y,z)>.75&&S.ember?S.ember:LGD;if(y===2)return hs(x,1,z)>.8&&z>2&&z<10?F[2]:S.soot[0];return 0;}
  if(A&&z)return(y%4===3||(x+(y>>2)*3)%7===6)?S.soot[0]:S.soot[1];if(px<1&&y>22)return 0;const q=y<14?u<11:Math.hypot(u,(y-14)*1.1)<12.6;if(z===12&&q)return y<14?((y-2)%4===3?R[3]:hs(y>>2,x>15?1:0,31)>.5?R[0]:R[1]):arch(u,x,y);
  const h=z===12?x:z,r=(y-2)>>2,k=(y-2)&3,w=7,o=(r&1)*3+(z<12?2:0);if(k===3||(h+o)%w===w-1)return R[3];const c=hs((h+o)/w|0,r,z===12?11:x<16?12:13);return k===2&&c>.3?R[0]:c>.7?R[0]:c<.28?R[2]:R[1];
  function arch(u,x,y){const a=Math.atan2((y-14)*1.1,x-15.5)/Math.PI*9,s=a-Math.floor(a);return s<.2?R[3]:(Math.floor(a)&1)?R[0]:R[1];}};};
/* the plant: long broad leaves out of a round pot */
const gPlant=S=>vol(16,32,16,put=>{const P=S.pt;if(S.web)for(let v=0;v<16;v++)for(let u=0;u<16;u++)if(webAt(u,v))put(u,27-v,0,S.web[u+v>13?1:0]);for(let y=0;y<11;y++)for(let x=0;x<16;x++)for(let z=0;z<16;z++){const d=Math.hypot(x-7.5,z-7.5),r=y>8?5.9:3.4+Math.sin(Math.min(1,y/8)*1.9)*2.1;if(d<r)put(x,y,z,y>8?(d<r-1.6?SOIL[1]:y===10?P[0]:P[1]):y===5&&S.pt2?S.pt2:x<6?P[0]:x>10||y<1?P[2]:P[1]);}
  const G=S.lf;for(let i=0;i<10;i++){const up=i>5,a=i*(up?1.62:1.047)+(up?.5:.2),len=up?6.6:8.6,rise=up?15+(i&1)*2.5:9.5-(i&1)*3.4,dx=Math.cos(a),dz=Math.sin(a);for(let t=0;t<=1;t+=.03){const q=len*t,h=11+rise*(t*1.75-t*t*(up?.75:1.15)),w=.4+(up?2:2.6)*Math.sin(Math.PI*Math.pow(t,1.35));for(let k=-w;k<=w;k+=.5){const m=Math.abs(k)<.45;put(7.5+dx*q-dz*k,h-Math.abs(k)*.35,7.5+dz*q+dx*k,m?G[0]:Math.abs(k)>w-.6&&w>1.4?G[2]:k<0?G[1]:(up||i&1)?G[1]:mid(G));}}}function mid(G){return G[3]||G[1];}});
/* the desk: boards, three drawers on one side */
const gDesk=S=>{const W=S.K||S.W,t=S.t||W[0];return(x,y,z)=>{const px=Math.min(x,31-x);if(y>12)return 0;if(y===12)return S.t&&(px===0||z===0||z===15)?t:z%5===4?W[2]:hs(x>>3,z/5|0,5)>.6?W[0]:hs(x>>2,z,6)>.8?W[2]:W[1];if(y===11)return z===15||px===0?(z===15&&!S.t?W[0]:W[2]):W[2];if(px<1||z<1||z>14)return 0;
  if(S.glow&&y===8&&z===14&&hs(x>>1,2,9)>.7)return S.glow;if(y>8)return px<2||z>12||z<2?W[2]:0;if(x>=2&&x<13&&z>1&&z<14&&y>1){if(z===13){const v=(y-2)%4;return x===2||x===12||v===3?W[3]:v===1&&x===7?S.knob:v===2?W[0]:W[1];}return x===2||x===12?W[1]:y<3?W[3]:W[2];}
  return(px>=1&&px<=2)&&(z<=2||z>=13)?(y<1&&S.t?t:W[2]):0;};};
/* the chair at it: a round top rail, thin bars, a cushion */
const gSeat=S=>{const W=S.K||S.W,t=S.t||W[0];return(x,y,z)=>{const px=Math.min(x,15-x),u=Math.abs(x-7.5);if(px<2)return 0;if(y<7){if(px<4&&(z>=2&&z<=3||z>=12&&z<=13))return y<1?W[3]:W[2];return y===3&&px===2&&z>3&&z<12||y===3&&z===12?W[3]:0;}
  if(z<4&&z>1){if(y>22)return 0;if(px<4)return y>21?0:y>20&&px<3?0:px===2?W[1]:W[2];if(y>=20-(u>4?1:0)&&y<=22-(u>4.4?1:0))return y>=21?t:W[1];if(y===13||y===14)return y===14?W[0]:W[2];if(S.solid&&y>8&&y<21)return z===3&&S.glow&&(gly(4,x-6,19-y)||gly(1,x-6,12-y))?S.glow:W[1];return y>7&&(u<1||u>2&&u<3.9)?(z===2?W[2]:W[1]):y===7?W[2]:0;}
  if(z<2||z>13)return 0;if(y===7)return z===13||px===2?W[1]:W[2];if(y===8)return px>2&&z<13&&z>3?S.cu[1]:z<13?W[0]:0;return y===9&&px>3&&z>4&&z<12?S.cu[0]:0;};};
/* the round armchair: a thick back that runs down into the arms */
const gArm=S=>{const A=S.A,t=S.At,hb=S.back||20;return(x,y,z)=>{const u=Math.abs(x-15.5),zz=z-1;if(u>14||zz<0||zz>27)return 0;const R=9,qx=u-(14-R),qz=R-zz;let e=qx>0&&qz>0?R-Math.hypot(qx,qz):Math.min(14-u,zz);const f=27-zz;if(e<0)return 0;if(f<1&&u>13)return 0;
  if(y<2)return(e>1&&e<4.5&&(f>1&&f<5||zz<7&&zz>1)&&u>5)?(t||LGD):0;const TH=5.2,wall=e<TH,k=zz<8?0:zz>17?1:(zz-8)/9,s=k*k*(3-2*k),top=hb+(12.6-hb)*s-(e<1?1.6:e<2?.5:0)-(wall&&e>TH-1?.8:0)-(S.crest&&zz<6?Math.min(3,(u/6)**2*.8):0);
  if(wall&&!(f<1&&e>TH)){if(y>top)return 0;if(S.web&&f<1.01&&x<15&&webAt(x-2,y*1.3|0))return S.web[0];const roll=y>top-1.2;if(t&&e<1.6&&y>top-1.4)return t;if(f<1.01&&u>8){const d=Math.hypot(u-11.4,y-8.6);if(d<2.9)return t&&d>1.7?t:d<1?A[3]:A[0];}
    if(roll)return e<TH-1.5?A[0]:A[1];if(e>=TH-1.2)return y>top-3?A[1]:A[3];if(y<5)return y===4?A[3]:t&&f<1.01?A[2]:A[2];return zz<7&&u<9&&y%6===0&&e<1?A[2]:y>top-4?A[1]:e<1&&x>15?A[2]:A[1];}
  /* the seat */
  if(y>9||f<1)return y<6&&f<1?(t&&y===5?t:A[2]):0;if(y===9)return f<2.2?A[0]:u>7.6||e<TH+1?A[2]:hs(x>>2,1,z>>2)>.75?A[0]:A[1];if(y===6)return A[3];if(y<6){if(t&&f<2.01&&y>2){const g=(u*1.0)%8;return y===4&&g>1&&g<4||y===3&&(g<1.4||g>4&&g<6)?t:A[2];}return A[2];}return f<2.2?A[1]:A[2];};};
/* the wardrobe: two doors, a curved top */
const gWard=S=>{const W=S.W,t=S.t||W[0];return(x,y,z)=>{const px=Math.min(x,31-x),u=Math.abs(x-15.5),T=40.4-3.8*(u/15.5)**2;if(z>13||y>T)return 0;if(y<3)return px<4&&(z<4||z>10)?W[3]:0;if(y>35){if(z>12&&y<37)return px<0?0:t;if(y>T-1.3)return t;if(z>12)return 0;return z===12&&carve(u,Math.round(T-2.6-y))?(S.t||W[0]):W[2];}
  if(px<1||z>12)return 0;if(y===35||y===3)return W[z>10?0:2];if(z<12)return px===1?W[y%9===0?2:1]:W[2];const v=15.5-u,d=px-1;if(u<1)return W[3];if(d===0)return W[2];if((d===12||d===13)&&y>17&&y<22)return d===12?S.knob:W[1];const pn=(a,b)=>d>=3&&d<=11&&y>=a&&y<=b?(y===b||d===3?W[3]:y===a||d===11?W[0]:null):undefined;
  for(const[a,b]of[[6,16],[20,32]]){const q=pn(a,b);if(q)return q;if(q===null){if(b===32&&low(Math.abs(d-7),30-y))return S.glow||S.t||W[0];return W[2];}}return hs(x>>1,y>>3,4)>.8?W[0]:W[1];};};
/* the tall window: a dark night with rain running down it */
const gPane=S=>{const f=S.wf;return(x,y,z)=>{const px=Math.min(x,15-x),py=Math.min(y-1,30-y);if(z>1||px<1||py<0||px+py<2)return 0;const e=Math.min(px-1,py);if(e>1)return z?0:e===2?(x<8||y>20?mulT(f):RAIN):RAIN;return z?(e===0?f[1]:f[0]):f[2];};function mulT(f){return f[2];}};
/* the old computer */
const gPC=S=>{const C=S.pc,Q=S.scr;return on=>(x,y,z)=>{if(y===0&&z>10&&z<15){if(x<11&&x>0)return z===14||x===1?C[1]:C[0];return x>11&&x<14&&z<14?C[0]:0;}if(y===1&&z>10&&z<14&&x>0&&x<11)return(x+z)&1?C[0]:C[1];if(x<1||x>12||z>9||z<1)return 0;const px=Math.min(x-1,12-x);
  if(y<2)return px>1&&z>2&&z<8?C[y?2:1]:0;const ins=z<4?2:z<6?1:0;if(y>13-ins||px<ins)return 0;if(y===13&&px<2)return 0;if(z===9){if(px<1||y<3||y>12)return y>11?C[0]:C[1];const e=Math.min(px-1,y-3,12-y);if(e<1)return px===1&&y>4||y===12?C[2]:C[1];return on?on(x-3,y-4):y===10&&x<6&&x>2?Q[1]:x===3&&y>8?Q[1]:hs(x,y,3)>.9&&S.scrt?S.scrt:Q[0];}return y===13-ins?((x&1)&&z>2&&z<8?C[2]:C[0]):px===ins?C[1]:C[2];};};

/* ---------- the styles ---------- */
const FIRE_=[FIRE1,FIRE2,FIRE3],GFIRE=[Tg(0xd8ffd0,0x9cb89a),Tg(0x55f07a,0x74907c),Tg(0x1fae54,0x4c6458)],BFIRE=[Tg(0xe6fdff,0xb4dcec),Tg(0x63d4fb,0x4c86b8),Tg(0x2b86e0,0x2c5a94)];
const WGL=Tg(0xfff3c4,0xe8d5a6),WG2=Tg(0xffe39a,0xd9bf88),WG3=Tg(0xf2bd72,0xb99566);
const ring=(...p)=>{const R=p[0],m=p.slice(1);return(e,x,z)=>{const q=e|0;if(q<2)return q?m[0]:m[2];const k=(q-2)%4,b=Math.sin(Math.atan2(z*1.3,x)*(8+q)+q)>.8;if(e>R)return k<1?m[2]:m[1];return k===0?m[2]:k===2?m[1]:b?m[3]||m[1]:m[0];};};
/* A BRAIDED RUG (Chris, 23 Dec 2026: "make the rug look realistic"), like his own: ropes of plaited cloth, four pixels thick, sewn together in rings. Each rope is round (light on the side towards the window, dark in the seam),
   the plait shows as slanting stitches along it, and every second rope is plaited out of two colours. B: the ropes from the edge inwards */
const braid=B=>{const M_=B.map(h=>[T_(mul(h,.5)),T_(mul(h,.76)),T_(h),T_(mul(h,1.2))]);return(e,x,z,g)=>{const l=Math.hypot(x,z)||1,[al,nx,nz]=g||[Math.atan2(z,x)*7,x/l,z/l],i=Math.floor(e/4),q=e-i*4,s=Math.floor(al+q*1.25+i*2.5+400),k=((s%5)+5)%5,n=Math.floor(s/5),c=M_[(i&1)&&(n&1)?(i+2)%B.length:i%B.length];
  if(q<.85)return c[0];if(k===0)return q>3?c[0]:c[1];const up=-(nx*.45+nz*.9)*(q<2.4?1:-1),f=hs(Math.floor(al),i,n);return up>.25?(q>1.6&&q<3.1||f>.8?c[2]:c[3]):up<-.25?(k===1&&f>.4?c[2]:c[1]):k<3?c[3]:c[2];};};
/* a coir mat: stiff ribs, a bound edge */
const coir=(a,b,c)=>(e,x,z)=>e<1?c:e<2?(((x|0)+(z|0)&1)?b:c):e<3?c:((z|0)&1)?(hs(x|0,3,z|0)>.75?c:b):hs(x>>1,1,z|0)>.8?b:a;
const weave=(a,b,c)=>(e,x,z)=>e<1?c:e<2?b:hs(x|0,1,z|0)>.72?b:((x|0)+(z|0)*2)%5===0?b:a;
const S0={
 Classic:{W:[0xb9692f,0x93401f,0x74272c,0x4d1430],N:[0xd58336,0xa94f24,0x82301f,0x59202a],K:[0xb65a26,0x9c461e,0x7c321f,0x4f1a2a],knob:0xf2b04a,sh:[0xfde2b4,0xd9a873],pl:[0xfcd8ab,0xd99a68],B:[0xfadc9f,0xe9c384,0xb98a58],P:[[0x9c4a86,0x7c3470],[0x7fa860,0x5c8248],[0xe8816f,0xc45a50],[0xa9c4bd,0x7a9a98,0xe6f0e0],[0xc04a5a,0x93304a]],one:[0xf0a9b4,0xd97a92],
  L:'warm',lb:[0xd58336,0x93401f],Fl:[0xb4ee92,0x82cd78,0x4e8a58],po:[0xb06a35,0x7d452c,0x5a2a30],lf:[0x9ad03a,0x5d9f2c,0x2c6a20],pt:[0xb8503a,0x8e2c2a,0x5e1828],pt2:0xd97a4a,R:[0xc4582a,0x99371d,0x6f1f1a,0x47121f],br:[0x6a2f24,0xb5652f,0x7a5a2a,0xd3a468,0x8a4426,0xb5652f],ru:[0xa8652e,0x8a5028,0x5f3324,0x74422a],mt:[0x5a8a5c,0x46704a,0x33553c],A:[0xc06a3a,0x96371f,0x6f1d1c,0x4a0a22],cu:[0x93722c,0x6f5420],
  pap:[0x4f8045,0x176841,0x15503f,0x124a3d,0x38763f,0x0f553a,0x0a3a3c,0x072e36],rail:[0xb95f33,0x984a2e,0x5c2830],wn:[0x9c5030,0x8a4029,0x4f2030],fl:[0xb0683f,0xb9724a,0x7e4032,0xc98452],wf:[0xa3523a,0x7c2f35,0x4d1a30]},
 Eggshell:{W:[0xf6dcaf,0xdcb088,0xb8866a,0x865a55],N:[0xfde7c0,0xefc79c,0xc4957a,0x8a5a58],K:[0xf7dfb8,0xecc9a2,0xc99c7c,0x86585a],knob:0xfff6da,sh:[0xfffbe6,0xe6cda4],pl:[0xfff8dc,0xe9c9a0],B:[0xfffadb,0xf8ebc2,0xdcbd90],P:[[0xefe6c4,0xd9c8a0],[0xe9bfa0,0xcf9d80],[0xf7e7cc,0xdcc4a0],[0xf3d6bb,0xd9b392,0xfff6e0],[0xe6ddb8,0xc9b98e]],one:[0xe2e6c8,0xf3f1da],
  L:'warm',lb:[0xf3d3a4,0xb98a6c],Fl:[0xfffbe4,0xf6e4c6,0xd6b697],po:[0xf6d9b0,0xb98f76,0x91665c],lf:[0xb4dc5a,0x63a532,0x2f7420],pt:[0xfdf2d2,0xe3cfae,0xb08f72],R:[0xfff6e4,0xefd6b6,0xd2ae90,0xa87a64],br:[0xc79f80,0xf6e6cc,0xdcbc9c,0xfff6e4,0xcfae8e,0xf6e6cc],ru:[0xfff6e4,0xf6dfc0,0xe2bd9c,0xecd0b0],mt:[0xfff3dc,0xf3dcc0,0xdcbc9c],A:[0xfbf5e6,0xe9dcc2,0xcdb698,0xa88f7a],cu:[0xf6edcf,0xdcc9a4],
  pap:[0xeadbbb,0xfaf0d6,0xfffcf2,0xfffcf2,0xf6ebcf,0xf4ebd2,0xd8d0af,0xcfc9a5],rail:[0xfce0bc,0xeac39c,0xb98a72],wn:[0xf6d6ae,0xecc59c,0xc39a7e],fl:[0xe6c29e,0xeccca8,0xc89a82,0xf4dab4],wf:[0xf3cba4,0xc08f78,0x8c5a55]},
 Candy:{W:[0xfcf1ef,0xecccd4,0xcd9fb0,0x99607f],N:[0xfff5f2,0xf4dcdf,0xd2a6b6,0x9a5f7c],K:[0xfff2f2,0xfbe3e6,0xd8b0c0,0x935678],knob:0xf0a88a,sh:[0xfde9ea,0xf0b8c8],pl:[0xeaffe4,0xb2ddb4],B:[0xffd2dc,0xffa9c2,0xe27a9e],P:[[0xbfe6c4,0x93c4a4],[0x8fdca0,0x62b282],[0xff9fae,0xe06f8c],[0x9ed8c4,0x6cb0a0,0xe6fff0],[0xf07f94,0xc85a7c]],one:[0xf0c8e4,0xc88ac0],
  L:'mint',lb:[0xf6b184,0xc97a62],Fl:[0xb8f8ae,0x8ddb9c,0x5aa07e],po:[0xfbdcdf,0xcf98a4,0xa87084],lf:[0xf4fbe2,0xc6ecc0,0x86b892,0xaadcae],pt:[0xc4fbd6,0x92d8b4,0x62a392],R:[0xffe4e2,0xf6bcc0,0xdc96a4,0xb0707e],br:[0x8fd0aa,0xf7dfe5,0xaee8c4,0xf0b4c4,0xb2ecc8,0xf7e2e6],ru:[0xb2ecc8,0xa2dcb8,0xf7e2e6,0xf7e2e6],mt:[0xa4e2b8,0x86cba2,0xbff6d2],A:[0xbcf8ce,0x98dcb0,0x7cbc9c,0x5c958c],cu:[0xaee6bc,0x86c4a0],
  pap:[0xb4e6c0,0xe0b0bc,0xff9cb8,0xff9cb8,0xb6e2bc,0xf0a2b6,0x93b89c,0x86ab92],rail:[0xfff2f1,0xf4d8dc,0xb88398],wn:[0xfdeeee,0xf6dfe3,0xdcb0be],fl:[0xf6d6da,0xfadfe0,0xd8a4b2,0xffeef0],wf:[0xf6bcc4,0xc27e94,0x86506c]},
 Midnight:{W:[0xb05a22,0x842c1c,0x551626,0x350f2c],N:[0xca7626,0x9a4a1c,0x6e2c18,0x481420],K:[0x8a3d26,0x6c281e,0x4e1a22,0x33101e],knob:0xf0a84a,sh:[0x5b5664,0x3a3848],pl:[0x5f5454,0x3b3540],B:[0x3f3e50,0x2e2d3e,0x1e1f30],P:[[0x44546a,0x303c52],[0x4e4444,0x3a3238],[0x545a7c,0x3e4462],[0x2f3a52,0x232a40,0x6d7a96],[0x46566e,0x303c54]],one:[0x6c7180,0x565a6c],
  L:'dim',lb:[0xd98a34,0x8e4a20],Fl:[0x70748c,0x50526c,0x34344e],po:[0x755042,0x4a3434,0x2c2632],lf:[0x92c432,0x3f8a20,0x1c5c24],pt:[0x34406a,0x222a4a,0x14182e],R:[0x74656a,0x524a54,0x393442,0x201c2c],br:[0x23243c,0x3e4262,0x2c2e48,0x646c9c,0x2a2b42,0x44486c],ru:[0x383a54,0x2a2b42,0x191a2c,0x1f2034],mt:[0x232a44,0x1a2036,0x12162a],A:[0x4a4c66,0x323450,0x23243c,0x16172a],cu:[0x4e4030,0x382e28],
  pap:[0x3a3c5a,0x1a2048,0x0f1138,0x0d0f36,0x24284e,0x101238,0x1c1c34,0x18182e],rail:[0x565666,0x3e3e4e,0x232332],wn:[0x3c3c4c,0x303040,0x1c1c2a],fl:[0x503230,0x5a3936,0x341c24,0x674640],wf:[0x8e4a32,0x5e2830,0x34142a]},
 Royal:{W:[0x8a2a34,0x63182c,0x440c30,0x2c0830],t:0xffbe32,t2:0xc77f22,N:[0xc85f22,0x9a3a1c,0x702438,0x4c1428],K:[0x94302a,0x7a2422,0x5a1a24,0x38102a],knob:0xffe07a,sh:[0xffcf52,0xd6922c],pl:[0xffd05a,0xd98f34],B:[0x6a2c90,0x4f1a74,0x34104f],P:[[0x5a2484,0x40145f],[0xf0b41c,0xc07c12],[0x3a1260,0x2a0a48],[0xc07c12,0x9a5c10,0xffd860],[0x3a1260,0x2a0a48]],one:[0x8a50a8,0x6c348c],
  L:'plum',lb:[0xffb62c,0xc26a1c],Fl:[0xb04c96,0x84307e,0x561c64],po:[0xffd04a,0xf09a28,0xb0541c],lf:[0x5a9464,0x2f6a52,0x1a3c40],pt:[0x4c2a50,0x301838,0x1c0c2a],pt2:0xd98a30,R:[0xc8561c,0x96341a,0x6a1c1e,0x401022],br:[0x4a1468,0xc48a3a,0x5c1c78,0x7a34a0,0xb87a34,0x5c1c78],ru:[0x5c1c78,0x451260,0xb87a34,0x8a5630],mt:[0x4c1a68,0x3a1054,0xd9962e],A:[0x6c30a0,0x4c1c7c,0x340e5c,0x22083f],At:0xf0b030,back:25,crest:1,cu:[0x6e2c8e,0x501c6c],
  pap:[0xd08c3c,0x8a5040,0x451466,0x3c0f60,0xb4723c,0x5c2452,0x3c0a50,0x30064a],rail:[0xa8462c,0x84302c,0x4c1830],wn:[0x903a30,0x70282e,0x40142e],fl:[0x583020,0x663a28,0x34181e,0x74462c],wf:[0xb05238,0x742c34,0x401434]},
 Haunted:{W:[0x7c5474,0x5c3a5c,0x412844,0x2a1836],N:[0x74886a,0x56585c,0x46384e,0x2e2038],K:[0x78587c,0x5e4262,0x47304e,0x2f1e3a],knob:0xc8f0c0,sh:[0xb4a8b8,0x84748c],pl:[0xc0c8bc,0x8a8490],B:[0xa898b4,0x86749a,0x5c4a70],P:[[0x77627e,0x5a4866],[0x74907e,0x546c62],[0x8a5c84,0x684264],[0x8498a0,0x647884,0xb8c8cc],[0x5e4c70,0x463858]],one:[0x9c7ca8,0x7e6090],
  L:'green',lb:[0x84a880,0x4c6454],Fl:[0xa0c09a,0x74907c,0x4c6458],po:[0x748076,0x4a5a5a,0x323e44],lf:[0x7a6478,0x503a56,0x33263e],pt:[0x7c6278,0x5a4260,0x3c2a48],R:[0x66747a,0x46525c,0x323c48,0x1c2230],br:[0x46304f,0x7c5684,0x5a4262,0x8c9c78,0x503a5c,0x7c5684],ru:[0x7c5684,0x5f4268,0x3d2a48,0x4a3454],mt:[0x6c4a76,0x583a60,0x442c4c],A:[0x7e6c8c,0x5a4866,0x40324e,0x2a1e38],cu:[0x6a5a48,0x4e4238],
  pap:[0x56584e,0x3e3850,0x4c3c60,0x483a5c,0x565c50,0x44364c,0x241c38,0x1c142e],rail:[0x74607a,0x58465e,0x3a2a44],wn:[0x5c4a60,0x4a384e,0x33243c],fl:[0x6a4c60,0x745668,0x493248,0x826676],wf:[0x6e4a70,0x4c3052,0x2e1a38],pc:[0xa8c4a8,0x7c9484,0x4c5c5c],scr:[0x24123c,0x6cc88a],F:'g',web:[0x9c94ac,0x746c8a]},
 Temple:{W:[0x66c6ee,0x3a86b8,0x2a6496,0x1a4272],N:[0x74cbee,0x4a94c4,0x336f9e,0x20487a],K:[0x64b0d8,0x4386b4,0x306898,0x1c4470],knob:0xd8fbff,sh:[0xd6c4b4,0xa08c84],pl:[0x9a2440,0x62102c],B:[0x92102e,0x760828,0x520424],P:0,
  L:'crystal',lb:[0x4a94c4,0x2a6496],Fl:[0x9fe9fd,0x5cb8ec,0x2b7cc4],po:[0x6cc4e8,0x4386b4,0x28608e],lf:0,pt:[0x5cb4e0,0x2f6ea8,0x1c4678],R:[0x4a92c8,0x2a689e,0x1c4c7c,0x0f2c54],ru:[0x8a2038,0x6c0a2a,0x9c3044,0x7c1832],mt:[0x7c1430,0x640a28,0x94283c],A:[0xb03c4c,0x8a1c34,0x660c2a,0x420424],cu:[0x3a86b8,0x2a6496],solid:1,
  st:[0x82aeea,0xa0d4fa,0x4674ac,0x2e5a90,0xa4f8ff,0x4c8a54,0x74b066],fl:[0x90c0f4,0x9ccaf8,0x6a98d0,0xb8e4ff],wf:[0x5a9ccc,0x326a9c,0x1a3c68],pc:[0xb8c4d8,0x8494b0,0x545e80],scr:[0x10304c,0x5cf0e0],F:'b'},
 Captain:{W:[0x9a5a34,0x6c3426,0x471e28,0x2c1028],N:[0x6a4a34,0x4a3226,0x33222a,0x201420],K:[0x8c5232,0x6a3828,0x4a2428,0x2f1426],knob:0xf0c050,sh:[0xf0d2a4,0xc09c80],pl:[0xf2d6a8,0xc49e84],sp:[0xe2ddd0,0x6a7c9a],stripe:1,B:[0x3c426a,0x2f3458,0x1f2342],P:0,
  L:'lantern',lb:[0xf0b840,0xa86a28],Fl:0,po:[0x9a6038,0x6e4028,0x46242a],lf:0,pt:[0x9a6038,0x6e4028,0x46242a],R:[0x4c4a58,0x363440,0x26242e,0x181620],br:[0x5a3630,0xa8744a,0x7a4a34,0xcfa878,0x6a4030,0xa8744a],ru:[0x9a643c,0x7a4a34,0x4c2e2c,0x5e3a30],mt:[0x54525e,0x403e4c,0x302c3a],A:[0xa84430,0x7a2226,0x520f28,0x340624],At:0xe0a83a,cu:[0x70502e,0x4e3824],
  sp_:[0x1c3056,0x2c4672,0x0f1a38,0x3a5682],fl:[0x20304e,0x2a3c5c,0x10172e,0x344a6c],wf:[0x8c5434,0x5c3028,0x341a28],pc:[0xe2b04a,0xb07a34,0x74482c],scr:[0x2a1a44,0xc8b4e0]}};

/* every lamp shade that is lit: its own colours, and what they are switched off */
const LIT={warm:[WGL,WG2,WG3],mint:[GFIRE[0],Tg(0xa2f2a0,0x82c48c),Tg(0x6cc890,0x5c9c7c)],plum:[Tg(0xd07ad0,0x96468e),Tg(0xa650b0,0x74307a),Tg(0x7a3490,0x541e60)],green:GFIRE,dim:[Tg(0x7c7478,0x5a5358)]};
const CRY=[BFIRE[1],Tg(0xaaf0ff,0x7cb4d8),BFIRE[2],BFIRE[0]],RUNE=CRY[1];
/* the big pictures first, then every other colour that is wanted, shared out */
const BIG={};for(const n in S0){const q=S0[n];BIG[n]=[q.st?stoneT(q.st):q.sp_?shipT(q.sp_):paperT(q.pap,q.rail,q.wn),boardsT(q.fl,n.length*3+n.charCodeAt(1))];}
const RAIN=paintT(0,(u,v)=>{const g=mixc(0x1c3a80,0x1e5274,Math.min(1,(v&31)/34)),a=(u*2+v)%23,k=hs((u*2+v)/23|0,v>>3,5);return a<1&&k>.45?0x86aee0:a<2&&k>.75?0x4672b4:hs(u,v>>1,2)>.93?mixc(g,0x6f9cd0,.35):hs(u>>1,v>>2,9)>.75?mul(g,.88):g;},0x1c3a80);
const GLASS3=window.GLASS3=[RAIN.slice()];/* the colours of the glass: his pictures show the night outside, so by day the same glass shows a day sky (view3d.js) */
const ODD=[0x2a0f18,0x5c2018,0x14301f,0x1d4a30,0x0a2444,0x123c66,0xe3dccb,0xb9ac9c,0x7c6d78,0x2a2346,0xb9b4d6,0x33489a,0x3f5cb4,0x1f4a80,0x2f6ca0,0x9ccbe8,0xfdfde8,0xf0e2c0,0xd9c39c,0xb0946e,0xd9cba8,0x8cc4dc,0xc8eef8,0x4aa8dc,0x86d4ee,0xe8d49a,0x9ab06a,0xf4e8c4,0xd84040,0xa88c50,0x76603c,0x4a3a34,0x2c2440,0x3a3054,0x1c1630,0xb4b8a4,0x86907e,0x4c2c54,0x34203e,0x15101f,0x9c8c98,0xc9c4d8,0x8f88a4,0x4c8a54,0x3c7048,0x78b468,0x5a5358,0x544747,0x3c3034,0x5e585e,0x413c46];
{for(let i=1;i<PAL.length;i++)if(!TX[i]&&!PAL[i][3])REPS[0].push([PAL[i],i]);PAL2.forEach((c,i)=>{if(i&&i<256&&!c[3]&&!TX2[i])REPS[0].push([c,[i,FB]]);});
 const F_=[...ODD],V_=[];for(const n in S0)for(const k in S0[n]){const v=S0[n][k];if(['pap','rail','wn','fl','st','sp_','L','F','br'].includes(k)||typeof v==='string'||!v||v<256||k==='Fl'&&n!=='Temple')continue;(k==='W'||k==='N'||k==='K'?V_:F_).push(...[v].flat(3).filter(c=>c>255));}
 for(const[,o]of OFFC)if(o)F_.push(o);mixHues(V_,1,52);mixHues(F_,0,109);for(const[k,o]of OFFC)OFFC.set(k,o?T_(o):0);}
const SOOT=Ts(0x2a0f18,0x5c2018),PCB=Ts(0xe3dccb,0xb9ac9c,0x7c6d78),SCR=Ts(0x2a2346,0xb9b4d6);LIT.dim.push(...Ts(0x5e585e,0x413c46));

/* put them all in their drawers */
for(const[n,q]of Object.entries(S0)){const S={n};for(const k in q){const v=q[k];S[k]=k==='P'?(v?Object.assign(v.map(p=>Ts(...p)),{one:Ts(...q.one)}):0):k==='W'||k==='N'||k==='K'?Tw(...v):Array.isArray(v)&&!['pap','rail','wn','fl','st','sp_','br'].includes(k)?Ts(...v):['t','t2','knob','At','pt2'].includes(k)?T_(v):v;}
  S.L=LIT[q.L]||0;S.F=q.F==='g'?GFIRE:q.F==='b'?BFIRE:FIRE_;S.soot=q.F==='g'?Ts(0x14301f,0x1d4a30):q.F==='b'?Ts(0x0a2444,0x123c66):SOOT;S.pc=S.pc||PCB;S.scr=S.scr||SCR;S.glow=n==='Temple'?RUNE:0;const col=(a,b)=>q.F==='g'?a:b;
  const nm=s=>n+' '+s,mt=n==='Temple'?'stone':'wood',R={S,n},hue_=q.F==='g'?[4]:q.F==='b'?[1]:[];   /* hue_: the light of a green or a blue one (view3d.js) */
  R.wall=wallS(nm(n==='Temple'||n==='Captain'?'walls':'wallpaper'),BIG[n][0]);
  const ft=BIG[n][1];floorB(nm('floor'),()=>ft,mt,near(q.fl[2]));
  const br=q.br&&braid(q.br);R.rug=rugS(nm('rug'),br||ring(99,...S.ru),{oval:1});SK[R.rug].f2=br||(n==='Temple'?(()=>{const C=[0x520818,0x7a1428,0x98263c,0xb84a54,0xd89a78].map(h=>T_(h));return(e,x,z)=>{const w=((Math.floor(x)+Math.floor(z)*2)%4+4)%4,k=hs(x>>1,z|0,4);return e<1?C[0]:e<2?C[1]:e<3?(w<2?C[4]:C[3]):e<4?C[0]:e>7&&e<8?(w<2?C[3]:C[2]):w===0?C[0]:k>.86?C[3]:e<8?C[2]:C[1];};})():ring(99,...S.ru));
  R.mat=rugS(nm('mat'),coir(...S.mt),{});SK[R.mat].f2=coir(...S.mt);
  multi(nm('bed'),12,slab3(2,2,3,gBed(S)),{mat:mt},{step:2});
  four(nm('bedside table'),12,'shop',gSide(S),{mat:mt,top:12});
  multi(nm('wardrobe'),12,slab3(2,3,1,gWard(S)),{mat:mt},{step:2});
  multi(nm('desk'),10,slab3(2,1,1,gDesk(S)),{mat:mt,top:13},{step:2});
  multi(nm('desk chair'),10,slab3(1,2,1,gSeat(S)),{mat:mt});
  multi(nm('armchair'),10,slab3(2,2,2,gArm(S),()=>({armc:1})),{mat:'leaf'},{step:2});
  if(n==='Captain'){
    /* the ship's stove, the lanterns */
    const I=S.R,brass=S.lb;multi('Captain stove',10,slab3(2,3,1,(x,y,z)=>{const u=Math.abs(x-15.5),px=Math.min(x,31-x),zz=z-7;if(y>=22){const d=Math.hypot(x-15.5,z-6);if(y<24)return d<4.6?I[1]:0;const c=y===34||y===35||y>45;return d<(c?3.6:2.9)?(c?I[0]:x<14?I[0]:x>17?I[2]:I[1]):0;}
      if(y>=19)return u<14.5&&Math.abs(zz)<7&&(u/14.5)**4+(zz/7)**4<1?(y===21?(u>12||z>12?I[0]:I[1]):I[2]):0;if(y<4){const k=(4-y)*.5;return Math.abs(u-10-k)<1.3&&Math.abs(Math.abs(zz)-4.4)<1.3?(y<1?I[0]:I[2]):0;}
      const r=12.6+Math.sin((y-4)/15*Math.PI)*1.3;if((u/r)**4+(zz/6.2)**4>1)return 0;if(z>=12&&u<9&&y>6&&y<17){const e=Math.min(8.5-u,y-7,16-y);if(e<1)return e<.6&&u>7&&(y<8||y>15)?I[1]:I[0];if(z>11)return 0;}
      if(z>3&&u<8&&y>7&&y<16){const f=flame(FIRE_,x,y,z-1,8);if(f&&z<12)return f;if(z>4)return y===8?FIRE3:0;}return y===5||y===18?I[0]:z===13&&y===4?I[2]:u>r-1.4?I[2]:I[1];},(a,b)=>a===0&&b===0?{light:[16,11,18,100],fireC:[16,10,9,.8,'w',4]}:null),{mat:'metal'},{step:2});
    const lan=(x,y,z,o)=>{const dx=x-7.5,dz=z-7.5,d=Math.hypot(dx,dz);y-=o;if(y<0)return 0;if(y<1)return d<4.8?brass[1]:0;if(y<2)return d<4.3?brass[0]:0;if(y<9){const p=Math.abs(Math.abs(dx)-2.6)<.7&&Math.abs(Math.abs(dz)-2.6)<.7;return p?brass[y&1]:d<3.2?(y<5&&d<1.6?WGL:y>6?WG3:WG2):0;}if(y<10)return d<4.9?brass[0]:0;if(y<11)return d<3.7?brass[1]:0;if(y<12)return d<2.4?brass[0]:0;const r=Math.hypot(dx,y-13.8);return Math.abs(dz)<1&&r<2.4&&r>1.1?brass[0]:0;};
    small('Captain lantern',(x,y,z)=>lan(x,y,z,0),{light:[8,6,8,72],mat:'metal'});
    multi('Captain floor lantern',10,slab3(1,3,1,(x,y,z)=>{const d=Math.hypot(x-7.5,z-7.5),P=S.po;if(y<3)return d<6-y*1.2?(y===0?P[2]:P[y===2?0:1]):0;if(y<25)return d<1.5?(x<8?P[0]:P[1]):0;if(y<27)return d<3.4?P[0]:0;const q=lan(x,y,z,27);if(q)return q;if(z===2||z===3)return(x===7||x===8)&&y<46?P[1]:0;return(x===7||x===8)&&(y===45||y===44)&&z>2&&z<9?P[0]:(y===43||y===42)&&d<1?brass[1]:y===26&&z<8&&(x===7||x===8)?P[1]:0;},(a,b)=>b===2?{light:[8,2,8,100]}:null),{mat:'metal'});
  }else if(n==='Temple'){
    small('Temple lamp',vol(16,16,16,put=>{for(let x=0;x<16;x++)for(let z=0;z<16;z++){const d=Math.hypot(x-7.5,z-7.5);if(d<4)put(x,0,z,S.lb[1]);if(d<3.2)put(x,1,z,S.lb[0]);if(d<2.2)put(x,2,z,S.lb[1]);}crystal(put,7.5,2,7.5,0,1,0,13,2.5,CRY);crystal(put,5.2,2,8,-.35,1,.1,8,1.6,CRY);crystal(put,10,2,7,.4,1,0,8.5,1.6,CRY);crystal(put,7.5,2,10,.05,1,.45,6,1.4,CRY);}),{light:[8,9,8,70,1],mat:'glass'});
    multi('Temple floor lamp',10,slab3(1,3,1,vol(16,48,16,put=>{const P=S.po;for(let y=0;y<32;y++)for(let x=0;x<16;x++)for(let z=0;z<16;z++){const dx=Math.abs(x-7.5),dz=Math.abs(z-7.5),d=Math.hypot(dx,dz);if(y<4){if(d<6.6-(y>1?1.4:0))put(x,y,z,y===3||y===1?P[0]:P[1]);}else if(y<25){const nk=y===7||y===21;if(Math.max(dx,dz)<(nk?4:3)&&dx+dz<(nk?6.4:5)){const f=dx>dz?z:x,g=y>8&&y<20&&Math.max(dx,dz)>2&&gly((y>14?2:5)+(dx>dz?1:0),f-6,(y>14?19:13)-y);put(x,y,z,g?RUNE:nk?P[0]:x<7?P[0]:x>9?P[2]:P[1]);}}else{const r=3+(y-25)*.62;if(d<r&&(d>r-1.8||y<27))put(x,y,z,y===31?P[0]:x<6?P[0]:P[1]);}}
      crystal(put,7.5,28,7.5,0,1,0,18,3.8,CRY);}),(a,b)=>b===2?{light:[8,6,8,104,1]}:null),{mat:'stone'});
  }else{
    small(nm('lamp'),gLamp(S),{light:[8,8,8,q.L==='dim'?48:70,...hue_],mat:'metal'});
    multi(nm('floor lamp'),10,slab3(1,3,1,gStand(S,n==='Classic'?LIT.mint:S.L),(a,b)=>b===2?{light:[8,1,8,q.L==='dim'?60:88,...hue_]}:null),{mat:'metal'});}
  if(n!=='Captain')multi(nm('fireplace'),10,slab3(2,3,1,gHearth(S),(a,b)=>a===0&&b===0?{light:[16,8,18,104,...hue_],fireC:[16,6,6.5,1.3,q.F||'w',6]}:null),{mat:'stone'},{step:2});
  if(S.lf)multi(nm('plant'),10,slab3(1,2,1,gPlant(S)),{mat:'leaf'});
  multi(nm('window'),13,n==='Captain'?slab3(2,2,1,seaPane(S)):slab3(1,2,1,gPane(S)),{mat:'glass',mount:1});
  {const cap=n==='Captain',g=cap?seaPane(S):gPane(S),w=cap?2:1,wood=WALLS.find(q=>q.n==='Plank').tex,pane=(a,b)=>(x,y,z)=>{if(z<13)return undefined;const p=g(a*16+x,b*16+y,1),q=g(a*16+x,b*16+y,0);return z===15?p||(q?0:undefined):z===14?p||(q?0:undefined):q||p||undefined;},L=[];
   for(let b=0;b<2;b++)for(let a=0;a<w;a++){const P_=pane(a,b);L.push([a,b,0,(x,y,z)=>{const v=P_(x,y,z);return v===undefined?wood(x,y,z):v;},{pane:P_,full:1,pw:w}]);}multi(nm('wall window'),90,L,{mat:'glass'},{step:w});IT(nm('wall window')).bigs.forEach((B,r)=>B.cells.forEach(c=>{const m=M[c[3]];m.pane=rotY(m.pane,r);}));}
  if(['Classic','Haunted','Temple','Captain'].includes(n)){const g=gPC(S);four(n==='Classic'?'Old computer':nm('computer'),13,'shop',g(0),{mat:'metal',small:1,pcOn:g});}
  LOOKS.push(R);}

/* the captain's window: carved wood, six panes, the moon on the sea */
function seaPane(S){const f=S.wf,sky=Ts(0x33489a,0x3f5cb4),sea=Ts(0x1f4a80,0x2f6ca0,0x9ccbe8),st=T_(0xfdfde8);for(const c of[...sky,...sea]){const q=typeof c==='number'?[c,0]:c;if(GLASS3.length<8&&!GLASS3.some(g=>g[0]===q[0]&&g[1]===q[1]))GLASS3.push(q);}return(x,y,z)=>{const u=Math.abs(x-15.5),px=Math.min(x,31-x);if(z>2)return 0;const T=26+Math.max(0,4.6-(u/6.2)**2);if(y>=24){if(y>T)return 0;if(z===2)return y<26?f[0]:0;return y>T-1.2?f[0]:z&&carve(u,28-y)?f[0]:f[1];}if(y===23)return z<2&&px>0?f[2]:0;if(px<1)return z<2&&y<3&&y>0?f[1]:0;if(z===2)return y===2?f[0]:0;
  const e=Math.min(px-1,y-2);if(e<0)return y===1&&z<2?f[2]:0;if(e<2)return z?(e?f[1]:f[0]):f[2];const mu=x===15||x===16||x===9||x===22||y===9||y===16;if(mu)return z?f[0]:f[1];if(z)return 0;const m=Math.hypot(x-19.5,y-20);if(m<2)return st;if(y>13)return(hs(x,y,41)>.95)?st:y>18?sky[0]:sky[1];if(y===13)return sea[2];return Math.abs(x-19.5)<2.6-(y&1)&&hs(x,y,4)>.35||hs(x>>1,y,6)>.86?sea[2]:hs(x>>2,y,7)>.6?sea[1]:sea[0];};}

/* ---------- one of a kind ---------- */
{const S=LOOKS.find(r=>r.n==='Captain').S,B=S.lb,W=S.K,sail=Ts(0xf0e2c0,0xd9c39c,0xb0946e),rope=T_(0xd9cba8);
  /* the chest at the foot of his bed */
  multi('Captain chest',10,slab3(2,1,1,(x,y,z)=>{const px=Math.min(x,31-x),u=Math.abs(x-15.5);if(px<2||z<2||z>14||y>14)return 0;const lid=y>=8;if(lid&&Math.hypot((z-8)*.92,(y-8)*1.0)>6.6)return 0;if(z===14&&(lid||u>2||y<5))return 0;if(z===14)return y<9&&u<2?(y===6&&u<1?S.W[3]:B[0]):0;const bd=px>=6&&px<=8||px===2;if(bd)return z===13||lid?B[y===8||px===6?1:0]:B[1];if(y===8)return B[1];if(y===7)return S.W[3];if(y===0)return B[1];return lid?((z&3)===0?W[2]:W[0]):y%4===0?W[2]:px===3?W[0]:W[1];}),{mat:'wood'},{step:2});
  /* the hammock on its stand. Its name ends in bed, so you can sleep in it */
  multi('Hammock bed',12,slab3(3,2,1,(x,y,z)=>{const px=Math.min(x,47-x),k=(x-23.5)/18.5,sag=7+11*k*k;if(px<4){const w=5.6-(y*.2);if(y<2)return z>0&&z<15&&px>0&&px<4?(y?W[1]:W[3]):0;if(y<24&&px>0&&px<3)return Math.abs(Math.abs(z-7.5)-w)<1.1?W[px===1?1:2]:y===12&&Math.abs(z-7.5)<w?W[2]:y>20&&Math.abs(z-7.5)<2.6?W[1]:0;if(y===24&&px>0&&px<3&&Math.abs(z-7.5)<3)return W[0];}
    if(y<2&&z>6&&z<9)return y?W[0]:W[3];if(Math.abs(k)>1){const t=(Math.abs(x-23.5)-18.5)/3.5;if(t>1.2)return 0;const Y=18+t*3.6;return Math.abs(y-Y)<.9&&[0,1,2,3].some(i=>Math.abs((z-7.5)-(i*4-6)*(1-t*.8))<.6)?rope:0;}
    if(Math.abs(k)>.94)return Math.abs(y-17.6)<1.1&&z>0&&z<15?W[0]:0;const c=(z-7.5)/7,Y=sag+c*c*3.6;if(Math.abs(c)>1)return 0;return Math.abs(y-Y)<.95?(Math.abs(c)>.85?sail[2]:hs(x>>2,z,3)>.86?sail[1]:Math.abs(c)>.55?sail[1]:sail[0]):0;}),{mat:'leaf'},{step:3});
  four('Captain side table',10,'shop',(x,y,z)=>{const px=Math.min(x,15-x);if(y>11||px<1||z<1||z>14)return 0;if(y===11)return z%4===0?W[2]:W[0];if(y===10)return W[2];if(px<2||z<2||z>13)return 0;if(y===8||y===9)return px===2||z===2||z===13?W[1]:0;return px<4&&(z<4||z>11)?(y<1?W[3]:W[1]):0;},{mat:'wood',top:12});
  /* the bottle lies on its side, cut open to the front so the ship in it can be seen: sails up, on its own bit of sea */
  {const G=Ts(0x8cc4dc,0xc8eef8,0x2f6ca0,0x1f4a80),sea=Ts(0x4aa8dc,0x9ccbe8),fl=T_(0xd84040),sw=T_(0xfdfde8);four('Ship in a bottle',13,'shop',(x,y,z)=>{const cz=z-7.5,cy=y-7.8,d=Math.hypot(cz,cy);
    if(y<3&&(x===2||x===3||x===8||x===9)&&Math.abs(cz)<4.5&&d>5.6)return W[y?0:2];if(x>13)return d<1.7?B[x===15?0:1]:0;if(x>11)return d<2.2?(d>1.2||x===13?(cy>0?G[1]:G[0]):G[2]):0;
    const r=x===11?4.2:x===10?5.4:x===0?5.3:6.1;if(d>=r)return 0;if(x===11)return d>2.9?G[1]:G[0];if(d>r-1.15){if(x===10&&cz>0&&cy>-3&&cy<4)return 0;if(x===0||x===10)return cy>1||cz>2?G[1]:G[0];if(cz<0)return y>12?G[1]:y>10?G[0]:G[x+y&3?2:3];return y<5?G[0]:0;}
    if(y<5)return(x+z*2)%5===0?sea[1]:sea[0];const q=Math.abs(cz);if(y===5)return q<1.1&&x>2&&x<9||q<2&&x>3&&x<8?W[2]:0;if(y===6)return q<1.1&&x>1&&x<10||q<2&&x>2&&x<9?W[x===2||x===9?0:1]:0;
    if(q>1)return 0;if(x===6&&y<14)return y===13?fl:W[3];if(z!==8)return 0;if(x<6)return y>7&&y<12&&x>=2+(y-8)*.75?sw:0;return y>7&&y<13&&x<=9-(y-8)*.5?(y===10?sail[1]:sw):0;},{mat:'glass',small:1});}
  {const Q=Ts(0x4aa8dc,0x86d4ee,0xe8d49a,0x9ab06a,0xf4e8c4),rd=T_(0xd84040);four('Sea map',13,'shop',(x,y,z)=>{if(y===0){if(x<1||x>14||z<5||z>14)return 0;const e=x===1||x===14||z===5||z===14;if(e)return Q[4];const l=Math.hypot(x-5,(z-8)*1.3)<2||Math.hypot((x-11)*.8,z-11.5)<1.8;return l?(hs(x,z,2)>.5?Q[2]:Q[3]):x===8&&z===9?rd:(x+z*3)%7===0?Q[1]:Q[0];}
      /* the compass and the sextant */
      const d=Math.hypot(x-11.5,y-3.6);if(z>1&&z<4){if(d<3.4)return d>2.4?B[0]:z===3?(Math.abs(x-11.5)<1&&y>3?rd:WBL):B[1];if(y===7&&(x===11||x===12))return B[0];const s=Math.hypot(x-4,y-7);if(y<8&&s<6&&s>4.8&&y>0)return B[0];if((Math.abs((x-4)-(7-y)*.55)<.6||Math.abs((x-4)+(7-y)*.55)<.6)&&y>1&&y<8)return B[y&1];if(y===8&&x===4)return B[0];}return 0;},{mat:'wood',small:1});}
  /* the round window: a brass ring with bolts, the moon and the sea behind it */
  {const sky=Ts(0x33489a,0x3f5cb4),sea=Ts(0x1f4a80,0x2f6ca0,0x9ccbe8),st=T_(0xfdfde8);four('Porthole',13,'shop',(x,y,z)=>{const dx=x-7.5,dy=y-7.5,d=Math.hypot(dx,dy);if(z>2||d>7.7)return 0;if(d>4.7){if(z===2)return d>5.4&&d<6.9?(Math.abs((Math.atan2(dy,dx)/Math.PI*4+8.5)%1-.5)<.16?B[1]:B[0]):0;return z?(d>6.9||d<5.3?B[1]:B[0]):W[2];}if(z)return 0;if(Math.hypot(x-9.5,y-10)<1.2)return st;if(y>7)return y>9?sky[0]:sky[1];if(y===7)return sea[2];return Math.abs(x-9.5)<1.6&&(x+y)&1?sea[2]:hs(x>>1,y,7)>.6?sea[1]:sea[0];},{mat:'glass',mount:1});}
  /* the wheel */
  wheelG=ph=>(x,y,z)=>{const dx=x-15.5,dy=y-15.5,d=Math.hypot(dx,dy);if(z>3||d>15.4)return 0;const a=(Math.atan2(dy,dx)/Math.PI*4+8.5+ph)%1-.5,s=Math.abs(a)*d*.785;if(d<3.2)return z===3?(d<1.6?B[0]:B[1]):z>0?S.lb[0]:W[2];if(z<1)return d<2?W[2]:0;if(d>9&&d<12.3)return z===3?0:z===2?(d>9.8&&d<11.4?W[0]:B[0]):W[2];if(d>=12.3)return z<3&&s<(d>14.4?.8:1.35)?W[d>14.4?0:1]:0;return z<3&&z>0&&s<.9?W[z===2?0:2]:0;};
  multi('Ship wheel',13,slab3(2,2,1,wheelG(0),(a,b)=>({whl:[a,b]})),{mat:'wood',mount:1});}
/* the haunted portrait: somebody nobody remembers, with eyes that light up */
{const S=LOOKS.find(r=>r.n==='Haunted').S,F_=Ts(0xa88c50,0x76603c,0x4a3a34),bg=Ts(0x2c2440,0x3a3054,0x1c1630),sk=Ts(0xb4b8a4,0x86907e),dr=Ts(0x4c2c54,0x34203e),hr=T_(0x15101f),EY=GFIRE[0];
  multi('Haunted portrait',13,slab3(1,2,1,(x,y,z)=>{const px=Math.min(x,15-x),py=Math.min(y-3,28-y),e=Math.min(px,py);if(z>2||e<0)return 0;if(e<1&&px+py<1)return 0;if(e<3){if(z===2)return e===1&&(x+y)%3!==0?F_[0]:0;return e===0?F_[1]:e===1?F_[0]:F_[2];}if(z)return 0;const dx=Math.abs(x-7.5),fy=y-17;
    if((y===18)&&dx>1&&dx<2.6)return EY;const h=(dx/2.9)**2+(fy/4.2)**2;if(h<1)return y===14&&dx<1.2?hr:x<7?sk[0]:sk[1];if((dx/4.4)**2+((fy-.8)/5.6)**2<1||dx<4.4&&dx>2.6&&y>9&&y<18)return hr;if(y<13&&dx<2+(13-y)*.75)return dx<1&&y<12&&y>8?T_(0x9c8c98):(x+y)%5===0?dr[1]:dr[0];return hs(x>>1,y>>1,3)>.7?bg[1]:y>22?bg[2]:bg[0];},(a,b)=>b===1?{light:[8,2,6,14,4]}:null),{mat:'wood',mount:1});
  const w=Ts(0x9c94ac,0x746c8a);/* one for the left corner of a wall, one for the right, one for down at the floor */
  for(const[n,m]of[['Cobweb',0],['Right cobweb',1],['Low cobweb',2]])four(n,13,'shop',(x,y,z)=>{const v=m===2?y:15-y;return z===0&&WEB[v][m?15-x:x]==='#'?w[(m?15-x:x)+v>13?1:0]:0;},{mat:'leaf',mount:1});}
/* the temple's crystals */
{const S=LOOKS.find(r=>r.n==='Temple').S;
  one('Temple crystal',13,'shop',vol(16,16,16,put=>{for(let x=0;x<16;x++)for(let z=0;z<16;z++){const d=Math.hypot(x-7.5,z-7.5)+hs(x>>1,2,z>>1)*1.6;if(d<6.4)put(x,0,z,S.po[1]);if(d<4.6)put(x,1,z,S.po[0]);}crystal(put,7.5,0,7.5,0,1,0,15,2.8,CRY);crystal(put,4.8,0,7.6,-.5,1,.1,10,2,CRY);crystal(put,10.2,0,7.2,.55,1,0,11,2,CRY);crystal(put,7.4,0,10,.1,1,.6,8,1.8,CRY);crystal(put,8,0,4.8,.1,1,-.5,9,1.8,CRY);}),{mat:'glass',light:[8,10,8,56,1]});
  four('Little crystals',13,'shop',vol(16,16,16,put=>{for(const[x,z,h,a]of[[4,5,6,-.3],[6,6,4,.4],[11,10,5,.3],[9.5,11,3.4,-.5],[12,4,3.6,.1]])crystal(put,x,0,z,a,1,a*.4,h,1.4,CRY);}),{mat:'glass',small:1,light:[8,5,8,26,1]});
  multi('Temple plant',10,slab3(1,2,1,vol(16,32,16,put=>{const P=S.pt;for(let y=0;y<11;y++)for(let x=0;x<16;x++)for(let z=0;z<16;z++){const a=Math.abs(x-7.5),b=Math.abs(z-7.5),r=y>8?5.8:3.2+Math.min(y,5)*.55;if(Math.max(a,b,(a+b)*.72)<r)put(x,y,z,y===10?P[0]:(a>b)===((y>>2)&1?true:false)?P[1]:x<8?P[0]:P[2]);}
    const G=[S.Fl[1],S.Fl[0],S.Fl[2],CRY[3]];for(let i=0;i<7;i++){const a=i*.9+.3;crystal(put,7.5+Math.cos(a)*2,9,7.5+Math.sin(a)*2,Math.cos(a)*(i&1?.95:.6),1,Math.sin(a)*(i&1?.95:.6),i&1?13:16,2,i%3?G:CRY);}crystal(put,7.5,9,7.5,0,1,0,20,2.3,CRY);}),(a,b)=>b?{light:[8,4,8,40,1]}:null),{mat:'glass'});}

/* the drawers again, with these in them */
ITEMS.sort((a,b)=>a.cat-b.cat);indexItems();names();

/* ---------- moss on the temple's floor, here and there, never twice the same ---------- */
{const b=IT('Temple floor').ids[0],k=KN++,G=Ts(0x4c8a54,0x3c7048,0x78b468);KIND[b]=k;SHAPER[k]=(x,y,z,id)=>{const q=hs(x,5,z);if(q>.24)return id;const v=q*50|0;return derive('Lm'+id+'|'+v,id,(X,Y,Z)=>{if(Y===15){const cx=5+hs(v,1,1)*6,cz=5+hs(v,2,1)*6,a=Math.atan2(Z-cz,X-cx),r=2.4+hs(v,(a*1.6+9)|0,3)*3.2,d=Math.hypot(X-cx,(Z-cz)*1.1);if(d<r-(hs(X,Z,v)>.6?1:0))return d>r-1.6?G[1]:hs(X>>1,Z,v)>.72?G[2]:G[0];}return M[id].gen(X,Y,Z);},{});};}

/* ---------- knocked over by a car ----------
   Loose bits know a cube by its plain colour only, so those colours stay as they were for everything else, and his furniture is turned into the nearest plain ones */
for(const[j,off]of[[JROW,0],[JOFF,1]])for(const i of HOSTH.keys()){const c=PAL[i],f=c[3]&F_EM?7:c[3]&F_CO?7:c[3]&F_GL?2:0,v=off&&c[3]&F_EM?[86,78,96,0]:[c[0],c[1],c[2],off&&f===7?0:f];Object.defineProperty(VPAL[j],i,{get:()=>v,set(){},enumerable:true,configurable:true});}
{const s0=shapeFrom,NC=new Map(),nc=c=>{if(!NC.has(c))NC.set(c,near(HOSTH.get(c)));return NC.get(c);};shapeFrom=function(key,cells,cut){return s0(key,JV.has(key)?cells:cells.map(([x,y,z,id])=>{const m=M[need(id)];for(let i=0;i<4096;i++)if(m.c[i]&&m.n[i]===8&&HOSTH.has(m.c[i]))return[x,y,z,derive('Lj'+id,id,(X,Y,Z)=>{const v=Y<<8|Z<<4|X,c=m.c[v],n=m.n[v];return c?n===8&&HOSTH.has(c)?nc(c):[c,n]:0;},{})];return[x,y,z,id];}),cut);};}

/* ---------- they do things ---------- */
/* switched off: a lamp of his keeps its shade, only dull. And it stays off when something beside it is changed (reshape would have lit it again) */
{const o0=offOf;offOf=function(id,k){need(id);const m=M[id];if(m.isOff)return id;const key='Lx'+k+'|'+id;if(OFFS.has(key))return OFFS.get(key);const o=derive(key,id,(x,y,z)=>{const v=y<<8|z<<4|x,c=m.c[v],n=m.n[v];if(!c)return 0;const q=n===8?OFFC.get(c|n<<8):undefined;if(q!==undefined)return!k?0:k===IRON2?IRON2:q;if(!inBox(n)&&emOf(c))return k?k:0;return[c,n];},{light:0,light2:0,lights:0,fire:0,fireC:0,smoke:0});M[o].isOff=1;OFFS.set(key,o);return o;};
 const r0=reshape;reshape=function(x,y,z){const id=at(x,y,z);return id&&M[id].isOff?false:r0(x,y,z);};}
/* his fires have sparks of their own colour, and they stay in the fireplace: no smoke, nothing in front of the stones or through the back of them */
{let CF=[];const f0=findLights;findLights=function(){f0();CF=[];if(ROOM&&CAB){const k=lookOn(),n=k<0?'':LOOKS[k].n;ROOM.lamp=n==='Haunted'?[.7,1.12,.68,0,0,0]:n==='Temple'?[.7,1.02,1.24,0,0,0]:0;}   /* the light in the room: green in the Haunted one, blue in the Temple one */
  for(let i=0;i<WS.length;i++){const m=WS[i]&&M[WS[i]],f=m&&m.fireC;if(!f)continue;const[p,q]=RT(f[0]-8,f[2]-8,m.rot|0),[c,s]=RT(f[5],0,m.rot|0),x=i%GX*16+8+p,z=((i/GX|0)%GZ)*16+8+q;CF.push([x,((i/(GX*GZ))|0)*16+f[1],z,f[3],f[4],c,s]);}};
 const e0=emitters;emitters=function(dt,t){e0(dt,t);for(const s of CF)if(Math.random()<dt*8*s[3]){const w=Math.random()*2-1;parts.push({x:s[0]+w*s[5],y:s[1]+Math.random()*5,z:s[2]+w*s[6],vx:-w*s[5]*1.2,vy:10+Math.random()*9*s[3],vz:-w*s[6]*1.2,g:0,l:.3+Math.random()*.3,f:.2,c:s[4]==='w'?(Math.random()<.5?[255,226,120]:[255,150,60]):s[4]==='g'?(Math.random()<.5?[190,255,190]:[70,235,120]):Math.random()<.5?[214,250,255]:[90,200,255],s:1,em:1,bias:.5});}};}
/* the seat of an armchair is in the middle of its four blocks */
{const s0=sitDown;sitDown=function(s){s0(s);const m=M[WS[s.i]];if(!m||!m.armc||!SIT)return;const L=wholeOf(s.i),xs=L.map(j=>j%GX),zs=L.map(j=>(j/GX|0)%GZ),r=m.rot|0,[fx,fz]=RT(0,1,r);SIT.fx=fx;SIT.fz=fz;SIT.to=[(Math.min(...xs)+Math.max(...xs)+1)*8+fx*3,s.y*16+7,(Math.min(...zs)+Math.max(...zs)+1)*8+fz*3];me.hx=fx;me.hz=fz;};}
const fireU=USES.find(u=>u[1]==='fire'),openU=(i,q)=>{snd('door_open',{vol:.4,rate:1.5});snd('door_shut',{vol:.35,rate:1.5,wait:.55});};
/* an old computer: it hums, shows a little picture for a while, and goes dark */
const PCON=[GFIRE[2],GFIRE[0],WG2],scr=(u,v)=>{const s=v===5&&u<6||v===3&&u<4||v===1&&u<7;return s?PCON[1]:u===6&&v===4||u===7&&v===4?PCON[2]:PCON[0];};
USES.unshift([/^(?!lamp).* (fireplace|stove)$/i,'fire',fireU[2]],[/ (wardrobe|bedside table|desk|chest)$/i,'open',openU],[/computer$/i,'telly',i=>{const b=baseOf(W[i]),g=M[b].pcOn;if(!g)return;snd('switch',{});const id=W[i],on=derive('Lp'+id,id,(x,y,z)=>{const r=rotY(g(scr),M[b].rot|0),t=M[id].drop||0,Y=y+t;return Y>15?0:r(x,Y,z);},{light:[8,8,8,34]});M[on].isOff=1;const st=!M[id].isOff;W[i]=st?need(on):b;refresh([i],1);if(st&&AC){tone('square',523,523,.07,.02);tone('square',784,784,.12,.02,.09);}}],
  [/^haunted portrait$/i,'eye',i=>{const on=flick(i,IRON2);snd('switch',{});if(on)buzz(20);}],[/^ship wheel$/i,'turn',i=>{const L=wholeOf(i),b=L.map(j=>baseOf(W[j]));if(L.some((j,k)=>W[j]!==b[k]))return;let n=0;const stepW=()=>{n++;if(!CAB&&!ROOM||L.some(j=>!W[j]||!M[baseOf(W[j])].whl))return;const ph=n<9?(n%4)/4:0;L.forEach((j,k)=>{const[a,c]=M[b[k]].whl,g=wheelG(ph);W[j]=ph?need(derive('Lw'+b[k]+'|'+ph,b[k],rotY((x,y,z)=>g(a*16+x,c*16+y,z),M[b[k]].rot|0),{})):b[k];});refresh(L,1);if(n<9)setTimeout(stepW,55+n*n*3);};snd('place_wood',{vol:.5});stepW();}]);
/* at a desk the computer comes before the chair and the drawers, as long as you look its way. In the chair the button is for the computer too: you walk off to get up */
{const PCU=USES.find(u=>u[0].test('Old computer')),aim_=(x,z)=>{const dx=x*16+8-me.x,dz=z*16+8-me.z;return(dx*me.hx+dz*me.hz)/((Math.hypot(dx,dz)||1)*(Math.hypot(me.hx,me.hz)||1));},
  pcNear=far=>{const X=me.x>>4,Z=me.z>>4,Y=Math.round(me.y/16);let b=null,bd=far;for(let a=-2;a<3;a++)for(let c=-2;c<3;c++)for(let y=Y-1;y<Y+3;y++){const x=X+a,z=Z+c;if(!inG(x,y,z))continue;const i=ci(x,y,z);if(!WS[i]||!/computer$/i.test(nameIn(i)))continue;const d=Math.hypot(x*16+8-me.x,z*16+8-me.z),q=aim_(x,z);if(d<bd&&q>.5){bd=d;b={i,q,x,y,z};}}return b;},
  u0=useNear;
 useNear=function(){const b=u0(),p=pcNear(27);if(!p)return b;const s=seatNear();if(s&&aim_(s.x,s.z)>p.q+.02)return{i:p.i,u:PCU,s:50};
  if(b&&b.i!==undefined&&b.i!==p.i){const j=b.i,x=j%GX,z=(j/GX|0)%GZ,t=ci(p.x,p.y-1,p.z);if(j!==t&&!(OBJ[j]&&OBJ[j]===OBJ[t])&&aim_(x,z)>p.q+.1)return b;}return{i:p.i,u:PCU,s:-99};};
 const sat=()=>{if(!SIT||SIT.t<.3)return null;const p=pcNear(24);return p?{ic:PCU[1],go:()=>PCU[2](p.i,midOf(p.i))}:null;};sat.room=1;ACTS.unshift(sat);}
ACT_ICO.turn=ACT_ICO.turn||['....KK....','.KKKOOKKK.','.KOKOOKOK.','.KKOOOOKK.','KOOOGGOOOK','KOOOGGOOOK','.KKOOOOKK.','.KOKOOKOK.','.KKKOOKKK.','....KK....'];

/* ---------- a whole room in one tap ----------
   Everything in the cabin is taken out and the style is put in, exactly where his picture has it. One tap on undo brings back every bit of what was there */
function roomDo(fill){landAll();const ox=RX,oz=RZ,A=[];for(let y=0;y<4;y++)for(let z=0;z<=RD+1;z++)for(let x=0;x<=RW+1;x++){const i=ci(ox+x,y,oz+z);A.push([i,W[i],OBJ[i],COV.get(i)]);}
  fill();const op=[],cells=[];for(const q of A){const i=q[0];if(W[i]!==q[1]||OBJ[i]!==q[2]||COV.get(i)!==q[3]){op.push(q);cells.push(i);}}if(!op.length)return null;undo.push(op);if(undo.length>80)undo.shift();redo.length=0;refresh(cells);
  let k=0;for(const i of cells){if(W[i]&&(i/(GX*GZ)|0)>0&&k++<40)flashes.push({S:null,L:[[i%GX*16,((i/(GX*GZ))|0)*16,((i/GX)|0)%GZ*16,WS[i]||W[i]]],ox:0,oy:0,oz:0,a:.8});}for(let n=0;n<7;n++)dust(ox+1+(n*3)%RW,1,oz+1+(n*2)%RD,7);sfx('place','wood');cam.kick.v+=30;buzz(12);return op;}
function dressRoom(R){const n=R.n,ox=RX+1,oz=RZ+1,cap=n==='Captain',tem=n==='Temple',put=(s,x,y,z,r)=>{const it=IT(s);if(!it||!place(it,ox+x,y,oz+z,r||0))console.warn('look',n,s);},my=(s,...a)=>put(n+' '+s,...a),fl=IT(n+' floor');
  for(let z=0;z<RD;z++)for(let x=0;x<RW;x++){for(let y=0;y<4;y++){const i=ci(ox+x,y,oz+z);W[i]=0;OBJ[i]=0;COV.delete(i);}W[ci(ox+x,0,oz+z)]=need(pickId(fl,ox+x,0,oz+z,0));}
  /* the back wall: whole boards, with his two windows set into them. No window in the left wall, as he has it */
  for(let x=0;x<RW;x++)for(let y=1;y<4;y++){const i=ci(ox+x,y,oz-1);if(!W[i]||M[W[i]].op||M[W[i]].pane){W[i]=0;OBJ[i]=0;W[i]=need(pickId(IT('Plank'),ox+x,y,oz-1,0));}}
  for(let z=0;z<RD;z++)for(let y=1;y<4;y++){const i=ci(ox-1,y,oz+z);if(W[i]&&M[W[i]].op&&!M[W[i]].op.d){W[i]=0;OBJ[i]=0;W[i]=need(pickId(IT('Plank'),ox-1,y,oz+z,0));}}
  for(const x of[2,5]){for(let a=0;a<(cap?2:1);a++)for(let y=2;y<4;y++)W[ci(ox+x+a,y,oz-1)]=0;my('wall window',x,2,-1);}
  /* the windows in the right and the front wall stay where they are, but they are this style's own now */
  const winCols=(X,Z,len,dx,dz,r)=>{const j=(k,y)=>ci(ox+X+dx*k,y,oz+Z+dz*k),kind=k=>{let q=0;if(k>=0&&k<len)for(let y=1;y<4;y++){const m=M[W[j(k,y)]];if(m&&m.op&&m.op.d)return 9;if(m&&(m.op||m.pane))q=m.pw||1;}return q;},K=[],L=[],used=new Set();for(let k=0;k<len;k++)K.push(kind(k));
    for(let k=0;k<len;k++)if(K[k]&&K[k]<9){L.push(k);if(K[k]===2)k++;}for(let k=0;k<len;k++)if(K[k]&&K[k]<9)for(let y=1;y<4;y++){const i=j(k,y);W[i]=0;OBJ[i]=0;W[i]=need(pickId(IT('Plank'),ox+X+dx*k,y,oz+Z+dz*k,0));}
    const w=cap?2:1,ok=a=>{for(let b=0;b<w;b++)if(a+b<0||a+b>=len||K[a+b]===9||used.has(a+b))return false;return true;};
    for(const k of L){const a=[k,k-1].find(ok);if(a===undefined)continue;for(let b=0;b<w;b++){used.add(a+b);for(let y=2;y<4;y++)W[j(a+b,y)]=0;}const o=r===2?a+w-1:a;my('wall window',X+dx*o,2,Z+dz*o,r);}};
  winCols(RW,0,RD,0,1,3);winCols(0,RD,RW,1,0,2);
  const sk=R.wall,side=(X,Z,s)=>{for(let y=1;y<4;y++){const j=ci(ox+X,y,oz+Z),c=(COV.get(j)||Z5).slice();c[s]=sk;COV.set(j,c);}};for(let x=0;x<RW;x++){side(x,-1,3);side(x,RD,2);}for(let z=0;z<RD;z++){side(-1,z,1);side(RW,z,0);}
  const lay=(s,x0,x1,z0,z1)=>{for(let x=x0;x<=x1;x++)for(let z=z0;z<=z1;z++)COV.set(ci(ox+x,0,oz+z),[0,0,0,0,s]);};
  my(cap?'stove':'fireplace',0,1,0);my('bedside table',2,1,0);my('bedside table',5,1,0);my(cap?'lantern':'lamp',2,2,0);my(cap?'lantern':'lamp',5,2,0);my('bed',3,1,0);my(cap?'floor lantern':'floor lamp',6,1,0);
  if(cap){put('Captain side table',7,1,0);put('Ship in a bottle',7,2,0);}else my('plant',7,1,0);
  lay(R.rug,2,5,3,5);lay(R.mat,3,cap?4:5,6,6);my('desk',6,1,3);my('desk chair',7,1,4,2);my('armchair',0,1,5,1);const pc={Haunted:'Haunted computer',Temple:'Temple computer',Captain:'Captain computer'}[n]||'Old computer';put(pc,7,2,3);
  if(cap){put('Captain chest',3,1,3);put('Hammock bed',5,1,6);put('Sea map',6,2,3);put('Ship wheel',0,2,3,1);put('Porthole',7,3,0);}
  if(tem){put('Little crystals',6,2,3);put('Temple crystal',7,1,5);}
  if(n==='Haunted'){put('Haunted portrait',0,2,2,1);put('Right cobweb',7,3,0);put('Cobweb',2,3,0);put('Cobweb',0,3,6,1);put('Low cobweb',0,1,1,1);}
}
const applyLook=R=>{if(!CAB||!ROOM)return;roomDo(()=>dressRoom(R));drawBar();};
const lookOn=()=>{const c=CAB&&COV.get(ci(RX+1,1,RZ));return c?LOOKS.findIndex(r=>r.wall===c[3]):-1;};
/* the little picture of a room: its own wallpaper, boards, bed and lamp */
function lookPic(R){const q=S0[R.n],[c,x]=px(20,32),n=R.n,hx=h=>'#'+h.toString(16).padStart(6,'0'),b=(h,X,Y,w=1,k=1)=>{x.fillStyle=hx(h);x.fillRect(X,Y,w,k);};
  for(let Y=0;Y<14;Y++)for(let X=0;X<20;X++){let h;if(q.st){const r=Y/4|0,o=(r&1)*4;h=Y%4===3||(X+o)%8===7?q.st[2]:Y%4===0?q.st[1]:q.st[0];if(r===1&&Y%4<3&&Y%4>0&&hs(X,Y,5)>.6)h=q.st[4];}else if(q.sp_)h=X%4===0?q.sp_[2]:X%4===1?q.sp_[1]:q.sp_[0];else h=Y>9?(Y===10?q.rail[0]:X%3===2?q.wn[2]:q.wn[0]):q.pap[PAPER[Y+6].charCodeAt((X+5)&31)-97];b(h,X,Y);}
  for(let Y=14;Y<32;Y++)for(let X=0;X<20;X++)b(X%5===4||Y===14||(Y+(X/5|0)*7)%13===0?q.fl[2]:(X/5|0)&1?q.fl[1]:q.fl[0],X,Y);
  const W=q.W,K=0x181425,B=q.B,t=q.t||W[0];
  for(let Y=0;Y<6;Y++)for(let X=0;X<14;X++){const d=Math.hypot((X-6.5)/7.4,(Y-6)/5);if(d<1&&(X-6.5)**2>=0)b(d>.8?t:W[1],X+3,Y+20);}
  for(let Y=21;Y<30;Y++)for(let X=0;X<20;X++){const d=Math.hypot((X-9.5)/9.6,(Y-26)/5);if(d<1&&Y>19)b(q.ru[d>.86?2:d>.62?0:d>.4?1:0],X,Y);}
  b(K,3,7,14,21);b(t,4,7,12,1);b(W[1],4,8,12,4);b(W[0],6,9,2,1);b(W[0],9,9,2,1);b(W[0],12,9,2,1);b(q.pl[0],5,11,4,3);b(q.pl[0],11,11,4,3);b(q.pl[1],5,13,4,1);b(q.pl[1],11,13,4,1);b(q.sh[0],9,12,2,2);b(q.sh[0],4,14,12,1);
  b(B[0],4,15,12,9);b(B[1],4,15,1,9);b(B[1],15,15,1,9);b(B[1],5,22,10,2);if(q.P)for(let i=0;i<4;i++){const p=q.P[i%q.P.length];b(p[0],4+i*3,19,3,3);b(p[1],4+i*3,21,3,1);}
  b(t,4,24,12,1);b(W[1],4,25,12,2);b(W[2],4,26,12,1);b(W[0],6,25,2,1);b(W[0],12,25,2,1);for(const X of[2,16]){b(K,X,6,2,22);b(t,X,6,2,2);b(W[1],X,8,2,19);}
  const L={warm:[0xfff3c4,0xf2bd72],mint:[0xd2ffc0,0x6cc890],dim:[0xa08a76,0x5a4a44],plum:[0xd07ad0,0x7a3490],green:[0xd8ffd0,0x1fae54],crystal:[0xe6fdff,0x2b86e0],lantern:[0xffe39a,0xf0b840]}[q.L];b(K,17,1,3,5);b(L[0],18,1,2,3);b(L[1],18,4,2,1);b(K,0,1,2,5);b(L[0],0,1,1,3);b(L[1],0,4,1,1);b(L[0],1,2,1,2);
  c.style.width='40px';c.style.height='64px';return c;}
/* desks, chairs and bedside tables in the drawers: seen from the front, stood in their own room, so no two of them look the same */
const picOf=(R,k)=>{const S=R.S,[g,xs,zs]=k==='desk'?[gDesk(S),[...Array(22)].map((_,i)=>i<15?i:i+10),[0,5,13,14,15]]:k==='desk chair'?[gSeat(S),[...Array(12)].map((_,i)=>i+2),[2,3,7,10,12,13]]:[gSide(S),[...Array(14)].map((_,i)=>i+1),[1,5,11,12,13]],h=k==='desk'?13:k==='desk chair'?23:12;
  const s=iconOf(mkSprite((x,y,z)=>{const v=g(xs[x],y,zs[z]);return!v?0:typeof v==='number'?v:v[0]|v[1]<<8;},xs.length,h,zs.length)),[c,x]=px(22,33),tl=([q])=>TILES.find(t=>t[0]===TX[q]-1)[1],wf=tl(BIG[R.n][0]),ff=tl(BIG[R.n][1]),dot=(H,X,Y)=>{x.fillStyle='#'+(H|0).toString(16).padStart(6,'0');x.fillRect(X,Y,1,1);};
  for(let Y=0;Y<33;Y++)for(let X=0;X<22;X++)dot(Y<27?mul(wf(X+9,Y+20),.92):Y===27?mul(ff(X,3),.45):mul(ff(X+4,Y),.92),X,Y);
  x.fillStyle='rgba(12,8,24,.35)';x.fillRect(11-(xs.length>>1),30,xs.length,2);x.drawImage(s,(22-s.width)>>1,32-s.height);c.style.width='44px';c.style.height='66px';return c;};
{const PK=new Map();LOOKS.forEach(R=>['desk','desk chair','bedside table'].forEach(k=>PK.set(R.n+' '+k,[R,k])));const PC_=new Map(),wrapI=()=>{const i0=itemIcon;itemIcon=function(it,r){const q=PK.get(it.n);if(!q||!TD)return i0(it,r);if(!PC_.has(it.n))PC_.set(it.n,picOf(...q));return PC_.get(it.n);};};PICW=wrapI;}
/* ---------- the drawer: first in the row, and only in a cabin of the town ---------- */
{const PICS=[],build=()=>{bar.innerHTML='';LOOKS.forEach((R,i)=>{const b=document.createElement('button');b.className='it';b.title=R.n+' room';b.appendChild(PICS[i]||(PICS[i]=lookPic(R)));b.onclick=()=>{audio();b.classList.remove('pop');void b.offsetWidth;b.classList.add('pop');applyLook(R);};bar.appendChild(b);});};
 const g0=go;go=function(){if(TD)for(const[i,f]of TILES)for(let v=0,o=i<<14;v<64;v++)for(let u=0;u<64;u++,o+=4){const h=f(u,v);TD[o]=h>>16;TD[o+1]=h>>8&255;TD[o+2]=h&255;TD[o+3]=255;}
  try{PICW();}catch(e){console.error(e);}
  if(TOWN)try{ICO.looks=['KKKKKKKKKK','KEPEPEPEPK','KEPKKKKEPK','KEPKWWKEPK','KOOKRRKOOK','KOOKRRKOOK','KOoKRRKOoK','KOOKKKKOOK','KooooooooK','KKKKKKKKKK'];LOOKC=tabs.children.length;const b=document.createElement('button');artBtn(b,'looks');b.title='rooms';b.className+=' lookTab';b.style.display='none';{const e=document.createElement('style');e.textContent='.lookTab{order:-1!important}.tabs::before{order:-2}';document.head.appendChild(e);}
   b.onclick=()=>{audio();cat=LOOKC;shown=-1;setTool('build');drawTabs();bar.scrollLeft=0;drawBar(true);sfx('tab');};tabs.appendChild(b);
   const t0=drawTabs;drawTabs=function(){t0();b.style.display=CAB&&ROOM?'':'none';if(CAB&&ROOM&&(cat===LOOKC||cat===8))tabs.scrollTo({left:0});if(cat===LOOKC)tTurn.style.visibility='hidden';};
   const s0=setTool;setTool=function(k){s0(k);if(cat===LOOKC)tTurn.style.visibility='hidden';};
   const d0=drawBar;drawBar=function(pop){if(cat!==LOOKC)return d0(pop);if(shown!==cat){shown=cat;build();}const k=lookOn();[...bar.children].forEach((e,i)=>e.classList.toggle('on',i===k));};
   /* with this drawer open a tap in the room puts nothing down */
   const a0=aim;aim=function(ev,t){if(cat===LOOKC&&(t||tool)==='build'){ghost=null;return null;}return a0(ev,t);};
   drawTabs();}catch(e){console.error(e);}
  return g0.apply(null,arguments);};
 for(const k of[0,1]){const f0=k?doRedo:doUndo,f=function(){f0();if(cat===LOOKC)drawBar();};if(k)doRedo=f;else doUndo=f;}}
}
