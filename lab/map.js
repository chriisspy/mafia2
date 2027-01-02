/* ================= THE TOWN MAP (28 Nov 2026, his ask) =================
   The map button in the bottom buttons (where the coin shop button was). It shows the map you are on: the town, or the South.
   The names of the buildings sit above them, your own head shows where you are, and tapping a building tells you what it is,
   what you can do there and what you can get there (with the game's own icons).
   The picture is the game's own art, drawn small: the town's day picture (dayTown: ground, cabins, buildings, trees) or the
   South's ground with its buildings on top (southObjs). Nothing here is saved and nothing talks to the server.
   The Forgotten Forest and the Hidden Temple are secrets: they are never on the map.
   (24 Dec 2026, his ask: "make the map show the whole map of the deep seas with areas that havent been discovered foggy and dark") At sea, on an island or in a cave of one it is the sea's own map:
   assets/ui/map-sea.webp (mafia2-art/seamap) under a dark drifting fog. Clear are: round the big ship, every island you have found (the server knows them), and the water you have sailed (kept on this phone).
   (30 Dec 2026, his ask: "show the parkville town on the map and show the deep seas map when pressing the map button") Four maps now, with a row of tabs: Town, South, Parkville, Deep Seas. It opens on the one you are on.
   An island you have not been to is a dark shape in the fog with ??? over it (assets/ui/map-sea-shapes.png, mafia2-art/seamap/make_shapes.py), also when you have sailed past; land on it and its fog goes, with its name.
   Parkville's photo: mafia2-art/parkmap. It is long, so it is shown larger than the window and slides. */
