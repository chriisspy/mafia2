/* THE LOADER: his own two runners, the very same code as #loader in index.html (22 Dec 2026: "make sure when something is loading have our loader that we've been using for any loading situation").
   It is there from the first moment of every place and goes when the world is really on the screen; it comes back when you leave for another place. */
{const st=document.createElement('style');st.textContent=`#loader{position:fixed;inset:0;z-index:90;background:#04040e;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;transition:opacity .3s}#loader.off{opacity:0;pointer-events:none}#loader canvas{width:156px;height:117px;image-rendering:pixelated}#loader span{font:600 14px "Pixelify Sans",monospace;letter-spacing:4px;margin-right:-4px;color:#f6dfae}`;document.head.append(st);
const d=document.createElement('div');d.id='loader';d.innerHTML='<canvas id="loaderC" width="31" height="16"></canvas><span>LOADING</span>';document.body.append(d);}
(function(){const c=document.getElementById('loaderC'),x=c.getContext('2d',{willReadFrequently:true}),el=document.getElementById('loader'),W=c.width=104,H=c.height=78,GY=69;
  const im={},L=(k,src)=>{const i=new Image();i.src=src;im[k]=i;};
  L('v','assets/loader/farmer-run.png');L('m','assets/loader/mafia-run.png');   // both runs are PixelLab animations: the farmer's is 6 frames of 48 x 50
  const STOPS=[[0,[246,223,174]],[.115,[4,4,14]],[.665,[246,223,174]],[1,[246,223,174]]],LUT=new Uint8Array(768);   // his gradient map: brightness -> colour
  for(let l=0;l<256;l++){const p=l/255;let k=0;while(k<STOPS.length-2&&p>STOPS[k+1][0])k++;const a=STOPS[k],b=STOPS[k+1],q=Math.min(1,Math.max(0,(p-a[0])/(b[0]-a[0])));for(let j=0;j<3;j++)LUT[l*3+j]=Math.round(a[1][j]+(b[1][j]-a[1][j])*q);}
  const ok=i=>i&&i.complete&&i.naturalWidth,BOB=[0,-1,-2,-1];
  for(let k=0;k<8;k++)L('b'+k,'assets/loader/bush'+k+'.png');   // PixelLab plants in the style he picked: five shrubs (0-4), a TALL tree (5), a thin tree (6), a small pointed shrub (7)
  // They come past at random (his call: 'too perfect' in a neat row): a random plant, a random gap, some sunk into the
  // ground so they stand at different heights, some mirrored. Trees turn up less often.
  const BSZ=[[20, 23], [24, 25], [23, 23], [16, 23], [24, 22], [32, 65], [16, 51], [14, 22]],PICK=[0,2,3,4,7,0,2,4,7,3,5,6,5],plants=[];/* plant 1, the spiky one, is out: his call */let gap=0,lastT=0;
  function spawn(px){const k=PICK[Math.floor(Math.random()*PICK.length)],tree=k===5||k===6;const p={k,x:px,sink:k===5?5:k===6?3:5+Math.floor(Math.random()*Math.random()*10),flip:Math.random()<.5};/* always sunk past its base: no plant shows its foot or ground patch (his call) */
    if(px==null)p.x=-BSZ[k][0];plants.push(p);gap=(tree?10:2)+Math.floor(Math.random()*Math.random()*70);return p;}
  for(let px=W-10;px>-20;){const p=spawn(px);px-=BSZ[p.k][0]+gap;p.x=px;}                                   // some already there when it opens
  function tick(t){if(el.classList.contains('off')&&getComputedStyle(el).opacity==='0'){tick.idle=true;return;}   /* hidden: it stops (battery, 25 Nov) and wakes when it is shown again */
    x.clearRect(0,0,W,H);const f=Math.floor(t/80),v=im.v,m=im.m;
    // the ground is one thin line; bushes drift past behind them (his call: no road, no sweat)
    {const dt=Math.min(100,t-(lastT||t));lastT=t;for(const p of plants)p.x+=dt*.045;
      while(plants.length&&plants[0].x>W+2)plants.shift();
      const newest=plants[plants.length-1];if(!newest||newest.x>=gap)spawn();
      for(const p of plants){const bb=im['b'+p.k];if(!ok(bb))continue;const w=bb.width,h=bb.height-p.sink,px=Math.round(p.x);
        if(p.flip){x.save();x.translate(px+w,0);x.scale(-1,1);x.drawImage(bb,0,0,w,h,0,GY-h+1,w,h);x.restore();}else x.drawImage(bb,0,0,w,h,px,GY-h+1,w,h);}}
    x.fillStyle='#ffffff';x.fillRect(0,GY,W,1);
    if(ok(v))x.drawImage(v,(Math.floor(t/70)%6)*48,0,48,50,0,GY-46+BOB[f%4],48,50);                               // the farmer, running scared: faster feet than the Mafia
    if(ok(m))x.drawImage(m,(Math.floor(t/95)%4)*48,0,48,46,52,GY-44+BOB[(f+2)%4],48,46);
    const id=x.getImageData(0,0,W,H),d=id.data;
    for(let i=0;i<d.length;i+=4){if(d[i+3]<40){d[i+3]=0;continue;}const l=Math.round(.299*d[i]+.587*d[i+1]+.114*d[i+2])*3;d[i]=LUT[l];d[i+1]=LUT[l+1];d[i+2]=LUT[l+2];d[i+3]=255;}
    x.putImageData(id,0,0);requestAnimationFrame(tick);}
  requestAnimationFrame(tick);
  new MutationObserver(()=>{if(tick.idle&&!el.classList.contains('off')){tick.idle=false;requestAnimationFrame(tick);}}).observe(el,{attributes:true,attributeFilter:['class']});
})();
const loading=on=>document.getElementById('loader').classList.toggle('off',!on);
