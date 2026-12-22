/* A free camera for finding the angle (22 Dec 2026). Chris: "give me a free camera to play around with the angle and let you know what angle i want when i find it".
   On at ?town=1, or anywhere with ?free=1. One finger or the left button turns and tilts, two fingers or the right button slide, pinch or the wheel zooms.
   It never snaps, it stays where he leaves it (also after a reload), and CAM() says exactly where that is. Only while walking about: build mode keeps its own hands. */
if(FREE){(()=>{
  const KEY='m2_free_cam4_'+(QS.get('town')?'town':QS.get('house')?'house':'island'),P=new Map(),view=document.getElementById('view');let G=null,last='';
  const mid=()=>{const a=[...P.values()];return a.length<2?{x:a[0].x,y:a[0].y,d:0,an:0}:{x:(a[0].x+a[1].x)/2,y:(a[0].y+a[1].y)/2,d:Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y)||1,an:Math.atan2(a[1].y-a[0].y,a[1].x-a[0].x)};};
  const grab=()=>{G=P.size?mid():null;};
  const hold=()=>{if(cam.mode!=='free')camFree(0,0);};
  const turnBy=a=>{hold();yaw.t+=a;};
  view.addEventListener('pointerdown',e=>{if(e.target!==cv||mode!=='play'||TRIP)return;e.stopPropagation();audio();try{cv.setPointerCapture(e.pointerId);}catch(x){}if(P.size<2)P.set(e.pointerId,{x:e.clientX,y:e.clientY,b:e.button});grab();if(e.button===1)e.preventDefault();},true);
  view.addEventListener('pointermove',e=>{const q=P.get(e.pointerId);if(!q)return;e.stopPropagation();q.x=e.clientX;q.y=e.clientY;const n=mid(),dx=n.x-G.x,dy=n.y-G.y;
    if(P.size===2||q.b){camFree(dx*dpr/SC,dy*dpr/SC);if(P.size===2){turnBy(-wrap(n.an-G.an));if(n.d/G.d>1.25)setZoom(1);else if(n.d/G.d<.8)setZoom(-1);else n.d=G.d;}}
    else{turnBy(-dx*.0075);tilt.t=clamp(tilt.t+dy*.005,TILT_LO,TILT_HI);}G=n;},true);
  for(const k of['pointerup','pointercancel'])view.addEventListener(k,e=>{if(!P.delete(e.pointerId))return;e.stopPropagation();grab();},true);
  const at=()=>unproj(cam.x.p+vw/2,cam.y.p+vh/2,16);
  /* where the camera is: turn and height in degrees (0 = straight on, 90 = straight down), art pixel size, the ground spot in the middle */
  window.CAM=()=>{const c=at();return{turn:+(wrap(yaw.t)*180/Math.PI).toFixed(2),height:+(tilt.t*180/Math.PI).toFixed(2),yaw:+wrap(yaw.t).toFixed(5),tilt:+tilt.t.toFixed(5),SC,SC0,zoom,dpr,vw:Math.round(vw),vh:Math.round(vh),x:Math.round(c[0]),z:Math.round(c[1]),mode:cam.mode,clock:+T.toFixed(3)};};
  const put=s=>{cam.zt=0;zoom=s.SC-SC0;size();setView(s.yaw,s.tilt);yaw.t=yaw.p;yaw.v=0;tilt.t=tilt.p;tilt.v=0;const v=proj(s.x,16,s.z);cam.mode='free';cam.x.p=cam.ax=v[0]-vw/2;cam.y.p=cam.ay=v[1]-vh/2;cam.x.v=cam.y.v=0;};
  const g0=go;go=()=>{g0();try{const s=JSON.parse(localStorage.getItem(KEY));if(s&&isFinite(s.yaw+s.tilt+s.x+s.z+s.SC))put(s);else if(LAND)put({SC,yaw:D_YAW,tilt:D_TILT,x:(HX+13)*16,z:172});}catch(e){}if(TOWN){cam.mode='follow';camSnap();}
    setInterval(()=>{if(ROOM||TRIP)return;const s=JSON.stringify(CAM());if(s!==last&&mode==='play')try{localStorage.setItem(KEY,last=s);}catch(e){}},400);
    const b=document.createElement('button');b.id='tHome';b.title='Back to the everyday view';document.querySelector('.tilt').appendChild(b);artBtn(b,'turn');
    const st=document.createElement('style');st.textContent='.building #tHome{display:none}#c{cursor:grab}#c:active{cursor:grabbing}';document.head.appendChild(st);
    b.onclick=()=>{audio();sfx('turn');yaw.t=yaw.p+wrap(D_YAW-yaw.p);tilt.t=D_TILT;if(ROOM)fitRoom();else if(zoomAt())setZoom(-zoomAt());cam.mode='follow';};};
})();}
