/* ================= THE KRAKEN, PRINCE KORAL, CASTAWAY KEY AND PETE (2 Dec 2026, World Update 3, batch 4) =================
   His words: "this needs to feel very epic ... the animation of the kraken attacking and wrapping needs to feel super real and smooth. the cutscenes
   need to feel dramatic and serious." The quest (wallet.pq, functions/pirate.js + functions/kraken.js):
     pq 8  Blight's ship refitted (naval.js). Sail her NORTH: near the top of the sea (away from Dead Calm Cove) A WALL OF FOG towers over the water; the
           sea goes dark and rough (sea.js seaRough), lightning, the music drops away to a low drone.
           Cross under it (her y < KRN.trig) and THE KRAKEN comes (krStart, the server's clock starts):
             CALM    she stops dead; bubbles boil round her; a heartbeat
             RISE    (letterbox) the head comes up north of her, huge, the sea heaves (seaBigWave), its eye opens; then it sinks to its eyes and watches
             FIGHT   (2 Dec, his notes on batch 4: "allow the kraken fight to actually be a fight") you are off the wheel, ON HER DECK (naval.js's deck walk;
                     NV.lock: no wheel, no repairs). Arms rise out of the sea on both sides of her. Walk up to any of her cannons: the round cannon button.
                     HOLD it (or the screen) and slide left / right to swing THAT gun inside its arc (its barrel turns, a dotted line and a ring on the
                     water, red where it meets an arm), let go to fire it; each gun has its own reload (the ring round the button). Every arm has a health
                     bar (KRN.armHp hits): it flinches, sprays ink, shrieks; at nothing it thrashes, shrieks and sinks in a big splash. More rise, from the
                     side with fewer. The arms fight back (krAttack): a SLAM (it rears up, its shadow on her deck, then down: a hole, planks up, and you
                     knocked back if you stood there), a SWEEP (low and flat across her deck: get away from it), a GRAB (it coils round a cannon: that gun
                     is out until you shoot the arm off it). Your health (KRN.hp): the bar at the top, red round the screen as it drops. Every blow on her
                     shows: she jolts and rocks, splinters and planks fly, holes / broken rails / fires (NV.dm; put back after: her damage here is never
                     saved, she is lost anyway), cracks across her deck, the camera shakes.
             RAGE    after KRN.kills arms (or your health gone at once): (letterbox) the head surges up, its eye RED, a roar; arms hammer her again and again,
                     your health drains, her deck cracks open, planks splinter up, her hull splits, water sprays in and pools on her deck, she settles and lists
             GRAB    quick: arms snap round her hull and crush her (each coil passes in front of and behind her by depth), the masts snap
             BREAK   a crack, white, black
     NEAR DEATH  (a close-up) you floating in the dark water, limp, head and shoulders up (sea.js's swim look), among her wreckage bobbing and turning on
             the swell (debris.png: planks, a mast piece, a barrel, a crate, rope, a lantern, hull); the edges pulse red with a slow heartbeat; sound muffled
     KORAL   the water glows purple from below and bulges, rings spread; Prince Koral (the Crab King's son, a sprite stack) breaks the surface slowly
             (only what is above the water drawn; under it faint through the water), water pouring off him, foam at the waterline, glowing: "Do not worry young one...
             you are safe" (tap); your eyes close: lids from the top and the bottom, a half blink, black
     pq 9  WASHED UP (krSeen, refused under KRN.min s after krStart): you wake (the lids part) on the sand of CASTAWAY KEY, the far south-west of the sea;
           NEW ISLAND UNLOCKED. Blight's ship is gone (her wreck on the beach; she is taken out of your fleet)
     pq 10 PETE (krPete): Blight's old first mate, left to die here. Tap him or walk up to him. He tells you who Blight is, that the fog can't be crossed
           alone, and that he sells what you need: PETE'S SHOP (krBuy): KRN.shop. window.peteHas(id) says what you own (for the rematch, batch 5).
           His dinghy (VES.dinghy) at the Key's landing takes you away; your own boat waits at the big ship as always.
   PICTURES: tools/make_kraken.py (assets/kraken: head.png the mantle, a sprite stack; eye.png (green, and red); segs.png the arms' segments; koral.png Prince
   Koral, a sprite stack; head-front.png / koral-front.png the two stacks baked from the front only, all the phone loads of them; debris.png her wreckage),
   tools/make_pete.py (assets/pete: Pete, Castaway Key's ground and props). Concepts: ../mafia2-art/kraken/.
   THE ARMS: each is a chain of round segments laid along a curve that is worked out every frame from a few numbers (lean, curl, sway, how far out of
   the water), each eased by a spring (overshoot) and read with a DELAY that grows toward the tip (a ring of past values), so the tip follows through
   behind the base: never fixed frames. Its outline is drawn for every segment first and then every fill (one navy line round the whole arm), the
   pale underside and suckers on the side it curls toward, when that side faces you. A coil is a helix round her hull; each run of segments in front of
   her and behind her is its own object in the scene's sort.
   HOW IT HOOKS IN: index.html loads it last (krakenLoad). It wraps SEH.frame / SEH.tap / SEH.joy, window.seaExtra, window.seaCam, window.seaEnterHook,
   window.jwBusy, stackFrame (her rig when the masts go), seaHull (her tilt), boatStep (she is held), seaMusPick (the drone), nvFireSide (her guns
   turn to the nearest arm), joyVec, wlStep, quiet, walletApply, pqSet; it reads naval.js's NV.balls (a ball that meets an arm is taken out there).
   Blight's ship's size and wheel come from VES.blight at run time (the other helper is making her bigger).
   THE ARMS' ROOTS: cut at the waterline (krArmObjs: never a rounded end), a foam collar round each, the rest of it a dark shape under the surface.
   THE SERVER: functions/kraken.js. In the lab on this computer krLocal stands in (localStorage m2lab_kraken; the quest step stays in m2lab_pirate).
   THE LAB: the Sea menu, "Kraken: ..."; window.krakenLab(k). Frame cost: window.krCost().
   (2 Dec, batch 6) THE REMATCH in the fog (pq 12) is fog.js's: it starts this same scene with krStart({re: 1, hp, rl, dmg}) (KRA.hp0 her health, KRA.rlT a gun's
   reload, KRA.dmgK the blows); with A.re set, krTick hands the 'fight' and 'fx' phases to window.fogFight / fogFx (no rage, no crush, no Koral: it can die), a ball
   can hit the head (fogBallHead, fogHeadAt in krPath), krArmHit asks fogDmg / tells fogArmHit, a harpooned arm is mode 'pin' (krArmAI), the head flashes when hit
   (H.hurt) and shakes (H.jx), A.cam steers the camera, window.fogWallK thins the wall. Nothing of this runs at pq 8: batch 4's fight is as it was. */
const KRN = {trig: 1010, wall: 650, cove: 540, fog0: 1775, min: 50,   /* (2 Dec, the bigger sea: x 1.5 + 200, as every place on it) */                       // she must be north of this to wake it | not this near the cove's mooring | the fog starts to show | s from krStart to krSeen (functions/kraken.js MIN_MS)
  T: {calm: 3.0, rise: 5.6, rage: 7.0, grab: 3.4, brk: 2.2, dark: 9, koral: 9, close: 3.4, wake: 4.2, reach: [.4, 2.6], lids: 3.0},   // (reach: when he lifts his claw and drifts nearer, and how long it takes; lids: when your eyes start to close)
  /* THE FIGHT: arms to take out before it rages | hits an arm takes | your health | a gun's reload (s) | its arc either side (rad) | a ball's reach (px), speed,
     how high it arcs | harm: a slam, a sweep, a blow in the rage, drained a second in the rage | knocked back this far | s between the arms' attacks (shorter as
     you take them out) | the view on her deck (3 Dec, his call: zoomed in on her, the head may be off the screen: 250 px of sea across, a whole-number scale near the sea's own) */
  kills: 6, armHp: 5, hp: 100, reload: 2.0, arc: 1.05, range: 230, ballV: 300, arcH: 16, slam: 12, sweep: 10, rageHit: 10, drain: 6, knock: 16, atk: [2.8, 4.4], view: 250,
  partsCap: 260,
  /* PETE'S SHIPYARD (2 Dec, his ask: "the whole Pete shop and some of the interaction should be about rebuilding the ship to go back out and to finish him once
     and for all"): THE RECKONING, built on his slip in stages (functions/kraken.js YARD: the same numbers). The core in order (hull -> deck -> rig), then she
     can be launched; the fittings once her hull is up (the spyglass once she has masts), before or after the launch. */
  yard: [{id: 'hull', name: 'Keel & Hull', wood: 120, coins: 6000, core: 1},
         {id: 'deck', name: 'Deck & Cabin', wood: 80, coins: 5000, need: 'hull', core: 1},
         {id: 'rig', name: 'Masts & Sails', coins: 8000, need: 'deck', core: 1},
         {id: 'guns', name: 'Heavy Long Guns', coins: 18000, cry: 8, need: 'hull'},
         {id: 'copper', name: 'Copper Hull', coins: 12000, iron: 5, need: 'hull'},
         {id: 'ram', name: 'Iron Ram', coins: 15000, iron: 4, cry: 5, need: 'hull'},
         {id: 'harpoon', name: 'Harpoon Gun', coins: 25000, cry: 12, need: 'hull'},
         {id: 'spyglass', name: 'Spyglass', coins: 5000, need: 'rig'}],
  launch: {creak: 1.6, slide: 3.4, settle: 2.2}};
/* (23 Dec 2026, THE 3D SEA) Everything below was measured for the drawn sea, squashed to .55 from north to south, and for a deck 2.45 times bigger than the block ship's.
   KR_SQ is that squash (1 in the 3D sea, where a yard north is a yard east), kr3() says she is in blocks just now, krK(a, b) takes the old number or the 3D one. What is
   DRAWN there (arms, head, coil, drops, marks, the aim, his ship on the slip) is w3kraken.js, which puts its own functions in the place of the ones here. */
const KR_SQ = SEA3D ? 1 : .55, kr3 = () => !!window.DECK3 && sea3(), krK = (a, b) => kr3() ? b : a;
if (SEA3D) for (const k of ['trig', 'wall', 'cove', 'fog0']) KRN[k] = Math.round(KRN[k] * SEA_FAR);   // (23 Dec 2026: the 3D sea lies further apart, sea.js SEA_FAR)
const KR_CORE = ['hull', 'deck', 'rig'], KR_SHIP = 'The Reckoning';
const KR_LINE = 'Do not worry young one... you are safe';
const PETE_FIRST = ['Easy now. The tide brought you in last night.', "Those planks on the shore... that's Blight's old ship. I'd know her anywhere.",
  'Name’s Pete. I was his first mate, once.', 'He was a good captain, before the rot got into him.', 'He went looking for a cure where no man should look.',
  'When I tried to stop him, he left me here to die.', 'You met the thing in the fog. Nobody crosses that fog alone.', '...but you are still breathing.',
  'Every wreck that washes up here, I strip. I can sell you what you need.', 'Guns won’t carry you through that fog. A ship will.',
  'He took mine. The kraken took yours.', 'Twenty years of wrecks, stripped and stacked. Enough for one more.', 'We build her on my slip. Plank by plank.',
  'Strong enough to cross the fog... and finish Blight once and for all.', 'We’ll call her The Reckoning.'];
const PETE_AGAIN = [['The Reckoning won’t build herself.'], ['Wood, coin, iron. Bring what you can.'], ['Blight won’t wait forever.']];
const PETE_DONE = [['She’s ready when you are, captain.'], ['The fog is waiting.'], ['Bring her back in one piece.']];
const PETE_LAUNCH = ['There she is... The Reckoning.', 'Take her out, captain. Finish him.'];
const KRA = {J: null, P: null, art: null, ok: false, pArt: null, pOk: false, fr: {}, bq: [], bkOn: false, sh: {}, A: null, F: 0, rSet: false, talk: null, coolT: 0, npc: {i: 0},
  arms: [], parts: [], inks: [], cracks: [], seen: false, hp: 100, kills: 0, balls: [], rl: [0, 0, 0, 0], th: [0, 0, 0, 0], held: [], aim: null, path: null, dcr: [], mk: [], deb: [], cp: [], atkT: 0, wake: null, cost: {n: 0, ms: 0, max: 0}, pend: false, dinghy: null, base: null};
try { KRA.seen = localStorage.getItem('m2_kr_seen') === '1'; } catch (e) {}
const krLab = () => typeof LABLOCAL !== 'undefined' && LABLOCAL;
const KRL = (() => { try { return JSON.parse(localStorage.getItem('m2lab_kraken') || 'null') || {}; } catch (e) { return {}; } })();
const krSave = () => { try { localStorage.setItem('m2lab_kraken', JSON.stringify(KRL)); } catch (e) {} };
const krS = () => (typeof PQ !== 'undefined' ? PQ.s | 0 : 0);
const krRnd = (a, b) => a + Math.random() * (b - a);
const krCry = () => (typeof GOLD !== 'undefined' ? GOLD.cry | 0 : 0);

/* ---------- the server (functions/kraken.js), or this computer standing in for it in the lab ---------- */
function krLocal(op, d) { const W = KRL, bad = m => { throw new Error(m); }, s = PQL.s | 0; W.sh = W.sh || {};
  if (op === 'krStart') { if (s < 8) bad('Not yet.'); if (s === 8) W.t = Date.now(); krSave(); return {s}; }
  if (op === 'krSeen') { if (s < 8) bad('Not yet.'); const got = s === 8; if (got) { if (Date.now() - (W.t || 0) < KRN.min * 1000) bad('Too quick.'); PQL.s = 9; pqSave(); } return {s: PQL.s, got}; }
  if (op === 'krPete') { if (s < 9) bad('Not yet.'); const got = s === 9; if (got) { PQL.s = 10; pqSave(); } return {s: PQL.s, got}; }
  if (op === 'krBuild' || op === 'krBuy') { const it = KRN.yard.find(q => q.id === (d && d.id)); if (!it) bad('No such thing.'); if (s < 10) bad('Not yet.'); if (W.sh[it.id]) bad('Already built.');
    if (it.need && !W.sh[it.need]) bad('Not yet.'); const wood = krWood(), iron = krIron();
    if (it.wood && wood < it.wood) bad('You need ' + it.wood + ' wood.'); if (it.iron && iron < it.iron) bad('You need ' + it.iron + ' iron plates.');
    if (coins < it.coins) bad('Not enough coins.'); if (it.cry && krCry() < it.cry) bad('You need ' + it.cry + ' crystals.');
    coins -= it.coins; paintCoins(); if (it.wood && window.matLab) matLab(true, matHave().stone, wood - it.wood);
    if (it.iron && typeof NVL !== 'undefined') { NVL.iron = iron - it.iron; NV.iron = NVL.iron; nvSave(); }
    if (it.cry && typeof LABM !== 'undefined') { if (!GOLD.local) { GOLD.local = true; if (LABM.gold == null) { LABM.gold = GOLD.n; LABM.cry = GOLD.cry; LABM.pick = GOLD.pick; } }
      LABM.cry = (LABM.cry | 0) - it.cry; GOLD.cry = LABM.cry; try { localStorage.setItem('m2lab_mine', JSON.stringify(LABM)); } catch (e) {} if (typeof goldChip === 'function') goldChip(); }
    W.sh[it.id] = 1; krSave(); return {sh: W.sh}; }
  if (op === 'krLaunch') { if (s < 10) bad('Not yet.'); const got = s === 10; if (got) { if (!KR_CORE.every(k => W.sh[k])) bad('She is not finished.'); PQL.s = 11; pqSave(); W.l = 1; krSave();
      if (typeof NVL !== 'undefined') { NVL.dm = {}; nvSave(); NV.dm = {}; } } return {s: PQL.s, got}; }
  bad('Unknown action.'); }
const krWood = () => (window.matHave ? matHave().wood | 0 : 0), krIron = () => (typeof NV !== 'undefined' ? NV.iron | 0 : 0);
const krOp = (op, d) => krLab() ? Promise.resolve().then(() => krLocal(op, d || {})) : srv(op, d);
{ const wa = walletApply; walletApply = function (w) { wa(w); if (krLab()) return; const K = (w && w.kr) || {}; KRA.sh = Object.assign({}, K.sh); KRA.l = K.l ? 1 : 0; krApply(); if ($('#krShop') && $('#krShop').classList.contains('on')) krShopUI(); }; }
if (krLab()) { KRA.sh = Object.assign({}, KRL.sh); KRA.l = KRL.l ? 1 : 0; }
window.peteHas = id => !!KRA.sh[id];   // (batch 5 and naval.js can ask: 'harpoon' | 'guns' | 'ram' | 'copper' | 'spyglass'; and the core: 'hull' | 'deck' | 'rig')
window.peteShop = () => KRN.yard.map(q => Object.assign({own: !!KRA.sh[q.id]}, q));
window.krLaunched = () => !!KRA.l || krS() >= 11;
// what they do NOW: naval.js's own numbers, changed in place (never its file). The ram and the harpoon wait for the rematch (batch 5).
function krApply() { if (typeof NF === 'undefined') return; const B = KRA.base || (KRA.base = {dmg: NF.dmg, range: NF.range, myHp: NF.myHp, fog: NF.fog});
  NF.dmg = B.dmg * (KRA.sh.guns ? 1.4 : 1); NF.range = B.range * (KRA.sh.guns ? 1.15 : 1); NF.myHp = B.myHp * (KRA.sh.copper ? 1.5 : 1); NF.fog = B.fog * (KRA.sh.spyglass ? .4 : 1); krNvSt(); }
// from the kraken on, her ship IS The Reckoning (PQ.ship, the same model): what naval.js draws on her (re-planked + iron plating, cannons) comes from what is built
function krNvSt() { if (typeof NV === 'undefined' || krS() < 9 || (KRA.A && KRA.A.ph !== 'W')) return; const S = KRA.sh, st = {h: S.copper ? 1 : 0, i: S.copper ? 1 : 0, g: S.guns ? 4 : 2};   // (2 Dec, his yes: she always has a light gun a side; Heavy Long Guns make it two a side, harder hitting, longer reach)
  if (!NV.st || NV.st.h !== st.h || NV.st.i !== st.i || NV.st.g !== st.g) { NV.st = st; if (NV.baked) NV.baked.ship = null; } }

/* ---------- sounds: the game's synth (long noises loop: sea.js seaHiss) ---------- */
const krH = (d, o) => (typeof seaHiss === 'function' ? seaHiss(d, o) : hiss(Math.min(d, 1), o));
SFX.kr_drone = () => { tone(36.7, 4.4, {type: 'sawtooth', vol: .05, to: 34.6, vib: [2, 1]}); tone(55, 4.4, {type: 'triangle', vol: .04, to: 52}); tone(73.4, 4, {type: 'sine', vol: .02, at: 1, vib: [3, 2]}); krH(4.6, {vol: .05, lp: 180, att: 1.6}); };
SFX.kr_thunder = () => { krH(3.2, {vol: .2, lp: 260, att: .05}); tone(42, 2.2, {type: 'triangle', vol: .14, to: 30}); krH(1.1, {vol: .08, bp: 900, at: .05, att: .02}); };
SFX.kr_bubble = () => { for (let i = 0; i < 5; i++) tone(180 + Math.random() * 260, .07, {type: 'sine', vol: .03, to: 420 + Math.random() * 300, at: i * .09 + Math.random() * .05}); krH(1.4, {vol: .05, lp: 400, att: .4}); };
SFX.kr_beat = () => { tone(52, .14, {type: 'sine', vol: .24, to: 36}); tone(47, .16, {type: 'sine', vol: .18, to: 32, at: .21}); };
SFX.kr_burst = () => { krH(1.6, {vol: .22, lp: 1500, att: .01}); tone(80, .7, {type: 'triangle', vol: .18, to: 36}); krH(.9, {vol: .08, hp: 2600, at: .05, att: .02}); };
SFX.kr_slam = () => { tone(58, .5, {type: 'triangle', vol: .26, to: 28}); krH(1.2, {vol: .2, lp: 900, att: .01}); krH(.6, {vol: .08, hp: 3000, at: .03}); };
SFX.kr_sweep = () => { krH(.7, {vol: .1, bp: 700, att: .25}); tone(140, .5, {type: 'sine', vol: .03, to: 90}); };
SFX.kr_shriek = () => { tone(980, .9, {type: 'sawtooth', vol: .05, to: 420, vib: [14, 30]}); tone(1240, .7, {type: 'square', vol: .025, to: 610, vib: [11, 24], at: .05}); krH(.9, {vol: .08, bp: 2200, att: .02}); tone(90, .6, {type: 'sawtooth', vol: .06, to: 60}); };
SFX.kr_ink = () => { krH(.6, {vol: .09, lp: 700, att: .02}); tone(70, .4, {type: 'sine', vol: .08, to: 50}); };
SFX.kr_hit = () => { tone(110, .25, {type: 'square', vol: .07, to: 60}); krH(.35, {vol: .12, bp: 1400, att: .005}); };
SFX.kr_roar = () => { tone(46, 3.2, {type: 'sawtooth', vol: .2, to: 38, vib: [6, 4]}); tone(69, 3, {type: 'sawtooth', vol: .1, to: 58, vib: [5, 5]}); tone(23, 3.4, {type: 'sine', vol: .2}); krH(3.4, {vol: .18, lp: 420, att: .3}); };
SFX.kr_eye = () => { tone(220, 1.4, {type: 'sine', vol: .04, to: 160}); tone(233, 1.4, {type: 'sine', vol: .035, to: 170}); krH(1, {vol: .04, hp: 3000, att: .6}); };
SFX.kr_creak = () => { for (let i = 0; i < 3; i++) tone(140 - i * 18, .32, {type: 'square', vol: .03, to: 100 - i * 14, vib: [24, 9], at: i * .23}); };
SFX.kr_crack = () => { krH(.25, {vol: .16, hp: 2400, att: .003}); tone(210, .3, {type: 'square', vol: .06, to: 60}); tone(70, .5, {type: 'triangle', vol: .12, to: 40, at: .03}); };
SFX.kr_snap = () => { krH(.4, {vol: .2, hp: 1800, att: .002}); tone(320, .4, {type: 'square', vol: .07, to: 70}); krH(1.6, {vol: .16, lp: 700, at: .9, att: .02}); tone(55, .8, {type: 'triangle', vol: .2, to: 30, at: .92}); };
SFX.kr_break = () => { krH(2.4, {vol: .3, lp: 1600, att: .002}); tone(40, 2, {type: 'sawtooth', vol: .2, to: 24}); krH(1, {vol: .14, hp: 2500, att: .005}); for (let i = 0; i < 5; i++) tone(260 - i * 30, .18, {type: 'square', vol: .05, to: 70, at: .05 + i * .11}); };
SFX.kr_breath = () => { krH(1.1, {vol: .025, bp: 900, att: .5}); krH(1.3, {vol: .018, bp: 600, at: 1.3, att: .2}); };
SFX.kr_glow = () => { [523, 659, 784, 988, 1175].forEach((f, i) => tone(f, 2.2, {type: 'sine', vol: .03, at: i * .22, vib: [5, 3]})); tone(130.8, 4, {type: 'triangle', vol: .05}); tone(196, 4, {type: 'sine', vol: .04, at: .5}); krH(3, {vol: .03, hp: 4200, att: 1.2}); };
SFX.kr_rise = () => { krH(3, {vol: .12, lp: 1100, att: .5}); tone(98, 3, {type: 'sine', vol: .06, to: 147}); };
SFX.kr_ouch = () => { tone(62, .32, {type: 'sine', vol: .24, to: 30}); krH(.35, {vol: .16, bp: 700, att: .01}); tone(190, .12, {type: 'square', vol: .05, to: 90}); };
SFX.kr_down = () => { krH(2.2, {vol: .22, lp: 900, att: .02}); tone(70, 1.6, {type: 'sine', vol: .16, to: 30}); for (let i = 0; i < 6; i++) tone(140 + Math.random() * 120, .1, {type: 'sine', vol: .03, to: 60, at: .4 + i * .18}); };
SFX.kr_surge = () => { krH(3.4, {vol: .16, lp: 380, att: .8}); tone(41, 3.2, {type: 'sine', vol: .16, to: 55}); tone(62, 2.8, {type: 'triangle', vol: .06, to: 82, at: .3}); };
SFX.kr_pour = () => { krH(3.6, {vol: .09, lp: 1700, att: .4}); krH(3.6, {vol: .05, bp: 600, att: .3}); for (let i = 0; i < 9; i++) tone(300 + Math.random() * 400, .06, {type: 'sine', vol: .015, to: 150, at: .2 + i * .38}); };
SFX.kr_reach = () => { tone(32.7, 4.6, {type: 'sine', vol: .2, to: 27.5}); tone(49, 4.2, {type: 'sawtooth', vol: .045, to: 41, vib: [3, 2]}); krH(4.4, {vol: .09, lp: 320, att: 1.6}); krH(2.4, {vol: .05, lp: 900, at: .4, att: .8}); };
SFX.kr_wake = () => { [392, 523, 659].forEach((f, i) => tone(f, 1.4, {type: 'sine', vol: .03, at: .3 + i * .35})); krH(2.4, {vol: .04, lp: 900, att: 1.2}); };

/* ---------- pictures: kraken.json at start (tiny); the head, the arms, Koral when you sail toward the fog; Pete when you are near the Key ---------- */
const krV = f => f + '?v=' + (typeof av === 'function' ? av(f) : BUILD);
function krArt() { if (KRA.art) return KRA.art; const L = (k, f) => IMG[k] ? 0 : load(k, 'assets/kraken/' + f);
  return KRA.art = Promise.all([L('kr/headF', 'head-front.png'), L('kr/eye', 'eye.png'), L('kr/segs', 'segs.png'), Promise.resolve(L('kr/deb', 'debris.png')).catch(() => 0)])   // (3 Dec: Koral is crab.js bossArt('koral') now, krKoral; koral-front.png and koral-claw.png no longer loaded)
    .then(() => { KRA.ok = true; }).catch(e => { KRA.art = null; console.warn('kraken', e); }); }
/* (3 Dec, his note: "it looks like you're still using the 3d crabs in some scenes. replace all 3d ones") PRINCE KORAL in the rescue and in Brinekin Deep's
   lagoon: his 8-direction drawn art (crab.js bossArt('koral'), the facing-you frame), 'idle', or 'lift' (his right claw raised), not the stack baked from the
   front. Fetched when first asked for and kept while one of the two scenes is on (BOSSES.keep: crab.js lets the art go every 5 s otherwise).
   Returns his picture, F {w, h, gy: his foot row, ax: his foot column}, his eyes and gem as offsets from his foot point, or null while it loads. */
function krKoral(pose) { if (typeof bossArt !== 'function' || typeof BOSSES === 'undefined') return null; const P = BOSSES.P.koral;
  if (!P) { if (!BOSSES.ld.koral && performance.now() > (KH.kw || 0)) { KH.kw = performance.now() + 1500; bossArt('koral').catch(() => {}); } return null; }
  const f = (P[pose] || P.idle)[0], b = P.idle[0], A = (BOSSES.J && BOSSES.J.at && BOSSES.J.at.koral && BOSSES.J.at.koral[0]) || {}, o = e => [e[0] - b.ax, e[1] - b.ay];
  return {im: f.c, F: {w: f.c.width, h: f.c.height, gy: f.ay, ax: f.ax}, eyes: (A.eyes || []).map(o), gem: A.gem ? o(A.gem) : null, key: 'koral8' + (P[pose] ? pose : 'idle')}; }
if (typeof BOSSES !== 'undefined') (BOSSES.keep || (BOSSES.keep = {})).koral = () => !!(KRA.A && /^(dark|koral|close)$/.test(KRA.A.ph)) || (typeof DP !== 'undefined' && !!DP.A);
function petArt() { if (KRA.pArt) return; const P = KRA.P; KRA.pArt = load('pete/people', 'assets/pete/people.png').then(() => { const im = IMG['pete/people'], r = P.people.rects['pete/front'];
    const f = makeDir(seaCut(im, r), false, P.people.eyes['pete/front'].filter(e => e[2] === 2)); SP.pete = {front: f, back: f, right: f, left: f}; KRA.pOk = true; }).catch(() => { KRA.pArt = null; }); }

/* ---------- (2 Dec, memory) the head and Koral are only ever seen from the front: tools/make_kraken.py bakes their stacks there (head-front.png: the front and
   one turn either way, for its sway; koral-front.png), so their whole slice strips (head.png alone 11.5 MB once decoded) are never loaded or turned here. ---------- */

/* ---------- start: the two small jsons; Castaway Key into the sea's own island list; Pete's dinghy ---------- */
const krJson = async f => { for (let k = 0; ; k++) try { const r = await fetch(krV(f) + (k ? '&r=' + k : '')); if (!r.ok) throw new Error(f + ' ' + r.status); return await r.json(); } catch (e) { if (k > 2) throw e; await new Promise(q => setTimeout(q, 600 * (k + 1))); } };   // (23 Dec: one lost answer took Castaway Key and the whole Kraken away until the next start)
function krakenLoad() { if (typeof OC === 'undefined' || !OC.J) return Promise.resolve();
  return Promise.all([krJson('assets/kraken/kraken.json'), krJson('assets/pete/pete.json')]).then(([J, P]) => { KRA.J = J; KRA.P = P;
    const I = P.isle; I.dir = 'assets/pete/'; I.sheet = 'pete/props'; I.rects = P.props;
    KRA.low = I.props.filter(q => !KR_TALL[q.k]); I.props = I.props.filter(q => KR_TALL[q.k]);   // (QA 2 Dec: only the tall ones fade when you are behind them: sea.js; the short ones are drawn here)
    seaAddIsle('key', I);
    VES.dinghy = Object.assign({}, VES.boat, {vmax: 140, acc: 1.6, turn: 3.2}); VES_IDS.push('dinghy');
    const mi = OC.moors.findIndex(q => q.id === 'key' && !q.big); KRA.moor = mi; KRA.big = OC.moors.findIndex(q => q.id === 'key' && q.big); KRA.dinghy = {x: 0, y: 0, a: -Math.PI / 2, v: 0, av: 0, k: 'dinghy', at: mi}; seaMoorBoat(mi, KRA.dinghy);
    krFleet(); krApply(); krWrap(); }).catch(e => console.warn('kraken', e)); }
// her (Blight's ship) out of your fleet once the kraken has her; his dinghy in it once you have washed up
// (2 Dec, the shipyard) from pq 11 the same PQ.ship is back as THE RECKONING, tied up at the Key's big berth below the slip
function krFleet() { if (typeof PQ === 'undefined' || !PQ.ship || !KRA.dinghy) return; const s = krS(), F = OC.fleet, B = PQ.ship;
  const hasShip = F.includes(B), hasD = F.includes(KRA.dinghy), ours = s < 9 || s >= 11;
  if (!ours && hasShip && !(KRA.A && KRA.A.ph !== 'W')) { F.splice(F.indexOf(B), 1); B.lock = true; if (OC.boat === B) OC.boat = OC.mine; }
  if (ours && !hasShip && !KRA.A && !KRA.L) { F.push(B); if (s >= 11) krMoorShip(); }
  if (s >= 9 && !hasD) { seaMoorBoat(KRA.moor, KRA.dinghy); F.push(KRA.dinghy); } else if (s < 9 && hasD) F.splice(F.indexOf(KRA.dinghy), 1); }

function krMoorShip() { const B = PQ.ship; if (!B || KRA.big == null || KRA.big < 0) return; if (typeof pqBerthFit === 'function') pqBerthFit(); B.lock = false; seaMoorBoat(KRA.big, B); }

/* ================= THE ARMS ================= */
// a spring: v += (k (target - x) - c v) dt (under-damped a little: it overshoots and settles, the way flesh does)
function krSpr(P, k, dt) { for (const n in P.T) { const K = (P.K && P.K[n]) || k, c = 2 * Math.sqrt(K) * (P.damp || .62); P.v[n] = (P.v[n] || 0) + (K * (P.T[n] - P.p[n]) - c * (P.v[n] || 0)) * dt; P.p[n] += P.v[n] * dt; } }
const KR_PN = ['yaw', 'pitch', 'curl', 'zb', 'sway', 'wave'];
// a new arm: rising out of the sea at (bx, by), on her side sd (naval.js's: +1 = her model's +x side), leaning toward a heading (radians, on the ground: 0 = east)
function krArm(bx, by, o = {}) { const L = o.L || krRnd(165, 205) * krK(1, .5); const A = {bx, by, L, L0: L, Lt: L, r0: o.r0 || krRnd(12.5, 15) * krK(1, .5), r1: krK(1.6, 1.1), ph: Math.random() * 9, hp: KRN.armHp, hp0: KRN.armHp, t: 0, mode: 'rise', mt: 0,
    hurt: 0, gone: false, sd: o.sd || 1, atk: null, p: {yaw: o.yaw ?? 0, pitch: 1.45, curl: .3, zb: -L, sway: .25, wave: .12}, v: {}, T: {}, K: {}, hist: []};
  Object.assign(A.T, A.p, {zb: -.08 * L, curl: .9, pitch: 1.35}); A.K = {zb: 18, pitch: 30, curl: 22, yaw: 14}; sfx('kr_burst'); krSplash(bx, by, 30, 1); KRA.shk = Math.max(KRA.shk, 1.4); return A; }
