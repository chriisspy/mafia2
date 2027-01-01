/* ================= SMUGGLER'S COVE (2 Dec 2026, World Update 3, batch 5) =================
   Before The Reckoning can cross the fog she needs three things, from three islands, in any order (wallet.b5 = {ghost, lantern, map}: Wreck Reef's
   ghost crew (reef.js), the Brinekin lantern (deep.js), and HERE, the chart of the one safe channel through the fog). All three won: pq 11 -> 12.
   THE COVE   east of the big ship: a ring of tall grey cliffs with a little beach and a jetty on the south side. A gorge with plank steps runs up through
              the cliffs into the hidden middle: a dark pool, boardwalks, a stone floor, and THE DEN dug into the inner north wall. Torch-lit: inside the
              ring it is dusk (a shade over the cove), torches and lanterns burn and throw their light. Smugglers (humans, the cast's style): a hooded
              lookout on the beach, a big one in a bandana on the east boardwalk, the barkeep at the market stall, and CAPTAIN ISLA VANE at the den's door.
              Her brig THE RED WIDOW (red and black sails) rides at anchor off the cove's east side.
   THE DEAL   she holds the fog chart and smugglers don't give things away: she wagers it on a CANNON DUEL, her brig against The Reckoning in the bay
              (smugglers' rules: no ramming, first to strike her colours loses). Walk up to her or her den once you have met her: a small "Duel Isla?" ask pops
              (Start duel / Not now; Not now keeps it away until you walk off and come back). Any launched Reckoning; Heavy Long Guns help.
              Fought with naval.js's own battle (her brig is a hunter of a kind of its own, NK.isla: tougher, quicker to fire, likes to rake you, never
              limps off, no time limit), her name and health across the top of the screen, a duel sting.
              LOST  you wake on the cove's beach (nothing lost), she laughs at you there. Fight again whenever.
              WON   she STRIKES HER COLOURS (her flag comes down the mast), then the den: she hands over the FOG CHART (YOU GOT), and its three torn pieces
                    join on the screen: a route through the fog to a skull-shaped island. b5.map.
   THE MARKET the barkeep's stall (walk up to her): Black Sails for The Reckoning, Double Powder (one fight at double damage), a Shipwright's Crate (every
              bit of damage on her mended), a Contraband Chest (mystery loot). Coins and crystals, server-checked (functions/smug.js).
   THE QUEST BUTTON's lines for 11 and 12 come from here (pirate.js PQ_GOAL / PQ_DONE; pqQuest wrapped for the three ticks under step 11's goal).
   HOW IT HOOKS IN: index.html loads it at the end of the boot chain (smugLoad). The island goes into the sea's own list (seaAddIsle). It wraps SEH.frame,
   SEH.tap, SEH.joy, window.seaExtra, window.seaCam, window.seaEnterHook, wlStep, joyVec, quiet, walletApply, stackFrame (the black sails), pqQuest,
   and naval.js's nvFoeTick (her mind), nvSinkHim (she strikes, never sinks), nvHitHim (Double Powder), nvWake (a lost duel wakes you here); the start of
   any fight (NV.foes filling) spends a keg of powder. NK.isla / NV.J.isla / VES.smbrig are added to naval.js's own tables (never its file).
   THE SERVER: functions/smug.js. In the lab on this computer smLocal stands in (localStorage m2lab_smug; batch 5's three flags in m2lab_b5).
   PICTURES: tools/make_smug.py -> assets/smug/ (smug.png the island, props.png, people.png, brig.png her stack, smug.json). The black sails are a recolour made in the game (smBlacken).
   THE LAB: the Sea menu, "Smugglers: ..." and "B5: all three done"; window.smugLab(k). Frame cost: window.smCost(). */
const SMN = {min: 40, maxPow: 5,
  shop: [{id: 'sails', name: 'Black Sails', coins: 30000, cry: 15, once: 1}, {id: 'powder', name: 'Double Powder', coins: 5000},
         {id: 'timber', name: "Shipwright's Crate", coins: 8000}, {id: 'chest', name: 'Contraband Chest', coins: 12000, cry: 3}],
  loot: [[0.45, {coins: [9000, 13000]}], [0.75, {wood: [40, 80], iron: [2, 4]}], [0.90, {coins: [15000, 20000]}], [0.95, {cry: [15, 25]}], [1, {coins: [25000, 35000]}]],   // (4 Dec) = functions/smug.js LOOT
  anchor: [3330, 1990, -Math.PI / 2], start: [3500, 2330, -2.05],   // her brig at anchor (and where the duel starts from) | where The Reckoning is put for it
  intro: 3.4, strike: 4.2};
if (SEA3D) { SMN.anchor = [...seaFar(SMN.anchor[0], SMN.anchor[1]), SMN.anchor[2]]; SMN.start = [SMN.anchor[0] + 120, SMN.anchor[1] + 225, -2.06]; }   // (23 Dec 2026: the 3D sea lies further apart, sea.js SEA_FAR; its ships are smaller, so the two of them start nearer)
const sm3 = () => !!window.SM3 && sea3();   // the cove in blocks: w3reef.js
const SM_ISLA = {k: 'isla', name: 'CAPTAIN ISLA VANE'};
const ISLA_FIRST = ['Nobody finds my cove by accident.', "That ship in my bay... that's Pete's work. I'd know his planking anywhere.", "So you're the fool going after Blight.",
  'Good. I hate that rotten old crook more than I hate the tax man.', "You'll want the way through the fog. There's only one safe channel.",
  'Three captains charted it, then tore the chart in three. I won all three pieces at cards.', "And smugglers don't give things away.",
  "But I'll wager it. Your ship against my Red Widow, out in the bay.", "Smugglers' rules. No ramming. First to strike her colours loses.", 'Say when.'];
const ISLA_AGAIN = [['The Widow is waiting, captain.'], ['Scared? I would be.'], ['Say when.']];
const ISLA_NOGUNS = [['A ship with no guns? Come back when she can bite.']];
const ISLA_LOST = ['Ha! You fight like a merchant, captain.', 'Patch her up. The Widow will be waiting.'];
const ISLA_WIN = ['...Struck my own colours. First time in twenty years.', "A deal's a deal.", 'The fog chart. All three pieces.',
  'Follow the line and the fog lets you through. Stray from it and nobody finds you again.', 'Give Blight a broadside from me.'];
const ISLA_DONE = [['Fair winds, captain.'], ['The market is open. Bring coin.'], ['Sink him for me.']];
const SM_LINES = {burly: [['Keep walking.'], ["The captain's in the den."], ['Touch the barrels and you swim home.']],
  hood: [['Nobody followed you in, right?'], ["Blight's hunters sail past twice a day. They never see the cove."], ['Up the steps. Mind the third one.']],
  barkeep: [['Contraband, fresh off the boat.'], ['Coin first. Questions never.'], ['Looking to buy?']]};
const SM_DUEL_GO = 'Run out the guns!';
const SM_PPL = ['isla', 'burly', 'hood', 'barkeep'];
const SMG = {J: null, I: null, art: null, ok: false, bArt: null, bOk: false, sArt: null, npc: {}, talk: null, coolT: 0, b5: {}, sm: {}, duel: null, scene: null, cost: {n: 0, ms: 0, max: 0},
  glow: null, shade: null, big: -1, moor: -1, pend: false, powOn: false, inFight: false, laugh: 0, fl: []};
SM_PPL.forEach(k => { SMG.npc[k] = {i: 0}; });
const smLab = () => typeof LABLOCAL !== 'undefined' && LABLOCAL;
const SML = (() => { try { return JSON.parse(localStorage.getItem('m2lab_smug') || 'null') || {}; } catch (e) { return {}; } })();
const smSave = () => { try { localStorage.setItem('m2lab_smug', JSON.stringify(SML)); } catch (e) {} };
const smB5Lab = () => { try { return JSON.parse(localStorage.getItem('m2lab_b5') || 'null') || {}; } catch (e) { return {}; } };
const smB5LabSet = f => { const B = smB5Lab(); f(B); try { localStorage.setItem('m2lab_b5', JSON.stringify(B)); } catch (e) {} return B; };   // (read-modify-write: the other two islands keep theirs in it)
const smS = () => (typeof PQ !== 'undefined' ? PQ.s | 0 : 0);
const smRnd = (a, b) => a + Math.random() * (b - a), smInt = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const smCry = () => (typeof GOLD !== 'undefined' ? GOLD.cry | 0 : 0);
const smMap = () => !!(window.b5Has && b5Has('map'));
// BATCH 5'S SHARED FLAGS: the same contract in reef.js / deep.js (whoever loads first defines it)
if (!window.b5Has) window.b5Has = k => !!(smLab() ? smB5Lab()[k] : (SMG.b5 || {})[k]);
window.smugB5 = () => (smLab() ? smB5Lab() : Object.assign({}, SMG.b5));

/* ---------- the server (functions/smug.js), or this computer standing in for it in the lab: the same order, the same refusals ---------- */
function smLabCry(n) { if (typeof LABM === 'undefined' || typeof GOLD === 'undefined') return; if (!GOLD.local) { GOLD.local = true; if (LABM.gold == null) { LABM.gold = GOLD.n; LABM.cry = GOLD.cry; LABM.pick = GOLD.pick; } }
  LABM.cry = Math.max(0, (LABM.cry | 0) + n); GOLD.cry = LABM.cry; try { localStorage.setItem('m2lab_mine', JSON.stringify(LABM)); } catch (e) {} if (typeof goldChip === 'function') goldChip(); }
