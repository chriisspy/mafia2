/* ================= THE DEEP SEAS (1 Dec 2026, World Update 3, batch 1) =================
   A place like the South and the Forgotten Forest (loc 100 + its spot in HALLS), but with no ground picture: 5200 x 4000 game pixels of open
   sea drawn from one painted water tile (assets/sea/water.png: 8 frames that melt into each other), only what is on the screen. On it:
     THE BIG SHIP   at anchor at the Deep Seas fishing grounds. v2 (1 Dec, his note): her BASE (hull, gunwale, bare deck) is one painted picture
                    and everything on her is a picture of its own stood on the deck and sorted with the people by its foot row: mast, cabin,
                    wheel, crates, barrel, net, lanterns, rope, winch, ladder (Nano Banana Pro on his own art, cut by tools/make_sea.py).
                    Everyone fishes off her sides and bow (fishing.js: FISH_PLACES[SEA], fishHost). The wheel takes you home ("Sail home").
     YOUR BOAT      a sprite stack (his rule: special things are 3D), registered in STACK and baked by the game's own stackFrame, one picture
                    an angle. Moored at the ship's gangway; the boat button and you hop in. It has weight: it eases up to speed, glides on when you
                    let go, turns in an arc. Its wake and bow spray are pixel-art animations (assets/sea/fx.png), never code squares.
     TWO ISLANDS    Coconut Cay and Gull Rock, placed at full game pixel size, far out. Their pictures are only fetched when you come near.
                    Sail up to a landing and you step off (seaAutoLand), and walk about. The first time: NEW ISLAND UNLOCKED. Each hides one buried chest.
   THE WATER (1 Dec, v3, his notes): richer deep water with depth patches and teal round the islands, shores that lap, wading in the shallows, swimming,
                    Jump in / Board anywhere, Land at any side of a jetty or beach, sharks, sand footprints: the section THE WATER ITSELF.
   GETTING HERE: the moored boat at the lake, once you own a rod that can fish the deep (RODS deep:1). The ride out is played live (OC.cut).
   HOW IT HOOKS IN (index.html has one line for this file, in the boot chain): everything else wraps the game's own functions, the way
   forest.js and powers.js do: wlStep (the boat's movement, and the other players' boats), joyVec (the stick steers the boat, it does not walk
   you), wlGo, quiet, walletApply, pwOut / pwIn (a sailing flag rides on what you already send about yourself), fishFrame (the lake's tag).
   THE SERVER: functions/sea.js (seaIsle, seaChest). In the lab on this computer seaLocal stands in (localStorage m2lab_sea).
   THE LAB: seaLab() puts you on the ship; seaLab('cut') plays the ride out; seaLab('sail') in your boat; seaLab('cay' | 'rock') beside an island. */

/* ---------- the place ---------- */
const SEA = 100 + HALLS.length;
HALLS.push({k: 'sea', name: 'The Deep Seas', door: [-999, -999], spawn: [1050, 1410, 'back'], out: true, spots: [], hint: '\u00a0', back: [JETTY[0] - 22, JETTY[1]]});
const SEH = HALLS[SEA - 100];
// (8 Dec) where you come back into the town (index.html wlDoor: a hall's back): out from the lake, its jetty as before; else on the snow at the town ship's gangplank
Object.defineProperty(SEH, 'back', {get: () => OC.from === 'lake' ? [JETTY[0] - 22, JETTY[1]] : tbHome(), configurable: true});
/* (2 Dec, his notes: "make the map a bit bigger/more space between islands so the map feels bigger. and extend the map edges (fog) to be even bigger")
   5200 x 4000 now (was 3200 x 2400). Every place on it moved out from the top left corner by one rule, new middle = old middle x 1.5 + 200, so the layout and
   the story's directions stay (the cove north of the big ship, Amethyst Cay west of the cove, the fog wall far north, Castaway Key far south-west):
   tools/make_sea.py, make_pirate.py, make_amethyst.py, make_pete.py ('at') and their json. Sailing at 165 px/s: the ship to the cove ~8 s, to Amethyst Cay
   ~9 s, to Castaway Key ~8.5 s, to Coconut Cay ~13 s, to Gull Rock ~14 s (Blight's ship, 84 px/s: about twice that).
   THE EDGE: a deep bank of the purple fog all round (seaFog), SEA_FOG px deep. Its first wisps are SEA_NUDGE px in: from there a hand on the tiller turns you
   back (seaEdgeK, boatStep). SEA_EDGE is the hard limit no hull ever passes (deep in the solid fog: the nudge never lets you near it); feet stop at SEA_FOOTE. */
/* THE 3D SEA (23 Dec 2026, his ask: "add the deep seas to the game as the game, with the people, the quests, everything"). SEA3D: the sea is drawn by the block world (island/place-sea.js through w3d.js,
   w3sea.js), the rest of this file goes on running it: who is where, sailing, landing, the quests. Its islands lie 1.35 times as far apart as on the old flat map, every island about its own middle, so two
   seldom share a screen. seaFar = where a spot (or the corner of something w x h) of the old map lies now; every fixed spot in the quest files goes through it. ?flat = the old pictures */
const SEA3D = !/[?&]flat\b/.test(location.search), SEA_FAR = 1.35, SEA_PAD = 460, seaFarX = (x, w = 0) => Math.round((x + w / 2) * SEA_FAR + SEA_PAD - w / 2) - SEA_PAD, seaFar = (x, y, w = 0, h = 0) => [seaFarX(x, w), seaFarX(y, h)];
const sea3 = () => SEA3D && !!window.SEA3F && SEA3F.live();   // (a phone that cannot draw it: the old pictures)
const SEA_W = 7020, SEA_H = 5400, SEA_EDGE = 150, SEA_FOOTE = 330, SEA_NUDGE = 520, SEA_FOG = 540;
const SHIP_AT = seaFar(1714, 2041, 122, 218);                             // the top left of the ship's picture (122 x 218: its middle is about 1775, 2150)
const BOAT_VMAX = 165, BOAT_ACC = 1.9, BOAT_COAST = .6, BOAT_TURN = 3.6;   // px a second flat out | how fast it picks up, and lets go (1/s) | radians a second (1 Dec, his note "make the small boat faster and turn faster": was 126, 1.35, .6, 2.5)
/* VESSELS (batch 2): what can be sailed. Your boat, and (pirate.js adds it) Captain Blight's ship. A boat object carries its kind in .k and where it is tied up in .at;
   OC.boat is always the one you are in (or were last in); OC.mine is your own; OC.fleet is every one of them that is yours to see.
   st = its sprite stack | vmax, acc, coast, turn = how it handles (your boat's are the BOAT_ numbers) | bow, stern, hw = its size for bumping into things |
   seat = how far along it you sit (minus = aft) | lift = how high its floor is | big = it only ties up at a landing marked big | rig = a row of its stack drawn over you |
   snd = the sound it makes under way */
const VES = {boat: {st: 'sea_boat', vmax: BOAT_VMAX, acc: BOAT_ACC, coast: BOAT_COAST, turn: BOAT_TURN, bow: SEA3D ? 25 : 17, stern: SEA3D ? 28 : 15, hw: SEA3D ? 11 : 8, seat: SEA3D ? -9 : 0, lift: SEA3D ? 0 : 3, sit: 1, snd: 'sea_putt'}}, VES_IDS = ['boat'];
/* THE BIG SHIPS AS THEY ARE IN BLOCKS (23 Dec 2026, island/ships.json): the quest files hand each of them in with the size of her flat picture; in the 3D world she gets the size she has there, whichever file it is */
const SEA_3V = {}; { const big = {bow: 50, stern: 50, hw: 21, seat: -34, lift: 0}, brig = {bow: 45, stern: 45, hw: 19, seat: -33, lift: 0}; Object.assign(SEA_3V, {blight: big, tide: big, dead: big, nvsloop: {bow: 35, stern: 35, hw: 15, seat: -23, lift: 0}, nvbrig: brig, smbrig: brig}); }
if (SEA3D) for (const k in SEA_3V) Object.defineProperty(VES, k, {configurable: true, enumerable: false, get: () => undefined, set(v) { Object.defineProperty(VES, k, {value: Object.assign(v, SEA_3V[k]), writable: true, enumerable: true, configurable: true}); }});
const ves = B => VES[B && B.k] || VES.boat;
const CHEST_COINS = 500;                                  // shown only; functions/sea.js is what pays
const OC = {J: null, reg: [], moors: [], ship: null, art: null, isle: {}, in: false, sail: false, at: 0, boat: {x: 0, y: 0, a: -Math.PI / 2, v: 0, av: 0, k: 'boat', at: 0}, fleet: [], tgt: null, auto: null,
  hop: null, dock: null, cut: null, title: null, seen: false, wake: [], spray: [], isl: {}, ch: {}, ban: null, dig: null, pop: null, cx: 0, cy: 0, scroll: 0, putt: 0, gate: null, going: false, fishOn: false, gulls: null};
OC.mine = OC.boat; OC.fleet.push(OC.boat);
try { OC.seen = localStorage.getItem('m2_sea_seen') === '1'; } catch (e) {}
const TAU2 = Math.PI * 2, angd = (a, b) => ((a - b) % TAU2 + TAU2 * 1.5) % TAU2 - Math.PI;   // the short way round from b to a
const seaBusy = () => !!(OC.cut || OC.hop || OC.dock || OC.dig || OC.bite);
/* (8 Dec 2026, the freeze at sea) SPARE TIME THAT RUNS OUT. Safari (every iPhone) has no requestIdleCallback, and the ships' bake queues (shipw.js The Black Tide,
   pirate.js The Reckoning, naval.js) fell back to a stand-in whose time left was always 10 ms: their "while there is time left" loops never stopped, so every
   heading of a ship (~190 slices: 1.2 s on a fast computer, many seconds on a phone) was baked in ONE go and the picture froze. This stand-in really runs out
   (about 12 ms a go, one go every ~34 ms); browsers that have the real one keep it. */
if (typeof window.requestIdleCallback !== 'function') { window.requestIdleCallback = (f, o) => setTimeout(() => { const t = performance.now(); f({didTimeout: false, timeRemaining: () => Math.max(0, 12 - (performance.now() - t))}); }, 34); window.cancelIdleCallback = id => clearTimeout(id); }

/* ---------- what is solid, what is floor ----------
   Three small masks (the ship, each island), each with a place on the map, straight from sea.json (run lengths: no picture to fetch).
   walk = where feet may be; solid = where a boat may not. The hall's own fields are filled in by hand (index.html hallGrid would want a
   'hallw/sea' picture): H.g is a real grid for path finding; H.m is asked one pixel at a time (hallOk), so it is a stand-in that looks the
   pixel up in the three masks, instead of a 5200 x 4000 array in every player's memory whether they ever sail or not. */
function seaUnrle(runs, n) { const a = new Uint8Array(n); let i = 0, on = 0; for (const r of runs) { if (on) a.fill(1, i, i + r); i += r; on ^= 1; } return a; }
function seaRegion(id, x, y, w, h, walk, solid) { OC.reg.push({id, x, y, w, h, walk: seaUnrle(walk, w * h), solid: seaUnrle(solid, w * h)}); }
function seaFoot(x, y) { x = Math.round(x); y = Math.round(y); for (const r of OC.reg) { const lx0 = x - r.x, ly0 = y - r.y; if (lx0 >= 0 && ly0 >= 0 && lx0 < r.w && ly0 < r.h) return r.walk[ly0 * r.w + lx0]; } return 0; }
function seaSolid(x, y) { x = Math.round(x); y = Math.round(y); if (x < SEA_EDGE || y < SEA_EDGE || x > SEA_W - SEA_EDGE || y > SEA_H - SEA_EDGE) return 1;
  for (const r of OC.reg) { const lx0 = x - r.x, ly0 = y - r.y; if (lx0 >= 0 && ly0 >= 0 && lx0 < r.w && ly0 < r.h) return r.solid[ly0 * r.w + lx0]; } return 0; }
const seaRegAt = (x, y) => OC.reg.find(r => x >= r.x && y >= r.y && x < r.x + r.w && y < r.y + r.h) || null;
const seaOnShip = e => { const r = OC.reg[0]; if (!r || e.x < r.x || e.x >= r.x + r.w || e.y < r.y || e.y >= r.y + r.h) return false; const i = (Math.floor(e.y) - r.y) * r.w + Math.floor(e.x) - r.x; return !!(r.walk[i] || r.solid[i] && !(r.hi && !r.sw[i])); };   // (her deck or her hull: not the water round her)
/* (2 Dec, his note: "both big and small ships are getting stuck on the edge fog and on islands/corners") A HULL IS ITS WHOLE OUTLINE now: a point every 5 px or
   less all the way round her (an oval from her bow to her stern, as wide as hw amidships) and down her middle, worked out once a kind of vessel (seaHullPts),
   not 5 or 11 points: a jetty's end or a rock's corner can no longer slip in between two of them and then hold her fast when she turns. Across her is squashed
   (SEA_SQ) the way she is drawn. Her box clear of every island's box and of the fog: nothing is looked up at all. */
const SEA_SQ = SEA3D ? 1 : .62, SEA_DSQ = SEA3D ? 1 : .55, SEA_LSQ = SEA3D ? 1 : .65, SEA_RS = [], SEA_DIR8 = Array.from({length: 8}, (_, i) => [Math.cos(i * Math.PI / 4), Math.sin(i * Math.PI / 4)]);
function seaHullPts(V) { const key = V.bow + ',' + V.stern + ',' + V.hw; if (V._hp && V._hpOf === key) return V._hp; const b = V.bow, n = V.stern, w = V.hw, P = [[b, 0], [-n, 0], [0, w], [0, -w]];
  const N = Math.max(12, Math.ceil(TAU2 * Math.max(b, n, w) / 5)); for (let i = 1; i < N; i++) { if (i === N / 2 || i === N / 4 || i === N * 3 / 4) continue; const th = i / N * TAU2, c = Math.cos(th); P.push([c * (c > 0 ? b : n), Math.sin(th) * w]); }
  for (let al = -n + 6; al < b - 5; al += 9) P.push([al, 0]);   // (down her middle: nothing small can sit inside her outline)
  V._hpOf = key; return V._hp = P; }
function seaBoatHits(x, y, a, V) { V = V || VES.boat; const c = Math.cos(a), s = Math.sin(a), R = Math.max(V.bow, V.stern, V.hw) + 1, Ry = R * SEA_SQ + 1, rs = SEA_RS; rs.length = 0;
  const edge = x - R < SEA_EDGE || y - Ry < SEA_EDGE || x + R > SEA_W - SEA_EDGE || y + Ry > SEA_H - SEA_EDGE;
  for (const r of OC.reg) if (x + R >= r.x && x - R < r.x + r.w && y + Ry >= r.y && y - Ry < r.y + r.h) rs.push(r);
  if (!edge && !rs.length) return 0;
  for (const p of seaHullPts(V)) { const px = Math.round(x + c * p[0] - s * p[1]), py = Math.round(y + (s * p[0] + c * p[1]) * SEA_SQ);
    if (edge && (px < SEA_EDGE || py < SEA_EDGE || px > SEA_W - SEA_EDGE || py > SEA_H - SEA_EDGE)) return 1;
    for (const r of rs) { const lx0 = px - r.x, ly0 = py - r.y; if (lx0 >= 0 && ly0 >= 0 && lx0 < r.w && ly0 < r.h) { if (r.solid[ly0 * r.w + lx0]) return 1; break; } } }
  return 0; }
// which way open water lies from the land she touches at (x, y, a): round every point of her outline that is on land, the ways (5 px out) that are clear, added up
function seaHullNormal(x, y, a, V) { const c = Math.cos(a), s = Math.sin(a); let nx = 0, ny = 0, hx = 0, hy = 0, h = 0;
  for (const p of seaHullPts(V)) { const px = x + c * p[0] - s * p[1], py = y + (s * p[0] + c * p[1]) * SEA_SQ; if (!seaSolid(px, py)) continue; h++; hx += px; hy += py;
    for (const d of SEA_DIR8) if (!seaSolid(px + d[0] * 5, py + d[1] * 5)) { nx += d[0]; ny += d[1]; } }
  if (!h) return null; let L = Math.hypot(nx, ny); if (L < .01) { nx = x - hx / h; ny = y - hy / h; L = Math.hypot(nx, ny); } return L < .01 ? null : [nx / L, ny / L]; }
/* SLIDING: a move that would put her on land is never simply refused (that is what left boats stuck nose-in on a corner, unable to go on or turn). She goes as
   far as she can, then the rest of the move is turned along the shore (its part INTO the land taken off: seaHullNormal), and if that is blocked too (a corner,
   a bay) the move turned further round either way, the shore's side first, shorter the further it turns. Returns how much of the move she made, 0 - 1. */
function seaSlide(B, V, mx, my) { const L = Math.hypot(mx, my); if (L < 1e-4) return 1;
  if (!seaBoatHits(B.x + mx, B.y + my, B.a, V)) { B.x += mx; B.y += my; return 1; }
  let f = 0; for (let lo = 0, hi = 1, i = 0; i < 5; i++) { const q = (lo + hi) / 2; if (!seaBoatHits(B.x + mx * q, B.y + my * q, B.a, V)) { lo = q; f = q; } else hi = q; }
  B.x += mx * f; B.y += my * f; const rx = mx * (1 - f), ry = my * (1 - f), rl = L * (1 - f), ux = mx / L, uy = my / L; let best = null;
  const n = seaHullNormal(B.x + rx, B.y + ry, B.a, V);
  if (n) { const into = rx * n[0] + ry * n[1]; if (into < 0) { const tx = rx - n[0] * into, ty = ry - n[1] * into; if (Math.hypot(tx, ty) > rl * .05 && !seaBoatHits(B.x + tx, B.y + ty, B.a, V)) best = [tx, ty]; } }
  if (!best) { const ang = Math.atan2(ry, rx), sd = n ? Math.sign(angd(Math.atan2(n[1], n[0]), ang)) || 1 : 1;
    out: for (const k of [.3, .6, .9, 1.2, 1.45]) for (const sg of [sd, -sd]) { const a2 = ang + sg * k, l2 = rl * Math.cos(k), tx = Math.cos(a2) * l2, ty = Math.sin(a2) * l2; if (!seaBoatHits(B.x + tx, B.y + ty, B.a, V)) { best = [tx, ty]; break out; } } }
  if (!best && n && -(ux * n[0] + uy * n[1]) < .9) { const q = Math.max(.4, rl * .6); if (!seaBoatHits(B.x + n[0] * q, B.y + n[1] * q, B.a, V)) best = [n[0] * q, n[1] * q]; }   // (caught on a corner at a slant: she glances off it, a hair back toward open water, and slides on next frame; square on, she rests against it, no jiggle)
  if (best) { B.x += best[0]; B.y += best[1]; } return clamp((f * L + (best ? Math.max(0, best[0] * ux + best[1] * uy) : 0)) / L, 0, 1); }
// TURNING next to land: a long ship's bow or stern swinging into a jetty no longer freezes her. She is eased off the land as she turns (toward open water, about as
// far as the swing moves her ends: a few px a frame at most); only if that is no good either does the turn wait (half of it is tried first). Returns how much of it she made.
function seaTurn(B, V, da) { if (Math.abs(da) < 1e-6) return 1;
  for (const k of [1, .5]) { const a1 = B.a + da * k; if (!seaBoatHits(B.x, B.y, a1, V)) { B.a = a1; return k; }
    const n = seaHullNormal(B.x, B.y, a1, V); if (!n) continue; const r = Math.min(5, Math.abs(da * k) * Math.max(V.bow, V.stern) * 1.3 + .8);
    for (const q of [.4, .75, 1]) { const px = n[0] * r * q, py = n[1] * r * q; if (!seaBoatHits(B.x + px, B.y + py, a1, V)) { B.x += px; B.y += py; B.a = a1; return k; } } }
  return 0; }
// WEDGED (held fast with the stick pushed, in a bay or a corner): the nearest clear place a little off the land, turned toward where you are steering (seaUnstick eases her there)
function seaFreeToward(B, V, want) { let da = want == null ? 0 : clamp(angd(want, B.a), -.7, .7); const c = Math.cos(B.a), s = Math.sin(B.a);
  const n = seaHullNormal(B.x + c * 3, B.y + s * 3 * SEA_SQ, B.a, V) || seaHullNormal(B.x, B.y, B.a + da, V) || [-c, -s], th0 = Math.atan2(n[1], n[0]);
  if (Math.abs(da) < .3) { const tl = angd(th0 + Math.PI / 2, B.a), tr = angd(th0 - Math.PI / 2, B.a); da = clamp(Math.abs(tl) < Math.abs(tr) ? tl : tr, -.6, .6); }   // (pushing straight at it: turned along the shore)
  for (let r = 3; r <= 60; r += 3) for (const q of [0, .5, -.5, 1, -1, 1.6, -1.6]) { const px = B.x + Math.cos(th0 + q) * r, py = B.y + Math.sin(th0 + q) * r;
    for (const k of [1, .6, .3, 0]) if (!seaBoatHits(px, py, B.a + da * k, V)) return [px, py, B.a + da * k]; }
  return seaFree(B.x, B.y, B.a, V); }
// how she lies against the map's edge: 0 out in the open .. 1 deep in the fog (from any part of her), and the way out to the edge (a corner: both ways)
function seaEdgeK(B, V) { const c = Math.cos(B.a), s = Math.sin(B.a), as = Math.abs(s), ac = Math.abs(c);
  const xr = Math.max(c * V.bow, -c * V.stern) + as * V.hw, xl = Math.max(-c * V.bow, c * V.stern) + as * V.hw, yd = (Math.max(s * V.bow, -s * V.stern) + ac * V.hw) * SEA_SQ, yu = (Math.max(-s * V.bow, s * V.stern) + ac * V.hw) * SEA_SQ;
  const span = SEA_NUDGE - SEA_EDGE - 60, k = e => clamp((SEA_NUDGE - e) / span, 0, 1), kl = k(B.x - xl), kr = k(SEA_W - B.x - xr), kt = k(B.y - yu), kb = k(SEA_H - B.y - yd);
  const K = Math.max(kl, kr, kt, kb); if (K <= 0) return null; const nx = kr - kl, ny = kb - kt, L = Math.hypot(nx, ny) || 1; return {k: K, nx: nx / L, ny: ny / L}; }
/* (2 Dec, his ask: "if a ship gets stuck make it so the ship gets slowly pushed back into the water") a boat that finds itself on land (a jetty's side, the
   shallows, a beach: however it got there) is EASED back out to the nearest clear water, never moved in a jump: seaFree looks outward from her in rings for the
   nearest place (and a little turn) where nothing of her touches land; seaUnstick slides her there (faster the further, about a second) and turns her toward it a
   little. Asked again every .6 s while she is still on land. Used for your boat, Blight's ship (sailed or drifting while you walk her deck) and the hunters. */
function seaFree(x, y, a, V) { for (let r = 3; r <= 420; r += r < 160 ? 3 : 8) { const n = Math.max(8, Math.round(r / 3)); for (let i = 0; i < n; i++) { const th = i / n * TAU2, px = x + Math.cos(th) * r, py = y + Math.sin(th) * r * (SEA3D ? 1 : .7);
      for (const da of [0, .2, -.2, .45, -.45]) if (!seaBoatHits(px, py, a + da, V)) return [px, py, a + da]; } } return null; }
function seaUnstick(B, V, dt) { V = V || ves(B); const now = performance.now();
  if (B.us && B.us.force) { const U = B.us, dx = U.x - B.x, dy = U.y - B.y, d = Math.hypot(dx, dy), st = Math.min(d, (30 + d * 3) * dt);   // (wedged: eased off to the place seaFreeToward found)
    const na = B.a + angd(U.a, B.a) * Math.min(1, dt * 5); let done = false;   // (through clear water only: the move and the turn together, else the move; a pixel of land in the way: a longer step, up to the place itself, which is clear)
    for (let k = st; !done; k = Math.min(d, k * 2)) { const nx = d > .01 ? B.x + dx / d * k : B.x, ny = d > .01 ? B.y + dy / d * k : B.y;
      if (!seaBoatHits(nx, ny, na, V)) { B.x = nx; B.y = ny; B.a = na; done = true; } else if (!seaBoatHits(nx, ny, B.a, V)) { B.x = nx; B.y = ny; done = true; } else if (k >= d) { B.x = U.x; B.y = U.y; B.a = U.a; done = true; } }
    B.v *= Math.max(0, 1 - dt * 3); B.av = 0;
    if ((d < .5 && Math.abs(angd(U.a, B.a)) < .03) || now > U.t) B.us = null; return true; }
  if (!seaBoatHits(B.x, B.y, B.a, V)) { B.us = null; return false; }
  if (!B.us || now > B.us.t) { const f = seaFree(B.x, B.y, B.a, V); B.us = f ? {x: f[0], y: f[1], a: f[2], t: now + 600} : {x: B.x, y: B.y, a: B.a, t: now + 2000}; }
  const U = B.us, dx = U.x - B.x, dy = U.y - B.y, d = Math.hypot(dx, dy), st = Math.min(d, (14 + d * 1.4) * dt);
  if (d > .01) { B.x += dx / d * st; B.y += dy / d * st; } B.a += angd(U.a, B.a) * Math.min(1, dt * 2); B.v *= Math.max(0, 1 - dt * 4); B.av = 0; return true; }
function seaSetup(J) {
  OC.J = J; const S = J.ship; OC.ship = {x: SHIP_AT[0], y: SHIP_AT[1], w: S.w, h: S.h};
  seaRegion('ship', SHIP_AT[0], SHIP_AT[1], S.w, S.h, S.walk, S.solid);
  const H = SEH; H.w = SEA_W; H.h = SEA_H; H.gs = 4; H.gw = Math.ceil(H.w / 4); H.gh = Math.ceil(H.h / 4); H.g = new Uint8Array(H.gw * H.gh);
  seaGrid(OC.reg[0]);
  H.m = new Proxy({}, {get: (o, k) => { const i = +k; return i === i ? seaFootOk(i % SEA_W, Math.floor(i / SEA_W)) : undefined; }});   // (1 Dec: the shallows and the open water are somewhere to be too: seaFootOk)
  H.spawn = [SHIP_AT[0] + S.spawn[0], SHIP_AT[1] + S.spawn[1], 'back'];
  // where a boat ties up, and where you stand when you step out of it: the ship's gangway first, then every island landing
  OC.moors = [{id: 'ship', x: SHIP_AT[0] + S.moor[0], y: SHIP_AT[1] + S.moor[1], a: -Math.PI / 2, foot: [SHIP_AT[0] + S.gang[0], SHIP_AT[1] + S.gang[1], 'right']}];
  for (const k in J.isles) seaAddIsle(k, J.isles[k]);
  STACK.sea_boat = {s: J.boat.s, n: J.boat.n, squash: J.boat.squash, hover: 0, ground: 1, px: 1, rows: J.boat.rows};   // drawn at the cast's own pixel size, like the Godfather
  seaMoorBoat(0); if (SEA3D) seaWalkMap('ship');
}
/* THE GROUND OF THE 3D ISLANDS (mafia2-art/town3d/sea_walk.py): one small picture an island, made by walking it with the 3D world's own rules. Red = how high you stand on that spot (0: nobody can),
   green = 1 a boat is stopped | 2 shallow, you wade | 4 sand | 8 a dirt path | 16 a swimmer is stopped. 64 px more on every side than the island's box, for the rocks out in the water.
   Its masks take the place of the flat ones: what stops you is what you see. r.hi = the heights, r.sw = what stops a swimmer */
const SEA_WM = {}, SEA_WPAD = 64;
function seaWalkMap(k, again) { if (SEA_WM[k] && !again) return SEA_WM[k]; const f = 'island/sea' + (k === 'cay' ? '' : k) + '-walk.png';
  return SEA_WM[k] = new Promise((ok, no) => { const im = new Image(); im.onload = () => ok(im); im.onerror = no; im.src = f + '?v=' + (typeof av === 'function' ? av(f) : BUILD); }).then(im => { const r = OC.reg.find(q => q.id === k); if (!r || r.hi) return;
    const w = im.naturalWidth, h = im.naturalHeight, c = mk(w, h), x = c.getContext('2d', {willReadFrequently: true}); x.drawImage(im, 0, 0); const d = x.getImageData(0, 0, w, h).data, n = w * h, H = SEH;
    const I = OC.J.isles[k], x0 = I ? I.x : SHIP_AT[0], y0 = I ? I.y : SHIP_AT[1], hi = new Uint8Array(n), walk = new Uint8Array(n), solid = new Uint8Array(n), shal = new Uint8Array(n), gt = new Uint8Array(n), sw = new Uint8Array(n);
    for (let i = 0; i < n; i++) { const g = d[i * 4 + 1]; hi[i] = d[i * 4]; walk[i] = hi[i] ? 1 : 0; solid[i] = g & 1; shal[i] = g & 2 ? 1 : 0; gt[i] = g & 4 ? 1 : g & 8 ? 2 : 0; sw[i] = g & 16 ? 1 : 0; }
    for (let gy = Math.floor(r.y / 4); gy <= Math.floor((r.y + r.h) / 4); gy++) H.g.fill(0, gy * H.gw + Math.floor(r.x / 4), gy * H.gw + Math.floor((r.x + r.w) / 4) + 1);
    Object.assign(r, {x: x0 - SEA_WPAD, y: y0 - SEA_WPAD, w, h, walk, solid, shal, gt, sw, hi, shalOf: solid, rim: new Uint8Array(n), rimOf: solid}); seaGrid(r); seaGridWet(r); seaMoorFit(k); }).catch(e => { delete SEA_WM[k]; throw e; }); }
/* the moorings, for the 3D boats and the 3D jetties: each boat is brought in along the line from where it lay to where you step off, until her side nearly touches; and you step off onto the nearest dry spot */
function seaMoorFit(k) { for (const q of OC.moors) { if (q.free || q.id !== k) continue; const V = q.big ? VES.blight || SEA_BIG3 : VES.boat, f0 = q.foot; let x = q.x, y = q.y;
    const L = Math.hypot(f0[0] - x, f0[1] - y) || 1, ux = (f0[0] - x) / L, uy = (f0[1] - y) / L; let t = 0; if (seaBoatHits(x, y, q.a, V)) { while (t > -160 && seaBoatHits(x + ux * t, y + uy * t, q.a, V)) t--; t -= 2; } else { while (t < L && !seaBoatHits(x + ux * (t + 1), y + uy * (t + 1), q.a, V)) t++; t = Math.max(0, t - 2); }
    q.x = Math.round(x + ux * t); q.y = Math.round(y + uy * t); if (SEA3D && k === 'rot' && !q.big) q.y += 8; let b = null, bd = 1e9; const c = Math.cos(q.a), s = Math.sin(q.a);
    const hid = (i, j) => { for (let k = 6; k <= 66; k += 4) { const u = i + .4 * k, v = j + .92 * k, al = u * c + v * s, ac = -u * s + v * c; if (al < V.bow + 2 && al > -V.stern - 2 && Math.abs(ac) < V.hw + 3) return 40; } return 0; }, R = q.big ? 90 : 60;   // (the 3D camera looks from there: you are not put down behind a big ship)
    for (let j = -R; j <= R; j += 2) for (let i = -R; i <= R; i += 2) { const px = q.x + i, py = q.y + j, al = i * c + j * s, ac = -i * s + j * c, g = Math.hypot(Math.max(0, al - V.bow, -V.stern - al), Math.max(0, Math.abs(ac) - V.hw)); if (g > 34 || g >= bd - .01 && b) { if (g !== bd) continue; }
      if (!seaRoom(px, py)) continue; const d = g + Math.hypot(px - f0[0], py - f0[1]) * .12 + (q.big && SEA3D ? hid(i, j) : 0); if (d < bd) { bd = d; b = [px, py]; } }
    if (b) q.foot = [b[0], b[1], dirFrom(b[0] - q.x, b[1] - q.y)]; else if (!seaFoot(f0[0], f0[1])) { const e = seaDry(f0[0], f0[1], 60); if (e) q.foot = [e[0], e[1], f0[2]]; }
    for (const B of OC.fleet) if (OC.moors[B.at] === q && !(OC.sail && B === OC.boat)) { B.x = q.x; B.y = q.y; } } }
// dry ground with room round it: you are put down where you can walk on, never on the last plank by a post
const seaRoom = (x, y) => { if (!seaFoot(x, y)) return false; for (const [a, b] of [[5, 0], [-5, 0], [0, 5], [0, -5]]) if (!seaFoot(x + a, y + b)) return false; let n = 0; for (const d of SEA_DIR8) if (seaFoot(x + d[0] * 14, y + d[1] * 14)) n++; return n >= 3; };
const seaDry = (x, y, R) => { for (let q = 0; q <= R; q += 2) for (let i = 0, n = Math.max(1, q * 2); i < n; i++) { const a = i / n * TAU2, X0 = Math.round(x + Math.cos(a) * q), Y0 = Math.round(y + Math.sin(a) * q); if (seaRoom(X0, Y0)) return [X0, Y0]; } return null; };
const SEA_BIG3 = {bow: 52, stern: 52, hw: 22};
// how high you stand at a spot of the sea, in the 3D world: the ground, the shallows (6), or the open water (the sea lies at 10)
function seaHigh(x, y) { x = Math.round(x); y = Math.round(y); const r = seaRegAt(x, y); if (!r || !r.hi) return 10; const i = (y - r.y) * r.w + x - r.x; if (r.hi[i]) return r.hi[i]; if (r.shal[i]) return 6; if (!r.sw[i]) return 10;
  for (let q = 2; q <= 14; q += 2) for (const d of SEA_DIR8) { const X0 = x - r.x + Math.round(d[0] * q), Y0 = y - r.y + Math.round(d[1] * q); if (X0 >= 0 && Y0 >= 0 && X0 < r.w && Y0 < r.h && r.hi[Y0 * r.w + X0]) return r.hi[Y0 * r.w + X0]; } return 0; }
function seaGrid(r) { const H = SEH; for (let gy = Math.floor(r.y / 4); gy <= Math.floor((r.y + r.h) / 4); gy++) for (let gx = Math.floor(r.x / 4); gx <= Math.floor((r.x + r.w) / 4); gx++) {
    const px = gx * 4 + 2 - r.x, py = gy * 4 + 2 - r.y; if (px >= 0 && py >= 0 && px < r.w && py < r.h && r.walk[py * r.w + px]) H.g[gy * H.gw + gx] = 1; } }
// one island: its masks, its place in the path grid, its landings. (batch 2: pirate.js adds Dead Calm Cove and Amethyst Cay with this, from its own json: I.dir = their folder,
// I.sheet / I.rects = their own prop sheet. A landing marked big is only for a vessel that is big; q.a = the way a boat lies there.)
function seaAddIsle(k, I) { if (!I.far) { I.far = 1; [I.x, I.y] = seaFar(I.x, I.y, I.w, I.h); } OC.J.isles[k] = I; seaRegion(k, I.x, I.y, I.w, I.h, I.walk, I.solid); seaGrid(OC.reg[OC.reg.length - 1]); I.id = k; I.cx = I.x + I.w / 2; I.cy = I.y + I.h / 2;
  for (const q of I.land) { const dx = q.foot[0] - q.boat[0], dy = q.foot[1] - q.boat[1];
    OC.moors.push({id: k, isle: I, big: !!q.big, x: I.x + q.boat[0], y: I.y + q.boat[1], a: q.a != null ? q.a : Math.abs(dy) > Math.abs(dx) ? Math.atan2(dy, dx) : -Math.PI / 2, foot: [I.x + q.foot[0], I.y + q.foot[1], q.foot[2] || 'front']}); }
  if (SEA3D) seaWalkMap(k); }
function seaMoorBoat(i, B) { const q = OC.moors[i]; B = B || OC.boat; B.at = i; B.x = q.x; B.y = q.y; B.a = q.a; B.v = 0; B.av = 0; }
// where you are while you are in a boat: its middle, or along it at its wheel
// a point on the screen over a big ship's hull (her deck as you see it: along her and across her, the across squashed the way the stack is)
const seaOnHull = (B, x, y) => { const V = ves(B), c = Math.cos(B.a), s = Math.sin(B.a), dx = x - B.x, dy = (y - B.y + (V.lift || 0) * .5) / SEA_DSQ, al = dx * c + dy * s, ac = -dx * s + dy * c; return al < V.bow && -al < V.stern && Math.abs(ac) < V.hw + 3; };
/* (2 Dec, his note: "the ghosts and the player on the ship look too dumb when turning the boat") EVERYONE ON A DECK goes by the heading her PICTURE is drawn at:
   her stack is baked at V.ang (or 48) headings, so placed at B.a itself they slid across her deck as she turned and jumped back each time her picture stepped.
   seaDeckPt: a point on her deck (across ax, + to her starboard; along al, + to her bow) on the ground. seaDeckSnap: where that is drawn, snapped once to HER pixels
   (so nobody shivers a pixel against her as she moves). seaDeckBase: their order on her (feet further down the screen draw later; all within B.y +- .1).
   seaFace: the way a figure looks (front/back/left/right) for a way along her deck, as it is on the screen. */
const seaDrawA = B => { if (SEA3D) return B.a; const na = ves(B).ang || 48; return Math.round((B.a - Math.PI / 2) / TAU2 * na) / na * TAU2 + Math.PI / 2; };
const seaDeckPt = (B, ax, al) => { const A = seaDrawA(B), c = Math.cos(A), s = Math.sin(A); return [B.x + ax * s + al * c, B.y + SEA_DSQ * (al * s - ax * c)]; };
const seaDeckSnap = (B, p) => [cam.x + XP(B.x) + Math.round(p[0] - B.x), cam.y + YP(B.y) + Math.round(p[1] - B.y)];
const seaDeckBase = (B, y) => B.y + (y - B.y) * .001;
const seaFace = (B, ax, al) => { const A = seaDrawA(B), c = Math.cos(A), s = Math.sin(A); return dirFrom(ax * s + al * c, SEA_DSQ * (al * s - ax * c)); };
const seaSeat = B => seaDeckPt(B, 0, ves(B).seat);
Object.defineProperty(SEH, 'step', {get: () => OC.sail || seaBusy() ? 'none' : OC.mode === 'wade' ? 'wade' : OC.mode === 'swim' ? 'swim' : WL.me && seaOnShip(WL.me) ? 'wood' : 'grass', configurable: true});

/* ---------- pictures: nothing here is fetched when the game starts. The ship, the boat and the water come in when you set off;
   an island's ground (and the one sheet of props they share) when you first come within 700 px of it ---------- */
