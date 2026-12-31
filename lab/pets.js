/* ================= PETS (28 Nov 2026, his ask; batch 2 of the keep-playing plan) =================
   A pet follows you wherever you walk. It does nothing else (his pick: for showing off only, no boosts).
   The four are SPRITE STACKS (his call: "the sprite stack 3D style", "in our style and shading"), modelled in code by tools/make_pets.py and
   drawn by the game's own stackFrame, so they turn in real 3D like the Alien and the Getaway Car. assets/pets/<id>.png, pets.json.
   You buy one with CRYSTALS (his rule: buying pets costs crystals). (4 Dec, his call: "move the pets to the shop") They are sold in the Shop's
   CRYSTAL SHOP, PETS tab (cx.js draws the cards with window.PETSHOP below); the Collection no longer sells them, and your owned pets show in the
   Inventory's OWNED tab (window.petsOwnedList / petDraw / petFollow). The server keeps what you own and which
   one is out (functions/keep.js: petBuy, petSet; wallet.pets = {id: 1}, wallet.pet = the one following you).
   Other players see your pet: its id rides in what you already send about yourself (index.html netM: pt), and each phone walks it after you itself.
   EGGS (28 Nov, his ask): a rock you break in the mine, or a fish you land at the lake, may now and then leave a PET EGG (the server rolls: functions/
   keep.js eggRoll). You carry one at a time. It sits first in the shop's PETS tab with how long is left; after an hour, tap Hatch: a pet you do not have yet
   (the rarer ones less often), or 2 crystals if you have all four. */