function smLocal(op, d) { const W = SML, bad = m => { throw new Error(m); }, s = PQL.s | 0, B5 = smB5Lab(), out = () => ({sm: {pow: W.pow | 0, sails: W.sails ? 1 : 0}, b5: smB5Lab(), s: PQL.s | 0});
  if (op === 'smDuel') { if (s < 11) bad('Not yet.'); if (B5.map) bad('Already won.'); W.t = Date.now(); smSave(); return out(); }
  if (op === 'smWin') { if (s < 11) bad('Not yet.'); if (B5.map) return Object.assign(out(), {got: false}); const dt = Date.now() - (+W.t || 0); if (!W.t || dt > 30 * 60000) bad('No duel.'); if (dt < SMN.min * 1000) bad('Too quick.');
    const N = smB5LabSet(b => { b.map = 1; }); W.t = 0; smSave(); if (N.ghost && N.lantern && N.map && (PQL.s | 0) === 11) { PQL.s = 12; pqSave(); } return Object.assign(out(), {got: true}); }
  if (op === 'smBuy') { const it = SMN.shop.find(q => q.id === (d && d.id)); if (!it) bad('No such thing.'); if (s < 11) bad('Not yet.');
    if (it.id === 'sails' && W.sails) bad('Already yours.'); if (it.id === 'powder' && (W.pow | 0) >= SMN.maxPow) bad('You cannot carry more.');
    if (it.id === 'timber' && !(typeof NV !== 'undefined' && Object.keys(NV.dm || {}).length)) bad('Nothing to fix.');
    if (it.cry && smCry() < it.cry) bad('You need ' + it.cry + ' crystals.'); if (coins < it.coins) bad('Not enough coins.');
    if (it.id === 'chest' && window.invFits && SMN.loot.some(([, L]) => !invFits({wood: L.wood ? L.wood[1] : 0, iron: L.iron ? L.iron[1] : 0}))) bad('Backpack full.');   // (4 Dec) the backpack (inv.js): its biggest load must fit, like functions/inv.js NEED.smBuy
    coins -= it.coins; paintCoins(); if (it.cry) smLabCry(-it.cry); let loot = null;
    if (it.id === 'sails') W.sails = 1; else if (it.id === 'powder') W.pow = (W.pow | 0) + 1;
    else if (it.id === 'timber') { NVL.dm = {}; nvSave(); NV.dm = {}; }
    else { const r = Math.random(), L = SMN.loot.find(q => r < q[0])[1]; loot = {};
      if (L.coins) { loot.coins = smInt(L.coins[0], L.coins[1]); coins += loot.coins; paintCoins(); }
      if (L.wood) { loot.wood = smInt(L.wood[0], L.wood[1]); if (window.matLab) matLab(true, matHave().stone, (matHave().wood | 0) + loot.wood); }
      if (L.iron) { loot.iron = smInt(L.iron[0], L.iron[1]); NVL.iron = (NVL.iron | 0) + loot.iron; NV.iron = NVL.iron; nvSave(); }
      if (L.cry) { loot.cry = smInt(L.cry[0], L.cry[1]); smLabCry(loot.cry); } }
    smSave(); return Object.assign(out(), {id: it.id, loot}); }
  if (op === 'smPowder') { if (!((W.pow | 0) > 0)) bad('None left.'); W.pow--; smSave(); return out(); }
  bad('Unknown action.'); }
const smOp = (op, d) => smLab() ? Promise.resolve().then(() => smLocal(op, d || {})) : srv(op, d);
const smTake = r => { if (!r) return; if (r.sm) SMG.sm = Object.assign({}, r.sm); if (r.b5 && !smLab()) SMG.b5 = Object.assign({}, r.b5); if (r.s != null && r.s > smS()) pqSet(r.s); if (r.iron != null && typeof NV !== 'undefined') NV.iron = r.iron | 0; };
{ const wa = walletApply; walletApply = function (w) { wa(w); if (smLab()) return; const S = (w && w.smug) || {}; SMG.sm = {pow: S.pow | 0, sails: S.sails ? 1 : 0}; SMG.b5 = Object.assign({}, (w && w.b5) || {});
    if ($('#smShop') && $('#smShop').classList.contains('on')) smShopUI(); }; }
if (smLab()) SMG.sm = {pow: SML.pow | 0, sails: SML.sails ? 1 : 0};
let SM_BS = true; try { SM_BS = localStorage.getItem('m2_sm_bs') !== '0'; } catch (e) {}   // (the Black Sails flown or stowed: this phone's choice)
const smSailsOn = () => !!SMG.sm.sails && SM_BS;

/* ---------- sounds: the game's synth ---------- */
const smH = (d, o) => (typeof seaHiss === 'function' ? seaHiss(d, o) : hiss(Math.min(d, 1), o));
SFX.sm_sting = () => { [[196, 0], [233, .16], [294, .32], [392, .5]].forEach(([f, a]) => { tone(f, .5, {type: 'square', vol: .05, at: a}); tone(f / 2, .55, {type: 'sawtooth', vol: .04, at: a}); });
  tone(98, 1.4, {type: 'sawtooth', vol: .06, at: .5, to: 92, vib: [5, 3]}); smH(1.2, {vol: .08, lp: 600, at: .5, att: .05}); };
SFX.sm_laugh = () => { for (let i = 0; i < 4; i++) tone(330 - i * 18, .11, {type: 'triangle', vol: .05, to: 260 - i * 18, at: i * .16}); };
SFX.sm_strike = () => { for (let i = 0; i < 6; i++) tone(520 - i * 40, .08, {type: 'square', vol: .025, at: i * .22}); tone(196, 1.6, {type: 'triangle', vol: .05, at: 1.3}); tone(247, 1.6, {type: 'triangle', vol: .04, at: 1.5}); tone(294, 2, {type: 'triangle', vol: .04, at: 1.7}); };
SFX.sm_win = () => { [392, 494, 587, 784].forEach((f, i) => tone(f, .7, {type: 'triangle', vol: .05, at: i * .14})); smH(1.4, {vol: .03, hp: 3000, att: .6}); };
SFX.sm_paper = () => { smH(.25, {vol: .06, bp: 2400, att: .01}); smH(.2, {vol: .04, bp: 1600, at: .12, att: .01}); };
SFX.sm_flap = () => { smH(.18, {vol: .04, bp: 1200, att: .01}); };

/* ---------- small pictures ---------- */
const SM_K = '#1a1430';
const SM_ICON = {
  chart: pxIcon(['..KKKKKKKKKKKK..', '.KPPPPPPPPPPPPK.', 'KpPPPPPPPPrPPPPK', 'KpPPGGPPPPrPPPPK', 'KpPGGGGPPrPPKKPK', 'KpPPGGPPrPPKWWKK', 'KpPPPPPrrPPKWWKK', 'KpPPrrrPPPPPKKPK', 'KpPrPPPPPPPPPPPK', 'KpPPPPPPPPPPPPPK', '.KppppppppppppK.', '..KKKKKKKKKKKK..'],
    {K: SM_K, P: '#f4e3b0', p: '#c9a35a', G: '#8a84a8', r: '#c0392b', W: '#ffffff'}),
  sails: pxIcon(['.......K........', '......KBK.......', '.....KBBBK......', '....KBBRBBK.....', '...KBBRRRBBK....', '..KBBBBRBBBBK...', '.KBBBBBBBBBBBK..', '.......K........', 'KKKKKKKKKKKKKKKK', '.KWWWWWWWWWWWWK.', '..KKKKKKKKKKKK..'], {K: SM_K, B: '#22222c', R: '#c0392b', W: '#8a5a32'}),
  powder: pxIcon(['....KKKKKK....', '..KKLLLLLLKK..', '.KLBBBBBBBBLK.', 'KbBBBWWWBBBBbK', 'KSSSWKWKWSSSSK', 'KbBBBWWWBBBBbK', 'KbBBBBWBBBBBbK', 'KSSSSSSSSSSSSK', 'KbBBBBBBBBBBbK', '.KLBBBBBBBBLK.', '..KKbbbbbbKK..', '....KKKKKK....'], {K: SM_K, L: '#e5ae58', B: '#5a3220', b: '#3a2014', S: '#8b9bb4', W: '#ffffff'}),
  timber: pxIcon(['KKKKKKKKKKKKKK', 'KLLLLLLLLLLLLK', 'KBKKKKKKKKKKBK', 'KBKLLBBBBBLKBK', 'KBK.KLBBBK.KBK', 'KBK..KLBK..KBK', 'KBK..KBLK..KBK', 'KBK.KBBBLK.KBK', 'KBKLBBBBBLLKBK', 'KBKKKKKKKKKKBK', 'KbbbbbbbbbbbbK', 'KKKKKKKKKKKKKK'], {K: SM_K, L: '#e5ae58', B: '#b86f3d', b: '#733e39'}),
  chest: pxIcon(['..KKKKKKKKKK..', '.KRRRRRRRRRRK.', 'KRrrrrrrrrrrRK', 'KSSSSSKKSSSSSK', 'KBBBBKYYKBBBBK', 'KBBBBKYYKBBBBK', 'KbBBBBKKBBBBbK', 'KSSSSSSSSSSSSK', 'KbbbbbbbbbbbbK', '.KKKKKKKKKKKK.'], {K: SM_K, R: '#a82424', r: '#5a1414', S: '#8b9bb4', B: '#b86f3d', b: '#733e39', Y: '#ffd25e'}),
};
const smIconImg = (k, sc) => { const im = SM_ICON[k]; if (!im) return ''; if (!im._u) im._u = im.toDataURL(); return `<img src="${im._u}" width="${im.width * sc}" height="${im.height * sc}" alt="" style="image-rendering:pixelated">`; };

/* ---------- start: the json; the island into the sea's own list; her brig and the black sails as stacks; naval.js's tables ---------- */
const smV = f => f + '?v=' + (typeof av === 'function' ? av(f) : BUILD);
function smugLoad() { if (typeof OC === 'undefined' || !OC.J || typeof SEH === 'undefined') return Promise.resolve();
  return fetch(smV('assets/smug/smug.json')).then(r => r.json()).then(J => { SMG.J = J; const I = J.isle; I.dir = 'assets/smug/'; I.sheet = 'smug/props'; I.rects = J.props;
    seaAddIsle('smug', I); SMG.I = OC.J.isles.smug;
    SMG.moor = OC.moors.findIndex(q => q.id === 'smug' && !q.big); SMG.big = OC.moors.findIndex(q => q.id === 'smug' && q.big);
    if (STACK.nv_brig) STACK.sm_brig = Object.assign({}, STACK.nv_brig);
    if (typeof NK !== 'undefined' && NK.brig) NK.isla = Object.assign({}, NK.brig, {st: 'sm_brig', k: 'smbrig', hp: 1150, duelV: 92, turn: 1.3, keep: 150, gap: 4.4, dmg: 8, heavy: 7, round: 5, bar: 34});
    if (SEA3D && NK.isla) Object.assign(NK.isla, {duelV: 88, keep: 114});   // (as w3ship.js changes the hunters: the block ships fight nearer)
    if (typeof VES !== 'undefined' && VES.nvbrig) VES.smbrig = Object.assign({}, VES.nvbrig, {st: 'sm_brig'});
    if (typeof NV !== 'undefined' && NV.J && NV.J.brig) NV.J.isla = NV.J.brig;
    smWrap(); }).catch(e => console.warn('smug', e)); }
