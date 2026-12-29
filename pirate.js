/* ================= THE PIRATE QUEST (1 Dec 2026, World Update 3, batch 2) =================
   From the message in a bottle to the survivors on Amethyst Cay. Solo: every player has their own (wallet.pq, functions/pirate.js).
     0  nothing yet. Fishing the Deep Seas off the big ship, one cast in 12 brings up a MESSAGE IN A BOTTLE (the server rolls it in fcast; it plays as a
        catch, fishing.js; it is not a fish: no bag, no book). YOU GOT, then the note opens.
     1  you hold the bottle: a small bottle button at the left of the screen while you are at sea opens the note again. Its riddle points at
        DEAD CALM COVE (a third island, north of the ship) by its shape and what stands on it.
     2  you have met CAPTAIN BLIGHT there. His ship lies along the cove's north shore with four holes in her side. Walk up to each: "Patch" (5 wood each,
        20 in all; the server takes it), a short hammering with wood chips.
     3  she is patched: board her ("Sail", sea.js: she is a second boat of yours, VES.blight, heavier and slower than your own). Blight marks AMETHYST CAY on
        the edge of the screen.
     4  you have landed there and walked up the path: THE TRAP (PQ.trap: the ground shakes, rocks come down across the path behind you, the water boils),
        then the fight. THE FIGHT IS NOT HERE: window.crabFight({onWin, onLose}) (crab.js, another file) takes the screen and calls back.
     5  the Crab King is beaten (crab.js: his curse is broken, he is not killed): YOU GOT THE SEEING STONE, and three survivors come out of hiding and talk.
     6  they have told you what the stone is for.
     7  (batch 3, jewel.js) the stone is in the jewel rock and you have seen Blight on his island: the island's shape is known (pqJewel)
     8  (batch 3, naval.js) Blight's old ship refitted for battle
   >>> BATCH 4 STARTS FROM pq 8: "Sail into the fog". <<<
   THE QUEST BUTTON (batch 3, his ask: "a task thing ... a quest button that keeps track of your quest"): it took the bottle button's place. One line for
   what to do now, the steps done (ticked), the riddle note and the shape of Blight's island. Nothing else in the game tells the player what to do (his rule).
   HOW IT HOOKS IN: index.html has one link in the boot chain (pirateLoad, after seaLoad). sea.js gives the hooks used here: seaAddIsle (the two islands,
   from assets/pirate/pirate.json), VES / OC.fleet (her), seaExtra (things in the scene), seaMarkExtra (the mark), seaCam + OC.shx (the cutscene's camera),
   seaEnterHook. Everything else wraps the game's own functions (SEH.frame, SEH.tap, wlStep, quiet, walletApply), the way sea.js itself does.
   THE SERVER: functions/pirate.js. In the lab on this computer pqLocal stands in (localStorage m2lab_pirate). THE LAB: pirateLab(k), on the Sea menu.
   PICTURES: tools/make_pirate.py (people, islands, props: Nano Banana, read on its own grid; her: a sprite stack modelled in code). */
const PQ_ODDS = 12, PQ_WOOD = 5, PQ_HOLES = 4;   // shown / stood in for only: functions/pirate.js is what counts
const PQL = (() => { try { return JSON.parse(localStorage.getItem('m2lab_pirate') || 'null') || {}; } catch (e) { return {}; } })();
const PQ = {s: 0, h: 0, J: null, ship: null, art: null, talk: null, coolT: 0, fix: null, chips: [], trap: null, armed: true, rocks: null, surv: null, fight: false, act: null, npc: {i: 0}, done: 0, cove: 0, cb: null, coveT: 0, coveCool: 0};
const pqLab = () => typeof LABLOCAL !== 'undefined' && LABLOCAL;
/* (2 Dec, v4: her picture is 1.6x now, his note "let's just make it a lot bigger so it feels grand"). A WRAPPED STRIP: 288 px slices x 143 would be a 41k px wide
   picture (phones: under 16k), so a STACK entry with `cols` (her, and naval.js's refit and guns at her size) keeps each row's slices in bands of `cols`:
   slice z of row r is at ((z % cols) * s, (b0[r] + floor(z / cols)) * s), and a row has len[r] slices (the rest are empty: not even turned). Baked here the
   game's own way (index.html stackFrame: each slice turned, squashed, lifted a pixel, then one navy line), into the same cache, the same size of picture. */
{ const sf = stackFrame; stackFrame = function (name, row, ai, tint) { const D = STACK[name]; return D && D.cols ? stkWrap(name, row, ai, tint) : sf.apply(this, arguments); }; }
// (3 Dec) THE RECKONING IN PARTS (the default: SHP, at the end of this file): her rows from the part sheets, right under her stack, so every other file's wraps
// (naval.js refit, kraken.js's broken mast, smug.js's black sails) still go on top. Not loaded yet: asked for, and her stack stands in meanwhile.
{ const sf = stackFrame; stackFrame = function (name, row, ai, tint) { if (name === 'pq_ship' && SHP.on) { const F = SHP.F; if (F) { if (row === 0) return F.hull[shpK(ai)]; if (row === VES.blight.rig) return F.rig[shpK(ai)]; return SHP.blank; } shpLoad(); }
    return sf.apply(this, arguments); }; }
function stkWrap(name, row, ai, tint) { const k = name + row + '|' + ai + '|' + (tint || ''); if (STK.fr[k]) return STK.fr[k]; return stkWrapStep(name, row, ai, tint, 1e9); }
/* (8 Dec 2026, his note: smooth FPS at the Deep Seas) one angle of a wrapped strip is 10-28 ms of turning (143 slices of 288 px): too much for one frame. stkWrapStep
   does `lim` slices of it and keeps the half-made picture (STK.wj) for the next go; the same slices, the same order, on the same picture, so the same pixels as all
   at once (checked). stkWrap (a picture asked for while she is drawn) finishes whatever is left at once, as before. */
function stkWrapStep(name, row, ai, tint, lim) { const k = name + row + '|' + ai + '|' + (tint || ''); if (STK.fr[k]) return STK.fr[k]; const D = STACK[name], im = IMG['stack/' + name]; if (!im) return null;
  const S = D.s, h = Math.round(S * D.squash), W = S + 4, H = h + D.n + 4, a = ai / 48 * Math.PI * 2, WJ = STK.wj || (STK.wj = {});
  let J = WJ[k]; if (!J || J.im !== im) { const c = mk(W, H), x = c.getContext('2d', {willReadFrequently: true}); x.imageSmoothingEnabled = false; J = WJ[k] = {c, x, z: 0, im}; }
  const c = J.c, x = J.x, one = STK.wone && STK.wone.width === S + 2 ? STK.wone : (STK.wone = mk(S + 2, S + 2)), ox = one.getContext('2d'); ox.imageSmoothingEnabled = false;
  const n = Math.min(D.n, D.len ? D.len[row] | 0 : D.n), b0 = D.b0 ? D.b0[row] | 0 : row;
  let did = 0; for (let left = lim; J.z < n && left > 0; left--, did++) { const z = J.z++; ox.clearRect(0, 0, S + 2, S + 2); ox.drawImage(im, (z % D.cols) * S, (b0 + Math.floor(z / D.cols)) * S, S, S, 1, 1, S, S); x.setTransform(1, 0, 0, D.squash, W / 2, H - 2 - h / 2 - z); x.rotate(a); x.drawImage(one, -S / 2 - 1, -S / 2 - 1); }
  if (J.z < n || (did && lim < 1e9)) return null; delete WJ[k];   // (baked ahead: its navy line, the slow bit, in a go of its own)
  x.setTransform(1, 0, 0, 1, 0, 0);
  const d = x.getImageData(0, 0, W, H), p = d.data, edge = [], A = (X, Y) => X >= 0 && Y >= 0 && X < W && Y < H && p[(Y * W + X) * 4 + 3] >= 60;
  for (let Y = 0; Y < H; Y++) for (let X = 0; X < W; X++) if (!A(X, Y) && (A(X + 1, Y) || A(X - 1, Y) || A(X, Y + 1) || A(X, Y - 1))) edge.push((Y * W + X) * 4);
  for (const i of edge) { p[i] = 1; p[i + 1] = 3; p[i + 2] = 46; p[i + 3] = 255; } x.putImageData(d, 0, 0);
  if (tint) { const [col, al] = tint.split('|'); x.globalCompositeOperation = 'source-atop'; x.globalAlpha = +al; x.fillStyle = col; x.fillRect(0, 0, W, H); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; }
  STK.wms = (STK.wms || 0) + 1; return STK.fr[k] = c; }
const pqSave = () => { try { localStorage.setItem('m2lab_pirate', JSON.stringify(PQL)); } catch (e) {} };
const pqWood = () => (window.matHave ? matHave().wood | 0 : 0);

/* ---------- the server (functions/pirate.js), or this computer standing in for it in the lab: the same order, the same refusals ---------- */
function pqLocal(op, d) { const W = PQL, bad = m => { throw new Error(m); }; W.s = W.s | 0; W.h = W.h | 0; const move = (need, to) => { if (W.s < need) bad('Not yet.'); const got = W.s === need; if (got) W.s = to; pqSave(); return {s: W.s, got}; };
  if (op === 'pqBlight') return move(1, 2);
  if (op === 'pqPatch') { const i = d.i | 0; if (W.s < 2) bad('Not yet.'); if (i < 0 || i >= PQ_HOLES) bad('No such hole.'); let got = false;
    if (W.s === 2 && !(W.h & (1 << i))) { const have = pqWood(); if (have < PQ_WOOD) bad('You need ' + PQ_WOOD + ' wood.'); if (window.matLab) matLab(true, matHave().stone, have - PQ_WOOD); W.h |= 1 << i; got = true; if (W.h === 15) W.s = 3; }
    pqSave(); return {s: W.s, h: W.s >= 3 ? 15 : W.h, wood: pqWood(), got}; }
  if (op === 'pqCay') { if (W.s < 3) bad('Not yet.'); const got = W.s === 3; if (got) W.s = 4; pqSave(); return {s: W.s, got}; }
  if (op === 'pqCrab') return move(4, 5);   // (the lab does not hold the fight to 40 seconds: its stand-in fight is over at once)
  if (op === 'pqSurv') return move(5, 6);
  if (op === 'pqJewel') { const r = move(6, 7); if (W.s >= 7) { W.isle = 1; pqSave(); } return r; }   // (batch 3, jewel.js) the stone in the rock, the reveal seen, his island's shape known
  if (op === 'pqCove') { if (W.s < 7) bad('Not yet.'); const got = W.s === 7 && !W.cove; if (got) W.cove = 1; pqSave(); return {s: W.s, cove: W.cove ? 1 : 0, got}; }   // (4 Dec) back at the cove: Blight gone
  bad('Unknown action.'); }
const pqOp = (op, d) => pqLab() ? Promise.resolve().then(() => pqLocal(op, d || {})) : srv(op, d);
function pqSet(s, h) { PQ.s = s | 0; if (h != null) PQ.h = h | 0; if (PQ.s >= 3) PQ.h = 15; if (PQ.ship) PQ.ship.lock = PQ.s < 3;
  if (pqLab()) { if (PQ.s < 7 && PQL.cove) { delete PQL.cove; pqSave(); } PQ.cove = PQL.cove ? 1 : 0; } }   // (the lab: a step put back before 7 forgets the cove)
{ const wa = walletApply; walletApply = function (w) { wa(w); if (pqLab()) return; PQ.cove = ((w && w.pqx) || {}).cove ? 1 : 0; pqSet((w && w.pq) | 0, ((w && w.pqx) || {}).h | 0); }; }
if (pqLab()) pqSet(PQL.s | 0, PQL.h | 0);
// fishing.js's lab stand-in (fishLocal) asks these two: the roll, and the hand-over
window.pirateBottleRoll = () => { if ((PQL.s | 0) !== 0) return false; if (PQL.next) { delete PQL.next; pqSave(); return true; } return Math.random() * PQ_ODDS < 1; };
window.pirateBottleGot = () => { if (!(PQL.s | 0)) PQL.s = 1; pqSave(); return PQL.s; };

/* ---------- small pictures drawn here ---------- */
const PQ_K = '#1a1430';
/* THE MESSAGE IN A BOTTLE (4 Dec, his note: "let's improve the bottle art as well"): sea-green glass with a white highlight down its lit side, a cork under
   Blight's RED WAX seal (a drip running down the neck), the rolled note inside tied with red string. One look everywhere: this 16 px item (the catch, the
   YOU GOT card, the quest panel) and the two small ones at the cast's scale (PQ_BOT_S standing, PQ_BOT_L lying: jewel.js's reveal, amethyst.js's heap) */
const PQ_BOTC = {K: PQ_K, G: '#4fae9c', g: '#2a6f6c', L: '#94e3cf', W: '#f2fffa', P: '#f4e3b0', p: '#c9a35a', R: '#e43b44', r: '#9e2835', h: '#ff9a9a', C: '#c48b4f', c: '#7a5226'};
const PQ_BOTTLE = window.PQ_BOTTLE = pxIcon(['................', '...........KKK..', '..........KhRRK.', '.........KKRRrK.', '.......KKLCRrrK.', '......KLLGcRrK..', '.....KLWLGGrK...', '....KLWPPGGGK...',
  '...KLWRPPpGgK...', '..KLWPPRppggK...', '..KGLPPppggK....', '...KGGppggK.....', '....KGGggK......', '.....KggK.......', '......KK........', '................'], PQ_BOTC);
window.PQ_BOT_S = pxIcon(['..KK..', '.KhRK.', '.KRrK.', '.KLgK.', 'KLWGgK', 'KWPPgK', 'KLRPgK', 'KLPpgK', 'KGGggK', '.KKKK.'], PQ_BOTC);
window.PQ_BOT_L = pxIcon(['.KKKKK......', 'KLWWLLKKKKK.', 'KWPRPPGLLcRK', 'KGPpRpgggcrK', 'KGggggKKKKK.', '.KKKKK......'], PQ_BOTC);
const PQ_STONE = pxIcon(['......KKKK......', '....KKLWWLKK....', '...KLLWWLLLLK...', '..KLLWWLMMLLMK..', '.KLLWLLMMMMLMMK.', '.KLWLLMMMMMMMMK.', 'KLLLLMMMPPMMMDDK', 'KLLLMMMPWWPMMDDK', 'KMLMMMMPWWPMMDDK', 'KMMMMMMMPPMMDDDK', '.KMMMMMMMMMMDDK.', '.KMMMMMMMMDDDDK.', '..KMMDMMDDDDDK..', '...KDDDDDDDDK...', '....KKDDDDKK....', '......KKKK......'],
  {K: PQ_K, L: '#e3b8ff', W: '#ffffff', M: '#a05cf0', P: '#5a1fa8', D: '#6a2fc0'});
const PQ_MARK = pxIcon(['....K....', '...KLK...', '..KLWLK..', '.KLWMMLK.', '.KMMMMDK.', '..KMMDK..', '...KDK...', '....K....'], {K: PQ_K, L: '#e3b8ff', W: '#ffffff', M: '#a05cf0', D: '#6a2fc0'});
const PQ_HAMMER = [pxIcon(['.KKKK...', 'KSSSSK..', 'KSsSSK..', '.KKBK...', '...KBK..', '....KBK.', '.....KBK', '......K.'], {K: PQ_K, S: '#c0cbdc', s: '#ffffff', B: '#b86f3d'}),
  pxIcon(['......K.', '.....KBK', '....KBK.', '...KBK..', '.KKBK...', 'KSSSSK..', 'KSsSSK..', '.KKKK...'], {K: PQ_K, S: '#c0cbdc', s: '#ffffff', B: '#b86f3d'})];