const krRaging = () => !!(KRA.A && (KRA.A.ph === 'rage'));
function krIdle(A) { krLetGo(A); A.mode = 'idle'; A.mt = 0; A.Lt = A.L0; A.atk = null; A.K = {zb: 18, pitch: 30, curl: 22, yaw: 14}; }
function krLetGo(A) { KRA.held.forEach((h, i) => { if (h === A) KRA.held[i] = null; }); }
// THE REACH: for a pitch (with curl .7), how far out its tip lands and how high, per unit of its length (its root .08 of it under the water): to land a blow where we want
let KR_RT = null;
function krReachT() { if (KR_RT) return KR_RT; KR_RT = []; for (let k = 0; k <= 44; k++) { const p = -.8 + k * .05; let h = 0, z = -.08; for (let i = 1; i <= KR_NC; i++) { const pa = p - .7 * Math.pow(i / KR_NC, 1.5); h += Math.cos(pa) / KR_NC; z += Math.sin(pa) / KR_NC; } KR_RT.push([p, h, z]); } return KR_RT; }
function krAimAt(A, gx, gy, z) { const dx = gx - A.bx, dy = (gy - A.by) / KR_SQ, d = Math.hypot(dx, dy) || 1, want = z / d; let best = null, be = 1e9;
  for (const r of krReachT()) { if (r[1] < .25) continue; const e = Math.abs(r[2] / r[1] - want); if (e < be) { be = e; best = r; } }
  A.Lt = clamp(d / best[1], krK(110, 55), krK(360, 180)); A.T.pitch = best[0]; A.T.curl = .7; A.T.yaw = Math.atan2(dy, dx); A.T.zb = -.08 * A.Lt; A.T.sway = .04; A.T.wave = .03; }
// what each arm does: rise, wait (leaning in, swaying), and the blows krAttackTick hands it
function krArmAI(A, B, dt) { A.mt += dt; const rage = krRaging();
  if (A.mode === 'sink') { A.T.zb = -A.L * 1.1; A.T.pitch = 1.5; A.T.sway = .1; if (A.mt > 2.2) A.gone = true; return; }
  if (A.mode === 'die') {   // THRASHING: kicked this way and that, shrieking, then down in a big splash
    A.T.pitch = 1.15 + Math.sin(A.mt * 17) * .5; A.T.curl = 1.8 + Math.sin(A.mt * 11) * 2.4; A.T.sway = .5; A.Lt = A.L0;
    if ((A.kt = (A.kt || 0) - dt) <= 0) { A.kt = .12; A.v.pitch = (A.v.pitch || 0) + krRnd(-7, 7); A.v.curl = (A.v.curl || 0) + krRnd(-10, 10); A.v.yaw = (A.v.yaw || 0) + krRnd(-4, 4); if (A.tip) krSplash(A.tip[0], A.tip[1], 4); krSplash(A.bx, A.by, 5); }
    if (A.mt > 1.1) { A.mode = 'sink'; A.mt = 0; A.K.zb = 7; sfx('kr_down'); krSplash(A.bx, A.by, 60, 1); for (let i = 0; i < 4; i++) seaStamp('ring', A.bx + krRnd(-12, 12), A.by + krRnd(-6, 6), 0, 0, .8); KRA.shk = Math.max(KRA.shk, 2.6); } return; }
  if (A.mode === 'hurt') { if (A.mt > .55) krIdle(A); return; }
  if (A.mode === 'pin') { A.T.pitch = 1.18 + Math.sin(A.mt * 7.3 + A.ph) * .13; A.T.curl = .7 + Math.sin(A.mt * 5.1) * .55; A.T.sway = .06; A.T.wave = .05; A.Lt = A.L0 * .92;   // (batch 6) HARPOONED: it strains against the line, can't strike, can't dive
    if (A.mt > (A.pinT || 8)) krIdle(A); return; }
  const toB = Math.atan2((B.y - A.by) / KR_SQ, B.x - A.bx);
  if (A.mode === 'rise') { A.T.yaw = toB; if (A.mt > (rage ? .7 : 1.3)) krIdle(A); return; }
  if (A.mode === 'idle') { A.T.yaw = toB + Math.sin(A.t * .7 + A.ph) * .4; A.T.pitch = 1.25 + Math.sin(A.t * 1.1 + A.ph) * .12; A.T.curl = 1.1 + Math.sin(A.t * .9 + A.ph) * .5; A.T.zb = -.08 * A.L; A.T.sway = .25; A.T.wave = .12; return; }
  if (A.mode === 'slam') { const D = A.atk, wind = rage ? .5 : .95;   // it rears up and back (its shadow on her deck), then down where you stood: the tip comes down last, a whip
    if (A.mt < wind) { A.T.pitch = 1.62; A.T.curl = -.6; A.T.yaw = D.yaw; A.T.sway = .05; A.T.wave = .04; A.Lt = A.L0 * 1.08; }
    else { if (!D.go) { D.go = true; const g = nvOn(B, D.ax, D.al, D.z); D.x = g[0]; D.y = g[1]; krAimAt(A, D.x, D.y, D.z + 3); A.K.pitch = 110; A.K.curl = 60; A.K.yaw = 40; sfx('kr_sweep'); }
      if (!D.hit && A.mt > wind + .4) { D.hit = true; krSlamHit(A, D, B); } }
    if (A.mt > wind + 1.25) krIdle(A); return; }
  if (A.mode === 'sweep') { const D = A.atk, wind = .9;   // low and flat over her deck, drawn back to one side, then across
    if (!D.set) { D.set = true; krAimAt(A, D.x, D.y, KRA.deck + krK(16, 11)); D.ya = A.T.yaw; }
    if (A.mt < wind) { A.T.yaw = D.ya - D.dir * .8; A.K.yaw = 14; }
    else { if (!D.go) { D.go = true; sfx('kr_sweep'); setTimeout(() => sfx('kr_sweep'), 120); A.K.yaw = 7; } A.T.yaw = D.ya + D.dir * .9; if (A.mt < wind + 1.15) krSweepHit(A, D, B); }
    if (A.mt > wind + 1.6) krIdle(A); return; }
  if (A.mode === 'seize') { const D = A.atk, i = D.i, G = NV.J.guns.at[i >> 1], sd = i % 2 ? 1 : -1, g = nvOn(B, sd * (G.x - krK(6, 3)), G.y, G.z);   // it coils round one of her guns
    if (A.mt < .7) { A.T.pitch = 1.5; A.T.curl = -.3; A.T.yaw = Math.atan2((g[1] - A.by) / KR_SQ, g[0] - A.bx); }
    else { krAimAt(A, g[0], g[1], G.z + krK(5, 3)); A.T.curl = .7 + Math.sin(A.mt * 3.4) * .06; A.T.sway = .02;
      if (!D.on && A.mt > 1.15) { D.on = true; KRA.held[i] = A; sfx('kr_creak'); sfx('kr_crack'); krSplinters(g[0], g[1], G.z, 10); KRA.shk = Math.max(KRA.shk, 1.8); KRA.rock += sd * 1.2; }
      if (D.on && (D.ct = (D.ct || 0) - dt) <= 0) { D.ct = krRnd(.8, 1.4); sfx('kr_creak'); krSplinters(g[0], g[1], G.z, 3); } }
    if (A.mt > 18) krIdle(A); return; } }
// THE BLOWS: every so often one waiting arm is given one (a slam where you stand, a sweep, a grab at a free gun on its side); in the rage, slams, fast
function krAttackTick(B, dt, rage) { KRA.atkT -= dt; if (KRA.atkT > 0) return; const idle = KRA.arms.filter(a => a.mode === 'idle' && a.mt > (rage ? .15 : .6)); if (!idle.length) { KRA.atkT = .3; return; }
  const A = idle[Math.floor(Math.random() * idle.length)], r = Math.random(), D = NV.deck, me = D ? [D.ax, D.al] : null;
  if (rage) { krSlamStart(A, B, me && Math.random() < .45 ? me : krDeckSpot()); KRA.atkT = krRnd(.3, .65); return; }
  const gun = krFreeGun(A); if (gun >= 0 && r < .22 && !KRA.held.some(Boolean)) { A.mode = 'seize'; A.mt = 0; A.atk = {i: gun}; } else if (r < .52) krSweepStart(A, B); else krSlamStart(A, B, me || krDeckSpot());
  KRA.atkT = krRnd(KRN.atk[0], KRN.atk[1]) * (1 - .35 * Math.min(1, KRA.kills / KRN.kills)) * (KRA.arms.length > 2 ? .85 : 1); }
function krDeckSpot() { for (let n = 0; n < 24; n++) { const k = krK(1, .41), ax = krRnd(-40, 40) * k, al = krRnd(-110, 100) * k; if (nrWalk(ax, al)) return [ax, al]; } return [0, 0]; }
function krFreeGun(A) { const out = []; for (let i = 0; i < (NV.st.g | 0); i++) if ((i % 2 ? 1 : -1) === A.sd && !KRA.held[i]) out.push(i); return out.length ? out[Math.floor(Math.random() * out.length)] : -1; }
function krSlamStart(A, B, sp) { const z = nrZ(sp[0], sp[1]), g = nvOn(B, sp[0], sp[1], z); A.mode = 'slam'; A.mt = 0; A.atk = {ax: sp[0], al: sp[1], z, x: g[0], y: g[1], yaw: Math.atan2((g[1] - A.by) / KR_SQ, g[0] - A.bx)}; }
function krSweepStart(A, B) { const t = nvOn(B, -A.sd * krK(30, 12), krRnd(-60, 60) * krK(1, .41), KRA.deck); A.mode = 'sweep'; A.mt = 0; A.atk = {x: t[0], y: t[1], dir: Math.random() < .5 ? 1 : -1}; }
const krSlamR = () => krK(17, 9);   // how near the blow you must stand to be hit (in 3D the mark on the planks is drawn just this big: w3kraken.js)
// a slam lands: on her (a hole, planks up, a crack, she rocks), and on you if you are under it
function krSlamHit(A, D, B) { sfx('kr_slam'); sfx('nv_crack'); KRA.shk = Math.max(KRA.shk, 3.2); KRA.rock = (KRA.rock || 0) + (D.ax >= 0 ? 1 : -1) * 2.4; OC.kick = 1;
  krSplinters(D.x, D.y, D.z + 2, 18); krPlanks(D.x, D.y, D.z, 3); krShipHit(D.ax, D.al, 'h');
  const P = NV.deck; if (P && Math.hypot(P.ax - D.ax, P.al - D.al) < krSlamR()) krHurt(krRaging() ? KRN.rageHit : KRN.slam, D.ax, D.al); }
// a sweep: where it first crosses her rail, a broken rail; where it meets you, you are hit and thrown
function krSweepHit(A, D, B) { const P = A.pts, Dk = NV.deck; if (!P) return;
  if (!D.rail) for (let k = 4; k < P.length; k += 3) { const q = P[k]; if (q.z > KRA.deck - 4 && q.z < KRA.deck + 30 && nvOnHull(B, VES.blight, q.x, q.y, 0)) { const L = nvLocal(B, q.x, q.y); D.rail = true; krShipHit(L[0], L[1], 'r');
      krSplinters(q.x, q.y, KRA.deck + 4, 12); krPlanks(q.x, q.y, KRA.deck + 4, 2); sfx('kr_crack'); KRA.rock = (KRA.rock || 0) + A.sd * 1.6; KRA.shk = Math.max(KRA.shk, 2.2); break; } }
  if (D.hit || !Dk) return; const g = nvOn(B, Dk.ax, Dk.al), z = nrZ(Dk.ax, Dk.al);
  for (let k = 3; k < P.length; k += 2) { const q = P[k]; if (q.z < z - krK(6, 4) || q.z > z + krK(26, 20)) continue; if (Math.hypot(q.x - g[0], (q.y - g[1]) / KR_SQ) < q.r + krK(6, 4)) { D.hit = true; const L = nvLocal(B, q.x, q.y); krHurt(KRN.sweep, L[0], L[1]); KRA.rock = (KRA.rock || 0) + A.sd * 2; break; } } }
// you are hit: health down, red round the screen, thrown back (krKnock)
// (3 Dec, BOSSFX: bossfx.js) the storm kit while the head is up: driving rain, lightning and thunder, spray, burning wreckage round her, the red edges
// as her health goes (instead of krHud's own), the drone. naval.js's frame draws it; the rematch (fog.js) gives the boss's health
function krBfx() { const B = window.bossFx; if (!B) return; const A = KRA.A, on = !!(A && (A.ph === 'rise' || A.ph === 'fight' || A.ph === 'rage' || A.ph === 'grab'));
  if (on && !B.on) { const S = krShip(), f = S ? [[-150, 40, 2], [170, -20, 1], kr3() ? [66, -151, 1] : [-90, -110, 1], [120, 90, 1], [-210, -50, 0], [230, 60, 1]].map(([dx, dy, s]) => [S.x + dx * krK(1, .62), S.y + dy, s]) : [];
    B.start({theme: 'storm', owner: 'kraken', fires: f, intensity: A.re ? .45 : .3}); if (B.music) B.music('kraken', A.re ? .3 : 0); }
  else if (!on && B.on && B.owner === 'kraken') { B.stop(!A); if (B.music) { B.music(null); if (A && A.ph === 'brk') B.sting('lose'); } }   // (4 Dec: the boss music, bossfx.js)
  if (B.on && B.owner === 'kraken') { B.hp(KRA.hp / (KRA.hp0 || KRN.hp)); if (!A.re) B.boss(A.ph === 'fight' ? 1 - KRA.kills / KRN.kills : .1); } }
function krHurt(dmg, fax, fal) { if (window.bossFx) bossFx.hit(dmg >= 10 ? 'big' : 'small'); const D = NV.deck; KRA.hp = Math.max(0, KRA.hp - dmg * (KRA.dmgK || 1)); KRA.hurtT = .45; sfx('kr_ouch'); KRA.shk = Math.max(KRA.shk, 3);
  if (!D) return; D.path = null; let dx = D.ax - fax, dl = D.al - fal; const l = Math.hypot(dx, dl); if (l < .5) { dx = krRnd(-1, 1); dl = 1; } const n = Math.hypot(dx, dl) || 1; D.kb = {x: dx / n, y: dl / n, t: .22}; }
function krKnock(dt) { const D = NV.deck, K = D && D.kb; if (!K) return; K.t -= dt; const st = krK(KRN.knock, 9) / .22 * dt, z0 = nrZ(D.ax, D.al); if (kr3()) { DECK3.step(D, K.x * st, K.y * st, krShip()); if (K.t <= 0) D.kb = null; return; }
  const go = (a, l) => { if (!nrWalk(a, l) || Math.abs(nrZ(a, l) - z0) > 8) return false; D.ax = a; D.al = l; return true; };
  go(D.ax + K.x * st, D.al + K.y * st) || go(D.ax + K.x * st, D.al) || go(D.ax, D.al + K.y * st); if (K.t <= 0) D.kb = null; }
// her, hit (never saved: NV.dm is put back when it is over): a hole or a broken rail near the blow (now and then a fire in the rage), planks up, a crack
const krNear = (arr, v) => { let bi = 0; arr.forEach((q, i) => { if (Math.abs(q - v) < Math.abs(arr[bi] - v)) bi = i; }); return bi; };
function krShipHit(ax, al, kind) { const sd = ax >= 0 ? 1 : 0, k = kind === 'r' ? 'r' + (2 * krNear(NR_RAIL, al) + sd) : 'h' + (2 * krNear(NR_HOLE, al) + sd), top = k[0] === 'h' ? 2 : 1;
  if ((NV.dm[k] | 0) < top) NV.dm[k] = (NV.dm[k] | 0) + 1; if (k[0] === 'h' && krRaging() && Math.random() < .3) NV.dm['f' + k[1]] = 1;
  if (kind !== 'r' && KRA.mk.length < 16) KRA.mk.push({ax, al, z: nrZ(ax, al), t: 0, n: 2 + (Math.random() < .5 ? 1 : 0), s: Math.floor(Math.random() * 999)});
  if (KRA.dcr.length < 24) krCrack(ax, al); }
// a crack across her deck, from a blow: a jagged run of points in her own numbers; it opens out (g) and, in the rage, keeps spreading
function krCrack(ax, al) { const pts = [[ax, al]]; let a = Math.random() * TAU2; for (let i = 0; i < 6; i++) krCrackGrow(pts, a += krRnd(-.7, .7)); KRA.dcr.push({pts, g: 0, a}); }
function krCrackGrow(pts, a) { const p = pts[pts.length - 1], n = krK(5, 2.6), l = p[1] + Math.sin(a) * n, hw = nrHw(l); if (hw < 0) return; pts.push([clamp(p[0] + Math.cos(a) * n, -hw + 3, hw - 3), l]); }
// keep the last ~0.7 s of an arm's numbers: the segments further out read them further back in time (follow through)
function krHist(A, now) { const H = A.hist; H.push([now, A.p.yaw, A.p.pitch, A.p.curl, A.p.zb]); while (H.length > 2 && now - H[1][0] > .75) H.shift(); }
function krAt(A, now, lag) { const H = A.hist, t = now - lag; if (!H.length) return [A.p.yaw, A.p.pitch, A.p.curl, A.p.zb]; let i = H.length - 1; while (i > 0 && H[i][0] > t) i--;
  const a = H[i], b = H[Math.min(H.length - 1, i + 1)], k = b[0] > a[0] ? clamp((t - a[0]) / (b[0] - a[0]), 0, 1) : 0; return [lerp(a[1], b[1], k), lerp(a[2], b[2], k), lerp(a[3], b[3], k), lerp(a[4], b[4], k)]; }
// THE CURVE: from its root in the water, 28 control points; every point carries its radius and the way its underside faces (n)
const KR_NC = 28;
function krCurve(A, now) { const P = A.pts || (A.pts = Array.from({length: KR_NC + 1}, () => ({x: 0, y: 0, z: 0, r: 0, n: [0, 0, 0], s: 0}))), ds = A.L / KR_NC;
  let gx = A.bx, gy = A.by / KR_SQ, z = 0; const zb = krAt(A, now, 0)[3]; z = zb;
  for (let i = 0; i <= KR_NC; i++) { const u = i / KR_NC, [yaw, pitch, curl] = krAt(A, now, u * .5), w = Math.sin(now * 2.1 - u * 5 + A.ph) * A.p.wave * u, sw = Math.sin(now * 1.3 - u * 3.4 + A.ph * 2) * A.p.sway * u;
    const pa = pitch - curl * Math.pow(u, 1.5) + w, ya = yaw + sw, cp = Math.cos(pa), q = P[i];
    if (i) { gx += Math.cos(ya) * cp * ds; gy += Math.sin(ya) * cp * ds; z += Math.sin(pa) * ds; }
    q.x = gx; q.y = gy * KR_SQ; q.z = z; q.s = i * ds; q.r = A.r0 + (A.r1 - A.r0) * Math.pow(u, .85); q.n[0] = Math.sin(pa) * Math.cos(ya); q.n[1] = Math.sin(pa) * Math.sin(ya); q.n[2] = -cp; }
  A.tip = [P[KR_NC].x, P[KR_NC].y]; A.tipZ = P[KR_NC].z; let tp = P[0]; for (const q of P) if (q.y - q.z < tp.y - tp.z) tp = q; A.top = [tp.x, tp.y - tp.z - tp.r]; A.top3 = [tp.x, tp.y, tp.z + tp.r]; return P; }
// A COIL round her hull (the wrap): a path from the root in the water up her side, over her deck, down the far side, under and round again
function krCoil(W, B, V, now) { const P = W.pts || (W.pts = Array.from({length: 61}, () => ({x: 0, y: 0, z: 0, r: 0, n: [0, 0, 0], s: 0}))), c = Math.cos(B.a), s = Math.sin(B.a), hw = V.hw, deck = KRA.deck + 6, k3 = krK(1, .42);
  const sq = 1 - .09 * (W.sq || 0), Rac = (hw + W.r0 * .7) * sq, zc = deck * .5 - 3, Hz = (deck * .5 + W.r0 * .8 + 3) * sq, al0 = W.al, rch = W.reach;
  const pt = (al, ac, zz) => { const gx = B.x + c * al - s * ac, gy = B.y / KR_SQ + s * al + c * ac; return [gx, gy, zz]; };
  const path = []; const sg = W.sg, root = pt(al0 - 30 * k3, sg * (hw + krK(70, 32)), -40 * k3), start = pt(al0 - 6 * k3, sg * Rac, zc - 12 * k3);
  for (let k = 0; k <= 12; k++) { const u = k / 12, e = u * u * (3 - 2 * u); path.push([lerp(root[0], start[0], e), lerp(root[1], start[1], e), lerp(root[2], start[2], u) + Math.sin(u * Math.PI) * 26 * k3]); }
  for (let k = 1; k <= 48; k++) { const f = k / 48 * TAU2 * 1.15, al = al0 - 6 * k3 + 34 * k3 * k / 48 + Math.sin(now * 3 + W.ph) * 1.2 * k3; path.push(pt(al, sg * Rac * Math.cos(f), zc + Hz * Math.sin(f))); }
  let acc = 0; const L = []; for (let i = 0; i < path.length; i++) { if (i) acc += Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1], path[i][2] - path[i - 1][2]); L.push(acc); }
  const total = acc * rch; let j = 0;
  for (let i = 0; i <= 60; i++) { const sd = total * i / 60; while (j < L.length - 2 && L[j + 1] < sd) j++; const k = L[j + 1] > L[j] ? clamp((sd - L[j]) / (L[j + 1] - L[j]), 0, 1) : 0, a = path[j], b = path[j + 1], q = P[i];
    q.x = lerp(a[0], b[0], k); q.y = lerp(a[1], b[1], k) * KR_SQ; q.z = lerp(a[2], b[2], k); q.s = sd; const d = total - sd; q.r = W.r1 + (W.r0 - W.r1) * Math.min(1, d / krK(120, 55));
    const al = (q.x - B.x) * c + (q.y / KR_SQ - B.y / KR_SQ) * s, ac = -(q.x - B.x) * s + (q.y / KR_SQ - B.y / KR_SQ) * c; const nl = Math.hypot(ac, q.z - zc) || 1; q.n[0] = -(-s * ac / nl); q.n[1] = -(c * ac / nl); q.n[2] = -((q.z - zc) / nl); }   // the underside faces her (the inside of the coil)
  W.tip = [P[60].x, P[60].y]; W.tipZ = P[60].z; return P; }

/* ---------- drawing an arm: segments along its curve, cut into runs in front of her and behind her ---------- */
const KR_V = [0, .876, .482];   // toward the camera (ground: south; and up)
function krFront(q, B, V) { if (!B) return true; const c = Math.cos(B.a), s = Math.sin(B.a), gx = q.x - B.x, gy = (q.y - B.y) / .55, al = gx * c + gy * s, ac = -gx * s + gy * c;
  const inA = Math.abs(ac) < V.hw && al < V.bow && -al < V.stern; if (inA) return q.z > KRA.deck - 1;
  const cal = clamp(al, -V.stern, V.bow), cac = clamp(ac, -V.hw, V.hw), ny = (s * cal + c * cac) * .55 + B.y; return q.y >= ny - (q.z > KRA.deck + 2 ? 3 : 0); }
// the segments to draw: walked along the curve every half radius (never gaps at the thin tip); under the water they are not drawn
function krSegs(P, out) { out.length = 0; for (let i = 0; i < P.length - 1; i++) { const a = P[i], b = P[i + 1], d = Math.hypot(b.x - a.x, (b.y - a.y) / KR_SQ, b.z - a.z) || 1, st = Math.max(1.1, Math.min(a.r, b.r) * .5), n = Math.max(1, Math.ceil(d / st));
    for (let k = 0; k < n; k++) { const u = k / n, z = lerp(a.z, b.z, u), r = lerp(a.r, b.r, u); if (z < -30) continue; out.push({x: lerp(a.x, b.x, u), y: lerp(a.y, b.y, u), z, r, s: lerp(a.s, b.s, u), n: a.n}); } }
  return out; }
// one run of an arm, as ONE tube: every segment's navy disc, then every dark disc, then the mid ones (smaller, up and left), then the light band
// along its top; green blotches and wet glints at fixed places along it (they ride with the arm); the pale underside and its suckers toward the
// side it curls, where that faces you. (segs.png: one flat tone a column, one radius a row)
const KR_K8 = {line: 0, dark: 1, mid: 2, light: 3, spot: 4, spotL: 5, belly: 6, bellyL: 7, suck: 8};
function krDisc(im, C, k, r, cx, cy, g) { r = Math.max(1, Math.min(16, Math.round(r))); const D = 2 * r + 3; (g || lx).drawImage(im, k * C, (r - 1) * C, D, D, Math.round(cx) - r - 1, Math.round(cy) - r - 1, D, D); }
const krHash = n => (((n * 2654435761) >>> 0) % 1000) / 1000;
/* (23 Dec 2026, the lag at the Deep Seas) AN ARM IS FILLED IN, NOT STAMPED. It was about 1,500 little pictures laid on the big canvas one at a time, every picture of the fight,
   and the part under the water went five times through ONE scratch picture (the chip copies it each time: 4 ms). Every disc is flat colour, so its rows are written
   straight into one small picture for the run, in the same order, and that is laid down once: dot for dot the same arm.
   KR_ROWS: each kind and size of disc as rows (down, from, how many, colour), read off segs.png once. krTile: a small canvas a run, taken in turn. */
const KR_ROWS = {}, KR_TILE = {L: [], i: 0};
function krRowsMake(im, C) { const c = mk(im.width, im.height), g = c.getContext('2d', {willReadFrequently: true}); g.drawImage(im, 0, 0); const u = new Uint32Array(g.getImageData(0, 0, c.width, c.height).data.buffer), W = c.width, T = [];
  for (let k = 0; k <= 8; k++) for (let r = 1; r <= 16; r++) { const D = 2 * r + 3, L = []; for (let y = 0; y < D; y++) for (let x = 0; x < D;) { const o = ((r - 1) * C + y) * W + k * C, v = u[o + x]; if (!(v >>> 24)) { x++; continue; } let e = x + 1; while (e < D && u[o + e] === v) e++; L.push(y, x, e - x, v); x = e; } T[k * 17 + r] = L; }
  KR_ROWS.T = T; KR_ROWS.of = im; }
function krTile(w, h) { const T = KR_TILE, i = T.i = (T.i + 1) % 28; let q = T.L[i]; if (!q || q.w < w || q.h < h) { const W = Math.max(q ? q.w : 0, Math.ceil(w / 64) * 64), H = Math.max(q ? q.h : 0, Math.ceil(h / 64) * 64), c = mk(W, H), id = new ImageData(W, H); q = T.L[i] = {c, g: c.getContext('2d'), id, u: new Uint32Array(id.data.buffer), w: W, h: H}; }
  for (let y = 0; y < h; y++) q.u.fill(0, y * q.w, y * q.w + w); return q; }
// one disc into a tile (w x h of it, its top left at x0, y0 on the screen): the same rounding as krDisc
function krFill(Q, w, h, x0, y0, k, r, cx, cy) { r = Math.max(1, Math.min(16, Math.round(r))); const L = KR_ROWS.T[k * 17 + r], ox = Math.round(cx) - r - 1 - x0, oy = Math.round(cy) - r - 1 - y0, U = Q.u;
  for (let i = 0; i < L.length; i += 4) { const y = oy + L[i]; if (y < 0 || y >= h) continue; let a = ox + L[i + 1], b = a + L[i + 2]; if (a < 0) a = 0; if (b > w) b = w; const v = L[i + 3], o = y * Q.w; for (let x = a; x < b; x++) U[o + x] = v; } }
function krDrawRun(run) { const im = IMG['kr/segs']; if (!im || !run.length) return; if (KR_ROWS.of !== im) krRowsMake(im, KRA.J.segs.cell);
  const tt = performance.now() / 1000; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const q of run) { const x = q._x = X(q.x), y = q._y = Y(q.y - q.z), e = Math.min(16, q.r) + 4; q._d = q.n[0] * KR_V[0] + q.n[1] * KR_V[1] + q.n[2] * KR_V[2]; if (x - e < x0) x0 = x - e; if (x + e > x1) x1 = x + e; if (y - e < y0) y0 = y - e; if (y + e > y1) y1 = y + e; }
  x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0)); x1 = Math.min(cam.lw, Math.ceil(x1)); y1 = Math.min(cam.lh, Math.ceil(y1)); const w = x1 - x0, h = y1 - y0; if (w <= 0 || h <= 0) return;
  const Q = krTile(w, h), disc = (k, r, cx, cy) => krFill(Q, w, h, x0, y0, k, r, cx, cy);
  for (const q of run) disc(0, q.r, q._x, q._y);
  for (const q of run) disc(1, q.r, q._x, q._y);
  for (const q of run) if (q.r >= 1.6) disc(2, q.r * .8, q._x - q.r * .08, q._y - q.r * .2);
  for (const q of run) if (q.r >= 2.5) disc(3, q.r * .4, q._x - q.r * .24, q._y - q.r * .5);
  for (const q of run) { if (q.r < 3) continue; const n = Math.floor(q.s / 9), hh = krHash(n); if (hh > .42 || (q.s % 9) > 4) continue;   // the green blotches
    const ox = (krHash(n + 77) - .5) * q.r * .9, oy = (krHash(n + 31) - .6) * q.r * .5, rr = q.r * (.22 + .18 * krHash(n + 5)); disc(oy < -q.r * .25 ? 5 : 4, rr, q._x + ox, q._y + oy); }
  for (const q of run) { if (q._d < .18 || q.r < 2) continue; disc(6, q.r * .62, q._x + q.n[0] * q.r * .34, q._y + (q.n[1] * .55 - q.n[2]) * q.r * .34); }
  for (const q of run) { if (q._d < .3 || q.r < 3) continue; disc(7, q.r * .3, q._x + q.n[0] * q.r * .3, q._y + ((q.n[1] * .55 - q.n[2]) * q.r * .3 - q.r * .12)); }
  for (const q of run) { if (q._d < .3 || q.r < 3) continue; const per = Math.max(3.5, q.r * 1.2); if ((q.s % per) > 1.3) continue;   // a row of suckers
    disc(8, Math.max(1, q.r * .3), q._x + q.n[0] * q.r * .5, q._y + (q.n[1] * .55 - q.n[2]) * q.r * .5); }
  for (const q of run) { if (q.r < 4) continue; const per = Math.max(6, q.r * 2.2); if ((q.s % per) > 1.5) continue; if (Math.sin(tt * 3 + q.s * .3) < -.6) continue;   // the wet glints, catching the light
    const gx = Math.round(q._x - q.r * .32) - x0, gy = Math.round(q._y - q.r * .62) - y0; if (gy < 0 || gy >= h) continue; for (let k = 0; k < (q.r >= 8 ? 2 : 1); k++) if (gx + k >= 0 && gx + k < w) Q.u[gy * Q.w + gx + k] = 0xffffffff; }
  Q.g.putImageData(Q.id, 0, 0, 0, 0, w, h); lx.drawImage(Q.c, 0, 0, w, h, x0, y0, w, h); }
const KR_SEG = [];
function krArmObjs(out, A, B, V, P) { const S = krSegs(P, KR_SEG.length ? (KR_SEG.length = 0, KR_SEG) : KR_SEG), runs = []; let cur = null;
  for (const q of S) { const f = krFront(q, B, V); if (!cur || cur.f !== f) { cur = {f, q: []}; runs.push(cur); } cur.q.push(q); }
  // (his note: "make the base of the tentacles actually look like it cuts off and is going into the water") where its curve crosses the water
  let w = null; for (let i = 1; i < P.length; i++) if (P[i - 1].z < 0 && P[i].z >= 0) { const a = P[i - 1], b = P[i], k = -a.z / ((b.z - a.z) || 1); w = {x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k), r: lerp(a.r, b.r, k), lx: a.x - b.x}; break; }
  const base = B ? B.y : A.by, ph = A.ph || 0, w0 = w || {x: P[0].x, y: P[0].y, r: P[0].r, lx: 0};   // (no crossing: all of it under; its root's place stands for the line)
  runs.forEach((R, ri) => { const run = R.q, wr = ri === 0 ? w : null, sub = ri === 0 ? w0 : null;
    out.push({img: SEA_BLANK, x: 0, y: 0, base: B ? (R.f ? base + .6 : base - .6) : A.by, after() {
      if (wr) krWaterIn(wr, true, ph); if (sub) krArmSub(run, sub, P);   // the far half of its foam collar; the arm carried on down under the water
      if (wr) { const wx = X(wr.x), wy = Y(wr.y), rr = Math.ceil(wr.r) + 3; lx.save(); lx.beginPath(); lx.rect(0, 0, cam.lw, cam.lh); lx.rect(Math.round(wx - rr * 2.4), Math.round(wy) + 1, Math.round(rr * 4.8), rr + 2); lx.clip('evenodd'); }
      const up = KR_UP; up.length = 0; for (const q of run) if (q.z >= 0) up.push(q); krDrawRun(up); if (A.hurt > 0) krFlashRun(up, A.hurt); if (wr) { lx.restore(); krWaterIn(wr, false, ph); } }}); }); }
const KR_UP = [];
// the water where an arm goes in: the far half of a foam collar behind it, the near half in front of it (what is under the surface: krArmSub)
function krWaterIn(w, back, ph) { const cx = X(w.x), cy = Y(w.y), r = w.r + 3, tt = performance.now() + ph * 1000; krFoamRing(cx, cy, r, tt, back); }
// a ring of foam at a waterline, its far half (back) or near half: white dashes churning round, a paler ring spreading off its near side
function krFoamRing(cx, cy, r, tt, back) { const n = Math.max(14, Math.round(r * 1.3)), t = tt / 1000;
  for (let i = 0; i < n; i++) { const a = i / n * TAU2 + t * .6, s = Math.sin(a); if ((s < 0) !== back) continue; const rr = r + Math.sin(t * 6 + i * 2.3) * 1.5;
    lx.fillStyle = (i + Math.floor(t * 7)) % 3 ? (back ? '#bfe4f2' : '#f2feff') : '#7fb8d8'; lx.fillRect(Math.round(cx + Math.cos(a) * rr), Math.round(cy + s * rr * .5), 2, 1); }
  if (!back) { lx.fillStyle = 'rgba(220,240,255,.55)'; const m = Math.round(n / 2); for (let i = 0; i < m; i++) { const a = i / m * Math.PI + Math.sin(t * 1.3) * .2, rr = r + 3 + Math.sin(t * 4 + i) * 1; if ((i + Math.floor(t * 5)) % 4 === 0) continue; lx.fillRect(Math.round(cx + Math.cos(a) * rr), Math.round(cy + Math.sin(a) * rr * .5), 1, 1); } } }