// pictures: the people when you come near the cove; her brig when you are near it (or the duel); the black sails only once you fly them
function smArt() { if (SMG.art) return SMG.art; return SMG.art = load('smug/people', 'assets/smug/people.png').then(() => { const im = IMG['smug/people'], P = SMG.J.people;
    for (const k of SM_PPL) { const f = makeDir(seaCut(im, P.rects[k]), false, (P.eyes[k] || []).filter(e => e[2] === 2)); SP['sm_' + k] = {front: f, back: f, right: f, left: f}; } SMG.ok = true; }).catch(e => { SMG.art = null; console.warn('smug', e); }); }
function smBrigArt() { if (sm3()) return SM3.ready(); if (SMG.bArt) return SMG.bArt; return SMG.bArt = load('stack/sm_brig', 'assets/smug/brig.png').then(() => { SMG.bOk = true; }).catch(() => { SMG.bArt = null; }); }
function smSailsArt() { return Promise.resolve(); }   // (the black sails are a recolour now: nothing to fetch)

/* ---------- where things are ---------- */
const smAt = k => { const I = SMG.I, p = I.spots[k]; return [I.x + p[0], I.y + p[1]]; };
const smOn = (m, pad) => { const I = SMG.I; pad = pad || 0; return !!I && m.x > I.x - pad && m.x < I.x + I.w + pad && m.y > I.y - pad && m.y < I.y + I.h + pad; };
const smInner = (x, y) => { const I = SMG.I, N = I.inner; return ((x - I.x - N.cx) / N.rx) ** 2 + ((y - I.y - N.cy) / N.ry) ** 2 <= 1; };
function smIslaAt() { if (SMG.laugh && SMG.lAt) return SMG.lAt; return smAt('isla'); }
const smWho = k => k === 'isla' ? smIslaAt() : smAt(k);
const smCanDuel = () => smS() >= 11 && !smMap() && typeof PQ !== 'undefined' && PQ.ship && window.krLaunched && krLaunched();
const smArmed = () => typeof NV !== 'undefined' && (NV.st.g | 0) > 0 && (typeof nvGunsOn !== 'function' || nvGunsOn(-1).length + nvGunsOn(1).length > 0);   // (every gun smashed is no guns: you could not fire one shot at her)

/* ---------- THE PEOPLE: drawn as the cast are (sea.js draws them in its sort) ---------- */
function smPeople(m, t) { if (!SMG.I || !smOn(m, 300)) return []; if (!SMG.ok) { smArt(); return []; } const out = [], T = SMG.talk;
  for (const k of SM_PPL) { if (k === 'isla' && SMG.duel) continue; const P = smWho(k), dx = m.x - P[0], dy = m.y - P[1], talking = T && T.who === k;
    out.push({e: SMG.npc[k], name: 'sm_' + k, dir: Math.hypot(dx, dy) < 70 ? dirFrom(dx, dy) : 'front', x: P[0], ...(sm3() ? {y: P[1], up3: seaHigh(P[0], P[1]) + (talking ? Math.round(Math.abs(Math.sin(t / 170))) : 0)} : {y: P[1] - (talking ? Math.round(Math.abs(Math.sin(t / 170))) : 0)}), sortY: P[1], t, phase: 300 + SM_PPL.indexOf(k) * 170, walk: false}); }
  return out; }

/* ---------- TALK: the night-film subtitles (mine.js sayLine), tap to go on ---------- */
function smTalk(k) { const m = WL.me, now = performance.now(); if (SMG.talk || now < SMG.coolT || SMG.duel || SMG.scene || smS() < 11) return; const P = smWho(k); m.dir = dirFrom(P[0] - m.x, P[1] - m.y); m.path = []; m.todo = null; m.walk = false;
  let L, end = null; const pick = A => A[Math.floor(Math.random() * A.length)];
  if (k === 'isla') { if (smMap()) L = pick(ISLA_DONE); else if (!SML.met && !(SMG.sm && SMG.sm.met) && !SMG.met) { L = ISLA_FIRST; end = () => { SMG.met = true; try { localStorage.setItem('m2_sm_met', '1'); } catch (e) {} }; }
    else if (!smArmed()) L = pick(ISLA_NOGUNS); else { L = pick(ISLA_AGAIN); SMG.askNo = false; } }   // (you came back to her yourself: her wager is asked again)
  else if (k === 'barkeep') { L = pick(SM_LINES.barkeep); end = smShopOpen; }
  else L = pick(SM_LINES[k]);
  SMG.talk = {L, i: 0, who: k, end}; sfx('pip'); sayLine(L[0], 'sm_' + k); }
try { SMG.met = localStorage.getItem('m2_sm_met') === '1'; } catch (e) {}
function smTalkNext() { const T = SMG.talk; if (!T) return; if (sayTyping()) { sayFinish(); return; } if (++T.i < T.L.length) { sfx('pip'); sayLine(T.L[T.i], 'sm_' + T.who); return; } const e = T.end; smHush(); if (e) e(); }
function smHush() { SMG.talk = null; SMG.coolT = performance.now() + 700; sayOff(); }
function smWalkUp(m, J) { if (!SMG.ok || SMG.talk || performance.now() < (SMG.lostT || 0) || OC.sail || seaBusy() || SMG.duel || SMG.scene || smS() < 11 || !J || !smOn(m)) return false; const jl = Math.hypot(J.x, J.y); if (jl < .3) return false;
  for (const k of SM_PPL) { const P = smWho(k), dx = P[0] - m.x, dy = P[1] - m.y, d = Math.hypot(dx, dy); if (d < 22 && d > 0 && (J.x * dx + J.y * dy) / (jl * d) > .55) { smTalk(k); return !!SMG.talk; } }
  return false; }

/* ---------- THE DUEL ---------- */
// THE ASK (2 Dec, his call: the cannon button was confusing): walk up to her or her den, a small panel asks; it does not stop you walking away
(() => { const a = document.createElement('div'); a.className = 'panel'; a.id = 'smAsk';
  a.innerHTML = '<h3>Duel Isla?</h3><div class="small">Her wager: the Fog Chart.</div><div class="row"><button class="btn red" id="smAskGo">Start duel</button><button class="btn" id="smAskNo">Not now</button></div>';
  (document.querySelector('#townHud') || document.body).appendChild(a); a.addEventListener('pointerdown', e => e.stopPropagation());
  a.querySelector('#smAskGo').onclick = () => { a.classList.remove('on'); smDuelAsk(); };
  a.querySelector('#smAskNo').onclick = () => { a.classList.remove('on'); SMG.askNo = true; sfx('close'); };
  const st = document.createElement('style'); st.textContent = '#phone.smCut .rndBtn,#phone.smCut #pqBtn,#phone.smCut #fishRodBtn{display:none!important}'
    + '#smAsk{position:absolute;left:66px;right:7px;top:calc(50px + env(safe-area-inset-top));z-index:11;display:none;padding:10px 12px 12px;text-align:center;pointer-events:auto}#smAsk.on{display:block;animation:daIn .25s ease-out}'
    + '#smAsk h3{font-size:20px;margin-bottom:2px}#smAsk .row{justify-content:center;margin-top:10px}#phone.land #smAsk{top:54px;left:calc(72px + var(--sl,0px));right:auto;width:min(236px,34%)}'
    + '#smBoss{position:absolute;left:50%;top:calc(52px + env(safe-area-inset-top));transform:translateX(-50%);width:min(300px,72%);z-index:8;display:none;pointer-events:none;text-align:center}#smBoss.on{display:block}'
    + '#smBoss b{display:block;font-size:12px;letter-spacing:2px;color:#ffd9cf;text-shadow:0 2px 0 #1a1430;margin-bottom:4px}'
    + '#smBoss i{display:block;height:10px;background:#3a3052;border:3px solid #1a1430;border-radius:3px;box-shadow:0 3px 0 #0007;overflow:hidden}#smBoss i u{display:block;height:100%;width:100%;background:#e43b44;box-shadow:inset 0 2px 0 #ff8a7a;transform-origin:0 50%;transition:transform .15s}'
    + '#phone.land #smBoss{top:46px}';
  document.head.appendChild(st);
  const d = document.createElement('div'); d.id = 'smBoss'; d.innerHTML = `<b>${SM_ISLA.name}</b><i><u></u></i>`; (document.querySelector('#townHud') || document.body).appendChild(d); })();
// near her (wherever she stands) or in front of her den; pad widens it (walking away has to clear the wider ring before "Not now" is forgotten)
function smNearIsla(m, pad) { if (!SMG.I || !smOn(m)) return false; const P = smIslaAt(); if (Math.hypot(m.x - P[0], m.y - P[1]) < 40 + pad) return true;
  const I = SMG.I, dn = I.props.find(q => q.k === 'den'); if (!dn) return false; const r = SMG.J.props.den, cx = I.x + dn.x + r[2] / 2, by = I.y + dn.base;
  return Math.abs(m.x - cx) < r[2] / 2 + pad && m.y > by - 6 && m.y < by + 24 + pad; }
function smButtons(m) { const a = $('#smAsk'); if (!a) return; if (SMG.askNo && !smNearIsla(m, 18)) SMG.askNo = false;
  const on = !!(!SMG.askNo && performance.now() > (SMG.lostT || 0) && !document.querySelector('.modal.on') && SMG.ok && !SMG.talk && !SMG.duel && !SMG.scene && !SMG.pend && !OC.sail && !seaBusy() && !WL.fading
    && !(typeof nvFight === 'function' && nvFight()) && smCanDuel() && smArmed() && (SMG.met || SML.met) && smNearIsla(m, 0));   // (true or false, never nothing at all: that made it blink)
  if (on !== a.classList.contains('on')) { a.classList.toggle('on', on); if (on) sfx('pip'); } }