(() => {
  const esc2 = s => String(s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
  const pic = (src, w) => `<img src="${src}" alt="" style="width:${w || 32}px;height:${w || 32}px;object-fit:contain;image-rendering:pixelated;flex:none">`;
  const file = p => pic(p + '?v=' + (typeof av === 'function' ? av(p) : BUILD));
  const px = (rows, C, sc) => { const c = mk(rows[0].length, rows.length), x = c.getContext('2d'); rows.forEach((r, y) => [...r].forEach((ch, i) => { if (C[ch]) { x.fillStyle = C[ch]; x.fillRect(i, y, 1, 1); } })); return pic(c.toDataURL(), 32); };
  const coin = n => `<span class="tmC">${ic('coin', 2)}${n}</span>`;
  // little pictures of my own for the things that have none in the game yet
  const his = k => pic(hisIcon(k).toDataURL(), 32);   // the icons drawn in his style (index.html: hisIcon)
  const BEER = () => his('beer'), KNIFE = () => his('knife'), DICE = () => his('cards'), S7 = () => his('slot'), WHL = () => his('wheel'), BIGC = () => ic('aCoin', 2, 'solo'), SCHN = () => his('schnitzel');

  /* what each place is. box = [x0, y0, x1, y1] on its map (where you tap, and the name sits above its top); you = where your head goes while you are inside it */
  const PLACES = {
    town: () => {
      const B = k => BUILDINGS.find(b => b.k === k), out = [];
      const t = B('tavern'), c = B('casino');
      if (t) out.push({k: 'tavern', n: 'TAVERN', box: [t.x, t.y, t.x + t.w, t.y + t.h], you: bldDoor(t), loc: 100,
        d: 'Sit by the fire, have a drink and something to eat, and throw knives at the target.',
        items: [[BEER(), 'Beer', coin(5)], [SCHN(), 'Chicken schnitzel: one hit in the mine costs you no heart', coin(SCHN_PRICE)], [KNIFE(), 'Knife throwing', '']]});
      if (c) out.push({k: 'casino', n: 'CASINO', box: [c.x, c.y, c.x + c.w, c.y + c.h], you: bldDoor(c), loc: 101,
        d: 'Bet your coins. You can win big or lose it all.',
        items: [[S7(), 'Slot machines', ''], [BIGC(), 'Coin flip', ''], [DICE(), 'Blackjack tables', ''], [ic('aCoin', 2, 'solo'), 'ATM: get more coins', '']]});
      out.push({k: 'wheel', n: 'WHEEL', box: [WHEEL_AT[0] - 34, WHEEL_AT[1] - 70, WHEEL_AT[0] + 34, WHEEL_AT[1] + 6],
        d: 'Spin it for a prize. One spin is free every day.', items: [[WHL(), 'A free spin each day', ''], [BIGC(), 'Coins and other prizes', '']]});
      out.push({k: 'lake', n: 'LAKE', box: [JETTY[0] - 40, JETTY[1] - 60, JETTY[0] + 70, JETTY[1] + 16], you: JETTY, loc: LAKE,
        d: 'Walk to the end of the jetty to fish. Sell what you catch for coins. A better rod casts further and catches better fish.',
        items: (typeof RODS !== 'undefined' ? RODS : []).map(r => [file('assets/fishing/rod-' + r.id + '.png'), r.name, r.price ? coin(r.price.toLocaleString()) : 'Free'])});
      const me = NET && NET.world && NET.slot != null && TOWN.cabins[NET.slot];
      if (me) out.push({k: 'home', n: 'HOME', box: [me.cx - 26, me.top - 6, me.cx + 26, me.top + 44], d: 'Your cabin. Walk in to see inside. The owner of the world can decorate the town.', items: []});
      const sb = HALLS[SOUTH - 100].back;
      out.push({k: 'south', n: 'THE SOUTH', box: [sb[0] - 44, sb[1] - 34, sb[0] + 44, sb[1] + 14],
        d: 'Walk down this road to the South: the market, the Blacksmith, the gold mine and the path to the woods.', items: []});
      if (window.PARKBUS) out.push({k: 'bus', n: 'BUS TO\nPARKVILLE', box: [338, 1060, 398, 1110], d: 'The yellow bus stops here. Get on to ride to Parkville.' + (window.GHOSTB && GHOSTB.hold ? ' The next one comes at 01:00.' : ''), items: []});
      return out;
    },
    wood: () => [['town', 'SOUTH', [6, 570, 70, 640], 'The path back to the South.'], ['ring', 'STONES', [90, 176, 212, 276], 'Somebody stood these here long ago.'], ['trunk', 'OLD TREE', [330, 170, 486, 240], 'It is hollow. Walk right through.'],
        ['hollow', 'MUSHROOM', [636, 372, 746, 478], 'The biggest mushroom in the wood.'], ['camp', 'CAMP', [318, 592, 428, 678], 'Nobody has slept here for a while.'], ['car', 'OLD CAR', [610, 652, 740, 728], 'A race car the wood has kept.'], ['clear', 'ORIEL', [512, 96, 696, 236], 'Oriel buys what creatures leave behind.']]
        .map(([k, n, box, d]) => ({k, n, box, d, items: []})),
    /* where things are on the photo (1800 x 740) */
    parkville: () => { const out = [['square', 'BUS', [470, 392, 612, 470], 'The bus back to town waits here.'], ['park', 'PARK', [306, 244, 464, 362], 'A pond, swings and a slide.'], ['oval', 'OVAL', [130, 412, 360, 462], 'A big green field with goals at both ends.'],
        ['jetty', 'JETTY', [394, 602, 462, 698], 'Walk to the end to fish in the lake.'], ['farm', 'FARM', [840, 402, 960, 520], 'Sunflowers, pumpkins and greens.'], ['vans', 'CARAVANS', [840, 148, 952, 210], 'Some of the neighbours live here.'],
        ['court', 'BALL COURT', [1408, 268, 1520, 338], 'Shoot some hoops.'], ['maze', 'MAZE', [1138, 396, 1350, 452], 'A hedge maze. Find the middle.'], ['film', 'DRIVE-IN', [1400, 430, 1532, 530], 'A film plays here when it is dark.'], ['light', 'LIGHTHOUSE', [1526, 634, 1584, 694], 'At the end of the plank walk.']]
        .map(([k, n, box, d]) => ({k, n, box, d, items: []}));
      try { const H = PRK_.lots(), at = (l, k, n, d) => { const q = LOTS_[l]; if (q) out.push({k, n, box: [(q[0] + 2) * 5.1724, (q[1] - 2) * 4.2045, (q[0] + 25) * 5.1724, (q[1] + 18) * 4.2045], d, items: [], home: k === 'home'}); };
        for (const [u, l] of H.L || []) at(l, 'h' + u, String(PRK_.nameOf(u) || 'Friend').slice(0, 12).toUpperCase(), 'Their house.'); if (H.me != null && WALLET.pk) at(H.me, 'home', 'YOUR HOUSE', 'This block is yours.'); } catch (e) {}
      return out; },
    south: () => {
      const out = [], b = IMG['bld/blacksmith'], mi = IMG['s/mine'];
      if (b) out.push({k: 'smithy', n: 'ARMORY', box: [S_BLD.x, S_BLD.y, S_BLD.x + b.width, S_BLD.y + b.height], you: S_BLD.door, loc: SMITHY,
        d: 'Swords, bows and armour. Buy a better pickaxe to dig faster, and smelt your gold into coins.',
        items: (typeof MR !== 'undefined' ? MR.picks : []).filter(p => p.price).map(p => [file('assets/mine/picks/' + p.id + '.png'), p.name, coin(p.price.toLocaleString()) + (p.cry ? ' + ' + p.cry + ' crystals' : '')])});
      if (mi) out.push({k: 'mine', n: 'MINE', box: [S_MINE.x, S_MINE.y, S_MINE.x + mi.width, S_MINE.y + mi.height], you: S_MINE.door, loc: MINE,
        d: 'Dig for gold. The deeper you go, the more there is, and the more it hurts. You have 3 hearts.',
        items: [[typeof GOLD_ICON !== 'undefined' ? pic(GOLD_ICON.toDataURL()) : '', 'Gold: smelt it at the Blacksmith', ''], [typeof CRY_ICON !== 'undefined' ? pic(CRY_ICON.toDataURL()) : '', 'Crystals: rare, from level 7 down', '']]});
      const xs = S_STALLS.map(s => s[0]), ys = S_STALLS.map(s => s[1]);
      out.push({k: 'market', n: 'MARKET', box: [Math.min(...xs), Math.min(...ys), Math.max(...xs) + 49, Math.max(...ys) + 56],
        d: 'Six keepers sell plants, bait, supplies, curios and crystals. New things every day.',
        items: []});
      const ws = woodOn(); out.push({k: 'wood', n: ws ? WOOD_NAME.toUpperCase() : '???', unk: !ws, box: [S_WOOD.x - 64, S_WOOD.y0 + 8, S_WOOD.x + 16, S_WOOD.y1 + 10], d: ws ? 'An old wood. It glows when the sun goes down.' : 'A path goes in between the trees.', items: []});
      out.push({k: 'town', n: 'THE TOWN', box: [S_ENTRY.x0 - 30, 0, S_ENTRY.x1 + 30, 40], below: true, d: 'Walk up this road to go back to the town.', items: []});
      return out;
    },
    sea: () => Object.entries(SEAM.at).filter(([k]) => seaFound(k)).map(([k, q]) => ({k, n: q.n, box: [q.x - q.w / 2, q.y - q.h / 2, q.x + q.w / 2, q.y + q.h / 2], d: q.d, items: OC.J && OC.J.isles[k] && OC.J.isles[k].chest ? [[ic('giftbig', 2), OC.ch[k] ? 'Buried chest: you have it' : 'A chest is buried here', '']] : []}))};

  /* the corner of every block in Parkville, in its own squares (island/park.js, LOTS: keep the two the same) */
  const LOTS_ = [[22, 29], [90, 114], [100, 30], [59, 62], [88, 70], [74, 27], [22, 67], [48, 29], [50, 114], [117, 112], [158, 65], [22, 112], [218, 21], [244, 19], [270, 22], [296, 20], [218, 65], [244, 65], [296, 62], [218, 109], [244, 112], [296, 111]];
  /* ---------- THE SEA ---------- x, y, w, h: where each island is on the picture (1000 x 786); W: its middle on the game's sea. The islands are drawn about twice as large as they are, so a spot
     on or near one is moved out from its middle by as much (seaPt), and little by little less, until 550 from it nothing is moved */
  const SEAM = {w: 1000, h: 786, X0: 330, Y0: 100, K: 1000 / 6360, at: {
    ship: {n: 'THE BIG SHIP', W: [2396, 2903], x: 325, y: 440, w: 56, h: 82, d: 'Fish off her sides, or take a boat out from her gangway.'},
    cay: {n: 'COCONUT CAY', W: [5029, 1566], x: 739, y: 222, w: 136, h: 96, d: 'A sunny little island with a palm hut.'},
    rock: {n: 'GULL ROCK', W: [5293, 4240], x: 781, y: 642, w: 120, h: 92, d: 'Grey cliffs and an old broken tower.'},
    cove: {n: 'DEAD CALM\nCOVE', W: [2964, 1122], x: 414, y: 158, w: 150, h: 96, d: 'A half-moon beach where the wind never blows.'},
    amethyst: {n: 'AMETHYST\nCAY', W: [1223, 1223], x: 140, y: 165, w: 124, h: 116, d: 'A volcano full of purple crystal. Something big lives in the pit.'},
    key: {n: 'CASTAWAY\nKEY', W: [1121, 4289], x: 130, y: 654, w: 146, h: 88, d: "Pete's camp and his shipyard."},
    reef: {n: 'WRECK REEF', W: [3105, 4253], x: 436, y: 650, w: 140, h: 98, d: 'Broken ships, and the crew that never left them.'},
    smug: {n: "SMUGGLER'S\nCOVE", W: [3984, 2768], x: 575, y: 410, w: 146, h: 108, d: 'High cliffs all round. Captain Isla and her smugglers hide inside.'},
    deep: {n: 'BRINEKIN\nDEEP', W: [5805, 2835], x: 869, y: 430, w: 84, h: 78, d: 'A ring of old ruins. The Sunken Hall lies far below it.'},
    rot: {n: 'ROT ISLAND', W: [4016, 763], x: 579, y: 94, w: 136, h: 112, d: "Captain Blight's island. It smells as bad as it looks."}}};
  const SEA_IN = {sea: '', amethyst: 'amethyst', crabpit: 'amethyst', deep: 'deep', rotw: 'rot', bldock: 'rot', blpit: 'rot'};   // the places of the sea, and the island each cave or hall belongs to
  const hallK = l => l >= 100 && HALLS[l - 100] ? HALLS[l - 100].k : '', seaOf = l => SEA_IN[hallK(l)];
  const seaFound = k => k === 'ship' || typeof OC !== 'undefined' && !!OC.isl[k];
  function seaPt(x, y, far) { if (!far && typeof SEA3D !== 'undefined' && !SEA3D) [x, y] = seaFar(x, y); const S = SEAM;
    for (const k in S.at) { const c = S.at[k].W, dx = x - c[0], dy = y - c[1], d = Math.hypot(dx, dy); if (d < 550 && d > 1) { const f = (d < 230 ? d * 2.1 : 483 + (d - 230) * 67 / 320) / d; x = c[0] + dx * f; y = c[1] + dy * f; break; } }
    return [(x - S.X0) * S.K, (y - S.Y0) * S.K]; }
  /* the water you have been on: squares of 160, one bit each, kept on this phone */
  const TR = {n: 44, m: 34, key: '', set: null}, trKey = () => { let u = ''; try { u = NET && NET.auth && NET.auth.currentUser ? NET.auth.currentUser.uid : ''; } catch (e) {} return 'm2_seamap' + (u ? '_' + u : ''); };
  function trail() { const k = trKey(); if (TR.set && TR.key === k) return TR.set; TR.key = k; TR.set = new Set(); try { const t = atob(LABSTORE.getItem(k) || ''); for (let i = 0; i < t.length * 8; i++) if (t.charCodeAt(i >> 3) & 1 << (i & 7)) TR.set.add(i); } catch (e) {} return TR.set; }
  setInterval(() => { const m = typeof WL !== 'undefined' && WL.me; if (!m || typeof SEA === 'undefined' || m.loc !== SEA || WL.fading || typeof OC === 'undefined' || OC.cut) return; let x = m.x, y = m.y; if (!SEA3D) [x, y] = seaFar(x, y);
    const i = (y / 160 | 0) * TR.n + (x / 160 | 0), S = trail(); if (i < 0 || i >= TR.n * TR.m || S.has(i)) return; S.add(i); const b = new Uint8Array(TR.n * TR.m + 7 >> 3); for (const q of S) b[q >> 3] |= 1 << (q & 7); try { LABSTORE.setItem(TR.key, btoa(String.fromCharCode(...b))); } catch (e) {} }, 700);
  /* the fog: a small picture (250 x 197) shown four times as large, so it has the game's own fat dots. Two sheets of cloud drift over each other, eight times a second, only while the map is open */
  const FG = {w: 250, h: 197, iv: 0, N: null, seen: null};
  function clouds(n, sd) { const r = i => { let t = Math.imul(i + sd | 0, 2654435761); t = Math.imul(t ^ t >>> 15, 2246822519); return ((t ^ t >>> 13) >>> 0) / 4294967296; }, A = new Float32Array(65536); let am = .55;
    for (let f = n; f <= n * 4; f *= 2) { const s = 256 / f; for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) { const X = x / s, Y = y / s, a = X | 0, b = Y | 0, u = X - a, v = Y - b, U = u * u * (3 - 2 * u), V = v * v * (3 - 2 * v), g = (p, q) => r((q % f) * f + p % f + f * 7919); A[y * 256 + x] += am * ((g(a, b) * (1 - U) + g(a + 1, b) * U) * (1 - V) + (g(a, b + 1) * (1 - U) + g(a + 1, b + 1) * U) * V); } am /= 2; } return A; }
  function fogMask() { const c = mk(FG.w, FG.h), x = c.getContext('2d'), k = FG.w / SEAM.w, hole = (a, b, r) => { const g = x.createRadialGradient(a * k, b * k, r * k * .45, a * k, b * k, r * k); g.addColorStop(0, '#fff'); g.addColorStop(1, '#fff0'); x.fillStyle = g; x.fillRect(0, 0, FG.w, FG.h); };
    for (const i of trail()) { const [a, b] = seaPt((i % TR.n + .5) * 160, ((i / TR.n | 0) + .5) * 160, 1); hole(a, b, 84); }
    for (const q in SEAM.at) if (seaFound(q)) { const o = SEAM.at[q]; hole(o.x, o.y, Math.max(o.w, o.h) * 1.2 + 12); }
    /* round an island you have not been to the fog stays, wherever you have sailed; what you have found stays clear of it */
    x.globalCompositeOperation = 'destination-out'; for (const q in SEAM.at) if (!seaFound(q)) { const o = SEAM.at[q], r = (Math.max(o.w, o.h) / 2 + 34) * k, g = x.createRadialGradient(o.x * k, o.y * k, r * .8, o.x * k, o.y * k, r); g.addColorStop(0, '#fff'); g.addColorStop(1, '#fff0'); x.fillStyle = g; x.fillRect(0, 0, FG.w, FG.h); }
    x.globalCompositeOperation = 'source-over'; for (const q in SEAM.at) if (seaFound(q)) { const o = SEAM.at[q]; hole(o.x, o.y, Math.max(o.w, o.h) * .72); } shapes();
    const d = x.getImageData(0, 0, FG.w, FG.h).data; FG.seen = new Float32Array(FG.w * FG.h); for (let i = 0; i < FG.seen.length; i++) FG.seen[i] = d[i * 4 + 3] / 255; }
  /* the shapes of the islands you have not been to: FG.sh 1 inside, 2 at the edge */
  const SHC = [[62, 55, 116], [78, 69, 142], [96, 86, 168], [142, 130, 214]];
  function shapes() { const im = FG.si; FG.sh = null; if (!im) { const src = 'assets/ui/map-sea-shapes.png', i = FG.si = new Image(); i.onload = () => { if (FG.iv) fogMask(); }; i.onerror = () => { FG.si = null; }; i.src = src + '?v=' + (typeof av === 'function' ? av(src) : BUILD); return; } if (!im.complete || !im.width) return;
    const c = mk(FG.w, FG.h), x = c.getContext('2d', {willReadFrequently: true}); x.drawImage(im, 0, 0); const D = x.getImageData(0, 0, FG.w, FG.h).data, K = Object.keys(SEAM.at).slice(1).map(k => !seaFound(k)), S = FG.sh = new Uint8Array(FG.w * FG.h), on = i => { const n = Math.round(D[i * 4] / 20); return n > 0 && K[n - 1]; };
    for (let i = FG.w; i < S.length - FG.w; i++) if (on(i)) S[i] = on(i - 1) && on(i + 1) && on(i - FG.w) && on(i + FG.w) ? 1 : 2; }
  const FOGC = [[10, 9, 26], [16, 14, 40], [25, 21, 58], [37, 31, 80], [55, 47, 108], [84, 74, 142]], BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => v / 16 - .47);
  function fogDraw() { const c = $('#tmapFog'); if (!c) return; if (c.width !== FG.w) { c.width = FG.w; c.height = FG.h; FG.im = null; } const x = c.getContext('2d'), im = FG.im || (FG.im = x.createImageData(FG.w, FG.h)), D = im.data, [A, B] = FG.N || (FG.N = [clouds(5, 11), clouds(9, 77)]), t = performance.now() / 1000, ax = t * 3.1 | 0, ay = t * .9 | 0, bx = 9999 - (t * 2.3 | 0), by = t * 1.4 | 0;
    for (let j = 0, i = 0; j < FG.h; j++) for (let q = 0; q < FG.w; q++, i++) { const s = FG.seen[i], o = i * 4, h = FG.sh ? FG.sh[i] : 0; if (!h && s >= .995) { D[o + 3] = 0; continue; }
      const n = A[(j + ay & 255) << 8 | q + ax & 255] * .62 + B[(j + by & 255) << 8 | q + bx & 255] * .5, by_ = BAY[(j & 3) << 2 | q & 3]; if (h) { const C = SHC[h === 2 ? 3 : Math.max(0, Math.min(2, Math.round((n - .42) * 7 + by_ * .9)))]; D[o] = C[0]; D[o + 1] = C[1]; D[o + 2] = C[2]; D[o + 3] = 255; continue; } const a = (1 - s) * 2.3 + (n - .55) * 1.5 - .75, e = a * 3 + by_; if (e < .5) { D[o + 3] = 0; continue; }
      const k = Math.max(0, Math.min(5, Math.round((n - .36) * 11 + (a < 1.3 ? 1.6 : 0) + by_ * .8))), C = FOGC[k]; D[o] = C[0]; D[o + 1] = C[1]; D[o + 2] = C[2]; D[o + 3] = e < 1.5 ? 110 : e < 2.5 ? 190 : 255; }
    x.putImageData(im, 0, 0); }
  function fogOn(on) { clearInterval(FG.iv); FG.iv = 0; const c = $('#tmapFog'); c.style.display = on ? 'block' : 'none'; if (on) { fogMask(); fogDraw(); FG.iv = setInterval(() => { if (d.classList.contains('on')) fogDraw(); else fogOn(false); }, 125); } }

  const st = document.createElement('style');
  st.textContent = `
/* (23 Dec 2026, his notes: "it can just be a pop-up of the map ... make sure the map is updated ... make the tags a bit less, it looks too chunky") a window like the others, the names are plain small words on the picture */
#tmapModal{max-height:88%!important}#tmapModal.on{display:flex;flex-direction:column}
#tmapClock{font:700 16px 'Pixelify Sans';color:#fff}#tmapClock.night{color:#9fb4ff}
#tmapIn{position:relative;flex:none;border:2px solid #0f0b1e;overflow:hidden}#tmapW{position:relative}
#tmapModal.long #tmapIn{width:0;min-width:100%;box-sizing:border-box;overflow-x:auto;overflow-y:hidden;touch-action:pan-x;scrollbar-width:none;overscroll-behavior:contain;-webkit-overflow-scrolling:touch}#tmapModal.long #tmapIn::-webkit-scrollbar{display:none}#tmapModal.long #tmapW{width:232%}
#tmapTabs{display:flex;gap:5px;margin-bottom:8px;flex:none}#phone#phone#phone #tmapTabs:has(>:nth-child(5)){flex-wrap:wrap}#phone#phone#phone#phone#phone #tmapTabs:has(>:nth-child(5))>.btn{flex:1 1 30%!important;min-width:31%!important}#phone#phone #tmapTabs .btn{flex:1 1 auto;min-width:0;padding-left:4px;padding-right:4px;font-size:14px;white-space:nowrap}
.tmN.unk{color:#a99ee0}#tmapCv{display:block;width:100%;height:auto}#tmapFog{display:none;position:absolute;left:0;top:0;width:100%;height:100%;image-rendering:pixelated;pointer-events:none}
.tmQ{position:absolute;transform:translate(-50%,-60%);width:22px;height:20px;object-fit:contain;image-rendering:pixelated;pointer-events:none;animation:tmBob 1s steps(2) infinite}
.tmP{position:absolute;background:none;border:0;padding:0;margin:0;cursor:pointer;-webkit-tap-highlight-color:transparent}
.tmN{position:absolute;transform:translate(-50%,-100%);font:700 12px/1 'Pixelify Sans';letter-spacing:.5px;color:#fff;text-shadow:1px 0 #0f0b1e,-1px 0 #0f0b1e,0 1px #0f0b1e,0 -1px #0f0b1e,1px 1px #0f0b1e,-1px 1px #0f0b1e,1px -1px #0f0b1e,-1px -1px #0f0b1e,0 2px #0f0b1e,1px 2px #0f0b1e,-1px 2px #0f0b1e;white-space:pre;text-align:center;pointer-events:none}
.tmN.below{transform:translate(-50%,0)}.tmN.sel{color:#ffd25e}
#tmapYou{position:absolute;width:20px;height:20px;transform:translate(-50%,-80%);pointer-events:none;image-rendering:pixelated;background:#ffd25e;border:2px solid #0f0b1e;object-fit:contain;animation:tmBob 1s steps(2) infinite}
@keyframes tmBob{50%{margin-top:-2px}}
#tmapInfo{margin-top:8px;display:none;text-align:left;overflow:auto;min-height:0}
#tmapInfo.on{display:block}#tmapInfo h4{margin:0 0 3px;font:700 17px 'Pixelify Sans';color:#ffd25e;letter-spacing:.5px}
#tmapInfo p{margin:0 0 6px;font:600 14px 'Pixelify Sans';line-height:1.25}
.tmI{display:flex;align-items:center;gap:8px;font:600 14px 'Pixelify Sans';padding:3px 0;border-top:2px solid #1b1532}
.tmI span.t{flex:1;min-width:0}.tmC{display:inline-flex;align-items:center;gap:3px;color:#ffd25e;white-space:nowrap}
/* a phone on its side: the whole map by its height (its width follows, so the names sit on their houses), in the middle; what you tapped comes up beside it */
#phone.land #tmapModal.on{display:grid;grid-template-columns:minmax(0,1fr);grid-template-rows:auto auto minmax(0,1fr);column-gap:10px;max-height:calc(100% - 12px)!important}#phone.land #tmapModal.pk{grid-template-columns:auto minmax(0,1fr);width:min(600px,calc(100% - 28px - var(--sl) - var(--sr)))!important}#phone.land #tmapModal .mhead,#phone.land #tmapTabs{grid-column:1/-1}
#phone.land #tmapIn{justify-self:center;max-width:100%}#phone.land #tmapModal.long.on{width:min(600px,calc(100% - 28px - var(--sl) - var(--sr)))!important}#phone.land #tmapModal.on #tmapW{width:max-content}#phone.land #tmapCv{height:calc(100cqh - 172px);width:auto}#phone.land #tmapInfo{margin-top:0}
#phone#phone.land #tmapModal.long #tmapIn{width:auto;min-width:0}#phone#phone.land #tmapModal.long.pk{grid-template-columns:minmax(0,1.7fr) minmax(0,1fr)}`;
  document.head.appendChild(st);

  const ref = $('#beerModal'), d = document.createElement('div'); d.className = 'modal panel'; d.id = 'tmapModal';
  d.innerHTML = `<div class="mhead"><b id="tmapT">MAP</b><span class="wal" id="tmapClock"></span><button class="btn dark" id="tmapX">${ic('cross', 2, 'solo')}</button></div>
<div class="subtabs" id="tmapTabs"></div><div id="tmapIn"><div id="tmapW"><canvas id="tmapCv" width="8" height="8"></canvas><canvas id="tmapFog"></canvas></div></div><div id="tmapInfo"></div>`;
  ref.parentNode.insertBefore(d, ref);
  const TM = {which: 'town', W: 1, H: 1, ox: 0, list: [], sel: null};

  /* THE 3D WORLD FROM ABOVE: a photo of each place as it is now (mafia2-art/town3d/MAP-PHOTO.md says how it was taken). k = from the 3D world's spots to the photo's; box = where each thing is on the photo */
  const PHOTO = {town: {w: 1000, h: 1180, cut: 0, loc: -1, box: {tavern: [107, 682, 315, 868], casino: [670, 675, 878, 868], wheel: [450, 318, 553, 415], lake: [826, 236, 1000, 480], south: [440, 1092, 560, 1180]}},
    sea: {w: SEAM.w, h: SEAM.h, sea: 1}, parkville: {w: 1800, h: 740, park: 1},
    south: {w: 1000, h: 820, cut: 130, loc: 'south', box: {smithy: [82, 77, 411, 250], mine: [86, 500, 310, 784], market: [335, 291, 650, 538], town: [470, 0, 610, 34], wood: [870, 402, 1000, 476]}},
    wood: {w: 1000, h: 820, cut: 130, loc: 'wood', box: {town: [0, 570, 120, 650], ring: [140, 200, 275, 300], trunk: [430, 195, 590, 265], hollow: [775, 375, 905, 480], camp: [350, 600, 560, 700], car: [730, 640, 900, 740], clear: [665, 95, 815, 240]}}};   /* (2 Jan 2027) the Glowwood, taken the same way as the South (MAP-PHOTO.md) */
  const woodOn = () => typeof WOOD !== 'undefined' && window.woodSeen && woodSeen(), locOf = P => P.loc === 'south' ? SOUTH : P.loc === 'wood' ? WOOD : P.loc;
  window.mapPhoto = k => { if (!window.W3D || W3D.dead || !W3D.places || !PHOTO[k]) return null; const P = PHOTO[k], src = 'assets/ui/map-' + k + '.webp', im = P.im || (P.im = new Image()); if (!im.src) im.src = src + '?v=' + (typeof av === 'function' ? av(src) : BUILD);
    const q = () => W3D.places[locOf(P)]; return {P, im, at: (x, y) => spot(P, x, y), from: (px, py) => q().from((px - 30.618) / 1.17345, (py + P.cut + 37.067) / .95451)}; };   /* (deliver.js) */
  const photo = () => TM.which === 'sea' || TM.which === 'parkville' ? PHOTO[TM.which] : window.W3D && !W3D.dead && W3D.places ? PHOTO[TM.which] : null, spot = (P, wx, wy) => { if (P.sea) return seaPt(wx, wy, TM.far); if (P.park) return [wx * 1800 / 5568, wy * 740 / 2816]; const q = W3D.places[locOf(P)]; const [X, Z] = q.to(wx, wy); return [30.618 + X * 1.17345, -37.067 + Z * .95451 - P.cut]; };
  function paint() {
    const cv = $('#tmapCv'), x = cv.getContext('2d'), P = photo(); cv.style.imageRendering = P ? 'auto' : '';
    if (P) { TM.W = cv.width = P.w; TM.H = cv.height = P.h; TM.ox = 0; x.fillStyle = P.sea ? '#1a4a86' : '#3f8f35'; x.fillRect(0, 0, P.w, P.h); const w = TM.which, src = 'assets/ui/map-' + w + '.webp', im = P.im || (P.im = new Image()); if (!im.src) im.src = src + '?v=' + (typeof av === 'function' ? av(src) : BUILD);
      const put = () => { if (TM.which === w && cv.width === P.w && cv.height === P.h) x.drawImage(im, 0, 0); }; if (im.complete && im.width) put(); else im.onload = put; return; }
    if (TM.which === 'wood') { const g = IMG['hall/wood']; TM.W = g.width; TM.H = g.height; TM.ox = 0; cv.width = TM.W; cv.height = TM.H; x.drawImage(g, 0, 0); return; }
    if (TM.which === 'south') { const g = IMG['hall/south']; TM.W = g.width; TM.H = g.height; TM.ox = 0; cv.width = TM.W; cv.height = TM.H; x.drawImage(g, 0, 0);
      southObjs({x: -9999, y: -9999}, 0).sort((a, b) => a.base - b.base).forEach(o => { if (o.img) x.drawImage(o.img, o.x, o.y); }); }
    else { const g = dayTown(); TM.W = g.width; TM.H = g.height; TM.ox = g.ox || 0; cv.width = TM.W; cv.height = TM.H; x.drawImage(g, 0, 0);
      try { const w = wheelObj(); if (w && w.img) x.drawImage(w.img, w.x + TM.ox, w.y); } catch (e) {} }
  }
  const pct = (wx, wy) => { const P = photo(); if (P) { const [a, b] = spot(P, wx, wy); return [a / P.w * 100, b / P.h * 100]; } return flat2(wx, wy); }, flat2 = (wx, wy) => [(wx + TM.ox) / TM.W * 100, wy / TM.H * 100];
  function youAt() { const m = WL.me; if (!m) return null; if (TM.which === 'sea') { const k = seaOf(m.loc); TM.far = !!k; return k ? SEAM.at[k].W : k === '' ? [m.x, m.y] : null; }
    if (TM.which === 'parkville') { const o = window.PARKBUS && m.loc === PARKBUS.loc && window.parkOut && parkOut(); if (!o) return null; if (!o.r) return [o.x, o.z]; const H = PRK_.lots(), f = (H.L || []).find(q => q[0] === o.r), l = o.r === 'show' ? 4 : f ? f[1] : H.me, q = LOTS_[l]; return q ? [(q[0] + 13) * 16, (q[1] + 12) * 16] : null; }   /* indoors: on that house */
    const here = TM.which === 'south' ? SOUTH : TM.which === 'wood' ? WOOD : -1; if (m.loc === here) return [m.x, m.y];
    const p = TM.list.find(q => q.loc === m.loc && q.you); if (p) return p.you;
    if (TM.which === 'town' && m.loc >= 0 && m.loc < 100 && TOWN.cabins[m.loc]) { const c = TOWN.cabins[m.loc]; return [c.cx, c.top + 40]; }   // inside a cabin
    return null; }
  function layout() {
    const box = $('#tmapW'); box.querySelectorAll('.tmP,.tmN,.tmQ,#tmapYou').forEach(e => e.remove());
    const P = photo(); for (const p of TM.list) { let [x0, y0] = pct(p.box[0], p.box[1]), [x1, y1] = pct(p.box[2], p.box[3]);
      if (P) { let b = P.sea || P.park ? p.box : P.box[p.k]; if (!b) { const [a, c] = spot(P, (p.box[0] + p.box[2]) / 2, p.box[3]); b = [a - 58, c - 140, a + 58, c + 8]; } [x0, y0, x1, y1] = [b[0] / P.w * 100, b[1] / P.h * 100, b[2] / P.w * 100, b[3] / P.h * 100]; }
      const b = document.createElement('button'); b.className = 'tmP'; b.dataset.k = p.k; b.style.cssText = `left:${x0}%;top:${y0}%;width:${x1 - x0}%;height:${y1 - y0}%`; b.onclick = () => pick(p.k); box.appendChild(b);
      const n = document.createElement('div'); n.className = 'tmN' + (p.below ? ' below' : '') + (p.unk ? ' unk' : ''); n.dataset.k = p.k; n.textContent = p.n; n.style.cssText = `left:${clamp((x0 + x1) / 2, P && P.park ? 5 : 12, P && P.park ? 95 : 88)}%;top:${p.below ? y1 : y0}%`; box.appendChild(n); }
    if (TM.which === 'sea') for (const k in SEAM.at) if (!seaFound(k)) { const q = SEAM.at[k], n = document.createElement('div'); n.className = 'tmN unk'; n.textContent = '???'; n.style.cssText = `left:${q.x / SEAM.w * 100}%;top:${(q.y - q.h / 2) / SEAM.h * 100}%`; box.appendChild(n); }
    if (TM.which === 'sea' && window.seaMarkExtra) try { for (const q of seaMarkExtra()) { const [a, b] = pct(q[0], q[1]), im = document.createElement('img'); im.className = 'tmQ'; im.alt = ''; im.src = q[2].toDataURL(); im.style.left = clamp(a, 4, 96) + '%'; im.style.top = clamp(b, 5, 96) + '%'; box.appendChild(im); } } catch (e) {}
    const at = youAt(), src = at && face(looksLike(0)), I = $('#tmapIn'); if (P && P.park) { const [ux] = at ? pct(at[0], at[1]) : [(TM.list.find(p => p.home) || {box: [540, 0, 540]}).box.reduce((a, v, i) => i % 2 ? a : a + v / 2, 0) / 18]; I.scrollLeft = box.offsetWidth * ux / 100 - I.clientWidth / 2; } else I.scrollLeft = 0;
    if (at && src) { const [ux, uy] = pct(at[0], at[1]), im = document.createElement('img'); im.id = 'tmapYou'; im.src = src; im.alt = ''; im.style.left = clamp(ux, 4, 96) + '%'; im.style.top = clamp(uy, 5, 100) + '%'; box.appendChild(im); }
  }
  function pick(k) { const p = TM.list.find(q => q.k === k), el = $('#tmapInfo'); TM.sel = k; d.classList.add('pk'); sfx('click');
    $('#tmapIn').querySelectorAll('.tmP,.tmN').forEach(e => e.classList.toggle('sel', e.dataset.k === k));
    el.innerHTML = `<h4>${esc2(p.n.replace('\n', ' '))}</h4><p>${esc2(p.d)}</p>` + p.items.filter(i => i).map(([im, t, r]) => `<div class="tmI">${im || ''}<span class="t">${esc2(t)}</span>${r || ''}</div>`).join('');
    el.classList.add('on'); el.scrollTop = 0;
    const I = $('#tmapIn'), b = d.classList.contains('long') && I.querySelector('.tmP.sel'); if (b && (b.offsetLeft < I.scrollLeft || b.offsetLeft + b.offsetWidth > I.scrollLeft + I.clientWidth)) I.scrollLeft = b.offsetLeft + b.offsetWidth / 2 - I.clientWidth / 2; }
  const TABS = {town: ['Town', 'THE TOWN'], south: ['South', 'THE SOUTH'], get wood() { return [WOOD_NAME.replace('The ', ''), WOOD_NAME.toUpperCase()]; }, parkville: ['Parkville', 'PARKVILLE'], sea: ['Deep Seas', 'THE DEEP SEAS']}, can = k => k === 'wood' ? woodOn() && !!(IMG['hall/wood'] || window.W3D && !W3D.dead && W3D.places) : k === 'south' ? !!IMG['hall/south'] || !!(window.W3D && !W3D.dead && W3D.places) : k !== 'parkville' || !!window.PARKBUS;
  function show(w) { TM.which = w; $('#tmapT').textContent = TABS[w][1]; TM.sel = null; d.classList.remove('pk'); d.classList.toggle('long', w === 'parkville'); $('#tmapInfo').classList.remove('on'); $('#tmapInfo').innerHTML = '';
    $('#tmapTabs').innerHTML = ''; for (const k in TABS) if (can(k)) { const b = document.createElement('button'); b.className = 'btn' + (k === w ? ' sel' : ''); b.dataset.k = k; b.textContent = TABS[k][0]; b.onclick = () => { if (TM.which !== k) { sfx('click'); show(k); } }; $('#tmapTabs').appendChild(b); }
    try { paint(); TM.list = PLACES[w](); } catch (e) { console.error(e); TM.list = []; }
    d.style.setProperty('--pc', w === 'sea' ? '#2a62a8' : ''); d.classList.add('on'); layout(); fogOn(w === 'sea'); }
  window.tmapOpen = () => { const m = WL.me; if (!m) return; const L = m.loc;
    document.querySelectorAll('.modal.on').forEach(q => q.classList.remove('on'));
    show(seaOf(L) !== undefined ? 'sea' : window.PARKBUS && L === PARKBUS.loc ? 'parkville' : typeof SOUTH !== 'undefined' && (L === SOUTH || typeof SMITHY !== 'undefined' && (L === SMITHY || L === MINE)) && can('south') ? 'south' : typeof WOOD !== 'undefined' && L === WOOD && can('wood') ? 'wood' : 'town'); sfx('click'); tick(); };
  /* the long map with a mouse: hold and pull (a finger slides it by itself) */
  { const I = $('#tmapIn'); let g = null; I.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' && d.classList.contains('long')) g = {x: e.clientX, s: I.scrollLeft, mv: 0}; }); window.addEventListener('pointermove', e => { if (!g) return; const v = e.clientX - g.x; if (Math.abs(v) > 5) g.mv = 1; if (g.mv) I.scrollLeft = g.s - v; }); window.addEventListener('pointerup', () => { if (g) { const q = g; setTimeout(() => { if (g === q) g = null; }, 0); } }); I.addEventListener('click', e => { if (g && g.mv) { e.stopPropagation(); e.preventDefault(); } }, true); }
  /* (9 Dec) THE TIME ON THE MAP (his ask: "allow players to see the time when they open the map"): the game clock, daynight.js */
  function tick() { const el = $('#tmapClock'); if (!el || !window.gameClock) return; const c = gameClock(); el.textContent = c.text; el.classList.toggle('night', c.night); }
  setInterval(() => { if (d.classList.contains('on')) tick(); }, 500);
  /* (11 Dec, his ask) THE TIME, TOP RIGHT of the screen while you walk about, in the map clock's look */
  { const hud = document.querySelector('#townHud'); if (hud) { hud.insertAdjacentHTML('beforeend', '<span id="hudClock"></span>');
      document.head.insertAdjacentHTML('beforeend', `<style>#hudClock{position:absolute;right:14px;top:calc(60px + env(safe-area-inset-top));z-index:6;pointer-events:none;font:700 22px 'Pixelify Sans';letter-spacing:1px;color:#fff;text-shadow:0 2px 0 #0f0b1e,2px 0 0 #0f0b1e,-2px 0 0 #0f0b1e,0 -2px 0 #0f0b1e}#hudClock.night{color:#9fb4ff}
/* (23 Dec 2026, his note: "popping up before the game loads... i can even see it on the map screen") not while the loader is up, not under an open window */
#phone:is(.hasLoad,#_x._x) #hudClock,#phone.hasModal.hasModal #hudClock{visibility:hidden}</style>`);
      setInterval(() => { const el = $('#hudClock'); if (!el || !window.gameClock) return; const c = gameClock(); if (window.ukClock) ukClock(c); else if (el.textContent !== c.text) el.textContent = c.text; el.classList.toggle('night', c.night); }, 500); } }
  window.tmapShut = () => { d.classList.remove('on'); sfx('close'); fogOn(false); for (const k in PHOTO) PHOTO[k].im = null; const c = $('#tmapCv'); c.width = c.height = 8; };   /* (31 Dec 2026: the pictures go, a phone in Parkville has little room to spare) */
  $('#tmapX').onclick = tmapShut;
  const b = $('#townMap'); if (b) b.onclick = tmapOpen;
})();