function krFlashRun(run, k) { if (Math.floor(k * 18) % 2) return; lx.globalAlpha = .55; lx.fillStyle = '#ffffff'; for (const q of run) { if (q.z < 0) continue; const r = Math.max(1, Math.round(q.r * .8)); lx.fillRect(X(q.x) - r, Y(q.y - q.z) - r, 2 * r, 2 * r); } lx.globalAlpha = 1; }

/* ---------- UNDER THE WATER (2 Dec, his note on a tentacle's root: "the harsh cut off on the cover up of the tentacle. please fix this"): what is under the
   surface is the SAME thing carried on (the same width, the same way), tinted toward the deep and thinned out in dithered steps the deeper it goes, until it is
   gone: never a blob of its own, never an outline where it ends. Drawn through one scratch picture made once (krScr) and a dither picture made once a depth
   (krMask): every frame only draws into them. ---------- */
const KR_SCR = {}, KR_EXT = [];
function krScr(w, h) { const k = w + 'x' + h; if (KR_SCR[k]) return KR_SCR[k]; const c = mk(w, h), g = c.getContext('2d'); g.imageSmoothingEnabled = false; return KR_SCR[k] = {c, g}; }
// rows 0-1 whole, then fewer and fewer pixels (the game's 4 x 4 order) until row R has none
function krMask(R, W) { const k = 'mk' + R + 'x' + W; if (KRA[k]) return KRA[k]; const H = R + 2, c = mk(W, H), g = c.getContext('2d'), B4 = typeof SEA_BAY !== 'undefined' ? SEA_BAY : [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], id = g.createImageData(W, H), p = id.data;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (y < 2 || B4[(y % 4) * 4 + (x % 4)] < 16 * Math.pow(Math.max(0, 1 - y / R), .9)) p[(y * W + x) * 4 + 3] = 255; g.putImageData(id, 0, 0); return KRA[k] = c; }
function krTinted(im, col) { const k = '_t' + col; if (im[k]) return im[k]; const c = mk(im.width, im.height), g = c.getContext('2d'); g.drawImage(im, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = col; g.fillRect(0, 0, c.width, c.height); return im[k] = c; }
function krDeepGrad(g, R) { const k = 'dg' + R; return KRA[k] || (KRA[k] = (() => { const d = g.createLinearGradient(0, 0, 0, R); d.addColorStop(0, 'rgba(8,22,56,0)'); d.addColorStop(1, 'rgba(8,22,56,.7)'); return d; })()); }
// what of a picture is under the water line wl (on the screen): tinted, darker and bluer the deeper, thinned out over R rows
function krSub(im, sx, sy, sw, sh, dx, dy, wl, R, a, col, wave) { if (a <= 0) return; const S = krScr(256, 256), g = S.g, m0 = Math.round(wl - dy); if (m0 >= sh + (wave ? 6 : 0)) return;   // (wave: the line is Koral's swell, krWy, not wl)
  g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, 256, 256); g.drawImage(krTinted(im, col || 'rgba(20,54,100,.55)'), sx, sy, sw, sh, 0, 0, sw, sh);
  g.globalCompositeOperation = 'source-atop'; g.setTransform(1, 0, 0, 1, 0, m0); g.fillStyle = krDeepGrad(g, R); g.fillRect(0, 0, 256, R + 2); g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalCompositeOperation = 'destination-in';
  if (wave) { const M = krMask(R, 256), Q = krScr(256, 255), qg = Q.g, X0 = Math.round(dx), Y0 = Math.round(dy); qg.clearRect(0, 0, 256, 255);   // (the fade laid along the wave: the dither picture a run of columns at a time, then used once)
    for (let x = 0; x < sw;) { const m = krWy(X0 + x) + 1 - Y0; let e = x + 1; while (e < sw && krWy(X0 + e) + 1 - Y0 === m) e++; qg.drawImage(M, x, 0, e - x, M.height, x, m, e - x, M.height); x = e; }
    g.drawImage(Q.c, 0, 0); }
  else g.drawImage(krMask(R, 256), 0, m0);
  g.globalCompositeOperation = 'source-over';
  lx.globalAlpha = a; lx.drawImage(S.c, 0, 0, sw, sh, Math.round(dx), Math.round(dy), sw, sh); lx.globalAlpha = 1; }
// an arm's segments under the water: its own discs (no navy line, no blotches, no suckers: less of it the deeper), carried on from the root, faded the same way
/* (23 Dec) worked out in a strip of its own, only the R + 2 rows that show: the discs filled in, the deep's tint a row at a time, the dither (krMask's own sum) */
function krArmSub(run, w, P) { const im = IMG['kr/segs']; if (!im) return; if (KR_ROWS.of !== im) krRowsMake(im, KRA.J.segs.cell);
  const W = 192, R = 12, H = R + 2, ox = Math.round(X(w.x)) - 96, oy = Math.round(Y(w.y)) + 1; if (ox >= cam.lw || ox + W <= 0 || oy >= cam.lh || oy + H <= 0) return; const E = KR_EXT; E.length = 0; let n = 0;
  if (P && P.length > 1) { const a = P[0], b = P[1], dl = Math.hypot(a.x - b.x, (a.y - b.y) / .55, a.z - b.z) || 1, st = Math.max(1.5, a.r * .5) / dl;   // carried on past its root, the same way, down into the deep
    for (let k = 1; k <= 14; k++) E.push({x: a.x + (a.x - b.x) * st * k, y: a.y + (a.y - b.y) * st * k, z: a.z + (a.z - b.z) * st * k, r: a.r}); }
  const Q = krTile(W, H); for (const L of [run, E]) for (const q of L) if (q.z < 1) { krFill(Q, W, H, ox, oy, 1, q.r, X(q.x), Y(q.y - q.z)); n++; } if (!n) return;
  for (const L of [run, E]) for (const q of L) if (q.z < 1 && q.r >= 2) krFill(Q, W, H, ox, oy, 2, q.r * .78, X(q.x) - q.r * .08, Y(q.y - q.z) - q.r * .2);
  let M = KR_ROWS.sub; if (!M || M.of !== im) { const B4 = typeof SEA_BAY !== 'undefined' ? SEA_BAY : [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], cs = [KR_ROWS.T[17 + 8][3], KR_ROWS.T[34 + 8][3]]; M = KR_ROWS.sub = {of: im, a: cs[0], c: [], on: []};   // (each row's two tones, and which of every four dots show)
    for (let y = 0; y < H; y++) { const g = .7 * Math.min(1, (y + .5) / R), mix = c => { let o = 255; const D = [8, 22, 56], T = [46, 92, 150], ch = []; for (let k = 0; k < 3; k++) { const v = c >>> (8 * k) & 255; ch.push(Math.round((v * .68 + T[k] * .32) * (1 - g) + D[k] * g)); } return ((o << 24) | (ch[2] << 16) | (ch[1] << 8) | ch[0]) >>> 0; };
      M.c.push(cs.map(mix)); M.on.push([0, 1, 2, 3].map(x => y < 2 || B4[(y % 4) * 4 + x] < 16 * Math.pow(Math.max(0, 1 - y / R), .9))); } }
  for (let y = 0; y < H; y++) { const [c1, c2] = M.c[y], on = M.on[y], o = y * Q.w; for (let x = 0; x < W; x++) { const v = Q.u[o + x]; if (v) Q.u[o + x] = !on[x & 3] ? 0 : v === M.a ? c1 : c2; } }
  Q.g.putImageData(Q.id, 0, 0, 0, 0, W, H); lx.globalAlpha = .85; lx.drawImage(Q.c, 0, 0, W, H, ox, oy, W, H); lx.globalAlpha = 1; }

/* ---------- particles: spray, ink, splinters, rain is drawn without them (capped) ---------- */
function krPart(k, x, y, z, vx, vy, vz, l, c) { if (KRA.parts.length >= KRN.partsCap) return; KRA.parts.push({k, x, y, z, vx, vy, vz, t: 0, l, c}); }
function krSplash(x, y, n, big) { for (let i = 0; i < n; i++) { const a = Math.random() * TAU2, v = krRnd(20, 70) * (big ? 1.4 : 1); krPart('drop', x + Math.cos(a) * 6, y + Math.sin(a) * 3, 2, Math.cos(a) * v * .6, Math.sin(a) * v * .3, krRnd(60, 150) * (big ? 1.3 : 1), krRnd(.6, 1.2)); } }
function krPlanks(x, y, z, n) { for (let i = 0; i < n; i++) nvPart('plank', x, y, z, krRnd(-60, 60), krRnd(-24, 24), 3 + Math.random() * 2, krRnd(50, 110)); }
function krSplinters(x, y, z, n) { for (let i = 0; i < n; i++) { const a = Math.random() * TAU2, v = krRnd(30, 90); krPart('chip', x, y, z, Math.cos(a) * v, Math.sin(a) * v * .5, krRnd(40, 130), krRnd(.7, 1.4), Math.random() < .5); } }
function krInk(x, y, z) { sfx('kr_ink'); for (let i = 0; i < 26; i++) { const a = Math.random() * TAU2, v = krRnd(15, 70); krPart('ink', x, y, z, Math.cos(a) * v, Math.sin(a) * v * .5, krRnd(10, 90), krRnd(.6, 1.3)); }
  if (KRA.inks.length < 6) KRA.inks.push({x, y, t: 0, l: 4.5, r: 8}); }
function krPartsTick(dt) { const L = KRA.parts; for (let i = L.length - 1; i >= 0; i--) { const p = L[i]; p.t += dt; if (p.t >= p.l || p.z < -2) { L[i] = L[L.length - 1]; L.pop(); continue; } p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.vz -= 260 * dt; }
  for (let i = KRA.inks.length - 1; i >= 0; i--) { const q = KRA.inks[i]; q.t += dt; q.r += dt * 10; if (q.t >= q.l) KRA.inks.splice(i, 1); } }
function krPartsDraw() { for (const q of KRA.inks) { const a = .5 * (1 - q.t / q.l); lx.globalAlpha = a; lx.fillStyle = '#140820'; lx.beginPath(); lx.ellipse(X(q.x), Y(q.y), q.r, q.r * .5, 0, 0, 7); lx.fill(); lx.globalAlpha = 1; }
  for (const p of KRA.parts) { const x = X(p.x), y = Y(p.y - p.z); if (p.k === 'drop') { lx.fillStyle = p.t < .3 ? '#ffffff' : '#bfe4ff'; lx.fillRect(x, y, 1, 2); }
    else if (p.k === 'ink') { lx.fillStyle = p.t < .25 ? '#3a1458' : '#12081e'; lx.fillRect(x, y, 2, 2); }
    else if (p.k === 'chip') { lx.fillStyle = p.c ? '#c88a4c' : '#5a3418'; lx.fillRect(x, y, 2, 1); } } }

/* ---------- her hull cracking (in front of the hull, under the arms): jagged lines on her near side and deck, in her own frame so they move with her ---------- */
function krCrackAdd(B, x, y) { if (KRA.cracks.length > 14) return; const c = Math.cos(B.a), s = Math.sin(B.a), gx = x - B.x, gy = (y - B.y) / .55, V = ves(B);
  const al = clamp(gx * c + gy * s, -V.stern + 8, V.bow - 8), sd = (c >= 0 ? 1 : -1), P = []; let a = al, z = KRA.deck * (.25 + Math.random() * .55), ac = sd * V.hw;
  for (let i = 0; i < 9; i++) { P.push([a, ac, z]); a += krRnd(-5, 5); z += krRnd(-4, 3); z = clamp(z, 2, KRA.deck - 1); } KRA.cracks.push(P); }
function krCracksDraw(B) { if (!KRA.cracks.length) return; const c = Math.cos(B.a), s = Math.sin(B.a), P = seaHull(B, performance.now()), bob = P ? P.bob : 0;
  for (const C of KRA.cracks) { lx.strokeStyle = '#120a1c'; lx.lineWidth = 1; lx.beginPath(); C.forEach(([al, ac, z], i) => { const x = X(B.x + c * al - s * ac) + .5, y = Y(B.y + (s * al + c * ac) * .55 - z) - bob + .5; if (i) lx.lineTo(x, y); else lx.moveTo(x, y); }); lx.stroke();
    lx.fillStyle = '#e8c078'; C.forEach(([al, ac, z], i) => { if (i % 3) return; lx.fillRect(X(B.x + c * al - s * ac) + 1, Y(B.y + (s * al + c * ac) * .55 - z) - bob - 1, 1, 1); }); } }

/* ================= THE SCENE ================= */
const krShip = () => typeof PQ !== 'undefined' && PQ.ship;
const krInShip = () => OC.sail && OC.boat === krShip();
// (2 Dec, batch 6) o = {re: 1, hp, rl, dmg}: THE REMATCH in the fog (fog.js runs its fight: krTick hands 'fight' and 'fx' to window.fogFight / fogFx)
function krStart(o) { const B = krShip(), V = ves(B); if (KRA.A || !B) return; KRA.deck = (kr3() && nrW() && nrW().S.deck) || (PQ.J && PQ.J.ship && PQ.J.ship.deck) || Math.round((V.lift || 30) * .6); const re = !!(o && o.re);
  KRA.A = {ph: 'calm', t: 0, T: 0, sp: 0, n: 0, head: null, wraps: [], view0: krView(), x0: B.x, y0: B.y, skip: !re && (KRA.seen || krS() >= 9), re};
  KRA.arms.length = 0; KRA.parts.length = 0; KRA.inks.length = 0; KRA.cracks.length = 0; KRA.shk = 0; KRA.rock = 0; KRA.mast = null; KRA.tilt = 0; KRA.sink = 0; KRA.hush = true;
  KRA.hp = KRN.hp; KRA.kills = 0; KRA.rl = [0, 0, 0, 0]; KRA.th = [0, 0, 0, 0]; KRA.held = []; KRA.balls.length = 0; KRA.aim = null; KRA.path = null; KRA.dcr.length = 0; KRA.mk.length = 0;
  KRA.flood = 0; KRA.split = 0; KRA.hurtT = 0; KRA.atkT = 3; KRA.hp = (re && o.hp) || KRN.hp; KRA.hp0 = KRA.hp; KRA.rlT = (re && o.rl) || KRN.reload; KRA.dmgK = (re && o.dmg) || 1;
  if (typeof NV !== 'undefined') { try { if (NV.foes.length) nvClear(); } catch (e) {} NV.next = performance.now() + 9e8; KRA.dm0 = Object.assign({}, NV.dm); NV.dm = KRA.fdm = Object.assign({}, KRA.dm0); KRA.nrv = NR.view; }
  if (typeof music === 'function') music(null); sfx('kr_drone'); seaRough(1); krArt(); krHeadArt(); $('#phone').classList.add('krCut');
  if (krS() === 8) krOp('krStart').catch(e => console.warn('krStart', e.message)); }
function krView(v) { const N = typeof NV !== 'undefined' && NV.base; if (v == null) return N ? N.view : VES.blight.view; if (N) NV.base.view = v; VES.blight.view = v; }
// put back what the fight borrowed: her real damage (never saved), the deck view, the lock on her wheel
function krTidy() { if (typeof NV === 'undefined') return; NV.lock = false; if (KRA.dm0) { NV.dm = KRA.dm0; KRA.dm0 = null; KRA.fdm = null; } if (KRA.nrv != null) { NR.view = KRA.nrv; KRA.nrv = null; }
  KRA.balls.length = 0; KRA.aim = null; KRA.path = null; KRA.dcr.length = 0; KRA.mk.length = 0; KRA.flood = 0; KRA.split = 0; KRA.held = []; const b = $('#krFire'); if (b) rndShow(b, false); }
function krEnd() { const A = KRA.A; if (!A) return; if (A.view0) krView(A.view0); KRA.A = null; KRA.hush = false; KRA.mast = null; KRA.tilt = 0; KRA.sink = 0; KRA.arms.length = 0; KRA.cracks.length = 0; KRA.parts.length = 0;
  if (typeof NV !== 'undefined' && NV.deck) NV.deck = null; krTidy();
  hallBars(false); sayOff(); seaRough(null); krHeadFree(); OC.shx = OC.shy = 0; $('#phone') && $('#phone').classList.remove('krCut'); if (typeof NV !== 'undefined') NV.next = performance.now() + 120000; }
// where the head comes up: ahead of her, north, in the fog
const krHeadAt = B => [B.x + (B.x > SEA_W / 2 ? -1 : 1) * krK(120, 20), Math.max(KRN.wall - 170, B.y - krK(175, 165))];

function krTick(m, dt, t) { const A = KRA.A, B = krShip(); if (!A) return; const now = t / 1000; A.t += dt; A.T += dt; const V = ves(B);
  KRA.shk = Math.max(0, KRA.shk - dt * 2.4); KRA.rock = (KRA.rock || 0) * Math.exp(-dt * 2.2); KRA.hurtT = Math.max(0, (KRA.hurtT || 0) - dt);
  if (A.head) { A.head.pour = Math.max(0, (A.head.pour || 0) - dt * .3); }
  if (A.ph === 'calm') { if (Math.random() < dt * 1.4) { sfx('kr_bubble'); for (let i = 0; i < 6; i++) krPart('drop', B.x + krRnd(-120, 120) * krK(1, .7), B.y + krRnd(-60, 60) * krK(1, 1.4), 0, 0, 0, krRnd(20, 50), .5); }
    if (!A.beat || A.t - A.beat > 1.1) { A.beat = A.t; sfx('kr_beat'); }
    if (A.t > KRN.T.calm) { if (A.re || KRA.ok && krHeadArt()) krRiseStart(B); else if (A.t > 30) { KRA.noT = t + 20000; krEnd(); return; } else if (!KRA.ok) krArt(); } }   // (23 Dec: the calm lasts until its pictures are in: on a slow line you fought arms you could not see. No line at all: she is let go, and it comes later)
  else if (A.ph === 'rise') { const H = A.head; H.rise = ease(ramp(A.t, 0, 3.4)); H.eye = ramp(A.t, 3.8, 5.0); if (A.t < 3.4) H.pour = 1; if (A.t > 3.8 && !A.eyed) { A.eyed = true; sfx('kr_eye'); } if (A.t > 4.7 && !A.roared) { A.roared = true; H.roarT = 1.3; sfx('kr_roar'); }   /* (3 Dec: its eyes open, it roars at her: the 8-direction art's roar) */
    if (A.t > .8 && A.t < 3.2) KRA.shk = Math.max(KRA.shk, 2.5);
    if (A.t > KRN.T.rise) krFightStart(B); }
  else if (A.re && (A.ph === 'fight' || A.ph === 'fx')) { try { if (A.ph === 'fight') { window.fogFight(A, B, V, dt, now); krKnock(dt); } else window.fogFx(A, B, V, dt, now); } catch (e) { console.error(e); } if (KRA.A !== A) return; }   // (batch 6: the rematch, fog.js)
  else if (A.ph === 'fight') { const H = A.head; H.rise = lerp(1, .62, ease(ramp(A.t, 0, 1.6))) + Math.sin(A.t * .8) * .015; H.eye = 1;
    if (!A.dr || A.t - A.dr > 4.4) { A.dr = A.t; sfx('kr_drone'); } if (Math.random() < dt * .07) krLightning();
    const live = KRA.arms.filter(a => a.mode !== 'sink' && a.mode !== 'die'), want = A.t < 12 ? 2 : KRA.kills >= 3 ? 4 : 3;
    A.sp -= dt; if (A.t > 1.2 && live.length < want && A.sp <= 0) { const n = [-1, 1].map(sd => live.filter(a => a.sd === sd).length), sd = n[0] < n[1] ? -1 : n[1] < n[0] ? 1 : -(KRA.lastSd || 1); if (krSpawn(B, V, sd)) A.sp = krRnd(2.2, 3.8); }
    krAttackTick(B, dt, false); krKnock(dt);
    if (KRA.kills >= KRN.kills || KRA.hp <= 0) krRage(B); }
  else if (A.ph === 'rage') { const H = A.head; H.rise = lerp(.62, 1.15, ease(ramp(A.t, 0, 1.3))); H.eye = 1; if (A.t < 1.6) KRA.shk = Math.max(KRA.shk, 3);
    const live = KRA.arms.filter(a => a.mode !== 'sink' && a.mode !== 'die').length; A.sp -= dt; if (live < 5 && A.sp <= 0 && krSpawn(B, V, Math.random() < .5 ? -1 : 1)) A.sp = .45;
    krAttackTick(B, dt, true); krKnock(dt); KRA.hp = Math.max(0, KRA.hp - KRN.drain * dt);
    KRA.flood = ramp(A.t, .5, KRN.T.rage); KRA.split = ramp(A.t, 1.5, KRN.T.rage); KRA.sink = -Math.round(7 * KRA.flood); KRA.tilt = Math.round(3 * KRA.flood + Math.sin(A.t * 2.1)); KRA.rock += (Math.random() - .5) * dt * 30;
    if (Math.random() < dt * 16) krSpray(B); NR.view = KRN.view;   // (3 Dec: no pull-back in the rage: the zoom stays on her)
    if (A.t > KRN.T.rage || (KRA.hp <= 0 && A.t > 2.5)) krCrushStart(B, V); }
  else if (A.ph === 'grab') { krWrapTick(A, B, V, dt); if (Math.random() < dt * 20) krSpray(B); if (A.t > KRN.T.grab) { A.ph = 'brk'; A.t = 0; sfx('kr_break'); KRA.shk = 6; krSplinters(B.x, B.y, KRA.deck, 50); krPlanks(B.x, B.y, KRA.deck, 8); } }
  else if (A.ph === 'brk') { if (A.t > KRN.T.brk) { A.ph = 'dark'; A.t = 0; krCloseStart(); } }
  else if (A.ph === 'dark' || A.ph === 'koral' || A.ph === 'close') { krCloseTick(A, dt); return; }
  else if (A.ph === 'W') { krWakeTick(A, m, dt); return; }
  // the arms (their length eases toward what the blow needs), the water running off them
  for (let i = KRA.arms.length - 1; i >= 0; i--) { const a = KRA.arms[i]; a.t += dt; a.hurt = Math.max(0, a.hurt - dt); a.L += (a.Lt - a.L) * Math.min(1, dt * 6); if (!a.wrap) krArmAI(a, B, dt); krSpr(a, 30, dt); krHist(a, now);
    if (a.pts && Math.random() < dt * (a.mode === 'rise' || a.mode === 'die' || a.mode === 'hurt' ? 22 : 3)) { const q = a.pts[4 + Math.floor(Math.random() * (KR_NC - 6))]; if (q.z > 4) krPart('drop', q.x + krRnd(-q.r, q.r) * .6, q.y, q.z, krRnd(-8, 8), krRnd(-3, 3), krRnd(-10, 10), .9); }
    if (a.gone) KRA.arms.splice(i, 1); }
  for (const w of A.wraps) { w.reach = Math.min(1, w.reach + dt * w.vr); }
  krGuns(B, m, dt); krBallsTick(dt); krMarksTick(dt); krPartsTick(dt);
  OC.shx = Math.round((Math.random() * 2 - 1) * KRA.shk); OC.shy = Math.round((Math.random() * 2 - 1) * KRA.shk * .7); }
function krRiseStart(B) { const A = KRA.A; A.ph = 'rise'; A.t = 0; hallBars(true); $('#phone').classList.add('krCut'); const H = A.re && window.fogHeadSpot ? fogHeadSpot(B, true) : krHeadAt(B); A.head = {x: H[0], y: H[1], rise: 0, eye: 0, pour: 1};
  sfx('kr_roar'); seaBigWave(); KRA.shk = 4; krView(KRN.view); }
// THE FIGHT: you are put on her deck (she comes round side-on, naval.js nrStep), the wheel locked to you; arms rise round her
function krFightStart(B) { const A = KRA.A; A.ph = 'fight'; A.t = 0; A.sp = 0; hallBars(false); $('#phone').classList.remove('krCut'); KRA.atkT = 3.2; OC.tgt = null; OC.auto = null; B.av = 0;
  if (typeof NV === 'undefined') return; NV.lock = true; NR.view = KRN.view; const W = nrW();
  if (W && !NV.deck) { const a1 = Math.abs(angd(0, B.a)) < Math.PI / 2 ? 0 : Math.PI; NV.deck = {ax: 0, al: W.S.wheel, a0: B.a, a1, t: 0, arm: false, path: null, walk: false, fix: null, stuck: 0, rp: null}; sfx('pq_creak'); sfx('sea_hop'); } }
// it rages: the head surges up, its eye red; you are letterboxed; arms hammer her
function krRage(B) { const A = KRA.A; A.ph = 'rage'; A.t = 0; A.sp = .2; KRA.aim = null; hallBars(true); $('#phone').classList.add('krCut'); sfx('kr_roar'); setTimeout(() => sfx('kr_roar'), 1100); seaBigWave();
  KRA.shk = 4.5; KRA.flash = .6; A.head.red = true; A.head.pour = 1; KRA.atkT = .7; for (const a of KRA.arms) if (a.mode === 'seize') krIdle(a); }
// a new arm on her side sd, along her somewhere, out in the water and clear of the others
function krSpawn(B, V, sd) { for (let tries = 0; tries < 10; tries++) { const k = krK(1, .42), al = krRnd(-78, 62) * k, p = nvOn(B, sd * (V.hw + krRnd(40, 64) * krK(1, .56)), al), x = p[0], y = p[1];
    if (seaSolid(x, y) || KRA.arms.some(a => a.mode !== 'sink' && Math.hypot(a.bx - x, (a.by - y) / KR_SQ) < krK(55, 28))) continue;
    const A = krArm(x, y, {yaw: Math.atan2((B.y - y) / KR_SQ, B.x - x), sd}); if (krRaging()) { A.K.zb = 30; } KRA.arms.push(A); KRA.lastSd = sd; return A; } return null; }
function krLightning() { KRA.flash = 1; KRA.bolt = krBolt(); setTimeout(() => sfx('kr_thunder'), krRnd(150, 700)); }
// one strike, made once, in whole pixels (23 Dec; as bossfx.js draws its own): uneven steps, one or two short branches. A run [x, y, w] for each row; krOver draws it
function krBolt() { const R = [], ln = P => { for (let i = 1; i < P.length; i++) { const [x0, y0] = P[i - 1], [x1, y1] = P[i], q = (x1 - x0) / (y1 - y0); for (let y = y0; y < y1; y++) { const a = Math.round(x0 + q * (y - y0)), b = Math.round(x0 + q * (y + 1 - y0)); R.push([Math.min(a, b), y, Math.abs(b - a) + 1]); } } };
  let x = Math.round(cam.lw * krRnd(.1, .9)), y = 0, d = Math.random() < .5 ? -1 : 1; const P = [[x, y]], end = cam.lh * .54; while (y < end) { y += Math.round(krRnd(2, 7)); x += Math.round(krRnd(-5, 5)); P.push([x, y]); } ln(P);
  for (let k = Math.random() < .5 ? 1 : 2; k > 0; k--, d = -d) { let [bx, by] = P[Math.floor(P.length * (k > 1 ? krRnd(.5, .7) : krRnd(.2, .45)))]; const Q = [[bx, by]]; for (let j = 3 + Math.floor(Math.random() * 3); j > 0; j--) { by += Math.round(krRnd(2, 5)); bx += d * Math.round(krRnd(1, 5)); Q.push([bx, by]); } ln(Q); }
  return R; }
// the sea coming in: spray out of the holes in her side and up through her deck
function krSpray(B) { const ks = Object.keys(NV.dm).filter(k => k[0] === 'h'); const k = ks.length ? ks[Math.floor(Math.random() * ks.length)] : null; const S = k && nrSlot(k);
  if (S) { const p = nvOn(B, S.mx, S.al, 6), o = nvOn(B, S.mx * 1.4, S.al); for (let i = 0; i < 3; i++) krPart('drop', p[0], p[1], p[2], (o[0] - p[0]) * krRnd(.5, 1.5), (o[1] - p[1]) * krRnd(.5, 1.5), krRnd(30, 80), .7);
    const d = nvOn(B, S.ax, S.al, S.z); for (let i = 0; i < 2; i++) krPart('drop', d[0] + krRnd(-3, 3), d[1], d[2], krRnd(-10, 10), krRnd(-4, 4), krRnd(60, 110), .8); }
  else { const q = nvOn(B, krRnd(-40, 40) * krK(1, .4), krRnd(-90, 90) * krK(1, .4), KRA.deck); krPart('drop', q[0], q[1], q[2], krRnd(-10, 10), krRnd(-4, 4), krRnd(50, 90), .7); } }
function krMarksTick(dt) { for (const M of KRA.mk) M.t += dt; const rage = KRA.A && (KRA.A.ph === 'rage' || KRA.A.ph === 'grab');
  for (const C of KRA.dcr) { C.g = Math.min(1, C.g + dt * 4); if (rage && C.pts.length < 18 && (C.ex = (C.ex || 0) - dt) <= 0) { C.ex = krRnd(.25, .5); krCrackGrow(C.pts, C.a += krRnd(-.8, .8)); } } }

/* ---------- HER GUNS, ON FOOT: walk up to one, hold (the button or the screen) and slide to swing it, let go to fire ---------- */
const krFightOn = () => !!(KRA.A && KRA.A.ph === 'fight');
function krGunNear() { const D = typeof NV !== 'undefined' && NV.deck; if (!D || D.t < NR.turnT || !NV.J) return -1; let best = -1, bd = 13;
  for (let i = 0; i < (NV.st.g | 0); i++) { const S = nrSlot('g' + i); if (!S) continue; const d = nrD(D.ax - S.ax, D.al - S.al); if (d < bd) { bd = d; best = i; } } return best; }
const krMuzzle = (B, i) => { const G = NV.J.guns.at[i >> 1]; return nvOn(B, (i % 2 ? 1 : -1) * G.x, G.y, G.z); };
// the way gun i points (on the ground, unsquashed), swung th inside its arc: sliding right swings it to the right on the screen
function krGunDir(B, i, th) { const sd = i % 2 ? 1 : -1, o = nvOn(B, sd, 0), c = nvOn(B, 0, 0); let ox = o[0] - c[0], oy = (o[1] - c[1]) / KR_SQ; const l = Math.hypot(ox, oy) || 1; ox /= l; oy /= l;
  const k = (oy <= 0 ? 1 : -1) * th, cs = Math.cos(k), sn = Math.sin(k); return [ox * cs - oy * sn, ox * sn + oy * cs]; }
// is an arm at (x, y) on the water? (any of it out of the sea within its radius and a little)
function krArmAt(x, y, pad) { for (const a of KRA.arms) { if (a.mode === 'sink' || !a.pts) continue; for (let k = 1; k < a.pts.length; k += 2) { const q = a.pts[k]; if (q.z > -3 && Math.hypot(q.x - x, (q.y - y) / KR_SQ) < q.r + pad) return a; } } return null; }
// the path a ball from gun i will fly: where it first meets an arm, or comes down in the sea
function krPath(B, i, th) { const p = krMuzzle(B, i), u = krGunDir(B, i, th), N = 26, pts = []; let hit = -1;
  for (let k = 1; k <= N; k++) { const s = k / N, d = s * KRN.range, x = p[0] + u[0] * d, y = p[1] + u[1] * d * KR_SQ, z = p[2] * (1 - s) + KRN.arcH * 4 * s * (1 - s); pts.push([x, y, z]); if (hit < 0 && s > .08 && (krArmAt(x, y, 4) || (KRA.A && KRA.A.re && window.fogHeadAt && fogHeadAt(x, y)))) hit = k - 1; }
  return {i, p, u, pts, hit}; }
/* (3 Dec, his note: "make the cannon mechanics a lot easier to use and understand") the same aim as every sea fight (naval.js AIM): the gun you stand at
   AIMS ITSELF at an arm (krAutoTh: the smallest turn that hits one, else toward the nearest; in the rematch the head counts), turning to it, so a tap on
   the cannon button hits; press and hold to see its swing (a fan on the water, arrows at the ring), slide to swing it, let go to fire. */
function krAutoTh(B, i) { const cur = KRA.th[i] || 0; let best = null, near = null;
  for (let n = 0; n <= 20; n++) { const th = -KRN.arc + 2 * KRN.arc * n / 20, P = krPath(B, i, th); if (P.hit >= 0) { const sc = Math.abs(th - cur) + P.hit * .02; if (!best || sc < best[0]) best = [sc, th]; } }
  if (best) return best[1];
  for (const a of KRA.arms) { if (!a.pts || a.mode === 'sink' || a.mode === 'die') continue; for (let n = 0; n <= 20; n++) { const th = -KRN.arc + 2 * KRN.arc * n / 20, u = krGunDir(B, i, th), p = krMuzzle(B, i), d = Math.hypot(p[0] + u[0] * 120 - a.bx, (p[1] + u[1] * (SEA3D ? 120 : 66) - a.by) / KR_SQ); if (!near || d < near[0]) near = [d, th]; } }
  return near ? near[1] : cur; }
