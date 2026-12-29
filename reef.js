/* ================= WRECK REEF AND THE GHOST CREW (2 Dec 2026, World Update 3, batch 5) =================
   The quest (wallet.pq) is at 11: The Reckoning is launched, "Sail for the fog". Before the fog can be crossed you need three things from three islands, in
   any order (wallet.b5 = {ghost, lantern, map}); this file is THE GHOST: Wreck Reef, south of the big ship (tools/make_reef.py AT).
     THE REEF    a ship graveyard on a shallow reef: the wrecks of every ship Blight's bottles lured here (the Marigold, north-east, her open hold; the Saint
                 Anne, south-east, her stern caved in), sand bars bridged by rotting plank walkways, reef rocks and a tide pool, a broken crow's nest out on the
                 reef, a snapped mast with a torn sail, a skeleton of ribs in the shallows. A low green-grey mist hugs it (dithered, solid pixels), crows on the
                 mast tops, the wrecks creak.
     THE GHOSTS  (pq 11, until they join you) the crew of the Marigold, still waiting on the middle sand bar: CAPTAIN HALE, TOM the deckhand, ELLIS the
                 navigator, BRAM the bosun. They fade up as you come near, float and flicker. Walk up to one (or tap him): the captain speaks for them.
     THE TASK    each lost something on the reef that keeps him bound: the captain's compass (in the Marigold's hold), Tom's wedding ring (the tide pool),
                 Ellis's logbook (under the Saint Anne's caved-in stern), Bram's whistle (the crow's nest). Walk onto the glint: YOU GOT. Walk up to its owner:
                 he is free of the reef and swears to crew The Reckoning.
     ALL FOUR    a short serious scene (letterbox): the captain's last words, then they walk out across the water to The Reckoning (if she is tied up at the
                 reef's berth; else out to sea, west, into the mist) and are gone. YOU GOT THE GHOST CREW (reefCrew: wallet.b5.ghost = 1; the server moves
                 pq 11 -> 12 once all three batch-5 things are in).
     AFTER       a few ghostly figures stand on The Reckoning's deck at her guns and rigging, and her guns reload faster: window.ghostCrew() (true once they
                 have joined: naval.js may read it); NF.reload is cut here in place (rfApply), the way kraken.js changes NF for Pete's fittings.
   PICTURES: assets/reef (reef.png the ground, props.png, ghosts.png two frames each, reef.json), all fetched only when you sail within 900 px of it.
   HOW IT HOOKS IN: index.html loads it at the end of the boot chain (reefLoad). It adds the island with sea.js's seaAddIsle, and wraps SEH.frame, SEH.tap,
   SEH.joy, window.seaExtra, window.seaCam, wlStep, joyVec, walletApply. Nothing in another file is edited.
   THE SERVER: functions/reef.js (reefItem, reefFree, reefCrew). In the lab on this computer rfLocal stands in (localStorage m2lab_reef; the shared batch-5
   flags in m2lab_b5 {ghost, lantern, map}, read-modify-written, never replaced; the quest step stays in m2lab_pirate).
   THE LAB: the Sea menu, "Reef: arrive / all items / crew joins / reset"; window.reefLab(k). */
const RF_K = ['capt', 'deck', 'nav', 'bosun'];
const RF_NAME = {capt: 'Captain Hale', deck: 'Tom', nav: 'Ellis', bosun: 'Bram'};
const RF_ITEM = {capt: 'CAPTAIN\u2019S COMPASS', deck: 'WEDDING RING', nav: 'SHIP\u2019S LOGBOOK', bosun: 'BOSUN\u2019S WHISTLE'};
const RF_GLOW = {capt: '255,210,94', deck: '255,226,120', nav: '220,170,110', bosun: '200,220,240'};
const RF_FIRST = ['...Another one.', 'Then the bottles are still out there.', 'Every ship on this reef followed one. A riddle, and a promise of treasure.',
  "Blight\u2019s bottles. His reef was waiting for every one of us.", "I\u2019m Hale. This was my crew. The Marigold was our ship.", "We can\u2019t rest. Not while he still sails.",
  'Each of us is still holding on to something we lost here.', "Find what we lost... and we'll crew your ship. All the way to him."];
const RF_ASK = {capt: ['My compass went down into the Marigold\u2019s hold when she broke.'], deck: ['Tom had his wedding ring in his hand when the wave took him.', 'The tide pool in the rocks keeps it now.'],
  nav: ['Ellis kept the log. Every heading that brought us here.', 'It\u2019s under what\u2019s left of the Saint Anne\u2019s stern.'], bosun: ['Bram was up the mast, whistling us home, when she went over.', 'Find the crow\u2019s nest.']};
const RF_GIVE = {capt: ['My compass... still pointing at him.', 'I\u2019m free of this reef. I\u2019ll sail with you.'], deck: ['His ring...', 'Tom is free of the reef. He\u2019ll sail with you.'],
  nav: ['The log.', 'Ellis can rest his eyes now. He\u2019s yours.'], bosun: ['Bram\u2019s whistle.', 'He\u2019ll call your deck for you.']};
const RF_AGAIN = [['The reef keeps what it takes.'], ['Look in the wrecks.'], ['We\u2019ve waited this long.']];
const RF_READY = [['We\u2019re ready when you are.'], ['Find the others.']];
const RF_END = ['Four souls, free of the reef.', 'We\u2019ll take our places on your ship. Every gun, every rope.', 'When you find Blight... we\u2019ll be right behind you.'];
const RF_CREW = 'THE GHOST CREW';
/* tuning: how near the glint picks it up | walking up to a ghost | they fade up when you are this near their camp | their walk over the water (px/s) |
   how much faster The Reckoning's guns reload with them aboard (NF.reload x) | the mist's reach past the island's box | its art fetched this near */
const RFN = {pick: 9, talk: 22, show: 150, walkV: 26, reload: .65, mist: 120, near: 900};
const RF = {J: null, I: null, art: null, ok: false, st: {it: {}, fr: {}}, b5w: {}, talk: null, coolT: 0, cut: null, low: null, lowC: {}, gh: null, vis: 0, crows: null, mist: null,
  flick: {}, busy: false, npc: {i: 0}, cost: {n: 0, ms: 0, max: 0}, met: false, gloom: 0, base: null, ct: 0, wt: 0};
