/* PHOTOS ON THE WALLS OF A PARKVILLE HOUSE (1 Jan 2027). Chris: "a feature where people can put a custom photo on their wall and it can be viewed like how you view notes from quests. they can put it
   anywhere on their walls in the cabins or the parkville house", "it can be either a canvas or a picture frame".
   "make it so you can choose a size before selecting a photo and you see the ghost of the canvas, frame, poster, etc in the room to see which one you want"
   The photos themselves, the windows and the big view are the game's (photo.js, asked through PARKBUS.photo). Here each one is a thing for a wall like the other pictures, from 1 block to 3 x 3.
   Its name is '#owner:id:sf2', '#0:blank:sf2' is one with no photo in it yet, and it is made the moment somebody's house says that name, so a friend's photos need nothing beforehand. Its colours are its own (PHC, town.js). */
const PHO=(()=>{const A=INGAME&&INGAME.photo;if(!A||!PARK)return null;
  const IT_=new Map(),RE=/^#(\w+):([-\w]+):([swt][fgcp][123])$/,BX=[13,5,7,14],CK=new Map();let wait=0,late=new Set();
  /* a colour for a photo: its own while there is room (1020 of them), then the nearest */
  const col=h=>{let v=CK.get(h);if(v)return v;let i=PHC.length;if(i%256===0)i++;if(i<1024)PHC[i]=[h>>16,h>>8&255,h&255,0];else{let bd=1e9;PHC.forEach((c,k)=>{if(!c)return;const d=Math.abs(c[0]-(h>>16))+Math.abs(c[1]-(h>>8&255))+Math.abs(c[2]-(h&255));if(d<bd){bd=d;i=k;}});}CK.set(h,v=[i&255,BX[i>>8]]);return v;};
  function make(n){const q=RE.exec(n);if(!q||IT_.size>=240)return null;const k=q[3],[w,h]=A.size(k),W_=Math.ceil(w/16),H_=Math.ceil(h/16),ox=(W_*16-w)>>1,oy=(H_*16-h)>>1,P={n,pix:null,mine:q[1]===A.me(),ids:[]};
    const at3=(x,y,z)=>{const p=P.pix,u=x-ox,v=h-1-(y-oy);if(!p||u<0||v<0||u>=w||v>=h)return 0;return z<A.deep(k,w,h,u,v)?p[v*w+u]:0;},C=[];
    for(let b=0;b<H_;b++)for(let a=0;a<W_;a++)C.push([a,b,0,(x,y,z)=>at3(a*16+x,b*16+y,z)]);
    multi(n,13,C,{mat:'wood',mount:1});const it=P.it=ITEMS[P.i=ITEMS.length-1];IT_.set(n,P);it.cat=-1;
    it.bigs.forEach((g,r)=>g.cells.forEach((c,i)=>{const s='big:'+n+':'+r+':'+i;KEY[c[3]]=s;BYKEY.set(s,c[3]);ITEM_OF[c[3]]=P.i;P.ids.push(c[3]);}));fill(P);return P;}
  /* the picture is here: its blocks are painted, wherever they already hang */
  function fill(P){if(P.pix)return true;const c=A.small(P.n);if(!c)return false;const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;P.pix=[];for(let i=0;i<d.length;i+=4)P.pix.push(col(d[i]<<16|d[i+1]<<8|d[i+2]));
    for(const id of P.ids){M[id].c=null;M[id].n=null;}for(const k of[...ICN.keys()])if(k.startsWith(P.n+':'))ICN.delete(k);late.add(P);if(!wait)wait=setTimeout(()=>{wait=0;const L=[...late].flatMap(p=>p.ids.filter(id=>need(id)));late.clear();try{V3.pal();V3.redo(L);if(G3)V3.touch(false);}catch(e){console.warn('photo',e);}},60);return true;}
  const live=n=>{const q=RE.exec(n);return!!q&&(q[1]!==A.me()||!A.ok()||A.have(n));};   /* one of yours that you deleted is not put back up */
  {const g0=BYKEY.get.bind(BYKEY);BYKEY.get=k=>{if(typeof k!=='string'||k[4]!=='#')return g0(k);const n=k.slice(4).replace(/:\d+:\d+$/,'');if(!live(n))return undefined;if(!IT_.has(n))make(n);return g0(k);};}
  const poll=setInterval(()=>{for(const P of IT_.values())if(!P.pix&&P.it)fill(P);},1500);
  A.told({here(){for(const P of IT_.values())if(!P.pix)fill(P);},
    gone(n){const P=IT_.get(n);if(!P)return;if(HG&&HG.n===n)hang('#0:blank:'+n.slice(-3));const S=new Set(P.ids),op=[],cs=[];for(let i=0;i<W.length;i++)if(S.has(W[i]))cs.push(...breakAt(i,op));if(cs.length)refresh(cs);}});
  /* the drawer of pictures begins with "a photo" */
  {const d0=drawBar;drawBar=function(){const was=shown,r=d0.apply(this,arguments);if(cat===13&&was!==13){const b=document.createElement('button');b.className='it';b.dataset.i=-1;b.id='phoAdd';b.title='Photo';b.onclick=()=>{audio();sfx('tab');hang('#0:blank:'+A.last());};bar.prepend(b);}
    const a=document.getElementById('phoAdd');if(a&&!a.querySelector('img'))a.innerHTML='<img src="'+A.icon()+'" alt="Photo" style="width:44px;height:32px;image-rendering:pixelated">';return r;};}

  /* ---------- a photo goes up: its ghost stays on the wall while the panel (PHOTO.bar) changes what it is and how big, and puts a photo in it. A finger moves it ---------- */
  let HG=null;const full=(x,y,z)=>{const id=inG(x,y,z)?at(x,y,z):0;return!!id&&!!M[baseOf(id)].full;};
  /* where it hangs when you point at this spot: a wall behind all of it, and the spot as near its middle as it goes */
  function spot(it,t){const r=autoRot(it,t.x,t.y,t.z);if(r<0)return null;const C=it.bigs[r&3].cells,n=C.length,m=[0,1,2].map(k=>C.reduce((a,c)=>a+c[k],0)/n),[bx,bz]=RT(0,-1,r&3),o=RT(0,0,r&3),L=C.map(c=>[Math.hypot(c[0]-m[0],c[1]-m[1],c[2]-m[2]),c]).sort((a,b)=>a[0]-b[0]);
    const ok=(x,y,z)=>canPlace(it,x,y,z,r&3)&&C.every(c=>full(x+c[0]+bx-o[0],y+c[1],z+c[2]+bz-o[1]));for(const[,c]of L){const x=t.x-c[0],y=t.y-c[1],z=t.z-c[2];if(ok(x,y,z))return{x,y,z,r:r&3,ok:true,a:2,s:1};}
    const c=L[0][1],H_=Math.max(...C.map(c=>c[1]))+1;return{x:t.x-c[0],y:ROOM?Math.max(ROOM.f+1,Math.min(t.y-c[1],ROOM.f+4-H_)):t.y-c[1],z:t.z-c[2],r:r&3,ok:false,a:2,s:1};}
  const show=()=>{if(HG)A.bar({n:HG.n,ok:!!HG.g&&HG.g.ok&&!!HG.P.pix,set:hang,yes:put,no:stop});};
  /* to begin with, and when a bigger one no longer fits where it hangs: the free bit of wall nearest the spot (or nearest the middle of the screen). Nowhere at all: still on the wall, in red */
  function first(it,t){let b=null,bd=1e9,c=null,cd=1e9;const X=Math.round(me.x/16),Z=Math.round(me.z/16),f=ROOM?ROOM.f:0,T=t&&proj(t.x*16+8,t.y*16+8,t.z*16+8)||[cam.x.p,cam.y.p];for(let y=f+1;y<f+4;y++)for(let z=Z-14;z<Z+15;z++)for(let x=X-14;x<X+15;x++){if(!inG(x,y,z)||ROOM&&!ROOM.plan.has(cc(x,z)))continue;const g=spot(it,{x,y,z});if(!g)continue;const v=proj(x*16+8,y*16+8,z*16+8),d=Math.hypot(v[0]-T[0],v[1]-T[1])+(g.r===0?0:40)+(y===f+2?0:6);if(g.ok&&d<bd){bd=d;b={x,y,z};}if(d<cd){cd=d;c={x,y,z};}}return b||t||c;}
  function hang(n){if(mode!=='build')return;const P=IT_.get(n)||make(n);if(!P)return;if(!HG){HG={was:cur,t:null};if(ROOM)setZoom(1);}   /* a step nearer, to see it well */
    HG.n=n;HG.P=P;cur=P.i;rot=0;manual=false;setTool('build');document.body.classList.add('hanging');HG.g=HG.t&&spot(P.it,HG.t);if(!HG.g||!HG.g.ok){HG.t=first(P.it,HG.t);HG.g=HG.t&&spot(P.it,HG.t);}ghost=HG.g;show();
    const go=()=>{if(!HG||HG.P!==P)return;if(fill(P))show();else setTimeout(go,150);};go();}
  function stop(){if(!HG)return;cur=HG.was;HG=null;ghost=null;document.body.classList.remove('hanging');A.bar(null);if(mode==='build'){if(ROOM)setZoom(-1);turnable();drawBar();}}
  function put(){const g=HG&&HG.g,op=[];if(!g||!g.ok||HG.P.n.startsWith('#0:'))return;if(!doPlace(g.x,g.y,g.z,op,g.r)){sfx('bad');return;}undo.push(op);if(undo.length>80)undo.shift();redo.length=0;stop();}
  {const a0=aim;aim=function(ev,t){if(!HG)return a0(ev,t);const k=pick(ev);if(k&&k.tg){const g=spot(HG.P.it,k.tg);if(g){HG.t={...k.tg};HG.g=g;show();}}ghost=HG.g;return k;};
    const s0=startPaint;startPaint=function(){if(!HG)s0();};const e0=endStroke;endStroke=function(c){if(!HG)return e0(c);if(stroke)clearTimeout(stroke.hold);stroke=null;edge=null;ghost=HG.g;};const d0=dropStroke;dropStroke=function(){d0();if(HG)ghost=HG.g;};
    const y0=eyedrop;eyedrop=function(ev){return HG?false:y0(ev);};const l0=select;select=function(i,q){if(ITEMS[i]&&ITEMS[i].n[0]==='#'){if(IT_.get(ITEMS[i].n).mine)setTimeout(()=>hang(ITEMS[i].n),0);return;}stop();return l0(i,q);};   /* hold a finger on one of yours: another like it */
    const x0=exitBuild;exitBuild=function(){stop();return x0.apply(this,arguments);};cv.addEventListener('pointerleave',()=>{if(HG)ghost=HG.g;});
    document.head.insertAdjacentHTML('beforeend','<style>.hanging :is(.dock,.tools,.hplus){visibility:hidden!important;pointer-events:none!important}</style>');}
  {const i0=itemIcon;itemIcon=function(it,r){return it?i0(it,r):document.getElementById('phoAdd')?.firstChild||document.createElement('i');};}

  /* ---------- looking at one: the hand when you stand by it, or a tap on it ---------- */
  const nameAt=i=>{const id=i>=0&&W[i];if(!id)return null;const it=ITEMS[ITEM_OF[baseOf(id)]];return it&&it.n[0]==='#'?it.n:null;};
  const near=()=>{let b=null,bs=34;const X=me.x>>4,Z=me.z>>4,Y=Math.round(me.y/16);for(let y=Y;y<Y+4;y++)for(let c=-2;c<3;c++)for(let a=-2;a<3;a++){if(!inG(X+a,y,Z+c))continue;const i=ci(X+a,y,Z+c);if(!WS[i])continue;const n=nameAt(i);if(!n)continue;const x=(X+a)*16+8,z=(Z+c)*16+8,d=Math.hypot(x-me.x,z-me.z);if(d>30)continue;const s=pickOf(x,z);if(s<bs){bs=s;b={n,s};}}return b;};
  const act=()=>{if(SIT||ROD||RIDE||DANCE||!IT_.size||A.up())return null;const b=near();if(!b)return null;const u=useNear(),s=seatNear();if(u&&u.s<b.s||s&&pickOf(s.x*16+8,s.z*16+8)<b.s)return null;return{ic:'open',go:()=>A.view(b.n)};};act.room=1;ACTS.splice(1,0,act);
  let dn=null;cv.addEventListener('pointerdown',e=>{dn=mode==='play'&&!CUT&&!TALK&&!DRV?[e.clientX,e.clientY,performance.now()]:null;});
  cv.addEventListener('pointerup',e=>{const d=dn;dn=null;if(!d||mode!=='play'||!IT_.size||A.up()||Math.hypot(e.clientX-d[0],e.clientY-d[1])>9||performance.now()-d[2]>500)return;const k=pick(e),n=k&&k.hit&&inG(k.hit.x,k.hit.y,k.hit.z)&&nameAt(ci(k.hit.x,k.hit.y,k.hit.z));if(n)A.view(n);});
  return{IT:IT_,spot,make,col,near,hang,put,stop,get HG(){return HG;}};})();