function krGuns(B, m, dt) { for (let i = 0; i < 4; i++) KRA.rl[i] = Math.max(0, KRA.rl[i] - dt); const i = krFightOn() ? krGunNear() : -1; KRA.at = i;
  if (KRA.aim && (KRA.aim.i !== i)) KRA.aim = null;
  if (KRA.aim && window.aimStick) { const v = aimStick(), G = KRA.aim; if (v && v[0]) { const d = v[0] * dt * 1.8, th = clamp(G.th + d, -KRN.arc, KRN.arc); G.th0 += th - G.th; G.th = th; KRA.th[G.i] = th; } }   // (round 2: the stick or the arrow keys swing it while the button is held)
  if (i >= 0 && !KRA.aim) { if (KRA.autoI !== i || (KRA.autoT = (KRA.autoT || 0) - dt) <= 0) { KRA.autoI = i; KRA.autoT = .2; KRA.thA = krAutoTh(B, i); } KRA.th[i] += ((KRA.thA || 0) - KRA.th[i]) * Math.min(1, dt * 9); }   // (it turns to it, not snaps)
  KRA.path = i >= 0 ? krPath(B, i, KRA.aim ? KRA.aim.th : KRA.th[i]) : null;
  if (KRA.aim && KRA.path) m.dir = dirFrom(KRA.path.u[0], KRA.path.u[1]); krButtons(i); }
function krFire(i, th) { const B = krShip(); if (!B || !NV.J || i < 0) return; if (KRA.held[i]) { sfx('nope'); return; } if (KRA.rl[i] > 0) return;
  const p = krMuzzle(B, i), u = krGunDir(B, i, th), sd = i % 2 ? 1 : -1, ux = u[0], uy = u[1] * KR_SQ; KRA.balls.push({p0: p, u, x: p[0], y: p[1], z: p[2], t: 0, T: KRN.range / KRN.ballV});
  KRA.rl[i] = KRA.rlT || KRN.reload; NV.rec[sd] = 1; NV.kick = Math.max(NV.kick, .55); sfx('nv_boom'); nvSmoke(p[0] + ux * 6, p[1] + uy * 6, p[2], ux, uy, 7); nvPart('flash', p[0] + ux * 6, p[1] + uy * 6, p[2], 0, 0, .1);
  for (let k = 0; k < 3; k++) nvPart('spark', p[0] + ux * 7, p[1] + uy * 7, p[2], ux * nvRnd(60, 120) + nvRnd(-15, 15), uy * nvRnd(60, 120) + nvRnd(-8, 8), .18, nvRnd(0, 30));
  setTimeout(() => { if (KRA.A && KRA.rl[i] <= .05) sfx('nv_load'); }, (KRA.rlT || KRN.reload) * 1000 + 30); }
function krBallsTick(dt) { const L = KRA.balls; for (let n = L.length - 1; n >= 0; n--) { const b = L[n]; b.t += dt; const s = Math.min(1, b.t / b.T), d = s * KRN.range;
    b.x = b.p0[0] + b.u[0] * d; b.y = b.p0[1] + b.u[1] * d * KR_SQ; b.z = b.p0[2] * (1 - s) + KRN.arcH * 4 * s * (1 - s);
    if (s > .06) { const a = krArmAt(b.x, b.y, 5); if (a) { L.splice(n, 1); krArmHit(a, b); continue; } if (KRA.A && KRA.A.re && window.fogBallHead && fogBallHead(b)) { L.splice(n, 1); continue; } }
    if (s >= 1) { L.splice(n, 1); nvSplash(b.x, b.y, false); } } }
// a ball meets an arm: it flinches, sprays ink and shrieks (and lets go of a gun); at nothing it thrashes and sinks
function krArmHit(a, b) { if (a.mode === 'die' || a.mode === 'sink') { nvSplash(b.x, b.y, false); return; } const re = !!(KRA.A && KRA.A.re), pin = a.mode === 'pin', dmg = re && window.fogDmg ? fogDmg() : 1;
  krLetGo(a); a.hp -= dmg; a.hurt = .5; if (re && window.fogArmHit) try { fogArmHit(a, dmg); } catch (e) { console.error(e); } a.atk = null; a.Lt = a.L0; a.K = {zb: 18, pitch: 30, curl: 22, yaw: 14};
  a.v.pitch = (a.v.pitch || 0) + 4; a.v.curl = (a.v.curl || 0) + 6; a.v.yaw = (a.v.yaw || 0) + krRnd(-3, 3); sfx('kr_hit'); sfx('kr_shriek'); krInk(b.x, b.y, Math.max(4, b.z)); KRA.shk = Math.max(KRA.shk, 1.6);
  NV.hits.push({x: b.x, y: b.y, z: Math.max(4, b.z), t: 0, big: a.hp <= 0});
  if (a.hp <= 0) { if (KRA.A && KRA.A.head) KRA.A.head.fl = .5; a.mode = 'die'; a.mt = 0; a.K = {zb: 18, pitch: 40, curl: 30, yaw: 20}; KRA.kills++; setTimeout(() => sfx('kr_shriek'), 180); NV.stop = Math.max(NV.stop, .1); krInk(b.x, b.y, Math.max(4, b.z)); }
  else if (pin) { a.mode = 'pin'; a.Lt = a.L0; } else { a.mode = 'hurt'; a.mt = 0; } }   // (a harpooned arm stays pinned)
// THE AIM: hold the button, or the screen while you stand at a gun; a quick tap on the screen still walks you
function krAimBegin(e, scr) { const i = KRA.at; if (i == null || i < 0 || !krFightOn() || KRA.aim) return false; const th = KRA.th[i] || 0;
  KRA.aim = {i, th, th0: th, id: e.pointerId, x0: e.clientX, y0: e.clientY, t0: performance.now(), scr, mv: 0}; const b = $('#krFire'); if (b && !scr) b.classList.add('aim'); return true; }
function krAimMove(e) { const G = KRA.aim; if (!G || G.id !== e.pointerId) return; const dx = e.clientX - G.x0; G.mv = Math.max(G.mv, Math.hypot(dx, e.clientY - G.y0)); G.th = clamp(G.th0 + dx / 130 * KRN.arc, -KRN.arc, KRN.arc); KRA.th[G.i] = G.th; }
function krAimEnd(e, cancel) { const G = KRA.aim; if (!G || G.id !== e.pointerId) return; KRA.aim = null; const b = $('#krFire'); if (b) b.classList.remove('aim'); if (cancel || !krFightOn() || G.i !== KRA.at) return;
  if (G.scr && G.mv < 8 && performance.now() - G.t0 < 220) { KRA.th[G.i] = G.th0; const q = wxy(e); nrTap(q[0], q[1], e); return; }
  krFire(G.i, G.th); }
function krButtons(i) { const b = $('#krFire'); if (!b) return; const on = i >= 0 && !document.querySelector('.modal.on'); rndShow(b, on); if (!on) return;
  const held = !!KRA.held[i], rl = KRA.rl[i] > 0, v = held || !rl ? '1' : (1 - KRA.rl[i] / (KRA.rlT || KRN.reload)).toFixed(2);
  if (b.classList.contains('rl') !== (rl || held)) b.classList.toggle('rl', rl || held); if (b.classList.contains('hold') !== held) b.classList.toggle('hold', held); if (b.dataset.rl !== v) { b.dataset.rl = v; b.style.setProperty('--rl', v); } }
(() => { const b = rndBtn('krFire', 'cannon', 'Fire'); b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); if (krAimBegin(e, false)) { try { b.setPointerCapture(e.pointerId); } catch (_) {} } });
  window.addEventListener('pointermove', krAimMove, true); window.addEventListener('pointerup', e => krAimEnd(e, false), true); window.addEventListener('pointercancel', e => krAimEnd(e, true), true);
  window.addEventListener('pointerdown', e => { if (e.target !== cv || !krFightOn() || document.querySelector('.modal.on')) return; if (krAimBegin(e, true)) { e.stopImmediatePropagation(); e.preventDefault(); } }, true);
  const st = document.createElement('style'); st.textContent = '#krFire::after{content:"";position:absolute;inset:3px;border-radius:50%;background:conic-gradient(#ffd25e calc(var(--rl,1) * 360deg),rgba(26,20,48,.55) 0);-webkit-mask:radial-gradient(circle,transparent 60%,#000 62%);mask:radial-gradient(circle,transparent 60%,#000 62%);opacity:0;transition:opacity .15s;pointer-events:none}'
    + '#krFire.rl::after{opacity:1}#krFire.hold::after{background:#e43b44}#krFire.hold img{filter:grayscale(1) brightness(.55)}'; document.head.appendChild(st); })();
// drawn: her gun's barrel turned the way it will fire, the dotted flight, the ring where it comes down (red where it meets an arm)
function krAimDraw(t) { const P = KRA.path; if (!P) return; const held = !!KRA.aim, ready = KRA.rl[P.i] <= 0 && !KRA.held[P.i], hot = P.hit >= 0, col = KRA.held[P.i] ? '#e43b44' : hot ? '#ff5a3a' : ready ? '#ffffff' : '#9fb4d4';
  const p = P.p, u = P.u, B = krShip(); for (let k = -3; k <= 7; k++) { const x = X(p[0] + u[0] * k), y = Y(p[1] + u[1] * k * .55 - p[2]); lx.fillStyle = NV_K; lx.fillRect(x - 1, y - 1, 3, 3); }   // the barrel
  for (let k = -2; k <= 7; k++) { const x = X(p[0] + u[0] * k), y = Y(p[1] + u[1] * k * .55 - p[2]); lx.fillStyle = k > 5 ? '#1a1430' : '#5a5e7a'; lx.fillRect(x, y, 1, 1); }
  if (held && B && window.aimFan) { const fan = []; for (let n = 0; n <= 20; n++) { const th = -KRN.arc + 2 * KRN.arc * n / 20, v = krGunDir(B, P.i, th); fan.push([X(p[0] + v[0] * KRN.range), Y(p[1] + v[1] * KRN.range * .55)]); } aimFan(fan, t, [X(p[0]), Y(p[1] - p[2])]); }   // (holding: how far it swings)
  const al = held ? 1 : .5, ph = Math.floor(t / 70) % 4, end = hot ? P.hit : P.pts.length - 1;
  if (window.aimPath) { lx.globalAlpha = held || hot ? 1 : .85; aimPath(P.pts.map(q => [X(q[0]), Y(q[1] - q[2])]), col, held, t, 1, end); lx.globalAlpha = 1; }   // (round 2: chunky dashes with a dark rim)
  else for (let k = 1; k <= end; k++) { if ((k + 4 - ph) % 4 === 0) continue; const q = P.pts[k], x = X(q[0]), y = Y(q[1] - q[2]); lx.globalAlpha = al * .6; lx.fillStyle = NV_K; lx.fillRect(x, y + 1, 2, 1); lx.globalAlpha = al; lx.fillStyle = col; lx.fillRect(x, y, 2, held ? 2 : 1); }
  const e = P.pts[end], ex = X(e[0]), ey = Y(hot ? e[1] - e[2] : e[1]); lx.globalAlpha = 1;
  if (window.aimMark) { const M = aimMark(ex, ey, col, held, hot, t); if (held) aimChev(M[0], M[1], -u[1] * .55, u[0], col, t, M[2]); }   // (the landing ring; holding: an arrow either side, the way it swings)
  else { lx.fillStyle = col; for (let k = 0; k < 18; k++) { const a = k / 18 * TAU2; lx.fillRect(Math.round(ex + Math.cos(a) * 8), Math.round(ey + Math.sin(a) * 4.4), 1, 1); } }
  lx.globalAlpha = 1; }

/* ---------- THE CRUSH (it is quick) ---------- */
function krCrushStart(B, V) { const A = KRA.A, c = Math.cos(B.a), sd = c >= 0 ? 1 : -1; A.ph = 'grab'; A.t = 0; A.x0 = B.x; A.y0 = B.y; KRA.aim = null;
  for (const a of KRA.arms) { krLetGo(a); a.mode = 'sink'; a.mt = 0; a.K.zb = 5; }
  const span = V.bow + V.stern, at = [-V.stern + span * .2, -V.stern + span * .48, -V.stern + span * .74, -V.stern + span * .36];
  at.forEach((al, i) => A.wraps.push({al, sg: i % 2 ? -sd : sd, r0: krRnd(12, 14.5) * krK(1, .48), r1: krK(2, 1.4), reach: 0, vr: 1.25 + i * .1, delay: i * .28, ph: i * 1.7, sq: 0}));
  for (const w of A.wraps) w.reach = -w.delay * w.vr; sfx('kr_burst'); sfx('kr_roar'); KRA.shk = 4; }
function krWrapTick(A, B, V, dt) { const T = A.t, G = KRN.T.grab;
  for (const w of A.wraps) { if (w.reach > 0 && !w.out) { w.out = true; sfx('kr_burst'); const p = krCoilRoot(w, B, V); krSplash(p[0], p[1], 30, 1); KRA.shk = Math.max(KRA.shk, 2.5); } w.sq = w.reach >= 1 ? .6 + .4 * Math.sin(T * 7 + w.ph) : 0; }
  // the squeeze: creaks and cracks fast, splinters, you crushed with her; the masts go at 1.6 s; she is dragged a little toward the head, settles and leans
  if (T > .5 && (!A.cr || T - A.cr > krRnd(.18, .35))) { A.cr = T; sfx(Math.random() < .5 ? 'kr_creak' : 'kr_crack'); krCrackAdd(B, B.x + krRnd(-60, 60) * krK(1, .5), B.y + krRnd(-10, 10)); if (KRA.dcr.length < 30) krCrack(krRnd(-35, 35) * krK(1, .4), krRnd(-100, 90) * krK(1, .4));
    krSplinters(B.x + krRnd(-70, 70) * krK(1, .5), B.y + krRnd(-10, 20) * krK(1, .6), KRA.deck, 10); KRA.shk = Math.max(KRA.shk, 2.5 + T); KRA.hp = Math.max(0, KRA.hp - 8); KRA.hurtT = .3; }
  if (T > 1.6 && !KRA.mast) { const P = seaHull(B, performance.now()), img = P ? stackFrame('pq_ship', ves(B).rig || 2, P.ai) : null; KRA.mast = {t: 0, ai: P, img, side: Math.cos(B.a) >= 0 ? 1 : -1}; sfx('kr_snap'); }
  if (KRA.mast) { KRA.mast.t += dt; if (KRA.mast.t > .95 && !KRA.mast.sp) { KRA.mast.sp = true; krSplash(B.x + KRA.mast.side * krK(90, 44), B.y + krK(30, 18), 40, 1); KRA.shk = Math.max(KRA.shk, 3.5); } }
  const H = A.head, pull = ramp(T, .3, G);
  B.x = lerp(A.x0, lerp(A.x0, H.x, .12), ease(pull)); B.y = lerp(A.y0, lerp(A.y0, H.y + 60, .22), ease(pull)); B.v = 0;
  KRA.split = Math.min(1, (KRA.split || 0) + dt * .5); KRA.flood = Math.min(1, (KRA.flood || 0) + dt * .3);
  KRA.tilt = Math.round(3 + 4 * pull + Math.sin(T * 5) * 1.5); KRA.sink = -Math.round(7 + 12 * pull * pull); NR.view = KRN.view; }
const krCoilRoot = (w, B, V) => { const c = Math.cos(B.a), s = Math.sin(B.a), al = w.al - krK(30, 12.6), ac = w.sg * (V.hw + krK(70, 32)); return [B.x + c * al - s * ac, (B.y / KR_SQ + s * al + c * ac) * KR_SQ]; };

/* ---------- (3 Dec, his note: "let's do the same thing for the kraken head") THE HEAD IN 8 DIRECTIONS: Nano Banana Pro art in PixelLab's order (S, SE, E, NE,
   N, NW, W, SW), read on its grid by tools/make_kraken8.py -> assets/bosses/kraken.png + bosses.json 'kraken', loaded by crab.js bossArt('kraken') when a
   fight starts (krStart) and let go when it ends (krEnd: krHeadFree; bossMB() says what it holds). It faces the ship (krHeadFace: a 45 degree step at a time).
   Poses (krHeadPose): idle, roar, hurt, rage (red eyes, veins), rageRoar, strain (the harpoon holds it), dead. Over idle and rage: its own eyes as patches
   (bosses.json kraken.e: cl closed / hf half lids, L / R the pupil a pixel left / right) for the slow blink, opening as it rises, and the pupils following
   you on her deck. The mantle breathes (its upper part a pixel or two up, D.br the split row). Where it meets the sea: krKoralSea (the swell line, white
   water, the part under it tinted and dithered away, the burst as it breaks the surface, water pouring off it). How high it stands: krHeadWa (rise ->
   px of water over its middle line; rise .62 = its eyes just out, 1 = its face and arm roots out, 1.3 = reared up). The old front-only picture
   (krHeadObjOld) is drawn until the art is in. ---------- */
const KH = {ld: null, ok: false, sc: null, keys: new Set(), tc: new Map(), t0: 0};
function krHeadArt() { if (typeof bossArt !== 'function' || typeof BOSSES === 'undefined') return null;
  if (!KH.ld && performance.now() > (KH.wait || 0)) KH.ld = bossArt('kraken').then(() => { KH.ok = true; }, e => { KH.ld = null; KH.wait = performance.now() + 1500; console.warn('kraken head', e); });   // (23 Dec: a lost file is asked for again after a moment, not every frame)
  return KH.ok && BOSSES.P.kraken && BOSSES.J.kraken ? BOSSES.P.kraken : null; }
function krHeadFree() { if (typeof bossFree === 'function' && typeof BOSSES !== 'undefined' && BOSSES.P.kraken) bossFree('kraken'); KH.ld = null; KH.ok = false; KH.co = null;
  for (const k of KH.keys) { delete KRA['al_' + k]; delete KRA['lp_' + k + '0']; } KH.keys.clear(); KH.tc.forEach(c => { c.width = c.height = 0; }); KH.tc.clear(); if (KH.sc) { KH.sc.width = KH.sc.height = 0; KH.sc = null; } }