try { RF.met = localStorage.getItem('m2_reef_met') === '1'; } catch (e) {}
const rfLab = () => typeof LABLOCAL !== 'undefined' && LABLOCAL;
const RFL = (() => { try { return JSON.parse(localStorage.getItem('m2lab_reef') || 'null') || {}; } catch (e) { return {}; } })();
const rfSave = () => { try { localStorage.setItem('m2lab_reef', JSON.stringify(RFL)); } catch (e) {} };
const rfS = () => (typeof PQ !== 'undefined' ? PQ.s | 0 : 0);
const rfRnd = (a, b) => a + Math.random() * (b - a);
// THE SHARED BATCH-5 FLAGS (the other two islands' files use the same key and shape): read fresh, changed one key at a time, never replaced
const b5LabGet = () => { try { const o = JSON.parse(localStorage.getItem('m2lab_b5') || 'null'); return o && typeof o === 'object' ? o : {}; } catch (e) { return {}; } };
const b5LabSet = (k, v) => { const o = b5LabGet(); o[k] = v ? 1 : 0; try { localStorage.setItem('m2lab_b5', JSON.stringify(o)); } catch (e) {} return o; };
if (!window.b5Has) window.b5Has = k => rfLab() ? !!b5LabGet()[k] : !!(RF.b5w && RF.b5w[k]);
window.ghostCrew = () => { try { return !!window.b5Has('ghost'); } catch (e) { return false; } };

/* ---------- the server (functions/reef.js), or this computer standing in for it in the lab ---------- */
function rfLocal(op, d) { const W = RFL, bad = m => { throw new Error(m); }, s = typeof PQL !== 'undefined' ? PQL.s | 0 : 0, k = d && d.k; W.it = W.it || {}; W.fr = W.fr || {};
  if (s < 11) bad('Not yet.');
  if (op === 'reefItem') { if (!RF_K.includes(k)) bad('No such thing.'); if (!W.fr[k]) W.it[k] = 1; rfSave(); return {it: W.it, fr: W.fr}; }
  if (op === 'reefFree') { if (!RF_K.includes(k)) bad('No such thing.'); if (!W.it[k] && !W.fr[k]) bad('You have not found it.'); W.fr[k] = 1; delete W.it[k]; rfSave(); return {it: W.it, fr: W.fr}; }
  if (op === 'reefCrew') { if (!RF_K.every(q => W.fr[q])) bad('Not yet.'); const b = b5LabSet('ghost', 1); if (b.ghost && b.lantern && b.map && PQL.s === 11) { PQL.s = 12; if (typeof pqSave === 'function') pqSave(); }
    return {s: PQL.s, b5: b}; }
  bad('Unknown action.'); }
const rfOp = (op, d) => rfLab() ? Promise.resolve().then(() => rfLocal(op, d || {})) : srv(op, d);
{ const wa = walletApply; walletApply = function (w) { wa(w); if (rfLab()) return; const R = (w && w.reef) || {}; RF.st = {it: Object.assign({}, R.it), fr: Object.assign({}, R.fr)}; RF.b5w = Object.assign({}, w && w.b5); rfApply(); }; }
if (rfLab()) RF.st = {it: Object.assign({}, RFL.it), fr: Object.assign({}, RFL.fr)};
const rfJoined = () => window.ghostCrew();
const rfHere = () => rfS() >= 11 && !rfJoined();   // the ghosts are on the reef
// what they do: The Reckoning's guns reload faster with them aboard (naval.js's own number, changed in place, never its file)
function rfApply() { if (typeof NF === 'undefined') return; if (!RF.base) RF.base = {reload: NF.reload}; NF.reload = RF.base.reload * (rfJoined() ? RFN.reload : 1); }

/* ---------- sounds: the game's synth ---------- */
const rfH = (d, o) => (typeof seaHiss === 'function' ? seaHiss(d, o) : hiss(Math.min(d, 1), o));
SFX.rf_creak = () => { const b = 90 + Math.random() * 50; for (let i = 0; i < 3; i++) tone(b - i * 12, .34, {type: 'square', vol: .022, to: b - 30 - i * 10, vib: [20 + i * 4, 8], at: i * .26}); rfH(.9, {vol: .02, bp: 500, att: .3}); };
SFX.rf_caw = () => { for (let i = 0; i < 2; i++) { tone(620, .16, {type: 'sawtooth', vol: .035, to: 380, vib: [30, 40], at: i * .24}); rfH(.14, {vol: .03, bp: 1600, at: i * .24, att: .01}); } };
SFX.rf_wisp = () => { tone(196, 2.4, {type: 'sine', vol: .03, to: 185, vib: [4, 3]}); tone(233, 2.4, {type: 'sine', vol: .022, to: 220, vib: [3, 4], at: .3}); tone(294, 2, {type: 'sine', vol: .014, at: .7, vib: [5, 3]}); rfH(2.6, {vol: .02, hp: 2600, att: 1}); };
SFX.rf_pick = () => { [784, 988, 1319].forEach((f, i) => tone(f, .35, {type: 'triangle', vol: .05, at: i * .08})); rfH(.3, {vol: .03, hp: 3000, att: .02}); };
SFX.rf_free = () => { [392, 494, 587, 784].forEach((f, i) => tone(f, 1.8, {type: 'sine', vol: .04, at: i * .16, vib: [5, 3]})); tone(196, 2.4, {type: 'triangle', vol: .04}); rfH(2.2, {vol: .03, hp: 3600, att: .9}); };
SFX.rf_go = () => { [262, 330, 392, 523, 659].forEach((f, i) => tone(f, 2.6, {type: 'sine', vol: .035, at: i * .3, vib: [4, 3]})); tone(131, 4, {type: 'triangle', vol: .05}); rfH(3.6, {vol: .03, lp: 900, att: 1.4}); };

/* ---------- the four lost things, the crows, the glint (pixel icons, the game's own way: pxIcon) ---------- */
const RF_KC = '#1a1430';
const RF_ICON = {
  capt: pxIcon(['.....KKKKKK.....', '....KYYYYYYK....', '...KKKKKKKKKK...', '..KYWWWWWWWWYK..', '.KYWWWWRWWWWWYK.', '.KYWWWWRWWWWWYK.', 'KYWWWWRRWWWWWWYK', 'KYWWWWRRWWWWWWYK', 'KYWWWWWKWWWWWWYK', 'KYWWWWWWBBWWWWYK', 'KYWWWWWWBBWWWWYK', '.KYWWWWWWBWWWYK.', '.KYWWWWWWWWWWYK.', '..KYWWWWWWWWYK..', '...KYYYYYYYYK...', '....KKKKKKKK....'],
    {K: RF_KC, Y: '#d9a13b', W: '#f3ecd6', R: '#e43b44', B: '#3b5dc9'}),
  deck: pxIcon(['......KKKK......', '.....KWLLWK.....', '.....KLDDLK.....', '......KLLK......', '....KKYYYYKK....', '...KYYYKKYYYK...', '..KYYKK..KKYYK..', '..KYK......KYK..', '..KYK......KYK..', '..KYYK....KYYK..', '...KYYKKKKYYK...', '....KKYYYYKK....', '......KKKK......'],
    {K: RF_KC, Y: '#ffd25e', W: '#ffffff', L: '#8fe6ff', D: '#3b8fc9'}),
  nav: pxIcon(['..KKKKKKKKKKKK..', '.KBBBBBBBBBBBBK.', '.KBbbbbbbbbbbBKK', '.KBbYYYYYYYYbBKP', '.KBbYbbbbbbYbBKP', '.KBbYbbbbbbYbBKP', '.KBbYYYYYYYYbBKP', 'KSSSSSSSSSSSSSKP', 'KsBbbbbbbbbbbBKP', '.KBbbbbbbbbbbBKP', '.KBbbbbbbbbbbBKP', '.KBBBBBBBBBBBBKP', '..KKKKKKKKKKKKPP', '..PPPPPPPPPPPPP.'],
    {K: RF_KC, B: '#6b4524', b: '#9a6a3a', Y: '#d9a13b', S: '#3a2a20', s: '#d9a13b', P: '#e8e2cf'}),
  bosun: pxIcon(['.......KKK......', '......KWWWK.....', '.....KWK.KWK....', '.....KK...KK....', '......K...K.....', '..KKK..K.K......', '.KWWWK..K.......', 'KWSSSWKKKKKKKKK.', 'KSKKSSWWWWWWWWSK', 'KWSSSSSSSSSSSSSK', '.KSSSKKKKKKKKKK.', '..KKK...........'],
    {K: RF_KC, W: '#ffffff', S: '#a9b6c9'})};
