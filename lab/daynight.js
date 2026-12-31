/* DAY AND NIGHT IN THE TOWN (9 Dec 2026, a TEST: his ask after the "GTA 6 as a retro game" video).
   The walk-about town was always daytime. Now a clock runs: dawn, day, golden hour, sunset, dusk, night.
   Three parts, all laid over his own day art (nothing is repainted):
   1. THE WASH: one colour multiplied over the whole picture (white by day, orange at sunset, blue at night).
   2. THE LIGHTS: at night the lamps, bulbs and hut windows cut real holes of light in that wash, so the ground and the
      people near a lamp keep their true colours; the old night glows go on top.
   3. SUN SHADOWS: every hut, building, tree, post and person throws a purple shadow that points away from the sun,
      long in the morning and evening, short at noon, gone at night. Each shadow is the thing's own shape laid flat,
      built at art size and kept, so it stays on the one pixel grid.
   Only on while testing: on this computer (localhost) or with ?dn in the address. The little bar at the top is the test
   control (drag = pick a time, AUTO = let the clock run). Wraps drawScene, drawProp and present; touches no other file's data. */
(function(){
  const TEST=true;
  const LAB=TEST||/[?&]dn\b/.test(location.search);   /* the test bar and the creepy man: only here, until his quest is built */
  /* THE GAME CLOCK (9 Dec, his pick: "A, fast game clock"): one day = 48 real minutes, counted from the server's clock, so everyone sees the same time.
     The server works it out the same way (functions/index.js, gameF). */
  const DN=window.DN={len:2880,hold:null,f:.5,nk:0,pending:false};   /* len = seconds for one whole day */
  const lerp=(a,b,k)=>a+(b-a)*k,sm=(a,b,v)=>{const k=Math.max(0,Math.min(1,(v-a)/(b-a)));return k*k*(3-2*k);};
  const NIGHT=[84,98,178];
  const KEYS=[[0,NIGHT],[.19,NIGHT],[.245,[236,172,176]],[.30,[255,240,224]],[.36,[255,255,255]],[.66,[255,255,255]],[.735,[255,216,164]],[.79,[250,154,112]],[.84,[150,108,170]],[.89,NIGHT],[1,NIGHT]];
  const RISE=.22,SET=.80;
  function tintAt(f){for(let i=1;i<KEYS.length;i++)if(f<=KEYS[i][0]){const a=KEYS[i-1],b=KEYS[i],k=(f-a[0])/(b[0]-a[0]||1);return[0,1,2].map(j=>Math.round(lerp(a[1][j],b[1][j],k)));}return NIGHT;}
  function now(){if(DN.hold!=null)return DN.hold;let t=Date.now();try{t=serverNow();}catch(e){}return(((t/1000+(DN.skew||0))%DN.len+DN.len)%DN.len)/DN.len;}   /* DN.skew (12 Dec, sleepskip.js): the seconds this town has slept through */
  /* (31 Dec 2026, his catch: "glimmerbait at night still says only glows at night ... night time should be when the sun goes down") NIGHT IS FROM THE SUN GOING DOWN TO THE SUN COMING UP, 18:00 to 06:00: the 3D sky is dark by 18:20 and this still said day until 19:37. The server has the same two numbers (functions/index.js gNight), and so has the bed (sleepskip.js) */
  const nightOf=f=>f>=.75||f<.25;
  window.gameClock=()=>{const f=now(),m=Math.floor(f*1440);return{f,night:nightOf(f),text:String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')};};
  /* the sun: sx, sy = how far a shadow runs sideways and down the screen for each pixel of height; a = how dark */
  function sun(f){if(f<=RISE||f>=SET)return null;const a=Math.PI*(f-RISE)/(SET-RISE),up=Math.sin(a),st=sm(0,.22,up);if(st<=.02)return null;
    const q=v=>Math.round(v*16)/16;return{sx:q(-Math.cos(a)*.62),sy:q(.24+.1*up),a:.44*st};}   /* (his note, 9 Dec: "slightly less long/stretched") was .95 sideways, .28 to .42 down */

  /* ---- a thing's shadow: its own outline in purple, laid flat and leaned away from the sun. Kept per picture until the sun moves a step ---- */
  const SHC=new WeakMap(),COL='#2c2080';
  /* (17 Dec, his note: "extremely low FPS in the main town during the day") when the sun moves a step every shadow on the screen used to be made again in the
     same picture. BUD = how many may be remade in one picture; the rest keep the one they had (a 1/16 step old) until their turn. A new thing's is always made at once. */
  const BUD={n:0};
  function shadowOf(im,gr,sx,sy,flip){const kk=gr*2+(flip?1:0);let M=SHC.get(im);if(!M)SHC.set(im,M=new Map());let e=M.get(kk);if(e&&e.sx===sx&&e.sy===sy)return e;if(e&&BUD.n<=0)return e;if(e)BUD.n--;else if(M.size>6)M.clear();
    const w=im.width,run=Math.ceil(Math.abs(sx)*gr),cw=w+run+2,ch=Math.ceil(sy*gr)+2,ox=sx<0?run+1:1;
    const c=mk(cw,ch),x=c.getContext('2d');x.imageSmoothingEnabled=false;
    x.setTransform(flip?-1:1,0,-sx,-sy,ox+sx*gr+(flip?w:0),sy*gr+1);x.drawImage(im,0,0,w,gr+1,0,0,w,gr+1);
    x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='source-in';x.fillStyle=COL;x.fillRect(0,0,cw,ch);
    e={sx,sy,c,ox};M.set(kk,e);return e;}
  /* the shadow of a thing lying down: its bottom edge, swept along the ground the way the sun throws it for as far as the thing is tall (T) */
  function closeUp(c,x){
    try{const W=c.width,H=c.height,g=x.getImageData(0,0,W,H),d=g.data,A=(X,Y)=>X>=0&&Y>=0&&X<W&&Y<H&&d[(Y*W+X)*4+3]>0;let ref=-1;for(let i=3;i<d.length;i+=4)if(d[i]){ref=i-3;break;}
      if(ref>=0)for(let pass=0;pass<3;pass++){const add=[];for(let Y=0;Y<H;Y++)for(let X=0;X<W;X++)if(!A(X,Y)&&(((A(X-1,Y)||A(X-2,Y))&&(A(X+1,Y)||A(X+2,Y)))||((A(X,Y-1)||A(X,Y-2))&&(A(X,Y+1)||A(X,Y+2)))))add.push((Y*W+X)*4);
        if(!add.length)break;for(const i of add){d[i]=d[ref];d[i+1]=d[ref+1];d[i+2]=d[ref+2];d[i+3]=255;}}
      x.putImageData(g,0,0);}catch(err){}
  }
  /* A 3D STACKED THING'S OWN SHADOW (9 Dec, his catch: the car's shadow climbed up above the car and was not cut off along its top edge). A stack is a floor
     plan lifted up slice by slice, so its true shadow is known: the floor plan itself (every slice laid flat on the ground, turned the way it faces)
     swept along the ground the way the sun throws it, as far as the thing is tall. Nothing is guessed from the outline any more. */
  const SLIE={};
  /* (17 Dec) a canvas made for reading lives in the slow memory; what is drawn every picture is a plain copy of it */
  function plain(c){const k=mk(c.width,c.height);k.getContext('2d').drawImage(c,0,0);return k;}
  function stackLie(name,D,row,ai,sx,sy,T){const key=name+'|'+row+'|'+ai+'|'+T;{const e=SLIE[key];if(e&&((e.sx===sx&&e.sy===sy)||BUD.n<=0))return e;if(e)BUD.n--;}const im=IMG['stack/'+name];if(!im)return null;
    const S0=D.s,h=Math.round(S0*D.squash),W=S0+4,H=h+D.n+4,f=mk(W,H),g=f.getContext('2d');g.imageSmoothingEnabled=false;const sl=stackSlices(im,D,row),a=ai/48*Math.PI*2;
    for(let z=0;z<D.n;z++){g.setTransform(1,0,0,D.squash,W/2,H-2-h/2);g.rotate(a);g.drawImage(sl[z],-S0/2-1,-S0/2-1);}
    g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-in';g.fillStyle=COL;g.fillRect(0,0,W,H);
    const sc=D.px===1?1:2,run=Math.ceil(Math.abs(sx)*T),ox=sx<0?run+1:1,c=mk(W*sc+run+2,H*sc+Math.ceil(sy*T)+2),x=c.getContext('2d',{willReadFrequently:true});x.imageSmoothingEnabled=false;
    for(let t=0;t<=T;t+=.5)x.drawImage(f,ox+Math.round(sx*t),Math.round(sy*t),W*sc,H*sc);closeUp(c,x);
    return SLIE[key]={c:plain(c),ox,sx,sy};}
  const LIE=new WeakMap();
  function lieOf(im,sx,sy,T){let M=LIE.get(im);if(!M)LIE.set(im,M=new Map());let e=M.get(T);if(e&&((e.sx===sx&&e.sy===sy)||BUD.n<=0))return e;if(e)BUD.n--;const B=baseOf(im),w=im.width,h=im.height,run=Math.ceil(Math.abs(sx)*T),ox=sx<0?run+1:1;
    const ln=mk(w,h),lg=ln.getContext('2d');lg.fillStyle=COL;/* (his note: "it breaks up in some parts, make it all solid with no gap lines") not a thin line along the bottom edge (it tore wherever the edge
       stepped more than a pixel or two): each column is filled from its bottom up, at least far enough to reach its neighbours' bottoms, so the sweep is one solid shape */
    if(B.bc){const up=Math.max(3,Math.round(B.th*.45));for(let i=0;i<w;i++){const b0=B.bc[i];if(b0<0)continue;let hi=b0-up;for(const j of[i-1,i+1])if(j>=0&&j<w&&B.bc[j]>=0)hi=Math.min(hi,B.bc[j]-1);lg.fillRect(i,hi,1,b0-hi+1);}}
    const c=mk(w+run+2,h+Math.ceil(sy*T)+2),x=c.getContext('2d',{willReadFrequently:true});x.imageSmoothingEnabled=false;for(let t=0;t<=T;t+=.25)x.drawImage(ln,ox+Math.round(sx*t),Math.round(sy*t));
    /* then every little hole and slit left inside is filled (a clear pixel with shadow within 2 pixels on both sides of it, across or up and down) */
    closeUp(c,x);
    e={sx,sy,c:plain(c),ox};M.set(T,e);return e;}
  /* which picture a person is showing right now (the same choice drawChar makes) */
  /* returns the picture, ax = how far its left edge is from their spot, and for the 3D and flying outfits: top = where its top row is above their spot,
     hov = how high off the ground it floats (the shadow lands that much further along) */
  function personImg(p){const set=SP[p.name];if(!set||p.pose==='dead'||p.noShadow||(p.alpha??1)<.5)return null;
    if(STACK[p.name]){   /* a sprite-stacked outfit, car or ride (9 Dec, his ask): the very picture drawStack is showing, at the angle it is turned to */
      const D=STACK[p.name],st=p.e?STK.st.get(p.e):STK.named[p.name+(p.phase||0)],a=p.ang!=null?p.ang-Math.PI/2:st&&st.a;if(a==null||D.cols)return null;
      const ai=((Math.round(a/(Math.PI*2)*48)%48)+48)%48,im=stackFrame(p.name,D.walk&&p.walk?3+Math.floor(p.t/170)%2:Math.floor(p.t/320)%2,ai,p.tint);if(!im)return null;
      const hov=D.ground?0:D.hover+(p.rise||0)*40,h=im.height,top=h-(D.px===1?2:4)-(D.ground?Math.round(D.s*D.squash*(D.px===1?.5:1)):0);
      const zh=D.n*(D.px===1?1:2),row=D.walk&&p.walk?3+Math.floor(p.t/170)%2:Math.floor(p.t/320)%2;return{im,ax:im.width>>1,flip:false,top,hov,lie:D.ground&&zh<im.width*.6?Math.max(4,Math.round(zh*.8)):0,sk:[p.name,D,row,ai]};}
    if(FLY[p.name]){const pk=poseKey({...p,pose:'walk',fly:1}),P=set.poses&&set.poses[pk];if(!P||!P.img)return null;return{im:P.img,ax:Math.round(P.ax),flip:false,hov:4};}   /* the flying carpet */
    let pk=null;if(p.pose)pk=poseKey(p);else if(p.walk&&set.poses&&set.poses.walk_front_0)pk=poseKey({...p,pose:'walk'});
    const P=pk&&set.poses&&set.poses[pk];if(P&&P.img)return{im:P.img,ax:Math.round(P.ax),flip:false};
    const d=set[p.dir||'front']||set.front;if(!d||!d.frames)return null;return{im:d.frames[0][0],ax:Math.floor(d.w/2),flip:!!d.flip};}
  /* WHERE A THING REALLY STANDS (his note, 9 Dec: "coming out of the base of any building, object, person, not from the very bottom of the image").
     Read once from the picture itself: bot = its lowest solid row (never start a shadow in the empty rows under it); wide = the lowest row that is
     still about as wide as the thing's body. A building's or hut's picture ends in steps, a carpet or a sign that stick out in front of the wall:
     those are narrow, so 'wide' is the foot of the WALL, and that is where its shadow starts. */
  const BASE=new WeakMap();
  function baseOf(im){let b=BASE.get(im);if(b)return b;const w=im.width,h=im.height;b={bot:h-1,wide:h-1,L:null,R:null};
    try{const c=mk(w,h),x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0);const d=x.getImageData(0,0,w,h).data,W=new Int32Array(h),LL=new Int16Array(h),RR=new Int16Array(h);b.L=LL;b.R=RR;let bot=-1,mx=0;
      for(let y=0;y<h;y++){let l=-1,r=-1;for(let i=0;i<w;i++)if(d[(y*w+i)*4+3]>128){if(l<0)l=i;r=i;}W[y]=l<0?0:r-l+1;LL[y]=l;RR[y]=r;if(W[y]){bot=y;if(y>h*.45)mx=Math.max(mx,W[y]);}}
      if(bot>=0){
        /* A THING LYING DOWN (9 Dec, his notes: a log's shadow "should be the length of the log", and the car's "doesn't make sense either"): bc = the lowest
           solid pixel of every column (where it meets the ground all along), th = how thick it is. It is lying down if that bottom edge runs at a slant
           from one end to the other (a log, a car seen at an angle), or if it is much longer than it is tall. */
        const bc=new Int16Array(w).fill(-1),tk=[];let x0=-1,x1=-1,top=h;for(let i=0;i<w;i++){let lo=-1,n=0;for(let y=0;y<h;y++)if(d[(y*w+i)*4+3]>128){lo=y;n++;if(y<top)top=y;}bc[i]=lo;if(lo>=0){if(x0<0)x0=i;x1=i;tk.push(n);}}
        b.bc=bc;tk.sort((p,q)=>p-q);b.th=tk[tk.length>>1]||1;const sw=x1-x0+1,shh=bot-top+1,m=Math.max(1,Math.round(sw*.15));
        const av=(f,t)=>{let a=0,n=0;for(let i=f;i<=t;i++)if(bc[i]>=0){a+=bc[i];n++;}return n?a/n:bot;};
        b.lie=sw>=14&&shh<=60&&(Math.abs(av(x0,x0+m)-av(x1-m,x1))>=shh*.33&&sw>=shh||sw>=shh*1.8);
        b.bot=bot;b.wide=bot;for(let y=bot;y>h*.45;y--)if(W[y]>=mx*.72){b.wide=y;break;}}}catch(e){}
    BASE.set(im,b);return b;}
  /* (17 Dec) a person's foot row: all of an outfit's pictures are read in ONE go the first time it is seen. One at a time, every new step and pose was its own
     read from the screen's memory, a small stutter each */
  const BOT=new WeakMap();
  function botOf(im,set){let b=BOT.get(im);if(b!=null)return b;const L=[],add=q=>{if(q&&q.width&&q.height<200&&q.width<200&&!BOT.has(q)&&!L.includes(q))L.push(q);};add(im);
    for(const k of['front','back','left','right']){const d=set&&set[k];if(d&&d.frames&&d.frames[0])add(d.frames[0][0]);}if(set&&set.poses)for(const k in set.poses){if(L.length>=160)break;add(set.poses[k]&&set.poses[k].img);}
    if(!L.includes(im)){b=baseOf(im).bot;BOT.set(im,b);return b;}
    const CW=Math.max(...L.map(q=>q.width)),CH=Math.max(...L.map(q=>q.height)),N=Math.max(1,Math.floor(2000/CW)),c=mk(CW*Math.min(N,L.length),CH*Math.ceil(L.length/N)),x=c.getContext('2d',{willReadFrequently:true});
    L.forEach((q,i)=>x.drawImage(q,i%N*CW,Math.floor(i/N)*CH));const W=c.width,d=x.getImageData(0,0,W,c.height).data;
    L.forEach((q,i)=>{const X0=i%N*CW,Y0=Math.floor(i/N)*CH;let y=q.height-1;out:for(;y>0;y--)for(let k=0;k<q.width;k++)if(d[((Y0+y)*W+X0+k)*4+3]>128)break out;BOT.set(q,y>0?y:q.height-1);});
    return BOT.get(im);}
  /* THE OLD PAINTED SHADOW (9 Dec, his note: "remove the old base direct down shadow from the trees and plants"): the trees' and plants' pictures have a
     see-through navy patch painted under them, straight down. With real shadows it reads as a second, wrong one. Taken out of each picture once
     (a see-through, dark pixel is only ever that patch: the art itself is solid), a copy is used so the real art file is never touched. */
  const BARE=new WeakMap();
  function bare(im){if(!im||!im.width)return im;let c=BARE.get(im);if(c)return c;c=im;
    try{const w=im.width,h=im.height,k=mk(w,h),x=k.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0);const g=x.getImageData(0,0,w,h),d=g.data;let n=0;
      for(let i=0;i<d.length;i+=4){const a=d[i+3];if(a>30&&a<200&&d[i]+d[i+1]+d[i+2]<200){d[i+3]=0;n++;}}
      if(n){x.putImageData(g,0,0);c=plain(k);}}catch(e){}
    BARE.set(im,c);BARE.set(c,c);return c;}
  const sl=mk(1,1),slx=sl.getContext('2d');const sb=mk(1,1),sbx=sb.getContext('2d');
  /* CONTACT SHADOWS (9 Dec, his ask: "the contact shadow looks like a soft shadow at the base and contact to the ground", like the South's stalls, on
     everything): a short, darker, soft band hugging the foot of every thing, there all day and all night, under the long sun shadow. A wide thing gets a
     band as wide as its foot (a hair wider); a thin thing (a post, a trunk) and a person get a small oval. One layer, so they join like the sun shadows.
     For people it takes the place of the game's own round black shadow, in the same size. */
  const cl=mk(1,1),clx=cl.getContext('2d'),cb=mk(1,1),cbx=cb.getContext('2d'),CCOL='#1c144e';
  /* (9 Dec, his notes after seeing it: "VERY subtle and fade and not have a harsh edge visible", and "ALWAYS in the long shadow and can't go outside of it")
     so: it is laid down in thin rows that fade out going away from the foot, softened, drawn faint, and then CUT to the shape of the sun shadow layer:
     it only ever darkens the first few pixels of a thing's own long shadow. No sun, no contact shadow. */
  /* AT NIGHT (9 Dec, his call: "the night shadows should just be a very soft shadow under the characters, objects, assets", and no shadow for the UFO):
     night=true lays the same faded bands under everything with no sun shadow to sit in, softer still and fainter. It fades in as the sun goes down.
     The game's own round black shadow is never drawn in these places, and nothing that flies has a night shadow. */
  const BANDS={};
  /* (23 Dec, the lag at the Deep Seas) A SHADOW LAYER IS ONLY LAID WHERE THERE IS A SHADOW: the box round everything put on it. It was the whole screen, softened five to
     twelve times and laid down again at the phone's full sharpness, for one small shadow under your feet. */
  const BX=[0,0,0,0],bx0=()=>{BX[0]=BX[1]=1e9;BX[2]=BX[3]=-1e9;},bxAdd=(x,y,w,h)=>{if(x<BX[0])BX[0]=x;if(y<BX[1])BX[1]=y;if(x+w>BX[2])BX[2]=x+w;if(y+h>BX[3])BX[3]=y+h;};
  const bxBox=e=>{if(DN.wide)return[0,0,cam.lw,cam.lh];/* (a test: the old whole screen) */const x=Math.max(0,Math.floor(BX[0])-e),y=Math.max(0,Math.floor(BX[1])-e),w=Math.min(cam.lw,Math.ceil(BX[2])+e)-x,h=Math.min(cam.lh,Math.ceil(BX[3])+e)-y;return w>0&&h>0?[x,y,w,h]:null;};
  function contacts(people,occ,objs,keep,s,night){
    const k0=cam.hi?Math.min(S,2):1,tw=cam.lw*k0,th=cam.lh*k0;if(cl.width!==tw||cl.height!==th){cl.width=tw;cl.height=th;}clx.setTransform(1,0,0,1,0,0);clx.globalCompositeOperation='source-over';clx.globalAlpha=1;clx.clearRect(0,0,tw,th);clx.setTransform(k0,0,0,k0,0,0);clx.imageSmoothingEnabled=false;
    bx0();const F=[1,1,1,.8,.6,.42,.28,.16,.08];   /* row by row, from 2 rows above the foot (under the thing) down to 6 below it */
    const band=(x,y,w)=>{w=Math.round(w);let c=BANDS[w];if(!c){c=BANDS[w]=mk(w+12,F.length);const q=c.getContext('2d');q.fillStyle=CCOL;for(let i=0;i<F.length;i++){q.globalAlpha=F[i];const g=i>3?i-3:0;q.fillRect(5-g,i,w+2+g*2,1);}}clx.drawImage(c,x-6,y-2);bxAdd(x-6,y-2,c.width,c.height);};
    const put=(im,wx,wy,gl,wall)=>{if(!im||!im.width)return;const B=baseOf(im),gr=wall?B.wide:Math.min(B.bot,Math.round(gl-wy));if(!wall&&B.lie){if(night){const e=lieOf(im,0,.3125,3),qx=X(wx),qy=Y(wy);if(qx<cam.lw+20&&qx+im.width>-20&&qy<cam.lh+8&&qy+im.height>-8){clx.drawImage(e.c,qx-e.ox,qy+1);bxAdd(qx-e.ox,qy+1,e.c.width,e.c.height);}}return;}if(gr<3||!B.L||B.L[gr]<0)return;
      const px=X(wx),py=Y(wy)+gr;if(px>cam.lw+20||px+im.width<-20||py<-8||py>cam.lh+8)return;
      let l=B.L[gr],r=B.R[gr];for(let y=gr-1;y>=gr-3&&y>=0;y--)if(B.L[y]>=0){l=Math.min(l,B.L[y]);r=Math.max(r,B.R[y]);}band(px+l,py,r-l+1);};
    for(const o of objs||[]){if(!o||!o.img||o.flat||!(o.base>o.y+3))continue;put(o.img,o.x,o.y,o.base,o.prof||o.ci!=null||(o.img.width>=60&&o.fw==null));}
    for(const o of occ||[]){if(o.base>1e8)continue;put(dayImg('prop/'+o.k),o.x,o.y,o.base);}
    for(const p of people){if((!night&&!p.sunSh)||keep.has(p)||FLY[p.name]||p.pose==='dead'||(p.alpha??1)<.5)continue;const D=STACK[p.name],set=SP[p.name];if(!set||!set.front||(D&&!D.ground))continue;
      const w=Math.round((D?D.s*(D.px===1?1:2):set.front.w)*.5);band(XP(p.x)-w/2,YP(p.y)-1,w);}
    const Q=bxBox(3);if(!Q)return;const[qx,qy,qw,qh]=Q;
    clx.setTransform(1,0,0,1,0,0);clx.globalAlpha=1;if(!night){clx.globalCompositeOperation='destination-in';clx.drawImage(sl,0,0);clx.globalCompositeOperation='source-over';}   /* only where the long shadow is */
    if(cb.width!==cam.lw||cb.height!==cam.lh){cb.width=cam.lw;cb.height=cam.lh;}cbx.globalCompositeOperation='source-over';cbx.globalAlpha=1;cbx.clearRect(0,0,cb.width,cb.height);
    cbx.globalCompositeOperation='lighter';cbx.imageSmoothingEnabled=true;for(const[dx,dy,w]of night?[[0,0,.2],[1,0,.12],[-1,0,.12],[0,1,.12],[0,-1,.12],[2,0,.06],[-2,0,.06],[0,2,.06],[1,1,.05],[-1,1,.05],[1,-1,.05],[-1,-1,.05]]:[[0,0,.4],[1,0,.15],[-1,0,.15],[0,1,.15],[0,-1,.15]]){cbx.globalAlpha=w;cbx.drawImage(cl,qx*k0,qy*k0,qw*k0,qh*k0,qx+dx,qy+dy,qw,qh);}cbx.globalAlpha=1;
    lx.save();lx.globalAlpha=night?.34*(1-(s?Math.min(1,s.a/.44):0)):.3*Math.min(1,s.a/.44);lx.drawImage(cb,qx,qy,qw,qh,qx,qy,qw,qh);lx.restore();}
  /* (10 Dec: ships and boats had a sun shadow on the Deep Ocean for a few hours; his call the same day: "remove the ships shadows". Gone.) */
  const RIM=new WeakMap();
  function shadows(people,occ,objs,s){
    /* ONE layer for every shadow (his note, 9 Dec: two shadows that meet become one, never a darker patch). In smooth-follow mode the layer is at the screen's sharpness, so a person's shadow sits on the same screen pixel as their feet */
    BUD.n=3;const k0=cam.hi?Math.min(S,2):1,tw=cam.lw*k0,th=cam.lh*k0;   /* (17 Dec) was S: four times the painting on a phone, for a layer that is shrunk to art size straight after */if(sl.width!==tw||sl.height!==th){sl.width=tw;sl.height=th;}slx.setTransform(1,0,0,1,0,0);slx.clearRect(0,0,tw,th);slx.setTransform(k0,0,0,k0,0,0);slx.imageSmoothingEnabled=false;
    bx0();const lay=(c,x,y)=>{slx.drawImage(c,x,y);bxAdd(x,y,c.width,c.height);};
    const put=(im,wx,wy,gl,wall)=>{if(!im||!im.width)return;const B=baseOf(im),gr=wall?B.wide:Math.min(B.bot,Math.round(gl-wy));if(gr<3)return;
      if(!wall&&B.lie){const e=lieOf(im,s.sx,s.sy,Math.max(4,Math.min(14,Math.round(B.th*.7)))),px=X(wx),py=Y(wy);if(px>cam.lw+60||px+im.width<-60||py>cam.lh+20||py+im.height<-20)return;lay(e.c,px-e.ox,py);return;}
      const k=gr>70?.5:gr>40?.75:1,sx=Math.round(s.sx*k*16)/16,sy=Math.round(s.sy*k*16)/16;   /* tall things throw a shorter shadow, or a hut's would cross the whole square */
      const px=X(wx),py=Y(wy)+gr;if(px>cam.lw+140||px+im.width<-140||py<-(im.height*Math.abs(sy)+48)||py>cam.lh+90)return;   /* (11 Dec, his catch: "the shadows flicker on and off sometimes" as you walk) a thing whose foot had just gone off the top of the screen lost its whole shadow at once, though the shadow still reached down into view: now it stays until the shadow itself has left */
      const e=shadowOf(im,gr,sx,sy,false);lay(e.c,px-e.ox,py-1);
      /* a building is a box, not a flat board: the same shadow again from the middle and the back of its floor, so it hugs the side the sun is not on
         and never leaves a bare wedge between the wall and the shadow */
      if(!wall&&B.L){let mw=0;for(let y=gr;y>gr-6&&y>=0;y--)if(B.L[y]>=0)mw=Math.max(mw,B.R[y]-B.L[y]+1);   /* (his note: "the shadow under the bush without any gap") a round-bottomed thing: the shadow starts a little way UNDER it, so no ground shows between the two */
        if(mw>=8&&gr>8)for(const d of mw>=14?[2,4]:[2])lay(e.c,px-e.ox,py-1-d);}
      if(wall){const dep=Math.min(22,Math.round(gr*.16));for(let d=4;d<=dep;d+=4)lay(e.c,px-e.ox,py-1-d);}};
    for(const o of objs||[]){if(!o||!o.img||o.flat||!(o.base>o.y+3))continue;   /* a thing sorted at its own top edge lies flat on the ground (a rug, a puddle, a mark): no shadow */
      put(o.img,o.x,o.y,o.base,o.prof||o.ci!=null||(o.img.width>=60&&o.fw==null));}   /* buildings and huts: from the foot of the wall */
    for(const o of occ||[]){if(o.base>1e8)continue;put(dayImg('prop/'+o.k),o.x,o.y,o.base);}
    for(const p of people){let g=null;try{g=personImg(p);}catch(e){}if(!g)continue;const hov=g.hov||0,q=v=>Math.round(v*S)/S;if(g.lie){const e=stackLie(g.sk[0],g.sk[1],g.sk[2],g.sk[3],s.sx,s.sy,g.lie)||lieOf(g.im,s.sx,s.sy,g.lie);lay(e.c,XP(p.x)-g.ax-e.ox,YP(p.y)-g.top);p.sunSh=true;continue;}
      const gr=botOf(g.im,STACK[p.name]?null:SP[p.name]),e=shadowOf(g.im,gr,s.sx,s.sy,g.flip);if(gr<3)continue;
      lay(e.c,XP(p.x)-g.ax-e.ox+q(s.sx*hov),YP(p.y)-(g.top!=null?g.top:g.im.height)+gr-(g.top!=null?1:0)+q(s.sy*hov));   /* from the lowest solid row: the feet, not the picture's edge */p.sunSh=true;}   /* their sun shadow replaces the round one under the feet (two would overlap) */
    /* (17 Dec) on the ship a shadow stays on her deck: what would fall past her hull onto the water is cut away */
    for(const o of DN.deck||[]){let R=RIM.get(o.img);const G=48;if(!R){R=mk(o.img.width+G*2,o.img.height+G*2);const q=R.getContext('2d');q.fillRect(0,0,R.width,R.height);q.globalCompositeOperation='destination-out';q.drawImage(o.img,G,G);RIM.set(o.img,R);}
      slx.globalCompositeOperation='destination-out';slx.drawImage(R,X(o.x)-G,Y(o.y)-G);slx.globalCompositeOperation='source-over';}
    /* SOFT EDGES (his note, 9 Dec: "a little less harsh edged"): the layer is laid down five times, one art pixel apart, a fifth each, so every edge
       fades over a couple of art pixels. Done at art size, so the soft steps are still whole pixels of the one grid. */
    const Q=bxBox(3);if(!Q)return;const[qx,qy,qw,qh]=Q;
    if(sb.width!==cam.lw||sb.height!==cam.lh){sb.width=cam.lw;sb.height=cam.lh;}sbx.globalCompositeOperation='source-over';sbx.clearRect(0,0,sb.width,sb.height);
    sbx.globalCompositeOperation='lighter';sbx.imageSmoothingEnabled=true;for(const[dx,dy,w]of[[0,0,.68],[1,0,.08],[-1,0,.08],[0,1,.08],[0,-1,.08]]){sbx.globalAlpha=w;sbx.drawImage(sl,qx*k0,qy*k0,qw*k0,qh*k0,qx+dx,qy+dy,qw,qh);}   /* (his note: "SLIGHTLY less hard", not blurry) mostly the sharp shape, with a faint one-pixel fringe */sbx.globalAlpha=1;
    /* laid ON the ground (not multiplied into it): a multiplied purple all but vanished on the dark green grass and was vivid on snow, so a hut's shadow
       looked as if it only began where the snow did (his "there's a gap"). This way it is the same strength on grass, stone and snow. */
    lx.save();lx.globalAlpha=s.a*.8;lx.drawImage(sb,qx,qy,qw,qh,qx,qy,qw,qh);lx.restore();}

  /* ---- the wash, with the lights cut out of it ---- */
  const ll=mk(1,1),llx=ll.getContext('2d');
  const TAV_LIT=[[25,91,30,.9],[46,91,30,.9],[129,91,30,.9],[149,91,30,.9],[66,93,22,.95],[108,93,22,.95],[87,104,34,.5]];   /* on the Tavern's own picture: x, y, how wide, how strong (the last: the light spilling out at the door) */
  const SPOTS={};
  function wash(t){const f=DN.f,c=tintAt(f),nk=DN.nk;if(nk<=0&&c[0]>=254&&c[1]>=254&&c[2]>=254)return;
    if(ll.width!==cam.lw||ll.height!==cam.lh){ll.width=cam.lw;ll.height=cam.lh;}
    llx.globalCompositeOperation='source-over';llx.fillStyle=`rgb(${c})`;llx.fillRect(0,0,ll.width,ll.height);
    if(nk>0){llx.globalCompositeOperation='lighter';
      const spot=(wx,wy,r,col,a,seed)=>{const x=X(wx),y=Y(wy);if(x<-r||y<-r||x>cam.lw+r||y>cam.lh+r)return;const fl=1+.06*Math.sin(t*.004+seed*1.7)+.04*Math.sin(t*.011+seed);
        const k=col+'|'+r;let c=SPOTS[k];if(!c){const R=Math.ceil(r);c=SPOTS[k]=mk(R*2,R*2);const q=c.getContext('2d'),g=q.createRadialGradient(R,R,0,R,R,r);g.addColorStop(0,`rgba(${col},1)`);g.addColorStop(.45,`rgba(${col},.45)`);g.addColorStop(1,`rgba(${col},0)`);q.fillStyle=g;q.fillRect(0,0,R*2,R*2);}
        llx.globalAlpha=Math.max(0,Math.min(1,a*nk*fl));llx.drawImage(c,Math.round(x-c.width/2),Math.round(y-c.height/2));llx.globalAlpha=1;};
      if(DN.place!=='town'){const B=GLOWS.base&&GLOWS.base[DN.place];(B||[]).forEach((g,i)=>spot(g.x,g.y,g.r*1.6,g.col,Math.min(.95,g.a*3),i+7));(GLOWS[DN.place]||[]).forEach((g,i)=>spot(g.x,g.y,g.r*1.6,g.col,Math.min(.95,g.a*3),i+60));}   /* another place: whatever lights he has put there in the map builder */
      else{const GS=glSrc();spot(GS.sq.x,GS.sq.y,GS.sq.r*.8,'255,170,90',.3,1);
      GS.lamps.forEach((g,i)=>spot(g.x,g.y+10,g.r*1.9,'255,196,130',.95,i));
      GS.bulbs.forEach((g,i)=>spot(g.x,g.y+6,g.r*3,'255,186,120',.5,i*3+2));
      (GLOWS.town||[]).forEach((g,i)=>spot(g.x,g.y,g.r*1.6,g.col,Math.min(.95,g.a*3),i+40));
      {const tv=typeof BUILDINGS!=='undefined'&&BUILDINGS.find(b=>b.k==='tavern');if(tv)TAV_LIT.forEach(([x,y,r,al],i)=>spot(tv.x+x,tv.y+y,r,'255,186,110',al,i+90));}   /* (11 Dec, his ask: "make the tavern lights be on at night from the outside") its four windows and the two door lanterns */
      TOWN.cabins.forEach((cb,ci)=>{const T=typeof cabLights==='function'&&cabLights(ci);if(T){const fx=cb.cx+CABIN_FRAME.dx,fy=cb.top+CABIN_FRAME.dy-cabUp(ci);T.glow.forEach((g,i)=>spot(fx+g.x,fy+g.y+8,g.r*2.2,T.spot||'255,190,120',.75,ci*3+i));return;}const W=GLOWS.win&&GLOWS.win[ci];if(W)W.forEach((g,i)=>spot(cb.cx+g.dx,cb.top+g.dy+8,g.r*2.2,'255,190,120',.75,ci*3+i));
        else cb.win.forEach(([x,y],i)=>spot(x,y+8,i<2?30:22,'255,190,120',.75,ci*3+i));});}}
    lx.save();lx.globalCompositeOperation='multiply';lx.drawImage(ll,0,0);lx.restore();
    /* (18 Dec, his catch: "fix the lights going in front of the players on any building. players should always walk in front of the lights") all of the
       town's lights were laid on here, last, over everybody. Now a hut's window lights and Christmas lights are drawn with the hut and a lamp's glow with
       the lamp (hutGlow, lampGlow below), in their turn from back to front, so whoever stands in front of them is drawn after. Only what hangs overhead
       is still laid on here: the strings of bulbs, and the warm tint on the ground. */
    if(nk>.05&&DN.place==='town'){const dm=dayMode;dayMode=false;try{townLights(t,{dim:nk*.55,noLamps:true,noXmas:true},'rest');const GS=glSrc(),own=lampOwn();GS.lamps.forEach((g,i)=>{if(own[i]==null)lightsNow(lampList(g,i,nk*.55),t);});}catch(e){}dayMode=dm;}}
  DN.winK=.6;   /* a little more than the .55 they had on top of the night: they are under the night's wash now, which takes a little off them */
  function hutGlow(ci,t,nk,a){const dm=dayMode;dayMode=false;try{townLights(t,{dim:nk*DN.winK*a,only:ci,direct:true},'win');xmasLights(t,-1,null,ci,a);}catch(e){}dayMode=dm;}
  const lampList=(g,i,dim)=>[[g.x,g.y,g.r,g.col,g.a*dim,i],[g.x,g.y,g.r*.3,g.c2||g.col,g.a*1.375*dim,i+9]];
  let LOWN=null;function lampOwn(){const GS=glSrc();if(LOWN&&LOWN.of===GS)return LOWN.m;const m=GS.lamps.map(g=>{const o=(TOWN.occ||[]).find(o=>/^lamp/.test(o.k)&&o.base<1e8&&g.x>=o.x-6&&g.x<=o.x+30&&g.y>=o.y-12&&g.y<=o.base);return o?o.k:null;});LOWN={of:GS,m};return m;}   /* which lamp post each lamp's glow belongs to (a glow with no post is laid on last, as before) */
  function lampGlow(o,t){const GS=glSrc(),own=lampOwn();GS.lamps.forEach((g,i)=>{if(own[i]===o.k)lightsNow(lampList(g,i,DN.nk*DN.winK),t);});}

  DN.baseOf=baseOf;DN.shadowOf=shadowOf;DN.lieOf=lieOf;DN.stackLie=stackLie;DN.sun=sun;DN.sl=sl;DN.sb=sb;
  /* WHERE (9 Dec, his call: "boss fights and interiors don't need the shadows. just the open maps"): the town, the South, the race track and the lake (and any new place marked out:true). Not the boss arenas, not any room. */
  const NOT={crabpit:1,blpit:1,bldock:1,forest:1,hollow:1,amethyst:1};   /* (10 Dec: tried the sun and the night on Amethyst Cay for his "deep seas" ask: she is painted as a dark purple night already, with her own fireflies, so the sun's shadows looked wrong and the night went pitch black. Left out, like the Forest.) */   /* the Deep Ocean and its cays: left alone for now (dark water of its own, the boss fights happen out there, and it could not be tested without a boat) */   /* the Forgotten Forest and the Hidden Temple are painted as night already (their own mood): no sun there, and no second night on top */
  function live(img,people){if(scene!==scenes.town||!people)return null;const m=WL.me;if(!m)return null;
    if(m.loc<0)return img&&img===DAYIMG.ground&&people.length?'town':null;
    if(m.loc<100)return null;const H=hallOf(m.loc);return H&&(H.out||H.k==='lake')&&!NOT[H.k]?H.k:null;}
  /* THE GLIMMER BAIT GOES BY THE GAME'S OWN NIGHT (9 Dec, his ask: "make the glimmer bait only work at night when fishing in the lake"). It already only
     glowed at night, but by the real clock in Sydney. While this day and night test is on, it follows the sky you can see. (The live server still checks
     the Sydney clock: when day and night goes live the two must share one clock.) */
  if(typeof fishNight==='function'){const fn0=fishNight;fishNight=function(){return nightOf(now());};}
  /* THE CREEPY MAN (9 Dec, his ask: the first of the night events: "a creepy man appear randomly that runs out of frame when in the south or in the town at night").
     Deep in the night, now and then, a dark figure is stood at the edge of what you can see, facing you. A moment later (at once if you walk at him) he
     runs off the screen and is gone. Only you see him. A STAND-IN: the Mafia's picture in full shadow, until he has art of his own. DN.creep() calls him now. */
  /* HIS OWN ART (9 Dec, his ask: "make the creepy man his own chibi art", made with Nano Banana 3): assets/creep/front, right, back, left.png. A Nano Banana 3
     edit of the cast's own four views at true size (../mafia2-art/pirate/src3/_anchor3-blight.png, the Raincoat), read back on its grid with
     tools/make_pirate.read_people3, so he is the cast's height and build. Source: ../mafia2-art/creep/dl/creep-a.png (creep-b: no glowing eyes).
     The white eyes were lost in the read and put back by hand, with the hat's shadow across them. Until the four pictures load, the old stand-in shows. */
  const CMI={};let cmN=0;for(const v of['front','right','back','left']){const im=new Image();im.onload=()=>{CMI[v]=im;if(++cmN===4)try{SP.creep={front:makeDir(CMI.front,false,[]),back:makeDir(CMI.back,false,[]),right:makeDir(CMI.right,false,[]),left:makeDir(CMI.left,false,[])};cmRun();}catch(e){console.warn('daynight creep art',e);}};im.src='assets/creep/'+v+'.png?v='+(typeof BUILD!=='undefined'?BUILD:Date.now());}
  /* HIS RUN (9 Dec, his ask: "make him running frames in pixellab"): assets/creep/run_right_0..7.png and run_left_0..7.png, PixelLab animate_image from his
     own side views (tools/make_creep_run.py cuts them; run.json has each one's foot line). He only ever runs sideways, off the screen; the game wants a
     front and back walk too before it uses any, so those are his standing pictures. */
  function cmRun(){fetch('assets/creep/run.json?v='+(typeof BUILD!=='undefined'?BUILD:Date.now())).then(r=>r.json()).then(J=>{const P={},jobs=[];
    for(const d of['right','left'])for(let i=0;i<8;i++)jobs.push(new Promise(ok=>{const im=new Image();im.onload=()=>{P[`walk_${d}_${i}`]={img:im,ax:J[d].ax};ok();};im.onerror=ok;im.src=`assets/creep/run_${d}_${i}.png?v=${typeof BUILD!=='undefined'?BUILD:Date.now()}`;}));
    Promise.all(jobs).then(()=>{if(Object.keys(P).length<16||!SP.creep)return;for(const d of['front','back'])for(let i=0;i<8;i++)P[`walk_${d}_${i}`]={img:CMI[d],ax:Math.floor(CMI[d].width/2)};SP.creep.poses=P;});}).catch(()=>{});}
  /* HIS FOG AND HIS WHISPERS (9 Dec, his ask: "add creepy whispering when he appears and eerie fog when he appears. make the fog look good like the sea's").
     THE FOG is the sea's own (sea.js seaFogTex: the two billowing, dithered, solid-pixel layers that drift past each other and breathe), brought in from all
     four edges of YOUR SCREEN while he is there: it rolls in as he appears and rolls back out when he has gone. Under the night's blue it goes a deep violet.
     THE SOUND: assets/creep/eerie.mp3 (his note: the whispers were "bad", "add a new eerie sound effect": a low eerie drone, Mirelo SFX through Higgsfield, made to loop), faded in as he appears and out as he goes; it obeys the game's sound switch. */
  const CF={k:0,t:0,x:null,y:0,tex:null};
  /* (his note straight after: "way too much fog, it needs to be transparent fog around the man and not too big") NOT the screen's edges: a small
     see-through patch of it round where he stands. Two little puff pictures in the sea fog's shades and dithered fringe (made once), drifting a few px
     opposite ways, drawn faint over him; it fades in as he appears and stays behind, fading, when he has run. */
  function fogTex(){if(CF.tex)return CF.tex;const C=[[139,118,190],[171,151,218],[203,184,236]],BAY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
    const make=seed=>{let sd=seed;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647,W=84,H=46,q=new Float32Array(W*H).fill(-99);
      for(let n=0;n<9;n++){const cx=18+rnd()*(W-36),cy=H*.5+(rnd()-.5)*14,r=7+rnd()*8;
        for(let y=0;y<H;y++)for(let x=0;x<W;x++){const k=r-Math.hypot(x-cx,(y-cy)*1.7);if(k>q[y*W+x])q[y*W+x]=k;}}
      const c=mk(W,H),cx=c.getContext('2d'),id=cx.createImageData(W,H),o=id.data;
      for(let y=0;y<H;y++)for(let x=0;x<W;x++){const v=q[y*W+x],b=BAY[(y&3)*4+(x&3)]/16;let tn=-1;
        if(v<0){if(v>-7&&b<(1+v/7)*.6)tn=0;}else if(v<3)tn=b<v/3?1:0;else if(v<7)tn=b<(v-3)/4?2:1;else tn=2;
        if(tn<0)continue;const k=(y*W+x)*4;o[k]=C[tn][0];o[k+1]=C[tn][1];o[k+2]=C[tn][2];o[k+3]=255;}
      cx.putImageData(id,0,0);return c;};
    return CF.tex=[make(911),make(4523)];}
  function creepFog(){const now=performance.now(),dt=Math.min(.1,(now-(CF.t||now))/1000);CF.t=now;const m=CM.m;if(m&&!m.run){CF.x=m.x;CF.y=m.y;}
    CF.k=clamp(CF.k+(m&&!m.run?dt*1.2:-dt*.5),0,1);if(CF.k<=0||CF.x==null)return;const F=fogTex(),T=now/1000;
    W3at(CF.x,CF.y);for(let L=0;L<2;L++){const im=F[L],dx=Math.round(Math.sin(T*(L?.5:.37)+L*2)*5),dy=Math.round(Math.sin(T*.3+L*1.3)*2);
      lx.globalAlpha=CF.k*(L?.3:.36);lx.drawImage(im,XP(CF.x)-42+dx,YP(CF.y)-30+dy+L*5);}lx.globalAlpha=1;}
  const CW={buf:null,src:null,g:null,ask:false};
  function whisper(on){try{if(on){if(CW.src||!SND.on||!sndCtx())return;const c=SND.ctx;
        if(!CW.buf){if(!CW.ask){CW.ask=true;fetch('assets/creep/eerie.mp3?v='+(typeof BUILD!=='undefined'?BUILD:Date.now())).then(r=>r.arrayBuffer()).then(a=>c.decodeAudioData(a)).then(b=>{CW.buf=b;if(CM.m)whisper(true);}).catch(()=>{});}return;}
        const s=c.createBufferSource(),g=c.createGain();s.buffer=CW.buf;s.loop=true;g.gain.setValueAtTime(.0001,c.currentTime);g.gain.linearRampToValueAtTime(.9,c.currentTime+.8);s.connect(g);g.connect(SND.out);s.start();CW.src=s;CW.g=g;}
      else if(CW.src){const c=SND.ctx,s=CW.src;CW.g.gain.cancelScheduledValues(c.currentTime);CW.g.gain.setValueAtTime(CW.g.gain.value,c.currentTime);CW.g.gain.linearRampToValueAtTime(.0001,c.currentTime+1.1);s.stop(c.currentTime+1.2);CW.src=null;CW.g=null;}}catch(e){}}
  /* HIS NOTE (9 Dec, his ask: "make him drop a note when he leaves ... a pool of blood with a bone and the note on top of it"). When he has run off the
     screen a little pile lies where he stood: assets/creep/pile.png (Nano Banana 3 with a transparent background, tools/make_creep_note.py). Walk onto it
     and you pick it up: assets/creep/note.png opens over the game, the blood-stained paper with HIS OWN "YOU'RE NEXT" art on it, at the game's own pixel
     size. Tap to put it away. The pile lies there for two minutes, or until you leave the South. */
  const CN={drop:null,pile:new Image(),note:new Image(),el:null};CN.pile.src='assets/creep/pile.png?v='+Date.now();CN.note.src='assets/creep/note.png?v='+(typeof BUILD!=='undefined'?BUILD:Date.now());
  function noteOpen(){if(CN.el||!CN.note.width)return;const cv=document.getElementById('c'),r=cv.getBoundingClientRect(),k=Math.max(1,Math.floor(Math.min(r.width/cam.lw,r.height*.8/CN.note.height)*2)/2);
    const d=document.createElement('div');d.style.cssText=`position:fixed;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;z-index:9000;display:flex;align-items:center;justify-content:center;background:rgba(4,2,12,.72);opacity:0;transition:opacity .25s;cursor:pointer;touch-action:none`;
    const im=document.createElement('img');im.src=CN.note.src;im.style.cssText=`width:${Math.round(CN.note.width*k)}px;height:${Math.round(CN.note.height*k)}px;image-rendering:pixelated;transform:scale(.9);transition:transform .25s`;d.appendChild(im);
    d.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();d.style.opacity=0;setTimeout(()=>{d.remove();CN.el=null;},260);});
    document.body.appendChild(d);CN.el=d;requestAnimationFrame(()=>{d.style.opacity=1;im.style.transform='scale(1)';});try{sfx('paper');}catch(e){}}
  function noteDraw(pl){const n=CN.drop;if(!n)return;const me=WL.me,t=performance.now();if(n.pl!==pl||t-n.t>120000){CN.drop=null;return;}
    W3at(n.x,n.y);if(CN.pile.width)lx.drawImage(CN.pile,XP(n.x)-Math.floor(CN.pile.width/2),YP(n.y)-CN.pile.height+4);
    if(me&&t-n.t>500&&Math.hypot(me.x-n.x,me.y-(n.y-4))<11){CN.drop=null;try{if(window.questItemGive)questItemGive('creepnote');}catch(e){}noteOpen();}}   /* (it goes into your quest items: inv.js) */
  DN.note=noteOpen;DN.noteOff=()=>{if(CN.el){CN.el.remove();CN.el=null;}CN.drop=null;};const noteDef=()=>{if(CN.def||!window.questItemDef)return;CN.def=1;try{questItemDef('creepnote',{name:'Note',img:CN.pile.src,view:noteOpen});}catch(e){}};noteDef();
  const CM={next:0,m:null};DN.creep=()=>{CM.next=1;};
  const D3=()=>!!(window.W3D&&W3D.on&&window.W3Q);   /* the 3D world: its camera is turned, so the sides of the screen are other spots of the map */
  function creep(people,pl){noteDef();const t=performance.now(),me=WL.me;if(!me||!(SP.creep||SP.mafia))return people;
    /* (9 Dec, his call: "make it so the man only appears once to people since it starts a quest") once you HOLD HIS NOTE he never comes again: the note is on
       your account (inv.js questItemHas -> the server's kit.qi), so that is for good, on any phone. Until you pick it up he can still come, or a player
       who walked away from him would never get the quest. (The test bar's CREEP button still brings him, to look at him.) */
    if(!CM.m&&CM.next!==1&&window.questItemHas&&questItemHas('creepnote'))return people;
    /* (10 Dec, his word: "yes unlock it") the creepy man comes for every player now, not only in the test: the quest is live */
    if(!CM.m){if(!CM.next)CM.next=t+(150+Math.random()*210)*1000;   /* (his note: "slightly rare") once every 2.5 to 6 minutes of night, on each player's own dice: nobody else sees yours */if(DN.nk<.95){if(CM.next!==1)CM.next=0;return people;}if(t<CM.next)return people;
      const left=Math.random()<.5,sx=left?5:cam.lw-5,sy=cam.lh*(Math.random()<.5?.29+Math.random()*.1:.55+Math.random()*.09);let x=cam.x+sx,y=cam.y+sy;if(D3()){const g=W3Q.ground(sx,sy);if(!g){if(CM.next!==1)CM.next=t+300;return people;}[x,y]=g;}   /* (his yes, 9 Dec) never behind the buttons: only the clear strip of the screen's sides, between the chat/trophy buttons and the joystick/action button */   /* (his note: further away) right on the edge, and well above or below you, never level with you */
      if(!D3()&&Math.abs(x-me.x)<50){CM.next=t+5000;return people;}CM.m={x,y,sx:x,sy:y,left,t0:t,run:false,pl,last:t,px:me.x,py:me.y};CN.drop=null;}
    const m=CM.m,dt=Math.min(.1,(t-m.last)/1000);m.last=t;
    if(m.pl!==pl||DN.nk<.5){CM.m=null;CM.next=0;return people;}
    /* (9 Dec, his call: "make him only run when you start walking towards him") he stands and stares for as long as you stand still or walk away.
       The moment you take a step his way he bolts. (Left alone for 45 seconds he goes anyway; if you walk off and he leaves your screen, he is gone.) */
    const vx=me.x-m.px,vy=me.y-m.py,dx=m.x-me.x,dy=m.y-me.y,sp=Math.hypot(vx,vy),ds=Math.hypot(dx,dy)||1;m.px=me.x;m.py=me.y;
    /* (his note after: "allow the player to walk closer to the man so they have time to see him") not on your first step: he lets you come until you
       are about four of his own heights away, still walking at him, and only then goes */
    if(!m.run&&((sp>.15&&sp<20&&(vx*dx+vy*dy)/(sp*ds)>.3&&ds<62)||ds<40||t-m.t0>45000))m.run=true;
    const at=()=>D3()?W3Q.scr(m.x,m.y):[m.x-cam.x,m.y-cam.y];{const q=at();if(!m.run&&(q[0]<-14||q[0]>cam.lw+14||q[1]<-6||q[1]>cam.lh+40)){CM.m=null;CM.next=0;return people;}}
    if(m.run){const go=(m.left?-1:1)*235*dt;if(D3()){const v=W3D.cur.H.turn(go,0);m.x+=v[0];m.y+=v[1];}else m.x+=go;   /* (his note: run quicker; was 150) */const q=at()[0];if(q<-24||q>cam.lw+24){CN.drop={x:m.sx+(m.left?12:-12),y:m.sy,pl:m.pl,t};CM.m=null;CM.next=0;return people;}}
    const own=!!SP.creep;return people.concat([{name:own?'creep':'mafia',dir:m.run?(m.left?'left':'right'):(me.x<m.x?'left':'right'),x:m.x,y:m.y,t,phase:3.3,walk:m.run,tint:own?undefined:SHADOW_TINT,noName:true}]);}
  const ds0=drawScene;drawScene=function(people,occ,img,objs){
    const pl=live(img,people);if(pl&&window.W3D&&W3D.on){   /* (23 Dec) the 3D world has a sun, shadows and a night of its own: only the man, his fog and his note are drawn here. bare = a picture without the shadow painted into it: w3d.js asks for it itself, once it knows which things the 3D place already has */W3D.bare=bare;DN.f=now();DN.nk=1-sm(.2,.27,DN.f)+sm(.775,.86,DN.f);DN.place=pl;if(pl==='south'||CM.m){try{people=creep(people,pl);}catch(e){console.warn('daynight creep',e);}}try{noteDraw(pl);}catch(e){}const R3=ds0.call(this,people,occ,img,objs);try{creepFog();whisper(!!CM.m);}catch(e){}return R3;}
    if(pl){const first=!DN.pending;if(first)Promise.resolve().then(()=>{DN.pending=false;});   /* (12 Dec, his catch again: "the shadows still flicker on and off sometimes when walking") a town picture drawn off to the side (the world card's photo, worlds.js worldShot) left `pending` set with nothing to clear it, so the NEXT real frame thought its shadows were already down and drew none. Now `pending` only lasts for the frame that set it: it is cleared the moment that frame's own code has run. */if(objs)for(const o of objs)if(o&&o.img&&!o.alphaArt)o.img=bare(o.img);DN.f=now();DN.nk=1-sm(.2,.27,DN.f)+sm(.775,.86,DN.f);DN.pending=true;DN.place=pl;if(pl==='town'&&DN.nk>.05&&objs){const tt=performance.now(),nk=DN.nk;objs=objs.map(o=>o&&o.ci!=null&&o.img?{...o,after(){if(o.after)o.after();hutGlow(o.ci,tt,nk,o.alpha??1);}}:o);}   /* (18 Dec) each hut's lights with the hut: see wash() */const s=sun(DN.f);if(first){   /* (a place that draws its people in two goes, the lake, gets its shadows with the first) */if(pl==='south'||(pl!=='south'&&CM.m)){   /* (his call, 9 Dec: "lets just make it in the south only"; anywhere else he just goes) */try{people=creep(people,pl);}catch(e){console.warn('daynight creep',e);}}DN.deck=null;if(pl==='sea'&&objs){const deck=objs.filter(o=>o&&o.img&&o.base<=-1e8);if(deck.length){DN.deck=deck;for(const o of deck)drawObj(o);objs=objs.filter(o=>!deck.includes(o));}}   /* (17 Dec, his catch: "shadows in the deep seas only appear when im fishing") the ship's deck was painted after the shadows, over them */const keep=new Set(people.filter(p=>p.noShadow));for(const p of people)p.sunSh=false;
      if(s){try{shadows(people,occ,objs,s);}catch(e){console.warn('daynight shadows',e);}}
      if(s){try{contacts(people,occ,objs,keep,s,false);}catch(e){console.warn('daynight contacts',e);}}
      if(!s||s.a<.43){try{contacts(people,occ,objs,keep,s,true);}catch(e){console.warn('daynight night',e);}}
      try{noteDraw(pl);}catch(e){}
      for(const p of people)if(!keep.has(p))p.noShadow=true;   /* the round black shadow is never drawn here: by day the sun shadow stands in for it, at night the soft one */}}
    const R=ds0.call(this,people,occ,img,objs);if(pl){try{creepFog();whisper(!!CM.m);}catch(e){}}else if(CM.m){try{const H=WL.me&&hallOf(WL.me.loc);if(!H||H.k!=='south'){CM.m=null;CM.next=0;whisper(false);}}catch(e){}}   /* (walked indoors: he and his sound go) */return R;};
  const dp0=drawProp;drawProp=function(o){let R;if(DN.pending&&DN.nk>.5&&dayMode){dayMode=false;try{R=dp0.apply(this,arguments);}finally{dayMode=true;}}else R=dp0.apply(this,arguments);
    if(DN.pending&&DN.place==='town'&&DN.nk>.05&&o&&/^lamp/.test(o.k)){try{lampGlow(o,performance.now());}catch(e){}}return R;};   /* at night the lamps and bulbs are his lit ones */
  const pr0=present;present=function(){if(DN.pending){DN.pending=false;try{wash(performance.now());}catch(e){console.warn('daynight wash',e);}}return pr0.apply(this,arguments);};

  /* ---- the test bar ---- */
  if(!LAB)return;
  const bar=document.createElement('div');bar.id='dnBar';bar.style.cssText='position:fixed;left:50%;top:2px;transform:translateX(-50%);z-index:99999;display:flex;gap:6px;align-items:center;background:#0b0f2ae0;border:2px solid #2a3470;border-radius:6px;padding:3px 8px;font:600 12px "Pixelify Sans",monospace;color:#fff';
  bar.innerHTML='<span id="dnClock" style="min-width:42px">12:00</span><input id="dnRange" type="range" min="0" max="1000" style="width:150px"><button id="dnAuto" style="font:inherit;background:#2a3470;color:#fff;border:0;border-radius:4px;padding:2px 6px;cursor:pointer">AUTO</button><button id="dnCreep" style="font:inherit;background:#2a3470;color:#fff;border:0;border-radius:4px;padding:2px 6px;cursor:pointer">CREEP</button>';
  document.body.appendChild(bar);const st_=document.createElement('style');st_.textContent='#dnBar:not(.o)>*:not(:first-child){display:none!important}#dnBar:not(.o) #dnClock{min-width:0!important}#dnBar:not(.o) #dnClock{font-size:0}#dnBar:not(.o) #dnClock:after{content:"TEST";font-size:11px;letter-spacing:1px;opacity:.7}#dnBar.o{left:50%!important}';document.head.appendChild(st_);bar.style.top='calc(2px + env(safe-area-inset-top))';bar.style.left='28%';bar.firstChild.addEventListener('click',()=>bar.classList.toggle('o'));const rg=bar.querySelector('#dnRange'),ck=bar.querySelector('#dnClock'),au=bar.querySelector('#dnAuto');
  rg.addEventListener('input',()=>{DN.hold=rg.value/1000;});au.addEventListener('click',()=>{DN.hold=null;});bar.querySelector('#dnCreep').addEventListener('click',()=>{DN.hold=.95;rg.value=950;DN.creep();});   /* the test bar only: makes it night and calls the creepy man now */
  ['pointerdown','touchstart','mousedown','click'].forEach(ev=>bar.addEventListener(ev,e=>e.stopPropagation()));
  /* (23 Dec 2026, his note) only while you are walking about: not on the first screens, not over the loader, not over a window */
  const seen=()=>{const l=document.getElementById('loader');return typeof scene!=='undefined'&&scene===scenes.town&&!!(l&&l.classList.contains('off'))&&!document.querySelector('.modal.on');};bar.style.visibility='hidden';
  setInterval(()=>{const vis=seen()?'':'hidden';if(bar.style.visibility!==vis)bar.style.visibility=vis;},60);
  setInterval(()=>{const f=now(),m=Math.floor(f*1440);ck.textContent=String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');if(DN.hold==null)rg.value=Math.round(f*1000);au.style.opacity=DN.hold==null?.45:1;},200);
})();
