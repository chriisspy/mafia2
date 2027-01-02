/* ================= THE BLACKSMITH + THE MINE (24 Nov 2026, his asks) =================
   SMITHY and MINE (their loc numbers) are registered in south.js; this file is everything inside them.
   THE MINE (rebuilt the same day, his words: "a lot better ... pickaxe swing animations, the cave and rocks are the 3d sprite stack
   style, you are actually mining these rocks or mining the walls ... different levels of cave, the deeper you go the harder the rocks
   ... diamond rocks, emerald rocks ... a new currency called Crystals ... only broken by a gold pickaxe"):
     - a cave is a grid of 16 px cells. Every wall block and every rock is a SPRITE STACK (tools/make_mine.py makes the slice strips:
       assets/mine/rocks.png, walls.png, floor.png). Any wall beside the floor can be dug out, so you tunnel where you like.
     - 12 levels (25 Nov: two to a pickaxe), every pair with its own stone. A ladder shaft goes down. Deeper = more hits, more gold in the rocks,
       and from level 5 down it is dangerous (see DEEPER AND DARKER, further down).
     - crystal rocks (emerald, ruby, diamond) are found under a rock or wall you break from level 7 down, rarely. Gold pickaxe or better.
   THE BLACKSMITH: a chibi like the cast (tools/make_smith.py). He smelts gold (10 chunks = 15 coins, his numbers 25 Nov), sells pickaxes
   and swaps crystals for gold chunks.
   Server ops (functions/mine.js): mgo, mbreak, mfall, mpick, mcry, smelt, smeltGet. The server decides what is in every rock, so nothing here can be
   faked. (8 Dec 2026, his ask: going up and down the ladder gave a whole new level) A LEVEL STAYS THE SAME all week: its shape, rocks and veins
   come from a seed (functions/minegen.js, the same file the server uses), what you broke stays broken, gold grows back one spot at a time and
   now and then a crystal turns up (mineSync, further down). Stone rocks (one every 45 s) and plain walls (one every 90 s) grow back too, slower, and never where you stand or in your way out. mineLocal() = the same rules on this computer only (the ?lab on localhost, or while the ops are not deployed).
   MR = the numbers. THE SAME NUMBERS LIVE IN functions/mine.js: change both. */

const MR = {
  picks: [{id: 'wood', name: 'Wooden pickaxe', price: 0, pow: 1}, {id: 'stone', name: 'Stone pickaxe', price: 250, pow: 2}, {id: 'iron', name: 'Iron pickaxe', price: 500, pow: 3},
    {id: 'steel', name: 'Steel pickaxe', price: 1000, pow: 5}, {id: 'gold', name: 'Gold pickaxe', price: 2500, pow: 8},
    {id: 'diamond', name: 'Diamond pickaxe', price: 3500, cry: 5, pow: 12},
    {id: 'obsidian', name: 'Obsidian pickaxe', price: 6000, need: {obs: 10}, pow: 17}, {id: 'ember', name: 'Ember pickaxe', price: 10000, need: {emb: 10}, pow: 24},
    {id: 'moonsteel', name: 'Moonsteel pickaxe', price: 16000, need: {moss: 8, steel: 4}, pow: 34}, {id: 'kingstone', name: 'Kingstone pickaxe', price: 25000, need: {king: 3}, pow: 48}],   // (23 Dec 2026, his ask) 20 levels: 13-20 with four new pickaxes; crystals per rock there never beat level 10's (odds x what is in them); level 12's gold doubled (7.2 -> 14.4) and up about 8% a level after it. pipLv = Pip's level (his cracked wall, his shop), it was the bottom one   // (25 Nov, his ask) crafted: 3500 coins + 5 crystals   // pickaxe n digs down to level n + 1; only the last one breaks crystal
  levels: 20, pipLv: 12, lvmul: [1, 1.3, 1.7, 2.2, 2.8, 3.5, 4.4, 5.4, 6.6, 8, 9.6, 11.5, 16.5, 19.5, 24, 28, 35, 41, 50, 59],   // (25 Nov, his ask) 12 levels, two to a pickaxe (mNeed); lvmul = how much harder each level's stone is
  hp: {s: 3, g: 4, r: 6, w: 4, G: 5, R: 7, e: 30, u: 36, d: 44, o: 8, l: 7, m: 4},
  // (24 Dec 2026, his ask: "crystals get easier to find as the levels go down ... but harder to break" and "gold chunks pay even more") cryOdds = a find under a break, now easier every level down;
  // cryTick = the old odds, still used for the ones that turn up while you wait; cryHard = how much tougher a crystal is there (5 swings on level 7, 10 to 14 with the right pickaxe from 13 down)
  cryTick: [0, 0, 0, 0, 0, 0, 1 / 400, 1 / 300, 1 / 200, 1 / 80, 1 / 100, 1 / 110, 1 / 111, 1 / 112, 1 / 114, 1 / 115, 1 / 117, 1 / 118, 1 / 120, 1 / 122],
  cryHard: [1, 1, 1, 1, 1, 1, 1, 1.1, 1.3, 1.5, 2.6, 2.9, 4.5, 4.9, 7.4, 8, 12, 13, 17, 18.5],
  // ORES in the walls: o obsidian, l a lava rock (ember ore). Moonmoss is cut in the Forgotten Forest (29 Dec 2026, his ask: forest.js, op fmoss). kit.or = {obs, emb, moss, steel, king}: no backpack slot, only the Blacksmith wants them (picks: need)
  ores: {o: {lv: [11, 12], n: 3, id: 'obs'}, l: {lv: [13, 14], n: 3, id: 'emb'}}, oreRegrowMs: 480000, steel: {stone: 20, price: 400},
  camp: {lv: 15}, chest: 7500, hoard: {mend: 500, cry: 10},   // level 15's doorway to the camp (minegear.js), the bottom's chest, the Gold Hoarder's crown (hoarder.js)
  golem: {lv: [17, 18], ms: 720000, odds: .25, two: .4},   // the King's Golem: 1 Kingstone, two of them this often            // s stone, g gold rock, r rich rock, w plain wall, G gold vein, R rich vein, e emerald, u ruby, d diamond
  rocks: 16, veins: 8, rockOdds: [[70, 28, 2], [64, 32, 4], [58, 36, 6], [53, 38, 9], [48, 40, 12], [44, 41, 15], [40, 42, 18], [36, 43, 21], [32, 44, 24], [28, 45, 27], [24, 45, 31], [20, 45, 35], [18, 45, 37], [16, 45, 39], [14, 45, 41], [12, 45, 43], [11, 44, 45], [10, 43, 47], [9, 42, 49], [8, 40, 52]],   // per level: stone, gold, rich (out of 100)
  cryFrom: 7, cryOdds: [0, 0, 0, 0, 0, 0, 1 / 300, 1 / 220, 1 / 150, 1 / 80, 1 / 70, 1 / 62, 1 / 54, 1 / 48, 1 / 42, 1 / 37, 1 / 33, 1 / 29, 1 / 25, 1 / 22]   /* (4 Dec, his intent: level 10 is THE level for finds; 11-12 rarer finds, bigger crystals via cryMix) */   /* (3 Dec, his call: 'less common in the mines' but 'slightly more common in level 10'. Level 10 is now the best level to find one; 11-12 still give the bigger ones (cryMix). Was 280, 200, 140, 96, 68, 48) */   /* (27 Nov 2026, his call) 1 in 350 rocks on level 7, easier each level down */, cryMix: [0, 0, 0, 0, 0, 0, [90, 10, 0], [80, 20, 0], [70, 25, 5], [62, 30, 8], [50, 35, 15], [40, 38, 22], [39, 38, 23], [38, 38, 24], [36, 39, 25], [35, 39, 26], [34, 39, 27], [33, 39, 28], [31, 40, 29], [30, 40, 30]], cryYield: {e: 1, u: 2, d: 4}, cryKeep: 3,   // a crystal rock under a break: the chance, which one, how many crystals
  goldMul: [1.2, 1.5, 1.8, 2.16, 2.52, 3, 3.6, 4.2, 4.8, 5.52, 6.36, 14.4, 17, 20, 23.5, 27.5, 32, 37.5, 44, 52],                                     // round 3, his note: "the lower you go ... the more gold chunks there are in each rock": gold rocks and veins pay this many times more per level. (8 Dec 2026, "pay slightly more": all 1.2x; was 1, 1.25, 1.5, 1.8, 2.1, 2.5, 3, 3.5, 4, 4.6, 5.3, 6)
  regrowMs: 120000, stoneRegrowMs: 45000, wallRegrowMs: 90000, cryTickMs: 120000, resetHours: 3, resetDays: 7, resetTz: 'Australia/Sydney',                            // (8 Dec 2026) THE MINE THAT STAYS THE SAME (functions/minegen.js): gold grows back one spot every 2 min per level, stone one every 45 s, a dug wall one every 90 s; every 2 min a level rolls once for a new crystal; a new layout every 7 days (Monday, Sydney)
  bait: {n: 5, price: 150, max: 20},                                          // (26 Nov) GLIMMER BAIT, sold by Pip once he is mended: this many for this many coins, and the most you can carry (op gbuy)
  crackHits: 5,                                                               // (25 Nov) the cracked wall on level 12 (THE GLIMMERKIN, further down): this many swings with any pickaxe
  hearts: 3, fallLoss: .2,                                                    // (25 Nov) 3 hearts in the mine; passing out costs this share of the gold chunks you carry
  dayGold: Infinity, dayCry: Infinity,   /* (26 Nov, his call) NO limit and no reset any more: the same as functions/mine.js */ cryGold: 1000, smeltIn: 20, smeltOut: 25, smeltMin: 100, smeltMs: 300000, smeltPer: 36735, smeltMax: 21600000,   /* (4 Dec, his calls) pays 1.25x (was 10 -> 15 = 1.5x); 5 min for the first 20 chunks, +36.7 s per 20 more: 1000 chunks = 35 min, and it keeps growing past that (2000 ~66 min), only a 6 h safety cap. Was 5 min +1 min per 10, max 30 */ smeltCool: 600000, swing: [680, 650, 620, 590, 550, 520, 490, 460, 430, 400]   /* (31 Dec 2026, his ask: "as you upgrade your pickaxe, it also can hit faster ... the lower end a bit slower") how long one swing takes, pickaxe by pickaxe; everybody was 520 */};   // smeltMs: he takes 5 minutes over 10 chunks, smeltPer more for every 10 after that, never over smeltMax; smeltCool: his rest after a job is done (26 Nov, his asks)
const mHits = (k, lv, pick) => k === 'c' ? MR.crackHits : Math.max(1, Math.ceil(MR.hp[k] * ('eud'.includes(k) ? MR.cryHard[lv - 1] : MR.lvmul[lv - 1]) / MR.picks[pick].pow));
const isCry = k => 'eud'.includes(k), isOre = k => k === 'o' || k === 'l' || k === 'm';   // (24 Dec 2026) obsidian, lava rock, moonmoss: MR.ores
const mNeed = lv => (lv - 1) >> 1;   // the pickaxe a level asks for: wood 1-2, stone 3-4, iron 5-6, steel 7-8, gold 9-10, diamond 11-12, obsidian 13-14, ember 15-16, moonsteel 17-18, kingstone 19-20
const ORE_IT = {obs: ['obsidian', 'Obsidian'], emb: ['emberore', 'Ember ore'], moss: ['moonmoss', 'Moonmoss'], steel: ['steelbar', 'Steel bar'], king: ['kingstone', 'Kingstone']}, oreImg = (id, sc) => { const im = IMG['mitem/' + id]; return im ? iconImg(im, sc) : ''; };
const CRY_NAME = {e: 'emerald', u: 'ruby', d: 'diamond'}, CRY_GLOW = {e: '90,255,170', u: '255,110,120', d: '150,225,255'};

function mineLoad() {
  const L = (k, src) => load(k, src).catch(() => {});
  const lay = fetch('assets/smithy/layout.json?v=' + av('assets/smithy/layout.json')).then(r => r.ok ? r.json() : null).then(smithyLayout).catch(e => console.warn(e))   /* (27 Nov 2026, his ask) the map builder's file, before the mask is made */
    .then(() => Promise.all([...new Set(SM_PROPS.map(q => q.lib))].map(k => L('sp/' + k, `assets/builder/props/${k}.png`)).concat(SM_D.walk ? [L('smwalk', 'assets/interiors/smithy-walk.png')] : [])));
  return Promise.all([lay, addScript('functions/minegen.js').catch(e => console.warn(e))   /* (8 Dec 2026) the mine's layout and memory, the very file the server runs */, addScript('minedeep.js').catch(e => console.warn(e)), addScript('minegear.js').catch(e => console.warn(e)), addScript('hoarder.js').catch(e => console.warn(e))   /* level 20's chest and who lives in it */   /* the camp's things and its doorway */, addScript('minemood.js').catch(e => console.warn(e))   /* what moves in the ten themes */   /* (23 Dec 2026) levels 13 to 20: the carts, the steam, the pits, the creatures */, L('hall/smithy', 'assets/interiors/smithy.png'), L('smith/front', 'assets/final/smith/front.png'),
    L('mine/rocks', 'assets/mine/rocks.png'), L('mine/props', 'assets/mine/props.png'), L('smith/work', 'assets/final/smith/work.png'),
    fetch('assets/final/smith/work.json?v=' + BUILD).then(r => r.json()).then(j => { SMW.rows = j.rows; SMW.cell = j.cell; }).catch(() => {}), L('mine/walls', 'assets/mine/walls.png'), L('mine/floor', 'assets/mine/floor.png'), L('mine/lift', 'assets/mine/lift.png'),
    ...['forge', 'anvil', 'counter', 'toolrack', 'barrel', 'coal', 'grindstone', 'coins'].map(k => L('sm/' + k, `assets/smithy/${k}.png`)),
    ...['front', 'right', 'back', 'left'].map(d => L('pip/' + d, `assets/final/pip/${d}.png`)),
    ...Object.entries(ORE_IT).map(([k, q]) => L('mitem/' + k, `assets/mine/items/${q[0]}.png`)),
    ...MR.picks.map(p => p.id).flatMap(k => [L('pick/' + k, `assets/mine/picks/${k}.png`), L('pick/' + k + '-swing', `assets/mine/picks/${k}-swing.png`)])]).then(mineMasks);
}
function mineMasks() {
  const sm = IMG['hall/smithy']; if (sm) IMG['hallw/smithy'] = maskCanvas(sm.width, sm.height, [[14, 82, 518, 228], [225, 226, 244, 241]], [...SMITHY_OBJS.filter(o => o.solid).map(o => o.solid), ...SM_PROPS.filter(q => q.solid !== false).map(propFoot).filter(Boolean)], (SM_D.walk && IMG.smwalk) || undefined);   // (27 Nov 2026) the floor is his painted mask once the map builder has saved one; the feet of his props are solid
  HALLS[SMITHY - 100].g = null; mineGeo(1); mineFill('');   // a first cave, so the place always has a floor to stand on
}

/* ---------- WHAT YOU CARRY: gold chunks, crystals, your best pickaxe ---------- */
const GOLD = {n: 0, cry: 0, pick: 0, gb: 0, job: null, local: false, kit: {or: {}, cg: {}, arm: 0, lk: 0, ch20: 0, hq: null, ring: 0}};   // kit = (24 Dec 2026) the ores, the camp's things, the chest and the Hoarder's quest, straight from the wallet   // job = your gold at the Blacksmith's: {c: coins it makes, t: when he started}
const pxIcon = (rows, C) => { const c = mk(rows[0].length, rows.length), x = c.getContext('2d'); rows.forEach((r, y) => [...r].forEach((ch, i) => { if (C[ch]) { x.fillStyle = C[ch]; x.fillRect(i, y, 1, 1); } })); return c; };
const GOLD_ICON = pxIcon(['..KKKK...', '.KYYWYK..', 'KYYYYYgK.', 'KYGYYYgK.', 'KGGYYggK.', '.KgggggK.', '..KKKKK..'], {K: '#1a1430', Y: '#ffd25e', W: '#fff6cf', G: '#e8b13a', g: '#b9781f'});
const CRY_ICON = pxIcon(['...KKK...', '..KWCCK..', '.KWCCCDK.', 'KWCCCCDDK', 'KCCCCDDDK', '.KCCDDDK.', '..KCDDK..', '...KDK...', '....K....'], {K: '#1a1430', W: '#ffffff', C: '#8fe6ff', D: '#3d9fe0'});
if (window.ICO2 && ICO2.has('crystal')) for (const [c, k] of [[GOLD_ICON, 'gold'], [CRY_ICON, 'crystal']]) { const s = ICO2.canvas(k, 'small'); c.width = s.width; c.height = s.height; c.getContext('2d').drawImage(s, 0, 0); }   // (31 Dec 2026) the icon set's own chunk and crystal, wherever these two are drawn
const iconImg = (ic, sc) => { const M = iconImg.m || (iconImg.m = new Map()); let k = M.get(ic); if (!k) M.set(ic, k = {}); return k[sc] || (k[sc] = iconImg1(ic, sc)); };   // (23 Dec 2026) made once: a canvas into a picture's address is slow, and the hearts asked for three of them at the very moment you are hit
const iconImg1 = (ic, sc) => { const c = mk(ic.width * sc, ic.height * sc), x = c.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(ic, 0, 0, c.width, c.height); return `<img src="${c.toDataURL()}" style="width:${c.width}px;height:${c.height}px;image-rendering:pixelated;vertical-align:-2px" alt="">`; };
const setImg = (k, c) => sc => window.ICO2 && ICO2.has(k) ? (sc > 2 ? `<img class="ic solo" src="${ICO2.url(k)}" width="${16 * Math.max(2, Math.round(sc * 9 / 16))}" height="${16 * Math.max(2, Math.round(sc * 9 / 16))}" alt="">` : ic(k, 2, 'mat').replace('<img', '<img style="margin:0"')) : iconImg(c, sc), goldImg = setImg('gold', GOLD_ICON), cryImg = setImg('crystal', CRY_ICON);
const kitTake = k => { if (!k) return; const o = v => v && typeof v === 'object' ? v : null; Object.assign(GOLD.kit, {or: {...o(k.or)}, cg: {...o(k.cg)}, arm: k.arm | 0, lk: +k.lk || 0, ch20: k.ch20 | 0, hq: o(k.hq) && {s: k.hq.s | 0, p: k.hq.p | 0}, ring: k.ring | 0, sw: k.sw | 0, bw: k.bw | 0, hd: String(k.hd || '')}); if (window.MGEAR && MGEAR.took) MGEAR.took(); };
{ const _wa = walletApply; walletApply = function (w) { _wa(w); kitTake(w && w.kit); if (!GOLD.local) { const k = (w && w.kit) || {}; GOLD.n = k.gold | 0; GOLD.cry = k.cry | 0; GOLD.pick = clamp(k.pick | 0, 0, MR.picks.length - 1); GOLD.gb = Math.max(0, k.gb | 0); GOLD.job = k.sm && k.sm.t ? {c: k.sm.c | 0, t: +k.sm.t, d: +k.sm.d || 0} : null; GOLD.smd = +k.smd || 0; } goldChip(); if ($('#baitModal') && $('#baitModal').classList.contains('on')) baitUI(); if ($('#smithModal').classList.contains('on')) smithUI(); }; }
function goldChip() {   // gold and crystals beside the coins, in the Blacksmith and the Mine
  const row = $('#hallBar .lrow'); if (!row) return; let c = $('#goldChip'), d = $('#cryChip');
  if (!c) { c = document.createElement('span'); c.className = 'lchip'; c.id = 'goldChip'; row.appendChild(c); d = document.createElement('span'); d.className = 'lchip'; d.id = 'cryChip'; row.appendChild(d); }
  const m = WL.me, on = !!m && (m.loc === SMITHY || m.loc === MINE); c.style.display = d.style.display = on ? '' : 'none'; if (!on) return;
  const sig = GOLD.n + '|' + GOLD.cry; if (goldChip.sig === sig) return; goldChip.sig = sig;
  c.innerHTML = goldImg(2) + ' <span>' + GOLD.n + '</span>'; d.innerHTML = cryImg(2) + ' <span>' + GOLD.cry + '</span>';
}

/* ---------- the server, or this computer standing in for it ---------- */
const LABM = (() => { try { return JSON.parse(LABSTORE.getItem('m2lab_mine') || 'null') || {}; } catch (e) { return {}; } })();
function mineLocal(op, d) {
  d = d || {}; const W = LABM, bad = m => { throw new Error(m); }, save = () => { try { LABSTORE.setItem('m2lab_mine', JSON.stringify(W)); } catch (e) {} };
  if (!GOLD.local) { GOLD.local = true; if (W.gold == null) { W.gold = GOLD.n; W.cry = GOLD.cry; W.pick = GOLD.pick; } }
  W.gold |= 0; W.cry |= 0; W.pick |= 0; W.cs = W.cs || ''; const day = 'h' + Math.floor(Date.now() / 3600000); if (W.dk !== day) { W.dk = day; W.m = 0; W.c = 0; }
  const sync = () => { GOLD.n = W.gold; GOLD.cry = W.cry; GOLD.pick = W.pick; GOLD.job = W.sm || null; GOLD.smd = +W.smd || 0; goldChip(); save(); };
  const roll = odds => { let r = Math.random() * 100; for (let i = 0; i < odds.length; i++) { r -= odds[i]; if (r < 0) return i; } return 0; };
  if (op === 'mgo' || op === 'mbreak') {   // (8 Dec 2026) the same order as functions/mine.js, through the same functions/minegen.js
    const now = Date.now() + (W.warp | 0), K = {cs: W.cs}, R = labMR(), w = {mn: W.mn};
    if (op === 'mgo') { const lv = d.lv | 0; if (lv < 1 || lv > MR.levels) bad('No such level.'); if (W.pick < mNeed(lv)) bad('You need a better pickaxe to go deeper.');
      const mn = MG.ready(w, K, R, now), s = MG.levelSeed(mn.s, lv), k = MG.kinds(R, s, lv), L = MG.level(mn, lv, k.length, now, R); MG.pass(R, mn, K, lv, L, k, s, now);
      W.mn = mn; W.cs = K.cs; W.mine = {lv, t: now, v: 2, wk: mn.wk}; sync(); return {lv, k, s, ws: mn.s, wk: mn.wk, v: JSON.parse(JSON.stringify(MG.view(R, L, K, lv, mn))), now}; }   // (a copy, as the server's answer is)
    const M = W.mine; if (!M || M.v !== 2) bad('You are not in the mine.'); const lv = M.lv; if (!(lv >= 1 && lv <= MR.levels) || W.pick < mNeed(lv)) bad('You are not in the mine.');
    const mn = MG.ready(w, K, R, now); W.mn = mn; W.cs = K.cs; if (mn.wk !== M.wk) { save(); bad('The mine has shifted. Go up or down a level.'); }
    const s = MG.levelSeed(mn.s, lv), k = MG.kinds(R, s, lv), L = MG.level(mn, lv, k.length, now, R), G = MG.geo(R, s, lv); MG.pass(R, mn, K, lv, L, k, s, now);
    const T = MG.target(R, G, k, L, K, lv, d, m => { save(); bad(m); }), kk = T.k; if (isCry(kk) && W.pick < 4) bad('Only a gold pickaxe can break crystal.');
    const r = Math.random(); let got = 0, gc = 0;
    if (isCry(kk)) gc = Math.min(MR.cryYield[kk], MR.dayCry - W.c);
    else got = kk === 's' ? (r < .2 ? 1 : 0) : kk === 'w' ? (r < .08 ? 1 : 0) : kk === 'g' ? 1 + (r < .35) : kk === 'r' ? 2 + Math.floor(r * 3) : kk === 'G' ? 2 + (r < .3) : 3 + Math.floor(r * 3);
    if ('grGR'.includes(kk)) got = Math.floor(got * MR.goldMul[lv - 1] + Math.random());
    got = Math.max(0, Math.min(got, MR.dayGold - W.m));
    let st = kk === 's' || kk === 'w' ? 1 : 0, full = 0; const rock = T.t === 'i';   // (4 Dec) THE BACKPACK (inv.js), the same as functions/mine.js: a rock stays when nothing fits, gold past the room is lost, a wall always breaks
    if (window.invRoom && !isCry(kk)) { if (st && invRoom('stone') < 1) { if (rock) { save(); bad('Backpack full.'); } st = 0; full = 1; }
      const rg = invRoom('gold', st ? {stone: 1} : null); if (got > rg) { if (rock && !st && !rg) { save(); bad('Backpack full.'); } got = rg; full = 1; } }
    MG.take(T, L, K, now);
    if (st && window.matLab && window.matHave) { const H = matHave(); matLab(true, (H.stone | 0) + 1, H.wood | 0); }   // the lab's stone lives with build.js's
    W.m += got; W.gold += got; W.c += gc; W.cry += gc;
    let grow = null; const lab = typeof LABLOCAL !== 'undefined' && LABLOCAL && LABM.cryAlways ? LABM.cryAlways : '';   // the lab only: LABM.cryAlways = 'e' | 'u' | 'd' puts a crystal under every break, to look at them
    if (!isCry(kk) && lv >= MR.cryFrom && MG.cryWaiting(mn, K) < MR.cryKeep && (lab || Math.random() < MR.cryOdds[lv - 1])) { const x = MG.under(R, G, T, L, k); if (x) { const c = lab || 'eud'[roll(MR.cryMix[lv - 1])]; L.c[x] = c; grow = {x, k: c}; } }
    W.cs = K.cs; W.mine.t = now; sync(); return {got, gc, st, gold: W.gold, cry: W.cry, grow, cap: W.m >= MR.dayGold, full, now, v: JSON.parse(JSON.stringify(MG.view(R, L, K, lv, mn)))}; }
  if (op === 'qcrack' || op === 'qpip') { const Q = W.q || (W.q = {s: 0}); if (!W.mine || W.mine.lv !== MR.pipLv) bad('You are not there.');   // the same order as functions/quest.js
    if (op === 'qcrack') { if (Q.s < 1) Q.s = 1; QUEST.s = Q.s; save(); return {s: Q.s}; }
    if (Q.s < 1) bad('Not yet.'); const got = Q.s === 1; if (got) Q.s = 2; QUEST.s = Q.s; save(); return {s: Q.s, got}; }
  if (op === 'qmoss' || op === 'qheal') { const Q = W.q || (W.q = {s: 0}), heal = op === 'qheal';   // batch 2, the same order as functions/quest.js: the moss is cut in the forest (107), Pip is mended on level 12
    if (heal ? !W.mine || W.mine.lv !== MR.pipLv : (d.at | 0) !== 107) bad('You are not there.'); if (Q.s < (heal ? 3 : 2)) bad('Not yet.');
    const got = Q.s === (heal ? 3 : 2); if (got) Q.s++; if (got && !heal && d.i >= 0) (Q.mt = Q.mt || {})['p' + d.i] = Date.now(); QUEST.s = Q.s; save(); return {s: Q.s, got, mt: heal ? null : Q.mt}; }
  if (/^q(moon|fang|hcrack|forge|ember)$/.test(op)) { const Q = W.q || (W.q = {s: 0}), at = d.at | 0;   // batch 3, THE FOUR KEYSTONES, the same order as functions/quest.js: the place, then Pip mended (and the cracked stone, for the forge); each flag set once; all four = step 5
    const [flag, here, need] = {qmoon: ['moon', at === 102], qfang: ['fang', at === 107], qhcrack: ['hc', at === 107], qforge: ['hearth', at === 104, 'hc'], qember: ['ember', !!W.mine && W.mine.lv === 11]}[op];
    if (!here) bad('You are not there.'); if ((Q.s | 0) < 4 || (need && !Q[need])) bad('Not yet.'); const got = !Q[flag] && !(flag === 'hc' && Q.hearth); if (got) Q[flag] = 1;
    if (Q.s === 4 && ['moon', 'fang', 'hearth', 'ember'].every(k => Q[k])) Q.s = 5; QUEST.s = Q.s; save(); return {s: Q.s, got, k: {moon: Q.moon ? 1 : 0, fang: Q.fang ? 1 : 0, hc: Q.hc ? 1 : 0, hearth: Q.hearth ? 1 : 0, ember: Q.ember ? 1 : 0}}; }
  if (op === 'qopen') { const Q = W.q || (W.q = {s: 0}); if ((d.at | 0) !== 108) bad('You are not there.'); if ((Q.s | 0) < 5) bad('Not yet.'); const got = Q.s === 5; if (got) Q.s = 6; QUEST.s = Q.s; save(); return {s: Q.s, got}; }   // batch 4, THE TEMPLE, the same order as functions/quest.js: asked from the hollow (108), never before all four stones
  if (op === 'qking') { const Q = W.q || (W.q = {s: 0}); if ((d.at | 0) !== 109) bad('You are not there.'); if ((Q.s | 0) < 6) bad('Not yet.'); const got = Q.s === 6;   // batch 5, THE REWARD, the same order as functions/quest.js: asked from the throne hall (109), never before the doors are open, once
    if (got) { Q.s = 7; if (typeof LABOWN !== 'undefined') { for (const id of ['stag', 'r_temple']) { LABOWN.add(id); OWNED.add(id); } try { LABSTORE.setItem('m2lab_own', JSON.stringify([...LABOWN])); } catch (e) {} } WALLET.dec = WALLET.dec || {}; WALLET.dec.keystoneplaque = (WALLET.dec.keystoneplaque || 0) + 1; }
    QUEST.s = Q.s; save(); return {s: Q.s, got}; }
  if (op === 'gbuy') { const Q = W.q || {s: 0}, B = MR.bait; if ((Q.s | 0) < 4) bad('Not yet.'); if (!W.mine || W.mine.lv !== MR.pipLv) bad('You are not there.');   // GLIMMER BAIT, the same order as functions/mine.js: Pip mended, asked from level 12 (his den), room to carry it, then the coins
    const have = labBait(); if (have + B.n > B.max) bad('You cannot carry more bait.'); if (coins < B.price) bad('Not enough coins.'); coins -= B.price; paintCoins(); W.gb = have + B.n; labBait(W.gb); save(); return {gb: W.gb}; }
  if (op === 'mfall') { if (!W.mine) bad('You are not in the mine.'); const lost = Math.floor(W.gold * MR.fallLoss); W.gold -= lost; delete W.mine; sync(); return {lost, gold: W.gold}; }
  if (op === 'mpick') { const t = MR.picks.findIndex(p => p.id === d.id); if (t < 0) bad('No such pickaxe.'); if (W.pick >= t) return {pick: W.pick}; const P = MR.picks[t]; if (P.cry && W.cry < P.cry) bad('You need ' + P.cry + ' crystals.'); if (coins < P.price) bad('Not enough coins.'); coins -= P.price; if (P.cry) W.cry -= P.cry; paintCoins(); W.pick = t; sync(); return {pick: t}; }
  if (op === 'mcry') { const n = d.n | 0; if (n < 1 || n > W.cry) bad('You have no crystals.'); /* (7 Dec 2026, his call: crystals are money) never stopped by the backpack, like functions/mine.js */ W.cry -= n; W.gold += n * MR.cryGold; sync(); return {gold: W.gold, cry: W.cry, got: n * MR.cryGold}; }
  if (op === 'smelt') { const now = Date.now(); if (W.sm) bad('He is still working on your gold.');   // the same order as functions/mine.js: one job, his rest, the gold you carry, the amount you chose
    const wait = (+W.smd || 0) + smeltCool() - now; if (wait > 0) bad('He is resting. Come back in ' + Math.ceil(wait / 60000) + ' min.');
    const max = Math.floor(W.gold / MR.smeltIn), minL = Math.ceil(MR.smeltMin / MR.smeltIn); if (max < minL) bad('You need ' + MR.smeltMin + ' gold chunks.');
    const lots = d.n != null ? d.n : max; if (!Number.isInteger(lots) || lots < minL || lots > max) bad('You need at least ' + MR.smeltMin + ' gold chunks.');
    W.gold -= lots * MR.smeltIn; W.sm = {c: lots * MR.smeltOut, t: now, d: smeltDur(lots)}; sync(); return {job: W.sm, gold: W.gold}; }
  if (op === 'smeltGet') { const J = W.sm; if (!J) bad('He has nothing of yours.'); const done = J.t + jobDur(J); if (Date.now() < done) bad('Your coins are not ready yet.'); coins += J.c; paintCoins(); delete W.sm; W.smd = done; sync(); return {coins: J.c, smd: done}; }
  bad('Unknown action.');
}
if (typeof LABLOCAL !== 'undefined' && LABLOCAL && LABM.gold != null) { GOLD.local = true; GOLD.n = LABM.gold | 0; GOLD.cry = LABM.cry | 0; GOLD.pick = clamp(LABM.pick | 0, 0, MR.picks.length - 1); GOLD.job = LABM.sm || null; GOLD.smd = +LABM.smd || 0; }   // the lab remembers what you dug
/* the lab's Glimmer Bait: the server keeps it in wallet.kit.gb (the lake reads it there), so the lab keeps its own count in the same place (and in m2lab_mine.gb, to remember it) */
function labBait(n) { const K = WALLET.kit || (WALLET.kit = {}); if (n == null) return Math.max(0, (K.gb != null ? K.gb : LABM.gb) | 0); K.gb = LABM.gb = GOLD.gb = n; return n; }
if (typeof LABLOCAL !== 'undefined' && LABLOCAL && LABM.gb != null) labBait(LABM.gb | 0);
const smeltMs = () => (typeof LABLOCAL !== 'undefined' && LABLOCAL && LABM.smeltMs) || MR.smeltMs;   // the lab only: LABM.smeltMs = 30000 makes his five minutes half a minute, to watch the whole job
/* (26 Nov, his asks) YOU CHOOSE HOW MUCH, AND HE RESTS AFTER. smeltDur = how long he takes over this many lots of 10 (the same sum as
   functions/mine.js); a job carries its own time (J.d); GOLD.smd = when his last job was done, and for smeltCool after that he takes
   no new one. The lab only: LABM.smeltCool = 20000 makes his ten minutes' rest twenty seconds. */