function smDuelAsk() { const m = WL.me; if (!m || SMG.duel || SMG.pend || !smCanDuel() || !smArmed() || (typeof nvFight === 'function' && nvFight())) return; sfx('click'); SMG.pend = true;
  ldWait(Promise.all([smBrigArt(), window.navArt ? navArt() : 0]), {live: () => scene === scenes.town && WL.me === m}).then(() => smOp('smDuel')).then(r => { SMG.pend = false; smTake(r); smDuelStart(); }, e => { SMG.pend = false; if (!e.left) wlSay(ldWhy(e, 'No connection. Try again.'), 'bad'); }); }
// at the wheel of The Reckoning, out in the bay, facing her: a short look at her (letterbox, the sting, her line), then the fight
function smHelm(m, x, y, a) { const B = PQ.ship; if (!OC.fleet.includes(B)) OC.fleet.push(B); B.at = -1; B.x = x; B.y = y; B.a = a; B.v = 0; B.av = 0; B.lock = false; OC.boat = B; OC.sail = true; OC.hop = OC.dock = null; OC.tgt = null; OC.auto = null;
  m.x = B.x; m.y = B.y; m.path = []; m.todo = null; m.walk = false; OC.camOk = false; if (window.pqArt) pqArt(); if (typeof NV !== 'undefined') { NV.deck = null; NV.next = performance.now() + 9e8; } netMove(); if (sm3()) SM3.snap(); }
function smDuelStart() { const m = WL.me, xf = $('#xfade'); if (SMG.talk) smHush(); document.querySelectorAll('.modal.on').forEach(q => q.classList.remove('on'));
  SMG.duel = {ph: 'fade', t: 0}; xf.classList.add('on'); if (typeof nvBakeRow === 'function' && !sm3()) { const at = Math.round(((SMN.anchor[2] - Math.PI / 2) / (Math.PI * 2) * 32 % 32 + 32) % 32); for (const r of [0, 1, 2]) nvBakeRow('sm_brig', r, null, at); }   // (her turned pictures baked while the look at her plays: never mid-fight)
  setTimeout(() => { if (!SMG.duel) { xf.classList.remove('on'); return; } smHelm(m, SMN.start[0], SMN.start[1], SMN.start[2]); SMG.duel = {ph: 'intro', t: 0}; document.querySelectorAll('.modal.on').forEach(q => q.classList.remove('on')); hallBars(true); $('#phone').classList.add('smCut'); sfx('sm_sting');
    smFadeUp(90); }, 300); }
// the black lifts: in the 3D world only once the place is there
function smFadeUp(ms) { const xf = $('#xfade'), t0 = performance.now(), go = () => { if (sm3() && SM3.wait() && performance.now() - t0 < 8000) setTimeout(go, 60); else xf.classList.remove('on'); }; setTimeout(go, ms); }
function smFoe() { const A = SMN.anchor, K = NK.isla; return sm3() ? Object.assign(SM3.her(), smFoeAt(A, K)) : smFoeAt(A, K); }
function smFoeAt(A, K) { return {x: A[0], y: A[1], a: A[2], v: 30, av: 0, kind: 'isla', k: 'smbrig', hp: K.hp, hp0: K.hp, age: 0, fire: 2.6, fog: 0, flash: 0, leave: 0, sink: null,
  ph: 1.3, mode: 'close', modeT: 3, limped: true, spots: [], emit: 0, wind: 0, isla: true}; }
function smFight() { const D = SMG.duel; D.ph = 'fight'; D.t = 0; hallBars(false); $('#phone').classList.remove('smCut'); sayOff();
  NV.kind = 'brig'; NV.encT = Math.max(0, NAV.kinds.brig.min - (SMN.min + 3)); NV.sunk = 0;   // (the duel has its own shortest time, functions/smug.js MIN_MS: with the hunting brig's 135 s she hung on at a sliver of health and could not be beaten)
  NV.hp = nrMax(); NV.dmN = 0; NV.spots.length = 0; NV.foes.push(D.H = smFoe()); if (typeof seaMusic === 'function') seaMusic('battle');
  $('#smBoss').classList.add('on'); smBossBar(1);
  if (window.bossFx) { const B = PQ.ship, f = []; for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2 + .4, r = 140 + (i % 2) * 110, x = B.x + Math.cos(a) * r, y = B.y + Math.sin(a) * r * (SEA3D ? 1 : .7); if (typeof seaMode !== 'function' || seaMode(x, y) === 'swim') f.push([x, y, i % 3 ? 1 : 2]); }
    bossFx.start({theme: 'sea', owner: 'smug', fires: f, intensity: .4}); if (bossFx.music) bossFx.music('isla'); } }   // (3 Dec, bossfx.js: rain, spray, burning wreckage round the duel, the red edges; naval.js feeds it and draws it)
function smBossBar(k) { if (window.bossFx && bossFx.bar) { const e = $('#smBoss'); if (e) e.classList.remove('on'); bossFx.bar({name: SM_ISLA.name, theme: 'isla', icon: 'ship'}); bossFx.barSet(k); return; }   // (3 Dec: the shared boss bar, bossfx.js)
  const u = $('#smBoss u'), w = 'scaleX(' + Math.max(0, Math.round(k * 100)) / 100 + ')'; if (u && u.style.transform !== w) u.style.transform = w; }
function smDuelTick(m, dt, t) { const D = SMG.duel; if (!D) return; if (D.ph === 'intro' && sm3() && SM3.wait()) return; D.t += dt;
  if (D.ph === 'intro') { const B = PQ.ship; if (B) { B.v = 0; B.av = 0; } if (D.t > 1.5 && !D.said) { D.said = true; sayLine(SM_DUEL_GO, 'sm_isla'); SMG.flapT = 0; } if (D.t > SMN.intro) smFight(); return; }
  if (D.ph === 'fight') { const H = D.H; if (!H) return; smBossBar(H.hp / H.hp0); if (sm3()) { OC.alArm = false; OC.alNo = performance.now() + 300; }   // (no landing by itself in the fight, sea.js seaAutoLand3: a turn close to a shore put you on the beach, and the duel was over without a word. A tap on the land still takes you there)
    if (!NV.foes.includes(H) && !H.strike) { smDuelEnd(); return; }   // (gone: she sailed off when you ran, or you were sunk and woke)
    if (H.strike) { H.strike.t += dt; if (H.strike.t > SMN.strike && !D.out) { D.out = true; smWinScene(); } } } }
function smDuelEnd() { const D = SMG.duel; SMG.duel = null; if (window.SM3) SM3.end(); if (window.bossFx && bossFx.owner === 'smug') bossFx.stop(); if (window.bossFx && bossFx.barHide) bossFx.barHide(); if (window.bossFx && bossFx.music) bossFx.music(null); $('#smBoss').classList.remove('on'); $('#phone').classList.remove('smCut'); hallBars(false); if (D && D.H) { const i = NV.foes.indexOf(D.H); if (i >= 0) NV.foes.splice(i, 1); }
  if (typeof seaMusic === 'function') seaMusic(null); }
// SHE STRIKES HER COLOURS: her hull at nothing, she does not sink. Her guns fall silent, she loses way, her flag comes down the mast (smFlagObj)
function smStrike(H) { if (H.strike) return; if (window.bossFx && bossFx.sting) bossFx.sting('win'); H.strike = {t: 0}; H.hp = 0; H.v *= .6; setTimeout(() => { NV.balls.length = 0; NV.marks.length = 0; }, 0);   // (not at once: naval.js is still going through its balls, and tripped over the empty list)
  NV.stop = Math.max(NV.stop, .14); NV.kick = 1; sfx('nv_crack'); setTimeout(() => sfx('sm_strike'), 400);
  if (typeof seaMusic === 'function') seaMusic(null); smOp('smWin').then(r => { SMG.won = r; smTake(r); }, e => { SMG.won = {err: e.message}; }); }
function smWinScene() { const m = WL.me, xf = $('#xfade'); xf.classList.add('on');
  setTimeout(() => { const D = SMG.duel; if (D && D.H) { const i = NV.foes.indexOf(D.H); if (i >= 0) NV.foes.splice(i, 1); } NV.kind = null; if (typeof nvClear === 'function') nvClear(); NV.next = performance.now() + 120000; smDuelEnd();
    OC.sail = false; OC.hop = OC.dock = null; OC.tgt = null; OC.auto = null; OC.boat = OC.mine; if (PQ.ship && SMG.big >= 0) { PQ.ship.lock = false; seaMoorBoat(SMG.big, PQ.ship); }
    const p = smAt('win'); m.x = p[0]; m.y = p[1]; m.dir = 'left'; m.path = []; m.todo = null; m.walk = false; OC.camOk = false; netMove(); if (sm3()) SM3.snap();
    if (SMG.won && SMG.won.err) { smFadeUp(90); wlSay(SMG.won.err, 'bad'); SMG.won = null; return; }
    SMG.scene = {k: 'win', t: 0}; hallBars(true); $('#phone').classList.add('smCut'); smFadeUp(120);
    const t0 = performance.now(), say = () => { if (!SMG.scene) return; if (sm3() && SM3.wait() && performance.now() - t0 < 8000) { setTimeout(say, 300); return; } SMG.talk = {L: ISLA_WIN, i: 0, who: 'isla', end: smGive}; sfx('pip'); sayLine(ISLA_WIN[0], 'sm_isla'); }; setTimeout(say, 900); }, 320); }
function smGive() { hallBars(false); $('#phone').classList.remove('smCut'); SMG.scene = null; sfx('sm_win');
  const go = () => itemGot('THE FOG CHART', SM_ICON.chart, '255,220,150', smChartShow);
  if (SMG.won && SMG.won.got != null) { go(); SMG.won = null; return; }
  smOp('smWin').then(r => { smTake(r); go(); }, e => { if (smMap()) go(); else wlSay(e.message, 'bad'); }); }