// px of sea over its middle line for a rise (piecewise: under at 0, its eyes just out at .62, face and arm roots at 1, reared at 1.3)
function krHeadWa(r, D) { const T = D.top[0], q = D.k || 1, K = [[-.25, T + 16 * q], [0, T + 6 * q], [.62, 26 * q], [1, 10 * q], [1.35, -24 * q]];   // (D.k: his art taken down for the 3D sea, w3kraken.js)
  if (r <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (r <= K[i][0]) return lerp(K[i - 1][1], K[i][1], (r - K[i - 1][0]) / (K[i][0] - K[i - 1][0])); return K[K.length - 1][1]; }
// it turns to face her: a 45 degree step at a time, held a moment between steps (and a little past each boundary, so it never flickers)
function krHeadFace(H, B, dt) { const v = kr3() && window.KR3 ? KR3.turn(B.x - H.x, B.y - H.y) : [B.x - H.x, (B.y - H.y) / KR_SQ], f = (90 - Math.atan2(v[1], v[0]) * 180 / Math.PI) / 45; if (H.d == null) { H.d = ((Math.round(f) % 8) + 8) % 8; H.dT = 0; return; }
  H.dT = (H.dT || 0) + dt; const df = ((f - H.d) % 8 + 12) % 8 - 4; if (Math.abs(df) > .62 && H.dT > .2) { H.d = (H.d + (df > 0 ? 1 : 7)) % 8; H.dT = 0; } }
function krHeadPose(A, H) { if (H.st === 'death') return A.t < 1.4 ? 'rageRoar' : 'dead';   // (dead: krHeadDraw fades the straining picture off it as its eyes go out)
  if ((A.ph === 'rage' && A.t < 1.8) || (A.ph === 'grab' && A.t < 1.2)) return 'rageRoar';
  if (H.roarT > 0) return H.red ? 'rageRoar' : 'roar';
  if (H.pin) return 'strain';
  if (H.hurt > 0 || H.fl > 0) return 'hurt';
  return H.red || A.ph === 'grab' || A.ph === 'brk' ? 'rage' : 'idle'; }
// which eye patch: the lids while it opens / dives / blinks; else the pupils on you
function krHeadLid(H, pose, dt) { if (pose !== 'idle' && pose !== 'rage') return null;
  if (pose === 'idle') { if (H.eye < .35) return 'cl'; if (H.eye < .95 || H.st === 'down') return 'hf';
    H.bk = (H.bk == null ? 3 : H.bk) - dt; if (H.bk < 0) { const b = -H.bk; if (b > .3) H.bk = 2.5 + Math.random() * 3.5; return b < .08 || b > .22 ? 'hf' : 'cl'; } }
  const m = WL.me; if (m) { H.lkT = (H.lkT || 0) - dt; if (H.lkT <= 0) { const k3 = kr3() && window.KR3, dx = k3 ? KR3.turn(m.x - H.x, m.y - H.y)[0] : m.x - H.x; H.lk = Math.abs(dx) < (k3 ? 14 : 26) ? 0 : dx > 0 ? 1 : -1; H.lkT = .35; } }
  return H.lk > 0 ? 'R' : H.lk < 0 ? 'L' : null; }
// its tinted copies for under the water, kept per picture (krTinted reads im['_t' + col] first)
function krHeadTint(sc, key, col) { const k = key + col; let c = KH.tc.get(k); if (!c) { c = mk(sc.width, sc.height); const g = c.getContext('2d'); g.drawImage(sc, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = col; g.fillRect(0, 0, c.width, c.height); KH.tc.set(k, c); } sc['_t' + col] = c; }
function krHeadObj(out, A, B) { const H = A.head; if (!H || /^(dark|koral|close|W)$/.test(A.ph)) return; const P = krHeadArt(); if (!P || !P.idle) { krHeadObjOld(out, A, B); return; }
  out.push({img: SEA_BLANK, x: 0, y: 0, base: H.y, after() { try { krHeadDraw(A, H, B, P, BOSSES.J.kraken); } catch (e) { console.error(e); } }}); }
function krHeadDraw(A, H, B, P, D) { const tn = performance.now(), tt = tn / 1000, dt = Math.min(.05, Math.max(0, (tn - (KH.t0 || tn)) / 1000)); KH.t0 = tn;
  krHeadFace(H, B, dt); H.roarT = Math.max(0, (H.roarT || 0) - dt); H.fl = Math.max(0, (H.fl || 0) - dt);
  const pose = krHeadPose(A, H), d = H.d, f = P[pose][d], fi = P.idle[d], W = f.c.width, Hf = f.c.height;
  const lev = (pose === 'idle' || pose === 'rage') && H.rise > .3 ? Math.round(1 + Math.sin(tt * 1.7)) : 0, br = D.br[d] + (f.ay - fi.ay);   // (the mantle breathing: 0, 1, 2 px)
  const lid = krHeadLid(H, pose, dt), E = (D.e[pose] && D.e[pose][d]) || [], pts = lid ? E.map(e => e[lid]).filter(i => i != null) : [];
  // the picture this frame: the pose, breathing, its eyes (dying: the strain fading off the dead picture as its eyes go out)
  const o = H.st === 'death' && pose === 'dead' && H.eye > .02 ? P.strain[d] : null, oa = o ? H.eye : 0;
  let ax = f.ax, ay = f.ay, Wt = W, Ht = Hf; if (o) { ax = Math.max(f.ax, o.ax); ay = Math.max(f.ay, o.ay); Wt = ax + Math.max(W - f.ax, o.c.width - o.ax); Ht = ay + Math.max(Hf - f.ay, o.c.height - o.ay); }
  const xa = ax - f.ax, ya = ay - f.ay;
  const sc = KH.sc || (KH.sc = mk(Wt, Ht + 2)); if (sc.width !== Wt || sc.height !== Ht + 2) { sc.width = Wt; sc.height = Ht + 2; } const g = sc.getContext('2d'); g.imageSmoothingEnabled = false; g.clearRect(0, 0, Wt, Ht + 2);
  for (const k of Object.keys(sc)) if (k.slice(0, 2) === '_t') delete sc[k];
  if (lev) { g.drawImage(f.c, 0, br, W, Hf - br, xa, ya + br + lev, W, Hf - br); g.drawImage(f.c, 0, br, W, 1, xa, ya + br, W, lev + 1); g.drawImage(f.c, 0, 0, W, br, xa, ya, W, br); } else g.drawImage(f.c, xa, ya);
  for (const i of pts) { const q = P.pt[i]; g.drawImage(q.c, xa + q.ax, ya + q.ay + (q.ay >= br ? lev : 0)); }
  if (o) { g.globalAlpha = oa; g.drawImage(o.c, ax - o.ax, ay - o.ay); g.globalAlpha = 1; }
  const key = (D.k ? 'k3' : 'kh') + pose + d + '_' + lev + (o ? 'x' + Math.round(oa * 6) : ''); KH.keys.add(key);
  // where: its middle line wa px under the sea's line (a slow bob), shaken when hit
  const wa = Math.round(krHeadWa(H.rise, D) + Math.sin(tt * 1.4) * 1.5), cx = X(H.x + Math.round(H.jx || 0)), wl = Y(H.y), x0 = Math.round(cx - ax), top = wl + wa - (ay + lev), AX = x0 + ax, AY = top + ay + lev;
  if (H.rise <= 0 && H.ks) H.ks.br = 0;   // (under again: the next time it breaks the surface it bursts)
  const up = clamp(H.rise * 1.6, 0, 1), sub = 'rgba(18,40,86,.62)'; krHeadTint(sc, key, sub);
  krKoralSea({im: sc, sx: 0, F: {w: Wt, h: Ht + 2}, x0, top, wl, cx, sw: 0, up, RD: Math.round(40 * (D.k || 1)), subs: [[.7 * Math.min(1, H.rise * 2 + .3), sub]], pour: H.pour || 0, t: tn, dt, key, mute: !!A.re}, H.ks || (H.ks = {}));
  if (H.hurt > 0 && Math.floor(H.hurt * 18) % 2 === 0) { krHeadTint(sc, key, '#ffffff'); lx.save(); krDryPath(x0 - 1, x0 + Wt + 1, top - 2); lx.clip(); lx.globalAlpha = .55; lx.drawImage(sc['_t#ffffff'], x0, top); lx.globalAlpha = 1; lx.restore(); }   // (a ball in the head: it flashes)
  // its eyes for the glow (only open ones out of the water), and the harpoon's mark on its brow
  H.ew = []; const bp = /^rage|^strain/.test(pose) || o ? 'rage' : 'idle', fb = P[bp][d], EB = D.e[bp][d] || [];   // (the eyes of the pose it is drawn from, carried onto this one)
  if ((pose !== 'dead' || o) && pose !== 'hurt' && lid !== 'cl') for (const e of EB) { const px = AX - fb.ax + e.c[0], py = AY - fb.ay + e.c[1]; if (py < krWy(Math.round(px)) - 3) H.ew.push([cam.x + px, cam.y + py]); }
  const ei = D.e.idle[d] || [], bx = ei.length ? AX - fi.ax + ei.reduce((s, e) => s + e.c[0], 0) / ei.length : AX,
    by = ei.length ? AY - fi.ay + ei.reduce((s, e) => s + e.c[1], 0) / ei.length - 14 * (D.k || 1) : AY - D.top[d] * .55;
  H.hp = [cam.x + bx, H.y, Math.max(4, wl - by)];   // (fog.js's harpoon line ends here: on its brow)
  H.bb = [cam.x + x0 - Math.round(H.jx || 0), cam.y + Math.min(top, wl), cam.x + x0 + Wt - Math.round(H.jx || 0), H.y + 6]; H.bbT = tn; }   // (what of it is out of the water, in the sea's px; not used by the camera now: his call, the head may be off the screen)
/* (3 Dec, his call: "make sure the kraken fights are zoomed in mainly on the ship in the middle of frame and to see the tentacles. the kraken can be out of
   frame") THE CAMERA IN BOTH KRAKEN FIGHTS: on her middle, leaning a little (a third of the way, capped) toward the arms that are up, the ones attacking
   counting more, and, by hk, toward the head (its rise, its death). Eased (about half a second, on top of sea.js's own easing), whole px. */
function krShipCam(A, B, hk) { const dt = KRA.cdt || .016, x = B.x, y = B.y - 30; let sx = 0, sy = 0, sw = 0;
  for (const a of KRA.arms) { if (!a.top || a.mode === 'sink' || a.mode === 'die') continue; const w = a.atk || a.mode === 'seize' ? 2.5 : 1; sx += ((a.bx + a.top[0]) / 2 - x) * w; sy += ((a.by + a.top[1]) / 2 - y) * w; sw += w; }
  let ox = sw ? clamp(sx / sw * .33, -28, 28) : 0, oy = sw ? clamp(sy / sw * .33, -36, 36) : 0; const H = A && A.head;
  if (hk > 0 && H) { ox += (H.x - x) * hk; oy += (H.y - 70 - y) * hk; }
  const k = Math.min(1, dt * 2.2); KH.co = KH.co ? [KH.co[0] + (ox - KH.co[0]) * k, KH.co[1] + (oy - KH.co[1]) * k] : [ox, oy];
  return [Math.round(x + KH.co[0]), Math.round(y + KH.co[1])]; }
window.krShipCam = krShipCam;
function krHeadObjOld(out, A, B) { const H = A.head, im = IMG['kr/headF'], F = KRA.J.headF; if (!H || !im || !F) return;
  out.push({img: SEA_BLANK, x: 0, y: 0, base: H.y, after() { const tt = performance.now(), D = KRA.J.head, fi = clamp(Math.round(Math.sin(tt / 1700) * 1.3) + 1, 0, F.a.length - 1), ai = F.a[fi], sx = fi * F.w, w2 = F.w / 2;
    const sink = Math.round((1 - H.rise) * (D.n + 10) + 26 + Math.sin(tt / 700) * 2), cx = X(H.x + Math.round(H.jx || 0)), wl = Y(H.y), top = wl - F.gy + sink, x0 = Math.round(cx - w2), y0 = Math.round(top);
    krSub(im, sx, 0, F.w, F.h, x0, y0, wl + 1, 24, .7);   // under the surface: carried on down, darker and bluer, thinned out
    krFoamRing(cx, wl, w2 * .8, tt, true);
    lx.save(); lx.beginPath(); lx.rect(cx - w2 - 2, wl - F.h - 4, F.w + 4, F.h + 4); lx.ellipse(cx, wl, w2 * .8, w2 * .8 * .5, 0, 0, Math.PI); lx.clip();
    lx.drawImage(im, sx, 0, F.w, F.h, x0, y0, F.w, F.h);
    if (H.hurt > 0 && Math.floor(H.hurt * 18) % 2 === 0) { lx.globalAlpha = .55; lx.drawImage(krTinted(im, '#ffffff'), sx, 0, F.w, F.h, x0, y0, F.w, F.h); lx.globalAlpha = 1; }   // (batch 6: a ball in the head, it flashes)
    H.ew = []; const E = IMG['kr/eye'], ej = KRA.J.eye, ang = ai / 48 * TAU2, ca = Math.cos(ang), sa = Math.sin(ang), row = H.red && (ej.rows || 1) > 1 ? ej.h : 0;
    if (E && H.rise > .55) D.eyes.forEach((e, i) => { const n = D.norm[i], ny = n[0] * sa + n[1] * ca; if (ny < -.05) return; const ex = e[0] * ca - e[1] * sa, ey = (e[0] * sa + e[1] * ca) * KRA.J.squash;
      const f = Math.min(ej.n - 1, Math.floor(H.eye * (ej.n - .01)) + (H.eye >= 1 && !H.red && Math.sin(tt / 900) > .985 ? -3 : 0)), px = Math.round(cx + ex - ej.w / 2), py = Math.round(top + F.gy + ey - e[2] - ej.h / 2);
      if (py + ej.h > wl + 2) return; H.ew.push([cam.x + px + ej.w / 2, cam.y + py + ej.h / 2]); lx.save(); if (e[0] < 0) { lx.translate(px + ej.w, py); lx.scale(-1, 1); lx.drawImage(E, Math.max(0, f) * ej.w, row, ej.w, ej.h, 0, 0, ej.w, ej.h); } else lx.drawImage(E, Math.max(0, f) * ej.w, row, ej.w, ej.h, px, py, ej.w, ej.h); lx.restore(); });
    lx.restore();
    if (H.pour > 0) { const vis = Math.max(0, wl - (y0 + 14)); for (let i = 0; i < 14; i++) { const u = i / 13 * 2 - 1, x = Math.round(cx + u * w2 * .62), ys = Math.round(Math.max(y0 + 14, wl - vis * (1 - .75 * u * u)));   // water pouring off it
        lx.globalAlpha = Math.min(1, H.pour * 1.5) * .8; for (let y = ys + Math.floor((tt / 16 + i * 7) % 6); y < wl; y += 6) { lx.fillStyle = (y + i) % 3 ? '#cfe8ff' : '#ffffff'; lx.fillRect(x, y, 1, 3); } } lx.globalAlpha = 1; }
    krFoamRing(cx, wl, w2 * .8, tt, false);
    lx.fillStyle = '#dff2ff'; const t = tt / 1000; for (let i = 0; i < 40; i++) { const u = i / 40 * Math.PI, r = w2 * .86 + Math.sin(t * 5 + i) * 2; if ((i + Math.floor(t * 9)) % 3 === 0) continue; lx.fillRect(Math.round(cx + Math.cos(u) * r), Math.round(wl + Math.sin(u) * r * .5), 2, 1); }   // white water round it
    if (H.pour > 0) for (let i = 0; i < 3; i++) krPart('drop', H.x + krRnd(-w2, w2) * .8, H.y + krRnd(-4, 6), krRnd(0, 30), krRnd(-20, 20), krRnd(-5, 5), krRnd(30, 90), .8); }}); }
function krHeadGlow(t) { const H = KRA.A && KRA.A.head; if (!H || !H.ew || H.eye <= 0) return; lights(H.ew.map((p, i) => [p[0], p[1], 20 * H.eye + 4 + (H.red ? 6 : 0), H.red ? '255,40,30' : '190,255,90', (H.red ? .85 : .6) * H.eye, 70 + i]), t); }

/* ---------- HER DECK, HIT (VES.blight.over: over her hull, under her rig and you) ---------- */
function krDeckDraw(B, bob, t) { if (!nrW()) return; const P = seaHull(B, t); if (!P) return; const at = (ax, al, z) => nrAt(B, P, bob, ax, al, z), fl = KRA.flood || 0, W = nrW();
  for (const k in NV.dm) { if (k[0] !== 'h') continue; const S = nrSlot(k); if (!S) continue; const q = at(S.ax * .8, S.al, S.z), r = Math.round(5 + (NV.dm[k] | 0) * 3 + fl * 14);   // the sea pooling round each hole
    lx.fillStyle = 'rgba(40,96,150,.55)'; lx.beginPath(); lx.ellipse(Math.round(q[0]), Math.round(q[1]), r, r * .5, 0, 0, 7); lx.fill(); lx.fillStyle = 'rgba(190,230,255,.6)'; lx.fillRect(Math.round(q[0] - r * .5), Math.round(q[1] - r * .2), Math.round(r * .6), 1);
    if (Math.floor(t / 300 + S.al) % 3 === 0) lx.fillRect(Math.round(q[0] + r * .2), Math.round(q[1] + 1), 2, 1); }
  if (fl > .3) { lx.fillStyle = `rgba(40,96,150,${(.35 * (fl - .3)).toFixed(3)})`; const q = at(0, -10, W.S.deck); lx.beginPath(); lx.ellipse(Math.round(q[0]), Math.round(q[1]), 30 + 60 * fl, (30 + 60 * fl) * .3, 0, 0, 7); lx.fill(); }   // her main deck awash
  lx.lineWidth = 1; for (const C of KRA.dcr) { const n = Math.max(2, Math.ceil(C.pts.length * C.g)); lx.strokeStyle = '#120a1c'; lx.beginPath();   // the cracks
    for (let i = 0; i < n; i++) { const p = C.pts[i], q = at(p[0], p[1], nrZ(p[0], p[1])), x = Math.round(q[0]) + .5, y = Math.round(q[1]) + .5; if (i) lx.lineTo(x, y); else lx.moveTo(x, y); } lx.stroke();
    lx.fillStyle = '#e8c078'; for (let i = 1; i < n; i += 2) { const p = C.pts[i], q = at(p[0], p[1], nrZ(p[0], p[1])); lx.fillRect(Math.round(q[0]) + 1, Math.round(q[1]) - 1, 1, 1); } }
  for (const M of KRA.mk) { const q = at(M.ax, M.al, M.z), x = Math.round(q[0]), y = Math.round(q[1]), up = Math.min(1, M.t * 6);   // planks splintered up out of a hole
    lx.fillStyle = '#0d0a1c'; lx.fillRect(x - 5, y - 1, 11, 3); lx.fillStyle = '#e8c078'; lx.fillRect(x - 6, y - 2, 2, 1); lx.fillRect(x + 5, y + 1, 2, 1);
    for (let j = 0; j < M.n; j++) { const h = Math.round((4 + krHash(M.s + j) * 5) * up), dx = Math.round((j - (M.n - 1) / 2) * 4), le = krHash(M.s + j * 7) < .5 ? -.45 : .45;
      for (let k = 0; k < h; k++) { lx.fillStyle = NV_K; lx.fillRect(x + dx + Math.round(le * k) - 1, y - k - 1, 4, 1); }
      for (let k = 0; k < h; k++) { lx.fillStyle = k === h - 1 ? '#e8c078' : k % 3 ? '#b07a48' : '#8a5a32'; lx.fillRect(x + dx + Math.round(le * k), y - k - 1, 2, 1); } } }
  if (KRA.split > 0) { const sd = nvOn(B, 1, 0)[1] > B.y ? 1 : -1;   // HER HULL SPLITTING down her near side, opening
    for (const [a0, sg] of [[-14, 1], [52, -1]]) { const n = Math.ceil(9 * Math.min(1, KRA.split * (sg > 0 ? 1.4 : 1))); if (n < 2) continue; const pts = [];
      for (let j = 0; j < n; j++) { const al = a0 + sg * j * 3 + (krHash(j * 13 + a0) - .5) * 8, z = W.S.deck - j * (W.S.deck - 2) / 8, hw = nrHw(al); if (hw < 0) continue; pts.push(at(sd * (hw + 4), al, z)); }
      const wd = 1 + Math.round(KRA.split * 2); for (const q of pts) { lx.fillStyle = '#0d0a1c'; lx.fillRect(Math.round(q[0]) - wd, Math.round(q[1]) - 1, wd * 2 + 1, 3); }
      lx.fillStyle = '#7fc8e8'; for (let j = 0; j < pts.length; j += 2) { const q = pts[j]; if ((j + Math.floor(t / 90)) % 3) lx.fillRect(Math.round(q[0]), Math.round(q[1]), 1, 1); }
      lx.fillStyle = '#e8c078'; for (let j = 1; j < pts.length; j += 3) { const q = pts[j]; lx.fillRect(Math.round(q[0]) + wd + 1, Math.round(q[1]) - 2, 1, 2); } } }
  const rage = krRaging();
  for (const a of KRA.arms) { if (!a.pts || a.mode === 'sink') continue; lx.fillStyle = 'rgba(8,2,20,.26)';   // the arms' shadows on her deck
    for (let k = 2; k < a.pts.length; k += 2) { const q = a.pts[k]; if (q.z < KRA.deck || !nvOnHull(B, VES.blight, q.x, q.y, -6)) continue; const L = nvLocal(B, q.x, q.y), d = at(L[0], L[1], nrZ(L[0], L[1])), r = Math.max(2, q.r * .9);
      lx.fillRect(Math.round(d[0] - r), Math.round(d[1] - r * .4), Math.round(r * 2), Math.max(2, Math.round(r * .8))); }
    if (a.mode === 'slam' && a.atk && !a.atk.hit) { const D = a.atk, u = clamp(a.mt / ((rage ? .5 : .95) + .4), 0, 1), q = at(D.ax, D.al, D.z), rx = 5 + 9 * u;   // a slam coming: its shadow closing in where it will land
      lx.globalAlpha = .25 + .5 * u; lx.fillStyle = '#0a0418'; lx.beginPath(); lx.ellipse(Math.round(q[0]), Math.round(q[1]), rx, rx * .5, 0, 0, 7); lx.fill(); lx.globalAlpha = 1;
      if (u > .55 && Math.floor(t / 90) % 2) { lx.fillStyle = '#ff4a3a'; for (let k = 0; k < 14; k++) { const an = k / 14 * TAU2; lx.fillRect(Math.round(q[0] + Math.cos(an) * (rx + 1)), Math.round(q[1] + Math.sin(an) * (rx + 1) * .5), 1, 1); } } } } }

/* ---------- the masts going: her rig hidden, drawn falling over the side from its foot, then lying in the sea ---------- */
function krMastObj(out, B) { const M = KRA.mast; if (!M || !M.img || !M.ai) return; const P = M.ai, k = Math.min(1, M.t / 1.0), th = M.side * (k * k) * 1.45, im = M.img;
  out.push({img: SEA_BLANK, x: 0, y: 0, base: B.y + .7, after() { const px = XP(B.x), py = YP(B.y) - KRA.deck - (KRA.sink ? -KRA.sink : 0); lx.save(); lx.translate(px, py); lx.rotate(th); if (M.t > 1) lx.globalAlpha = Math.max(0, 1 - (M.t - 1) / 3);
    lx.drawImage(im, -P.ox, KRA.deck - P.cy); lx.restore(); lx.globalAlpha = 1; }}); }

/* ---------- THE OVERLAY over the sea: the fog wall, the dark, rain, lightning ---------- */
function krFogK(m) { const B = OC.sail ? OC.boat : m; if (!B) return 0; return clamp((KRN.fog0 - B.y) / (KRN.fog0 - KRN.trig), 0, 1); }
// THE WALL: two bands of billowing fog made once (pixel puffs in three tones, a dithered top), tiled sideways and drifting at two speeds
// (23 Dec: the pixels are worked out in one block and laid down in one go; a fillRect for each of them held the picture up as the fog came)
const krPx = h => (0xff000000 | parseInt(h.slice(5, 7), 16) << 16 | parseInt(h.slice(3, 5), 16) << 8 | parseInt(h.slice(1, 3), 16)) >>> 0;
function krFogTex(L) { const k = 'ft' + L; if (!KRA[k]) for (const _ of krFogSteps(L)); return KRA[k]; }
// (24 Dec 2026, "there's like a frame jump when going in the seas": in small steps, so the 3D sea can make it a bit per picture)
function* krFogSteps(L) { const k = 'ft' + L; if (KRA[k]) return; const W = 512, H = 190, c = mk(W, H), x = c.getContext('2d'), B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const T = L ? ['#1c1830', '#2b2642', '#3d3858', '#5a5478'] : ['#24203a', '#36304e', '#4a4466', '#6a6488'], C4 = T.map(krPx), id = x.createImageData(W, H), px = new Uint32Array(id.data.buffer), d = new Uint8Array(W * H); let sd = L ? 7 : 3; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 70; i++) { const cx = rnd() * W, r = 14 + rnd() * 34, cy = H - 12 - rnd() * (H - 40) * (r / 48);   // puffs, bigger lower down
    for (let y = Math.max(0, Math.floor(cy - r)); y < Math.min(H, cy + r); y++) for (let X0 = Math.floor(cx - r); X0 < cx + r; X0++) { const xx = ((X0 % W) + W) % W, u = X0 - cx, v = (y - cy) * 1.3, dd = Math.sqrt(u * u + v * v) / r; if (dd > 1) continue;
      const tone = dd < .45 && y < cy ? 3 : dd < .7 ? 2 : 1; if (tone > d[y * W + xx]) d[y * W + xx] = tone; } if (i % 5 === 4) yield; }
  for (let y = 0; y < H; y++) for (let X0 = 0; X0 < W; X0++) { let v = d[y * W + X0]; if (y > H - 40 && v < 2 && (H - y) / 40 * 16 > B4[(y % 4) * 4 + (X0 % 4)]) v = Math.max(v, 1); else if (y > H - 40 && v === 1) v = 0; if (!v) continue; if (v === 1 && (1 - y / H) * 20 > B4[(y % 4) * 4 + (X0 % 4)] + 6) continue; px[y * W + X0] = C4[v]; if (X0 === W - 1 && y % 16 === 15) yield; }
  x.putImageData(id, 0, 0); KRA['fd' + L] = px; KRA[k] = c; }   // (fd: its pixels, for the 3D sea's wall, w3kraken.js)
function krOver(m, dt, t) { krFireGlow(t); if (t - (KRA.ovT || 0) > 600) KRA.flash = 0; KRA.ovT = t;   /* (you left the sea in the middle of a flash: it does not wait for you to come back) */
  const A = KRA.A, k = A && A.ph !== 'W' ? 1 : krS() >= 8 ? krFogK(m) * (krS() === 8 ? 1 : .55) : 0; if (k <= 0 && !KRA.flash) return;
  // the dark
  lx.fillStyle = `rgba(8,6,24,${(.14 * k).toFixed(3)})`; lx.fillRect(0, 0, cam.lw, cam.lh);   // (most of the dark is UNDER everything: krDarkObj)
  // rain, slanting (no particles: a pattern that moves)
  if (k > .3 && !(window.bossFx && bossFx.live)) { lx.fillStyle = 'rgba(200,215,255,.35)'; const n = Math.round(70 * k), tt = t / 1000; for (let i = 0; i < n; i++) { const h = (i * 7919) % 997, x = ((h * 13 + tt * 90) % (cam.lw + 40)) - 20, y = ((h * 31 + tt * 420) % (cam.lh + 40)) - 20; lx.fillRect(Math.round(x), Math.round(y), 1, 4); lx.fillRect(Math.round(x) - 1, Math.round(y) + 4, 1, 2); } }
  if (k > .45 && !A && Math.random() < dt * .07 && (krS() === 8 || OC.sail && (!window.fogWallK || fogWallK(m) > .5))) krLightning();   // (23 Dec: once the Kraken is behind you only out at sea under its fog; never over you on an island, nor where the fog has parted)
  if (KRA.flash > 0) { const F = KRA.flash; if (KRA.bolt && F > .5) { lx.fillStyle = '#9c90ff'; for (const r of KRA.bolt) lx.fillRect(r[0] - 1, r[1], r[2] + 2, 1); lx.fillStyle = '#ffffff'; for (const r of KRA.bolt) lx.fillRect(r[0], r[1], r[2], 1); }
    lx.fillStyle = `rgba(230,225,255,${(.38 * F * F).toFixed(3)})`; lx.fillRect(0, 0, cam.lw, cam.lh); KRA.flash = Math.max(0, F - dt * 3.2); }
  krHeadGlow(t);
  if (A && (A.ph === 'rise' || A.ph === 'rage' || A.ph === 'grab' || A.ph === 'brk')) { vignette(.45 + (A.ph === 'grab' ? .2 * ramp(A.t, 0, KRN.T.grab) : A.ph === 'rage' ? .1 : 0)); }
  if (A && (A.ph === 'fight' || A.ph === 'rage' || A.ph === 'grab')) krHud(t);
  if (A && A.ph === 'brk') { const u = A.t / KRN.T.brk; lx.fillStyle = u < .12 ? '#ffffff' : '#05030a'; lx.globalAlpha = u < .12 ? 1 : Math.min(1, (u - .12) * 3); lx.fillRect(0, 0, cam.lw, cam.lh); lx.globalAlpha = 1; } }

// YOUR HEALTH: red round the screen as it drops (it beats faster the lower you are, and flares when you are hit); the bar at the top; a bar over each arm
const KR_HEART = ['.KK.KK.', 'KRRKRRK', 'KRWRRRK', 'KRRRRRK', '.KRRRK.', '..KRK..', '...K...'];
function krHud(t) { const A = KRA.A, k = clamp(KRA.hp / (KRA.hp0 || KRN.hp), 0, 1), dmg = 1 - k, tt = t / 1000, beat = Math.pow(Math.max(0, Math.sin(tt * (3 + dmg * 5))), 6), red = Math.min(.85, (dmg * .75 + (A.ph === 'fight' ? 0 : .25)) * (.65 + .35 * beat) + KRA.hurtT * 1.3);
  if (red > .02 && !(window.bossFx && bossFx.live)) {   /* (bossfx.js draws the red edges when it is loaded) */ const W = cam.lw, H = cam.lh, g = lx.createRadialGradient(W / 2, H / 2, H * (.36 - .14 * dmg), W / 2, H / 2, H * .75); g.addColorStop(0, 'rgba(160,0,10,0)'); g.addColorStop(1, `rgba(${Math.round(150 + 80 * beat)},0,12,${red.toFixed(3)})`); lx.fillStyle = g; lx.fillRect(0, 0, W, H); }
  if (A.ph !== 'fight') return;
  for (const a of KRA.arms) if (a.top && a.mode !== 'sink' && a.mode !== 'die' && a.mode !== 'rise') nvBar(a.top[0], a.top[1] - 8, a.hp / a.hp0, a.mode === 'pin' ? '#b07aff' : '#e43b44', a);
  if (window.bossFx && bossFx.youBar) {   // (3 Dec, his ask: the shared bars, bossfx.js) the kraken's own bar (arms left; the rematch's is fog.js's), your health under it
    if (!A.re) { bossFx.bar({name: 'The Kraken', theme: 'kraken', icon: 'tentacle', max: KRN.kills, phases: Array.from({length: KRN.kills - 1}, (_, i) => (i + 1) / KRN.kills)}); bossFx.barSet(Math.max(0, KRN.kills - KRA.kills), KRN.kills); }
    const bb = bossFx.barBottom(), w = 72, sh = KRA.hurtT > 0 ? Math.round((Math.random() * 2 - 1) * 1.5) : 0; bossFx.youBar((cam.lw >> 1) - (w >> 1) + sh, bb == null ? 52 : bb + 5, w, k, KRA); return; }
  const w = 64, sh = KRA.hurtT > 0 ? Math.round((Math.random() * 2 - 1) * 2) : 0, x = (cam.lw >> 1) - (w >> 1) + 5 + sh, y = 58;
  KR_HEART.forEach((r, j) => { for (let i = 0; i < r.length; i++) { const c = r[i]; if (c === '.') continue; lx.fillStyle = c === 'K' ? NV_K : c === 'W' ? '#ffffff' : '#e43b44'; lx.fillRect(x - 11 + i, y - 2 + j, 1, 1); } });
  lx.fillStyle = NV_K; lx.fillRect(x - 1, y - 1, w + 2, 6); lx.fillStyle = '#3a3052'; lx.fillRect(x, y, w, 4); const f = Math.round(w * k); lx.fillStyle = k < .3 && Math.floor(t / 160) % 2 ? '#ff7a6a' : '#e43b44'; lx.fillRect(x, y, f, 4); lx.fillStyle = '#ffffff55'; lx.fillRect(x, y, f, 1); }

/* ================= NEAR DEATH, AND PRINCE KORAL: a close-up of our own (drawn at twice the game's scale, like jewel.js's reveal) ================= */
function krCloseStart() { const A = KRA.A; krHeadFree();   /* (the head is gone from here on: its art let go) */ for (let R = 40; R <= 152; R += 8) krMask(R, 256);   /* (the water's fades for Koral, made now in the dark, not as he rises) */ $('#phone').classList.add('krCut'); A.ph = 'dark'; A.t = 0; A.beat = -9; hallBars(true); KRA.hush = true; KRA.parts.length = 0; KRA.cp.length = 0; KRA.ks = null; if (typeof NV !== 'undefined') NV.deck = null; KRA.aim = null;
  // her wreckage round you (debris.png's pieces, else drawn planks): where each drifts, how it turns
  const R = KRA.J.debris, n = R ? R.length : 0, spots = [[-62, 6], [58, -4], [-34, 34], [40, 36], [-92, -22], [92, 22], [-8, 58], [78, -34], [-80, 44], [14, -30], [110, -10], [-118, 14]];
  KRA.d0 = performance.now(); KRA.deb = spots.map((p, i) => ({k: n ? i % n : -1, x: p[0], y: p[1], ph: i * 1.9, vx: krRnd(-1.2, 1.2), sp: krRnd(.3, .6)})); }
function krCloseTick(A, dt) { const T = A.t;
  if (A.ph === 'dark' || A.ph === 'koral' || A.ph === 'close') { const gap = A.ph === 'dark' ? lerp(1.25, 1.9, ramp(T, 0, KRN.T.dark)) : A.ph === 'koral' ? 1.9 : lerp(1.9, 3.2, ramp(T, 0, KRN.T.lids + KRN.T.close)); if (T - A.beat > gap && !(A.ph === 'close' && T > KRN.T.lids + KRN.T.close)) { A.beat = T; sfx('kr_beat'); } if (A.ph !== 'close' && (!A.br || T - A.br > 3.2)) { A.br = T; sfx('kr_breath'); } }
  if (A.ph === 'dark' && T > KRN.T.dark && (krKoral('idle') || T > KRN.T.dark + 12)) { A.ph = 'koral'; A.t = 0; sfx('kr_glow'); }
  else if (A.ph === 'koral') { if (T > 1.4 && !A.s1) { A.s1 = 1; sfx('kr_surge'); } if (T > 3.8 && !A.s2) { A.s2 = 1; sfx('kr_rise'); sfx('kr_pour'); } if (T > 6.2 && !A.s3) { A.s3 = 1; sfx('kr_pour'); }
    if (T > KRN.T.koral && !A.said) { A.said = true; sayLine(KR_LINE, 'koral'); } }
  else if (A.ph === 'close') { if (T > KRN.T.reach[0] && !A.r1) { A.r1 = 1; sfx('kr_reach'); } if (T > KRN.T.lids && !A.r2) { A.r2 = 1; sfx('kr_breath'); }
    if (T > KRN.T.lids + KRN.T.close + 1.2) krWakeStart(); }
  }   // (his splashes: krKoralSea, as he is drawn)
function krCloseNext() { const A = KRA.A; if (!A || A.ph !== 'koral' || !A.said) return; if (sayTyping()) { sayFinish(); return; } sayOff(); A.ph = 'close'; A.t = 0; }
function krCloseDraw(dt, t) { const A = KRA.A, B = krShip(), LW = cam.lw, LH = cam.lh, tf = lx.getTransform(); seaView(B ? B.x : SEA_W / 2, B ? B.y : SEA_H / 2, 1);
  const L0 = cam.lw, H0 = cam.lh, tf0 = lx.getTransform(), Z = LAND ? 1 : Math.max(1, Math.min(2, Math.floor(L0 / 190)));   // (a close-up: twice the game's scale when the screen is wide enough to hold him; never sideways (8 Dec): a wide, short screen doubled showed only Koral's arms under the black bar)
  cam.lw = Math.ceil(L0 / Z); cam.lh = Math.ceil(H0 / Z); lx.setTransform(tf0.a * Z, 0, 0, tf0.d * Z, 0, 0);
  try { krClose(A, dt, t); } finally { cam.lw = L0; cam.lh = H0; lx.setTransform(tf0); } }
// a dotted ring on the water (a ripple), crisp
function krRipple(cx, cy, r, col, a, wv) { if (a <= 0) return; lx.globalAlpha = a; lx.fillStyle = col; const n = Math.max(12, Math.round(r * 1.1)); for (let k = 0; k < n; k++) { const an = k / n * TAU2, x = Math.round(cx + Math.cos(an) * r); lx.fillRect(x, Math.round(cy + Math.sin(an) * r * .42) + (wv ? krWy(x) - KR_W.wl : 0), 1, 1); } lx.globalAlpha = 1; }   // (wv: riding Koral's swell, krWy)
/* ---------- (2 Dec, his note: "when Koral comes out make the wave splash and water line realistic, its just a straight line right now") KORAL AND THE WATER
   (krKoralSea; deep.js's lagoon can use it too): the line where he meets the sea is the sea's own swell (seaSwellH, on the sea's clock) and a chop over it,
   heaped up round him while he surges (krWy). Under it he is the same picture carried on, tinted and thinned in dithered steps, its fade laid along the wave
   (krSub's wave); the dry part of him dithers into that over a few rows (never a straight edge). White water hugs him where he breaks the surface and
   curls off his sides. When he breaks it: a burst of drops and spray thrown up and out that falls back (each drop a splat where it lands), rings spread over
   the sea, the swell heaped round him; water runs down his outer edges and pours off his undersides in uneven streams that break into drops (krKsStreams),
   heavy as he rises, thinning to a few drips while he hangs there. Caps: KR_KS.cap particles; nothing is made per frame but them (his alpha and where water leaves him: worked out once). ---------- */
const KR_KS = {cap: 180, dry: [12, 8, 4, 2]}, KR_W = {wl: 0, cx: 0, hw: 1, mo: 0, ox: 0, oy: 0, ts: 0, tt: 0, xa: 0, n: 0, c: new Int16Array(512)};
// where the water is in this screen column (the sea's swell + a chop + the heap round him); krWaveFill keeps a frame's columns
function krWyAt(x) { const W = KR_W, b = (x - W.cx) / W.hw, bell = b * b < 1 ? 1 - b * b : 0;
  return W.wl + Math.round(2.2 * seaSwellH(W.ox + x, W.oy, W.ts, false) + 1.5 * Math.sin(x * .085 - W.tt * 1.3 + .8) + 1.7 * Math.sin(x * .19 - W.tt * 2.1 + 1.2 * Math.sin(x * .05 + W.tt * .7)) + .7 * Math.sin(x * .51 + W.tt * 3.3) - W.mo * 5 * bell); }
function krWy(x) { const W = KR_W, i = x - W.xa; return i >= 0 && i < W.n ? W.c[i] : krWyAt(x); }
function krWaveSet(wl, cx, hw, t, mo) { const W = KR_W; W.n = 0; W.wl = wl; W.cx = cx; W.hw = hw; W.mo = mo; W.ox = cam.x; W.oy = cam.y + wl; W.ts = t * .5; W.tt = t / 1000;
  W.xa = Math.round(cx - 256); for (let i = 0; i < 512; i++) W.c[i] = krWyAt(W.xa + i); W.n = 512; }
// a picture's alpha, once; and where water leaves it: the undersides it pours off (lips), a column every few for the sheets down it, its highest row
function krAlpha(im, key) { const k = 'al_' + key; if (KRA[k]) return KRA[k]; const w = im.width, h = im.height, c = mk(w, h), g = c.getContext('2d', {willReadFrequently: true}); g.drawImage(im, 0, 0);
  const d = g.getImageData(0, 0, w, h).data, a = new Uint8Array(w * h); for (let i = 0; i < w * h; i++) a[i] = d[i * 4 + 3] > 60 ? 1 : 0;
  // (3 Dec) its inner undersides too, where water drips off in front of it (a chin, a claw drawn over the body): a dark outline row with a lighter feature on it
  // and a different colour under it
  const L = i => (d[i * 4] * 3 + d[i * 4 + 1] * 6 + d[i * 4 + 2]) / 10, D = (i, j) => Math.abs(d[i * 4] - d[j * 4]) + Math.abs(d[i * 4 + 1] - d[j * 4 + 1]) + Math.abs(d[i * 4 + 2] - d[j * 4 + 2]), inner = [];
  for (let y = 2; y < h - 2; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (!a[i] || !a[i - w] || !a[i - 2 * w] || !a[i + w] || !a[i + 2 * w]) continue; const l = L(i);
    if (l < 70 && L(i - w) > l + 35 && L(i - 2 * w) > l + 35 && L(i + w) > l + 25 && D(i - w, i + 2 * w) > 45) inner.push(x, y); }
  return KRA[k] = {w, h, a, inner}; }
// a seeded random: the same creature's water the same every time
function krSeed(str) { let a = 0x9e3779b9; for (let i = 0; i < str.length; i++) a = Math.imul(a ^ str.charCodeAt(i), 0x85ebca6b) >>> 0;
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
/* (3 Dec, his note: "make the water falling off of the creatures coming out of the water more realistic, right now it just looks like perfectly patterned lines
   layered over them") where water leaves a picture, worked out once per picture and seeded by its key: its undersides (a shell rim, a claw's tip, a chin, an
   arm's underside) in runs, a few SPOUTS per run (where a stream leaves, how wide, how long before it breaks up, how much flow it needs to run at all, how
   often it drips after), its OUTER EDGES (water runs down them), a few GLINTS on its upper surfaces */
function krLips(al, sx, sy, w, h, key) { const k = 'lp_' + key; if (KRA[k]) return KRA[k]; const A = (x, y) => x >= 0 && y >= 0 && x < w && y < h && al.a[(sy + y) * al.w + sx + x] === 1, lips = []; let crown = h;
  for (let x = 0; x < w; x++) for (let y = 0; y < h; y++) if (A(x, y)) { if (y < crown) crown = y; if (A(x, y - 1) && !A(x, y + 1) && !A(x, y + 2) && !A(x, y + 3)) lips.push([x, y, 0]); }
  const IN = al.inner || []; for (let i = 0; i < IN.length; i += 2) { const x = IN[i] - sx, y = IN[i + 1] - sy; if (x >= 0 && y >= 0 && x < w && y < h) lips.push([x, y, 1]); }
  const R = krSeed(key), runs = []; for (const p of lips) { const r = runs.find(q => q.x1 === p[0] - 1 && Math.abs(q.y - p[1]) <= 1); if (r && !r.o === !p[2]) { r.x1 = p[0]; r.y = p[1]; r.pts.push(p); } else runs.push({x1: p[0], y: p[1], pts: [p], o: p[2] ? 1 : 0}); }
  let spouts = []; for (const r of runs) { const L = r.pts.length; if (L < 2 && R() < .5 || r.o && L < 3) continue; const n = Math.max(1, Math.round(L / 14 + R() * .8));
    for (let j = 0; j < n; j++) { const i0 = Math.floor(R() * L), p = r.pts[i0], wide = L >= 3 && i0 < L - 1 && R() < .45;
      if (!r.o && L > 4 && R() < .4) { const q = r.pts[Math.min(L - 1, i0 + 2 + (R() < .5 ? 1 : 0))]; spouts.push({x: q[0], y: q[1], w: 1, len: 2 + R() * 8, th: R() * .85, per: 1 + R() * 2.4, ph: R(), drip: R() < .4, s: (R() * 2147483647) | 0}); }   // (a clump: a thinner one beside it)
      spouts.push(r.o ? {x: p[0], y: p[1], w: 1, len: 2 + R() * 7, th: .3 + R() * .6, per: 1.2 + R() * 2.6, ph: R(), drip: R() < .4, s: (R() * 2147483647) | 0, o: 1}
        : {x: p[0], y: p[1], w: wide ? 2 : 1, len: 4 + R() * (wide ? 18 : 12), th: R() * .85, per: .8 + R() * 2.4, ph: R(), drip: R() < .6, s: (R() * 2147483647) | 0}); } }
  spouts = spouts.sort((a, b) => a.s - b.s).slice(0, 30); spouts.forEach((q, i) => q.i = i);
  const edges = []; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (A(x, y)) { if (!A(x - 1, y)) edges.push(x, y, -1); if (!A(x + 1, y)) edges.push(x, y, 1); }
  const glints = []; for (let n = 0, tries = 0; n < 16 && tries < 800; tries++) { const x = (R() * w) | 0, y = (R() * h) | 0; if (A(x, y) && !A(x, y - 1)) { glints.push([x, y, R() * 6.28, 1.1 + R() * 2.3]); n++; } }
  return KRA[k] = {lips, crown, spouts, edges: Int16Array.from(edges), glints}; }
// the streams off one picture's spouts (ox, oy: where it is drawn): thick at the lip, breaking into drops lower down, each its own length and width; a
// stream that reaches the sea churns where it hits; one that ends above it lets go of drops. With little flow left the spouts only drip: a bead swells, falls
function krKsStreams(L, ox, oy, flow, wet, tt, st, P, dt, base) {
  for (const q of L.spouts) { const x = ox + q.x, y0 = oy + q.y + 1, wy = krWy(x); if (y0 >= wy - 1) continue;
    const f = clamp((flow - q.th * .9) / .3, 0, 1);
    if (f > 0) { const Lf = Math.max(2, Math.round(q.len * (.45 + .55 * f) * (.85 + .15 * Math.sin(tt * 2.7 + q.ph * 6.3)))), hit = y0 + Lf >= wy, n = Math.min(Lf, wy - y0), sc = Math.floor(tt * 34 + q.ph * 40);
      lx.globalAlpha = .7 + .3 * f;
      for (let r = 0; r < n; r++) { const u = r / Lf, hv = ((Math.imul(r - sc, -1640531535) ^ q.s) >>> 0) % 100 / 100; if (u > .4 && hv < (u - .4) * 1.3) continue;   // (gaps lower down, running down with the water)
        const wd = q.w > 1 && u < .35 ? 2 : 1; lx.fillStyle = r === 0 || hv < .22 ? '#ffffff' : hv < .62 ? '#c4e4fb' : '#6f9fd4'; lx.fillRect(x + (wd === 1 && q.w > 1 && hv > .85 ? 1 : 0), y0 + r, wd, 1); }
      lx.globalAlpha = 1;
      if (hit) { if ((Math.floor(tt * 14) + q.i) % 3 === 0) { lx.fillStyle = '#e8f8ff'; lx.fillRect(x - 1, wy - 1, 1, 1); lx.fillRect(x + q.w, wy - 1, 1, 1); }
        if (Math.random() < f * dt * 5 && P.length < KR_KS.cap) P.push({k: 1, x, y: wy - 1, vx: krRnd(-14, 14), vy: -krRnd(15, 35), t: 0, l: krRnd(.3, .6)}); }
      else if (Math.random() < f * dt * (9 + 8 * q.w) && P.length < KR_KS.cap) P.push({k: 2, x: x + (q.w > 1 && Math.random() < .5 ? 1 : 0), y: y0 + Lf, vx: krRnd(-2, 2), vy: Math.sqrt(440 * Lf) * .8, t: 0, l: 3, s: q.w > 1 && Math.random() < .3 ? 2 : 1, o: q.o}); }
    else if (q.drip && wet > .02) { const per = q.per * (1 + 2.5 * (1 - wet)), c = Math.floor(tt / per + q.ph), u = tt / per + q.ph - c, id = base + q.i;
      if (u > .45) { lx.fillStyle = '#cfe8ff'; lx.fillRect(x, y0, 1, u > .8 ? 2 : 1); if (u > .8) { lx.fillStyle = '#ffffff'; lx.fillRect(x, y0, 1, 1); } }
      if (st.dc[id] !== c) { if (st.dc[id] != null && P.length < KR_KS.cap) P.push({k: 2, x, y: y0 + 1, vx: 0, vy: 12, t: 0, l: 3, o: q.o}); st.dc[id] = c; } } } }
// is any of him (or his raised claw) on this screen pixel
function krOn(S, x, y) { let X0 = x - S.x0, Y0 = y - S.top; if (X0 >= 0 && Y0 >= 0 && X0 < S.w && Y0 < S.h && S.al.a[Y0 * S.al.w + S.sx + X0]) return true;
  const C = S.cl; if (C) { X0 = x - S.clx; Y0 = y - S.cly; if (X0 >= 0 && Y0 >= 0 && X0 < C[2] && Y0 < C[3] && S.cal.a[(C[1] + Y0) * S.cal.w + C[0] + X0]) return true; } return false; }
// the clip for the dry part of him: down to the wave in runs of columns, then KR_KS.dry rows thinning out under it (the 4 x 4 order, on the screen's grid)
function krDryPath(xa, xb, y0) { const B = typeof SEA_BAY !== 'undefined' ? SEA_BAY : [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], D = KR_KS.dry; lx.beginPath();
  for (let x = xa; x < xb;) { const y = krWy(x); let e = x + 1; while (e < xb && krWy(e) === y) e++; lx.rect(x, y0, e - x, y + 1 - y0); x = e; }
  for (let x = xa; x < xb; x++) { const y = krWy(x) + 1; for (let i = 0; i < D.length; i++) { const yy = y + i; if (B[(yy & 3) * 4 + (x & 3)] < D[i]) lx.rect(x, yy, 1, 1); } } }
// a ring of white water round him on the swell: its far half (back) or near half, churning
function krKsRing(cx, r, tt, back, a) { if (a <= 0) return; const n = Math.max(14, Math.round(r * 1.5)); lx.globalAlpha = a;
  for (let i = 0; i < n; i++) { const an = i / n * TAU2 + tt * .45, s = Math.sin(an); if ((s < 0) !== back) continue; const rr = r + Math.sin(tt * 5 + i * 2.3) * 1.5, x = Math.round(cx + Math.cos(an) * rr), y = krWy(x) + Math.round(s * rr * .26);
    const h = (i * 7 + Math.floor(tt * 3 + i * .4)) % 6; if (h === 0) continue; lx.fillStyle = h % 3 ? (back ? '#bfe4f2' : '#f2feff') : '#7fb8d8'; lx.fillRect(x, y, h > 3 ? 2 : 1, 1); if (!back && h === 5) { lx.fillStyle = '#cfe8ff'; lx.fillRect(x + 1, y + 1, 1, 1); } }
  lx.globalAlpha = 1; }
// the burst as he breaks the surface: jets of water thrown up and out from along the line (each a fan of drops, the first ones big, a little spray), rings set off
function krKsBurst(o, st) { const P = st.p, hw = o.F.w * .45, J = 7;
  for (let j = 0; j < J; j++) { const u = (j / (J - 1) * 2 - 1) * .92 + krRnd(-.06, .06), x0 = o.cx + u * hw, an = -Math.PI / 2 + u * .75 + krRnd(-.1, .1), V = krRnd(80, 125) * (1 - .25 * Math.abs(u));
    for (let i = 0; i < 13 && P.length < KR_KS.cap; i++) { const sp = i > 9, a = an + krRnd(-.16, .16), v = V * (sp ? krRnd(.35, .6) : krRnd(.55, 1.05)), x = x0 + krRnd(-2, 2);
      P.push({k: sp ? 1 : 0, s: i < 3 ? 2 : 1, x, y: krWy(Math.round(x)) - 1, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: -i * .012, l: sp ? krRnd(.6, 1) : 3}); } }
  for (let i = 0; i < 3; i++) st.rg.push({t: -i * .3, a: .8 - i * .18}); }
/* o: im, sx (its frame in the picture), F (w, h), x0, top (where it is drawn), wl (the still water line), cx, sw (his sway), up (0 .. 1 out of the water),
   RD (rows his fade under the water takes), subs ([alpha, tint] passes of him under the water), pour (0 .. 1: water still running off him), t, dt (s),
   cl / cim / clx / cly (his raised claw, or none), key (for the caches), mute (no sound). st: {} kept for the scene (its drops, rings, heap). */
function krKoralSea(o, st) { const tt = o.t / 1000, dt = Math.min(.05, Math.max(0, o.dt || .016)), Fw = o.F.w, Fh = o.F.h, key = (o.key || 'koralF') + o.sx, al = krAlpha(o.im, o.key || 'koralF'), lp = krLips(al, o.sx, 0, Fw, Fh, key), hw = Fw * .45;
  if (!st.p) Object.assign(st, {p: [], rg: [], br: 0, mo: 0, lu: null, acc: 0, rt: 0}); if (!st.dc) Object.assign(st, {wt: 0, dc: {}, rs: krSeed(key + '|run')});
  const du = st.lu == null || dt <= 0 ? 0 : (o.up - st.lu) / dt; st.lu = o.up; st.mo += (clamp(du * 2.6, 0, 1) - st.mo) * Math.min(1, dt * 3);   // (the water heaps up round him while he surges, and settles)
  krWaveSet(o.wl, o.cx + o.sw, hw, o.t, st.mo);
  const C = o.cl, S = {x0: o.x0, top: o.top, w: Fw, h: Fh, sx: o.sx, al, cl: C, cal: C ? krAlpha(o.cim, 'claw') : null, clx: o.clx, cly: o.cly}, clp = C ? krLips(S.cal, C[0], C[1], C[2], C[3], 'claw' + C[0]) : null;
  const out = o.top + lp.crown < krWy(o.cx) - 1;
  if (out && !st.br) { st.br = 1; if (o.up < .95) { krKsBurst(o, st); if (!o.mute) sfx('kr_burst'); } }
  // how much water still runs off: heavy as it comes up (pour), less and less after; then only drips, rarer and rarer (st.wt: s since it came out)
  if (out) st.wt += dt; else st.wt = 0; const flow = out ? clamp(o.pour || 0, 0, 1) * (.45 + .55 * Math.exp(-st.wt / 2.5)) : 0, wet = out ? Math.max(flow, .15 + .85 * Math.exp(-st.wt / 7)) : 0;
  // the drops: fall, land in a splat; what pours off him and lands on his own legs below is gone there
  const P = st.p; for (let i = P.length - 1; i >= 0; i--) { const q = P[i]; q.t += dt; let dead = q.t > q.l; if (q.t < 0) continue;   // (a jet's later drops wait their turn: a stream, not one puff)
    if (q.k === 4 && !dead) { q.vy = Math.min(q.vy + 50 * dt, 34); q.y += q.vy * dt; let ok = true;
      while (ok && Math.floor(q.y) > q.ry) { const y1 = q.ry + 1; let nx = null; for (const dx of [0, q.d, -q.d, 2 * q.d, -2 * q.d]) { const X1 = q.x + dx; if (krOn(S, S.x0 + X1, S.top + y1) && !krOn(S, S.x0 + X1 + q.d, S.top + y1)) { nx = X1; break; } } if (nx === null) ok = false; else { q.x = nx; q.ry = y1; } }
      if (!ok) { q.k = 2; q.x += S.x0 + q.d; q.y = S.top + q.ry + 1; q.vx = q.d * krRnd(2, 8); q.vy *= .6; }   // (the edge turns in under it: it lets go)
      else if (S.top + q.ry >= krWy(S.x0 + q.x) - 1) dead = true;   // (it ran down into the sea)
      if (q.k === 4) { if (dead) { P[i] = P[P.length - 1]; P.pop(); } continue; } }
    if (q.k !== 3 && !dead) { q.vy += (q.k === 1 ? 70 : 220) * dt; if (q.k === 1) q.vx *= 1 - dt * 1.5; q.x += q.vx * dt; q.y += q.vy * dt; const X1 = Math.round(q.x), wy = krWy(X1);
      if (q.vy > 0 && q.y >= wy) { dead = true; if (q.k !== 1 && P.length < KR_KS.cap) P.push({k: 3, x: X1, y: wy, vx: 0, vy: 0, t: 0, l: .32, s: q.s || 1}); }
      else if (q.k === 2 && !q.o && q.t > .06 && krOn(S, X1, Math.round(q.y))) dead = true; }
    if (dead) { P[i] = P[P.length - 1]; P.pop(); } }
  // more: off the undersides of his shell, claws and legs (a stream while he rises, drips after); flung off his sides while the water heaps round him
  if (out) { const E = lp.edges; st.acc += dt * (flow * 26 + wet * 1.5) * clamp(Fw / 110, .6, 2); let g = 0; while (st.acc >= 1 && g++ < 8) { st.acc--; if (P.length >= KR_KS.cap || !E.length) break;   // water running down its outer edges
      const j = ((st.rs() * E.length / 3) | 0) * 3, x = E[j], y = E[j + 1]; if (o.top + y < krWy(o.x0 + x) - 3) P.push({k: 4, x, y, ry: y, d: E[j + 2], vx: 0, vy: 4 + st.rs() * 10, t: 0, l: 5, s: st.rs() < .3 ? 2 : 1}); }
    if (st.mo > .15) { const n = Math.random() < st.mo * dt * 22 ? 1 : 0; for (let i = 0; i < n && P.length < KR_KS.cap; i++) { const d = Math.random() < .5 ? -1 : 1, x = o.cx + o.sw + d * hw * krRnd(.55, 1), sp = Math.random() < .4;
        P.push({k: sp ? 1 : 0, x, y: krWy(Math.round(x)) - 1, vx: d * krRnd(12, 40), vy: -krRnd(30, 75) * st.mo, t: 0, l: sp ? krRnd(.5, .9) : 3}); } } }
  // rings over the sea: the burst's, then a soft one now and then while he hangs there
  if (out && o.up > .85) { st.rt += dt; if (st.rt > 1.5 && st.rg.length < 6) { st.rt = 0; st.rg.push({t: 0, a: .35}); } }
  // under the water: him carried on, tinted and thinned along the wave
  for (const [a, col] of o.subs) { krSub(o.im, o.sx, 0, Fw, Fh, o.x0, o.top, o.wl + 1, o.RD, a, col, true); if (C) krSub(o.cim, C[0], C[1], C[2], C[3], o.clx, o.cly, o.wl + 1, o.RD, a, col, true); }
  for (let i = st.rg.length - 1; i >= 0; i--) { const R = st.rg[i]; R.t += dt; if (R.t > 2.6) st.rg.splice(i, 1); else if (R.t > 0) krRipple(o.cx + o.sw, o.wl, hw * .9 + R.t * 30, '#d8ecff', (1 - R.t / 2.6) * R.a, true); }
  if (o.up <= 0) return;
  const ra = clamp(o.up * 3, 0, 1); krKsRing(o.cx + o.sw, hw * .86, tt, true, ra);
  // the dry part of him, its edge riding the wave and dithered into the water under it
  lx.save(); krDryPath(o.x0 - 1, o.x0 + Fw + 1, Math.min(o.top, C ? o.cly : o.top) - 2); lx.clip(); lx.drawImage(o.im, o.sx, 0, Fw, Fh, o.x0, o.top, Fw, Fh); if (C) lx.drawImage(o.cim, C[0], C[1], C[2], C[3], o.clx, o.cly, C[2], C[3]);
  lx.globalCompositeOperation = 'lighter'; lx.globalAlpha = .08 + .05 * Math.sin(tt * 2); lx.drawImage(o.im, o.sx, 0, Fw, Fh, o.x0, o.top, Fw, Fh); if (C) lx.drawImage(o.cim, C[0], C[1], C[2], C[3], o.clx, o.cly, C[2], C[3]); lx.globalCompositeOperation = 'source-over'; lx.globalAlpha = 1; lx.restore();
  // water off him: streams from his undersides breaking into drops (and the claw's), glints where his upper surfaces are wet
  if (out) { krKsStreams(lp, o.x0, o.top, flow, wet, tt, st, P, dt, 0); if (C) krKsStreams(clp, o.clx, o.cly, flow, wet, tt, st, P, dt, 1000);
    lx.fillStyle = '#ffffff'; for (const g of lp.glints) { const x = o.x0 + g[0], y = o.top + g[1]; if (y >= krWy(x) - 1) continue; const v = Math.sin(tt * g[3] + g[2]); if (v < .86) continue;
      lx.globalAlpha = Math.min(1, (v - .86) * 9) * (.35 + .65 * wet); lx.fillRect(x, y, 1, 1); if (v > .97 && wet > .5) { lx.fillRect(x - 1, y, 1, 1); lx.fillRect(x + 1, y, 1, 1); } } lx.globalAlpha = 1; }
  // white water hugging him where he breaks the surface; at each side it curls off along the swell
  let prev = false; const xa = o.x0 - 1, xb = o.x0 + Fw + 1, px = (x, y, c) => { lx.fillStyle = c; lx.fillRect(x, y, 1, 1); };
  for (let x = xa; x <= xb; x++) { const y = krWy(x), on = x < xb && krOn(S, x, y);
    if (on) { const h = (x * 37 + Math.floor(tt * 7 + x * .37)) % 5; if (h !== 4 || Math.sin(tt * 2.6 + x * .45) > 0) px(x, y, h < 3 ? '#f2feff' : '#bfe4f2'); if (Math.sin(tt * 1.9 + x * .31) > .75) px(x, y - 1, '#ffffff'); if (Math.sin(tt * 5.3 + x * .9) > .1) px(x, y - 1, h ? '#ffffff' : '#dff4ff'); if (Math.sin(tt * 3.7 + x * 1.7) > .82) px(x, y - 2, '#e8f8ff');
      if ((x + Math.floor(tt * 6)) % 3) px(x, y + 1, '#a8d4ec'); }
    if (on !== prev) { const d = on ? -1 : 1, xe = on ? x : x - 1, L = 3 + Math.round(1.5 + 1.5 * Math.sin(tt * 4 + x * .7));
      for (let k = 1; k <= L; k++) { const X1 = xe + d * k, Y1 = krWy(X1); lx.globalAlpha = 1 - k / (L + 1); px(X1, Y1 - (k < 2 ? 1 : 0), '#f2feff'); if (k & 1) px(X1, Y1 + 1, '#bfe4f2'); } lx.globalAlpha = 1; }
    prev = on; }
  // the drops, spray, streams and splats
  for (const q of P) { if (q.t < 0) continue; const x = Math.round(q.x), y = Math.round(q.y);
    if (q.k === 3) { lx.globalAlpha = 1 - q.t / q.l; lx.fillStyle = '#e8f8ff'; if (q.t < .1) { lx.fillRect(x - 1, y - 1, 1, 1); lx.fillRect(x + 1, y - 1, 1, 1); lx.fillRect(x, y, 1, 1); if (q.s > 1) lx.fillRect(x, y - 2, 1, 1); }
      else { const r = 1 + Math.min(q.s > 1 ? 3 : 2, Math.floor((q.t - .1) * 12)); lx.fillStyle = '#bfe4f2'; lx.fillRect(x - r, y, 1, 1); lx.fillRect(x + r, y, 1, 1); } continue; }
    if (q.k === 4) { const X1 = o.x0 + q.x, Y1 = o.top + q.ry; lx.globalAlpha = .45; lx.fillStyle = '#9cc8e8'; lx.fillRect(X1, Y1 - 2, 1, 1); lx.globalAlpha = .9; lx.fillStyle = '#7fb0de'; lx.fillRect(X1, Y1 - 1, 1, 1); lx.globalAlpha = 1; lx.fillStyle = '#ffffff'; lx.fillRect(X1, Y1, 1, q.s); continue; }
    if (q.k === 1) { lx.globalAlpha = .55 * (1 - q.t / q.l); lx.fillStyle = '#e8f6ff'; lx.fillRect(x, y, 1, 1); continue; }
    lx.globalAlpha = 1; if (q.k === 2) { const h = q.vy > 90 ? 3 : q.vy > 40 ? 2 : 1, w = q.s || 1; lx.fillStyle = '#7fb0de'; lx.fillRect(x, y - h + 1, w, h); lx.fillStyle = '#ffffff'; lx.fillRect(x, y, 1, 1); continue; }
    const s = q.s || 1, h = s + (Math.abs(q.vy) > 70 ? 1 : 0); lx.fillStyle = '#ffffff'; lx.fillRect(x, y, s, h); if (s > 1) { lx.fillStyle = '#9fcbe6'; lx.fillRect(x + 1, y + h - 1, 1, 1); } }
  lx.globalAlpha = 1;
  krKsRing(o.cx + o.sw, hw * .86, tt, false, ra); }
function krClose(A, dt, t) { const T = A.t, tt = t / 1000, W = cam.lw, H = cam.lh, m = WL.me, kp = A.ph === 'koral' ? T : A.ph === 'close' ? KRN.T.koral + 1.5 + T : -1;
  const gl = kp < 0 ? 0 : ramp(kp, 0, 2.2), up = kp < 0 ? 0 : ease(ramp(kp, 3.6, 8.0));   // his glow from below | how far out of the water he has risen
  const rk = A.ph === 'close' ? ease(ramp(T, KRN.T.reach[0], KRN.T.reach[0] + KRN.T.reach[1])) : -1;   // he lifts his claw and comes a little nearer (0 .. 1)
  cam.x = 3200 - (W >> 1); cam.y = 1700 - (H >> 1); if (!KRA.sea3) seaWater(t * .5, 0); lx.fillStyle = `rgba(4,3,14,${((KRA.sea3 ? .62 : .7) - .22 * gl).toFixed(3)})`; lx.fillRect(0, 0, W, H);
  const cx = W >> 1, cy = Math.round(H * (LAND ? .7 : .6)), ky = Math.round(H * (LAND ? .5 : .36)); krWaveSet(ky, cx, 61, t, KRA.ks && KRA.ks.mo || 0);   // (the swell his rings ride; krKoralSea sets it again for him) (8 Dec: sideways the screen is short and the black bars eat its top: you and his waterline lower, so his crown clears the bar)
  // 1  THE WATER GLOWS PURPLE FROM BELOW, BULGES; rings spread from it
  const gy0 = ky + Math.round(44 * (1 - ease(ramp(kp, 2.5, 7))));   // (the light is down where he is, and comes up with him)
  if (gl > 0 && KRA.sea3) { const q = glass3(cx, ky, 10), V = [[90, 42, 184], [164, 104, 244], [236, 214, 255]]; if (q) { P3.light(q[0], q[1], 14, 130 * gl, 5, gl); P3.mark('pool', q[0], q[1], 34 + 50 * gl, {k: 1, a: .55 * gl, s: .3, c: V, g: 1, reach: 20}); for (let i = 0; i < 4; i++) { const u = (kp - .5 - i * .7) / 2.8; if (u >= 0) P3.mark('ripple', q[0], q[1], 16 + (u % 1) * 100, {k: .9, a: (1 - u % 1) * gl, s: i * .21, c: V, g: 1, reach: 20}); }
      if (Math.random() < .3 * gl) { const a = Math.random() * TAU2, r = 80 * Math.random(); P3.part(q[0] + Math.cos(a) * r, q[1] + Math.sin(a) * r, 11, {abs: 1, vy: 14 + Math.random() * 16, l: 1.2, s: 1, c: V[1 + (Math.random() * 2 | 0)], em: 1}); } } }
  else if (gl > 0) { lights([[cam.x + cx, cam.y + gy0 + 6, 84 * gl, '150,70,255', .55 * gl, 3], [cam.x + cx, cam.y + gy0 + 4, 30 * gl, '230,190,255', .5 * gl, 4]], t);
    const bul = gl * (1 - up), br = 14 + 36 * gl; if (bul > .02) { lx.fillStyle = `rgba(150,110,230,${(.22 * bul).toFixed(3)})`; lx.beginPath(); lx.ellipse(cx, ky, br, br * .42, 0, 0, 7); lx.fill();
      lx.fillStyle = `rgba(215,195,255,${(.3 * bul).toFixed(3)})`; lx.beginPath(); lx.ellipse(cx, ky - Math.round(3 * bul), br * .5, br * .17, 0, 0, 7); lx.fill(); krRipple(cx, ky - Math.round(2 * bul), br * .7, '#e8dcff', .6 * bul, true); }
    for (let i = 0; i < 4; i++) { const u = (kp - .5 - i * .7) / 2.8; if (u < 0) continue; const v = u % 1; krRipple(cx, ky, 14 + v * 88, '#d8c8ff', (1 - v) * .65 * gl * (kp < 9 ? 1 : .5), true); } }
  // 2  PRINCE KORAL (2 Dec, his note: "make him also fade in when coming up from the ocean, right now he just appears underwater"): far down first, a faint dark
  //    shape in the glow, never popping in (faded in from nothing), clearer and brighter as he comes up; then he breaks the surface slowly: above the line
  //    drawn, under it carried on through the water (krSub); water pours off him, foam and splashes at the line (krKoralSea); a gentle sway once up
  const reach = rk > .2, KK = krKoral(reach ? 'lift' : 'idle'), im = KK && KK.im, F = KK && KK.F;   // (3 Dec: his drawn art; the claw lifted = the 'lift' frame)
  let KO = null;
  if (im && F && kp > .6) { const wl = ky + (rk > 0 ? Math.round(rk * 9) : 0), /* (2 Dec, his note: he "move[s] slightly closer towards the player": a few px nearer, the water line with him) */ fin = ease(ramp(kp, .6, 4.2)), clear = ramp(kp, 1.2, 5.2), deep = Math.round((1 - ease(ramp(kp, .6, 4.0))) * 22);
    const sw = Math.round(Math.sin(tt * .9) * 1.4 * up), bob = Math.round(Math.sin(tt * 1.3) * 1.5 * up), sink = Math.round((1 - up) * (F.h + 8)) + 4 + deep, top = Math.round(wl - F.gy + sink + 2 + bob), x0 = Math.round(cx - F.ax + sw - (reach ? 8 * rk : 0)), sx = 0;   /* (3 Dec: his drawn art stands on its feet, and the lifted claw reaches high and to his side: 12 px lower than the stack sat and a few px over while it is up, so the claw stays on screen) */
    KO = {x0, top, sw};
    const RD = Math.round(lerp(150, 46, up) / 8) * 8;   // (how deep the water still shows him: far down at first, the part still under once he is up)
    /* (2 Dec, his note: "Koral's claw extending gets way too big and long. just make him lift his claw and move slightly closer towards the player then the blink
       happens") HIS CLAW, LIFTED: (3 Dec) the 'lift' frame of his drawn art, and he comes a few px nearer (the water line with him) */
    // far down a dark shape, nearer his colours coming through; out of the water: the swell, white water, the splash, water pouring off him (krKoralSea)
    krKoralSea({im, sx, F, x0, top, wl, cx, sw, up, RD, subs: [[fin * (1 - clear) * .75, 'rgba(14,10,40,.82)'], [fin * clear * .85, 'rgba(26,52,104,.5)']], pour: up < 1 ? 1 : Math.max(0, 1 - (kp - 8) / 1.8), t, dt, key: KK.key}, KRA.ks || (KRA.ks = {}));
    const fy = top + F.gy, fx = x0 + F.ax, eyes = KK.eyes.map(e => [cam.x + fx + e[0], cam.y + fy + e[1]]), g = KK.gem || [0, -40], gem = [cam.x + fx + g[0], cam.y + fy + g[1]];
    lights([...eyes.filter(p => p[1] - cam.y < krWy(Math.round(p[0] - cam.x))).map((p, i) => [p[0], p[1], 9, '255,140,255', .9 * up, 10 + i]), [gem[0], gem[1], 22, '190,110,255', .8 * Math.max(up, fin * .4), 12], [cam.x + cx, cam.y + wl, 70, '140,70,255', .45 * gl, 13]], t); }
  // 3  YOU, lying flat on your back on the water among her wreckage, limp (krLie)
  krDebrisDraw(t, cy);
  const sk = m && PEOPLE[m.i] && SP[PEOPLE[m.i].skin], dset = sk && sk.front, me = dset ? krLie(dset, cx, cy, t) : null;
  // 4  AS HE COMES NEARER (2 Dec, his note): his shadow and his purple glow creep over you a little (nothing comes down at you); then your eyes close
  if (reach && KO && me) { const sh = clamp((rk - .2) / .8, 0, 1); if (sh > 0) { lx.fillStyle = `rgba(4,2,16,${(.32 * sh).toFixed(3)})`; lx.beginPath(); lx.ellipse(me.x, Math.round(me.y - 6 + 4 * sh), 14 + 12 * sh, (14 + 12 * sh) * .42, 0, 0, 7); lx.fill(); }
    lights([[cam.x + me.x, cam.y + me.y - 4, 18 + 16 * rk, '160,80,255', .32 * rk, 14]], t); }
  // rain, the red at the edges with the heartbeat, the fade
  lx.fillStyle = 'rgba(200,215,255,.3)'; if (!KRA.sea3) for (let i = 0; i < 40; i++) { const h = (i * 7919) % 997, x = ((h * 13 + tt * 40) % (W + 20)) - 10, y = ((h * 31 + tt * 200) % (H + 20)) - 10; lx.fillRect(Math.round(x), Math.round(y), 1, 3); }
  const sb = A.beat != null ? T - A.beat : 9, pulse = sb < .14 ? 1 : sb < .3 ? .5 : sb > .21 && sb < .36 ? .8 : 0, red = (A.ph === 'dark' ? .35 + .45 * ramp(T, 0, KRN.T.dark) : A.ph === 'koral' ? .8 * (1 - ramp(T, 0, 3)) : 0);
  if (red > 0) { const vg = lx.createRadialGradient(W / 2, H / 2, H * .18, W / 2, H / 2, H * .72); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, `rgba(${Math.round(120 + 90 * pulse)},0,10,${(red * (.55 + .4 * pulse)).toFixed(3)})`); lx.fillStyle = vg; lx.fillRect(0, 0, W, H); }
  vignette(.5 + (rk > 0 ? .25 * rk : 0));
  if (gl > 0) { lx.fillStyle = `rgba(120,50,200,${(.1 * gl).toFixed(3)})`; lx.fillRect(0, 0, W, H); }
  const dim = A.ph === 'dark' ? (T < 1.2 ? 1 - T / 1.2 : .25 * ramp(T, 3, KRN.T.dark) * (.7 + .3 * Math.sin(T * 2))) : 0; if (dim > 0) { lx.fillStyle = `rgba(5,3,10,${dim.toFixed(3)})`; lx.fillRect(0, 0, W, H); }
  if (A.ph === 'close') { const L0 = KRN.T.lids, LT = KRN.T.close;   // THE EYES: slow, from the top and the bottom, one flutter half open again, then black
    krLids(ease(ramp(T, L0, L0 + LT)) * (1 - .4 * Math.sin(Math.PI * ramp(T, L0 + .9, L0 + 2.0))) + (T > L0 + LT ? 1 : 0), W, H); } }
/* ---------- (2 Dec, his note: "make the player be laying down flat floating on the water") YOU, LYING ON YOUR BACK ON THE WATER: your own front picture turned
   a quarter on the pixel grid (head to the left, nothing smoothed), EYES CLOSED (the outfit's blink frame), made once (krLieArt): how far in from your outline each pixel is, and from that pictures
   of you as the water covers more of your edges. Every frame a swell runs along you a column at a time: where it is high the water covers more of you
   (your feet and hands first, your face last), a line of foam along where it lies, the rest of you seen through the water; ripples round you. ---------- */
function krLieArt(dset) { const fr = dset.frames[0][1]; if (KRA.lie && KRA.lie.fr === fr) return KRA.lie;   /* (2 Dec, his note: "the players eyes should be closed": the outfit's own blink frame, eyes shut, turned) */ const w = fr.width, h = fr.height, W = h, H = w;
  const c = mk(W, H), x = c.getContext('2d', {willReadFrequently: true}); x.imageSmoothingEnabled = false; x.setTransform(0, -1, 1, 0, 0, H); x.drawImage(fr, 0, 0); x.setTransform(1, 0, 0, 1, 0, 0);
  const d = x.getImageData(0, 0, W, H).data, n = W * H, dist = new Uint8Array(n), q = []; for (let i = 0; i < n; i++) if (d[i * 4 + 3] > 60) dist[i] = 99; else q.push(i);
  for (let y = 0; y < H; y++) for (let x0 = 0; x0 < W; x0++) if ((y === 0 || x0 === 0 || y === H - 1 || x0 === W - 1) && dist[y * W + x0]) { dist[y * W + x0] = 1; }
  for (let qi = 0; qi < q.length; qi++) { const i = q[qi], d0 = dist[i] === 99 ? 0 : dist[i], px = i % W, py = (i / W) | 0;
    for (const j of [px > 0 ? i - 1 : -1, px < W - 1 ? i + 1 : -1, py > 0 ? i - W : -1, py < H - 1 ? i + W : -1]) if (j >= 0 && dist[j] === 99) { dist[j] = d0 + 1; q.push(j); } }
  const LV = 5, dry = [], foam = [], sub = mk(W, H), sg = sub.getContext('2d');
  for (let L = 0; L < LV; L++) { const a = mk(W, H), ag = a.getContext('2d'), fo = mk(W, H), fg = fo.getContext('2d'), ia = ag.createImageData(W, H), ib = fg.createImageData(W, H);
    for (let i = 0; i < n; i++) { if (!dist[i] || dist[i] === 99 && false) continue; if (dist[i] > L) for (let k = 0; k < 4; k++) ia.data[i * 4 + k] = d[i * 4 + k];
      if (L && dist[i] === L + 1) { const hs = ((i * 2654435761) >>> 0) % 7; if (hs < 4) { ib.data[i * 4] = 232; ib.data[i * 4 + 1] = 248; ib.data[i * 4 + 2] = 255; ib.data[i * 4 + 3] = 220; } } }
    ag.putImageData(ia, 0, 0); fg.putImageData(ib, 0, 0); dry.push(a); foam.push(fo); }
  sg.drawImage(c, 0, 0); sg.globalCompositeOperation = 'source-atop'; sg.fillStyle = 'rgba(24,64,112,.62)'; sg.fillRect(0, 0, W, H);
  const ring = []; for (let i = 0; i < n; i++) if (!dist[i]) { const px = i % W, py = (i / W) | 0; if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => { const X0 = px + a, Y0 = py + b; return X0 >= 0 && Y0 >= 0 && X0 < W && Y0 < H && dist[Y0 * W + X0]; })) ring.push([px, py]); }
  return KRA.lie = {fr, W, H, dry, foam, sub, ring, head: Math.round(W * .55)}; }