const smeltDur = lots => Math.round(Math.min(MR.smeltMax, MR.smeltMs + (lots - 1) * MR.smeltPer) * smeltMs() / MR.smeltMs);
const jobDur = J => J && J.d > 0 ? +J.d : smeltMs();
const smeltCool = () => (typeof LABLOCAL !== 'undefined' && LABLOCAL && LABM.smeltCool) || MR.smeltCool;
const coolLeft = () => GOLD.job ? 0 : Math.max(0, (+GOLD.smd || 0) + smeltCool() - Date.now());
async function mop(op, d) {
  const r = await mop0(op, d); if (op === 'mgo' && r && r.v && r.s != null) mineGot(r); return r;
}
/* (24 Dec 2026) the lab: its own bank runs the server's real mine code (labsrv.js), so digging, falling, pickaxes and the camp go there; the smelter and Pip still use mineLocal */
const labMine = op => typeof LABLOCAL !== 'undefined' && LABLOCAL && !!window.labSrv && /^(mgo|mbreak|mfall|mpick|msteel|mgolem|campbuy|campuse|mchest|mhq|fmoss)$/.test(op);
async function mop0(op, d) {
  if (labMine(op)) return srv(op, d);
  if ((typeof LABLOCAL !== 'undefined' && LABLOCAL) || GOLD.local) return mineLocal(op, d);
  try { return await srv(op, d); } catch (e) { throw e; }   // (10 Dec 2026, his call) the live game NEVER falls back to this phone's own pretend numbers any more: a mine action the server does not know is an error. (Crystals mined in that mode were gone on the next reload.) Only the lab on this computer uses mineLocal
}
/* (8 Dec 2026) THE LAB'S CLOCK for the mine that stays the same: LABM.regrowMs = 10000 grows gold back every 10 s instead of 2 min,
   LABM.cryTickMs the same for the crystal rolls, LABM.stoneRegrowMs / LABM.wallRegrowMs for stone and walls, mineWarp(ms) moves the lab's mine clock on (mineWarp(3 * 36e5) = the next layout, 11 Dec: a new one every 3 hours). */
const labMR = () => typeof LABLOCAL !== 'undefined' && LABLOCAL ? Object.assign({}, MR, LABM.regrowMs ? {regrowMs: +LABM.regrowMs} : {}, LABM.cryTickMs ? {cryTickMs: +LABM.cryTickMs} : {}, LABM.stoneRegrowMs ? {stoneRegrowMs: +LABM.stoneRegrowMs} : {}, LABM.wallRegrowMs ? {wallRegrowMs: +LABM.wallRegrowMs} : {}) : MR;
function mineWarp(ms) { LABM.warp = (LABM.warp | 0) + (ms | 0); try { LABSTORE.setItem('m2lab_mine', JSON.stringify(LABM)); } catch (e) {} if (MN.off != null) MN.off += ms | 0; mineSync(0, true); return LABM.warp; }

/* ---------- THE BLACKSMITH'S, inside ---------- */
const SMITH_AT = [380, 119];   // where he stands, behind his counter. (31 Dec 2026) THE ARMORY: his bay is the right one of three; mafia2-art/town3d/make_int_armory.py makes the room, these pictures of his things and the floor to walk on
const PICKWALL = {x: 364, y: 18, w: 94, h: 50};   // (25 Nov) taller: the six new pickaxes hang in two rows of three   // the pickaxe wall (round 2: where the sword shelf was): all five, and where you buy the next one
const SMITHY_OBJS = [
  {k: 'pickwall', x: PICKWALL.x, y: PICKWALL.y, wall: true},
  {k: 'forge', x: 398, y: 14, solid: [441, 80, 524, 127]},
  {k: 'barrel', x: 490, y: 137, solid: [488, 166, 521, 196]}, {k: 'anvil', x: 421, y: 151, solid: [429, 171, 463, 189]},   // (26 Nov, his note) only the anvil now, no log under it: it stands on the floor
  {k: 'coal', x: 489, y: 173, solid: [486, 197, 521, 226]}, {k: 'counter', x: 331, y: 102, solid: [329, 129, 421, 153], smith: true},
  {k: 'grindstone', x: 336, y: 153, solid: [333, 190, 387, 220]}];
const SMH = HALLS[SMITHY - 100];
/* HIS BREATHING (round 2, his note: "its extending his gloves as well"): the game stretches everybody at a line three quarters of the
   way down, which runs through his big gloves. His own frames stretch at row 28, under the gloves and the apron: only his legs give. */
function smithSet() {
  if (SP.smith || !IMG['smith/front']) return; const ds = makeDir(IMG['smith/front'], false, [[8, 12, 2, 2], [14, 12, 2, 2]]), w = ds.w, h = ds.h - PAD, waist = 28;   // his eyes: mafia2-art/blacksmith-nb/build.py prints them (1 Jan 2027, his new look: Nano Banana 3 over the estate agent's sheet)
  const pose = (src, o) => { const c = mk(w, h + PAD), x = c.getContext('2d'); x.drawImage(src, 0, PAD + waist, w, h - waist, 0, PAD + waist, w, h - waist);
    if (o < 0) for (let k = 0; k < -o; k++) x.drawImage(src, 0, PAD + waist - 1, w, 1, 0, PAD + waist - 1 - k, w, 1);
    x.drawImage(src, 0, PAD, w, waist, 0, PAD + o, w, waist); return c; };
  const b0 = ds.frames[0]; for (const o of [-2, -1, 1]) ds.frames[o] = [pose(b0[0], o), pose(b0[1], o)];
  SP.smith = {front: ds};
}
/* the pickaxe wall: a board with the five hanging on it. Yours and the ones under it in full colour, the next one too (it blinks), the rest dark. */
/* (23 Dec 2026) ten pickaxes now, in two rows of five on the same board */
const pickSlot = t => [Math.round(((t % 5) + .5) * (PICKWALL.w - 2) / 5) - 11, 2 + Math.floor(t / 5) * 22];   // where pickaxe t hangs on the board (its 24 x 24 picture's corner)
function pickWall() {
  const sig = GOLD.pick + '|' + PICK_ART.filter(k => IMG['pick/' + k]).length; if (pickWall.c && pickWall.sig === sig) return pickWall.c; pickWall.sig = sig;
  const W = PICKWALL.w, H = PICKWALL.h, c = pickWall.c || (pickWall.c = mk(W, H)), x = c.getContext('2d'), F = (col, a, b, w, h) => { x.fillStyle = col; x.fillRect(a, b, w, h); }; x.clearRect(0, 0, W, H);
  /* (25 Nov, his note) the same wood as the tool rack beside it: wide flat planks lying across, a light top edge on each, dark seams, grain streaks */
  const BH = H - 3, R = n => { n = Math.sin(n * 12.9898) * 43758.5453; return n - Math.floor(n); };
  F('#3e162b', 0, 0, W, BH); F('#0c0321', 0, BH - 1, W, 1);
  for (let y = 1, row = 0; y < BH - 1; y += 12, row++) { const h = Math.min(11, BH - 1 - y);
    F('#7f3c2b', 1, y, W - 2, h); F('#9c4d2c', 1, y, W - 2, Math.min(2, h)); if (y + 11 < BH - 1) F('#4c202d', 1, y + 11, W - 2, 1);
    for (let k = 0; k < 9; k++) { const gy = y + 3 + Math.floor(R(row * 31 + k) * (h - 4)), gx = 1 + Math.floor(R(row * 57 + k * 3) * (W - 12)), gw = 3 + Math.floor(R(k * 7 + row) * 9);
      F(k % 3 ? '#59242d' : '#662c2c', gx, gy, gw, 1); if (k % 2) F('#833e2b', gx + 2, gy - 1, Math.max(1, gw - 4), 1); } }
  F('rgba(18,28,58,.38)', 1, H - 3, W - 2, 2);                                                         // its flat shadow on the wall
  for (let t = 0; t < PICK_ART.length; t++) { const [px, py] = pickSlot(t), s = IMG['pick/' + PICK_ART[t]]; if (!s) continue;
    F('#3a1f12', px + 12, py + 7, 2, 2);                                                               // the peg it hangs on, under the head
    if (t <= GOLD.pick + 1) x.drawImage(s, px, py);
    else { const d = mk(24, 24), dx = d.getContext('2d'); dx.drawImage(s, 0, 0); dx.globalCompositeOperation = 'source-in'; dx.fillStyle = '#4a2812'; dx.fillRect(0, 0, 24, 24); x.drawImage(d, px, py); } }
  return c;
}
function pickWallAfter(t) {   // the next one to buy: yellow corners blinking round it
  const n = GOLD.pick + 1; if (n >= PICK_ART.length || Math.floor(t / 450) % 2) return; const [qx, qy] = pickSlot(n), cx = X(PICKWALL.x + qx + 12), y = Y(PICKWALL.y + qy + 1); lx.fillStyle = '#ffd25e';
  for (const [a, b, sx, sy] of [[-11, 0, 1, 1], [11, 0, -1, 1], [-11, 22, 1, -1], [11, 22, -1, -1]]) { lx.fillRect(cx + a, y + b, 1, 1); lx.fillRect(cx + a + sx, y + b, 1, 1); lx.fillRect(cx + a, y + b + sy, 1, 1); }
}

/* ---------- SMELTING IS A JOB (round 2, his ask): "the blacksmith moves around the blacksmith interior realistically crafting/smelting the
   gold to make coins, this process should take 5 minutes ... to the fire and look like he is pouring gold in, then ... to the water ...
   then moves to the anvil to hammer the gold, then the gold coins are done. the players can leave and come back ... each player sees
   whatever they are up to". So where he is and what he does comes ONLY from your own job's start time (GOLD.job.t): nothing is sent
   between phones. No job = he stands behind his counter. His frames are PixelLab's (tools/make_smith.py work -> assets/final/smith/work.png). */
const SMW = {rows: null, cell: 64, fr: {}};   // 64 px cells, his feet on row 52
const SM_AT = {forge: [483, 129], barrel: [497, 157], anvil: [422, 171]};
const SM_P1 = [SMITH_AT, [431, 117], [433, 134], SM_AT.forge], SM_P2 = [SM_AT.forge, SM_AT.barrel], SM_P3 = [SM_AT.barrel, [422, 155], SM_AT.anvil], SM_P4 = [SM_AT.anvil, [422, 155], [431, 146], [431, 117], SMITH_AT];   // back round behind the anvil, not through it
// the five minutes, in seconds: walk to the forge, melt, carry to the water, quench, walk to the anvil, hammer, walk back
const SM_T = {forge: 7, carry: 100, barrel: 102, toAnvil: 170, anvil: 173, home: 292, done: 300};
function pathAt(P, f) { const L = []; let tot = 0; for (let i = 1; i < P.length; i++) { const d = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); L.push(d); tot += d; }
  let d = clamp(f, 0, 1) * tot; for (let i = 0; i < L.length; i++) { if (d <= L[i] || i === L.length - 1) { const k = L[i] ? Math.min(1, d / L[i]) : 1, a = P[i], b = P[i + 1], dx = b[0] - a[0], dy = b[1] - a[1];
    return {x: a[0] + dx * k, y: a[1] + dy * k, dir: Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'east' : 'west') : dy > 0 ? 'south' : 'north'}; } d -= L[i]; } }
/* (26 Nov) a bigger job takes longer: his WALKS keep their own pace and only the work at the forge, the water and the anvil stretches.
   el = seconds since he started, D = the whole job in seconds; back comes the place on the five-minute plan above (SM_T). */
function smithClock(el, D) {
  const T = SM_T; if (D <= T.done) return el / D * T.done; if (el >= D) return T.done; if (el < 0) return -1;
  const seg = [[0, T.forge, 0], [T.forge, T.carry, 1], [T.carry, T.barrel, 0], [T.barrel, T.toAnvil, 1], [T.toAnvil, T.anvil, 0], [T.anvil, T.home, 1], [T.home, T.done, 0]];
  let walk = 0; for (const [a, b, w] of seg) if (!w) walk += b - a; const k = (D - walk) / (T.done - walk);
  for (const [a, b, w] of seg) { const len = (b - a) * (w ? k : 1); if (el < len) return a + el / len * (b - a); el -= len; } return T.done;
}
function smithNow() {
  const J = GOLD.job; if (!J) return {home: true}; const e = smithClock((Date.now() - J.t) / 1000, jobDur(J) / 1000); if (e >= SM_T.done) return {home: true, ready: true}; if (e < 0) return {home: true};
  const D = jobDur(J) / 1000, sk = D > SM_T.done ? (D - 20) / (SM_T.done - 20) : 1;   // sk: how much his work is stretched, so each pour and each hammer blow still takes its own real time
  const walk = (P, a, b, st) => ({...pathAt(P, (e - a) / (b - a)), anim: 'walk', st, e, se: e - a}), T = SM_T;
  if (e < T.forge) return walk(SM_P1, 0, T.forge, 'go');
  if (e < T.carry) { const se = e - T.forge, c = (se * sk) % 9; return {x: SM_AT.forge[0], y: SM_AT.forge[1], dir: 'north', anim: c < 3.2 ? 'pour' : 'idle', k: c / 3.2, st: 'forge', e, se}; }
  if (e < T.barrel) return walk(SM_P2, T.carry, T.barrel, 'carry');
  if (e < T.toAnvil) { const se = e - T.barrel; return {x: SM_AT.barrel[0], y: SM_AT.barrel[1], dir: 'south', anim: se < 26 ? 'pour' : 'idle', k: ((se * sk) % 3.2) / 3.2, st: 'barrel', e, se}; }
  if (e < T.anvil) return walk(SM_P3, T.toAnvil, T.anvil, 'bar');
  if (e < T.home) { const se = e - T.anvil, c = (se * sk) % 1.1; return {x: SM_AT.anvil[0], y: SM_AT.anvil[1], dir: 'east', anim: c < .72 ? 'hammer' : 'idle', k: c / .72, st: 'anvil', e, se}; }
  return walk(SM_P4, T.home, T.done, 'back');
}
function smithFrame(anim, dir, k, t) {   // one of PixelLab's frames; null = not loaded (then he is drawn standing, as before)
  const im = IMG['smith/work'], R = SMW.rows; if (!im || !R) return null; let row = R[anim + '_' + dir] || R['idle_' + dir]; if (!row) return null;
  const n = row[1], i = anim === 'walk' ? Math.floor(t / 110) % n : anim === 'idle' ? 0 : Math.min(n - 1, Math.floor(clamp(k, 0, .999) * n)), key = row[0] + '|' + i; if (SMW.fr[key]) return SMW.fr[key];
  const c = mk(SMW.cell, SMW.cell); c.getContext('2d').drawImage(im, i * SMW.cell, row[0] * SMW.cell, SMW.cell, SMW.cell, 0, 0, SMW.cell, SMW.cell); return SMW.fr[key] = c;
}
const P1 = (col, x, y, w, h) => { lx.fillStyle = col; lx.fillRect(X(x), Y(y), w || 1, h || 1); };
function crucible(x, y) { P1('#01032e', x - 3, y - 1, 7, 5); P1('#4a4658', x - 2, y, 5, 3); P1('#ffb24a', x - 2, y - 1, 5, 1); P1('#fff0a0', x - 1, y - 1, 2, 1); }
function smithProps(S, t) {   // the little things round him, drawn in code: the gold going in, the crucible, the pour, the steam, the sparks
  const q = Math.floor(t / 90);
  if (S.st === 'forge') { if (S.anim === 'pour' && S.k > .35 && S.k < .8) { const f = (S.k - .35) / .45; for (let i = 0; i < 3; i++) { const g = clamp(f * 1.4 - i * .2, 0, 1); if (g > 0 && g < 1) P1(i % 2 ? '#ffd25e' : '#e8b13a', 480 + i * 3, 104 - g * 26 - Math.sin(g * 3.14) * 6, 2, 2); } }
    if (S.se > 3) for (let i = 0; i < 3; i++) P1(i % 2 ? '#fff0a0' : '#ffb24a', 476 + ((q * 3 + i * 5) % 14), 70 - ((q + i * 4) % 7)); }   // the gold glowing in the fire
  if (S.st === 'carry') crucible(S.x, S.y - 13);
  if (S.st === 'barrel') { if (S.anim === 'pour') { crucible(S.x, S.y - 11); if (S.k > .3 && S.k < .85) { for (let y = S.y - 7; y < S.y + 9; y++) P1((y + q) % 3 ? '#ffb24a' : '#fff0a0', S.x, y); } }
    const a = S.se < 26 ? 1 : clamp(1 - (S.se - 26) / 20, 0, 1); if (a > 0) for (let i = 0; i < 5; i++) { const ph = ((t / 900 + i * .21) % 1); lx.globalAlpha = (1 - ph) * .8 * a; P1('#e8f0ff', S.x - 6 + i * 3 + Math.round(Math.sin(ph * 5 + i) * 2), S.y + 8 - ph * 22, 2, 2); } lx.globalAlpha = 1; }   // steam off the water
  if (S.st === 'bar') { P1('#01032e', S.x + 3, S.y - 13, 7, 4); P1('#ffb24a', S.x + 4, S.y - 12, 5, 2); }
}
/* (25 Nov, his note) THE GOLD ON THE ANVIL rests ON its flat top, drawn right after the anvil so the anvil never covers it */
const ANVIL_TOP = [434, 163]; let ANVIL_BASE = 151 + 37 - 2;   // the anvil's flat top, where his hammer lands; ANVIL_BASE = its feet on the floor
function anvilGold(t) { const S = smithNow(); if (S.home || S.st !== 'anvil') return;
  const q = Math.floor(t / 90), coinsK = clamp((S.se - 30) / 80, 0, 1), bx = ANVIL_TOP[0], by = ANVIL_TOP[1];   // a glowing bar that turns, blow by blow, into coins
  if (coinsK < 1) { P1('#01032e', bx, by - 1, 9, 4); P1(S.se < 40 ? '#ffb24a' : '#e8b13a', bx + 1, by, 7, 2); P1('#fff0a0', bx + 2, by, 3, 1); }
  for (let i = 0; i < Math.floor(coinsK * 4); i++) { P1('#01032e', bx + 9 + i * 4, by - 1 - (i % 2), 5, 4); P1('#ffd25e', bx + 10 + i * 4, by - (i % 2), 3, 2); P1('#fff6cf', bx + 10 + i * 4, by - (i % 2), 1, 1); }
  if (S.anim === 'hammer' && S.k > .5 && S.k < .8) { for (let i = 0; i < 5; i++) { const a = i * 1.3 + q, r = 3 + (S.k - .5) * 30; P1(i % 2 ? '#fff0a0' : '#ffb24a', bx + 4 + Math.cos(a) * r, by - 1 - Math.abs(Math.sin(a)) * r * .8); } }
}
function smithObj(t) {   // him, out on the floor at work
  const S = smithNow(); smithSound(S); if (S.home) return null; const fr = smithFrame(S.anim, S.dir, S.k || 0, t);
  if (fr) return {img: fr, x: Math.round(S.x) - SMW.cell / 2, y: Math.round(S.y) - 52, base: S.st === 'anvil' ? ANVIL_BASE + .5 : S.y, after: () => smithProps(S, t)};
  return {img: PX1, x: S.x, y: S.y, base: S.y, after: () => { smithSet(); if (SP.smith) drawChar({name: 'smith', dir: 'front', x: S.x, y: S.y, t: performance.now(), phase: 400, walk: S.anim === 'walk'}); smithProps(S, t); }};
}
const PX1 = mk(1, 1);
const COIN_PILE = [366, 121];   // the pile's bottom middle, on the counter's flat top
function smithSound(S) {   // only while you are in his shop: the hammer rings, the water hisses
  const m = WL.me; if (!m || m.loc !== SMITHY || S.home) { smithSound.h = 0; return; }
  if (S.st === 'anvil' && S.anim === 'hammer') { const hit = S.k > .55; if (hit && !smithSound.h) sfx('anvil'); smithSound.h = hit; } else smithSound.h = 0;
  if (S.st === 'barrel' && S.anim === 'pour' && S.k > .3) { if (!smithSound.q || performance.now() - smithSound.q > 3000) { smithSound.q = performance.now(); sfx('quench'); } }
}
SMH.objs = (t, dt) => SMITHY_OBJS.map(o => {
  const im = o.k === 'pickwall' ? pickWall() : IMG['sm/' + o.k]; if (!im) return null;
  const r = {img: im, x: o.x, y: o.y, base: o.wall ? 0 : o.y + im.height - 2};
  if (o.k === 'pickwall') r.after = () => pickWallAfter(t);
  if (o.smith) r.after = () => { smithSet(); const S = smithNow();
    if (SP.smith && S.home) { drawChar({name: 'smith', dir: 'front', x: SMITH_AT[0], y: SMITH_AT[1], t: performance.now(), phase: 400, noShadow: true}); lx.drawImage(im, X(o.x), Y(o.y)); }   // he stands behind his counter: counter drawn again over his legs
    const cp = IMG['sm/coins']; if (S.ready && cp) lx.drawImage(cp, X(COIN_PILE[0] - (cp.width >> 1)), Y(COIN_PILE[1] - cp.height)); };   // your coins, waiting ON the counter top (PixelLab pile, 25 Nov)
  if (o.k === 'forge') r.after = () => forgeFire(t);
  if (o.k === 'anvil') r.after = () => anvilGold(t);
  return r; }).filter(Boolean).concat(smithObj(t) || [], typeof propObjs === 'function' ? propObjs(SM_PROPS, WL.me, dt || 0) : []);   // his own props (27 Nov 2026, the map builder; temple.js propObjs)
function forgeFire(t) {   // a few solid embers hopping in the forge's mouth
  const k = Math.floor(t / 110); for (let i = 0; i < 5; i++) { const ph = (k + i * 7) % 9; lx.fillStyle = ph % 3 ? '#ffb24a' : '#ffe9a8'; lx.fillRect(X(472 + smD('forge')[0] + ((i * 7 + k) % 22)), Y(72 + smD('forge')[1] - ph), 1, 1); }
}
SMH.lights = (fl) => { const S = smithNow(), L = [[483 + smD('forge')[0], 66 + smD('forge')[1], 58, '255,140,60', .24 + .14 * fl + (S.st === 'forge' ? .1 : 0), 1], [380 + smD('counter')[0], 104 + smD('counter')[1], 30, '255,210,140', .08, 2], [157, 85, 40, '255,214,130', .12, 3], [310, 85, 40, '255,214,130', .12, 4], [120, 96, 60, '255,214,130', .1, 5], [234, 116, 60, '255,214,130', .1, 6]];
  if (S.st === 'anvil' && S.se < 60) L.push([ANVIL_TOP[0] + 4, ANVIL_TOP[1], 14, '255,170,70', .25, 5]); if (S.st === 'carry' || (S.st === 'barrel' && S.anim === 'pour')) L.push([S.x, S.y - 12, 12, '255,170,70', .25, 6]); return L; };
SMH.enter = () => { goldChip.sig = ''; goldChip(); $('#hallLine').textContent = ''; };
/* (27 Nov 2026, his ask) THE MAP BUILDER ("Inside: The Blacksmith") moves the furniture: assets/smithy/layout.json overrides SMITHY_OBJS at load (forge, barrel,
   anvil, coal, counter, grindstone, toolrack = each picture's top left; spawn, door; props = his own; walk = the floor is his painted mask,
   assets/interiors/smithy-walk.png). SM_D = how far each was moved: its solid box, and whatever is done AT it (his spots and paths at the forge, the water
   and the anvil, the gold on the anvil, his place behind the counter and the coins on it, the fire and the glows) move by the same. Read once. */
const SM_D = {}, SM_PROPS = [], smD = k => SM_D[k] || [0, 0];
function smithyLayout(L) {
  if (!L) return; const ok = v => Array.isArray(v) && v.length > 1 && isFinite(v[0]) && isFinite(v[1]), sh = (d, ...P) => { for (const p of P) { p[0] += d[0]; p[1] += d[1]; } };
  for (const o of SMITHY_OBJS) { const v = L[o.k]; if (o.k === 'pickwall' || !ok(v)) continue; const d = SM_D[o.k] = [(v[0] | 0) - o.x, (v[1] | 0) - o.y]; o.x += d[0]; o.y += d[1]; if (o.solid) o.solid = [o.solid[0] + d[0], o.solid[1] + d[1], o.solid[2] + d[0], o.solid[3] + d[1]]; }
  sh(smD('forge'), SM_AT.forge, SM_P1[2]); sh(smD('barrel'), SM_AT.barrel); sh(smD('anvil'), SM_AT.anvil, SM_P3[1], SM_P4[1], ANVIL_TOP); ANVIL_BASE += smD('anvil')[1];
  { const d = smD('counter'), s = SMH.spots[0]; sh(d, SMITH_AT, SM_P1[1], SM_P4[2], SM_P4[3], COIN_PILE, s.stand); s.hit = [s.hit[0] + d[0], s.hit[1] + d[1], s.hit[2] + d[0], s.hit[3] + d[1]]; }
  if (ok(L.spawn)) SMH.spawn = [L.spawn[0] | 0, L.spawn[1] | 0]; if (ok(L.door)) SMH.door = [L.door[0] | 0, L.door[1] | 0];
  SM_PROPS.splice(0, SM_PROPS.length, ...(Array.isArray(L.props) ? L.props : [])); SM_D.walk = !!L.walk;
}
SMH.spots = [{k: 'smith', hit: [332, 78, 420, 152], stand: [380, 160], dir: 'back', use: () => smithOpen()},
  {k: 'picks', hit: [PICKWALL.x, PICKWALL.y - 4, PICKWALL.x + PICKWALL.w, PICKWALL.y + PICKWALL.h + 6], stand: [386, 98], dir: 'back', use: () => pickOpen()}];
SMH.ambT = 0;
SMH.joy = (m, J) => { if (J.y > .5 && m.y >= SMH.door[1] - 1 && Math.abs(m.x - SMH.door[0]) < 10) { wlDoor(SOUTH); return true; } return false; };
SMH.tap = (e, m, x, y) => { if (y > SMH.door[1] - 6 && Math.abs(x - SMH.door[0]) < 18) { wlGo(m, SMH.door[0], SMH.door[1] + 4, () => wlDoor(SOUTH)); return true; } return false; };

/* HIS COUNTER: hand him your gold (10 chunks -> 15 coins, his numbers; ready in 5 minutes), collect the coins, swap crystals for gold.
   THE PICKAXE WALL: buy the next pickaxe. The server does all of it. */
const mmss = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
/* (31 Dec 2026) one window with two pages now, painted by the same shop builder as the Bowyer and the Armorer (arms.js): the pickaxes, and the gold. smithUI is the gold page; keep.js, build.js, naval.js, keystones.js and hoarder.js hang their own keys on it */
function smithUI() {
  const minL = Math.ceil(MR.smeltMin / MR.smeltIn), n = GOLD.n, max0 = Math.floor(n / MR.smeltIn), max = max0 >= minL ? max0 : 0, b = $('#smeltYes'), J = GOLD.job, left = J ? J.t + jobDur(J) - Date.now() : 0, cool = coolLeft(), put = (e, h) => { if (e.dataset.h !== h) { e.dataset.h = h; e.innerHTML = h; } };
  if (GOLD.lots == null || GOLD.lotsMax !== max) GOLD.lots = max; GOLD.lotsMax = max; const lots = GOLD.lots = clamp(GOLD.lots | 0, max ? minL : 0, max);   // how many lots of 20 you hand him: all of it until you pick less
  const pick = $('#smeltPick'), show = !J && !cool && max > minL; pick.style.display = show ? '' : 'none';
  if (show) { const r = $('#smeltN'); if (+r.max !== max) r.max = max; if (+r.min !== minL) r.min = minL; if (+r.value !== lots) r.value = lots; $('#smeltLess').disabled = lots <= minL; $('#smeltMore').disabled = lots >= max; }
  put($('#smithGold'), goldImg(2) + nf(n)); put($('#smithCry'), cryImg(2) + nf(GOLD.cry)); { const e = $('#smithSteel'), k = oreN('steel'); e.style.display = k ? '' : 'none'; put(e, oreImg('steel', 2) + k); }
  if (window.ARMS && ARMS.smelt) ARMS.smelt(J ? {in: Math.round(J.c / MR.smeltOut * MR.smeltIn), out: J.c, k: left > 0 ? 1 - left / jobDur(J) : 1, t: left > 0 ? mmss(left) : ''} : {in: (lots || minL) * MR.smeltIn, out: (lots || minL) * MR.smeltOut, k: -1, t: lots && !cool ? mmss(smeltDur(lots)) : ''});
  put(b, J ? left > 0 ? 'Smelting' : `Collect ${ic('coin', 2)} ${nf(J.c)}` : cool ? `Next smelt in ${mmss(cool)}` : lots ? 'Smelt' : `Need ${nf(MR.smeltMin)} ${goldImg(2)}`); b.disabled = J ? left > 0 : cool > 0 || lots < 1;
  const c = $('#cryYes'), q = Math.max(1, GOLD.cry); c.disabled = GOLD.cry < 1; c.classList.toggle('long', q > 99); put(c, swapHtml(`${q} ${cryImg(2)}`, `${nf(q * MR.cryGold)} ${goldImg(2)}`));
  const s = $('#steelYes'); s.disabled = coins < MR.steel.price || !(window.matHave && matHave().stone >= MR.steel.stone); put(s, swapHtml(`${MR.steel.stone} ${ic('stone', 2)}<u></u>${MR.steel.price} ${ic('coin', 2)}`, oreImg('steel', 2)));
}
/* what he makes of one thing: this, an arrow, that */
const swapHtml = (a, b) => `<span>${a}</span>${ic('right', 2, 'smAr')}<span>${b}</span>`;
const oreN = o => GOLD.kit.or[o] | 0;
function smithOpen() { ARMS.open('smith', 'gold'); }
function pickOpen() { ARMS.open('smith', 'pk'); }
async function steelGo(b) { if (b.disabled) return; b.disabled = true; try { await mop('msteel'); sfx('rare'); } catch (e) { wlSay(e.message, 'bad'); } ARMS.paint(); }
async function smeltGo() {
  const b = $('#smeltYes'); if (b.disabled) return; b.disabled = true;
  try { if (GOLD.job) { const r = await mop('smeltGet'); GOLD.job = null; if (r.smd) GOLD.smd = +r.smd; sfx('coin'); wlSay(`The Blacksmith paid you ${nf(r.coins)} coins.`, 'good'); }
    else { const r = await mop('smelt', {n: GOLD.lots}); if (r.job) GOLD.job = {c: r.job.c | 0, t: Date.now(), d: +r.job.d || 0}; sfx('click'); forgeBurst(); $('#smithModal').classList.remove('on'); } }   // off he goes to the forge
  catch (e) { wlSay(e.message, 'bad'); }
  smithUI();
}
async function cryGo() {
  const b = $('#cryYes'); if (b.disabled) return; b.disabled = true;
  try { await mop('mcry', {n: GOLD.cry}); sfx('coin'); } catch (e) { wlSay(e.message, 'bad'); }
  smithUI();
}
function forgeBurst() { if (WL.fx) for (let i = 0; i < 4; i++) WL.fx.push({k: 'spark', x: 472 + Math.random() * 24, y: 64 + Math.random() * 10, t: i * -.12, loc: SMITHY}); }

/* ================= THE MINE ================= */
const MGW = 22, MGH = 17, CS = 16;                       // the cave: 22 x 17 cells of 16 px
const RS = 20, RZ = 14, WS = 16, WZ = 24;              // the slice strips: rocks 14 slices of 20, walls 24 slices of 16 (tools/make_mine.py)
const R_SQ = .7;                                       // how flat a rock's slices are drawn (the camera's tilt)
const MNH = HALLS[MINE - 100]; MNH.door = [-999, -999];
const MN = {lv: 1, cell: new Uint8Array(MGW * MGH), dist: new Uint8Array(MGW * MGH), rocks: [], veins: new Map(), wdmg: new Map(), lamps: [], keep: new Set(),
  entry: [11, 14], shaft: null, bg: null, wobj: [], dirty: true, busy: false, shake: 0, fx: [], cache: {}, pushT: 0, said: 0};