const RF_CROW = [pxIcon(['....KK.', '...KKwK', 'KKKKKKG', '.KKKKK.', '..K.K..'], {K: '#1c1a2a', w: '#c8c8d8', G: '#4a4a5a'}),                       // perched, facing right
  pxIcon(['K.....K', '.KK.KK.', '..KKK..', '...K...'], {K: '#1c1a2a'}), pxIcon(['.......', 'KKK.KKK', '..KKK..', '...K...'], {K: '#1c1a2a'})];   // flying: wings up, wings down
const RF_GLINT = [pxIcon(['..W..', '..W..', 'WWYWW', '..W..', '..W..'], {W: '#ffffff', Y: '#fff2a8'}), pxIcon(['.....', '..W..', '.WYW.', '..W..', '.....'], {W: '#fff2a8', Y: '#ffffff'})];
const RF_RIP = [pxIcon(['.WWWWW.', 'W.....W', '.WWWWW.'], {W: '#d8fff4'}), pxIcon(['..WWWWWWW..', 'W.........W', '..WWWWWWW..'], {W: '#c8f2ee'}), pxIcon(['...W.W.W.W...', 'W...........W', '...W.W.W.W...'], {W: '#a8e2dc'})];   // the small flat rings their steps leave on the water
const RF_SHADOW = pxIcon(['..D.D.D.D..', '.D.D.D.D.D.', '..D.D.D.D..'], {D: '#2c5a5c'});   // a ghost's faint dithered shadow on the sand

/* ---------- start: the json (small); the island into the sea's own list ---------- */
const rfV = f => f + '?v=' + (typeof av === 'function' ? av(f) : BUILD);
function reefLoad() { if (typeof OC === 'undefined' || !OC.J) return Promise.resolve();
  return fetch(rfV('assets/reef/reef.json')).then(r => r.json()).then(J => { RF.J = J; const I = J.isle; I.dir = 'assets/reef/'; I.sheet = 'reef/props'; I.rects = J.props;
    seaAddIsle('reef', I); RF.I = OC.J.isles.reef; RF.low = J.low; RF.bigMoor = OC.moors.findIndex(q => q.id === 'reef' && q.big); rfApply(); rfWrap(); rfLabMenu(); }).catch(e => console.warn('reef', e)); }
// the ghosts' picture: fetched with the island (isleArt fetches the ground and the props). Their dissolve steps are made here, once.
function rfArt() { if (RF.art) return RF.art; return RF.art = load('reef/ghosts', 'assets/reef/ghosts.png').then(() => { const im = IMG['reef/ghosts'], R = RF.J.ghosts; RF.gh = {};
    for (const k of RF_K) { RF.gh[k] = [0, 1].map(f => { const r = R[k + f], full = seaCut(im, r), steps = [];
        for (let s = 1; s <= 4; s++) { const c = mk(r[2], r[3]), x = c.getContext('2d', {willReadFrequently: true}); x.drawImage(full, 0, 0); const d = x.getImageData(0, 0, r[2], r[3]), p = d.data;   // (made once, here: never in a frame)
          for (let y = 0; y < r[3]; y++) for (let xx = 0; xx < r[2]; xx++) if (SEA_BAY[(y & 3) * 4 + (xx & 3)] >= s * 4) p[(y * r[2] + xx) * 4 + 3] = 0;
          x.putImageData(d, 0, 0); steps.push(c); }
        steps.push(full); return steps; }); }
    RF.ok = true; }).catch(e => { RF.art = null; console.warn('reef', e); }); }

const rfIsle = () => RF.I;
const rfNear = (m, r) => { const I = rfIsle(); return !!I && m && Math.hypot(m.x - I.cx, m.y - I.cy) < r; };
const rfOnReef = m => { const I = rfIsle(); return !!I && m.x > I.x - 10 && m.x < I.x + I.w + 10 && m.y > I.y - 10 && m.y < I.y + I.h + 10; };
const rfAt = (p) => { const I = rfIsle(); return [I.x + p[0], I.y + p[1]]; };
const rfGhostAt = k => rfAt(RF.J.isle.spots.ghost[k]);
const rf3 = () => !!window.RF3 && sea3();   // (23 Dec 2026) the reef in blocks: w3reef.js draws them there

/* ================= THE GHOSTS ON THE REEF ================= */
// each one: where he floats, how he flickers (a short burst of the second frame now and then, a pixel's jitter), how much of him has faded up
function rfFlick(k, t) { const F = RF.flick[k] || (RF.flick[k] = {next: t + rfRnd(800, 3600), on: 0, j: 0});
  if (t > F.next) { F.on = t + rfRnd(70, 170); F.j = Math.random() < .35 ? (Math.random() < .5 ? -1 : 1) : 0; F.next = t + rfRnd(1400, 4200); }
  return t < F.on ? {f: 1, j: F.j} : {f: 0, j: 0}; }
function rfGhostImg(k, f, vis) { const S = RF.gh[k][f]; const i = clamp(Math.round(vis * 4), 0, 4); return i <= 0 ? null : S[i]; }
function rfGhostObj(out, k, x, y, vis, t, free) { if (rf3()) return RF3.ghost(out, k, x, y, vis, t, free); const fl = free ? {f: 1, j: 0} : rfFlick(k, t), im = rfGhostImg(k, fl.f, vis); if (!im) return;
  const fl2 = Math.round(Math.sin(t / 650 + RF_K.indexOf(k) * 1.7) * 1.5) + 2, gx = Math.round(x - im.width / 2) + fl.j, gy = Math.round(y - im.height + 1) - fl2;
  if (vis > .6) out.push({img: RF_SHADOW, x: Math.round(x) - 5, y: Math.round(y) - 1, base: y - .5});
  out.push({img: im, x: gx, y: gy, base: y}); }
