// THE MINE + THE BLACKSMITH (24 Nov 2026, his ask): levels, pickaxes, gold chunks, crystals. Cheat-proof like the fishing:
// the server decides what is in a level (mgo hands the phone a list of rocks and wall veins and keeps a copy), every break is
// one roll here, a rock cannot be broken twice, a break cannot come sooner than its swings take, and a day has a top.
//   wallet: kit.gold  gold chunks (the Blacksmith smelts 10 into 15 coins (25 Nov, his ask: 1.5 a chunk))
//           kit.cry   crystals (the new currency)        kit.pick  your best pickaxe, 0..9 (MR.picks, in order)
//           kit.sm    your gold at the Blacksmith's: { c: coins it makes, t: when he started, d: how long it takes (ms) }; ready d later
//           kit.smd   when his last job was DONE (start + d): a new one cannot start for 10 minutes after that (26 Nov, his ask)
//           kit.cs    crystal rocks found but not broken yet, up to 3 ("eud" letters): they wait for you from level 7 down
//           kit.gb    Glimmer Bait you carry (bought from Pip with gbuy; the lake's fishing spends it)
//           mine = { lv, t, g, v: 2, wk }  the level you are in: t = when the last break was, g = when you came in, wk = the layout's week then
//           mn = { wk, s, L }  YOUR MINE THIS WEEK (8 Dec 2026, his ask: the ladder trick re-rolled a whole level): the layout comes from a seed
//                that stays the same all week, and what you broke stays broken. Gold grows back one spot at a time; crystals keep turning up
//                at today's odds. functions/minegen.js has it all (the phone loads the same file, so both draw the same cave).
//           day.md / day.m / day.mc   this hour's key, gold chunks dug this hour, crystals dug this hour (the mine refills every hour)
// MR = the numbers. THE SAME NUMBERS LIVE IN mine.js (the phone draws the hits from them): change both.
const MR = {
  picks: [{ id: 'wood', price: 0, pow: 1 }, { id: 'stone', price: 250, pow: 2 }, { id: 'iron', price: 500, pow: 3 }, { id: 'steel', price: 1000, pow: 5 }, { id: 'gold', price: 2500, pow: 8 }, { id: 'diamond', price: 3500, cry: 5, pow: 12 },
    { id: 'obsidian', price: 6000, need: { obs: 10 }, pow: 17 }, { id: 'ember', price: 10000, need: { emb: 10 }, pow: 24 }, { id: 'moonsteel', price: 16000, need: { moss: 8, steel: 4 }, pow: 34 }, { id: 'kingstone', price: 25000, need: { king: 3 }, pow: 48 }],   // (23 Dec 2026, his ask) 20 levels: 13-20 with four new pickaxes; crystals per rock there never beat level 10's (odds x what is in them); level 12's gold doubled (7.2 -> 14.4) and up about 8% a level after it. pipLv = Pip's level (his cracked wall, his shop), it was the bottom one   // (25 Nov, his ask) the diamond pickaxe is CRAFTED: 3500 coins + 5 crystals
  levels: 20, pipLv: 12, lvmul: [1, 1.3, 1.7, 2.2, 2.8, 3.5, 4.4, 5.4, 6.6, 8, 9.6, 11.5, 16.5, 19.5, 24, 28, 35, 41, 50, 59],   // (25 Nov, his ask) 12 levels, two to a pickaxe (need)
  hp: { s: 3, g: 4, r: 6, w: 4, G: 5, R: 7, e: 30, u: 36, d: 44, o: 8, l: 7, m: 4 },
  // (24 Dec 2026, his ask: "crystals get easier to find as the levels go down ... but harder to break" and "gold chunks pay even more") cryOdds = a find under a break, now easier every level down;
  // cryTick = the old odds, still used for the ones that turn up while you wait; cryHard = how much tougher a crystal is there (5 swings on level 7, 10 to 14 with the right pickaxe from 13 down)
  cryTick: [0, 0, 0, 0, 0, 0, 1 / 400, 1 / 300, 1 / 200, 1 / 80, 1 / 100, 1 / 110, 1 / 111, 1 / 112, 1 / 114, 1 / 115, 1 / 117, 1 / 118, 1 / 120, 1 / 122],
  cryHard: [1, 1, 1, 1, 1, 1, 1, 1.1, 1.3, 1.5, 2.6, 2.9, 4.5, 4.9, 7.4, 8, 12, 13, 17, 18.5],
  // ORES in the walls: o obsidian, l a lava rock (ember ore). Moonmoss is cut in the Forgotten Forest (29 Dec 2026, his ask: quest.js fmoss). kit.or = { obs, emb, moss, steel, king }: no backpack slot, only the Blacksmith wants them (picks: need)
  ores: { o: { lv: [11, 12], n: 3, id: 'obs' }, l: { lv: [13, 14], n: 3, id: 'emb' } }, oreRegrowMs: 480000, steel: { stone: 20, price: 400 },
  golem: { lv: [17, 18], ms: 720000, odds: .25, two: .4 },   // the King's Golem: 1 Kingstone, two of them this often   // s stone, g gold rock, r rich rock, w plain wall, G gold vein, R rich vein, e emerald, u ruby, d diamond
  rocks: 16, veins: 8, rockOdds: [[70, 28, 2], [64, 32, 4], [58, 36, 6], [53, 38, 9], [48, 40, 12], [44, 41, 15], [40, 42, 18], [36, 43, 21], [32, 44, 24], [28, 45, 27], [24, 45, 31], [20, 45, 35], [18, 45, 37], [16, 45, 39], [14, 45, 41], [12, 45, 43], [11, 44, 45], [10, 43, 47], [9, 42, 49], [8, 40, 52]],
  cryFrom: 7, cryOdds: [0, 0, 0, 0, 0, 0, 1 / 300, 1 / 220, 1 / 150, 1 / 80, 1 / 70, 1 / 62, 1 / 54, 1 / 48, 1 / 42, 1 / 37, 1 / 33, 1 / 29, 1 / 25, 1 / 22]   /* (4 Dec, his intent: level 10 is THE level for finds; 11-12 rarer finds, bigger crystals via cryMix) */   /* (3 Dec, his call: 'less common in the mines' but 'slightly more common in level 10'. Level 10 is now the best level to find one; 11-12 still give the bigger ones (cryMix). Was 280, 200, 140, 96, 68, 48) */   /* (30 Nov, his ask: "slightly more common": each level about a quarter more often. Was 350, 250, 175, 120, 85, 60) */   /* (27 Nov 2026, his call) 1 in 350 rocks on level 7, easier each level down */, cryMix: [0, 0, 0, 0, 0, 0, [90, 10, 0], [80, 20, 0], [70, 25, 5], [62, 30, 8], [50, 35, 15], [40, 38, 22], [39, 38, 23], [38, 38, 24], [36, 39, 25], [35, 39, 26], [34, 39, 27], [33, 39, 28], [31, 40, 29], [30, 40, 30]], cryYield: { e: 1, u: 2, d: 4 }, cryKeep: 3,
  goldMul: [1.2, 1.5, 1.8, 2.16, 2.52, 3, 3.6, 4.2, 4.8, 5.52, 6.36, 14.4, 17, 20, 23.5, 27.5, 32, 37.5, 44, 52],   // round 3 (his note): gold rocks and veins pay this many times more per level. (8 Dec 2026, his ask "pay slightly more": all 1.2x; was 1, 1.25, 1.5, 1.8, 2.1, 2.5, 3, 3.5, 4, 4.6, 5.3, 6)
  regrowMs: 120000,   // (8 Dec 2026, his asks) a broken gold rock or vein comes back on its own: the oldest first, then one every 2 min per level (13-ish gold spots: a cleared level is full again in about half an hour)
  stoneRegrowMs: 45000, wallRegrowMs: 90000,   // (8 Dec, his "yes, regrow slowly") a broken stone rock comes back one every 45 s per level, a dug wall one every 90 s (the oldest first; walls fill a tunnel from its far end), so Break 120 / 300 rocks can always be done
  cryTickMs: 120000,  // (8 Dec) and every 2 min each level you have been to this week rolls once at its own cryOdds for a new crystal rock on an empty rock spot (as well as the roll on every break)
  resetHours: 3,   /* (11 Dec, his ask) a new layout for each player every 3 hours (his number: "let's change it to 3 hours"; I had 4); resetDays is only used if this is 0 */ resetDays: 7, resetTz: 'Australia/Sydney',   // (8 Dec) the whole layout (walls, stone, gold, where things are) is new every 7 days, Monday 00:00 Sydney; crystals still waiting carry over (kit.cs)
  bait: { n: 5, price: 150, max: 20 },   // (26 Nov) GLIMMER BAIT, sold by Pip once he is mended (gbuy): this many for this many coins, and the most you can carry
  fallLoss: .2,       // (25 Nov) passing out in the mine (mfall) costs this share of the gold chunks you carry
  dayGold: Infinity, dayCry: Infinity,   /* (26 Nov, his call) NO limit and no reset any more: was 1000 gold + 10 crystals an hour */ cryGold: 1000, smeltIn: 20, smeltOut: 25, smeltMin: 100,   /* (4 Dec, his call) the least he takes: 100 chunks (5 lots of 20) */ smeltMs: 300000, smeltPer: 36735, smeltMax: 21600000,   /* (4 Dec, his calls) pays 1.25x (was 10 -> 15 = 1.5x); 5 min for the first 20 chunks, +36.7 s per 20 more: 1000 chunks = 35 min, and it keeps growing past that (2000 ~66 min), only a 6 h safety cap. Was 5 min +1 min per 10, max 30 */ smeltCool: 600000, swing: [680, 650, 620, 590, 550, 520, 490, 460, 430, 400],   /* (31 Dec 2026, his ask: "as you upgrade your pickaxe, it also can hit faster ... the lower end a bit slower") how long one swing takes, pickaxe by pickaxe; everybody was 520 */   // smeltMs: the Blacksmith takes 5 minutes over 10 chunks, smeltPer more for every 10 after that, never over smeltMax; smeltCool: his rest after a job is done (26 Nov)
  // THE CAMP on level 15 (24 Dec 2026, his ask: "a checkpoint where they can step aside and stay safe ... buy some gear ... armour, food, potions"): kit.cg = { stew, heal, swift, luck, rope } (up to campMax each),
  // kit.arm = 0 | 1 the vest | 2 the iron armour (yours for good), kit.lk = lucky till then (a crystal twice as easy to find). Hearts and speed are the phone's own business, as hearts always were
  camp: { lv: 15, max: 5, luckMs: 300000, items: { stew: 150, heal: 400, swift: 300, luck: 600, rope: 250 }, arm: { vest: 2000, plate: 8000 } },
  // THE BOTTOM (level 20, his ask): a chest with 7500 coins, once ever for each player (kit.ch20), and THE GOLD HOARDER who climbs out of it. kit.hq = { s: 1 look for the crown, 2 all three pieces, 3 mended, 4 done; p: bits 1 worm, 2 cart, 4 guard }
  // The Blacksmith melts the pieces together with mend gold chunks. The reward: the Hoarder's Ring (kit.ring: 10% more gold from every gold rock, for good), crystals, a golden chest for a cabin
  chest: 7500, hoard: { at: { worm: [17, 1], cart: [18, 2], guard: [19, 4] }, mend: 500, cry: 10, dec: 'goldchest' },
  quick: .7          // a break may come this much sooner than its swings take (lag), no sooner
};
const MG = require('./minegen.js');
const isOre = k => k === 'o' || k === 'l' || k === 'm';
const isCry = k => k === 'e' || k === 'u' || k === 'd';
const smeltDur = lots => Math.min(MR.smeltMax, MR.smeltMs + (lots - 1) * MR.smeltPer);   // how long he takes over this many lots of 10
const need = lv => (lv - 1) >> 1;   // the pickaxe a level asks for: wood 1-2, stone 3-4, iron 5-6, steel 7-8, gold 9-10, diamond 11-12, obsidian 13-14, ember 15-16, moonsteel 17-18, kingstone 19-20
const hits = (k, lv, pick) => Math.max(1, Math.ceil(MR.hp[k] * (isCry(k) ? MR.cryHard[lv - 1] : MR.lvmul[lv - 1]) / MR.picks[pick].pow));
const roll = odds => { let r = Math.random() * 100; for (let i = 0; i < odds.length; i++) { r -= odds[i]; if (r < 0) return i; } return 0; };