const DIG = {on: null, ask: false};
const HZ = {spike: 5, pop: 6, fall: 8, lava: 9, inv: 1.5};   // DEEPER AND DARKER (further down): the level each danger starts on; inv = seconds nothing can hurt you after a hit
Object.assign(MN, {haz: new Map(), hzc: {}, pools: [], falls: [], emb: [], eyes: [], drips: [], shrooms: [], hp: MR.hearts, inv: 0, flash: 0, out: false, safe: null, fallT: 5, rumT: 20, seed: 1});
const mci = (x, y) => y * MGW + x, inCave = (x, y) => x >= 2 && x <= MGW - 3 && y >= 3 && y <= MGH - 3;
const isFloor = (x, y) => x >= 0 && y >= 0 && x < MGW && y < MGH && !MN.cell[mci(x, y)];
const hash = n => { n = (n ^ 61) ^ (n >>> 16); n = n + (n << 3); n ^= n >>> 4; n = Math.imul(n, 0x27d4eb2d); return (n ^ (n >>> 15)) >>> 0; };
const rockAt = (x, y) => MN.rocks.find(r => r.gx === x && r.gy === y);
const blocked = (x, y) => !isFloor(x, y) || !!rockAt(x, y) || (MN.shaft && MN.shaft[0] === x && MN.shaft[1] === y);

/* the shape of a level (8 Dec 2026: functions/minegen.js geo, the same dig the server makes, from this week's seed): a wandering dig from where
   you come in, the lift, the shaft down, level 12's crack, the veins. Level 1 has the way out at the bottom; the others a ladder up. The danger
   (mineHaz, and level 11's Ember pool in keystones.js) is laid out with the seed's own dice too, so a level is the same every time you come in. */
function mineGeo(lv, seed) {
  const M = MN; M.den = false; M.crack = null; M.lift = null; M.lv = lv; M.rocks = []; M.veins = new Map(); M.wdmg = new Map(); M.lamps = []; M.fx = []; M.shaft = null; DIG.on = null; M.k = ''; M.st = null; M.spot = []; M.kpos = [];
  if (seed == null) seed = mineSeed(lv); M.gs = seed; const G = M.G = MG.geo(MR, seed, lv);
  M.cell.set(G.cell); M.keep = new Set(G.keep); M.entry = G.entry.slice(); M.lift = G.lift.slice(); M.shaft = G.shaft ? G.shaft.slice() : null;
  M.deep = G.st || null; M.clr = G.st ? new Set(G.st.clear) : null;   // (23 Dec 2026) levels 13 to 20 (minedeep.js): what the level's danger is made from, and the floor no rock may stand on
  M.camp = G.camp || null;   // (24 Dec 2026) level 15: the doorway to the camp (minegear.js)
  if (G.crack) M.crack = {i: G.crack.i, gx: G.crack.gx, gy: G.crack.gy, open: QUEST.s >= 1};
  const mr = Math.random; Math.random = MG.stream(seed, 'haz'); try { mineHaz(); } finally { Math.random = mr; }   // (only while it lays the danger out: the seed's dice)
  M.cell0 = M.cell.slice(); M.dirty = true;
}
const mineSeed = lv => MN.ws != null ? MG.levelSeed(MN.ws, lv) : lv * 7919;   // this week's, once the server (or the wallet) has said it
function mineGot(r) { MN.ws = r.ws; MN.wk = r.wk; MN.rs = {lv: r.lv, s: r.s, k: r.k || '', v: r.v}; if (r.now) MN.off = r.now - Date.now(); }
{ const _wa = walletApply; walletApply = function (w) { _wa(w); try { if (!GOLD.local && w && w.mn && window.MG && w.mn.wk === MG.week(Date.now(), MR) && MN.ws == null) MN.ws = w.mn.s; } catch (e) {} }; }
const nearLadder = (x, y) => (MN.shaft && Math.max(Math.abs(MN.shaft[0] - x), Math.abs(MN.shaft[1] - y)) <= 1) || Math.max(Math.abs(MN.entry[0] - x), Math.abs(MN.entry[1] - y)) <= 1 || nearCrack(x, y, 1) || nearLift(x, y);   // on a ladder or one of the 8 cells round it (and the floor in front of level 12's crack)
const liftAt = (x, y) => !!MN.lift && MN.lift[0] === x && MN.lift[1] === y, nearLift = (x, y) => !!MN.lift && Math.abs(x - MN.lift[0]) <= 1 && Math.abs(y - MN.lift[1]) <= 1;   // the elevator's square | the squares round it: no rock, no danger
function mineFlood(sx, sy, stop) {   // steps from (sx, sy) over the open floor; -1 = cannot be reached
  const d = new Int16Array(MGW * MGH).fill(-1), q = [mci(sx, sy)]; d[q[0]] = 0;
  for (let h = 0; h < q.length; h++) { const c = q[h], cx = c % MGW, cy = (c / MGW) | 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X0 = cx + a, Y0 = cy + b; if (X0 < 0 || Y0 < 0 || X0 >= MGW || Y0 >= MGH) continue; const i = mci(X0, Y0); if (d[i] >= 0 || MN.cell[i] || stop(X0, Y0)) continue; d[i] = d[c] + 1; q.push(i); } }
  return d;
}
/* what is in it: k = the server's list (16 rocks, then 8 wall veins). Where each one is comes from the seed, worked out on the level as it was
   first dug (cell0), so it never moves; then what you broke is taken away and the crystals standing in it are put down (mineShow). */
function mineFill(k) {
  const M = MN, [ex, ey] = M.entry; k = k || ''; M.cell.set(M.cell0); M.rocks = []; M.veins = new Map(); M.wdmg = new Map(); M.lamps = []; M.spot = []; M.kpos = []; M.k = k;
  const R = M.rs; M.st = R && R.lv === M.lv && R.s === M.gs && R.k === k && R.v ? JSON.parse(JSON.stringify(R.v)) : null;
  const rnd = MG.stream(M.gs, 'fill'); rnd(); rnd();
  const ck = M.crack && !M.keep.has(M.crack.i) ? M.crack.i : -1; if (ck >= 0) M.keep.add(ck);   // no lamp on the cracked wall
  const stop = (x, y) => !!rockAt(x, y) || (M.shaft && M.shaft[0] === x && M.shaft[1] === y) || hazStop(x, y);
  const okAll = () => { const d = mineFlood(ex, ey, stop), near = (x, y) => [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => { const X0 = x + a, Y0 = y + b; return X0 >= 0 && Y0 >= 0 && X0 < MGW && Y0 < MGH && d[mci(X0, Y0)] >= 0; });
    return M.rocks.every(r => near(r.gx, r.gy)) && (!M.shaft || near(M.shaft[0], M.shaft[1])); };
  const free = []; for (let y = 3; y <= MGH - 3; y++) for (let x = 2; x <= MGW - 3; x++) if (!M.cell[mci(x, y)] && !nearLadder(x, y) && !M.haz.has(mci(x, y)) && !(M.clr && M.clr.has(mci(x, y)))) free.push([x, y]);
  MG.shuffle(free, rnd);
  const put = () => { while (free.length) { const [x, y] = free.pop(); M.rocks.push(mkRock(x, y, 's', -1)); if (okAll()) return [x, y]; M.rocks.pop(); } return null; };
  if (k) { for (let i = 0; i < MR.rocks && i < k.length; i++) { const p = put(); M.spot[i] = p ? {gx: p[0], gy: p[1]} : null; }
    for (let j = 0; j < M.G.veins.length; j++) { const c = M.G.veins[j]; M.spot[MR.rocks + j] = c != null && M.cell[c] && !M.keep.has(c) ? {cell: c, gx: c % MGW, gy: (c / MGW) | 0} : null; }   // (level 11's Ember pool can take a vein's wall: that one is not there)
    for (let n = 0; n < MR.cryKeep; n++) { const p = put(); M.kpos[n] = p ? {gx: p[0], gy: p[1]} : null; } }   // crystals waiting from an older week (kit.cs)
  M.rocks = [];
  const vc = new Set(M.G.veins), faces = []; for (let y = 3; y <= MGH - 3; y++) for (let x = 2; x <= MGW - 3; x++) { const i = mci(x, y); if (M.cell[i] && !M.keep.has(i) && !vc.has(i) && isFloor(x, y + 1)) faces.push(i); }
  MG.shuffle(faces, rnd); for (let n = 0; n < 3 && faces.length; n++) M.lamps.push(faces.pop());
  if (ck >= 0) M.keep.delete(ck);
  mineShow(false); M.dirty = true;
}
/* WHAT THE SERVER SAYS vs. WHAT IS DRAWN (8 Dec 2026): called when a level is filled, after every break, and twice a second (mineSync).
   A gold rock or vein that grew back, or a crystal that turned up, comes up out of the floor with a sparkle (anim) - never on top of you. */
function mineShow(anim) {
  const M = MN, S = M.st, k = M.k, m = WL.me; if (!k || M.den) return;
  const onMe = (gx, gy, r) => !!m && m.loc === MINE && m.x > gx * CS - r && m.x < gx * CS + CS + r && m.y > gy * CS - r && m.y < gy * CS + CS + r;   // your feet in that square (r px of room round it)
  const pop = (gx, gy, cry) => { const x = gx * CS + 8, y = gy * CS + 6; if (WL.fx) for (let i = 0; i < (cry ? 4 : 5); i++) WL.fx.push({k: 'spark', x: x + (Math.random() - .5) * 16, y: y + (Math.random() - .5) * 12, t: -i * .12, loc: MINE});
    if (cry) { sfx('rare'); M.shake = .3; } else sfx('mgrow'); };
  const dust = (gx, gy) => { mineChips(gx * CS + 8, gy * CS + 6, 's', 6); sfx('mpop'); };   // stone and walls coming back: a puff of grit, no sparkle
  // (8 Dec) nothing grows back where it would shut you off from the ladder: if you can walk to it now, you still can with this square filled
  let base = null; const px = m ? Math.floor(m.x / CS) : -1, py = m ? Math.floor((m.y - 3) / CS) : -1;
  const cuts = (gx, gy) => { if (!m || m.loc !== MINE || px < 0 || py < 0 || px >= MGW || py >= MGH) return false; if (px === gx && py === gy) return true;
    const [ex, ey] = M.entry, stop = (x, y) => !!rockAt(x, y) || hazStop(x, y);
    if (base == null) base = mineFlood(ex, ey, stop)[mci(px, py)] >= 0; if (!base) return false;
    return mineFlood(ex, ey, (x, y) => (x === gx && y === gy) || stop(x, y))[mci(px, py)] < 0; };
  for (let i = 0; i < k.length; i++) { const P = M.spot[i]; if (!P) continue; const here = !S || S.m[i] !== '1';
    if (P.cell == null) { const r = M.rocks.find(q => q.i === i && !q.x);
      if (here && !r) { if (anim && (onMe(P.gx, P.gy, 3) || rockAt(P.gx, P.gy) || cuts(P.gx, P.gy))) continue; const q = mkRock(P.gx, P.gy, k[i], i); if (anim) { q.born = .5; if (k[i] === 's') dust(P.gx, P.gy); else pop(P.gx, P.gy); } M.rocks.push(q); M.dirty = true; base = null; }
      else if (!here && r && !(DIG.on && DIG.on.T && DIG.on.T.r === r)) { M.rocks.splice(M.rocks.indexOf(r), 1); M.dirty = true; } }
    else { const c = P.cell, on = !!M.cell[c] && M.veins.has(c);
      if (here && !on) { if (anim && (onMe(P.gx, P.gy, 5) || rockAt(P.gx, P.gy) || cuts(P.gx, P.gy))) continue; base = null; M.cell[c] = 1; M.veins.set(c, {k: k[i], i}); M.wdmg.delete(c); if (anim) pop(P.gx, P.gy); M.dirty = true; }
      else if (!here && M.cell[c]) { M.cell[c] = 0; M.veins.delete(c); M.wdmg.delete(c); M.dirty = true; } } }
  if (S) for (const c of MG.dugList(S)) if (M.cell[c] && !M.keep.has(c) && !M.veins.has(c)) { M.cell[c] = 0; M.wdmg.delete(c); M.dirty = true; }
  if (S && M.cell0 && M.G) for (let c = 0; c < M.cell.length; c++) if (!M.cell[c] && M.cell0[c] && MG.wallOk(M.G, c) && !MG.dugHas(S, c)) {   // (8 Dec) a dug wall that grew back
    const gx = c % MGW, gy = (c / MGW) | 0; if (anim && (onMe(gx, gy, 5) || rockAt(gx, gy) || cuts(gx, gy))) continue;
    M.cell[c] = 1; M.wdmg.delete(c); M.dirty = true; base = null; if (anim) dust(gx, gy); }
  // the crystal rocks: S.c (r<spot> | w<cell>) and the ones waiting from an older week (S.cs, k<n>)
  const want = new Map(); if (S) { for (const x in S.c) if (isCry(S.c[x])) want.set(x, S.c[x]); [...(S.cs || '')].forEach((c, n) => want.set('k' + n, c)); }
  for (const r of M.rocks.slice()) if (r.x && want.get(r.x) !== r.k && !(DIG.on && DIG.on.T && DIG.on.T.r === r)) { M.rocks.splice(M.rocks.indexOf(r), 1); M.dirty = true; }
  for (const [x, c] of want) { if (M.rocks.some(r => r.x === x)) continue; const n = +x.slice(1), P = x[0] === 'r' ? M.spot[n] : x[0] === 'w' ? {gx: n % MGW, gy: (n / MGW) | 0} : M.kpos[n];
    if (!P || !isFloor(P.gx, P.gy) || rockAt(P.gx, P.gy) || (anim && onMe(P.gx, P.gy, 3))) continue;
    const q = mkRock(P.gx, P.gy, c, -1); q.x = x; if (anim) { q.born = .5; pop(P.gx, P.gy, true); } M.rocks.push(q); M.dirty = true; }
}
/* the clock: gold growing back and the crystal rolls, worked out here from the server's own times with the server's own rules
   (functions/minegen.js pass), so it shows the moment it happens; the server works out the same thing when you next break something */
const MSY = {t: 0};
function mineSync(dt, now) {
  const M = MN; MSY.t -= dt; if (!now && MSY.t > 0) return; MSY.t = .5;
  const S = M.st, m = WL.me; if (!S || !M.k || M.den || !m || m.loc !== MINE || MN.busy) return;
  const t = Date.now() + (M.off || 0), lv = M.lv, others = {}; for (let j = 0; j < (S.wo | 0); j++) others['o' + j] = 'e';
  MG.pass(labMR(), {L: {['l' + lv]: S, o: {c: others}}}, {cs: S.cs || ''}, lv, S, M.k, M.gs, t);
  mineShow(true);
}
SFX.mpop = () => { tone(190, .06, {type: 'triangle', vol: .05}); tone(120, .1, {type: 'sine', vol: .045, at: .03}); };   // (8 Dec) stone or a wall growing back: a soft knock
SFX.mgrow = () => { tone(1175, .09, {type: 'sine', vol: .05}); tone(1568, .12, {type: 'sine', vol: .045, at: .07}); tone(2093, .16, {type: 'triangle', vol: .03, at: .14}); };
function mkRock(gx, gy, k, i) { return {gx, gy, k, i, hp: 0, max: 0, st: 0, a: hash(mci(gx, gy) * 29 + (MN.gs | 0)) % 16, shake: 0, flash: 0, born: 0}; }   // (8 Dec) the same turn every visit

/* ---------- drawing the stacks ---------- */
const ART_LV = 12, artLv = () => Math.min(ART_LV, MN.lv);   // (23 Dec 2026) the pictures have twelve kinds of stone: 13 and below are level 12's black rock
function rockRow(r) { return (isCry(r.k) ? ART_LV * 9 + 'eud'.indexOf(r.k) * 3 : (artLv() - 1) * 9 + 'sgr'.indexOf(r.k) * 3) + r.st; }
function wallRow(idx) { const v = MN.veins.get(idx), d = MN.wdmg.get(idx), st = d ? d.st : 0; return (mArt() - 1) * 12 + (v ? (v.k === 'G' ? 2 : 3) : hash(idx * 7 + MN.lv) % 2) * 3 + st; }
/* a rock at one of 16 turns: slices bottom to top, each turned, squashed and one pixel higher; ONE navy line round the lot; a flat 2 px shadow under it */
function rockSprite(row, a, white) {
  const key = 'r' + row + '|' + a + (white ? 'w' : ''); if (MN.cache[key]) return MN.cache[key];
  const im = IMG['mine/rocks']; if (!im) return null; const h = Math.round(RS * R_SQ), W = RS + 6, H = h + RZ + 6, c = mk(W, H), x = c.getContext('2d'); x.imageSmoothingEnabled = false; const ang = a / 16 * Math.PI * 2;
  for (let z = 0; z < RZ; z++) { x.setTransform(1, 0, 0, R_SQ, W / 2, H - 4 - h / 2 - z); x.rotate(ang); x.drawImage(im, z * RS, row * RS, RS, RS, -RS / 2, -RS / 2, RS, RS); }
  x.setTransform(1, 0, 0, 1, 0, 0);
  const d = x.getImageData(0, 0, W, H), p = d.data, A = (X0, Y0) => X0 >= 0 && Y0 >= 0 && X0 < W && Y0 < H && p[(Y0 * W + X0) * 4 + 3] >= 60, edge = [], low = [];
  for (let Y0 = 0; Y0 < H; Y0++) for (let X0 = 0; X0 < W; X0++) { if (A(X0, Y0)) { low[X0] = Y0; if (white) { const i = (Y0 * W + X0) * 4; p[i] = p[i + 1] = p[i + 2] = 255; } } else if (A(X0 + 1, Y0) || A(X0 - 1, Y0) || A(X0, Y0 + 1) || A(X0, Y0 - 1)) edge.push((Y0 * W + X0) * 4); }
  for (const i of edge) { p[i] = 1; p[i + 1] = 3; p[i + 2] = 46; p[i + 3] = 255; }
  for (let X0 = 0; X0 < W; X0++) if (low[X0] != null && low[X0] > H - 12) for (let k = 2; k <= 3; k++) { const i = ((low[X0] + k) * W + X0) * 4; if (low[X0] + k < H && !p[i + 3]) { p[i] = 18; p[i + 1] = 28; p[i + 2] = 58; p[i + 3] = 96; } }
  x.putImageData(d, 0, 0); c.gy = H - 4 - h / 2; return MN.cache[key] = c;
}
/* a wall block: h slices tall (the top slice of the strip is always its lid), straight on; dark = how far it sits from the open floor */
function wallSprite(row, h, dark) {
  const key = 'w' + row + '|' + h + '|' + dark; if (MN.cache[key]) return MN.cache[key];
  const im = IMG['mine/walls']; if (!im) return null; const c = mk(WS, WS + h - 1), x = c.getContext('2d');
  for (let z = 0; z < h - 1; z++) x.drawImage(im, z * WS, row * WS, WS, WS, 0, h - 1 - z, WS, WS);
  x.drawImage(im, (WZ - 1) * WS, row * WS, WS, WS, 0, 0, WS, WS);
  if (dark) { x.globalCompositeOperation = 'source-atop'; x.fillStyle = `rgba(7,6,15,${[0, .5, .8][dark]})`; x.fillRect(0, 0, c.width, c.height); }
  return MN.cache[key] = c;
}
const wallH = (x, y) => isFloor(x, y - 1) ? 6 : isFloor(x, y - 2) ? 14 : WZ;
/* THE LADDERS (round 2, his note: "improve the ladders ... to look better"): stacks like the rest of the cave (assets/mine/props.png, 30 slices of 20).
   The shaft down = a dark hole, a ring of the level's own stones round it, and a ladder standing up out of it. The way up = a tall ladder against
   the wall, up to a hatch in the rock. One navy line round each, like the rocks. */
const PS = 20;
function propStack(x, row, n, cx, gy, from) { const im = IMG['mine/props']; for (let z = from || 0; z < n; z++) { x.setTransform(1, 0, 0, R_SQ, cx, gy - z); x.drawImage(im, z * PS, row * PS, PS, PS, -PS / 2, -PS / 2, PS, PS); } x.setTransform(1, 0, 0, 1, 0, 0); }
function navyEdge(c) { const x = c.getContext('2d'), W = c.width, H = c.height, d = x.getImageData(0, 0, W, H), p = d.data, A = (X0, Y0) => X0 >= 0 && Y0 >= 0 && X0 < W && Y0 < H && p[(Y0 * W + X0) * 4 + 3] >= 60, edge = [];
  for (let Y0 = 0; Y0 < H; Y0++) for (let X0 = 0; X0 < W; X0++) if (!A(X0, Y0) && (A(X0 + 1, Y0) || A(X0 - 1, Y0) || A(X0, Y0 + 1) || A(X0, Y0 - 1))) edge.push((Y0 * W + X0) * 4);
  for (const i of edge) { p[i] = 1; p[i + 1] = 3; p[i + 2] = 46; p[i + 3] = 255; } x.putImageData(d, 0, 0); }
function shaftSprite(lv) {
  const key = 'sh' + lv; if (MN.cache[key]) return MN.cache[key]; if (!IMG['mine/props']) return null;
  const W = 28, H = 44, cx = 14, gy = 32, c = mk(W, H), x = c.getContext('2d'); x.imageSmoothingEnabled = false;
  const l = mk(W, H), q = l.getContext('2d'); q.imageSmoothingEnabled = false; propStack(q, 5, 19, cx, gy - 1); navyEdge(l);   // the ladder
  const o = mk(W, H), ox = o.getContext('2d');
  for (let dy = -5; dy <= 5; dy++) { const hw = Math.round(7.6 * Math.sqrt(1 - (dy / 5.6) ** 2)); ox.fillStyle = dy < -2 ? '#0e0b18' : '#07060f'; ox.fillRect(cx - hw, gy + dy, hw * 2, 1); }   // the hole
  // the ladder comes up out of the dark (24 Nov, his note): it sits deeper in the hole, its foot is cut off inside it, and it darkens the
  // closer it gets to the hole, as if the light does not reach down there
  const SINK = 9, t = mk(W, H), tx = t.getContext('2d'); tx.drawImage(l, 0, SINK);
  tx.clearRect(0, gy + 3, W, H);                                                                   // nothing below the hole's front lip
  tx.globalCompositeOperation = 'source-atop'; const gr = tx.createLinearGradient(0, gy - 13, 0, gy + 2);
  gr.addColorStop(0, 'rgba(7,6,15,0)'); gr.addColorStop(.55, 'rgba(7,6,15,.45)'); gr.addColorStop(1, 'rgba(7,6,15,.92)'); tx.fillStyle = gr; tx.fillRect(0, gy - 13, W, 16);
  for (let yy = gy - 13; yy < gy + 3; yy++) { const d = tx.getImageData(0, yy, W, 1); for (let i = 3; i < d.data.length; i += 4) if (d.data[i]) d.data[i] = 255; tx.putImageData(d, 0, yy); }   // keep it solid pixels (no see-through edge)
  ox.drawImage(t, 0, 0);
  // (24 Nov, his note: "remove the whole stone thing, it should just be a ladder going down a hole": no ring of stones at all)
  o.gy = gy; return MN.cache[key] = o;
}
function ladderSprite() {
  const key = 'lu'; if (MN.cache[key]) return MN.cache[key]; if (!IMG['mine/props']) return null;
  const W = 24, H = 46, cx = 12, gy = 40, c = mk(W, H), x = c.getContext('2d'); x.imageSmoothingEnabled = false;
  propStack(x, 5, 30, cx, gy); navyEdge(c);
  x.globalCompositeOperation = 'destination-over';                                                // the hatch it goes up through, behind its top
  for (let dy = -4; dy <= 4; dy++) { const hw = Math.round(8 * Math.sqrt(1 - (dy / 4.5) ** 2)); x.fillStyle = '#07060f'; x.fillRect(cx - hw, gy - 29 + dy, hw * 2, 1); }
  for (let dy = -5; dy <= 5; dy++) { const hw = Math.round(9 * Math.sqrt(1 - (dy / 5.5) ** 2)); x.fillStyle = '#01032e'; x.fillRect(cx - hw, gy - 29 + dy, hw * 2, 1); }
  x.globalCompositeOperation = 'source-over'; c.gy = gy; return MN.cache[key] = c;
}
const LAMP = pxIcon(['..KKK..', '.KwwwK.', '.KKKKK.', 'KYWWYYK', 'KYWWYYK', 'KYYYYgK', '.KKKKK.', '..KKK..'], {K: '#1a1430', w: '#8a5a2b', Y: '#ffd25e', W: '#fff6cf', g: '#e8b13a'});

/* the ground picture, the walk mask and the list of wall blocks: made again whenever a wall is dug out */
function mineBake() {
  const M = MN, W = MGW * CS, H = MGH * CS; M.dirty = false;
  // how far each cell is from open floor (8 ways), up to 4
  M.dist.fill(9); let q = []; for (let i = 0; i < MGW * MGH; i++) if (!M.cell[i]) { M.dist[i] = 0; q.push(i); }
  for (let h = 0; h < q.length; h++) { const c = q[h], cx = c % MGW, cy = (c / MGW) | 0; if (M.dist[c] >= 4) continue; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { const X0 = cx + a, Y0 = cy + b; if (X0 < 0 || Y0 < 0 || X0 >= MGW || Y0 >= MGH) continue; const i = mci(X0, Y0); if (M.dist[i] > M.dist[c] + 1) { M.dist[i] = M.dist[c] + 1; q.push(i); } } }
  const bg = M.bg && M.bg.width === W ? M.bg : (M.bg = mk(W, H)), x = bg.getContext('2d'), fl = IMG['mine/floor']; x.fillStyle = '#07060f'; x.fillRect(0, 0, W, H);
  const mask = mk(W, H), mx = mask.getContext('2d'); mx.fillStyle = '#000'; mx.fillRect(0, 0, W, H); mx.fillStyle = '#fff';
  for (let gy = 0; gy < MGH; gy++) for (let gx = 0; gx < MGW; gx++) { const lf = liftAt(gx, gy); if (M.cell[mci(gx, gy)] && !lf) continue; const X0 = gx * CS, Y0 = gy * CS, hh = hash(mci(gx, gy) * 13 + M.lv);
    if (fl) x.drawImage(fl, (hh % 8 < 5 ? 0 : 1 + hh % 3) * CS, (mArt() - 1) * CS, CS, CS, X0, Y0, CS, CS); if (lf) continue;   // the elevator stands on floor, but nobody walks on its square
    if (!isFloor(gx, gy - 1)) { x.fillStyle = 'rgba(7,6,15,.45)'; x.fillRect(X0, Y0, CS, 2); x.fillStyle = 'rgba(7,6,15,.22)'; x.fillRect(X0, Y0 + 2, CS, 2); }   // the wall's shade on the ground at its foot
    const l = isFloor(gx - 1, gy) ? 0 : 5, r = isFloor(gx + 1, gy) ? 0 : 5, t = isFloor(gx, gy - 1) ? 0 : in3() ? 4 : 1, b = isFloor(gx, gy + 1) || gy === MGH - 1 ? 0 : 4;
    mx.fillRect(X0 + l, Y0 + t, CS - l - r, CS - t - b); }
  if (M.lv === 1) { const X0 = M.entry[0] * CS; for (let i = 0; i < 20; i++) { x.fillStyle = `rgba(255,226,170,${.03 + i * .014})`; x.fillRect(X0, H - 20 + i, CS, 1); } }   // daylight at the way out
  mineDeco(x);
  mx.fillStyle = '#000';
  for (const r of M.rocks) mx.fillRect(r.gx * CS - 1, r.gy * CS + 2, CS + 2, CS - 1);
  if (M.den) denMask(mx);
  if (M.deep && window.MDEEP) MDEEP.bake(x);
  M.wobj = [];
  if (M.shaft) { const [sx, sy] = M.shaft, im = shaftSprite(artLv()); mx.fillRect(sx * CS - 1, sy * CS + 1, CS + 2, CS); if (im) M.wobj.push({img: im, x: sx * CS + 8 - 14, y: sy * CS + 9 - im.gy, base: sy * CS + 12}); }
  for (let gy = 0; gy < MGH; gy++) for (let gx = 0; gx < MGW; gx++) { const i = mci(gx, gy); if (!M.cell[i] || M.dist[i] > 3 || liftAt(gx, gy)) continue; const h = wallH(gx, gy), im = wallSprite(wallRow(i), h, M.dist[i] - 1); if (!im) continue;
    M.wobj.push({img: im, x: gx * CS, y: gy * CS - (h - 1), base: gy * CS + CS, i}); }
  M.lamps = M.lamps.filter(i => M.cell[i] && wallH(i % MGW, (i / MGW) | 0) === WZ && isFloor(i % MGW, ((i / MGW) | 0) + 1));   // a lamp hangs on a full wall face only
  for (const i of M.lamps) { const gx = i % MGW, gy = (i / MGW) | 0; M.wobj.push({img: lampSprite(), x: gx * CS + 4, y: gy * CS - 2, base: gy * CS + CS + .2}); }
  if (M.lv > 1 && !M.den) { const [ex, ey] = M.entry, im = ladderSprite(); if (im) M.wobj.push({img: im, x: ex * CS + 8 - 12, y: ey * CS + 2 - im.gy, base: ey * CS + .3}); }
  if (M.deep && M.deep.chest && !M.den) { const [a, b] = M.deep.chest, q = mask.getContext('2d'); q.clearRect(a - 12, b - 14, 24, 15); }   // (24 Dec) level 20's chest is solid
  IMG['hall/mine'] = bg; IMG['hallw/mine'] = mask; MNH.g = null; mineGridHaz();
}

/* ---------- coming and going ---------- */
// (3D, 23 Dec 2026: a step lower, in the mouth of the way out: straight on, the timber over it hid your head)
const mineSpawn = () => MN.lv === 1 || MN.den ? [MN.entry[0] * CS + 8, (MGH - 2) * CS + (in3() ? 14 : 6), 'back'] : [MN.entry[0] * CS + 8, MN.entry[1] * CS + 9, 'front'];
function mineHead() { wlHead('The Mine', 'Tap a rock or a wall to dig'); $('#hallLine').innerHTML = 'LEVEL ' + MN.lv + '<span id="mineHp" style="display:inline-flex;gap:2px;margin-left:8px;vertical-align:-1px"></span>'; mineHearts(); }
MNH.from = was => { if (typeof CAMP !== 'undefined' && was === CAMP) { mineGeo(15); mineFill(''); mineBake(); MN.back = true; if (MN.camp) return MGEAR.spot(); } MN.back = false; mineGeo(1); mineFill(''); mineBake(); return mineSpawn(); };
MNH.enter = () => { LIFT.ride = null; climbClear(); CLB.off = false; mineHeal(); goldChip.sig = ''; goldChip(); mineHead(); mineStock(MN.back ? 15 : 1); };   // (out of the camp: level 15, at its doorway) your hearts are full again every time you walk in
/* the 3D mine has built the level you are on (w3more.js does it a little at a time, behind the loader): when that is so */
const mine3Up = () => !MN.shown || !in3() || !WL.me || WL.me.loc !== MINE || MN.shown();
const mineShown = () => new Promise(ok => { const go = () => mine3Up() ? ok() : setTimeout(go, 20); go(); });
/* ask the server what is in this level; the screen stays dark until it answers */
function mineStock(lv, then) {
  const xf = $('#xfade'), my = MN.stockN = (MN.stockN || 0) + 1; let done = false; MN.busy = MN.stock = true;   // (stock: not known yet what is in it, so the 3D mine does not begin to build it)
  /* (23 Dec 2026) an answer that got lost is asked for again, twice, behind the same loader: before, one lost answer left you on a level without a single rock in it until you took a ladder */
  const ask = n => mop('mgo', {lv}).catch(e => { if (!n || MN.stockN !== my || /pickaxe|no such/i.test(String(e && e.message))) throw e; return new Promise(ok => setTimeout(ok, 900)).then(() => ask(n - 1)); });
  ldWait(Promise.resolve().then(() => ask(2)), {full: true, max: 50000}).then(r => { const m = WL.me; if (m && m.loc === MINE && MN.lv === lv && !MN.den) {
      if (r.s != null && MN.gs !== r.s) { mineGeo(lv, r.s); const sp = MN.back && MN.camp ? MGEAR.spot() : mineSpawn(); m.x = sp[0]; m.y = sp[1]; m.dir = sp[2]; m.path = []; m.todo = null; m.walk = false; netMove(); }   // (8 Dec) not the seed this phone guessed (a new week): the real level, and you at its ladder
      mineFill(r.k || ''); mineBake(); } }, e => { wlSay(ldWhy(e, 'No connection. Try again.'), 'bad'); })
    .then(() => { if (MN.stockN === my) MN.stock = false; return mineShown(); }).then(() => { done = true; MN.back = false; MN.busy = false; xf.classList.remove('on'); if (then) then(); });
  setTimeout(() => { if (!done) xf.classList.add('on'); }, 0);
}
function mineTo(lv, viaShaft) {   // down the shaft, or back up the ladder
  const m = WL.me; if (MN.busy || WL.fading || !m) return;
  if (lv > MN.lv && GOLD.pick < mNeed(lv)) { if (performance.now() - MN.said > 1500) { MN.said = performance.now(); const pn = MR.picks[mNeed(lv)].name.toLowerCase(); wlSay(`You need a${/^[aeiou]/.test(pn) ? 'n' : ''} ${pn} to go deeper.`, 'bad'); } return; }
  if (in3() && !W3D.dead) { climbGo(lv); return; }   // the 3D mine: you climb
  MN.busy = true; WL.fading = true; DIG.on = null; sfx('door'); const xf = $('#xfade'); xf.classList.add('on');
  setTimeout(() => { const up = lv < MN.lv; mineGeo(lv); mineFill(''); mineBake(); m.path = []; m.todo = null; m.walk = false;
    let sp = mineSpawn(); if (up && MN.shaft) { const [sx, sy] = MN.shaft, n = [[0, 1], [1, 0], [-1, 0], [0, -1]].map(([a, b]) => [sx + a, sy + b]).find(([a, b]) => isFloor(a, b)); if (n) sp = [n[0] * CS + 8, n[1] * CS + 9, 'front']; }
    m.x = sp[0]; m.y = sp[1]; m.dir = sp[2]; mineHead(); netMove(); WL.fading = false; mineStock(lv); }, 240);
}
/* THE LADDERS IN 3D (23 Dec 2026, his ask: "make walking up to the ladder have an animation of going down the ladder and the player gets darker"): you hop on, climb, and it gets dark round you before the screen does.
   On the other level you come climbing out of the dark and step off. h3c = how high over the floor you are, dk3 = how much light is left on you (w3d.js draws both). off = just got off: let go of the stick first */