function rfGhosts(out, m, dt, t) { if (!RF.ok || !rfHere() || RF.cut) return; const I = rfIsle(), c = rfGhostAt('capt'), d = Math.hypot(m.x - c[0], m.y - c[1]);
  const want = d < RFN.show || RF.talk ? 1 : 0; if (want && RF.vis < .01) sfx('rf_wisp'); RF.vis = clamp(RF.vis + (want ? 1 : -1) * dt * .9, 0, 1); if (RF.vis <= 0) return;
  for (const k of RF_K) { const p = rfGhostAt(k); rfGhostObj(out, k, p[0], p[1], RF.vis, t, !!RF.st.fr[k]); } }
function rfGlow(t) { if (!RF.ok || !RF.I || rf3()) return; const L = [];
  if (rfHere() && !RF.cut && RF.vis > 0) for (const k of RF_K) { const p = rfGhostAt(k); L.push([p[0], p[1] - 16, (RF.st.fr[k] ? 26 : 18), RF.st.fr[k] ? '190,255,235' : '140,220,210', (RF.st.fr[k] ? .3 : .16) * RF.vis, 300 + RF_K.indexOf(k)]); }
  if (RF.cut) for (const g of RF.cut.g) if (g.vis > 0) L.push([g.x, g.y - 16, 22, '190,255,235', .26 * g.vis, 310 + g.i]);
  const lp = RF.J.isle.props.find(q => q.k === 'lamp'); if (lp && rfNear(WL.me, 600)) { const I = RF.I; const lw = RF.J.props.lamp ? RF.J.props.lamp[2] : 23; L.push([I.x + lp.x + (lp.flip ? lw - 18 : 18), I.y + lp.y + 13, 34, '150,255,190', .2, 320]); }
  if (L.length) lights(L, t); }

/* ---------- the lost things: a glint where each lies; walk onto it and it is yours ---------- */
const rfHeld = k => !!RF.st.it[k], rfFreed = k => !!RF.st.fr[k];
function rfGlints(out, t) { if (!rfHere() || RF.cut) return; if (rf3()) return RF3.glints(out, t); for (const k of RF_K) { if (rfHeld(k) || rfFreed(k)) continue; const p = rfAt(RF.J.isle.spots.look[k]), f = Math.floor((t / 260 + RF_K.indexOf(k) * 1.3) % 5);
    if (f > 1) continue; out.push({img: RF_GLINT[f], x: p[0] - 2, y: p[1] - 2, base: p[1] + 40}); } }
function rfPickTick(m) { if (!rfHere() || RF.busy || RF.cut || RF.talk || OC.sail || seaBusy()) return; for (const k of RF_K) { if (rfHeld(k) || rfFreed(k)) continue; const p = rfAt(RF.J.isle.spots.item[k]);
    if (Math.hypot(m.x - p[0], m.y - p[1]) < RFN.pick) { RF.busy = true; m.path = []; m.todo = null; m.walk = false; sfx('rf_pick');
      rfOp('reefItem', {k}).then(r => { RF.busy = false; RF.st = {it: Object.assign({}, r.it), fr: Object.assign({}, r.fr)}; itemGot(RF_ITEM[k], RF_ICON[k], RF_GLOW[k]); }, e => { RF.busy = false; wlSay(e.message, 'bad'); }); return; } } }

/* ---------- talking: the night films' subtitles (mine.js sayLine), a tap for the next line ---------- */
function rfSay(L, end) { const m = WL.me; m.path = []; m.todo = null; m.walk = false; RF.talk = {L, i: 0, end}; sfx('pip'); sayLine(L[0], 'capt'); }
function rfNext() { const T = RF.talk; if (!T) return; if (sayTyping()) { sayFinish(); return; } if (T.mid && T.i === T.mid.at) { const f = T.mid.fn; T.mid = null; f(); }
  if (++T.i < T.L.length) { sfx('pip'); sayLine(T.L[T.i], 'capt');   /* (Captain Hale speaks for his whole crew) */ return; } const e = T.end; rfHush(); if (e) e(); }
function rfHush() { RF.talk = null; RF.coolT = performance.now() + 700; sayOff(); }
const rfAll = () => RF_K.every(rfFreed);
function rfTalk(k) { const m = WL.me; if (RF.talk || RF.cut || RF.busy || performance.now() < RF.coolT || !rfHere()) return; const p = rfGhostAt(k); m.dir = dirFrom(p[0] - m.x, p[1] - m.y);
  if (rfAll()) { rfCutStart(); return; }
  if (!RF.met) { rfSay(RF_FIRST.concat(k !== 'capt' && !rfFreed(k) && !rfHeld(k) ? RF_ASK[k] : []), () => { RF.met = true; try { localStorage.setItem('m2_reef_met', '1'); } catch (e) {} }); return; }   // (heard to the end: whoever walks off in the middle hears it again)
  if (rfHeld(k)) { const L = RF_GIVE[k].slice(); RF.busy = true;
    rfOp('reefFree', {k}).then(r => { RF.busy = false; RF.st = {it: Object.assign({}, r.it), fr: Object.assign({}, r.fr)}; sfx('rf_free'); RF.flash = {k, t: 0}; rfSay(L, () => { if (rfAll()) setTimeout(rfCutStart, 500); }); }, e => { RF.busy = false; wlSay(e.message, 'bad'); }); return; }
  if (rfFreed(k)) { rfSay(RF_READY[Math.floor(Math.random() * RF_READY.length)], null); return; }
  rfSay(Math.random() < .5 ? RF_ASK[k] : RF_AGAIN[Math.floor(Math.random() * RF_AGAIN.length)].concat(RF_ASK[k]), null); }
function rfNearGhost(m, r) { let best = null, bd = r; for (const k of RF_K) { const p = rfGhostAt(k), d = Math.hypot(m.x - p[0], m.y - p[1]); if (d < bd) { bd = d; best = k; } } return best; }
function rfWalkUp(m, J) { if (!RF.ok || RF.talk || RF.cut || RF.busy || OC.sail || seaBusy() || !rfHere() || RF.vis < .5 || !J || !rfOnReef(m)) return false; const jl = Math.hypot(J.x, J.y); if (jl < .3) return false;
  let k = null, best = .55; for (const q of RF_K) { const p = rfGhostAt(q), dx = p[0] - m.x, dy = p[1] - m.y, d = Math.hypot(dx, dy); if (d <= 0 || d > RFN.talk) continue; const c = (J.x * dx + J.y * dy) / (jl * d); if (c > best) { best = c; k = q; } }   // (the one you are pushing toward)
  if (!k) return false; rfTalk(k); return !!(RF.talk || RF.cut); }
