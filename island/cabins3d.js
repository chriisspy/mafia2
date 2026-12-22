/* MAFIA 2 island builder test: the special cabins, in 3D (22 Dec 2026): the Captain's, the crystal one, the Postman's, the Evil Postman's and the temple, after his pictures (assets/cabins).
   mafia2-art/town3d/make_cabins.py sculpts them. Each stands exactly where an ordinary cabin of the town stands, with the same porch and the door in the same place, so going in, the swinging
   door and walking round it are the ordinary ones of cabins.js. They are the last five in the "whole house" row of the paint menu, and kept with the cabin (CSAVE.sp).
   This file changes hutCell, doorCube, hutDraw, sweep, lookPut, lookMark, lookDraw and cabinsInit of cabins.js, only for a cabin that wears one. */
let SPC=null;const SPN=['captain','crystal','postman','evil','temple'],SPV={},SPW={};
const spOf=H=>H.sp&&SPV[H.sp]?H.sp:null;
/* the shape of one: a byte for each cube, saying which of its colours. Fetched the first time somebody needs it */
function spLoad(n){return SPW[n]||(SPW[n]=new Promise(ok=>{const im=new Image();im.onerror=()=>{delete SPW[n];ok(false);};im.onload=()=>{const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0);const d=x.getImageData(0,0,im.width,im.height).data,v=new Uint8Array(d.length>>2);for(let i=0;i<v.length;i++)v[i]=d[i*4];SPV[n]=v;ok(true);};im.src='island/cabins-'+n+'.png?t='+Date.now();}));}
/* their colours go where the town's three boxes of colours still have room; one that is as good as there already is used as it is */
function spPaint(){if(!SPC||SPC.map||!PAL2)return;const free=[],box=i=>i<256?[i,15]:i<512?[i-256,13]:[i-512,5];for(let b=0;b<3;b++){let e=255;while(e>0&&!PAL2[b*256+e].some(Boolean))e--;for(let i=e+1;i<256;i++)free.push(b*256+i);}
  const see=(c,tol)=>{let v=null,bd=tol;for(let i=1;i<768;i++){const q=PAL2[i];if(q[3]!==c[3]||!(i&255)||!q.some(Boolean))continue;const d=Math.abs(q[0]-c[0])*.8+Math.abs(q[1]-c[1])*1.2+Math.abs(q[2]-c[2])*.7;if(d<bd){bd=d;v=box(i);}}return v;};
  SPC.map={};for(const n of SPN)SPC.map[n]=SPC.pal[n].map((c,i)=>{if(!i)return null;let v=see(c,7);if(!v&&free.length){const k=free.shift();PAL2[k]=c.slice();v=box(k);}return v||see(c,1e9)||[1,0];});}