const PQ_ROCKS = [pxIcon(['...KKKKKK...', '.KKLLLLMMKK.', 'KLLLLMMMMMMK', 'KLLMMMMMMDDK', 'KLMMMMMDDDDK', 'KMMMMDDDDDDK', 'KMMDDDDDDDDK', '.KDDDDDDDDK.', '..KKKKKKKK..'], {K: PQ_K, L: '#6a6788', M: '#45425e', D: '#2a2742'}),
  pxIcon(['..KKKK..', '.KLLMMK.', 'KLLMMMDK', 'KLMMMDDK', 'KMMDDDDK', '.KDDDDK.', '..KKKK..'], {K: PQ_K, L: '#6a6788', M: '#45425e', D: '#2a2742'}),
  pxIcon(['.KKK.', 'KLMMK', 'KMMDK', 'KMDDK', '.KKK.'], {K: PQ_K, L: '#6a6788', M: '#45425e', D: '#2a2742'})];

/* ---------- sounds: the game's own synth ---------- */
SFX.pq_knock = () => { tone(190, .06, {type: 'square', vol: .1, to: 120}); tone(620, .03, {type: 'triangle', vol: .06, to: 380}); hiss(.05, {vol: .07, bp: 1800}); };
SFX.pq_creak = () => { tone(72, .5, {type: 'sawtooth', vol: .022, to: 96}); hiss(.7, {vol: .03, lp: 900, att: .25}); };
SFX.pq_done = () => { [392, 523, 659, 784].forEach((f, i) => tone(f, .16, {type: 'square', vol: .06, at: i * .09})); tone(1047, .6, {type: 'triangle', vol: .06, at: .36}); };
SFX.pq_rumble = () => { tone(46, 1.6, {type: 'sawtooth', vol: .1, to: 38}); hiss(1.6, {vol: .09, lp: 260, att: .2}); };
SFX.pq_thud = () => { tone(82, .22, {type: 'triangle', vol: .16, to: 40}); hiss(.16, {vol: .1, lp: 600}); };
SFX.pq_boil = () => { for (let i = 0; i < 7; i++) tone(240 + Math.random() * 420, .07, {type: 'sine', vol: .035, to: 700 + Math.random() * 500, at: i * .09 + Math.random() * .05}); hiss(.8, {vol: .05, lp: 1400, att: .2}); };
SFX.pq_note = () => { hiss(.12, {vol: .05, bp: 3200}); tone(880, .1, {type: 'triangle', vol: .04, at: .08}); };

/* ---------- what they say (his rule: short, in character, no telling the player what to do next beyond what the person would say) ---------- */
const PQ_RIDDLE = ['Follow the compass needle, sail for the Northern Star,', 'to a sickle of sand where the waves lie still. It is not far.', 'A hull lies broken, a lamp burns alone.', 'Knock on the driftwood. I am always home.']   // (1 Dec, his note: it must point NORTH: the cove is north of the big ship)
const BLIGHT_STRANGER = ['Lovely evening for it! Mind the wreck, she bites.'];                                    // you came without a bottle
const BLIGHT_FIRST = ['Well, well! A visitor! And a clever one, if my little bottle found you.', "Captain Blight. I'd bow, but my knee won't have it.",
  "I've cargo owed me at an outpost out west. Amethyst Cay. Paid for and waiting.", 'Trouble is the knee. And the old girl out there has four holes in her.', "Patch her up and take her there for me? You'd be doing an old sailor a kindness."];
const BLIGHT_WAIT = ['Four holes, friend. A bit of wood on each and she will float like a cork.'];
const BLIGHT_GO = ['Look at her! Good as new. You have clever hands.', "Amethyst Cay is west of here. I've marked the way for you.", 'Take the wheel. The cargo is just up the path. I will keep the lamp lit.'];
const BLIGHT_AGAIN = ['West, friend. Follow my mark. Just up the path.'];   // (the cove is north of the big ship now: Amethyst Cay lies west of it)
/* (1 Dec, his call: "make sure its obvious that Blight screwed us over") the survivors name him, say there was never any cargo, and say WHY: he wants the stone */
const SURV_FIRST = [[0, "You're alive! Nobody walks back down that path."], [1, 'Let me guess. A charming captain. Bad knee. Needed a favour?'], [2, "There's no cargo. There never was."],
  [1, "He's after the stone on the King's crown. He can't take it himself."], [0, 'So he sends us up, one by one, and hopes someone wears the old crab down.'], [2, "...and you beat it. He'll want that stone from you now."],
  [0, "That stone fell from the Crab King's head. It can show you the whole of the Deep Seas."],
  [0, 'There is a rock on this island cut to its shape.'], [0, 'But you must be thinking of what you want to find.']];
const SURV_AGAIN = [[0, 'A rock cut to its shape. And think of what you want to find.']];

/* ---------- start: one small json; the two islands go into the sea's own lists; her stack and the people wait until you are near ---------- */
function pirateLoad() { if (typeof OC === 'undefined' || !OC.J) return Promise.resolve();
  return fetch('assets/pirate/pirate.json?v=' + (typeof av === 'function' ? av('assets/pirate/pirate.json') : BUILD)).then(r => r.json()).then(J => { PQ.J = J;
    for (const k in J.isles) { const I = J.isles[k]; I.dir = 'assets/pirate/'; I.sheet = 'pirate/props'; I.rects = J.props; seaAddIsle(k, I); }
    const S = J.ship; STACK.pq_ship = {s: S.s, n: S.n, squash: S.squash, hover: 0, ground: 1, px: 1, rows: S.rows, cols: S.cols, b0: S.b0, len: S.len};
    // HER: heavier and slower than your boat (126 px a second, 1.35, .6, 2.5): two thirds of its speed, half its pick-up, slower to lose way, a wide turn.
    // v2 (1 Dec, his note: bigger and grand, you at the wheel): her size for bumping comes from the model (S.bow, S.stern, S.hw: 74, 80, 32); you stand at the wheel on her
    // stern castle (seat, lift), the wheel is a row of its own drawn in front of you or behind you (helm); she bakes 32 angles, not 48 (ang: she is a big stack);
    // the camera pulls back while you sail her so 270 px of sea fit across the screen (view); need = another player sails her before this phone has her picture
    VES.blight = {st: 'pq_ship', vmax: 84, acc: .7, coast: .35, turn: 1.4, bow: S.bow || 36, stern: S.stern || 36, hw: S.hw || 12, seat: S.wheel, lift: S.qdeck, big: 1, rig: 2, helm: S.helm, ang: shpAng(), view: 340, snd: 'pq_creak', over: pqHoles, need: () => pqArt(), parts: pqRigPartsDraw, whl: S.walk && S.walk.wheel ? (S.walk.wheel[0] + S.walk.wheel[1]) / 2 : S.wheel + 12}; VES_IDS.push('blight');
    if (S.walk) { const h = S.walk.hwt; let i = h.length - 1; while (i > 0 && h[i] < 7) i--; VES.blight.wl = S.walk.y0 + i; }   // (2 Dec) where her stem meets the sea (sea.js: her bow spray goes there)
    PQ.moor = {cove: OC.moors.findIndex(q => q.id === 'cove' && q.big), amethyst: OC.moors.findIndex(q => q.id === 'amethyst' && q.big), jetty: OC.moors.findIndex(q => q.id === 'cove' && !q.big)};
    if (SEA3D && PQ.moor.cove >= 0) { const q = OC.moors[PQ.moor.cove], I = pqIsle('cove'); q.x = I.x + 126; q.y = I.y + 14; q.foot = [I.x + 130, I.y + 64, 'front']; }   // (23 Dec 2026: along the open sand between the wreck and the tall grass, so that you can see her side, her holes and yourself: in 3D the grass stands in front of the old berth)
    PQ.ship = {x: 0, y: 0, a: 0, v: 0, av: 0, k: 'blight', at: PQ.moor.cove, lock: PQ.s < 3}; seaMoorBoat(PQ.moor.cove, PQ.ship); OC.fleet.push(PQ.ship);
    PQ.REPAIR = S.holes;   // THE REPAIR POINTS of a ship: where along her, how wide she is there, how high up her side (a bigger repair, later, is a longer list of these)
  }).catch(e => console.warn('pirate', e)); }
/* (28 Dec 2026: in 3D the ship is blocks. Her flat strip was 146 MB of a phone's memory for nothing: it only comes if this phone cannot draw the 3D sea) */
const pqShipArt = () => load('stack/pq_ship', 'assets/pirate/ship.png');
function pqArt() { if (PQ.noShip && !sea3()) { PQ.noShip = false; pqShipArt().catch(() => { PQ.noShip = true; }); } if (PQ.art) return; PQ.noShip = sea3(); PQ.art = Promise.all([PQ.noShip ? 0 : pqShipArt(), load('pirate/people', 'assets/pirate/people.png')]).then(() => { const P = PQ.J.people, im = IMG['pirate/people'];
    const D = (k, known) => makeDir(seaCut(im, P.rects[k]), false, known ? P.eyes[k].filter(e => e[2] === 2) : []);
    SP.blight = {front: D('blight/front', 1), back: D('blight/back'), right: D('blight/right', 1), left: D('blight/left', 1)};
    for (const n of [1, 2, 3]) { const f = D('surv' + n + '/front', 1); SP['pqs' + n] = {front: f, back: f, right: f, left: f}; } PQ.artOk = true; }).catch(() => { PQ.art = null; }); }
const pqIsle = k => PQ.J && PQ.J.isles[k], pqAt = (k, p) => { const I = pqIsle(k); return [I.x + p[0], I.y + p[1]]; };
const pqOnIsle = (m, k) => { const I = pqIsle(k); return !!I && m.x > I.x - 30 && m.x < I.x + I.w + 30 && m.y > I.y - 60 && m.y < I.y + I.h + 40; };
// (2 Dec, v4) her berths, fitted to her new size once: each big landing moved straight out from its island until she lies clear of land (seaBoatHits), and 4 px more
function pqBerthFit() { const V = VES.blight; if (!V) return; if (SEA3D && PQ.moor.jetty >= 0) { const I = pqIsle('cove'); OC.moors[PQ.moor.jetty].foot = [I.x + 243, I.y + 164, 'back']; }   // (3D: you step out onto the middle of his jetty, not between its edge and the lamp post)
  for (const q of OC.moors) { if (!q.big || q.fit) continue; q.fit = 1; const I = q.isle, away = I && q.y < I.cy ? -1 : 1;
    for (let d = 0; d <= 120; d += 2) if (!seaBoatHits(q.x, q.y + away * d, q.a, V)) { if (d) q.y += away * (d + 4); break; } } }
window.seaEnterHook = () => { if (!PQ.ship || PQ.back) return; pqBerthFit(); seaMoorBoat(PQ.moor.cove, PQ.ship); PQ.ship.lock = PQ.s < 3; PQ.rocks = null; PQ.trap = null; PQ.armed = true; PQ.surv = null; PQ.fix = null; if (PQ.talk) pqHush(); };   // each time you come out to sea she is back at the cove, as your own boat is back at the ship

/* ---------- talking: the night films' subtitles (mine.js sayLine), a tap (or the yellow button) for the next line ---------- */
function pqSay(L, end, who) { const m = WL.me; m.path = []; m.todo = null; m.walk = false; PQ.talk = {L, i: 0, end, who}; pqLine(); }
function pqLine() { const T = PQ.talk, l = T.L[T.i]; sfx('pip'); sayLine(typeof l === 'string' ? l : l[1], T.who === 'surv' ? 'pqs' + (l[0] + 1) : T.who); }
function pqNext() { const T = PQ.talk; if (!T) return; if (sayTyping()) { sayFinish(); return; } if (++T.i < T.L.length) { pqLine(); return; } const end = T.end; pqHush(); if (end) end(); }
function pqHush() { PQ.talk = null; PQ.coolT = performance.now() + 700; sayOff(); }
function blightTalk() { const m = WL.me, now = performance.now(); if (PQ.talk || now < PQ.coolT || PQ.s >= 5) return; const B = pqAt('cove', pqIsle('cove').spots.blight); m.dir = dirFrom(B[0] - m.x, B[1] - m.y); const s = PQ.s;
  if (s === 1) pqSay(BLIGHT_FIRST, () => pqOp('pqBlight').then(r => pqSet(r.s), e => wlSay(e.message, 'bad')), 'blight');
  else if (s === 3 && !PQ.told) pqSay(BLIGHT_GO, () => { PQ.told = true; }, 'blight');
  else pqSay(s === 0 ? BLIGHT_STRANGER : s === 2 ? BLIGHT_WAIT : BLIGHT_AGAIN, null, 'blight'); }

/* ---------- THE HOLES: drawn over her patches while they are open (VES.blight.over: called with her picture, at whatever angle she lies) ---------- */
const pqOpen = i => PQ.s < 3 && !(PQ.h & (1 << i));
function pqHolePos(B, i) { const R = PQ.REPAIR[i], a = B.a - Math.PI / 2, c = Math.cos(a), s = Math.sin(a), sd = (-R.x * s) >= 0 ? -1 : 1, x = sd * R.x;   // the side of her that faces the camera
  return [B.x + x * c - R.y * s, B.y + .55 * (x * s + R.y * c) - R.z]; }
function pqHoles(B, bob) { if (PQ.s >= 3) return; const Bs = typeof seaDrawA === 'function' ? {x: B.x, y: B.y, a: seaDrawA(B)} : B;   // (3 Dec: at the heading her picture is drawn at)
  for (let i = 0; i < PQ.REPAIR.length; i++) { if (!pqOpen(i)) continue; const p = pqHolePos(Bs, i), x = XP(p[0]) - 3, y = YP(p[1]) - 2 - bob;
    lx.fillStyle = '#2e1a14'; lx.fillRect(x - 1, y - 1, 7, 6); lx.fillStyle = '#0d0a1c'; lx.fillRect(x, y, 5, 4); lx.fillRect(x + 1, y - 1, 2, 1); lx.fillRect(x + 3, y + 4, 2, 1); lx.fillStyle = '#7a4a2c'; lx.fillRect(x + (i % 2 ? 3 : 1), y, 1, 2); } }
const pqSea3 = () => sea3() && !!window.cove3 && cove3.on();   // (23 Dec 2026: her holes, her side and the ways to go in the 3D world: w3cay.js)
const pqHoleNear = m => { if (PQ.s !== 2 || !PQ.ship || OC.sail) return -1; if (pqSea3()) return cove3.near(m); for (let i = 0; i < PQ.REPAIR.length; i++) { if (!pqOpen(i)) continue; const p = pqHolePos(PQ.ship, i); if (Math.abs(m.x - p[0]) < 10 && m.y > p[1] && m.y - p[1] < 64) return i; } return -1; };
function pqPatch() { const m = WL.me, i = m ? pqHoleNear(m) : -1; if (i < 0 || PQ.fix) return;
  if (pqWood() < PQ_WOOD) { wlSay('You need ' + PQ_WOOD + ' wood to patch a hole. You have ' + pqWood() + '.', 'bad'); sfx('nope'); return; }
  const s3 = pqSea3(), p = s3 ? cove3.at(PQ.ship, i) : pqHolePos(PQ.ship, i); m.path = []; m.todo = null; m.walk = false; if (!s3) m.x = Math.round(p[0]); m.dir = 'back'; WL.sel = null; wlMenu(); PQ.fix = {i, t: 0, n: 0, x: p[0], y: p[1], s3: s3 ? [m.x, m.y, ...cove3.stand(i, m)] : null}; netMove(); }
function pqFixTick(dt) { const F = PQ.fix; if (!F) return; F.t += dt; if (F.s3) { const m = WL.me, S = F.s3, k = Math.min(1, F.t / .3); m.x = Math.round(lerp(S[0], S[2], k)); m.y = Math.round(lerp(S[1], S[3], k)); m.walk = k < 1; if (k === 1) { F.s3 = null; netMove(); } }   // (3D: the last steps up to her side)
  if (F.n < 4 && F.t > .18 + F.n * .3) { F.n++; sfx('pq_knock'); if (pqSea3()) cove3.chips(F.i); else for (let k = 0; k < 5 && PQ.chips.length < 24; k++) PQ.chips.push({x: F.x + Math.random() * 6 - 3, y: F.y + 1, vx: Math.random() * 44 - 22, vy: -20 - Math.random() * 34, t: 0, l: .45 + Math.random() * .3, c: k % 2}); }
  if (F.t > 1.45 && !F.ask) { F.ask = true; pqOp('pqPatch', {i: F.i}).then(r => { PQ.fix = null; const was = PQ.s; pqSet(r.s, r.h); if (PQ.s >= 3 && was < 3) sfx('pq_done'); else sfx('click'); }, e => { PQ.fix = null; wlSay(e.message, 'bad'); }); } }

