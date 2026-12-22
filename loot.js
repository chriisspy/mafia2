/* ================= THE PIRATE QUEST'S REWARDS (2 Dec 2026, World Update 3, batch 6) =================
   Blight is gone (blight.js, the very end): window.pqRewardsShow() hands over the five rewards, one YOU GOT card after another (mine.js itemGot,
   the same card as every quest thing):
     THE BLACK TIDE        his flagship, now yours (shipw.js draws her card: window.shipwCard() -> {name, canvas}; a stand-in until it exists)
     BANE OF BLIGHT        a title: the gold tag the TITLES row and the leaderboard show (keep.js / functions/keep.js SETS, id 'blight')
     THE CAPTAIN'S CABIN   a room with its own hut, the Temple's way (wallet.own.r_captain; index.html ROOMS r_captain hut:'captain', CABIN_THEMES.captain;
                           assets/rooms/captain.png, assets/cabins/captain.png; his pick B, 2 Dec)
     (18 Dec 2026, his call: the BRINEKIN TIDE LORD outfit is no longer a reward. Whoever has it keeps it: SKINS + STACK.brinekin stay.)
     GHOST PIRATE          (3 Dec, his ask) an outfit like Captain Hale's crew, 3D (wallet.own.ghostpirate; SKINS + STACK.ghostpirate, assets/ghostpirate; tools/make_loot.py
                           gviews + ghost). Its power, HAUNT, is haunt.js
     BABY KRAKEN           (18 Dec) a pet nobody can buy (wallet.pets.kraken; pets.js, tools/make_pets.py kraken)
   AND EVERY DAY AFTER (18 Dec, his pick): YOUR GHOST CREW brings 500 coins. See THE GHOST CREW'S PAY below (functions/pqrewards.js crewPay).
   THE SERVER: functions/pqrewards.js grant(w), called by functions/blight.js blWin in the same transaction that sets pq 14. Before the cards show,
   pqLoot is asked too (gives them again if blWin somehow did not; harmless when the op is not wired). After the last card the title is put on
   (titleSet) if you wear none yet, so it is on your leaderboard card at once.
   The lab (on this computer): nothing is sent; the outfit and the room are marked as yours the lab's way (LABOWN, m2lab_own), as the Temple's were.
   Pictures: tools/make_loot.py (cabin, room, views, skin). The cabin's card is assets/loot/captain-i.png (fetched only when the cards play); the skin's is
   his own 3D self from the front (STACK.brinekin).
   THE LAB: the Sea menu, "Rewards: ..."; window.lootLab('show' | 'title' | 'pet' | 'crew' | 'cabin' | 'ghost'). */