const spSaved=()=>{if(QS.get('test')||QS.get('fresh'))return{};try{return(JSON.parse(localStorage.getItem(CKEY)||'null')||{}).sp||{};}catch(e){return{};}};
if(TOWN&&!FAR){
  /* the colours have to be there before the town is put up, and the shapes of those that are worn */
  const lt0=loadTown;loadTown=then=>{let n=2;const one=()=>{if(!--n)then();};lt0(one);fetch('island/cabins.json?t='+Date.now()).then(r=>r.json()).then(j=>{SPC=j;return Promise.all([...new Set(Object.values(spSaved()))].filter(k=>SPN.includes(k)).map(spLoad));}).then(one,e=>{console.warn('special cabins',e);one();});};
  const hi0=hutInit;hutInit=(m,parts)=>{hi0(m,parts);spPaint();if(!SPC)return;for(const H of HUTS){const has=new Set(H.cells.map(c=>c.j));H.more=[];
    for(let y=1;y<GY;y++)for(let z=(H.wz+SPC.z0)>>4;z<=(H.wz+SPC.z0+SPC.nz-1)>>4;z++)for(let x=(H.wx+SPC.x0)>>4;x<=(H.wx+SPC.x0+SPC.nx-1)>>4;x++){const j=ci(x,y,z);if(!inG(x,y,z)||has.has(j))continue;const k=TWN.ids[j];H.more.push({x,y,z,j,b:k?m[k]:0,p:null,id:0,more:1});}}};

  /* one block of it: what was there without the old cabin, and the new one put in */
  const hc0=hutCell;hutCell=(H,c)=>{const n=spOf(H);if(!n){if(!c.more)return hc0(H,c);if(c.up){W[c.j]=c.was;c.up=0;if(!c.b)HCELL.delete(c.j);}return 0;}if(!c.y)return hc0(H,c);
    const v=SPV[n],mp=SPC.map[n],{nx,ny,nz}=SPC,ox=c.x*16-H.wx-SPC.x0,oy=c.y*16-16,oz=c.z*16-H.wz-SPC.z0,b=c.b?M[c.b]:null;let any=0;
    if(!c.id){c.id=model(null,{mat:'wood'});M[c.id].c=new Uint8Array(4096);M[c.id].n=new Uint8Array(4096);}const m=M[c.id];if(b){m.c.set(b.c);m.n.set(b.n);}else{m.c.fill(0);m.n.fill(0);}
    for(let y=0;y<16;y++)for(let z=0;z<16;z++)for(let x=0;x<16;x++){const X=ox+x,Y=oy+y,Z=oz+z,i=y<<8|z<<4|x;if(X>=4&&X<105&&Z>=0&&Z<103){m.c[i]=0;m.n[i]=0;}if(X>=0&&X<nx&&Y<ny&&Z>=0&&Z<nz){const k=v[(Y*nz+Z)*nx+X];if(k){m.c[i]=mp[k][0];m.n[i]=mp[k][1];}}if(m.c[i])any=1;}
    c.on=m;const dr=H.st>0&&inDoor(H,c);if(c.more){/* a bush that grew where the old cabin was hollow goes as well: a narrower one would let it out */const in_=ox+SPC.x0>-46&&ox+SPC.x0<30&&oz+SPC.z0>-73&&oz+SPC.z0<-18;if(!any&&!c.b&&!in_){if(c.up){W[c.j]=c.was;c.up=0;HCELL.delete(c.j);}return 0;}if(!c.up){c.was=W[c.j];c.up=1;HCELL.add(c.j);}}W[c.j]=any||dr?c.id:0;return any||dr?c.id:0;};
  const dc0=doorCube;doorCube=(H,x,y)=>{const n=spOf(H);if(!n)return dc0(H,x,y);const k=SPV[n][((y-16)*SPC.nz-SPC.z0)*SPC.nx+x-SPC.x0];return k?SPC.map[n][k]:0;};
  hutDraw=(H,want)=>{const ch=[];for(const L of[H.cells,H.more||[]])for(const c of L){if(want&&!want(c))continue;const id=hutCell(H,c);if(id)ch.push(id);}if(H.st>0)doorHole(H);V3.redo(ch);V3.touch(false);};

  /* its lamps and its chimney instead of the old cabin's */
  const cb0=cabinsInit;cabinsInit=()=>{cb0();const f0=findLights;findLights=()=>{f0();if(ROOM||CAB)return;for(const H of HUTS){const n=spOf(H);if(!n)continue;const near=(l,a,b,c,d)=>Math.abs(l[0]-H.wx-a)<=b&&l[2]-H.wz>c&&l[2]-H.wz<d;LIGHTS=LIGHTS.filter(l=>!near(l,0,27,6,11));SMOKERS=SMOKERS.filter(l=>!near(l,30,8,-40,-20));
        for(const[x,y,z,r,c]of SPC.lamps[n])LIGHTS.push([H.wx+x,16+y,H.wz+z,r,c]);for(const[x,y,z]of SPC.smoke[n])SMOKERS.push([H.wx+x,16+y,H.wz+z]);}};
    if(!SPC)return;const s=spSaved();CSAVE.sp={};for(const H of HUTS){const n=s[H.i];if(!SPN.includes(n)||!SPV[n])continue;CSAVE.sp[H.i]=H.sp=n;for(const c of H.cells)hutCell(H,c);for(const c of H.more)hutCell(H,c);}};

  /* ---------- in the paint menu ---------- */
  /* new paint, or a whole other cabin, runs up it from its foot to the top */
  const spGo=(L,sp)=>{const P=PAINT;if(!P)return;const H=P.H;while(P.q)sweep(9);if((H.sp||null)===sp&&L.every((v,k)=>v===H.look[k]))return;P.q={from:H.look.slice(),to:L.slice(),y:0,t:0};H.look=L.slice();H.sp=sp;CSAVE.look[H.i]=H.look.slice();CSAVE.sp=CSAVE.sp||{};if(sp)CSAVE.sp[H.i]=sp;else delete CSAVE.sp[H.i];cabWrite();sfx('place',sp==='temple'||sp==='crystal'?'stone':'wood');buzz(6);lookMark();};
  lookPut=L=>spGo(L,null);
  sweep=dt=>{const P=PAINT,q=P&&P.q;if(!q)return;q.t+=dt;while(q.t>.045&&P.q){q.t-=.045;const y=q.y++,H=P.H;hutDraw(H,c=>c.y===y);if(dt<1&&y>0&&y<8)for(let k=0;k<7;k++)parts.push({x:H.wx-50+Math.random()*100,y:y*16+Math.random()*16,z:H.wz+3,vx:(Math.random()-.5)*14,vy:16+Math.random()*16,vz:6,drag:2,l:.5,L:.5,f:.2,c:[255,246,214],s:1,bias:30});if(q.y>=GY){P.q=null;findLights();V3.touch(false);}}};
  const lm0=lookMark;lookMark=()=>{lm0();const s=PAINT.H.sp||null;[...lookEl.lastChild.children].forEach((e,i)=>{if(s)e.classList.remove('on');if(!lookTab&&i>=WHOLE.length)e.classList.toggle('on',SPN[i-WHOLE.length]===s);});};
  const ld0=lookDraw;lookDraw=()=>{ld0();if(lookTab||!SPC)return;const b=lookEl.lastChild;SPN.forEach(n=>{const e=document.createElement('button');e.className='it';const[c,g]=px(20,32);SPMIN[n]((x,y,k)=>{g.fillStyle=k;g.fillRect(x,y,1,1);});c.style.cssText='width:40px;height:64px';e.appendChild(c);
      e.onclick=()=>{audio();const P=PAINT;spLoad(n).then(ok=>{if(ok&&PAINT===P&&P)spGo(P.H.look.slice(),n);});};b.appendChild(e);});lookMark();const o=[...b.children].find(e=>e.classList.contains('on'));if(o)b.scrollLeft=o.offsetLeft-b.clientWidth/2+26;};
}
/* the five of them, small: 20 x 32 */
const spHouse=(D,o)=>{const{top,hw,wy,slope,R,Q,T}=o;for(let y=0;y<27;y++)for(let x=0;x<20;x++){const a=Math.abs(x-9.5),e=top+slope(a);if(a<10&&y>=e&&y<e+o.th&&y<wy+2)D(x,y,y<e+1?R[3]:y>=e+o.th-1?R[0]:(x+y*2)%5===0?R[1]:R[2]);else if(y>=e+o.th&&y<24&&a<hw)D(x,y,y%3===0?Q[0]:a>hw-1?Q[1]:Q[2]);}
    for(let x=0;x<20;x++)for(let y=24;y<27;y++)if(Math.abs(x-9.5)<9.6)D(x,y,y===24?T[2]:y===26?T[0]:T[1]);for(let x=6;x<14;x++){D(x,27,T[2]);D(x,28,T[0]);}},
  spPix=(D,x,y,r,k)=>r.forEach((l,j)=>[...l].forEach((c,i)=>{if(k[c])D(x+i,y+j,k[c]);})),spWin=(D,x,y,w,h,f,c)=>{for(let j=-1;j<=h;j++)for(let i=-1;i<=w;i++)D(x+i,y+j,i<0||j<0||i===w||j===h?f:c);};
