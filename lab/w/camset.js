/* Settings: the camera (22 Dec 2026). Chris: "in settings have camera settings to change the default, and have a "Mafia Original" setting that is straight on and very similar to the original
   camera angle the original 2D map had". The panel lies low so you see the world change behind it. What you pick is the view everything goes back to. Kept on this phone. */
{const st=document.createElement('style');st.textContent=`
#goSet{position:fixed;left:calc(10px + env(safe-area-inset-left));top:calc(16px + env(safe-area-inset-top));z-index:5}.building #goSet,.painting #goSet,.setting #goSet{display:none}
.setting #joy,.setting #act,.setting #goBuild,.setting .tilt,.setting #talkCap{display:none!important}
#cset{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(10px + env(safe-area-inset-bottom));width:min(372px,calc(100% - 16px));padding:12px 13px 15px;z-index:20;display:none}.setting #cset{display:block}
#cset .h{display:flex;align-items:center;justify-content:space-between;font-size:22px;margin:0 0 10px 2px}
#cset .o{display:grid;grid-template-columns:1fr 1fr 1fr;gap:7px}
#cset .o button{height:54px;font-size:17px;line-height:1.05;background:#252b43;border:3px solid #181425;padding:0 4px 3px;box-shadow:inset 0 3px 0 #323a5a,inset 0 -5px 0 #1d2236}
#cset .o button.on{background:#ffd25e;color:#181425;box-shadow:inset 0 3px 0 #ffe797,inset 0 -5px 0 #d39b2a}
#cset label{display:grid;grid-template-columns:62px 1fr;align-items:center;height:38px;font-size:17px}#cset label:first-of-type{margin-top:8px}
#cset input{width:100%;height:36px;margin:0;background:none;-webkit-appearance:none;appearance:none;touch-action:none}
#cset input::-webkit-slider-runnable-track{height:9px;background:#252b43;box-shadow:inset 0 0 0 3px #181425}
#cset input::-webkit-slider-thumb{-webkit-appearance:none;width:21px;height:27px;margin-top:-9px;border-radius:0;background:#f1f3f6;border:3px solid #181425;box-shadow:inset 0 -3px 0 #b8c2d4}
#cset input::-moz-range-track{height:9px;background:#252b43;box-shadow:inset 0 0 0 3px #181425}#cset input::-moz-range-thumb{width:15px;height:21px;border-radius:0;background:#f1f3f6;border:3px solid #181425}
@media (max-height:480px){#cset{left:auto;right:8px;transform:none;width:300px}}`;document.head.append(st);
/* the cog, on the same 10 x 10 grid as his other icons */
ICO.cog=['....KK....','.KKKSSKKK.','.KWSSSSsK.','.KSSKKSsK.','KSSK..KSsK','KSSK..KSsK','.KSSKKSsK.','.KSSSSssK.','.KKKssKKK.','....KK....'];
const go_=document.createElement('button');go_.id='goSet';go_.title='Settings';document.body.append(go_);artBtn(go_,'cog');
const el=document.createElement('div');el.id='cset';el.className='panel';el.innerHTML='<div class="h">Camera<button title="Done"></button></div><div class="o"><button data-k="day">Everyday</button><button data-k="orig">Mafia Original</button><button data-k="own">My own</button></div><label>Turn<input type="range" min="-180" max="180" step="1"></label><label>Height<input type="range" min="0" max="100" step="1"></label><label>Zoom<input type="range" min="-1" max="2" step="1"></label>';document.body.append(el);
const[iT,iH,iZ]=el.querySelectorAll('input'),shut=el.querySelector('.h button');artBtn(shut,'tick');
/* your own angle is remembered while you try the others */
let own=HOME.k==='own'?[HOME.yaw,HOME.tilt]:null;
const show=()=>{for(const b of el.querySelectorAll('.o button'))b.classList.toggle('on',b.dataset.k===HOME.k);iT.value=Math.round(HOME.yaw*180/Math.PI);iH.value=Math.round((HOME.tilt-TILT_LO)/(TILT_HI-TILT_LO)*100);iZ.value=HOME.z;};
const keep=()=>{if(!QS.get('test'))try{localStorage.setItem('m2_cam',JSON.stringify({k:HOME.k,yaw:HOME.yaw,tilt:HOME.tilt,z:HOME.z,own}));}catch(e){}};
const move=()=>{camBack();if(!ROOM)cam.mode='follow';show();keep();};
const pickK=k=>{if(k==='orig')ORIG=true;HOME.k=k;[HOME.yaw,HOME.tilt]=k==='day'?[D_YAW,D_TILT]:k==='orig'?[0,O_TILT]:own||[HOME.yaw,HOME.tilt];if(k==='own')own=[HOME.yaw,HOME.tilt];move();};
try{const s=JSON.parse(localStorage.getItem('m2_cam'));if(!own&&s&&Array.isArray(s.own)&&s.own.every(isFinite))own=[s.own[0],clamp(s.own[1],TILT_LO,TILT_HI)];}catch(e){}
for(const b of el.querySelectorAll('.o button'))b.onclick=()=>{audio();sfx('turn');pickK(b.dataset.k);};
const slid=()=>{HOME.k='own';own=[HOME.yaw=iT.value*Math.PI/180,HOME.tilt=TILT_LO+(TILT_HI-TILT_LO)*iH.value/100];move();};iT.oninput=iH.oninput=slid;
iZ.oninput=()=>{HOME.z=+iZ.value;ZOOM0=ZB+HOME.z;if(!ROOM&&zoomAt()!==ZOOM0)setZoom(ZOOM0-zoomAt());keep();};
const open=on=>{if(on&&(mode!=='play'||TRIP||CUT||TALK||DRV))return;audio();sfx('tab');joy.on=0;joy.x=joy.y=0;nub.style.transform='';document.body.classList.toggle('setting',on);if(on){show();move();if(!ROOM&&zoomAt()!==ZOOM0)setZoom(ZOOM0-zoomAt());}};
go_.onclick=()=>open(true);shut.onclick=()=>open(false);addEventListener('keydown',e=>{if(e.key==='Escape')document.body.classList.remove('setting');});
/* a tap on the world puts it away */
cv.addEventListener('click',()=>{if(document.body.classList.contains('setting'))open(false);});
}