(() => {
  const LT = {title: {id: 'blight', name: 'BANE OF BLIGHT', glow: '255,210,94'},
    ship: {name: 'THE BLACK TIDE', glow: '150,120,200'},
    cabin: {id: 'r_captain', name: "THE CAPTAIN'S CABIN", glow: '255,190,110', icon: 'assets/loot/captain-i.png'},
    ghost: {id: 'ghostpirate', name: 'GHOST PIRATE', glow: '110,255,215'},
    pet: {id: 'kraken', name: 'BABY KRAKEN', glow: '190,120,255'}};
  const isLab = () => typeof LABLOCAL !== 'undefined' && LABLOCAL;
  const K = '#1a1430';

  /* the title AS THE TAG IT IS (keep.js .stTag): a gold plate, dark brown letters, a darker gold lip at the bottom. Two lines so the card shows it at 2x */
  function tagIcon() { const L = ['BANE OF', 'BLIGHT'], tw = Math.max(...L.map(s => s.length * 4 - 1)), W = tw + 10, H = 22, c = mk(W, H), x = c.getContext('2d');
    x.fillStyle = K; x.fillRect(1, 0, W - 2, H); x.fillRect(0, 1, W, H - 2);                 // the navy border, corners cut
    x.fillStyle = '#ffd25e'; x.fillRect(2, 1, W - 4, H - 2); x.fillRect(1, 2, W - 2, H - 4);
    x.fillStyle = '#d39b2a'; x.fillRect(1, H - 4, W - 2, 2); x.fillRect(2, H - 2, W - 4, 1);   // the lip
    x.fillStyle = '#fff2a8'; x.fillRect(2, 2, W - 4, 1);                                       // a glint along the top
    x.fillStyle = '#4a2a00'; L.forEach((s, i) => pxText(x, s, Math.round((W - (s.length * 4 - 1)) / 2), 5 + i * 7));
    return c; }

  /* the ship's stand-in until shipw.js gives its card (drawn in pixels, the game's own navy outline) */
  const pi = (rows, C) => (typeof pxIcon === 'function' ? pxIcon(rows, C) : mk(1, 1));
  const SHIP_STAND = () => pi(['.......K..........', '......KWK.........', '......KBBK........', '.....KBBBBK.......', '.....KBBBBBK......', '....KBBBBBBBK.....', '....KBBBBBBBBK....', '.......KK.........',
    'KK.....KK.......KK', 'KHKKKKKKKKKKKKKKHK', '.KHHHHHHHHHHHHHHK.', '.KhHhHhHhHhHhHhHK.', '..KHHHHHHHHHHHHK..', '...KKKKKKKKKKKK...'], {K, W: '#e8e2cf', B: '#2a2338', H: '#5a3a2a', h: '#c8a35a'});

  /* a card fits the YOU GOT canvas (96 x 64; itemGot draws anything over 48 wide at 1x): a bigger picture is halved, whole pixels only */
  function fit(c) { if (!c || !c.width) return mk(1, 1); let s = 1; while (c.width / s > 92 || c.height / s > 60) s++; if (s === 1) return c;
    const o = mk(Math.ceil(c.width / s), Math.ceil(c.height / s)), x = o.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(c, 0, 0, o.width, o.height); return o; }

  function shipCard() { try { const r = window.shipwCard && shipwCard(); return Promise.resolve(r).then(v => (v && v.canvas ? v : null)).catch(() => null); } catch (e) { return Promise.resolve(null); } }
  function cabinIcon() { if (IMG['loot/captain-i']) return Promise.resolve(IMG['loot/captain-i']);
    return load('loot/captain-i', LT.cabin.icon).then(() => IMG['loot/captain-i']).catch(() => null); }
  function ghostIcon() { try { if (typeof STACK !== 'undefined' && STACK.ghostpirate && IMG['stack/ghostpirate'] && typeof stackFrame === 'function') return trim(stackFrame('ghostpirate', 0, 0)); } catch (e) {} return null; }   // trimmed to his own pixels (under 56 tall): the card shows him at 2x
  function trim(c) { const x = c.getContext('2d'), d = x.getImageData(0, 0, c.width, c.height).data; let x0 = c.width, y0 = c.height, x1 = -1, y1 = -1;
    for (let y = 0; y < c.height; y++) for (let i = 0; i < c.width; i++) if (d[(y * c.width + i) * 4 + 3] > 0) { x0 = Math.min(x0, i); x1 = Math.max(x1, i); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    if (x1 < 0) return c; const o = mk(x1 - x0 + 1, y1 - y0 + 1); o.getContext('2d').drawImage(c, -x0, -y0); return o; }
  function petIcon() { try { const f = window.petFrame && petFrame(LT.pet.id); if (f) return trim(f); } catch (e) {} return null; }

  // the outfit and the room are yours on this phone at once (the server has them already: blWin's grant)
  function ownHere() { for (const id of [LT.cabin.id, LT.ghost.id]) { if (typeof OWNED !== 'undefined') OWNED.add(id); if (typeof WALLET !== 'undefined' && WALLET.own) WALLET.own[id] = 1;
      if (isLab() && typeof LABOWN !== 'undefined') LABOWN.add(id); }
    if (isLab() && typeof LABOWN !== 'undefined') try { localStorage.setItem('m2lab_own', JSON.stringify([...LABOWN])); } catch (e) {} }
  // the title on, if you wear none: it shows on your leaderboard card from now on
  function wearTitle() { if (isLab()) return; srv('sets').then(s => { if (s && !s.title) return srv('titleSet', {id: LT.title.id}); }).catch(() => {}); }

  let busy = false;
  window.pqRewardsShow = function (done) { if (busy && document.querySelector('#itemModal.on')) return; busy = true;   // (a chain cut short some other way never locks it)
    const sure = isLab() ? Promise.resolve() : srv('pqLoot').catch(() => null);   // belt and braces: blWin already gave them
    Promise.all([shipCard(), cabinIcon(), sure]).then(([sh, cab]) => { ownHere();
      const ship = sh ? {name: String(sh.name || LT.ship.name).toUpperCase(), icon: fit(sh.canvas)} : {name: LT.ship.name, icon: SHIP_STAND()};
      if (isLab() && window.petsLab) petsLab(LT.pet.id);
      const cards = [[ship.name, ship.icon, LT.ship.glow], [LT.title.name, tagIcon(), LT.title.glow], [LT.cabin.name, fit(cab), LT.cabin.glow], [LT.ghost.name, fit(ghostIcon()), LT.ghost.glow], [LT.pet.name, fit(petIcon()), LT.pet.glow]];
      const next = i => () => { if (i >= cards.length) { busy = false; wearTitle(); CREW.told = 1;   /* (the pet's card just showed) */ if (typeof done === 'function') done(); return; } const [n, ic, g] = cards[i]; itemGot(n, ic, g, next(i + 1)); };
      next(0)(); }); };

  /* ================= THE GHOST CREW'S PAY (18 Dec 2026, his pick) =================
     Blight is beaten: every day your ghost crew brings 500 coins (the server pays and keeps the day: functions/pqrewards.js crewPay, wallet.crew =
     the Sydney day it last paid). The phone asks only when the wallet says today is not paid yet, you stand in the town, and nothing else is on the
     screen; then the game's own YOU GOT card. The same answer hands whoever beat Blight before 18 Dec the new things: the Baby Kraken, and the
     rest of the hoard that is twice as big now (wallet.hoard 1 -> 2). */
  const CREW = {paid: null, hoard: 0, pet: true, busy: false, wait: 0, told: 0};
  const sydDay = () => { try { return new Intl.DateTimeFormat('en-CA', {timeZone: 'Australia/Sydney', year: 'numeric', month: '2-digit', day: '2-digit'}).format(new Date()); } catch (e) { return ''; } };
  { const wa = walletApply; walletApply = function (w) { wa(w); if (w) { CREW.paid = w.crew || ''; CREW.hoard = w.hoard | 0; CREW.pet = !!(w.pets && w.pets[LT.pet.id]); } }; }
  const coinIcon = () => { try { if (typeof hoIcon === 'function') { const c = hoIcon(); if (c && c.width > 1) return c; } } catch (e) {} return typeof HO_COIN !== 'undefined' ? HO_COIN[0] : mk(1, 1); };
  function crewCards(r) { const cards = [];
    if (r.pet && !CREW.told) cards.push([LT.pet.name, fit(petIcon()), LT.pet.glow]);
    if (r.top) cards.push(["BLIGHT'S HOARD: " + (r.top.c | 0).toLocaleString('en-US') + ' MORE COINS + ' + (r.top.cry | 0) + ' CRYSTALS', coinIcon(), '255,210,94']);
    if (r.crew) cards.push(['YOUR GHOST CREW: ' + (r.crew | 0).toLocaleString('en-US') + ' COINS', fit(ghostIcon()) || coinIcon(), LT.ghost.glow]);
    CREW.told = 0; const next = i => () => { if (i >= cards.length) return; const [n, ic, g] = cards[i]; itemGot(n, ic && ic.width > 1 ? ic : coinIcon(), g, next(i + 1)); }; next(0)(); }
  function crewTick() { if (isLab() || CREW.busy || busy || CREW.paid === null || typeof PQ === 'undefined' || (PQ.s | 0) < 14) return;
    const day = sydDay(); if (!day || (CREW.paid === day && CREW.hoard !== 1 && CREW.pet) || Date.now() < CREW.wait) return;
    const m = typeof WL !== 'undefined' && WL.me; if (!m || m.loc !== -1 || m.ko || WL.fading || scene !== scenes.town || document.querySelector('.modal.on')) return;
    CREW.busy = true; srv('crewPay').then(r => { CREW.busy = false; CREW.wait = Date.now() + 10 * 60000;   /* (never asked again within ten minutes, whatever the wallet says) */
      if (!r) return; if (r.day) CREW.paid = r.day; CREW.hoard = CREW.hoard === 1 ? 2 : CREW.hoard; CREW.pet = true; crewCards(r); }, () => { CREW.busy = false; CREW.wait = Date.now() + 5 * 60000; }); }
  setInterval(() => { try { crewTick(); } catch (e) { console.error(e); } }, 4000);

  /* ================= THE LAB: the Sea menu ================= */
  window.lootLab = k => { if (!isLab()) { toast('Only in the lab on this computer'); return; }
    if (k === 'show') { pqRewardsShow(); return; }
    if (k === 'title') { if (typeof openColl === 'function') openColl();   // the Collection fetches its real list first; the made-up one goes on after it
      setTimeout(() => { if (window.keepSets) keepSets({sets: [{id: 'rods', n: 7, of: 7, got: true}, {id: 'blight', n: 1, of: 1, got: true}], title: 'blight'}); }, 1200); return; }
    if (k === 'pet') { if (window.petsLab) petsLab(LT.pet.id); return; }   // the Baby Kraken follows you
    if (k === 'crew') { crewCards({pet: true, top: {c: 30000, cry: 25}, crew: 500}); return; }   // the three cards a player from before 18 Dec gets
    if (k === 'ghost') { ownHere(); if (typeof wear === 'function') wear(LT.ghost.id); toast('Wearing the Ghost Pirate'); return; }
    if (k === 'cabin') { ownHere(); if (typeof setRoom === 'function') { setHut('captain'); setRoom(LT.cabin.id); } toast("The Captain's Cabin is your room and hut"); return; } };
  if (typeof LAB !== 'undefined' && LAB) { const add = () => { const g = document.querySelector('#seaLabModal .slg'); if (!g) return false;
      for (const [n, k] of [['Rewards: YOU GOT cards', 'show'], ['Rewards: title in Collection', 'title'], ['Rewards: Baby Kraken', 'pet'], ['Rewards: crew pay cards', 'crew'], ['Rewards: wear Ghost Pirate', 'ghost'], ["Rewards: Captain's Cabin", 'cabin']]) { const b = document.createElement('button'); b.className = 'btn dark'; b.textContent = n; b.onclick = () => { try { lootLab(k); } catch (e) { console.error(e); toast(e.message); } }; g.appendChild(b); } return true; };
    if (!add()) { const iv = setInterval(() => { if (add()) clearInterval(iv); }, 500); } }
})();