/* ---------- THE TRAP (Amethyst Cay, the first time up the path, and again after a lost fight) ----------
   4.8 seconds, bars on: the ground shakes (0 to the end, hardest as the rocks land) | rocks come down across the path behind you (.6 to 2.2: eight of them,
   each a thud, a puff and a kick of the camera, which has gone down the path to look) | the water boils round the jetty (2.4 to 3.9: the camera goes on
   to the shore) | back to you, turned to face it (3.9 to 4.8) | the server is told (pqCay: the fight's clock starts) and the fight takes the screen. */
function pqTrapStart() { const m = WL.me, I = pqIsle('amethyst'), R = pqAt('amethyst', I.spots.rocks); if (PQ.talk) pqHush(); m.path = []; m.todo = null; m.walk = false; m.dir = 'back'; WL.sel = null; wlMenu(); hallBars(true); sfx('pq_rumble'); PQ.armed = false;
  /* (three of them are the island's own boulder, its picture; the rest small ones drawn here) */ PQ.rocks = [[-16, -4, 3, .6], [14, -1, 3, 1.0], [-2, 7, 0, 1.3], [26, 5, 1, 1.5], [-30, 6, 0, 1.7], [6, 10, 2, 1.85], [-12, 11, 1, 2.0], [0, 3, 3, 2.2]].map(q => ({x: R[0] + q[0], y: R[1] + q[1], k: q[2], at: q[3], z: 150, down: false}));
  PQ.trap = {t: 0, kick: 0, boilT: 0}; }
function pqTrapTick(dt, m) { const T = PQ.trap; if (!T) return; T.t += dt; T.kick = Math.max(0, T.kick - dt * 3);
  for (const r of PQ.rocks) if (!r.down && T.t >= r.at) { r.z -= dt * 520; if (r.z <= 0) { r.z = 0; r.down = true; sfx('pq_thud'); puffAt(r.x, r.y, 7); T.kick = 1; } }
  if (T.t > 2.4 && T.t < 3.9) { T.boilT -= dt; if (T.boilT <= 0) { T.boilT = .06; for (let n = 0; n < 2; n++) { const J = pqAt('amethyst', [190 + (Math.random() * 2 - 1) * 105, 322 + Math.random() * 78]); if (!seaSolid(J[0], J[1])) seaStamp('ring', J[0], J[1], 0, 0, .5 + Math.random() * .3); } if (!T.bs || T.t - T.bs > .7) { T.bs = T.t; sfx('pq_boil'); } } }
  if (T.t > 3.9) m.dir = 'front';
  const amp = (T.t < 4.4 ? .8 : 0) + T.kick * 2.2; OC.shx = Math.round((Math.random() * 2 - 1) * amp); OC.shy = Math.round((Math.random() * 2 - 1) * amp);
  if (T.t >= 4.8 && !T.ask) { T.ask = true; OC.shx = OC.shy = 0; pqOp('pqCay').then(r => { pqSet(r.s); pqFight(); }, e => { pqTrapEnd(); wlSay(e.message, 'bad'); }); } }
function pqTrapEnd() { PQ.trap = null; PQ.rocks = null; OC.shx = OC.shy = 0; hallBars(false); }
window.seaCam = (fx, fy, m) => { const T = PQ.trap, S = PQ.surv, CB = PQ.cb;
  if (CB && m) { const B = pqAt('cove', pqIsle('cove').spots.blight), a = ease(ramp(CB.t, .1, 1.1)) * (1 - ease(ramp(CB.t, PQ_COVE.back, PQ_COVE.back + .8)));   // (the cove beat: the camera looks at where he stood)
    return [lerp(fx, (m.x + B[0]) / 2, a), lerp(fy, (m.y + B[1]) / 2 - 8, a)]; }
  if (T) { const I = pqIsle('amethyst'), R = pqAt('amethyst', I.spots.rocks), W = pqAt('amethyst', [190, 330]), a = ease(ramp(T.t, .3, .9)), b = ease(ramp(T.t, 2.2, 2.8)), c = ease(ramp(T.t, 3.8, 4.4));
    return [lerp(lerp(lerp(fx, R[0], a), W[0], b), fx, c), lerp(lerp(lerp(fy, R[1] + 10, a), W[1], b), fy, c)]; }
  if (S && S.cut) { const C = pqAt('amethyst', pqIsle('amethyst').spots.camp[1]), a = ease(ramp(S.t, 0, .8)); return [lerp(fx, C[0], a), lerp(fy, C[1] - 6, a)]; }
  return null; };

/* ---------- THE FIGHT: not here. THE CONTRACT (crab.js's own words): window.crabFight({onWin, onLose}) fades to its arena (a place of its own) and runs the
   fight; it returns false if it could not start. onLose() is told EACH time you are knocked out: the fight goes on there (its own retry), so nothing is
   done with it here. onWin() is told once, in the black of its fade out, when you have picked up the jewel: it gives no item and touches no quest state.
   Here onWin walks you back out to sea at once (so crab.js does not), onto Amethyst Cay, and asks the server for step 5. ---------- */
function pqFight() { const here = {mine: OC.mine.at}; PQ.fight = true; const won = () => { if (!PQ.fight) return; PQ.fight = false; pqBack(here, pqWon); };
  const xf = $('#xfade'); xf.classList.add('on'); setTimeout(() => { pqTrapEnd();
    if (typeof window.crabFight === 'function') { let ok = false; try { ok = window.crabFight({onWin: won, onLose() {}}) !== false; } catch (e) { console.error(e); } if (!ok) { PQ.fight = false; xf.classList.remove('on'); pqLost(WL.me); } }
    else if (pqLab()) { xf.classList.remove('on'); toast('crab.js is not loaded: the lab wins the fight for you'); setTimeout(won, 1200); }   // LAB ONLY: a stand-in, so the rest can be tried without the fight
    else { PQ.fight = false; xf.classList.remove('on'); pqLost(WL.me); wlSay('The fight is not ready yet.', 'bad'); } }, 240); }
function pqBack(here, fn) { const put = () => { const m = WL.me; PQ.back = false; if (OC.cut) cutEnd(true); OC.sail = false; OC.hop = OC.dock = null; OC.boat = PQ.ship; seaMoorBoat(PQ.moor.amethyst, PQ.ship); if (OC.mine.at !== here.mine) seaMoorBoat(here.mine, OC.mine); OC.camOk = false; m.path = []; m.todo = null; m.walk = false; fn(m); netMove(); };
  const m = WL.me; if (m && m.loc === SEA && scene === scenes.town && !WL.fading) return put();
  PQ.back = true; const wait = (n = 0) => { const m = WL.me; if (m && m.loc === SEA && scene === scenes.town && !WL.fading) put(); else if (n < 200) setTimeout(() => wait(n + 1), 60); else PQ.back = false; };
  const door = () => { OC.noCut = true; WL.fading = false; wlDoor(SEA); wait(); }; if (scene === scenes.town && WL.me) door(); else go('town', () => setTimeout(door, 450)); }
function pqLost(m) { const q = OC.moors[PQ.moor.amethyst]; m.x = q.foot[0]; m.y = q.foot[1]; m.dir = 'back'; PQ.armed = true; }   // back on the jetty; walk up the path and it springs again
function pqWon(m) { const A = pqAt('amethyst', pqIsle('amethyst').spots.after); m.x = A[0]; m.y = A[1]; m.dir = 'front';
  pqOp('pqCrab').then(r => { pqSet(r.s); if (r.got) itemGot('THE SEEING STONE', PQ_STONE, '190,120,255', () => pqSurvStart(true)); }, e => { wlSay(e.message, 'bad'); PQ.armed = true; }); }

/* ---------- THE SURVIVORS (pq 5 and on): three castaways the bottles tricked. The first time they come out from behind the tent (bars on, the camera
   goes to their camp) and talk; after that they stand at their camp and one of them will say the last of it again. ---------- */
function pqSurvStart(cut) { if (!PQ.artOk) { pqArt(); if (PQ.art) PQ.art.then(() => { if (PQ.artOk) pqSurvStart(cut); }); return; } const m = WL.me; if (PQ.talk) pqHush(); PQ.surv = {t: 0, cut: !!cut, said: false}; if (cut) { m.path = []; m.todo = null; m.walk = false; m.dir = 'left'; hallBars(true); } }
function pqSurvTick(dt) { const S = PQ.surv; if (!S || !S.cut) return; S.t += dt;
  if (S.t > 2.6 && !S.said) { S.said = true; pqSay(SURV_FIRST, () => { PQ.surv = null; hallBars(false); pqOp('pqSurv').then(r => pqSet(r.s), e => wlSay(e.message, 'bad')); }, 'surv'); } }
function survTalk() { if (PQ.talk || performance.now() < PQ.coolT || PQ.surv) return; if (PQ.s === 5) pqSay(SURV_FIRST, () => { pqOp('pqSurv').then(r => pqSet(r.s), e => wlSay(e.message, 'bad')); }, 'surv'); else if (PQ.s >= 6) pqSay(SURV_AGAIN, null, 'surv'); }
function pqSurvAt(i, t) { const I = pqIsle('amethyst'), S = PQ.surv, h = I.spots.hide[i], c = I.spots.camp[i]; let k = 1; if (S && S.cut) k = ease(ramp(S.t, .7 + i * .25, 2 + i * .25)); return [I.x + lerp(h[0], c[0], k), I.y + lerp(h[1], c[1], k), k > 0 && k < 1]; }

/* ---------- who stands in the scene: Blight at the cove (until the fight is won), the survivors on Amethyst Cay (after it) ---------- */
function pqPeople(m, t) { const out = []; if (!PQ.J || !PQ.artOk) return out;
  if (PQ.s < 5 && pqOnIsle(m, 'cove')) { const B = pqAt('cove', pqIsle('cove').spots.blight), dx = m.x - B[0], dy = m.y - B[1];
    out.push({e: PQ.npc, name: 'blight', dir: Math.hypot(dx, dy) < 90 ? dirFrom(dx, dy) : 'front', x: B[0], y: B[1], sortY: B[1], t, phase: 700, walk: false}); }
  if (PQ.s >= 5 && pqOnIsle(m, 'amethyst') && (PQ.s >= 6 || PQ.surv || PQ.done)) { const T = PQ.talk, who = T && T.who === 'surv' ? T.L[T.i][0] : -1;
    for (let i = 0; i < 3; i++) { const p = pqSurvAt(i, t), hop = who === i ? Math.round(Math.abs(Math.sin(t / 170)) * 2) : 0; out.push({e: PQ.npc, name: 'pqs' + (i + 1), dir: 'front', x: p[0], y: p[1] - hop, sortY: p[1], t, phase: 300 + i * 900, walk: p[2]}); } }
  return out; }