// naval.js, wrapped: her mind, her striking, the powder, a lost duel
function smNavWrap() { if (smNavWrap.done || typeof nvFoeTick !== 'function') return; smNavWrap.done = true;
  { const ft = nvFoeTick; nvFoeTick = function (H, T, m, dt, t) { if (!H.isla) return ft.apply(this, arguments);
      if (H.strike) { H.v *= Math.max(0, 1 - dt * .9); H.x += Math.cos(H.a) * H.v * dt; H.y += Math.sin(H.a) * H.v * dt; H.flash = Math.max(0, H.flash - dt); if (typeof seaTrail === 'function') seaTrail(H, dt); if (typeof nvFoeBurn === 'function') nvFoeBurn(H, dt); return; }
      H.age = Math.min(H.age, 10);   // (no time limit: she fights it out)
      if (H.modeT - dt <= 0 && H.mode !== 'limp' && H.fog <= 0) { const r = Math.random(); H.mode = r < .3 ? 'cross' : r < .55 ? 'stern' : 'broad'; H.modeT = smRnd(6, 9.5); }   // (a little smarter than a hunter: more often after your bow or stern, to rake you)
      const out = ft.apply(this, arguments); if (H.leave && SMG.duel) { H.leave = 0; H.gone = true; } return out; }; }
  { const sh = nvSinkHim; nvSinkHim = function (H) { if (H && H.isla) { smStrike(H); return; } return sh.apply(this, arguments); }; }
  { const hh = nvHitHim; nvHitHim = function (H, b) { if (!SMG.powOn) return hh.apply(this, arguments); const d = NF.dmg; NF.dmg = d * 2; try { return hh.apply(this, arguments); } finally { NF.dmg = d; } }; }
  { const wk = nvWake; nvWake = function (m, S) { const duel = SMG.duel && SMG.duel.ph === 'fight'; const r = wk.apply(this, arguments); if (duel) try { smLost(m); } catch (e) { console.error(e); } return r; }; } }
function smLost(m) { smDuelEnd(); if (m.loc !== SEA || !SMG.I) return; OC.sail = false; OC.boat = OC.mine; if (PQ.ship && SMG.big >= 0) { PQ.ship.lock = false; seaMoorBoat(SMG.big, PQ.ship); }
  const p = smAt('wake'); m.x = p[0]; m.y = p[1]; m.dir = 'front'; m.path = []; m.todo = null; m.walk = false; OC.camOk = false; isleArt(SMG.I); netMove(); if (sm3()) SM3.snap(); SMG.lostT = performance.now() + 1500;
  SMG.laugh = performance.now() + 30000; SMG.lAt = sm3() ? SM3.beside(p) : [p[0] - 22, p[1] + 4]; setTimeout(() => { sfx('sm_laugh'); SMG.talk = {L: ISLA_LOST, i: 0, who: 'isla', end: null}; sayLine(ISLA_LOST[0], 'sm_isla'); }, 1400); }
// DOUBLE POWDER: when a fight begins (a hunter or her), one keg is spent and every ball you land hits twice as hard until it ends
function smPowderTick() { if (typeof NV === 'undefined') return; const fight = NV.foes.length > 0; if (fight && !SMG.inFight) { SMG.inFight = true; SMG.powOn = false;
    if ((SMG.sm.pow | 0) > 0 && OC.sail && typeof nvSailHer === 'function' && nvSailHer()) smOp('smPowder').then(r => { smTake(r); SMG.powOn = true; headSay(WL.me, `${smIconImg('powder', 2)} <b>x2</b>`, {t: 2.4, cls: 'res'}); sfx('nv_load'); }, () => {}); }
  else if (!fight && SMG.inFight) { SMG.inFight = false; SMG.powOn = false; } }

/* ---------- HER FLAG (at anchor, in the duel, struck) and her brig at anchor ---------- */
function smFlagDraw(H, z, t, bob) { const p = nvOn(H, 0, -22, 0), x = X(p[0]), y = Y(p[1]) - z - bob, f = Math.floor(t / 180) % 2, W = NV.wind || {x: 1};
  const sd = W.x >= 0 ? 1 : -1; lx.fillStyle = SM_K; lx.fillRect(x, y - 1, 1, 2);
  for (let i = 0; i < 9; i++) { const dy = Math.round(Math.sin(i * .9 + t / 140) * (i / 9) * 1.2); const cx = x + sd * (1 + i);
    lx.fillStyle = SM_K; lx.fillRect(cx, y - 1 + dy, 1, 7); lx.fillStyle = '#16141c'; lx.fillRect(cx, y + dy, 1, 5);
    if (i >= 3 && i <= 5) { lx.fillStyle = '#d23a32'; lx.fillRect(cx, y + 1 + dy, 1, i === 4 ? 3 : 2); } }   // black, a red mark
  lx.fillStyle = f ? '#3a3448' : '#2a2632'; lx.fillRect(x + sd * 9, y + Math.round(Math.sin(9 * .9 + t / 140) * 1.2), 1, 5); }
function smBrigObjs(out, m, t) { if (sm3()) return SM3.brig(out, m, t); if (typeof NV === 'undefined' || !STACK.sm_brig) return; const D = SMG.duel, A = SMN.anchor;
  // at anchor (not while she is out fighting): one of her baked angles, a gentle bob, her flag
  if (!(D && D.ph === 'fight')) { if (Math.hypot(m.x - A[0], m.y - A[1]) > 900) return; smBrigArt(); if (!SMG.bOk) return;
    const H = SMG.anc || (SMG.anc = {x: A[0], y: A[1], a: A[2], ph: .7}); const ai = nvAngle(H, 32), im = stackFrame('sm_brig', 0, ai); if (!im) return;
    out.push({img: SEA_BLANK, x: 0, y: 0, base: H.y - .3, after() { const S = STACK.sm_brig, h = Math.round(S.s * .55), bob = Math.round(Math.sin(t * .0018 + H.ph) * .8), cx = XP(H.x), cy = YP(H.y), oy = -(im.height - 2 - Math.round(h / 2)) - bob;
      lx.drawImage(im, cx - (im.width >> 1), cy + oy); smFlagDraw(H, 84, t, bob); }});
    if (!SMG.ancR || t - SMG.ancR > 900) { SMG.ancR = t; seaStamp('ring', A[0] + smRnd(-40, 40), A[1] + smRnd(-8, 8), 0, 0, .45); }
    return; }
  const H = D.H; if (!H || H.sink) return; const z = H.strike ? 84 - (84 - 14) * ease(Math.min(1, H.strike.t / 2.6)) : 84;
  if (H.strike && H.strike.t > 2.6) return;   // (down: gone into her deck)
  out.push({img: SEA_BLANK, x: 0, y: 0, base: H.y - .29, after() { const bob = Math.round(Math.sin(t * .0026 + H.ph) * .8); smFlagDraw(H, z, t, bob); }}); }

/* ---------- TORCHLIGHT: inside the ring it is dusk; the flames live; their light falls round them ---------- */
const SM_FL = ['#fff2a8', '#ffd25e', '#ff9a3a', '#e8501e'];
function smShade() { if (SMG.shade) return SMG.shade; const I = SMG.I, N = I.inner, c = mk(I.w, I.h), x = c.getContext('2d'), d = x.createImageData(I.w, I.h), p = d.data, BY = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  for (let y = 0; y < I.h; y++) for (let X0 = 0; X0 < I.w; X0++) { const e = Math.sqrt(((X0 - N.cx) / N.rx) ** 2 + ((y - N.cy) / N.ry) ** 2); if (e > 1.08) continue; const k = e < .9 ? 1 : 1 - (e - .9) / .18;   // (its edge: thinned out in dithered steps)
    if (BY[y & 3][X0 & 3] >= 16 * k) continue; const i = (y * I.w + X0) * 4; p[i] = 18; p[i + 1] = 12; p[i + 2] = 46; p[i + 3] = 92; }
  x.putImageData(d, 0, 0); return SMG.shade = c; }
function smGlowSpr() { if (SMG.glow) return SMG.glow; const out = {}; for (const [k, r, col] of [['t', 26, '255,170,70'], ['l', 20, '255,200,110'], ['w', 16, '255,180,90']]) { const c = mk(r * 2, r * 2), x = c.getContext('2d'), g = x.createRadialGradient(r, r, 0, r, r, r);
    g.addColorStop(0, `rgba(${col},.42)`); g.addColorStop(.45, `rgba(${col},.16)`); g.addColorStop(1, `rgba(${col},0)`); x.fillStyle = g; x.fillRect(0, 0, r * 2, r * 2); out[k] = c; } return SMG.glow = out; }
function smLightObjs(out, m, t, onScr) { const I = SMG.I, A = OC.isle.smug; if (!I || !A || !A.ok || !onScr(I.x, I.y - 20, I.w, I.h + 20)) return;
  // the living flames: on each torch's bowl, sorted just in front of the torch
  for (const G of I.glows) { if (G[2] !== 't') continue; const gx = I.x + G[0], gy = I.y + G[1], ph = G[0] * .37;
    out.push({img: SEA_BLANK, x: 0, y: 0, base: gy + 40, after() { const x = X(gx), y = Y(gy) + 1, f = (Math.floor(t / 95 + ph * 3) % 4), h = 4 + (f === 1 ? 1 : f === 3 ? -1 : 0);
      lx.fillStyle = SM_FL[3]; lx.fillRect(x - 2, y - 1, 4, 2); lx.fillStyle = SM_FL[2]; lx.fillRect(x - 1 - (f & 1), y - h + 1, 3, h); lx.fillStyle = SM_FL[1]; lx.fillRect(x - (f >> 1 & 1), y - h + 2, 2, h - 2); lx.fillStyle = SM_FL[0]; lx.fillRect(x, y - 2, 1, 2);
      if (f === 2) { lx.fillStyle = SM_FL[1]; lx.fillRect(x + 1, y - h - 1, 1, 1); } }}); }
  // the dusk over the hidden cove, then the light: over everything there (people too), under the screen's own things
  out.push({img: SEA_BLANK, x: 0, y: 0, base: 1e9 - 3, after() { const t0 = performance.now(); lx.drawImage(smShade(), X(I.x), Y(I.y)); const S = smGlowSpr(); lx.globalCompositeOperation = 'lighter';
    for (const G of I.glows) { const s = S[G[2]], fl = G[2] === 't' ? .82 + .18 * Math.sin(t / 90 + G[0]) * Math.sin(t / 37 + G[1]) : .92 + .08 * Math.sin(t / 400 + G[0]); lx.globalAlpha = fl;
      lx.drawImage(s, X(I.x + G[0]) - (s.width >> 1), Y(I.y + G[1]) - (s.height >> 1)); }
    lx.globalAlpha = 1; lx.globalCompositeOperation = 'source-over'; SMG.lightMs = performance.now() - t0; }}); }

