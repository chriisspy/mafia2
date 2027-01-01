/* MAFIA 2 icons, second set (31 Dec 2026). MADE BY tools/make_icons2.py: change the drawings in mafia2-art/ui2/icons
   and run it again, never this file. The same file is in island/ for the 3D pages.
   ic(name, scale, cls)      an <img>, as before: scale 1-2 the small drawing (or the 16 dot one at 32 px), 3 = 32 px, 4 and up = 48 px
   icAnim(el, name, opt)     plays the hand drawn frames once on an icon (el = the <img class=ic> or anything that holds one) and stops on
                             the still. opt.loop = true or how many times, opt.ms = time a frame. Gives {stop()} back, or null if it has no frames
   ICO2.url(name, size)      data address; size 'small' or 'big' (16 by 16, the default)
   ICO2.size(name, size)     [w, h] in dots
   ICO2.strip(name, size)    {u, w, h, n, seq, ms}: the frames side by side, frame 0 = the still
   ICO2.canvas(name, size)   a canvas at 1 dot = 1 px, ready at once
   ICO2.names / .small / .animated / .has(name) / .island (the 3D pages' own names -> these) */
(function(){
'use strict';
const BIG=/*BIG*/{},SMALL=/*SMALL*/{},ANIM=/*ANIM*/{},SANIM=/*SANIM*/{},ALIAS=/*ALIAS*/{},ROWS=/*ROWS*/{},SROWS=/*SROWS*/{},PAL=/*PAL*/{};
/* the order the frames play in, and how long each stands */
const SEQ={backpack:[[1,2,3,4,3,4,2,5],85],map:[[1,2,2,3,4,0,4],90],shop:[[1,2,3,4,1,2,3],95],gift:[[1,1,2,3,3,2,4],75],chat:[[1,2,3,1,2,3],130],
  coin:[[1,2,3,4,5,0,1,2,3,4,5],60],quest:[[1,1,2,3,4,4],85],menu:[[1,2,3],75],lamp:[[1,2,1,2,2],90],fire:[[1,2,3,1,2,3],100],heart:[[1,2,3,2,2],85],
  friends:[[1,0,2,3,0,2,3],100],fish:[[1,0,2,0,1,3,0,2],85],hand:[[1,2,3,2,1,2,3],85],gear:[[1,2,3,0,1,2,3],60],wheel:[[1,2,3,4,5,6,7,8],80],book:[[1,2,3,2,2,4],95],sleep:[[1,2,1,0,1,2,1],150],use:[[1,1,2,2,0,1,2,2],85]};
const ISLAND={talk:'chat',out:'exit',house:'civilian',Lhouse:'civilian',Lwall:'wall',Lroof:'roof',Ldoor:'door',Ltrim:'trim',Lporch:'porch',cog:'gear',turn:'turn',mbhorn:'horn',mbcase:'gchest',mblever:'lever',mbbox:'postbox',lhdoor:'door',grdoor:'door',
  toss:'coin',cylid:'lid',cybone:'skull',osbone:'skull',cydown:'down2',epitaph:'grave',grspade:'shovel',grhole:'hole',osup:'climb',smhit:'hammer',smair:'bellows',smgrind:'grind',skturn:'turn',gem:'crystal',music:'note',open:'drawer',post:'letter',read:'sign',tick:'check',
  c0:'bricks',c1:'window',c2:'roof',c3:'lamp',c4:'tree',c5:'grass',c6:'crystal',c7:'anchor',c8:'roller',c9:'floor',c10:'sofa',c11:'pot',c12:'bed',c13:'picture'};
/* only these carry data-a (theme.js styles the X by it; on the others it would clash with buttons that use data-a themselves) */
const HIS_OWN={aShop:1,aColl:1,aRewards:1,aCoin:1,aSocial:1,aPencil:1,cross:1};
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k),real=n=>own(BIG,n)||own(SMALL,n)?n:own(ALIAS,n)?ALIAS[n]:null;
const isS=(n,s)=>own(SMALL,n)&&(s==='small'||(typeof s==='number'&&s<=2)||!own(BIG,n)),old=window.ic;
window.ic=function(name,scale,cls){
  const n=real(name),s=Math.max(2,scale||2);if(!n)return old?old(name,scale,cls):'';
  if(name==='coinbig'&&s<=3||name==='coin'&&s<=3)name='aCoin';
  const sm=isS(n,s),k=s>=4?3:2,w=sm?SMALL[n][1]:16,h=sm?SMALL[n][2]:16;
  return `<img class="ic${cls?' '+cls:''}" src="${sm?SMALL[n][0]:BIG[n]}" data-ico="${n}"${HIS_OWN[name]?` data-a="${name}"`:''} width="${w*k}" height="${h*k}" alt="">`;};
const url=(name,size)=>{const n=real(name);return !n?'':isS(n,size)?SMALL[n][0]:BIG[n];};
const size=(name,s)=>{const n=real(name);return !n?null:isS(n,s)?[SMALL[n][1],SMALL[n][2]]:[16,16];};
function strip(name,s){const n=real(name),sm=n&&isS(n,s),A=sm?SANIM:ANIM;if(!n||!own(A,n))return null;const a=A[n],q=SEQ[n];
  return{u:a[0],n:a[1],w:sm?SMALL[n][1]:16,h:sm?SMALL[n][2]:16,seq:q?q[0]:Array.from({length:a[1]-1},(_,i)=>i+1),ms:q?q[1]:75};}
function canvas(name,s){const n=real(name),c=document.createElement('canvas'),x=c.getContext('2d');if(!n)return c;const sm=isS(n,s),w=c.width=sm?SMALL[n][1]:16;c.height=sm?SMALL[n][2]:16;
  const g=(sm?SROWS:ROWS)[n];for(let i=0;i<g.length;i++)if(g[i]!=='.'){x.fillStyle='#'+PAL[g[i]];x.fillRect(i%w,i/w|0,1,1);}return c;}
/* the frames: the strip fills the same <img>, cut to one frame by object-fit, and steps along with a timer */
const ON=new WeakMap(),GOT={};
function got(u){return GOT[u]||(GOT[u]=new Promise(r=>{const i=new Image();i.onload=()=>i.decode?i.decode().then(r,r):r();i.onerror=r;i.src=u;}));}
window.icAnim=function(el,name,opt){
  if(!el)return null;opt=opt||{};let im=el.tagName==='IMG'?el:el.querySelector('img.ic[data-ico]')||el.querySelector('img.ic');
  if(!im&&name){el.insertAdjacentHTML('afterbegin',ic(name,3,'solo'));im=el.querySelector('img.ic');}
  if(!im)return null;if(ON.has(im)){const r=ON.get(im);if(!name||real(name)===r.n)return r;r.stop();}
  const n=real(name||im.dataset.ico);if(!n)return null;const sm=own(SMALL,n)&&im.getAttribute('src')===SMALL[n][0],S=strip(n,sm?'small':'big');if(!S)return null;
  const still=url(n,sm?'small':'big'),ms=opt.ms||S.ms;let i=0,left=opt.loop===true?Infinity:Math.max(1,opt.loop|0),t=0,over=false;
  const at=k=>{im.style.objectPosition=(k*100/(S.n-1))+'% 0';};
  const R={n,stop(){if(over)return;over=true;clearTimeout(t);ON.delete(im);if(im.getAttribute('src')===S.u)im.src=still;im.style.objectFit=im.style.objectPosition='';if(opt.done)opt.done();}};ON.set(im,R);
  const step=()=>{if(over)return;if(!im.isConnected||im.getAttribute('src')!==S.u)return R.stop();if(i>=S.seq.length){i=0;if(--left<=0)return R.stop();at(0);t=setTimeout(step,opt.rest||ms);return;}at(S.seq[i++]);t=setTimeout(step,ms);};
  Promise.all([got(S.u),got(still)]).then(()=>{if(over)return;im.style.objectFit='cover';at(0);im.src=S.u;step();});
  return R;};
window.ICO2={url,size,strip,canvas,has:n=>!!real(n),real,names:Object.keys(BIG),small:Object.keys(SMALL),animated:Object.keys(ANIM),alias:ALIAS,island:ISLAND,pal:PAL};
/* the mine's button and anything else that takes its 16 dot pictures from here */
if(window.M2_ART&&M2_ART.big)for(const k in M2_ART.big)if(real(k)&&own(BIG,real(k)))M2_ART.big[k]={u:BIG[real(k)],w:16,h:16};
})();