/* ---------- things in the scene (sea.js seaExtra): the hammer and its chips, the fallen rocks ---------- */
window.seaExtra = (out, m, dt, t) => { if (!PQ.J) return;
  if (PQ.s >= 5 && pqOnIsle(m, 'cove')) { const B = pqAt('cove', pqIsle('cove').spots.blight); if (!(sea3() && window.P3 && P3.prop('waxbottle', B[0] + 11, B[1], 0, {a: 1.1, s: .8, key: 'pqBot'}))) out.push(sea3() ? {img: PQ_BOT_L, x: B[0] + 11, y: B[1], base: B[1] + 4} : {img: PQ_BOT_L, x: B[0] + 4, y: B[1] - 3, base: B[1]}); }   // (4 Dec) where he stood: one of his sealed bottles, left lying on the sand (just off the jetty's planks)
  const F = PQ.fix; if (F && F.t < 1.45) { const f = Math.floor(F.t / .15) % 2; if (sea3() && window.P3 && P3.on()) { const s = W3D.cur && W3D.cur.H.turn ? W3D.cur.H.turn(9, 2) : [9, 2], u = (F.t / .3) % 1, sw = u < .55 ? 1 - Math.pow(1 - u / .55, 2) : Math.max(0, 1 - (u - .55) / .12), g = P3.at(m.x, m.y, 13); P3.prop('hammer', m.x + s[0], m.y + s[1], g ? g[1] : 13, {abs: 1, s: .85, a: P3.yaw(s[0], s[1]) - .4, pit: 1.45 - 1.6 * sw, key: 'pqH'}); } else out.push({img: PQ_HAMMER[f], x: m.x + 3, y: m.y - 22 + f * 3, base: m.y + .5}); }
  if (PQ.chips.length) out.push({img: SEA_BLANK, x: 0, y: 0, base: m.y + 1, after() { for (let i = PQ.chips.length - 1; i >= 0; i--) { const p = PQ.chips[i]; p.t += dt; if (p.t >= p.l) { PQ.chips.splice(i, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 190 * dt; lx.fillStyle = p.c ? '#e8c078' : '#a8683a'; lx.fillRect(X(p.x), Y(p.y), 2, p.c ? 1 : 2); } }});
  if (PQ.rocks) for (const r of PQ.rocks) { const T = PQ.trap; if (T && T.t < r.at) continue; if (sea3() && window.P3 && P3.prop((r.k === 3 ? 'rock' : 'amrock') + r.k % 3, r.x, r.y, r.z + (r.k === 3 ? 7 : 4), {s: r.k === 3 ? 1.5 : .85, a: r.x + r.y, pit: r.z * .05, rol: r.z * .03, hide: 1, key: 'pr' + r.x + r.k})) continue; if (!PQ.boulder && IMG['pirate/props']) PQ.boulder = seaCut(IMG['pirate/props'], PQ.J.props.boulder); const im = r.k === 3 && PQ.boulder ? PQ.boulder : PQ_ROCKS[r.k % 3]; out.push({img: im, x: r.x - (im.width >> 1), y: r.y - im.height + 1 - r.z, base: r.y}); } };
window.seaMarkExtra = () => { const I = pqIsle('amethyst'); if (!I || PQ.s < 3 || PQ.s > 4 || OC.isl.amethyst) return []; if (sea3()) return [[I.cx, I.cy, PQ_MARK]]; return I.x < cam.x + cam.lw && I.x + I.w > cam.x && I.y < cam.y + cam.lh && I.y + I.h > cam.y ? [] : [[I.cx, I.cy, PQ_MARK]]; };   // Blight's mark: from the moment she is patched, until you have found the island yourself

/* ---------- HER ANGLES, BAKED AHEAD (v2: she is a big stack, 176 px slices, 90 high: one angle of one row takes ~14 ms to bake on a desktop, more on a phone).
   sea.js bakes an angle the first time she is drawn at it, which would hitch each time she turned to a new one. So while you are near her, every angle
   (32 of them) of her hull and her rig is baked here in the browser's spare time, one at a time, nearest her heading first; her bulwark and wheel rows
   (only drawn with someone at the wheel) once you are sailing her. Kept for good (stackFrame's cache): 32 x 4 pictures of 180 x 191. ---------- */
function pqBakeAhead(B, sailing) { const want = sailing ? 2 : 1; if ((PQ.bkLevel | 0) >= want) return; PQ.bkLevel = want; const na = VES.blight.ang, fit = typeof nvRefit === 'function' && nvRefit(), rows = (sailing ? [0, 2, 1, VES.blight.helm, 'rp'] : [0, 2]).filter(r => !(fit && r < 2));   // (2 Dec: refitted, her rows 0 and 1 are never drawn: naval.js draws its own)
  const at = (((Math.round((B.a - Math.PI / 2) / TAU2 * na) % na) + na) % na), q = PQ.bq = [];
  for (let d = 0; d <= na / 2; d++) for (const k of new Set([(at + d) % na, (at - d + na) % na])) for (const r of rows) q.push([r, k * 48 / na]); }
/* (8 Dec 2026, his note: smooth FPS at the Deep Seas) THE PUMP: the queue above is worked a little EVERY FRAME at sea (pqTick), never in the browser's "spare
   time": its stand-in (no requestIdleCallback, as on an iPhone) always said there was time, so it ran the whole queue in one go (one went 276 ms in Chrome).
   Now a few slices a go (PQ_LIM: 1-3 ms on a desktop), more while under PQ_BUDGET ms, at least one a frame, and after a slow one a frame off. With the new
   parts (SHP.on, the default) her hull and rig are pictures already: only her rig's split (pqRigParts) is made here; the old stack's rows only with SHP off.
   The same pixels as before: only WHEN the work is done changed. */
const PQ_BUDGET = 5, PQ_LIM = 6;
function pqPump() { const q = PQ.bq; if (!q || !q.length || !PQ.artOk || !IMG['stack/pq_ship'] || (SHP.on && !SHP.F)) return; if (PQ.bkSkip > 0) { PQ.bkSkip--; return; }   // (her parts still coming: shpLoad bakes the queue again once they are in)
  const t0 = performance.now(); let one = 0;
  while (q.length && (!one++ || performance.now() - t0 < PQ_BUDGET)) { const [r, ai] = q[0], rig = VES.blight.rig;
    if (one > 1 && pqSlow(r === 'rp' ? rig : r, ai) && performance.now() - t0 > 1) break;   // (a slow go (a read-back, a split: 2-10 ms) waits for a fresh frame)
    if (r === 'rp') { const full = SHP.on ? stackFrame('pq_ship', rig, ai) : stkWrapStep('pq_ship', rig, ai, undefined, PQ_LIM); if (!full) continue;   /* (old stack: her rig row first, a few slices a go) */
      const J = PQ.rpj && PQ.rpj[ai], M = PQ.rpm && PQ.rpm[ai];
      if (pqRigParts(ai, full, PQ_LIM) || (!J && !(PQ.rpj && PQ.rpj[ai]) && (M || !(PQ.rpm && PQ.rpm[ai])))) q.shift(); }   // (done, or nothing to make: next)
    else if (SHP.on) q.shift();   // (her parts are pictures already: nothing to bake)
    else if (stkWrapStep('pq_ship', r, ai, undefined, PQ_LIM)) q.shift(); }
  if (performance.now() - t0 > PQ_BUDGET * 3) PQ.bkSkip = 1; }
// is the next go on this heading a slow one: a picture's navy line, the rig's read-back, or its split
function pqSlow(row, ai) { const D = STACK.pq_ship, n = Math.min(D.n, D.len ? D.len[row] | 0 : D.n), w = STK.wj && STK.wj['pq_ship' + row + '|' + ai + '|'];
  if (w && w.z >= n) return true; if (row !== VES.blight.rig) return false; const J = PQ.rpj && PQ.rpj[ai]; if (J && J.z >= n) return true;
  if (PQ.rpm && PQ.rpm[ai]) { const f = SHP.on ? (SHP.F ? stackFrame('pq_ship', row, ai) : null) : STK.fr['pq_ship' + row + '|' + ai + '|']; return !!(f && !f._rp); } return false; }
// her rig in two, as sea.js asks for it while she is drawn: made already, or else nothing yet (sea.js then draws her whole rig, the old way, at her exact heading,
// for the moment it takes) and that heading goes to the front of the pump's queue. (A neighbouring heading's halves would show her rig turned 22 degrees off her hull.)
function pqRigPartsDraw(ai, full) { if (!full) return null; if (full.width < 8) return []; if (full._rp) return full._rp;
  const q = PQ.bq || (PQ.bq = []); if (!q.length || q[0][0] !== 'rp' || q[0][1] !== ai) { const i = q.findIndex(e => e[0] === 'rp' && e[1] === ai); if (i > 0) q.splice(i, 1); if (i !== 0) q.unshift(['rp', ai]); }
  return null; }

/* ---------- HER RIG IN TWO (2 Dec, his note: the ghosts and the player look dumb as she turns): aft of the middle between her masts, and fore of it. sea.js sorts
   each half by where its mast stands on her deck (VES.blight.parts), so a figure between her masts goes behind one and in front of the other, at every heading.
   WHICH pixels are whose comes from her own slices, baked again half at a time (alpha only; kept a heading, PQ.rpm); the pixels themselves are cut out of the
   picture of her rig that is drawn (so Isla's black sails split the same way). Kept on that picture. ---------- */
function pqRigMask(ai, lim) { const M = PQ.rpm || (PQ.rpm = {}); if (M[ai]) return M[ai]; const D = STACK.pq_ship, im = IMG['stack/pq_ship'], Wk = PQ.J && PQ.J.ship && PQ.J.ship.walk; if (!D || !im || !Wk || !D.cols) return null;
  const S = D.s, h = Math.round(S * D.squash), W = S + 4, H = h + D.n + 4, a = ai / 48 * Math.PI * 2, row = VES.blight.rig, ms = Wk.masts, js = clamp(Math.round(S / 2 + (ms[0] + ms[ms.length - 1]) / 2), 1, S - 1);
  const n = Math.min(D.n, D.len ? D.len[row] | 0 : D.n), b0 = D.b0 ? D.b0[row] | 0 : row, one = PQ.rpOne || (PQ.rpOne = mk(S + 2, S + 2)), ox = one.getContext('2d'); ox.imageSmoothingEnabled = false;
  // (made a few slices at a time when baked ahead, lim: ~50 ms of work on a desktop in all; drawn before then, all at once)
  const J = (PQ.rpj || (PQ.rpj = {}))[ai] || (PQ.rpj[ai] = {z: 0, x: [0, 1].map(() => { const x = mk(W, H).getContext('2d', {willReadFrequently: true}); x.imageSmoothingEnabled = false; return x; })});
  let did = 0; for (let left = lim || 1e9; J.z < n && left > 0; left--, did++) { const z = J.z++;
    [[0, js], [js, S]].forEach(([y0, y1], k) => { const x = J.x[k];   // (slice rows y0..y1 only, aft half then fore half: the same turn, squash and lift as stkWrap, so the same pixels)
      ox.clearRect(0, 0, S + 2, S + 2); ox.drawImage(im, (z % D.cols) * S, (b0 + Math.floor(z / D.cols)) * S + y0, S, y1 - y0, 1, 1 + y0, S, y1 - y0); x.setTransform(1, 0, 0, D.squash, W / 2, H - 2 - h / 2 - z); x.rotate(a); x.drawImage(one, -S / 2 - 1, -S / 2 - 1); }); }
  if (J.z < n || (did && lim)) return null; delete PQ.rpj[ai]; const m = new Uint8Array(W * H);   // (baked ahead: reading it back in a go of its own)
  J.x.forEach((x, k) => { x.setTransform(1, 0, 0, 1, 0, 0); const d = x.getImageData(0, 0, W, H).data; for (let i = 0; i < W * H; i++) if (d[i * 4 + 3] >= 60) m[i] |= k + 1; });
  return M[ai] = {m, W, H}; }
function pqRigParts(ai, full, lim) { if (!full) return null; if (full.width < 8) return [];   // (no rig to draw: kraken.js's broken mast)
  if (full._rp) return full._rp; const had = PQ.rpm && PQ.rpm[ai], R = pqRigMask(ai, lim); if (!R || full.width !== R.W || full.height !== R.H) return null; if (lim && !had) return null;   // (baked ahead: the split in a go of its own)
  const {m, W, H} = R, ms = PQ.J.ship.walk.masts, foreNear = Math.cos(ai / 48 * Math.PI * 2) > 0; let p;   // (her bow down the screen: her fore half is the nearer)
  try { p = full.getContext('2d').getImageData(0, 0, W, H).data; } catch (e) { return null; }
  const P = [new Uint8ClampedArray(p.length), new Uint8ClampedArray(p.length)], bb = [[W, H, -1, -1], [W, H, -1, -1]];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (!p[i * 4 + 3]) continue; let k = m[i];
    if (!k) { let a = 0, f = 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= W || Y >= H) continue; const q = m[Y * W + X]; if (q === 1) a++; else if (q === 2) f++; } k = a && !f ? 1 : f && !a ? 2 : 3; }   // (her navy line: whose edge it is)
    const s = k === 3 ? (foreNear ? 1 : 0) : k - 1, b = bb[s]; P[s].set(p.subarray(i * 4, i * 4 + 4), i * 4); if (x < b[0]) b[0] = x; if (y < b[1]) b[1] = y; if (x > b[2]) b[2] = x; if (y > b[3]) b[3] = y; }   // (where both halves cover a pixel: the nearer has it)
  const cut = (A, b, al) => { if (b[2] < 0) return null; const w = b[2] - b[0] + 1, hh = b[3] - b[1] + 1, c = mk(w, hh), x = c.getContext('2d'), id = x.createImageData(w, hh);
    for (let y = 0; y < hh; y++) id.data.set(A.subarray(((b[1] + y) * W + b[0]) * 4, ((b[1] + y) * W + b[0] + w) * 4), y * w * 4); x.putImageData(id, 0, 0);
    const gw = (w + 3) >> 2, gh = (hh + 3) >> 2, g = new Uint8Array(gw * gh), n = new Uint8Array(gw * gh); for (let y = 0; y < hh; y++) for (let X = 0; X < w; X++) { const o = (y * w + X) * 4, d = id.data; if (d[o + 3] > 60 && !(d[o] === 1 && d[o + 1] === 3 && d[o + 2] === 46)) n[(y >> 2) * gw + (X >> 2)]++; }
    for (let i = 0; i < g.length; i++) g[i] = n[i] >= 10 ? 1 : 0;   // (where it is solid, 4 px cells, its navy line not counted: a sail, not a rope or a mast: sea.js fades it while it covers someone on her deck)
    return {c, x: b[0], y: b[1], al, g, gw, gh}; };
  return full._rp = [cut(P[0], bb[0], ms[0]), cut(P[1], bb[1], ms[ms.length - 1])].filter(Boolean); }

/* ---------- the frame: wrapped round the sea's own ---------- */
function pqTick(m, dt, t) { if (!PQ.J) return; const sea = scene === scenes.town && m.loc === SEA, foot = sea && !OC.sail && !seaBusy() && !m.ko && !WL.fading;
  if (!PQ.art && (Math.hypot(m.x - PQ.ship.x, m.y - PQ.ship.y) < 700 || pqOnIsle(m, 'amethyst'))) pqArt();
  if (PQ.noShip && !sea3()) pqArt(); if (!sea3() && PQ.artOk && IMG['stack/pq_ship'] && Math.hypot(m.x - PQ.ship.x, m.y - PQ.ship.y) < 700) pqBakeAhead(PQ.ship, OC.sail && OC.boat === PQ.ship);   // (3D: she is a block model, nothing to bake)
  if (sea && !sea3()) pqPump();
  pqFixTick(dt); pqTrapTick(dt, m); pqSurvTick(dt);
  let act = null; const modal = !!document.querySelector('.modal.on');
  pqCoveTick(dt, m, foot && !modal);
  // (1 Dec, his note: "remove the Talk button") people are talked to as Pip and Joe are: tap them, or walk up into them (SEH.joy below); a tap anywhere is the next line
  if (PQ.talk) { const T = PQ.talk; if (!foot || (T.who === 'blight' && !pqOnIsle(m, 'cove')) || (T.who === 'surv' && !pqOnIsle(m, 'amethyst'))) pqHush(); }
  else if (foot && !modal && !PQ.fix && !PQ.trap && !PQ.cb && !(PQ.surv && PQ.surv.cut)) {
    if (pqOnIsle(m, 'cove')) { if (pqHoleNear(m) >= 0) act = 'patch'; }
    else if (pqOnIsle(m, 'amethyst')) { const I = pqIsle('amethyst'), T = pqAt('amethyst', I.spots.trap);
      if (PQ.s >= 3 && PQ.s <= 4) { if (!PQ.armed && m.y > T[1] + 60) PQ.armed = true; if (PQ.armed && m.y < T[1] + 4 && Math.abs(m.x - T[0]) < 60) pqTrapStart(); }
      else if (PQ.s >= 5 && PQ.artOk) PQ.done = 1; } }
  if (act !== PQ.act) { PQ.act = act; $('#pqAct').dataset.k = act || ''; } rndShow($('#pqAct'), !!act); }
// THE QUEST BUTTON: wherever the trophy shows (any place in the town scene), from the moment you have the bottle; out of the way while a cutscene plays
function pqBtnTick() { const nb = $('#pqBtn'), m = WL.me, bb = $('#boardBtn'); if (!nb) return; const loc = m && m.loc, am = typeof AMETHYST !== 'undefined' && loc === AMETHYST && typeof AM !== 'undefined';
  const busy = PQ.trap || PQ.fix || PQ.cb || (loc === SEA && OC.cut) || (PQ.surv && PQ.surv.cut) || (am && (AM.trap || AM.fight || (AM.surv && AM.surv.cut) || AM.stoneT >= 0)) || (window.jwBusy && jwBusy());
  const show = !!(PQ.s >= 1 && m && scene === scenes.town && bb && bb.style.display !== 'none' && !busy && !document.querySelector('.modal.on') && $('#joy').classList.contains('on'));
  if (nb.classList.contains('on') !== show) { nb.classList.toggle('on', show); if (show) pqBtnPlace(); }
  try { pqGuideTick(m); } catch (e) { console.error(e); } }
{ const fr = scenes.town.frame; scenes.town.frame = function (dt, t) { const r = fr.call(this, dt, t); try { pqBtnTick(); } catch (e) { console.error(e); } return r; }; }
// in the trophy's column, 50 px under it; on a short landscape screen that would sit on the joystick, so there it goes beside the trophy instead (the same 2 px gap)
function pqBtnPlace() { const nb = $('#pqBtn'), j = $('#joy'), ph = $('#phone'); if (!nb || !ph) return; nb.classList.remove('side');
  if (!ph.classList.contains('land') || !j || !nb.classList.contains('on')) return; const a = nb.getBoundingClientRect(), b = j.getBoundingClientRect(); if (b.height && a.bottom > b.top - 4) nb.classList.add('side'); }
addEventListener('resize', () => setTimeout(pqBtnPlace, 120));
// walked up into someone (pushing the stick toward them, right beside them): they talk, as Pip does (mine.js MNH.joy)
function pqWalkUp(m, J) { if (!PQ.J || !PQ.artOk || PQ.talk || PQ.cb || OC.sail || seaBusy() || OC.cut || PQ.fix || PQ.trap || (PQ.surv && PQ.surv.cut) || !J || m.loc !== SEA) return false;
  const jl = Math.hypot(J.x, J.y); if (jl < .3) return false;
  const toward = (p, r) => { const dx = p[0] - m.x, dy = p[1] - m.y, d = Math.hypot(dx, dy); return d < r && d > 0 && (J.x * dx + J.y * dy) / (jl * d) > .55; };
  if (PQ.s < 5 && pqOnIsle(m, 'cove') && toward(pqAt('cove', pqIsle('cove').spots.blight), 22)) { blightTalk(); return !!PQ.talk; }
  if (PQ.s >= 5 && pqOnIsle(m, 'amethyst')) for (let i = 0; i < 3; i++) if (toward(pqSurvAt(i, 0), 20)) { survTalk(); return !!PQ.talk; }
  return false; }