const SPMIN={
  captain(D){spHouse(D,{top:6,hw:8,wy:17,slope:a=>a*1.02,th:5,R:['#2a1f24','#4a382c','#6b5335','#93714a'],Q:['#0c1428','#1f3650','#2b465f'],T:['#0c1428','#2b465f','#4a6c84']});spPix(D,14,0,['TBBBBB','TBWWB.','TBWWBB','TBBBB.','T.....','T.....','NN....','NN....','NN....'],{T:'#a3743f',B:'#17121e',W:'#e6cfa0',N:'#3b5a70'});
    for(const x of[2,13])spWin(D,x,18,5,3,'#0c1428','#fbe088');for(const x of[4,15])for(let y=18;y<21;y++)D(x,y,'#46291f');spWin(D,9,12,2,2,'#0c1428','#fbe088');spPix(D,8,16,['ODDO','DLLD','DLLD','DDDD','DDDD','DDYD','DDDD','DDDD'],{O:'#a3743f',D:'#6a4029',L:'#fbe088',Y:'#ffd25e'});},
  crystal(D){spHouse(D,{top:5,hw:8,wy:17,slope:a=>a*1.02,th:5,R:['#0f4f8c','#1a72b4','#36b0e6','#a0f2ff'],Q:['#0a56a0','#18aae8','#2ccff4'],T:['#0a56a0','#18aae8','#7cf2ff']});spPix(D,0,5,['.W...','WCB..','WCB..','WCBWB','.CBCB','.CBCB','..BB.'],{W:'#d8fcff',C:'#5cd2f4',B:'#0c82cc'});spPix(D,15,1,['.WB.','.CB.','DDDD','.DE.','.DE.','.DEW','.DEC','..CB'],{W:'#d8fcff',C:'#5cd2f4',B:'#0c82cc',D:'#1a3c5a',E:'#27587a'});spPix(D,8,2,['.WB.','WCB.','.CBW'],{W:'#d8fcff',C:'#5cd2f4',B:'#0c82cc'});
    for(const x of[3,14])spWin(D,x,17,3,4,'#07306a','#c8fff4');spWin(D,9,11,2,2,'#07306a','#c8fff4');for(let y=16;y<24;y++)for(let x=8;x<12;x++)D(x,y,x===8||y===16?'#07306a':y<19&&x<11?'#c8fff4':'#0c82cc');},
  postman(D){spPost(D,{R:['#171b28','#262c3e','#3c4659','#6a748a'],Q:['#0e1a24','#22424f','#2d5461'],T:['#33211f','#785236','#bd9160'],S:'#d03c38',E:'#a4ecfd',C:'#a4ecfd',c:'#1c2232',V:'#47863e',L:'#ece0c8'});},
  evil(D){spPost(D,{R:['#0e0c12','#1c1a20','#302c30','#5a5450'],Q:['#120e10','#2c2320','#3a2f29'],T:['#24161a','#64422a','#a88050'],S:'#0c0a10',E:'#5a5866',C:'#ff3a2a',c:'#0c0c12',V:'#5e463a',L:'#e6d8b4'});},
  temple(D){const S=['#24405c','#5a86a0','#96c4ce','#d0f0f0'];[[5,4],[7,6],[9,8],[11,9],[13,10]].forEach(([y,w])=>{for(let x=10-w;x<10+w;x++){D(x,y,S[3]);D(x,y+1,(x+y)%5?S[2]:S[1]);}});for(let y=15;y<24;y++)for(let x=1;x<19;x++)D(x,y,y===15?S[0]:y===16?S[3]:y===17?(x%2?S[1]:S[2]):x<4||x>15?(x===1||x===16?S[3]:x===3||x===18?S[1]:S[2]):(y+x*0)%3===0?S[1]:S[2]);
    for(let y=24;y<27;y++)for(let x=0;x<20;x++)D(x,y,y===24?S[3]:y===26?S[0]:S[1]);for(let x=6;x<14;x++){D(x,27,S[3]);D(x,28,S[0]);}
    for(let y=17;y<24;y++)for(let x=7;x<13;x++){if(y===17&&(x===7||x===12))continue;D(x,y,x===7||x===12||y===17?S[3]:'#0b1030');}spPix(D,8,19,['.W..','WWW.','.W..','.W..'],{W:'#c4ffee'});spWin(D,5,19,1,3,S[0],'#0b1030');spWin(D,14,19,1,3,S[0],'#0b1030');spPix(D,8,0,['.WC.','WCCB','WCCB','CCBB','.BB.'],{W:'#eafcff',C:'#6cd6ff',B:'#2a78d0'});for(const[x,y]of[[2,13],[3,14],[15,12],[17,14],[17,15],[1,18],[1,19],[16,20],[4,24],[5,24],[15,24]])D(x,y,'#3f7236');for(const x of[0,19]){D(x,17,'#24405c');D(x,18,'#6cd6ff');D(x,19,'#6cd6ff');}}};
function spPost(D,o){spHouse(D,{top:3,hw:7,wy:13,slope:a=>a*1.45-(a>6?(a-6)*.7:0),th:4,R:o.R,Q:o.Q,T:o.T});spPix(D,8,0,['..cc','.cc.','cccc'],{c:o.c});spPix(D,14,2,['GGG','BB.','BB.','BBB','.B.'],{G:'#8c8a92',B:'#b05234'});spPix(D,7,8,['.SSSS.','SSEESS','SEEEES','SEEEES','SSEESS','.SSSS.'].map(l=>l),{S:o.S,E:o.E});
  for(const y of[15,20])for(const x of[4,14])spWin(D,x,y,2,2,o.T[1],o.C);spPix(D,8,15,['LL.L','LL.L'],{L:o.L});spPix(D,8,18,['TTTT','WWWW','WRRW','WWWW','WWWW','WWWW'],{T:o.T[2],W:o.T[1],R:'#d03c38'});for(const[x,y]of[[3,14],[3,17],[2,19],[3,22],[16,14],[17,17],[16,19],[17,22],[2,23],[4,23]])D(x,y,o.V);}
