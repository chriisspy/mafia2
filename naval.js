/* ================= NAVAL (1 Dec 2026, World Update 3, batch 3; the fight remade 2 Dec) =================
   After the reveal (wallet.pq 7) Blight's old ship is yours, and Blight has sworn to kill you. Two things here:
     THE REFIT (pq 7 -> 8)  at her mooring, on foot: a round hammer button (above the boat button) opens the REFIT panel. Three parts, each paid for in
                            one go and each seen on her at once:
                              HULL     NAV.hullWood wood (tree chopping, kit.wood): new oak planks all over, a copper bottom
                              IRON     NAV.plates iron plates (the Blacksmith makes them: NAV.ironGold gold chunks + NAV.ironCoins coins each): straps and an iron stem
                              CANNONS  NAV.guns of them, NAV.gunCoins coins each, one at a time: they stand at her rails (fore port, fore starboard, aft, aft)
                            The hull first; the other two in any order. The last part done moves the quest to 8.
     THE HUNTERS (pq 8 on, and only while you sail the big ship herself: never after your little boat, 23 Dec 2026)  now and then (the server allows one every NAV.huntGap; this phone waits NF.spawn seconds as well), while you sail far from the big
                            ship and the islands, Blight's ships come out of the fog (a horn, a dark shape, then her) and hunt you. The SERVER picks what comes
                            (NAV.kinds): a lone sloop, a pair of sloops, or a brig (bigger, slower, more guns; pays more).
                            In her, refitted (pq 8): A REAL FIGHT. A hunter fights to the end: he only breaks off if you truly run (you land, or reach the big
                            ship), or once, badly hurt, he limps off burning and comes back. He manoeuvres (comes abeam to trade broadsides, crosses your bow or
                            gets under your stern to RAKE you: a raking hit does NF.rake times the harm, yours too), and fires round shot, chain shot (your sails
                            torn: slower for a while) or a heavy volley (his side smokes first: a warning). The round cannon button fires a broadside from the
                            side facing the nearest enemy; while one is in range a dotted arc shows where each gun's ball will fly and land, red when it will
                            hit him (his own speed counted: lead him by steering). The button fills as the guns reload.
   HOW IT HOOKS IN: one link in index.html's boot chain (navalLoad, after crab.js). It wraps stackFrame + seaBoatObjs (her new rows over her old ones, only for
   your own ship), VES.blight.over (her cannons), SEH.frame, window.seaExtra, window.seaCam (the camera holds the fight), wlStep, quiet, joyVec, walletApply,
   smithUI (iron plates at the Blacksmith's). It changes VES.blight.vmax / .view during a fight and puts them back after (never sea.js itself).
   THE SERVER: functions/naval.js (navIron, navPart, navHunt, navSink). In the lab on this computer navLocal stands in (localStorage m2lab_naval).
   PICTURES: tools/make_naval.py -> assets/naval/ (refit.png, guns.png, sloop.png, brig.png, naval.json). THE LAB: the Sea menu, "Naval: ..." */
const NAV = {hullWood: 60, plates: 8, ironGold: 30, ironCoins: 200, guns: 4, gunCoins: 2500, huntGap: 150000,
  kinds: {sloop: {coins: 600, min: 12, crate: .35}, pair: {coins: 900, min: 24, crate: .5}, brig: {coins: 1200, min: 20, crate: 1}}, crateWood: [8, 14], crateIron: 1, crateSmall: [4, 7]};   // shown / stood in for only: functions/naval.js is what counts
/* THE FIGHT (all here, on this phone): your reload s | ball speed px/s, flight s, how high it arcs (px) | a hit on him | raking hits (along his length or
   yours) times this | her hull | his marks warn you this long | a chaser's speed after your little boat | spawn: s after you come out (first), then s apart |
   a chaser turns back this near the big ship / an island | a duel ends if you get this near the big ship | he gives up after s | your guns' reach (the aim
   shows inside range x 1.35) | his guns' reach | the fog: s he is only a shape | nearer than this he sheers off */
const NF = {reload: 3.0, ballV: 300, ballT: .78, arc: 13, dmg: 20, rake: 1.6, myHp: 240, warn: 1.25, chaseV: 150,
  first: [50, 110], spawn: [150, 240], nearShip: 330, nearIsle: 140, homeShip: 240, life: 300, range: 240, hisRange: 235, fog: 3.2, keepOut: 130};
/* each kind of hunter: its strip, hull, top speed in a duel, turn, how far off it keeps, s between volleys, harm a ball, balls in a heavy volley, how deep it sinks */
const NK = {sloop: {st: 'nv_sloop', k: 'nvsloop', hp: 420, duelV: 104, turn: 1.55, keep: 140, gap: 5.0, dmg: 6, heavy: 4, round: 3, deep: 58, bar: 24},
  brig: {st: 'nv_brig', k: 'nvbrig', hp: 720, duelV: 82, turn: 1.05, keep: 160, gap: 5.6, dmg: 7, heavy: 7, round: 5, deep: 72, bar: 32}};
const NK_PAIR_HP = 300;
const NV_MODAL = document.getElementsByClassName('modal on');   // (is a panel open? The browser keeps this list itself: asking costs nothing, a search of the whole page every frame did)
const NV = {J: null, st: {h: 0, i: 0, g: 0}, iron: 0, art: null, artOk: false, foes: [], kind: null, encT: 0, sunk: 0, balls: [], marks: [], parts: [], smoke: [], shots: [], hits: [],
  rec: {'-1': 0, '1': 0}, reload: 0, hp: NF.myHp, slow: 0, spots: [], aim: null, stop: 0, emit: 0, wind: {x: 13, y: -4},
  next: 0, ask: false, sinkMe: null, cur: null, pad: {}, bq: [], bkOn: false, baked: {}, kick: 0, base: null, cost: {n: 0, ms: 0, max: 0},
  deck: null, dm: {}, dmN: 0, dmNew: false, lb: {}};   // (2 Dec) deck: you are off the wheel, on her deck | dm: her damage | lb: the barrels you broke open (REPAIR, below)
const nvLab = () => typeof LABLOCAL !== 'undefined' && LABLOCAL;
const NVL = (() => { try { return JSON.parse(localStorage.getItem('m2lab_naval') || 'null') || {}; } catch (e) { return {}; } })();
const nvSave = () => { try { localStorage.setItem('m2lab_naval', JSON.stringify(NVL)); } catch (e) {} };
const nvS = () => (typeof PQ !== 'undefined' ? PQ.s | 0 : 0);
const nvRnd = (a, b) => a + Math.random() * (b - a);
if (nvLab()) { NV.st = {h: NVL.h | 0, i: NVL.i | 0, g: NVL.g | 0}; NV.iron = NVL.iron | 0; NV.dm = Object.assign({}, NVL.dm || {}); NV.lb = Object.assign({}, NVL.lb || {}); }
{ const wa = walletApply; walletApply = function (w) { wa(w); if (nvLab()) return; const N = (w && w.nav) || {}; NV.st = {h: N.h ? 1 : 0, i: N.i ? 1 : 0, g: N.g | 0}; NV.iron = ((w && w.kit) || {}).iron | 0; if (!nvFight() && !NV.dmNew) NV.dm = Object.assign({}, N.dm || {}); NV.lb = Object.assign({}, N.lb || {}); if ($('#nvModal') && $('#nvModal').classList.contains('on')) nvUI(); }; }

/* ---------- the server (functions/naval.js), or this computer standing in for it in the lab: the same order, the same refusals ---------- */
function nvLabGold() { if (typeof LABM === 'undefined' || typeof GOLD === 'undefined') return 0; if (!GOLD.local) { GOLD.local = true; if (LABM.gold == null) { LABM.gold = GOLD.n; LABM.cry = GOLD.cry; LABM.pick = GOLD.pick; } } return LABM.gold | 0; }
function nvLabGoldSet(n) { LABM.gold = GOLD.n = n; try { localStorage.setItem('m2lab_mine', JSON.stringify(LABM)); } catch (e) {} if (typeof goldChip === 'function') goldChip(); }
const nvWood = () => (window.matHave ? matHave().wood | 0 : 0);
const nvWoodSet = n => { if (window.matLab) matLab(true, matHave().stone, n); };
function nvPickKind(s) { if (s < 8) return 'sloop'; const r = Math.random(); return r < .2 ? 'brig' : r < .45 ? 'pair' : 'sloop'; }   // (the same odds as the server's)
function navLocal(op, d) { const W = NVL, bad = m => { throw new Error(m); }, s = nvS(), out = () => ({s: nvS(), h: W.h | 0, i: W.i | 0, g: W.g | 0, wood: nvWood(), iron: W.iron | 0});
  if (op === 'navIron') { if (s < 7) bad('Not yet.'); const n = d.n != null ? d.n : 1, g = nvLabGold(); if (g < n * NAV.ironGold) bad('You need ' + n * NAV.ironGold + ' gold chunks.'); if (coins < n * NAV.ironCoins) bad('Not enough coins.'); if (window.invFits && !invFits({iron: n, gold: -n * NAV.ironGold})) bad('Backpack full.');
    coins -= n * NAV.ironCoins; paintCoins(); nvLabGoldSet(g - n * NAV.ironGold); W.iron = (W.iron | 0) + n; nvSave(); return {iron: W.iron, gold: g - n * NAV.ironGold}; }
  if (op === 'navPart') { if (s < 7) bad('Not yet.'); let got = false; const p = d.part;
    if (s === 7) { if (p === 'hull') { if (!W.h) { if (nvWood() < NAV.hullWood) bad('You need ' + NAV.hullWood + ' wood.'); nvWoodSet(nvWood() - NAV.hullWood); W.h = 1; got = true; } }
      else if (p === 'iron') { if (!W.h) bad('Not yet.'); if (!W.i) { if ((W.iron | 0) < NAV.plates) bad('You need ' + NAV.plates + ' iron plates.'); W.iron -= NAV.plates; W.i = 1; got = true; } }
      else if (p === 'gun') { if (!W.h) bad('Not yet.'); if ((W.g | 0) < NAV.guns) { if (coins < NAV.gunCoins) bad('Not enough coins.'); coins -= NAV.gunCoins; paintCoins(); W.g = (W.g | 0) + 1; got = true; } }
      else bad('No such part.');
      if (W.h && W.i && (W.g | 0) >= NAV.guns) { PQL.s = 8; pqSave(); pqSet(8); } }
    nvSave(); return Object.assign(out(), {got}); }
  if (op === 'navHunt') { if (s < 7) bad('Not yet.'); if (Date.now() - (+W.hn || 0) < NAV.huntGap) bad('Not yet.'); W.hn = W.ht = Date.now(); W.hy = (d.kind && NAV.kinds[d.kind] && s >= 8) ? d.kind : nvPickKind(s); nvSave(); return {t: W.ht, k: W.hy, pay: NAV.kinds[W.hy].coins}; }   // (d.kind: the lab's menu only)
  if (op === 'navSink') { if (s < 8) bad('Not yet.'); if (!W.ht) bad('No hunter.'); const K = NAV.kinds[W.hy] || NAV.kinds.sloop; if (Date.now() - W.ht < K.min * 1000) bad('Too quick.'); W.ht = 0; W.hk = (W.hk | 0) + 1; const pay = W.hy === 'pair' && d.n === 1 ? K.coins / 2 : K.coins; coins += pay; paintCoins(); let crate = null;
    if (Math.random() < K.crate) { const big = W.hy === 'brig'; if (Math.random() < .5) { const n = (NAV.crateWood[0] + Math.floor(Math.random() * (NAV.crateWood[1] - NAV.crateWood[0] + 1))) * (big ? 2 : 1); if (window.invFits && !invFits({wood: n})) crate = {wood: n, full: 1}; else { nvWoodSet(nvWood() + n); crate = {wood: n}; } } else { const n = NAV.crateIron * (big ? 2 : 1); if (window.invFits && !invFits({iron: n})) crate = {iron: n, full: 1}; else { W.iron = (W.iron | 0) + n; crate = {iron: n}; } } }
    else { const n = NAV.crateSmall[0] + Math.floor(Math.random() * (NAV.crateSmall[1] - NAV.crateSmall[0] + 1)); if (window.invFits && !invFits({wood: n})) crate = {wood: n, full: 1}; else { nvWoodSet(nvWood() + n); crate = {wood: n}; } }   // (4 Dec) the backpack (inv.js): a crate that does not fit floats away
    nvSave(); return {got: pay, crate, wood: nvWood(), iron: W.iron | 0}; }
  if (op === 'navDmg') { if (s < 8) bad('Not yet.'); const now = Date.now(); if (!W.hn || now - W.hn > 20 * 60000) bad('No fight.'); if (W.hd === W.hn) bad('Already.');
    W.dm = nrClamp(Object.assign({}, W.dm || {}), d.dm || {}, Math.min(NR.cap[W.hy] || 4, 1 + Math.floor((now - W.hn) / 1000 / NR.per)), W.g | 0); W.hd = W.hn; nvSave(); return {dm: W.dm}; }
  if (op === 'navFix') { if (s < 8) bad('Not yet.'); const dm = W.dm || {}, k = d.spot; if (typeof k !== 'string' || !NR_KEY.test(k) || !dm[k]) bad('Nothing to fix.'); if (k[0] === 'h' && dm['f' + k[1]]) bad('Put the fire out first.');
    const c = NR.cost[k[0]], n = k[0] === 'h' || k[0] === 's' ? Math.max(1, dm[k] | 0) : 1;
    if (c.wood && nvWood() < c.wood * n) bad('You need ' + c.wood * n + ' wood.'); if (c.iron && (W.iron | 0) < c.iron) bad('You need an iron plate.'); if (c.coins && coins < c.coins * n) bad('Not enough coins.');
    if (c.wood) nvWoodSet(nvWood() - c.wood * n); if (c.iron) W.iron -= c.iron; if (c.coins) { coins -= c.coins * n; paintCoins(); } delete dm[k]; W.dm = dm; nvSave(); return Object.assign(out(), {dm, spot: k}); }
  if (op === 'navLoot') { const id = d.id; if (!NB_IDS.includes(id)) bad('No such barrel.'); const L = W.lb || (W.lb = {}), now = Date.now(); if (now - (+L[id] || 0) < NB.gap) bad('Empty.'); if (window.invFits && !invFits({wood: NB.wood[1], iron: s >= 7 ? 1 : 0})) bad('Backpack full.'); L[id] = now;
    const wood = NB.wood[0] + Math.floor(Math.random() * (NB.wood[1] - NB.wood[0] + 1)); nvWoodSet(nvWood() + wood); let iron = 0, cn = 0; const r = Math.random();
    if (r < NB.iron && s >= 7) { iron = 1; W.iron = (W.iron | 0) + 1; } else if (r < NB.iron + NB.coin) { cn = NB.coins[0] + Math.floor(Math.random() * (NB.coins[1] - NB.coins[0] + 1)); coins += cn; paintCoins(); }
    nvSave(); return {id, wood, iron, coins: cn, lb: L, t: now, kwood: nvWood(), kiron: W.iron | 0}; }
  bad('Unknown action.'); }
const nvOp = (op, d) => nvLab() ? Promise.resolve().then(() => navLocal(op, d || {})) : srv(op, d);
function nvTake(r) { if (!r) return; if (r.h != null) NV.st = {h: r.h | 0, i: r.i | 0, g: r.g | 0}; if (r.iron != null) NV.iron = r.iron | 0; }

/* ---------- small pictures ---------- */
const NV_K = '#1a1430';
const NV_PLATE = window.itemArt ? itemArt('iron') : pxIcon(['.KKKKKKKK.', 'KWSSSSSSsK', 'KSrSSSSrsK', 'KSSSSSSSsK', 'KSSSSSSSsK', 'KSrSSSSrsK', 'KssssssssK', '.KKKKKKKK.'], {K: NV_K, W: '#ffffff', S: '#a4a8c4', s: '#5a5e7a', r: '#e8ecf8'});
const NV_GUN = pxIcon(['................', '..........KKKK..', '......KKKKKWSK..', '....KKSWWWSSsK..', '...KSSSSSSSssK..', '..KSWSSSSsssKK..', '..KSSsssssKK....', '...KKKKKOOK.....', '..KOOOOOOOOK....', '..KoOOOOOOoK....', '.KKKKoKKKKoKK...', 'KooK.KoK.KooK...', 'KooK..K..KooK...', '.KK.......KK....'],
  {K: NV_K, W: '#ffffff', S: '#9aa0c4', s: '#3c4058', O: '#b86f3d', o: '#733e39'});
const nvImg = (c, sc) => c === NV_PLATE && window.matIcon && window.ICO2 ? matIcon('iron') : `<img src="${c.toDataURL()}" alt="" style="width:${c.width * (sc || 2)}px;height:${c.height * (sc || 2)}px;image-rendering:pixelated;vertical-align:-3px">`;

/* ---------- sounds: the game's own synth, layered (a deep thump, a body, the crack, a rolling tail) ---------- */
SFX.nv_boom = () => { const d = nvRnd(-4, 4); tone(50 + d, .75, {type: 'sine', vol: .26, to: 22}); tone(74 + d, .5, {type: 'sawtooth', vol: .08, to: 28}); tone(140, .08, {type: 'square', vol: .06, to: 50});
  hiss(.6, {vol: .2, lp: 760}); hiss(.1, {vol: .13, hp: 2800}); hiss(1.5, {vol: .05, lp: 280, at: .06, att: .2}); };
SFX.nv_far = () => { tone(44, .7, {type: 'sine', vol: .14, to: 24}); tone(62, .45, {type: 'triangle', vol: .06, to: 30}); hiss(.6, {vol: .09, lp: 520}); hiss(1.3, {vol: .035, lp: 240, at: .1, att: .25}); };
SFX.nv_whizz = () => { tone(1500, .7, {type: 'sine', vol: .022, to: 520}); };
SFX.nv_chain = () => { tone(320, .9, {type: 'sawtooth', vol: .02, to: 160, vib: [16, 60]}); };
SFX.nv_hit = () => { tone(42, .35, {type: 'sine', vol: .18, to: 24}); tone(115, .22, {type: 'square', vol: .09, to: 40}); hiss(.3, {vol: .15, bp: 1400}); hiss(.07, {vol: .1, hp: 3600}); tone(640, .06, {type: 'triangle', vol: .05, to: 200, at: .02}); };
SFX.nv_crack = () => { tone(38, .6, {type: 'sine', vol: .24, to: 20}); hiss(.35, {vol: .17, bp: 2200}); tone(900, .05, {type: 'square', vol: .05, to: 300}); hiss(.9, {vol: .05, lp: 400, at: .1, att: .2}); };
SFX.nv_ouch = () => { tone(36, .5, {type: 'sine', vol: .26, to: 20}); tone(90, .3, {type: 'square', vol: .08, to: 36}); hiss(.4, {vol: .16, bp: 900}); hiss(.08, {vol: .1, hp: 3000}); };
SFX.nv_sink = () => { tone(82, 2.6, {type: 'sawtooth', vol: .05, to: 36}); hiss(2.8, {vol: .07, lp: 500, att: .5}); tone(140, 1.2, {type: 'triangle', vol: .03, to: 70, at: .4}); hiss(.6, {vol: .1, lp: 1600, at: 2.4}); };
SFX.nv_horn = () => { tone(73, 1.1, {type: 'sawtooth', vol: .045, to: 72}); tone(69, 1.4, {type: 'sawtooth', vol: .045, to: 66, at: .9}); hiss(2, {vol: .03, lp: 500, att: .6}); };
SFX.nv_horn2 = () => { tone(55, 1.6, {type: 'sawtooth', vol: .05, to: 54}); tone(41, 1.6, {type: 'sawtooth', vol: .04, to: 40}); tone(52, 1.8, {type: 'sawtooth', vol: .05, to: 50, at: 1.7}); tone(39, 1.8, {type: 'sawtooth', vol: .04, to: 38, at: 1.7}); hiss(3.4, {vol: .035, lp: 420, att: .8}); };
SFX.nv_drum = () => { for (let i = 0; i < 6; i++) tone(66, .14, {type: 'triangle', vol: .05 + i * .012, to: 50, at: i * .16}); };
SFX.nv_load = () => { tone(260, .04, {type: 'square', vol: .035, to: 200}); tone(180, .05, {type: 'triangle', vol: .04, at: .07}); };

/* ---------- pictures: one json at start; the strips when you are at sea at pq 7 or on ---------- */
function navalLoad() { if (typeof OC === 'undefined' || typeof VES === 'undefined' || !VES.blight) return Promise.resolve();
  return fetch('assets/naval/naval.json?v=' + (typeof av === 'function' ? av('assets/naval/naval.json') : BUILD)).then(r => r.json()).then(J => { NV.J = J; if (SEA3D && window.DECK3) DECK3.guns(J); const D = q => ({s: q.s, n: q.n, squash: q.squash, hover: 0, ground: 1, px: 1, rows: q.rows, cols: q.cols, b0: q.b0, len: q.len});   // (cols: a wrapped strip at her size, pirate.js stkWrap)
    STACK.nv_hull = D(J.refit); if (STACK.pq_ship && STACK.nv_hull.cols) STACK.nv_hull.n = STACK.pq_ship.n;   /* (2 Dec: baked at her own height: no padded copy, half the memory) */ STACK.nv_guns = D(J.guns); STACK.nv_sloop = D(J.sloop); STACK.nv_brig = D(J.brig);
    for (const [k, q, K] of [['nvsloop', J.sloop, NK.sloop], ['nvbrig', J.brig, NK.brig]]) VES[k] = {st: K.st, vmax: k === 'nvbrig' ? 110 : NF.chaseV, acc: .8, coast: .4, turn: K.turn, bow: q.bow, stern: q.stern, hw: q.hw, big: 1, ang: 32};   // (for seaTrail / seaBowSpray / seaBoatHits only: never in VES_IDS, never sailed)
    navWrap(); }).catch(e => console.warn('naval', e)); }
function navArt() { if (NV.art) return NV.art; if (nv3()) { NV.no2 = true; NV.artOk = true; return NV.art = Promise.resolve(); }   /* (28 Dec 2026: in 3D she and the hunters are blocks. These four flat strips were 200 MB of a phone's memory, for nothing) */
  NV.no2 = false; const L = (k, f) => load('stack/' + k, 'assets/naval/' + f + '?v=' + (typeof av === 'function' ? av('assets/naval/' + f) : BUILD));
  return NV.art = Promise.all([L('nv_hull', 'refit.png'), L('nv_guns', 'guns.png'), L('nv_sloop', 'sloop.png'), L('nv_brig', 'brig.png')]).then(() => { NV.artOk = true; }).catch(() => { NV.art = null; }); }

/* ---------- HER NEW LOOK: her rows 0 and 1 swapped for the refit ones (only your own ship: seaBoatObjs says which boat is being drawn) ----------
   The refit strip is only as tall as her hull (36 slices): each angle is padded once to her full picture's height, so it sits where her old one did. */
const NV_SF = stackFrame;
const nvAngle = (B, na) => (((Math.round((B.a - Math.PI / 2) / TAU2 * na) % na) + na) % na) * 48 / na;
function nvHull(r, ai) { const k = r + '|' + ai; if (NV.pad[k]) return NV.pad[k]; const f = NV_SF('nv_hull', r, ai); if (!f) return null; const O = STACK.pq_ship, h = Math.round(O.s * O.squash), H = h + O.n + 4;
  if (f.height === H) return NV.pad[k] = f; const c = mk(f.width, H); c.getContext('2d').drawImage(f, 0, H - f.height); return NV.pad[k] = c; }