// (a ghost you have walked to by tapping: talks when you get there)
function rfTapGhost(m, x, y) { if (!RF.ok || !rfHere() || RF.vis < .5 || OC.sail || seaBusy() || !rfOnReef(m)) return false;
  if (rf3()) { const k = RF3.tapped(x, y); if (!k) return false; const q = RF3.beside(k, m); wlGo(m, q[0], q[1], () => rfTalk(k)); return true; }
  for (const k of RF_K) { const p = rfGhostAt(k); if (Math.abs(x - p[0]) < 12 && y > p[1] - 38 && y < p[1] + 5) { const q = typeof nearOk === 'function' ? nearOk(SEA, p[0], p[1] + 14) : [p[0], p[1] + 14]; wlGo(m, q[0], q[1], () => rfTalk(k)); return true; } }
  return false; }

/* ================= ALL FOUR FREE: THE SHORT SCENE, AND THEY WALK OUT TO HER ================= */
function rfShipHere() { if (typeof PQ === 'undefined' || !PQ.ship || !OC.fleet.includes(PQ.ship) || PQ.ship.lock) return null; const B = PQ.ship, I = rfIsle(); return Math.hypot(B.x - I.cx, B.y - I.cy) < 700 ? B : null; }
// where each of them takes his place on her deck (across her, + to starboard; along her, + to the bow: her model's own numbers, on the main deck). (2 Dec, his note
// "the ghosts look too dumb when turning the boat") FIXED SPOTS that turn with her, either side of her deck: the captain at the foot of the quarterdeck, Tom at her
// starboard gun, Ellis at her port gun, Bram at the foremast's rigging; all well inside her rails, none on a mast's own line (sea.js sorts them among her masts)
const RF_DECK = {capt: [-14, -66], deck: [34, 12], nav: [-34, -28], bosun: [16, 60]};
function rfDeckPt(B, k) { if (rf3()) return RF3.deck(B, k); const d = RF_DECK[k]; return seaDeckPt(B, d[0], d[1]); }
function rfCutStart() { if (RF.cut || !RF.ok) return; const m = WL.me; if (RF.talk) rfHush(); m.path = []; m.todo = null; m.walk = false; WL.sel = null; if (typeof wlMenu === 'function') wlMenu();
  document.querySelectorAll('.modal.on').forEach(q => q.classList.remove('on')); hallBars(true); const B = rfShipHere(), I = rfIsle();
  RF.cut = {ph: 'lines', t: 0, i: 0, B, rip: [], g: RF_K.map((k, i) => { const p = rfGhostAt(k), tg = B ? rfDeckPt(B, k) : [I.x - 150, p[1] + (i - 1.5) * 14]; return {k, i, x: p[0], y: p[1], x0: p[0], y0: p[1], tx: tg[0], ty: tg[1], vis: 1, rt: rfRnd(0, .4), wait: i * .45}; })};
  sfx('rf_go'); setTimeout(() => { if (RF.cut && RF.cut.ph === 'lines') { sfx('pip'); sayLine(RF_END[0], 'capt'); } }, 700); }
function rfCutNext() { const C = RF.cut; if (!C || C.ph !== 'lines' || C.t < .7) return; if (sayTyping()) { sayFinish(); return; } if (++C.i < RF_END.length) { sfx('pip'); sayLine(RF_END[C.i], 'capt'); return; } sayOff(); C.ph = 'walk'; C.t = 0; }
function rfCutTick(dt) { const C = RF.cut; if (!C) return; C.t += dt; for (let i = C.rip.length - 1; i >= 0; i--) if ((C.rip[i].t += dt) > 1.2) C.rip.splice(i, 1);
  if (C.ph === 'walk') { let done = true; if (C.B) for (const g of C.g) { const p = rfDeckPt(C.B, g.k); g.tx = p[0]; g.ty = p[1]; }
    for (const g of C.g) { if (C.t < g.wait) { done = false; continue; } const dx = g.tx - g.x, dy = g.ty - g.y, d = Math.hypot(dx, dy), st = RFN.walkV * dt;
      if (d > st) { g.x += dx / d * st; g.y += dy / d * st; done = false; g.rt -= dt; if (g.rt <= 0 && seaMode(g.x, g.y) !== 'land' && C.rip.length < 24) { g.rt = .5; if (rf3()) SEA3F.ring(g.x, g.y, 3); else C.rip.push({x: g.x, y: g.y, t: 0}); } }
      else { g.x = g.tx; g.y = g.ty; if (!C.B) g.vis = Math.max(0, g.vis - dt * .8); else if (!g.on) { g.on = true; sfx('rf_pick'); } }
      if (!C.B && Math.hypot(g.x - g.x0, g.y - g.y0) > 120) g.vis = Math.max(0, g.vis - dt * .45); if (!C.B && g.vis > 0) done = false; }
    if (done || C.t > 30) { C.ph = 'end'; C.t = 0; } }
  if (C.ph === 'end' && C.t > .8 && !C.sent) { C.sent = true; rfCrewOp(true); } }
function rfCrewOp(show) { return rfOp('reefCrew').then(r => { if (r.b5) RF.b5w = Object.assign({}, RF.b5w, r.b5); if (r.s != null && typeof pqSet === 'function') pqSet(r.s); rfApply(); rfCutEnd();
    if (show) itemGot(RF_CREW, RF.gh ? RF.gh.capt[1][4] : RF_ICON.capt, '160,240,220'); }, e => { rfCutEnd(); wlSay(e.message, 'bad'); }); }
function rfCutEnd() { if (!RF.cut) return; RF.cut = null; hallBars(false); sayOff(); }
function rfCutObjs(out, t) { const C = RF.cut; if (!C) return; if (rf3()) return RF3.walk(out, t); for (const r of C.rip) { const im = RF_RIP[Math.min(2, Math.floor(r.t / .4))]; out.push({img: im, x: Math.round(r.x - im.width / 2), y: Math.round(r.y - im.height / 2), base: r.y - 1}); } for (const g of C.g) { if (g.vis <= 0) continue; if (C.B && g.on) continue; rfGhostObj(out, g.k, g.x, g.y, g.vis, t, true); } }