function krLie(dset, cx, cy, t) { const A = krLieArt(dset), tt = t / 1000, sw = seaSwellH(cam.x + cx, cam.y + cy, t * .5, true), bob = Math.round(sw * 1.4) + ((tt % 3.4) < 1.6 ? 0 : 1), x0 = cx - (A.W >> 1), y0 = cy - (A.H >> 1) + bob;
  lx.globalAlpha = .7; lx.drawImage(A.sub, x0, y0 + 1); lx.globalAlpha = 1;   // all of you, seen through the water
  for (let i = 0; i < A.W; i++) { const head = i < A.head, s = .55 + 1.0 * Math.sin(tt * 1.5 - i * .21) + (head ? -.45 : .1), lev = clamp(Math.round(s), 0, head ? 1 : 2);   // the swell along you
    lx.drawImage(A.dry[lev], i, 0, 1, A.H, x0 + i, y0, 1, A.H); if (((Math.floor(tt * 6) + i) & 3) !== 0) lx.drawImage(A.foam[lev], i, 0, 1, A.H, x0 + i, y0, 1, A.H); }
  lx.fillStyle = 'rgba(224,244,255,.75)'; const ph = Math.floor(tt * 5); for (let k = 0; k < A.ring.length; k++) { if ((k + ph) % 3) continue; const r = A.ring[k]; lx.fillRect(x0 + r[0], y0 + r[1], 1, 1); }   // the water lapping round your edges
  krRipple(cx, y0 + (A.H >> 1) + 1, (A.W >> 1) + 5 + ((tt * 3) % 4), '#cfe8ff', .35);
  return {x: cx, y: y0 + (A.H >> 1)}; }
const krDebWet = im => { let c = KRA.debW; if (c && c.of === im) return c; c = mk(im.width, im.height); const x = c.getContext('2d'); x.drawImage(im, 0, 0); x.globalCompositeOperation = 'source-atop'; x.fillStyle = 'rgba(14,40,80,.35)'; x.fillRect(0, 0, c.width, c.height); c.of = im; return KRA.debW = c; };   // the same pieces, wet (made once)
// her wreckage on the swell: each piece rides the wave where it floats, drifts a little and turns a little, wet at its edges, foam round it
function krDebrisDraw(t, cy) { const tt = t / 1000, im = IMG['kr/deb'], R = KRA.J.debris, W = cam.lw, cx = W >> 1, sc = W / 200;
  if (KRA.sea3) { KRA.deb.forEach((d, i) => { const q = glass3(cx + d.x * sc + Math.sin(tt * .13 * d.sp + d.ph) * 6 + d.vx * (t - (KRA.d0 || t)) / 1000 * .5, cy + d.y + Math.sin(tt * .1 + d.ph * 2) * 2, 10); if (!q) return; const M_ = [['wplank', 3.5], ['wraft', 5], ['wmast', 4], ['wbarrel', 2.5], ['crate', -6], ['wrope', 0], ['wlamp', -5], ['whull', -7]][Math.max(0, d.k) % 8];
      P3.prop(M_[0], q[0], q[1], SEA3F.wave(q[0], q[1]) + M_[1], {abs: 1, a: d.ph * 1.7 + tt * .04 * d.sp, rol: Math.sin(tt * d.sp * 2 + d.ph) * .08, pit: Math.sin(tt * d.sp * 1.6 + d.ph * 2) * .06, key: 'deb' + i}); }); return; }
  for (const d of KRA.deb) { const x = Math.round(cx + d.x * sc + Math.sin(tt * .13 * d.sp + d.ph) * 6 + d.vx * (t - (KRA.d0 || t)) / 1000 * .5), y = Math.round(cy + d.y + Math.sin(tt * .1 + d.ph * 2) * 2), b = Math.round(seaSwellH(cam.x + x, cam.y + y, t * .5, true) * 1.6), a = Math.sin(tt * d.sp + d.ph) * .06;
    const r = R && im && d.k >= 0 ? R[d.k] : null, w = r ? r[2] : 16, h = r ? r[3] : 4;
    lx.fillStyle = 'rgba(4,10,30,.35)'; lx.beginPath(); lx.ellipse(x, y + b + Math.round(h * .3), w * .55, Math.max(2, h * .3), 0, 0, 7); lx.fill();   // its shadow in the water
    lx.save(); lx.translate(x, y + b); lx.rotate(a);
    if (r) lx.drawImage(im, r[0], r[1], w, h, -(w >> 1), -(h >> 1), w, h); else { lx.fillStyle = '#1a1430'; lx.fillRect(-9, -3, 18, 5); lx.fillStyle = '#8a5a32'; lx.fillRect(-8, -2, 16, 3); lx.fillStyle = '#b07a48'; lx.fillRect(-8, -2, 16, 1); }
    if (r) { const sy = 2 * (h >> 1) - Math.max(1, Math.round(h * .22)); lx.drawImage(krDebWet(im), r[0], r[1] + sy, w, h - sy, -(w >> 1), sy - (h >> 1), w, h - sy); }   // the sea washing over its near edge (23 Dec: only over the wood itself, it was a box on the dark water)
    lx.restore();
    lx.fillStyle = 'rgba(232,246,255,.6)'; for (let k = 0; k < 10; k++) { if ((k + Math.floor(tt * 4 + d.ph)) % 3 === 0) continue; const an = k / 10 * TAU2 + tt * .3; lx.fillRect(Math.round(x + Math.cos(an) * (w * .5 + 2)), Math.round(y + b + Math.sin(an) * (h * .5 + 2) * .7 + 1), 1, 1); } } }