const CLB = {on: null, off: false}, CLB_DN = 40, CLB_UP = 30;
const ladAt = down => down ? [MN.shaft[0] * CS + 8, MN.shaft[1] * CS + 6.8] : [MN.entry[0] * CS + 8, MN.entry[1] * CS - .3];
function climbClear() { const m = WL.me; CLB.on = null; if (m) m.h3c = m.dk3 = null; }
function climbSet(hole, k) {   // k = 0 on the floor, 1 gone into the dark
  const m = WL.me, s = clamp(k + Math.sin(k * Math.PI * 8) / (Math.PI * 8) * .8, 0, 1); m.h3c = (hole ? -CLB_DN : CLB_UP) * s; m.dk3 = 1 - .96 * clamp((k - .08) / .72, 0, 1);
}
function climbGo(lv) {
  const m = WL.me, down = lv > MN.lv, a = ladAt(down); MN.busy = true; DIG.on = null; m.path = []; m.todo = null;
  CLB.on = {lv, down, hole: down, ph: 0, t: 0, a: [m.x, m.y], b: a, T: clamp(Math.hypot(a[0] - m.x, a[1] - m.y) / 75, .14, .4), rung: 0};
}
function climbTick(dt) {
  if (CLB.off && !JOY.on) CLB.off = false; const R = CLB.on, m = WL.me; if (!R) return; if (!m || m.loc !== MINE) { climbClear(); return; }
  R.t += Math.min(dt, .05); let k = clamp(R.t / R.T, 0, 1); m.walk = m.moving = R.ph !== 2; m.path = []; m.todo = null;
  if (R.ph === 0 || R.ph === 4) {   // on to the ladder, or off it
    m.x = R.a[0] + (R.b[0] - R.a[0]) * k; m.y = R.a[1] + (R.b[1] - R.a[1]) * k; const dx = R.b[0] - R.a[0], dy = R.b[1] - R.a[1]; m.dir = Math.abs(dx) > Math.abs(dy) ? dx < 0 ? 'left' : 'right' : dy < 0 ? 'back' : 'front';
    m.h3c = R.hole ? Math.sin(k * Math.PI) * 6 : 0; if (k < 1) return;
    if (R.ph === 0) { R.ph = 1; R.t = 0; R.T = .95; } else { m.dir = 'front'; m.walk = m.moving = false; climbClear(); CLB.off = true; MN.busy = false; netMove(); }
    return;
  }
  if (R.ph === 2) { [m.x, m.y] = ladAt(!R.down); m.dir = 'back'; climbSet(R.hole, 1); return; }   // in the dark, till the level is there
  m.dir = 'back'; [m.x, m.y] = R.b; climbSet(R.hole, R.ph === 1 ? k : 1 - k); const n = Math.floor(k * 4); if (n !== R.rung) { R.rung = n; if (k < 1) sfx('rung'); }
  if (R.ph === 1) { if (k > .62 && !R.dark) { R.dark = true; WL.fading = true; $('#xfade').classList.add('on'); } if (k >= 1) climbSwap(R); }
  else if (k >= 1) { R.ph = 4; R.t = 0; R.a = R.b; R.b = climbOff(R); R.T = clamp(Math.hypot(R.b[0] - R.a[0], R.b[1] - R.a[1]) / 75, .14, .4); }
}
function climbSwap(R) {
  R.ph = 2; mineGeo(R.lv); mineFill(''); mineBake(); R.hole = !R.down; if (R.hole && !MN.shaft) R.hole = false; climbSet(R.hole, 1); [WL.me.x, WL.me.y] = ladAt(R.hole); mineHead(); netMove(); WL.fading = false;
  mineStock(R.lv, () => { if (CLB.on !== R) return; const m = WL.me; if (!m || m.loc !== MINE || MN.lv !== R.lv) { climbClear(); return; } MN.busy = true; R.ph = 3; R.t = 0; R.T = .85; R.rung = 0; R.b = ladAt(R.hole); [m.x, m.y] = R.b; m.dir = 'back'; climbSet(R.hole, 1); });
}
function climbOff(R) {   // where you step off to
  if (R.hole) { const [sx, sy] = MN.shaft, n = [[0, 1], [1, 0], [-1, 0], [0, -1]].map(([a, b]) => [sx + a, sy + b]).find(([a, b]) => isFloor(a, b) && !rockAt(a, b)); if (n) return [n[0] * CS + 8, n[1] * CS + 9]; }
  return mineSpawn().slice(0, 2);
}
SFX.rung = () => { tone(150, .05, {type: 'triangle', vol: .09, to: 92}); hiss(.02, {vol: .035, bp: 900}); };
/* is the stick pushed at a ladder you stand by? r = how near its edge counts. The level it goes to, or 0. Near and pushed is enough: before, you had to be stopped dead right in front of it, and sliding along the edge never counted */
function ladPush(m, J, r) {
  const p = Math.hypot(J.x, J.y); if (p < .25) return 0; const by = (o, q) => Math.abs(o) > 5 && o * q < -.2 * p;   // by = at its edge and pushing away from its middle: you are walking past it (23 Dec 2026: going round the ladder you had just come down took you straight back up)
  if (MN.shaft) { const dx = MN.shaft[0] * CS + 8 - m.x, dy = MN.shaft[1] * CS + 9 - m.y, ax = Math.abs(dx) - 9, ay = Math.abs(dy) - 8;
    if (ay >= ax ? ay <= r && Math.abs(dx) <= 11 && !by(dx, J.x) && Math.sign(dy) * J.y / p > .5 : ax <= r && Math.abs(dy) <= 10 && !by(dy, J.y) && Math.sign(dx) * J.x / p > .5) return MN.lv + 1; }
  if (MN.lv > 1 && !MN.den && Math.abs(m.x - MN.entry[0] * CS - 8) <= 10 && m.y <= MN.entry[1] * CS + 5 + r && m.y > MN.entry[1] * CS - 6 && !by(MN.entry[0] * CS + 8 - m.x, J.x) && J.y / p < -.5) return MN.lv - 1;
  return 0;
}
function mineLeave() { DIG.on = null; wlDoor(SOUTH); }

/* ---------- what you can hit ---------- */
const mineable = (x, y) => !MN.den && inCave(x, y) && MN.cell[mci(x, y)] && !MN.keep.has(mci(x, y)) && !(crackAt(mci(x, y)) && MN.crack.open) && (isFloor(x + 1, y) || isFloor(x - 1, y) || isFloor(x, y + 1) || isFloor(x, y - 1));
const tgtOf = (x, y) => { const r = rockAt(x, y); return r ? {r, gx: x, gy: y} : mineable(x, y) ? {w: mci(x, y), gx: x, gy: y} : null; };
const tgtPt = T => T.r ? [T.gx * CS + 8, T.gy * CS + 2] : [T.gx * CS + 8, T.gy * CS + CS - (isFloor(T.gx, T.gy + 1) ? 10 : 2)];   // the spot the pick lands on
function tgtInfo(T) {   // its kind, the server's number for it, and how hurt it is
  if (T.r) return {k: T.r.k, q: T.r.x ? {x: T.r.x} : {i: T.r.i}, o: T.r};   // (8 Dec) q = what the server is asked to break: a spot, a wall's cell, or a crystal
  const v = MN.veins.get(T.w); let d = MN.wdmg.get(T.w); if (!d) { d = {hp: 0, max: 0, st: 0, shake: 0}; MN.wdmg.set(T.w, d); } return {k: crackShut(T.w) ? 'c' : v ? v.k : 'w', q: v ? {i: v.i} : {c: T.w}, o: d};   // 'c' = level 12's cracked wall
}
/* where to stand to hit it: beside a rock if you can (you see the swing best side on); under a wall's face */
function tgtStands(T) {
  const X0 = T.gx * CS, Y0 = T.gy * CS, c = [], q = in3() ? 5 : 11;
  const E = [X0 + CS + q, Y0 + CS - 3, 'left'], Wd = [X0 - q, Y0 + CS - 3, 'right'], S = [[X0 - 1, Y0 + CS + 5, 'back'], [X0 + CS + 1, Y0 + CS + 5, 'back'], [X0 + 8, Y0 + CS + 5, 'back']], N = [[X0 - 1, Y0 - 5, 'front'], [X0 + CS + 1, Y0 - 5, 'front'], [X0 + 8, Y0 - 5, 'front']];
  for (const p of T.r ? [E, Wd, ...S, ...N] : [...S, E, Wd, ...N]) if (hallOk(MINE, p[0], p[1])) c.push(p);
  return c;
}
MNH.tap = (e, m, x, y) => {
  if (MN.busy) return true; if (MN.dirty) mineBake();
  const gx = Math.floor(x / CS); let T = null;
  if (PIP.talk) { pipNext(); return true; }   // Pip is talking: a tap anywhere is the next line
  if (window.ARMS && ARMS.tap(m, x, y)) return true;   // (31 Dec) a creature, with a sword or a bow in the hand
  if (MN.deep && window.MDEEP && !(window.ARMS && ARMS.on()) && MDEEP.tap(m, x, y)) return true;   // a creature: turn to it and swing
  if (MN.lift && Math.abs(x - (MN.lift[0] * CS + 8)) < 17 && y > MN.lift[1] * CS - 50 && y < MN.lift[1] * CS + 19) { const [a, b] = MN.lift; DIG.on = null; wlGo(m, a * CS + 8, (b + 1) * CS + 6, liftOpen); return true; }   // the elevator
  if (window.HOARD && HOARD.tap(m, x, y)) return true;
  if (window.MGEAR && MGEAR.tap(m, x, y)) return true;   // the camp's doorway
  if (MN.den && Math.abs(x - PIP_AT[0]) < 16 && y > PIP_AT[1] - 40 && y < PIP_AT[1] + 8) { wlGo(m, PIP_STAND[0], PIP_STAND[1], pipTalk); return true; }
  { const C = MN.crack; if (C && C.open && Math.abs(x - (C.gx * CS + 8)) < 9 && y > C.gy * CS - 8 && y < C.gy * CS + 18) { DIG.on = null; wlGo(m, C.gx * CS + 8, (C.gy + 1) * CS + 5, denGo); return true; } }
  if ((MN.lv === 1 || MN.den) && y > (MGH - 2) * CS + 4 && Math.abs(x - (MN.entry[0] * CS + 8)) < 16) { DIG.on = null; wlGo(m, MN.entry[0] * CS + 8, MGH * CS - 3, MN.den ? denLeave : mineLeave); return true; }
  if (MN.shaft && Math.abs(x - (MN.shaft[0] * CS + 8)) < 12 && y > MN.shaft[1] * CS - 8 && y < MN.shaft[1] * CS + 17) { const [sx, sy] = MN.shaft; DIG.on = null; mineWalk(m, [[sx * CS + 8, sy * CS + CS + 4], [sx * CS + CS + 6, sy * CS + 10], [sx * CS - 6, sy * CS + 10], [sx * CS + 8, sy * CS - 4], [sx * CS + 1, sy * CS + CS + 5], [sx * CS + 15, sy * CS + CS + 5], [sx * CS + CS + 6, sy * CS + 5], [sx * CS - 6, sy * CS + 5]], () => mineTo(MN.lv + 1)); return true; }
  if (MN.lv > 1 && Math.abs(x - (MN.entry[0] * CS + 8)) < 11 && y > MN.entry[1] * CS - 30 && y < MN.entry[1] * CS + 5) { DIG.on = null; const X0 = MN.entry[0] * CS, Y0 = MN.entry[1] * CS; mineWalk(m, [[X0 + 8, Y0 + 5], [X0 + 8, Y0 + 8], [X0 + 8, Y0 + 11]], () => mineTo(MN.lv - 1)); return true; }
  const r = MN.rocks.find(r => Math.abs(x - (r.gx * CS + 8)) < 11 && y > r.gy * CS - 12 && y < r.gy * CS + 17); if (r) T = {r, gx: r.gx, gy: r.gy};
  if (!T) for (let gy = Math.min(MGH - 1, Math.floor(y / CS) + (in3() ? 0 : 2)); gy >= Math.floor(y / CS); gy--) if (gx >= 0 && gx < MGW && MN.cell[mci(gx, gy)] && y >= gy * CS - (wallH(gx, gy) - 1)) { if (mineable(gx, gy)) T = {w: mci(gx, gy), gx, gy}; break; }   // the wall block drawn over that spot
  if (!T) { DIG.on = null; return false; }
  DIG.on = null; mineWalk(m, tgtStands(T), () => { if (window.ARMS) ARMS.take('pick'); digStart(T); }); return true;   /* (31 Dec) rock wants the pickaxe: it comes back into your hand */
};
function mineWalk(m, spots, todo) {   // the nearest of these you can walk to
  let best = null, bl = 1e9; for (const s of spots) { if (!hallOk(MINE, s[0], s[1])) continue; const p = hallPath(MINE, m.x, m.y, s[0], s[1]); if (p && p.length < bl) { bl = p.length; best = s; } }
  if (best) wlGo(m, best[0], best[1], todo);
}
MNH.joy = (m, J) => {
  if (MN.busy) return true; const now = performance.now(), ax = Math.abs(J.x) > Math.abs(J.y), dx = ax ? Math.sign(J.x) : 0, dy = ax ? 0 : Math.sign(J.y);
  if (PIP.talk) return true;
  if (MN.den && dy < 0 && !m.walk && Math.abs(m.x - PIP_AT[0]) < 15 && m.y > PIP_AT[1] && m.y < PIP_AT[1] + 40) { pipTalk(); return true; }   // walked up to Pip
  if ((MN.lv === 1 || MN.den) && J.y > .5 && m.y > MGH * CS - 9) { if (MN.den) denLeave(); else mineLeave(); return true; }
  const gx = Math.floor((m.x + dx * 12) / CS), gy = Math.floor((m.y - 3 + dy * 10) / CS);
  if (window.HOARD && HOARD.joy(m, J)) return true;   // up to the chest, or to the Gold Hoarder
  if (dy < 0 && !m.walk && window.MGEAR && MGEAR.at(gx, gy)) { MGEAR.go(); return true; }   // walked into the camp's doorway
  if (dy < 0 && liftAt(gx, gy) && !m.walk) { liftOpen(); return true; }   // walked into the elevator
  { const to = ladPush(m, J, 3); if (CLB.off) { if (!ladPush(m, J, 16)) CLB.off = false; } else if (to) { mineTo(to); if (MN.busy) return true; } }   // walked up to a ladder
  if (MN.crack && MN.crack.open && dy < 0 && gx === MN.crack.gx && gy === MN.crack.gy && !m.walk) { denGo(); return true; }   // into the hole in level 12's wall
  if (DIG.on) { if (m.walk && !PICK.held && !DIG.on.air) DIG.on = null; return true; }
  const T = !m.walk && Math.max(Math.abs(J.x), Math.abs(J.y)) > .6 ? tgtOf(gx, gy) : null;   // pushing into a rock or a wall: dig it
  if (!T || window.ARMS && ARMS.on()) { MN.pushT = now; return true; }   // (31 Dec) with a sword or a bow in the hand a push into rock is only a push
  if (now - MN.pushT > 160) digStart(T);
  return true;
};

/* ---------- THE DIG: swing, hit, break ---------- */
const SW = () => (MR.swing[GOLD.pick] || 520) / 1000, HIT_AT = .6;   // (31 Dec 2026) one swing with the pickaxe you have: a better one is quicker
function digStart(T) {
  const m = WL.me; if (!m || m.loc !== MINE || DIG.ask || MN.busy) return; const inf = tgtInfo(T);
  if (T.r && !MN.rocks.includes(T.r)) return; if (T.w != null && !MN.cell[T.w]) return;
  if (isCry(inf.k) && GOLD.pick < 4) { if (performance.now() - MN.said > 1500) { MN.said = performance.now(); wlSay('Only a gold pickaxe can break crystal.', 'bad'); } return; }
  if (!inf.o.max) { inf.o.max = mHits(inf.k, MN.lv, GOLD.pick); inf.o.hp = inf.o.max; }
  const [tx, ty] = tgtPt(T), ddx = tx - m.x, ddy = ty + 4 - m.y;
  m.dir = Math.abs(ddx) > Math.abs(ddy) + 4 ? (ddx > 0 ? 'right' : 'left') : ddy > 0 ? 'front' : 'back'; m.path = []; m.todo = null; m.walk = false;
  DIG.on = {T, t: 0, hit: false, x: m.x, y: m.y, n: 0};
}
function digTick(dt) {
  const M = MN; M.shake = Math.max(0, M.shake - dt); mineSync(dt);   // (8 Dec) gold growing back, crystals turning up
  for (const r of M.rocks) { if (r.shake > 0) r.shake -= dt; if (r.flash > 0) r.flash -= dt; if (r.born > 0) r.born -= dt; }
  for (const d of M.wdmg.values()) if (d.shake > 0) d.shake -= dt;
  const m = WL.me; if (!m) return;
  if (!DIG.on && PICK.held && !DIG.ask && !MN.busy && m.loc === MINE && !document.querySelector('.modal.on')) pickSwing();   // held: the next swing starts as soon as the last one ends
  const d = DIG.on; if (!d) return;
  const free = PICK.held || d.air;   // (25 Nov, his ask) a held or button swing may walk; a tap or a push into a rock stops if you move off
  if (m.loc !== MINE || (!free && (Math.hypot(m.x - d.x, m.y - d.y) > 2 || (m.path && m.path.length))) || document.querySelector('.modal.on')) { DIG.on = null; return; }
  d.t += dt;
  if (!d.hit && d.t >= SW() * HIT_AT) { d.hit = true; if (free && (MN.deep && window.MDEEP && MDEEP.hit(m) || window.ARMS && ARMS.pick(m))) d.T = null; else { if (free) d.T = pickAim(m);   // whatever is in front of you at the moment the pick lands
    if (d.T) digHit(d.T); else { sfx('swish'); puffAt(airPt(m)[0], airPt(m)[1] + 4, 2); } } }
  if (d.t >= SW()) { if (!DIG.on) return; d.t = 0; d.hit = false; d.struck = false; d.n++; if (free && !PICK.held) DIG.on = null; }   // one press = one swing; holding keeps swinging
}
function digHit(T) {
  const inf = tgtInfo(T), o = inf.o, [tx, ty] = tgtPt(T); o.hp--; o.shake = .2; if (T.r) T.r.flash = .07; MN.shake = .17; hitShow(T, inf);
  const st = o.hp <= 0 ? 2 : o.hp <= o.max / 3 ? 2 : o.hp <= o.max * 2 / 3 ? 1 : 0; if (st !== o.st) { o.st = st; if (T.w != null) MN.dirty = true; }
  sfx(isCry(inf.k) || inf.k === 'o' ? 'mgem' : 'pick'); sfx('mthud'); mineChips(tx, ty, inf.k, 11);
  if (o.hp <= 0 && inf.k !== 'c' && inf.q && inf.q.i != null && !isCry(inf.k) && !isOre(inf.k) && window.invRoom && invRoom(inf.k === 's' ? 'stone' : 'gold') < 1) { o.hp = 1; if (window.invFull) invFull(); return; }   // (4 Dec) THE BACKPACK (inv.js): no room for what it gives, so it stays (the server would refuse it too)
  if (o.hp <= 0) { if (inf.k === 'c') crackBreak(T); else digBreak(T, inf); }
}
/* THE BLOW (1 Jan 2027, his ask: "make the impact on the rocks more noticeable when mining"). Where the pick lands: a white-hot star, a flash of light, sparks that fly back at you, a ball of dust; the rock itself goes white,
   swells and jumps away from you, and settles. The pickaxe sticks in it for a twentieth of a second (stuck: the rest of the swing catches up, so no swing is any longer than it was). Drawn by MN3.blow */
const STICK = .055; function stuck(k, d) { const T = SW(), u = (k - HIT_AT) * T; return !d.struck || u <= 0 || k >= 1 ? k : u < STICK ? HIT_AT : HIT_AT + (1 - HIT_AT) * (u - STICK) / ((1 - HIT_AT) * T - STICK); }
function hitShow(T, inf) { const m = WL.me, [tx, ty] = tgtPt(T); if (DIG.on) DIG.on.struck = true; if (!m || !in3()) return; const cx = T.gx * CS + 8, cy = T.gy * CS + 8, dx = cx - m.x, dy = cy - (m.y - 2), l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l, k = inf.k, last = inf.o.hp <= 0;
  const hot = isCry(k) ? GEM_COL[k] : isOre(k) ? ORE_COL[k] : 'grGR'.includes(k) ? ['#ffb52e', '#ffe082', '#fff6cf'] : ['#ffcf6a', '#ffefb8', '#ffffff'], px = T.r ? cx - ux * 6.5 : tx, py = T.r ? cy - uy * 6 : T.gy * CS + CS + (uy < -.4 ? 1 : -6), h = T.r ? 15 : 20;
  MN.blow = {t: 0, r: T.r && !last ? {gx: T.gx, gy: T.gy, k, a: T.r.a, st: T.r.st} : null, ux, uy, x: px, y: py, h, hot: hot.map(hexRgb), big: last ? 1.5 : 1, s: Math.random()}; }
function mineChips(x, y, k, n) {
  const P = in3() ? STONE3[isCry(k) || 'sgr'.includes(k) ? 0 : 1] : MINE_COL[artLv() - 1], gold = 'grGR'.includes(k), gem = isCry(k);
  for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, s = 20 + Math.random() * 45; MN.fx.push({k: 'chip', x: x + Math.cos(a) * 3, y: y + 4, z: 4 + Math.random() * 8, vx: Math.cos(a) * s, vy: Math.sin(a) * s * .5, vz: 40 + Math.random() * 60,
    col: isOre(k) && i % 2 ? ORE_COL[k][i % 3] : gem && i % 2 ? GEM_COL[k][i % 3] : gold && i % 3 === 0 ? ['#ffd25e', '#fff6cf', '#e8b13a'][i % 3] : P[i % 3], sz: i % 4 ? 1 : 2, t: 0, l: .5 + Math.random() * .3}); }
  puffAt(x, y + 2, 3);
}
/* the 3D cave's own stone, light to dark: [its boulders, its walls]. minemood.js puts in what island/place-mine.js says for the level you are on */
const STONE3 = [['#b7b2b2', '#9d979a', '#858086', '#6c6870'], ['#a8714c', '#8a5a3e', '#6d4531', '#4e3226']];
function lumps3(x, y, k, n) { const rock = 'sgr'.includes(k), C = STONE3[rock ? 0 : 1], g = 'grGR'.includes(k);
  for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, s = 14 + Math.random() * 40; MN.fx.push({k: 'chip', x: x + Math.cos(a) * 5, y: y + 4 + Math.sin(a) * 3, z: 6 + Math.random() * 18, vx: Math.cos(a) * s, vy: Math.sin(a) * s * .5, vz: 50 + Math.random() * 80, col: isOre(k) && i % 3 === 0 ? ORE_COL[k][i % 2] : isCry(k) && i % 3 === 0 ? GEM_COL[k][i % 2] : g && i % 4 === 0 ? '#f5c33f' : C[i % 4], sz: 2 + i % 3, t: 0, l: .6 + Math.random() * .4}); } }
const MINE_COL = [['#5c4034', '#805c46', '#a47c5c'], ['#523a38', '#725248', '#94705e'], ['#484a5c', '#686c7c', '#8c929e'], ['#3e485e', '#5a6880', '#7c8ea4'], ['#303e62', '#465c84', '#627ea4'], ['#1e425c', '#2c607a', '#468498'],
  ['#422a5c', '#603e7c', '#825a9c'], ['#402052', '#5e2e6c', '#824288'], ['#441c26', '#642a30', '#883e3c'], ['#38181e', '#542226', '#76322e'], ['#221a26', '#342432', '#4e323e'], ['#1a141e', '#281c26', '#3c242c']];   // each level's stone (STONE in tools/make_mine.py)
const ORE_COL = {o: ['#2b2140', '#725a9e', '#bfaaf0'], l: ['#ff7a1c', '#ffd257', '#463033'], m: ['#2f938a', '#6fe0cf', '#d8fff4']};
const GEM_COL = {e: ['#36c878', '#82f0aa', '#e0ffec'], u: ['#e43c48', '#ff8282', '#ffe0e0'], d: ['#78cdf5', '#bef0ff', '#ffffff']};
function digBreak(T, inf) {
  const M = MN, [tx, ty] = tgtPt(T), row = T.r ? rockRow(T.r) : wallRow(T.w); DIG.on = null; M.shake = .22; sfx('mbreak'); mineChips(tx, ty, inf.k, 14); puffAt(tx, ty + 4, 10);
  // the stack flies apart, slice by slice (in the 3D world: lumps of the cave's own stone)
  if (in3()) { lumps3(tx, ty, inf.k, T.r ? 16 : 24); if (T.r) M.rocks.splice(M.rocks.indexOf(T.r), 1); else { M.cell[T.w] = 0; M.veins.delete(T.w); M.wdmg.delete(T.w); } }
  else if (T.r) { const r = T.r, cx = r.gx * CS + 8, cy = r.gy * CS + 11; for (let z = 0; z < RZ; z += 1) M.fx.push({k: 'slice', rock: 1, row, z, x: cx, y: cy, h: z, vx: (Math.random() - .5) * 70, vy: (Math.random() - .5) * 26, vh: 30 + Math.random() * 70 + z * 3, a: r.a / 16 * 6.283, va: (Math.random() - .5) * 9, t: 0, l: .45 + Math.random() * .2});
    M.rocks.splice(M.rocks.indexOf(r), 1); }
  else { const X0 = T.gx * CS + 8, Y0 = T.gy * CS + 8, h = wallH(T.gx, T.gy); for (let z = 0; z < h; z += 2) M.fx.push({k: 'slice', row, z: z === h - 1 ? WZ - 1 : z, x: X0, y: Y0, h: z, vx: (Math.random() - .5) * 46, vy: 8 + Math.random() * 22, vh: 10 + Math.random() * 50, a: 0, va: (Math.random() - .5) * 3, t: 0, l: .4 + Math.random() * .25});
    M.cell[T.w] = 0; M.veins.delete(T.w); M.wdmg.delete(T.w); }
  if (in3() && M.gone3) M.gone3(T);
  M.dirty = true; DIG.ask = true;
  const S = M.st, was = S && JSON.parse(JSON.stringify(S)), q = inf.q, lv0 = M.lv;
  if (S) { const K = {cs: S.cs || ''}; MG.take(q.x != null ? {t: 'x', x: q.x} : q.c != null ? {t: 'w', c: q.c} : {t: 'i', i: q.i, k: inf.k}, S, K, Date.now() + (M.off || 0)); S.cs = K.cs; }
  if (q.x && q.x[0] === 'k') for (const r of M.rocks) if (r.x && r.x[0] === 'k' && +r.x[1] > +q.x[1]) r.x = 'k' + (+r.x[1] - 1);   // the older crystals left move up the list
  mop('mbreak', q).then(res => { DIG.ask = false; const m = WL.me;
    if (res.v && M.st && M.lv === lv0 && !M.den) { M.st = JSON.parse(JSON.stringify(res.v)); if (res.now) M.off = res.now - Date.now(); mineShow(true); }
    if (res.got > 0) { sfx('coin'); for (let i = 0; i < Math.min(5, res.got); i++) M.fx.push({k: 'fly', img: GOLD_ICON, x: tx, y: ty, t: -i * .07, l: .5}); headSay(m, `${goldImg(2)} <b>+${res.got}</b>`, {t: 2, cls: 'res'}); }
    if (res.gc > 0) { sfx('rare'); for (let i = 0; i < Math.min(6, res.gc + 2); i++) M.fx.push({k: 'fly', img: CRY_ICON, x: tx, y: ty, t: -i * .08, l: .6}); headSay(m, `${cryImg(2)} <b>+${res.gc}</b>`, {t: 3, cls: 'res'}); if (WL.fx) for (let i = 0; i < 3; i++) WL.fx.push({k: 'spark', x: tx + (Math.random() - .5) * 16, y: ty - 4 + (Math.random() - .5) * 12, t: -i * .1, loc: MINE}); }
    if (res.or) { sfx('rare'); const im = IMG['mitem/' + res.or.id]; if (im) for (let i = 0; i < res.or.n; i++) M.fx.push({k: 'fly', img: im, x: tx, y: ty, t: -i * .1, l: .6}); headSay(m, `${oreImg(res.or.id, 2)} <b>+${res.or.n}</b>`, {t: 2.6, cls: 'res'}); }
    if (res.cap && !res.got && !res.gc && !isCry(inf.k) && !isOre(inf.k) && performance.now() - MN.said > 20000) { MN.said = performance.now(); wlSay(`No more gold for now. The mine fills up again in ${Math.max(1, Math.ceil((3600000 - Date.now() % 3600000) / 60000))} min.`); }
    // (a crystal rock under it comes up through mineShow above: res.v has it standing where it was found)
    if (res.full && window.invFull) invFull();
  }, e => { DIG.ask = false; const msg = String(e && e.message || '');
    if (/shifted/i.test(msg)) { mineStock(MN.lv); return; }   // a new week began down here: the new level
    if (was && M.st === S && !/already dug/i.test(msg)) { M.st = was; mineShow(true); }   // refused for another reason: it is still there, so it comes back
    wlSay(msg, 'bad'); });
}

/* THE PICKAXE: drawn in code at any angle, on the art's own pixels (so every outfit can swing every pickaxe). Angle 0 = pointing right. */
const PICK_COL = [['#96683e', '#be8c5a'], ['#787c8c', '#aab0bc'], ['#b0bacc', '#e2e8f0'], ['#568cc4', '#96c8f0'], ['#e8b13a', '#fff0a0'], ['#2ecbf2', '#86f2ff'], ['#4c2f70', '#a478e0'], ['#d9481a', '#ffb648'], ['#6684e6', '#cfe0ff'], ['#1fb46b', '#a5f7bf']];
/* THE PICKAXES (25 Nov, his ask: "normal and look good when they are small"): PixelLab art, 24 x 24, plain, no outline (his pick, A).
   Drawn head top-right, handle bottom-left; the hand holds PICK_GRIP. For the swing the picture is TURNED without blur: blown up 8 times,
   turned, then each 8 x 8 block read from its middle, so every pixel stays a hard square in the picture's own colours. */
const PICK_ART = ['wood', 'stone', 'iron', 'steel', 'gold', 'diamond', 'obsidian', 'ember', 'moonsteel', 'kingstone'], PICK_GRIP = [7, 16], PICK_NAT = Math.atan2(6 - 16, 15 - 7);
function pickRot(tier, step, flip) {
  const key = 'r' + tier + '|' + step + '|' + (flip ? 1 : 0); if (MN.cache[key]) return MN.cache[key];
  const im = IMG['pick/' + PICK_ART[tier]]; if (!im) return null;
  const N = 41, C = 20, U = 8, a = step / 64 * Math.PI * 2, big = mk(N * U, N * U), bx = big.getContext('2d'); bx.imageSmoothingEnabled = false;
  bx.translate((C + .5) * U, (C + .5) * U); bx.rotate(a - (flip ? Math.PI - PICK_NAT : PICK_NAT)); if (flip) bx.scale(-1, 1);
  bx.drawImage(im, -(PICK_GRIP[0] + .5) * U, -(PICK_GRIP[1] + .5) * U, im.width * U, im.height * U);
  const B = bx.getImageData(0, 0, N * U, N * U).data, c = mk(N, N), x = c.getContext('2d'), o = x.createImageData(N, N), d = o.data;
  for (let y = 0; y < N; y++) for (let X0 = 0; X0 < N; X0++) { const i = ((y * U + (U >> 1)) * N * U + X0 * U + (U >> 1)) * 4, j = (y * N + X0) * 4; if (B[i + 3] > 127) { d[j] = B[i]; d[j + 1] = B[i + 1]; d[j + 2] = B[i + 2]; d[j + 3] = 255; } }
  x.putImageData(o, 0, 0); return MN.cache[key] = c;
}
/* THE SWING (25 Nov, his ask): PixelLab drew each pickaxe's swing, 9 frames of 48 x 48 (assets/mine/picks/<name>-swing.png), the hand at
   SWING_GRIP, the blow landing straight out to the right. The frames follow the swing's own timing, are turned (without blur, like pickRot) to
   aim at the rock, and mirrored when you face left. The white streak is see-through (his note), done in the pictures. */