/* ================= THE GHOST CREW ON THE RECKONING'S DECK (once they have joined) ================= */
function rfCrewObjs(out, t) { const live = rfJoined() || (RF.cut && RF.cut.B); if (!live || !RF.ok || typeof PQ === 'undefined' || !PQ.ship || !OC.fleet.includes(PQ.ship) || rfS() < 11) return; if (rf3()) return RF3.crew(out, t); const B = PQ.ship;
  if (Math.abs(B.x - cam.x - cam.lw / 2) > cam.lw / 2 + 120 || Math.abs(B.y - cam.y - cam.lh / 2) > cam.lh / 2 + 140) return;
  const P = seaHull(B, t); if (!P) return; const S = PQ.J && PQ.J.ship, wk = typeof nrW === 'function' && nrW(), list = typeof nrList === 'function' ? nrList() : 0;   // (list: she leans on her holed side, naval.js; they lean with her)
  // (2 Dec) each on his spot at the heading her picture is drawn at (seaDeckPt), snapped to her own pixels, sorted among her masts, her wheel and you (seaDeckBase)
  for (const k of RF_K) { if (!rfJoined() && !(RF.cut.g.find(g => g.k === k) || {}).on) continue; const d = RF_DECK[k], z = wk ? nrZ(d[0], d[1]) : (S ? S.deck : 6), fl = rfFlick(k, t), im = rfGhostImg(k, fl.f, 1);
    const g = seaDeckPt(B, d[0], d[1]), gx = Math.round(g[0] - B.x), gy = Math.round(g[1] - B.y), f2 = Math.round(Math.sin(t / 650 + RF_K.indexOf(k) * 1.7) * 1.2);
    out.push({img: SEA_BLANK, x: 0, y: 0, base: seaDeckBase(B, g[1]), after() { const x = XP(B.x) + gx, y = YP(B.y) + gy - z - P.bob - seaPOff(P.ox + gx, P.im.width, P.p, P.dir) + Math.round(gx * list); lx.drawImage(im, x - (im.width >> 1) + fl.j, y - im.height - f2); }}); } }

/* ================= THE REEF ITSELF: the short props, the mist, the crows, the creaking ================= */
function rfLowObjs(out) { const I = rfIsle(), A = OC.isle && OC.isle.reef, im = IMG['reef/props'], R = RF.J.props; if (!I || !A || !A.ok || !im || !R || !RF.low) return;
  if (!(I.x - 40 < cam.x + cam.lw && I.x + I.w + 40 > cam.x && I.y - 120 < cam.y + cam.lh && I.y + I.h + 40 > cam.y)) return;
  for (const q of RF.low) { const k = q.k + (q.flip ? 'f' : ''), c = RF.lowC[k] || (RF.lowC[k] = seaCut(im, R[q.k], q.flip)); out.push({img: c, x: I.x + q.x, y: I.y + q.y, base: I.y + q.base}); } }
// THE MIST: two pictures of it made once when you first come near (solid pixels, dithered thinner toward its edges: never a see-through wash), the low one under
// everything that stands, a thin one over it all; both lie on the water only (between the bars, round the wrecks), never on the land; each drifts a few pixels to and fro
const RF_MISTC = ['#6f8a7c', '#8aa394', '#a8bfae', '#c3d4c6'];
// (made a piece a frame, never all at once: the land mask, then the low layer, then the top one: rfMistStep, from rfWatch; RF.mist is set when both are done)
function rfMistStep() { if (RF.mist) return; const Q = RF.mq || (RF.mq = {k: 0, L: []}), I = rfIsle(), M = RFN.mist, W = I.w + M * 2, H = I.h + M * 2;
  if (Q.k === 0) { const R = OC.reg.find(r => r.id === 'reef'), a = new Uint8Array(W * H), b = new Uint8Array(W * H);   // the land (and 2 px round it), on the mist's own grid: two passes, across then down
    if (R) { for (let y = 0; y < I.h; y++) for (let x = 0; x < I.w; x++) if (R.solid[y * I.w + x]) for (let dx = -2; dx <= 2; dx++) { const xx = x + dx + M; if (xx >= 0 && xx < W) a[(y + M) * W + xx] = 1; }
      for (let y = 2; y < H - 2; y++) for (let x = 0; x < W; x++) if (a[(y - 2) * W + x] | a[(y - 1) * W + x] | a[y * W + x] | a[(y + 1) * W + x] | a[(y + 2) * W + x]) b[y * W + x] = 1; }
    Q.land = b; Q.k = 1; return; }
  const sm = (v, lo, hi) => { const u = clamp((v - lo) / (hi - lo), 0, 1); return u * u * (3 - 2 * u); }, land = Q.land, L = Q.k - 1;
  // banks of it, long and low (stretched across), solid pixels: a bank's core at most `core` of them on, thinning out in Bayer steps to nothing at its edge
  const [core, lo, hi, sc] = L ? [.22, .62, .8, 90] : [.62, .5, .74, 70], c = mk(W, H), x = c.getContext('2d'), d = x.createImageData(W, H), p = d.data, C = RF_MISTC, NR = new Float32Array((W >> 1) + 1);
  const rgb = C.map(col => [parseInt(col.slice(1, 3), 16), parseInt(col.slice(3, 5), 16), parseInt(col.slice(5, 7), 16)]);
  for (let y = 0; y < H; y++) { const ey = (y - H / 2) / (H / 2);
    if (!(y & 1)) for (let bx = 0; bx < W; bx += 2) NR[bx >> 1] = seaNoise(bx * .45 + L * 977, y * 1.25 + L * 331, sc * .45) * .75 + seaNoise(bx * .9 + 51, y * 2 + L * 77, sc * .3) * .25;   // (worked out on 2 x 2 blocks: a quarter of the sums)
    for (let xx = 0; xx < W; xx++) { if (land[y * W + xx]) continue;   // (over the water only: the sand, the rocks, the wrecks and whoever stands on them stay crisp)
      const ex = (xx - W / 2) / (W / 2), edge = sm(1 - Math.hypot(ex, ey), 0, .3); if (edge <= 0) continue; const k = sm(NR[xx >> 1], lo, hi) * edge;
      if (k * core * 16 > SEA_BAY[(y & 3) * 4 + (xx & 3)] + .5) { const q = rgb[k > .8 ? 3 : k > .45 ? 2 : 1], i = (y * W + xx) * 4; p[i] = q[0]; p[i + 1] = q[1]; p[i + 2] = q[2]; p[i + 3] = 255; } } }
  x.putImageData(d, 0, 0); Q.L.push(c); Q.k++; if (Q.k > 2) { RF.mist = Q.L; RF.mq = null; } }
function rfMistMake() { while (!RF.mist) rfMistStep(); return RF.mist; }   // (the lab, all at once)
function rfMistObj(out, t) { const I = rfIsle(), M = RFN.mist; if (!RF.mist || !(I.x - M < cam.x + cam.lw && I.x + I.w + M > cam.x && I.y - M < cam.y + cam.lh && I.y + I.h + M > cam.y)) return;
  const dx = Math.round(Math.sin(t / 5200) * 7), dy = Math.round(Math.sin(t / 7300) * 3);
  out.push({img: SEA_BLANK, x: 0, y: 0, base: -1e9 + 2, after() { lx.drawImage(RF.mist[0], X(I.x - M) + dx, Y(I.y - M) + dy); }}); }