// THE EYELIDS: black from the top and the bottom, their edges curved like a lid (k 0 = open, 1 = shut)
function krLids(k, W, H) { k = clamp(k, 0, 1); if (k <= 0) return; lx.fillStyle = '#05030a'; const half = H / 2, top = half * k, bot = H - half * k, sag = H * .12 * (1 - k);
  lx.beginPath(); lx.moveTo(0, 0); lx.lineTo(W, 0); lx.lineTo(W, top - sag); lx.quadraticCurveTo(W / 2, top + sag * 1.6, 0, top - sag); lx.closePath(); lx.fill();
  lx.beginPath(); lx.moveTo(0, H); lx.lineTo(W, H); lx.lineTo(W, bot + sag); lx.quadraticCurveTo(W / 2, bot - sag * 1.6, 0, bot + sag); lx.closePath(); lx.fill();
  if (k >= .999) lx.fillRect(0, 0, W, H); }

/* ================= WASHED UP (pq 9) ================= */
function krWakeStart() { const A = KRA.A, m = WL.me, I = OC.J.isles.key; A.ph = 'W'; A.t = 0; sayOff(); hallBars(true); KRA.hush = false; seaRough(null); if (A.view0) krView(A.view0); krTidy();
  KRA.mast = null; KRA.tilt = 0; KRA.sink = 0; KRA.arms.length = 0; KRA.cracks.length = 0; KRA.parts.length = 0; $('#phone').classList.add('krCut');   // (the bars stay too: no buttons over the closed eyes; krEnd takes both away when you are up)
  try { localStorage.setItem('m2_kr_seen', '1'); } catch (e) {} KRA.seen = true;
  const go = s => { if (s != null) pqSet(s); OC.sail = false; OC.hop = OC.dock = null; OC.boat = OC.mine; seaMoorBoat(0, OC.mine); const sp = I.spots.wake; m.x = I.x + sp[0]; m.y = I.y + sp[1]; m.dir = 'front'; m.path = []; m.todo = null; m.walk = false; OC.camOk = false; krFleet(); isleArt(I); netMove(); };
  go(null); if (krS() === 8 && !KRA.pend) { KRA.pend = true; krOp('krSeen').then(r => { KRA.pend = false; go(r.s); }, e => { KRA.pend = false; wlSay(e.message, 'bad'); }); }
  seaMusic('calm'); sfx('kr_wake'); }
function krWakeTick(A, m, dt) { if (A.t > KRN.T.wake && !A.up) { A.up = true; const I = OC.J.isles.key; seaFound(I); krEnd(); } }
function krWakeOver(A) { if (!A || A.ph !== 'W') return; const k = 1 - ease(ramp(A.t, .6, 2.6)) * (1 - .3 * Math.sin(Math.PI * ramp(A.t, 1.2, 1.9))); krLids(A.t < .6 ? 1 : k, cam.lw, cam.lh); }
function krLying(out, m, A) { if (!A || A.ph !== 'W') return; const sk = PEOPLE[m.i] && SP[PEOPLE[m.i].skin], dset = sk && sk.front; if (!dset) return;
  out.push({img: SEA_BLANK, x: 0, y: 0, base: m.y, after() { const fr = dset.frames[0][A.t < 2.2 ? 1 : 0]; lx.save(); lx.translate(X(m.x), Y(m.y) - 4); lx.rotate(-Math.PI / 2); lx.drawImage(fr, -(dset.h >> 1), -(dset.w >> 1)); lx.restore(); }}); }

/* ================= PETE ================= */
const krKey = () => OC.J && OC.J.isles.key;
const krOnKey = m => { const I = krKey(); return !!I && m.x > I.x - 20 && m.x < I.x + I.w + 20 && m.y > I.y - 40 && m.y < I.y + I.h + 30; };
const krPeteAt = () => { const I = krKey(), p = KRA.L && I.spots.watch ? (kr3() ? [322, 322] : I.spots.watch) : I.spots.pete; /* (3D: out on his jetty beside her, so he is in the picture when he speaks, sideways too) */ return [I.x + p[0], I.y + p[1]]; };
function krPeople(m, t) { if (!KRA.P || krS() < 9 || !krOnKey(m)) return []; if (!KRA.pOk) { petArt(); return []; } const P = krPeteAt(), dx = m.x - P[0], dy = m.y - P[1], T = KRA.talk;
  return [{e: KRA.npc, name: 'pete', dir: KRA.L ? 'right' : Math.hypot(dx, dy) < 80 ? dirFrom(dx, dy) : 'front', x: P[0], y: P[1] - (T ? Math.round(Math.abs(Math.sin(t / 170)) * 1) : 0), sortY: P[1], t, phase: 900, walk: false}]; }
function krTalk() { const m = WL.me, now = performance.now(); if (KRA.talk || now < KRA.coolT || krS() < 9 || (KRA.A)) return; const P = krPeteAt(); m.dir = dirFrom(P[0] - m.x, P[1] - m.y); m.path = []; m.todo = null; m.walk = false;
  const first = krS() === 9, A2 = krS() >= 11 ? PETE_DONE : PETE_AGAIN, L = first ? PETE_FIRST : A2[Math.floor(Math.random() * A2.length)];
  KRA.talk = {L, i: 0, end() { if (first) krOp('krPete').then(r => { pqSet(r.s); krShopOpen(); }, e => wlSay(e.message, 'bad')); else krShopOpen(); }}; sfx('pip'); sayLine(L[0], 'pete'); }
function krTalkNext() { const T = KRA.talk; if (!T) return; if (sayTyping()) { sayFinish(); return; } if (++T.i < T.L.length) { sfx('pip'); sayLine(T.L[T.i], 'pete'); return; } const e = T.end; krHush(); if (e) e(); }
function krHush() { KRA.talk = null; KRA.coolT = performance.now() + 700; sayOff(); }
function krWalkUp(m, J) { if (!KRA.pOk || KRA.talk || KRA.L || OC.sail || seaBusy() || KRA.A || krS() < 9 || !J || !krOnKey(m)) return false; const jl = Math.hypot(J.x, J.y); if (jl < .3) return false;
  const P = krPeteAt(), dx = P[0] - m.x, dy = P[1] - m.y, d = Math.hypot(dx, dy); if (d < 22 && d > 0 && (J.x * dx + J.y * dy) / (jl * d) > .55) { krTalk(); return !!KRA.talk; } return false; }

/* ---------- PETE'S CAMPFIRE (his note: "make the fire animated that is in front of Pete's hut"): the painted flames on the fire prop are put out once (made
   embers, krFireFix) and living ones drawn over its stones: tongues that flicker and lick up, a white-hot core, embers rising (capped), a thin wisp of smoke
   on the wind, a warm flickering glow on the sand and on Pete (krOver, after everything), a soft crackle when you are near ---------- */
const KRF = {emb: [], smk: [], et: 0, st: 0, ct: 0, at: null};
SFX.kr_crackle = () => { const n = 1 + Math.floor(Math.random() * 3); for (let i = 0; i < n; i++) { krH(.06, {vol: .03 + Math.random() * .03, bp: 1800 + Math.random() * 2000, at: i * (.03 + Math.random() * .08), att: .006}); } };   // (7 Dec: softer, no clicks; only used without bossfx.js)
// (QA 2 Dec) the fire ring is drawn clean in tools/make_pete.py (whole stones, an ash bed, no painted flames): the flames stand on its bed's middle (isle.fire)
function krFireAt() { const I = krKey(), A = OC.isle && OC.isle.key; if (!I || !A || !A.ok || !KRA.low) return null; const q = KRA.low.find(o => o.k === 'fire'); if (!q) return null; const f = I.fire || [25, 15];
  return {x: I.x + q.x + f[0], y: I.y + q.y + f[1], base: I.y + q.base}; }
/* (QA 2 Dec, the QA helper: "the two barrels next to the fire drew half-transparent while the player stood beside them: on short props the fade looks like a
   ghost blob") the Key's short props (the fire ring, barrels, crates, the sign, the salvage pile, rocks, ferns) are drawn here, sorted by their feet like
   everything, and never fade; sea.js keeps the tall ones (KR_TALL: palms, the shack, the fish rack), which fade only when you are behind them */
const KR_TALL = {palm: 1, palm2: 1, shack: 1, rack: 1};
function krLowObjs(out) { const I = krKey(), A = OC.isle && OC.isle.key, im = IMG['pete/props'], R = KRA.P && KRA.P.props; if (!I || !A || !A.ok || !im || !R || !KRA.low) return;
  if (!(I.x - 40 < cam.x + cam.lw && I.x + I.w + 40 > cam.x && I.y - 60 < cam.y + cam.lh && I.y + I.h + 40 > cam.y)) return; const C = KRA.lowC || (KRA.lowC = {});
  for (const q of KRA.low) { const k = q.k + (q.flip ? 'f' : ''), c = C[k] || (C[k] = seaCut(im, R[q.k], q.flip)), x = I.x + q.x, y = I.y + q.y;
    out.push({img: c, x, y, base: I.y + q.base}); } }
function krFireTick(m, dt) { const F = krFireAt(); KRF.at = F; if (!F || !m || m.loc !== SEA) return; const near = Math.hypot(m.x - F.x, m.y - F.y);
  if (near > 420) { KRF.emb.length = 0; KRF.smk.length = 0; return; }
  KRF.et -= dt; if (KRF.et <= 0 && KRF.emb.length < 14) { KRF.et = krRnd(.15, .4); KRF.emb.push({x: F.x + krRnd(-4, 4), y: F.y - 6, vx: krRnd(-4, 4), vy: -krRnd(14, 26), t: 0, l: krRnd(1, 1.8)}); }
  KRF.st -= dt; if (KRF.st <= 0 && KRF.smk.length < 10) { KRF.st = krRnd(.35, .6); KRF.smk.push({x: F.x + krRnd(-2, 2), y: F.y - 14, t: 0, l: krRnd(2.2, 3), ph: Math.random() * 6}); }
  const w = (typeof NV !== 'undefined' && NV.wind) ? NV.wind : {x: 8, y: -3};
  for (let i = KRF.emb.length - 1; i >= 0; i--) { const q = KRF.emb[i]; q.t += dt; q.x += (q.vx + w.x * .4) * dt + Math.sin(q.t * 7 + i) * .15; q.y += q.vy * dt; if (q.t > q.l) KRF.emb.splice(i, 1); }
  for (let i = KRF.smk.length - 1; i >= 0; i--) { const q = KRF.smk[i]; q.t += dt; q.x += (w.x * .5 * Math.min(1, q.t) + Math.sin(q.t * 1.6 + q.ph) * 3) * dt; q.y -= 9 * dt; if (q.t > q.l) KRF.smk.splice(i, 1); }
  if (window.bossFx && bossFx.fireLoop) { bossFx.fireLoop('campfire', near < 140 && !OC.sail && scene === scenes.town ? Math.pow(1 - near / 140, 1.4) * .75 : 0, .2); }   // (7 Dec: the shared soft fire sound, bossfx.js: a roar, swells, soft crackles, louder as you come near)
  else if (near < 110 && !OC.sail && scene === scenes.town) { KRF.ct -= dt; if (KRF.ct <= 0) { KRF.ct = krRnd(.18, .7); sfx('kr_crackle'); } } }
// the flames: columns of chunky pixels, each column's height flickering at its own pace (stepped, ten times a second), tongues breaking off at the top
function krFireObj(out, t) { const F = KRF.at; if (!F || F.x < cam.x - 40 || F.x > cam.x + cam.lw + 40 || F.y < cam.y - 60 || F.y > cam.y + cam.lh + 40) return;
  out.push({img: SEA_BLANK, x: 0, y: 0, base: F.base + .02, after() { const tt = t / 1000, fr = Math.floor(tt * 10), cx = X(F.x), by = Y(F.y);
    for (let i = -8; i <= 8; i++) { const ai = Math.abs(i), h0 = 20 - ai * 2.2, n = Math.sin(fr * 1.37 + i * 2.1) * .5 + Math.sin(fr * .71 - i * 1.3) * .35, h = Math.max(1, Math.round(h0 * (.78 + .22 * n))); if (h0 <= 0) continue;
      for (let j = 0; j < h; j++) { const u = j / h, core = ai <= 2 && u < .45, col = core ? '#fff6c8' : u < .35 ? '#ffd25e' : u < .7 ? '#ff9a3a' : j === h - 1 ? '#c8321e' : '#e8501e'; lx.fillStyle = col; lx.fillRect(cx + i, by - j, 1, 1); }
      if ((fr + i * 3) % 5 === 0 && ai < 5) { lx.fillStyle = '#ff9a3a'; lx.fillRect(cx + i, by - h - 2 - ((fr + i) % 3), 1, 1); } }   // a tongue breaking off
    lx.fillStyle = '#ffd25e'; for (const q of KRF.emb) { const u = q.t / q.l; lx.fillStyle = u < .4 ? '#fff2a8' : u < .75 ? '#ffb43a' : '#c8501e'; if (u > .8 && Math.floor(tt * 12 + q.x) % 2) continue; lx.fillRect(X(q.x), Y(q.y), 1, 1); }
    for (const q of KRF.smk) { const u = q.t / q.l, r = 1 + Math.round(u * 2); lx.globalAlpha = .35 * (1 - u); lx.fillStyle = u < .3 ? '#8e94aa' : '#6a6e80'; lx.fillRect(X(q.x) - (r >> 1), Y(q.y) - (r >> 1), r, r); } lx.globalAlpha = 1; }}); }
function krFireGlow(t) { const F = KRF.at; if (!F || F.x < cam.x - 80 || F.x > cam.x + cam.lw + 80 || F.y < cam.y - 80 || F.y > cam.y + cam.lh + 80) return; const f = Math.sin(t / 90) * .5 + Math.sin(t / 53) * .3;
  lights([[F.x, F.y - 6, 52 + f * 4, '255,150,60', .26 + f * .05, 71], [F.x, F.y - 4, 14 + f * 2, '255,220,140', .22, 72]], t); }

/* ---------- HER SCRAPS on the Key's shore and in its shallows (tools/make_pete.py SCRAPS): flat ones are drawn under anyone standing on them; the ones in the
   water have their under-water rows already thinned out in the picture, and here foam laps along their water line in step with the shore's own lapping
   (sea.js seaLapK: the same eight frames): it comes in close and bright, runs back out and thins ---------- */
const KR_FLAT = {plank: 1, planks2: 1, nailed: 1, rope: 1, hoop: 1, rail: 1, stack: 1, mast: 1};
const KR_LAPO = [3, 2, 1, 0, 0, 1, 2, 3], KR_LAPB = [0, 0, 1, 1, 1, 0, 0, 0];
function krScrapObjs(out, t) { const I = krKey(), J = I && I.scraps, im = IMG['pete/scraps'], R = KRA.P && KRA.P.scraps; if (!J || !R || krS() < 9) return;
  if (!(I.x - 40 < cam.x + cam.lw && I.x + I.w + 40 > cam.x && I.y - 40 < cam.y + cam.lh && I.y + I.h + 40 > cam.y)) return;
  if (!im) { if (!KRA.scrAsk) { KRA.scrAsk = 1; load('pete/scraps', 'assets/pete/scraps.png').catch(() => { KRA.scrAsk = 0; }); } return; }
  const lk = typeof seaLapK === 'function' ? seaLapK(t) : 0;
  for (const q of J) { const r = R[q.k]; if (!r) continue; const x = I.x + q.x, y = I.y + q.y, flat = KR_FLAT[q.k];
    out.push({img: SEA_BLANK, x: 0, y: 0, base: flat ? y + Math.min(4, r[3] >> 2) : I.y + q.base, after() { const sx = X(x), sy = Y(y); lx.drawImage(im, r[0], r[1], r[2], r[3], sx, sy, r[2], r[3]);
      if (q.wy != null) krScrapFoam(sx, sy + q.wy, q.wx, lk, t, q.x); }}); } }
function krScrapFoam(sx, wy, wx, lk, t, seed) { const o = KR_LAPO[lk], br = KR_LAPB[lk], x0 = sx + wx[0], x1 = sx + wx[1];
  for (let x = x0 - 1 - o; x <= x1 + 1 + o; x++) { const h = ((x * 73) ^ (seed * 151) ^ (lk * 29)) & 7, edge = x < x0 + 2 || x > x1 - 2;
    if (!br && h >= 4) continue; lx.fillStyle = br || edge ? '#f2fdff' : '#c8f2ee'; lx.fillRect(x, wy + (edge ? 0 : 1) + (x < x0 || x > x1 ? -1 : 0), 1, 1); }
  if (o) { lx.fillStyle = 'rgba(200,242,238,.7)'; for (let x = x0 - o; x <= x1 + o; x += 2) if (((x * 31) ^ lk) & 1) lx.fillRect(x, wy + 2 + o, 1, 1); } }

/* ---------- PETE'S SHOP: the game's own panel ---------- */
const KR_K = '#1a1430';
const KR_ICON = {harpoon: pxIcon(['..............KK', '.............KWK', '............KWK.', '...........KWK..', '..........KWK...', 'KKKK.....KWK....', 'KBBBKKKKKWK.....', 'KBbbBBBBKK......', 'KKKKbbbK........', '...KbbK.........', '...KKK..........'], {K: KR_K, W: '#e8e2cf', B: '#8a5a32', b: '#5c3a22'}),
  guns: pxIcon(['..KKKKKKKKKKK...', '.KGGGGGGGGGGGK..', 'KGgggggggggggGKK', 'KGgggggggggggGKW', '.KGGGGGGGGGGGK..', '..KKKKKKKKKKK...', '...KBBK..KBBK...', '...KbbK..KbbK...', '....KK....KK....'], {K: KR_K, G: '#5a5a6e', g: '#34344a', W: '#ffd25e', B: '#8a5a32', b: '#5c3a22'}),
  ram: pxIcon(['.......KK.......', '......KWWK......', '.....KWGGWK.....', '....KWGGGGWK....', '...KWGGGGGGWK...', '..KKKKKKKKKKKK..', '..KBBBBBBBBBBK..', '..KbbbbbbbbbbK..', '..KKKKKKKKKKKK..'], {K: KR_K, W: '#cfd4e0', G: '#7a8094', B: '#8a5a32', b: '#5c3a22'}),
  copper: pxIcon(['KKKKKKKKKKKKKK', 'KCCCKCCCKCCCKK', 'KCccKCccKCccKK', 'KKKKKKKKKKKKKK', 'KcCCKcCCKcCCKK', 'KcccKcccKcccKK', '.KKKKKKKKKKKK.'], {K: KR_K, C: '#e8a060', c: '#b06a34'}),
  hull: pxIcon(['................', 'KKKKKKKKKKKKKKKK', 'KBBBBBBBBBBBBBBK', 'KbbbbbbbbbbbbbbK', '.KBBBBBBBBBBBBK.', '..KbbbbbbbbbbK..', '...KKKKKKKKKK...'], {K: KR_K, B: '#8a5a32', b: '#5c3a22'}),
  deck: pxIcon(['..........KKKK..', '..........KBBK..', 'KKKKKKKKKKKBBKKK', 'KWWWWWWWWWWWWWWK', 'KBBBBBBBBBBBBBBK', '.KbbbbbbbbbbbbK.', '..KKKKKKKKKKKK..'], {K: KR_K, B: '#8a5a32', b: '#5c3a22', W: '#c8925a'}),
  rig: pxIcon(['.......K........', '......KWK.......', '.....KWWWK......', '....KWWWWWK.....', '...KWWWWWWWK....', '..KWWWWWWWWWK...', '.......K........', 'KKKKKKKKKKKKKKKK', '.KBBBBBBBBBBBBK.', '..KKKKKKKKKKKK..'], {K: KR_K, B: '#8a5a32', W: '#e8e2cf'}),
  spyglass: pxIcon(['.............KK.', '..........KKKWWK', '.......KKKGGGWWK', '....KKKGGGGGKKK.', '.KKKBBBGGKKK....', 'KWBBBBKKK.......', 'KWBBKK..........', '.KKK............'], {K: KR_K, W: '#e8e2cf', G: '#ffd25e', B: '#8a5a32'})};
(() => { const ref = $('#beerModal'), d = document.createElement('div'); d.className = 'modal big panel'; d.id = 'krShop';
  d.innerHTML = `<div class="mhead"><b>THE RECKONING</b><span class="wal" id="krHave"></span><button class="btn dark" id="krShopX">${typeof ic === 'function' ? ic('cross', 2, 'solo') : 'X'}</button></div><div id="krItems"></div>`;
  ref.parentNode.insertBefore(d, ref); d.querySelector('#krShopX').onclick = () => { d.classList.remove('on'); sfx('close'); };
  const st = document.createElement('style'); st.textContent = '#krShop{z-index:12}'
    + '#krItems .jrod .jimg{display:flex;align-items:center;justify-content:center}#krItems .jimg img{image-rendering:pixelated}#krItems .btn{min-width:92px;line-height:1.15}'
    + '#krItems .krLock{opacity:.45}#krItems .krGo{width:100%;margin-top:8px;font-size:14px;letter-spacing:2px}#krShop #krHave{font-size:14px}#phone.land#phone#phone #krShop{padding-top:0!important}'   // (sideways: the title plate at the very top, or the rows show over it as you scroll)
    + '#phone.krCut .rndBtn,#phone.krCut #pqBtn,#phone.krCut #fishRodBtn{display:none!important}';
  document.head.appendChild(st); })();
const krIconImg = (k, sc) => { const im = KR_ICON[k]; if (!im) return ''; if (!im._u) im._u = im.toDataURL(); return `<img src="${im._u}" width="${im.width * sc}" height="${im.height * sc}" alt="">`; };
function krShopOpen() { document.querySelectorAll('.modal.on').forEach(q => q.classList.remove('on')); krShopUI(); $('#krShop').classList.add('on'); sfx('pq_note'); }
function krShopUI() { const ci = typeof cryImg === 'function' ? cryImg(2) : '', wood = krWood(), iron = krIron(), S = KRA.sh, ready = KR_CORE.every(k => S[k]), gone = window.krLaunched();
  const wI = window.matIcon ? matIcon('wood') : '', iI = typeof nvImg === 'function' && typeof NV_PLATE !== 'undefined' ? nvImg(NV_PLATE, 2) : '';
  const cost = q => [`${ic('coin', 2)} ${q.coins.toLocaleString()}`, q.wood ? `${wI} ${q.wood}` : '', q.iron ? `${iI} ${q.iron}` : '', q.cry ? `${ci} ${q.cry}` : ''].filter(Boolean).map(t => `<span style="white-space:nowrap">${t}</span>`).join(' ');
  $('#krHave').innerHTML = `${wI} ${wood} &nbsp;${iI} ${iron}`;
  $('#krItems').innerHTML = KRN.yard.map(q => { const own = !!S[q.id], open = !q.need || !!S[q.need], can = open && coins >= q.coins && (!q.cry || krCry() >= q.cry) && (!q.wood || wood >= q.wood) && (!q.iron || iron >= q.iron);
    return `<div class="jrod${own ? ' on' : ''}${open || own ? '' : ' krLock'}"><div class="jimg">${krIconImg(q.id, 3)}</div><div class="jt"><b>${q.name}</b><div class="small">${own ? '' : cost(q)}</div></div>`
      + (own ? `<button class="btn" disabled>${ic('check', 2, 'solo')}</button>` : `<button class="btn go" data-k="${q.id}"${can ? '' : ' disabled'}>Build</button>`) + '</div>'; }).join('')
    + (gone ? '' : `<button class="btn go krGo" id="krGo"${ready && krS() === 10 ? '' : ' disabled'}>LAUNCH</button>`);
  for (const b of $('#krItems').querySelectorAll('button[data-k]')) b.onclick = () => krBuy(b.dataset.k, b);
  const g = $('#krGo'); if (g) g.onclick = () => { if (!g.disabled) krLaunchStart(); }; }
async function krBuy(id, b) { if (b.disabled) return; b.disabled = true; try { const r = await krOp('krBuild', {id}); KRA.sh = Object.assign({}, r && r.sh ? r.sh : KRA.sh, {[id]: 1}); if (r && r.iron != null && typeof NV !== 'undefined') NV.iron = r.iron | 0;
    krApply(); KRA.yb = null; KRA.ybump = 1; sfx('pq_knock'); setTimeout(() => sfx('pq_knock'), 170); setTimeout(() => sfx(id === 'guns' ? 'nv_load' : 'pq_knock'), 340); setTimeout(() => sfx('pq_creak'), 520);
    const I = krKey(); if (I && I.slip && typeof puffAt === 'function') for (let i = 0; i < 4; i++) puffAt(I.x + I.slip.x + krRnd(-40, 40), I.y + I.slip.y + krRnd(-40, 20), 5);
    const it = KRN.yard.find(q => q.id === id); wlSay(it.name + '!', 'good'); } catch (e) { wlSay(e.message, 'bad'); } paintCoins(); krShopUI(); }

/* ---------- THE RECKONING ON THE SLIP: Blight's ship's own stack (PQ.ship: she sails as that once launched) pointing down the screen, only as much of her as
   is built (baked once a stage, never a frame): nothing yet = the salvaged keel and her bare ribs; hull = planked up to her deck; deck = her deck, cabins, rails
   and bulwark; rig = masts, rigging and sails; and the fittings on her (copper below the waterline, guns at her ports, the iron ram on her stem, the harpoon
   on her bow, the spyglass up in her crow's nest). Behind her you are seen through her, the way a tall prop fades. ---------- */
const KR_YK = ['hull', 'deck', 'rig', 'guns', 'copper', 'ram', 'harpoon', 'spyglass'];
function krRibs(o, Z, z) { const d = o.getImageData(0, 0, Z, Z), p = d.data, A = i => p[i * 4 + 3] > 60, keep = new Uint8Array(Z * Z);
  for (let y = 1; y < Z - 1; y++) for (let x = 1; x < Z - 1; x++) { const i = y * Z + x; if (!A(i)) continue; const edge = !A(i - 1) || !A(i + 1) || !A(i - Z) || !A(i + Z);
    if ((z < 9 && Math.abs(x - Z / 2) < 3) || (edge && (y % 15 < 2 || z === 18 || z === 0))) keep[i] = 1; }   // her keel, a rib every 15 px of her, the line of her gunwale and her bilge
  for (let i = 0; i < Z * Z; i++) if (!keep[i]) p[i * 4 + 3] = 0; o.putImageData(d, 0, 0); }
/* (3 Dec, his call: the yard, its stages and the launch in her new part art, pirate.js SHP) her picture on the slip, bow down the slip (heading S):
   the hull stage: her hull layer with its deck open (the deck's planks gone dark, her ribs across it) | the deck stage: her hull layer whole | the masts
   stage: her rig layer on it | copper, ram, harpoon, guns, spyglass: drawn on as before, at her own geometry */
function krYardParts(S, key) { const F = SHP.F, D = STACK.pq_ship, W = F.W, H = F.H, h = Math.round(D.s * D.squash), SJ = (PQ.J && PQ.J.ship) || {}, c = mk(W, H), x = c.getContext('2d', {willReadFrequently: true}); x.imageSmoothingEnabled = false;
  x.drawImage(F.hull[0], 0, 0);
  if (!S.deck || S.copper) { const d = x.getImageData(0, 0, W, H), p = d.data, A = i => p[i * 4 + 3] > 0, nav = i => p[i * 4] === 1 && p[i * 4 + 1] === 3 && p[i * 4 + 2] === 46;
    if (!S.deck) for (let i = 0; i < W * H; i++) { if (!A(i) || nav(i)) continue; const r = p[i * 4], g = p[i * 4 + 1], b = p[i * 4 + 2]; if ((r * 30 + g * 59 + b * 11) / 100 < 140 || r - b < 50 || !(r >= g && g >= b)) continue;
      const rib = Math.floor(i / W) % 14 < 2; p[i * 4] = rib ? 122 : 58; p[i * 4 + 1] = rib ? 78 : 36; p[i * 4 + 2] = rib ? 42 : 22; }   // (no deck yet: her inside, dark, her ribs across it)
    if (S.copper) for (let X0 = 0; X0 < W; X0++) { let n = 0; for (let Y0 = H - 1; Y0 >= 0 && n < 9; Y0--) { const i = Y0 * W + X0; if (!A(i)) { if (n) break; continue; } n++; if (nav(i)) continue;
      p[i * 4] = Math.round(p[i * 4] * .4 + 214 * .6); p[i * 4 + 1] = Math.round(p[i * 4 + 1] * .4 + 118 * .6); p[i * 4 + 2] = Math.round(p[i * 4 + 2] * .4 + 54 * .6); } }   // (her copper sheathing, her bottom)
    x.putImageData(d, 0, 0); }
  if (S.rig) x.drawImage(F.rig[0], 0, 0);
  let top = H; { const d = x.getImageData(0, 0, W, H).data; for (let Y0 = 0; Y0 < H && top === H; Y0++) for (let X0 = (W >> 1) - 30; X0 < (W >> 1) + 30; X0++) if (d[(Y0 * W + X0) * 4 + 3]) { top = Y0; break; } }
  const cx = W >> 1, gy = H - 2 - Math.round(h / 2), K = '#01032e', bow = (SJ.bow || 118) * D.squash, px = (X0, Y0, col) => { x.fillStyle = col; x.fillRect(Math.round(X0), Math.round(Y0), 1, 1); };
  if (S.ram) { const ty = gy + bow - 3; for (let k = 0; k < 6; k++) { const w = 5 - Math.floor(k * .8); for (let i = -w; i <= w; i++) px(cx + i, ty + k, Math.abs(i) === w || k === 5 ? K : k < 2 ? '#cfd4e0' : '#7a8094'); } }
  if (S.harpoon) { const hy = gy + bow * .72 - (SJ.fdeck || 30); for (let k = -2; k <= 2; k++) for (let j = 0; j < 3; j++) px(cx + k, hy + j, Math.abs(k) === 2 || j === 2 ? K : '#5c3a22');
    for (let k = 3; k < 12; k++) px(cx, hy + k, k > 9 ? '#e8e2cf' : '#9aa2b8'); px(cx - 1, hy + 10, '#e8e2cf'); px(cx + 1, hy + 10, '#e8e2cf'); }
  if (S.guns && typeof NV !== 'undefined' && NV.J && NV.J.guns) for (const G of NV.J.guns.at) for (const sd of [-1, 1]) { const gx = cx + sd * (G.x + 2), gyy = gy + G.y * D.squash - G.z;
    for (let k = 0; k < 4; k++) { px(gx + sd * k, gyy, K); px(gx + sd * k, gyy + 1, k === 3 ? K : '#3a3a52'); } px(gx + sd * 3, gyy - 1, K); }
  if (S.spyglass && S.rig && top < H) { const ty = top + 6; for (let k = -1; k <= 2; k++) px(cx + k + 3, ty, '#ffd25e'); px(cx + 2, ty - 1, K); px(cx + 6, ty, '#ffffff'); }
  return {key, c, gy, W, H, parts: 1}; }
function krYardBake() { const S = KRA.sh, P8 = typeof SHP !== 'undefined' && SHP.on && S.hull, key = KR_YK.map(k => S[k] ? 1 : 0).join('') + (P8 && SHP.F ? 'p' : ''); if (KRA.yb && KRA.yb.key === key) return KRA.yb;
  if (P8) { if (SHP.F) return KRA.yb = krYardParts(S, key); shpLoad(); }   // (3 Dec: the new 16-direction part art, fetched here at the yard; her stack stands in for the moment it takes)
  const D = STACK.pq_ship, im = IMG['stack/pq_ship']; if (!D || !im || !D.len) return null; const Z = D.s, h = Math.round(Z * D.squash), SJ = (PQ.J && PQ.J.ship) || {}, dk = SJ.deck || 22;
  const rows = S.rig ? [0, 1, 2] : S.deck ? [0, 1] : [0], n = Math.max(...rows.map(r => D.len[r])), W = Z + 4, H = h + n + 4, c = mk(W, H), x = c.getContext('2d', {willReadFrequently: true}); x.imageSmoothingEnabled = false;
  const one = mk(Z, Z), o = one.getContext('2d', {willReadFrequently: true}); o.imageSmoothingEnabled = false;
  for (const r of rows) for (let z = 0; z < D.len[r]; z++) { if (r === 0 && !S.hull && z > 18) break; if (r === 0 && S.hull && !S.deck && z > dk) break;
    const band = D.b0[r] + Math.floor(z / D.cols); o.clearRect(0, 0, Z, Z); o.drawImage(im, (z % D.cols) * Z, band * Z, Z, Z, 0, 0, Z, Z);
    if (r === 0 && !S.hull) krRibs(o, Z, z);
    if (r === 0 && S.copper && z < 11) { o.globalCompositeOperation = 'source-atop'; o.fillStyle = z < 9 ? 'rgba(214,118,54,.62)' : 'rgba(240,170,96,.55)'; o.fillRect(0, 0, Z, Z); o.globalCompositeOperation = 'source-over'; }
    x.drawImage(one, 0, 0, Z, Z, 2, H - 2 - h - z, Z, h); }
  const d = x.getImageData(0, 0, W, H), p = d.data, A = (X0, Y0) => X0 >= 0 && Y0 >= 0 && X0 < W && Y0 < H && p[(Y0 * W + X0) * 4 + 3] >= 60, edge = []; let top = H;   // one navy line round her
  for (let Y0 = 0; Y0 < H; Y0++) for (let X0 = 0; X0 < W; X0++) { if (A(X0, Y0)) { if (Y0 < top && Math.abs(X0 - W / 2) < 30) top = Y0; continue; } if (A(X0 + 1, Y0) || A(X0 - 1, Y0) || A(X0, Y0 + 1) || A(X0, Y0 - 1)) edge.push((Y0 * W + X0) * 4); }
  for (const i of edge) { p[i] = 1; p[i + 1] = 3; p[i + 2] = 46; p[i + 3] = 255; } x.putImageData(d, 0, 0);
  const cx = W >> 1, gy = H - 2 - Math.round(h / 2), K = '#01032e', bow = (SJ.bow || 118) * D.squash, px = (X0, Y0, col) => { x.fillStyle = col; x.fillRect(Math.round(X0), Math.round(Y0), 1, 1); };
  if (S.ram) { const ty = gy + bow - 3; for (let k = 0; k < 6; k++) { const w = 5 - Math.floor(k * .8); for (let i = -w; i <= w; i++) px(cx + i, ty + k, Math.abs(i) === w || k === 5 ? K : k < 2 ? '#cfd4e0' : '#7a8094'); } }
  if (S.harpoon) { const hy = gy + bow * .72 - (SJ.fdeck || 30); for (let k = -2; k <= 2; k++) for (let j = 0; j < 3; j++) px(cx + k, hy + j, Math.abs(k) === 2 || j === 2 ? K : '#5c3a22');
    for (let k = 3; k < 12; k++) px(cx, hy + k, k > 9 ? '#e8e2cf' : '#9aa2b8'); px(cx - 1, hy + 10, '#e8e2cf'); px(cx + 1, hy + 10, '#e8e2cf'); }
  if (S.guns && typeof NV !== 'undefined' && NV.J && NV.J.guns) for (const G of NV.J.guns.at) for (const sd of [-1, 1]) { const gx = cx + sd * (G.x + 2), gyy = gy + G.y * D.squash - G.z;
    for (let k = 0; k < 4; k++) { px(gx + sd * k, gyy, K); px(gx + sd * k, gyy + 1, k === 3 ? K : '#3a3a52'); } px(gx + sd * 3, gyy - 1, K); }
  if (S.spyglass && S.rig && top < H) { const ty = top + 6; for (let k = -1; k <= 2; k++) px(cx + k + 3, ty, '#ffd25e'); px(cx + 2, ty - 1, K); px(cx + 6, ty, '#ffffff'); }
  return KRA.yb = {key, c, gy, W, H}; }