const seaCut = (im, r, flip) => { const c = mk(r[2], r[3]), x = c.getContext('2d'); if (flip) { x.translate(r[2], 0); x.scale(-1, 1); } x.drawImage(im, r[0], r[1], r[2], r[3], 0, 0, r[2], r[3]); return c; };
function seaArt() {
  if (OC.art) return OC.art;
  if (sea3()) return OC.art = Promise.all([SEA3F.load(), ...OC.reg.map(r => seaWalkMap(r.id))]).then(() => { if (!sea3()) { OC.art = null; return seaArt(); } OC.layers = []; }).catch(e => { OC.art = null; throw e; });   // (3D: the block world, and the ground of every island: 0.2 MB in all)
  const L = (k, f) => load(k, 'assets/sea/' + f);
  return OC.art = Promise.all([L('sea/water', 'water.png'), L('sea/ship', 'ship.png'), L('sea/fx', 'fx.png'), L('stack/sea_boat', 'boat.png')]).then(() => { seaDepthEnsure(); seaFogTex();   // (the sea's depth and its edge fog: worked out while the pictures come in, not on the first frame)
    const S = OC.J.ship, im = IMG['sea/ship']; OC.layers = S.layers.map(q => ({k: q.k, img: seaCut(im, q.r), x: q.x, y: q.y, base: q.base, prof: !!q.prof}));
    OC.sailImg = {img: seaCut(im, S.sail.r), x: S.sail.x, y: S.sail.y, base: S.sail.base};
    // the bow spray is drawn pointing up the screen: turned here once to 16 headings (solid pixels, no smoothing), so a boat going any way throws it the right way
    const F = OC.J.fx.spray, fx = IMG['sea/fx'], D = Math.ceil(Math.hypot(F.w, F.h)) | 1; OC.sprayD = D;
    OC.sprayRot = Array.from({length: 16}, (_, i) => { const c = mk(D * F.n, D), x = c.getContext('2d'); x.imageSmoothingEnabled = false;
      for (let f = 0; f < F.n; f++) { x.save(); x.beginPath(); x.rect(f * D, 0, D, D); x.clip(); x.translate(f * D + D / 2, D / 2); x.rotate(i / 16 * TAU2); x.scale(1, -1); x.drawImage(fx, f * F.w, F.y, F.w, F.h, -F.w / 2, -6, F.w, F.h); x.restore(); }   /* (1 Dec, his note: "this animation should be flipped") flipped end for end in the same spot: the curls now spread back along the hull from the bow, not forward off it */
      const d = x.getImageData(0, 0, c.width, c.height), p = d.data; for (let k = 3; k < p.length; k += 4) p[k] = p[k] > 110 ? 255 : 0; x.putImageData(d, 0, 0); c.apex = seaApex(p, c.width, D, i / 16 * TAU2); return c; });   /* (2 Dec) where the V's point is in it: seaBowSpray puts it under the hull's tip */
  }).catch(e => { OC.art = null; throw e; });
}
function isleArt(I) {   // asked for once; drawn from the frame it arrives
  if (sea3()) return;
  const A0 = OC.isle[I.id]; if (A0 && !(A0.failT && performance.now() > A0.failT)) return;   // (8 Dec) a picture that did not come: asked again after a pause (2 s, 4 s, ... 15 s), never every frame
  const A = OC.isle[I.id] = {ok: false, props: [], n: A0 ? A0.n || 0 : 0};
  const dir = I.dir || 'assets/sea/', sk = I.sheet || 'sea/props', rects = I.rects || OC.J.props; OC.propsAsk = OC.propsAsk || {};
  const sheet = IMG[sk] ? Promise.resolve() : (OC.propsAsk[sk] || (OC.propsAsk[sk] = load(sk, dir + 'props.png')));
  Promise.all([load('sea/' + I.id, dir + I.id + '.png'), sheet]).then(() => { A.img = IMG['sea/' + I.id];
    A.props = I.props.map(q => { const img = seaCut(IMG[sk], rects[q.k], q.flip); return {q, img, x: I.x + q.x, y: I.y + q.y, base: I.y + q.base, a: 1, big: q.k === 'hut' || q.k === 'tower' || (!!I.dir && img.height > 44)}; }); A.ok = true; const r = OC.reg.find(q => q.id === I.id); if (r) seaRead(r, A.img); }).catch(() => { A.n++; A.failT = performance.now() + Math.min(15000, 2000 * A.n); if (!IMG[sk]) delete OC.propsAsk[sk]; });   // (its shallows and its sand: seaRead) | (a sheet that failed is asked for again too)
}

/* ---------- the server (functions/sea.js), or this computer standing in for it in the lab ---------- */
const SEALAB = (() => { try { return JSON.parse(localStorage.getItem('m2lab_sea') || 'null') || {}; } catch (e) { return {}; } })();
function seaLocal(op, d) { const W = SEALAB, bad = m => { throw new Error(m); }, save = () => { try { localStorage.setItem('m2lab_sea', JSON.stringify(W)); } catch (e) {} };
  W.isl = W.isl || {}; W.ch = W.ch || {}; const id = String(d && d.id); if (!OC.J.isles[id]) bad('No such island.');
  if (op === 'seaIsle') { const first = !W.isl[id]; W.isl[id] = 1; save(); return {first}; }
  if (op === 'seaChest') { if (!OC.J.isles[id].chest) bad('No chest there.'); if (!W.isl[id]) bad('You have not found that island.'); if (W.ch[id]) bad('That chest is empty.'); W.ch[id] = 1; coins += CHEST_COINS; paintCoins(); save(); return {got: CHEST_COINS}; }
  bad('Unknown action.'); }
const seaOp = (op, d) => typeof LABLOCAL !== 'undefined' && LABLOCAL ? Promise.resolve().then(() => seaLocal(op, d)) : srv(op, d);
{ const wa = walletApply; walletApply = function (w) { wa(w); if (typeof LABLOCAL !== 'undefined' && LABLOCAL) return; const s = (w && w.sea) || {}; OC.isl = Object.assign({}, s.isl); OC.ch = Object.assign({}, s.ch); }; }
if (typeof LABLOCAL !== 'undefined' && LABLOCAL) { OC.isl = Object.assign({}, SEALAB.isl); OC.ch = Object.assign({}, SEALAB.ch); }

/* ---------- sounds: the game's own synth ---------- */
SFX.sea_putt = () => { const k = Math.min(1, Math.abs(OC.boat.v) / BOAT_VMAX); tone(58 + k * 30, .07, {type: 'triangle', vol: .035 + k * .02, to: 44}); hiss(.05, {vol: .012 + k * .014, lp: 500}); };   // the outboard: one soft putt
SFX.sea_wash = () => { hiss(.5, {vol: .05, lp: 1300, att: .18}); };
SFX.sea_hop = () => { tone(240, .09, {type: 'triangle', vol: .08, to: 420}); hiss(.12, {vol: .05, lp: 900, at: .12}); tone(110, .08, {type: 'triangle', vol: .08, to: 80, at: .13}); };
SFX.sea_bump = () => { tone(90, .12, {type: 'triangle', vol: .12, to: 55}); hiss(.08, {vol: .06, lp: 700}); };
SFX.sea_horn = () => { tone(98, 1.3, {type: 'sawtooth', vol: .045, to: 96}); tone(147, 1.3, {type: 'triangle', vol: .05, to: 146}); hiss(2.6, {vol: .05, lp: 700, att: 1.1}); };
SFX.sea_anchor = () => { hiss(.5, {vol: .12, lp: 1500, att: .05}); tone(70, .3, {type: 'triangle', vol: .12, to: 45, at: .05}); tone(1320, .7, {type: 'sine', vol: .06, at: .35}); tone(1980, .5, {type: 'sine', vol: .03, at: .36}); };
SFX.sea_fanfare = () => { [523, 659, 784, 1047].forEach((f, i) => tone(f, .22, {type: 'square', vol: .07, at: i * .11})); for (const f of [523, 659, 784, 1047, 1319]) tone(f, 1.1, {type: 'triangle', vol: .06, at: .5});
  tone(1568, .5, {type: 'sine', vol: .05, at: .62}); tone(2093, .7, {type: 'sine', vol: .04, at: .78}); hiss(.9, {vol: .04, hp: 5200, at: .5, att: .05}); };
SFX.sea_dig = () => { hiss(.12, {vol: .09, bp: 1500}); tone(140, .06, {type: 'triangle', vol: .06, to: 90}); };
SFX.sea_chest = () => { tone(180, .1, {type: 'triangle', vol: .1, to: 320}); [988, 1319, 1568, 1976].forEach((f, i) => tone(f, .16, {type: 'square', vol: .05, at: .12 + i * .07})); };
// (1 Dec) the water: the surf (OC.surfK 0 = open sea, a slow slosh; 1 = on the shore, a wave rolling in and its foam fizzing on the sand), wading, swimming, the shark
/* (1 Dec, his ask: "make the wind last a lot longer, have the waves crashing on the island sound separate") TWO sounds now:
   the WIND: a long soft low rush, 14 s each, a new one every ~10 s so they overlap and never stop while you are at sea;
   the WAVES: only near a shore, a wave rolling in and crashing, then its foam fizzing on the sand, in step with the lapping. */
/* GOTCHA: the game's hiss() plays from a 1-SECOND noise buffer, so any hiss longer than about half a second was cut off early (that is why the
   sea sounded short). seaHiss is the same as hiss() but the noise LOOPS, so it really lasts as long as asked. */
function seaHiss(dur, o = {}) { const c = SND.ctx; if (!c || !SND.nb || !SND.out) return; const t = c.currentTime + (o.at || 0), s = c.createBufferSource(), g = c.createGain(), f = c.createBiquadFilter();
  s.buffer = SND.nb; s.loop = true; f.type = o.bp ? 'bandpass' : o.hp ? 'highpass' : 'lowpass'; f.frequency.value = o.bp || o.hp || o.lp || 1200; const v = o.vol ?? .2;
  if (o.att) { g.gain.setValueAtTime(.0008, t); g.gain.linearRampToValueAtTime(v, t + o.att); } else g.gain.setValueAtTime(v, t);
  g.gain.exponentialRampToValueAtTime(.0008, t + dur); s.connect(f); f.connect(g); g.connect(SND.out); s.start(t, Math.random() * .9); s.stop(t + dur + .05); }
SFX.sea_surf = () => { const k = OC.surfK || 0; seaHiss(1.4, {vol: .02 + k * .05, lp: 500 + k * 600, att: .7}); seaHiss(.5, {vol: .012 + k * .03, lp: 1400, at: .7, att: .03}); seaHiss(1.3, {vol: .006 + k * .016, hp: 2400, at: .85, att: .25}); };
SFX.step_wade = () => { hiss(.16, {vol: .045, bp: 1300, att: .02}); tone(300, .05, {type: 'sine', vol: .02, to: 560}); };
SFX.step_swim = () => { hiss(.32, {vol: .03, lp: 1000, att: .1}); };
SFX.sea_splash = () => { hiss(.38, {vol: .09, lp: 1800, att: .01}); tone(190, .12, {type: 'triangle', vol: .06, to: 90}); hiss(.5, {vol: .025, hp: 3000, at: .08, att: .05}); };
SFX.sea_fin = () => { tone(73, .3, {type: 'triangle', vol: .08, to: 71}); tone(78, .3, {type: 'triangle', vol: .08, to: 76, at: .19}); };   // the two low notes: it is coming
SFX.sea_bite = () => { hiss(.6, {vol: .11, lp: 1600, att: .02}); tone(92, .26, {type: 'triangle', vol: .1, to: 50}); };
SFX.sea_thrash = () => { hiss(.22, {vol: .06, bp: 1200, att: .02}); };

/* ---------- THE BOAT: how it moves (you), and how the others' boats are shown ---------- */
/* ---------- SHIPS ARE SOLID (7 Dec 2026, his ask: "lets also add collision with pirate ships/other ships in the game that can lower the ships health slightly.
   you shouldnt be able to just sail through other ships"). Every vessel drawn last frame (seaBoatObjs notes it in SEA_SEEN: your boats where you tied them,
   Blight's ship at the cove, the Black Tide at Rot, other players' boats) and every live hunter (naval.js NV.foes; Isla's Red Widow too) is a capsule along her
   length: bow to stern, as wide as her hw, across squashed SEA_SQ the way she is drawn. Your boat is pushed out of any she overlaps (through clear water:
   seaSlide; a hunter takes half the push), loses the part of her way that went into it and slides on along it. A knock over SEA_RAM.v: a thud, spray where
   they met, the picture shakes a little. In a fight in her (pq 8) her hull takes a little (NV.hp, never under 1 from a knock; a hard one may leave a spot:
   nrHit) and a hunter takes a little too (Pete's Iron Ram: more to him, less to you; Isla: "No ramming", so she only bumps). Other players: no contact at all
   (8 Dec, seaSolidTo), nor your own boats where you tied them. */
const SEA_RAM = {v: 28, cool: 700, me: .06, him: .1, cap: 8, ramMe: .5, ramHim: 2};   // (a knock's harm: 2 + over-the-threshold speed x me / him, at most cap / 1.5 x cap; a cannonball is 6-8 to you, 20 to him)
let SEA_SEEN = [], SEA_SEEN_N = [];
function seaSeen(B, rider) { if (!B || ((OC.sail || OC.dock) && B === OC.boat) || SEA_SEEN_N.some(o => o.B === B)) return; SEA_SEEN_N.push({B, pl: !!(B.pl || (rider && rider.e && rider.e.remote))}); }
const seaSeenFlip = () => { const o = SEA_SEEN; SEA_SEEN = SEA_SEEN_N; SEA_SEEN_N = o; o.length = 0; };
// her capsule in unsquashed numbers (y / SEA_SQ): the line down her middle and its radius
function seaCap(B, V) { const c = Math.cos(B.a), s = Math.sin(B.a), r = V.hw, f = Math.max(0, V.bow - r), b = Math.max(0, V.stern - r), y = B.y / SEA_SQ; return [B.x + c * f, y + s * f, B.x - c * b, y - s * b, r]; }
// the nearest two points of two lines
function seaSegNear(a, b) { const ux = a[2] - a[0], uy = a[3] - a[1], vx = b[2] - b[0], vy = b[3] - b[1], rx = a[0] - b[0], ry = a[1] - b[1], A = ux * ux + uy * uy, E = vx * vx + vy * vy, F = vx * rx + vy * ry; let s = 0, t = 0;
  if (A > 1e-6 || E > 1e-6) { if (A <= 1e-6) t = clamp(F / E, 0, 1); else { const C = ux * rx + uy * ry; if (E <= 1e-6) s = clamp(-C / A, 0, 1); else { const Bd = ux * vx + uy * vy, den = A * E - Bd * Bd; s = den > 1e-9 ? clamp((Bd * F - C * E) / den, 0, 1) : 0; t = (Bd * s + F) / E; if (t < 0) { t = 0; s = clamp(-C / A, 0, 1); } else if (t > 1) { t = 1; s = clamp((Bd - C) / A, 0, 1); } } } }
  return [a[0] + ux * s, a[1] + uy * s, b[0] + vx * t, b[1] + vy * t]; }
/* (8 Dec 2026, his ask: "remove contact with ships player to player, it should be contact only with NPC pirate ships/boss fights") other PLAYERS' boats
   (sailing, or tied up where they left them: o.pl) are never solid to yours: you sail through them. Your OWN boats waiting where you tied them (OC.fleet,
   not locked) are not either: they are yours. Still solid: the hunters, Isla, Blight's ship and every locked quest ship, whoever's fight it is. */
const seaSolidTo = (o, B) => o.B !== B && !o.pl && !(OC.fleet.includes(o.B) && !o.B.lock);
function seaShipBump(B, V) { if (B.lock || OC.cut || OC.dock) return; const nv = typeof NV !== 'undefined', L = SEA_SEEN.filter(o => seaSolidTo(o, B));
  if (nv) for (const H of NV.foes) if (!H.sink && !(H.fog > 0) && VES[H.k]) L.push({B: H, foe: 1});
  if (!L.length) return; const now = performance.now(), Rb = Math.max(V.bow, V.stern);
  for (const o of L) { const H = o.B, Vh = ves(H), Rh = Math.max(Vh.bow, Vh.stern); if (Math.abs(H.x - B.x) > Rb + Rh + 2 || Math.abs(H.y - B.y) > (Rb + Rh) * SEA_SQ + 2) continue;
    const ca = seaCap(B, V), cb = seaCap(H, Vh), q = seaSegNear(ca, cb), dx = q[0] - q[2], dy = q[1] - q[3], d = Math.hypot(dx, dy), pen = ca[4] + cb[4] - d; if (pen <= 0) continue;
    let nx, ny; if (d > 1e-3) { nx = dx / d; ny = dy / d; } else { nx = -Math.sin(H.a); ny = Math.cos(H.a); if ((B.x - H.x) * nx + (B.y - H.y) / SEA_SQ * ny < 0) { nx = -nx; ny = -ny; } }   // (lying exactly along her: out to the side you are on)
    const c = Math.cos(B.a), s = Math.sin(B.a), hv = H.v || 0, vax = c * B.v, vay = s * B.v / SEA_SQ, vin = -((vax - Math.cos(H.a) * hv) * nx + (vay - Math.sin(H.a) * hv / SEA_SQ) * ny);
    // out of her: the whole push yours (a hunter takes half; pinned against land, he takes the rest)
    const p = pen + .25, mine = o.foe ? .5 : 1, got = seaSlide(B, V, nx * p * mine, ny * p * mine * SEA_SQ);
    if (o.foe) { const rest = p * (1 - mine * got); seaSlide(H, Vh, -nx * rest, -ny * rest * SEA_SQ); }
    if (vin <= 0) continue;   // (already parting)
    const wx = vax + nx * vin, wy = vay + ny * vin; B.v = Math.max(0, wx * c + wy * SEA_SQ * s); if (o.foe) H.v = Math.max(0, hv * .6);   // her way into the other one is gone: what is left slides her along it
    if (vin < SEA_RAM.v || now < (B.ramT || 0)) continue; B.ramT = now + SEA_RAM.cool; OC.tgt = null;
    const cx = (q[0] + q[2]) / 2, cy = (q[1] + q[3]) / 2 * SEA_SQ, big = V.big && Vh.big;
    sfx('sea_bump'); seaSpray(cx, cy); if (vin > 60) seaSpray(cx + nx * 4, cy + ny * 3); if (nv) NV.kick = Math.max(NV.kick || 0, clamp(vin / 170, .2, big ? .7 : .5));
    if (big && vin > 50 && typeof nvSplinters === 'function') nvSplinters(cx, cy, 10, vin > 100 ? 7 : 4);
    if (o.pl || !o.foe || !nv || typeof PQ === 'undefined' || B !== PQ.ship || typeof nvS !== 'function' || nvS() < 8 || H.kind === 'isla') continue;
    const ram = !!(window.peteHas && peteHas('ram')), k = vin - SEA_RAM.v, K = NAV.kinds[NV.kind] || NAV.kinds.sloop;   // A FIGHT IN HER: both hulls take a little
    NV.hp = Math.max(1, NV.hp - Math.min(SEA_RAM.cap, 2 + k * SEA_RAM.me) * (ram ? SEA_RAM.ramMe : 1)); if (vin > 60 && typeof nrHit === 'function') try { nrHit(B, {x: cx, y: cy, heavy: vin > 110}, false); } catch (e) {}
    H.hp -= Math.min(SEA_RAM.cap * 1.5, 2 + k * SEA_RAM.him) * (ram ? SEA_RAM.ramHim : 1); H.flash = .2;
    if (H.hp <= 0 && typeof nvSinkHim === 'function') nvSinkHim(H); } }
/* BACKING OUT (24 Dec 2026, Chris: "I got my ship stuck in between a jetty and the shore, and it would just keep constantly trying to dock me ... maybe there's a reverse that we can add"):
   lying slow with no room to come round, the stick pulled away behind her is astern: she backs straight out, her stern where you pull. As soon as there is room for a whole turn she swings round and sails on */
function seaCramped(B, V, on) { const x = B.x + Math.cos(B.a) * (on || 0), y = B.y + Math.sin(B.a) * (on || 0); for (const a of [0, .5, -.5, 1.1, -1.1, 1.8, -1.8, 2.5, -2.5]) if (seaBoatHits(x, y, B.a + a, V)) return true; return false; }
/* and the last way out: over three seconds of pulling some other way than her nose and she is still on the same spot: carried to the nearest open water (seaUnstick) */
function seaStuck(B, V, want, dt) { const Q = B.stk; if (want == null || Math.abs(angd(want, B.a)) < .3 || !Q || Math.hypot(B.x - Q.x, B.y - Q.y) > 9) { B.stk = {x: B.x, y: B.y, t: 0}; return; } Q.t += dt; if (Q.t < 3.2) return; B.stk = null;
  for (let r = 12; r < 260; r += 10) { let b = null, bd = 9; for (let i = 0; i < 20; i++) { const a = i / 20 * TAU2, q = {x: B.x + Math.cos(a) * r, y: B.y + Math.sin(a) * r, a: B.a}, d = Math.abs(angd(a, want)); if (d < bd && !seaCramped(q, V)) { b = q; bd = d; } } if (b) { B.us = {...b, t: performance.now() + 4000, force: 1}; B.rev = false; OC.tgt = null; return; } } }
function seaAstern(B, V, want, hand, dt) { const now = performance.now(), off = want == null ? 0 : Math.abs(angd(want, B.a));
  if (B.rev) { B.revT = (B.revT || 0) - dt; if (want == null || !hand || off < 1.5 || (B.revT <= 0 && (B.revT = .15) && !seaCramped(B, V) && !seaCramped(B, V, V.big ? 26 : 34))) B.rev = false; }
  else if (hand && off > 1.9 && B.v < 34 && now > (B.revNo || 0) && seaCramped(B, V)) { B.rev = true; B.revT = .4; }
  return B.rev; }
function boatStep(m, dt) {
  const B = OC.boat, V = ves(B), J0 = JOY.on && JOY.m > .18 ? JOY : null, J = J0 && window.W3D ? W3D.stick(J0) : J0; let want = null, thr = 0;
  if (!B.lock && seaUnstick(B, V, dt)) { m.x = B.x; m.y = B.y; m.walk = false; m.path = []; m.todo = null; OC.tgt = null; seaTrail(B, dt); return; }   // (2 Dec) on land: eased back out first
  if (J) { want = Math.atan2(J.y, J.x); thr = Math.min(1, .3 + J.m); OC.tgt = null; OC.auto = null; }
  else if (OC.tgt) { const dx = OC.tgt[0] - B.x, dy = OC.tgt[1] - B.y, d = Math.hypot(dx, dy);
    if (d < 7) { OC.tgt = null; if (OC.auto != null) { const i = OC.auto; OC.auto = null; if (B.v < 80) seaLand(i); } }
    else { want = Math.atan2(dy, dx); thr = clamp(d / 70, .22, 1); } }
  /* THE FOG AT THE EDGE TURNS YOU BACK (2 Dec, his note: "make it so if you drive to the edge it subtly nudges you the other way"): once any part of her reaches
     the fog's first wisps (SEA_NUDGE px from the edge) the way you steer is bent away from the edge, a little at first, along the edge half way in, back out
     deeper still (lim: how much of it may still point out); she loses a little way; gliding with no hand on the tiller she comes round on her own. Never a wall. */
  const E = seaEdgeK(B, V), ek = E ? E.k * E.k * (3 - 2 * E.k) : 0; let glide = null;
  if (E) { const hd = want != null ? want : B.v > 4 ? B.a : null;
    if (hd != null) { let wx = Math.cos(hd), wy = Math.sin(hd); const lim = 1 - 2 * ek, d = wx * E.nx + wy * E.ny;
      if (d > lim) { wx += E.nx * (lim - d); wy += E.ny * (lim - d); if (Math.hypot(wx, wy) < .25) { let tx = -E.ny, ty = E.nx; if (tx * Math.cos(B.a) + ty * Math.sin(B.a) < 0) { tx = -tx; ty = -ty; } wx += tx * .4; wy += ty * .4; }   // (straight at it: round the way she already leans)
        if (want != null) want = Math.atan2(wy, wx); else glide = Math.atan2(wy, wx); } } }
  let vt = 0; seaStuck(B, V, J ? want : null, dt); const rev = seaAstern(B, V, want, !!J, dt);
  if (rev) { const turn = V.turn * .5; B.av += (clamp(angd(want, B.a + Math.PI) * 2.6, -turn, turn) - B.av) * Math.min(1, dt * 6); vt = -Math.min(V.vmax * .36, 48) * thr; }
  else if (want != null) { const da = angd(want, B.a), turn = V.turn * (.4 + .6 * Math.min(1, Math.abs(B.v) / 55));   // a boat only turns well once it is moving
    B.av += (clamp(da * 4.5, -turn, turn) - B.av) * Math.min(1, dt * 7); vt = V.vmax * thr * Math.max(.3, Math.cos(da)) * (1 - .3 * ek); }   // hard over: it slows into the turn
  else if (glide != null) { const turn = V.turn * .7 * (.4 + .6 * Math.min(1, Math.abs(B.v) / 55)); B.av += (clamp(angd(glide, B.a) * 2.5, -turn, turn) - B.av) * Math.min(1, dt * 4); }
  else B.av += (0 - B.av) * Math.min(1, dt * 5);
  const a0 = B.a, x0 = B.x, y0 = B.y, tr = seaTurn(B, V, B.av * dt); if (tr < 1) B.av *= tr ? .7 : -.2;   // (2 Dec) a turn against a jetty eases her off it, never swings her into it
  if (want != null && !rev && tr < 1 && Math.abs(angd(want, B.a)) > .6) { const bk = Math.min(V.vmax * .14, 20) * dt; seaSlide(B, V, -Math.cos(B.a) * bk, -Math.sin(B.a) * bk); }   // (nose in a corner and the stick saying turn round: she backs off a little as she comes round, the way a boat would)
  B.v += (vt - B.v) * (1 - Math.exp(-dt * (rev ? 1.8 : vt > B.v ? V.acc : V.coast * (want != null ? 2.2 : 1))));   // ease up to speed; glide on when the stick is let go
  if (E) { const out = Math.cos(B.a) * E.nx + Math.sin(B.a) * E.ny; if (out > 0) B.v *= 1 - Math.min(1, dt * 1.4 * ek * out); }   // (into the fog: she loses way)
  if (Math.abs(B.v) < .6 && !vt) B.v = 0;
  const c = Math.cos(B.a), s = Math.sin(B.a), pr = seaSlide(B, V, c * B.v * dt, s * B.v * dt);
  if (pr < .999 && B.v > 0) { const lose = 1 - pr, now = performance.now();   // ALONG A SHORE: she slides on, losing way the more square on she meets it; head on, a bump
    if (lose > .7 && B.v > 45 && !(now < (B.bumpT || 0))) { B.bumpT = now + 700; sfx('sea_bump'); seaSpray(B.x + c * (V.bow - 1), B.y + s * (V.bow - 1) * SEA_LSQ); B.v *= .35; }
    B.v *= 1 - Math.min(1, dt * 7) * lose; if (lose > .85) OC.tgt = null; }
  else if (pr < .5 && B.v < 0) { B.v *= 1 - Math.min(1, dt * 7); if ((B.revB = (B.revB || 0) + dt) > .35) { B.revB = 0; B.rev = false; B.revNo = performance.now() + 1400; } } else if (B.rev) B.revB = 0;   // (something behind her too: she tries to come round instead)
  if (ek > .82) { const p = (ek - .82) / .18 * 34 * dt; seaSlide(B, V, -E.nx * p, -E.ny * p); }   // (deep in it: drawn gently back out)
  seaShipBump(B, V);   // (7 Dec) other ships are solid
  { const Wg = B.wg;   // WEDGED: the stick (or a tap) pushing, the land in the way, and over .4 s she has got nowhere (net: a jiggle on the spot is nowhere too)
    if (want == null || thr <= .25 || !Wg) B.wg = {x: B.x, y: B.y, a: B.a, t: 0, blk: 0};
    else { Wg.t += dt; if (pr < .5 || tr < 1) Wg.blk += dt;
      if (Wg.t > .4) { if (Wg.blk > .2 && Math.hypot(B.x - Wg.x, B.y - Wg.y) < 4 && Math.abs(angd(B.a, Wg.a)) < .1 && Math.abs(angd(want, B.a)) > .3) {   // (nosed straight into it with the stick straight at it: she just rests there; steer any other way and she is freed)
        OC.tgt = null; const f = seaFreeToward(B, V, want); if (f) B.us = {x: f[0], y: f[1], a: f[2], t: performance.now() + 1200, force: 1}; }
        B.wg = {x: B.x, y: B.y, a: B.a, t: 0, blk: 0}; } } }
  m.x = B.x; m.y = B.y; m.dir = dirFrom(c, s); m.walk = false; m.path = []; m.todo = null;
  seaTrail(B, dt); seaAutoLand(B, V, want != null, dt);
  if (B.v > 6) { OC.putt -= dt; if (OC.putt <= 0) { OC.putt = V.sit ? .25 - .13 * Math.min(1, B.v / V.vmax) : 1.5 + Math.random(); sfx(V.snd); } OC.washT = (OC.washT || 0) - dt; if (B.v > 80 && OC.washT <= 0) { OC.washT = .9 + Math.random() * .8; sfx('sea_wash'); }
    netMove(); OC.still = false; }
  else if (!OC.still) { OC.still = true; netMove(); }
}
/* AUTO-LAND (1 Dec, his note: "walking up to the island boards the island. so no Board button"): run the boat into a jetty, a beach or the big ship's
   gangway and you step off onto it. Deliberate, never by accident:
     AHEAD   walkable plank or sand straight off the bow (along its heading, 3 px either side), no more than SEA_AL.reach px past the bow tip
     SLOW    the boat at no more than SEA_AL.v of its top speed (your boat: 82 px/s). Flat out into a jetty: the bump knocks it down to a quarter and you step off
     MEANT   you are steering (the stick or a tap), or gliding in on your own under SEA_AL.drift of top speed; held for SEA_AL.hold s
     ARMED   just after you get in (a boat tied up nose to the jetty, coming back from Amethyst Cay) it waits until the bow has been clear of land for SEA_AL.arm s
   Sailing along a coast, or with land off to one side, never lands you: it must be in front of the bow. A landing of the boat's own kind close by and not
   behind it (OC.moors: the islands' jetties, Blight's big berths) is tied up at properly (seaLand); anywhere else is a free mooring where it stopped (seaLandFree). */
const SEA_AL = {reach: 10, v: .5, drift: .3, hold: .2, arm: .3};
function seaAhead(B, V) { const c = Math.cos(B.a), s = Math.sin(B.a);
  for (let al = V.bow - 2; al <= V.bow + SEA_AL.reach; al += 2) for (const off of [0, -3, 3]) { const x = B.x + c * al - s * off, y = B.y + (s * al + c * off) * SEA_LSQ; if (seaFoot(x, y) === 1) { const r = seaRegAt(x, y); return [x, y, 0, r ? r.id : '']; } }
  return null; }
/* IN THE 3D SEA (23 Dec 2026, his plan: "when you approach the island an animation plays of the ship docking at the jetty ... if there isn't a jetty and just a shore on an island it can just show the ship arriving and pulling up at the shore")
   it is enough to head for it: a landing of her own kind in front of the bow and near, or a shore she would run onto in a moment. Never the one you have only just left (alArm), never one you are sailing past. */
const SEA_AL3 = {boat: 84, big: 125, turn: .75, shore: 34, hold: .12};
function seaHeads(B, V) { const D = V.big ? SEA_AL3.big : SEA_AL3.boat; let b = -1, bd = 1e9; OC.moors.forEach((q, i) => { if (q.free || !!q.big !== !!V.big) return; const dx = q.x - B.x, dy = q.y - B.y, d = Math.hypot(dx, dy); if (d < D && d < bd && (d < 24 || Math.abs(angd(Math.atan2(dy, dx), B.a)) < SEA_AL3.turn)) { bd = d; b = i; } }); if (b >= 0) return {moor: b};
  const c = Math.cos(B.a), s = Math.sin(B.a); let lip = 0; for (let al = V.bow - 2; al <= V.bow + SEA_AL3.shore; al += 2) { const x = B.x + c * al, y = B.y + s * al; if (seaFoot(x, y) === 1) { const r = seaRegAt(x, y); return {shore: [x, y, 0, r ? r.id : '']}; } if (seaSolid(x, y) && (lip += 2) > 10) return null; } return null; }
let AL_FROM = null;   // the landing you have just got in at
/* getting in and pushing straight back at the shore means out again, but a big ship needs a second or two to get going, and until then any way you push would count as that: she could not leave her berth.
   And turning on the spot beside it tied her up again. So, until she is well clear of the landing she left, only a push towards that landing's own foot counts */
function seaAutoLand3(B, V, steer, dt) { const now = performance.now(); if (now - (OC.alLast || 0) > 250) { OC.alArm = false; OC.alClr = 0; OC.alT = 0; AL_FROM = OC.moors.find(q => !q.free && q.foot && !!q.big === !!V.big && Math.hypot(q.x - B.x, q.y - B.y) < 24) || null; } OC.alLast = now;
  if (AL_FROM && Math.hypot(AL_FROM.x - B.x, AL_FROM.y - B.y) > 70) AL_FROM = null;
  if (AL_FROM) { const j = JOY.on && JOY.m > .18 && W3D.cur && W3D.cur.H ? W3D.cur.H.turn(JOY.x, JOY.y) : null, fx = AL_FROM.foot[0] - B.x, fy = AL_FROM.foot[1] - B.y; if (!j || Math.hypot(AL_FROM.x - B.x, AL_FROM.y - B.y) > 30 || j[0] * fx + j[1] * fy < .7 * Math.hypot(...j) * Math.hypot(fx, fy)) { OC.alArm = false; OC.alPush = OC.alClr = 0; } }
  if (OC.auto != null && !B.lock && !seaBusy()) { const i = OC.auto, q = OC.moors[i], d = q ? Math.hypot(q.x - B.x, q.y - B.y) : 1e9, D = V.big ? SEA_AL3.big : SEA_AL3.boat;   /* you tapped a landing: once she is near and heads for it she comes in like any other time; and when the jetty itself has stopped her (the tap was over then, and she lay against it for good) she goes round to it */
    if (!OC.tgt && d >= D * 1.3) OC.auto = null; else if (!OC.tgt || (d < D && Math.abs(angd(Math.atan2(q.y - B.y, q.x - B.x), B.a)) < SEA_AL3.turn)) { OC.auto = null; seaLand(i); return; } }
  if (B.lock || OC.auto != null || seaBusy()) { OC.alT = 0; return; }
  if (B.rev) { OC.alArm = false; OC.alT = OC.alClr = OC.alPush = 0; return; }   /* (backing out is never coming in) */
  const h = seaHeads(B, V); if (!h) { OC.alT = 0; OC.alClr = (OC.alClr || 0) + dt; if (OC.alClr >= SEA_AL.arm) OC.alArm = true; return; } OC.alClr = 0; if (Math.hypot(B.x - (OC.alX || 0), B.y - (OC.alY || 0)) > 4) { OC.alX = B.x; OC.alY = B.y; OC.alPush = 0; }   /* (held on one spot: a boat pushed against a shore keeps 30 px a second on her log and goes nowhere) */
  /* (24 Dec 2026) and only if that is where you are steering. She lay with her bow at the shore, he pulled the stick the other way to get out, and it tied her up again, over and over */
  if (steer) { const j = JOY.on && JOY.m > .18 && W3D.cur && W3D.cur.H ? W3D.cur.H.turn(JOY.x, JOY.y) : OC.tgt ? [OC.tgt[0] - B.x, OC.tgt[1] - B.y] : null, F = h.moor >= 0 ? OC.moors[h.moor].foot || [OC.moors[h.moor].x, OC.moors[h.moor].y] : h.shore, fx = F[0] - B.x, fy = F[1] - B.y;
    if (j && j[0] * fx + j[1] * fy < .45 * Math.hypot(...j) * Math.hypot(fx, fy)) { OC.alT = 0; OC.alPush = 0; return; } }
  if (!OC.alArm && steer && now > (OC.alNo || 0)) { OC.alPush = (OC.alPush || 0) + dt; if (OC.alPush > .8) OC.alArm = true; } else OC.alPush = 0;   /* (you got in and push straight back at the shore: that means out again) */
  if (!OC.alArm || !(steer || B.v > 3)) { OC.alT = 0; return; }
  OC.alT = (OC.alT || 0) + dt; if (OC.alT < SEA_AL3.hold) return; OC.alT = 0; if (h.moor >= 0) seaLand(h.moor); else seaLandFree(h.shore); if (!OC.dock) { OC.alArm = false; OC.alNo = now + 5000; } }   // (not allowed ashore there yet: said once, not over and over)
function seaAutoLand(B, V, steer, dt) { if (sea3()) return seaAutoLand3(B, V, steer, dt); const now = performance.now(), fresh = now - (OC.alLast || 0) > 250; OC.alLast = now;
  if (fresh) { OC.alArm = false; OC.alClr = 0; OC.alT = 0; }   // (a new spell at the tiller)
  if (B.lock || OC.auto != null || seaBusy()) { OC.alT = 0; return; }
  const sp = seaAhead(B, V); if (!sp) { OC.alT = 0; OC.alClr = (OC.alClr || 0) + dt; if (OC.alClr >= SEA_AL.arm) OC.alArm = true; return; } OC.alClr = 0;
  const meant = steer || (B.v > 3 && B.v < V.vmax * SEA_AL.drift); if (!OC.alArm || !meant || B.v > V.vmax * SEA_AL.v) { OC.alT = 0; return; }
  OC.alT = (OC.alT || 0) + dt; if (OC.alT < SEA_AL.hold) return; OC.alT = 0;
  const i = moorNear(B.x, B.y, 44), q = OC.moors[i]; if (q && (q.x - B.x) * Math.cos(B.a) + (q.y - B.y) / SEA_LSQ * Math.sin(B.a) > -8) seaLand(i); else seaLandFree(sp); }
/* FOAM AND SPRAY (v2, 1 Dec, his note: "the water splash animation looks really fake"): every bit of it is a pixel-art animation now (assets/sea/fx.png,
   tools/make_sea.py fx: Nano Banana Pro in the style of the lake's own splash sheet), played as sprites. Nothing is a code square, nothing is see-through.
     wake   a patch of churned foam left on the water, which breaks into flecks and is gone (6 frames). Your boat drops one off each stern corner every
            few pixels it travels and they drift apart behind it: the V. (wakeB = the same at full size, for the big ship.)
     spray  the double curl the bow throws up at speed (turned to the boat's heading, OC.sprayRot)
     ring   a small splash and its ring: hopping in, bumping a shore, the anchor
   OC.wake is the one list of stamps (it has a top: no lag). Each plays its frames once over its life and is dropped. */
