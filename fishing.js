/* ================= FISHING (17 Nov 2026): the first mini game =================
   Where: the jetty on the lake, on the right of the town. Walk to its end (or tap it) and you are at THE LAKE: its own
   place (HALLS[2], loc LAKE = 102, so walking, the door and the other players all work like the Tavern and the Casino).
   Walk to the end of that jetty, or tap the water, and you are fishing.
   How it plays:
     1. CAST   hold on the water: a ring runs out across the lake and back; let go and the float lands on the ring.
               Slide left and right while you hold to aim. Further out = rarer fish. Fish are shadows you can see.
     2. WAIT   a shadow swims over, nibbles (the float twitches), then BITES (the float goes under, a "!" pops up).
     3. HOOK   tap in time, or it gets away.
     4. REEL   hold to pull it in, let go when the bar turns red (the line snaps at the top). Big fish pull in bursts.
   Bait: 6 casts, back every 20 minutes (the same clock as the solo coin flips). Every catch pays coins; rarer and
   bigger pays more. The fish book keeps what you have caught and your biggest of each.
   ART (his call: PixelLab for the animations and effects): fish, splash, Beanie's cast and pull, and the lake's ripple
   are PixelLab's (tools/make_fishing_art.py packs them); the lake picture is Nano Banana's from his town as the
   reference (tools/make_fishing.py). Other outfits have no rod animation yet: they hold a rod drawn here.
   The numbers (bait, odds, coins) are first guesses for him to tune: FISH_BAIT, FISH_ODDS, FISHES. */
/* THE RODS (his call, 17 Nov: "the standard rod shouldnt be so easy"; better ones are bought from Fisherman Joe).
   ten = how fast the line tightens (lower is kinder), reel = how fast it comes in, win = how long you get to hook a bite,
   luck = how far the odds lean to the rarer fish, range = how far it casts (only the Steel and Golden rods reach the deep water). */
const RODS=[
  {id:'twig',name:'Twig Rod',price:0,ten:1.45,reel:.85,win:.7,luck:0,range:.55,blurb:'Free. Short casts. The line snaps easily.'},
  {id:'oak',name:'Oak Rod',price:400,ten:1.15,reel:1,win:.9,luck:1,range:.72,blurb:'Casts further. A stronger line and better fish.'},
  {id:'steel',name:'Steel Rod',price:2000,ten:.92,reel:1.25,win:1.05,luck:2,range:.88,pay:1.5,blurb:'Reaches the deep water. Fish sell for 1.5x.'},
  {id:'gold',name:'Golden Rod',price:7500,ten:.72,reel:1.5,win:1.25,luck:3,range:1,pay:1.5,blurb:'The best lake rod. Fish sell for 1.5x.'},   /* (3 Dec, his calls: 'paying too much', the economy) pay 2.5 -> 2 -> 1.5 (below the Titanium Rod, 1.75), luck 3.5 -> 3 */
  /* WORLD UPDATE 3 (1 Dec 2026): the three rods that can fish the DEEP SEAS (deep:1; the Golden Rod and below cannot). Only ever add at the end.
     cry = crystals it costs on top of the coins (his prices, 1 Dec), like the diamond pickaxe (mine.js): both are taken together, by the server (frod). */
  {id:'titanium',name:'Titanium Rod',price:10000,ten:.64,reel:1.65,win:1.35,luck:4,range:1,pay:1,deep:1,blurb:'Strong enough for the Deep Seas.'},   /* (3 Dec, his call) pay 2.5 -> 1.75; (7 Dec, his call) no multiplier on the deep rods but the Diamond 1.5x and the Iridescent 2x */
  {id:'diamond',name:'Diamond Rod',price:25000,cry:10,ten:.56,reel:1.8,win:1.45,luck:4.5,range:1,pay:1.5,deep:1,blurb:'Cuts through the deep. Fish sell for 1.5x.'},   /* (7 Dec, his call) crystals 5 -> 10, the Iridescent 10 -> 20 */
  {id:'iridescent',name:'Iridescent Rod',price:40000,cry:20,ten:.48,reel:2,win:1.6,luck:5,range:1,pay:2,deep:1,blurb:'Nothing gets away. Fish sell for 2x.'}];
/* the rod drawn in the hand of an outfit with no rod pictures, and the glint on its tip: [colour(s), one frame in this many] */
const ROD_COL={twig:'#a36a35',oak:'#ba6c32',steel:'#96acd0',gold:'#eeb632',titanium:'#8fa3b8',diamond:'#bdf3ff',iridescent:'#d9b8ff'};
const ROD_GLINT={gold:[['#fffbe0'],7],titanium:[['#e6f0fa'],11],diamond:[['#ffffff','#bdf3ff'],4],iridescent:[['#ff9ad5','#ffe98a','#9affc4','#8fd0ff','#d9b8ff'],4]};
/* what you carry: your rods, your bait and the fish you have not sold yet (each: fish, cm, coins). Kept on the phone. */
const KIT={rod:'twig',rods:['twig'],bait:10,bag:[]};
try{Object.assign(KIT,JSON.parse(localStorage.getItem('m2_fishkit')||'{}'));}catch(e){}
function kitSave(){try{localStorage.setItem('m2_fishkit',JSON.stringify(KIT));}catch(e){}}
const fishRod=()=>RODS.find(r=>r.id===KIT.rod)||RODS[0];
const fishCry=()=>typeof GOLD!=='undefined'?GOLD.cry|0:0;   /* your crystals (mine.js keeps them: the wallet's kit.cry, or the lab's own LABM.cry) */
/* what Joe pays for a fish: its own worth times the rod you are using (his call, 18 Nov: Steel 1.5x, Golden 2.5x). The bag keeps the plain worth. */
const fishPay=v=>Math.round(v*(fishRod().pay||1));
const FISH_BAIT_IMG='<img class="bic" src="assets/fishing/bait.png?v='+BUILD+'" alt="bait">';   /* the bait icon: PixelLab, 16 x 16, shown at 2x like every 16-grid icon */
const FISH_BAG=12,BAIT_PACK=10,BAIT_PRICE=30;   /* Joe sells 10 bait for 30 coins. FISH_BAG is no limit any more (4 Dec): the backpack's slots are (inv.js); kept for tools/make_catalog.js */
/* sheet cell, name, rarity, shortest and longest (cm), coins for a middling one, how hard it pulls, seconds to hook it, shadow size */
const FISHES=[
  {id:'boot',name:'Old Boot',rar:'junk',min:28,max:28,val:2,str:0,win:1.2,s:1},
  {id:'can',name:'Tin Can',rar:'junk',min:12,max:12,val:2,str:0,win:1.2,s:0},
  {id:'minnow',name:'Minnow',rar:'common',min:5,max:12,val:5,str:.35,win:1,s:0},
  {id:'perch',name:'Perch',rar:'common',min:15,max:32,val:8,str:.5,win:1,s:0},
  {id:'carp',name:'Carp',rar:'common',min:30,max:62,val:10,str:.6,win:1,s:1},
  {id:'sunfish',name:'Sunfish',rar:'common',min:10,max:24,val:9,str:.45,win:1,s:0},
  {id:'trout',name:'Rainbow Trout',rar:'rare',min:30,max:66,val:26,str:.8,win:.85,s:1},
  {id:'pike',name:'Pike',rar:'rare',min:50,max:112,val:34,str:.95,win:.85,s:2},
  {id:'catfish',name:'Catfish',rar:'rare',min:60,max:130,val:32,str:.9,win:.85,s:2},
  {id:'koi',name:'Koi',rar:'epic',min:40,max:82,val:90,str:1.15,win:.7,s:1},
  {id:'eel',name:'Baby Ice Whale',rar:'epic',min:90,max:160,val:110,str:1.25,win:.7,s:2},
  {id:'gold',name:'Golden Fish',rar:'legendary',min:20,max:40,val:320,str:1.45,win:.55,s:1},
  {id:'cod',name:'The Codfather',rar:'legendary',min:70,max:120,val:420,str:1.6,win:.55,s:2},
  /* 18 Nov (his ask): more fish, some real, some silly. Only ever ADD AT THE END: the bag keeps a fish by its place in this list. */
  {id:'bass',name:'Bass',rar:'common',min:25,max:55,val:11,str:.55,win:1,s:1},
  {id:'salmon',name:'Salmon',rar:'rare',min:50,max:100,val:30,str:.85,win:.85,s:2},
  {id:'puffer',name:'Pufferfish',rar:'rare',min:15,max:35,val:36,str:.7,win:.85,s:0},
  {id:'angler',name:'Anglerfish',rar:'epic',min:30,max:70,val:100,str:1.2,win:.7,s:1},
  {id:'sturgeon',name:'Sturgeon',rar:'epic',min:100,max:200,val:120,str:1.3,win:.7,s:2},
  {id:'blob',name:'Blobfish',rar:'rare',min:20,max:40,val:28,str:.6,win:.85,s:1},
  {id:'shark',name:'Loan Shark',rar:'legendary',min:120,max:220,val:380,str:1.55,win:.55,s:2},
  {id:'sleepy',name:'Sleeps With The Fishes',rar:'epic',min:30,max:60,val:95,str:1,win:.7,s:1},
  {id:'clown',name:'Clown Fish',rar:'rare',min:10,max:20,val:38,str:.75,win:.85,s:0},
  {id:'star',name:'Movie Star',rar:'epic',min:15,max:30,val:105,str:1.05,win:.7,s:0},
  {id:'finger',name:'Battered Fish',rar:'common',min:12,max:25,val:12,str:.45,win:1,s:0},
  {id:'plug',name:'Electric Eel',rar:'rare',min:60,max:120,val:34,str:.9,win:.85,s:2},
  {id:'sword',name:'Sword Fish',rar:'epic',min:150,max:280,val:130,str:1.35,win:.7,s:2},
  /* 26 Nov (his list): real fish, an Aussie one, easter eggs, three more legendaries. Art: Nano Banana Pro from our own fish (tools/make_new_fish.py). */
  {id:'bream',name:'Bream',rar:'common',min:20,max:45,val:10,str:.5,win:1,s:0},
  {id:'flathead',name:'Flathead',rar:'common',min:30,max:80,val:12,str:.55,win:1,s:1},
  {id:'mackerel',name:'Mackerel',rar:'common',min:25,max:55,val:11,str:.6,win:1,s:1},
  {id:'snapper',name:'Snapper',rar:'rare',min:30,max:90,val:33,str:.85,win:.85,s:1},
  {id:'murraycod',name:'Murray Cod',rar:'rare',min:50,max:120,val:36,str:.95,win:.85,s:2},
  {id:'tuna',name:'Yellowfin Tuna',rar:'epic',min:80,max:200,val:125,str:1.35,win:.7,s:2},
  {id:'barra',name:'Barramundi',rar:'rare',min:55,max:120,val:35,str:.9,win:.85,s:2},
  {id:'trolley',name:'Shopping Trolley',rar:'junk',min:95,max:95,val:3,str:0,win:1.2,s:2},
  {id:'thong',name:'Single Thong',rar:'junk',min:27,max:27,val:2,str:0,win:1.2,s:0},
  {id:'singbass',name:'Singing Bass',rar:'rare',min:30,max:36,val:40,str:.65,win:.85,s:1},
  {id:'cannon',name:'Cannon Salmon',rar:'rare',min:50,max:100,val:38,str:1,win:.85,s:2},
  {id:'hammer',name:'Hammerhead',rar:'rare',min:90,max:180,val:37,str:.95,win:.85,s:2},
  {id:'duck',name:'Friendly Floatee',rar:'epic',min:7,max:9,val:100,str:.9,win:.7,s:0},
  {id:'ravecrab',name:'Rave Crab',rar:'epic',min:10,max:22,val:108,str:1.1,win:.7,s:0},
  {id:'nessie',name:'Baby Nessie',rar:'legendary',min:100,max:180,val:400,str:1.5,win:.55,s:2},
  {id:'megtooth',name:'Megalodon Tooth',rar:'legendary',min:14,max:18,val:350,str:1.4,win:.55,s:0},
  {id:'kraken',name:'The Kraken',rar:'legendary',min:200,max:400,val:450,str:1.65,win:.55,s:2},
  /* THE GLIMMER KOI (26 Nov): rarity Secret. It bites only at night, and only on the Glimmer Bait from Pip (FISH_KOI below). Never rolled as a normal fish. */
  {id:'glimkoi',name:'Glimmer Koi',rar:'secret',min:45,max:90,val:700,str:1.5,win:.5,s:1},
  /* THE DEEP SEAS (World Update 3, 1 Dec 2026): deep:1 = it bites only out at sea, on a rod with deep:1, and never at the lake (and no lake fish bites out there;
     the junk is shared). Worth far more and harder to land. Not wanted for the Gold Fish Plaque. Art: Nano Banana Pro from our own fish (tools/make_deep_fish.py). */
  {id:'lantern',name:'Lanternfish',rar:'common',min:5,max:15,val:65,str:.8,win:.9,s:0,deep:1},
  {id:'hatchet',name:'Hatchetfish',rar:'common',min:3,max:12,val:70,str:.85,win:.9,s:0,deep:1},
  {id:'squid',name:'Squid',rar:'common',min:20,max:60,val:80,str:.9,win:.9,s:1,deep:1},
  {id:'viper',name:'Viperfish',rar:'common',min:25,max:60,val:90,str:.95,win:.9,s:1,deep:1},
  {id:'gulper',name:'Gulper Eel',rar:'rare',min:60,max:180,val:200,str:1.1,win:.75,s:2,deep:1},
  {id:'vampsquid',name:'Vampire Squid',rar:'rare',min:15,max:30,val:230,str:1.05,win:.75,s:0,deep:1},
  {id:'oarfish',name:'Oarfish',rar:'rare',min:300,max:800,val:250,str:1.2,win:.75,s:2,deep:1},
  {id:'cement',name:'Cement Shoes',rar:'rare',min:30,max:60,val:190,str:1.15,win:.75,s:1,deep:1},
  {id:'isopod',name:'Giant Isopod',rar:'epic',min:20,max:50,val:650,str:1.35,win:.6,s:1,deep:1},
  {id:'alcaprawn',name:'Al Caprawn',rar:'epic',min:15,max:30,val:750,str:1.3,win:.6,s:0,deep:1},
  {id:'scarfish',name:'Scarfish',rar:'epic',min:40,max:90,val:850,str:1.45,win:.6,s:1,deep:1},
  {id:'dumbo',name:'Dumbo Octopus',rar:'epic',min:20,max:30,val:700,str:1.3,win:.6,s:0,deep:1},
  {id:'coel',name:'Coelacanth',rar:'legendary',min:120,max:200,val:2800,str:1.7,win:.48,s:2,deep:1},
  {id:'mobydon',name:'Moby Don',rar:'legendary',min:300,max:600,val:3800,str:1.85,win:.48,s:2,deep:1}];
/* how likely each rarity is, by how far out the shadow lives: near the jetty, the middle, the far side */
const FISH_ODDS=[{common:82,rare:17,epic:1,legendary:0},{common:64,rare:28,epic:7,legendary:1},{common:50,rare:32,epic:15,legendary:3}];
/* the same for a cast in the Deep Seas (over the deep fish only), by how far out the float lands. The rod's luck leans it like the lake's, but only
   the luck it has OVER the Golden Rod counts out there (FISH_DEEP_LUCK is taken off first: Titanium .5, Diamond 1, Iridescent 1.5). */
const FISH_ODDS_DEEP=[{common:80,rare:18,epic:2,legendary:0},{common:74,rare:22,epic:3.6,legendary:.4},{common:68,rare:26,epic:5.2,legendary:.8}];
const FISH_DEEP_LUCK=3.5;
/* the chance of each rarity for one cast: B = the place's row of odds for that distance, L = the luck that counts */
function fishLean(B,L){return{common:B.common-7*L,rare:B.rare+3.5*L,epic:B.epic+2.5*L,legendary:B.legendary+L};}
function fishRar(B,L){const O=fishLean(B,L);let r=Math.random()*100;for(const q of['legendary','epic','rare','common']){if(r<O[q])return q;r-=O[q];}return'common';}
/* THE SHARK: one deep cast in this many, a shark takes the bait. Far too heavy for any rod: the line always snaps and the bait is gone. Never caught. */
const FISH_SHARK=250;
/* Joe buys this many coins of DEEP fish a day, on top of his limit for the lake's fish (the server keeps both: FISH_DAY and DEEP_DAY in functions/index.js) */
const FISH_DAY=10000,DEEP_DAY=30000;
/* a rare fish (or better) shows a PINK "!" when it bites, and fights harder: this much more pull (his call, 18 Nov) */
const FISH_TOUGH={rare:1.4,epic:1.55,legendary:1.7,secret:1.8};
const FISH_RC={junk:'#9a8f86',common:'#7bc96f',rare:'#6fb5ff',epic:'#c58bff',legendary:'#ffcf4a',secret:'#eaf6ff'};
/* JUNK (26 Nov): the boot, the can, the trolley and the thong. Out of 100 casts, this many bring up junk, by how far out you cast (more by the bank);
   a luckier rod brings up less (one less for each point of luck, never under 1). Before today the server never picked junk at all. */
const FISH_JUNK=[8,5,3];
/* THE GLIMMER BAIT (26 Nov, the Glimmerkin hunt): bought from Pip down the mine once he is mended (mine.js; the wallet keeps how many: kit.gb).
   With some in your pocket a second bait chip shows at the lake: tap it and your casts use Glimmer Bait, one a cast, in place of Joe's.
   It only glows at NIGHT (the clock in Sydney, FISH_NIGHT: from 6 in the evening to 6 in the morning; the server checks the same clock).
   On a Glimmer cast the Glimmer Koi takes it this often, by how far out the cast lands (FISH_KOI, out of 100); the rest of the time an ordinary
   fish comes. Without the bait, or by day, the Koi never bites. */