/* ---------- THE BLACK SAILS (2 Dec, his yes: a recolour, no extra picture): each turned picture of The Reckoning's rig row is painted over once,
   canvas colours to black and ropes to dark plum (the same table make_smug.py used), and kept in place of the plain one. No second sheet in memory. ---------- */
const SM_BSMAP = new Map([['b8ad94', '121218'], ['ddd3b8', '22222c'], ['f4eedc', '3a3a48'], ['8a7d66', '2a1e2a'], ['a89a7e', '3a2a3a'], ['c4b89c', '4e3a4e'],
  ['6a7f8a', '1a1a24'], ['8fa3ad', '2a2a36'], ['b8c8d0', '40404e']].map(([f, t]) => [parseInt(f, 16), [parseInt(t.slice(0, 2), 16), parseInt(t.slice(2, 4), 16), parseInt(t.slice(4), 16)]]));
SMG.bsFr = {};
function smBlacken(f) { const c = mk(f.width, f.height), x = c.getContext('2d'); x.drawImage(f, 0, 0); const d = x.getImageData(0, 0, c.width, c.height), p = d.data;
  if (f._shp) {   // (3 Dec: her new part art, pirate.js SHP: its canvas is its own palette, so every sail pixel - light, hardly any colour - goes charcoal by its own lightness)
    for (let i = 0; i < p.length; i += 4) { if (!p[i + 3]) continue; const r = p[i], g = p[i + 1], b = p[i + 2], mx = Math.max(r, g, b), mn = Math.min(r, g, b); if (mx - mn >= 75 || r < 110 || r - b >= 75) continue;
      const v = Math.min(1, Math.max(0, ((r * 30 + g * 59 + b * 11) / 100 - 120) / 120)), d = Math.round(18 + v * 42); p[i] = d; p[i + 1] = d; p[i + 2] = d + 12; } }
  else for (let i = 0; i < p.length; i += 4) { if (!p[i + 3]) continue; const t = SM_BSMAP.get((p[i] << 16) | (p[i + 1] << 8) | p[i + 2]); if (t) { p[i] = t[0]; p[i + 1] = t[1]; p[i + 2] = t[2]; } }
  x.putImageData(d, 0, 0); if (f._shp) c._shp = 1; return c; }
function smSailsWrap() { const sf = stackFrame; stackFrame = function (name, row, ai, tint) { if (name === 'pq_ship' && row === ((typeof VES !== 'undefined' && VES.blight && VES.blight.rig) || 2) && smSailsOn() && smS() >= 11) {
    const k = row + '|' + ai + '|' + (tint || ''); if (SMG.bsFr[k]) return SMG.bsFr[k]; const f = sf.apply(this, arguments); if (!f) return f;
    delete STK.fr['pq_ship' + k]; return SMG.bsFr[k] = smBlacken(f); }
  return sf.apply(this, arguments); }; }

/* ---------- THE SMUGGLERS' MARKET ---------- */
(() => { const ref = $('#beerModal'), d = document.createElement('div'); d.className = 'modal panel'; d.id = 'smShop';
  d.innerHTML = `<div class="mhead"><b>SMUGGLERS' MARKET</b><span class="wal" id="smHave"></span><button class="btn dark" id="smShopX">${typeof ic === 'function' ? ic('cross', 2, 'solo') : 'X'}</button></div><div id="smItems"></div>`;
  ref.parentNode.insertBefore(d, ref); d.querySelector('#smShopX').onclick = () => { d.classList.remove('on'); sfx('close'); };
  const st = document.createElement('style'); st.textContent = '#smShop{z-index:12}'
    + '#smItems .jrod{display:flex;align-items:center;gap:10px;margin-top:6px}#smItems .jt{flex:1;min-width:0}#smItems .jimg{width:48px;height:44px;display:flex;align-items:center;justify-content:center}#smItems .btn{min-width:96px;line-height:1.15}'
    + '#smShop{text-align:left}#smShop .mhead b{line-height:1}#smShop #smHave{font-size:14px}#smItems .smN{font-size:12px;opacity:.8;margin-left:4px}';
  document.head.appendChild(st);
  d.addEventListener('click', e => { const b = e.target.closest('button[data-k]'); if (b) smBuy(b.dataset.k, b); const f = e.target.closest('button[data-fly]'); if (f) { SM_BS = !SM_BS; try { localStorage.setItem('m2_sm_bs', SM_BS ? '1' : '0'); } catch (_) {} sfx('click'); if (SM_BS) smSailsArt(); smShopUI(); } }); })();
function smShopOpen() { document.querySelectorAll('.modal.on').forEach(q => q.classList.remove('on')); paintCoins(); smShopUI(); $('#smShop').classList.add('on'); sfx('pq_note'); }
function smShopUI() { const ci = typeof cryImg === 'function' ? cryImg(2) : '', S = SMG.sm || {}, dmg = typeof NV !== 'undefined' && Object.keys(NV.dm || {}).length > 0;
  $('#smHave').innerHTML = `${ci} ${smCry()}`;
  $('#smItems').innerHTML = SMN.shop.map(q => { const own = q.id === 'sails' && S.sails, n = q.id === 'powder' ? S.pow | 0 : 0, full = q.id === 'powder' && n >= SMN.maxPow, idle = q.id === 'timber' && !dmg;
    const can = !own && !full && !idle && coins >= q.coins && (!q.cry || smCry() >= q.cry), cost = `${ic('coin', 2)} ${q.coins.toLocaleString()}` + (q.cry ? `<br>${ci} ${q.cry}` : '');
    const btn = own ? `<button class="btn dark" data-fly="1">${SM_BS ? 'Stow' : 'Fly'}</button>` : `<button class="btn go" data-k="${q.id}"${can ? '' : ' disabled'}>${cost}</button>`;
    return `<div class="jrod${own ? ' on' : ''}"><div class="jimg">${smIconImg(q.id, 3)}</div><div class="jt"><b>${q.name}</b>${n ? `<span class="smN">x${n}</span>` : ''}</div>${btn}</div>`; }).join(''); }
async function smBuy(id, b) { if (b.disabled) return; b.disabled = true; try { const r = await smOp('smBuy', {id}); smTake(r); sfx('coin');
    if (id === 'sails') { SM_BS = true; try { localStorage.setItem('m2_sm_bs', '1'); } catch (e) {} smSailsArt(); }
    if (id === 'timber' && typeof NV !== 'undefined') { NV.dm = {}; if (NV.baked) NV.baked.ship = null; }
    if (id === 'chest' && r && r.loot) { const L = r.loot, ci = typeof cryImg === 'function' ? cryImg(2) : '', wI = window.matIcon ? matIcon('wood') : '', iI = typeof nvImg === 'function' && typeof NV_PLATE !== 'undefined' ? nvImg(NV_PLATE, 2) : '';
      const name = L.coins ? L.coins.toLocaleString() + ' COINS' : L.cry ? L.cry + ' CRYSTALS' : (L.wood | 0) + ' WOOD + ' + (L.iron | 0) + ' IRON';
      if (L.coins >= 25000) setTimeout(() => sfx('sm_win'), 300); itemGot(name, SM_ICON.chest, L.coins >= 25000 ? '255,210,94' : '255,170,120', smShopOpen); paintCoins(); return; }
    const it = SMN.shop.find(q => q.id === id); wlSay(it.name + '!', 'good'); } catch (e) { wlSay(e.message, 'bad'); } paintCoins(); smShopUI(); }

/* ---------- THE FOG CHART: its three torn pieces slide together (the YOU GOT card's OK opens it; the quest panel shows it again) ---------- */
(() => { const ref = $('#beerModal'), d = document.createElement('div'); d.className = 'modal'; d.id = 'smChart'; d.innerHTML = '<canvas width="168" height="112"></canvas>'; ref.parentNode.insertBefore(d, ref);
  d.onclick = () => { d.classList.remove('on'); sfx('close'); };
  document.addEventListener('pointerdown', e => { if (!d.classList.contains('on') || d.contains(e.target)) return; e.stopPropagation(); e.preventDefault(); d.onclick(); }, true);   // (it has no cross: a tap beside it puts it away as well)
  const st = document.createElement('style'); st.textContent = '#smChart{z-index:10;bottom:auto;top:calc(110px + env(safe-area-inset-top));padding:12px;background:#16233f;border:3px solid #1a1430;border-radius:6px;box-shadow:0 5px 0 #0009;text-align:center}'
    + '#smChart canvas{width:336px;max-width:78vw;height:auto;image-rendering:pixelated;display:block;margin:0 auto}#phone.land #smChart{top:14px;left:0;right:0;margin:0 auto;width:min(430px,70vw)}';
  document.head.appendChild(st); })();
