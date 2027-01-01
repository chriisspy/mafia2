// CREATURE PARTS (31 Dec 2026, his ask: "some creatures drop items like a creature eye, creature skull, etc"). What the small creatures of the mine, the big ones of the deep levels and the creatures of the
// Forgotten Forest leave behind. THE SAME TABLE IS IN wild.js on the phone (PARTS): change both.
//   kit.pt = { id: how many }. In the backpack a part takes room like stone does, 32 to a slot (functions/inv.js: STACK 'pt_' + id), and is dropped, picked up and destroyed by the backpack's own ops.
//   worth: null = nobody buys them yet.
// THE PHONE ONLY SAYS "I killed one of these, here" (op wkill {k, wd, loc, x, y}). Everything else is decided here: can that kind live there, was it not too quick, has today's top been reached, and WHAT it leaves. A kill that
//   does not count is no error, it just leaves nothing. What it leaves lies on the ground like anything dropped from the backpack (wallet.drop, 10 minutes, only you see it) and is picked up with invPick.
//   wallet.wk = { d: the day, n: { kind: kills that counted today }, g: how far ahead of the clock the kills are, s: when the Old Stump last fell }
const PARTS = {
  shell: { name: 'Pebble Shell', rar: 'common', worth: null }, wing: { name: 'Bat Wing', rar: 'common', worth: null }, silk: { name: 'Pale Silk', rar: 'common', worth: null },
  eye: { name: 'Creature Eye', rar: 'rare', worth: null }, fang: { name: 'Worm Fang', rar: 'rare', worth: null }, core: { name: 'Stone Heart', rar: 'rare', worth: null },
  spore: { name: 'Glow Spore', rar: 'common', worth: null }, dust: { name: 'Moon Dust', rar: 'common', worth: null }, thorn: { name: 'Thorn Claw', rar: 'common', worth: null },
  skull: { name: 'Creature Skull', rar: 'very rare', worth: null }, heart: { name: 'Forest Heart', rar: 'very rare', worth: null }, mooneye: { name: 'Moon Eye', rar: 'super rare', worth: null },
};
const FOREST = 107, MINE = 105;   // the places' numbers in the game (forest.js FOREST, south.js MINE)
const MOON = .003;                // the Moon Eye: any creature of the forest
// lv: the levels of the mine it lives on (none: the forest). top: how many kills a day can leave something. leaves: [part, chance]: one kill leaves one thing at most
const KINDS = {
  mite: { lv: [5, 8], top: 60, leaves: [['shell', .2]] }, bat: { lv: [7, 12], top: 60, leaves: [['wing', .2]] }, hatch: { lv: [10, 15], top: 60, leaves: [['silk', .2]] },
  crawl: { lv: [16, 20], top: 60, leaves: [['eye', .1], ['skull', .02]] }, worm: { lv: [16, 20], top: 60, leaves: [['fang', .15]] }, guard: { lv: [16, 20], top: 60, leaves: [['core', .15]] },
  hound: { top: 40, leaves: [['thorn', .2], ['eye', .1], ['skull', .02]] }, spore: { top: 40, leaves: [['spore', .25]] }, moth: { top: 40, leaves: [['dust', .25]] },
  stump: { top: 8, gap: 100000, leaves: [['heart', .12]], else: [['thorn', 'spore'], 2, 4] },   // a big fight always gives something
};
const PACE = 900, BURST = 3, DROPS = 40;   // one kill every .9 s, three may come at once (one swing can fell two) | no more than this lie on the ground
// what one kill leaves: null or [part, how many]
function roll(k, r = Math.random) {
  const K = KINDS[k]; let u = r(); if (!K.lv) { if (u < MOON) return ['mooneye', 1]; u -= MOON; }
  for (const [id, p] of K.leaves) { if (u < p) return [id, 1]; u -= p; }
  if (!K.else) return null; const [L, a, b] = K.else; return [L[Math.floor(r() * L.length)], a + Math.floor(r() * (b - a + 1))];
}
const num = (v, lo, hi) => { const n = Math.round(+v); return v != null && Number.isFinite(n) ? Math.max(lo, Math.min(hi, n)) : null; };
module.exports = ({ tx, dayKey }) => ({
  wkill: (uid, d) => tx(uid, w => {
    d = d || {}; const k = String(d.k || ''), K = Object.prototype.hasOwnProperty.call(KINDS, k) ? KINDS[k] : null, now = Date.now(), x = num(d.x, -20000, 20000), y = num(d.y, -20000, 20000), loc = d.loc | 0; if (!K || x == null || y == null) return {};
    if (K.lv) { const M = w.mine, lv = M && M.v === 2 ? M.lv | 0 : 0; if (loc !== MINE || lv < K.lv[0] || lv > K.lv[1]) return {}; } else if (loc !== FOREST || !(w.q && (w.q.s | 0) >= 2)) return {};
    const day = dayKey(), S = w.wk && typeof w.wk === 'object' && w.wk.d === day ? w.wk : (w.wk = { d: day, n: {}, g: 0, s: (w.wk && +w.wk.s) || 0 }); if (!S.n || typeof S.n !== 'object') S.n = {};
    const g = Math.max(+S.g || 0, now); if (g - now > PACE * (BURST - 1)) return {}; if (K.gap && now - (+S.s || 0) < K.gap) return {}; if ((S.n[k] | 0) >= K.top) return {};
    S.g = g + PACE; S.n[k] = (S.n[k] | 0) + 1; if (K.gap) S.s = now;
    const got = roll(k); if (!got) return {}; const D = w.drop && typeof w.drop === 'object' ? w.drop : (w.drop = {}); if (Object.keys(D).length >= DROPS) return {};
    let id; do id = 'd' + now.toString(36) + Math.floor(Math.random() * 2176782336).toString(36).padStart(6, '0'); while (D[id]);
    const q = D[id] = { k: 'pt_' + got[0], n: got[1], wd: String(d.wd || '').replace(/[^-\w]/g, '').slice(0, 40), loc, x, y, t: now }; return { id, drop: q };
  }),
});
Object.assign(module.exports, { PARTS, KINDS, MOON, roll });