function rfMistOver(t) { const I = rfIsle(), M = RFN.mist; if (!RF.mist || !(I.x - M < cam.x + cam.lw && I.x + I.w + M > cam.x && I.y - M < cam.y + cam.lh && I.y + I.h + M > cam.y)) return;
  const dx = Math.round(Math.sin(t / 6100 + 2) * 9), dy = Math.round(Math.sin(t / 4100) * 2); lx.drawImage(RF.mist[1], X(I.x - M) - dx, Y(I.y - M) + dy); }
// a gloom over the light near the reef (deepest over it, gone 500 px out)
function rfGloom(m) { const I = rfIsle(); if (!I || !m) return; const d = Math.hypot(m.x - I.cx, m.y - I.cy), k = clamp((620 - d) / 360, 0, 1); RF.gloom = k; if (k <= 0) return;
  lx.fillStyle = `rgba(14,34,32,${(.2 * k).toFixed(3)})`; lx.fillRect(0, 0, cam.lw, cam.lh); }
// THE CROWS: perched on the mast's top and its yard, and the stump; now and then one lifts off, circles the wrecks and comes back
function rfCrowsMake() { const I = rfIsle(), q = k => RF.J.isle.props.find(o => o.k === k), R = RF.J.props, mast = q('mast'), stump = q('stump'), P = [];
  if (mast) { const r = R.mast; P.push([I.x + mast.x + 60, I.y + mast.y + 4, mast.base], [I.x + mast.x + 8, I.y + mast.y + 41, mast.base], [I.x + mast.x + r[2] - 14, I.y + mast.y + 41, mast.base]); }
  if (stump) P.push([I.x + stump.x + 22, I.y + stump.y + 3, stump.base]);
  RF.crows = P.map((p, i) => ({hx: p[0], hy: p[1], base: p[2], x: p[0], y: p[1], st: 'sit', t: rfRnd(4, 14) + i * 3, fl: i % 2 ? 1 : 0, a: 0, r: rfRnd(40, 70), ph: Math.random() * 6})); }
function rfCrowsTick(m, dt) { if (!RF.crows) rfCrowsMake(); for (const c of RF.crows) { c.t -= dt;
    if (c.st === 'sit' && c.t <= 0) { c.st = 'fly'; c.t = rfRnd(6, 11); c.a = rfRnd(0, TAU2); if (rfNear(m, 380)) sfx('rf_caw'); }
    else if (c.st === 'fly') { c.a += dt * .7; const cx = c.hx - 30, cy = c.hy + 20; c.x = cx + Math.cos(c.a) * c.r; c.y = cy + Math.sin(c.a) * c.r * .45 - 12;
      if (c.t <= 0) { c.st = 'home'; } }
    else if (c.st === 'home') { const dx = c.hx - c.x, dy = c.hy - c.y, d = Math.hypot(dx, dy); if (d < 2) { c.x = c.hx; c.y = c.hy; c.st = 'sit'; c.t = rfRnd(8, 20); } else { const s = Math.min(d, 46 * dt); c.x += dx / d * s; c.y += dy / d * s; } } } }
function rfCrowObjs(out, t) { if (!RF.crows) return; for (const c of RF.crows) { const sit = c.st === 'sit', im = sit ? RF_CROW[0] : RF_CROW[1 + (Math.floor(t / 140 + c.ph) % 2)];
    if (sit) { const flip = Math.floor(t / 2600 + c.ph) % 3 === 0; out.push({img: SEA_BLANK, x: 0, y: 0, base: c.base + .1, after() { const x0 = X(c.x) - 3, y0 = Y(c.y) - 5; if (flip) { lx.save(); lx.translate(x0 + 7, y0); lx.scale(-1, 1); lx.drawImage(im, 0, 0); lx.restore(); } else lx.drawImage(im, x0, y0); }}); }
    else out.push({img: im, x: Math.round(c.x) - 3, y: Math.round(c.y) - 2, base: 1e9 - 3}); } }
function rfAmb(m, dt) { if (!rfNear(m, 520)) return; RF.ct -= dt; if (RF.ct <= 0) { RF.ct = rfRnd(4, 9); sfx('rf_creak'); }
  if (rfHere() && RF.vis > .5) { RF.wt -= dt; if (RF.wt <= 0) { RF.wt = rfRnd(9, 16); sfx('rf_wisp'); } } }

/* ================= THE FRAME, AND THE GAME'S OWN FUNCTIONS WRAPPED ================= */
function rfObjs(out, m, dt, t) { if (!RF.J || !RF.I || !rfNear(m, RFN.near + 200) && !(RF.cut)) { rfCrewObjs(out, t); return; }
  if (rf3()) { RF3.mist(out, t, m); rfGhosts(out, m, dt, t); rfGlints(out, t); rfCutObjs(out, t); RF3.crowObjs(out, t); rfCrewObjs(out, t); return; }
  rfMistObj(out, t); rfLowObjs(out); rfGhosts(out, m, dt, t); rfGlints(out, t); rfCutObjs(out, t); rfCrowObjs(out, t); rfCrewObjs(out, t); }
function rfWatch(m, dt, t) { if (!RF.J || !RF.I || !m || m.loc !== SEA) return; if (rfNear(m, RFN.near)) { rfArt(); if (OC.isle.reef && OC.isle.reef.ok) rfMistStep(); }
  if (!rfNear(m, RFN.near + 200)) return; if (rf3()) { if (RF.ok) { RF3.warm(); RF3.crows(m, dt); } } else if (RF.ok && OC.isle.reef && OC.isle.reef.ok) rfCrowsTick(m, dt); rfAmb(m, dt); if (RF.ok && !OC.sail && rfOnReef(m)) rfPickTick(m); rfCutTick(dt); }