const nvRefit = () => NV.artOk && NV.st.h && nvS() >= 7;
const nvFight = () => NV.foes.length > 0 || NV.balls.length > 0;
function navWrap() { if (navWrap.done) return; navWrap.done = true; NV.base = {vmax: VES.blight.vmax, view: VES.blight.view};
  stackFrame = function (name, row, ai, tint) { if (name === 'pq_ship' && (row === 0 || row === 1) && NV.cur && NV.cur === PQ.ship && nvRefit() && !(typeof SHP !== 'undefined' && SHP.on && SHP.F)) {   /* (3 Dec: her new part art keeps its own hull when refitted: there is no refit art for it yet) */ const f = nvHull(row + (NV.st.i ? 2 : 0), ai); if (f) return f; } return NV_SF(name, row, ai, tint); };
  { const so = seaBoatObjs; seaBoatObjs = function (out, B, t, rider, ph) { NV.cur = B; try { if (B === PQ.ship) return nrBoatObjs(so, out, B, t, rider, ph); return so.apply(this, arguments); } finally { NV.cur = null; } }; }
  { const ov = VES.blight.over; VES.blight.over = (B, bob, t) => { if (ov) ov(B, bob, t); if (B === PQ.ship && nvRefit()) nvGunsDraw(B, bob); if (B === PQ.ship) try { nrDraw(B, bob, t); } catch (e) { console.error(e); } }; }
  { const fr = SEH.frame; SEH.frame = (m, people, dt, t, H) => { const t0 = performance.now(); let d2 = dt; if (NV.stop > 0) { NV.stop -= dt; d2 = dt * .1; }   // HIT-STOP: a big hit holds the sea a moment
      try { navTick(m, d2, t); } catch (e) { console.error(e); } const t1 = performance.now(); const hits = fr(m, people, d2, t, H); const t2 = performance.now(); try { nvBfx(m); } catch (e) { console.error(e); } try { navOver(m, t); } catch (e) { console.error(e); }
      const C = NV.cost; if (nvFight()) { const ms = (t1 - t0) + (performance.now() - t2) + (NV.drawMs || 0); C.n++; C.ms += ms; C.max = Math.max(C.max, ms); C.frame = (C.frame || 0) + (performance.now() - t0); } NV.drawMs = 0; return hits; }; }
  { const se = window.seaExtra; window.seaExtra = (out, m, dt, t, onScr) => { if (se) se(out, m, dt, t, onScr); try { navObjs(out, m, dt, t); nbObjs(out, 'sea'); nrObjs(out); if (window.bossFx) bossFx.objs(out); } catch (e) { console.error(e); } }; }
  { const sc = window.seaCam; window.seaCam = (fx, fy, m) => { const c = sc ? sc(fx, fy, m) : null; if (c) return c; if (NV.deck && nvSailHer()) { const B = PQ.ship; if (nv3()) return DECK3.cam(B, m); return [lerp(B.x, m.x, .5), lerp(B.y - 20, m.y - 24, .5)]; }   // (on her deck: between her middle and you)
      let F = nvNearest(); if (!F && nv3()) { const H = NV.foes.find(H => H.sink && H.sink.t < 4); if (H) F = {H, d: Math.hypot(H.x - fx, H.y - fy)}; }   // (3D: and the last one going down)
      if (!F || !nvSailHer() || F.d > 520) return null;   // THE CAMERA HOLDS THE FIGHT: a third of the way to him
      const k = .34 * Math.min(1, (520 - F.d) / 160) * (F.H.fog > 0 ? .5 : 1); return [fx + (F.H.x - fx) * k, fy + (F.H.y - fy) * k]; }; }
  { const ws = wlStep; wlStep = function (e, dt) { if (e === WL.me && e.loc === SEA && NV.sinkMe) { e.walk = false; e.path = []; return; }
      if (e === WL.me && e.loc === SEA && NV.deck && OC.sail && OC.boat === PQ.ship) { nrStep(e, dt); return; }   // (2 Dec) off the wheel, on her deck
      if (e === WL.me && NB.busy) { e.walk = false; e.path = []; return; } return ws(e, dt); }; }
  { const tp = SEH.tap; SEH.tap = (e, m, x, y) => { if (NV.deck && OC.sail && m.loc === SEA) { nrTap(x, y, e); return true; } return tp(e, m, x, y); }; }
  if (typeof AMH !== 'undefined' && typeof amObjs === 'function') { const af = AMH.frame; AMH.frame = (m, people, dt, t, H) => { try { nbTick(m, dt, 'am'); } catch (e) { console.error(e); } return af(m, people, dt, t, H); };   // (the barrels on Amethyst Cay)
    const ao = amObjs; amObjs = function () { const out = ao.apply(this, arguments); try { nbObjs(out, 'am'); } catch (e) { console.error(e); } return out; }; }
  { const q = quiet; quiet = function (now) { const m = WL.me; if (m && m.loc === SEA && scene === scenes.town && (nvFight() || NV.smoke.length || NV.parts.length || NV.sinkMe || NV.deck || NB.busy || NB.parts.length)) return false; return q(now); }; }
  { const jv = joyVec; joyVec = function () { const m = WL.me; return m && m.loc === SEA && scene === scenes.town && (NV.sinkMe || aimHeld()) ? null : jv(); }; }
  { const bs = boatStep; boatStep = function () { if (!aimHeld() || !JOY.on) return bs.apply(this, arguments); JOY.on = false; try { return bs.apply(this, arguments); } finally { JOY.on = true; } }; }   // (3 Dec: holding the cannon button, the stick swings the guns, not her helm)
}
// HER CANNONS: one picture a side (both of that side's guns), kicked back inboard when that side fires
function nvGunsDraw(B, bob) { const g = NV.st.g; if (!g) return; const ai = nvAngle(B, VES.blight.ang || 32), a = B.a - Math.PI / 2, c = Math.cos(a), s = Math.sin(a), h = Math.round(STACK.pq_ship.s * STACK.pq_ship.squash);
  for (const sd of [-1, 1]) { const k = sd < 0 ? (g >= 1) + (g >= 3) : (g >= 2) + (g >= 4); if (!k) continue; const im = NV_SF('nv_guns', (sd < 0 ? 0 : 2) + k - 1, ai); if (!im) continue;
    const r = NV.rec[sd] * 5, dx = -sd * r * c, dy = -sd * r * s * .55; lx.drawImage(im, Math.round(XP(B.x) + dx) - (im.width >> 1), Math.round(YP(B.y) + dy) - (im.height - 2 - Math.round(h / 2)) - bob); } }
// a point on a ship (across it mx, along it my, up mz) -> [ground x, ground y, height]; and back (a ground point -> across, along)
// IN 3D (nv3: w3ship.js, where the one mapping of her deck is written down): across and along in blocks of her model, up in px over the calm sea; the height that comes back rides the waves with her
const nv3 = () => !!window.DECK3 && sea3(), NV_SQ = SEA3D ? 1 : .55;   // (NV_SQ: how much the drawn sea was squashed; the 3D one is not)
const nvOn = (B, mx, my, mz) => { if (nv3()) return DECK3.on(B, mx, my, mz); const a = B.a - Math.PI / 2, c = Math.cos(a), s = Math.sin(a); return [B.x + mx * c - my * s, B.y + SEA_DSQ * (mx * s + my * c), mz || 0]; };
const nvLocal = (B, x, y) => { const a = B.a - Math.PI / 2, c = Math.cos(a), s = Math.sin(a), dx = x - B.x, dy = (y - B.y) / SEA_DSQ; return [dx * c + dy * s, -dx * s + dy * c]; };
// is (x, y) on the water over a ship's hull? (its length and beam, the way her picture is squashed)
function nvOnHull(B, V, x, y, pad) { const dx = x - B.x, dy = (y - B.y) / SEA_DSQ, c = Math.cos(B.a), s = Math.sin(B.a), al = dx * c + dy * s, ac = dx * s - dy * c; return al < V.bow + pad && -al < V.stern + pad && Math.abs(ac) < V.hw + pad; }
const nvSide = (B, x, y) => ((x - B.x) * Math.sin(B.a) - (y - B.y) * Math.cos(B.a)) >= 0 ? 1 : -1;   // which side of her (x, y) lies: +1 = her model's +x side
// is (x, y) off a ship's bow or stern (along her length: where a raking shot comes from)?
const nvAlong = (B, x, y) => Math.abs(Math.cos(Math.atan2((y - B.y) / SEA_DSQ, x - B.x) - B.a)) > .82;

/* ---------- BAKED AHEAD, in the browser's spare time (her new rows, her guns, the hunters: 32 angles each, one at a time) ---------- */
function nvBake(list) { for (const f of list) NV.bq.push(f); if (NV.bkOn) return; NV.bkOn = true; const idle = window.requestIdleCallback || (f => setTimeout(() => f({timeRemaining: () => 10, didTimeout: false}), 40));
  const step = dl => { const q = NV.bq; let n = dl.didTimeout ? 1 : 0; while (q.length && (n-- > 0 || dl.timeRemaining() > 5)) { try { q.shift()(); } catch (e) {} } if (q.length) idle(step, {timeout: 400}); else NV.bkOn = false; }; idle(step, {timeout: 400}); }
const NV_FOG = '#26364e|.8';   // a hunter in the fog: a dark blue shape first
const nvKey = (name, row, ai, tint) => name + row + '|' + ai + '|' + (tint || '');
function nvBakeRow(name, row, tint, from) { const key = name + row + (tint || ''); if (NV.baked[key]) return; NV.baked[key] = 1; const out = [], at = from == null ? 0 : from;
  for (let d = 0; d <= 16; d++) for (const k of new Set([(at + d) % 32, (at - d + 32) % 32])) out.push(() => NV_SF(name, row, k * 48 / 32, tint)); nvBake(out); }
function nvBakeWant(m) { if (!NV.artOk) return; nvBakeRow('nv_sloop', 0);
  for (const H of NV.foes) { const K = NK[H.kind], at = nvAngle(H, 32) * 32 / 48; if (H.fog > 0) nvBakeRow(K.st, 0, NV_FOG, at); nvBakeRow(K.st, 0, null, at); if (H.hp < H.hp0 * .8) nvBakeRow(K.st, 1, null, at); if (H.hp < H.hp0 * .4) nvBakeRow(K.st, 2, null, at); }
  const out = [], B = PQ.ship, sig = nvRefit() ? (NV.st.i ? 'i' : 'h') + NV.st.g : ''; if (sig && B && NV.baked.ship !== sig && Math.hypot(m.x - B.x, m.y - B.y) < 800) { NV.baked.ship = sig; const r0 = NV.st.i ? 2 : 0, g = NV.st.g, at = nvAngle(B, 32) * 32 / 48;
    for (let d = 0; d <= 16; d++) for (const k of new Set([(at + d) % 32, (at - d + 32) % 32])) { const ai = k * 48 / 32; out.push(() => { nvHull(r0, ai); nvHull(r0 + 1, ai); if (g >= 1) NV_SF('nv_guns', (g >= 3) ? 1 : 0, ai); if (g >= 2) NV_SF('nv_guns', (g >= 4) ? 3 : 2, ai); }); } }
  if (out.length) nvBake(out); }
// a frame that is ready: never made in the middle of a frame if an older one will do (a less battered row; a plain one for the fog shape)
function nvFrame(name, row, ai, tint, build) { for (const d of [0, 1.5, -1.5, 3, -3]) { const a = (ai + d + 48) % 48; for (let r = row; r >= 0; r--) { const f = STK.fr[nvKey(name, r, a, tint)]; if (f) return f; } }   // (the next angle along will do for a frame)
  return build ? NV_SF(name, 0, ai) : null; }

/* ---------- THE FRAME ---------- */
const nvSailHer = () => OC.sail && OC.boat === PQ.ship;
const nvArmed = () => nvSailHer() && nvS() >= 8 && NV.st.g > 0 && !NV.deck;
const nvLive = H => H && !H.sink && !H.leave;
function nvNearest() { const T = OC.sail ? OC.boat : WL.me; if (!T) return null; let best = null; for (const H of NV.foes) { if (!nvLive(H)) continue; const d = Math.hypot(H.x - T.x, H.y - T.y); if (!best || d < best.d) best = {H, d}; } return best; }
function nvFar(T) { const s = OC.ship; if (Math.hypot(T.x - (s.x + s.w / 2), T.y - (s.y + s.h / 2)) < 420) return false;
  for (const k in OC.J.isles) { const I = OC.J.isles[k], dx = Math.max(I.x - T.x, 0, T.x - (I.x + I.w)), dy = Math.max(I.y - T.y, 0, T.y - (I.y + I.h)); if (Math.hypot(dx, dy) < 220) return false; } return true; }
function nvNear(T) { const s = OC.ship; if (Math.hypot(T.x - (s.x + s.w / 2), T.y - (s.y + s.h / 2)) < NF.nearShip) return true;
  for (const k in OC.J.isles) { const I = OC.J.isles[k], dx = Math.max(I.x - T.x, 0, T.x - (I.x + I.w)), dy = Math.max(I.y - T.y, 0, T.y - (I.y + I.h)); if (Math.hypot(dx, dy) < NF.nearIsle) return true; } return false; }
const nvHome = T => { const s = OC.ship; return Math.hypot(T.x - (s.x + s.w / 2), T.y - (s.y + s.h / 2)) < NF.homeShip; };
function navTick(m, dt, t) {
  const sea = scene === scenes.town && m.loc === SEA && OC.J && !OC.cut, s = nvS(), now = performance.now();
  if (!sea) { NV.deck = null; nvLeft(); if (nvFight() || NV.base && VES.blight.vmax !== NV.base.vmax) nvClear();
    for (const id of ['#navFire', '#navRefit', '#navWheel', '#navFix']) { const b = $(id); if (b && b.classList.contains('on')) b.classList.remove('on'); }   // (QA, 2 Dec: the wheel and cannon buttons stayed up over the ride out)
    return; }
  if (NV.deck && !nvSailHer()) NV.deck = null;
  if (nv3()) { DECK3.dress(); const B = PQ.ship, h = B && s >= 8 && !NV.sinkMe ? nrLean() : 0; if (B && !NV.sinkMe && (h || (B.s3 && B.s3.heel))) B.s3 = {...(B.s3 || {}), heel: h}; } if (s >= 7 && NV.no2 && !nv3()) { NV.art = null; NV.artOk = false; } if (s >= 7 && !NV.art) navArt(); if (s >= 7 && !nv3()) nvBakeWant(m);   // (in 3D: her own model, w3ship.js; no flat pictures to make)
  NV.reload = Math.max(0, NV.reload - dt); for (const k of ['-1', '1']) NV.rec[k] = Math.max(0, NV.rec[k] - dt * 2.6); NV.slow = Math.max(0, NV.slow - dt);
  if (NV.kick > 0) { NV.kick = Math.max(0, NV.kick - dt * 4); OC.shx = Math.round((Math.random() * 2 - 1) * NV.kick * 3); OC.shy = Math.round((Math.random() * 2 - 1) * NV.kick * 3); if (!NV.kick) OC.shx = OC.shy = 0; }
  // spawning: a clock of this phone's own, then the server's say (it also says what comes)
  if (s >= 8 && !NV.foes.length && !NV.ask && !NV.sinkMe && !NV.deck && NV.artOk) { if (!NV.next) NV.next = now + nvRnd(NF.first[0], NF.first[1]) * 1000;
    if (now >= NV.next && nvSailHer() && !seaBusy() && nvFar(OC.boat)) { NV.ask = true; nvOp('navHunt').then(r => { NV.ask = false; nvSpawn(r && r.k, r); }, () => { NV.ask = false; NV.next = performance.now() + 30000; }); } }
  // your shots, queued a little apart (a ripple down her side)
  for (let i = NV.shots.length - 1; i >= 0; i--) { const S = NV.shots[i]; S.at -= dt; if (S.at <= 0) { NV.shots.splice(i, 1); nvShot(S.sd, S.j, S.th); } }
  if (NV.foes.length) NV.encT += dt;
  if (nv3() && nvSailHer() && NV.foes.some(nvLive)) OC.alArm = false;   // (23 Dec 2026: sailing past a landing in a battle tied her up there, and that is running away: now only pushing against the shore does, sea.js seaAutoLand3)
  nvFoesTick(m, dt, t); nvBallsTick(dt); nvSinkMeTick(m, dt); nvMyShip(dt); nvAimTick(t); nrFx(dt, m); nvFx(dt); nvButtons(m); nrButtons(m); nbTick(m, dt, 'sea'); }
// (3 Dec, BOSSFX: bossfx.js) a battle in her: rain, spray, lightning now and then, burning wreckage where the shot lands, the red edges as her hull goes.
// Drawn here for EVERY sea fight (smug.js and kraken.js start their own theme; this only starts and stops its own)
function nvBfx(m) { const B = window.bossFx; if (!B) return; const on = !!(NV.foes.length && OC.sail && PQ.ship && OC.boat === PQ.ship && !(typeof KRA !== 'undefined' && KRA.A));
  if (on && !B.on) { B.start({theme: 'sea', owner: 'naval', intensity: .3}); if (B.music) B.music('naval'); } else if (!on && B.on && B.owner === 'naval') { B.stop(); if (B.music) B.music(null); }   // (4 Dec: + the boss music)
  if (B.on && B.owner !== 'kraken' && NV.foes.length) { let h = 0, h0 = 0; for (const H of NV.foes) { h += H.sink ? 0 : Math.max(0, H.hp); h0 += H.hp0; } B.hp(NV.hp / nrMax()); B.boss(h0 ? h / h0 : 1); }
  B.clear = [PQ.ship, ...NV.foes].filter(Boolean).map(V => [V.x, V.y, V === PQ.ship ? 70 : 52]); if (B.live && m.loc === SEA) B.draw(); }
function nvClear() { NV.foes.length = 0; NV.balls.length = 0; NV.marks.length = 0; NV.shots.length = 0; NV.hits.length = 0; NV.spots.length = 0; NV.hp = nrMax(); NV.slow = 0; NV.aim = null; NV.stop = 0; NV.encT = 0; NV.sunk = 0;
  if (NV.base) { VES.blight.vmax = NV.base.vmax; VES.blight.view = NV.base.view; } if (NV.kick) { NV.kick = 0; OC.shx = OC.shy = 0; } }
// HER, IN A FIGHT: the view pulled back to hold both ships; her sails torn by chain shot (slower for a while), and slower still when she is badly hurt;
// smoke from where she was hit, fire on her deck when she is low
function nvMyShip(dt) { if (!NV.base) return; const B = PQ.ship, fight = nvSailHer() && NV.foes.some(nvLive), k = NV.hp / NF.myHp;
  VES.blight.view = NV.deck ? NR.view : fight ? Math.max(NV.base.view || 340, 460) : NV.base.view; VES.blight.vmax = NV.base.vmax * (NV.slow > 0 ? .62 : 1) * (fight && k < .35 ? .75 : 1) * nrSlowK();   // (2 Dec: her holes and torn sails slow her too)
  if (!B || !nvSailHer() || k >= .6 || NV.sinkMe) return; NV.emit -= dt; if (NV.emit > 0) return; NV.emit = .12;
  for (const S of NV.spots) { const p = nvOn(B, S[0], S[1], (nrW() || PQ.J.ship).S ? nrW().S.deck + 2 : (PQ.J.ship.deck | 0) + 2); nvSmoke(p[0], p[1], p[2] + 2, 0, -.2, 1, true); if (k < .35) nvFire(p[0], p[1], p[2]); } }

/* ---------- YOUR BROADSIDE, AND WHERE IT WILL GO ---------- */
function nvGunsOn(sd) { const g = NV.st.g, out = []; if (sd < 0) { if (g >= 1) out.push(0); if (g >= 3) out.push(1); } else { if (g >= 2) out.push(0); if (g >= 4) out.push(1); } return out.filter(j => !NV.dm['g' + (2 * j + (sd > 0 ? 1 : 0))]); }   // (a smashed one does not fire)
function nvFireSide() { const B = PQ.ship, F = nvNearest(); let sd = F ? nvSide(B, F.H.x, F.H.y) : (Math.cos(B.a) >= 0 ? -1 : 1);   // at the nearest; with nobody about, the side toward the camera
  if (!nvGunsOn(sd).length) sd = -sd; return sd; }
function nvBroadside() { if (NV.reload > 0 || !nvArmed() || NV.sinkMe) return; const sd = NV.hold ? NV.hold.sd : NV.aim ? NV.aim.sd : nvFireSide(), gs = nvGunsOn(sd), th = NV.th || 0; if (!gs.length) return;
  gs.forEach((j, n) => NV.shots.push({sd, j, at: n * .14, th})); NV.reload = NF.reload; setTimeout(() => { if (NV.reload <= .05) sfx('nv_load'); }, NF.reload * 1000 + 30); }
// one gun's ball: where it starts, how it flies (her own speed added)
function nvBall(sd, j, th) { const B = PQ.ship, G = NV.J.guns.at[j], p = nvOn(B, sd * G.x, G.y, G.z), c = Math.cos(B.a), s = Math.sin(B.a);
  let gx = sd * s, gy = -sd * c; if (th) { const cs = Math.cos(th), sn = Math.sin(th), g0 = gx; gx = g0 * cs - gy * sn; gy = g0 * sn + gy * cs; }   // (3 Dec: swung th from straight out, on the water)
  let ux = gx, uy = gy * NV_SQ; const L = Math.hypot(ux, uy) || 1; ux /= L; uy /= L; return {p, ux, uy, vx: ux * NF.ballV + c * B.v, vy: uy * NF.ballV + s * B.v}; }
function nvShot(sd, j, th) { const q = nvBall(sd, j, th), sp = (Math.random() - .5) * .06, cs = Math.cos(sp), sn = Math.sin(sp), vx = q.vx * cs - q.vy * sn, vy = q.vx * sn + q.vy * cs, p = q.p;
  NV.balls.push({x: p[0], y: p[1], z0: p[2], vx, vy, t: 0, T: NF.ballT, mine: true});
  NV.rec[sd] = 1; NV.kick = Math.max(NV.kick, .55); sfx('nv_boom'); nvSmoke(p[0] + q.ux * 4, p[1] + q.uy * 4, p[2], q.ux, q.uy, 7); nvPart('flash', p[0] + q.ux * 4, p[1] + q.uy * 4, p[2], 0, 0, .1);
  for (let i = 0; i < 3; i++) nvPart('spark', p[0] + q.ux * 5, p[1] + q.uy * 5, p[2], q.ux * nvRnd(60, 120) + nvRnd(-15, 15), q.uy * nvRnd(60, 120) + nvRnd(-8, 8), .18, nvRnd(0, 30)); }
// THE AIM: while one of them is near, each gun's ball path on the side that will fire, and where it comes down; red where it will meet him
/* (3 Dec, his note: "make the cannon mechanics a lot easier to use and understand. right now it seems like i should only press the cannon button and not
   drag left and right") THE AIM, THE SAME IN EVERY FIGHT (here, Isla's duel, the kraken's deck and the fog): the guns AIM THEMSELVES at the nearest enemy
   (NV.th eases to nvAuto's swing: what you see is where a tap sends it). PRESS AND HOLD the cannon button: the swing range shows as a fan on the water,
   arrows either side of the landing ring; slide your thumb (or the mouse) and the guns swing, the barrels turn, the ring follows; LET GO to fire. A tap is
   a press and a let-go: it fires where they aim. The ring round the button fills as they reload. AIM_ARC: the swing either side of straight out. */
const AIM_ARC = .65, AIM_DRAG = 110;   // rad either side | px of thumb for a full swing to one side
function nvPath(sd, j, th) { const q = nvBall(sd, j, th), pts = []; let hit = -1;
  for (let k = 1; k <= 36; k++) { const u = k / 36, tt = u * NF.ballT, x = q.p[0] + q.vx * tt, y = q.p[1] + q.vy * tt, z = q.p[2] * (1 - u) + NF.arc * 4 * u * (1 - u); pts.push([x, y, z]);
    if (hit < 0 && u > .1 && z < 26) for (const H of NV.foes) { if (!nvLive(H)) continue; const P = {x: H.x + Math.cos(H.a) * H.v * tt, y: H.y + Math.sin(H.a) * H.v * tt, a: H.a}; if (nvOnHull(P, VES[H.k], x, y, 2)) { hit = pts.length - 1; break; } } }
  return {pts, hit}; }
// the swing that sends the first gun's ball into the nearest (the smallest that hits); else the one that lands nearest where he will be
function nvAuto(sd, gs, F) { if (!F || !gs.length) return 0; let best = null; const H = F.H, T = NF.ballT, fx = H.x + Math.cos(H.a) * H.v * T, fy = H.y + Math.sin(H.a) * H.v * T;
  for (let n = 0; n <= 16; n++) { const th = -AIM_ARC + 2 * AIM_ARC * n / 16, P = nvPath(sd, gs[0], th), e = P.pts[P.pts.length - 1], sc = P.hit >= 0 ? Math.abs(th) : 10 + Math.hypot(e[0] - fx, (e[1] - fy) / NV_SQ);
    if (!best || sc < best[0]) best = [sc, th]; } return best[1]; }
// which way on the screen the landing ring goes as the guns swing on (a swing to the +): what the thumb and the stick follow
function nvSwing(sd, j) { const q = nvBall(sd, j, 0); if (nv3()) return DECK3.sea.way(q.p[0] + q.vx * NF.ballT, q.p[1] + q.vy * NF.ballT, -q.uy, q.ux); const L = Math.hypot(q.ux, q.uy) || 1; return [-q.uy / L, q.ux / L]; }
function nvAimTick(t) { NV.aim = null; const now = performance.now(), dt = Math.min(.05, (now - (NV.aimN || now)) / 1000); NV.aimN = now;
  if (!nvArmed() || NV.sinkMe || !NV.J) { NV.hold = null; return; } const F = nvNearest(), near = F && F.H.fog <= 0 && F.d <= NF.range * 1.35; if (!near && !NV.hold) { NV.th = 0; return; }
  const sd = NV.hold ? NV.hold.sd : nvFireSide(), gs = nvGunsOn(sd); if (!gs.length) return; const paths = []; let on = false;
  if (NV.hold) { const v = aimStick(); if (v) { const w = nvSwing(sd, gs[0]), d = (v[0] * w[0] + v[1] * w[1]) * dt * 1.3, th = clamp((NV.th || 0) + d, -AIM_ARC, AIM_ARC); NV.hold.th0 += th - (NV.th || 0); NV.th = th; } }   // (the stick or the arrow keys, while held)
  if (!NV.hold) { if ((NV.autoT = (NV.autoT || 0) - dt) <= 0) { NV.autoT = .2; NV.thA = near ? nvAuto(sd, gs, F) : 0; } NV.th = (NV.th || 0) + ((NV.thA || 0) - (NV.th || 0)) * Math.min(1, dt * 9); }   // (the guns turn to it, not snap)
  for (const j of gs) { const P = nvPath(sd, j, NV.th || 0), pts = P.pts, hit = P.hit;
    if (hit >= 0) on = true; paths.push({pts, hit, j}); }
  NV.aim = {sd, gs, paths, on, ring: !!F && F.d < NF.range * 1.6}; }