const FISH_KOI=[20,35,55],FISH_NIGHT=[18,6];
const LABF=(()=>{try{return JSON.parse(localStorage.getItem('m2lab_fish')||'null')||{};}catch(e){return{};}})();   /* the local test lab's own fishing (fishLocal below) */
function fishNight(){if(typeof LABLOCAL!=='undefined'&&LABLOCAL&&LABF.night!=null)return!!LABF.night;   /* the lab only: LABF.night = 1 / 0 sets the clock */
  if(window.gameClock)try{return!!gameClock().night;}catch(e){}   /* (10 Dec) night is the GAME clock's night now (daynight.js; the server checks the same clock, functions/index.js gameF) */
  let h=new Date().getHours();try{h=+new Intl.DateTimeFormat('en-GB',{timeZone:'Australia/Sydney',hour:'2-digit',hour12:false}).format(new Date())%24;}catch(e){}return h>=FISH_NIGHT[0]||h<FISH_NIGHT[1];}
const glimLab=()=>typeof LABLOCAL!=='undefined'&&LABLOCAL&&typeof LABM!=='undefined';
function glimN(){return glimLab()?LABM.gb|0:KIT.gb|0;}   /* how many Glimmer Bait you hold (the lab keeps its own beside the lab's mine: LABM.gb) */
Object.assign(FISH,{ph:'idle',t:0,held:false,press:false,px:432,pow:0,pdir:1,tg:null,bob:null,shad:[],rip:[],spl:[],cand:null,hook:null,d:1,ten:0,burst:0,nextB:2,
  cx:432,cy:298,rods:{},rodAsk:{},spawnT:0,dip:0,reelT:0,warnT:0,land:null,mask:null,log:{},fr:0});
try{FISH.log=JSON.parse(localStorage.getItem('m2_fish')||'{}')||{};}catch(e){}
TUNES.lake={bpm:84,step:.5,vol:.34,leadType:'triangle',   /* a slow, sunny farm tune */
  lead:SEQ('G4 - B4 - D5 - B4 -  E5 - D5 - B4 - - -  C5 - E5 - G5 - E5 -  D5 - - - B4 - - -  G4 - B4 - D5 - G5 -  F#5 - E5 - D5 - - -  C5 - B4 - A4 - F#4 -  G4 - - - - - - -'),
  bass:SEQ('G2 - D3 - G2 - D3 -  E2 - B2 - E2 - B2 -  C3 - G3 - C3 - G3 -  D3 - A3 - D3 - A3 -  G2 - D3 - G2 - D3 -  B2 - F#3 - B2 - F#3 -  C3 - G3 - D3 - A3 -  G2 - D3 - G2 - - -'),
  drum:SEQ('- - h - - - h -')};
Object.assign(SFX,{
  fish_cast(){hiss(.2,{vol:.11,bp:2400});tone(650,.18,{type:'sine',vol:.05,to:1500});},
  fish_plop(){tone(520,.1,{type:'sine',vol:.15,to:170});hiss(.09,{vol:.06,lp:1800,at:.03});},
  fish_nib(){tone(880,.04,{type:'triangle',vol:.07});},
  fish_bite(){tone(988,.07,{vol:.12});tone(1319,.07,{vol:.12,at:.08});tone(1760,.13,{vol:.12,at:.16});},
  fish_hook(){tone(300,.09,{type:'triangle',vol:.2,to:620});hiss(.14,{vol:.1,lp:2500});},
  fish_reel(){tone(1150+Math.random()*250,.014,{type:'square',vol:.028});},
  fish_warn(){tone(1480,.05,{type:'square',vol:.05});},
  fish_snap(){tone(900,.06,{type:'square',vol:.13,to:190});hiss(.1,{vol:.12,hp:3000});},
  fish_splash(){hiss(.26,{vol:.12,bp:1500});hiss(.12,{vol:.07,lp:900,at:.05});},
  fish_up(){[523,659,784].forEach((f,i)=>tone(f,.09,{type:'triangle',vol:.11,at:i*.07}));},
  /* (8 Dec) the feel: the hook going in, a perfect hook, a fish thrashing (a deep one thuds), almost in, out of the water */
  fish_set(){tone(150,.13,{type:'triangle',vol:.24,to:62});hiss(.09,{vol:.13,lp:1600});tone(560,.05,{type:'square',vol:.05,to:900,at:.015});},
  fish_perfect(){[784,1175,1568,2093].forEach((f,i)=>tone(f,.07,{type:'triangle',vol:.08,at:.03+i*.04}));},
  fish_thrash(){hiss(.2,{vol:.15,bp:950});hiss(.08,{vol:.08,hp:2600,at:.04});tone(130,.1,{type:'sine',vol:.15,to:72});},
  fish_thud(){tone(68,.3,{type:'sine',vol:.3,to:36});hiss(.26,{vol:.11,lp:520});hiss(.12,{vol:.07,bp:1100,at:.06});},
  fish_near(){tone(1046,.05,{type:'triangle',vol:.08});tone(1318,.05,{type:'triangle',vol:.08,at:.05});tone(1568,.09,{type:'triangle',vol:.08,at:.1});},
  fish_out(){hiss(.34,{vol:.17,bp:1300});hiss(.14,{vol:.1,lp:700,at:.02});tone(260,.16,{type:'sine',vol:.13,to:110});}});

/* ================= THE FEEL (8 Dec 2026, his ask: "make fishing and the fishing bar a lot cooler and intense ... a lot more immersive") =================
   Only what you see, hear and feel: nothing here changes what you catch, or the clock the server checks (fcast / fland).
     fishShake(a)  the whole picture jolts by whole art pixels (put on in present(), wrapped below); out at sea everything hits a little harder
     fishFlash(a)  a flash over the screen (a perfect hook, a snap, a rare catch landing)
     fishDrops     water drops thrown up (they fall back with a gravity of their own)
     fishBar       the fight's bar: the fish on its line coming in towards your reel, the line's tension under it
     fishBang      the "!" that pops on a bite
   Phones that can buzz buzz (navigator.vibrate) on a nibble, the bite, the hook, a thrash, a line about to go, the catch. */
const fDeep=()=>!!(FISH.P&&FISH.P.deep);
function fishShake(a){const F=FISH;F.shk=Math.max(F.shk||0,a*(fDeep()?1.35:1));}
function fishFlash(a,c){const F=FISH;if(a>=(F.fl||0)){F.fl=a;F.flC=c||'255,255,255';}}
function fishBuzz(p){try{navigator.vibrate&&navigator.vibrate(p);}catch(e){}}
function fishSnd(f){if(!SND.on)return;try{if(sndCtx())f();}catch(e){}}
function fishDrops(x,y,n,pw,big){const F=FISH,D=F.dr||(F.dr=[]);for(let i=0;i<n&&D.length<90;i++){const a=Math.random()*6.283,s=.35+Math.random()*.9;
  D.push({x,y,z:1+Math.random()*2,vx:Math.cos(a)*s*16*pw,vy:Math.sin(a)*s*7*pw,vz:(26+Math.random()*34)*pw,c:Math.random()<.35?'#8fc4ff':'#ffffff',b:big&&Math.random()<.45?2:1});}}
const fMix=(a,b,k)=>{const p=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)),A=p(a),B=p(b);return'#'+A.map((v,i)=>Math.round(v+(B[i]-v)*k).toString(16).padStart(2,'0')).join('');};
/* the line's colour from its tension: white, then gold, orange and red; flashing white when it is about to go */
function fishTenCol(ten,t){if(ten>.86&&Math.floor(t/60)%2)return'#ffffff';return ten<.5?'#eef6ff':ten<.66?fMix('#eef6ff','#ffd25e',(ten-.5)/.16):ten<.8?fMix('#ffd25e','#ff8a3d',(ten-.66)/.14):fMix('#ff8a3d','#e4544f',Math.min(1,(ten-.8)/.1));}
/* the fish in the bar: a little pixel fish in its rarity's colour, facing your reel. fr 1 = its tail flicked up. big = a big fish (bigger icon) */
const FIC={};
function fishIcon(col,fr,big){const k=col+fr+(big?'b':'');if(FIC[k])return FIC[k];const L=big?11:8,Hh=big?7:5,T=big?4:3,w=L+T+2,h=Hh+4,on=new Set(),add=(x,y)=>on.add(x+','+y),cy=(Hh-1)/2;
  for(let y=0;y<Hh;y++)for(let x=0;x<L;x++){const u=(x-(L-1)/2)/(L/2),v=(y-cy)/(Hh/2);if(u*u+v*v<=1.08)add(x,y);}
  const ty=Math.round(cy)-(fr?1:0);for(let i=0;i<T;i++)for(let j=-i;j<=i;j++)if(i<T-1||Math.abs(j)===i||!i)add(L-1+i,ty+j);
  const c=mk(w,h),x=c.getContext('2d'),pts=[...on].map(s=>s.split(',').map(Number));x.fillStyle='#0f0b1e';
  for(const[px,py]of pts)for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]])if(!on.has((px+dx)+','+(py+dy)))x.fillRect(px+dx+1,py+dy+2,1,1);
  const dk=fMix(col,'#0f0b1e',.35),lt=fMix(col,'#ffffff',.45);for(const[px,py]of pts){x.fillStyle=py<cy-1?dk:py>cy+.6&&px<L?lt:col;x.fillRect(px+1,py+2,1,1);}
  x.fillStyle='#0f0b1e';x.fillRect(big?3:2,Math.round(cy)+1,1,1);x.fillStyle='#ffffff';if(big)x.fillRect(2,Math.round(cy)+1,1,1);
  return FIC[k]=c;}
/* THE FIGHT'S BAR (8 Dec; it was a thin tension strip). Two rows in a chunky navy box over your head:
     the line: your reel on the left, the fish on its line, thrashing (it turns and runs on a pull), the water it has come in over behind it,
               the red zone on the far right where it gets away
     the tension: fills blue, gold, orange, red; past the mark it flashes and the whole box trembles; a white ghost shows what you just let off
   When the fish is nearly in, the box and your reel turn gold. */
function fishBar(cx,top,t){const F=FISH,s=F.hook;if(!s)return;const K=FISHES[s.kind]||FISHES[0],deep=fDeep(),W=66,Hb=22,ten=clamp(F.ten,0,1),hot=ten>.8,near=!F.shark&&F.d<.25,fl=Math.floor(t/60)%2,dtl=F.dtl||.016;
  F.tenG=Math.max(ten,(F.tenG||0)-dtl*.7);
  let x0=Math.round(clamp(cx-W/2,3,cam.lw-W-4)),y0=Math.round(clamp(top,Math.min(26,cam.lh*.12),cam.lh-Hb-4))-(near&&Math.floor(t/130)%2?1:0);   /* always on the screen: at sea you may stand at its very edge */
  if(hot){x0+=Math.round(Math.random()*2-1);y0+=Math.round(Math.random()*2-1);}
  lx.globalAlpha=.5;lx.fillStyle='#0f0b1e';lx.fillRect(x0+1,y0+Hb,W,2);lx.globalAlpha=1;   /* its hard shadow */
  lx.fillStyle=hot&&fl?'#e4544f':near?'#ffd25e':'#0f0b1e';lx.fillRect(x0,y0,W,Hb);
  lx.fillStyle='#2a2346';lx.fillRect(x0+1,y0+1,W-2,Hb-2);lx.fillStyle=near?'#fff1b8':'#3d3466';lx.fillRect(x0+1,y0+1,W-2,1);lx.fillStyle='#1b1532';lx.fillRect(x0+1,y0+Hb-3,W-2,2);
  /* row 1: the line */
  const tx=x0+3,tw=W-6,ty=y0+3,th=8,mid=ty+4;lx.fillStyle='#0f0b1e';lx.fillRect(tx-1,ty-1,tw+2,th+2);lx.fillStyle='#16112b';lx.fillRect(tx,ty,tw,th);
  const rx=tx+1,lo=tx+8,hi=tx+tw-5,pos=clamp(F.d/1.3,0,1),fx=Math.round(lo+(hi-lo)*pos),ex=Math.round(lo+(hi-lo)*(1.15/1.3));
  lx.fillStyle=deep?'#0e2a5c':'#1f4f9a';lx.fillRect(fx,ty,tx+tw-fx,th);   /* the water it has been pulled in over */
  lx.fillStyle=deep?'#2a5ea8':'#6fb5ff';for(let x=fx+1;x<tx+tw;x++){const w=(x+Math.floor(t/(F.held?55:140)))%7;if(w===0)lx.fillRect(x,ty+2,1,1);if(w===3)lx.fillRect(x,ty+5,1,1);}
  const esc=F.d>1.15;for(let y=ty;y<ty+th;y++)for(let x=ex;x<tx+tw;x++)if(((x+y)&1)===0){lx.fillStyle=esc&&fl?'#e4544f':'#5a1830';lx.fillRect(x,y,1,1);}   /* the far end: where it gets away */
  const lc=near?(fl?'#ffd25e':'#fff1b8'):fishTenCol(ten,t),off=F.held?Math.floor(t/45):0;lx.fillStyle=lc;for(let x=rx+6;x<fx-1;x++)if(((x+off)&3)<2)lx.fillRect(x,mid,1,1);   /* the line, running in while you reel */
  /* your reel */
  lx.fillStyle='#0f0b1e';lx.fillRect(rx,ty+1,6,6);lx.fillStyle=near&&fl?'#ffd25e':'#c9c2e6';lx.fillRect(rx+1,ty+2,4,4);lx.fillStyle='#16112b';lx.fillRect(rx+2,ty+3,2,2);
  {const q=F.held?Math.floor(t/70)%4:0;lx.fillStyle=near?'#ffffff':'#ffd25e';lx.fillRect(rx+[2,3,3,2][q],ty+[3,3,4,4][q],1,1);}   /* its handle spins while you reel */
  /* the fish: faces your reel; on a pull it turns and runs, thrashing (a stronger fish thrashes harder) */
  {const str=K.str||.5,big=(K.s|0)>=2||F.shark,burst=F.burst>0||F.shark,run=burst&&Math.floor(t/(170-60*Math.min(1,str)))%3===0,fr=Math.floor(t/(burst?55:150))%2,
     col=F.shark?'#8a8fa6':K.rar==='junk'?'#9a8f86':FISH_RC[K.rar]||'#7bc96f',im=fishIcon(col,fr,big),amp=burst?Math.min(2,Math.round(.6+str)):hot?1:0,
     jx=amp?Math.round((Math.random()*2-1)*amp):0,jy=amp?Math.round((Math.random()*2-1)*Math.min(1,amp)):0,ix=fx-(im.width>>1)+jx,iy=mid-(im.height>>1)+jy;
    if(run){lx.save();lx.translate(ix+im.width,iy);lx.scale(-1,1);lx.drawImage(im,0,0);lx.restore();}else lx.drawImage(im,ix,iy);
    if(burst&&fl){lx.fillStyle='#ffffff';lx.fillRect(fx+(run?-7:6),ty+1+(Math.floor(t/90)%3),1,1);lx.fillRect(fx+(run?-5:4),ty+th-2,1,1);}   /* spray off it */
    if((K.rar==='legendary'||K.rar==='secret')&&Math.floor(t/120)%5===0){lx.fillStyle=K.rar==='secret'?'#bfe9ff':'#fff7c2';lx.fillRect(fx-2+Math.floor(t/120)%4,ty+1,1,1);}}
  /* row 2: the tension */
  const my=ty+th+3,mh=5,mw=tw,mk8=tx+Math.round(mw*.8);lx.fillStyle='#0f0b1e';lx.fillRect(tx-1,my-1,mw+2,mh+2);lx.fillStyle='#16112b';lx.fillRect(tx,my,mw,mh);lx.fillStyle='#3a1428';lx.fillRect(mk8,my,tx+mw-mk8,mh);
  const fw=Math.round(mw*ten),gw=Math.round(mw*F.tenG),c=hot&&fl?'#ffffff':ten<.55?fMix('#4f9cff','#8fc4ff',ten/.55):ten<.7?fMix('#8fc4ff','#ffd25e',(ten-.55)/.15):ten<.82?fMix('#ffd25e','#ff8a3d',(ten-.7)/.12):'#e4544f';
  if(gw>fw){lx.globalAlpha=.45;lx.fillStyle='#ffffff';lx.fillRect(tx+fw,my,gw-fw,mh);lx.globalAlpha=1;}
  if(fw>0){lx.fillStyle=c;lx.fillRect(tx,my,fw,mh);lx.fillStyle=fMix(c,'#ffffff',.5);lx.fillRect(tx,my,fw,1);lx.fillStyle=fMix(c,'#0f0b1e',.3);lx.fillRect(tx,my+mh-1,fw,1);lx.fillStyle='#ffffff';lx.fillRect(tx+fw-1,my,1,mh-1);}
  lx.fillStyle=hot&&!fl?'#ffffff':'#c9c2e6';for(let y=my;y<my+mh;y+=2)lx.fillRect(mk8,y,1,1);}   /* the mark: past it, the line is about to go */