const SWING_GRIP = [18, 30];
function crispTurn(src, sx, sy, sw, sh, gx, gy, ang, flip, N) {   // a part of a picture turned round (gx, gy) without blur; (gx, gy) lands in the middle of an N x N canvas
  const C = N >> 1, U = 8, big = mk(N * U, N * U), bx = big.getContext('2d'); bx.imageSmoothingEnabled = false;
  bx.translate((C + .5) * U, (C + .5) * U); bx.rotate(ang); if (flip) bx.scale(-1, 1);
  bx.drawImage(src, sx, sy, sw, sh, -(gx + .5) * U, -(gy + .5) * U, sw * U, sh * U);
  const B = bx.getImageData(0, 0, N * U, N * U).data, c = mk(N, N), x = c.getContext('2d'), o = x.createImageData(N, N), d = o.data;
  for (let y = 0; y < N; y++) for (let X0 = 0; X0 < N; X0++) { const i = ((y * U + (U >> 1)) * N * U + X0 * U + (U >> 1)) * 4, j = (y * N + X0) * 4; if (B[i + 3] > 40) { d[j] = B[i]; d[j + 1] = B[i + 1]; d[j + 2] = B[i + 2]; d[j + 3] = B[i + 3] > 200 ? 255 : B[i + 3]; } }
  x.putImageData(o, 0, 0); return c;
}
function swingFrame(tier, k, aim, flip) {
  const src = IMG['pick/' + PICK_ART[tier] + '-swing']; if (!src) return null;
  const f = k < .46 ? Math.min(2, Math.floor(k / .46 * 3)) : k < HIT_AT ? 3 : k < .74 ? (k < (HIT_AT + .74) / 2 ? 4 : 5) : Math.min(8, 6 + Math.floor((k - .74) / .26 * 3)),
    st = ((Math.round(aim / (Math.PI * 2) * 32) % 32) + 32) % 32, key = 'sw' + tier + '|' + f + '|' + st + '|' + (flip ? 1 : 0);
  if (MN.cache[key]) return MN.cache[key];
  const a = st / 32 * Math.PI * 2; return MN.cache[key] = crispTurn(src, f * 48, 0, 48, 48, SWING_GRIP[0], SWING_GRIP[1], flip ? -a : a, flip, 65);
}
function pickSprite(tier, step) {
  const key = 'p' + tier + '|' + step; if (MN.cache[key]) return MN.cache[key];
  const N = 41, C = 20, c = mk(N, N), x = c.getContext('2d'), a = step / 64 * Math.PI * 2, ux = Math.cos(a), uy = Math.sin(a), px = -uy, py = ux, P = (col, fx, fy) => { x.fillStyle = col; x.fillRect(Math.round(C + fx), Math.round(C + fy), 1, 1); };
  for (let s = -3; s <= 13; s += .5) { P('#8a5a2b', ux * s + px * .5, uy * s + py * .5); P('#b98343', ux * s - px * .5, uy * s - py * .5); }
  const [dk, lt] = PICK_COL[tier];
  for (let s = -7; s <= 7; s += .4) { const back = s * s * .07; for (const [o, col] of [[0, dk], [1, lt], [1.9, dk]]) P(Math.abs(s) > 6.2 ? lt : col, ux * (12.5 + o - back) + px * s, uy * (12.5 + o - back) + py * s); }
  const d = x.getImageData(0, 0, N, N), p = d.data, A = (X0, Y0) => X0 >= 0 && Y0 >= 0 && X0 < N && Y0 < N && p[(Y0 * N + X0) * 4 + 3] > 0 && !(p[(Y0 * N + X0) * 4] === 1 && p[(Y0 * N + X0) * 4 + 2] === 46), edge = [];
  for (let Y0 = 0; Y0 < N; Y0++) for (let X0 = 0; X0 < N; X0++) if (!A(X0, Y0) && (A(X0 + 1, Y0) || A(X0 - 1, Y0) || A(X0, Y0 + 1) || A(X0, Y0 - 1))) edge.push((Y0 * N + X0) * 4);
  for (const i of edge) { p[i] = 1; p[i + 1] = 3; p[i + 2] = 46; p[i + 3] = 255; } x.putImageData(d, 0, 0); return MN.cache[key] = c;
}
function pickIcon(tier) { const k = 'pi' + tier; if (MN.cache[k]) return MN.cache[k]; const B = window.M2_ART && M2_ART.big['pick-' + PICK_ART[tier]]; if (B) return MN.cache[k] = B.u; if (tier > 5) return MN.cache[k] = 'assets/ui/pick-' + PICK_ART[tier] + '.png?v=' + av('assets/ui/pick-' + PICK_ART[tier] + '.png');   /* (23 Dec) the button's own drawing (icons.js), a head for each tier; the world's swing art below is only the fallback */
  const A = IMG['pick/' + PICK_ART[tier]]; if (A) { const c = mk(48, 48), x = c.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(A, 0, 0, 48, 48); return MN.cache[k] = c.toDataURL(); } const s = pickSprite(tier, 56), c = mk(64, 64), x = c.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(s, 15, 3, 21, 21, 0, 0, 63, 63); return MN.cache[k] = c.toDataURL(); }
/* one swing, k = 0..1: the pick goes up and back, comes down hard, bounces off, settles. Returns how the body moves and where the pick is. */
function swingPose(m, d) {
  const [tx, ty] = d.T ? tgtPt(d.T) : airPt(m), k = stuck(d.t / SW(), d), side = tx >= m.x ? 1 : -1, hx = m.x + side * 6, hy0 = m.y - 11;
  const a1 = Math.atan2(ty - hy0, (tx - hx) * side), up = Math.min(a1 - 2.2, -1.95), rest = a1 - .9, eo = q => 1 - (1 - q) * (1 - q), ei = q => q * q * q;
  let a, lift = 0, lunge = 0;
  if (k < .46) { const q = eo(k / .46); a = rest + (up - rest) * q; lift = 2 * q; lunge = -1 * q; }
  else if (k < HIT_AT) { const q = ei((k - .46) / (HIT_AT - .46)); a = up + (a1 - up) * q; lift = 2 * (1 - q); lunge = -1 + 3 * q; }
  else if (k < .74) { const q = (k - HIT_AT) / (.74 - HIT_AT); a = a1 - .35 * Math.sin(q * Math.PI); lunge = 2 - q; }
  else { const q = (k - .74) / .26; a = a1 + (rest - a1) * q; lunge = 1 - q; }
  const L = Math.hypot(tx - m.x, ty + 6 - m.y) || 1, ox = (tx - m.x) / L * lunge, oy = (ty + 6 - m.y) / L * lunge * .6;
  if (side < 0) a = Math.PI - a;
  const face = Math.abs(ty - (m.y - 6)) > Math.abs(tx - m.x) ? (ty < m.y - 6 ? 'back' : 'front') : (side > 0 ? 'right' : 'left');   // which way the body faces for its own swing (up, down or sideways)
  return {a, lift, ox, oy, hx: hx + ox, hy: hy0 + oy - lift, side, k, aim: a1, face};
}

/* ---------- every frame ---------- */
MNH.frame = (m, people, dt, t, H, img) => {
  const M = MN; climbTick(dt); if (M.dirty) { mineBake(); hallGrid(MNH); }
  const d = DIG.on, sw = d ? swingPose(m, d) : null, sh = M.shake > 0 ? M.shake * 14 : 0, shx = sh ? Math.round(Math.sin(t * .09) * sh) : 0, shy = sh ? Math.round(Math.cos(t * .11) * sh * .6) : 0;
  const tp = $('#townHud #hallBar'), br = tp && tp.getBoundingClientRect(), cr = cv.getBoundingClientRect();
  view(M.bg, m.x + shx, m.y - 8 + shy, 190, {hi: true, void: '#07060f', loose: br && br.height ? clamp((br.top - cr.top + 6) / cr.height, .6, 1) : .85});
  if (M.wait3 && !LIFT.ride) { lx.fillStyle = '#07060f'; lx.fillRect(0, 0, cam.lw, cam.lh); return new Map(); }   // the 3D level is not there yet: the loader is over this
  /* (25 Nov, his ask) an outfit with its own swing (mine<tier>_right_<n>, PixelLab) swings the pickaxe itself: no separate pickaxe drawn over it */
  const swingStep = k => k < .46 ? (k < .23 ? 1 : 2) : k < HIT_AT ? 3 : k < .74 ? (k < (HIT_AT + .74) / 2 ? 4 : 5) : Math.min(8, 6 + Math.floor((k - .74) / .26 * 3));
  let own = false;
  const mine = people.filter(p => p.e === m).map(p => { if (CLB.on) return {...p, x: m.x, y: m.y, dir: m.dir, walk: m.walk}; if (!sw) return p; const S0 = SP[p.name], has = d => S0 && S0.poses && S0.poses[`mine${GOLD.pick}_${d}_0`], sd = has(sw.face) ? sw.face : sw.side > 0 ? 'right' : 'left';
    if (window.ANIM && ANIM.sync(m, 'pick', sw.k, {tier: GOLD.pick, ms: SW() * 1000})) { own = true; return {...p, dir: sw.face}; }   // (31 Dec 2026) anim.js: your own body swings it, all four ways
    if (has(sd)) { own = true; return {...p, dir: sd, pose: 'mine', tier: GOLD.pick, step: swingStep(sw.k), walk: false}; }
    return {...p, x: p.x + sw.ox, y: p.y + sw.oy, lift: (p.lift || 0) + sw.lift, walk: false}; });   // every level is your own cave: only you are in it
  const objs = M.wobj.map(o => { const dm = o.i != null && M.wdmg.get(o.i); return dm && dm.shake > 0 ? {...o, x: o.x + Math.round(Math.sin(dm.shake * 70) * 1.2)} : o; });
  for (const r of M.rocks) { const im = rockSprite(rockRow(r), r.a, r.flash > 0); if (!im) continue; const cx = r.gx * CS + 8, cy = r.gy * CS + 11, sx = r.shake > 0 ? Math.round(Math.sin(r.shake * 70) * 1.4) : 0, up = r.born > 0 ? Math.round(r.born * 12) : 0;
    objs.push({img: im, x: cx - im.width / 2 + sx, y: cy - im.gy + up, base: r.gy * CS + 13, after: isCry(r.k) ? () => gemTwinkle(cx, cy, t, r) : null}); }
  crackObjs(objs, t); if (M.den) denObjs(objs, t); mineHazObjs(objs, t); if (M.deep && window.MDEEP) MDEEP.objs(objs, t); if (M.camp && window.MGEAR) MGEAR.door(objs, t); if (window.HOARD) HOARD.draw(objs, t); liftObjs(objs, dt);
  const hits = drawScene((LIFT.ride || (M.inv > 0 && Math.floor(t / 80) % 2 && !(window.ANIM && ANIM.busy(m, 'hurt'))) ? [] : mine).concat(M.den ? denPeople(m, t) : []), null, M.bg, objs); if (M.den || PIP.talk) pipBubble(hits);   // just hurt: you blink
  const sf = sw && !own && swingFrame(GOLD.pick, sw.k, sw.aim, sw.side < 0); if (own) {} else if (sf) lx.drawImage(sf, X(sw.hx) - 32, Y(sw.hy) - 32);
  else if (sw) { const st = ((Math.round(sw.a / (Math.PI * 2) * 64) % 64) + 64) % 64, im = pickRot(GOLD.pick, st, sw.side < 0) || pickSprite(GOLD.pick, st); lx.drawImage(im, X(sw.hx) - 20, Y(sw.hy) - 20);
    if (sw.k > .5 && sw.k < HIT_AT + .04) { lx.fillStyle = 'rgba(255,255,255,.7)'; for (let i = 1; i <= 3; i++) { const a = sw.a - sw.side * i * .22; lx.fillRect(X(sw.hx + Math.cos(a) * 14), Y(sw.hy + Math.sin(a) * 14), 1, 1); } } }   // a streak behind the head on the way down
  if (in3()) glints(t); mineFx(dt, m); if (M.deep && window.MDEEP) MDEEP.fx(dt, t); wlFx(dt, m.loc); drawPuffs(dt); mineAmb(dt, t, m);
  const LK = mLook(), L = [[m.x, m.y - 14, 52, LK.me, .13, 1]];   // the light changes colour with the depth
  for (const i of M.lamps) if (M.cell[i]) L.push([(i % MGW) * CS + 8, ((i / MGW) | 0) * CS + 4, 38, LK.lt, .24, i]);
  for (const r of M.rocks) if (isCry(r.k)) L.push([r.gx * CS + 8, r.gy * CS + 2, 26, CRY_GLOW[r.k], .3, r.gx * 31 + r.gy]);
  if (M.deep && window.MDEEP) MDEEP.glow(L, t); mineGlow(L, t); lights(L, t); mineDark(); liftOver(t);
  return hits;
};
function gemTwinkle(cx, cy, t, r) { const k = Math.floor(t / 140 + r.gx * 3) % 9; if (k > 2) return; const px = X(cx + [-5, 4, 0][k]), py = Y(cy - [9, 11, 17][k]); lx.fillStyle = '#fff'; lx.fillRect(px - 1, py, 3, 1); lx.fillRect(px, py - 1, 1, 3); }
/* in the 3D world a square of the mine is twice as wide (w3more.js): in3 = is it drawn that way now; M3at = what is drawn next stands on the floor there */
const in3 = () => !!(window.W3D && W3D.big && W3D.big(MINE)), M3at = (x, y) => { if (window.W3D && W3D.on) W3D.at(x, y, 16); };
/* THE SHINE (23 Dec 2026, his ask: "make the gold have a subtle glimmer and the crystals have sparkles coming from it"), in the 3D mine: now and then a small star on the gold,
   and out of the crystals bright flashes and little motes that float up. No clock of its own: everything comes out of the time and the spot. */
const gh = (a, b, c) => { const v = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453; return v - Math.floor(v); };
function glint(x, y, h, k, col, big) { if (k <= 0 || k >= 1) return; if (on3m()) { MN3.glint(x, y, h, k, col, big); return; } if (W3D.hid(x, y, h)) return; W3D.at(x, y, h); const a = Math.sin(k * Math.PI), n = Math.round(a * (big ? 3 : 1.4)), px = X(x), py = Y(y);
  if (px < 0 || py < 0 || px > cam.lw || py > cam.lh) return; lx.globalAlpha = Math.min(1, a * 1.3); lx.fillStyle = col; if (n) { lx.fillRect(px - n, py, n * 2 + 1, 1); lx.fillRect(px, py - n, 1, n * 2 + 1); } lx.fillStyle = '#fff'; lx.fillRect(px, py, 1, 1); if (big && n > 2) lx.fillRect(px - 1, py, 3, 1), lx.fillRect(px, py - 1, 1, 3); lx.globalAlpha = 1; }
function glints(t) { const M = MN, m = WL.me, near = (x, y) => Math.abs(x - m.x) < 110 && Math.abs(y - m.y) < 150;
  const gold = (x, y, h0, h1, w, id) => { for (let i = 0; i < 2; i++) { const T = t / 1000 / 3.4 + gh(id, i, 1), n = Math.floor(T), k = (T - n) / .17; if (k < 1) glint(x + (gh(id, i, n) - .5) * w, y, h0 + gh(id, n, i + 5) * (h1 - h0), k, '#ffe382'); } };
  /* the ores: a hard white glint on the obsidian, embers off the lava rock, slow blue motes off the moss */
  const ore = (x, y, k, id) => { const C = ORE_COL[k]; if (k === 'o') { const T = t / 1000 / 2.6 + gh(id, 1, 1), n = Math.floor(T), q = (T - n) / .16; if (q < 1) glint(x + (gh(id, 1, n) - .5) * 14, y, 20 + gh(id, n, 6) * 30, q, '#e6dcff', true); return; }
    for (let i = 0; i < 3; i++) { const T = t / 1000 / (k === 'l' ? 1.7 : 2.8) + i / 3 + gh(id, 3, 3), n = Math.floor(T); if (on3m()) MN3.mote(id * 4 + i + 5000, n, T - n, x + (gh(id, i, n + 9) - .5) * 16, y + 2, C[k === 'l' ? n % 2 : 1 + n % 2]); } };
  const cry = (x, y, k, id) => { const C = GEM_COL[k] || GEM_COL.d;
    for (let i = 0; i < 2; i++) { const T = t / 1000 / 1.5 + gh(id, i, 2), n = Math.floor(T), q = (T - n) / .4; if (q < 1) glint(x + (gh(id, i, n) - .5) * 11, y + 5, 21 + gh(id, n, i + 7) * 14, q, C[1], true); }
    for (let i = 0; i < 4; i++) { const T = t / 1000 / 2.2 + i / 4 + gh(id, 3, 3), n = Math.floor(T), q = T - n, h = 24 + q * 30; if (on3m()) { MN3.mote(id * 4 + i, n, q, x + (gh(id, i, n + 9) - .5) * 14, y + 4, C[1 + (n + i) % 2]); continue; } const sx = x + (gh(id, i, n + 9) - .5) * 14 + Math.sin(q * 6 + i * 2) * 1.6, sy = y + 4; if (W3D.hid(sx, sy, h)) continue; W3D.at(sx, sy, h); lx.globalAlpha = Math.sin(q * Math.PI) * .95; lx.fillStyle = C[1 + (n + i) % 2]; const z = q > .2 && q < .6 && i % 2 ? 2 : 1; lx.fillRect(X(sx), Y(sy), z, z); } lx.globalAlpha = 1; };
  for (const r of M.rocks) { const x = r.gx * CS + 8, y = r.gy * CS + 8; if (!near(x, y)) continue; const id = r.gx * 7 + r.gy * 31; if (isCry(r.k)) cry(x, y, r.k, id); else if (r.k !== 's') gold(x, y + 5.5, 20, 32, 9, id); }
  for (const i of M.veins.keys()) { const gx = i % MGW, gy = i / MGW | 0, x = gx * CS + 8, y = gy * CS + 17; if (M.cell[i] && !M.cell[i + MGW] && near(x, y)) { const k = M.veins.get(i).k; if (isOre(k)) ore(x, y, k, i); else gold(x, y, 20, 52, 14, i); } }
  if (M.den) for (const [gx, gy] of DEN_GEMS) cry(gx * CS + 8, gy * CS + 8, 'd', gx * 7 + gy * 31); }
/* THE MINE'S LOOSE THINGS, IN THREE DIMENSIONS (24 Dec 2026). Chris: "Even the small props, even the small effects". P3: p3d.js, the models: island/prgrave.js, new kinds of effect: rails, steam, gloom (island/fx3.js).
   Same spots, same sizes, same beat as the little pictures (they still draw the old flat mine): only what is there is a real thing now. */
const on3m = () => !!(window.P3 && in3() && P3.on()), hexRgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const MN3 = (() => { const RED = [[20, 2, 6], [255, 43, 43], [255, 154, 138]], seen = new Map(), dust = [], falls = new Set(); let gl = 0, last = 0;
  const near = (x, y) => { const m = WL.me; return Math.abs(x - m.x) < 100 && Math.abs(y - m.y) < 130; };
  return {near, RED,
    glint(x, y, h, k, col, big) { if (gl > 16 || !near(x, y)) return; gl++; const a = Math.sin(k * Math.PI); const n = Math.round(a * (big ? 3 : 1.6)); P3.prop(n ? 'mnglint' + n : 'mndot', x, y, h, {ns: 1, a: -W3D.now().H.yaw, tint: [...hexRgb(col), .6 - a * .45], off: [0, 3, 6]}); },
    mote(id, n, q, x, y, col) { if (q > .2 || seen.get(id) === n) return; seen.set(id, n); if (near(x, y)) P3.part(x, y, 24, {vx: (Math.random() - .5) * 5, vy: 14, vz: (Math.random() - .5) * 3, g: 0, l: 2, s: n % 2 ? 2 : 1, em: 1, c: hexRgb(col)}); },
    /* the pop spikes: out of their holes on the beat of popState, down again in a blink */
    pop(gx, gy, h, t) { const x = gx * CS + 8, y = gy * CS + 9; if (!near(x, y)) return; const P = Math.max(2.2, 3.4 - MN.lv * .1), u = (t / 1000 / P + h.ph) % 1, st = popState(h, t); let up = st === 2 ? 5 + 15 * Math.min(1, (u - .68) * P / .05) : st === 1 ? 5 * Math.min(1, (u - .5) * P / .12) : 20 - 20 * u * P / .13;
      if (st === 1 && u > .6) up += Math.sin(t * .09) * .7; if (up > 0) P3.prop('mnpop', x, y, up - 20, {key: gx + '.' + gy, ns: st === 2 ? 0 : 1});
      if (st === 1 && h.b3 !== 1) { h.b3 = 1; P3.burst(x, y, 1, 4, {v: 18, up: 24, c: STONE3[1].slice(0, 3).map(hexRgb), l: .35}); } if (st === 2 && h.b3 !== 2) { h.b3 = 2; P3.burst(x, y, 2, 9, {v: 42, up: 70, c: STONE3[1].slice(0, 3).map(hexRgb), l: .45}); } if (!st) h.b3 = 0; },
    ring(x, y, r, k, o) { P3.mark('gloom', x, y, r, {k, c: RED, e: [o || 1], d: [2.4, ringEdge() ? 1 : 0], reach: 3}); },
    /* what comes off the roof: the red ring closes in, grit runs down, then the stone itself */
    falls(M) { for (const f of M.falls) { const k = clamp(f.t / f.l, 0, 1); falls.add(f); this.ring(f.x, f.y + 3, (14 - 5 * k) * 2, k, 1 / .78); if (Math.random() < .25) P3.part(f.x + (Math.random() - .5) * 6, f.y + (Math.random() - .5) * 5, 60 + Math.random() * 40, {vy: -30, g: 260, l: .62, s: 1, c: hexRgb(STONE3[1][Math.random() * 3 | 0])});
        if (f.t > f.l - .26) { const q = (f.t - (f.l - .26)) / .26; P3.prop('mnstal', f.x, f.y + 1, (1 - q * q) * 150, {a: f.x, rol: .05, tint: [...hexRgb(spikeCols()[1]), .42], key: 'st' + f.x}); } }
      for (const f of falls) if (!M.falls.includes(f)) { falls.delete(f); if (f.t >= f.l) { dust.push({x: f.x, y: f.y + 1, t: 0}); P3.burst(f.x, f.y + 1, 4, 18, {v: 95, up: 90, c: [...STONE3[0], ...STONE3[1].slice(0, 2)].map(hexRgb), l: .8}); } } },
    /* the blow (hitShow), for a quarter of a second */
    blow(dt) { const B = MN.blow; if (!B) return; if (!B.lit) { B.lit = 1; for (let i = 0; i < 10 * B.big; i++) { const a = Math.atan2(-B.uy, -B.ux) + (Math.random() - .5) * 2.3, v = 70 + Math.random() * 120; P3.part(B.x, B.y, B.h, {vx: Math.cos(a) * v, vz: Math.sin(a) * v, vy: 30 + Math.random() * 110, g: 340, b: 1, l: .22 + Math.random() * .3, s: i % 3 ? 1 : 2, em: 1, c: B.hot[1 + i % 2]}); } } else B.t += dt; const t = B.t; if (t > .42) { MN.blow = null; return; } const H = W3D.now().H, f = W3D.F.mine;
      if (!H.fx.has('mnstar')) H.fx.def('mnstar', 25, 25, 25, (put, C) => { const w = C(0xffffff, 7), y = C(0xfff0b0, 7); for (let i = 0; i < 14; i++) { const a = i < 8 ? i * Math.PI / 4 : (i - 8) * Math.PI / 3 + .4, e = i < 8 ? 0 : i % 2 ? .8 : -.8, L = i < 8 ? i % 2 ? 7.5 : 12 : 7, v = [Math.cos(a) * Math.cos(e), Math.sin(a) * Math.cos(e), Math.sin(e)]; for (let q = 0; q < L; q += .5) { const r = (1 - q / L) * 2.3; for (let x = -2; x < 3; x++) for (let Y = -2; Y < 3; Y++) for (let z = -2; z < 3; z++) if (Math.hypot(x, Y, z) <= r) put(Math.round(12 + v[0] * q + x), Math.round(12 + v[1] * q + Y), Math.round(12 + v[2] * q + z), q > L * .6 ? y : w); } } }, {pv: 'mid'});
      if (t < .12) P3.prop('mnstar', B.x, B.y, B.h, {ns: 1, a: -H.yaw, rol: B.s * 1.5, s: B.big * (t < .035 ? .75 : 1.1 - (t - .035) * 7), tint: [...B.hot[1], t < .05 ? 0 : .5], off: [0, 3, 7], key: 'blow'});
      if (t < .14) P3.light(B.x, B.y + 2, B.h + 6, 38 * B.big, 0, .62 * (1 - t / .14));
      if (t > .03) P3.vol('puff', B.x, B.y + 1, B.h - 4 + t * 16, (5 + t * 15) * B.big, {k: t * 2, a: .8 - t / .5, s: B.s, c: [STONE3[0][1], STONE3[0][0], '#f2eadf'].map(hexRgb)});
      const r = B.r; if (!r || t > .24 || !f || !f.g3 || !f.g3.bits || !MN.rocks.some(q => q.gx === r.gx && q.gy === r.gy)) return;
      if (!B.ok) { B.ok = 1; try { const [Q, C3, key] = f.g3.bits(r); if (MN.blowK !== key || MN.blowH !== H) { MN.blowK = key; MN.blowH = H; H.fx.def('mnblow', 32, 31, 32, (put, C) => { for (let i = 0; i < Q.length; i++) put(Q[i] & 31, Q[i] >> 10, Q[i] >> 5 & 31, C(C3[i][0], C3[i][1])); }); } } catch (e) { B.r = null; return; } }
      const q = t / .24, e = (1 - q) * (1 - q), j = Math.sin(q * Math.PI * 2.5 + .5) * e; P3.prop('mnblow', r.gx * CS + 8, r.gy * CS + 8.5, -.5, {s: 1.03 + .13 * e, off: [B.ux * 5 * j, 0, B.uy * 5 * j], rol: -B.ux * .1 * j, pit: -B.uy * .1 * j, tint: [255, 250, 236, t < .05 ? .66 : .36 * e], ns: 1, hide: 1, key: 'blow'}); },
    /* once a picture: the bits of stone and gold go off by themselves, dust hangs for a moment */
    tick(dt, m) { gl = 0; this.blow(dt); const F = MN.fx; for (let i = F.length - 1; i >= 0; i--) { const f = F[i]; if (f.k === 'chip') { P3.part(f.x, f.y, f.z, {vx: f.vx * 1.8, vz: f.vy * 2.2, vy: f.vz * 1.15, g: 320, b: 1, l: f.l * 1.25, s: f.sz, c: hexRgb(f.col)}); F.splice(i, 1); }
        else if (f.k === 'slice') { for (let j = 0; j < 4; j++) P3.part(f.x + (Math.random() - .5) * 12, f.y, f.h + Math.random() * 20, {vx: f.vx * 1.6, vz: f.vy * 2, vy: f.vh + 30, g: 320, b: 1, l: .9, s: 2 + j % 3, c: hexRgb(STONE3[1][j])}); F.splice(i, 1); } }
      for (let i = dust.length - 1; i >= 0; i--) { const q = dust[i]; q.t += dt; if (q.t > .5) { dust.splice(i, 1); continue; } P3.vol('puff', q.x, q.y, 5 + q.t * 10, 9 + q.t * 14, {k: q.t * 1.7, a: 1 - q.t, s: q.x % 1, c: [STONE3[1][2], STONE3[1][0], STONE3[0][0]].map(hexRgb)}); } },
    fly(f, k, m) { const q = k * k, n = window.ICON3 && ICON3(f.img, 'mn' + (f.img === GOLD_ICON ? 'gold' : 'cry'), {fat: 2.6, mid: 1}); if (!n) return false; return P3.prop(n, f.x + (m.x - f.x) * q, f.y + (m.y + 1 - f.y) * q, 14 + 6 * q + Math.sin(k * Math.PI) * 22, {a: f.t * 8 + f.x, s: 1 - q * .35, tint: f.img === GOLD_ICON ? [255, 214, 94, .4] : [150, 226, 255, .4], key: 'mf' + MN.fx.indexOf(f)}); }}; })();
function mineFx(dt, m) {
  if (on3m()) MN3.tick(dt, m);
  const F = MN.fx, rk = IMG['mine/rocks'], wl = IMG['mine/walls'];
  for (let i = F.length - 1; i >= 0; i--) { const f = F[i]; f.t += dt; if (f.t < 0) continue; if (f.t > f.l) { F.splice(i, 1); continue; } const k = f.t / f.l; if (f.k === 'fly' && on3m() && MN3.fly(f, k, m)) continue; if (f.k === 'fly') W3at(m.x, m.y); else M3at(f.x, f.y);
    if (f.k === 'chip') { f.vz -= 320 * dt; f.z += f.vz * dt; f.x += f.vx * dt; f.y += f.vy * dt; if (f.z < 0) { f.z = 0; f.vz *= -.35; f.vx *= .5; f.vy *= .5; } lx.globalAlpha = k > .7 ? 1 - (k - .7) / .3 : 1; lx.fillStyle = f.col; lx.fillRect(X(f.x), Y(f.y - f.z), f.sz, f.sz); lx.globalAlpha = 1; }
    else if (f.k === 'slice') { f.vh -= 300 * dt; f.h += f.vh * dt; if (f.h < 0) { f.h = 0; f.vh *= -.3; f.vx *= .6; f.vy *= .6; f.va *= .5; } f.x += f.vx * dt; f.y += f.vy * dt; f.a += f.va * dt;
      const S0 = f.rock ? RS : WS, im = f.rock ? rk : wl; if (!im) continue; lx.save(); lx.globalAlpha = k > .6 ? 1 - (k - .6) / .4 : 1; lx.translate(X(f.x), Y(f.y - f.h)); lx.scale(1, f.rock ? R_SQ : .8); lx.rotate(f.a); const sc = 1 - k * .35; lx.scale(sc, sc);
      lx.drawImage(im, f.z * S0, f.row * S0, S0, S0, -S0 / 2, -S0 / 2, S0, S0); lx.restore(); }
    else if (f.k === 'fly') { const q = k * k, x = f.x + (m.x - f.x) * q, y = f.y + (m.y - 30 - f.y) * q - Math.sin(k * Math.PI) * 16; lx.drawImage(f.img, X(x) - 4, Y(y) - 4); } }
}
/* (23 Dec 2026) while the mine is busy (a level being built, the elevator, a ladder, a fall) the stick does nothing: nobody walks on a level that is not there yet */
{ const fr = scenes.town.frame; scenes.town.frame = function (dt, t) { digTick(dt); const m = WL.me, jm = JOY.m, still = !!m && m.loc === MINE && MN.busy; if (still) JOY.m = 0; try { return fr.call(this, dt, t); } finally { if (still) JOY.m = jm; } }; }
setInterval(() => { goldChip(); if ($('#smithModal').classList.contains('on')) smithUI(); }, 1000);

/* ================= DEEPER AND DARKER (25 Nov 2026, his ask): "multiple levels available per pickaxe tier ... as it gets closer to the
   lower levels things start to get a bit freaky, scary and dangerous ... lava, spike rocks ... risk to the lower levels, but it gives
   greater reward ... mysterious colours and wall textures as it gets deeper. lights can turn blue, purple, red" =================
   12 LEVELS, two to a pickaxe (mNeed). Every pair has its own stone, wall texture and light (tools/make_mine.py, MLOOK).
   DANGER (HZ = the level each thing starts on), all of it on this phone only, laid out when a level is dug (mineHaz):
     - spike rocks: stand in the floor, hurt when you walk into them
     - pop spikes: come up out of holes on a beat: holes, then the tips show (the warning), then up
     - lava: glowing pools, hurt when you step in
     - falling rock: a shadow grows on the floor near you, then a stalactite lands on it
   Nothing dangerous is ever within 2 cells of a ladder or the way in, and spike rocks and lava never cut any floor off (ok() in mineHaz).
   A tapped walk goes round them (mineGridHaz); the joystick can walk into them.
   3 HEARTS (MR.hearts), full again every time you walk in. A hit: a heart, a knock back, a red flash, a blink while nothing can hurt you.
   None left: you pass out, wake up outside the mine, and the server takes a fifth of the gold chunks you carry (op mfall: it decides how
   much; never crystals, never coins). No words about any of it on the screen (his rule): the hearts sit beside the LEVEL line. */
const MLOOK = [   // one per pair of levels: the lamps' light, your own light, the lamp's flame
  {lt: '255,190,110', me: '255,206,140', fl: ['#ffd25e', '#fff6cf', '#e8b13a']},   // 1-2 warm
  {lt: '236,214,170', me: '236,220,190', fl: ['#f4e0a0', '#fffdf0', '#c8a860']},   // 3-4 pale
  {lt: '96,170,255', me: '170,205,255', fl: ['#6ec0ff', '#e6f6ff', '#3a86e0']},    // 5-6 blue
  {lt: '186,110,255', me: '205,170,255', fl: ['#c88cff', '#f4e4ff', '#8a4ee0']},   // 7-8 purple
  {lt: '255,92,52', me: '255,170,140', fl: ['#ff7a3c', '#ffe0a8', '#d83a20']},     // 9-10 red
  {lt: '255,40,48', me: '255,140,130', fl: ['#ff4040', '#ffc0b0', '#b01828']},      // 11-12 blood red
  {lt: '200,214,110', me: '226,232,170', fl: ['#e0e070', '#fbffd8', '#98a03a']},   // 13-14 sick yellow (13 and on: only in 3D)
  {lt: '110,236,180', me: '180,240,214', fl: ['#7af0c0', '#eafff6', '#3a9c78']},   // 15-16 pale green
  {lt: '255,96,120', me: '255,180,186', fl: ['#ff7088', '#ffe0e0', '#b82a48']},    // 17-18 flesh
  {lt: '190,210,255', me: '206,220,255', fl: ['#cfe0ff', '#ffffff', '#7f98c8']}];  // 19-20 cold white