// THE AIM'S PICTURES (kraken.js uses them too). (3 Dec, round 2: "too thin/small to read" at phone size) chunky, dark-rimmed, twice the size.
// where nothing may go: the HUD at the top, the buttons at the bottom; a thing past the screen's edge is folded back in
const aimBox = () => [6, Math.min(70, Math.round(cam.lh * .14)), cam.lw - 6, cam.lh - Math.round(cam.lh * .2)];
function aimDot(x, y, s, col) { x = Math.round(x) - (s >> 1); y = Math.round(y) - (s >> 1); lx.fillStyle = NV_K; lx.fillRect(x - 1, y - 1, s + 2, s + 2); lx.fillStyle = col; lx.fillRect(x, y, s, s); }
// a flight: chunky dashes marching out along it (pts: [x, y] on the screen; from: the first one drawn)
function aimPath(pts, col, held, t, from, end) { const ph = Math.floor(t / 80) % 3, s = held ? 3 : 2; for (let k = from || 2; k <= (end == null ? pts.length - 1 : end); k++) { if ((k + 3 - ph) % 3 === 0) continue; aimDot(pts[k][0], pts[k][1], s, col); } }
// where it lands: a shadow, a thick ring with a dark rim, four ticks, a cross; red on a target, white on open water; it pulses while you hold
function aimMark(ex, ey, col, held, hot, t) { const b = aimBox(), r = (held ? 21 : 18) + Math.round(Math.sin(t / (hot ? 70 : 140)) * (held || hot ? 1.5 : .6)), sq = nv3() ? DECK3.sea.sq() : .55, ry = r * sq;   // (sq: how flat a ring on the water looks from where the camera is)
  ex = clamp(Math.round(ex), b[0] + r + 8, b[2] - r - 8); ey = clamp(Math.round(ey), b[1] + ry + 8, b[3] - ry - 8);
  lx.globalAlpha = .4; lx.fillStyle = '#0a0418'; lx.beginPath(); lx.ellipse(ex, ey + 1, r + 1, ry + 1, 0, 0, 7); lx.fill(); lx.globalAlpha = hot ? .28 : .14; lx.fillStyle = col; lx.beginPath(); lx.ellipse(ex, ey, r - 3, ry - 2, 0, 0, 7); lx.fill(); lx.globalAlpha = 1;
  const n = Math.round(r * 4); for (const [d, c] of [[1, NV_K], [-2, NV_K], [0, col], [-1, col]]) { lx.fillStyle = c; for (let k = 0; k < n; k++) { const a = k / n * TAU2; lx.fillRect(Math.round(ex + Math.cos(a) * (r + d)), Math.round(ey + Math.sin(a) * (ry + d * sq)), 1, 1); } }
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x0 = ex + dx * (r + 2), y0 = ey + dy * Math.round(ry + 2), w = dx ? 6 : 2, h = dx ? 2 : 4, x = dx > 0 ? x0 : dx < 0 ? x0 - 5 : x0 - 1, y = dy > 0 ? y0 : dy < 0 ? y0 - 3 : y0 - 1;
    lx.fillStyle = NV_K; lx.fillRect(x - 1, y - 1, w + 2, h + 2); lx.fillStyle = col; lx.fillRect(x, y, w, h); }
  lx.fillStyle = NV_K; lx.fillRect(ex - 6, ey - 1, 13, 3); lx.fillRect(ex - 1, ey - 4, 3, 9); lx.fillStyle = col; lx.fillRect(ex - 5, ey, 11, 1); lx.fillRect(ex, ey - 3, 1, 7); if (hot) { lx.fillStyle = '#ffffff'; lx.fillRect(ex, ey, 1, 1); }
  return [ex, ey, r]; }
// while you hold: a big arrow either side of the ring, along the way it swings (px, py: that way on the screen), nudging outward
function aimChev(ex, ey, px, py, col, t, r) { const L = Math.hypot(px, py) || 1, ux = px / L, uy = py / L, nd = Math.round(2 + 2 * Math.sin(t / 130)), R = (r || 20) + 10 + nd;
  for (const s of [-1, 1]) { const cx = ex + ux * s * R, cy = ey + uy * s * R * .6;
    for (const pass of [0, 1]) for (let k = 0; k <= 6; k++) for (const w of [-1, 1]) { const x = cx - ux * s * k * .8 - uy * w * k, y = cy - uy * s * k * .8 + ux * w * k;
      if (pass) { lx.fillStyle = col; lx.fillRect(Math.round(x), Math.round(y), 2, 2); } else { lx.fillStyle = NV_K; lx.fillRect(Math.round(x) - 1, Math.round(y) - 1, 4, 4); } } } }
// while you hold: how far it can swing, a bold see-through wedge from the gun out to its reach, its edges dashed (pts: the reach, [x, y] on the
// screen, from one end of the swing to the other; o: the gun). Too far for the screen (a gun facing north): folded in, the same shape, shorter.
function aimFan(pts, t, o) { if (!o) o = pts[(pts.length / 2) | 0]; const b = aimBox(); let k = 1;
  if (o[0] > b[0] && o[0] < b[2] && o[1] > b[1] && o[1] < b[3]) for (const p of pts) { const dx = p[0] - o[0], dy = p[1] - o[1];
    if (p[0] < b[0]) k = Math.min(k, (b[0] - o[0]) / dx); if (p[0] > b[2]) k = Math.min(k, (b[2] - o[0]) / dx); if (p[1] < b[1]) k = Math.min(k, (b[1] - o[1]) / dy); if (p[1] > b[3]) k = Math.min(k, (b[3] - o[1]) / dy); }
  const q = pts.map(p => [Math.round(o[0] + (p[0] - o[0]) * k), Math.round(o[1] + (p[1] - o[1]) * k)]), P = [[Math.round(o[0]), Math.round(o[1])], ...q];
  let y0 = 1e9, y1 = -1e9; for (const p of P) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); } lx.globalAlpha = .2; lx.fillStyle = '#e8e2ff';   // (filled a row at a time: crisp)
  for (let y = y0; y <= y1; y++) { const xs = []; for (let i = 0; i < P.length; i++) { const a = P[i], c = P[(i + 1) % P.length]; if ((a[1] <= y + .5) !== (c[1] <= y + .5)) xs.push(a[0] + (y + .5 - a[1]) / (c[1] - a[1]) * (c[0] - a[0])); }
    xs.sort((m, n) => m - n); for (let i = 0; i + 1 < xs.length; i += 2) { const xa = Math.round(xs[i]), xb = Math.round(xs[i + 1]); if (xb > xa) lx.fillRect(xa, y, xb - xa, 1); } }
  lx.globalAlpha = .9; const ph = Math.floor(t / 90) % 2;
  for (const e of [q[0], q[q.length - 1]]) { const n = Math.max(2, Math.round(Math.hypot(e[0] - o[0], e[1] - o[1]) / 5)); for (let i = 1; i <= n; i++) if ((i + ph) % 2) aimDot(o[0] + (e[0] - o[0]) * i / n, o[1] + (e[1] - o[1]) * i / n, 2, '#e8e2ff'); }
  for (let i = 0; i < q.length; i++) if ((i + ph) % 2) aimDot(q[i][0], q[i][1], 2, '#e8e2ff'); lx.globalAlpha = 1; }
// a gun's barrel, turned the way it will fire (x, y: its muzzle on the screen; ux, uy: the way, on the screen)
function aimBarrel(x, y, ux, uy) { for (let k = -3; k <= 7; k++) { lx.fillStyle = NV_K; lx.fillRect(Math.round(x + ux * k) - 1, Math.round(y + uy * k) - 1, 3, 3); }
  for (let k = -2; k <= 7; k++) { lx.fillStyle = k > 5 ? '#1a1430' : '#5a5e7a'; lx.fillRect(Math.round(x + ux * k), Math.round(y + uy * k), 1, 1); } }
// THE STICK AND THE ARROW KEYS swing the aim while the cannon button is held (and do not steer or walk you then)
const AIMK = {l: 0, r: 0, u: 0, d: 0}, AIMKEY = {ArrowLeft: 'l', ArrowRight: 'r', ArrowUp: 'u', ArrowDown: 'd', KeyA: 'l', KeyD: 'r', KeyW: 'u', KeyS: 'd'};
const aimHeld = () => !!(NV.hold || (typeof KRA !== 'undefined' && KRA.aim));
addEventListener('keydown', e => { const k = AIMKEY[e.code]; if (k && aimHeld()) { AIMK[k] = 1; e.preventDefault(); } });
addEventListener('keyup', e => { const k = AIMKEY[e.code]; if (k) AIMK[k] = 0; });
function aimStick() { let x = AIMK.r - AIMK.l, y = AIMK.d - AIMK.u; if (JOY.on && JOY.m > .18) { const l = Math.hypot(JOY.x, JOY.y) || 1; x += JOY.x / l * Math.min(1, JOY.m); y += JOY.y / l * Math.min(1, JOY.m); } return x || y ? [x, y] : null; }
window.aimStick = aimStick; window.aimPath = aimPath; window.aimDot = aimDot;
window.aimMark = aimMark; window.aimChev = aimChev; window.aimFan = aimFan; window.aimBarrel = aimBarrel;
function nvSmoke(x, y, z, ux, uy, n, dark) { if (nv3()) { DECK3.sea.smoke(x, y, z, ux, uy, n, dark); return; } for (let i = 0; i < n && NV.smoke.length < 70; i++) NV.smoke.push({x: x + ux * i * 2.5, y: y + uy * i * 2.5, z, vx: ux * (14 + Math.random() * 18) + (Math.random() - .5) * 8, vy: uy * (10 + Math.random() * 12) + (Math.random() - .5) * 5, r: 2 + Math.random() * 2, t: 0, l: (dark ? 1.6 : 1.3) + Math.random() * .9, dk: !!dark}); }
function nvPart(k, x, y, z, vx, vy, l, vz) { if (nv3()) { DECK3.sea.part(k, x, y, z, vx, vy, l, vz); return; } if (NV.parts.length < 140) NV.parts.push({k, x, y, z, vx, vy, vz: vz || 0, t: 0, l}); }
function nvFire(x, y, z) { if (nv3()) { DECK3.sea.fire(x, y, z, 2); return; } for (let i = 0; i < 2; i++) nvPart('fire', x + nvRnd(-3, 3), y + nvRnd(-1.5, 1.5), z + nvRnd(0, 2), nvRnd(-4, 4), nvRnd(-2, 2), .35 + Math.random() * .25, nvRnd(14, 26)); }
function nvSplash(x, y, big) { if (nv3()) { if (seaSolid(x, y)) nvSmoke(x, y, SEA3F.up(x, y) - 10, 0, 0, 4); else { DECK3.sea.splash(x, y, big ? 14 : 10); sfx('sea_splash'); } return; } if (seaSolid(x, y)) { puffAt(x, y, 4); return; } seaStamp('ring', x, y, 0, 0, big ? .7 : .55); nvPart('col', x, y, 0, 0, 0, big ? .6 : .5, big ? 20 : 14);
  for (let i = 0; i < (big ? 7 : 5); i++) nvPart('drop', x, y, 0, (Math.random() - .5) * 40, (Math.random() - .5) * 14, .5 + Math.random() * .3, 40 + Math.random() * 50); sfx('sea_splash'); }
function nvSplinters(x, y, z, n) { if (nv3()) { DECK3.sea.chips(x, y, z, n || 9); nvSmoke(x, y, z, 0, 0, 3, true); return; } for (let i = 0; i < (n || 9); i++) nvPart('chip', x, y, z, (Math.random() - .5) * 70, (Math.random() - .5) * 30, .55 + Math.random() * .35, 20 + Math.random() * 60); nvSmoke(x, y, z, 0, -.4, 3); }

/* ---------- the balls in flight: yours (they can hit him anywhere low along their path), his (they land where the marks are) ---------- */
function nvBallsTick(dt) {
  for (let i = NV.balls.length - 1; i >= 0; i--) { const b = NV.balls[i]; b.t += dt; const u = Math.min(1, b.t / b.T); b.x += b.vx * dt; b.y += b.vy * dt; b.z = b.z0 * (1 - u) + NF.arc * 4 * u * (1 - u); b.spin = (b.spin || 0) + dt * 14;
    if (b.mine) { let hit = null; if (u > .1 && b.z < 26) for (const H of NV.foes) if (!H.sink && H.fog <= 0 && nvOnHull(H, VES[H.k], b.x, b.y, 2)) { hit = H; break; }
      if (hit) { NV.balls.splice(i, 1); nvHitHim(hit, b); continue; }
      if (u >= 1) { NV.balls.splice(i, 1); nvSplash(b.x, b.y, false); } }
    else if (u >= 1) { NV.balls.splice(i, 1); const k = NV.marks.indexOf(b.mk); if (k >= 0) NV.marks.splice(k, 1); nvLand(b); } }
  for (const M of NV.marks) M.t += dt;
  for (let i = NV.hits.length - 1; i >= 0; i--) { NV.hits[i].t += dt; if (NV.hits[i].t > .32) NV.hits.splice(i, 1); } }
function nvHitHim(H, b) { const rake = nvAlong(H, PQ.ship.x, PQ.ship.y), dmg = NF.dmg * (rake ? NF.rake : 1), K = NAV.kinds[NV.kind] || NAV.kinds.sloop, was = H.hp / H.hp0;
  H.hp -= dmg;   // (24 Dec 2026, Chris: "I got the other pirate ship to no health, but they didn't sink": he used to hold on at a sliver until the server's shortest fight was over. Now he goes down there and then, and it is nvPaid that waits)
  H.flash = .2; nvSplinters(b.x, b.y, 8, rake ? 14 : 9); if (nv3()) DECK3.sea.jolt(H, nvSide(H, b.x, b.y), .05); NV.hits.push({x: b.x, y: b.y, z: 8, t: 0, big: rake}); sfx(rake ? 'nv_crack' : 'nv_hit'); if (window.bossFx) bossFx.hit(rake ? 'big' : 'small', b.x, b.y, {shake: false});
  const L = nvLocal(H, b.x, b.y); if (H.spots.length < 3) H.spots.push([clamp(L[0], -VES[H.k].hw * .6, VES[H.k].hw * .6), clamp(L[1], -VES[H.k].stern * .7, VES[H.k].bow * .7)]); else H.spots[Math.floor(Math.random() * 3)] = [L[0] * .6, L[1] * .8];
  const k = H.hp / H.hp0; if (rake || (was >= .6 && k < .6) || (was >= .25 && k < .25)) { NV.stop = Math.max(NV.stop, .07); NV.kick = Math.max(NV.kick, .5); }
  if (H.hp <= 0) nvSinkHim(H); }
function nvSinkHim(H) { if (window.bossFx) { bossFx.hit('big', H.x, H.y); if (bossFx.sting && NV.foes.every(F => F === H || F.sink)) bossFx.sting('win'); } H.sink = {t: 0, sd: Math.random() < .5 ? -1 : 1}; H.v *= .4; NV.sunk++; NV.stop = Math.max(NV.stop, .14); NV.kick = 1; sfx('nv_crack'); setTimeout(() => sfx('nv_sink'), 120);
  for (let i = 0; i < 10; i++) { const p = nvOn(H, nvRnd(-12, 12), nvRnd(-VES[H.k].stern * .6, VES[H.k].bow * .6), 14); nvPart('plank', p[0], p[1], 10, nvRnd(-50, 50), nvRnd(-20, 20), 5 + Math.random() * 3, nvRnd(30, 70)); }
  for (let i = 0; i < 6; i++) { const p = nvOn(H, nvRnd(-10, 10), nvRnd(-20, 20), 14); nvSmoke(p[0], p[1], p[2], 0, -.3, 2, true); } }
function nvLand(b) { if (NV.sinkMe || !OC.sail) { nvSplash(b.x, b.y, true); return; } const B = OC.boat, H = b.from;
  if (B === PQ.ship && nvOnHull(B, VES.blight, b.x, b.y, 1)) { const rake = H && nvAlong(B, H.x, H.y), dmg = b.dmg * (rake ? NF.rake : 1); NV.hp -= dmg; nvSplinters(b.x, b.y, nv3() ? 16 : 12, rake ? 14 : 9); if (nv3()) DECK3.sea.jolt(B, nvSide(B, b.x, b.y), .05); sfx('nv_ouch'); if (window.bossFx) bossFx.hit(b.heavy || rake ? 'big' : 'small', b.x, b.y);
    NV.kick = Math.max(NV.kick, b.heavy ? 1 : .75); if (b.heavy || rake) NV.stop = Math.max(NV.stop, .05); if (b.chain) { NV.slow = 6; nvPart('rip', b.x, b.y, 30, 0, 0, .6); }
    const L = nvLocal(B, b.x, b.y); if (NV.spots.length < 3) NV.spots.push(SEA3D ? [clamp(L[0], -13, 13), clamp(L[1], -32, 32)] : [clamp(L[0], -29, 29), clamp(L[1], -80, 80)]); nrHit(B, b, rake);
    if (NV.hp <= 0) nvSinkMeStart('ship'); return; }
  nvSplash(b.x, b.y, true); }

/* ---------- THE HUNTERS ---------- */
function nvSpawn(kind, r) { const m = WL.me, T = OC.sail ? OC.boat : m; if (!T || m.loc !== SEA) return; kind = NAV.kinds[kind] ? kind : 'sloop'; NV.kind = kind; NV.huntT = performance.now(); NV.pay = r && r.pay != null ? r.pay | 0 : NAV.kinds[kind].coins; NV.paid = false; NV.prize = null; NV.encT = 0; NV.sunk = 0; NV.fled = false; NV.hp = nrMax(); NV.dmN = 0; NV.spots.length = 0;
  const K = kind === 'brig' ? NK.brig : NK.sloop, V = VES[K.k]; let x, y;
  const FE = SEA_EDGE + 130, ed = [[T.x - SEA_EDGE, FE, T.y], [SEA_W - SEA_EDGE - T.x, SEA_W - FE, T.y], [T.y - SEA_EDGE, T.x, FE], [SEA_H - SEA_EDGE - T.y, T.x, SEA_H - FE]].sort((a, b) => a[0] - b[0])[0];   // (2 Dec: the deeper fog: they come out of its thick part)
  if (ed[0] < 600) { x = ed[1] + (ed[1] === T.x ? nvRnd(-120, 120) : 0); y = ed[2] + (ed[2] === T.y ? nvRnd(-120, 120) : 0); }   // the map's edge is near: out of its fog
  for (let n = 0; n < 16 && (x == null || seaBoatHits(x, y, 0, V)); n++) { const a = Math.random() * TAU2; x = clamp(T.x + Math.cos(a) * 400, FE, SEA_W - FE); y = clamp(T.y + Math.sin(a) * (SEA3D ? 400 : 320), FE, SEA_H - FE); }   // else out of the sea mist, off the screen
  const a = Math.atan2(T.y - y, T.x - x), mk = (dx, dy, hp) => ({x: x + dx, y: y + dy, a, v: 40, av: 0, kind: kind === 'brig' ? 'brig' : 'sloop', k: K.k, hp, hp0: hp, age: 0, fire: NF.fog + 2 + Math.random() * 1.5, fog: NF.fog + Math.random() * .4,
    flash: 0, leave: 0, sink: null, ph: Math.random() * 6, mode: 'close', modeT: 4, limped: false, spots: [], emit: 0, wind: 0});
  if (kind === 'pair') { const px = -Math.sin(a) * 70, py = Math.cos(a) * (SEA3D ? 70 : 40); NV.foes.push(mk(px, py, NK_PAIR_HP), mk(-px, -py, NK_PAIR_HP)); NV.foes[1].fire += 1.3; }
  else NV.foes.push(mk(0, 0, K.hp));
  sfx(kind === 'sloop' ? 'nv_horn' : 'nv_horn2'); for (const H of NV.foes) for (let i = 0; i < 10; i++) nvSmoke(H.x + nvRnd(-40, 40), H.y + nvRnd(-14, 14), nvRnd(4, 20), 0, -.15, 1); }
// (4 Dec QA) THE EDGE FOG (sea.js SEA_NUDGE: where the purple fog at the map's edge thickens): a hunter keeps NV_EDGE clear of it, never fires from inside it,
// and never sits in your hull (nvClear: pushed out sideways, so he never draws over her)
const NV_EDGE = (typeof SEA_NUDGE !== 'undefined' ? SEA_NUDGE : 520) + 40;
const nvInFog = H => Math.min(H.x, H.y, SEA_W - H.x, SEA_H - H.y) < NV_EDGE - 40;
function nvClearOf(H, T) { if (!T || H.sink) return; const Vt = ves(T), Vh = VES[H.k]; if (!Vt || !Vh) return; const c = Math.cos(T.a || 0), s = Math.sin(T.a || 0), dx = H.x - T.x, dy = H.y - T.y;
  const al = dx * c + dy * s, ac = -dx * s + dy * c, hl = Math.max(Vh.bow, Vh.stern) * .5, lim = Vt.hw + Vh.hw + 6;
  if (al > Vt.bow + hl || al < -Vt.stern - hl || Math.abs(ac) >= lim) return;
  if (nv3() && T === OC.boat) { const now = performance.now(), k = Math.hypot(Math.cos(H.a) * H.v - c * (T.v || 0), Math.sin(H.a) * H.v - s * (T.v || 0)); if (now > (H.bumpT || 0) && k > 22) { H.bumpT = now + 900; const x = (H.x + T.x) / 2, y = (H.y + T.y) / 2; sfx('sea_bump'); DECK3.sea.chips(x, y, 6, 7); DECK3.sea.splash(x, y, 9); DECK3.sea.jolt(T, nvSide(T, H.x, H.y), .06); DECK3.sea.jolt(H, nvSide(H, T.x, T.y), .08); NV.kick = Math.max(NV.kick, .5); } }   // (side against side: a thud, spray, both roll)
  const sg = ac >= 0 ? 1 : -1, na = sg * lim; H.x = T.x + al * c - na * s; H.y = T.y + al * s + na * c; H.v *= .6; }
function nvSteer(H, tx, ty, vmax, dt, faceA) { if (seaUnstick(H, VES[H.k], dt)) return;   // (2 Dec: on land, eased back out first)
  if (H.det && performance.now() < H.det.t) { tx = H.det.x; ty = H.det.y; faceA = null; }
  if (!H.leave && !H.sink) { const E = NV_EDGE, cx = clamp(tx, E, SEA_W - E), cy = clamp(ty, E, SEA_H - E); if (cx !== tx || cy !== ty || nvInFog(H)) faceA = null; tx = cx; ty = cy; }   // (4 Dec QA) never into the purple edge fog: his marks are kept on the open sea, and from inside it he heads straight back out   // (2 Dec: held up by an island between him and you: round it first)
  const want = faceA != null ? faceA : Math.atan2(ty - H.y, tx - H.x), da = angd(want, H.a), V = VES[H.k], turn = NK[H.kind].turn * (.45 + .55 * Math.min(1, Math.abs(H.v) / 50));
  H.av += (clamp(da * 3, -turn, turn) - H.av) * Math.min(1, dt * 5); const tr = seaTurn(H, V, H.av * dt); if (tr < 1) H.av *= tr ? .7 : -.2; const vt = vmax * Math.max(.35, Math.cos(da)); H.v += (vt - H.v) * (1 - Math.exp(-dt * (vt > H.v ? V.acc : V.coast)));
  const c = Math.cos(H.a), s = Math.sin(H.a), pr = seaSlide(H, V, c * H.v * dt, s * H.v * dt);   // (2 Dec: along a shore he slides on, as your boat does)
  if (pr < .999) H.v *= 1 - Math.min(1, dt * 6) * (1 - pr);
  const Wg = H.wg || (H.wg = {x: H.x, y: H.y, t: 0, blk: 0}); Wg.t += dt; if (pr < .5 || tr < 1) Wg.blk += dt;   // (net over half a second: a jiggle against the shore is going nowhere too)
  if (Wg.t > .5) { const stuck = Wg.blk > .15 && Math.hypot(H.x - Wg.x, H.y - Wg.y) < 4; H.wg = null; if (stuck) { const f = seaFreeToward(H, V, want); if (f) { H.us = {x: f[0], y: f[1], a: f[2], t: performance.now() + 1200, force: 1}; { let I = null, bd = 1e9; for (const r of OC.reg) { const d = Math.hypot(Math.max(r.x - H.x, 0, H.x - r.x - r.w), Math.max(r.y - H.y, 0, H.y - r.y - r.h)); if (d < bd) { bd = d; I = r; } }   // round it: out from the island's middle and on round toward him
        const ox = I ? H.x - (I.x + I.w / 2) : Math.cos(f[2]), oy = I ? H.y - (I.y + I.h / 2) : Math.sin(f[2]), ol = Math.hypot(ox, oy) || 1, sg = (ox * (ty - H.y) - oy * (tx - H.x)) > 0 ? 1 : -1, ang = Math.atan2(oy, ox) + sg * .9;
        H.det = {x: H.x + Math.cos(ang) * 220, y: H.y + Math.sin(ang) * 220, t: performance.now() + 3000}; } } } } }   // (held fast: eased off)