function pirateWrap() { if (pirateWrap.done || typeof SEH === 'undefined') return; pirateWrap.done = true;
  const fr = SEH.frame; SEH.frame = (m, people, dt, t, H) => { try { pqTick(m, dt, t); const x = pqPeople(m, t); if (x.length) people = people.concat(x); } catch (e) { console.error(e); } return fr(m, people, dt, t, H); };
  const tp = SEH.tap; SEH.tap = (e, m, x, y) => { if (PQ.trap || PQ.fix || PQ.cb || (PQ.surv && PQ.surv.cut && !PQ.talk)) return true; if (PQ.talk) { pqNext(); return true; }
    if (PQ.J && !OC.sail && !seaBusy() && !OC.cut) { if (PQ.s < 5 && PQ.artOk && pqOnIsle(m, 'cove')) { const B = pqAt('cove', pqIsle('cove').spots.blight); if (Math.abs(x - B[0]) < 12 && y > B[1] - 42 && y < B[1] + 5) { if (sea3()) wlGo(m, B[0] - 17, B[1] + 9, blightTalk); else wlGo(m, B[0], B[1] + 15, blightTalk); return true; } }
      if (PQ.s >= 5 && PQ.artOk && pqOnIsle(m, 'amethyst')) for (let i = 0; i < 3; i++) { const p = pqSurvAt(i, 0); if (Math.abs(x - p[0]) < 12 && y > p[1] - 40 && y < p[1] + 5) { const C = pqAt('amethyst', pqIsle('amethyst').spots.camp[1]); wlGo(m, C[0], C[1] + 16, survTalk); return true; } } }
    return tp(e, m, x, y); };
  const jy = SEH.joy; SEH.joy = (m, J) => { try { if (pqWalkUp(m, J)) return true; } catch (e) { console.error(e); } return jy ? jy(m, J) : false; };
  const ws = wlStep; wlStep = function (e, dt) { if (e === WL.me && e.loc === SEA && (PQ.talk || PQ.fix || PQ.trap || PQ.cb || (PQ.surv && PQ.surv.cut))) { e.walk = false; e.path = []; return; } return ws(e, dt); };
  const jv = joyVec; joyVec = function () { const m = WL.me; return m && m.loc === SEA && scene === scenes.town && (PQ.fix || PQ.trap || PQ.cb || (PQ.surv && PQ.surv.cut)) ? null : jv(); };
  const q = quiet; quiet = function (now) { const m = WL.me; if (m && m.loc === SEA && scene === scenes.town && (PQ.talk || PQ.fix || PQ.trap || PQ.cb || PQ.surv || PQ.chips.length)) return false; return q(now); }; }
setInterval(() => { if (scene !== scenes.town || !WL.me) { const q = $('#pqBtn'); if (q && q.classList.contains('on')) q.classList.remove('on'); }   /* (the Quest button stayed on the Home screen: its own tick runs in the town only) */ if (scene !== scenes.town || !WL.me || WL.me.loc !== SEA) { for (const id of ['#pqAct']) { const b = $(id); if (b && b.classList.contains('on')) { b.classList.remove('on'); b.dataset.k = ''; } } PQ.act = null; if (PQ.talk) pqHush(); if (PQ.trap && !PQ.trap.ask) pqTrapEnd(); if (PQ.surv && PQ.surv.cut && !PQ.back) { PQ.surv = null; hallBars(false); } if (PQ.cb) { PQ.cb = null; hallBars(false); $('#phone').classList.remove('pqCut'); } } }, 400);

/* ---------- the buttons: Patch (1 Dec, his note: round, like the fishing button: index.html rndBtn, a hammer on it; sea.js's boat button gives way to it),
   and THE QUEST BUTTON (batch 3, it replaced the bottle button in the same place): the same button as the chat and the trophy above it, in their column,
   the same gap below the trophy as the trophy has below the chat (50 px; 50 in landscape too). Its picture is his own button (assets/buttons/leaderboard-2.png,
   both states) with the trophy taken out and a rolled quest scroll drawn in to his icon recipe (assets/pirate/quest-btn.png, tools/make_jewel.py quest_btn).
   It is styled exactly as BTN-CSS styles #chatBtn and #boardBtn (48 x 48, his 16 x 16 art at 3x, pressed = the lower half). It opens the quest panel
   (pqQuest): the game's own panel, one goal line, the steps done, and the bottle's note and the island's shape to look at again. ---------- */
// (4 Dec) QUEST GUIDANCE's looks (the code is at the end of the quest part, PQ_STEPS): the panel's items row (.pqqi) and step ticks (.pqqs), the red "!" on the
// button, the "QUEST UPDATED" banner (#pqBan, the sea's NEW ISLAND banner's colours: navy, gold line, gold studs) and the plain line at the top (#pqTop)
const PQ_GUIDE_CSS = '#pqQuest .pqqi{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 10px}#pqQuest .pqqi:empty{display:none}'
  + '#pqQuest .pqit{display:flex;align-items:center;gap:7px;min-height:38px;box-sizing:border-box;margin:0;padding:3px 10px 4px 6px;background:#16233f;border:3px solid #1a1430;border-radius:5px;font-size:14px;line-height:1;color:#f1e9ff}'
  + '#pqQuest .pqit canvas{image-rendering:pixelated;flex:none;display:block}#pqQuest .pqit .ic,#pqQuest .pqit img{flex:none}#pqQuest .pqit .lo{color:#ffb4a8}#pqQuest .pqit .ok{color:#9be8a8}'
  + '#pqQuest .pqqs{display:flex;flex-direction:column;gap:5px;margin:-4px 0 12px 2px}#pqQuest .pqqs:empty{display:none}#pqQuest .pqqs div{display:flex;align-items:center;gap:8px;font-size:15px;line-height:1.2}'
  + '#pqQuest .pqqs .no{opacity:.62}#pqQuest .pqqs .bx{flex:none;width:14px;height:14px;box-sizing:border-box;border:3px solid #1a1430;background:#3a3052;box-shadow:inset 0 0 0 1px #6a6788}'
  + '#pqQuest .pqqt,#pqQuest .smB5{display:none!important}#pqQuest .pqqd:not(:empty){border-top:2px solid #ffffff18;padding-top:9px;margin-bottom:0}'
  + '#phone #pqBtn.new::after{content:"!";position:absolute;right:-6px;top:-6px;width:18px;height:18px;box-sizing:border-box;background:#e43b44;border:2px solid #1a1430;border-radius:4px;color:#fff;font:400 13px/14px "Pixelify Sans",system-ui,sans-serif;text-align:center;box-shadow:0 2px 0 #0009;animation:pqNew 1.6s steps(1) infinite}'
  + '@keyframes pqNew{0%,72%{transform:translateY(0)}78%{transform:translateY(-2px)}86%{transform:translateY(0)}}'
  + '#pqBan{position:absolute;left:50%;top:calc(58px + env(safe-area-inset-top));width:max-content;min-width:210px;max-width:calc(100% - 36px);box-sizing:border-box;padding:6px 16px 8px;border:2px solid #01032e;border-radius:3px;text-align:center;z-index:30;pointer-events:none;opacity:0;transform:translate(-50%,-14px);transition:opacity .22s ease-in,transform .22s ease-in;'
  + 'background:linear-gradient(#ffd25e,#ffd25e) left 3px top 3px/2px 2px no-repeat,linear-gradient(#ffd25e,#ffd25e) right 3px top 3px/2px 2px no-repeat,linear-gradient(#ffd25e,#ffd25e) left 3px bottom 3px/2px 2px no-repeat,linear-gradient(#ffd25e,#ffd25e) right 3px bottom 3px/2px 2px no-repeat,#16233f;box-shadow:inset 0 0 0 1px #ffd25e,inset 0 0 0 2px #01032e,0 4px 0 #0009}'
  + '#pqBan.on{opacity:1;transform:translate(-50%,0);transition:opacity .16s ease-out,transform .45s cubic-bezier(.22,1.55,.45,1);pointer-events:auto;cursor:pointer}'
  + '#pqBan b{display:block;font-size:12px;font-weight:400;letter-spacing:2px;color:#8fd6ff;margin-bottom:3px}#pqBan span{display:block;font-size:16px;line-height:1.2;color:#fff}'
  + '#pqTop{position:absolute;left:50%;top:calc(60px + env(safe-area-inset-top));transform:translateX(-50%);width:max-content;max-width:calc(100% - 172px);display:none;align-items:center;gap:6px;padding:3px 9px 4px;background:#0b0918b0;border-radius:4px;color:#f1e9ff;font-size:14px;line-height:1.2;text-align:center;pointer-events:none;z-index:5;text-shadow:0 1px 0 #000}'
  + '#pqTop.on{display:flex}#pqTop canvas{width:22px;height:22px;image-rendering:pixelated;flex:none;margin-left:-3px}'
  + '#phone.pqCut .rndBtn,#phone.pqCut #pqBtn,#phone.pqCut #fishRodBtn{display:none!important}'
  + '#phone#phone:is(.hasHbar,#_x._x) #hallBar .lrow{visibility:hidden}'   // (23 Dec 2026: sideways your coins stood out from under the film bar)
  + '#phone.land #pqBan{top:10px}#phone.land #pqTop{top:12px;max-width:calc(100% - 330px)}';
// what to do now, at each step (the panel's one line), and the line for each step done. 8 is naval.js's (the ship refitted); 9 is batch 4's placeholder
const PQ_GOAL = ['', 'Follow the riddle in the bottle', "Patch the four holes in Blight's ship", "Sail Blight's ship to Amethyst Cay", 'Beat the Crab King', 'Talk to the survivors',
  "Find the rock cut to the stone's shape", "Fix Blight's old ship for battle", 'Sail into the fog', 'Sail into the fog'];
const PQ_DONE = ['', 'Found a message in a bottle', 'Met Captain Blight at Dead Calm Cove', "Patched Blight's ship", 'Sailed to Amethyst Cay', 'Beat the Crab King and got the Seeing Stone',
  'Learned that Blight tricked you', "Saw Blight's island in the Seeing Stone", "Refitted Blight's ship for battle"];
(() => {
  const b = rndBtn('pqAct', 'hammer', 'Patch');
  /* (23 Dec 2026) the hammer goes the moment it is tapped and the rod's button slides into its place: the same finger, lifting, then began to fish, and a second quick tap went to whatever was behind it */
  { let t = -1e9; window.addEventListener('pointerdown', e => { if (b.contains(e.target)) t = performance.now(); }, true); for (const k of ['pointerdown', 'click']) window.addEventListener(k, e => { if (performance.now() - t < 450 && !b.contains(e.target) && (e.target === cv || e.target.closest('.rndBtn,#fishRodBtn'))) { e.preventDefault(); e.stopImmediatePropagation(); } }, true); }
  b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); if (b.dataset.k === 'patch') pqPatch(); });
  const n = document.createElement('button'); n.id = 'pqBtn'; n.className = 'btn dark'; n.title = 'Quest'; $('#boardBtn') ? $('#boardBtn').after(n) : $('#fishRodBtn').after(n);
  n.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); pqQuest(); });
  const art = 'assets/pirate/quest-btn.png?v=' + (typeof av === 'function' ? av('assets/pirate/quest-btn.png') : BUILD);
  const ref = $('#beerModal'), d = document.createElement('div'); d.className = 'modal'; d.id = 'pqNote'; d.innerHTML = '<div class="pqp">' + PQ_RIDDLE.map(l => `<p>${l}</p>`).join('') + '</div>'; ref.parentNode.insertBefore(d, ref); d.onclick = () => { d.classList.remove('on'); sfx('close'); };
  const q = document.createElement('div'); q.className = 'modal panel'; q.id = 'pqQuest'; ref.parentNode.insertBefore(q, ref);
  q.innerHTML = `<div class="pqqh"><span>QUEST</span><button class="btn dark" id="pqQX">${typeof ic === 'function' ? ic('cross', 2, 'solo') : 'X'}</button></div><div class="pqqi"></div><div class="pqqg"></div><div class="pqqs"></div><div class="pqqd"></div><div class="pqqt"><button class="btn dark" id="pqQNote" title="The note"><canvas width="16" height="15"></canvas></button><button class="btn dark" id="pqQIsle" title="His island"><canvas width="74" height="70"></canvas></button></div>`;
  q.querySelector('#pqQX').onclick = () => { q.classList.remove('on'); sfx('close'); };
  q.querySelector('#pqQNote').onclick = () => { q.classList.remove('on'); pqNote(); };
  q.querySelector('#pqQIsle').onclick = () => { q.classList.remove('on'); const v = $('#pqIsle'); v.classList.add('on'); sfx('pq_note'); };
  const v = document.createElement('div'); v.className = 'modal'; v.id = 'pqIsle'; v.innerHTML = '<canvas width="74" height="70"></canvas>'; ref.parentNode.insertBefore(v, ref); v.onclick = () => { v.classList.remove('on'); sfx('close'); };
  /* a tap beside the note, or beside the island's shape, puts it away too */
  window.addEventListener('pointerdown', e => { const o = d.classList.contains('on') ? d : v.classList.contains('on') ? v : null; if (!o || o.contains(e.target)) return; o.classList.remove('on'); if (e.target === cv) { e.preventDefault(); e.stopPropagation(); sfx('close'); } }, true);
  const st = document.createElement('style');
  st.textContent = '#pqBtn{position:absolute;left:10px;top:calc(216px + env(safe-area-inset-top));z-index:23;display:none;pointer-events:auto;cursor:pointer}#pqBtn.on{display:flex}#phone.land #pqBtn{left:calc(10px + var(--sl));top:210px}#phone.land #pqBtn.side{left:calc(60px + var(--sl));top:160px}'
    + `#phone #pqBtn#pqBtn{width:48px;height:48px;flex:0 0 48px;padding:0!important;border:0!important;background:url(${art}) 0 0/48px 96px no-repeat!important;background-origin:border-box!important;background-clip:border-box!important;clip-path:none!important;image-rendering:pixelated;font-size:0!important;transform:none!important}`
    + '#phone #pqBtn#pqBtn:active{background-position:0 -48px!important}'
    + '#phone:not(.land):is(.hasChat,#_x._x) #pqBtn,#phone:not(.land).hasModal.hasModal #pqBtn{visibility:hidden}'
    + '#pqNote{padding:10px;z-index:10;bottom:auto;top:calc(120px + env(safe-area-inset-top));background:#16233f;border:3px solid #1a1430;border-radius:6px;box-shadow:0 5px 0 #0009}'
    + '#pqNote .pqp{background:#f4e3b0;border:3px solid #c9a35a;box-shadow:inset 0 0 0 3px #e8d090;border-radius:4px;padding:16px 14px 14px;color:#4a2a1c;text-align:center}#pqNote p{margin:0 0 9px;font-size:16px;line-height:1.3}#pqNote p:last-child{margin:0}'
    + '#phone.land #pqNote{top:14px;left:0;right:0;margin:0 auto;width:min(430px,70vw)}'
    + '#pqQuest{z-index:10;bottom:auto;top:calc(120px + env(safe-area-inset-top));padding:10px 12px 12px;text-align:left}#pqQuest .pqqh{display:flex;justify-content:space-between;align-items:center;margin-bottom:8px}#pqQuest .pqqh span{font-size:12px;letter-spacing:2px;opacity:.75}'
    + '#pqQuest .pqqg{font-size:19px;line-height:1.25;color:#ffd25e;margin:0 0 10px}#pqQuest .pqqd{display:flex;flex-direction:column;gap:5px;margin-bottom:10px}#pqQuest .pqqk{display:flex;align-items:center;gap:8px;font-size:14px;opacity:.85}#pqQuest .pqqk .ic,#pqQuest .pqqk svg,#pqQuest .pqqk img,#pqQuest .pqqk canvas{flex:none}'
    + '#pqQuest .pqqt{display:flex;gap:8px}#pqQuest .pqqt .btn{padding:6px 10px 8px;display:flex;align-items:center;justify-content:center}#pqQuest .pqqt canvas{image-rendering:pixelated}#pqQNote canvas{width:32px;height:30px}#pqQIsle canvas{width:37px;height:35px}'
    + '#pqIsle{z-index:10;bottom:auto;top:calc(140px + env(safe-area-inset-top));padding:14px;background:#16233f;border:3px solid #1a1430;border-radius:6px;box-shadow:0 5px 0 #0009;text-align:center}#pqIsle canvas{width:222px;height:210px;image-rendering:pixelated}'
    + '#phone.land #pqQuest,#phone.land #pqIsle{top:14px;left:0;right:0;margin:0 auto;width:min(430px,70vw)}'
    + PQ_GUIDE_CSS;
  document.head.appendChild(st);
})();
function pqQuest() { if (PQ.s < 1) return; const q = $('#pqQuest'), G = pqGuide(true), tick = typeof ic === 'function' ? ic('check', 2) : '';
  q.querySelector('.pqqg').textContent = G.text;
  q.querySelector('.pqqs').innerHTML = G.ticks.map(([l, ok]) => ok ? `<div>${tick}<span>${l}</span></div>` : `<div class="no"><i class="bx"></i><span>${l}</span></div>`).join('');   // (what this step is made of: done / still to do)
  q.querySelector('.pqqd').innerHTML = PQ_DONE.slice(1, Math.min(PQ.s, PQ_DONE.length - 1) + 1).filter(Boolean).map(l => `<div class="pqqk">${tick}<span>${l}</span></div>`).join('');
  pqItemsUI(q.querySelector('.pqqi'), G.items);
  PQG.read = G.key; pqGSave(); const nb = $('#pqBtn'); if (nb) nb.classList.remove('new'); if (PQG.pend && PQG.pend.key === G.key) PQG.pend = null;   // (opened: the update has been seen)
  document.querySelectorAll('.modal.on').forEach(m => m.classList.remove('on')); q.classList.add('on'); sfx('pq_note'); }