const mLook = () => MLOOK[(in3() && !MN.den ? MN.lv - 1 : mArt() - 1) >> 1];
function lampSprite() { const th = (mArt() - 1) >> 1, key = 'lamp' + th; if (MN.cache[key]) return MN.cache[key]; const f = MLOOK[th].fl;
  return MN.cache[key] = pxIcon(['..KKK..', '.KwwwK.', '.KKKKK.', 'KYWWYYK', 'KYWWYYK', 'KYYYYgK', '.KKKKK.', '..KKK..'], {K: '#1a1430', w: '#8a5a2b', Y: f[0], W: f[1], g: f[2]}); }
const mixHex = (a, b, k) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');
const hazAt = (x, y) => x >= 0 && y >= 0 && x < MGW && y < MGH ? MN.haz.get(mci(x, y)) : undefined;
const hazStop = (x, y) => { const h = hazAt(x, y); return !!h && !h.ok && (h.k !== 'pop' || h.block); };   // ok = a stepping stone in the lava, or the ledge they lead to (keystones.js): never in the way
const lavaAt = (x, y) => { const h = hazAt(x, y); return !!h && h.k === 'lava'; };

/* where the danger goes: called at the end of mineGeo, before any rock is put down (rocks never sit on it: mineFill) */
function mineHaz() {
  const M = MN, lv = M.lv, [ex, ey] = M.entry, R = n => Math.floor(Math.random() * n);
  M.haz = new Map(); M.hzc = {}; M.falls = []; M.emb = []; M.pools = []; M.fallT = 4 + Math.random() * 3; M.rumT = 12 + Math.random() * 16; M.seed = R(1e6); M.safe = null;
  if (window.MDEEP) MDEEP.clear(); if (M.deep && !M.den) { if (window.MDEEP) MDEEP.lay(); return; }   // (23 Dec 2026) 13 to 20 have dangers of their own: minedeep.js
  if (lv < HZ.spike || M.den) return;
  if (typeof emberLay === 'function') emberLay();   // level 11, once Pip is mended: the pool with the hidden stones goes in first, so the rest is laid out round it (keystones.js)
  const far = (x, y) => Math.max(Math.abs(x - ex), Math.abs(y - ey)) > 2 && !nearCrack(x, y, 2) && !nearLift(x, y) && !(M.shaft && Math.max(Math.abs(x - M.shaft[0]), Math.abs(y - M.shaft[1])) <= 2);
  const open = (x, y) => inCave(x, y) && !M.cell[mci(x, y)] && !M.haz.has(mci(x, y)) && far(x, y);
  const cells = []; for (let y = 3; y <= MGH - 3; y++) for (let x = 2; x <= MGW - 3; x++) if (open(x, y)) cells.push([x, y]);
  cells.sort(() => Math.random() - .5);
  const ok = () => { const d = mineFlood(ex, ey, hazStop); for (let i = 0; i < MGW * MGH; i++) if (!M.cell[i] && d[i] < 0 && !hazStop(i % MGW, (i / MGW) | 0)) return false; return true; };   // every bit of floor can still be walked to
  const put = (x, y, h) => { if (!open(x, y)) return false; const i = mci(x, y); M.haz.set(i, h); if (ok()) return true; M.haz.delete(i); return false; };
  if (lv >= HZ.lava) { const pools = lv >= 12 ? 4 : lv >= 11 ? 3 : 2, size = lv >= 11 ? 5 : lv >= 10 ? 4 : 3;
    for (let p = 0, tries = 0; p < pools && tries < 40 && cells.length; tries++) { const [sx, sy] = cells.pop(); if (!put(sx, sy, {k: 'lava'})) continue; const cur = [[sx, sy]];
      for (let n = 1, g = 0, want = size - R(2); n < want && g < 24; g++) { const [cx, cy] = cur[R(cur.length)], [a, b] = [[1, 0], [-1, 0], [0, 1], [0, -1]][R(4)]; if (put(cx + a, cy + b, {k: 'lava'})) { cur.push([cx + a, cy + b]); n++; } }
      M.pools.push([cur.reduce((s, c) => s + c[0], 0) / cur.length * CS + 8, cur.reduce((s, c) => s + c[1], 0) / cur.length * CS + 8, cur.length]); p++; } }
  for (let n = Math.min(10, lv - 1), tries = 0; n > 0 && tries < 60 && cells.length; tries++) { const [x, y] = cells.pop(); if (put(x, y, {k: 'sp', v: R(3)})) n--; }
  if (lv >= HZ.pop) { for (let n = Math.min(8, lv - 3), tries = 0; n > 0 && tries < 60 && cells.length; tries++) { const [x, y] = cells.pop(); if (!open(x, y)) continue; const ph = Math.random(); M.haz.set(mci(x, y), {k: 'pop', ph, block: false}); n--;
      const [a, b] = [[1, 0], [0, 1]][R(2)]; if (n > 0 && open(x + a, y + b)) { M.haz.set(mci(x + a, y + b), {k: 'pop', ph, block: false}); n--; } }   // two side by side on the same beat: a little gate
    for (const h of M.haz.values()) if (h.k === 'pop') { h.block = true; if (!ok()) h.block = false; } }   // block = a tapped walk can go round it; the ones in a narrow way cannot be gone round, you time them
}
/* a tapped walk never crosses spike rocks or lava (and goes round the pop spikes it can): the path grid only, the joystick is free */
function mineGridHaz() {
  const M = MN; if (!M.haz.size || !IMG['hallw/mine']) return; hallGrid(MNH); const G = MNH.g, gw = MNH.gw, n = CS / MNH.gs;
  for (const [i, h] of M.haz) { if (h.k === 'pop' && !h.block || h.k === 'slab' && h.s < 2) continue; const gx = (i % MGW) * n, gy = ((i / MGW) | 0) * n; for (let b = 0; b < n; b++) for (let a = 0; a < n; a++) G[(gy + b) * gw + gx + a] = 0; }
}
const popState = (h, t) => { const P = Math.max(2.2, 3.4 - MN.lv * .1), u = ((t / 1000 / P + h.ph) % 1); return u < .5 ? 0 : u < .68 ? 1 : 2; };   // 0 holes, 1 the tips show, 2 up

/* ---------- the dangerous things, drawn in code (straight on, like everything else) ---------- */
function spikeArt(c, list, cols, tip) { const x = c.getContext('2d'), H = c.height - 1;
  for (const [cx, h, w] of list) { for (let r = 0; r < h; r++) { const hw = Math.max(0, Math.round((r + 1) / h * w) - 1), y = H - h + r; x.fillStyle = cols[1]; x.fillRect(cx - hw, y, hw * 2 + 1, 1); if (hw > 0) { x.fillStyle = cols[2]; x.fillRect(cx - hw, y, hw, 1); x.fillStyle = cols[0]; x.fillRect(cx + hw, y, 1, 1); } }
    x.fillStyle = tip; x.fillRect(cx, H - h, 1, Math.min(2, h)); } }
function spikeCols() { const P = in3() ? [3, 2, 1].map(i => STONE3[1][i]) : MINE_COL[artLv() - 1]; return [mixHex(P[1], '#b8b0c8', .2), mixHex(P[2], '#d8d0e0', .3), mixHex(P[2], '#f0ecf8', .62)]; }   // the level's own stone, paler so it reads on the dark floor
function spikeSprite(v) {
  const key = 'sp' + MN.lv + '|' + v; if (MN.cache[key]) return MN.cache[key]; const c = mk(18, 14);
  spikeArt(c, [[[4, 7, 3], [13, 6, 3], [9, 11, 4]], [[13, 8, 3], [4, 6, 3], [8, 10, 4]], [[4, 8, 3], [14, 5, 2], [10, 11, 4]]][v], spikeCols(), '#ffffff'); navyEdge(c); return MN.cache[key] = c;
}
function popSprite(st) {
  const key = 'pop' + st; if (MN.cache[key]) return MN.cache[key]; const c = mk(18, 14), x = c.getContext('2d'), s = mk(18, 14);
  if (st) { spikeArt(s, [4, 9, 14].map(cx => [cx, st === 1 ? 3 : 10, 2]), ['#6a7088', '#a8b0c4', '#e6eaf2'], '#ffffff'); if (st === 2) navyEdge(s); }
  for (const cx of [4, 9, 14]) { x.fillStyle = '#1a1430'; x.fillRect(cx - 2, 10, 5, 4); x.fillStyle = '#8a8ca4'; x.fillRect(cx - 1, 11, 3, 1); x.fillStyle = '#07060f'; x.fillRect(cx - 1, 12, 3, 2); }   // the holes they live in
  x.drawImage(s, 0, 0); return MN.cache[key] = c;
}
function stalSprite() {
  const key = 'stal' + MN.lv; if (MN.cache[key]) return MN.cache[key]; const u = mk(11, 16); spikeArt(u, [[5, 13, 3]], spikeCols(), '#ffffff'); navyEdge(u);
  const c = mk(11, 16), x = c.getContext('2d'); x.translate(0, 16); x.scale(1, -1); x.drawImage(u, 0, 0); return MN.cache[key] = c;   // the same spike, point down
}
function lavaTile(gx, gy, fr) {   // one cell of a pool, 4 frames; the pattern runs across the cells, a dark crust where the pool ends
  const key = gx + '|' + gy + '|' + fr, C = MN.hzc; if (C[key]) return C[key];
  const c = mk(CS, CS), x = c.getContext('2d'), n = lavaAt(gx, gy - 1), s = lavaAt(gx, gy + 1), w = lavaAt(gx - 1, gy), e = lavaAt(gx + 1, gy), ph = fr / 4 * 6.283;
  for (let py = 0; py < CS; py++) for (let px = 0; px < CS; px++) { const dx = Math.min(w ? 9 : px, e ? 9 : 15 - px), dy = Math.min(n ? 9 : py, s ? 9 : 15 - py), d = Math.min(dx, dy); if (dx + dy < 2) continue;
    const X0 = gx * CS + px, Y0 = gy * CS + py, v = Math.sin(X0 * .55 + ph) + Math.sin(Y0 * .7 - ph) + Math.sin((X0 + Y0) * .33 + ph * 2);
    x.fillStyle = d === 0 ? '#2a0a12' : d === 1 ? '#a8241a' : v > 1.5 ? '#fff0a0' : v > .7 ? '#ffc23c' : v < -1.4 ? '#b8321a' : v < -.7 ? '#e85a1c' : '#ff8a22'; x.fillRect(px, py, 1, 1); }
  return C[key] = c;
}
/* on red stone (9 to 12, 17 and 18) a red ring gets a light line on its inside, or it sinks into the floor */
const ringEdge = () => in3() && !MN.den && [4, 5, 8].includes((MN.lv - 1) >> 1) ? '#ffe2d6' : null;
function fallShadow(f) {   // the warning where a rock will land: a bold red ring (2px, dark outline both sides so it reads on every floor) that tightens 14 -> 9 px as it nears,
  // a faint red fill that pulses faster as it nears, a flicker in the last moments, a small dark shadow and grit trickling down. Drawn only: the hit test (mineDanger) is a 7.5 px ellipse, the ring stays a little bigger than that (at the end the 7.5 x 5.8 hit area sits just inside the red, at the start the ring is ~2x it)
  const k = clamp(f.t / f.l, 0, 1), cx = Math.round(X(f.x)), cy = Math.round(Y(f.y)) + 3, rx = Math.round((14 - 5 * k) * (window.W3D && W3D.on ? 2 : 1)), ry = Math.round(rx * .78);   // centred where the hit test centres (your feet 3 px below the rock's spot), same 1.3 squash
  const beat = .5 + .5 * Math.sin(f.t * (10 + 11 * k)), hot = k > .8 && Math.floor(f.t * 16) % 2,
    ink = ['', 'rgba(20,2,6,.85)', hot ? '#ff9a8a' : '#ff2b2b', `rgba(255,40,40,${(.14 + .16 * beat + .12 * k).toFixed(2)})`, ringEdge() || 'rgba(20,2,6,.85)'];
  const e = (dx, dy, r) => (dx / (rx + r)) ** 2 + (dy / (ry + r)) ** 2;
  const cls = (dx, dy) => e(dx, dy, 1.5) > 1 ? 0 : e(dx, dy, .5) > 1 ? 1 : e(dx, dy, -1.5) > 1 ? 2 : e(dx, dy, -2.5) > 1 ? 4 : 3;   // 0 outside, 1 dark outline, 2 red ring, 3 fill, 4 the line inside it
  for (let y = -ry - 2; y < ry + 2; y++) { let run = 0, c0 = 0;
    for (let x = -rx - 2; x <= rx + 2; x++) { const c = x < rx + 2 ? cls(x + .5, y + .5) : 0;
      if (c !== c0) { if (c0) { lx.fillStyle = ink[c0]; lx.fillRect(cx + run, cy + y, x - run, 1); } c0 = c; run = x; } } }
  const hw = Math.round(2 + k * 3); lx.fillStyle = `rgba(4,3,10,${(.35 + k * .35).toFixed(2)})`; lx.fillRect(cx - hw, cy, hw * 2, 1); lx.fillRect(cx - hw + 1, cy - 1, hw * 2 - 2, 1); lx.fillRect(cx - hw + 1, cy + 1, hw * 2 - 2, 1);
  lx.fillStyle = '#d8d0c8'; for (let i = 0; i < 3; i++) { const q = (f.t * 2.2 + i * .37) % 1; lx.fillRect(cx - 3 + i * 3, cy - 3 - Math.round((1 - q) * 34), 1, 1); } }
const FALL_BOX = mk(68, 76);
function mineHazObjs(objs, t) {
  const M = MN; const r3 = on3m(); if (r3) MN3.falls(M); if (!M.haz.size && !M.falls.length) return; const fr = Math.floor(t / 240) % 4;
  for (const [i, h] of M.haz) { const gx = i % MGW, gy = (i / MGW) | 0;
    if (h.k === 'pit' || h.k === 'slab') continue;   // minedeep.js draws those
    if (h.k === 'lava') objs.push({img: lavaTile(gx, gy, fr), x: gx * CS, y: gy * CS, base: 0});
    else if (h.k === 'ledge') continue;
    else if (h.k === 'sp') objs.push({img: spikeSprite(h.v), x: gx * CS - 1, y: gy * CS, base: gy * CS + 12});
    else if (r3) MN3.pop(gx, gy, h, t);
    else { const st = popState(h, t); objs.push({img: popSprite(st), x: gx * CS - 1, y: gy * CS, base: st === 2 ? gy * CS + 12 : 0}); } }
  if (!r3) for (const f of M.falls) objs.push({img: FALL_BOX, w3k: f, x: f.x - 34, y: f.y - 38, base: .5, after: () => fallShadow(f)});   // (23 Dec 2026) the room it is drawn in: with a dot for a picture the 3D world cut the ring off to a square
}

/* ---------- getting hurt ---------- */
const HEART_ROWS = ['.KK.KK.', 'KRRKRRK', 'KRWRRRK', 'KRRRRRK', '.KRRRK.', '..KRK..', '...K...'];
const HEART = [pxIcon(HEART_ROWS, {K: '#1a1430', R: '#ff4a5a', W: '#ffd0d6'}), pxIcon(HEART_ROWS, {K: '#1a1430', R: '#3a2a4a', W: '#3a2a4a'}),
  pxIcon(HEART_ROWS, {K: '#1a1430', R: '#ffc93c', W: '#fff6c2'})];   // [2] gold: a chicken schnitzel from the Tavern is in you (index.html: schnOn), the next hit costs no heart
function mineHearts() { const el = $('#mineHp'), g = typeof schnOn === 'function' && schnOn(), H = heartsMax(), key = MN.hp + '/' + H + (g ? 'g' : ''); if (!el || el.dataset.n === key) return; el.dataset.n = key; el.style.display = H > 3 ? 'flex' : 'inline-flex'; el.style.marginLeft = H > 3 ? 0 : '8px'; el.style.justifyContent = 'center'; el.style.marginTop = H > 3 ? '6px' : 0;   /* (more than three: on a line of their own, clear of the coins) */ let s = ''; for (let i = 0; i < H; i++) s += iconImg(HEART[i < MN.hp ? (g ? 2 : 0) : 1], 2); el.innerHTML = s; }
const heartsMax = () => MR.hearts + (GOLD.kit.arm | 0) + (window.ORIEL && ORIEL.worn('heart') ? 1 : 0);   // (24 Dec 2026) the camp's armour: 1 or 2 more
function mineHeal() { MN.hp = heartsMax(); MN.inv = 0; MN.flash = 0; MN.out = false; }
function mineHurt(hx, hy, kind) {
  if (CLB.on || LIFT.ride) return;   // nothing hits you on a ladder or in the lift
  const M = MN, m = WL.me; if (M.inv > 0 || M.out || !m) return;
  if (!(typeof schnUsed === 'function' && schnUsed())) M.hp = Math.max(0, M.hp - 1);   // (28 Nov) a schnitzel takes this hit: no heart lost, and the hearts are red again
  M.inv = HZ.inv; M.flash = .3; M.shake = .25; sfx(kind === 'lava' ? 'mburn' : 'mhurt'); DIG.on = null; PICK.held = false; m.path = []; m.todo = null; m.walk = false;
  const off = kind === 'fall' || kind === 'bite' || kind === 'cart' && !M.safe;   // thrown off it, not back the way you came
  let dx, dy; if (!off && M.safe) { dx = M.safe[0] - m.x; dy = M.safe[1] - m.y; } else { dx = m.x - hx; dy = m.y - 3 - hy; }   // back the way you came; a falling rock throws you off it
  let L = Math.hypot(dx, dy); if (L < .5) { dx = 0; dy = 1; L = 1; } const far = off ? 12 : clamp(L + 3, 8, 22);
  m.nudge = {t: 0, vx: dx / L * far * 10, vy: dy / L * far * 10};   // wlStep slides you (never through a wall)
  mineHearts(); if (window.ANIM) ANIM.play(m, 'hurt'); if (M.hp <= 0) minePassOut();
}
function minePassOut() {   // out cold: the server takes its fifth, you wake up outside
  const M = MN; M.out = true; M.busy = true; sfx('mfall'); $('#xfade').classList.add('on');
  // not through mop(): an old server without this op must not switch the whole mine over to this phone's own rules
  const ask = Promise.resolve().then(() => (typeof LABLOCAL !== 'undefined' && LABLOCAL) || GOLD.local ? (labMine('mfall') ? srv('mfall') : mineLocal('mfall')) : srv('mfall')).catch(() => null);
  const deep = M.lv >= 15 && typeof CAMP !== 'undefined';   // (24 Dec 2026, his ask) from 15 down it is the camp's people who carry you off, if the server says so
  setTimeout(() => Promise.race([ask, new Promise(ok => setTimeout(ok, deep ? 4000 : 0))]).then(a => { const to = deep && a && a.camp ? CAMP : SOUTH; M.busy = false; WL.fading = false; wlDoor(to);
    ask.then(r => setTimeout(() => { const m = WL.me; if (r && r.lost > 0 && m && m.loc === to) headSay(m, `${goldImg(2)} <b>-${r.lost}</b>`, {t: 3, cls: 'res'}); }, 700)); }), 520);
}
function mineDanger(dt, t) {
  const M = MN, m = WL.me; if (!m || m.loc !== MINE) return;
  if (M.inv > 0) M.inv -= dt; if (M.flash > 0) M.flash -= dt;
  if (M.busy || M.out || WL.fading) return;
  if (document.querySelector('.modal.on')) { M.still = .6; return; } if (M.still > 0) M.still -= dt;   // (23 Dec 2026) nothing hurts you while you look at a panel (the creatures and carts waited already, spikes and a falling rock did not)
  const fx = m.x, fy = m.y - 3, gx = Math.floor(fx / CS), gy = Math.floor(fy / CS), h = hazAt(gx, gy);
  const D = M.deep && window.MDEEP ? MDEEP : null; if (D && D.busy()) return;   // falling down a pit
  if (!h || h.ok || h.k === 'slab') { if (!D || !D.hot(gx, gy)) M.safe = [m.x, m.y]; }   // a stepping stone is as safe as the floor: a burn throws you back onto the last one
  else { const cx = gx * CS + 8, cy = gy * CS + 8, px = fx - gx * CS, py = fy - gy * CS, b3 = h.k === 'lava' && MN.burn3 && in3() ? MN.burn3(fx, fy) : null; let hit;
    if (h.k === 'pit') hit = false; else if (h.k === 'lava' && b3 != null) hit = Math.min(b3, MN.burn3(fx, m.y)) > 2;   // (23 Dec 2026) in 3D the shore of the lava wanders: what burns is what you see, heel and toe
    else if (h.k === 'lava') hit = (px >= 3 || lavaAt(gx - 1, gy)) && (px <= 12 || lavaAt(gx + 1, gy)) && (py >= 3 || lavaAt(gx, gy - 1)) && (py <= 12 || lavaAt(gx, gy + 1));
    else hit = (h.k === 'sp' || popState(h, t) === 2 && !(M.still > 0)) && Math.abs(fx - cx) < 6 && Math.abs(fy - cy) < 5;
    if (hit) mineHurt(cx, cy, h.k); }
  for (const [i, q] of M.haz) if (q.k === 'pop') { const st = popState(q, t); if (st === 2 && q.ls !== 2 && Math.hypot((i % MGW) * CS + 8 - fx, ((i / MGW) | 0) * CS + 8 - fy) < 56) sfx('mspike'); q.ls = st; }
  if (D) D.tick(dt, t);
  if (M.lv >= HZ.fall && !M.den && !(D && !D.falls())) { M.fallT -= dt;
    if (M.fallT <= 0) { M.fallT = (D ? D.falls() : Math.max(2.5, 9 - (M.lv - HZ.fall) * 1.5)) * (.7 + Math.random() * .6);
      const a = Math.random() * 6.283, r = Math.random() * 26, x = Math.round(fx + Math.cos(a) * r), y = Math.round(fy + Math.sin(a) * r * .8), cx = Math.floor(x / CS), cy = Math.floor(y / CS);
      if (inCave(cx, cy) && isFloor(cx, cy) && !rockAt(cx, cy) && !nearLadder(cx, cy) && !nearLadder(gx, gy) && !(h && h.ok) && !(D && M.haz.has(mci(cx, cy))) && !document.querySelector('.modal.on')) { M.falls.push({x, y, t: 0, l: 1.15}); sfx('mcrack'); } } }
  for (let i = M.falls.length - 1; i >= 0; i--) { const f = M.falls[i]; f.t += dt; if (f.t < f.l) continue; M.falls.splice(i, 1); mineChips(f.x, f.y - 4, 's', 9); M.shake = .2; sfx('mbreak'); if (Math.hypot(m.x - f.x, (m.y - 3 - f.y) * 1.3) < 7.5) mineHurt(f.x, f.y, 'fall'); }
  if (M.lv >= 7 && !M.den) { M.rumT -= dt; if (M.rumT <= 0) { M.rumT = 18 + Math.random() * 22; sfx('mrumble'); M.shake = Math.max(M.shake, .3); } }   // the deep groans now and then
}
{ const fr = scenes.town.frame; scenes.town.frame = function (dt, t) { mineDanger(dt, t); return fr.call(this, dt, t); }; }

/* ---------- THE MOOD: things lying about (baked into the ground picture), eyes in the dark, drips, embers ---------- */
const SKULL = pxIcon(['.KKKKK.', 'KWWWWWK', 'KWKWKWK', 'KWWWWWK', '.KwKwK.', '..KKK..'], {K: '#1a1430', W: '#e6e0d0', w: '#b8b0a0'});
const BONE = pxIcon(['.K....K.', 'KWKKKKWK', 'KWWWWWwK', 'KWKKKKWK', '.K....K.'], {K: '#1a1430', W: '#e6e0d0', w: '#b8b0a0'});
function webSprite(flip) { const key = 'web' + flip; if (MN.cache[key]) return MN.cache[key]; const c = mk(9, 9), x = c.getContext('2d'); x.fillStyle = 'rgba(214,220,238,.5)';
  const ln = (a, b, c2, d) => { const n = Math.max(Math.abs(c2 - a), Math.abs(d - b)) || 1; for (let i = 0; i <= n; i++) x.fillRect(Math.round(a + (c2 - a) * i / n), Math.round(b + (d - b) * i / n), 1, 1); };
  if (flip) { x.translate(9, 0); x.scale(-1, 1); }
  ln(0, 0, 8, 0); ln(0, 0, 0, 8); ln(0, 0, 5, 5); for (const r of [3, 6]) { const d = Math.round(r * .62); ln(r, 0, d, d); ln(d, d, 0, r); } return MN.cache[key] = c; }
function shroomSprite(th) { const key = 'shroom' + th; if (MN.cache[key]) return MN.cache[key];
  return MN.cache[key] = pxIcon(['.CCC....', 'CWCCC...', '..S..CC.', '..S.CWCC', '......S.'], th === 2 ? {C: '#3ed8c4', W: '#d8fff6', S: '#cfe8e4'} : {C: '#c060f0', W: '#f6dcff', S: '#e0d0e8'}); }
function mineDeco(x) {   // called by mineBake with the ground picture; the same cells get the same things every time (M.seed)
  const M = MN, lv = M.lv, th = (artLv() - 1) >> 1; M.shrooms = []; M.eyes = []; M.drips = []; if (M.den) { denDeco(x); return; }
  for (let gy = 3; gy <= MGH - 3; gy++) for (let gx = 2; gx <= MGW - 3; gx++) { const i = mci(gx, gy); if (M.cell[i] || M.haz.has(i) || nearLadder(gx, gy)) continue;
    const h = hash(i * 31 + M.seed), r = h % 1000, X0 = gx * CS, Y0 = gy * CS, wN = !isFloor(gx, gy - 1), wW = !isFloor(gx - 1, gy), wE = !isFloor(gx + 1, gy);
    if (lv >= 3 && wN && (wW || wE) && r < 150 + lv * 25) x.drawImage(webSprite(wW ? 0 : 1), wW ? X0 + 5 : X0 + 2, Y0 + 1);   // a cobweb in the corner
    else if ((th === 2 || th === 3) && wN && r >= 500 && r < 580) { x.drawImage(shroomSprite(th), X0 + 3 + (h >> 10) % 4, Y0 + 3); if (M.shrooms.length < 3) M.shrooms.push([X0 + 7 + (h >> 10) % 4, Y0 + 5]); }   // glowing mushrooms at the foot of a wall
    else if (lv >= 6 && r >= 1000 - (lv - 5) * 9) { const im = (h >> 12) % 3 ? BONE : SKULL; x.drawImage(im, X0 + 3 + (h >> 14) % 4, Y0 + 5 + (h >> 16) % 4); } }
  if (lv >= 6) { const c = []; for (let gy = 3; gy <= MGH - 2; gy++) for (let gx = 1; gx <= MGW - 2; gx++) if (M.dist[mci(gx, gy)] >= 3) c.push(mci(gx, gy));   // eyes: only where the rock is deep and dark
    c.sort((a, b) => hash(a * 17 + M.seed) - hash(b * 17 + M.seed));
    for (const i of c.slice(0, lv >= 12 ? 6 : lv >= 10 ? 4 : lv >= 8 ? 3 : 2)) { const s = hash(i * 5 + M.seed); M.eyes.push({x: (i % MGW) * CS + 4 + s % 6, y: ((i / MGW) | 0) * CS - 10 - (s >> 4) % 7, s}); } }
  if (th === 2 || th === 3) { const c = []; for (let gy = 3; gy <= MGH - 4; gy++) for (let gx = 2; gx <= MGW - 3; gx++) if (M.cell[mci(gx, gy)] && isFloor(gx, gy + 1) && !isFloor(gx, gy - 1)) c.push(mci(gx, gy));
    c.sort((a, b) => hash(a * 23 + M.seed) - hash(b * 23 + M.seed)); for (const i of c.slice(0, 3)) M.drips.push({x: (i % MGW) * CS + 3 + hash(i) % 10, y: ((i / MGW) | 0) * CS + 4, s: hash(i * 3 + M.seed)}); }
}
function mineAmb(dt, t, m) {   // drawn over the cave, every frame: a handful of single pixels
  const M = MN, lv = mArt(), s = t / 1000;
  for (const e of M.eyes) { const cyc = 6 + e.s % 5, p = (s + e.s % 97) % cyc; if (p > 2.8 || (p > 1.3 && p < 1.42) || Math.hypot(m.x - e.x, m.y - 10 - e.y) < 44) continue;   // they open, blink once, close; and shut when you come near
    const small = e.s % 3 === 0; lx.fillStyle = p < .12 || p > 2.68 ? (lv >= 9 ? '#7a1c1c' : '#6a6048') : lv >= 9 ? '#ff4a3a' : lv >= 7 ? '#ecd6ff' : '#ffe9a0';
    lx.fillRect(X(e.x), Y(e.y), small ? 1 : 2, 1); lx.fillRect(X(e.x) + (small ? 2 : 4), Y(e.y), small ? 1 : 2, 1); }
  for (const d of M.drips) { const p = (s + d.s % 53) % (3.1 + d.s % 3); lx.fillStyle = lv >= 7 ? '#d2b0ff' : '#9fd4ff';
    if (p < .5) lx.fillRect(X(d.x), Y(d.y + p * p * 4 * 22), 1, 2); else if (p < .7) { const q = Math.round((p - .5) * 20); lx.fillRect(X(d.x - q), Y(d.y + 22), 1, 1); lx.fillRect(X(d.x + q), Y(d.y + 22), 1, 1); } }
  if (M.pools.length) { if (M.emb.length < 14 && Math.random() < dt * 1.6 * M.pools.length) { const P = M.pools[Math.floor(Math.random() * M.pools.length)]; const e = {x: P[0] + (Math.random() - .5) * 22, y: P[1] + (Math.random() - .5) * 10, t: 0, l: .8 + Math.random() * .7, w: Math.random() * 6}; if (on3m()) P3.part(e.x, e.y, 1, {vx: (Math.random() - .5) * 10, vy: 18 + Math.random() * 14, vz: (Math.random() - .5) * 6, g: -6, l: e.l, s: Math.random() < .3 ? 2 : 1, em: 1, c: Math.random() < .5 ? [255, 240, 160] : [255, 150, 60]}); else M.emb.push(e); }
    for (let i = M.emb.length - 1; i >= 0; i--) { const e = M.emb[i]; e.t += dt; if (e.t > e.l) { M.emb.splice(i, 1); continue; } M3at(e.x, e.y); const k = e.t / e.l; lx.fillStyle = k < .4 ? '#fff0a0' : k < .75 ? '#ffb24a' : '#c8361a'; lx.fillRect(X(e.x + Math.sin(e.t * 5 + e.w) * 2), Y(e.y - e.t * 16), 1, 1); } }   // embers off the lava
  if (!on3m()) for (const f of M.falls) if (f.t > f.l - .2) { const q = (f.t - (f.l - .2)) / .2, im = stalSprite(); M3at(f.x, f.y); lx.drawImage(im, X(f.x) - 5, Y(f.y - (1 - q) * 120) - 14); }   // the rock itself, the last moment
}
function mineGlow(L, t) {   // the lava and the mushrooms light the cave
  const M = MN; for (const [x, y, n] of M.pools) L.push([x, y, 26 + n * 4, '255,104,36', .3, x + y]);
  if (M.den) denGlow(L); if (M.lift) L.push([M.lift[0] * CS + 23, M.lift[1] * CS - 17, 30, mLook().lt, .22, 91]); const C = M.crack; if (C && M.cell[C.i]) L.push([C.gx * CS + 8, C.gy * CS + 8, C.open ? 22 : 14, '110,190,255', C.open ? .26 : .2, 80]);   // the crack's cold light
  const c = mArt() >= 7 ? '200,110,255' : '70,230,205'; for (const [x, y] of M.shrooms) L.push([x, y, 14, c, .26, x * 3 + y]);
}
function mineDark() { const M = MN; if (window.W3D && W3D.on) W3D.whole(); vignette(M.den ? .44 : Math.min(.74, .3 + .038 * M.lv)); if (M.flash > 0) { lx.fillStyle = `rgba(255,36,36,${Math.min(.34, M.flash * 1.2).toFixed(2)})`; lx.fillRect(0, 0, cam.lw, cam.lh); } }
SFX.mhurt = () => { tone(220, .12, {type: 'square', vol: .1, to: 90}); tone(140, .18, {type: 'triangle', vol: .14, to: 60, at: .02}); hiss(.08, {vol: .08, bp: 1800}); };
SFX.mburn = () => { hiss(.35, {vol: .12, hp: 3000}); tone(200, .14, {type: 'square', vol: .09, to: 80}); };
SFX.mfall = () => { tone(300, .5, {type: 'triangle', vol: .14, to: 50}); tone(150, .6, {type: 'sine', vol: .1, to: 40, at: .1}); };
SFX.mcrack = () => { tone(900, .03, {type: 'square', vol: .04, to: 500}); hiss(.12, {vol: .05, bp: 2200, at: .02}); };
SFX.mrumble = () => { hiss(1.1, {vol: .13, lp: 160}); tone(48, .9, {type: 'sine', vol: .12, to: 36}); };
SFX.mspike = () => { tone(2600, .03, {type: 'square', vol: .03, to: 1800}); };