function nvFoesTick(m, dt, t) { const T = OC.sail ? OC.boat : m;
  for (let i = NV.foes.length - 1; i >= 0; i--) { const H = NV.foes[i]; nvFoeTick(H, T, m, dt, t); if (H.gone) NV.foes.splice(i, 1); }
  if (!NV.foes.length && NV.kind) { const won = NV.sunk > 0; if (won && !NV.paid) nvPaid(); NV.kind = null; nrSend(); NV.fled = false; NV.next = performance.now() + nvRnd(NF.spawn[0], NF.spawn[1]) * 1000; } }
function nvFoeTick(H, T, m, dt, t) { const K = NK[H.kind], V = VES[H.k]; H.age += dt; H.flash = Math.max(0, H.flash - dt); const k = H.hp / H.hp0;
  if (H.sink) { const S = H.sink; S.t += dt; H.v *= 1 - dt * .8; H.x += Math.cos(H.a) * H.v * dt; H.y += Math.sin(H.a) * H.v * dt; S.st = (S.st || 0) - dt;   // SINKING: she heels over, smokes, settles; rings, then a last burst
    if (S.st <= 0) { S.st = .16; const p = nvOn(H, nvRnd(-V.hw, V.hw), nvRnd(-V.stern, V.bow), 0); seaStamp('ring', p[0], p[1], 0, 0, .6); if (S.t < 3.2) { const q = nvOn(H, nvRnd(-8, 8), nvRnd(-20, 20), 18 - S.t * 5); nvSmoke(q[0], q[1], Math.max(2, q[2]), 0, -.3, 1, true); nvFire(q[0], q[1], Math.max(2, q[2])); } }
    if (S.t > 1.7 && !S.loot) { S.loot = 1; if (nv3()) DECK3.sea.drop(H, NV.foes.every(F => F.sink)); if (NV.foes.every(F => F.sink) && !NV.fled && !NV.paid) nvPaid(); }   // WHAT HE CARRIED comes up where he goes down (w3ship.js: coins and a crate)
    if (S.t > 2.6 && !S.burst) { S.burst = 1; nvSplash(H.x, H.y, true); for (let n = 0; n < 4; n++) { const p = nvOn(H, nvRnd(-V.hw, V.hw), nvRnd(-V.stern * .6, V.bow * .6), 0); nvPart('col', p[0], p[1], 0, 0, 0, .7, 26); } }
    if (S.t > (SEA3D ? 5.6 : 4.6)) H.gone = true; return; }
  if (H.fog > 0) H.fog -= dt;
  const duel = nvSailHer() && nvS() >= 8, d = Math.hypot(T.x - H.x, T.y - H.y);
  // WHEN HE BREAKS OFF: in a duel only if you truly run (you land, or reach the big ship) or he has hunted too long; chasing your little boat, near an island too
  if (!H.leave) { const ran = !nvSailHer() && !NV.sinkMe,   // (23 Dec 2026, Chris: "remove pirate ship battles with just the small ship, they should only be for the big pirate ships": step into your little boat and he sails off)
      safe = duel ? nvHome(T) : nvNear(T); if (ran || safe || H.age > NF.life) { H.leave = .001; NV.fled = true; } }
  if (H.leave) { H.leave += dt; nvSteer(H, H.x + (H.x - T.x), H.y + (H.y - T.y), K.duelV, dt); if (d > 520 || H.leave > 12) H.gone = true; seaTrail(H, dt); nvFoeBurn(H, dt); return; }   // (he sails off, visibly; gone once well out of sight)
  const Tv = T === OC.boat ? T.v : 0, ca = Math.cos(T.a || 0), sa = Math.sin(T.a || 0), lead = [T.x + ca * Tv * .8, T.y + sa * Tv * .8];
  if (!duel) nvSteer(H, lead[0], lead[1], OC.boat === PQ.ship ? K.duelV : NF.chaseV * (H.kind === 'brig' ? .75 : 1), dt);
  else {
    if (!H.limped && k < .3 && H.fog <= 0) { H.limped = true; H.mode = 'limp'; H.modeT = nvRnd(6, 8.5); }   // BADLY HURT, ONCE: he limps off burning ... and comes back
    H.modeT -= dt; if (H.modeT <= 0) { const r = Math.random(), br = H.kind === 'brig' ? .65 : .45; H.mode = H.mode === 'limp' ? 'broad' : r < br ? 'broad' : r < br + (1 - br) / 2 ? 'cross' : 'stern'; H.modeT = nvRnd(7, 12); }
    let px, py, face = null, vmax = K.duelV;
    const sd = nvSide(T, H.x, H.y), side = [sa * sd, -ca * sd * (SEA3D ? 1 : .75)];
    if (H.mode === 'limp') { px = H.x + (H.x - T.x); py = H.y + (H.y - T.y); vmax = K.duelV * .5; }
    else if (H.mode === 'cross') { px = lead[0] + ca * K.keep * 1.1 + side[0] * 20; py = lead[1] + sa * K.keep * 1.1 + side[1] * 20; if (Math.hypot(px - H.x, py - H.y) < 45) { H.mode = 'broad'; H.modeT = nvRnd(5, 8); } }   // ACROSS YOUR BOW: to rake you end to end
    else if (H.mode === 'stern') { px = lead[0] - ca * K.keep * 1.05 + side[0] * 15; py = lead[1] - sa * K.keep * 1.05 + side[1] * 15; if (Math.hypot(px - H.x, py - H.y) < 45) { H.mode = 'broad'; H.modeT = nvRnd(5, 8); } }   // UNDER YOUR STERN
    else { px = lead[0] + side[0] * K.keep; py = lead[1] + side[1] * K.keep; const dp = Math.hypot(px - H.x, py - H.y); if (dp < 55) { face = T.a; vmax = Math.max(40, Math.abs(Tv) + 6); } else if (H.mode === 'close' && d < K.keep * 1.5) { H.mode = 'broad'; H.modeT = nvRnd(6, 10); } }   // ABEAM: to trade broadsides
    for (const O of NV.foes) if (O !== H && !O.sink && Math.hypot(O.x - H.x, O.y - H.y) < (SEA3D ? 120 : 90)) { px += (H.x - O.x) * .8; py += (H.y - O.y) * .8; }   // (a pair keeps apart)
    if (d < NF.keepOut && H.mode !== 'limp') nvSteer(H, H.x + (H.x - T.x) * 2, H.y + (H.y - T.y) * 2, K.duelV * .75, dt);   // too close: he sheers off (never sits on top of her)
    else nvSteer(H, px, py, vmax, dt, face); }
  nvClearOf(H, T); if (SEA3D) for (const O of NV.foes) { if (O === H) break; if (!O.sink) nvClearOf(H, O); }   // (nor in each other's)
  seaTrail(H, dt); nvFoeBurn(H, dt); if (H.fog > 0) return;   // (3 Dec: no nvFoam ring stamps at the bow any more: sea.js seaHullWater's bow curl, see navObjs)
  // HIS GUNS: when you are off his side and in reach. A heavy volley is warned of: smoke along his side and a drum first
  if (H.wind > 0) { H.wind -= dt; if (Math.random() < dt * 14) { const g = NV.J[H.kind].guns, G = g[Math.floor(Math.random() * g.length)], sd = nvSide(H, T.x, T.y), p = nvOn(H, sd * G.x, G.y, G.z); nvSmoke(p[0], p[1], p[2], 0, -.2, 1); nvPart('glow', p[0], p[1], p[2], 0, 0, .25); }
    if (H.wind <= 0) nvVolley(H, T, 'heavy'); return; }
  H.fire -= dt; const abeam = Math.abs(Math.cos(Math.atan2(T.y - H.y, T.x - H.x) - H.a)) < .5;
  if (H.fire <= 0 && d < (duel ? NF.hisRange : 175) && (abeam || !duel) && OC.sail && !NV.sinkMe && H.mode !== 'limp' && !nvInFog(H)) { const r = Math.random();
    if (duel && r < .22) { H.wind = 1.15; H.fire = K.gap * 1.4 + Math.random() * 1.2; sfx('nv_drum'); }
    else if (duel && r < .42 && NV.slow <= 0) { nvVolley(H, T, 'chain'); H.fire = K.gap + Math.random() * 1.2; }
    else { nvVolley(H, T, 'round'); H.fire = K.gap + Math.random() * 1.2; }
    if (NV.kind === 'pair') H.fire *= 1.4; } }   // (two of them: each fires less often, or a pair would simply out-gun her)
// the white water at his bow (his own: sea.js's bow spray reads her hull picture, not his)
function nvFoam(H, dt) { H.fo = (H.fo || 0) - dt; if (H.fo > 0 || H.v < 55) return; H.fo = H.v > 90 ? .14 : .22; const V = VES[H.k], p = nvOn(H, 0, V.bow - 4, 0);
  for (const sd of [-1, 1]) { const q = nvOn(H, sd * 5, V.bow - 10, 0); seaStamp('ring', q[0], q[1], (q[0] - p[0]) * 1.4, (q[1] - p[1]) * 1.4, .45); } }
// his damage, seen: smoke where he was hit, fire when he is low
function nvFoeBurn(H, dt) { const k = H.hp / H.hp0; if (k > .7 || !H.spots.length) return; H.emit -= dt; if (H.emit > 0) return; H.emit = H.mode === 'limp' ? .07 : .12;
  for (const S of H.spots) { const p = nvOn(H, S[0], S[1], NV.J[H.kind].deck + 3); nvSmoke(p[0], p[1], p[2], 0, -.2, 1, k < .45); if (k < .45) nvFire(p[0], p[1], p[2]); } }
function nvVolley(H, T, type) { const K = NK[H.kind], sd = nvSide(H, T.x, T.y), G = NV.J[H.kind].guns, big = T === PQ.ship, Tv = T.v || 0, n = type === 'heavy' ? K.heavy : type === 'chain' ? 2 : K.round;
  const px = T.x + Math.cos(T.a) * Tv * NF.warn * .9, py = T.y + Math.sin(T.a) * Tv * NF.warn * .9;
  for (let i = 0; i < n; i++) { const along = big ? nvRnd(-(VES.blight.bow - 18), VES.blight.bow - 18) : nvRnd(-9, 9), sp = type === 'heavy' ? 1.4 : 1, x = px + Math.cos(T.a) * along + nvRnd(-7, 7) * sp, y = py + Math.sin(T.a) * along * NV_SQ + nvRnd(-5, 5) * sp, g = G[i % G.length], p = nvOn(H, sd * g.x, g.y, g.z);
    const mk = {x, y, t: 0, T: NF.warn, kind: type}; NV.marks.push(mk); NV.balls.push({x: p[0], y: p[1], z0: p[2], vx: (x - p[0]) / NF.warn, vy: (y - p[1]) / NF.warn, t: 0, T: NF.warn, mine: false, mk, from: H, dmg: type === 'chain' ? 3 : K.dmg + (type === 'heavy' ? 2 : 0), chain: type === 'chain', heavy: type === 'heavy'});
    nvSmoke(p[0], p[1], p[2], 0, -.3, 3); nvPart('flash', p[0], p[1], p[2], 0, 0, .09); }
  sfx('nv_far'); if (type === 'heavy') setTimeout(() => sfx('nv_far'), 90); setTimeout(() => sfx(type === 'chain' ? 'nv_chain' : 'nv_whizz'), 250); }
/* (24 Dec 2026) the server pays no sooner than NAV.kinds.min after he came: this waits for that, never he. In the 3D sea the prize floats: the coins and the crate say what they are worth as you take them in (w3ship.js, loot) */
function nvPaid() { const K = NAV.kinds[NV.kind] || NAV.kinds.sloop, w = (NV.huntT || 0) + K.min * 1000 + 700 - performance.now(); NV.paid = true; NV.sankN = NV.sunk;   /* (one of a pair sunk, the other got away or you did: half) */ if (w > 0) setTimeout(nvPaid1, w); else nvPaid1(); }
function nvPaid1() { nvOp('navSink', {n: NV.sankN}).then(r => { if (!r) return; nvTake(r); const m = WL.me; if (nv3() && DECK3.sea.prize(r)) return; if (r.got | 0) { sfx('coin'); headSay(m, `${ic('coin', 2)} <b>+${r.got | 0}</b>`, {t: 2.4, cls: 'res'}); }   /* (4 Dec) 0 = the day's hunter limit (functions/naval.js NAV_DAY): nothing said */
    if (r.crate && r.crate.full) setTimeout(() => { if (window.invFull) invFull(); }, 1700);   /* (4 Dec) the backpack had no room: the crate floated away */
    else if (r.crate) setTimeout(() => { sfx('sea_chest'); headSay(WL.me, r.crate.wood ? `${window.matIcon ? matIcon('wood') : ''} <b>+${r.crate.wood}</b>` : `${nvImg(NV_PLATE, 2)} <b>+${r.crate.iron}</b>`, {t: 2.4, cls: 'res'}); }, 1700); }, e => { if (nv3()) DECK3.sea.prize({}); if (!/Not yet/.test(e.message)) wlSay(e.message, 'bad'); }); }

/* ---------- SUNK: your boat (one ball), or her (her hull gone) ---------- */
function nvSinkMeStart(kind) { if (NV.sinkMe) return; if (kind === 'ship' && window.bossFx && bossFx.sting) bossFx.sting('lose'); const B = OC.boat; NV.sinkMe = {t: 0, kind, x: B.x, y: B.y}; B.v = 0; B.av = 0; OC.tgt = null; OC.auto = null; sfx('sea_splash'); NV.kick = 1; }
function nvSinkMeTick(m, dt) { const S = NV.sinkMe; if (!S) return; S.t += dt; const B = OC.boat; if (B) { B.v = 0; B.av = 0; }
  S.st = (S.st || 0) - dt; if (S.st <= 0 && S.t < 1.2) { S.st = .12; seaStamp('ring', S.x + nvRnd(-12, 12), S.y + nvRnd(-6, 6), 0, 0, .5); if (Math.random() < .5) nvPart('chip', S.x, S.y, 3, nvRnd(-30, 30), nvRnd(-10, 10), .6, 30); }
  if (nv3() && B) { B.s3 = {sunk: Math.min(26, Math.pow(S.t, 1.6) * 4), heel: Math.min(.35, S.t * .12)}; if (Math.random() < dt * 14) { const p = nvOn(B, nvRnd(-18, 18), nvRnd(-44, 44), 0); DECK3.sea.splash(p[0], p[1], 4); } }   // (she fills, leans over and settles)
  if (S.t > (SEA3D ? 1.9 : 1.2) && !S.fade) { S.fade = true; const xf = $('#xfade'); xf.classList.add('on'); setTimeout(() => { nvWake(m, S); setTimeout(() => xf.classList.remove('on'), 80); }, 280); } }
function nvWake(m, S) { NV.sinkMe = null; if (NV.kind && NV.sunk > 0 && !NV.paid) nvPaid(); if (OC.boat) OC.boat.s3 = null; if (nv3()) DECK3.sea.clear(); nrSend(); NV.deck = null; nvClear(); NV.kind = null; if (m.loc !== SEA) return;
  OC.sail = false; OC.hop = OC.dock = null; OC.tgt = null; OC.auto = null; seaMoorBoat(0, OC.mine); if (S.kind === 'ship' && PQ.ship) seaMoorBoat(PQ.moor.cove, PQ.ship); OC.boat = OC.mine;   // your boat back at the ship's gangway; her back at her berth
  m.x = SEH.spawn[0]; m.y = SEH.spawn[1]; m.dir = 'front'; m.path = []; m.todo = null; m.walk = false; OC.camOk = false; OC.daze = 2.4; OC.lp = null; NV.next = performance.now() + nvRnd(NF.spawn[0], NF.spawn[1]) * 1000; netMove(); }

/* ---------- the little things: smoke (drifting with the wind), splinters, spray, fire, the muzzle flash ---------- */
function nvFx(dt) { const W = NV.wind;
  for (let i = NV.smoke.length - 1; i >= 0; i--) { const p = NV.smoke[i]; p.t += dt; if (p.t >= p.l) { NV.smoke[i] = NV.smoke[NV.smoke.length - 1]; NV.smoke.pop(); continue; } p.x += (p.vx + W.x * Math.min(1, p.t * 1.5)) * dt; p.y += (p.vy + W.y * Math.min(1, p.t * 1.5)) * dt; p.vx *= 1 - dt * 1.6; p.vy *= 1 - dt * 1.6; p.z += dt * (p.dk ? 14 : 9); p.r += dt * (p.dk ? 3.6 : 3); }
  for (let i = NV.parts.length - 1; i >= 0; i--) { const p = NV.parts[i]; p.t += dt; if (p.t >= p.l) { NV.parts[i] = NV.parts[NV.parts.length - 1]; NV.parts.pop(); continue; } p.x += p.vx * dt; p.y += p.vy * dt;
    if (p.k === 'plank') { p.z = Math.max(0, p.z + p.vz * dt); p.vz -= 160 * dt; if (!p.z) { p.vz = 0; p.vx *= 1 - dt * 1.5; p.vy *= 1 - dt * 1.5; p.x += W.x * .2 * dt; } continue; }
    if (p.k === 'fire') { p.z += p.vz * dt; continue; }
    if (p.k === 'flash' || p.k === 'col' || p.k === 'glow' || p.k === 'rip') continue;
    p.z += p.vz * dt; p.vz -= 160 * dt; if (p.z < 0) p.t = p.l; } }

/* ---------- in the scene (sea.js seaExtra): the marks and your aim on the water, the hunters, the balls; the smoke and sparks on top ---------- */
function nvSmPat(col, k) { const P = NV.smP || (NV.smP = {}), key = col + k; if (P[key]) return P[key]; const c = mk(4, 4), x = c.getContext('2d'); x.fillStyle = col;
  for (let y = 0; y < 4; y++) for (let i = 0; i < 4; i++) if (k === 1 ? !((i + y) & 1) : !(i & 1) && !(y & 1)) x.fillRect(i, y, 1, 1);
  return P[key] = lx.createPattern(c, 'repeat'); }