/* THE BITE'S "!" (8 Dec): it pops out big, settles, bobs, and throws out a ring of sparks */
function fishBang(x,y,t,col){const s=t<.04?1:t<.11?3:2,bob=t>.11?Math.round(Math.sin(t*15)):0,gw=6*s,gh=9*s,bx=Math.round(x-gw/2),by=Math.max(3,Math.round(y-gh)+bob),fl=Math.floor(t*11)%2;
  if(t<.34){const r=Math.round(gh*.5+t*70),cx=bx+gw/2,cy=by+gh/2;lx.fillStyle=t<.2?'#ffffff':col;for(let i=0;i<8;i++){const a=i*Math.PI/4+.39,ax=Math.round(cx+Math.cos(a)*r),ay=Math.round(cy+Math.sin(a)*r*.8);lx.fillRect(ax-1,ay-1,2,2);}}
  lx.fillStyle=fl?'#ffffff':'#0f0b1e';lx.fillRect(bx-1,by-1,gw+2,gh+2);lx.fillStyle=col;lx.fillRect(bx,by,gw,gh);lx.fillStyle=fMix(col,'#ffffff',.5);lx.fillRect(bx,by,gw,s);lx.fillStyle=fMix(col,'#0f0b1e',.3);lx.fillRect(bx,by+gh-s,gw,s);
  lx.fillStyle='#0f0b1e';lx.fillRect(bx+2*s,by+s,2*s,4*s);lx.fillRect(bx+2*s,by+6*s,2*s,2*s);
  lx.globalAlpha=.5;lx.fillRect(bx,by+gh+1,gw+1,1);lx.globalAlpha=1;}
/* the line in a fight: slack it bows, taut it runs straight, and under real strain it buzzes (a quick wave along it) */
function fishLineT(x0,y0,x1,y1,col,bow,wob,ph){lx.fillStyle=col;const L=Math.hypot(x1-x0,y1-y0)||1,nx=-(y1-y0)/L,ny=(x1-x0)/L,sg=ny<0?-1:1,n=Math.max(2,Math.ceil(L*1.2));let qx=null,qy=null;
  for(let i=0;i<=n;i++){const k=i/n,e=Math.sin(k*Math.PI),o=sg*(e*bow+Math.sin(k*Math.PI*6-ph)*wob*e),x=Math.round(x0+(x1-x0)*k+nx*o),y=Math.round(y0+(y1-y0)*k+ny*o+e*bow*.6);if(x!==qx||y!==qy){lx.fillRect(x,y,1,1);qx=x;qy=y;}}}
/* the shake and the flash go on the finished picture: present() wrapped (bossfx.js does the same for its own shake; the two add up) */
if(typeof present==='function'&&!present.fsh){const pr=present;present=function(){const F=FISH,now=performance.now(),dt=Math.min(.1,Math.max(0,(now-(F.pfN||now))/1000));F.pfN=now;let ox=0,oy=0;
    if(F.shk>0&&typeof cam!=='undefined'){const a=F.shk;ox=Math.round((Math.random()*2-1)*a);oy=Math.round((Math.random()*2-1)*a*.7);if(ox||oy){cam.fx=(cam.fx||0)+ox;cam.fy=(cam.fy||0)+oy;}F.shk=Math.max(0,a-dt*(2.5+a*5));}
    if(F.top&&F.top.length){if(F.on&&typeof lx!=='undefined'){const k=cam.hi?S:1;lx.save();lx.setTransform(k,0,0,k,0,0);lx.globalAlpha=1;lx.globalCompositeOperation='source-over';try{for(const f of F.top)f();}catch(e){}lx.restore();}F.top=[];}
    try{return pr.apply(this,arguments);}finally{if(ox||oy){cam.fx-=ox;cam.fy-=oy;}
      if(F.fl>0){ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=Math.min(.55,F.fl);ctx.fillStyle='rgb('+F.flC+')';ctx.fillRect(0,0,W,H);ctx.globalAlpha=1;F.fl=Math.max(0,F.fl-dt*2.4);}}};present.fsh=1;}

/* ---- bait and the fish book ---- */
const fishGlim=()=>!!FISH.glim&&glimN()>0&&!(FISH.P&&FISH.P.deep);   /* the Glimmer Bait is for the lake: out at sea a cast uses Joe's */
function fishBait(){return fishGlim()?glimN():KIT.bait;}   /* the bait your next cast uses: Joe's, or the Glimmer Bait when its chip is lit. The server keeps both (phase 2: cheat-proof coins) */
/* the Glimmer Bait's chip: only there while you hold some. Lit = your casts use it */
function glimPaint(){const c=$('#glimChip');if(!c)return;const n=glimN();if(!n)FISH.glim=false;c.style.display=n?'':'none';c.classList.toggle('on',!!FISH.glim);$('#glimN').textContent=n;}
/* the server, or (in the local test lab) this computer standing in for it, like the mine's mineLocal: the lab keeps its own bag, book and catch */
function fop(op,d){return typeof LABLOCAL!=='undefined'&&LABLOCAL?Promise.resolve().then(()=>fishLocal(op,d||{})):srv(op,d);}
function fishLocal(op,d){const W=LABF,bad=m=>{throw new Error(m);},save=()=>{try{localStorage.setItem('m2lab_fish',JSON.stringify(W));}catch(e){}};W.bag=W.bag||[];W.fc=W.fc||{};
  const sync=()=>{KIT.bag=W.bag.map(b=>[...b]);save();};
  if(op==='fcast'){const deep=!!d.deep,pond=!deep&&!!d.pond;if(W.pend&&!!W.pend.d===deep&&!!W.pend.p===pond)return W.pend.shark?{k:W.pend.k,shark:1}:W.pend.bottle?{k:W.pend.k,bottle:1}:{k:W.pend.k};
    const rod=RODS.find(r=>r.id===d.rod&&KIT.rods.includes(r.id))||RODS[0];if(deep&&!rod.deep)bad('You need a Titanium Rod.');let z=Math.max(0,Math.min(2,d.z|0));if(rod.range<.85)z=Math.min(z,1);const glim=!!d.gb&&!deep&&!pond;
    if(glim){if(glimN()<=0)bad('No Glimmer Bait.');if(!fishNight())bad('The Glimmer Bait only glows at night.');LABM.gb=(LABM.gb|0)-1;try{localStorage.setItem('m2lab_mine',JSON.stringify(LABM));}catch(e){}}
    const here=i=>(FISHES[i].rar==='junk'||FISHES[i].rar==='secret'||!!FISHES[i].deep===deep)&&(!pond||FISHES[i].max<=70),pool=r=>FISHES.map((f,i)=>i).filter(i=>FISHES[i].rar===r&&here(i)),pick=a=>a[Math.floor(Math.random()*a.length)];let k,shark=0,bottle=0;   /* deep fish only out at sea, lake fish only at the lake; the junk is shared */
    if(W.next!=null&&FISHES[W.next]&&(FISHES[W.next].rar!=='secret'||glim)&&here(W.next)){k=W.next|0;}   /* the lab only: LABF.next = a fish's place in FISHES makes it the next catch (the Koi still needs the Glimmer Bait; a deep fish still needs the sea) */
    else if(deep&&window.pirateBottleRoll&&pirateBottleRoll()){bottle=1;k=pick(pool('junk'));}   /* THE MESSAGE IN A BOTTLE (pirate.js, the same roll as functions/index.js fcast): only while the pirate quest is not started */
    else if(deep&&(W.shark||Math.random()*FISH_SHARK<1)){shark=1;delete W.shark;k=pick(pool('legendary'));}   /* THE SHARK (the lab only: LABF.shark = 1 makes the next deep cast the shark) */
    else if(glim&&Math.random()*100<FISH_KOI[z])k=pick(pool('secret'));
    else if(Math.random()*100<Math.max(1,FISH_JUNK[z]-rod.luck))k=pick(pool('junk'));
    else k=pick(pool(fishRar(deep?FISH_ODDS_DEEP[z]:FISH_ODDS[z],deep?Math.max(0,rod.luck-FISH_DEEP_LUCK):rod.luck)));
    if(window.invAnyFish&&!invAnyFish())bad('Backpack full.');   /* (4 Dec) THE BACKPACK (inv.js), the same as functions/index.js fcast */
    W.pend={k,t:Date.now()};if(deep)W.pend.d=1;if(pond)W.pend.p=1;if(shark)W.pend.shark=1;if(bottle)W.pend.bottle=1;save();return shark?{k,shark:1}:bottle?{k,bottle:1}:{k};}
  if(op==='fland'){const p=W.pend;if(!p||p.shark)bad('Nothing on the line.');if(p.bottle){W.pend=null;save();return{bottle:1,pq:window.pirateBottleGot?pirateBottleGot():1};}if(window.invFits&&!invFits({fish:[p.k]})){W.pend=null;save();return{full:1,k:p.k};}const F=FISHES[p.k],pct=Math.random(),cm=Math.round(F.min+(F.max-F.min)*(pct*pct*.6+pct*.4)),g=F.rar==='junk'?F.val:Math.max(1,Math.round(F.val*(.75+.6*pct)));
    W.bag.push([p.k,cm,g]);W.pend=null;if(W.next===p.k)delete W.next;W.fc[F.id]=1;let plaque=false;if(!W.fp&&FISHES.every(f=>f.deep||W.fc[f.id])){W.fp=1;plaque=true;WALLET.dec=WALLET.dec||{};WALLET.dec.goldfishplaque=(WALLET.dec.goldfishplaque||0)+1;}sync();return{k:p.k,cm,g,plaque};}   /* the plaque is for the lake's list: no deep fish is asked for */
  if(op==='flose'){W.pend=null;save();return{};}
  if(op==='fsell'){if(!W.bag.length)bad('Nothing to sell.');const day=new Date().toDateString();if(W.fd!==day){W.fd=day;W.f=0;W.fdp=0;}let got=0,gd=0;const keep=[];   /* Joe's two daily limits, like the server: the lake's fish and the deep fish each have their own */
    for(const b of W.bag){const v=fishPay(b[2]),dp=!!(FISHES[b[0]]||{}).deep;if(dp?(W.fdp||0)+gd+v<=DEEP_DAY:(W.f||0)+got+v<=FISH_DAY){if(dp)gd+=v;else got+=v;}else keep.push(b);}
    if(!got&&!gd)bad('Joe has bought enough fish for today. Come back tomorrow.');W.f=(W.f||0)+got;W.fdp=(W.fdp||0)+gd;coins+=got+gd;W.bag=keep;sync();paintCoins();return{got:got+gd,kept:keep.length};}
  if(op==='frod'){const r=RODS.find(x=>x.id===d.id);if(!r)bad('No such rod.');W.rods=W.rods||[];if(!KIT.rods.includes(r.id)){if(r.cry&&fishCry()<r.cry)bad('You need '+r.cry+' crystals.');if(coins<r.price)bad('Not enough coins.');coins-=r.price;
      if(r.cry){if(!GOLD.local){GOLD.local=true;if(LABM.gold==null){LABM.gold=GOLD.n;LABM.cry=GOLD.cry;LABM.pick=GOLD.pick;}}LABM.cry=(LABM.cry|0)-r.cry;GOLD.cry=LABM.cry;try{localStorage.setItem('m2lab_mine',JSON.stringify(LABM));}catch(e){}if(typeof goldChip==='function')goldChip();}   /* the lab's crystals are the lab mine's (mineLocal) */
      W.rods.push(r.id);KIT.rods.push(r.id);save();paintCoins();}return{};}   /* the lab buys its rods here (LABF.rods), so a new rod can be tried before the server knows it */
  bad('Unknown action.');}
if(typeof LABLOCAL!=='undefined'&&LABLOCAL&&LABF.bag)KIT.bag=LABF.bag.map(b=>[...b]);
/* the wallet: how many Glimmer Bait you hold, and the server's own list of what you have caught (kit.fc), which is what the Gold Fish Plaque is judged on.
   A fish the server knows and this phone's book does not (a new phone) goes into the book. ONCE, the other way: what this phone's book already held before
   26 Nov is told to the server (fbook), which takes the OLD fish from it on trust and none of the new ones: those have to be caught. */
{const _wa=walletApply;walletApply=function(w){const rod0=KIT.rod;_wa(w);const k=(w&&w.kit)||{},lab=typeof LABLOCAL!=='undefined'&&LABLOCAL;KIT.gb=k.gb|0;
  if(lab){if(LABF.bag)KIT.bag=LABF.bag.map(b=>[...b]);for(const r of LABF.rods||[])if(!KIT.rods.includes(r))KIT.rods.push(r);if(KIT.rods.includes(rod0))KIT.rod=rod0;   /* the rods the lab bought (fishLocal frod) */if(LABF.fp){WALLET.dec=WALLET.dec||{};if(!WALLET.dec.goldfishplaque)WALLET.dec.goldfishplaque=1;}}
  else{let ch=false;for(const id of Object.keys(k.fc||{}))if(FISHES.some(f=>f.id===id)&&!(FISH.log[id]&&FISH.log[id].n)){FISH.log[id]={n:1,best:(FISH.log[id]||{}).best||0};ch=true;}if(ch)fishSaveLog();
    if(!k.fb&&!FISH.bookAsk){FISH.bookAsk=1;const ids=Object.keys(FISH.log).filter(id=>FISH.log[id]&&FISH.log[id].n);srv('fbook',{ids}).catch(()=>{});}}
  glimPaint();};}
function fishUseBait(n){}   /* the server takes the bait when the cast lands (fcast) */
function fishSaveLog(){try{localStorage.setItem('m2_fish',JSON.stringify(FISH.log));}catch(e){}}
function fishPic(c,i,k,dark){const x=c.getContext('2d');x.imageSmoothingEnabled=false;x.clearRect(0,0,c.width,c.height);x.drawImage(IMG['fish/sheet'],i*48,0,48,32,0,0,48*k,32*k);
  if(dark){x.globalCompositeOperation='source-in';x.fillStyle='#2a2346';x.fillRect(0,0,c.width,c.height);x.globalCompositeOperation='source-over';}}

/* ---- the water ---- */
function fishMask(){if(FISH.mask)return FISH.mask;const im=IMG['fish/mask'],c=mk(im.width,im.height),x=c.getContext('2d');x.drawImage(im,0,0);const d=x.getImageData(0,0,im.width,im.height).data;
  FISH.mw=im.width;FISH.mh=im.height;FISH.mask=new Uint8Array(im.width*im.height);for(let i=0;i<FISH.mask.length;i++)FISH.mask[i]=d[i*4]>127?1:0;return FISH.mask;}
function lakeWet(x,y){const M=fishMask(),xi=Math.round(x),yi=Math.round(y);return xi>=0&&yi>=0&&xi<FISH.mw&&yi<FISH.mh&&!!M[yi*FISH.mw+xi];}
/* ================= WHERE YOU CAN FISH (World Update 3, 1 Dec 2026) =================
   Fishing was welded to the lake; now any place can host it. A place puts itself in FISH_PLACES under its loc:
     deep           true = its casts are Deep Seas casts (fcast gets deep:1: deep fish only, a rod with deep:1 only, the shark)
     wet(x, y)      is this world point water (where a cast may land and the fish swim)
     spawnBox(m)    [x, y, w, h]: where fish shadows may appear (the lake: all its water; the sea: a box round you)
     zone(m, bx, by) 0 | 1 | 2: how far out the float landed (further = rarer)
     faces          which ways you may face to fish there: 'back' (up the screen), 'right', 'left', 'front' (down the screen)
     reach(m, face) how far from your feet the first water may be
     stopped()      (optional) called when Stop is pressed
   and its own frame function calls fishHost (below) in order. FISH.P is the place you are in now (fishHere sets it), FISH.m is you. */
const FISH_PLACES={};
function fishHere(m){const F=FISH,P=(m&&FISH_PLACES[m.loc])||null;if(F.P!==P){F.P=P;F.shad=[];F.rip=[];F.spl=[];F.spawnT=0;}F.m=m;return P;}   /* a new place has its own fish */
function fishWet(x,y){const P=FISH.P;return!!P&&!!P.wet(x,y);}
function fishSpot(nearX,nearY,r){const P=FISH.P;if(!P)return null;const b=nearX==null?P.spawnBox(FISH.m||WL.me):null;for(let k=0;k<60;k++){const x=nearX!=null?nearX+(Math.random()*2-1)*r:b[0]+Math.random()*b[2],y=nearY!=null?nearY+(Math.random()*2-1)*r:b[1]+Math.random()*b[3];
    if(fishWet(x,y)&&fishWet(x-9,y)&&fishWet(x+9,y)&&fishWet(x,y-9)&&fishWet(x,y+9))return[x,y];}return null;}
const FISH_ME=[432,329];   /* where you stand to fish: the end of the jetty */
/* THE WIDER LAKE (25 Nov 2026, his new base map, 850 x 474: tools/make_lake.py). The same pixel scale as the old 266 x 478 one; the jetty and the
   boat sit at old + (292, -2). The lake's own places are all here: the box the water is in, the jetty you cast far from, the path out at the bottom. */
const LAKE_WATER=[325,86,280,330],LAKE_JETTY=[402,462,416];   /* x, y, w, h of the water | the jetty: x from, x to, its foot (y) */
Object.assign(HALLS[LAKE-100],{door:[432,469],spawn:[432,450]});   /* the path back to the town leaves at the bottom middle; you arrive on it, just below the jetty (assets/fishing/layout.json may move both: the map builder's marks) */
/* the lake is the first place: its water mask, fish anywhere in its water, rarer the further up from the jetty's end, a long reach off the jetty */
FISH_PLACES[LAKE]={deep:false,wet:lakeWet,spawnBox:()=>LAKE_WATER,zone:(m,bx,by)=>{const d=FISH_ME[1]-by;return d<95?0:d<175?1:2;},faces:['back','right','left'],
  reach:(m,face)=>face!=='back'?40:m.y<LAKE_JETTY[2]&&m.x>LAKE_JETTY[0]&&m.x<LAKE_JETTY[1]?110:34,
  stopped(){const H=hallOf(LAKE);wlHead(H.name,'Tap the water to fish. Walk down to leave.');}};