function krYardObj(out, m, dt, t) { const I = krKey(); if (!I || !I.slip || krS() < 9 || (KRA.l && !KRA.L) || krS() >= 11 && !KRA.L || (KRA.A && KRA.A.ph !== 'W')) return;
  const L = KRA.L, x = I.x + I.slip.x, y = L ? L.y : I.y + I.slip.y; if (x + 170 < cam.x || x - 170 > cam.x + cam.lw || y + 110 < cam.y || y - 280 > cam.y + cam.lh) return;
  if (!IMG['stack/pq_ship']) { if (window.pqArt) pqArt(); return; } const F = krYardBake(); if (!F) return; const ox = F.W >> 1, top = y - F.gy + 6;
  const hid = !L && !OC.sail && m.y < y && m.y > top + 8 && Math.abs(m.x - x) < ((VES.blight && VES.blight.hw) || 51) + 6; KRA.ya = clamp((KRA.ya == null ? 1 : KRA.ya) + (hid ? -1 : 1) * dt * 4, .45, 1);
  if (KRA.ybump) KRA.ybump = Math.max(0, KRA.ybump - dt * 2.5);
  out.push({img: SEA_BLANK, x: 0, y: 0, base: y, after() { const b = (L ? L.bob || 0 : 0) + (KRA.ybump ? Math.round(Math.sin(KRA.ybump * 18) * KRA.ybump * 1.5) : 0); if (KRA.ya < 1) lx.globalAlpha = KRA.ya;
    const X0 = Math.round(X(x) - ox), Y0 = Math.round(Y(y) - F.gy + b), u = L ? ramp(L.t, KRN.launch.creak, KRN.launch.creak + KRN.launch.slide) : 0;
    if (L && u > .25 && typeof seaDitherRows === 'function') { const wy = Math.round(Y(Math.max(L.y0 + 46, y + 40))) + 2;   // (3 Dec: where she meets the sea: what is under it fades out in dithered rows, not a pasted-on hull)
      lx.save(); lx.beginPath(); lx.rect(X0 - 2, Y0, F.W + 4, wy - Y0); seaDitherRows(X0 - 2, F.W + 4, wy, [14, 11, 8, 5, 3, 1]); lx.clip(); lx.drawImage(F.c, X0, Y0); lx.restore(); }
    else lx.drawImage(F.c, X0, Y0);
    lx.globalAlpha = 1; if (L && F.parts && KRA.sh.rig && typeof shpFlag === 'function' && SHP.F) { const at = SHP.F.flag[0]; shpFlag(X0 + at[0], Y0 + at[1], 0, t); }   // (her flag: hoisted for her launch)
    if (L) krLaunchFx(L, x, y, t); }}); }

/* ---------- THE LAUNCH (pq 10 -> 11): the chocks knocked out, she creaks, slides down the slip stern last, her bow into the sea in a burst of white, she rides
   down the swell, settles; Pete watches from the beach and says it. Letterboxed, the camera on her. ---------- */
function krLaunchStart() { if (KRA.L || krS() !== 10 || !KR_CORE.every(k => KRA.sh[k])) return; document.querySelectorAll('.modal.on').forEach(q => q.classList.remove('on'));
  const I = krKey(), sl = I.slip; if (typeof pqBerthFit === 'function') pqBerthFit(); const q = OC.moors[KRA.big], m = WL.me; m.path = []; m.todo = null; m.walk = false; if (KRA.talk) krHush();
  KRA.L = {t: 0, x: I.x + sl.x, y0: I.y + sl.y, y1: q ? q.y : I.y + sl.y + 116, y: I.y + sl.y, bob: 0, k: 0, i: -1}; hallBars(true); $('#phone').classList.add('krCut'); KRA.hush = true; if (typeof music === 'function') music(null); sfx('pq_creak'); }
function krLaunchTick(dt) { const L = KRA.L; if (!L) return; L.t += dt; const T = KRN.launch, t = L.t, t1 = T.creak, t2 = t1 + T.slide;
  for (const [at, k] of [[.25, 1], [.7, 2], [1.15, 3]]) if (t > at && L.k < k) { L.k = k; sfx('pq_knock'); KRA.shk = Math.max(KRA.shk || 0, .8); }   // the chocks knocked out
  if (t > 1.3 && !L.c2) { L.c2 = 1; sfx('kr_creak'); }
  const u = ramp(t, t1, t2), e = u < .55 ? .5 * (u / .55) ** 2 : .5 + .5 * (1 - (1 - (u - .55) / .45) ** 2); L.y = lerp(L.y0, L.y1, e);
  if (u > 0 && !L.go) { L.go = 1; sfx('kr_rise'); }
  if (u > .32 && !L.s1) { L.s1 = 1; sfx('kr_burst'); sfx('kr_pour'); KRA.shk = Math.max(KRA.shk || 0, 2.2); krSplash(L.x, L.y + 64, 46, 1); for (let i = 0; i < 3; i++) seaStamp('ring', L.x + krRnd(-20, 20), L.y + 64 + krRnd(-4, 4), 0, 0, .9); }
  if (u > .8 && !L.s2) { L.s2 = 1; sfx('kr_down'); KRA.shk = Math.max(KRA.shk || 0, 1.6); krSplash(L.x - 40, L.y, 30, 1); krSplash(L.x + 40, L.y, 30, 1); for (let i = 0; i < 4; i++) seaStamp('ring', L.x + krRnd(-50, 50), L.y + krRnd(-8, 8), 0, 0, .9); }
  L.bob = t < t2 ? 0 : Math.round(Math.sin((t - t2) * 4.2) * 3 * Math.exp(-(t - t2) * 1.1));
  if (u > .3 && u < 1 && Math.random() < dt * 30) krSplash(L.x + krRnd(-45, 45), Math.max(L.y0 + 50, L.y + krRnd(30, 64)), 2);
  if (t > t2 + T.settle && L.i < 0) { L.i = 0; sayLine(PETE_LAUNCH[0], 'pete'); sfx('pip'); }
  krPartsTick(dt); KRA.shk = Math.max(0, (KRA.shk || 0) - dt * 2.4); OC.shx = Math.round((Math.random() * 2 - 1) * KRA.shk); OC.shy = Math.round((Math.random() * 2 - 1) * KRA.shk * .7); }
function krLaunchFx(L, x, y, t) { if (L.t < KRN.launch.creak) return; const u = ramp(L.t, KRN.launch.creak, KRN.launch.creak + KRN.launch.slide), wy = Y(Math.max(L.y0 + 46, y + 40)), tt = t / 1000;   // the white water where she meets the sea
  if (u <= .25 || u >= 1.4) return; lx.fillStyle = '#f2fdff'; for (let i = 0; i < 26; i++) { const a = i / 26 * Math.PI, r = 48 + Math.sin(tt * 7 + i) * 3; if ((i + Math.floor(tt * 10)) % 3 === 0) continue; lx.fillRect(Math.round(X(x) + Math.cos(a) * r), Math.round(wy + Math.sin(a) * r * .32), 2, 1); } }
function krLaunchNext() { const L = KRA.L; if (!L || L.i < 0) return; if (sayTyping()) { sayFinish(); return; } if (++L.i < PETE_LAUNCH.length) { sfx('pip'); sayLine(PETE_LAUNCH[L.i], 'pete'); return; } krLaunchEnd(); }
function krLaunchEnd() { sayOff(); hallBars(false); $('#phone').classList.remove('krCut'); KRA.L = null; KRA.l = 1; KRA.hush = false; OC.shx = OC.shy = 0;
  const done = s => { if (s != null) pqSet(s); krFleet(); krMoorShip(); krNvSt(); if (typeof seaMusic === 'function') seaMusic('calm'); itemGot(KR_SHIP.toUpperCase(), KR_ICON.rig, '255,210,94'); };
  krOp('krLaunch').then(r => done(r.s), e => { KRA.l = 0; wlSay(e.message, 'bad'); }); }

/* ================= THE FRAME, AND THE GAME'S OWN FUNCTIONS WRAPPED ================= */
function krWrap() { if (krWrap.done || typeof SEH === 'undefined') return; krWrap.done = true;
  { const fr = SEH.frame; SEH.frame = (m, people, dt, t, H) => { const f0 = performance.now(), A = KRA.A; let hits; KRA.cdt = Math.min(.05, dt || .016);
      try { krWatch(m, dt, t); krTick(m, dt, t); krLaunchTick(dt); krBfx(); } catch (e) { console.error(e); }
      if (A && (A.ph === 'dark' || A.ph === 'koral' || A.ph === 'close')) { try { krCloseDraw(dt, t); } catch (e) { console.error(e); } hits = new Map(); }
      else { try { const x = krPeople(m, t); if (x.length) people = people.concat(x); if (A && A.ph === 'W') { const me = people.find(p => p.e === m); if (me) { me.alpha = 0; me.noShadow = true; } } } catch (e) { console.error(e); }
        hits = fr(m, people, dt, t, H); try { krOver(m, dt, t); krWakeOver(KRA.A); } catch (e) { console.error(e); } if (KRA.A) hits = new Map(); }
      if (KRA.A) { const C = KRA.cost, d = performance.now() - f0; C.n++; C.ms += d; C.max = Math.max(C.max, d); } return hits; }; }
  { const se = window.seaExtra; window.seaExtra = (out, m, dt, t, onScr) => { if (se) se(out, m, dt, t, onScr); try { krObjs(out, m, dt, t); } catch (e) { console.error(e); } }; }
  { const sc = window.seaCam; window.seaCam = (fx, fy, m) => { const A = KRA.A, B = krShip(), L = KRA.L; if (L) return [L.x - 30, lerp(L.y0, L.y, .7) - (LAND ? 52 : 70)]; if (A && B && A.ph !== 'W') { if (A.cam) return A.cam;   // (batch 6: the rematch says where to look) (8 Dec: the launch sideways, a short screen: a little lower, so more of her shows as she slides)
        return krShipCam(A, B, A.ph === 'rise' ? (LAND ? .48 : .3) * ease(ramp(A.t, 0, 2.5)) : A.ph === 'rage' ? .1 : 0); } return sc ? sc(fx, fy, m) : null; }; }   // (3 Dec, his call: on her, krShipCam)
  { const eh = window.seaEnterHook; window.seaEnterHook = () => { if (eh) eh(); try { if (KRA.A) krEnd(); if (KRA.L) krLaunchEnd(); krFleet(); if (KRA.dinghy && krS() >= 9) seaMoorBoat(KRA.moor, KRA.dinghy); if (krS() >= 11 && PQ.ship && OC.fleet.includes(PQ.ship)) krMoorShip(); krNvSt(); } catch (e) { console.error(e); } }; }   // (pirate.js ties her up at the cove each time you come out: The Reckoning lives at the Key)
  { const jb = window.jwBusy; window.jwBusy = () => (jb ? jb() : false) || !!KRA.A; }
  { const sf = stackFrame; stackFrame = function (name, row, ai, tint) { if (name === 'pq_ship' && KRA.mast && row === (VES.blight.rig || 2)) return SEA_BLANK; return sf.apply(this, arguments); }; }
  { const sh = seaHull; seaHull = function (B) { const P = sh.apply(this, arguments); if (P && KRA.A && B === krShip()) { P.p = clamp(P.p + (KRA.tilt || 0) + Math.round(KRA.rock || 0), -7, 7); P.bob += KRA.sink || 0; } return P; }; }
  { const bs = boatStep; boatStep = function (m, dt) { const A = KRA.A, B = OC.boat; if (A && B === krShip() && A.ph !== 'W') { B.v *= Math.exp(-dt * 2.2); B.av = 0; const c = Math.cos(B.a), s = Math.sin(B.a); if (A.ph !== 'wrap') seaSlide(B, ves(B), c * B.v * dt, s * B.v * dt); m.x = B.x; m.y = B.y; m.walk = false; m.path = []; m.todo = null; OC.tgt = null; return; } return bs.apply(this, arguments); }; }
  { const mp = seaMusPick; seaMusPick = function (dt) { if (KRA.hush || (KRA.A && KRA.A.ph !== 'W')) { if (MUS.want) music(null); return; } if (krS() === 8 && krInShip() && WL.me && krFogK(WL.me) > .6) { if (MUS.want) music(null); KRA.dr = (KRA.dr || 0) - dt; if (KRA.dr <= 0) { KRA.dr = 4.4; sfx('kr_drone'); } return; } return mp.apply(this, arguments); }; }
  if (VES.blight) { const ov = VES.blight.over; VES.blight.over = (B, bob, t) => { if (ov) ov(B, bob, t); if (KRA.A && B === krShip()) try { krDeckDraw(B, bob, t); } catch (e) { console.error(e); } }; }
  { const wa = walletApply; walletApply = function (w) { wa(w); if (KRA.A && KRA.fdm && typeof NV !== 'undefined') NV.dm = KRA.fdm; }; }
  { const tp = SEH.tap; SEH.tap = (e, m, x, y) => { const A = KRA.A; if (KRA.L) { krLaunchNext(); return true; }
      if (A) { if (A.ph === 'fight' || ((A.ph === 'rage' || A.ph === 'grab') && !A.skip)) return tp(e, m, x, y);   // her deck: a tap walks you (naval.js nrTap)
        if (A.ph === 'koral' && A.said) krCloseNext(); else if (A.skip && A.ph !== 'W' && A.ph !== 'close') krWakeStart(); return true; }
      if (KRA.talk) { krTalkNext(); return true; }
      if (KRA.pOk && krS() >= 9 && !OC.sail && !seaBusy() && krOnKey(m)) { const P = krPeteAt(); if (Math.abs(x - P[0]) < 12 && y > P[1] - 40 && y < P[1] + 5) { wlGo(m, P[0], P[1] + 14, krTalk); return true; }
        const I = krKey(); if (I.slip && krS() >= 10 && !window.krLaunched() && Math.abs(x - I.x - I.slip.x) < 50 && y > I.y + I.slip.y - 150 && y < I.y + I.slip.y + 40) { wlGo(m, P[0], P[1] + 14, krTalk); return true; } }   // (tap her on the slip: to Pete)
      return tp(e, m, x, y); }; }
  { const jy = SEH.joy; SEH.joy = (m, J) => { try { if (KRA.A || KRA.L) return true; if (krWalkUp(m, J)) return true; } catch (e) { console.error(e); } return jy ? jy(m, J) : false; }; }
  { const ws = wlStep; wlStep = function (e, dt) { if (e === WL.me && e.loc === SEA && (KRA.talk || KRA.L || (KRA.A && KRA.A.ph === 'W'))) { e.walk = false; e.path = []; return; } return ws(e, dt); }; }
  { const jv = joyVec; joyVec = function () { const m = WL.me; return m && m.loc === SEA && scene === scenes.town && (KRA.A || KRA.L || KRA.talk) ? null : jv(); }; }   // (and while Pete talks: the stick walked you off mid-sentence, a tap already did not)
  if (typeof seaFishCtx === 'function') { const fc = seaFishCtx; seaFishCtx = function (m) { return KRA.talk ? OC.fz = null : fc(m); }; }   // (no rod in the middle of his talk: the line went out over his words)
  if (typeof seaMarks === 'function') { const sm = seaMarks; seaMarks = function () { if (!KRA.A && !KRA.L) sm.apply(this, arguments); }; }   // (no way-finding marks over the fight, the films or the launch)
  { const q = quiet; quiet = function (now) { const m = WL.me; if (m && m.loc === SEA && scene === scenes.town && (KRA.A || KRA.talk || KRA.parts.length)) return false; return q(now); }; }
  { const ps = pqSet; pqSet = function (s, h) { ps(s, h); try { krFleet(); } catch (e) {} }; } }
// watching: the fog's pictures fetched as you sail toward it; the trigger; the roughness and the music near the wall
function krWatch(m, dt, t) { if (!KRA.J) return; const s = krS(), B = krShip(), ship = B && krInShip(); try { krFireTick(m, dt); } catch (e) { console.error(e); }
  if (!KRA.A && s === 8 && ship) { const k = krFogK(m); if (k > .1) krArt(); if (k > .7) krHeadArt(); else if (k < .4 && KH.ld && KH.ok) krHeadFree(); if (k > 0) { seaRough(Math.max(.2, k)); KRA.rSet = true; } else if (KRA.rSet) { seaRough(null); KRA.rSet = false; }
    const q = OC.moors[PQ.moor.cove]; if (B.y < KRN.trig && Math.sin(B.a) < -.2 && !(q && Math.hypot(B.x - q.x, B.y - q.y) < KRN.cove) && !OC.cut && !seaBusy() && t > (KRA.noT || 0)) krStart(); }
  else if (KRA.rSet && !KRA.A) { seaRough(null); KRA.rSet = false; }
  if (s >= 9 && krOnKey(m) && !KRA.pOk) petArt(); }
// THE WALL as a thing in the scene (sorted by its foot: her masts, the arms and the head stand in front of it); it rolls back north as the head rises
function krWallObj(out, m, t) { const k = (KRA.A && KRA.A.ph !== 'W' ? 1 : krS() >= 8 ? krFogK(m) * (krS() === 8 ? 1 : .55) : 0) * (window.fogWallK ? fogWallK(m) : 1); if (k <= 0) return; const H = KRA.A && KRA.A.head;   // (batch 6: fog.js thins it where its own fog is, and once the fog has parted)   (3 Dec: this const H was inside the comment, so H was the global and the wall's base came out NaN: a NaN in the sort scrambled the sea's draw order, the ship's hull drew over you at her wheel)
  const foot = Math.min(KRN.wall + Math.sin(t / 2100) * 10, H ? lerp(KRN.wall, H.y - 50, ease(Math.min(1, H.rise * 1.4))) : 1e9);
  /* (4 Dec QA) the wall stays NORTH of Dead Calm Cove: over the cove (and her mooring on its north shore) its foot is lifted clear of her rig, easing
     back down over 160 px each side (drawn in 2 px strips there, so the fog's own puffy foot just curves up; elsewhere the old full-width tiles) */
  const cl = krCoveLift(), mid = cl(cam.x + cam.lw / 2);
  out.push({img: SEA_BLANK, x: 0, y: 0, base: foot - mid, after() { const fy = Y(foot); if (fy < -60) return; const a = Math.min(1, k * 1.4), bent = cl(cam.x) > 0 || cl(cam.x + cam.lw) > 0 || mid > 0;
    for (const [L, lift] of [[0, 70], [1, 0]]) { const im = krFogTex(L), off = ((cam.x * (L ? 1 : .7) + t / (L ? 55 : 120)) % 512 + 512) % 512, top = fy - im.height + 18 - lift;
      lx.globalAlpha = a * (L ? .95 : .8); lx.fillStyle = L ? '#1c1830' : '#24203a';
      if (bent) { const o = Math.round(off); for (let sx = 0; sx < cam.lw; sx += 2) { const tp = top - Math.round(cl(cam.x + sx)), s0 = ((sx + o) % 512 + 512) % 512, w = Math.min(2, 512 - s0);
          if (tp > 0) lx.fillRect(sx, 0, 2, tp + 2); lx.drawImage(im, s0, 0, w, im.height, sx, tp, w, im.height); if (w < 2) lx.drawImage(im, 0, 0, 1, im.height, sx + 1, tp, 1, im.height); } continue; }
      if (top > 0) lx.fillRect(0, 0, cam.lw, top + 2); for (let x = -off; x < cam.lw; x += 512) lx.drawImage(im, Math.round(x), top); }
    lx.globalAlpha = 1; if (KRA.flash > 0) { lx.fillStyle = `rgba(200,190,255,${(.3 * KRA.flash).toFixed(3)})`; lx.fillRect(0, 0, cam.lw, Math.max(0, fy)); } }}); }
// how far the wall's foot is lifted at sea x (0 away from the cove): enough that the cove's north mooring and her rig stay clear of it
function krCoveLift() { const I = typeof pqIsle === 'function' ? pqIsle('cove') : null; if (!I) return () => 0; const q = typeof PQ !== 'undefined' && PQ.moor && OC.moors[PQ.moor.cove];
  const top = Math.min(I.y, q ? q.y : I.y) - 190, lift = Math.max(0, KRN.wall - top), x0 = I.x - 40, x1 = I.x + I.w + 40, R = 160;
  return x => { const d = x < x0 ? x0 - x : x > x1 ? x - x1 : 0; if (d >= R) return 0; const u = d / R; return lift * (1 - u * u * (3 - 2 * u)); }; }
window.krWallA = () => { try { const m = WL.me; return KRA.A && KRA.A.ph !== 'W' ? 1 : krS() >= 8 && m ? krFogK(m) * (krS() === 8 ? 1 : .55) : 0; } catch (e) { return 0; } };   // (sea.js seaFog: the north edge's own fog bank is not drawn under the wall)
function krDarkObj(out, m) { const k = KRA.A && KRA.A.ph !== 'W' ? 1 : krS() >= 8 ? krFogK(m) * (krS() === 8 ? 1 : .55) : 0; if (k <= 0) return;   // the sea goes dark: drawn first, under the ship, the arms and the head
  out.push({img: SEA_BLANK, x: 0, y: 0, base: -2e9, after() { lx.fillStyle = `rgba(6,4,22,${(.4 * k).toFixed(3)})`; lx.fillRect(0, 0, cam.lw, cam.lh); }}); }
function krObjs(out, m, dt, t) { krDarkObj(out, m); krWallObj(out, m, t); krLowObjs(out); krFireObj(out, t); krScrapObjs(out, t); krYardObj(out, m, dt, t); if (KRA.L) out.push({img: SEA_BLANK, x: 0, y: 0, base: KRA.L.y + 1, after() { krPartsDraw(); }}); const A = KRA.A, B = krShip(); if (!A || !B || A.ph === 'W') { if (A && A.ph === 'W') krLying(out, m, A); return; } const V = ves(B), now = t / 1000;
  for (const a of KRA.arms) { const P = krCurve(a, now); krArmObjs(out, a, B, V, P); }
  for (const w of A.wraps) { if (w.reach <= 0) continue; const P = krCoil(w, B, V, now); const fake = {by: B.y, hurt: 0, ph: w.ph}; krArmObjs(out, fake, B, V, P); }
  krHeadObj(out, A, B); krMastObj(out, B);
  for (const b of KRA.balls) out.push({img: SEA_BLANK, x: 0, y: 0, base: b.y + .5, after() { const x = X(b.x), y = Y(b.y), zy = Y(b.y - b.z); lx.globalAlpha = .35; lx.fillStyle = '#061430'; lx.fillRect(x - 1, y, 3, 1); lx.globalAlpha = 1;
    lx.fillStyle = NV_K; lx.fillRect(x - 1, zy - 1, 3, 3); lx.fillStyle = '#3a3a52'; lx.fillRect(x, zy, 1, 1); lx.fillStyle = '#8a8aa6'; lx.fillRect(x - 1, zy - 1, 1, 1); }});
  if (KRA.path) out.push({img: SEA_BLANK, x: 0, y: 0, base: 1e9 - 1, after() { krAimDraw(t); }});
  out.push({img: SEA_BLANK, x: 0, y: 0, base: B.y - .25, after() { krCracksDraw(B); }});
  out.push({img: SEA_BLANK, x: 0, y: 0, base: B.y + 1, after() { krPartsDraw(); }}); }
setInterval(() => { if (KRA.A && (scene !== scenes.town || !WL.me || WL.me.loc !== SEA)) krEnd(); if (KRA.L && (scene !== scenes.town || !WL.me || WL.me.loc !== SEA)) krLaunchEnd(); if (KRA.talk && (scene !== scenes.town || !WL.me || WL.me.loc !== SEA || !krOnKey(WL.me))) krHush(); }, 400);
window.krCost = () => { const C = KRA.cost, r = {frames: C.n, avgMs: C.n ? +(C.ms / C.n).toFixed(2) : 0, maxMs: +C.max.toFixed(2), arms: KRA.arms.length, parts: KRA.parts.length}; KRA.cost = {n: 0, ms: 0, max: 0}; return r; };
window.krState = () => KRA.A && {ph: KRA.A.ph, t: +KRA.A.t.toFixed(1), hp: Math.round(KRA.hp), kills: KRA.kills, at: KRA.at, held: KRA.held.map(Boolean), rl: KRA.rl.map(v => +v.toFixed(1)), arms: KRA.arms.map(a => a.mode + ':' + a.hp + ':' + a.sd), wraps: KRA.A.wraps.length, dm: Object.assign({}, NV.dm), deck: NV.deck && [+NV.deck.ax.toFixed(1), +NV.deck.al.toFixed(1)]};

/* ================= THE LAB: the Sea menu ================= */
window.krakenLab = k => { if (!krLab()) { toast('Only in the lab on this computer'); return; } if (!KRA.J || typeof PQ === 'undefined' || !PQ.ship) { toast('The kraken is still loading'); return; }
  document.querySelectorAll('.modal.on').forEach(q => q.classList.remove('on')); if (KRA.A) krEnd(); if (KRA.talk) krHush();
  const set = s => { PQL.s = s; PQL.h = 15; PQL.isle = 1; delete PQL.next; pqSave(); pqSet(s); if (s >= 8 && typeof NV !== 'undefined') { NVL.h = 1; NVL.i = 1; NVL.g = 4; nvSave(); NV.st = {h: 1, i: 1, g: 4}; if (NV.baked) NV.baked.ship = null; } };
  const sea = fn => { const f = () => { seaLab(); const t0 = performance.now(), iv = setInterval(() => { const m = WL.me; if (m && m.loc === SEA && scene === scenes.town && !WL.fading && OC.layers) { clearInterval(iv); if (OC.cut) cutEnd(true); setTimeout(() => fn(WL.me), 80); } else if (performance.now() - t0 > 9000) clearInterval(iv); }, 60); };
    if (scene === scenes.town && WL.me) f(); else go('town', () => setTimeout(f, 450)); };
  const helm = (m, x, y) => { const B = PQ.ship; if (!OC.fleet.includes(B)) OC.fleet.push(B); seaMoorBoat(0, OC.mine); B.at = -1; B.x = x; B.y = y; B.a = -Math.PI / 2; B.v = 0; B.av = 0; B.lock = false; OC.boat = B; OC.sail = true; m.x = B.x; m.y = B.y; OC.camOk = false; if (window.pqArt) pqArt(); if (window.navArt) navArt(); if (typeof NV !== 'undefined') NV.next = performance.now() + 9e8; netMove(); };
  if (k === 'fog') { set(8); krArt(); sea(m => helm(m, ...(SEA3D ? seaFar(2975, 1550) : [2975, 1550]))); return; }
  if (k === 'attack' || k === 'rage' || k === 'koral' || k === 'washed') { set(8); KRL.t = Date.now() - 1e6; krSave(); krArt().then(() => sea(m => { helm(m, SEA3D ? seaFar(2975, 0)[0] : 2975, KRN.trig - 10); krStart();
      if (k === 'rage') { const B = PQ.ship; krRiseStart(B); krFightStart(B); setTimeout(() => { if (!KRA.A || KRA.A.ph !== 'fight') return; for (let i = 0; i < 3; i++) krSpawn(B, ves(B), i % 2 ? 1 : -1); setTimeout(() => { if (KRA.A && KRA.A.ph === 'fight') krRage(B); }, 1600); }, 1300); }
      setTimeout(() => { KRL.t = Date.now() - 1e6; krSave(); }, 30);   // (krStart has just set the clock: the lab skips the wait the server keeps)
      if (k === 'koral') { KRA.A.skip = true; KRA.A.ph = 'brk'; KRA.A.t = KRN.T.brk; } if (k === 'washed') { KRA.A.skip = true; setTimeout(() => { krCloseStart(); krWakeStart(); }, 60); } })); return; }
  if (k === 'shop' || k === 'yard' || k === 'ready' || k === 'launched') { set(k === 'launched' ? 11 : 10); KRL.sh = k === 'ready' ? {hull: 1, deck: 1, rig: 1} : k === 'launched' ? Object.assign({hull: 1, deck: 1, rig: 1}, KRL.sh) : {}; KRL.l = k === 'launched' ? 1 : 0; krSave();
    KRA.sh = Object.assign({}, KRL.sh); KRA.l = KRL.l; KRA.yb = null; krApply();
    if (coins < 250000) { coins = 250000; paintCoins(); } if (window.matLab) matLab(true, matHave().stone, Math.max(krWood(), 220)); if (typeof NVL !== 'undefined') { NVL.iron = Math.max(NVL.iron | 0, 16); NV.iron = NVL.iron; nvSave(); }
    if (typeof LABM !== 'undefined' && typeof GOLD !== 'undefined') { if (!GOLD.local) { GOLD.local = true; if (LABM.gold == null) { LABM.gold = GOLD.n; LABM.cry = GOLD.cry; LABM.pick = GOLD.pick; } } LABM.cry = Math.max(LABM.cry | 0, 60); GOLD.cry = LABM.cry; try { localStorage.setItem('m2lab_mine', JSON.stringify(LABM)); } catch (e) {} if (typeof goldChip === 'function') goldChip(); }
    sea(m => { OC.sail = false; OC.boat = OC.mine; seaMoorBoat(0, OC.mine); krFleet(); const I = krKey(), p = I.spots.pete; isleArt(I); petArt(); m.x = I.x + p[0]; m.y = I.y + p[1] + 16; m.dir = 'back'; m.path = []; OC.camOk = false; if (window.pqArt) pqArt(); if (k === 'launched') { krFleet(); krMoorShip(); krNvSt(); } netMove(); if (k !== 'launched') setTimeout(krShopOpen, 900); }); return; }
  if (k === 'reset') { if (KRA.L) { KRA.L = null; KRA.hush = false; sayOff(); hallBars(false); $('#phone').classList.remove('krCut'); } for (const q in KRL) delete KRL[q]; try { localStorage.removeItem('m2lab_kraken'); localStorage.removeItem('m2_kr_seen'); } catch (e) {} KRA.sh = {}; KRA.l = 0; KRA.yb = null; KRA.seen = false; krApply(); toast('Kraken reset'); } };
if (typeof LAB !== 'undefined' && LAB) { const add = () => { const g = document.querySelector('#seaLabModal .slg'); if (!g) return false;
    for (const [n, k] of [['Kraken: fog wall', 'fog'], ['Kraken: attack', 'attack'], ['Kraken: enrage', 'rage'], ['Kraken: Koral', 'koral'], ['Kraken: washed up', 'washed'], ['Pete: shipyard', 'yard'], ['Pete: ready to launch', 'ready'], ['Pete: launched', 'launched'], ['Kraken: reset', 'reset']]) { const b = document.createElement('button'); b.className = 'btn dark'; b.textContent = n; b.onclick = () => { try { krakenLab(k); } catch (e) { console.error(e); toast(e.message); } }; g.appendChild(b); } return true; };
  if (!add()) { const iv = setInterval(() => { if (add()) clearInterval(iv); }, 500); } }

/* ---------- the quest button's lines for these steps (pirate.js PQ_GOAL / PQ_DONE, filled in from here) ---------- */
if (typeof PQ_GOAL !== 'undefined') { PQ_GOAL[8] = 'Sail north into the fog'; PQ_GOAL[9] = 'Find out where you washed up'; PQ_GOAL[10] = 'Rebuild a ship with Pete'; PQ_GOAL[11] = 'Sail for the fog';
  PQ_DONE[8] = PQ_DONE[8] || "Refitted Blight's ship for battle"; PQ_DONE[9] = 'Lost Blight’s ship to the kraken in the fog'; PQ_DONE[10] = 'Met Pete on Castaway Key'; PQ_DONE[11] = 'Launched The Reckoning'; PQ_DONE[12] = ''; }