/* ================= THE GLIMMERKIN (25 Nov 2026, his secret hunt), BATCH 1: finding Pip =================
   On level 12 one wall always has a thin blue CRACK. Any pickaxe breaks it open (MR.crackHits swings); the server remembers (op qcrack),
   so it is an open hole on every later visit. Through it: THE DEN (MN.den), a fixed map on the same grid as a level (DEN_SPANS), drawn in
   the cold teal stone: a quiet tunnel (no danger of any kind, nothing to dig), an iron cage with two bars bent apart, and Pip's round room.
   PIP (assets/final/pip/front|right|back|left.png, like the mechanic) talks in a speech bubble over his head, a line at a time: tap, or
   press the pickaxe button, for the next one. After his first talk the server hands over the MOON SNIPS (op qpip).
   QUEST.s = the step, kept by the server on the wallet (w.q.s, functions/quest.js has the table). Nothing on the screen tracks it (his rule). */
const QUEST = {s: 0};
const questKeys = q => { for (const k of ['moon', 'fang', 'hc', 'hearth', 'ember']) QUEST[k] = q && q[k] ? 1 : 0; };   // batch 3: the Keystones you hold (hc = the Hearth stone, still cracked), beside the step
{ const _wa = walletApply; walletApply = function (w) { _wa(w); if (!GOLD.local) { QUEST.s = (w && w.q && w.q.s) | 0; questKeys(w && w.q); QUEST.mt = w && w.q && w.q.mt || null; } labPlaque(); }; }
function labPlaque() { if (typeof LABLOCAL !== 'undefined' && LABLOCAL && LABM.q && LABM.q.s >= 7) { WALLET.dec = WALLET.dec || {}; if (!WALLET.dec.keystoneplaque) WALLET.dec.keystoneplaque = 1; } }   // the lab only: the plaque the lab's own King gave is kept with the lab's hunt
questKeys(null); if (typeof LABLOCAL !== 'undefined' && LABLOCAL && LABM.q) { QUEST.s = LABM.q.s | 0; questKeys(LABM.q); QUEST.mt = LABM.q.mt || null; labPlaque(); }
// not through mop(): an old server without these ops must not switch the whole mine over to this phone's own rules
const qop = (op, d) => Promise.resolve().then(() => labMine(op) ? srv(op, d) : (typeof LABLOCAL !== 'undefined' && LABLOCAL) || GOLD.local ? mineLocal(op, d) : srv(op, d)).then(r => { if (r && r.mt) QUEST.mt = r.mt; if (r && r.s != null) QUEST.s = Math.max(QUEST.s, r.s | 0); if (r && r.k) questKeys(r.k); return r; });
const mArt = () => MN.den ? 6 : artLv();   // the stone a place is drawn in: the den is cold teal, not level 12's black rock

/* ---------- the crack, on level 12 ---------- */
const crackAt = i => !!MN.crack && MN.crack.i === i, crackShut = i => crackAt(i) && !MN.crack.open;
// (8 Dec 2026) where the crack goes is part of the level's layout now: functions/minegen.js geo (it was crackPick here)
const nearCrack = (x, y, r) => !!MN.crack && Math.max(Math.abs(x - MN.crack.gx), Math.abs(y - MN.crack.gy - 1)) <= r;   // the floor in front of it
function crackSprite(open, fr) {
  const key = 'crack' + (open ? 'o' : fr); if (MN.cache[key]) return MN.cache[key]; const c = mk(16, 22), x = c.getContext('2d'), P = (col, a, b, w, h) => { x.fillStyle = col; x.fillRect(a, b, w || 1, h || 1); };
  if (open) { for (let r = 0; r < 19; r++) { const hw = r < 5 ? 2 + r : 6; P('#01032e', 8 - hw - 1, 3 + r, hw * 2 + 2, 1); P(r > 15 ? '#123a6e' : r > 12 ? '#0c2148' : '#07060f', 8 - hw, 3 + r, hw * 2, 1); }
    P('#01032e', 5, 2, 6, 1); P('#2c607a', 1, 20, 3, 2); P('#468498', 12, 20, 3, 2); P('#1e425c', 4, 21, 2, 1); }   // the hole, a cold light low inside it, two bits of rubble
  else { const xs = [8, 8, 7, 7, 8, 9, 9, 8, 7, 7, 8, 8, 9, 8, 8, 7]; xs.forEach((cx, r) => { P('#01032e', cx - 1, 3 + r, 3, 1); });
    xs.forEach((cx, r) => P(fr && r % 5 === 2 ? '#e8f8ff' : r < 2 || r > 13 ? '#3a86e0' : '#8fd6ff', cx, 3 + r)); P('#01032e', 9, 7, 2, 1); P('#3a86e0', 10, 7); P('#01032e', 5, 12, 2, 1); P('#3a86e0', 5, 12); }   // a thin split with light behind it
  return MN.cache[key] = c;
}
function crackBreak(T) {   // the last swing: the wall falls in, the server is told
  const M = MN, C = M.crack, [tx, ty] = tgtPt(T), row = wallRow(T.w); DIG.on = null; M.shake = .3; sfx('mbreak'); mineChips(tx, ty, 'w', 16); puffAt(tx, ty + 4, 14);
  for (let z = 0; z < 12; z += 2) M.fx.push({k: 'slice', row, z, x: C.gx * CS + 8, y: C.gy * CS + 10, h: z, vx: (Math.random() - .5) * 46, vy: 8 + Math.random() * 22, vh: 10 + Math.random() * 50, a: 0, va: (Math.random() - .5) * 3, t: 0, l: .4 + Math.random() * .25});
  C.open = true; M.wdmg.delete(C.i); M.dirty = true; DIG.ask = true; sfx('rare');
  qop('qcrack').then(() => { DIG.ask = false; }, e => { DIG.ask = false; C.open = false; M.dirty = true; wlSay(e.message, 'bad'); });
}
function crackObjs(objs, t) { const C = MN.crack; if (!C || !MN.cell[C.i]) return;
  objs.push({img: crackSprite(C.open, Math.floor(t / 420) % 3 === 0 ? 1 : 0), x: C.gx * CS, y: C.gy * CS - 6, base: C.gy * CS + CS + .1}); }

/* ---------- the den: the tunnel, the cage, Pip's room ---------- */
const DEN_SPANS = {3: [15, 17], 4: [13, 19], 5: [13, 19], 6: [13, 19], 7: [14, 18], 8: [15, 17], 9: [15, 17], 10: [7, 16], 11: [7, 8], 12: [3, 8], 13: [3, 4], 14: [3, 3], 15: [3, 3], 16: [3, 3]};   // row: the first and last open cell
const DEN_LIFT = [12, 9];   // (26 Nov) the elevator's nook in the tunnel wall, just short of the bars
const DEN_CAGE = [15, 8], PIP_AT = [264, 76], PIP_STAND = [264, 120], DEN_GEMS = [[13, 4, 3], [19, 6, 9], [17, 3, 14]], DEN_PUDDLE = [226, 104];
const DEN_SHROOMS = [[52, 211], [98, 195], [134, 178], [170, 163], [214, 164], [246, 150], [298, 118]];
function denGeo() {
  const M = MN; M.lv = MR.pipLv; M.deep = null; M.clr = null; M.cell.fill(1); M.rocks = []; M.veins = new Map(); M.wdmg = new Map(); M.lamps = []; M.keep = new Set(); M.fx = []; M.shaft = null; M.crack = null; DIG.on = null;
  for (const y in DEN_SPANS) for (let x = DEN_SPANS[y][0]; x <= DEN_SPANS[y][1]; x++) M.cell[mci(x, +y)] = 0;
  M.den = true; M.entry = [3, MGH - 3]; M.lift = DEN_LIFT.slice(); mineHaz(); M.dirty = true;
}
function denGo() {   // through the hole
  const m = WL.me; if (MN.busy || WL.fading || !m) return; MN.busy = true; WL.fading = true; DIG.on = null; sfx('door'); $('#xfade').classList.add('on');
  setTimeout(() => { MN.den = true; denGeo(); mineBake(); m.path = []; m.todo = null; m.walk = false; const sp = mineSpawn(); m.x = sp[0]; m.y = sp[1]; m.dir = sp[2]; netMove(); WL.fading = false; mineShown().then(() => { MN.busy = false; $('#xfade').classList.remove('on'); }); }, 260);
}
function denLeave() {   // back out to level 12, in front of the hole
  const m = WL.me; if (MN.busy || WL.fading || !m) return; MN.busy = true; WL.fading = true; pipHush(); sfx('door'); $('#xfade').classList.add('on');
  setTimeout(() => { mineGeo(MR.pipLv); mineFill(''); mineBake(); m.path = []; m.todo = null; m.walk = false; const C = MN.crack, sp = C ? [C.gx * CS + 8, (C.gy + 1) * CS + 9, 'front'] : mineSpawn();
    m.x = sp[0]; m.y = sp[1]; m.dir = sp[2]; netMove(); WL.fading = false; mineStock(MR.pipLv); }, 260);
}
function barsSprite() {   // straight on: a rail, twelve iron bars, the two in the middle bent apart at the foot
  const key = 'bars'; if (MN.cache[key]) return MN.cache[key]; const c = mk(50, 30), x = c.getContext('2d'), P = (col, a, b, w, h) => { x.fillStyle = col; x.fillRect(a, b, w || 1, h || 1); };
  for (let i = 0; i < 12; i++) { const bx = 2 + i * 4, L = i === 5, R = i === 6;
    for (let y = 3; y < 29; y++) { const k = y - 15, off = (L || R) && k > 0 ? Math.min(3, Math.round(k * .45)) * (L ? -1 : 1) : 0; if ((L || R) && y > 25) continue; P('#4a5068', bx + off, y, 2, 1); P('#8e98b0', bx + off, y); } }
  P('#4a5068', 1, 1, 48, 3); P('#8e98b0', 1, 1, 48, 1); P('#2c3044', 1, 3, 48, 1); P('#4a5068', 1, 27, 18, 2); P('#4a5068', 31, 27, 18, 2); P('#8e98b0', 1, 27, 18, 1); P('#8e98b0', 31, 27, 18, 1);
  navyEdge(c); return MN.cache[key] = c;
}
const SHARD = pxIcon(['..K..', '.KWK.', '.KCK.', 'KWCDK', 'KCCDK', 'KCDDK', '.KKK.'], {K: '#1a1430', W: '#ffffff', C: '#8fe6ff', D: '#3d9fe0'});
function denDeco(x) {   // baked into the den's ground: mushrooms, little crystals, his nest, the puddle, the red of level 12 at the way out
  const M = MN; for (const [a, b] of DEN_SHROOMS) x.drawImage(shroomSprite(2), a - 4, b - 2); M.shrooms = DEN_SHROOMS.slice(0, 7);
  for (const [a, b] of [[84, 200], [150, 168], [270, 150], [228, 72], [300, 74]]) x.drawImage(SHARD, a, b);
  const E = (cx, cy, rx, ry, col) => { x.fillStyle = col; for (let dy = -ry; dy <= ry; dy++) { const w = Math.round(rx * Math.sqrt(1 - (dy / (ry + .5)) ** 2)); x.fillRect(cx - w, cy + dy, w * 2, 1); } };
  E(PIP_AT[0], PIP_AT[1] - 1, 15, 7, '#1a1430'); E(PIP_AT[0], PIP_AT[1] - 1, 14, 6, '#6b5a34'); E(PIP_AT[0], PIP_AT[1] - 2, 11, 4, '#3f6a3c'); E(PIP_AT[0], PIP_AT[1] - 2, 8, 3, '#578a4a');   // the nest: twigs round a bed of moss
  for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283; x.fillStyle = i % 2 ? '#8a7444' : '#4a3d22'; x.fillRect(Math.round(PIP_AT[0] + Math.cos(a) * 13), Math.round(PIP_AT[1] - 1 + Math.sin(a) * 5.5), 2, 1); }
  E(DEN_PUDDLE[0], DEN_PUDDLE[1], 8, 3, '#0e2a5c'); E(DEN_PUDDLE[0], DEN_PUDDLE[1], 7, 2, '#1f58a8'); x.fillStyle = '#7fc4ff'; x.fillRect(DEN_PUDDLE[0] - 4, DEN_PUDDLE[1] - 1, 3, 1);
  M.drips.push({x: DEN_PUDDLE[0], y: DEN_PUDDLE[1] - 22, s: 7});
  const X0 = M.entry[0] * CS; for (let i = 0; i < 20; i++) { x.fillStyle = `rgba(255,96,40,${(.02 + i * .011).toFixed(3)})`; x.fillRect(X0, MGH * CS - 20 + i, CS, 1); }
}
function denMask(mx) {   // what you cannot walk through: the bars either side of the gap, the crystals, Pip on his nest
  const [cx, cy] = DEN_CAGE; mx.fillRect(cx * CS, cy * CS + 2, CS + 3, CS - 4); mx.fillRect(cx * CS + 2 * CS - 3, cy * CS + 2, CS + 3, CS - 4);
  for (const [gx, gy] of DEN_GEMS) mx.fillRect(gx * CS, gy * CS + 2, CS, CS - 2); mx.fillRect(PIP_AT[0] - 13, PIP_AT[1] - 9, 26, 33);   // and the floor right under him: you stand back, so you never cover him
}
function denObjs(objs, t) {
  const [cx, cy] = DEN_CAGE, b = barsSprite(); objs.push({img: b, x: cx * CS - 1, y: cy * CS + 14 - b.height, base: cy * CS + 9});
  for (const [gx, gy, a] of DEN_GEMS) { const im = rockSprite(ART_LV * 9 + 6, a); if (!im) continue; const X0 = gx * CS + 8, Y0 = gy * CS + 11; objs.push({img: im, x: X0 - im.width / 2, y: Y0 - im.gy, base: gy * CS + 13, after: () => gemTwinkle(X0, Y0, t, {gx})}); }
}
function denGlow(L) { for (const [gx, gy] of DEN_GEMS) L.push([gx * CS + 8, gy * CS + 2, 26, CRY_GLOW.d, .3, gx * 31 + gy]);
  L.push([PIP_AT[0] + 10, PIP_AT[1] - 6, 18, '150,215,255', .22, 77], [DEN_PUDDLE[0], DEN_PUDDLE[1], 14, '90,160,255', .14, 78], [DEN_CAGE[0] * CS + 24, DEN_CAGE[1] * CS + 4, 30, '110,180,255', .1, 79]); }

/* ---------- Pip ---------- */
const PIP = {talk: null, el: null, p: null, held: false, coolT: 0};
const PIP_FIRST = ['Oh! A big one! Nobody has ever come down this far. Ever.', "I'm Pip. I slipped on the hot rocks and my leg went crack.", "There's a moss that mends bones. Moonmoss. It only grows in the Forgotten Forest.",
  'Nobody remembers the way anymore. Look where the trees forget to grow, at the edge of your town.', "Take my moon snips. Moonmoss won't let anything else cut it."];
const PIP_WAIT = ['The forest. Where the trees forget to grow. Please hurry, it hurts.'];
/* BATCH 2: you come back with the Moonmoss (QUEST.s 3). He is mended part way through these (PIP_UP: the line he gets up on), and at the end the
   server (op qheal) hands over the torn map and the Glow Bait (forest.js pipGifts). After that he only ever points you at the map. */
const PIP_HEAL = ['You came back! Is that... it is! Moonmoss!', 'Hold still, leg. This might tingle.', "Oh. Oh! It doesn't hurt. Look, look, I can hop!", "I'm not meant to tell a big one this. But you helped me. So.",
  'Four Keystones got lost up top. My King cannot open his door without them.', 'I drew where I think they fell. It tore a bit. Sorry.', 'And take my glow bait. One of them sank where your people fish. It only comes up for something shiny.'], PIP_UP = 2;
const PIP_BAIT = ['I grow glimmer bait now. Something shy in your lake loves it.'];   // (26 Nov) mended, he sells it: this line, then the little shop (baitOpen, further down)
const PIP_MAP = ['Did you look at my map? Four drawings, four stones. I will keep hopping till you are back.'];
/* (3 Dec, his ask: Pip says new things once the first quest is done) QUEST.s 5: all four Keystones; 6: the temple is open; 7: the King has thanked you.
   After that he picks one of these each visit, so he isn't the same every time. The bait shop still follows. */
const PIP_ALL4 = ['All four Keystones! I can feel them humming from here.', 'Go on. My King is waiting behind his door.'];
const PIP_OPEN = ['The door is open? Then go up! He wants to see you.'];
const PIP_DONE = [
  ['You met my King! He told everyone. Everyone!', 'The Glimmerkin sing your name now. Badly. But they sing it.'],
  ['Big one! Back again?', 'My leg is perfect now. Watch.', '...See? Hop.'],
  ['Some days I sit by the crack you broke and look up.', 'It is a long way up. You are very brave, for a big one.'],
  ['The King says the temple is warm again.', 'Warm is good. Warm is very good.'],
  ['I keep a Moonmoss leaf under my pillow now.', 'Just in case. Legs are sneaky.']];
const pipWell = () => QUEST.s >= 4 || (!!PIP.talk && PIP.talk.give === 'qheal' && PIP.talk.i >= PIP_UP);
function pipSet() { const D = (d, k = 'pip') => makeDir(IMG[k + '/' + d] || IMG[k + '/front'], false, []);   // [] = no blink painted on him: his eyes are in the picture
  if (!SP.pipw && IMG['pipw/front']) SP.pipw = {front: D('front', 'pipw'), back: D('back', 'pipw'), right: D('right', 'pipw'), left: D('left', 'pipw')};   // mended: no splint, and a smile (tools/make_forest.py; forest.js loads them)
  if (SP.pip || !IMG['pip/front']) return SP.pip; return SP.pip = {front: D('front'), back: D('back'), right: D('right'), left: D('left')}; }
function denPeople(m, t) { if (!pipSet()) return []; const dx = m.x - PIP_AT[0], dy = m.y - PIP_AT[1];
  const well = pipWell() && !!SP.pipw, T = PIP.talk, k = t % 2400, hop = well && (!T || T.i === PIP_UP) && k < 760 ? Math.round(Math.abs(Math.sin(k / 380 * Math.PI)) * 4) : 0;   // mended: two little hops, then a rest (never while his words are up, but for the line he gets up on)
  return [PIP.p = {name: well ? 'pipw' : 'pip', dir: Math.hypot(dx, dy) < 90 ? dirFrom(dx, dy) : 'front', x: PIP_AT[0], y: PIP_AT[1] - hop, sortY: PIP_AT[1], t, phase: 400, walk: false, noShadow: true}]; }
function pipTalk() { const m = WL.me, now = performance.now(); if (PIP.talk || now < PIP.coolT || !MN.den || QUEST.s < 1) return; m.path = []; m.todo = null; m.walk = false; m.dir = dirFrom(PIP_AT[0] - m.x, PIP_AT[1] - m.y);
  const s = QUEST.s; PIP.talk = {L: s >= 7 ? PIP_DONE[Math.floor(Math.random() * PIP_DONE.length)].concat(PIP_BAIT) : s === 6 ? PIP_OPEN.concat(PIP_BAIT) : s === 5 ? PIP_ALL4.concat(PIP_BAIT) : s >= 4 ? PIP_MAP.concat(PIP_BAIT) : s === 3 ? PIP_HEAL : s >= 2 ? PIP_WAIT : PIP_FIRST, i: 0, give: s === 1 ? 'qpip' : s === 3 ? 'qheal' : null, shop: s >= 4}; sfx('pip'); sayLine(PIP.talk.L[0], pipFace()); }
const pipFace = () => QUEST.s >= 4 ? 'pipw' : 'pip';
function pipNext() { const T = PIP.talk; if (!T) return; if (sayTyping()) { sayFinish(); return; }   // (26 Nov) a tap while a line is still typing finishes it; the next tap is the next line
  if (++T.i < T.L.length) { sfx('pip'); sayLine(T.L[T.i], pipFace()); return; } pipHush(); if (T.shop) baitOpen();
  if (T.give === 'qpip') qop('qpip').then(r => { if (r && r.got) itemGot('MOON SNIPS', SNIPS_ICON, '120,200,255'); }, e => wlSay(e.message, 'bad'));
  if (T.give === 'qheal') qop('qheal').then(r => { if (r && r.got && typeof pipGifts === 'function') pipGifts(); }, e => wlSay(e.message, 'bad')); }   // the torn map, then the Glow Bait (forest.js)
function pipHush() { PIP.talk = null; PIP.coolT = performance.now() + 700; sayOff(); }
function pipBubble(hits) {   // (26 Nov: his words are the night films' subtitles now, sayLine below) what is left of the bubble: walking off ends the talk
  const T = PIP.talk, m = WL.me; if (T && (!MN.den || m.loc !== MINE || Math.hypot(m.x - PIP_AT[0], m.y - PIP_AT[1]) > 58)) pipHush();
}
/* SUBTITLES (26 Nov 2026, his ask: "the night-film subtitles, not speech bubbles"): Pip and the King (temple.js) speak in the night films' own plate,
   typed out with their own tick (index.html caption()). The films' plate lives in the night screen, so the walking screen has a twin of it
   (#talkCap, the same .cap class: the same look, and the same place sideways). No name on it: the films have no style for one. */
const SAY = {el: null, txt: '', end: 0};
function sayEl() { if (SAY.el) return SAY.el; const d = document.createElement('div'); d.className = 'cap'; d.id = 'talkCap'; $('#heads').after(d);
  const st = document.createElement('style'); st.textContent = '#townHud #talkCap{bottom:calc(20% + 34px);z-index:9}#phone.land #townHud #talkCap{bottom:calc(var(--lb) + 14px)}'; document.head.appendChild(st); return SAY.el = d; }   // clear of the joystick and the bottom bar
/* who: the name of whoever says it (talkface.js): their face and their own colour go on the box. 'me' = you. Nobody = the plain box */
function sayMeFace() { try { const n = (WL.me && WL.me.skin) || PEOPLE[0].skin, d = SP[n] && SP[n].front; return d && d.frames ? {key: 'me', img: d.frames[0][0]} : null; } catch (e) { return null; } }
function sayLine(txt, who) { if (window.TALKF && TALKF.read) { const r = TALKF.read(txt); SAY.mood = r; txt = r.t; } SAY.txt = txt; SAY.free = false; SAY.end = performance.now() + (SAY.mood && TALKF.pace ? [...txt].reduce((q, c, i) => q + TALKF.pace(SAY.mood, i) * 1000, 60) : txt.length * 34 + 60); caption(sayEl(), txt, '', who === 'me' ? sayMeFace() : who); }
const sayTyping = () => !!SAY.txt && performance.now() < SAY.end;
function sayFinish() { clearInterval(capTimer); SAY.end = 0; const sp = SAY.el && (SAY.el.querySelector('.tkw') || SAY.el.firstChild); if (sp && SAY.mood && sp.className === 'tkw') TALKF.put(sp, SAY.mood, 1e9); else if (sp) sp.textContent = SAY.txt; }   // the whole sentence at once
function sayOff() { if (!SAY.txt) return; SAY.txt = ''; SAY.end = 0; clearInterval(capTimer); if (SAY.el) SAY.el.textContent = ''; }
function denTick() {   // the pickaxe button also turns his page (for thumbs on the joystick); walking off ends the talk
  const m = WL.me; if (!m || m.loc !== MINE || !MN.den) { if (PIP.talk) pipHush(); return; }
  if (PIP.talk) { if (PICK.held && !PIP.held) pipNext(); DIG.on = null; } PIP.held = PICK.held;
}
{ const fr = scenes.town.frame; scenes.town.frame = function (dt, t) { denTick(); return fr.call(this, dt, t); }; }

/* ---------- a thing handed to you: the same card as a fish you caught ---------- */
const SNIPS_ICON = pxIcon(['.....K....K.....', '....KWK..KWK....', '....KWK..KWK....', '....KWSKKSWK....', '.....KWSSWK.....', '.....KWSSWK.....', '......KWWK......', '......KBBK......', '.....KSKKSK.....', '....KSK..KSK....', '...KSK....KSK...',
  '..KSSK....KSSK..', '.KS..SK..KS..SK.', '.KS..SK..KS..SK.', '..KSSK....KSSK..', '...KK......KK...'], {K: '#1a1430', W: '#ffffff', S: '#b8c2d4', B: '#6ec8ff'});
function itemGot(name, icon, glow, next) {   // next: what happens when the card is put away (a second thing handed over)
  const tall = icon.height > 32 && icon.height <= 56 && icon.width <= 48, H = tall ? icon.height * 2 + 12 : 64;   // (26 Nov) the 3D Warden stands taller than the card: the card grows for him, so he is shown at the same double size as the flat outfits were
  const c = $('#itCv'), x = c.getContext('2d'), sc = tall ? 2 : icon.height > 32 || icon.width > 48 ? 1 : icon.height > 21 ? 2 : 3; if (c.height !== H) c.height = H; c.style.height = H * 2 + 'px'; x.clearRect(0, 0, c.width, c.height); const g = x.createRadialGradient(48, H / 2, 2, 48, H / 2, Math.min(47, 34 + (H - 64) / 2)); g.addColorStop(0, `rgba(${glow},.55)`); g.addColorStop(1, `rgba(${glow},0)`); x.fillStyle = g; x.fillRect(0, 0, 96, H);
  x.imageSmoothingEnabled = false; x.drawImage(icon, Math.round(48 - icon.width * sc / 2), Math.round(H / 2 - icon.height * sc / 2), icon.width * sc, icon.height * sc);
  itemGot.at = performance.now(); itemGot.next = next || null; $('#itName').textContent = name; document.querySelectorAll('.modal.on').forEach(q => q.classList.remove('on')); $('#itemModal').classList.add('on'); sfx('rare');
}
(() => {
  const ref = $('#beerModal'), d = document.createElement('div'); d.className = 'modal panel'; d.id = 'itemModal';
  d.innerHTML = '<div class="mhead"><b>YOU GOT</b></div><div id="itStage"><canvas id="itCv" width="96" height="64"></canvas></div><h3 id="itName"></h3><div class="row"><button class="btn go" id="itOk">OK</button></div>';
  ref.parentNode.insertBefore(d, ref); $('#itOk').onclick = () => { if (performance.now() - (itemGot.at || 0) < 350) return; d.classList.remove('on'); sfx('close'); const n = itemGot.next; itemGot.next = null; if (n) n(); if (!d.classList.contains('on')) { const v = document.createElement('div'); v.style.cssText = 'position:absolute;inset:0;z-index:99'; d.parentNode.appendChild(v); setTimeout(() => v.remove(), 350); } };
  const st = document.createElement('style'); st.textContent = '#itemModal{text-align:center;padding:12px;z-index:10}#itemModal .mhead{text-align:left}#itemModal .btn{font-size:17px;padding:8px 22px 11px}#itemModal .row{justify-content:center}'
    + '#itStage{position:relative;width:240px;max-width:100%;margin:2px auto 8px;padding:14px 0;border:3px solid #6ec8ff;border-radius:6px;background:#16233f;box-shadow:inset 0 0 0 3px #1a1430}#itCv{width:192px;height:128px;image-rendering:pixelated;display:block;margin:0 auto}'
    + '.hb.say.side::after{display:none}'
    /* (26 Nov, his note) the card wears the temple's colours, never the Christmas paper: pale moon stone round a deep night-blue face, glowing blue words */
    + '#phone #itemModal,#phone.xmas #itemModal{background:#1b2650;color:#dff3ff;border:4px solid #8fb0d8;border-image:none;border-radius:6px;box-shadow:inset 0 0 0 3px #4a6494,inset 0 -8px 0 #131b3d,0 5px 0 #0009}'
    + '#phone #itemModal .mhead b,#phone.xmas #itemModal .mhead b{color:#9fe4ff;text-shadow:0 2px 0 #0b1030}'
    + '#itemModal #itStage{border-color:#7fd8ff;background:#0f1633;box-shadow:inset 0 0 0 3px #2e3f6e,0 0 0 3px #0b1030}'
    + '#itemModal #itName{color:#eaf8ff;text-shadow:0 2px 0 #0b1030}'
    + '#phone #itemModal .btn.go{background:#3a8fd6;color:#fff;border-color:#0b1030;box-shadow:inset 0 -4px 0 #1d5a9e,0 3px 0 #0009}';
  document.head.appendChild(st);
})();
SFX.pip = () => { tone(1250, .05, {type: 'sine', vol: .06, to: 1700}); tone(1900, .06, {type: 'sine', vol: .05, to: 1500, at: .06}); };

/* ---------- sounds ---------- */
SFX.pick = () => { tone(1500, .04, {type: 'square', vol: .07, to: 900}); tone(260, .06, {type: 'triangle', vol: .12, to: 120, at: .005}); hiss(.05, {vol: .07, bp: 3000}); };
SFX.mthud = () => { tone(118, .11, {type: 'triangle', vol: .2, to: 46}); hiss(.09, {vol: .1, lp: 700}); hiss(.16, {vol: .035, bp: 1700, at: .05}); };   // (1 Jan 2027) the weight under every blow, and the grit that trickles down
SFX.mgem = () => { tone(2400, .05, {type: 'square', vol: .05, to: 1800}); tone(3200, .09, {type: 'sine', vol: .07, to: 2600, at: .01}); hiss(.04, {vol: .05, bp: 5000}); };
SFX.mbreak = () => { tone(180, .16, {type: 'triangle', vol: .16, to: 60}); hiss(.22, {vol: .14, lp: 900}); hiss(.1, {vol: .08, bp: 2600, at: .03}); tone(900, .05, {type: 'square', vol: .05, to: 400, at: .02}); };

SFX.anvil = () => { tone(1900, .05, {type: 'square', vol: .06, to: 1500}); tone(2850, .12, {type: 'sine', vol: .05, to: 2700, at: .005}); tone(240, .05, {type: 'triangle', vol: .1, to: 120}); };
SFX.quench = () => { hiss(.9, {vol: .1, hp: 2500}); hiss(.4, {vol: .08, bp: 1200, at: .05}); };

/* ---------- the pop-ups: the Blacksmith's counter, and the pickaxe wall ---------- */
(() => {
  const ref = $('#beerModal'), d = document.createElement('div'); d.className = 'modal big panel'; d.id = 'smithModal';
  d.innerHTML = `<div class="mhead"><b>BLACKSMITH</b><span class="wal">${ic('coin', 2, 'solo')}<span class="coinN">0</span></span><button class="btn" id="smithX">${ic('cross', 2, 'solo')}</button></div>
    <div id="smTabs"></div><div id="smPages"><div id="smPick" class="agrid"><div class="abds"></div><div class="adet"></div></div>
    <div id="smGold"><div id="smForge"><div id="smBoard"></div><div id="smeltPick"><button class="btn" id="smeltLess">-</button><input type="range" id="smeltN" min="1" max="1" step="1" value="1"><button class="btn" id="smeltMore">+</button></div><button class="btn go wide" id="smeltYes"></button></div>
    <div id="smSide"><div id="smMend"></div><div id="smStock"><span id="smithGold"></span><span id="smithCry"></span><span id="smithSteel"></span></div><div id="smTrade"><button class="btn" id="cryYes"></button><button class="btn" id="steelYes"></button></div></div></div></div>`;
  ref.parentNode.insertBefore(d, ref);
  const st = document.createElement('style'); st.textContent = '#smithModal .btn.wide{display:flex;width:100%;justify-content:center;align-items:center;gap:6px}#smithModal{bottom:auto}'
    + '#smeltPick{display:flex;align-items:center;gap:8px;margin-top:8px}#smeltPick .btn{flex:none;width:40px;font-size:20px;line-height:1;padding:5px 0 8px}'
    + '#smeltN{flex:1;min-width:0;height:28px;margin:0;background:none;-webkit-appearance:none;appearance:none;touch-action:none}#smeltN::-webkit-slider-runnable-track{height:8px;background:#1a1430;border-radius:0;box-shadow:inset 0 0 0 2px #1a1430,inset 0 3px 0 #3a3052}#smeltN::-moz-range-track{height:8px;background:#1a1430}'
    + '#smeltN::-webkit-slider-thumb{-webkit-appearance:none;width:16px;height:24px;margin-top:-8px;background:#ffd25e;border:3px solid #1a1430;border-radius:2px}#smeltN::-moz-range-thumb{width:12px;height:18px;background:#ffd25e;border:3px solid #1a1430;border-radius:2px}'; document.head.appendChild(st);
  $('#smeltYes').onclick = smeltGo; $('#smeltN').oninput = e => { GOLD.lots = +e.target.value | 0; smithUI(); }; $('#smeltLess').onclick = () => { GOLD.lots--; sfx('click'); smithUI(); }; $('#smeltMore').onclick = () => { GOLD.lots++; sfx('click'); smithUI(); }; $('#cryYes').onclick = cryGo; $('#steelYes').onclick = e => steelGo(e.currentTarget); $('#smithX').onclick = () => $('#smithModal').classList.remove('on');
})();