function smChartArt() { if (SMG.chart) return SMG.chart; const W = 160, H = 104, c = mk(W, H), x = c.getContext('2d'); x.imageSmoothingEnabled = false;
  const r = (a, b, w, h, col) => { x.fillStyle = col; x.fillRect(a, b, w, h); };
  r(2, 2, W - 4, H - 4, '#f4e3b0'); for (let i = 0; i < 260; i++) { const a = (i * 37) % (W - 8) + 4, b = (i * 53) % (H - 8) + 4; r(a, b, 1, 1, i % 3 ? '#e8d090' : '#d9bd7a'); }   // the parchment, flecked
  r(2, 2, W - 4, 2, '#c9a35a'); r(2, H - 4, W - 4, 2, '#c9a35a'); r(2, 2, 2, H - 4, '#c9a35a'); r(W - 4, 2, 2, H - 4, '#c9a35a');
  // THE FOG: a broad band of swirls across the middle (grey-violet, drawn in the chart's ink)
  for (let k = 0; k < 46; k++) { const a = 30 + (k * 23) % 96, b = 16 + (k * 41) % 66, rr = 3 + (k % 4); x.fillStyle = k % 3 ? '#b7aecb' : '#9d93b8';
    for (let yy = -rr; yy <= rr; yy++) for (let xx = -rr * 2; xx <= rr * 2; xx++) if ((xx * xx) / 4 + yy * yy <= rr * rr && (xx + yy + k) % 2) x.fillRect(a + xx, b + yy, 1, 1); }
  // the land you leave (bottom left), a little ship, and the skull island (top right) past the fog
  x.fillStyle = '#8fb38a'; for (let yy = 80; yy < 98; yy++) for (let xx = 6; xx < 34 - (yy - 80) * .4; xx++) if ((xx * 7 + yy * 3) % 11) x.fillRect(xx, yy, 1, 1);
  const ship = pxIcon(['...K...', '..KWK..', '.KWWWK.', '...K...', 'KBBBBBK', '.KBBBK.'], {K: SM_K, W: '#ffffff', B: '#8a5a32'}); x.drawImage(ship, 30, 84);
  const sk = window.jwSkull && jwSkull(); if (sk) { const t = mk(37, 35), y = t.getContext('2d'); y.imageSmoothingEnabled = false; y.drawImage(sk, 0, 0, sk.width, sk.height, 0, 0, 37, 35); y.globalCompositeOperation = 'source-atop'; y.fillStyle = 'rgba(90,40,40,.35)'; y.fillRect(0, 0, 37, 35); x.drawImage(t, 118, 6); }   // (31 Dec) only the skull is tinted: the parchment behind it turned into a grey square
  else { r(124, 10, 26, 22, '#6b5a4a'); r(128, 16, 6, 6, '#f4e3b0'); r(140, 16, 6, 6, '#f4e3b0'); r(134, 24, 4, 3, '#f4e3b0'); }
  // THE ROUTE: dashes winding through the fog, an X at the island
  const P = [[38, 86], [50, 78], [58, 66], [52, 54], [62, 44], [78, 48], [92, 40], [100, 28], [114, 24], [126, 26]]; x.fillStyle = '#c0392b'; let n = 0;
  for (let i = 1; i < P.length; i++) { const [a0, b0] = P[i - 1], [a1, b1] = P[i], L = Math.ceil(Math.hypot(a1 - a0, b1 - b0)); for (let k = 0; k < L; k++) { if ((n++ % 5) > 2) continue; x.fillRect(Math.round(a0 + (a1 - a0) * k / L), Math.round(b0 + (b1 - b0) * k / L), 2, 2); } }
  r(124, 22, 2, 2, '#7a1f1f'); r(128, 26, 2, 2, '#7a1f1f'); r(128, 22, 2, 2, '#7a1f1f'); r(124, 26, 2, 2, '#7a1f1f'); r(126, 24, 2, 2, '#7a1f1f');
  r(10, 10, 9, 1, '#4a2a1c'); r(14, 6, 1, 9, '#4a2a1c'); r(13, 7, 3, 1, '#4a2a1c');   // a compass mark
  if (!sk && window.jwArt) { const a = jwArt(); if (a && a.then) a.then(() => { SMG.chart = null; if ($('#smChart').classList.contains('on')) smChartShow(2); }); return c; }   // (his island's picture not in yet: drawn plain this once)
  return SMG.chart = c; }
// the tears: two jagged lines down it (made once), each piece is clipped by them
function smTears() { if (SMG.tears) return SMG.tears; const T = []; for (const x0 of [56, 108]) { const L = []; for (let y = 0; y <= 104; y += 4) L.push([x0 + Math.round(Math.sin(y * .7 + x0) * 3 + ((y * 13 + x0) % 5) - 2), y]); T.push(L); } return SMG.tears = T; }
function smChartShow(instant) { const d = $('#smChart'), c = d.querySelector('canvas'), x = c.getContext('2d'), art = smChartArt(), T = smTears(); document.querySelectorAll('.modal.on').forEach(q => q.classList.remove('on')); d.classList.add('on'); if (instant !== 2) sfx('sm_paper');
  const t0 = performance.now(), D = instant ? 0 : 1300, from = [[-46, 10, -.12], [0, -40, .05], [46, 14, .1]];
  const draw = () => { const u = D ? Math.min(1, (performance.now() - t0) / D) : 1, e = ease(u); x.clearRect(0, 0, c.width, c.height); x.imageSmoothingEnabled = false;
    for (let i = 0; i < 3; i++) { const f = from[i], ox = Math.round(f[0] * (1 - e)), oy = Math.round(f[1] * (1 - e)); x.save(); x.translate(4 + ox, 4 + oy); x.beginPath();
      const L = i === 0 ? null : T[i - 1], R = i === 2 ? null : T[i];   // (round the piece: along the top, down its right tear, back along the bottom, up its left tear)
      x.moveTo(L ? L[0][0] : 0, 0); x.lineTo(R ? R[0][0] : 160, 0); if (R) for (const p of R) x.lineTo(p[0], p[1]); else x.lineTo(160, 104);
      x.lineTo(L ? L[L.length - 1][0] : 0, 104); if (L) for (let k = L.length - 1; k >= 0; k--) x.lineTo(L[k][0], L[k][1]); else x.lineTo(0, 0);
      x.closePath(); x.clip(); x.drawImage(art, 0, 0); x.restore(); }
    if (u >= 1) { x.fillStyle = 'rgba(201,163,90,.7)'; for (const L of T) for (const p of L) if (p[1] > 3 && p[1] < 98) x.fillRect(4 + p[0], 4 + p[1], 1, 3); }   // (joined: the tears show faintly)
    if (u < 1 && d.classList.contains('on')) requestAnimationFrame(draw); else if (u >= 1 && D && !draw.done) { draw.done = true; sfx('pq_knock'); } };
  draw(); }

/* ---------- THE QUEST BUTTON: step 11's goal and its three ticks, step 12's goal; the chart again from the panel ---------- */
if (typeof PQ_GOAL !== 'undefined') { PQ_GOAL[11] = 'Find what you need to cross the fog'; PQ_GOAL[12] = 'Cross the fog'; PQ_DONE[12] = 'Found the way through the fog'; }
const SM_B5 = [['ghost', 'Ghost crew'], ['lantern', 'Brinekin lantern'], ['map', 'Map through the fog']];
{ const st = document.createElement('style'); st.textContent = '#pqQuest .smB5{display:flex;flex-direction:column;gap:5px;margin:-4px 0 12px 4px}#pqQuest .smB5 div{display:flex;align-items:center;gap:8px;font-size:15px}'
    + '#pqQuest .smB5 .no{opacity:.6}#pqQuest .smB5 .bx{flex:none;width:14px;height:14px;box-sizing:border-box;border:3px solid #1a1430;background:#3a3052;box-shadow:inset 0 0 0 1px #6a6788}'; document.head.appendChild(st); }
function smQuestWrap() { if (typeof pqQuest !== 'function' || smQuestWrap.done) return; smQuestWrap.done = true; const pq = pqQuest;
  pqQuest = function () { const r = pq.apply(this, arguments); try { const q = $('#pqQuest'); if (!q) return r; q.querySelectorAll('.pqqk').forEach(k => { if (!k.textContent.trim()) k.remove(); });   // (no empty line for a step whose words are not written yet)
      let box = q.querySelector('.smB5'); if (box) box.remove(); if (smS() === 11) { const tick = typeof ic === 'function' ? ic('check', 2) : '';
        box = document.createElement('div'); box.className = 'smB5'; box.innerHTML = SM_B5.map(([k, n]) => window.b5Has && b5Has(k) ? `<div>${tick}<span>${n}</span></div>` : `<div class="no"><i class="bx"></i><span>${n}</span></div>`).join(''); q.querySelector('.pqqg').after(box); }
      const t = q.querySelector('.pqqt'); let cb = q.querySelector('#smQChart'); if (smMap() && t) { if (!cb) { cb = document.createElement('button'); cb.className = 'btn dark'; cb.id = 'smQChart'; cb.title = 'The fog chart'; cb.innerHTML = smIconImg('chart', 2); cb.onclick = () => { q.classList.remove('on'); smChartShow(true); }; t.appendChild(cb); } }
      else if (cb) cb.remove(); } catch (e) { console.error(e); } return r; }; }