function seaStamp(k, x, y, vx, vy, l, t0) { if (sea3()) { if (k === 'ring') SEA3F.ring(x, y, 5); return; } if (OC.wake.length < 90) OC.wake.push({k, x, y, vx: vx || 0, vy: vy || 0, t: (t0 || 0) * l, l}); }
function seaTrail(B, dt) { if (sea3()) return;
  const V = ves(B), k = Math.abs(B.v) / V.vmax; if (k < .1) return; B.wd = (B.wd || 0) + Math.abs(B.v) * dt; if (B.wd < 11) return; B.wd = 0;
  const c = Math.cos(B.a), s = Math.sin(B.a), sx = B.x - c * (V.stern + 2), sy = B.y - s * (V.stern + 2) * .6, hw = V.hw * .62; B.ws = !B.ws;
  for (const sd of [-1, 1]) seaStamp('wake', sx - s * hw * sd, sy + c * hw * .6 * sd, -s * sd * (11 + k * 12) - c * 3, c * sd * (7 + k * 8) - s * 2, 1 + k * .8, B.ws === (sd > 0) ? .3 : .38);   // (they start a little way into the animation: already breaking up, never a solid blob at the stern)
}
function seaSpray(x, y) { seaStamp('ring', x, y, 0, 0, .55); }
function seaFoam(dt) {
  const W = OC.wake, F = OC.J.fx, im = IMG['sea/fx']; for (let i = W.length - 1; i >= 0; i--) { const p = W[i]; p.t += dt; if (p.t >= p.l) { W[i] = W[W.length - 1]; W.pop(); continue; }
    p.x += p.vx * dt; p.y += p.vy * dt; if (p.k !== 'wakeB') { p.vx *= 1 - dt * .9; p.vy *= 1 - dt * .9; } const R = F[p.k], sx = X(p.x) - (R.w >> 1), sy = Y(p.y) - (R.h >> 1); if (!im || sx < -R.w || sy < -R.h || sx > cam.lw || sy > cam.lh) continue;
    lx.drawImage(im, Math.min(R.n - 1, Math.floor(p.t / p.l * R.n)) * R.w, R.y, R.w, R.h, sx, sy, R.w, R.h); }
}
// the bow spray of one boat: which frame for its speed (the two full curls take turns flat out; the small ones as it slows), turned to its heading.
// (2 Dec, his note: "can we put this front animation just under the tip of the boats so it looks realistic?") The V's point (OC.sprayRot[ri].apex, read off the
// turned picture) sits 1 px in from the hull's own tip at its waterline (seaTip, read off the hull's picture at this angle): no gap of water, the arms trail back along her sides.
function seaBowSpray(out, B, t, P) {
  const V = ves(B), k = Math.abs(B.v) / V.vmax; if (k < .42 || !OC.sprayRot) return; P = P || seaHull(B, t); if (!P) return;
  const D = OC.sprayD, f = k > .74 ? Math.floor(t / 110) % 2 : k > .58 ? 2 : 3, ri = ((Math.round((B.a + Math.PI / 2) / TAU2 * 16) % 16) + 16) % 16, c = Math.cos(B.a), s = Math.sin(B.a), im = OC.sprayRot[ri], tip = seaTip(P.im, B.a), ap = im.apex || [D >> 1, D >> 1];
  if (V.big) {   // (2 Dec, his note: "the front water splash animation should be moved down and be under the ship base") a big ship: at the foot of her stem, ON the water
    const wl = (V.wl || V.bow - 6) + 4, gx = B.x + c * wl, gy = B.y + s * wl * .55;   // (4 px ahead of it: the curl shows on the water in front of her stem)   // (her slice 0, the waterline: V.wl = how far forward of her middle her stem meets the sea)
    out.push({img: SEA_BLANK, x: 0, y: 0, base: B.y - .4, after() {   /* (under all of her: her hull cuts through it, only the spray spreading round her stem shows) */ const tx = XP(gx);
      const ty = YP(gy) - P.bob - seaPOff(P.ox + (tx - XP(B.x)), P.im.width, P.p, P.dir); lx.drawImage(im, f * D, 0, D, D, tx - ap[0], ty - ap[1], D, D); }}); return; }
  out.push({img: SEA_BLANK, x: 0, y: 0, base: B.y + (s < -.3 ? -.35 : -.25), after() {   /* (over the hull, under whoever is in it and the near gunwale; pointing up the screen: under the hull, the bow is in front of it) */ const tx = XP(B.x) - P.ox + tip[0], ty = YP(B.y) - P.cy - P.bob + tip[1] - seaPOff(tip[0], P.im.width, P.p, P.dir);
    const ins = s < -.3 ? 0 : 1; lx.drawImage(im, f * D, 0, D, D, tx - ap[0] - Math.round(c * ins), ty - ap[1] - Math.round(s * ins * .6), D, D); }});
}
/* ---------- (3 Dec, his notes: "can we add water splashes to the bottom edges of the boat like you had for when the creatures come up out of the water?", then
   "leave the water animation that was behind the ship, that one looked good. i just want the same edge water foam on the bottom edge only") THE FOAM WHERE A HULL
   MEETS THE SEA (seaHullWater, every vessel drawn by seaBoatObjs): broken white and pale-blue foam along her bottom edge (her near waterline, read off her own
   picture), lapping up her side with the swell, streaming aft and livelier as she sails, thicker toward her bow; at the bow, while she moves, a bigger curl of
   foam wrapped round her stem (this replaces the old turned bow-spray picture; her wake behind her is untouched: seaTrail). Worked out once a hull picture
   (seaHWPic), seeded per kind of vessel (no flicker), whole pixels at the sea's scale, never drawn over her own hull except where the water laps it. ---------- */
const SHW = {sq: .6};
const shwH = a => { a = Math.imul(a ^ (a >>> 15), 2246822507); a = Math.imul(a ^ (a >>> 13), 3266489909); return ((a ^ (a >>> 16)) >>> 0) / 4294967296; };
// how wide she is at al along her (bow +, stern -): a pointed bow, a full stern (only to know how far along her each column of her bottom edge is)
function shwHalf(V, al) { const b = V.bow, n = V.stern, w = V.hw; return al >= 0 ? w * Math.pow(Math.max(0, 1 - Math.pow(al / b, 2)), .7) : w * Math.pow(Math.max(0, 1 - Math.pow(-al / n, 4)), .5); }
// one hull picture: its alpha; for each column its bottom edge (where she meets the sea on her near side) and how far along her that is
function seaHWPic(im, V, as) { if (im._hw && im._hwV === V) return im._hw; const w = im.width, h = im.height; let d; try { d = im.getContext('2d').getImageData(0, 0, w, h).data; } catch (e) { return im._hw = null; }
  const A = new Uint8Array(w * h); for (let i = 0; i < w * h; i++) A[i] = d[i * 4 + 3] > 110 ? 1 : 0;
  const bot = new Int16Array(w).fill(-1); for (let x = 0; x < w; x++) for (let y = h - 1; y >= 0; y--) if (A[y * w + x]) { bot[x] = y; break; }
  const c = Math.cos(as), s = Math.sin(as), on = new Float32Array(w).fill(-1e9), oal = new Float32Array(w), ox = w >> 1;
  for (let al = -V.stern; al <= V.bow; al += .25) { const hh = shwHalf(V, al); for (const ac of [-hh, 0, hh]) { const xi = Math.round(c * al - s * ac) + ox, Y0 = (s * al + c * ac) * SHW.sq; if (xi >= 0 && xi < w && Y0 > on[xi]) { on[xi] = Y0; oal[xi] = al; } } }
  const df = []; for (let x = 0; x < w; x++) if (bot[x] >= 0 && on[x] > -1e8) df.push(bot[x] - on[x]); df.sort((a, b) => a - b); const sh = df.length ? df[df.length >> 1] : h - 4;
  const edge = new Uint8Array(w); for (let x = 0; x < w; x++) if (bot[x] >= 0 && on[x] > -1e8 && Math.abs(bot[x] - (on[x] + sh)) <= 5) edge[x] = 1;   // (her hull's own bottom edge: not a bowsprit or a yard hanging over the water)
  im._hwV = V; return im._hw = {w, h, A, bot, edge, oal, c, s}; }
const shwIn = (Q, x, y) => x >= 0 && y >= 0 && x < Q.w && y < Q.h && Q.A[y * Q.w + x] === 1;
function seaHullWater(out, B, t, P) {
  const V = ves(B), as = P.ai / 48 * TAU2 + Math.PI / 2, Q = seaHWPic(P.im, V, as); if (!Q) return;
  const S = B._hw || (B._hw = {t, d: 0, la: B.a, kb: 0, sd: Math.floor(shwH((V.st || 'b').length * 977 + V.bow) * 1e6)});
  const dt = clamp((t - S.t) / 1000, 0, .05); S.t = t; const v = Math.abs(B.v || 0), k = clamp(v / (V.vmax || 100), 0, 1), tr = dt > 0 ? Math.abs(angd(B.a, S.la)) / dt : 0; S.la = B.a; S.d += v * dt;
  S.kb += (k * (1 - clamp(tr * .9, 0, .55)) - S.kb) * Math.min(1, dt * 2.5);   // (how lively: with her speed, settling as she slows or turns)
  const kb = S.kb, big = !!V.big, tt = t / 1000, tip = seaTip(P.im, as);
  out.push({img: SEA_BLANK, x: 0, y: 0, base: B.y - .29, after() {   // (over her hull's bottom edge and its shadow on the water, under whoever is aboard)
    const hx = XP(B.x) - P.ox, hy = YP(B.y) - P.cy - P.bob, w = Q.w, off = x => seaPOff(x, w, P.p, P.dir);
    const put = (px, py, col, over) => { if (!over && shwIn(Q, px, py)) return; lx.fillStyle = col; lx.fillRect(hx + px, hy + py - off(px), 1, 1); };
    // along her bottom edge: foam lapping her side, streaming aft as she goes, thicker toward the bow
    const I = .3 + .3 * kb;
    for (let x = 0; x < w; x++) { if (!Q.edge[x]) continue; const y0 = Q.bot[x] + 1, al = Q.oal[x], bw = clamp((al / V.bow - .25) / .75, 0, 1), sw = seaSwellH(B.x + x - (w >> 1), B.y, t, true), lap = sw > .3 ? -1 : 0;
      const slot = Math.floor((al + S.d + Math.sin(tt * 1.1 + al * .05) * 2.5) / 2.5), rows = 1 + (kb > .2 && bw > .2 ? 1 : 0) + (kb > .5 && bw > .5 ? 1 : 0) + (kb > .75 && bw > .75 ? 1 : 0), Ix = I + .35 * kb * bw;
      for (let r = 0; r < rows; r++) { const hv = shwH(S.sd + slot * 7 + r * 131); if (hv > Ix * (1 - r * .22) + (r ? 0 : .1)) continue; put(x, y0 + r + lap, r === rows - 1 && r ? '#a8d4ec' : hv < .35 ? '#ffffff' : hv < .7 ? '#e2f4fc' : '#bfe4f2', !r && lap < 0); }
      if (Math.sin(tt * 2.3 + x * .37 + sw * 2) > .6 - .3 * kb) put(x, y0 - 1 + lap, '#dff2fb', true); }   // (lapping up onto her side)
    // at her bow while she moves: a bigger curl of foam wrapped round her stem
    if (kb > .08) { const n = Math.round((big ? 14 : 6) + (big ? 46 : 16) * kb), R = (big ? 3 : 1.5) + (big ? 10 : 4) * kb, slot = Math.floor(S.d * (big ? .15 : .3));
      for (let i = 0; i < n; i++) { const h1 = shwH(S.sd + (slot + i) * 53), h2 = shwH(S.sd + (slot + i) * 71 + 9), ph = (h1 * 2 - 1) * Math.PI * .62, r = R * (.35 + .65 * h2), al = Math.cos(ph) * r * .8, ac = Math.sin(ph) * r * 1.3 + Math.sin(ph) * (1 - Math.cos(ph)) * R * .6;
        const px = tip[0] + Math.round(Q.c * al - Q.s * ac), py = tip[1] + Math.round((Q.s * al + Q.c * ac) * SHW.sq); put(px, py, h2 < .45 ? '#ffffff' : h2 < .8 ? '#e2f4fc' : '#a8d4ec');
        if (h2 < .3 && kb > .35) put(px, py + 1, '#5f9fd0'); } } }});   // (the curl's shadow under its lip)
}
// another player's boat: their phone says where it is, how it points and how fast; here it glides there (never jumps), a little ahead of the last word from them
function boatRemote(e, dt) { const L = e.sl, B = e.sb || (e.sb = {x: L.x, y: L.y, a: L.a, v: 0, k: L.k}), el = Math.min(.45, (performance.now() - L.at) / 1000);
  const tx = L.x + Math.cos(L.a) * L.v * el, ty = L.y + Math.sin(L.a) * L.v * el; if (Math.hypot(tx - B.x, ty - B.y) > 160) { B.x = tx; B.y = ty; B.a = L.a; }
  const k = Math.min(1, dt * 7); B.x += (tx - B.x) * k; B.y += (ty - B.y) * k; B.a += angd(L.a, B.a) * k; B.v += (L.v - B.v) * k;
  e.x = B.x; e.y = B.y; e.path = []; e.todo = null; e.walk = false; e.dir = dirFrom(Math.cos(B.a), Math.sin(B.a)); seaTrail(B, dt); }
{ const ws = wlStep; wlStep = function (e, dt) {
    if (e.loc === SEA && OC.J) { if (e === WL.me) { if (seaBusy() || SLD.need) { e.walk = false; e.path = []; return; } if (OC.sail) return boatStep(e, dt); } else if (e.remote && e.sl) return boatRemote(e, dt); }   // (8 Dec: SLD.need, the loader is up: you wait where you are)
    return ws(e, dt); }; }
{ const wg = wlGo; wlGo = function (e, x, y, todo) { if (e && e.loc === SEA && ((e.remote && e.sl) || (e === WL.me && (OC.sail || seaBusy())) || !OC.J)) return; if (e && e === WL.me && e.loc === SEA && seaWetGo(e, x, y, todo)) return; return wg.apply(this, arguments); }; }
{ const jv = joyVec; joyVec = function () { const m = WL.me; return m && m.loc === SEA && scene === scenes.town && (OC.sail || seaBusy()) ? null : jv(); }; }   // at the tiller the stick steers; it never walks you
{ const q = quiet; quiet = function (now) { const m = WL.me; if (m && m.loc === SEA && scene === scenes.town && (OC.sail && (OC.boat.v > 1 || OC.tgt) || seaBusy() || OC.ban || OC.pop || OC.title || OC.wake.length || OC.fin || OC.daze > 0 || (!OC.sail && (OC.mode === 'swim' || OC.mode === 'wade')))) return false; return q(now); }; }
// the sailing flag on what you send about yourself (index.html netM: pw), and reading everyone else's
function seaNet() {
  if (window.pwOut && !window.pwOut.sea) { const po = window.pwOut; window.pwOut = () => { const o = po(), m = WL.me; if (!m || m.loc !== SEA) return o; if (!OC.sail) return OC.mode === 'swim' || OC.mode === 'wade' ? Object.assign(o || {f: null, b: null, e: null, c: null}, {sw: OC.mode === 'swim' ? 1 : 2}) : o; const B = OC.boat;   // (sw: 1 swimming, 2 wading)
      return Object.assign(o || {f: null, b: null, e: null, c: null}, {sl: [Math.round(B.x), Math.round(B.y), Math.round(B.a * 100), Math.round(B.v), Math.max(0, VES_IDS.indexOf(B.k))]}); }; window.pwOut.sea = 1; }
  if (window.pwIn && !window.pwIn.sea) { const pi = window.pwIn; window.pwIn = (e, pw) => { pi(e, pw); e.sw = pw && pw.sw ? pw.sw | 0 : 0; const s = pw && Array.isArray(pw.sl) ? pw.sl : null;
      if (s) e.sl = {x: +s[0] || 0, y: +s[1] || 0, a: (+s[2] || 0) / 100, v: +s[3] || 0, k: VES_IDS[s[4] | 0] || 'boat', at: performance.now()}; else if (e.sl) { if (e.sb) e.moorB = {x: e.sb.x, y: e.sb.y, a: e.sb.a, v: 0, k: e.sb.k}; e.sl = null; e.sb = null; } if (s) e.moorB = null; }; window.pwIn.sea = 1; }
}

/* ---------- getting in and out of the boat ---------- */
const moorNear = (x, y, r) => { let bi = -1, bd = r; const big = !!ves(OC.boat).big; OC.moors.forEach((q, i) => { const d = Math.hypot(q.x - x, q.y - y); if (d < bd && !q.free && !!q.big === big && !OC.fleet.some(B => B !== OC.boat && B.at === i)) { bd = d; bi = i; } }); return bi; };   // (a landing of this boat's kind, with no other boat on it)
// on foot: the boat of yours you are standing beside (where you step out of it)
// (1 Dec) or in the water beside it, anywhere along it: swim up to it and Board
const seaVesNear = m => OC.fleet.find(B => { const q = OC.moors[B.at]; if (!q || B.lock) return false; if (Math.hypot(m.x - q.foot[0], m.y - q.foot[1]) < 24) return true; if (OC.mode !== 'swim' && OC.mode !== 'wade') return false;
  const V = ves(B), c = Math.cos(B.a), s = Math.sin(B.a), dx = m.x - B.x, dy = (m.y - B.y) / SEA_LSQ, al = dx * c + dy * s, ac = -dx * s + dy * c; return al < V.bow + 7 && -al < V.stern + 7 && Math.abs(ac) < V.hw + 13; }) || null;
function seaLeaveDeck() { if (OC.fishOn) { OC.fishOn = false; try { if (window.fishHost) fishHost.leave(); } catch (e) {} } }
function seaBoard() {   // on foot beside your boat: hop in
  const m = WL.me; if (!m || OC.sail || seaBusy() || m.ko || (typeof FISH !== 'undefined' && FISH.on)) return; const B = seaVesNear(m) || OC.boat; B.s3 = null; const q = OC.moors[B.at], st = seaSeat(B); OC.boat = B; seaLeaveDeck();
  m.path = []; m.todo = null; m.walk = false; WL.sel = null; wlMenu(); sfx('sea_hop');
  OC.hop = {t: 0, d: .42, from: [m.x, m.y], to: st, end() { OC.sail = true; OC.tgt = null; OC.auto = null; m.x = q.x; m.y = q.y; if (ves(B).sit) seaSpray(q.x, q.y + 2); netMove(); }};
}
function seaLand(i) {   // in the boat at a landing: it noses in to its mooring, then you hop out
  const m = WL.me, q = OC.moors[i], B = OC.boat; if (!m || !OC.sail || seaBusy() || !q) return; OC.tgt = null; OC.auto = null;
  OC.dock = {t: 0, d: ves(B).big ? 1.1 : .5, x: B.x, y: B.y, a: B.a, q, end() { seaMoorBoat(i); OC.sail = false; B.s3 = null; sfx('sea_hop'); if (ves(B).sit) seaSpray(q.x, q.y + 2);
      OC.hop = {t: 0, d: .42, from: seaSeat(B), to: [q.foot[0], q.foot[1]], out: true, end() { m.x = q.foot[0]; m.y = q.foot[1]; m.dir = q.foot[2]; netMove(); if (q.isle) seaFound(q.isle); }}; }};
  if (sea3() && q.id !== 'deep') SEA3F.film(OC.dock, B);   // (Brinekin Deep: as it was)
}
function seaFound(I) {   // the first time you set foot on an island: the server remembers it, and the banner plays
  if (OC.isl[I.id]) return; OC.isl[I.id] = 1;
  seaOp('seaIsle', {id: I.id}).then(r => { if (r && r.first) seaBanner(I); }, () => seaBanner(I));   // (the server could not be asked: it is still new to this phone)
}
function seaBanner(I) { OC.ban = {t: 0, name: String(I.name).toUpperCase()}; sfx('sea_fanfare'); }
/* (8 Dec 2026, his ask: "when returning to the town from the deep sea make it so they return where they entered from (the ship in the town)") "Sail home"
   takes you back the way you came: out from the lake's boat (OC.from 'lake') to the lake; out from the town ship, or not known (the lab, an old phone): to the
   town, on the snow at the ship's gangplank (SEH.back, tbHome), facing away from her (seaOut). */
function seaHome() { const m = WL.me; if (!m || OC.sail || seaBusy() || WL.fading) return; seaLeaveDeck(); wlDoor(OC.from === 'lake' ? LAKE : -1); }

/* ---------- the round buttons (1 Dec, his note: "make them like the fishing button ... no Board button"): index.html rndBtn, the fishing button's twin.
   #seaBtn: a boat (beside your boat, on foot or swimming: get in; Blight's ship too) or an anchor (at the big ship's wheel: sail home).
   #seaJump: jump out (in your own boat). There is no Land / Board button: steer into a jetty, a beach or the ship's gangway and you step off (seaAutoLand).
   One at a time: on the deck the rod's button gives way to them, and Blight's Patch (pirate.js) to nothing. ---------- */
(() => {
  const b = rndBtn('seaBtn', 'boat', 'Boat');
  b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); const k = b.dataset.k; if (k === 'sail') seaBoard(); else if (k === 'home') seaHome(); });
  const j = rndBtn('seaJump', 'jump', 'Jump out');
  j.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); seaJump(); });
})();
function seaBtnTick(m) {
  const b = $('#seaBtn'), j = $('#seaJump'); let k = '', jump = false;
  if (m && m.loc === SEA && scene === scenes.town && !seaBusy() && !m.ko && !WL.fading && !document.querySelector('.modal.on') && !(typeof FISH !== 'undefined' && FISH.on)) {
    if (OC.sail) { const B = OC.boat; jump = B === OC.mine && !B.lock && !document.querySelector('#pqAct.on') && !(window.jwBusy && jwBusy()) && !!seaJumpSpot(B); }
    else if (!document.querySelector('#pqAct.on')) { const S = OC.J.ship;
      if (seaVesNear(m)) k = 'sail';
      else if (Math.hypot(m.x - (SHIP_AT[0] + S.wheel[0]), m.y - (SHIP_AT[1] + S.wheel[1])) < 15) k = 'home'; } }
  if (b.dataset.k !== k) { b.dataset.k = k; if (k) { rndIcon(b, k === 'home' ? 'anchor' : 'boat'); b.title = k === 'home' ? 'Sail home' : 'Boat'; } }
  rndShow(b, !!k); rndShow(j, jump);
}
setInterval(() => { const b = $('#seaBtn'), j = $('#seaJump'); if (b && (b.classList.contains('on') || j.classList.contains('on')) && (scene !== scenes.town || !WL.me || WL.me.loc !== SEA)) { b.classList.remove('on'); b.dataset.k = ''; j.classList.remove('on'); } }, 400);

/* ---------- the camera: the game's own view() without a picture to hold on to (index.html view: S, the lo canvas, cam, the lx transform) ---------- */
function seaView(cx, cy, z) {   // z: 1 = the game's own zoom; under 1 = pulled back (the ride out), a fraction of it, the way the films glide
  S = Math.max(1, Math.round(VW() / 190)) * (z || 1); if (Math.abs(S - Math.round(S)) < 1e-6) S = Math.round(S); let lw = Math.ceil(W / S) + 1, lh = Math.ceil(H / S) + 1;
  const hi = Number.isInteger(S) && S > 1; if (hi) { if ((lw * S) % 2) lw++; if ((lh * S) % 2) lh++; }
  const tw = hi ? lw * S : lw, th = hi ? lh * S : lh; if (lo.width !== tw || lo.height !== th) { lo.width = tw; lo.height = th; } if (lc.width !== lw || lc.height !== lh) { lc.width = lw; lc.height = lh; }
  cam.hi = hi; cam.img = SEA_IMG; cam.lw = lw; cam.lh = lh; cam.void = '#123a6e';
  { const nt = performance.now(), nd = Math.min(.1, Math.max(0, (nt - (NUDGE.t || nt)) / 1000)), k = Math.min(1, nd * 7), lean = LAND ? LANDPAD : 0; NUDGE.t = nt; NUDGE.r += (0 - NUDGE.r) * k; NUDGE.p += (lean - NUDGE.p) * k; }   // sideways: lean so you stay in the open part of the screen
  let x = clamp(cx - lw / 2 + (LAND ? NUDGE.p * DPR / S / 2 : 0), 0, SEA_W - lw), y = clamp(cy - lh / 2, 0, SEA_H - lh);
  if (hi) { x = Math.round(x * S) / S; y = Math.round(y * S) / S; }
  cam.x = Math.floor(x); cam.y = Math.floor(y); cam.fx = x - cam.x; cam.fy = y - cam.y;
  lx.setTransform(hi ? S : 1, 0, 0, hi ? S : 1, 0, 0); lx.imageSmoothingEnabled = false; lx.globalAlpha = 1; lx.globalCompositeOperation = 'source-over';
}
const SEA_IMG = {width: SEA_W, height: SEA_H, sea: 1};   // (sea: the water covers the whole screen, index.html present())
/* (23 Dec 2026, his ask: "now do the same for the deep seas", the lag) THE WATER IS MIXED SMALL. Every picture painted the sea over about 14 times at the phone's full
   sharpness: the water twice, the swell twice, its depth, the shore ... All of it sits on whole art pixels, so it is laid together on a canvas with ONE dot an art pixel
   (a 16th of the dots on a phone) and that is blown up once: the same dots on the screen. Two canvases, taken in turn: one that was just drawn from is never painted on again
   straight away (the chip has to copy it). */
const SEA_UN = {c: [], i: 0, on: false};
function seaUnder(draw) { if (SEA_UN.on || !cam.hi || SEA_UN.off || lx.canvas !== lo) return draw();
  const i = SEA_UN.i ^= 1, x = SEA_UN.c[i] || (SEA_UN.c[i] = mk(1, 1).getContext('2d', {alpha: false})), c = x.canvas, L = lx; if (c.width !== cam.lw || c.height !== cam.lh) { c.width = cam.lw; c.height = cam.lh; }
  x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.imageSmoothingEnabled = false; lx = x; SEA_UN.on = true;
  try { draw(); } finally { lx = L; SEA_UN.on = false; } lx.globalAlpha = 1; lx.drawImage(c, 0, 0); }
/* THE WATER (v2): the painted deep-ocean tile (assets/sea/water.png: 8 frames of 128 x 80, tools/make_sea.py water), laid edge to edge over the screen,
   each frame melting into the next the way the lake's ripple does (fishing.js): never a tick. Nothing here is drawn by code but the tiling itself.
   `run` slides it down the screen (the ride out: the sea going past the ship). */
function seaWater(t, run) { return seaUnder(() => seaWaterOn(t, run)); }
function seaWaterOn(t, run) {
  const im = IMG['sea/water'], Wt = OC.J.water, TW = Wt.w, TH = Wt.h, fr = t / 260, a = Math.floor(fr) % Wt.n, b = (a + 1) % Wt.n, k = fr % 1, oy = ((Math.floor(run) % TH) + TH) % TH;
  lx.fillStyle = '#123a6e'; lx.fillRect(0, 0, cam.lw, cam.lh); if (!im) return;
  for (let pass = 0; pass < 2; pass++) { const f = pass ? b : a; if (pass) lx.globalAlpha = k;
    for (let ty = Math.floor((cam.y - oy) / TH) * TH + oy; ty < cam.y + cam.lh; ty += TH) for (let tx = Math.floor(cam.x / TW) * TW; tx < cam.x + cam.lw; tx += TW) lx.drawImage(im, f * TW, 0, TW, TH, tx - cam.x, ty - cam.y, TW, TH); }
  lx.globalAlpha = 1;
}
/* THE EDGE OF THE MAP (2 Dec, his notes: "extend the map edges (fog) to be even bigger. make the fog the same colour as the purple fog, and let's improve the look
   of the fog edges"; it was a 72 px pale blue dither strip, ruler straight). A deep bank of Amethyst Cay's own purple fog (amethyst.js AM_FOG, and the shades of
   it) all round the sea: solid from the edge to ~280 px in, then BILLOWS, round lobes of it each pale in its core and a shade darker where it meets the water,
   thinning into the sea in an ordered dither, and thin WISPS reaching in from it to ~SEA_NUDGE. Solid pixels only: no see-through slab, no straight line.
   Two layers of it (seaFogTex: made ONCE when the sea's pictures come in, 512 px along the edge x SEA_FOGD px deep, tiling along the edge) slide slowly past each
   other, opposite ways, and breathe in and out a few px, so its edge is never still and never the same twice. The same two pictures make all four sides (mirrored,
   or turned a quarter: still pixel for pixel). Only the sides on the screen are drawn: a few drawImage a frame. */
const SEA_FOGT = 512, SEA_FOGD = 540, SEA_FOGO = 18, SEA_FOGC = [[0, 0, 0], [139, 118, 190], [171, 151, 218], [203, 184, 236], [222, 209, 246]];   // along | deep | its outer rows past the edge | (none), shadow, mid, AM_FOG (the core), light
function seaFogTex() { if (OC.fogTex) return OC.fogTex; const T = SEA_FOGT, D = SEA_FOGD;
  /* one layer. q = how far inside the fog each pixel is (px; minus: out on the water), the most of: the solid fog behind (its line hidden under a row of big
     puffs), THE BILLOWS (a row of round lobes along its inner edge, in and out) and (the front layer) WISPS: chains of shrinking puffs curling in from them.
     Its look comes from q alone, so every lobe is shaded alike and nothing has a cut edge: a dithered fringe outside, a shadow rim, mid, then the core
     (AM_FOG), with light and dusky patches inside it from a noise that tiles along the edge (bands stepped in an ordered dither) */
  const make = (L, seed) => { let sd = seed; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647, q = new Float32Array(D * T).fill(-99), base = L ? 318 : 348, fill = base - 120;
    const puff = (cx, cy, r, lo) => { for (let x = Math.max(0, Math.floor(cx - r - 9)); x < Math.min(D, cx + r + 9); x++) for (let yy = Math.floor(cy - r - 9); yy < cy + r + 9; yy++) {
        const i = (((yy % T) + T) % T) * D + x, k = r - Math.hypot(x - cx, yy - cy) - (lo || 0); if (k > q[i]) q[i] = k; } };   // (lo: a wisp, mostly the thin dithered fringe)
    for (let x = 0; x < Math.min(D, fill + 10); x++) for (let y = 0; y < T; y++) { const i = y * D + x; if (fill - x > q[i]) q[i] = fill - x; }
    for (let y0 = 0; y0 < T; y0 += 24 + rnd() * 16) puff(fill + rnd() * 34 - 4, y0, 34 + rnd() * 24);   // (over the solid fog's line)
    for (let y0 = 0; y0 < T;) { const r = 20 + rnd() * 32; puff(base - r * .35 + (rnd() - .5) * 48, y0, r); y0 += r * (.7 + rnd() * .5); }   // THE BILLOWS
    for (let n = 0; n < (L ? 5 : 3); n++) { let y = rnd() * T, x = D - 1, th = (rnd() - .5) * .9; while (x > 0 && q[Math.floor(y) * D + x] < 4) x--; x -= 6; const len = 40 + rnd() * 60, cu = (rnd() < .5 ? -1 : 1) * (.006 + rnd() * .01);   // (from the billows' own surface there)   // WISPS: each sets off at a slant and curls round as it thins
      for (let st = 0; st < len; st += 2) { const k = st / len; puff(x, y, 10 * (1 - k * .7), 5 + k * 3); th += cu * (1 + k * 2); x += Math.cos(th) * 2; y += Math.sin(th) * 2; } }
    const hsh = (x, y) => { let h = (x * 374761393 + y * 668265263 + seed * 97) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
    const nz = (x, y, cs) => { const n = T / cs, fx = x / cs, fy = y / cs, ix = Math.floor(fx), iy = Math.floor(fy), u = fx - ix, v = fy - iy, a = u * u * (3 - 2 * u), b2 = v * v * (3 - 2 * v), y0 = ((iy % n) + n) % n, y1 = (y0 + 1) % n;   // (tiles every T along)
      return (hsh(ix, y0) * (1 - a) + hsh(ix + 1, y0) * a) * (1 - b2) + (hsh(ix, y1) * (1 - a) + hsh(ix + 1, y1) * a) * b2; };
    const c = mk(D, T), cx = c.getContext('2d'), id = cx.createImageData(D, T), o = id.data;
    for (let y = 0; y < T; y++) for (let x = 0; x < D; x++) { const i = y * D + x, b = SEA_BAY[(y & 3) * 4 + (x & 3)] / 16, v = q[i]; let tn;
      if (v < 0) tn = v > -8 && b < (1 + v / 8) * .62 ? 1 : 0;   // the fringe: thinning out over 8 px
      else if (v < 2) tn = 1; else if (v < 6) tn = b < (v - 2) / 4 ? 2 : 1; else if (v < 11) tn = 2; else if (v < 17) tn = b < (v - 11) / 6 ? 3 : 2;
      else { const nn = nz(x, y, 32) * .65 + nz(x + 300, y, 16) * .35; tn = nn > .63 ? 4 : nn > .58 ? (b < (nn - .58) / .05 ? 4 : 3) : nn < .3 ? 2 : nn < .35 ? (b < (.35 - nn) / .05 ? 2 : 3) : 3; }   // the core: AM_FOG, with lighter and duskier drifts in it
      if (!tn) continue; const C = SEA_FOGC[tn], k = i * 4; o[k] = C[0]; o[k + 1] = C[1]; o[k + 2] = C[2]; o[k + 3] = 255; }
    cx.putImageData(id, 0, 0); return c; };
  return OC.fogTex = [make(0, 911), make(1, 4523)]; }
function seaFog(t) { const F = seaFogTex(), T = (t || performance.now()) / 1000, top = window.krWallA ? krWallA() : 0, D = SEA_FOGD, W = SEA_FOGT;
  const tiles = (from, len, dr, f) => { for (let a = Math.floor((from + dr) / W) * W - dr; a < from + len; a += W) f(a); };   // the 512 px tiles along an edge that are on the screen (dr: how far it has drifted)
  for (let L = 0; L < 2; L++) { const im = F[L], dr = ((T * (L ? 6.5 : -4.2)) % W + W) % W, base = Math.round(Math.sin(T * (L ? .21 : .15) + L * 2.1) * 6 + Math.sin(T * .53 + L) * 2) - SEA_FOGO;   // drifting along | breathing in and out
    if (cam.x < D + base) tiles(cam.y, cam.lh, dr, a => lx.drawImage(im, base - cam.x, a - cam.y));   // the west edge
    if (cam.x + cam.lw > SEA_W - D - base) tiles(cam.y, cam.lh, dr, a => { lx.save(); lx.translate(SEA_W - base - cam.x, a - cam.y); lx.scale(-1, 1); lx.drawImage(im, 0, 0); lx.restore(); });   // the east (mirrored)
    if (cam.y < D + base && top < .2) tiles(cam.x, cam.lw, dr, a => { lx.save(); lx.transform(0, 1, 1, 0, 0, 0); lx.drawImage(im, base - cam.y, a - cam.x); lx.restore(); });   // the north (turned: depth down the screen). (Under the kraken's own fog wall: that is the edge there)
    if (cam.y + cam.lh > SEA_H - D - base) tiles(cam.x, cam.lw, dr, a => { lx.save(); lx.translate(0, SEA_H - base - cam.y); lx.transform(0, -1, 1, 0, 0, 0); lx.drawImage(im, 0, a - cam.x); lx.restore(); }); }   // the south
}

/* ---------- small pictures drawn here once ---------- */
const SEA_K = '#1a1430';
const SEA_CHEST = pxIcon(['..KKKKKKKKKK..', '.KYYYYYYYYYYK.', 'KBBBBBYYBBBBBK', 'KBbbbbYYbbbbBK', 'KKKKKKYYKKKKKK', 'KBbbbbKKbbbbBK', 'KBbbbbbbbbbbBK', 'KBBBBBBBBBBBBK', '.KKKKKKKKKKKK.'], {K: SEA_K, B: '#8a5a2e', b: '#c98a4a', Y: '#ffd25e'});
const SEA_ICON = {ship: pxIcon(['....K....', '...KWK...', '..KWWK...', '.KWWWK...', '.KKKKK...', 'KBBBBBBBK', '.KBBBBBK.', '..KKKKK..'], {K: SEA_K, W: '#fffaf0', B: '#a8602c'}),
  isle: pxIcon(['.KK.KK...', 'KGGKGGK..', '.KGGGK...', '..KTK....', '..KTK....', '.KKTKKKK.', 'KYYYYYYYK', '.KKKKKKK.'], {K: SEA_K, G: '#5fc46f', T: '#a8602c', Y: '#ffd98a'})};
const SEA_GULL = [pxIcon(['W.....W', '.WW.WW.', '...W...'], {W: '#ffffff'}), pxIcon(['.......', 'WWW.WWW', '...W...'], {W: '#ffffff'})];
const SEA_BLANK = mk(1, 1);
function seaTag(wx, wy, txt, col, t) { if (window.W3D && W3D.on) return; const w = txt.length * 4 + 1, fx0 = X(wx) - Math.floor(w / 2), fy0 = Y(wy) + Math.round(Math.sin(t * .005) * 1.5);   // the same little tag as FISH and RACE
  lx.fillStyle = SEA_K; lx.fillRect(fx0 - 1, fy0 - 1, w + 2, 9); lx.fillRect(fx0 + Math.floor(w / 2) - 1, fy0 + 8, 3, 2); lx.fillStyle = col; lx.fillRect(fx0, fy0, w, 7); lx.fillStyle = '#fff'; pxText(lx, txt, fx0 + 1, fy0 + 1); }
function seaBigText(txt, cx, y, sc, col, edge) { const w = (txt.length * 4 - 1) * sc, x0 = Math.round(cx - w / 2), put = (dx, dy, c) => { lx.save(); lx.translate(x0 + dx, y + dy); lx.scale(sc, sc); lx.fillStyle = c; pxText(lx, txt, 0, 0); lx.restore(); };
  if (edge) for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, -1], [-1, 1], [1, 1], [0, 2], [-1, 2], [1, 2]]) put(dx, dy, edge); put(0, 0, col); }