/* the fish a shadow is, until one is hooked (then it is the one the server picked): rolled like a cast landing where it swims */
function fishRoll(x,y){const P=FISH.P,deep=!!P.deep,z=P.zone(FISH.m||WL.me,x,y),L=fishRod().luck,rar=fishRar(deep?FISH_ODDS_DEEP[z]:FISH_ODDS[z],deep?Math.max(0,L-FISH_DEEP_LUCK):L);
  const pool=FISHES.map((f,i)=>i).filter(i=>FISHES[i].rar===rar&&!!FISHES[i].deep===deep);return pool[Math.floor(Math.random()*pool.length)];}
function fishSpawn(){const F=FISH,p=fishSpot();if(!p)return;if(F.bob&&Math.hypot(p[0]-F.bob.x,p[1]-F.bob.y)<50)return;const kind=fishRoll(p[0],p[1]);
  F.shad.push({x:p[0],y:p[1],hx:p[0],hy:p[1],tx:p[0],ty:p[1],a:Math.random()*6.28,kind,s:FISHES[kind].s,st:'swim',t:Math.random()*3,sp:7+Math.random()*7,wig:Math.random()*9,born:0});}

/* ---- little pictures made once: fish shadows and ripple rings (solid chunky pixels) ---- */
const FSH={};
function fishShadow(s,ang,wig){const q=Math.round(ang/(Math.PI/8))&15,k=s+'|'+q+'|'+wig;if(FSH[k])return FSH[k];const L=[8,11,15,46][s],B=[2.1,2.9,3.9,6.5][s],T=s===3?11:4,R=Math.ceil(L/2)+T+1,c=mk(R*2+1,R*2+1),x=c.getContext('2d'),a=q*Math.PI/8,ca=Math.cos(a),sa=Math.sin(a);x.fillStyle='#14296a';
  for(let py=-R;py<=R;py++)for(let px=-R;px<=R;px++){const u=px*ca+py*sa,v=-px*sa+py*ca,tu=-L/2-u;let on;
    if(s===3){const bw=B*(u>0?1-.3*u/(L/2):1),tv=Math.abs(v-(wig?1:-1)*Math.max(0,tu)*.18);   /* THE SHARK, from above: a long body with a pointed nose, two swept-back side fins, a forked tail */
      on=(u*u)/((L/2)*(L/2))+(v*v)/(bw*bw)<=1||(u>-4&&u<7&&Math.abs(v)<=4.5+(7-u)*.95)||(tu>-2&&tu<T&&tv<=1.5+tu*1.05&&tv>=(tu>4?(tu-4)*1.5:0));}
    else on=(u*u)/((L/2)*(L/2))+(v*v)/(B*B)<=1||(tu>-1.5&&tu<4&&Math.abs(v-(wig?1:-1)*tu*.35)<=.6+tu*.75);
    if(on)x.fillRect(px+R,py+R,1,1);}
  return FSH[k]=c;}
const FRG={};
function fishRing(r,dot,col){const k=r+'|'+dot+'|'+col;if(FRG[k])return FRG[k];const c=mk(r*2+3,r*2+3),x=c.getContext('2d');x.fillStyle=col;
  for(let py=-r-1;py<=r+1;py++)for(let px=-r-1;px<=r+1;px++){if(Math.abs(Math.hypot(px,py*1.6)-r)<.62&&(!dot||((px+py)&1)))x.fillRect(px+r+1,py+r+1,1,1);}return FRG[k]=c;}
function fishRipple(x,y,max,life){FISH.rip.push({x,y,t:0,life:life||.9,max:max||9});}
function fishSplash(x,y){FISH.spl.push({x,y,t:0});sfx('fish_splash');}
function fishLine(x0,y0,x1,y1,col,sag){lx.fillStyle=col;const n=Math.max(2,Math.ceil(Math.hypot(x1-x0,y1-y0)));let qx=null,qy=null;
  for(let i=0;i<=n;i++){const k=i/n,x=Math.round(x0+(x1-x0)*k),y=Math.round(y0+(y1-y0)*k+Math.sin(k*Math.PI)*(sag||0));if(x!==qx||y!==qy){lx.fillRect(x,y,1,1);qx=x;qy=y;}}}

/* ---- starting and stopping ---- */
function fishSay(a){$('#fishLine').textContent=a;$('#fishBaitN').textContent=LAB?'99':KIT.bait;glimPaint();}   /* the lake shows ONE line of words; bait and coins are the two chips beside the buttons */
function lakeOff(){fishHost.leave();}
function fishPh(p){const F=FISH;F.ph=p;F.t=0;
  if(p==='idle')fishSay(fishBait()?'Hold on the water to cast':'Out of bait');
  else if(p==='charge')fishSay('Let go to cast');
  else if(p==='fly'||p==='wait')fishSay('Wait for a bite...');
  else if(p==='bite'){fishSay('TAP NOW!');F.bang0=F.fr;const B=F.bob,rare=!!(F.cand&&FISH_TOUGH[(FISHES[F.cand.kind]||{}).rar]);fishShake(rare||F.shark?1.6:1.1);fishBuzz(rare||F.shark?[40,30,110]:[30,30,70]);if(B)fishDrops(B.x,B.y,rare?12:8,fDeep()?1.2:1,fDeep());}   /* (8 Dec) the bite hits: a jolt, a buzz, the water thrown up */
  else if(p==='fight')fishSay('Hold to reel. Let go on red.');
  if(typeof netMove==='function')netMove();}   /* the others see you cast, wait and reel */
/* FISH FROM WHERE YOU STAND, THE WAY YOU FACE (his asks, 17 Nov). You can cast up the lake ('back', seen from behind) or across it to the
   'right' or 'left' (the side pictures; left is the right ones mirrored). fishNear = the first bit of water that way, or null when there is none
   within reach. fishFace picks the way: the way you are facing if there is water there, else whichever way has some. */
const FISH_V={back:[0,-1],right:[1,0],left:[-1,0],front:[0,1]};
function fishNear(m,face){face=face||'back';if(!m||m.ko)return null;const P=FISH_PLACES[m.loc];if(!P||!P.faces.includes(face))return null;const v=FISH_V[face],side=v[0]!==0,reach=P.reach(m,face),oy=side?-5:0;
  for(let d=6;d<=reach;d+=3)if(P.wet(m.x+v[0]*d,m.y+oy+v[1]*d)&&P.wet(m.x+v[0]*(d+6),m.y+oy+v[1]*(d+6)))return[m.x+v[0]*(d+5),m.y+oy+v[1]*(d+5)];return null;}
function fishFace(m,pref){if(!m)return null;for(const f of[pref,m.dir,'back','right','left','front']){if(!FISH_V[f])continue;const nw=fishNear(m,f);if(nw)return{face:f,near:nw};}return null;}
function fishStart(){const F=FISH,m=WL.me;if(F.on||!m||!fishHere(m))return;F.shark=0;F.on=true;F.held=false;F.press=false;F.bob=null;F.cand=null;F.hook=null;F.land=null;const ff=fishFace(m,F.want);F.want=null;if(!ff){F.on=false;wlSay('Stand at the edge of the water to fish.','bad');return;}F.near=ff.near;F.face=ff.face;{const RD=fishRider(m);F.px=RD?RD[0]:m.x;F.py=(RD?RD[1]:m.y)-8;}m.dir=ff.face;m.walk=false;m.path=[];m.todo=null;
  $('#townHud').classList.add('fishing');paintCoins();fishPh('idle');sfx('open');netMove();}
function fishStop(){const F=FISH;if(!F.on)return;F.on=false;F.moon=null;setTimeout(()=>{if(typeof netMove==='function')netMove();},0);F.held=false;F.bob=null;F.hook=null;F.land=null;if(F.cand){F.cand.st='swim';F.cand=null;}
  $('#townHud').classList.remove('fishing');fishSay('');$('#fishModal').classList.remove('on');$('#fishBookModal').classList.remove('on');}
function fishLose(msg){const F=FISH;F.shark=0;if(F.sk!=null){F.sk=null;fop('flose').catch(()=>{});}if(F.cand){F.cand.st='flee';F.cand.t=0;F.cand=null;}if(F.hook){F.hook.st='flee';F.hook.t=0;F.hook=null;}F.bob=null;wlSay(msg,'bad');fishPh('idle');}

/* ---- taps ---- */
function fishTap(e,m,x,y){const F=FISH;if(!fishHere(m))return false;
  if(F.on){if(F.ph!=='card'&&F.ph!=='land'){F.held=true;F.press=true;F.px=x;F.py=y;}return true;}
  if(fishWet(x,y)){const dx=x-m.x,dy=y-m.y,pref=Math.abs(dx)>Math.abs(dy)*1.2?(dx>0?'right':'left'):dy>0&&F.P.faces.includes('front')?'front':'back';if(fishFace(m,pref)){F.want=pref;fishStart();if(F.on){F.held=true;F.press=true;F.px=x;F.py=y;}}return true;}   /* a tap on the water: fish from here if you can, else walk out to the end of the jetty */
  return false;}
addEventListener('pointerup',()=>{FISH.held=false;});addEventListener('pointercancel',()=>{FISH.held=false;});
cv.addEventListener('pointermove',e=>{if(FISH.on&&FISH.held){const q=wxy(e);FISH.px=q[0];FISH.py=q[1];}});
addEventListener('keydown',e=>{if(e.code==='Space'&&FISH.on&&!e.repeat&&!document.querySelector('.modal.on')){FISH.held=true;FISH.press=true;e.preventDefault();}});
addEventListener('keyup',e=>{if(e.code==='Space')FISH.held=false;});

/* ---- one step of the game ---- */
const fishLook=()=>PEOPLE[0].skin;   /* the outfit you are drawn in at the lake is your own (wlDraw), never a role costume: with looksLike(0) the outfit could change the moment you cast (21 Nov) */
const fishUp=()=>(STACK[fishLook()]||{}).rod||0;   /* a 3D outfit (the UFO) has no rod pictures: it keeps its own look and the rod is drawn in front of it, held up at the rim */
const fishSide=()=>FISH.face==='right'?1:FISH.face==='left'?-1:0;
/* (7 Dec, his ask: fish from your boat and your ship at sea) A RIDER: a place may say you are drawn by something else (sitting in your boat, at a ship's wheel):
   P.rider(m) = [x, y], where your feet would be if you stood there. Then only the rod, the line and the float are drawn here, from that spot; you stay in the place's own scene. */
const fishRider=m=>{const P=FISH.P;return P&&P.rider?P.rider(m):null;};
function fishTip(m){const F=FISH,R=fishRider(m);if(R)m={x:R[0],y:R[1]};const c=R?null:fishCell(),sd=fishSide(),B=c!=null&&F.rods[fishLook()][KIT.rod+(sd?'-side':'')];if(B)return[m.x+(sd<0?-1:1)*B[c][0],m.y+B[c][1]];
  const up=fishUp();if(F.face==='front')return F.ph==='charge'?[m.x-11+22*F.pow,m.y-34+5*F.pow-up]:[m.x-11,m.y-32-up];if(sd)return F.ph==='charge'?[m.x+sd*(16-24*F.pow),m.y-31+4*F.pow-up]:[m.x+sd*16,m.y-30-up];
  if(F.ph==='charge')return[m.x+11-22*F.pow,m.y-34+5*F.pow-up];if(F.ph==='fight'&&F.held)return[m.x-7+Math.round(Math.sin(F.fr*.02)*1),m.y-37-up];return[m.x+11,m.y-34-up];}
/* which of this outfit's 9 fishing pictures to show (PixelLab's cast: 0 standing with the rod, 1-6 the swing back, 7-8 the throw; 8 = holding the line out).
   null = no pictures for this outfit (yet): it gets a rod drawn here. */
function fishKey(){return'rod/'+fishLook()+'/'+KIT.rod+(fishSide()?'-side':'');}
function fishCell(){const F=FISH,n=fishLook(),v=fishSide()?'-side':'',k=fishKey();if(F.face==='front'||!F.rods[n]||!F.rods[n][KIT.rod+v])return null;
  if(!IMG[k]){if(!F.rodAsk[k]){F.rodAsk[k]=1;load(k,`assets/fishing/rods/${n}-${KIT.rod}${v}.png`).catch(()=>{});}return null;}   /* each outfit has one sheet per rod and view (the rod in the hand is the rod you own): fetched the first time it is needed */
  if(F.ph==='charge')return 1+Math.min(5,Math.floor(F.pow*6));if(F.ph==='fly')return F.t<.25?7:8;
  if(F.ph==='fight')return F.held?7+(Math.floor(F.fr/150)%2):8;if(F.ph==='idle'||F.ph==='card')return 0;return 8;}