function pqNote() { if (PQ.s < 1) return; document.querySelectorAll('.modal.on').forEach(q => q.classList.remove('on')); $('#pqNote').classList.add('on'); sfx('pq_note'); }
// fishing.js: the bottle has been landed (fland said so). The card, then the note
window.pirateBottle = r => { pqSet(Math.max(PQ.s, (r && r.pq) | 0, 1)); itemGot('MESSAGE IN A BOTTLE', PQ_BOTTLE, '150,220,255', pqNote); };

/* ---------- THE LAB (sea.js's Sea menu): each puts the lab's player at that point of the quest, with what they need ----------
   'cast' not started, the next deep cast is the bottle (on the deck) | 'bottle' you hold it (on the deck) | 'blight' you have met him: at her side with
   20 wood | 'patched' she is whole: beside her | 'cay' at her wheel, off Amethyst Cay's jetty | 'after' the fight is won: the stone, then the survivors |
   'reset' nothing yet */
window.pirateLab = k => { if (!pqLab()) { toast('Only in the lab on this computer'); return; } if (!PQ.J || !PQ.ship) { toast('The pirate quest is still loading'); return; }
  document.querySelectorAll('.modal.on').forEach(q => q.classList.remove('on')); if (PQ.talk) pqHush(); if (PQ.trap) pqTrapEnd(); if (PQ.surv) { PQ.surv = null; hallBars(false); } PQ.fix = null; PQ.fight = false; PQ.told = false; PQ.done = 0; PQ.armed = true;
  const set = (s, h) => { PQL.s = s; PQL.h = s >= 3 ? 15 : h | 0; delete PQL.next; pqSave(); pqSet(PQL.s, PQL.h); };
  const sea = fn => { const f = () => { seaLab(); const t0 = performance.now(), iv = setInterval(() => { const m = WL.me; if (m && m.loc === SEA && scene === scenes.town && !WL.fading && OC.layers) { clearInterval(iv); if (OC.cut) cutEnd(true); setTimeout(() => fn(WL.me), 80); } else if (performance.now() - t0 > 9000) clearInterval(iv); }, 60); };
    if (scene === scenes.town && WL.me) f(); else go('town', () => setTimeout(f, 450)); };
  const foot = (m, p, dir, shipAt) => { pqBerthFit(); OC.sail = false; OC.hop = OC.dock = null; OC.boat = OC.mine; seaMoorBoat(PQ.moor.jetty, OC.mine); seaMoorBoat(shipAt, PQ.ship); m.x = p[0]; m.y = p[1]; m.dir = dir; m.path = []; m.todo = null; m.walk = false; OC.camOk = false; pqArt(); netMove(); };
  if (k === 'reset') { set(0, 0); if (WL.me && WL.me.loc === SEA) seaEnterHook(); toast('Pirate quest reset'); return; }
  if (k === 'cast') { set(0, 0); PQL.next = 1; pqSave(); sea(() => toast('The next deep cast brings the bottle up')); return; }
  if (k === 'bottle') { set(1, 0); sea(() => {}); return; }
  if (k === 'blight' || k === 'patched') { set(k === 'blight' ? 2 : 3, 0); if (k === 'blight' && window.matLab) matLab(true, matHave().stone, Math.max(pqWood(), PQ_WOOD * PQ_HOLES)); sea(m => { const q = OC.moors[PQ.moor.cove]; foot(m, [q.foot[0], q.foot[1]], 'back', PQ.moor.cove); }); return; }
  if (k === 'cay') { set(3, 0); PQ.told = true; sea(m => { const q = OC.moors[PQ.moor.amethyst], B = PQ.ship; seaMoorBoat(PQ.moor.jetty, OC.mine); B.at = -1; B.x = q.x; B.y = q.y + 110; B.a = -Math.PI / 2; B.v = 0; B.av = 0; OC.boat = B; OC.sail = true; m.x = B.x; m.y = B.y; OC.camOk = false; pqArt(); netMove(); }); return; }
  if (k === 'after') { set(5, 0); sea(m => { foot(m, pqAt('amethyst', pqIsle('amethyst').spots.after), 'front', PQ.moor.amethyst); OC.boat = PQ.ship; itemGot('THE SEEING STONE', PQ_STONE, '190,120,255', () => pqSurvStart(true)); }); return; } };
pirateWrap();

/* ================= QUEST GUIDANCE (4 Dec 2026, his ask: "update the Quest button to show what the player needs to do next and help them a bit ... make sure
   this is in effect for every quest update and there is a notification of a new update on the quest button. even when they are on an island with something
   they have to do, have it say at the top what they have to do in plain text. i want current maps, objects, tools, quest items, etc to be at the top of the
   Quest button if NEEDED")
   PQ_STEPS: ONE TABLE for every step of the quest and the steps inside one (pqStage: '7a' / '7b', '10a' - '10d', '14a' / '14b'). Each has:
     goal   the one line: where to go and what to do. The panel's gold line, the banner, the line at the top of the screen.
     at     where it happens: {place: true (the goal line) | 'a line for when you are there' | fn -> a line, or null (nothing to do there now)}. While you are
            there, that line shows at the top of the screen. Places (pqWhere): cove amethyst key reef smug deep rot (an island: near it at sea, on it, or its
            own place for Amethyst Cay), hall (the Sunken Hall), rotw (Blight's Workshop), fog (the fog bank; at 8 the whole north)
     to     fn -> [x, y] on the sea: while you sail (or stand on the big ship) the line shows the goal and an arrow that way (none once it is on the screen)
     ticks  fn -> [[line, done], ...]: the parts of this step, ticked in the panel
     items  fn -> [[item, n], ...]: what you hold or need that matters now (PQ_ITEMS), at the top of the panel; a tap opens the ones you can look at
   THE UPDATE: when the goal's words change (a new step, a new part of one, or step 11's list getting shorter), a red "!" sits on the quest button until the
   panel is opened (m2_pq_read), and a banner drops in at the top, "QUEST UPDATED" and the goal, with a chime (once a goal: m2_pq_ban). It waits for
   cutscenes, fights, cards and panels to end. Nothing at all before the bottle (pq 0).
   THE COVE BEAT (pq 7, between the reveal and the refit): back at Dead Calm Cove Blight is gone (one of his sealed bottles lies where he stood). Walk up to
   his spot: bars, the camera looks at it, you say "He's gone..." / "Let's get ready for battle." (speech over your head, as fog.js's crew lines), the server
   is told (pqCove, functions/pirate.js: pqx.cove; functions/naval.js refuses the refit before it), the goal becomes "Upgrade the ship for battle" and the
   refit panel opens. naval.js's nvOpen is wrapped so the refit cannot be opened before it. ---------- */
const pqIs = k => OC.J && OC.J.isles[k], pqMid = k => { const I = pqIs(k); return I ? [I.cx, I.cy] : null; };
const pqHer = () => !!(PQ.ship && OC.sail && OC.boat === PQ.ship), pqHerAt = () => (PQ.ship ? [PQ.ship.x, PQ.ship.y] : null);   // (Blight's ship, later The Reckoning: one boat, PQ.ship)
const pqHas = k => !!(window.peteHas && peteHas(k)), pqB5 = k => !!(window.b5Has && b5Has(k));
const pqN = n => Number(n || 0).toLocaleString('en-US'), pqCnt = o => Object.values(o || {}).filter(Boolean).length, pqBits = h => [0, 1, 2, 3].filter(i => h & (1 << i)).length;
const pqAnd = a => (a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]);
const PQ_B5 = [['ghost', 'reef', 'Wreck Reef', 'Ghost crew'], ['map', 'smug', 'Smuggler’s Cove', 'Fog chart'], ['lantern', 'deep', 'Brinekin Deep', 'Brinekin lantern']];
const pqB5Left = () => PQ_B5.filter(b => !pqB5(b[0]));
const pqNear = keys => { const m = WL.me, p = OC.sail && OC.boat ? OC.boat : m; let best = null, bd = 1e12; for (const k of keys) { const c = pqMid(k); if (!c || !p) continue; const d = Math.hypot(c[0] - p.x, c[1] - p.y); if (d < bd) { bd = d; best = c; } } return best; };
const pqYard = id => (typeof KRN !== 'undefined' && KRN.yard.find(q => q.id === id)) || {name: id};
const pqCost = it => [it.wood ? pqN(it.wood) + ' wood' : '', it.coins ? pqN(it.coins) + ' coins' : '', it.iron ? it.iron + ' iron plates' : '', it.cry ? it.cry + ' crystals' : ''].filter(Boolean).join(' + ');
const pqYardTicks = () => [...['hull', 'deck', 'rig'].map(id => { const it = pqYard(id); return [`${it.name}: ${pqCost(it)}`, pqHas(id)]; }), ['Launch her from his slip', PQ.s >= 11]];
const pqYardItems = id => { const it = pqYard(id); return it.wood && !pqHas(id) ? [['wood', it.wood]] : []; };
const pqNav = k => (typeof NAV !== 'undefined' ? NAV[k] : {hullWood: 60, plates: 8, guns: 4, gunCoins: 2500}[k]);
const pqNvSt = () => (typeof NV !== 'undefined' && NV.st) || {h: 0, i: 0, g: 0};
const pqFogMouth = () => (typeof FGN !== 'undefined' ? FGN.lane[0] : [2560, 1800]);
const pqRotAt = () => (window.rotSpot && rotSpot('land')) || pqMid('rot') || [2975, 560];
const pqLit = () => (typeof DP !== 'undefined' && DP.H && DP.H.lit ? DP.H.lit.filter(Boolean).length : 0);

const PQ_STEPS = {
  1: {goal: 'Read the riddle, then sail north to find who sent the bottle', at: {cove: 'Find who sent the bottle'}, to: () => pqMid('cove'), items: () => [['note']]},
  2: {goal: 'Patch the 4 holes in Blight’s ship (5 wood each)', at: {cove: 'Walk up to each hole in Blight’s ship and tap the hammer'}, to: () => pqMid('cove'),
      ticks: () => [[`Holes patched: ${pqBits(PQ.h)} / ${PQ_HOLES}`, PQ.s >= 3]], items: () => [['wood', (PQ_HOLES - pqBits(PQ.h)) * PQ_WOOD]]},
  3: {goal: 'Sail Blight’s ship west to Amethyst Cay', at: {cove: () => (pqHer() ? null : 'Board Blight’s ship and sail her west to Amethyst Cay'), amethyst: 'Walk up the path to the cave by the volcano'},
      to: () => (pqHer() ? pqMid('amethyst') : pqHerAt())},
  4: {goal: 'Beat the Crab King on Amethyst Cay', at: {amethyst: 'Go back up the path to the cave and face the Crab King'}, to: () => pqMid('amethyst')},
  5: {goal: 'Talk to the survivors at their camp on Amethyst Cay', at: {amethyst: true}, to: () => pqMid('amethyst'), items: () => [['stone']]},
  6: {goal: 'Find the rock cut to the Seeing Stone’s shape on Amethyst Cay', at: {amethyst: () => (typeof JW !== 'undefined' && (JW.ring || JW.float || JW.cut || JW.gl) ? null : 'Climb to the east ledge and walk up to the rock cut like the stone')}, to: () => pqMid('amethyst'), items: () => [['stone']]},
  '7a': {goal: 'Go back to Dead Calm Cove and look for Blight', at: {cove: 'Look for Blight where he stood'}, to: () => pqMid('cove'), items: () => [['skull']]},
  '7b': {goal: 'Upgrade the ship for battle', at: {cove: 'Walk to Blight’s ship and tap the hammer to upgrade her'}, to: () => pqMid('cove'),
      ticks: () => { const S = pqNvSt(), g = S.g | 0; return [[`New hull: ${pqNav('hullWood')} wood`, !!S.h], [`Iron plating: ${pqNav('plates')} iron plates (the Blacksmith makes them)`, !!S.i], [`Cannons: ${g} / ${pqNav('guns')} (${pqN(pqNav('gunCoins'))} coins each)`, g >= pqNav('guns')]]; },
      items: () => { const S = pqNvSt(); return [...(S.h ? [] : [['wood', pqNav('hullWood')]]), ...(S.i ? [] : [['iron', pqNav('plates')]])]; }},
  8: {goal: 'Sail the upgraded ship north into the fog', at: {cove: () => (pqHer() ? null : 'Board her and sail north into the fog'), fog: 'Keep sailing north'}, to: () => (pqHer() ? [2975, 990] : pqHerAt()), items: () => [['skull']]},
  9: {goal: 'Find out where you washed up', at: {key: 'Talk to the old sailor on the beach'}, to: () => pqMid('key')},
  '10a': {goal: 'Build a new ship with Pete: start with her keel and hull', at: {key: 'Talk to Pete to build her keel and hull'}, to: () => pqMid('key'), ticks: pqYardTicks, items: () => pqYardItems('hull')},
  '10b': {goal: 'Build The Reckoning’s deck and cabin with Pete', at: {key: 'Talk to Pete to build her deck and cabin'}, to: () => pqMid('key'), ticks: pqYardTicks, items: () => pqYardItems('deck')},
  '10c': {goal: 'Fit The Reckoning’s masts and sails with Pete', at: {key: 'Talk to Pete to fit her masts and sails'}, to: () => pqMid('key'), ticks: pqYardTicks},
  '10d': {goal: 'Launch The Reckoning from Pete’s slip', at: {key: 'Talk to Pete to launch her'}, to: () => pqMid('key'), ticks: pqYardTicks},
  11: {goal: () => { const L = pqB5Left(); return L.length ? 'Visit ' + pqAnd(L.map(b => b[2])) : 'Sail for the fog'; },
      at: {reef: () => (pqB5('ghost') ? null : `Find the ghosts’ lost things and give them back (${typeof RF !== 'undefined' && RF.st ? pqCnt(RF.st.fr) : 0} / 4)`),
           smug: () => (pqB5('map') ? null : 'Find Captain Isla in her den and win her cannon duel'),
           deep: () => (pqB5('lantern') ? null : 'Sail into the ring of pillars'), hall: () => (pqB5('lantern') ? null : pqLit() > 3 ? 'The door is open' : `Carry the pearl and light the braziers (${pqLit()} / 4)`)},
      to: () => pqNear(pqB5Left().map(b => b[1])), ticks: () => PQ_B5.map(b => [`${b[3]} (${b[2]})`, pqB5(b[0])]), items: () => [['chart']]},
  12: {goal: 'Sail The Reckoning into the fog and follow the chart’s lane', at: {fog: 'Follow the chart’s lane: the lantern burns the fog away'}, to: () => (pqHer() ? pqFogMouth() : pqHerAt()),
      items: () => [['chart'], ['lantern'], ['ghost'], ['harpoon'], ['skull']]},
  13: {goal: 'Land on the skull island and find Blight', at: {rot: 'Find Blight on his dock', rotw: 'Find Blight on his dock outside', fog: 'Sail on north to the skull island'}, to: pqRotAt, items: () => [['skull']]},
  '14a': {goal: 'Claim Blight’s hoard in his workshop', at: {rot: 'Go into Blight’s workshop and open his chest', rotw: 'Open Blight’s hoard'}, to: pqRotAt},
  '14b': {goal: 'Quest complete'}};