/* ---------- a boat in the scene: the stack's picture for its angle (baked once an angle, kept), whoever is in it, and its near side over their feet ---------- */
// (17 Dec, his catch: "shadows in the deep seas only appear when im fishing") whoever stands on a big ship's deck has the same soft round shadow the fishing pose has (that pose draws its own)
function seaDeckSh(out, B, p) { if (sea3() || !ves(B).big || p.sortY == null || (p.alpha != null && p.alpha < .5) || (p.e === WL.me && typeof FISH !== 'undefined' && FISH.on)) return; out.push({img: SEA_BLANK, x: 0, y: 0, base: p.sortY - 4e-6, deck: 1, after() { shadow(XP(p.x), YP(p.y) - (p.lift || 0), 6, 2, .28); }}); }
function seaBoatObjs(out, B, t, rider, ph) {   // (2 Dec) it rides the real swell under it (bob) and its bow pitches with it (P.p: a stepped tilt, seaPD)
  seaSeen(B, rider);   // (7 Dec) every vessel drawn is solid to yours (seaShipBump)
  if (sea3()) { SEA3F.boat(B); return; }   // (she is a boat of blocks, riding the waves there: w3sea.js)
  const P = seaHull(B, t); if (!P) return; const {V, N, ai, im, cy, ox, bob, p, dir} = P;
  const ws = seaWaterSh(im);   // (QA, 2 Dec) her shadow on the water: the hull no longer ends on one clean line as if pasted on; it rides up and down over it with the swell
  out.push({img: SEA_BLANK, x: 0, y: 0, base: B.y - .3, after() { if (ws) lx.drawImage(ws, XP(B.x) - ox, YP(B.y) - cy + 2); seaPD(im, 0, 0, im.width, im.height, XP(B.x) - ox, YP(B.y) - cy - bob, p, dir); if (V.over) V.over(B, bob, t); }}); seaHullWater(out, B, t, P);
  // (2 Dec) a big ship with her rig in two (V.parts: aft of the middle between her masts, and fore of it): whoever is on her deck, at the wheel or walking or a ghost
  // at her guns, is sorted among her wheel and her two masts by how far down the screen their feet are (seaDeckBase). Else (her rig not split yet, a small boat) the old way.
  const RP = V.rig && V.big && V.parts ? V.parts(ai, stackFrame(N, V.rig, ai)) : null, deck = !!RP, A = seaDrawA(B), sA = Math.sin(A); let rb = B.y;
  if (rider) { const rim = stackFrame(N, 1, ai), st = seaSeat(B), sx = Math.round(st[0] - B.x), sy = Math.round(st[1] - B.y), sn = seaDeckSnap(B, st), cut = V.sit ? cy + 1 : Math.max(0, cy + sy - V.lift - 2);   // the gunwale on your side of the boat goes over their feet: they are IN it
    rb = deck ? seaDeckBase(B, st[1]) : B.y; rider.x = sn[0]; rider.y = sn[1] + (V.sit ? 3 : 0); rider.sortY = rb; rider.lift = (rider.lift || 0) + V.lift + bob + seaPOff(ox + sx, im.width, p, dir); rider.walk = false; rider.noShadow = true; if (V.sit && !rider.pose) rider.pose = 'sit';
    rider.dir = seaFace(B, 0, 1);   // (facing her bow as it points on the screen: the nearest of the four ways)
    if (rim) out.push({img: SEA_BLANK, x: 0, y: 0, base: deck ? rb + 1e-5 : B.y + .3, deck: deck ? 1 : 0, after() { if (deck) seaPDCols(rim, ox + sx - 12, ox + sx + 12, cut, rim.height - cut, XP(B.x) - ox, YP(B.y) - cy - bob, p, dir); else seaPD(rim, 0, cut, rim.width, rim.height - cut, XP(B.x) - ox, YP(B.y) - cy - bob + cut, p, dir); }}); }   // (on her: only round their feet)
  if (V.helm) { const wh = stackFrame(N, V.helm, ai), ahead = sA > -.35;   // THE WHEEL (Blight's ship): the one steering stands aft of it, hands on it. She points down or across the screen: it is in front of them; up the screen: behind them
    const wb = deck ? (rider ? rb + (ahead ? 2e-5 : -2e-5) : seaDeckBase(B, seaDeckPt(B, 0, V.whl != null ? V.whl : V.seat)[1])) : B.y + (rider ? (ahead ? .2 : -.2) : -.2);
    if (wh) out.push({img: SEA_BLANK, x: 0, y: 0, base: wb, deck: deck ? 1 : 0, after() { seaPD(wh, 0, 0, wh.width, wh.height, XP(B.x) - ox, YP(B.y) - cy - bob, p, dir); }}); }
  if (V.rig && RP) { const rw = stackFrame(N, V.rig, ai).width, sx = Math.round(V.seat * Math.cos(A)), sy = Math.round(V.seat * Math.sin(A) * .55);   // her two masts and their sails, each in its place among the people on her deck
    for (const q of RP) { const b = seaDeckBase(B, seaDeckPt(B, 0, q.al)[1]), o = {img: SEA_BLANK, x: 0, y: 0, base: b, deck: 1, rig: q, cover: !!rider && b > rb && seaRigOver(q, ox + sx, cy + sy - V.lift), after() {   // (one in front of the one at the wheel, over them: see-through while it is, the way a tall prop you walk behind fades)
        const k = seaRigFade(q, o.cover); if (k < 1) lx.globalAlpha = k; seaPDAt(q.c, q.x, q.y, rw, XP(B.x) - ox, YP(B.y) - cy - bob, p, dir); lx.globalAlpha = 1; }}; out.push(o); } }
  else if (V.rig) { const rg = stackFrame(N, V.rig, ai), front = sA * V.seat < -2;   // her mast and sails: over whoever is at the wheel when they stand behind them (she points down the screen), else behind
    const see = rider && front && V.big;   // (a big rig in front of the one at the wheel: see-through, the way a tall prop you walk behind fades, so you can still see who is sailing her)
    if (rg) out.push({img: SEA_BLANK, x: 0, y: 0, base: B.y + (rider && !front ? -.1 : .4), after() { if (see) lx.globalAlpha = 1 - .45 * sA; seaPD(rg, 0, 0, rg.width, rg.height, XP(B.x) - ox, YP(B.y) - cy - bob, p, dir); lx.globalAlpha = 1; }}); }
}

/* ---------- THE RIDE OUT (OC.cut), v2 (1 Dec, his note: "make the animation of sailing in a lot better") ----------
   You are on the deck of the big ship, under full sail, in open water. What sells it:
     SPEED   the sea streams past at 210 px a second (she never really moves: the water does, seaWater's `run`), foam tears down both her sides
             and a long boiling wake runs out astern, off the bottom of the screen
     WEIGHT  she PITCHES: bow up, bow down, every 1.9 s, everyone aboard with her; each time the bow comes down it throws the big spray curls
     CAMERA  starts out ahead on empty sea, she drives up into the picture, then it settles back along her deck to you (one long ease, no cuts)
     ARRIVAL she slows over the last 2.2 s, the sail comes in, the anchor goes (a splash at the bow, a bell), and THE DEEP SEAS drops in over
             the picture as she stops and stays a moment after the bars have gone and you can walk
   7 seconds. A tap skips it after the first second (at once if you have seen it before). */
const CUT_T = 7, CUT_V = 210;
function cutStart() { OC.cut = {t: 0, u: CUT_V, run: 0, p0: 0}; OC.cutS = null; OC.title = null; OC.wake.length = 0; OC.gulls = [0, 1, 2].map(i => ({x: 150 + i * 52, y: 30 + i * 26, v: 22 + i * 7, ph: i * 1.7})); hallBars(true); WL.sel = null; wlMenu(); sfx('sea_horn'); }
function cutEnd(skip) { if (!OC.cut) return; OC.cut = null; OC.cutS = null; hallBars(false); if (!OC.seen) { OC.seen = true; try { localStorage.setItem('m2_sea_seen', '1'); } catch (e) {} }
  if (skip) { OC.title = null; OC.wake.length = 0; const xf = $('#xfade'); xf.classList.add('on'); setTimeout(() => xf.classList.remove('on'), 220); } netMove(); }
const cutPitch = C => Math.sin(C.t * 3.3) * 2.4 * Math.min(1, C.u / 80);   // how far the bow is up (+) or down (-), in pixels
function cutTick(dt) { const C = OC.cut, s = OC.cutS || OC.ship, mx = s.x + s.w / 2; C.t += dt; C.u = CUT_V * (1 - ease(ramp(C.t, CUT_T - 2.4, CUT_T - .5))); C.run += C.u * dt;
  const b = $('#townHud .title.banner'); if (b && b.classList.contains('place')) b.classList.remove('place');   // the letters on the picture name the place this time
  const k = C.u / CUT_V, p = cutPitch(C); C.wd = (C.wd || 0) + C.u * dt;
  if (C.wd > 16 && k > .08) { C.wd = 0; C.n = (C.n | 0) + 1; const v = C.u;
    for (const sd of [-1, 1]) { seaStamp('wakeB', mx + sd * (s.w * .5 - 4 + Math.random() * 8), s.y + s.h * (.22 + Math.random() * .1), sd * (10 + Math.random() * 8), v, 1.5, .18);   // torn off her shoulders, streaming aft
      if (C.n % 2) seaStamp('wakeB', mx + sd * (14 + Math.random() * 30), s.y + s.h - 8, sd * (6 + Math.random() * 12), v * .92, 1.9, .05); }                                          // the wake: thick astern, spreading
    seaStamp('wakeB', mx + (Math.random() - .5) * 36, s.y + s.h - 4, 0, v * .85, 1.7, 0); }
  if (C.p0 >= 0 && p < 0 && k > .3) { sfx('sea_wash'); C.slam = .5; } C.p0 = p; if (C.slam > 0) C.slam -= dt;   // the bow comes down: spray
  if (!C.anchor && C.t > CUT_T - .9) { C.anchor = 1; sfx('sea_anchor'); seaStamp('ring', mx + 34, s.y + 60, 0, 0, .7); OC.title = {t: 0}; }
  if (C.t >= CUT_T) cutEnd(false); }
/* the bow wave: the big curls at her stem, fuller as the bow slams down. (2 Dec, his note: the spray must sit "just under the tip" with no water between)
   The picture is a V; turned point-first and split down its middle, each half is laid row by row against her hull's own edge (cutBowProf: read once off her
   picture), so the point starts at her stem and the curls run back along both sides of her, outside the planks, never on the deck or out in front. */
function cutBowProf() { const L = OC.layers && OC.layers.find(q => q.k === 'base'); if (!L) return null; const im = L.img, w = im.width, h = Math.min(im.height, 90);
  const d = im.getContext('2d').getImageData(0, 0, w, h).data, hw = [], F = OC.J.fx.sprayB, fx = IMG['sea/fx']; let cx = w / 2;
  for (let y = 0; y < h; y++) { let a = -1, b = -1; for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 110) { if (a < 0) a = x; b = x; } if (a < 0) { hw.push(hw.length ? hw[hw.length - 1] : 0); continue; } if (!y) cx = (a + b + 1) / 2; hw.push(Math.max(cx - a, b + 1 - cx)); }
  const c = mk(F.w, F.h), x = c.getContext('2d'); x.drawImage(fx, 0, F.y, F.w, F.h, 0, 0, F.w, F.h); const p = x.getImageData(0, 0, F.w, F.h).data; let low = F.h - 1;   // (its point: the lowest row with anything in it)
  while (low > 0) { let any = false; for (let i = 0; i < F.w; i++) if (p[(low * F.w + i) * 4 + 3] > 110) { any = true; break; } if (any) break; low--; }
  return {cx: Math.round(cx), hw, low}; }
function cutBow(t) { const C = OC.cut, F = OC.J.fx.sprayB, im = IMG['sea/fx'], s = OC.ship; if (!C || !im || C.u < 40 || OC.cutS) return;   // (OC.cutS: the ride out on your own Black Tide, the town boat below: this spray is cut to the big ship's bow)
  const P = OC.bowP || (OC.bowP = cutBowProf()); if (!P) return; const f = C.slam > 0 ? Math.floor(t / 120) % 2 : 2 + Math.floor(t / 160) % 2, top = Y(s.y) - Math.round(cutPitch(C)), mid = X(s.x) + P.cx, half = F.w >> 1;
  for (let d = 0; d <= P.low; d++) { const r = P.low - d, hw = Math.round(P.hw[Math.min(d, P.hw.length - 1)]), y = top + d;   // depth d behind her stem = row (low - d) of the V, point first
    lx.drawImage(im, f * F.w, F.y + r, half, 1, mid - hw - half, y, half, 1); lx.drawImage(im, f * F.w + half, F.y + r, F.w - half, 1, mid + hw, y, F.w - half, 1); } }
function cutOver(t, dt) { for (const g of OC.gulls) { g.x -= g.v * dt; if (sea3() && window.gull3 && gull3(g.x + 4, cam.lh * .5 + g.y - 80 + Math.sin(t * .002 + g.ph) * 4, -1, t, g)) continue; lx.drawImage(SEA_GULL[Math.floor(t / 210 + g.ph) % 2], Math.round(g.x), Math.round(cam.lh * .5 + g.y - 80 + Math.sin(t * .002 + g.ph) * 4)); } }
// THE DEEP SEAS: drops in as she stops (a little overshoot, then still), holds, and lifts away. It outlives the bars by a moment.
function seaTitle(dt) { const T = OC.title; if (!T) return; T.t += dt; const D = 3.2; if (T.t > D) { OC.title = null; return; }
  const k = T.t < .45 ? 1 - (1 - T.t / .45) ** 3 * (1 + 2.4 * (1 - T.t / .45)) : 1, out = T.t > D - .4 ? (T.t - (D - .4)) / .4 : 0, L = cam.lw, y0 = Math.round(cam.lh * .24), y = Math.round(-60 + (y0 + 60) * Math.min(1.05, k) - out * out * (y0 + 70));
  seaBigText('THE DEEP', L / 2, y, 3, '#ffffff', SEA_K); seaBigText('SEAS', L / 2, y + 21, 4, '#ffffff', SEA_K); lx.fillStyle = SEA_K; lx.fillRect(Math.round(L / 2 - 43), y + 46, 86, 4); lx.fillStyle = '#ffd25e'; lx.fillRect(Math.round(L / 2 - 42), y + 47, 84, 2); }

/* ---------- NEW ISLAND UNLOCKED: a gold-edged plate drops in from the top, holds, and lifts away; sparks fly off it as it lands ---------- */
function seaBannerDraw(dt, t) { const B = OC.ban; if (!B) return; B.t += dt; const T = 3.5; if (B.t > T) { OC.ban = null; return; }
  const k = B.t < .4 ? 1 - (1 - B.t / .4) ** 3 * (1 + 2.2 * (1 - B.t / .4)) + 0 : B.t > T - .35 ? 1 - ((B.t - (T - .35)) / .35) ** 2 : 1, L = cam.lw, w = Math.min(L - 12, Math.max(96, B.name.length * 8 + 22)), h = 40, x = Math.round((L - w) / 2), yT = Math.max(youTop() + 14, Math.round(cam.lh * .2)), y = Math.round(-h - 6 + (yT + h + 6) * Math.min(1.06, k));
  lx.fillStyle = SEA_K; lx.fillRect(x - 2, y - 2, w + 4, h + 4); lx.fillStyle = '#ffd25e'; lx.fillRect(x - 1, y - 1, w + 2, h + 2); lx.fillStyle = SEA_K; lx.fillRect(x, y, w, h); lx.fillStyle = '#16233f'; lx.fillRect(x + 1, y + 1, w - 2, h - 2);
  lx.fillStyle = '#ffd25e'; for (const [cx, cy] of [[x + 3, y + 3], [x + w - 5, y + 3], [x + 3, y + h - 5], [x + w - 5, y + h - 5]]) lx.fillRect(cx, cy, 2, 2);
  lx.fillStyle = '#8fd6ff'; pxText(lx, 'NEW ISLAND UNLOCKED', Math.round(L / 2 - 37), y + 7); lx.fillStyle = '#ffd25e'; lx.fillRect(Math.round(L / 2 - 30), y + 15, 60, 1);
  seaBigText(B.name, L / 2, y + 21, 2, Math.floor(t / 160) % 6 === 0 ? '#fff6cf' : '#ffffff', null);
  if (B.t > .3 && B.t < 1.6) for (let i = 0; i < 14; i++) { const p = (B.t - .3) / 1.3, a = i / 14 * TAU2 + i, d = 8 + p * (30 + (i % 4) * 9); lx.fillStyle = i % 3 ? '#ffd25e' : '#ffffff'; const s = p < .6 ? 2 : 1;
    lx.fillRect(Math.round(L / 2 + Math.cos(a) * (w / 2 + d * .5)), Math.round(y + h / 2 + Math.sin(a) * (h / 2 + d * .5) + p * p * 14), s, s); } }

/* ---------- the buried chests: a twinkle on the sand; walk onto it and you dig it up (once each, paid by the server) ---------- */
function seaChests(m, dt, t) {
  const r3 = sea3() && window.P3 && P3.on();   // (24 Dec 2026: the chest, its coins and the twinkle are real things in the 3D world)
  for (const k in OC.J.isles) { const I = OC.J.isles[k]; if (!I.chest) continue; const cx = I.x + I.chest[0], cy = I.y + I.chest[1]; let see = true; if (sea3()) { if (OC.ch[k] || !OC.isl[k] || Math.hypot(cx - m.x, cy - m.y) > 320) continue; see = !W3D.hid(cx, cy, SEA3F.up(cx, cy) + 3); SEA3F.at(cx, cy); } else if (OC.ch[k] || !OC.isl[k] || cx < cam.x - 8 || cy < cam.y - 8 || cx > cam.x + cam.lw + 8 || cy > cam.y + cam.lh + 8) continue;
    const f = Math.floor(t / 150) % 8, px = X(cx), py = Y(cy); lx.fillStyle = '#ffffff'; if (r3) { const q = (t / 1200) % 1, s = Math.sin(Math.min(1, q * 1.4) * Math.PI); if (s > .08) { P3.prop('glint', cx, cy, 7, {s: .4 + .7 * s, a: t / 500, ns: 1, key: 'dig'}); if (q < .03) P3.part(cx + (Math.random() - .5) * 8, cy + 2, 3, {vy: 14, l: .8, s: 1, c: [255, 226, 120], em: 1}); } }
    if (!see || r3) ; else if (f < 3) { lx.fillRect(px - f, py, 1 + f * 2, 1); lx.fillRect(px, py - f, 1, 1 + f * 2); } else if (f === 4) lx.fillRect(px + 3, py - 2, 1, 1); lx.fillStyle = '#ffd25e'; if (see && !r3 && (f === 1 || f === 2)) lx.fillRect(px, py, 1, 1);
    if (!OC.sail && !seaBusy() && !m.ko && performance.now() > (OC.digWait || 0) && Math.hypot(m.x - cx, m.y - cy) < 8) { OC.dig = {id: k, t: 0, n: 0, x: cx, y: cy}; m.path = []; m.todo = null; m.walk = false; m.dir = 'front'; } }
  const D = OC.dig; if (D) { D.t += dt; if (D.n < 4 && D.t > D.n * .24) { D.n++; sfx('sea_dig'); puffAt(D.x, D.y - 2, 7); }
    if (D.t > 1.05 && !D.ask) { D.ask = true; seaOp('seaChest', {id: D.id}).then(r => { OC.ch[D.id] = 1; OC.dig = null; OC.pop = {x: D.x, y: D.y, t: 0, got: (r && r.got) | 0}; sfx('sea_chest'); setTimeout(() => sfx('coin'), 420); }, e => { OC.dig = null; if (/empty/i.test(String(e && e.message))) OC.ch[D.id] = 1; else { OC.digWait = performance.now() + 4000; wlSay(e.message, 'bad'); } }); } }
  const P = OC.pop; if (P) { P.t += dt; if (P.t > 2.6) { OC.pop = null; return; } if (sea3()) SEA3F.at(P.x, P.y);   /* (the chest stands where you dug, not where the pen was last) */ const up = Math.round(Math.min(1, P.t / .3) * 9), px = X(P.x) - 7, py = Y(P.y) + 4 - up - (r3 ? 10 : 0);
    if (r3) { const u = Math.min(1, P.t / .3), op = P.t > .35, o = {a: .25, s: .92, fade: ramp(P.t, 2.2, 2.6)}; P3.prop(op ? 'schestO' : 'schest', P.x, P.y + 3, (1 - u) * -12, {...o, rol: P.t < .35 ? Math.sin(P.t * 40) * .06 : 0}); P3.mark('hole', P.x, P.y + 3, 13, {k: 1, a: 1 - o.fade, s: .4, d: [3], c: 'earth', reach: 6}); if (op) P3.light(P.x, P.y + 6, 14, 44, 0, 1 - o.fade);
      if (!P.b3) { P.b3 = 1; P3.burst(P.x, P.y + 4, 2, 14, {c: [[196, 150, 96], [230, 190, 130], [150, 108, 66]], v: 50, up: 90}); } if (op && !P.c3) { P.c3 = 1; P3.burst(P.x, P.y + 4, 14, 12, {c: 'gold', em: 1, v: 34, up: 100, l: .8}); }
      if (op) for (let i = 0; i < 9; i++) { const q = (P.t - .35 - i * .07) / .9; if (q < 0 || q > 1) continue; const a = i * 2.4 + .5, d = (8 + i * 5 % 11) * q; P3.prop('goldcoin', P.x + Math.cos(a) * d, P.y + 3 + Math.sin(a) * d * .8 + q * 4, 13 + Math.sin(q * Math.PI) * (17 + i % 4 * 4) - 11 * q * q, {a: P.t * 9 + i, pit: P.t * 6 + i, s: .62, key: 'dg' + i}); } }
    else lx.drawImage(SEA_CHEST, px, py);
    if (P.t > .35) { if (!r3) { lx.fillStyle = SEA_K; lx.fillRect(px + 1, py - 3, 12, 3); lx.fillStyle = '#ffd25e'; lx.fillRect(px + 2, py - 2, 10, 2);   // the lid is up: gold inside, coins jumping out
      for (let i = 0; i < 9; i++) { const q = (P.t - .35 - i * .07) / .8; if (q < 0 || q > 1) continue; const sd = (i % 2 ? 1 : -1) * (3 + (i * 5) % 9); lx.fillStyle = i % 3 ? '#ffd25e' : '#fff6cf'; lx.fillRect(Math.round(px + 7 + sd * q), Math.round(py - 2 - Math.sin(q * Math.PI) * (14 + i % 4 * 3)), 2, 2); } }
      if (P.got && P.t < 2.2) { const s = '+' + P.got, w = s.length * 4 + 1, tx = px + 7 - (w >> 1), ty = py - 16 - Math.round(Math.min(1, (P.t - .35) / .5) * 6); lx.fillStyle = SEA_K; lx.fillRect(tx - 1, ty - 1, w + 2, 9); lx.fillStyle = '#ffd25e'; pxText(lx, s, tx + 1, ty + 1); } } }
}

/* ---------- FINDING YOUR WAY: the ship and the islands you have found, when they are off the screen, show on its edge (index.html plMarks does players this way) ---------- */
function seaMarks(m, t) {
  const [T, B, T2] = youBand(), L = cam.lw, bb = Math.round(Math.sin(t * .005) * 1), S0 = OC.ship, list = S0.x < cam.x + L && S0.x + S0.w > cam.x && S0.y < cam.y + cam.lh && S0.y + S0.h > cam.y ? [] : [[S0.x + S0.w / 2, S0.y + S0.h / 2, SEA_ICON.ship]];   // (any of the ship in sight: no marker for her)
  for (const k in OC.J.isles) { const I = OC.J.isles[k]; if (OC.isl[k] && !(I.x < cam.x + L && I.x + I.w > cam.x && I.y < cam.y + cam.lh && I.y + I.h > cam.y)) list.push([I.cx, I.cy, SEA_ICON.isle]); }   // found, and none of it in sight
  if (window.seaMarkExtra) try { for (const q of seaMarkExtra()) list.push(q); } catch (e) {}   // (pirate.js: the way Captain Blight marks)
  for (const [wx, wy, ic] of list) { const sx = X(wx), sy = Y(wy); if (sx > -30 && sx < L + 30 && sy > T - 40 && sy < B + 60) continue;
    const px = clamp(X(m.x), 14, L - 14), py = clamp(Y(m.y - 12), T2 + 20, B - 12), dx = sx - px, dy = sy - py, d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d; let k = 1e9;
    const mx = 13, myT = T2 + 16, myB = B - 14; if (ux > 1e-3) k = Math.min(k, (L - mx - px) / ux); if (ux < -1e-3) k = Math.min(k, (mx - px) / ux); if (uy > 1e-3) k = Math.min(k, (myB - py) / uy); if (uy < -1e-3) k = Math.min(k, (myT - py) / uy);
    k = Math.max(0, Math.min(k, d)); const ax = Math.round(px + ux * k), ay = Math.round(py + uy * k) + bb;
    pxTri(ax + ux * 9, ay + uy * 9, ux, uy, 4, 1, 3.6, SEA_K); pxTri(ax + ux * 9, ay + uy * 9, ux, uy, 2.8, 0, 2.3, '#fff');
    lx.fillStyle = SEA_K; lx.fillRect(ax - 7, ay - 6, 13, 12); lx.fillStyle = '#16233f'; lx.fillRect(ax - 6, ay - 5, 11, 10); lx.drawImage(ic, ax - 5, ay - 4); }
}

/* ---------- PETS DO NOT WALK ON WATER (1 Dec, his note). pets.js adds each pet to the scene by itself (its own wrap of drawScene), so it cannot be
   told to stay ashore; but every picture in a scene is drawn through drawObj. While somebody sails, their pet's pictures (found by where pets.js keeps
   the pet: e.pf) are simply not drawn. When they land it is beside them again (pets.js puts a pet that is far away back at its owner's side). ---------- */
const SEA_NOPET = [];
{ const dob = drawObj; drawObj = function (o) { if (SEA_NOPET.length && o && o.img && !o.after) for (const f of SEA_NOPET) { if (Math.abs(o.base - f.y) < 2.5 && Math.abs(o.x + o.img.width / 2 - f.x) < 9) return; } return dob(o); }; }

/* ================= THE WATER ITSELF (1 Dec, his notes) =================
   "make the water colour look better in general" / "make the water edge look like its moving and add water/wave sounds" /
   "make people walk on the shallow bright blue water, and let players swim in water and jump out of their boats whenever they want. but there is a
   risk of shark attacks" / "add foot prints to the dirt and the sand" / "allow for getting off the boat at any side of a jetty".
     DEPTH    seaDepth*: one small picture of the whole sea, a block for every 4 x 4 game px, laid over the painted tile: darker far from any island,
              lighter patches drifting across it, and teal shallowing round every island. Hard blocks, ordered dither between them: no blur.
     SHORES   seaShore*: every island's waterline laps: the sea runs up the sand and back, leaves it wet, breaks white on the rocks, and a pale line
              runs out along the shallows' edge. 8 pictures an island, made once (one a frame), then one drawImage a frame.
     ON FOOT  seaMode: land (the walk mask, a beach's edge, the deck) | wade (the painted shallows) | swim (open water). H.m (hallOk) is seaFootOk:
              everything but a hull, a rock or the fog. In the water what you moved this frame is cut back to SEA_WADEV / SEA_SWIMV (seaSlow);
              a straight line takes you there (seaWetGo). You are drawn cut off at the water line (seaWetDraw), others see it (pw.sw).
     BOATS    Jump in (your own boat): over the side; it stays where you left it (a free mooring, seaFreeMoor). Board: swim up to it, any side.
              Land: any walkable plank or beach along either side of it, its bow or its stern (seaLandSpot), not only the fixed landings.
     SHARKS   seaShark: SEA_SHARK.calm seconds in open water are safe; then the risk rises (the further out, the faster). A fin comes, circles,
              closes; get out of the water (a boat, the shallows, near the big ship) and it turns away. If it reaches you: splash, thrash, and
              you wake up in your boat. No coins lost, nothing for the server.
     PRINTS   window.sandPrints(people, test): footprints on sand and dirt that fade (for any island; amethyst.js can use it too). */
const SEA_WALKV = 94, SEA_WADEV = 62, SEA_SWIMV = 45;          // px a second: the game's own walk (index.html wlSpd), wading, swimming
const SEA_SHARK = {calm: 6, rate: .035, ring: 80, close: 13, bite: 9, ship: 48, deep: 12};   // safe seconds | how fast the risk grows a second after that | the fin's first circle (px) | how fast it closes (px/s) | it bites at | never within this of the ship's hull | never nearer an island than this many 4 px blocks

/* ---------- the ground under your feet ---------- */
// a beach's edge: land that is not the walk mask but within 4 px of the water (the walk mask was cut 3 px in from every shore). Once a mask.
function seaRim(r) {
  if (r.rimOf === r.solid) return r.rim; const w = r.w, h = r.h, S = r.solid, W = r.walk, n = w * h; let near = new Uint8Array(n);
  for (let i = 0; i < n; i++) near[i] = S[i] ? 0 : 1;
  for (let k = 0; k < 4; k++) { const nx = near.slice(); for (let i = 0; i < n; i++) { if (near[i]) continue; const x = i % w; if ((x > 0 && near[i - 1]) || (x < w - 1 && near[i + 1]) || (i >= w && near[i - w]) || (i + w < n && near[i + w])) nx[i] = 1; } near = nx; }
  const rim = new Uint8Array(n); if (r.id !== 'ship') for (let i = 0; i < n; i++) rim[i] = S[i] && !W[i] && near[i] ? 1 : 0;   // (never the ship's hull)
  r.rim = rim; r.rimOf = S; return rim;
}
// what is where on an island, read ONCE from its picture when it comes in: r.shal = the shallows (picture, not land), r.gt = 1 sand / 2 dirt / 0 the rest
function seaRead(r, img) {
  if (!img || img.width !== r.w || img.height !== r.h || r.id === 'ship' || r.hi) return; const c = mk(r.w, r.h), x = c.getContext('2d', {willReadFrequently: true}); x.drawImage(img, 0, 0);
  const d = x.getImageData(0, 0, r.w, r.h).data, n = r.w * r.h, sh = new Uint8Array(n), gt = new Uint8Array(n), S = r.solid;
  for (let i = 0; i < n; i++) { if (d[i * 4 + 3] < 128) continue; if (!S[i]) { sh[i] = 1; continue; } const R = d[i * 4], G = d[i * 4 + 1], B = d[i * 4 + 2];
    gt[i] = R >= 200 && G >= 150 && B >= 90 && R > G && G > B ? 1 : R >= 110 && R > G + 4 && G > B + 20 && (R >= 135 || R - G < 30) ? 2 : 0; }   // (the jetties' planks are darker and redder than either: no prints on them)
  r.shal = sh; r.gt = gt; r.shalOf = S; r.px = d; seaGridWet(r); seaDepthShal(r);   // (r.px: kept until its shore is made, seaShoreStep) | (QA) the teal starts at the shallows' edge
}
function seaGridWet(r) { const H = SEH, rim = seaRim(r), sh = r.shalOf === r.solid ? r.shal : null; if (!H.g) return;   // the path finder may take you into the shallows and onto a beach's edge
  for (let gy = Math.floor(r.y / 4); gy <= Math.floor((r.y + r.h) / 4); gy++) for (let gx = Math.floor(r.x / 4); gx <= Math.floor((r.x + r.w) / 4); gx++) {
    const px = gx * 4 + 2 - r.x, py = gy * 4 + 2 - r.y; if (px >= 0 && py >= 0 && px < r.w && py < r.h) { const i = py * r.w + px; if (rim[i] || (sh && sh[i])) H.g[gy * H.gw + gx] = 1; } } }
// may feet (or a swimmer) be here? everything but a hull, a rock, a prop's foot, the fog. (Amethyst Cay's box: only its walk mask: amethyst.js takes over there)
function seaFootOk(x, y) { x = Math.round(x); y = Math.round(y); if (x < SEA_FOOTE || y < SEA_FOOTE || x > SEA_W - SEA_FOOTE || y > SEA_H - SEA_FOOTE) return 0;
  for (const r of OC.reg) { const lx0 = x - r.x, ly0 = y - r.y; if (lx0 >= 0 && ly0 >= 0 && lx0 < r.w && ly0 < r.h) { const i = ly0 * r.w + lx0; if (r.walk[i]) return 1; if (r.hi) return r.sw[i] ? 0 : 1; if (r.id === 'amethyst') return 0; return !r.solid[i] || seaRim(r)[i] ? 1 : 0; } }
  return 1; }
function seaMode(x, y) { x = Math.round(x); y = Math.round(y); const r = seaRegAt(x, y); if (!r) return 'swim'; const i = (y - r.y) * r.w + x - r.x;
  if (r.hi) return r.walk[i] ? 'land' : r.shal[i] ? 'wade' : r.sw[i] ? 'land' : 'swim'; if (r.walk[i] || r.solid[i]) return 'land'; return r.shalOf === r.solid && r.shal[i] ? 'wade' : 'swim'; }
function seaSand(x, y) { x = Math.round(x); y = Math.round(y); const r = seaRegAt(x, y); if (!r || !r.gt || r.shalOf !== r.solid) return 0; const i = (y - r.y) * r.w + x - r.x; return i >= 0 && i < r.gt.length && (r.solid[i] || r.hi) ? r.gt[i] : 0; }
// in the water you are slower: what the walk moved you this frame is cut back (the slower of where you were and where you are)
function seaSlow(m) { const p = OC.lp, dx = m.x - p[0], dy = m.y - p[1], d = Math.hypot(dx, dy); if (d < .01 || d > 12) return;
  const a = seaMode(p[0], p[1]), b = seaMode(m.x, m.y), v = a === 'swim' || b === 'swim' ? SEA_SWIMV : a === 'wade' || b === 'wade' ? SEA_WADEV : 0; if (!v) return;
  const k = v / SEA_WALKV, nx = p[0] + dx * k, ny = p[1] + dy * k; if (seaFootOk(nx, ny)) { m.x = nx; m.y = ny; } }
// the furthest you get toward (x, y) in a straight line, and whether that is all the way
function seaLine(e, x, y) { const d = Math.hypot(x - e.x, y - e.y), n = Math.max(1, Math.ceil(d / 2)); let lx0 = e.x, ly0 = e.y;
  for (let i = 1; i <= n; i++) { const px = e.x + (x - e.x) * i / n, py = e.y + (y - e.y) * i / n; if (!seaFootOk(px, py)) return [lx0, ly0, false]; lx0 = px; ly0 = py; } return [x, y, true]; }
// a tap (or the boat, or a hold) while you are in the water, or into it: swim / wade straight there. On land to land: the path finder (false)
function seaWetGo(e, x, y, todo) { if (OC.sail || seaBusy() || seaOnShip(e)) return false; const md = seaMode(e.x, e.y), tm = seaFootOk(x, y) ? seaMode(x, y) : 'x';
  if (md === 'land' && (tm === 'land' || tm === 'x')) return false; const L = seaLine(e, x, y), R = L[2] ? null : seaRound(e, x, y); if (md === 'land' && !L[2] && !R) return false;
  if (e.act && e.act.k !== 'punch') e.act = null; e.todo = todo || null; e.path = R || (Math.hypot(L[0] - e.x, L[1] - e.y) > 1 ? [[L[0], L[1]]] : []); netMove(); if (!e.path.length) { e.todo = null; if (todo) todo(); } return true; }
// something stands between you and it (a barrel on the beach, a jetty, the rocks): the way round, over sand and water alike; null = there is none
function seaRound(e, x, y) { const gs = 6, x0 = Math.min(e.x, x) - 150, y0 = Math.min(e.y, y) - 150, gw = Math.ceil((Math.abs(x - e.x) + 300) / gs), gh = Math.ceil((Math.abs(y - e.y) + 300) / gs); if (gw * gh > 30000) return null;
  const G = new Uint8Array(gw * gh); for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) G[j * gw + i] = seaFootOk(x0 + (i + .5) * gs, y0 + (j + .5) * gs) ? 1 : 0;
  const P = gridPath(G, gw, gh, gs, e.x - x0, e.y - y0, x - x0, y - y0); return P && P.length ? P.map(q => [q[0] + x0, q[1] + y0]) : null; }

/* ---------- getting out of a boat anywhere ---------- */
// the nearest walkable plank or beach along either side of a boat, past its bow or its stern: [x, y, ., region id]
function seaLandSpot(B) { const V = ves(B), c = Math.cos(B.a), s = Math.sin(B.a); if (!OC.reg.some(r => B.x > r.x - 50 && B.x < r.x + r.w + 50 && B.y > r.y - 50 && B.y < r.y + r.h + 50)) return null;
  let best = null, bd = 1e9; const try1 = (al, off) => { const x = B.x + c * al - s * off, y = B.y + (s * al + c * off) * SEA_LSQ; if (seaFoot(x, y) === 1) { const k = Math.abs(off) + Math.max(0, al - V.bow, -V.stern - al); if (k < bd) { bd = k; best = [x, y]; } return true; } return false; };   // (off: across it, either side)
  for (let al = -V.stern + 2; al <= V.bow - 2; al += 4) for (const sd of [-1, 1]) for (let d = V.hw; d <= V.hw + 22; d += 2) if (try1(al, sd * d)) break;
  for (const off of [-3, 0, 3]) { for (let al = V.bow; al <= V.bow + 26; al += 2) if (try1(al, off)) break; for (let al = -V.stern; al >= -V.stern - 26; al -= 2) if (try1(al, off)) break; }   // (along it the picture is squashed: .65)
  if (!best) return null; const r = seaRegAt(best[0], best[1]); return [best[0], best[1], 0, r ? r.id : '']; }
// a mooring of a boat's own, wherever it was left (one a boat, reused): OC.moors[B.at] works for it as for any landing (seaVesNear, pirate.js, amethyst.js)
function seaFreeMoor(B, foot, isle) { if (B.freeI == null || !OC.moors[B.freeI] || !OC.moors[B.freeI].free) B.freeI = OC.moors.push({id: 'free', free: true}) - 1;
  Object.assign(OC.moors[B.freeI], {x: B.x, y: B.y, a: B.a, big: !!ves(B).big, foot: [foot[0], foot[1], foot[2] || 'front'], isle: isle || null}); B.at = B.freeI; return B.freeI; }
function seaLandFree(sp0) { const m = WL.me, B = OC.boat; if (!m || !OC.sail || seaBusy()) return; const sp = sp0 || seaLandSpot(B); if (!sp) return;
  const I = OC.J.isles[sp[3]] || null; OC.tgt = null; OC.auto = null;
  if (sea3() && sp[3] !== 'deep' && !sp.in3) { const E = SEA3F.beach(B, sp); if (E) { sp.in3 = 1; OC.dock = {t: 0, d: 1, x: B.x, y: B.y, a: B.a, beach: seaSand(sp[0], sp[1]) === 1 ? .11 : 0, q: {x: E.x, y: E.y, a: E.a, id: sp[3], isle: I, foot: [sp[0], sp[1], 'front']}, end() { seaLandFree(sp); }}; SEA3F.film(OC.dock, B); return; } }   // (23 Dec) she comes in and runs up onto the shore first
  B.v = 0; B.av = 0; const st = seaSeat(B), dir = dirFrom(sp[0] - st[0], sp[1] - st[1]);
  seaFreeMoor(B, [sp[0], sp[1], dir], I); OC.sail = false; sfx('sea_hop'); if (ves(B).sit) seaSpray(B.x, B.y + 2);
  OC.hop = {t: 0, d: .42, from: st, to: [sp[0], sp[1]], out: true, end() { m.x = sp[0]; m.y = sp[1]; m.dir = dir; netMove(); if (I) seaFound(I); }}; }