function fishTick(dt,t,m){const F=FISH;F.fr=t;F.t+=dt;F.dip=Math.max(0,F.dip-dt*5);
  if(F.dr&&F.dr.length){for(const d of F.dr){d.vz-=dt*150;d.z+=d.vz*dt;d.x+=d.vx*dt;d.y+=d.vy*dt;}F.dr=F.dr.filter(d=>d.z>0);}   /* (8 Dec) the drops in the air */
  /* the fish: always swimming, whether you are fishing or just standing there */
  /* (11 Dec, his catch: far from the big ship "no fish pop up") the six fish kept their first homes for good, so out at sea they stayed where you first stood (by the ship). Fish left far behind the box round you go, and new ones come up where you are now. */
  if(F.P&&F.shad.length){const b=F.P.spawnBox(F.m||m),g=150,n=F.shad.length;F.shad=F.shad.filter(s=>s===F.cand||s===F.hook||s.st!=='swim'||(s.x>b[0]-g&&s.x<b[0]+b[2]+g&&s.y>b[1]-g&&s.y<b[1]+b[3]+g));if(F.shad.length<n)F.spawnT=Math.min(F.spawnT,.2);}
  F.spawnT-=dt;if(F.shad.length<6&&F.spawnT<=0){fishSpawn();F.spawnT=F.shad.length<4?.2:2.5;}
  for(const s of F.shad){s.t+=dt;s.wig+=dt*(s.st==='swim'?5:11);s.born=Math.min(1,s.born+dt*1.5);let sp=s.sp;
    if(s.st==='swim'){if(s.t>3||Math.hypot(s.tx-s.x,s.ty-s.y)<3){const p=fishSpot(s.hx,s.hy,60);if(p){s.tx=p[0];s.ty=p[1];}s.t=0;}}
    else if(s.st==='come'){s.tx=F.bob?F.bob.x:s.x;s.ty=F.bob?F.bob.y+3:s.y;sp=s.shark?58:24;}
    else if(s.st==='flee'){sp=70;if(s.t>1.1)s.gone=true;}
    else if(s.st==='nib'||s.st==='hook'){sp=0;}
    const dx=s.tx-s.x,dy=s.ty-s.y,d=Math.hypot(dx,dy);
    if(s.st==='flee'){s.x+=Math.cos(s.a)*sp*dt;s.y+=Math.sin(s.a)*sp*dt;if(!fishWet(s.x,s.y))s.gone=true;}
    else if(d>1&&sp){const want=Math.atan2(dy,dx);let da=want-s.a;while(da>Math.PI)da-=6.283;while(da<-Math.PI)da+=6.283;s.a+=clamp(da,-dt*4,dt*4);const nx=s.x+Math.cos(s.a)*sp*dt,ny=s.y+Math.sin(s.a)*sp*dt;if(fishWet(nx,ny)||s.st==='come'){s.x=nx;s.y=ny;}else s.t=9;}}
  F.shad=F.shad.filter(s=>!s.gone);
  for(const r of F.rip)r.t+=dt;F.rip=F.rip.filter(r=>r.t<r.life);for(const s of F.spl)s.t+=dt;F.spl=F.spl.filter(s=>s.t<.5);
  if(!F.on)return;const press=F.press;F.press=false;
  if(F.moon&&window.moonTick&&moonTick(dt,t,m,press))return;   /* the Glow Bait is on the hook (keystones.js): no fish, the Moon stone */
  if(F.ph==='idle'){if(press){if(F.P.deep&&!fishRod().deep){wlSay('You need a Titanium Rod.','bad');F.held=false;}else if(window.moonReady&&moonReady(m)){F.pow=0;F.pdir=1;fishPh('charge');}   /* Pip's Glow Bait is its own bait: it needs none of Joe's, and no room in the bag */else if(fishGlim()&&!fishNight()){wlSay('The Glimmer Bait only glows at night.','bad');F.held=false;}else if(!fishBait()){wlSay('No bait left. Fisherman Joe sells it.','bad');F.held=false;}else if(window.invAnyFish&&!invAnyFish()){wlSay('Backpack full','bad');F.held=false;}else{F.pow=0;F.pdir=1;fishPh('charge');}}}
  else if(F.ph==='charge'){F.pow+=F.pdir*dt*.85;if(F.pow>=1){F.pow=1;F.pdir=-1;}if(F.pow<=0){F.pow=0;F.pdir=1;}
    const RD=fishRider(m),mc=RD?{x:RD[0],y:RD[1]}:m;   /* (7 Dec) in a boat or at a ship's wheel: aimed from where you sit */
    const sd=fishSide(),ang=sd?clamp((F.py-(mc.y-8))/95,-.62,.62):clamp((F.px-mc.x)/95,-.62,.62);const Rt=38+190*fishRod().range,Rc=sd&&F.P&&F.P.deep&&cam.lw?Math.min(Rt,Math.max(90,cam.lw-48)):Rt;let R=38+F.pow*(Rc-38),tx,ty;   /* (7 Dec) at sea a cast to the side reaches no further than the phone is wide, so you and your float are both on the screen */   /* slide your finger across the way you face to swing the aim */
    for(;;){if(sd){tx=mc.x+sd*(8+Math.cos(ang)*R);ty=mc.y-8+Math.sin(ang)*R;}else if(F.face==='front'){tx=mc.x+Math.sin(ang)*R;ty=mc.y+2+Math.cos(ang)*R;}else{tx=mc.x+Math.sin(ang)*R;ty=mc.y-12-Math.cos(ang)*R;}if((fishWet(tx,ty)&&!(window.fishFar&&fishFar(mc,tx,ty)))||R<24)break;R-=4;}F.tg=[tx,ty];   /* (fishFar: the 3D sea says when you and the float no longer fit on the screen together, w3sea.js) */
    if(!F.held){if(F.pow<.06||!fishWet(tx,ty)){fishPh('idle');}else{fishUseBait(1);const tip=fishTip(m);F.bob={x:tip[0],y:tip[1],x0:tip[0],y0:tip[1],x1:tx,y1:ty,z:0,lx:tx,ly:ty};sfx('fish_cast');fishPh('fly');}}}
  else if(F.ph==='fly'){const k=Math.min(1,F.t/.55),B=F.bob;B.x=lerp(B.x0,B.x1,k);B.y=lerp(B.y0,B.y1,k);B.z=Math.sin(k*Math.PI)*34;
    if(k>=1){B.z=0;sfx('fish_plop');fishRipple(B.x,B.y,9,.8);fishRipple(B.x,B.y,5,.5);F.dip=1;F.lure=1+Math.random()*2.4;F.cand=null;
      for(const s of F.shad)if(s.st==='swim'&&Math.hypot(s.x-B.x,s.y-B.y)<11){s.st='flee';s.t=0;s.a=Math.atan2(s.y-B.y,s.x-B.x);}   /* land it ON a fish and it bolts */
      F.sk=null;if(window.moonCast&&moonCast(m,B)){}   /* cast off the jetty's end with the Glow Bait: the server is not asked for a fish, and none of Joe's bait is used */
      else{const z=F.P.zone(m,B.x,B.y),deep=F.P.deep?1:0,gb=fishGlim()?1:0;F.shark=0;F.skAsk=fop('fcast',{z,rod:KIT.rod,gb,deep}).then(r=>{F.sk=r.k;F.shark=r.shark?1:0;F.bottle=r.bottle?1:0;if(gb&&!glimLab())KIT.gb=Math.max(0,(KIT.gb|0)-1);glimPaint();}).catch(e=>{if(LAB&&/bait/i.test(e.message)){srv('lab',{what:'bait'}).catch(()=>{});}fishLose(e.message);});}   /* the server decides the fish */
      fishPh('wait');}}
  else if(F.ph==='wait'){const B=F.bob;
    if(press&&F.shark&&F.cand){}   /* THE SHARK is coming: nothing you do stops it */
    else if(press){if(F.cand&&F.cand.st==='nib'){fishLose('You pulled too early. It swam off.');}else{if(F.cand){F.cand.st='swim';F.cand=null;}F.bob=null;fishUseBait(-1);fishPh('idle');}return;}   /* nothing was on it yet: the bait comes back */
    if(!F.cand&&F.shark&&F.sk!=null&&F.t>Math.min(F.lure,1.2)){const p=fishSpot(B.x,B.y,120)||[B.x+90,B.y-50],s={x:p[0],y:p[1],hx:p[0],hy:p[1],tx:B.x,ty:B.y,a:Math.atan2(B.y-p[1],B.x-p[0]),kind:F.sk,s:3,shark:1,st:'come',t:0,sp:0,wig:0,born:0};F.shad.push(s);F.cand=s;}   /* a huge shadow, straight for the float */
    if(!F.cand&&F.t>F.lure){let best=null,bd=1e9;for(const s of F.shad){if(s.st!=='swim')continue;const d=Math.hypot(s.x-B.x,s.y-B.y);if(d<bd){bd=d;best=s;}}
      if(best&&F.sk!=null&&(bd<95||F.t>F.lure+2.5)){best.st='come';best.kind=F.sk;best.s=FISHES[F.sk].s;F.cand=best;}}   /* the fish that comes is the one the server picked */
    const c=F.cand;if(c&&c.st==='come'&&Math.hypot(c.x-B.x,c.y-(B.y+3))<(c.shark?12:4)){c.st='nib';c.nibs=c.shark?0:Math.floor(Math.random()*3);c.nt=c.shark?.12:.5+Math.random()*.6;if(!c.shark)c.a=-Math.PI/2;}
    if(c&&c.st==='nib'){c.nt-=dt;if(c.nt<=0){if(c.nibs-->0){F.dip=.6;sfx('fish_nib');fishRipple(B.x,B.y,5,.5);c.nt=.55+Math.random()*.7;fishBuzz(12);fishDrops(B.x,B.y,2,.5);}
        else{if(F.sk!=null)c.kind=F.sk;F.dip=2.2;sfx('fish_bite');fishSplash(B.x,B.y);fishRipple(B.x,B.y,10,.7);fishRipple(B.x,B.y,16,1);fishPh('bite');}}}}
  else if(F.ph==='bite'){const c=F.cand,K=FISHES[c.kind];F.dip=Math.max(F.dip,1.2);
    if(press||(F.shark&&F.t>.45)){const win=K.win*fishRod().win,perfect=!F.shark&&press&&F.t<=Math.max(.32,win*.38),B=F.bob;   /* (8 Dec) THE HOOK SET: a quick tap is a perfect hook (gold flash, a chime, the line starts a little looser) */
      c.st='hook';F.hook=c;F.cand=null;F.d=1;F.ten=perfect?.15:.25;F.tenG=0;F.burst=0;F.nextB=1.2+Math.random()*1.5;F.bob.lx=F.bob.x;F.bob.ly=F.bob.y;F.nearOn=0;F.crT=0;F.wasB=0;
      sfx('fish_hook');fishSnd(SFX.fish_set);if(fDeep())fishSnd(SFX.fish_thud);if(perfect){fishSnd(SFX.fish_perfect);fishFlash(.28,'255,226,120');F.perf=F.fr;}else fishFlash(.12);
      fishShake(perfect?2.4:1.8);fishBuzz(perfect?[25,25,70]:50);fishSplash(B.x,B.y);fishDrops(B.x,B.y,perfect?16:11,fDeep()?1.3:1.1,fDeep());fishRipple(B.x,B.y,14,.8);fishPh('fight');}
    else if(F.t>K.win*fishRod().win)fishLose('Too slow. It got away.');}
  else if(F.ph==='fight'&&F.shark){const s=F.hook,B=F.bob;   /* THE SHARK: hold or let go, the line races to the top and snaps */
    F.ten+=dt*.95;F.d+=dt*.5;F.warnT-=dt;if(F.warnT<=0){sfx('fish_warn');F.warnT=.1;}F.reelT-=dt;if(F.reelT<=0){fishSplash(s.x,s.y);F.reelT=.22;fishShake(1.2+F.ten*1.5);fishDrops(s.x,s.y,6,1.4,true);fishSnd(SFX.fish_thud);fishBuzz(40);}
    const ex=F.near[0],ey=F.near[1],k=clamp(F.d,0,1.6);s.x=lerp(ex,B.lx,k)+Math.sin(t*.02)*10;s.y=lerp(ey,B.ly,k);s.a=Math.atan2(B.ly-ey,B.lx-ex)+Math.sin(t*.02)*.5;if(Math.random()<dt*14)fishRipple(s.x+(Math.random()*2-1)*14,s.y+(Math.random()*2-1)*8,9,.5);
    if(F.ten>=1){sfx('fish_snap');fishShake(3.2);fishFlash(.3,'228,84,79');fishDrops(s.x,s.y,20,1.6,true);F.hook=null;s.st='flee';s.t=0;F.bob=null;for(let i=0;i<5;i++)fishSplash(s.x+[0,-16,16,-8,9][i],s.y+[0,3,2,-9,-8][i]);fishRipple(s.x,s.y,22,1.1);fishRipple(s.x,s.y,14,.8);
      try{navigator.vibrate&&navigator.vibrate([90,40,140]);}catch(e){}F.shark=0;F.sk=null;fop('flose').catch(()=>{});wlSay('A shark snapped your line!','bad');fishPh('idle');}}
  else if(F.ph==='fight'){const s=F.hook,K=FISHES[s.kind],B=F.bob,RD=fishRod();
    F.nextB-=dt;if(F.burst>0)F.burst-=dt;else if(F.nextB<=0&&K.str>0){F.burst=.6+Math.random()*.7;F.nextB=F.burst+(1.3+Math.random()*2.2/K.str)/RD.ten;fishSplash(s.x,s.y);}
    const pull=K.str*(FISH_TOUGH[K.rar]||1)*Math.max(.4,1-F.t/45)*(F.burst>0?1.5:.35);   /* it tires as the fight goes on, so no tug of war lasts for ever */
    const prog=clamp(1-F.d,0,1);   /* (8 Dec) how far in it is: the reel clicks faster and higher the closer it gets */
    if(F.held){F.d-=dt*(F.burst>0?.09:.34)*RD.reel/(1+K.str*.25);F.ten+=dt*(.5+pull*.75)*RD.ten;F.reelT-=dt;if(F.reelT<=0){fishSnd(()=>tone(1050+700*prog+Math.random()*180,.016,{type:'square',vol:.03}));F.reelT=.085-.042*prog;}}
    else{F.ten-=dt*.95;F.d+=dt*pull*.085*RD.ten;}
    F.ten=Math.max(0,F.ten);F.warnT-=dt;if(F.ten>.8&&F.warnT<=0){sfx('fish_warn');F.warnT=.16;}
    /* (8 Dec) THE FEEL OF THE FIGHT: a pull jolts the picture (harder for a stronger fish, harder still out at sea) and throws water; a line under strain creaks,
       faster as it tightens; near the snap the picture trembles and the phone ticks; nearly in, a rising chime */
    {const B0=F.burst>0,str=K.str*(FISH_TOUGH[K.rar]||1);if(B0&&!F.wasB){fishShake(.7+str*.9);fishDrops(s.x,s.y,5+Math.round(str*6),.9+str*.35,fDeep()||str>1.5);fishSnd(fDeep()||str>1.6?SFX.fish_thud:SFX.fish_thrash);fishBuzz(Math.round(18+24*str));}F.wasB=B0;
      if(F.held&&F.ten>.6){F.crT-=dt;if(F.crT<=0){const q=(F.ten-.6)/.4;fishSnd(()=>{tone(150+q*140,.12,{type:'sawtooth',vol:.018+q*.03,vib:[34,22+q*30],to:120+q*90});hiss(.07,{vol:.02+q*.03,bp:2400+q*1500});});F.crT=.3-.17*q;if(F.ten>.84)fishBuzz(9);}}else F.crT=0;
      if(F.ten>.86)fishShake(.5);
      if(F.d<.25&&!F.nearOn){F.nearOn=1;fishSnd(SFX.fish_near);fishBuzz(15);}}
    const ex=F.near[0],ey=F.near[1],k=clamp(F.d,0,1.3),side=Math.sin(t*.004+s.wig*.2)*(8+14*K.str)*Math.min(1,k*1.5)*(F.burst>0?1.5:1);
    const nx=lerp(ex,B.lx,k)+side,ny=lerp(ey,B.ly,k);s.a=Math.atan2(ny-s.y,nx-s.x)+(F.held?Math.PI:0);s.x=nx;s.y=ny;if(Math.random()<dt*(F.burst>0?12:5))fishRipple(s.x,s.y,F.burst>0?8:6,.5);if(F.burst>0&&Math.random()<dt*10)fishDrops(s.x,s.y,1,.6);
    if(F.ten>=1){sfx('fish_snap');fishShake(2.8);fishFlash(.22,'228,84,79');fishBuzz([60,30,120]);fishDrops(s.x,s.y,10,1.1);F.hook=null;s.st='flee';s.t=0;s.a=-Math.PI/2;F.bob=null;wlSay('The line snapped!','bad');fishPh('idle');}
    else if(F.d>=1.3){fishDrops(s.x,s.y,6,.8);fishLose('It got away.');}
    else if(F.d<=0){s.gone=true;F.hook=null;fishSplash(s.x,s.y);sfx('fish_up');fishSnd(SFX.fish_out);const rr=K.rar,big=rr==='legendary'||rr==='secret'||rr==='epic';fishDrops(s.x,s.y,big?22:15,1.3,true);fishShake(big?2.2:1.4);fishBuzz(big?[30,30,30,30,90]:[25,25,50]);
      F.land={kind:s.kind,x0:s.x,y0:s.y,t:0,rar:rr,bottle:F.bottle&&window.PQ_BOTTLE?1:0};F.bob=null;F.ph='land';F.t=0;}}
  else if(F.ph==='land'){F.land.t+=dt;if(F.land.t>=.6&&!F.landAsk){F.landAsk=true;{const rr=F.land.rar,c=FISH_RC[rr]||'#ffffff',rgb=[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)).join(',');   /* (8 Dec) it lands in your hands: a rare one or better flashes in its colour, the best shake the screen */
      if(rr==='legendary'||rr==='secret'){fishFlash(.42,rgb);fishShake(2.6);fishBuzz([40,30,40,30,160]);}else if(rr==='epic'){fishFlash(.3,rgb);fishShake(1.6);fishBuzz([30,30,90]);}else if(rr==='rare'){fishFlash(.18,rgb);fishBuzz(40);}else fishBuzz(20);}fop('fland').then(r=>{F.landAsk=false;F.land=null;F.sk=null;F.bottle=0;if(r.bottle){fishPh('idle');if(window.pirateBottle)pirateBottle(r);return;}if(r.full){fishPh('idle');sfx('nope');wlSay('Backpack full','bad');return;}   /* (4 Dec) THE BACKPACK (inv.js): no room for it, so it got away */   /* the message in a bottle: not a fish, no card of its own, no bag (pirate.js) */F.ph='card';if(r.plaque)F.plaque=1;fishCard(r.k,r.cm,r.g);brag('fish',{fk:r.k,cm:r.cm});netMove();}).catch(e=>{F.landAsk=false;F.land=null;F.sk=null;wlSay(e.message,'bad');fishPh('idle');});}}   /* the server puts it in your bag */
}
/* ---- what you caught ---- */
function fishCard(i,cm,gain){const F=FISH,K=FISHES[i];
  const L=F.log[K.id]||(F.log[K.id]={n:0,best:0}),isNew=!L.n,rec=!isNew&&cm>L.best&&K.rar!=='junk';L.n++;L.best=Math.max(L.best,cm);fishSaveLog();
  fishPic($('#fcCv'),i,2);$('#fcName').textContent=K.name;$('#fcName').style.color=K.rar==='junk'?'':FISH_RC[K.rar];$('#fcStage').style.setProperty('--rc',FISH_RC[K.rar]);$('#fishModal').classList.toggle('sec',K.rar==='secret');$('#fishModal').classList.toggle('hot',K.rar==='epic'||K.rar==='legendary'||K.rar==='secret');   /* Secret: white on near-black, like the Collection */
  $('#fcTag').textContent=isNew?'NEW':rec?'RECORD':'';$('#fcTag').style.display=isNew||rec?'':'none';
  $('#fcInfo').innerHTML=`<b${K.rar==='secret'?' class="secb"':` style="color:${FISH_RC[K.rar]}"`}>${K.rar.toUpperCase()}</b> · ${cm} cm · <span class="wal">worth ${ic('coin',2)}${nf(fishPay(gain))}</span>`;
  {const full=!!(window.invAnyFish&&!invAnyFish()),out=!full&&!fishBait(),joe=out&&!fDeep(),b=$('#fcAgain');b.dataset.go=full?'bag':joe?'joe':'';b.textContent=full?'Open backpack':joe?'Buy bait':out?'Out of bait':'Cast again';}   /* (22 Dec 2026) no room or no bait: the button takes you to what fixes it (Joe is only at the lake) */$('#fishModal').classList.add('on');
  if(K.rar==='epic'||K.rar==='legendary'||K.rar==='secret')winSound(K.rar==='secret'?'legendary':K.rar,.1);else sfx(K.rar==='junk'?'nope':K.rar==='rare'?'rare':'prize');
  if((K.rar==='legendary'||K.rar==='secret')&&NET.on)wlSay('You caught '+K.name+'!','good');}
function fishBook(){const has=K=>!!(FISH.log[K.id]&&FISH.log[K.id].n),card=(K,i)=>{if(K.rar==='junk')return'';   /* the book is for fish: the boot and the tin can are not in it (his call, 18 Nov) */const L=FISH.log[K.id],own=L&&L.n;if(K.rar==='secret'&&!own)return'';   /* a Secret fish is not listed anywhere until it is yours (the Collection's rule) */
    return `<div class="ocard fcard${own?'':' lock'}${K.rar==='secret'?' sec':''}" style="--rc:${own?FISH_RC[K.rar]:'#8a7f9c'}"><canvas width="48" height="32" data-i="${i}" data-d="${own?0:1}"></canvas><span>${own?K.name:'? ? ?'}</span><em>${own?(K.rar==='junk'?'x'+L.n:L.best+' cm · x'+L.n):K.rar==='junk'?'JUNK':K.rar.toUpperCase()}</em></div>`;};
  const deep=FISHES.filter(K=>K.deep&&K.rar!=='junk');   /* the Deep Seas's fish have their own block, under the lake's */
  $('#fishBookGrid').innerHTML=FISHES.map((K,i)=>K.deep?'':card(K,i)).join('')+(deep.length?`<div class="fdeep"><b>DEEP SEAS</b><span class="wal">${deep.filter(has).length} of ${deep.length}</span></div>`+FISHES.map((K,i)=>K.deep?card(K,i):'').join(''):'');
  document.querySelectorAll('#fishBookGrid canvas').forEach(c=>fishPic(c,+c.dataset.i,1,c.dataset.d==='1'));
  const real=FISHES.filter(K=>!K.deep&&K.rar!=='junk'&&(K.rar!=='secret'||has(K))),got=real.filter(has).length;$('#fishBookN').textContent=got+' of '+real.length;$('#fishModal').classList.remove('on');$('#fishBookModal').classList.add('on');}