/* ================= THE FRAME, AND THE GAME'S OWN FUNCTIONS WRAPPED ================= */
function smWrap() { if (smWrap.done) return; smWrap.done = true; smNavWrap(); smSailsWrap(); smQuestWrap();
  { const fr = SEH.frame; SEH.frame = (m, people, dt, t, H) => { const f0 = performance.now(); let hits;
      try { smTick(m, dt, t); const x = smPeople(m, t); if (x.length) people = people.concat(x); } catch (e) { console.error(e); }
      hits = fr(m, people, dt, t, H); if (SMG.duel || (SMG.I && smOn(m, 100))) { const C = SMG.cost, d = performance.now() - f0; C.n++; C.ms += d; C.max = Math.max(C.max, d); } return hits; }; }
  { const se = window.seaExtra; window.seaExtra = (out, m, dt, t, onScr) => { if (se) se(out, m, dt, t, onScr); try { const t0 = performance.now(); smBrigObjs(out, m, t); smLightObjs(out, m, t, onScr); SMG.objMs = performance.now() - t0; } catch (e) { console.error(e); } }; }
  { const sc = window.seaCam; window.seaCam = (fx, fy, m) => { const D = SMG.duel; if (D && D.ph === 'intro') { const A = SMN.anchor, k = ease(ramp(D.t, .2, 1.6)) * (1 - ease(ramp(D.t, 2.6, SMN.intro))); return sm3() ? [lerp(fx, A[0], k * .94), lerp(fy, A[1], k * .94), 34] : [lerp(fx, A[0], k * .85), lerp(fy, A[1] - 40, k * .85)]; }
      if (D && D.H && D.H.strike) { const H = D.H, k = ease(Math.min(1, D.H.strike.t / 1.2)) * .7; return sm3() ? [lerp(fx, H.x, k * 1.3), lerp(fy, H.y, k * 1.3), 36] : [lerp(fx, H.x, k), lerp(fy, H.y - 60, k)]; }
      if (SMG.scene && SMG.scene.k === 'win') { const p = smAt('isla'), q = smAt('win'); return sm3() ? [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, 34] : [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2 - 10]; }
      return sc ? sc(fx, fy, m) : null; }; }
  { const eh = window.seaEnterHook; window.seaEnterHook = () => { if (eh) eh(); try { if (SMG.duel) smDuelEnd(); SMG.scene = null; SMG.laugh = 0; if (SMG.talk) smHush(); } catch (e) { console.error(e); } }; }
  { const tp = SEH.tap; SEH.tap = (e, m, x, y) => { if (SMG.duel && SMG.duel.ph === 'intro') return true; if (SMG.talk) { smTalkNext(); return true; } if (SMG.scene) return true;
      if (SMG.ok && smS() >= 11 && !OC.sail && !seaBusy() && smOn(m)) { for (const k of SM_PPL) { const P = smWho(k); if (sm3() ? SM3.over(x, y, P) : Math.abs(x - P[0]) < 12 && y > P[1] - 40 && y < P[1] + 5) { wlGo(m, P[0], P[1] + 14, () => smTalk(k)); return true; } }
        if (sm3()) { if (SM3.stall(x, y)) { const P = smAt('barkeep'); wlGo(m, P[0], P[1] + 14, () => smTalk('barkeep')); return true; } return tp(e, m, x, y); }
        const I = SMG.I, st = I.props.find(q => q.k === 'stall'); if (st) { const r = SMG.J.props.stall; if (x > I.x + st.x && x < I.x + st.x + r[2] && y > I.y + st.y && y < I.y + st.base + 3) { const P = smAt('barkeep'); wlGo(m, P[0], P[1] + 14, () => smTalk('barkeep')); return true; } } }
      return tp(e, m, x, y); }; }
  { const jy = SEH.joy; SEH.joy = (m, J) => { try { if ((SMG.duel && SMG.duel.ph === 'intro') || SMG.scene) return true; if (smWalkUp(m, J)) return true; } catch (e) { console.error(e); } return jy ? jy(m, J) : false; }; }
  { const ws = wlStep; wlStep = function (e, dt) { if (e === WL.me && e.loc === SEA && (SMG.talk || SMG.scene || (SMG.duel && SMG.duel.ph !== 'fight'))) { e.walk = false; e.path = []; return; } return ws(e, dt); }; }
  { const jv = joyVec; joyVec = function () { const m = WL.me; return m && m.loc === SEA && scene === scenes.town && ((SMG.duel && SMG.duel.ph !== 'fight') || SMG.scene) ? null : jv(); }; }
  { const q = quiet; quiet = function (now) { const m = WL.me; if (m && m.loc === SEA && scene === scenes.town && (SMG.duel || SMG.talk || SMG.scene)) return false; return q(now); }; }
}
function smTick(m, dt, t) { if (!SMG.I) return; const near = smOn(m, 500);
  if (near) { smArt(); if (smS() >= 11) smBrigArt(); }
  smDuelTick(m, dt, t); smPowderTick(); smButtons(m);
  if (SMG.laugh && SMG.lAt && !SMG.talk && (!smOn(m, 60) || (performance.now() > SMG.laugh && Math.hypot(m.x - SMG.lAt[0], m.y - SMG.lAt[1]) > 260))) { SMG.laugh = 0; SMG.lAt = null; }   // (she goes back to her den only once she is out of sight: never a pop)
  if (SMG.talk && !SMG.scene && !SMG.laugh) { const P = smWho(SMG.talk.who); if (Math.hypot(m.x - P[0], m.y - P[1]) > 70) smHush(); } }
setInterval(() => { const m = WL.me; if (SMG.duel && (scene !== scenes.town || !m || m.loc !== SEA)) smDuelEnd(); if (SMG.talk && (scene !== scenes.town || !m || m.loc !== SEA)) smHush(); if (SMG.scene && (scene !== scenes.town || !m || m.loc !== SEA)) { SMG.scene = null; hallBars(false); $('#phone').classList.remove('smCut'); }
  if (scene !== scenes.town || !m || m.loc !== SEA) { const b = $('#smAsk'); if (b && b.classList.contains('on')) b.classList.remove('on'); } }, 400);
window.smCost = () => { const C = SMG.cost, r = {frames: C.n, avgMs: C.n ? +(C.ms / C.n).toFixed(2) : 0, maxMs: +C.max.toFixed(2), objMs: +(SMG.objMs || 0).toFixed(3), lightMs: +(SMG.lightMs || 0).toFixed(3), foes: typeof NV !== 'undefined' ? NV.foes.length : 0, balls: typeof NV !== 'undefined' ? NV.balls.length : 0, smoke: typeof NV !== 'undefined' ? NV.smoke.length : 0}; SMG.cost = {n: 0, ms: 0, max: 0}; return r; };
window.smState = () => ({duel: SMG.duel && {ph: SMG.duel.ph, t: +SMG.duel.t.toFixed(1), hp: SMG.duel.H && Math.round(SMG.duel.H.hp), mode: SMG.duel.H && SMG.duel.H.mode, strike: !!(SMG.duel.H && SMG.duel.H.strike)}, b5: window.smugB5(), sm: SMG.sm, pq: smS(), scene: SMG.scene && SMG.scene.k, talk: SMG.talk && SMG.talk.who});

/* ================= THE LAB: the Sea menu ================= */
window.smugLab = k => { if (!smLab()) { toast('Only in the lab on this computer'); return; } if (!SMG.I || typeof PQ === 'undefined' || !PQ.ship || typeof KRA === 'undefined') { toast("Smuggler's Cove is still loading"); return; }
  document.querySelectorAll('.modal.on').forEach(q => q.classList.remove('on')); if (SMG.talk) smHush(); if (SMG.duel) smDuelEnd(); SMG.scene = null; hallBars(false); $('#phone').classList.remove('smCut');
  if (k === 'b5') { smB5LabSet(b => { b.ghost = 1; b.lantern = 1; b.map = 1; }); if ((PQL.s | 0) < 12) { PQL.s = 12; pqSave(); pqSet(12); } toast('Batch 5: all three done (quest step 12)'); return; }
  // the quest at 11 with The Reckoning launched (any launched Reckoning can duel her, 2 Dec), coins and crystals for the market
  if ((PQL.s | 0) < 11 || (PQ.s | 0) < 11 || k === 'arrive' || k === 'duel' || k === 'won') { if ((PQL.s | 0) !== 11 || (PQ.s | 0) !== 11) { PQL.s = 11; PQL.h = 15; PQL.isle = 1; pqSave(); pqSet(11); } }
  KRL.sh = Object.assign({hull: 1, deck: 1, rig: 1}, KRL.sh); KRL.l = 1; krSave(); KRA.sh = Object.assign({}, KRL.sh); KRA.l = 1; krApply();
  if (k !== 'won') smB5LabSet(b => { delete b.map; });
  if (coins < 250000) { coins = 250000; paintCoins(); } smLabCry(Math.max(0, 60 - smCry()));
  const sea = fn => { const f = () => { seaLab(); const t0 = performance.now(), iv = setInterval(() => { const m = WL.me; if (m && m.loc === SEA && scene === scenes.town && !WL.fading && OC.layers) { clearInterval(iv); if (OC.cut) cutEnd(true); setTimeout(() => fn(WL.me), 80); } else if (performance.now() - t0 > 9000) clearInterval(iv); }, 60); };
    if (scene === scenes.town && WL.me) f(); else go('town', () => setTimeout(f, 450)); };
  sea(m => { krFleet(); krNvSt(); OC.sail = false; OC.boat = OC.mine; seaMoorBoat(0, OC.mine); if (SMG.big >= 0) { PQ.ship.lock = false; seaMoorBoat(SMG.big, PQ.ship); } isleArt(SMG.I); smArt(); if (window.pqArt) pqArt();
    if (k === 'arrive') { const q = OC.moors[SMG.moor]; m.x = q.foot[0]; m.y = q.foot[1]; m.dir = 'back'; m.path = []; OC.camOk = false; netMove(); return; }
    if (k === 'duel') { SMG.met = true; Promise.all([smBrigArt(), window.navArt ? navArt() : 0]).then(() => smOp('smDuel')).then(r => { smTake(r); SML.t = Date.now() - 1e6; smSave(); smDuelStart(); }, e => toast(e.message)); return; }
    if (k === 'won') { SMG.met = true; SML.t = Date.now() - 1e6; smSave(); smBrigArt().then(() => { smHelm(m, SMN.start[0], SMN.start[1], SMN.start[2]); SMG.duel = {ph: 'fight', t: 0, H: Object.assign(smFoe(), {x: SMN.start[0] + 60, y: SMN.start[1] - 220})}; NV.kind = 'brig'; NV.foes.push(SMG.duel.H); $('#smBoss').classList.add('on'); smStrike(SMG.duel.H); }); return; } }); };
if (typeof LAB !== 'undefined' && LAB) { const add = () => { const g = document.querySelector('#seaLabModal .slg'); if (!g) return false;
    for (const [n, k] of [['Smugglers: arrive', 'arrive'], ['Smugglers: duel', 'duel'], ['Smugglers: won', 'won'], ['B5: all three done', 'b5']]) { const b = document.createElement('button'); b.className = 'btn dark'; b.textContent = n; b.onclick = () => { try { smugLab(k); } catch (e) { console.error(e); toast(e.message); } }; g.appendChild(b); } return true; };
  if (!add()) { const iv = setInterval(() => { if (add()) clearInterval(iv); }, 500); } }
