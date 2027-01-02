/* MAFIA 2 island builder test: the doors between all the places (22 Dec 2026). Chris: "make sure ALL buildings, objects, interiors, etc are made to this new 3D style".
   Each place looks after its own way out and where you come in (island/place-<name>.js: WAYS[HERE], ARRIVE[HERE]). Here are the ways INTO them from the places that were there first. */
function wayAdd(here,to,at,hx,hz,back){if(HERE!==here)return;(WAYS[here]=WAYS[here]||[]).push([to,at,hx,hz]);(ARRIVE[here]=ARRIVE[here]||{})[to]=back;}
wayAdd('1','casino',()=>Math.abs(me.x-632)<13&&me.z>912&&me.z<926,0,-1,[632,922,0,1,30]);
wayAdd('1','tavern',()=>Math.abs(me.x-153)<15&&me.z>924&&me.z<934,0,-1,[153,930,0,1,28]);
wayAdd('south','temple',()=>Math.abs(me.x-657)<11&&me.z<338&&me.z>300,0,-1,[657,334,0,1,48]);
wayAdd('south','smithy',()=>Math.abs(me.x-184)<12&&me.z<420&&me.z>404,0,-1,[184,418,0,1,30]);
wayAdd('south','shack',()=>Math.abs(me.x-660)<11&&me.z<500&&me.z>478,0,-1,[660,498,0,1,30]);
/* the jetty's end: Joe's lake */
/* (the ghost bus brings you to the town's own bus stop: nobody walks in by this way, it only says where you step out) */
for(const k of['bus','grave'])wayAdd('1',k,()=>false,0,-1,[488,1172,0,1,20]);
wayAdd('1','lake',()=>me.x>725&&Math.abs(me.z-511)<12,1,0,[728,511,-1,0,44]);
/* a cabin that wears the Postman's Hut has his rooms inside too, like in the game (the evil one its own). You come out of the one you went into */
if(HERE==='1'&&TOWN){for(const[sp,to]of[['postman','hutdown'],['evil','evildown']]){const post=()=>HUTS.filter(H=>H.sp===sp),at=()=>post().find(H=>Math.abs(me.x-H.wx)<9&&me.z>H.wz&&me.z-H.wz<12);
  WAYS[1].push([to,()=>{const H=at();if(!H)return false;try{sessionStorage.setItem('m2_hutin',H.i);}catch(e){}return true;},0,-1]);
  Object.defineProperty(ARRIVE[1],to,{get(){let i=-1;try{i=+(sessionStorage.getItem('m2_hutin')||-1);}catch(e){}const H=HUTS.find(h=>h.i===i)||post()[0]||HUTS[2];return[H.wx,H.wz+13,0,1,22];}});}}