/* THE GOLD FISH PLAQUE (26 Nov): the server hands it over with the catch that fills the list (every fish, the Koi and the junk too). Its YOU GOT card
   (mine.js itemGot) comes up when the catch card is put away. A wall decoration from then on (decor.js: goldfishplaque). */
function fishPlaque(){const F=FISH;if(!F.plaque||typeof itemGot!=='function')return false;const im=IMG['decor/goldfishplaque'];if(!im)return false;F.plaque=0;
  $('#fishModal').classList.remove('on');fishPh('idle');itemGot('GOLD FISH PLAQUE',im,'255,214,96');return true;}
$('#fcAgain').onclick=()=>{const to=$('#fcAgain').dataset.go;if(fishPlaque())return;$('#fishModal').classList.remove('on');sfx('click');fishPh('idle');if(to==='bag')openColl();else if(to==='joe'){fishStop();STALL.t=0;joeOpen();}};
$('#fcX').onclick=()=>{if(fishPlaque())return;$('#fishModal').classList.remove('on');sfx('close');fishPh('idle');};
$('#fcBook').onclick=()=>{if(fishPlaque())return;sfx('click');fishBook();};
$('#fishBookX').onclick=()=>{$('#fishBookModal').classList.remove('on');if(FISH.ph==='card')fishPh('idle');};
$('#fishBookBtn').onclick=()=>{sfx('click');fishBook();};
$('#fishRodBtn').onclick=()=>{sfx('click');fishStart();};
$('#fishStopBtn').onclick=()=>{sfx('close');fishStop();const P=FISH.P;if(P&&P.stopped)P.stopped();};

/* ================= THE FISHING HOST (World Update 3): what a place's own frame function calls, in this order =================
     fishHost.tick(dt, t, m)                 the game itself (fishTick), and the bait bar on the screen (#townHud.lake)
     fishHost.button(m)                      the round rod button: shown, grey where you cannot fish from, hidden while you fish
     ... the place draws its ground and water ...
     fishHost.drawWater(t)                   fish shadows, rings, splashes, where the float will land
     S = fishHost.split(people, m)           {me, rest, fishers}: me = you when you are fishing (else null and you are in rest);
                                             rest = everyone the place draws itself (drawScene); fishers = the other players fishing here
     fishHost.drawMe(S.me, m, t, hits)       you with the rod, the line, the float, the tension bar, the "!", the catch flying up
     ... drawScene(S.rest ...) ...
     fishHost.drawOthers(S.fishers, t, dt, hits)   the others' rods, lines, floats and catches
   fishHost.tap(e, m, x, y) = a tap on the place (true = it was fishing's); fishHost.leave() when you walk out. */
/* IN THE 3D WORLD (24 Dec 2026) the line, the float, the fish under the water, the rings, the splashes and the catch are really there (p3d.js; models: island/prdaily.js, the fish: ICON3 in drops.js).
   w3more.js hands the drawing below a copy of everything in screen dots, for the rod in your hands; F.R3 is the same as it is on the map. Heights are the world's own, the water lies at WH */
const fish3=(()=>{const WH=11,on=()=>!!(window.P3&&P3.on()&&FISH.R3),RGB=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));
  /* a dot of a person's picture (dx, dy from the feet) as a spot in the world: their picture stands upright and square to the camera */
  const rise=(x,y,h,dx,dy)=>{const R=W3D.now(),H=R.H,P=R.P,q=P.to(x,y),y0=h==null?(P.gy?P.gy(x,y):H.gy(q[0],q[1])):h,o=H.at(q[0],y0,q[1]),a=H.at(q[0]+20,y0,q[1]),b=H.at(q[0],y0,q[1]+20),u=H.at(q[0],y0+20,q[1]),ax=a[0]-o[0],ay=a[1]-o[1],bx=b[0]-o[0],by=b[1]-o[1],D=ax*by-bx*ay||1,i=dx*by/D*20,j=-dx*ay/D*20,m=P.from(q[0]+i,q[1]+j);return[m[0],m[1],y0-dy*20/((o[1]-u[1])||20)];};
  const face=()=>-W3D.now().H.yaw,W=(x,y,h)=>{const q=W3D.now().P.to(x,y);return[q[0],h,q[1]];};
  /* the line: a = the rod's tip, b = the float; sag: how far it hangs */
  const line=(a,b,sag,col,dash,wob)=>{const c=typeof col==='string'?RGB(col):col,v=W((a[0]+b[0])/2+(wob||0),(a[1]+b[1])/2,(a[2]+b[2])/2-sag*2);P3.vol('cord',a[0],a[1],a[2],.62,{abs:1,k:1,g:.45,c:[c,c,c],d:[...v,dash||0],e:[...W(b[0],b[1],b[2]),0]});};
  const float=(x,y,h,key,rol)=>P3.prop('bobber',x,y,h,{abs:1,key,rol:rol||0,pit:.12});
  const fishM=k=>ICON3(IMG['fish/sheet'],'fish'+k,{sx:k*48,w:48,h:32,fat:4.6});
  const ring=(x,y,r,k,a)=>P3.mark('ripple',x,y,r,{abs:1,h:WH,k,a,c:'water',reach:3});
  const water=t=>{const Q=FISH.R3,F=FISH;let n=0;
    for(const s of Q.shad){const f=FISHES[s.kind],z=[8,11,15,46][s.s],b=[4.4,5.8,7.8,13][s.s];if(n++<16)P3.mark('fin',s.x,s.y,z*.78,{abs:1,h:WH,n:s.a,a:(s.shark?1.5:1.05)*s.born,d:[b,s.wig*Math.PI],reach:3});
      if(!s.shark&&s.st!=='hook'&&(f.rar==='secret'||f.rar==='legendary')&&Math.random()<(f.rar==='secret'?.07:.025))P3.part(s.x+Math.random()*8-4,s.y+Math.random()*5-2,WH+.6,{abs:1,vy:3,l:.35,s:1,em:1,c:f.rar==='secret'?[191,233,255]:[255,233,138]});}
    n=0;for(const r of Q.rip){if(n++>8)break;const k=r.t/r.life;ring(r.x,r.y,r.max+3,.2+.8*k,1.15-k);}
    n=0;for(const s of Q.spl){if(!s.p3){s.p3=1;P3.burst(s.x,s.y,WH,12,{c:P3.PAL.water,v:34,up:62,g:190,b:0,l:.62,abs:1});}if(n++<3&&s.t<.5)P3.vol('wave',s.x,s.y,WH,2.5+s.t*17,{abs:1,k:Math.min(.95,s.t*1.9),d:[4.6,.35],c:'water',s:(s.x*7+s.y)%1});}
    for(const d of Q.dr||[])if(!d.p3){d.p3=1;P3.part(d.x,d.y,WH+d.z,{abs:1,vx:d.vx,vz:d.vy*1.6,vy:d.vz,g:150,l:Math.max(.2,(d.vz+Math.sqrt(d.vz*d.vz+300*Math.max(0,d.z)))/150),s:d.b,c:RGB(d.c)});}
    if(F.on&&F.ph==='charge'&&Q.tg){const q=(t/900)%1;ring(Q.tg[0],Q.tg[1],10,1,.9);ring(Q.tg[0],Q.tg[1],10,.25+q*.6,1-q);}};
  /* where a dot of your picture is, M being you in screen dots */
  const from=(raw,M,p)=>rise(raw[0],raw[1],raw[2],p[0]-M[0],p[1]-M[1]);
  const you=(t,M,R,tip,T0)=>{const F=FISH,Q=F.R3,raw=Q.rid||[Q.m.x,Q.m.y,null],c0=R||[M.x,M.y],a=from(raw,c0,T0||tip),B=Q.bob,deep=fDeep();
    if(F.ph==='charge'&&Q.tg){const g=Q.tg;line(a,[g[0],g[1],WH+1],-Math.max(14,(a[2]-WH)*.5),'#cfe6ff',9);}
    if(B&&F.ph==='fly'){const k=Math.min(1,F.t/.55),x=lerp(a[0],B.x1,k),y=lerp(a[1],B.y1,k),h=lerp(a[2],WH,k)+Math.sin(k*Math.PI)*34;float(x,y,h,'me',F.t*14);line(a,[x,y,h],-4*Math.sin(k*3.1),'#eef6ff');}
    else if(B&&F.ph!=='fight'){const dip=Math.min(2,F.dip),sw=deep?Math.sin(t*.0024)*1.4:0,h=WH+.4-(dip>=1.9?5:dip*1.7)+sw+Math.sin(t*.004)*.5,rl=Math.sin(t*.0031)*.16+(F.ph==='bite'?Math.sin(t*.05)*.5:0);float(B.x,B.y,h,'me',rl);line(a,[B.x,B.y,h+5],5,'#eef6ff');if(dip>=1.9&&Math.random()<.4)P3.part(B.x+Math.random()*6-3,B.y+Math.random()*5-2,WH,{abs:1,vy:9,g:20,l:.3,s:1,c:[238,250,255]});}
    if(F.ph==='fight'&&Q.hook){const h=Q.hook,ten=clamp(F.ten,0,1),sl=F.held?0:clamp(1-ten*1.4,0,1);line(a,[h.x,h.y,WH],.4+sl*8,fishTenCol(ten,t),0,ten>.6?Math.sin(t*.045)*(ten-.6)*4.5:0);if((F.burst>0||F.shark)&&Math.random()<.5)P3.burst(h.x,h.y,WH,2,{c:P3.PAL.water,v:26,up:44,g:180,b:0,l:.45,abs:1});}};
  /* a catch: out of the water and up over their head. k: how far, L: {x0, y0, kind, bottle, rar} */
  const catch_=(L,k,x,y,h0,up,arc,t,key)=>{const top=rise(x,y,h0,0,-up),n=L.bottle?'notebottle':fishM(L.kind),q=k<1?0:Math.sin(t*.006)*1.1,X_=lerp(L.x0,top[0],k),Y_=lerp(L.y0,top[1],k),h=lerp(WH,top[2],k)+Math.sin(k*Math.PI)*arc+q;if(!n)return;
    P3.prop(n,X_,Y_,h,{abs:1,key,a:face()+(L.bottle?t*.0016+k*5:k<1?Math.sin(L.t*26)*.8:Math.sin(t*.0032)*.75),rol:L.bottle?.25:k<1?Math.sin(L.t*19)*.5:Math.sin(t*.012)*.09,off:[0,L.bottle?0:-10,0]});
    if(k<1&&Math.random()<.5)P3.part(X_,Y_,h-4,{abs:1,vy:-8,g:120,l:.5,s:1,c:[190,226,250]});
    const m={rare:4,epic:6,legendary:9,secret:9}[L.rar]||0;if(m&&!L.bottle){const c=RGB(FISH_RC[L.rar]);if(Math.random()<m*.045){const a=Math.random()*6.283,r=14+Math.random()*9;P3.part(X_+Math.cos(a)*r,Y_+Math.sin(a)*r*.5,h+Math.random()*14-5,{abs:1,vy:7,l:.5,s:Math.random()<.4?2:1,em:1,c:Math.random()<.3?[255,255,255]:c});}}};
  const mine=t=>{const Q=FISH.R3,L=Q.land,m=Q.m;if(L)catch_(L,Math.min(1,L.t/.6),m.x,m.y,Q.rid?Q.rid[2]:null,52,30,t,'land');};
  /* another player: re = them on the map, e and tip = the same in screen dots */
  const other=(re,e,tip,t,dt,i)=>{const V=re.fv,a=rise(re.x,re.y,null,tip[0]-e.x,tip[1]-e.y),k3='o'+i;if(!V||V.bx==null)return;const v={right:[1,0],left:[-1,0],front:[0,1]}[re.fish.fc]||[0,-1];
    if(V.ph==='fly'){const k=Math.min(1,V.t/.55),x=lerp(a[0],V.bx,k),y=lerp(a[1],V.by,k),h=lerp(a[2],WH,k)+Math.sin(k*Math.PI)*24;float(x,y,h,k3,V.t*14);line(a,[x,y,h],-3,'#eef6ff');}
    else if(V.ph==='wait'||V.ph==='bite'){const b=V.ph==='bite',h=WH+.4+(b?(Math.floor(t/90)%2?-3:0):Math.sin(t*.004+i)*.5);float(V.bx,V.by,h,k3,b?Math.sin(t*.05)*.5:Math.sin(t*.003+i)*.16);line(a,[V.bx,V.by,h+5],5,'#eef6ff');}
    else if(V.ph==='fight'){const G=V.g3||(V.g3=[V.bx,V.by]),gx=lerp(V.bx,re.x+v[0]*16,.6),gy=lerp(V.by,re.y+v[1]*16,.6);G[0]+=(gx-G[0])*Math.min(1,dt*.3);G[1]+=(gy-G[1])*Math.min(1,dt*.3);const x=G[0]+Math.sin(t*.008)*3,y=G[1]+Math.cos(t*.011)*1.5;line(a,[x,y,WH],.5,'#ffd25e');if(Math.random()<.22)P3.burst(x,y,WH,2,{c:P3.PAL.water,v:20,up:36,g:180,b:0,l:.4,abs:1});}};
  const otherLand=(re,L,t,i)=>catch_({...L,x0:re.fland.x0,y0:re.fland.y0,rar:null},Math.min(1,L.t/.6),re.x,re.y,null,44,26,t,'ol'+i);
  /* what it all is on the map, before anything is turned into screen dots */
  const note=m=>{const F=FISH;F.R3={bob:F.bob,hook:F.hook,shad:F.shad,rip:F.rip,spl:F.spl,dr:F.dr,tg:F.tg,land:F.land,m,rid:fishRider(m)};};
  return{on,water,you,mine,other,otherLand,note,rise,face,WH};})();