const NV_SMC = ['#f4f4f8', '#c8ccd8', '#8e94aa'], NV_SMD = ['#5e5a66', '#45414e', '#2e2b36'], NV_FIRE = ['#fff2a8', '#ffb43a', '#e8501e', '#8a2414'];
const NV_SINKD = [14, 12, 10, 8, 6, 4, 3, 2, 1];   // (a sinking hull: how much of each row under the waterline still shows, of 16)
function navObjs(out, m, dt, t) { if (nv3()) { const Q = DECK3.sea; Q.foes(out, m, dt, t); Q.tick(m, dt, t); Q.aim(out, t); return; }   // (in blocks: w3ship.js)
  if (!NV.marks.length && !NV.foes.length && !NV.balls.length && !NV.smoke.length && !NV.parts.length && !NV.aim) return;
  if (NV.marks.length || NV.aim) out.push({img: SEA_BLANK, x: 0, y: 0, base: 1e9 - 1, after() {   // (over the ships: his marks land ON her deck, and your arcs start at her rail)
 const t0 = performance.now();
    for (const M of NV.marks) { const u = M.t / M.T, hv = M.kind === 'heavy', r = Math.round((hv ? 4 : 3) + (hv ? 9 : 7) * (1 - u)), on = u > .7 ? Math.floor(t / 70) % 2 : Math.floor(t / 160) % 2, x = X(M.x), y = Y(M.y), col = M.kind === 'chain' ? '#ffd25e' : '#ff4a3a';   // HIS SPLASH MARKS: a ring closing in, quicker blink at the end
      lx.fillStyle = on ? '#ffffff' : col; for (let k = 0; k < 12; k++) { const a = k / 12 * TAU2; lx.fillRect(Math.round(x + Math.cos(a) * r), Math.round(y + Math.sin(a) * r * .55), 1, 1); } lx.fillStyle = col; lx.fillRect(x, y, 1, 1); if (hv) { lx.fillRect(x - 2, y, 5, 1); lx.fillRect(x, y - 1, 1, 3); } }
    const A = NV.aim; if (A) { const ready = NV.reload <= 0, B = PQ.ship;   // YOUR AIM: dots marching out along each ball's flight, a ring where it comes down; red where it meets him
      if (A.ring && B) { lx.globalAlpha = .28; lx.fillStyle = '#ffffff'; const R = NF.ballV * NF.ballT; for (let k = 0; k < 64; k++) { const a = k / 64 * TAU2 + t * .0002; lx.fillRect(X(B.x + Math.cos(a) * R), Y(B.y + Math.sin(a) * R * .55), 1, 1); } }
      const ph = Math.floor(t / 70) % 4, held = !!NV.hold;
      if (B) for (const P of A.paths) { const q = nvBall(A.sd, P.j, NV.th || 0), L = Math.hypot(q.ux, q.uy) || 1; aimBarrel(X(q.p[0]), Y(q.p[1] - q.p[2]), q.ux / L, q.uy / L); }   // (the barrels turn with the aim)
      if (held && B && A.paths.length) { const j = A.paths[0].j, fan = []; for (let n = 0; n <= 20; n++) { const th = -AIM_ARC + 2 * AIM_ARC * n / 20, q = nvBall(A.sd, j, th); fan.push([X(q.p[0] + q.vx * NF.ballT), Y(q.p[1] + q.vy * NF.ballT)]); } const q0 = nvBall(A.sd, j, 0); aimFan(fan, t, [X(q0.p[0]), Y(q0.p[1] - q0.p[2])]); }
      for (const P of A.paths) { const hot = P.hit >= 0; lx.globalAlpha = ready ? (hot ? 1 : .75) : .4; lx.fillStyle = hot ? '#ff5a3a' : ready ? '#ffffff' : '#9fb4d4';
        const col = lx.fillStyle, al = lx.globalAlpha, end = hot ? P.hit : P.pts.length - 1;
        lx.globalAlpha = held || hot ? 1 : .85; aimPath(P.pts.map(q => [X(q[0]), Y(q[1] - q[2])]), col, held, t, 2, end); lx.globalAlpha = 1;   // (chunky dashes, a dark rim: they read on the water)
        const e = hot ? P.pts[P.hit] : P.pts[P.pts.length - 1], ex = X(e[0]), ey = Y(e[1]), mc = hot ? '#ff5a3a' : ready ? '#ffffff' : '#9fb4d4'; lx.globalAlpha = 1; const M = aimMark(ex, ey, mc, held, hot, t);
        if (held && P === A.paths[0]) { const q = nvBall(A.sd, P.j, NV.th || 0); aimChev(M[0], M[1], -q.uy, q.ux, mc, t, M[2]); } }
      lx.globalAlpha = 1; }
    NV.drawMs = (NV.drawMs || 0) + performance.now() - t0; }});
  if (NV.artOk) for (const H of NV.foes) { const K = NK[H.kind];
    if (typeof seaHullWater === 'function' && !H.sink && !(H.fog > 0)) { const ai0 = nvAngle(H, 32), k0 = H.hp / H.hp0, im0 = nvFrame(K.st, k0 < .25 ? 2 : k0 < .6 ? 1 : 0, ai0, null, false);   // (3 Dec, his call: the foam where her hull meets the sea and the curl at her bow, sea.js seaHullWater; gone once she sinks)
      if (im0) { const S0 = STACK[K.st], h0 = Math.round(S0.s * .55); seaHullWater(out, H, t, {im: im0, ox: im0.width >> 1, cy: im0.height - 2 - Math.round(h0 / 2), bob: Math.round(Math.sin(t * .0026 + H.ph) * .8), p: 0, dir: 1, ai: ai0}); } }
    out.push({img: SEA_BLANK, x: 0, y: 0, base: H.y - .3, after() { const t0 = performance.now(), ai = nvAngle(H, 32), k = H.hp / H.hp0, row = H.sink || k < .25 ? 2 : k < .6 ? 1 : 0;
      const fogA = H.fog > 0 ? clamp(1 - H.fog / NF.fog, 0, 1) : 1, sil = H.fog > .6 ? nvFrame(K.st, 0, ai, NV_FOG) : null, im = sil || nvFrame(K.st, row, ai, null, H.fog <= 0); if (!im) return;   // (still in the fog and not baked yet: not drawn, never made mid-frame)
      const S = STACK[K.st], h = Math.round(S.s * .55), bob = Math.round(Math.sin(t * .0026 + H.ph) * .8), sk = H.sink ? ease(Math.min(1, H.sink.t / 4.2)) : 0,
        list = H.sink ? H.sink.sd * (.06 + .3 * ease(Math.min(1, H.sink.t / 3))) : k < .25 ? .045 : 0, cx = XP(H.x), cy = YP(H.y), oy = -(im.height - 2 - Math.round(h / 2)) - bob + Math.round(sk * K.deep);
      lx.save(); if (sk > 0) { const wl = cy + Math.round(h / 2) - 2; lx.beginPath(); lx.rect(cx - im.width, cy - im.height - 20, im.width * 2, wl - (cy - im.height - 20));   // SINKING: what has gone under the waterline is not drawn
        if (typeof seaDitherRows === 'function') seaDitherRows(cx - im.width, im.width * 2, wl, NV_SINKD); lx.clip(); }   //  (QA, 2 Dec: and it goes under in dithered steps, not on one hard line across her hull)
      lx.globalAlpha = sil ? .9 * fogA : (H.fog > 0 ? fogA : 1) * (H.sink && H.sink.t > 3.8 ? Math.max(0, 1 - (H.sink.t - 3.8) / .8) : 1);
      if (list) { lx.translate(cx, cy); lx.rotate(list); lx.drawImage(im, -(im.width >> 1), oy); if (H.flash > 0) { lx.globalCompositeOperation = 'lighter'; lx.globalAlpha *= .55; lx.drawImage(im, -(im.width >> 1), oy); } }
      else { lx.drawImage(im, cx - (im.width >> 1), cy + oy); if (H.flash > 0) { lx.globalCompositeOperation = 'lighter'; lx.globalAlpha *= .55; lx.drawImage(im, cx - (im.width >> 1), cy + oy); } }
      lx.restore(); lx.globalAlpha = 1; NV.drawMs = (NV.drawMs || 0) + performance.now() - t0; }});
  }
  for (const b of NV.balls) out.push({img: SEA_BLANK, x: 0, y: 0, base: b.y + .5, after() { const x = X(b.x), y = Y(b.y); lx.globalAlpha = .35; lx.fillStyle = '#061430'; lx.fillRect(x - 1, y, 3, 1); lx.globalAlpha = 1; const zy = Y(b.y - b.z);
      if (b.chain) { const dx = Math.round(Math.cos(b.spin) * 3), dy = Math.round(Math.sin(b.spin) * 1.6); lx.fillStyle = '#5a5e7a'; for (let k = -2; k <= 2; k++) lx.fillRect(x + Math.round(dx * k / 3), zy + Math.round(dy * k / 3), 1, 1); lx.fillStyle = NV_K; lx.fillRect(x + dx - 1, zy + dy - 1, 2, 2); lx.fillRect(x - dx - 1, zy - dy - 1, 2, 2); return; }
      lx.fillStyle = NV_K; lx.fillRect(x - 1, zy - 1, 3, 3); lx.fillStyle = '#3a3a52'; lx.fillRect(x, zy, 1, 1); lx.fillStyle = '#8a8aa6'; lx.fillRect(x - 1, zy - 1, 1, 1); }});
  if (NV.smoke.length || NV.parts.length || NV.hits.length) out.push({img: SEA_BLANK, x: 0, y: 0, base: 1e9, after() { const t0 = performance.now();
    /* (QA, 2 Dec: the puffs were see-through grey squares stacked on each other, blocks over the sails) a puff is solid pixels now: whole while it is
       young, then a checker of itself, then one pixel in four, so it thins away in dithered steps (nvSmPat: six little patterns, made once) */
    const PM = NV.smPM || (NV.smPM = new DOMMatrix()); PM.e = -(cam.x & 3); PM.f = -(cam.y & 3);
    for (const p of NV.smoke) { const u = p.t / p.l, k = u < .3 ? 0 : u < .65 ? 1 : 2, r = Math.round(p.r), x = X(p.x), y = Y(p.y - p.z), col = (p.dk ? NV_SMD : NV_SMC)[k];
      if (k === 0) lx.fillStyle = col; else { const P = nvSmPat(col, k); if (P.setTransform) P.setTransform(PM); lx.fillStyle = P; }
      lx.fillRect(x - r, y - (r >> 1), r * 2, r); lx.fillRect(x - (r >> 1), y - r, r, r * 2); } lx.globalAlpha = 1;
    for (const p of NV.parts) { const x = X(p.x), y = Y(p.y - p.z), u = p.t / p.l;
      if (p.k === 'flash') { const f = p.t < p.l / 2; lx.fillStyle = f ? '#ffffff' : '#ffd25e'; lx.fillRect(x - 3, y - 1, 7, 3); lx.fillRect(x - 1, y - 3, 3, 7); lx.fillStyle = '#ff9a3a'; if (!f) { lx.fillRect(x - 4, y, 9, 1); lx.fillRect(x, y - 4, 1, 9); } }
      else if (p.k === 'col') { const hh = Math.round(p.vz * Math.sin(Math.PI * Math.min(1, u * 1.15))); if (hh < 1) continue; lx.globalAlpha = 1 - u * .5; lx.fillStyle = '#cfefff'; lx.fillRect(x - 2, y - hh, 5, hh); lx.fillStyle = '#ffffff'; lx.fillRect(x - 1, y - hh - 1, 3, hh); lx.globalAlpha = 1; }
      else if (p.k === 'fire') { lx.fillStyle = NV_FIRE[Math.min(3, Math.floor(u * 4))]; const s = u < .5 ? 2 : 1; lx.fillRect(x, y, s, s); }
      else if (p.k === 'glow') { lx.fillStyle = Math.floor(t / 60) % 2 ? '#ffd25e' : '#ff7a2a'; lx.fillRect(x - 1, y - 1, 2, 2); }
      else if (p.k === 'spark') { lx.fillStyle = u < .5 ? '#fff2a8' : '#ff9a3a'; lx.fillRect(x, y, 1, 1); }
      else if (p.k === 'plank') { lx.globalAlpha = Math.min(1, (1 - u) * 3); lx.fillStyle = '#2a1e16'; lx.fillRect(x - 2, y, 5, 2); lx.fillStyle = '#5a4430'; lx.fillRect(x - 2, y, 4, 1); lx.globalAlpha = 1; }
      else if (p.k === 'rip') { lx.globalAlpha = 1 - u; lx.fillStyle = '#ffd25e'; for (let i = 0; i < 6; i++) lx.fillRect(x - 6 + i * 2, y - Math.round(u * 10) + (i % 2) * 2, 1, 2); lx.globalAlpha = 1; }
      else { lx.fillStyle = p.k === 'chip' ? (p.l * 7 % 2 > 1 ? '#c88a4c' : '#5a3418') : '#f2feff'; lx.fillRect(x, y, p.k === 'chip' ? 2 : 1, 1); } }
    for (const q of NV.hits) { const u = q.t / .32, r = Math.round(3 + u * (q.big ? 9 : 6)), x = X(q.x), y = Y(q.y - q.z);   // THE HIT MARKER: four ticks flying out (gold on a raking hit)
      lx.fillStyle = q.big ? '#ffd25e' : '#ffffff'; for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { lx.fillRect(x + a * r, y + b * r, 1, 1); lx.fillRect(x + a * (r + 1), y + b * (r + 1), 1, 1); if (q.big) lx.fillRect(x + a * (r + 2), y + b * (r + 2), 1, 1); } }
    NV.drawMs = (NV.drawMs || 0) + performance.now() - t0; }}); }
// over everything: their health, and hers once she is hit
function navOver(m, t) {
  if (nv3()) { const hers = NV.foes.length && nvSailHer() && NV.hp < NF.myHp && !NV.sinkMe; if (!NV.foes.length || !(W3D.cur && W3D.cur.H)) return; for (const H of NV.foes) if (!H.sink && H.fog <= 0 && !H.leave) DECK3.sea.bar(H, (x, y) => nvBar(x, y, H.hp / H.hp0, '#e43b44', H)); if (hers) DECK3.sea.bar(PQ.ship, (x, y) => nvBar(x, y, NV.hp / NF.myHp, '#5fc46f', PQ.ship)); W3D.at(m.x, m.y); return; }
  for (const H of NV.foes) if (!H.sink && H.fog <= 0 && !H.leave) nvBar(H.x, H.y + NK[H.kind].bar, H.hp / H.hp0, '#e43b44', H);
  if (NV.foes.length && nvSailHer() && NV.hp < NF.myHp) nvBar(PQ.ship.x, PQ.ship.y + 50, NV.hp / NF.myHp, '#5fc46f', PQ.ship); }
function nvBar(wx, wy, k, col, key) { if (window.bossFx && bossFx.mini) { bossFx.mini(wx, wy, k, col, key); return; }   // (3 Dec: the shared chunky bar with its damage chip, bossfx.js)
  const w = 26, x = X(wx) - (w >> 1), y = Y(wy); lx.fillStyle = NV_K; lx.fillRect(x - 1, y - 1, w + 2, 5); lx.fillStyle = '#3a3052'; lx.fillRect(x, y, w, 3); lx.fillStyle = col; lx.fillRect(x, y, Math.max(0, Math.round(w * clamp(k, 0, 1))), 3); lx.fillStyle = '#ffffff55'; lx.fillRect(x, y, Math.max(0, Math.round(w * clamp(k, 0, 1))), 1); }

/* ---------- THE ROUND BUTTONS: fire (in her, refitted, under way or not: a gold ring fills round it as the guns reload), refit (on foot at her mooring, pq 7: one button height above the boat button) ---------- */
(() => {
  const f = rndBtn('navFire', 'cannon', 'Fire');
  f.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); if (!nvArmed() || NV.sinkMe || NV.hold) return; const sd = NV.aim ? NV.aim.sd : nvFireSide();
    NV.hold = {id: e.pointerId, x0: e.clientX, y0: e.clientY, th0: NV.th || 0, sd}; f.classList.add('aim'); try { f.setPointerCapture(e.pointerId); } catch (_) {} sfx('click'); });
  window.addEventListener('pointermove', e => { const G = NV.hold; if (!G || G.id !== e.pointerId || !PQ.ship || !NV.J) return; const gs = nvGunsOn(G.sd); if (!gs.length) return;
    const w = nvSwing(G.sd, gs[0]), proj = (e.clientX - G.x0) * w[0] + (e.clientY - G.y0) * w[1];   // (along the way the ring moves on the screen as it swings)
    NV.th = clamp(G.th0 + proj / AIM_DRAG * AIM_ARC, -AIM_ARC, AIM_ARC); }, true);
  const up = (e, cancel) => { const G = NV.hold; if (!G || G.id !== e.pointerId) return; f.classList.remove('aim'); if (!cancel) { if (NV.reload > 0) sfx('nope'); else nvBroadside(); } NV.hold = null; };
  window.addEventListener('pointerup', e => up(e, false), true); window.addEventListener('pointercancel', e => up(e, true), true);
  const r = rndBtn('navRefit', 'hammer', 'Refit'); r.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); nvOpen(); });
  const st = document.createElement('style'); st.textContent = '#phone.land #navRefit{bottom:calc(var(--abB,calc(var(--lb) + 14px)) + 92px)!important}'
    + '#navFire::after{content:"";position:absolute;inset:3px;border-radius:50%;background:conic-gradient(#ffd25e calc(var(--rl,1) * 360deg),rgba(26,20,48,.55) 0);-webkit-mask:radial-gradient(circle,transparent 60%,#000 62%);mask:radial-gradient(circle,transparent 60%,#000 62%);opacity:0;transition:opacity .15s;pointer-events:none}'
    + '#navFire.rl::after{opacity:1}#navFire.go::after{opacity:1;background:#fff2a8;transition:opacity .35s}#navFire.aim,#krFire.aim{transform:scale(1.12)}#navFire.rl img,#krFire.rl img{filter:brightness(.6)}';
  document.head.appendChild(st);
})();
function nvButtons(m) { const modal = !!NV_MODAL[0], ok = !modal && !OC.cut && !NV.sinkMe && !seaBusy() && !m.ko && !WL.fading;
  /* (23 Dec 2026) uikit.js gives a round button the lowest place that is free when it SHOWS: as a battle starts or ends she lets go of hers for a moment, so in a battle Fire is down beside the stick (the rod and the wheel are gone) and not up over the enemy */
  const ft = NV.foes.length > 0, nw = performance.now(); if (ft !== !!NV.ft) { NV.ft = ft; NV.ftT = nw + 260; }
  const f = $('#navFire'), fire = ok && nvArmed() && (nw > (NV.ftT || 0) || !!NV.hold); rndShow(f, fire);
  if (fire) { const rl = NV.reload > 0, v = rl ? (1 - NV.reload / NF.reload).toFixed(2) : '1'; if (f.dataset.rlb !== String(rl)) { f.dataset.rlb = String(rl); if (!rl) { f.classList.add('go'); setTimeout(() => f.classList.remove('go'), 140); } } if (f.classList.contains('rl') !== rl) f.classList.toggle('rl', rl); if (f.dataset.rl !== v) { f.dataset.rl = v; f.style.setProperty('--rl', v); } }
  let ref = false; if (ok && nvS() === 7 && PQ.ship && !OC.sail && !(typeof FISH !== 'undefined' && FISH.on)) { const q = OC.moors[PQ.ship.at]; ref = !!q && Math.hypot(m.x - q.foot[0], m.y - q.foot[1]) < 26; } const rb = $('#navRefit'); rndShow(rb, ref); if (ref) { const j = $('#joy'); if (j && j.style.bottom) { const v = (parseFloat(j.style.bottom) + 23 + 92) + 'px'; if (rb.style.bottom !== v) rb.style.bottom = v; } } }   // (portrait: rndShow puts it at the stick's height; it goes one button higher. Landscape: the CSS below)
// (23 Dec 2026) the last of them was already going down as you left the sea (another page, the ride home): won all the same
function nvLeft() { if (window.DECK3 && DECK3.sea && DECK3.sea.left) DECK3.sea.left(); if (!NV.kind || !(NV.sunk > 0)) return; const paid = NV.paid; if (!paid) nvPaid(); NV.kind = null; nrSend(); nvClear(); }
setInterval(() => { const L = WL.me && WL.me.loc; if (scene !== scenes.town || L !== SEA) nvLeft(); if (scene !== scenes.town || L !== SEA) for (const id of ['#navFire', '#navRefit', '#navWheel', '#navFix']) { const b = $(id); if (b && b.classList.contains('on')) b.classList.remove('on'); }
  if (scene !== scenes.town || (L !== SEA && !(typeof AMETHYST !== 'undefined' && L === AMETHYST))) { const b = $('#navLoot'); if (b && b.classList.contains('on')) b.classList.remove('on'); } }, 400);

/* ---------- THE REFIT PANEL (the game's own panel, as the Blacksmith's counter wears it) ---------- */
(() => {
  const ref = $('#beerModal'), d = document.createElement('div'); d.className = 'modal big panel'; d.id = 'nvModal';
  d.innerHTML = `<div class="mhead"><b>REFIT</b><span class="wal">${ic('coin', 2, 'solo')}<span class="coinN">0</span></span><button class="btn" id="nvX">${ic('cross', 2, 'solo')}</button></div>
    <canvas id="nvPrev" width="296" height="230"></canvas><div id="nvParts"></div>`;
  ref.parentNode.insertBefore(d, ref);
  const st = document.createElement('style'); st.textContent = '#nvModal{bottom:auto}#nvPrev{display:block;margin:2px auto 6px;width:296px;max-width:100%;height:auto;image-rendering:pixelated;background:#1f4f8e;border:3px solid #1a1430;border-radius:4px}'
    + '#nvParts .jrod{display:flex;align-items:center;gap:10px;margin-top:6px}#nvParts .jt{flex:1;min-width:0}#nvParts .jimg{width:40px;height:40px;display:flex;align-items:center;justify-content:center}#nvParts .btn{flex:none;min-width:104px;display:flex;align-items:center;justify-content:center;gap:5px}'
    + '#phone.land #nvModal.on{display:grid;grid-template-columns:auto 1fr;column-gap:16px;align-items:start}#phone.land #nvModal .mhead{grid-column:1/-1}#phone.land #nvParts .btn{min-width:84px}';   // (23 Dec 2026: sideways she stands beside the list: under her there was no room left for it)
  document.head.appendChild(st); $('#nvX').onclick = () => { d.classList.remove('on'); sfx('close'); };
})();
function nvOpen() { if (nvS() !== 7) return; sfx('click'); document.querySelectorAll('.modal.on').forEach(q => q.classList.remove('on')); paintCoins(); nvUI(); nvPrev(); $('#nvModal').classList.add('on'); }
function nvPrev() { const c = $('#nvPrev'), x = c.getContext('2d'); if (nv3()) { DECK3.dress(); DECK3.shot(PQ.ship).then(s => { if (!s) return; x.clearRect(0, 0, c.width, c.height); x.imageSmoothingEnabled = false; x.drawImage(s, (c.width >> 1) - s.width, (c.height >> 1) - s.height, s.width * 2, s.height * 2); }).catch(() => {}); return; }   /* (in 3D: her own blocks, with what you have built in) */
  x.clearRect(0, 0, c.width, c.height); if (!PQ.ship || !IMG['stack/pq_ship']) { if (window.pqArt) pqArt(); return; } const ai = 12;   // side on
  NV.cur = PQ.ship; try { const hull = stackFrame('pq_ship', 0, ai), rig = NV_SF('pq_ship', 2, ai); if (!hull || !rig) return; const oy = c.height - hull.height + 2; x.drawImage(hull, 0, oy);
    if (nvRefit() && NV.st.g) { const g = NV.st.g; for (const sd of [-1, 1]) { const k = sd < 0 ? (g >= 1) + (g >= 3) : (g >= 2) + (g >= 4); if (!k) continue; const im = NV_SF('nv_guns', (sd < 0 ? 0 : 2) + k - 1, ai); if (im) x.drawImage(im, 0, oy + hull.height - im.height); } }
    x.drawImage(rig, 0, oy); } finally { NV.cur = null; } }
function nvUI() { const S = NV.st, wood = nvWood(), done = () => `<button class="btn" disabled>${ic('check', 2, 'solo') || 'Done'}</button>`, row = (img, name, n, btn) => `<div class="jrod"><div class="jimg">${img}</div><div class="jt"><b>${name}</b><div class="small">${n}</div></div>${btn}</div>`;
  $('#nvParts').innerHTML =
    row(ic('wood', 3, 'solo'), 'HULL', `${window.matIcon ? matIcon('wood') : ''} ${wood}`, S.h ? done() : `<button class="btn go" data-p="hull"${wood < NAV.hullWood ? ' disabled' : ''}>${window.matIcon ? matIcon('wood') : ''} ${NAV.hullWood}</button>`) +
    row(ic('iron', 3, 'solo'), 'IRON', `${nvImg(NV_PLATE, 2)} ${NV.iron}`, S.i ? done() : `<button class="btn go" data-p="iron"${!S.h || NV.iron < NAV.plates ? ' disabled' : ''}>${nvImg(NV_PLATE, 2)} ${NAV.plates}</button>`) +
    row(nvImg(NV_GUN, 3), 'CANNONS', `${S.g} / ${NAV.guns}`, S.g >= NAV.guns ? done() : `<button class="btn go" data-p="gun"${!S.h || coins < NAV.gunCoins ? ' disabled' : ''}>${ic('coin', 2)} ${nf(NAV.gunCoins)}</button>`);
  for (const b of $('#nvParts').querySelectorAll('button[data-p]')) b.onclick = () => nvBuy(b.dataset.p, b); }
async function nvBuy(part, b) { if (b.disabled) return; b.disabled = true; const was = nvS();
  try { const r = await nvOp('navPart', {part}); nvTake(r); if (!nvLab() && r.s != null) pqSet(r.s); NV.baked.ship = null; sfx('pq_knock'); setTimeout(() => sfx('pq_knock'), 160); setTimeout(() => sfx(part === 'gun' ? 'nv_load' : 'pq_knock'), 330);
    const B = PQ.ship; if (B) for (let i = 0; i < 3; i++) puffAt(B.x + nvRnd(-40, 40), B.y + nvRnd(-10, 6), 5);
    if (nvS() >= 8 && was < 8) { $('#nvModal').classList.remove('on'); sfx('pq_done'); setTimeout(() => itemGot('SHIP REFITTED', NV_GUN, '255,210,94'), 500); return; } }
  catch (e) { wlSay(e.message, 'bad'); }
  paintCoins(); nvUI(); nvPrev(); }

/* ---------- THE BLACKSMITH: iron plates (from pq 7), under the axe ---------- */
{ const hook = setInterval(() => { if (typeof smithUI !== 'function' || !$('#smithModal') || !$('#cryYes')) return; clearInterval(hook);
    const last = $('#axeYes') || $('#cryYes'); $('#smithSteel').insertAdjacentHTML('afterend', '<span id="nvIronHave"></span>'); last.insertAdjacentHTML('afterend', '<button class="btn" id="nvIronYes"></button>');
    const su = smithUI; smithUI = function () { su(); const on = nvS() >= 7, w = $('#nvIronYes'); w.style.display = $('#nvIronHave').style.display = on ? '' : 'none'; if (!on) return; $('#nvIronHave').innerHTML = nvImg(NV_PLATE, 2) + NV.iron;
      const gold = typeof GOLD !== 'undefined' ? GOLD.n : 0, b = $('#nvIronYes'), h = swapHtml(`${nf(NAV.ironGold)} ${goldImg(2)}<u></u>${nf(NAV.ironCoins)} ${ic('coin', 2)}`, nvImg(NV_PLATE, 2));
      b.disabled = gold < NAV.ironGold || coins < NAV.ironCoins; if (b.dataset.h !== h) { b.dataset.h = h; b.innerHTML = h; } };
    $('#nvIronYes').onclick = async () => { const b = $('#nvIronYes'); if (b.disabled) return; b.disabled = true; try { const r = await nvOp('navIron', {n: 1}); NV.iron = r.iron | 0; if (!nvLab() && typeof GOLD !== 'undefined' && r.gold != null) GOLD.n = r.gold | 0; sfx('anvil'); } catch (e) { wlSay(e.message, 'bad'); } paintCoins(); smithUI(); };
  }, 500); }

/* ================= REPAIR, HER DECK, THE BARRELS (2 Dec 2026) =================
   His ask: "how can i repair my ship after a battle? make it an option where i can walk around on the ship and repair parts that need repairing", and
   "barrels on islands also have wood in them so you can loot them and keep in your inventory to patch up the ship".
     DAMAGE THAT STAYS  NV.dm (the server's wallet.nav.dm): spots on her, by name. h0..h5 a hole in her side at the waterline (1, or 2 = a big one), f0..f5 a fire
                        smouldering on the deck over that hole, r0..r3 a broken rail, s0 / s1 a torn sail (main / fore; 1 or 2), g0..g3 a smashed cannon (it will not
                        fire). Where each one is: nrSlot (her own numbers, pirate.json ship.walk). A ball that lands on her in a fight makes one (or worsens one) near
                        where it hit, now and then (NR.odds; a heavy or raking ball more often, and it may set the deck alight); after the fight the server is told
                        (navDmg) and keeps what it allows. Every spot takes NR.hp off her full hull (never under NR.min): the next fight starts with less. Holes and torn
                        sails slow her (nrSlowK); a badly holed ship lists (nrList) and her fires smoke. You see all of it from outside: holes on her side, gaps in her
                        rail, a tear in a sail, a black scorch where a gun was, flames.
     HER DECK           at her wheel, stopped or slow, with no fight on: the round WHEEL button (one button above the action spot). You let go of the wheel; she
                        drifts to a stop and comes round to lie SIDE-ON to you (bow to the left or right, whichever is nearer and clear of land: nrCanLeave), and stays
                        so while you are off the wheel. You walk her deck (the stick, or a tap) in her own numbers (across, along: nvLocal / nvOn), on her main deck,
                        up the stairs to the castle, onto the forecastle; masts, the wheel, barrels, the crate, the rope and the cannons are solid (nrWalk). You are
                        drawn between the far and the near half of her (her rig and wheel sort between), her near bulwark over your feet. Walk back to the wheel
                        (or press the wheel button there) and she is yours to sail again.
     REPAIR             walk up to a spot: the round hammer button (a bucket for a fire). A short job (NR.fixT s: hammering and chips; sparks at a cannon; a bucket
                        thrown on a fire), the server takes the materials (navFix, NR.cost) and the spot is gone, from the deck and from her picture. A fire must be
                        out before the hole under it can be mended.
     BARRELS            NB.list: barrels (and the camp's crates) on the islands. Walk up: the round crowbar button breaks one open (staves fly), NB.wood wood (and
                        sometimes an iron plate or a few coins): navLoot. It lies broken until it has filled again (NB.gap, per player, the server's clock).
   THE LAB (the Sea menu): "Naval: damaged ship", "Naval: barrels refilled". */