// the things that can show at the top of the panel: what each is (its picture, a count, and what a tap opens)
const PQ_GHOST = pxIcon(['.....KKKKKK.....', '...KKHHHHHHKK...', '..KHHHHWWHHHHK..', '.KKKKKKKKKKKKKK.', '..KLLLLLLLLLLK..', '.KLLLLLLLLLLLLK.', '.KLLKKLLLLKKLLK.', '.KLLKKLLLLKKLLK.',
  '.KLLLLLLLLLLLLK.', '.KLLLLLKKLLLLLK.', '.KGLLLLLLLLLLGK.', '.KGGLLLLLLLLGGK.', '.KGGGLLLLLLGGGK.', '.KGGKGGGGGGKGGK.', '.KGK.KGGGGK.KGK.', '..K...KKKK...K..'], {K: PQ_K, L: '#d8fff4', G: '#8fd8c8', H: '#3a3052', W: '#f3ecd6'});   // (the ghost crew: a little ghost in a tricorn)
const PQ_ITEMS = {
  note: () => ({name: 'Riddle', cv: PQ_BOTTLE, view: pqNote}),
  stone: () => ({name: 'Seeing Stone', cv: PQ_STONE}),
  skull: () => { const sk = window.jwSkull && jwSkull(); if (!sk) { pqSkullWait(); return null; } return {name: 'Blight’s island', cv: pqSkullTint(sk), sc: .5, view: pqIsleShow}; },
  chart: () => (pqB5('map') && typeof SM_ICON !== 'undefined' ? {name: 'Fog chart', cv: SM_ICON.chart, view: () => smChartShow(true)} : null),
  lantern: () => { if (!pqB5('lantern')) return null; let c = null; try { if (!IMG['stack/dp_lantern'] && typeof dpLantArt === 'function') dpLantArt(); c = stackFrame('dp_lantern', 0, 0); } catch (e) {} return {name: 'Brinekin lantern', cv: c}; },
  ghost: () => (pqB5('ghost') ? {name: 'Ghost crew', cv: PQ_GHOST} : null),
  harpoon: () => (pqHas('harpoon') && typeof KR_ICON !== 'undefined' ? {name: 'Harpoon gun', cv: KR_ICON.harpoon} : null),
  wood: n => (n > 0 ? {name: 'Wood', html: window.matIcon ? matIcon('wood', 2) : '', have: pqWood(), need: n} : null),
  iron: n => (n > 0 ? {name: 'Iron plates', cv: typeof NV_PLATE !== 'undefined' ? NV_PLATE : null, have: typeof NV !== 'undefined' ? NV.iron | 0 : 0, need: n} : null)};
function pqSkullTint(sk) { if (PQG.skT && PQG.skT.src === sk) return PQG.skT.c; const c = mk(sk.width, sk.height), x = c.getContext('2d'); x.drawImage(sk, 0, 0); x.globalCompositeOperation = 'source-atop'; x.fillStyle = 'rgba(170,90,255,.35)'; x.fillRect(0, 0, c.width, c.height); PQG.skT = {src: sk, c}; return c; }
function pqSkullWait() { if (PQG.skW || !window.jwArt) return; const a = jwArt(); if (!a || !a.then) return; PQG.skW = true; a.then(() => { PQG.skW = false; if ($('#pqQuest').classList.contains('on') && window.jwSkull && jwSkull()) pqQuest(); }, () => { PQG.skW = false; }); }
function pqIsleShow() { const sk = window.jwSkull && jwSkull(); if (!sk) return; const c = $('#pqIsle canvas'), x = c.getContext('2d'); x.clearRect(0, 0, c.width, c.height); x.drawImage(pqSkullTint(sk), 0, 0); document.querySelectorAll('.modal.on').forEach(q => q.classList.remove('on')); $('#pqIsle').classList.add('on'); sfx('pq_note'); }
function pqItemsUI(el, list) { el.innerHTML = '';
  for (const [k, n] of list || []) { let it = null; try { it = PQ_ITEMS[k] && PQ_ITEMS[k](n); } catch (e) { console.error(e); } if (!it) continue;
    const b = document.createElement(it.view ? 'button' : 'div'); b.className = (it.view ? 'btn dark ' : '') + 'pqit'; b.title = it.name;
    if (it.cv && it.cv.width) { const c = document.createElement('canvas'), sc = it.sc || (Math.max(it.cv.width, it.cv.height) <= 16 ? 2 : 1); c.width = it.cv.width; c.height = it.cv.height; c.getContext('2d').drawImage(it.cv, 0, 0); c.style.width = it.cv.width * sc + 'px'; c.style.height = it.cv.height * sc + 'px'; b.appendChild(c); }
    else if (it.html) b.insertAdjacentHTML('beforeend', it.html);
    const t = document.createElement('span'); if (it.need != null) { t.textContent = `${pqN(it.have)} / ${pqN(it.need)}`; t.className = it.have >= it.need ? 'ok' : 'lo'; } else t.textContent = it.name; b.appendChild(t);
    if (it.view) b.onclick = () => { $('#pqQuest').classList.remove('on'); it.view(); };
    el.appendChild(b); } }

// which step this is, and its goal (full: its ticks and items too)
function pqStage() { const s = PQ.s | 0; if (s < 1) return '';
  if (s === 7) return pqCoveDone() ? '7b' : '7a';
  if (s === 10) return !pqHas('hull') ? '10a' : !pqHas('deck') ? '10b' : !pqHas('rig') ? '10c' : '10d';
  if (s >= 14) return typeof hoOpened === 'function' && hoOpened() ? '14b' : '14a';
  return String(s); }
function pqGuide(full) { const k = pqStage(), S = PQ_STEPS[k] || {}; let text = ''; try { text = (typeof S.goal === 'function' ? S.goal() : S.goal) || ''; } catch (e) { console.error(e); }
  if (!text && k) text = PQ_GOAL[Math.min(PQ.s, PQ_GOAL.length - 1)] || '';   // (a step with no line here: the old one)
  const G = {k, S, text, key: k && text ? k + '|' + text : ''};
  if (full) { G.ticks = []; G.items = []; try { if (S.ticks) G.ticks = S.ticks(); } catch (e) { console.error(e); } try { if (S.items) G.items = S.items(); } catch (e) { console.error(e); } }
  return G; }

// where you are, for the line at the top
const PQ_PLACES = ['cove', 'amethyst', 'key', 'reef', 'smug', 'deep', 'rot', 'cay', 'rock'];
function pqWhere(m) { const L = m.loc; if (typeof AMETHYST !== 'undefined' && L === AMETHYST) return 'amethyst'; if (typeof DEEP !== 'undefined' && L === DEEP) return 'hall'; if (typeof ROTW !== 'undefined' && L === ROTW) return 'rotw';
  if (L !== SEA || !OC.J) return ''; const p = OC.sail && OC.boat ? OC.boat : m;
  for (const k of PQ_PLACES) { const I = OC.J.isles[k]; if (I && p.x > I.x - 40 && p.x < I.x + I.w + 40 && p.y > I.y - 60 && p.y < I.y + I.h + 40) return k; }
  if (typeof FGN !== 'undefined' && p.x > FGN.x0 - 60 && p.x < FGN.x1 + 60 && p.y < FGN.y0 + 80) return 'fog';
  if (PQ.s === 8 && typeof KRN !== 'undefined' && p.y < KRN.fog0) return 'fog';
  return 'sea'; }
// a cutscene or a fight is on (the banner gets out of its way); pqCalm: nothing on the screen but the picture (no cutscene, fight, panel or card)
function pqCutNow(m) { if (!m || scene !== scenes.town || WL.fading) return true; const ph = $('#phone'), hb = $('#hbarT');
  if ((hb && hb.classList.contains('on')) || (ph && (ph.classList.contains('krCut') || ph.classList.contains('smCut') || ph.classList.contains('pqCut')))) return true;
  if (PQ.trap || PQ.fix || PQ.cb || (PQ.surv && PQ.surv.cut)) return true;
  if (m.loc === SEA && (OC.cut || OC.ban || OC.title)) return true;
  try { if ((window.jwBusy && jwBusy()) || (typeof nvFight === 'function' && nvFight()) || (typeof KC !== 'undefined' && KC.on) || (typeof BL !== 'undefined' && BL.on) || (typeof SMG !== 'undefined' && SMG.duel)
      || (typeof KRA !== 'undefined' && KRA.A) || (typeof DP !== 'undefined' && DP.A) || (typeof AM !== 'undefined' && m.loc === AMETHYST && (AM.trap || AM.fight || (AM.surv && AM.surv.cut) || AM.stoneT >= 0))) return true; } catch (e) {}
  return false; }
function pqCalm(m, modalOk) { const j = $('#joy'); return !(performance.now() < PQG.hold) && !pqCutNow(m) && !!j && j.classList.contains('on') && (modalOk || !document.querySelector('.modal.on')); }
const pqTitleOn = () => { const t = document.querySelector('#townHud .title.banner.place'); return !!t && +getComputedStyle(t).opacity > .05; };

const PQG = (() => { let r = '', b = ''; try { r = localStorage.getItem('m2_pq_read') || ''; b = localStorage.getItem('m2_pq_ban') || ''; } catch (e) {} return {read: r, ban: b, cur: null, pend: null, t: 0, banT: 0, top: null, topA: -2, skT: null, skW: false}; })();
const pqGSave = () => { try { localStorage.setItem('m2_pq_read', PQG.read); localStorage.setItem('m2_pq_ban', PQG.ban); } catch (e) {} };
SFX.pq_upd = () => { [784, 1047].forEach((f, i) => tone(f, .12, {type: 'square', vol: .05, at: i * .09})); tone(1568, .4, {type: 'triangle', vol: .05, at: .18}); hiss(.08, {vol: .025, bp: 3600, at: .18}); };
SFX.pq_gone = () => { hiss(1.6, {vol: .045, lp: 650, att: .7}); tone(110, 1.5, {type: 'sine', vol: .05, to: 98, at: .15}); tone(165, 1.2, {type: 'triangle', vol: .02, to: 147, at: .35}); };

// (every frame from pqBtnTick, worked out 5 times a second) the "!", the banner, the line at the top
function pqGuideTick(m, force) { const now = performance.now(); if (!force && now - PQG.t < 200) return; PQG.t = now; const nb = $('#pqBtn'); if (!nb) return;
  if (typeof nvOpen === 'function' && !nvOpen._pq) { const o = nvOpen; nvOpen = function () { if ((PQ.s | 0) === 7 && !pqCoveDone()) { const me = WL.me; if (me && me.loc === SEA && pqOnIsle(me, 'cove') && !PQ.cb && pqCalm(me)) pqCoveStart(me); return; } return o.apply(this, arguments); }; nvOpen._pq = 1; }   // (the refit waits for the cove)
  const G = PQ.s >= 1 ? pqGuide(false) : null; PQG.cur = G;
  if (!G || !G.key) { nb.classList.remove('new'); PQG.pend = null; pqTopShow(null, -1); return; }
  if (G.key !== PQG.ban && (!PQG.pend || PQG.pend.key !== G.key)) PQG.pend = G;
  nb.classList.toggle('new', G.key !== PQG.read);
  { const bn = $('#pqBan'); if (bn && bn.classList.contains('on') && (pqCutNow(m) || $('#phone').classList.contains('hasWin'))) bn.classList.remove('on'); }   // (a cutscene starting: the banner gets out of its way)
  if (PQG.pend && pqCalm(m, force)) { const P = PQG.pend; PQG.pend = null; PQG.ban = P.key; pqGSave(); if (P.key !== PQG.read) pqBanner(P.text); }
  pqTopTick(m, G); }
function pqBanner(text) { const b = $('#pqBan'); if (!b) return; b.querySelector('span').textContent = text; b.classList.remove('on'); void b.offsetWidth; b.classList.add('on'); sfx('pq_upd');
  clearTimeout(PQG.banT); PQG.banT = setTimeout(() => b.classList.remove('on'), 4200); pqTopShow(null, -1); }
function pqTopTick(m, G) { let txt = null, dir = -1;
  if (G.k !== '14b' && !$('#pqBan').classList.contains('on') && pqCalm(m) && !(typeof SAY !== 'undefined' && SAY.txt) && !pqTitleOn()) {
    const w = pqWhere(m), at = G.S.at || {};
    if (w && w in at) { const h = typeof at[w] === 'function' ? at[w]() : at[w]; if (h) txt = h === true ? G.text : h; }
    if (txt == null && m.loc === SEA && (OC.sail || w === 'sea' || w === 'fog')) { txt = G.text; const T = G.S.to && G.S.to(), p = OC.sail && OC.boat ? OC.boat : m;
      if (T && p && sea3()) dir = window.cove3 ? cove3.way(T, p) : -1;
      else if (T && p && !(T[0] > cam.x && T[0] < cam.x + cam.lw && T[1] > cam.y && T[1] < cam.y + cam.lh)) dir = (Math.round(Math.atan2(T[1] - p.y, T[0] - p.x) / (Math.PI / 4)) + 8) % 8; } }
  pqTopShow(txt, dir); }
/* (23 Dec 2026) the line at the top lies between the buttons on the left and the coin and bait chips on the right: its end was hidden under your coins. Measured when it comes on or changes, and once a second */
function pqTopFit(e) { const now = performance.now(); if (e.classList.contains('on') && now - PQG.fitT < 1000 && PQG.fitS === PQG.top) return; PQG.fitT = now; PQG.fitS = PQG.top; const ph = $('#phone').getBoundingClientRect(), y0 = 54, y1 = 130; let l = 8, r = ph.width - 8;
  for (const q of ['#menuBtn', '#chatBtn', '#boardBtn', '#pqBtn', '#mapBtn', '#lakeCoins', '#hallBar .lrow']) { const b = $(q), c = b && b.getBoundingClientRect(); if (!c || !c.width) continue; const x0 = c.left - ph.left, x1 = c.right - ph.left, t = c.top - ph.top; if (!LAND && (t > y1 || t + c.height < y0)) continue; if (LAND && t > 60) continue; if (x1 < ph.width / 2) l = Math.max(l, x1 + 8); else r = Math.min(r, x0 - 8); }
  const h = Math.min(ph.width / 2 - l, r - ph.width / 2), mid = h * 2 >= 260 ? ph.width / 2 : (l + r) / 2, w = h * 2 >= 260 ? h * 2 : r - l; e.style.left = Math.round(mid) + 'px'; e.style.maxWidth = Math.round(w) + 'px';
  /* the mine's LEVEL and hearts have that place: the line goes under them */ const H = $('#hallLine'), hr = H && H.textContent && H.getBoundingClientRect(), low = hr && hr.width && hr.top - ph.top < 120 ? Math.round(hr.bottom - ph.top + 7) + 'px' : ''; if (e.style.top !== low) e.style.top = low; }
function pqTopShow(txt, dir) { const e = $('#pqTop'); if (!e) return; const on = !!txt;
  if (on) { if (PQG.top !== txt) { PQG.top = txt; e.querySelector('span').textContent = txt; }
    if (PQG.topA !== dir) { PQG.topA = dir; const c = e.querySelector('canvas'); c.style.display = dir < 0 ? 'none' : ''; if (dir >= 0) { const x = c.getContext('2d'); x.clearRect(0, 0, c.width, c.height); x.drawImage(pqArrow(dir), 0, 0); } } }
  if (on) pqTopFit(e); if (e.classList.contains('on') !== on) e.classList.toggle('on', on); }