module.exports = ({ tx, spend, bad, dayKey, flag }) => {
  const kit = w => { const K = w.kit; K.gold = K.gold | 0; K.cry = K.cry | 0; K.pick = Math.min(MR.picks.length - 1, Math.max(0, K.pick | 0)); K.cs = typeof K.cs === 'string' ? K.cs.replace(/[^eud]/g, '').slice(0, MR.cryKeep) : ''; return K; };
  const ores = K => { if (!K.or || typeof K.or !== 'object') K.or = {}; return K.or; };
  const at = (w, lv, ms) => { const M = w.mine; if (!M || M.v !== 2 || (M.lv | 0) !== lv) bad('You are not there.'); if (Date.now() - (M.g || 0) < (ms || 0)) bad('Too quick.'); return M; };
  const hourKey = () => 'h' + Math.floor(Date.now() / 3600000);   // the mine's limits run per clock hour (26 Nov, his call)
  const today = w => { const k = hourKey(); if (w.day.md !== k) { w.day.md = k; w.day.m = 0; w.day.mc = 0; } w.day.m = w.day.m | 0; w.day.mc = w.day.mc | 0; };
  const quick = uid => async e => { if (e && e.message === 'Too quick.') await flag(uid, 'mined too fast'); throw e; };
  return {
    // into a level (down the shaft, back up the ladder, the lift, or in from outside): what is in it. (8 Dec 2026) Nothing is rolled here any
    // more: the level is this week's layout (functions/minegen.js) with what you broke still broken, and gold and crystals that came back since.
    mgo: (uid, d) => tx(uid, w => {
      const K = kit(w), lv = d.lv | 0; if (!(lv >= 1 && lv <= MR.levels)) bad('No such level.');
      if (K.pick < need(lv)) bad('You need a better pickaxe to go deeper.');
      const now = Date.now(); if (w.mine && now - (w.mine.g || 0) < 700) bad('Slow down.');
      const mn = MG.ready(w, K, MR, now), s = MG.levelSeed(mn.s, lv), k = MG.kinds(MR, s, lv), L = MG.level(mn, lv, k.length, now, MR);
      MG.pass(MR, mn, K, lv, L, k, s, now);
      w.mine = { lv, t: now, g: now, v: 2, wk: mn.wk }; return { lv, k, s, ws: mn.s, wk: mn.wk, v: MG.view(MR, L, K, lv, mn), now };
    }),
    // one thing broken: d.i = a rock or vein in the level's list, d.c = a plain wall (its cell), d.x = a crystal rock (functions/minegen.js target).
    // Every one is checked against the layout the server makes itself: a spot already broken, a wall that is not there, a crystal that is not there: refused.
    mbreak: (uid, d) => tx(uid, w => {
      const K = kit(w), M = w.mine; if (!M || M.v !== 2) bad('You are not in the mine.');
      const lv = M.lv | 0, now = Date.now();
      if (!(lv >= 1 && lv <= MR.levels) || K.pick < need(lv)) bad('You are not in the mine.');   // a level remembered from the old 5 can never be one your pickaxe does not reach
      const mn = MG.ready(w, K, MR, now); if (mn.wk !== M.wk) bad('The mine has shifted. Go up or down a level.');   // a new week began while you were down here
      const s = MG.levelSeed(mn.s, lv), k = MG.kinds(MR, s, lv), L = MG.level(mn, lv, k.length, now, MR), G = MG.geo(MR, s, lv);
      MG.pass(MR, mn, K, lv, L, k, s, now);
      const T = MG.target(MR, G, k, L, K, lv, d || {}, bad), kk = T.k;
      if (isCry(kk) && K.pick < 4) bad('Only a gold pickaxe can break crystal.');   // gold or better
      if (now - (M.t || 0) < hits(kk, lv, K.pick) * MR.swing[K.pick] * MR.quick) bad('Too quick.'); M.t = now;
      MG.take(T, L, K, now);
      today(w); const r = Math.random(); let got = 0, gc = 0, or = null;
      if (isOre(kk)) { or = { id: MR.ores[kk].id, n: r < .3 ? 2 : 1 }; const O = ores(K); O[or.id] = (O[or.id] | 0) + or.n; or.have = O[or.id]; }
      else if (isCry(kk)) gc = Math.max(0, Math.min(MR.cryYield[kk], MR.dayCry - w.day.mc));
      else {
        got = kk === 's' ? (r < .2 ? 1 : 0) : kk === 'w' ? (r < .08 ? 1 : 0) : kk === 'g' ? 1 + (r < .35 ? 1 : 0) : kk === 'r' ? 2 + Math.floor(r * 3) : kk === 'G' ? 2 + (r < .3 ? 1 : 0) : 3 + Math.floor(r * 3);
        if ('grGR'.includes(kk)) got = Math.floor(got * MR.goldMul[lv - 1] + Math.random());   // deeper: more in the same rock
        if (got && w.perk && w.perk.miner && Math.random() < .1 * got) got += 1;   // a world's Miner's Statue (functions/build.js): one more chunk, one time in ten per chunk = 10% more
        if (got && K.ring && 'grGR'.includes(kk)) got = Math.floor(got * 1.1 + Math.random());   // the Gold Hoarder's Ring
        got = Math.max(0, Math.min(got, MR.dayGold - w.day.m));
      }
      let st = kk === 's' || kk === 'w' ? 1 : 0, full = 0;   // (28 Nov, batch 3) a plain rock or a wall is one STONE, for world projects (functions/build.js)
      // (4 Dec) THE BACKPACK (functions/inv.js): a rock stays when nothing it gives fits; gold past the room left is lost; a plain wall always breaks (it may be in your way)
      const rock = T.t === 'i', IV = global.M2_INV; if (IV && !isCry(kk) && !isOre(kk)) { if (st && IV.room(w, 'stone') < 1) { if (rock) bad(IV.FULL); st = 0; full = 1; }
        const rg = IV.room(w, 'gold', st ? { stone: 1 } : null); if (got > rg) { if (rock && !st && !rg) bad(IV.FULL); got = rg; full = 1; } }
      w.day.m += got; K.gold += got; w.day.mc += gc; K.cry += gc;
      if (st) K.stone = (K.stone | 0) + 1;
      // now and then, deep down, a break turns up a crystal rock: it pops up on its own empty spot (L.c, never under a rock or wall) until you break it, this week or (kit.cs) later
      let grow = null;
      if (!isCry(kk) && lv >= MR.cryFrom && MG.cryWaiting(mn, K) < MR.cryKeep && Math.random() < MR.cryOdds[lv - 1] * ((+K.lk || 0) > now ? 2 : 1)) { const x = MG.under(MR, G, T, L, k);
        if (x) { const c = 'eud'[roll(MR.cryMix[lv - 1])]; L.c[x] = c; grow = { x, k: c }; } }
      const egg = !!(global.M2_EGG && global.M2_EGG(w, 'mine'));   // a pet egg, now and then (functions/keep.js eggRoll)
      return { got, gc, st, or, egg, gold: K.gold, cry: K.cry, grow, cap: w.day.m >= MR.dayGold, full, now, v: MG.view(MR, L, K, lv, mn) };
    }).catch(quick(uid)),
    // PASSED OUT (25 Nov, his ask: risk in the deep levels): no hearts left, so you drop a fifth of the gold chunks you carry (never
    // crystals, never coins) and are outside again. The phone only says that it happened: how much goes is worked out here.
    mfall: (uid) => tx(uid, w => {
      const K = kit(w), now = Date.now(); if (!w.mine) bad('You are not in the mine.');
      const camp = (w.mine.lv | 0) >= MR.camp.lv && K.pick >= need(MR.camp.lv);   // (24 Dec 2026, his ask: a checkpoint) from level 15 down they carry you to the camp, not all the way outside
      const lost = Math.floor(K.gold * MR.fallLoss); K.gold -= lost; if (camp) w.mine = { lv: MR.camp.lv, t: now, g: now, v: 2, wk: MG.ready(w, K, MR, now).wk }; else delete w.mine; return { lost, gold: K.gold, camp };
    }),
    // GLIMMER BAIT (26 Nov 2026): Pip sells it once he is mended (quest step 4, functions/quest.js). Asked from level 12, where his den is
    // (the same rule as qheal); never more than you can carry; the coins go with the game's own spend
    gbuy: (uid) => tx(uid, w => {
      const K = kit(w), B = MR.bait; if (!w.q || (w.q.s | 0) < 4) bad('Not yet.');
      if (!w.mine || (w.mine.lv | 0) !== MR.pipLv) bad('You are not there.');
      const have = Math.max(0, K.gb | 0); if (have + B.n > B.max) bad('You cannot carry more bait.');
      spend(w, B.price); K.gb = have + B.n; return { gb: K.gb };
    }),
    // the Blacksmith sells pickaxes: you keep the best one you have bought
    mpick: (uid, d) => tx(uid, w => {
      const K = kit(w), t = MR.picks.findIndex(p => p.id === d.id); if (t < 0) bad('No such pickaxe.');
      if (K.pick >= t) return { pick: K.pick };
      const P = MR.picks[t], O = ores(K); if (P.cry && K.cry < P.cry) bad('You need ' + P.cry + ' crystals.');
      if (P.need) { if (K.pick < t - 1) bad('Get the one before it first.'); for (const o of Object.keys(P.need)) if ((O[o] | 0) < P.need[o]) bad('You need more for that one.'); }   // (24 Dec 2026, his ask) obsidian, ember ore, moonmoss and steel, Kingstone
      spend(w, P.price); if (P.cry) K.cry -= P.cry; if (P.need) for (const o of Object.keys(P.need)) O[o] -= P.need[o]; K.pick = t; return { pick: t, cry: K.cry, or: O };
    }),
    // steel for the Moonsteel pickaxe: he makes a bar out of stone
    msteel: (uid) => tx(uid, w => {
      const K = kit(w), O = ores(K), S = MR.steel; if ((K.stone | 0) < S.stone) bad('You need ' + S.stone + ' stone.');
      spend(w, S.price); K.stone -= S.stone; O.steel = (O.steel | 0) + 1; return { steel: O.steel };
    }),
    // THE KING'S GOLEM is broken: his Kingstone. Only where and when the level's own dice put him, once each time (functions/minegen.js golemAt); a fight may run over into the next turn
    mgolem: (uid) => tx(uid, w => {
      const K = kit(w), M = w.mine, now = Date.now(); if (!M || !MR.golem.lv.includes(M.lv | 0)) bad('You are not there.'); at(w, M.lv | 0, 5000);
      const lv = M.lv | 0, mn = MG.ready(w, K, MR, now); if (mn.wk !== M.wk) bad('The mine has shifted. Go up or down a level.');
      const s = MG.levelSeed(mn.s, lv), L = MG.level(mn, lv, MG.kinds(MR, s, lv).length, now, MR), n = MG.golemAt(MR, s, lv, now, L) || MG.golemAt(MR, s, lv, now - 120000, L); if (!n) bad('He is gone.');
      L.kg = n; const got = Math.random() < MR.golem.two ? 2 : 1, O = ores(K); O.king = (O.king | 0) + got; return { got, king: O.king };
    }),
    // THE CAMP: buying and using (hearts and speed are the phone's; luck is ours)
    campbuy: (uid, d) => tx(uid, w => {
      const K = kit(w), C = MR.camp, id = String(d.id || ''); at(w, C.lv, 0);
      if (Object.prototype.hasOwnProperty.call(C.arm, id)) { const t = id === 'vest' ? 1 : 2, a = K.arm | 0; if (a >= t) bad('You have that already.'); if (a < t - 1) bad('You need the vest first.'); spend(w, C.arm[id]); K.arm = t; return { arm: t }; }
      if (!Object.prototype.hasOwnProperty.call(C.items, id)) bad('No such thing.'); const G = K.cg && typeof K.cg === 'object' ? K.cg : (K.cg = {}); if ((G[id] | 0) >= C.max) bad('You cannot carry more of those.');
      spend(w, C.items[id]); G[id] = (G[id] | 0) + 1; return { n: G[id] };
    }),
    campuse: (uid, d) => tx(uid, w => {
      const K = kit(w), C = MR.camp, id = String(d.id || ''), G = K.cg || {}, now = Date.now(); if (!Object.prototype.hasOwnProperty.call(C.items, id) || (G[id] | 0) < 1) bad('You have none left.'); if (!w.mine) bad('You are not in the mine.');
      G[id] -= 1; if (id === 'luck') K.lk = Math.max(now, +K.lk || 0) + C.luckMs; if (id === 'rope' && K.pick >= need(C.lv)) w.mine = { ...w.mine, lv: C.lv, g: 0 };   // (the camp is off level 15)
      return { n: G[id], lk: +K.lk || 0, now };
    }),
    // THE CHEST at the bottom, once ever
    mchest: (uid) => tx(uid, w => {
      const K = kit(w); at(w, MR.levels, 2500); if (K.ch20) bad('It is empty.'); K.ch20 = 1; w.c += MR.chest; return { coins: MR.chest };
    }),
    // THE GOLD HOARDER's crown: d.do = start | worm | cart | guard | mend | end
    mhq: (uid, d) => tx(uid, w => {
      const K = kit(w), H = MR.hoard, k = String(d.do || ''), Q = K.hq && typeof K.hq === 'object' ? K.hq : { s: 0, p: 0 }; Q.s |= 0; Q.p |= 0;
      if (k === 'start') { at(w, MR.levels, 0); if (!K.ch20) bad('Not yet.'); if (Q.s < 1) Q.s = 1; }
      else if (Object.prototype.hasOwnProperty.call(H.at, k)) { const [lv, bit] = H.at[k]; if (Q.s !== 1) bad('Not yet.'); at(w, lv, 4000); Q.p |= bit; if (Q.p === 7) Q.s = 2; }
      else if (k === 'mend') { if (Q.s === 2) { if (K.gold < H.mend) bad('You need ' + H.mend + ' gold chunks.'); K.gold -= H.mend; Q.s = 3; } else if (Q.s < 3) bad('Not yet.'); }
      else if (k === 'end') { at(w, MR.levels, 0); if (Q.s < 3) bad('Not yet.'); if (Q.s === 3) { Q.s = 4; K.ring = 1; K.cry += H.cry; w.dec = w.dec || {}; w.dec[H.dec] = (w.dec[H.dec] | 0) + 1; } }
      else bad('No such thing.');
      K.hq = Q; return { s: Q.s, p: Q.p, gold: K.gold, cry: K.cry };
    }),
    // crystals for gold chunks at the Blacksmith's
    mcry: (uid, d) => tx(uid, w => {
      const K = kit(w), n = d.n | 0; if (!(n >= 1) || n > K.cry) bad('You have no crystals.');
      K.cry -= n; K.gold += n * MR.cryGold; return { got: n * MR.cryGold, gold: K.gold, cry: K.cry };
    }),
    // SMELTING IS A JOB (round 2, his ask): he takes every 10 chunks you carry now and the coins are ready 5 minutes later (smeltGet).
    // One job at a time. The phone draws him at the forge, the water and the anvil from the job's start time.
    // (26 Nov, his asks) d.n = how many lots of 10 you hand him (nothing sent = all you carry, as before); a bigger job takes longer
    // (smeltDur); and he rests for smeltCool after a job is DONE (start + its time, not when you collect) before he takes another.
    smelt: (uid, d) => tx(uid, w => {
      const K = kit(w), now = Date.now(); if (K.sm) bad('He is still working on your gold.');
      const wait = (+K.smd || 0) + MR.smeltCool - now; if (wait > 0) bad('He is resting. Come back in ' + Math.ceil(wait / 60000) + ' min.');
      const max = Math.floor(K.gold / MR.smeltIn), minL = Math.ceil(MR.smeltMin / MR.smeltIn); if (max < minL) bad('You need ' + MR.smeltMin + ' gold chunks.');
      const lots = d && d.n != null ? d.n : max; if (!Number.isInteger(lots) || lots < minL || lots > max) bad('You need at least ' + MR.smeltMin + ' gold chunks.');
      K.gold -= lots * MR.smeltIn; K.sm = { c: lots * MR.smeltOut, t: now, d: smeltDur(lots) }; return { job: K.sm, gold: K.gold, now };
    }),
    smeltGet: (uid) => tx(uid, w => {
      const K = kit(w), J = K.sm; if (!J) bad('He has nothing of yours.');
      const dur = J.d > 0 ? +J.d : MR.smeltMs, done = (+J.t || 0) + dur;
      if (Date.now() < done) bad('Your coins are not ready yet.');
      const c = Math.max(0, J.c | 0); w.c += c; delete K.sm; K.smd = done; return { coins: c, smd: done };
    }),
  };
};
module.exports.MR = MR;   // (4 Dec) the backpack reads cryGold (functions/inv.js NEED.mcry)