const NR = {cost: {h: {wood: 4}, r: {wood: 3}, s: {coins: 150}, g: {iron: 1}, f: {}}, hp: {h: 14, r: 8, s: 10, g: 6, f: 8}, min: 100, cap: {sloop: 4, pair: 5, brig: 6}, per: 8,
  odds: .4, walk: 46, near: 12, fixT: 1.5, view: 300, leaveV: 30, turnT: 1.1};   // shown / stood in for only: functions/naval.js FIX is what counts (cost per step for holes and sails)
const NR_KEY = /^(h[0-5]|r[0-3]|s[01]|g[0-3]|f[0-5])$/;
const NR_HOLE = SEA3D ? [-11, -1, 9] : [-20, 4, 38], NR_RAIL = SEA3D ? [-28, 26] : [-8, 64];   // along her (from her middle, + to the bow): the holes (and fires), the rails; each both sides (even = her -x side)
let NRW = null;
const nrW = () => nv3() ? DECK3.W : NRW || (typeof PQ !== 'undefined' && PQ.J && PQ.J.ship && PQ.J.ship.walk ? (NRW = Object.assign({S: PQ.J.ship}, PQ.J.ship.walk)) : null);
const nrAny = () => { for (const k in NV.dm) return true; return false; };
NV.pt = (() => { try { return JSON.parse(localStorage.getItem('m2_nv_pt') || '{}') || {}; } catch (e) { return {}; } })();   // (3 Dec) the spots she was mended at: a patch shows there (this phone's memory; looks only)
const nrPtSave = () => { try { localStorage.setItem('m2_nv_pt', JSON.stringify(NV.pt)); } catch (e) {} };
const nrSev = k => (k[0] === 'h' || k[0] === 's') ? Math.max(1, NV.dm[k] | 0) : 1;
const nrD = (ax, al) => nv3() ? Math.hypot(ax, al) * 1.55 : Math.hypot(ax * .55, al);   // how far on her deck, in the old deck's pixels (what "near" was measured in)
function nrHw(al) { if (nv3()) return DECK3.hw(al); const W = nrW(); if (!W) return -1; const i = Math.round(al) - W.y0; return i < 0 || i >= W.hwt.length ? -1 : W.hwt[i]; }
// how high her deck is here: the castle, the forecastle, the stairs (one step a voxel), the main deck
// (8 Dec, his note: the stairs were "buggy": make them wider) the stairs walk wider than they are drawn: from 4 in from them out to her side (nrStA), no ledge to stick on
const nrStA = (W, a) => a >= W.stairs[0] - 4;
function nrZ(ax, al) { if (nv3()) return DECK3.floor(ax, al); const W = nrW(), S = W.S, st = W.stairs, a = Math.abs(ax); if (al <= W.qd) return S.qdeck; if (al >= W.fc) return S.fdeck;
  if (al < st[3] && nrStA(W, a)) return clamp(Math.round(S.qdeck + W.qd - al), S.deck + 1, S.qdeck); return S.deck; }
// may feet be here? (inside her bulwarks, not in anything that stands on her deck)
function nrWalk(ax, al) { if (nv3()) return DECK3.walk(ax, al); const W = nrW(); if (!W) return false; const hw = nrHw(al), a = Math.abs(ax); if (hw < 0 || al < W.y0 + 4 || a > hw - 5) return false;
  for (const m of W.masts) if (a <= W.mr + 1.5 && Math.abs(al - m) <= W.mr + 1.5) return false;
  if (a <= 9 && al >= W.wheel[0] - 3 && al <= W.wheel[1] + 1) return false;   // the wheel and its pedestal
  if (Math.abs(a - W.lantern[0]) <= 2.5 && Math.abs(al - W.lantern[1]) <= 2.5) return false;
  for (const b of W.barrels) { const sb = b[1] < W.stairs[3] + 8 && nrStA(W, Math.abs(b[0]));   // (8 Dec) a barrel by the stairs: only as big as it is drawn, so the way down is never shut; one under the steps (not seen) is not there
    if (sb && b[1] < W.stairs[3]) continue; if (Math.hypot(ax - b[0], al - b[1]) < (sb ? W.br - .5 : W.br + 1.5)) return false; }
  const box = (q, p) => ax >= q[0] - p && ax <= q[1] + p && al >= q[2] - p && al <= q[3] + p; if (box(W.crate, 1.5) || box(W.rope, 1)) return false;
  if (NV.J && nvRefit()) for (let i = 0; i < NV.st.g; i++) { const G = NV.J.guns.at[i >> 1], s = i % 2 ? 1 : -1; if (ax * s > 0 && Math.abs(al - G.y) <= 8 && a >= hw - 18) return false; }   // her cannons on their carriages
  return true; }
// a damage spot: its side, along her, where you stand to mend it (ax, al), where it is on her (mx: out at her side; z: her deck there)
function nrSlot(k) { const c = k[0], i = +k[1], W = nrW(); if (!W) return null; if (nv3()) return DECK3.slot(k);
  if (c === 'h' || c === 'f' || c === 'r') { const s = i % 2 ? 1 : -1, al = (c === 'r' ? NR_RAIL : NR_HOLE)[i >> 1]; if (al == null) return null; const hw = nrHw(al); return {c, s, al, ax: s * (hw - 9), mx: s * hw, z: nrZ(0, al)}; }
  if (c === 's') { const m = W.masts[i]; return m == null ? null : {c, s: 0, al: m + 10, ax: 0, mx: 0, z: nrZ(0, m), mast: m}; }
  if (c === 'g') { const G = NV.J && NV.J.guns.at[i >> 1]; if (!G) return null; const s = i % 2 ? 1 : -1, hw = nrHw(G.y); return {c, s, al: G.y, ax: s * (hw - 21), mx: s * (hw - 6), gz: G.z, z: nrZ(0, G.y)}; }
  return null; }
function nrMax() { let n = 0; for (const k in NV.dm) n += (NR.hp[k[0]] || 0) * nrSev(k); return Math.max(NR.min, NF.myHp - n); }
function nrSlowK() { let h = 0, s = 0; for (const k in NV.dm) { if (k[0] === 'h') h += NV.dm[k] | 0; else if (k[0] === 's') s += NV.dm[k] | 0; } return Math.max(.6, 1 - .05 * h - .07 * s); }
// badly holed she lists to the side with more holes (a turn of her picture round her waterline; only where it shows: that side to the left or right of the screen)
function nrList() { let p = 0, q = 0; for (const k in NV.dm) if (k[0] === 'h') { if (+k[1] % 2) q += NV.dm[k] | 0; else p += NV.dm[k] | 0; } const n = p + q; if (n < 3 || !PQ.ship) return 0;
  const s = q > p ? 1 : -1; return (n >= 5 ? .045 : .025) * s * Math.sin(nrSnap(PQ.ship).a); }
// the same clamp as the server's (functions/naval.js clampDmg)
function nrClamp(dm, want, left, guns) { const ord = k => 'hrsgf'.indexOf(k[0]);
  for (const k of Object.keys(want || {}).filter(k => NR_KEY.test(k)).sort((a, b) => ord(a) - ord(b) || (a < b ? -1 : 1))) { if (left <= 0) break; if (k[0] === 'g' && +k[1] >= guns) continue; if (k[0] === 'f' && !dm['h' + k[1]]) continue;
    const top = k[0] === 'h' || k[0] === 's' ? 2 : 1, v = Math.min(top, Math.max(0, want[k] | 0)), was = dm[k] | 0; if (v <= was) continue; const inc = Math.min(v - was, left); dm[k] = was + inc; left -= inc; }
  return dm; }

/* ---------- a ball lands on her: now and then a spot near where it hit (or a worse one) ---------- */
function nrHit(B, b, rake) { if (nvS() < 8 || !nrW() || NV.dmN >= (NR.cap[NV.kind] || 4)) return; if (Math.random() > (b.heavy || rake ? .65 : NR.odds)) return;
  const L = nvLocal(B, b.x, b.y), sd = L[0] >= 0 ? 1 : 0, al = L[1], near = arr => { let bi = 0; arr.forEach((v, i) => { if (Math.abs(v - al) < Math.abs(arr[bi] - al)) bi = i; }); return bi; };
  let k; if (b.chain) k = 's' + near(nrW().masts);
  else { const r = Math.random(), gj = NV.J.guns.at.findIndex(G => Math.abs(G.y - al) < 20), gi = gj >= 0 ? 2 * gj + sd : -1;
    k = gi >= 0 && gi < NV.st.g && r < .25 ? 'g' + gi : r < .45 ? 'r' + (2 * near(NR_RAIL) + sd) : 'h' + (2 * near(NR_HOLE) + sd); }
  const top = k[0] === 'h' || k[0] === 's' ? 2 : 1, was = NV.dm[k] | 0; if (was < top) { NV.dm[k] = was + 1; NV.dmN++; NV.dmNew = true; if (NV.pt[k]) { delete NV.pt[k]; nrPtSave(); } }
  if (k[0] === 'h' && (b.heavy || rake) && !NV.dm['f' + k[1]] && NV.dmN < (NR.cap[NV.kind] || 4) && Math.random() < .5) { NV.dm['f' + k[1]] = 1; NV.dmN++; NV.dmNew = true; } }
// the fight is over (won, run from, or she went down): the server is told where she was hit, and says what stands
function nrSend() { if (!NV.dmNew) return; NV.dmNew = false; const want = Object.assign({}, NV.dm);
  nvOp('navDmg', {dm: want}).then(r => { if (r && r.dm && !nvFight()) NV.dm = Object.assign({}, r.dm); }, () => {}); }

/* ---------- her damage, seen from outside (VES.blight.over: her hull is down, her rig not yet) ---------- */
// (3 Dec, his note: "the holes and the patches in the boat and fire needs to be rendered at the same 16 angle as the boat") her damage is placed with the heading
// her PICTURE is drawn at (sea.js seaDrawA: snapped to her 16), not her exact one, so it sits on the drawn planks and turns in the same steps as she does
const nrSnap = B => typeof seaDrawA === 'function' ? {x: B.x, y: B.y, a: seaDrawA(B)} : B;
function nrAt(B, P, bob, mx, al, z) { const p = nvOn(nrSnap(B), mx, al, z), x = XP(p[0]); return [x, YP(p[1]) - z - bob - seaPOff(P.ox + (x - XP(B.x)), P.im.width, P.p, P.dir)]; }
function nrDraw(B, bob, t) { if (nvS() < 8 || !(nrAny() || Object.keys(NV.pt).length) || !nrW()) return; const P = seaHull(B, t); if (!P) return; const W = nrW(), HZ = (W.S.holes && W.S.holes[0] && W.S.holes[0].z) || 8, rail = W.S.rail || 5, A = nrSnap(B).a, ca = Math.cos(A), fw = Math.max(.45, Math.abs(Math.cos(A)));   // (fw: her side seen side-on 1, bow- or stern-on narrow)
  for (const k in NV.dm) { const S = nrSlot(k); if (!S) continue; const sev = nrSev(k);
    if (S.c === 'h') {
      if (S.s * ca < .2) { const q = nrAt(B, P, bob, S.mx, S.al, HZ); nrHoleArt(Math.floor(q[0]), Math.floor(q[1]), sev, fw, +k[1], t); }   // THE HOLE in her side, the sea pouring in
      const d = nrAt(B, P, bob, S.ax, S.al, S.z), x = Math.floor(d[0]), y = Math.floor(d[1]);   // ON DECK: split planks, the sea spurting up through them
      lx.fillStyle = '#3e2418'; lx.fillRect(x - 6, y - 2, 13, 4); lx.fillStyle = '#0d0a1c'; lx.fillRect(x - 5, y - 1, 11, 2); lx.fillStyle = '#e8c078'; lx.fillRect(x - 7, y - 3, 2, 1); lx.fillRect(x + 6, y + 1, 2, 1);
      lx.fillStyle = '#7fc8e8'; lx.fillRect(x - 4, y, 9, 1);
      const n = sev > 1 ? 5 : 3, top = sev > 1 ? 15 : 10; for (let i = 0; i < n; i++) { const hh = Math.floor((t / 55 + i * 3.7) % top), dx = Math.round((i - (n - 1) / 2) * 2 + Math.sin(t / 300 + i) * 1); lx.fillStyle = hh > top * .6 ? '#ffffff' : '#cfefff'; lx.fillRect(x + dx, y - 2 - hh, 1, 3); if (hh > top * .7) { lx.fillStyle = '#ffffff'; lx.fillRect(x + dx - 1, y - 2 - hh, 3, 1); } } }
    else if (S.c === 'r') { const q = nrAt(B, P, bob, S.mx, S.al, S.z + rail), x = Math.floor(q[0]), y = Math.floor(q[1]);   // A GAP IN HER RAIL, splinters standing up at both ends, bits on the deck
      lx.fillStyle = '#b98a4a'; lx.fillRect(x - 5, y, 11, rail + 1); lx.fillStyle = '#8a5a2e'; lx.fillRect(x - 5, y + rail, 11, 1); lx.fillStyle = '#5a3418'; lx.fillRect(x - 6, y - 2, 1, rail + 3); lx.fillRect(x + 6, y, 1, rail + 1);
      lx.fillStyle = '#e8c078'; lx.fillRect(x - 5, y - 3, 1, 3); lx.fillRect(x - 4, y - 1, 1, 1); lx.fillRect(x + 5, y - 1, 1, 2); lx.fillStyle = '#5a3418'; lx.fillRect(x - 2, y + rail - 1, 3, 1); lx.fillRect(x + 2, y + rail - 2, 2, 1); }
    else if (S.c === 'g') { const q = nrAt(B, P, bob, S.mx, S.al, S.gz), x = Math.floor(q[0]), y = Math.floor(q[1]);   // A SMASHED CANNON: black scorch over it, the barrel split, an ember
      lx.globalAlpha = .85; lx.fillStyle = NV_K; lx.fillRect(x - 8, y - 1, 17, 4); lx.fillRect(x - 5, y - 3, 11, 8); lx.globalAlpha = 1; lx.fillStyle = '#5a5e7a'; lx.fillRect(x - 3, y - 4, 4, 1); lx.fillRect(x + 3, y + 2, 3, 1); lx.fillRect(x - 6, y + 1, 2, 1);
      lx.fillStyle = Math.floor(t / 160) % 2 ? '#ff9a3a' : '#e8501e'; lx.fillRect(x + 1, y, 2, 1); lx.fillRect(x - 2, y + 2, 1, 1); }
    else if (S.c === 'f') { const q = nrAt(B, P, bob, S.ax, S.al, S.z), x = Math.floor(q[0]), y = Math.floor(q[1]);   // A FIRE on her deck: its scorch, and its flames (drawn, so they never run short)
      lx.globalAlpha = .75; lx.fillStyle = '#1e1612'; lx.fillRect(x - 9, y - 2, 19, 5); lx.fillRect(x - 6, y - 3, 13, 7); lx.globalAlpha = 1;
      for (let i = -3; i <= 3; i++) { const hh = 3 + Math.floor((t / 65 + i * 2.7 + 9) % 6) + (3 - Math.abs(i)) * 2; for (let j = 0; j < hh; j++) { lx.fillStyle = NV_FIRE[Math.min(3, Math.floor(j / hh * 4))]; lx.fillRect(x + i * 2, y - j, 2, 1); } } } } 
  for (const k in NV.pt) { if (NV.dm[k]) continue; const S = nrSlot(k); if (!S) continue;   // (3 Dec) WHERE SHE WAS MENDED: nailed planks over the hole, a new length of rail
    if (S.c === 'h') { if (S.s * ca < .2) { const q = nrAt(B, P, bob, S.mx, S.al, HZ); nrPlanks(Math.floor(q[0]), Math.floor(q[1]), fw, 2); } const d = nrAt(B, P, bob, S.ax, S.al, S.z); nrPlanks(Math.floor(d[0]), Math.floor(d[1]), 1, 1); }
    else if (S.c === 'r') { const q = nrAt(B, P, bob, S.mx, S.al, S.z + rail), x = Math.floor(q[0]), y = Math.floor(q[1]), w = Math.max(5, Math.round(11 * fw)); lx.fillStyle = '#01032e'; lx.fillRect(x - (w >> 1) - 1, y - 1, w + 2, rail + 3); lx.fillStyle = '#d8a45e'; lx.fillRect(x - (w >> 1), y, w, rail + 1); lx.fillStyle = '#b07a3e'; lx.fillRect(x - (w >> 1), y + rail, w, 1); lx.fillStyle = '#3a3040'; lx.fillRect(x - (w >> 1) + 1, y + 1, 1, 1); lx.fillRect(x + (w >> 1) - 2, y + 1, 1, 1); } } }
// a torn sail: over the rig (the rig's own draw, nrBoatObjs)
function nrSails(B, P, bob, t) { const A = nrSnap(B).a, fs = Math.max(.35, Math.abs(Math.sin(A)));   // (fs: her sails face-on 1, edge-on narrow)
  for (const i of [0, 1]) { const sev = NV.dm['s' + i] | 0, pt = !sev && NV.pt['s' + i]; if (!sev && !pt) continue; const W = nrW(), m = W.masts[i], K = W.S.k || 1.6, zz = i ? [61, 96] : [67, 106];
    for (let n = 0; n < (sev || 1); n++) { const u = n ? -16 * K / 1.6 : 13 * K / 1.6, b = 8, mx = u * .883 - b * .469, al = m + u * .469 + b * .883, q = nrAt(B, P, bob, mx, al, zz[n]), x = Math.floor(q[0]), y = Math.floor(q[1]);
      if (sev) nrTear(x, y, sev, fs, i * 7 + n * 3, t); else nrSailPatch(x, y, fs); } } }
// (3 Dec, his note: the tears "read as black arrows stamped on the sails") A TORN HOLE in her canvas: an irregular dark gap, its edges frayed lighter, a flap
// of canvas hanging from it that stirs in the wind, threads; narrow when her sail is seen edge-on. Crisp, at her own pixel scale, her navy line round the flap
const nrRnd = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };
function nrTear(x, y, sev, fs, seed, t) { const rx = Math.max(1, Math.round((sev > 1 ? 6 : 4) * fs)), ry = sev > 1 ? 6 : 4, fl = Math.floor(t / 180) % 2;
  for (let j = -ry; j <= ry; j++) { const e = Math.sqrt(Math.max(0, 1 - (j / (ry + .5)) ** 2)), w = Math.max(0, Math.round(rx * e + (nrRnd(seed, j) - .5) * 2)), o = Math.round((nrRnd(seed + 9, j) - .5) * 2);
    if (w <= 0) continue; const x0 = x - w + o, x1 = x + w + o;
    lx.fillStyle = '#d9ccae'; lx.fillRect(x0 - 1, y + j, 1, 1); lx.fillRect(x1 + 1, y + j, 1, 1);   // (its frayed edge: torn canvas, lighter)
    if (nrRnd(seed + 3, j) > .6) { lx.fillStyle = '#fbf6e8'; lx.fillRect(x0 - 2, y + j, 1, 1); }
    lx.fillStyle = j === -ry || j === ry ? '#2a2236' : '#120e1c'; lx.fillRect(x0, y + j, x1 - x0 + 1, 1); }   // (the gap: dark, the sky behind her sail)
  const fx = x + Math.round(rx * .4), fy = y - ry + 1, L = sev > 1 ? 5 : 3, sw = fl ? 1 : 0;   // (a flap of canvas hanging from the top of the tear)
  lx.fillStyle = '#01032e'; lx.fillRect(fx - 1 + sw, fy, Math.max(2, Math.round(3 * fs)) + 2, L + 1);
  lx.fillStyle = '#e8dcc0'; lx.fillRect(fx + sw, fy, Math.max(1, Math.round(3 * fs)), L); lx.fillStyle = '#c4b69a'; lx.fillRect(fx + sw, fy + L - 1, Math.max(1, Math.round(3 * fs)), 1);
  lx.fillStyle = '#d9ccae'; lx.fillRect(x - Math.round(rx * .6), y + ry + 1, 1, 2 + fl); if (sev > 1) lx.fillRect(x + Math.round(rx * .2), y + ry + 1, 1, 3 - fl); }   // (threads)
// a MENDED sail: a square of new cloth sewn over the tear, its stitches
function nrSailPatch(x, y, fs) { const w = Math.max(3, Math.round(9 * fs)), h = 8, x0 = x - (w >> 1), y0 = y - (h >> 1);
  lx.fillStyle = '#01032e'; lx.fillRect(x0 - 1, y0 - 1, w + 2, h + 2); lx.fillStyle = '#e6d6a8'; lx.fillRect(x0, y0, w, h); lx.fillStyle = '#cdbb8a'; lx.fillRect(x0, y0 + h - 2, w, 2);
  lx.fillStyle = '#6a5a4a'; for (let i = 0; i < w; i += 2) { lx.fillRect(x0 + i, y0 + 1, 1, 1); lx.fillRect(x0 + i, y0 + h - 2, 1, 1); } for (let j = 2; j < h - 2; j += 2) { lx.fillRect(x0 + 1, y0 + j, 1, 1); lx.fillRect(x0 + w - 2, y0 + j, 1, 1); } }
// A HOLE in her side: splintered, dark inside, the sea pouring in at its bottom; narrow as she turns bow- or stern-on (fw)
function nrHoleArt(x, y, sev, fw, seed, t) { const rx = Math.max(2, Math.round((sev > 1 ? 6 : 4) * fw)), ry = sev > 1 ? 4 : 3, ph = Math.floor(t / 90);
  for (let j = -ry; j <= ry; j++) { const e = Math.sqrt(Math.max(0, 1 - (j / (ry + .5)) ** 2)), w = Math.max(1, Math.round(rx * e + (nrRnd(seed, j) - .5) * 1.6)), x0 = x - w, x1 = x + w;
    lx.fillStyle = '#01032e'; lx.fillRect(x0 - 1, y + j, 1, 1); lx.fillRect(x1 + 1, y + j, 1, 1);
    lx.fillStyle = '#0d0a1c'; lx.fillRect(x0, y + j, x1 - x0 + 1, 1);
    if (j >= ry - 1) for (let i = x0; i <= x1; i++) { lx.fillStyle = (i + ph) % 4 ? '#7fc8e8' : '#ffffff'; lx.fillRect(i, y + j, 1, 1); } }   // (the sea, pouring in)
  lx.fillStyle = '#01032e'; lx.fillRect(x - rx, y - ry - 1, rx * 2 + 1, 1); lx.fillRect(x - rx, y + ry + 1, rx * 2 + 1, 1);
  lx.fillStyle = '#e8c078';   // (splinters standing out of its edge)
  for (let n = 0; n < 4 + sev; n++) { const a = nrRnd(seed + 5, n) * Math.PI * 2, px = Math.round(x + Math.cos(a) * (rx + 1)), py = Math.round(y + Math.sin(a) * (ry + 1)); lx.fillRect(px, py, 1, 1 + (nrRnd(seed, n + 7) > .5 ? 1 : 0)); } }
// MENDED planks nailed over where she was holed (n planks; fw: narrow as she turns away)
function nrPlanks(x, y, fw, n) { const w = Math.max(4, Math.round(13 * fw)), x0 = x - (w >> 1);
  for (let i = 0; i < n; i++) { const yy = y - 3 + i * 3 - (n > 1 ? 1 : -1); lx.fillStyle = '#01032e'; lx.fillRect(x0 - 1, yy - 1, w + 2, 4); lx.fillStyle = i % 2 ? '#c99a5a' : '#d8ac68'; lx.fillRect(x0, yy, w, 2); lx.fillStyle = '#a8763e'; lx.fillRect(x0, yy + 1, w, 1);
    lx.fillStyle = '#3a3040'; lx.fillRect(x0 + 1, yy, 1, 1); lx.fillRect(x0 + w - 2, yy, 1, 1); } }
// smoke and flame from her spots, a ring where the sea pours in (a few a second, only near you)
function nrFx(dt, m) { const B = PQ.ship; if (!B || nvS() < 8 || !nrAny() || !nrW() || Math.hypot(B.x - m.x, B.y - m.y) > 600) return; NV.nrT = (NV.nrT || 0) - dt; if (NV.nrT > 0) return; NV.nrT = .12; NV.nrN = (NV.nrN || 0) + 1;
  for (const k in NV.dm) { const S = nrSlot(k); if (!S) continue;
    if (S.c === 'f') { const p = nvOn(B, S.fx == null ? S.ax : S.fx, S.al, S.z); if (S.fx != null) DECK3.sea.blaze(p[0], p[1], p[2] + 1); else if (NV.nrN % 2) nvFire(p[0], p[1], p[2] + 1); if (NV.nrN % 3 === 0) nvSmoke(p[0], p[1], p[2] + 5, 0, -.2, 1, true); }
    else if (S.c === 'g' && NV.nrN % 5 === 0) { const p = nvOn(B, S.mx, S.al, S.gz); nvSmoke(p[0], p[1], p[2] + 2, 0, -.2, 1, true); }
    else if (S.c === 'h' && NV.nrN % 12 === 0 && B === OC.boat) { const p = nvOn(B, S.mx + S.s * 3, S.al, 0); seaStamp('ring', p[0], p[1], 0, 0, .55); } } }

