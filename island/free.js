/* Looking round while you walk about (22 Dec 2026). It began as the free camera Chris used to find the angle ("go"); now it is everybody's, inside limits.
   One finger or the left button turns and tilts, two fingers or the right button slide, pinch or the wheel zooms. Stand still and it stays where you leave it; walk and it glides home (camBack in play.js).
   Build mode keeps its own hands. CAM() says exactly where the camera is. */
{(()=>{
  const P=new Map(),view=document.getElementById('view');let G=null;
  const mid=()=>{const a=[...P.values()];return a.length<2?{x:a[0].x,y:a[0].y,d:0,an:0}:{x:(a[0].x+a[1].x)/2,y:(a[0].y+a[1].y)/2,d:Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y)||1,an:Math.atan2(a[1].y-a[0].y,a[1].x-a[0].x)};};
  const grab=()=>{G=P.size?mid():null;LOOK.on=P.size;};
  const turnBy=a=>{if(!me.walk&&!DRV&&cam.mode!=='free')camFree(0,0);yaw.t+=a;};
  view.addEventListener('pointerdown',e=>{if(e.target!==cv||mode!=='play'||TRIP)return;e.stopPropagation();audio();try{cv.setPointerCapture(e.pointerId);}catch(x){}if(P.size<2)P.set(e.pointerId,{x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,b:e.button});grab();if(e.button===1)e.preventDefault();},true);
  view.addEventListener('pointermove',e=>{const q=P.get(e.pointerId);if(!q)return;e.stopPropagation();q.x=e.clientX;q.y=e.clientY;
    /* a tap is not a turn: nothing moves until the finger has gone a little way */
    if(!q.go){if(Math.hypot(q.x-q.x0,q.y-q.y0)<6)return;q.go=1;grab();return;}
    const n=mid(),dx=n.x-G.x,dy=n.y-G.y;
    if(P.size===2||q.b){if(window.HOSTQ){turnBy(-dx*.0075);tilt.t=clamp(tilt.t+dy*.005,TILT_LO,TILT_HI);}else if(!me.walk&&!DRV)camFree(dx*dpr/SC,dy*dpr/SC);if(P.size===2){turnBy(-wrap(n.an-G.an));if(n.d/G.d>1.25)setZoom(1);else if(n.d/G.d<.8)setZoom(-1);else n.d=G.d;}}
    else{turnBy(-dx*.0075);tilt.t=clamp(tilt.t+dy*.005,TILT_LO,TILT_HI);}G=n;},true);
  for(const k of['pointerup','pointercancel'])view.addEventListener(k,e=>{if(!P.delete(e.pointerId))return;e.stopPropagation();grab();},true);
  const at=()=>unproj(cam.x.p+vw/2,cam.y.p+vh/2,16);
  /* where the camera is: turn and height in degrees (0 = straight on, 90 = straight down), art pixel size, the ground spot in the middle */
  window.CAM=()=>{const c=at();return{turn:+(wrap(yaw.t)*180/Math.PI).toFixed(2),height:+(tilt.t*180/Math.PI).toFixed(2),yaw:+wrap(yaw.t).toFixed(5),tilt:+tilt.t.toFixed(5),SC,SC0,zoom,dpr,vw:Math.round(vw),vh:Math.round(vh),x:Math.round(c[0]),z:Math.round(c[1]),mode:cam.mode,clock:+T.toFixed(3)};};
  const g0=go;go=()=>{g0();if(QS.get('house')&&!QS.get('town')){const v=proj((HX+13)*16,16,172);cam.mode='free';cam.x.p=cam.ax=v[0]-vw/2;cam.y.p=cam.ay=v[1]-vh/2;cam.x.v=cam.y.v=0;}
    const b=document.createElement('button');b.id='tHome';b.title='Back to the everyday view';document.querySelector('.tilt').appendChild(b);artBtn(b,'eye');
    /* it is only there when you have moved the camera */
    const away=()=>{b.style.display=mode==='play'&&!CUT&&(Math.abs(wrap(yaw.t-HOME.yaw))>.03||Math.abs(tilt.t-HOME.tilt)>.02||!ROOM&&(cam.mode==='free'||zoomAt()!==ZOOM0))?'':'none';};setInterval(away,250);
    const st=document.createElement('style');st.textContent='.building #tHome{display:none}#c{cursor:grab}#c:active{cursor:grabbing}.building #c{cursor:default}';document.head.appendChild(st);
    b.onclick=()=>{audio();sfx('turn');camBack();if(ROOM)fitRoom();else if(zoomAt()!==ZOOM0)setZoom(ZOOM0-zoomAt());cam.mode='follow';};};
})();}