const fishHost=window.fishHost={
  tick(dt,t,m){const F=FISH;fishHere(m);F.dtl=dt;if(!F.hud||!$('#townHud').classList.contains('lake')){F.hud=1;$('#townHud').classList.add('lake');paintCoins();if(!F.on)fishSay('');}fishTick(dt,t,m);fish3.note(m);},
  button(m){const F=FISH,can=!!fishFace(m)&&!m.walk,b=$('#fishRodBtn'),show=!F.on&&$('#joy').classList.contains('on');if(b.disabled===can)b.disabled=!can;
    if(!F.pbSet){const v=$('#punchBtn').style.getPropertyValue('--pb');if(v){b.style.setProperty('--pb',v);F.pbSet=1;}}
    if(show)b.style.bottom=(parseFloat($('#joy').style.bottom)+23)+'px';if(b.classList.contains('on')!==show)b.classList.toggle('on',show);},   /* the rod button is grey wherever you cannot fish from */
  drawWater(t){const F=FISH,m=F.m;if(fish3.on()){fish3.water(t);return;}
    /* the fish under the water */
    for(const s of F.shad){const im=fishShadow(s.s,s.a,Math.floor(s.wig)%2);lx.globalAlpha=(s.shark?.62:.44)*s.born;lx.drawImage(im,X(s.x)-(im.width>>1),Y(s.y)-(im.height>>1));lx.globalAlpha=1;if(s.shark)continue;
      if(FISHES[s.kind].rar==='secret'&&s.st!=='hook'&&Math.floor(t/110+s.wig)%4===0){lx.fillStyle='#bfe9ff';lx.fillRect(X(s.x)+Math.round(Math.cos(s.wig*1.7)*4),Y(s.y)+Math.round(Math.sin(s.wig*1.3)*2),1,1);}
      if(FISHES[s.kind].rar==='legendary'&&s.st!=='hook'&&Math.floor(t/140+s.wig)%9===0){lx.fillStyle='#ffe98a';lx.fillRect(X(s.x)+Math.round(Math.cos(s.wig)*3),Y(s.y)+Math.round(Math.sin(s.wig)*2),1,1);}}
    for(const r of F.rip){const k=r.t/r.life,im=fishRing(Math.max(2,Math.round(2+k*r.max)),k>.55,'#d6ecff');lx.drawImage(im,X(r.x)-(im.width>>1),Y(r.y)-(im.height>>1));}
    const sim=IMG['fish/splash'];for(const s of F.spl){const f=Math.min(4,Math.floor(s.t/.1));if(sim)lx.drawImage(sim,f*48,0,48,48,X(s.x)-24,Y(s.y)-28,48,48);}
    /* where the float will land */
    if(F.on&&m&&F.ph==='charge'&&F.tg){const q=Math.floor(t/120)%2,im=fishRing(5+q,false,q?'#ffffff':'#8fc4ff'),gx=X(F.tg[0]),gy=Y(F.tg[1]);lx.drawImage(im,gx-(im.width>>1),gy-(im.height>>1));lx.fillStyle='#ffffff';lx.fillRect(gx,gy,1,1);
      const tp=fishTip(m);for(let i=1;i<9;i++){const k=i/9;lx.fillStyle=i%2?'#8fc4ff':'#ffffff';lx.fillRect(Math.round(lerp(X(tp[0]),gx,k)),Math.round(lerp(Y(tp[1]),gy,k)-Math.sin(k*Math.PI)*10),1,1);}}},
  /* THE OTHERS FISHING (his ask, 18 Nov; smoothed 19 Nov: "really snappy, it doesn't show them pulling in the line"). Only the phase and the
     float's spot come over the network, so each phase is played out here: the swing back, the cast flying out in an arc, the float bobbing
     with a ring now and then, the bite shaking it with a "!", the reel dragging a splashing fish in towards them, and the catch flying up. */
  split(people,m){const F=FISH,dt=F.dtl||0,t=F.fr,me0=people.find(p=>p.e===m),rest=people.filter(p=>p!==me0),me=me0&&F.on&&!fishRider(m)?me0:null;if(me0&&!me)rest.push(me0);   /* fishing, you are drawn by drawMe and not in the sorted scene */
    const fishers=rest.filter(p=>p.e&&p.e.remote&&p.e.loc===m.loc&&(p.e.fish||p.e.fland));if(F.R3)F.R3.fs=fishers.map(p=>p.e);
    for(const p of fishers){const e=p.e,f=e.fish;if(f){p.dir=f.fc||'back';p.walk=false;}
      if(f){let V=e.fv;if(!V||V.ph!==f.ph||V.bx!==f.bx||V.by!==f.by){const o=V;V=e.fv={ph:f.ph,t:0,bx:f.bx,by:f.by,fx:o&&o.fx!=null&&f.ph==='fight'?o.fx:f.bx,fy:o&&o.fy!=null&&f.ph==='fight'?o.fy:f.by};}V.t+=dt;}
      else e.fv=null;}
    /* (his ask, 19 Nov) the others get the same PixelLab rod animation as you: their outfit's sheet for their rod, the frame picked from their phase */
    const sheetOf=p=>{const e=p.e,f=e.fish,V=e.fv;if(!f||!V||f.fc==='front')return null;const n=looksLike(e.i),sd=f.fc==='right'?1:f.fc==='left'?-1:0,v=sd?'-side':'',R=F.rods&&F.rods[n]&&F.rods[n][f.rd+v];if(!R)return null;
      const k='rod/'+n+'/'+f.rd+v;if(!IMG[k]){if(!F.rodAsk[k]){F.rodAsk[k]=1;load(k,`assets/fishing/rods/${n}-${f.rd}${v}.png`).catch(()=>{});}return null;}
      const c=V.ph==='charge'?1+Math.min(5,Math.floor(V.t/.7*6)):V.ph==='fly'?(V.t<.25?7:8):V.ph==='fight'?7+(Math.floor(t/150)%2):(V.ph==='idle'||V.ph==='card')?0:8;
      return{k,c,sd,tip:[e.x+(sd<0?-1:1)*R[c][0],e.y+R[c][1]]};};
    for(const p of fishers)p.sh=sheetOf(p);
    return{me,rest:rest.filter(p=>!p.sh),fishers};},
  /* you, with the rod */
  drawMe(me,m,t,hits){const F=FISH,B=F.bob,R=fishRider(m);F.top=[];if((!me&&!R)||!F.on)return;
    const c=R?null:fishCell(),tip=fishTip(m),py=YP(R?R[1]:m.y),fight=F.ph==='fight'&&F.hook,
      jx=fight&&F.held&&(F.burst>0||F.ten>.84||F.shark)?(Math.floor(t/45)%2?1:-1):0,px=XP(R?R[0]:m.x)+jx;tip[0]+=jx;   /* (8 Dec) a hard pull yanks you about */
    if(fight){const h=F.hook,dx=h.x-tip[0],dy=h.y-tip[1],L=Math.hypot(dx,dy)||1,bend=F.held?1+Math.round(clamp(F.ten,0,1)*2.4):0;F.tipB=bend?[tip[0]+dx/L*bend,tip[1]+dy/L*bend+bend*.6]:null;}else F.tipB=null;   /* the rod's tip bows toward the fish (the line is drawn from it) */
    if(R){const fm={x:R[0],y:R[1]},fr=F.face==='front',hx=fishSide()?fm.x+fishSide()*5:fr?fm.x-8:fm.x+8,ry=fm.y-9;fishLine(X(hx),Y(ry),X(tip[0]),Y(tip[1]),'#3a2413');fishLine(X(hx)+1,Y(ry),X(tip[0])+1,Y(tip[1]),ROD_COL[KIT.rod]||ROD_COL.twig);}   /* a rider: the rod only (the boat draws you) */
    else if(c!=null){shadow(px,py,6,2,.28);const sh=IMG[fishKey()];if(fishSide()<0){lx.save();lx.translate(px,0);lx.scale(-1,1);lx.drawImage(sh,c*64,0,64,64,-32,py-56,64,64);lx.restore();}else lx.drawImage(sh,c*64,0,64,64,px-32,py-56,64,64);
      const G=ROD_GLINT[KIT.rod];if(G&&Math.floor(t/110)%G[1]===0){lx.fillStyle=G[0][Math.floor(t/330)%G[0].length];lx.fillRect(X(tip[0])+(Math.floor(t/770)%3)-1,Y(tip[1])-1+(Math.floor(t/770)%2),1,1);}   /* the Golden Rod glints (and the three above it, each in its own light) */hits.set(me,{cx:px,top:py-36});}
    else{const fr=F.face==='front',hx=fishSide()?m.x+fishSide()*5:fr?m.x-8:m.x+8,ry=m.y-9-fishUp(),air=(STACK[fishLook()]||{}).hover>0||fr,rod=()=>{fishLine(X(hx),Y(ry),X(tip[0]),Y(tip[1]),'#3a2413');fishLine(X(hx)+1,Y(ry),X(tip[0])+1,Y(tip[1]),ROD_COL[KIT.rod]||ROD_COL.twig);};   /* (his note, 21 Nov) an outfit with no rod pictures of its own: the rod is drawn BEHIND them, so it comes out from behind the body like a held rod (in front it cut across them and looked like a bug). Only the hovering Alien keeps it in front, as he asked for that one (and anyone facing you, fishing down the screen) */if(!air)rod();const h=drawChar({...me,dir:F.face||'back',walk:false});if(h)hits.set(me,h);if(air)rod();}
    /* the line, the float, the fish on the end of it */
    const in3=fish3.on();if(in3)fish3.you(t,m,R,tip,F.tipB);
    if(B&&F.ph!=='fight'&&!in3){const dip=Math.round(Math.min(2,F.dip)),sw=fDeep()?Math.round(Math.sin(t*.0024)*1.4):0,bx=X(B.x),by=Y(B.y-B.z)+(F.ph==='fly'?0:dip+sw+Math.round(Math.sin(t*.004)*.6));   /* (8 Dec) out at sea the float rides the swell */
      fishLine(X(tip[0]),Y(tip[1]),bx,by-2,'#eef6ff',F.ph==='fly'?0:5);
      if(dip<2){lx.fillStyle='#14203c';lx.fillRect(bx-2,by-3,4,5);lx.fillStyle='#e4544f';lx.fillRect(bx-1,by-2,2,2);lx.fillStyle='#fff';lx.fillRect(bx-1,by,2,1);}
      else if(F.ph==='bite'){lx.fillStyle='#ffffff';const q=Math.floor(t/70)%3;lx.fillRect(bx-2+q,by-1-q,1,1);lx.fillRect(bx+1-q,by-3+q%2,1,1);}}   /* it has gone under: bubbles where it was */
    if(F.ph==='fight'&&F.hook){const h=F.hook,ten=clamp(F.ten,0,1),T0=F.tipB||tip,slack=F.held?0:clamp(1-ten*1.4,0,1);   /* (8 Dec) the line: bowed when slack, straight when taut, buzzing under strain */
      if(F.tipB){lx.fillStyle=ROD_COL[KIT.rod]||ROD_COL.twig;fishLine(X(tip[0]),Y(tip[1]),X(T0[0]),Y(T0[1]),ROD_COL[KIT.rod]||ROD_COL.twig,0);}
      if(!in3)fishLineT(X(T0[0]),Y(T0[1]),X(h.x),Y(h.y),fishTenCol(ten,t),slack*6,ten>.6?(ten-.6)*4.5:0,t*.045);
      const fz=Math.floor(t/80)%3;lx.fillStyle='#ffffff';if(!in3&&(F.burst>0||F.shark)){lx.fillRect(X(h.x)-3+fz,Y(h.y)-2-fz,1,1);lx.fillRect(X(h.x)+2-fz,Y(h.y)-3+(fz&1),1,1);}   /* white water where it fights */
      F.top.push(()=>fishBar(px,py-68,t));}   /* the bar goes on last of all (present(), below): nothing in the place (a ship's lantern, a tree) is ever drawn over it */
    if(F.ph==='bite'){const x=X(B?B.x:m.x),y=Y(B?B.y:m.y-30)-16;   /* the "!" pops up over the fish on the hook, not over you (his call, 17 Nov) */
      fishBang(x,y,Math.max(0,(t-(F.bang0||t))/1000),F.shark?'#ff4a3d':F.cand&&FISH_TOUGH[FISHES[F.cand.kind].rar]?'#ff7ac8':'#ffd25e');}   /* yellow, or PINK when what is on the hook is rare or better (his call, 18 Nov); RED for the shark */
    if(F.land&&in3)fish3.mine(t);else if(F.land)F.top.push(()=>{const L=F.land;if(!L)return;const k=Math.min(1,L.t/.6),fx=lerp(X(L.x0),px,k),fy=lerp(Y(L.y0),py-52,k)-Math.sin(k*Math.PI)*30+(k>=1?Math.round(Math.sin(t*.012)):0),flip=k<1?Math.floor(L.t/.08)%2:Math.floor(t/260)%2;   /* (8 Dec) it comes out flapping */
      if(L.bottle)lx.drawImage(PQ_BOTTLE,Math.round(fx)-8,Math.round(fy)-8);
      else{const sh=IMG['fish/sheet'],gx=Math.round(clamp(fx,25,cam.lw-25)),gy=Math.round(Math.max(fy,18));if(flip){lx.save();lx.translate(gx,0);lx.scale(-1,1);lx.drawImage(sh,L.kind*48,0,48,32,-24,gy-16,48,32);lx.restore();}else lx.drawImage(sh,L.kind*48,0,48,32,gx-24,gy-16,48,32);
        const n={rare:4,epic:6,legendary:9,secret:9}[L.rar]||0;if(n){const col=FISH_RC[L.rar];for(let i=0;i<n;i++){const ph=Math.floor(t/90+i*2.3)%4;if(ph===3)continue;const a=i*2.39+t*.0016,r=16+((i*7+Math.floor(t/60))%9),sx=gx+Math.round(Math.cos(a)*r*1.2),sy=gy+Math.round(Math.sin(a)*r*.8);
          lx.fillStyle=ph===1?'#ffffff':col;lx.fillRect(sx,sy,1,1);if(ph===1){lx.fillRect(sx-1,sy,3,1);lx.fillRect(sx,sy-1,1,3);}}}}});   /* a rare one or better sparkles in its colour */
    if(F.dr&&!in3)for(const d of F.dr){lx.fillStyle=d.c;lx.fillRect(X(d.x),Y(d.y-d.z),d.b,d.b);}   /* the drops in the air */
    if(F.moon&&window.moonDraw)moonDraw(t,m,px,py);   /* the Glow Bait's light under the float, and the Moon stone coming up (keystones.js) */
  },
  /* THE OTHERS FISHING (his ask, 18 Nov): they face the water with a rod out, the line runs to their float, bobbing */
  drawOthers(fishers,t,dt,hits){
    for(const p of fishers)if(p.sh){const e=p.e,q=p.sh,im=IMG[q.k],px=XP(e.x),py=YP(e.y);shadow(px,py,6,2,.28);
      if(q.sd<0){lx.save();lx.translate(px,0);lx.scale(-1,1);lx.drawImage(im,q.c*64,0,64,64,-32,py-56,64,64);lx.restore();}else lx.drawImage(im,q.c*64,0,64,64,px-32,py-56,64,64);hits.set(p,{cx:px,top:py-36});}
    const in3=fish3.on()&&FISH.R3.fs&&FISH.R3.fs.length===fishers.length;fishers.forEach((p,n3)=>{const e=p.e,f=e.fish,V=e.fv,re=in3&&FISH.R3.fs[n3];
      if(f&&V){const sd=f.fc==='right'?1:f.fc==='left'?-1:0,fr=f.fc==='front',k=V.ph==='charge'?Math.min(1,V.t/.7):0;
        let tip=sd?[e.x+sd*(16-24*k),e.y-30-1*k]:fr?[e.x-11+22*k,e.y-32+3*k]:[e.x+11-22*k,e.y-34+5*k];
        if(V.ph==='fight')tip=[tip[0]+Math.round(Math.sin(t*.02)*1),tip[1]+Math.round(Math.sin(t*.031)*1)];   /* the rod shakes as they reel */
        if(p.sh)tip=p.sh.tip;else{const hx=sd?e.x+sd*5:fr?e.x-8:e.x+8;   /* no sheet for that outfit: a rod drawn here */
        fishLine(X(hx),Y(e.y-9),X(tip[0]),Y(tip[1]),'#3a2413');fishLine(X(hx)+1,Y(e.y-9),X(tip[0])+1,Y(tip[1]),ROD_COL[f.rd]||ROD_COL.twig);}
        if(in3){if(re.fish)fish3.other(re,e,tip,t,dt,n3);}
        if(V.bx!=null){
          if(V.ph==='fly'){const q=Math.min(1,V.t/.55),bx=lerp(tip[0],V.bx,q),by=lerp(tip[1],V.by,q)-Math.sin(q*Math.PI)*24;if(!in3){fishLine(X(tip[0]),Y(tip[1]),X(bx),Y(by),'#eef6ff',0);
            lx.fillStyle='#14203c';lx.fillRect(X(bx)-2,Y(by)-3,4,5);lx.fillStyle='#e4544f';lx.fillRect(X(bx)-1,Y(by)-2,2,2);}
            if(q>=1&&!V.sp){V.sp=1;fishSplash(V.bx,V.by);fishRipple(V.bx,V.by,6,.8);}}
          else if(V.ph==='wait'||V.ph==='bite'){const bite=V.ph==='bite',bx=X(V.bx)+(bite?Math.round(Math.sin(t*.05)*1):0),by=Y(V.by)+(bite?(Math.floor(t/90)%2?2:0):Math.round(Math.sin(t*.004+e.i)*.6));
            if(!in3)fishLine(X(tip[0]),Y(tip[1]),bx,by-2,'#eef6ff',5);
            if(!bite&&V.t%2.6<dt){fishRipple(V.bx,V.by,5,1);}
            if(!in3){lx.fillStyle='#14203c';lx.fillRect(bx-2,by-3,4,5);lx.fillStyle='#e4544f';lx.fillRect(bx-1,by-2,2,2);lx.fillStyle='#fff';lx.fillRect(bx-1,by,2,1);}
            if(bite&&Math.floor(t/90)%2){const qx=bx-3,qy=by-20;lx.fillStyle='#14203c';lx.fillRect(qx-1,qy-1,8,11);lx.fillStyle='#ffd25e';lx.fillRect(qx,qy,6,9);lx.fillStyle='#14203c';lx.fillRect(qx+2,qy+1,2,5);lx.fillRect(qx+2,qy+7,2,1);}}
          else if(V.ph==='fight'){const ex=e.x+(sd?sd*16:2),ey=e.y-(sd?6:fr?-14:22),gx=lerp(V.bx,ex,.6),gy=lerp(V.by,ey,.6);V.fx+=(gx-V.fx)*Math.min(1,dt*.3);V.fy+=(gy-V.fy)*Math.min(1,dt*.3);   /* the fish is dragged part of the way in, never onto them */
            const wx=V.fx+Math.sin(t*.008)*3,wy=V.fy+Math.cos(t*.011)*1.5;if(!in3)fishLine(X(tip[0]),Y(tip[1]),X(wx),Y(wy),'#ffd25e',0);
            if(V.t%.3<dt)fishRipple(wx,wy,4,.5);   /* little rings round the struggling fish */if(!in3){lx.fillStyle='#eef6ff';lx.fillRect(X(wx)-1+(Math.floor(t/80)%3)-1,Y(wy)-1,2,1);}}}}
      /* their catch flies out of the water, up over their head, and hangs there a moment */
      const L=e.fland;if(L){L.t+=dt;if(L.t>1.25){e.fland=null;return;}if(in3&&re.fland){fish3.otherLand(re,L,t,n3);return;}const q=Math.min(1,L.t/.6),fx=lerp(X(L.x0),X(e.x),q),fy=lerp(Y(L.y0),Y(e.y)-44,q)-Math.sin(q*Math.PI)*26,sh=IMG['fish/sheet'];
        if(sh)lx.drawImage(sh,L.kind*48,0,48,32,Math.round(fx)-24,Math.round(fy)-16+(q>=1?Math.round(Math.sin(t*.01)*1):0),48,32);}});},
  tap(e,m,x,y){return fishTap(e,m,x,y);},
  leave(){fishStop();FISH.hud=0;$('#townHud').classList.remove('lake');$('#fishRodBtn').classList.remove('on');}};