/* ---------- HER DECK ---------- */
// (3D: badly holed she leans to the side with more holes, all the time)
function nrLean() { let p = 0, q = 0; for (const k in NV.dm) if (k[0] === 'h') { if (+k[1] % 2) q += NV.dm[k] | 0; else p += NV.dm[k] | 0; } const n = p + q; return n < 3 ? 0 : (n >= 5 ? .07 : .045) * (q > p ? 1 : -1); }
const nrHeads = B => Math.cos(B.a) >= 0 ? [0, Math.PI] : [Math.PI, 0];
function nrTurnOk(B, a) { const V = VES.blight; if (Math.abs(angd(a, B.a)) < .02) return true; for (let k = 1; k <= 6; k++) if (seaBoatHits(B.x, B.y, B.a + angd(a, B.a) * k / 6, V)) return false; return true; }
function nrCanLeave() { const B = PQ.ship; if (!B || !nvSailHer() || NV.deck || nvS() < 7 || !nrW() || Math.abs(B.v) > NR.leaveV || NV.foes.length || NV.balls.length || NV.sinkMe || seaBusy() || OC.tgt) return null;
  if (nv3()) return B.a;   // (in 3D you see her deck whichever way she lies: she stays as she is)
  for (const a of nrHeads(B)) if (nrTurnOk(B, a)) return a; return null; }
function nrLeave() { const a = nrCanLeave(); if (a == null) return; const B = PQ.ship; sfx('pq_creak'); sfx('sea_hop'); OC.tgt = null; OC.auto = null; B.av = 0;
  NV.deck = {ax: 0, al: nrW().S.wheel, a0: B.a, a1: a, t: 0, arm: false, path: null, walk: false, fix: null, stuck: 0, rp: null}; }
function nrTake() { const m = WL.me, B = PQ.ship; NV.deck = null; if (!B) return; m.x = B.x; m.y = B.y; m.walk = false; sfx('pq_creak'); netMove(); }
function nrStep(m, dt) { const D = NV.deck, B = PQ.ship, V = VES.blight; if (!B || !nrW()) { NV.deck = null; return; }
  // her: she lets her way go, comes round to lie side-on, and rides the swell where she is (seaHull bobs her)
  D.t += dt; const e = ease(Math.min(1, D.t / NR.turnT)), na = D.a0 + angd(D.a1, D.a0) * e; if (Math.abs(angd(na, B.a)) > 1e-4) seaTurn(B, V, angd(na, B.a));
  B.av = 0; B.v *= Math.exp(-dt * 2.2); if (Math.abs(B.v) < .5) B.v = 0;
  if (!(window.seaUnstick && seaUnstick(B, V, dt)) && B.v) { const nx = B.x + Math.cos(B.a) * B.v * dt, ny = B.y + Math.sin(B.a) * B.v * dt; if (seaSlide(B, V, nx - B.x, ny - B.y) < .3) B.v *= .5; }
  seaTrail(B, dt);
  if (nv3()) { nrStep3(m, dt); return; }
  // you
  let mv = null, sp = NR.walk; D.walk = false;
  if (D.t >= NR.turnT && !D.fix) { if (JOY.on && JOY.m > .18 && !aimHeld()) { const l = Math.hypot(JOY.x, JOY.y) || 1; mv = [JOY.x / l, JOY.y / l]; sp *= Math.min(1, .35 + JOY.m); D.path = null; }
    else if (D.path) { const p = D.path[0], g = nvOn(B, D.ax, D.al), t2 = nvOn(B, p[0], p[1]), dx = t2[0] - g[0], dy = t2[1] - g[1], d = Math.hypot(dx, dy);
      if (d < 1) { D.ax = p[0]; D.al = p[1]; D.path.shift(); if (!D.path.length) D.path = null; } else { mv = [dx / d, dy / d]; sp = Math.min(sp, d / Math.max(dt, 1e-3)); } } }
  if (mv) { const g = nvOn(B, D.ax, D.al), z0 = nrZ(D.ax, D.al), st = sp * dt;
    const go = (dx, dy) => { const L = nvLocal(B, g[0] + dx, g[1] + dy); if (!nrWalk(L[0], L[1]) || Math.abs(nrZ(L[0], L[1]) - z0) > 8) return false; D.ax = L[0]; D.al = L[1]; return true; };
    let ok = go(mv[0] * st, mv[1] * st) || (Math.abs(mv[0]) > .25 && go(Math.sign(mv[0]) * st, 0)) || (Math.abs(mv[1]) > .25 && go(0, Math.sign(mv[1]) * st));
    if (!ok) for (const r of D.sl < 0 ? [-.6, .6, -1.1, 1.1, -1.4, 1.4] : [.6, -.6, 1.1, -1.1, 1.4, -1.4]) { const c = Math.cos(r), s = Math.sin(r), k = Math.abs(r) > 1.2 ? .5 : .8;   // (8 Dec) still stuck (a barrel, a mast, the wheel, the edge of the stairs): slide round it, the same way as last time so you never shake
      if (go((mv[0] * c - mv[1] * s) * st * k, (mv[0] * s + mv[1] * c) * st * k)) { ok = true; D.sl = r; break; } }
    if (ok) { D.walk = true; m.dir = dirFrom(mv[0], mv[1]); D.stuck = 0; footstep(m, dt, 'wood'); } else if (D.path && (D.stuck += dt) > .35) D.path = null; }
  const g = nvOn(B, D.ax, D.al); m.x = g[0]; m.y = g[1]; m.walk = D.walk; m.path = []; m.todo = null;
  if (D.walk && (D.nt = (D.nt || 0) - dt) <= 0) { D.nt = .5; netMove(); }
  nrFixTick(dt);
  // back at the wheel: she is yours to sail again
  const dw = Math.hypot(D.ax * .55, D.al - nrW().S.wheel), pe = D.path && D.path[D.path.length - 1], past = pe && Math.hypot(pe[0] * .55, pe[1] - nrW().S.wheel) > 6;   // (8 Dec: past: a tap path only going by the wheel does not take her)
  if (dw > 14) D.arm = true; else if (D.arm && dw < 4 && !past && !D.fix && !NV.lock) nrTake(); }   // (NV.lock: kraken.js holds you on her deck for its fight)
// the same in 3D: the stick is turned the way the camera is, you go over the planks of her model (w3ship.js)
function nrStep3(m, dt) { const D = NV.deck; DECK3.tread(D, PQ.ship, m, dt, NR.walk, D.t >= NR.turnT && !D.fix);
  nrFixTick(dt); const W = nrW().S.wheel, dw = nrD(D.ax, D.al - W), pe = D.path && D.path[D.path.length - 1], past = pe && nrD(pe[0], pe[1] - W) > 6; if (dw > 14) D.arm = true; else if (D.arm && dw < 4 && !past && !D.fix && !NV.lock) nrTake(); }
// THE WAY ROUND her deck (a tap far off: down the stairs, round the masts): a grid of 3 x 3 of her own units, walkable or not and how high, made once
// (again when her cannons change); a breadth-first search from you to the nearest walkable cell to where you want, steps no higher than 8
function nrGrid() { const W = nrW(), C = 3, nx = 37, ny = Math.ceil(W.hwt.length / C), key = NV.st.g + '|' + (nvRefit() ? 1 : 0); if (W.grid && W.gk === key) return W;
  const g = new Uint8Array(nx * ny), z = new Int8Array(nx * ny); for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = -55 + i * C + 1.5, l = W.y0 + j * C + 1.5; g[j * nx + i] = nrWalk(a, l) ? 1 : 0; z[j * nx + i] = nrZ(a, l); }
  Object.assign(W, {grid: g, gz: z, gk: key, gnx: nx, gny: ny}); return W; }
function nrPath(ax0, al0, ax1, al1) { const W = nrGrid(), nx = W.gnx, ny = W.gny, g = W.grid, z = W.gz, C = 3, cell = (a, l) => [clamp(Math.floor((a + 55) / C), 0, nx - 1), clamp(Math.floor((l - W.y0) / C), 0, ny - 1)];
  const near = (a, l) => { const [i0, j0] = cell(a, l); for (let r = 0; r < 12; r++) for (let dj = -r; dj <= r; dj++) for (let di = -r; di <= r; di++) { if (Math.max(Math.abs(di), Math.abs(dj)) !== r) continue; const i = i0 + di, j = j0 + dj; if (i >= 0 && j >= 0 && i < nx && j < ny && g[j * nx + i]) return j * nx + i; } return -1; };
  const s0 = near(ax0, al0), t0 = near(ax1, al1); if (s0 < 0 || t0 < 0) return null; const from = new Int32Array(nx * ny).fill(-1), q = [s0]; from[s0] = s0;
  for (let h = 0; h < q.length && from[t0] < 0; h++) { const c = q[h], i = c % nx, j = (c / nx) | 0;
    for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const a = i + di, b = j + dj; if (a < 0 || b < 0 || a >= nx || b >= ny) continue; const n = b * nx + a;
      if (from[n] >= 0 || !g[n] || Math.abs(z[n] - z[c]) > 8 || (di && dj && (!g[j * nx + a] || !g[b * nx + i]))) continue; from[n] = c; q.push(n); } }
  if (from[t0] < 0) return null; const pts = []; for (let c = t0; ; c = from[c]) { pts.push([-55 + (c % nx) * C + 1.5, W.y0 + ((c / nx) | 0) * C + 1.5]); if (c === s0) break; } pts.reverse(); pts.shift();
  const out = []; for (let k = 0; k < pts.length; k++) { const p = pts[k], a = out.length ? out[out.length - 1] : [ax0, al0], b = pts[k + 1]; if (b && Math.abs((p[0] - a[0]) * (b[1] - p[1]) - (p[1] - a[1]) * (b[0] - p[0])) < .01) continue; out.push(p); }   // (straight runs: one point)
  if (nrWalk(ax1, al1)) out.push([ax1, al1]); return out; }
function nrGo(ax, al) { const D = NV.deck; if (!D) return false; const p = nv3() ? DECK3.path(D.ax, D.al, ax, al) : nrPath(D.ax, D.al, ax, al); D.path = p && p.length ? p : null; D.stuck = 0; return !!D.path; }
// a tap on her deck: walk there (the deck you see is lifted: the tap is tried at each deck's height)
function nrTap(x, y, e) { const D = NV.deck, B = PQ.ship, W = nrW(); if (!D || D.fix || D.t < NR.turnT || !B || !W) return;
  if (nv3()) { if (!e) return; const f = DECK3.finger(e); let b = null, bd = 6; for (const k in NV.dm) { const S = nrSlot(k); if (!S) continue; const p = DECK3.scr(B, S.ax, S.al, S.z), d = Math.hypot(f[0] - p[0], f[1] - clamp(f[1], p[1] - 8, p[1])); if (d < bd) { bd = d; b = [S.ax, S.al, k]; } }   // (a tap on a damage spot: walk up to it)
    const h = DECK3.touch(B, f[0], f[1]); if (h && (!b || nrBy(h[0], h[1]) === b[2])) b = h;   // (just where the finger is, if that spot can be mended from there too)
    if (b && nrD(b[0], b[1] - W.S.wheel) < 9) b = [0, W.S.wheel]; if (b) nrGo(b[0], b[1]); return; }
  for (const k in NV.dm) { const S = nrSlot(k); if (!S) continue; const p = nvOn(B, S.ax, S.al, S.z); if (Math.hypot(x - p[0], y - (p[1] - p[2])) < 10) { nrGo(S.ax, S.al); return; } }   // (a tap on a damage spot: walk up to it)
  for (const z of [W.S.deck, W.S.fdeck, W.S.qdeck]) { const L = nvLocal(B, x, y + z); if (nrWalk(L[0], L[1]) && Math.abs(nrZ(L[0], L[1]) - z) < 4) { nrGo(L[0], L[1]); return; } }
  const w = nvOn(B, 0, W.S.wheel, W.S.qdeck); if (Math.hypot(x - w[0], y - (w[1] - w[2])) < 16) nrGo(0, W.S.wheel); }   // (a tap on the wheel: walk back to it)
// drawn: her with nobody at the wheel, then you on her deck between the far and the near half of her, her near bulwark over your feet
function nrBoatObjs(so, out, B, t, rider, ph) { const D = NV.deck, me = !!(rider && rider.e === WL.me && D), n0 = out.length;
  if (nv3()) { so(out, B, t, rider, ph); if (me) DECK3.rider(B, D, rider); return; }   // (she is in blocks, you on her planks: w3ship.js)
  so(out, B, t, me ? null : rider, ph); const n1 = out.length, P = (me || nrAny()) && n1 > n0 ? seaHull(B, t) : null, V = VES.blight;
  if (P && (NV.dm.s0 | NV.dm.s1 || NV.pt.s0 || NV.pt.s1) && V.rig && stackFrame(P.N, V.rig, P.ai)) { const o = out[n1 - 1], af = o.after; o.after = function () { af.apply(this, arguments); nrSails(B, P, P.bob, t); }; }   // (the rig is the last of hers)
  if (me && P) { const z = nrZ(D.ax, D.al), g = seaDeckPt(B, D.ax, D.al), gx = Math.round(g[0] - B.x), gy = Math.round(g[1] - B.y), sn = seaDeckSnap(B, g), near = g[1] >= B.y, m = WL.me;
    // (2 Dec, deck people: you stand where her PICTURE's deck is, sea.js seaDeckPt; her rig split in two, sea.js sorts you among her masts and her wheel by depth, seaDeckBase)
    let dk = false; for (let i = n0; i < n1; i++) if (out[i].deck) dk = true;
    if (!dk) for (let i = n0; i < n1; i++) { const o = out[i]; if (o.base > B.y - .25 && o.base < B.y + .5) o.base = B.y; }   // (her rig not split yet) her wheel and her rig: between the far half of her deck and the near half
    const lift = z + P.bob + seaPOff(P.ox + gx, P.im.width, P.p, P.dir), rb = dk ? seaDeckBase(B, g[1]) : B.y + (near ? .1 : -.1);
    if (dk) for (let i = n0; i < n1; i++) { const o = out[i]; if (o.rig) o.cover = o.base > rb && seaRigOver(o.rig, P.ox + gx, P.cy + gy - z); }   // (a sail or mast in front of you, over you: see-through while it is)
    // the way you face is kept as a way along HER (set each time you turn), so it turns with her when she swings and you stand still
    if (!D.face) { D.face = [0, 1]; D.fdir = m.dir; } else if (m.dir !== D.fdir) { D.fdir = m.dir; const v = {front: [0, 1], back: [0, -1], left: [-1, 0], right: [1, 0]}[m.dir] || [0, 1], A = seaDrawA(B), c = Math.cos(A), s = Math.sin(A), vy = v[1] / .55; D.face = [v[0] * s - vy * c, v[0] * c + vy * s]; }
    rider.x = sn[0]; rider.y = sn[1]; rider.sortY = rb; rider.lift = (rider.lift || 0) + lift; rider.walk = D.walk; rider.noShadow = true; rider.dir = seaFace(B, D.face[0], D.face[1]); D.rp = [sn[0], sn[1] - rider.lift, rb];
    const rim = stackFrame(P.N, 1, P.ai), cut = Math.max(0, P.cy + gy - z - 2);
    if (rim && cut < rim.height) out.push({img: SEA_BLANK, x: 0, y: 0, base: dk ? rb + 1e-5 : B.y + .3, after() { if (dk) seaPDCols(rim, P.ox + gx - 12, P.ox + gx + 12, cut, rim.height - cut, XP(B.x) - P.ox, YP(B.y) - P.cy - P.bob, P.p, P.dir); else seaPD(rim, 0, cut, rim.width, rim.height - cut, XP(B.x) - P.ox, YP(B.y) - P.cy - P.bob + cut, P.p, P.dir); }}); }   // (her near bulwark over your feet: round your feet only)
  const list = nrList(); if (list) { const n2 = out.length;
    for (let i = n0; i < n2; i++) { const o = out[i], af = o.after; if (!af) continue; o.after = function () { const cx = XP(B.x), cy = YP(B.y); lx.save(); lx.translate(cx, cy); lx.rotate(list); lx.translate(-cx, -cy); try { af.apply(this, arguments); } finally { lx.restore(); } }; }
    if (rider) rider.lift = (rider.lift || 0) - Math.round((rider.x - B.x) * list); } }
// the job in hand (over you): the hammer, or the bucket
/* (24 Dec 2026, p3d.js) real in your hand: beside you, on the camera's side, so that you never cover it */
const nvSide3 = (a, b) => W3D.cur && W3D.cur.H.turn ? W3D.cur.H.turn(a, b) : [a, b];
function nrTool3(rp, fire, F) { const s = nvSide3(12, 2), x = rp[0] + s[0], y = rp[1] + s[1], a = P3.yaw(s[0], s[1]);
  if (fire) { const k = clamp((F.t - .25) / .3, 0, 1); P3.prop('bucket', x, y, rp[2] + 16 + 4 * k, {abs: 1, s: .72, a, pit: 1.9 * k, key: 'nrT'}); if (k > .5) for (let i = 0; i < 2; i++) { const o = nvSide3(16 + Math.random() * 3, 3); P3.part(rp[0] + o[0], rp[1] + o[1], rp[2] + 20, {abs: 1, vx: s[0] * 2 + nvRnd(-10, 10), vz: s[1] * 2 + nvRnd(-10, 10), vy: nvRnd(0, 20), g: 260, l: .6, s: 2, c: [[112, 184, 224], [200, 236, 250], [63, 134, 200]][Math.random() * 3 | 0]}); } return; }
  const f = (F.t / .3) % 1, sw = f < .55 ? 1 - Math.pow(1 - f / .55, 2) : 1 - (f - .55) / .12; P3.prop('hammer', x, y, rp[2] + 13, {abs: 1, s: .85, a: a - .4, pit: 1.45 - 1.6 * clamp(sw, 0, 1), key: 'nrT'}); if (f > .66 && F.hm !== Math.floor(F.t / .3)) { F.hm = Math.floor(F.t / .3); const o = nvSide3(15, 4); P3.burst(rp[0] + o[0], rp[1] + o[1], 12, 5, {c: [[232, 192, 120], [168, 104, 58]], v: 35, up: 60, l: .5}); } }
function nrObjs(out) { const D = NV.deck; if (!D || !D.fix || !D.rp) return; const F = D.fix, rp = D.rp;
  if (nv3() && window.P3 && P3.on()) { const fire = F.k[0] === 'f'; if (fire || F.t < NR.fixT - .1) nrTool3(rp, fire, F); return; }
  if (nv3()) { const fire = F.k[0] === 'f', im = fire ? NR_BUCKET[F.t > .4 ? 1 : 0] : F.t < NR.fixT - .1 ? PQ_HAMMER[Math.floor(F.t / .15) % 2] : null, f = Math.floor(F.t / .15) % 2; if (im) out.push({img: SEA_BLANK, x: -99, y: 0, base: 1e9, after() { SEA3F.at(rp[0], rp[1], rp[2]); lx.drawImage(im, X(rp[0]) + 3, Y(rp[1]) - (fire ? 14 : 22 - f * 3)); W3D.whole(); }}); return; }
  if (F.k[0] === 'f') { const im = NR_BUCKET[F.t > .4 ? 1 : 0]; out.push({img: im, x: Math.round(rp[0]) + 3, y: Math.round(rp[1]) - 14, base: rp[2] + 2e-5}); }
  else if (F.t < NR.fixT - .1) { const f = Math.floor(F.t / .15) % 2; out.push({img: PQ_HAMMER[f], x: Math.round(rp[0]) + 3, y: Math.round(rp[1]) - 22 + f * 3, base: rp[2] + 2e-5}); } }
// the spot you are beside (a fire before the hole under it)
function nrNear() { const D = NV.deck; return !D || D.fix || D.t < NR.turnT ? null : nrBy(D.ax, D.al); }
function nrBy(ax, al) { let best = null, bd = NR.near;
  for (const k in NV.dm) { const S = nrSlot(k); if (!S) continue; const d = nrD(ax - S.ax, al - S.al); if (d < bd - (k[0] === 'f' ? .5 : 0)) { bd = d; best = k; } }
  if (best && best[0] === 'h' && NV.dm['f' + best[1]]) best = 'f' + best[1]; return best; }
function nrFix() { const D = NV.deck, k = nrNear(), m = WL.me; if (!k || !D) return; const c = NR.cost[k[0]], n = nrSev(k);
  if (c.wood && nvWood() < c.wood * n) { wlSay('You need ' + c.wood * n + ' wood.', 'bad'); sfx('nope'); return; }
  if (c.iron && NV.iron < c.iron) { wlSay('You need an iron plate.', 'bad'); sfx('nope'); return; }
  if (c.coins && coins < c.coins * n) { wlSay('You need ' + nf(c.coins * n) + ' coins.', 'bad'); sfx('nope'); return; }
  const S = nrSlot(k), B = PQ.ship, a = nvOn(B, D.ax, D.al), b = nvOn(B, S.c === 's' ? 0 : S.c === 'f' ? S.ax : S.mx, S.c === 's' ? S.mast : S.al); m.dir = dirFrom(b[0] - a[0], b[1] - a[1]); if (nv3()) { const x = (S.c === 's' ? 0 : S.fx == null ? S.mx : S.fx) - D.ax, y = (S.c === 's' ? S.mast : S.at) - D.al, l = Math.hypot(x, y) || 1; D.face = [x / l, y / l]; } D.path = null; D.fix = {k, t: 0, n: 0}; }
function nrFixTick(dt) { const D = NV.deck, F = D && D.fix; if (!F) return; F.t += dt; const B = PQ.ship, S = nrSlot(F.k); if (!S) { D.fix = null; return; }
  const p = S.c === 'f' ? nvOn(B, S.fx == null ? S.ax : S.fx, S.al, S.z) : S.c === 's' ? nvOn(B, 0, S.mast + 3, S.z + 14) : S.c === 'g' ? nvOn(B, S.mx, S.al, S.gz) : nvOn(B, S.mx, S.al, S.z + 2);
  if (S.c === 'f') { if (!F.n && F.t > .45) { F.n = 1; sfx('sea_splash'); sfx('nr_douse'); for (let i = 0; i < 8; i++) nvPart('drop', p[0], p[1], p[2] + 3, nvRnd(-30, 30), nvRnd(-10, 10), .5, nvRnd(20, 50)); nvSmoke(p[0], p[1], p[2] + 2, 0, -.4, 6); } }
  else if (F.n < 4 && F.t > .18 + F.n * .3) { F.n++; sfx(S.c === 'g' ? 'anvil' : 'pq_knock'); for (let i = 0; i < 4; i++) nvPart(S.c === 'g' ? 'spark' : 'chip', p[0], p[1], p[2], nvRnd(-35, 35), nvRnd(-12, 12), .45, nvRnd(20, 50)); }
  if (F.t > NR.fixT && !F.ask) { F.ask = true; nvOp('navFix', {spot: F.k}).then(r => { if (NV.deck === D) D.fix = null; nvTake(r); if (r && r.dm) NV.dm = Object.assign({}, r.dm); else delete NV.dm[F.k]; if (!NV.dm[F.k] && /^[hrs]/.test(F.k)) { NV.pt[F.k] = 1; nrPtSave(); } if (!nvFight()) NV.hp = nrMax();
      sfx(nrAny() ? 'click' : 'pq_done'); }, e => { if (NV.deck === D) D.fix = null; wlSay(e.message, 'bad'); }); } }
function nrButtons(m) { const modal = !!NV_MODAL[0], ok = !modal && !OC.cut && !NV.sinkMe && !seaBusy() && !m.ko && !WL.fading, D = NV.deck, wb = $('#navWheel'), fb = $('#navFix'); if (!wb || !fb) return;
  let wheel = false; if (ok && !D) wheel = nrCanLeave() != null; else if (ok && D && !D.fix && D.t > NR.turnT && !NV.lock) wheel = nrD(D.ax, D.al - nrW().S.wheel) < 9;
  rndShow(wb, wheel); if (wheel) { const j = $('#joy'); if (j && j.style.bottom) { const v = (parseFloat(j.style.bottom) + 23 + 92) + 'px'; if (wb.style.bottom !== v) wb.style.bottom = v; } }
  const k = ok && D && !NV.lock ? nrNear() : null; if (k) rndIcon(fb, k[0] === 'f' ? 'bucket' : 'hammer'); rndShow(fb, !!k); }