function rfWrap() { if (rfWrap.done || typeof SEH === 'undefined') return; rfWrap.done = true;
  { const fr = SEH.frame; SEH.frame = (m, people, dt, t, H) => { const f0 = performance.now(); try { rfWatch(m, dt, t); } catch (e) { console.error(e); }
      let hits = fr(m, people, dt, t, H);
      try { if (RF.J && RF.I && rfNear(m, RFN.near + 200)) { if (!rf3()) rfMistOver(t); else W3D.whole(); rfGloom(m); if (rf3()) W3D.at(m.x, m.y); rfGlow(t); } } catch (e) { console.error(e); }
      if (RF.cut) hits = new Map();
      if (RF.J && rfNear(m, RFN.near)) { const C = RF.cost, d = performance.now() - f0; C.n++; C.ms += d; C.max = Math.max(C.max, d); } return hits; }; }
  { const se = window.seaExtra; window.seaExtra = (out, m, dt, t, onScr) => { if (se) se(out, m, dt, t, onScr); try { rfObjs(out, m, dt, t); } catch (e) { console.error(e); } }; }
  { const sc = window.seaCam; window.seaCam = (fx, fy, m) => { const C = RF.cut; if (C && rf3()) { const q = RF3.cam(); if (q) return q; } else if (C) { let x = 0, y = 0, n = 0; for (const g of C.g) if (g.vis > 0 && !(C.B && g.on)) { x += g.x; y += g.y; n++; }
        if (C.B && (C.ph !== 'lines')) { x += C.B.x * 2; y += C.B.y * 2; n += 2; } if (n) return [x / n, y / n - 20]; } return sc ? sc(fx, fy, m) : null; }; }
  { const tp = SEH.tap; SEH.tap = (e, m, x, y) => { if (RF.cut) { rfCutNext(); return true; } if (RF.talk) { rfNext(); return true; } try { if (rfTapGhost(m, x, y)) return true; } catch (er) { console.error(er); } return tp(e, m, x, y); }; }
  { const jy = SEH.joy; SEH.joy = (m, J) => { try { if (RF.cut || RF.talk) return true; if (rfWalkUp(m, J)) return true; } catch (e) { console.error(e); } return jy ? jy(m, J) : false; }; }
  { const ws = wlStep; wlStep = function (e, dt) { if (e === WL.me && e.loc === SEA && (RF.talk || RF.cut || RF.busy)) { e.walk = false; e.path = []; return; } return ws(e, dt); }; }
  { const jv = joyVec; joyVec = function () { const m = WL.me; return m && m.loc === SEA && scene === scenes.town && RF.cut ? null : jv(); }; }
  { const eh = window.seaEnterHook; window.seaEnterHook = () => { if (eh) eh(); try { if (RF.cut) rfCutEnd(); if (RF.talk) rfHush(); RF.vis = 0; rfApply(); } catch (e) { console.error(e); } }; }
  setInterval(() => { const m = WL.me, off = scene !== scenes.town || !m || m.loc !== SEA;
    if (RF.talk && (off || !rfOnReef(m) || Math.hypot(m.x - rfGhostAt('capt')[0], m.y - rfGhostAt('capt')[1]) > 90)) rfHush();
    if (RF.cut && off) { const C = RF.cut; RF.cut = null; hallBars(false); if (C.ph !== 'lines' || C.i >= RF_END.length - 1) rfCrewOp(false); } }, 400); }
window.reefCost = () => { const C = RF.cost, r = {frames: C.n, avgMs: C.n ? +(C.ms / C.n).toFixed(2) : 0, maxMs: +C.max.toFixed(2)}; RF.cost = {n: 0, ms: 0, max: 0}; return r; };
window.reefState = () => ({pq: rfS(), st: RF.st, joined: rfJoined(), vis: +RF.vis.toFixed(2), cut: RF.cut && {ph: RF.cut.ph, t: +RF.cut.t.toFixed(1), ship: !!RF.cut.B, g: RF.cut.g.map(g => [Math.round(g.x), Math.round(g.y), +g.vis.toFixed(2), !!g.on])}, talk: !!RF.talk, ok: RF.ok, reload: typeof NF !== 'undefined' ? NF.reload : null});

/* ================= THE LAB: the Sea menu ================= */
window.reefLab = k => { if (!rfLab()) { toast('Only in the lab on this computer'); return; } if (!RF.J || typeof PQ === 'undefined') { toast('The reef is still loading'); return; }
  document.querySelectorAll('.modal.on').forEach(q => q.classList.remove('on')); if (RF.talk) rfHush(); if (RF.cut) rfCutEnd();
  const set = s => { if ((PQL.s | 0) < s) { PQL.s = s; PQL.h = 15; PQL.isle = 1; delete PQL.next; pqSave(); } pqSet(PQL.s); };
  const st = (it, fr) => { RFL.it = it; RFL.fr = fr; rfSave(); RF.st = {it: Object.assign({}, it), fr: Object.assign({}, fr)}; b5LabSet('ghost', 0); rfApply(); };
  const sea = fn => { const f = () => { seaLab(); const t0 = performance.now(), iv = setInterval(() => { const m = WL.me; if (m && m.loc === SEA && scene === scenes.town && !WL.fading && OC.layers) { clearInterval(iv); if (OC.cut) cutEnd(true); setTimeout(() => fn(WL.me), 80); } else if (performance.now() - t0 > 9000) clearInterval(iv); }, 60); };
    if (scene === scenes.town && WL.me) f(); else go('town', () => setTimeout(f, 450)); };
  const foot = (m, p) => { OC.sail = false; OC.boat = OC.mine; seaMoorBoat(0, OC.mine); const I = rfIsle(); isleArt(I); rfArt(); m.x = I.x + p[0]; m.y = I.y + p[1]; m.dir = 'back'; m.path = []; m.todo = null; m.walk = false; OC.camOk = false; netMove(); };
  if (k === 'arrive') { set(11); st({}, {}); RF.met = false; try { localStorage.removeItem('m2_reef_met'); } catch (e) {} sea(() => seaLab('reef')); return; }
  if (k === 'items') { set(11); st({capt: 1, deck: 1, nav: 1, bosun: 1}, {}); RF.met = true; sea(m => { const c = RF.J.isle.spots.ghost.capt; foot(m, [c[0], c[1] + 36]); }); return; }
  if (k === 'crew') { set(11); st({}, {capt: 1, deck: 1, nav: 1, bosun: 1}); RF.met = true; sea(m => { const c = RF.J.isle.spots.ghost.capt; foot(m, [c[0], c[1] + 36]);
      const B = PQ.ship; if (B && RF.bigMoor >= 0) { if (typeof pqArt === 'function') pqArt(); if (!OC.fleet.includes(B)) OC.fleet.push(B); B.lock = false; if (typeof pqBerthFit === 'function') pqBerthFit(); seaMoorBoat(RF.bigMoor, B); }
      setTimeout(() => { rfArt().then(() => { RF.vis = 1; rfCutStart(); }); }, 1200); }); return; }
  if (k === 'reset') { for (const q in RFL) delete RFL[q]; try { localStorage.removeItem('m2lab_reef'); localStorage.removeItem('m2_reef_met'); } catch (e) {} b5LabSet('ghost', 0); RF.st = {it: {}, fr: {}}; RF.met = false; rfApply(); toast('Reef reset'); } };
function rfLabMenu() { if (typeof LAB === 'undefined' || !LAB) return; const add = () => { const g = document.querySelector('#seaLabModal .slg'); if (!g) return false;
    for (const [n, k] of [['Reef: arrive', 'arrive'], ['Reef: all items', 'items'], ['Reef: crew joins', 'crew'], ['Reef: reset', 'reset']]) { const b = document.createElement('button'); b.className = 'btn dark'; b.textContent = n; b.onclick = () => { try { reefLab(k); } catch (e) { console.error(e); toast(e.message); } }; g.appendChild(b); } return true; };
  if (!add()) { const iv = setInterval(() => { if (add()) clearInterval(iv); }, 500); } }