/* ---- drawing the lake: called for every frame you are there. The lake is fishHost's first user: it draws its own picture, ripple and trees ---- */
/* (7 Dec, his note: "cant see where casted out when casting far in deep sea because of the camera. its restrictive right now") THE CAMERA ON A CAST.
   What to look at while you fish, for a view lw x lh game pixels: the middle of you and what is out (the aim ring while you hold, where the float will
   land while it flies, the float, the fish while you reel), pulled toward it only as far as it must so it stays on the screen, clear of the top bar
   and of the stick at the bottom. null = nothing is out: the place's own camera. The lake and the Deep Seas (sea.js) both use it. */
function fishCamFocus(m,lw,lh){const F=FISH;if(!F.on||!m||!lw||!lh)return null;const B=F.bob,RD=fishRider(m);if(RD)m={x:RD[0],y:RD[1]};
  const T=F.ph==='fight'&&F.hook?[F.hook.x,F.hook.y]:F.ph==='charge'&&F.tg?F.tg:B&&F.ph==='fly'?[B.x1,B.y1]:B&&F.ph!=='idle'?[B.x,B.y]:null;if(!T)return null;
  const mx=Math.min(20,lw*.12),top=Math.min(60,lh*.16),bot=LAND?Math.min(44,lh*.16):lh*.3;
  return[clamp((m.x+T[0])/2,T[0]-lw/2+mx,T[0]+lw/2-mx),clamp((m.y-14+T[1])/2,T[1]-lh/2+bot,T[1]+lh/2-top)];}
window.fishCamFocus=fishCamFocus;
function fishFrame(m,people,dt,t,H,img){const F=FISH;if(!F.lakeOn||!$('#townHud').classList.contains('lake')){F.lakeOn=1;F.cx=m.x;F.cy=m.y;lakeMask();}fishHost.tick(dt,t,m);fishHost.button(m);
  const lhE=Hh()/Math.max(1,Math.round(VW()/190)),B=F.bob,fc=F.on?fishCamFocus(m,cam.lw,cam.lh):null,foc=fc||(F.on?(B?[(m.x*2+B.x)/3,(m.y+B.y)/2+lhE*.02]:[m.x,m.y-lhE*.2]):[m.x,m.y-lhE*.08]);   /* (7 Dec) a far cast: fishCamFocus */
  F.cx+=(foc[0]-F.cx)*Math.min(1,dt*3);F.cy+=(foc[1]-F.cy)*Math.min(1,dt*3);
  view(img,F.cx,F.cy,190,{hi:true,void:'#dfeefc'});   /* (24 Nov, his ask) never past the bottom of the lake picture. 25 Nov: the lake is wider than a phone now, so the camera follows you sideways too and stops at each edge (view() clamps it) */
  if(!F.propsOk)lakeMask();const objs=lakeObjs(m,dt);
  /* the ripple: PixelLab's loop, each frame melting into the next so it never ticks */
  const D3=window.W3D&&W3D.on,Wj=D3?null:F.wj,wim=IMG['fish/water'];   /* (23 Dec) the 3D lake (w3more.js) has moving water, trees and light of its own */
  if(D3){objs.length=0;if(IMG['fish/stall'])objs.push(stallObj());}
  if(Wj&&wim){const fr=t/300,a=Math.floor(fr)%Wj.n,b=(a+1)%Wj.n,k=fr%1,dx=Wj.x-cam.x,dy=Wj.y-cam.y;
    lx.drawImage(wim,a*Wj.w,0,Wj.w,Wj.h,dx,dy,Wj.w,Wj.h);lx.globalAlpha=k;lx.drawImage(wim,b*Wj.w,0,Wj.w,Wj.h,dx,dy,Wj.w,Wj.h);lx.globalAlpha=1;}
  fishHost.drawWater(t);
  const S=fishHost.split(people,m),hits=new Map();
  if(S.me)for(const o of objs)if(o.base<=m.y)drawObj(o);   /* fishing, you are drawn here and not in the sorted scene: the trees behind you first */
  fishHost.drawMe(S.me,m,t,hits);
  for(const[p,h]of drawScene(S.rest,null,img,S.me?objs.filter(o=>o.base>m.y):objs))hits.set(p,h);
  fishHost.drawOthers(S.fishers,t,dt,hits);
  wlFx(dt,m.loc);drawPuffs(dt);wlCases(dt,m.loc);
  if(!D3){lx.fillStyle='rgba(255,236,190,.05)';lx.fillRect(0,0,cam.lw,cam.lh);}
  return hits;}
function Hh(){return H;}

/* ---- THE LAKE'S PROPS (25 Nov 2026, his ask: "add the lake to the map builder so I can add trees there"). Exactly like the South:
   assets/fishing/layout.json holds what he placed ({lib, x, y, flip, shadow, solid, fade}: assets/builder/props/<lib>.png), drawn in order
   with the people by their foot row, with his flat 2 px shadow, fading when you stand behind one (south.js propImg / propFoot do the
   pictures and the solid foot). The builder also saves lake-walk.png (white = walk); the water mask (lake-water.png) is never the builder's. ---- */
const L_PROPS=[];
fetch('assets/fishing/layout.json?v='+(typeof av==='function'?av('assets/fishing/layout.json'):BUILD)).then(r=>r.json()).then(L=>{const H=HALLS[LAKE-100];
  if(Array.isArray(L.spawn))H.spawn=[L.spawn[0],L.spawn[1]];if(Array.isArray(L.door))H.door=[L.door[0],L.door[1]];
  L_PROPS.splice(0,L_PROPS.length,...(Array.isArray(L.props)?L.props:[]));FISH.propsOk=!L_PROPS.length;
  return Promise.all([...new Set(L_PROPS.map(q=>q.lib))].map(k=>load('sp/'+k,`assets/builder/props/${k}.png`).catch(()=>{})));}).then(()=>{FISH.propsIn=1;}).catch(()=>{FISH.propsOk=1;});
/* the feet of his trees are solid: cut out of the walk mask once everything is in (south.js gives propFoot and maskCanvas) */
function lakeMask(){const F=FISH;if(F.propsOk||!F.propsIn||typeof propFoot!=='function'||!IMG['hallw/lake'])return;F.propsOk=1;
  const g=F.walk0||(F.walk0=IMG['hallw/lake']);IMG['hallw/lake']=maskCanvas(g.width,g.height,null,L_PROPS.filter(q=>q.solid!==false).map(propFoot).filter(Boolean),g);HALLS[LAKE-100].g=null;}
function lakeObjs(m,dt){const out=[];if(typeof propImg!=='function')return out;
  for(const q of L_PROPS){const im=propImg(q);if(!im)continue;const o={img:im,x:q.x,y:q.y,base:q.y+im.base};
    if(q.fade!==false){const hid=m.y<o.base&&m.y>q.y+6&&m.x>q.x+3&&m.x<q.x+im.width-3;q.a=clamp((q.a??1)+(hid?-1:1)*dt*4,.45,1);if(q.a<1)o.alpha=q.a;}
    out.push(o);}
  return out;}

/* every outfit's rod pictures: assets/fishing/rods/<outfit>.png (9 cells of 64) + rods.json (the rod tip in each cell, from the feet) */
fetch('assets/fishing/rods.json?v='+BUILD).then(r=>r.json()).then(j=>{FISH.rods=j;}).catch(()=>{});   /* {outfit: {rod: [the tip in each of the 9 cells]}} */

/* ================= FISHERMAN JOE (17 Nov, his ask): a stall by the lake =================
   You sell your fish here, buy better rods and buy bait. The stall and Joe are one PixelLab picture (assets/fishing/stall.png),
   drawn in the town like the wheel: in order with the people, its counter solid. Tap it, or walk up to the counter. */
const STALL={x:516,y:117,w:128,h:112,foot:96,get stand(){return[this.x+62,this.y+this.foot+9];}};   /* x and y are rewritten by the map builder when he drags the stall (tools/builder_server.py, 'stall'); keep this line's shape */   /* by the lake, where a tall pine stood (his pick, 17 Nov: "place it here, but remove the tree"): any tree whose foot is under the counter is left out of the day town (trees()). 18 Nov: the roomier stall (128 x 112, its feet at row 96, its ground shadow painted into the picture) */
/* JOE IS ALIVE (his ask, 18 Nov): the stall is drawn in three goes: the stall itself (with its shadow on the ground), then Joe as a real character
   standing inside it (so he breathes and blinks like everyone else: SP.joe, made from assets/fishing/joe.png and the eye places in joe.json), then
   stall-front.png, the same stall with its dark inside cut out, so the counter, the fish and the awning are in front of him. */
const JOE3=[578,199];   /* where Joe stands in the 3D world: the same spot of the town's map and of the lake's */
function stallObj(){const J=FISH.joe;if(J&&!SP.joe&&IMG['fish/joe'])SP.joe={front:makeDir(IMG['fish/joe'],false,J.eyes)};
  return{img:IMG['fish/stall'],x:STALL.x,y:STALL.y,base:STALL.y+STALL.foot,after(){if(!J||!SP.joe)return;
    if(window.W3D&&W3D.on){drawChar({name:'joe',dir:'front',x:JOE3[0],y:JOE3[1]+1,t:performance.now(),phase:900,noShadow:true});return;}   /* (23 Dec) the 3D lake has his stall in cubes: only Joe is drawn, on the floor behind his counter. In the 3D world he is at the lake and nowhere else (Chris) */
    drawChar({name:'joe',dir:'front',x:STALL.x+J.x,y:STALL.y+J.y,t:performance.now(),phase:900,noShadow:true});lx.drawImage(IMG['fish/stallf'],X(STALL.x),Y(STALL.y));}};}
const stallSolid=(px,py)=>px>STALL.x+19&&px<STALL.x+105&&py>STALL.y+70&&py<STALL.y+STALL.foot+1;
const stallHit=(x,y)=>x>STALL.x+12&&x<STALL.x+106&&y>STALL.y+12&&y<STALL.y+STALL.foot+3;
{const st=document.createElement('style');st.textContent='#joeRods .jgrp{margin:8px 0 0;letter-spacing:1px}#joeRods .jgrp.deep{margin-top:14px;padding-top:10px;border-top:3px solid #3d3466}';document.head.appendChild(st);}
function joeOpen(){const now=performance.now();if(now-(STALL.t||0)<900||document.querySelector('.modal.on'))return;const m=WL.me;if(m){m.path=[];m.todo=null;m.walk=false;m.dir='back';}
  joeUI();$('#joeModal').classList.add('on');sfx('open');}
function joeUI(){const worth=KIT.bag.reduce((a,b)=>a+fishPay(b[2]),0),free=!LAB&&KIT.bait<=0&&coins<BAIT_PRICE&&!KIT.bag.length;
  $('#joeBag').innerHTML=KIT.bag.length?KIT.bag.map(b=>`<canvas width="48" height="32" data-i="${b[0]}"></canvas>`).join(''):'<div class="small">Your bag is empty. Go and catch something.</div>';
  document.querySelectorAll('#joeBag canvas').forEach(c=>fishPic(c,+c.dataset.i,1));
  $('#joeBagN').textContent=KIT.bag.length+' fish';$('#joeSell').disabled=!KIT.bag.length;$('#joeSell').innerHTML=KIT.bag.length?'Sell all · '+ic('coin',2)+' '+nf(worth)+((fishRod().pay||1)>1?' ('+fishRod().pay+'x)':''):'Nothing to sell';
  $('#joeRods').innerHTML=RODS.map((r,i)=>{const own=KIT.rods.includes(r.id),on=KIT.rod===r.id,grp=!i?'<div class="small jgrp"><b>LAKE RODS</b></div>':r.deep&&!RODS[i-1].deep?'<div class="small jgrp deep"><b>DEEP SEA RODS</b></div>':'';   /* (7 Dec, his ask) the lake rods and the deep sea rods in two groups */
    return grp+`<div class="jrod${on?' on':''}"><img class="jimg" src="assets/fishing/rod-${r.id}.png?v=${BUILD}" alt=""><div class="jt"><b>${r.name}</b><div class="small">${r.blurb}</div></div><button class="btn${own?'':' go'}" data-r="${r.id}"${on||(!own&&(coins<r.price||(r.cry&&fishCry()<r.cry)))?' disabled':''}>${on?'In use':own?'Use':ic('coin',2)+' '+nf(r.price)+(r.cry&&typeof cryImg==='function'?'<br>'+cryImg(2)+' '+r.cry:'')}</button></div>`;}).join('');   /* a rod that costs crystals too shows both, and is grey while you are short of either */
  $('#joeBaitN').textContent=LAB?'99':KIT.bait;$('#joeBait').disabled=!free&&coins<BAIT_PRICE;$('#joeBait').innerHTML=free?FISH_BAIT_IMG+' Take 5 on the house':FISH_BAIT_IMG+' x'+BAIT_PACK+' · '+ic('coin',2)+' '+BAIT_PRICE;$('#joeBait').dataset.free=free?'1':'';
  paintCoins();}
$('#joeX').onclick=()=>{$('#joeModal').classList.remove('on');STALL.t=performance.now();sfx('close');};
$('#joeSell').onclick=async()=>{const worth=KIT.bag.reduce((a,b)=>a+fishPay(b[2]),0);if(!worth||$('#joeSell').classList.contains('busy'))return;const done=btnBusy($('#joeSell'));let got=worth;try{const r=await fop('fsell',{rod:KIT.rod});if(r&&r.got>=0)got=r.got;}catch(e){done();wlSay(e.message,'bad');return;}done();sfx('rare');for(let k=0;k<3;k++)setTimeout(()=>sfx('coin'),200+k*140);wlSay('Sold for '+nf(got)+' coins.','good');joeUI();};
$('#joeRods').onclick=e=>{const b=e.target.closest('button');if(!b)return;const r=RODS.find(q=>q.id===b.dataset.r);if(!r)return;
  if(!KIT.rods.includes(r.id)){if(coins<r.price||(r.cry&&fishCry()<r.cry))return;fop('frod',{id:r.id}).then(()=>{KIT.rod=r.id;kitSave();sfx('rare');wlSay('You bought the '+r.name+'.','good');joeUI();}).catch(e=>wlSay(e.message,'bad'));return;}else sfx('click');
  KIT.rod=r.id;kitSave();joeUI();};
$('#joeBait').onclick=()=>{if(!$('#joeBait').dataset.free&&coins<BAIT_PRICE)return;srv('fbait').then(()=>{sfx('coin');joeUI();}).catch(e=>wlSay(e.message,'bad'));};
/* lab only: a tab straight to the lake */
if(LAB){const b=document.createElement('button');b.className='btn';b.textContent='Fish';b.onclick=()=>go('town',()=>setTimeout(()=>wlDoor(LAKE),450));$('#tabs').appendChild(b);}
document.querySelectorAll('.baitIc').forEach(e=>{e.innerHTML=FISH_BAIT_IMG;});
/* (1 Dec, his ask: "fix the fishing rod to match") the fishing button's rod is the game's own 10-grid icon now, like the boat, anchor, hammer and fist beside it */
$('#fishRodBtn').innerHTML=typeof ic==='function'&&ic('rod',5,'solo')||'<img src="assets/fishing/rod-icon.png" alt="Fish">';
/* the Glimmer Bait's chip, beside Joe's bait in the lake's bar (see FISH_KOI) */
document.querySelector('#lakeBar .lchip').insertAdjacentHTML('afterend',`<button class="lchip" id="glimChip" style="display:none"><img class="bic" src="assets/fishing/bait-glim.png?v=${BUILD}" alt="Glimmer Bait"><span id="glimN">0</span></button>`);
document.head.insertAdjacentHTML('beforeend',`<style>
#glimChip{pointer-events:auto;cursor:pointer;background:#0b1230;color:#bfe9ff;border-color:#05060f;opacity:.7}#glimChip.on{opacity:1;border-color:#bfe9ff;box-shadow:0 0 0 2px #05060f,0 0 10px #7ec4ff,0 3px 0 #0009}
#fishModal.sec #fcStage{background:#05060f;box-shadow:inset 0 0 0 3px #05060f,0 0 12px #7ec4ff}#fishModal.sec #fcName,#fcInfo b.secb{background:#05060f;color:#eaf6ff;border-radius:5px;padding:1px 9px 3px}#fishModal.sec #fcName{display:inline-block;margin:0 auto 4px}
#fishBookModal .fcard.sec{background:#05060f;color:#eaf6ff}#fishBookModal .fcard.sec em{opacity:1}
#fishModal.on #fcStage{animation:fcDrop .42s both}#fishModal.on.hot #fcStage{animation:fcDrop .42s both,fcGlow .24s .42s 4 both}
@keyframes fcDrop{0%{transform:translateY(-24px);animation-timing-function:steps(1,end)}15%{transform:translateY(-12px);animation-timing-function:steps(1,end)}30%{transform:translateY(0);animation-timing-function:steps(1,end)}45%{transform:translateY(4px);animation-timing-function:steps(1,end)}62%{transform:translateY(-2px);animation-timing-function:steps(1,end)}80%,100%{transform:translateY(0)}}
@keyframes fcGlow{0%,49%{box-shadow:inset 0 0 0 3px #1a1430,0 0 0 3px #fff}50%,100%{box-shadow:inset 0 0 0 3px #1a1430,0 0 0 3px var(--rc)}}
#fishBookGrid .fdeep{grid-column:1/-1;display:flex;align-items:center;justify-content:space-between;padding:10px 2px 0;font-size:18px}
</style>`);
$('#glimChip').onclick=()=>{const F=FISH;if(F.on&&F.ph!=='idle')return;if(!F.glim&&!fishNight()){sfx('nope');wlSay('The Glimmer Bait only glows at night.','bad');return;}F.glim=!F.glim;sfx('click');glimPaint();if(F.on)fishPh('idle');};
glimPaint();