/* ---------- THE PICKAXE BUTTON (24 Nov 2026, his ask): "a button exactly like the fishing button across from the joystick that is a
   pickaxe to mine whatever the character is looking at when pressed". The same see-through pixel disc as #fishRodBtn (its CSS is copied
   rule for rule, landscape spot included), shown in the mine whenever the joystick is; grey when nothing diggable is in front of you. ---------- */
const PICK_ICON = pxIcon([
  '....KKKKKKK.....',
  '..KKSSSSSSSKK...',
  '.KSSWWSSSSSSSK..',
  'KSSKKKKKKKKSSSK.',
  'KSK....KWK..KSK.',
  'KK.....KbK...KK.',
  '.......KbK......',
  '.......KbK......',
  '.......KbK......',
  '.......KbK......',
  '.......KbK......',
  '.......KbK......',
  '.......KbK......',
  '.......KBK......',
  '.......KBK......',
  '........K.......'], {K: '#1a1430', S: '#b8c2d4', W: '#eef2fa', b: '#a8723a', B: '#7a4a2a'});
(() => {
  const b = document.createElement('button'); b.id = 'pickBtn'; b.title = 'Mine';
  b.innerHTML = `<img src="${pickIcon(0)}" alt="Mine">`; b.dataset.t = 0; $('#fishRodBtn').after(b);   /* (23 Dec) the pickaxe you own: pickBtnTick keeps its head on your tier */
  const st = document.createElement('style');
  st.textContent = '#pickBtn{position:absolute;right:22px;bottom:143px;width:84px;height:84px;z-index:8;display:none;align-items:center;justify-content:center;border:0;padding:0;background:none;touch-action:none;pointer-events:auto;cursor:pointer}'
    + '#pickBtn::before{content:"";position:absolute;inset:0;background:var(--pb) 0 0/100% 100%;image-rendering:pixelated;opacity:.72}'
    + '#pickBtn img{position:relative;width:48px;height:48px;image-rendering:pixelated}#pickBtn.on{display:flex}#pickBtn:active:not(:disabled){transform:scale(.94)}'
    + '#pickBtn:disabled{cursor:default}#pickBtn:disabled::before{filter:grayscale(1);opacity:.45}#pickBtn:disabled img{filter:grayscale(1);opacity:.4}'
    + '#phone.land #pickBtn{right:var(--abR,calc(22px + var(--sr)));bottom:var(--abB,calc(var(--lb) + 14px))!important}';
  document.head.appendChild(st);
  const up = () => { PICK.held = false; if (window.ARMS) ARMS.up(); };
  b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); try { b.setPointerCapture(e.pointerId); } catch (_) {} if (window.ARMS && ARMS.on()) { ARMS.down(); return; } PICK.held = true; if (!DIG.on) pickSwing(); });
  for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(ev, up);
  b.addEventListener('contextmenu', e => e.preventDefault());
})();
// what you are looking at: the cell in front of you, the way you face (the same cell the joystick digs when you push into it)
function pickTarget() {
  const m = WL.me; if (!m || m.loc !== MINE || MN.busy || DIG.on || m.walk) return null;
  const d = {right: [1, 0], left: [-1, 0], back: [0, -1], front: [0, 1]}[m.dir] || [0, 1];
  return tgtOf(Math.floor((m.x + d[0] * 12) / CS), Math.floor((m.y - 3 + d[1] * 10) / CS));
}
function pickBtnTick() {
  const b = $('#pickBtn'), m = WL.me; if (!b) return;
  const show = !!m && m.loc === MINE && scene === scenes.town && $('#joy').classList.contains('on') && !document.querySelector('.modal.on');
  if (show) { if (!b.style.getPropertyValue('--pb')) { const v = $('#punchBtn').style.getPropertyValue('--pb'); if (v) b.style.setProperty('--pb', v); }
    b.style.bottom = (parseFloat($('#joy').style.bottom) + 23) + 'px';   // level with the joystick, like the fishing rod button
    const t = Math.max(0, Math.min(PICK_ART.length - 1, GOLD.pick | 0)); const w = window.ARMS && ARMS.icon(), wk = w ? w.length + w.slice(-60) : String(t); if (b.dataset.t !== wk) { b.dataset.t = wk; b.firstElementChild.src = w || pickIcon(t); }   /* (31 Dec) or the sword or bow you carry (arms.js) */
    if (b.disabled) b.disabled = false; }   /* (25 Nov) always pressable: it swings at nothing when nothing is in front */
  if (b.classList.contains('on') !== show) b.classList.toggle('on', show);
}
{ const fr = scenes.town.frame; scenes.town.frame = function (dt, t) { const r = fr.call(this, dt, t); pickBtnTick(); return r; }; }
setInterval(() => { const b = $('#pickBtn'); if (b && scene !== scenes.town) b.classList.remove('on'); }, 400);   // never left showing outside the walking scene

/* (25 Nov 2026, his ask) THE PICKAXE BUTTON, HELD: press it anywhere and you swing; whatever diggable thing is in front of you when the pick
   lands takes the hit (nothing there = a swing at the air). Hold it and the swings keep coming, and you can walk while swinging. */
const PICK = {held: false};
function airPt(m) { const d = {right: [12, -6], left: [-12, -6], back: [2, -15], front: [2, 4]}[m.dir] || [2, 4]; return [m.x + d[0], m.y + d[1]]; }
function pickAim(m) {   // the diggable thing in front of you, ready to be hit (crystal needs the gold pickaxe)
  const d = {right: [1, 0], left: [-1, 0], back: [0, -1], front: [0, 1]}[m.dir] || [0, 1], [ax, ay] = airPt(m);
  let T = null, bd = 13;   // a rock close to where the pick lands counts, even if you are not lined up on its square
  for (const r of MN.rocks) { const dd = Math.hypot(r.gx * CS + 8 - ax, r.gy * CS + 6 - ay); if (dd < bd) { bd = dd; T = {r, gx: r.gx, gy: r.gy}; } }
  if (!T) T = tgtOf(Math.floor((m.x + d[0] * 12) / CS), Math.floor((m.y - 3 + d[1] * 10) / CS));
  if (!T) return null; if (T.r && !MN.rocks.includes(T.r)) return null; if (T.w != null && !MN.cell[T.w]) return null;
  const inf = tgtInfo(T); if (isCry(inf.k) && GOLD.pick < 4) { if (performance.now() - MN.said > 1500) { MN.said = performance.now(); wlSay('Only a gold pickaxe can break crystal.', 'bad'); } return null; }
  if (!inf.o.max) { inf.o.max = mHits(inf.k, MN.lv, GOLD.pick); inf.o.hp = inf.o.max; } return T;
}
function pickSwing() { const m = WL.me; if (!m || m.loc !== MINE || DIG.ask || MN.busy || DIG.on) return; DIG.on = {T: null, air: true, t: 0, hit: false, x: m.x, y: m.y, n: 0}; }

/* ================= THE MINE ELEVATOR (26 Nov 2026, his ask: "a shortcut to travel down the mines") =================
   One on every level, two squares along from where you arrive (MN.lift, laid out by mineGeo), and one in a nook of Pip's tunnel (DEN_LIFT).
   Tap it or walk into it: a panel with Surface, every level your pickaxe reaches (mNeed, the game's own rule) and, once you have met Pip
   (QUEST.s >= 2), Pip's Cave. A level is asked for with the same op as the ladders (mgo), so the server rolls it and can refuse it.
   THE ART (tools/make_lift.py, assets/mine/lift.png): a stack drawn straight on, in three layers, so the cage can move between the other two.
   THE RIDE: the cage sinks into its hole (or lifts away), the screen goes dark, the shaft runs past (the levels' own wall blocks), the LEVEL
   line counts, a rumble and creaks (Web Audio, like every other sound here); then you step out in front of the elevator down there. */
const LIFT = {ride: null, coolT: 0, W: 39, H: 70, gx: 19, gy: 55, tmp: null};   // W, H, gx, gy: a cell on the sheet, and where the middle of the ground is in it (make_lift.py)
const liftLamp = th => { const key = 'lamp' + th; if (MN.cache[key]) return MN.cache[key]; const f = MLOOK[th].fl;   // the caves' own wall lamp, in the level's light
  return MN.cache[key] = pxIcon(['..KKK..', '.KwwwK.', '.KKKKK.', 'KYWWYYK', 'KYWWYYK', 'KYYYYgK', '.KKKKK.', '..KKK..'], {K: '#1a1430', w: '#8a5a2b', Y: f[0], W: f[1], g: f[2]}); };
/* the elevator in the level's stone; dy = how far the cage has moved (down = into the hole, clipped at its lip; up = behind the wheel and the beam) */
function liftDraw(art, dy) {
  const im = IMG['mine/lift']; if (!im) return null; const still = !dy, key = 'lift' + art, W = LIFT.W, H = LIFT.H; if (still && MN.cache[key]) return MN.cache[key];
  const c = still ? mk(W, H) : (LIFT.tmp || (LIFT.tmp = mk(W, H))), x = c.getContext('2d'); x.imageSmoothingEnabled = false; x.clearRect(0, 0, W, H);
  x.drawImage(im, 0, (art - 1) * H, W, H, 0, 0, W, H);
  if (dy > 0) { x.fillStyle = '#c4a874'; x.fillRect(LIFT.gx, 26, 1, dy + 1); }                                 // the rope pays out
  x.save(); if (dy > 0) { x.beginPath(); x.rect(0, 0, W, LIFT.gy + 4); x.clip(); } x.drawImage(im, 0, 12 * H, W, H, 0, dy, W, H); x.restore();
  x.drawImage(im, W, (art - 1) * H, W, H, 0, 0, W, H); x.drawImage(liftLamp((art - 1) >> 1), 31, 27);
  navyEdge(c); return still ? (MN.cache[key] = c) : c;
}
function liftCage() {   // the cage alone, for the ride
  const key = 'liftcage'; if (MN.cache[key]) return MN.cache[key]; const im = IMG['mine/lift']; if (!im) return null; const c = mk(LIFT.W, LIFT.H), x = c.getContext('2d');
  x.drawImage(im, 0, 12 * LIFT.H, LIFT.W, LIFT.H, 0, 0, LIFT.W, LIFT.H); navyEdge(c); return MN.cache[key] = c;
}
function liftObjs(objs, dt) {
  const M = MN; liftTick(dt); if (!M.lift) return; const R = LIFT.ride; let dy = 0, sx = 0;
  if (R) { if (R.ph === 0) { const k = clamp((R.t - .14) / .42, 0, 1); dy = Math.round(k * k * 26) * R.dir; if (R.t < .14) sx = Math.round(Math.sin(R.t * 90)); }
    else if (R.ph === 3) { const k = 1 - clamp(R.t / .36, 0, 1); dy = -Math.round(k * k * 22) * R.adir; } else dy = 99 * R.dir; }
  const im = liftDraw(mArt(), dy); if (im) objs.push({img: im, x: M.lift[0] * CS + 8 - LIFT.gx + sx, y: M.lift[1] * CS + 7 - LIFT.gy, base: M.lift[1] * CS + CS + .5});
}
const stopOf = lv => lv > 12 ? lv + 1 : lv, stopLv = n => n > 13 ? n - 1 : n === 13 ? MR.pipLv : n;   // (23 Dec 2026) the stops, top to bottom: 0 the surface, 1-12 the levels, 13 Pip's cave (beside level 12), 14-21 levels 13-20
const liftHere = () => MN.den ? 13 : stopOf(MN.lv);
function liftLabel(n) { const el = $('#hallLine'); if (el && el.firstChild) el.firstChild.nodeValue = n <= 0 ? 'SURFACE' : n === 13 && (QUEST.s >= 2 || MN.den) ? "PIP'S CAVE" : 'LEVEL ' + stopLv(n); }
function liftGo(to) {
  const m = WL.me, from = liftHere(); $('#liftModal').classList.remove('on'); if (!m || m.loc !== MINE || MN.busy || WL.fading || LIFT.ride || to === from) return;
  MN.busy = true; DIG.on = null; if (PIP.talk) pipHush(); m.path = []; m.todo = null; m.walk = false;
  const R = LIFT.ride = {from, to, dir: to > from ? 1 : -1, adir: 1, ph: 0, t: 0, pos: from, tick: from, dur: in3() ? Math.min(3.8, 1.35 + .21 * Math.abs(to - from)) : Math.min(2.6, .9 + .17 * Math.abs(to - from)), runT: 0, res: null, err: null};
  sfx('liftgo');   // the surface asks the server nothing (like walking out); a level is the ladders' own op, so it is rolled and checked as ever
  (to === 0 ? Promise.resolve({}) : Promise.resolve().then(() => mop('mgo', {lv: stopLv(to)}))).then(r => { R.res = r || {}; }, e => { R.err = e || new Error('Try again.'); });
}
function liftTick(dt) {
  const R = LIFT.ride; if (!R) return; R.t += dt;
  if (R.ph === 0) { if (R.t >= .62) { R.ph = 1; R.t = 0; } return; }
  if (R.ph === 1) { const k = clamp(R.t / R.dur, 0, 1), e = k < .5 ? 2 * k * k : 1 - 2 * (1 - k) * (1 - k); R.pos = R.from + (R.to - R.from) * e;
    const n = Math.round(R.pos); if (n !== R.tick) { R.tick = n; liftLabel(n); sfx('ltick'); }
    R.runT -= dt; if (R.runT <= 0 && k < 1) { R.runT = 1.05; sfx('liftrun'); }
    if (R.res && R.to && !R.set && R.t > .22) liftSet(R);   // nothing of the cave can be seen now: the next level is built while you ride
    if (k >= 1 && (R.err || R.res && (!R.to || R.set && mine3Up()))) liftLand(); return; }
  if (R.ph === 3 && R.t >= .46) { LIFT.ride = null; MN.busy = false; LIFT.coolT = performance.now() + 500; }
}
function liftSet(R) {   // the level it goes to, and you in front of its lift
  const m = WL.me; R.set = true; if (!m || m.loc !== MINE) return; if (R.to === 13) denGeo(); else { mineGeo(stopLv(R.to)); mineFill(R.res.k || ''); } mineBake();
  m.path = []; m.todo = null; m.walk = false; m.x = MN.lift[0] * CS + 8; m.y = (MN.lift[1] + 1) * CS + (isFloor(MN.lift[0], MN.lift[1] + 2) ? 13 : 9); m.dir = 'front';
}
function liftLand() {
  const R = LIFT.ride, m = WL.me;
  if (R.err) { wlSay(R.err.message || 'Try again.', 'bad'); mineHead(); R.ph = 3; R.t = 0; R.adir = -R.dir; return; }   // refused: the cage comes back to where it was
  if (R.to === 0) { R.ph = 2; mineLeave(); setTimeout(() => { if (LIFT.ride === R) { LIFT.ride = null; MN.busy = false; if (m && m.loc === MINE) mineHead(); } }, 600); return; }
  mineHead(); netMove(); sfx('liftstop'); R.ph = 3; R.t = 0; R.adir = R.dir;
}
/* over the cave: the dark closing in as the cage leaves, the shaft while it travels, the dark lifting where you get out */
function liftOver(t) {
  const R = LIFT.ride; if (!R) return; if (window.W3D && W3D.on) W3D.whole(); const dark = a => { if (a > 0) { lx.fillStyle = `rgba(7,6,15,${Math.min(1, a).toFixed(2)})`; lx.fillRect(0, 0, cam.lw, cam.lh); } };
  if (R.ph === 0) { dark((R.t - .32) / .28); return; } if (R.ph === 3) { dark(1 - R.t / .3); return; }
  liftScene(R, t); if (R.ph === 1) dark(1 - R.t / .2);
}
/* THE RIDE IN 3D (23 Dec 2026, his ask: "lets also make a new 3D elevator animation going up and down the levels"): the whole shaft is one tall picture made of cubes, from the shed at the
   top to Pip's cave (mafia2-art/town3d/make_lift3d.py: LV rows a level, TOP rows above the shed's floor); the cage is two, what is behind you and what is in front of you. */
const SH3 = {LV: 160, TOP: 230, a: null, ok: false, m: null, c: null, dust: []};
function shaft3() { if (SH3.a) return SH3.ok; SH3.a = 1; Promise.all(['shaft3d', 'cage3d'].map(n => loadImg('assets/mine/' + n + '.png').then(i => { SH3[n] = i; }))).then(() => { SH3.ok = true; }).catch(() => { SH3.a = null; }); return false; }
const loadImg = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src + '?v=' + av(src); });
function liftScene3(R, t) {
  const W = cam.lw, H = cam.lh, I = SH3.shaft3d, C = SH3.cage3d, cx = Math.round(W / 2), cy = Math.round(H / 2) + 6, go = R.ph === 1 && R.t < R.dur, v = go ? Math.min(1, R.t * 2, (R.dur - R.t) * 2) : 0;
  const jx = go ? Math.round(Math.sin(t * .021) * .6 * v) : 0, jy = go ? Math.round(Math.sin(t * .05) * .55 * v) : 0, row = Math.round(R.pos * SH3.LV) + SH3.TOP - cy, x0 = cx - I.width / 2;
  lx.fillStyle = '#07060f'; lx.fillRect(0, 0, W, H); const a = Math.max(0, row), b = Math.min(I.height, row + H); if (b > a) lx.drawImage(I, 0, a, I.width, b - a, x0, a - row, I.width, b - a);
  /* the lamp in the cage: the same stones once more on top of themselves, brighter, in a round patch that goes along with you */
  const Q = 184; if (!SH3.m) { const m = SH3.m = mk(Q, Q), x = m.getContext('2d'), d = x.createImageData(Q, Q), B = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]; for (let j = 0; j < Q; j++) for (let i = 0; i < Q; i++) { const k = clamp(1.05 - Math.hypot(i - Q / 2, (j - Q / 2) * .92) / (Q / 2), 0, 1); d.data[(j * Q + i) * 4 + 3] = clamp(Math.floor(k * 5 + B[(i & 3) + 4 * (j & 3)] / 16), 0, 5) * 40; } x.putImageData(d, 0, 0); SH3.c = mk(Q, Q); }
  { const c = SH3.c, x = c.getContext('2d'), ox = cx - Q / 2, oy = cy - 24 - Q / 2; x.globalCompositeOperation = 'copy'; x.drawImage(SH3.m, 0, 0); x.globalCompositeOperation = 'source-in'; const sy = row + oy, s0 = Math.max(0, sy), s1 = Math.min(I.height, sy + Q); if (s1 > s0) { x.drawImage(I, ox - x0, s0, Q, s1 - s0, 0, s0 - sy, Q, s1 - s0); lx.globalCompositeOperation = 'lighter'; lx.globalAlpha = .72 + Math.sin(t * .011) * .03; lx.drawImage(c, ox, oy); lx.globalAlpha = 1; lx.globalCompositeOperation = 'source-over'; } }
  /* grit shaken loose, falling past */
  const D = SH3.dust; if (go && D.length < 14 && Math.random() < .25 * v) D.push([cx - 34 + Math.random() * 70, R.dir > 0 ? H + 4 : -4, Math.random() < .4 ? 2 : 1]); const sp = R.v3 || 0; R.v3 = row - (R.r3 == null ? row : R.r3); R.r3 = row; for (let i = D.length; i--;) { const q = D[i]; q[1] += 1.4 - sp; if (q[1] < -8 || q[1] > H + 8) { D.splice(i, 1); continue; } lx.fillStyle = q[2] > 1 ? '#4c454e' : '#857c84'; lx.fillRect(Math.round(q[0]), Math.round(q[1]), q[2], 1); }
  const gx = cx - 48 + jx, gy = cy - 84 + jy, rope = s => { lx.fillStyle = '#2a2c3a'; lx.fillRect(cx - 1 + jx, 0, 3, cy - 64 + jy); lx.fillStyle = '#8e98b0'; lx.fillRect(cx + jx, 0, 1, cy - 64 + jy); lx.fillStyle = '#3a4054'; for (let y = ((-s % 6) + 6) % 6 - 6; y < cy - 64; y += 6) lx.fillRect(cx - 1 + jx, y + jy, 2, 2); };
  rope(0); lx.drawImage(C, 0, 0, 96, 112, gx, gy, 96, 112);
  const m = WL.me, c0 = [cam.x, cam.y], h0 = cam.hi; cam.x = cam.y = 0; cam.hi = false; try { drawChar({...wlDraw(m, t), e: null, name: PEOPLE[0].skin, x: cx + jx, y: cy + jy + 1, dir: 'front', walk: false, moving: false, noShadow: true, pose: null, lift: 0, label: null, tag: null}); } catch (e) { console.warn('lift', e); } [cam.x, cam.y] = c0; cam.hi = h0;
  lx.drawImage(C, 96, 0, 96, 112, gx, gy, 96, 112);
}
function liftScene(R, t) {
  if (window.W3D && !W3D.dead && shaft3()) return liftScene3(R, t);
  const W = cam.lw, H = cam.lh, cx = Math.round(W / 2), cy = Math.round(H / 2) + 4, BL = WZ - 1, BAND = BL * 4, S0 = R.pos * BAND, go = R.ph === 1 && R.t < R.dur;
  const jx = go ? Math.round(Math.sin(t * .06) * .7) : 0, jy = go ? Math.round(Math.cos(t * .083) * .7) : 0, artOf = li => li <= 0 ? 1 : li === 13 ? 6 : Math.min(ART_LV, li);
  lx.fillStyle = '#07060f'; lx.fillRect(0, 0, W, H); lx.fillStyle = '#0d0a1a'; lx.fillRect(cx - 32, 0, 64, H);
  for (let b = Math.floor((S0 - cy) / BL) - 1, b1 = Math.floor((S0 + H - cy) / BL) + 1; b <= b1; b++) {   // the rock either side: each level's own wall blocks, a level four blocks deep
    const art = artOf(clamp(Math.floor((b * BL + BL / 2) / BAND + .5), 0, stopOf(MR.levels))), sy = Math.round(b * BL - S0) + cy + jy;
    for (let c = 0; cx - 32 - c * WS > -WS; c++) for (const sd of [-1, 1]) { const im = wallSprite((art - 1) * 12 + (hash(b * 31 + c * 7 + sd + 99) % 2) * 3, WZ, Math.min(2, c)); if (im) lx.drawImage(im, 0, WS, WS, BL, (sd < 0 ? cx - 32 - (c + 1) * WS : cx + 32 + c * WS) + jx, sy, WS, BL); }
    if (((b % 2) + 2) % 2 === 0) for (const sd of [-1, 1]) { const X0 = sd < 0 ? cx - 32 + jx : cx + 22 + jx; lx.fillStyle = '#683e22'; lx.fillRect(X0, sy + 10, 10, 3); lx.fillStyle = '#966234'; lx.fillRect(X0, sy + 10, 10, 1); }   // the struts that hold the guide rails
  }
  for (const sd of [-1, 1]) { lx.fillStyle = '#2c3044'; lx.fillRect(cx + sd * 22 + (sd < 0 ? -1 : 0) + jx, 0, 2, H); lx.fillStyle = '#4a5068'; lx.fillRect(cx + sd * 22 + (sd < 0 ? -1 : 0) + jx, 0, 1, H); }   // the guide rails
  if (R.pos < 1.2) { const a = clamp(1 - R.pos / 1.2, 0, 1); for (let i = 0; i < 7; i++) { lx.fillStyle = `rgba(255,232,180,${(a * (.42 - i * .06)).toFixed(3)})`; lx.fillRect(0, i * 8, W, 8); } }   // daylight, near the top
  const top = cy - LIFT.gy + 26; lx.fillStyle = '#c4a874'; lx.fillRect(cx, 0, 1, top); lx.fillStyle = '#78603a'; for (let y = (Math.floor(-S0 * 0) % 4); y < top; y += 4) lx.fillRect(cx, y, 1, 1);   // the rope
  const cg = liftCage(), th = (artOf(clamp(Math.round(R.pos), 0, stopOf(MR.levels))) - 1) >> 1; if (cg) lx.drawImage(cg, cx - LIFT.gx, cy - LIFT.gy);
  lx.drawImage(liftLamp(th), cx + 8, cy - 24);
  lights([[cam.x + cx + 10, cam.y + cy - 18, 46, MLOOK[th].lt, .3, 91], [cam.x + cx, cam.y + cy - 10, 60, MLOOK[th].me, .1, 92]], t); vignette(.6);
}
function liftUI() {
  const here = liftHere(), B = (to, label, wide) => `<button class="btn${wide ? ' wide' : ''}" data-to="${to}"${to === here ? ' disabled' : ''}>${label}</button>`;
  let h = B(0, 'Surface', true); for (let lv = 1; lv <= MR.levels; lv++) if (GOLD.pick >= mNeed(lv)) h += B(stopOf(lv), 'Level ' + lv);
  if (QUEST.s >= 2) h += B(13, "Pip's Cave", true); $('#liftList').innerHTML = h;
}
function liftOpen() { if (in3()) shaft3();
  const m = WL.me; if (!m || m.loc !== MINE || !MN.lift || MN.busy || WL.fading || LIFT.ride || PIP.talk || performance.now() < LIFT.coolT || $('#liftModal').classList.contains('on')) return;
  m.path = []; m.todo = null; m.walk = false; m.dir = 'back'; DIG.on = null; sfx('click'); document.querySelectorAll('.modal.on').forEach(q => q.classList.remove('on')); liftUI(); $('#liftModal').classList.add('on');
}
(() => {
  const ref = $('#beerModal'), d = document.createElement('div'); d.className = 'modal big panel'; d.id = 'liftModal';
  d.innerHTML = `<div class="mhead"><b>ELEVATOR</b><button class="btn" id="liftX">${ic('cross', 2, 'solo')}</button></div><div id="liftList"></div>`;
  ref.parentNode.insertBefore(d, ref);
  const st = document.createElement('style'); st.textContent = '#liftModal{bottom:auto}#liftList{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}#liftList .btn{font-size:16px;padding:8px 2px 11px;white-space:nowrap}#liftList .btn.wide{grid-column:1/-1}'
    + '#phone.land #liftList{grid-template-columns:repeat(6,1fr)}'; document.head.appendChild(st);
  $('#liftX').onclick = () => { d.classList.remove('on'); sfx('close'); LIFT.coolT = performance.now() + 500; };
  $('#liftList').onclick = e => { const b = e.target.closest('button[data-to]'); if (b && !b.disabled) liftGo(+b.dataset.to); };
})();
// (a press on the elevator's list counts only if it began there: index.html, THE FINGER THAT OPENS A WINDOW)
SFX.liftgo = () => { tone(1300, .03, {type: 'square', vol: .05, to: 700}); tone(170, .1, {type: 'triangle', vol: .13, to: 80, at: .01}); hiss(.7, {vol: .1, lp: 170, at: .12}); tone(330, .11, {type: 'sawtooth', vol: .028, to: 262, at: .16}); tone(250, .14, {type: 'sawtooth', vol: .026, to: 318, at: .34}); };   // the latch, the first lurch, a creak
SFX.liftrun = () => { hiss(1.15, {vol: .11, lp: 150}); tone(50, 1.1, {type: 'sine', vol: .09, to: 42}); tone(296, .1, {type: 'sawtooth', vol: .022, to: 244, at: .28}); tone(236, .13, {type: 'sawtooth', vol: .02, to: 290, at: .74}); for (let i = 0; i < 5; i++) tone(1700, .012, {type: 'square', vol: .012, at: .1 + i * .21}); };   // the rumble, the frame creaking, the chain
SFX.ltick = () => { tone(940, .028, {type: 'square', vol: .04, to: 700}); };
SFX.liftstop = () => { tone(150, .13, {type: 'triangle', vol: .15, to: 62}); hiss(.14, {vol: .1, lp: 700}); tone(310, .12, {type: 'sawtooth', vol: .024, to: 250, at: .1}); tone(1976, .22, {type: 'sine', vol: .045, at: .16}); };   // it lands, settles, and a little bell

/* ================= GLIMMER BAIT (26 Nov 2026): Pip sells it once he is mended =================
   After his waiting line he says one more (PIP_BAIT) and this little shop opens. MR.bait = the numbers (the same in functions/mine.js).
   The server's op gbuy takes the coins and adds to wallet.kit.gb; it only answers a player who has mended Pip, from level 12 (his den is
   level 12 to the server, the same rule as qheal). What the bait is FOR is the lake's business (fishing.js reads kit.gb): nothing here. */
const GBAIT_ICON = pxIcon(['..........KKKK..', '.........KWWCCK.', '........KWCCCCBK', '.....KKKKCCKCCBK', '....KWWCKCCCCBDK', '...KWCCCBKBBBDK.', '..KKCCCBBDKDDK..', '.KWCKBBBDDKKK...', 'KWCCBKDDDKK.....', 'KCCBBDKKK.......', 'KBBDDK..........', '.KDDK...........', '..KK............'],
  {K: '#1a1430', W: '#ffffff', C: '#8fe6ff', B: '#3d9fe0', D: '#2a6cb8'});
const BAIT = {ask: false};
function baitUI() {
  const B = MR.bait; $('#gbHave').textContent = GOLD.gb + ' / ' + B.max; $('#gbBuy').disabled = BAIT.ask || GOLD.gb + B.n > B.max; paintCoins();
  const c = $('#gbCv'), x = c.getContext('2d'); x.clearRect(0, 0, 96, 64); const g = x.createRadialGradient(48, 32, 2, 48, 32, 34); g.addColorStop(0, 'rgba(120,200,255,.5)'); g.addColorStop(1, 'rgba(120,200,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 96, 64);
  x.imageSmoothingEnabled = false; x.drawImage(GBAIT_ICON, 48 - 24, 32 - 19, 48, 39);
}
function baitOpen() { if (!MN.den || QUEST.s < 4 || !WL.me || WL.me.loc !== MINE) return; document.querySelectorAll('.modal.on').forEach(q => q.classList.remove('on')); baitUI(); $('#baitModal').classList.add('on'); }
function baitBuy() {
  if (BAIT.ask) return; BAIT.ask = true; baitUI();
  qop('gbuy').then(r => { BAIT.ask = false; GOLD.gb = Math.max(0, r.gb | 0); sfx('coin'); let seen = false; try { seen = !!LABSTORE.getItem('m2_gbait'); LABSTORE.setItem('m2_gbait', '1'); } catch (e) {}
    if (seen) baitUI(); else itemGot('GLIMMER BAIT', GBAIT_ICON, '120,200,255', baitOpen);   // the first time: the card, then back to the shop
  }, e => { BAIT.ask = false; baitUI(); wlSay(e.message, 'bad'); });
}
(() => {
  const ref = $('#beerModal'), d = document.createElement('div'); d.className = 'modal panel'; d.id = 'baitModal'; const B = MR.bait;
  d.innerHTML = `<div class="mhead"><b>GLIMMER BAIT</b><span class="wal">${ic('coin', 2, 'solo')}<span class="coinN">0</span></span><button class="btn" id="gbX">${ic('cross', 2, 'solo')}</button></div>
    <div id="gbStage"><canvas id="gbCv" width="96" height="64"></canvas><span id="gbHave"></span></div><div class="row"><button class="btn go" id="gbBuy">Buy ${B.n} · ${ic('coin', 2, 'solo')} ${nf(B.price)}</button></div>`;
  ref.parentNode.insertBefore(d, ref); $('#gbX').onclick = () => { d.classList.remove('on'); sfx('close'); }; $('#gbBuy').onclick = baitBuy;
  const st = document.createElement('style');   // the YOU GOT card's own colours (the temple's, never the Christmas paper)
  st.textContent = '#baitModal{text-align:center;padding:12px;z-index:10}#baitModal .mhead{text-align:left}#baitModal .mhead b{font-size:19px}#baitModal .btn.go{font-size:17px;padding:8px 18px 11px;display:inline-flex;align-items:center;gap:6px}#baitModal .row{justify-content:center}'
    + '#phone #baitModal,#phone.xmas #baitModal{background:#1b2650;color:#dff3ff;border:4px solid #8fb0d8;border-image:none;border-radius:6px;box-shadow:inset 0 0 0 3px #4a6494,inset 0 -8px 0 #131b3d,0 5px 0 #0009}'
    + '#phone #baitModal .mhead b,#phone.xmas #baitModal .mhead b{color:#9fe4ff;text-shadow:0 2px 0 #0b1030}#baitModal .mhead .wal{color:#eaf8ff;font-size:15px}'
    + '#gbStage{position:relative;width:240px;max-width:100%;margin:2px auto 8px;padding:14px 0;border:3px solid #7fd8ff;border-radius:6px;background:#0f1633;box-shadow:inset 0 0 0 3px #2e3f6e,0 0 0 3px #0b1030}#gbCv{width:192px;height:128px;image-rendering:pixelated;display:block;margin:0 auto}'
    + '#gbHave{position:absolute;right:10px;bottom:6px;font-size:16px;font-weight:700;color:#9fe4ff;text-shadow:0 2px 0 #0b1030}'
    + '#phone #baitModal .btn.go{background:#3a8fd6;color:#fff;border-color:#0b1030;box-shadow:inset 0 -4px 0 #1d5a9e,0 3px 0 #0009}';
  document.head.appendChild(st);
})();
