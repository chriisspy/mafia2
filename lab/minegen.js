// THE MINE'S LAYOUT AND ITS MEMORY (8 Dec 2026, his ask: "make it so the levels are the same once you enter ... the gold chunks ONLY, not crystals,
// slowly start to regenerate one by one"; then "have the gold regenerate quicker and pay slightly more" and "crystals should regenerate at their
// current rate of rarity and randomness of location").
// ONE FILE FOR BOTH SIDES: the server requires it (functions/mine.js) and the phone loads it as functions/minegen.js (mine.js mineLoad), so the
// two can never disagree about where a level's walls, ladders, veins and crystals are. Every number lives in MR (passed in), never here.
//   EVERY PLAYER HAS THEIR OWN MINE (nobody else is in your cave), so the seed is per player: wallet.mn = { wk, s, L }
//     wk = the layout's week (MR.resetDays days, starting Monday 00:00 Sydney); s = its seed (a new random one each week); a level's seed = mix(s, lv)
//     L.l<lv> = what you have done to that level this week:
//       m  one letter per spot in the level's list (MR.rocks rocks, then MR.veins wall veins): 0 never broken, 1 broken (empty), 2 grown back
//       t  { s<i>: when it was broken } for the empty spots: they grow back from these, the oldest first: gold one every MR.regrowMs,
//          stone one every MR.stoneRegrowMs (each its own queue)
//       r  when the last gold spot grew back    rs  when the last stone spot grew back
//       d  the plain walls dug out: a bitset over the 22 x 17 cells, in hex
//       w  { w<cell>: when it was dug } for those walls: they grow back the oldest first, one every MR.wallRegrowMs   rw  when the last one did
//       c  { r<i> | w<cell>: 'e' | 'u' | 'd' } crystal rocks standing in the level, not broken yet (r<i> = on rock or vein spot i, w<cell> = where a wall was)
//       ct the last crystal tick looked at (MR.cryTickMs): each tick is one roll at the level's own odds, decided by the seed, so reading a level
//          again (the ladder, the lift, walking back in) never rolls anything new
//   (8 Dec, his "yes, regrow slowly") stone rocks and plain walls grow back too, slower than nothing and quicker than a week, so the daily dig tasks
//   (rock120 / rock300) can always be done; the whole layout is still new each week.
(function (root) {
  const W = 22, H = 17, N = W * H;
  const mci = (x, y) => y * W + x, inCave = (x, y) => x >= 2 && x <= W - 3 && y >= 3 && y <= H - 3;
  const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  const mix = (a, b) => { let h = Math.imul((a >>> 0) ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul((b | 0) + 0x632be5ab, 0xc2b2ae35); h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d); h ^= h >>> 12; h = Math.imul(h, 0x297a2d39); h ^= h >>> 15; return h >>> 0; };
  const rng = seed => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  const SALT = { geo: 11, kinds: 23, fill: 37, haz: 41, cry: 53 };
  const stream = (seed, k) => rng(mix(seed, SALT[k] * 7919));   // one stream per use, so a change to one never moves the others
  const shuffle = (a, rnd) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
  const levelSeed = (s, lv) => mix(s >>> 0, lv | 0);
  const roll = (odds, r) => { r *= 100; for (let i = 0; i < odds.length; i++) { r -= odds[i]; if (r < 0) return i; } return 0; };
  const isCry = k => k === 'e' || k === 'u' || k === 'd';
  const GOLDK = 'grGR', ORES = 'olm';
  // (24 Dec 2026, his ask: "obsidian rocks/stones in the wall ... lava rocks to get ember ores ... moonmoss") MR.ores = { o: { lv: [11, 12], n: 3 }, ... }: that many more
  // spots in the walls of those levels, after the gold veins in the list (so everything that was there is where it was). They grow back slowly, in a queue of their own (L.ro)
  const oreOf = (MR, lv) => { let k = ''; const O = MR.ores || {}; for (const c of ORES) if (O[c] && O[c].lv.includes(lv)) k += c.repeat(O[c].n); return k; };

  // the layout's week: Monday 00:00 Sydney, MR.resetDays long (7 = weekly)
  const FMT = {};
  // (11 Dec, his ask: "make the mine layouts change per person every few hours throughout the day") MR.resetHours set: the layout's turn is that many
  // hours long instead (counted from 00:00 UTC), numbered from 1e6 up so it can never be taken for a week's number. Each player still has their own seed.
  function week(now, MR) {
    if (MR.resetHours > 0) return 1e6 + Math.floor(now / (MR.resetHours * 36e5));
    const tz = MR.resetTz || 'Australia/Sydney', f = FMT[tz] || (FMT[tz] = new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' }));
    const s = f.format(new Date(now)), days = Date.UTC(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10)) / 864e5;
    return Math.floor((days + 3) / (MR.resetDays || 7));   // 1 Jan 1970 was a Thursday: + 3 makes a 7-day week start on a Monday
  }

  // what is in a level: MR.rocks rocks (s stone, g gold, r rich), then MR.veins wall veins (G gold, R rich)
  function kinds(MR, seed, lv) {
    const rnd = stream(seed, 'kinds'); let k = '';
    for (let i = 0; i < MR.rocks; i++) k += 'sgr'[roll(MR.rockOdds[lv - 1], rnd())];
    for (let i = 0; i < MR.veins; i++) k += rnd() * 100 < 10 + lv * 6 ? 'R' : 'G';
    return k + oreOf(MR, lv);
  }

  function flood(cell, sx, sy, stop) {   // steps from (sx, sy) over the open floor; -1 = cannot be reached
    const d = new Int16Array(N).fill(-1), q = [mci(sx, sy)]; d[q[0]] = 0;
    for (let h = 0; h < q.length; h++) { const c = q[h], cx = c % W, cy = (c / W) | 0; for (const [a, b] of DIRS) { const X0 = cx + a, Y0 = cy + b; if (X0 < 0 || Y0 < 0 || X0 >= W || Y0 >= H) continue; const i = mci(X0, Y0); if (d[i] >= 0 || cell[i] || (stop && stop(X0, Y0))) continue; d[i] = d[c] + 1; q.push(i); } }
    return d;
  }

  // (23 Dec 2026) MR.pipLv (12) = the level with Pip's cracked wall. It used to be the bottom one (MR.levels); the levels go on to 20 now (digDeep, below).
  // THE SHAPE OF A LEVEL (was mine.js mineGeo, word for word, with the seed's dice instead of Math.random): a wandering dig from where you come
  // in, the lift two squares along, one cave, the shaft down at the far end, open floor round the ladders, level 12's cracked wall, the veins.
  const GEO = new Map();
  function geo(MR, seed, lv) {
    const key = seed + ':' + lv; if (GEO.has(key)) return GEO.get(key);
    // level 12 MUST have its cracked wall (Pip's way in) all week: a cave with no wall that fits is dug again from the next seed (1 in 10 or so)
    let G = null; for (let a = 0; a < 40 && !(G && (lv > MR.pipLv ? G.ok : G.crack || lv !== MR.pipLv)); a++) G = (lv > MR.pipLv ? digDeep : dig)(MR, seed, lv, a ? mix(seed, a) : seed);
    if (GEO.size > 64) GEO.delete(GEO.keys().next().value); GEO.set(key, G); return G;
  }
  function dig(MR, seed, lv, gseed) {
    const rnd = stream(gseed, 'geo'), R = n => Math.floor(rnd() * n), cell = new Uint8Array(N).fill(1), keep = new Set();
    const isFloor = (x, y) => x >= 0 && y >= 0 && x < W && y < H && !cell[mci(x, y)];
    let ex, ey;
    if (lv === 1) { ex = 11; ey = H - 3; cell[mci(ex, H - 2)] = 0; cell[mci(ex, H - 1)] = 0; keep.add(mci(ex - 1, H - 2)).add(mci(ex + 1, H - 2)); }
    else { ex = 5 + R(W - 10); ey = 7 + R(H - 11); keep.add(mci(ex, ey - 1)).add(mci(ex, ey - 2)).add(mci(ex, ey - 3)); }
    let x = ex, y = ey, dx = 0, dy = -1, n = 0; const want = 92 + lv * 3;
    const carve = (cx, cy) => { for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const X0 = cx + a, Y0 = cy + b; if (inCave(X0, Y0) && !keep.has(mci(X0, Y0)) && cell[mci(X0, Y0)]) { cell[mci(X0, Y0)] = 0; n++; } } };
    cell[mci(ex, ey)] = 0; n++;
    for (let it = 0; it < 4000 && n < want; it++) { carve(x, y); if (rnd() < .42) [dx, dy] = DIRS[R(4)];
      const nx = x + dx, ny = y + dy; if (inCave(nx, ny) && inCave(nx + 1, ny + 1)) { x = nx; y = ny; } else [dx, dy] = [-dx, -dy];
      if (it % 90 === 89) { const f = []; for (let i = 0; i < N; i++) if (!cell[i]) f.push(i); const c = f[R(f.length)]; x = c % W; y = (c / W) | 0; } }
    if (lv > 1) cell[mci(ex, ey - 1)] = 1;
    const lift = [ex + 2, ey - 1]; cell[mci(lift[0], lift[1])] = 1; keep.add(mci(lift[0], lift[1]));
    for (const a of [-1, 0, 1]) { const X0 = lift[0] + a, Y0 = lift[1] + 1; if (inCave(X0, Y0) && !keep.has(mci(X0, Y0))) cell[mci(X0, Y0)] = 0; }
    for (let guard = 0; guard < 12; guard++) { const d = flood(cell, ex, ey); let lost = false; for (let i = 0; i < N; i++) if (!cell[i] && d[i] < 0) { lost = true; break; } if (!lost) break;
      const prev = new Int32Array(N).fill(-1), q = []; for (let i = 0; i < N; i++) if (d[i] >= 0) { prev[i] = i; q.push(i); } let hit = -1;
      for (let h = 0; h < q.length && hit < 0; h++) { const c = q[h], cx = c % W, cy = (c / W) | 0; for (const [a2, b2] of DIRS) { const X0 = cx + a2, Y0 = cy + b2, i = mci(X0, Y0); if (!inCave(X0, Y0) || prev[i] >= 0 || keep.has(i)) continue; prev[i] = c; if (!cell[i]) { hit = i; break; } q.push(i); } }
      if (hit < 0) break; for (let c = prev[hit]; d[c] < 0; c = prev[c]) cell[c] = 0; }
    let shaft = null;
    if (lv < MR.pipLv) { const d = flood(cell, ex, ey); let best = -1, bd = -1; for (let i = 0; i < N; i++) if (d[i] > bd && !(lv === 1 && ((i / W) | 0) >= H - 2) && Math.max(Math.abs(i % W - ex), Math.abs(((i / W) | 0) - ey)) >= 4) { bd = d[i]; best = i; } if (best >= 0) shaft = [best % W, (best / W) | 0]; }
    for (const [cx, cy, top] of [shaft ? [shaft[0], shaft[1], -1] : null, lv > 1 ? [ex, ey, 0] : null].filter(Boolean)) for (let b = top; b <= 1; b++) for (let a = -1; a <= 1; a++) { const X0 = cx + a, Y0 = cy + b; if (inCave(X0, Y0) && !keep.has(mci(X0, Y0))) cell[mci(X0, Y0)] = 0; }
    // level 12's cracked wall (was mine.js crackPick): a tall wall face you can walk up to, away from the ladder
    let crack = null;
    if (lv === MR.pipLv) { const Wl = (x0, y0) => x0 < 0 || y0 < 0 || x0 >= W || y0 >= H || !!cell[mci(x0, y0)], c = [], d = [];
      for (let y0 = 4; y0 <= H - 4; y0++) for (let x0 = 3; x0 <= W - 4; x0++) { if (!cell[mci(x0, y0)] || keep.has(mci(x0, y0)) || !isFloor(x0, y0 + 1) || !Wl(x0, y0 - 1) || !Wl(x0, y0 - 2)) continue;
        if (Math.max(Math.abs(x0 - ex), Math.abs(y0 + 1 - ey)) <= 3) continue; (Wl(x0 - 1, y0) && Wl(x0 + 1, y0) ? c : d).push([x0, y0]); }
      const L = c.length ? c : d; if (L.length) { const [gx, gy] = L[Math.floor(rnd() * L.length)]; crack = { i: mci(gx, gy), gx, gy }; keep.add(mci(gx, gy - 1)).add(mci(gx, gy - 2)); } }
    // THE VEINS (were placed by mine.js mineFill): walls whose face you can see first (floor to the south), then any other wall you can dig
    const faces = [], more = [];
    for (let y0 = 3; y0 <= H - 3; y0++) for (let x0 = 2; x0 <= W - 3; x0++) { const i = mci(x0, y0); if (!cell[i] || keep.has(i) || (crack && crack.i === i)) continue;
      if (isFloor(x0, y0 + 1)) faces.push(i); else if (DIRS.some(([a, b]) => isFloor(x0 + a, y0 + b))) more.push(i); }
    const vr = stream(seed, 'fill'); shuffle(faces, vr); shuffle(more, vr); const pool = more.concat(faces), veins = [];
    const VN = MR.veins + oreOf(MR, lv).length; for (let j = 0; j < VN && pool.length; j++) veins.push(pool.pop());
    // (23 Dec 2026) level 12 has a way down too. Looked for LAST, with no dice and nothing dug or filled in, so its cave, its crack and its veins are what they always were: the
    // farthest bit of open floor with floor all round it (8 squares if there is one, then as many as can be), clear of the crack, that shuts nothing off when nobody can walk over it
    if (lv === MR.pipLv && MR.levels > lv) { const d = flood(cell, ex, ey), L = []; for (let i = 0; i < N; i++) { const x0 = i % W, y0 = (i / W) | 0; if (d[i] < 0 || Math.max(Math.abs(x0 - ex), Math.abs(y0 - ey)) < 4 || Math.max(Math.abs(x0 - lift[0]), Math.abs(y0 - lift[1])) < 3 || (crack && Math.max(Math.abs(x0 - crack.gx), Math.abs(y0 - 1 - crack.gy)) < 3)) continue;
        let n = 0; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) if (isFloor(x0 + a, y0 + b)) n++; if (isFloor(x0, y0 + 1)) L.push([n * 100 + d[i], i]); }
      L.sort((p, q) => q[0] - p[0] || p[1] - q[1]);
      for (const [, i] of L) { cell[i] = 1; const e = flood(cell, ex, ey); cell[i] = 0; let cut = false; for (let j = 0; j < N; j++) if (j !== i && d[j] >= 0 && e[j] < 0) { cut = true; break; } if (!cut) { shaft = [i % W, (i / W) | 0]; break; } } }
    return { lv, seed, cell, keep, entry: [ex, ey], lift, shaft, crack, veins, st: null };
  }
  /* ---------- LEVELS 13 TO 20 (23 Dec 2026, his ask: "even scarier/dangerous levels that go past level 12 and go to level 20 ... different level staging ... so the players can
     dodge/maneuver through the level"). The same stone, rocks and veins as ever, but each level has a SHAPE of its own and one main danger (MINE-DEEP-PLAN.md), all from the level's seed:
       13 the cart run: three long rail tunnels with pockets       14 the steam halls: walls with two gaps, steam across them in turn
       15 the drop: a pit, bridges of loose slabs, one solid ledge  16 the warren: little rooms in a net of tunnels (the crawlers)
       17 the worm's hall: one great hall, boardwalks it cannot dig  18 the rail yard: carts up and down, cover between them
       19 the keep: a ring round a ring round a hall (the guards)    20 the heart: a lake of fire, an island of gold in it, everything at once
     G.st = what the phone builds the danger from: hole (a pit), fire (lava), slabs (loose stones over either), lanes (carts), jets (steam), nests, guards (where creatures sleep),
     plank (floor nothing digs through), clear (no rock may stand there). The way down never needs a wall dug and never crosses a hole or fire without a slab or solid floor. */
  function digDeep(MR, seed, lv, gseed) {
    const rnd = stream(gseed, 'geo'), R = n => Math.floor(rnd() * n), cell = new Uint8Array(N).fill(1), keep = new Set(), flip = R(2) === 1, fx = x => flip ? W - 1 - x : x;
    const hole = new Set(), fire = new Set(), slabs = new Set(), plank = new Set(), clear = new Set(), lanes = [], jets = [], nests = [], guards = [], pillars = []; let chest = null;
    const isFloor = (x, y) => x >= 0 && y >= 0 && x < W && y < H && !cell[mci(x, y)], I = (x, y) => mci(fx(x), y);
    const open = (x0, y0, x1, y1) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (inCave(fx(x), y)) cell[I(x, y)] = 0; };
    const wall = (x0, y0, x1, y1) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (inCave(fx(x), y)) cell[I(x, y)] = 1; };
    const lane = (x0, y0, x1, y1) => { const c = [], dx = Math.sign(x1 - x0), dy = Math.sign(y1 - y0); for (let x = x0, y = y0; ; x += dx, y += dy) { c.push(I(x, y)); cell[I(x, y)] = 0; clear.add(I(x, y)); if (x === x1 && y === y1) break; }
      const a = [fx(x0 - dx), y0 - dy], b = [fx(x1 + dx), y1 + dy]; for (const q of [a, b]) { cell[mci(...q)] = 1; keep.add(mci(...q)); } lanes.push({ c, a, b }); };
    const jet = (x, y, dx, dy, n, ph) => { const c = []; for (let i = 1; i <= n; i++) { if (cell[I(x + dx * i, y + dy * i)]) break; c.push(I(x + dx * i, y + dy * i)); } if (!c.length || !cell[I(x, y)]) return; for (const i of c) clear.add(i); keep.add(I(x, y)); jets.push({ x: fx(x), y, dx: flip ? -dx : dx, dy, c, ph }); };
    let E = null, D = null;   // where you come in and where the way down is: [left, right, y] of the row it may stand on, in the plan's own coordinates
    if (lv === 13) {
      open(2, 4, 6, 6); lane(8, 5, 19, 5); open(7, 6, 8, 6); lane(2, 9, 19, 9); open(18, 6, 19, 8); open(2, 10, 3, 12); lane(2, 13, 13, 13); open(15, 12, 19, 14); open(13, 12, 14, 12);
      for (const [y, a, b] of [[5, 9, 17], [9, 4, 17], [13, 4, 12]]) for (const s of [-1, 1]) for (let x = a + (s > 0 ? 0 : 1 + R(2)); x <= b; x += 5 + R(2)) { const n = 3, x1 = Math.min(b, x + n - 1); if (x1 - x < 1) continue; open(x, y + s, x1, y + s); clear.add(I(x + R(x1 - x + 1), y + s)); }
      clear.add(I(7, 6)).add(I(8, 6)).add(I(13, 12)).add(I(14, 12)); E = [2, 6, 4]; D = [16, 18, 13];
    } else if (lv === 14) {
      open(2, 4, 19, 14); const bars = flip ? [7, 11, 15] : [6, 10, 14 + R(2)], hi = R(2);
      bars.forEach((x, n) => { wall(x, 3, x, 14); const lo = (n + hi) % 2, g = [lo ? 6 + R(2) : 4 + R(2), lo ? 12 + R(2) : 10 + R(2)]; g.forEach((y, j) => { open(x, y, x, y + 1); clear.add(I(x - 1, y)).add(I(x - 1, y + 1)).add(I(x + 1, y)).add(I(x + 1, y + 1)); if (y > 4) jet(x, y - 1, 0, 1, 2, j * .5 + n * .17); else jet(x, y + 2, 0, -1, 2, j * .5 + n * .17); });
        const my = g[0] + 3; if (n < 2 && cell[I(x, my)]) jet(x, my, 1, 0, 3, .25 + n * .3); });
      E = [2, 5, 4]; D = [17, 18, 9 + R(4)];
    } else if (lv === 15) {
      open(2, 5, 6, 14); open(14, 3, 19, 14); open(7, 3, 13, 14); const b1 = 6 + R(2), b2 = 10 + R(2);
      for (let y = 3; y <= 14; y++) { const a = 7 + (R(3) === 0 ? 1 : 0), b = 13 - (R(3) === 0 ? 1 : 0); for (let x = a; x <= b; x++) hole.add(I(x, y)); }
      wall(2, 3, 9, 3); wall(2, 4, 7, 4); for (let x = 2; x <= 9; x++) for (let y = 3; y <= 4; y++) if (cell[I(x, y)]) hole.delete(I(x, y));
      for (let x = 6; x <= 14; x++) { hole.delete(I(x, 14)); clear.add(I(x, 14)); }
      const mid = 9 + R(2); for (let y = b1 + 1; y <= b2 - 1; y++) for (let x = mid; x <= mid + 1; x++) hole.delete(I(x, y));
      for (const y of [b1, b2]) for (let x = 7; x <= 13; x++) if (hole.has(I(x, y))) slabs.add(I(x, y));
      for (const y of [b1, b2]) for (const x of [5, 6, 14, 15]) { cell[I(x, y)] = 0; hole.delete(I(x, y)); clear.add(I(x, y)); }
      const dy = R(2) ? 5 + R(2) : 10 + R(2), py = dy < 8 ? 9 + R(2) : 6; wall(14, 3, 19, 3); wall(17, py, 18, py + 1); wall(3, 9 + R(2), 4, 11); wall(2, 14, 3, 14); if (R(2)) wall(19, 13, 19, 14); else wall(19, 4, 19, 5);
      E = [2, 5, 5]; D = [16, 18, dy];
    } else if (lv === 16) {
      const X = [2, 7, 12, 17], Y = [4, 8, 12], link = [], e = 1 + R(2), at = (c, r) => c + r * 4;
      for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) { open(X[c], Y[r], X[c] + 2, Y[r] + 2); if (R(3) && !(r === 0 && c === e)) { const a = R(4); wall(X[c] + (a & 1) * 2, Y[r] + (a >> 1) * 2, X[c] + (a & 1) * 2, Y[r] + (a >> 1) * 2); }
        if (c < 3) link.push([c, r, 1, 0]); if (r < 2) link.push([c, r, 0, 1]); }
      shuffle(link, rnd); const up = [...Array(12).keys()], root = i => up[i] === i ? i : root(up[i]), deg = Array(12).fill(0);
      const join = ([c, r, a, b]) => { deg[at(c, r)]++; deg[at(c + a, r + b)]++; if (a) open(X[c] + 2, Y[r] + 1, X[c + 1], Y[r] + 1); else open(X[c] + 1, Y[r] + 2, X[c] + 1, Y[r + 1]); clear.add(I(X[c] + (a ? 3 : 1), Y[r] + (a ? 1 : 3))); if (a) clear.add(I(X[c] + 4, Y[r] + 1)); };
      const rest = []; for (const l of link) { const a = root(at(l[0], l[1])), b = root(at(l[0] + l[2], l[1] + l[3])); if (a === b) { rest.push(l); continue; } up[a] = b; join(l); }
      for (const l of rest) if (deg[at(l[0], l[1])] < 2 || deg[at(l[0] + l[2], l[1] + l[3])] < 2 || R(3) === 0) join(l);   // no dead ends: there is always another way round
      const q = shuffle([[0, 1], [3, 1], [0, 2], [3, 2], [1, 2], [2, 2]].slice(), rnd), dn = q.find(p => p[1] === 2); D = [X[dn[0]] + 1, X[dn[0]] + 1, Y[2] + 1];
      for (const p of q) if (p !== dn && nests.length < 4) nests.push(I(X[p[0]] + 1, Y[p[1]] + 1)); E = flip ? [X[e] - 1, X[e] + 2, 4] : [X[e], X[e] + 3, 4]; open(E[0], 4, E[1], 4);
    } else if (lv === 17) {
      for (let y = 3; y <= 14; y++) for (let x = 2; x <= 19; x++) if (((x - 10.5) / 9) ** 2 + ((y - 9) / 5.7) ** 2 < 1 + (rnd() - .5) * .16) open(x, y, x, y);
      const e = 4 + R(2); open(e - 1, 5, e + 4, 7); wall(e - 1, 3, e + 4, 4); E = [e, e + 3, 5];
      for (const [x, y] of [[8 + R(2), 6 + R(2)], [13 + R(2), 5 + R(2)], [6 + R(2), 11], [11 + R(2), 10 + R(2)]]) { wall(x, y, x + 1, y + 1); pillars.push(I(x, y)); }
      D = [15, 17, 11]; const pk = (x, y, w, h) => { for (let b = 0; b < h; b++) for (let a = 0; a < w; a++) if (isFloor(fx(x + a), y + b)) plank.add(I(x + a, y + b)); };
      pk(e - 1, 5, 6, 2); pk(4, 9 + R(2), 2, 2); pk(10 + R(2), 8, 2, 2); pk(9 + R(2), 13, 3, 1); pk(14, 10, 5, 3); pk(16, 7, 2, 2); nests.push(I(3, 9), I(17, 9)); guards.push(I(9, 9), I(13, 12));
    } else if (lv === 18) {
      open(2, 4, 19, 14); const L = flip ? [7, 11, 14] : [6, 10, 14]; for (const x of L) if (R(2)) lane(x, 3, x, 14); else lane(x, 14, x, 3);
      for (const [a, b] of [[2, L[0] - 1], [L[0] + 1, L[1] - 1], [L[1] + 1, L[2] - 1], [15, 19]]) { let y = a === 2 ? 7 : 4 + R(2); while (y <= 13) { const w = a === 2 || a === 15 ? 2 : 1 + R(2), x = R(2) ? a + (a === 2 ? 0 : 0) : b - w + 1; wall(x, y, x + w - 1, y); y += 3 + R(2); } }
      for (const x of L) for (const s of [-1, 1]) for (let y = 4; y <= 14; y += 3) clear.add(I(x + s, y));
      nests.push(I(8, 13), I(12, 5), I(17, 13), I(18, 5)); guards.push(I(12, 9)); E = [2, 5, 4]; D = [17, 18, 8 + R(4)];
    } else if (lv === 19) {
      open(2, 4, 19, 14); wall(4, 6, 17, 12); open(5, 7, 16, 11); wall(7, 8, 8, 10); wall(13, 8, 14, 10); if (R(2)) { wall(9, 8, 9, 8); wall(12, 10, 12, 10); } else { wall(9, 10, 9, 10); wall(12, 8, 12, 8); }
      const T = [[6 + R(2), 6], [13 + R(2), 6], [6 + R(2), 12], [13 + R(2), 12]], sh = R(2); T.forEach(([x, y], n) => { open(x, y, x + 1, y); for (const a of [0, 1]) for (const b of [-1, 0, 1]) clear.add(I(x + a, y + b)); if (n % 2 === sh) jet(x - 1, y, 1, 0, 2, n * .25); });
      open(4, 9, 4, 9); open(17, 9, 17, 9); clear.add(I(4, 9)).add(I(17, 9)); for (const x of [10, 11]) wall(x, 4, x, 4);
      guards.push(I(10, 11), I(15, 14)); nests.push(I(18, 5), I(3, 13), I(18, 12)); E = [2, 5, 4]; D = [10, 11, 9];
    } else {
      open(2, 6, 19, 14); open(7, 3, 19, 6); const cx = 11.5, cy = 9; for (let y = 3; y <= 14; y++) for (let x = 2; x <= 19; x++) { const q = ((x - cx) / 5) ** 2 + ((y - cy) / 3.6) ** 2, p = ((x - cx) / 3) ** 2 + ((y - cy) / 2.1) ** 2; if (q < 1 && p >= 1) { cell[I(x, y)] = 0; fire.add(I(x, y)); } }
      wall(11, 9, 13, 9); pillars.push(I(12, 9), I(13, 9)); const solid = R(2), wy = solid ? 1 : -1;   // one way to the island is solid stone, with steam across it; two are loose slabs
      for (let k = 1; k < 6; k++) for (const [x, y, s] of [[11, 9 + wy * k, 0], [12, 9 - wy * k, 1], [11.5 + k + 1.5, 9, 1]]) { const i = I(Math.floor(x), y); if (fire.has(i)) { if (s) slabs.add(i); else fire.delete(i); } }
      for (let k = 2; k < 6; k++) { clear.add(I(11, 9 + wy * k)); clear.add(I(12, 9 - wy * k)); } for (const x of [9, 10, 13, 14, 16, 17]) clear.add(I(x, 9));
      { const a = Math.min(fx(9), fx(10)); chest = [(a + 1) * 16, 9 * 16 + 14, flip ? -1 : 1]; for (const x of [9, 10]) for (const y of [9, 10]) clear.add(I(x, y)); }   // THE CHEST on the island (24 Dec 2026, hoarder.js): its foot in the mine's own dots, and the side the rock is on
      lane(4, 14, 19, 14); jet(11, 9, 0, wy, 4, .1);
      for (const x of shuffle([6, 8, 15, 17], rnd).slice(0, 3)) wall(x, 13, x, 13); { const [x, y, h] = [[18, 8, 1], [19, 9, 1], [18, 6, 0], [19, 5, 2]][R(4)]; wall(x, y, x, y + h); } { const [x, y, w] = [[8, 3, 1], [10, 3, 2], [13, 3, 1], [15, 4, 0]][R(4)]; wall(x, y, x + w, y); } nests.push(I(18 - R(3), 4), I(17, 11 + R(2)), I(8 + R(3), 4)); guards.push(I(18, 7), I(4, 10 + R(2))); E = [2, 5, 6]; D = null;
    }
    // where you come in: the ladder on a wall, the lift two squares along, floor in front of both, solid rock over them
    const lo = Math.min(fx(E[0]), fx(E[1])), ex = lo, ey = E[2]; for (let x = ex - 1; x <= ex + 3; x++) for (let y = 3; y < ey; y++) if (inCave(x, y)) { cell[mci(x, y)] = 1; keep.add(mci(x, y)); hole.delete(mci(x, y)); }
    for (let x = ex; x <= ex + 3; x++) { cell[mci(x, ey)] = 0; hole.delete(mci(x, ey)); fire.delete(mci(x, ey)); } for (let k = 1; k <= 3; k++) keep.add(mci(ex, ey - k)); const lift = [ex + 2, ey - 1]; keep.add(mci(...lift));
    let shaft = null; if (D) { const x = D[0] + R(D[1] - D[0] + 1), y = D[2]; shaft = [fx(x), y]; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) if (inCave(shaft[0] + a, y + b)) { const i = mci(shaft[0] + a, y + b); cell[i] = 0; hole.delete(i); fire.delete(i); } }
    for (const s of [hole, fire]) for (const i of s) if (cell[i]) s.delete(i); for (const i of slabs) if (!hole.has(i) && !fire.has(i)) slabs.delete(i);
    const bad = (x, y) => { const i = mci(x, y); return (hole.has(i) || fire.has(i)) && !slabs.has(i); }, hard = (x, y) => hole.has(mci(x, y)) || fire.has(mci(x, y));
    // every bit of floor can be walked to; a scrap that cannot is rock again
    const d = flood(cell, ex, ey, bad); for (let i = 0; i < N; i++) if (!cell[i] && d[i] < 0 && !hole.has(i) && !fire.has(i)) cell[i] = 1;
    const goal = shaft || [fx(11), solidGoal()]; function solidGoal() { return isFloor(fx(11), 10) && !hard(fx(11), 10) ? 10 : 8; }
    const near = (i, p, r) => Math.max(Math.abs(i % W - p[0]), Math.abs(((i / W) | 0) - p[1])) <= r, ok = d[mci(...goal)] >= 0 && !flood(cell, ex, ey, hard).every((v, i) => v < 0 || !near(i, goal, 1));   // and one way there is solid all the way (no slab)
    const real = i => !cell[i] && d[i] >= 0 && !hole.has(i) && !fire.has(i) && !near(i, [ex, ey], 5) && !(shaft && near(i, shaft, 1)), tidy = L => { const o = []; for (const i of L) { let b = -1, bd = 99; for (let j = 0; j < N; j++) if (real(j) && !clear.has(j) && !o.includes(j)) { const q = Math.hypot(j % W - i % W, ((j / W) | 0) - ((i / W) | 0)); if (q < bd) { bd = q; b = j; } } if (b >= 0) { o.push(b); clear.add(b); } } return o; };
    const nests1 = tidy(nests), guards1 = tidy(guards);
    // the veins: walls whose face you can see and stand at first; on level 20 the island's own rock before all others
    const stand = (x, y) => isFloor(x, y) && !hard(x, y) && d[mci(x, y)] >= 0, faces = [], more = [];
    for (let y0 = 3; y0 <= H - 3; y0++) for (let x0 = 2; x0 <= W - 3; x0++) { const i = mci(x0, y0); if (!cell[i] || keep.has(i) || pillars.includes(i)) continue; if (stand(x0, y0 + 1)) faces.push(i); else if (DIRS.some(([a, b]) => stand(x0 + a, y0 + b))) more.push(i); }
    const vr = stream(seed, 'fill'); shuffle(faces, vr); shuffle(more, vr); const pool = more.concat(faces, pillars.filter(i => cell[i])), veins = [], VN = MR.veins + oreOf(MR, lv).length; for (let j = 0; j < VN && pool.length; j++) veins.push(pool.pop());
    // now and then level 20 has fewer walls to stand at than veins (1 cave in 30): a lone rock on the open floor holds the last one. No dice, solid floor all round it (it shuts
    // nothing off and stands in nobody's way), as far from the other veins as it can be. Every cave with its 8 veins never comes here and is what it was
    while (veins.length < VN) { let b = -1, bd = -1; for (let i = 0; i < N; i++) { const x = i % W, y = (i / W) | 0; if (!real(i) || clear.has(i)) continue; let all = true; for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) if (!real(mci(x + u, y + v)) || lanes.some(l => l.c.includes(mci(x + u, y + v)))) all = false;
        if (!all) continue; const q = Math.min(99, ...veins.map(j => Math.hypot(j % W - x, ((j / W) | 0) - y))); if (q > bd) { bd = q; b = i; } } if (b < 0) break; cell[b] = 1; veins.push(b); }
    // THE CAMP's doorway (24 Dec 2026, level 15): a wall square with solid rock over and beside it and safe floor in front, the nearest one to where you arrive. No dice are thrown, so the level is what it was
    let camp = null; if (MR.camp && lv === MR.camp.lv) { let bd = 1e9; for (let y0 = 4; y0 <= H - 4; y0++) for (let x0 = 2; x0 <= W - 3; x0++) { const wl = (x, y) => cell[mci(x, y)] && !veins.includes(mci(x, y)), k = mci(x0, y0 + 1);
        if (!wl(x0, y0) || keep.has(mci(x0, y0)) || !cell[mci(x0, y0 - 1)] || !cell[mci(x0, y0 - 2)] || !wl(x0 - 1, y0) || !wl(x0 + 1, y0) || pillars.includes(mci(x0, y0)) || !stand(x0, y0 + 1) || clear.has(k) || Math.abs(x0 - ex) < 2 && Math.abs(y0 - ey) < 3 || Math.abs(x0 - lift[0]) < 2 && Math.abs(y0 - lift[1]) < 2 || shaft && near(k, shaft, 1)) continue;
        const q = d[k] + (stand(x0 - 1, y0 + 1) && stand(x0 + 1, y0 + 1) ? 0 : 6); if (q < bd) { bd = q; camp = [x0, y0]; } }
      if (!camp) camp = [ex + 3, ey - 1]; keep.add(mci(camp[0], camp[1])).add(mci(camp[0], camp[1] - 1)); for (const a of [-1, 1]) keep.add(mci(camp[0] + a, camp[1])); for (const a of [-1, 0, 1]) for (const b of [1, 2]) clear.add(mci(camp[0] + a, camp[1] + b)); }
    return { lv, seed, cell, keep, entry: [ex, ey], lift, shaft, crack: null, camp, veins, ok, st: { hole: [...hole], fire: [...fire], slabs: [...slabs], lanes, jets, nests: nests1, guards: guards1, plank: [...plank], clear: [...clear], goal, chest } };
  }
  // a plain wall the server will pay for: a wall of the layout, inside the cave, not kept (ladder, lift, crack), not a vein (those are spots)
  const wallOk = (G, c) => Number.isInteger(c) && c >= 0 && c < N && inCave(c % W, (c / W) | 0) && G.cell[c] === 1 && !G.keep.has(c) && !(G.crack && G.crack.i === c) && !G.veins.includes(c);
  // no crystal may stand on or beside a ladder, the lift or the crack (the paths stay clear)
  const nearStop = (G, c) => { const x = c % W, y = (c / W) | 0, nr = (p, r) => !!p && Math.max(Math.abs(p[0] - x), Math.abs(p[1] - y)) <= r;
    return nr(G.entry, 1) || nr(G.shaft, 1) || nr(G.lift, 1) || (!!G.crack && Math.max(Math.abs(G.crack.gx - x), Math.abs(G.crack.gy + 1 - y)) <= 1); };

  /* ---------- the memory ---------- */
  const DN = Math.ceil(N / 4);
  const dugHas = (L, c) => { const h = L.d.charAt(c >> 2); return !!h && ((parseInt(h, 16) >> (c & 3)) & 1) === 1; };
  const dugSet = (L, c) => { const d = L.d.padEnd(DN, '0'), j = c >> 2; L.d = (d.slice(0, j) + (parseInt(d[j], 16) | (1 << (c & 3))).toString(16) + d.slice(j + 1)).replace(/0+$/, ''); };
  const dugClear = (L, c) => { const d = L.d.padEnd(DN, '0'), j = c >> 2; L.d = (d.slice(0, j) + (parseInt(d[j], 16) & ~(1 << (c & 3))).toString(16) + d.slice(j + 1)).replace(/0+$/, ''); };
  const dugList = L => { const o = []; for (let j = 0; j < L.d.length; j++) { const v = parseInt(L.d[j], 16); for (let b = 0; b < 4; b++) if (v & (1 << b)) o.push(j * 4 + b); } return o; };
  const cryWaiting = (mn, K) => { let n = (K && K.cs ? K.cs.length : 0); for (const L of Object.values(mn.L || {})) if (L && L.c) for (const v of Object.values(L.c)) if (isCry(v)) n++; return n; };

  // this week's mine for a wallet (migrate on read: an old wallet has none). A new week = a new seed; crystals found but not broken carry over in kit.cs
  function ready(w, K, MR, now, rnd) {
    const wk = week(now, MR); let mn = w.mn;
    if (!mn || typeof mn !== 'object' || mn.wk !== wk || !(Number.isInteger(mn.s) && mn.s >= 0)) {
      if (mn && mn.L && typeof mn.L === 'object') for (const L of Object.values(mn.L)) if (L && L.c) for (const v of Object.values(L.c)) if (isCry(v) && K.cs.length < MR.cryKeep) K.cs += v;
      mn = w.mn = { wk, s: Math.floor((rnd || Math.random)() * 2147483647), L: {} };
    }
    if (!mn.L || typeof mn.L !== 'object') mn.L = {};
    return mn;
  }
  function level(mn, lv, n, now, MR) {
    const key = 'l' + lv; let L = mn.L[key]; const fresh = !L || typeof L !== 'object'; if (fresh) L = mn.L[key] = {};
    let m = typeof L.m === 'string' ? L.m.replace(/[^012]/g, '0') : ''; if (m.length < n) m += '0'.repeat(n - m.length); L.m = m.slice(0, n);
    if (!L.t || typeof L.t !== 'object') L.t = {}; if (!L.c || typeof L.c !== 'object') L.c = {};
    for (const x of Object.keys(L.c)) if (!isCry(L.c[x])) delete L.c[x];
    L.d = typeof L.d === 'string' && /^[0-9a-f]*$/.test(L.d) ? L.d : ''; L.r = +L.r || 0; L.ro = +L.ro || 0; L.rs = +L.rs || 0; L.rw = +L.rw || 0;
    if (!L.w || typeof L.w !== 'object') L.w = {};
    if (!(L.ct >= 0)) L.ct = Math.floor(now / MR.cryTickMs);   // crystal ticks start the first time you are here: nothing is owed from before
    return L;
  }

  // TIME PASSES: called every time a level is read or a rock is broken (server), and every moment on the phone (it only draws what comes back).
  // Gold: the oldest empty gold spot comes back first, then one every MR.regrowMs (never under a crystal standing there).
  // Stone: the same, its own queue, one every MR.stoneRegrowMs. Plain walls: the oldest dug first, one every MR.wallRegrowMs, never beside a ladder,
  //   the lift or the crack (nearStop), never under a crystal, and only one whose filling cuts no other dug square off from the ladder (so a tunnel
  //   fills from its far end back, and never seals a pocket). Where YOU stand the phone waits to show it until you step off (mine.js mineShow).
  // Crystals: every MR.cryTickMs is one roll at the level's own odds (MR.cryOdds, the same as a break), decided by the seed and the tick's number;
  // a find stands on an empty rock spot picked the same way. Never while MR.cryKeep crystals already wait for you.
  function queue(list, last, ms, now, skip, grow) {   // [[id, time broken]] oldest first; returns [when the last one grew, the next one due]
    list.sort((a, b) => a[1] - b[1] || a[0] - b[0]); let nb = last;
    for (const [i, t] of list) { if (skip(i)) continue; const due = Math.max(t, nb) + ms; if (due > now) return [nb, { i, at: due }]; grow(i); nb = due; }
    return [nb, null];
  }
  function pass(MR, mn, K, lv, L, k, seed, now, regrowMs) {
    const back = [], born = [], walls = [], gold = [], stone = [], ore = [];
    if (!L.w || typeof L.w !== 'object') L.w = {};
    for (const key of Object.keys(L.t)) { const i = +key.slice(1); if (key[0] !== 's' || !(i >= 0 && i < k.length) || L.m[i] !== '1' || !(GOLDK.includes(k[i]) || ORES.includes(k[i]) || k[i] === 's')) { delete L.t[key]; continue; } (k[i] === 's' ? stone : ORES.includes(k[i]) ? ore : gold).push([i, +L.t[key] || 0]); }
    for (let i = 0; i < k.length; i++) if (L.m[i] === '1' && k[i] === 's' && L.t['s' + i] == null) { L.t['s' + i] = now; stone.push([i, now]); }   // broken before stone grew back: its clock starts now
    const spot = i => { L.m = L.m.slice(0, i) + '2' + L.m.slice(i + 1); delete L.t['s' + i]; back.push(i); }, hasCry = i => isCry(L.c['r' + i]);
    let next; [L.r, next] = queue(gold, L.r || 0, regrowMs || MR.regrowMs, now, hasCry, spot);
    if (ore.length) [L.ro] = queue(ore, L.ro || 0, MR.oreRegrowMs || 480000, now, hasCry, spot);
    let nextS = null; if (MR.stoneRegrowMs > 0) [L.rs, nextS] = queue(stone, L.rs || 0, MR.stoneRegrowMs, now, hasCry, spot);
    // the plain walls
    const dug = dugList(L), dugSet0 = new Set(dug);
    for (const key of Object.keys(L.w)) if (key[0] !== 'w' || !dugSet0.has(+key.slice(1))) delete L.w[key];
    for (const c of dug) if (L.w['w' + c] == null) L.w['w' + c] = now;   // dug before walls grew back: its clock starts now
    let nextW = null;
    if (MR.wallRegrowMs > 0 && dug.length) {
      const G = geo(MR, seed, lv), [ex, ey] = G.entry, blk = Uint8Array.from(G.cell); for (const c of dug) blk[c] = 0;
      const list = dug.map(c => [c, +L.w['w' + c] || 0]).sort((a, b) => a[1] - b[1] || a[0] - b[0]);
      let nb = L.rw || 0, base = flood(blk, ex, ey);
      const safe = c => { if (!wallOk(G, c) || nearStop(G, c) || isCry(L.c['w' + c])) return false;
        blk[c] = 1; const d = flood(blk, ex, ey); blk[c] = 0;
        for (const [e] of list) if (e !== c && blk[e] === 0 && base[e] >= 0 && d[e] < 0) return false; return true; };
      for (let guard = 0; guard < list.length; guard++) { let pick = null; for (const it of list) if (blk[it[0]] === 0 && safe(it[0])) { pick = it; break; }
        if (!pick) break; const [c, t] = pick, due = Math.max(t, nb) + MR.wallRegrowMs; if (due > now) { nextW = { c, at: due }; break; }
        blk[c] = 1; dugClear(L, c); delete L.w['w' + c]; nb = due; walls.push(c); base = flood(blk, ex, ey); }
      L.rw = nb; }
    const tick = Math.floor(now / MR.cryTickMs), odds = lv >= MR.cryFrom ? (MR.cryTick || MR.cryOdds)[lv - 1] : 0;
    if (tick > L.ct) { const from = Math.max(L.ct + 1, tick - 720);   // never more than a day of ticks looked at in one go (and the cap stops it long before)
      if (odds > 0) for (let n = from; n <= tick; n++) { const h = mix(seed ^ 0x51ed27, n); if (h / 4294967296 >= odds) continue;
        if (cryWaiting(mn, K) >= MR.cryKeep) break;
        const free = []; for (let i = 0; i < MR.rocks && i < k.length; i++) if (L.m[i] === '1' && !L.c['r' + i]) free.push(i);
        if (!free.length) continue;
        const i = free[mix(h, 7) % free.length], c = 'eud'[roll(MR.cryMix[lv - 1], mix(h, 13) / 4294967296)]; L.c['r' + i] = c; born.push('r' + i); }
      L.ct = tick; }
    return { back, born, walls, next, nextS, nextW };
  }

  // what the phone asked to break, checked against the server's own layout: { i } a rock or vein from the list, { c } a plain wall (its cell),
  // { x } a crystal rock ('r5' on spot 5, 'w140' where wall 140 was, or 'k0'..'k2' = one kept from an older week in kit.cs)
  function target(MR, G, k, L, K, lv, d, bad) {
    if (d.x != null) { const x = String(d.x); let c = '';
      if (/^k[0-2]$/.test(x)) { if (lv >= MR.cryFrom) c = K.cs.charAt(+x[1]); }
      else if (/^(r\d{1,2}|w\d{1,3})$/.test(x)) c = L.c[x] || '';
      if (!isCry(c)) bad('That is already dug out.'); return { t: 'x', x, k: c }; }
    if (d.c != null) { const c = d.c; if (!wallOk(G, c) || dugHas(L, c)) bad('That is already dug out.'); return { t: 'w', c, k: 'w' }; }
    const i = d.i; if (!Number.isInteger(i) || i < 0 || i >= k.length || L.m[i] === '1') bad('That is already dug out.');
    return { t: 'i', i, k: k[i], first: L.m[i] === '0' };
  }
  function take(T, L, K, now) {   // it is gone: written down
    if (T.t === 'x') { if (T.x[0] === 'k') { const j = +T.x[1]; K.cs = K.cs.slice(0, j) + K.cs.slice(j + 1); } else delete L.c[T.x]; return; }
    if (T.t === 'w') { dugSet(L, T.c); if (!L.w || typeof L.w !== 'object') L.w = {}; L.w['w' + T.c] = now; return; }
    L.m = L.m.slice(0, T.i) + '1' + L.m.slice(T.i + 1); if (GOLDK.includes(T.k) || ORES.includes(T.k) || T.k === 's') L.t['s' + T.i] = now;
  }
  // (8 Dec 2026, his call: crystal rocks are SEPARATE rocks, never under a gold rock or a wall) a crystal found by a break pops up on its own,
  // on a random empty rock spot of the level (a rock already broken, no crystal there), never on the spot just broken. None free: no crystal.
  function under(MR, G, T, L, k, rnd) {
    const me = T && T.t === 'i' ? T.i : -1, free = [];
    for (let i = 0; i < MR.rocks && i < k.length; i++) if (i !== me && L.m[i] === '1' && !L.c['r' + i]) free.push(i);
    return free.length ? 'r' + free[Math.floor((rnd || Math.random)() * free.length) % free.length] : null;
  }
  const view = (MR, L, K, lv, mn) => { let here = 0; for (const v of Object.values(L.c)) if (isCry(v)) here++;   // wo = crystals waiting on your other levels (the phone's clock needs them for the cap)
    return { m: L.m, t: L.t, r: L.r, rs: L.rs, ro: L.ro, kg: L.kg || 0, d: L.d, w: L.w, rw: L.rw, c: L.c, ct: L.ct, cs: lv >= MR.cryFrom ? K.cs : '', wo: Math.max(0, cryWaiting(mn, K) - here - (lv >= MR.cryFrom ? K.cs.length : 0)) }; };

  // THE KING'S GOLEM (24 Dec 2026, his ask): the rare green stone man with Kingstone on his back. MR.golem = { lv: [17, 18], ms, odds }: every ms the level's own dice say
  // whether he walks there; once he is broken (L.kg = that turn's number) he is gone till another turn. Both sides ask here, so the phone shows him exactly when the server would pay
  const golemAt = (MR, seed, lv, now, L) => { const Q = MR.golem; if (!Q || !Q.lv.includes(lv)) return 0; const n = Math.floor(now / Q.ms); return mix(seed ^ 0x6013a7, n) / 4294967296 < Q.odds && !(L && L.kg === n) ? n : 0; };

  const MG = { W, H, N, mci, inCave, mix, rng, stream, shuffle, levelSeed, week, kinds, flood, geo, wallOk, nearStop, dugHas, dugSet, dugClear, dugList, cryWaiting, ready, level, pass, target, take, under, view, isCry, GOLDK, ORES, oreOf, golemAt };
  if (typeof module !== 'undefined' && module.exports) module.exports = MG; else root.MG = MG;
})(typeof window !== 'undefined' ? window : this);