// over the side: a spot of water beside it (either side, then astern, then ahead)
function seaJumpSpot(B) { const V = ves(B), c = Math.cos(B.a), s = Math.sin(B.a);
  for (const [al, sd, d] of [[0, 1, V.hw + 9], [0, -1, V.hw + 9], [-V.stern - 7, 0, 0], [V.bow + 7, 0, 0]]) { const x = B.x + c * al - s * d * sd, y = B.y + (s * al + c * d * sd) * SEA_LSQ;
    if (seaFootOk(x, y) && seaMode(x, y) !== 'land') return [x, y]; } return null; }
function seaJump() { const m = WL.me, B = OC.boat; if (!m || !OC.sail || seaBusy() || B !== OC.mine || B.lock) return; const sp = seaJumpSpot(B); if (!sp) return;
  OC.tgt = null; OC.auto = null; B.v = 0; B.av = 0; const st = seaSeat(B), dir = dirFrom(sp[0] - st[0], sp[1] - st[1]); seaFreeMoor(B, [sp[0], sp[1], dir], null); OC.sail = false; sfx('sea_hop');
  OC.hop = {t: 0, d: .45, from: st, to: sp, out: true, end() { m.x = sp[0]; m.y = sp[1]; m.dir = dir; seaStamp('ring', sp[0], sp[1] + 1, 0, 0, .6); sfx('sea_splash'); OC.lp = null; netMove(); }}; }

/* ---------- drawn in the water: cut off at the water line, a ring of foam round you ----------
   wade: the water at your shins (2 px down, cut 3 px above your feet, what is under it a faint ghost); swim: head and shoulders (sunk to just
   under the chin, bobbing a pixel), little strokes either side while you move. Every person in the scene is drawn through drawChar. */
{ const dc = drawChar; drawChar = function (c) { return c && c.seaW ? seaWetDraw(c, dc) : dc(c); }; }
function seaWetDraw(c, dc) {
  const set = SP[c.name], f = set && set.front; if (!f) return dc(c);
  const swim = c.seaW === 'swim', t = c.t || performance.now(), ph = (c.phase || 0) % 1000, fx = XP(c.x), fy = YP(c.y);
  const bob = swim && Math.sin(t * .005 + ph) > .2 ? 1 : 0, sink = swim ? Math.max(4, f.h - (f.eyeBot || Math.round(f.h * .5)) - 6) - bob : 2, line = swim ? fy + 1 : fy - 3;
  const c2 = Object.assign({}, c, {lift: (c.lift || 0) - sink, noShadow: true, seaW: null}), a = swim ? Math.max(5, Math.round(f.w * .43)) : Math.max(4, Math.round(f.w * .25));   // (QA, 2 Dec: a swimmer's ring as wide as their shoulders: the body was cut off bare on one ruler line either side of a narrow ring)
  if (!swim) { lx.save(); lx.beginPath(); seaDitherRows(fx - 48, 96, line, SEA_SUBMERGE); lx.clip(); dc(Object.assign({}, c2, {alpha: (c.alpha ?? 1) * .5})); lx.restore(); }   // (under the water: your legs, dimmed and thinning out in an ordered dither, row by row: QA 2 Dec, no see-through block with a straight bottom)
  seaRing(fx, line, a, t, c.walk, swim, ph, true);
  lx.save(); lx.beginPath(); lx.rect(fx - 48, line - 96, 96, 96); lx.clip(); const r = dc(c2); lx.restore();
  seaRing(fx, line, a, t, c.walk, swim, ph, false);
  return r; }
/* a clip that fades out downwards in an ordered dither (QA, 2 Dec, his rule: "things going into water must fade in dithered steps, not end in a line"):
   rows y, y+1, ... keep dens[i] of every 16 pixels (a 4 x 4 Bayer). Adds the runs to the current path (call lx.beginPath() first, lx.clip() after). */
const SEA_SUBMERGE = [12, 9, 6, 4, 2, 1];
function seaDitherRows(x0, w, y, dens) { w = Math.round(w); for (let i = 0; i < dens.length; i++) { const row = (i & 3) * 4, th = dens[i]; let run = -1;   // (on the thing's own pixel grid: x0, y may be part pixels)
    for (let x = 0; x <= w; x++) { const on = x < w && SEA_BAY[row + (x & 3)] < th; if (on && run < 0) run = x; else if (!on && run >= 0) { lx.rect(x0 + run, y + i, x - run, 1); run = -1; } } } }
function seaRing(cx, y, a, t, moving, swim, ph, back) {   // a flat ring of foam at the water line: its far side behind you, its near side in front
  const fr = Math.floor(t / 240 + ph) % 4, A = a + (fr === 1 || fr === 2 ? 1 : 0) + (moving ? 1 : 0);
  if (back) { lx.fillStyle = '#bfeff2'; lx.fillRect(cx - A + 2, y - 1, A * 2 - 3, 1); return; }
  lx.fillStyle = '#f2feff'; lx.fillRect(cx - A, y, 2, 1); lx.fillRect(cx + A - 1, y, 2, 1); lx.fillRect(cx - A + 2, y + 1, A * 2 - 3, 1);
  if (moving) { const sd = Math.floor(t / (swim ? 300 : 210)) % 2 ? 1 : -1, k = Math.floor(t / 100) % 3; lx.fillStyle = '#ffffff';   // strokes / splashes either side, by turns
    lx.fillRect(cx + sd * (A + 1 + (k > 0 ? 1 : 0)), y - 1 - (k === 1 ? 1 : 0), 1, 1); if (k === 2) lx.fillRect(cx + sd * (A + 3), y, 1, 1); lx.fillStyle = '#bfeff2'; lx.fillRect(cx - sd * (A + 2), y + 1, 2, 1); } }
function seaWetOther(p, e) { const md = seaMode(e.x, e.y); if (md === 'land' || seaOnShip(e)) return; p.seaW = md === 'swim' && e.sw === 2 ? 'wade' : md; p.noShadow = true; if (p.seaW === 'swim' && e.pf) SEA_NOPET.push(e.pf); }   // (their phone says wading: believe it while this one's shallows are still coming in)

/* ---------- SHARKS ---------- */
const SEA_FINP = {K: SEA_K, d: '#3d4c6e', l: '#7488ad'}, SEA_FINR = ['.K.......', '.KK......', '.KdK.....', '.KddK....', '.KdddK...', '.KddlK...', 'KdddllK..', 'KddddllK.', 'KdddddllK'];   // heading right: the tip leans back
const SEA_BODYR = ['.......XXXX......', 'X...XXXXXXXXXXX..', 'XXXXXXXXXXXXXXXXX', 'X...XXXXXXXXXXX..', '.......XXXX......'];   // its shape under the water, from above (tail left)
const flipR = rows => rows.map(r => [...r].reverse().join(''));
const SEA_FIN = [pxIcon(SEA_FINR, SEA_FINP), pxIcon(flipR(SEA_FINR), SEA_FINP)], SEA_BODY = [pxIcon(SEA_BODYR, {X: '#061430'}), pxIcon(flipR(SEA_BODYR), {X: '#061430'})];
function seaDepAt(x, y) { if (sea3()) { let d = 1e9; for (const r of OC.reg) { const q = r.hi ? SEA_WPAD : 0; d = Math.min(d, Math.hypot(Math.max(r.x + q - x, 0, x - r.x - r.w + q), Math.max(r.y + q - y, 0, y - r.y - r.h + q))); if (d < 4 && r.hi) { const m = seaMode(x, y); return m === 'swim' ? 5 : 1; } } return Math.min(255, d / 4); }   // (3D: how far from the nearest island's box)
  const D = OC.dep; if (!D) return 255; const gx = clamp(Math.floor(x / 4), 0, (SEA_W >> 2) - 1), gy = clamp(Math.floor(y / 4), 0, (SEA_H >> 2) - 1); return D[gy * (SEA_W >> 2) + gx]; }
function seaDeep(m) { const s = OC.ship, dx = Math.max(s.x - m.x, 0, m.x - (s.x + s.w)), dy = Math.max(s.y - m.y, 0, m.y - (s.y + s.h)); return Math.hypot(dx, dy) > SEA_SHARK.ship && seaDepAt(m.x, m.y) >= SEA_SHARK.deep; }
function seaShark(m, dt, t, md) {
  const F = OC.fin, deep = !OC.sail && !seaBusy() && md === 'swim' && seaDeep(m);
  if (!F) { OC.deepT = deep ? (OC.deepT || 0) + dt : 0; if (!deep || OC.deepT < SEA_SHARK.calm) return;
    const far = Math.min(1.6, seaDepAt(m.x, m.y) / 60), lam = SEA_SHARK.rate * (OC.deepT - SEA_SHARK.calm) * (.6 + far);   // after the calm: a risk a second, growing the longer you stay and the further out you are
    if (Math.random() < lam * dt || OC.sharkNow) { OC.sharkNow = false; const a = Math.random() * TAU2; OC.fin = {a, r: SEA_SHARK.ring, x: m.x + Math.cos(a) * SEA_SHARK.ring, y: m.y + Math.sin(a) * SEA_SHARK.ring * SEA_SQ, vx: 1, dun: 0, go: 0, tr: [], tt: 0}; }
    return; }
  if (!F.go && !deep) F.go = .001;   // out of the water, into the shallows, under the ship's side: it turns away
  let nx, ny;
  if (F.go) { F.go += dt; const a = Math.atan2(F.y - m.y, F.x - m.x); nx = F.x + Math.cos(a) * 70 * dt; ny = F.y + Math.sin(a) * 45 * dt; if (F.go > 1.8) { OC.fin = null; OC.deepT = 0; return; } }
  else { F.a += dt * (1.2 + (SEA_SHARK.ring - F.r) / 45); F.r = Math.max(0, F.r - dt * SEA_SHARK.close); const tx = m.x + Math.cos(F.a) * F.r, ty = m.y + Math.sin(F.a) * F.r * SEA_SQ, k = Math.min(1, dt * 6); nx = F.x + (tx - F.x) * k; ny = F.y + (ty - F.y) * k;
    F.dun -= dt; if (F.dun <= 0) { F.dun = .45 + F.r / SEA_SHARK.ring * .8; sfx('sea_fin'); }   // the two low notes, quicker as it closes in
    if (F.r <= SEA_SHARK.bite) { seaBite(m); return; } }
  if (Math.abs(nx - F.x) > .05) F.vx = nx - F.x; F.x = nx; F.y = ny; F.tt += dt; if (F.tt > .1) { F.tt = 0; F.tr.unshift([F.x, F.y, t]); if (F.tr.length > 7) F.tr.pop(); } }
function seaBite(m) { OC.fin = null; OC.deepT = 0; OC.bite = {t: 0, x: m.x, y: m.y, n: 0, sp: 0}; m.path = []; m.todo = null; m.walk = false; WL.sel = null; wlMenu(); sfx('sea_bite'); }
function seaBiteTick(m, dt) { const B = OC.bite; B.t += dt; B.sp -= dt;
  if (B.t < 1.3 && B.sp <= 0) { B.sp = .13; seaStamp('ring', B.x + (Math.random() - .5) * 14, B.y + (Math.random() - .5) * 8, 0, 0, .5); if (B.n++ % 3 === 0) sfx('sea_thrash'); }
  if (B.t > 1.3 && !B.fade) { B.fade = true; const xf = $('#xfade'); xf.classList.add('on'); setTimeout(() => { if (OC.bite === B) seaWake(m); setTimeout(() => xf.classList.remove('on'), 60); }, 260); } }
function seaWake(m) {   // knocked out: you come round in your boat (or on the big ship's deck if it is not yours to sit in), seeing stars
  OC.bite = null; OC.fin = null; OC.deepT = 0; const B = OC.mine; m.path = []; m.todo = null; m.walk = false;
  if (B && !B.lock && m.loc === SEA) { OC.boat = B; OC.sail = true; OC.tgt = null; OC.auto = null; B.v = 0; B.av = 0; m.x = B.x; m.y = B.y; } else { m.x = SEH.spawn[0]; m.y = SEH.spawn[1]; m.dir = 'front'; }
  OC.camOk = false; OC.daze = 2.4; OC.lp = null; netMove(); }
function seaChecker(im) { if (im._ck) return im._ck; const w = im.width, h = im.height, c = mk(w, h), x = c.getContext('2d'); x.drawImage(im, 0, 0);   // (made once a picture)
  try { const d = x.getImageData(0, 0, w, h); for (let i = 0; i < w * h; i++) if (((i % w) + ((i / w) | 0)) & 1) d.data[i * 4 + 3] = 0; x.putImageData(d, 0, 0); } catch (e) {} return im._ck = c; }
function seaSharkObjs(out, t) {
  const r3 = sea3() && window.P3 && P3.on(), B3 = OC.bite;   // (24 Dec 2026: a whole shark just under the water, its back and fin out of it; it turns the way it swims)
  if (r3 && OC.fin) { const F = OC.fin, dx = F.x - (F.x3 == null ? F.x - F.vx : F.x3), dy = F.y - (F.y3 || F.y), w = SEA3F.wave(F.x, F.y); if (Math.hypot(dx, dy) > .02) { const a = P3.yaw(dx, dy); let d = a - (F.a3 == null ? a : F.a3); d -= Math.round(d / TAU2) * TAU2; F.a3 = (F.a3 == null ? a : F.a3) + d * .16; } F.x3 = F.x; F.y3 = F.y; F.up3 = Math.min(1, (F.up3 || 0) + .02);
    P3.mark('fin', F.x, F.y, 34, {abs: 1, h: 10, n: Math.PI / 2 - (F.a3 || 0), a: 1.5 * F.up3 * Math.max(0, 1 - (F.go || 0) / 1.5), d: [13, Math.sin(t / 170) * 1.4], reach: 6}); P3.prop('shark', F.x, F.y, w + 2.5 - (1 - F.up3) * 17 - (F.go ? F.go * 11 : 0), {s: 1.1, abs: 1, a: (F.a3 || 0) + Math.sin(t / 170) * .1, rol: Math.sin(t / 340) * .05}); if (Math.random() < .5) SEA3F.foam(F.x, F.y, (Math.random() - .5) * 6, (Math.random() - .5) * 6, .5, 1); }
  if (r3 && B3 && B3.t < 1.3) { const u = B3.t / 1.3, h = Math.sin(Math.min(1, u * 1.15) * Math.PI), w = SEA3F.wave(B3.x, B3.y); P3.prop('sharkBite', B3.x + 3, B3.y + 8, w - 26 + 27 * h, {abs: 1, a: -.3 + Math.sin(t / 60) * .16, rol: Math.sin(t / 75) * .14}); P3.mark('ripple', B3.x, B3.y + 6, 14 + 24 * u, {k: .8, a: 1 - u, c: 'water'}); for (let i = 0; i < 2; i++) { const a = Math.random() * TAU2; P3.part(B3.x + Math.cos(a) * 9, B3.y + 6 + Math.sin(a) * 9, w + 1, {abs: 1, vx: Math.cos(a) * 34, vz: Math.sin(a) * 34, vy: 50 + Math.random() * 60, g: 220, l: .7, s: Math.random() < .5 ? 2 : 1, c: [236, 250, 255]}); } }
  if (r3) return;
  const F = OC.fin; if (F) { const L = F.vx < 0 ? 1 : 0; const d3 = sea3(); if (d3 && F.r < 70 && Math.random() < .5) SEA3F.foam(F.x, F.y, (Math.random() - .5) * 6, (Math.random() - .5) * 6, .5, 1); out.push({img: SEA_BLANK, x: 0, y: 0, base: F.y, w3k: 'fin', w3b: [F.x - 22, F.y - 20, 44, 34], after() { const fx = XP(F.x), fy = YP(F.y);
      const bd = seaChecker(SEA_BODY[L]); lx.drawImage(bd, fx - (bd.width >> 1) + (L ? 3 : -3), fy);   // the shape of it under the water (QA, 2 Dec: a checker of it, not a see-through blob)
      if (!d3) for (let i = 1; i < F.tr.length; i++) { const p = F.tr[i], age = (t - p[2]) / 700; if (age > 1) break; lx.fillStyle = age < .4 ? '#f2feff' : '#9fd8e6'; const sx = XP(p[0]), sy = YP(p[1]) + (i % 2 ? -1 : 1) * Math.min(3, i); lx.fillRect(sx - 1, sy, 2, 1); }   // its wake
      const im = SEA_FIN[L]; lx.drawImage(im, fx - (im.width >> 1), fy - im.height + 1); lx.fillStyle = '#f2feff'; lx.fillRect(fx - 5, fy + 1, 10, 1); lx.fillStyle = '#bfeff2'; lx.fillRect(fx + (L ? -7 : 5), fy, 2, 1); }}); }   // (and the foam it cuts)
  const B = OC.bite; if (B && B.t < 1.3) out.push({img: SEA_BLANK, x: 0, y: 0, base: B.y + .5, w3k: 'bite', w3b: [B.x - 26, B.y - 26, 52, 40], after() { const x = XP(B.x), y = YP(B.y), k = Math.floor(t / 80) % 2, im = SEA_FIN[k];   // the thrash
      lx.drawImage(im, x - (im.width >> 1) + (k ? 3 : -3), y - im.height + 2 + (Math.floor(t / 120) % 2)); lx.fillStyle = '#ffffff';
      for (let i = 0; i < 12; i++) { const a = i * 2.39 + Math.floor(t / 90), d = 3 + ((i * 5 + Math.floor(t / 60)) % 9); lx.fillRect(Math.round(x + Math.cos(a) * d * 1.3), Math.round(y - 3 + Math.sin(a) * d * .6 - (i % 3)), i % 4 ? 1 : 2, 1); } }});
}
function seaDaze(m, dt, t) { if (!(OC.daze > 0)) return; OC.daze -= dt;
  if (sea3() && window.P3 && P3.on()) { const s = OC.sail ? SEA3F.seat(OC.boat) : [m.x, m.y, SEA3F.up(m.x, m.y)]; for (let i = 0; i < 3; i++) { const a = t * .006 + i * TAU2 / 3; P3.prop('cbstar', s[0] + Math.cos(a) * 11, s[1] + Math.sin(a) * 11, s[2] + 33, {abs: 1, a: t * .005 + i, s: .8, ns: 1, key: 'dz' + i}); } return; }
  const p = OC.sail ? seaSeat(OC.boat) : [m.x, m.y], cx = XP(p[0]), cy = YP(p[1]) - 22 - (OC.sail ? ves(OC.boat).lift : 0);   // three stars round your head
  for (let i = 0; i < 3; i++) { const a = t * .006 + i * TAU2 / 3, x = Math.round(cx + Math.cos(a) * 7), y = Math.round(cy + Math.sin(a) * 2); lx.fillStyle = SEA_K; lx.fillRect(x - 2, y - 1, 5, 3); lx.fillRect(x - 1, y - 2, 3, 5); lx.fillStyle = '#ffd25e'; lx.fillRect(x, y - 1, 1, 3); lx.fillRect(x - 1, y, 3, 1); } }

/* ---------- the surf: a wave on the shore when you are near one (in step with the lapping), a slow slosh out at sea. The game's synth, its mute ---------- */
function seaSurf(m, dt) {
  OC.windT = (OC.windT || 0) - dt; if (OC.windT <= 0) { OC.windT = 9.5 + Math.random() * 1.5; sfx('sea_wind'); }   // the wind: always, overlapping
  OC.surfT = (OC.surfT || 0) - dt; if (OC.surfT > 0) return;
  const d = OC.mode === 'land' && !seaOnShip(m) ? 2 : seaDepAt(OC.sail ? OC.boat.x : m.x, OC.sail ? OC.boat.y : m.y), k = clamp(1 - (d - 2) / 45, 0, 1); OC.surfK = k;
  OC.surfT = SEA_LAPMS / 1000; if (k > .2) sfx('sea_surf'); }   // the waves: only near a shore, one crash a lap

/* ---------- FOOTPRINTS on sand and dirt (his note: "add foot prints to the dirt and the sand"): index.html's snow prints (FOOT_PAT, one a footfall)
   in the sand's own colours, fading out in three steps over SAND_LIFE ms, at most 300.
   window.sandPrints(people, test): people = the scene's people (as drawScene takes them); test(x, y) = 1 sand, 2 dirt, 0 / false none.
   Call it after the ground is drawn and before drawScene. A print is kept for the place it was made in (WL.me.loc). ---------- */
const SAND_COL = {1: {d: '#9c6a38', m: '#bf8b52', l: '#fff0c4'}, 2: {d: '#5a3a1f', m: '#77502f', l: '#c79a62'}}, SANDI = {}, SANDF = [], SANDK = new Map(), SAND_LIFE = 7000;
function sandImg(k, dir, side) { const key = k + dir + side; if (SANDI[key]) return SANDI[key]; const C = SAND_COL[k] || SAND_COL[1], H = FOOT_PAT.length, W = FOOT_PAT[0].length;
  const rot = dir === 'front' ? 2 : dir === 'right' ? 1 : dir === 'left' ? 3 : 0, cw = rot % 2 ? H : W, ch = rot % 2 ? W : H, c = mk(cw, ch), x = c.getContext('2d');
  for (let y = 0; y < H; y++) for (let i = 0; i < W; i++) { const q = FOOT_PAT[y][side > 0 ? W - 1 - i : i]; if (q === '.') continue; x.fillStyle = C[q];
    const [a, b] = rot === 0 ? [i, y] : rot === 1 ? [H - 1 - y, i] : rot === 2 ? [W - 1 - i, H - 1 - y] : [y, W - 1 - i]; x.fillRect(a, b, 1, 1); }
  return SANDI[key] = c; }
window.sandPrints = function sandPrints(people, test) {
  const now = performance.now(), loc = WL.me ? WL.me.loc : null;
  for (const p of people) { if (!p || !p.walk || p.pose || (p.alpha ?? 1) < .4 || p.seaW || (typeof FLY !== 'undefined' && FLY[p.name]) || (STACK[p.name] && !STACK[p.name].walk)) continue;
    const fl = footLand(p); if (fl !== null) { if (!fl) continue; let k = 0; try { k = +test(Math.round(fl.x), Math.round(fl.y)) || 0; } catch (e) {} if (k) SANDF.push({x: fl.x, y: fl.y, a: window.W3D && W3D.on ? fl.a : undefined, dir: p.dir || 'front', side: fl.side, t: now, k: k === 2 ? 2 : 1, loc}); continue; }   // the real foot (index.html, footLand)
    const key = p.e || p.name + (p.phase || ''), set = SP[p.name], cyc = set && set.poses && set.poses.walk_front_0 ? 380 : 150, st = Math.floor(((p.t ?? now) + (p.phase || 0)) / cyc);
    const L = SANDK.get(key), x = Math.round(p.x), y = Math.round(p.y); if (L && L.st === st) continue; SANDK.set(key, {st, x: p.x, y: p.y}); if (!L) continue;
    const gx = p.x - L.x, gy = p.y - L.y, gd = Math.hypot(gx, gy); if (window.W3D && W3D.on && (gd < 2 || gd > 60)) continue;
    let k = 0; try { k = +test(x, y) || 0; } catch (e) {} if (!k) continue; const up = p.dir === 'front' || p.dir === 'back', side = st % 2 ? 1 : -1;
    SANDF.push(window.W3D && W3D.on ? {x: p.x - gy / gd * side * 2.6, y: p.y + gx / gd * side * 2.6, a: Math.atan2(gy, gx), dir: p.dir, side, t: now, k: k === 2 ? 2 : 1, loc} : {x: x + (up ? side * 2 : 0), y: y + (up ? 0 : side * 2), dir: p.dir || 'front', side, t: now, k: k === 2 ? 2 : 1, loc}); }
  while (SANDF.length && now - SANDF[0].t > SAND_LIFE) SANDF.shift(); if (SANDF.length > 300) SANDF.splice(0, SANDF.length - 300);
  const d3 = window.W3D && W3D.on; for (const f of SANDF) { if (f.loc !== loc) continue; if (d3) { if (f.h3 === undefined) f.h3 = W3D.hid(f.x, f.y); if (f.h3) continue; W3D.at(f.x, f.y); } const sx = X(f.x), sy = Y(f.y); if (sx < -6 || sy < -6 || sx > cam.lw + 6 || sy > cam.lh + 6) continue;
    if (d3 && f.a !== undefined) { const u = (now - f.t) / SAND_LIFE; W3D.print(sx, sy, f.a, f.side, f.k, u < .5 ? 1 : Math.ceil((1 - u) * 10) / 5); continue; }
    const im = sandImg(f.k, f.dir, f.side), a = 1 - (now - f.t) / SAND_LIFE; lx.globalAlpha = a > .66 ? .9 : a > .33 ? .6 : .3; lx.drawImage(im, sx - (im.width >> 1), sy - (im.height >> 1)); }
  lx.globalAlpha = 1; };

/* ---------- THE SHORES LAP ----------
   Each frame of the cycle says what is drawn: on the WATER side (shallows, by how far they are from the shore: w for a sandy shore, r for rocks, a
   jetty or anything else), on the SAND (by how far in it is: s), and o = which ring of the open water just outside the shallows gets the pale line.
   W foam | L foam, half of it | l lace, a third | S the shallows' own colour (the sea up on the sand) | D wet sand | d wet sand, half | O the pale line */
const SEA_LAP = [
  {ms: 380, w: {5: 'W', 6: 'L'}, r: {5: 'W', 6: 'L'}, s: {}, o: 1},                       // out, gathering
  {ms: 220, w: {3: 'W', 4: 'L'}, r: {3: 'W', 4: 'L'}, s: {}, o: 1},
  {ms: 200, w: {1: 'W', 2: 'L'}, r: {1: 'W', 2: 'L'}, s: {}, o: 2},                       // at the shore
  {ms: 220, w: {1: 'L'}, r: {1: 'W', 2: 'W', 3: 'L'}, s: {1: 'S', 2: 'S', 3: 'W', 4: 'L'}, o: 2},   // up the sand; on rocks it breaks white
  {ms: 340, w: {}, r: {1: 'W', 2: 'L'}, s: {1: 'S', 2: 'S', 3: 'S', 4: 'S', 5: 'W', 6: 'L'}, o: 3},   // as far as it comes
  {ms: 260, w: {1: 'W'}, r: {1: 'L'}, s: {1: 'D', 2: 'D', 3: 'D', 4: 'D', 5: 'l', 6: 'l'}, o: 3},   // gone back: wet sand, a lace of foam left on it
  {ms: 300, w: {2: 'W', 3: 'L'}, r: {2: 'W'}, s: {1: 'D', 2: 'D', 3: 'd', 4: 'd', 5: 'l'}, o: 0},
  {ms: 320, w: {4: 'W', 5: 'L'}, r: {4: 'L'}, s: {1: 'd', 2: 'd'}, o: 0}];
const SEA_LAPMS = SEA_LAP.reduce((a, q) => a + q.ms, 0);
function seaLapK(t) { let u = t % SEA_LAPMS; for (let k = 0; k < SEA_LAP.length; k++) { u -= SEA_LAP[k].ms; if (u < 0) return k; } return 0; }
function seaBfs(w, h, seed, into, maxD) {   // how far (4 ways, up to maxD) every pixel you may go into is from a seed, and which seed
  const n = w * h, d = new Uint8Array(n).fill(255), src = new Int32Array(n), q = new Int32Array(n); let a = 0, b = 0;
  for (let i = 0; i < n; i++) if (seed[i]) { d[i] = 0; src[i] = i; q[b++] = i; }
  while (a < b) { const i = q[a++], nd = d[i] + 1; if (nd > maxD) continue; const x = i % w;
    if (x > 0 && d[i - 1] === 255 && into[i - 1]) { d[i - 1] = nd; src[i - 1] = src[i]; q[b++] = i - 1; }
    if (x < w - 1 && d[i + 1] === 255 && into[i + 1]) { d[i + 1] = nd; src[i + 1] = src[i]; q[b++] = i + 1; }
    if (i >= w && d[i - w] === 255 && into[i - w]) { d[i - w] = nd; src[i - w] = src[i]; q[b++] = i - w; }
    if (i + w < n && d[i + w] === 255 && into[i + w]) { d[i + w] = nd; src[i + w] = src[i]; q[b++] = i + w; } }
  return {d, src}; }
function seaShoreStep(I, A) {
  const r = OC.reg.find(q => q.id === I.id);
  if (!A.sh) { if (!r || !r.px || r.shalOf !== r.solid || r.w * r.h > 480000) { if (!r || r.shalOf === r.solid || r.w * r.h > 480000) A.lapDone = true; return; }   // (a very big island: no lapping pictures, they would be too big to keep)
    const w = r.w, h = r.h, n = w * h, P = r.px, S = r.solid, op = new Uint8Array(n), wet = new Uint8Array(n), notL = new Uint8Array(n), clear = new Uint8Array(n);
    for (let i = 0; i < n; i++) { const o = P[i * 4 + 3] >= 128; op[i] = o ? 1 : 0; wet[i] = o && !S[i] ? 1 : 0; notL[i] = S[i] ? 0 : 1; clear[i] = o ? 0 : 1; }
    const Wd = seaBfs(w, h, S, wet, 6), Id = seaBfs(w, h, notL, S, 6), Od = seaBfs(w, h, op, clear, 3); let cr = 0, cg = 0, cb = 0, cn = 0;
    for (let i = 0; i < n; i++) if ((Wd.d[i] === 2 || Wd.d[i] === 3) && r.gt[Wd.src[i]] === 1) { cr += P[i * 4]; cg += P[i * 4 + 1]; cb += P[i * 4 + 2]; cn++; }
    A.sh = {w, h, P, S, op, gt: r.gt, dW: Wd.d, src: Wd.src, dI: Id.d, dO: Od.d, col: cn ? [cr / cn | 0, cg / cn | 0, cb / cn | 0] : [140, 222, 204]}; A.lap = []; return; }
  const Z = A.sh, R = SEA_LAP[A.lap.length], w = Z.w, h = Z.h, c = mk(w, h), x = c.getContext('2d'), id = x.createImageData(w, h), o = id.data, P = Z.P, S = Z.col;
  for (let i = 0, n = w * h; i < n; i++) { let ch;
    if (Z.S[i]) { if (Z.gt[i] !== 1 || Z.dI[i] === 255) continue; ch = R.s[Z.dI[i]]; }
    else if (Z.op[i]) { const d = Z.dW[i]; if (d === 255) continue; ch = (Z.gt[Z.src[i]] === 1 ? R.w : R.r)[d]; }
    else { if (!R.o || Z.dO[i] !== R.o) continue; ch = 'O'; }
    if (!ch) continue; const px = i % w, py = (i / w) | 0, hs = ((px * 73) ^ (py * 151) ^ (px * py * 7)) & 7; let col;
    if (ch === 'W') col = [242, 253, 255]; else if (ch === 'L') { if (hs >= 4) continue; col = [200, 242, 238]; } else if (ch === 'l') { if (hs >= 3) continue; col = [236, 250, 250]; }
    else if (ch === 'S') col = S; else if (ch === 'O') { if (hs >= 4) continue; col = [150, 220, 224]; }
    else { if (ch === 'd' && (px + py) & 1) continue; col = [P[i * 4] * .82 | 0, P[i * 4 + 1] * .82 | 0, P[i * 4 + 2] * .82 | 0]; }
    o[i * 4] = col[0]; o[i * 4 + 1] = col[1]; o[i * 4 + 2] = col[2]; o[i * 4 + 3] = 255; }
  x.putImageData(id, 0, 0); A.lap.push(c); if (A.lap.length === SEA_LAP.length) { A.lapDone = true; A.sh = null; if (r) r.px = null; } }
function seaShoreDraw(I, A, t) { if (A.lap && A.lap.length === SEA_LAP.length) lx.drawImage(A.lap[seaLapK(t)], I.x - cam.x, I.y - cam.y); }

/* ---------- THE DEPTH: how far every 4 x 4 block of the sea is from the nearest island (OC.dep, in blocks), and the picture made from it ---------- */
const SEA_DEPC = {'-3': [2, 9, 34, 112], '-2': [4, 14, 46, 78], '-1': [4, 14, 46, 40], 1: [70, 146, 210, 30], 2: [66, 178, 206, 62], 3: [96, 206, 210, 100]};   // deep, deeper | a lighter patch | teal, paler teal
function seaDepthEnsure() { if (!OC.J || sea3()) return; if (OC.depS && OC.depS.length === OC.reg.length && OC.depS.every((s, i) => s === OC.reg[i].solid)) return; OC.depS = OC.reg.map(r => r.solid); seaDepthBuild(); }
function seaDepthBuild() {
  /* (2 Dec, QA: "no harsh cut outs anywhere") two changes. 1. The distance is a ROUND one now (a 5-7-11 chamfer, two passes), not the old 8-way count:
     that made every contour a square, so the teal round a jetty or a straight shore stood out as a lit RECTANGLE with a ruler-straight edge in open water.
     2. The teal is measured from the WATER'S EDGE of each island (its painted shallows, once its picture is in: seaDepthShal), so the shallows' hard
     outline steps down into the deep in dithered teal everywhere, instead of meeting dark water on one line. Distances in fifths of a block. */
  const gw = SEA_W >> 2, gh = SEA_H >> 2, n = gw * gh, d = new Uint8Array(n).fill(255), E = new Float32Array(n).fill(1e7);
  for (const r of OC.reg) if (r.id !== 'ship') seaDepSeed(r, E, false);
  seaChamfer(E, 0, 0, gw, gh); for (let i = 0; i < n; i++) d[i] = Math.min(255, Math.round(E[i] / 5));
  const W = new Float32Array(n); for (let i = 0; i < n; i++) W[i] = Math.max(0, E[i] - 25);   // (where an island's shallows are not known yet: about 5 blocks out from its land)
  OC.dep = d; OC.depE = E; OC.depW = W; OC.depC = OC.depC || mk(gw, gh); seaDepthPaint(0, 0, gw, gh);
  for (const r of OC.reg) if (r.id !== 'ship' && r.shal && r.shalOf === r.solid) seaDepthShal(r); }
function seaDepSeed(r, A, wet) { const gw = SEA_W >> 2, gh = SEA_H >> 2;   // every block whose middle is this island's land (wet: or its shallows) is 0
  for (let gy = Math.max(0, r.y >> 2); gy <= Math.min(gh - 1, (r.y + r.h) >> 2); gy++) for (let gx = Math.max(0, r.x >> 2); gx <= Math.min(gw - 1, (r.x + r.w) >> 2); gx++) {
    const px = gx * 4 + 2 - r.x, py = gy * 4 + 2 - r.y; if (px < 0 || py < 0 || px >= r.w || py >= r.h) continue; const j = py * r.w + px; if (r.solid[j] || (wet && r.shal[j])) A[gy * gw + gx] = 0; } }
/* the two passes of the 5-7-11 chamfer, over a window only (what is outside it is read, never written). (2 Dec, the bigger sea: 1.3 million blocks) written out
   neighbour by neighbour, no little loop or array a block: about 4x quicker than it was, so the whole sea is still made in a blink when you set off */
function seaChamfer(A, x0, y0, x1, y1) { const gw = SEA_W >> 2, gh = SEA_H >> 2, g2 = gw * 2;
  for (let y = y0; y < y1; y++) { const u1 = y >= 1, u2 = y >= 2; for (let x = x0, i = y * gw + x0; x < x1; x++, i++) { let v = A[i]; if (!v) continue; let u; const l1 = x >= 1, l2 = x >= 2, r1 = x + 1 < gw, r2 = x + 2 < gw;
      if (l1) { u = A[i - 1] + 5; if (u < v) v = u; }
      if (u1) { u = A[i - gw] + 5; if (u < v) v = u; if (l1) { u = A[i - gw - 1] + 7; if (u < v) v = u; } if (r1) { u = A[i - gw + 1] + 7; if (u < v) v = u; } if (l2) { u = A[i - gw - 2] + 11; if (u < v) v = u; } if (r2) { u = A[i - gw + 2] + 11; if (u < v) v = u; } }
      if (u2) { if (l1) { u = A[i - g2 - 1] + 11; if (u < v) v = u; } if (r1) { u = A[i - g2 + 1] + 11; if (u < v) v = u; } }
      A[i] = v; } }
  for (let y = y1 - 1; y >= y0; y--) { const d1 = y + 1 < gh, d2 = y + 2 < gh; for (let x = x1 - 1, i = y * gw + x1 - 1; x >= x0; x--, i--) { let v = A[i]; if (!v) continue; let u; const l1 = x >= 1, l2 = x >= 2, r1 = x + 1 < gw, r2 = x + 2 < gw;
      if (r1) { u = A[i + 1] + 5; if (u < v) v = u; }
      if (d1) { u = A[i + gw] + 5; if (u < v) v = u; if (r1) { u = A[i + gw + 1] + 7; if (u < v) v = u; } if (l1) { u = A[i + gw - 1] + 7; if (u < v) v = u; } if (r2) { u = A[i + gw + 2] + 11; if (u < v) v = u; } if (l2) { u = A[i + gw - 2] + 11; if (u < v) v = u; } }
      if (d2) { if (r1) { u = A[i + g2 + 1] + 11; if (u < v) v = u; } if (l1) { u = A[i + g2 - 1] + 11; if (u < v) v = u; } }
      A[i] = v; } } }
// an island's picture is in (seaRead): its shallows become the teal's edge, in a window round it (a few ms, once; never the whole sea again)
function seaDepthShal(r) { if (!OC.depW || !r.shal) return; const gw = SEA_W >> 2, gh = SEA_H >> 2, M = 40, x0 = Math.max(0, (r.x >> 2) - M), y0 = Math.max(0, (r.y >> 2) - M),
    x1 = Math.min(gw, ((r.x + r.w) >> 2) + M + 1), y1 = Math.min(gh, ((r.y + r.h) >> 2) + M + 1);
  seaDepSeed(r, OC.depW, true); seaChamfer(OC.depW, x0, y0, x1, y1); seaDepthPaint(x0, y0, x1, y1); }