(() => {
  /* id: [name, crystals, what it does]. The prices are mine (he gave none): the same list as the server's PETS. */
  const PETS = {alien: ['Blob', 2, 'A little alien that hops after you.'], chicken: ['Don Cluck', 3, 'A mafia chicken that waddles after you.'],
    golem: ['Crag', 8, 'A crystal golem that walks on his fists like a gorilla.'], dragon: ['Shard', 12, 'A crystal dragon that flies after you.'],
    kraken: ['Baby Kraken', null, 'A baby kraken that swims after you.'],
    duck: ['Clockwork Duck', null, 'A clockwork duck that waddles after you.']};   /* (31 Dec 2026) not for sale: June and Ted give him (functions/park.js pkMad, the end of the lake in Parkville) */   /* (18 Dec 2026) no price = NOT FOR SALE: the pirate quest gives it (functions/pqrewards.js grant). The shop shows it only once it is yours */   // (the flame skull was made, then taken out: his word, "looks bad")
  const P = {id: null, own: {}, x: 0, y: 0, loc: null, a: 0, moving: false, last: 0, ready: {}, egg: null};
  const EGG_MS = 60 * 60000;   // the server's own (functions/keep.js)
  const EGG = (() => { const R = ['...KKKK...', '..KWWWWK..', '.KWWYYWWK.', '.KWYYWWWK.', 'KWWWWWPPWK', 'KWPPWWWPWK', 'KWWPWWWWWK', 'KSWWWWYYSK', '.KSWWWYSK.', '.KSSWWSSK.', '..KKSSKK..', '....KK....'],
      C = {K: '#181425', W: '#fff7e6', Y: '#ffd25e', P: '#c79bff', S: '#d9c9a8'}, c = mk(10, R.length), x = c.getContext('2d'); R.forEach((r, y) => [...r].forEach((ch, i) => { if (C[ch]) { x.fillStyle = C[ch]; x.fillRect(i, y, 1, 1); } })); return c; })();   // a speckled egg, in the style of his icons
  const eggLeft = () => P.egg ? Math.max(0, (+P.egg.t || 0) + EGG_MS - Date.now()) : 0;
  const key = id => 'pet_' + id;

  // the strips: each one is registered as a stack the moment its picture is in (px: 1 = at the cast's own pixel size)
  fetch('assets/pets/pets.json?v=' + BUILD).then(r => r.json()).then(M => { for (const id in M) { if (!PETS[id]) continue; const m = M[id];
    STACK[key(id)] = {s: m.s, n: m.n, squash: m.squash, hover: 0, ground: 1, px: 1, rows: m.rows || 1};
    load('stack/' + key(id), 'assets/pets/' + id + '.png').then(() => { P.ready[id] = true; if (P.id === id) warm(id); petsPaint(); }).catch(() => {}); } }).catch(() => {});

  /* HOW EACH ONE MOVES (his asks, 28 Nov). The strips carry the pictures (tools/make_pets.py: FRAMES); this says which one, and where it is drawn.
       Blob HOPS: an arc up and down as he goes, squashed flat the moment he lands.
       Don Cluck WADDLES: one foot then the other, his whole body rocking left and right as he turns a little each step.
       Crag walks on his hands and feet LIKE A GORILLA: fist and far foot forward together, then the other pair.
       Shard FLIES: held above the ground, wings beating all the time (slower when it hangs still), its shadow on the ground under it.
     Each returns {row, lift (px off the ground), yaw (a turn added to its heading, in 48ths), sway (px sideways), shadow (true = draw one)}. */
  const MOVE = {
    alien: (t, mv) => { if (!mv) return {row: 0, lift: 0}; const p = (t * .009) % Math.PI, up = Math.sin(p); return {row: up < .22 ? 1 : 0, lift: Math.round(up * 8), shadow: true}; },
    chicken: (t, mv) => { if (!mv) return {row: 0, lift: 0}; const k = Math.sin(t * .016); return {row: k > 0 ? 1 : 2, lift: Math.abs(k) > .8 ? 1 : 0, yaw: Math.round(k * 3), sway: Math.round(k * 1.5)}; },
    golem: (t, mv) => mv ? {row: [1, 0, 2, 0][Math.floor(t / 150) % 4], lift: Math.floor(t / 150) % 2 ? 0 : 1} : {row: 0, lift: 0},
    dragon: (t, mv) => ({row: [0, 1, 2, 1][Math.floor(t / (mv ? 85 : 130)) % 4], lift: 10 + Math.round(Math.sin(t * .004) * 2), shadow: true}),
    /* the Baby Kraken SWIMS through the air like a squid: arms out, arms in, and it rises a little on each stroke (slow and bobbing when it hangs still) */
    kraken: (t, mv) => { const p = (t / (mv ? 520 : 1100)) % 1, row = p < .3 ? 0 : p < .45 ? 1 : p < .7 ? 2 : 1; return {row, lift: 4 + Math.round(Math.sin(p * Math.PI * 2 - 1.2) * (mv ? 2 : 1)), shadow: true}; },
    /* the Clockwork Duck WADDLES, wider than Don Cluck, and the key in his back goes round (slowly when he stands) */
    duck: (t, mv) => { if (!mv) return {row: Math.floor(t / 620) % 2 ? 3 : 0, lift: 0}; const k = Math.sin(t * .014); return {row: k > 0 ? 1 : 2, lift: Math.abs(k) > .8 ? 1 : 0, yaw: Math.round(k * 4), sway: Math.round(k * 2)}; }};
  /* (8 Dec 2026, his note: walking with a pet made his phone choppy) Measured: every angle the pet had not turned to before was built right then, in the
     middle of a frame (6-7 ms on a desktop, several times that on a phone), 20-47 of them in ten seconds of walking. Now all of a pet's angles are built
     in the background (stackWarm: a few at a time, the way it faces first) the moment it is out, and until an angle is ready the nearest ready one is drawn.
     A frame never waits for a build. */
  const warm = id => { const pf = typeof WL !== 'undefined' && WL.me && WL.me.pf; if (id && PETS[id] && P.ready[id] && STACK[key(id)]) stackWarm(key(id), STACK[key(id)].rows || 1, pf ? Math.round((pf.a || 0) / (Math.PI * 2) * 48) : 0); };
  const frame = (id, row, ai) => { const D = STACK[key(id)]; if (!D || !P.ready[id]) return null; const k = key(id), R = D.rows || 1; row = Math.min(row | 0, R - 1);
    if (stackHas(k, row, ai)) return stackFrame(k, row, ai);
    stackWarm(k, R, ai);
    for (const r of row ? [row, 0] : [0]) for (let d = 1; d <= 24; d++) { if (stackHas(k, r, (ai + d) % 48)) return stackFrame(k, r, (ai + d) % 48); if (stackHas(k, r, (ai - d + 48) % 48)) return stackFrame(k, r, (ai - d + 48) % 48); }
    return stackFrame(k, row, ai); };   // nothing of it built yet: this one now (once)
  const SHADOW = (() => { const c = mk(15, 6), x = c.getContext('2d'); x.fillStyle = 'rgba(15,11,30,.38)'; x.fillRect(3, 0, 9, 6); x.fillRect(1, 1, 13, 4); x.fillRect(0, 2, 15, 2); return c; })();   // a small solid oval (no blur: the game's shadows are hard-edged)

  /* FOLLOWING: it trots after you and stops a little way behind; it turns to face the way it is going. If you leave the place it is in
     (a door, the South) it is simply beside you again on the other side. */
  /* (his note, 28 Nov: "a slight delay in the pets following you and the walk start and stop") It does not move the instant you do: it notices you have
     gone (GO further than it likes), waits a beat (WAIT), then picks up speed; and when you stop it runs on a little and slows down to a halt beside you,
     never dead on the spot. S.v = how fast it is going now, eased towards how fast it wants to go.
     (28 Nov, his ask: "make other players see your pet") S is kept on whoever it follows (e.pf), so every player in the place has their own. */
  function step(S, m, t) { const dt = Math.min(.05, (t - (S.last || t)) / 1000 || 0); S.last = t;
    if (S.loc !== m.loc || Math.hypot(S.x - m.x, S.y - m.y) > 150) { S.loc = m.loc; S.x = m.x - 14; S.y = m.y + 2; S.v = 0; S.go = false; S.wait = 0; S.a = S.a || 0; }
    const dx = m.x - S.x, dy = m.y - S.y, d = Math.hypot(dx, dy) || 1, KEEP = 20, GO = 30, WAIT = .32;
    if (!S.go) { if (d > GO) { S.wait = (S.wait || 0) + dt; if (S.wait >= WAIT) S.go = true; } else S.wait = 0; }
    else if (d <= KEEP) { S.go = false; S.wait = 0; }
    const want = S.go ? Math.min(105, 34 + (d - KEEP) * 3.2) : 0;                 // further behind = faster, so it always catches up
    S.v = (S.v || 0) + (want - (S.v || 0)) * Math.min(1, dt * (S.go ? 4.5 : 6));   // ease in, ease out
    if (S.v < 2) S.v = 0;
    if (S.v > 0 && d > 14) { const k = Math.min(S.v * dt, d - 14);   /* never closer than 14: it stops beside you, not on you */ S.x += dx / d * k; S.y += dy / d * k; if (S.go) S.a = Math.atan2(dy, dx) - Math.PI / 2; }
    S.moving = S.v > 14; }
  function objs2(id, m, t) { if (!id || !PETS[id] || !m) return []; const S = m.pf || (m.pf = {}); step(S, m, t);
    const M = MOVE[id](t + (m.i | 0) * 137, S.moving), ai = ((Math.round(S.a / (Math.PI * 2) * 48) + (M.yaw | 0)) % 48 + 48) % 48, im = frame(id, M.row, ai); if (!im) return [];
    const D = STACK[key(id)], h = Math.round(D.s * D.squash), out = [];
    if (M.shadow) out.push({img: SHADOW, x: Math.round(S.x - 7), y: Math.round(S.y - 4), base: Math.round(S.y) - 1});   // under it, drawn first
    out.push({img: im, x: Math.round(S.x - im.width / 2 + (M.sway | 0)), y: Math.round(S.y - im.height + 2 + h / 2 - (M.lift | 0)), base: Math.round(S.y)});
    return out; }
  // each pet is one more thing in whatever scene is being drawn, sorted with the people: yours, and the pet of every other player in the same place
  { const ds = drawScene; drawScene = function (people, occ, img, objs) { const m = WL.me;
      if (m && people && people.includes && scene === scenes.town) { const t = performance.now(), add = [];
        if (P.id) add.push(...objs2(P.id, m, t));
        for (const e of WL.bots || []) if (e && e.remote && e.pet && e.loc === m.loc && !e.car) add.push(...objs2(e.pet, e, t));
        if (add.length) objs = [...(objs || []), ...add]; }
      return ds.call(this, people, occ, img, objs); }; }
  window.petOut = () => P.id;   // what netM() tells the others (index.html)

  // the wallet says what you own and which one is out
  { const wa = walletApply; walletApply = function (w) { wa(w); P.own = (w && w.pets) || {}; const had = !!P.egg; P.egg = (w && w.kit && w.kit.egg) || null;
      if (P.egg && !had && P.seen && window.itemGot) itemGot('A PET EGG', EGG, '255,210,94');   /* you just found one (not on the first wallet of the session) */ P.seen = true; const was = P.id; P.id = w && w.pet && PETS[w.pet] ? w.pet : null; warm(P.id); petsPaint(); if (was !== P.id && typeof netMove === 'function') netMove(); }; }   // tell the others the moment it changes

  /* ---------- what the shop and the Inventory use (4 Dec 2026: pets moved from the Collection to the Shop's crystal shop, his call) ----------
       PETSHOP.list()          every pet, cheapest first: {id, name, price, desc, own, out}
       PETSHOP.draw(c, id, t)  the pet walking on the spot, turning, at the bottom middle of canvas c (its own pixel size, 1:1)
       PETSHOP.drawEgg(c, t)   the egg you carry (it rocks once it can hatch); PETSHOP.egg() = null or {left: ms}
       PETSHOP.buy(id) / set(id or null) / hatch()   promises; each tells the server and then everyone listening
     window.petsOwnedList() = just the ones you own, for the Inventory's OWNED tab; petDraw(c, id, t) and petFollow(id or null) are the same
     as PETSHOP.draw / set. Anything that shows pets listens for the window event 'm2pets' and paints itself again. */
  const tell = () => { try { window.dispatchEvent(new Event('m2pets')); } catch (er) {} };
  function petsPaint() { tell(); }
  const list = () => Object.keys(PETS).map(id => ({id, name: PETS[id][0], price: PETS[id][1], desc: PETS[id][2], own: !!P.own[id], out: P.id === id})).filter(p => p.price != null || p.own).sort((a, b) => (a.price ?? 99) - (b.price ?? 99));
  function draw(c, id, t) { const x = c.getContext('2d'); x.imageSmoothingEnabled = false; x.clearRect(0, 0, c.width, c.height); if (!PETS[id]) return false;
    const M = MOVE[id](t, true), im = frame(id, M.row, Math.floor(t / 90) % 48); if (!im) return false;
    x.drawImage(im, Math.round((c.width - im.width) / 2 + (M.sway | 0)), c.height - im.height - (id === 'dragon' ? 2 : 0) - Math.min(4, (M.lift | 0) >> 1)); return true; }
  function drawEgg(c, t) { const x = c.getContext('2d'), wob = eggLeft() ? 0 : Math.round(Math.sin(t * .02) * 1.5); x.imageSmoothingEnabled = false; x.clearRect(0, 0, c.width, c.height);
    x.drawImage(EGG, Math.round((c.width - EGG.width * 2) / 2) + wob, c.height - EGG.height * 2 - 2, EGG.width * 2, EGG.height * 2); }   // the egg rocks when it is ready
  const got = id => { const shop = $('#shopModal'), back = shop && shop.classList.contains('on') && typeof openShop === 'function' ? () => openShop() : null;   // OK on the card goes back to the Shop
    if (window.itemGot && frame(id, 0, 0)) itemGot(PETS[id][0].toUpperCase(), frame(id, 0, 0), '140,220,255', back); };
  const cryNow = r => { if (r && typeof r.cry === 'number' && typeof GOLD !== 'undefined' && !GOLD.local) { GOLD.cry = r.cry; if (typeof goldChip === 'function') goldChip(); } };   // shown at once (the wallet follows)
  const out = id => { const was = P.id; P.id = id || null; warm(P.id); if (was !== P.id && typeof netMove === 'function') netMove(); };
  async function buy(id) { if (!PETS[id]) throw new Error('No such pet.'); const r = await srv('petBuy', {id}); P.own = Object.assign({}, P.own, {[id]: 1}); cryNow(r); out(id); sfx('rare'); got(id); tell(); }   // the server puts a new pet out at once
  async function set(id) { id = id && PETS[id] ? id : ''; await srv('petSet', {id}); out(id); sfx('click'); tell(); }
  async function hatch() { const r = await srv('eggHatch'); sfx('rare'); P.egg = null; if (r.pet && PETS[r.pet]) { P.own = Object.assign({}, P.own, {[r.pet]: 1}); out(r.pet); got(r.pet); } else if (r.cry) wlSay('+' + r.cry + ' crystals', 'good'); tell(); return r; }
  window.PETSHOP = {list, draw, drawEgg, buy, set, hatch, egg: () => P.egg ? {left: eggLeft()} : null};
  window.petsOwnedList = () => list().filter(p => p.own);
  window.petDraw = draw; window.petFollow = set;
  window.petFrame = id => (PETS[id] ? frame(id, 0, 0) : null);   // its picture from the front (loot.js: the Baby Kraken's YOU GOT card)
  setInterval(() => { if (P.egg && !eggLeft() && !P.eggTold) { P.eggTold = 1; tell(); } else if (eggLeft()) P.eggTold = 0; }, 5000);   // the egg just became ready to hatch
  window.eggLab = ago => { P.egg = ago == null ? null : {t: Date.now() - ago}; petsPaint(); };   // the lab: an egg found `ago` ms ago
  window.petsLab = (id, own) => { P.own = own || {alien: 1, chicken: 1, golem: 1, dragon: 1, kraken: 1, duck: 1}; P.id = id || null; warm(P.id); petsPaint(); if (typeof netMove === 'function') netMove(); if (window.LABBANK && LABBANK.on) LABBANK.edit(w => { w.pets = Object.assign({}, P.own); if (P.id) w.pet = P.id; else delete w.pet; }); };   // the lab: try a pet without buying it
})();