(() => {
  const w = rndBtn('navWheel', 'helm', 'Wheel'); w.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); if (NV.lock) return; if (NV.deck) { if (!NV.deck.fix && NV.deck.t > NR.turnT) nrTake(); } else nrLeave(); });   // (t: two quick taps are one: the second one put you straight back at the wheel)
  const f = rndBtn('navFix', 'hammer', 'Repair'); f.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); nrFix(); });
  const l = rndBtn('navLoot', 'crowbar', 'Open'); l.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); nbOpen(); });
  const st = document.createElement('style'); st.textContent = '#phone.land #navWheel{bottom:calc(var(--abB,calc(var(--lb) + 14px)) + 92px)!important}'
    + '#phone.land#phone#phone#phone#phone :is(#navFire,#navWheel,#navFix,#navLoot,#dlWheel,#dlFire).uk2{right:calc(114px + var(--sr,0px))!important;bottom:var(--sA)!important}'; document.head.appendChild(st);   // (23 Dec 2026: sideways a third button on top of the other two lay over the coins: it stands beside the lowest one)
})();

/* ---------- THE BARRELS ---------- */
const NB = {gap: 20 * 60000, wood: [6, 12], iron: .12, coin: .15, coins: [20, 60], near: 15, busy: null, parts: [], cur: null,   // shown / stood in for only: functions/naval.js LOOT
  list: [{id: 'cay0', isle: 'cay', x: 276, y: 250}, {id: 'cay1', isle: 'cay', x: 148, y: 36}, {id: 'rock0', isle: 'rock', x: 120, y: 238}, {id: 'rock1', isle: 'rock', x: 285, y: 238},
    {id: 'cove0', isle: 'cove', prop: 'barrel', at3: [388, 165]}, {id: 'cove1', isle: 'cove', x: 300, y: 114}, {id: 'am0', am: 'crates2'}, {id: 'am1', am: 'crates'}, {id: 'am2', am: '', x: 424, y: 962},
    /* (4 Dec, his ask: "more barrels on the islands") on walkable ground by the shore, clear of the landings, the paths and the props: 9 -> 26 */
    {id: 'cay2', isle: 'cay', x: 38, y: 205}, {id: 'cay3', isle: 'cay', x: 152, y: 253}, {id: 'rock2', isle: 'rock', x: 50, y: 103}, {id: 'rock3', isle: 'rock', x: 335, y: 106},
    {id: 'cove2', isle: 'cove', x: 59, y: 271}, {id: 'cove3', isle: 'cove', x: 410, y: 286}, {id: 'am3', am: '', x: 205, y: 880, at3: [178, 866]}, {id: 'am4', am: '', x: 625, y: 960},
    {id: 'key0', isle: 'key', x: 50, y: 148}, {id: 'key1', isle: 'key', x: 251, y: 55}, {id: 'key2', isle: 'key', x: 137, y: 310}, {id: 'reef0', isle: 'reef', x: 59, y: 175, at3: [90, 178]},
    {id: 'reef1', isle: 'reef', x: 355, y: 314, at3: [274, 328]}, {id: 'smug0', isle: 'smug', x: 184, y: 330}, {id: 'smug1', isle: 'smug', x: 375, y: 188, at3: [352, 185]}, {id: 'rot0', isle: 'rot', x: 407, y: 115, at3: [389, 139]},
    {id: 'rot1', isle: 'rot', x: 200, y: 272, at3: [191, 301]}]};
const NB_IDS = NB.list.map(b => b.id);
const NB_PAL = {K: NV_K, L: '#e5ae58', B: '#b86f3d', b: '#733e39', S: '#8b9bb4', s: '#5a6988'};
const NB_BARREL = window.itemArt ? itemArt('barrel') : pxIcon(['..KKKKKKKK..', '.KLLLLLLLLK.', 'KbLBBBBBBLbK', 'KKbbbbbbbbKK', 'KsSSSSSSSSsK', 'KbLBBbBBBbbK', 'KbLBBbBBBbbK', 'KbLBBbBBBbbK', 'KbLBBbBBBbbK', 'KsSSSSSSSSsK',
  'KbLBBbBBBbbK', '.KbBBbBBbbK.', '.KsSSSSSSsK.', '..KKKKKKKK..'], NB_PAL);
const NB_BROKE = window.itemArt ? itemArt('barrel-broken') : pxIcon(['.....KK........', '..KKKLBK...KK..', '.KLBBbK...KLBK.', 'KLBbKK.KK.KBbK.', '.KK...KSsK.KK..', '.....KS..sK....', '......KKKK.....'], NB_PAL);   // its staves and a hoop on the sand
const NB_PLANKS = pxIcon(['..........KK......', '.KKKKKKK.KLBK.....', 'KLLLBBBBKKBbbK.KK.', 'KBBBbbbbK.KKK.KLBK', '.KKKKKKKKKLLBBKbK.', '.........KbbbbKK..', '..........KKKK....'], NB_PAL);   // a smashed crate
const NR_BUCKET = [pxIcon(['..KKKK..', '.K....K.', 'KKKKKKKK', 'KLBBBBbK', 'KsSSSSsK', 'KLBBBBbK', '.KBBBbK.', '..KKKK..'], NB_PAL),
  pxIcon(['..KK....', '.KLKK...', 'KLBsBKK.', 'KBBsBBBK', 'KBBsBBBK', 'KbBsBKK.', '.KbKK...', '..KK....'], NB_PAL)];
SFX.nb_crack = () => { tone(150, .08, {type: 'square', vol: .08, to: 60}); hiss(.12, {vol: .12, bp: 1800}); tone(72, .2, {type: 'triangle', vol: .1, to: 40, at: .02}); hiss(.28, {vol: .05, lp: 900, at: .05}); tone(420, .05, {type: 'triangle', vol: .04, to: 180, at: .1}); };
SFX.nr_douse = () => { hiss(.6, {vol: .09, hp: 2200, att: .03}); hiss(.9, {vol: .04, lp: 700, at: .15, att: .2}); };
const nbEmpty = id => Date.now() - (+(NV.lb || {})[id] || 0) < NB.gap;
function nbObj(b) { if (b.am != null) return b.am && typeof AM !== 'undefined' && AM.items ? AM.items.find(o => o.k === b.am) || null : null; if (!b.prop) return null; const A = OC.isle[b.isle]; return A && A.ok ? A.props.find(p => p.q.k === b.prop) || null : null; }
function nbPos(b) { if (b.at3 && nb3(b.am != null ? 'am' : 'sea')) { const I = b.am != null ? {x: 0, y: 0} : OC.J && OC.J.isles[b.isle]; return I ? [I.x + b.at3[0], I.y + b.at3[1]] : null; } const o = nbObj(b); if (o) { const im = o.nb0 ? o.nb0.img : o.img, x0 = o.nb0 ? o.nb0.x : o.x; return [x0 + im.width / 2, o.base]; } if (b.am != null) return b.am === '' ? [b.x, b.y] : null;
  const I = OC.J && OC.J.isles[b.isle]; return I && !b.prop ? [I.x + b.x, I.y + b.y] : null; }
// the island's own barrel / crates: their picture swapped for a broken one while they are empty
// (4 Dec) the cove's barrel picture is the barrel (columns 0-22) and a crate on a post beside it: broken, the barrel alone gives way to the broken one, the crate stays
function nbPropBroke(o) { if (o.nbB) return o.nbB; if (!NB_BROKE._ok) return null; const s = o.nb0.img, c = mk(s.width, s.height), g = c.getContext('2d');
  g.drawImage(s, 23, 0, s.width - 23, s.height, 23, 0, s.width - 23, s.height); g.fillStyle = NB_SHADE; g.fillRect(3, s.height - 2, 20, 1); g.fillRect(5, s.height - 1, 14, 1); g.drawImage(NB_BROKE, 0, s.height - NB_BROKE.height); return (o.nbB = c); }
function nbSwap(where) { for (const b of NB.list) { if ((where === 'am') !== (b.am != null)) continue; const o = nbObj(b); if (!o) continue; if (!o.nb0) o.nb0 = {img: o.img, x: o.x, y: o.y};
    const e = nbEmpty(b.id), pb = e && b.prop === 'barrel' ? nbPropBroke(o) : null, im = e ? (b.am ? NB_PLANKS : pb || NB_BROKE) : o.nb0.img; if (o.img === im) continue; o.img = im; if (pb) { o.x = o.nb0.x; o.y = o.nb0.y; continue; }
    if (e) { o.x = Math.round(o.nb0.x + o.nb0.img.width / 2 - im.width / 2); o.y = o.base - im.height + 1; } else { o.x = o.nb0.x; o.y = o.nb0.y; } } }
// (4 Dec) a barrel sits on its own small shadow: flat rows of one see-through navy, pixel for pixel (none of a blur); a broken one's is wider and lower
const NB_BOFF = 1, NB_SHADE = 'rgba(1,3,46,.24)';   // NB_BOFF: the broken barrel's standing ring is left of its picture's middle (the splayed staves lie to the right)
function nbShadow(x, y, e) { const R = e ? [[0, -9, 10], [1, -7, 7]] : [[-1, -7, 7], [0, -7, 7], [1, -5, 5]], X0 = Math.round(x); lx.fillStyle = NB_SHADE; for (const [dy, a, b] of R) lx.fillRect(X(X0 + a), Y(y + dy), b - a, 1); }
const nb3 = where => { if (where === 'sea') return nv3(); if (!window.W3D || W3D.dead || !WL.me) return false; const P = W3D.places[WL.me.loc], f = P && W3D.F[P.t]; return !!(f && f.ok); };   // (W3D.on is only true while a picture is being drawn)
/* IN THE 3D WORLD (23 Dec 2026) each stands on the real ground of its island as soon as that is in, whichever way you look; the cove's own barrel is blocks there (it cannot come apart), so cove0 is one beside it. Staves = blocks at sea */
const NB_SH3 = (() => { const c = mk(26, 20), x = c.getContext('2d'); x.fillStyle = '#241640'; for (let y = 0; y < 20; y++) for (let i = 0; i < 26; i++) if (((i - 12.5) / 13) ** 2 + ((y - 9.5) / 10) ** 2 < 1) x.fillRect(i, y, 1, 1); return c; })();
function nbObjs3(out, where) { const m = WL.me, now = performance.now(); if (!m) return;
  for (const b of NB.list) { if ((where === 'am') !== (b.am != null)) continue; const p = nbPos(b); if (!p || Math.abs(p[0] - m.x) > 330 || Math.abs(p[1] - m.y) > 330 || (where === 'sea' && SEA3F.up(p[0], p[1]) < 11.5)) continue;
    const e = nbEmpty(b.id), im = e ? NB_BROKE : NB_BARREL, sh = NB.busy && NB.busy.b === b && !NB.busy.open ? Math.round(Math.sin(now / 28)) : 0;
    if (window.P3) { let q = 0; for (let i = 0; i < b.id.length; i++) q = q * 31 + b.id.charCodeAt(i) & 1023; if (P3.prop(e ? 'kegB' : 'keg', p[0], p[1], 0, {a: q / 163 + (e ? 0 : sh * .05), rol: sh * .07, hide: 1, key: 'nb' + b.id})) continue; }
    out.push({img: NB_SH3, x: p[0] - 11, y: p[1] - 14, base: p[1] - 9, w3g: 1, alpha: .36, w3k: 'nbsh' + b.id});
    out.push({img: im, x: Math.round(p[0] - im.width / 2) + (e ? NB_BOFF : 0) + sh, y: p[1] - im.height + 1, base: p[1], w3k: 'nb' + b.id}); }
  if (NB.parts.length && window.P3 && P3.on()) { for (const q of NB.parts) { if (q.a3 == null) { q.a3 = Math.random() * 6.28; if (q.r3 = Math.random() < .5) P3.burst(q.x, q.y, 6, 2, {c: P3.PAL.dust, v: 40, up: 50, l: .7}); } P3.prop('stave', q.x, q.y, q.z + 2.5, {a: q.a3 + q.r * .3, pit: q.z > .5 ? q.r : 1.57, s: .75 + q.a3 * .05, fade: Math.max(0, 1 - (q.l - q.t) * 4), key: 'st' + q.a3}); } return; }
  if (NB.parts.length) out.push({img: SEA_BLANK, x: -99, y: 0, base: 1e9, after() { for (const q of NB.parts) { W3D.at(q.x, q.y); const x = X(q.x), y = Y(q.y) - Math.round(q.z * .85); lx.fillStyle = q.c ? '#733e39' : '#b86f50'; if (Math.floor(q.r * 4 / Math.PI) % 2) lx.fillRect(x - 1, y - 3, 2, 6); else lx.fillRect(x - 3, y - 1, 6, 2); } W3D.whole(); }}); }
function nbObjs(out, where) { const now = performance.now(); if (nb3(where)) return nbObjs3(out, where);
  for (const b of NB.list) { if ((where === 'am') !== (b.am != null) || b.prop || b.am) continue; if (where === 'sea') { const A = OC.isle[b.isle]; if (!A || !A.ok) continue; }
    const p = nbPos(b); if (!p || p[0] < cam.x - 30 || p[0] > cam.x + cam.lw + 30 || p[1] < cam.y - 10 || p[1] > cam.y + cam.lh + 30) continue;
    const e = nbEmpty(b.id), im = e ? NB_BROKE : NB_BARREL, sh = NB.busy && NB.busy.b === b && !NB.busy.open ? Math.round(Math.sin(now / 28)) : 0; out.push({img: im, x: Math.round(p[0] - im.width / 2) + (e ? NB_BOFF : 0) + sh, y: p[1] - im.height + 1, base: p[1]});
    out.push({img: SEA_BLANK, x: 0, y: 0, base: p[1] - .02, after: () => nbShadow(p[0], p[1], e)}); }
  if (NB.parts.length) out.push({img: SEA_BLANK, x: 0, y: 0, base: 1e9 - 3, after() { for (const q of NB.parts) { const x = X(q.x), y = Y(q.y - q.z), a = Math.floor(q.r * 4 / Math.PI) % 2;   // the staves, end over end
      lx.globalAlpha = Math.min(1, (q.l - q.t) * 4); lx.fillStyle = NV_K; if (a) lx.fillRect(x - 1, y - 2, 3, 5); else lx.fillRect(x - 2, y - 1, 5, 3); lx.fillStyle = q.c ? '#c58c50' : '#9f663e'; if (a) lx.fillRect(x, y - 1, 1, 3); else lx.fillRect(x - 1, y, 3, 1); } lx.globalAlpha = 1; }}); }
function nbTick(m, dt, where) { nbSwap(where);
  for (let i = NB.parts.length - 1; i >= 0; i--) { const q = NB.parts[i]; q.t += dt; if (q.t >= q.l) { NB.parts.splice(i, 1); continue; } q.x += q.vx * dt; q.y += q.vy * dt; q.z = Math.max(0, q.z + q.vz * dt); q.vz -= 260 * dt; q.r += q.vr * dt; if (!q.z) { q.vx *= .8; q.vy *= .8; q.vr *= .7; } }
  const Bz = NB.busy; if (Bz) { Bz.t += dt; if (Bz.r && !Bz.open && Bz.t > .35) { Bz.open = true; const r = Bz.r, p = nbPos(Bz.b) || [m.x, m.y - 8]; NV.lb = NV.lb || {}; NV.lb[Bz.b.id] = r.t || Date.now(); sfx('nb_crack'); if (Bz.b.am == null && nv3()) { const z = SEA3F.up(p[0], p[1]) - 10; for (let i = 0; i < 16; i++) DECK3.sea.bit(p[0] + nvRnd(-5, 5), p[1] + nvRnd(-3, 3), z + nvRnd(3, 15), nvRnd(-46, 46), nvRnd(-46, 46), nvRnd(36, 96), 230, nvRnd(.5, .95), [[229, 174, 88], [184, 111, 61], [115, 62, 57], [139, 155, 180]][i % 7 === 6 ? 3 : i % 3], i % 3 ? 2 : 3); }
      else for (let i = 0; i < 9 && NB.parts.length < 30; i++) NB.parts.push({x: p[0] + nvRnd(-4, 4), y: p[1] + nvRnd(-2, 2), z: nvRnd(2, 10), vx: nvRnd(-60, 60), vy: nvRnd(-22, 18), vz: nvRnd(60, 130), r: Math.random() * 6, vr: nvRnd(-14, 14), t: 0, l: 1.1 + Math.random() * .5, c: i % 2});
      puffAt(p[0], p[1], 6); sfx('coin'); headSay(m, `${window.matIcon ? matIcon('wood') : ''} <b>+${r.wood | 0} wood</b>`, {t: 2.6, cls: 'res'});   /* (14 Dec, his ask: "show how much wood they got") the number and the word */
      if (r.iron || r.coins) setTimeout(() => { const me = WL.me; if (!me) return; sfx(r.iron ? 'anvil' : 'coin'); headSay(me, r.iron ? `${nvImg(NV_PLATE, 2)} <b>+${r.iron}</b>` : `${ic('coin', 2)} <b>+${nf(r.coins)}</b>`, {t: 2.2, cls: 'res'}); }, 1500); }
    if (Bz.open && Bz.t > .9) NB.busy = null; else if (!Bz.r && Bz.t > 6) NB.busy = null; }
  let near = null; const in3 = nb3(where), free = !NV_MODAL[0] && !m.ko && !WL.fading && !NB.busy && (where === 'am' ? !(typeof amBusy === 'function' && amBusy()) : !OC.sail && !seaBusy() && !OC.cut && OC.mode !== 'swim');
  if (free) { let bd = 1e9; for (const b of NB.list) { if ((where === 'am') !== (b.am != null) || nbEmpty(b.id)) continue; const p = nbPos(b); if (!p) continue; const dx = Math.abs(m.x - p[0]), dy = m.y - p[1];
      if (in3 ? Math.hypot(dx, dy) < NB.near + 9 && Math.hypot(dx, dy) < bd : dx < NB.near && dy > -8 && dy < 18 && dx + Math.abs(dy) < bd) { bd = in3 ? Math.hypot(dx, dy) : dx + Math.abs(dy); near = b; } } }
  NB.cur = near; rndShow($('#navLoot'), !!near); }
function nbOpen() { const m = WL.me, b = NB.cur; if (!b || NB.busy || !m) return; if (window.invFits && !invFits({wood: NB.wood[1], iron: nvS() >= 7 ? 1 : 0})) { if (window.invFull) invFull(); return; }   // (4 Dec) THE BACKPACK (inv.js): the most a barrel gives must fit (functions/inv.js NEED), or it stays shut
  const p = nbPos(b); m.path = []; m.todo = null; m.walk = false; if (p) m.dir = dirFrom(p[0] - m.x, p[1] - m.y); sfx('pq_creak'); NB.busy = {b, t: 0, open: false, r: null};
  const B = NB.busy; nvOp('navLoot', {id: b.id}).then(r => { if (NB.busy === B) B.r = r; if (r && r.kiron != null) NV.iron = r.kiron | 0; }, e => { if (NB.busy === B) NB.busy = null; if (/Empty/.test(e.message)) { NV.lb = NV.lb || {}; NV.lb[b.id] = Date.now(); } else wlSay(e.message, 'bad'); }); }

/* ---------- THE LAB (the Sea menu): 'refit' = pq 7 on foot at her side, with 60 wood, 8 plates and 12,000 coins | 'armed' = pq 8, refitted, at her wheel
   out in open sea | 'hunter' / 'pair' / 'brig' = that one now (the server's gap waived) ---------- */
function navLab(k) { if (!nvLab()) { toast('Only in the lab on this computer'); return; } if (!NV.J || !PQ.ship) { toast('Naval is still loading'); return; }
  document.querySelectorAll('.modal.on').forEach(q => q.classList.remove('on')); navArt();
  const sea = fn => { const f = () => { seaLab(); const t0 = performance.now(), iv = setInterval(() => { const m = WL.me; if (m && m.loc === SEA && scene === scenes.town && !WL.fading && OC.layers) { clearInterval(iv); if (OC.cut) cutEnd(true); setTimeout(() => fn(WL.me), 80); } else if (performance.now() - t0 > 9000) clearInterval(iv); }, 60); };
    if (scene === scenes.town && WL.me) f(); else go('town', () => setTimeout(f, 450)); };
  const set = (s, h, i, g) => { PQL.s = s; PQL.h = 15; pqSave(); pqSet(s); NVL.h = h; NVL.i = i; NVL.g = g; nvSave(); NV.st = {h, i, g}; NV.baked.ship = null; };
  if (k === 'refit') { set(7, 0, 0, 0); NVL.iron = Math.max(NVL.iron | 0, NAV.plates); NV.iron = NVL.iron; nvSave(); nvWoodSet(Math.max(nvWood(), NAV.hullWood)); if (coins < 12000) { coins = 12000; paintCoins(); }
    sea(m => { const q = OC.moors[PQ.moor.cove]; OC.sail = false; OC.hop = OC.dock = null; OC.boat = OC.mine; seaMoorBoat(PQ.moor.jetty, OC.mine); seaMoorBoat(PQ.moor.cove, PQ.ship); m.x = q.foot[0]; m.y = q.foot[1]; m.dir = 'back'; m.path = []; m.todo = null; m.walk = false; OC.camOk = false; if (window.pqArt) pqArt(); netMove(); setTimeout(nvOpen, 700); }); return; }
  const armed = then => { set(8, 1, 1, 4); NV.deck = null; sea(m => { const B = PQ.ship; seaMoorBoat(0, OC.mine); B.at = -1; [B.x, B.y] = SEA3D ? seaFar(3100, 2850) : [3100, 2850]; B.a = 0;   /* (open sea: well clear of Gull Rock, where steering in lands you) */ B.v = 0; B.av = 0; OC.boat = B; OC.sail = true; m.x = B.x; m.y = B.y; OC.camOk = false; if (window.pqArt) pqArt(); NV.next = performance.now() + 9e8; netMove(); if (then) setTimeout(then, 1400); }); };
  if (k === 'armed') return armed();
  if (k === 'damaged') { NVL.dm = {h0: 2, f0: 1, h3: 1, r1: 1, r2: 1, s0: 2, g2: 1}; NVL.iron = Math.max(NVL.iron | 0, 3); NV.iron = NVL.iron; nvSave(); NV.dm = Object.assign({}, NVL.dm); NV.deck = null;
    nvWoodSet(Math.max(nvWood(), 40)); if (coins < 2000) { coins = 2000; paintCoins(); } return armed(() => { NV.hp = nrMax(); }); }
  if (k === 'barrels') { NVL.lb = {}; NV.lb = {}; nvSave(); toast('Barrels refilled'); return; }
  const kind = {hunter: 'sloop', pair: 'pair', brig: 'brig'}[k];
  if (kind) { const go1 = () => { NVL.hn = 0; nvSave(); nvClear(); NV.kind = null; nvOp('navHunt', {kind}).then(r => nvSpawn(r.k), e => toast(e.message)); }; if (WL.me && WL.me.loc === SEA && OC.sail && OC.boat === PQ.ship && nvS() >= 8) go1(); else armed(go1); } }
window.navLab = navLab;
if (typeof LAB !== 'undefined' && LAB) { const add = () => { const g = document.querySelector('#seaLabModal .slg'); if (!g) return false;
    for (const [n, k] of [['Naval: refit panel', 'refit'], ['Naval: refitted', 'armed'], ['Naval: hunter now', 'hunter'], ['Naval: sloop pair now', 'pair'], ['Naval: brig now', 'brig'], ['Naval: damaged ship', 'damaged'], ['Naval: barrels refilled', 'barrels']]) { const b = document.createElement('button'); b.className = 'btn dark'; b.textContent = n; b.onclick = () => { try { navLab(k); } catch (e) { console.error(e); toast(e.message); } }; g.appendChild(b); } return true; };
  if (!add()) { const iv = setInterval(() => { if (add()) clearInterval(iv); }, 500); } }
window.navCost = () => { const C = NV.cost; return {frames: C.n, avgMs: C.n ? +(C.ms / C.n).toFixed(3) : 0, maxMs: +C.max.toFixed(3), avgSeaFrameMs: C.n ? +(C.frame / C.n).toFixed(3) : 0}; };
window.navReset = () => { NV.cost = {n: 0, ms: 0, max: 0}; };
window.navState = () => ({deck: NV.deck && {ax: +NV.deck.ax.toFixed(1), al: +NV.deck.al.toFixed(1), fix: NV.deck.fix && NV.deck.fix.k}, dm: NV.dm, max: nrMax(), kind: NV.kind, t: +NV.encT.toFixed(1), hp: NV.hp, foes: NV.foes.map(H => ({kind: H.kind, hp: Math.round(H.hp), mode: H.mode, d: Math.round(Math.hypot(H.x - OC.boat.x, H.y - OC.boat.y)), fog: +H.fog.toFixed(1), leave: !!H.leave, sink: !!H.sink})), aim: NV.aim && {sd: NV.aim.sd, on: NV.aim.on}, smoke: NV.smoke.length, parts: NV.parts.length});
