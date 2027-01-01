/* ================= THE LAB'S "GO TO" MENU (23 Dec 2026, Chris: "make it easy for me to test each scene, island, etc") =================
   LAB ONLY (LABLOCAL): none of it exists on the live game. The strip at the bottom of the screen is four things: GO TO, back one, where you are, on one.
   GO TO opens every place, island, mine level, quest step and fight in the game by its name; a tap takes you there with what you need for it.
   The arrows walk through the same list in order, so a whole quest can be seen by tapping one button. A place you have been to gets a tick.
   Nothing here is a second copy of a rule: every entry calls the lab helper its own file already has (seaLab, pirateLab, krakenLab, QLAB, YNLAB ...).
   A new scene: add one line to its group in GROUPS below: [name, function, group size?]. */
if (typeof LABLOCAL !== 'undefined' && LABLOCAL) (() => {
  const KEY = 'm2lab_go', S = {at: '', done: {}}; try { Object.assign(S, JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const nap = ms => new Promise(r => setTimeout(r, ms));
  const until = async (ok, ms = 20000) => { const t0 = performance.now(); for (;;) { let y = false; try { y = ok(); } catch (e) {} if (y) return true; if (performance.now() - t0 > ms) return false; await nap(60); } };
  const inTown = () => scene === scenes.town && WL.me && WL.me.loc != null && !WL.fading;
  const seaIn = () => OC.J && PQ.J && PQ.ship && AM.J && KRA.J && RF.J && SMG.I && DP.J && ROT.J && BTD.J && DLS.J;   // every sea quest's own list is here
  const L = (name, k) => () => window[name](k);
  const door = k => () => wlDoor(100 + HALLS.findIndex(h => h.k === k));   // through the game's own door, by the place's key in HALLS
  const S3 = fn => { const f = async () => { if (!await until(seaIn)) throw new Error('The sea did not load. Try again.'); return fn(); }; return f; };   // (an entry that needs the sea)
  const sea = (n, k) => S3(L(n, k));

  const give = (k, n) => async () => { if (!window.LABBANK) throw new Error('Not loaded yet. Try again.'); await LABBANK.give(k, n); };   // (24 Dec 2026, his ask) labsrv.js: the lab's own bank

  /* (24 Dec 2026, his ask: "make friends visible in Parkville") the lab has no other players, so here are two pretend ones: Mia walks up and down in front of her house, Leo drives along the bottom
     street. Their houses, their steps and the numbers sent about them are the same as a real friend's (w3bus.js PRK, island/estate.js) */
  const pals = async () => { if (!window.PRK_) throw new Error('Not loaded yet. Try again.'); const H = await (await fetch('island/labfriends.json')).json(), ID = {mia: 'ponytail', leo: 'curly'}, E = {}, t0 = performance.now(), L = [['mia', 5], ['leo', 7]], N = {mia: 'Mia', leo: 'Leo'}, hs = {mia: {on: 1, o: H[0]}, leo: {on: 1, o: H[1]}}; for (const u in ID) E[u] = {uid: u, n: N[u], skin: ID[u], i: 0, loc: 125};
    const at = u => { const t = (performance.now() - t0) / 1000;
      if (u === 'mia') { const k = t % 22, X0 = 80 * 16, X1 = 95 * 16, z = 45 * 16 + 8, r = k < 9 ? [X0 + (X1 - X0) * k / 9, 1, 1] : k < 11 ? [X1, 0, 0] : k < 20 ? [X1 - (X1 - X0) * (k - 11) / 9, -1, 1] : [X0, 0, 0]; return {x: Math.round(r[0]), y: 16, z, h: r[1] ? Math.round(157 * r[1]) : 0, w: r[2], f: null, r: '', o: 0, c: null}; }
      const A = 66 * 16, B = 110 * 16, R = 18, V = 78, S1 = B - A, arc = Math.PI * R, all = 2 * S1 + 2 * arc; let d = t * V % all, x, z, a; const C = 137 * 16 + 8;
      if (d < S1) { x = A + d; z = C + R; a = Math.PI / 2; } else if ((d -= S1) < arc) { const q = d / R; x = B + Math.sin(q) * R; z = C + Math.cos(q) * R; a = Math.PI / 2 + q; } else if ((d -= arc) < S1) { x = B - d; z = C - R; a = Math.PI * 1.5; } else { const q = (d - S1) / R; x = A - Math.sin(q) * R; z = C - Math.cos(q) * R; a = Math.PI * 1.5 + q; }
      return {x: Math.round(x), y: 16, z: Math.round(z), h: 0, w: 0, f: null, r: '', o: 1, c: {k: 'x_leo', x, z, a: Math.round(a * 100), p: 2, d: 1}}; };
    let n = 0; const P = {}; PRK_.fake = {lots: () => L.filter(l => !WALLET.pk || l[1] !== WALLET.pk.l), house: u => hs[u] || null, inside: () => null, ent: u => E[u], friends: () => { const s = Math.floor((performance.now() - t0) / 250); return Object.keys(E).map(u => { if (!P[u] || P[u].s !== s) P[u] = {uid: u, name: N[u], pv: at(u), s, sk: ID[u]}; return P[u]; }); }}; await door('parkville')(); };

  /* ---------- the list ---------- */
  const mineLv = n => [String(n), () => QLAB.mine(n, false)];
  const crown = (s, at) => async () => { if (!window.LABBANK) throw new Error('Not loaded yet. Try again.'); if (s) await LABBANK.give('hq', s); else await LABBANK.give('chest'); if (at === 'smith') QLAB.smith(); else QLAB.mine(at || 20, false, at ? null : () => window.HOARD && HOARD.C() ? [HOARD.C()[0], HOARD.C()[1] + 26, 'back'] : null); };
  /* the man who says it is not a lake (island/parkmad.js): as far as step s, standing at a block, and then something at once */
  const mad = (s, at, then, night) => async () => { if (night) DN.hold = night; if (s < 5) for (const k of ['m2_lake_f', 'm2_lake_t']) localStorage.removeItem(k); await until(() => window.LABBANK && window.PRK_); if (!window.LABBANK || !window.PRK_) throw new Error('Not loaded yet. Try again.'); await LABBANK.edit(w => { if (s) w.mad = s; else delete w.mad; if (s >= 12) w.madn = 1; else delete w.madn; if (s < 14 && w.pets) { delete w.pets.duck; if (w.pet === 'duck') delete w.pet; } if (s >= 14) { w.pets = Object.assign({}, w.pets, {duck: 1}); w.pet = 'duck'; } }); PRK_.fake = null; PRK_.spot = at.join(); for (let k = 0; k < 6 && PRK_.spot; k++) { await until(() => !WL.fading, 6000); WL.noDoor = null; door('parkville')(); await until(() => !PRK_.spot, 3000); }   // (it opens at that block: the bus used to drop you at the fountain after the jump, on a slow phone or when you were there already)
    const f = () => { const e = document.getElementById('parkFrame'), w = e && e.contentWindow; try { return w && w.TEST && w.TEST.MAD && w.TEST.me ? w.TEST : null; } catch (x) { return null; } }; const there = await until(() => { const w = document.getElementById('parkFrame').contentWindow; return w.location.search.includes('spot=' + at.join()) && w.PARKIN && w.PARKIN.state !== 'load' && f(); }, 90000); if (!there) throw new Error('Parkville did not open. Try again.');
    const T = f(); T.MAD.s = s; if (T.lkWipe) T.lkWipe(s); T.me.x = at[0] * 16 + 8; T.me.z = at[1] * 16 + 8; T.me.way = []; T.hushAg(); T.camSnap(); if (then) { await nap(500); then(T); } };
  const GROUPS = [
    ['PLACES', [
      ['Town', () => QLAB.to(-1, [280, 436, 'front'], null, true)], ['The South', door('south')], ['Tavern', door('tavern')], ['Casino', door('casino')], ['Armory', door('smithy')], ['Training yard', () => QLAB.to(SOUTH, [62, 326, 'back'], null, true)], ['Race Track', door('race')], ['Fishing Lake', door('lake')], ['My Cabin', async () => { try { await hutLab('off'); } catch (e) {} return QLAB.to(CABIN_OF[0], null, null, true); }],
      ['Bus Stop', door('stop')], ['Parkville', () => { if (window.PRK_) PRK_.fake = null; return door('parkville')(); }], ['Parkville + friends', pals], ['Forgotten Forest', door('forest')], ['Hidden Temple', door('hollow')], ['Throne Hall', door('throne')], ['The Shack', door('shack')], ['Graveyard', door('grave')], ["Postman's Hut", () => hutLab('in')],
      ['Island builder', () => page('island-test.html')]]],
    ['MINE', [...Array.from({length: 20}, (_, i) => mineLv(i + 1)), ['Elevator', () => QLAB.lift(), 2], ["Pip's den", () => QLAB.den(), 2], ['Camp (level 15)', async () => { if (window.LABBANK) await LABBANK.give('camp'); await door('camp')(); }, 2], ['Gold chest', crown(0), 2]], 5],
    /* (24 Dec 2026) the Gold Hoarder's crown, step by step */
    ['THE LAKE MAN', [['On the beach', mad(0, [75, 142])], ['His house', mad(1, [182, 138])], ['His wall', mad(1, [182, 134], T => T.goMad())], ['Coming back out', mad(2, [182, 134])], ['After', mad(3, [104, 101])], ['Search his house', mad(3, [182, 134], T => T.goMad())], ['The knocking (night)', mad(4, [67, 81], null, .998)], ['The tin', mad(4, [182, 134], T => T.goMad())], ['The maze (night)', mad(6, [225, 93], null, .95)], ['The doorstep', mad(7, [73, 78])], ['The ducks', mad(8, [81, 156])], ['The lighthouse (night)', mad(9, [299, 163], null, .95)], ['The lake opens', mad(9, [299, 163], T => T.lakeFilm(), .95)], ['Down the ladder', mad(10, [82, 160])], ['Old Parkville', mad(10, [82, 160], T => T.goOld())], ['Bring Ted', mad(11, [83, 155])], ['The ending', mad(11, [82, 158], T => T.tedScene())], ['The first morning', mad(12, [82, 157])], ['Number 14 goes up', mad(12, [73, 81], T => T.lkIris(T.homeSet, T.homeFilm))], ['Knock at number 14', mad(13, [73, 80])], ['Afterwards', mad(14, [73, 82])], ['11:52 (night)', mad(14, [73, 82], null, .9935)]]],
    ['CROWN QUEST', [['Chest shut', crown(0)], ['Find 3 pieces', crown(1)], ['Worm piece (17)', crown(1, 17)], ['Cart piece (18)', crown(1, 18)], ['Stone man (19)', crown(1, 19)], ['Mend it', crown(2, 'smith')], ['Bring it back', crown(3)], ['After', crown(4)]]],
    ['ISLANDS', [
      ['Ride out to sea', sea('seaLab', 'cut')], ['The big ship', sea('seaLab')], ['Your small boat', sea('seaLab', 'sail')], ['Coconut Cay', sea('seaLab', 'cay')], ['Gull Rock', sea('seaLab', 'rock')], ['Dead Calm Cove', sea('pirateLab', 'patched')], ['Amethyst Cay', sea('amethystLab', 'jetty')],
      ['Castaway Key', sea('krakenLab', 'launched')], ['Wreck Reef', sea('reefLab', 'arrive')], ["Smuggler's Cove", sea('smugLab', 'arrive')], ['Brinekin Deep', sea('deepLab', 'arrive')], ['The Sunken Hall', sea('deepLab', 'hall')], ['Rot Island', sea('rotLab', 'arrive')], ["Blight's Workshop", sea('rotLab', 'workshop')]]],
    ['PIRATE QUEST', [
      ['1 Fish up the bottle', sea('pirateLab', 'cast')], ['2 The note', sea('pirateLab', 'bottle')], ['3 Meet Blight', sea('pirateLab', 'blight')], ['4 Ship patched', sea('pirateLab', 'patched')], ['5 Amethyst Cay', sea('pirateLab', 'cay')], ['6 The Crab King', S3(() => { PQL.s = 3; PQL.h = 15; delete PQL.next; pqSave(); pqSet(3, 15); PQ.told = true; PQ.done = 0; AM.done = 0; AM.armed = true; return crabLab(); })], ['7 The survivors', sea('pirateLab', 'after')],
      ['8 The jewel rock', sea('jewelLab', 'rock')], ['9 The reveal', sea('jewelLab', 'after')], ["10 Blight's vision", sea('jewelLab', 'vision')], ['11 Fix your ship', sea('navLab', 'refit')], ['12 First sea battle', sea('navLab', 'hunter')], ['13 Sail to the fog', sea('krakenLab', 'fog')], ['14 The Kraken', sea('krakenLab', 'attack')],
      ['15 Washed up', sea('krakenLab', 'washed')], ["16 Pete's shipyard", sea('krakenLab', 'yard')], ['17 Launch the ship', sea('krakenLab', 'ready')], ['18 The ghosts', sea('reefLab', 'arrive')], ['19 The ghost crew', sea('reefLab', 'crew')], ['20 The smugglers', sea('smugLab', 'arrive')], ['21 Duel with Isla', sea('smugLab', 'duel')], ['22 Duel won', sea('smugLab', 'won')],
      ['23 Brinekin Deep', sea('deepLab', 'arrive')], ['24 The Sunken Hall', sea('deepLab', 'hall')], ['25 The mirror room', sea('deepLab', 'mirrors')], ['26 The sanctum', sea('deepLab', 'sanctum')], ['27 Cross the fog', sea('fogLab', 'enter')], ['28 Kraken rematch', sea('fogLab', 'rises')], ['29 The fog parts', sea('fogLab', 'won')], ['30 Rot Island', sea('rotLab', 'arrive')],
      ['31 Talk to Blight', sea('rotLab', 'blight')], ["32 Blight's hit", sea('blightLab', 'hit')], ['33 The duel', sea('blightLab', 'duel')], ['34 The giant', sea('blightLab', 'monster')], ['35 The giant falls', sea('blightLab', 'defeat')], ['36 The ghosts', sea('blightLab', 'ghosts')], ['37 The ending', sea('blightLab', 'jetty')], ["38 Blight's hoard", sea('rotLab', 'hopen')], ['39 The Black Tide', sea('shipwLab', 'yours')], ['The Dead Letter', sea('deadLab', 'sail')]]],
    ['FIGHTS', [
      ['Pirate sloop', sea('navLab', 'hunter')], ['Two sloops', sea('navLab', 'pair')], ['Big pirate brig', sea('navLab', 'brig')], ['Captain Isla', sea('smugLab', 'duel')], ['Crab King', sea('crabLab')], ['Crab King, last part', sea('crabLab', 'p3')], ['The Kraken', sea('krakenLab', 'attack')], ['Kraken, angry', sea('krakenLab', 'rage')],
      ['Kraken rematch', sea('fogLab', 'rises')], ['Rematch, nearly won', sea('fogLab', 'low')], ['Blight: the duel', sea('blightLab', 'duel')], ['Blight: the giant', sea('blightLab', 'monster')], ['Shark', sea('seaLab', 'shark')], ['Gravedigger', () => YNLAB.run(/^14 /)], ['Gravedigger, below', () => YNLAB.run(/^19 /)], ['Stone guards', () => QLAB.mine(19, false)], ["King's Golem", async () => { await LABBANK.give('golem'); QLAB.mine(17, false); }], ['Crawlers', () => QLAB.mine(16, false)], ['The worm', () => QLAB.mine(17, false)]]],
    ['GRAVE QUEST', () => YNLAB.steps.filter(s => s.length > 1 && !/^Start over/.test(s[0])).map(s => [s[0].replace(/\s+/, ' '), () => YNLAB.run(s)])],
    ['PIP QUEST', () => QLAB.groups.filter(g => g[0] === 'QUEST STEP' || g[0] === 'PLACES' || g[0] === 'CUTSCENES').flatMap(g => g[1].map(([n, fn, s]) => [g[0] === 'QUEST STEP' ? 'Set: ' + n : n, fn, 0, g[0] === 'QUEST STEP']))],
    ['MAFIA GAME', [['Home', () => go('home')], ['Lobby', () => go('lobby')], ['Talk', () => go('talk')], ['Vote', () => go('vote')], ['Cabin', () => go('cabin')], ['Night', () => go('night')], ['You die', () => go('mydeath')], ['Ghost', () => go('ghost')], ['Poses', () => go('poses')], ['Night films', () => $('#labFilms').click()], ['Change your role', () => { $('#roleBtn').click(); toast('You are: ' + $('#roleBtn').textContent); }, 0, true]]],
    ['GIVE ME', [
      ['Everything', give('all'), 2, true], ['+10,000 coins', give('coins', 10000), 0, true], ['+1,000,000 coins', give('coins', 1000000), 0, true], ['+50 crystals', give('cry', 50), 0, true], ['+1,000 gold chunks', give('gold', 1000), 0, true],
      ['Best pickaxe', give('pick'), 0, true], ['Ores + Kingstone', give('ores'), 0, true], ['Diamond pickaxe', give('pick', 5), 0, true], ['Camp food + armour', give('gear'), 0, true], ['All weapons + armour', give('arms'), 0, true], ['No weapons or armour', give('noarms'), 0, true], ['No armour or food', give('nogear'), 0, true], ['All rods + bait', give('rods'), 0, true], ['Axe, wood, stone, iron', give('mats'), 0, true], ['Biggest backpack', give('bag'), 0, true], ['All pets', give('pets'), 0, true], ['All trails + powers', give('shop'), 0, true],
      ['All furniture', give('decor'), 0, true], ['All race car parts', give('race'), 0, true], ['Free cases + spin', give('cases'), 0, true], ['All outfits on or off', () => $('#collAll').click(), 0, true],
      ['Start with nothing', give('none'), 2, true]]],
    ['SETUP', [
      ['Morning', () => day(.33)], ['Midday', () => day(.5)], ['Sunset', () => day(.76)], ['Night', () => day(.95)], ['Real time', () => day(null)], ['Creepy man', () => { DN.hold = .95; DN.creep(); }],
      ['Calm sea', () => { seaRough(0); toast('Calm sea'); }], ['Stormy sea', () => { seaRough(1); toast('Stormy sea'); }], ['Normal weather', () => { seaRough(null); toast('Normal weather'); }], ['Normal camera', () => $('#camCard [data-k=day]').click()], ['Mafia Original', () => $('#camCard [data-k=orig]').click()],
      ['Change the weather', () => $('#rainBtn').click()], ['Clear the ticks', () => { S.done = {}; save(); toast('Ticks cleared'); }], ['Reset all quests', resetAll]].map(q => [...q, 0, true])]];
  const day = f => { DN.hold = f; const r = $('#dnRange'); if (r && f != null) r.value = Math.round(f * 1000); toast(f == null ? 'Real time' : 'Time set'); };
  function resetAll() { try { QLAB.reset(); seaLab('reset'); krakenLab('reset'); reefLab('reset'); deepLab('reset'); fogLab('reset'); pirateLab('reset'); nextLab('ynreset'); toast('All quests reset'); } catch (e) { console.error(e); toast(e.message); } }

  /* a page of its own (the island builder) over the game, the strip still under it */
  let over = null; const shutPage = () => { if (over) { over.remove(); over = null; } };
  function page(url) { shutPage(); go('home'); over = document.createElement('iframe'); over.id = 'goPage'; over.allow = 'autoplay'; over.src = url; $('#phone').append(over); }

  /* ---------- going there ---------- */
  const quiet = f => { try { return !!f(); } catch (e) { return false; } };
  /* something is going on that has its own end (a fight, a film, a talk): leave the town for a moment, every file then puts its own things away */
  const rough = () => scene === scenes.town && (document.getElementById('phone').matches('.krCut,.pqCut,.smCut,.bossCut,.jwCut,.hasHbar') || document.body.classList.contains('rfilm') || quiet(() => KRA.A || KRA.L || KRA.talk) || quiet(() => FG.f || FG.c || FG.sc) || quiet(() => NV.foes.length || NV.deck) || quiet(() => SMG.duel) || quiet(() => KC.on)
    || quiet(() => DGB.on) || quiet(() => OC.cut || OC.hop || OC.dock) || quiet(() => FISH.on) || quiet(() => LIFT.ride) || quiet(() => WL.me.loc >= 100 && /^(crabpit|bldock|blpit|crypt|ossuary|busin|parkville|race|deep|rotw)$/.test(HALLS[WL.me.loc - 100].k)));
  let going = false;
  /* there, and staying there: the door is through and the picture is up (a few steps of the grave quest wait a second before their own door: those are waited for) */
  /* (Parkville is a page of its own: the town that was put away for it never gets ready again) */
  const pkUp = () => { const f = document.getElementById('parkFrame'); return !!f && !!quiet(() => f.contentWindow.PARKIN && f.contentWindow.PARKIN.state !== 'load'); };
  const still = () => scene !== scenes.town || (WL.me && !WL.fading && !quiet(() => MN.busy) && (pkUp() || (!document.getElementById('parkFrame') && (!window.W3D || !W3D.cur || W3D.cur.ok))));
  async function settle(ms) { const t0 = performance.now(); let t1 = 0; for (;;) { const n = performance.now(); if (still()) { t1 = t1 || n; if (n - t1 >= ms) return; } else t1 = 0; if (n - t0 > 15000) return; await nap(50); } }
  const LATE = /\|(10c|19|22|23) |Gravedigger, below/;
  async function run(I) { if (going) return; if (I.group === 'GIVE ME') { try { await I.item[1](); toast(I.item[0] + ' ✓'); } catch (e) { toast(e.message); } return; }   /* (the card stays open: he may want more) */
    going = true; shut(); shutPage(); const off = ldHold({full: true, after: 0, max: 30000}); let on = true; const free = () => { if (on) { on = false; off(); } };
    try { const I0 = I.item; if (I0[3]) { free(); await I0[1](); return; }   // (a switch: nothing to go to)
      S.at = I.id; S.done[I.id] = 1; save(); strip();
      await until(() => window.QLAB && window.YNLAB && window.W3D !== undefined && typeof seaRough !== 'undefined');
      if (quiet(rough)) { try { if (window.DGB && DGB.on && DGB.stop) DGB.stop(); } catch (e) {} go('home'); await nap(650); }
      if (I.group !== 'MAFIA GAME') { if (scene !== scenes.town || !WL.me) go('town'); await until(inTown); await nap(120); }
      { const q = {'PIRATE QUEST': 'pq', 'GRAVE QUEST': 'yn', 'PIP QUEST': 'pip', 'CROWN QUEST': 'hq', 'THE LAKE MAN': 'lake'}[I.group]; if (q && window.qPickLab) qPickLab(q);
        if (q === 'pq' && parseInt(I0[0]) <= 11) quiet(() => { PQ.cove = 0; NVL.h = NVL.i = NVL.g = 0; nvSave(); NV.st = {h: 0, i: 0, g: 0}; if (NV.baked) NV.baked.ship = null; }); }   // (before the refit: her ship has not been upgraded yet, however far you were a moment ago)
      QLAB.hush(); try { sayOff(); } catch (e) {} try { DN.noteOff(); } catch (e) {} { const c = $('#camCard'); if (c) c.classList.remove('on'); } await I0[1](); await nap(150); await settle(LATE.test(I.id) ? 1150 : 250);
      if (quiet(rough)) $('#townHud .title.banner').classList.remove('place'); }
    catch (e) { console.error(e); toast(e.message || 'That did not open.'); } finally { free(); going = false; } }

  /* ---------- the strip and the card ---------- */
  let FLAT = [], tab = 0, sig = '';
  function build() { const G = GROUPS.map(([n, items, cols]) => { let L = []; try { L = typeof items === 'function' ? items() : items; } catch (e) {} return {n, cols, L: L.map(q => ({id: n + '|' + q[0], group: n, item: q}))}; }); FLAT = G.flatMap(g => g.n === 'SETUP' ? [] : g.L.filter(q => !q.item[3])); return G; }
  const el = document.createElement('div'); el.className = 'modal big panel'; el.id = 'goModal';
  el.innerHTML = `<div class="mhead"><b>GO TO</b><button class="btn" id="goX">${ic('cross', 2, 'solo')}</button></div><div id="goTabs"></div><div id="goList"></div>`;
  $('#questModal').before(el);
  const st = document.createElement('style'); st.textContent = `#phone#phone #goModal{--pc:#2f6fc8}#goModal.on{display:flex;flex-direction:column}#goTabs{display:grid;grid-template-columns:repeat(3,1fr);gap:5px;flex:none;margin-bottom:9px}#goTabs .btn{font-size:13px;padding:7px 2px 9px;white-space:nowrap}
#goList{display:grid;gap:6px;overflow-y:auto;overscroll-behavior:contain;touch-action:pan-y;-webkit-overflow-scrolling:touch;align-content:start;min-height:0;padding:1px 3px 6px 1px}#goList .btn{font-size:15px;line-height:1.1;min-height:44px;padding:7px 6px 10px;display:flex;align-items:center;justify-content:center;gap:6px;text-align:center}
#goList .btn.been:after{content:'';flex:none;width:12px;height:12px;background:center/100% 100% no-repeat url(${tickUrl()});image-rendering:pixelated}#phone.land #goTabs{grid-template-columns:repeat(9,1fr)}#phone.land #goTabs .btn{font-size:11px}
#tabs.goOn>:not(.goK){display:none!important}#tabs.goOn{overflow:hidden}#tabs.goOn .goK{flex:none;display:flex;align-items:center;justify-content:center;font-size:15px;min-height:42px;padding:7px 12px 10px;white-space:nowrap}#tabs.goOn #goName{flex:1 1 0;min-width:0;overflow:hidden;font-size:14px;padding-left:6px;padding-right:6px}#goName span{overflow:hidden;text-overflow:ellipsis}
#phone.land #tabs.goOn .goK{min-height:34px;font-size:13px;padding:4px 14px 6px}#dnBar{display:none!important}#phone.goTown #top{display:none}
#phone{--gob:calc(60px + env(safe-area-inset-bottom))}#phone.land{--gob:calc(46px + env(safe-area-inset-bottom))}#tabs.goOn{z-index:59;pointer-events:none}#tabs.goOn .goK{pointer-events:auto}#parkFrame,#goPage{height:calc(100% - var(--gob))!important}#goPage{position:absolute;inset:0;width:100%;border:0;z-index:58;background:#04040e}#phone.goOver #goModal{z-index:60}`; document.head.appendChild(st);
  function tickUrl() { const g = ['........K.', '.......KEK', '......KEEK', 'KK...KEEK.', 'KEK.KEEK..', 'KEEKEEK...', '.KEEEK....', '..KEK.....', '...K......', '..........'], c = document.createElement('canvas'); c.width = c.height = 10; const x = c.getContext('2d'); g.forEach((r, j) => [...r].forEach((h, i) => { if (h !== '.') { x.fillStyle = h === 'K' ? '#1a1430' : '#7be08a'; x.fillRect(i, j, 1, 1); } })); return c.toDataURL(); }
  const mk = (id, cls, html, fn) => { const b = document.createElement('button'); b.className = 'btn goK ' + cls; b.id = id; b.innerHTML = html; b.onclick = fn; return b; };
  const T = $('#tabs'), bGo = mk('goBtn', 'go', 'GO TO', () => open()), bL = mk('goPrev', '', ic('left', 2, 'solo'), () => hop(-1)), bN = mk('goName', 'dark', '<span></span>', () => open()), bR = mk('goNext', '', ic('right', 2, 'solo'), () => hop(1));
  T.prepend(bGo, bL, bN, bR); T.classList.add('goOn');
  function strip() { const I = FLAT.find(q => q.id === S.at); bN.firstChild.textContent = I ? (I.group === 'MINE' && /^\d/.test(I.item[0]) ? 'Mine level ' : '') + I.item[0] : 'Pick a place'; }
  function hop(d) { if (going) return; build(); const i = FLAT.findIndex(q => q.id === S.at), n = i < 0 ? 0 : (i + d + FLAT.length) % FLAT.length; sfx('click'); run(FLAT[n]); }
  function paint() { const G = build(), g = G[tab]; $('#goTabs').innerHTML = G.map((q, i) => `<button class="btn ${i === tab ? 'go' : 'dark'}" data-t="${i}">${q.n}</button>`).join('');
    const cols = (g.cols || 2) * ($('#phone').classList.contains('land') ? 2 : 1), box = $('#goList'); box.style.gridTemplateColumns = `repeat(${cols},minmax(0,1fr))`;
    box.innerHTML = g.L.map((q, i) => `<button class="btn ${q.id === S.at ? 'go' : 'dark'}${S.done[q.id] && !q.item[3] ? ' been' : ''}" data-i="${i}"${q.item[2] ? ` style="grid-column:span ${q.item[2]}"` : ''}>${q.item[0].replace(/</g, '&lt;')}</button>`).join(''); box.G = g.L; }
  function open() { document.querySelectorAll('.modal.on').forEach(q => q.classList.remove('on')); const G = build(), k = G.findIndex(g => g.L.some(q => q.id === S.at)); if (sig !== S.at && k >= 0) { tab = k; sig = S.at; } paint(); el.classList.add('on'); sfx('click'); const b = $('#goList .btn.go'); if (b) b.scrollIntoView({block: 'nearest'}); }
  function shut() { el.classList.remove('on'); }
  $('#goX').onclick = shut; $('#goTabs').onclick = e => { const b = e.target.closest('button'); if (!b) return; tab = +b.dataset.t; sfx('click'); paint(); $('#goList').scrollTop = 0; };
  $('#goList').onclick = e => { const b = e.target.closest('button'); if (!b) return; sfx('click'); run($('#goList').G[+b.dataset.i]); };
  /* (the lab's role and rain buttons lay on the town's clock: they are in the menu now) */
  const ph = $('#phone'), flag = (c, on) => { if (ph.classList.contains(c) !== on) ph.classList.toggle(c, on); }, flags = () => { flag('goTown', scene === scenes.town); flag('goOver', !!over || !!document.getElementById('parkFrame')); }; setInterval(flags, 250); flags();
  build(); strip(); let tries = 0; const iv = setInterval(() => { build(); strip(); if ((window.QLAB && window.YNLAB) || ++tries > 60) clearInterval(iv); }, 500);
  window.LABGO = {open, run: id => { build(); const I = FLAT.concat(GROUPS.length ? [] : []).find(q => q.id === id || q.item[0] === id); return I ? run(I) : 'no such place'; }, list: () => { build(); return FLAT.map(q => q.id); }, get going() { return going; }, state: S};
})();