const seaHash = (x, y) => { let h = (x * 374761393 + y * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const seaNoise = (x, y, s) => { const sm = v => v * v * (3 - 2 * v), fx = x / s, fy = y / s, ix = Math.floor(fx), iy = Math.floor(fy), u = sm(fx - ix), v = sm(fy - iy);
  return (seaHash(ix, iy) * (1 - u) + seaHash(ix + 1, iy) * u) * (1 - v) + (seaHash(ix, iy + 1) * (1 - u) + seaHash(ix + 1, iy + 1) * u) * v; };
/* (2 Dec, the bigger sea) painting the depth is put off until that part of the sea is about to be seen: the picture is 64 x 64 block tiles, each painted the
   first frame it comes near the screen (well under a millisecond), never the whole sea at once. seaDepthPaint only marks the tiles; seaDepthTiles paints them. */
const SEA_DT = 64;
function seaDepthPaint(x0, y0, x1, y1) { const gw = SEA_W >> 2, gh = SEA_H >> 2, tw = Math.ceil(gw / SEA_DT), th = Math.ceil(gh / SEA_DT); if (!OC.depT || OC.depT.length !== tw * th) OC.depT = new Uint8Array(tw * th);
  for (let ty = Math.floor(y0 / SEA_DT); ty <= Math.min(th - 1, Math.floor((y1 - 1) / SEA_DT)); ty++) for (let tx = Math.floor(x0 / SEA_DT); tx <= Math.min(tw - 1, Math.floor((x1 - 1) / SEA_DT)); tx++) OC.depT[ty * tw + tx] = 1; }
function seaDepthTiles(bx0, by0, bx1, by1) { const T = OC.depT; if (!T || !OC.depE) return; const gw = SEA_W >> 2, gh = SEA_H >> 2, tw = Math.ceil(gw / SEA_DT), th = Math.ceil(gh / SEA_DT);
  for (let ty = Math.max(0, Math.floor(by0 / SEA_DT) - 1); ty <= Math.min(th - 1, Math.floor(by1 / SEA_DT) + 1); ty++) for (let tx = Math.max(0, Math.floor(bx0 / SEA_DT) - 1); tx <= Math.min(tw - 1, Math.floor(bx1 / SEA_DT) + 1); tx++) {
    const i = ty * tw + tx; if (!T[i]) continue; T[i] = 0; seaDepthPaintNow(tx * SEA_DT, ty * SEA_DT, Math.min(gw, (tx + 1) * SEA_DT), Math.min(gh, (ty + 1) * SEA_DT)); } }
function seaDepthPaintNow(x0, y0, x1, y1) { const gw = SEA_W >> 2, E = OC.depE, W = OC.depW, w = x1 - x0, h = y1 - y0, x = OC.depC.getContext('2d'), id = x.createImageData(w, h), o = id.data;
  for (let y = y0; y < y1; y++) for (let X0 = x0; X0 < x1; X0++) { const i = y * gw + X0, k = ((y - y0) * w + X0 - x0) * 4, dd = Math.min(255, E[i] / 5), dw = Math.min(255, W[i] / 5),
      tl = clamp(1 - dw / 11, 0, 1), far = clamp((dd - 30) / 140, 0, .85),
      hz = clamp(1 - (dw + 1) / 22, 0, 1),   // (QA) near an island the teal steps down in a full ordered dither, a few blocks wide, and its edge wanders: never one hard line
      nz = (seaNoise(X0, y, 38) + seaNoise(X0 + 977, y + 431, 13) * .5) / 1.5, v = tl * 3.3 + (nz - .5) * 2.8 + (seaNoise(X0 + 311, y + 77, 4) - .5) * 1.1 * hz - far * 2.9,
      L = clamp(Math.floor(v + .5 + (SEA_BAY[(y & 3) * 4 + (X0 & 3)] / 16 - .47) * (.42 + .6 * hz)), -3, 3);   /* (2 Dec: darker the further out, one more step) */   // (out at sea: dithered only where one depth meets the next: solid patches, ragged edges)
    const C = SEA_DEPC[L]; if (C) { o[k] = C[0]; o[k + 1] = C[1]; o[k + 2] = C[2]; o[k + 3] = C[3]; } }
  x.putImageData(id, x0, y0); }
function seaDepthDraw(run) { const C = OC.depC; if (!C) return; const cx = run ? Math.round(clamp(2970 - cam.lw / 2, 0, SEA_W - cam.lw)) : cam.x;   // (the ride out: an open strip of sea with no island near it, x 2440 - 3500 (2 Dec, the bigger sea), streams past)
  const gw = C.width, gh = C.height, sx = Math.floor(cx / 4), ox = sx * 4 - cx, sw = Math.min(gw - sx, Math.ceil((cam.lw - ox) / 4) + 1); if (sw <= 0) return;
  let yy = cam.y - Math.round(run || 0); yy = ((yy % SEA_H) + SEA_H) % SEA_H; const sy = Math.floor(yy / 4), oy = sy * 4 - yy, need = Math.ceil((cam.lh - oy) / 4) + 1, h1 = Math.min(need, gh - sy);   // (the ride out: it streams past with the water)
  seaDepthTiles(sx, sy, sx + sw, sy + h1); if (h1 < need) seaDepthTiles(sx, 0, sx + sw, need - h1);   // (its tiles painted as they come near)
  lx.drawImage(C, sx, sy, sw, h1, ox, oy, sw * 4, h1 * 4); if (h1 < need) lx.drawImage(C, sx, 0, sw, need - h1, ox, oy + h1 * 4, sw * 4, (need - h1) * 4); }

// the lab: in your boat off Coconut Cay (or far out, a shark on its way), and over the side
function seaLabSwim(k) { const m = WL.me, B = OC.mine, far = k === 'shark'; OC.boat = B; OC.sail = true; OC.tgt = null; OC.auto = null;
  if (far) { B.x = SHIP_AT[0] + 430; B.y = SHIP_AT[1] + 260; } else { const I = OC.J.isles.cay; B.x = I.x + 330; B.y = I.y + 330; }
  B.a = -Math.PI / 2; B.v = 0; B.av = 0; m.x = B.x; m.y = B.y; OC.camOk = false; setTimeout(() => seaJump(), 350); if (far) setTimeout(() => { OC.deepT = SEA_SHARK.calm; OC.sharkNow = true; }, 1000); }

/* ================= THE LIVING SEA (2 Dec 2026, his note: "make the sea feel way more intense, it feels really boring and flat. maybe some depth, sound,
   cinematic music, wave animations, making the water look better. this needs to feel more real.") =================
   Everything here is chunky pixel art: solid colours, ordered-dither steps, nothing blurred. Every sprite is baked ONCE (seaFxEnsure); a frame only draws.
     SWELL     two tiles of dithered light and dark bands (OC.fx2.deep 512 px, .surf 256 px) slide across the sea WITH THE WIND (right and a little down
               the screen: the bands' 2:1 slope is what lets a square tile wrap with no seam). The deep one is slow and long, the surface chop quicker:
               a parallax. seaSwellH(x, y, t) is the same wave as a number, so boats, the ship and the whitecaps ride what you SEE.
     SURFACE   whitecaps that break on the crests, wind streaks, sun glints in clusters (fewer under cloud), now and then A BIG WAVE: a foaming crest
               line that rolls across the whole sea, lifts every boat it passes and slams your bow. All in OC.sp (capped), drawn only on the screen.
     WEATHER   one clock for everybody (Date.now): bright day <-> overcast (OC.wx.oc), a STORM CELL that drifts with the wind over the map, rougher
               near the fog wall and in a sea battle (naval.js: NV.hunter, or seaMusic('battle')). OC.R = how rough it is where you are (0 - 1, eased),
               OC.G = how grey. Rough: bigger swells, more whitecaps, spray over the bow, darker, rain, now and then distant lightning.
     SKY       cloud shadows drifting over everything, gulls crossing with their shadows.
     SOUND     the game's synth, through sfx() (mute respected): the rolling swell, a wind that rises and falls, hull creaks, rigging, gulls,
               the bow slam, rain, thunder. Louder and harsher with OC.R.
     MUSIC     TUNES.sea (sailing), TUNES.seaCalm (on foot / on the deck), TUNES.seaBattle: the game's own music() (it already fades one out while the
               next fades in). Pads, a drone and timpani ride on top through musTick (TUNES[..].sea = 1). window.seaMusic('sail' | 'calm' | 'battle' | null). */
const SWL = {v1: 12, v2: 21, T1: 512, T2: 256, D: [6, 27, 72], C2: [44, 106, 176], C3: [118, 170, 224]};
SWL.a = Math.atan2(1, 2); SWL.c = Math.cos(SWL.a); SWL.s = Math.sin(SWL.a);
// how high the sea is here and now (about -1 .. 1, more in a big wave and in rough water). lite: the long swell only (what a hull rides; the chop would make it jitter)
function seaSwellH(x, y, t, lite) { const s = t * .001; let h = .68 * Math.sin(TAU2 * (2 * (x - s * SWL.v1) + y) / SWL.T1) + (lite ? .1 : .32) * Math.sin(TAU2 * (2 * (x - s * SWL.v2) + y) / 128 + 1.1);
  const G = OC.big; if (G) { const u = x * SWL.c + y * SWL.s - G.u; if (Math.abs(u) < 80) h += Math.exp(-u * u / 500) * 1.6 * G.k; } return h * (1 + (OC.R || 0) * .35); }
const SEA_BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
function seaFxEnsure() { if (OC.fx2) return OC.fx2; const F = OC.fx2 = {};
  const band = (T, f, ph, deep) => { const c = mk(T, T), x = c.getContext('2d'), id = x.createImageData(T, T), o = id.data;
    const put = (i, C) => { o[i * 4] = C[0]; o[i * 4 + 1] = C[1]; o[i * 4 + 2] = C[2]; o[i * 4 + 3] = 255; };
    for (let y = 0; y < T; y++) for (let X0 = 0; X0 < T; X0++) { const i = y * T + X0, b = SEA_BAY[(y & 3) * 4 + (X0 & 3)] / 16,
        n = .05 * Math.sin(TAU2 * (5 * X0 - 3 * y) / T + 1) + .035 * Math.sin(TAU2 * (-4 * X0 + 7 * y) / T + 2) + .02 * Math.sin(TAU2 * (11 * X0 + 6 * y) / T),
        s = Math.sin(TAU2 * (f * (2 * X0 + y) / T + n) + ph);
      if (deep) { if (s > .94 && b < .19) put(i, SWL.C3); else if (s > .8 ? b < .5 : s > .55 ? b < .25 : s > .35 && b < .07) put(i, SWL.C2);
        else if (s < -.8 ? b < .5 : s < -.55 ? b < .25 : s < -.35 && b < .07) put(i, SWL.D); }
      else if (s > .78 && b < .25) put(i, SWL.C2); else if (s < -.78 && b < .19) put(i, SWL.D); }
    x.putImageData(id, 0, 0); return c; };
  F.deep = band(SWL.T1, 1, 0, true); F.surf = band(SWL.T2, 2, 1.1, false);
  const P = {W: '#f2fdff', w: '#c4e8f4', l: '#6fa8dc', y: '#fff1b8', p: '#4a88c8', q: '#86b8e6'};
  F.cap = [['.........', '.........', '....w....', '...lwl...'], ['.........', '....w....', '..lwWwl..', '.l.....l.'], ['....w....', '..wWWWw..', '.lwW.Wwl.', '..l...l..'],
    ['...w.w...', '.wW.W.Ww.', 'l.w...w.l', '.........'], ['..w...w..', '.l..w..l.', '.........', '.........'], ['.l.....l.', '....l....', '.........', '.........']].map(r => pxIcon(r, P));
  F.capB = [['.............', '.............', '......w......', '....lwWwl....', '.............'], ['.............', '.....www.....', '...lwWWWwl...', '.ll.......ll.', '.............'],
    ['.....wWw.....', '...wWWWWWw...', '.lwWW.W.WWwl.', 'l..l.....l..l', '.............'], ['...w.wWw.w...', '.wW.W.W.W.Ww.', 'w..w.....w..w', '.l.........l.', '.............'],
    ['..w..w.w..w..', '.l..w...w..l.', '.....l.l.....', '.............', '.............'], ['.l...l.l...l.', '.............', '.............', '.............', '.............']].map(r => pxIcon(r, P));
  const st = (from, to, hi) => { const r = Array.from({length: 7}, () => [...'..............']); for (let i = from; i <= to; i++) r[i >> 1][i] = hi && i > from + 1 && i < to - 1 ? 'q' : 'p'; return r.map(q => q.join('')); };   // a wind streak: a 2:1 stair, down the screen to the right (along the wind)
  F.streak = [st(5, 8), st(2, 11, 1), st(0, 13, 1), st(1, 12), st(4, 9)].map(r => pxIcon(r, P));
  F.glint = [['.....', '.....', '..y..', '.....', '.....'], ['.....', '..y..', '.yWy.', '..y..', '.....'], ['..y..', '..W..', 'yWWWy', '..W..', '..y..'], ['.....', '..W..', '.WyW.', '..W..', '.....'], ['.....', '.....', '..W..', '.....', '.....']].map(r => pxIcon(r, P));
  const blob = (w, h, seed) => { const c = mk(w, h), x = c.getContext('2d'); let r = seed; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647;
    const E = [], n = 5 + Math.floor(w / 40), ph = rnd() * 6;   /* (2 Dec, his note: "the shape of this cloud is very weird") a real cloud: a row of round puffs along a gently bending line,
       biggest in the middle and smaller at the ends, with little puffs round the edge so the outline is bumpy, like a cumulus seen from above */
    for (let i = 0; i < n; i++) { const t = i / (n - 1), r = h * (.15 + .15 * Math.sin(t * Math.PI)) * (.85 + rnd() * .3); E.push({x: w * (.14 + .72 * t), y: h * (.5 + Math.sin(t * Math.PI * 1.2 + ph) * .07), rx: r * 1.12, ry: r}); }
    for (let k = 0, m = E.length; k < m + 4; k++) { const p = E[1 + Math.floor(rnd() * (m - 2))], a = rnd() * Math.PI * 2, rr = p.ry * (.42 + rnd() * .2); E.push({x: p.x + Math.cos(a) * p.rx * .78, y: p.y + Math.sin(a) * p.ry * .78, rx: rr * 1.1, ry: rr}); } x.fillStyle = '#04173a';
    const V = new Float32Array(w * h); for (const e of E) { const x0 = Math.max(0, Math.floor(e.x - e.rx)), x1 = Math.min(w - 1, Math.ceil(e.x + e.rx)), y0 = Math.max(0, Math.floor(e.y - e.ry)), y1 = Math.min(h - 1, Math.ceil(e.y + e.ry));   // only inside each puff's own box (the storm's patch is 920 x 480)
      for (let y = y0; y <= y1; y++) { const dy = (y - e.y) / e.ry, dy2 = dy * dy; for (let X0 = x0; X0 <= x1; X0++) { const dx = (X0 - e.x) / e.rx, q = dx * dx + dy2; if (q < 1) { const v = 1 - Math.sqrt(q), i = y * w + X0; if (v > V[i]) V[i] = v; } } } }
    const img = x.createImageData(w, h), d = img.data; for (let y = 0; y < h; y++) for (let X0 = 0; X0 < w; X0++) { const v = V[y * w + X0]; if (v > .16 || (v > .08 && (X0 + y) % 2 === 0) || (v > 0 && X0 % 2 === 0 && y % 2 === 0)) { const k = (y * w + X0) * 4; d[k] = 4; d[k + 1] = 23; d[k + 2] = 58; d[k + 3] = 255; } } x.putImageData(img, 0, 0);   // (2 Dec, his note: "why are the pixels so big?") the game's own 1 px, a two-step dither at the edge
    return c; };
  F.cloud = [blob(170, 96, 7), blob(230, 120, 31), blob(120, 74, 99)]; F.storm = blob(920, 480, 31);   // the storm's patch, made at its full size (it was the middle cloud blown up 4x: 8 px blocks)
  F.gullSh = pxIcon(['K.....K', '.KK.KK.'], {K: '#04173a'});
  return F; }
// the sea's two swell layers, under the depth (so the shallows round the islands calm them)
function seaSwellDraw(t, run) { const F = seaFxEnsure(), R = OC.R || 0, s = t * .001, oy = Math.round(run || 0);
  const lay = (im, T, o, a) => { lx.globalAlpha = a; const ox = ((Math.round(o) % T) + T) % T, oyy = ((oy % T) + T) % T;
    for (let ty = Math.floor((cam.y - oyy) / T) * T + oyy; ty < cam.y + cam.lh; ty += T) for (let tx = Math.floor((cam.x - ox) / T) * T + ox; tx < cam.x + cam.lw; tx += T) lx.drawImage(im, tx - cam.x, ty - cam.y); };
  lay(F.deep, SWL.T1, s * SWL.v1, .82 + R * .18); lay(F.surf, SWL.T2, s * SWL.v2, .4 + R * .45); lx.globalAlpha = 1; }

/* ---------- the weather: one clock for every phone ---------- */
function seaWeather(m, dt) { const T = Date.now() / 1000, W = OC.wx || (OC.wx = {});
  W.oc = clamp(Math.sin(T / 410) * .75 + Math.sin(T / 1130 + 2) * .45 - .2, 0, .8);                 // overcast
  W.sx = ((T * 5) % (SEA_W + 1800)) - 900; W.sy = SEA_H * (.5 + .32 * Math.sin(T / 760));             // the storm cell, drifting with the wind
  const B = OC.boat, px = OC.sail ? B.x : m.x, py = OC.sail ? B.y : m.y, edge = Math.min(px, py, SEA_W - px, SEA_H - py);
  const eK = clamp(1 - (edge - SEA_NUDGE + 60) / 360, 0, 1), sK = clamp(1 - (Math.hypot(px - W.sx, (py - W.sy) * 1.3) - 260) / 380, 0, 1);
  let bat = OC.musForce === 'battle' ? .8 : 0; try { if (typeof NV !== 'undefined' && NV && NV.hunter) bat = .8; } catch (e) {}
  const want = OC.rLab != null ? OC.rLab : Math.max(eK * .95, sK, bat, .15 + W.oc * .25); /* (never glassy out here) */ if (OC.R == null) OC.R = want; OC.R += (want - OC.R) * Math.min(1, dt * .6);
  OC.G = Math.max(W.oc * .7, OC.R * .9); }

/* ---------- on the water: whitecaps, streaks, glints, the big wave ---------- */
function seaLive(dt, t, cut) {
  const F = seaFxEnsure(), L = OC.sp || (OC.sp = []), R = OC.R || 0, sun = 1 - (OC.G || 0), area = cam.lw * cam.lh / 58000, vy0 = cut ? cut.u : 0, cap = Math.round(34 + R * 56);
  const pick = test => { for (let k = 0; k < 4; k++) { const x = cam.x + Math.random() * cam.lw, y = cam.y + Math.random() * cam.lh; if (seaDepAt(x, y) > 5 && test(x, y)) return [x, y]; } return null; };
  const acc = (k, rate) => { OC['a' + k] = (OC['a' + k] || 0) + rate * area * dt; let n = 0; while (OC['a' + k] >= 1) { OC['a' + k]--; n++; } return n; };
  for (let n = acc('c', 5 + R * 26); n-- > 0 && L.length < cap;) { const p = pick((x, y) => seaSwellH(x, y, t) > .6 - R * .3); if (!p) continue; const big = R > .35 && Math.random() < R * .6;
    L.push({k: big ? 'capB' : 'cap', x: p[0], y: p[1], t: 0, l: .8 + Math.random() * .6 + (big ? .3 : 0), vx: SWL.c * 14, vy: SWL.s * 14 + vy0}); }
  for (let n = acc('s', 1 + R * 3.5); n-- > 0 && L.length < cap;) { const p = pick(() => true); if (p) L.push({k: 'streak', x: p[0], y: p[1], t: 0, l: 1.6 + Math.random(), vx: SWL.c * 30, vy: SWL.s * 30 + vy0}); }
  for (let n = acc('g', 2.4 * sun * sun); n-- > 0 && L.length < cap;) { const p = pick((x, y) => { const h = seaSwellH(x, y, t); return h > .15 && h < .75; }); if (!p) continue;
    const m = 2 + (Math.random() * 3 | 0); for (let i = 0; i < m; i++) L.push({k: 'glint', x: p[0] + (Math.random() - .5) * 16, y: p[1] + (Math.random() - .5) * 8, t: -i * (.08 + Math.random() * .12), l: .45 + Math.random() * .3, vx: SWL.c * 6, vy: SWL.s * 6 + vy0}); }
  for (let i = L.length - 1; i >= 0; i--) { const p = L[i]; p.t += dt; if (p.t >= p.l) { L[i] = L[L.length - 1]; L.pop(); continue; } p.x += p.vx * dt; p.y += p.vy * dt; if (p.t < 0) continue;
    const fr = F[p.k], im = fr[Math.min(fr.length - 1, Math.floor(p.t / p.l * fr.length))], sx = X(p.x) - (im.width >> 1), sy = Y(p.y) - (im.height >> 1);
    if (sx < -16 || sy < -16 || sx > cam.lw || sy > cam.lh) continue; lx.drawImage(im, sx, sy); }
  // THE BIG WAVE: every minute or so (every 15 - 30 s when it is rough) a crest rolls across the whole sea with the wind
  if (cut) return; OC.bigT = (OC.bigT == null ? 18 : OC.bigT) - dt;
  if (!OC.big && OC.bigT <= 0) { const u0 = (cam.x + cam.lw / 2) * SWL.c + (cam.y + cam.lh / 2) * SWL.s; OC.big = {u: u0 - 300, u0, k: 0, v: 36 + R * 14}; OC.bigT = R > .4 ? 15 + Math.random() * 15 : 45 + Math.random() * 35; }
  const G = OC.big; if (!G) return; G.u += G.v * dt; G.k = Math.min(1, G.k + dt * .6); if (G.u > G.u0 + 520) G.k -= dt * 1.4; if (G.k <= 0 && G.u > G.u0) { OC.big = null; return; }
  const c = SWL.c, s = SWL.s, a = Math.max(0, Math.min(1, G.k)); lx.globalAlpha = a;
  const tt = t * .001, C2 = 'rgb(' + SWL.C2 + ')', C3 = 'rgb(' + SWL.C3 + ')', Dk = 'rgb(' + SWL.D + ')';
  for (let sx = 0; sx < cam.lw; sx++) { const wx = cam.x + sx, wob = Math.round(3 * Math.sin(wx * .045 + tt * 1.3) + 1.6 * Math.sin(wx * .17 - tt * 2.1)), cy = Math.round((G.u - wx * c) / s) - cam.y + wob;   // its crest at this column (the line runs steeply, 2 down for 1 across), wobbling
    if (cy < -20 || cy > cam.lh + 20) continue; const hs = ((wx * 73) ^ ((wx * 151) >> 3) ^ (wx * wx * 7)) & 15, th = 1 + ((Math.sin(wx * .11 + tt * 3) + 1) * 1.6 | 0);
    lx.globalAlpha = a * .55; lx.fillStyle = C2; lx.fillRect(sx, cy - 15, 1, 11); lx.globalAlpha = a * .6; lx.fillStyle = Dk; lx.fillRect(sx, cy + 2, 1, 8);   // the back of it, lit; the trough in front, dark
    lx.globalAlpha = a; lx.fillStyle = C3; lx.fillRect(sx, cy - 4, 1, 3); lx.fillStyle = '#f2fdff'; if (hs > 2) lx.fillRect(sx, cy - 1 - (th >> 1), 1, th);   // the face, and the foam breaking on it
    if (hs < 3) lx.fillRect(sx, cy - 7 - hs * 3, 1, 1); if (hs === 15) lx.fillRect(sx, cy + 2, 1, 1); }   // (lace left behind it, a fleck ahead)
  lx.globalAlpha = 1;
  if (Math.random() < dt * 14 * a && L.length < cap + 10) { const wx = cam.x + Math.random() * cam.lw; L.push({k: 'capB', x: wx, y: (G.u - wx * c) / s - 1, t: 0, l: .7, vx: c * G.v, vy: s * G.v}); }   // foam torn off its crest
}
// your bow meets a crest (rough water) or the big wave: a slam, spray over the bow, a jolt
function seaSlam(dt, t) { if (!OC.sail || OC.cut) return; const B = OC.boat, V = ves(B), c = Math.cos(B.a), s = Math.sin(B.a), R = OC.R || 0, bx = B.x + c * V.bow, by = B.y + s * V.bow * SEA_LSQ;
  const h = seaSwellH(bx, by, t), h0 = OC.slamH == null ? h : OC.slamH; OC.slamH = h; OC.slamCd = (OC.slamCd || 0) - dt;
  const G = OC.big, d = G ? B.x * SWL.c + B.y * SWL.s - G.u : null, gHit = G && G.k > .5 && OC.bigD != null && OC.bigD > 0 && d <= 0; OC.bigD = d;   // (the crest just went under the boat)
  const crest = R > .3 && Math.abs(B.v) > 45 && h0 < .5 && h >= .5 && Math.random() < R * 1.2;
  if ((gHit || crest) && OC.slamCd <= 0) { OC.slamCd = gHit ? 1.6 : 1.1; sfx('sea_slam'); OC.kick = gHit ? 3 : 1.6;
    for (let i = 0; i < (gHit ? 3 : 2); i++) seaStamp('ring', bx + (Math.random() - .5) * 8, by + (Math.random() - .5) * 5, c * 10, s * 6, .5 + Math.random() * .2, Math.random() * .1); } }

/* ---------- over everything: cloud shadows, the storm's gloom, gulls, rain ---------- */
const SEA_CLOUDS = Array.from({length: 9}, (_, i) => ({x: (i * 1373 + 211) % (SEA_W + 600), y: (i * 811 + 97) % (SEA_H + 400), k: i % 3, f: .8 + (i % 4) * .15}));
function seaSky(dt, t, cut) { const F = seaFxEnsure(), T = Date.now() / 1000, R = OC.R || 0, G = OC.G || 0, W = OC.wx || {};
  lx.imageSmoothingEnabled = false;
  if (W.sx != null) { const im = F.storm, w = im.width, h = im.height, x = W.sx - w / 2 - cam.x, y = W.sy - h / 2 - cam.y;   // the storm: a vast dark patch (4x: chunkier blocks still)
    if (x < cam.lw && y < cam.lh && x + w > 0 && y + h > 0) { lx.globalAlpha = .26; lx.drawImage(im, Math.round(x), Math.round(y), w, h); } }
  lx.globalAlpha = .12 + G * .12;
  for (const q of SEA_CLOUDS) { const im = F.cloud[q.k], x = ((q.x + T * 9 * q.f) % (SEA_W + 600)) - 300 - cam.x, y = ((q.y + T * 4.5 * q.f) % (SEA_H + 400)) - 200 - cam.y; if (x < cam.lw && y < cam.lh && x + im.width > 0 && y + im.height > 0) lx.drawImage(im, Math.round(x), Math.round(y)); }
  lx.globalAlpha = 1;
  // gulls, now and then (not in a storm)
  const Bd = OC.birds || (OC.birds = []); OC.birdT = (OC.birdT == null ? 6 : OC.birdT) - dt;
  if (OC.birdT <= 0 && !cut) { OC.birdT = 14 + Math.random() * 22; if (R < .6 && Bd.length < 6) { const dir = Math.random() < .5 ? 1 : -1, n = 1 + (Math.random() * 3.2 | 0), y0 = cam.y + cam.lh * (.15 + Math.random() * .6), v = 30 + Math.random() * 12;
      for (let i = 0; i < n; i++) Bd.push({x: cam.x + (dir > 0 ? -20 - i * 14 : cam.lw + 20 + i * 14), y: y0 + (i % 2 ? 8 : -4) * Math.ceil(i / 2), v: v * dir, ph: Math.random() * 6, t: 0});
      if (Math.random() < .75) sfx('sea_gull'); } }
  for (let i = Bd.length - 1; i >= 0; i--) { const g = Bd[i]; g.t += dt; g.x += g.v * dt; const sx = X(g.x), sy = Y(g.y + Math.sin(g.t * 1.6 + g.ph) * 3);
    if (sx < -80 || sx > cam.lw + 80 || g.t > 30) { Bd.splice(i, 1); continue; } const im = SEA_GULL[Math.floor(t / 210 + g.ph) % 2], fl = g.v < 0;
    lx.globalAlpha = .3; lx.drawImage(F.gullSh, sx + 6, sy + 16); lx.globalAlpha = 1; if (fl) { lx.save(); lx.translate(sx * 2 + im.width, 0); lx.scale(-1, 1); lx.drawImage(im, sx, sy); lx.restore(); } else lx.drawImage(im, sx, sy); }
  // rain: only where it is rough
  const Rn = OC.rain || (OC.rain = []), want = R > .5 ? Math.round((R - .5) / .5 * 90) : 0;
  while (Rn.length < want) Rn.push({x: Math.random() * cam.lw, y: Math.random() * cam.lh, v: 230 + Math.random() * 90}); if (Rn.length > want) Rn.length = want;
  if (Rn.length) { lx.fillStyle = '#a8c4e0'; lx.globalAlpha = .75;
    for (const d of Rn) { d.y += d.v * dt; d.x += 55 * dt; if (d.y > cam.lh) { d.y -= cam.lh + 4; d.x = Math.random() * cam.lw; } if (d.x > cam.lw) d.x -= cam.lw; const x = Math.round(d.x), y = Math.round(d.y); lx.fillRect(x, y, 1, 2); lx.fillRect(x + 1, y + 2, 1, 2); }
    lx.fillStyle = '#d6e8f6'; for (let i = 0; i < Rn.length / 12; i++) { const x = Math.random() * cam.lw | 0, y = Math.random() * cam.lh | 0; lx.fillRect(x - 1, y, 1, 1); lx.fillRect(x + 1, y, 1, 1); }   // drops landing
    lx.globalAlpha = 1; } }
// the grade over the whole picture: warm on a bright day, grey and dark when it is rough; and the lightning
function seaGrade(dt) { const G = OC.G || 0, R = OC.R || 0;
  /* (23 Dec) the warm tint and the grey over it, worked out as ONE see-through colour and laid on once (two whole screens of paint before) */
  { const w = .05 * (1 - G), g = G > .02 ? G * .3 : 0, a = g + w * (1 - g), m = (p, q) => Math.round((q * g + p * w * (1 - g)) / (a || 1)); if (a > .001) { lx.fillStyle = `rgba(${m(255, 22)},${m(236, 34)},${m(190, 58)},${a.toFixed(3)})`; lx.fillRect(0, 0, cam.lw, cam.lh); } }
  if (R > .7 && !OC.cut && Math.random() < dt * .1 * (R - .65) / .35) { OC.flash = .22; setTimeout(() => sfx('sea_thunder'), 500 + Math.random() * 1600); }
  if (OC.flash > 0) { OC.flash -= dt; const f = OC.flash; lx.fillStyle = f > .16 || (f > .06 && f < .1) ? 'rgba(235,242,255,.26)' : 'rgba(235,242,255,.1)'; lx.fillRect(0, 0, cam.lw, cam.lh); } }

/* ---------- the sounds of it (the game's synth; sfx() keeps the mute) ---------- */
SFX.sea_wind = () => { const R = OC.R || 0, g = .7 + Math.random() * .7; seaHiss(14, {vol: (.016 + R * .03) * g, lp: 360 + R * 260, att: 4}); seaHiss(14, {vol: (.006 + R * .012) * g, bp: 900 + R * 500, at: 2, att: 5});
  if (R > .35) seaHiss(9, {vol: .004 + R * .01, bp: 1700 + R * 700, at: 3, att: 3.5}); };   // (2 Dec) rises and falls (g), howls in rough water
SFX.sea_swell = () => { const R = OC.R || 0; seaHiss(7, {vol: .022 + R * .05, lp: 190 + R * 120, att: 2.8}); seaHiss(4, {vol: .008 + R * .02, lp: 650, at: 2.4, att: 1.2}); };
SFX.sea_creak = () => { const f = 210 + Math.random() * 120, n = 6 + (Math.random() * 6 | 0); let at = 0; for (let i = 0; i < n; i++) { tone(f + i * (Math.random() < .5 ? 6 : -4), .016, {type: 'square', vol: .011, at}); at += .026 + Math.random() * .012; }
  tone(95 + Math.random() * 30, .4, {type: 'triangle', vol: .02, to: 80, at: .02}); };
SFX.sea_rig = () => { const f = 1500 + Math.random() * 500; tone(f, .5, {type: 'sine', vol: .007, to: f * .96}); tone(f * 1.5, .35, {type: 'sine', vol: .004, to: f * 1.42, at: .08}); };
SFX.sea_gull = () => { const f = 1350 + Math.random() * 300; tone(f, .14, {type: 'triangle', vol: .03, to: f * .7}); tone(f * 1.1, .2, {type: 'triangle', vol: .026, to: f * .62, at: .18}); tone(f * 1.05, .12, {type: 'triangle', vol: .02, to: f * .75, at: .45}); };
SFX.sea_slam = () => { hiss(.45, {vol: .1, lp: 1700, att: .01}); seaHiss(.9, {vol: .04, hp: 2600, at: .06, att: .08}); tone(62, .22, {type: 'triangle', vol: .12, to: 40}); };
SFX.sea_rain = () => { const R = OC.R || 0; seaHiss(8, {vol: .006 + R * .02, hp: 3800, att: 2}); seaHiss(8, {vol: .004 + R * .012, bp: 1200, att: 2.5}); };
SFX.sea_thunder = () => { seaHiss(4, {vol: .14, lp: 140, att: .12}); seaHiss(1.4, {vol: .05, lp: 520, att: .04}); tone(44, 2.2, {type: 'triangle', vol: .06, to: 30}); };
function seaAmb(m, dt) { const R = OC.R || 0, onVes = OC.sail || (!OC.sail && seaOnShip(m)), T = OC.at2 || (OC.at2 = {sw: 1, cr: 3, rg: 6, rn: 0});
  if ((T.sw -= dt) <= 0) { T.sw = 5 + Math.random() * 2.5; sfx('sea_swell'); }
  if (onVes && (T.cr -= dt * (1 + R * 1.5)) <= 0) { T.cr = 4 + Math.random() * 5; sfx('sea_creak'); }
  if (OC.sail && (T.rg -= dt * (1 + R)) <= 0) { T.rg = 8 + Math.random() * 7; sfx('sea_rig'); }
  if (R > .5 && (T.rn -= dt) <= 0) { T.rn = 6; sfx('sea_rain'); } }

/* ---------- the music ---------- */
const SEA_PADS = [['D3', 'A3', 'F4'], ['Bb2', 'F3', 'D4'], ['F3', 'C4', 'A4'], ['C3', 'G3', 'E4'], ['D3', 'A3', 'F4'], ['Bb2', 'F3', 'D4'], ['G2', 'D3', 'Bb3'], ['A2', 'E3', 'C#4']];
TUNES.sea = {sea: 1, bpm: 76, step: .5, vol: .36, leadType: 'triangle',   /* sailing: slow, sweeping, a melody that climbs; strings, a drone, a timpani every other bar */
  lead: SEQ('A4 - - - D5 - E5 -  F5 - - - - - D5 -  C5 - - - F5 - G5 -  A5 - - - G5 - E5 -  D5 - - - A5 - - -  Bb5 - A5 - G5 - F5 -  G5 - - - D5 - Bb5 -  A5 - - - - - - -'),
  bass: SEQ('D2 - - - A2 - - -  Bb1 - - - F2 - - -  F2 - - - C3 - - -  C2 - - - G2 - - -  D2 - - - A2 - - -  Bb1 - - - F2 - - -  G1 - - - D2 - - -  A1 - - - E2 - - -'),
  drum: SEQ('- - - - - - - -  - - - - - - h -'), padEvery: 8, pad: SEA_PADS, drone: 'D2',
  perc: SEQ('T - - - - - - -  - - - - - - - -  T - - - - - - -  - - - - - - - -  T - - - - - - -  - - - - - - - -  T - - - T - - -  T - T - c - - -')};
TUNES.seaCalm = {sea: 1, bpm: 60, step: .5, vol: .3, leadType: 'triangle',   /* on foot, on the deck: the same theme, far away */
  lead: SEQ('- - - - A4 - - -  D5 - - - - - - -  - - - - C5 - - -  F5 - - - E5 - - -  - - - - D5 - - -  A4 - - - - - - -  - - - - G4 - Bb4 -  A4 - - - - - - -'),
  bass: SEQ('D2 - - - - - - -  Bb1 - - - - - - -  F2 - - - - - - -  C2 - - - - - - -  D2 - - - - - - -  Bb1 - - - - - - -  G1 - - - - - - -  A1 - - - - - - -'),
  drum: SEQ('-'), padEvery: 8, pad: SEA_PADS, padVol: .8, drone: 'D2', perc: SEQ('-')};
TUNES.seaBattle = {sea: 1, bpm: 138, step: .5, vol: .32, leadType: 'square',   /* a fight at sea: driving bass, drums, toms */
  lead: SEQ('D5 - D5 F5 E5 - D5 -  A4 - - - - - - -  D5 - D5 F5 G5 - A5 -  F5 - E5 - D5 - - -  Bb5 - A5 - G5 - F5 -  E5 - F5 - G5 - - -  A5 - G5 F5 E5 - C#5 -  D5 - - - - - - -'),
  bass: SEQ('D2 D2 D3 D2 D2 D3 D2 C3  D2 D2 D3 D2 D2 D3 D2 C3  Bb1 Bb1 Bb2 Bb1 Bb1 Bb2 Bb1 A1  Bb1 Bb1 Bb2 Bb1 A1 A1 A2 A1'),
  drum: SEQ('k - h k s - h h  k - h k s - h s'), padEvery: 16, pad: [['D3', 'A3', 'D4'], ['Bb2', 'F3', 'D4'], ['G2', 'D3', 'Bb3'], ['A2', 'E3', 'C#4']], padVol: .7,
  perc: SEQ('T - - T - - T -  T - - T - T T T')};
const SEA_TUNES = new Set(['sea', 'seaCalm', 'seaBattle']);
function seaMusStep(T, i, t0, sd) { const c = SND.ctx, G = MUS.gain; if (!c || !G) return; const t = Math.max(c.currentTime + .01, t0);
  const v = (f, d, vol, type, lp, at) => { const os = c.createOscillator(), g = c.createGain(), a = Math.min(.9, d * .3), s = t + (at || 0); os.type = type; os.frequency.value = f; let n = os;
    if (lp) { const fl = c.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = lp; os.connect(fl); n = fl; }
    g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(vol, s + a); g.gain.setValueAtTime(vol, s + d - .2); g.gain.linearRampToValueAtTime(0, s + d + .5); n.connect(g); g.connect(G); os.start(s); os.stop(s + d + .6); };
  if (T.pad && i % T.padEvery === 0) { const ch = T.pad[Math.floor(i / T.padEvery) % T.pad.length], d = sd * T.padEvery, pv = T.padVol || 1;   // the strings: two triangles a note, a hair apart, and a soft saw under a low-pass
    for (const nn of ch) { const f = NOTE_HZ(nn); v(f * 1.003, d, .022 * pv, 'triangle'); v(f * .997, d, .022 * pv, 'triangle'); v(f, d, .011 * pv, 'sawtooth', 900); }
    if (T.drone) v(NOTE_HZ(T.drone), d, .06, 'sine'); }
  const P = T.perc && T.perc[i % T.perc.length];
  if (P === 'T') { const os = c.createOscillator(), g = c.createGain(); os.type = 'sine'; os.frequency.setValueAtTime(98, t); os.frequency.exponentialRampToValueAtTime(50, t + .5); g.gain.setValueAtTime(.26, t); g.gain.exponentialRampToValueAtTime(.0008, t + .7); os.connect(g); g.connect(G); os.start(t); os.stop(t + .75); }
  else if (P === 'c' && SND.nb) { const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = SND.nb; s.loop = true; f.type = 'highpass'; f.frequency.value = 5200;
    g.gain.setValueAtTime(.0008, t); g.gain.linearRampToValueAtTime(.045, t + sd * 3.6); g.gain.exponentialRampToValueAtTime(.0008, t + sd * 4.4); s.connect(f); f.connect(g); g.connect(G); s.start(t); s.stop(t + sd * 4.5); } }
{ const mt = musTick; musTick = function () { const T = TUNES[MUS.name], s0 = MUS.step, n0 = MUS.next; mt();
    if (!T || !T.sea || !SND.ctx || !MUS.gain || !SND.on || !SND.mus) return; const sd = 60 / T.bpm * T.step; for (let i = s0; i < MUS.step; i++) try { seaMusStep(T, i, n0 + (i - s0) * sd, sd); } catch (e) {} }; }
// which tune: naval.js may force the battle; otherwise sailing = the theme, on foot = calm (held 4 s first, so it never flips back and forth)
function seaMusPick(dt) { const pin = OC.musPin && performance.now() < OC.musPin.until ? OC.musPin.k : null;
  const fight = (() => { try { return typeof NV !== 'undefined' && NV && NV.hunter && !NV.hunter.leave; } catch (e) { return false; } })();   // (a hunter is on you: naval.js never calls seaMusic, so the fight itself switches the theme)
  const want = OC.musForce === 'battle' || fight ? 'seaBattle' : pin || (OC.sail || OC.dock || OC.cut ? 'sea' : 'seaCalm');
  if (want !== OC.musNext) { OC.musNext = want; OC.musHold = 0; } OC.musHold = (OC.musHold || 0) + dt;
  if (MUS.want !== want && (!SEA_TUNES.has(MUS.want) || OC.musHold > 4 || want === 'seaBattle' || OC.musForce === 'battle' || fight || pin)) music(want); }
window.seaMusic = k => { if (k === 'battle') { OC.musForce = 'battle'; OC.musPin = null; }
  else { OC.musForce = null; OC.musPin = k === 'sail' || k === 'calm' ? {k: k === 'calm' ? 'seaCalm' : 'sea', until: performance.now() + 8000} : null; }
  if (OC.in) seaMusPick(0); };

/* ---------- a hull on the swell: how high it rides, how its bow pitches, and drawing it pitched (a stepped tilt: vertical strips, a pixel apart) ---------- */
function seaHull(B, t) { if (sea3()) return null; const V = ves(B), N = V.st, D = STACK[N]; if (!D || !IMG['stack/' + N]) return null;
  const na = V.ang || 48, ai = (((Math.round((B.a - Math.PI / 2) / TAU2 * na) % na) + na) % na) * 48 / na, im = stackFrame(N, 0, ai); if (!im) return null;   // (V.ang: a big stack bakes fewer angles; stackFrame still counts in 48ths)
  const h = Math.round(D.s * D.squash), cy = im.height - 2 - Math.round(h / 2), c = Math.cos(B.a), s = Math.sin(B.a), amp = (V.big ? .9 : 1.25) * (1 + (OC.R || 0) * .9);
  const bob = clamp(Math.round(seaSwellH(B.x, B.y, t, true) * amp), -2, 3); let p = 0;
  if (Math.abs(c) > .5) p = clamp(Math.round((seaSwellH(B.x + c * V.bow, B.y + s * V.bow * .6, t, true) - seaSwellH(B.x - c * V.stern, B.y - s * V.stern * .6, t, true)) * amp * (V.big ? 1.1 : 1.7)), -2, 2);
  return {V, N, D, ai, im, cy, ox: im.width >> 1, bob, p, dir: c > 0 ? 1 : -1}; }
// a hull's shadow on the water: its own outline, a dark checker (no half-transparent blob), made once a picture and kept on it
function seaWaterSh(im) { if (im._ws !== undefined) return im._ws; const w = im.width, h = im.height; let d; try { d = im.getContext('2d').getImageData(0, 0, w, h); } catch (e) { return im._ws = null; }
  const c = mk(w, h), x = c.getContext('2d'), o = x.createImageData(w, h), s = d.data, q = o.data;
  for (let y = 0; y < h; y++) for (let X0 = 0; X0 < w; X0++) { const i = (y * w + X0) * 4; if (s[i + 3] > 110 && !((X0 + y) & 1)) { q[i] = 3; q[i + 1] = 16; q[i + 2] = 44; q[i + 3] = 255; } }
  x.putImageData(o, 0, 0); return im._ws = c; }
function seaPOff(px, w, p, dir) { if (!p) return 0; const n = Math.min(w, 2 * Math.abs(p) + 1), i = clamp(Math.floor(px * n / w), 0, n - 1); return Math.round(p * dir * ((i + .5) / n * 2 - 1)); }
function seaPD(im, sx, sy, sw, sh, dx, dy, p, dir) { if (!p || sh <= 0) { if (sh > 0) lx.drawImage(im, sx, sy, sw, sh, dx, dy, sw, sh); return; } const n = Math.min(sw, 2 * Math.abs(p) + 1);
  for (let i = 0; i < n; i++) { const a = Math.round(i * sw / n), b = Math.round((i + 1) * sw / n), off = Math.round(p * dir * ((i + .5) / n * 2 - 1)); if (b > a) lx.drawImage(im, sx + a, sy, b - a, sh, dx + a, dy - off, b - a, sh); } }
// (2 Dec) seaPD for some of a picture's columns only (c0..c1: the tilt still worked out across its whole width), and for a piece of a picture cut out of it (q at qx, qy in a picture W wide)
function seaPDCols(im, c0, c1, sy, sh, dx, dy, p, dir) { const W = im.width, n = p ? Math.min(W, 2 * Math.abs(p) + 1) : 1; c0 = Math.max(0, c0); c1 = Math.min(W, c1); if (sh <= 0 || c1 <= c0) return;
  for (let i = 0; i < n; i++) { const a = Math.max(Math.round(i * W / n), c0), b = Math.min(Math.round((i + 1) * W / n), c1), off = p ? Math.round(p * dir * ((i + .5) / n * 2 - 1)) : 0; if (b > a) lx.drawImage(im, a, sy, b - a, sh, dx + a, dy + sy - off, b - a, sh); } }
// (2 Dec) a piece of her rig (pirate.js pqRigParts) over someone on her deck whose feet are at x, y on her picture: its solid cells (sails, masts; not thin ropes) in their box.
// seaRigFade: how see-through it is drawn (eased: .55 while it covers them, back to solid when it does not)
function seaRigOver(q, x, y) { const G = q.g; if (!G) return false; const c0 = Math.max(0, (x - 8 - q.x) >> 2), c1 = Math.min(q.gw - 1, (x + 8 - q.x) >> 2), r0 = Math.max(0, (y - 26 - q.y) >> 2), r1 = Math.min(q.gh - 1, (y - 2 - q.y) >> 2);
  let n = 0; for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) if (G[r * q.gw + c] && ++n >= 2) return true; return false; }   // (2 cells or more: a corner of a sail is not enough)
function seaRigFade(q, on) { const t = performance.now(), dt = Math.min(.1, (t - (q.ft || t)) / 1000); q.ft = t; return q.fk = clamp((q.fk == null ? 1 : q.fk) + (on ? -1 : 1) * dt * 4, .55, 1); }
function seaPDAt(q, qx, qy, W, dx, dy, p, dir) { if (!p) { lx.drawImage(q, dx + qx, dy + qy); return; } const n = Math.min(W, 2 * Math.abs(p) + 1);
  for (let i = 0; i < n; i++) { const a = Math.max(Math.round(i * W / n), qx), b = Math.min(Math.round((i + 1) * W / n), qx + q.width), off = Math.round(p * dir * ((i + .5) / n * 2 - 1)); if (b > a) lx.drawImage(q, a - qx, 0, b - a, q.height, dx + a, dy + qy - off, b - a, q.height); } }
// the tip of a hull's picture AT THE WATERLINE, worked out once a picture from the picture itself: of the pixels on its bottom edge (the near waterline: nothing
// opaque under them) the one furthest along the way it points. Pointing up the screen the bow's waterline is behind the hull: its topmost pixel then.
function seaTip(im, a) { if (im._tip) return im._tip; const w = im.width, h = im.height; let d; try { d = im.getContext('2d').getImageData(0, 0, w, h).data; } catch (e) { return im._tip = [w >> 1, h >> 1]; }
  const up = Math.sin(a) < -.3, dx = Math.cos(a), dy = Math.sin(a) * .55, on = (x, y) => y < h && d[(y * w + x) * 4 + 3] > 128, ok = (x, y) => on(x, y) && (up || !on(x, y + 1));
  let best = -1e9; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (ok(x, y)) { const v = x * dx + y * dy; if (v > best) best = v; }
  let sx = 0, sy = 0, n = 0; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (ok(x, y) && x * dx + y * dy > best - 1.2) { sx += x; sy += y; n++; }
  return im._tip = n ? [Math.round(sx / n), Math.round(sy / n)] : [w >> 1, h >> 1]; }
// the point of the bow spray's V in one of its turned pictures (frame 0), the same way
function seaApex(p, W, D, th) { const dx = Math.sin(th), dy = -Math.cos(th); let best = -1e9;
  for (let y = 0; y < D; y++) for (let x = 0; x < D; x++) if (p[(y * W + x) * 4 + 3]) { const v = x * dx + y * dy; if (v > best) best = v; }
  let sx = 0, sy = 0, n = 0; for (let y = 0; y < D; y++) for (let x = 0; x < D; x++) if (p[(y * W + x) * 4 + 3] && x * dx + y * dy > best - 1.2) { sx += x; sy += y; n++; }
  return n ? [Math.round(sx / n), Math.round(sy / n)] : [D >> 1, D >> 1]; }
// the lab: seaRough(0 .. 1) holds the roughness there (null = the weather decides again); seaBigWave() sends one now
window.seaRough = v => { OC.rLab = v == null ? null : clamp(+v, 0, 1); return OC.rLab; };
window.seaBigWave = () => { OC.bigT = 0; OC.big = null; return 'ok'; };

/* ================= the frame ================= */
function seaObjs(m, dt, t, sway, cut) {
  const out = [], s = OC.ship, d3 = sea3(), onScr = d3 ? (x, y, w, h) => Math.hypot(Math.max(0, x - m.x, m.x - x - (w || 0)), Math.max(0, y - m.y, m.y - y - (h || 0))) < 420 : (x, y, w, h) => x < cam.x + cam.lw + 8 && y < cam.y + cam.lh + 8 && x + w > cam.x - 8 && y + h > cam.y - 8;
  if (!d3 && OC.layers && onScr(s.x, s.y, s.w, s.h)) {
    for (let q of OC.layers) { if (q.k === 'mast' && cut && cut.u > 14 && OC.sailImg) q = OC.sailImg;   // under way: the mast with its sail set
      const o = {img: q.img, x: s.x + q.x, y: s.y + q.y - sway, base: q.k === 'base' ? -1e9 : s.y + q.base, prof: q.prof};
      if (q.base > 0 && q.img.height > 50) { const hid = !OC.sail && !cut && m.y < o.base && m.y > o.y + 6 && m.x > o.x + 3 && m.x < o.x + q.img.width - 3; q.a = clamp((q.a == null ? 1 : q.a) + (hid ? -1 : 1) * dt * 4, .45, 1); if (q.a < 1) o.alpha = q.a; }   // the tall thing you are behind fades
      out.push(o); }
  }
  if (!d3) for (const k in OC.J.isles) { const I = OC.J.isles[k], A = OC.isle[k]; if (!A || !A.ok || !onScr(I.x, I.y - 110, I.w, I.h + 110)) continue;
    for (const p of A.props) { const o = {img: p.img, x: p.x, y: p.y, base: p.base, prof: p.big};
      const hid = !OC.sail && m.y < o.base && m.y > p.y + 6 && m.x > p.x + 3 && m.x < p.x + p.img.width - 3; p.a = clamp(p.a + (hid ? -1 : 1) * dt * 4, .45, 1); if (p.a < 1) o.alpha = p.a; out.push(o); } }
  if (window.seaExtra) try { seaExtra(out, m, dt, t, onScr); } catch (e) {}   // (pirate.js: what stands on its islands)
  return out;
}
SEH.frame = (m, people, dt, t, H) => {
  seaSeenFlip();
  const s = OC.ship, C = OC.cut, fz = seaFishCtx(m), host = window.fishHost && typeof FISH_PLACES !== 'undefined' && FISH_PLACES[SEA] ? fishHost : null;   // (7 Dec) fz: where you may fish from here (seaFishCtx)
  if (C) cutTick(dt); const cut = OC.cut; seaDepthEnsure(); seaWeather(m, dt); seaMusPick(dt);
  if (OC.lp && !OC.sail && !seaBusy() && !cut) seaSlow(m);   // (1 Dec) in the water you go slower: what you moved this frame is cut back
  if (OC.bite) seaBiteTick(m, dt);
  OC.mode = OC.sail || OC.dock || OC.hop || OC.bite ? 'boat' : seaMode(m.x, m.y); if (OC.mode !== OC.mode0) { OC.mode0 = OC.mode; netMove(); }   // land | wade | swim | boat
  if (OC.dock && OC.dock.film) SEA3F.dockStep(OC.dock, dt); else if (OC.dock) { const D = OC.dock, B = OC.boat; D.t += dt; const k = ease(Math.min(1, D.t / D.d)); B.x = lerp(D.x, D.q.x, k); B.y = lerp(D.y, D.q.y, k); B.a = D.a + angd(D.q.a, D.a) * k; B.v = 0; m.x = B.x; m.y = B.y; if (D.t >= D.d) { OC.dock = null; D.end(); } }
  if (OC.hop) { OC.hop.t += dt; if (OC.hop.t >= OC.hop.d) { const h = OC.hop; OC.hop = null; h.end(); } }
  /* ---- FISHING OFF THE SHIP (fishing.js fishHost): only while you are on foot on the deck. The order is the host's own (see fishing.js):
     tick, button | our water | drawWater | split | drawMe | drawScene(rest) | drawOthers. Stepping off the deck (your boat, the wheel) puts the rod away. ---- */
  if (host && fz) { OC.fishOn = true; try { host.tick(dt, t, m); host.button(m); } catch (e) { if (!OC.fErr) { OC.fErr = 1; console.warn('sea fishing', e); } } } else if (OC.fishOn) seaLeaveDeck();
  if (fz === 'boat' && typeof FISH !== 'undefined' && FISH.on) { const B = OC.boat; B.v = 0; B.av = 0; OC.tgt = null; OC.auto = null; }   // (fishing from a boat or a ship: she lies still)
  if (sea3()) return SEA3F.frame(m, people, dt, t, H, cut, fz, host);   // (23 Dec 2026) THE 3D SEA: the picture, from here on (w3sea.js)
  // the camera: on foot it holds you; at sea it looks a little ahead of the bow, more the faster you go; fishing, it leans to the float
  let fx = m.x, fy = m.y + (LAND ? 2 : 24);
  let zoom = 1;
  if (cut) { const a = ease(ramp(cut.t, 0, 2.4)), b = ease(ramp(cut.t, CUT_T - 2.9, CUT_T - 1.05)); { const S0 = Math.max(1, Math.round(VW() / 190)); zoom = lerp(Math.max(.5, (S0 - 1) / S0), 1, b); }   // pulled right back: the whole ship and the sea she is crossing; she drives up into the picture; then in, down her deck, to you
    const S = OC.cutS || s; fx = lerp(S.x + S.w / 2, m.x, b); fy = lerp(lerp(S.y - 170, S.y + S.h * .5, a), m.y + (LAND ? 2 : 24), b); }
  else if (fz === 'boat' && typeof FISH !== 'undefined' && FISH.on && window.fishCamFocus && fishCamFocus(m, cam.lw, cam.lh)) { const c = fishCamFocus(m, cam.lw, cam.lh); fx = c[0]; fy = c[1]; }   // (7 Dec) fishing from a boat: the far-cast camera too
  else if (OC.sail || OC.dock) { const B = OC.boat, a = Math.min(1, Math.abs(B.v) / ves(B).vmax) * 56; fx = B.x + Math.cos(B.a) * a; fy = B.y + Math.sin(B.a) * a + (LAND ? 0 : 14) - (ves(B).big ? 46 : 0); }   // (a big ship: a little higher, for her masts (2 Dec: 1.6x taller))
  else if (typeof FISH !== 'undefined' && FISH.on && window.fishCamFocus && fishCamFocus(m, cam.lw, cam.lh)) { const c = fishCamFocus(m, cam.lw, cam.lh); fx = c[0]; fy = c[1]; }   // (7 Dec, his note: a far cast went off the screen) the camera goes out to the float and back (fishing.js)
  { const V = (OC.sail || OC.dock) && !cut ? ves(OC.boat) : null, S0 = Math.max(1, Math.round(VW() / 190)); let want = V && V.view ? Math.min(1, VW() / (V.view * S0)) : 1;   // A BIG SHIP FITS ON THE SCREEN: pulled back while you sail her (V.view = the width of sea she wants), eased in and out
    if (V && !V.view) { const k = Math.abs(OC.boat.v) / V.vmax; if (k > .78) OC.zFast = true; else if (k < .5) OC.zFast = false; } else OC.zFast = false;   // (2 Dec) flat out: pulled back a touch
    want *= OC.zFast ? .92 : 1;
    OC.zk = OC.zk == null ? want : OC.zk + (want - OC.zk) * Math.min(1, dt * 1.6); if (Math.abs(OC.zk - want) < .004) OC.zk = want; if (!cut) zoom = OC.zk;
    /* (QA, 2 Dec: "pixel size mismatches, non-integer stretching") pulled back, the picture was drawn at a FRACTION of a screen pixel an art pixel (S 1.06
       or 1.44 on a computer, 2.9 on a phone): uneven, doubled columns all over the sea and the ship. Out at sea the scale is a WHOLE number now (the
       nearest that still fits her, a little hysteresis so it never flickers between two); it steps, it does not glide. The ride out keeps its glide. */
    if (!cut) { const raw = S0 * zoom + .2, cur = OC.si || 0; if (!cur || Math.abs(raw - cur) > .75 || (raw >= S0 && cur < S0)) OC.si = Math.max(1, Math.min(S0, Math.round(raw))); zoom = OC.si / S0; } }
  if (window.seaCam) try { const c = seaCam(fx, fy, m); if (c) { fx = c[0]; fy = c[1]; } } catch (e) {}
  if (fz && typeof FISH !== 'undefined' && FISH.on && window.fishCamFocus) { const c = fishCamFocus(m, cam.lw, cam.lh); if (c) { fx = c[0]; fy = c[1]; } }   // (7 Dec) a cast out: the float stays in view, whatever else holds the camera (her deck walk)   // (pirate.js: its cutscenes look somewhere else; OC.shx / OC.shy = a shake)
  if (!OC.camOk || Math.hypot(fx - OC.cx, fy - OC.cy) > 420) { OC.cx = fx; OC.cy = fy; OC.camOk = true; }
  const ck = cut ? 1 : Math.min(1, dt * (OC.sail ? 3.2 : typeof FISH !== 'undefined' && FISH.on ? 3.5 : 9)); OC.cx += (fx - OC.cx) * ck; OC.cy += (fy - OC.cy) * ck;
  { const R = OC.R || 0, B = OC.boat; OC.kick = Math.max(0, (OC.kick || 0) - dt * 4);   // (2 Dec) the camera rides the swell a little with you (never more than a couple of pixels), and jolts when a wave slams the bow
    const sw = (OC.sail || OC.dock) && !cut ? seaSwellH(B.x, B.y, t, true) * (.7 + R * 1.1) + Math.sin(t * .013) * OC.kick * .6 : 0; OC.csw = (OC.csw || 0) + (sw - (OC.csw || 0)) * Math.min(1, dt * 4);
    seaView(OC.cx + (OC.shx || 0) + Math.sin(t * .0007) * R * .8, OC.cy + (OC.shy || 0) + OC.csw, zoom); }
  seaUnder(() => {   // (all the water and the islands' ground: see seaUnder)
  seaWater(t, cut ? cut.run || 0 : 0); seaSwellDraw(t, cut ? cut.run || 0 : 0); seaDepthDraw(cut ? cut.run || 0 : 0); seaLive(dt, t, cut);
  for (const k in OC.J.isles) { const I = OC.J.isles[k], d = Math.hypot(m.x - I.cx, m.y - I.cy); if (d < 700) isleArt(I); const A = OC.isle[k];   // an island's ground: only once it is in, only when it is on the screen
    if (A && A.ok && !A.lapDone && d < 900) seaShoreStep(I, A);   // (its lapping shore: one picture of it a frame until all are made)
    if (A && A.ok && I.x < cam.x + cam.lw && I.y < cam.y + cam.lh && I.x + I.w > cam.x && I.y + I.h > cam.y) { lx.drawImage(A.img, I.x - cam.x, I.y - cam.y); seaShoreDraw(I, A, t); } } });
  const sway = cut ? Math.round(cutPitch(cut)) : clamp(Math.round(seaSwellH(s.x + s.w / 2, s.y + s.h / 2, t, true) * (.8 + (OC.R || 0) * .8)), -1, 2);   // the swell under her (2 Dec: the real one, seaSwellH): the ship, and everyone on her, rise and fall together (under way she pitches, cutPitch)
  seaFoam(dt); if (cut) cutBow(t); else { seaShark(m, dt, t, OC.mode); seaSlam(dt, t); }
  if (host && fz) try { host.drawWater(t); } catch (e) {}
  // who is in a boat: you (or mid-hop), and every other player whose phone says they are sailing
  const objs = seaObjs(m, dt, t, sway, cut), me = people.find(p => p.e === m); seaSharkObjs(objs, t);
  SEA_NOPET.length = 0; if ((OC.sail || OC.dock || OC.hop || OC.bite || OC.mode === 'swim') && m.pf) SEA_NOPET.push(m.pf);   // (and while you swim)
  for (const p of people) { const e = p.e;
    if (e === m) { if (OC.hop) { const h = OC.hop, k = Math.min(1, h.t / h.d); p.x = lerp(h.from[0], h.to[0], k); p.y = lerp(h.from[1], h.to[1], k); p.lift = (p.lift || 0) + Math.sin(k * Math.PI) * 11 + (h.out ? 3 * (1 - k) : 3 * k); p.walk = false; p.sortY = Math.max(h.from[1], h.to[1]) + 1; p.dir = dirFrom(h.to[0] - h.from[0], h.to[1] - h.from[1]); }
      else if (OC.sail || OC.dock) { p.dir = m.dir; seaBoatObjs(objs, OC.boat, t, p, 0); seaDeckSh(objs, OC.boat, p); OC.rid = [p.x, p.y - (p.lift || 0) + 4]; if (typeof FISH !== 'undefined' && FISH.on && FISH.face) p.dir = FISH.face; }   // (OC.rid: where a rod comes from, fishing in her: SEA_FISH rider)
      else if (cut) { p.dir = 'back'; p.walk = false; }
      else if (OC.bite) { p.alpha = 0; p.noShadow = true; }   // (under the thrashing)
      else if (OC.mode === 'swim' || OC.mode === 'wade') { p.seaW = OC.mode; p.noShadow = true; }
      if (!OC.sail && !OC.dock && seaOnShip(m)) p.lift = (p.lift || 0) + sway; }
    else if (e.remote && e.sl && e.sb) { if (!VES[e.sb.k]) e.sb.k = 'boat'; let sb = e.sb; if (!sea3() && !IMG['stack/' + ves(sb).st]) { if (ves(sb).need) ves(sb).need(); sb = e.sbB || (e.sbB = {}); Object.assign(sb, e.sb); sb.k = 'boat'; }   // (her picture not in yet on this phone: ask for it, and show them in a boat until it is)
      seaBoatObjs(objs, sb, t, p, e.i * 2.1); seaDeckSh(objs, sb, p); if (e.pf) SEA_NOPET.push(e.pf); }
    else if (e.remote && e.moorB) { e.moorB.pl = 1; seaBoatObjs(objs, e.moorB, t, null, e.i * 2.1); }   // their boat, tied up where they got out of it (only known for boats you saw sailing: a phone that walks in later is not told)
    else if (seaOnShip(e)) p.lift = (p.lift || 0) + sway;
    if (e && e.remote && !(e.sl && e.sb)) seaWetOther(p, e); }   /* (1 Dec, his catch: "blight is half in the water") only other PLAYERS wade or swim: the quest's people (Blight, the survivors) share a stand-in e whose x, y sit out at sea */
  for (const B of OC.fleet) if (!((OC.sail || OC.dock) && B === OC.boat) && Math.abs(B.x - cam.x - cam.lw / 2) < cam.lw / 2 + 60 && Math.abs(B.y - cam.y - cam.lh / 2) < cam.lh / 2 + 70) seaBoatObjs(objs, B, t, null, 0);   // your boats, waiting where you tied them up
  if (WL.sel && WL.sel.loc === m.loc) { const q = Math.floor(t / 200) % 2; lx.strokeStyle = q ? '#ffd25e' : '#fff2a8'; lx.lineWidth = 1; lx.beginPath(); lx.ellipse(X(WL.sel.x) + .5, Y(WL.sel.y) + .5, 9 + q, 3 + q * .5, 0, 0, 7); lx.stroke(); }
  if (window.sandPrints) sandPrints(people, seaSand);   // footprints on the sand and the dirt (under everyone)
  let hits;
  if (host && fz) { let Sp = null; try { Sp = host.split(people, m); } catch (e) {} if (Sp && Sp.rest) { hits = new Map(); const rd = fz === 'boat';   // (in a boat or at a wheel you stay in her scene: the rod, line and float go on top of it)
      if (Sp.me) for (const o of objs) if (o.base <= m.y) drawObj(o);   /* fishing, you are drawn by the host and not in the sorted scene: what is behind you first (the lake does the same) */
      if (!rd) try { host.drawMe(Sp.me, m, t, hits); } catch (e) {}
      for (const [p, h] of drawScene(Sp.rest, null, null, Sp.me ? objs.filter(o => o.base > m.y) : objs)) hits.set(p, h);
      if (rd) try { host.drawMe(Sp.me, m, t, hits); } catch (e) {}
      try { host.drawOthers(Sp.fishers, t, dt, hits); } catch (e) {} } }
  if (!hits) hits = drawScene(people, null, null, objs);
  seaDaze(m, dt, t);
  wlFx(dt, m.loc); drawPuffs(dt); wlCases(dt, m.loc);
  if (!cut) { seaChests(m, dt, t); seaSurf(m, dt); seaAmb(m, dt); }
  seaSky(dt, t, cut); seaFog(t); seaGrade(dt);
  if (cut) cutOver(t, dt); else { seaMarks(m, t); if (typeof plMarks === 'function') plMarks(t); }
  seaTitle(dt);
  seaBannerDraw(dt, t); seaBtnTick(m);
  OC.lp = !OC.sail && !seaBusy() && !cut ? [m.x, m.y] : null;
  return hits;
};
SEH.joy = () => true;   // (never fall through to the town-building door check)
SEH.tap = (e, m, x, y) => {
  if (OC.cut) { if (OC.cut.t > (OC.seen ? .15 : 1)) cutEnd(true); return true; }
  if (seaBusy()) return true;
  if (typeof FISH !== 'undefined' && FISH.on && window.fishHost && OC.fishOn) { try { fishHost.tap(e, m, x, y); } catch (er) {} return true; }   // (7 Dec) fishing anywhere at sea: every tap is the rod's
  if (OC.sail) { const big = !!ves(OC.boat).big, i = moorNear(x, y, 30), q = i >= 0 ? OC.moors[i] : OC.moors.find(q => !q.free && !!q.big === big && Math.hypot(q.foot[0] - x, q.foot[1] - y) < 22);   // tap a landing: sail there and land; anywhere else: sail there
    if (q) { OC.tgt = [q.x, q.y]; OC.auto = OC.moors.indexOf(q); } else { OC.tgt = [clamp(x, SEA_NUDGE, SEA_W - SEA_NUDGE), clamp(y, SEA_NUDGE, SEA_H - SEA_NUDGE)]; OC.auto = null; }   // (never into the fog)
    holdWalk(e, scenes.town, (x, y) => { if (OC.sail && !seaBusy()) { OC.tgt = [clamp(x, SEA_NUDGE, SEA_W - SEA_NUDGE), clamp(y, SEA_NUDGE, SEA_H - SEA_NUDGE)]; OC.auto = null; } }); return true; }
  if (window.fishHost && typeof FISH_PLACES !== 'undefined' && FISH_PLACES[SEA] && seaOnShip(m)) { try { if (fishHost.tap(e, m, x, y)) return true; } catch (er) {} if (typeof FISH !== 'undefined' && FISH.on) return true; }
  if (m.seat) { wlUp(m); return true; }
  { const B = OC.fleet.find(B => !B.lock && B.at >= 0 && (ves(B).big ? seaOnHull(B, x, y) : Math.hypot(x - B.x, y - B.y) < 22)); if (B) { const q = OC.moors[B.at]; wlGo(m, q.foot[0], q.foot[1], seaBoard); return true; } }   // tap a boat of yours: walk to it and get in
  const S = OC.J.ship, wx = SHIP_AT[0] + S.wheel[0], wy = SHIP_AT[1] + S.wheel[1]; if (Math.abs(x - wx) < 11 && y > wy - 26 && y < wy + 4) { wlGo(m, wx, wy, () => { m.dir = 'back'; }); return true; }
  const fy = sea3() ? 0 : 6; wlGo(m, x, y + fy); holdWalk(e, scenes.town, (x, y) => { const m = WL.me; if (m.loc === SEA && !m.ko && !OC.sail && !seaBusy()) wlGo(m, x, y + fy); });
  return true;
};
SEH.enter = was => { const m = WL.me; OC.in = true; $('#townHud').classList.remove('hall'); $('#townHud').classList.add('sea');   /* (7 Dec, his catch) sideways, the town's button column stays hidden at sea (index.html), not only while you may fish */ seaNet();   // the lake's kind of screen (fishing's own bar on the deck), not a hall's
  OC.sail = false; OC.hop = OC.dock = OC.dig = OC.pop = null; OC.fin = OC.bite = null; OC.daze = 0; OC.deepT = 0; OC.lp = null; OC.mode0 = OC.mode = null; OC.tgt = null; OC.wake.length = 0; OC.spray.length = 0; OC.camOk = false; OC.fishOn = false; OC.boat = OC.mine; seaMoorBoat(0); if (OC.sp) OC.sp.length = 0; OC.big = null; OC.birds = []; OC.flash = 0; OC.kick = 0; OC.R = null; OC.musForce = null; OC.musPin = null; OC.musNext = null; OC.slamH = null; OC.bigD = null; m.dir = 'back'; if (window.seaEnterHook) try { seaEnterHook(); } catch (e) {}
  if (!OC.noCut) cutStart(); OC.noCut = false; if (typeof PQ !== 'undefined' && PQ.back) Promise.resolve().then(seaHoldDark); };
/* (23 Dec 2026) out of an island's own place (Amethyst Cay, the drowned hall, the workshop) the quest puts you back in your boat a moment AFTER the door has let you in: you saw yourself on the big ship's deck,
   then a bare dark screen, then your boat. The dark stays up until you are where you belong and the sea there is painted */
function seaHoldDark() { const xf = $('#xfade'), t0 = performance.now(); let n = 0; const f = () => { const m = WL.me, miss = sea3() && SEA3F.S3.miss; if (!m || m.loc !== SEA || performance.now() - t0 > 6000 || (!PQ.back && !miss && ++n > 3)) { xf.classList.remove('on'); return; } if (PQ.back || miss) n = 0; xf.classList.add('on'); requestAnimationFrame(f); }; f(); }
// leaving, however it happens (the wheel, a door, the menu): nothing of the sea is left on the screen
{ const fr = scenes.town.frame; scenes.town.frame = function (dt, t) { const m = WL.me; if (OC.in && (!m || m.loc !== SEA)) seaOut(); return fr.call(this, dt, t); }; }
function seaOut() { if (OC.in && SEA_TUNES.has(MUS.want)) { const m = WL.me; music(m && typeof AMETHYST !== 'undefined' && m.loc === AMETHYST ? 'seaCalm' : scene === scenes.town ? SCENE_TUNE.town : MUS.want); }   /* (2 Dec) the sea's music goes with it (the lake puts its own on; Amethyst Cay keeps the calm one) */
  { const m = WL.me; if (m && m.loc < 0 && OC.from !== 'lake' && !m.path.length) m.dir = 'left'; } if (SLD.need) seaNeedOff();   // (8 Dec) home at the town ship: facing away from her, up the snow | the sea's loader goes with it
  OC.in = false; $('#townHud').classList.remove('sea'); OC.title = null; OC.sail = false; OC.hop = OC.dock = OC.dig = null; OC.fin = OC.bite = null; OC.daze = 0; OC.deepT = 0; OC.lp = null; OC.mode = null; if (OC.cut) { OC.cut = null; OC.cutS = null; hallBars(false); } OC.fishOn = false; const b = $('#seaBtn'); b.classList.remove('on'); b.dataset.k = ''; $('#seaJump').classList.remove('on'); }
setInterval(() => { if (OC.in && scene !== scenes.town) seaOut(); }, 400);

/* ---------- FISHING: the sea puts itself in fishing.js's list of places (deep: true = Deep Seas casts) ----------
   wet      open water round the ship (380 px either side of her middle, 460 fore and aft): never under her hull or her landing stage, never an island
   spawnBox a box round you (fish shadows come up near whoever is fishing, not all over a 5200 px sea)
   zone     how far the float landed from the ship's side: under 34 px = 0, under 78 = 1, further = 2 (rarer)
   faces    back (off the bow), right and left (off the side rails). Not front: the stern rail is between you and the camera
   reach    how far from your feet the first water may be: the rail, the bulwark and the hull's edge are in between (the bow is deeper than the sides) */
function seaFishReg() {
  if (typeof FISH_PLACES === 'undefined' || FISH_PLACES[SEA] || !OC.J) return; const s = OC.ship, mx = s.x + s.w / 2, my = s.y + s.h / 2;
  const shipWet = (x, y) => Math.abs(x - mx) < 380 && Math.abs(y - my) < 460 && !seaSolid(x, y);
  /* (7 Dec 2026, his ask: "make it so people can fish out of their small boats, pirate ships, islands, etc in the deep seas. right now its only the first
     ship you sail in where you can fish") Off the big ship it is as it was. Anywhere else at sea (seaFishCtx): open water, not land, not a hull, not her
     own boat; zone by how far the float is from you; any of the four ways; the reach from a boat's middle past her side; you are her RIDER (fishing.js). */
  const ctx = () => OC.fz || 'ship', onBoat = (x, y) => { if (!OC.sail) return false; const B = OC.boat, V = ves(B); return V.big ? seaOnHull(B, x, y) : Math.hypot(x - B.x, (y - B.y) / SEA_SQ) < V.bow + 4; };
  const wetAny = (x, y) => !seaSolid(x, y) && seaMode(x, y) === 'swim' && !seaOnShip({x, y}) && !onBoat(x, y);   // (deep water only: not the shallows)
  FISH_PLACES[SEA] = {deep: true, wet: (x, y) => ctx() === 'ship' ? shipWet(x, y) : wetAny(x, y), spawnBox: m => [m.x - 120, m.y - 150, 240, 250],
    zone: (m, bx, by) => { if (ctx() !== 'ship') { const d = Math.hypot(bx - m.x, by - m.y); return d < 60 ? 0 : d < 115 ? 1 : 2; }
      const dx = Math.max(s.x - bx, 0, bx - (s.x + s.w)), dy = Math.max(s.y - by, 0, by - (s.y + s.h)), d = Math.hypot(dx, dy); return d < 34 ? 0 : d < 78 ? 1 : 2; },
    get faces() { return ctx() === 'ship' ? ['back', 'right', 'left'] : ['back', 'right', 'left', 'front']; },
    reach: (m, face) => { const c = ctx(); if (c === 'ship') return face === 'back' ? 40 : 26; if (c === 'boat') { const V = ves(OC.boat); return V.big ? Math.round(Math.max(V.hw * 1.6, (face === 'back' || face === 'front' ? Math.max(V.bow, V.stern) * SEA_SQ : 0)) + 12) : SEA3D ? V.bow + 18 : 24; } return 64; },   // (a shore: past the shallows)
    rider: m => ctx() === 'boat' && OC.rid ? OC.rid : null};
}
/* WHERE YOU MAY FISH AT SEA NOW (7 Dec): 'ship' on the big ship's deck (as before) | 'boat' in your boat, or at a ship's wheel, lying still (under 14 px/s
   to start; held still while you fish) | 'shore' on foot on an island, a jetty or a beach, or wading. Never in a fight, a cutscene, a dig, a hop, a bite. */
function seaFishCtx(m) { let c = null; const on = typeof FISH !== 'undefined' && FISH.on;
  if (m && m.loc === SEA && !m.ko && !OC.cut && !seaBusy() && !WL.fading && !document.querySelector('#phone:is(.seaFight,.krCut,.pqCut,.smCut,.bossCut,.jwCut)')) {
    if (OC.sail) { const B = OC.boat; if (!B.lock && (on || (Math.abs(B.v) < (OC.fz === 'boat' ? 24 : 14) && !OC.tgt))) c = 'boat'; }
    else if (seaOnShip(m)) c = 'ship';
    else if ((OC.mode === 'land' || OC.mode === 'wade') && (on || (OC.fz = 'shore', typeof fishFace === 'function' && !!fishFace(m)))) c = 'shore'; }   // (on foot: only within a cast of deep water, so the rod button is not on every island path)
  if (on && OC.fz && c && c !== OC.fz) c = null;   // (never changes under a cast)
  return OC.fz = c; }
/* (7 Dec) AMETHYST CAY's beaches and jetty too. amethyst.js draws the Cay itself, so this hangs off its frame from outside (once every script is in):
   the water is where its ground picture is clear and its walk mask is not (the jetty is clear in the picture but walkable); the fish go in just after its
   footprints (under everyone), you go in as one of its sorted things (so a palm in front of you still covers you), the camera through amView. */
(function seaAmFish(n) { if (typeof AMH === 'undefined' || typeof AMETHYST === 'undefined' || typeof FISH_PLACES === 'undefined' || !window.fishHost || typeof amObjs === 'undefined') { if (n < 600) setTimeout(() => seaAmFish(n + 1), 100); return; }
  const Z = {on: false, me: null, hits: null, dt: 0, cx: 0, cy: 0, al: null};
  const clear = (x, y) => { if (!AM.G || !AM.lv) return false; const xi = Math.round(x), yi = Math.round(y); if (xi < 4 || yi < 4 || xi >= AM_W - 4 || yi >= AM_H - 4) return false;
    if (!Z.al) { const c = mk(AM_W, AM_H), g = c.getContext('2d'); g.drawImage(AM.G, 0, 0); const d = g.getImageData(0, 0, AM_W, AM_H).data; Z.al = new Uint8Array(AM_W * AM_H); for (let i = 0; i < Z.al.length; i++) Z.al[i] = d[i * 4 + 3]; }
    return !Z.al[yi * AM_W + xi] && amLevel(xi, yi) < 0; };
  FISH_PLACES[AMETHYST] = {deep: true, wet: clear, spawnBox: m => [m.x - 120, m.y - 150, 240, 250], zone: (m, bx, by) => { const d = Math.hypot(bx - m.x, by - m.y); return d < 60 ? 0 : d < 115 ? 1 : 2; },
    faces: ['back', 'right', 'left', 'front'], reach: () => 40};
  const can = m => m && m.loc === AMETHYST && AM.ok && !m.ko && !m.seat && !amBusy() && !WL.fading && !document.querySelector('.modal.on') && !document.querySelector('#phone:is(.krCut,.pqCut,.smCut,.bossCut,.jwCut)')
    && ((typeof FISH !== 'undefined' && FISH.on) || !!fishFace(m));
  const leave = () => { if (Z.on) { Z.on = false; try { fishHost.leave(); } catch (e) {} const m = WL.me; if (m && m.loc === AMETHYST) $('#townHud').classList.add('hall'); } };   // (a hall's screen again)
  { const fr = AMH.frame; AMH.frame = (m, people, dt, t, H) => { Z.dt = dt; Z.me = null; Z.hits = null; let ppl = people;
      if (can(m)) { if (!Z.on) $('#townHud').classList.remove('hall'); Z.on = true; try {   // (the lake's kind of screen while you may fish, as at sea: fishing's own bar at the bottom)
        fishHost.tick(dt, t, m); fishHost.button(m); const Sp = fishHost.split(people, m); if (Sp && Sp.rest) { ppl = Sp.rest; Z.me = Sp.me; Z.fishers = Sp.fishers; Z.t = t; } } catch (e) { ppl = people; } }
      else leave();
      const hits = fr(m, ppl, dt, t, H); if (Z.hits && hits) for (const [p, h] of Z.hits) hits.set(p, h); return hits; }; }
  { const ap = amPrints; amPrints = function (people, dt) { const r = ap(people, dt); if (Z.on) try { fishHost.drawWater(Z.t || performance.now()); } catch (e) {} return r; }; }
  { const ao = amObjs; amObjs = function (m, dt, t) { const o = ao(m, dt, t); if (!Z.on || !FISH.on || !Z.me) return o;   // (you, the rod, the line and the float: sorted at your feet)
      const me = Z.me, blank = mk(1, 1); return o.concat([{k: 'fisher', img: blank, x: m.x, y: m.y, base: m.y + .01, a: 1, nofade: true, after: () => { const h = new Map(); try { fishHost.drawMe(me, m, t, h); fishHost.drawOthers(Z.fishers || [], t, Z.dt, h); } catch (e) {} Z.hits = h; }}]); }; }
  { const av = amView; amView = function (cx, cy) { const m = WL.me, c = Z.on && FISH.on && window.fishCamFocus ? fishCamFocus(m, cam.lw, cam.lh) : null;
      if (c) { const k = Math.min(1, Z.dt * 3.5); if (!Z.cam) { Z.cx = cx; Z.cy = cy; Z.cam = 1; } Z.cx += (c[0] - Z.cx) * k; Z.cy += (c[1] - Z.cy) * k; AM.cx = Z.cx; AM.cy = Z.cy; return av(Z.cx, Z.cy); }
      Z.cam = 0; return av(cx, cy); }; }
  { const tp = AMH.tap; AMH.tap = (e, m, x, y) => { if (Z.on && FISH.on) { try { fishHost.tap(e, m, x, y); } catch (er) {} return true; } return tp(e, m, x, y); }; }
  setInterval(() => { const m = WL.me; if (Z.on && (!m || m.loc !== AMETHYST || scene !== scenes.town)) leave(); }, 400);
})(0);

/* ---------- the lake end: the moored boat by the jetty is the way out to sea ---------- */
const SEA_LBOAT = [368, 260];   // the middle of the boat in the lake's picture
const seaRod = () => typeof RODS !== 'undefined' && typeof KIT !== 'undefined' && RODS.some(r => r.deep && KIT.rods.includes(r.id));
function seaGateSpot() { if (!OC.gate) { OC.gate = nearOk(LAKE, 328, 266); } return OC.gate; }
function seaGate() { if (OC.going || WL.fading || (typeof FISH !== 'undefined' && FISH.on)) return; if (!OC.J) { OC.going = true; seaWait(seaLoad().then(() => { if (!OC.J) throw new Error('no sea'); }), seaGate).then(() => { OC.going = false; const m = WL.me; if (m && m.loc === LAKE && scene === scenes.town) seaGate(); }, () => { OC.going = false; }); return; }
  if (!seaRod()) { tbNoRod(); return; }   // (7 Dec: the same words as the town boat; and like there said once, not sixty times a second while the stick is held)
  OC.going = true; seaWait(seaArt(), seaGate).then(() => { OC.going = false; if (WL.me && WL.me.loc === LAKE && scene === scenes.town) { OC.from = 'lake'; wlDoor(SEA); } }, () => { OC.going = false; seaArtStale(); }); }   // (8 Dec: the loader while it comes, "Try again" if it does not)
{ const LH = HALLS[LAKE - 100], tp = LH.tap, jy = LH.joy, fm = LH.from;
  LH.tap = (e, m, x, y) => { if (!(typeof FISH !== 'undefined' && FISH.on) && Math.abs(x - SEA_LBOAT[0]) < 30 && Math.abs(y - SEA_LBOAT[1]) < 20) { const g = seaGateSpot(); wlGo(m, g[0], g[1], () => { m.dir = 'right'; seaGate(); }); return true; } return tp ? tp(e, m, x, y) : false; };
  LH.joy = (m, J) => { const g = seaGateSpot(); if (J.x > .5 && Math.hypot(m.x - g[0], m.y - g[1]) < 9) { seaGate(); return true; }
    /* (23 Dec 2026) in the 3D world the beach reaches her from more than that one spot behind the post: stood against the reeds or the post with the stick at the boat, you get in too */
    if (window.W3D && W3D.cur && W3D.cur.t === 'lake' && !(typeof FISH !== 'undefined' && FISH.on)) { const dx = SEA_LBOAT[0] - m.x, dy = SEA_LBOAT[1] - m.y, d = Math.hypot(dx, dy), L = Math.hypot(J.x, J.y) || 1, now = performance.now(), Q = OC.lbQ || (OC.lbQ = {x: 0, y: 0, t: 0, l: 0});
      if (now - Q.l > 200 || Math.hypot(m.x - Q.x, m.y - Q.y) > 2) { Q.x = m.x; Q.y = m.y; Q.t = now; } Q.l = now;
      if (d < 66 && (dx * J.x + dy * J.y) / (d * L || 1) > .55 && now - Q.t > 180) { seaGate(); return true; } }
    return jy ? jy(m, J) : false; };
  LH.from = was => was === SEA ? [seaGateSpot()[0], seaGateSpot()[1], 'right'] : fm ? fm(was) : null; }
if (typeof fishFrame === 'function') { const ff = fishFrame; fishFrame = function (m, people, dt, t, H, img) { const hits = ff.apply(this, arguments); try { if (OC.J && seaRod()) seaTag(SEA_LBOAT[0], SEA_LBOAT[1] - 26, 'DEEP SEAS', '#2f6fd0', t); } catch (e) {} return hits; }; }

/* ---------- (7 Dec 2026, his ask) THE TOWN BOAT: "add a big boat next to the small 'FISH' jetty as a Deep Sea initiator instead of having to go into the
   fishing lake then go to the deep seas. it should say 'You need a Titanium Rod or above to go to the Deep Seas' if they dont have it".
   v2 (7 Dec, his notes): "make the town boat proper art and make it horizontal and be big ... the back of the boat closest to the snow and a separate tag
   that says 'DEEP SEA' like the FISH one" and "it should be the boat you sail on when you go to the deep seas. by default. once players have unlocked the
   pirate ship they will see their pirate ship there facing away from them and they can board that ship and the sail in animation is on their pirate ship".
     EVERYONE     the big ship you ride out on (assets/sea/ship.png), drawn again lying across the water: assets/townboat/ship.png (Nano Banana, brought to
                  the town's pixel size, cut out of its white and outlined in navy; mafia2-art/townboat). Her stern to the west by the snow, her bow out to
                  sea, moored just north of the FISH jetty (the town's water there is only ~97 px across: she fills it, snow to the edge of the map).
     YOUR SHIP    once The Black Tide is yours (pq 14+, shipw.js), you see HER there instead, bow to the north (facing away from you on the jetty): her own
                  sprite stack at that one heading (swTideShot), and the ride out is on her (tbRide): you arrive at sea at her wheel, sailing.
                  Only your own phone decides: other players' ships never change what you see here.
   Walk up the jetty into her (the stick up) or tap her: with a deep rod (RODS deep:1) she takes you out (seaArt, then wlDoor(SEA): the ride out); without
   one, the line above. A "DEEP SEA" tag bobs over her (index.html calls townBoatTag next to the FISH tag). The lake's way out still works. Town art only
   while XMAS (the jetty's own rule). */
const TOWN_BOAT = {y: 421, t: 0, img: null, ld: 0, tide: null, tl: 0, ride: false};   // y = her waterline (the bottom of her picture), just north of the FISH tag
const tbMine = () => typeof BTD !== 'undefined' && !!BTD.J && typeof swS === 'function' && swS() >= 14;   // The Black Tide is yours
// a picture made ready once: where it goes (x = its left edge, the bottom on her waterline), her lowest pixel column by column (where the water laps), the tag
function tbPrep(src, x, o) { const w = src.width, h = src.height, c = mk(w, h), g = c.getContext('2d'); g.drawImage(src, 0, 0); const d = g.getImageData(0, 0, w, h).data, bot = [];
  let top = h, tx = w >> 1; const col = [];   // (col: her highest pixel, column by column: the tag sits just above it)
  for (let X = 0; X < w; X++) { bot[X] = col[X] = -1; for (let Y = h - 1; Y >= 0; Y--) if (d[(Y * w + X) * 4 + 3] >= 60) { bot[X] = Y; break; } for (let Y = 0; Y < h; Y++) if (d[(Y * w + X) * 4 + 3] >= 60) { col[X] = Y; if (Y < top) { top = Y; tx = X; } break; } }
  return Object.assign({c, w, h, x: Math.round(x), bot, col, top, mast: tx}, o); }
function tbPic() { const B = TOWN_BOAT, v = f => typeof av === 'function' ? av(f) : BUILD;
  if (tbMine()) { if (B.tide) return B.tide;   // (yours: nothing until she is baked, never the other ship first)
    if (!B.tl) { B.tl = 1; swTideShot(24).then(c => { if (!c) { setTimeout(() => { B.tl = 0; }, 5000); return; } B.tide = tbPrep(c, 641 - c.width / 2, {cut: c.height - 34, base: 22, tag: [JETTY[0] - 20, B.y - 118]}); if (!BTD.q.length && !BTD.qOn && typeof swDrop === 'function') swDrop(); }, () => { setTimeout(() => { B.tl = 0; }, 5000); }); }   // (24: bow to the north; her packed strip let go again once she is drawn)
    return null; }
  if (B.img) return B.img;
  if (!B.ld) { B.ld = 1; const im = new Image(); im.onload = () => { B.img = tbPrep(im, TB_PLANK.x0 + 24, {cut: im.height - 6, base: 12}); const P = B.img, tx = JETTY[0] - 20; let top = P.h; for (let X = tx - 18 - P.x; X <= tx + 18 - P.x; X++) { const c = P.col && P.col[X]; if (c != null && c >= 0 && c < top) top = c; } P.tag = [tx, B.y - P.h + top - 12];   /* (7 Dec, his call) over her stern and cabin, in line with the FISH tag */ };
    im.onerror = () => { B.ld = 0; console.warn('town boat: missing assets/townboat/ship.png'); }; im.src = 'assets/townboat/ship.png?v=' + v('assets/townboat/ship.png'); }
  return null; }
const tb3 = () => !!(window.W3D && !W3D.dead);   // (23 Dec 2026) the 3D town has her in cubes (island/spinwheel.js SHIP3), either ship in the one berth: the plank at y 397, her deck from x 616 on
function townBoatObj() { if (!XMAS || tb3()) { if (XMAS) tbPic(); return null; } const B = TOWN_BOAT;
  if (Math.abs(cam.x + cam.lw / 2 - 630) > 500 || Math.abs(cam.y + cam.lh / 2 - B.y) > 600) return null;
  const P = tbPic(); if (!P) return null; const t = performance.now(), bob = Math.round(Math.sin(t * .0026) * .8), bx = P.x, by = B.y - P.h - bob;
  if (bx > cam.x + cam.lw + 2 || by > cam.y + cam.lh + 2 || bx + P.w < cam.x - 2 || by + P.h < cam.y - 2) return null;
  const me = WL.me, onPl = me && me.loc < 0 && tbOnPlank(me, P);   // (crossing the plank: you draw over her, not under)
  return {img: P.c, x: bx, y: by, base: onPl ? me.y - 1 : B.y - P.base, after() {   // the water lapping round her: light foam pixels along her lowest edge only, drifting
    tbPlankDraw(P);
    const bt = P.bot, ph = Math.floor(t / 220), sx = X(bx), sy = Y(by); lx.fillStyle = '#e8f6ff';
    for (let c = 0; c < bt.length; c++) { const r = bt[c]; if (r < P.cut || (c + ph) % 4 === 0 || (c * 7 + ph) % 9 === 0) continue; lx.fillRect(sx + c, sy + r + 1, 1, 1); }
    lx.fillStyle = '#b9dcf5'; for (let c = 0; c < bt.length; c += 2) { const r = bt[c]; if (r < P.cut || (c + ph) % 3) continue; lx.fillRect(sx + c + 1, sy + r + 2, 1, 1); } }}; }
{ const to = treeObjs; treeObjs = function () { const r = to.apply(this, arguments); try { const o = townBoatObj(); if (o) r.push(o); } catch (e) { console.error(e); } return r; }; }
// the DEEP SEA tag: index.html draws it right after the FISH tag (on top of everyone), the same little tag, wider
window.townBoatTag = t => { if (!XMAS) return; const P = (tbMine() ? TOWN_BOAT.tide : TOWN_BOAT.img); if (!P || !P.tag) return; seaTag(P.tag[0], P.tag[1], 'DEEP SEA', '#4f9be0', t); };
function townBoatGo() { const now = performance.now(), m = WL.me; if (!m || now - TOWN_BOAT.t < 600 || OC.going || WL.fading) return;   // (8 Dec: 600 ms, only against a double tap; a refusal no longer holds the next try back)
  m.path = []; m.todo = null; m.walk = false; m.dir = 'back';
  if (!seaRod()) { tbNoRod(); return; }
  TOWN_BOAT.t = now;
  if (!OC.J) { OC.going = true; seaWait(seaLoad().then(() => { if (!OC.J) throw new Error('no sea'); }), () => { TOWN_BOAT.t = 0; townBoatGo(); }).then(() => { OC.going = false; TOWN_BOAT.t = 0; townBoatGo(); }, () => { OC.going = false; }); return; }   // (the sea's own json not in yet: fetched again, then on)
  const mine = tbMine() && !!TOWN_BOAT.tide;   // (she has to be the one you boarded)
  OC.going = true; seaWait(Promise.all([seaArt(), mine ? swArt() : null]), () => { TOWN_BOAT.t = 0; townBoatGo(); })
    .then(() => { OC.going = false; if (WL.me && WL.me.loc < 0 && scene === scenes.town) { TOWN_BOAT.ride = mine; OC.from = 'town'; wlDoor(SEA); } }, () => { OC.going = false; seaArtStale(); }); }
/* (7 Dec, his ask) THE GANGPLANK: "add a board that allows people to walk over the edge of the boat so they can board it. and pressing the boat walks the
   person over that board to go to the deep seas, not walking on the jetty". A plank from the snow over the water gap onto her deck at the stern (the crate
   that stood there was painted over with deck boards). Tap her, or walk right off the snow onto the plank: you walk to its end on the snow, then over it
   onto her deck, then the ride out. No deep rod: you stop at the plank and the line above. */
const TB_PLANK = {x0: 570};   // x0: its end on the snow (the town's walk mask stops at x 580); tbY: your feet along it (onto the big ship's stern deck, or the Black Tide's deck above her stern windows). It reaches TB_PLANK_IN px onto the deck
const TB_PLANK_IN = 22, tbY = P => P && P === TOWN_BOAT.tide && !tb3() ? 366 : 397;
const tbPlankEnd = P => tb3() ? 614 : P.x + TB_PLANK_IN;
const tbOnPlank = (m, P) => m.x > TB_PLANK.x0 - 4 && m.x < tbPlankEnd(P) + 8 && Math.abs(m.y - tbY(P)) < 9;
function tbPlankDraw(P) { const x0 = X(TB_PLANK.x0 - 4), x1 = X(tbPlankEnd(P) + 4), y0 = Y(tbY(P) - 4), w = x1 - x0, h = 6;
  lx.fillStyle = 'rgba(16,30,70,.35)'; lx.fillRect(x0 + 2, y0 + h, w - 2, 2);   // its shadow on the water and the deck
  lx.fillStyle = '#2a1a1e'; lx.fillRect(x0, y0, w, h);                              // the outline
  lx.fillStyle = '#9b6338'; lx.fillRect(x0 + 1, y0 + 1, w - 2, h - 2);              // the wood
  lx.fillStyle = '#c08350'; lx.fillRect(x0 + 1, y0 + 1, w - 2, 1);                  // the light along its top edge
  lx.fillStyle = '#6e4226'; lx.fillRect(x0 + 1, y0 + h - 2, w - 2, 1);              // the dark along its bottom edge
  for (let x = x0 + 5; x < x1 - 2; x += 6) lx.fillRect(x, y0 + 1, 1, h - 2); }     // the cleats across it
/* (8 Dec 2026, his note: "make it so they can walk on the board and to the ship, right now theres a bug that isnt letting me walk on the board so i have to tap
   the ship. even then it doesnt always work"). WHAT WAS WRONG: the plank was never floor (the town's walk grid stops at x 580), so the stick could not step onto
   it; pushing right at its end set a path over it, but the stick clears your path every frame it is held, so you stood there, and a flag (tbBoarding) stayed
   set for 6 s, so a tap in that time did nothing; a refusal held the boat for 1.5 s; and a picture that never came left OC.going set for good.
   NOW: the plank and TB_DECK px of her deck past its end ARE FLOOR (tbGrid: one row of the town's walk grid, the forest.js way, put back exactly as it was if
   she changes), so the stick and the path finder both go over it. Walk (or tap) onto it: no deep rod, you are stopped at its foot and set back on the snow
   (tbNoRod); with one, the step onto her deck at its far end is the boarding (tbStep, once each time you get there). Coming at it a little above or below
   with the stick, you are drawn in to its middle; on it, you walk its middle. A tap on her or the plank: over the plank (one path) and aboard (tbTap). */
const TB_DECK = 6;
const tbHome = () => [TB_PLANK.x0 - 6, tbMine() && !tb3() ? 366 : 397];   // on the snow just off the plank's foot (SEH.back)
const TBW = {g: null, y: 0, x1: 0, was: null, arm: true, say: 0, lt: 0};
function tbGrid() { if (typeof TOWNG === 'undefined') return; const P = XMAS && tbPic(), y = P ? tbY(P) : 0, x1 = P ? tbPlankEnd(P) + TB_DECK : 0;
  if (TBW.g === TOWNG && TBW.y === y && TBW.x1 === x1) return;
  if (TBW.g === TOWNG && TBW.was) for (const [i, v] of TBW.was) TOWNG[i] = v;   // (the old row as it was)
  TBW.g = TOWNG; TBW.y = y; TBW.x1 = x1; TBW.was = null; if (!P || !TOWNG) return;
  const gy = Math.floor(y / TG), cells = []; for (let gx = Math.floor((TB_PLANK.x0 + MAPX) / TG); gx <= Math.floor((x1 + MAPX) / TG); gx++) cells.push(gy * TGW + gx);
  TBW.was = cells.map(i => [i, TOWNG[i]]); for (const i of cells) TOWNG[i] = 1; }   // (TOWNC, the cars' grid, is left alone: no driving aboard)
function tbNoRod() { const now = performance.now(); if (now - TBW.say > 1200) { TBW.say = now; sfx('nope'); wlSay('You need a Titanium Rod or above to go to the Deep Seas', 'bad'); } }
// the stick: what joyStep did this frame, then drawn in to the plank's middle, stopped at its foot without a rod, aboard at its far end
function tbStep(m, dt) { const P = XMAS && m && m.loc < 0 && !WL.fading && tbPic(); if (!P) return; tbGrid();
  const y = tbY(P), x0 = TB_PLANK.x0, end = tbPlankEnd(P), J = joyVec(), on = m.x > 581 && m.x < end + TB_DECK + 2 && Math.abs(m.y - y) < 7, sp = (typeof wlSpd === 'function' ? wlSpd(m) : 60) * dt;
  if (J && !m.path.length && !m.ko && !m.seat) {
    if (!on && J.x > .35 && m.x > x0 - 2 && m.x < 584 && Math.abs(m.y - y) < 14) { m.y += clamp(y - m.y, -sp * J.x, sp * J.x); }   // (at the foot of it, a little off: drawn in onto it)
    else if (on && Math.abs(m.y - y) > .01) m.y += clamp(y - m.y, -sp, sp); }   // (on it: its middle)
  if (on && !m.path.length && !seaRod()) { m.x = 577; m.y = y; m.walk = false; m.dir = 'left'; tbNoRod(); return; }   // no deep rod: not one step onto it
  if (m.x < end - 6) TBW.arm = true;
  if (on && TBW.arm && m.x >= end - 2 && !m.path.length && !OC.going) { TBW.arm = false; m.x = Math.max(m.x, end); m.y = y; townBoatGo(); } }
// a tap on her (or the plank): over the plank and aboard (no deep rod: to its foot, and the line)
function tbTap(m) { const P = tbPic(); if (!P || OC.going || WL.fading) return; tbGrid(); const y = tbY(P), end = tbPlankEnd(P);
  if (!seaRod()) { wlGo(m, TB_PLANK.x0 + 6, y, () => { m.dir = 'right'; tbNoRod(); }); return; }
  TBW.arm = false; wlGo(m, end + 2, y, () => { m.dir = 'right'; townBoatGo(); }); if (!m.path.length && !m.todo && Math.hypot(m.x - end - 2, m.y - y) > 3) m.path = [[TB_PLANK.x0 + 6, y], [end + 2, y]], m.todo = () => townBoatGo(); }   // (no way found on the grid, ever: straight over it)
{ const tp = southTownTap;
  southTownTap = (m, x, y) => { const P = XMAS && tbPic(); if (P && tb3() ? x > 604 && x < 676 && y > 150 && y < 432 || x >= TB_PLANK.x0 - 4 && x <= 604 && Math.abs(y - 397) < 9 : P && ((x >= P.x && x < P.x + P.w && y > TOWN_BOAT.y - P.h && y < TOWN_BOAT.y + 1) || (x >= TB_PLANK.x0 - 4 && x < P.x + 4 && Math.abs(y - tbY(P)) < 9))) { tbTap(m); return true; } return tp(m, x, y); }; }
{ const fr = scenes.town.frame; scenes.town.frame = function (dt, t) { const r = fr.call(this, dt, t); try { const m = WL.me; if (m && m.loc < 0) tbStep(m, Math.min(.05, dt || 0)); } catch (e) { console.error(e); } return r; }; }
/* THE RIDE OUT ON YOUR BLACK TIDE: the usual ride (OC.cut) with her in the big ship's place. She is brought out of her berth to open water off the big ship,
   bow to the north, you at her wheel and sailing (OC.sail, the way you board her); the ride's camera, wake and anchor follow her (OC.cutS: her box) instead
   of the big ship, and when it ends you are sailing her. The next time you come out she is back at her berth (shipw.js swPlace). */
const TB_RIDE = [SHIP_AT[0] + 560, SHIP_AT[1] + 140];
{ const en = SEH.enter; SEH.enter = function (was) { const r = en.apply(this, arguments); const ride = TOWN_BOAT.ride; TOWN_BOAT.ride = false;
    try { const B = typeof BTD !== 'undefined' && BTD.ship, m = WL.me; if (ride && OC.cut && B && m && tbMine()) { const F = OC.fleet; if (!F.includes(B)) F.push(B);
      B.lock = false; B.x = TB_RIDE[0]; B.y = TB_RIDE[1]; B.a = -Math.PI / 2; B.v = 0; B.av = 0; OC.boat = B; OC.sail = true; OC.tgt = null; OC.auto = null;
      m.x = B.x; m.y = B.y; m.path = []; m.todo = null; m.walk = false; const V = ves(B); OC.cutS = {x: B.x - V.hw, y: B.y - Math.round(V.bow * SEA_DSQ), w: V.hw * 2, h: Math.round((V.bow + V.stern) * SEA_DSQ)}; OC.camOk = false; } } catch (e) { console.error(e); }
    return r; }; }

/* ---------- start: one small json (the masks, where things are). The pictures wait until you set off ---------- */
function seaLoad() { if (OC.J) return Promise.resolve(); if (OC.jsonP) return OC.jsonP;   // (8 Dec) asked again only if it never came (townBoatGo), and never set up twice
  return OC.jsonP = fetch('assets/sea/sea.json?v=' + (typeof av === 'function' ? av('assets/sea/sea.json') : BUILD)).then(r => r.json()).then(J => { if (OC.J) return; seaSetup(J); seaNet(); seaFishReg(); }).catch(e => { OC.jsonP = null; console.warn('sea', e); }); }

/* ---------- (8 Dec 2026, his ask) THE LOADER AT SEA: "screen freezes in the deep sea. if its loading, add the loader on the screen with a low opacity dark
   screen like we have when launching the app. my friends app kept freezing and he had to restart multiple times."
   The launch screen's own #loader (the two runners), on a low-opacity dark screen over the game, never for a blink (250 ms in). (22 Dec: the whole game waits this way now: index.html ldHold, ldWait, ldFail.) Shown:
     seaWait   while the sea is wanted and not in yet: the town ship (and The Black Tide's pictures), the lake's boat. Over SLD_MAX s, or a picture that
               fails: "Try again" (does it again) and Close, instead of a screen that waits forever (a picture that never came is asked for again: seaArtStale).
     seaNeed   at sea, while something right in front of you is not drawn yet: the big ship, the hull you are in, an island you are about to touch (its
               picture still coming). You wait where you are (wlStep) until it is in; over SLD_MAX s, "Try again" (asks for all of it again).
   (The freeze itself, the ships' bake queues on an iPhone, is the stand-in at the top of this file; The Black Tide's own baking: shipw.js swPump.) ---------- */
const SLD_MAX = 20, SLD = {on: 0, off: null, need: '', needT: 0, waits: 0};
// 1 = the loader, 2 = Try again and Close, 0 = neither
function seaLd(s, retry) { if (SLD.off) { SLD.off(); SLD.off = null; } if (SLD.on === 2 && s !== 2) ldFailOff(); SLD.on = s; if (s === 1) SLD.off = ldHold({after: 0});
  else if (s === 2) ldFail(() => { SLD.on = 0; SLD.needT = 0; if (retry) retry(); }, () => { SLD.on = 0; SLD.needT = -1e9; }); }   // (Close at sea: no loader again for what is missing; you can sail on, and come back)
// wait for p with the loader up (after 250 ms), at most ms; on a failure or the time running out: "Try again" (retry)
function seaWait(p, retry, ms) { SLD.waits++; const done = () => { SLD.waits--; }; return ldWait(p, {max: ms || SLD_MAX * 1000, retry}).then(v => { done(); return v; }, e => { done(); console.warn('sea loading', e); throw e; }); }
// a download that never came back: forgotten, so the next try asks again (not the same request, waiting for ever)
function seaArtStale() { if (window.SEA3F) SEA3F.again(); if (!OC.J) OC.jsonP = null; if (!OC.layers) OC.art = null; if (typeof BTD !== 'undefined' && BTD.art && !BTD.im) BTD.art = null; }
// what is missing right in front of you at sea ('' = nothing)
function seaNeed(m, t) { if (!OC.J || OC.cut || !m || m.loc !== SEA) return '';
  if (!OC.layers) { seaArt().catch(() => {}); return 'ship'; }
  if (sea3()) return SEA3F.need(m);
  if ((OC.sail || OC.dock) && !seaHull(OC.boat, t)) { const V = ves(OC.boat); if (V.need) V.need(); return 'hull'; }
  const x = OC.sail ? OC.boat.x : m.x, y = OC.sail ? OC.boat.y : m.y;
  for (const k in OC.J.isles) { const I = OC.J.isles[k]; if (x > I.x - 150 && x < I.x + I.w + 150 && y > I.y - 150 && y < I.y + I.h + 150) { const A = OC.isle[k]; if (!A || !A.ok) { isleArt(I); return 'isle'; } } }
  return ''; }
function seaNeedOff() { SLD.need = ''; SLD.needT = 0; if (!SLD.waits) seaLd(0); }
function seaNeedTick(m, dt, t) { const now = performance.now(); if (now - (SLD.seen || 0) > 400) SLD.came = now; SLD.seen = now;   // (just come in from another place: the loader at once, not a third of a second of empty sea first)
  if (SLD.waits) return; const k = seaNeed(m, t);
  if (!k) { if (SLD.need) seaNeedOff(); else SLD.needT = 0; return; }
  if (k !== SLD.need) { SLD.need = k; if (SLD.needT > 0) SLD.needT = 0; } SLD.needT += dt;
  if (SLD.needT > SLD_MAX) { if (SLD.on !== 2) seaLd(2, () => { seaArtStale(); for (const q in OC.isle) if (!OC.isle[q].ok) delete OC.isle[q]; OC.propsAsk = {}; if (window.pqArt) try { pqArt(); } catch (e) {} SLD.need = ''; }); }
  else if (SLD.needT > (now - SLD.came < 1500 ? .03 : .35) && SLD.on !== 1) seaLd(1);
  if (SLD.needT < 0) SLD.need = ''; }   // (closed: you go on without it)
{ const f = SEH.frame; SEH.frame = function (m, people, dt, t) { const r = f.apply(this, arguments); try { seaNeedTick(m, Math.min(.1, dt || 0), t); } catch (e) { console.error(e); } return r; }; }
// the lab: seaLab() on the ship | 'cut' the ride out | 'sail' in your boat | 'cay' / 'rock' in your boat beside that island | 'swim' just jumped in off Coconut Cay |
// 'shark' just jumped in far out, a fin on its way | 'reset' forget the lab's islands and chests
window.seaLab = k => { const m = WL.me; if (!m || !OC.J) return 'not ready';
  if (k === 'reset') { for (const q in SEALAB) delete SEALAB[q]; try { localStorage.removeItem('m2lab_sea'); } catch (e) {} OC.isl = {}; OC.ch = {}; return OC; }
  seaArt().then(() => { const go = () => { if (k === 'swim' || k === 'shark') return seaLabSwim(k); if (k === 'sail' || OC.J.isles[k]) { OC.boat = OC.mine; OC.sail = true; const I = OC.J.isles[k], q = I ? OC.moors.find(q => q.isle === I && !q.big) || OC.moors.find(q => q.isle === I) : OC.moors[0]; OC.boat.x = q.x + (I ? 0 : 40); OC.boat.y = q.y + (I ? 60 : 0); OC.boat.a = -Math.PI / 2; OC.boat.v = 0; m.x = OC.boat.x; m.y = OC.boat.y; OC.camOk = false; } };
    if (m.loc === SEA) { if (OC.cut) cutEnd(true); seaLeaveDeck(); OC.sail = false; OC.hop = OC.dock = OC.dig = null; OC.fin = OC.bite = null; OC.daze = 0; OC.title = null; if (!k || k === 'cut') { OC.boat = OC.mine; seaMoorBoat(0); m.x = SEH.spawn[0]; m.y = SEH.spawn[1]; m.path = []; m.dir = 'back'; OC.camOk = false; }   /* (the ride out always starts from the deck, wherever you were) */
      if (k === 'cut') cutStart(); else go(); return; }
    OC.noCut = k !== 'cut'; const t0 = performance.now(), iv = setInterval(() => { if (WL.me && WL.me.loc === SEA && !WL.fading) { clearInterval(iv); go(); } else if (performance.now() - t0 > 6000) clearInterval(iv); }, 60); wlDoor(SEA); }); return OC; };
/* THE LAB'S SEA MENU (1 Dec, his ask: "add these scenes and locations to the lab so i can test": he taps, he does not type). Only with ?lab: one more tab
   at the bottom, "Sea", beside fishing.js's "Fish". It opens a small menu in the game's own modal and buttons. Every button works from any screen and
   needs no rod: on this computer (LABLOCAL) the lab is handed a Titanium Rod in its own fishing state (LABF.rods, never the server), so the deep can be
   fished from the deck at once. "Deep rods + crystals" hands out all three deep rods and 20 crystals the same way (LABF / LABM). */
if (typeof LAB !== 'undefined' && LAB) (() => {
  const local = typeof LABLOCAL !== 'undefined' && LABLOCAL;
  const rods = ids => { if (!local || typeof LABF === 'undefined' || typeof KIT === 'undefined') return; LABF.rods = LABF.rods || [];
    for (const id of ids) { if (!LABF.rods.includes(id)) LABF.rods.push(id); if (!KIT.rods.includes(id)) KIT.rods.push(id); }
    const cur = RODS.find(r => r.id === KIT.rod); if (!cur || !cur.deep) KIT.rod = ids[ids.length - 1]; try { localStorage.setItem('m2lab_fish', JSON.stringify(LABF)); } catch (e) {} };
  const run = k => { rods(['titanium']); const f = () => seaLab(k); if (scene === scenes.town && WL.me) f(); else go('town', () => setTimeout(f, 450)); };
  const pq = k => () => { rods(['titanium']); if (window.pirateLab) pirateLab(k); else toast('pirate.js is not loaded'); };   // THE PIRATE QUEST (batch 2, pirate.js): each puts the lab's player at that point of it, with what they need
  const ACT = [['Ship deck', () => run()], ['Ride out', () => run('cut')], ['Sail', () => run('sail')], ['Coconut Cay', () => run('cay')], ['Gull Rock', () => run('rock')], ['Swim (Cay)', () => run('swim')], ['Shark', () => run('shark')],
    ['Quest: next cast = bottle', pq('cast')], ['Quest: bottle', pq('bottle')], ['Quest: Blight', pq('blight')], ['Quest: ship patched', pq('patched')], ['Quest: at Amethyst Cay', pq('cay')], ['Quest: after the fight', pq('after')], ['Quest: reset', pq('reset')],
    ['Amethyst Cay: jetty', () => { rods(['titanium']); if (window.amethystLab) amethystLab('jetty'); else toast('amethyst.js is not loaded'); }], ['Amethyst Cay: summit', () => { rods(['titanium']); if (window.amethystLab) amethystLab('summit'); else toast('amethyst.js is not loaded'); }],   /* (amethyst.js: the whole island) */
    ['Reset sea', () => { if (OC.J) seaLab('reset'); try { localStorage.removeItem('m2_sea_seen'); } catch (e) {} OC.seen = false; toast('Sea reset'); }],
    ['Deep rods + crystals', () => { rods(['titanium', 'diamond', 'iridescent']); if (local && typeof LABM !== 'undefined' && typeof GOLD !== 'undefined') { if (!GOLD.local) { GOLD.local = true; if (LABM.gold == null) { LABM.gold = GOLD.n; LABM.cry = GOLD.cry; LABM.pick = GOLD.pick; } }
        LABM.cry = (LABM.cry | 0) + 20; GOLD.cry = LABM.cry; try { localStorage.setItem('m2lab_mine', JSON.stringify(LABM)); } catch (e) {} if (typeof goldChip === 'function') goldChip(); } toast(local ? '3 deep rods, +20 crystals' : 'Only in the lab on this computer'); }]];
  const ref = $('#beerModal'), d = document.createElement('div'); d.className = 'modal panel'; d.id = 'seaLabModal';   // the game's own panel (as the Blackjack question and the lab's Quest list wear it)
  d.innerHTML = '<div class="slh">THE SEA (LAB)</div><div class="slg">' + ACT.map(([n], i) => `<button class="btn dark" data-i="${i}">${n}</button>`).join('') + '</div><button class="btn red" id="seaLabX">Close</button>';
  ref.parentNode.insertBefore(d, ref);
  d.onclick = e => { const b = e.target.closest('button'); if (!b) return; d.classList.remove('on'); sfx('click'); if (b.dataset.i != null) try { ACT[+b.dataset.i][1](); } catch (er) { console.error(er); toast(er.message); } };
  const st = document.createElement('style'); st.textContent = '#seaLabModal{z-index:30}#seaLabModal .slh{font-size:12px;letter-spacing:2px;opacity:.75;margin:0 0 8px;text-align:center}#seaLabModal .slg{display:grid;grid-template-columns:repeat(2,1fr);gap:6px;margin-bottom:8px;max-height:calc(100vh - 260px);max-height:calc(100dvh - 260px);overflow-y:auto;overscroll-behavior:contain;touch-action:pan-y;-webkit-overflow-scrolling:touch;padding-right:2px}#seaLabModal .btn{font-size:14px;padding:7px 4px 9px;white-space:normal;line-height:1.15;min-height:36px}#seaLabX{width:100%}'; document.head.appendChild(st);
  const b = document.createElement('button'); b.className = 'btn'; b.textContent = 'Sea'; b.id = 'seaLabTab'; b.onclick = () => { document.querySelectorAll('.modal.on').forEach(q => q.classList.remove('on')); d.classList.add('on'); sfx('click'); }; $('#tabs').appendChild(b);
})();
