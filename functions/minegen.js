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
  const GOLDK = 'grGR';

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
    return k;
  }

  function flood(cell, sx, sy, stop) {   // steps from (sx, sy) over the open floor; -1 = cannot be reached
    const d = new Int16Array(N).fill(-1), q = [mci(sx, sy)]; d[q[0]] = 0;
    for (let h = 0; h < q.length; h++) { const c = q[h], cx = c % W, cy = (c / W) | 0; for (const [a, b] of DIRS) { const X0 = cx + a, Y0 = cy + b; if (X0 < 0 || Y0 < 0 || X0 >= W || Y0 >= H) continue; const i = mci(X0, Y0); if (d[i] >= 0 || cell[i] || (stop && stop(X0, Y0))) continue; d[i] = d[c] + 1; q.push(i); } }
    return d;
  }

  // THE SHAPE OF A LEVEL (was mine.js mineGeo, word for word, with the seed's dice instead of Math.random): a wandering dig from where you come
  // in, the lift two squares along, one cave, the shaft down at the far end, open floor round the ladders, level 12's cracked wall, the veins.
  const GEO = new Map();
  function geo(MR, seed, lv) {
    const key = seed + ':' + lv; if (GEO.has(key)) return GEO.get(key);
    // level 12 MUST have its cracked wall (Pip's way in) all week: a cave with no wall that fits is dug again from the next seed (1 in 10 or so)
    let G = null; for (let a = 0; a < 40 && !(G && (G.crack || lv !== MR.levels)); a++) G = dig(MR, seed, lv, a ? mix(seed, a) : seed);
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
    if (lv < MR.levels) { const d = flood(cell, ex, ey); let best = -1, bd = -1; for (let i = 0; i < N; i++) if (d[i] > bd && !(lv === 1 && ((i / W) | 0) >= H - 2) && Math.max(Math.abs(i % W - ex), Math.abs(((i / W) | 0) - ey)) >= 4) { bd = d[i]; best = i; } if (best >= 0) shaft = [best % W, (best / W) | 0]; }
    for (const [cx, cy, top] of [shaft ? [shaft[0], shaft[1], -1] : null, lv > 1 ? [ex, ey, 0] : null].filter(Boolean)) for (let b = top; b <= 1; b++) for (let a = -1; a <= 1; a++) { const X0 = cx + a, Y0 = cy + b; if (inCave(X0, Y0) && !keep.has(mci(X0, Y0))) cell[mci(X0, Y0)] = 0; }
    // level 12's cracked wall (was mine.js crackPick): a tall wall face you can walk up to, away from the ladder
    let crack = null;
    if (lv === MR.levels) { const Wl = (x0, y0) => x0 < 0 || y0 < 0 || x0 >= W || y0 >= H || !!cell[mci(x0, y0)], c = [], d = [];
      for (let y0 = 4; y0 <= H - 4; y0++) for (let x0 = 3; x0 <= W - 4; x0++) { if (!cell[mci(x0, y0)] || keep.has(mci(x0, y0)) || !isFloor(x0, y0 + 1) || !Wl(x0, y0 - 1) || !Wl(x0, y0 - 2)) continue;
        if (Math.max(Math.abs(x0 - ex), Math.abs(y0 + 1 - ey)) <= 3) continue; (Wl(x0 - 1, y0) && Wl(x0 + 1, y0) ? c : d).push([x0, y0]); }
      const L = c.length ? c : d; if (L.length) { const [gx, gy] = L[Math.floor(rnd() * L.length)]; crack = { i: mci(gx, gy), gx, gy }; keep.add(mci(gx, gy - 1)).add(mci(gx, gy - 2)); } }
    // THE VEINS (were placed by mine.js mineFill): walls whose face you can see first (floor to the south), then any other wall you can dig
    const faces = [], more = [];
    for (let y0 = 3; y0 <= H - 3; y0++) for (let x0 = 2; x0 <= W - 3; x0++) { const i = mci(x0, y0); if (!cell[i] || keep.has(i) || (crack && crack.i === i)) continue;
      if (isFloor(x0, y0 + 1)) faces.push(i); else if (DIRS.some(([a, b]) => isFloor(x0 + a, y0 + b))) more.push(i); }
    const vr = stream(seed, 'fill'); shuffle(faces, vr); shuffle(more, vr); const pool = more.concat(faces), veins = [];
    for (let j = 0; j < MR.veins && pool.length; j++) veins.push(pool.pop());
    return { lv, seed, cell, keep, entry: [ex, ey], lift, shaft, crack, veins };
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
    L.d = typeof L.d === 'string' && /^[0-9a-f]*$/.test(L.d) ? L.d : ''; L.r = +L.r || 0; L.rs = +L.rs || 0; L.rw = +L.rw || 0;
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
    const back = [], born = [], walls = [], gold = [], stone = [];
    if (!L.w || typeof L.w !== 'object') L.w = {};
    for (const key of Object.keys(L.t)) { const i = +key.slice(1); if (key[0] !== 's' || !(i >= 0 && i < k.length) || L.m[i] !== '1' || !(GOLDK.includes(k[i]) || k[i] === 's')) { delete L.t[key]; continue; } (k[i] === 's' ? stone : gold).push([i, +L.t[key] || 0]); }
    for (let i = 0; i < k.length; i++) if (L.m[i] === '1' && k[i] === 's' && L.t['s' + i] == null) { L.t['s' + i] = now; stone.push([i, now]); }   // broken before stone grew back: its clock starts now
    const spot = i => { L.m = L.m.slice(0, i) + '2' + L.m.slice(i + 1); delete L.t['s' + i]; back.push(i); }, hasCry = i => isCry(L.c['r' + i]);
    let next; [L.r, next] = queue(gold, L.r || 0, regrowMs || MR.regrowMs, now, hasCry, spot);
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
    const tick = Math.floor(now / MR.cryTickMs), odds = lv >= MR.cryFrom ? MR.cryOdds[lv - 1] : 0;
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
    L.m = L.m.slice(0, T.i) + '1' + L.m.slice(T.i + 1); if (GOLDK.includes(T.k) || T.k === 's') L.t['s' + T.i] = now;
  }
  // (8 Dec 2026, his call: crystal rocks are SEPARATE rocks, never under a gold rock or a wall) a crystal found by a break pops up on its own,
  // on a random empty rock spot of the level (a rock already broken, no crystal there), never on the spot just broken. None free: no crystal.
  function under(MR, G, T, L, k, rnd) {
    const me = T && T.t === 'i' ? T.i : -1, free = [];
    for (let i = 0; i < MR.rocks && i < k.length; i++) if (i !== me && L.m[i] === '1' && !L.c['r' + i]) free.push(i);
    return free.length ? 'r' + free[Math.floor((rnd || Math.random)() * free.length) % free.length] : null;
  }
  const view = (MR, L, K, lv, mn) => { let here = 0; for (const v of Object.values(L.c)) if (isCry(v)) here++;   // wo = crystals waiting on your other levels (the phone's clock needs them for the cap)
    return { m: L.m, t: L.t, r: L.r, rs: L.rs, d: L.d, w: L.w, rw: L.rw, c: L.c, ct: L.ct, cs: lv >= MR.cryFrom ? K.cs : '', wo: Math.max(0, cryWaiting(mn, K) - here - (lv >= MR.cryFrom ? K.cs.length : 0)) }; };

  const MG = { W, H, N, mci, inCave, mix, rng, stream, shuffle, levelSeed, week, kinds, flood, geo, wallOk, nearStop, dugHas, dugSet, dugClear, dugList, cryWaiting, ready, level, pass, target, take, under, view, isCry, GOLDK };
  if (typeof module !== 'undefined' && module.exports) module.exports = MG; else root.MG = MG;
})(typeof window !== 'undefined' ? window : this);