// the arrow (8 ways: 0 east, then clockwise), made in pixels here: a gold head and shaft, the game's navy line round it
const PQ_ARR = [], PQ_ARR_NE = ['...........', '....######.', '.....#####.', '......####.', '......####.', '.....##.##.', '....##...#.', '...##......', '..##.......', '..#........', '...........'];
function pqArrow(i) { if (PQ_ARR[i]) return PQ_ARR[i]; const N = 11, c = mk(N, N), x = c.getContext('2d'), d = x.createImageData(N, N), p = d.data, a = i * Math.PI / 4, ca = Math.cos(a), sa = Math.sin(a), on = new Uint8Array(N * N);
  if (i % 2) { let g = PQ_ARR_NE; for (let r = {7: 0, 1: 1, 3: 2, 5: 3}[i]; r > 0; r--) g = g.map((row, y) => row.split('').map((_, X) => g[N - 1 - X][y]).join(''));   // (the slants: drawn by hand, turned a quarter at a time)
    g.forEach((row, y) => { for (let X = 0; X < N; X++) if (row[X] === '#') on[y * N + X] = 1; }); }
  else for (let y = 0; y < N; y++) for (let X = 0; X < N; X++) { const px = X + .5 - N / 2, py = y + .5 - N / 2, u = px * ca + py * sa, v = -px * sa + py * ca;
    if ((u >= -.3 && u <= 4.1 && Math.abs(v) <= (4.1 - u) * .98 + .02) || (u >= -4.1 && u < 0 && Math.abs(v) <= 1.05)) on[y * N + X] = 1; }
  const set = (k, r, g, b) => { p[k * 4] = r; p[k * 4 + 1] = g; p[k * 4 + 2] = b; p[k * 4 + 3] = 255; };
  for (let y = 0; y < N; y++) for (let X = 0; X < N; X++) { const k = y * N + X; if (on[k]) { set(k, 255, 210, 94); continue; } const A = (q, r) => q >= 0 && r >= 0 && q < N && r < N && on[r * N + q]; if (A(X + 1, y) || A(X - 1, y) || A(X, y + 1) || A(X, y - 1)) set(k, 26, 20, 48); }
  x.putImageData(d, 0, 0); return PQ_ARR[i] = c; }

/* THE COVE BEAT (see above): in seconds from the start: the camera goes to his spot | you turn to it | "He's gone..." | "Let's get ready for battle." | the camera comes
   back | the end (bars off, the server, the refit panel) */
const PQ_COVE = {near: 110, wait: .45, turn: .9, s1: 1.4, s2: 3.7, back: 5.5, end: 6.3, lines: ['He’s gone...', 'Let’s get ready for battle.']};
function pqCoveDone() { const s = PQ.s | 0; if (s >= 8) return true; if (s < 7) return false; if (PQ.cove) return true; const S = typeof NV !== 'undefined' && NV.st; return !!(S && (S.h || S.i || S.g)); }   // (a refit already begun counts: it was begun before this beat existed)
function pqCoveTick(dt, m, free) { const C = PQ.cb;
  if (!C) { if (PQ.s !== 7 || !free || PQ.talk || PQ.fix || OC.hop || OC.dock || pqCoveDone() || performance.now() < PQ.coveCool || !pqOnIsle(m, 'cove')) { PQ.coveT = 0; return; }
    const B = pqAt('cove', pqIsle('cove').spots.blight); if (Math.hypot(m.x - B[0], m.y - B[1]) > PQ_COVE.near) { PQ.coveT = 0; return; } if ((PQ.coveT += dt) > PQ_COVE.wait) pqCoveStart(m); return; }
  C.t += dt; const B = pqAt('cove', pqIsle('cove').spots.blight);
  if (C.t > PQ_COVE.turn && !C.tn) { C.tn = 1; m.dir = dirFrom(B[0] - m.x, B[1] - m.y); netMove(); }
  if (C.t > PQ_COVE.s1 && !C.a) { C.a = 1; headSay(m, PQ_COVE.lines[0], {t: PQ_COVE.s2 - PQ_COVE.s1 - .15}); }
  if (C.t > PQ_COVE.s2 && !C.b) { C.b = 1; m.dir = 'front'; netMove(); headSay(m, PQ_COVE.lines[1], {t: PQ_COVE.end - PQ_COVE.s2 + .4}); }
  if (C.t > PQ_COVE.end && !C.ask) { C.ask = 1; hallBars(false); $('#phone').classList.remove('pqCut');
    pqOp('pqCove').then(r => { PQ.cb = null; PQ.cove = 1; if (r && r.s != null) pqSet(r.s); PQG.hold = performance.now() + 700;   /* (the refit panel first: the banner lay over its title and your coins; it comes when you close it) */ setTimeout(() => { if ((PQ.s | 0) === 7 && typeof nvOpen === 'function') nvOpen(); }, 450); },
      e => { PQ.cb = null; PQ.coveCool = performance.now() + 5000; wlSay(e.message, 'bad'); }); } }
function pqCoveStart(m) { if (PQ.talk) pqHush(); m.path = []; m.todo = null; m.walk = false; WL.sel = null; wlMenu(); hallBars(true); $('#phone').classList.add('pqCut'); PQ.cb = {t: 0}; PQ.coveT = 0; sfx('pq_gone'); netMove(); }

(() => { const hud = $('#townHud'); if (!hud) return;
  const b = document.createElement('div'); b.id = 'pqBan'; b.innerHTML = '<b>QUEST UPDATED</b><span></span>'; hud.appendChild(b); b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); b.classList.remove('on'); pqQuest(); });
  const t = document.createElement('div'); t.id = 'pqTop'; t.innerHTML = '<canvas width="11" height="11"></canvas><span></span>'; hud.appendChild(t); })();
// THE LAB (the Sea menu): 'cove' = pq 7, the refit not begun and the cove not seen: at her side at Dead Calm Cove (the beat plays) | 'seen' = forget which updates were seen
window.pqGuideLab = k => { if (!pqLab()) { toast('Only in the lab on this computer'); return; }
  if (k === 'seen') { PQG.read = PQG.ban = ''; pqGSave(); toast('Quest updates: not seen'); return; }
  if (k === 'cove') { delete PQL.cove; pqSave(); PQ.cove = 0; if (typeof NVL !== 'undefined') { NVL.h = NVL.i = NVL.g = 0; nvSave(); NV.st = {h: 0, i: 0, g: 0}; } if (window.navLab) navLab('refit'); } };
if (typeof LAB !== 'undefined' && LAB) { const add = () => { const g = document.querySelector('#seaLabModal .slg'); if (!g) return false;
    for (const [n, k] of [['Quest: back at the cove', 'cove'], ['Quest: updates unseen', 'seen']]) { const b = document.createElement('button'); b.className = 'btn dark'; b.textContent = n; b.onclick = () => { try { pqGuideLab(k); } catch (e) { console.error(e); toast(e.message); } }; g.appendChild(b); } return true; };
  if (!add()) { const iv = setInterval(() => { if (add()) clearInterval(iv); }, 500); } }

/* ---------- (3 Dec, his call: "make the new 16-direction parts Reckoning the DEFAULT") THE RECKONING IN PARTS, 16 headings, for everyone.
   Each part drawn on its own (tools/make_ship16.py -> assets/ships/reckoning: hull_16.png, rig_16.png, reckoning.json), every one on her stack's canvas
   geometry (W x H, her ground at the same place), so they stack pixel for pixel and everything that measures her pictures still fits:
     stackFrame('pq_ship', 0) her hull and deck (under people) | her rig row (2): masts, yards, sails, ropes (over people, split fore / aft by pqRigParts)
     | rows 1 (bulwark) and helm (3): nothing (the drawn hull has its own rails and wheel) | her flag: drawn here, waving, on top of her rig
     | her cannons: naval.js's own (crisp, at their ports, kicked back when a side fires).
   Wrapped right under her stack (here, before naval.js / kraken.js / smug.js wrap stackFrame), so their changes still apply on top: the broken mast, the
   black sails (smug.js recolours this rig), the fog wreck. naval.js keeps this hull when she is refitted (there is no refit art for the parts yet).
   VES.blight.ang is 16: her picture, the people on her deck and her rig's halves all snap to the same 16 headings (sea.js seaDrawA).
   LAZY: nothing is fetched until her picture is first asked for (you are near her or at sea); until then (a moment) her stack stands in at the same
   headings, the same canvas, the same place. Let go after a minute away from the sea. Lab (Sea lab menu): "Ship: old stack" to compare.
   A future ship store swaps a part by pointing SHIP_PARTS at another set built the same way (and the flag's colours). ---------- */
const SHIP_PARTS = {dir: 'assets/ships/reckoning/', json: 'reckoning.json', flag: {fill: '#c8323c', dark: '#8e1f2e', light: '#ef6a5a', pole: '#5a3a22'}};
const SHP = {on: (() => { if (!pqLab()) return true; try { return localStorage.getItem('m2lab_oldship') !== '1'; } catch (e) { return true; } })(), F: null, ld: null, blank: mk(1, 1), away: 0, outer: false};
window.SHP = SHP;
function shpAng() { return SHP.on ? 16 : 32; }
const shpK = ai => ((Math.round((48 - ai) / 3) % 16) + 16) % 16;   // stackFrame's 48ths (0 = her bow down the screen) -> the sheets' S, SSE, SE, ESE, E ... (the way her angle grows)
function shpLoad() { if (SHP.F) return Promise.resolve(SHP.F); if (SHP.ld) return SHP.ld;
  const v = f => SHIP_PARTS.dir + f, q = f => '?v=' + (typeof av === 'function' ? av(v(f)) : BUILD), img = f => new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = () => rej(new Error(f)); im.src = v(f) + q(f); });
  return SHP.ld = fetch(v(SHIP_PARTS.json) + q(SHIP_PARTS.json)).then(r => r.json()).then(J => Promise.all([img(J.hull.sheet), img(J.rig.sheet)]).then(([hi, ri]) => {
    const full = (im, r) => { const c = mk(J.W, J.H); c.getContext('2d').drawImage(im, r[0], r[1], r[2], r[3], r[4], r[5], r[2], r[3]); c._shp = 1; return c; };   // (on her canvas, at its place)
    SHP.F = {hull: J.hull.f.map(r => full(hi, r)), rig: J.rig.f.map(r => full(ri, r)), flag: J.flag.at, W: J.W, H: J.H};
    for (const k in STK.fr) if (k.startsWith('pq_ship')) delete STK.fr[k];   // (her stack's pictures, baked while these loaded: not needed now)
    if (typeof SMG !== 'undefined' && SMG.bsFr) SMG.bsFr = {};   // (the black sails, made from her stack's rig: made again from these)
    PQ.bkLevel = 0; shpOuter(); return SHP.F; })).catch(e => { SHP.ld = null; console.warn('ship parts', e); }); }
function shpFree() { const F = SHP.F; if (!F) return; for (const k of ['hull', 'rig']) for (const c of F[k]) c.width = c.height = 0; SHP.F = null; SHP.ld = null; if (typeof SMG !== 'undefined' && SMG.bsFr) SMG.bsFr = {}; }
setInterval(() => { if (!SHP.F) return; const m = WL.me; if (m && m.loc === SEA) { SHP.away = 0; return; } if ((SHP.away += 5) >= 60) shpFree(); }, 5000);   // (a minute away from the sea: let her go)
// her flag: a pennant on a short staff at the top of her rig, waving, streaming away from her bow (foreshortened as she points at you or away)
function shpFlag(x, y, ai, t) { const C = SHIP_PARTS.flag, th = ai / 48 * Math.PI * 2, sx = Math.sin(th), side = sx >= 0 ? 1 : -1, L = Math.max(5, Math.round(13 * Math.max(.4, Math.abs(sx)))), tt = t / 1000;
  lx.fillStyle = '#01032e'; lx.fillRect(x - 1, y - 8, 3, 9); lx.fillStyle = C.pole; lx.fillRect(x, y - 7, 1, 8);   // (the staff)
  for (let i = 0; i <= L; i++) { const u = i / L, hh = Math.max(1, Math.round(4 * (1 - u * .75))), wv = Math.round(Math.sin(tt * 7 - i * .55) * 1.6 * u), X = x + side * (i + 1), Y = y - 7 + wv;
    lx.fillStyle = '#01032e'; lx.fillRect(X, Y - 1, 1, hh + 2);   // (its navy line, top and bottom)
    lx.fillStyle = C.fill; lx.fillRect(X, Y, 1, hh); if (hh > 2) { lx.fillStyle = C.dark; lx.fillRect(X, Y + hh - 1, 1, 1); lx.fillStyle = C.light; if ((i + Math.floor(tt * 7)) % 4 === 0) lx.fillRect(X, Y, 1, 1); } }
  lx.fillStyle = '#01032e'; lx.fillRect(x + side * (L + 2), y - 7 + Math.round(Math.sin(tt * 7 - (L + 1) * .55) * 1.6), 1, 2); }
/* the last wrap of seaBoatObjs (made once naval.js has made its own, so this one is outermost): for her, (a) whoever is on her deck: a sail or mast that
   covers them goes see-through ONLY round them (his note: "I can't see my character"; before, a tie in depth at a side-on heading left the rig solid over
   you, and when it did fade the whole half faded, so her sails looked pushed behind her hull), (b) her flag on top of her rig */
const SHP_GA = Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype, 'globalAlpha');
function shpOuter() { if (SHP.outer) return; if (typeof navWrap === 'function' && !navWrap.done) { setTimeout(shpOuter, 1000); return; } SHP.outer = true; const so = seaBoatObjs;
  seaBoatObjs = function (out, B, t, rider) { const n0 = out.length; so.apply(this, arguments); if (!PQ.ship || B !== PQ.ship) return; const n1 = out.length; if (n1 <= n0) return;
    const P = seaHull(B, t); if (!P) return; const me = rider && rider.sortY != null ? rider : null;
    const R = me ? [XP(me.x) - 9, YP(me.y) - (me.lift || 0) - 30, 18, 33] : null;   // (where they are drawn: a box round them)
    let top = null;
    for (let i = n0; i < n1; i++) { const o = out[i]; if (!o.rig) continue; if (!top || o.base > top.base) top = o;
      if (!me) continue; const fx = P.ox + Math.round(me.x - B.x), fy = P.cy + Math.round(me.y - B.y) - Math.round((me.lift || 0) - P.bob);
      o.cover = o.base >= (me.sortY != null ? me.sortY : B.y) - 1e-6 && seaRigOver(o.rig, fx, fy);
      const af = o.after, q = o.rig; o.after = function () { if (!o.cover || !R) return af.apply(this, arguments);
        lx.save(); lx.beginPath(); lx.rect(R[0], R[1], R[2], R[3]); lx.clip(); Object.defineProperty(lx, 'globalAlpha', {configurable: true, get() { return SHP_GA.get.call(this); }, set(v) { SHP_GA.set.call(this, v * .5); }}); try { af.apply(this, arguments); } finally { delete lx.globalAlpha; lx.restore(); }   // (round them: see-through, more than the old half-fade)
        const fk = q.fk, ft = q.ft; q.fk = 1; o.cover = false; lx.save(); lx.beginPath(); lx.rect(-1e4, -1e4, 2e4, 2e4); lx.rect(R[0], R[1], R[2], R[3]); lx.clip('evenodd'); af.apply(this, arguments); lx.restore(); q.fk = fk; q.ft = ft; o.cover = true; }; }   // (everywhere else: solid)
    const F = SHP.on && SHP.F, rg = F && stackFrame('pq_ship', VES.blight.rig, P.ai); if (!F || !rg || rg.width < 8) return;   // (no flag on a broken mast)
    const at = F.flag[shpK(P.ai)], o = top || out[n1 - 1], af = o.after; o.after = function () { if (af) af.apply(this, arguments); shpFlag(XP(B.x) - P.ox + at[0], YP(B.y) - P.cy - P.bob + at[1] + seaPOff(at[0], F.W, P.p, P.dir), P.ai, t); }; }; }
window.shpLoad = shpLoad;
if (typeof LAB !== 'undefined' && LAB) { const add = () => { const g = document.querySelector('#seaLabModal .slg'); if (!g) return false; const b = document.createElement('button'); b.className = 'btn dark'; const lbl = () => { b.textContent = 'Ship: old stack' + (SHP.on ? '' : ' (on)'); };
    lbl(); b.onclick = () => { SHP.on = !SHP.on; try { localStorage.setItem('m2lab_oldship', SHP.on ? '0' : '1'); } catch (e) {} if (VES.blight) VES.blight.ang = shpAng(); for (const k in STK.fr) if (k.startsWith('pq_ship')) delete STK.fr[k]; if (typeof SMG !== 'undefined' && SMG.bsFr) SMG.bsFr = {}; PQ.bkLevel = 0; PQ.rpm = {}; if (!SHP.on) shpFree(); lbl(); toast(SHP.on ? 'Ship: new parts' : 'Ship: old stack'); };
    g.appendChild(b); return true; };
  if (!add()) { const iv = setInterval(() => { if (add()) clearInterval(iv); }, 500); } }
